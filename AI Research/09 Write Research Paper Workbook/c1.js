{
COURSE.push({
  id: 'c1', num: '1', title: 'What a paper really is', blurb: 'Start from zero: what a claim is, what counts as evidence, and how to turn a vague interest into a question you can answer.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A paper is a claim with evidence', goal: 'Name the claim and the evidence in any paper.', b: [
 ['p', R`A <b>research paper</b> does two things. It makes a <b>claim</b>, which is a statement that could be true or false. Then it gives other people enough <b>evidence</b> to check that statement for themselves.`],
 ['p', R`Everything else in the paper serves those two jobs. Code, plots and polished sentences help only when they support the claim.`],
 ['an', R`Think of a court case. The claim is the charge. The experiments are the exhibits. The reader is the jury. A great speech with no exhibits loses, and a pile of exhibits with no charge goes nowhere.`],
 ['rule', 'The test for any sentence', R`Ask: <b>“What would a careful reader need to see to believe this?”</b> If you can show it, keep the sentence and point to the evidence. If you cannot, weaken the sentence or remove it.`],
 ['ex', 'Split a sentence into claim and evidence', R`“Our optimizer is better. We trained a 33-parameter network with three random starts and it had a lower average error than AdamW.”`, [
   R`Find the claim: “Our optimizer is better.”`,
   R`Find the evidence: one tiny network, three random starts, one average.`,
   R`Compare their sizes. The claim covers every model and every task. The evidence covers one task.`,
   R`Shrink the claim until it fits: “On this task, over three random starts, our optimizer had a lower average error than AdamW.” Now the evidence supports it ✓`]],
 ['trap', R`Believing the goal is to sound impressive. Reviewers look for the gap between what you say and what you showed. The smaller the gap, the stronger the paper.`],
 ['ck', { k: 'choice', q: R`Which of these is a claim that a reader could check?`, o: [
   [R`Optimizers are a fascinating area of modern AI.`, false, R`This is an opinion about interest. No experiment could show it to be false.`],
   [R`On this task, method B reached the same loss in 20% fewer steps than method A.`, true, R`It names the task, the methods and the measured amount, so another person can test it.`],
   [R`We worked hard to build a clean and modular codebase.`, false, R`This describes effort. It is not a finding.`]],
   hint: R`Which one could turn out to be false after an experiment?`, sol: R`The sentence with “20% fewer steps” names something measurable. The others cannot be checked by running anything.` }]
]},
{ id: 'l2', lv: 1, title: 'The words you need first', goal: 'Read an experiment description without getting stuck on vocabulary.', b: [
 ['p', R`The running example in this workbook compares two ways of training a small network. Here is every term you need, in the order they depend on each other.`],
 ['rule', 'Ten words', R`<b>Model</b>: a function with adjustable numbers.<br><b>Parameters</b>: those adjustable numbers.<br><b>Loss</b>: one number that says how wrong the model is. Lower is better.<br><b>Gradient</b>: for each parameter, which direction raises the loss, and how steeply.<br><b>Optimizer</b>: the rule that uses gradients to change the parameters.<br><b>Step</b> (or update): one use of that rule.<br><b>Learning rate</b>: how big each step is.<br><b>Seed</b>: a number that fixes the random choices, such as starting parameters.<br><b>Baseline</b>: the existing method you compare against.<br><b>Metric</b>: the number you use to judge the result.`],
 ['an', R`You are walking down a foggy hill. The height is the loss. The slope under your feet is the gradient. Your walking style is the optimizer, your stride is the learning rate, and the spot where the helicopter dropped you is the seed.`],
 ['ex', 'Compute one loss', R`A model must predict the product of two numbers. For inputs $(2, 3)$ it predicts $5$, and for $(1, -1)$ it predicts $0$. The loss is <b>mean squared error</b>: square each miss, then average.`, [
   R`Correct answers: $2\cdot 3 = 6$ and $1\cdot(-1) = -1$.`,
   R`Misses: $5-6 = -1$ and $0-(-1) = 1$.`,
   R`Squares: $1$ and $1$. Squaring stops positive and negative misses from cancelling.`,
   R`Average: $(1+1)/2 = 1$. The loss is $1$.`]],
 ['trap', R`Mixing up the loss and the metric. The loss is what training pushes down. The metric is what you care about. They are often different, for example cross-entropy loss and accuracy.`],
 ['ck', { k: 'num', q: R`A model predicts $4$ and $1$. The correct answers are $6$ and $2$. What is the mean squared error?`, a: 2.5,
   hint: R`Square each miss first, then average.`, sol: R`Misses $-2$ and $-1$. Squares $4$ and $1$. Average $5/2 = 2.5$.`,
   miss: [[5, R`That is the sum of the squares. Divide by the number of examples, 2.`], [1.5, R`That averages the sizes of the misses without squaring them.`], [2.25, R`You averaged the misses and then squared. Square first, then average.`]] }]
]},
{ id: 'l3', lv: 1, title: 'Eight kinds of contribution', goal: 'Say which kind of new thing your paper adds.', b: [
 ['p', R`A <b>contribution</b> is what the world has after your paper that it did not have before. Most beginners think it must be a new method that beats everything. That is only one kind out of many.`],
 ['rule', 'The kinds and the evidence each one needs', R`<table class="t"><thead><tr><th>Kind</th><th>What you add</th><th>Evidence readers expect</th></tr></thead><tbody>
<tr><td>Method</td><td>A new way to do something</td><td>Fair comparison and ablations</td></tr>
<tr><td>Empirical study</td><td>A careful measurement of what happens</td><td>Many settings, equal tuning, uncertainty</td></tr>
<tr><td>Dataset or benchmark</td><td>A new test</td><td>How it was built, checked, and what it separates</td></tr>
<tr><td>Theory</td><td>A proof or bound</td><td>Stated assumptions and a complete proof</td></tr>
<tr><td>Analysis</td><td>An explanation of why</td><td>Tests that could have failed</td></tr>
<tr><td>System or tool</td><td>Software others can use</td><td>Measured speed, cost or reliability</td></tr>
<tr><td>Replication</td><td>Evidence about an earlier claim</td><td>Faithful setup and every deviation listed</td></tr>
<tr><td>Survey</td><td>A map of a field</td><td>Clear selection rules and synthesis</td></tr></tbody></table>`],
 ['an', R`A town can gain a new bridge, a new map, or a report that an old bridge is unsafe. All three help travellers. Only the first is a “new method”.`],
 ['ex', 'Classify a project', R`You take a popular claim that optimizer B beats optimizer A. You retune both with equal effort on four model sizes and measure when the claim holds.`, [
   R`You did not invent B, so this is not a method paper.`,
   R`You measured behaviour under controlled settings. That is an <b>empirical study</b>.`,
   R`It also re-tests an earlier claim, so it is partly a <b>replication</b>.`,
   R`Evidence to plan for: equal tuning, repeats, several sizes, and intervals.`]],
 ['trap', R`Hiding a good empirical study inside a weak “new method”. For a first paper, an honest measurement is usually easier to defend than an invention.`],
 ['ck', { k: 'choice', q: R`Your main result is: “Removing the warmup phase makes no measurable difference at sizes under 100M parameters, across five datasets.” What kind of contribution is this?`, o: [
   [R`Not publishable, because nothing improved`, false, R`A well-tested “no difference” saves others time. The value comes from how carefully it was tested.`],
   [R`Empirical study`, true, R`It measures what happens under stated conditions, across several datasets.`],
   [R`Theory`, false, R`There is no proof here. The support comes from experiments.`]],
   hint: R`Did they build, prove or measure?`, sol: R`They measured the effect of a common choice in many settings, so it is an empirical study.` }]
]},
{ id: 'l4', lv: 1, title: 'From a topic to a question', goal: 'Turn a broad interest into a question with four fixed parts.', b: [
 ['p', R`“I want to work on optimizers” is a <b>topic</b>. You can never finish a topic. A <b>research question</b> can be answered, because it says exactly what will be compared and how.`],
 ['rule', 'Four parts of a narrow question', R`<b>Task</b>: on what problem?<br><b>Comparison</b>: what against what?<br><b>Metric</b>: judged by which number?<br><b>Budget</b>: after how much training, tuning or money?<br><br>Our pilot question: “On one small regression task (<b>task</b>), after equal numbers of training steps (<b>budget</b>), how does the test error (<b>metric</b>) of AdamW and a Muon-based optimizer compare (<b>comparison</b>)?”`],
 ['an', R`“Is this car good?” has no answer. “How many litres does it burn over this 100 km road at 90 km/h, compared with that car?” has one, and you could go and measure it today.`],
 ['ex', 'Narrow a vague idea', R`Start with “Does data quality matter for language models?”`, [
   R`Task: a 100M-parameter language model trained on web text.`,
   R`Comparison: text filtered for duplicates against the same text without filtering.`,
   R`Metric: loss on a fixed, separate validation set.`,
   R`Budget: 1 billion training tokens each.`,
   R`Question: “At 1 billion training tokens, how much does removing duplicates change the validation loss of a 100M-parameter model?” You could start this tomorrow ✓`]],
 ['trap', R`Writing the answer into the question, as in “Why is B better than A?” That assumes the result. Ask “how do they compare?” so that every outcome is allowed.`],
 ['ck', { k: 'choice', q: R`“On image classification with CIFAR-10, does method B reach higher accuracy than method A?” Which part is missing?`, o: [
   [R`The task`, false, R`CIFAR-10 image classification is the task.`],
   [R`The metric`, false, R`Accuracy is the metric.`],
   [R`The budget`, true, R`After how many epochs, and with how much tuning for each? A different budget can change the winner.`],
   [R`The comparison`, false, R`B against A is the comparison.`]],
   hint: R`Check the four parts one by one.`, sol: R`Task, comparison and metric are present. Nothing says how much training or tuning each method gets.` }]
]},
{ id: 'l5', lv: 2, title: 'Decide what the result would mean', goal: 'Write down what each possible outcome will tell you before you run anything.', b: [
 ['p', R`A <b>hypothesis</b> is a prediction that could fail. “B may help in some cases” cannot fail, so it predicts nothing. “B lowers the mean test error after 80 updates” can fail, so it is useful.`],
 ['p', R`Before running, list the possible outcomes and write what you will conclude from each. If every outcome leads to the same conclusion, the experiment cannot teach you anything.`],
 ['an', R`Call the coin toss before it lands. If you decide what “heads” means after seeing the coin, you always win and you learn nothing.`],
 ['rule', 'The outcome table', R`For the pilot, let $d$ be Muon-hybrid loss minus AdamW loss.<br><table class="t"><thead><tr><th>Outcome</th><th>What I will write</th></tr></thead><tbody>
<tr><td>The interval for $d$ is entirely above 0</td><td>AdamW had lower error in this setting</td></tr>
<tr><td>The interval is entirely below 0</td><td>The Muon hybrid had lower error in this setting</td></tr>
<tr><td>The interval includes 0</td><td>This experiment does not settle it, and here is the range that remains possible</td></tr></tbody></table>`],
 ['ex', 'Fix a hypothesis that cannot fail', R`“Our method can improve performance.”`, [
   R`“Can” allows anything. One lucky run would satisfy it.`,
   R`“Improve” compared with what? Add the baseline: a tuned AdamW.`,
   R`“Performance” by which number? Add the metric: mean test MSE after 80 updates.`,
   R`Result: “Averaged over seeds, our method has lower test MSE than tuned AdamW after 80 updates.” A single table can now prove it wrong ✓`]],
 ['trap', R`<b>HARKing</b>: hypothesizing after the results are known. You find a surprising pattern, then write as if you had predicted it. Report such patterns, but label them <b>exploratory</b> and test them on new data.`],
 ['ck', { k: 'choice', q: R`Which hypothesis could an experiment show to be wrong?`, o: [
   [R`Larger models may sometimes behave differently.`, false, R`“May sometimes” is satisfied by any result.`],
   [R`Doubling the width from 256 to 512 lowers validation loss at 1 billion tokens.`, true, R`If the loss does not fall, the hypothesis fails.`],
   [R`Attention is an interesting mechanism.`, false, R`This is an opinion, not a prediction.`]],
   hint: R`Imagine the opposite result. Which sentence would it contradict?`, sol: R`The sentence about the width from 256 to 512 predicts a direction, for a named number, at a named budget.` }]
]},
{ id: 'l6', lv: 2, title: 'New, true and worth knowing', goal: 'Judge an idea by three separate tests.', b: [
 ['p', R`Reviewers ask three questions, and each one can sink a paper on its own.`],
 ['rule', 'Three tests', R`<b>Is it new?</b> What does the closest earlier paper already show, and what is your difference?<br><b>Is it true?</b> Would the result survive another seed, dataset or lab?<br><b>Does it matter?</b> Who will do something differently after reading it?`],
 ['p', R`<b>Novelty</b> is measured against the closest earlier work, never against your own knowledge. Write one sentence in this form: “<i>Paper X showed ___. It did not test ___. We test ___.</i>” If you cannot fill the blanks, you have not read enough yet.`],
 ['an', R`A new recipe must be different from the cookbook (new), taste good when a neighbour cooks it (true), and be something people want for dinner (matters).`],
 ['ex', 'Apply the three tests to the pilot', R`Our pilot compares AdamW with a Muon hybrid on a 33-parameter network.`, [
   R`New? No. Large studies have already compared these optimizers on real language models.`,
   R`True? Only for that setting, and only as far as its seeds support.`,
   R`Matters? Not on its own. Nobody deploys a 33-parameter network.`,
   R`Verdict: excellent <b>practice</b>, not yet a contribution. A step toward one: test whether small-seed rankings flip when more seeds are added, across many tasks. That is a question about how people run experiments.`]],
 ['trap', R`Claiming “to the best of our knowledge, this is the first…” after ten minutes of searching. A reviewer who knows the earlier paper will stop trusting the rest.`],
 ['ck', { k: 'choice', q: R`Your method is new and works in every test you ran, but it speeds up a step that takes 0.1% of the total training time. Which test is it most likely to fail?`, o: [
   [R`New`, false, R`The question says it is new.`],
   [R`True`, false, R`It works in every test you ran.`],
   [R`Worth knowing`, true, R`Even removing that step completely would save only 0.1% of the time. Few readers would change anything.`]],
   hint: R`How much could anyone gain from it?`, sol: R`The largest possible gain is 0.1% of training time, so significance is the weak point.` }]
]},
{ id: 'l7', lv: 2, title: 'How wide can your claim be', goal: 'Match the size of a claim to the size of its evidence.', b: [
 ['p', R`The <b>scope</b> of a claim is the set of situations it covers. Your scope can be no wider than what you tested. This is the most useful writing rule in the whole workbook.`],
 ['p', R`Here is the pilot’s published result: three seeds, mean test losses of $0.3209$ for AdamW and $0.3489$ for the Muon hybrid, with seed 11 pointing the other way. Two candidate sentences:`],
 ['ex', 'Which statement do the results support?', R`(a) “AdamW is better than Muon.”<br>(b) “With these data, settings and three initializations, AdamW had lower mean test error after 80 updates.”`, [
   R`Sentence (a) covers all tasks, sizes, budgets and tunings. You tested one of each.`,
   R`It also says “Muon”, but the method was a hybrid: Muon on one matrix and AdamW on the rest.`,
   R`Sentence (b) names the data, settings, number of starts and budget. Each part matches something that was done.`,
   R`So (b) is supported and (a) is not. Notice that (b) says what <b>was observed</b>. It does not promise the same result next time.`]],
 ['viz', 'claim', 'Change the evidence and read the strongest claim it allows. Find the one weak choice that ruins everything else.'],
 ['an', R`Your evidence is a torch. You may describe what the beam lights up. The rest of the cave may be the same, but you have not seen it.`],
 ['trap', R`Dropping the conditions one section at a time: careful in Results, looser in the Introduction, and “B is superior” in the title. Check the title and abstract against the same evidence.`],
 ['ck', { k: 'choice', q: R`You tested two methods on three English text datasets with models under 50M parameters. Which claim fits?`, o: [
   [R`B is better for language modelling.`, false, R`This covers every language, dataset and size. You tested a small corner of that.`],
   [R`B had lower loss on all three English datasets we tested, at sizes up to 50M parameters.`, true, R`Language, number of datasets and size range all match the experiment.`],
   [R`B will scale to larger models.`, false, R`Nothing above 50M parameters was tested, so this is a guess about the future.`]],
   hint: R`Underline each condition in the claim. Did you test it?`, sol: R`The sentence that names three English datasets and 50M parameters only states conditions that were part of the experiment.` }]
]},
{ id: 'l8', lv: 3, title: 'The life of a project', goal: 'Plan a project in stages, each with a rule for stopping.', b: [
 ['p', R`Projects fail slowly when nobody decides in advance what failure looks like. Split the work into stages and give each one an exit test.`],
 ['rule', 'Stages and exit tests', R`<table class="t"><thead><tr><th>Stage</th><th>Output</th><th>Continue only if</th></tr></thead><tbody>
<tr><td>1 Read</td><td>One-sentence gap</td><td>No existing paper fills it</td></tr>
<tr><td>2 Reproduce</td><td>The baseline’s known number</td><td>You match it within its reported spread</td></tr>
<tr><td>3 Pilot</td><td>A small, cheap test</td><td>The effect could matter, or the question still stands</td></tr>
<tr><td>4 Lock</td><td>Written analysis plan</td><td>Every outcome has a meaning</td></tr>
<tr><td>5 Main runs</td><td>Complete records</td><td>No run is missing without an explanation</td></tr>
<tr><td>6 Write</td><td>Full draft</td><td>Each claim points to evidence</td></tr>
<tr><td>7 Review and share</td><td>Preprint or submission</td><td>All coauthors approve</td></tr></tbody></table>`],
 ['an', R`Climbers set a turnaround time before leaving camp. At 2 p.m. they go down, even if the summit looks close. A <b>kill criterion</b> is your turnaround time.`],
 ['ex', 'Write a kill criterion', R`Your new method costs 30% more time per step. You have two weeks for the pilot.`, [
   R`What must be true for the idea to be useful? It must save more than 30% of the steps, or reach a lower final loss.`,
   R`If it needs $x$ of the baseline’s steps, the time ratio is $1.3x$. It wins on time only if $1.3x \lt 1$, so $x \lt 0.77$.`,
   R`Criterion: “If the pilot needs more than 77% of the baseline’s steps, with both tuned equally, I stop or change the question.”`,
   R`Write the date next to it. The rule only works if it was made before the result.`]],
 ['trap', R`Leaving writing until the end. Draft the results table with empty cells during stage 4. An empty table shows you which experiments are missing while there is still time to run them.`],
 ['ck', { k: 'num', q: R`A method costs 60% more time per step than the baseline. At most what percentage of the baseline’s steps may it use and still break even on wall time?`, a: 62.5, l: '%',
   hint: R`Solve $1.6x = 1$.`, sol: R`$x = 1/1.6 = 0.625$, so $62.5\%$.`,
   miss: [[40, R`Subtracting 60 from 100 is not right here. Time is steps multiplied by cost per step, so divide: $1/1.6$.`], [160, R`That is the cost per step. You need its reciprocal.`], [0.625, R`Right ratio. The question asks for a percentage, so multiply by 100.`]] }]
]},
{ id: 'l9', lv: 4, title: 'Strong inference: kill your own idea', goal: 'Design an experiment that separates rival explanations.', b: [
 ['p', R`A beginner looks for results that agree with the idea. An expert asks which <b>other</b> explanations would give the same result, then designs a test where the explanations disagree. This is called <b>strong inference</b>.`],
 ['rule', 'The procedure', R`1. List at least two explanations for the effect.<br>2. For each, write what it predicts in a new experiment.<br>3. Choose the experiment where the predictions differ the most.<br>4. Run it, drop what failed, and repeat.`],
 ['an', R`A detective who only gathers facts that fit the first suspect will convict somebody every time. A good one asks which fact would clear them.`],
 ['ex', 'Why did B win?', R`Optimizer B beat A at learning rate 0.01. Three explanations: (H1) B’s update direction is better. (H2) B simply takes larger steps. (H3) A was badly tuned.`, [
   R`All three predict “B wins at 0.01”. So the result you have cannot tell them apart.`,
   R`Test for H3: tune A over a wide range. If the gap disappears, H3 explains it.`,
   R`Test for H2: scale A’s updates so that they have the same size as B’s. If A catches up, step size explains it.`,
   R`If the gap survives both tests, H1 is still standing. It is not proven. It has survived two attempts to kill it.`,
   R`In the paper, these become your tuning table and one ablation row.`]],
 ['trap', R`Running ten experiments that every explanation predicts equally well. The number of experiments does not matter. What matters is how many explanations each one can remove.`],
 ['ck', { k: 'choice', q: R`Models trained on filtered data score higher on a benchmark. Explanations: (H1) filtering improves learning. (H2) the filter happened to keep text that contains the benchmark’s answers. Which experiment separates them best?`, o: [
   [R`Repeat the same comparison with more seeds.`, false, R`Both explanations predict the same win again. More seeds make you surer of the gap, not of its cause.`],
   [R`Remove benchmark text from both datasets and compare again.`, true, R`H1 predicts the gap stays. H2 predicts it shrinks or vanishes. The predictions differ.`],
   [R`Train a bigger model on the filtered data.`, false, R`A bigger model may score higher under both explanations, and there is no comparison.`]],
   hint: R`Look for the experiment where H1 and H2 predict different results.`, sol: R`Removing the overlap breaks H2’s mechanism and leaves H1’s mechanism alone, so the outcome tells you which one was at work.` }]
]}
  ],
  practice: [
    [1, R`Underline the claim and the evidence: “Pruning half the heads kept accuracy at 91.8% (from 92.0%) on SST-2, so most attention heads are useless.”`, R`Compare the size of the last clause with what was tested.`, R`<b>Evidence:</b> on SST-2, removing half the heads changed accuracy from 92.0% to 91.8%.<br><b>Claim:</b> “most attention heads are useless”.<br>The claim is far wider than the evidence. Supported version: “On SST-2, half of this model’s heads could be removed with a 0.2-point drop in accuracy.”`],
    [1, R`Turn “I am interested in small language models” into a question with a task, comparison, metric and budget.`, R`Pick one concrete choice for each part, even if it feels arbitrary.`, R`One good answer: “On grade-school maths problems (task), how does the accuracy (metric) of a 1B-parameter model fine-tuned on 5,000 worked solutions compare with the same model given 8 examples in its prompt (comparison), with one GPU-day of total compute for each approach (budget)?”<br>Check yours: could two people disagree about what to run? If so, narrow it again.`],
    [2, R`Rewrite this so it could fail: “Regularization can be beneficial for fine-tuning.”`, R`Name a method, a baseline, a number and a budget.`, R`“Averaged over five seeds, adding dropout of 0.1 lowers the validation loss of our fine-tuned model after 1,000 steps, compared with no dropout.” If the average loss does not fall, the statement is false.`],
    [2, R`Your method uses 90% of the baseline’s steps and each step takes 1.2 times as long. Is it a speedup in steps, in time, in both or in neither?`, R`Multiply the two ratios for time.`, R`Steps: $0.90 \lt 1$, so it is $1/0.9 = 1.11\times$ better in steps. Time: $0.90\cdot 1.2 = 1.08 \gt 1$, so it is 8% <b>slower</b> in wall time. It is a speedup in steps only, and the paper must say so.`],
    [2, R`For each, name the contribution type: (a) a proof that a method converges, (b) 3,000 new labelled questions with quality checks, (c) a careful failure to reproduce a famous result.`, R`Look at what remains after the paper.`, R`(a) Theory. (b) Dataset or benchmark. (c) Replication. For (c), the evidence must include a faithful setup, contact with the original authors if possible, and every deviation listed.`],
    [3, R`Write the outcome table for this question: “Does adding synthetic data to 1,000 real examples change test accuracy?” Include the case where nothing is detected.`, R`Use the interval of the accuracy difference, and decide a size that would matter.`, R`Let $d$ be accuracy with synthetic data minus accuracy without. Suppose 1 point is the smallest change worth having.<br>• Interval above 0: adding the data helped in this setting. If its lower end is above 1 point, the gain is also large enough to matter.<br>• Interval below 0: it hurt.<br>• Interval includes 0 but lies inside $\pm1$ point: any effect is too small to matter here.<br>• Interval includes 0 and is wider than that: not settled, more runs or test examples are needed.<br>The third and fourth rows are different conclusions. Many papers confuse them.`],
    [3, R`A pilot shows a 5% gain. Your colleague says “let’s write it up”. List the three cheapest checks to do first.`, R`Think of the most common reasons why a gain is not real.`, R`1. <b>Seeds:</b> repeat both methods with several new paired seeds. Does the gain survive?<br>2. <b>Baseline tuning:</b> give the baseline the same number of tuning trials.<br>3. <b>Leakage:</b> check that no test example influenced tuning or appears in training data.<br>Each costs little and each regularly removes apparent gains.`],
    [4, R`Two explanations for a result: (H1) longer prompts help because they add information. (H2) longer prompts help because models score better with any extra tokens. Design one experiment with at least three conditions that separates them, and write each prediction.`, R`Create a condition that is long but contains no information.`, R`Conditions: (A) short prompt, (B) long prompt with useful information, (C) prompt of the same length as B filled with irrelevant text.<br>H1 predicts $B \gt A$ and $C \approx A$ (or lower).<br>H2 predicts $B \gt A$ and $C \approx B$.<br>The decisive comparison is C. Match B and C in token count, use the same questions in all three conditions, and pair the results by question. If C lands in the middle, both mechanisms may contribute, and the sizes of $C-A$ and $B-C$ estimate each part.`],
    [4, R`Prove by example that “every experiment agreed with my hypothesis” can be worthless. Then state the condition that makes agreement informative.`, R`Think about experiments whose result was never in doubt.`, R`Hypothesis: “My coin lands heads because I am skilled.” Test: toss until heads appears, then report the heads. The result agrees every time, yet a person without skill would produce exactly the same record.<br>Agreement is informative only when the result was <b>less likely if the hypothesis were false</b>. With probabilities, the support is measured by the ratio $\dfrac{P(\text{result}\mid H)}{P(\text{result}\mid \text{not } H)}$. If the ratio is 1, the experiment taught nothing, however many times you repeat it.`],
    [4, R`Take the pilot question and write a one-page plan: question, outcome table, budget, kill criterion, and what a real contribution would require beyond it.`, R`Use one line per item. Chapter 3 will help you refine it.`, R`<b>Question:</b> on the two-number product task, how do AdamW and the Muon hybrid compare in mean test MSE after 80 updates?<br><b>Design:</b> 64/32/32 split, two learning rates each chosen on validation, then new paired seeds.<br><b>Outcomes:</b> interval above, below or including zero, as in Lesson 5.<br><b>Budget:</b> 8 tuning runs and 2 runs per final seed.<br><b>Kill criterion:</b> if the interval at 30 seeds lies inside $\pm0.03$, stop studying this task, because no difference that matters remains.<br><b>Beyond the pilot:</b> several data draws, several tasks, wall-time budgets, and a comparison with the closest published studies. Without those it stays a practice project.<br>Grade yourself: could a stranger run it without asking you a question?`]
  ]
});
}
