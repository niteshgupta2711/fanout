{
COURSE.push({
  id: 'c5', num: '5', title: 'Jacobians and matrix calculus', blurb: 'Derivatives of functions with many outputs, how they chain, and the vector-Jacobian products that backprop really computes for linear layers, activations and softmax.',
  lessons: [
    { id: 'l1', lv: 2, title: 'Many outputs: the Jacobian', goal: 'Build the Jacobian of a function with several inputs and outputs, one row per output.', b: [
      ['p', R`Take a function with two inputs and two outputs: $$y_1 = 2x_1 + x_2,\qquad y_2 = x_1x_2.$$ At inputs $[3, 2]$ the outputs are $[8, 6]$. There are four input-to-output relationships, and each has its own local rate. A <b>Jacobian</b> arranges them in a matrix.`],
      ['an', R`A mixing desk again, but now with several speakers. For each speaker (output) you note how loud it gets per notch of each slider (input). One row per speaker, one column per slider.`],
      ['rule', 'Jacobian', R`For $\mathbf f:\mathbb R^n \to \mathbb R^m$, $$J_{ij} = \frac{\partial f_i}{\partial x_j},$$ an $m\times n$ matrix: <b>rows are outputs, columns are inputs</b>. Its entries usually depend on where you evaluate it.`],
      ['ex', 'Fill the table', R`Jacobian of the function above at $[3, 2]$.`, [
        R`Row 1 ($y_1 = 2x_1 + x_2$): $\partial y_1/\partial x_1 = 2$, $\ \partial y_1/\partial x_2 = 1$.`,
        R`Row 2 ($y_2 = x_1x_2$): $\partial y_2/\partial x_1 = x_2 = 2$, $\ \partial y_2/\partial x_2 = x_1 = 3$.`,
        R`$J(3, 2) = \begin{bmatrix} 2 & 1 \\ 2 & 3 \end{bmatrix}$ ✓.`]],
      ['trap', R`Swapping the convention. Some texts put inputs in rows (the "denominator layout"). This workbook, PyTorch's <code>torch.autograd.functional.jacobian</code>, and most of the ML literature put outputs in rows. Always check the shape: 3 outputs and 2 inputs give $3\times2$.`],
      ['ck', { k: 'vec', q: R`Same function at $[1, 4]$: give row 2 of the Jacobian.`, a: [4, 1], l: ['∂y₂/∂x₁', '∂y₂/∂x₂'], hint: R`Row 2 is $[x_2, x_1]$.`, sol: R`$[x_2, x_1] = [4, 1]$.`, miss: [[[1, 4], R`$\partial(x_1x_2)/\partial x_1 = x_2$, not $x_1$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'Predicting changes with the Jacobian', goal: 'Estimate output changes as J times the input changes, and know what the estimate leaves out.', b: [
      ['p', R`The Jacobian does for many outputs what the derivative did for one: multiply it by a small input change to predict the output change.`],
      ['an', R`A recipe table. If you add a little flour and a little sugar, each output (sweetness, firmness) changes by its row of rates times the additions, summed.`],
      ['rule', 'Linear approximation', R`$$\Delta\mathbf y \approx J\,\Delta\mathbf x.$$ Each output adds up contributions across its row. The approximation drops terms that are products of small changes, so it is local.`],
      ['ex', 'Move both inputs', R`From $[3, 2]$, increase both inputs by $0.1$.`, [
        R`$J\Delta\mathbf x = \begin{bmatrix} 2 & 1 \\ 2 & 3 \end{bmatrix}\begin{bmatrix} 0.1 \\ 0.1 \end{bmatrix} = \begin{bmatrix} 0.3 \\ 0.5 \end{bmatrix}$.`,
        R`Predicted outputs: $[8.3, 6.5]$.`,
        R`Exact at $[3.1, 2.1]$: $y_1 = 8.3$, $y_2 = 6.51$. The extra $0.01 = 0.1\times0.1$ is the product of the two changes, which the linear estimate omits ✓.`]],
      ['trap', R`Using a Jacobian computed at one point for a big jump. Its entries change with the inputs ($y_2$'s row was $[x_2, x_1]$), so re-evaluate it at the new point.`],
      ['ck', { k: 'vec', q: R`From $[3, 2]$, only $x_2$ increases by $0.1$. Estimate $[\Delta y_1, \Delta y_2]$.`, a: [0.1, 0.3], l: ['Δy₁', 'Δy₂'], hint: R`Only column 2 of $J$ is used.`, sol: R`$0.1\times[1, 3] = [0.1, 0.3]$.`, miss: [[[0.2, 0.2], R`That is column 1. Changing $x_2$ uses column 2: $[1, 3]$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Jacobian shapes and the gradient', goal: 'Predict a Jacobian shape and relate it to the gradient of a scalar function.', b: [
      ['p', R`A scalar function (one output, like a loss) has a $1\times n$ Jacobian: one row of partial derivatives. The <b>gradient</b> is that same row written as a vector the shape of the input, so that $\boldsymbol\theta - \eta\nabla L$ makes sense.`],
      ['an', R`The Jacobian is a full spreadsheet of rates. For a single output the spreadsheet has one row, and we just call that row the gradient.`],
      ['rule', 'Shapes', R`$\mathbf f:\mathbb R^n \to \mathbb R^m$: $J$ is $m\times n$. Scalar $L:\mathbb R^n \to \mathbb R$: $J$ is $1\times n$, and $\nabla L = J^\top$ (same shape as the input). For a matrix parameter $W$, $\partial L/\partial W$ has the same shape as $W$.`],
      ['ex', 'Shape check', R`A layer maps a 784-pixel image to 128 hidden values. What is the shape of its Jacobian with respect to the input?`, [
        R`Outputs $m = 128$, inputs $n = 784$.`,
        R`$J$ is $128\times784$.`,
        R`That is 100,352 numbers for one example. Backprop never builds it ✓ (lesson 7).`]],
      ['trap', R`Expecting $\partial L/\partial W$ for a $128\times784$ weight to be some huge 4-index object. For a scalar loss it is just another $128\times784$ matrix: one number per weight.`],
      ['ck', { k: 'choice', q: R`$\mathbf f:\mathbb R^3 \to \mathbb R^2$. Shape of its Jacobian?`, o: [
        [R`$2\times3$`, true, R`Two outputs (rows), three inputs (columns).`],
        [R`$3\times2$`, false, R`That is the transpose; rows are outputs here.`],
        [R`$2\times2$`, false, R`Each column is one input: three of them.`]],
        hint: R`Rows: outputs. Columns: inputs.`, sol: R`$2\times3$.` }]
    ]},
    { id: 'l4', lv: 3, title: 'The Jacobian of a linear layer', goal: 'Show that the Jacobian of Wx + b with respect to x is W.', b: [
      ['p', R`For a linear layer $\mathbf y = W\mathbf x + \mathbf b$, output $i$ is $y_i = \sum_j W_{ij}x_j + b_i$. Its rate with respect to $x_j$ is exactly $W_{ij}$. So the Jacobian is the weight matrix itself, the same at every input.`],
      ['an', R`A straight ramp has the same slope everywhere. A linear layer is a many-dimensional ramp: its rates are fixed numbers, the weights.`],
      ['rule', 'Linear layer', R`$$\frac{\partial(W\mathbf x + \mathbf b)}{\partial\mathbf x} = W.$$ The bias does not affect it. With respect to the bias, the Jacobian is the identity $I$.`],
      ['ex', 'Read a rate', R`$W = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$. How much does $y_2$ change per unit of $x_1$?`, [
        R`That is $J_{21} = W_{21}$.`,
        R`$W_{21} = 3$.`,
        R`Check: $y_2 = 3x_1 + 4x_2 + b_2$, so $\partial y_2/\partial x_1 = 3$ ✓.`]],
      ['trap', R`Thinking you need the Jacobian with respect to $W$ as a matrix. With respect to $W$ (which has $mn$ entries) the full Jacobian of $\mathbf y$ would be $m\times mn$, mostly zeros. Lesson 7 shows how to skip it.`],
      ['ck', { k: 'num', q: R`For $\mathbf y = W\mathbf x$ with $W = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$, what is $\partial y_1/\partial x_2$?`, a: 2, hint: R`Row 1, column 2.`, sol: R`$W_{12} = 2$.`, miss: [[3, R`That is $W_{21}$: rows are outputs, so $y_1$ uses row 1.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'Element-wise functions have diagonal Jacobians', goal: 'Write the Jacobian of an element-wise activation and turn its product into a Hadamard product.', b: [
      ['p', R`An activation like ReLU or sigmoid acts on each entry separately: $y_i = \phi(z_i)$. Output $i$ depends only on input $i$, so every off-diagonal rate is $0$.`],
      ['an', R`A row of separate dimmer switches, one per lamp. Turning switch 2 never changes lamp 5. Only the diagonal of the rate table can be nonzero.`],
      ['rule', 'Diagonal Jacobian', R`$$\frac{\partial\boldsymbol\phi(\mathbf z)}{\partial\mathbf z} = \operatorname{diag}\big(\phi'(z_1), \dots, \phi'(z_n)\big).$$ Multiplying a vector by a diagonal matrix is a Hadamard product: $\operatorname{diag}(\mathbf d)\,\mathbf g = \mathbf d\odot\mathbf g$. So backprop through an activation is $\mathbf g\odot\phi'(\mathbf z)$.`],
      ['ex', 'Backprop through ReLU', R`$\mathbf z = [-1, 2, 0.5]$ and the gradient arriving from above is $\mathbf g = [3, 3, 3]$.`, [
        R`ReLU slopes: $[0, 1, 1]$.`,
        R`Hadamard product: $[3\cdot0, 3\cdot1, 3\cdot1] = [0, 3, 3]$.`,
        R`The negative unit blocks its gradient ✓, exactly as a mask would.`]],
      ['trap', R`Building the full $n\times n$ diagonal matrix in code. For a layer of 4096 units that is 16 million mostly-zero numbers; the Hadamard product needs 4096 multiplies.`],
      ['ck', { k: 'vec', q: R`Sigmoid layer with $\sigma(\mathbf z) = [0.5, 0.9]$ and upstream gradient $[2, 10]$. Gradient with respect to $\mathbf z$?`, a: [0.5, 0.9], hint: R`$\sigma' = \sigma(1 - \sigma)$: $[0.25, 0.09]$.`, sol: R`$[2\cdot0.25, 10\cdot0.09] = [0.5, 0.9]$.`, miss: [[[1, 9], R`Multiply by $\sigma' = \sigma(1 - \sigma)$, not by $\sigma$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Chaining Jacobians', goal: 'Compose Jacobians with the matrix chain rule and check shapes.', b: [
      ['p', R`The chain rule for many outputs is a matrix product: the Jacobian of a composition is the product of the Jacobians, outermost on the left.`],
      ['an', R`Currency exchange through two banks. Bank 1 turns euros into dollars at some rates, bank 2 turns dollars into yen. The overall rate table is the product of the two tables.`],
      ['rule', 'Matrix chain rule', R`For $\mathbf y = \mathbf f(\mathbf u)$, $\mathbf u = \mathbf g(\mathbf x)$: $$J_{\mathbf f\circ\mathbf g}(\mathbf x) = J_{\mathbf f}(\mathbf g(\mathbf x))\;J_{\mathbf g}(\mathbf x).$$ Shapes: $(k\times m)(m\times n) \to k\times n$. A deep network's Jacobian is $J_L J_{L-1}\cdots J_1$.`],
      ['ex', 'Two-step map', R`$\mathbf u = W\mathbf x$ with $W = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$, then $\mathbf y = \mathrm{ReLU}(\mathbf u)$, at a point where $\mathbf u = [3, -1]$.`, [
        R`$J_{\mathbf g} = W$.`,
        R`$J_{\mathbf f} = \operatorname{diag}(1, 0)$.`,
        R`$J = \operatorname{diag}(1, 0)\,W = \begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix}$: the second output no longer responds ✓.`]],
      ['trap', R`Multiplying in the wrong order. $J_{\mathbf g}J_{\mathbf f}$ is usually not even shape-compatible, and when it is (square matrices), it gives the wrong answer.`],
      ['ck', { k: 'choice', q: R`$\mathbf g:\mathbb R^{10}\to\mathbb R^{4}$ and $\mathbf f:\mathbb R^{4}\to\mathbb R^{3}$. Shape of $J_{\mathbf f\circ\mathbf g}$?`, o: [
        [R`$3\times10$`, true, R`$(3\times4)(4\times10)$.`],
        [R`$10\times3$`, false, R`Rows are outputs (3), columns inputs (10).`],
        [R`$4\times4$`, false, R`The inner size 4 is consumed by the product.`]],
        hint: R`$(k\times m)(m\times n)$.`, sol: R`$3\times10$.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Vector-Jacobian products', goal: 'Backpropagate through a linear layer with Wᵀg and g xᵀ, never forming a Jacobian.', b: [
      ['p', R`A loss is a scalar, so what flows backward is a gradient vector $\mathbf g = \partial L/\partial\mathbf y$. Each layer turns it into the gradient for its input by a <b>vector-Jacobian product</b> (VJP): $\mathbf g^\top J$. For a linear layer this is cheap and has a closed form.`],
      ['an', R`Instead of printing the whole exchange-rate table for every currency pair, you just carry your one wallet back through the banks and convert it at each stop.`],
      ['rule', 'Linear layer backward', R`For $\mathbf y = W\mathbf x + \mathbf b$ and upstream $\mathbf g = \partial L/\partial\mathbf y$: $$\frac{\partial L}{\partial\mathbf x} = W^\top\mathbf g,\qquad \frac{\partial L}{\partial W} = \mathbf g\,\mathbf x^\top,\qquad \frac{\partial L}{\partial\mathbf b} = \mathbf g.$$ Shapes check: $W^\top\mathbf g$ has $\mathbf x$'s shape; $\mathbf g\mathbf x^\top$ is $m\times n$ like $W$.`],
      ['ex', 'Numbers', R`$W = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$, $\mathbf x = [5, 6]$, $\mathbf g = [1, -1]$.`, [
        R`$W^\top\mathbf g = \begin{bmatrix} 1 & 3 \\ 2 & 4 \end{bmatrix}\begin{bmatrix} 1 \\ -1 \end{bmatrix} = [-2, -2]$.`,
        R`$\mathbf g\mathbf x^\top = \begin{bmatrix} 1 \\ -1 \end{bmatrix}[5, 6] = \begin{bmatrix} 5 & 6 \\ -5 & -6 \end{bmatrix}$.`,
        R`Entry check: $\partial L/\partial W_{12} = g_1x_2 = 6$ ✓, because $W_{12}$ multiplies $x_2$ and feeds $y_1$.`]],
      ['trap', R`Using $W\mathbf g$ instead of $W^\top\mathbf g$. Going backward reverses the direction of the map, so the transpose appears. If the shapes accidentally match (square $W$), the bug is silent; a gradient check catches it.`],
      ['ck', { k: 'vec', q: R`Same $W$, upstream $\mathbf g = [0, 1]$. Find $\partial L/\partial\mathbf x$.`, a: [3, 4], hint: R`$W^\top\mathbf g$ picks out row 2 of $W$.`, sol: R`$W^\top[0, 1] = [3, 4]$: row 2 of $W$, because only $y_2$ matters.`, miss: [[[2, 4], R`That is $W[0, 1]$ (column 2). Use $W^\top$.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Gradients of a batched linear layer', goal: 'Derive dW = GᵀX, db = column sums of G, and dX = GW for Y = XWᵀ + b.', b: [
      ['p', R`In practice a batch $X$ ($B\times n$, one example per row) goes through $Y = XW^\top + \mathbf b$ ($W$ is $m\times n$, as in PyTorch). The upstream gradient $G = \partial L/\partial Y$ is $B\times m$. Summing the single-example rule over the batch gives three matrix formulas.`],
      ['an', R`Each example in the batch casts a vote on how to change $W$ ($\mathbf g_i\mathbf x_i^\top$). The batch gradient is the sum of the votes, and one matrix product counts them all at once.`],
      ['rule', 'Batched backward', R`$$\frac{\partial L}{\partial W} = G^\top X\ (m\times n),\qquad \frac{\partial L}{\partial\mathbf b} = \sum_{\text{rows}} G\ (m),\qquad \frac{\partial L}{\partial X} = G\,W\ (B\times n).$$ Each shape matches its variable; that is the fastest sanity check.`],
      ['ex', 'Bias gradient', R`$G = \begin{bmatrix} 1 & 2 \\ 3 & -1 \end{bmatrix}$ (batch of 2, 2 outputs). Find $\partial L/\partial\mathbf b$.`, [
        R`The same bias is added to every row, so its gradient collects every row.`,
        R`Column sums: $[1 + 3, 2 - 1]$.`,
        R`$[4, 1]$ ✓. This is the broadcasting rule in reverse: a value broadcast forward is summed backward.`]],
      ['trap', R`Averaging twice. If the loss already divides by $B$ (mean over the batch), that $1/B$ is inside $G$; do not divide again in the bias gradient.`],
      ['ck', { k: 'choice', q: R`$X$ is $32\times784$, $W$ is $128\times784$, $G$ is $32\times128$. Which expression gives $\partial L/\partial W$ with the right shape?`, o: [
        [R`$G^\top X$, shape $128\times784$`, true, R`$(128\times32)(32\times784)$, the shape of $W$.`],
        [R`$X^\top G$, shape $784\times128$`, false, R`That is $(\partial L/\partial W)^\top$, the shape of $W^\top$.`],
        [R`$GW$, shape $32\times784$`, false, R`That is $\partial L/\partial X$.`]],
        hint: R`The answer must have the shape of $W$.`, sol: R`$G^\top X$ is $128\times784$, matching $W$. (If you store the weight as $n\times m$ instead, the formula becomes $X^\top G$.)` }]
    ]},
    { id: 'l9', lv: 4, title: 'The softmax Jacobian and the p − y shortcut', goal: 'Derive the softmax Jacobian and show the gradient of softmax plus cross-entropy is p − y.', b: [
      ['p', R`Softmax turns scores $\mathbf z$ into probabilities $p_i = e^{z_i}/\sum_k e^{z_k}$. Unlike an activation, every output depends on every input (they share the denominator), so the Jacobian is full. Yet combined with cross-entropy loss, the gradient collapses to something beautiful.`],
      ['an', R`A pie shared by several people. Give one person a bigger appetite and everyone else's slice shrinks: every slice depends on every appetite.`],
      ['rule', 'Softmax and cross-entropy', R`$$\frac{\partial p_i}{\partial z_j} = p_i(\delta_{ij} - p_j),\qquad J = \operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top,$$ where $\delta_{ij}$ is 1 if $i = j$ and 0 otherwise. With one-hot target $\mathbf y$ and $L = -\sum_i y_i\ln p_i$: $$\frac{\partial L}{\partial\mathbf z} = \mathbf p - \mathbf y.$$`],
      ['ex', 'Derive p − y', R`Let the correct class be $c$, so $L = -\ln p_c = -z_c + \ln\sum_k e^{z_k}$.`, [
        R`Differentiate $-z_c$: gives $-1$ for $j = c$, $0$ otherwise, i.e. $-y_j$.`,
        R`Differentiate $\ln\sum_k e^{z_k}$: gives $e^{z_j}/\sum_k e^{z_k} = p_j$.`,
        R`Total: $p_j - y_j$ ✓. Predicted probability minus truth.`]],
      ['trap', R`Implementing softmax and log separately in code. $\ln(\text{softmax})$ can produce $\ln 0 = -\infty$ when a probability underflows. Use a fused log-softmax or <code>cross_entropy</code> on raw scores, which uses the stable form above.`],
      ['ck', { k: 'vec', q: R`Softmax output $\mathbf p = [0.7, 0.2, 0.1]$, true class is the second. Gradient of cross-entropy with respect to the scores?`, a: [0.7, -0.8, 0.1], hint: R`$\mathbf p - \mathbf y$ with $\mathbf y = [0, 1, 0]$.`, sol: R`$[0.7, 0.2 - 1, 0.1] = [0.7, -0.8, 0.1]$. It sums to 0, as every softmax gradient does.`, miss: [[[-0.3, 0.2, 0.1], R`The true class is the second, not the first.`]] }],
      ['ck', { k: 'num', q: R`For $\mathbf p = [0.5, 0.5]$, what is the diagonal entry $J_{11}$ of the softmax Jacobian?`, a: 0.25, hint: R`$p_1(1 - p_1)$.`, sol: R`$0.5\cdot0.5 = 0.25$. Off-diagonal: $-p_1p_2 = -0.25$.`, miss: [[0.5, R`$J_{11} = p_1(1 - p_1)$, not $p_1$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Jacobian of $\mathbf f(x, y) = [x + y,\ x - y,\ 2x]$. Shape and entries?`, R`Three outputs, two inputs.`, R`$\begin{bmatrix} 1 & 1 \\ 1 & -1 \\ 2 & 0 \end{bmatrix}$, shape $3\times2$, constant everywhere.`],
    [2, R`Jacobian of $\mathbf f(x, y) = [x^2y,\ \sin y]$ at $(1, 0)$.`, R`Differentiate each output by each input.`, R`Row 1: $[2xy, x^2] = [0, 1]$. Row 2: $[0, \cos y] = [0, 1]$. So $\begin{bmatrix} 0 & 1 \\ 0 & 1 \end{bmatrix}$.`],
    [2, R`Use the Jacobian from the first practice item to estimate $\mathbf f$ at $(1.1, 1.9)$ from $(1, 2)$.`, R`$\mathbf f$ is linear, so the estimate is exact.`, R`$\mathbf f(1, 2) = [3, -1, 2]$; $J[0.1, -0.1] = [0, 0.2, 0.2]$; estimate $[3, -0.8, 2.2]$, and exact since $\mathbf f$ is linear.`],
    [2, R`Backprop through tanh: activations $\tanh(\mathbf z) = [0, 0.8]$, upstream $[1, 1]$. Gradient with respect to $\mathbf z$?`, R`$1 - \tanh^2$.`, R`$[1\cdot1, 1\cdot(1 - 0.64)] = [1, 0.36]$.`],
    [3, R`For $y = \mathbf w\cdot\mathbf x$ (scalar output), derive $\partial y/\partial\mathbf x$ and $\partial y/\partial\mathbf w$.`, R`$y = \sum_j w_jx_j$.`, R`$\partial y/\partial\mathbf x = \mathbf w$, $\ \partial y/\partial\mathbf w = \mathbf x$. (The special case $m = 1$ of $W^\top\mathbf g$ and $\mathbf g\mathbf x^\top$ with $g = 1$.)`],
    [3, R`$L = \|\mathbf y - \mathbf t\|^2$ with $\mathbf y = W\mathbf x$. Give $\partial L/\partial W$.`, R`Upstream $\mathbf g = 2(\mathbf y - \mathbf t)$.`, R`$\partial L/\partial W = 2(\mathbf y - \mathbf t)\mathbf x^\top$.`],
    [3, R`Show that each row of the softmax Jacobian sums to 0, and explain what that means.`, R`Sum $p_i(\delta_{ij} - p_j)$ over $j$.`, R`$\sum_j p_i(\delta_{ij} - p_j) = p_i - p_i\sum_j p_j = p_i - p_i = 0$. Adding the same amount to every score changes no probability, so the direction $[1, \dots, 1]$ is in the Jacobian's null space.`],
    [4, R`Derive $\partial L/\partial X = GW$ for $Y = XW^\top$ from the single-example rule.`, R`Row $i$ of $Y$ is $W\mathbf x_i$.`, R`For example $i$: $\partial L/\partial\mathbf x_i = W^\top\mathbf g_i$. As a row vector that is $\mathbf g_i^\top W$. Stacking rows gives $GW$ ($B\times m$ times $m\times n$).`],
    [4, R`The Hessian $H$ of a scalar loss is the Jacobian of its gradient. For $L(w, b) = (w - 1)^2 + (b + 2)^2$, find $H$ and the Newton step $-H^{-1}\nabla L$ from $(3, -1)$.`, R`Second partials; $H$ is diagonal here.`, R`$H = \begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$, $\nabla L = [4, 2]$, Newton step $= -[2, 1]$, landing exactly on $(1, -2)$. Newton uses curvature to pick the step; for a quadratic it finishes in one step.`],
    [4, R`Explain why the softmax Jacobian's entries all approach 0 when one $p_i \to 1$, and what this means for training with large, confident scores.`, R`Look at $p_i(1 - p_i)$ and $p_ip_j$.`, R`If $p_i \to 1$ then every other $p_j \to 0$: diagonal entries $p(1 - p) \to 0$ and off-diagonals $-p_ip_j \to 0$. The softmax saturates, so gradients through it vanish. This is why attention divides scores by $\sqrt d$ and why cross-entropy is computed from raw scores ($\mathbf p - \mathbf y$ stays large when the model is confidently wrong).`]
  ]
});
}
