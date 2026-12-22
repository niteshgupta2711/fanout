{
COURSE.push({
  id: 'c3', num: '3', title: 'Designing a fair experiment', blurb: 'Decide what changes, what stays fixed, who gets how much tuning, and how to stop yourself from cheating by accident.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Change one thing', goal: 'Name the variable you change, the one you measure, and the ones you hold still.', b: [
 ['p', R`An experiment answers “what does X do?” only if X is the one thing that differs. If two things differ, you cannot say which one caused the result.`],
 ['rule', 'Four kinds of variable', R`<b>Independent:</b> what you change on purpose (the optimizer).<br><b>Dependent:</b> what you measure (test loss).<br><b>Controlled:</b> what you hold fixed (data, model, number of steps).<br><b>Confounder:</b> something that changes together with the independent variable and could explain the result (one method also got a longer warmup).`],
 ['an', R`You test a new fertiliser on the plants near the window and the old one on the plants in the corner. The window plants grow taller. Was it the fertiliser or the light? The light is the confounder.`],
 ['ex', 'Find the confounder', R`Team Red trains method A with batch size 32 on an old library version. Team Blue trains method B with batch size 128 on a new version. B wins.`, [
   R`Independent variable: the method, A or B.`,
   R`Also different: batch size, library version, and the people who did the tuning.`,
   R`Each of these three could explain the win, so each is a confounder.`,
   R`Repair: one team, one script, one environment, and a single <code>method</code> flag that switches between A and B.`]],
 ['trap', R`Forgetting that some settings <b>should</b> differ. A learning rate that suits A may be terrible for B. “Same learning rate for both” is not fair. “Same tuning effort for both” is. Lesson 7 covers this.`],
 ['ck', { k: 'choice', q: R`You compare two data filters. The strict filter also leaves half as much data, so its model trains on the same examples twice as often. What is the confounder?`, o: [
   [R`The filter`, false, R`That is the independent variable.`],
   [R`Dataset size and repetition`, true, R`They change together with the filter, so either could cause the difference.`],
   [R`The test accuracy`, false, R`That is what you measure.`]],
   hint: R`What else changed when you switched the filter?`, sol: R`The amount of distinct data changed too. Add a control: a random half of the loosely filtered data, so that the sizes match.` }]
]},
{ id: 'l2', lv: 1, title: 'Train, validation, test', goal: 'Give each part of the data exactly one job.', b: [
 ['p', R`A model can memorise the examples it was trained on. So you judge it on examples it has not seen. You also make choices, such as the learning rate, and choices can overfit too. That is why there are three parts, not two.`],
 ['rule', 'One job each', R`<b>Training set:</b> the optimizer learns the parameters from it.<br><b>Validation set:</b> <b>you</b> choose settings with it.<br><b>Test set:</b> used once, after every choice is locked, to estimate how good the final system is.`],
 ['p', R`The pilot has 128 examples: 64 training, 32 validation, 32 test.`],
 ['an', R`Training data is your homework, validation is the mock exam, and the test is the real exam. If you see the real exam while studying, your grade stops meaning anything.`],
 ['ex', 'What if you peek?', R`You look at the test scores, dislike the result, widen the learning-rate grid and run again.`, [
   R`The test scores influenced a decision, namely which grid to use.`,
   R`So this set now does the job of a validation set, whatever its file is called.`,
   R`Its score is now too optimistic, because you keep changes that happen to suit these 32 examples.`,
   R`Honest repair: call the new runs further development, and collect a <b>new independent</b> test set for the final claim.`]],
 ['trap', R`“I never trained on the test set, so it is clean.” Gradients are not the only way for information to leak. Your eyes and your decisions leak it too.`],
 ['ck', { k: 'choice', q: R`You train 10 checkpoints and report the test accuracy of the one with the best test accuracy. What went wrong?`, o: [
   [R`Nothing, because the test set was not used in training.`, false, R`It was used to <b>choose</b>. Choosing is the validation set’s job.`],
   [R`The test set was used for selection, so the score is too optimistic.`, true, R`The best of 10 noisy scores is partly luck. Select on validation, then test once.`],
   [R`Ten checkpoints are too few.`, false, R`More checkpoints chosen this way would make the problem worse.`]],
   hint: R`Which set should pick the checkpoint?`, sol: R`Pick the checkpoint on validation data and score only that one on the test set.` }]
]},
{ id: 'l3', lv: 1, title: 'The pilot specification', goal: 'Write an experiment down so completely that a stranger could run it.', b: [
 ['p', R`Here is our experiment, fixed before the first run. The model takes two numbers and predicts their product. It has one hidden layer of eight tanh units.`],
 ['rule', 'The specification', R`<table class="t"><thead><tr><th>Choice</th><th>Pilot</th></tr></thead><tbody>
<tr><td>Data</td><td>128 pairs from a standard normal, data seed 123; split 64/32/32</td></tr>
<tr><td>Model</td><td>2 inputs → 8 tanh units → 1 output</td></tr>
<tr><td>Loss and metric</td><td>Mean squared error</td></tr>
<tr><td>Training budget</td><td>80 updates, each using all 64 training examples</td></tr>
<tr><td>Methods</td><td>AdamW on everything; Muon on the hidden weight matrix with AdamW on the rest</td></tr>
<tr><td>Tuning budget</td><td>2 learning rates per method, 2 seeds each (0 and 1)</td></tr>
<tr><td>Candidates</td><td>AdamW 0.003, 0.01; Muon 0.005, 0.02 (its AdamW part fixed at 0.01)</td></tr>
<tr><td>Final comparison</td><td>New seeds 10, 11, 12 at the chosen rates</td></tr>
<tr><td>Other</td><td>No weight decay</td></tr></tbody></table>`],
 ['ex', 'Count everything', R`How many parameters does the model have, and how many training runs does the plan need?`, [
   R`Hidden weights: $8\times2 = 16$. Hidden biases: $8$.`,
   R`Output weights: $8$. Output bias: $1$. Total $16+8+8+1 = 33$.`,
   R`Tuning runs: 2 methods $\times$ 2 rates $\times$ 2 seeds $= 8$.`,
   R`Final runs: 2 methods $\times$ 3 seeds $= 6$. Total $14$ runs.`]],
 ['p', R`The candidate ranges are a small demonstration. They are not an exhaustive search, and they may not suit both methods equally well. The write-up has to admit that.`],
 ['an', R`A good specification is a recipe with grams and degrees. “Bake until nice” works only in your own kitchen.`],
 ['trap', R`Leaving “obvious” choices unwritten. Six months later you will not remember whether weight decay was zero.`],
 ['ck', { k: 'num', q: R`You add a third candidate learning rate for each method and use 4 tuning seeds instead of 2. The 3 final seeds stay. How many runs in total?`, a: 30,
   hint: R`Methods × rates × seeds, then add the final runs.`, sol: R`Tuning $2\cdot3\cdot4 = 24$. Final $2\cdot3 = 6$. Total $30$.`,
   miss: [[24, R`Those are the tuning runs. Add the $6$ final runs.`], [18, R`You kept 2 tuning seeds. The question changes them to 4.`]] }]
]},
{ id: 'l4', lv: 2, title: 'AdamW by hand', goal: 'Compute one AdamW update and say what each part is for.', b: [
 ['p', R`You cannot describe a method you do not understand. So here is <b>AdamW</b>, slowly. It keeps two moving averages for every parameter: one of the gradients, and one of the squared gradients.`],
 ['rule', 'One AdamW step', R`With gradient $g_t$ and defaults $\beta_1 = 0.9$, $\beta_2 = 0.999$:<br>$$m_t = \beta_1 m_{t-1} + (1-\beta_1)g_t \qquad v_t = \beta_2 v_{t-1} + (1-\beta_2)g_t^2$$$$\hat m_t = \frac{m_t}{1-\beta_1^t} \qquad \hat v_t = \frac{v_t}{1-\beta_2^t}$$$$w_t = w_{t-1} - \eta\lambda w_{t-1} - \eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}$$$m$ is the direction, $v$ is the typical size, $\eta$ is the learning rate, $\lambda$ is weight decay, and $\epsilon$ prevents division by zero.`],
 ['an', R`$m$ is a heavy ball that remembers where it was rolling. Dividing by $\sqrt v$ gives each parameter its own shoes: large steps where the ground is usually flat, small steps where it is usually steep.`],
 ['ex', 'Two steps with real numbers', R`Learning rate $0.01$, no weight decay, starting averages $0$. The gradient is $0.4$ and then $-0.2$.`, [
   R`Step 1: $m = 0.1\cdot0.4 = 0.04$ and $v = 0.001\cdot0.16 = 0.00016$.`,
   R`Correct the cold start: $\hat m = 0.04/0.1 = 0.4$ and $\hat v = 0.00016/0.001 = 0.16$.`,
   R`Move: $-0.01\cdot0.4/\sqrt{0.16} = -0.01$. The first step always has size $\eta$, whatever the gradient’s size.`,
   R`Step 2: $m = 0.9\cdot0.04 + 0.1\cdot(-0.2) = 0.016$, so $\hat m = 0.016/0.19 = 0.0842$.`,
   R`$\hat v = 0.00019984/0.001999 = 0.09997$. Move: $-0.01\cdot0.0842/0.3162 = -0.00266$.`,
   R`The gradient changed sign, yet the weight kept moving the same way, only less. That is momentum. Check with <code>python3 lab.py optimizers</code>.`]],
 ['p', R`The W stands for <b>decoupled weight decay</b>. The shrink term $\eta\lambda w$ is applied directly to the weight and does not pass through $m$ and $v$. In the pilot, $\lambda = 0$.`],
 ['trap', R`Writing “we use Adam” when the code calls AdamW. With $\lambda \gt 0$ they are different algorithms. Copy the name and every setting from the code.`],
 ['ck', { k: 'num', q: R`On the very first AdamW step the gradient is $-5$. The learning rate is $0.1$ and there is no weight decay. By how much does the weight change (ignore $\epsilon$)?`, a: 0.1,
   hint: R`After bias correction, $\hat m = g$ and $\hat v = g^2$.`, sol: R`$-0.1\cdot(-5)/\sqrt{25} = +0.1$. Check: step 1 always has size $\eta$, and it goes against the gradient.`,
   miss: [[-0.1, R`Right size, wrong direction. A negative gradient means that increasing the weight lowers the loss.`], [0.5, R`That is plain gradient descent, $\eta\cdot5$. AdamW divides by $\sqrt{\hat v} = 5$.`]] }]
]},
{ id: 'l5', lv: 3, title: 'Muon by hand', goal: 'Explain the matrix operation in Muon and compute a simple case.', b: [
 ['p', R`AdamW treats each weight as a separate number. <b>Muon</b> treats a weight matrix as one object. It keeps momentum, and then it changes the momentum matrix so that no direction dominates.`],
 ['p', R`Any matrix can be split as $M = USV^\top$. The columns of $U$ and $V$ are directions. The diagonal of $S$ holds the <b>singular values</b>, which say how strongly each direction is stretched. Muon wants to replace all of them by 1.`],
 ['rule', 'The Muon update', R`$$M_t = \mu M_{t-1} + (1-\mu)G_t, \qquad O_t \approx UV^\top \text{ from } M_t = USV^\top, \qquad W_t = W_{t-1} - \eta\,O_t$$(Implementations vary in small ways, for example in how they scale the momentum and the learning rate.) Computing $U,S,V$ exactly is slow, so Muon applies a polynomial a few times. The simplest version is the cubic <b>Newton–Schulz</b> step $X \leftarrow \tfrac32X - \tfrac12XX^\top X$. It acts on each singular value as $s \leftarrow 1.5s - 0.5s^3$.`],
 ['an', R`In a meeting two people shout and six whisper. Muon turns every microphone to the same volume, so the quiet directions get heard too.`],
 ['viz', 'spectrum', 'Move the slider. The bars are singular values. Watch the smallest one catch up, then try Muon’s own quintic polynomial.'],
 ['ex', 'Push one singular value toward 1', R`Start from $s = 0.6$ and use the cubic step twice.`, [
   R`First: $1.5\cdot0.6 - 0.5\cdot0.6^3 = 0.9 - 0.108 = 0.792$.`,
   R`Second: $1.5\cdot0.792 - 0.5\cdot0.792^3 = 1.188 - 0.2484 = 0.9396$.`,
   R`One more step gives $0.9946$. The value $1$ is a fixed point: $1.5-0.5 = 1$ ✓`,
   R`Muon’s own quintic, $3.4445s - 4.7750s^3 + 2.0315s^5$, raises small values faster but lands only <b>near</b> 1, roughly between 0.7 and 1.2. That is good enough in practice.`]],
 ['p', R`Muon needs a matrix. Biases are vectors, so they get another optimizer. In the pilot, Muon updates the $8\times2$ hidden matrix (16 numbers) and AdamW updates the other 17. That is why the honest name is <b>Muon hybrid</b>.`],
 ['trap', R`Writing “Muon on the model”. More than half of the pilot’s parameters are trained by AdamW at a fixed rate of 0.01. Hiding that hides part of the experiment.`],
 ['ck', { k: 'num', q: R`Apply the cubic step once to a singular value of $0.4$. Give 3 decimals.`, a: 0.568,
   hint: R`$1.5s - 0.5s^3$.`, sol: R`$1.5\cdot0.4 - 0.5\cdot0.064 = 0.6 - 0.032 = 0.568$.`,
   miss: [[0.6, R`You forgot to subtract $0.5s^3 = 0.032$.`], [0.632, R`The cubic term is subtracted, not added.`]] }]
]},
{ id: 'l6', lv: 2, title: 'Name the budget', goal: 'Say which resource was held equal, and predict when the winner changes.', b: [
 ['p', R`“After equal training” can mean equal steps, equal examples or tokens, equal wall time, equal memory, or equal money. Each one answers a different question.`],
 ['rule', 'Budgets and their questions', R`<b>Steps or tokens:</b> which method learns more from the same data?<br><b>Wall time:</b> which one finishes first on this hardware?<br><b>FLOPs</b> (arithmetic operations): which one needs less computation in principle?<br><b>Tuning trials:</b> which one is easier to get working?<br><br>State the matched budget in the caption, and report the others next to it.`],
 ['an', R`Two runners cover the same distance. One takes fewer strides, the other takes quicker ones. “Who is more efficient?” depends on whether you count strides or seconds.`],
 ['viz', 'budget', 'Find a setting where B wins on steps but loses on wall time.'],
 ['ex', 'Turn a step win into time', R`Optimizer B needs 70% of A’s steps. Each step of B takes 25% longer.`, [
   R`Step ratio $0.70$, so B is $1/0.70 = 1.43\times$ better in steps.`,
   R`Time ratio: $0.70\cdot1.25 = 0.875$.`,
   R`So B is $1/0.875 = 1.14\times$ faster in wall time.`,
   R`Report both: “$1.43\times$ fewer steps, $1.14\times$ less time on hardware H.”`]],
 ['trap', R`Reporting only the budget where you win. In the pilot, steps were equal and time was not measured, so the paper may not say “faster” in the sense of time.`],
 ['ck', { k: 'num', q: R`B needs 80% of A’s steps and each step takes 1.5 times as long. What is B’s wall time as a multiple of A’s?`, a: 1.2,
   hint: R`Multiply the two ratios.`, sol: R`$0.8\cdot1.5 = 1.2$, so B is 20% slower in time although it needs fewer steps.`,
   miss: [[0.8, R`That is the step ratio. Include the time per step.`], [0.53, R`You divided. Total time is steps times time per step.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Tuning is part of the experiment', goal: 'Show how unequal tuning creates a gap between equally good methods.', b: [
 ['p', R`Each run is partly luck. If you try many settings and keep the best score, you keep the luckiest one as well. More tries mean more luck.`],
 ['rule', 'Best of n is biased upward', R`If a method’s scores vary around $\mu$ with standard deviation $\sigma$, the best of $n$ tries is on average about $\mu + \sigma c_n$, where<br>$$c_1 = 0,\quad c_2 = 0.56,\quad c_5 = 1.16,\quad c_{10} = 1.54,\quad c_{20} = 1.87$$(for normal noise). Nothing about the method improved. Only the number of tickets did.`],
 ['viz', 'bestof', 'Both methods truly score 70. Give B more tries than A and read the gap that appears from nothing.'],
 ['ex', 'A fake improvement', R`Both methods truly score 70 with noise $\sigma = 1$. You try 20 settings for yours and copy 1 default for the baseline.`, [
   R`Baseline: $70 + 1\cdot0 = 70$ on average.`,
   R`Yours: $70 + 1\cdot1.87 = 71.87$ on average.`,
   R`Fake gap: $1.87$ points between two identical methods.`,
   R`Repair 1: give both the same number of trials and similarly sensible ranges.<br>Repair 2: retrain the selected setting on fresh seeds. The luck does not repeat, so the score falls back toward 70.`]],
 ['rule', 'A fair tuning protocol', R`• Same number of trials (or the same compute) per method.<br>• Each method gets its <b>own</b> range, centred on its recommended values.<br>• Selection uses validation data only.<br>• If the best value sits at the edge of a range, extend that range, for every method.<br>• The final numbers come from new seeds after locking.`],
 ['an', R`One archer shoots 20 arrows and shows you the best. The other shoots once. You have learned who had more arrows.`],
 ['trap', R`Tuning a learning rate for the baseline and then reusing it for the new method, or the other way round. Similar optimizers can prefer very different settings. The large study from Chapter 2 found that such copying makes comparisons unfair.`],
 ['ck', { k: 'num', q: R`Two equally good methods have noise $\sigma = 0.5$ points. One is the best of 10 tries, the other the best of 2. What gap do you expect from tuning luck alone? Give 2 decimals.`, a: 0.49,
   hint: R`$\sigma(c_{10} - c_2)$.`, sol: R`$0.5\cdot(1.54-0.56) = 0.5\cdot0.98 = 0.49$.`,
   miss: [[0.98, R`Multiply by $\sigma = 0.5$.`], [0.77, R`That is the bonus for the best of 10. Subtract the bonus the other method gets from 2 tries.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Seeds and matched pairs', goal: 'Use the same seed for both methods and compare within pairs.', b: [
 ['p', R`A lucky starting point makes training easier for <b>any</b> optimizer. If both methods start from the same weights, that luck cancels when you subtract.`],
 ['rule', 'Paired design', R`For each seed $i$, run both methods from the same initialization and data order. Record the difference $d_i = B_i - A_i$. Analyse the list of differences, not the two separate lists.`],
 ['an', R`To compare two shoes, let every runner wear one of each. If you give shoe A to one group and shoe B to another, you mostly measure the runners.`],
 ['ex', 'See the cancellation', R`Pilot losses: AdamW $0.1810, 0.4916, 0.2902$ and hybrid $0.2593, 0.4409, 0.3463$.`, [
   R`Seed 11 is hard for both methods (the largest loss in each list). Seed 10 is easy for both.`,
   R`Differences (hybrid − AdamW): $+0.0783$, $-0.0507$, $+0.0561$.`,
   R`Spread of AdamW alone: standard deviation $0.158$. Spread of the differences: $0.069$.`,
   R`Pairing removed more than half of the noise, at no extra cost.`]],
 ['p', R`Use <b>new</b> seeds for the final comparison. Seeds 0 and 1 helped to choose the learning rates, so their scores are slightly flattering.`],
 ['trap', R`Assuming that the same seed number always gives the same start. If one method draws an extra random number before the model is created, the initial weights differ. Create the model first, or give each purpose its own random generator.`],
 ['ck', { k: 'num', q: R`Losses for A: $0.50, 0.70, 0.60$. Losses for B with the same seeds: $0.47, 0.66, 0.58$. What is the mean of $B - A$?`, a: -0.03,
   hint: R`Subtract within each pair, then average.`, sol: R`$-0.03, -0.04, -0.02$. The mean is $-0.03$. All three point the same way, although A alone ranges from $0.50$ to $0.70$.`,
   miss: [[0.03, R`The question asks for $B-A$, and B is lower.`], [-0.09, R`That is the sum. Divide by 3.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Ablations: which part did the work', goal: 'Remove parts one at a time, and detect parts that work only together.', b: [
 ['p', R`An <b>ablation</b> removes or replaces one component and measures again. If your method has three new parts, readers want to know whether all three are needed.`],
 ['rule', 'Three designs', R`<b>Leave one out:</b> full method minus X. Is X needed?<br><b>Add one in:</b> baseline plus X. Does X help alone?<br><b>Factorial:</b> every on/off combination. Do the parts depend on each other?<br><br>For two parts, the <b>interaction</b> is $y_{XY} - y_X - y_Y + y_0$. If it is zero, the effects simply add up.`],
 ['ex', 'Parts that need each other', R`Accuracy: baseline $70$, with X $73$, with Y $74$, with both $81$.`, [
   R`X alone adds $73-70 = 3$. Y alone adds $4$.`,
   R`If the effects simply added, both together would give $70+3+4 = 77$.`,
   R`The measured value is $81$. Interaction: $81-73-74+70 = 4$.`,
   R`Now leave one out: removing X from the full method costs $81-74 = 7$, not $3$. The two designs answer different questions, so say which one you used.`]],
 ['an', R`Baking powder alone does little, and so does acid alone. Together they make the cake rise. If you test them only one at a time, you conclude that neither matters.`],
 ['p', R`Good ablations also <b>replace</b> instead of only removing. If removing a module shrinks the model, add plain parameters to match the size. Otherwise you are measuring size.`],
 ['trap', R`Not retuning after an ablation. The full method was tuned and the reduced one uses leftover settings, so the reduced version looks worse than it is. Retune at least the learning rate.`],
 ['ck', { k: 'num', q: R`Baseline $60$, with X $62$, with Y $61$, with both $63$. What is the interaction?`, a: 0,
   hint: R`$y_{XY} - y_X - y_Y + y_0$.`, sol: R`$63-62-61+60 = 0$. The effects add up, so testing one at a time was enough here.`,
   miss: [[3, R`That is the total gain, $63-60$. The interaction is what remains after the two separate gains are removed.`]] }]
]},
{ id: 'l10', lv: 3, title: 'Leakage and contamination', goal: 'Find the hidden paths by which test information reaches your model.', b: [
 ['p', R`<b>Leakage</b> means that information which would not be available in real use reaches training or selection. <b>Contamination</b> is the common case for language models: test questions already sit in the pretraining text.`],
 ['rule', 'Where to look', R`• Exact or near duplicates across splits.<br>• Related rows split apart: the same patient, author, thread or video on both sides.<br>• Preprocessing fitted on all the data, such as a mean or a vocabulary.<br>• Time travel: predicting March with data from April.<br>• A feature that contains the answer in disguise.<br>• Benchmarks published before the model’s training data was collected.`],
 ['ex', 'How much can contamination inflate a score', R`A model truly solves $60\%$ of new questions. It has memorised $10\%$ of the test set and answers those perfectly.`, [
   R`Clean part: $0.9\cdot0.60 = 0.54$.`,
   R`Memorised part: $0.1\cdot1 = 0.10$.`,
   R`Measured score: $0.64$. That is 4 points of false progress.`,
   R`Check: score the overlapping and the clean questions separately. A large gap between them is a warning sign. It is not proof, because the overlapping questions may also be easier.`]],
 ['an', R`You test whether a dog understands “sit”, but you always raise your hand as you say it. The hand is the leak.`],
 ['trap', R`Computing the mean and standard deviation for normalization on the full dataset before splitting. Split first, fit every preprocessing step on the training part, then apply it to the others.`],
 ['ck', { k: 'num', q: R`True skill on new questions is $50\%$. $20\%$ of the test set is memorised and answered perfectly. What score will you measure, in %?`, a: 60, l: '%',
   hint: R`Weigh the two parts by their share.`, sol: R`$0.8\cdot50 + 0.2\cdot100 = 40+20 = 60\%$.`,
   miss: [[70, R`You added 20 points to 50. Only the remaining $80\%$ is answered at $50\%$.`], [40, R`Add the memorised part, $20$ points.`]] }]
]},
{ id: 'l11', lv: 4, title: 'Lock the plan before you look', goal: 'Close the garden of forking paths with a short written plan.', b: [
 ['p', R`Even an honest researcher makes dozens of small choices: which metric, which checkpoint, which outliers. If you choose after seeing the results, you drift toward pleasant answers without noticing. This is called the <b>garden of forking paths</b>.`],
 ['rule', 'A one-page plan', R`Write it, date it, and commit it to version control before the main runs:<br>1. Question and hypotheses.<br>2. Primary metric. <b>Exactly one.</b><br>3. Methods, tuning ranges and number of trials.<br>4. Seeds and the reason for their number.<br>5. The statistical analysis, including how outliers and crashed runs are treated.<br>6. What each outcome will mean.<br>7. Which extra analyses are only exploratory.`],
 ['ex', 'How fast do false findings grow', R`Two methods are truly equal. You check $k$ independent metrics, each with a 5% false alarm rate, and report whichever “works”.`, [
   R`Chance that one metric stays quiet: $0.95$.`,
   R`Chance that all $k$ stay quiet: $0.95^k$.`,
   R`With $k = 5$: $1-0.95^5 = 0.226$. With $k = 14$: $0.512$.`,
   R`With 14 free choices, you are more likely than not to “discover” something in pure noise.`]],
 ['p', R`You may change the plan. Write the change, the date and the reason, and tell the reader. What damages trust is a silent change.`],
 ['an', R`Do not paint the target around the arrow. Paint it first, then shoot.`],
 ['trap', R`Peeking and stopping: “I’ll add seeds until it is significant.” With enough looks, noise will cross the line at some point. Fix the number of seeds in advance, or use a method built for repeated looks.`],
 ['ck', { k: 'num', q: R`You test 10 independent metrics at the 5% level, and nothing is really different. What is the chance of at least one false alarm, in %? Round to the nearest whole number.`, a: 40, l: '%',
   hint: R`$1 - 0.95^{10}$.`, sol: R`$0.95^{10} = 0.599$, so $1-0.599 = 0.401 \approx 40\%$.`,
   miss: [[50, R`Adding $10\cdot5\%$ overcounts, because several alarms can happen at once.`], [5, R`That is the rate for a single metric.`], [60, R`That is the chance of no alarm at all. Subtract it from 100.`]] }]
]}
  ],
  practice: [
    [1, R`An experiment compares two prompts. Prompt A ran on Monday with model version 1. Prompt B ran on Friday, after the provider updated the model. Name the independent variable, the dependent variable and the confounder.`, R`What changed besides the prompt?`, R`Independent: the prompt. Dependent: the score. Confounder: the model version (and possibly server settings). Repair: run both prompts against the same pinned version, interleaved in random order.`],
    [1, R`A network has 10 inputs, one hidden layer of 20 units with biases, and 3 outputs with biases. How many parameters does it have?`, R`Weights plus biases for each layer.`, R`Layer 1: $10\cdot20+20 = 220$. Layer 2: $20\cdot3+3 = 63$. Total $283$.`],
    [2, R`Continue the AdamW example with a third gradient of $0$. Using $m_2 = 0.016$ and $v_2 = 0.00019984$, find the third move for $\eta = 0.01$.`, R`$1-0.9^3 = 0.271$ and $1-0.999^3 \approx 0.002997$.`, R`$m_3 = 0.9\cdot0.016 = 0.0144$, so $\hat m = 0.0144/0.271 = 0.05314$.<br>$v_3 = 0.999\cdot0.00019984 = 0.00019964$, so $\hat v = 0.00019964/0.002997 = 0.06661$ and $\sqrt{\hat v} = 0.2581$.<br>Move: $-0.01\cdot0.05314/0.2581 = -0.00206$. The weight moves even with a zero gradient, because of momentum.`],
    [2, R`B is $1.3\times$ faster in tokens. Its step costs 15% more time. What is its wall-time speedup?`, R`A speedup divides. Convert it to a ratio first.`, R`Token ratio $= 1/1.3 = 0.769$. Time ratio $= 0.769\cdot1.15 = 0.885$. Wall-time speedup $= 1/0.885 = 1.13\times$. Shortcut: $1.3/1.15 = 1.13$.`],
    [2, R`Your best learning rate is the largest one in your grid, for the new method only. What do you do?`, R`Where might the true optimum be?`, R`The optimum may lie beyond the edge. Extend the grid upward. Fairness means that the baseline gets the same treatment: check whether its best value is at an edge too, and give both the same number of extra trials. Then select on validation again and run the final seeds afterwards.`],
    [3, R`Design an ablation for a method with parts X (new loss) and Y (new data filter), where the filter also removes 30% of the data. List the conditions and the extra control you need.`, R`Cross X with Y, then handle the size change.`, R`Conditions: none, X, Y, X+Y (a full $2\times2$ design). Extra control: remove a <b>random</b> 30% of the data, with and without X. Comparing Y with the random removal separates “better data” from “less data”. Retune the learning rate in each condition with the same number of trials, and use the same paired seeds everywhere.`],
    [3, R`A colleague splits 9,000 chat messages at random into train and test. The messages come from 1,200 conversations. Test accuracy is 94%. Why might this be too high, and how would you check?`, R`Messages from one conversation resemble each other.`, R`Neighbouring messages from one conversation can land on both sides, so the model may recognise the conversation. Split again by <b>conversation ID</b>, so that each conversation lies entirely on one side, then retrain and test. If accuracy drops clearly, the first number was inflated. Also search for near-duplicate messages across different conversations.`],
    [3, R`Show that the cubic step $f(s) = 1.5s - 0.5s^3$ always increases $s$ when $0 \lt s \lt 1$ and never passes 1.`, R`Study $f(s)-s$ and $1-f(s)$ separately.`, R`$f(s)-s = 0.5s - 0.5s^3 = 0.5s(1-s^2) \gt 0$ for $0 \lt s \lt 1$, so it increases.<br>$1-f(s) = 1-1.5s+0.5s^3 = \tfrac12(s-1)^2(s+2)$. Expand to check: $(s^2-2s+1)(s+2) = s^3-3s+2$, and half of it is $0.5s^3-1.5s+1$ ✓<br>This is positive for $0 \lt s \lt 1$, so $f(s) \lt 1$. An increasing sequence bounded by 1 converges, and its limit must satisfy $f(s) = s$, so the limit is 1.`],
    [4, R`Prove that a paired design has a smaller variance of the mean difference than an unpaired design exactly when the two methods’ scores are positively correlated.`, R`Expand $\mathrm{Var}(B-A)$.`, R`With $n$ pairs, $\mathrm{Var}(\bar d) = \frac1n\big(\sigma_A^2+\sigma_B^2-2\rho\sigma_A\sigma_B\big)$, where $\rho$ is the correlation within a pair.<br>With $n$ independent runs of each method, $\mathrm{Var}(\bar B-\bar A) = \frac1n(\sigma_A^2+\sigma_B^2)$.<br>The difference is $-\frac{2\rho\sigma_A\sigma_B}{n}$, which is negative exactly when $\rho \gt 0$ (given that both spreads are positive).<br>So matching seeds helps when hard seeds are hard for both methods. If $\rho \lt 0$, pairing would increase the variance. If $\rho = 0$, nothing is gained.`],
    [4, R`Best-of-n bias in numbers: a baseline truly scores $80.0$ and your method $80.5$, both with $\sigma = 0.6$. The baseline paper took the best of 20 tries. You report the best of 2. What will the comparison show on average, and what should you do?`, R`Use $c_{20} = 1.87$ and $c_2 = 0.56$.`, R`Baseline as reported: $80 + 0.6\cdot1.87 = 81.12$. Yours: $80.5+0.6\cdot0.56 = 80.84$. The better method looks worse by $0.28$.<br>What to do: do not copy the published number. Rerun the baseline yourself with a declared, equal number of trials. After locking the settings, retrain both on fresh seeds and compare those means. The luck from selection does not carry over to fresh seeds, so the expected gap returns to $0.5$.`],
    [4, R`Write a full locked plan (at most 15 lines) for testing “does label smoothing improve a small text classifier?” Your budget is 60 training runs.`, R`Spend some runs on tuning and most on the final paired seeds.`, R`<b>Question:</b> does label smoothing 0.1 change test accuracy compared with 0, on dataset D with model M after 3 epochs?<br><b>Primary metric:</b> test accuracy. Everything else is exploratory (calibration, loss).<br><b>Tuning:</b> 5 learning rates × 2 seeds × 2 conditions $= 20$ runs, chosen on validation.<br><b>Final:</b> 20 new paired seeds × 2 conditions $= 40$ runs. Total $60$ ✓<br><b>Analysis:</b> mean paired difference, 95% t interval, sign-flip test.<br><b>Crashes:</b> rerun once with the same seed. If it crashes again, report it and count it as chance-level accuracy.<br><b>Meaning:</b> interval above 0: smoothing helped here. Below 0: it hurt. Inside $\pm0.3$ points: too small to matter. Otherwise: not settled.<br><b>No peeking:</b> the test set is opened once, after all 60 runs.<br>Grade yourself: is there any choice left that you could make after seeing the results?`]
  ]
});
}
