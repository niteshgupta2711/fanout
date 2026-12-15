{
COURSE.push({
  id: 'c8', num: '8', title: 'Moving averages, momentum and Adam', blurb: 'Exponential moving averages, their memory and startup bias, and how momentum, Adam, AdamW and weight averaging are built from them.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Simple moving average', goal: 'Smooth a noisy series with a fixed window of equal weights.', b: [
      ['p', R`Training losses jump around from batch to batch. To see the trend, average the last few values. A <b>simple moving average</b> (SMA) uses a fixed window of the most recent $k$ values, each weighted equally.`],
      ['an', R`Judging a basketball player by their last five games, not by one lucky night.`],
      ['rule', 'Simple moving average', R`$$\text{SMA}_t = \frac{x_t + x_{t-1} + \dots + x_{t-k+1}}{k}.$$ You must store the last $k$ values, and a value counts fully until it suddenly drops out.`],
      ['ex', 'Window of 3', R`Series $2, 4, 6, 8$. SMA with $k = 3$ at the last step.`, [
        R`Last three values: $4, 6, 8$.`,
        R`Sum $18$, divide by $3$.`,
        R`$\text{SMA} = 6$ ✓.`]],
      ['trap', R`Comparing an SMA's level to the raw series and concluding the data "lags". Any average looks back; an SMA of window $k$ trails a steady trend by about $(k - 1)/2$ steps.`],
      ['ck', { k: 'num', q: R`Series $10, 0, 5, 5$. SMA with window 2 at the last step?`, a: 5, hint: R`Average the last two values.`, sol: R`$(5 + 5)/2 = 5$.`, miss: [[5 / 2, R`Use the last two values, 5 and 5.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The exponential moving average', goal: 'Update an EMA one observation at a time.', b: [
      ['p', R`An <b>exponential moving average</b> (EMA) keeps one number and blends each new observation into it. No window to store: just the previous average.`],
      ['an', R`Your opinion of a restaurant. Each visit nudges it: mostly you keep what you thought ($\beta$), partly you update toward tonight's meal ($1 - \beta$).`],
      ['rule', 'EMA update', R`$$v_t = \beta\,v_{t-1} + (1 - \beta)\,x_t,\qquad 0 \le \beta \lt 1.$$ Larger $\beta$ means more weight on the past: smoother, but slower to respond.`],
      ['viz', 'ema', 'Drag β. Small β follows every wiggle; large β is smooth but lags behind the jump at step 21.', { beta: 0.5, init: 'first' }],
      ['ex', 'By hand', R`Observations $8, 4, 6, 2$ with $\beta = 0.5$, starting from the first observation.`, [
        R`$v_1 = 8$.`,
        R`$v_2 = 0.5\cdot8 + 0.5\cdot4 = 6$.`,
        R`$v_3 = 0.5\cdot6 + 0.5\cdot6 = 6$; $\ v_4 = 0.5\cdot6 + 0.5\cdot2 = 4$ ✓.`]],
      ['trap', R`Swapping $\beta$ and $1 - \beta$. With $\beta = 0.9$, the new value gets weight $0.1$, not $0.9$. Writing it the other way round produces a jittery average.`],
      ['ck', { k: 'num', q: R`$\beta = 0.9$, $v_{t-1} = 10$, new observation $x_t = 20$. Find $v_t$.`, a: 11, hint: R`$0.9\cdot10 + 0.1\cdot20$.`, sol: R`$9 + 2 = 11$.`, miss: [[19, R`You gave the new value weight 0.9. It gets $1 - \beta = 0.1$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'How much an EMA remembers', goal: 'Write the EMA as a weighted sum and estimate its effective window.', b: [
      ['p', R`Unroll the update and every past observation appears with a weight that shrinks geometrically. Nothing ever fully drops out, but old values fade fast.`],
      ['an', R`Echoes in a canyon: each echo is a fixed fraction of the last. You hear the most recent shouts clearly and old ones fade to nothing.`],
      ['rule', 'Unrolled EMA', R`Starting from $v_0 = 0$: $$v_t = (1 - \beta)\sum_{k=0}^{t-1}\beta^k x_{t-k}.$$ The weight on an observation $k$ steps back is $(1 - \beta)\beta^k$. The <b>effective window</b> is about $1/(1 - \beta)$ steps: $\beta = 0.9 \to 10$, $0.99 \to 100$, $0.999 \to 1000$.`],
      ['ex', 'Weights for β = 0.9', R`Weight of the current, previous and 10-steps-back observations.`, [
        R`Current: $0.1$.`,
        R`Previous: $0.1\cdot0.9 = 0.09$.`,
        R`10 back: $0.1\cdot0.9^{10} \approx 0.035$, about a third of the newest weight ✓ ($0.9^{10} \approx e^{-1}$).`]],
      ['trap', R`Thinking a larger $\beta$ is always better because it is smoother. Adam's $\beta_2 = 0.999$ averages over about 1000 steps; if the gradient scale changes quickly (early training, after a learning-rate change), that average is stale.`],
      ['ck', { k: 'num', q: R`Effective window of an EMA with $\beta = 0.98$?`, a: 50, hint: R`$1/(1 - \beta)$.`, sol: R`$1/0.02 = 50$ steps.`, miss: [[2, R`Divide 1 by $1 - \beta = 0.02$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Startup bias and its correction', goal: 'Correct a zero-initialised EMA by dividing by 1 − βᵗ.', b: [
      ['p', R`If you start $v_0 = 0$, the early averages are pulled toward zero, because the weights so far add up to only $1 - \beta^t$, not 1. Dividing by that sum fixes it.`],
      ['an', R`A new employee's rating starts at zero and only slowly climbs, even if they are excellent from day one. Correcting for "how long have we known them" removes that penalty.`],
      ['rule', 'Bias correction', R`For $v_0 = 0$: $\displaystyle\hat v_t = \frac{v_t}{1 - \beta^t}$. If the inputs have a constant mean, $\hat v_t$ has that mean at every step. Use it <b>only</b> with zero initialisation; starting from the first observation already has no startup bias.`],
      ['viz', 'ema', 'Started at 0 with β = 0.9, the early curve crawls up from zero. Press "Bias correction", then compare with "Start at first value".', { beta: 0.9, init: 'zero' }],
      ['ex', 'Constant input', R`Input is $5$ every step, $\beta = 0.9$, $v_0 = 0$.`, [
        R`$v_1 = 0.1\cdot5 = 0.5$. Corrected: $0.5/(1 - 0.9) = 5$.`,
        R`$v_2 = 0.9\cdot0.5 + 0.5 = 0.95$. Corrected: $0.95/(1 - 0.81) = 0.95/0.19 = 5$.`,
        R`Exact both times ✓.`]],
      ['trap', R`Applying the correction to an EMA that started from the first observation. Then the weights already sum to 1, and dividing by $1 - \beta^t$ inflates early values (at $t = 1$, by a factor $1/(1 - \beta)$).`],
      ['ck', { k: 'num', q: R`$\beta = 0.5$, $v_0 = 0$, inputs $4, 4$. What is the bias-corrected $\hat v_2$?`, a: 4, hint: R`$v_2 = 3$; divide by $1 - 0.25$.`, sol: R`$v_1 = 2$, $v_2 = 0.5\cdot2 + 0.5\cdot4 = 3$, $\hat v_2 = 3/0.75 = 4$.`, miss: [[3, R`That is uncorrected $v_2$. Divide by $1 - \beta^2 = 0.75$.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'Momentum', goal: 'Use an EMA of gradients to speed up and steady gradient descent.', b: [
      ['p', R`Plain gradient descent zig-zags across narrow valleys and crawls along shallow ones. <b>Momentum</b> steps along an average of recent gradients instead of the latest one: the zig-zags cancel and the steady direction adds up.`],
      ['an', R`A heavy ball rolling downhill. It does not stop to re-aim at every bump; its velocity carries it through small wobbles and builds up speed on a long slope.`],
      ['rule', 'SGD with momentum', R`$$\mathbf m_t = \beta\,\mathbf m_{t-1} + (1 - \beta)\,\mathbf g_t,\qquad \boldsymbol\theta_t = \boldsymbol\theta_{t-1} - \eta\,\mathbf m_t.$$ (PyTorch's SGD uses $\mathbf m_t = \beta\mathbf m_{t-1} + \mathbf g_t$, without the $1 - \beta$; the effective step is then about $\eta/(1 - \beta)$, so learning rates differ by that factor.)`],
      ['ex', 'Zig-zag cancels', R`Gradients alternate $+1, -1, +1, -1$ in one coordinate, $\beta = 0.9$, $m_0 = 0$.`, [
        R`$m_1 = 0.1$, $m_2 = 0.09 - 0.1 = -0.01$.`,
        R`$m_3 = -0.009 + 0.1 = 0.091$, $m_4 = 0.0819 - 0.1 = -0.0181$.`,
        R`The steps stay around $\pm0.1$ or smaller, versus $\pm1$ without momentum ✓; a steady gradient would build $m$ up toward 1 instead.`]],
      ['trap', R`Keeping the learning rate when switching between the two momentum conventions. Without the $(1 - \beta)$ factor and with $\beta = 0.9$, steps are about 10× larger at steady state.`],
      ['ck', { k: 'num', q: R`Constant gradient $g = 2$, $\beta = 0.5$, $m_0 = 0$, using the $(1 - \beta)$ form. Find $m_3$.`, a: 1.75, hint: R`$m_t = 0.5m_{t-1} + 1$.`, sol: R`$m_1 = 1$, $m_2 = 1.5$, $m_3 = 1.75$, approaching 2.`, miss: [[2, R`$m$ only approaches 2; after three steps it is 1.75.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Adam', goal: 'Run one Adam step and explain why its step size barely depends on the gradient scale.', b: [
      ['p', R`<b>Adam</b> keeps two EMAs per parameter: of the gradient ($\mathbf m$, the first moment) and of the squared gradient ($\mathbf v$, the raw second moment). It divides one by the square root of the other, so each parameter gets its own step size.`],
      ['an', R`A hiker who measures both the average slope and how rough the ground usually is. On ground that is always steep and jagged, they take cautious steps; on gentle, consistent ground, confident ones. Every direction is normalised by its own typical size.`],
      ['rule', 'Adam update (per parameter)', R`$m_t = \beta_1m_{t-1} + (1 - \beta_1)g_t$, $\quad v_t = \beta_2v_{t-1} + (1 - \beta_2)g_t^2$<br>$\hat m_t = m_t/(1 - \beta_1^t)$, $\quad \hat v_t = v_t/(1 - \beta_2^t)$<br>$\theta_t = \theta_{t-1} - \eta\,\hat m_t/(\sqrt{\hat v_t} + \varepsilon)$<br>Defaults: $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\varepsilon = 10^{-8}$.`],
      ['ex', 'The first step', R`At $t = 1$, gradient $g$, starting from $m_0 = v_0 = 0$.`, [
        R`$m_1 = 0.1g$, $\hat m_1 = g$.`,
        R`$v_1 = 0.001g^2$, $\hat v_1 = g^2$.`,
        R`Step $= \eta\,g/(|g| + \varepsilon) \approx \eta\cdot\operatorname{sign}(g)$ ✓: the first step has size about $\eta$ whether $g$ is $0.002$ or $2000$.`]],
      ['trap', R`Calling $v$ the gradient's variance. It is the raw second moment $\mathbb E[g^2]$, which equals variance plus squared mean. If the gradient is consistently large and steady, $v$ is large too, even with zero variance.`],
      ['ck', { k: 'num', q: R`Adam, step 1; the first gradient for a parameter is $g = -0.002$. The parameter changes by about $c\cdot\eta$. Enter $c$ (with its sign).`, a: 1, hint: R`Step $\approx -\eta\,\operatorname{sign}(g)$.`, sol: R`$\hat m/\sqrt{\hat v} = -0.002/0.002 = -1$, so $\Delta\theta = -\eta\cdot(-1) = +\eta$: $c = 1$.`, miss: [[-1, R`The update subtracts $\eta\hat m/\sqrt{\hat v}$; with a negative gradient the parameter increases.`], [0.002, R`That is plain SGD ($-\eta g = 0.002\eta$). Adam normalises by $\sqrt{\hat v}$.`]] }]
    ]},
    { id: 'l7', lv: 4, title: 'AdamW and weight averaging', goal: 'Distinguish decoupled weight decay from an L2 penalty, and use EMAs of the weights themselves.', b: [
      ['p', R`Two final uses of the same idea. First, <b>weight decay</b>: with plain SGD, adding $\tfrac\lambda2\|\theta\|^2$ to the loss is the same as shrinking weights by $\eta\lambda\theta$ each step. With Adam it is not, because the penalty's gradient gets divided by $\sqrt{\hat v}$ like everything else. <b>AdamW</b> applies the decay directly to the weights, outside the adaptive scaling. Second, an EMA of the <b>weights</b> themselves often gives a better final model than the last weights.`],
      ['an', R`Weight decay is a slow leak in every tyre. With AdamW every tyre leaks at the same rate. With L2-inside-Adam the leak is resized per tyre by how bumpy that tyre's road has been, which is not what you meant.`],
      ['rule', 'AdamW and weight EMA', R`AdamW: $\theta_t = \theta_{t-1} - \eta\left(\hat m_t/(\sqrt{\hat v_t} + \varepsilon) + \lambda\theta_{t-1}\right)$.<br>Weight EMA (Polyak averaging): $\bar\theta_t = \tau\bar\theta_{t-1} + (1 - \tau)\theta_t$ with $\tau$ like $0.999$. Used for diffusion models and self-supervised "teacher" networks; DQN's soft target update is the same formula.`],
      ['ex', 'Decay per step', R`AdamW with $\eta = 10^{-3}$, $\lambda = 0.1$, ignoring the gradient term. How much does a weight shrink per step and over 1000 steps?`, [
        R`Per step: multiply by $1 - \eta\lambda = 1 - 10^{-4}$.`,
        R`Over 1000 steps: $(1 - 10^{-4})^{1000} \approx e^{-0.1} \approx 0.905$.`,
        R`About a 9.5% shrink, the same for every weight regardless of its gradient history ✓.`]],
      ['trap', R`Setting Adam's <code>weight_decay</code> and assuming you got AdamW. In PyTorch, <code>torch.optim.Adam(weight_decay=...)</code> adds an L2 gradient term (coupled), while <code>torch.optim.AdamW</code> decouples it.`],
      ['ck', { k: 'choice', q: R`A weight sits in a direction with consistently huge gradients, so $\sqrt{\hat v}$ is large. Under Adam with an L2 penalty folded into the gradient, its effective decay is:`, o: [
        [R`Weaker than intended, because the penalty is divided by the large $\sqrt{\hat v}$.`, true, R`Right. AdamW avoids this by decaying outside the adaptive division.`],
        [R`Stronger than intended.`, false, R`Dividing by a large number shrinks the penalty's effect.`],
        [R`Exactly $\eta\lambda\theta$ per step.`, false, R`That is AdamW's behaviour, not coupled L2.`]],
        hint: R`What happens to every gradient term in Adam?`, sol: R`In Adam the L2 term $\lambda\theta$ joins the gradient and is divided by $\sqrt{\hat v} + \varepsilon$. Large $\hat v$ means less decay, so weights with big gradients are regularised less, the opposite of what you usually want.` }]
    ]}
  ],
  practice: [
    [1, R`EMA with $\beta = 0.8$ starting from the first observation, data $10, 0, 0$. Give $v_1, v_2, v_3$.`, R`$v_t = 0.8v_{t-1} + 0.2x_t$.`, R`$10$, $8$, $6.4$.`],
    [1, R`Effective window of $\beta = 0.95$.`, R`$1/(1 - \beta)$.`, R`$20$ steps.`],
    [2, R`Zero-initialised EMA, $\beta = 0.8$, constant input 10. Compute $v_1, v_2$ and their bias-corrected values.`, R`Divide by $1 - 0.8^t$.`, R`$v_1 = 2$, $\hat v_1 = 2/0.2 = 10$. $v_2 = 1.6 + 2 = 3.6$, $\hat v_2 = 3.6/0.36 = 10$.`],
    [2, R`What weight does the EMA with $\beta = 0.5$ give to the observation 3 steps back?`, R`$(1 - \beta)\beta^k$ with $k = 3$.`, R`$0.5\cdot0.125 = 0.0625$.`],
    [2, R`Show the EMA weights $(1 - \beta)\beta^k$ for $k = 0, \dots, t - 1$ sum to $1 - \beta^t$.`, R`Geometric series.`, R`$(1 - \beta)(1 + \beta + \dots + \beta^{t-1}) = (1 - \beta)\dfrac{1 - \beta^t}{1 - \beta} = 1 - \beta^t$.`],
    [3, R`Adam, step 1, $g = 4$, $\eta = 0.01$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\varepsilon = 0$. Compute $m_1, v_1, \hat m_1, \hat v_1$ and the update.`, R`Follow the formulas.`, R`$m_1 = 0.4$, $v_1 = 0.016$, $\hat m_1 = 4$, $\hat v_1 = 16$, update $= -0.01\cdot4/4 = -0.01$.`],
    [3, R`Why might Adam take dangerously large steps right after a long run of tiny gradients, when a big gradient suddenly arrives?`, R`Compare how fast $m$ and $v$ react ($\beta_1$ vs $\beta_2$).`, R`$v$ (with $\beta_2 = 0.999$) still remembers the tiny gradients, so $\sqrt{\hat v}$ is small, while $m$ (with $\beta_1 = 0.9$) reacts quickly to the big gradient. The ratio $\hat m/\sqrt{\hat v}$ spikes. Learning-rate warmup and gradient clipping are common guards.`],
    [3, R`With momentum $\beta$ and a constant gradient $g$, what does $m_t$ (the $(1 - \beta)$ form) converge to, and how fast?`, R`Fixed point of $m = \beta m + (1 - \beta)g$.`, R`$m \to g$. The gap $g - m_t = \beta^t(g - m_0)$ shrinks by $\beta$ each step.`],
    [4, R`Derive the bias-corrected $\hat m_t$ is an unbiased estimate of $\mathbb E[g]$ when the $g_t$ are i.i.d. with mean $\mu$.`, R`Take expectations of the unrolled sum.`, R`$\mathbb E[m_t] = (1 - \beta)\sum_{k=0}^{t-1}\beta^k\mu = (1 - \beta^t)\mu$, so $\mathbb E[\hat m_t] = \mu$.`],
    [4, R`Show that Adam's update is invariant to rescaling the loss by a constant $c > 0$ (ignoring $\varepsilon$), and explain one consequence.`, R`What happens to $m$ and $\sqrt v$ when every $g$ is multiplied by $c$?`, R`$m \to cm$, $v \to c^2v$, $\sqrt v \to c\sqrt v$, so $\hat m/\sqrt{\hat v}$ is unchanged. Consequence: the learning rate directly sets the step size in parameter units, independent of the loss scale. This is why Adam learning rates transfer across losses far better than SGD's, and why mixed-precision loss scaling does not change Adam's steps.`]
  ]
});
}
