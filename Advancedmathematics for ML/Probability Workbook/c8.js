{
COURSE.push({
  id: 'c8', num: '8', title: 'Frontier: limit theorems and probability in ML', blurb: 'Beyond the notes: joint laws, correlation, the law of large numbers, Monte Carlo, the central limit theorem, moment generating functions, maximum likelihood, conjugate priors, entropy and KL, sampling tricks and concentration bounds.',
  lessons: [
    { id: 'l1', lv: 2, title: 'Joint distributions and independence', goal: 'Read marginals from a joint table and test two random variables for independence.', b: [
      ['p', R`Two random variables measured on the same experiment have a <b>joint</b> law $p(x,y) = P(X=x, Y=y)$. Summing a row or column gives a <b>marginal</b> law. $X$ and $Y$ are <b>independent</b> when every joint probability is the product of its marginals.`],
      ['an', R`A spreadsheet of counts by age group (rows) and product bought (columns). Row totals describe age alone, column totals describe product alone. Independence means each cell is what the totals alone would predict.`],
      ['rule', 'Joint, marginal, independent', R`$$p_X(x) = \sum_y p(x,y),\qquad p_Y(y) = \sum_x p(x,y).$$ $X\perp Y\iff p(x,y) = p_X(x)\,p_Y(y)$ for <b>all</b> $x, y$. For densities: $f(x,y) = f_X(x)f_Y(y)$. Independence implies $\mathbb E[XY] = \mathbb E[X]\mathbb E[Y]$.`],
      ['ex', 'A two-by-two table', R`$p(0,0) = 0.3$, $p(0,1) = 0.2$, $p(1,0) = 0.3$, $p(1,1) = 0.2$.`, [
        R`Marginals: $p_X(0) = 0.5$, $p_X(1) = 0.5$; $p_Y(0) = 0.6$, $p_Y(1) = 0.4$.`,
        R`Products: $0.5\times0.6 = 0.3$, $0.5\times0.4 = 0.2$, matching every cell.`,
        R`Independent ✓.`]],
      ['trap', R`Checking a single cell. A table can match the product rule in one cell and fail in another; independence needs every cell.`],
      ['ck', { k: 'num', q: R`Joint table: $p(0,0) = 0.1$, $p(0,1) = 0.3$, $p(1,0) = 0.4$, $p(1,1) = 0.2$. Find $P(Y = 1)$.`, a: 0.5,
        hint: R`Add the column $y=1$.`,
        sol: R`$0.3 + 0.2 = 0.5$.`,
        miss: [[0.2, R`$0.2$ is one cell; the marginal adds over $x$.`]] }],
      ['ck', { k: 'choice', q: R`Are $X$ and $Y$ in that table independent?`, o: [
        [R`No`, true, R`Right: $p_X(0) = 0.4$, $p_Y(0) = 0.5$, product $0.2\ne p(0,0) = 0.1$.`],
        [R`Yes`, false, R`Check $p(0,0)$ against $p_X(0)p_Y(0)$.`],
        [R`Cannot tell from a table`, false, R`A full joint table is exactly what decides independence.`]],
        hint: R`Compare $p(0,0)$ with the product of its marginals.`,
        sol: R`$0.4\times0.5 = 0.2\ne0.1$: dependent.` }]
    ]},
    { id: 'l2', lv: 2, title: 'Correlation, and why zero is not independence', goal: 'Compute a correlation and recognise dependent variables with zero correlation.', b: [
      ['p', R`<b>Correlation</b> $\rho$ rescales covariance into $[-1,1]$: it measures how well a straight line relates $X$ and $Y$. Independence forces $\rho = 0$, but $\rho = 0$ does not force independence: a perfect curved relationship can have zero correlation.`],
      ['an', R`A smile-shaped scatter plot. As $x$ moves away from 0 in either direction, $y$ rises. A straight line through it is flat, so correlation is zero, yet $y$ is completely determined by $x$.`],
      ['rule', 'Correlation', R`$$\rho(X,Y) = \frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}\in[-1,1].$$ $|\rho| = 1$ exactly when $Y = aX + b$ with probability 1. Independent $\Rightarrow\rho = 0$; the converse fails.`],
      ['ex', 'X and its square', R`$X$ is uniform on $\{-1,0,1\}$ and $Y = X^2$.`, [
        R`$\mathbb E[X] = 0$, $\mathbb E[XY] = \mathbb E[X^3] = 0$.`,
        R`$\text{Cov} = 0 - 0\cdot\mathbb E[Y] = 0$, so $\rho = 0$.`,
        R`But $P(Y = 0\mid X = 0) = 1\ne P(Y=0) = \frac13$: dependent ✓.`]],
      ['trap', R`Declaring features "independent" because their correlation matrix is near the identity. Correlation only sees linear structure; neural networks thrive on the non-linear rest.`],
      ['ck', { k: 'num', q: R`$\text{Cov}(X,Y) = 6$, $\text{SD}(X) = 3$, $\text{SD}(Y) = 4$. Find $\rho$.`, a: 0.5,
        hint: R`Divide by both SDs.`,
        sol: R`$6/12 = 0.5$.`,
        miss: [[6 / 25, R`Divide by the SDs, not the variances' sum.`], [6 / 144, R`Divide by $\sigma_X\sigma_Y = 12$, not by the variances' product.`]] }]
    ]},
    { id: 'l3', lv: 3, title: 'The sample mean and its standard error', goal: 'Compute the mean and spread of an average of independent draws.', b: [
      ['p', R`Average $n$ independent draws with mean $\mu$ and variance $\sigma^2$. Linearity gives mean $\mu$; independence makes variances add, so the variance of the average is $\sigma^2/n$. Its SD, $\sigma/\sqrt n$, is the <b>standard error</b>: it shrinks only like $1/\sqrt n$.`],
      ['an', R`Asking more people to guess the weight of an ox. Individual guesses are wild, but their average gets steadier, though four times as many people only halve the wobble.`],
      ['rule', 'Sample mean', R`$$\bar X_n = \frac1n\sum_{i=1}^nX_i,\qquad\mathbb E[\bar X_n] = \mu,\qquad\text{Var}(\bar X_n) = \frac{\sigma^2}{n},\qquad\text{SE} = \frac{\sigma}{\sqrt n}.$$ The variance formula needs uncorrelated draws.`],
      ['ex', 'Halving the error', R`$\sigma = 10$. Compare $n = 25$ and $n = 100$.`, [
        R`$n=25$: SE $= 10/5 = 2$.`,
        R`$n=100$: SE $= 10/10 = 1$.`,
        R`Four times the data, half the error ✓.`]],
      ['trap', R`Using $\sigma/\sqrt n$ for correlated data such as consecutive MCMC samples or time series. Positive correlation makes the true error larger; use an effective sample size.`],
      ['ck', { k: 'num', q: R`$\sigma = 4$. What is the smallest $n$ giving a standard error of at most 0.5?`, a: 64,
        hint: R`$4/\sqrt n\le0.5$.`,
        sol: R`$\sqrt n\ge8$, so $n\ge64$.`,
        miss: [[8, R`$8 = \sqrt n$; square it.`], [32, R`Error scales with $1/\sqrt n$, not $1/n$.`]] }]
    ]},
    { id: 'l4', lv: 3, title: 'The law of large numbers and Monte Carlo', goal: 'Explain why averages converge and estimate an expectation by simulation.', b: [
      ['p', R`The <b>law of large numbers</b> (LLN) says the sample mean converges to $\mu$. Chebyshev's inequality proves a version in one line. It justifies <b>Monte Carlo</b>: to estimate any expectation $\mathbb E[g(X)]$, simulate many $X$'s and average $g$. The error falls like $\sigma/\sqrt n$, whatever the dimension.`],
      ['an', R`A casino does not know whether the next spin wins or loses, but over millions of spins its average profit per spin is as predictable as a salary.`],
      ['rule', 'Weak law of large numbers', R`If $X_1, X_2,\dots$ are i.i.d. (independent, identically distributed) with finite variance, then for every $\varepsilon\gt0$ $$P(|\bar X_n - \mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}\ \to\ 0.$$ (The strong law needs only a finite mean.) Monte Carlo: $\mathbb E[g(X)]\approx\frac1n\sum g(X_i)$, with standard error $\text{SD}(g(X))/\sqrt n$.`],
      ['viz', 'clt', 'Running average of 2000 draws. Press New run a few times: with a finite mean every run settles at μ. Try Cauchy: no mean exists, and the average never settles.', { mode: 'lln', base: 'exp' }],
      ['ex', 'Estimating π', R`Draw $(U_1,U_2)$ uniform in the unit square; let $g = 1$ if $U_1^2 + U_2^2\le1$.`, [
        R`$\mathbb E[g] = \pi/4$ (quarter-disc area).`,
        R`So $\pi\approx4\times$(fraction of points inside).`,
        R`SD of $g$ is $\sqrt{p(1-p)}\approx0.41$ with $p=\pi/4$; with $n = 10^4$, SE of the $\pi$ estimate $\approx4\times0.41/100\approx0.016$ ✓.`]],
      ['trap', R`Expecting Monte Carlo to give one more correct digit per 10× samples. It takes 100× samples per digit, since error $\propto1/\sqrt n$.`],
      ['ck', { k: 'num', q: R`A Monte Carlo estimate has standard error 0.03 with 1,000 samples. How many samples give standard error 0.01?`, a: 9000,
        hint: R`Error $\propto1/\sqrt n$.`,
        sol: R`Error falls by 3, so $n$ grows by $9$: $9{,}000$.`,
        miss: [[3000, R`Error scales with $1/\sqrt n$; a factor 3 needs $3^2 = 9$ times the samples.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'The central limit theorem', goal: 'Approximate probabilities for sums and averages with the normal law.', b: [
      ['p', R`The LLN says $\bar X_n\to\mu$. The <b>central limit theorem</b> (CLT) describes the fluctuations around $\mu$: scaled by $\sqrt n/\sigma$, they become standard normal, whatever the shape of the original law, as long as the variance is finite. This is why normal approximations are everywhere.`],
      ['an', R`Many small independent pushes, each of any shape, add up to a bell-shaped total, just as the Galton board turns random left-right bounces into a bell.`],
      ['rule', 'Central limit theorem', R`For i.i.d. $X_i$ with mean $\mu$ and variance $0\lt\sigma^2\lt\infty$: $$\frac{\bar X_n - \mu}{\sigma/\sqrt n}\ \xrightarrow{d}\ N(0,1),\qquad\text{so}\qquad\sum_{i=1}^nX_i\approx N(n\mu,\ n\sigma^2).$$ For integer-valued sums, add a continuity correction (chapter 3).`],
      ['viz', 'clt', 'Draw 1000 standardized means. With n = 1 you see the skewed exponential; by n = 30 the histogram hugs the normal curve. Cauchy never gets there.', { mode: 'clt', base: 'exp', n: 5 }],
      ['ex', 'A hundred dice', R`Find approximately $P(\text{sum of 100 dice}\gt370)$, given $\Phi(1.2) = 0.8849$.`, [
        R`Mean $350$; variance $100\times35/12 = 291.7$; SD $\approx17.08$.`,
        R`"$\gt370$" means $\ge371$: continuity correction uses $370.5$.`,
        R`$z = 20.5/17.08\approx1.20$; $P\approx1 - 0.8849 = 0.115$ ✓.`]],
      ['trap', R`Applying the CLT with heavy tails. For Cauchy data, $\bar X_n$ is Cauchy for every $n$: no normal limit. And with finite but large skew, $n = 30$ may still be far from normal in the tails.`],
      ['ck', { k: 'num', q: R`$X_1,\dots,X_{100}$ are i.i.d. Exp(1). Approximate $P(\bar X\gt1.2)$, given $\Phi(2) = 0.9772$.`, a: 0.0228,
        hint: R`$\mu = \sigma = 1$; SE $= 0.1$.`,
        sol: R`$z = 0.2/0.1 = 2$, so $1 - 0.9772 = 0.0228$.`,
        miss: [[1 - 0.5793, R`You used SE $= 1$ (no $\sqrt n$). The average of 100 draws is far less variable.`]] }]
    ]},
    { id: 'l6', lv: 4, title: 'Moment generating functions', goal: 'Use E[e^{tX}] to get moments and to identify sums of independent variables.', b: [
      ['p', R`The <b>moment generating function</b> (MGF) packs all moments into one function: its derivatives at $t=0$ are the raw moments. For independent variables the MGF of a sum is the product of MGFs, which turns convolutions into multiplication. An MGF finite near 0 determines the law, which is one route to proving the CLT.`],
      ['an', R`A barcode for a distribution. Two laws with the same barcode (near $t=0$) are the same law, and gluing two independent variables together multiplies their barcodes.`],
      ['rule', 'MGF facts', R`$M_X(t) = \mathbb E[e^{tX}]$. $M_X^{(k)}(0) = \mathbb E[X^k]$. Independent: $M_{X+Y} = M_XM_Y$. Examples: Bernoulli $1-p+pe^t$; Poisson $e^{\lambda(e^t-1)}$; $N(\mu,\sigma^2)$: $e^{\mu t + \sigma^2t^2/2}$; Exp($\lambda$): $\frac{\lambda}{\lambda - t}$ ($t\lt\lambda$). Chernoff: $P(X\ge a)\le e^{-ta}M_X(t)$ for $t\gt0$.`],
      ['ex', 'Poisson moments from the MGF', R`$M(t) = e^{\lambda(e^t-1)}$.`, [
        R`$M'(t) = \lambda e^tM(t)$, so $M'(0) = \lambda$.`,
        R`$M''(t) = \lambda e^tM(t) + (\lambda e^t)^2M(t)$, so $M''(0) = \lambda + \lambda^2$.`,
        R`$\text{Var} = \lambda + \lambda^2 - \lambda^2 = \lambda$ ✓. Sums: $e^{\lambda_1(e^t-1)}e^{\lambda_2(e^t-1)}$ is the Poisson$(\lambda_1+\lambda_2)$ MGF.`]],
      ['trap', R`Assuming every law has an MGF. Heavy-tailed laws (Cauchy, $t$, log-normal, Pareto) have $\mathbb E[e^{tX}] = \infty$ for every $t\gt0$. The characteristic function $\mathbb E[e^{itX}]$ always exists and is used instead.`],
      ['ck', { k: 'num', q: R`$X$ has MGF $M(t) = (0.7 + 0.3e^t)^{10}$. Find $\mathbb E[X]$.`, a: 3,
        hint: R`$M'(0)$, or recognise the law.`,
        sol: R`It is the product of ten Bernoulli(0.3) MGFs: Binomial(10, 0.3), mean 3. Directly $M'(0) = 10\cdot0.3 = 3$.`,
        miss: [[0.3, R`That is one trial's mean; there are 10 factors.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Maximum likelihood', goal: 'Fit a parameter by maximizing the log-likelihood of the data.', b: [
      ['p', R`Given data and a model with a parameter $\theta$, the <b>likelihood</b> $L(\theta) = \prod_ip(x_i\mid\theta)$ scores how well each $\theta$ explains the data. The <b>maximum-likelihood estimate</b> (MLE) maximizes it, usually via the log-likelihood. Minimizing negative log-likelihood is exactly how most neural networks are trained: cross-entropy for classes, squared error for Gaussian noise.`],
      ['an', R`Trying keys on a lock: each candidate $\theta$ is a key, and the likelihood measures how smoothly it turns. You keep the key that turns best.`],
      ['rule', 'MLE and common answers', R`$\hat\theta = \arg\max_\theta\sum_i\log p(x_i\mid\theta)$. Bernoulli: $\hat p = k/n$. Poisson: $\hat\lambda = \bar x$. Exponential: $\hat\lambda = 1/\bar x$. Normal: $\hat\mu = \bar x$, $\hat\sigma^2 = \frac1n\sum(x_i-\bar x)^2$ (biased; $\frac{1}{n-1}$ is unbiased).`],
      ['ex', 'Exponential rate', R`Waiting times $2, 3, 7$ minutes, modelled as Exp($\lambda$).`, [
        R`$\ell(\lambda) = \sum\log(\lambda e^{-\lambda x_i}) = 3\log\lambda - 12\lambda$.`,
        R`$\ell'(\lambda) = 3/\lambda - 12 = 0$.`,
        R`$\hat\lambda = 3/12 = 0.25$ per minute $= 1/\bar x$ ✓.`]],
      ['trap', R`Reading the MLE as "the most probable parameter". It maximizes $p(\text{data}\mid\theta)$, not $p(\theta\mid\text{data})$; the latter needs a prior (chapter 2, lesson 14).`],
      ['ck', { k: 'num', q: R`Counts $3, 1, 4, 0, 2$ are modelled as Poisson($\lambda$). Find the MLE $\hat\lambda$.`, a: 2,
        hint: R`The sample mean.`,
        sol: R`$(3+1+4+0+2)/5 = 2$.`,
        miss: [[0.5, R`$1/\bar x$ is the exponential answer, not Poisson.`]] }],
      ['ck', { k: 'num', q: R`Data $1, 3, 5$ with a normal model. Find the MLE of $\sigma^2$.`, a: 8 / 3,
        hint: R`Divide the sum of squared deviations by $n$.`,
        sol: R`$\bar x = 3$; deviations² $4, 0, 4$; $8/3\approx2.667$.`,
        miss: [[4, R`$8/2 = 4$ is the unbiased sample variance with $n-1$; the MLE divides by $n$.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Conjugate priors: Beta–Binomial', goal: 'Update a Beta prior on a probability with binomial data in closed form.', b: [
      ['p', R`Bayes with a continuous parameter: put a <b>Beta</b>$(a,b)$ prior on an unknown probability $\theta$, density $\propto\theta^{a-1}(1-\theta)^{b-1}$. After $k$ successes in $n$ trials the likelihood is $\propto\theta^k(1-\theta)^{n-k}$, so the posterior is again Beta. A prior that stays in its family like this is <b>conjugate</b>.`],
      ['an', R`A tally of imaginary past results. Beta$(a,b)$ behaves like having already seen $a-1$ successes and $b-1$ failures. New data just adds to the tallies.`],
      ['rule', 'Beta–Binomial update', R`$$\theta\sim\text{Beta}(a,b),\ \ k \text{ of } n\ \Longrightarrow\ \theta\mid\text{data}\sim\text{Beta}(a+k,\ b+n-k),$$ $$\mathbb E[\theta\mid\text{data}] = \frac{a+k}{a+b+n} = P(\text{next trial succeeds}\mid\text{data}).$$ Gamma–Poisson works the same way: Gamma$(s,r)$ prior, counts $x_1..x_n$ give Gamma$(s+\sum x_i,\ r+n)$.`],
      ['ex', 'Click-through rate', R`Prior Beta(2, 2). Observe 7 clicks in 10 views.`, [
        R`Posterior Beta$(2+7,\ 2+3) = $ Beta$(9,5)$.`,
        R`Posterior mean $9/14\approx0.643$.`,
        R`Compare the MLE $0.7$: the prior pulls slightly toward $0.5$. With more data the pull fades ✓.`]],
      ['trap', R`Swapping successes and failures in the update: Beta$(a+n-k,\ b+k)$. The first parameter collects successes.`],
      ['ck', { k: 'num', q: R`Uniform prior Beta(1,1). A treatment works in 4 of 4 patients. Find $P(\text{works in the next patient}\mid\text{data})$.`, a: 5 / 6,
        hint: R`Posterior Beta(5, 1); use its mean.`,
        sol: R`$\frac{1+4}{1+1+4} = \frac56\approx0.833$ (Laplace's rule of succession), not 1.`,
        miss: [[1, R`The MLE $4/4 = 1$ ignores uncertainty. The posterior mean is $5/6$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Entropy, cross-entropy and KL divergence', goal: 'Compute entropy, cross-entropy loss and KL divergence for discrete laws.', b: [
      ['p', R`<b>Entropy</b> $H(p)$ measures the average surprise $-\log p(x)$ of a law. <b>Cross-entropy</b> $H(p,q)$ is the average surprise when outcomes follow $p$ but you predict with $q$. The gap is the <b>KL divergence</b>, which is never negative (by Jensen). Classification training minimizes cross-entropy, i.e. the KL from the data to the model.`],
      ['an', R`Packing a suitcase for a trip. If you pack for the weather you expect ($q$) but the real weather follows $p$, you carry extra baggage on average. KL is that extra baggage; it is zero only if your forecast is exactly right.`],
      ['rule', 'Information measures', R`$$H(p) = -\sum_xp(x)\log p(x),\qquad H(p,q) = -\sum_xp(x)\log q(x),$$ $$D_{\text{KL}}(p\,\|\,q) = \sum_xp(x)\log\frac{p(x)}{q(x)} = H(p,q) - H(p)\ge0.$$ Log base 2 gives bits, natural log gives nats. For one labelled example with predicted probability $q_y$ on the true class, cross-entropy loss is $-\log q_y$.`],
      ['ex', 'Coin entropy', R`Find the entropy of a fair coin and of Bernoulli(0.9), in bits.`, [
        R`Fair: $-2\cdot\frac12\log_2\frac12 = 1$ bit.`,
        R`Bernoulli(0.9): $-(0.9\log_20.9 + 0.1\log_20.1)\approx0.137 + 0.332 = 0.469$ bits.`,
        R`Less surprise when the outcome is predictable ✓.`]],
      ['trap', R`Treating KL as a distance. It is not symmetric: $D_{\text{KL}}(p\|q)\ne D_{\text{KL}}(q\|p)$ in general, and the choice of direction changes what a fitted model looks like (mode-covering versus mode-seeking).`],
      ['ck', { k: 'num', q: R`Find the entropy in bits of a uniform law on 8 outcomes.`, a: 3,
        hint: R`$\log_2 8$.`,
        sol: R`$H = \log_28 = 3$ bits: three yes/no questions identify the outcome.`,
        miss: [[8, R`Entropy is the log of the count for a uniform law.`]] }],
      ['ck', { k: 'num', q: R`A classifier gives probability 0.8 to the true class. Find the cross-entropy loss in nats to 4 decimal places.`, a: -Math.log(0.8),
        hint: R`$-\ln q_y$.`,
        sol: R`$-\ln0.8\approx0.2231$.`,
        miss: [[0.2, R`$1 - 0.8$ is not the loss; take the negative log.`], [-Math.log2(0.8), R`That is in bits; the question asks for nats (natural log).`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Sampling tricks: reparameterization and Gumbel-max', goal: 'Write random draws as deterministic functions of parameter-free noise, as modern ML does.', b: [
      ['p', R`To train through a random sample, write it as a smooth function of the parameters and independent noise. A normal draw is $z = \mu+\sigma\varepsilon$ with $\varepsilon\sim N(0,1)$: gradients now flow to $\mu$ and $\sigma$. This <b>reparameterization trick</b> powers VAEs. For categorical sampling, the <b>Gumbel-max trick</b> adds Gumbel noise to log-probabilities and takes the argmax.`],
      ['an', R`Instead of rolling a die whose faces change shape as you learn, you roll a fixed standard die and then pass its result through an adjustable machine. You can tune the machine; the die never changes.`],
      ['rule', 'Two reparameterizations', R`Normal: $z = \mu + \sigma\varepsilon$, $\varepsilon\sim N(0,1)$ gives $z\sim N(\mu,\sigma^2)$ and $\frac{\partial z}{\partial\mu} = 1$, $\frac{\partial z}{\partial\sigma} = \varepsilon$.<br>Gumbel-max: $G_i = -\ln(-\ln U_i)$ with $U_i$ i.i.d. uniform; then $\arg\max_i(\log p_i + G_i)$ equals $i$ with probability $p_i$. Replacing argmax by a softmax with temperature gives the differentiable Gumbel-softmax.`],
      ['ex', 'A gradient through a sample', R`Minimize $\mathbb E[z^2]$ over $\sigma$, with $z = \mu + \sigma\varepsilon$.`, [
        R`$\mathbb E[z^2] = \mu^2 + \sigma^2$.`,
        R`Pathwise: $\frac{\partial}{\partial\sigma}z^2 = 2z\varepsilon$, and $\mathbb E[2(\mu+\sigma\varepsilon)\varepsilon] = 2\sigma$.`,
        R`This matches $\frac{d}{d\sigma}(\mu^2+\sigma^2) = 2\sigma$ ✓. A single sample gives an unbiased gradient estimate.`]],
      ['trap', R`Back-propagating through a sample produced by a library call like <code>normal(mu, sigma)</code> that is not reparameterized. The sample is then treated as a constant and the gradient with respect to the parameters is silently zero.`],
      ['ck', { k: 'num', q: R`Compute the Gumbel noise $-\ln(-\ln u)$ for $u = 0.5$, to 4 decimal places.`, a: -Math.log(Math.log(2)),
        hint: R`$-\ln 0.5 = \ln 2\approx0.693$.`,
        sol: R`$-\ln(0.6931)\approx0.3665$.`,
        miss: [[-Math.log(0.5), R`That is one log; the Gumbel transform applies two.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Concentration: how many samples are enough', goal: 'Use Hoeffding’s inequality to choose a sample size for a guaranteed accuracy.', b: [
      ['p', R`Chebyshev's bound on an average decays like $1/n$. For bounded variables much more is true: the chance of a deviation decays <b>exponentially</b> in $n$. <b>Hoeffding's inequality</b> makes this precise and underlies generalization bounds, A/B-test planning and bandit algorithms.`],
      ['an', R`One bad apple can spoil an average of a few, but for the average of thousands of bounded readings to drift far, very many readings must all err together, which is exponentially unlikely.`],
      ['rule', 'Hoeffding’s inequality', R`For independent $X_i\in[0,1]$ with mean $\mu$: $$P\big(|\bar X_n - \mu|\ge\varepsilon\big)\le2e^{-2n\varepsilon^2}.$$ So $n\ge\dfrac{\ln(2/\delta)}{2\varepsilon^2}$ guarantees accuracy $\varepsilon$ with probability at least $1-\delta$. With a union bound over $m$ hypotheses, replace $\delta$ by $\delta/m$.`],
      ['ex', 'Estimating an accuracy', R`You want a model's test accuracy within $\pm0.05$ with 95% confidence ($\delta=0.05$).`, [
        R`Hoeffding: $n\ge\frac{\ln 40}{2(0.05)^2} = \frac{3.689}{0.005}\approx737.8$, so 738 test examples.`,
        R`Chebyshev (variance at most $\frac14$): $n\ge\frac{1/4}{\varepsilon^2\delta} = 2000$.`,
        R`The exponential bound needs far fewer samples ✓.`]],
      ['trap', R`Reusing the test set to choose among many models and then quoting the single-model bound. With $m$ models compared, the bound must pay $\ln(2m/\delta)$, the price of the union bound.`],
      ['ck', { k: 'num', q: R`Using Hoeffding, how many independent $[0,1]$ samples guarantee $|\bar X - \mu|\lt0.1$ with probability at least $0.99$? (Smallest whole number.)`, a: 265,
        hint: R`$n\ge\ln(2/0.01)/(2\cdot0.01)$.`,
        sol: R`$\ln200\approx5.298$; $5.298/0.02 = 264.9$, so $n = 265$.`,
        miss: [[264, R`$264.9$ must be rounded up.`], [2500, R`$2500$ is the Chebyshev requirement $\frac{1/4}{0.01\cdot0.01}$.`]] }]
    ]}
  ],
  practice: [
    [2, R`Joint table: $p(0,0) = 0.12$, $p(0,1) = 0.28$, $p(1,0) = 0.18$, $p(1,1) = 0.42$. Find the marginals and decide independence.`, R`Check each cell against the product.`, R`$p_X(0) = 0.4$, $p_X(1) = 0.6$; $p_Y(0) = 0.3$, $p_Y(1) = 0.7$. Products: $0.12, 0.28, 0.18, 0.42$, all matching: independent.`],
    [2, R`A process has $\sigma = 4$. How many measurements make the standard error of their mean at most $0.5$?`, R`$\sigma/\sqrt n\le0.5$.`, R`$n\ge64$.`],
    [3, R`48 numbers are each rounded to the nearest integer (errors independent, uniform). Approximate $P(|\text{total error}|\gt3)$, given $\Phi(1.5) = 0.9332$.`, R`Each error has variance $1/12$.`, R`Total variance $48/12 = 4$, SD 2. $P(|N(0,4)|\gt3) = 2(1 - \Phi(1.5)) = 0.1336$.`],
    [3, R`Describe a Monte Carlo estimate of $I = \int_0^1e^{x^2}dx$ and its standard error with $n$ samples.`, R`$I = \mathbb E[e^{U^2}]$ for $U\sim U(0,1)$.`, R`Draw $U_1,\dots,U_n$, report $\hat I = \frac1n\sum e^{U_i^2}$. SE $= \text{SD}(e^{U^2})/\sqrt n$, estimated by the sample SD of the $e^{U_i^2}$ values divided by $\sqrt n$. ($I\approx1.4627$; SD $\approx0.47$, so $n = 10^4$ gives SE $\approx0.005$.)`],
    [3, R`Data $x_1,\dots,x_n$ from $U[0,\theta]$. Find the MLE of $\theta$ and explain why calculus does not find it.`, R`Write the likelihood as a function of $\theta$, including where it is 0.`, R`$L(\theta) = \theta^{-n}$ if $\theta\ge\max x_i$, else 0. It decreases in $\theta$ on its allowed range, so the maximum is at the boundary: $\hat\theta = \max x_i$. No derivative vanishes there. It is biased low; $\frac{n+1}{n}\max x_i$ is unbiased.`],
    [3, R`Show that the MLE of a Bernoulli $p$ minimizes the average binary cross-entropy $-\frac1n\sum[y_i\log p + (1-y_i)\log(1-p)]$, and find it.`, R`The loss is minus the average log-likelihood.`, R`Log-likelihood $k\log p + (n-k)\log(1-p)$; derivative $\frac kp - \frac{n-k}{1-p} = 0$ gives $\hat p = k/n$. Minimizing cross-entropy and maximizing likelihood are the same problem.`],
    [4, R`Derive the MGF of $N(\mu,\sigma^2)$ and use it to show that independent normals add to a normal.`, R`Complete the square in $\int e^{tx}\varphi(x)dx$ for the standard normal first.`, R`For $Z$: $\mathbb E[e^{tZ}] = \int\frac{1}{\sqrt{2\pi}}e^{-(z-t)^2/2 + t^2/2}dz = e^{t^2/2}$. Then $X = \mu+\sigma Z$ gives $e^{\mu t+\sigma^2t^2/2}$. Product for independent $X_1, X_2$: $e^{(\mu_1+\mu_2)t + (\sigma_1^2+\sigma_2^2)t^2/2}$, the MGF of $N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2)$; MGFs determine laws.`],
    [4, R`Chernoff bound for $N\sim\text{Poisson}(10)$: bound $P(N\ge20)$.`, R`$P(N\ge a)\le\min_{t\gt0}e^{-ta}e^{\lambda(e^t-1)}$; optimize at $e^t = a/\lambda$.`, R`With $e^t = 2$: bound $= 2^{-20}e^{10(2-1)} = e^{10}/2^{20}\approx0.021$. The true value is about $0.0035$. Chebyshev would give $P(|N-10|\ge10)\le10/100 = 0.1$: Chernoff's exponential bound is much sharper.`],
    [4, R`Show $D_{\text{KL}}(N(\mu_1,\sigma^2)\,\|\,N(\mu_2,\sigma^2)) = \frac{(\mu_1-\mu_2)^2}{2\sigma^2}$.`, R`Write the log density ratio and average under the first law.`, R`$\log\frac{p}{q}(x) = \frac{(x-\mu_2)^2 - (x-\mu_1)^2}{2\sigma^2}$. Under $p$, $\mathbb E[(X-\mu_1)^2] = \sigma^2$ and $\mathbb E[(X-\mu_2)^2] = \sigma^2 + (\mu_1-\mu_2)^2$. Difference over $2\sigma^2$ gives $\frac{(\mu_1-\mu_2)^2}{2\sigma^2}$. This term appears in every VAE loss.`],
    [4, R`Prove the Gumbel-max trick: $\arg\max_i(\log p_i + G_i) = j$ with probability $p_j$.`, R`$\log p_i + G_i = -\ln(E_i/p_i)$ where $E_i = -\ln U_i\sim\text{Exp}(1)$.`, R`Maximizing $-\ln(E_i/p_i)$ means minimizing $E_i/p_i$, which is Exp($p_i$). By the exponential race (chapter 7 practice), the smallest of independent Exp($p_i$) is index $j$ with probability $p_j/\sum p_i = p_j$.`],
    [4, R`With a uniform prior, a coin lands heads in all of $n$ tosses. Find the predictive probability of another head and compare with the MLE.`, R`Posterior Beta$(n+1, 1)$.`, R`$P(\text{head}) = \frac{n+1}{n+2}$; MLE says 1. For $n = 3$: $0.8$ versus $1$. The Bayesian answer never claims certainty from finite data, which is why smoothing (add-one counts) is standard in language models and naive Bayes.`]
  ]
});
}
