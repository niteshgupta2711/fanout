#!/usr/bin/env python3
"""Build the GitHub Pages site for the fanout repo.

Layout: fanout/<Topic folder>/<Chapter folder>/index.html, listed in _pages/site.json.

Reads _pages/site.json, copies every published chapter folder to
_site/<topic-slug>/<chapter-slug>/, fixes the static <title>, injects a small
trail (Home, topic, chapter) and neighbour links, and generates the hub pages, 404.html and the web app manifest.
Source folders are never modified. Standard library only.

    python3 _pages/build_site.py                  # build into ./_site
    python3 -m http.server 8780 --directory _site # preview at http://localhost:8780/
"""
from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import sys
from html.parser import HTMLParser
from pathlib import Path
from string import Template
from urllib.parse import unquote, urlsplit

sys.dont_write_bytecode = True  # keep _pages free of __pycache__
import progress_check  # noqa: E402

HERE = Path(__file__).resolve().parent
TEMPLATES = HERE / "templates"

TEMPLATE_TITLES = {"", "course", "course title", "untitled"}
FORBIDDEN_SUFFIXES = {".pdf", ".skill"}
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
NAV_START, NAV_END = "<!-- fanout-pages-nav:start -->", "<!-- fanout-pages-nav:end -->"
READING_ASSETS = ("fanout-reading.css", "fanout-reading.js", "fanout-focus.mp3")
SCREEN_ASSETS = ("fanout-laptop.css", "fanout-phone.css", "fanout-nav.js", "fanout-phone.js")
# Upright phones, and phones held sideways. Every other screen gets the laptop styles.
# Standalone pages keep their own styles; they only follow the light or dark choice made on the site.
SCENE_THEME = ("<script>try { const t = localStorage.getItem('fanout-reading-theme'); "
               "if (t) document.documentElement.dataset.theme = t; } catch {}</script>\n")
PHONE_MEDIA = "(max-width: 740px) or ((max-height: 500px) and (pointer: coarse))"
HOME_ASSETS = ("fanout-home.css", "fanout-home.js", "fanout-scene-day.webp",
               "fanout-scene-night.webp", "fanout-scene-map.webp")
# One copy at the site root, shared by every page.
LOGIN_ASSETS = ("fanout-progress.js", "fanout-account.js", "fanout-account.css")
LOGIN_PAGE = "requests"  # the owner's list of people, at /requests/
APP_MANIFEST = "manifest.webmanifest"
APP_ICONS = {192: "fanout-icon-192.png", 512: "fanout-icon-512.png"}


class BuildError(Exception):
    pass


# ---------------------------------------------------------------- helpers

def esc(s: str) -> str:
    return html.escape(s or "", quote=True)


def strip_tags(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def load_template(name: str) -> Template:
    return Template((TEMPLATES / name).read_text(encoding="utf-8"))


def read_meta_js(path: Path) -> dict:
    """Pull title/headline/lead out of meta.js without executing it.

    Accepts `title: "x"`, `"title": 'x'`, or a backtick string, etc. Anything it
    can't read is simply missing, and the manifest value is used instead.
    """
    if not path.is_file():
        return {}
    src = path.read_text(encoding="utf-8", errors="replace")
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)          # block comments
    src = re.sub(r"(?m)^\s*//.*$", "", src)                   # whole-line comments
    out = {}
    for key in ("title", "headline", "lead"):
        m = re.search(
            r"""(?:^|[\s{,;(])["']?%s["']?\s*[:=]\s*(["'`])((?:\\.|(?!\1).)*)\1""" % key,
            src, flags=re.S)
        if m:
            val = m.group(2)
            val = re.sub(r"\\([\"'`\\])", r"\1", val).replace("\\n", " ")
            out[key] = val.strip()
    return out


class RefCollector(HTMLParser):
    """Collect local asset references from an HTML page."""

    ATTRS = {"script": "src", "link": "href", "img": "src", "source": "src"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs: list[str] = []

    def handle_starttag(self, tag, attrs):
        want = self.ATTRS.get(tag)
        if not want:
            return
        a = dict(attrs)
        if tag == "link" and {"preconnect", "dns-prefetch"} & set((a.get("rel") or "").lower().split()):
            return
        val = a.get(want)
        if val:
            self.refs.append(val.strip())


def is_local(ref: str) -> bool:
    if not ref or ref.startswith(("#", "//", "data:", "mailto:", "javascript:", "blob:")):
        return False
    return not urlsplit(ref).scheme


def check_local_refs(page: Path, course_dir: Path) -> list[str]:
    p = RefCollector()
    p.feed(page.read_text(encoding="utf-8", errors="replace"))
    problems = []
    root = course_dir.resolve()
    for ref in p.refs:
        if not is_local(ref):
            continue
        rel = unquote(urlsplit(ref).path)
        target = (root / rel.lstrip("/")) if rel.startswith("/") else (page.parent / rel)
        target = target.resolve()
        if root not in target.parents and target != root:
            problems.append(f"{ref!r} points outside the chapter folder (it would break once published)")
        elif not target.is_file():
            problems.append(f"{ref!r} is referenced but the file does not exist")
    return problems


def set_title(doc: str, title: str) -> str:
    new = f"<title>{esc(title)}</title>"
    if re.search(r"<title\b[^>]*>.*?</title>", doc, flags=re.S | re.I):
        return re.sub(r"<title\b[^>]*>.*?</title>", lambda _: new, doc, count=1, flags=re.S | re.I)
    if re.search(r"<head\b[^>]*>", doc, flags=re.I):
        return re.sub(r"(<head\b[^>]*>)", lambda m: m.group(1) + "\n  " + new, doc, count=1, flags=re.I)
    return new + "\n" + doc


def sibling_links(items) -> str:
    """Links to neighbouring folders, with the current page marked: (slug, title, is_current)."""
    here = {True: ' aria-current="page"', False: ""}
    return "".join(f'<a href="../{slug}/"{here[current]}>{esc(title)}</a>' for slug, title, current in items)


def neighbour_link(course: dict | None, rel: str, word: str, topic: str) -> str:
    if not course:
        return ""
    title = esc(course["title"])
    return (f'<a href="../{course["slug"]}/" rel="{rel}" title="{title}">'
            f'<small>{word} in {esc(topic)}</small>{title}</a>')


def inject_before_body_end(doc: str, snippet: str) -> str:
    doc = re.sub(re.escape(NAV_START) + r".*?" + re.escape(NAV_END), "", doc, flags=re.S)
    idx = doc.lower().rfind("</body>")
    return doc + snippet if idx == -1 else doc[:idx] + snippet + "\n" + doc[idx:]


def write_app_manifest(out: Path, name: str, short_name: str, description: str) -> None:
    """Make the whole site installable as one app. Paths are relative to the manifest."""
    for icon in APP_ICONS.values():
        shutil.copyfile(TEMPLATES / icon, out / icon)
    (out / APP_MANIFEST).write_text(json.dumps({
        "name": name,
        "short_name": short_name,
        "description": description,
        "start_url": "./",
        "scope": "./",
        "display": "standalone",
        "background_color": "#e4ede0",
        "theme_color": "#e4ede0",
        # The artwork fills the square with the reader in the middle, so Android can mask it.
        "icons": [{"src": icon, "sizes": f"{size}x{size}", "type": "image/png", "purpose": purpose}
                  for purpose in ("any", "maskable") for size, icon in APP_ICONS.items()],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def login_head(manifest: dict, site_root: str, page: str) -> str:
    """The login screen and progress saving. It must come before every script that reads progress.

    Without "login" in site.json the site has no accounts, and progress stays in the browser.
    """
    if not manifest.get("login"):
        return ""
    settings = json.dumps({"root": site_root, "page": page, "title": manifest.get("site_title", "Study notes"),
                           "config": manifest["login"]}, ensure_ascii=False).replace("<", "\\u003c")
    progress, account, style = LOGIN_ASSETS
    return (f'<link rel="stylesheet" href="{site_root}{style}">\n'
            # Hidden from the first moment, so the notes don't show if the login script fails to load.
            f'<script>window.FANOUT_LOGIN = {settings};\n'
            "try { if (!localStorage.getItem('fanout-account')) throw 0; } "
            "catch { document.documentElement.classList.add('fanout-locked'); }</script>\n"
            f'<script src="{site_root}{progress}"></script>\n<script src="{site_root}{account}"></script>\n')


def write_reading_page(page: Path, doc: str, *, site_root: str = "", missing_page: bool = False,
                       home: bool = False, book_reader: bool = False, login: str = "") -> None:
    style, script, _ = READING_ASSETS
    if missing_page:
        # GitHub Pages can serve this document at any depth.
        css = (TEMPLATES / style).read_text(encoding="utf-8")
        js = (TEMPLATES / script).read_text(encoding="utf-8")
        head = f"<style>\n{css}</style>\n<script>\n{js}</script>\n"
    else:
        # Each generated chapter can load these assets from its own folder.
        for asset in READING_ASSETS + SCREEN_ASSETS + (HOME_ASSETS if home else ()):
            shutil.copyfile(TEMPLATES / asset, page.parent / asset)
        head = (f'<link rel="manifest" href="{site_root}{APP_MANIFEST}">\n'
                f'<link rel="stylesheet" href="{style}">\n<script src="{script}"></script>\n')
        if home:
            style, script, *_ = HOME_ASSETS
            head += f'<link rel="stylesheet" href="{style}">\n<script src="{script}"></script>\n'
    if book_reader:
        # Each chapter gets a local PDF.js renderer. The book stays on the reader's device.
        for asset in ("book-reader.css", "book-reader.js", "pdfjs/LICENSE",
                      "pdfjs/pdf.min.mjs", "pdfjs/pdf.worker.min.mjs"):
            target = page.parent / asset
            target.parent.mkdir(exist_ok=True)
            shutil.copyfile(TEMPLATES / asset, target)
        head += '<link rel="stylesheet" href="book-reader.css">\n<script src="book-reader.js"></script>\n'
    if not missing_page:
        # Last, so it can adjust everything above it.
        laptop, phone, *scripts = SCREEN_ASSETS
        head += (f'<link rel="stylesheet" href="{laptop}" media="not ({PHONE_MEDIA})">\n'
                 f'<link rel="stylesheet" id="fanout-phone" href="{phone}" media="{PHONE_MEDIA}">\n'
                 + "".join(f'<script src="{script}"></script>\n' for script in scripts))
    head = login + head
    idx = doc.lower().rfind("</head>")
    if idx == -1:
        doc = head + doc
    else:
        doc = doc[:idx] + head + doc[idx:]
    page.write_text(doc, encoding="utf-8")


def write_standalone_page(page: Path, title: str, site_title: str, login: str = "") -> None:
    """A page that is an app of its own: no reading styles or chapter bar, only a way home."""
    doc = set_title(page.read_text(encoding="utf-8"), title)
    doc = inject_before_body_end(doc, load_template("scene_nav.html").substitute(
        start=NAV_START, end=NAV_END, site_title=esc(site_title)))
    head = f'<link rel="manifest" href="../../{APP_MANIFEST}">\n' + SCENE_THEME + login
    idx = doc.lower().rfind("</head>")
    page.write_text(head + doc if idx == -1 else doc[:idx] + head + doc[idx:], encoding="utf-8")


def localstorage_keys(course_dir: Path) -> set[str]:
    keys = set()
    pat = re.compile(r"localStorage\s*(?:\.\s*(?:getItem|setItem|removeItem)\s*\(\s*|\[\s*)([\"'])([^\"']+)\1")
    for f in course_dir.rglob("*"):
        if f.suffix in (".js", ".html") and f.is_file():
            keys.update(m.group(2) for m in pat.finditer(f.read_text(encoding="utf-8", errors="replace")))
    return keys


# ---------------------------------------------------------------- build

def build(repo: Path, out: Path, manifest_path: Path, accepted: set[str] = frozenset()) -> list[str]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    errors: list[str] = []
    warnings: list[str] = []
    nav_tpl = load_template("nav.html")

    subjects_out = []
    seen_subject_slugs = {LOGIN_PAGE} if manifest.get("login") else set()
    storage_owner: dict[str, str] = {}

    # ---- warn about topic folders (contain <chapter>/index.html) missing from site.json
    listed_topics = {s["folder"] for s in manifest["topics"]}
    for d in sorted(p for p in repo.iterdir() if p.is_dir() and not p.name.startswith((".", "_"))):
        if d.name not in listed_topics and any(d.glob("*/index.html")):
            warnings.append(f"{d.name}/ looks like a topic (has <chapter>/index.html) but is not in site.json")

    # ---- validate everything first; copy nothing until it all passes
    plan = []  # (subject, [course dicts with resolved info])
    for subj in manifest["topics"]:
        s_slug = subj["slug"]
        s_dir = repo / subj["folder"]
        if not SLUG_RE.match(s_slug):
            errors.append(f"topic slug {s_slug!r} must be lowercase letters, digits and hyphens")
        if s_slug in seen_subject_slugs:
            errors.append(f"duplicate topic slug {s_slug!r}")
        seen_subject_slugs.add(s_slug)
        if not s_dir.is_dir():
            errors.append(f"topic folder not found: {subj['folder']!r} "
                          "(renamed? or, on GitHub, not opted in to .gitignore?)")
            continue

        listed = {c["folder"] for c in subj["chapters"]}
        for d in sorted(p for p in s_dir.iterdir() if p.is_dir() and not p.name.startswith(".")):
            if d.name not in listed:
                warnings.append(f"{subj['folder']}/{d.name} is not in site.json, so it is not published")

        courses, seen = [], set()
        for c in subj["chapters"]:
            if not c.get("published", False):
                continue
            where = f"{subj['folder']}/{c['folder']}"
            c_slug = c["slug"]
            if not SLUG_RE.match(c_slug):
                errors.append(f"{where}: slug {c_slug!r} must be lowercase letters, digits and hyphens")
            if c_slug in seen:
                errors.append(f"{where}: duplicate slug {c_slug!r}")
            seen.add(c_slug)

            c_dir = s_dir / c["folder"]
            index = c_dir / "index.html"
            if not c_dir.is_dir():
                errors.append(f"{where}: folder not found")
                continue
            if not index.is_file():
                errors.append(f"{where}: index.html is missing")
                continue

            for f in c_dir.rglob("*"):
                if f.is_file() and f.suffix.lower() in FORBIDDEN_SUFFIXES and not any(
                        part.startswith(".") for part in f.relative_to(c_dir).parts):
                    errors.append(f"{where}: {f.relative_to(c_dir)} would be published ({f.suffix} files must never be)")

            for html_file in [index] + [p for p in c_dir.rglob("*.html") if p != index]:
                for prob in check_local_refs(html_file, c_dir):
                    errors.append(f"{where}/{html_file.relative_to(c_dir)}: {prob}")

            meta = read_meta_js(c_dir / "meta.js")
            title = meta.get("title") or c.get("title", "")
            if strip_tags(title).lower() in TEMPLATE_TITLES:
                src = "meta.js" if meta.get("title") else "site.json"
                errors.append(f"{where}: title is still the template value {title!r} (from {src})")

            for key in localstorage_keys(c_dir):
                other = storage_owner.setdefault(key, where)
                if other != where:
                    warnings.append(f"localStorage key {key!r} is used by both {other} and {where}; "
                                    "on github.io they share one origin, so their progress would collide")

            courses.append({
                "dir": c_dir, "slug": c_slug,
                "title": strip_tags(title),
                "headline": strip_tags(meta.get("headline") or c.get("headline", "")),
                "lead": strip_tags(meta.get("lead") or c.get("lead", "")),
                "notes": c.get("notes", ""),
                "tab": c.get("tab", ""),
            })
        if not courses:
            warnings.append(f"topic {subj['folder']!r} has no published chapters, so it is left off the hub page")
        plan.append((subj, courses))

    lost, record = progress_check.check(
        repo, {f'{s["slug"]}/{c["slug"]}': c["dir"] for s, cs in plan for c in cs}, accepted)
    errors += lost

    if errors:
        raise BuildError("\n".join("  - " + e for e in errors))
    progress_check.save(repo, record)

    # ---- write
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    ignore = shutil.ignore_patterns(".*", "*.pdf", "*.PDF", "*.skill")

    course_card = load_template("chapter_card.html")
    subject_card = load_template("topic_card.html")
    site_title = manifest.get("site_title", "Study notes")

    # Standalone topics are linked by tabs on the hub, not by cards or topic menus.
    scenes = [(s, cs) for s, cs in plan if s.get("standalone")]
    plan = [(s, cs) for s, cs in plan if not s.get("standalone")]
    for subj, courses in scenes:
        for c in courses:
            dest = out / subj["slug"] / c["slug"]
            shutil.copytree(c["dir"], dest, ignore=ignore)
            write_standalone_page(dest / "index.html", f'{c["title"]} · {subj["title"]}', site_title,
                                  login_head(manifest, "../../", "scene"))
    scene_tab = load_template("scene_tab.html")
    tabs = "".join(scene_tab.substitute(href=f'{s["slug"]}/{c["slug"]}/', tab=esc(c["tab"] or c["title"]))
                   for s, cs in scenes for c in cs)

    for subj, courses in plan:
        s_out = out / subj["slug"]
        for i, c in enumerate(courses):
            dest = s_out / c["slug"]
            shutil.copytree(c["dir"], dest, ignore=ignore)
            prev_c = courses[i - 1] if i > 0 else None
            next_c = courses[i + 1] if i + 1 < len(courses) else None
            nav = nav_tpl.substitute(
                start=NAV_START, end=NAV_END,
                subject_title=esc(subj["title"]), title=esc(c["title"]),
                siblings=sibling_links((item["slug"], item["title"], item is c) for item in courses),
                prev=neighbour_link(prev_c, "prev", "Previous", subj["title"]),
                next=neighbour_link(next_c, "next", "Next", subj["title"]),
            )
            page = dest / "index.html"
            doc = page.read_text(encoding="utf-8")
            doc = set_title(doc, f'{c["title"]} · {subj["title"]}')
            doc = inject_before_body_end(doc, nav)
            write_reading_page(page, doc, site_root="../../", book_reader=subj.get("book_reader", False),
                               login=login_head(manifest, "../../", "chapter"))

        cards = "\n".join(course_card.substitute(
            href=f'{c["slug"]}/', title=esc(c["title"]),
            headline=esc(c["headline"] or c["lead"]),
            notes=(f'<span class="notes">{esc(c["notes"])}</span>' if c["notes"] else ""),
        ) for c in courses)
        write_reading_page(s_out / "index.html", load_template("topic.html").substitute(
            site_title=esc(site_title), title=esc(subj["title"]),
            topics=sibling_links((s["slug"], s["title"], s is subj) for s, cs in plan if cs),
            lead=esc(subj.get("lead", "")), cards=cards), site_root="../",
            book_reader=subj.get("book_reader", False), login=login_head(manifest, "../", "topic"))
        subjects_out.append((subj, courses))

    cards = "\n".join(subject_card.substitute(
        href=f'{s["slug"]}/', title=esc(s["title"]), lead=esc(s.get("lead", "")),
        count=f'{len(cs)} chapter{"s" if len(cs) != 1 else ""}',
    ) for s, cs in subjects_out if cs)
    write_reading_page(out / "index.html", load_template("hub.html").substitute(
        site_title=esc(site_title), lead=esc(manifest.get("site_lead", "")), cards=cards,
        tabs=tabs), home=True, login=login_head(manifest, "./", "home"))
    if manifest.get("login"):
        for asset in LOGIN_ASSETS:
            shutil.copyfile(TEMPLATES / asset, out / asset)
        (out / LOGIN_PAGE).mkdir()
        write_reading_page(out / LOGIN_PAGE / "index.html", load_template("requests.html").substitute(
            site_title=esc(site_title)), site_root="../", login=login_head(manifest, "../", "people"))
    write_reading_page(out / "404.html", load_template("404.html").substitute(
        site_title=esc(site_title)), missing_page=True)
    write_app_manifest(out, site_title, manifest.get("site_short_name", site_title),
                       manifest.get("site_lead", ""))
    return warnings


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repo", type=Path, default=HERE.parent, help="repo root (default: parent of _pages)")
    ap.add_argument("--out", type=Path, default=None, help="output folder (default: <repo>/_site)")
    ap.add_argument("--manifest", type=Path, default=HERE / "site.json")
    ap.add_argument("--accept-progress-loss", action="append", default=[], metavar="TOPIC/CHAPTER",
                    help="publish this chapter even though people's saved progress in it will be lost")
    args = ap.parse_args()
    repo = args.repo.resolve()
    out = (args.out or repo / "_site").resolve()

    try:
        warnings = build(repo, out, args.manifest, set(args.accept_progress_loss))
    except BuildError as e:
        print("Build failed:\n" + str(e), file=sys.stderr)
        return 1
    for w in warnings:
        print("warning: " + w, file=sys.stderr)
    pages = sum(1 for _ in out.rglob("index.html"))
    print(f"Built {out} ({pages} index pages).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
