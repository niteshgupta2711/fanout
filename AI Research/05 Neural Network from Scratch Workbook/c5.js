{
COURSE.push({
  id: 'c5', num: '5', title: 'Adam and optimizer state', blurb: 'Why a single learning rate struggles, how Adam keeps running averages of gradients and squared gradients, bias correction, the first update by hand, why a zero gradient can still move a weight, AdamW, and how much memory optimizer state really costs.',
  lessons: [
    { id: 'l1', lv: 1, title: 'One learning rate for every parameter can struggle', goal: 'See how plain gradient descent moves parameters with very different gradient sizes.', b: [
      ['p', R`Plain gradient descent multiplies every gradient entry by the same learning rate. If one parameter’s gradient is 1000 times larger than another’s, its step is 1000 times larger too. A rate that is safe for the steep parameter is painfully slow for the flat one.`],
      ['an', R`One pair of shoes for every terrain: fine on a pavement, useless in deep sand and on ice.`],
      ['rule', 'Plain update', R`$$\mathbf w \leftarrow \mathbf w - \eta\,\mathbf g,$$ the same $\eta$ for every entry.`],
      ['ex', 'Your note 05.06’s gradient', R`$\mathbf g = [2, -4]$, $\eta = 0.1$, $\mathbf w = [1, 1]$.`, [
        R`Steps: $-0.1 \times 2 = -0.2$ and $-0.1 \times (-4) = +0.4$.`,
        R`$\mathbf w = [0.8, 1.4]$.`,
        R`The second weight moves twice as far purely because its gradient is bigger ✓.`]],
      ['trap', R`Thinking a bigger gradient always deserves a bigger step. A steep but narrow direction may need a smaller one (chapter 4’s curvature limit).`],
      ['ck', { k: 'vec', q: R`Plain gradient descent with $\eta = 0.1$ from $\mathbf w = [1, 1]$ with $\mathbf g = [2, -4]$. Give the new $\mathbf w$.`, a: [0.8, 1.4], l: ['w₁', 'w₂'],
        hint: R`Subtract $0.1\,\mathbf g$.`,
        sol: R`$[1 - 0.2, 1 + 0.4] = [0.8, 1.4]$.`,
        miss: [[[1.2, 0.6], R`You added the gradient instead of subtracting it.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Momentum: a running average of gradients', goal: 'Update an exponential moving average of the gradient.', b: [
      ['p', R`Adam keeps a running average $m$ of past gradients, called the <b>first moment</b>. Each update keeps a fraction $\beta_1$ of the old average and adds $1 - \beta_1$ of the new gradient. This is an <b>exponential moving average</b> (EMA). It tracks direction over time and smooths out noise.`],
      ['an', R`A heavy ball rolling downhill: it keeps most of its old velocity and is nudged a little by each new bump, so random bumps cancel while a steady slope adds up.`],
      ['rule', 'First moment', R`$$m_t = \beta_1 m_{t-1} + (1 - \beta_1)\,g_t,\qquad m_0 = 0.$$ With $\beta_1 = 0.9$ the average remembers roughly the last $1/(1 - \beta_1) = 10$ steps.`],
      ['viz', 'ema', 'Drag β. The orange curve is the EMA. With "Start at 0" the first values are dragged toward zero; switch on bias correction to fix that.', { beta: 0.9, init: 'zero' }],
      ['ex', 'Two gradients of 2', R`$\beta_1 = 0.9$, $m_0 = 0$.`, [
        R`$m_1 = 0.9(0) + 0.1(2) = 0.2$.`,
        R`$m_2 = 0.9(0.2) + 0.1(2) = 0.38$.`,
        R`Both are far below the true gradient 2, because the average started at zero ✓ (fixed in lesson 4).`]],
      ['trap', R`Reading $m$ as the gradient itself in the first few steps. Starting from zero biases it toward zero.`],
      ['ck', { k: 'num', q: R`$\beta_1 = 0.9$, $m_0 = 0$, first gradient $g_1 = 5$. What is $m_1$?`, a: 0.5,
        hint: R`$0.1 \times 5$.`,
        sol: R`$m_1 = 0.9(0) + 0.1(5) = 0.5$.`,
        miss: [[4.5, R`The new gradient gets weight $1 - \beta_1 = 0.1$, not $0.9$.`], [5, R`That is the bias-corrected value $\hat m_1$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The second moment: average squared gradient', goal: 'Update the running average of squared gradients, entry by entry.', b: [
      ['p', R`Adam also keeps $v$, a running average of the <b>squared</b> gradients, called the <b>second moment</b>. Squaring makes every entry positive, so positive and negative gradients do not cancel: $v$ measures typical size, not direction. It uses a slower average, $\beta_2 = 0.999$, remembering about 1000 steps.`],
      ['an', R`A seismograph that records how violently the ground shakes, ignoring whether each jolt is left or right.`],
      ['rule', 'Second moment', R`$$v_t = \beta_2 v_{t-1} + (1 - \beta_2)\,g_t^2,$$ squared entry by entry. $v$ estimates the raw second moment $E[g^2]$, not the variance $E[(g - E g)^2]$.`],
      ['ex', 'Your note’s first step', R`$\mathbf g = [2, -4]$, $\beta_2 = 0.999$, $\mathbf v_0 = \mathbf 0$.`, [
        R`Squares: $[4, 16]$.`,
        R`$\mathbf v_1 = 0.001 \times [4, 16] = [0.004, 0.016]$.`,
        R`And $\mathbf m_1 = 0.1 \times [2, -4] = [0.2, -0.4]$ ✓ (both match the note).`]],
      ['trap', R`Calling $v$ the variance. If the gradient is a constant 3, the variance is 0 but $v$ settles at 9.`],
      ['ck', { k: 'vec', q: R`With $\mathbf g = [2, -4]$ from zero state, give $\mathbf v_1$.`, a: [0.004, 0.016], l: ['entry 1', 'entry 2'],
        hint: R`$(1 - 0.999)$ times the squared gradient.`,
        sol: R`$0.001 \times [4, 16] = [0.004, 0.016]$.`,
        miss: [[[0.002, -0.004], R`Square the gradient first, entry by entry.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Bias correction', goal: 'Remove the startup bias of both running averages using the update count.', b: [
      ['p', R`Because $m$ and $v$ start at zero, they are too small early on. Adam divides each by $1 - \beta^t$, where $t$ is the update count starting at 1. At $t = 1$ this exactly undoes the shrinkage; as $t$ grows, $\beta^t \to 0$ and the correction fades away.`],
      ['an', R`A new restaurant’s average rating after one review: if the system starts everyone at zero stars and gives each review only 10% weight, a five-star review shows as 0.5 stars. Dividing by the total weight given so far (0.1) recovers 5.`],
      ['rule', 'Corrected moments', R`$$\hat m_t = \frac{m_t}{1 - \beta_1^t},\qquad \hat v_t = \frac{v_t}{1 - \beta_2^t}.$$`],
      ['ex', 'Your note’s numbers at t = 1', R`$\mathbf m_1 = [0.2, -0.4]$, $\mathbf v_1 = [0.004, 0.016]$.`, [
        R`$1 - 0.9^1 = 0.1$, so $\hat{\mathbf m}_1 = [2, -4]$: exactly the gradient.`,
        R`$1 - 0.999^1 = 0.001$, so $\hat{\mathbf v}_1 = [4, 16]$: exactly its square.`,
        R`Without correction the ratio $m/\sqrt v$ would be $0.2/\sqrt{0.004} \approx 3.16$ instead of 1, making the first step over three times too big ✓.`]],
      ['trap', R`Starting $t$ at 0. Then $1 - \beta^0 = 0$ and you divide by zero.`],
      ['ck', { k: 'num', q: R`Two gradients of 2 in a row give $m_2 = 0.38$ (lesson 2). What is $\hat m_2$ with $\beta_1 = 0.9$?`, a: 2,
        hint: R`Divide by $1 - 0.9^2 = 0.19$.`,
        sol: R`$0.38/0.19 = 2$: for a constant gradient the corrected average is exact.`,
        miss: [[3.8, R`Use $1 - \beta_1^2 = 0.19$, not $1 - \beta_1 = 0.1$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The full Adam update', goal: 'Compute Adam’s first update by hand.', b: [
      ['p', R`Adam divides the corrected first moment by the square root of the corrected second moment, entry by entry, and adds a small $\epsilon$ so the denominator is never zero. Each parameter effectively gets its own step size: large where gradients have been small, small where they have been large.`],
      ['an', R`Cruise control that adjusts each wheel separately: on a slippery wheel it eases off, on a gripping wheel it pushes harder, so the car goes straight.`],
      ['rule', 'Adam (Kingma and Ba, 2014)', R`$$w_t = w_{t-1} - \eta\,\frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon},$$ with defaults $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.`],
      ['ex', 'Your note’s first step', R`$\mathbf w = [1, 1]$, $\eta = 0.1$, $\hat{\mathbf m} = [2, -4]$, $\hat{\mathbf v} = [4, 16]$.`, [
        R`$\sqrt{\hat{\mathbf v}} = [2, 4]$.`,
        R`$\hat{\mathbf m}/\sqrt{\hat{\mathbf v}} = [1, -1]$.`,
        R`$\mathbf w = [1, 1] - 0.1[1, -1] = [0.9, 1.1]$ ✓. Both weights moved by the same amount, unlike plain descent’s $[0.8, 1.4]$.`]],
      ['trap', R`Concluding that Adam is just "step by the sign of the gradient". That is true only at the first step; later steps depend on the whole weighted history.`],
      ['ck', { k: 'vec', q: R`Give $\mathbf w$ after the first Adam step in the example.`, a: [0.9, 1.1], l: ['w₁', 'w₂'],
        hint: R`Each entry moves by $0.1$ against its gradient’s sign.`,
        sol: R`$[1 - 0.1, 1 + 0.1] = [0.9, 1.1]$.`,
        miss: [[[0.8, 1.4], R`That is plain gradient descent. Adam divides by $\sqrt{\hat v}$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'A zero gradient can still move the weights', goal: 'Compute Adam’s second step when the new gradient is exactly zero.', b: [
      ['p', R`If the next gradient is exactly zero, plain gradient descent stops. Adam does not: $m$ still remembers the earlier direction, so the weight keeps moving, a little less each step.`],
      ['an', R`A rolling ball when the slope suddenly goes flat: it keeps rolling for a while on its momentum.`],
      ['rule', 'Second step with g = 0', R`$m_2 = \beta_1 m_1$, $v_2 = \beta_2 v_1$, and both are corrected with $t = 2$.`],
      ['ex', 'Your note’s follow-up question', R`Second gradient $[0, 0]$; state from lesson 5.`, [
        R`$\mathbf m_2 = 0.9[0.2, -0.4] = [0.18, -0.36]$; $\hat{\mathbf m}_2 = \mathbf m_2/0.19 = [0.9474, -1.8947]$.`,
        R`$\mathbf v_2 = 0.999[0.004, 0.016] = [0.003996, 0.015984]$; $\hat{\mathbf v}_2 = \mathbf v_2/0.001999 = [1.9990, 7.9960]$.`,
        R`Ratios: $0.9474/1.4139 = 0.670$ and $-1.8947/2.8277 = -0.670$.`,
        R`$\mathbf w = [0.9, 1.1] - 0.1[0.670, -0.670] = [0.833, 1.167]$ ✓. Both weights moved, with a zero gradient.`]],
      ['trap', R`Freezing a layer by zeroing its gradient while it stays in an Adam optimizer. Its stored momentum keeps moving it (and weight decay in AdamW too). Remove it from the optimizer or set <code>requires_grad=False</code> before the optimizer is built.`],
      ['ck', { k: 'num', q: R`In the example, what is $w_1$ after the second step (to 3 decimal places)?`, a: 0.833,
        hint: R`$0.9 - 0.1 \times 0.670$.`,
        sol: R`$0.9 - 0.0670 = 0.833$.`,
        miss: [[0.9, R`The weight does move: $\hat m_2$ is not zero.`], [0.8, R`The step is $0.067$, not $0.1$: the corrected ratio has shrunk to $0.67$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Epsilon, and the RMSprop family', goal: 'Say what ε does and place Adam among related optimizers.', b: [
      ['p', R`$\epsilon$ keeps the denominator away from zero. When gradients are much larger than $\epsilon$, it has no visible effect. When gradients are tiny, it caps the step: the update becomes about $\eta\,\hat m/\epsilon$ instead of $\eta$ times a sign. Adam combines two older ideas: <b>momentum</b> (the $m$ average) and <b>RMSprop</b> (dividing by a running root-mean-square of gradients, the $v$ average). <b>Adagrad</b> divided by the sum of all past squared gradients, so its steps shrink forever.`],
      ['an', R`A minimum fee on a scale: for heavy parcels it is irrelevant, but for a feather it dominates the price.`],
      ['rule', 'Family tree', R`SGD + momentum: $m$ only. Adagrad: $\sum g^2$, never forgets. RMSprop: EMA of $g^2$. Adam: momentum + RMSprop + bias correction.`],
      ['ex', 'A tiny gradient', R`First step with $g = 10^{-9}$, $\epsilon = 10^{-8}$, $\eta = 0.1$.`, [
        R`$\hat m = 10^{-9}$, $\sqrt{\hat v} = 10^{-9}$.`,
        R`Ratio: $10^{-9}/(10^{-9} + 10^{-8}) = 1/11$.`,
        R`Step $= 0.1/11 \approx 0.0091$ instead of $0.1$ ✓: $\epsilon$ is now in charge.`]],
      ['trap', R`Comparing Adam implementations with different $\epsilon$ placement or defaults and blaming arithmetic. Some put $\epsilon$ inside the square root; some frameworks default to $10^{-7}$. Match the settings first.`],
      ['ck', { k: 'num', q: R`First step with $g = 10^{-8}$, $\epsilon = 10^{-8}$, $\eta = 0.1$. What is the step size?`, a: 0.05,
        hint: R`Ratio $10^{-8}/(10^{-8} + 10^{-8})$.`,
        sol: R`Ratio $\tfrac12$, step $0.05$.`,
        miss: [[0.1, R`$\epsilon$ is as large as $\sqrt{\hat v}$ here, so it halves the step.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'AdamW: decoupled weight decay', goal: 'Explain why weight decay must be applied outside Adam’s scaling.', b: [
      ['p', R`With plain SGD, adding $\tfrac{\lambda}{2}w^2$ to the loss and shrinking weights directly are the same thing. With Adam they are not: if the decay term is added to the gradient, it then gets divided by $\sqrt{\hat v}$, so parameters with large gradients barely decay and parameters with tiny gradients decay hugely. <b>AdamW</b> (Loshchilov and Hutter) applies the shrink directly, outside the adaptive scaling, so every weight decays at the same relative rate.`],
      ['an', R`A tax that should take the same percentage from everyone. Routing it through a formula that divides by each person’s income volatility makes some pay almost nothing and others pay a fortune.`],
      ['rule', 'AdamW step', R`$$w \leftarrow w - \eta\left(\frac{\hat m}{\sqrt{\hat v} + \epsilon} + \lambda w\right).$$ Adam with L2: $g \leftarrow g + \lambda w$ before the moments, so the decay is rescaled.`],
      ['ex', 'Two weights, both equal to 1', R`$\lambda = 0.01$. Weight A has $\sqrt{\hat v} = 100$; weight B has $\sqrt{\hat v} = 0.01$.`, [
        R`Adam with L2: the decay contribution is roughly $\lambda w/\sqrt{\hat v}$: $10^{-4}$ for A and $1$ for B, a factor of $10^4$ apart.`,
        R`AdamW: both shrink by $\eta\lambda w = 0.01\eta$.`,
        R`Same intended regularisation, wildly different behaviour ✓.`]],
      ['trap', R`Expecting <code>torch.optim.Adam(..., weight_decay=0.1)</code> to behave like AdamW. It implements the L2 version; use <code>torch.optim.AdamW</code>.`],
      ['ck', { k: 'choice', q: R`In AdamW, what is the decay applied to a weight $w$ each step?`, o: [
        [R`$\eta\lambda w$, the same relative shrink for every weight.`, true, R`It is outside the adaptive scaling.`],
        [R`$\eta\lambda w/\sqrt{\hat v}$.`, false, R`That is (roughly) Adam with L2, which AdamW was designed to fix.`],
        [R`Nothing; AdamW has no weight decay.`, false, R`The W stands for weight decay.`]],
        hint: R`Decoupled from what?`, sol: R`From the $\sqrt{\hat v}$ division.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Optimizer state is part of the experiment', goal: 'Save and resume Adam correctly and estimate its extra memory.', b: [
      ['p', R`Adam stores $m$ and $v$ for every parameter, plus the step count $t$. To resume a run, you must save and reload them with the weights. Reloading only the weights restarts the history at zero: the first steps are then full-size sign-like steps again, which can jolt a trained model.`],
      ['an', R`Pausing a long road trip: you need to remember not only where the car is but also which way and how fast you were going.`],
      ['rule', 'What to checkpoint', R`<code>model.state_dict()</code>, <code>optimizer.state_dict()</code> (holds $m$, $v$, $t$), the scheduler’s state, and the random number generator states. In float32, Adam adds 8 bytes per parameter (4 for $m$, 4 for $v$).`],
      ['ex', 'A 7-billion-parameter model in float32', R`Count the weights and Adam state.`, [
        R`Weights: $7\times10^9 \times 4$ bytes $= 28$ GB.`,
        R`$m$ and $v$: $7\times10^9 \times 8$ bytes $= 56$ GB.`,
        R`Gradients add another 28 GB: 112 GB before any activations ✓.`]],
      ['trap', R`Comparing a resumed run with an uninterrupted one and blaming randomness for the difference. A missing optimizer state is a different training procedure.`],
      ['ck', { k: 'num', q: R`A model has $10^9$ parameters. How many GB does Adam’s $m$ and $v$ take in float32?`, a: 8,
        hint: R`8 bytes per parameter.`,
        sol: R`$10^9 \times 8 = 8\times10^9$ bytes $= 8$ GB.`,
        miss: [[4, R`Two tensors, $m$ and $v$, each 4 bytes per parameter.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Mixed precision: 16 bytes per parameter', goal: 'Estimate the memory of mixed-precision Adam training and how sharding divides it.', b: [
      ['p', R`Large models train in <b>mixed precision</b>: the forward and backward passes use 16-bit numbers (bf16), but a 32-bit <b>master copy</b> of the weights is kept so that tiny updates are not rounded away, and Adam’s $m$ and $v$ stay in 32-bit. The usual tally is 16 bytes per parameter. Sharding methods such as ZeRO or FSDP split these tensors across GPUs instead of copying them to each one.`],
      ['an', R`A team that keeps a precise master ledger in the safe but works from quick rounded copies at their desks; splitting the ledger between branches means no branch has to store the whole thing.`],
      ['rule', 'The 16-byte tally', R`bf16 weights 2 + bf16 gradients 2 + fp32 master weights 4 + fp32 $m$ 4 + fp32 $v$ 4 $= 16$ bytes per parameter, before activations.`],
      ['ex', '7B parameters on 8 GPUs', R`Full sharding of all 16 bytes.`, [
        R`Total: $7\times10^9 \times 16 = 112$ GB.`,
        R`Split over 8 GPUs: $14$ GB each.`,
        R`Without sharding each GPU would need all 112 GB, more than an 80 GB card ✓.`]],
      ['trap', R`Thinking bf16 training halves Adam’s memory. The master weights and both moments usually stay in float32; only the working copies shrink.`],
      ['ck', { k: 'num', q: R`Using 16 bytes per parameter, how many GB to train a 70-billion-parameter model before activations?`, a: 1120,
        hint: R`$70\times10^9 \times 16$ bytes.`,
        sol: R`$1.12\times10^{12}$ bytes $= 1120$ GB, so it must be spread over many GPUs.`,
        miss: [[140, R`That is only the bf16 weights (2 bytes each).`], [280, R`That counts 4 bytes per parameter; the full tally is 16.`]] }]
    ]}
  ],
  practice: [
    [1, R`With $\beta_1 = 0.5$ and $m_0 = 0$, three gradients of 1 arrive. Give $m_1, m_2, m_3$ and the bias-corrected $\hat m_1, \hat m_2, \hat m_3$.`, R`$m_t = 0.5m_{t-1} + 0.5$; divide by $1 - 0.5^t$.`, R`$m$: $0.5, 0.75, 0.875$. Corrections: $0.5, 0.75, 0.875$. So $\hat m = 1, 1, 1$: exact for a constant gradient.`],
    [1, R`A first gradient of 3 with $\beta_2 = 0.999$. Find $v_1$ and $\hat v_1$.`, R`Square first.`, R`$v_1 = 0.001 \times 9 = 0.009$, $\hat v_1 = 9$.`],
    [2, R`Show that Adam’s very first update has size almost exactly $\eta$ for every parameter with a gradient much larger than $\epsilon$.`, R`At $t = 1$, $\hat m_1 = g$ and $\hat v_1 = g^2$.`, R`The step is $\eta g/(|g| + \epsilon) \approx \eta\,\mathrm{sign}(g)$.`],
    [2, R`Two parameters have first gradients $0.001$ and $1000$. Compare the first steps of plain SGD ($\eta = 0.01$) and Adam ($\eta = 0.01$).`, R`Use the previous result.`, R`SGD: $10^{-5}$ and $10$, a factor of $10^6$ apart. Adam: $0.01$ for both.`],
    [2, R`Finish the zero-gradient example for the second weight: start at $1.1$ and find $w_2$ after step 2.`, R`$\hat m_2 = -1.8947$, $\sqrt{\hat v_2} = 2.8277$.`, R`Ratio $-0.670$; $w_2 = 1.1 + 0.067 = 1.167$.`],
    [3, R`Gradients alternate $+1, -1, +1, \dots$ for a long time. Estimate $\hat m$ and $\hat v$ and the step size. Compare with a constant gradient of $+1$.`, R`$m$ averages the signs; $v$ averages the squares.`, R`Alternating: $m$ hovers near 0 (within about $\pm0.05$), $v \approx 1$, so steps are tiny: Adam slows down where the gradient keeps flipping. Constant: $\hat m = 1$, $\hat v = 1$, step $\eta$. This is why $v$ is a raw second moment, not a variance: it is 1 in both cases.`],
    [3, R`You resume a fine-tuned model with a fresh Adam optimizer (zero state, $t = 1$). Describe the first few updates and two ways to avoid a jolt.`, R`What do the first Adam steps look like?`, R`Each early step has size about $\eta$ in every coordinate, regardless of how small the true gradients are, which can knock a converged model off its minimum. Avoid it by restoring <code>optimizer.state_dict()</code>, or by using a short learning-rate warm-up so those early steps are small.`],
    [3, R`Weight A has $\sqrt{\hat v} = 100$, weight B has $\sqrt{\hat v} = 0.01$, both $w = 1$, $\lambda = 0.01$, zero data gradient. Compare their decay steps under Adam with L2 and under AdamW (take $\eta = 10^{-3}$).`, R`With L2 the decay term $\lambda w$ enters $\hat m$ and is divided by $\sqrt{\hat v}$.`, R`Adam with L2 (after the averages settle): steps about $\eta\lambda/\sqrt{\hat v}$: $10^{-7}$ for A and $10^{-3}$ for B. AdamW: $\eta\lambda w = 10^{-5}$ for both. AdamW gives the intended uniform shrink.`],
    [4, R`Estimate training memory before activations for a 70B model with 16 bytes per parameter, fully sharded over 64 GPUs. What else must fit on each GPU?`, R`Divide the total.`, R`$1120/64 = 17.5$ GB per GPU. Each GPU must also hold activations for its micro-batch (often the largest item, reduced with gradient checkpointing), temporary all-gathered layer weights and communication buffers.`],
    [4, R`Show that with bias correction and a constant gradient $g$, Adam’s update is exactly $\eta g/(|g| + \epsilon)$ at every step. Then state the bound from the Adam paper on $|\Delta_t|$ and when its larger case occurs.`, R`Show $\hat m_t = g$ and $\hat v_t = g^2$ by summing the geometric series.`, R`$m_t = (1 - \beta_1)g\sum_{k=0}^{t-1}\beta_1^k = g(1 - \beta_1^t)$, so $\hat m_t = g$. Likewise $\hat v_t = g^2$. Hence the step is $\eta g/(|g| + \epsilon)$. The paper shows $|\Delta_t| \le \eta(1 - \beta_1)/\sqrt{1 - \beta_2}$ when $1 - \beta_1 \gt \sqrt{1 - \beta_2}$ (true for the defaults, giving about $3.16\eta$), and $|\Delta_t| \le \eta$ otherwise. The large case needs a gradient that has been zero for a long time and then suddenly appears, which is why Adam’s steps are approximately bounded by $\eta$ in practice: $\eta$ acts like a trust region.`]
  ]
});
}
