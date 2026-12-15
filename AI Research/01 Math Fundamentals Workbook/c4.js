{
COURSE.push({
  id: 'c4', num: '4', title: 'Gradients, the chain rule and backprop', blurb: 'Partial derivatives, the gradient, gradient descent and its learning rate, the chain rule, and backpropagation written out by hand and in Python.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Partial derivatives', goal: 'Differentiate a function of several inputs with respect to one input while holding the others fixed.', b: [
      ['p', R`A model has many parameters. To improve it we ask, one parameter at a time: if I nudge just this one, how fast does the loss change? Take the small loss $$L(w, b) = (w - 1)^2 + (b + 2)^2,$$ smallest at $w = 1$, $b = -2$. Start at $w = 3$, $b = -1$, where $L = 4 + 1 = 5$.`],
      ['an', R`A mixing desk with two sliders. To learn what the bass slider does, you leave the treble alone and move only the bass. A partial derivative is that controlled experiment.`],
      ['rule', 'Partial derivative', R`$\dfrac{\partial L}{\partial w}$ is the ordinary derivative of $L$ with respect to $w$, treating every other input as a constant. Here $\dfrac{\partial L}{\partial w} = 2(w - 1)$ and $\dfrac{\partial L}{\partial b} = 2(b + 2)$.`],
      ['ex', 'At the starting point', R`Evaluate both partials at $(3, -1)$ and test one numerically.`, [
        R`$\partial L/\partial w = 2(3 - 1) = 4$; $\ \partial L/\partial b = 2(-1 + 2) = 2$.`,
        R`Nudge $w$ to $3.01$ with $b = -1$ held: $L = 2.01^2 + 1 = 5.0401$.`,
        R`Change $0.0401 \approx 4\times0.01$ ✓.`]],
      ['trap', R`Forgetting to hold the others fixed. When differentiating in $w$, the term $(b + 2)^2$ is a constant and contributes $0$, even though it is not zero itself.`],
      ['ck', { k: 'num', q: R`For $f(x, y) = x^2y + 3y$, find $\partial f/\partial x$ at $(2, 5)$.`, a: 20, hint: R`Treat $y$ as a constant: $\partial f/\partial x = 2xy$.`, sol: R`$2\cdot2\cdot5 = 20$.`, miss: [[23, R`$3y$ does not depend on $x$, so it contributes 0.`], [4, R`Keep the factor $y = 5$: $2xy$, not $2x$.`]] }],
      ['ck', { k: 'num', q: R`Same $f$: find $\partial f/\partial y$ at $(2, 5)$.`, a: 7, hint: R`Treat $x$ as a constant: $x^2 + 3$.`, sol: R`$4 + 3 = 7$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'The gradient vector', goal: 'Collect partial derivatives into a gradient and read its direction.', b: [
      ['p', R`Stack the partial derivatives, in the same order as the inputs, into one vector: the <b>gradient</b> $\nabla L$. For our loss, $\nabla L(w, b) = [2(w - 1),\ 2(b + 2)]$ and $\nabla L(3, -1) = [4, 2]$.`],
      ['an', R`On a foggy hillside, the gradient is an arrow painted at your feet pointing straight uphill, and its length says how steep it is.`],
      ['rule', 'Gradient', R`$\nabla f = \left[\dfrac{\partial f}{\partial x_1}, \dots, \dfrac{\partial f}{\partial x_n}\right]$. For a smooth $f$, a nonzero gradient points in the direction of <b>fastest local increase</b> (under ordinary Euclidean distance); $-\nabla f$ is fastest decrease. Small changes: $\Delta f \approx \nabla f\cdot\Delta\mathbf x$.`],
      ['ex', 'Predict a two-parameter change', R`At $(3, -1)$, estimate $\Delta L$ for the move $\Delta = [0.01, -0.02]$.`, [
        R`$\nabla L\cdot\Delta = 4(0.01) + 2(-0.02) = 0.04 - 0.04 = 0$.`,
        R`Prediction: almost no change. This move runs along a contour of the loss.`,
        R`Exact: $(2.01)^2 + (0.98)^2 = 5.0005$ ✓ (only a second-order change).`]],
      ['trap', R`Reading a zero gradient as "minimum found". It only means there is no preferred direction locally: it could be a minimum, a maximum or a saddle.`],
      ['ck', { k: 'vec', q: R`Find $\nabla f$ at $(1, 2)$ for $f(x, y) = x^2 + 3xy$.`, a: [8, 3], l: ['∂f/∂x', '∂f/∂y'], hint: R`$\partial_x = 2x + 3y$, $\partial_y = 3x$.`, sol: R`$[2 + 6, 3] = [8, 3]$.`, miss: [[[2, 3], R`$\partial f/\partial x$ also picks up $3y$ from $3xy$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Gradient descent', goal: 'Take one gradient-descent step and confirm the loss drops.', b: [
      ['p', R`To lower the loss, step <b>against</b> the gradient. The step size is the <b>learning rate</b> $\eta$ (eta). Repeat, and you have the algorithm that trains almost every neural network.`],
      ['an', R`Walking downhill in fog: look at the slope under your feet, take a step downhill, look again. You never see the valley; you just keep stepping down.`],
      ['rule', 'Update rule', R`$$\boldsymbol\theta_{\text{new}} = \boldsymbol\theta - \eta\,\nabla L(\boldsymbol\theta)$$ where $\boldsymbol\theta$ is the vector of all parameters.`],
      ['ex', 'One step', R`From $(w, b) = (3, -1)$ with $\eta = 0.25$.`, [
        R`Gradient: $[4, 2]$.`,
        R`Step: $[3, -1] - 0.25[4, 2] = [3 - 1, -1 - 0.5] = [2, -1.5]$.`,
        R`New loss: $(2 - 1)^2 + (-1.5 + 2)^2 = 1 + 0.25 = 1.25$, down from $5$ ✓.`]],
      ['trap', R`Adding the gradient. $\theta + \eta\nabla L$ climbs uphill: gradient <b>ascent</b>. (Ascent is right when maximising, e.g. a reward in reinforcement learning.)`],
      ['ck', { k: 'vec', q: R`From $(3, -1)$, take one step with $\eta = 0.1$ on the same loss.`, a: [2.6, -1.2], l: ['w', 'b'], hint: R`Subtract $0.1\cdot[4, 2]$.`, sol: R`$[3 - 0.4, -1 - 0.2] = [2.6, -1.2]$. Loss $2.56 + 0.64 = 3.2$.`, miss: [[[3.4, -0.8], R`You added the gradient; descent subtracts it.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Choosing the learning rate', goal: 'Predict when a step size converges, overshoots or diverges.', b: [
      ['p', R`The gradient is a local promise. A step too large leaves the region where the promise holds. Keep one term, $L(w) = (w - 1)^2$, starting at $w = 3$ (derivative $4$).`],
      ['an', R`Parking a car. Tiny taps on the pedal take forever; one huge shove sends you past the space, maybe further away than you started.`],
      ['rule', 'For L(w) = (w − 1)²', R`One step gives $w - 1 \leftarrow (1 - 2\eta)(w - 1)$. So the distance to the minimum is multiplied by $1 - 2\eta$ each step:<br>• $0 \lt \eta \lt 0.5$: shrinks smoothly. • $\eta = 0.5$: lands exactly. • $0.5 \lt \eta \lt 1$: overshoots but converges. • $\eta \ge 1$: never settles ($\eta > 1$ diverges).<br>In general, for a quadratic with curvature $f''$, steps are stable when $\eta \lt 2/f''$.`],
      ['viz', 'gd', 'Set η to 0.5 (one step lands on w = 1), then 0.9, then 1.2. Increase Steps to watch it diverge.', { eta: 0.25, w0: 3, steps: 3 }],
      ['ex', 'Too big', R`From $w = 3$ with $\eta = 1.2$.`, [
        R`$w_{\text{new}} = 3 - 1.2\cdot4 = -1.8$.`,
        R`Loss goes from $(3 - 1)^2 = 4$ to $(-2.8)^2 = 7.84$.`,
        R`Factor $1 - 2.4 = -1.4$: each step is 1.4× further away ✓, with alternating sides.`]],
      ['trap', R`Blaming the gradient when loss explodes. A correct gradient with too large a learning rate makes things worse. When a loss turns into NaN early in training, the learning rate (or missing warmup) is the first suspect.`],
      ['ck', { k: 'num', q: R`On $L(w) = (w - 1)^2$, what learning rate reaches the minimum in exactly one step from any start?`, a: 0.5, hint: R`Make the factor $1 - 2\eta$ zero.`, sol: R`$1 - 2\eta = 0 \Rightarrow \eta = 0.5$. (That is $1/f''$, the Newton step for this curvature.)`, miss: [[1, R`$\eta = 1$ gives factor $-1$: it bounces between $w = 3$ and $w = -1$ forever.`]] }]
    ]},
    { id: 'l5', lv: 1, title: 'The chain rule', goal: 'Differentiate a nested function by multiplying local rates.', b: [
      ['p', R`Nested operations multiply their rates. If $u = 2x + 1$ and $y = u^2$, a small change in $x$ changes $u$ twice as much, and each change in $u$ changes $y$ by $2u$ times as much.`],
      ['an', R`Gears. Gear A turns gear B 2 times per turn; gear B turns gear C 10 times per turn. One turn of A spins C $2\times10 = 20$ times.`],
      ['rule', 'Chain rule', R`$$\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx},\qquad \big(f(g(x))\big)' = f'(g(x))\cdot g'(x).$$ Evaluate each local rate at its own intermediate value.`],
      ['ex', 'Follow the change', R`$u = 2x + 1$, $y = u^2$. Find $dy/dx$ at $x = 2$.`, [
        R`Forward: $u = 5$, $y = 25$.`,
        R`Local rates: $dy/du = 2u = 10$; $du/dx = 2$.`,
        R`Multiply: $10\cdot2 = 20$.`,
        R`Check: $x = 2.01$ gives $u = 5.02$, $y = 25.2004$; change $0.2004 \approx 20\times0.01$ ✓.`]],
      ['trap', R`Evaluating the outer derivative at $x$ instead of at $u$. $dy/du = 2u$ must use $u = 5$, not $x = 2$.`],
      ['ck', { k: 'num', q: R`Same functions, at $x = 1$: what is $dy/dx$?`, a: 12, hint: R`$u = 3$.`, sol: R`$2u\cdot2 = 2\cdot3\cdot2 = 12$.`, miss: [[4, R`$dy/du$ uses $u = 3$, not $x = 1$: $2\cdot3 = 6$, times 2.`], [6, R`Multiply by $du/dx = 2$ as well.`]] }],
      ['ck', { k: 'num', q: R`Find $\dfrac{d}{dx}e^{3x}$ at $x = 0$.`, a: 3, hint: R`Outer $e^u$, inner $u = 3x$.`, sol: R`$e^{3x}\cdot3$; at $0$: $3$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Computational graphs', goal: 'Break an expression into a graph of simple nodes and multiply local derivatives along it.', b: [
      ['p', R`Autograd libraries split every expression into tiny operations (add, multiply, exp) called <b>nodes</b>. Each node knows only its own local derivative. The chain rule glues them together.`],
      ['an', R`A relay race. Each runner only knows their own leg. The total time depends on every leg, and you can analyse the race one handoff at a time.`],
      ['rule', 'One neuron as a graph', R`$z = wx + b$, $\ a = \sigma(z)$, $\ L = (a - t)^2$. Then $$\frac{\partial L}{\partial w} = \underbrace{2(a - t)}_{\partial L/\partial a}\cdot\underbrace{\sigma(z)(1 - \sigma(z))}_{\partial a/\partial z}\cdot\underbrace{x}_{\partial z/\partial w}.$$`],
      ['ex', 'Numbers through the graph', R`$w = 0$, $b = 0$, $x = 2$, $t = 1$.`, [
        R`Forward: $z = 0$, $a = \sigma(0) = 0.5$, $L = 0.25$.`,
        R`Local rates: $\partial L/\partial a = 2(0.5 - 1) = -1$; $\ \partial a/\partial z = 0.25$; $\ \partial z/\partial w = x = 2$.`,
        R`Multiply: $\partial L/\partial w = -1\cdot0.25\cdot2 = -0.5$. Negative, so increasing $w$ lowers the loss ✓ (it pushes $a$ toward $1$).`]],
      ['trap', R`Recomputing forward values during the backward pass with different numbers. The backward pass must use the values saved from <b>this</b> forward pass, which is why frameworks keep activations in memory during training.`],
      ['ck', { k: 'num', q: R`Same neuron: find $\partial L/\partial b$.`, a: -0.25, hint: R`$\partial z/\partial b = 1$.`, sol: R`$-1\cdot0.25\cdot1 = -0.25$.`, miss: [[-0.5, R`That is $\partial L/\partial w$; for $b$ the last factor is 1, not $x$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Backprop for one linear neuron', goal: 'Derive and compute dL/dw and dL/db for y = wx + b with squared error.', b: [
      ['p', R`Backpropagation is the chain rule run from the loss backwards. First a <b>forward pass</b> computes the prediction and loss, saving the intermediate values. Then a <b>backward pass</b> multiplies local rates from the loss back to each parameter.`],
      ['an', R`Tracing a typo in a printed report back through the editors who handled it: start at the final page and walk back through each handoff.`],
      ['rule', 'Gradients for squared error', R`For $y = wx + b$ and $L = (y - t)^2$: $$\frac{\partial L}{\partial y} = 2(y - t),\quad \frac{\partial L}{\partial w} = 2(y - t)\,x,\quad \frac{\partial L}{\partial b} = 2(y - t).$$`],
      ['ex', 'By hand', R`$w = 2$, $b = 1$, $x = 3$, target $t = 5$.`, [
        R`Forward: $y = 7$, $L = (7 - 5)^2 = 4$.`,
        R`$\partial L/\partial y = 2\cdot2 = 4$.`,
        R`$\partial L/\partial w = 4\cdot3 = 12$; $\ \partial L/\partial b = 4$.`,
        R`Both positive: shrinking $w$ and $b$ lowers $y$ toward $5$ ✓.`]],
      ['p', R`<pre class="code"><code>w, b = 2.0, 1.0
x, t = 3.0, 5.0
y = w * x + b            # forward: save y
loss = (y - t) ** 2
dy = 2 * (y - t)         # backward: dL/dy
dw, db = dy * x, dy      # 12.0, 4.0
lr = 0.01
w, b = w - lr * dw, b - lr * db   # separate update step</code></pre>`],
      ['trap', R`Reading a gradient as "how much this parameter caused the loss". It is a local sensitivity. A huge gradient on $w$ only says the loss reacts strongly to small changes of $w$ right now.`],
      ['ck', { k: 'num', q: R`$w = 1$, $b = 0$, $x = -2$, $t = 1$. Compute $\partial L/\partial w$.`, a: 12, hint: R`$y = -2$, so $\partial L/\partial y = 2(-3) = -6$.`, sol: R`$\partial L/\partial w = -6\cdot(-2) = 12$.`, miss: [[-12, R`The input $x = -2$ is negative: $-6\times(-2) = +12$.`], [-6, R`That is $\partial L/\partial y$ (and $\partial L/\partial b$). Multiply by $x$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Paths add: the multivariable chain rule', goal: 'Sum gradient contributions when one value feeds several places.', b: [
      ['p', R`When a value is used twice, a change in it travels along two paths to the output. The chain rule multiplies along each path and <b>adds</b> the paths. This is why gradients <b>accumulate</b> in autograd.`],
      ['an', R`A river splits around an island and rejoins. The water arriving downstream is the sum of both channels.`],
      ['rule', 'Multivariable chain rule', R`If $L$ depends on $x$ through $u_1, \dots, u_k$: $$\frac{\partial L}{\partial x} = \sum_{j=1}^{k}\frac{\partial L}{\partial u_j}\frac{\partial u_j}{\partial x}.$$`],
      ['ex', 'A value used twice', R`$f = (x + y)\cdot x$ at $x = 2$, $y = 3$. Find $\partial f/\partial x$ with paths.`, [
        R`Name pieces: $s = x + y = 5$, $f = s\cdot x$.`,
        R`Path through $s$: $\partial f/\partial s\cdot\partial s/\partial x = x\cdot1 = 2$.`,
        R`Direct path: $\partial f/\partial x|_{s \text{ fixed}} = s = 5$.`,
        R`Sum: $7$. Check: $f = x^2 + xy$ gives $2x + y = 7$ ✓.`]],
      ['trap', R`Overwriting instead of adding. If code sets <code>grad = contribution</code> on each path, only the last path survives. Autograd adds with <code>+=</code>, which is also why you must zero gradients between training steps.`],
      ['ck', { k: 'num', q: R`Same $f = (x + y)x$ at $(2, 3)$: what is $\partial f/\partial y$?`, a: 2, hint: R`$y$ reaches $f$ only through $s$.`, sol: R`$\partial f/\partial s\cdot\partial s/\partial y = x\cdot1 = 2$.` }],
      ['ck', { k: 'num', q: R`$g = x\cdot x\cdot x$ built as two multiply nodes. At $x = 2$, how many paths reach $x$, and what is $dg/dx$? Enter $dg/dx$.`, a: 12, hint: R`Three uses of $x$, each path contributes the product of the other two.`, sol: R`Three paths, each contributing $x\cdot x = 4$: total $12 = 3x^2$ ✓.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Forward save, backward, update', goal: 'Lay out a full training step and keep gradient computation separate from the parameter update.', b: [
      ['p', R`A training step has four parts, always in this order: (1) forward pass, saving intermediates; (2) loss; (3) backward pass, filling a gradient for every parameter; (4) update, done by an <b>optimizer</b>. Computing gradients changes nothing by itself.`],
      ['an', R`A doctor's visit: measure (forward), diagnose (loss), work out which treatment helps (backward), then actually prescribe (update). Diagnosis alone cures nobody.`],
      ['rule', 'A minimal training loop', R`<pre class="code"><code>w, b, lr = 0.0, 0.0, 0.1
data = [(1.0, 3.0), (2.0, 5.0)]
for step in range(1000):
    dw = db = 0.0                    # zero the gradients
    for x, t in data:
        y = w * x + b                # forward
        dy = 2 * (y - t) / len(data) # mean squared error
        dw += dy * x                 # backward: accumulate
        db += dy
    w -= lr * dw                     # update
    b -= lr * db
print(round(w, 3), round(b, 3))      # 2.0 1.0</code></pre>`],
      ['ex', 'Trace the first step', R`Start $w = b = 0$, data $(1, 3)$ and $(2, 5)$, $\eta = 0.1$.`, [
        R`Predictions $0, 0$. $dy$: $2(0 - 3)/2 = -3$ and $2(0 - 5)/2 = -5$.`,
        R`$dw = -3\cdot1 + (-5)\cdot2 = -13$; $\ db = -8$.`,
        R`Update: $w = 0 - 0.1(-13) = 1.3$, $b = 0.8$ ✓. Repeating converges to the exact fit $w = 2$, $b = 1$.`]],
      ['trap', R`Forgetting to zero gradients. Without <code>dw = db = 0.0</code> each step would add onto the previous step's gradients, and the updates would grow and become wrong.`],
      ['ck', { k: 'choice', q: R`After <code>loss.backward()</code> in PyTorch, what has changed?`, o: [
        [R`Each parameter's <code>.grad</code> now holds (adds) its gradient; the weights themselves are unchanged.`, true, R`Right: the optimizer's <code>step()</code> performs the update.`],
        [R`The weights have moved one step downhill.`, false, R`That is <code>optimizer.step()</code>, a separate call.`],
        [R`The loss has been reduced.`, false, R`Nothing has been updated yet, so the loss is the same.`]],
        hint: R`Separate computing gradients from using them.`, sol: R`<code>backward()</code> only computes and accumulates gradients into <code>.grad</code>. The update happens in <code>optimizer.step()</code>.` }]
    ]},
    { id: 'l10', lv: 4, title: 'Vanishing gradients and the cost of backprop', goal: 'Explain why deep chains shrink or blow up gradients, and why reverse mode is cheap.', b: [
      ['p', R`A gradient through $L$ layers is a product of $L$ local factors. Products of many numbers below 1 vanish; above 1 they explode. This single fact shaped decades of architecture design.`],
      ['an', R`Whispering a message down a line of 20 people. If each person passes on 80% of what they heard, the last person hears almost nothing.`],
      ['rule', 'Two facts about deep chains', R`• Sigmoid's slope is at most $0.25$, so through $n$ sigmoid layers (with unit weights) the gradient can shrink by $0.25^n$; $0.25^{10} \approx 9.5\times10^{-7}$.<br>• Fixes: ReLU-family activations (slope 1 when active), careful initialisation, normalisation layers, and <b>residual connections</b> $x + f(x)$, whose derivative $1 + f'(x)$ always contains a path of slope 1.<br>• Cost: <b>reverse mode</b> (backprop) gets the gradient for all parameters in roughly 2 to 3 times the cost of one forward pass, however many parameters there are. Forward-mode differentiation would need one pass per input direction.`],
      ['ex', 'Residuals rescue the product', R`Five layers each with local slope $0.25$, with and without a residual path.`, [
        R`Plain chain: $0.25^5 \approx 0.00098$.`,
        R`Residual layers: each factor is $1 + 0.25 = 1.25$, so $1.25^5 \approx 3.05$.`,
        R`The signal survives ✓ (and normalisation keeps it from growing without bound).`]],
      ['trap', R`Assuming vanishing gradients only affect sigmoid nets. Any long product can vanish or explode: recurrent nets over long sequences hit it in time rather than depth, which led to LSTMs and gradient clipping.`],
      ['ck', { k: 'num', q: R`Through how many sigmoid layers, each contributing its maximum slope, does a gradient first shrink below $0.001$?`, a: 5, hint: R`Find the smallest $n$ with $0.25^n \lt 0.001$.`, sol: R`$0.25^4 \approx 0.0039$, $0.25^5 \approx 0.00098$. So $n = 5$.`, miss: [[4, R`$0.25^4 = 0.0039$, still above $0.001$.`]] }],
      ['ck', { k: 'choice', q: R`A model has 1 billion parameters and one scalar loss. Why is reverse mode the right choice?`, o: [
        [R`One backward pass gives all 1 billion partial derivatives at a small multiple of the forward cost.`, true, R`Exactly. Reverse mode scales with the number of outputs (1), not inputs.`],
        [R`It needs less memory than forward mode.`, false, R`The opposite: reverse mode must store activations from the forward pass.`],
        [R`It is exact, while forward mode is approximate.`, false, R`Both modes compute exact derivatives (up to rounding).`]],
        hint: R`Count passes needed: one per output (reverse) or one per input (forward).`, sol: R`Reverse mode costs about one forward-plus-backward pass per scalar output. With one loss and $10^9$ inputs, that is vastly cheaper than $10^9$ forward-mode passes. The price is memory for saved activations.` }]
    ]}
  ],
  practice: [
    [1, R`Find $\nabla f$ for $f(x, y) = 3x - 2y + 7$. Why is it the same everywhere?`, R`Partials of a plane.`, R`$[3, -2]$. A plane has constant slope in each direction.`],
    [1, R`$y = (3x - 1)^2$. Find $dy/dx$ at $x = 1$.`, R`Outer $u^2$, inner $3x - 1$.`, R`$2(3x - 1)\cdot3$; at $x = 1$: $2\cdot2\cdot3 = 12$.`],
    [2, R`One gradient-descent step on $L(w, b) = (w - 1)^2 + (b + 2)^2$ from $(0, 0)$ with $\eta = 0.25$. New point and loss?`, R`$\nabla L(0, 0) = [-2, 4]$.`, R`$[0, 0] - 0.25[-2, 4] = [0.5, -1]$. Loss $0.25 + 1 = 1.25$ (from 5).`],
    [2, R`For $L(w) = 3(w - 2)^2$, find the largest learning rate for which gradient descent still converges.`, R`Curvature $L'' = 6$; stable when $\eta \lt 2/L''$.`, R`Factor per step $1 - 6\eta$; need $|1 - 6\eta| \lt 1$, so $0 \lt \eta \lt 1/3$.`],
    [2, R`$z = wx + b$, $a = \tanh z$, $L = (a - t)^2$. Write $\partial L/\partial w$.`, R`Three local factors.`, R`$2(a - t)\,(1 - \tanh^2 z)\,x$.`],
    [3, R`$f = xy + \sin(x)$. Compute $\partial f/\partial x$ at $(0, 3)$ using two paths.`, R`Path through $xy$ and path through $\sin x$.`, R`$y + \cos x = 3 + 1 = 4$.`],
    [3, R`Batch MSE: $L = \tfrac1N\sum_i (wx_i + b - t_i)^2$. Derive $\partial L/\partial w$ and $\partial L/\partial b$.`, R`Differentiate each term, keep the $1/N$.`, R`$\partial L/\partial w = \tfrac2N\sum_i (y_i - t_i)x_i$, $\ \partial L/\partial b = \tfrac2N\sum_i (y_i - t_i)$, with $y_i = wx_i + b$.`],
    [3, R`A unit computes $a = \mathrm{ReLU}(wx + b)$ with $w = -1$, $b = -1$, and all inputs $x \ge 0$. What gradient does $w$ get, and why is this called a dead unit?`, R`What is $z$ for $x \ge 0$?`, R`$z = -x - 1 \lt 0$, so ReLU outputs 0 with slope 0, and every gradient through it is 0. The unit never updates: it is dead. Leaky ReLU or careful initialisation avoids this.`],
    [4, R`Show that for $h(x) = x + f(x)$ (a residual block), $h'(x) = 1 + f'(x)$, and explain why stacking $n$ such blocks gives gradient factors near 1 when the $f'$ are small.`, R`Chain rule on the stack.`, R`$h' = 1 + f'$. The stack's derivative is $\prod_k (1 + f_k')$. If each $|f_k'|$ is small, the product stays near $1$ instead of near $0$; expanding gives $1 + \sum f_k' + \dots$, a direct path plus corrections.`],
    [4, R`Explain why reverse-mode autodiff of a scalar loss needs memory proportional to the number of layers, and name one technique that trades compute for that memory.`, R`What must be available during the backward pass?`, R`Backward needs each layer's forward activations (e.g. $z$ for $\sigma'(z)$). Storing them takes memory proportional to depth (times batch and width). <b>Gradient checkpointing</b> stores only some activations and recomputes the rest during backward, cutting memory at the cost of roughly one extra forward pass.`]
  ]
});
}
