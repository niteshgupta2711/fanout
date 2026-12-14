# Deploying fanout to GitHub Pages

How this site works and how to run it yourself. Live site: https://niteshgupta2711.github.io/fanout/
Repo: https://github.com/niteshgupta2711/fanout

## 1. The rule that never changes

```
~/Documents/fanout/                 <- git repo root
├── <Topic folder>/                 e.g. "Advancedmathematics for ML", later "Agentic Engineering"
│   ├── <Chapter folder>/
│   │   ├── index.html              required: the chapter page
│   │   └── *.js, images ...        anything index.html loads, with relative paths
│   └── <Chapter folder>/ ...
├── _pages/                         the publishing machinery (don't put content here)
│   ├── site.json                   which topics/chapters go live, in what order
│   ├── build_site.py               turns the folders into the website
│   └── templates/                  hub page, topic page, nav bar, 404
├── .github/workflows/pages.yml     GitHub runs the build and publishes on every push
├── .gitignore                      opt-in list: only named folders are committed
├── README.md, AGENTS.md, DEPLOY-GITHUB-PAGES.md
```

Topic › chapter › index.html. Folder names can have spaces and commas; they are never renamed.
Each folder gets a clean web name (its `slug`) in `site.json`.

## 2. What happens when you `git push`

Think of it as a print shop: your folders are the manuscript, `site.json` is the table of contents,
`build_site.py` is the press, GitHub Actions is the shop that runs the press on every push.

1. You push to `main`.
2. GitHub Actions starts the workflow **Deploy study notes to GitHub Pages** (`.github/workflows/pages.yml`).
3. **build job** runs `python3 _pages/build_site.py`. It:
   - reads `site.json`
   - copies every chapter with `"published": true` to `_site/<topic-slug>/<chapter-slug>/`
   - sets each page's `<title>` from the chapter's `meta.js` (or the `title` in `site.json`)
   - adds a small "All chapters · Prev · Next" bar to each page (your source files are untouched)
   - builds the hub page (one card per topic), a page per topic (one card per chapter) and `404.html`
   - **stops the deploy** if a published chapter has no `index.html`, loads a local file that doesn't exist,
     still has a template title (`Course`, `Course title`), reuses a slug, or contains a `.pdf` / `.skill`
4. The `_site` folder is uploaded as the Pages artifact.
5. **deploy job** publishes it. About a minute after the push, the site is live.

Resulting URLs:

```
https://niteshgupta2711.github.io/fanout/                                hub: all topics
https://niteshgupta2711.github.io/fanout/maths-for-ml/                   one topic: its chapters
https://niteshgupta2711.github.io/fanout/maths-for-ml/vector-spaces/     one chapter
```

## 3. Everyday jobs

### Test before pushing (always)

```bash
cd ~/Documents/fanout
python3 _pages/build_site.py && python3 -m http.server 8780 --directory _site
# open http://localhost:8780/   (Ctrl+C to stop)
```

If the build prints `Build failed:` it names the chapter and the problem. `warning:` lines don't block anything.

### Edit a chapter you already published

Edit its files, then:

```bash
git add -A && git commit -m "Update <chapter>" && git push
```

### Add a chapter to an existing topic

1. Create `<Topic folder>/<New Chapter folder>/index.html` (+ its js).
2. Add one line to that topic's `chapters` list in `_pages/site.json`, in the order you want it shown:
   ```json
   {"folder": "Probability Workbook", "slug": "probability", "title": "Probability", "notes": "", "published": true}
   ```
   - `folder`: exact folder name on disk
   - `slug`: lowercase letters, digits, hyphens; becomes the URL
   - `title`: used if the chapter has no `meta.js` title
   - `notes`: short tag on the card, e.g. `"10.1–10.4"`; can be `""`
   - `published`: `false` keeps it in the repo but off the site
3. Test, commit, push.

### Add a new topic (e.g. Agentic Engineering)

1. Create the folders: `~/Documents/fanout/Agentic Engineering/<Chapter>/index.html`.
2. Opt the topic into git. In `.gitignore`, under `# Topics`, add:
   ```
   !/Agentic Engineering/
   ```
   Without this line git ignores the whole folder and GitHub never sees it.
3. Add the topic to `_pages/site.json` under `topics`:
   ```json
   {
     "folder": "Agentic Engineering",
     "slug": "agentic-engineering",
     "title": "Agentic Engineering",
     "lead": "One line shown on the hub card.",
     "chapters": [
       {"folder": "Tool Use", "slug": "tool-use", "title": "Tool Use", "notes": "", "published": true}
     ]
   }
   ```
4. Test, then check what will be committed:
   ```bash
   git add -A && git status        # only the new topic, site.json, .gitignore should appear
   git commit -m "Add Agentic Engineering" && git push
   ```

### Unpublish something

Set `"published": false` in `site.json` and push. The files stay in the repo; the page disappears from the site.

### Roll back a bad push

```bash
git log --oneline          # find the bad commit
git revert <commit> && git push
```

## 4. Watching a deploy and fixing failures

```bash
gh run list --limit 3      # recent runs
gh run watch               # follow the current run
gh run view --log-failed   # see why it failed
gh run rerun <run-id> --failed
```

Or open the repo's **Actions** tab. The red step tells you which part failed:

| Failed step | What it means | Fix |
|---|---|---|
| build → Build site | `build_site.py` found a problem | Read the message, fix the chapter, run the local test, push |
| deploy: *Branch "main" is not allowed to deploy to github-pages* | The `github-pages` environment doesn't allow `main` | Settings → Environments → github-pages → Deployment branches → add `main`, then Re-run failed jobs |
| deploy: *Pages site not found* / 404 | Pages isn't switched to GitHub Actions | Settings → Pages → Source: **GitHub Actions** |
| Page loads but a chapter is missing | It's `published: false`, or the topic isn't opted in to `.gitignore` | Fix and push |

## 5. One-time setup (already done; only for a new machine or a new repo)

### New Mac, same repo

```bash
brew install gh
gh auth login --web
git clone https://github.com/niteshgupta2711/fanout.git ~/Documents/fanout
```

### Starting a brand-new repo from scratch

Order matters: push first, then turn Pages on, then allow `main`.

```bash
cd ~/Documents/fanout
cp -R ~/Documents/fanout ~/Documents/fanout-backup-$(date +%Y%m%d)     # safety copy
git init -b main
LOGIN=$(gh api user -q .login); ID=$(gh api user -q .id)
git config user.name  "$LOGIN"
git config user.email "$ID+$LOGIN@users.noreply.github.com"           # keeps your real email out of public history
python3 _pages/build_site.py                                           # must pass
git add -A && git status                                               # review: no PDFs, only opted-in folders
git commit -m "First publish"
gh repo create fanout --public --source=. --remote=origin --push
gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow     # Pages source = GitHub Actions
gh api -X PUT  "repos/{owner}/{repo}/environments/github-pages" --input - <<'JSON'
{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
gh api -X POST "repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies" -f name=main
gh workflow run pages.yml && gh run watch
```

The `main` branch rule is the step that failed the first time: Pages was turned on before `main`
existed, so `main` was never allowed to deploy.

## 6. Things to know

- **Public.** Free GitHub Pages needs a public repo. Everything committed is readable by anyone.
- **Never committed:** PDFs, `.skill` files, `.DS_Store`, `_site/` (see `.gitignore`).
- **Progress** in each workbook is saved in the browser (`localStorage`) per site, so progress on
  claude.ai or localhost doesn't carry over to github.io.
- **Keep paths relative** in chapter HTML (`<script src="c1.js">`, not `/c1.js`) or they break under `/fanout/`.
- **Node 20 warning** in the build log is harmless for now; bump the action versions in `pages.yml` when newer majors are out.
