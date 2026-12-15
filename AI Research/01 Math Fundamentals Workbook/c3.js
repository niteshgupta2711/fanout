{
COURSE.push({
  id: 'c3', num: '3', title: 'Vectors, matrices and element-wise products', blurb: 'Lists of numbers, the dot product, lengths, matrix products and their shape rule, transposes, and the Hadamard product that powers masks and gates.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Vectors are ordered lists', goal: 'Add vectors and scale them entry by entry, keeping track of what each position means.', b: [
      ['p', R`A <b>vector</b> is an ordered list of numbers, such as $[4, 1]$. Order matters: if position 1 means "hours studied" and position 2 "hours slept", then $[4, 1]$ and $[1, 4]$ describe different students. Each number is an <b>entry</b> (or component); the count of entries is the vector's <b>length</b> in programming, or its <b>dimension</b> in maths.`],
      ['an', R`A vector is a row of labelled jars on a shelf. Adding two shelves pours jar 1 into jar 1, jar 2 into jar 2. Scaling by 3 triples every jar. Swapping jars changes the meaning even if the numbers are the same.`],
      ['rule', 'Vector arithmetic', R`For $\mathbf a = [a_1, \dots, a_n]$ and $\mathbf b = [b_1, \dots, b_n]$ of the <b>same length</b>: $\mathbf a + \mathbf b = [a_1 + b_1, \dots, a_n + b_n]$, and for a number $c$ (a <b>scalar</b>): $c\,\mathbf a = [c a_1, \dots, c a_n]$.`],
      ['ex', 'Combine two vectors', R`Compute $[1, 2] + 2\,[3, -1]$.`, [
        R`Scale first: $2\,[3, -1] = [6, -2]$.`,
        R`Add entry by entry: $[1 + 6, 2 - 2]$.`,
        R`Result: $[7, 0]$ ✓.`]],
      ['trap', R`Adding vectors of different lengths, or whose positions mean different things. $[\text{price}, \text{size}] + [\text{size}, \text{price}]$ is arithmetic nonsense even though the shapes match.`],
      ['ck', { k: 'vec', q: R`Compute $3\,[1, -2, 0] - [2, 1, 4]$.`, a: [1, -7, -4], hint: R`Scale, then subtract entry by entry.`, sol: R`$[3, -6, 0] - [2, 1, 4] = [1, -7, -4]$.`, miss: [[[1, -5, -4], R`Second entry: $-6 - 1 = -7$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The dot product', goal: 'Compute a dot product and read it as a weighted sum.', b: [
      ['p', R`The <b>dot product</b> multiplies matching entries and adds the results. It is the core operation of every neuron: inputs times weights, summed.`],
      ['an', R`A shopping receipt. One vector holds quantities, the other prices. Multiply each quantity by its price and add the lines: the dot product is the total bill.`],
      ['rule', 'Dot product', R`$$\mathbf a\cdot\mathbf b = \sum_{i=1}^{n} a_i b_i = a_1b_1 + \dots + a_nb_n.$$ It needs equal lengths and returns a single number. A neuron computes $\mathbf w\cdot\mathbf x + b$.`],
      ['viz', 'vecs', 'Drag the arrows. The dot product is positive when they point roughly the same way, zero when perpendicular, negative when opposite.', { a: [4, 1], b: [2, 3] }],
      ['ex', 'A tiny neuron', R`Weights $\mathbf w = [4, 1]$, input $\mathbf x = [2, 3]$. Compute $\mathbf w\cdot\mathbf x$.`, [
        R`Matching products: $4\cdot2 = 8$ and $1\cdot3 = 3$.`,
        R`Add: $8 + 3 = 11$.`,
        R`In Python: <code>sum(a * b for a, b in zip(w, x))</code> gives 11 ✓.`]],
      ['trap', R`Trusting <code>zip</code> blindly. Python's <code>zip</code> stops at the shorter list, so <code>zip([4, 1, 7], [2, 3])</code> silently drops the 7. Check lengths first (NumPy and PyTorch raise an error instead).`],
      ['ck', { k: 'num', q: R`Compute $[1, -2, 3]\cdot[4, 0, -1]$.`, a: 1, hint: R`$4 + 0 - 3$.`, sol: R`$1\cdot4 + (-2)\cdot0 + 3\cdot(-1) = 4 + 0 - 3 = 1$.`, miss: [[7, R`$3\cdot(-1) = -3$, not $+3$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Length and distance', goal: 'Compute the Euclidean norm of a vector and the distance between two vectors.', b: [
      ['p', R`The <b>Euclidean norm</b> (or length, or L2 norm) of a vector is its straight-line length from the origin, by Pythagoras. The distance between two vectors is the length of their difference.`],
      ['an', R`Walk 2 blocks east and 3 north. The crow flies the hypotenuse, $\sqrt{2^2 + 3^2}$. That crow's distance is the norm.`],
      ['rule', 'Norm and distance', R`$$\|\mathbf a\| = \sqrt{a_1^2 + \dots + a_n^2} = \sqrt{\mathbf a\cdot\mathbf a},\qquad \operatorname{dist}(\mathbf a, \mathbf b) = \|\mathbf a - \mathbf b\|.$$`],
      ['ex', 'Length of [2, 3]', R`Find $\|[2, 3]\|$.`, [
        R`Square entries: $4$ and $9$.`,
        R`Add: $13$. Root: $\sqrt{13} \approx 3.606$.`,
        R`Check with the dot product: $[2,3]\cdot[2,3] = 13$ ✓.`]],
      ['trap', R`Mixing units. If one entry is in metres and another in millimetres, the norm is dominated by the millimetre entry. That is why features are usually standardised before distances are used.`],
      ['ck', { k: 'num', q: R`Find $\|[1, 2, 2]\|$.`, a: 3, hint: R`$1 + 4 + 4$.`, sol: R`$\sqrt{9} = 3$.`, miss: [[5, R`You added entries ($1 + 2 + 2$). Square them first, then take the root.`], [9, R`Take the square root of 9.`]] }],
      ['ck', { k: 'num', q: R`Distance between $[1, 2]$ and $[4, 6]$?`, a: 5, hint: R`Difference $[3, 4]$.`, sol: R`$\|[3, 4]\| = \sqrt{9 + 16} = 5$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Matrices and their shapes', goal: 'Read a matrix shape as rows × columns and name any entry.', b: [
      ['p', R`A <b>matrix</b> is a rectangular grid of numbers. Its <b>shape</b> is (rows × columns). A row runs across; a column runs down. In data, rows are usually examples and columns are features.`],
      ['an', R`A spreadsheet. Rows are customers; columns are attributes like age and spend. "Shape 100 × 3" means 100 customers, 3 attributes each.`],
      ['rule', 'Notation', R`$A$ of shape $m\times n$ has entries $A_{ij}$: row $i$, column $j$ (row first, always). A vector of length $n$ can be treated as an $n\times1$ column.`],
      ['ex', 'Read the entries', R`$A = \begin{bmatrix} 4 & 1 \\ 0 & 2 \\ 7 & 5 \end{bmatrix}$. Give its shape, $A_{21}$ and $A_{32}$.`, [
        R`3 rows, 2 columns: shape $3\times2$.`,
        R`$A_{21}$: row 2, column 1, which is $0$.`,
        R`$A_{32}$: row 3, column 2, which is $5$ ✓.`]],
      ['trap', R`Reading $A_{21}$ as column 2, row 1. The first index is always the row. In code, <code>A[2, 1]</code> also means row-then-column, but counts from 0.`],
      ['ck', { k: 'choice', q: R`A batch of 32 images, each flattened to 784 pixel values, one image per row. What is the shape?`, o: [
        [R`$32\times784$`, true, R`Rows are examples.`],
        [R`$784\times32$`, false, R`That puts images in columns. Possible, but not "one image per row".`],
        [R`$32\times28$`, false, R`$784 = 28\times28$ pixels; each row holds all 784.`]],
        hint: R`Rows × columns.`, sol: R`One row per image, 784 columns: $32\times784$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Matrix times vector', goal: 'Multiply a matrix by a vector as one dot product per row.', b: [
      ['p', R`Multiplying a matrix by a vector runs one dot product for each row. A layer of neurons is exactly this: each row of the weight matrix is one neuron's weights.`],
      ['an', R`A panel of judges. Each judge (row) has their own weighting of the same performance (the vector). Each produces one score; together they form the output vector.`],
      ['rule', 'Matrix-vector product', R`For $W$ of shape $m\times n$ and $\mathbf x$ of length $n$: $(W\mathbf x)_i = \sum_j W_{ij}x_j$ = (row $i$ of $W$) $\cdot\ \mathbf x$. The result has length $m$.`],
      ['viz', 'matmul', 'Click each output entry to see which row it used.', { A: [[4, 1], [0, 2]], B: [[2], [3]] }],
      ['ex', 'Two neurons', R`$W = \begin{bmatrix} 4 & 1 \\ 0 & 2 \end{bmatrix}$, $\mathbf x = [2, 3]$. Compute $W\mathbf x$.`, [
        R`Row 1: $4\cdot2 + 1\cdot3 = 11$.`,
        R`Row 2: $0\cdot2 + 2\cdot3 = 6$.`,
        R`$W\mathbf x = [11, 6]$ ✓.`]],
      ['trap', R`Using columns of $W$ instead of rows. Using columns here would give $[4\cdot2 + 0\cdot3,\ 1\cdot2 + 2\cdot3] = [8, 8]$, which is $W^\top\mathbf x$, a different product.`],
      ['ck', { k: 'vec', q: R`Compute $\begin{bmatrix} 1 & 2 & 0 \\ -1 & 0 & 3 \end{bmatrix}\begin{bmatrix} 2 \\ 1 \\ 1 \end{bmatrix}$.`, a: [4, 1], l: ['row 1', 'row 2'], hint: R`One dot product per row.`, sol: R`Row 1: $2 + 2 + 0 = 4$. Row 2: $-2 + 0 + 3 = 1$.`, miss: [[[4, -5], R`Row 2: $(-1)(2) + 0 + 3(1) = 1$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Matrix times matrix and the shape rule', goal: 'Predict the shape of a matrix product and compute any entry.', b: [
      ['p', R`A matrix-matrix product is a stack of matrix-vector products, one per column of the right matrix. Every entry is still a row-dot-column.`],
      ['an', R`Dominoes: $(m\times n)$ can touch $(n\times p)$ only if the touching ends match. The matching $n$'s vanish and the outer ends give the result, $(m\times p)$.`],
      ['rule', 'Shape rule and entries', R`$(m\times n)\,(n\times p) \to (m\times p)$. Inner sizes must match. $(AB)_{ij} = \sum_k A_{ik}B_{kj}$ = row $i$ of $A$ $\cdot$ column $j$ of $B$.<br>In general $AB \neq BA$ (often $BA$ is not even defined). But $(AB)C = A(BC)$: products are associative.`],
      ['viz', 'matmul', 'A batch of two examples (rows) through a layer with two outputs. Click each output entry.', { A: [[1, 2, 3], [4, 5, 6]], B: [[1, 0], [0, 2], [-1, 1]] }],
      ['ex', 'One entry', R`For $A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$ and $B = \begin{bmatrix} 1 & 0 \\ 0 & 2 \\ -1 & 1 \end{bmatrix}$, find the shape of $AB$ and the entry in row 2, column 2.`, [
        R`Shapes: $(2\times3)(3\times2) \to 2\times2$.`,
        R`Row 2 of $A$: $[4, 5, 6]$. Column 2 of $B$: $[0, 2, 1]$.`,
        R`Dot: $0 + 10 + 6 = 16$ ✓.`]],
      ['trap', R`Assuming $AB = BA$. Here $BA$ is $(3\times2)(2\times3) = 3\times3$, a different shape altogether. Order in matrix products is never free.`],
      ['ck', { k: 'choice', q: R`$X$ has shape $64\times128$ and $W$ has shape $256\times128$. Which product is defined?`, o: [
        [R`$XW^\top$, shape $64\times256$`, true, R`$(64\times128)(128\times256)$: inner sizes match.`],
        [R`$XW$, shape $64\times128$`, false, R`$(64\times128)(256\times128)$: inner sizes 128 and 256 differ.`],
        [R`$WX$, shape $256\times128$`, false, R`$(256\times128)(64\times128)$: 128 vs 64.`]],
        hint: R`Line up the inner sizes.`, sol: R`$W^\top$ is $128\times256$, so $XW^\top$ is $(64\times128)(128\times256) = 64\times256$. This is exactly how PyTorch's linear layer uses its weight.` }],
      ['ck', { k: 'num', q: R`Same $A$ and $B$: entry in row 1, column 1 of $AB$?`, a: -2, hint: R`Row 1 of $A$ dot column 1 of $B$.`, sol: R`$[1, 2, 3]\cdot[1, 0, -1] = 1 + 0 - 3 = -2$.`, miss: [[4, R`$3\cdot(-1) = -3$, so the sum is $1 - 3 = -2$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Transpose', goal: 'Transpose a matrix, use (AB)ᵀ = BᵀAᵀ, and write a dot product as xᵀy.', b: [
      ['p', R`The <b>transpose</b> $A^\top$ flips a matrix over its diagonal: rows become columns. Shape $m\times n$ becomes $n\times m$.`],
      ['an', R`Turn the spreadsheet on its side: what used to be a row of one customer's attributes now runs down a column.`],
      ['rule', 'Transpose facts', R`$(A^\top)_{ij} = A_{ji}$. $\ (A^\top)^\top = A$. $\ (AB)^\top = B^\top A^\top$ (order reverses). For column vectors, $\mathbf x^\top\mathbf y = \mathbf x\cdot\mathbf y$.`],
      ['ex', 'Transpose and check a product rule', R`Let $A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}$. Write $A^\top$ and its shape.`, [
        R`Row 1 $[1, 2, 3]$ becomes column 1.`,
        R`$A^\top = \begin{bmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{bmatrix}$, shape $3\times2$.`,
        R`Entry check: $(A^\top)_{31} = A_{13} = 3$ ✓.`]],
      ['trap', R`Thinking the transpose undoes a matrix. For $W = \begin{bmatrix} 4 & 1 \\ 0 & 2 \end{bmatrix}$, $W\mathbf x = [11, 6]$ for $\mathbf x = [2, 3]$, but $W^\top[11, 6] = [44, 23]$, not $[2, 3]$. Only <b>orthogonal</b> matrices (rotations and reflections) have $W^\top = W^{-1}$.`],
      ['ck', { k: 'choice', q: R`$A$ is $2\times3$ and $B$ is $3\times4$. What is the shape of $(AB)^\top$, and which product equals it?`, o: [
        [R`$4\times2$, equal to $B^\top A^\top$`, true, R`$(4\times3)(3\times2) = 4\times2$.`],
        [R`$4\times2$, equal to $A^\top B^\top$`, false, R`$A^\top B^\top$ is $(3\times2)(4\times3)$: not defined. The order must reverse.`],
        [R`$2\times4$, equal to $AB$`, false, R`Transposing swaps the shape to $4\times2$.`]],
        hint: R`$(AB)^\top = B^\top A^\top$.`, sol: R`$AB$ is $2\times4$, so its transpose is $4\times2$, equal to $B^\top A^\top$.` }]
    ]},
    { id: 'l8', lv: 2, title: 'The Hadamard product', goal: 'Multiply arrays entry by entry and keep it distinct from the matrix product.', b: [
      ['p', R`The <b>Hadamard product</b> $A\odot B$ multiplies matching entries of two equally shaped arrays. No sums, no mixing: the output has the same shape. Masks, dropout and the gates of LSTMs are all Hadamard products.`],
      ['an', R`A stencil over a painting. Where the stencil is 1 the paint shows; where it is 0 it is blocked. Each spot only cares about the stencil hole directly above it.`],
      ['rule', 'Hadamard versus matrix product', R`$(A\odot B)_{ij} = A_{ij}B_{ij}$. In NumPy and PyTorch, <code>a * b</code> is elementwise and <code>a @ b</code> is the matrix product. Matrix multiplication mixes rows with columns; even when both outputs have the same shape, they usually differ.`],
      ['viz', 'matmul', 'Hadamard: each output entry uses only the matching pair. Click around.', { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]], mode: 'had' }],
      ['ex', 'Same inputs, two products', R`$A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$, $B = \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix}$.`, [
        R`$A\odot B = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}$.`,
        R`$AB = \begin{bmatrix} 1\cdot5 + 2\cdot7 & 1\cdot6 + 2\cdot8 \\ 3\cdot5 + 4\cdot7 & 3\cdot6 + 4\cdot8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}$.`,
        R`Same shape, different numbers ✓.`]],
      ['p', R`<pre class="code"><code>import numpy as np
a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6], [7, 8]])
print(a * b)   # [[ 5 12] [21 32]]  Hadamard
print(a @ b)   # [[19 22] [43 50]]  matrix product</code></pre>`],
      ['trap', R`Plain Python lists follow different rules: <code>[1, 2] * 2</code> gives <code>[1, 2, 1, 2]</code> (repetition), and <code>[1, 2] * [3, 4]</code> is an error. Convert to arrays first.`],
      ['ck', { k: 'vec', q: R`Apply the mask $[1, 0, 1]$ to $[7, -3, 5]$ with a Hadamard product.`, a: [7, 0, 5], hint: R`Multiply position by position.`, sol: R`$[7\cdot1, -3\cdot0, 5\cdot1] = [7, 0, 5]$.`, miss: [[[0, -3, 0], R`A 1 keeps the entry and a 0 removes it; you inverted the mask.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Identity and inverse', goal: 'Use the identity matrix and invert a 2×2 matrix.', b: [
      ['p', R`The <b>identity</b> $I$ has 1s on the diagonal and 0s elsewhere, and leaves every vector unchanged: $I\mathbf x = \mathbf x$. The <b>inverse</b> $A^{-1}$ undoes $A$: $A^{-1}A = I$. Only square matrices with nonzero determinant have one.`],
      ['an', R`$A$ is a combination lock being turned; $A^{-1}$ turns it back. If $A$ squashed two different inputs onto the same output, no turning back can tell them apart: no inverse.`],
      ['rule', '2×2 inverse', R`For $A = \begin{bmatrix} a & b \\ c & d \end{bmatrix}$ with $\det A = ad - bc \neq 0$: $$A^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}.$$ Swap the diagonal, negate the off-diagonal, divide by the determinant.`],
      ['ex', 'Undo a layer', R`Invert $W = \begin{bmatrix} 4 & 1 \\ 0 & 2 \end{bmatrix}$ and recover $\mathbf x$ from $W\mathbf x = [11, 6]$.`, [
        R`$\det W = 8 - 0 = 8$.`,
        R`$W^{-1} = \tfrac18\begin{bmatrix} 2 & -1 \\ 0 & 4 \end{bmatrix} = \begin{bmatrix} 0.25 & -0.125 \\ 0 & 0.5 \end{bmatrix}$.`,
        R`$W^{-1}[11, 6] = [2.75 - 0.75,\ 3] = [2, 3]$ ✓.`]],
      ['trap', R`Computing $A^{-1}$ to solve $A\mathbf x = \mathbf b$ in code. Numerically it is slower and less accurate than a solver (<code>torch.linalg.solve</code>), which never forms the inverse.`],
      ['ck', { k: 'num', q: R`For $A = \begin{bmatrix} 2 & 1 \\ 5 & 3 \end{bmatrix}$, what is the top-left entry of $A^{-1}$?`, a: 3, hint: R`$\det = 6 - 5 = 1$.`, sol: R`$A^{-1} = \begin{bmatrix} 3 & -1 \\ -5 & 2 \end{bmatrix}$, so $3$.`, miss: [[2, R`Swap the diagonal: the top-left becomes $d = 3$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Cost, order and batching', goal: 'Count the work in a matrix product and choose the cheapest order for a chain.', b: [
      ['p', R`Every entry of an $(m\times n)(n\times p)$ product takes $n$ multiplies and about $n$ adds, so the whole product costs about $2mnp$ floating-point operations (FLOPs). Because products are associative, the <b>order</b> of a chain changes the cost but not the answer.`],
      ['an', R`Carrying bricks between three sites. You can move the whole pile twice, or first shrink it to one brick and carry that. Same destination, very different effort.`],
      ['rule', 'Cost and batching', R`• Cost of $(m\times n)(n\times p)$: about $2mnp$ FLOPs.<br>• For a matrix chain applied to a vector, multiply right to left: $A(B\mathbf x)$ costs about $2n^2 + 2n^2$, while $(AB)\mathbf x$ costs about $2n^3 + 2n^2$.<br>• A batch $X$ ($B\times n$, examples in rows) through a layer with weight $W$ ($m\times n$) is $XW^\top + \mathbf b$: one big product instead of $B$ small ones, which is what GPUs do fast.`],
      ['ex', 'Chain order', R`$A$, $B$ are $1000\times1000$ and $\mathbf x$ is $1000\times1$. Compare $(AB)\mathbf x$ and $A(B\mathbf x)$.`, [
        R`$(AB)$: $2\cdot10^9$ FLOPs, then times $\mathbf x$: $2\cdot10^6$.`,
        R`$B\mathbf x$: $2\cdot10^6$, then $A(\cdot)$: $2\cdot10^6$. Total $4\cdot10^6$.`,
        R`About 500× cheaper ✓. Backprop uses this: it multiplies a gradient vector through the chain instead of forming big Jacobian products.`]],
      ['trap', R`Assuming FLOPs are the whole story. Elementwise operations (Hadamard products, activations) do few FLOPs but must read and write every entry, so on GPUs they are often limited by memory traffic, not arithmetic. That is why frameworks fuse them.`],
      ['ck', { k: 'num', q: R`About how many FLOPs does a $(64\times128)(128\times256)$ product take?`, a: 4194304, hint: R`$2mnp$.`, sol: R`$2\cdot64\cdot128\cdot256 = 4{,}194{,}304$.`, miss: [[2097152, R`Count both the multiply and the add: $2mnp$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Compute $2[1, 0, -1] + [3, 3, 3]$ and its Euclidean norm.`, R`Scale, add, then square, sum and root.`, R`$[5, 3, 1]$; norm $\sqrt{25 + 9 + 1} = \sqrt{35} \approx 5.916$.`],
    [1, R`What is the shape of $AB$ if $A$ is $5\times2$ and $B$ is $2\times7$? Is $BA$ defined?`, R`Inner sizes must match.`, R`$AB$ is $5\times7$. $BA$ is $(2\times7)(5\times2)$: $7 \neq 5$, not defined.`],
    [2, R`Compute $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$. What did the right matrix do?`, R`Each output column is $A$ times one column of the right matrix.`, R`$\begin{bmatrix} 2 & 1 \\ 4 & 3 \end{bmatrix}$. Multiplying on the right by this permutation swapped the columns of $A$.`],
    [2, R`For $\mathbf a = [1, 2]$, $\mathbf b = [3, 4]$, compute $\mathbf a^\top\mathbf b$ and $\mathbf a\mathbf b^\top$ (as columns).`, R`One is $1\times1$, the other $2\times2$.`, R`$\mathbf a^\top\mathbf b = 11$ (inner product). $\mathbf a\mathbf b^\top = \begin{bmatrix} 3 & 4 \\ 6 & 8 \end{bmatrix}$ (outer product, rank 1).`],
    [2, R`A dropout mask $[1, 0, 1, 1]$ is applied to activations $[0.5, 2, -1, 3]$ and the kept values are scaled by $1/0.75$. Give the result.`, R`Hadamard product, then scale.`, R`$[0.5, 0, -1, 3]/0.75 \approx [0.667, 0, -1.333, 4]$. The scaling keeps the expected activation unchanged.`],
    [3, R`Show that $\|\mathbf a + \mathbf b\|^2 = \|\mathbf a\|^2 + 2\,\mathbf a\cdot\mathbf b + \|\mathbf b\|^2$.`, R`Write the norm as a dot product and expand.`, R`$(\mathbf a + \mathbf b)\cdot(\mathbf a + \mathbf b) = \mathbf a\cdot\mathbf a + \mathbf a\cdot\mathbf b + \mathbf b\cdot\mathbf a + \mathbf b\cdot\mathbf b$, and $\mathbf a\cdot\mathbf b = \mathbf b\cdot\mathbf a$.`],
    [3, R`Prove $(AB)^\top = B^\top A^\top$ entrywise.`, R`Compare the $(i, j)$ entries.`, R`$((AB)^\top)_{ij} = (AB)_{ji} = \sum_k A_{jk}B_{ki} = \sum_k (B^\top)_{ik}(A^\top)_{kj} = (B^\top A^\top)_{ij}$.`],
    [3, R`When is $A\odot B = AB$ for $2\times2$ matrices? Give a nontrivial example.`, R`Try diagonal matrices.`, R`For diagonal $A$, $B$ both products are diagonal with entries $a_{ii}b_{ii}$, so they agree, e.g. $\operatorname{diag}(2, 3)$ and $\operatorname{diag}(4, 5)$ give $\operatorname{diag}(8, 15)$ either way. For general matrices they differ.`],
    [4, R`Matrices $A$ ($10\times100$), $B$ ($100\times5$), $C$ ($5\times50$). Compare the FLOPs of $(AB)C$ and $A(BC)$.`, R`Use $2mnp$ for each product.`, R`$(AB)C$: $2\cdot10\cdot100\cdot5 + 2\cdot10\cdot5\cdot50 = 10{,}000 + 5{,}000 = 15{,}000$. $A(BC)$: $2\cdot100\cdot5\cdot50 + 2\cdot10\cdot100\cdot50 = 50{,}000 + 100{,}000 = 150{,}000$. The first order is 10× cheaper.`],
    [4, R`Show that a matrix with orthonormal columns $Q$ ($n\times n$) preserves lengths: $\|Q\mathbf x\| = \|\mathbf x\|$. Why do some architectures initialise weights orthogonally?`, R`Use $\|\mathbf v\|^2 = \mathbf v^\top\mathbf v$ and $Q^\top Q = I$.`, R`$\|Q\mathbf x\|^2 = \mathbf x^\top Q^\top Q\mathbf x = \mathbf x^\top\mathbf x$. Since lengths are preserved through each layer, signals (and, by the same argument with $Q^\top$, gradients) neither explode nor vanish at initialisation, which helps very deep or recurrent networks train.`]
  ]
});
}
