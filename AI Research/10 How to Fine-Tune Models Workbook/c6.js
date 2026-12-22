{
COURSE.push({
  id: 'c6', num: '6', title: 'Training and its settings', blurb: 'Run the loop correctly, choose the learning rate with evidence, and debug a run that goes wrong.',
  lessons: [
{ id: 'l1', lv: 1, title: 'The training loop', goal: 'Name the five steps that repeat in every run.', b: [
 ['p', R`Training is a short loop that repeats thousands of times. Each round changes the trainable numbers a little.`],
 ['rule', 'Five steps', R`<pre class="code"><code>for batch in loader:
    # 1 predict and compare
    loss = model(**batch).loss
    # 2 compute gradients
    loss.backward()
    # 3 limit extreme gradients
    clip_grad_norm_(params, 1.0)
    # 4 change the parameters, set the next rate
    optimizer.step()
    scheduler.step()
    # 5 clear the gradients
    optimizer.zero_grad()</code></pre>`],
 ['an', R`Archery: shoot, look how far off you were, decide on a correction, adjust your aim, forget the old arrow and shoot again.`],
 ['ex', 'What happens if one step is missing', R`Go through the loop.`, [
   R`Without <code>zero_grad</code>: old gradients are added to new ones. The steps become larger and point in outdated directions.`,
   R`Without <code>step</code>: gradients are computed, but nothing changes. The loss stays flat.`,
   R`Without <code>scheduler.step</code>: the learning rate stays at its first value. With warmup that can be exactly 0.`,
   R`Evaluation runs between these rounds, with <code>model.eval()</code> and without gradients. Then switch back to <code>model.train()</code>.`]],
 ['trap', R`Believing that a loop without an error message is a correct loop. All three mistakes above run without any error.`],
 ['ck', { k: 'choice', q: R`The loss stays exactly the same for 200 steps. What do you check first?`, o: [
   [R`Whether you need a larger model`, false, R`An exactly constant loss points to a technical mistake.`],
   [R`Whether any trainable parameter changes between two steps`, true, R`Print one value before and after. Also check the learning rate and that gradients are not None.`],
   [R`Whether the data are too difficult`, false, R`Even then the loss would move a little.`]],
   hint: R`“Exactly” is the key word.`, sol: R`Check: number of trainable parameters, gradients, learning rate, and that the optimizer holds these parameters.` }]
]},
{ id: 'l2', lv: 2, title: 'Batch, step, epoch', goal: 'Convert between examples, optimizer steps and epochs.', b: [
 ['p', R`A <b>batch</b> is the group of examples whose gradients are averaged for one change. One <b>step</b> is one change of the parameters. One <b>epoch</b> is one pass through all training examples.`],
 ['rule', 'Conversion', R`$$\text{effective batch} = \text{microbatch}\times\text{accumulation}\times\text{number of GPUs}$$$$\text{steps per epoch} = \left\lceil\frac{\text{examples}}{\text{effective batch}}\right\rceil$$$\lceil\ \rceil$ means: round up.`],
 ['ex', 'A typical run', R`10,000 examples, 4 per GPU, 8 accumulation rounds, 1 GPU, 3 epochs.`, [
   R`Effective batch: $4\cdot8\cdot1 = 32$.`,
   R`Steps per epoch: $10{,}000/32 = 312.5$, so $313$.`,
   R`Three epochs: $939$ steps.`,
   R`With 2 GPUs it would be a batch of 64 and only 157 steps per epoch. The same number of epochs then means <b>half</b> as many changes.`]],
 ['p', R`A larger batch gives a less noisy gradient, but fewer changes per epoch. The noise falls only with the square root: four times the batch halves the noise. Very large batches are especially unhelpful for LoRA.`],
 ['an', R`Asking 4 or 64 people for the way. 64 opinions are more reliable, but in the same time you make fewer decisions.`],
 ['trap', R`Comparing two runs by “epochs” when their batch sizes differ. Always report steps, effective batch and scored tokens.`],
 ['ck', { k: 'num', q: R`6,000 examples, microbatch 2, accumulation 8, 2 GPUs. How many optimizer steps does one epoch have?`, a: 188,
   hint: R`Effective batch: $2\cdot8\cdot2$.`, sol: R`$6000/32 = 187.5$, rounded up $188$.`, miss: [[375, R`You forgot the second GPU.`], [3000, R`You did not include accumulation and GPUs.`]] }]
]},
{ id: 'l3', lv: 2, title: 'Gradient accumulation', goal: 'Imitate a large batch with little memory.', b: [
 ['p', R`If a batch of 32 does not fit into memory, process 8 small <b>microbatches</b> of 4 one after another. The gradients add up. Only then comes one optimizer step.`],
 ['rule', 'The pattern', R`<pre class="code"><code>targets = sum((b["labels"][:, 1:] != -100).sum()
              for b in microbatches)
for b in microbatches:
    # a sum, not a mean
    loss_sum = summed_cross_entropy(model, b)
    # the same denominator for all
    (loss_sum / targets).backward()
clip()
optimizer.step()
scheduler.step()
optimizer.zero_grad()</code></pre>One <code>step</code> per group, not one per microbatch.`],
 ['viz', 'accum', 'Set both microbatches to the same number of targets. Then make one much smaller and watch the weight of a single target.'],
 ['ex', 'Why the denominator matters', R`Microbatch 1 has 10 targets with mean loss 2. Microbatch 2 has 90 targets with mean loss 1.`, [
   R`Correct: $(10\cdot2+90\cdot1)/100 = 1.1$.`,
   R`Mean of the two means: $(2+1)/2 = 1.5$.`,
   R`In the wrong version each target in the small microbatch weighs $\frac{1}{2\cdot10} = 0.05$, each in the large one $\frac{1}{2\cdot90} = 0.0056$.`,
   R`That is 9 times as much weight for short answers. The training goal has changed without anyone deciding it.`]],
 ['an', R`Average grade of a school: you may not average the class averages if one class has 10 pupils and another has 90.`],
 ['trap', R`Assuming that your library has always done this correctly. In 2024 exactly this mistake was found and corrected in widely used training libraries. Use a current version and test it (last lesson of this chapter).`],
 ['ck', { k: 'num', q: R`Microbatch 1: 20 targets, mean loss 3. Microbatch 2: 60 targets, mean loss 1. What is the correct loss of the group?`, a: 1.5,
   hint: R`Add the sums, then divide by all targets.`, sol: R`$(60+60)/80 = 1.5$.`, miss: [[2, R`That is the mean of the means.`]] }]
]},
{ id: 'l4', lv: 3, title: 'When averaging means is allowed', goal: 'Prove when both rules agree and what the difference does.', b: [
 ['p', R`Microbatch $k$ has $n_k$ targets and mean loss $\bar L_k$. There are $K$ microbatches and $n = \sum n_k$ targets.`],
 ['rule', 'Compare the two', R`Correct: $L = \sum_k\dfrac{n_k}{n}\bar L_k$. &nbsp; Mean of means: $\tilde L = \sum_k\dfrac1K\bar L_k$.<br>They agree for <b>all</b> possible losses exactly when $\dfrac{n_k}{n} = \dfrac1K$, that is, when all $n_k$ are equal.`],
 ['ex', 'One target and three targets', R`Microbatch sizes $1$ and $3$.`, [
   R`Correct weight of each target: $\frac14$.`,
   R`Mean of means: the single one gets $\frac12$, each of the three $\frac12\cdot\frac13 = \frac16$.`,
   R`So the single one counts twice as much as it should, the others only two thirds.`,
   R`In a small test with random numbers, the largest entry of the gradient differed by $0.155$. Swapping the order of the microbatches does not help. Only the denominator does.`]],
 ['p', R`And if every microbatch has the same number of <b>examples</b>? That is not enough. What counts is the number of <b>scored targets</b>. Two rows can both have length 512 and contain 5 or 300 answer tokens.`],
 ['an', R`Two buses are equally long. That does not tell you how many passengers are inside.`],
 ['trap', R`Using fixed-length rows and believing the problem is solved. Count labels that are not $-100$, not places.`],
 ['ck', { k: 'choice', q: R`Every microbatch has exactly 4 rows with 1,024 tokens and answer-only loss. Is the mean of means correct?`, o: [
   [R`Yes, all microbatches have equal size`, false, R`Equal places do not mean equal numbers of answers.`],
   [R`Only if every microbatch has the same number of scored tokens`, true, R`This is exactly the condition $n_k = n/K$.`],
   [R`Never`, false, R`With equal target counts it is exactly correct.`]],
   hint: R`What is $n_k$?`, sol: R`$n_k$ counts scored targets. Equal $n_k$ make both rules identical.` }]
]},
{ id: 'l5', lv: 2, title: 'The learning rate', goal: 'Find a good learning rate with a small systematic search.', b: [
 ['p', R`The <b>learning rate</b> is the most important setting. Too small: the run ends before the model has learned. Too large: the loss jumps, explodes or damages old abilities.`],
 ['rule', 'Sensible ranges with AdamW', R`<table class="t"><thead><tr><th>Method</th><th>Try around</th></tr></thead><tbody>
<tr><td>Full fine-tuning</td><td>$1\text{e-}5$ to $5\text{e-}5$</td></tr>
<tr><td>LoRA / QLoRA</td><td>$1\text{e-}4$ to $3\text{e-}4$</td></tr>
<tr><td>DPO with LoRA</td><td>$1\text{e-}6$ to $5\text{e-}5$</td></tr></tbody></table>These are starting points. Search in <b>factors</b> (1, 3, 10), not in equal steps.`],
 ['ex', 'Read a search', R`LoRA, 300 steps, validation loss: $3\text{e-}5 \to 0.92$, $1\text{e-}4 \to 0.71$, $3\text{e-}4 \to 0.68$, $1\text{e-}3 \to 1.40$.`, [
   R`$3\text{e-}5$ is too slow for this short run.`,
   R`$1\text{e-}3$ is unstable.`,
   R`The best is $3\text{e-}4$, close to the unstable region. $1\text{e-}4$ is only a little worse.`,
   R`Test $2\text{e-}4$, and repeat the best two with a second seed. A best value at the <b>edge</b> of the search means you must search further.`]],
 ['an', R`Turning the shower tap. Too little, and you wait forever. Too much, and you jump out. The good range is small, and close to it lies pain.`],
 ['trap', R`Copying the learning rate from full fine-tuning for LoRA. The adapter then learns too slowly, and you wrongly conclude that LoRA is worse.`],
 ['ck', { k: 'choice', q: R`You tested $1\text{e-}5$, $3\text{e-}5$ and $1\text{e-}4$. The best was $1\text{e-}4$. What next?`, o: [
   [R`Use $1\text{e-}4$, it won`, false, R`It lies at the edge. The best may be beyond it.`],
   [R`Also test $3\text{e-}4$`, true, R`Continue until the best value has worse neighbours on both sides.`],
   [R`Test $5\text{e-}6$`, false, R`That is the wrong direction.`]],
   hint: R`Where in the tested range is the best one?`, sol: R`A minimum counts as found only if it is enclosed on both sides.` }]
]},
{ id: 'l6', lv: 2, title: 'Warmup and decay', goal: 'Compute the learning rate at any step of a schedule.', b: [
 ['p', R`The learning rate usually does not stay constant. It rises at the start (<b>warmup</b>) and falls towards the end (<b>decay</b>).`],
 ['rule', 'Linear warmup, cosine decay', R`With peak $\eta$, warmup $w$ and total steps $T$:<br>$$\eta_s = \begin{cases}\eta\,\dfrac sw & s \lt w\\[2mm] \dfrac\eta2\left(1+\cos\left(\pi\dfrac{s-w}{T-w}\right)\right) & s \ge w\end{cases}$$`],
 ['viz', 'schedule', 'Look at steps 50, 325, 550 and 775. Then set the warmup to 0.'],
 ['ex', 'Three points', R`$\eta = 2\text{e-}4$, $w = 100$, $T = 1000$.`, [
   R`Step 50: half of the warmup, so $1\text{e-}4$.`,
   R`Step 550: $\frac{550-100}{900} = \frac12$, $\cos(\pi/2) = 0$, so $\frac{\eta}{2} = 1\text{e-}4$.`,
   R`Step 775: progress $0.75$, $\cos(0.75\pi) = -0.707$, so $\frac\eta2\cdot0.293 = 2.93\text{e-}5$.`,
   R`Step 1000: $\cos\pi = -1$, so $0$.`]],
 ['p', R`Why warmup? Adam’s averages are based on very few gradients at the start and are unreliable. Why decay? Near the goal small steps settle, while large steps keep jumping around it. For short runs, 3–10% warmup is common.`],
 ['an', R`Driving into a car park: start gently, drive normally, and roll slowly into the space.`],
 ['trap', R`Giving the scheduler the number of <b>microbatches</b> instead of optimizer steps. With accumulation 8 the run then ends when only one eighth of the schedule is done, and the decay never happens.`],
 ['ck', { k: 'num', q: R`Peak $4\text{e-}4$, warmup 50, total 450 steps, cosine decay. What is the learning rate at step 250, in units of $10^{-4}$?`, a: 2,
   hint: R`Progress: $(250-50)/400$.`, sol: R`Progress $0.5$, $\cos(\pi/2) = 0$, so half of the peak: $2\text{e-}4$.`, miss: [[4, R`That is the peak at step 50.`]] }]
]},
{ id: 'l7', lv: 3, title: 'AdamW and weight decay', goal: 'Follow one AdamW step and understand its settings.', b: [
 ['p', R`<b>AdamW</b> keeps two running averages for each parameter: of the gradient ($m$) and of the squared gradient ($v$). It divides one by the root of the other. So the step size hardly depends on how large the gradients are.`],
 ['rule', 'One step', R`$$m = \beta_1m+(1-\beta_1)g,\quad v = \beta_2v+(1-\beta_2)g^2$$$$\hat m = \frac{m}{1-\beta_1^t},\quad \hat v = \frac{v}{1-\beta_2^t}$$$$w \leftarrow w-\eta\lambda w-\eta\frac{\hat m}{\sqrt{\hat v}+\epsilon}$$Usual: $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$. $\lambda$ is the <b>weight decay</b>.`],
 ['ex', 'First step by hand', R`$w = 2$, $g = 0.5$, $\eta = 0.1$, $\lambda = 0.1$.`, [
   R`$m = 0.05$, $v = 0.00025$.`,
   R`Corrected: $\hat m = 0.05/0.1 = 0.5$, $\hat v = 0.00025/0.001 = 0.25$.`,
   R`Adam part: $0.1\cdot0.5/0.5 = 0.1$. In the first step this is always about $\eta$, whatever the size of $g$.`,
   R`Decay part: $0.1\cdot0.1\cdot2 = 0.02$. New: $w = 2-0.02-0.1 = 1.88$.`]],
 ['p', R`Weight decay pulls weights towards zero. In full fine-tuning this means: <b>away</b> from the pretrained model. With LoRA it pulls $A$ and $B$ towards zero, and so towards the original model. Its effect in short runs is small. With $\eta = 2\text{e-}4$, $\lambda = 0.01$ and 1,000 steps, a weight shrinks by only $0.2\%$.`],
 ['an', R`A backpacker who adjusts the length of each step to the ground, and puts one unnecessary thing out of the backpack every day.`],
 ['trap', R`Tuning weight decay for days. Learning rate, data and number of steps matter much more in fine-tuning.`],
 ['ck', { k: 'num', q: R`Same setup, but the gradient is $g = 5$ and $\lambda = 0$. What is $w$ after the first step?`, a: 1.9,
   hint: R`In the first step $\hat m/\sqrt{\hat v} = g/|g|$.`, sol: R`The ratio is $1$, so the step is $\eta = 0.1$ and $w = 1.9$. The ten times larger gradient changes nothing.`,
   miss: [[1.5, R`That is plain gradient descent: $2-0.1\cdot5$.`], [1.88, R`There is no weight decay here.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Gradient clipping', goal: 'Shorten a gradient without changing its direction.', b: [
 ['p', R`Sometimes a strange batch produces a huge gradient. <b>Clipping</b> limits its length and keeps its direction.`],
 ['rule', 'Clip by norm', R`$$g \leftarrow g\cdot\min\left(1,\frac{c}{\|g\|}\right), \qquad \|g\| = \sqrt{\textstyle\sum g_i^2}$$$\|g\|$ is computed over <b>all</b> trainable parameters together. $c = 1$ is a common limit.`],
 ['ex', 'Shorten', R`$g = (3, 4)$, $c = 1$.`, [
   R`Length: $\sqrt{9+16} = 5$.`,
   R`Factor: $1/5 = 0.2$.`,
   R`New: $(0.6, 0.8)$ with length $1$ ✓`,
   R`The ratio $3:4$ stays the same, so the direction is unchanged.`]],
 ['p', R`Log the norm <b>before</b> clipping. If nearly every step is clipped, the limit is effectively another learning rate. If the norm suddenly jumps, look at exactly that batch.`],
 ['an', R`A speed limiter in a car. It does not decide where you go, only how fast.`],
 ['trap', R`Clipping each parameter value on its own. This changes the direction. And clipping before the gradients of all microbatches have been added gives a different result.`],
 ['ck', { k: 'vec', q: R`Clip $g = (6, 8)$ to length 2.`, a: [1.2, 1.6], l: ['Entry 1', 'Entry 2'],
   hint: R`Length 10, factor $0.2$.`, sol: R`$0.2\cdot(6,8) = (1.2, 1.6)$.`, miss: [[[0.6, 0.8], R`That is length 1.`], [[2, 2], R`You limited each value separately. That changes the direction.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Mixed precision in the right order', goal: 'Put scaling, clipping and stepping in the correct order.', b: [
 ['p', R`<b>Mixed precision</b> calculates in 16 bits and keeps the trained numbers in 32 bits. With fp16, very small gradients can become exactly 0. So the loss is multiplied by a large number before the backward pass and the gradients are divided by it later. This is <b>loss scaling</b>.`],
 ['rule', 'Order with fp16', R`<pre class="code"><code>scaler.scale(loss).backward()    # all microbatches
scaler.unscale_(optimizer)       # back to true size
clip_grad_norm_(params, 1.0)     # limit is now correct
scaler.step(optimizer)           # skipped if inf or nan
scaler.update()
optimizer.zero_grad()</code></pre>With <b>bf16</b> you normally need no scaler, because its range is as large as that of fp32. If your card supports it, use bf16.`],
 ['ex', 'What happens in the wrong order', R`True gradient length $0.5$, scale $1024$, limit $1$.`, [
   R`The scaled length is $512$.`,
   R`Clipping now reduces it to $1$.`,
   R`Dividing by $1024$ afterwards gives $0.00098$.`,
   R`Correct would be $0.5$, with no clipping at all. The step is now 512 times too small. With Adam this is partly hidden, which makes the mistake harder to notice.`]],
 ['an', R`Weigh the parcel after taking it out of the crate. If you apply the weight limit to parcel plus crate, you throw out the contents.`],
 ['trap', R`Ignoring a learning rate scheduler that steps although the optimizer step was skipped (inf or nan). A few skipped steps at the start are normal with fp16. Many are a warning.`],
 ['ck', { k: 'choice', q: R`Which order is right with fp16 and gradient accumulation?`, o: [
   [R`backward (all microbatches) → unscale → clip → step → update`, true, R`Clipping sees the complete gradient in its true size.`],
   [R`backward → clip → unscale → step`, false, R`The limit is applied to scaled gradients.`],
   [R`unscale after every microbatch`, false, R`Unscaling may happen only once per optimizer step, after all have been added.`]],
   hint: R`When does the gradient have its true size and all its parts?`, sol: R`First everything complete, then back to true size, then clip, then step.` }]
]},
{ id: 'l10', lv: 2, title: 'Reading the curves', goal: 'Recognise overfitting and pick the right checkpoint.', b: [
 ['p', R`Record <b>training loss</b> and <b>validation loss</b> regularly. The gap between them shows whether the model learns the task or memorizes the examples (<b>overfitting</b>).`],
 ['ex', 'Which checkpoint', R`Steps 100 to 600. Training: 1.20, 0.90, 0.70, 0.50, 0.35, 0.25. Validation: 1.25, 1.00, 0.88, 0.85, 0.90, 1.02.`, [
   R`Training falls all the time. It cannot tell you when to stop.`,
   R`Validation is lowest at step 400 ($0.85$).`,
   R`After that it rises: the model memorizes.`,
   R`Keep step 400. Then compare 300, 400 and 500 with the <b>real</b> measurement (correct routes), because the loss is only a substitute.`]],
 ['rule', 'Typical pictures', R`Both fall slowly → too few steps or learning rate too small.<br>Training falls, validation rises → overfitting: fewer steps, more or more varied data, smaller rank, dropout.<br>Training falls in <b>stairs</b> at each epoch → the model recognises rows it has seen.<br>Both jump → learning rate too high or broken batches.<br>Validation is suspiciously low from the start → leakage.`],
 ['an', R`A pupil learns the practice sheet by heart. On the practice sheet they get better and better, on new problems from some point worse.`],
 ['trap', R`Choosing the checkpoint on the test set. Then the test set is a second validation set, and the final number is too good.`],
 ['ck', { k: 'choice', q: R`Validation loss rises from step 400 on, but the share of correct routes on the validation set improves until step 500. Which checkpoint?`, o: [
   [R`400, because the loss decides`, false, R`The loss can rise because a few wrong answers become very overconfident.`],
   [R`500, if correct routes are the agreed goal, and check the difference for noise`, true, R`Select by the measurement you decided on before. Then confirm once on the test set.`],
   [R`600, because training was longest`, false, R`Both signs speak against it.`]],
   hint: R`What does your product need?`, sol: R`Loss and accuracy can disagree. Set the selection rule before training. If you need probabilities, the rising loss is a warning about calibration.` }]
]},
{ id: 'l11', lv: 3, title: 'Search with a budget', goal: 'Plan a small search that finds what matters.', b: [
 ['p', R`Settings that are not learned but chosen are called <b>hyperparameters</b>. There are many, and each combination costs a run. So search in an order of importance.`],
 ['rule', 'Order of the search', R`1. Data and labels correct (gate from Chapter 5).<br>2. Learning rate, 3–4 values by factors of about 3.<br>3. Number of steps (from the curve of the same run, it costs nothing extra).<br>4. Rank and target modules.<br>5. Only then: warmup, dropout, weight decay.<br>Give the baseline the same search budget. Repeat the best two settings with several seeds.`],
 ['ex', 'Count the cost', R`3 learning rates × 2 ranks × 2 data variants × 2 seeds, 45 minutes each.`, [
   R`$3\cdot2\cdot2\cdot2 = 24$ runs.`,
   R`$24\cdot0.75 = 18$ hours.`,
   R`Cheaper: first 3 learning rates with one seed (2.25 h). Then the other choices at the best rate (3 more runs, 2.25 h). Then the best two with 2 more seeds (4 runs, 3 h).`,
   R`Together $7.5$ hours. The price: you may miss an interaction, for example that a larger rank would need another learning rate. Say so in the report.`]],
 ['p', R`With many settings, <b>random search</b> is better than a full grid: each run tests a new value of the important setting instead of repeating the same three.`],
 ['an', R`Looking for your key: first the pockets, then the table, then the car. Not one centimetre of the whole house after another.`],
 ['trap', R`Reporting the best of 24 validation results as “our result”. The best of many is partly luck. The test set, used once, shows the honest value.`],
 ['ck', { k: 'num', q: R`4 learning rates, 3 ranks, 3 seeds, 30 minutes each. How many hours does the full grid take?`, a: 18, l: 'hours',
   hint: R`Number of runs times half an hour.`, sol: R`$4\cdot3\cdot3 = 36$ runs, $18$ hours.`, miss: [[36, R`That is the number of runs.`], [6, R`You forgot the seeds.`]] }]
]},
{ id: 'l12', lv: 2, title: 'When a run goes wrong', goal: 'Find the cause of a failed run in a fixed order.', b: [
 ['p', R`Do not change five things at once. Go from the cheapest test to the most expensive.`],
 ['rule', 'The most useful test', R`<b>Memorize 8 examples.</b> Take 8 rows, switch off dropout, train for 100–200 steps. The loss must fall close to 0, and the model must <b>generate</b> the 8 answers exactly. If it cannot, there is a mistake in data, labels, template or trainable parameters. More data and longer training will not help.`],
 ['rule', 'Symptoms and causes', R`<table class="t"><thead><tr><th>Symptom</th><th>Look here</th></tr></thead><tbody>
<tr><td>Loss is nan</td><td>rows with 0 targets, learning rate, fp16 overflow</td></tr>
<tr><td>Loss does not move</td><td>nothing trainable, learning rate 0, A and B both zero</td></tr>
<tr><td>Loss good, answers empty</td><td>double shift, wrong template in serving</td></tr>
<tr><td>Answers never end</td><td>EOS missing or masked</td></tr>
<tr><td>Loss low from the start</td><td>graded prompt or padding, leakage</td></tr>
<tr><td>Repeats phrases</td><td>too many epochs, duplicates</td></tr>
<tr><td>Fine-tuned = base</td><td>adapter not loaded, wrong path, scale 0</td></tr>
<tr><td>Out of memory after hours</td><td>longest rows, results kept in a list during evaluation</td></tr></tbody></table>`],
 ['ex', 'Work through one case', R`Loss falls from 2.1 to 0.2. The model answers every message with an empty line.`, [
   R`Test with 8 rows: loss close to 0, but generation is empty. So the data amount is not the cause.`,
   R`Decode the labels: they look right.`,
   R`Compare the scored pairs: after <code>&lt;assistant&gt;</code> the target is <code>&lt;eos&gt;</code>. Double shift found.`,
   R`Remove your own shift. Test again with 8 rows: all 8 answers are correct ✓ Only now start the long run.`]],
 ['an', R`If a lamp does not light up, first check the switch and the bulb, not the power station.`],
 ['trap', R`Answering every problem with “more epochs”. A wrong label is learned even better after more epochs.`],
 ['ck', { k: 'choice', q: R`The 8-example test fails: the loss stays at 1.5. What do you do <b>not</b> do?`, o: [
   [R`Check whether trainable parameters change`, false, R`That is a sensible next step.`],
   [R`Collect 10,000 more examples`, true, R`If 8 rows cannot be learned, more rows will not help.`],
   [R`Decode the labels`, false, R`That is a sensible next step too.`]],
   hint: R`What does the test rule out?`, sol: R`The mistake is technical. More data only makes it more expensive.` }]
]},
{ id: 'l13', lv: 4, title: 'More than one GPU', goal: 'Know what each way of sharing work puts where.', b: [
 ['p', R`Several GPUs help in two ways: more speed, or room for a model that does not fit on one.`],
 ['rule', 'Four ways', R`<table class="t"><thead><tr><th>Method</th><th>Idea</th><th>Use when</th></tr></thead><tbody>
<tr><td>Data parallel (DDP)</td><td>each GPU has the whole model and other data; gradients are averaged</td><td>the model fits on one GPU</td></tr>
<tr><td>FSDP / ZeRO</td><td>weights, gradients and optimizer state are split across GPUs and fetched when needed</td><td>the model does not fit</td></tr>
<tr><td>Tensor parallel</td><td>each matrix is split across GPUs</td><td>very large models, fast connections</td></tr>
<tr><td>Pipeline parallel</td><td>layers are split; batches run through like on an assembly line</td><td>many machines</td></tr></tbody></table>`],
 ['ex', 'Memory per GPU', R`Full fine-tuning of 7B: 84 GB of weights, gradients and state (Chapter 2). 4 GPUs with 48 GB each.`, [
   R`DDP: each GPU holds everything, 84 GB. It does not fit.`,
   R`FSDP: $84/4 = 21$ GB per GPU, plus activations and buffers. It fits.`,
   R`Total memory is $192$ GB in both cases. What differs is how it is used.`,
   R`QLoRA for 7B would fit on one of these GPUs. Then DDP simply gives about four times as many examples per second.`]],
 ['p', R`The average over GPUs has the same trap as accumulation: if the GPUs have different numbers of scored targets, the mean of means is wrong. Add up the target counts across all GPUs first.`],
 ['an', R`DDP: four cooks each cook the whole menu for other guests. FSDP: four cooks share one kitchen and pass the pots around. Tensor parallel: four cooks cut the same onion.`],
 ['trap', R`Adding GPUs and leaving the learning rate, steps and schedule unchanged. The effective batch has grown, and the run is no longer the same experiment.`],
 ['ck', { k: 'choice', q: R`Your LoRA model uses 20 GB on a 24 GB card. You get three more identical cards. What is the simplest choice?`, o: [
   [R`Tensor parallel`, false, R`Unnecessary, because the model already fits.`],
   [R`Data parallel`, true, R`Each card processes its own batches. Little communication, because only adapter gradients are exchanged.`],
   [R`Pipeline parallel`, false, R`It is meant for models that do not fit.`]],
   hint: R`Does the model fit on one card?`, sol: R`If it fits, share the data. Then adjust the effective batch and the number of steps.` }]
]},
{ id: 'l14', lv: 4, title: 'A complete recipe, and how to test it', goal: 'Read a full training script and prove that its step is correct.', b: [
 ['p', R`This is a compact QLoRA script with the TRL and PEFT libraries. The names of the options were checked against their documentation in December 2026. The script was not run for this workbook, so test it with 8 examples first.`],
 ['rule', 'Script', R`<pre class="code"><code>import torch
from datasets import load_dataset
from peft import LoraConfig
from transformers import BitsAndBytesConfig
from trl import SFTConfig, SFTTrainer

files = {"train": "train.jsonl", "val": "val.jsonl"}
data = load_dataset("json", data_files=files)

args = SFTConfig(
    output_dir="router",
    learning_rate=2e-4,
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=8,
    warmup_steps=0.05,       # below 1: share of steps
    lr_scheduler_type="cosine",
    max_length=1024,
    eval_strategy="steps",
    eval_steps=50,
    logging_steps=10,
    seed=0)

lora = LoraConfig(r=16, lora_alpha=32,
                  target_modules="all-linear")

four_bit = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,
    bnb_4bit_compute_dtype=torch.bfloat16)

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",
    args=args,
    train_dataset=data["train"],
    eval_dataset=data["val"],
    peft_config=lora,
    quantization_config=four_bit)
trainer.train()
trainer.save_model("router")</code></pre>With files in <code>prompt</code>/<code>completion</code> form, only the completion is graded.`],
 ['ex', 'Is one accumulated step the same as one big step', R`A test that you can run with any small model, without dropout and in fp32.`, [
   R`Take 8 rows with <b>different</b> answer lengths. Copy the model twice with the same weights.`,
   R`Copy 1: all 8 at once, one backward pass. Copy 2: 4 microbatches of 2.`,
   R`Compare all gradients: the largest difference should be around $10^{-6}$ relative to their size.`,
   R`With the mean-of-means mistake you find differences like $0.155$. Rows with equal answer lengths would <b>hide</b> the mistake.`]],
 ['p', R`Save with each run: the script, the configuration, versions of all libraries, the exact revision of the base model, hashes of the data files, the seed, all curves, and the result per category. Without them you cannot repeat the run in three months.`],
 ['an', R`A recipe is worth little if you cannot say which oven you used and how long you really baked.`],
 ['trap', R`Copying a script from the internet with an old library version. Option names change. A misspelled option usually gives an error, but a changed <b>default</b> does not. Two examples from the current documentation: <code>bnb_4bit_quant_type</code> is <code>fp4</code> unless you set <code>nf4</code>, and <code>quantization_config</code> is ignored if you pass an already loaded model.`],
 ['ck', { k: 'choice', q: R`Why must the test rows have different answer lengths?`, o: [
   [R`So that the test runs faster`, false, R`The speed plays no role.`],
   [R`Because with equal target counts the wrong and the right rule give the same result`, true, R`The test would pass although the code is wrong.`],
   [R`Because padding is forbidden`, false, R`Padding is allowed and should even be part of the test.`]],
   hint: R`Think of the condition from Lesson 4.`, sol: R`A test must be able to fail. Equal $n_k$ make the mistake invisible.` }]
]}
  ],
  practice: [
    [1, R`Put in the right order: optimizer step, clear gradients, compute loss, clip, backward.`, R`Think of the archer.`, R`Compute loss → backward → clip → optimizer step → clear gradients.`],
    [1, R`2,400 examples, microbatch 8, accumulation 4, one GPU. How many steps for 2 epochs?`, R`Effective batch 32.`, R`$2400/32 = 75$ steps per epoch, $150$ in total.`],
    [2, R`Compute the learning rate at steps 10, 40 and 140 for peak $1\text{e-}4$, warmup 40, total 240.`, R`Warmup linear, then cosine over 200 steps.`, R`Step 10: $2.5\text{e-}5$. Step 40: $1\text{e-}4$. Step 140: progress $100/200 = 0.5$, so $5\text{e-}5$.`],
    [2, R`Gradient $g = (1, 2, 2)$, limit $c = 1.5$. Compute the clipped gradient. What happens with $c = 4$?`, R`Length: $\sqrt{1+4+4}$.`, R`Length $3$, factor $0.5$, result $(0.5, 1, 1)$. With $c = 4$ the factor is $\min(1,4/3) = 1$, so nothing changes.`],
    [2, R`A run shows training loss 0.05 and validation loss 1.9 after 10 epochs with 300 examples. Diagnose and suggest three changes in a sensible order.`, R`Gap between the two.`, R`Strong overfitting: the examples are memorized. (1) Use the checkpoint with the best validation value, probably after 1–3 epochs. (2) Collect more varied examples. (3) Lower the capacity (rank) or add dropout. Also check whether training and validation data come from the same distribution at all.`],
    [3, R`Show that the noise of the gradient estimate falls with $1/\sqrt B$ for batch size $B$. What does this mean for four times the batch at the same number of examples?`, R`Variance of a mean of independent values.`, R`The gradient is the mean of $B$ independent example gradients with variance $\sigma^2$. The variance of the mean is $\sigma^2/B$, so the standard deviation is $\sigma/\sqrt B$. ∎<br>With $4B$ the noise is halved, but the number of steps falls to a quarter. Whether this is good depends on what limits progress: noise (large batch helps) or number of steps (it hurts). Then you often raise the learning rate as well, within the stable range.`],
    [3, R`Show that Adam’s first step has size $\eta$ (for $\epsilon \to 0$, $\lambda = 0$), whatever the gradient. What follows for a loss that is multiplied by 10?`, R`Insert $t = 1$ into the corrections.`, R`$\hat m = \frac{(1-\beta_1)g}{1-\beta_1} = g$, $\hat v = \frac{(1-\beta_2)g^2}{1-\beta_2} = g^2$. So $\frac{\hat m}{\sqrt{\hat v}} = \frac{g}{|g|} = \pm1$ and the step is $\eta$.<br>If the loss is always multiplied by a constant, $m$ and $\sqrt v$ grow by the same factor. The Adam step stays the same, apart from $\epsilon$. Clipping, however, does react, because the gradient norm is ten times larger.`],
    [3, R`You train with 2 GPUs. GPU 1 has 50 targets with mean loss 2, GPU 2 has 150 with mean loss 1. DDP averages the gradients of the two means. What loss is really minimised, and how do you fix it?`, R`Mean of means again.`, R`Effectively $(2+1)/2 = 1.5$ instead of the correct $(100+150)/200 = 1.25$. Targets on GPU 1 weigh $\frac{1}{100}$ each, on GPU 2 $\frac1{300}$. Fix: each GPU computes the <b>sum</b> of its losses, divides by the total number of targets across all GPUs ($200$) and multiplies by the number of GPUs ($2$), because DDP divides by it again.`],
    [4, R`Prove: the mean of means equals the correct mean for <b>all</b> loss values if and only if all $n_k$ are equal.`, R`Compare coefficients of $\bar L_k$.`, R`$L-\tilde L = \sum_k\left(\frac{n_k}n-\frac1K\right)\bar L_k$.<br>(⇐) If all $n_k = n/K$, every bracket is 0.<br>(⇒) Let the difference be 0 for all choices of $\bar L_k$. Choose $\bar L_j = 1$ and all others 0. Then $\frac{n_j}n-\frac1K = 0$, so $n_j = n/K$. This holds for each $j$. ∎<br>For <b>particular</b> losses both can agree by chance, for example if all $\bar L_k$ are equal. That is why one matching loss value does not prove that the code is right. Compare gradients.`],
    [4, R`You have 40 GPU hours. A run takes 1 hour. Plan the search and the final comparison of LoRA against a prompted base model, with an honest test. State what you will not know at the end.`, R`Stages, seeds, one use of the test set.`, R`Example plan. Gate and 8-example test: 1 h. Learning rate with 4 values: 4 h, plus 2 h if the best lies at the edge. Rank 8/16/64 with $\alpha/r$ kept equal: 2 more runs. Data variant A/B: 2 runs. Best two settings with 5 seeds each: 10 h. Learning curve with 25% and 50% of the data, 3 seeds each: at most 6 h. Together about 27 h, so 13 h remain as reserve for repeats.<br>Baseline: the same time for prompt variants and examples in the prompt, chosen on the validation set.<br>End: choose <b>one</b> configuration by the rule written down before. Test set once: paired comparison, intervals, per category. Report the mean over seeds, not the best seed.<br>Not known afterwards: interactions between settings that were searched one after another, behaviour on data from another period, and whether another base model would have been better.`]
  ]
});
}
