{
COURSE.push({
  id: 'c4', num: '4', title: 'Learning rate and schedules', blurb: 'How big a step to take downhill: the update rule, overshoot and divergence, decay and warm-up schedules, what a schedule counter counts, weight decay versus learning-rate decay, and the curvature limit on any stable rate.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Gradient descent: step downhill', goal: 'Apply one gradient-descent update to a parameter.', b: [
      ['p', R`<b>Gradient descent</b> improves a parameter by stepping against its gradient. The <b>learning rate</b> $\eta$ (eta) scales the step. Repeat: compute the gradient at the current value, step, compute again.`],
      ['an', R`Walking downhill in fog with a fixed stride multiplier: feel the slope, take a step proportional to it in the downhill direction, feel again.`],
      ['rule', 'The update', R`$$w_{\text{new}} = w - \eta\,\frac{dL}{dw}.$$`],
      ['ex', 'Your note 05.05', R`$L(w) = (w - 1)^2$, minimum at $w = 1$, gradient $2(w - 1)$. Start at $w = 3$ with $\eta = 0.1$.`, [
        R`Gradient at 3: $2(3 - 1) = 4$.`,
        R`Step: $3 - 0.1 \times 4 = 2.6$.`,
        R`The loss fell from $4$ to $1.6^2 = 2.56$ ✓.`]],
      ['trap', R`Adding the gradient instead of subtracting it. That climbs the hill.`],
      ['ck', { k: 'num', q: R`Continue from $w = 2.6$ with $\eta = 0.1$. What is the next $w$?`, a: 2.28,
        hint: R`Gradient at 2.6 is $2(1.6) = 3.2$.`,
        sol: R`$2.6 - 0.1 \times 3.2 = 2.28$ (the note’s second value).`,
        miss: [[2.2, R`Recompute the gradient at the new point: it is 3.2, not 4.`], [2.92, R`Subtract the step; do not add it.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The learning rate sets the step size', goal: 'Predict how the distance to the minimum shrinks per step on a simple bowl.', b: [
      ['p', R`On $L = (w - 1)^2$, each step multiplies the distance to the minimum by the same factor. Write $d = w - 1$: the update gives $d_{\text{new}} = d - \eta\cdot 2d = (1 - 2\eta)\,d$. So the learning rate alone decides whether you creep, land in one step, or bounce.`],
      ['an', R`Parking a car by eye. Tiny nudges take forever; one well-judged roll stops on the line; too much throttle sends you past it.`],
      ['rule', 'Contraction factor', R`For $L = (w - 1)^2$: $$w_{\text{new}} - 1 = (1 - 2\eta)(w - 1).$$ Converges when $|1 - 2\eta| \lt 1$, that is $0 \lt \eta \lt 1$.`],
      ['viz', 'gd', 'Start at w = 3. Try η = 0.1, 0.25, 0.5, 0.9 and 1.1, watching the factor 1 − 2η in the panel.', { eta: 0.1, w0: 3, steps: 3 }],
      ['ex', 'η = 0.25', R`From $w = 3$.`, [
        R`Factor $1 - 0.5 = 0.5$: the distance halves each step.`,
        R`$w$: $3 \to 2 \to 1.5 \to 1.25$.`,
        R`Loss: $4 \to 1 \to 0.25 \to 0.0625$ ✓.`]],
      ['trap', R`Assuming a bigger learning rate is always faster. Past $\eta = 0.5$ here the iterates start jumping over the minimum.`],
      ['ck', { k: 'num', q: R`From $w = 3$ with $\eta = 0.25$, what is $w$ after one step?`, a: 2,
        hint: R`$3 - 0.25 \times 4$.`,
        sol: R`$2$; the distance to 1 halved from 2 to 1.`,
        miss: [[2.5, R`The gradient is $2(w - 1) = 4$, not $2$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Too large: overshoot and divergence', goal: 'Recognise exact landing, damped oscillation and divergence from the learning rate.', b: [
      ['p', R`With $\eta = 0.5$ the factor is $0$: one step lands exactly on the minimum. Between $0.5$ and $1$ the factor is negative but smaller than 1 in size, so $w$ jumps across the minimum and back, closing in. At $\eta \gt 1$ the jumps grow and the loss explodes.`],
      ['an', R`A child on a swing. Push gently at the right moment and the swing settles; push too hard every time and each swing goes higher than the last.`],
      ['rule', 'Three regimes on (w − 1)²', R`$0 \lt \eta \lt 0.5$: smooth approach. $\eta = 0.5$: exact in one step. $0.5 \lt \eta \lt 1$: oscillating but converging. $\eta \gt 1$: diverging. For a bowl $L = \tfrac{a}{2}(w - c)^2$ the limit is $\eta \lt 2/a$; here $a = 2$.`],
      ['ex', 'η = 1.1 from w = 3', R`Factor $1 - 2.2 = -1.2$.`, [
        R`$w - 1$: $2 \to -2.4 \to 2.88 \to -3.456$.`,
        R`$w$: $-1.4,\ 3.88,\ -2.456$.`,
        R`Loss after 3 steps: $3.456^2 \approx 11.94$, up from 4. Each step multiplies the loss by $1.44$ ✓.`]],
      ['trap', R`Seeing the loss rise and assuming a bug in the gradient. A learning rate that is too large is the first thing to rule out.`],
      ['ck', { k: 'num', q: R`From $w = 3$ with $\eta = 1.1$, what is $w$ after one step?`, a: -1.4,
        hint: R`$3 - 1.1 \times 4$.`,
        sol: R`$3 - 4.4 = -1.4$: past the minimum, and farther from it than before.`,
        miss: [[7.4, R`Subtract the step.`], [1, R`That would need $\eta = 0.5$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Decay: smaller steps later', goal: 'Compare a constant rate with a decaying one over the same number of updates.', b: [
      ['p', R`<b>Learning-rate decay</b> lowers the rate as training goes on, usually to make finer adjustments near the end, where noisy gradients would otherwise keep the parameters jittering. But decaying too early just slows useful progress.`],
      ['an', R`Driving into a parking space: slow down near the spot, not at the motorway exit.`],
      ['rule', 'A fair comparison', R`Same starting point, same number of updates, same everything else; only the rate sequence differs.`],
      ['ex', 'Your note’s two runs, three updates each', R`Constant $[0.1, 0.1, 0.1]$ versus halving $[0.1, 0.05, 0.025]$, from $w = 3$.`, [
        R`Constant: $2.6,\ 2.28,\ 2.024$; final loss $1.024^2 = 1.048576$.`,
        R`Halving: $2.6$, then $2.6 - 0.05(3.2) = 2.44$, then $2.44 - 0.025(2.88) = 2.368$; final loss $1.871424$.`,
        R`The decayed run is worse: it shrank the step before this smooth problem needed it ✓.`]],
      ['trap', R`Concluding "decay is bad". On a smooth bowl there is no noise to average away. With noisy minibatch gradients, decay near the end often helps. The right schedule depends on the objective, the noise and the budget.`],
      ['ck', { k: 'num', q: R`In the halving run, what is $w$ after the second update?`, a: 2.44,
        hint: R`Gradient at 2.6 is 3.2; rate 0.05.`,
        sol: R`$2.6 - 0.05 \times 3.2 = 2.44$.`,
        miss: [[2.28, R`That is the constant-rate run, which still uses 0.1.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Common schedules', goal: 'Read off the rate at a given update for step, exponential, cosine and linear schedules.', b: [
      ['p', R`A <b>schedule</b> is a rule for the rate at update $t$. <b>Step</b> decay multiplies by a factor at fixed milestones. <b>Exponential</b> decay multiplies by $\gamma$ every update. <b>Cosine</b> decay follows half a cosine wave from the peak to a floor. <b>Linear</b> decay goes in a straight line to zero.`],
      ['an', R`Ways to brake: in steps at each lamp post, by a fixed fraction each second, or by gently easing the pedal so you stop smoothly (cosine).`],
      ['rule', 'Formulas ($T$ = total updates)', R`Step: $\eta_t = \eta_0\,\gamma^{\lfloor t/s\rfloor}$. Exponential: $\eta_t = \eta_0\gamma^t$. Cosine: $\eta_t = \eta_{\min} + \tfrac12(\eta_{\max} - \eta_{\min})\bigl(1 + \cos\tfrac{\pi t}{T}\bigr)$. Linear: $\eta_t = \eta_0(1 - t/T)$.`],
      ['viz', 'sched', 'Click each schedule and read the rates in the panel. Cosine stays near the peak early and near zero late.', { kind: 'cosine', warm: 0 }],
      ['ex', 'Two quick readings', R`Step decay from $0.1$, halving every 10 epochs; and cosine from $\eta_{\max}$ to $0$.`, [
        R`Step at epoch 25: two halvings have happened (at 10 and 20), so $0.1 \times 0.25 = 0.025$.`,
        R`Cosine at $t = T/3$: $\tfrac12(1 + \cos 60°) = \tfrac12(1.5) = 0.75$ of the peak.`,
        R`Cosine at $t = T/2$: exactly half ✓.`]],
      ['trap', R`Forgetting the floor. Many recipes decay to $10\%$ of the peak, not to zero; the formula then uses $\eta_{\min} = 0.1\,\eta_{\max}$.`],
      ['ck', { k: 'num', q: R`Cosine decay from $\eta_{\max} = 0.001$ to $0$ over $T$ updates. What is the rate at $t = T/3$, in units of $10^{-4}$?`, a: 7.5,
        hint: R`Cosine gives $0.75$ of the peak there.`,
        sol: R`$0.75 \times 0.001 = 7.5\times10^{-4}$, so $7.5$.`,
        miss: [[6.67, R`That is linear decay ($2/3$ of the peak). Cosine stays higher early on.`], [0.75, R`That is the fraction of the peak; convert to units of $10^{-4}$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Say what the counter counts', goal: 'Convert a schedule stated in epochs into optimizer updates, including gradient accumulation.', b: [
      ['p', R`"Halve every ten" is incomplete: ten what? An <b>epoch</b> is one pass over the training set. An <b>update</b> is one call to the optimizer’s step. With <b>gradient accumulation</b> you add up gradients from several batches before one update, so batches and updates differ too. A schedule must name its initial rate, its counter and its rule.`],
      ['an', R`"Take your medicine every three" means nothing until you say hours, meals or days.`],
      ['rule', 'Counting', R`$$\text{updates per epoch} = \frac{\text{examples}}{\text{batch size}\times\text{accumulation steps}}.$$`],
      ['ex', 'Converting a recipe', R`1000 examples, batch 50, no accumulation, "halve every 10 epochs".`, [
        R`Batches per epoch: $1000/50 = 20$, so 20 updates per epoch.`,
        R`Every 10 epochs = every $200$ updates.`,
        R`With accumulation 4, there are only $5$ updates per epoch, so a schedule written in updates would now span 4 times as many epochs ✓.`]],
      ['trap', R`Changing the batch size or accumulation and keeping a schedule written in updates. The schedule silently stretches or shrinks relative to the data.`],
      ['ck', { k: 'num', q: R`1000 examples, batch 50, gradient accumulation 4. How many optimizer updates per epoch?`, a: 5,
        hint: R`Divide examples by $50 \times 4$.`,
        sol: R`$1000/200 = 5$.`,
        miss: [[20, R`That is batches per epoch. Four batches make one update.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Warm-up', goal: 'Compute the rate during a linear warm-up and say why large models use one.', b: [
      ['p', R`A <b>warm-up</b> does the opposite of decay at the start: it raises the rate gradually from near zero to the peak. At initialisation the gradients and Adam’s running averages are unreliable, and a full-size step can push the model into a bad region it never recovers from. Most transformer recipes use a linear warm-up followed by cosine decay.`],
      ['an', R`Warming up a cold engine before driving fast.`],
      ['rule', 'Linear warm-up over W updates', R`$$\eta_t = \eta_{\max}\cdot\frac{t}{W}\quad\text{for } t \le W,$$ then hand over to the decay schedule. (Some code uses $(t + 1)/W$ so that update 0 is not zero.)`],
      ['viz', 'sched', 'Set warm-up to 10 and switch between schedules: the ramp at the start is the same for all of them.', { kind: 'cosine', warm: 10 }],
      ['ex', 'A GPT-style recipe', R`Peak $3\times10^{-4}$, warm-up 2000 updates.`, [
        R`At update 500: $500/2000 = 0.25$ of the peak.`,
        R`$0.25 \times 3\times10^{-4} = 7.5\times10^{-5}$.`,
        R`At update 2000 the rate reaches the peak, and cosine decay begins ✓.`]],
      ['trap', R`Counting warm-up in epochs on a huge dataset. One epoch may be the whole run; warm-up is almost always specified in updates.`],
      ['ck', { k: 'num', q: R`Peak $0.001$, linear warm-up over 400 updates ($\eta_t = \eta_{\max}t/W$). What is the rate at update 100, in units of $10^{-4}$?`, a: 2.5,
        hint: R`$100/400$ of the peak.`,
        sol: R`$0.25 \times 0.001 = 2.5\times10^{-4}$, so $2.5$.`,
        miss: [[10, R`That is the peak, reached only at update 400.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Learning-rate decay is not weight decay', goal: 'Tell the two kinds of decay apart and compute one weight-decay step.', b: [
      ['p', R`<b>Learning-rate decay</b> changes the step size over time. <b>Weight decay</b> is a regulariser: every update also pulls each weight a little toward zero, which discourages large weights. They can appear in the same optimizer configuration but do different jobs.`],
      ['an', R`One is easing off the accelerator as you near your destination. The other is a gentle spring always pulling the car back toward the centre of the lane.`],
      ['rule', 'Weight decay in plain gradient descent', R`$$w \leftarrow w - \eta\,(g + \lambda w) = (1 - \eta\lambda)\,w - \eta g.$$ For plain SGD this equals adding $\tfrac{\lambda}{2}w^2$ to the loss (L2 regularisation). For Adam it does not (chapter 5).`],
      ['ex', 'One step with zero gradient', R`$w = 2$, $g = 0$, $\eta = 0.1$, $\lambda = 0.01$.`, [
        R`Shrink factor: $1 - 0.1 \times 0.01 = 0.999$.`,
        R`$w = 2 \times 0.999 = 1.998$.`,
        R`Even with no gradient the weight drifts toward zero ✓.`]],
      ['trap', R`Setting <code>weight_decay</code> and thinking you have scheduled the learning rate. They are separate settings.`],
      ['ck', { k: 'choice', q: R`Which statement is right?`, o: [
        [R`Weight decay shrinks weights toward zero; learning-rate decay shrinks the step size.`, true, R`That is the distinction.`],
        [R`Weight decay is the same as a smaller learning rate.`, false, R`A smaller rate scales the gradient step; weight decay adds a pull toward zero that acts even when the gradient is zero.`],
        [R`Learning-rate decay regularises the weights.`, false, R`It changes step sizes, not the objective.`]],
        hint: R`What does each one shrink?`, sol: R`Weights versus step size.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Minibatches, noise and batch size', goal: 'Explain minibatch noise and the linear scaling heuristic for batch size.', b: [
      ['p', R`Real training estimates the gradient from a <b>minibatch</b>, a random handful of examples, instead of the whole dataset. This is <b>stochastic gradient descent</b> (SGD). The estimate is noisy; bigger batches reduce the noise (its standard deviation falls like $1/\sqrt{B}$). A common heuristic, the <b>linear scaling rule</b>, multiplies the learning rate by $k$ when the batch grows by $k$, usually with a warm-up. It breaks down at very large batches.`],
      ['an', R`Estimating the slope of a field from a few footsteps instead of surveying all of it. More footsteps give a steadier reading, so you can afford longer strides.`],
      ['rule', 'Heuristics, not laws', R`SGD: $\eta \propto B$ for moderate $B$. Adam is often scaled more gently (people use $\sqrt{B}$). Always re-check stability after changing $B$.`],
      ['ex', 'Scaling a recipe', R`Batch 256 with $\eta = 0.1$ works. You move to batch 1024.`, [
        R`$k = 1024/256 = 4$.`,
        R`Linear rule: $\eta = 0.4$.`,
        R`Add a warm-up and watch the early loss for spikes ✓.`]],
      ['trap', R`Comparing two batch sizes at the same number of updates. The larger batch saw more data; compare at equal examples seen as well.`],
      ['ck', { k: 'num', q: R`Batch 128 with SGD rate $0.05$. By the linear scaling rule, what rate for batch 512?`, a: 0.2,
        hint: R`Multiply by $512/128$.`,
        sol: R`$0.05 \times 4 = 0.2$.`,
        miss: [[0.1, R`That is square-root scaling ($\sqrt4 = 2$).`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Stability from curvature', goal: 'Find the largest stable learning rate from the curvature of the loss.', b: [
      ['p', R`Near a minimum the loss looks like a bowl whose steepness differs by direction. The <b>Hessian</b> is the matrix of second derivatives; its <b>eigenvalues</b> are the curvatures along the bowl’s main axes. Gradient descent multiplies the error along an axis with curvature $\lambda$ by $1 - \eta\lambda$. Every axis must satisfy $|1 - \eta\lambda| \lt 1$, so the steepest one sets the limit. The flattest one then crawls.`],
      ['an', R`A long narrow valley. A stride that is safe across the steep walls is tiny compared with the valley’s length, so you zig-zag slowly down it.`],
      ['rule', 'Stability and conditioning', R`$$0 \lt \eta \lt \frac{2}{\lambda_{\max}}.$$ The best fixed rate $\eta = 2/(\lambda_{\max} + \lambda_{\min})$ shrinks the error by $\frac{\kappa - 1}{\kappa + 1}$ per step, where $\kappa = \lambda_{\max}/\lambda_{\min}$ is the <b>condition number</b>.`],
      ['ex', 'Curvatures 50 and 2', R`$\lambda_{\max} = 50$, $\lambda_{\min} = 2$.`, [
        R`Stable only for $\eta \lt 2/50 = 0.04$.`,
        R`At $\eta = 0.03$: steep axis factor $1 - 1.5 = -0.5$ (fine); flat axis $1 - 0.06 = 0.94$ (slow).`,
        R`$\kappa = 25$; best possible rate $24/26 \approx 0.92$ per step ✓. Momentum and Adam exist largely to fight this.`]],
      ['trap', R`Thinking $(w - 1)^2$’s limit of $\eta \lt 1$ is universal. It is $2/\lambda_{\max}$ with $\lambda_{\max} = 2$ for that loss; every model has its own.`],
      ['ck', { k: 'num', q: R`A loss has Hessian eigenvalues 50 and 2. What is the largest stable learning rate for gradient descent?`, a: 0.04,
        hint: R`$2/\lambda_{\max}$.`,
        sol: R`$2/50 = 0.04$.`,
        miss: [[1, R`That uses the flat direction. The steep one sets the limit.`], [0.02, R`The bound is $2/\lambda_{\max}$, not $1/\lambda_{\max}$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Scheduler order in PyTorch', goal: 'Predict the rates used by the first updates when scheduler.step() is called in the wrong place.', b: [
      ['p', R`In PyTorch, a scheduler changes the optimizer’s rate when you call <code>scheduler.step()</code>. The intended order is <code>optimizer.step()</code> first, then <code>scheduler.step()</code>. Calling the scheduler first shifts the whole sequence by one: the initial rate is never used. PyTorch prints a warning, but the run continues.`],
      ['an', R`Turning the page of a recipe before doing the step written on it: you skip step one and everything after is one step early.`],
      ['rule', 'Write down the first three rates', R`Before a long run, print <code>optimizer.param_groups[0]['lr']</code> just before each of the first few <code>optimizer.step()</code> calls and compare with your intended schedule.`],
      ['ex', 'StepLR halving every update', R`<code>StepLR(opt, step_size=1, gamma=0.5)</code>, initial rate $0.1$.`, [
        R`Correct order: updates use $0.1,\ 0.05,\ 0.025$.`,
        R`Scheduler first: the first <code>scheduler.step()</code> already halves to $0.05$ before any update.`,
        R`So the updates use $0.05,\ 0.025,\ 0.0125$: every rate is half what you intended ✓.`]],
      ['trap', R`Stepping an epoch-based scheduler once per batch. A <code>StepLR(step_size=30)</code> meant as "every 30 epochs" then fires every 30 batches.`],
      ['ck', { k: 'num', q: R`With the scheduler called before the optimizer in the example, what rate does the very first update use?`, a: 0.05,
        hint: R`The first scheduler step has already halved it.`,
        sol: R`$0.1 \times 0.5 = 0.05$.`,
        miss: [[0.1, R`That is what it should use, in the correct order.`]] }]
    ]}
  ],
  practice: [
    [1, R`Run gradient descent on $L(w) = (w - 4)^2$ from $w = 0$ with $\eta = 0.25$ for three steps.`, R`Gradient $2(w - 4)$; each step halves the distance.`, R`$w$: $0 \to 2 \to 3 \to 3.5$.`],
    [1, R`For $L(w) = (w - 1)^2$, which learning rate reaches the minimum in exactly one step from any start?`, R`Make the factor $1 - 2\eta$ zero.`, R`$\eta = 0.5$.`],
    [2, R`For $L = (w - 1)^2$, for which learning rates does gradient descent overshoot the minimum but still converge?`, R`Factor negative but bigger than $-1$.`, R`$-1 \lt 1 - 2\eta \lt 0 \iff 0.5 \lt \eta \lt 1$.`],
    [2, R`Initial rate 0.1, multiplied by 0.1 at epochs 30, 60 and 90. What is the rate at epoch 65?`, R`How many milestones have passed?`, R`Two (30 and 60): $0.1 \times 0.1^2 = 0.001$.`],
    [2, R`Cosine decay from $3\times10^{-4}$ to $3\times10^{-5}$ over 10,000 updates. What is the rate at update 5000?`, R`At the halfway point the cosine factor is $\tfrac12$.`, R`$3\times10^{-5} + \tfrac12(2.7\times10^{-4}) = 1.65\times10^{-4}$.`],
    [3, R`A colleague reports that schedule A beats schedule B, but A ran for 5000 updates and B for 3000. Why is the comparison invalid, and how would you design a fair one?`, R`What else changed besides the schedule?`, R`A had more updates and saw more data, so any difference may come from the budget. A fair test fixes the number of updates (and examples), the optimizer, its other settings, the data order and the seed, changes only the schedule, and repeats over several seeds.`],
    [3, R`Momentum SGD: $v \leftarrow \beta v + g$, $w \leftarrow w - \eta v$. With a constant gradient $g$, what does $v$ approach, and what effective step does that give at $\beta = 0.9$?`, R`Solve $v = \beta v + g$.`, R`$v \to g/(1 - \beta) = 10g$, so the step approaches $10\eta g$: momentum multiplies the effective rate by 10 along consistent directions while noise partly cancels.`],
    [3, R`Batch 256 with SGD rate 0.1 works. State the linear scaling rule for batch 1024, why warm-up is added, and why the rule fails at extremely large batches.`, R`Think about noise and curvature.`, R`Rate $0.4$. Warm-up avoids early instability when the loss is far from any minimum. At very large batches the gradient noise is already small, so a larger rate no longer buys progress, and the curvature limit $2/\lambda_{\max}$ caps the rate anyway.`],
    [4, R`For $L(\mathbf w) = \tfrac12\mathbf w^\top A\mathbf w$ with symmetric positive definite $A$, show gradient descent converges iff $0 \lt \eta \lt 2/\lambda_{\max}$, and find the best fixed rate and its contraction for $\kappa = 100$.`, R`Work in $A$’s eigenvector basis, where each coordinate evolves separately.`, R`The gradient is $A\mathbf w$, so $\mathbf w \leftarrow (I - \eta A)\mathbf w$. In the eigenbasis each coordinate is multiplied by $1 - \eta\lambda_i$; convergence needs $|1 - \eta\lambda_i| \lt 1$ for all $i$, i.e. $\eta \lt 2/\lambda_{\max}$. The worst factor is minimised when $1 - \eta\lambda_{\min} = -(1 - \eta\lambda_{\max})$, giving $\eta = 2/(\lambda_{\min} + \lambda_{\max})$ and factor $(\kappa - 1)/(\kappa + 1) = 99/101 \approx 0.980$: about 115 steps per factor-of-10 reduction.`],
    [4, R`<code>StepLR(step_size=1, gamma=0.5)</code>, initial rate 0.1, stepped once per epoch (in the correct order), with 2 updates per epoch for 3 epochs. List the rate for each of the 6 updates. Then list them if someone moves <code>scheduler.step()</code> inside the batch loop.`, R`Per epoch versus per update.`, R`Per epoch: $0.1, 0.1, 0.05, 0.05, 0.025, 0.025$. Per update: $0.1, 0.05, 0.025, 0.0125, 0.00625, 0.003125$. The second schedule decays twice as fast in epoch terms, which is why the counter must be stated.`]
  ]
});
}
