{
COURSE.push({
  id: 'c5', num: '5', title: 'Maximum likelihood estimation', blurb: 'Pick the parameter that makes the data most probable: the recipe, the standard estimates, boundary cases, invariance, Fisher information, Newton steps and MAP.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The maximum likelihood estimate', goal: 'Define the MLE as the parameter value with the largest likelihood over the allowed set.', b: [
      ['p', R`The <b>maximum likelihood estimate</b> (MLE) is the parameter value that makes the observed data most probable. You search over all allowed values $\Theta$ (the parameter space) and take the one with the highest likelihood. Before data arrive, the resulting rule is an estimator; evaluated at your data, it is an estimate.`],
      ['an', R`Tuning a radio. You turn the dial (the parameter) until the station (the data) comes in loudest. The dial position at peak volume is the MLE.`],
      ['rule', 'A maximum must be attained in the model', R`$$\hat\theta \in \arg\max_{\theta\in\Theta} L(\theta;\mathbf x).$$ The argmax is a set: it may have one element, several, or none (if the supremum is not reached). Always check the declared $\Theta$, interior candidates, boundaries and limits.`],
      ['viz', 'lik', 'Slide p for 2 heads in 3 flips. Press "Go to the maximum".', { model: 'bern', data: { n: 3, k: 2 } }],
      ['ex', 'A crude grid search', R`Data H, H, T, so $L(p) = p^2(1-p)$. Try $p = 0.25, 0.5, 0.75$.`, [
        R`$L(0.25) = 0.0625\cdot0.75 \approx 0.047$.`,
        R`$L(0.5) = 0.125$; $L(0.75) = 0.5625\cdot0.25 \approx 0.141$.`,
        R`Best on this grid: 0.75. The true maximiser is $2/3$, between grid points: grids only approximate the MLE.`]],
      ['trap', R`Thinking the MLE is "the most probable parameter". It maximises the probability of the data, not the probability of $\theta$.`],
      ['ck', { k: 'num', q: R`Data with 3 successes in 5 trials, $L(p) = p^3(1-p)^2$. Which grid value among 0.2, 0.4, 0.6, 0.8 has the largest likelihood?`, a: 0.6,
        hint: R`Evaluate all four.`, sol: R`0.00512, 0.02304, 0.03456, 0.02048. Largest at $p = 0.6 = 3/5$.`,
        miss: [[0.8, R`$L(0.8) = 0.512\cdot0.04 = 0.0205$, smaller than $L(0.6) = 0.0346$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The recipe: score, curvature, boundaries', goal: 'Find an MLE by solving the score equation and confirming a global maximum.', b: [
      ['p', R`For smooth likelihoods, work with $\ell = \ln L$. Its derivative is called the <b>score</b>. At an interior peak the score is zero. But a zero score is not enough: you must also check the point is a maximum (curvature) and that nothing larger happens at the boundaries or in the limits.`],
      ['an', R`Climbing in fog. A flat spot under your feet could be a summit, a saddle or a dip, and the highest point might be at the edge of the map. Check all of them.`],
      ['rule', 'MLE recipe', R`1. Write $\ell(\theta)$ on the parameter space.<br>2. Solve the score equation $\ell'(\theta) = 0$ for interior candidates.<br>3. Check $\ell''(\theta) \lt 0$; if $\ell'' \lt 0$ everywhere ($\ell$ strictly concave) a critical point is the unique global maximum.<br>4. Compare with boundaries and limits.<br>A zero score is necessary for a differentiable interior optimum, not sufficient for a global one.`],
      ['ex', 'Bernoulli from scratch', R`$k$ successes in $n$ trials with $0 \lt k \lt n$.`, [
        R`$\ell(p) = k\ln p + (n-k)\ln(1-p)$ on $(0,1)$.`,
        R`Score: $\frac kp - \frac{n-k}{1-p} = 0 \Rightarrow k(1-p) = (n-k)p \Rightarrow \hat p = k/n$.`,
        R`$\ell''(p) = -\frac{k}{p^2} - \frac{n-k}{(1-p)^2} \lt 0$: strictly concave, so $k/n$ is the global maximum. At $p \to 0$ or $1$, $\ell \to -\infty$ ✓.`]],
      ['trap', R`Stopping at "score = 0". The function $\ell(\theta) = \theta^3$ has zero slope at 0, but 0 is not a maximum.`],
      ['ck', { k: 'num', q: R`7 successes in 20 Bernoulli trials. What is $\hat p$?`, a: 0.35,
        hint: R`$k/n$.`, sol: R`$7/20 = 0.35$.`,
        miss: [[0.65, R`That is the failure fraction $(n-k)/n$.`]] }],
      ['ck', { k: 'choice', q: R`You solve $\ell'(\theta) = 0$ and find one interior point. What else must you check?`, o: [
        [R`Nothing: a zero score always gives the maximum.`, false, R`It could be a minimum or a saddle, or the boundary could be higher.`],
        [R`That it is a maximum, and that boundaries or limits do not give a larger likelihood.`, true, R`Both checks are needed in general.`],
        [R`Only that the likelihood value is below 1.`, false, R`Likelihood values can exceed 1; that is irrelevant.`]],
        hint: R`Re-read step 3 and 4.`, sol: R`Confirm it is a maximum (curvature or concavity) and compare with the edges of the parameter space.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Successes divided by trials', goal: 'Compute the binomial MLE and handle all-failure and all-success data.', b: [
      ['p', R`For Bernoulli data the MLE is the success fraction. For counts out of $N$ trials each, it is total successes over total trials, $nN$. The edge cases matter: if you saw no successes, the best $p$ is 0, but only if 0 is in the parameter space.`],
      ['an', R`Free-throw percentage: baskets made divided by shots taken, adding up shots across all games, not dividing by the number of games.`],
      ['rule', 'Successes divided by trials', R`For $n \ge 1$ IID observations, known positive integer $N$, $p \in [0,1]$: $$\hat p_{\text{Bernoulli}} = \frac{\sum_i x_i}{n},\qquad \hat p_{\mathrm{Bin}(N,p)} = \frac{\sum_i x_i}{nN}.$$ All failures give $\hat p = 0$; all successes give $\hat p = 1$. If the endpoints are excluded ($p \in (0,1)$), those data sets have no attained MLE.`],
      ['ex', 'Four batches of 10', R`Data 3, 5, 2, 6 from $\mathrm{Bin}(10, p)$.`, [
        R`$T = 16$, $nN = 40$.`,
        R`$\hat p = 16/40 = 0.4$.`,
        R`Check against the score: $\frac{16}{p} = \frac{24}{1-p}$ gives $16 - 16p = 24p$, $p = 0.4$ ✓.`]],
      ['trap', R`Dividing by $n$ (the number of observations) when each observation is itself a count out of $N$.`],
      ['ck', { k: 'num', q: R`Data 2, 0, 1 from $\mathrm{Bin}(4, p)$. Find $\hat p$.`, a: 0.25,
        hint: R`$T/(nN)$.`, sol: R`$3/12 = 0.25$.`,
        miss: [[1, R`$3/3$ divides by $n$; there are $nN = 12$ trials.`]] }],
      ['ck', { k: 'choice', q: R`Ten Bernoulli trials, all failures, and the model allows only $0 \lt p \lt 1$. What is the MLE?`, o: [
        [R`$\hat p = 0$`, false, R`0 is not in the declared parameter space.`],
        [R`There is none: $L(p) = (1-p)^{10}$ keeps increasing as $p \to 0$ but never reaches its supremum.`, true, R`The argmax over the open interval is empty.`],
        [R`$\hat p = 1/10$`, false, R`$L(0.05) \gt L(0.1)$, so 0.1 is not the maximiser.`]],
        hint: R`Is the best value inside the allowed set?`, sol: R`$L$ is decreasing on $(0,1)$; the supremum is approached as $p \to 0$, which is excluded. With $[0,1]$ the MLE would be 0.` }]
    ]},
    { id: 'l4', lv: 2, title: 'The Poisson rate', goal: 'Derive and compute the Poisson MLE, including the all-zero case.', b: [
      ['p', R`For Poisson counts the MLE of the rate is the average count. It comes straight from the score of the Poisson log-likelihood, and only the total matters.`],
      ['an', R`Average arrivals per hour: total arrivals divided by hours watched.`],
      ['rule', 'Poisson MLE', R`$\ell(\lambda) = T\ln\lambda - n\lambda + \text{const}$, $T = \sum x_i$. Score $T/\lambda - n = 0$ gives $$\hat\lambda = T/n\quad(T \gt 0).$$ $\ell'' = -T/\lambda^2 \lt 0$, so this is the global maximum. All-zero data ($T = 0$): $\ell = -n\lambda$ is decreasing, so $\hat\lambda = 0$ if $\lambda = 0$ is included (the degenerate all-zero model), otherwise no attained MLE.`],
      ['viz', 'lik', 'Set the total to 0 and watch the peak slide into the boundary.', { model: 'pois', data: { n: 4, 'T = Σxᵢ': 6 }, log: true }],
      ['ex', 'Emails again', R`Counts 2, 0, 3, 1.`, [
        R`$T = 6$, $n = 4$.`,
        R`$\hat\lambda = 1.5$ emails per hour.`,
        R`Check: score at 1.5 is $6/1.5 - 4 = 0$ ✓.`]],
      ['trap', R`Leaving zero counts out of $n$. A quiet hour is still an hour of observation.`],
      ['ck', { k: 'num', q: R`Counts 4, 1, 0, 3, 2. Find $\hat\lambda$.`, a: 2,
        hint: R`$T/n$ with all 5 counts.`, sol: R`$10/5 = 2$.`,
        miss: [[2.5, R`The zero count is still an observation: divide by 5, not 4.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Exponential rate and Pareto shape', goal: 'Compute the exponential and Pareto MLEs and spot degenerate data.', b: [
      ['p', R`For the exponential rate, the MLE is $n$ divided by the total waiting time, the reciprocal of the average wait. For the Pareto shape it is $n$ divided by the sum of log values. Both come from the same pattern: $\ell = n\ln\theta - \theta\cdot(\text{summary}) + \text{const}$.`],
      ['an', R`Buses per minute. If you waited 40 minutes in total over 10 buses, your best guess for the rate is 10/40 = 0.25 buses per minute.`],
      ['rule', 'Rate and shape estimates', R`For IID data on the respective supports, $n \ge 1$: $$\hat\lambda_{\mathrm{Exp}} = \frac nT,\ T = \sum x_i \gt 0;\qquad \hat\theta_{\mathrm{Par}} = \frac nB,\ B = \sum\ln x_i \gt 0.$$ Derivation: $\frac{d}{d\theta}(n\ln\theta - \theta S) = n/\theta - S = 0$. If $T = 0$ (all-zero exponential data) or $B = 0$ (all-one Pareto data), the likelihood is unbounded on the positive parameter space: no MLE.`],
      ['viz', 'lik', 'Exponential: drag the total waiting time S down to 0 and watch the likelihood climb without limit.', { model: 'exp', data: { n: 4, 'S = Σxᵢ': 8 }, log: true, models: ['exp', 'pareto'] }],
      ['ex', 'Data 1, 2, 4 under both models', R`$n = 3$, $T = 7$, $B = \ln 8$.`, [
        R`Exponential: $\hat\lambda = 3/7 \approx 0.429$ (mean wait $7/3$).`,
        R`Pareto: $\hat\theta = 3/\ln 8 \approx 1.443$.`,
        R`Different models, different parameters, different summaries of the same numbers ✓.`]],
      ['trap', R`Reporting $\bar x$ as the exponential MLE. $\bar x$ estimates the <i>mean</i> $1/\lambda$; the rate estimate is its reciprocal.`],
      ['ck', { k: 'num', q: R`Exponential data 0.5, 1.5, 2, 4. Find $\hat\lambda$.`, a: 0.5,
        hint: R`$n/T$.`, sol: R`$4/8 = 0.5$.`,
        miss: [[2, R`2 is $\bar x$, which estimates $1/\lambda$. Take the reciprocal.`]] }],
      ['ck', { k: 'num', q: R`Pareto data $e$, $e$, $e^2$. Find $\hat\theta$.`, a: 0.75,
        hint: R`$B = 1 + 1 + 2$.`, sol: R`$3/4 = 0.75$.`,
        miss: [[4 / 3, R`That is $B/n$; the MLE is $n/B$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Geometric: two conventions', goal: 'Compute the geometric MLE for counts of trials and for counts of failures.', b: [
      ['p', R`The geometric distribution counts how long you wait for a first success, but books disagree on what to count: the number of <b>trials</b> including the success (values $1, 2, \dots$), or the number of <b>failures</b> before it (values $0, 1, \dots$). The MLE formula depends on the convention.`],
      ['an', R`Counting the floors of a building: some countries call the ground floor 0, others 1. Same building, labels shifted by one.`],
      ['rule', 'Geometric MLE', R`IID integer waiting counts, $n \ge 1$, $0 \lt p \le 1$: $$\hat p_{\text{trials}} = \frac{n}{\sum_i x_i}\ (x_i \ge 1),\qquad \hat p_{\text{failures}} = \frac{n}{n + \sum_i x_i}\ (x_i \ge 0).$$ Both say successes over total trials. If every first trial succeeds, $\hat p = 1$, an included boundary.`],
      ['viz', 'lik', 'Geometric with the trials convention: n successes in S total trials.', { model: 'geom', data: { n: 3, 'S = Σxᵢ': 8 }, log: true }],
      ['ex', 'Same waits, two labels', R`Trials until success: 3, 1, 4.`, [
        R`Trials convention: $\hat p = 3/8$.`,
        R`As failures the same waits are 2, 0, 3: $\hat p = 3/(3 + 5) = 3/8$ ✓.`,
        R`Either way, 3 successes in 8 trials.`]],
      ['trap', R`Applying the trials formula to failure counts. Data 0, 2, 1, 1 would give $4/4 = 1$, although failures occurred.`],
      ['ck', { k: 'num', q: R`Failures before success: 0, 2, 1, 1. Find $\hat p$.`, a: 0.5,
        hint: R`$n/(n + \sum x_i)$.`, sol: R`$4/(4 + 4) = 0.5$.`,
        miss: [[1, R`That uses the trials formula on failure counts.`]] }],
      ['ck', { k: 'num', q: R`Trials until success: 2, 5, 3, 2. Find $\hat p$.`, a: 1 / 3,
        hint: R`$n/\sum x_i$.`, sol: R`$4/12 = 1/3$.`,
        miss: [[0.25, R`That is $n/(n + \sum x_i)$, the failures convention.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Normal mean and variance', goal: 'Derive the normal MLEs and quantify the bias of the variance estimate.', b: [
      ['p', R`For normal data with both parameters unknown, the MLE of the mean is the sample mean, and the MLE of the variance divides the residual sum of squares by $n$, not $n-1$. So the MLE of the variance is biased low, the same effect as in Chapter 2.`],
      ['an', R`Measuring a dartboard's spread using the cluster's own centre. Choosing the centre from the darts makes the darts look a bit tighter than they really are.`],
      ['rule', 'Normal maximum likelihood', R`$$\hat\mu = \bar x,\quad R = \sum_i(x_i - \bar x)^2,\quad \hat v = R/n,\quad \hat\sigma = \sqrt{R/n}.$$ These exist when $R \gt 0$. If $R = 0$ (all values equal), the likelihood is unbounded as $v \to 0$. $E[\hat v] = \frac{n-1}{n}\sigma^2$: biased; $S^2 = R/(n-1)$ is unbiased for $n \gt 1$. With $v$ fixed, $\hat\mu = \bar x$ exists even for constant data.`],
      ['ex', 'Derive the variance MLE', R`Plug $\hat\mu = \bar x$ into $\ell(\mu, v)$.`, [
        R`$\ell(\bar x, v) = -\frac n2\ln(2\pi) - \frac n2\ln v - \frac{R}{2v}$.`,
        R`$\frac{\partial}{\partial v}$: $-\frac{n}{2v} + \frac{R}{2v^2} = 0 \Rightarrow v = R/n$.`,
        R`Data 2, 4, 9: $\bar x = 5$, $R = 9 + 1 + 16 = 26$, $\hat v = 26/3 \approx 8.67$ versus $s^2 = 13$.`]],
      ['trap', R`Calling $R/(n-1)$ "the MLE". It is the unbiased estimator; the MLE divides by $n$.`],
      ['ck', { k: 'num', q: R`Data 1, 3, 5, 7. Find $\hat v$ (the MLE).`, a: 5,
        hint: R`$\bar x = 4$, $R = 9 + 1 + 1 + 9$.`, sol: R`$R = 20$, $\hat v = 20/4 = 5$.`,
        miss: [[20 / 3, R`$20/3$ divides by $n-1$: that is $s^2$, not the MLE.`]] }],
      ['ck', { k: 'num', q: R`Same data. What is $\hat\sigma$? (3 decimals)`, a: Math.sqrt(5),
        hint: R`$\sqrt{\hat v}$.`, sol: R`$\sqrt5 \approx 2.236$.`,
        miss: [[Math.sqrt(20 / 3), R`Use the MLE $\hat v = 5$, not $s^2$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Invariance under reparametrisation', goal: 'Get the MLE of a function of a parameter by plugging in the MLE.', b: [
      ['p', R`If you would rather estimate the mean wait $1/\lambda$ than the rate, or the odds $p/(1-p)$ than $p$, you do not need a new optimisation. Renaming the parameter just relabels the points on the likelihood curve; the highest point stays the highest. So the MLE of $g(\theta)$ is $g(\hat\theta)$.`],
      ['an', R`The tallest building in a city is still the tallest whether you measure in metres or in feet.`],
      ['rule', 'Invariance', R`For a one-to-one $\eta = g(\theta)$ and an attained MLE $\hat\theta$: $$\hat\eta = g(\hat\theta).$$ Substitute the inverse map into the likelihood; no Jacobian is inserted (the likelihood is a function, not a density, in $\theta$). This does <b>not</b> make $g(\hat\theta)$ unbiased for nonlinear $g$.`],
      ['ex', 'Probability of a quiet hour', R`Poisson counts with $\hat\lambda = 1.5$. Estimate $P(X = 0) = e^{-\lambda}$.`, [
        R`$g(\lambda) = e^{-\lambda}$ is one-to-one on $\lambda \gt 0$.`,
        R`MLE: $e^{-1.5} \approx 0.223$.`,
        R`But $E[e^{-\hat\lambda}] \ne e^{-\lambda}$ in general (Jensen), so this estimate is biased, though consistent.`]],
      ['trap', R`Inserting a Jacobian factor when changing parameters, as you would for a density. The likelihood's maximiser just moves along with the relabelling.`],
      ['ck', { k: 'num', q: R`Bernoulli $\hat p = 0.2$. What is the MLE of the odds $p/(1-p)$?`, a: 0.25,
        hint: R`Plug in.`, sol: R`$0.2/0.8 = 0.25$.`,
        miss: [[4, R`That is $(1-p)/p$, the odds against.`]] }],
      ['ck', { k: 'num', q: R`Exponential data with $\hat\lambda = 0.5$. MLE of $P(X \gt 1) = e^{-\lambda}$? (4 decimals)`, a: Math.exp(-0.5),
        hint: R`$e^{-\hat\lambda}$.`, sol: R`$e^{-0.5} \approx 0.6065$.`,
        miss: [[0.5, R`0.5 is $\hat\lambda$. Plug it into $e^{-\lambda}$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Boundary and non-unique maximisers', goal: 'Find MLEs where the score never vanishes or where many values tie.', b: [
      ['p', R`Calculus is not always the right tool. For Uniform$(0,\theta)$ the likelihood is $\theta^{-n}$ for $\theta$ at least the largest observation and 0 below it: it is maximised at the jump, where the derivative does not exist. For the Laplace (double-exponential) location model, the log-likelihood is $-\sum|x_i - \mu|$, which is flat between the middle two observations when $n$ is even, so the maximiser is not unique.`],
      ['an', R`Choosing a box for your items: the smallest box that still fits the biggest item. Any smaller box is impossible; any bigger box is a worse fit.`],
      ['rule', 'Two classic cases', R`Uniform$(0,\theta)$: $L(\theta) = \theta^{-n}\,\mathbf 1[\theta \ge \max x_i]$, so $\hat\theta = \max_i x_i$ (biased low, $E = \frac{n}{n+1}\theta$).<br>Laplace location: $\ell(\mu) = -\frac1b\sum|x_i - \mu| + \text{const}$, maximised by any sample median; for even $n$, every $\mu$ between the two middle values.`],
      ['viz', 'lik', 'Uniform(0, θ): the likelihood is zero left of the largest observation and falls after it. The MLE is at the jump, where the slope is not zero.', { model: 'unif', data: { n: 5, 'max xᵢ': 2 } }],
      ['ex', 'Laplace with four points', R`Data 1, 2, 6, 9 under a Laplace location model.`, [
        R`$\sum|x_i - \mu|$ has slope $-4, -2, 0, 2, 4$ across the gaps between data points.`,
        R`Between 2 and 6 the slope is 0: the sum is constant ($= 12$) there.`,
        R`Every $\mu \in [2, 6]$ is an MLE ✓ the argmax is a whole interval.`]],
      ['trap', R`Setting the derivative of $\theta^{-n}$ to zero and finding "no solution, so no MLE". The maximum is at the edge of the support constraint.`],
      ['ck', { k: 'num', q: R`Uniform$(0,\theta)$ data 2.1, 0.7, 3.4. What is $\hat\theta$?`, a: 3.4,
        hint: R`Smallest $\theta$ allowed by the data.`, sol: R`$\max = 3.4$.`,
        miss: [[2 * (2.1 + 0.7 + 3.4) / 3, R`$2\bar x$ is the method-of-moments estimate, not the MLE.`]] }],
      ['ck', { k: 'choice', q: R`Laplace location model, data 3, 8. What is the set of MLEs?`, o: [
        [R`Only $\mu = 5.5$`, false, R`5.5 is one maximiser, but the objective is flat on the whole interval.`],
        [R`Every $\mu$ in $[3, 8]$`, true, R`$|3 - \mu| + |8 - \mu| = 5$ for all $\mu$ between them.`],
        [R`None`, false, R`The maximum value is attained.`]],
        hint: R`Compute $|3-\mu| + |8-\mu|$ for $\mu$ between 3 and 8.`, sol: R`The sum equals 5 on $[3, 8]$ and is larger outside, so all of $[3,8]$ maximises the likelihood.` }]
    ]},
    { id: 'l10', lv: 4, title: 'Fisher information and the SE of an MLE', goal: 'Compute Fisher information and use it for the approximate standard error of an MLE.', b: [
      ['p', R`How precise is an MLE? Look at how sharply the log-likelihood peaks. A sharp peak means nearby parameter values are much less plausible, so the estimate is precise. The expected sharpness per observation is the <b>Fisher information</b> $I(\theta)$. For large $n$ the MLE is approximately normal with variance $1/(nI(\theta))$, and no unbiased estimator can beat that variance.`],
      ['an', R`Finding the top of a hill by feel. On a steep, pointed hill you know exactly where the top is; on a broad, flat one you could be off by a lot.`],
      ['rule', 'Information, asymptotics and the Cramér–Rao bound', R`$$I(\theta) = E\!\left[-\frac{\partial^2}{\partial\theta^2}\ln p_\theta(X)\right],\qquad \hat\theta \approx N\!\left(\theta, \frac{1}{nI(\theta)}\right).$$ Observed information $J = -\ell''(\hat\theta)$ gives $\mathrm{SE}(\hat\theta) \approx 1/\sqrt J$. Cramér–Rao: an unbiased $T$ has $\mathrm{Var}(T) \ge 1/(nI(\theta))$ (under regularity conditions). Examples: Bernoulli $I = \frac{1}{p(1-p)}$; Poisson $I = \frac1\lambda$; exponential $I = \frac{1}{\lambda^2}$.`],
      ['viz', 'lik', 'The blue bar is the likelihood interval {log L ≥ max − 1.92}; orange is the Wald interval θ̂ ± 1.96/√J. Increase n with k/n fixed and watch both shrink. Try k = 1.', { model: 'bern', data: { n: 40, k: 12 }, log: true, ci: true, models: ['bern', 'pois', 'exp'] }],
      ['ex', 'Exponential rate', R`$n = 25$, $\hat\lambda = 0.5$.`, [
        R`$-\frac{\partial^2}{\partial\lambda^2}(\ln\lambda - \lambda x) = \frac{1}{\lambda^2}$, so $I(\lambda) = 1/\lambda^2$.`,
        R`$\mathrm{SE}(\hat\lambda) \approx \sqrt{\lambda^2/n} = \hat\lambda/\sqrt n$.`,
        R`$= 0.5/5 = 0.1$. Approximate 95% interval: $0.5 \pm 0.196$.`]],
      ['trap', R`Trusting $1/\sqrt{nI}$ at small $n$ or near a boundary. With 1 success in 40 trials the log-likelihood is lopsided, and the Wald interval can even dip below 0.`],
      ['ck', { k: 'num', q: R`Poisson, $n = 50$, $\hat\lambda = 2$. Approximate $\mathrm{SE}(\hat\lambda)$.`, a: 0.2,
        hint: R`$\sqrt{\lambda/n}$.`, sol: R`$\sqrt{2/50} = \sqrt{0.04} = 0.2$.`,
        miss: [[0.04, R`That is the variance; take the square root.`]] }],
      ['ck', { k: 'num', q: R`Bernoulli, $n = 100$, $\hat p = 0.3$. Approximate SE from the Fisher information. (4 decimals)`, a: Math.sqrt(0.21 / 100),
        hint: R`$1/\sqrt{nI} = \sqrt{p(1-p)/n}$.`, sol: R`$\sqrt{0.21/100} \approx 0.0458$, the same as the proportion SE from Chapter 3.`,
        miss: [[0.21 / 100, R`That is the variance $0.0021$; take the square root.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'When there is no formula: Newton steps', goal: 'Take Newton–Raphson steps on a log-likelihood and recognise when no MLE exists.', b: [
      ['p', R`Most real models (logistic regression, mixtures, neural networks) have no closed-form MLE. You climb the log-likelihood numerically. Newton–Raphson replaces $\ell$ by its local quadratic approximation and jumps to that parabola's peak. Near the optimum it converges very fast. Sometimes the likelihood has no maximum at all, and the iterates run off to infinity.`],
      ['an', R`Fitting a bowl to the ground under your feet and walking to the bottom of the bowl, then refitting. On a smooth hill you arrive in a few steps.`],
      ['rule', 'Newton–Raphson for an MLE', R`$$\theta_{k+1} = \theta_k - \frac{\ell'(\theta_k)}{\ell''(\theta_k)}.$$ In several dimensions: $\boldsymbol\theta_{k+1} = \boldsymbol\theta_k - H^{-1}\nabla\ell$; replacing $-H$ by the expected information gives Fisher scoring. Logistic regression with perfectly separable classes has no MLE: the log-likelihood keeps rising as the coefficients grow, so they diverge.`],
      ['ex', 'Poisson, starting far away', R`$T = 6$, $n = 4$: $\ell' = 6/\lambda - 4$, $\ell'' = -6/\lambda^2$. Start at $\lambda_0 = 1$.`, [
        R`$\lambda_1 = 1 - \frac{6 - 4}{-6} = 1 + \tfrac13 \approx 1.333$.`,
        R`$\lambda_2 = 1.333 - \frac{4.5 - 4}{-3.375} \approx 1.333 + 0.148 = 1.481$.`,
        R`$\lambda_3 \approx 1.4998$, closing in on $\hat\lambda = 1.5$; the error roughly squares each step ✓.`]],
      ['trap', R`Reporting huge logistic-regression coefficients as findings. Software stopping with enormous estimates and SEs is a symptom of separation (no finite MLE), fixed by regularisation (next lesson) or by rethinking the model.`],
      ['ck', { k: 'num', q: R`Same Poisson data ($T = 6$, $n = 4$). One Newton step from $\lambda_0 = 2$. What is $\lambda_1$?`, a: 4 / 3,
        hint: R`$\ell'(2) = -1$, $\ell''(2) = -1.5$.`, sol: R`$2 - \frac{-1}{-1.5} = 2 - \tfrac23 = \tfrac43 \approx 1.333$.`,
        miss: [[8 / 3, R`Sign slip: $\ell'/\ell'' = (-1)/(-1.5) = +2/3$, which you subtract.`]] }],
      ['ck', { k: 'choice', q: R`Logistic regression: every $x \lt 0$ has $y = 0$ and every $x \gt 0$ has $y = 1$. What happens to the MLE of the slope?`, o: [
        [R`It is a finite large number`, false, R`Any finite slope can be beaten by a larger one.`],
        [R`It does not exist: the likelihood increases toward 1 as the slope goes to infinity`, true, R`Perfect separation means no finite maximiser.`],
        [R`It is 0`, false, R`Slope 0 ignores the perfect pattern.`]],
        hint: R`Can predicted probabilities reach exactly 0 and 1 with a finite slope?`, sol: R`Larger slopes push every probability closer to the right label, so $L \to 1$ but never attains it: the argmax is empty.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Beyond the MLE: priors, MAP and regularisation', goal: 'Add a log-prior to the log-likelihood and compute a MAP estimate.', b: [
      ['p', R`The MLE uses only the data. If you have prior beliefs, or simply want to stop estimates from going to extremes with little data, add a log-prior to the log-likelihood and maximise the sum. That is the <b>MAP</b> (maximum a posteriori) estimate. In ML language, the log-prior is a regulariser: L2 weight decay is a Gaussian prior on the weights.`],
      ['an', R`A new restaurant with one five-star review. The MLE says "perfect"; common sense (a prior) pulls the rating toward typical restaurants until more reviews arrive.`],
      ['rule', 'MAP estimation', R`$$\hat\theta_{\text{MAP}} = \arg\max_\theta\big[\ell(\theta) + \ln\pi(\theta)\big].$$ Bernoulli with a Beta$(a,b)$ prior: $\hat p_{\text{MAP}} = \dfrac{k + a - 1}{n + a + b - 2}$; $a = b = 2$ adds one pseudo-success and one pseudo-failure (Laplace smoothing). Gaussian prior $N(0,\tau^2)$ on a weight $w$ adds $-w^2/(2\tau^2)$: an L2 penalty. Also, $\frac1n\ell(\theta)$ equals minus the cross-entropy from the empirical distribution to $p_\theta$, so the MLE minimises the KL divergence from the data to the model.`],
      ['ex', 'Zero clicks in ten', R`$k = 0$, $n = 10$.`, [
        R`MLE: $0/10 = 0$: "this ad is never clicked".`,
        R`MAP with Beta(2, 2): $(0 + 1)/(10 + 2) = 1/12 \approx 0.083$.`,
        R`As $n$ grows the pseudo-counts matter less and MAP approaches the MLE ✓.`]],
      ['trap', R`Treating the MAP as invariant under reparametrisation. Unlike the MLE, it changes when you change variables, because the prior density picks up a Jacobian.`],
      ['ck', { k: 'num', q: R`$k = 3$ successes in $n = 10$ with a Beta(2, 2) prior. Find $\hat p_{\text{MAP}}$.`, a: 1 / 3,
        hint: R`$(k+1)/(n+2)$.`, sol: R`$4/12 = 1/3 \approx 0.333$.`,
        miss: [[0.3, R`0.3 is the MLE; the prior adds one success and one failure.`]] }],
      ['ck', { k: 'choice', q: R`Training a linear model with squared error plus $\lambda\|\mathbf w\|^2$ corresponds to:`, o: [
        [R`MLE with Laplace noise`, false, R`Laplace noise gives absolute error, and there is no penalty term.`],
        [R`MAP with Gaussian noise and a Gaussian prior on $\mathbf w$`, true, R`Squared error is the Gaussian log-likelihood; $\|\mathbf w\|^2$ is a Gaussian log-prior.`],
        [R`MLE with a uniform prior`, false, R`A flat prior adds nothing; the penalty would vanish.`]],
        hint: R`Which log-density is quadratic?`, sol: R`$-\ln$ of a Gaussian is quadratic, both for the noise (squared error) and for the prior ($\|\mathbf w\|^2$).` }]
    ]}
  ],
  practice: [
    [1, R`Data: 4 successes in 10 trials. Evaluate $L(p) = p^4(1-p)^6$ at $p = 0.3, 0.4, 0.5$ and say which is largest.`, R`Compute each.`, R`$L(0.3) \approx 0.000953$, $L(0.4) \approx 0.001194$, $L(0.5) \approx 0.000977$. Largest at $0.4 = 4/10$.`],
    [2, R`Poisson counts 0, 0, 1, 3, 1. Find $\hat\lambda$. What if all five counts had been 0?`, R`$T/n$; for all zeros check whether 0 is allowed.`, R`$\hat\lambda = 5/5 = 1$. All zeros: $\ell = -5\lambda$ decreases, so $\hat\lambda = 0$ if the degenerate rate is allowed; on $\lambda \gt 0$ there is no MLE.`],
    [2, R`Exponential waits 2, 3, 5. Find $\hat\lambda$ and the MLE of the mean wait.`, R`$n/T$; invariance.`, R`$\hat\lambda = 3/10 = 0.3$; mean wait $1/0.3 = 10/3 = \bar x$.`],
    [2, R`Geometric trials data 2, 1, 3. Find $\hat p$, then convert the data to failures and recompute.`, R`Failures = trials − 1.`, R`$3/6 = 0.5$. Failures 1, 0, 2: $3/(3 + 3) = 0.5$ ✓.`],
    [2, R`Show by the score that the Bin$(N,p)$ MLE for counts $x_1,\dots,x_n$ is $T/(nN)$ when $0 \lt T \lt nN$.`, R`$\ell = T\ln p + (nN - T)\ln(1-p) + \text{const}$.`, R`$\ell' = \frac Tp - \frac{nN - T}{1-p} = 0 \Rightarrow T(1-p) = (nN - T)p \Rightarrow p = T/(nN)$. $\ell'' \lt 0$, so it is the global maximum.`],
    [3, R`Derive both normal MLEs from the partial derivatives of $\ell(\mu, v)$ and compute them for 3, 5, 10.`, R`Set $\partial_\mu\ell = 0$ first.`, R`$\partial_\mu\ell = \frac1v\sum(x_i - \mu) = 0 \Rightarrow \hat\mu = \bar x$. Then $\partial_v\ell = -\frac{n}{2v} + \frac{R}{2v^2} = 0 \Rightarrow \hat v = R/n$. Data: $\bar x = 6$, $R = 9 + 1 + 16 = 26$, $\hat v = 26/3 \approx 8.67$.`],
    [3, R`Uniform$(0,\theta)$ with $n = 4$ and $\max = 6$. Give the MLE and the unbiased estimate based on the max. Why does the MLE undershoot?`, R`$E[\max] = \frac{n}{n+1}\theta$.`, R`MLE $= 6$; unbiased $= \frac54\cdot 6 = 7.5$. The max of a sample can never exceed $\theta$, and almost surely is below it, so on average it falls short.`],
    [3, R`Exponential data with $\hat\lambda = 0.5$. Find the MLE of the median waiting time $\ln 2/\lambda$ and of $P(X \gt 3)$.`, R`Invariance.`, R`Median: $\ln 2/0.5 \approx 1.386$. $P(X \gt 3) = e^{-3\cdot 0.5} = e^{-1.5} \approx 0.223$.`],
    [4, R`Exponential with $n = 100$, $\hat\lambda = 0.8$. Give the Fisher-information SE and an approximate 95% Wald interval. Then use invariance to give an interval for the mean wait.`, R`$\mathrm{SE} \approx \hat\lambda/\sqrt n$.`, R`$\mathrm{SE} = 0.08$; $0.8 \pm 1.96\cdot0.08 = [0.643, 0.957]$. The map $\lambda \mapsto 1/\lambda$ is decreasing and one-to-one, so the mean wait lies in $[1/0.957, 1/0.643] \approx [1.045, 1.555]$ with the same coverage.`],
    [4, R`Prove that for the Laplace location model the MLE is a sample median.`, R`$-\ell \propto \sum|x_i - \mu|$; consider its slope.`, R`For $\mu$ not equal to any data value, $\frac{d}{d\mu}\sum|x_i - \mu| = \#\{x_i \lt \mu\} - \#\{x_i \gt \mu\}$. This is negative while fewer than half the points lie below $\mu$ and positive once more than half do, so the convex function is minimised where the counts balance: at a median (for even $n$, anywhere between the middle two values).`],
    [4, R`Gaussian mixture $\frac12N(\mu_1, v_1) + \frac12N(\mu_2, v_2)$. Show the likelihood is unbounded: set $\mu_1 = x_1$ and let $v_1 \to 0$.`, R`The density of the first component at $x_1$ is $1/\sqrt{2\pi v_1}$.`, R`The factor for $x_1$ is at least $\frac12(2\pi v_1)^{-1/2} \to \infty$, while every other factor stays at least $\frac12 f_2(x_i) \gt 0$ from the second component. So $L \to \infty$ and no global MLE exists. Practical fitting (EM) finds a sensible local maximum, often with a floor on the variances or a prior: another case where a maximum must be <i>attained in the model</i>.`],
    [4, R`Show that for a discrete model, maximising $\ell(\theta)$ is the same as minimising $\mathrm{KL}(\hat P\,\|\,P_\theta)$, where $\hat P$ is the empirical distribution of the data.`, R`$\frac1n\ell(\theta) = \sum_x \hat P(x)\ln p_\theta(x)$.`, R`$\mathrm{KL}(\hat P\|P_\theta) = \sum_x\hat P(x)\ln\hat P(x) - \sum_x\hat P(x)\ln p_\theta(x)$. The first term does not involve $\theta$; the second is $-\frac1n\ell(\theta)$. So minimising KL over $\theta$ is maximising $\ell$. This is why "minimise cross-entropy" and "maximum likelihood" are the same instruction in ML.`]
  ]
});
}
