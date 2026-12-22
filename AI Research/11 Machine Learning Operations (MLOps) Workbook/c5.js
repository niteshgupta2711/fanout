{
COURSE.push({
  id: 'c5', num: '5', title: 'Experiments you can find again (MLflow)', blurb: 'Record each run, share the records, and give the chosen model a name that software can load.',
  lessons: [
{ id: 'l1', lv: 1, title: 'The score without a story', goal: 'Say what a useful experiment record contains.', b: [
 ['p', R`You try ten settings on Monday. On Friday you remember “the good one had an error of 3.67”. Which settings? Which data? Where is the file? <b>Experiment tracking</b> writes this down while the program runs, not afterwards from memory.`],
 ['rule', 'One run, five kinds of information', R`<b>Parameters</b>: settings you chose. <b>Metrics</b>: numbers you measured. <b>Artifacts</b>: files that were produced. <b>Tags</b>: labels for searching. <b>Metadata</b>: time, user, code version. <b>MLflow</b> is a widely used open-source tool for this.`],
 ['p', R`<table class="t"><thead><tr><th>Information</th><th>Kind</th></tr></thead><tbody><tr><td>strategy = median</td><td>Parameter</td></tr><tr><td>validation error 3.67</td><td>Metric</td></tr><tr><td><code>model.json</code>, a plot, the predictions</td><td>Artifact</td></tr><tr><td>purpose = baseline, data = data-v1</td><td>Tag</td></tr></tbody></table>`],
 ['an', R`A lab notebook with numbered pages. You write during the experiment, also when it fails.`],
 ['trap', R`Recording only the winners. The failed runs tell the next person what not to try, and they show how many attempts the winner needed.`],
 ['ck', { k: 'choice', q: R`You choose a learning rate of 0.01 and measure an accuracy of 0.91. Which kinds are they?`, o: [
   [R`Parameter and metric`, true, R`Chosen before, measured after.`],
   [R`Metric and parameter`, false, R`The other way round.`],
   [R`Both are artifacts`, false, R`Artifacts are files.`]],
   hint: R`Which one did you decide yourself?`, sol: R`Decided: parameter. Measured: metric.` }]
]},
{ id: 'l2', lv: 1, title: 'A first comparison: mean or median', goal: 'Compute the metric that the runs will record.', b: [
 ['p', R`The simplest predictor gives the same number for every case. Which number: the mean or the median of the training targets?`],
 ['ex', 'Work it out', R`Training targets: 10, 12, 14, 40. Validation targets: 12, 14, 16.`, [
   R`Mean: $76/4 = 19$. Median: $(12+14)/2 = 13$. The outlier 40 pulls only the mean.`,
   R`Error of the mean, squared: $(12-19)^2+(14-19)^2+(16-19)^2 = 49+25+9 = 83$. Divided by 3: $27.667$.`,
   R`Error of the median: $1+1+9 = 11$. Divided by 3: $3.667$.`,
   R`The median wins on these three rows. Note which rows, because the metric means nothing without them.`]],
 ['p', R`The same in MLflow: <pre class="code"><code>import mlflow

mlflow.set_tracking_uri("sqlite:///mlflow.db")
mlflow.set_experiment("constant-predictor")

with mlflow.start_run(run_name="median"):
    mlflow.log_param("strategy", "median")
    mlflow.log_metric("validation_mse", 3.6667)
    mlflow.log_artifact("model.json")
    mlflow.set_tag("data", "data-v1")</code></pre>`],
 ['rule', 'Nothing by itself', R`MLflow stores what you <b>log</b>. A file that your script writes to disk is not recorded until you call <code>log_artifact</code>. <code>mlflow.autolog()</code> records much for common libraries, but look at what it really saved.`],
 ['trap', R`Logging the metric under a vague name: <code>score</code>. Of what, on which data? Use <code>validation_mse</code>.`],
 ['ck', { k: 'num', q: R`A predictor always says 14. What is its mean squared error on 12, 14, 16? Give 2 decimals.`, a: 2.67,
   hint: R`Squares: 4, 0, 4.`, sol: R`$8/3 = 2.67$.`, miss: [[8, R`Divide by the number of rows.`], [1.33, R`Square the differences: $2^2 = 4$.`]] }]
]},
{ id: 'l3', lv: 2, title: 'Where does the record go?', goal: 'Set the destination explicitly and avoid the empty list.', b: [
 ['p', R`You log a run. A colleague opens the interface and sees nothing. Before running again, compare the <b>destinations</b>. Writer and reader may simply use different stores.`],
 ['p', R`<table class="t"><thead><tr><th>Tracking URI</th><th>Where the records go</th></tr></thead><tbody><tr><td><code>sqlite:///mlflow.db</code></td><td>A database file, <b>relative to the current folder</b></td></tr><tr><td><code>http://127.0.0.1:5058</code></td><td>A tracking server on this computer</td></tr><tr><td><code>https://…</code></td><td>A shared or hosted server</td></tr></tbody></table>`],
 ['rule', 'Never rely on the default', R`The default has changed between versions: a folder <code>./mlruns</code> earlier, a local SQLite file in current MLflow 3. Set <code>MLFLOW_TRACKING_URI</code> or call <code>set_tracking_uri</code>, and print it at the start of each run.`],
 ['ex', 'Two folders, two databases', R`You run <code>python train.py</code> once in <code>project/</code> and once in <code>project/scripts/</code>.`, [
   R`<code>sqlite:///mlflow.db</code> is relative. The first run writes <code>project/mlflow.db</code>.`,
   R`The second writes <code>project/scripts/mlflow.db</code>, a new, empty database.`,
   R`You start the interface in <code>project/</code>: <code>mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5057</code>. It shows only the first run.`,
   R`Repair: an absolute path (<code>sqlite:////Users/me/project/mlflow.db</code>, four slashes) or a server.`]],
 ['an', R`Two shared calendars with the same name. Your entry is fine. The others are looking at the other one.`],
 ['trap', R`Starting a new run because the list is empty. The first run was not lost. You look in the wrong place, and now you have two versions of the truth.`],
 ['ck', { k: 'choice', q: R`The script printed a run ID, but the interface shows no runs. What do you check first?`, o: [
   [R`Whether script and interface use the same tracking URI`, true, R`The most frequent cause by far.`],
   [R`Whether the model is good enough to be shown`, false, R`MLflow shows runs of any quality.`],
   [R`Whether the metric is negative`, false, R`Any number can be logged.`]],
   hint: R`Writer and reader.`, sol: R`Print the URI on both sides, including the folder for relative paths.` }]
]},
{ id: 'l4', lv: 2, title: 'Two stores behind the server', goal: 'Separate small records from large files.', b: [
 ['p', R`A tracking server keeps two kinds of things in two places.`],
 ['rule', 'Backend store and artifact store', R`<b>Backend store</b>: a database with small, structured facts: run IDs, parameters, metrics, tags. <b>Artifact store</b>: a file store for large things: models, plots, tables. Often PostgreSQL and S3.`],
 ['p', R`A local server for practice: <pre class="code"><code>mlflow server --host 127.0.0.1 --port 5058 \
  --backend-store-uri sqlite:///tracking.db \
  --artifacts-destination ./artifacts \
  --serve-artifacts</code></pre> Clients only need to know <code>http://127.0.0.1:5058</code>. Where the server keeps its database is the server’s own business.`],
 ['ex', 'Which part is broken?', R`The run appears with its metrics, but opening the model gives an error.`, [
   R`Run and metrics come from the backend store. It works.`,
   R`The model comes from the artifact store. So search there: rights, path, network.`,
   R`Typical: the client may write to S3, but the server has no right to read.`]],
 ['trap', R`Backing up only the database. You then have a perfect list of models without the models. Back up both, and at the same time.`],
 ['an', R`A library: the card catalogue and the shelves. Losing either one makes the other almost useless.`],
 ['ck', { k: 'choice', q: R`Where does a logged accuracy go, and where a 2 GB model file?`, o: [
   [R`Accuracy: backend store; model: artifact store`, true, R`Small values go to one, files to the other.`],
   [R`Both into the database`, false, R`Large files do not belong in the database.`],
   [R`Both into the artifact store`, false, R`Then you could not search and sort by accuracy.`]],
   hint: R`Catalogue or shelf?`, sol: R`Small facts to the database, large files to the file store.` }]
]},
{ id: 'l5', lv: 2, title: 'Writer and reader are different programs', goal: 'Prove that a run was really saved by reading it back elsewhere.', b: [
 ['p', R`A threshold of 0.5 is tested on three rows (score, label): (0.2, 0), (0.7, 1), (0.6, 0). Predictions: 0, 1, 1. The last one is wrong, so the accuracy is $2/3 = 0.6667$. The writer logs the threshold, the accuracy and the file <code>predictions.json</code>.`],
 ['p', R`The reader runs in <b>another folder</b> and knows only the address and the run ID: <pre class="code"><code>client = MlflowClient("http://127.0.0.1:5058")
run = client.get_run(run_id)
print(run.data.params["threshold"])     # 0.5
print(run.data.metrics["accuracy"])     # 0.666...
path = client.download_artifacts(
    run_id, "predictions.json", ".")</code></pre> If this works, the run does not depend on any file of the writer.`],
 ['ex', 'Two experiments with the experiment', R`Predict before you read on.`, [
   R`<b>You remove only</b> <code>log_artifact(…)</code>. The server still has the run, the parameter and the metric. It has <b>no file</b>. <code>predictions.json</code> lies only in the writer’s folder, and the reader’s download fails.`,
   R`<b>The reader points at</b> <code>sqlite:///other.db</code>. That is a new, empty store. It does not know the run ID: “run not found”. The run is not lost. With the first address it is found again.`,
   R`So a run ID is only meaningful together with its destination. Write both into your notes.`]],
 ['trap', R`Testing the reading in the same folder. The local file may be used, and you learn nothing about the server.`],
 ['an', R`To check whether a letter arrived, ask the receiver. Do not look at your own copy.`],
 ['ck', { k: 'choice', q: R`<code>log_param</code> and <code>log_metric</code> ran, <code>log_artifact</code> did not. What does a colleague find on the server?`, o: [
   [R`The run with its parameter and metric, but no file`, true, R`Only the two calls that ran left something behind.`],
   [R`Nothing, a run needs an artifact`, false, R`Artifacts are optional.`],
   [R`Everything, because MLflow uploads the working folder`, false, R`Only what you log is stored.`]],
   hint: R`Each call stores one thing.`, sol: R`Three calls, three independent records.` }]
]},
{ id: 'l6', lv: 2, title: 'A hosted destination: DagsHub', goal: 'Use a shared tracking server without running one.', b: [
 ['p', R`<b>DagsHub</b> gives each repository its own MLflow address, next to the code and the DVC data. Your logging calls stay the same. Only the destination and the login change.`],
 ['p', R`<pre class="code"><code>export MLFLOW_TRACKING_URI=\
https://dagshub.com/USER/REPO.mlflow
export MLFLOW_TRACKING_USERNAME=USER
export MLFLOW_TRACKING_PASSWORD=TOKEN</code></pre> The values come from the environment, never from the code.`],
 ['rule', 'Three questions before you share', R`Who can read the repository? A public one shows your runs to everybody. What is in the artifacts: customer data, prompts, file paths with names? Which token do you use, and can you revoke it alone?`],
 ['ex', 'Login works, list is empty', R`What does a successful login prove?`, [
   R`It proves that the token is valid. It does not prove that your run was sent there.`,
   R`Print <code>mlflow.get_tracking_uri()</code> in the writer.`,
   R`Compare it with the address of the repository you are looking at. Writer <b>and</b> reader need the same one.`]],
 ['trap', R`Putting the token into a notebook cell “only for a moment”. The notebook is committed, with the output.`],
 ['an', R`Renting a mailbox instead of building a post office. You still have to write the correct address.`],
 ['ck', { k: 'choice', q: R`What changes in the training script when you move from a local server to DagsHub?`, o: [
   [R`Nothing, if address and login come from the environment`, true, R`That is why they belong there.`],
   [R`All <code>log_…</code> calls must be rewritten`, false, R`It speaks the same MLflow interface.`],
   [R`The model must be trained in the cloud`, false, R`Training can stay on your computer.`]],
   hint: R`Destination or content?`, sol: R`Only the destination, through environment variables.` }]
]},
{ id: 'l7', lv: 2, title: 'Names, tags and notes', goal: 'Know what identifies a run and what only labels it.', b: [
 ['p', R`A run has an <b>ID</b> (unique, never changes) and a <b>name</b> (for people, can be changed, can repeat).`],
 ['ex', 'You rename a run', R`From “median” to “winner”. What changes: parameter, score, model file?`, [
   R`None of them. The name is a label.`,
   R`The run is also not “promoted”: no server loads it because of its name.`,
   R`A script that searches by name would now fail. Scripts should use the ID or an alias (lesson 9).`]],
 ['rule', 'Tags that pay off', R`Use the same few in the whole team: <code>git_commit</code>, <code>data_version</code>, <code>purpose</code> (baseline, trial, release), <code>owner</code>. Then you can search: <pre class="code"><code>mlflow.search_runs(
    experiment_names=["delivery"],
    filter_string="metrics.validation_mse &lt; 5 "
                  "and tags.purpose = 'release'",
    order_by=["metrics.validation_mse ASC"])</code></pre>`],
 ['trap', R`Putting settings into the name: <code>lr0.01_bs32_v2</code>. You cannot sort by it, and it will be wrong once somebody copies the run. Settings belong into parameters.`],
 ['an', R`A person has one birth certificate number and perhaps three nicknames.`],
 ['ck', { k: 'choice', q: R`Two runs are both called “baseline”. Is this a problem for MLflow?`, o: [
   [R`No, they have different IDs; but people may confuse them`, true, R`The ID identifies a run, the name does not.`],
   [R`Yes, the second one overwrites the first`, false, R`Each start creates a new run.`],
   [R`Yes, MLflow refuses equal names`, false, R`Names do not have to be unique.`]],
   hint: R`What is unique?`, sol: R`The ID.` }]
]},
{ id: 'l8', lv: 3, title: 'Do not be fooled by the best of many', goal: 'Estimate how much of a top score is luck.', b: [
 ['p', R`You start 20 runs that differ only in the random seed. One is best. It looks like progress, but it is the luckiest draw.`],
 ['rule', 'Best of $k$ equal runs', R`If scores vary with standard deviation $s$, the expected best lies above the average by about $1.0s$ for 4 runs, $1.5s$ for 10, $1.9s$ for 20 and $2.5s$ for 100 (for normally distributed noise).`],
 ['ex', 'A sweep with 20 trials', R`The noise between seeds is $s = 0.5$ points. The best trial is 0.9 points above the old model’s average.`, [
   R`Expected gain from luck alone: $1.9\times0.5 = 0.95$ points.`,
   R`Observed gain: $0.9$. That is no evidence for an improvement.`,
   R`Repair: take the best setting, run it again with 5 <b>new</b> seeds, do the same for the old model, and compare the averages.`]],
 ['p', R`Then measure once on test data that took no part in choosing. MLflow makes this checkable: the number of trials is visible in the experiment.`],
 ['an', R`Twenty people throw dice. The one with three sixes is not a talented thrower.`],
 ['trap', R`Sorting the table by validation score and copying the first line into the report as “our accuracy”. A chosen maximum is too optimistic.`],
 ['ck', { k: 'num', q: R`Seed noise 0.4 points, 10 equal runs. By how many points do you expect the best to beat the average, by luck?`, a: 0.6, l: 'points',
   hint: R`About 1.5 standard deviations for 10 runs.`, sol: R`$1.5\times0.4 = 0.6$.`, miss: [[4, R`Do not multiply by the number of runs. The best grows very slowly with it.`], [0.4, R`Multiply by 1.5.`]] }]
]},
{ id: 'l9', lv: 2, title: 'The model registry', goal: 'Give a model a version and a movable role name.', b: [
 ['p', R`Among 500 runs, one model is meant for use. The <b>model registry</b> is a separate list: a name such as <code>delivery</code>, under it version 1, 2, 3, each linked to its run.`],
 ['p', R`<pre class="code"><code>client.set_registered_model_alias(
    "delivery", "champion", 3)

model = mlflow.pyfunc.load_model(
    "models:/delivery@champion")</code></pre>`],
 ['rule', 'Version, alias, tag', R`A <b>version</b> is fixed. An <b>alias</b> such as <code>champion</code> is a pointer that you can move. A <b>tag</b> carries facts such as <code>validation = passed</code>. The older “stages” (Staging, Production) are deprecated since MLflow 2.9.`],
 ['ex', 'Moving the alias', R`Version 4 is approved. You set <code>champion</code> to 4.`, [
   R`The registry changes at once: whoever loads <code>@champion</code> now gets version 4.`,
   R`The running server loaded version 3 at its start. It <b>still</b> uses version 3.`,
   R`Only a restart, or code that checks for a new version, changes the served model.`,
   R`So “registered”, “approved” and “in use” are three different facts. Ask the server for its version.`]],
 ['trap', R`Registering a model and announcing it as live.`],
 ['an', R`A sports club. Every player has a number for life. “Captain” is an armband that is handed on.`],
 ['ck', { k: 'choice', q: R`<code>champion</code> pointed to version 3 and now points to 4. A server started yesterday with <code>@champion</code>. What does it use?`, o: [
   [R`Version 3, until it loads again`, true, R`The pointer is read when loading.`],
   [R`Version 4, immediately`, false, R`The model is already in its memory.`],
   [R`Both, half and half`, false, R`Splitting traffic needs a router.`]],
   hint: R`When was the alias looked up?`, sol: R`At the start, yesterday.` }]
]},
{ id: 'l10', lv: 3, title: 'A model that explains its input', goal: 'Store a signature and an example with the model.', b: [
 ['p', R`A saved model should say what it expects. MLflow stores a <b>signature</b>: names, types and shapes of inputs and outputs. With it, wrong input is rejected before the prediction.`],
 ['p', R`<pre class="code"><code>from mlflow.models import infer_signature

sig = infer_signature(X_train, model.predict(X_train))
mlflow.sklearn.log_model(
    model, name="model",
    signature=sig, input_example=X_train[:2])</code></pre> In current versions the argument is <code>name</code>; the older <code>artifact_path</code> is deprecated.`],
 ['rule', 'What a signature catches', R`Missing column: yes. Text in place of a number: yes. <b>Metres in place of kilometres: no.</b> Types know nothing about meaning. Name the column <code>distance_km</code> and check ranges yourself.`],
 ['p', R`Whole-number columns are a classic trap. If training data had no missing value, the column is stored as “integer”. The first live request with a missing value arrives as a decimal type and is refused. Convert such columns to decimal before inferring the signature.`],
 ['an', R`A label on a socket: 230 volts. It prevents some mistakes, not all.`],
 ['trap', R`Saving only the last part of a pipeline. The scaler is missing, and the live service feeds raw values to a model that learned scaled ones. Save the whole pipeline as one model.`],
 ['ck', { k: 'choice', q: R`Which mistake does a signature <b>not</b> find?`, o: [
   [R`Two numeric columns with swapped contents under the right names`, true, R`The types fit. Only range checks or comparisons with training data help.`],
   [R`A missing column`, false, R`It finds that.`],
   [R`The text “old” in a numeric column`, false, R`It finds that.`]],
   hint: R`What does a type know about meaning?`, sol: R`Nothing. Structure and meaning need separate checks.` }]
]},
{ id: 'l11', lv: 4, title: 'Tracking for a team and for large runs', goal: 'Design a tracking setup that stays useful with thousands of runs.', b: [
 ['p', R`With one user everything works. With ten users and automatic sweeps, new problems appear.`],
 ['p', R`<ul><li><b>Many processes, one file.</b> SQLite allows one writer at a time. Parallel runs get “database is locked”. Use a server with PostgreSQL.</li><li><b>Logging slows training.</b> A network call in every step costs time. Log every 50 steps, in groups, or asynchronously.</li><li><b>Distributed training.</b> With 8 processes, only the first one should log. Otherwise you get 8 runs.</li><li><b>Interrupted runs.</b> Store the run ID in the checkpoint and continue with <code>start_run(run_id=…)</code>, so that one training is one run.</li><li><b>Sweeps.</b> One parent run for the sweep and nested child runs for the trials.</li><li><b>Tracking server down.</b> Decide beforehand: does training stop, or does it continue and write locally?</li></ul>`],
 ['ex', 'How much does logging cost?', R`One step takes 100 ms. A blocking log call takes 30 ms. (Invented numbers.)`, [
   R`Every step: 130 ms per step, 30% slower.`,
   R`Every 50 steps: on average $100+30/50 = 100.6$ ms, 0.6% slower.`,
   R`You lose fine detail, but a loss curve with one point per 50 steps is still easy to read.`]],
 ['rule', 'Access', R`An open tracking server is an open door: artifacts may contain pickled models, and whoever can write there can have code executed where models are loaded. Put login and network limits in front of it, and give reading and writing separately.`],
 ['trap', R`Keeping everything forever. A thousand runs with 2 GB checkpoints are 2 TB. Keep metrics always, checkpoints of released models always, and the others for 30 days.`],
 ['ck', { k: 'num', q: R`A step takes 200 ms, a blocking log call 40 ms. You log every 20 steps. How many percent slower is training?`, a: 1, l: '%',
   hint: R`Spread the 40 ms over 20 steps.`, sol: R`$40/20 = 2$ ms per step, and $2/200 = 1\%$.`, miss: [[20, R`That is the cost when logging every step.`], [2, R`Two milliseconds, but the question asks for percent of 200 ms.`]] }]
]}
  ],
  practice: [
   [1, R`Sort into parameter, metric, artifact or tag: batch size 32; confusion matrix as PNG; F1 0.8; “requested by the support team”.`, R`Chosen, measured, file, label.`, R`Parameter; artifact; metric; tag.`],
   [1, R`Targets 1, 2, 3, 10. Compute mean and median, and the mean absolute error of both on the validation rows 2 and 4.`, R`Mean 4, median 2.5.`, R`Mean 4: errors 2 and 0, average $1$. Median 2.5: errors 0.5 and 1.5, average $1$. A tie. Two rows cannot decide.`],
   [1, R`What is a run ID good for, and what do you need besides it?`, R`Two stores.`, R`It identifies one run inside one tracking store. You also need the tracking address.`],
   [2, R`Your script calls <code>plt.savefig("roc.png")</code>, but the plot is not in MLflow. Why, and what do you add?`, R`Nothing by itself.`, R`Saving to disk is not logging. Add <code>mlflow.log_artifact("roc.png")</code> inside the run, or log the figure directly with <code>mlflow.log_figure(fig, "roc.png")</code>.`],
   [2, R`Explain “registered”, “approved” and “serving” with the delivery model, and say how to check each.`, R`Registry, decision, process.`, R`Registered: version 4 exists in the registry (look there). Approved: a decision with evidence, for example a tag and the alias <code>champion</code>. Serving: a process has loaded version 4 and receives requests; ask its <code>/ready</code> endpoint or look at <code>model_version</code> in the prediction log.`],
   [2, R`A colleague wants to log the full training data as an artifact with each run. The data has 8 GB, and there are 200 runs. What do you propose?`, R`Multiply; then point instead of copy.`, R`That would be $1.6$ TB of copies. Log the DVC hash or the snapshot ID as a tag, plus a small sample and the row count. The data stays in one place.`],
   [3, R`Seed noise is 0.3 points. Method B’s best of 20 beats A’s best of 5 by 0.2 points. Is B better? Use the rule for the best of $k$.`, R`Best of 4 ≈ 1.0 s, of 20 ≈ 1.9 s.`, R`For 5 runs the factor is about 1.2, for 20 about 1.9. Luck alone gives B an advantage of about $(1.9-1.2)\times0.3 = 0.21$ points. The observed 0.2 is explained by the larger number of tries. Give both the same number of trials and compare averages over new seeds.`],
   [3, R`Runs from the notebook appear on the server, runs from the nightly job do not. No error is shown. List your checks in order.`, R`Address, folder, rights, swallowed errors.`, R`(1) Print <code>mlflow.get_tracking_uri()</code> in the job. (2) Is <code>MLFLOW_TRACKING_URI</code> set in the job’s environment? A scheduler does not read your shell profile. (3) If the URI is relative: search for a <code>mlflow.db</code> or <code>mlruns</code> in the job’s folder. (4) Which experiment name? (5) Is there a <code>try/except</code> around logging that hides errors?`],
   [4, R`Two people move the alias <code>champion</code> at the same moment, to version 4 and to version 5. What can happen, and how would you prevent it?`, R`Last writer wins.`, R`Both calls succeed, and the later one stays. The earlier person believes that version 4 is champion. Prevent it by letting only one place change the alias: a deployment job with a concurrency group, which first checks that the current champion is the version used as baseline in the evaluation (chapter 7), and writes a log of every change.`],
   [4, R`Derive roughly why the expected best of $k$ grows so slowly.`, R`At which level is the chance of being exceeded $1/k$?`, R`The best of $k$ values lies near the point that a single value exceeds with probability $1/k$. For the normal distribution this chance falls about like $e^{-x^2/2}$. Setting $e^{-x^2/2} = 1/k$ gives $x = \sqrt{2\ln k}$. So the best grows with the square root of a logarithm: $k=20$ gives $2.4$ and $k=100$ gives $3.0$ as rough upper values (the exact means are 1.87 and 2.51). A hundred times more trials buys little, and all of it is luck if the settings are equal.`]
  ]
});
}
