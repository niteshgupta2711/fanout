{
COURSE.push({
  id: 'c2', num: '2', title: 'Matrix multiplication and transposes', blurb: 'Elementwise versus matrix products, the shape rule, x @ w.T and nn.Linear, transpose and permute, batched matmul with broadcasting, reshape versus transpose, einsum, and what matmuls cost.',
  lessons: [
    { id: 'l1', lv: 1, title: '* multiplies entries, @ multiplies matrices', goal: 'Tell elementwise multiplication from matrix multiplication and compute both.', b: [
      ['p', R`PyTorch has two multiplications. <code>*</code> is <b>elementwise</b>: it multiplies matching entries and needs matching (or broadcastable) shapes. <code>@</code> is <b>matrix multiplication</b>: each output entry is a dot product of a row of the left matrix with a column of the right.`],
      ['an', R`<code>*</code> is pairing socks: left sock 1 with right sock 1. <code>@</code> is a tasting panel: every judge (row) scores every dish (column), and each score combines all the judge's criteria with all the dish's features.`],
      ['rule', 'Two products', R`$(A * B)_{ij} = A_{ij}B_{ij}$ (same shape). $\quad (A\,@\,B)_{ij} = \sum_k A_{ik}B_{kj}$.`],
      ['viz', 'matmul', 'Matrix product: hover or click an output cell to see which row and column made it.', { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] }],
      ['viz', 'matmul', 'The same matrices, elementwise.', { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]], mode: 'had' }],
      ['p', R`<pre class="code"><code>A = torch.tensor([[1, 2], [3, 4]])
B = torch.tensor([[5, 6], [7, 8]])
print((A * B).tolist())   # [[5, 12], [21, 32]]
print((A @ B).tolist())   # [[19, 22], [43, 50]]</code></pre>`],
      ['ex', 'One entry of A @ B', R`Entry $(2, 1)$ of $A\,@\,B$ above.`, [
        R`Row 2 of $A$: $[3, 4]$. Column 1 of $B$: $[5, 7]$.`,
        R`Dot product: $15 + 28$.`,
        R`$43$ ✓.`]],
      ['trap', R`Writing <code>*</code> when you meant <code>@</code> for square matrices. Both run without error and give different answers.`],
      ['ck', { k: 'vec', q: R`First row of $\begin{bmatrix} 1 & 0 \\ 2 & 1 \end{bmatrix} @ \begin{bmatrix} 3 & 4 \\ 5 & 6 \end{bmatrix}$.`, a: [3, 4], hint: R`Row $[1, 0]$ picks the first row of the right matrix.`, sol: R`$[1\cdot3 + 0\cdot5, 1\cdot4 + 0\cdot6] = [3, 4]$.`, miss: [[[3, 0], R`That is the elementwise product.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The shape rule', goal: 'Predict the output shape of a matrix product or recognise a shape error.', b: [
      ['p', R`For <code>A @ B</code>, the number of columns of $A$ must equal the number of rows of $B$: those are the entries paired in each dot product. The result keeps the outer sizes.`],
      ['an', R`Dominoes: the touching ends must match, and what remains are the two outer ends.`],
      ['rule', 'Shapes', R`$$(m, n)\,@\,(n, p) \to (m, p).$$ If the inner sizes differ, PyTorch raises <code>RuntimeError: mat1 and mat2 shapes cannot be multiplied (2x3 and 2x3)</code>.`],
      ['ex', 'Fixing a shape error', R`<code>x</code> is $(2, 3)$, <code>w</code> is $(2, 3)$. <code>x @ w</code> fails.`, [
        R`Inner sizes: 3 and 2, mismatch.`,
        R`<code>w.T</code> is $(3, 2)$, so <code>x @ w.T</code> is $(2, 3)@(3, 2)$.`,
        R`Result $(2, 2)$ ✓. Whether that is the product you want depends on what the axes mean (next lesson).`]],
      ['trap', R`Transposing whichever tensor makes the error go away. Shapes can line up while pairing the wrong axes; always say what each axis means.`],
      ['ck', { k: 'choice', q: R`Shape of $(5, 4)\,@\,(4, 7)$?`, o: [
        [R`$(5, 7)$`, true, R`Outer sizes.`],
        [R`$(4, 4)$`, false, R`The inner 4s are consumed by the sum.`],
        [R`Error`, false, R`Inner sizes 4 and 4 match.`]],
        hint: R`Keep the outer sizes.`, sol: R`$(5, 7)$.` }],
      ['ck', { k: 'choice', q: R`Which product is valid for <code>a</code> of shape $(3, 2)$ and <code>b</code> of shape $(3, 2)$?`, o: [
        [R`<code>a.T @ b</code>, giving $(2, 2)$`, true, R`$(2, 3)@(3, 2)$.`],
        [R`<code>a @ b</code>`, false, R`Inner sizes 2 and 3 do not match.`],
        [R`<code>a.T @ b.T</code>`, false, R`$(2, 3)@(2, 3)$: inner sizes 3 and 2.`]],
        hint: R`Write each shape.`, sol: R`<code>a.T @ b</code> is $(2, 3)@(3, 2) = (2, 2)$; <code>a @ b.T</code> ($(3, 3)$) also works.` }]
    ]},
    { id: 'l3', lv: 2, title: 'x @ w.T: rows are examples', goal: 'Compute a layer output with inputs in rows and weights stored one row per output.', b: [
      ['p', R`In PyTorch, a batch puts <b>examples in rows</b>: <code>x</code> has shape (batch, in_features). A weight matrix stores <b>one row per output feature</b>: shape (out_features, in_features). Each output is the dot product of an input row with a weight row, which is exactly <code>x @ w.T</code>.`],
      ['an', R`A row of exam papers (inputs) and a row of marking schemes (weight rows). Every paper is marked against every scheme; the transpose just turns the schemes sideways so they line up with the papers.`],
      ['rule', 'Layer product', R`$$\underbrace{x}_{(B,\ \text{in})}\,@\,\underbrace{w^\top}_{(\text{in},\ \text{out})} = \underbrace{y}_{(B,\ \text{out})},\qquad y_{bj} = \mathbf x_b\cdot\mathbf w_j.$$`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1., 2., 3.], [4., 5., 6.]])   # 2 examples, 3 features
w = torch.tensor([[1., 0., -1.], [0., 2., 1.]])  # 2 outputs, 3 features each
print((x @ w.T).tolist())   # [[-2.0, 7.0], [-2.0, 16.0]]</code></pre>`],
      ['viz', 'matmul', 'x times w.T: every example row meets every weight row.', { A: [[1, 2, 3], [4, 5, 6]], B: [[1, 0], [0, 2], [-1, 1]] }],
      ['ex', 'Entry (2, 2)', R`Example 2 $[4, 5, 6]$ with weight row 2 $[0, 2, 1]$.`, [
        R`$4\cdot0 + 5\cdot2 + 6\cdot1$.`,
        R`$0 + 10 + 6$.`,
        R`$16$ ✓, matching the printed output.`]],
      ['trap', R`Computing <code>w @ x.T</code> instead. It gives the transposed answer, shape (out, batch), and every later layer then mixes up examples and features.`],
      ['ck', { k: 'num', q: R`With the same <code>x</code> and <code>w</code>, what is entry $(1, 2)$ of <code>x @ w.T</code>?`, a: 7, hint: R`$[1, 2, 3]\cdot[0, 2, 1]$.`, sol: R`$0 + 4 + 3 = 7$.`, miss: [[-2, R`That is entry $(1, 1)$, using weight row 1.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'nn.Linear', goal: 'Relate nn.Linear to x @ W.T + b and count its parameters.', b: [
      ['p', R`<code>nn.Linear(in_features, out_features)</code> holds a weight of shape (out, in) and a bias of shape (out,). Calling it on <code>x</code> computes <code>x @ W.T + b</code>, the bias broadcasting across the batch. It works on any number of leading axes: only the last axis must equal in_features.`],
      ['an', R`A row of identical calculators, one per output, each with its own dial settings (a weight row) and its own offset (a bias).`],
      ['rule', 'Linear layer', R`$y = xW^\top + b$. Parameters: $\text{in}\cdot\text{out} + \text{out}$. Input $(\dots, \text{in})$ gives output $(\dots, \text{out})$.`],
      ['p', R`<pre class="code"><code>import torch.nn as nn
layer = nn.Linear(3, 2)
print(layer.weight.shape, layer.bias.shape)   # torch.Size([2, 3]) torch.Size([2])
print(sum(p.numel() for p in layer.parameters()))   # 8
x = torch.randn(10, 7, 3)
print(layer(x).shape)                          # torch.Size([10, 7, 2])</code></pre>`],
      ['ex', 'A transformer MLP layer', R`<code>nn.Linear(768, 3072)</code>.`, [
        R`Weights: $768\cdot3072 = 2{,}359{,}296$.`,
        R`Bias: $3072$.`,
        R`Total $2{,}362{,}368$ ✓.`]],
      ['trap', R`Expecting <code>layer.weight</code> to have shape (in, out) as in some textbooks and other libraries. PyTorch stores (out, in); that is why the formula has $W^\top$.`],
      ['ck', { k: 'num', q: R`Parameters of <code>nn.Linear(100, 10)</code>?`, a: 1010, hint: R`$100\cdot10 + 10$.`, sol: R`$1000 + 10 = 1010$.`, miss: [[1000, R`Add the 10 biases.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'transpose, .T, .mT and permute', goal: 'Swap or reorder axes and predict the new shape.', b: [
      ['p', R`<code>transpose(d0, d1)</code> swaps two axes. <code>permute</code> reorders all axes at once. <code>.T</code> is the usual transpose for 2-D tensors; for batches of matrices use <code>.mT</code> or <code>transpose(-2, -1)</code>, which swap only the last two axes.`],
      ['an', R`Rotating a spreadsheet so rows become columns (transpose), or re-sorting the tabs, rows and columns of a whole workbook in a chosen order (permute).`],
      ['rule', 'Axis reordering', R`Shape $(2, 3, 4)$: <code>transpose(1, 2)</code> $\to (2, 4, 3)$; <code>permute(2, 0, 1)</code> $\to (4, 2, 3)$ (new axis $i$ is old axis <code>dims[i]</code>); <code>.mT</code> $\to (2, 4, 3)$. Entry <code>y[a, b, c]</code> of <code>y = x.transpose(1, 2)</code> equals <code>x[a, c, b]</code>.`],
      ['p', R`<pre class="code"><code>x = torch.arange(24).reshape(2, 3, 4)
y = x.transpose(1, 2)
print(y.shape)                 # torch.Size([2, 4, 3])
print(x[1, 2, 3], y[1, 3, 2])  # tensor(23) tensor(23)
print(x.permute(2, 0, 1).shape)   # torch.Size([4, 2, 3])</code></pre>`],
      ['ex', 'Images: channels last to channels first', R`An image batch from a loader is $(N, H, W, C) = (8, 32, 32, 3)$; convolutions want $(N, C, H, W)$.`, [
        R`New order: old axes $0, 3, 1, 2$.`,
        R`<code>x.permute(0, 3, 1, 2)</code>.`,
        R`Shape $(8, 3, 32, 32)$ ✓.`]],
      ['trap', R`Using <code>.T</code> on a 3-D tensor. It reverses <b>all</b> axes, giving $(4, 3, 2)$ from $(2, 3, 4)$, and is deprecated for this reason. Use <code>.mT</code> for "transpose each matrix".`],
      ['ck', { k: 'choice', q: R`Shape of <code>x.permute(1, 2, 0)</code> for <code>x</code> of shape $(5, 6, 7)$?`, o: [
        [R`$(6, 7, 5)$`, true, R`Take old axes 1, 2, 0 in that order.`],
        [R`$(7, 5, 6)$`, false, R`That treats the arguments as where each old axis goes; permute lists which old axis comes first.`],
        [R`$(5, 7, 6)$`, false, R`That is <code>transpose(1, 2)</code>.`]],
        hint: R`New axis $i$ = old axis <code>dims[i]</code>.`, sol: R`$(6, 7, 5)$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'dot, mm, bmm, matmul', goal: 'Choose the right product function for 1-D, 2-D and batched inputs.', b: [
      ['p', R`<code>@</code> is <code>torch.matmul</code>, which adapts to the number of dimensions. The specialised functions refuse anything else, which can be a useful check.`],
      ['an', R`A universal adapter versus single-purpose plugs. The adapter fits everything; the specific plugs refuse the wrong socket, which tells you when something is off.`],
      ['rule', 'Which does what', R`<code>torch.dot(a, b)</code>: two 1-D tensors, scalar result.<br><code>torch.mm(A, B)</code>: 2-D only, no broadcasting.<br><code>torch.bmm(A, B)</code>: 3-D, $(b, n, m)@(b, m, p) \to (b, n, p)$, same batch size.<br><code>torch.matmul</code> / <code>@</code>: 1-D@1-D is a dot product; 2-D@1-D a matrix-vector product; with 3+ dims the leading (batch) axes broadcast.`],
      ['ex', 'Batch times one matrix', R`<code>x</code> is $(10, 3, 4)$, <code>W</code> is $(4, 5)$.`, [
        R`<code>torch.mm</code> and <code>torch.bmm</code> refuse (wrong dims).`,
        R`<code>x @ W</code>: $W$ broadcasts as a batch of one matrix.`,
        R`Result $(10, 3, 5)$ ✓.`]],
      ['trap', R`Expecting <code>torch.dot</code> to work on 2-D tensors like NumPy's <code>np.dot</code>. In PyTorch it only accepts 1-D tensors.`],
      ['ck', { k: 'choice', q: R`Shape of <code>torch.matmul(a, b)</code> for <code>a</code> $(2, 1, 3, 4)$ and <code>b</code> $(5, 4, 6)$?`, o: [
        [R`$(2, 5, 3, 6)$`, true, R`Batch axes $(2, 1)$ and $(5,)$ broadcast to $(2, 5)$; matrices $(3, 4)@(4, 6) = (3, 6)$.`],
        [R`$(2, 1, 3, 6)$`, false, R`The batch axis of length 1 broadcasts against 5.`],
        [R`Error`, false, R`The batch axes are broadcast-compatible.`]],
        hint: R`Split each shape into batch axes and the last two.`, sol: R`$(2, 5, 3, 6)$.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Attention scores: q @ k.transpose(-2, -1)', goal: 'Compute batched multi-head attention scores and their shape.', b: [
      ['p', R`Multi-head attention keeps queries and keys as $(B, H, T, D)$: batch, heads, tokens, head size. Scores need every query dotted with every key within each batch item and head: transpose the keys' last two axes and use <code>@</code>.`],
      ['an', R`Many meeting rooms (batch $\times$ heads), each running the same all-pairs comparison among its $T$ people.`],
      ['rule', 'Batched scores', R`$$\text{scores} = \frac{Q\,@\,K^\top_{\text{last two}}}{\sqrt D}:\quad (B, H, T, D)\,@\,(B, H, D, T) \to (B, H, T, T).$$ Then softmax over the last axis and multiply by $V$: $(B, H, T, T)\,@\,(B, H, T, D) \to (B, H, T, D)$.`],
      ['p', R`<pre class="code"><code>B, H, T, D = 2, 4, 5, 8
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
s = q @ k.transpose(-2, -1) / D ** 0.5
print(s.shape)                          # torch.Size([2, 4, 5, 5])
out = torch.softmax(s, dim=-1) @ v
print(out.shape)                        # torch.Size([2, 4, 5, 8])</code></pre>`],
      ['ex', 'A real size', R`$B = 8$, $H = 12$, $T = 1024$, $D = 64$, float32 scores.`, [
        R`Score shape: $(8, 12, 1024, 1024)$.`,
        R`Elements: $8\cdot12\cdot1024^2 \approx 1.0\times10^8$.`,
        R`At 4 bytes: about $403$ MB for one layer's scores ✓. Fused kernels (FlashAttention, <code>F.scaled_dot_product_attention</code>) avoid storing them.`]],
      ['trap', R`Writing <code>k.T</code> on a 4-D tensor. It reverses all four axes to $(D, T, H, B)$, and the product either fails or silently mixes batch and heads.`],
      ['ck', { k: 'choice', q: R`<code>q</code>, <code>k</code> are $(16, 8, 256, 32)$. Shape of <code>q @ k.transpose(-2, -1)</code>?`, o: [
        [R`$(16, 8, 256, 256)$`, true, R`One score per query-key pair, per batch item and head.`],
        [R`$(16, 8, 32, 32)$`, false, R`That is <code>q.transpose(-2, -1) @ k</code>.`],
        [R`$(16, 8, 256, 32)$`, false, R`That is the shape of q itself, or of the final output.`]],
        hint: R`$(T, D)@(D, T)$.`, sol: R`$(16, 8, 256, 256)$.` }]
    ]},
    { id: 'l8', lv: 3, title: 'reshape is not transpose', goal: 'Show that reshaping keeps reading order while transposing changes it.', b: [
      ['p', R`Both <code>x.reshape(3, 2)</code> and <code>x.T</code> turn a $(2, 3)$ tensor into a $(3, 2)$ one, but they put different numbers in each place. <b>reshape</b> keeps the row-by-row reading order and cuts it into new rows. <b>transpose</b> swaps rows and columns, which changes the reading order.`],
      ['an', R`A sentence written on two lines. Reshape rewraps the same sentence onto three lines. Transpose reads the page column by column: a different sentence.`],
      ['rule', 'Two different (3, 2) tensors', R`$x = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$: $\ $ <code>x.reshape(3, 2)</code> $= \begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{bmatrix}$, $\ $ <code>x.T</code> $= \begin{bmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{bmatrix}$.`],
      ['viz', 'strides', 'Click x.reshape(3, 2) and x.T: same memory, different reading rules.', { start: 2 }],
      ['ex', 'Swapping (T, C) for (C, T)', R`Features <code>f</code> are $(T, C)$; a layer wants $(C, T)$.`, [
        R`<code>f.reshape(C, T)</code> has the right shape but scrambles time and channels together.`,
        R`<code>f.T</code> (or <code>f.transpose(0, 1)</code>) puts channel $c$ of time $t$ at $(c, t)$.`,
        R`Only the transpose preserves meaning ✓.`]],
      ['trap', R`Using <code>reshape</code> or <code>view</code> to "swap" axes because the target shape matches. This is one of the most common silent bugs in tensor code.`],
      ['ck', { k: 'vec', q: R`For $x = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$, give the second row of <code>x.reshape(3, 2)</code>.`, a: [3, 4], hint: R`Read 1 to 6 in order, two per row.`, sol: R`$[3, 4]$.`, miss: [[[2, 5], R`That is the second row of <code>x.T</code>.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'einsum', goal: 'Read and write einsum strings for products, transposes, traces and attention.', b: [
      ['p', R`<code>torch.einsum</code> names every axis with a letter. Letters that appear in the inputs but not in the output are summed over; letters in the output are kept, in the order written. One notation covers dot products, matrix products, batched products, transposes and more.`],
      ['an', R`A recipe that labels every ingredient. Ingredients missing from the final dish were blended in (summed); the ones named in the dish stay as separate layers.`],
      ['rule', 'Common patterns', R`<code>'i,i->'</code> dot product; <code>'ij,jk->ik'</code> matrix product; <code>'ij->ji'</code> transpose; <code>'ii->'</code> trace; <code>'i,j->ij'</code> outer product; <code>'bhqd,bhkd->bhqk'</code> attention scores; <code>'bhqk,bhkd->bhqd'</code> attention output.`],
      ['p', R`<pre class="code"><code>A = torch.tensor([[1., 2.], [3., 4.]])
print(torch.einsum('ii->', A))          # tensor(5.)  trace
print(torch.einsum('ij->ji', A))        # tensor([[1., 3.], [2., 4.]])
q = torch.randn(2, 4, 5, 8); k = torch.randn(2, 4, 5, 8)
print(torch.einsum('bhqd,bhkd->bhqk', q, k).shape)   # torch.Size([2, 4, 5, 5])</code></pre>`],
      ['ex', 'Row-wise dot products', R`<code>a</code> and <code>b</code> are $(N, D)$; you want $[\mathbf a_1\cdot\mathbf b_1, \dots, \mathbf a_N\cdot\mathbf b_N]$.`, [
        R`Keep $n$, sum $d$: <code>einsum('nd,nd->n', a, b)</code>.`,
        R`Equivalent: <code>(a * b).sum(-1)</code>.`,
        R`Not <code>a @ b.T</code>, which computes all $N^2$ pairs and keeps only the diagonal ✓.`]],
      ['trap', R`Assuming einsum is always as fast as a hand-written matmul. It usually dispatches to one, but some strings produce large intermediates; for hot code paths, check the speed and memory.`],
      ['ck', { k: 'num', q: R`<code>torch.einsum('ij,ij->', A, A)</code> for $A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$?`, a: 30, hint: R`Sum of all $A_{ij}^2$.`, sol: R`$1 + 4 + 9 + 16 = 30$: the squared Frobenius norm.`, miss: [[5, R`That is the trace, <code>'ii->'</code>.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'What a matmul costs', goal: 'Count the floating-point operations of a matrix product and of a model forward pass.', b: [
      ['p', R`Each of the $m\cdot p$ outputs of $(m, n)@(n, p)$ needs $n$ multiplies and $n$ adds: $2mnp$ floating-point operations (<b>FLOPs</b>). Because matmuls do so much arithmetic per byte loaded, GPUs run them near peak speed, and almost all of a transformer's compute is matmuls.`],
      ['an', R`A factory's work order: every output item needs $n$ parts fitted and $n$ screws tightened. Count items times work per item.`],
      ['rule', 'FLOP counts', R`$(m, n)@(n, p)$: $2mnp$ FLOPs. A linear layer on $B$ tokens: $2B\cdot\text{in}\cdot\text{out}$. Rule of thumb for a transformer with $N$ parameters: forward $\approx 2N$ FLOPs per token, forward plus backward $\approx 6N$.`],
      ['ex', 'Two 128 × 128 matrices', R`FLOPs of $(128, 128)@(128, 128)$.`, [
        R`$2\cdot128^3$.`,
        R`$128^3 = 2{,}097{,}152$.`,
        R`$4{,}194{,}304$ FLOPs ✓, about 4.2 MFLOP.`]],
      ['trap', R`Assuming small or skinny matmuls also run at peak speed. With little arithmetic per byte (for example a matrix-vector product during token-by-token generation), the GPU waits on memory, and speed is set by bandwidth, not FLOPs.`],
      ['ck', { k: 'num', q: R`FLOPs of <code>nn.Linear(768, 3072)</code> applied to 1000 tokens (ignore the bias)?`, a: 2 * 1000 * 768 * 3072, hint: R`$2\cdot B\cdot\text{in}\cdot\text{out}$.`, sol: R`$2\cdot1000\cdot768\cdot3072 \approx 4.72\times10^9$.`, miss: [[1000 * 768 * 3072, R`Count the adds too: the factor 2.`]] }]
    ]}
  ],
  practice: [
    [1, R`Compute $\begin{bmatrix} 2 & 0 \\ 1 & 3 \end{bmatrix} @ \begin{bmatrix} 1 \\ 4 \end{bmatrix}$ and $\begin{bmatrix} 2 & 0 \\ 1 & 3 \end{bmatrix} * \begin{bmatrix} 1 & 4 \\ 1 & 4 \end{bmatrix}$.`, R`Row-times-column, then entry-by-entry.`, R`$\begin{bmatrix} 2 \\ 13 \end{bmatrix}$ and $\begin{bmatrix} 2 & 0 \\ 1 & 12 \end{bmatrix}$.`],
    [1, R`Which of these products are valid: $(3, 4)@(4, 2)$, $(3, 4)@(3, 4)$, $(4,)@(4, 5)$?`, R`Inner sizes; a 1-D left operand acts as a row.`, R`$(3, 2)$; error; $(5,)$.`],
    [2, R`An <code>nn.Linear(4, 3)</code> receives <code>x</code> of shape $(32, 4)$. Give the shapes of the weight, the bias, <code>x @ W.T</code> and the output.`, R`Weight is (out, in).`, R`Weight $(3, 4)$, bias $(3,)$, product $(32, 3)$, output $(32, 3)$ after the bias broadcasts.`],
    [2, R`<code>x = torch.arange(6).reshape(2, 3)</code>. Write <code>x.T.tolist()</code> and <code>x.reshape(3, 2).tolist()</code>.`, R`x is [[0, 1, 2], [3, 4, 5]].`, R`<code>[[0, 3], [1, 4], [2, 5]]</code> and <code>[[0, 1], [2, 3], [4, 5]]</code>.`],
    [2, R`Convert $(B, C, H, W)$ to $(B, H, W, C)$ with permute.`, R`List the old axes in the new order.`, R`<code>x.permute(0, 2, 3, 1)</code>.`],
    [3, R`Show that $(AB)^\top = B^\top A^\top$ by checking shapes for $A$ $(m, n)$ and $B$ $(n, p)$, and explain why <code>(x @ w.T).T == w @ x.T</code>.`, R`Entry $(j, i)$ of $(AB)^\top$ is $\sum_k A_{ik}B_{kj}$.`, R`$(AB)^\top$ is $(p, m)$; $B^\top A^\top$ is $(p, n)(n, m) = (p, m)$, and entry $(j, i)$ of both is $\sum_k B_{kj}A_{ik}$. With $A = x$, $B = w^\top$: $(xw^\top)^\top = w x^\top$.`],
    [3, R`Write the attention output for <code>q, k, v</code> of shape $(B, H, T, D)$ using only einsum and softmax.`, R`Two einsums.`, R`<code>s = torch.einsum('bhqd,bhkd->bhqk', q, k) / D ** 0.5</code>; <code>p = s.softmax(-1)</code>; <code>out = torch.einsum('bhqk,bhkd->bhqd', p, v)</code>.`],
    [3, R`A GPU does $10^{14}$ FLOP/s on matmuls. Roughly how long does $(8192, 8192)@(8192, 8192)$ take at full speed?`, R`$2n^3$ FLOPs.`, R`$2\cdot8192^3 \approx 1.1\times10^{12}$ FLOPs, so about $0.011$ s, or 11 ms.`],
    [4, R`Training a 7-billion-parameter model on $2\times10^{12}$ tokens: estimate the total FLOPs with the $6N$ rule, and the time on 1000 GPUs at an effective $4\times10^{14}$ FLOP/s each.`, R`$6\cdot N\cdot\text{tokens}$.`, R`$6\cdot7\times10^9\cdot2\times10^{12} = 8.4\times10^{22}$ FLOPs. Cluster rate $4\times10^{17}$ FLOP/s gives $2.1\times10^5$ s $\approx 58$ hours.`],
    [4, R`Matrix-vector products in token-by-token generation are memory-bound. For a $(4096, 4096)$ bf16 weight times one vector, compute the FLOPs, the bytes loaded, and the arithmetic intensity (FLOPs per byte). Why does batching many requests help?`, R`Weights dominate the bytes.`, R`FLOPs $2\cdot4096^2 \approx 3.4\times10^7$; bytes $\approx 4096^2\cdot2 \approx 3.4\times10^7$; intensity $\approx 1$ FLOP/byte, far below the hundreds a GPU needs to be compute-bound. With a batch of $b$ vectors, the same weights are loaded once for $b$ times the work, so intensity rises to about $b$.`]
  ]
});
}
