{
COURSE.push({
  id: 'c4', num: '4', title: 'Building likelihoods', blurb: 'Products and their derivatives, then the likelihood: how plausible each parameter value makes the data you actually saw, for discrete and continuous models.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Product notation', goal: 'Read and evaluate a capital-pi product, including empty products and reindexing.', b: [
      ['p', R`Likelihoods multiply one factor per observation, so you need a compact way to write long products. The capital Greek letter pi, $\prod$, does for multiplication what $\sum$ does for addition.`],
      ['an', R`A conveyor belt of multipliers. Each item that passes ($i = a, a+1, \dots, b$) multiplies the running total by its own number.`],
      ['rule', 'Indexed multiplication', R`$$\prod_{i=a}^{b} u_i = u_a u_{a+1}\cdots u_b,\qquad \prod_{i\in\varnothing} u_i = 1.$$ Integer endpoints are inclusive. The dummy index can be renamed; when you shift it, change both bounds and the factor. An empty product is 1 (the multiplicative "nothing"), a zero factor makes the product 0, and a zero denominator makes it undefined. Constants pull out as powers: $\prod_{i=1}^n c\,x_i = c^n\prod_{i=1}^n x_i$.`],
      ['ex', 'Three small products', R`Evaluate $\prod_{i=1}^4 i$, $\prod_{i=0}^{2}(i+1)$ and $\prod_{i=2}^{5}\frac{i}{i-1}$.`, [
        R`$1\cdot2\cdot3\cdot4 = 24$.`,
        R`$(0+1)(1+1)(2+1) = 6$. Reindex with $j = i+1$: $\prod_{j=1}^{3} j = 6$ ✓ both bounds shifted.`,
        R`$\frac21\cdot\frac32\cdot\frac43\cdot\frac54$: everything cancels except $5/1 = 5$ (a telescoping product).`]],
      ['trap', R`Writing an empty product as 0. "Multiply by nothing" leaves a total unchanged, so it is 1, just as an empty sum is 0.`],
      ['ck', { k: 'num', q: R`Evaluate $\prod_{k=1}^{3} 2k$.`, a: 48,
        hint: R`Write out the factors.`, sol: R`$2\cdot4\cdot6 = 48$.`,
        miss: [[12, R`$2 + 4 + 6 = 12$ is the sum. Multiply.`]] }],
      ['ck', { k: 'num', q: R`Evaluate $\prod_{i=5}^{4} u_i$ for any numbers $u_i$.`, a: 1,
        hint: R`The lower bound is above the upper bound.`, sol: R`No indices satisfy $5 \le i \le 4$, so the product is empty and equals 1.`,
        miss: [[0, R`An empty product is 1, not 0.`]] }],
      ['ck', { k: 'num', q: R`Evaluate $\prod_{i=1}^{5} 3$.`, a: 243,
        hint: R`Five factors of 3.`, sol: R`$3^5 = 243$.`,
        miss: [[15, R`$5\cdot 3$ is the sum of five 3s.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Differentiating a product of many factors', goal: 'Differentiate a product one factor at a time, including at points where a factor is zero.', b: [
      ['p', R`The product rule for two factors, $(fg)' = f'g + fg'$, extends to any number: differentiate one factor at a time, keep the others as they are, and add up all the results. This works even where some factors are zero.`],
      ['an', R`Changing one ingredient at a time. The total change in a recipe is the sum of the effects of nudging each ingredient while the others stay put.`],
      ['rule', 'Product rule, n factors', R`For differentiable $f_1,\dots,f_n$: $$\Big(\prod_{i=1}^n f_i\Big)' = \sum_{k=1}^n f_k'\prod_{i\ne k} f_i.$$ This holds at zero factors. The shortcut $(\prod f_i)' = (\prod f_i)\sum_k f_k'/f_k$ divides by the factors and fails where any $f_k = 0$.`],
      ['ex', 'Three factors', R`Differentiate $P(x) = x(x+1)(x+2)$ at $x = 1$ and at $x = 0$.`, [
        R`At $x = 1$ the factors are 1, 2, 3, each with derivative 1.`,
        R`$P'(1) = 1\cdot2\cdot3 + 1\cdot1\cdot3 + 1\cdot1\cdot2 = 6 + 3 + 2 = 11$. Check: $P = x^3 + 3x^2 + 2x$, $P' = 3x^2 + 6x + 2 = 11$ ✓.`,
        R`At $x = 0$: $1\cdot1\cdot2 + 0 + 0 = 2$. The divided shortcut would need $1/x$, undefined at 0, though $P'(0) = 2$ exists.`]],
      ['trap', R`Using the logarithmic shortcut at a zero factor and concluding the derivative does not exist. The sum-of-products form is always valid.`],
      ['ck', { k: 'num', q: R`Differentiate $P(x) = x(x-1)(x-2)$ at $x = 1$.`, a: -1,
        hint: R`Factors at $x = 1$: 1, 0, −1.`, sol: R`$1\cdot0\cdot(-1) + 1\cdot1\cdot(-1) + 1\cdot0\cdot1 = -1$. Check: $3x^2 - 6x + 2 = -1$ ✓.`,
        miss: [[1, R`Watch the sign: the middle term is $1\cdot1\cdot(-1)$.`], [0, R`The product is 0 at $x=1$, but its derivative need not be.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'What a likelihood is', goal: 'Write the likelihood of observed data as a function of the parameter and evaluate it.', b: [
      ['p', R`A model says how likely each possible data set is, for each value of the parameter $\theta$. Once the data are in, flip the viewpoint: hold the data fixed and ask, for each $\theta$, how probable <i>these</i> data would have been. That function of $\theta$ is the <b>likelihood</b>. Values of $\theta$ with higher likelihood explain the data better.`],
      ['an', R`Detective work. The clues (data) are fixed. For each suspect (parameter value) you ask: if this were the culprit, how likely is it we would see exactly these clues?`],
      ['rule', 'Likelihood', R`$$L(\theta;\mathbf x) = P_\theta(\mathbf X = \mathbf x)\quad\text{(discrete)},$$ viewed as a function of $\theta$ over the declared parameter space, with $\mathbf x$ fixed. It is <b>not</b> a probability distribution over $\theta$: it need not sum or integrate to 1, and it is not a posterior.`],
      ['viz', 'lik', 'Three coin flips with two heads (n = 3, k = 2). Slide p and watch L(p) = p²(1 − p); the green line marks the best p.', { model: 'bern', data: { n: 3, k: 2 } }],
      ['ex', 'Three flips: H, H, T', R`Each flip is heads with probability $p$, independently.`, [
        R`$L(p) = p\cdot p\cdot(1-p) = p^2(1-p)$ for $0 \le p \le 1$.`,
        R`$L(0.5) = 0.125$, $L(2/3) = \tfrac49\cdot\tfrac13 = 4/27 \approx 0.148$: $p = 2/3$ explains HHT better.`,
        R`$\int_0^1 p^2(1-p)\,dp = \tfrac13 - \tfrac14 = \tfrac1{12} \ne 1$ ✓ not a density in $p$.`]],
      ['trap', R`Reading $L(0.7) = 0.147$ as "a 14.7% chance that $p = 0.7$". It is the probability of the <i>data</i> if $p$ were 0.7.`],
      ['ck', { k: 'num', q: R`For H, H, T, compute $L(0.6)$.`, a: 0.144,
        hint: R`$p^2(1-p)$.`, sol: R`$0.36\cdot 0.4 = 0.144$.`,
        miss: [[0.096, R`That is $p(1-p)^2$: two heads means $p$ appears twice.`]] }],
      ['ck', { k: 'choice', q: R`Which statement about $L(\theta; \mathbf x)$ is correct?`, o: [
        [R`It is the probability that $\theta$ is true.`, false, R`That would be a posterior, which needs a prior.`],
        [R`It is the probability of the observed data under $\theta$, viewed as a function of $\theta$.`, true, R`Exactly the definition.`],
        [R`It always integrates to 1 over $\theta$.`, false, R`HHT gives $\int L\,dp = 1/12$.`]],
        hint: R`What is fixed and what varies?`, sol: R`Data fixed, $\theta$ varies; it scores parameter values, it is not a distribution over them.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Variable base and exponent', goal: 'Differentiate u to the power v by taking logs first.', b: [
      ['p', R`Likelihoods are full of powers like $p^k$ and expressions where both base and exponent move. Taking logs turns powers into products and products into sums, which are easy to differentiate. Then multiply back by the original function.`],
      ['an', R`Translating a hard sentence into a language where the grammar is simpler, solving it there, and translating back.`],
      ['rule', 'A variable base and exponent', R`For differentiable $u \gt 0$ and $v$: $$y = u^v \;\Rightarrow\; \ln y = v\ln u \;\Rightarrow\; y' = u^v\left(v'\ln u + v\frac{u'}{u}\right).$$ For a nonzero real $f$ (possibly negative), $\frac{d}{dx}\ln|f| = f'/f$. Treat zeros of $f$ directly.`],
      ['ex', 'Differentiate x to the x', R`$y = x^x$ for $x \gt 0$.`, [
        R`$\ln y = x\ln x$.`,
        R`Differentiate: $y'/y = \ln x + 1$.`,
        R`$y' = x^x(\ln x + 1)$. At $x = 2$: $4(\ln2 + 1) \approx 6.773$.`]],
      ['trap', R`Treating $x^x$ as a power rule ($x\cdot x^{x-1}$) or as an exponential rule ($x^x\ln x$). Each misses half the answer, because both base and exponent vary.`],
      ['ck', { k: 'num', q: R`Find $\frac{d}{dx}x^x$ at $x = 1$.`, a: 1,
        hint: R`$x^x(\ln x + 1)$.`, sol: R`$1\cdot(0 + 1) = 1$.`,
        miss: [[0, R`That is only the $\ln x$ part; add the $+1$ from the base.`]] }],
      ['ck', { k: 'num', q: R`Differentiate $y = (x^2+1)^x$ at $x = 1$. (3 decimals)`, a: 2 * (Math.log(2) + 1),
        hint: R`$u = x^2 + 1$, $v = x$; at $x = 1$: $u = 2$, $u' = 2$, $v' = 1$.`, sol: R`$y' = 2\left(1\cdot\ln 2 + 1\cdot\frac22\right) = 2(\ln 2 + 1) \approx 3.386$.`,
        miss: [[2 * Math.log(2), R`You dropped the $v\,u'/u = 1$ term.`], [2, R`You dropped the $v'\ln u = \ln 2$ term.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'IID discrete likelihoods and counts within counts', goal: 'Multiply probability masses for independent observations, including binomial counts.', b: [
      ['p', R`For independent observations the joint probability is the product of the individual probabilities, so the likelihood is a product of one factor per observation. A common case is a set of counts, each out of $N$ trials: the factors collapse into total successes and total failures across all $nN$ trials.`],
      ['an', R`Several bags of $N$ marbles each. Whether you count the reds bag by bag or pour them all into one heap, the evidence about $p$ is the total number of reds out of the total number of marbles.`],
      ['rule', 'IID likelihood and binomial counts', R`$$L(\theta;\mathbf x) = \prod_{i=1}^n p_\theta(x_i).$$ For $X_i \sim \mathrm{Bin}(N, p)$ with known $N$ and integers $0 \le x_i \le N$, writing $T = \sum_i x_i$: $$L(p) = C\,p^{T}(1-p)^{nN-T},\qquad C = \prod_i\binom{N}{x_i}.$$ Use this form on $0 \lt p \lt 1$; at the endpoints evaluate the masses directly. There are $nN$ trials, not $n$.`],
      ['viz', 'lik', 'n observations of Bin(N, p). Change the total T and the number of trials: only T and nN matter for the shape.', { model: 'binom', data: { 'n obs': 3, 'N each': 5, 'T = Σxᵢ': 9 } }],
      ['ex', 'Three counts out of 5', R`Data 2, 4, 3 from $\mathrm{Bin}(5, p)$.`, [
        R`$T = 9$ successes in $nN = 15$ trials, so $15 - 9 = 6$ failures.`,
        R`$C = \binom52\binom54\binom53 = 10\cdot5\cdot10 = 500$.`,
        R`$L(p) = 500\,p^9(1-p)^6$. At $p = 0$: every factor $\binom{5}{x_i}0^{x_i}1^{5-x_i}$ with $x_i \gt 0$ is 0, so $L(0) = 0$, matching the formula ✓.`]],
      ['trap', R`Using $n - T$ for the failures. Each of the $n$ observations has $N$ trials, so failures number $nN - T$.`],
      ['ck', { k: 'num', q: R`Data 1, 0, 4, 2 from $\mathrm{Bin}(6, p)$. What is the exponent of $(1-p)$?`, a: 17,
        hint: R`$T = 7$; total trials $nN = 24$.`, sol: R`$24 - 7 = 17$.`,
        miss: [[-3, R`$n - T$ counts observations, not trials. There are $4\cdot 6 = 24$ trials.`]] }],
      ['ck', { k: 'num', q: R`Data 1, 2 from $\mathrm{Bin}(3, p)$. What is the constant $C$?`, a: 9,
        hint: R`$\binom31\binom32$.`, sol: R`$3\cdot 3 = 9$.`,
        miss: [[6, R`Multiply the binomial coefficients, do not add them.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Logs preserve likelihood order', goal: 'Switch to the log-likelihood, drop constants safely, and avoid underflow.', b: [
      ['p', R`Products of many small probabilities are unwieldy and quickly become too small for a computer to store. The logarithm is strictly increasing, so whichever $\theta$ has the larger likelihood also has the larger log-likelihood. Logs turn the product into a sum, which is easier to differentiate and numerically safe.`],
      ['an', R`Comparing heights by comparing shadows at the same time of day. Shadows are a different scale, but the taller person always has the longer shadow.`],
      ['rule', 'Log-likelihood', R`$$\ell(\theta) = \sum_i \ln p_\theta(x_i),\qquad L(\theta) = 0 \Rightarrow \ell(\theta) = -\infty.$$ The sum formula applies where every mass factor is positive. Terms not involving $\theta$ may be dropped when maximising; that shifts $\ell$ by a constant and leaves the ordering, and the argmax, unchanged.`],
      ['viz', 'lik', 'Switch between L and log L. The peak stays at the same p, and the log curve shows the slope (score) as a tangent line.', { model: 'bern', data: { n: 20, k: 14 }, log: true }],
      ['ex', 'A thousand fair flips', R`Probability of one specific sequence of 1000 fair flips.`, [
        R`$L = 0.5^{1000} \approx 9.3\times10^{-302}$, near the smallest normal double ($\approx 2\times10^{-308}$); by about 1075 flips it rounds to exactly 0.`,
        R`$\ell = 1000\ln 0.5 \approx -693.15$, an ordinary number.`,
        R`Always sum logs of individual factors rather than taking the log of a computed product ✓.`]],
      ['trap', R`Dropping a term that depends on the parameter. In the Poisson log-likelihood $-n\lambda$ looks like a "constant" but changes with $\lambda$; only terms free of $\lambda$, like $\sum\ln x_i!$, may go.`],
      ['ck', { k: 'num', q: R`For H, H, T at $p = 0.5$, find $\ell(0.5) = \ln L(0.5)$. (3 decimals)`, a: 3 * Math.log(0.5),
        hint: R`Three factors of 0.5.`, sol: R`$3\ln 0.5 \approx -2.079$.`,
        miss: [[3 * Math.log10(0.5), R`Use the natural log, not $\log_{10}$.`], [0.125, R`That is $L$; take its natural log.`]] }],
      ['ck', { k: 'choice', q: R`You drop the term $\ln C$ from a binomial log-likelihood before maximising. What happens?`, o: [
        [R`The maximiser is unchanged; $\ell$ shifts by a constant.`, true, R`$C$ does not involve $p$.`],
        [R`The maximiser moves.`, false, R`A constant shift moves every value equally.`],
        [R`The curve's shape changes.`, false, R`Only its height changes.`]],
        hint: R`Does $C$ depend on $p$?`, sol: R`$C = \prod\binom{N}{x_i}$ is free of $p$; dropping it shifts $\ell$ vertically only.` }]
    ]},
    { id: 'l7', lv: 2, title: 'Poisson log-likelihood', goal: 'Write and evaluate the Poisson log-likelihood for count data.', b: [
      ['p', R`Counts of events in a fixed window (emails per hour, typos per page) are often modelled as Poisson with rate $\lambda$: $P(X = x) = e^{-\lambda}\lambda^x/x!$. Taking logs and summing over $n$ counts gives a log-likelihood that depends on the data only through their total.`],
      ['an', R`A rain gauge. Whether the rain came in heavy bursts or steady drops across the days, what tells you about the average rate is the total water collected and how many days you watched.`],
      ['rule', 'Poisson log-likelihood', R`For $n$ IID nonnegative integer counts and $\lambda \gt 0$: $$\ell(\lambda) = \Big(\sum_i x_i\Big)\ln\lambda - n\lambda - \sum_i \ln(x_i!).$$ The factorial term is constant in $\lambda$; $-n\lambda$ is not. If $\lambda = 0$ is allowed, use the degenerate all-zero distribution directly: $L(0) = 1$ when every $x_i = 0$, else 0.`],
      ['viz', 'lik', 'Poisson counts: set n and the total T. The peak sits at T/n.', { model: 'pois', data: { n: 4, 'T = Σxᵢ': 6 }, log: true }],
      ['ex', 'Four hours of emails', R`Counts 2, 0, 3, 1: $n = 4$, $T = 6$.`, [
        R`$\sum\ln(x_i!) = \ln(2!\,0!\,3!\,1!) = \ln 12 \approx 2.485$.`,
        R`$\ell(\lambda) = 6\ln\lambda - 4\lambda - \ln 12$.`,
        R`$\ell(1.5) = 6(0.4055) - 6 - 2.485 \approx -6.052$.`]],
      ['trap', R`Forgetting that $0! = 1$, or treating $-n\lambda$ as a droppable constant.`],
      ['ck', { k: 'num', q: R`Same data. Find the full $\ell(1)$. (3 decimals)`, a: -4 - Math.log(12),
        hint: R`$6\ln 1 = 0$.`, sol: R`$0 - 4 - \ln 12 \approx -6.485$.`,
        miss: [[-4, R`That drops $-\ln 12$; the question asks for the full log-likelihood.`]] }],
      ['ck', { k: 'num', q: R`Same data. Compute $\ell(2) - \ell(1)$. (3 decimals)`, a: 6 * Math.log(2) - 4,
        hint: R`The constant cancels in a difference.`, sol: R`$6\ln 2 - 8 - (0 - 4) = 6\ln 2 - 4 \approx 0.159$. Positive, so $\lambda = 2$ explains the data slightly better than $\lambda = 1$.`,
        miss: [[6 * Math.log(2), R`Include $-n\lambda$: it changes from $-4$ to $-8$.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Continuous likelihoods are density values', goal: 'Build a likelihood from density values and know why it can exceed 1.', b: [
      ['p', R`For continuous data, the probability of any exact value is 0, so a product of probabilities would always be 0. Instead the likelihood multiplies <b>density</b> values. A density is probability per unit, so it can exceed 1 when the distribution is concentrated, and its numerical size depends on your units.`],
      ['an', R`Population density. A city can have 10,000 people per square kilometre even though no single square metre holds that many: density is a rate, not a count.`],
      ['rule', 'Continuous likelihood', R`For IID continuous data: $$L(\theta;\mathbf x) = \prod_i f_\theta(x_i),\qquad\text{although}\quad P_\theta(X_1 = x_1,\dots,X_n = x_n) = 0.$$ The joint density can be any positive number, including above 1. Compare parameter values on the same fixed observations in the same units, with the same choice of density version and support.`],
      ['ex', 'Exponential waiting times', R`Model $f_\lambda(x) = \lambda e^{-\lambda x}$ for $x \ge 0$. Data 0.5 and 1.5 (minutes), $\lambda = 2$.`, [
        R`$L(2) = 2e^{-1}\cdot 2e^{-3} = 4e^{-4} \approx 0.0733$.`,
        R`In seconds (30 and 90) the rate is $2/60$ per second and each density is divided by 60: $L$ is divided by $3600$.`,
        R`Every $\lambda$ gets the same factor, so ratios like $L(2)/L(1)$ and the best $\lambda$ are unchanged ✓.`]],
      ['trap', R`"A likelihood above 1 is impossible." For $N(0, 0.2^2)$ the density at 0 is about 1.99. Densities are not probabilities.`],
      ['ck', { k: 'num', q: R`What is the density of $N(0, 0.2^2)$ at $x = 0$? (3 decimals)`, a: 1 / (0.2 * Math.sqrt(2 * Math.PI)),
        hint: R`$\frac{1}{\sigma\sqrt{2\pi}}$.`, sol: R`$1/(0.2\cdot 2.5066) \approx 1.995$, greater than 1.`,
        miss: [[0.399, R`0.399 is the density of $N(0,1)$ at 0; divide by $\sigma = 0.2$.`]] }],
      ['ck', { k: 'num', q: R`Exponential model, data 0.5 and 1.5, $\lambda = 1$. Find $L(1)$. (4 decimals)`, a: Math.exp(-2),
        hint: R`$\lambda^2 e^{-\lambda(0.5 + 1.5)}$.`, sol: R`$e^{-2} \approx 0.1353$. So $\lambda = 1$ beats $\lambda = 2$ (0.0733) for these data.`,
        miss: [[Math.exp(-1), R`The exponent uses the sum of both observations, $2$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Sums versus products: exponential and Pareto', goal: 'Write the exponential and Pareto likelihoods and see which data summary each needs.', b: [
      ['p', R`Different models compress the data in different ways. The exponential likelihood depends on the data only through the <b>sum</b> $\sum x_i$; the Pareto likelihood depends on the <b>product</b> $\prod x_i$, equivalently on $\sum\ln x_i$. Each model also has its own support, and data outside it make the likelihood exactly 0.`],
      ['an', R`Two accountants. One only needs your total spending; the other only needs the product of your growth factors (how your money compounded). Same receipts, different summaries.`],
      ['rule', 'Two different data summaries', R`Exponential rate $\lambda \gt 0$, every $x_i \ge 0$; Pareto shape $\theta \gt 0$, every $x_i \ge 1$ (density $\theta x^{-\theta - 1}$): $$L_{\mathrm{Exp}}(\lambda) = \lambda^n e^{-\lambda\sum x_i},\qquad L_{\mathrm{Par}}(\theta) = \theta^n\Big(\prod x_i\Big)^{-\theta-1},$$ $$\ell_{\mathrm{Exp}} = n\ln\lambda - \lambda\sum x_i,\qquad \ell_{\mathrm{Par}} = n\ln\theta - (\theta+1)\sum\ln x_i.$$ Outside the supports the likelihood is 0. Note $\sum\ln x_i = \ln\prod x_i$, which is generally not $\ln\sum x_i$.`],
      ['ex', 'Data 1, 2, 4 under both models', R`$n = 3$, $\sum x_i = 7$, $\prod x_i = 8$, $\sum\ln x_i = \ln 8 \approx 2.079$.`, [
        R`$\ell_{\mathrm{Exp}}(\lambda) = 3\ln\lambda - 7\lambda$; at $\lambda = 1$: $-7$.`,
        R`$\ell_{\mathrm{Par}}(\theta) = 3\ln\theta - 2.079(\theta + 1)$.`,
        R`Rounded logs give an approximate $\ell$; keep $\ln 8$ exact if you can.`]],
      ['trap', R`Writing $\sum\ln x_i$ as $\ln\sum x_i$: $\ln 7 \approx 1.946 \ne \ln 8$.`],
      ['ck', { k: 'num', q: R`Data 1, 2, 4. Compute $\ell_{\mathrm{Par}}(1)$. (3 decimals)`, a: -2 * Math.log(8),
        hint: R`$3\ln 1 - 2\ln 8$.`, sol: R`$0 - 2(2.0794) \approx -4.159$.`,
        miss: [[-Math.log(8), R`The power is $\theta + 1 = 2$, not $\theta$.`], [-2 * Math.log(7), R`Use $\sum\ln x_i = \ln 8$, not $\ln\sum x_i = \ln 7$.`]] }],
      ['ck', { k: 'choice', q: R`A Pareto model (support $x \ge 1$) receives the data 1.5, 0.8, 3. What is the likelihood?`, o: [
        [R`0 for every $\theta$`, true, R`0.8 lies outside the support, so its density factor is 0.`],
        [R`Positive, but small`, false, R`A single factor of 0 makes the whole product 0.`],
        [R`Undefined`, false, R`It is defined and equals 0.`]],
        hint: R`Check each observation against the support.`, sol: R`$f_\theta(0.8) = 0$ for all $\theta$, so $L \equiv 0$: this model cannot have produced these data.` }]
    ]},
    { id: 'l10', lv: 3, title: 'The normal log-likelihood', goal: 'Write the two-parameter normal log-likelihood and its score in the mean.', b: [
      ['p', R`For normal data with mean $\mu$ and variance $v = \sigma^2$, the log-likelihood has three pieces: a pure constant, a scale term that depends on $v$, and a fit term that penalises squared distances from $\mu$. When $v$ is unknown, the scale term matters: it is what stops $v$ from running off to infinity.`],
      ['an', R`A tug of war. The fit term wants a large variance (to excuse every point's distance); the scale term $-\frac n2\ln v$ wants a small variance (to concentrate the density). The MLE is where they balance.`],
      ['rule', 'Normal fit and scale', R`For IID $N(\mu, v)$ with $v \gt 0$: $$\ell(\mu, v) = -\frac n2\ln(2\pi) - \frac n2\ln v - \frac{1}{2v}\sum_i(x_i - \mu)^2.$$ The term $-\frac n2\ln v$ is constant only if $v$ is fixed. Scores and Hessians are sums of individual log-density derivatives: $\partial\ell/\partial\mu = \frac1v\sum(x_i - \mu)$, $\partial^2\ell/\partial\mu^2 = -n/v$.`],
      ['ex', 'Data 1, 3, 5', R`Evaluate $\ell(3, 4)$.`, [
        R`$\sum(x_i - 3)^2 = 4 + 0 + 4 = 8$.`,
        R`$-\frac32\ln(2\pi) \approx -2.757$, $-\frac32\ln 4 \approx -2.079$, $-8/8 = -1$.`,
        R`$\ell(3, 4) \approx -5.836$.`]],
      ['trap', R`Dropping $-\frac n2\ln v$ when $v$ is a parameter. Without it, the "best" variance is infinite.`],
      ['ck', { k: 'num', q: R`Data 1, 3, 5 with $v = 4$. Find the fit term $-\frac{1}{2v}\sum(x_i - \mu)^2$ at $\mu = 2$.`, a: -1.375,
        hint: R`$\sum(x_i - 2)^2 = 1 + 1 + 9$.`, sol: R`$-11/8 = -1.375$.`,
        miss: [[-2.75, R`The denominator is $2v = 8$, not $v = 4$.`]] }],
      ['ck', { k: 'num', q: R`Same data, $v = 4$. Find the score $\partial\ell/\partial\mu$ at $\mu = 2$.`, a: 0.75,
        hint: R`$\frac1v\sum(x_i - \mu)$.`, sol: R`$(-1 + 1 + 3)/4 = 0.75$. Positive, so increasing $\mu$ raises $\ell$; it peaks at $\mu = \bar x = 3$.`,
        miss: [[3, R`Divide the sum $3$ by $v = 4$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Sufficient statistics', goal: 'Identify the data summary a likelihood depends on, using the factorisation idea.', b: [
      ['p', R`Notice a pattern: the Bernoulli likelihood needed only the number of successes, Poisson and exponential only $\sum x_i$, Pareto only $\sum\ln x_i$. A statistic that carries all the information the data hold about $\theta$ is called <b>sufficient</b>. Two data sets with the same sufficient statistic give likelihoods of the same shape.`],
      ['an', R`A bank statement's closing balance. For "how much money do I have", you can throw away the individual transactions once you know the balance.`],
      ['rule', 'Factorisation theorem', R`$T(\mathbf x)$ is sufficient for $\theta$ if and only if $$L(\theta;\mathbf x) = g\big(T(\mathbf x), \theta\big)\,h(\mathbf x)$$ for some functions $g, h$, with $h$ free of $\theta$. Examples: Bernoulli $\sum x_i$; Poisson $\sum x_i$; exponential $\sum x_i$; Pareto $\sum\ln x_i$; normal $(\sum x_i, \sum x_i^2)$; Uniform$(0,\theta)$: $\max_i x_i$.`],
      ['ex', 'Uniform on (0, θ)', R`Density $1/\theta$ on $[0,\theta]$.`, [
        R`$L(\theta) = \prod_i \frac1\theta\,\mathbf 1[x_i \le \theta] = \theta^{-n}\,\mathbf 1[\max_i x_i \le \theta]$ (all $x_i \ge 0$).`,
        R`This is $g(\max x_i, \theta)$ with $h = 1$.`,
        R`So the maximum is sufficient: once you know the largest value, the others say nothing more about $\theta$ ✓.`]],
      ['trap', R`Thinking sufficiency means "a good estimate". $\sum x_i$ is sufficient for the Poisson rate, but you still divide by $n$ to estimate it; sufficiency is about not losing information.`],
      ['ck', { k: 'choice', q: R`Which statistic is sufficient for $\theta$ in Uniform$(0, \theta)$?`, o: [
        [R`$\bar X$`, false, R`The likelihood depends on the data only through whether every $x_i \le \theta$, i.e. through the max.`],
        [R`$\max_i X_i$`, true, R`From the factorisation $\theta^{-n}\mathbf 1[\max \le \theta]$.`],
        [R`$\sum X_i^2$`, false, R`Does not appear in the likelihood.`]],
        hint: R`Write the likelihood with an indicator.`, sol: R`$L(\theta) = \theta^{-n}\mathbf 1[\max x_i \le \theta]$, a function of the max alone.` }],
      ['ck', { k: 'choice', q: R`Two Bernoulli data sets: 1,1,0,0,1 and 0,1,1,1,0. Their likelihood functions are:`, o: [
        [R`identical`, true, R`Both have 3 successes in 5 trials: $p^3(1-p)^2$.`],
        [R`different, because the order differs`, false, R`For IID data the order does not enter the product.`],
        [R`proportional but not identical`, false, R`They are exactly equal.`]],
        hint: R`Count successes.`, sol: R`Both give $p^3(1-p)^2$.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Training loss is a negative log-likelihood', goal: 'Recognise cross-entropy and squared error as negative log-likelihoods, and compute stably.', b: [
      ['p', R`Most machine-learning losses are negative log-likelihoods in disguise. A classifier outputs probabilities; the cross-entropy loss is minus the log of the probability it gave to the true label, summed over examples. A regression with squared error is maximum likelihood under Gaussian noise. Training is likelihood maximisation.`],
      ['an', R`A weather forecaster scored by surprise. If she said 90% sun and it was sunny, little surprise ($-\ln 0.9$). If she said 10% and it rained, big surprise. Total surprise is the negative log-likelihood.`],
      ['rule', 'Losses as negative log-likelihoods', R`Binary labels $y_i$ with predicted probabilities $q_i$: $$-\ell = -\sum_i\big[y_i\ln q_i + (1-y_i)\ln(1-q_i)\big]\quad(\text{cross-entropy}).$$ Gaussian noise with fixed variance $v$: $-\ell = \frac n2\ln(2\pi v) + \frac{1}{2v}\sum_i(y_i - \hat y_i)^2$, so minimising squared error maximises likelihood. Stable softmax: $\ln\sum_k e^{z_k} = m + \ln\sum_k e^{z_k - m}$ with $m = \max_k z_k$.`],
      ['ex', 'Log-sum-exp', R`Compute $\ln(e^{1000} + e^{1000})$.`, [
        R`$e^{1000}$ overflows a double, so the direct formula fails.`,
        R`Factor out $m = 1000$: $1000 + \ln(e^0 + e^0) = 1000 + \ln 2$.`,
        R`$\approx 1000.693$ ✓ exact and safe.`]],
      ['trap', R`Computing probabilities first and then logging them. Libraries take raw scores (logits) and combine log and softmax in one stable step for exactly this reason.`],
      ['ck', { k: 'num', q: R`Two examples: label 1 with predicted $q = 0.9$; label 0 with predicted $q = 0.3$. Total cross-entropy? (3 decimals)`, a: -Math.log(0.9) - Math.log(0.7),
        hint: R`For a label-0 example the probability of the truth is $1 - q$.`, sol: R`$-\ln 0.9 - \ln 0.7 \approx 0.105 + 0.357 = 0.462$.`,
        miss: [[-Math.log(0.9) - Math.log(0.3), R`For label 0 use $1 - q = 0.7$, the probability given to the true class.`]] }],
      ['ck', { k: 'num', q: R`Compute $\ln(e^{1000} + e^{1000} + e^{1000})$. (3 decimals)`, a: 1000 + Math.log(3),
        hint: R`Factor out $e^{1000}$.`, sol: R`$1000 + \ln 3 \approx 1001.099$.`,
        miss: [[1000, R`Factoring out $e^{1000}$ leaves $\ln 3$, not 0.`], [3000, R`The log of a sum is not the sum of the exponents.`]] }]
    ]}
  ],
  practice: [
    [1, R`Evaluate $\prod_{i=1}^{4}\left(1 + \frac1i\right)$.`, R`Write each factor as $\frac{i+1}{i}$.`, R`$\frac21\cdot\frac32\cdot\frac43\cdot\frac54 = 5$ (telescoping).`],
    [1, R`Bernoulli data 1, 1, 0, 1, 0. Write $L(p)$ and evaluate $L(0.6)$.`, R`Three successes, two failures.`, R`$L(p) = p^3(1-p)^2$; $L(0.6) = 0.216\cdot0.16 = 0.03456$.`],
    [2, R`Use the $n$-factor product rule to find the derivative of $p^3(1-p)^2$, then the $p$ where it is zero in $(0,1)$.`, R`Treat it as five factors, or as two factors $p^3$ and $(1-p)^2$.`, R`$3p^2(1-p)^2 - 2p^3(1-p) = p^2(1-p)\big[3(1-p) - 2p\big] = p^2(1-p)(3 - 5p)$. Zero in $(0,1)$ at $p = 3/5$: the successes-over-trials answer you will meet in Chapter 5.`],
    [2, R`Poisson counts 3, 1, 4. Write $\ell(\lambda)$ in full.`, R`$T = 8$, $n = 3$.`, R`$\ell(\lambda) = 8\ln\lambda - 3\lambda - \ln(3!\,1!\,4!) = 8\ln\lambda - 3\lambda - \ln 144$.`],
    [2, R`Show that $L(p) = p^k(1-p)^{n-k}$ does not integrate to 1 over $[0,1]$. Use $\int_0^1 p^a(1-p)^b\,dp = \frac{a!\,b!}{(a+b+1)!}$.`, R`Try $n = 3$, $k = 2$.`, R`$\int = \frac{k!(n-k)!}{(n+1)!}$; for $n=3,k=2$: $\frac{2\cdot1}{24} = \frac1{12}$. In general it is $\frac{1}{(n+1)\binom nk}$, so the likelihood is not a density in $p$.`],
    [3, R`Data 2, 3. Write $\ell_{\mathrm{Exp}}(\lambda)$ and $\ell_{\mathrm{Par}}(\theta)$. Which data summary does each use?`, R`$\sum x_i = 5$, $\sum\ln x_i = \ln 6$.`, R`$\ell_{\mathrm{Exp}} = 2\ln\lambda - 5\lambda$ (uses the sum). $\ell_{\mathrm{Par}} = 2\ln\theta - (\theta+1)\ln 6$ (uses the product, through its log).`],
    [3, R`2000 Bernoulli trials with 600 successes. Compute $\ell(0.3)$ and explain why you should not compute $L(0.3)$ directly.`, R`$600\ln0.3 + 1400\ln0.7$.`, R`$\ell \approx 600(-1.204) + 1400(-0.3567) \approx -1221.7$. $L = e^{-1221.7}$ is far below the smallest positive double ($\approx e^{-745}$), so it underflows to 0 and every $p$ would look equally (im)plausible.`],
    [3, R`For normal data with known $v$, find $\partial^2\ell/\partial\mu^2$ and explain what its size means.`, R`Differentiate the score $\frac1v\sum(x_i - \mu)$.`, R`$-n/v$. A more negative curvature means a sharper peak: more data or less noise pin $\mu$ down more tightly. In Chapter 5 its negative becomes the Fisher information, and $1/(n/v) = v/n$ is exactly $\mathrm{Var}(\bar X)$.`],
    [4, R`Prove that $T = \sum X_i$ is sufficient for the Poisson rate by showing that the conditional distribution of the data given $T = t$ does not involve $\lambda$.`, R`$T \sim \mathrm{Poisson}(n\lambda)$.`, R`$P(\mathbf X = \mathbf x \mid T = t) = \frac{\prod e^{-\lambda}\lambda^{x_i}/x_i!}{e^{-n\lambda}(n\lambda)^t/t!} = \frac{t!}{\prod x_i!}\left(\frac1n\right)^t$, a multinomial law with equal cell probabilities and no $\lambda$. Once you know the total, how it splits across observations carries no information about the rate.`],
    [4, R`Softmax classifier: logits $z_k$, probabilities $q_k = e^{z_k}/\sum_j e^{z_j}$, true class $c$. Show the loss $-\ln q_c = -z_c + \ln\sum_j e^{z_j}$ has gradient $\partial/\partial z_k = q_k - \mathbf 1[k = c]$.`, R`Differentiate log-sum-exp.`, R`$\frac{\partial}{\partial z_k}\ln\sum_j e^{z_j} = \frac{e^{z_k}}{\sum_j e^{z_j}} = q_k$, and $\frac{\partial(-z_c)}{\partial z_k} = -\mathbf 1[k=c]$. So the gradient is "predicted minus one-hot": a tiny, numerically clean formula, one reason cross-entropy pairs so well with softmax.`],
    [4, R`Show that if the noise is Laplace, $f(\varepsilon) = \frac{1}{2b}e^{-|\varepsilon|/b}$, maximum likelihood for a regression means minimising absolute error, and with Gaussian noise of known but different variances $v_i$ it means weighted least squares.`, R`Write $-\ell$ and drop constants.`, R`Laplace: $-\ell = n\ln(2b) + \frac1b\sum|y_i - \hat y_i|$, so minimise $\sum|y_i - \hat y_i|$ (robust, median-like). Gaussian with $v_i$: $-\ell = \text{const} + \sum\frac{(y_i - \hat y_i)^2}{2v_i}$, weighted least squares with weights $1/v_i$. The choice of loss is a choice of noise model.`]
  ]
});
}
