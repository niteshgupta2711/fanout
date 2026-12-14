# Plan: host the Maths-for-ML workbooks on GitHub Pages

Status: **plan only, nothing run yet** (drafted 2026-12-13).
Goal: one Git repo for this folder. Every push to `main` rebuilds and redeploys a public site with a hub page that links to each workbook:

```
https://<github-user>.github.io/maths-for-ml/                      ← hub: all courses, in order
https://<github-user>.github.io/maths-for-ml/vector-spaces/        ← one workbook
https://<github-user>.github.io/maths-for-ml/eigenvalues/#c2-l3    ← deep link to a lesson
```

---

## 1. What's in the folder today

| # | Folder | Site slug | Fanout notes | State |
|---|--------|-----------|--------------|-------|
| 1 | Linear Algebra Workbook | `linear-algebra` | earlier sections | ready |
| 2 | Vector Spaces Workbook | `vector-spaces` | 4.1–4.4 | ready |
| 3 | Eigenvalues and Diagonalization Workbook | `eigenvalues` | 5.1–5.2 | ready |
| 4 | Inner Products and Orthogonality Workbook | `inner-products` | 6.1–6.3 | ready |
| 5 | Quadratic Forms and SVD Workbook | `quadratic-forms-svd` | 7.1–7.2 | ready |
| 6 | Least Squares, Regression and PCA Workbook | `least-squares-pca` | 8.1–8.3 | ready |
| 7 | Multivariable Calculus Workbook | `multivariable-calculus` | 9.1–9.8 | ready |
| 8 | Probability Workbook | `probability` | — | **in progress** (still the template: `meta.js` title is "Course title") |

The workbooks are already suitable for GitHub Pages:

- **Pure static files.** Each folder is `index.html` + `*.js`. There's no build step and no server code.
- **All local paths are relative** (`<script src="c1.js">`), and every folder is self-contained (Eigen keeps its own copy of `figs2.js`). They work from any sub-path.
- **External assets come from public CDNs only**: Google Fonts and KaTeX 0.16.9 on cdnjs. Both load fine from `github.io`.
- **Progress is saved in `localStorage`** with a separate key per course (`la-workbook-v1`, `course-<title>-v1`), so courses won't overwrite each other's progress on the shared `github.io` origin.
- **No Claude-specific runtime APIs** are used, so the pages run unchanged outside claude.ai.

Things to know before publishing:

- **Folder names contain spaces and commas.** URLs would look like `/Least%20Squares,%20Regression%20and%20PCA%20Workbook/`. The plan maps each folder to a clean slug at build time, so **no folders get renamed**. That way `.claude/launch.json`, the preview configs and the existing claude.ai artifacts all keep working.
- **Four pages ship with `<title>Course</title>`**: Vector Spaces, Eigen, Multivariable Calculus and Probability. The JS fixes the title at runtime, but link previews and search engines see "Course". The build step will rewrite the static title from `meta.js`.
- **Progress does not transfer.** What you saved on the claude.ai artifact pages stays there, because it's a different origin. The GitHub Pages copy starts fresh.
- **The folders are the source of truth.** After this is set up, a `git push` updates the site. The claude.ai artifacts become a separate copy that only changes if you republish them.

---

## 2. Repo layout (adds files, moves nothing)

```
Advancedmathematics for ML/
├── Linear Algebra Workbook/ … Probability Workbook/   (unchanged)
├── courses.json                 ← manifest: order, slug, published flag
├── scripts/build_site.py        ← assembles _site/ and checks every course
├── site/hub.html                ← template for the landing page
├── .github/workflows/pages.yml  ← build + deploy on every push to main
├── .gitignore
├── README.md                    ← short: what this is, link to the site
└── HOSTING-PLAN.md              ← this file
```

### `courses.json`: the only file you edit to add a course

```json
{
  "site_title": "Mathematics for Machine Learning: Interactive Workbooks",
  "base_path": "/maths-for-ml/",
  "courses": [
    { "folder": "Linear Algebra Workbook",                     "slug": "linear-algebra",         "notes": "",        "published": true  },
    { "folder": "Vector Spaces Workbook",                      "slug": "vector-spaces",          "notes": "4.1–4.4", "published": true  },
    { "folder": "Eigenvalues and Diagonalization Workbook",    "slug": "eigenvalues",            "notes": "5.1–5.2", "published": true  },
    { "folder": "Inner Products and Orthogonality Workbook",   "slug": "inner-products",         "notes": "6.1–6.3", "published": true  },
    { "folder": "Quadratic Forms and SVD Workbook",            "slug": "quadratic-forms-svd",    "notes": "7.1–7.2", "published": true  },
    { "folder": "Least Squares, Regression and PCA Workbook",  "slug": "least-squares-pca",      "notes": "8.1–8.3", "published": true  },
    { "folder": "Multivariable Calculus Workbook",             "slug": "multivariable-calculus", "notes": "9.1–9.8", "published": true  },
    { "folder": "Probability Workbook",                        "slug": "probability",            "notes": "",        "published": false }
  ]
}
```

The `published` flag controls what goes live. Unfinished courses stay in the repo, but the site skips them. You can launch with all eight at once ("once all lessons are ready"), or launch the seven finished ones now and switch Probability on later.

### `scripts/build_site.py` (Python standard library only; runs locally and in CI)

1. Wipe `_site/` and read `courses.json`.
2. For each course with `"published": true`:
   - copy the folder to `_site/<slug>/`, skipping `.DS_Store`
   - read `title` / `headline` / `lead` from `meta.js` (Linear Algebra has no `meta.js`, so it uses the manifest entry)
   - rewrite the static `<title>` in `_site/<slug>/index.html`
   - inject a small fixed "← All courses" link (and next/previous course links) before `</body>`. The source files stay untouched.
3. **Checks that fail the build** (so a broken course never deploys):
   - the folder exists and has `index.html`
   - every local `<script src>` / `<link href>` file exists, which catches a missing `figsN.js`
   - the title is not a template value (`Course`, `Course title`)
   - slugs are unique, and no published file is a `.pdf` or `.skill`
4. Generate `_site/index.html` from `site/hub.html`: one card per course, in order, with its title, headline, Fanout sections and a link. It uses the same fonts as the workbooks.
5. Write `_site/404.html`, which links back to the hub.

To test locally: `python3 scripts/build_site.py && python3 -m http.server 8780 --directory _site`. Add this as a `site-preview` entry in `.claude/launch.json` on a port that's free; 8765–8772 are taken.

### `.github/workflows/pages.yml`

```yaml
name: Deploy workbooks to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:          # manual "Run workflow" button
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: python3 scripts/build_site.py     # fails here if any course is broken
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: _site
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Bump the action versions to their latest majors when you run this. This uses the Actions-based Pages source, so there's no `gh-pages` branch and no Jekyll processing.

### `.gitignore`

```
.DS_Store
_site/
.claude/settings.local.json
*.pdf        # Fanout's source PDFs must never be committed
*.skill      # the course-builder skill package is a tool, not site content
```

---

## 3. Steps when you're ready

### Phase A: local only (safe; nothing leaves the machine)

1. `git init -b main` in this folder.
2. Set your git identity. Git 2.54 is installed, but no `user.name` or `user.email` is configured. Using GitHub's private noreply email keeps your real address out of the public commit history:
   ```
   git config --global user.name "Your Name"
   git config --global user.email "<id>+<username>@users.noreply.github.com"
   ```
3. Add `courses.json`, `scripts/build_site.py`, `site/hub.html`, the workflow, `.gitignore` and `README.md`.
4. Run the build. Open `_site/` in the preview browser and check the hub, each course, a lesson deep link, a figure, a check question, and that progress survives a reload.
5. First commit.

### Phase B: publish (needs your go-ahead, because the site goes public)

1. Install and sign in to the GitHub CLI. It isn't installed yet; Homebrew is:
   ```
   brew install gh
   gh auth login
   ```
2. Create the repo without pushing yet:
   ```
   gh repo create maths-for-ml --public --source . --remote origin
   ```
3. Turn on Pages with "GitHub Actions" as the source, **before** the first push. Otherwise the first deploy fails with "Pages site not found".
   ```
   gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow
   ```
   You can also do this in the browser under Settings → Pages → Source: GitHub Actions.
4. `git push -u origin main`. Watch the run with `gh run watch`, then open the URL that the deploy job prints.

### Phase C: every later update

- **Edit a lesson:** commit and push. The site updates in about 1 minute.
- **Add a new workbook** (e.g. finish Probability, or add the next Fanout PDF): build the folder as usual, add or flip its `courses.json` entry to `"published": true`, then push.
- **Roll back:** `git revert <commit>` and push, or re-run an older successful workflow run.

---

## 4. Decisions to make before Phase B

1. **Public visibility.** A GitHub Pages site is public on the open internet, even from a private repo. (Private repos with Pages also need a paid plan.) The workbooks name Fanout and are built from its course notes. The PDFs themselves are never committed, and `*.pdf` is gitignored. Decide whether you're comfortable publishing Fanout-derived material publicly, or whether to remove the Fanout section references from the published pages.
2. **Repo name and URL.** The default is `maths-for-ml`, which gives `<user>.github.io/maths-for-ml/`. If you rename it, change `base_path` in `courses.json` too. A custom domain is optional later: add a `CNAME` and set it under Settings → Pages.
3. **Launch timing.** Either publish the seven finished workbooks now and add Probability later, or wait and launch all eight together. The `published` flag supports both.

## 5. Optional extras (not needed for launch)

- **Headless smoke test in CI.** Use Playwright to open each course and fail the build if the console shows errors. This catches JS errors that the file-existence check can't.
- **Self-host KaTeX and the fonts** so the site doesn't depend on cdnjs or Google Fonts.
- **"Export / import progress" button** so you can move saved progress between devices or origins.
