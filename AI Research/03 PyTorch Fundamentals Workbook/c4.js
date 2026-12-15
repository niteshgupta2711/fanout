{
COURSE.push({
  id: 'c4', num: '4', title: 'Indexing, cat and stack', blurb: 'Picking elements, rows and columns, slices that keep or drop axes, boolean masks and torch.where, integer-array indexing, which results are views, joining with cat and stack, per-row picks with gather, and efficient accumulation.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Picking elements, rows and columns', goal: 'Index a 2-D tensor by position, including negative positions and whole rows or columns.', b: [
      ['p', R`Indexing counts from 0. <code>x[i, j]</code> is one element; <code>x[i]</code> is row $i$; <code>x[:, j]</code> is column $j$ (the colon means "every row"). Negative indices count from the end: <code>-1</code> is the last.`],
      ['an', R`Seats in a cinema: row then seat number, starting from 0. "Last row" is row $-1$ whichever cinema you are in.`],
      ['rule', 'Basic indexing', R`For $x = \begin{bmatrix} 10 & 11 & 12 \\ 20 & 21 & 22 \end{bmatrix}$: <code>x[0, 1]</code> $= 11$; <code>x[-1]</code> $= [20, 21, 22]$; <code>x[:, 1]</code> $= [11, 21]$.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[10, 11, 12], [20, 21, 22]])
print(x[0, 1])        # tensor(11)
print(x[-1])          # tensor([20, 21, 22])
print(x[:, 1])        # tensor([11, 21])
print(x[0][1])        # tensor(11)  works, but makes an extra view</code></pre>`],
      ['ex', 'The corner', R`Bottom-right element of <code>x</code>.`, [
        R`Last row: index $-1$ (or 1).`,
        R`Last column: index $-1$ (or 2).`,
        R`<code>x[-1, -1]</code> $= 22$ ✓.`]],
      ['trap', R`Counting from 1. <code>x[1]</code> is the <b>second</b> row, $[20, 21, 22]$.`],
      ['ck', { k: 'num', q: R`<code>x[1, -2]</code> for the $x$ above?`, a: 21, hint: R`Second row, second-to-last column.`, sol: R`Row $[20, 21, 22]$, position $-2$: $21$.`, miss: [[11, R`Row index 1 is the second row.`], [20, R`$-2$ is the second-to-last, not the first.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Slices: start, stop, step', goal: 'Take ranges of rows and columns with start:stop:step.', b: [
      ['p', R`A slice <code>a:b</code> takes positions $a$ up to but not including $b$. Missing ends mean "from the start" or "to the end". A third number is the step. PyTorch does not support negative steps; use <code>flip</code> to reverse.`],
      ['an', R`Cutting a loaf: from slice $a$ up to (not including) slice $b$, optionally every second slice.`],
      ['rule', 'Slices', R`<code>x[:, 1:]</code> $= \begin{bmatrix} 11 & 12 \\ 21 & 22 \end{bmatrix}$; <code>x[:, ::2]</code> $= \begin{bmatrix} 10 & 12 \\ 20 & 22 \end{bmatrix}$; <code>x[:, :-1]</code> drops the last column; <code>x.flip(1)</code> reverses the columns.`],
      ['ex', 'Every second token, starting from the second', R`A sequence <code>s</code> of length 10. Take positions $1, 3, 5, 7, 9$.`, [
        R`Start at 1, go to the end, step 2.`,
        R`<code>s[1::2]</code>.`,
        R`Five elements ✓.`]],
      ['trap', R`Writing <code>x[::-1]</code> as in NumPy. PyTorch raises an error ("step must be greater than zero"); use <code>x.flip(0)</code>, which makes a copy.`],
      ['ck', { k: 'vec', q: R`<code>x[1, ::2]</code> for the $x$ above?`, a: [20, 22], hint: R`Row 1, every second column.`, sol: R`$[20, 22]$.`, miss: [[[10, 12], R`Row index 1 is the second row.`]] }],
      ['ck', { k: 'num', q: R`How many elements in <code>torch.arange(20)[3:15:4]</code>?`, a: 3, hint: R`List the positions.`, sol: R`$3, 7, 11$ (15 is excluded): 3.`, miss: [[4, R`15 is excluded, so the next position would be 15, not kept.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'An integer drops an axis, a slice keeps it', goal: 'Predict whether an index result keeps the indexed axis.', b: [
      ['p', R`Indexing an axis with a single integer <b>removes</b> that axis; indexing it with a slice, even one of length 1, <b>keeps</b> it. <code>x[:, 1]</code> is shape $(2,)$; <code>x[:, 1:2]</code> is shape $(2, 1)$. Keeping the axis is often what makes later broadcasting correct.`],
      ['an', R`Asking for "the person in seat 1" gets you a person; asking for "seats 1 to 1" gets you a row of seats that happens to hold one person.`],
      ['rule', 'Axis bookkeeping', R`Result rank = original rank minus the number of integer indices (plus one per <code>None</code>). <code>x[:, 1:2]</code> $= \begin{bmatrix} 11 \\ 21 \end{bmatrix}$ keeps "one feature as a column".`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])
y = x[:, 1:2]
print(y.tolist(), tuple(y.shape))       # [[2], [5]] (2, 1)
print(x[:, 1].tolist(), tuple(x[:, 1].shape))   # [2, 5] (2,)</code></pre>`],
      ['ex', 'Scaling rows by one column', R`Divide each row of <code>x</code> by its first entry.`, [
        R`<code>x / x[:, 0]</code>: $(2, 3)$ with $(2,)$ fails to broadcast (3 vs 2).`,
        R`<code>x / x[:, 0:1]</code>: $(2, 3)$ with $(2, 1)$, one value per row.`,
        R`Row 1 becomes $[1, 2, 3]$, row 2 $[1, 1.25, 1.5]$ ✓.`]],
      ['trap', R`Taking a single column with an integer and then subtracting it from the matrix. For a square matrix the $(n,)$ result broadcasts along rows instead of columns without any error.`],
      ['ck', { k: 'choice', q: R`Shape of <code>x[0:1, :]</code> for $x$ of shape $(2, 3)$?`, o: [
        [R`$(1, 3)$`, true, R`The slice keeps axis 0 with length 1.`],
        [R`$(3,)$`, false, R`That is <code>x[0]</code> or <code>x[0, :]</code>.`],
        [R`$(3, 1)$`, false, R`The kept axis is the first one.`]],
        hint: R`Slice or integer on axis 0?`, sol: R`$(1, 3)$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Boolean masks and torch.where', goal: 'Select or replace elements with a condition.', b: [
      ['p', R`A comparison like <code>x > 15</code> gives a boolean tensor of the same shape. Indexing with it, <code>x[x > 15]</code>, returns the matching elements as a <b>1-D</b> tensor. Assigning through it replaces them in place. <code>torch.where(cond, a, b)</code> builds a new tensor choosing from <code>a</code> or <code>b</code> per element.`],
      ['an', R`A stencil laid over a grid: only the holes show through. Collecting what shows through gives a list, not a grid.`],
      ['rule', 'Masks', R`<code>x[mask]</code>: 1-D copy of the selected elements, in reading order. <code>x[mask] = v</code>: in-place assignment. <code>x.masked_fill(mask, v)</code>: new tensor. <code>torch.where(mask, a, b)</code>: elementwise choice, broadcasting allowed.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[10, 11, 12], [20, 21, 22]])
print(x[x > 15])                       # tensor([20, 21, 22])
print(torch.where(x > 15, x, 0))       # tensor([[ 0,  0,  0], [20, 21, 22]])
print((x % 2 == 0).sum())              # tensor(4)</code></pre>`],
      ['ex', 'ReLU two ways', R`Zero out the negatives of <code>z = torch.tensor([-1., 2., -3., 4.])</code>.`, [
        R`<code>torch.where(z > 0, z, 0.)</code> gives <code>[0., 2., 0., 4.]</code>.`,
        R`Or in place: <code>z[z &lt; 0] = 0</code>.`,
        R`Both equal <code>torch.relu(z)</code> ✓.`]],
      ['trap', R`Expecting <code>x[mask]</code> to keep the original shape. It flattens to 1-D, because the number of selected elements per row can differ.`],
      ['ck', { k: 'num', q: R`How many elements does <code>x[(x > 10) &amp; (x &lt; 22)]</code> have for the $x$ above?`, a: 4, hint: R`Values strictly between 10 and 22.`, sol: R`$11, 12, 20, 21$: 4.`, miss: [[5, R`Both inequalities are strict, so 22 is out.`], [6, R`10 and 22 are excluded.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Indexing with lists of positions', goal: 'Select rows, or individual elements, with integer tensors.', b: [
      ['p', R`Indexing with a list or integer tensor picks those positions in that order, repeats allowed: <code>x[[1, 0]]</code> swaps the rows. Two index lists, one per axis, pair up elementwise: <code>x[[0, 1], [2, 0]]</code> picks $x_{0,2}$ and $x_{1,0}$.`],
      ['an', R`A playlist: list the track numbers in any order, even the same one twice.`],
      ['rule', 'Advanced (integer-array) indexing', R`<code>x[idx]</code> with idx of shape $S$: result shape $S$ + remaining axes. <code>x[rows, cols]</code>: rows and cols broadcast together, one element per pair. The result is always a <b>copy</b>.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[10, 11, 12], [20, 21, 22]])
print(x[[1, 0]].tolist())          # [[20, 21, 22], [10, 11, 12]]
print(x[[0, 1], [2, 0]].tolist())  # [12, 20]
print(x[[0, 0, 1]].shape)          # torch.Size([3, 3])</code></pre>`],
      ['ex', 'Embedding lookup', R`An embedding table <code>E</code> of shape $(1000, 64)$ and token ids <code>ids = torch.tensor([[5, 9, 5]])</code>.`, [
        R`<code>E[ids]</code>: index shape $(1, 3)$ plus the remaining axis 64.`,
        R`Shape $(1, 3, 64)$; rows 0 and 2 are both row 5 of <code>E</code>.`,
        R`This is exactly what <code>nn.Embedding</code> does ✓.`]],
      ['trap', R`Expecting <code>x[[0, 1], [0, 1]]</code> to return the $2\times2$ top-left block. It returns two elements, $x_{0,0}$ and $x_{1,1}$. For a block, use slices <code>x[:2, :2]</code> or <code>x[[0, 1]][:, [0, 1]]</code>.`],
      ['ck', { k: 'vec', q: R`<code>x[[1, 1, 0], [2, 0, 1]]</code> for the $x$ above?`, a: [22, 20, 11], hint: R`Pairs $(1, 2)$, $(1, 0)$, $(0, 1)$.`, sol: R`$[22, 20, 11]$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Which results are views?', goal: 'Predict whether an indexing result shares memory with the original.', b: [
      ['p', R`Basic indexing (integers and slices) returns <b>views</b>: writing into them changes the original. Advanced indexing (integer lists, boolean masks) returns <b>copies</b>. Assignment <i>through</i> an index expression, <code>x[mask] = 0</code>, always writes into <code>x</code>.`],
      ['an', R`A window (view) versus a photograph (copy). Reach through the window and move a chair, and the room changes. Draw on the photograph and the room stays as it was.`],
      ['rule', 'View or copy', R`View: <code>x[0]</code>, <code>x[:, 1:]</code>, <code>x[..., ::2]</code>, <code>x[None]</code>.<br>Copy: <code>x[[0, 1]]</code>, <code>x[x > 0]</code>, <code>x[idx_tensor]</code>.<br>In place on x: <code>x[...] = v</code> with any index.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([1, 2, 3, 4])
v = x[1:3];  v[0] = 0     # view: x is now [1, 0, 3, 4]
c = x[[1, 2]]; c[0] = 99  # copy: x unchanged
x[x > 2] = -1             # in place: x is now [1, 0, -1, -1]
print(x.tolist())         # [1, 0, -1, -1]</code></pre>`],
      ['ex', 'Task 5 from your notes', R`Change one row without changing the source: <code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])</code>.`, [
        R`<code>row = x[-1]</code> would be a view; editing it edits <code>x</code>.`,
        R`<code>row = x[-1].clone()</code>; <code>row[0] = 99</code>.`,
        R`<code>row</code> is <code>[99, 5, 6]</code>; <code>x</code> stays <code>[[1, 2, 3], [4, 5, 6]]</code> ✓.`]],
      ['trap', R`Chaining an advanced index with an assignment, <code>x[[0, 1]][:, 0] = 5</code>. The first index makes a copy and the assignment goes into that temporary copy, so <code>x</code> is unchanged. Write it as one index: <code>x[[0, 1], 0] = 5</code>.`],
      ['ck', { k: 'choice', q: R`<code>x = torch.zeros(3)</code>; <code>y = x[[0, 2]]</code>; <code>y[:] = 1</code>. What is <code>x</code>?`, o: [
        [R`<code>tensor([0., 0., 0.])</code>`, true, R`List indexing made a copy.`],
        [R`<code>tensor([1., 0., 1.])</code>`, false, R`That would need y to be a view.`],
        [R`An error`, false, R`Writing into a copy is allowed.`]],
        hint: R`Basic or advanced indexing?`, sol: R`Unchanged: <code>x[[0, 2]]</code> is a copy.` }]
    ]},
    { id: 'l7', lv: 2, title: 'cat: join along an existing axis', goal: 'Concatenate tensors and predict the result shape.', b: [
      ['p', R`<code>torch.cat</code> glues tensors end to end along an axis that already exists. All other axes must match. The joined axis length is the sum.`],
      ['an', R`Coupling train carriages: the train gets longer, but every carriage must be the same width and height.`],
      ['rule', 'cat', R`<code>torch.cat([a, b], dim=d)</code>: sizes along $d$ add; every other size must be equal. Two $(3,)$ tensors $\to (6,)$. $(2, 3)$ and $(4, 3)$ along dim 0 $\to (6, 3)$.`],
      ['p', R`<pre class="code"><code>a = torch.tensor([[1, 2], [3, 4]])
b = torch.tensor([[5, 6], [7, 8]])
print(torch.cat([a, b]).shape)         # torch.Size([4, 2])
print(torch.cat([a, b], dim=1).tolist())  # [[1, 2, 5, 6], [3, 4, 7, 8]]</code></pre>`],
      ['ex', 'Adding a feature column', R`<code>X</code> is $(100, 5)$. Append a column of ones.`, [
        R`<code>ones = torch.ones(100, 1)</code>: a $(100, 1)$ column, not $(100,)$.`,
        R`<code>torch.cat([X, ones], dim=1)</code>.`,
        R`Shape $(100, 6)$ ✓.`]],
      ['trap', R`Concatenating a $(100,)$ vector with a $(100, 5)$ matrix along dim 1. The ranks differ, so cat raises an error; unsqueeze the vector first.`],
      ['ck', { k: 'choice', q: R`<code>torch.cat([p, q], dim=1)</code> with p $(2, 3)$ and q $(4, 3)$?`, o: [
        [R`Error`, true, R`Along dim 1, the other axis (0) must match: 2 vs 4.`],
        [R`$(6, 3)$`, false, R`That is dim 0.`],
        [R`$(2, 6)$`, false, R`Axis 0 sizes differ, so they cannot be joined side by side.`]],
        hint: R`Which sizes must match?`, sol: R`Error. Along dim 0 it would give $(6, 3)$.` }]
    ]},
    { id: 'l8', lv: 2, title: 'stack: join along a new axis', goal: 'Stack same-shape tensors and choose where the new axis goes.', b: [
      ['p', R`<code>torch.stack</code> needs tensors of exactly the same shape and creates a <b>new</b> axis to hold them. Stacking two $(3,)$ rows gives $(2, 3)$ by default, or $(3, 2)$ with <code>dim=1</code>.`],
      ['an', R`cat couples carriages into one longer train; stack parks the trains side by side on parallel tracks, adding a "which track" axis.`],
      ['rule', 'stack', R`<code>torch.stack(ts, dim=d)</code> = <code>torch.cat([t.unsqueeze(d) for t in ts], dim=d)</code>. Result rank is one more than the inputs.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])
rows = [x[0], x[1]]
print(torch.stack(rows).tolist())       # [[1, 2, 3], [4, 5, 6]]
print(tuple(torch.cat(rows).shape))     # (6,)
print(torch.stack(rows, dim=1).tolist())  # [[1, 4], [2, 5], [3, 6]]</code></pre>`],
      ['ex', 'Building a batch', R`A dataset returns images of shape $(3, 32, 32)$ one at a time; collect 16 into a batch.`, [
        R`They need a new leading axis.`,
        R`<code>torch.stack(images)</code>.`,
        R`Shape $(16, 3, 32, 32)$ ✓. This is what the default DataLoader collate does.`]],
      ['trap', R`Using <code>cat</code> to rebuild a batch from rows taken with <code>x[i]</code>. The rows lost their axis, so cat glues them into one long vector, as task 2 of your notes shows.`],
      ['ck', { k: 'choice', q: R`Shape of <code>torch.stack([a, b, c], dim=1)</code> for three tensors of shape $(4, 5)$?`, o: [
        [R`$(4, 3, 5)$`, true, R`The new axis of length 3 is inserted at position 1.`],
        [R`$(3, 4, 5)$`, false, R`That is <code>dim=0</code>.`],
        [R`$(4, 15)$`, false, R`That is <code>cat(dim=1)</code>.`]],
        hint: R`Insert an axis of length 3 at position 1.`, sol: R`$(4, 3, 5)$.` }]
    ]},
    { id: 'l9', lv: 3, title: 'One pick per row: gather and arange indexing', goal: 'Select one entry per row, such as the logit of each example\'s true class.', b: [
      ['p', R`A loss needs, for each example $b$, the score of its true class $y_b$. Pair a row index <code>arange(B)</code> with the target column indices, or use <code>gather</code> along the class axis.`],
      ['an', R`Each student hands in a ticket naming one question; you collect, from each student's sheet, the answer to their ticketed question.`],
      ['rule', 'Per-row selection', R`<code>logits[torch.arange(B), y]</code>: shape $(B,)$.<br><code>logits.gather(1, y.unsqueeze(1)).squeeze(1)</code>: the same; <code>gather(dim, index)</code> sets <code>out[i][j] = src[i][index[i][j]]</code> for <code>dim=1</code>, with index the same rank as the source.`],
      ['p', R`<pre class="code"><code>logits = torch.tensor([[2., 1., 0.], [0., 3., 1.]])
y = torch.tensor([0, 2])
print(logits[torch.arange(2), y])                 # tensor([2., 1.])
print(logits.gather(1, y.unsqueeze(1)).squeeze(1))  # tensor([2., 1.])</code></pre>`],
      ['ex', 'Cross-entropy by hand', R`Use the picks to compute the mean loss.`, [
        R`<code>lp = logits.log_softmax(dim=1)</code>.`,
        R`<code>loss = -lp[torch.arange(2), y].mean()</code>.`,
        R`Equal to <code>F.cross_entropy(logits, y)</code> ✓.`]],
      ['trap', R`Writing <code>logits[:, y]</code>. That takes columns $y$ for <b>every</b> row: shape $(B, B)$, all pairs instead of one pick per row.`],
      ['ck', { k: 'vec', q: R`<code>logits[torch.arange(2), torch.tensor([1, 1])]</code> for the logits above?`, a: [1, 3], hint: R`Column 1 of row 0 and column 1 of row 1.`, sol: R`$[1, 3]$.`, miss: [[[1, 1], R`That reads row 0 twice; the row index is arange(2).`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Accumulate, then concatenate once', goal: 'Avoid quadratic copying and scatter results efficiently.', b: [
      ['p', R`Each <code>torch.cat</code> allocates a new tensor and copies everything. Growing a tensor one row at a time inside a loop therefore copies $1 + 2 + \dots + n$ rows: quadratic work. Append to a Python list and call <code>cat</code> or <code>stack</code> once. For the reverse problem, adding values into positions given by an index, use <code>index_add_</code> or <code>scatter_add_</code>, which handle repeated indices.`],
      ['an', R`Moving house by carrying everything you own to a bigger van every time you buy a new item, versus buying everything and loading the van once.`],
      ['rule', 'Patterns', R`Collect: <code>parts.append(t)</code> in the loop, <code>torch.cat(parts)</code> after.<br>Histogram/accumulate: <code>out.index_add_(0, idx, src)</code> or <code>out.scatter_add_(0, idx, src)</code>. Plain <code>out[idx] += src</code> loses updates when <code>idx</code> repeats.`],
      ['p', R`<pre class="code"><code>idx = torch.tensor([0, 1, 0])
src = torch.tensor([1., 2., 3.])
a = torch.zeros(2); a[idx] += src
b = torch.zeros(2); b.index_add_(0, idx, src)
print(a.tolist(), b.tolist())   # [3.0, 2.0] [4.0, 2.0]  (a: typically; duplicates are unordered)</code></pre>`],
      ['ex', 'Counting copies', R`Build 1000 rows by <code>out = torch.cat([out, row])</code> each step.`, [
        R`Step $k$ copies $k$ rows.`,
        R`Total $1 + 2 + \dots + 1000 = 500{,}500$ row copies.`,
        R`Collect-then-cat copies 1000 rows: 500× less ✓.`]],
      ['trap', R`Assuming <code>a[idx] += src</code> adds every source value. With repeated indices, the duplicate writes race and only one survives (the result above kept 3 and lost 1).`],
      ['ck', { k: 'num', q: R`Rows copied when growing a tensor to 200 rows by cat-in-a-loop (one row added per step)?`, a: 20100, hint: R`$1 + 2 + \dots + 200$.`, sol: R`$200\cdot201/2 = 20{,}100$.`, miss: [[200, R`Each cat re-copies all existing rows.`], [40000, R`The sum is $n(n+1)/2$, not $n^2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`For <code>x = torch.arange(12).reshape(3, 4)</code>, give <code>x[2]</code>, <code>x[:, -1]</code> and <code>x[1, 1:3]</code>.`, R`x is [[0..3], [4..7], [8..11]].`, R`<code>[8, 9, 10, 11]</code>, <code>[3, 7, 11]</code>, <code>[5, 6]</code>.`],
    [1, R`Shapes of <code>x[0]</code>, <code>x[0:1]</code> and <code>x[:, None, 0]</code> for x of shape $(3, 4)$.`, R`Integers drop, slices keep, None adds.`, R`$(4,)$, $(1, 4)$, $(3, 1)$.`],
    [2, R`Replace every negative entry of a tensor with 0 and every entry above 10 with 10, in one expression.`, R`A built-in, or two wheres.`, R`<code>x.clamp(0, 10)</code>, or <code>torch.where(x &lt; 0, 0, torch.where(x > 10, 10, x))</code>.`],
    [2, R`<code>a</code> is $(5, 3)$, <code>b</code> is $(5, 3)$. Shapes of <code>cat([a, b])</code>, <code>cat([a, b], 1)</code>, <code>stack([a, b])</code>, <code>stack([a, b], 2)</code>.`, R`cat adds, stack inserts.`, R`$(10, 3)$, $(5, 6)$, $(2, 5, 3)$, $(5, 3, 2)$.`],
    [2, R`Select the rows of <code>X</code> ($N\times D$) whose label <code>y</code> ($N$,) equals 3.`, R`A boolean mask on axis 0.`, R`<code>X[y == 3]</code>: shape $(k, D)$ where $k$ counts the matches. A 1-D mask on the first axis keeps the other axes.`],
    [3, R`Top-2 per row: given scores $(B, K)$, return the indices and values of the two largest entries per row, and gather the matching rows of an embedding table <code>E</code> $(K, D)$.`, R`<code>topk</code>, then integer indexing.`, R`<code>vals, idx = scores.topk(2, dim=1)</code> (both $(B, 2)$); <code>E[idx]</code> is $(B, 2, D)$.`],
    [3, R`Write a one-line accuracy computation for logits $(B, K)$ and targets $(B,)$.`, R`argmax along classes, compare, average.`, R`<code>(logits.argmax(dim=1) == y).float().mean()</code>.`],
    [3, R`Count how many times each class 0..4 appears in <code>y = torch.tensor([1, 3, 1, 0, 1])</code> without a Python loop.`, R`<code>bincount</code> or <code>index_add_</code>.`, R`<code>torch.bincount(y, minlength=5)</code> $= [1, 3, 0, 1, 0]$, or <code>torch.zeros(5).index_add_(0, y, torch.ones(5))</code>.`],
    [4, R`Explain why <code>x[[0, 1]][:, 0] = 5</code> leaves <code>x</code> unchanged but <code>x[:2][:, 0] = 5</code> changes it.`, R`View or copy at the first step?`, R`<code>x[[0, 1]]</code> is advanced indexing: a copy, and the assignment writes into that temporary. <code>x[:2]</code> is a slice: a view, so writing into its column 0 writes into x.`],
    [4, R`Gather in 3-D: <code>h</code> is $(B, T, C)$ and <code>last</code> $(B,)$ holds each sequence's last real position. Extract $(B, C)$ hidden states at those positions two ways.`, R`arange on batch; or gather with an index expanded to C.`, R`<code>h[torch.arange(B), last]</code>; or <code>h.gather(1, last.view(B, 1, 1).expand(B, 1, C)).squeeze(1)</code>. This is how sequence classifiers pick the final token's state.`]
  ]
});
}
