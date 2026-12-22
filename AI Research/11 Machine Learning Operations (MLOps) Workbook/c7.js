{
COURSE.push({
  id: 'c7', num: '7', title: 'Decide which model may serve', blurb: 'Measure, store and promote are three separate steps. Each can go wrong in its own way.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Newer is not better', goal: 'Separate evaluating, storing and promoting.', b: [
 ['p', R`Two model files lie in storage. One is newer. Which one should the application use? The date does not answer that.`],
 ['p', R`<table class="t"><thead><tr><th>Step</th><th>Question</th><th>Typical tool</th></tr></thead><tbody><tr><td>Evaluate</td><td>How good is the candidate, compared with what?</td><td>Your evaluation script</td></tr><tr><td>Store</td><td>Where are the exact bytes?</td><td>Amazon S3, registry</td></tr><tr><td>Promote</td><td>Which version is approved?</td><td>A small record or an alias</td></tr></tbody></table>`],
 ['rule', 'Three facts, three places', R`“The file exists”, “the file is good” and “the file is in use” must be stored separately. Uploading to S3 only makes the first one true.`],
 ['an', R`A book arrives at a library, a reader reviews it, and someone puts it on the recommendation table. Three people, three actions.`],
 ['trap', R`A server that loads “the newest file in the folder”. Every failed experiment that is uploaded goes live.`],
 ['ck', { k: 'choice', q: R`<code>model-0815.pkl</code> was uploaded to S3 successfully. What follows from that?`, o: [
   [R`The bytes are stored; nothing about quality or use`, true, R`Storing and approving are two different steps.`],
   [R`The application now uses it`, false, R`Nobody told the application.`],
   [R`It passed the evaluation`, false, R`S3 stores good and bad files alike.`]],
   hint: R`What does S3 do?`, sol: R`It stores files. Decisions need their own record.` }]
]},
{ id: 'l2', lv: 1, title: 'Precision, recall and F1', goal: 'Compute F1 from three counts.', b: [
 ['p', R`Six customers have the true labels 0, 0, 0, 0, 1, 1. Someone who always says 0 gets four of six right. That is 67% accuracy, and no interested person is found.`],
 ['rule', 'Counts and scores', R`TP: called positive and right. FP: called positive and wrong. FN: a positive that was missed.$$\text{precision}=\frac{TP}{TP+FP}\qquad \text{recall}=\frac{TP}{TP+FN}\qquad F_1=\frac{2TP}{2TP+FP+FN}$$Precision asks “how many of my alarms are right?”, recall asks “how many of the real cases do I find?”.`],
 ['ex', 'Three simple rules', R`On the six customers.`, [
   R`Always 0: TP 0, FP 0, FN 2. $F_1 = 0$.`,
   R`Always 1: TP 2, FP 4, FN 0. $F_1 = 4/(4+4) = 0.5$.`,
   R`Predictions 0, 0, 0, 1, 1, 1: TP 2, FP 1, FN 0. $F_1 = 4/(4+1) = 0.8$.`,
   R`Check the last one: precision $2/3$, recall $1$, harmonic mean $\frac{2\cdot2/3\cdot1}{2/3+1} = 0.8$ ✓`]],
 ['p', R`F1 ignores the correct negatives. That fits when positives are rare and interesting. It is not the right number for every task.`],
 ['an', R`Fishing with a net. Precision: how much of the catch is fish? Recall: how much of the fish in the lake did you catch?`],
 ['trap', R`Reporting accuracy for rare events. If 1% of payments are fraud, “never fraud” has 99% accuracy.`],
 ['ck', { k: 'num', q: R`TP = 6, FP = 2, FN = 4. Compute F1. Give 3 decimals.`, a: 0.667,
   hint: R`$2\cdot6/(2\cdot6+2+4)$`, sol: R`$12/18 = 0.667$.`, miss: [[0.75, R`That is the precision, 6/8.`], [0.6, R`That is the recall, 6/10.`], [0.5, R`Double the 6 in the denominator, too.`]] }]
]},
{ id: 'l3', lv: 2, title: 'The threshold is part of the model', goal: 'See how one number changes the errors.', b: [
 ['p', R`Many models give a <b>score</b>, not a decision. The <b>threshold</b> turns it into yes or no. Our six scores: 0.1, 0.2, 0.3, 0.55, 0.8, 0.9.`],
 ['viz', 'threshold', 'Blue points are really interested. Move the threshold and watch precision, recall and F1.'],
 ['ex', 'Three positions', R`Same model, other threshold.`, [
   R`0.25: finds both, with two false alarms. $F_1 = 4/6 = 0.667$.`,
   R`0.50: finds both, with one false alarm. $F_1 = 0.8$.`,
   R`0.95: finds nobody. TP 0, FP 0, FN 2. $F_1 = 0$, and the precision is undefined, because there is no alarm at all.`,
   R`0.60 gives $F_1 = 1$ here. On six rows this is easy to reach and proves almost nothing.`]],
 ['rule', 'Store it with the model', R`A new model has other scores, so the old threshold no longer fits. Model, threshold and preprocessing are one version. Choose the threshold on validation data, never on test data.`],
 ['trap', R`Taking 0.5 because it looks neutral. 0.5 is right only if the scores are true probabilities <b>and</b> both errors cost the same.`],
 ['an', R`The sensitivity screw on a smoke detector. The detector is the same, the behaviour is not.`],
 ['ck', { k: 'num', q: R`With the six scores (positives: 0.8 and 0.9), threshold 0.85. What is F1? Give 3 decimals.`, a: 0.667,
   hint: R`Only 0.9 is called positive.`, sol: R`TP 1, FP 0, FN 1: $2/(2+0+1) = 0.667$.`, miss: [[1, R`The customer with 0.8 is now missed.`], [0.5, R`That is the recall.`]] }]
]},
{ id: 'l4', lv: 2, title: 'A promotion gate', goal: 'Write a rule that says yes or no before you see the result.', b: [
 ['p', R`A <b>gate</b> is a rule fixed in advance. For our example: “F1 at least 0.6, <b>and</b> at least 0.1 better than the approved rule”.`],
 ['p', R`<pre class="code"><code>candidate_ref = save(candidate)  # stored always
old, new = f1(current), f1(candidate)
accepted = new &gt;= 0.6 and new &gt;= old + 0.1
if accepted:                     # approved rarely
    approved.write_text(json.dumps(candidate_ref))</code></pre>`],
 ['ex', 'Four runs of the same program', R`Approved at the start: “always 1”, with F1 0.5.`, [
   R`Candidate 0.5: F1 0.8. Above 0.6 ✓ and above $0.5+0.1$ ✓. Approved.`,
   R`Same candidate again: 0.8 against 0.8. The gain is missing. Not approved, and nothing changes, because the approved rule is already this one.`,
   R`Candidate 0.95: F1 0. The file <b>is stored</b> among the artifacts, but <code>approved.json</code> still names threshold 0.5. Storing does not replace.`,
   R`So the folder may hold ten candidates while one small file names the approved one.`]],
 ['rule', 'Parts of a good gate', R`A minimum, because “better than bad” is not enough. A comparison with the current version. Limits that must not get worse: speed, important groups, safety cases. The rule is written down <b>before</b> the result is known.`],
 ['trap', R`The very first model has no predecessor. Compare it with a simple baseline: always the most frequent answer, or the manual rule used today. If it does not beat that, you do not need it.`],
 ['an', R`A high-jump bar is set before the jump.`],
 ['ck', { k: 'choice', q: R`Approved F1: 0.72. Candidate: 0.78. Gate: at least 0.6 and at least 0.1 better. Decision?`, o: [
   [R`Not approved: the gain is only 0.06`, true, R`If you find the rule too strict, change it for the next round, not for this one.`],
   [R`Approved, because 0.78 is better`, false, R`The rule asks for 0.1.`],
   [R`Approved, because 0.78 is above 0.6`, false, R`Both conditions must hold.`]],
   hint: R`Check both conditions.`, sol: R`$0.78\lt0.82$, so no.` }]
]},
{ id: 'l5', lv: 2, title: 'Storing artifacts in Amazon S3', goal: 'Use keys, versions and checksums correctly.', b: [
 ['p', R`<b>S3</b> stores objects. An object lives in a <b>bucket</b> under a <b>key</b>, a name such as <code>models/delivery/3f9a…/model.json</code>. There are no real folders. The slashes are part of the name.`],
 ['rule', 'Four facts worth knowing', R`<b>Versioning</b> is off until you switch it on. With it, overwriting keeps the older version under its own version ID. <b>Consistency</b>: after a successful write, every following read sees the new object. <b>Encryption</b> at rest is on by default. <b>ETag</b>: a mark of the content, but <b>not</b> always its MD5, for example not for uploads in several parts.`],
 ['p', R`So compute your own SHA-256, store it in the release record, and check it after each download.`],
 ['ex', 'A key that cannot be overwritten by accident', R`Two ways to name a model.`, [
   R`<code>models/latest.json</code>: every upload replaces it. A server that restarts at the wrong moment gets something else.`,
   R`<code>models/&lt;sha256&gt;.json</code>: another content has another name. Nothing is ever replaced.`,
   R`One small object <code>approved.json</code> points to the key. Only this pointer changes.`,
   R`A write with the condition <code>If-None-Match: *</code> succeeds only if the key does not exist yet; otherwise S3 answers 412.`]],
 ['trap', R`“We have S3 versioning, so we have a model registry.” Versioning keeps old bytes. It does not say which version is good, why, or who decided.`],
 ['an', R`A warehouse with numbered shelves. It gives you exactly what lies on the shelf. It has no opinion about it.`],
 ['ck', { k: 'choice', q: R`You compare the ETag of a 6 GB model with the MD5 of your local file. They differ. What do you conclude?`, o: [
   [R`Nothing yet: large uploads are split, and then the ETag is not the MD5`, true, R`Compare SHA-256 values that you computed yourself.`],
   [R`The file is damaged`, false, R`It may be perfectly fine.`],
   [R`Somebody attacked the bucket`, false, R`There is a harmless explanation.`]],
   hint: R`How is a 6 GB file uploaded?`, sol: R`In parts. The ETag is then built from the parts.` }]
]},
{ id: 'l6', lv: 3, title: 'Let costs choose the threshold', goal: 'Derive the best threshold from the price of each error.', b: [
 ['p', R`F1 treats both errors in a fixed way. Your company does not. A call costs 2 euros. An interested customer who is called brings 10 euros on average.`],
 ['rule', 'Break-even', R`Act if the expected gain is larger than the cost: $p\cdot V \gt C$, so$$p \gt \frac CV$$Here $p \gt 2/10 = 0.2$. This needs <b>calibrated</b> probabilities: of all customers with $p=0.2$, about 20% must really be interested.`],
 ['ex', 'Compare thresholds in euros', R`100 customers have $p=0.3$ and 100 have $p=0.1$ (calibrated).`, [
   R`Threshold 0.5: nobody is called. Gain 0.`,
   R`Threshold 0.2: call the first 100. $100\times0.3\times10-100\times2 = 300-200 = 100$ euros.`,
   R`Call all 200: the second group adds $100\times0.1\times10-200 = -100$. Total 0.`,
   R`Best is 0.2, exactly the break-even value ✓`]],
 ['p', R`Is there a limit, such as 50 calls per day? Then sort by $p$ and call the top 50. What matters now is the <b>precision among the first 50</b>, not F1.`],
 ['trap', R`Using raw scores as probabilities. Boosted trees and neural networks are often too certain. Check on validation data in groups: does the 0.2 group contain 20% positives? If not, calibrate first.`],
 ['an', R`You carry an umbrella at a 20% chance of rain because it is light. You cancel a wedding only at 95%.`],
 ['ck', { k: 'num', q: R`A manual check costs 3 euros. A detected fraud saves 60 euros. From which probability is a check worth it?`, a: 0.05,
   hint: R`$C/V$`, sol: R`$3/60 = 0.05$.`, miss: [[20, R`That is $V/C$. The threshold is $C/V$.`], [0.5, R`0.5 is right only if the cost is half of the value.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Averages hide losers', goal: 'Check groups before promoting.', b: [
 ['p', R`The candidate is better on average. For customers with old cars it is much worse. The average does not show it, because this group is small.`],
 ['ex', 'A hidden loss', R`900 customers in cities, 100 in rural areas.`, [
   R`Old model: city 80%, rural 80%. Together 80%.`,
   R`New model: city 84%, rural 62%. Together $0.9\times84+0.1\times62 = 81.8\%$.`,
   R`“Plus 1.8 points” is true, and rural customers lose 18 points.`,
   R`A gate with the line “no group of at least 100 cases may lose more than 3 points” stops it.`]],
 ['rule', 'Choose the groups beforehand', R`Take groups where an error hurts, where data is thin, or that the law protects. A few that you decide in advance. If you search through 200 groups afterwards, some will look bad by chance.`],
 ['p', R`Look at each group with its number of cases. With 20 cases, 62% and 80% differ by only a few people.`],
 ['trap', R`The reverse also exists: every group improves and the total gets worse, because the mix of groups changed between the two measurements (Simpson’s paradox). Compare both models on <b>the same</b> rows.`],
 ['an', R`A lake that is one metre deep on average. You can still drown in it.`],
 ['ck', { k: 'num', q: R`Group A: 800 cases, accuracy 90%. Group B: 200 cases, accuracy 60%. What is the total accuracy in percent?`, a: 84, l: '%',
   hint: R`Weight by group size.`, sol: R`$0.8\times90+0.2\times60 = 72+12 = 84$.`, miss: [[75, R`That is the plain average of the two. The groups have different sizes.`]] }]
]},
{ id: 'l8', lv: 2, title: 'The stale comparison', goal: 'Notice when an evaluation result has expired.', b: [
 ['p', R`Two candidates were compared with v1: <table class="t"><thead><tr><th>Candidate</th><th>Compared with</th><th>Its score</th><th>Candidate score</th></tr></thead><tbody><tr><td>v2</td><td>v1</td><td>0.75</td><td>0.90</td></tr><tr><td>v3</td><td>v1</td><td>0.75</td><td>0.85</td></tr></tbody></table> Both passed. v2 goes live. May v3 follow, because it “passed”?`],
 ['rule', 'A result names two versions', R`“Passed” always means “better than <b>this</b> baseline”. Before promoting, check that the baseline is still the version in use. If not, the result is <b>stale</b> and must be measured again.`],
 ['ex', 'Three orders', R`The program promotes only if baseline = current and the score is higher.`, [
   R`v2, then v3: v2 becomes current. v3 names baseline v1, but v2 is current: <b>rejected as stale</b>. What is missing is a comparison of v3 with v2.`,
   R`v3, then v2: v3 becomes current. Now v2 is rejected as stale, although its number 0.90 is higher. The program does not guess. Compare v2 with v3, and it will probably pass.`,
   R`v2 with a score of 0.70 instead of 0.90: rejected, because $0.70\lt0.75$. The current version stays v1. Then v3 is checked: its baseline v1 <b>is</b> current and $0.85\gt0.75$, so <b>v3 is promoted</b>.`]],
 ['p', R`Why not simply compare 0.85 with 0.90 from the table? Here both were measured on the same fixed data, so it would be a hint. In real life data, threshold or code may have changed in between. A fresh direct comparison answers exactly the question you have.`],
 ['trap', R`Queues of approved releases. The longer an approval waits, the more likely it is that the world behind it has changed.`],
 ['an', R`A ticket “beats the champion” is worth nothing after the champion has changed.`],
 ['ck', { k: 'choice', q: R`v5 was tested against v4. In the meantime v4 was rolled back to v3. May v5 be promoted?`, o: [
   [R`Not with this result: the current version is v3`, true, R`A rollback also makes comparisons stale.`],
   [R`Yes, v5 is the newest`, false, R`New is no argument.`],
   [R`Yes, v3 is older than v4, so v5 beats it too`, false, R`v4 was rolled back for a reason. Perhaps v4 is worse than v3.`]],
   hint: R`Baseline equal to current?`, sol: R`v4 ≠ v3. Measure again.` }]
]},
{ id: 'l9', lv: 4, title: 'Two workers at the same moment', goal: 'Make the check and the change one indivisible step.', b: [
 ['p', R`The check “is v1 still current?” followed by “set current to v2” has a gap. In the gap another worker can do the same.`],
 ['ex', 'The race', R`Worker A wants v2, worker B wants v3.`, [
   R`A reads: current is v1 ✓. B reads: current is v1 ✓.`,
   R`A writes v2. B writes v3.`,
   R`Both report success. v3 is live without ever having been compared with v2, and A believes that v2 is live.`,
   R`Nothing failed. The logs of each worker look right.`]],
 ['rule', 'Compare-and-swap', R`Ask the store to do both in one step: “set to v2 <b>only if</b> it is still v1”. Exactly one worker wins, the other gets a clear refusal. In SQL: <code>UPDATE release SET current='v2' WHERE current='v1'</code>, then check that one row changed. In S3: write <code>approved.json</code> with <code>If-Match</code> and the ETag you read; a mismatch gives 412.`],
 ['p', R`A “concurrency group” in GitHub Actions lets only one deployment of a group run at a time. That helps, but only for those who go through this workflow. A colleague with a terminal is not stopped by it. The rule must live in the store.`],
 ['trap', R`Building your own lock from a file “lock.txt”. If the worker dies, the lock stays forever. If you delete it after 5 minutes, two may work at once. Prefer the conditional write.`],
 ['an', R`Two people book the last seat. The website must check and book in one step, not first show “free” and book later.`],
 ['ck', { k: 'choice', q: R`Your conditional write returns 412. What do you do?`, o: [
   [R`Read the new current version, and evaluate against it before trying again`, true, R`The state has changed, so the old evidence has expired.`],
   [R`Repeat the same write until it works`, false, R`It will never match the old ETag.`],
   [R`Write without the condition`, false, R`Then you overwrite the other release unseen.`]],
   hint: R`What does the refusal tell you?`, sol: R`Someone else was faster. Start from the new state.` }]
]},
{ id: 'l10', lv: 3, title: 'Is the difference real?', goal: 'Compute an interval for the difference of two models on the same rows.', b: [
 ['p', R`Both models answered the same $n$ rows. Rows where both are right or both are wrong say nothing about the difference. Only the rows with <b>disagreement</b> count.`],
 ['rule', 'Paired comparison', R`$b$ = rows where only the new model is right, $c$ = rows where only the old one is right.$$d=\frac{b-c}n,\qquad SE=\frac{\sqrt{b+c-(b-c)^2/n}}{n},\qquad d\pm1.96\,SE$$`],
 ['ex', '200 rows', R`Only new right: 22. Only old right: 10.`, [
   R`Difference: $d = 12/200 = 0.06$, that is 6 points.`,
   R`$b+c-(b-c)^2/n = 32-0.72 = 31.28$, root $5.59$, $SE = 0.028$.`,
   R`Interval: $6\pm5.5$ points, from $0.5$ to $11.5$.`,
   R`Probably better, but “6 points” is a rough number. More rows would make it narrower.`]],
 ['p', R`Sometimes you do not need “better”. A model that is ten times cheaper may be allowed to be slightly worse. Then the rule is <b>non-inferiority</b>: the lower end of the interval must be above, for example, $-1$ point.`],
 ['trap', R`“Not significant, so they are equal.” With 50 rows almost nothing is significant. Look at the width of the interval: it shows what you cannot exclude.`],
 ['an', R`Two runners on the same track on the same day. You compare them round by round, not with their times from different years.`],
 ['ck', { k: 'num', q: R`500 rows. Only new right: 40. Only old right: 25. How many percentage points is the difference?`, a: 3, l: 'points',
   hint: R`$(b-c)/n$`, sol: R`$15/500 = 0.03$, 3 points. (The interval is $3\pm3.1$, so not yet certain.)`, miss: [[15, R`That is the number of rows. Divide by 500.`]] }]
]},
{ id: 'l11', lv: 3, title: 'From the test set to real users', goal: 'Choose between shadow, canary and A/B test.', b: [
 ['p', R`Test data is a memory of the past. Three methods bring a candidate into contact with reality step by step.`],
 ['p', R`<table class="t"><thead><tr><th>Method</th><th>What happens</th><th>Answers</th></tr></thead><tbody><tr><td><b>Shadow</b></td><td>Candidate gets a copy of real requests; its answers are only logged</td><td>Does it run? How often does it differ?</td></tr><tr><td><b>Canary</b></td><td>1–5% of users really get the new answers</td><td>Does anything break?</td></tr><tr><td><b>A/B test</b></td><td>Users are assigned at random to old or new for weeks</td><td>Is the goal really reached better?</td></tr></tbody></table>`],
 ['rule', 'How many users for an A/B test', R`For a rate $p$ and a difference $\delta$ that you want to detect (80% power, 5% error):$$n\approx\frac{16\,p(1-p)}{\delta^2}\ \text{per group}$$`],
 ['ex', 'A small effect needs many people', R`10% buy today. You want to detect 11%.`, [
   R`$p(1-p) = 0.1\times0.9 = 0.09$ and $\delta = 0.01$.`,
   R`$n = 16\times0.09/0.0001 = 14{,}400$ per group.`,
   R`For half the difference, $\delta = 0.005$: four times as many, $57{,}600$.`,
   R`A canary with 300 users can therefore find crashes, but not a one-point change in sales.`]],
 ['trap', R`Looking at the A/B test daily and stopping when it is “significant”. With many looks, chance will sooner or later cross the line. Fix the size beforehand or use a method made for repeated looks.`],
 ['an', R`Shadow: a trainee writes down what they would say. Canary: they serve one table. A/B: two waiters, a month, and the tips are counted.`],
 ['ck', { k: 'num', q: R`Rate 50%, difference to detect 5 points (0.05). How many users per group?`, a: 1600, l: 'users',
   hint: R`$p(1-p) = 0.25$`, sol: R`$16\times0.25/0.0025 = 1600$.`, miss: [[80, R`Square the difference: $0.05^2 = 0.0025$.`], [3200, R`That is both groups together.`]] }]
]},
{ id: 'l12', lv: 2, title: 'The release record and the way back', goal: 'Write a record that makes a decision and a rollback possible.', b: [
 ['p', R`After the decision, everything is written down in one place, in words that somebody can still understand in a year.`],
 ['p', R`<pre class="code"><code>model: delivery, version 4
artifact: sha256 3f9a…   data: events-2026-11
code: commit 8319bce     threshold: 0.42
baseline: version 3 (current at decision time)
result: MAE 3.1 -&gt; 2.8 min, n = 4,210
weak spot: journeys over 12 km, only 90 cases
approved: 2026-12-22, by the delivery team
way back: version 3, kept until 2027-03-31
watch: error per district, 14 days</code></pre>`],
 ['rule', 'Promotion does not delete', R`The previous version stays stored <b>and</b> runnable, together with its preprocessing and threshold. Rolling back means pointing to it again, not training it again.`],
 ['p', R`For people outside the team write a <b>model card</b>: what it is for, what it is not for, data, results by group, known weaknesses, contact.`],
 ['trap', R`A cleaning job deletes “old models” after 30 days, including the only version you could go back to. Never delete the current one, the previous one or anything named in a record.`],
 ['an', R`Before you take the new road, make sure that the old bridge is still standing.`],
 ['ck', { k: 'choice', q: R`Version 4 fails in production. Version 3 is stored, but its feature code was changed for version 4. What happens on rollback?`, o: [
   [R`Version 3 gets features it was not trained on`, true, R`Roll back model and feature code together.`],
   [R`Nothing, the weights are what matters`, false, R`Weights are only right for the features they learned from.`],
   [R`Version 3 adapts by itself`, false, R`A served model does not learn.`]],
   hint: R`What belongs to one version?`, sol: R`Model, preprocessing, threshold and contract form one unit.` }]
]}
  ],
  practice: [
   [1, R`TP 8, FP 2, FN 8. Compute precision, recall and F1.`, R`10 alarms, 16 real cases.`, R`Precision $8/10 = 0.8$. Recall $8/16 = 0.5$. $F_1 = 16/(16+2+8) = 0.615$.`],
   [1, R`Why is “accuracy 99%” no praise for a detector of an event that occurs in 1% of cases?`, R`What does “never” achieve?`, R`Always answering “no” already reaches 99%. Look at recall and precision for the rare class.`],
   [1, R`A candidate is stored but not approved. Which two facts would you read, and where?`, R`List and pointer.`, R`The list of artifacts contains it; the approval record (or alias) names another version.`],
   [2, R`Threshold 0.4 on the scores 0.1, 0.2, 0.3, 0.55, 0.8, 0.9 (positives: the last two). Compare with 0.5 and explain.`, R`Is there a score between 0.4 and 0.5?`, R`No score lies between them, so the predictions are the same and $F_1 = 0.8$. Metrics only change when the threshold passes a score. Many thresholds are therefore equal on small data.`],
   [2, R`Write a gate for the insurance model with a minimum, a comparison, one group rule and one technical limit.`, R`Four lines, each measurable.`, R`Example: precision among the top 50 per day ≥ 0.40; at least 0.03 better than the current version on the same rows, with the lower end of the interval above 0; no region with ≥ 200 cases loses more than 0.05; 95% of answers within 150 ms at normal load.`],
   [2, R`Candidate v7 beats v6 on the test set of May. v6 went live after a comparison on the test set of March. Is there a problem?`, R`Compare what with what?`, R`For v7 against v6 no, if both were measured on the May rows and v6 is still current. You must not compare v7’s May number with v6’s <b>March</b> number, because the rows differ.`],
   [3, R`A false alarm costs 4 euros, a missed case 36 euros, and correct decisions cost nothing. Derive the threshold for calibrated probabilities.`, R`Expected cost of “alarm” and of “no alarm”.`, R`Alarm costs $(1-p)\cdot4$, no alarm costs $p\cdot36$. Alarm if $4(1-p)\lt36p$, so $4\lt40p$ and $p\gt0.1$. In general $p\gt C_{FP}/(C_{FP}+C_{FN})$. (In lesson 6 the cost was paid for every call, right or wrong, which gives $C/V$.)`],
   [3, R`400 rows; only new right 30, only old right 18. Compute the difference and its 95% interval. Would you promote?`, R`$b+c=48$, $b-c=12$.`, R`$d = 3$ points. $48-144/400 = 47.64$, root $6.90$, $SE = 0.01726$; interval $3\pm3.4$, from $-0.4$ to $6.4$. Not certain that it is better. Depending on the gate: collect more rows (four times as many halve the interval), or accept if the new model has another advantage and a loss of 0.4 is tolerable.`],
   [4, R`Show that F1 is the harmonic mean of precision and recall, and that it is never larger than their arithmetic mean.`, R`Insert the definitions.`, R`$\frac{2}{1/P+1/R} = \frac{2}{\frac{TP+FP}{TP}+\frac{TP+FN}{TP}} = \frac{2TP}{2TP+FP+FN}$ ✓. For positive numbers $\frac{P+R}2-\frac{2PR}{P+R} = \frac{(P-R)^2}{2(P+R)}\ge0$. So F1 is at most the arithmetic mean, and equal only if $P=R$. It punishes a large imbalance.`],
   [4, R`Design a promotion service for 20 teams: data model, steps, and what happens in each failure (evaluation missing, stale baseline, two requests at once, crash after the pointer moved but before the servers restarted).`, R`State in the store, conditional write, a loop that compares wish and reality.`, R`Tables: <code>versions</code> (immutable: hash, data, code), <code>evaluations</code> (version, baseline, data hash, metrics, gate version), <code>releases</code> (model name, current, counter, time, person). Promote: load the evaluation; missing → refuse; baseline ≠ current → refuse as stale; then <code>UPDATE … WHERE current = baseline AND counter = seen</code>; 0 rows → refuse, evaluate again. Two requests: the condition lets one win. After the change a separate loop compares the wished version with what each server reports at <code>/ready</code> and restarts servers step by step; it runs again after a crash, because the wish is stored. Every step adds a line to a log. Rollback is the same operation with an older version, and with a reduced gate.`]
  ]
});
}
