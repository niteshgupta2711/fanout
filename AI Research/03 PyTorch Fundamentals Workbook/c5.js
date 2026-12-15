{
COURSE.push({
  id: 'c5', num: '5', title: 'A complete workflow and seven tasks', blurb: 'One full training step by hand (predict, loss, backward, update), the standard nn.Module and optimizer loop, train and eval modes, the seven advanced tasks from your notes, a debugging checklist, and what changes at scale.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Predictions with the right shapes', goal: 'Compute a batch of predictions with x @ w + b and check every axis.', b: [
      ['p', R`Three examples, two features each: inputs $[1, 2]$, $[3, 4]$, $[5, 6]$ with targets $1, 3, 5$. A model multiplies the first feature by 2, the second by $-1$, and adds $0.5$. Stack the weights as a $(2, 1)$ column so one matrix product scores every example.`],
      ['an', R`A cash register: each item (row) is run through the same pricing rule (weights), and the same service charge (bias) is added at the end.`],
      ['rule', 'Shapes', R`$$\underbrace{x}_{(3, 2)}\,@\,\underbrace{w}_{(2, 1)} + \underbrace{b}_{(1)} \to (3, 1).$$ Here <code>w</code> is stored (in, out); <code>nn.Linear</code> stores (out, in) and uses <code>W.T</code> (chapter 2). Same maths.`],
      ['p', R`<pre class="code"><code>import torch
x = torch.tensor([[1., 2.], [3., 4.], [5., 6.]])
target = torch.tensor([[1.], [3.], [5.]])
w = torch.tensor([[2.], [-1.]], requires_grad=True)
b = torch.tensor([0.5], requires_grad=True)
prediction = x @ w + b
print(prediction.tolist())                          # [[0.5], [2.5], [4.5]]
print(tuple(prediction.shape), tuple(target.shape))  # (3, 1) (3, 1)</code></pre>`],
      ['ex', 'Row 1 by hand', R`Input $[1, 2]$.`, [
        R`$1\cdot2 + 2\cdot(-1) = 0$.`,
        R`Add the bias: $0.5$.`,
        R`Matches the first printed prediction ✓. Each is exactly $0.5$ below its target.`]],
      ['trap', R`Storing the targets as shape $(3,)$. Subtracting it from $(3, 1)$ predictions broadcasts to $(3, 3)$: nine comparisons, every prediction against every target. It runs and gives a wrong loss.`],
      ['ck', { k: 'num', q: R`Prediction for row $[5, 6]$?`, a: 4.5, hint: R`$5\cdot2 - 6 + 0.5$.`, sol: R`$10 - 6 + 0.5 = 4.5$.`, miss: [[4, R`Add the bias, 0.5.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The loss', goal: 'Compute mean squared error after asserting the shapes match.', b: [
      ['p', R`The <b>loss</b> is one number scoring how wrong the predictions are. Mean squared error squares each prediction's error and averages. Check the shapes first: an assertion documents the pairing you intend, which broadcasting cannot know.`],
      ['an', R`A darts score: measure each dart's distance from the bullseye, square it so big misses count more, and average over the throws.`],
      ['rule', 'MSE', R`$$L = \frac1N\sum_{i=1}^{N}(\hat y_i - y_i)^2.$$ In code: <code>((prediction - target) ** 2).mean()</code>, or <code>F.mse_loss(prediction, target)</code>.`],
      ['p', R`<pre class="code"><code>assert prediction.shape == target.shape
loss = ((prediction - target) ** 2).mean()
print(round(loss.item(), 6))   # 0.25</code></pre>`],
      ['ex', 'Why 0.25', R`Every error is $-0.5$.`, [
        R`Squares: $0.25$, $0.25$, $0.25$.`,
        R`Mean: $0.75/3$.`,
        R`$L = 0.25$ ✓.`]],
      ['trap', R`Thinking a lower loss on these three examples means a better model in general. It measures fit to the training data only; you need held-out data to judge generalisation.`],
      ['ck', { k: 'num', q: R`If the predictions were $[2, 3, 3]$ for targets $[1, 3, 5]$, what is the MSE?`, a: 5 / 3, hint: R`Errors $1, 0, -2$.`, sol: R`$(1 + 0 + 4)/3 = 5/3 \approx 1.667$.`, miss: [[1, R`Square the errors before averaging: $(-2)^2 = 4$.`], [5, R`Divide by the number of examples, 3.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Gradients with backward()', goal: 'Compute and interpret the gradients of the loss with respect to the weights and bias.', b: [
      ['p', R`<code>loss.backward()</code> fills <code>w.grad</code> and <code>b.grad</code> with $\partial L/\partial w$ and $\partial L/\partial b$: how fast the loss changes as each parameter changes. A negative gradient means increasing that parameter would lower the loss.`],
      ['an', R`Standing on a hillside in fog and feeling the slope under each foot. The gradient tells you which way is downhill for every parameter at once.`],
      ['rule', 'Gradients of MSE', R`$\dfrac{\partial L}{\partial\hat y_i} = \dfrac{2}{N}(\hat y_i - y_i)$. Then $\dfrac{\partial L}{\partial w_j} = \sum_i\dfrac{\partial L}{\partial\hat y_i}x_{ij}$ and $\dfrac{\partial L}{\partial b} = \sum_i\dfrac{\partial L}{\partial\hat y_i}$. In matrix form: $\nabla_w L = x^\top\,\mathbf g$, where $\mathbf g$ is the $(3, 1)$ column of $\partial L/\partial\hat y$.`],
      ['p', R`<pre class="code"><code>loss.backward()
print(w.grad.tolist(), b.grad.tolist())   # [[-3.0], [-4.0]] [-1.0]</code></pre>`],
      ['ex', 'By hand', R`Each example has error $-0.5$, so $\partial L/\partial\hat y_i = 2(-0.5)/3 = -1/3$.`, [
        R`First weight: $-\tfrac13(1 + 3 + 5) = -3$.`,
        R`Second weight: $-\tfrac13(2 + 4 + 6) = -4$.`,
        R`Bias: $3\cdot(-\tfrac13) = -1$ ✓. The second weight's gradient is larger because its feature values are larger.`]],
      ['trap', R`Thinking <code>backward()</code> changes the parameters. It only computes gradients. The update is a separate step.`],
      ['ck', { k: 'num', q: R`If every error were $-1$ instead of $-0.5$, what would <code>b.grad</code> be?`, a: -2, hint: R`$3\cdot\tfrac{2(-1)}{3}$.`, sol: R`Each contributes $-2/3$; three of them sum to $-2$.`, miss: [[-1, R`The gradient scales with the error; doubling the error doubles it.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'The update, and a step too far', goal: 'Apply a gradient-descent update under no_grad and see how the learning rate decides whether the loss falls.', b: [
      ['p', R`Move each parameter a small step against its gradient: $w \leftarrow w - \eta\,\nabla_w L$. Do this inside <code>torch.no_grad()</code> so the update itself is not recorded as part of the model's computation.`],
      ['an', R`Taking a step downhill in the fog. A small step reliably goes down. A giant leap in the downhill direction can carry you across the valley and up the other side.`],
      ['rule', 'Gradient descent step', R`<code>with torch.no_grad():</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;w -= lr * w.grad</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;b -= lr * b.grad</code><br>With <code>lr = 0.01</code>: $w = [2.03, -0.96]$, $b = 0.51$, and the loss drops from $0.25$ to $0.070667$.`],
      ['p', R`<pre class="code"><code>with torch.no_grad():
    w -= 0.01 * w.grad
    b -= 0.01 * b.grad
new_loss = ((x @ w + b - target) ** 2).mean()
print(round(new_loss.item(), 6))   # 0.070667</code></pre>`],
      ['ex', 'Try lr = 0.5', R`Restart and use $0.5$ in both update lines.`, [
        R`$w = [2 + 1.5, -1 + 2] = [3.5, 1]$; $b = 1$.`,
        R`Predictions $[6.5, 15.5, 24.5]$ against targets $[1, 3, 5]$.`,
        R`Loss $\approx 188.92$, up from $0.25$ ✗. Even $\text{lr} = 0.05$ raises it (to $0.9667$). The gradient says which way is downhill, not how far.`]],
      ['trap', R`Writing <code>w = w - lr * w.grad</code> without <code>no_grad</code>. That makes <code>w</code> a new non-leaf tensor attached to the old graph: the next backward leaves <code>w.grad</code> as <code>None</code> (PyTorch only warns), so the following update crashes, and the graph keeps growing across steps.`],
      ['ck', { k: 'num', q: R`With lr $= 0.01$, what does the second weight become? (It starts at $-1$ with gradient $-4$.)`, a: -0.96, hint: R`$-1 - 0.01\cdot(-4)$.`, sol: R`$-1 + 0.04 = -0.96$.`, miss: [[-1.04, R`Subtract lr times the gradient; minus a negative is plus.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The loop and zero_grad', goal: 'Repeat the step correctly, clearing gradients between iterations.', b: [
      ['p', R`Training repeats: forward, loss, backward, update. Because <code>backward()</code> <b>adds</b> into <code>.grad</code>, you must clear the old gradients before each new backward.`],
      ['an', R`A tally counter. If you never reset it between days, today's count includes every previous day.`],
      ['rule', 'Manual loop', R`<pre class="code"><code>for step in range(3):
    loss = ((x @ w + b - target) ** 2).mean()
    w.grad = None; b.grad = None      # clear
    loss.backward()
    with torch.no_grad():
        w -= 0.01 * w.grad
        b -= 0.01 * b.grad
    print(round(loss.item(), 6))      # 0.25, 0.070667, 0.044619</code></pre>`],
      ['ex', 'What if you forget to clear?', R`Second iteration without clearing.`, [
        R`<code>w.grad</code> holds the first step's gradient.`,
        R`The second backward adds its own gradient on top.`,
        R`The update uses the sum of all past gradients, which acts like a growing, wrong learning rate ✗.`]],
      ['trap', R`Clearing gradients <b>after</b> backward and before the update. Then the update uses zero gradients and nothing learns. Clear before backward (or right after the update).`],
      ['ck', { k: 'num', q: R`From the printed losses, by what factor did the loss fall from step 1 to step 2 (0.070667 to 0.044619), to 2 decimals?`, a: 0.070667 / 0.044619, hint: R`Divide.`, sol: R`$0.070667/0.044619 \approx 1.58$. The first step cut the loss by about 3.5×; progress slows as the easy error is used up.` }]
    ]},
    { id: 'l6', lv: 2, title: 'nn.Module and an optimizer', goal: 'Write the standard training loop with a module, a loss function and an optimizer.', b: [
      ['p', R`Real code wraps parameters in an <code>nn.Module</code> and hands them to an <b>optimizer</b>, which owns the update rule (SGD, Adam, ...) and the zeroing. The five-line loop body is the same in almost every PyTorch project.`],
      ['an', R`Hiring a driver. You still choose the destination (loss), but the optimizer handles the steering (update rule) and resets the trip meter (zero_grad).`],
      ['rule', 'The canonical loop', R`<pre class="code"><code>import torch.nn as nn
model = nn.Linear(2, 1)
with torch.no_grad():                       # same start as before
    model.weight.copy_(torch.tensor([[2., -1.]]))
    model.bias.fill_(0.5)
loss_fn = nn.MSELoss()
opt = torch.optim.SGD(model.parameters(), lr=0.01)
for step in range(3):
    opt.zero_grad()
    loss = loss_fn(model(x), target)
    loss.backward()
    opt.step()
    print(round(loss.item(), 6))            # 0.25, 0.070667, 0.044619</code></pre>`],
      ['ex', 'Swapping the optimizer', R`Use Adam instead.`, [
        R`Replace one line: <code>opt = torch.optim.Adam(model.parameters(), lr=1e-3)</code>.`,
        R`Nothing else in the loop changes.`,
        R`Adam's first step moves each parameter by about the learning rate (math workbook, chapter 8) ✓.`]],
      ['trap', R`Creating the optimizer inside the loop. Its state (momentum, Adam's moments) is thrown away every step, so momentum never builds up and Adam behaves like a crude sign-of-gradient method. Create it once, after building the model.`],
      ['ck', { k: 'choice', q: R`Which loop body order is correct?`, o: [
        [R`zero_grad, forward and loss, backward, step`, true, R`Clear, compute, differentiate, update.`],
        [R`forward and loss, step, backward, zero_grad`, false, R`step needs the gradients from backward first.`],
        [R`forward and loss, backward, zero_grad, step`, false, R`zero_grad here wipes the gradients just computed.`]],
        hint: R`What does step need?`, sol: R`<code>opt.zero_grad()</code>, <code>loss = loss_fn(model(x), y)</code>, <code>loss.backward()</code>, <code>opt.step()</code>.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Training mode, evaluation mode, and no_grad', goal: 'Switch layers between training and evaluation behaviour and avoid building graphs during evaluation.', b: [
      ['p', R`Some layers act differently in training: <b>dropout</b> randomly zeroes activations, <b>batch norm</b> uses batch statistics. <code>model.eval()</code> switches them to evaluation behaviour; <code>model.train()</code> switches back. Separately, <code>torch.no_grad()</code> (or <code>torch.inference_mode()</code>) stops autograd from recording, saving memory and time.`],
      ['an', R`An athlete's training session versus the race. In training they add resistance (dropout); on race day they run clean. And nobody films every step of the race for later analysis (no_grad).`],
      ['rule', 'Evaluation recipe', R`<pre class="code"><code>model.eval()
with torch.no_grad():
    preds = model(x_val)
model.train()</code></pre>eval/train change layer behaviour; no_grad changes autograd. They are independent: you usually want both.`],
      ['ex', 'Forgetting eval()', R`A model with dropout 0.5 evaluated in training mode.`, [
        R`Half the activations are zeroed at random on each call.`,
        R`Two evaluations of the same input give different predictions.`,
        R`Validation scores are noisy and pessimistic ✗. Call <code>model.eval()</code> first.`]],
      ['trap', R`Assuming <code>torch.no_grad()</code> also turns off dropout. It does not; only <code>model.eval()</code> does.`],
      ['ck', { k: 'choice', q: R`Which change makes validation deterministic for a model with dropout?`, o: [
        [R`<code>model.eval()</code>`, true, R`Dropout is disabled in eval mode.`],
        [R`<code>with torch.no_grad():</code>`, false, R`That stops gradient recording but dropout still fires.`],
        [R`<code>torch.manual_seed(0)</code> once`, false, R`Each call still draws new random masks.`]],
        hint: R`Which one changes layer behaviour?`, sol: R`<code>model.eval()</code>.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Seven tasks, part 1: columns, batches, centring, all pairs', goal: 'Solve tasks 1 to 4 from your notes and state each output shape before its values.', b: [
      ['p', R`All tasks use <code>x = torch.tensor([[1, 2, 3], [4, 5, 6]])</code> (as floats where needed). Write the output <b>shape</b> before the values: shape mistakes are the ones that print plausible numbers.`],
      ['an', R`A pilot's checklist: the same few checks, in the same order, every time.`],
      ['rule', 'Tasks 1 to 4', R`1. Keep one feature as a column: <code>x[:, 1:2]</code> $\to$ <code>[[2], [5]]</code>, $(2, 1)$.<br>2. Rebuild a batch from rows: <code>torch.stack([x[0], x[1]])</code> $\to (2, 3)$; <code>torch.cat</code> would give $(6,)$.<br>3. Subtract each row's mean: <code>x - x.mean(dim=1, keepdim=True)</code>; means <code>[[2.], [5.]]</code>, result <code>[[-1, 0, 1], [-1, 0, 1]]</code>.<br>4. Compare every row with every row: <code>d = x[:, None, :] - x[None, :, :]</code> is $(2, 2, 3)$; <code>(d ** 2).sum(-1)</code> $\to$ <code>[[0, 27], [27, 0]]</code>.`],
      ['ex', 'Task 4 in detail', R`Squared distance between rows $[1, 2, 3]$ and $[4, 5, 6]$.`, [
        R`Difference: $[-3, -3, -3]$.`,
        R`Squares sum: $9 + 9 + 9 = 27$.`,
        R`The diagonal compares each row with itself: 0 ✓. For many rows, use <code>torch.cdist</code> or the dot-product identity to save memory.`]],
      ['trap', R`In task 3, using <code>x.mean(dim=1)</code> without keepdim. Its shape $(2,)$ cannot broadcast against $(2, 3)$ (2 vs 3), and for a square matrix it would silently subtract along the wrong axis.`],
      ['ck', { k: 'choice', q: R`Shape of <code>x[:, None, :] - x[None, :, :]</code> for <code>x</code> of shape $(5, 4)$?`, o: [
        [R`$(5, 5, 4)$`, true, R`$(5, 1, 4)$ with $(1, 5, 4)$.`],
        [R`$(5, 4)$`, false, R`The None axes make it all pairs.`],
        [R`$(5, 5)$`, false, R`That is after summing the last axis.`]],
        hint: R`Broadcast $(5, 1, 4)$ against $(1, 5, 4)$.`, sol: R`$(5, 5, 4)$.` }],
      ['ck', { k: 'vec', q: R`Task 3 on <code>torch.tensor([[2., 4.], [1., 7.]])</code>: give the second row of the centred result.`, a: [-3, 3], hint: R`Row mean 4.`, sol: R`$[1 - 4, 7 - 4] = [-3, 3]$.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Seven tasks, part 2: copies, flattening, softmax axis', goal: 'Solve tasks 5 to 7 from your notes.', b: [
      ['p', R`The last three tasks are about memory and axes: getting an independent copy, flattening after a transpose, and normalising along the axis that holds the competing scores.`],
      ['an', R`Three classic kitchen mistakes: seasoning the shared pot when you meant your own bowl (clone), slicing a loaf the wrong way (transpose order), and sharing the dessert across tables instead of within one (softmax axis).`],
      ['rule', 'Tasks 5 to 7', R`5. <code>row = x[-1].clone(); row[0] = 99</code> $\to$ <code>row</code> $= [99, 5, 6]$, <code>x</code> unchanged.<br>6. <code>x.T.reshape(-1)</code> $\to [1, 4, 2, 5, 3, 6]$ (a copy; <code>view</code> would raise an error).<br>7. <code>torch.softmax(x, dim=1)</code>: each row sums to 1 (columns compete within an example). <code>dim=0</code>: each column sums to 1 (examples compete).`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1., 2., 3.], [4., 5., 6.]])
print(torch.softmax(x, dim=1)[0])   # tensor([0.0900, 0.2447, 0.6652])
print(torch.softmax(x, dim=0)[0])   # tensor([0.0474, 0.0474, 0.0474])</code></pre>`],
      ['ex', 'Why the dim=0 row is constant', R`Column $j$ of <code>x</code> is $[j + 1, j + 4]$.`, [
        R`Every column has the same gap of 3 between its two entries.`,
        R`Softmax only sees differences: $e^{-3}/(1 + e^{-3})$.`,
        R`$\approx 0.0474$ for every column ✓.`]],
      ['trap', R`Checking only that softmax output "sums to 1". It does along whichever axis you chose. Check that it sums to 1 along the <b>class</b> axis.`],
      ['ck', { k: 'vec', q: R`<code>torch.tensor([[1, 2], [3, 4], [5, 6]]).T.reshape(-1)</code>?`, a: [1, 3, 5, 2, 4, 6], l: ['1st', '2nd', '3rd', '4th', '5th', '6th'], hint: R`Transpose first, then read row by row.`, sol: R`The transpose is <code>[[1, 3, 5], [2, 4, 6]]</code>, so $[1, 3, 5, 2, 4, 6]$.`, miss: [[[1, 2, 3, 4, 5, 6], R`That ignores the transpose.`]] }],
      ['ck', { k: 'num', q: R`Task 7 with <code>dim=0</code> on <code>torch.tensor([[0., 0.], [0., 0.]])</code>: what is each entry?`, a: 0.5, hint: R`Equal scores.`, sol: R`Each column has two equal entries: $0.5$ each.` }]
    ]},
    { id: 'l10', lv: 3, title: 'A debugging checklist', goal: 'Diagnose the shape, dtype, device and autograd errors that stop most PyTorch programs.', b: [
      ['p', R`When something fails, shrink it to the smallest failing expression and print each input's <code>shape</code>, <code>dtype</code>, <code>device</code> and <code>requires_grad</code>. Most errors name one of these.`],
      ['an', R`A mechanic's first checks: fuel, battery, oil. Boring, quick, and responsible for most breakdowns.`],
      ['rule', 'Common errors', R`• <i>mat1 and mat2 shapes cannot be multiplied</i>: inner sizes differ; check which axis is features.<br>• <i>expected scalar type Float but found Double</i> (or similar): a float64 tensor from NumPy; use <code>.float()</code>.<br>• <i>Expected all tensors to be on the same device</i>: move inputs with <code>.to(device)</code>.<br>• <i>a leaf Variable that requires grad is being used in an in-place operation</i>: an update outside <code>torch.no_grad()</code>.<br>• <i>one of the variables needed for gradient computation has been modified by an inplace operation</i>: you overwrote a tensor autograd still needs; use the out-of-place version.<br>• Loss is NaN: check for $\log 0$, division by 0, too-high learning rate, or overflowing float16.`],
      ['ex', 'An in-place bug', R`<code>h = torch.sigmoid(z)</code>; <code>h += 1</code>; <code>h.sum().backward()</code>.`, [
        R`Sigmoid's backward uses its output $h$: $\sigma' = h(1 - h)$.`,
        R`<code>h += 1</code> overwrote that saved output.`,
        R`Autograd detects the version change and raises the in-place error. Fix: <code>h = h + 1</code> ✓.`]],
      ['trap', R`Silencing errors with <code>.detach()</code> or <code>.data</code> to make them go away. That cuts the gradient path, and the affected parameters stop learning without any further warning.`],
      ['ck', { k: 'choice', q: R`<code>w -= 0.1 * w.grad</code> (outside no_grad) on a parameter raises an error. Why?`, o: [
        [R`It is an in-place change to a leaf tensor that requires grad, which autograd forbids.`, true, R`Wrap the update in <code>torch.no_grad()</code>.`],
        [R`<code>w.grad</code> is None.`, false, R`That would give a different error (unsupported operand types).`],
        [R`The shapes do not match.`, false, R`<code>w.grad</code> always has the shape of <code>w</code>.`]],
        hint: R`Which tensors does autograd protect?`, sol: R`Leaf tensors with <code>requires_grad=True</code> cannot be modified in place while recording; use <code>torch.no_grad()</code>.` }]
    ]},
    { id: 'l11', lv: 4, title: 'What changes at scale', goal: 'Extend the basic loop with mini-batches, accumulation, mixed precision, clipping and checkpoints.', b: [
      ['p', R`Real training adds a few standard pieces around the same five-line body: a <code>DataLoader</code> feeding shuffled mini-batches; gradient accumulation to simulate a larger batch; <code>torch.autocast</code> for bfloat16 compute; gradient clipping for stability; a learning-rate schedule; and checkpoints of model and optimizer state.`],
      ['an', R`The same recipe for one cake, scaled up to a bakery: bigger batches, timers, temperature control and a record of where every batch is in case the power cuts out.`],
      ['rule', 'A production loop', R`<pre class="code"><code>for i, (xb, yb) in enumerate(loader):
    xb, yb = xb.to(device), yb.to(device)
    with torch.autocast(device_type='cuda', dtype=torch.bfloat16):
        loss = loss_fn(model(xb), yb) / accum
    loss.backward()
    if (i + 1) % accum == 0:
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step(); sched.step(); opt.zero_grad()
torch.save({'model': model.state_dict(), 'opt': opt.state_dict()}, 'ckpt.pt')</code></pre>`],
      ['ex', 'Effective batch size', R`Micro-batches of 8, accumulated over 4 steps, on 2 GPUs (data parallel).`, [
        R`Per GPU per update: $8\cdot4 = 32$ examples.`,
        R`Across GPUs: $32\cdot2$.`,
        R`Effective batch $64$ ✓. Dividing the loss by <code>accum</code> keeps the gradient an average, not a sum.`]],
      ['trap', R`Saving only <code>model.state_dict()</code> and resuming training from it. Adam's moments and the scheduler's position are lost, so the resumed run behaves like a restart with a cold optimizer.`],
      ['ck', { k: 'num', q: R`Micro-batch 4, accumulation 16, 8 GPUs. Effective batch size?`, a: 512, hint: R`Multiply all three.`, sol: R`$4\cdot16\cdot8 = 512$.`, miss: [[64, R`Include all 8 GPUs.`], [32, R`Include the 16 accumulation steps.`]] }]
    ]}
  ],
  practice: [
    [1, R`For the workflow example, write the shapes of <code>x</code>, <code>w</code>, <code>b</code>, <code>prediction</code>, <code>loss</code> and <code>w.grad</code>.`, R`The loss is a scalar.`, R`$(3, 2)$, $(2, 1)$, $(1,)$, $(3, 1)$, $()$, $(2, 1)$: a gradient always has its parameter's shape.`],
    [1, R`In the example, what is the new bias after one step with lr 0.01?`, R`$b - \text{lr}\cdot b_{\text{grad}}$.`, R`$0.5 - 0.01\cdot(-1) = 0.51$.`],
    [2, R`Compute the gradient of the example's loss with respect to the predictions as a $(3, 1)$ tensor, and verify $\nabla_w L = x^\top\mathbf g$.`, R`$\mathbf g = \tfrac{2}{3}(\hat{\mathbf y} - \mathbf y)$.`, R`$\mathbf g = [-\tfrac13, -\tfrac13, -\tfrac13]^\top$. $x^\top\mathbf g = [-\tfrac13(1 + 3 + 5), -\tfrac13(2 + 4 + 6)] = [-3, -4]$ ✓.`],
    [2, R`Why does the example's loss rise with lr 0.05, even though it falls with 0.01?`, R`Compare the step with the curvature.`, R`MSE is a quadratic bowl. Its curvature in $(w_1, w_2, b)$ is the Hessian $\tfrac{2}{3}\tilde x^\top\tilde x$, where $\tilde x$ is $x$ with a column of ones for the bias; its largest eigenvalue is about $62.2$. Gradient descent is stable only for $\text{lr} \lt 2/\lambda_{\max} \approx 0.032$ (practice item 9). So 0.05 overshoots further along the steepest direction every step and diverges, 0.03 converges, and 0.01 converges more slowly but safely.`],
    [2, R`Write the evaluation code that computes validation MSE for a model without building a graph and with dropout off.`, R`eval + no_grad.`, R`<code>model.eval()</code>; <code>with torch.no_grad(): val = loss_fn(model(xv), yv).item()</code>; then <code>model.train()</code>.`],
    [3, R`Compute pairwise squared distances for <code>x</code> of shape $(N, D)$ without forming an $(N, N, D)$ tensor (task 4 at scale).`, R`$\|a\|^2 + \|b\|^2 - 2a\cdot b$.`, R`<code>sq = (x ** 2).sum(1, keepdim=True)</code>; <code>d = sq + sq.T - 2 * x @ x.T</code>; then <code>d.clamp_(min=0)</code> to remove tiny negatives from rounding. Or <code>torch.cdist(x, x) ** 2</code>.`],
    [3, R`A model's loss is fine on CPU but NaN on GPU with float16 autocast. List three likely causes and fixes.`, R`Range and precision.`, R`Overflow above 65504 in activations or logits (use bfloat16, or scale down); underflowed gradients (use <code>GradScaler</code>); a <code>log</code> or division of a value that rounded to 0 (add epsilon, use fused <code>log_softmax</code>/<code>cross_entropy</code>).`],
    [3, R`Why must the loss be divided by the number of accumulation steps?`, R`Gradients add up across backward calls.`, R`Each backward adds its gradient into <code>.grad</code>. Without dividing, the accumulated gradient is the sum over micro-batches, $k$ times a full-batch mean gradient, so the effective learning rate is $k$ times too large.`],
    [4, R`Derive the largest stable learning rate for gradient descent on $L(\mathbf w) = \tfrac12\mathbf w^\top A\mathbf w$ with $A$ symmetric positive definite.`, R`Write the update in the eigenbasis.`, R`$\mathbf w \leftarrow (I - \eta A)\mathbf w$. Along eigenvector $i$ the component is multiplied by $1 - \eta\lambda_i$, which shrinks iff $|1 - \eta\lambda_i| \lt 1$, i.e. $0 \lt \eta \lt 2/\lambda_i$. Stability for all directions needs $\eta \lt 2/\lambda_{\max}$.`],
    [4, R`Design a minimal test that catches the $(N,)$ versus $(N, 1)$ target bug before training starts.`, R`Overfit a tiny batch.`, R`Assert <code>pred.shape == target.shape</code> in the loss function; and as a smoke test, train on 2 to 8 examples for a few hundred steps: a correct model drives the loss near 0, while the broadcast bug plateaus at a positive floor (for targets $1..N$ predicted perfectly it would still report $(N^2 - 1)/6$).`]
  ]
});
}
