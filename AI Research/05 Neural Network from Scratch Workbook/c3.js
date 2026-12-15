{
COURSE.push({
  id: 'c3', num: '3', title: 'Backpropagation by hand', blurb: 'How a network finds out which way to change every weight: the chain rule, local derivatives, the clean p − y gradient, the matrix formulas for a whole layer, gradient checks, vanishing signals, and how autograd automates it all.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Loss as a function of the parameters', goal: 'Read the sign of a gradient as the direction that increases the loss.', b: [
      ['p', R`Hold the data fixed and think of the loss as a function of one weight $w$. Its <b>derivative</b> $dL/dw$ says how fast the loss changes when $w$ moves a tiny bit. With many weights, the list of all these derivatives is the <b>gradient</b>. A positive derivative means increasing $w$ raises the loss, so we should decrease $w$.`],
      ['an', R`Standing on a hillside in fog. You cannot see the valley, but you can feel which way the ground tilts under your feet. The gradient is that tilt; you step the opposite way.`],
      ['rule', 'Derivative of the loss', R`$$\frac{dL}{dw} \approx \frac{L(w + h) - L(w)}{h}\ \text{for tiny } h.$$ Sign $+$: lower $w$. Sign $-$: raise $w$. Size: how sensitive the loss is.`],
      ['ex', 'One weight', R`A neuron with no activation: $\hat y = 2w$, target $1$, loss $L(w) = (2w - 1)^2$.`, [
        R`At $w = 1$: $L = 1$.`,
        R`$dL/dw = 2(2w - 1)\cdot 2 = 4(2w - 1) = 4$ at $w = 1$.`,
        R`Positive, so decrease $w$: at $w = 0.9$, $L = 0.8^2 = 0.64$, smaller ✓.`]],
      ['trap', R`Moving <b>with</b> the gradient. The gradient points uphill; training moves against it.`],
      ['ck', { k: 'num', q: R`For $L(w) = (2w - 1)^2$, what is $dL/dw$ at $w = 0$?`, a: -4,
        hint: R`$4(2w - 1)$.`,
        sol: R`$4(0 - 1) = -4$: negative, so increasing $w$ lowers the loss.`,
        miss: [[4, R`Check the sign: $2(0) - 1 = -1$.`], [-2, R`You dropped the inner factor $2$ from $d(2w)/dw$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The chain rule, one link at a time', goal: 'Compute a weight’s gradient through a neuron by multiplying local slopes.', b: [
      ['p', R`A neuron’s loss is built in stages: $w \to z \to y \to L$. The <b>chain rule</b> says the overall sensitivity is the product of the sensitivities of each stage. <b>Backpropagation</b> applies this from the loss backwards, reusing each product on the way.`],
      ['an', R`Gears in a row. If gear B turns 3 times per turn of A, and C turns 2 times per turn of B, then C turns $3 \times 2 = 6$ times per turn of A.`],
      ['rule', 'Chain rule for one neuron', R`With $z = wx + b$, $y = \mathrm{ReLU}(z)$, $L = (y - t)^2$: $$\frac{\partial L}{\partial w} = \underbrace{2(y - t)}_{\partial L/\partial y}\cdot\underbrace{\mathrm{ReLU}'(z)}_{\partial y/\partial z}\cdot\underbrace{x}_{\partial z/\partial w},\qquad \frac{\partial L}{\partial b} = 2(y - t)\cdot\mathrm{ReLU}'(z)\cdot 1.$$`],
      ['ex', 'Numbers', R`$x = 2$, $w = 1$, $b = 0.5$, target $t = 1$.`, [
        R`Forward: $z = 2.5$, $y = 2.5$, $L = 1.5^2 = 2.25$.`,
        R`$\partial L/\partial y = 2(1.5) = 3$; $\partial y/\partial z = 1$ (since $z \gt 0$).`,
        R`$\partial L/\partial w = 3 \cdot 1 \cdot 2 = 6$ and $\partial L/\partial b = 3$ ✓.`]],
      ['trap', R`Forgetting the last link $\partial z/\partial w = x$. The weight’s gradient is scaled by the input it multiplies; the bias’s is not.`],
      ['ck', { k: 'num', q: R`Same neuron, but $x = 3$ (so $z = 3.5$, $y = 3.5$). What is $\partial L/\partial w$?`, a: 15,
        hint: R`$2(y - t)\cdot 1\cdot x$.`,
        sol: R`$2(2.5)\cdot 1 \cdot 3 = 15$.`,
        miss: [[5, R`That is $\partial L/\partial b$. Multiply by $x = 3$.`]] }],
      ['ck', { k: 'num', q: R`Now set $b = -3$ with $x = 2$, $w = 1$. What is $\partial L/\partial w$?`, a: 0,
        hint: R`Is $z$ positive?`,
        sol: R`$z = -1$, so ReLU’s slope is $0$ and the whole product is $0$.`,
        miss: [[-4, R`ReLU is off here ($z \lt 0$), so its slope $0$ kills the gradient.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Graphs and local derivatives', goal: 'Send a gradient backwards through addition, multiplication and an activation.', b: [
      ['p', R`Draw the calculation as a <b>computational graph</b>: each node is one simple operation. Each node only needs its own <b>local derivative</b>. On the way back, a node multiplies the gradient arriving from above (the <b>upstream</b> gradient) by its local derivative and passes the result to its inputs.`],
      ['an', R`A relay of messages. Each runner only knows their own conversion rate. They take the message they receive, scale it by their rate, and pass it on.`],
      ['rule', 'Local rules (upstream gradient $g$)', R`• $c = a + b$: $a$ and $b$ each receive $g$. • $c = a\cdot b$: $a$ receives $g\cdot b$, $b$ receives $g\cdot a$ (the inputs swap). • $y = \mathrm{ReLU}(z)$: $z$ receives $g$ if $z \gt 0$, else $0$. • $y = \tanh z$: $z$ receives $g(1 - y^2)$. • $y = \sigma(z)$: $z$ receives $g\,y(1 - y)$.`],
      ['ex', 'A multiply node', R`$c = a\cdot b$ with $a = 3$, $b = -2$, and upstream gradient $\partial L/\partial c = 5$.`, [
        R`To $a$: $5 \times b = 5 \times (-2) = -10$.`,
        R`To $b$: $5 \times a = 5 \times 3 = 15$.`,
        R`Check by nudging $a$ to $3.01$: $c$ moves by $-0.02$, so $L$ moves by about $5 \times (-0.02) = -0.1 = -10 \times 0.01$ ✓.`]],
      ['trap', R`Multiplying by your own value instead of the other input in a multiply node. $\partial(ab)/\partial a = b$, not $a$.`],
      ['ck', { k: 'num', q: R`$c = a\cdot b$ with $a = 4$, $b = 0.5$, upstream gradient $2$. What gradient reaches $b$?`, a: 8,
        hint: R`$b$ receives upstream times $a$.`,
        sol: R`$2 \times 4 = 8$.`,
        miss: [[1, R`That is what reaches $a$ ($2 \times 0.5$).`], [4, R`Multiply by the upstream gradient 2 as well.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'When a value is used twice, gradients add', goal: 'Add the gradients from every path that a value feeds into.', b: [
      ['p', R`If one value feeds into several operations, a change in it affects the loss along every path. Its total gradient is the <b>sum</b> of the gradients arriving along each path. This is why autograd engines use <code>+=</code> when collecting gradients.`],
      ['an', R`A shop that sells you a product and also charges you shipping that depends on it. Raising the price changes your bill through both lines, so you add the two effects.`],
      ['rule', 'Multivariable chain rule', R`If $L$ depends on $a$ through $u_1, \dots, u_k$: $$\frac{\partial L}{\partial a} = \sum_{i=1}^{k}\frac{\partial L}{\partial u_i}\frac{\partial u_i}{\partial a}.$$`],
      ['ex', 'Using a twice', R`$f = a\cdot b + a$ with $a = 2$, $b = 3$.`, [
        R`Path 1, through the product: $\partial(ab)/\partial a = b = 3$.`,
        R`Path 2, the direct term: $1$.`,
        R`Total: $3 + 1 = 4$ ✓. Check: $f(2.01) = 6.03 + 2.01 = 8.04$, up $0.04 = 4 \times 0.01$.`]],
      ['trap', R`Overwriting instead of accumulating. With <code>a.grad = ...</code> the last path wins and the other contributions are lost. PyTorch also accumulates across <code>backward()</code> calls, which is why you call <code>zero_grad()</code> each step.`],
      ['ck', { k: 'num', q: R`$f = a\cdot a$ built as one multiply node whose two inputs are both $a$. At $a = 5$, what is $df/da$?`, a: 10,
        hint: R`Each input slot receives the other input’s value; add both.`,
        sol: R`Slot 1 receives $5$, slot 2 receives $5$; total $10 = 2a$ ✓.`,
        miss: [[5, R`That is one slot only. Both slots are $a$, so add them.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Sigmoid plus cross-entropy gives p − y', goal: 'Use the p − y shortcut for the gradient of binary cross-entropy with respect to the logit.', b: [
      ['p', R`For a yes/no target $y \in \{0, 1\}$ the model outputs a <b>logit</b> $z$ (an unscaled score) and a probability $p = \sigma(z)$. <b>Binary cross-entropy</b> (BCE) punishes confident wrong answers heavily. Its gradient with respect to the logit is remarkably simple: $p - y$.`],
      ['an', R`A weather forecaster’s error: said 80% rain, it rained (1), so the miss is $0.8 - 1 = -0.2$: push the score up a little. Said 80%, no rain (0): miss $+0.8$, push it down a lot.`],
      ['rule', 'BCE and its gradient', R`$$L = -\bigl[y\ln p + (1 - y)\ln(1 - p)\bigr] = \ln(1 + e^{z}) - yz,\qquad \frac{\partial L}{\partial z} = p - y.$$ Averaged over a batch of $N$: each example’s logit gradient is $(p_i - y_i)/N$.`],
      ['ex', 'Your note 05.07, first row', R`Input $[0, 0]$ before training: hidden values 0 because biases start at 0, so the logit is 0. Batch of 4.`, [
        R`$p = \sigma(0) = 0.5$, target $0$.`,
        R`Logit gradient: $(0.5 - 0)/4 = 0.125$.`,
        R`Positive: raising this logit would raise the mean loss, so the update pushes it down ✓.`]],
      ['trap', R`Computing $\ln\sigma(z)$ directly for large $|z|$. $\sigma(z)$ rounds to exactly 0 or 1 and the log becomes $-\infty$. The form $\ln(1 + e^z) - yz$, computed with <code>np.logaddexp(0, z)</code>, stays finite.`],
      ['ck', { k: 'num', q: R`A batch of 4. One example has $p = 0.8$ and target $y = 1$. What is its logit gradient?`, a: -0.05,
        hint: R`$(p - y)/N$.`,
        sol: R`$(0.8 - 1)/4 = -0.05$: raise the logit a little.`,
        miss: [[0.05, R`Sign: $p - y = 0.8 - 1$ is negative.`], [-0.2, R`Divide by the batch size 4 for the mean loss.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Backprop through a layer in matrix form', goal: 'Compute weight, bias and input gradients of a dense layer with three matrix formulas.', b: [
      ['p', R`For a layer $Z = XW + \mathbf b$, let $\delta = \partial L/\partial Z$, one row per example. Then three formulas give everything. Each one has the same shape as the thing it is the gradient of, which is a quick way to remember them.`],
      ['an', R`Splitting a restaurant bill backwards. The total blame for each dish ($\delta$) is shared out to the ingredients ($W$) in proportion to how much of each ingredient went in ($X$).`],
      ['rule', 'Dense layer gradients', R`$$\frac{\partial L}{\partial W} = X^\top\delta,\qquad \frac{\partial L}{\partial\mathbf b} = \sum_{\text{rows}}\delta,\qquad \frac{\partial L}{\partial X} = \delta\,W^\top.$$ Shapes: $(d_{in}, N)(N, d_{out}) = (d_{in}, d_{out})$ ✓.`],
      ['ex', 'Your 05.03 network, output layer', R`$H = \begin{bmatrix} 1 & 0 \\ 0.5 & 0.5 \end{bmatrix}$, predictions $[2.1, 0.6]$, targets $[1, 0]$, MSE over $N = 2$.`, [
        R`$\delta = \partial L/\partial\hat Y = \tfrac{2}{N}(\hat Y - Y) = [[1.1], [0.6]]$.`,
        R`$\partial L/\partial W_2 = H^\top\delta = [[1(1.1) + 0.5(0.6)], [0(1.1) + 0.5(0.6)]] = [[1.4], [0.3]]$.`,
        R`$\partial L/\partial b_2 = 1.1 + 0.6 = 1.7$ ✓.`]],
      ['trap', R`Writing $\delta X^\top$ or $X\delta$. If the shapes do not come out as $(d_{in}, d_{out})$, the formula is wrong; let the shapes guide you.`],
      ['ck', { k: 'vec', q: R`Give $\partial L/\partial W_2$ from the example (a column of 2 numbers).`, a: [1.4, 0.3], l: ['row 1', 'row 2'],
        hint: R`$H^\top\delta$: each hidden unit’s values dotted with $[1.1, 0.6]$.`,
        sol: R`Unit 1: $1(1.1) + 0.5(0.6) = 1.4$. Unit 2: $0(1.1) + 0.5(0.6) = 0.3$.`,
        miss: [[[1.1, 0.6], R`That is $\delta$ itself. Multiply by $H^\top$.`]] }],
      ['ck', { k: 'num', q: R`Give $\partial L/\partial b_2$.`, a: 1.7,
        hint: R`Sum $\delta$ over the batch.`,
        sol: R`$1.1 + 0.6 = 1.7$.`,
        miss: [[0.85, R`The bias gradient is the sum over examples, not the mean; the $1/N$ is already inside $\delta$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Through the activation: the hidden layer', goal: 'Carry the gradient back through the output weights and the ReLU mask to the first layer.', b: [
      ['p', R`To reach the first layer, send $\delta$ back through $W_2$ with $\delta W_2^\top$, then through the activation by multiplying entry by entry with its slope. For ReLU the slope is a <b>mask</b>: 1 where the pre-activation was positive, 0 elsewhere. Then reuse the layer formulas.`],
      ['an', R`Water flowing back up a pipe network, then through a row of one-way valves. Valves that were closed on the way down (negative pre-activation) let nothing back.`],
      ['rule', 'Hidden layer', R`$$\delta_1 = \bigl(\delta W_2^\top\bigr)\odot f'(Z_1),\qquad \frac{\partial L}{\partial W_1} = X^\top\delta_1,\qquad \frac{\partial L}{\partial\mathbf b_1} = \sum_{\text{rows}}\delta_1.$$`],
      ['ex', 'Your 05.03 network, first layer', R`$\delta = [[1.1], [0.6]]$, $W_2 = [[2], [-1]]$, $Z_1 = \begin{bmatrix} 1 & -1 \\ 0.5 & 0.5 \end{bmatrix}$, $X = I$.`, [
        R`$\delta W_2^\top = \begin{bmatrix} 2.2 & -1.1 \\ 1.2 & -0.6 \end{bmatrix}$.`,
        R`ReLU mask from $Z_1$: $\begin{bmatrix} 1 & 0 \\ 1 & 1 \end{bmatrix}$, so $\delta_1 = \begin{bmatrix} 2.2 & 0 \\ 1.2 & -0.6 \end{bmatrix}$.`,
        R`$X = I$, so $\partial L/\partial W_1 = \delta_1$, and $\partial L/\partial\mathbf b_1 = [3.4, -0.6]$ ✓.`]],
      ['trap', R`Applying the mask from the activations $H$ instead of the pre-activations $Z_1$. For ReLU they agree on sign, but for tanh you must use $1 - H^2$ computed from the outputs, and for other activations getting this wrong changes the numbers.`],
      ['ck', { k: 'vec', q: R`Give $\partial L/\partial\mathbf b_1$ from the example.`, a: [3.4, -0.6], l: ['unit 1', 'unit 2'],
        hint: R`Sum each column of $\delta_1$.`,
        sol: R`$2.2 + 1.2 = 3.4$ and $0 + (-0.6) = -0.6$.`,
        miss: [[[3.4, -1.7], R`Apply the ReLU mask first: the $-1.1$ in row 1 becomes 0.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Gradient checking with finite differences', goal: 'Check an analytic gradient with a central difference and choose a sensible step.', b: [
      ['p', R`A falling loss does not prove the backward pass is right. A stronger check: nudge one parameter up by $h$, then down by $h$, and compare the loss change with your analytic gradient. The <b>central difference</b> is far more accurate than the one-sided version.`],
      ['an', R`Checking a speedometer by timing the car between two posts placed equally before and after a point, rather than starting the clock at the point itself.`],
      ['rule', 'Central difference', R`$$\frac{\partial L}{\partial w} \approx \frac{L(w + h) - L(w - h)}{2h},$$ error proportional to $h^2$. The forward difference $\frac{L(w + h) - L(w)}{h}$ has error proportional to $h$. Too small an $h$ (like $10^{-12}$) amplifies rounding error.`],
      ['ex', 'Derivative of $x^3$ at 1 (true value 3)', R`Use $h = 0.1$.`, [
        R`Forward: $(1.1^3 - 1)/0.1 = 0.331/0.1 = 3.31$, error $0.31$.`,
        R`Central: $(1.331 - 0.729)/0.2 = 3.01$, error $0.01$.`,
        R`About 30 times better for the same $h$ ✓. Your note uses $h = 10^{-5}$ with a relative tolerance of $10^{-4}$.`]],
      ['trap', R`Reusing a gradient stored from the previous training step. It belongs to the weights before the last update; recompute it at the current weights, as note 05.07 does.`],
      ['ck', { k: 'num', q: R`Central difference for $f(x) = x^2$ at $x = 3$ with $h = 0.1$?`, a: 6,
        hint: R`$(3.1^2 - 2.9^2)/0.2$.`,
        sol: R`$(9.61 - 8.41)/0.2 = 6$, exactly the true derivative: central differences are exact for quadratics.`,
        miss: [[6.1, R`That is the forward difference $(9.61 - 9)/0.1$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Vanishing and exploding gradients', goal: 'Estimate how a gradient shrinks or grows through many layers.', b: [
      ['p', R`Backprop multiplies one local slope per layer. If those factors are usually below 1, the gradient reaching early layers <b>vanishes</b>; if above 1, it <b>explodes</b>. The sigmoid’s slope is at most $0.25$, so deep sigmoid stacks starve early layers. Fixes include ReLU-family activations, careful initialisation, normalisation layers and residual connections.`],
      ['an', R`A whisper passed down a line of people, each repeating it at a quarter of the volume. After a few people nobody can hear it.`],
      ['rule', 'Product of slopes', R`Through $k$ sigmoid layers (ignoring weights), the gradient is scaled by at most $0.25^k$: $0.25^{10} \approx 9.5\times10^{-7}$. Weights multiply in too: per-layer factors of $1.5$ give $1.5^{10} \approx 58$.`],
      ['ex', 'Three sigmoid layers', R`Best case for the slopes.`, [
        R`Each contributes at most $0.25$.`,
        R`$0.25^3 = 0.015625$.`,
        R`So at least 64 times weaker after three layers ✓.`]],
      ['trap', R`Blaming the learning rate. A bigger learning rate scales every layer equally; it cannot fix a gradient that is a million times smaller in layer 1 than in layer 10.`],
      ['ck', { k: 'num', q: R`Through 5 sigmoid layers, at least how many times smaller is the gradient (best case for the slopes)?`, a: 1024,
        hint: R`$1/0.25^5 = 4^5$.`,
        sol: R`$4^5 = 1024$.`,
        miss: [[20, R`Factors multiply: $4 \times 4 \times 4 \times 4 \times 4$, not $5 \times 4$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Automatic differentiation, as in micrograd', goal: 'Explain how reverse-mode autodiff records a graph and why it suits training.', b: [
      ['p', R`An <b>autograd</b> engine wraps each number in an object that remembers its inputs and a small function that applies its local rule backwards. Calling <code>backward()</code> on the loss sorts the graph so each node comes after everything it feeds (a <b>topological order</b>), then walks it in reverse, calling each node’s rule and accumulating with <code>+=</code>. This is <b>reverse mode</b>: one backward pass gives the gradient for every parameter, at a cost of a small multiple of the forward pass.`],
      ['an', R`A detective retracing a crime scene: starting from the outcome and walking back through every recorded step, assigning a share of the blame to each clue along the way.`],
      ['rule', 'Reverse versus forward mode', R`For $f: \mathbb R^n \to \mathbb R$ (many parameters, one loss), reverse mode needs one backward pass; forward mode needs $n$ passes, one per input direction. Reverse mode must store forward activations, which is where training memory goes.`],
      ['ex', 'micrograd’s multiply node', R`In micrograd (github.com/karpathy/micrograd), <code>__mul__</code> creates an output and defines its backward rule.`, [
        R`<code>self.grad += other.data * out.grad</code>`,
        R`<code>other.grad += self.data * out.grad</code>`,
        R`These are the "inputs swap" rule from lesson 3, with <code>+=</code> from lesson 4. Your note’s <code>dw2 = hidden.T @ dz2</code> is the same rule applied to whole matrices ✓.`]],
      ['trap', R`Believing autograd differentiates your formula symbolically. It differentiates the exact sequence of operations that ran, including branches taken; a different input can record a different graph.`],
      ['ck', { k: 'choice', q: R`Why do deep learning libraries use reverse mode rather than forward mode?`, o: [
        [R`The loss is one number depending on millions of parameters; reverse mode gets all their gradients in one backward pass.`, true, R`Forward mode would need one pass per parameter.`],
        [R`Reverse mode needs no memory for activations.`, false, R`It needs more memory: the forward activations must be kept for the backward pass.`],
        [R`Forward mode cannot handle ReLU.`, false, R`Both modes handle ReLU.`]],
        hint: R`Count inputs and outputs of the loss.`, sol: R`Many inputs, one output: reverse mode is the efficient direction.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Softmax cross-entropy and the Jacobian trick', goal: 'Derive and use the p − y gradient for softmax with cross-entropy over many classes.', b: [
      ['p', R`With $K$ classes the model outputs logits $\mathbf z$, probabilities $\mathbf p = \mathrm{softmax}(\mathbf z)$, and the loss is $-\ln p_c$ for the correct class $c$. The softmax <b>Jacobian</b> (the table of every $\partial p_i/\partial z_j$) is $K\times K$, but when combined with the log loss it collapses to a single vector: $\mathbf p$ minus the one-hot target. Libraries fuse the two for exactly this reason, and for numerical stability.`],
      ['an', R`An election recount where the result is reported as "votes you got minus votes you should have got" for each candidate: no need to tabulate how every vote affected every other candidate’s share.`],
      ['rule', 'Fused gradient', R`$$\frac{\partial p_i}{\partial z_j} = p_i(\delta_{ij} - p_j),\qquad L = -\ln p_c \ \Rightarrow\ \frac{\partial L}{\partial z_j} = p_j - [j = c].$$`],
      ['ex', 'Logits [2, 1, 0], correct class 0', R`Compute the gradient with respect to the logits.`, [
        R`$\mathbf p = [0.6652, 0.2447, 0.0900]$.`,
        R`Subtract the one-hot $[1, 0, 0]$.`,
        R`Gradient $[-0.3348, 0.2447, 0.0900]$ ✓. It sums to 0, as it must, because adding a constant to every logit changes nothing.`]],
      ['trap', R`Applying softmax in the model and then passing probabilities to PyTorch’s <code>cross_entropy</code>. That function expects raw logits and applies log-softmax itself; feeding it probabilities silently trains a different objective.`],
      ['ck', { k: 'vec', q: R`Logits $[0, 0, \ln 2]$ (so $\mathbf p = [0.25, 0.25, 0.5]$), correct class 2 (the third). Give the gradient with respect to the logits.`, a: [0.25, 0.25, -0.5], l: ['class 0', 'class 1', 'class 2'],
        hint: R`$\mathbf p$ minus the one-hot for class 2.`,
        sol: R`$[0.25 - 0, 0.25 - 0, 0.5 - 1] = [0.25, 0.25, -0.5]$.`,
        miss: [[[0.25, 0.25, 0.5], R`Subtract 1 at the correct class.`]] }]
    ]}
  ],
  practice: [
    [1, R`$L(w) = (3w - 6)^2$. Find $dL/dw$ at $w = 1$ and say which way to move $w$.`, R`Chain rule: outer derivative times inner derivative $3$.`, R`$2(3w - 6)\cdot 3 = 6(3 - 6) = -18$. Negative, so increase $w$ (the minimum is at $w = 2$).`],
    [1, R`$f = (a + b)\cdot c$ with $a = 1$, $b = 2$, $c = -1$. Find $\partial f/\partial a$, $\partial f/\partial b$, $\partial f/\partial c$.`, R`The add node passes the multiply node’s gradient straight through.`, R`$\partial f/\partial(a + b) = c = -1$, so $\partial f/\partial a = \partial f/\partial b = -1$. $\partial f/\partial c = a + b = 3$.`],
    [2, R`A tanh unit has $z = 0.5$ and upstream gradient $2$. What gradient reaches $z$?`, R`Local slope $1 - \tanh^2 z$.`, R`$\tanh 0.5 \approx 0.4621$, slope $1 - 0.2135 = 0.7864$, so $2 \times 0.7864 \approx 1.573$.`],
    [2, R`Derive $\partial L/\partial z = p - y$ for $L = -[y\ln\sigma(z) + (1 - y)\ln(1 - \sigma(z))]$.`, R`Use $\sigma' = \sigma(1 - \sigma)$, $\frac{d}{dz}\ln\sigma = 1 - \sigma$ and $\frac{d}{dz}\ln(1 - \sigma) = -\sigma$.`, R`$\partial L/\partial z = -[y(1 - p) + (1 - y)(-p)] = -[y - yp - p + yp] = p - y$.`],
    [2, R`$X$ is $(64, 20)$ and $W$ is $(20, 5)$. Give the shapes of $\delta$, $\partial L/\partial W$, $\partial L/\partial\mathbf b$ and $\partial L/\partial X$, and explain why $X^\top\delta$ sums over the batch.`, R`Each gradient matches its variable’s shape.`, R`$\delta$: $(64, 5)$. $\partial L/\partial W = X^\top\delta$: $(20, 5)$. $\partial L/\partial\mathbf b$: $(5,)$. $\partial L/\partial X = \delta W^\top$: $(64, 20)$. Entry $(i, j)$ of $X^\top\delta$ is $\sum_n X_{ni}\delta_{nj}$: every example adds its own contribution to the shared weight.`],
    [3, R`Prove $\partial L/\partial X = \delta W^\top$ for $Z = XW$ using indices.`, R`$Z_{nj} = \sum_k X_{nk}W_{kj}$.`, R`$\partial L/\partial X_{nk} = \sum_j \frac{\partial L}{\partial Z_{nj}}\frac{\partial Z_{nj}}{\partial X_{nk}} = \sum_j \delta_{nj}W_{kj} = (\delta W^\top)_{nk}$.`],
    [3, R`Use Taylor series to show the forward difference has error $O(h)$ and the central difference $O(h^2)$. Why is $h = 10^{-12}$ a bad choice in float64?`, R`Expand $f(x \pm h)$ to third order.`, R`$f(x + h) = f + hf' + \tfrac{h^2}{2}f'' + O(h^3)$, so the forward difference is $f' + \tfrac{h}{2}f'' + O(h^2)$. Subtracting the expansions of $f(x + h)$ and $f(x - h)$ cancels the $f''$ terms, leaving $f' + O(h^2)$. Rounding error is about $\varepsilon|f|/h$ with $\varepsilon \approx 10^{-16}$; at $h = 10^{-12}$ that is about $10^{-4}|f|$, far worse than the truncation error. A step near $10^{-5}$ balances the two for central differences.`],
    [3, R`You switch the loss from the mean over the batch to the sum. What happens to every gradient, and how must the learning rate change to keep identical updates?`, R`The sum is $N$ times the mean.`, R`All gradients grow by a factor of $N$. With plain gradient descent, dividing the learning rate by $N$ gives the same updates. Adam is nearly unaffected, because it divides by the gradient’s own scale.`],
    [4, R`Derive $\partial L/\partial z_j = p_j - [j = c]$ for softmax with cross-entropy from the Jacobian $\partial p_i/\partial z_j = p_i(\delta_{ij} - p_j)$.`, R`$L = -\ln p_c$, so $\partial L/\partial p_i$ is nonzero only for $i = c$.`, R`$\partial L/\partial z_j = -\frac{1}{p_c}\,p_c(\delta_{cj} - p_j) = p_j - \delta_{cj}$. The $K\times K$ Jacobian is never formed.`],
    [4, R`Reverse mode stores every activation for the backward pass. Describe gradient checkpointing, and estimate its memory and extra compute for a chain of $L$ layers when keeping one checkpoint every $\sqrt L$ layers.`, R`Recompute missing activations from the nearest checkpoint during the backward pass.`, R`Keep only $\sqrt L$ checkpoints. During the backward pass, rerun the forward pass for one segment of $\sqrt L$ layers at a time, holding its activations temporarily. Memory: about $\sqrt L + \sqrt L = O(\sqrt L)$ layers of activations instead of $L$. Compute: roughly one extra forward pass in total, about 33% more than forward plus backward. Large models use exactly this trade.`]
  ]
});
}
