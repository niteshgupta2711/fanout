{
COURSE.push({
  id: 'c2', num: '2', title: 'Precision: standard error, variance and covariance', blurb: 'How fast the mean settles down, what dependence does to it, why the sample variance divides by n − 1, and the covariance matrix behind PCA.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Standard error of the mean', goal: 'Compute the standard error sigma over root n and explain where it comes from.', b: [
      ['p', R`The sample mean varies from sample to sample. Its standard deviation has a special name, the <b>standard error</b> (SE). For independent observations with common variance $\sigma^2$, averaging $n$ of them divides the variance by $n$, so the standard error is $\sigma/\sqrt n$.`],
      ['an', R`Many people guessing the weight of an ox. Each guess is noisy, but the noise points in random directions, so it partly cancels when you average. Cancellation is why the average beats a typical individual guess.`],
      ['rule', 'Independent mean precision', R`If the $X_i$ have common finite variance $\sigma^2$ and are pairwise uncorrelated (IID sampling is enough): $$\mathrm{Var}(\bar X) = \frac{\sigma^2}{n},\qquad \mathrm{SE}(\bar X) = \frac{\sigma}{\sqrt n}.$$ Reason: $\mathrm{Var}(\sum X_i) = \sum \mathrm{Var}(X_i) = n\sigma^2$ when covariances vanish, and dividing the sum by $n$ divides its variance by $n^2$.`],
      ['viz', 'sampdist', 'Set n and draw 1000 samples. Compare the reported SD of the statistic with σ/√n. Then quadruple n.', { pop: 'normal', n: 4, stats: ['mean'] }],
      ['ex', 'Compute an SE', R`Exam scores have $\sigma = 12$. You average $n = 36$ scores.`, [
        R`$\mathrm{Var}(\bar X) = 144/36 = 4$.`,
        R`$\mathrm{SE} = \sqrt 4 = 2$, which equals $12/\sqrt{36} = 12/6$ ✓.`,
        R`So the class average is typically within about 2 points of $\mu$, while one score is typically 12 points away.`]],
      ['trap', R`Dividing $\sigma$ by $n$ instead of $\sqrt n$, or reporting $\sigma^2/n$ (a variance) as if it were the standard error.`],
      ['ck', { k: 'num', q: R`$\sigma = 15$, $n = 25$. What is $\mathrm{SE}(\bar X)$?`, a: 3,
        hint: R`$\sigma/\sqrt n$.`, sol: R`$15/5 = 3$.`,
        miss: [[9, R`$225/25 = 9$ is the variance. Take the square root.`], [0.6, R`Divide by $\sqrt{25} = 5$, not by 25.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The square-root law and planning n', goal: 'Find the smallest sample size meeting a precision target, handling strict inequalities.', b: [
      ['p', R`Because the SE falls like $1/\sqrt n$, precision is expensive: to halve the error you need four times the data; for one more decimal place (10 times smaller) you need 100 times the data. To plan a study, solve $\sigma/\sqrt n$ against the target and round <i>up</i> to an integer.`],
      ['an', R`Polishing a lens. The first passes remove big scratches quickly; each further improvement takes four times the effort of the last.`],
      ['rule', 'Planning rule', R`For $\sigma/\sqrt n \lt E$: $\sqrt n \gt \sigma/E$, so $n \gt (\sigma/E)^2$. With a strict requirement, if $(\sigma/E)^2$ is a whole number $m$, you need $n = m+1$; with "$\le$" you may take $n = m$. Fourfold $n$ halves the SE.`],
      ['ex', 'A strict target', R`$\sigma = 6$. You need the SE to be strictly less than 0.5.`, [
        R`$6/\sqrt n \lt 0.5 \iff \sqrt n \gt 12 \iff n \gt 144$.`,
        R`$n = 144$ gives exactly 0.5, which is not strictly less.`,
        R`So $n = 145$. Check: $6/\sqrt{145} \approx 0.498 \lt 0.5$ ✓.`]],
      ['trap', R`Stopping at the boundary value. "Less than" excludes equality, so the boundary integer fails and you must go one higher.`],
      ['ck', { k: 'num', q: R`$\sigma = 10$. Smallest $n$ with SE strictly less than 1.25?`, a: 65,
        hint: R`$(\sigma/E)^2 = 64$.`, sol: R`$n \gt 64$, so $n = 65$.`,
        miss: [[64, R`At $n = 64$ the SE equals 1.25 exactly; the requirement is strict.`]] }],
      ['ck', { k: 'num', q: R`By what factor must you multiply $n$ to cut the SE to one third?`, a: 9,
        hint: R`SE is proportional to $1/\sqrt n$.`, sol: R`$1/\sqrt{kn} = \tfrac13\cdot 1/\sqrt n$ needs $\sqrt k = 3$, so $k = 9$.`,
        miss: [[3, R`Tripling $n$ only divides the SE by $\sqrt3 \approx 1.73$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Dependent observations', goal: 'Compute the variance of a mean when observations are correlated, keeping every covariance term.', b: [
      ['p', R`Real data are often dependent: repeated measurements on the same person, neighbouring days in a time series, pupils in the same classroom. Then the covariances do not vanish, and they enter the variance of the mean. Positive dependence makes $\bar X$ <i>less</i> precise than $\sigma/\sqrt n$ suggests.`],
      ['an', R`Asking five friends who all read the same newspaper. You get five answers but not five independent opinions, so the average is less informative than it looks.`],
      ['rule', 'Variance of a mean, in general', R`$$\mathrm{Var}(\bar X) = \frac{1}{n^2}\sum_i \mathrm{Var}(X_i) + \frac{2}{n^2}\sum_{i\lt j}\mathrm{Cov}(X_i, X_j).$$ Every pair $i \lt j$ appears once in the second sum; the factor 2 accounts for $(i,j)$ and $(j,i)$.`],
      ['ex', 'Two correlated readings', R`$n=2$, $\mathrm{Var}(X_1) = \mathrm{Var}(X_2) = 4$, $\mathrm{Cov}(X_1,X_2) = 2$.`, [
        R`Variance part: $(4+4)/4 = 2$.`,
        R`Covariance part: $\frac{2}{4}\cdot 2 = 1$.`,
        R`$\mathrm{Var}(\bar X) = 3$, versus $2$ if they were independent ✓ worse.`]],
      ['trap', R`Dropping the covariance terms "because they are small". With many pairs, $n(n-1)/2$ small covariances add up and can dominate.`],
      ['ck', { k: 'num', q: R`$n = 3$, each variance 9, $\mathrm{Cov}(X_1,X_2) = 3$, other covariances 0. Find $\mathrm{Var}(\bar X)$.`, a: 11 / 3,
        hint: R`$\frac{1}{9}(27) + \frac{2}{9}(3)$.`, sol: R`$27/9 + 6/9 = 3 + 2/3 = 11/3 \approx 3.667$.`,
        miss: [[3, R`You dropped the covariance term.`], [10 / 3, R`The covariance sum carries a factor 2.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Equal correlation and effective sample size', goal: 'Use the formula for equicorrelated data and convert it into an effective sample size.', b: [
      ['p', R`If every pair has the same correlation $\rho$, the covariance sum is easy: there are $n(n-1)/2$ pairs, each contributing $\rho\sigma^2$. The result shows that with positive $\rho$ the variance of the mean <i>never</i> goes to zero: it levels off at $\rho\sigma^2$.`],
      ['an', R`A choir singing slightly flat together. Adding more singers averages out each person's wobble, but not the shared flatness.`],
      ['rule', 'Equicorrelated mean', R`$$\mathrm{Var}(\bar X) = \frac{\sigma^2}{n}\big[1 + (n-1)\rho\big] \;\xrightarrow[n\to\infty]{}\; \rho\sigma^2.$$ Effective sample size: $n_{\text{eff}} = \dfrac{n}{1+(n-1)\rho}$, the number of independent observations with the same precision. Validity: for $n \gt 1$, $-\dfrac{1}{n-1} \le \rho \le 1$ (otherwise the variance of the sum would be negative).`],
      ['ex', 'A modest correlation, a big loss', R`$\sigma^2 = 1$, $\rho = 0.1$, $n = 100$.`, [
        R`$1 + 99\cdot 0.1 = 10.9$.`,
        R`$\mathrm{Var}(\bar X) = 10.9/100 = 0.109$, versus $0.01$ if independent.`,
        R`$n_{\text{eff}} = 100/10.9 \approx 9.2$: your 100 correlated readings are worth about 9 independent ones.`]],
      ['trap', R`Assuming more data always drives the error to zero. Under shared correlation it plateaus at $\rho\sigma^2$; only <i>new independent</i> sources of data help.`],
      ['ck', { k: 'num', q: R`$\sigma = 2$, $\rho = 0.25$, $n = 9$. Find $\mathrm{Var}(\bar X)$.`, a: 4 / 3,
        hint: R`$\sigma^2[1 + (n-1)\rho]/n$ with $\sigma^2 = 4$.`, sol: R`$4[1 + 8\cdot 0.25]/9 = 4\cdot 3/9 = 4/3$.`,
        miss: [[4 / 9, R`That is the independent answer $\sigma^2/n$; include the factor $1 + (n-1)\rho = 3$.`]] }],
      ['ck', { k: 'num', q: R`For $n = 5$ equicorrelated variables, what is the smallest valid $\rho$?`, a: -0.25,
        hint: R`$-1/(n-1)$.`, sol: R`$-1/4 = -0.25$. At this value $\sum X_i$ has variance 0.`,
        miss: [[-1, R`$-1$ is the bound for two variables only. With 5 variables, mutual negative correlation is limited to $-1/4$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Sample variance', goal: 'Compute S squared both from deviations and from raw moments.', b: [
      ['p', R`To use $\sigma/\sqrt n$ you usually need to estimate $\sigma$. The <b>sample variance</b> $S^2$ averages the squared deviations from the sample mean, dividing by $n-1$ (the next lesson explains why). $S = \sqrt{S^2}$ is the sample standard deviation. You need $n \ge 2$.`],
      ['an', R`Measuring how spread out a group of people is by having each one stand at the group's centre of mass and measuring their distance to it.`],
      ['rule', 'Sample variance, two ways', R`$$S^2 = \frac{\sum_i (X_i - \bar X)^2}{n-1} = \frac{n}{n-1}\left(\overline{X^2} - \bar X^2\right),\qquad S = \sqrt{S^2}.$$ $\overline{X^2}$ means "average the squares". The raw-moment form suffers cancellation for large, closely spaced values; the centred form is safer.`],
      ['ex', 'Both formulas agree', R`Data: 2, 4, 4, 4, 5, 5, 7, 9 ($n = 8$).`, [
        R`$\bar x = 40/8 = 5$. Squared deviations: 9, 1, 1, 1, 0, 0, 4, 16; sum $= 32$.`,
        R`Centred form: $S^2 = 32/7 \approx 4.571$.`,
        R`Raw form: $\overline{x^2} = 232/8 = 29$, so $\frac{8}{7}(29 - 25) = 32/7$ ✓.`]],
      ['trap', R`Using the raw-moment formula on data like $10^9 + 1, 10^9 + 2, 10^9 + 3$. Both $\overline{x^2}$ and $\bar x^2$ are near $10^{18}$, and their difference (about $0.67$) is lost in floating-point rounding. Subtract a constant (here $10^9$) first: variance does not change under shifts.`],
      ['ck', { k: 'num', q: R`Find $s^2$ for the data 1, 3, 5.`, a: 4,
        hint: R`Mean 3, deviations −2, 0, 2.`, sol: R`$(4 + 0 + 4)/2 = 4$.`,
        miss: [[8 / 3, R`You divided by $n = 3$; the sample variance divides by $n - 1 = 2$.`]] }],
      ['ck', { k: 'num', q: R`A sample of $n = 4$ has $\bar x = 3$ and average square $\overline{x^2} = 11$. Find $s^2$.`, a: 8 / 3,
        hint: R`$\frac{n}{n-1}(\overline{x^2} - \bar x^2)$.`, sol: R`$\frac43(11 - 9) = 8/3 \approx 2.667$.`,
        miss: [[2, R`$11 - 9 = 2$ divides by $n$; multiply by $n/(n-1) = 4/3$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Why divide by n minus one', goal: 'Prove that S squared is unbiased using the residual-sum identity.', b: [
      ['p', R`Deviations from $\bar X$ are systematically a bit too small, because $\bar X$ is fitted to the same data: it sits closer to the points than the true $\mu$ does. On average the sum of squared deviations is $(n-1)\sigma^2$, not $n\sigma^2$. Dividing by $n-1$ fixes the shortfall exactly.`],
      ['an', R`Grading your own exam. You placed the "centre" yourself, using the very points you are measuring, so the distances flatter you a little. The $n-1$ is the penalty for marking your own work.`],
      ['rule', 'Residual identity and unbiasedness', R`$$\sum_i (X_i - \bar X)^2 = \sum_i (X_i - \mu)^2 - n(\bar X - \mu)^2.$$ Under IID sampling with finite variance, $E[\text{left}] = n\sigma^2 - n\cdot\frac{\sigma^2}{n} = (n-1)\sigma^2$, so $E[S^2] = \sigma^2$. Normality is not needed. The deviations $X_i - \bar X$ sum to zero, so only $n - 1$ of them are free: $n-1$ <b>degrees of freedom</b>.`],
      ['viz', 'sampdist', 'Compare the statistic S² (divide by n−1) with the variance dividing by n. Draw 1000 at n = 3: the orange average lands on σ² for one and short of it for the other.', { pop: 'normal', n: 3, stat: 's2', stats: ['s2', 'v'] }],
      ['ex', 'Check the identity on numbers', R`Data 1, 3, 5 and suppose $\mu = 2$.`, [
        R`$\sum (x_i - \mu)^2 = 1 + 1 + 9 = 11$.`,
        R`$n(\bar x - \mu)^2 = 3\cdot(3-2)^2 = 3$.`,
        R`$11 - 3 = 8 = \sum(x_i - \bar x)^2 = 4 + 0 + 4$ ✓.`]],
      ['trap', R`Thinking the $n-1$ is about normality or small samples. It is an exact expectation identity for any IID data with finite variance and any $n \ge 2$.`],
      ['ck', { k: 'num', q: R`Data 2, 6, 7 with $\mu = 4$. Using the identity (or directly), find $\sum(x_i - \bar x)^2$.`, a: 14,
        hint: R`$\bar x = 5$. Either compute directly or use $\sum(x_i-\mu)^2 - n(\bar x - \mu)^2$.`, sol: R`$\sum(x_i - 4)^2 = 4 + 4 + 9 = 17$ and $3(5-4)^2 = 3$, so $17 - 3 = 14$. Directly: $9 + 1 + 4 = 14$ ✓.`,
        miss: [[17, R`17 is the sum around $\mu$. Deviations around $\bar x$ are smaller by $n(\bar x - \mu)^2 = 3$.`]] }],
      ['ck', { k: 'num', q: R`With $n = 5$ and $\sigma^2 = 10$, what is $E\big[\frac1n\sum(X_i - \bar X)^2\big]$?`, a: 8,
        hint: R`$\frac{n-1}{n}\sigma^2$.`, sol: R`$\frac45\cdot 10 = 8$. Dividing by $n$ is biased low by $\sigma^2/n = 2$.`,
        miss: [[10, R`That would be the $n-1$ version. Dividing by $n$ undershoots.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'S is biased even though S squared is not', goal: 'Explain why taking a square root reintroduces bias.', b: [
      ['p', R`Unbiasedness does not survive nonlinear transformations. $S^2$ is unbiased for $\sigma^2$, but its square root $S$ underestimates $\sigma$ on average. The reason is that the square root is concave: averaging and then rooting gives more than rooting and then averaging.`],
      ['an', R`Squares hide spread: $\sqrt{(1+9)/2} \approx 2.24$, but $(\sqrt1 + \sqrt9)/2 = 2$. Rooting after averaging always gives at least as much as averaging after rooting.`],
      ['rule', 'Bias of S', R`Since $\mathrm{Var}(S) = E[S^2] - (E[S])^2 \ge 0$, $$E[S] \le \sqrt{E[S^2]} = \sigma,$$ with equality only when $S$ never varies. For normal data with $n = 2$, $E[S] = \sigma\sqrt{2/\pi} \approx 0.798\,\sigma$. Correction factors like this one depend on the distribution, unlike $E[S^2] = \sigma^2$.`],
      ['ex', 'Variance of S from two moments', R`Suppose $E[S^2] = 9$ and $E[S] = 2.8$.`, [
        R`$\mathrm{Var}(S) = E[S^2] - (E[S])^2 = 9 - 7.84$.`,
        R`$= 1.16$.`,
        R`Bias of $S$ for $\sigma = 3$: $2.8 - 3 = -0.2$ ✓ negative, as the rule predicts.`]],
      ['trap', R`Assuming a function of an unbiased estimator is unbiased for the function of the target. That holds only for linear functions.`],
      ['ck', { k: 'num', q: R`$E[S^2] = 16$ and $\mathrm{Var}(S) = 0.84$. Find $E[S]$.`, a: Math.sqrt(15.16),
        hint: R`$(E[S])^2 = E[S^2] - \mathrm{Var}(S)$. Give 2 decimals.`, sol: R`$(E[S])^2 = 16 - 0.84 = 15.16$, so $E[S] = \sqrt{15.16} \approx 3.89 \lt 4$.`,
        miss: [[4, R`That would mean $S$ is unbiased; subtract $\mathrm{Var}(S)$ first.`], [15.16, R`That is $(E[S])^2$. Take the square root.`]] }],
      ['ck', { k: 'choice', q: R`Which of these is unbiased for its target under IID sampling with finite variance?`, o: [
        [R`$S^2$ for $\sigma^2$`, true, R`Exact identity, no normality needed.`],
        [R`$S$ for $\sigma$`, false, R`Concavity of the square root makes it biased low.`],
        [R`$1/\bar X$ for $1/\mu$`, false, R`Nonlinear function: generally biased (by Jensen, upward for positive data).`]],
        hint: R`Only linear operations preserve unbiasedness.`, sol: R`$S^2$ is unbiased; $S$ and $1/\bar X$ are biased.` }]
    ]},
    { id: 'l8', lv: 3, title: 'The sample covariance matrix', goal: 'Centre the observation vectors and form C as B times B-transpose over n minus one.', b: [
      ['p', R`With several measurements per item (height and weight, or 784 pixels), each observation is a vector $\mathbf a_i \in \mathbb R^d$. The sample covariance matrix collects every sample variance and every pairwise sample covariance in one $d\times d$ matrix. You build it in two moves: subtract the mean vector, then multiply.`],
      ['an', R`Moving the origin to the centre of a cloud of points, then recording how the cloud stretches in each direction and how the directions move together.`],
      ['rule', 'Centre columns, then multiply', R`$$\mathbf m = \frac1n\sum_i \mathbf a_i,\quad B = [\mathbf a_1 - \mathbf m, \dots, \mathbf a_n - \mathbf m],\quad C = \frac{BB^T}{n-1} = \frac{1}{n-1}\sum_i \mathbf b_i\mathbf b_i^T.$$ Here observations are <i>columns</i>. If they are rows of a data matrix $D = B^T$ (the usual ML layout), $C = D^TD/(n-1)$. Under IID sampling with finite second moments, $E[C] = \Sigma$.`],
      ['viz', 'cov2d', 'Drag the points. The matrix C updates; the shaded ellipse shows its shape.', { pts: [[0, 1], [2, 3], [4, 2]] }],
      ['ex', 'Three points in the plane', R`$\mathbf a_1 = (0,1)$, $\mathbf a_2 = (2,3)$, $\mathbf a_3 = (4,2)$.`, [
        R`Mean $\mathbf m = (2, 2)$. Centred: $\mathbf b_1 = (-2,-1)$, $\mathbf b_2 = (0,1)$, $\mathbf b_3 = (2,0)$.`,
        R`$x$-variance: $(4+0+4)/2 = 4$. $y$-variance: $(1+1+0)/2 = 1$.`,
        R`Covariance: $\big((-2)(-1) + 0\cdot1 + 2\cdot 0\big)/2 = 1$. So $C = \begin{bmatrix} 4 & 1 \\ 1 & 1 \end{bmatrix}$.`]],
      ['trap', R`Forgetting to centre. $\frac{1}{n-1}\sum \mathbf a_i\mathbf a_i^T$ without subtracting $\mathbf m$ mixes the mean into the "covariance" and is not a covariance at all.`],
      ['ck', { k: 'vec', q: R`For the points $(1,0)$, $(0,2)$, $(2,4)$, give the entries of $C$.`, a: [1, 1, 4], l: ['C11 (x var)', 'C12 (cov)', 'C22 (y var)'],
        hint: R`Mean is $(1,2)$; centred vectors $(0,-2)$, $(-1,0)$, $(1,2)$.`, sol: R`$C_{11} = (0+1+1)/2 = 1$, $C_{12} = (0 + 0 + 2)/2 = 1$, $C_{22} = (4 + 0 + 4)/2 = 4$.`,
        miss: [[[2 / 3, 2 / 3, 8 / 3], R`You divided by $n = 3$; the sample covariance divides by $n - 1 = 2$.`], [[2, 2, 8], R`You forgot to divide by $n-1$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Projected variance and rank', goal: 'Compute the variance along a direction as a-transpose C a, and bound the rank of C.', b: [
      ['p', R`Project every centred point onto a direction $\mathbf a$: you get the numbers $\mathbf a^T\mathbf b_i$. Their sample variance is $\mathbf a^TC\mathbf a$. Since it is an average of squares, it is never negative: $C$ is <b>positive semidefinite</b>. Because the centred vectors sum to zero, they span at most $n-1$ dimensions, which caps the rank.`],
      ['an', R`Shining a torch on the cloud from the side and measuring the shadow's spread on the wall. Every direction gives a shadow, and no shadow can have negative spread.`],
      ['rule', 'Projected variance and rank', R`$$\mathbf a^TC\mathbf a = \frac{1}{n-1}\sum_i (\mathbf a^T\mathbf b_i)^2 \ge 0,\qquad \mathrm{rank}(C) \le \min(d,\, n-1).$$ Diagonal entries are sample variances; off-diagonal entries are sample covariances. The divide-by-$n$ version equals $\frac{n-1}{n}C$. Centred columns may have even lower rank, e.g. when points lie on a line.`],
      ['viz', 'cov2d', 'Turn the direction. The orange line is a; the red dots are the projections; their variance is aᵀCa. Try "On one line": the rank drops to 1.', { pts: [[0, 1], [2, 3], [4, 2]], angle: 45 }],
      ['ex', 'Variance of a combination', R`$C = \begin{bmatrix} 4 & 1 \\ 1 & 1 \end{bmatrix}$ from the last lesson, $\mathbf a = (1, -1)$: the variance of $x - y$.`, [
        R`$\mathbf a^TC\mathbf a = 4(1)^2 + 2\cdot 1\cdot(1)(-1) + 1\cdot(-1)^2 = 4 - 2 + 1$.`,
        R`$= 3$.`,
        R`Direct check: $x - y$ values are $-1, -1, 2$; mean 0; $(1 + 1 + 4)/2 = 3$ ✓.`]],
      ['trap', R`Expecting a full-rank covariance whenever $d$ is small. With $n = 2$ points in any dimension the rank is at most 1: two points define only a line.`],
      ['ck', { k: 'num', q: R`Same $C$, $\mathbf a = (1,1)$. Find $\mathbf a^TC\mathbf a$, the variance of $x + y$.`, a: 7,
        hint: R`$C_{11} + 2C_{12} + C_{22}$.`, sol: R`$4 + 2 + 1 = 7$. Check: $x + y$ values 1, 5, 6, mean 4, $(9+1+4)/2 = 7$ ✓.`,
        miss: [[6, R`The cross term appears twice: $2C_{12} = 2$.`]] }],
      ['ck', { k: 'num', q: R`You have $n = 50$ images, each with $d = 1000$ pixels. What is the largest possible rank of their sample covariance matrix?`, a: 49,
        hint: R`$\min(d, n-1)$.`, sol: R`$\min(1000, 49) = 49$. At least 951 directions have zero sample variance, so $C$ is singular.`,
        miss: [[50, R`Centring removes one dimension: the centred vectors sum to zero, so the rank is at most $n - 1$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Streaming variance: Welford', goal: 'Update a running mean and sum of squared deviations one observation at a time, stably.', b: [
      ['p', R`Sensors and training loops see data one point at a time and cannot store everything. Welford's method updates the mean and the sum of squared deviations with each new value, never forming huge sums of squares, so it avoids the cancellation problem of the raw-moment formula.`],
      ['an', R`Keeping a running tally of a cricket score: you add each ball's runs as it happens instead of rewatching the whole match at the end.`],
      ['rule', 'Welford update', R`Start with $M_0 = 0$, $Q_0 = 0$. For $k = 1, 2, \dots$: $$M_k = M_{k-1} + \frac{x_k - M_{k-1}}{k},\qquad Q_k = Q_{k-1} + (x_k - M_{k-1})(x_k - M_k).$$ Then $Q_n = \sum(x_i - \bar x)^2$ and $s^2 = Q_n/(n-1)$.`],
      ['ex', 'Three values: 2, 4, 6', R`Run the updates.`, [
        R`$k=1$: $M_1 = 2$, $Q_1 = 0 + (2 - 0)(2 - 2) = 0$.`,
        R`$k=2$: $M_2 = 2 + (4-2)/2 = 3$, $Q_2 = 0 + (4-2)(4-3) = 2$.`,
        R`$k=3$: $M_3 = 3 + (6-3)/3 = 4$, $Q_3 = 2 + (6-3)(6-4) = 8$.`,
        R`$s^2 = 8/2 = 4$. Direct: mean 4, deviations $-2, 0, 2$, $8/2 = 4$ ✓.`]],
      ['trap', R`Using $(x_k - M_k)^2$ for the update. The correct increment mixes the old and new means: $(x_k - M_{k-1})(x_k - M_k)$.`],
      ['ck', { k: 'num', q: R`Continue the example with $x_4 = 8$. What is $s^2$ after 4 values?`, a: 20 / 3,
        hint: R`$M_4 = 4 + (8-4)/4$; then $Q_4 = Q_3 + (8 - 4)(8 - M_4)$.`, sol: R`$M_4 = 5$, $Q_4 = 8 + 4\cdot 3 = 20$, $s^2 = 20/3 \approx 6.667$. Direct: 2, 4, 6, 8 has $\sum(x-5)^2 = 20$ ✓.`,
        miss: [[5, R`20/4 = 5 divides by $n$. The sample variance divides by $n - 1 = 3$.`], [20, R`That is $Q_4$. Divide by $n-1$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Minibatches are samples', goal: 'Apply the standard-error law to the noise in stochastic gradient descent.', b: [
      ['p', R`Stochastic gradient descent estimates the full-data gradient with the average gradient over a random minibatch of $B$ examples. That average is a sample mean, so everything in this chapter applies: it is unbiased, its noise has standard deviation about $\sigma/\sqrt B$, and quadrupling the batch only halves the noise.`],
      ['an', R`Steering by asking a few random passengers for directions instead of polling everyone. More passengers make the advice steadier, but with diminishing returns.`],
      ['rule', 'Minibatch gradient noise', R`If per-example gradients (one coordinate) have mean $g$ and variance $\sigma^2$ over the $N$ training examples, and a batch of $B$ is drawn without replacement, $$E[\hat g_B] = g,\qquad \mathrm{Var}(\hat g_B) = \frac{\sigma_N^2}{B}\cdot\frac{N-B}{N-1}\approx \frac{\sigma^2}{B}\ \ (B \ll N).$$ The finite-population factor (Chapter 3) makes the full batch $B = N$ noiseless.`],
      ['ex', 'Batch size for a noise target', R`Per-example gradient SD $\sigma = 2$; $N$ is huge.`, [
        R`$B = 64$: SE $= 2/8 = 0.25$.`,
        R`To halve it to $0.125$ you need $B = 256$, four times the compute per step.`,
        R`This is why large-batch training often raises the learning rate instead: the noise has already fallen.`]],
      ['trap', R`Expecting linear gains from bigger batches. Noise falls like $1/\sqrt B$ while cost rises like $B$.`],
      ['ck', { k: 'num', q: R`$\sigma = 2$. Smallest batch size $B$ with gradient SE at most 0.1 (ignore the finite-population factor)?`, a: 400,
        hint: R`$2/\sqrt B \le 0.1$.`, sol: R`$\sqrt B \ge 20$, so $B \ge 400$.`,
        miss: [[20, R`20 is $\sqrt B$. Square it.`]] }],
      ['ck', { k: 'num', q: R`$N = 1000$ examples, $B = 500$ drawn without replacement, $\sigma_N^2 = 400$. What is $\mathrm{Var}(\hat g_B)$? (2 decimals)`, a: 400 / 999,
        hint: R`$\frac{\sigma_N^2}{B}\cdot\frac{N-B}{N-1}$.`, sol: R`$\frac{400}{500}\cdot\frac{500}{999} = 400/999 \approx 0.40$, about half of the with-replacement value 0.8.`,
        miss: [[0.8, R`You left out the finite-population factor $(N-B)/(N-1) \approx 0.5$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Blood pressure readings have $\sigma = 20$. What is the SE of the mean of 100 readings? How many readings for SE $= 1$?`, R`$\sigma/\sqrt n$; then solve for $n$.`, R`SE $= 20/10 = 2$. For SE $=1$: $\sqrt n = 20$, $n = 400$.`],
    [1, R`Compute $\bar x$, $s^2$ and $s$ for 4, 8, 6, 2.`, R`Mean first, then squared deviations.`, R`$\bar x = 5$; deviations $-1, 3, 1, -3$; squares sum to 20; $s^2 = 20/3 \approx 6.667$; $s \approx 2.582$.`],
    [2, R`$\sigma = 9$. Find the smallest $n$ with SE $\lt 0.6$, and the smallest with SE $\le 0.6$.`, R`$(\sigma/E)^2 = 225$.`, R`Strict: $n \gt 225$, so 226. Non-strict: $n = 225$ gives exactly 0.6, allowed.`],
    [2, R`Twins: $n = 2$ measurements, each with variance 9 and correlation $\rho = 0.5$. Find $\mathrm{Var}(\bar X)$ and compare with independent twins.`, R`$\sigma^2[1 + (n-1)\rho]/n$.`, R`$9\cdot 1.5/2 = 6.75$ versus $4.5$ if independent: 50% more variance.`],
    [2, R`Equicorrelated data with $\rho = 0.2$. What is the largest possible effective sample size, however large $n$ gets?`, R`Take the limit of $n/(1 + (n-1)\rho)$.`, R`$n_{\text{eff}} \to 1/\rho = 5$. Collecting more correlated data can never be worth more than 5 independent observations.`],
    [3, R`Prove $\sum_i (X_i - \bar X)^2 = \sum_i (X_i - \mu)^2 - n(\bar X - \mu)^2$.`, R`Write $X_i - \mu = (X_i - \bar X) + (\bar X - \mu)$ and use $\sum(X_i - \bar X) = 0$.`, R`$\sum(X_i-\mu)^2 = \sum(X_i - \bar X)^2 + 2(\bar X - \mu)\sum(X_i - \bar X) + n(\bar X-\mu)^2$. The middle sum is 0, which rearranges to the identity.`],
    [3, R`Data: $10^8 + 1$, $10^8 + 2$, $10^8 + 3$. Find $s^2$ safely and explain what goes wrong with $\frac{n}{n-1}(\overline{x^2} - \bar x^2)$ in floating point.`, R`Shift by $10^8$.`, R`Shifted data 1, 2, 3 give $s^2 = 1$ (variance is shift-invariant). Raw form: $\overline{x^2} \approx 10^{16}$ and $\bar x^2 \approx 10^{16}$; double precision keeps about 16 significant digits, so their true difference $2/3$ is at the level of rounding error and may come out as 0, a wrong positive value, or even negative.`],
    [3, R`Points $(1,0)$, $(0,2)$, $(2,4)$ have $C = \begin{bmatrix} 1 & 1 \\ 1 & 4 \end{bmatrix}$. Find the sample variance of $x + y$ two ways.`, R`$\mathbf a = (1,1)$, or compute $x+y$ directly.`, R`$\mathbf a^TC\mathbf a = 1 + 2 + 4 = 7$. Directly: $x+y = 1, 2, 6$, mean 3, $(4 + 1 + 9)/2 = 7$ ✓.`],
    [4, R`Prove that $C = BB^T/(n-1)$ is positive semidefinite and that $\mathrm{rank}(C) \le n - 1$.`, R`Write $\mathbf a^TC\mathbf a$ as a sum of squares. For the rank, use $B\mathbf 1 = \mathbf 0$.`, R`$\mathbf a^TC\mathbf a = \frac{1}{n-1}\|B^T\mathbf a\|^2 = \frac{1}{n-1}\sum_i(\mathbf a^T\mathbf b_i)^2 \ge 0$. The columns of $B$ sum to zero ($B\mathbf 1 = \mathbf 0$), so they are linearly dependent and span at most $n-1$ dimensions: $\mathrm{rank}(B) \le n-1$, and $\mathrm{rank}(BB^T) = \mathrm{rank}(B)$. Also $\mathrm{rank} \le d$ since $C$ is $d\times d$.`],
    [4, R`Show that $n$ equicorrelated variables with variance $\sigma^2 \gt 0$ must have $\rho \ge -1/(n-1)$.`, R`$\mathrm{Var}(\sum X_i) \ge 0$.`, R`$\mathrm{Var}(\sum X_i) = n\sigma^2 + n(n-1)\rho\sigma^2 = n\sigma^2[1 + (n-1)\rho] \ge 0$, so $\rho \ge -1/(n-1)$. Equality means $\sum X_i$ is constant, e.g. deviations from a fixed total.`],
    [4, R`<b>Shrinkage covariance.</b> With $n = 3$ observations in $d = 5$ dimensions, $C$ has rank at most 2 and cannot be inverted (needed, e.g., for Gaussian classifiers or Mahalanobis distance). Show that $C_\lambda = (1-\lambda)C + \lambda\,\frac{\mathrm{tr}\,C}{d} I$ is invertible for $0 \lt \lambda \le 1$ whenever $\mathrm{tr}\,C \gt 0$.`, R`Eigenvalues of $C$ are $\ge 0$; adding a multiple of $I$ shifts every eigenvalue.`, R`If $C\mathbf v = \mu\mathbf v$ with $\mu \ge 0$, then $C_\lambda\mathbf v = \big((1-\lambda)\mu + \lambda\,\mathrm{tr}C/d\big)\mathbf v$. Each eigenvalue is at least $\lambda\,\mathrm{tr}C/d \gt 0$, so $C_\lambda$ is positive definite and invertible. Ledoit–Wolf chooses $\lambda$ from the data to minimise the expected squared error, a matrix version of the bias–variance trade-off in Chapter 1.`],
    [4, R`Prove $E[C] = \Sigma$ for IID vectors with mean $\boldsymbol\mu$ and covariance $\Sigma$.`, R`Use the vector version of the residual identity: $\sum \mathbf b_i\mathbf b_i^T = \sum(\mathbf a_i - \boldsymbol\mu)(\mathbf a_i - \boldsymbol\mu)^T - n(\mathbf m - \boldsymbol\mu)(\mathbf m - \boldsymbol\mu)^T$.`, R`Expectations: the first sum gives $n\Sigma$; $\mathrm{Cov}(\mathbf m) = \Sigma/n$, so the second gives $n\cdot\Sigma/n = \Sigma$. Hence $E[\sum\mathbf b_i\mathbf b_i^T] = (n-1)\Sigma$ and $E[C] = \Sigma$. Each entry is the scalar argument applied to a pair of coordinates.`]
  ]
});
}
