{
COURSE.push({
  id: 'c4', num: '4', title: 'Versions for data and pipelines (DVC)', blurb: 'Keep large files out of Git but tied to it, and let the tool decide what must run again.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Code has versions. Data needs them too', goal: 'Explain why a commit alone does not fix a dataset.', b: [
 ['p', R`Your code is in Git. The data file <code>data.csv</code> is too large for Git, so it lies in a folder and is overwritten when new rows arrive. Last month’s model was trained on a file that no longer exists.`],
 ['p', R`<b>DVC</b> (Data Version Control) solves this by splitting the job. Git stores a <b>small text file</b> that names the data exactly. The data itself goes to a separate store.`],
 ['rule', 'The split', R`Git: code and small pointers. DVC cache and remote: large files. The pointer contains the <b>hash</b> of the content, so it names exact bytes, not just a file name.`],
 ['an', R`A cloakroom. You keep a small numbered ticket in your pocket. The heavy coat hangs elsewhere. The ticket fits exactly one coat.`],
 ['trap', R`Naming files <code>data_v2_final.csv</code>. Nothing prevents someone from changing the content under the same name.`],
 ['ck', { k: 'choice', q: R`What does Git store for a 5 GB file that DVC tracks?`, o: [
   [R`A small text file with the hash and path of the data`, true, R`The ticket, not the coat.`],
   [R`The 5 GB, compressed`, false, R`That is what we want to avoid.`],
   [R`Nothing at all`, false, R`Then a commit could not say which data belongs to it.`]],
   hint: R`Ticket or coat?`, sol: R`The <code>.dvc</code> file.` }]
]},
{ id: 'l2', lv: 1, title: 'dvc add: from file to pointer', goal: 'Track a file and read the pointer.', b: [
 ['p', R`<pre class="code"><code>git init -b main
dvc init
dvc add data.csv
git add data.csv.dvc .gitignore .dvc
git commit -m "Track data, version 1"
git tag data-v1</code></pre>`],
 ['p', R`<code>dvc add</code> does three things: it stores a copy of the content in the <b>cache</b> (<code>.dvc/cache</code>) under its hash, writes the pointer <code>data.csv.dvc</code>, and adds <code>data.csv</code> to <code>.gitignore</code>.`],
 ['p', R`The pointer looks like this: <pre class="code"><code>outs:
- md5: 9875f06c6ba31da60dfcc0ca698e433f
  size: 28
  hash: md5
  path: data.csv</code></pre> The hash belongs to a file with the header <code>distance_km,minutes</code> and the rows <code>1,7</code> and <code>2,9</code>. Add the row <code>3,11</code> and the hash becomes <code>76367f76…</code>.`],
 ['rule', 'Two commands, two jobs', R`<code>dvc add</code> records the data. <code>git commit</code> records the pointer. If you forget the second, the history does not know about the new data.`],
 ['trap', R`MD5 is used here to <b>name</b> content, not to protect against an attacker. For that purpose MD5 is broken. If you must prove that nobody tampered with a file, use SHA-256 and a signature.`],
 ['ck', { k: 'choice', q: R`You change <code>data.csv</code>, run <code>dvc add data.csv</code> and forget <code>git commit</code>. A colleague pulls. What do they get?`, o: [
   [R`The old version of the data`, true, R`Their pointer still names the old hash.`],
   [R`The new version, because DVC shares it`, false, R`The pointer travels with Git, and the data with <code>dvc push</code>. Neither happened.`],
   [R`An empty file`, false, R`The old pointer is still valid.`]],
   hint: R`Which pointer does the colleague have?`, sol: R`Commit the new pointer, push with Git <b>and</b> with DVC.` }]
]},
{ id: 'l3', lv: 2, title: 'Going back: two checkouts', goal: 'Restore an old data version completely.', b: [
 ['p', R`Version 1 has 2 rows, version 2 has 3 rows. You want the state of tag <code>data-v1</code>.`],
 ['p', R`<pre class="code"><code>git switch --detach data-v1   # old pointer
dvc checkout                  # matching data
git switch main &amp;&amp; dvc checkout   # and back</code></pre>`],
 ['ex', 'What each command changes', R`Start: version 2, three rows.`, [
   R`After <code>git switch --detach data-v1</code> the pointer names version 1. But <code>data.csv</code> is ignored by Git, so it <b>still has three rows</b>.`,
   R`Now pointer and file disagree. <code>dvc status</code> reports a change.`,
   R`<code>dvc checkout</code> reads the pointer, takes the content from the cache and writes two rows.`,
   R`<code>dvc install</code> adds Git hooks. Then <code>dvc checkout</code> runs automatically after a Git checkout.`]],
 ['an', R`Git hands you the old ticket. DVC goes and swaps the coat.`],
 ['trap', R`Switching the branch, training, and recording the commit, while the data still belongs to another branch. The record is wrong and nothing warned you.`],
 ['ck', { k: 'num', q: R`You are on main (3 rows). You run only <code>git switch --detach data-v1</code>. How many rows does <code>data.csv</code> have now?`, a: 3, l: 'rows',
   hint: R`Does Git touch ignored files?`, sol: R`Still 3. Only <code>dvc checkout</code> changes the file.`, miss: [[2, R`That happens after <code>dvc checkout</code>.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Cache, remote, push and pull', goal: 'Share data so that a colleague can really use it.', b: [
 ['p', R`The <b>cache</b> is on your computer. A <b>remote</b> is a shared store: a folder on a server, or an object store such as Amazon S3.`],
 ['p', R`<pre class="code"><code>dvc remote add -d store s3://BUCKET/dvc-store
git add .dvc/config
git commit -m "Add data store"
dvc push      # data to the remote
git push      # pointers to GitHub</code></pre>`],
 ['rule', 'Two pushes', R`<code>git push</code> sends pointers. <code>dvc push</code> sends content. A colleague needs both: <code>git pull</code> and then <code>dvc pull</code>. The hook from <code>dvc install</code> runs <code>dvc push</code> before each Git push.`],
 ['p', R`<code>dvc push</code> sends what the <b>current</b> workspace mentions. Older versions that were never pushed stay only on your computer. <code>dvc push --all-commits</code> looks at the whole history. <code>dvc status -c</code> compares your cache with the remote.`],
 ['ex', 'A colleague gets an error', R`<code>dvc pull</code> says that a file is missing.`, [
   R`The pointer arrived, so <code>git push</code> worked.`,
   R`The content for this hash is not on the remote: <code>dvc push</code> was forgotten.`,
   R`Can the pointer recreate the data? No. A hash cannot be turned back into content.`,
   R`Repair: whoever still has it in the cache runs <code>dvc push</code>. If nobody has it, the data is lost.`]],
 ['trap', R`<code>dvc gc</code> deletes cached files that no longer seem needed. With <code>--cloud</code> it also deletes on the remote. With a narrow option such as <code>--workspace</code> it can remove all older versions for everyone. Use <code>--dry</code> first.`],
 ['ck', { k: 'choice', q: R`The laptop is broken. GitHub has all <code>.dvc</code> files. <code>dvc push</code> was never run. What can be restored?`, o: [
   [R`Code and pointers, but not the data`, true, R`The tickets survived, the coats did not.`],
   [R`Everything, because the hash identifies the data`, false, R`It identifies, but it cannot recreate.`],
   [R`Nothing`, false, R`Code and pointers are on GitHub.`]],
   hint: R`Where did the bytes live?`, sol: R`Only in the lost cache. Push data in the same step as code.` }]
]},
{ id: 'l5', lv: 2, title: 'Credentials for the store', goal: 'Give a pipeline access to S3 without storing a secret.', b: [
 ['p', R`S3 only stores files. It does not run your pipeline. But the pipeline must be allowed to read and write there.`],
 ['rule', 'Roles before keys', R`Prefer <b>temporary</b> credentials that a role hands out: an SSO login for people, a role attached to the machine for servers, OIDC for GitHub Actions (chapter 9). A long-lived key is the last resort. Never commit one.`],
 ['p', R`Give only the necessary rights: list this bucket, read and write under <code>dvc-store/</code>. A training job that only reads data gets no write access. Deleting is reserved for few people.`],
 ['ex', 'Secrets and DVC settings', R`DVC has two settings files.`, [
   R`<code>.dvc/config</code> is committed. It may contain the address of the store.`,
   R`<code>.dvc/config.local</code> is ignored by Git. Personal settings go here (<code>dvc remote modify --local …</code>).`,
   R`Better still: neither. DVC uses the usual AWS credential chain, so a role needs no entry at all.`]],
 ['an', R`A visitor badge that expires at 6 pm, instead of a copied master key.`],
 ['trap', R`One administrator key for everything, because “it works”. If it leaks, all buckets are open.`],
 ['ck', { k: 'choice', q: R`Which access fits a training job that reads the dataset and writes one model?`, o: [
   [R`A role with read on the data prefix and write on the model prefix`, true, R`Exactly the task.`],
   [R`The administrator’s personal key`, false, R`Far too much, and long-lived.`],
   [R`A public bucket, so that no credentials are needed`, false, R`Then the whole world can read it.`]],
   hint: R`What is the smallest set of rights?`, sol: R`Least privilege, temporary credentials.` }]
]},
{ id: 'l6', lv: 1, title: 'A pipeline is a graph of steps', goal: 'Read a pipeline and say what depends on what.', b: [
 ['p', R`Our example finds spam. The training messages: “Win a prize” and “claim prize” are spam, “project meeting” is not. Three small programs do the work.`],
 ['p', R`<table class="t"><thead><tr><th>Stage</th><th>Reads</th><th>Writes</th></tr></thead><tbody><tr><td>prepare</td><td><code>prepare.py</code>, <code>raw.json</code></td><td><code>train.json</code>: lower-case word lists</td></tr><tr><td>fit</td><td><code>fit.py</code>, <code>train.json</code></td><td><code>model.json</code>: words that appear only in spam</td></tr><tr><td>evaluate</td><td><code>evaluate.py</code>, <code>model.json</code>, <code>test.json</code></td><td><code>metrics.json</code>: accuracy</td></tr></tbody></table>`],
 ['ex', 'Run it by hand', R`The rule: a message is spam if it contains at least one spam word.`, [
   R`Words in spam: win, a, prize, claim. Words in normal mail: project, meeting. The model is <code>[a, claim, prize, win]</code>.`,
   R`“prize today” (spam) contains <i>prize</i>: predicted spam ✓`,
   R`“project review” (not spam) contains none: predicted normal ✓`,
   R`“win the project” (not spam) contains <i>win</i>: predicted spam ✗. Accuracy: $2/3 \approx 0.667$.`]],
 ['rule', 'DAG', R`Stages and files form a <b>directed acyclic graph</b>: arrows have a direction and never form a circle. From it a tool can tell the order, and what can run at the same time.`],
 ['an', R`A cooking plan. The sauce needs chopped onions. The rice does not care about the onions.`],
 ['trap', R`Letting two stages write the same file. The result then depends on which one ran last. DVC refuses two stages with the same output.`],
 ['ck', { k: 'num', q: R`Add “win the lottery” (spam) to the three test messages. The model stays the same. What is the accuracy? Give 2 decimals.`, a: 0.75,
   hint: R`Is the new message found?`, sol: R`It contains <i>win</i>, so it is found: $3/4 = 0.75$.`, miss: [[0.67, R`That was with three messages.`], [0.5, R`Only one of four is wrong.`]] }]
]},
{ id: 'l7', lv: 2, title: 'dvc.yaml and dvc.lock', goal: 'Declare stages and predict which ones run again.', b: [
 ['p', R`<pre class="code"><code>stages:
  prepare:
    cmd: python prepare.py
    deps: [prepare.py, raw.json]
    outs: [train.json]
  fit:
    cmd: python fit.py
    deps: [fit.py, train.json]
    outs: [model.json]
  evaluate:
    cmd: python evaluate.py
    deps: [evaluate.py, model.json, test.json]
    metrics:
      - metrics.json:
          cache: false</code></pre> <code>dvc repro</code> runs what is needed. <code>dvc dag</code> draws the graph.`],
 ['rule', 'Plan and receipt', R`<code>dvc.yaml</code> is the <b>plan</b>, written by you. <code>dvc.lock</code> is the <b>receipt</b>, written by DVC: the command and the hash of every dependency and output of the last run. A stage is skipped if the receipt still matches. Commit both.`],
 ['viz', 'dag', 'Choose a change and predict first: how many of the three stages run?'],
 ['ex', 'Only a comment changes in prepare.py', R`The most surprising case.`, [
   R`The hash of <code>prepare.py</code> differs from the receipt. <b>prepare runs.</b> DVC does not understand Python and cannot know that it was a comment.`,
   R`It writes <code>train.json</code> with exactly the same bytes.`,
   R`For <code>fit</code>, code and <code>train.json</code> have their old hashes. <b>fit is skipped</b>, and so is <b>evaluate</b>.`,
   R`This works only because the output is identical to the byte. If prepare wrote the current time into the file, everything would run again, every time.`]],
 ['trap', R`Outputs that differ on every run: timestamps, random order, unsorted sets. They destroy the skipping and make differences unreadable. Sort, and keep times out of data files.`],
 ['ck', { k: 'num', q: R`You correct one label in <code>test.json</code>. How many of the three stages run?`, a: 1, l: 'stages',
   hint: R`Who reads test.json?`, sol: R`Only evaluate.`, miss: [[3, R`prepare and fit do not depend on it.`], [0, R`evaluate declares it as a dependency.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Settings as dependencies: params', goal: 'Track one setting without reacting to all others.', b: [
 ['p', R`A script reads a threshold from <code>params.yaml</code>. You change it, run the pipeline, and get the old result. The script is fine. DVC was never told that the stage depends on this value.`],
 ['p', R`<pre class="code"><code># params.yaml
threshold: 0.5
display_name: local trial

# dvc.yaml
stages:
  score:
    cmd: python score.py
    deps: [score.py]
    params: [threshold]
    outs: [result.json]</code></pre>`],
 ['ex', 'Three changes, three predictions', R`Scores: 0.2, 0.6, 0.9. Positive means score ≥ threshold.`, [
   R`Threshold 0.5: 0.6 and 0.9 are positive. Result <b>2</b>. A second <code>dvc repro</code> prints nothing new: the stage is skipped.`,
   R`Threshold 0.8: declared under <code>params</code>, so the stage runs. Only 0.9 is positive. Result <b>1</b>.`,
   R`Only <code>display_name</code> changes: it is not declared, so the stage is <b>skipped</b>. That is correct, because the script does not use it.`,
   R`If you later print the name into the result, declare it too. Otherwise the output shows an old name.`]],
 ['rule', 'Exact or broad', R`<code>params: [threshold]</code> watches one value. <code>deps: [params.yaml]</code> watches every byte of the file and runs too often. Too often costs time. Too rarely gives wrong results.`],
 ['trap', R`Curing a stale result with <code>dvc repro --force</code>. The result is right today, and the missing declaration is still there tomorrow. Find it first.`],
 ['ck', { k: 'num', q: R`Scores 0.2, 0.6, 0.9 and threshold 0.6. How many are positive?`, a: 2,
   hint: R`At least the threshold.`, sol: R`0.6 counts because $0.6\ge0.6$, and 0.9. So 2.`, miss: [[1, R`“At least” includes equality.`]] }]
]},
{ id: 'l9', lv: 3, title: 'The dangerous case: an undeclared dependency', goal: 'Find a missing declaration systematically.', b: [
 ['p', R`DVC does not watch which files your program opens. It believes your declaration. If <code>fit.py</code> secretly reads <code>stopwords.txt</code>, a change there is invisible, and <code>dvc repro</code> says “everything is up to date”. The model is stale.`],
 ['rule', 'Check each stage', R`List everything the command reads: files, settings, environment variables, databases, web addresses, imported modules of your own, the date. Each must be declared, or fixed, or removed.`],
 ['ex', 'A test that finds it', R`Run the stage in an empty place.`, [
   R`Create a new folder. Copy <b>only</b> the declared dependencies into it.`,
   R`Run the command there. If it fails with “file not found”, you have the missing name.`,
   R`If it runs, compare the output hash with the receipt. A difference points to something else: environment, time, randomness.`,
   R`Repeat this in CI once a week, from a fresh clone, with <code>dvc repro --force</code> and without the run cache.`]],
 ['p', R`Reading from a database is a special case. The query is the same, the answer changes. Save an extract with its hash first (chapter 6), and let the pipeline start from that file.`],
 ['an', R`A recipe that forgets to mention salt. Everyone who knows the kitchen adds it. The first stranger who cooks it finds the gap.`],
 ['trap', R`Your own imported module. <code>fit.py</code> imports <code>features.py</code>, but only <code>fit.py</code> is declared. You repair a feature and nothing runs. Declare the module, or the whole <code>src/</code> folder.`],
 ['ck', { k: 'choice', q: R`After a repair in <code>features.py</code>, <code>dvc repro</code> skips all stages and the metrics are unchanged. What is the best next step?`, o: [
   [R`Add <code>features.py</code> to the deps of each stage that imports it, then run dvc repro`, true, R`It repairs the cause.`],
   [R`Run <code>dvc repro --force</code> and move on`, false, R`The next change will be missed again.`],
   [R`Conclude that the repair had no effect`, false, R`It was never executed.`]],
   hint: R`Did the new code run at all?`, sol: R`Declare it. The skip is then correct in both directions.` }]
]},
{ id: 'l10', lv: 3, title: 'Compare experiments', goal: 'Read differences in settings and metrics between versions.', b: [
 ['p', R`If settings and metrics are declared, comparing is easy.`],
 ['p', R`<pre class="code"><code>dvc params diff main        # which settings differ
dvc metrics diff main       # which scores differ
dvc exp run -S threshold=0.8   # try without a commit
dvc exp show                # table of all trials</code></pre>`],
 ['ex', 'Read a difference', R`<code>dvc metrics diff</code> reports accuracy 0.81 → 0.86, <code>dvc params diff</code> reports threshold 0.5 → 0.8.`, [
   R`One setting changed and one number changed. That is a clean experiment.`,
   R`Look at the data too: did the hash of <code>test.json</code> stay the same? If not, the two numbers measure different things.`,
   R`Only then compare. And ask how many test rows there are: on 100 rows, 5 points may be chance.`]],
 ['rule', 'Fair comparison', R`Change one thing at a time, on the same evaluation data. The lock file proves both.`],
 ['p', R`DVC also keeps a <b>run cache</b>. If the same command with the same inputs ran before, it takes the old output instead of running again, also after switching branches. It is switched off for stages that have an output with <code>cache: false</code>.`],
 ['trap', R`Twenty trials, and you report the best on the test set. The best of twenty is partly luck. Choose on validation data and measure once on test data.`],
 ['ck', { k: 'choice', q: R`Accuracy rose from 0.81 to 0.86. In the same commit the threshold <b>and</b> the test file changed. What do you know?`, o: [
   [R`Not whether the threshold helped`, true, R`Run the old threshold on the new test file, too.`],
   [R`The new threshold is 5 points better`, false, R`The easier or harder test file may explain it.`],
   [R`The test file is worse`, false, R`Nothing shows that either.`]],
   hint: R`How many things changed?`, sol: R`Two changes, one number. Separate them.` }]
]},
{ id: 'l11', lv: 4, title: 'Costs and limits of versioned files', goal: 'Estimate storage, and know when to use another system.', b: [
 ['p', R`DVC stores <b>whole files</b>. Add one row to a 10 GB file and the next version costs another 10 GB. If a version is a <b>folder</b>, unchanged files are shared and only changed files are new.`],
 ['ex', 'File or folder?', R`Each day 0.1 GB of new rows arrives. The dataset has 10 GB. You keep one version per day for 30 days.`, [
   R`One big file: the sizes are 10.1, 10.2, … 13.0 GB. The sum is $30\times10 + 0.1\times(1+2+\dots+30) = 300+46.5 = 346.5$ GB.`,
   R`A folder with one new file per day: $10 + 30\times0.1 = 13$ GB in total.`,
   R`Factor 27, only by cutting the data into daily files that never change.`]],
 ['rule', 'When DVC fits', R`Files that change rarely and are read as a whole: datasets of images, extracts, models. For tables that many people change and query all day, use a <b>table format with snapshots</b> (Apache Iceberg, Delta Lake) or a database extract with a recorded snapshot ID.`],
 ['p', R`On your disk, DVC avoids double storage by <b>links</b> between cache and workspace: reflinks where the file system supports them (macOS does), otherwise copies by default. Hard links and symbolic links save space too, but then a careless edit in place can damage the cache; DVC therefore makes them read-only.`],
 ['trap', R`Personal data in old versions. A law or a customer may demand deletion. With 30 versions, the person is in 30 places. Plan this before you start: keep identities in a separate table that can be deleted, and set an expiry date for raw data.`],
 ['ck', { k: 'num', q: R`A folder has 100 files of 1 GB. In version 2 you change 3 files. How many GB do both versions need together in the store?`, a: 103, l: 'GB',
   hint: R`Which files are new content?`, sol: R`$100+3 = 103$ GB.`, miss: [[200, R`Unchanged files have the same hash and are stored once.`], [3, R`The first version needs its 100 GB as well.`]] }]
]}
  ],
  practice: [
   [1, R`What is stored in Git and what in the DVC remote?`, R`Ticket and coat.`, R`Git: code, <code>.dvc</code> files, <code>dvc.yaml</code>, <code>dvc.lock</code>, <code>params.yaml</code>. Remote: the contents of tracked data and outputs, named by hash.`],
   [1, R`Write the commands to store a new version of <code>data.csv</code> and share it with a colleague.`, R`Two tools, two pushes.`, R`<code>dvc add data.csv</code>, <code>git add data.csv.dvc</code>, <code>git commit -m "…"</code>, <code>dvc push</code>, <code>git push</code>. The colleague runs <code>git pull</code> and <code>dvc pull</code>.`],
   [1, R`In the spam pipeline, which stages run after you change <code>raw.json</code> by adding a new spam message with a new word?`, R`Follow the arrows.`, R`All three: train.json changes, so the model changes (the new word), so evaluate must run.`],
   [2, R`Same pipeline. You add a spam message whose words are already known: “claim a prize”. Which stages run?`, R`Compare the bytes of model.json.`, R`prepare runs and train.json changes. fit runs, and the set of spam-only words is still a, claim, prize, win. So <code>model.json</code> is byte-identical and <b>evaluate is skipped</b>.`],
   [2, R`Someone adds “win the project” as <b>normal</b> mail to the training data. What is the new model, and what is the accuracy on the three test messages?`, R`Remove words that also appear in normal mail.`, R`Normal words are now project, meeting, win, the. Spam-only words: a, claim, prize. “win the project” is now predicted normal, which is right. Accuracy $3/3 = 1$. Careful: a test message has moved into the training data, so this 1 proves nothing.`],
   [2, R`Explain the difference between <code>deps: [params.yaml]</code> and <code>params: [threshold]</code> with one example for each.`, R`Whole file or one value.`, R`With the first, editing <code>display_name</code> runs the stage although the result cannot change. With the second, only a new threshold value does; even reformatting the file or changing a comment has no effect.`],
   [3, R`A stage writes <code>{"created": "2026-12-22T09:14:03", "words": […]}</code>. Name two harms and a better place for the time.`, R`Skipping and comparing.`, R`The output differs in every run, so all later stages run again; and two equal models have different hashes, so you cannot see that they are equal. Put the time into the run log or MLflow, not into the artifact.`],
   [3, R`A clone from GitHub plus <code>dvc pull</code> works, but <code>dvc repro</code> on the new machine gives a different <code>model.json</code> although nothing changed. How do you search?`, R`Same inputs, different output: what is left?`, R`First, <code>dvc repro</code> should have skipped the stage; if it ran, compare hashes to see which dependency differs (line endings, for example). If all inputs match, the cause is outside the declaration: package versions, seed, number of threads, processor type, sorting that depends on file order, or an undeclared file. Compare lock files of packages first.`],
   [4, R`Derive a formula for the storage of $k$ versions of a file of size $S$ that grows by $g$ per version, once as a single file and once split into parts. When does splitting not help?`, R`Sum of an arithmetic series.`, R`Single file: $\sum_{i=1}^{k}(S+ig) = kS + g\frac{k(k+1)}2$. Split into parts that never change: $S+kg$. Splitting does not help if each version changes values everywhere, for example a column that is recomputed for all rows, or if a sort order shifts rows from file to file. Then every part is new content.`],
   [4, R`Design a versioning plan for customer events: 50 GB, 200 MB new per day, corrections up to 14 days back, monthly training, right to deletion.`, R`Partitions, freezing, snapshots, identities.`, R`Partition by event day. Keep the last 14 days open and freeze older partitions. For each training run write a manifest: list of partitions with hash and row count, and the query version. Store events with a pseudonym; keep the table pseudonym → person separately, and delete the entry there on request. Set an expiry for raw data, and record for each model which pseudonyms could be affected. If corrections and queries are frequent, use a table format with snapshots and record the snapshot ID in place of file hashes.`]
  ]
});
}
