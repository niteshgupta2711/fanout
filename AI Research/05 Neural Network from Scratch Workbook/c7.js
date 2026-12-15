{
COURSE.push({
  id: 'c7', num: '7', title: 'Train a network on XOR, end to end', blurb: 'Your note 05.07 built line by line: shapes, a stable loss, the full backward pass, the update, what the results mean, why zero initialisation fails, how to initialise properly, how to prove the gradients right, the same model in PyTorch, and a checklist for debugging any network.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The task and the plan', goal: 'Lay out the XOR data, the network’s layers and every shape.', b: [
      ['p', R`The task is XOR: output 1 when two binary inputs differ, 0 when they match. Chapter 1 proved one neuron cannot do it, so the network has a hidden layer of 4 tanh units and one output score. Training uses NumPy arrays and hand-written gradients.`],
      ['an', R`A builder’s plan before laying bricks: every room (array) is drawn with its exact size first, so nothing has to be knocked down later.`],
      ['rule', 'The network', R`$$H = \tanh(XW_1 + \mathbf b_1),\quad \mathbf z = HW_2 + b_2,\quad \mathbf p = \sigma(\mathbf z).$$ <table class="t"><thead><tr><th>Value</th><th>Shape</th></tr></thead><tbody><tr><td>inputs X</td><td>4 × 2</td></tr><tr><td>W₁, b₁</td><td>2 × 4, 1 × 4</td></tr><tr><td>hidden H</td><td>4 × 4</td></tr><tr><td>W₂, b₂</td><td>4 × 1, 1 × 1</td></tr><tr><td>logits z, targets y</td><td>4 × 1</td></tr><tr><td>mean loss</td><td>one number</td></tr></tbody></table>`],
      ['ex', 'Count the parameters', R`Add up every learned number.`, [
        R`$W_1$: $2 \times 4 = 8$; $\mathbf b_1$: $4$.`,
        R`$W_2$: $4$; $b_2$: $1$.`,
        R`Total $17$ ✓.`]],
      ['trap', R`Giving targets shape $(4,)$ while logits are $(4, 1)$: chapter 2’s broadcasting bug, now inside the loss.`],
      ['ck', { k: 'num', q: R`How many parameters does the same network have with 8 hidden units instead of 4?`, a: 33,
        hint: R`$2\cdot8 + 8 + 8 + 1$.`,
        sol: R`$16 + 8 + 8 + 1 = 33$.`,
        miss: [[25, R`Count the output weights too: one per hidden unit, so 8.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The forward pass with logits', goal: 'Compute the binary cross-entropy from logits in a numerically stable way.', b: [
      ['p', R`The output layer produces a <b>logit</b>, an unnormalised score. The sigmoid turns it into a probability. The loss is <b>binary cross-entropy</b>, which punishes confident predictions on the wrong side of the target. Your note computes it straight from the logit with <code>np.logaddexp(0, z) - y*z</code>, which never takes the log of 0.`],
      ['an', R`Paying a penalty that grows the more confidently you bet on the wrong horse: a timid wrong guess costs little, a certain wrong guess costs a lot.`],
      ['rule', 'Stable BCE', R`$$L = \frac1N\sum_i\bigl[\ln(1 + e^{z_i}) - y_iz_i\bigr],$$ equal to $-[y\ln p + (1 - y)\ln(1 - p)]$ but safe for large $|z|$. <code>logaddexp(0, z)</code> computes $\ln(e^0 + e^z)$ without overflow.`],
      ['ex', 'Logit 0', R`Any example whose logit is 0.`, [
        R`$p = \sigma(0) = 0.5$.`,
        R`Loss $= \ln(1 + 1) - y\cdot0 = \ln 2 \approx 0.693$, whatever the target.`,
        R`Your note’s initial loss is $0.699854$, close to $\ln 2$, because small random weights give logits near 0 ✓.`]],
      ['trap', R`Computing <code>np.log(1 / (1 + np.exp(-z)))</code>. For $z = -800$, <code>np.exp(800)</code> overflows to infinity and the loss becomes infinite or NaN.`],
      ['ck', { k: 'num', q: R`One example has logit $z = 2$ and target $y = 1$. What is its BCE (2 decimal places)?`, a: 0.13,
        hint: R`$\ln(1 + e^2) - 2$.`,
        sol: R`$\ln(8.389) - 2 = 2.127 - 2 = 0.127 \approx 0.13$, which is $-\ln\sigma(2)$.`,
        miss: [[2.13, R`Subtract $y\,z = 2$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The backward pass, line by line', goal: 'Match each backward line of the note’s code to a chain-rule step and its shape.', b: [
      ['p', R`Names starting with <code>d</code> hold gradients of the loss. Each line applies one rule from chapter 3: the $p - y$ shortcut, the dense-layer formulas, and tanh’s slope $1 - h^2$.`],
      ['an', R`Unpacking a parcel in reverse order of packing: the last layer wrapped goes first.`],
      ['rule', 'The five gradient lines', R`<pre class="code"><code>dz2 = (prediction - y) / len(x)        # (4, 1)  p − y, mean over batch
dw2 = hidden.T @ dz2                   # (4, 1)  Hᵀ δ
db2 = dz2.sum(axis=0, keepdims=True)   # (1, 1)
dz1 = (dz2 @ w2.T) * (1 - hidden ** 2) # (4, 4)  back through W₂, then tanh
dw1 = x.T @ dz1                        # (2, 4)
db1 = dz1.sum(axis=0, keepdims=True)   # (1, 4)</code></pre>`],
      ['ex', 'The first row, [0, 0], before training', R`Biases start at 0, so its hidden values are all 0 and its logit is 0.`, [
        R`$p = 0.5$, target 0: its <code>dz2</code> entry is $(0.5 - 0)/4 = 0.125$.`,
        R`Its contribution to <code>dw2</code> is $0 \times 0.125 = 0$ for every unit, because its hidden values are 0.`,
        R`Its contribution to <code>db2</code> is the full $0.125$, because the bias is added directly to the logit ✓.`]],
      ['trap', R`Writing the tanh slope as <code>1 - np.tanh(hidden)**2</code>. <code>hidden</code> already is $\tanh$ of the pre-activation, so the slope is <code>1 - hidden**2</code>; applying tanh twice gives wrong gradients that still let the loss fall a little.`],
      ['ck', { k: 'num', q: R`Before training, the row $[0, 0]$ contributes what amount to <code>db2</code>?`, a: 0.125,
        hint: R`Its <code>dz2</code> entry.`,
        sol: R`$(0.5 - 0)/4 = 0.125$.`,
        miss: [[0.5, R`Divide by the batch size 4: the loss is a mean.`], [0, R`That is its contribution to <code>dw2</code>. The bias gradient is not multiplied by the hidden values.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Compute every gradient before updating', goal: 'Order the gradient and update steps so all gradients come from the same forward pass.', b: [
      ['p', R`All four parameter gradients must use the weights from the same forward pass. <code>dz1</code> needs <code>w2</code>; if you update <code>w2</code> first, <code>dz1</code> is computed with the new <code>w2</code> and is no longer the gradient of the loss you measured.`],
      ['an', R`Marking a whole exam paper before changing the answer key, not rewriting the key halfway through marking.`],
      ['rule', 'Order', R`Forward pass → all gradients → all updates → next forward pass. In the note: <code>w1 -= 0.1 * dw1</code> and the others only after <code>db1</code> is computed.`],
      ['ex', 'The buggy order', R`Swap the lines so that <code>w2 -= 0.1 * dw2</code> runs before <code>dz1 = (dz2 @ w2.T) * ...</code>.`, [
        R`<code>dz1</code> now uses the updated <code>w2</code>.`,
        R`The first-layer gradients describe a network that never ran.`,
        R`With a small rate the difference is small, so the loss may still fall, which is why a gradient check (lesson 8) is needed to catch it ✓.`]],
      ['trap', R`Trusting a falling loss as proof the order is right. Slightly wrong gradients often still point roughly downhill.`],
      ['ck', { k: 'choice', q: R`Which order is correct for one training step?`, o: [
        [R`Forward, compute dz2, dw2, db2, dz1, dw1, db1, then update all four parameters.`, true, R`Every gradient comes from the same forward pass.`],
        [R`Forward, compute dw2, update w2, compute dw1, update w1.`, false, R`dz1 would use the updated w2.`],
        [R`Update first, then compute the gradients.`, false, R`Gradients must be computed before they can be used.`]],
        hint: R`Which gradient depends on w2?`, sol: R`All gradients first, then all updates.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Running it: what the output means', goal: 'Interpret the trained network’s loss, probabilities and thresholded answers.', b: [
      ['p', R`With seed 7 and learning rate 0.1 for 2000 steps, your note reports the loss falling from 0.699854 to 0.026035, probabilities $[0.011, 0.971, 0.968, 0.031]$, and thresholded answers $[0, 1, 1, 0]$, matching XOR. This is a fully enumerated toy task, so it shows the network can fit these four points, not that it would generalise to unseen data.`],
      ['an', R`Passing a test you were given the answers to beforehand: it proves you can memorise, not that you understand.`],
      ['rule', 'Reading the result', R`Probability $\ge 0.5$ → answer 1. The loss is the mean of $-\ln(\text{probability of the correct answer})$.`],
      ['ex', 'One term of the final loss', R`Input $[1, 0]$ has $p = 0.968$ and target 1.`, [
        R`Its loss is $-\ln 0.968 \approx 0.0325$.`,
        R`Input $[0, 0]$ has $p = 0.011$, target 0: $-\ln(0.989) \approx 0.011$.`,
        R`The four terms average to about $0.026$ ✓.`]],
      ['trap', R`Expecting exactly these numbers on every machine. Other seeds, library versions or initial weights can train differently, and some seeds can get stuck.`],
      ['ck', { k: 'num', q: R`The trained network gives $p = 0.971$ for input $[0, 1]$ (target 1). What is that example’s loss (2 decimal places)?`, a: 0.03,
        hint: R`$-\ln 0.971$.`,
        sol: R`$-\ln 0.971 \approx 0.029 \approx 0.03$.`,
        miss: [[0.97, R`That is the probability. The loss is minus its log.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Symmetry: why all-zero weights get stuck', goal: 'Explain why zero or identical initial weights cannot solve XOR.', b: [
      ['p', R`If both weight matrices start at zero (biases zero too), every hidden value is $\tanh 0 = 0$, every logit is 0 and every prediction is 0.5. Then <code>dw2 = hidden.T @ dz2 = 0</code> and <code>dz1 = dz2 @ w2.T = 0</code>, so no weight ever changes. Only <code>b2</code> gets a gradient, and with two targets of each class its gradient sums to zero too. The network is stuck at 0.5 with loss $\ln 2$ forever. More generally, hidden units that start identical get identical gradients and stay identical: <b>symmetry</b> must be broken by random initialisation.`],
      ['an', R`Four workers given identical instructions and identical feedback will always do identical work; you effectively hired one.`],
      ['rule', 'Symmetry breaking', R`Initialise weights randomly (and differently per unit). Biases may start at zero.`],
      ['ex', 'Zero initialisation, checked by running it', R`<code>w1 = np.zeros((2, 4))</code>, <code>w2 = np.zeros((4, 1))</code>, 2000 steps.`, [
        R`Every step: predictions $[0.5, 0.5, 0.5, 0.5]$.`,
        R`<code>db2</code> $= (0.5 + (-0.5) + (-0.5) + 0.5)/4 = 0$.`,
        R`Loss stays at $0.693147 = \ln 2$ ✓. More steps cannot help.`]],
      ['trap', R`"Fixing" it by setting every weight to the same nonzero value, such as 0.5. The units still stay identical, so the network acts like it has one hidden unit, and one monotonic hidden unit cannot produce XOR’s up-then-down pattern.`],
      ['ck', { k: 'choice', q: R`Every weight in $W_1$ starts at $0.5$ and every weight in $W_2$ at $0.5$. What happens?`, o: [
        [R`All 4 hidden units get identical gradients and stay identical, so the network behaves like one hidden unit and cannot fit XOR.`, true, R`Symmetry is never broken.`],
        [R`It trains normally, since the weights are nonzero.`, false, R`Nonzero is not enough; the units must differ.`],
        [R`Nothing at all changes, as with zeros.`, false, R`The weights do change, but they change together.`]],
        hint: R`Do the four columns of $W_1$ ever become different?`, sol: R`Identical start, identical updates, forever.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Initialization scale: Xavier and He', goal: 'Choose the standard deviation of initial weights from the layer’s fan-in.', b: [
      ['p', R`Random is necessary but not sufficient: the <b>scale</b> matters. A unit sums $n_{in}$ products (its <b>fan-in</b>), so its variance grows with $n_{in}$. Initial weights are scaled to keep activations at a similar size from layer to layer. <b>Xavier/Glorot</b> initialisation suits tanh and sigmoid; <b>He/Kaiming</b> initialisation doubles the variance for ReLU, which zeroes half its inputs. Your note uses $\mathcal N(0, 0.5^2)$, fine for a 2-input toy.`],
      ['an', R`Setting the gain on each amplifier in a chain so the music neither fades away nor distorts by the last speaker.`],
      ['rule', 'Common choices', R`Xavier: $\mathrm{Var}(w) = \frac{2}{n_{in} + n_{out}}$ (or $\frac{1}{n_{in}}$). He: $\mathrm{Var}(w) = \frac{2}{n_{in}}$, so $\mathrm{std} = \sqrt{2/n_{in}}$.`],
      ['ex', 'A ReLU layer with 512 inputs', R`He initialisation.`, [
        R`$\mathrm{Var} = 2/512 = 1/256$.`,
        R`$\mathrm{std} = 1/16 = 0.0625$.`,
        R`With std 1 instead, each layer would multiply activation size by about $\sqrt{256} = 16$, overflowing within a few layers ✓.`]],
      ['trap', R`Copying the toy’s std of 0.5 into a layer with 4096 inputs. Each unit’s input would have a standard deviation of about $0.5\sqrt{4096} = 32$ times its input’s, saturating every tanh.`],
      ['ck', { k: 'num', q: R`He initialisation for a ReLU layer with fan-in 128. What standard deviation?`, a: 0.125,
        hint: R`$\sqrt{2/128}$.`,
        sol: R`$\sqrt{1/64} = 0.125$.`,
        miss: [[0.0156, R`That is the variance $2/128$; take the square root.`], [0.088, R`That is Xavier’s $\sqrt{1/128}$; He uses $2/n_{in}$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Check the gradient, not just the loss', goal: 'Verify one analytic weight gradient against a central difference at the current weights.', b: [
      ['p', R`Your note appends a check after training: recompute the analytic gradient for <code>w1[0, 0]</code> at the current weights, nudge that weight by $\pm h$ with $h = 10^{-5}$, recompute the loss each time, and compare with <code>np.isclose(..., rtol=1e-4, atol=1e-8)</code>. It prints <code>True</code>. One matching entry checks only that entry’s path; check several weights and a bias whenever you change the backward pass.`],
      ['an', R`Spot-checking a tradesman’s invoice by re-measuring a few walls yourself. One wall matching does not clear the whole bill.`],
      ['rule', 'The check', R`<pre class="code"><code>original = w1[0, 0]
w1[0, 0] = original + h;  plus_loss  = forward()[2]
w1[0, 0] = original - h;  minus_loss = forward()[2]
w1[0, 0] = original                      # restore!
numerical = (plus_loss - minus_loss) / (2 * h)</code></pre>`],
      ['ex', 'Why recompute the analytic gradient?', R`The loop’s last <code>dw1</code> was computed before the last update.`, [
        R`After the update, the weights changed, so that <code>dw1</code> belongs to an older network.`,
        R`Comparing it with a finite difference at the new weights would mismatch even with correct code.`,
        R`So the note runs a fresh forward and backward pass first ✓.`]],
      ['trap', R`Forgetting to restore the weight after nudging it. Every later result is then computed on a slightly different network.`],
      ['ck', { k: 'choice', q: R`The loss falls steadily during training. What does that prove about the backward pass?`, o: [
        [R`Not much: slightly wrong gradients can still point downhill. A finite-difference check is stronger evidence.`, true, R`Exactly the note’s point.`],
        [R`That every gradient is correct.`, false, R`A falling loss tolerates many bugs.`],
        [R`That the learning rate is optimal.`, false, R`It says nothing about optimality.`]],
        hint: R`Can a wrong gradient still decrease the loss?`, sol: R`Yes, so check gradients directly.` }]
    ]},
    { id: 'l9', lv: 3, title: 'The same network in PyTorch', goal: 'Map each hand-written step to its PyTorch equivalent.', b: [
      ['p', R`PyTorch’s autograd replaces the five gradient lines; an optimizer replaces the four update lines. The model and loss are a few lines each. Seeing the mapping makes both versions easier to trust.`],
      ['an', R`Moving from cooking every sauce from scratch to using the same recipe with a stand mixer: the steps are identical, the arm-work is automated.`],
      ['rule', 'Translation', R`<pre class="code"><code>model = nn.Sequential(nn.Linear(2, 4), nn.Tanh(), nn.Linear(4, 1))
loss_fn = nn.BCEWithLogitsLoss()        # logaddexp(0, z) - y*z, averaged
opt = torch.optim.SGD(model.parameters(), lr=0.1)
for _ in range(2000):
    opt.zero_grad()                       # gradients accumulate otherwise
    loss = loss_fn(model(x), y)           # forward
    loss.backward()                       # dz2 ... db1, automatically
    opt.step()                            # w -= 0.1 * dw, for every parameter</code></pre>`],
      ['ex', 'Two differences to watch', R`Compare with the NumPy version.`, [
        R`<code>nn.Linear</code> stores weights as (out, in), the transpose of the note’s $W_1$ (chapter 2).`,
        R`PyTorch’s default initialisation is uniform with a fan-in scale, not $\mathcal N(0, 0.5^2)$, so the numbers will differ.`,
        R`<code>BCEWithLogitsLoss</code> takes logits; using <code>nn.BCELoss</code> would need probabilities and is less stable ✓.`]],
      ['trap', R`Forgetting <code>opt.zero_grad()</code>. Gradients from every step pile up, so each update uses the sum of all past gradients.`],
      ['ck', { k: 'choice', q: R`Which PyTorch loss matches the note’s <code>np.logaddexp(0, z) - y * z</code> averaged over the batch?`, o: [
        [R`<code>nn.BCEWithLogitsLoss()</code>`, true, R`It takes raw logits and is numerically stable.`],
        [R`<code>nn.BCELoss()</code>`, false, R`That expects probabilities, after a sigmoid.`],
        [R`<code>nn.MSELoss()</code>`, false, R`That is squared error, a different objective.`]],
        hint: R`The input is a logit.`, sol: R`BCEWithLogitsLoss.` }]
    ]},
    { id: 'l10', lv: 4, title: 'A debugging checklist for any network', goal: 'Use expected starting loss, tiny-batch overfitting and gradient checks to find bugs fast.', b: [
      ['p', R`Professionals debug networks with a short list of sanity checks before any long run. Each check has a predictable answer, so a mismatch points straight at a bug.`],
      ['an', R`A pilot’s pre-flight checklist: boring, quick, and it catches the problems that would be disastrous in the air.`],
      ['rule', 'The checklist', R`1. <b>Loss at initialisation</b>: about $\ln K$ for $K$ balanced classes ($\ln 2 \approx 0.693$ for binary). 2. <b>Overfit a tiny batch</b>: a working model drives the loss near 0 on a handful of examples. 3. <b>Gradient check</b> a few entries per layer. 4. <b>Assert shapes</b> of predictions and targets. 5. <b>Watch gradient norms</b> per layer for zeros or explosions. 6. <b>Sweep the learning rate</b> on a log scale. 7. <b>Evaluate on held-out data</b> that training never saw.`],
      ['ex', 'Reading an initial loss', R`A 10-class classifier starts at loss 9.7.`, [
        R`Expected: $\ln 10 \approx 2.303$.`,
        R`9.7 means the model is confidently wrong from the start: initial logits are far too large.`,
        R`Likely causes: a big initialisation scale, or a missing normalisation of the inputs ✓.`]],
      ['trap', R`Skipping straight to a full run on all the data. A bug that a 2-minute tiny-batch test would expose can waste a day of compute.`],
      ['ck', { k: 'num', q: R`What loss should a freshly initialised classifier with 10 balanced classes show (2 decimal places)?`, a: 2.3,
        hint: R`Uniform predictions: $-\ln(1/10)$.`,
        sol: R`$\ln 10 \approx 2.30$.`,
        miss: [[0.69, R`That is $\ln 2$, for 2 classes.`], [0.1, R`That is the probability of each class; the loss is minus its log.`]] }]
    ]}
  ],
  practice: [
    [1, R`Write the shape of every array in one training step: $X$, $W_1$, $\mathbf b_1$, $H$, $W_2$, $b_2$, logits, targets, <code>dz2</code>, <code>dz1</code>, <code>dw1</code>.`, R`Gradients match the shape of what they are gradients of.`, R`$X$ $(4,2)$; $W_1$ $(2,4)$; $\mathbf b_1$ $(1,4)$; $H$ $(4,4)$; $W_2$ $(4,1)$; $b_2$ $(1,1)$; logits and targets $(4,1)$; <code>dz2</code> $(4,1)$; <code>dz1</code> $(4,4)$; <code>dw1</code> $(2,4)$.`],
    [1, R`How many parameters with 16 hidden units?`, R`$2h + h + h + 1$.`, R`$32 + 16 + 16 + 1 = 65$.`],
    [2, R`Show that $\ln(1 + e^z) - yz$ equals $-[y\ln\sigma(z) + (1 - y)\ln(1 - \sigma(z))]$.`, R`$\ln\sigma(z) = -\ln(1 + e^{-z})$ and $\ln(1 - \sigma(z)) = -\ln(1 + e^{z})$.`, R`The right side is $y\ln(1 + e^{-z}) + (1 - y)\ln(1 + e^z)$. Using $\ln(1 + e^{-z}) = \ln(1 + e^z) - z$: $y\ln(1 + e^z) - yz + \ln(1 + e^z) - y\ln(1 + e^z) = \ln(1 + e^z) - yz$.`],
    [2, R`Why is the tanh slope written <code>1 - hidden**2</code> and not in terms of the pre-activation?`, R`$\tanh'(a) = 1 - \tanh^2(a)$.`, R`Because <code>hidden</code> already equals $\tanh(a)$, the slope is a cheap function of the stored output. No need to keep the pre-activation or call tanh again.`],
    [2, R`State two symptoms you might see if <code>w2</code> is updated before <code>dz1</code> is computed, and how to detect the bug.`, R`It still trains a bit.`, R`The loss may still fall but more slowly or erratically, and the first layer’s gradients are inconsistent with the measured loss. A finite-difference check on a <code>w1</code> entry fails.`],
    [3, R`Prove that with all hidden units initialised identically, a 1-hidden-unit-equivalent network $\sigma(c\tanh(a(x_1 + x_2) + b) + d)$ cannot fit XOR.`, R`The hidden value depends only on $s = x_1 + x_2$, and monotonically.`, R`$h(s) = \tanh(as + b)$ is monotonic in $s$, and the output $\sigma(ch + d)$ is monotonic in $h$, so the output is monotonic in $s \in \{0, 1, 2\}$. XOR needs the output at $s = 1$ above both $s = 0$ and $s = 2$, which no monotonic function allows.`],
    [3, R`Write the gradient check for <code>b2</code> in the style of the note.`, R`Same pattern, different parameter.`, R`<code>analytic = ((prediction - y) / len(x)).sum()</code> after a fresh forward pass; then <code>original = b2[0, 0]</code>, evaluate the loss at <code>original ± h</code>, restore, and compare <code>(plus - minus)/(2*h)</code> with <code>np.isclose</code>.`],
    [3, R`Translate the full NumPy training loop to PyTorch using the note’s exact initial weights.`, R`Copy weights in with the right orientation.`, R`Build the <code>nn.Sequential</code>, then under <code>torch.no_grad()</code> set <code>model[0].weight.copy_(torch.tensor(w1).T)</code>, <code>model[0].bias.zero_()</code>, <code>model[2].weight.copy_(torch.tensor(w2).T)</code>, <code>model[2].bias.zero_()</code>. Use float64 tensors, <code>BCEWithLogitsLoss</code> and <code>SGD(lr=0.1)</code>. The losses should match the NumPy run to many decimal places.`],
    [4, R`The note’s initial loss is $0.699854$, slightly above $\ln 2$. Explain why it is near $\ln 2$ and why it can only be equal or above it on this balanced dataset when all logits are equal.`, R`With equal logits $z$, the loss is the BCE of a constant prediction on half 0s and half 1s.`, R`Small random weights give logits near 0, so the loss is near $\ln 2$. If all logits equal $z$, the loss is $\tfrac12[\ln(1 + e^{z}) + \ln(1 + e^{-z})]$, minimised at $z = 0$ with value $\ln 2$; any equal nonzero $z$ is worse. Unequal logits can go below only once they correlate with the targets, which random weights do not do on average.`],
    [4, R`Design an experiment that tests whether a network trained on XOR-like data generalises, rather than memorises.`, R`XOR has only four inputs; make more.`, R`Sample many points around each corner with Gaussian noise (say $\sigma = 0.2$) and label them by their corner’s XOR value. Split into training, validation and test sets. Train on the training set, choose width and steps on validation, and report accuracy once on the test set. Compare against a linear model (should sit near 50%) and look at the learned decision regions. A large train–test gap signals overfitting.`]
  ]
});
}
