# Fanout study notes

Interactive HTML workbooks from the Fanout courses, published on GitHub Pages.
Every push to `main` rebuilds and redeploys the site.
Full hosting guide: [DEPLOY-GITHUB-PAGES.md](DEPLOY-GITHUB-PAGES.md).

## The convention: topic › chapter › index.html

```
fanout/                                        <- git repo root (~/Documents/fanout)
├── .github/workflows/pages.yml                build + deploy on push to main
├── .gitignore                                 opt-in: only listed folders are tracked
├── README.md                                  this file
├── AGENTS.md                                  rules for coding agents
├── _pages/
│   ├── build_site.py                          stdlib-only build script
│   ├── site.json                              topics → chapters, slugs, published flags
│   └── templates/                             hub, topic page, cards, nav bar, 404
│
├── Advancedmathematics for ML/                TOPIC (first one)
│   ├── Linear Algebra Workbook/               CHAPTER
│   │   ├── index.html                         entry point (required)
│   │   ├── meta.js                            title / headline / lead (optional)
│   │   └── *.js                               anything index.html loads, by relative path
│   ├── Vector Spaces Workbook/
│   └── …
│
└── Agentic Engineering/                       TOPIC (future example)
    ├── 01 Tool Use/index.html
    └── …
```

- A **topic** is a top-level folder in `fanout/`.
- A **chapter** is a folder inside a topic, with its own `index.html`. It must be self-contained:
  every local file it loads lives inside the chapter folder (CDN links like KaTeX are fine).
- Folder names can have spaces and commas. They are never renamed; `site.json` maps each one to a
  short URL slug.

Published URLs (all links are relative, so the repo name doesn't matter):

```
https://<user>.github.io/<repo>/                                  hub: one card per topic
https://<user>.github.io/<repo>/maths-for-ml/                     topic: one card per chapter
https://<user>.github.io/<repo>/maths-for-ml/vector-spaces/       a chapter
https://<user>.github.io/<repo>/agentic-engineering/tool-use/      a chapter in another topic
```

## site.json

```json
{
  "site_title": "Fanout study notes",
  "site_short_name": "N Notes",
  "site_lead": "…",
  "topics": [
    {
      "folder": "Advancedmathematics for ML",
      "slug": "maths-for-ml",
      "title": "Advanced Mathematics for ML",
      "lead": "Linear algebra, calculus and probability for machine learning.",
      "chapters": [
        {"folder": "Vector Spaces Workbook", "slug": "vector-spaces", "title": "Vector Spaces", "notes": "4.1–4.4", "published": true}
      ]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `folder` | Exact folder name on disk |
| `slug` | URL segment: lowercase letters, digits, hyphens. Unique within its topic; topic slugs unique site-wide. Don't change it once published, or old links break |
| `title` | Fallback title when the chapter has no `meta.js` title |
| `headline` | Optional card text when there's no `meta.js` headline |
| `notes` | Short label on the card, e.g. section numbers `4.1–4.4` |
| `published` | `false` keeps the chapter in the repo but off the site |

List order is the order on the topic page and the order of Prev / Next.

## Add a chapter to an existing topic

1. Put the folder in the topic, e.g. `Advancedmathematics for ML/Probability Workbook/index.html`.
2. Add (or update) its entry in that topic's `chapters` in `_pages/site.json`.
3. Test locally (below), then commit and push.

## Add a new topic: worked example "Agentic Engineering"

1. Create the folders:
   ```
   fanout/Agentic Engineering/01 Tool Use/index.html
   fanout/Agentic Engineering/02 Planning, Memory and Reflection/index.html
   ```
2. Opt the folder in to git. In `.gitignore`, under `# Topics`, add:
   ```
   !/Agentic Engineering/
   ```
   Without this line git ignores the folder and the GitHub build fails with "topic folder not found".
3. Add the topic to `topics` in `_pages/site.json`:
   ```json
   {
     "folder": "Agentic Engineering",
     "slug": "agentic-engineering",
     "title": "Agentic Engineering",
     "lead": "Building software with LLM agents.",
     "chapters": [
       {"folder": "01 Tool Use", "slug": "tool-use", "title": "Tool Use", "notes": "", "published": true},
       {"folder": "02 Planning, Memory and Reflection", "slug": "planning-memory", "title": "Planning, Memory and Reflection", "notes": "", "published": false}
     ]
   }
   ```
4. Test, then publish:
   ```bash
   python3 _pages/build_site.py && python3 -m http.server 8780 --directory _site
   git add -A && git status        # new topic's files listed, no PDFs
   git commit -m "Add Agentic Engineering topic" && git push
   ```

The hub picks up the new topic card by itself. A topic with no published chapters stays off the
hub until one is published.

## Add a 3D scene or other full-screen page

Pages that are apps of their own, like `3D scenes/Leeward`, go in a topic with `"standalone": true`.
Each published chapter gets a tab on the hub instead of a card, labelled with its `tab` text (or its
title). The build leaves out the reading styles and the chapter bar, follows the site's light or dark
choice, and adds one link back to the hub from `templates/scene_nav.html`. A page can set
`--fanout-home-right` in its CSS to move that link clear of its own controls.

```json
{"folder": "Leeward", "slug": "leeward", "title": "Leeward", "tab": "Leeward: 3D oak, 40 years old", "published": true}
```

## What the build does

`python3 _pages/build_site.py` writes `_site/` (git-ignored) and never changes source folders.

- Copies each published chapter to `_site/<topic-slug>/<chapter-slug>/`, skipping hidden files.
- Sets the page `<title>` from `meta.js` (read as text, not run), else from `site.json`.
- Adds a trail to every topic and chapter page (Home › topic › chapter, where the last part opens a
  list of its neighbours) from `templates/nav.html`, and a bottom bar that names the previous and next
  lesson. `fanout-nav.js` runs both; `fanout-laptop.css` and `fanout-phone.css` style them.
- Gives phones their own layout from `templates/fanout-phone.css` and `fanout-phone.js`: the bar becomes
  Lessons, Back, Next, More, and lessons, formulas and diagrams fit the screen. `PHONE_MEDIA` in the
  build script decides which screens get it; every other screen gets `fanout-laptop.css`.
- Shows a Continue card on the hub once a lesson has been opened in that browser.
- Generates the hub, one page per topic, and `404.html`.
- Writes `manifest.webmanifest` and links it from every page except `404.html`, so Chrome can install
  the site as an app. The name under the icon is `site_short_name` in `site.json`; the icons are
  `templates/fanout-icon-*.png`, exported from `fanout-icon.svg`. There is no service worker, so the app needs a connection.

It **stops** (and leaves the old `_site` alone) if a published chapter has: no `index.html`; a
local `script`/`link`/`img` file that's missing or outside its folder; a template title (`Course`,
`Course title`); a duplicate or malformed slug; or any `.pdf` / `.skill` file. A missing topic
folder also stops it.

It **warns** about chapter folders not in `site.json`, top-level folders that look like topics but
aren't in `site.json`, and two chapters sharing a `localStorage` key (every chapter shares one
origin on github.io, so their saved progress would mix).

## Logins and saved progress

Readers log in with Google. New people see "Waiting for approval" until you accept them on the People
page (`/requests/`, linked at the bottom of the home page once you're logged in). Their progress then follows
them to any device. Adding notes needs nothing extra: new chapters are covered by the build.

If a change would lose saved progress (a new chapter title, a changed lesson id, a question added in the
middle), the build stops and says what to do instead. The details are in `AGENTS.md`.

## Leadership reader

Use the built site to open the reader. Choose **Read the full PDF** on the Leadership
page and select your 281-page copy of *Leadership on the Line, With a New Preface*.
**Remember PDF** stores a copy in IndexedDB for this browser and site. **Forget PDF**
removes the stored copy and the page bookmark. The original file stays on your device.
The chapter notes and exercises work without the PDF.

For topics with `book_reader` enabled, the build copies the reader and Mozilla PDF.js
into the topic and each chapter. The renderer in `_pages/templates/pdfjs/` comes from
`pdfjs-dist` 5.6.205 (legacy build, Apache 2.0). The book is never part of the build.

## First-time setup

```bash
cd ~/Documents/fanout
unzip -n ~/Downloads/fanout-pages.zip        # -n: never overwrite an existing file
git init -b main
git config user.name  "Your Name"
git config user.email "ID+USERNAME@users.noreply.github.com"   # github.com/settings/emails

python3 _pages/build_site.py && python3 -m http.server 8780 --directory _site
# open http://localhost:8780/

git add -A
git status            # everything listed here becomes public
git status --ignored  # PDFs, .DS_Store and untracked fanout folders should be here

brew install gh && gh auth login
gh repo create <repo-name> --public --source=. --remote=origin
gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow   # before the first push
git commit -m "Publish study notes"
git push -u origin main
```

Watch the run in the repo's **Actions** tab. The site URL appears on the deploy job and under
**Settings → Pages**.

## Rules

- Never commit PDFs or `.skill` files. `.gitignore` blocks them and the build refuses to publish them.
- Don't rename topic or chapter folders; change `title` or `slug` in `site.json` instead.
- Publish only by pushing to `main`. There's no manual upload.
