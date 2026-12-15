{
COURSE.push({
  id: 'c3', num: '3', title: 'Reshaping, views and memory', blurb: 'reshape and -1, flatten, squeeze and unsqueeze, how strides map indices to memory, views that share storage, why view fails after a transpose, contiguous versus clone, splitting attention heads, and stride-0 expansion.',
  lessons: [
    { id: 'l1', lv: 1, title: 'reshape and the -1 placeholder', goal: 'Reshape a tensor to a new shape with the same element count, letting PyTorch infer one axis.', b: [
      ['p', R`<code>reshape</code> regroups the same elements, in the same reading order, into a new shape. The element count cannot change. One axis may be <code>-1</code>, meaning "whatever makes the count work".`],
      ['an', R`24 eggs. They can go in a $4\times6$ tray or a $2\times3\times4$ stack of trays, but never 25 cups.`],
      ['rule', 'Reshape', R`New shape must have the same product as the old. <code>-1</code> is allowed once and is computed as numel divided by the product of the other sizes. <code>reshape(-1)</code> flattens to 1-D.`],
      ['p', R`<pre class="code"><code>x = torch.arange(24)
print(x.reshape(4, 6).shape)      # torch.Size([4, 6])
print(x.reshape(2, -1, 4).shape)  # torch.Size([2, 3, 4])
x.reshape(5, -1)   # RuntimeError: shape '[5, -1]' is invalid for input of size 24</code></pre>`],
      ['ex', 'Batch of sequences to a token list', R`Hidden states $(B, T, C) = (4, 16, 32)$ need to be $(B\cdot T, C)$ for a loss.`, [
        R`<code>h.reshape(-1, 32)</code>.`,
        R`$-1 = 4\cdot16\cdot32/32 = 64$.`,
        R`Shape $(64, 32)$ ✓: every token is now a row.`]],
      ['trap', R`Using two <code>-1</code>s. The size would be ambiguous, so PyTorch raises an error.`],
      ['ck', { k: 'num', q: R`<code>torch.zeros(3, 8, 5).reshape(6, -1, 2)</code>: what does the <code>-1</code> become?`, a: 10, hint: R`$120/(6\cdot2)$.`, sol: R`$3\cdot8\cdot5 = 120$; $120/12 = 10$.`, miss: [[20, R`Divide by both other sizes, $6\cdot2$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'flatten', goal: 'Flatten all axes after the batch axis into one.', b: [
      ['p', R`Before a fully connected layer, image features $(N, C, H, W)$ are flattened to $(N, C\cdot H\cdot W)$. <code>flatten(start_dim=1)</code> merges every axis from 1 onwards and leaves the batch axis alone.`],
      ['an', R`Unpacking each parcel's contents into one long line, but keeping each parcel's line separate.`],
      ['rule', 'flatten', R`<code>x.flatten()</code>: all axes, 1-D. <code>x.flatten(start_dim=1)</code>: merge axes $1..$ end. <code>nn.Flatten()</code> does <code>start_dim=1</code> by default.`],
      ['p', R`<pre class="code"><code>x = torch.randn(32, 3, 28, 28)
print(x.flatten(start_dim=1).shape)   # torch.Size([32, 2352])
print(x.flatten().shape)              # torch.Size([75264])</code></pre>`],
      ['ex', 'Feature count', R`Why 2352?`, [
        R`$3\cdot28 = 84$.`,
        R`$84\cdot28 = 2352$.`,
        R`So the next layer is <code>nn.Linear(2352, ...)</code> ✓.`]],
      ['trap', R`Calling <code>x.flatten()</code> on a batch and feeding the 1-D result to a linear layer. The batch axis is gone, so the whole batch becomes one giant example.`],
      ['ck', { k: 'num', q: R`Features per example after <code>flatten(start_dim=1)</code> on $(16, 64, 7, 7)$?`, a: 3136, hint: R`$64\cdot7\cdot7$.`, sol: R`$3136$.`, miss: [[50176, R`That includes the batch axis of 16.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'squeeze and unsqueeze', goal: 'Add or remove length-1 axes.', b: [
      ['p', R`<code>unsqueeze(d)</code> inserts an axis of length 1 at position <code>d</code>. <code>squeeze(d)</code> removes axis <code>d</code> if its length is 1. Indexing with <code>None</code> also inserts an axis: <code>v[:, None]</code> is <code>v.unsqueeze(1)</code>.`],
      ['an', R`Putting a single egg into a one-cup carton (unsqueeze) or taking it out again (squeeze). The egg does not change; the packaging does.`],
      ['rule', 'Length-1 axes', R`$(3,)$: <code>unsqueeze(0)</code> $\to (1, 3)$; <code>unsqueeze(1)</code> $\to (3, 1)$; <code>unsqueeze(-1)</code> $\to (3, 1)$.<br>$(1, 3, 1)$: <code>squeeze()</code> $\to (3,)$; <code>squeeze(0)</code> $\to (3, 1)$.`],
      ['ex', 'One image to a model', R`A single image is $(3, 224, 224)$; the model expects a batch.`, [
        R`<code>img.unsqueeze(0)</code>.`,
        R`Shape $(1, 3, 224, 224)$.`,
        R`Output $(1, \text{classes})$; take <code>out[0]</code> or <code>out.squeeze(0)</code> ✓.`]],
      ['trap', R`Calling <code>squeeze()</code> with no argument on model output. If the batch happens to have size 1 (the last batch, or a single-image test), the batch axis disappears too and later indexing breaks. Name the axis: <code>squeeze(-1)</code>.`],
      ['ck', { k: 'choice', q: R`Shape of <code>torch.zeros(1, 5, 1).squeeze()</code>?`, o: [
        [R`$(5,)$`, true, R`All length-1 axes are removed.`],
        [R`$(5, 1)$`, false, R`That is <code>squeeze(0)</code>.`],
        [R`$(1, 5)$`, false, R`That is <code>squeeze(-1)</code> or <code>squeeze(2)</code>.`]],
        hint: R`No argument removes every length-1 axis.`, sol: R`$(5,)$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Strides: how an index finds memory', goal: 'Compute strides of a contiguous tensor and the memory position of an element.', b: [
      ['p', R`A tensor's numbers sit in one flat block of memory, its <b>storage</b>. The <b>strides</b> say how many storage steps to move for +1 along each axis. Element $[i, j]$ lives at $\text{offset} + i\cdot s_0 + j\cdot s_1$. For a freshly created $(2, 3)$ tensor the strides are $(3, 1)$: next column is 1 step, next row is 3 steps.`],
      ['an', R`Seat numbers in a theatre listed as one long sequence. To find row 2, seat 3, you skip a whole row's worth of seats (the row stride) and then step along (the seat stride).`],
      ['rule', 'Strides', R`For a contiguous (row-major) tensor of shape $(n_0, n_1, \dots, n_{k})$: the last stride is 1 and each earlier stride is the product of all later sizes. $(2, 3, 4) \to (12, 4, 1)$. <code>x.stride()</code> and <code>x.storage_offset()</code> show them.`],
      ['viz', 'strides', 'Click any cell: its index, the stride arithmetic and its storage position are shown.', { start: 0 }],
      ['p', R`<pre class="code"><code>x = torch.arange(24).reshape(2, 3, 4)
print(x.stride())      # (12, 4, 1)
print(x[1, 2, 3])      # tensor(23) = 1*12 + 2*4 + 3*1</code></pre>`],
      ['ex', 'Find an element by hand', R`Where in storage is <code>x[1, 0, 2]</code> for the tensor above?`, [
        R`$1\cdot12 + 0\cdot4 + 2\cdot1$.`,
        R`$= 14$.`,
        R`Since <code>x</code> is <code>arange(24)</code>, the value is 14 ✓.`]],
      ['trap', R`Thinking the shape alone determines where elements are. Two tensors with the same shape and storage can read different elements if their strides differ (next lessons).`],
      ['ck', { k: 'choice', q: R`Strides of a contiguous tensor of shape $(5, 6, 7)$?`, o: [
        [R`$(42, 7, 1)$`, true, R`$6\cdot7$, $7$, $1$.`],
        [R`$(1, 5, 30)$`, false, R`That is column-major order, used by Fortran, not PyTorch's default.`],
        [R`$(5, 6, 7)$`, false, R`Those are the sizes.`]],
        hint: R`Each stride is the product of the sizes to its right.`, sol: R`$(42, 7, 1)$.` }],
      ['ck', { k: 'num', q: R`Storage position of <code>x[2, 3, 4]</code> in that $(5, 6, 7)$ contiguous tensor?`, a: 109, hint: R`$2\cdot42 + 3\cdot7 + 4$.`, sol: R`$84 + 21 + 4 = 109$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Views share memory', goal: 'Recognise operations that return views and predict the effect of writing through them.', b: [
      ['p', R`Many operations do not copy: they return a <b>view</b>, a new shape and stride over the same storage. <code>view</code>, <code>reshape</code> (when possible), slicing, <code>transpose</code>, <code>permute</code>, <code>unsqueeze</code> and <code>expand</code> all return views. Writing through a view changes the original.`],
      ['an', R`Two windows onto the same garden. Plant a flower seen through one window and it is there through the other.`],
      ['rule', 'Views', R`<code>y = x.view(6)</code> shares storage with <code>x</code>. <code>y.data_ptr() == x.data_ptr()</code> is <code>True</code> for views at offset 0. <code>y._base is x</code> confirms <code>y</code> is a view.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])
y = x.view(6)
y[0] = 100
print(x)   # tensor([[100,   2,   3], [  4,   5,   6]])
r = x[1]   # a slice is a view too
r[0] = 0
print(x)   # tensor([[100,   2,   3], [  0,   5,   6]])</code></pre>`],
      ['ex', 'Why views are fast', R`Reshaping a 1 GB tensor with <code>view</code>.`, [
        R`No data moves; only shape and stride metadata are created.`,
        R`Time and memory are constant, whatever the tensor size.`,
        R`This is why reshapes in model code are essentially free ✓, unless they force a copy.`]],
      ['trap', R`Taking a row with <code>row = x[0]</code>, editing <code>row</code> for a temporary calculation, and unknowingly editing <code>x</code>. Use <code>x[0].clone()</code> when you need an independent copy.`],
      ['ck', { k: 'choice', q: R`<code>x = torch.zeros(4)</code>; <code>y = x[1:3]</code>; <code>y += 5</code>. What is <code>x</code>?`, o: [
        [R`<code>tensor([0., 5., 5., 0.])</code>`, true, R`The slice is a view; the in-place add writes into x.`],
        [R`<code>tensor([0., 0., 0., 0.])</code>`, false, R`That would need y to be a copy.`],
        [R`<code>tensor([5., 5., 0., 0.])</code>`, false, R`The slice starts at index 1.`]],
        hint: R`Slices are views.`, sol: R`Entries 1 and 2 become 5.` }]
    ]},
    { id: 'l6', lv: 3, title: 'Why view fails after a transpose', goal: 'Explain contiguity and choose between view and reshape.', b: [
      ['p', R`<code>x.T</code> is a view with swapped strides: $(1, 3)$ instead of $(3, 1)$. Read row by row, it visits storage in the order $1, 4, 2, 5, 3, 6$, jumping around. Such a tensor is <b>not contiguous</b>. <code>view</code> can only re-stride, never reorder, so <code>x.T.view(-1)</code> raises an error. <code>reshape</code> makes a copy when it has to.`],
      ['an', R`A book you are reading column by column across pages. You cannot rebind it as one long scroll in that order without retyping (copying) it.`],
      ['rule', 'view vs reshape', R`<code>view</code>: never copies; errors if the requested shape needs reordering. <code>reshape</code>: returns a view when possible, otherwise a copy. <code>x.is_contiguous()</code> tells you whether the reading order matches storage.`],
      ['viz', 'strides', 'Compare x.T with x.T.reshape(-1): the second had to copy into new memory.', { start: 3 }],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])
t = x.T
print(t.stride(), t.is_contiguous())   # (1, 3) False
print(t.reshape(-1).tolist())          # [1, 4, 2, 5, 3, 6]
t.view(-1)   # RuntimeError: view size is not compatible with input tensor's size and stride ...</code></pre>`],
      ['ex', 'Does reshape copy here?', R`<code>x.reshape(3, 2)</code> versus <code>x.T.reshape(6)</code>.`, [
        R`<code>x</code> is contiguous; $(3, 2)$ keeps the reading order: a view, no copy.`,
        R`<code>x.T</code> reads $1, 4, 2, 5, \dots$; no single stride reproduces that in 1-D.`,
        R`So the second reshape copies ✓. Writing into its result would not change <code>x</code>.`]],
      ['trap', R`Relying on <code>reshape</code> to always return a view (or always a copy). It depends on the strides. If you need shared memory, use <code>view</code> (it errors rather than silently copying); if you need independence, use <code>clone</code>.`],
      ['ck', { k: 'vec', q: R`For $x = \begin{bmatrix} 10 & 20 \\ 30 & 40 \end{bmatrix}$, what is <code>x.T.reshape(-1)</code>?`, a: [10, 30, 20, 40], hint: R`Read <code>x.T</code> row by row.`, sol: R`<code>x.T</code> $= \begin{bmatrix} 10 & 30 \\ 20 & 40 \end{bmatrix}$, so $[10, 30, 20, 40]$.`, miss: [[[10, 20, 30, 40], R`That is <code>x.reshape(-1)</code>, ignoring the transpose.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'contiguous() and clone()', goal: 'Know when each makes a copy and what the copy is for.', b: [
      ['p', R`<code>contiguous()</code> returns a tensor whose memory is laid out in reading order: the same tensor if already contiguous, otherwise a fresh copy. <code>clone()</code> always copies, so the result never shares memory with the input. Both are tracked by autograd.`],
      ['an', R`<code>contiguous()</code> tidies a messy shelf only if it is messy. <code>clone()</code> always buys a second shelf and copies everything onto it.`],
      ['rule', 'Use', R`Before <code>view</code> on a permuted tensor: <code>x.permute(...).contiguous().view(...)</code> (or just <code>reshape</code>). For an independent copy to modify: <code>clone()</code>. To also cut it from the autograd graph: <code>x.detach().clone()</code>.`],
      ['ex', 'Is it the same tensor?', R`<code>x = torch.randn(3, 4)</code>.`, [
        R`<code>x.contiguous() is x</code>: <code>True</code> (no work needed).`,
        R`<code>x.T.contiguous().is_contiguous()</code>: <code>True</code>, a copy was made.`,
        R`<code>x.clone() is x</code>: <code>False</code>; new memory every time ✓.`]],
      ['trap', R`Calling <code>.contiguous()</code> expecting an independent copy. If the tensor was already contiguous, you get the same tensor back, and writes go into the original.`],
      ['ck', { k: 'choice', q: R`You need a copy of row 0 of <code>x</code> to modify without touching <code>x</code>. Which works?`, o: [
        [R`<code>x[0].clone()</code>`, true, R`Always a new copy.`],
        [R`<code>x[0].contiguous()</code>`, false, R`A row of a contiguous tensor is already contiguous, so this returns the view itself.`],
        [R`<code>x[0].view(-1)</code>`, false, R`Still a view of x.`]],
        hint: R`Which one always copies?`, sol: R`<code>clone()</code>.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Splitting and merging attention heads', goal: 'Reshape (B, T, C) to (B, H, T, D) and back without scrambling data.', b: [
      ['p', R`Multi-head attention splits each token's $C$ features into $H$ heads of size $D = C/H$. The correct order is: <b>view</b> the last axis as $(H, D)$, then <b>transpose</b> so heads come before tokens. To merge back, reverse both steps.`],
      ['an', R`Each passenger (token) carries $H$ small suitcases (heads). Split each passenger's luggage first, then line up all suitcase-1s together, all suitcase-2s together. Lining up first and splitting after would mix one passenger's bags with another's.`],
      ['rule', 'Split and merge', R`Split: <code>x.view(B, T, H, D).transpose(1, 2)</code> $\to (B, H, T, D)$.<br>Merge: <code>y.transpose(1, 2).contiguous().view(B, T, C)</code> (or <code>.reshape(B, T, C)</code>).`],
      ['p', R`<pre class="code"><code>B, T, C, H = 2, 10, 512, 8
x = torch.randn(B, T, C)
heads = x.view(B, T, H, C // H).transpose(1, 2)
print(heads.shape)           # torch.Size([2, 8, 10, 64])
merged = heads.transpose(1, 2).reshape(B, T, C)
print(torch.equal(merged, x))   # True</code></pre>`],
      ['ex', 'The wrong split', R`What does <code>x.view(B, H, T, D)</code> do?`, [
        R`It cuts the reading order $(T, C)$ for each batch item into $H$ chunks of $T\cdot D$ numbers.`,
        R`Head 1 then contains all $C$ features of the first $T/H$ tokens (when $T$ divides evenly), not the first $D$ features of every token.`,
        R`Shapes are right, meaning is wrong ✗. Always split the feature axis first, then transpose.`]],
      ['trap', R`Merging with <code>.view(B, T, C)</code> straight after the transpose. The tensor is not contiguous, so view raises an error; adding <code>.contiguous()</code> or using <code>reshape</code> fixes it.`],
      ['ck', { k: 'num', q: R`$C = 768$, $H = 12$. Head size $D$?`, a: 64, hint: R`$C/H$.`, sol: R`$768/12 = 64$.` }]
    ]},
    { id: 'l9', lv: 4, title: 'expand and stride 0', goal: 'Use expand to broadcast without copying and know its limits.', b: [
      ['p', R`<code>expand</code> makes a length-1 axis look longer by giving it <b>stride 0</b>: moving along that axis does not move in memory, so every "row" reads the same numbers. This is how broadcasting works without copying. <code>repeat</code>, by contrast, writes real copies.`],
      ['an', R`A hall of mirrors: you see ten copies of the same lamp, but there is only one lamp.`],
      ['rule', 'expand vs repeat', R`<code>b</code> of shape $(3,)$: <code>b.expand(2, 3)</code> has stride $(0, 1)$ and no new memory. <code>b.repeat(2, 1)</code> has shape $(2, 3)$, stride $(3, 1)$ and new memory. Only length-1 (or new leading) axes can be expanded; <code>-1</code> keeps a size.`],
      ['viz', 'strides', 'b.expand(2, 3): both rows read the same three cells.', { start: 6 }],
      ['p', R`<pre class="code"><code>b = torch.tensor([10, 20, 30])
e = b.expand(2, 3)
print(e.stride())                    # (0, 1)
print(e.data_ptr() == b.data_ptr())  # True
r = b.repeat(2, 1)
print(r.stride())                    # (3, 1)</code></pre>`],
      ['ex', 'Writing into an expanded tensor', R`Try <code>e.add_(1)</code> and <code>e[0, 0] = 99</code> on the expanded tensor above.`, [
        R`Pairs of elements of <code>e</code> share one memory cell.`,
        R`<code>e.add_(1)</code> raises an error: more than one element of the written-to tensor refers to a single memory location.`,
        R`<code>e[0, 0] = 99</code> writes one cell, so it succeeds, and changes <code>b[0]</code> and <code>e[1, 0]</code> too. To write safely, <code>clone()</code> or <code>repeat</code> first ✓.`]],
      ['trap', R`Calling <code>.contiguous()</code> on an expanded tensor "to be safe". It materialises every copy, turning a free broadcast into a full allocation.`],
      ['ck', { k: 'num', q: R`<code>torch.randn(1, 64).expand(1000, 64)</code>: what is the stride of axis 0?`, a: 0, hint: R`Expanded axes do not move in memory.`, sol: R`$0$. Axis 1 keeps stride 1.`, miss: [[64, R`That would be a real $(1000, 64)$ copy.`]] }]
    ]}
  ],
  practice: [
    [1, R`Give the shape after each: <code>torch.arange(12).reshape(3, -1)</code>, <code>.unsqueeze(0)</code> on that, then <code>.flatten()</code>.`, R`Track the shape step by step.`, R`$(3, 4)$, then $(1, 3, 4)$, then $(12,)$.`],
    [1, R`Predictions have shape $(N, 1)$; targets $(N,)$. Give two ways to make them match.`, R`Remove or add an axis.`, R`<code>pred.squeeze(-1)</code> to get $(N,)$, or <code>target.unsqueeze(-1)</code> to get $(N, 1)$.`],
    [2, R`Strides of a contiguous $(4, 3, 2)$ tensor, and the storage position of element $[3, 1, 1]$.`, R`Products of sizes to the right.`, R`Strides $(6, 2, 1)$. Position $18 + 2 + 1 = 21$.`],
    [2, R`<code>x = torch.arange(6).reshape(2, 3)</code>. What are the shape and strides of <code>x[:, 1:]</code>, and its storage offset?`, R`A slice keeps strides and shifts the start.`, R`Shape $(2, 2)$, strides $(3, 1)$, offset 1. Not contiguous: it skips a cell after each row.`],
    [2, R`What does <code>x.T.contiguous().stride()</code> return for <code>x</code> of shape $(2, 3)$?`, R`A fresh contiguous $(3, 2)$ tensor.`, R`$(2, 1)$.`],
    [3, R`Shape $(B, T, H, D)$ after <code>view</code>, then <code>transpose(1, 2)</code>. For $B = 1$, $T = 2$, $H = 2$, $D = 3$ and contiguous input, give the strides before and after the transpose.`, R`Before: products of later sizes.`, R`Before: $(12, 6, 3, 1)$. After swapping axes 1 and 2: shape $(1, 2, 2, 3)$, strides $(12, 3, 6, 1)$, not contiguous.`],
    [3, R`Why does <code>x.permute(0, 2, 1).view(B, -1)</code> fail but <code>x.permute(0, 2, 1).reshape(B, -1)</code> work?`, R`Contiguity.`, R`After permute the reading order differs from storage order, so no strides can express the flattened view; view errors. reshape falls back to copying into a contiguous buffer.`],
    [3, R`A function gets a tensor and calls <code>x.view(-1)</code>. A user passes <code>torch.randn(4, 4)[:, :2]</code>. Explain the error and fix the function robustly.`, R`Is a column slice contiguous?`, R`The slice has shape $(4, 2)$ and strides $(4, 1)$, so rows are not adjacent; view cannot flatten it. Use <code>x.reshape(-1)</code> or <code>x.contiguous().view(-1)</code>.`],
    [4, R`Implement "sliding windows of length 3 with step 1" over <code>x = torch.arange(6)</code> without copying, using strides, and say what shape and strides you get.`, R`<code>x.unfold</code> or <code>as_strided</code>.`, R`<code>x.unfold(0, 3, 1)</code> (or <code>x.as_strided((4, 3), (1, 1))</code>) gives <code>[[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]]</code>, shape $(4, 3)$, strides $(1, 1)$: overlapping windows that share memory. Convolutions can be written this way (im2col). Never write into it in place.`],
    [4, R`Memory: a KV cache stores keys and values for every layer, head and token. For 32 layers, 32 heads, head size 128, 4096 tokens, batch 1, in bf16, how many bytes is it?`, R`$2$ (K and V) $\times$ layers $\times$ heads $\times$ tokens $\times$ D $\times$ 2 bytes.`, R`$2\cdot32\cdot32\cdot4096\cdot128\cdot2 = 2^{31} \approx 2.1$ GB. Grouped-query attention shares K and V across heads to shrink this.`]
  ]
});
}
