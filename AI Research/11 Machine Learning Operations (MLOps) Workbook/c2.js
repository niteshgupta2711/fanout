{
COURSE.push({
  id: 'c2', num: '2', title: 'Git: a history you can trust', blurb: 'Three places for every change, a clean way back, and teamwork without lost work.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Why not just save the file', goal: 'Say what a commit stores and why it beats copies of files.', b: [
 ['p', R`A classifier says “positive” when a score is at least <b>0.5</b>. Someone changes the threshold to 0.8. A week later nobody knows when, why, or what the file looked like before.`],
 ['p', R`<b>Git</b> keeps a history of a folder. Each entry is a <b>commit</b>: a full picture of all tracked files at one moment, with an author, a date, a message, and a link to the commit before it.`],
 ['rule', 'A commit has an exact name', R`Its ID is a hash computed from the content, the message and the parent commit. Change anything in the past and all later IDs change. So one short ID such as <code>a8ff2c9</code> names the whole state of the project, including its history.`],
 ['an', R`A photo album of a building site. Each photo shows the whole site on that day, with a note about what was done.`],
 ['trap', R`Thinking that Git and GitHub are the same. Git runs on your computer and needs no network. GitHub is a website that stores a copy and adds teamwork around it.`],
 ['ck', { k: 'choice', q: R`Your record says “trained with commit a8ff2c9”. What does that identify?`, o: [
   [R`All tracked files at that moment`, true, R`That is why a commit ID belongs in every training record.`],
   [R`Only the file that was changed last`, false, R`A commit is a picture of the whole project.`],
   [R`Also the data files that Git ignores`, false, R`Ignored files are not in the commit. Chapter 4 solves that.`]],
   hint: R`A photo of the whole site.`, sol: R`All tracked files, but nothing that Git was told to ignore.` }]
]},
{ id: 'l2', lv: 1, title: 'Three places: file, staging area, commit', goal: 'Predict which version of a file a commit will contain.', b: [
 ['p', R`A change passes through three places. The <b>working file</b> is what you see in the editor. The <b>staging area</b> holds what the next commit will contain. The <b>commit</b> is permanent history.`],
 ['p', R`<pre class="code"><code>git init -b main          # start a history
git add settings.json     # copy file to staging
git commit -m "Set threshold to 0.5"
git switch -c stricter-threshold  # new branch</code></pre>`],
 ['rule', '“git add” takes a copy', R`It copies the file <b>as it is now</b> into the staging area. If you edit the file again afterwards, the staged copy does not follow.`],
 ['viz', 'gitareas', 'Try this: edit to 0.8, git add, edit to 0.9, git commit. Which value is in the commit?'],
 ['ex', 'Staged 0.8, then edited to 0.9', R`You stage 0.8, change the file to 0.9 and commit without another <code>git add</code>.`, [
   R`Working file: 0.9. Staging area: 0.8. Last commit: 0.5.`,
   R`<code>git diff</code> compares the working file with the staging area: it shows 0.8 → 0.9.`,
   R`<code>git diff --cached</code> compares the staging area with the last commit: it shows 0.5 → 0.8.`,
   R`The commit takes the staged copy: it contains <b>0.8</b>. Your file still says 0.9, now as an unstaged change.`]],
 ['an', R`Packing a parcel. The table is your working folder, the open box is the staging area, and the sealed box is the commit. Changing something on the table does not change what is in the box.`],
 ['trap', R`Testing the working file and then committing an older staged copy. You tested 0.9 and shipped 0.8. Look at <code>git diff --cached</code> before every commit.`],
 ['ck', { k: 'num', q: R`Last commit: 0.5. You edit to 0.7, run <code>git add</code>, edit to 0.6 and run <code>git commit</code>. Which threshold is in the commit?`, a: 0.7,
   hint: R`What did git add copy?`, sol: R`The staged copy: 0.7. The 0.6 is still only in the working file.`, miss: [[0.6, R`That edit came after git add. It was never staged.`], [0.5, R`That is the commit before.`]] }]
]},
{ id: 'l3', lv: 2, title: 'Undo without losing history', goal: 'Choose between restore, revert and reset.', b: [
 ['p', R`There are three kinds of undo. They differ in what they touch, and in what they can destroy.`],
 ['p', R`<table class="t"><thead><tr><th>Command</th><th>What it does</th><th>Danger</th></tr></thead><tbody><tr><td><code>git restore FILE</code></td><td>Overwrites the working file with the staged version</td><td>Unsaved edits are gone for good</td></tr><tr><td><code>git restore --staged FILE</code></td><td>Takes the file out of the staging area; your edits stay</td><td>None</td></tr><tr><td><code>git revert COMMIT</code></td><td>Adds a <b>new</b> commit that does the opposite</td><td>None for others: history only grows</td></tr><tr><td><code>git reset --hard COMMIT</code></td><td>Moves the branch back and overwrites your files</td><td>Uncommitted work is lost; bad on shared branches</td></tr></tbody></table>`],
 ['ex', 'Take back the stricter threshold', R`Commits so far: 0.5, then 0.8. Users complain about too few positives.`, [
   R`<code>git revert --no-edit HEAD</code>. <code>HEAD</code> means the commit you are on.`,
   R`The file says 0.5 again.`,
   R`<code>git rev-list --count HEAD</code> prints <b>3</b>: set 0.5, raise to 0.8, revert.`,
   R`The history now says that 0.8 was tried and taken back. A reset would have hidden that.`]],
 ['rule', 'Shared or private', R`If others may already have the commit: <b>revert</b>. If it exists only on your computer: reset is fine.`],
 ['an', R`An accountant never rubs out a wrong entry. They add a correcting entry, so that everyone can see what happened.`],
 ['trap', R`Panic after a wrong reset. Commits are not deleted immediately. <code>git reflog</code> lists where your branch has been, and <code>git switch -c rescue ID</code> brings the lost commit back. Uncommitted edits cannot be saved this way.`],
 ['ck', { k: 'num', q: R`A branch has 5 commits. You revert the last one. How many commits does it have now?`, a: 6, l: 'commits',
   hint: R`Revert adds something.`, sol: R`$5+1 = 6$. The new commit undoes the fifth.`, miss: [[4, R`That would be a reset. Revert adds a commit.`]] }]
]},
{ id: 'l4', lv: 2, title: 'A clean state before every result', goal: 'Make sure that a result can be linked to a commit.', b: [
 ['p', R`You train a model and write the commit ID into the record. But you had edited the file and not committed. The ID then names code that did <b>not</b> produce the model.`],
 ['p', R`<pre class="code"><code>git rev-parse HEAD      # full ID of this commit
git status --short      # empty output = clean</code></pre>`],
 ['rule', 'Refuse a dirty start', R`A training script for a serious run should check that <code>git status --short</code> is empty, or store the difference (<code>git diff HEAD</code>) next to the ID. Otherwise the record is not true.`],
 ['p', R`Reading the short status: the first column is the staging area, the second the working file. <code>MM</code> means staged changes <b>and</b> newer unstaged ones. <code>??</code> means that Git does not know the file at all.`],
 ['an', R`Signing a contract while someone still changes page 3.`],
 ['trap', R`Overlooking <code>??</code>. An untracked <code>helper.py</code> works on your computer and is missing for everyone else.`],
 ['ck', { k: 'choice', q: R`<code>git status --short</code> prints <code> M train.py</code> (an M in the second column). You start a training run and record HEAD. What is wrong?`, o: [
   [R`HEAD does not contain the edited train.py that you ran`, true, R`Commit first, or store the difference.`],
   [R`Nothing, M means “master copy”`, false, R`M means modified.`],
   [R`Git will block the training`, false, R`Git does not know that you are training.`]],
   hint: R`Is the edit part of any commit?`, sol: R`The record names code that is not the code you ran.` }]
]},
{ id: 'l5', lv: 2, title: 'What belongs in Git and what does not', goal: 'Use .gitignore, and remove a file that is already tracked.', b: [
 ['p', R`Good for Git: code, settings, small text files, documentation, the small metadata files of DVC. Bad for Git: large data, model files, build results, environments and above all <b>secrets</b>.`],
 ['p', R`A file <code>.gitignore</code> lists patterns that Git should not pick up: <pre class="code"><code>.venv/
__pycache__/
data/
*.pkl
.env</code></pre>`],
 ['rule', 'Ignoring does not stop tracking', R`<code>.gitignore</code> only affects files that Git does not track yet. A file that was committed once stays tracked. Stop it with <code>git rm --cached data.csv</code> (the file stays on your disk) and commit that.`],
 ['trap', R`Deleting a password in a new commit and feeling safe. It is still in the old commit, and everyone with a copy can read it. The <b>first</b> step is always to make the password worthless: revoke it and create a new one. Cleaning the history comes second.`],
 ['an', R`Crossing out a phone number in your diary does not help if ten people have photographed the page. Change the number.`],
 ['ck', { k: 'choice', q: R`<code>data.csv</code> was committed last month. Today you add it to <code>.gitignore</code> and change the file. What does Git do?`, o: [
   [R`It still shows data.csv as modified`, true, R`It is tracked, so the ignore rule does not apply.`],
   [R`It ignores the change`, false, R`Only untracked files are ignored.`],
   [R`It deletes data.csv from the old commits`, false, R`Old commits never change.`]],
   hint: R`Was the file tracked before?`, sol: R`Run <code>git rm --cached data.csv</code> and commit.` }]
]},
{ id: 'l6', lv: 2, title: 'Branches, merges and conflicts', goal: 'Resolve a conflict by deciding, not by guessing.', b: [
 ['p', R`A <b>branch</b> is a movable name for a commit. You work on your own branch, and the shared branch <code>main</code> stays usable. A <b>merge</b> brings two lines of work together.`],
 ['p', R`If both sides changed the <b>same lines</b>, Git cannot know who is right. It writes both versions into the file: <pre class="code"><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
{"threshold": 0.6}
=======
{"threshold": 0.7}
&gt;&gt;&gt;&gt;&gt;&gt;&gt; stricter</code></pre> Above the line of equals signs is your branch, below it the other one.`],
 ['ex', 'Resolve it', R`One person chose 0.6, another 0.7.`, [
   R`Ask what each was for. 0.6 came from new validation data. 0.7 was a guess from a meeting.`,
   R`Edit the file to the correct final content and delete all three marker lines.`,
   R`Run the checks. The merged state is new: nobody has ever tested it.`,
   R`<code>git add settings.json</code>, then <code>git commit</code>. To give up instead: <code>git merge --abort</code>.`]],
 ['rule', 'No conflict is not the same as no problem', R`Git compares lines, not meaning. One branch renames a function. The other adds a new call with the old name in another file. The merge is clean and the program is broken. Only tests on the merged result find this.`],
 ['an', R`Two people edit the same recipe. If both change the amount of salt, someone must decide. If one halves the flour and the other doubles the water, nobody notices until dinner.`],
 ['trap', R`Choosing “mine” for every conflict to be done quickly. You silently delete a colleague’s work.`],
 ['ck', { k: 'choice', q: R`Two branches both passed their tests. The merge has no conflict. May you skip the tests on the merged result?`, o: [
   [R`No, the combination has never been tested`, true, R`Each part may be fine alone and still not fit the other.`],
   [R`Yes, Git would have reported a problem`, false, R`Git only reports overlapping lines.`],
   [R`Yes, two passes add up to one pass`, false, R`Each passed without the other’s changes.`]],
   hint: R`What does Git compare?`, sol: R`Test the merged state. CI does this automatically (chapter 9).` }]
]},
{ id: 'l7', lv: 2, title: 'GitHub and pull requests', goal: 'Describe the path of a change from your computer to the shared branch.', b: [
 ['p', R`A <b>remote</b> is a copy of the repository somewhere else, usually called <code>origin</code>. <code>git push</code> sends commits there. <code>git fetch</code> gets news without touching your files. <code>git pull</code> fetches and merges.`],
 ['p', R`A <b>pull request</b> (PR) is a proposal on GitHub: “please merge my branch into main”. Others read the difference, automatic checks run, and only then is it merged.`],
 ['ex', 'A good ML pull request', R`You raise the threshold from 0.5 to 0.8.`, [
   R`One purpose only. The renamed folder goes into another PR.`,
   R`The description says why: “support team can handle 50 cases a day, we send 90”.`,
   R`Evidence: precision and recall at both thresholds, on which data, with a link to the run.`,
   R`Risk and way back: “more customers are missed; revert this commit to undo”.`]],
 ['rule', 'What a merge does not prove', R`A merged PR means: somebody agreed and the checks passed. It is not evidence that the model is better. That evidence comes from an evaluation (chapter 7).`],
 ['an', R`Four eyes on a bank transfer.`],
 ['trap', R`A PR with 3,000 changed lines. Nobody reads it, everybody approves it. Under about 300 lines a reviewer still finds mistakes.`],
 ['ck', { k: 'choice', q: R`Which command brings the latest state of the remote to your computer <b>without</b> changing your working files?`, o: [
   [R`<code>git fetch</code>`, true, R`You can look first and merge later.`],
   [R`<code>git pull</code>`, false, R`It fetches and then also merges into your branch.`],
   [R`<code>git push</code>`, false, R`It goes the other way.`]],
   hint: R`Get, but do not mix.`, sol: R`<code>git fetch</code>, then for example <code>git log main..origin/main</code>.` }]
]},
{ id: 'l8', lv: 3, title: 'Find the commit that broke it', goal: 'Use bisect to search a long history in a few steps.', b: [
 ['p', R`The test passed 8 commits ago and fails today. Testing every commit works, but halving is faster. Git calls it <b>bisect</b>.`],
 ['p', R`<pre class="code"><code>git bisect start HEAD HEAD~8   # bad, then good
git bisect run python -m unittest
git bisect reset               # go back</code></pre> Git checks out the middle commit, runs the command, and uses the exit code: 0 means good, most others mean bad (125 means “skip this one”).`],
 ['rule', 'Halving', R`With $n$ candidate commits you need about $\log_2 n$ tests, rounded up. 8 commits: 3 tests. 1,000 commits: 10 tests.`],
 ['an', R`Looking up a word in a paper dictionary. You open it in the middle, not on page 1.`],
 ['p', R`For ML the “test” may be a short script that trains on a tiny sample and fails if the loss is above a limit. It must give the <b>same</b> answer each time, so fix the seed.`],
 ['trap', R`Bisecting with a flaky test. One wrong “good” sends the search into the wrong half, and it ends confidently at an innocent commit.`],
 ['ck', { k: 'num', q: R`64 commits lie between the last good and today’s bad state. About how many tests does bisect need?`, a: 6, l: 'tests',
   hint: R`How often can you halve 64 until one remains?`, sol: R`$2^6 = 64$, so 6 tests.`, miss: [[32, R`That is one halving. Continue.`], [64, R`That is testing every commit.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Tags, history rewriting and other sharp tools', goal: 'Name a release, and know which commands are unsafe on shared branches.', b: [
 ['p', R`A <b>tag</b> gives a commit a fixed, readable name: <code>git tag -a v1.2.0 -m "Delivery model 1.2"</code>. Unlike a branch it is not meant to move. Push it with <code>git push origin v1.2.0</code>.`],
 ['rule', 'Rebase and force-push', R`<code>git rebase main</code> replays your commits on top of the newest main. The history becomes a clean line, but the commits get <b>new IDs</b>. Do this only with commits that nobody else uses. After it a push needs force; prefer <code>--force-with-lease</code>, which refuses if somebody else has pushed in the meantime.`],
 ['p', R`Useful in daily work: <code>git log --oneline --graph</code> (see branches), <code>git show ID:path</code> (a file as it was then), <code>git blame FILE</code> (who changed which line, and in which commit), <code>git stash</code> (put unfinished edits aside), <code>git worktree add</code> (a second folder on another branch).`],
 ['an', R`Rebase rewrites your own diary before you publish it. Doing that to a diary that ten people already quote causes confusion.`],
 ['trap', R`Recording a <b>branch name</b> in a training record. “main” means something else tomorrow. Even a tag can be moved by someone with access. Record the full commit ID.`],
 ['ck', { k: 'choice', q: R`Your record contains the commit ID of a branch that you later rebased, and the old branch was deleted everywhere. What is the risk?`, o: [
   [R`The recorded commit may be cleaned up one day and can no longer be found`, true, R`Tag commits that produced important results, so that they stay reachable.`],
   [R`None, rebasing keeps the IDs`, false, R`Rebased commits get new IDs.`],
   [R`Git changes your record automatically`, false, R`Git does not know about your record.`]],
   hint: R`Which name still points to the old commit?`, sol: R`Unreachable commits are removed eventually. A tag protects them.` }]
]},
{ id: 'l10', lv: 4, title: 'What Git really stores', goal: 'Compute a Git object ID and explain why identical files cost nothing.', b: [
 ['p', R`Git is a small database. A <b>blob</b> is the content of a file. A <b>tree</b> lists names and the IDs of blobs and other trees. A <b>commit</b> points to one tree and to its parents. Every object is found by the hash of its content.`],
 ['p', R`<pre class="code"><code>import hashlib
body = b'{"threshold": 0.5}\n'
head = b"blob %d\0" % len(body)
print(hashlib.sha1(head + body).hexdigest())
# 36152b9e44fd6937c9506880eb2c16abd9fa3f56</code></pre> The command <code>git hash-object settings.json</code> prints the same value for a file with this content.`],
 ['ex', 'Why this design is clever', R`You copy a 5 MB file to a second folder and commit.`, [
   R`Same bytes, same ID. Git stores one blob. The trees mention it twice.`,
   R`You change one character. That is a new blob of the full 5 MB (compressed; later packed as a difference if that saves space).`,
   R`You commit without changing the file. The new tree points to the old blob: no extra cost.`,
   R`You change an old commit. Its ID changes, so its child must point to a new parent and changes too, up to the newest commit. A quiet change of the past is impossible.`]],
 ['rule', 'Content addressing', R`“The name is the hash of the content.” DVC, Docker images and many artifact stores use the same idea. If you understand it here, you understand it there.`],
 ['trap', R`Expecting good compression for models. Weight files look like random numbers. Each new version adds almost its full size to the repository, for everyone, forever.`],
 ['ck', { k: 'num', q: R`You commit a 200 MB weights file, then 4 slightly changed versions. Nothing compresses. About how many MB must a new colleague download with the full history?`, a: 1000, l: 'MB',
   hint: R`How many versions exist in total?`, sol: R`$5\times200 = 1000$ MB, although they need only the last one. Chapter 4 keeps such files outside Git.`, miss: [[800, R`Count the first version too.`], [200, R`Git downloads the whole history by default.`]] }]
]}
  ],
  practice: [
   [1, R`Name the three places a change passes through in Git and the command that moves it on.`, R`Table, open box, sealed box.`, R`Working file → <code>git add</code> → staging area → <code>git commit</code> → commit. <code>git push</code> then copies commits to a remote.`],
   [1, R`What is the difference between <code>git diff</code> and <code>git diff --cached</code>?`, R`Which two places does each compare?`, R`<code>git diff</code>: working file against staging area. <code>git diff --cached</code>: staging area against the last commit, that is, exactly what the next commit will add.`],
   [1, R`Write a commit message for raising the threshold from 0.5 to 0.8 because support is overloaded.`, R`What and why.`, R`“Raise alert threshold from 0.5 to 0.8”, then an empty line and the reason: “Support can check 50 cases a day; at 0.5 we send 90. Recall falls from 0.92 to 0.81 on the May validation set.” (Numbers invented.)`],
   [2, R`You staged a file by mistake but want to keep your edits. Which command? Which similar command would destroy them?`, R`Both begin with restore.`, R`<code>git restore --staged FILE</code> keeps the edits. <code>git restore FILE</code> overwrites the working file.`],
   [2, R`An API key was pushed to a public repository ten minutes ago. Order the steps.`, R`What makes the leaked copy worthless?`, R`(1) Revoke the key and create a new one. (2) Check the provider’s log for misuse. (3) Remove the key from the code and load it from the environment. (4) Rewrite the history if necessary, and tell colleagues. (5) Add a secret scanner before commit and in CI. Deleting the repository does not help: copies may exist.`],
   [2, R`A teammate says: “The PR is merged, so the new model is better.” Correct this in two sentences.`, R`What does a merge show?`, R`A merge shows that the change was reviewed and the required checks passed. Whether the model is better must come from a comparison with the current model on suitable data.`],
   [3, R`A bug appeared somewhere in 1,000 commits. Each test takes 6 minutes. Compare the worst case of testing one by one with bisect.`, R`$2^{10} = 1024$.`, R`One by one: up to 1,000 tests, 6,000 minutes, about 4.2 days. Bisect: about 10 tests, 60 minutes.`],
   [3, R`Your training record stores the commit ID, and the tree was clean. The model still cannot be reproduced from it. Give four reasons.`, R`What is not in Git?`, R`Ignored data files; package versions that were not pinned; command-line options or environment variables; random seeds or non-deterministic GPU operations; a call to an outside service whose answer changed.`],
   [4, R`Why does a change in an old commit change the ID of every later commit, but not the IDs of unchanged blobs?`, R`What is each ID computed from?`, R`A blob ID depends only on the file content, so unchanged content keeps its ID. A commit ID is computed from its tree, message, author data <b>and parent ID</b>. If the parent changes, the input of the hash changes, and this passes on to every descendant.`],
   [4, R`Design a rule set for the main branch of an ML repository with six people. Include at least five rules and say what each prevents.`, R`Think of merges, history, secrets, evidence.`, R`Example: (1) No direct pushes; changes come by PR (prevents unreviewed changes). (2) One approval from someone else (single-person errors). (3) Required checks on the merged result (clean merge, broken code). (4) No force-push and no deletion (lost history). (5) Secret scan on push (leaks). (6) A template that asks for data version, metric and way back when model settings change (merges without evidence). (7) Owners for the folders with feature definitions (hidden consumers).`]
  ]
});
}
