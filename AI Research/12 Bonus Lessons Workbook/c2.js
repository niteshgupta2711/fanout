{
COURSE.push({
  id: 'c2', num: '2', title: 'How large, how long, how fast', blurb: 'Gradient noise, step size, memory and a real schedule: choose both numbers with reasons.',
  lessons: [
{ id: 'l1', lv: 2, title: 'What a larger batch buys', goal: 'Compute how gradient noise falls with batch size.', b: [
 ['p', R`The gradient tells the model in which direction to change. Calculated from a few examples it is only an estimate, like a survey with a few people.`],
 ['rule', 'Noise of a mean', R`The variance of the estimate is $\frac{\sigma^2}{B}$, its typical error $\frac{\sigma}{\sqrt B}$. Four times the batch gives <b>half</b> the error.`],
 ['ex', 'Is it worth it?', R`The typical error at $B=16$ is 0.8. The true gradient has length 1.`, [
   R`$B=64$: error $0.4$. Clearly better.`,
   R`$B=256$: $0.2$. $B=1024$: $0.1$.`,
   R`From 256 to 1,024 you pay four times as much for an improvement from 0.2 to 0.1, although the direction was already good.`]],
 ['p', R`A smaller error allows a larger step. But a step has a natural upper limit: the slope is only valid nearby. Beyond that point even a perfect gradient does not help you to walk faster.`],
 ['an', R`Asking the way. Asking four people is safer than asking one. Asking 400 gives nearly the same answer as asking 100, and it takes all day.`],
 ['trap', R`“Noise is always bad.” Moderate noise costs steps, but few examples per step also cost little. And whether noise helps the model to work better on new data is disputed and depends on the case.`],
 ['ck', { k: 'num', q: R`The typical error is 0.6 at $B=100$. What is it at $B=900$?`, a: 0.2,
   hint: R`Nine times the batch: divide by $\sqrt9$.`, sol: R`$0.6/3 = 0.2$.`, miss: [[0.07, R`Divide by the square root of 9, not by 9.`]] }]
]},
{ id: 'l2', lv: 3, title: 'Steps or examples: the trade', goal: 'Use the critical batch size to plan a run.', b: [
 ['p', R`Small batches need many steps but few examples in total. Large ones need few steps but many examples. In between lies the interesting region.`],
 ['rule', 'The trade-off curve', R`McCandlish and others (2018) describe it by$$\frac{S}{S_{\min}}=1+\frac{B_{\text{crit}}}{B},\qquad \frac{E}{E_{\min}}=1+\frac{B}{B_{\text{crit}}}$$$S$ are steps, $E=S\cdot B$ examples, and $B_{\text{crit}}=E_{\min}/S_{\min}$ the <b>critical batch size</b>.`],
 ['viz', 'tradeoff', 'At the critical size both cost twice their minimum. Move to 1/16 and to 16 times.'],
 ['ex', 'Plan with it', R`Suppose $S_{\min}=10{,}000$ and $B_{\text{crit}}=2{,}000$.`, [
   R`$E_{\min} = 10{,}000\times2{,}000 = 20$ million examples.`,
   R`$B=500$: steps $10{,}000\times(1+4) = 50{,}000$. Examples $20\times1.25 = 25$ million.`,
   R`$B=8{,}000$: steps $10{,}000\times1.25 = 12{,}500$. Examples $20\times5 = 100$ million.`,
   R`16 times larger batches gave 4 times fewer steps and cost 4 times as much calculation.`]],
 ['p', R`If you have many devices and little time, go above the critical size. If you pay for each calculation, stay below it.`],
 ['trap', R`Reading the curve as a law of nature. It is a good description under simplifying assumptions, with a well-chosen step size for each batch. The critical size also differs between tasks and usually <b>rises</b> during training.`],
 ['an', R`Moving house with one van and many trips, or with ten vans and one trip. At some point more vans do not make you any faster: the stairs are the limit.`],
 ['ck', { k: 'num', q: R`You train with exactly the critical batch size. How many times the minimum number of steps do you need?`, a: 2, l: '×',
   hint: R`$1+B_{\text{crit}}/B$`, sol: R`$1+1 = 2$, and also twice the minimum number of examples.` }]
]},
{ id: 'l3', lv: 4, title: 'Measure the noise scale', goal: 'Estimate the critical batch size from two gradients.', b: [
 ['p', R`You do not have to train ten times to find a sensible batch size. The gradients themselves tell you.`],
 ['rule', 'Gradient noise scale', R`$$B_{\text{simple}}=\frac{\operatorname{tr}(\Sigma)}{|G|^2}$$$\operatorname{tr}(\Sigma)$ is the total variance of the gradients of single examples, $|G|^2$ the squared length of the true gradient. It is the batch size at which noise and signal are equally large.`],
 ['ex', 'Estimate it', R`The squared length of a measured gradient is too large on average, because noise also has a length: $\mathbb E|g_B|^2 = |G|^2+\frac{\operatorname{tr}\Sigma}{B}$.`, [
   R`Lab (<code>python3 lab.py noise</code>): $B=4$ gives on average $1.509$, $B=64$ gives $0.327$.`,
   R`Difference: $1.182 = \operatorname{tr}\Sigma\,(\frac14-\frac1{64}) = 0.2344\operatorname{tr}\Sigma$, so $\operatorname{tr}\Sigma = 5.04$.`,
   R`Signal: $0.327-5.04/64 = 0.248$. Noise scale: $5.04/0.248 \approx 20$.`,
   R`The true values in this simulation are 5, 0.25 and 20 ✓`]],
 ['p', R`At the beginning of training the gradient is long and clear, so the noise scale is small. Later the gradient becomes shorter and the scale rises. That is a reason to increase the batch during training.`],
 ['trap', R`Taking the measured $|g|^2$ of one batch as $|G|^2$. For small batches it is almost only noise, and the noise scale comes out far too small.`],
 ['an', R`How many people do you have to ask until the noise of single opinions is no louder than the common opinion?`],
 ['ck', { k: 'num', q: R`$\operatorname{tr}\Sigma=800$, $|G|^2=0.4$. What is the noise scale?`, a: 2000,
   hint: R`Divide.`, sol: R`$800/0.4 = 2000$.`, miss: [[320, R`Divide, do not multiply.`]] }]
]},
{ id: 'l4', lv: 3, title: 'Step size and warm-up', goal: 'Adjust the learning rate when the batch changes.', b: [
 ['p', R`A less noisy gradient allows a larger step. How much larger?`],
 ['p', R`<table class="t"><thead><tr><th>Rule</th><th>New rate for $k$ times the batch</th><th>Usual for</th></tr></thead><tbody><tr><td>Linear</td><td>$k\cdot\eta$</td><td>Plain gradient descent (SGD), well below the critical size</td></tr><tr><td>Square root</td><td>$\sqrt k\cdot\eta$</td><td>Adam and similar methods, as a starting point</td></tr><tr><td>None</td><td>$\eta$</td><td>Far above the critical size</td></tr></tbody></table>`],
 ['rule', 'Rules are starting points', R`Use the rule for the first guess, then test at least one value above and one below. Beyond the critical size no rule helps any more: the largest stable step is reached.`],
 ['ex', 'Why linear at first?', R`Four small steps with rate $\eta$ against one with a fourfold batch.`, [
   R`Four small steps: $-\eta(g_1+g_2+g_3+g_4)$, if the slope hardly changes on the way.`,
   R`One large step: the averaged gradient $\frac{g_1+g_2+g_3+g_4}{4}$ times $4\eta$. Exactly the same movement.`,
   R`Lab (<code>tradeoff</code>): from batch 1 to 4 the best rate rises from 0.04 to 0.12, but from 256 to 1,024 only from 0.70 to 0.80. The rule breaks where the steps become large.`]],
 ['p', R`At the start the weights are random and slopes change abruptly. So the rate rises slowly from 0 (<b>warm-up</b>), and later it falls, often along a cosine curve.`],
 ['trap', R`Changing the batch size and leaving the rate as it was. Then you compare a well-tuned model with a badly tuned one.`],
 ['an', R`The clearer the view, the faster you may drive. But even in the best weather the curve sets a limit.`],
 ['ck', { k: 'num', q: R`Adam with batch 256. You go to batch 4,096. By what factor does the square-root rule raise the learning rate?`, a: 4, l: '×',
   hint: R`$k=16$`, sol: R`$\sqrt{16} = 4$: from 0.0003 to 0.0012, for example.`, miss: [[16, R`That is the linear rule.`]] }]
]},
{ id: 'l5', lv: 2, title: 'What length costs in calculation', goal: 'Separate the work that grows with L from the work that does not.', b: [
 ['p', R`“Attention is quadratic” is true, but it is only a part of the work. The weight matrices cost the same per token, however long the row is.`],
 ['rule', 'Per token', R`Weight matrices: constant. Attention scores: proportional to the number of readable tokens, on average $L/2$. So the cost of the scores <b>per token</b> grows with $L$, and per row with $L^2$.`],
 ['viz', 'attcost', 'From which length on do the scores take more than half?'],
 ['ex', 'A layer with width 4,096', R`Feed-forward width 11,008; count a multiplication and an addition as two operations.`, [
   R`Matrices: $2\times(4\cdot4096^2+3\cdot4096\cdot11008) \approx 405$ million per token.`,
   R`Scores at $L=2{,}048$: $2\cdot4096\cdot2048 \approx 17$ million, about 4%.`,
   R`At $L=131{,}072$: $1{,}074$ million, about 73%.`,
   R`So for short rows, longer costs almost nothing extra per token. For very long ones it decides everything.`]],
 ['p', R`And the memory? A simple program stores the full $L\times L$ square. <b>FlashAttention</b> calculates it in small tiles and never stores it completely. The number of operations stays quadratic, but the memory for it grows only in proportion to $L$.`],
 ['trap', R`“FlashAttention makes attention linear.” It makes the <b>memory</b> linear and is much faster in practice. The calculation is still exact and quadratic.`],
 ['an', R`Each guest gets the same meal (matrices). In addition everyone greets everyone who arrived before (scores). At a small party the greeting does not matter; with 100,000 guests it takes the whole evening.`],
 ['ck', { k: 'num', q: R`Scores cost 17 million operations per token at length 2,048. About how many million at 8,192?`, a: 68, l: 'million',
   hint: R`Per token the cost is proportional to L.`, sol: R`$4\times17 = 68$.`, miss: [[272, R`That would be quadratic. Per token it grows only linearly.`]] }]
]},
{ id: 'l6', lv: 3, title: 'What length costs in memory', goal: 'Compute activations and the cache for writing.', b: [
 ['p', R`During training, intermediate results of all layers are kept for the backward pass. They grow with $B\times L$. That is why memory usually limits the <b>product</b>, and you must exchange one for the other.`],
 ['rule', 'While writing: the KV cache', R`When a model writes, it keeps keys and values of all earlier tokens:$$2\times\text{layers}\times\text{KV heads}\times\text{head width}\times\text{bytes}\quad\text{per token}.$$`],
 ['ex', 'Llama 3 8B', R`32 layers, 8 KV heads of width 128, 2 bytes per number.`, [
   R`Per token: $2\cdot32\cdot8\cdot128\cdot2 = 131{,}072$ bytes, 128 KiB.`,
   R`8,192 tokens: 1 GiB. 131,072 tokens: 16 GiB, about as much as the weights themselves.`,
   R`With 32 key heads (one per query head) it would be four times as much. That is why models share key heads (“grouped-query attention”).`]],
 ['p', R`Remedies in training: activation checkpointing (store less, recalculate more), lower precision, dividing the row over several devices. While writing: fewer KV heads, a cache with fewer bits, or a sliding window.`],
 ['trap', R`Concluding from “the model accepts 128,000 tokens” that you can serve 50 users with full context at the same time. Each needs their own cache.`],
 ['an', R`Taking notes in a meeting. The longer it lasts, the thicker the notebook, and every participant has their own.`],
 ['ck', { k: 'num', q: R`The cache needs 0.125 MiB per token. How many GiB do 4 users with 16,384 tokens each need?`, a: 8, l: 'GiB',
   hint: R`$16{,}384\times0.125 = 2{,}048$ MiB per user.`, sol: R`2 GiB each, 8 GiB together.`, miss: [[2, R`That is one user.`]] }]
]},
{ id: 'l7', lv: 3, title: 'A real schedule: Llama 3', goal: 'Read a published plan and find what changed at each stage.', b: [
 ['p', R`The report on Llama 3 (405 billion weights) gives the tokens per batch and the sequence length for each stage.`],
 ['p', R`<table class="t"><thead><tr><th>Stage</th><th>Tokens per batch</th><th>Length</th></tr></thead><tbody><tr><td>First 252 million tokens</td><td>4 million</td><td>4,096</td></tr><tr><td>Up to 2.87 trillion tokens</td><td>8 million</td><td>8,192</td></tr><tr><td>Afterwards</td><td>16 million</td><td>8,192</td></tr></tbody></table>`],
 ['ex', 'What really changed?', R`Compute the sequences per step: tokens divided by length.`, [
   R`Stage 1: $4{,}000{,}000/4{,}096 \approx 977$ sequences.`,
   R`Stage 2: $8{,}000{,}000/8{,}192 \approx 977$. <b>Only the length</b> doubled.`,
   R`Stage 3: $16{,}000{,}000/8{,}192 \approx 1{,}953$. <b>Only the number</b> of sequences doubled.`,
   R`The table shows two doublings that look alike but are of different kinds.`]],
 ['p', R`The other settings: highest rate $8\times10^{-5}$, 8,000 warm-up steps, then a cosine fall to $8\times10^{-7}$ over 1.2 million steps. The reason given for raising the batch is stability at the beginning and efficiency later. For context up to 128,000 tokens there was a separate last stage of about 800 billion tokens, in which the length rose in six steps.`],
 ['rule', 'Always calculate the third number', R`Tokens per batch, length, number of sequences: a report often names only two. The third shows what the change was.`],
 ['trap', R`Copying “16 million tokens per batch” for your own model with 100 million weights. The numbers belong to that size, that amount of data and that machine.`],
 ['an', R`A marathon runner’s training plan. Its structure is instructive. Its distances are not for beginners.`],
 ['ck', { k: 'num', q: R`Another report: 2 million tokens per batch, length 2,000. Then 6 million with length 3,000. By what factor did the number of sequences rise?`, a: 2, l: '×',
   hint: R`1,000 sequences before.`, sol: R`$6{,}000{,}000/3{,}000 = 2{,}000$ after $1{,}000$: factor 2.`, miss: [[3, R`That is the factor of the tokens.`], [1.5, R`That is the factor of the length.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Longer context after training', goal: 'Extend a model’s context and know what must change.', b: [
 ['p', R`A model was trained with 8,192 tokens. Can you simply give it 32,768? The program may run, but the quality usually collapses beyond the known length.`],
 ['rule', 'Position is learned, too', R`With rotary positions (RoPE) each token’s query and key are turned by an angle proportional to its position. Pairs with a distance greater than any in training produce angle combinations the model has never seen.`],
 ['p', R`Three common steps, often together: <ul><li>Turn more slowly: raise the RoPE base (Llama 3 uses 500,000 where 10,000 was usual) or stretch the positions.</li><li>Continue training with long rows, for a small part of the total tokens.</li><li>Mix in documents that really have long-range connections, and test them.</li></ul>`],
 ['ex', 'Accepting is not using', R`A “needle” test: one fact is hidden in 100,000 tokens, and the model has to find it.`, [
   R`It passes: 99% found. Good, but that is only looking up.`,
   R`Second test: combine two facts that lie 60,000 tokens apart. 55%.`,
   R`Third test: the same questions with only the relevant passages. 92%.`,
   R`So the long context itself is the weak point. For this task a search that selects passages may be cheaper and better. (Invented numbers.)`]],
 ['trap', R`Quoting the maximum context as an ability. It is a technical limit, like the size of a desk. It does not say how much of it is read carefully.`],
 ['an', R`Someone who has only read short stories gets a 1,000-page novel. The eyes manage it. The memory needs practice.`],
 ['ck', { k: 'choice', q: R`What does a passed “needle” test prove?`, o: [
   [R`The model can find a single striking fact in a long text`, true, R`And no more than that.`],
   [R`The model understands long texts as well as short ones`, false, R`Combining and summarising are harder.`],
   [R`The training used rows of this length`, false, R`The test does not show how it was trained.`]],
   hint: R`What exactly was asked?`, sol: R`Finding, not combining.` }]
]},
{ id: 'l9', lv: 2, title: 'Choose the length from the data', goal: 'Pick a row length by looking at your texts.', b: [
 ['p', R`Before you discuss theory, count. How long are your texts, and how far apart are things that belong together?`],
 ['ex', 'Support conversations', R`10,000 conversations: median 420 tokens, 95% below 1,800, longest 31,000.`, [
   R`Length 512: more than 40% are cut. The answer often refers to the beginning. Too short.`,
   R`Length 2,048 with packing: over 95% fit completely. Good.`,
   R`Length 32,768: fits everything, but the rows are packed with dozens of unrelated conversations, and the batch must shrink. Little gain.`,
   R`Decision: 2,048, and split the few long ones at sensible places. (Invented numbers.)`]],
 ['rule', 'An order that works', R`(1) Length: long enough for the connections in the task. (2) Largest microbatch that fits in memory. (3) Accumulate up to the desired tokens per update. (4) Tune the learning rate. (5) Check by a test <b>by length</b>: short, medium, long.`],
 ['p', R`For throughput: measure <b>useful</b> tokens per second, without padding. Too small a microbatch leaves the device idle, and from a certain size on it does not get faster.`],
 ['trap', R`Choosing the length by the longest text. One text of 31,000 tokens then determines the cost for 10,000.`],
 ['an', R`You buy a dining table for the usual number of guests and an extension for Christmas.`],
 ['ck', { k: 'choice', q: R`95% of your texts have fewer than 900 tokens, and connections reach over at most 600. Memory allows $16\times1024$ or $2\times8192$. What do you try first?`, o: [
   [R`$16\times1024$`, true, R`It covers the connections and gives more independent rows.`],
   [R`$2\times8192$, because more context is always better`, false, R`Mostly unrelated texts would be packed together.`],
   [R`$2\times8192$, because accumulation is forbidden`, false, R`It is not, and it does not matter here.`]],
   hint: R`How far do the connections reach?`, sol: R`600 tokens fit into 1,024.` }]
]},
{ id: 'l10', lv: 4, title: 'Plan a complete run', goal: 'Combine all numbers in one calculation.', b: [
 ['p', R`You have 8 devices and want to train a small model on 20 billion tokens.`],
 ['ex', 'Step by step', R`Measured: $B=16$ rows of $L=2{,}048$ fit on one device; 60,000 tokens per second per device; 5% loss through communication.`, [
   R`Per microbatch on all devices: $16\times2048\times8 = 262{,}144$ tokens.`,
   R`Noise scale measured early: about 500 rows. One microbatch has 128 rows, so accumulate 4: 512 rows, $1{,}048{,}576$ tokens per update.`,
   R`Updates: $20\times10^9/1{,}048{,}576 \approx 19{,}073$.`,
   R`Speed: $8\times60{,}000\times0.95 = 456{,}000$ tokens per second. Time: $20\times10^9/456{,}000 \approx 43{,}860$ s, about 12.2 hours.`,
   R`Per update 2.3 seconds. Save a checkpoint every 500 updates: at most about 19 minutes of work can be lost.`]],
 ['rule', 'Check three things before the start', R`100 updates as a rehearsal: does the measured speed fit the plan? Does the loss fall? Can the run be continued from a checkpoint with the same loss? A mistake costs minutes now, and days later.`],
 ['p', R`Keep a second plan for “half of the time”: with 16 devices and the same tokens per update you accumulate 2 instead of 4. The training stays the same, only faster.`],
 ['trap', R`Doubling the devices <b>and</b> leaving the accumulation at 4. The batch doubles, the number of updates halves, and the learning rate no longer fits. It is a different experiment.`],
 ['an', R`A hike: distance, pace, breaks, and a test walk with the full rucksack around the block.`],
 ['ck', { k: 'num', q: R`10 billion tokens, 500,000 tokens per update. How many updates?`, a: 20000, l: 'updates',
   hint: R`$10^{10}/(5\times10^5)$`, sol: R`$2\times10^4 = 20{,}000$.` }]
]}
  ],
  practice: [
   [1, R`By what factor does the typical error of the gradient fall when the batch becomes 25 times larger?`, R`Square root.`, R`By a factor of 5.`],
   [1, R`Which doubling changes what a token can see: length, batch size or accumulation?`, R`Only one of three.`, R`Only the length.`],
   [2, R`$B_{\text{crit}}=1{,}000$, $S_{\min}=5{,}000$. Compute steps and examples for $B=250$ and $B=4{,}000$.`, R`$1+B_{\text{crit}}/B$ and $S\cdot B$.`, R`$B=250$: $5{,}000\times5 = 25{,}000$ steps, 6.25 million examples. $B=4{,}000$: $5{,}000\times1.25 = 6{,}250$ steps, 25 million examples. The minimum is 5 million examples.`],
   [2, R`A model has 40 layers, 10 KV heads of width 100, 2 bytes per number. How large is the cache for 50,000 tokens in GB?`, R`First bytes per token.`, R`$2\cdot40\cdot10\cdot100\cdot2 = 160{,}000$ bytes per token. Times $50{,}000$: $8\times10^9$ bytes, 8 GB for one conversation.`],
   [2, R`A report: “We doubled the batch from 2 to 4 million tokens.” Which question do you ask before you compare it with your own run?`, R`The third number.`, R`Did the sequence length change, too? 2 million at 2,048 and 4 million at 4,096 are the same number of sequences. Only at the same length did the number of rows double.`],
   [3, R`Average squared gradient length: 5.2 at $B=8$ and 1.2 at $B=40$. Estimate trace, signal and noise scale.`, R`$\frac18-\frac1{40} = 0.1$`, R`Trace: $4/0.1 = 40$. Signal: $1.2-40/40 = 0.2$. Noise scale: $40/0.2 = 200$. At $B=8$ the measured length was almost pure noise ($5.0$ of $5.2$).`],
   [3, R`At which length do attention scores and matrices cost the same in the layer from lesson 5 (405 million for the matrices, $2\cdot4096\cdot L$ for the scores)?`, R`Set equal.`, R`$8192\,L = 405\times10^6$, so $L \approx 49{,}400$. Below this the matrices dominate.`],
   [3, R`You train with length 8,192 packed from documents with a median of 700 tokens, without a document mask. Name one advantage, one risk and one measurement that decides.`, R`What does token 7,000 read?`, R`Advantage: no padding, simple and fast kernels. Risk: most readable tokens belong to foreign documents; the model must learn to ignore them, and in fine-tuning answers can be influenced by neighbours. Measurement: the same model evaluated on single documents alone and inside a packed row; if the loss differs clearly, use the mask.`],
   [4, R`Derive the noise scale from the best step for a simple case: loss $\frac12h\,\theta^2$ seen from a point with gradient $G=h\theta$, noise variance $\frac{\sigma^2}{B}$. Find the best rate and the expected improvement.`, R`Expected loss after one step, set the derivative by $\eta$ to 0.`, R`New position $\theta-\eta(G+\varepsilon)$. Expected change of the loss: $-\eta G^2+\frac12h\eta^2(G^2+\frac{\sigma^2}B)$. Derivative zero: $\eta^* = \frac1h\cdot\frac{G^2}{G^2+\sigma^2/B} = \frac1h\cdot\frac1{1+B_{\text{simple}}/B}$ with $B_{\text{simple}}=\frac{\sigma^2}{G^2}$. Improvement: $\frac{G^2}{2h}\cdot\frac1{1+B_{\text{simple}}/B}$. For $B\ll B_{\text{simple}}$ both grow linearly with $B$ (linear rule, perfect gain). For $B\gg B_{\text{simple}}$ they reach a limit. The number of steps is the reciprocal: $1+\frac{B_{\text{simple}}}B$, the curve from lesson 2.`],
   [4, R`You have a fixed budget of one million GPU-seconds. Doubling the length lowers tokens per second by 15%, lowers the loss on long test texts by 0.05 and raises it on short ones by 0.01 (less text read). 20% of your real requests are long. Decide, and name what is missing.`, R`Weighted average first, then doubts.`, R`Average change: $0.2\times(-0.05)+0.8\times0.01 = -0.002$. Practically zero. So the average does not decide. Missing: uncertainty over several seeds, what a mistake costs in long and short requests, whether short ones could be saved by a mix of lengths (part of the batches short, part long), and whether loss says anything about the real task. A sensible next step: train short for most of the budget and long for the last 10%, as published schedules do, then test again.`]
  ]
});
}
