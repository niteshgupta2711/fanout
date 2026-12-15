{
COURSE.push({
  id: 'c3', num: '3', title: 'Tensor broadcasting', blurb: 'How arrays of different shapes combine: the right-aligned rule, row versus column offsets, all-pairs tricks, the silent shape bugs, memory costs, and broadcasting inside attention and normalisation.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Adding a vector to every row', goal: 'Predict the result of adding a length-n vector to an (m, n) array.', b: [
      ['p', R`A batch $X$ has two examples (rows) and three features (columns). To add a bias $\mathbf b = [10, 20, 30]$ to every example, you do not need to copy $\mathbf b$ into a second row yourself. NumPy and PyTorch <b>broadcast</b>: they reuse $\mathbf b$ for each row automatically.`],
      ['an', R`A rubber stamp. You stamp the same pattern on every page of a pile; you do not carve a new stamp per page.`],
      ['rule', 'Row-wise broadcast', R`$$\begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} + [10, 20, 30] = \begin{bmatrix} 11 & 22 & 33 \\ 14 & 25 & 36 \end{bmatrix}.$$ Shapes: $(2, 3) + (3,) \to (2, 3)$.`],
      ['viz', 'bcast', 'This is the bias-add case. Then try the other presets and type your own shapes.', { a: '2, 3', b: '3' }],
      ['p', R`<pre class="code"><code>import numpy as np
x = np.array([[1, 2, 3], [4, 5, 6]])
b = np.array([10, 20, 30])
print((x + b).tolist())   # [[11, 22, 33], [14, 25, 36]]
print((x + b).shape)      # (2, 3)</code></pre>`],
      ['ex', 'Subtract a feature mean', R`Subtract the per-feature means $[2.5, 3.5, 4.5]$ from $X$.`, [
        R`Shapes $(2, 3) - (3,)$: compatible.`,
        R`Row 1: $[1 - 2.5, 2 - 3.5, 3 - 4.5] = [-1.5, -1.5, -1.5]$.`,
        R`Row 2: $[1.5, 1.5, 1.5]$. Each column now averages 0 ✓.`]],
      ['trap', R`Assuming broadcasting is a convenience that always does what you meant. It does what the shapes say. Lessons 3 and 6 show shapes that broadcast happily and give the wrong answer.`],
      ['ck', { k: 'vec', q: R`$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} + [10, -1]$: give the second row.`, a: [13, 3], hint: R`The vector is added to each row.`, sol: R`$[3 + 10, 4 - 1] = [13, 3]$.`, miss: [[[13, 14], R`The vector $[10, -1]$ runs along a row, not down a column.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The broadcasting rules', goal: 'Decide whether two shapes broadcast and give the result shape.', b: [
      ['p', R`Broadcasting follows two rules. Line the shapes up from the <b>right</b>. A missing leading axis counts as length 1. Then, axis by axis, the lengths must be equal or one of them must be 1; a length-1 axis is stretched to match.`],
      ['an', R`Parking two trains side by side, buffers aligned at the right-hand end. Each pair of facing carriages must be the same length, or one of them is a tiny one-seat carriage that can be stretched.`],
      ['rule', 'Rules', R`1. Right-align the shapes; pad the shorter on the left with 1s.<br>2. For each axis: equal lengths $\to$ keep; one length is 1 $\to$ use the other; otherwise $\to$ error.<br>Result: the elementwise maximum of the padded shapes.`],
      ['ex', 'Three-way check', R`$(8, 1, 6, 1)$ with $(7, 1, 5)$.`, [
        R`Pad: $(8, 1, 6, 1)$ and $(1, 7, 1, 5)$.`,
        R`Axis by axis: $8$ vs $1 \to 8$; $1$ vs $7 \to 7$; $6$ vs $1 \to 6$; $1$ vs $5 \to 5$.`,
        R`Result $(8, 7, 6, 5)$ ✓.`]],
      ['trap', R`Aligning from the left. $(2, 3)$ and $(2,)$ look like they share a 2, but right-aligned the 3 meets the 2: error.`],
      ['ck', { k: 'choice', q: R`Do shapes $(4, 3)$ and $(4,)$ broadcast?`, o: [
        [R`No: right-aligned, 3 meets 4.`, true, R`Correct. Reshape the vector to $(4, 1)$ for a per-row offset.`],
        [R`Yes, to $(4, 3)$.`, false, R`That would need left alignment, which is not the rule.`],
        [R`Yes, to $(4, 4)$.`, false, R`Neither 3 nor 4 is 1, so they cannot stretch.`]],
        hint: R`Line them up from the right.`, sol: R`$(4, 3)$ vs $(\cdot, 4)$: last axis 3 vs 4, neither is 1: error.` }],
      ['ck', { k: 'choice', q: R`Result shape of $(5, 1, 3)$ with $(4, 1)$?`, o: [
        [R`$(5, 4, 3)$`, true, R`Pad to $(1, 4, 1)$; then $5, 4, 3$.`],
        [R`$(5, 4, 1)$`, false, R`The last axis: 3 vs 1 gives 3.`],
        [R`Error`, false, R`Every axis pair has an equal length or a 1.`]],
        hint: R`Pad $(4, 1)$ to three axes.`, sol: R`$(5, 1, 3)$ and $(1, 4, 1)$ give $(5, 4, 3)$.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Row offsets versus column offsets', goal: 'Choose shape (n,) or (m, 1) depending on whether an offset belongs to columns or rows.', b: [
      ['p', R`A vector of length 3 broadcasts across rows: one value per <b>column</b> (a feature offset). To give one value per <b>row</b> (an example offset), shape it as a column, $(m, 1)$.`],
      ['an', R`Seasoning a tray of dishes. "More salt in column 2" seasons one kind of dish across every row. "More salt in row 2" seasons every dish on one diner's plate. The shape of the seasoning instruction decides which.`],
      ['rule', 'Two orientations', R`$(m, n) + (n,)$: each column gets its own value. $\ (m, n) + (m, 1)$: each row gets its own value. In PyTorch, <code>v[:, None]</code> or <code>v.unsqueeze(1)</code> turns $(m,)$ into $(m, 1)$.`],
      ['ex', 'Per-example offset', R`Add $100$ to row 1 and $200$ to row 2 of $\begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$.`, [
        R`$[100, 200]$ has shape $(2,)$: right-aligned against 3, an error.`,
        R`Use the column $\begin{bmatrix} 100 \\ 200 \end{bmatrix}$, shape $(2, 1)$.`,
        R`Result $\begin{bmatrix} 101 & 102 & 103 \\ 204 & 205 & 206 \end{bmatrix}$ ✓.`]],
      ['trap', R`Fixing a shape error by transposing the data instead of reshaping the offset. That changes what rows and columns mean for everything downstream.`],
      ['ck', { k: 'vec', q: R`$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} + \begin{bmatrix} 10 \\ -1 \end{bmatrix}$ (a column). Give the second row.`, a: [2, 3], hint: R`Row 2 gets $-1$ everywhere.`, sol: R`$[3 - 1, 4 - 1] = [2, 3]$.`, miss: [[[13, 3], R`That is the row-vector case from lesson 1. A $(2, 1)$ column adds one value per row.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'All pairs from two vectors', goal: 'Build an all-pairs table by combining a column with a row.', b: [
      ['p', R`Combine a column $(m, 1)$ with a row $(n,)$ and both stretch: you get an $(m, n)$ table with every pairing. This is how pairwise differences, distances and outer products are written without loops.`],
      ['an', R`A multiplication table: the row headings run down the side, the column headings along the top, and each cell combines one of each.`],
      ['rule', 'Outer operations', R`$\mathbf a[:, \text{None}] - \mathbf b[\text{None}, :]$ has entries $a_i - b_j$, shape $(m, n)$. With $*$ it is the outer product $\mathbf a\mathbf b^\top$.`],
      ['viz', 'bcast', 'Column (2, 1) minus row (2,): both stretch, giving all four pairs.', { a: '2, 1', b: '2' }],
      ['ex', 'Pairwise differences', R`$\begin{bmatrix} 2 \\ 1 \end{bmatrix} - [1, 4]$.`, [
        R`Shapes $(2, 1)$ and $(2,)$ give $(2, 2)$.`,
        R`Row 1: $[2 - 1, 2 - 4] = [1, -2]$.`,
        R`Row 2: $[1 - 1, 1 - 4] = [0, -3]$ ✓.`]],
      ['trap', R`Expecting $(2, 1) - (2,)$ to give a length-2 vector of differences $[a_1 - b_1, a_2 - b_2]$. It gives all four pairs. If you wanted matching pairs, both must have the same shape.`],
      ['ck', { k: 'vec', q: R`$\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}\cdot[10, 20]$ (elementwise, broadcast). Give the third row.`, a: [30, 60], hint: R`Row 3 is $3\times[10, 20]$.`, sol: R`$[30, 60]$. The whole result is the outer product, shape $(3, 2)$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Reductions with keepdim', goal: 'Keep a reduced axis with length 1 so the result broadcasts back correctly.', b: [
      ['p', R`A reduction (sum, mean, max) along an axis removes it: row means of a $(2, 3)$ array have shape $(2,)$. That shape then broadcasts against columns, not rows. Asking for <code>keepdim=True</code> keeps the axis with length 1, shape $(2, 1)$, which lines up with the rows.`],
      ['an', R`Labelling each row's total on a sticky note. If you stick the notes along the top of the table (shape $(2,)$), they line up with the wrong things. Stick them at the end of each row (shape $(2, 1)$) and every note sits next to its own row.`],
      ['rule', 'keepdim', R`<code>x.mean(dim=1)</code>: shape $(m,)$. $\ $ <code>x.mean(dim=1, keepdim=True)</code>: shape $(m, 1)$. Row centring: <code>x - x.mean(dim=1, keepdim=True)</code>.`],
      ['ex', 'Centre each row', R`$x = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$.`, [
        R`Row means with keepdim: $\begin{bmatrix} 2 \\ 5 \end{bmatrix}$, shape $(2, 1)$.`,
        R`Subtract: $\begin{bmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \end{bmatrix}$.`,
        R`Each row now averages 0 ✓.`]],
      ['trap', R`For a square array, forgetting keepdim gives no error. For a $3\times3$ $x$, <code>x - x.mean(dim=1)</code> subtracts the row means along columns: wrong numbers, right shape.`],
      ['ck', { k: 'vec', q: R`Centre the rows of $\begin{bmatrix} 0 & 4 \\ 10 & 20 \end{bmatrix}$. Give the second row.`, a: [-5, 5], hint: R`Row 2's mean is 15.`, sol: R`$[10 - 15, 20 - 15] = [-5, 5]$.` }]
    ]},
    { id: 'l6', lv: 3, title: 'The silent (N,) versus (N, 1) bug', goal: 'Spot a loss that is wrong because predictions and targets broadcast into an N × N table.', b: [
      ['p', R`A model outputs predictions of shape $(N, 1)$; targets load as $(N,)$. Then <code>pred - target</code> broadcasts to $(N, N)$: every prediction minus every target. The mean of that table is a number, the loss looks plausible, and the model trains badly. No error is ever raised.`],
      ['an', R`Marking each student's test against every other student's answer key, then averaging. You get a grade, but it measures nothing useful.`],
      ['rule', 'Guard', R`Before a loss, make the shapes identical: <code>pred.squeeze(-1)</code> or <code>target.view(-1, 1)</code>, and assert <code>pred.shape == target.shape</code>. PyTorch's <code>mse_loss</code> warns about this mismatch; a hand-written loss does not.`],
      ['viz', 'bcast', 'Predictions (4,) minus targets (4, 1): an unintended 4 × 4 table.', { a: '4', b: '4, 1' }],
      ['ex', 'A perfect model scored badly', R`Predictions $[1, 2, 3]$ as shape $(3,)$, targets $[1, 2, 3]$ as a column $(3, 1)$.`, [
        R`Correctly matched errors would all be $0$, so MSE $= 0$.`,
        R`Broadcast table $p_j - t_i$: rows $[0, 1, 2]$, $[-1, 0, 1]$, $[-2, -1, 0]$.`,
        R`Mean of squares: $(0 + 1 + 4 + 1 + 0 + 1 + 4 + 1 + 0)/9 = 12/9 \approx 1.33$ ✗ for a perfect model.`]],
      ['trap', R`Trusting that "it ran without errors" means the shapes were right. Broadcasting turns many shape bugs into silent wrong answers. Print shapes at every step of new code.`],
      ['ck', { k: 'num', q: R`Batch size 64. Predictions $(64, 1)$, targets $(64,)$. How many entries does <code>pred - target</code> have?`, a: 4096, hint: R`$(64, 1)$ with $(1, 64)$.`, sol: R`Shape $(64, 64)$: $4096$ entries instead of 64.`, miss: [[64, R`It broadcasts to every pair, not matched pairs.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Free to read, not to store', goal: 'Estimate the memory of a broadcast result and choose between expand and repeat.', b: [
      ['p', R`Broadcasting does not copy the inputs: a stretched axis is read again and again from the same memory (a <b>stride</b> of 0, see the PyTorch workbook). But the <b>output</b> is a full, new array. An all-pairs computation can therefore allocate far more memory than its inputs.`],
      ['an', R`A recipe that says "use the same spice jar for every dish" costs no extra spice jars. But you still need a plate for every dish you serve.`],
      ['rule', 'Memory', R`Output elements = product of the result shape. float32 uses 4 bytes per element. <code>expand</code> creates a broadcast view (no copy); <code>repeat</code> materialises copies. Pairwise distances via $(N, 1, D) - (1, N, D)$ need $N^2D$ elements; $\|\mathbf a - \mathbf b\|^2 = \|\mathbf a\|^2 + \|\mathbf b\|^2 - 2\mathbf a\cdot\mathbf b$ needs only $N^2$ (plus one matrix product).`],
      ['ex', 'All pairs of 10,000 embeddings', R`$N = 10{,}000$ vectors with $D = 64$, float32, via the broadcast difference.`, [
        R`Elements: $10^4\cdot10^4\cdot64 = 6.4\times10^9$.`,
        R`Bytes: $\times4 = 2.56\times10^{10} \approx 25.6$ GB.`,
        R`With the dot-product identity: $10^8$ distances, $0.4$ GB ✓. Same answer, 64× less memory.`]],
      ['trap', R`Using <code>repeat</code> to "make the shapes match" before an operation. The operation would have broadcast anyway; repeat just spends memory.`],
      ['ck', { k: 'num', q: R`Shapes $(32, 1, 512)$ and $(1, 128, 512)$ in float32. How many MiB does the sum need? (1 MiB $= 2^{20} = 1{,}048{,}576$ bytes.)`, a: 8, hint: R`Result $(32, 128, 512)$, 4 bytes each.`, sol: R`$32\cdot128\cdot512 = 2^{21}$ elements; $\times4$ bytes $= 2^{23}$ bytes $= 8$ MiB.`, miss: [[2, R`That counts elements (in units of $2^{20}$); multiply by 4 bytes.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Broadcasting inside real models', goal: 'Trace the shapes of masks, normalisation statistics and per-head operations in a transformer.', b: [
      ['p', R`A transformer's attention scores have shape $(B, H, T, T)$: batch, heads, query position, key position. Masks, normalisation and biases are all applied by broadcasting smaller tensors against such shapes.`],
      ['an', R`One stencil, many sheets. A padding mask is cut once per sentence and laid over the score sheet of every head and every query position.`],
      ['rule', 'Common patterns', R`• Padding mask $(B, 1, 1, T)$ added to scores $(B, H, T, T)$: masks key positions for all heads and queries.<br>• Causal mask $(T, T)$ (or $(1, 1, T, T)$): hides future keys for every batch item and head.<br>• LayerNorm: mean and variance over the last axis with keepdim, $(B, T, 1)$, broadcast back over $(B, T, C)$; then scale and shift of shape $(C,)$.<br>• Masks are applied by adding $-\infty$ (or a large negative number) before softmax, so masked weights become 0.`],
      ['viz', 'bcast', 'Scores (2, 8, 5, 5) plus a padding mask (2, 1, 1, 5).', { a: '2, 8, 5, 5', b: '2, 1, 1, 5' }],
      ['ex', 'A padding mask', R`Batch of 2 sentences padded to $T = 4$; sentence 2 has only 3 real tokens. Build its mask row.`, [
        R`Key positions $1, 2, 3$ are real, position 4 is padding.`,
        R`Additive mask for sentence 2: $[0, 0, 0, -\infty]$; for sentence 1: $[0, 0, 0, 0]$. Shape $(2, 1, 1, 4)$.`,
        R`After softmax over keys, every query in sentence 2 gives weight 0 to the padding ✓.`]],
      ['trap', R`Putting the mask on the wrong axis: shape $(B, 1, T, 1)$ masks <b>query</b> rows, not keys. Then padded queries get all $-\infty$ scores, softmax returns NaN, and the NaN spreads through the network.`],
      ['ck', { k: 'choice', q: R`Scores $(B, H, T, T)$. Which mask shape hides certain <b>keys</b> for every head and every query?`, o: [
        [R`$(B, 1, 1, T)$`, true, R`The last axis indexes keys; the 1s broadcast over heads and queries.`],
        [R`$(B, 1, T, 1)$`, false, R`That indexes queries.`],
        [R`$(B, H)$`, false, R`Right-aligned against $(T, T)$, this does not even mean heads.`]],
        hint: R`Which axis indexes keys in $QK^\top$?`, sol: R`Keys are the last axis, so the mask varies along it: $(B, 1, 1, T)$.` }]
    ]}
  ],
  practice: [
    [1, R`Result shape of $(3, 4) + (4,)$, $(3, 4) + (3, 1)$ and $(3, 4) + (3,)$.`, R`Right-align each pair.`, R`$(3, 4)$; $(3, 4)$; error (4 vs 3).`],
    [1, R`$\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} * [2, 3]$ (elementwise).`, R`Each row is multiplied by $[2, 3]$.`, R`$\begin{bmatrix} 2 & 3 \\ 2 & 3 \end{bmatrix}$.`],
    [2, R`Standardise each column of $X$ ($N\times D$): subtract column means and divide by column standard deviations. Give the shapes of the statistics with and without keepdim.`, R`Reduce over dim 0.`, R`<code>X.mean(0)</code> has shape $(D,)$ and broadcasts correctly against $(N, D)$ (one value per column). With keepdim, $(1, D)$, also correct.`],
    [2, R`Compute $[1, 2, 3][:, \text{None}] + [10, 20][\text{None}, :]$.`, R`$(3, 1) + (1, 2)$.`, R`$\begin{bmatrix} 11 & 21 \\ 12 & 22 \\ 13 & 23 \end{bmatrix}$.`],
    [2, R`Softmax over rows of scores $S$ ($B\times K$) by hand: write the stable formula with broadcasting.`, R`Subtract each row's max, keepdim.`, R`<code>e = exp(S - S.max(1, keepdim=True).values)</code>; <code>p = e / e.sum(1, keepdim=True)</code>. Both statistics are $(B, 1)$.`],
    [3, R`Predictions $(N, 1)$ and targets $(N,)$ with $N = 3$, values $[1, 2, 3]$ for both. What does the buggy MSE (mean over the broadcast table) equal for general $N$ when predictions equal targets $1, \dots, N$?`, R`Mean of $(i - j)^2$ over all pairs.`, R`$\tfrac{1}{N^2}\sum_{i,j}(i - j)^2 = \tfrac{N^2 - 1}{6}$. For $N = 3$: $8/6 = 1.33$ ✓.`],
    [3, R`Write squared pairwise distances between rows of $A$ ($N\times D$) and $B$ ($M\times D$) without forming an $(N, M, D)$ tensor.`, R`$\|\mathbf a\|^2 + \|\mathbf b\|^2 - 2\mathbf a\cdot\mathbf b$.`, R`<code>(A**2).sum(1, keepdim=True) + (B**2).sum(1)[None, :] - 2 * A @ B.T</code>: shapes $(N, 1) + (1, M) - (N, M)$. Clamp tiny negatives from rounding to 0.`],
    [3, R`In a batch-norm layer for images $(N, C, H, W)$, statistics are per channel. What shape should the mean have with keepdim, and over which axes is it reduced?`, R`One value per channel.`, R`Reduce over $N, H, W$ (dims 0, 2, 3): shape $(1, C, 1, 1)$, which broadcasts back over $(N, C, H, W)$.`],
    [4, R`Causal attention for $T = 4$: give the additive mask and explain why its shape $(T, T)$ broadcasts against $(B, H, T, T)$.`, R`Query $i$ may see keys $j \le i$.`, R`Mask $M_{ij} = 0$ if $j \le i$, else $-\infty$: lower triangle zeros, upper triangle $-\infty$. Right-aligned, $(T, T)$ pads to $(1, 1, T, T)$, so the same mask applies to every batch item and head.`],
    [4, R`A query row in attention has every key masked (all $-\infty$). What does softmax return, and give two robust fixes.`, R`$e^{-\infty} = 0$ for every entry.`, R`$0/0 = $ NaN for the whole row, which then spreads. Fixes: use a large finite negative (like $-10^9$ or the dtype minimum) instead of $-\infty$; or detect fully masked rows and zero their outputs (some kernels do this), and make sure padded queries are excluded from the loss.`]
  ]
});
}
