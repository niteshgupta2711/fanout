{
COURSE.push({
  id: 'c12', num: '12', title: 'Keep it right for years', blurb: 'Drift, late labels, incidents, language-model systems, and one capstone that uses everything.',
  lessons: [
{ id: 'l1', lv: 2, title: 'Quality without an answer key', goal: 'Choose what to watch while true outcomes are still missing.', b: [
 ['p', R`For a delivery you know the true time after an hour. For a loan you know after two years. Until then you must work with weaker signs.`],
 ['p', R`<table class="t"><thead><tr><th>What you see</th><th>When</th><th>How strong</th></tr></thead><tbody><tr><td>Input checks: missing, unknown, out of range</td><td>at once</td><td>Finds broken inputs with certainty</td></tr><tr><td>Distribution of inputs and predictions</td><td>hours</td><td>Shows change, not error</td></tr><tr><td>Substitutes: corrections by staff, complaints, cancelled journeys</td><td>days</td><td>Useful, but distorted</td></tr><tr><td>True outcomes</td><td>late</td><td>The only real measure of quality</td></tr></tbody></table>`],
 ['rule', 'Buy some truth', R`Have a small <b>random</b> sample labelled every week, for example 200 cases. Random is important: if only complaints are checked, you see only the unhappy part.`],
 ['ex', 'What do 200 cases show?', R`180 of 200 are right: 90%.`, [
   R`Uncertainty: $1.96\sqrt{0.9\times0.1/200} = 0.042$. So $90\pm4$ points.`,
   R`A fall from 90% to 80% is visible in one week. A fall to 88% is not.`,
   R`Four weeks together (800 cases) give $\pm2$ points.`]],
 ['an', R`A bakery cannot ask every customer. But every day somebody tastes three rolls, chosen blindly.`],
 ['trap', R`Taking the model’s own certainty as quality. A model can be 99% certain and wrong, above all on inputs it has never seen.`],
 ['ck', { k: 'choice', q: R`Staff correct 3% of predictions. Is the error rate 3%?`, o: [
   [R`Not necessarily: staff may miss errors, or correct only some areas`, true, R`Compare once with a fully checked random sample.`],
   [R`Yes, exactly`, false, R`Only if everyone looks at everything and notices everything.`],
   [R`It is certainly lower`, false, R`More often it is higher.`]],
   hint: R`Who looks at the uncorrected ones?`, sol: R`Corrections are a sign, not a measurement.` }]
]},
{ id: 'l2', lv: 3, title: 'Measuring drift with PSI', goal: 'Compute the population stability index and read it with care.', b: [
 ['p', R`You want one number for “how different are today’s inputs from the training data?”. Divide the values into groups and compare the shares.`],
 ['rule', 'PSI', R`With $p_i$ the reference share and $q_i$ today’s share of group $i$:$$\text{PSI}=\sum_i (q_i-p_i)\ln\frac{q_i}{p_i}$$Every term is zero or positive. Rule of thumb: under 0.1 little change, 0.1 to 0.25 worth a look, above that large.`],
 ['ex', 'Three groups of distances', R`Reference: 50%, 30%, 20%. Today: 30%, 30%, 40%.`, [
   R`Short: $(0.3-0.5)\ln(0.3/0.5) = (-0.2)(-0.511) = 0.102$.`,
   R`Medium: $0$, no change.`,
   R`Long: $(0.4-0.2)\ln(0.4/0.2) = 0.2\times0.693 = 0.139$.`,
   R`PSI $= 0.241$: a clear change towards long journeys.`]],
 ['viz', 'psi', 'Move the traffic towards long distances and see which group contributes most.'],
 ['p', R`Weak points: an empty group makes the logarithm infinite (join groups or use a minimum such as 0.0001). The value depends on the number of groups. And with few cases PSI is high by chance alone: with $k$ groups and $n$ cases today, expect about $(k-1)/n$ even without any drift (large reference). With 10 groups and 100 cases that is already 0.09.`],
 ['trap', R`100 features, each checked daily with a statistical test at 5%. About five alarms per day, although nothing happened. With many rows the opposite: tiny, harmless differences become “significant”. Look at the size of the change, and at the features that matter to the model.`],
 ['an', R`Comparing the menu orders of this month with last year. More soup orders may simply mean winter.`],
 ['ck', { k: 'num', q: R`Two groups. Reference 50% and 50%, today 60% and 40%. Compute the PSI (2 decimals). $\ln1.2=0.182$, $\ln0.8=-0.223$.`, a: 0.04,
   hint: R`$0.1\times0.182+(-0.1)\times(-0.223)$`, sol: R`$0.0182+0.0223 = 0.0405$.`, miss: [[0, R`The two terms do not cancel: both are positive.`]] }]
]},
{ id: 'l3', lv: 3, title: 'Drift that hurts, drift that does not', goal: 'Tell four cases apart and choose the reaction.', b: [
 ['p', R`The Lab simulates our delivery rule with 2,000 journeys each (<code>python3 lab.py drift</code>), average error in minutes: <table class="t"><thead><tr><th>Situation</th><th>Inputs</th><th>Error</th></tr></thead><tbody><tr><td>As before</td><td>same</td><td>0.79</td></tr><tr><td>Longer journeys, same traffic</td><td>very different</td><td>0.79</td></tr><tr><td>Same journeys, slower traffic</td><td>identical</td><td>1.64</td></tr></tbody></table>`],
 ['ex', 'What this shows', R`Read the three lines.`, [
   R`Line 2: a drift detector sounds the alarm, and the model is as good as before. The rule holds for long journeys as well.`,
   R`Line 3: a drift detector on inputs is <b>silent</b>, and the error has doubled. Only true times show it.`,
   R`So input drift is neither necessary nor sufficient for a worse model.`]],
 ['rule', 'Four cases', R`<b>Broken input</b> (unit, missing field): repair the source, never retrain on it. <b>New mix, same relationship</b>: watch; collect data where it is thin. <b>New relationship</b>: get new labels and retrain. <b>Season</b>: not a fault, but part of the task; put time of year or day into the model.`],
 ['p', R`There is also <b>label shift</b>: the share of positives changes, for example more fraud before Christmas, while the cases themselves look the same. Then the ranking often remains good, and only the threshold and the calibration must be adjusted.`],
 ['trap', R`Our linear rule really holds for long distances, because we built the simulation that way. Real models often fail outside their training range. So drift into <b>new</b> territory deserves labels early.`],
 ['an', R`A map and a city. If you walk in another district (input drift), the map is still right, as long as it covers it. If streets are rebuilt (concept drift), the map is wrong although you walk the same way.`],
 ['ck', { k: 'choice', q: R`Inputs unchanged, predictions unchanged, measured error doubled. What is it?`, o: [
   [R`Concept drift: the relationship has changed`, true, R`New labels are needed.`],
   [R`Input drift`, false, R`The inputs are the same.`],
   [R`A broken client`, false, R`This would show in the inputs.`]],
   hint: R`Same question, different right answer.`, sol: R`The world has changed, not the question.` }]
]},
{ id: 'l4', lv: 3, title: 'Labels that arrive late', goal: 'Compute quality without mixing ripe and unripe cases.', b: [
 ['p', R`Customers cancel at some time within 60 days. You want to know today how good last week’s predictions were.`],
 ['ex', 'A trap in the evaluation', R`Of 1,000 predictions from last week, 20 customers have already cancelled.`, [
   R`Counting the other 980 as “did not cancel” is premature. Many simply have not done it <b>yet</b>.`,
   R`The precision looks terrible, and it will “improve” by itself over the next weeks.`,
   R`Correct: only evaluate cases whose 60 days are over (ripe cases). That shows the quality of two months ago.`,
   R`In addition an early signal: compare the cancellations after 7 days with those of earlier weeks, also <b>after 7 days</b>. Same age against same age.`]],
 ['rule', 'Always note the age', R`Write on each quality graph: “predictions from … to …, outcomes as of …”. Compare groups only at the same ripeness.`],
 ['p', R`Another gap: you often see outcomes only for some cases. A refused loan is never repaid, so you never learn whether the refusal was right. A small random exploration (where it is acceptable and lawful) or a careful statistical correction helps. Without it the model confirms itself.`],
 ['trap', R`Training on last week’s “negatives”. The model learns that customers never cancel shortly after a prediction.`],
 ['an', R`Judging a school class by its exam results while half of the pupils are still writing.`],
 ['ck', { k: 'num', q: R`Outcomes are complete after 60 days. Today is day 200. Up to which day may predictions be included in the evaluation?`, a: 140, l: 'day',
   hint: R`$200-60$`, sol: R`Up to day 140.`, miss: [[200, R`These cases have had no time yet.`]] }]
]},
{ id: 'l5', lv: 3, title: 'When the model fails: a plan B', goal: 'Design behaviour for missing inputs, slow answers and faults.', b: [
 ['p', R`Something always fails at some time. The question is what the user then experiences.`],
 ['p', R`<table class="t"><thead><tr><th>Fault</th><th>Possible behaviour</th></tr></thead><tbody><tr><td>One feature is missing</td><td>Training median, marked in the log; or a second model without this feature</td></tr><tr><td>Model does not answer in time</td><td>Simple rule: “5 + 2 × km”, or the last known value</td></tr><tr><td>Input far outside the training range</td><td>“No estimate possible” or a person decides</td></tr><tr><td>New version misbehaves</td><td>Switch back; the switch works without a release</td></tr></tbody></table>`],
 ['rule', 'Fail visibly, not silently', R`Every plan B counts itself. If the simple rule suddenly answers 40% of requests, that is a fault, even though no user sees an error message. Otherwise you run for months without a model and do not notice.`],
 ['ex', 'Chains multiply', R`Your service calls three others one after the other, each 99.9% available.`, [
   R`All three must work: $0.999^3 = 99.7\%$. That is 130 minutes of failure a month instead of 43.`,
   R`If you can do without one of them (plan B), it no longer counts.`,
   R`Give each call a time limit. After many failures in a row stop asking for a while (“circuit breaker”), so that the other side can recover.`]],
 ['trap', R`A plan B that is never tested. It is then used for the first time in an emergency and has a fault of its own. Switch it on for 1% of requests regularly.`],
 ['an', R`Emergency lighting: dimmer than the normal light, but tested every month.`],
 ['ck', { k: 'num', q: R`Two services in a row, each 99% available. What is the availability of the chain in percent? Give 2 decimals.`, a: 98.01, l: '%',
   hint: R`Multiply.`, sol: R`$0.99^2 = 0.9801$.`, miss: [[99, R`Both must work at the same time.`], [98, R`Close, but multiply exactly: 98.01.`]] }]
]},
{ id: 'l6', lv: 2, title: 'An incident, hour by hour', goal: 'Act in the right order and learn from it afterwards.', b: [
 ['p', R`Tuesday 14:05: an alert says that 8% of delivery times are implausible. What now?`],
 ['ex', 'A good course of events', R`Four people, one after another.`, [
   R`<b>14:05 Someone takes charge</b> and says so in the channel. One person decides, others investigate.`,
   R`<b>14:10 Limit the damage first.</b> A release went out at 13:50. Switch back <b>now</b>, investigate later.`,
   R`<b>14:20 Check.</b> The share is back to normal. Known test journeys give the right values.`,
   R`<b>15:00 Look for the cause.</b> The new app version sends metres. Only new phones are affected, hence 8%. Which wrong predictions were already used? The log with the model version finds 1,140 orders. Inform customers.`]],
 ['rule', 'Order', R`Notice, take charge, <b>limit</b>, check, explain, repair for good, learn. The most frequent mistake is to look for the cause while the damage continues.`],
 ['p', R`Afterwards a report <b>without blame</b>: timeline, effect in numbers, why it was possible, why it was noticed late, and two or three measures with a name and a date. Not “Max was careless”, but “the API accepted an unknown field without complaint”.`],
 ['trap', R`Measures such as “be more careful”. People do not become more careful by decision. Change the system: a contract check, a test, a limit.`],
 ['an', R`If the kitchen is burning, you do not first ask who left the stove on.`],
 ['ck', { k: 'choice', q: R`Errors have risen since a release 10 minutes ago. The cause is unclear, and going back takes one minute. What first?`, o: [
   [R`Go back`, true, R`Logs and the version remain available for the search.`],
   [R`First understand the cause completely`, false, R`Meanwhile users suffer.`],
   [R`Retrain the model`, false, R`That takes hours and probably does not hit the cause.`]],
   hint: R`What stops the damage fastest?`, sol: R`The rollback.` }]
]},
{ id: 'l7', lv: 3, title: 'Rules, risks and people', goal: 'Name what must be documented and protected.', b: [
 ['p', R`Models decide about people: who is called, who gets credit, who waits. Technology alone is not enough for that.`],
 ['p', R`<ul><li><b>Inventory</b>: a list of all models in use, with purpose, owner, data and risk. Most companies are surprised by its length.</li><li><b>Model card and data sheet</b>: what it is good for, what not, for whom it works worse.</li><li><b>Personal data</b>: collect only what is needed, set deletion dates, record access. Predictions about people are personal data, too.</li><li><b>Human control</b>: someone can object, and someone can correct. That only works if this person has time and real power to decide.</li><li><b>Access</b>: whoever trains does not have to be able to release. For sensitive systems two people approve.</li></ul>`],
 ['rule', 'Risk decides the effort', R`An internal sorting of holiday photos needs a page. A model for credit or medicine needs independent testing, records and legal advice. Laws differ by country and change; ask those who are responsible, early.`],
 ['ex', 'Fair in which sense?', R`Group A: 40% are really positive, group B: 20%.`, [
   R`Demand 1: call an equal share of both. Demand 2: find an equal share of the true cases in both. Demand 3: a score of 0.7 means the same in both.`,
   R`If the base rates differ, these demands generally cannot all be met at once, except by a perfect model.`,
   R`So somebody must <b>decide</b> which one matters in this case, and write down why. It is not a purely technical question.`]],
 ['trap', R`“We do not use the feature gender, so the model is fair.” Other features (job title, postcode, first name) contain the same information. You must measure results by group, and for that you need the group, at least in a protected test.`],
 ['an', R`A medicine has a package leaflet, an approval and a hotline for side effects, not only an active ingredient.`],
 ['ck', { k: 'choice', q: R`A person “checks” 600 model decisions per hour and has never changed one. Is this human control?`, o: [
   [R`Hardly: six seconds per case do not allow a real decision`, true, R`Insert known wrong cases and measure whether they are found.`],
   [R`Yes, a person is involved`, false, R`Only on paper.`],
   [R`Yes, because the model is always right`, false, R`Nobody knows that, because nobody really checks.`]],
   hint: R`3,600 seconds divided by 600.`, sol: R`6 seconds each. Reduce the number or give more time.` }]
]},
{ id: 'l8', lv: 3, title: 'What does a prediction cost?', goal: 'Compute cost per thousand predictions and find the big item.', b: [
 ['p', R`Without numbers people save in the wrong place.`],
 ['rule', 'Cost per 1,000 predictions', R`$$\frac{\text{cost per hour}}{\text{predictions per hour}}\times1000$$Use the predictions that were <b>really</b> made, not the possible ones.`],
 ['ex', 'GPU or CPU?', R`Invented prices: GPU machine 2.00 euros per hour, up to 200 predictions per second. CPU machine 0.20 euros, up to 10 per second.`, [
   R`Fully used: GPU $2.00/720{,}000\times1000 = 0.0028$ euros. CPU $0.20/36{,}000\times1000 = 0.0056$ euros. The GPU is half the price.`,
   R`Real load: 5 per second, that is 18,000 per hour. GPU: $2.00/18{,}000\times1000 = 0.111$. CPU: $0.20/18{,}000\times1000 = 0.011$.`,
   R`Now the CPU is ten times cheaper. <b>Utilisation</b> decides, not the speed.`]],
 ['p', R`In order of effect, often: switch off what nobody uses; choose the right size; batch processing at night in place of live answers, if nobody is waiting; smaller or quantized model; cheaper interruptible machines for training with checkpoints; delete old logs and artifacts. Put a label with team and purpose on every resource, or nobody will find the owner later.`],
 ['trap', R`Forgetting the working time. A home-made platform saves 500 euros a month and takes one engineer’s day per week.`],
 ['an', R`An empty bus costs more per passenger than a taxi.`],
 ['ck', { k: 'num', q: R`A machine costs 3 euros per hour and makes 60,000 predictions per hour. What do 1,000 predictions cost, in euros?`, a: 0.05,
   hint: R`$3/60$`, sol: R`$3/60{,}000\times1000 = 0.05$.`, miss: [[20, R`That is predictions (in thousands) per euro.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Operating language models', goal: 'Transfer everything so far to prompts, agents and retrieval.', b: [
 ['p', R`With large language models (LLMs) you often train nothing. The principles stay, but the parts are different.`],
 ['p', R`<table class="t"><thead><tr><th>Classic</th><th>With an LLM</th></tr></thead><tbody><tr><td>Model file with hash</td><td>Exact model name with date, prompt, tools, settings, and version of the search index: <b>together</b> one version</td></tr><tr><td>Test set with labels</td><td>Collection of real tasks with checks: exact, by rules, by people, by a second model</td></tr><tr><td>Input contract</td><td>Output schema that is validated; limits on length</td></tr><tr><td>Response time</td><td>Time to first token, tokens per second</td></tr><tr><td>Cost per prediction</td><td>Tokens in and out, tool calls, repeats</td></tr><tr><td>Log line</td><td>Trace with every step: search, prompt, answer, tool</td></tr></tbody></table>`],
 ['rule', 'A prompt is code', R`It belongs in Git, gets a version, goes through the same tests before release and can be rolled back. If the provider changes the model behind a floating name, your system changes without a release. Use fixed model versions, and run your tests again before each change.`],
 ['ex', 'A small change with a large effect', R`Someone adds “be brief” to the prompt.`, [
   R`Three examples tried by hand look better.`,
   R`The test collection (200 tasks) shows: 12% shorter, but the required order number is missing in 9% of answers. Before it was 1%.`,
   R`The rule “order number must appear” is an exact check and costs nothing.`,
   R`The change is not released. Without the collection a customer would have found the fault.`]],
 ['p', R`New risks: text from outside can contain instructions (“ignore your rules …”). Treat it as data. Give tools only the rights they need, and let consequential actions be confirmed. Do not log personal content without a reason.`],
 ['trap', R`A second model as judge, without checking the judge. Compare its verdicts with those of people on 100 cases first. Judges often prefer long answers, or the one shown first.`],
 ['an', R`You hire a very well-read freelancer. You do not train them, but you still give clear orders, check the results and keep the contract.`],
 ['ck', { k: 'choice', q: R`The answers of your LLM service have changed since yesterday. Code and prompt are the same. What do you check first?`, o: [
   [R`Whether the model name was floating and now points to a new version, and whether the search index changed`, true, R`Both are part of the version.`],
   [R`The CPU use of the web server`, false, R`It does not change the content.`],
   [R`Nothing, language models are random`, false, R`Randomness changes single answers, not the general behaviour from one day to the next.`]],
   hint: R`What else belongs to the version?`, sol: R`Model, index, tools, settings.` }]
]},
{ id: 'l10', lv: 4, title: 'Capstone: the delivery service from beginning to end', goal: 'Connect all chapters in one plan.', b: [
 ['p', R`Build a service that predicts delivery times. Everything you need was covered. Go step by step, and write down for each step the <b>evidence</b> that allows the next.`],
 ['p', R`<table class="t"><thead><tr><th>Step</th><th>What you build</th><th>Evidence</th><th>Chapter</th></tr></thead><tbody><tr><td>1</td><td>Target, contract, baseline “5 + 2 × km”</td><td>Written, with units and one worked example</td><td>1</td></tr><tr><td>2</td><td>Repository, branch rules, package, lock file</td><td>A stranger can run it from a clean clone</td><td>2, 3</td></tr><tr><td>3</td><td>Extract with manifest, contract and table checks</td><td>Same source, same hash; bad rows in quarantine</td><td>6</td></tr><tr><td>4</td><td>DVC pipeline prepare → fit → evaluate</td><td>Second run skips everything</td><td>4</td></tr><tr><td>5</td><td>Tracking with commit and data version</td><td>Someone else reads a run back</td><td>5</td></tr><tr><td>6</td><td>Gate: better than baseline <b>and</b> current model</td><td>Interval, groups, record</td><td>7</td></tr><tr><td>7</td><td>API and image with digest</td><td>1 km gives 7 minutes; unknown field gives 422</td><td>8</td></tr><tr><td>8</td><td>CI/CD with OIDC and canary</td><td>Broken version is stopped by itself</td><td>9</td></tr><tr><td>9</td><td>Deployment, probes, limits</td><td>Delete a Pod: no user notices</td><td>10</td></tr><tr><td>10</td><td>Metrics, alerts, drift, error by district</td><td>Trial alarm reaches a phone</td><td>11, 12</td></tr></tbody></table>`],
 ['ex', 'Then break it on purpose', R`A system you have never seen fail is a system you do not know. Predict first, then try.`, [
   R`Send metres. Which check finds it, and after how many requests?`,
   R`Change a label inside the stored extract. Which step refuses?`,
   R`Release a version with factor 0.002. Does the switch stop?`,
   R`Change the Service selector. Which signal comes first, and does it name the right place?`,
   R`Stop Prometheus. Who notices?`]],
 ['rule', 'Start narrow', R`Build the whole chain with the simplest model first (the rule itself). Improve the model afterwards. A chain with a weak model is useful at once. An excellent model without a chain is a file.`],
 ['trap', R`Building steps 8 to 10 first because they are exciting. If data and contract are wrong, you deliver mistakes faster and with high availability.`],
 ['an', R`First lay a narrow footpath all the way to the summit, then widen it.`],
 ['ck', { k: 'choice', q: R`You have one week. What do you build?`, o: [
   [R`The whole chain in a simple form, with the rule as the model`, true, R`Afterwards every improvement has a place.`],
   [R`Only the best possible model`, false, R`Nobody can use it.`],
   [R`Only the Kubernetes cluster`, false, R`There is nothing to run on it yet.`]],
   hint: R`Footpath or summit cross?`, sol: R`Thin, but from end to end.` }]
]},
{ id: 'l11', lv: 4, title: 'Questions from interviews and audits', goal: 'Answer open questions with structure, numbers and limits.', b: [
 ['p', R`Such questions have no single correct answer. People want to see how you think.`],
 ['rule', 'A structure that nearly always works', R`(1) Ask: goal, scale, delay allowed, cost of a mistake. (2) Simplest version that works. (3) What breaks first when it grows? (4) How do you notice faults, and how do you go back? (5) What do you deliberately leave out?`],
 ['ex', '“Design a fraud detection for 1,000 payments per second”', R`A sketch in five steps.`, [
   R`<b>Ask</b>: answer within 100 ms; a missed fraud costs 80 euros on average, a false alarm 4 euros and annoyance; labels arrive after 30 to 90 days.`,
   R`<b>Simple</b>: rules plus a boosted-tree model; features from the payment itself and counters such as “payments in the last hour” from a fast store. Threshold from costs: $p\gt4/(4+80) = 0.048$.`,
   R`<b>Growth</b>: at 20 ms per prediction one worker manages 50 per second, at 60% load 30. So $1000/30 \approx 34$ workers plus reserve. Counters must be the same in training and live: log them live, train on the log.`,
   R`<b>Notice and go back</b>: share of blocked payments per minute (a jump hits customers at once), ripe labels weekly, 1% of the payments above the threshold let through at random to measure false alarms, if the business accepts it. Old version stays ready.`,
   R`<b>Leave out</b>: no deep network and no automatic daily retraining until the simple version is measured.`]],
 ['p', R`More to practise, each with the five steps: “Online accuracy is far below offline.” “Training costs ten times more than last year.” “Two teams need the same feature.” “The provider switches off your LLM model in 60 days.” “A regulator asks why this customer was refused on 3 March.”`],
 ['trap', R`Listing tool names. “We use Kubernetes, Kafka and Airflow” does not answer which problem each one solves, or whether you have that problem.`],
 ['an', R`An architect asks who will live there before drawing.`],
 ['ck', { k: 'num', q: R`500 requests per second, 40 ms per prediction, and each worker should be at most 50% busy. How many workers do you need?`, a: 40, l: 'workers',
   hint: R`One worker manages 25 per second at full load.`, sol: R`At 50%: 12.5 per second each. $500/12.5 = 40$.`, miss: [[20, R`That would be 100% load, with an endless queue.`]] }]
]}
  ],
  practice: [
   [1, R`Name two signals that are available at once and one that arrives late, for a model that predicts next month’s cancellations.`, R`Inputs, predictions, outcomes.`, R`At once: share of missing inputs; distribution of predictions. Late: whether the customer really cancelled.`],
   [1, R`Which comes first in an incident: explain the cause or limit the damage?`, R`Kitchen fire.`, R`Limit the damage, for example by switching back. Then explain.`],
   [2, R`Compute the PSI for reference 80%/20% and today 70%/30%. ($\ln0.875=-0.1335$, $\ln1.5=0.4055$)`, R`Two terms.`, R`$(-0.1)(-0.1335)+0.1\times0.4055 = 0.0134+0.0406 = 0.054$. Under 0.1: little change by the rule of thumb. But if the second group is the expensive one, 50% more of it may still matter.`],
   [2, R`160 of 200 randomly checked predictions are right. Give the share with a rough 95% interval. Last month it was 86% (also from 200). Alarm?`, R`$1.96\sqrt{0.8\cdot0.2/200}$`, R`$80\%\pm5.5$. Last month $86\pm4.8$. Difference 6 points, with an uncertainty of about $\sqrt{5.5^2+4.8^2} = 7.3$. Not clear: check more cases before you act, and look for a cause such as a release.`],
   [2, R`Write two measures after the incident with the metres that change the system and not the people.`, R`Contract and early signal.`, R`(1) The API refuses unknown fields and distances over 100 km (owner, date). (2) An alert on the share of journeys above the 99.9% value of the training data, separately by app version (owner, date). In addition a contract test in the app’s own CI that sends 1 km and expects 7 minutes.`],
   [3, R`A drift alarm fires on the feature “hour of the day” after a change of the clocks. What is the cause, and how do you prevent it next time?`, R`Local time or UTC?`, R`The shares per hour move by one hour. Either the feature is computed in UTC in one place and in local time in the other (then it is skew, and should be repaired), or people really behave by local time while the feature is in UTC. Use local time with the time zone for behaviour, store times in UTC, and test the feature on the two days of the change.`],
   [3, R`An LLM service costs 0.004 euros per call and handles 2 million calls a month. 30% of the calls are exact repeats. What does an exact cache save, and which two dangers does it have?`, R`Repeats need no call.`, R`Cost 8,000 euros; saved up to $0.3\times8000 = 2400$ euros. Dangers: outdated answers (set an expiry time and include the version of prompt, model and index in the key), and answers with personal data that reach the wrong person (user or tenant in the key, or do not cache such calls).`],
   [3, R`The model is retrained monthly. Each time it is a little better than its predecessor on the newest test month. After a year it is worse than the old one on the first test set. Explain, and change the gate.`, R`What is never measured?`, R`Each step was compared only on new data. Knowledge about rare or seasonal cases was lost bit by bit, each time too little to notice. Gate: in addition a fixed collection with older and important cases, with a limit against the <b>best earlier</b> value (not only against the predecessor), and the same season of last year in the evaluation.`],
   [4, R`Show that every term of the PSI is at least 0, and how PSI relates to the Kullback–Leibler divergence.`, R`Signs of $q-p$ and $\ln(q/p)$.`, R`If $q\gt p$, both factors are positive; if $q\lt p$, both are negative; if equal, 0. So every product is $\ge0$. Written out: $\sum(q-p)\ln\frac qp = \sum q\ln\frac qp+\sum p\ln\frac pq = KL(q\|p)+KL(p\|q)$. PSI is the symmetric sum of both divergences (Jeffreys divergence). It is 0 only if all shares are equal.`],
   [4, R`Plan monitoring for a model that decides which patients a nurse calls first. Labels after 14 days. Include: signals, delays, groups, plan B, who is called when, and one feedback loop.`, R`The call changes the outcome.`, R`At once: share of missing vital values, unknown units, number of patients per risk level, response time. Daily: order of the list compared with a simple rule (large differences are checked by hand). After 14 days: complications per risk level, by age group, sex, language and hospital, only with ripe cases. Feedback: patients who were called have fewer complications <b>because</b> of the call, so a good model looks bad; record the call, and evaluate among patients who were not called, or compare with a period or random order that an ethics board has approved. Plan B: list by the simple medical rule, visible as such. Call at once: service does not answer, units implausible. During the day: a group clearly worse. Decisions stay with the nurse, who can move any patient up; how often that happens is itself a signal.`],
   [4, R`A model is 95% correct on inputs like the training data and 60% on others. The share of other inputs rises from 5% to 25%. (a) Compute the quality before and after. (b) A detector recognises 80% of the other inputs and wrongly flags 5% of the normal ones; flagged cases go to people, who are always right. Compute the quality and the share for people after the rise.`, R`Weighted averages.`, R`(a) Before: $0.95\times0.95+0.05\times0.60 = 0.9325$. After: $0.75\times0.95+0.25\times0.60 = 0.8625$. (b) To people: $0.25\times0.8+0.75\times0.05 = 0.2375$. Correct: people $0.2375$; normal, not flagged $0.75\times0.95\times0.95 = 0.6769$; other, missed $0.25\times0.2\times0.60 = 0.03$. Sum $0.944$. So quality is better than before the drift, but almost a quarter of the cases needs people. Whether that is affordable decides whether you collect labels and retrain instead.`]
  ]
});
}
