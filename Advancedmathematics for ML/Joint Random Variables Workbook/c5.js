{
COURSE.push({
  id: 'c5', num: '5', title: 'Normal combinations', blurb: 'Normal probabilities with the Φ table, exact laws for sums and means of independent normals, standard errors, and the normal approximation to a binomial count.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The normal curve and standardizing', goal: 'Turn any normal probability into a standard normal one using a z-score.', b: [
      ['p', R`A <b>normal</b> variable $W\sim N(\mu,\sigma^2)$ has the bell-shaped density centred at $\mu$ with spread $\sigma$. Every normal is a stretched and shifted copy of the <b>standard normal</b> $Z\sim N(0,1)$: $W=\mu+\sigma Z$. So one table of $\Phi(z)=P(Z\le z)$ answers every normal question. The <b>z-score</b> $z=(w-\mu)/\sigma$ counts how many standard deviations $w$ sits from the mean.`],
      ['an', R`One master stencil of the bell curve. To draw any normal, slide the stencil to $\mu$ and stretch it by $\sigma$. To read any normal probability, undo the slide and stretch and read the master stencil.`],
      ['rule', 'Standardizing', R`For $W\sim N(\mu,\sigma^2)$ with $\sigma\gt0$: $$P(W\le w)=\Phi\!\left(\frac{w-\mu}{\sigma}\right).$$ Useful values: $\Phi(0)=0.5$, $\Phi(1)\approx0.8413$, $\Phi(1.5)\approx0.9332$, $\Phi(1.645)\approx0.95$, $\Phi(1.96)\approx0.975$, $\Phi(2)\approx0.9772$, $\Phi(3)\approx0.9987$. Symmetry: $\Phi(-z)=1-\Phi(z)$.`],
      ['viz', 'normcurve', 'IQ-style scores N(100, 15²). Move the ends of the shaded interval, or change μ and σ, and read the probability.', { mode: 'area', mu: 100, sg: 15, l: 40, u: 130, xr: [40, 160], st: 1.5 }],
      ['ex', 'Below a score', R`$W\sim N(100,15^2)$. Find $P(W\lt130)$.`, [
        R`$z=(130-100)/15=2$.`,
        R`$P(W\lt130)=\Phi(2)\approx0.977$.`,
        R`(For a continuous variable, $\lt$ and $\le$ give the same probability.)`]],
      ['trap', R`Dividing by the variance: $(130-100)/225$ is not a z-score. Standardize with the standard deviation $\sigma$.`],
      ['ck', { k: 'num', q: R`$W\sim N(100,15^2)$. What is the z-score of $127$?`, a: 1.8,
        hint: R`$(w-\mu)/\sigma$.`,
        sol: R`$27/15=1.8$.`,
        miss: [[0.12, R`Divide by $\sigma=15$, not $\sigma^2=225$.`]] }],
      ['ck', { k: 'num', q: R`$W\sim N(100,15^2)$. Find $P(W\lt130)$ to 3 decimal places.`, a: 0.97725,
        hint: R`$z=2$.`,
        sol: R`$\Phi(2)\approx0.977$.`,
        miss: [[0.02275, R`That is the upper tail $P(W\gt130)$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Interval and tail probabilities', goal: 'Compute normal probabilities between two values and in a tail.', b: [
      ['p', R`The probability of an interval is the CDF at the top minus the CDF at the bottom. Upper tails are $1$ minus a CDF. Negative z-scores use symmetry.`],
      ['an', R`The area between two fence posts under the bell: the area left of the far post minus the area left of the near post.`],
      ['rule', 'Normal interval probability', R`$$P(l\lt W\lt u)=\Phi\!\left(\frac{u-\mu}{\sigma}\right)-\Phi\!\left(\frac{l-\mu}{\sigma}\right).$$ Exact model probabilities, approximate models and rounded table values are three different things; say which you report.`],
      ['ex', 'Within one standard deviation', R`$W\sim N(100,15^2)$. Find $P(85\lt W\lt115)$.`, [
        R`z-scores: $-1$ and $1$.`,
        R`$\Phi(1)-\Phi(-1)=\Phi(1)-(1-\Phi(1))=2\Phi(1)-1$.`,
        R`$2(0.8413)-1\approx0.683$. About two thirds of a normal lies within one SD; about $95\%$ within $1.96$ SD.`]],
      ['trap', R`Reporting $\Phi(1)=0.841$ for the interval. That is everything below $115$, including the far left tail.`],
      ['ck', { k: 'num', q: R`$W\sim N(100,15^2)$. Find $P(85\lt W\lt115)$ to 3 decimal places.`, a: 0.682689,
        hint: R`$2\Phi(1)-1$.`,
        sol: R`$2(0.84134)-1\approx0.683$.`,
        miss: [[0.841345, R`Subtract $\Phi(-1)$ to remove everything below $85$.`]] }],
      ['ck', { k: 'num', q: R`$W\sim N(100,15^2)$. Find $P(W\gt122.5)$ to 3 decimal places.`, a: 1 - 0.933193,
        hint: R`$z=1.5$; upper tail.`,
        sol: R`$1-\Phi(1.5)\approx1-0.9332=0.067$.`,
        miss: [[0.933193, R`That is $P(W\lt122.5)$. Take $1$ minus it.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Going backwards: percentiles', goal: 'Find the value that cuts off a given probability in a normal distribution.', b: [
      ['p', R`Sometimes the probability is given and the cutoff is wanted: "what score is the top $5\%$?" Find the z-value with the right area to its left, then undo the standardization: $w=\mu+z\sigma$.`],
      ['an', R`Reading the stencil the other way: mark the area you want on the master curve, find where that mark sits, then slide and stretch back to the real scale.`],
      ['rule', 'Normal quantiles', R`The $q$-quantile of $N(\mu,\sigma^2)$ is $\mu+z_q\sigma$ with $\Phi(z_q)=q$. Common values: $z_{0.90}\approx1.2816$, $z_{0.95}\approx1.645$, $z_{0.975}\approx1.96$, $z_{0.99}\approx2.326$. Lower quantiles use $z_{1-q}=-z_q$.`],
      ['ex', 'Top five percent', R`Scores $\sim N(70,8^2)$. Find the cutoff for the top $5\%$.`, [
        R`Top $5\%$ means $95\%$ below: $z=1.645$.`,
        R`$w=70+1.645\cdot8\approx83.16$.`]],
      ['trap', R`Using $z_{0.95}$ for a two-sided $95\%$ interval. "$95\%$ in the middle" leaves $2.5\%$ in each tail, so it needs $z_{0.975}=1.96$.`],
      ['ck', { k: 'num', q: R`$W\sim N(100,15^2)$. Find the cutoff for the top $2.5\%$.`, a: 129.4,
        hint: R`$z_{0.975}=1.96$.`,
        sol: R`$100+1.96\cdot15=129.4$.`,
        miss: [[70.6, R`That is the bottom $2.5\%$. The top uses $+1.96$.`], [124.675, R`$1.645$ cuts off the top $5\%$, not $2.5\%$.`]] }],
      ['ck', { k: 'num', q: R`Scores $\sim N(70,8^2)$. Find the 95th percentile.`, a: 83.16,
        hint: R`$70+1.645\cdot8$.`,
        sol: R`$83.16$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Combining two independent normals', goal: 'Find the exact distribution of aX + bY + c for independent normals and use it for a comparison.', b: [
      ['p', R`A weighted sum of <b>independent</b> normals is again normal. Its mean comes from linearity, its variance from the independent-variance rule (coefficients squared). That turns questions like "is $X$ bigger than $Y$?" into a single normal probability.`],
      ['an', R`Two bells pressed together stay a bell. The new bell's centre is where the weighted centres land; its width adds like the sides of a right triangle.`],
      ['rule', 'Independent normal pair', R`If $X\sim N(\mu_X,\sigma_X^2)$ and $Y\sim N(\mu_Y,\sigma_Y^2)$ are independent: $$aX+bY+c\sim N\big(a\mu_X+b\mu_Y+c,\ a^2\sigma_X^2+b^2\sigma_Y^2\big).$$ A zero-variance output is a constant. Normal marginals alone are not enough (lesson 11).`],
      ['ex', 'Which is bigger?', R`$X\sim N(10,4)$ and $Y\sim N(6,9)$, independent. Find $P(X\gt Y)$.`, [
        R`$D=X-Y\sim N(10-6,\ 4+9)=N(4,13)$.`,
        R`$P(D\gt0)=1-\Phi\big((0-4)/\sqrt{13}\big)=\Phi(4/\sqrt{13})$.`,
        R`$4/\sqrt{13}\approx1.109$, so $P\approx0.866$.`]],
      ['trap', R`Adding standard deviations: $2+3=5$ would give $\Phi(0.8)\approx0.79$. Variances add, not SDs: the SD of $D$ is $\sqrt{13}\approx3.61$.`],
      ['ck', { k: 'num', q: R`$X\sim N(10,4)$, $Y\sim N(6,9)$ independent. Find $P(X\gt Y)$ to 2 decimal places.`, a: 0.86638,
        hint: R`$X-Y\sim N(4,13)$.`,
        sol: R`$\Phi(4/\sqrt{13})=\Phi(1.109)\approx0.87$.`,
        miss: [[0.788145, R`You added standard deviations ($2+3$). Add variances: SD $=\sqrt{13}$.`]] }],
      ['ck', { k: 'num', q: R`Same $X,Y$: find $\mathrm{Var}(2X-Y+1)$.`, a: 25,
        hint: R`$2^2\cdot4+(-1)^2\cdot9$.`,
        sol: R`$16+9=25$, so $2X-Y+1\sim N(15,25)$.`,
        miss: [[7, R`$(-1)^2=1$: variances add.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Many independent normals, and copies versus observations', goal: 'Find the law of a sum of several independent normals and distinguish n observations from n copies.', b: [
      ['p', R`The two-variable rule extends to any number of mutually independent normals. One subtle point: $X_1+X_2+X_3+X_4$ (four different observations) is not the same as $4X$ (one observation counted four times). Their means agree but their variances do not.`],
      ['an', R`Four separate parcels on a scale versus one parcel weighed and multiplied by four. Separate parcels' errors partly cancel; multiplying one parcel's error by four quadruples it.`],
      ['rule', 'Several independent normals', R`For mutually independent $X_i\sim N(\mu_i,\sigma_i^2)$: $$\sum_ia_iX_i\sim N\Big(\sum_ia_i\mu_i,\ \sum_ia_i^2\sigma_i^2\Big).$$ Four i.i.d. copies: $\sum X_i\sim N(4\mu,4\sigma^2)$, but $4X\sim N(4\mu,16\sigma^2)$.`],
      ['ex', 'Four boxes on a pallet', R`Each box weighs $N(20,1.5^2)$ kg, independently. Find $P(\text{total}\gt83)$.`, [
        R`Total $\sim N(80,\ 4\cdot2.25)=N(80,9)$, SD $3$.`,
        R`$z=(83-80)/3=1$.`,
        R`$P=1-\Phi(1)\approx0.159$.`]],
      ['trap', R`Modelling the total as $4X$: that gives SD $6$ and $P=1-\Phi(0.5)\approx0.31$, roughly double the truth.`],
      ['ck', { k: 'num', q: R`Four independent boxes, each $N(20,1.5^2)$. Find $P(\text{total}\gt83)$ to 3 decimal places.`, a: 1 - 0.841345,
        hint: R`Total SD is $\sqrt{4\cdot2.25}=3$.`,
        sol: R`$1-\Phi(1)\approx0.159$.`,
        miss: [[1 - 0.691462, R`That treats the total as $4X$ (SD $6$). Independent boxes give SD $3$.`]] }],
      ['ck', { k: 'choice', q: R`$X_1,X_2$ are i.i.d. $N(\mu,\sigma^2)$. Which is true?`, o: [
        [R`$X_1+X_2\sim N(2\mu,2\sigma^2)$ and $2X_1\sim N(2\mu,4\sigma^2)$`, true, R`Independent terms add variances; scaling one term squares the factor.`],
        [R`$X_1+X_2$ and $2X_1$ have the same distribution`, false, R`Same mean, different variances.`],
        [R`$X_1+X_2\sim N(2\mu,4\sigma^2)$`, false, R`That is the law of $2X_1$.`]],
        hint: R`Compute both variances.`,
        sol: R`$\mathrm{Var}(X_1+X_2)=2\sigma^2$, $\mathrm{Var}(2X_1)=4\sigma^2$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'The mean of a normal sample is exactly normal', goal: 'Use the exact laws of the sum and the mean of i.i.d. normal observations.', b: [
      ['p', R`For $n$ independent observations from $N(\mu,\sigma^2)$, the sum and the mean are exactly normal, for every $n\ge1$. This is not an approximation and needs no large $n$; it is the several-normals rule with $a_i=1$ or $a_i=1/n$.`],
      ['an', R`Averaging many thermometer readings in a room: the average is still bell-shaped around the true temperature, just narrower.`],
      ['rule', 'I.i.d. normal sum and mean', R`$$S_n\sim N(n\mu,\ n\sigma^2),\qquad \bar X\sim N\!\left(\mu,\ \frac{\sigma^2}{n}\right).$$ Exact finite-sample laws, not central-limit approximations.`],
      ['viz', 'normcurve', 'Shaded: P(X̄ > 54) when μ = 50, σ = 10. Slide n and watch the tail shrink.', { mode: 'mean', n: 25, sg: 10, mu: 50, c: 54 }],
      ['ex', 'A tail for the mean', R`$n=25$ readings from $N(50,10^2)$. Find $P(\bar X\gt54)$.`, [
        R`$\mathrm{SD}(\bar X)=10/\sqrt{25}=2$.`,
        R`$z=(54-50)/2=2$.`,
        R`$P=1-\Phi(2)\approx0.023$.`]],
      ['trap', R`Standardizing the mean with $\sigma$ instead of $\sigma/\sqrt n$: $z=0.4$ would give $0.34$, wildly too large.`],
      ['ck', { k: 'num', q: R`$n=25$ from $N(50,10^2)$. Find $P(\bar X\gt54)$ to 3 decimal places.`, a: 0.02275,
        hint: R`Use $\mathrm{SD}(\bar X)=2$.`,
        sol: R`$1-\Phi(2)\approx0.023$.`,
        miss: [[1 - 0.655422, R`That standardizes with $\sigma=10$. The mean has SD $\sigma/\sqrt n=2$.`]] }],
      ['ck', { k: 'num', q: R`$n=25$ from $N(50,10^2)$. Find the standard deviation of the sum $S_{25}$.`, a: 50,
        hint: R`$\mathrm{Var}(S_n)=n\sigma^2$.`,
        sol: R`$\sqrt{25\cdot100}=50$.`,
        miss: [[250, R`$250$ is $n\sigma$. Take $\sqrt{n}\,\sigma$.`], [2500, R`That is the variance.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Standard error, and errors that do not average out', goal: 'Compute the standard error of a mean and add the effect of a shared error.', b: [
      ['p', R`The formula $\mathrm{SD}(\bar X)=\sigma/\sqrt n$ only needs independent readings with finite variance; normality is not required for it. Normality adds the exact bell shape. If all readings share a common error (the same miscalibrated instrument), that error does not shrink with $n$.`],
      ['an', R`Many scouts estimating a distance with the same faulty map. Their personal errors average out, but every one of them inherits the map's error.`],
      ['rule', 'Standard error and shared errors', R`I.i.d. readings: $\mathrm{SD}(\bar X)=\sigma/\sqrt n$. If $X_i=\mu+B+\varepsilon_i$ with a shared $B$ (variance $\sigma_B^2$) independent of i.i.d. $\varepsilon_i$ (variance $\sigma^2$): $$\mathrm{Var}(\bar X)=\sigma_B^2+\frac{\sigma^2}{n}.$$`],
      ['ex', 'A miscalibrated instrument', R`$\sigma_B^2=1$, $\sigma^2=16$, $n=16$.`, [
        R`Shared part: $1$. Averaged part: $16/16=1$.`,
        R`$\mathrm{Var}(\bar X)=2$, $\mathrm{SD}\approx1.41$.`,
        R`With $n=\infty$ it would still be $1$: only recalibration helps.`]],
      ['trap', R`Assuming normality is needed for $\sigma/\sqrt n$. It only needs independence (or zero covariances) and a common variance.`],
      ['ck', { k: 'num', q: R`$\sigma_B^2=1$, $\sigma^2=16$, $n=16$. Find $\mathrm{Var}(\bar X)$.`, a: 2,
        hint: R`Shared variance plus averaged variance.`,
        sol: R`$1+16/16=2$.`,
        miss: [[1, R`Include the shared error $\sigma_B^2=1$.`], [17 / 16, R`The shared $B$ is not divided by $n$.`]] }],
      ['ck', { k: 'num', q: R`Independent readings with $\sigma=8$, $n=64$. Find the standard error of the mean.`, a: 1,
        hint: R`$\sigma/\sqrt n$.`,
        sol: R`$8/8=1$.`,
        miss: [[0.125, R`Divide by $\sqrt{64}=8$, not $64$.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Normal approximation to a binomial', goal: 'Approximate a binomial count by a normal with the same mean and variance.', b: [
      ['p', R`A binomial count $X\sim\mathrm{Bin}(n,p)$ is a sum of $n$ independent $0/1$ trials. By the central limit theorem, for large $n$ and fixed $0\lt p\lt1$ its shape is close to a normal with the same mean $np$ and variance $np(1-p)$. The count itself stays discrete.`],
      ['an', R`A staircase seen from far away looks like a smooth ramp. The binomial's bars are the stairs, the normal curve is the ramp.`],
      ['rule', 'Normal approximation', R`$$X\sim\mathrm{Bin}(n,p)\ \approx\ Y\sim N\big(np,\ np(1-p)\big).$$ A common rule of thumb asks for $np\ge10$ and $n(1-p)\ge10$; it is a heuristic, not a guarantee.`],
      ['viz', 'normcurve', 'Bars: exact binomial. Blue curve: the approximating normal. Push p toward 0 or n down and watch the fit worsen.', { mode: 'binom', n: 100, p: 0.5, a: 45, b: 55 }],
      ['ex', 'Mean and spread of a count', R`$X\sim\mathrm{Bin}(100,0.5)$.`, [
        R`$np=50$.`,
        R`$np(1-p)=25$, SD $5$.`,
        R`So $X\approx N(50,25)$; both $np$ and $n(1-p)$ are $50\ge10$ ✓.`]],
      ['trap', R`Using $np$ as the variance. The variance is $np(1-p)$, always smaller than the mean.`],
      ['ck', { k: 'num', q: R`$X\sim\mathrm{Bin}(400,0.1)$. Find the standard deviation of the approximating normal.`, a: 6,
        hint: R`$\sqrt{np(1-p)}$.`,
        sol: R`$\sqrt{400\cdot0.1\cdot0.9}=\sqrt{36}=6$.`,
        miss: [[36, R`$36$ is the variance.`], [Math.sqrt(40), R`Include the factor $(1-p)=0.9$.`]] }],
      ['ck', { k: 'choice', q: R`For which binomial is the normal approximation most trustworthy?`, o: [
        [R`$\mathrm{Bin}(200,0.4)$`, true, R`$np=80$ and $n(1-p)=120$: both large.`],
        [R`$\mathrm{Bin}(20,0.05)$`, false, R`$np=1$: the distribution is heavily skewed.`],
        [R`$\mathrm{Bin}(1000,0.002)$`, false, R`$np=2$: still skewed; a Poisson model fits better.`]],
        hint: R`Check $np$ and $n(1-p)$.`,
        sol: R`Only $\mathrm{Bin}(200,0.4)$ has both expected counts well above $10$.` }]
    ]},
    { id: 'l9', lv: 3, title: 'The continuity correction', goal: 'Convert an integer event into a normal interval with the half-unit correction.', b: [
      ['p', R`Each integer $k$ is a bar from $k-\tfrac12$ to $k+\tfrac12$. To approximate the bars for $a,a+1,\dots,b$, take the normal area from $a-\tfrac12$ to $b+\tfrac12$. First rewrite strict inequalities in terms of the integers they include: $X\gt k$ starts at $k+1$, so its boundary is $k+\tfrac12$.`],
      ['an', R`Each bar is a brick of width $1$ centred on its integer. To cover bricks $45$ through $55$ with a smooth sheet, the sheet must reach from the left edge of brick $45$ to the right edge of brick $55$.`],
      ['rule', 'Continuity correction', R`For integers $a\le b$: $$P(a\le X\le b)\approx P\big(a-\tfrac12\lt Y\lt b+\tfrac12\big).$$ $P(X\gt k)=P(X\ge k+1)\approx P(Y\gt k+\tfrac12)$, and $P(X=k)\approx P(k-\tfrac12\lt Y\lt k+\tfrac12)$.`],
      ['ex', 'Between 45 and 55 heads', R`$X\sim\mathrm{Bin}(100,0.5)$, $Y\sim N(50,25)$. Find $P(45\le X\le55)$.`, [
        R`Boundaries $44.5$ and $55.5$: z-scores $\mp1.1$.`,
        R`$2\Phi(1.1)-1\approx2(0.8643)-1=0.7287$.`,
        R`The exact binomial value is $0.7287$ too. Without the correction ($z=\pm1$) you would get $0.683$.`]],
      ['trap', R`Correcting in the wrong direction for a strict inequality. $X\gt55$ means $X\ge56$, so the boundary is $55.5$, not $56.5$.`],
      ['ck', { k: 'num', q: R`$X\sim\mathrm{Bin}(100,0.5)$. Approximate $P(X\gt55)$ to 3 decimal places.`, a: 1 - 0.864334,
        hint: R`Boundary $55.5$, z-score $1.1$.`,
        sol: R`$1-\Phi(1.1)\approx0.136$.`,
        miss: [[1 - 0.841345, R`That skips the correction ($z=1$).`], [1 - 0.903200, R`$X\gt55$ starts at $56$, whose lower edge is $55.5$, not $56.5$.`]] }],
      ['ck', { k: 'num', q: R`$X\sim\mathrm{Bin}(100,0.5)$. Approximate $P(X=50)$ to 3 decimal places.`, a: 2 * 0.539828 - 1,
        hint: R`Interval $49.5$ to $50.5$: z-scores $\pm0.1$.`,
        sol: R`$2\Phi(0.1)-1\approx0.080$ (exact: $0.0796$). Without a correction the normal would say $0$.`,
        miss: [[0, R`A continuous model gives a single point probability $0$; the correction widens it to a bar.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Exact, approximate and rounded', goal: 'Judge when the normal approximation fails and what to use instead.', b: [
      ['p', R`The normal approximation's error shrinks like $1/\sqrt{n}$ for fixed $p$, but it is worst in the tails and when the distribution is skewed (small $np$ or small $n(1-p)$). There, compute the binomial exactly or use a Poisson model with mean $np$.`],
      ['an', R`A smooth ramp is a fine stand-in for a long gentle staircase, but a poor stand-in for a short steep one that starts at a wall.`],
      ['rule', 'Three different numbers', R`Exact model probability (the binomial sum), approximating-model probability (the normal area), and rounded table output are distinct. For rare events ($n$ large, $p$ small, $np$ moderate), $\mathrm{Bin}(n,p)\approx\mathrm{Poisson}(np)$, with $P(X=k)\approx e^{-np}(np)^k/k!$.`],
      ['ex', 'A skewed count', R`$X\sim\mathrm{Bin}(20,0.05)$. Find $P(X=0)$ three ways.`, [
        R`Exact: $0.95^{20}\approx0.358$.`,
        R`Poisson with mean $1$: $e^{-1}\approx0.368$, close.`,
        R`Normal $N(1,0.95)$ with correction: $\Phi\big((0.5-1)/\sqrt{0.95}\big)=\Phi(-0.513)\approx0.304$, noticeably off.`]],
      ['trap', R`Reporting four decimal places from an approximation whose error is in the second decimal. Precision of the arithmetic is not accuracy of the model.`],
      ['ck', { k: 'num', q: R`$X\sim\mathrm{Bin}(20,0.05)$. Find the exact $P(X=0)$ to 3 decimal places.`, a: Math.pow(0.95, 20),
        hint: R`All $20$ trials fail.`,
        sol: R`$0.95^{20}\approx0.358$.`,
        miss: [[Math.exp(-1), R`That is the Poisson approximation, not the exact value.`]] }],
      ['ck', { k: 'choice', q: R`Approximately how much smaller does the worst-case normal-approximation error get when $n$ grows from $100$ to $400$ (fixed $p$)?`, o: [
        [R`About half`, true, R`The error scales like $1/\sqrt n$, and $\sqrt{400/100}=2$.`],
        [R`About a quarter`, false, R`That would be $1/n$ scaling.`],
        [R`It does not change`, false, R`More trials make the staircase finer.`]],
        hint: R`Berry–Esseen: error of order $1/\sqrt n$.`,
        sol: R`Quadrupling $n$ halves the error bound.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Why normals add to normals, and when they do not', goal: 'Prove closure of independent normals under addition and see why normal marginals alone are not enough.', b: [
      ['p', R`The <b>moment generating function</b> $M_X(t)=E[e^{tX}]$ identifies a distribution. For $N(\mu,\sigma^2)$ it is $e^{\mu t+\sigma^2t^2/2}$. For independent variables, $M_{X+Y}=M_XM_Y$ (products under independence), and multiplying two such exponentials gives another of the same form. Remove independence and the conclusion can fail even when each variable is normal.`],
      ['an', R`Two bells added with the same random shuffle each time stay a bell. But if one bell is secretly a mirror image of the other half the time, their sum can collapse to a spike.`],
      ['rule', 'Closure and its limits', R`Independent $X\sim N(\mu_1,\sigma_1^2)$, $Y\sim N(\mu_2,\sigma_2^2)$: $$M_{X+Y}(t)=e^{(\mu_1+\mu_2)t+(\sigma_1^2+\sigma_2^2)t^2/2},$$ the MGF of $N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2)$. Counterexample without joint normality: $X\sim N(0,1)$, $S=\pm1$ with probability $\tfrac12$ independent of $X$, and $Y=SX$. Then $Y\sim N(0,1)$, $\mathrm{Cov}(X,Y)=0$, but $X+Y=0$ whenever $S=-1$.`],
      ['ex', 'The random-sign pair', R`Check the claims about $Y=SX$.`, [
        R`$Y\sim N(0,1)$: flipping the sign of a symmetric variable does not change its law.`,
        R`$\mathrm{Cov}(X,Y)=E[SX^2]=E[S]E[X^2]=0$.`,
        R`$P(X+Y=0)\ge P(S=-1)=\tfrac12$: a point mass, so $X+Y$ is not normal, and $X,Y$ are dependent ($|Y|=|X|$).`]],
      ['trap', R`"Each variable is normal and they are uncorrelated, so they are independent and their sum is normal." Both conclusions need <b>joint</b> normality (chapter 6).`],
      ['ck', { k: 'num', q: R`In the random-sign example, find $P(X+Y=0)$.`, a: 0.5,
        hint: R`When $S=-1$, $Y=-X$.`,
        sol: R`$X+Y=(1+S)X$ is $0$ exactly when $S=-1$ (or $X=0$, probability $0$): $P=\tfrac12$.`,
        miss: [[0, R`A normal sum would give $0$, but here half the time $Y=-X$.`]] }],
      ['ck', { k: 'num', q: R`$X\sim N(1,2)$ and $Y\sim N(3,4)$ are independent. The MGF of $X+Y$ is $e^{mt+vt^2/2}$. Find $v$.`, a: 6,
        hint: R`Multiply the two MGFs.`,
        sol: R`Exponents add: $v=2+4=6$ (and $m=4$).` }]
    ]},
    { id: 'l12', lv: 4, title: 'Planning sample sizes and comparing two groups', goal: 'Size an experiment for a target margin of error and find the spread of a difference of two sample means.', b: [
      ['p', R`Two everyday uses of normal combinations. <b>Sample size</b>: a $95\%$ margin of error for a mean is $1.96\,\sigma/\sqrt n$; solve for $n$. <b>Comparing groups</b> (an A/B test, or two models evaluated on separate data): $\bar X_A-\bar X_B$ is a difference of independent means, so its variance is the sum of their variances.`],
      ['an', R`Buying a ruler: decide how fine the markings must be, then pay for enough samples to reach that fineness. Comparing two rulers, both of their wobbles add.`],
      ['rule', 'Planning and comparing', R`$$n\ \ge\ \left(\frac{1.96\,\sigma}{E}\right)^2\quad\text{(round up)},\qquad \bar X_A-\bar X_B\sim N\!\left(\mu_A-\mu_B,\ \frac{\sigma_A^2}{n_A}+\frac{\sigma_B^2}{n_B}\right).$$ The second law is exact for normal data and approximate (CLT) otherwise.`],
      ['ex', 'How many measurements?', R`$\sigma=15$; you want a $95\%$ margin of error $E=3$.`, [
        R`$1.96\cdot15/3=9.8$.`,
        R`$n\ge9.8^2=96.04$, so $n=97$.`]],
      ['p', R`In machine learning the same arithmetic explains why test-set accuracy differences of a fraction of a percent are often noise, and why minibatch gradients get less noisy as the batch size $B$ grows (variance proportional to $1/B$, if examples are independent).`],
      ['trap', R`Rounding $96.04$ down to $96$. A sample size must meet the requirement, so always round up.`],
      ['ck', { k: 'num', q: R`$\sigma=15$, target $95\%$ margin $E=3$. Find the smallest $n$.`, a: 97,
        hint: R`$(1.96\cdot15/3)^2$, then round up.`,
        sol: R`$9.8^2=96.04$, so $n=97$.`,
        miss: [[96, R`Round up: $96$ gives a margin slightly above $3$.`], [25, R`Use $1.96$, not $1$: $(15/3)^2=25$ is a one-SD margin.`]] }],
      ['ck', { k: 'num', q: R`Two groups, each with $\sigma=10$ and $50$ independent observations. Find $\mathrm{SD}(\bar X_A-\bar X_B)$.`, a: 2,
        hint: R`$\sqrt{100/50+100/50}$.`,
        sol: R`$\sqrt{2+2}=2$.`,
        miss: [[0, R`Differences of independent means add variances; they do not cancel.`], [Math.sqrt(2), R`Both groups contribute $100/50=2$; the total variance is $4$.`]] }]
    ]}
  ],
  practice: [
    [1, R`$W\sim N(64,4^2)$. Find $P(60\lt W\lt72)$.`, R`z-scores $-1$ and $2$.`, R`$\Phi(2)-\Phi(-1)=0.9772-0.1587=0.8186$.`],
    [1, R`$W\sim N(64,4^2)$. Find the cutoff for the top $10\%$.`, R`$z_{0.90}\approx1.2816$.`, R`$64+1.2816\cdot4\approx69.13$.`],
    [2, R`$X\sim N(3,1)$ and $Y\sim N(5,4)$ are independent. Give the law of $2X+Y-4$.`, R`Linearity for the mean, squared coefficients for the variance.`, R`Mean $6+5-4=7$, variance $4\cdot1+4=8$: $N(7,8)$.`],
    [2, R`An elevator holds $12$ people whose weights are independent $N(80,10^2)$ kg. Its limit is $1000$ kg. Find $P(\text{overload})$.`, R`Total $\sim N(960,1200)$.`, R`SD $=\sqrt{1200}\approx34.64$; $z=40/34.64\approx1.155$; $P\approx1-\Phi(1.155)\approx0.124$.`],
    [2, R`$X\sim\mathrm{Bin}(200,0.3)$. Approximate $P(X\le50)$ with the continuity correction.`, R`Mean $60$, variance $42$.`, R`$z=(50.5-60)/\sqrt{42}\approx-1.466$; $P\approx\Phi(-1.466)\approx0.071$.`],
    [3, R`A fair coin is tossed $400$ times. Approximate $P(\text{at least }220\text{ heads})$.`, R`"At least $220$" starts at $220$; boundary $219.5$.`, R`Mean $200$, SD $10$; $z=1.95$; $P\approx1-\Phi(1.95)\approx0.026$.`],
    [3, R`$n=16$ readings from $N(\mu,64)$. Find $P(|\bar X-\mu|\lt3)$.`, R`$\mathrm{SD}(\bar X)=2$.`, R`$z=\pm1.5$: $2\Phi(1.5)-1\approx0.866$.`],
    [3, R`Two independent unbiased readings of $\theta$: $X_1\sim N(\theta,4)$ and $X_2\sim N(\theta,1)$. Which weights $w,1-w$ give the most precise combination, and what is its variance?`, R`Minimize $w^2\cdot4+(1-w)^2\cdot1$.`, R`Derivative: $8w-2(1-w)=0$, $w=0.2$. Variance $0.04\cdot4+0.64\cdot1=0.8$, better than either reading. Inverse-variance weighting.`],
    [4, R`Prove with MGFs that $\sum a_iX_i\sim N(\sum a_i\mu_i,\sum a_i^2\sigma_i^2)$ for mutually independent normals.`, R`$M_{aX}(t)=M_X(at)$ and products under independence.`, R`$M_{\sum a_iX_i}(t)=\prod_iM_{X_i}(a_it)=\prod_ie^{a_i\mu_it+a_i^2\sigma_i^2t^2/2}=e^{(\sum a_i\mu_i)t+(\sum a_i^2\sigma_i^2)t^2/2}$. MGFs that are finite near $0$ determine the law, so the sum is $N(\sum a_i\mu_i,\sum a_i^2\sigma_i^2)$.`],
    [4, R`With $X\sim N(0,1)$, $S=\pm1$ independent, $Y=SX$: show $X$ and $Y$ are uncorrelated but not independent.`, R`Compare $P(|Y|\gt1\mid |X|\lt1)$ with $P(|Y|\gt1)$.`, R`$\mathrm{Cov}=E[S]E[X^2]=0$. But $|Y|=|X|$, so $P(|Y|\gt1\mid|X|\lt1)=0$ while $P(|Y|\gt1)\approx0.317\gt0$. Dependent.`],
    [4, R`Explain why the normal approximation to $\mathrm{Bin}(n,p)$ improves as $n$ grows with $p$ fixed, but fails when $n$ grows with $np=\lambda$ fixed.`, R`Look at the skewness $\frac{1-2p}{\sqrt{np(1-p)}}$.`, R`With $p$ fixed, skewness $\to0$ like $1/\sqrt n$ and the CLT applies; the Berry–Esseen error is of order $1/\sqrt{np(1-p)}$. With $np=\lambda$ fixed, $np(1-p)\to\lambda$ stays bounded, the skewness tends to $1/\sqrt\lambda\ne0$, and the limit is $\mathrm{Poisson}(\lambda)$, not normal.`]
  ]
});
}
