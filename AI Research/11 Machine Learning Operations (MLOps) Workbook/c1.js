{
COURSE.push({
  id: 'c1', num: '1', title: 'What MLOps is for', blurb: 'One tiny model, one silent mistake, and the records that would have caught it.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A correct model can give a wrong answer', goal: 'Explain how a unit mistake produces a wrong prediction without any error.', b: [
 ['p', R`A <b>model</b> is a rule that turns an input into a prediction. Ours estimates how many minutes a delivery takes: $$\text{minutes} = 5 + 2\times\text{distance in km}$$ Five minutes to get going, then two minutes for every kilometre.`],
 ['p', R`A journey of 1 km gives $5+2\times1 = 7$ minutes. Now an app sends the same journey as <b>1,000</b>, because it measures in metres. The model does not know that. It computes $5+2\times1000 = 2005$ minutes and answers without complaint.`],
 ['viz', 'contract', 'Pick what the client sends. The status is “200 OK” in every case, also when the answer is nonsense.'],
 ['rule', 'What MLOps is', R`<b>Machine learning operations</b> (MLOps) is the work that keeps a model useful after training: knowing exactly what was built, checking it, serving it, watching it and replacing it safely.`],
 ['an', R`A good recipe is not a restaurant. The restaurant also needs labelled ingredients, a clean kitchen, someone who tastes the food and a plan for the day the oven breaks.`],
 ['trap', R`“The model is wrong, let us retrain it.” Here the model is perfect. The <b>input</b> is wrong. Retraining would hide the mistake for a while and cost a day.`],
 ['ck', { k: 'num', q: R`The app sends a 3 km journey correctly, in kilometres. How many minutes does the model predict?`, a: 11, l: 'minutes',
   hint: R`Put 3 into the rule.`, sol: R`$5+2\times3 = 11$.`, miss: [[6005, R`That is what happens if 3 km is sent as 3,000 metres.`], [21, R`Multiply first, then add 5.`]] }]
]},
{ id: 'l2', lv: 1, title: 'The four jobs around a model', goal: 'Name the four stages and what each one produces.', b: [
 ['p', R`Training is one of four jobs. Each produces something the next job needs.`],
 ['p', R`<table class="t"><thead><tr><th>Job</th><th>Question</th><th>Result</th></tr></thead><tbody><tr><td>Train</td><td>Can we learn a rule from this data?</td><td>A <b>candidate</b>: a saved model that nobody uses yet</td></tr><tr><td>Evaluate</td><td>Is it good enough, and better than what we have?</td><td>Evidence and a decision</td></tr><tr><td>Serve</td><td>Can users reach it?</td><td>A running program that answers requests</td></tr><tr><td>Observe</td><td>Is it still working in real life?</td><td>Measurements over time</td></tr></tbody></table>`],
 ['rule', 'A loop, not a line', R`What you observe leads back to training or to a repair. The word <b>candidate</b> is important: a newly trained model has earned nothing yet.`],
 ['an', R`Hiring. Training is the application. Evaluation is the interview. Serving is the first day at work. Observing is the talk after three months.`],
 ['trap', R`Copying a model file straight from the training script to the server. The evaluation step then exists only in someone’s memory.`],
 ['ck', { k: 'choice', q: R`Training finished without errors and wrote <code>model-v2.json</code>. What do you have?`, o: [
   [R`A candidate that still needs evaluation`, true, R`Finishing without an error says nothing about quality.`],
   [R`The new production model, because it is newer`, false, R`Newer does not mean better.`],
   [R`Proof that the data was correct`, false, R`Training also runs happily on wrong data.`]],
   hint: R`Which question has been answered so far?`, sol: R`Only “can we learn a rule” has been answered.` }]
]},
{ id: 'l3', lv: 1, title: 'The feature contract', goal: 'Write down what a model expects, so that a mistake is rejected.', b: [
 ['p', R`A <b>feature</b> is one input value of a model. Everyone who produces it and everyone who uses it must agree on its meaning. That agreement is the <b>feature contract</b>.`],
 ['rule', 'What a contract states', R`For each feature: its <b>name</b>, its <b>meaning</b>, its <b>unit</b>, its <b>type</b>, the <b>allowed range</b>, what happens when it is <b>missing</b>, and the <b>order</b> if the model receives a list of numbers.`],
 ['ex', 'Turn a vague input into a contract', R`Vague: “distance: a number”.`, [
   R`Meaning and unit: “road distance from shop to customer, in kilometres”.`,
   R`Put the unit in the name: <code>distance_km</code>. Now a wrong unit looks wrong in the code.`,
   R`Range: 0 to 1000. Then 1,000 metres sent as 1000 still passes. So also refuse unknown fields such as <code>units</code> or <code>distance_m</code>.`,
   R`If our longest real journey is 40 km, a limit of 100 would catch the mistake as well. The range should come from the task.`]],
 ['an', R`A plug and a socket. The shape stops you from connecting the wrong device before any current flows.`],
 ['trap', R`Believing that a range check finds every unit mistake. A 0.05 km journey sent as 50 metres is inside every sensible range. Only a clear name, one agreed unit and a check of real cases protect you.`],
 ['ck', { k: 'choice', q: R`A record of a release says: model version, intercept 5, minutes per km 2, and an example answer. Someone still sends metres. Which missing field made that possible?`, o: [
   [R`The unit of the input`, true, R`Without a stated unit both sides can be “right” and still disagree.`],
   [R`The date of training`, false, R`Useful, but it would not prevent this mistake.`],
   [R`The size of the model file`, false, R`It has nothing to do with the input.`]],
   hint: R`The number was right. What did it mean?`, sol: R`State the unit: “input: distance, kilometres”.` }]
]},
{ id: 'l4', lv: 1, title: 'Three checks that people mix up', goal: 'Tell a contract check, a health check and a quality check apart.', b: [
 ['p', R`Web programs answer with a status number. <b>200</b> means “I handled your request”. It does not mean “my answer is true”.`],
 ['p', R`<table class="t"><thead><tr><th>Check</th><th>Asks</th><th>Catches</th></tr></thead><tbody><tr><td>Contract check</td><td>Does this input have the agreed form?</td><td>Missing fields, wrong types, impossible values</td></tr><tr><td>Health check</td><td>Is the program running and ready?</td><td>Crashes, a model that did not load</td></tr><tr><td>Quality check</td><td>Are the predictions good?</td><td>A bad model, or a world that has changed</td></tr></tbody></table>`],
 ['rule', 'One check, one question', R`Passing one check says nothing about the other two. You need all three, and you must know which one just turned red.`],
 ['an', R`A post office. Is the envelope addressed correctly? Is the office open? Did the letter say something true? Three different questions.`],
 ['trap', R`A dashboard full of green lights that are all health checks. The service can be perfectly healthy and wrong all day.`],
 ['ck', { k: 'choice', q: R`Every request returns 200 within 20 ms. A courier reports that all predictions are half an hour too short since Monday. Which check is missing?`, o: [
   [R`A quality check against real delivery times`, true, R`Only the true outcome shows this.`],
   [R`A health check`, false, R`The service is healthy: it answers quickly.`],
   [R`A contract check for missing fields`, false, R`The requests may be perfectly valid.`]],
   hint: R`What would you compare the predictions with?`, sol: R`Compare predictions with the true times, for each day.` }]
]},
{ id: 'l5', lv: 2, title: 'Lineage: where did this answer come from?', goal: 'List what you must record to trace one prediction back to its origin.', b: [
 ['p', R`A customer complains about one prediction from last Tuesday. To investigate you must walk backwards: prediction → model → training run → data and code. That chain is the <b>lineage</b>.`],
 ['rule', 'What to record', R`With each <b>prediction</b>: time, model version, and the input or a reference to it. With each <b>model</b>: a fingerprint of the file, the code version, the data version, the settings, the software environment, the evaluation and who approved it.`],
 ['ex', 'Walk back from one answer', R`The log says: <code>model_version: delivery-v1, distance_km: 1000, minutes: 2005</code>.`, [
   R`The version leads to the release record of <code>delivery-v1</code>.`,
   R`The record says the input is in kilometres, with an example: 1 km gives 7 minutes.`,
   R`A delivery of 1,000 km is impossible for a courier. So the input is suspicious, not the model.`,
   R`The app’s version of that day shows a change from km to metres. Found, without retraining anything.`]],
 ['an', R`The batch number on a medicine box. It costs nothing on a normal day. On a bad day it decides whether you recall one batch or all of them.`],
 ['trap', R`A file called <code>model_final_new2.pkl</code>. The name describes a mood, not an origin. If a version cannot be traced, treat it as unknown.`],
 ['ck', { k: 'choice', q: R`Which record lets you find out <b>which data</b> trained the model that answered last Tuesday?`, o: [
   [R`The model version in the prediction log, linked to a release record with the data version`, true, R`Two links, and both must exist.`],
   [R`The date on which the server was started`, false, R`It does not identify the model or the data.`],
   [R`The current accuracy on the dashboard`, false, R`A number about today does not identify last Tuesday’s model.`]],
   hint: R`Follow the chain step by step.`, sol: R`Prediction → model version → release record → data version.` }]
]},
{ id: 'l6', lv: 2, title: 'Fingerprints: naming exact bytes', goal: 'Use a hash to detect that a file is not the one you recorded.', b: [
 ['p', R`Names and dates can lie. A <b>hash</b> cannot be talked into it: it is a short value computed from the bytes of a file. The usual one is <b>SHA-256</b>, with 256 bits, written as 64 characters.`],
 ['rule', 'What a hash tells you', R`Same bytes always give the same hash. Different bytes give a different hash in practice, even if only one character changed. Nobody knows a way to find two files with the same SHA-256.`],
 ['p', R`<pre class="code"><code>from hashlib import sha256
from pathlib import Path

data = Path("model.json").read_bytes()
print(sha256(data).hexdigest())</code></pre>`],
 ['an', R`A fingerprint identifies a person. It does not tell you whether that person is honest.`],
 ['trap', R`Reading a matching hash as “the file is good”. It says: these are the recorded bytes. Wrong labels, saved exactly, have a perfectly valid hash.`],
 ['trap', R`Storing the hash only next to the file and calling it proof against attack. Whoever can change the file can also change the note beside it. Against that you need a <b>digital signature</b>, or a record in a place that the attacker cannot write to.`],
 ['ck', { k: 'choice', q: R`You open a JSON file, add one space, and save it. The content means the same. What happens to its SHA-256?`, o: [
   [R`It changes`, true, R`The hash sees bytes, not meaning.`],
   [R`It stays the same, because the values are the same`, false, R`The hash does not understand JSON.`],
   [R`It changes only if a number changed`, false, R`Every byte counts, also spaces.`]],
   hint: R`What is the hash computed from?`, sol: R`One more byte gives a different hash. This is why programs often write JSON in one fixed (“canonical”) form first.` }]
]},
{ id: 'l7', lv: 2, title: 'Build a release bundle', goal: 'Collect data, model, code and evidence in one checkable folder.', b: [
 ['p', R`You find <code>model.json</code> and a note “error: 0”. Which data? Which inputs were tested? Does the note even belong to this file? A <b>release bundle</b> answers this with connected files.`],
 ['p', R`<table class="t"><thead><tr><th>File</th><th>Question it answers</th></tr></thead><tbody><tr><td><code>data.json</code></td><td>Which rows were used for training and for checking?</td></tr><tr><td><code>model.json</code></td><td>Which numbers must be loaded?</td></tr><tr><td><code>train.py</code></td><td>Which program made it?</td></tr><tr><td><code>record.json</code></td><td>Which exact files, which input contract, which result belong together?</td></tr></tbody></table>`],
 ['ex', 'Train the smallest possible model', R`A delivery fee depends on the distance. Training pairs: $(0,1)$, $(1,3)$, $(2,5)$. Kept aside for a check: $(1.5, 4)$.`, [
   R`Means: $\bar x = 1$, $\bar y = 3$.`,
   R`Slope: sum of products of deviations over sum of squared deviations: $\dfrac{(-1)(-2)+0\cdot0+1\cdot2}{1+0+1} = \dfrac42 = 2$.`,
   R`Intercept: $\bar y - 2\bar x = 3-2 = 1$. The rule is $\text{fee} = 1+2x$.`,
   R`Check: $1+2\times1.5 = 4$, exactly the true value. The mean absolute error is $0$.`]],
 ['p', R`The record then stores the three hashes, the error, the allowed range (0 to 2 km, because that is all we have seen), and the Python version.`],
 ['trap', R`“Error 0, so the model is excellent.” One invented point lies on an invented line. The bundle is well kept. The evidence is still tiny.`],
 ['ck', { k: 'num', q: R`Use the fitted rule for a distance of 0.5 km. What is the fee?`, a: 2,
   hint: R`$1+2x$`, sol: R`$1+2\times0.5 = 2$.`, miss: [[1, R`That is only the part with the distance, or only the intercept. Add both.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Verify in a separate process', goal: 'Check a bundle without trusting the program that made it.', b: [
 ['p', R`The check must run as a <b>new program</b> that only reads files. If it ran inside the training script, it could use values from memory and never notice that a file is missing or old.`],
 ['p', R`<pre class="code"><code>record = json.loads((b / "record.json").read_text())
for name, expected in record["sha256"].items():
    actual = sha256((b / name).read_bytes())
    if actual.hexdigest() != expected:
        raise ValueError("does not match: " + name)

error = evaluate(load_model(b), load_check(b))
if not isclose(error, record["check_mae"],
               abs_tol=1e-12):
    raise ValueError("evaluation differs")</code></pre>`],
 ['ex', 'Someone edits the model', R`You change the slope in <code>model.json</code> from 2 to 3 and leave the record alone. Which check fails?`, [
   R`The fingerprint check comes first. The bytes changed, so the hash of <code>model.json</code> differs. The program stops there, before any prediction.`,
   R`Suppose you “repair” this by writing the new hash into the record. The fingerprints match again.`,
   R`Now the second check speaks: with slope 3 the check point gives $1+3\times1.5 = 5.5$, an error of $1.5$ instead of $0$.`,
   R`Two independent checks: one for <b>identity</b>, one for <b>evidence</b>.`]],
 ['trap', R`Repairing a failed identity check by updating the hash. The alarm told you that the evidence no longer belongs to the model. Make a new candidate with a new name instead.`],
 ['trap', R`Letting the reader retrain if the model is missing. It would hide the very problem you are looking for.`],
 ['ck', { k: 'num', q: R`Slope 3, intercept 1. The check point is $(1.5, 4)$. What is the absolute error?`, a: 1.5,
   hint: R`Predict first, then compare with 4.`, sol: R`$1+4.5 = 5.5$ and $|5.5-4| = 1.5$.`, miss: [[5.5, R`That is the prediction. Subtract the true value.`], [0, R`That was the error with slope 2.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Higher predictions: retrain or not?', goal: 'Separate a change in the inputs from a change in the relationship.', b: [
 ['p', R`Last month the average prediction was 9 minutes, this month it is 14. Is the model broken? Perhaps the shop simply delivers further away now.`],
 ['rule', 'Two kinds of change', R`<b>Input drift</b> (data drift): the inputs have a different mix, but the relationship holds. <b>Concept drift</b>: the relationship itself changed, so the same input now has another correct answer.`],
 ['ex', 'Tell them apart', R`Average distance was 2 km and is now 4.5 km.`, [
   R`Old average prediction: $5+2\times2 = 9$. New: $5+2\times4.5 = 14$. The distances explain the whole rise.`,
   R`Look at true times. If a 4.5 km journey really takes about 14 minutes, the model is still right. Do nothing.`,
   R`If the true times are 20 minutes, the relationship changed, for example because of road works. Now the model is wrong.`,
   R`So the average prediction alone never answers the question. You need true outcomes for the same journeys.`]],
 ['an', R`A thermometer shows a higher number. Either the room is warmer or the thermometer is broken. Looking harder at the thermometer does not tell you which.`],
 ['trap', R`Retraining automatically whenever a graph moves. If the cause is a unit mistake in the input, you train the mistake into the model.`],
 ['ck', { k: 'choice', q: R`Average predictions rose because journeys became longer. The true times match the predictions as well as before. What do you do?`, o: [
   [R`Record the change and keep watching; there is no reason to retrain`, true, R`The model does its job on the new mix.`],
   [R`Retrain at once`, false, R`It costs work and risk, and there is no error to repair.`],
   [R`Lower all predictions by 5 minutes`, false, R`They are correct. You would break them.`]],
   hint: R`Did the error grow?`, sol: R`Input drift without a growing error needs attention, not repair.` }]
]},
{ id: 'l10', lv: 2, title: 'Which tool closes which gap', goal: 'Choose a tool from the problem, not from a list of names.', b: [
 ['p', R`This workbook covers many tools. Each closes one gap. If you know the gap, the name is easy to remember.`],
 ['p', R`<table class="t"><thead><tr><th>Gap</th><th>Tool family</th><th>Chapter</th></tr></thead><tbody><tr><td>“Which version of the code?”</td><td>Git</td><td>2</td></tr><tr><td>“It works only in my notebook”</td><td>Python modules, tests</td><td>3, 9</td></tr><tr><td>“Which version of the data? Which steps must run again?”</td><td>DVC</td><td>4</td></tr><tr><td>“Which settings gave this score?”</td><td>MLflow</td><td>5</td></tr><tr><td>“Where do the rows come from, and are they valid?”</td><td>Database, ingestion, validation</td><td>6</td></tr><tr><td>“May this model replace the old one?”</td><td>Evaluation gate, registry</td><td>7</td></tr><tr><td>“It works on my machine only”</td><td>Docker, FastAPI</td><td>8</td></tr><tr><td>“Nobody ran the checks”</td><td>CI/CD</td><td>9</td></tr><tr><td>“A copy died at night”</td><td>Kubernetes</td><td>10</td></tr><tr><td>“Is it working right now?”</td><td>Prometheus, Grafana</td><td>11</td></tr></tbody></table>`],
 ['rule', 'Start small', R`One person with one model and weekly predictions needs Git, a script, a record and a monthly check of the error. Add a tool when its gap hurts, and only then.`],
 ['trap', R`Building a cluster for a report that runs once a month. Every tool is also something that can break and that somebody must understand.`],
 ['ck', { k: 'choice', q: R`Two colleagues get different scores from “the same” script. Both use the same commit. What do you compare next?`, o: [
   [R`Data version, settings and package versions`, true, R`Code is only one of the inputs of a result.`],
   [R`The number of Kubernetes replicas`, false, R`Nothing is served yet.`],
   [R`The colour of the dashboard`, false, R`It does not explain a training result.`]],
   hint: R`What else goes into a score besides code?`, sol: R`Result = code + data + settings + environment + randomness.` }]
]},
{ id: 'l11', lv: 3, title: 'How far to automate: three levels', goal: 'Judge what your team automates today and what would help next.', b: [
 ['p', R`Google describes three stages of growth for ML teams. They are a good mirror, not a ranking of worth.`],
 ['p', R`<table class="t"><thead><tr><th>Level</th><th>What happens</th><th>Typical problem</th></tr></thead><tbody><tr><td>0: manual process</td><td>A person trains in a notebook and hands over a file</td><td>Rare releases, no lineage, nobody watches</td></tr><tr><td>1: pipeline automation</td><td>The whole training pipeline runs again on new data, with data and model checks</td><td>Changing the pipeline itself is still manual</td></tr><tr><td>2: CI/CD pipeline automation</td><td>New pipeline code is also tested, built and deployed automatically</td><td>More machinery to maintain</td></tr></tbody></table>`],
 ['rule', 'You deploy the pipeline, not only the model', R`From level 1 on, the thing you ship is the <b>recipe</b>. It can produce a new model tomorrow without you. So the checks must be strong enough to say “no” without you, too.`],
 ['an', R`Cooking dinner, writing down the recipe, and running a kitchen where new recipes are tried, tasted and added every week.`],
 ['trap', R`Automatic retraining without an automatic gate. You have then automated the release of bad models.`],
 ['ck', { k: 'choice', q: R`A nightly job retrains on yesterday’s data and replaces the live model if training finishes. Which part is missing?`, o: [
   [R`Validation of the data and a comparison with the current model before replacing it`, true, R`“Finished” is not “better”.`],
   [R`A larger model`, false, R`Size does not replace a decision.`],
   [R`Two training runs per night`, false, R`More of the same without a gate.`]],
   hint: R`Imagine that yesterday’s data was empty or in metres.`, sol: R`Data checks before training, a quality gate after it, and a way back.` }]
]},
{ id: 'l12', lv: 4, title: 'Hidden debts of ML systems', goal: 'Recognise the four problems that make ML systems hard to change.', b: [
 ['p', R`Ordinary software breaks when code changes. ML systems also break when <b>data</b> changes, and they have couplings that no compiler sees.`],
 ['p', R`<ul><li><b>Changing anything changes everything.</b> If you add one feature, the weights of all others move. No input is really independent.</li><li><b>Hidden consumers.</b> Another team quietly uses your predictions as its input. Your “improvement” breaks their model.</li><li><b>Feedback loops.</b> The system influences its own future data. A recommender shows an item, people click it because it is shown, and the clicks “prove” that it was right.</li><li><b>Training–serving skew.</b> The feature is computed by one program for training and by another for serving. They differ in a detail, and the model sees a world it never learned.</li></ul>`],
 ['rule', 'The counter-measures', R`One shared piece of code for each feature. A contract and an owner for each input and each output. A list of known consumers. A small share of random, unselected cases to break feedback loops.`],
 ['ex', 'A skew of one day', R`Feature: “orders in the last 7 days”. Training computes it from the finished table at the end of the day. Serving computes it at noon.`, [
   R`At noon, today’s orders are incomplete, so the live value is smaller than the training value for the same customer.`,
   R`Offline accuracy looks fine, because training and test data share the same error.`,
   R`Live accuracy is worse from the first hour. It is not drift: it was wrong from the start.`,
   R`The test: log the live feature values, recompute them with the training code, and compare. They must be equal.`]],
 ['trap', R`Explaining every gap between offline and live quality with “drift”. A gap that exists on day one is skew, leakage or a different population. Drift grows later.`],
 ['ck', { k: 'choice', q: R`Accuracy is 91% offline and 78% live, already in the first hour. Logged features, recomputed with the training code, differ in 30% of the rows. What is it?`, o: [
   [R`Training–serving skew`, true, R`The two programs compute the feature differently.`],
   [R`Concept drift`, false, R`The world did not change within an hour. The feature values differ.`],
   [R`Too little training data`, false, R`That would also show offline.`]],
   hint: R`Same rows, same feature, two values.`, sol: R`Use the same feature code in both places, then measure again.` }]
]}
  ],
  practice: [
   [1, R`What is a “candidate”, and what turns it into the live model?`, R`Training produces it.`, R`A saved model that nobody uses yet. It becomes live after evaluation against a baseline, an approval, and a separate deployment that is itself checked.`],
   [1, R`Our model receives 2.5 km. What does it predict? What does it predict if the same journey is sent in metres?`, R`$5+2x$`, R`$5+5 = 10$ minutes. In metres: $5+2\times2500 = 5005$ minutes.`],
   [1, R`Which of the three checks (contract, health, quality) finds each problem? (a) The model file is missing after a restart. (b) A field contains the word “old”. (c) Predictions are 20% too low since the new motorway opened.`, R`One each.`, R`(a) Health: the service is not ready. (b) Contract: wrong type. (c) Quality: only true outcomes reveal it.`],
   [2, R`Write a contract for the feature “customer age”. Include every point from the lesson.`, R`Name, meaning, unit, type, range, missing, order.`, R`Example: name <code>age_years</code>; full years at the time of the request; unit years; whole number; allowed 18 to 120; missing is allowed and means “not told”, the model fills in the training median; first position in the row. Your task decides the range: 18 only if customers must be adults.`],
   [2, R`A bundle contains data, model and training script. A colleague cannot reproduce the model bit for bit. Name three things that may be missing in the record.`, R`Result = code + data + settings + …`, R`Package versions, the random seed, the hardware or number of threads (floating-point sums can depend on the order), command-line settings, or the exact split of the data.`],
   [2, R`You change one comment in <code>train.py</code>. The model comes out byte-identical. Should the bundle get a new version?`, R`What do the hashes say? What do users see?`, R`The hash of <code>train.py</code> changes, so the old record no longer describes the folder. Make a new record that names the new script. The model hash stays the same, so a server that already runs this model needs no new deployment. This is why files are fingerprinted separately.`],
   [3, R`Predictions fall by 10% on average. List the four possible causes and one measurement that separates each from the others.`, R`Input, relationship, code, measurement.`, R`(1) Input drift: compare feature distributions with the training data. (2) Broken input or changed unit: check ranges and missing values by day and by client version. (3) A new model or code version: split the graph by <code>model_version</code>. (4) Monitoring error: count predictions directly in the log and compare with the dashboard. To learn whether it is <b>harmful</b> you need outcomes in every case.`],
   [3, R`A team stores for each prediction: time, output. An incident happens. What can they not find out, and what is the smallest useful addition?`, R`Walk the lineage backwards.`, R`They cannot say which model answered or which input it saw, so they cannot reproduce the case. Smallest addition: a request ID, the model version, and the input values (or a protected reference if they are personal data).`],
   [4, R`Your model predicts which invoices are late. Staff call the customers with high scores, and those then pay on time. Next month you retrain on the outcomes. What goes wrong, and how do you repair the data collection?`, R`The prediction changes the outcome.`, R`A feedback loop: the riskiest customers now look harmless because they were called. The new model learns that their features mean “pays on time” and stops flagging them. Repairs: record the action (called or not) and model it; keep a small random group that is not called, or call a small random group independent of the score, so that you have outcomes that the score did not influence; never use “outcome after action” as if there had been no action.`],
   [4, R`Prove or refute: “If the hashes of data, code and model match the record, the recorded evaluation is correct.”`, R`What do hashes connect, and what do they not?`, R`False. Matching hashes show that these are the recorded files. The recorded number may have been typed by hand, computed on training rows, or computed with a wrong metric. To support the number you must recompute it from the bundle in a separate process, and check that the evaluation rows were really kept out of training. Even then it is correct only for these rows.`]
  ]
});
}
