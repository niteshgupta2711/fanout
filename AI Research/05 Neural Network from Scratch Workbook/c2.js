{
COURSE.push({
  id: 'c2', num: '2', title: 'Layers and networks', blurb: 'How several neurons become a layer written as one matrix product, how layers chain into a network, how to count parameters and measure error, and why nonlinearity is what makes depth worth anything.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A layer is several neurons side by side', goal: 'Compute the output of a dense layer of two neurons on one input.', b: [
      ['p', R`A <b>dense layer</b> runs several neurons on the <b>same</b> input. Each neuron has its own weights and its own bias, so the layer asks several different numerical questions at once and returns one answer per neuron.`],
      ['an', R`A panel of judges watching the same performance. Each judge has their own scoring sheet, and the panel hands back one score per judge.`],
      ['rule', 'One layer, one input', R`Neuron $j$ computes $z_j = \mathbf w_j\cdot\mathbf x + b_j$, then $y_j = f(z_j)$. The layer output is the vector $[y_1, y_2, \dots]$.`],
      ['ex', 'Your note 05.02', R`Input $[2, -1]$. Neuron 1: weights $[0.5, 1]$, bias $0.5$. Neuron 2: weights $[-1, 2]$, bias $-0.5$. ReLU.`, [
        R`Neuron 1: $1 - 1 + 0.5 = 0.5$.`,
        R`Neuron 2: $-2 - 2 - 0.5 = -4.5$.`,
        R`ReLU: $[0.5, 0]$ ✓.`]],
      ['trap', R`Sharing one bias across the layer. Each neuron has its own bias, so a layer of 2 neurons has 2 biases.`],
      ['ck', { k: 'num', q: R`In the example, what is the second neuron’s pre-activation score before ReLU?`, a: -4.5,
        hint: R`$(-1)(2) + (2)(-1) + (-0.5)$.`,
        sol: R`$-2 - 2 - 0.5 = -4.5$; ReLU then makes it $0$.`,
        miss: [[0, R`That is after ReLU. The question asks for the score before it.`], [-4, R`Add the bias $-0.5$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Weights in a matrix: XW + b', goal: 'Compute a whole layer for a batch with one matrix product plus a bias row.', b: [
      ['p', R`Stack the examples as the <b>rows</b> of a matrix $X$ and put each neuron’s weights in a <b>column</b> of $W$. Then one matrix product $XW$ computes every example–neuron score at once. The bias vector is added to every row.`],
      ['an', R`A spreadsheet: customers down the side (rows of $X$), price lists across the top (columns of $W$). Each cell of the answer is one customer’s bill under one price list.`],
      ['rule', 'Layer in matrix form (NumPy convention)', R`$$Z = XW + \mathbf b,\qquad Y = f(Z)$$ Entry $Z_{ij}$ is example $i$ dotted with neuron $j$’s weight column, plus $b_j$.`],
      ['viz', 'matmul', 'X @ W for your note’s two examples and two neurons (bias not yet added). Click each output entry to see which row and column made it.', { A: [[2, -1], [0, 3]], B: [[0.5, -1], [1, 2]] }],
      ['ex', 'Bottom-right score', R`$X = \begin{bmatrix} 2 & -1 \\ 0 & 3 \end{bmatrix}$, $W = \begin{bmatrix} 0.5 & -1 \\ 1 & 2 \end{bmatrix}$, $\mathbf b = [0.5, -0.5]$.`, [
        R`Row 2 of $X$ is $[0, 3]$; column 2 of $W$ is $[-1, 2]$.`,
        R`Dot product: $0(-1) + 3(2) = 6$.`,
        R`Add bias $b_2 = -0.5$: $5.5$ ✓. The full result is $\begin{bmatrix} 0.5 & -4.5 \\ 3.5 & 5.5 \end{bmatrix}$.`]],
      ['trap', R`Adding the bias down a column instead of along each row. $b_j$ belongs to neuron $j$, so it is added to column $j$ of every row.`],
      ['ck', { k: 'vec', q: R`Give the second row of $Z = XW + \mathbf b$ (scores for the input $[0, 3]$).`, a: [3.5, 5.5], l: ['neuron 1', 'neuron 2'],
        hint: R`$[0,3]$ dotted with each column, plus each bias.`,
        sol: R`Neuron 1: $0(0.5) + 3(1) + 0.5 = 3.5$. Neuron 2: $0(-1) + 3(2) - 0.5 = 5.5$.`,
        miss: [[[3, 6], R`You left out the biases.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Shapes and batches', goal: 'Predict the output shape of a layer and say which shapes the parameters depend on.', b: [
      ['p', R`If $X$ has shape $(N, d_{in})$, meaning $N$ examples with $d_{in}$ features each, and $W$ has shape $(d_{in}, d_{out})$, then $XW$ has shape $(N, d_{out})$. The number of examples $N$ never appears in the weights. Adding more examples reuses the same parameters.`],
      ['an', R`A stamp. Pressing it on more sheets of paper (more rows) needs no new stamp; carving more designs onto it (more neurons) does.`],
      ['rule', 'Shape contract', R`$(N, d_{in})\ @\ (d_{in}, d_{out}) \to (N, d_{out})$. The inner sizes must match. $\mathbf b$ has shape $(d_{out},)$ and is broadcast over the $N$ rows.`],
      ['ex', 'Ten more rows', R`We add ten more input rows to the note’s $X$ but keep two features per row.`, [
        R`$X$ is now $(12, 2)$; $W$ is still $(2, 2)$.`,
        R`No new weights are needed: the layer still has 2 neurons and 2 features.`,
        R`Output shape $(12, 2)$: one row per example, one column per neuron ✓.`]],
      ['trap', R`Thinking a bigger batch means a bigger model. Batch size changes memory and speed, not the number of parameters.`],
      ['ck', { k: 'vec', q: R`$X$ has shape $(32, 10)$ and $W$ has shape $(10, 4)$. What is the shape of $XW + \mathbf b$?`, a: [32, 4], l: ['rows', 'columns'],
        hint: R`Outer sizes survive; the inner 10 is summed away.`,
        sol: R`$(32, 10) @ (10, 4) \to (32, 4)$.`,
        miss: [[[10, 4], R`That is the shape of $W$. The output has one row per example.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Counting parameters', goal: 'Count the weights and biases in a dense layer and a small network.', b: [
      ['p', R`A dense layer from $d_{in}$ features to $d_{out}$ neurons has one weight per input–neuron pair plus one bias per neuron.`],
      ['an', R`Wiring a switchboard: every input socket gets a cable to every output lamp (the weights), and every lamp has its own dimmer (the bias).`],
      ['rule', 'Parameter count', R`$$\#\text{params} = d_{in}\times d_{out} + d_{out}.$$ A network’s count is the sum over its layers.`],
      ['ex', 'A digit classifier', R`Layers $784 \to 128 \to 10$ (a $28\times28$ image flattened, one hidden layer, ten digits).`, [
        R`Layer 1: $784 \times 128 + 128 = 100{,}480$.`,
        R`Layer 2: $128 \times 10 + 10 = 1{,}290$.`,
        R`Total: $101{,}770$ ✓. Almost all of it sits in the first layer.`]],
      ['trap', R`Forgetting the biases, or counting activations as parameters. ReLU has no parameters.`],
      ['ck', { k: 'num', q: R`How many parameters does a dense layer with 2 inputs and 3 neurons have?`, a: 9,
        hint: R`$2 \times 3$ weights plus $3$ biases.`,
        sol: R`$6 + 3 = 9$.`,
        miss: [[6, R`You left out the 3 biases.`], [8, R`One bias per neuron: that is 3, not 2.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Changing the width', goal: 'Add a neuron to a layer and predict its outputs before running the code.', b: [
      ['p', R`The <b>width</b> of a layer is its number of neurons. Adding a neuron means adding one more weight column to $W$ and one more bias to $\mathbf b$. The output gains one column.`],
      ['an', R`Adding a judge to the panel: they need their own scoring sheet, and the results table gains one column.`],
      ['rule', 'Width', R`Width $d_{out}$ $\Rightarrow$ $W$ is $(d_{in}, d_{out})$, $\mathbf b$ is $(d_{out},)$, output is $(N, d_{out})$.`],
      ['ex', 'Your note’s third neuron', R`Append weight column $[1, 0]$ and bias $0$, so $W = \begin{bmatrix} 0.5 & -1 & 1 \\ 1 & 2 & 0 \end{bmatrix}$ and $\mathbf b = [0.5, -0.5, 0]$.`, [
        R`The new neuron computes $1\cdot x_1 + 0\cdot x_2 + 0 = x_1$: it just copies the first feature.`,
        R`On $[2, -1]$: $2$. On $[0, 3]$: $0$.`,
        R`After ReLU: $[2, 0]$ ✓. The output is now $(2, 3)$.`]],
      ['trap', R`Appending the new weights as a row of $W$. In this convention a row of $W$ belongs to an input feature; a new <b>neuron</b> is a new column.`],
      ['ck', { k: 'vec', q: R`For the new third neuron, give its ReLU outputs on the two examples $[2, -1]$ and $[0, 3]$.`, a: [2, 0], l: ['example 1', 'example 2'],
        hint: R`It outputs $\mathrm{ReLU}(x_1)$.`,
        sol: R`$\mathrm{ReLU}(2) = 2$ and $\mathrm{ReLU}(0) = 0$.`,
        miss: [[[-1, 3], R`That is the second feature. The weights $[1, 0]$ pick the first.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'PyTorch stores weights the other way', goal: 'Convert between the NumPy (in, out) layout and PyTorch Linear’s (out, in) layout.', b: [
      ['p', R`In PyTorch, <code>nn.Linear(in_features, out_features)</code> stores its weight with shape <code>(out_features, in_features)</code>, one <b>row</b> per neuron, and computes $XW^\top + \mathbf b$. It is the same layer with the matrix stored transposed.`],
      ['an', R`Two filing systems for the same scoring sheets: one files them by judge across a shelf (columns), the other stacks one sheet per judge in a drawer (rows). Same information, different order.`],
      ['rule', 'Two conventions', R`NumPy here: $W_{np}$ is $(d_{in}, d_{out})$, $Y = XW_{np} + \mathbf b$. PyTorch: $W_{pt}$ is $(d_{out}, d_{in})$, $Y = XW_{pt}^\top + \mathbf b$. So $W_{pt} = W_{np}^\top$.`],
      ['ex', 'Copying the note’s layer into PyTorch', R`$W_{np} = \begin{bmatrix} 0.5 & -1 \\ 1 & 2 \end{bmatrix}$.`, [
        R`Transpose: $W_{pt} = \begin{bmatrix} 0.5 & 1 \\ -1 & 2 \end{bmatrix}$.`,
        R`Row 1 of $W_{pt}$, $[0.5, 1]$, is neuron 1’s weights ✓.`,
        R`In code: <code>layer.weight.data = torch.tensor(W_np).T</code>.`]],
      ['trap', R`Copying a $(d_{in}, d_{out})$ matrix straight into <code>layer.weight</code>. If the layer is square it even runs without error, but every neuron gets the wrong weights.`],
      ['ck', { k: 'vec', q: R`What is the shape of <code>nn.Linear(2, 3).weight</code>?`, a: [3, 2], l: ['dim 0', 'dim 1'],
        hint: R`(out_features, in_features).`,
        sol: R`$(3, 2)$: three neurons, each with two weights.`,
        miss: [[[2, 3], R`That is the NumPy (in, out) layout.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Stacking layers: a forward pass', goal: 'Trace two examples through a two-layer network by hand.', b: [
      ['p', R`A <b>network</b> chains layers: the outputs of one layer are the inputs of the next. Values in between are <b>hidden</b>, meaning they are internal to the model rather than its answer. Computing from input to output is the <b>forward pass</b>.`],
      ['an', R`An assembly line: each station takes the part from the previous station, does its job, and passes it on. Only the last station’s product leaves the factory.`],
      ['rule', 'Two-layer network', R`$$H = \mathrm{ReLU}(XW_1 + \mathbf b_1),\qquad \hat Y = HW_2 + \mathbf b_2.$$`],
      ['ex', 'Your note 05.03', R`$X = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$, $W_1 = \begin{bmatrix} 1 & -1 \\ 0.5 & 0.5 \end{bmatrix}$, $\mathbf b_1 = \mathbf 0$, $W_2 = \begin{bmatrix} 2 \\ -1 \end{bmatrix}$, $b_2 = 0.1$.`, [
        R`Example $[1, 0]$: $XW_1$ row $= [1, -1]$; ReLU gives $[1, 0]$.`,
        R`Prediction: $1(2) + 0(-1) + 0.1 = 2.1$.`,
        R`Example $[0, 1]$: row $[0.5, 0.5]$, ReLU leaves it; prediction $1 - 0.5 + 0.1 = 0.6$.`,
        R`$H = \begin{bmatrix} 1 & 0 \\ 0.5 & 0.5 \end{bmatrix}$, $\hat Y = \begin{bmatrix} 2.1 \\ 0.6 \end{bmatrix}$ ✓ (the note’s printed output).`]],
      ['trap', R`Applying ReLU to the final output by habit. Here the last layer is left linear so the network can predict any real number, including negatives.`],
      ['ck', { k: 'num', q: R`Using the same network, what is the prediction for the input $[2, 0]$?`, a: 4.1,
        hint: R`$XW_1$ row is $[2, -2]$; apply ReLU first.`,
        sol: R`$[2, -2] \to [2, 0]$ after ReLU. Prediction $2(2) + 0(-1) + 0.1 = 4.1$.`,
        miss: [[6.1, R`ReLU first: the $-2$ becomes $0$ before the output layer.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Measuring error: mean squared error', goal: 'Compute the mean squared error of a batch of predictions.', b: [
      ['p', R`A <b>loss</b> turns all the prediction mistakes into one number that training tries to make smaller. For numeric targets the usual choice is <b>mean squared error</b> (MSE): square each error, then average.`],
      ['an', R`Darts. Each dart’s miss distance is squared so big misses count much more than small ones, and the average over the round is your score. Lower is better.`],
      ['rule', 'Mean squared error', R`$$L = \frac{1}{N}\sum_{i=1}^{N}(\hat y_i - y_i)^2.$$`],
      ['ex', 'Your note’s loss', R`Predictions $[2.1, 0.6]$, targets $[1, 0]$.`, [
        R`Errors: $1.1$ and $0.6$.`,
        R`Squares: $1.21$ and $0.36$.`,
        R`Mean: $(1.21 + 0.36)/2 = 0.785$ ✓.`]],
      ['trap', R`Averaging the errors before squaring: $(1.1 + 0.6)/2 = 0.85$, then squaring, gives a different number, and positive and negative errors would cancel.`],
      ['ck', { k: 'num', q: R`Predictions $[3, 0, 2]$, targets $[1, 0, 3]$. What is the MSE?`, a: 5 / 3,
        hint: R`Errors $2, 0, -1$.`,
        sol: R`Squares $4, 0, 1$; mean $5/3 \approx 1.667$.`,
        miss: [[5, R`That is the sum. Divide by the number of examples, 3.`], [1 / 3, R`Square each error before averaging.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The silent broadcasting bug', goal: 'Spot a shape mismatch between predictions and targets that runs without error but gives the wrong loss.', b: [
      ['p', R`Predictions often have shape $(N, 1)$. If the targets have shape $(N,)$, NumPy and PyTorch <b>broadcast</b> the subtraction into an $(N, N)$ table of every prediction minus every target. The code runs and returns a number, but it is the wrong number.`],
      ['an', R`Marking exams by comparing every student’s answer with every other student’s correct answer, then averaging. You get a grade, but it measures nothing useful.`],
      ['rule', 'Shapes must pair examples', R`$(N, 1) - (N, 1) \to (N, 1)$ ✓. $(N, 1) - (N,) \to (N, N)$ ✗. Guard with <code>assert pred.shape == target.shape</code>.`],
      ['ex', 'The note’s numbers with a $(2,)$ target', R`$\hat Y = [[2.1], [0.6]]$, target $[1, 0]$ with shape $(2,)$.`, [
        R`Broadcast table: $\begin{bmatrix} 2.1 - 1 & 2.1 - 0 \\ 0.6 - 1 & 0.6 - 0 \end{bmatrix} = \begin{bmatrix} 1.1 & 2.1 \\ -0.4 & 0.6 \end{bmatrix}$.`,
        R`Squares: $1.21, 4.41, 0.16, 0.36$.`,
        R`Mean: $6.14 / 4 = 1.535$, not $0.785$ ✗. The diagonal holds the real errors; the rest is noise.`]],
      ['trap', R`Trusting "it ran" as proof. Broadcasting rules are designed to succeed silently. In PyTorch, <code>nn.MSELoss</code> warns about this case; plain arithmetic does not.`],
      ['ck', { k: 'num', q: R`Predictions $[[1], [3]]$ (shape $(2,1)$) and targets $[1, 3]$ (shape $(2,)$). What does the buggy broadcast MSE return? (The correct MSE is $0$.)`, a: 2,
        hint: R`Table: $1-1, 1-3, 3-1, 3-3$.`,
        sol: R`Differences $0, -2, 2, 0$; squares $0, 4, 4, 0$; mean $8/4 = 2$.`,
        miss: [[0, R`That is the correct loss. The broadcast version compares across examples too.`], [4, R`Divide by all 4 entries of the table.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Without nonlinearity, layers collapse', goal: 'Prove that stacked affine layers equal one affine layer, and see what ReLU adds.', b: [
      ['p', R`An <b>affine</b> map is a weighted sum plus a bias: $\mathbf x \mapsto \mathbf xW + \mathbf b$. Two affine maps in a row are again one affine map. So without an activation between them, ten layers can do nothing that one layer cannot.`],
      ['an', R`Two magnifying glasses stacked are just one stronger magnifying glass. To get a different kind of picture you need something that is not a lens, like a fold.`],
      ['rule', 'Collapse', R`$$(\mathbf xW_1 + \mathbf b_1)W_2 + \mathbf b_2 = \mathbf x\,(W_1W_2) + (\mathbf b_1W_2 + \mathbf b_2).$$ One matrix $W_1W_2$ and one bias.`],
      ['ex', 'Removing ReLU from the note’s network', R`Set $H = XW_1 + \mathbf b_1$ with no ReLU.`, [
        R`$W_1W_2 = \begin{bmatrix} 1(2) + (-1)(-1) \\ 0.5(2) + 0.5(-1) \end{bmatrix} = \begin{bmatrix} 3 \\ 0.5 \end{bmatrix}$, bias $0.1$.`,
        R`Input $[1, 0]$: $3 + 0.1 = 3.1$. It changed, because ReLU had zeroed the $-1$.`,
        R`Input $[0, 1]$: $0.5 + 0.1 = 0.6$, unchanged, because its hidden values were already positive ✓.`]],
      ['trap', R`Thinking nonlinearity guarantees better results. It enlarges the set of functions the network can represent; whether training finds a good one, and whether it generalises, is a separate question.`],
      ['ck', { k: 'num', q: R`Without ReLU, what is the network’s prediction for $[1, 0]$?`, a: 3.1,
        hint: R`Hidden values $[1, -1]$ now pass through unchanged.`,
        sol: R`$1(2) + (-1)(-1) + 0.1 = 3.1$.`,
        miss: [[2.1, R`That is the prediction with ReLU.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'What depth buys, and what it does not', goal: 'State the universal approximation idea and show how depth multiplies the number of linear pieces.', b: [
      ['p', R`A ReLU network computes a <b>piecewise linear</b> function: straight segments joined at kinks. With one hidden layer of enough width it can approximate any continuous function on a bounded range as closely as you like (the <b>universal approximation</b> theorem). Depth makes this far cheaper: composing layers can multiply the number of pieces, while adding width only adds pieces.`],
      ['an', R`Folding paper. Each fold doubles the number of creases you can make with one more cut. Width is like making more single cuts; depth is like folding first.`],
      ['rule', 'The tent map', R`On $[0, 1]$ let $T(x) = 2\,\mathrm{ReLU}(x) - 4\,\mathrm{ReLU}(x - 0.5)$, which rises from 0 to 1 and back to 0. $T$ has 2 linear pieces, $T(T(x))$ has 4, and $T$ composed $k$ times has $2^k$, using only $2k$ hidden ReLUs. One hidden layer with $n$ ReLUs has at most $n + 1$ pieces in one dimension.`],
      ['ex', 'Count the pieces', R`How many pieces does $T\circ T$ have?`, [
        R`$T$ maps $[0, 0.5]$ onto $[0, 1]$ going up and $[0.5, 1]$ onto $[0, 1]$ going down.`,
        R`Applying $T$ again splits each of those halves into 2 pieces.`,
        R`$2 \times 2 = 4$ pieces ✓: a W shape.`]],
      ['trap', R`Reading universal approximation as "a network will learn anything". It says a good set of weights <b>exists</b>. It says nothing about finding them with gradient descent, how wide the network must be, or how it behaves on unseen data.`],
      ['ck', { k: 'num', q: R`How many linear pieces does $T$ composed with itself 3 times have on $[0, 1]$?`, a: 8,
        hint: R`Each composition doubles the count.`,
        sol: R`$2^3 = 8$.`,
        miss: [[6, R`Pieces multiply, they do not add: $2 \times 2 \times 2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`$X$ has shape $(32, 10)$ and a layer has 4 neurons. Give the shape of $W$, the output shape and the parameter count.`, R`One weight per feature–neuron pair, one bias per neuron.`, R`$W$: $(10, 4)$. Output: $(32, 4)$. Parameters: $40 + 4 = 44$.`],
    [1, R`Compute $XW + \mathbf b$ for $X = [[1, 1]]$, $W = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$, $\mathbf b = [0, 1]$.`, R`Row times each column.`, R`$[1 + 3, 2 + 4] + [0, 1] = [4, 7]$.`],
    [2, R`Count the parameters of an MLP with layer sizes $100 \to 64 \to 32 \to 1$.`, R`Sum $d_{in}d_{out} + d_{out}$ over three layers.`, R`$6464 + 2080 + 33 = 8577$.`],
    [2, R`A NumPy layer has $W_{np} = \begin{bmatrix} 0.5 & -1 \\ 1 & 2 \end{bmatrix}$ (in, out). Write the PyTorch <code>weight</code> tensor for the same layer and say how to check you got it right.`, R`PyTorch stores (out, in).`, R`$W_{pt} = W_{np}^\top = \begin{bmatrix} 0.5 & 1 \\ -1 & 2 \end{bmatrix}$. Check by running both on the same input, e.g. $[2, -1]$: both must give $[0, -4]$ before the bias.`],
    [2, R`Collapse the note’s network with ReLU removed into a single affine map and verify it on both inputs.`, R`Multiply $W_1W_2$ and compute $\mathbf b_1W_2 + b_2$.`, R`$W = [[3], [0.5]]$, $b = 0 + 0.1 = 0.1$. $[1,0] \mapsto 3.1$ and $[0,1] \mapsto 0.6$, matching the layer-by-layer calculation.`],
    [3, R`Explain why <code>np.mean((pred - target)**2)</code> with shapes $(N, 1)$ and $(N,)$ gives a wrong but plausible loss, and give two ways to prevent it.`, R`Work out the result shape.`, R`It broadcasts to $(N, N)$ and averages all cross-example differences, so the loss mixes in errors between unrelated examples. Prevent it by reshaping targets to $(N, 1)$ (or predictions to $(N,)$) and by asserting <code>pred.shape == target.shape</code> before the loss.`],
    [3, R`Prove that any network made of affine layers and ReLUs, with one real input, computes a continuous piecewise linear function.`, R`Use induction on the number of layers.`, R`An affine map of a continuous piecewise linear (CPWL) function is CPWL. ReLU of a CPWL function is CPWL: it adds kinks where the function crosses zero, keeping continuity. Sums of CPWL functions are CPWL. Each layer applies these operations to CPWL inputs, so by induction the output is CPWL.`],
    [3, R`Write $|x|$ and the tent map $T$ on $[0, 1]$ with ReLUs, and sketch $T(T(x))$.`, R`$|x| = \mathrm{ReLU}(x) + \mathrm{ReLU}(-x)$.`, R`$T(x) = 2\,\mathrm{ReLU}(x) - 4\,\mathrm{ReLU}(x - 0.5)$: slope 2 up to 0.5, slope $-2$ after. $T(T(x))$ is a W: it goes 0 → 1 → 0 → 1 → 0 at $x = 0, 0.25, 0.5, 0.75, 1$.`],
    [4, R`Show that a one-hidden-layer ReLU network with $n$ units on one input has at most $n + 1$ linear pieces, and deduce how many units it needs to represent $T$ composed $k$ times.`, R`Each unit $\mathrm{ReLU}(ax + c)$ has at most one kink.`, R`The output is a sum of $n$ functions, each with at most one kink, plus an affine term, so it has at most $n$ kinks and $n + 1$ pieces. $T^k$ has $2^k$ pieces, so a shallow network needs at least $2^k - 1$ units, while a deep one uses $2k$. Depth gives an exponential saving here.`],
    [4, R`Show how to write the piecewise linear interpolant of $f$ through points $x_0 \lt x_1 \lt \dots \lt x_m$ on $[x_0, x_m]$ as one hidden ReLU layer. Why does this prove one-dimensional universal approximation for continuous $f$?`, R`Start from $f(x_0)$ plus the first slope, then add a ReLU at each kink for the change in slope.`, R`Let $s_i$ be the slope on $[x_i, x_{i+1}]$. Then $g(x) = f(x_0) + s_0\,\mathrm{ReLU}(x - x_0) + \sum_{i=1}^{m-1}(s_i - s_{i-1})\,\mathrm{ReLU}(x - x_i)$ matches the interpolant. A continuous $f$ on a closed interval is uniformly continuous, so a fine enough grid makes $|f - g|$ as small as you like. That is universal approximation in one dimension, with one ReLU per grid point.`]
  ]
});
}
