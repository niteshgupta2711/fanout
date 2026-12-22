{
COURSE.push({
  id: 'c4', num: '4', title: 'Quantization, QLoRA and memory', blurb: 'Store numbers with 4 bits, train on top of them, and predict whether a run will fit.',
  lessons: [
{ id: 'l1', lv: 1, title: 'How computers store numbers', goal: 'Compare 32-bit, 16-bit and bfloat16 formats.', b: [
 ['p', R`A <b>bit</b> is a 0 or a 1. A byte has 8 bits. Weights are stored as <b>floating-point</b> numbers: a sign, an exponent (how large) and a fraction (which exact digits).`],
 ['rule', 'The usual formats', R`<table class="t"><thead><tr><th>Format</th><th>Bytes</th><th>Exponent bits</th><th>Fraction bits</th><th>Character</th></tr></thead><tbody>
<tr><td>fp32</td><td>4</td><td>8</td><td>23</td><td>exact and wide</td></tr>
<tr><td>fp16</td><td>2</td><td>5</td><td>10</td><td>largest value 65,504; overflows easily</td></tr>
<tr><td>bf16</td><td>2</td><td>8</td><td>7</td><td>range of fp32, fewer digits</td></tr>
<tr><td>int8</td><td>1</td><td>–</td><td>–</td><td>256 levels</td></tr>
<tr><td>4-bit</td><td>0.5</td><td>–</td><td>–</td><td>16 levels</td></tr></tbody></table>`],
 ['an', R`A price tag. fp32 writes every cent. bf16 writes “about 1,300”. A 4-bit tag has only 16 stickers to choose from.`],
 ['ex', 'When small updates vanish', R`bf16 has 7 fraction bits. Just above 1 its next value is $1+2^{-7} = 1.0078$.`, [
   R`Take a weight of exactly $1$ and an update of $0.001$.`,
   R`$1.001$ lies between $1$ and $1.0078$, much closer to $1$.`,
   R`It is rounded back to $1$. The update is lost, and it is lost again at every later step.`,
   R`Therefore the numbers that are <b>trained</b> are often kept in fp32, while the calculations run in bf16.`]],
 ['trap', R`Thinking that fp16 and bf16 are the same because both use 2 bytes. fp16 can overflow to infinity during training, which is why it needs loss scaling. bf16 normally does not.`],
 ['ck', { k: 'num', q: R`How many GB do the weights of a 13B model need in bf16?`, a: 26, l: 'GB',
   hint: R`2 bytes per parameter.`, sol: R`$13\times10^9\cdot2 = 26$ GB.`, miss: [[52, R`That is fp32, with 4 bytes.`], [6.5, R`That is 4-bit, with half a byte.`]] }]
]},
{ id: 'l2', lv: 2, title: 'Quantization by hand', goal: 'Round numbers to a small set of levels and compute the error.', b: [
 ['p', R`<b>Quantization</b> replaces each number by the nearest of a few allowed <b>levels</b>. You store only the number of the level, plus a <b>scale</b> that says how large the levels are.`],
 ['rule', 'Evenly spaced levels', R`For a block of weights with largest size $M$ and whole-number levels from $-7$ to $7$ (this fits into 4 bits):<br>$$\text{scale} = \frac M7, \qquad q = \text{round}\!\left(\frac{w}{\text{scale}}\right), \qquad \hat w = q\cdot\text{scale}$$The error is at most half a scale step.`],
 ['ex', 'Four weights', R`Block: $0.70,\ -0.22,\ 0.04,\ 0.31$.`, [
   R`$M = 0.70$, so the scale is $0.10$.`,
   R`$q$: $7,\ -2,\ 0,\ 3$.`,
   R`Restored: $0.70,\ -0.20,\ 0,\ 0.30$.`,
   R`Errors: $0,\ 0.02,\ -0.04,\ -0.01$. All are below $0.05$ ✓. The small weight $0.04$ disappeared completely.`]],
 ['p', R`Quantize in small <b>blocks</b> (often 64 weights) and give each its own scale. Otherwise a single large weight makes the steps coarse for all the others.`],
 ['an', R`Rounding prices to whole euros is fine in a car showroom and terrible in a sweet shop. Each shop needs its own step.`],
 ['trap', R`Assuming that the damage grows evenly with fewer bits. 8 bits are often hardly noticeable, 4 bits are usually acceptable, and below 3 bits quality often drops steeply. Measure on your task.`],
 ['ck', { k: 'num', q: R`A block has largest size $1.4$ and levels from $-7$ to $7$. What is the restored value of $0.53$?`, a: 0.6,
   hint: R`The scale is $1.4/7 = 0.2$. Divide, round, multiply back.`, sol: R`$0.53/0.2 = 2.65$, which rounds to $3$. Restored: $3\cdot0.2 = 0.6$. The error is $0.07$, less than half a step ($0.1$).`,
   miss: [[0.4, R`You rounded down. $2.65$ is closer to $3$.`], [3, R`That is the stored whole number. Multiply it by the scale again.`]] }]
]},
{ id: 'l3', lv: 3, title: 'NF4: levels where the weights are', goal: 'Explain why unevenly spaced levels lose less.', b: [
 ['p', R`Trained weights are not spread evenly. Most lie close to zero, few are large, roughly like a bell curve. Evenly spaced levels waste places in the empty outer regions.`],
 ['rule', '4-bit NormalFloat', R`<b>NF4</b> places its 16 levels so that a bell curve would fill them about equally. Scaled to a maximum of 1:<br>$-1$, $-0.696$, $-0.525$, $-0.395$, $-0.284$, $-0.185$, $-0.091$, $0$, $0.080$, $0.161$, $0.246$, $0.338$, $0.441$, $0.563$, $0.723$, $1$<br>Near zero the steps are about $0.08$, at the edges about $0.28$. Zero itself is exact.`],
 ['viz', 'quant', 'Move the weight and switch between the three sets of levels. Compare the error near zero and near 1.'],
 ['ex', 'Compare on random bell-curve numbers', R`The lab rounds 65,536 random normal numbers and measures the mean squared error.`, [
   R`Blocks of 64: even levels $0.0099$, NF4 $0.0084$. NF4 is about $16\%$ better.`,
   R`One block for all: even $0.0264$, NF4 $0.0138$. About half the error.`,
   R`Reason: a large block contains more extreme values, so its even levels are stretched further apart.`,
   R`Two lessons: NF4 helps, and small blocks help as well. Check with <code>python3 lab.py quant</code>.`]],
 ['an', R`A bus company puts many stops in the centre and few in the countryside. With the same number of stops, the average walk is shorter.`],
 ['trap', R`Seeing NF4 as a calculation format. Nobody multiplies in NF4. The values are restored first.`],
 ['ck', { k: 'choice', q: R`Weights in some layer are spread perfectly evenly between $-1$ and $1$. Which levels fit best?`, o: [
   [R`NF4`, false, R`It has too few levels at the edges for this shape.`],
   [R`Evenly spaced levels`, true, R`If every region is equally full, equal spacing gives the smallest error.`],
   [R`It makes no difference`, false, R`The spacing should follow the distribution.`]],
   hint: R`Put the levels where the numbers are.`, sol: R`NF4 is designed for bell-shaped values. For an even spread, equal spacing is better.` }]
]},
{ id: 'l4', lv: 3, title: 'Scales need memory too', goal: 'Compute the real number of bits per weight.', b: [
 ['p', R`“4-bit” is not the full truth. Each block also stores its scale. QLoRA compresses these scales a second time. This is called <b>double quantization</b>.`],
 ['rule', 'Overhead per weight', R`Block size 64, scale in fp32: $\dfrac{32}{64} = 0.5$ extra bits per weight.<br>Double quantization: scales in 8 bits, and one fp32 scale for each group of 256 of them: $\dfrac{8}{64}+\dfrac{32}{64\cdot256} = 0.127$ extra bits.`],
 ['ex', 'A 7B model in GB', R`Compute both versions.`, [
   R`Without: $4.5$ bits per weight. $7\times10^9\cdot4.5/8 = 3.94$ GB.`,
   R`With: $4.127$ bits. $7\times10^9\cdot4.127/8 = 3.61$ GB.`,
   R`Saving: $0.33$ GB, at almost no loss.`,
   R`For 65B: $33.5$ GB instead of $36.6$ GB. On a 48 GB card this helps to leave room for training.`]],
 ['an', R`You move house with 100 boxes and a label on each. If the labels are thick wooden boards, they fill a box themselves.`],
 ['trap', R`Forgetting that some layers often stay unquantized (output head, norms, embeddings). The real size is a little above the formula.`],
 ['ck', { k: 'num', q: R`Blocks of 128 weights with one fp16 scale each. How many extra bits per weight?`, a: 0.125,
   hint: R`16 bits spread over 128 weights.`, sol: R`$16/128 = 0.125$.`,
   miss: [[0.25, R`That would be an fp32 scale, $32/128$.`], [8, R`You divided the wrong way round.`]] }]
]},
{ id: 'l5', lv: 2, title: 'What QLoRA really does', goal: 'Separate storage precision from computing precision.', b: [
 ['p', R`LoRA makes the trainable part small, but the frozen base still fills the memory. <b>QLoRA</b> stores this base in 4 bits and trains ordinary LoRA adapters on top.`],
 ['rule', 'Three precisions at once', R`<b>Stored base:</b> 4-bit NF4, frozen.<br><b>Calculation:</b> each block is restored to bf16 for a moment, multiplied, and thrown away.<br><b>Adapters:</b> 16 or 32 bits, trained normally with gradients and optimizer state.<br><br>So “training in 4 bits” is a misleading phrase. Neither the calculation nor the gradients have 4 bits.`],
 ['an', R`Your books are vacuum-packed in the cellar. To read a page you unpack it for a moment. Your notes in the margin are on normal paper.`],
 ['ex', 'Follow one forward pass', R`Input $x$, stored weight $W_4$, adapters $A$, $B$.`, [
   R`Restore: $W_4 \to \hat W$ in bf16.`,
   R`Main path: $\hat Wx$. Side path: $s\,B(Ax)$.`,
   R`Add them. $\hat W$ is discarded. Only the results needed for the backward pass are kept.`,
   R`Backward: the gradient passes <b>through</b> $\hat W$ to earlier layers, but $\hat W$ itself is never updated. $A$ and $B$ are.`]],
 ['p', R`In the libraries, these settings belong together: <code>load_in_4bit=True</code>, <code>bnb_4bit_quant_type="nf4"</code>, <code>bnb_4bit_use_double_quant=True</code>, <code>bnb_4bit_compute_dtype=torch.bfloat16</code>.`],
 ['trap', R`Choosing QLoRA for speed. Restoring the weights costs time, so it is often <b>slower</b> per step than LoRA on a 16-bit base. Use it when memory is the limit.`],
 ['ck', { k: 'choice', q: R`Which part of a QLoRA run is updated by the optimizer?`, o: [
   [R`The 4-bit base weights`, false, R`They are frozen. An update would also be smaller than one level step.`],
   [R`The adapter matrices A and B`, true, R`They are stored in higher precision, so small updates survive.`],
   [R`Both`, false, R`Only the adapters have gradients.`]],
   hint: R`What does “frozen” mean?`, sol: R`Only $A$ and $B$. The base is read, never written.` }]
]},
{ id: 'l6', lv: 3, title: 'Will it fit', goal: 'Build a memory estimate from its parts.', b: [
 ['p', R`The number of parameters alone cannot tell you whether a run fits. Add up the parts, then check with a short real run.`],
 ['rule', 'The parts', R`<b>Base weights:</b> bytes per weight × number.<br><b>Trainable state:</b> 12 to 16 bytes per trainable number.<br><b>Activations:</b> grow with batch size × sequence length × layers.<br><b>Overhead:</b> framework, buffers, fragmentation, often 1 to 3 GB.`],
 ['viz', 'memory', 'Compare the three methods for 7B, then for 70B. Raise the activation slider to imitate longer sequences.'],
 ['ex', '7B with rank 16', R`Adapter with 42 million numbers at 16 bytes. Assume 4 GB for activations and overhead.`, [
   R`Adapter state: $42\times10^6\cdot16 = 0.67$ GB.`,
   R`LoRA on bf16: $14+0.67+4 = 18.7$ GB. It fits a 24 GB card.`,
   R`QLoRA: $3.61+0.67+4 = 8.3$ GB. It fits a 12 GB card.`,
   R`Full: $84+4 = 88$ GB. It needs a very large card or several.`]],
 ['p', R`Out of memory? Try in this order: shorter sequences (look at your real lengths first), smaller microbatch with accumulation, gradient checkpointing, QLoRA, a smaller model.`],
 ['an', R`Packing a car: the suitcase (weights) has a fixed size. How many passengers and how much shopping (activations) you add is up to you.`],
 ['trap', R`Testing with short examples. The run crashes in hour three, when the longest batch arrives. Start your test with the longest examples.`],
 ['ck', { k: 'num', q: R`13B base in 4 bits at 4.127 bits per weight, 60 million trainable numbers at 16 bytes, 5 GB for activations and overhead. How many GB in total? Give one decimal.`, a: 12.7, l: 'GB',
   hint: R`$13\cdot4.127/8$ for the base.`, sol: R`$6.71+0.96+5 = 12.67 \approx 12.7$ GB.`,
   miss: [[7.7, R`You left out the 5 GB for activations and overhead.`], [32, R`You used 2 bytes per base weight. Here the base has 4 bits.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Trade time for memory', goal: 'Use gradient checkpointing and know its price.', b: [
 ['p', R`The backward pass needs the intermediate results of the forward pass. Keeping all of them costs a lot of memory. <b>Gradient checkpointing</b> keeps only a few and computes the rest again when needed.`],
 ['rule', 'The trade', R`With checkpoints at the borders of layers, only the border values stay in memory. The price is roughly one additional forward pass, so a step takes perhaps 20–40% longer. The result is mathematically the same.<br>If you keep about $\sqrt L$ checkpoints for $L$ equal parts, memory grows with $\sqrt L$ and not with $L$.`],
 ['ex', 'Count for 64 parts', R`Each part produces 100 MB of intermediate results.`, [
   R`Keep everything: $64\cdot100$ MB $= 6.4$ GB.`,
   R`Keep 8 checkpoints. While going backward, rebuild one segment of 8 parts at a time.`,
   R`Peak: about $8+8 = 16$ results, or $1.6$ GB.`,
   R`Four times less, for one extra forward pass.`]],
 ['an', R`Hiking with a map that shows only every tenth junction. For the way back, you walk each short section again to remember it.`],
 ['p', R`Another method is <b>offloading</b>: parts are moved to the main memory and back. QLoRA’s “paged optimizers” do this for the optimizer state during short peaks. Everything that crosses the connection to the graphics card is slow.`],
 ['trap', R`Confusing gradient checkpointing with saving a model checkpoint to disk. They have nothing to do with each other.`],
 ['ck', { k: 'choice', q: R`A run fits comfortably in memory and has gradient checkpointing switched on. What happens if you switch it off?`, o: [
   [R`The model learns something different`, false, R`Apart from tiny rounding effects, the gradients are the same.`],
   [R`Each step gets faster and needs more memory`, true, R`Nothing has to be computed a second time.`],
   [R`The learning rate changes`, false, R`These settings are independent.`]],
   hint: R`What was the price of checkpointing?`, sol: R`You save the repeated forward pass. Use the free memory for speed.` }]
]},
{ id: 'l8', lv: 4, title: 'Why merging into 4 bits is dangerous', goal: 'Show that rounding can swallow an adapter.', b: [
 ['p', R`You trained adapters on a 4-bit base and want a single small file. It is tempting to add $\Delta W$ and round again to 4 bits. But adapter changes are often <b>smaller than half a level step</b>.`],
 ['rule', 'Rounding can delete the update', R`Let $Q$ be rounding with step $h$. If $w$ and $w+\delta$ are closest to the same level, then $Q(w+\delta) = Q(w)$, and the learning is gone. If the update crosses a border, it becomes a jump of a full step $h$, much larger than $\delta$.`],
 ['ex', 'Watch it vanish', R`Step $h = 0.1$, weight $0.52$, update $\delta = 0.02$.`, [
   R`Before: $Q(0.52) = 0.5$.`,
   R`After: $Q(0.54) = 0.5$. No change. The update has vanished.`,
   R`For a weight of $0.54$: $Q(0.54) = 0.5$ and $Q(0.56) = 0.6$. The update of $0.02$ became $0.1$.`,
   R`On average over many weights such errors partly cancel. That is why it sometimes works, and why you must test it.`]],
 ['rule', 'Safe ways', R`1. Serve the 4-bit base and the adapter <b>separately</b>. This is exactly what was trained.<br>2. Merge into the <b>16-bit</b> base, then quantize with a method made for use at inference, then <b>evaluate again</b>.<br>In case 2 the base differs slightly from the one used in training ($W$ instead of its rounded version), so test before and after merging too.`],
 ['an', R`You correct a painting with a fine brush, then photograph it with a camera that knows 16 colours. Your correction may not be in the photo.`],
 ['trap', R`“The merge ran without an error, so it is fine.” A successful file operation says nothing about the answers.`],
 ['ck', { k: 'num', q: R`Step $h = 0.2$, weight $0.47$. What is the smallest positive update $\delta$ that changes the rounded value?`, a: 0.03,
   hint: R`Levels $0.4$ and $0.6$. Where is the border?`, sol: R`The border is at $0.5$, so $\delta \gt 0.03$ moves it to $0.6$. Smaller updates vanish.`,
   miss: [[0.1, R`Half a step is the distance from a level to the border. This weight already lies $0.07$ above its level.`], [0.13, R`That is the distance to the next level. The border comes earlier.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Quantization for serving', goal: 'Tell training formats apart from formats for finished models.', b: [
 ['p', R`NF4 in QLoRA is designed for training. For a finished model other methods exist, often faster and more accurate, because they look at real activations.`],
 ['rule', 'Names you will meet', R`<table class="t"><thead><tr><th>Name</th><th>Idea</th></tr></thead><tbody>
<tr><td>GPTQ</td><td>Quantizes layer by layer and adjusts the remaining weights to balance the error; needs sample data</td></tr>
<tr><td>AWQ</td><td>Protects the weights that matter most for real activations</td></tr>
<tr><td>GGUF</td><td>A file format for llama.cpp with many quantization types; popular on laptops and CPUs</td></tr>
<tr><td>int8 / fp8</td><td>Mild compression with wide hardware support</td></tr>
<tr><td>QAT</td><td>Quantization-aware training: the model practises with the rounding error</td></tr></tbody></table>`],
 ['an', R`Vacuum bags are good for storage. For travelling you want a suitcase with wheels. Both make things small, for different purposes.`],
 ['ex', 'Choose a path', R`A 7B router was trained with QLoRA. It should run on a server with a 16 GB card.`, [
   R`Merge into the 16-bit base: $14$ GB of weights. Too tight for a 16 GB card with a cache.`,
   R`Quantize the merged model to 4 bits with a serving method, using 200 real support messages as sample data (from the training set, never from the test set).`,
   R`Weights: about $4$ GB. This leaves about 10 GB for the cache and many parallel requests.`,
   R`Run the complete evaluation again: total, each category, format. Only then compare speed.`]],
 ['trap', R`Using random web text as sample data for a specialised model. The method then protects the wrong activations.`],
 ['ck', { k: 'choice', q: R`Your 16-bit model scores 91% and the 4-bit version 90%, but the account category falls from 80% to 62%. What do you do?`, o: [
   [R`Ship it, since one point is nothing`, false, R`One category lost 18 points.`],
   [R`Check the account cases, enlarge that test, and try 8 bits or another method`, true, R`Compression can hurt rare cases most. Treat the 4-bit file as a new model.`],
   [R`Retrain the adapter with a higher rank`, false, R`The 16-bit version was fine. The loss came from quantization.`]],
   hint: R`Look at the slices, as in Chapter 1.`, sol: R`Investigate the slice and compare other settings. The evaluated file must be the served file.` }]
]}
  ],
  practice: [
    [1, R`Give the weight size in GB of a 3B model in fp32, bf16, int8 and 4-bit (without overhead).`, R`Bytes: 4, 2, 1, 0.5.`, R`$12$, $6$, $3$ and $1.5$ GB.`],
    [1, R`Correct this sentence: “With QLoRA all calculations are done in 4 bits, so nothing else needs memory.”`, R`Two mistakes.`, R`“With QLoRA the frozen base is <b>stored</b> in 4 bits. Calculations run in a higher precision such as bf16, and adapters, gradients, optimizer state and activations still need memory.”`],
    [2, R`Quantize $0.9, -0.35, 0.1, 0.62$ with levels $-7$ to $7$. Give the scale, the whole numbers, the restored values and the largest error.`, R`The scale is $0.9/7$.`, R`Scale $0.12857$. Ratios: $7, -2.72, 0.78, 4.82$, rounded $7, -3, 1, 5$. Restored: $0.9, -0.386, 0.129, 0.643$. Errors: $0, -0.036, 0.029, 0.023$. The largest size is $0.036$, below half a step ($0.064$) ✓`],
    [2, R`One weight in a block of 64 is ten times larger than all others. What happens to the others with even 4-bit levels, and what helps?`, R`How many levels remain for them?`, R`The scale is $M/7$. All other weights lie within $\pm M/10$, which is less than one step. They become $0$, or in rare cases $\pm1$. Almost all of the information in the block is lost. Helpful: smaller blocks, NF4 (denser near zero, although it also suffers here), storing outliers separately, or methods such as AWQ that rescale first.`],
    [2, R`A 24 GB card. LoRA on a bf16 7B base uses 14 GB for the base and 0.7 GB for the adapter state. Activations take 1.1 GB per 1,000 tokens in a microbatch, plus 1.5 GB overhead. How many tokens fit per microbatch?`, R`Subtract all fixed parts.`, R`$24-14-0.7-1.5 = 7.8$ GB. $7.8/1.1 = 7.09$, so about 7,000 tokens, for example 3 sequences of 2,048 (6,144). Leave a reserve, because the peak varies. (The 1.1 GB is an invented measurement. Measure your own.)`],
    [3, R`Show that the error of even quantization is at most half a step, and compute the average squared error if the position within a step is random.`, R`Integrate $x^2$ from $-h/2$ to $h/2$.`, R`The nearest level is never further away than half the distance between two levels, $h/2$.<br>If the error $x$ is spread evenly over $[-h/2,h/2]$: $\frac1h\int_{-h/2}^{h/2}x^2dx = \frac1h\cdot\frac{2}{3}\left(\frac h2\right)^3 = \frac{h^2}{12}$.<br>One bit more halves $h$, so the average squared error falls to a quarter.`],
    [3, R`Derive that $k$ checkpoints for $L$ parts need about $k+L/k$ stored results, and find the best $k$.`, R`Differentiate, or use $a+b \ge 2\sqrt{ab}$.`, R`The $k$ checkpoints stay in memory, plus the results of the segment being processed ($L/k$ parts). $f(k) = k+L/k$. $f'(k) = 1-L/k^2 = 0$ gives $k = \sqrt L$ with $f = 2\sqrt L$. For $L = 64$: $k = 8$ and $16$ results instead of $64$ ✓`],
    [4, R`Estimate the chance that an update $\delta$ with $0 \lt \delta \lt h$ survives rounding at step $h$, if the weight’s position within a step is random. What is the average change after rounding?`, R`For which positions does a border lie between $w$ and $w+\delta$?`, R`A border is crossed if the distance from $w$ to the next border is less than $\delta$. For a random position this happens with probability $\delta/h$. The rounded value then jumps by $h$, otherwise by $0$.<br>Average change: $\frac\delta h\cdot h = \delta$. So on average the update is right, but it becomes noisy: the variance is $h^2\frac\delta h(1-\frac\delta h) = \delta(h-\delta)$.<br>For $\delta = 0.02$ and $h = 0.1$ the chance is $20\%$, and the standard deviation $\sqrt{0.02\cdot0.08} = 0.04$ is twice the update itself. Merging into 4 bits therefore does not remove the update systematically. It buries it in noise.`],
    [4, R`Plan an experiment that tells you whether to serve (a) the 4-bit base plus adapter or (b) a merged model quantized afterwards. List the conditions, the measurements and the decision rule.`, R`Include the 16-bit version as a reference.`, R`Conditions: (R) 16-bit base plus adapter, (a), (b), and (M) the merged 16-bit model. All use the same test messages, prompts and greedy decoding.<br>Measurements: valid outputs, correct labels in total and per category, pairs that changed compared with R (fixed and broken), time to first token, tokens per second at realistic load, peak memory.<br>Logic: M against R shows the effect of the merge alone. b against M shows the effect of quantization. a is the setup that was trained if you used QLoRA, so its loss should be small.<br>Decision: choose the fastest option for which no category falls by more than the margin agreed before, judged by the paired interval. If the intervals are too wide, enlarge the test set before deciding.`]
  ]
});
}
