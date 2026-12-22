// Extra pictures and games, added to the lessons in c1.js to c12.js.
{
const { fmt } = K;
K.sort('gap', ['Git', 'DVC', 'MLflow', 'Docker', 'Prometheus'], [
  ['Which line of the training code changed last week?', 0, 'Git compares versions of text.'], ['Which exact 4 GB file was this model trained on?', 1, 'DVC keeps a fingerprint of big files.'], ['Which learning rate gave the best score of 40 runs?', 2, 'MLflow records settings and results.'], ['It runs on my computer but not on the server', 3, 'An image carries the system and the libraries.'], ['How many requests failed in the last five minutes?', 4, 'Prometheus collects numbers over time.'], ['Go back to the data of version 1.2', 1, 'DVC restores the file that belongs to a commit.'], ['Who approved this change, and why?', 0, 'Commits and pull requests keep that story.']
]);
K.sort('ingit', ['commit it', 'keep it out of Git'], [
  ['train.py', 0, 'Source code is what Git is for.'], ['A password for the database', 1, 'Once committed it stays in the history. Change it at once.'], ['requirements.txt with exact versions', 0, 'It lets others rebuild the environment.'], ['raw_data.csv with 3 GB', 1, 'Big data goes to DVC or a data store.'], ['raw_data.csv.dvc', 0, 'The small pointer file belongs in Git.'], ['The folder .venv', 1, 'It can be rebuilt and only fits your computer.'], ['Tests', 0, 'They protect the code and live next to it.'], ['model.pkl from an experiment', 1, 'Built files belong in a store or registry.']
]);
K.sort('signal', ['metric', 'log', 'trace'], [
  ['Share of failed requests per minute', 0, 'A number over time.'], ['The full error text of one failed request', 1, 'A detailed note about one event.'], ['Where did this one request spend its 900 ms?', 2, 'A trace follows one request through all services.'], ['An alarm when memory passes 90%', 0, 'Alerts are built on numbers.'], ['Which input value caused the crash at 14:03?', 1, 'You need the details of that moment.'], ['Does the database or the model make this call slow?', 2, 'The trace shows each part of the path.']
]);
K.sort('probe', ['liveness', 'readiness', 'startup'], [
  ['The process hangs and will never recover', 0, 'A restart helps, so liveness is right.'], ['The model is still being loaded, for up to 3 minutes', 2, 'Give it time before the other probes begin.'], ['The database is away for a moment', 1, 'Take the Pod out of traffic. A restart would not help.'], ['The queue is full, new requests should go elsewhere', 1, 'Not ready, but healthy.'], ['A deadlock: no request is answered any more', 0, 'Only a restart frees it.']
]);
K.fig('fcurve', { h: 250, label: 'One threshold, two kinds of mistake', s: [['t', 'Threshold', 0.02, 0.98, 0.02, 0.5], ['c', 'Cost of a missed case, compared with a false alarm', 1, 20, 1, 5]],
  draw(v, g) {
    const N = x => Math.exp(-((x - 0.32) ** 2) / 0.045) * 2, P = x => Math.exp(-((x - 0.66) ** 2) / 0.04), I = (f, a, b) => { let t = 0; for (let i = 0; i < 200; i++) t += f(a + (b - a) * (i + 0.5) / 200) * (b - a) / 200; return t; }, k = 100 / I(P, 0, 1), fp = k * I(N, v.t, 1), fn = k * I(P, 0, v.t), tp = 100 - fn;
    g.axes({ x: [0, 1], y: [0, 2.2], xt: [0, 0.25, 0.5, 0.75, 1], xl: 'score of the model' }); g.area(N, v.t, 1, K.ORANGE, 0.45); g.area(P, 0, v.t, K.PURPLE, 0.45); g.curve(N, K.ORANGE, 2.5); g.curve(P, K.BLUE, 2.5); g.line(v.t, 0, v.t, 2.1, K.MUTED, 2); g.legend([['no interest', K.ORANGE], ['interested', K.BLUE]], 14, 400);
    let best = 0, bv = 1e9; for (let t = 0.02; t < 0.99; t += 0.02) { const q = k * I(N, t, 1) + v.c * k * I(P, 0, t); if (q < bv) { bv = q; best = t; } }
    return ['Precision ' + fmt(tp / (tp + fp)) + ', recall ' + fmt(tp / 100), 'Orange area: false alarms. Purple area: missed cases. Total cost now ' + fmt(fp + v.c * fn, 0) + '. The cheapest threshold for this cost ratio is about ' + fmt(best) + '. (Drawn distributions.)'];
  } });
K.fig('budgetx', { h: 250, label: 'How long does the error budget last?', s: [['b', 'Burn rate', 0.5, 20, 0.5, 2]], pick: [['o', 'Objective', ['99%', '99.5%', '99.9%'], 2]],
  draw(v, g) {
    const a = [1, 0.5, 0.1][v.o], d = 30 / v.b; g.axes({ x: [0, 30], y: [0, 105], xt: [0, 10, 20, 30], yt: [0, 50, 100], xl: 'days', yl: 'budget left, %' }); g.line(0, 100, 30, 0, K.GREEN, 1.5, '5 4'); g.line(0, 100, Math.min(30, d), Math.max(0, 100 - 30 / d * 100), K.BLUE, 3); if (d < 30) g.dot(d, 0, K.ORANGE, 8, 'empty after ' + fmt(d, 1) + ' days');
    return [d < 30 ? 'Empty after ' + fmt(d, 1) + ' days' : fmt(100 - 3000 / d, 0) + '% left after 30 days', 'You allow ' + a + '% errors, which is ' + fmt(a / 100 * 30 * 24 * 60, 0) + ' minutes of full outage in 30 days. A burn rate of ' + v.b + ' means ' + fmt(a * v.b) + '% errors right now.'];
  } });
K.order('dockerorder', ['FROM python:3.12-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'COPY . .', 'CMD ["uvicorn", "app:app", "--host", "0.0.0.0"]']);
K.order('incidentorder', ['Notice: an alert or a user reports the problem', 'Stop the damage: switch back or use plan B', 'Tell the people who are affected', 'Find the cause with metrics, logs and traces', 'Repair it, with a test that would have caught it', 'Write down what happened, without blaming anyone']);
K.order('faultorder', ['Do the Pods exist? (kubectl get pods)', 'Why does a Pod not start? (kubectl describe pod)', 'What does the program say? (kubectl logs)', 'Is the Pod ready? (readiness probe)', 'Does the Service find the Pods? (labels and endpoints)', 'Does the request arrive from outside? (Ingress or load balancer)']);
ADD('c1-l10', 'last', ['h', 'Which tool answers this?'], ['viz', 'gap', '']);
ADD('c2-l5', 'last', ['h', 'Into Git or not?'], ['viz', 'ingit', '']);
ADD('c7-l6', 'end', ['viz', 'fcurve', R`Make a missed case more expensive. Where should the threshold go?`]);
ADD('c8-l5', 'last', ['h', 'Order the Dockerfile so that rebuilding is fast'], ['viz', 'dockerorder', '']);
ADD('c10-l6', 'last', ['h', 'Which probe?'], ['viz', 'probe', '']);
ADD('c10-l13', 'last', ['h', 'Search in this order'], ['viz', 'faultorder', '']);
ADD('c11-l1', 'last', ['h', 'Metric, log or trace?'], ['viz', 'signal', '']);
ADD('c11-l13', 'end', ['viz', 'budgetx', R`Raise the burn rate and see when the budget is gone.`]);
ADD('c12-l6', 'last', ['h', 'Put an incident in order'], ['viz', 'incidentorder', '']);

// Everyday comparisons for lessons that had none.
ADD('c1-l7', 'p', ['an', R`A parcel with a packing list. The list names every item, and you can check the box against it.`]);
ADD('c1-l8', 'p', ['an', R`Proofreading. You read over your own mistakes, because you remember what you meant. A stranger only sees what is on the page.`]);
ADD('c1-l10', 'p', ['an', R`A toolbox. You do not ask which tool is best. You ask what is broken: a loose screw, a leaking pipe, or a dead lamp.`]);
ADD('c1-l12', 'p', ['an', R`An old house where every lamp hangs on the same wire. You change one bulb in the kitchen, and the light in the bathroom goes out.`]);
ADD('c2-l10', 'p', ['an', R`A cloakroom that gives every coat a number made from the coat itself. Two identical coats get the same number, so only one of them has to hang there.`]);
ADD('c4-l2', 'p', ['an', R`A cloakroom ticket. The coat goes to the back room (the cache). You carry the small ticket (the pointer) in your pocket (Git).`]);
ADD('c4-l4', 'p', ['an', R`Sending a friend the ticket for a locker is not enough. The parcel must also be in the locker. That is why there are two pushes.`]);
ADD('c4-l7', 'p', ['an', R`A recipe and a cooking diary. <code>dvc.yaml</code> is the recipe: steps and ingredients. <code>dvc.lock</code> is the diary: exactly which ingredients were used last time.`]);
ADD('c4-l8', 'p', ['an', R`An oven with a dial. If somebody turns the dial, the cake must be baked again, even though the recipe and the flour are the same.`]);
ADD('c4-l10', 'p', ['an', R`Two shopping receipts next to each other. You only look at the lines that differ.`]);
ADD('c4-l11', 'p', ['an', R`A photo album. If you glue all photos on one huge poster, a single new photo means printing the whole poster again. Loose photos only need one new print.`]);
ADD('c5-l2', 'p', ['an', R`Five friends meet, and one of them is a millionaire. The mean income is huge, the median is ordinary. Which one describes the group?`]);
ADD('c5-l11', 'p', ['an', R`One notebook works for one person. If ten people want to write in it at the same moment, they need a secretary who takes the notes in turn: the server.`]);
ADD('c11-l9', 'p', ['an', R`Your bathroom scale shows nothing. Are you weightless, is the battery empty, or is the light off? Test each part alone.`]);

// Worked examples for lessons that had none.
ADD('c1-l1', 'end', ['ex', 'Find the mistake by looking at the size', R`The service answers $1505$ minutes for one order. The rule is $5 + 2\times\text{km}$. What was sent?`, [
  R`Go backwards: $(1505 - 5)/2 = 750$. The model received the number $750$.`,
  R`A courier does not drive $750$ km for a pizza. As metres it makes sense: $0.75$ km.`,
  R`The right answer would have been $5 + 2\times0.75 = 6.5$ minutes.`,
  R`The lesson: the model is fine and the code did not crash. Only the meaning of the number was wrong. A check such as “distance must lie between 0 and 50 km” would have stopped it.`]]);
ADD('c1-l2', 'end', ['ex', 'Which job failed?', R`Four short stories. Name the job in each one.`, [
  R`“We have a file with a good score, but the app still shows the old model.” → <b>Serve</b>. Nobody put it into use.`,
  R`“It has been wrong since March. We noticed in June.” → <b>Observe</b>. Nobody measured.`,
  R`“The new model is live. Then we saw that it is worse than the old one.” → <b>Evaluate</b>. The comparison was missing.`,
  R`“The loss never went down.” → <b>Train</b>. No rule was learned.`]]);
ADD('c1-l4', 'end', ['ex', 'One request, three checks', R`A request arrives with distance $-3$. The service answers <code>200</code> with $-1$ minutes. Which check failed?`, [
  R`Health check: the program runs and answers. <b>Passed.</b>`,
  R`Contract check: a distance cannot be negative. This input should have been refused with <code>422</code>. <b>Missing.</b>`,
  R`Quality check: it looks at many predictions and true times. One strange request does not show up there. <b>It could not help.</b>`,
  R`Repair: add “distance ≥ 0” to the contract, and a test that sends $-3$.`]]);
ADD('c1-l6', 'end', ['ex', 'Is this the tested file?', R`The record says the hash of <code>model.json</code> begins with <code>a41c</code>. You compute the hash of the file on the server: <code>a41c…</code> for the first four characters, but the rest is different.`, [
  R`Compare the <b>whole</b> hash, not only its beginning. Four hex characters have only $16^4 = 65536$ possibilities, so a match by chance does happen.`,
  R`The full values differ. So the bytes differ: this is not the tested file.`,
  R`The date and the name of the file do not matter. They can be the same.`,
  R`Do not repair it by writing the new hash into the record. Find out where the file came from, or restore the tested one.`]]);
ADD('c1-l10', 'end', ['ex', 'Choose for three teams', R`Which tools does each team need <b>now</b>?`, [
  R`One student, one notebook, one report at the end: Git and a file with exact package versions. Nothing more.`,
  R`Three people train models on data that changes every week. Nobody knows which data belongs to which model. Gap: data versions and settings. Add DVC and MLflow.`,
  R`A model answers customers day and night on two computers. Gaps: same environment everywhere, a restart after a crash, and an alarm. Add Docker, something that restarts containers, and Prometheus.`,
  R`The pattern: name the gap in one sentence first. Only then choose the tool.`]]);
ADD('c1-l11', 'end', ['ex', 'Which level is this?', R`A team retrains every Monday by a scheduled job. The job checks the data and the score. But a change to the pipeline code is copied to the server by hand.`, [
  R`Retraining runs by itself, with checks. So it is above level 0.`,
  R`Is new <b>pipeline code</b> tested and delivered automatically? No, a person copies it.`,
  R`So this is level 1.`,
  R`What would help next: tests and an automatic delivery for the pipeline code. That is level 2. It pays off when the code changes often.`]]);
ADD('c2-l1', 'end', ['ex', 'Answer three questions with the history', R`The threshold is $0.8$ and nobody knows why.`, [
  R`<code>git log --oneline config.json</code> lists the commits that changed this file.`,
  R`<code>git blame config.json</code> shows, line by line, which commit and which person wrote it last.`,
  R`<code>git show COMMIT</code> shows the change itself, and the message with the reason.`,
  R`With copies such as <code>config_new_final2.json</code> you could answer none of these questions.`]]);
ADD('c2-l4', 'end', ['ex', 'Clean or not?', R`<code>git status --short</code> prints <code> M train.py</code> and <code>?? notes.txt</code>. May the run start?`, [
  R`<code> M train.py</code>: a tracked file was changed and not committed. The commit ID would describe other code than the one that runs. <b>Stop.</b>`,
  R`<code>?? notes.txt</code>: a new file that Git does not know. Harmless here, but a new <code>helper.py</code> would not be harmless.`,
  R`Commit the change, or put it away with <code>git stash</code>.`,
  R`Check again. No output at all means: the ID describes everything that runs.`]]);
ADD('c2-l5', 'end', ['ex', 'A secret was committed', R`Yesterday you committed <code>.env</code> with a password and pushed it. Today you add <code>.env</code> to <code>.gitignore</code>. Is it repaired?`, [
  R`No. The file is still tracked. <code>.gitignore</code> only works for files that Git does not track yet.`,
  R`<code>git rm --cached .env</code> and a commit remove it from the newest version. It is still in the <b>history</b>.`,
  R`Anyone who had access may have read it. So <b>change the password first</b>. This is the only step that really helps.`,
  R`Afterwards you can clean the history. That needs an agreement with everybody who uses the repository.`]]);
ADD('c2-l8', 'end', ['ex', 'Search 8 commits by hand', R`Commit 0 is good, commit 8 is bad. In truth, commit 6 broke it. What does bisect do?`, [
  R`It tests the middle, commit 4: good. The fault lies in 5 to 8.`,
  R`It tests commit 6: bad. The fault lies in 5 or 6.`,
  R`It tests commit 5: good. So commit 6 is the first bad one.`,
  R`Three tests for 8 candidates: $\log_2 8 = 3$ ✓. For $1000$ commits, about $10$ tests are enough.`]]);
ADD('c2-l9', 'end', ['ex', 'May I force this push?', R`You rebased your branch <code>feature</code>. Git refuses the ordinary push.`, [
  R`Why the refusal: the commits have new IDs. For the server, your branch and its branch have different histories.`,
  R`Does anybody else work on <code>feature</code>? If yes, talk to them first. Their work is built on the old commits.`,
  R`If it is only yours: <code>git push --force-with-lease</code>. It refuses if somebody pushed something you have not seen.`,
  R`On <code>main</code> the answer is always no. Use <code>git revert</code> there: it adds a new commit that undoes the old one.`]]);
ADD('c3-l2', 'end', ['ex', 'Predict before you run', R`<code>a = Centerer().fit([1, 3])</code>, then <code>b = a</code>, then <code>b.fit([10, 20])</code>. What does <code>a.transform([15])</code> give?`, [
  R`After the first line, <code>a</code> has the mean $2$.`,
  R`<code>b = a</code> does <b>not</b> copy the object. Both names point to the same one.`,
  R`<code>b.fit</code> changes this one object: the mean is now $15$.`,
  R`So <code>a.transform([15])</code> gives $[0]$, and not $[13]$. For a real copy, create a second object or use <code>copy.deepcopy(a)</code>.`]]);
ADD('c3-l5', 'end', ['ex', 'May I change this?', R`Your class has <code>transform</code>, <code>mean_</code> and <code>_cache</code>. You want to rename all three.`, [
  R`<code>_cache</code>: the underscore in front says “internal”. Rename it freely.`,
  R`<code>transform</code>: public. Other programs call it. A new name breaks them.`,
  R`<code>mean_</code>: the underscore at the <b>end</b> says “learned in fit”. It is still public, and people read it.`,
  R`A gentle way: keep the old name for one version, let it call the new one, and print a warning. Then remove it.`]]);
ADD('c3-l7', 'end', ['ex', 'It worked last month', R`<code>pyproject.toml</code> says <code>scikit-learn>=1.5</code>. In March the run gave $0.86$. In June, a fresh installation gives $0.84$ with the same code and data.`, [
  R`The wish “at least 1.5” allowed another version in June than in March.`,
  R`The files from March: is there a lock file or the output of <code>pip freeze</code>? It shows the exact versions of that time.`,
  R`Build an environment from the March file and run again. If you get $0.86$, the package was the cause.`,
  R`From now on: install from the lock file, and update it on purpose, in a commit of its own.`]]);
ADD('c3-l11', 'end', ['ex', 'A model from the internet', R`A colleague sends a link to <code>great_model.pkl</code> from an unknown page. What do you do?`, [
  R`Do not load it “just to look inside”. Loading <b>is</b> running.`,
  R`Ask for the same model in a format that only holds numbers: <code>safetensors</code> for weights, ONNX for a whole network, or JSON for small models.`,
  R`If only the pickle exists and you need it: open it in a separate container without network access and without secrets.`,
  R`For your own pickles: compare the hash with your record <b>before</b> loading, and use the same package versions as when saving.`]]);
ADD('c4-l1', 'end', ['ex', 'Go back to last month', R`You check out the code of last month and train again. The score is different. Why?`, [
  R`The code is the old one. Git guarantees that.`,
  R`<code>data.csv</code> is not in Git. The folder holds today’s rows. So old code met new data.`,
  R`With DVC, the old commit also contains the old pointer, the hash of last month’s file.`,
  R`<code>git checkout OLD</code> brings the pointer back, <code>dvc checkout</code> brings the matching data back. Now both belong together.`]]);
ADD('c4-l2', 'end', ['ex', 'What changed after new rows?', R`You add rows to <code>data.csv</code> and run <code>dvc add data.csv</code> again. What does Git see?`, [
  R`The content has new bytes, so it has a new hash.`,
  R`DVC keeps the old copy in the cache and stores the new one beside it.`,
  R`In <code>data.csv.dvc</code> two lines change: <code>md5</code> and <code>size</code>.`,
  R`Git shows a change of two short lines, even if the data has 10 GB. You commit these two lines, and that is version 2.`]]);
ADD('c5-l1', 'end', ['ex', 'Repair a poor record', R`Your note says: “run 7, error 3.67, good!”. What is missing?`, [
  R`<b>Parameters</b>: which settings? For example <code>strategy = median</code>.`,
  R`<b>Metric with a name</b>: $3.67$ of what? For example <code>validation_mae</code>, in minutes.`,
  R`<b>Origin</b>: which commit and which data version?`,
  R`<b>Artifact</b>: where is the model file? Now a stranger could repeat run 7. That is the test for a good record.`]]);
ADD('c5-l10', 'end', ['ex', 'What does the signature catch?', R`The signature says: <code>distance</code> is a decimal number and <code>express</code> is a yes/no value.`, [
  R`Input without <code>express</code>: refused, because a column is missing.`,
  R`<code>distance = "three"</code>: refused, because it has the wrong type.`,
  R`<code>distance = 3000</code>, in metres: <b>accepted</b>. It is a valid number.`,
  R`So a signature checks the form, not the meaning. Units and sensible limits belong in your own contract check.`]]);
ADD('c6-l1', 'end', ['ex', 'Make the target precise', R`“Predict who is interested.” Turn this into something you can count.`, [
  R`Interested <b>in what</b>? In a vehicle insurance from our company.`,
  R`<b>How do we know</b>? The customer answered yes in the survey. This is not the same as buying.`,
  R`<b>By when</b>? Within 30 days after the question.`,
  R`<b>What do we know at the moment of the prediction</b>? Only columns that exist before the call. A column “has received an offer” would give away the answer.`]]);
ADD('c6-l5', 'end', ['ex', 'Why did the error come so late?', R`A program builds the client at 9:00 and says “connected”. At 9:20 the first query fails. The server had been off since 8:00.`, [
  R`Building <code>MongoClient</code> did not ask the server anything. The message “connected” was wrong.`,
  R`Twenty minutes of work were lost before the first real command.`,
  R`Repair: send <code>ping</code> directly after building the client.`,
  R`With <code>serverSelectionTimeoutMS=3000</code> the failure appears after 3 seconds. The default would be 30 seconds.`]]);
ADD('c7-l1', 'end', ['ex', 'Which file does the application load?', R`In storage: <code>model_v3</code> from Monday with $F_1 = 0.81$ and <code>model_v4</code> from Friday with $F_1 = 0.78$. The alias <code>production</code> points to v3.`, [
  R`The application asks for <code>production</code> and gets v3.`,
  R`v4 is newer and it exists. Neither of these is a reason to use it.`,
  R`The evaluation says $0.78 \lt 0.81$, so it is not promoted. The alias stays.`,
  R`If v4 had won, you would move <b>only the alias</b>. No file is copied, and the way back is one step.`]]);
ADD('c7-l12', 'end', ['ex', 'Use the record at three in the morning', R`Version 4 makes strange predictions. You are tired and did not build it.`, [
  R`The record says: baseline is version 3, with its hash. That is where to go back.`,
  R`You point the alias to version 3 and check the hash of the loaded file.`,
  R`The record also names the threshold. Version 3 may need another one than version 4, so change both together.`,
  R`Note the time and the reason in the record. The search for the cause can wait until morning.`]]);
ADD('c8-l1', 'end', ['ex', 'Count images and containers', R`You build one image. Then you call <code>docker run</code> three times. In one container you write a file.`, [
  R`There is $1$ image and there are $3$ containers.`,
  R`The new file is only in one container. The other two do not see it.`,
  R`The image has not changed. A fourth container starts without the file.`,
  R`You delete all containers: the image is still there. You delete the container with the file: the file is gone.`]]);
ADD('c9-l1', 'end', ['ex', 'What would have caught it?', R`Somebody changes minutes to seconds in one function. It looks fine and goes live on Friday evening.`, [
  R`A test exists that would fail. Nobody ran it, because it was late. That is the usual case.`,
  R`<b>CI</b> runs the test on every push, without being asked. The change is marked red after two minutes.`,
  R`A <b>required check</b> stops the merge as long as the result is red.`,
  R`<b>CD</b> only delivers what passed. People still decide, but they no longer have to remember.`]]);
ADD('c10-l2', 'end', ['ex', 'A node fails', R`A Deployment wants $3$ Pods. Two run on node A and one on node B. Node A loses power.`, [
  R`One Pod is left. The wish is $3$, so $2$ are missing.`,
  R`The Deployment notices the difference and orders two new Pods. They start on node B or another free node. Noticing a dead node can take a few minutes.`,
  R`The new Pods have new names and new addresses.`,
  R`The Service notices this by itself: it finds Pods by their label, not by their address. Clients keep using the same name.`]]);
ADD('c11-l1', 'end', ['ex', 'From alarm to cause', R`At 14:00 users complain that the service is slow.`, [
  R`<b>Metric</b>: the 95th percentile rose from $200$ ms to $2$ s at 13:42. Now you know since when, and that many requests are affected.`,
  R`<b>Trace</b> of one slow request: the model took $40$ ms, the database $1.9$ s. Now you know where.`,
  R`<b>Log</b> of the database at 13:42: “index missing, reading the whole table”. Now you know why.`,
  R`Each step narrows the search. If you start with the logs, you read thousands of lines about healthy requests.`]]);
}
