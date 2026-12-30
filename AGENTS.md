# AGENTS.md

Instructions for coding agents working in this repo. Read README.md for the human-facing version.

## What this repo is

A static site of self-contained HTML study workbooks, built by `_pages/build_site.py` (Python 3,
standard library only) and deployed to GitHub Pages by `.github/workflows/pages.yml` on push to `main`.

## Layout (do not deviate)

```
<repo root>/<Topic folder>/<Chapter folder>/index.html
```

- Topic = top-level folder (e.g. `Advancedmathematics for ML`). Chapter = folder inside it.
- Each chapter has `index.html` and optionally `meta.js` plus other assets. All local paths in a
  chapter are relative and stay inside that chapter folder. No `../` references, no shared folders
  between chapters.
- Tooling lives only in `_pages/` (build script, `site.json`, `templates/`). Don't put build files
  inside topic or chapter folders.
- `_site/` is build output. Never edit or commit it.

## Hard rules

1. **Never commit `.pdf` or `.skill` files**, anywhere. They are source material that must not be
   public. Don't remove `*.pdf`, `*.PDF` or `*.skill` from `.gitignore`, and don't weaken the build
   check that rejects them.
2. **Never rename or move topic or chapter folders.** Map names to URLs in `site.json`.
3. **Don't change a published slug.** It breaks existing links and bookmarks.
4. **Don't edit chapter HTML/JS to work around a build failure** unless the user asked; report the
   failure instead. The build's nav bar and title rewrite happen on the copy in `_site/` only.
5. **Publishing happens only through `git push` to `main`.** Don't upload files, call the Pages API
   to deploy, push other branches to deploy, or change the workflow's trigger without being asked.
6. `.gitignore` is an allowlist (`/*` then `!/<folder>/`). Don't replace it with a blocklist; that
   would commit everything else in the user's `fanout` folder.
7. Keep `build_site.py` stdlib-only. No `pip install` in the workflow.

## Add a chapter

1. Chapter folder exists at `<Topic>/<Chapter>/index.html`.
2. Append to that topic's `chapters` list in `_pages/site.json` (list order = page order and Prev/Next):
   ```json
   {"folder": "<exact folder name>", "slug": "<slug>", "title": "<Title>", "notes": "", "published": true}
   ```
3. Run the test command. Fix only `site.json` problems yourself; report problems in chapter files.

## Add a topic

1. Add `!/<Topic folder>/` to `.gitignore` under `# Topics`. Without it, CI can't see the folder and
   fails with "topic folder not found".
2. Append to `topics` in `_pages/site.json`:
   ```json
   {"folder": "<exact folder name>", "slug": "<slug>", "title": "<Title>", "lead": "<one line>", "chapters": [ ... ]}
   ```
3. Run the test command. Then `git add -A && git status` and confirm the new files are listed and
   no `.pdf` / `.skill` / `.DS_Store` is.

Full-screen pages (3D scenes) go in a topic with `"standalone": true`. Its chapters get a hub tab
(`"tab"` text, else the title) and a link home, but no card, topic page, reading styles or Prev/Next.

## Slugs and names

- Slug pattern: `^[a-z0-9]+(-[a-z0-9]+)*$`, e.g. `least-squares-pca`.
- Topic slugs are unique site-wide; chapter slugs are unique within their topic.
- Keep slugs short and descriptive; drop words like "workbook".
- Folder names may contain spaces, commas and en dashes. Quote paths in shell commands.

## Titles

Chapter title comes from `meta.js` (regex on `title:` / `headline:` / `lead:` string values; the file
is never executed), falling back to `site.json`. Titles `Course`, `Course title`, `Untitled` or empty
fail the build. Keep `published: false` for template chapters.

## What the build checks

Fails (exit 1, `_site/` left untouched) when a **published** chapter has:
- no `index.html`, or its topic or chapter folder is missing
- a local `<script src>`, `<link href>`, `<img src>` or `<source src>` that doesn't exist or points outside the chapter
- a template title
- a duplicate or malformed slug (topic or chapter)
- any `.pdf` or `.skill` file

Warns (exit 0) on: chapter folders not in `site.json`; top-level folders with `*/index.html` that
aren't topics in `site.json`; a `localStorage` key literal used by more than one chapter (all
chapters share one origin on github.io).

## Test command

```bash
python3 _pages/build_site.py && python3 -m http.server 8780 --directory _site
```

Then open `http://localhost:8780/`, check the hub, the topic page and one chapter's Prev/Next.
Run the build before every commit that touches `site.json`, `.gitignore`, `_pages/` or a chapter.

## Commits

Small, one topic or chapter per commit where possible, message like `Add <chapter> to <topic>`.
Don't commit `_site/`, `.DS_Store`, `.claude/settings.local.json`, PDFs or `.skill` files.
