"""Stop a change that would lose or mix up people's saved progress.

A workbook files progress under a key (meta.js `key`, or one made from its title), then by lesson id,
then by each question's place in its lesson. So a new title, a changed lesson id, or a question added
in the middle quietly moves people's answers to the wrong place.

progress.json records all of that for every published chapter. Each local build rewrites it, and it is
committed with the chapter. Builds compare the chapters with the record that is live (origin/main), so
drafts that were never published can change freely.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

RECORD = "progress.json"
TOKEN = re.compile(
    r"""\[\s*["']ck["']\s*,\s*\{(?P<named>[^`{}]{0,60}?\bid\s*:\s*["'][\w-]+["'])?"""  # a check, maybe with its own id
    r"""|\bid\s*:\s*["'](?P<id>[\w-]+)["']\s*,\s*(?P<kind>num|lv|title)\b"""  # a chapter part or a lesson
    r"""|\b(?P<practice>practice)\s*:\s*\["""
    r"""|\bq\s*:\s*(?:String\.raw|R)?\s*(?P<qm>["'`])(?P<q>(?:\\.|(?!(?P=qm)).){1,80})"""
    r"""|\bL\(\s*["'](?P<helper>l\d+)["']\s*,|\bunit\(\s*(?P<unit>\d+)\s*,"""  # lessons made by a helper
    r"""|\b[NC]\(\s*(?:R\s*)?(?P<hm>["'`])(?P<helped>(?:\\.|(?!(?P=hm)).){1,80})"""  # and a helper's check
    r"""|"question"\s*:\s*"(?P<case>(?:\\.|[^"\\]){1,80})"""  # leadership: one lesson per question
    r"""|\[\s*[0-5]\s*,\s*(?:String\.raw|R)?\s*(?P<im>["'`])(?P<item>(?:\\.|(?!(?P=im)).){1,80})""", re.S)  # a practice question: [level, text, ...]


def storage_key(meta_js: Path) -> str | None:
    if not meta_js.is_file():
        return None
    src = meta_js.read_text(encoding="utf-8", errors="replace")
    found = {name: re.search(r"""(?:^|[\s{,;])["']?%s["']?\s*:\s*(["'`])((?:\\.|(?!\1).)*)\1""" % name, src, re.S)
             for name in ("key", "title")}
    if found["key"]:
        return found["key"].group(2)
    if found["title"]:
        title = re.sub(r"\\(.)", r"\1", found["title"].group(2))
        return "course-" + re.sub(r"[^a-z0-9]+", "-", title.lower()) + "-v1"
    return None


def fingerprint(text: str) -> str:
    return hashlib.sha1(re.sub(r"\W+", "", text).encode()).hexdigest()[:6]


def chapter_record(folder: Path) -> dict | None:
    """What saved progress depends on: {"key": ..., "lessons": {"c1-l2": [question marks in order]}}."""
    key = storage_key(folder / "meta.js")
    if not key:
        return None
    page = (folder / "index.html").read_text(encoding="utf-8", errors="replace")
    lessons: dict[str, list[str]] = {}
    for src in re.findall(r"""<script[^>]*\bsrc=["']([^"':]+\.js)["']""", page):
        script = folder / src
        if not script.is_file():
            continue
        part, lesson, in_check = "", "", False
        for m in TOKEN.finditer(script.read_text(encoding="utf-8", errors="replace")):
            if m["id"]:
                if m["kind"] == "num":
                    part, lesson = m["id"], ""
                elif part and not in_check:
                    lesson = f"{part}-{m['id']}"
                    lessons.setdefault(lesson, [])
            elif m["helper"] or m["unit"]:
                lesson = f"{part}-{m['helper'] or 'l' + m['unit']}"
                lessons.setdefault(lesson, [])
            elif m["helped"]:
                if lesson:
                    lessons[lesson].append(fingerprint(m["helped"]))
            elif m["case"]:
                lessons.setdefault("lessons", []).append(fingerprint(m["case"]))
            elif m["practice"]:
                lesson = f"{part}-practice" if part else ""
                if lesson:
                    lessons.setdefault(lesson, [])
            elif m["q"]:
                # A check with its own id keeps its answers wherever it moves.
                if in_check == "numbered" and lesson:
                    lessons[lesson].append(fingerprint(m["q"]))
                in_check = False
            elif m["item"]:
                if lesson.endswith("-practice"):
                    lessons[lesson].append(fingerprint(m["item"]))
            else:
                in_check = "named" if m["named"] else "numbered"
    return {"key": key, "lessons": lessons}


def live_record(repo: Path) -> dict:
    """The record people's saved progress was made with."""
    path = repo / "_pages" / RECORD
    if not os.environ.get("CI"):
        def git(*args):
            return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)
        if git("rev-parse", "--verify", "-q", "origin/main").returncode == 0:
            live = git("show", f"origin/main:_pages/{RECORD}")
            return json.loads(live.stdout) if live.returncode == 0 else {}  # {}: nothing live is recorded yet
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def problems(where: str, before: dict, now: dict | None) -> list[str]:
    if now is None or now["key"] != before["key"]:
        return [f"{where}: its saved progress is filed under {before['key']!r}, but the title or key changed, so "
                f"everyone would start from zero. Keep the new title and add  key: '{before['key']}'  to meta.js"]
    out = []
    for lesson, marks in before["lessons"].items():
        current = now["lessons"].get(lesson)
        if current is None:
            out.append(f"{where}: lesson {lesson} is gone or has a new id, so its saved answers would be lost. "
                       "Give it back its old id")
            continue
        moved = next((i for i, mark in enumerate(marks)
                      if current[i:i + 1] != [mark] and mark in current), None)
        if moved is not None:
            out.append(f"{where}: question {moved + 1} of {lesson} moved, so saved answers would show under the wrong "
                       "question. Add new questions at the end of the lesson" +
                       ("" if lesson.endswith("-practice") else ", or give the new check its own id"))
    return out


def check(repo: Path, chapters: dict[str, Path], accepted: set[str]) -> tuple[list[str], dict]:
    """chapters: {"topic/chapter" slugs: folder}. Returns problems and the new record."""
    before = live_record(repo)
    now = {where: chapter_record(folder) for where, folder in chapters.items()}
    found = [p for where, old in before.items() if where in now and where not in accepted
             for p in problems(where, old, now[where])]
    return found, {where: record for where, record in sorted(now.items()) if record}


def save(repo: Path, record: dict) -> None:
    if os.environ.get("CI"):
        return
    lines = ",\n".join(f"{json.dumps(where)}: {json.dumps(r, separators=(',', ':'))}" for where, r in record.items())
    path, text = repo / "_pages" / RECORD, "{\n" + lines + "\n}\n"
    if not path.is_file() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8")
