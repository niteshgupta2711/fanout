{
COURSE.push({
  id: 'c6', num: '6', title: 'Discrete distributions', blurb: 'Fanout 10.5. Bernoulli, binomial, discrete uniform and Poisson laws: their masses, cumulative tables, moments and modelling assumptions, then the wider family and count models in machine learning.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Bernoulli: a single yes or no', goal: 'Write the law, mean and variance of a zero-one indicator.', b: [
      ['p', R`A <b>Bernoulli</b> variable $I$ records one yes/no trial: 1 for success (probability $p$), 0 for failure. It is the indicator of an event. Because $0^2 = 0$ and $1^2 = 1$, we have $I^2 = I$, which makes its moments easy.`],
      ['an', R`A light switch that is on with probability $p$. The average reading over many days is the fraction of days it was on.`],
      ['rule', 'Bernoulli coding', R`$$P(I=1) = p,\quad P(I=0) = 1-p,\quad \mathbb E[I] = p,\quad \text{Var}(I) = p(1-p),\qquad 0\le p\le1.$$ Since $I^2 = I$, $\mathbb E[I^2] = p$. Rescaling the nonzero value (e.g. $5I\in\{0,5\}$) leaves the Bernoulli family.`],
      ['viz', 'pmf', 'Slide p. The variance p(1 − p) is largest at p = 0.5 and zero at p = 0 or 1, where the outcome is certain.', { fn: 'ber', p: 0.3, lo: 1, hi: 1 }],
      ['ex', 'Variance from I² = I', R`Show $\text{Var}(I) = p(1-p)$.`, [
        R`$\mathbb E[I^2] = \mathbb E[I] = p$.`,
        R`$\text{Var}(I) = p - p^2 = p(1-p)$.`,
        R`At $p = \frac12$: $\frac14$, the most uncertain a coin can be ✓.`]],
      ['trap', R`Calling $5I$ "Bernoulli with mean $5p$". A Bernoulli variable takes values 0 and 1 only. $5I$ is a scaled Bernoulli with variance $25p(1-p)$.`],
      ['ck', { k: 'num', q: R`$I$ is Bernoulli with $p = 0.3$. Find $\text{Var}(I)$.`, a: 0.21,
        hint: R`$p(1-p)$.`,
        sol: R`$0.3\times0.7 = 0.21$.`,
        miss: [[0.09, R`$p^2 = 0.09$; the variance is $p - p^2$.`], [0.3, R`$0.3$ is the mean.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Counting choices: n choose k', goal: 'Compute binomial coefficients and use their symmetry.', b: [
      ['p', R`$\binom nk$ counts the ways to choose which $k$ of $n$ trials are the successes. It is the number of different success patterns with exactly $k$ successes.`],
      ['an', R`Ten light bulbs in a row, three of them on. $\binom{10}{3}$ counts the different on/off patterns you could see.`],
      ['rule', 'Binomial coefficient', R`$$\binom nk = \frac{n!}{k!\,(n-k)!},\qquad 0! = 1,\qquad \binom nk = \binom n{n-k},\qquad \binom nk = \binom{n-1}{k-1}+\binom{n-1}{k}.$$ The last identity (Pascal's rule) builds Pascal's triangle.`],
      ['ex', 'Choosing 3 of 7', R`Compute $\binom73$.`, [
        R`$\frac{7!}{3!\,4!} = \frac{7\cdot6\cdot5}{3\cdot2\cdot1}$.`,
        R`$= \frac{210}{6} = 35$.`,
        R`Symmetry check: $\binom74 = 35$ too: choosing 3 successes is choosing 4 failures ✓.`]],
      ['trap', R`Forgetting $0! = 1$ and getting $\binom n0 = 0$. There is exactly one way to choose nothing.`],
      ['ck', { k: 'num', q: R`Compute $\binom{10}{3}$.`, a: 120,
        hint: R`$\frac{10\cdot9\cdot8}{3!}$.`,
        sol: R`$720/6 = 120$.`,
        miss: [[720, R`$720$ counts ordered selections; divide by $3! = 6$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'The binomial mass function', goal: 'Compute the probability of exactly k successes in n independent trials.', b: [
      ['p', R`A <b>binomial</b> variable $X$ counts successes in $n$ independent trials, each succeeding with the same probability $p$. Any one pattern with $k$ successes has probability $p^k(1-p)^{n-k}$, and there are $\binom nk$ patterns.`],
      ['an', R`Free throws by a player who scores 70% of the time, shot after shot, unaffected by previous shots. The number scored out of 10 is binomial.`],
      ['rule', 'Binomial mass', R`$X\sim\text{Binomial}(n,p)$, $k = 0,1,\dots,n$: $$P(X=k) = \binom nk p^k(1-p)^{n-k}.$$ Read directly for $0\lt p\lt1$. At $p=0$ or $1$ the law is a point mass at $0$ or $n$; $n=0$ always gives $X=0$.`],
      ['viz', 'pmf', 'Change n and p. With p = 0.5 the bars are symmetric; small p piles mass near 0. Set from = to = 2 to read P(X = 2).', { fn: 'bin', n: 5, p: 0.3, lo: 2, hi: 2 }],
      ['ex', 'Two successes in five', R`$n=5$, $p=0.3$. Find $P(X=2)$.`, [
        R`$\binom52 = 10$ patterns.`,
        R`Each pattern: $0.3^2\cdot0.7^3 = 0.09\times0.343 = 0.03087$.`,
        R`$P(X=2) = 10\times0.03087 = 0.3087$ ✓ (matches the figure).`]],
      ['trap', R`Using the binomial when trials are not independent or $p$ changes, for example drawing without replacement from a small urn. That is the hypergeometric law (lesson 13).`],
      ['ck', { k: 'num', q: R`$n=4$, $p=0.5$. Find $P(X=2)$.`, a: 0.375,
        hint: R`$\binom42/2^4$.`,
        sol: R`$6/16 = 0.375$.`,
        miss: [[0.0625, R`$0.0625$ is one pattern; there are $\binom42 = 6$ patterns.`], [0.5, R`Two of four is the most likely count, but not certain.`]] }],
      ['ck', { k: 'num', q: R`$n = 6$, $p = 0.2$. Find $P(X=0)$ to 4 decimal places.`, a: 0.262144,
        hint: R`All six fail.`,
        sol: R`$0.8^6 = 0.2621$.`,
        miss: [[0.8, R`That is one failure; all six must fail.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Cumulative tables and integer endpoints', goal: 'Get point, tail and range probabilities from a CDF table, and fill gaps in it.', b: [
      ['p', R`For integer-valued variables, a cumulative table $F(k) = P(X\le k)$ answers every question, as long as you shift the endpoints correctly. "At least $a$" excludes everything up to $a-1$.`],
      ['an', R`Floors of a building. "Floors 4 to 7" is everything up to floor 7 minus everything up to floor 3: subtract the floor just below the first one you want.`],
      ['rule', 'Integer endpoints', R`For an integer-valued $X$ and integers $a\le b$: $$P(X=k) = F(k) - F(k-1),\quad P(X\ge a) = 1 - F(a-1),\quad P(a\le X\le b) = F(b) - F(a-1).$$ For a binomial, $F(x) = \sum_{k=0}^{\lfloor x\rfloor}\binom nk p^k(1-p)^{n-k}$ for $0\le x\lt n$. Round the finished total, not each term.`],
      ['ex', 'Binomial(10, 0.3) table', R`Given $F(2) = 0.3828$, $F(3) = 0.6496$.`, [
        R`$P(X = 3) = 0.6496 - 0.3828 = 0.2668$.`,
        R`$P(X\ge 3) = 1 - F(2) = 0.6172$.`,
        R`Check $P(X=3)$ directly: $120\times0.3^3\times0.7^7 = 0.2668$ ✓.`]],
      ['trap', R`$P(X\ge a) = 1 - F(a)$. That throws away the mass at $a$ itself. For continuous laws the two agree; for integer laws they differ by $P(X=a)$.`],
      ['ck', { k: 'num', q: R`Same table. Find $P(X\ge4)$.`, a: 1 - 0.6496,
        hint: R`$1 - F(3)$.`,
        sol: R`$1 - 0.6496 = 0.3504$.`,
        miss: [[1 - 0.3828 - 0.2668 - 0.2001, R`You subtracted $F(4)$; "at least 4" keeps $X=4$.`]] }],
      ['ck', { k: 'num', q: R`A table has $F(3) = 0.6496$ but $F(4)$ is missing. You know $P(X=4) = 0.2001$. Fill in $F(4)$.`, a: 0.8497,
        hint: R`Add the mass at 4 to the previous entry.`,
        sol: R`$0.6496 + 0.2001 = 0.8497$.`,
        miss: [[0.4495, R`Subtracting goes the wrong way: $F$ grows.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Binomial mean and variance', goal: 'Derive and use E[X] = np and Var(X) = np(1 − p).', b: [
      ['p', R`Write $X = I_1 + \cdots + I_n$, a sum of Bernoulli indicators. The mean follows from linearity alone. The variance also needs independence, which makes every cross product $I_iI_j$ ($i\ne j$) have mean $p^2$.`],
      ['an', R`Ten independent coin-operated machines, each paying 1 with probability $p$. The expected payout is $10p$, and because the machines do not influence each other, their uncertainties add.`],
      ['rule', 'Binomial moments', R`$$\mathbb E[X] = np,\qquad \mathbb E[X^2] = np + n(n-1)p^2,$$ $$\text{Var}(X) = np(1-p),\qquad \text{SD}(X) = \sqrt{np(1-p)}.$$ Equal success probabilities suffice for the mean; the second moment uses independence.`],
      ['ex', 'Derive the second moment', R`Expand $X^2 = \big(\sum_i I_i\big)^2$.`, [
        R`$X^2 = \sum_i I_i^2 + \sum_{i\ne j}I_iI_j = \sum_i I_i + \sum_{i\ne j}I_iI_j$.`,
        R`$\mathbb E$: $np + n(n-1)p^2$, using independence for $\mathbb E[I_iI_j] = p^2$.`,
        R`$\text{Var} = np + n(n-1)p^2 - n^2p^2 = np - np^2 = np(1-p)$ ✓.`]],
      ['trap', R`Using $np(1-p)$ for correlated trials. If all $n$ trials copy one coin ($X = nI$), the mean is still $np$ but the variance is $n^2p(1-p)$: dependence inflates the spread.`],
      ['ck', { k: 'num', q: R`$X\sim\text{Binomial}(20, 0.25)$. Find $\text{SD}(X)$ to 3 decimal places.`, a: Math.sqrt(3.75),
        hint: R`Variance $np(1-p)$ first.`,
        sol: R`$\text{Var} = 20(0.25)(0.75) = 3.75$; SD $= \sqrt{3.75}\approx1.936$.`,
        miss: [[3.75, R`$3.75$ is the variance.`], [5, R`$5$ is the mean.`]] }],
      ['ck', { k: 'num', q: R`Same $X$. Find $\mathbb E[X^2]$.`, a: 28.75,
        hint: R`$\text{Var} + \mu^2$.`,
        sol: R`$3.75 + 25 = 28.75$ (also $np + n(n-1)p^2 = 5 + 380/16 = 28.75$).`,
        miss: [[25, R`$25 = (\mathbb E X)^2$; add the variance.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Uniform on a finite set', goal: 'Compute probabilities for a uniform choice from a finite set, and after mapping it.', b: [
      ['p', R`A <b>discrete uniform</b> variable picks one element of a finite set $S$ with equal chance $1/|S|$. On the consecutive integers $a,\dots,b$ there are $N = b-a+1$ values (count both ends). Mapping a uniform variable through $g$ need not give a uniform output: each output's chance is the size of its preimage over $|S|$.`],
      ['an', R`Drawing a name from a hat. Every slip has the same chance. If several slips carry the same team name, that team becomes more likely: equal slips, unequal teams.`],
      ['rule', 'Finite uniform laws', R`$$P(X\in A) = \frac{|A\cap S|}{|S|}.$$ On $\{a,\dots,b\}$: $N = b-a+1$ and $F(x) = (\lfloor x\rfloor - a + 1)/N$ for $a\le x\lt b$ (0 below $a$, 1 from $b$ on). After a map: $$P(g(U) = y) = \frac{|\{u\in S: g(u) = y\}|}{|S|}.$$ Outputs are uniform only when all nonempty preimages have equal size.`],
      ['ex', 'A CDF at a non-integer', R`$X$ is uniform on $\{3,\dots,10\}$. Find $P(X\le 5.7)$.`, [
        R`$N = 10 - 3 + 1 = 8$.`,
        R`$\lfloor5.7\rfloor = 5$: the values $3, 4, 5$ qualify.`,
        R`$F(5.7) = (5-3+1)/8 = 3/8$ ✓.`]],
      ['trap', R`Counting $b - a$ values instead of $b - a + 1$. The integers 3 to 10 are 8 numbers, not 7.`],
      ['ck', { k: 'num', q: R`$X$ is uniform on $\{-2,\dots,7\}$. Find $P(X\ge5)$.`, a: 0.3,
        hint: R`$N = 10$; count 5, 6, 7.`,
        sol: R`$3/10 = 0.3$.`,
        miss: [[2 / 9, R`$N = 7-(-2)+1 = 10$, and 5, 6, 7 are three values.`]] }],
      ['ck', { k: 'num', q: R`$U$ is uniform on $\{1,\dots,6\}$ and $g(u) = u \bmod 4$ (remainder). Find $P(g(U) = 1)$.`, a: 1 / 3,
        hint: R`Which faces leave remainder 1 on division by 4?`,
        sol: R`$1$ and $5$: $2/6 = 1/3$. (Remainders 0 and 3 have one preimage each, so $g(U)$ is not uniform.)`,
        miss: [[0.25, R`Four possible remainders, but not equally many faces map to each.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Moments of a uniform integer grid', goal: 'Use the mean and variance formulas for consecutive integers and for a shifted, scaled grid.', b: [
      ['p', R`For $N$ consecutive integers the mean is the midpoint and the variance is $(N^2-1)/12$, independent of where the run starts. A grid $c, c+h, \dots$ with $N$ points is an affine image of $\{0,\dots,N-1\}$, so its variance picks up $h^2$.`],
      ['an', R`Fence posts placed every $h$ metres. Moving the whole fence does not change how spread out the posts are; doubling the spacing doubles every distance and quadruples the variance.`],
      ['rule', 'Consecutive uniform moments; shift and scale', R`$X$ uniform on $\{a,\dots,b\}$, $N = b-a+1$: $$\mathbb E[X] = \frac{a+b}{2},\qquad \text{Var}(X) = \frac{N^2-1}{12}.$$ $U$ uniform on $\{0,\dots,N-1\}$, $Y = c + hU$: $\mathbb E[Y] = c + h\frac{N-1}{2}$, $\text{Var}(Y) = h^2\frac{N^2-1}{12}$. These do not apply to irregularly spaced sets.`],
      ['ex', 'A die again', R`A die is uniform on $\{1,\dots,6\}$.`, [
        R`$N = 6$; mean $(1+6)/2 = 3.5$.`,
        R`$\text{Var} = (36-1)/12 = 35/12$, matching chapter 5 ✓.`]],
      ['trap', R`Using $(N^2-1)/12$ for a set like $\{1,2,10\}$. Its values are not equally spaced; compute $\mathbb E[X^2] - \mu^2$ directly.`],
      ['ck', { k: 'num', q: R`$X$ is uniform on $\{10,\dots,19\}$. Find $\text{Var}(X)$.`, a: 8.25,
        hint: R`$N = 10$.`,
        sol: R`$(100-1)/12 = 8.25$.`,
        miss: [[81 / 12, R`$N = 19 - 10 + 1 = 10$, not 9.`]] }],
      ['ck', { k: 'num', q: R`$U$ is uniform on $\{0,\dots,4\}$ and $Y = 5 + 2U$. Find $\text{Var}(Y)$.`, a: 8,
        hint: R`$h^2(N^2-1)/12$ with $N = 5$, $h = 2$.`,
        sol: R`$4\times24/12 = 8$.`,
        miss: [[4, R`Variance scales by $h^2 = 4$, not $h = 2$.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Poisson: counting rare events', goal: 'Compute Poisson probabilities with the formula and the recurrence.', b: [
      ['p', R`A <b>Poisson</b> variable $N$ counts events that occur independently at a steady average rate: emails per hour, typos per page, decays per second. Its single parameter $\lambda$ is the mean count, and it can be any positive number, including values above 1. There is no upper limit on the count.`],
      ['an', R`Raindrops on one paving stone during a minute of steady drizzle. Each drop is independent; you know the average number per minute, and any count from 0 upwards is possible.`],
      ['rule', 'Poisson masses and recurrence', R`$$p_k = P(N=k) = e^{-\lambda}\frac{\lambda^k}{k!},\quad k = 0,1,2,\dots,\ \lambda\gt0;\qquad p_{k+1} = p_k\,\frac{\lambda}{k+1}.$$ Negative or non-integer values have mass 0. $\lambda = 0$ gives a point mass at 0.`],
      ['viz', 'pmf', 'Slide λ. The bars rise while λ/(k+1) > 1 and fall after: the peak sits near λ.', { fn: 'poi', lam: 2, lo: 0, hi: 2 }],
      ['ex', 'Masses for λ = 2', R`Use the recurrence starting at $p_0 = e^{-2}$.`, [
        R`$p_0 = e^{-2}\approx0.1353$.`,
        R`$p_1 = p_0\cdot\frac21 = 0.2707$; $p_2 = p_1\cdot\frac22 = 0.2707$.`,
        R`$p_3 = p_2\cdot\frac23 = 0.1804$; $p_4 = p_3\cdot\frac24 = 0.0902$.`,
        R`For integer $\lambda$ there are two equal peaks, at $\lambda-1$ and $\lambda$ ✓.`]],
      ['trap', R`Thinking $\lambda$ must be a probability between 0 and 1. $\lambda$ is a mean count: 2.5 cars per minute is fine.`],
      ['ck', { k: 'num', q: R`$N\sim\text{Poisson}(3)$. Find $P(N=2)$ to 4 decimal places.`, a: Math.exp(-3) * 4.5,
        hint: R`$e^{-3}\cdot 3^2/2!$.`,
        sol: R`$0.04979\times4.5\approx0.2240$.`,
        miss: [[Math.exp(-3) * 9, R`Divide by $2! = 2$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Poisson normalization and moments', goal: 'Show the Poisson masses add to 1 and derive mean and variance equal to λ.', b: [
      ['p', R`The masses add to 1 because $\sum\lambda^k/k!$ is the Taylor series of $e^\lambda$. Shifting the index in the same series gives the mean. The <b>factorial moment</b> $\mathbb E[N(N-1)]$ is even easier and leads to the variance.`],
      ['an', R`The Poisson law is the exponential series sliced into pieces. Each slice is one count's probability; the slices add back to the whole.`],
      ['rule', 'Poisson normalization and moments', R`$$\sum_{k=0}^\infty\frac{\lambda^k}{k!} = e^\lambda,\qquad \mathbb E[N] = \lambda,\qquad \mathbb E[N(N-1)] = \lambda^2,\qquad \text{Var}(N) = \lambda,\ \ \text{SD}(N) = \sqrt\lambda.$$`],
      ['ex', 'Mean and variance', R`Derive $\mathbb E[N]$ and $\text{Var}(N)$.`, [
        R`$\mathbb E[N] = \sum_{k\ge1}k e^{-\lambda}\frac{\lambda^k}{k!} = \lambda e^{-\lambda}\sum_{k\ge1}\frac{\lambda^{k-1}}{(k-1)!} = \lambda$.`,
        R`$\mathbb E[N(N-1)] = \lambda^2e^{-\lambda}\sum_{k\ge2}\frac{\lambda^{k-2}}{(k-2)!} = \lambda^2$.`,
        R`$\mathbb E[N^2] = \lambda^2 + \lambda$, so $\text{Var}(N) = \lambda$ ✓.`]],
      ['trap', R`Fitting a Poisson to counts whose variance is far above their mean (<b>overdispersion</b>), common in web traffic and gene expression. A Poisson forces variance = mean; use a negative binomial instead.`],
      ['ck', { k: 'num', q: R`$N\sim\text{Poisson}(4)$. Find $\mathbb E[N^2]$.`, a: 20,
        hint: R`$\lambda + \lambda^2$.`,
        sol: R`$4 + 16 = 20$.`,
        miss: [[16, R`$16 = (\mathbb EN)^2$; add the variance 4.`]] }],
      ['ck', { k: 'num', q: R`$N\sim\text{Poisson}(9)$. Find $\text{SD}(N)$.`, a: 3,
        hint: R`$\sqrt\lambda$.`,
        sol: R`$\sqrt9 = 3$.`,
        miss: [[9, R`$9$ is the variance.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Rate times exposure', goal: 'Set the Poisson mean from a rate and a duration in matching units.', b: [
      ['p', R`In a <b>Poisson process</b> events arrive at a constant rate $r$ per unit time, counts in disjoint intervals are independent, and two events essentially never coincide. Then the count in a window of length $t$ is Poisson with mean $rt$. These are modelling assumptions; a measured average alone does not prove them.`],
      ['an', R`A dripping tap with a steady average drip rate. Watch for twice as long and you expect twice as many drips; what happened in the last minute tells you nothing about the next.`],
      ['rule', 'Rate times exposure', R`$$\lambda = rt,\qquad N(t)\sim\text{Poisson}(rt),$$ with $r$ per unit time and $t\ge0$ in the <b>same</b> units. Counts over disjoint windows are independent Poissons and their total is Poisson with the summed mean.`],
      ['ex', 'Calls in 20 minutes', R`Calls arrive at 3 per hour. Find $P(\text{no call in 20 minutes})$.`, [
        R`Units: $t = 20$ min $= 1/3$ hour.`,
        R`$\lambda = 3\times\frac13 = 1$.`,
        R`$P(N=0) = e^{-1}\approx0.368$.`]],
      ['trap', R`Mixing units: $\lambda = 3\times20 = 60$ uses a per-hour rate with minutes. Always convert first.`],
      ['ck', { k: 'num', q: R`A typist makes 0.5 errors per page on average (Poisson process). Find $P(\text{at most 1 error in 6 pages})$ to 4 decimal places.`, a: 4 * Math.exp(-3),
        hint: R`$\lambda = 3$; add $p_0 + p_1$.`,
        sol: R`$e^{-3}(1 + 3) = 4e^{-3}\approx0.1991$.`,
        miss: [[Math.exp(-3), R`That is only $P(N=0)$; "at most 1" includes $N=1$.`], [1.5 * Math.exp(-0.5), R`That uses one page ($\lambda = 0.5$). Exposure multiplies the rate: $\lambda = 0.5\times6 = 3$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Poisson tails and numerical care', goal: 'Compute Poisson CDFs and tails, and avoid underflow and cancellation.', b: [
      ['p', R`Poisson CDFs are finite sums; tails use $1 - F$. Two numerical traps appear in real code: a tail near $10^{-12}$ computed as $1 - F$ loses all precision, and for large $\lambda$, $e^{-\lambda}$ underflows to exactly 0 before the recurrence starts.`],
      ['an', R`Weighing a feather by weighing a truck with and without it. The difference is lost in the scale's rounding. Weigh the feather directly.`],
      ['rule', 'Cumulative and tail probabilities', R`$$F(k) = e^{-\lambda}\sum_{j=0}^k\frac{\lambda^j}{j!},\qquad P(N\gt k) = 1-F(k),\qquad P(a\le N\le b) = F(b) - F(a-1),$$ with $F(k) = 0$ for $k\lt0$ and $F(x) = F(\lfloor x\rfloor)$. For tiny tails sum the tail terms directly; for large $\lambda$ work with $\log p_k = -\lambda + k\ln\lambda - \ln k!$ (use <code>lgamma</code>).`],
      ['viz', 'pmf', 'Poisson(2): highlight 3 and above to see the upper tail as bars.', { fn: 'poi', lam: 2, lo: 3, hi: 12 }],
      ['ex', 'Upper tail for λ = 2', R`Find $P(N\ge3)$.`, [
        R`$F(2) = 0.1353 + 0.2707 + 0.2707 = 0.6767$.`,
        R`$P(N\ge3) = 1 - F(2) = 0.3233$ ✓.`]],
      ['trap', R`Starting the recurrence at $e^{-1000}$ for $\lambda = 1000$. In double precision it is 0, so every $p_k$ comes out 0. Start in log space near the mode instead.`],
      ['ck', { k: 'num', q: R`$N\sim\text{Poisson}(2)$. Find $P(2\le N\le4)$ to 4 decimal places.`, a: Math.exp(-2) * (2 + 4 / 3 + 2 / 3),
        hint: R`$p_2 + p_3 + p_4$.`,
        sol: R`$0.2707 + 0.1804 + 0.0902 = 0.5413$.`,
        miss: [[Math.exp(-2) * (4 / 3 + 2 / 3), R`You dropped $p_2$: the range includes 2.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'Poisson as the limit of binomial', goal: 'Approximate a binomial with large n and small p by a Poisson with λ = np.', b: [
      ['p', R`Many trials, each with a tiny success chance, and a moderate expected number of successes $np$: the binomial is then almost exactly Poisson$(np)$. This is why the Poisson describes rare events.`],
      ['an', R`A city of a million drivers, each with a one-in-a-million chance of an accident today. Counting accidents is a binomial with huge $n$, but it behaves like a Poisson with mean 1.`],
      ['rule', 'Law of rare events', R`If $n\to\infty$, $p\to0$ with $np\to\lambda$, then for each fixed $k$: $$\binom nk p^k(1-p)^{n-k}\ \to\ e^{-\lambda}\frac{\lambda^k}{k!}.$$`],
      ['viz', 'pmf', 'Binomial bars with Poisson(np) dots. Raise n while lowering p to keep np = 2: the dots settle onto the bars.', { fn: 'bin', n: 20, p: 0.1, lo: 0, hi: 0, ov: 'poi', ovOn: true }],
      ['ex', 'Defective chips', R`1000 chips, each defective with probability 0.002, independently. Find $P(\text{no defects})$.`, [
        R`Exact: $0.998^{1000}\approx0.13506$.`,
        R`Poisson: $\lambda = 2$, $e^{-2}\approx0.13534$.`,
        R`Error under $0.0003$ ✓.`]],
      ['trap', R`Using the Poisson when $p$ is not small. For $n = 10$, $p = 0.5$, the binomial has variance $2.5$ while Poisson(5) has variance 5.`],
      ['ck', { k: 'num', q: R`$n = 500$, $p = 0.004$. Approximate $P(X=1)$ to 4 decimal places.`, a: 2 * Math.exp(-2),
        hint: R`$\lambda = np = 2$.`,
        sol: R`$e^{-2}\cdot2 = 0.2707$.`,
        miss: [[Math.exp(-2), R`$e^{-2}$ is $P(X=0)$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'The wider family: geometric, negative binomial, hypergeometric', goal: 'Pick the right discrete law for waiting times and sampling without replacement.', b: [
      ['p', R`The same Bernoulli trials give other laws depending on what you count. The <b>geometric</b> counts trials up to the first success; the <b>negative binomial</b> up to the $r$-th success. Sampling without replacement from a finite population gives the <b>hypergeometric</b>.`],
      ['an', R`Rolling until you get a six (geometric); rolling until you have three sixes (negative binomial); drawing cards from one deck without putting them back (hypergeometric).`],
      ['rule', 'Three relatives', R`Geometric: $P(X=k) = (1-p)^{k-1}p$, $k\ge1$; $\mathbb E[X] = 1/p$, $\text{Var} = (1-p)/p^2$; memoryless: $P(X\gt m+n\mid X\gt m) = P(X\gt n)$.<br>Negative binomial: $P(X=k) = \binom{k-1}{r-1}p^r(1-p)^{k-r}$, $k\ge r$; mean $r/p$.<br>Hypergeometric ($K$ successes among $M$, draw $n$): $P(X=k) = \binom Kk\binom{M-K}{n-k}/\binom Mn$; mean $nK/M$.`],
      ['viz', 'pmf', 'Geometric law: the bars fall by the factor (1 − p) each step. Mean 1/p.', { fn: 'geo', p: 0.2, lo: 4, hi: 60 }],
      ['ex', 'Waiting for a success', R`$p = 0.2$. Find $P(X\gt3)$ and $\mathbb E[X]$.`, [
        R`$X\gt3$ means the first 3 trials all fail: $0.8^3 = 0.512$.`,
        R`$\mathbb E[X] = 1/0.2 = 5$ trials.`]],
      ['trap', R`Using the binomial for draws without replacement from a small population. Draws then influence each other, and the hypergeometric variance carries the correction factor $\frac{M-n}{M-1}$.`],
      ['ck', { k: 'num', q: R`An urn has 5 red and 15 blue balls. Draw 4 without replacement. Find $P(\text{exactly 2 red})$ as a <b>percentage</b> to 2 decimal places.`, a: 105000 / 4845,
        hint: R`$\binom52\binom{15}{2}/\binom{20}{4}$.`,
        sol: R`$10\times105/4845 = 1050/4845\approx0.2167$, i.e. $21.67\%$.`,
        miss: [[600 * 0.0625 * 0.5625, R`$21.09\%$ is the binomial with replacement. Without replacement use the hypergeometric.`]] }],
      ['ck', { k: 'num', q: R`Geometric with $p = 0.25$. Find $P(X\gt 6\mid X\gt 2)$ to 4 decimal places.`, a: 0.75 ** 4,
        hint: R`Memorylessness: it equals $P(X\gt4)$.`,
        sol: R`$0.75^4\approx0.3164$.`,
        miss: [[0.75 ** 6, R`Given $X\gt2$, only 4 more failures are needed.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Thinning, superposition and Poisson regression', goal: 'Split and merge Poisson streams, and fit count data with a log-linear model.', b: [
      ['p', R`Poisson streams combine cleanly. Keep each event independently with probability $q$ (<b>thinning</b>) and the kept count is Poisson$(q\lambda)$, independent of the discarded one. Merge independent streams (<b>superposition</b>) and the rates add. In machine learning, <b>Poisson regression</b> models a count with mean $\lambda = \exp(\mathbf w^\top\mathbf x)$ and minimizes the negative log-likelihood.`],
      ['an', R`A stream of customers through a door, each independently choosing the left or right aisle. Each aisle sees its own steady random stream, and the two streams are unrelated.`],
      ['rule', 'Thinning, superposition, Poisson NLL', R`Thinning: $N\sim\text{Poisson}(\lambda)$, keep each with probability $q$: kept $\sim\text{Poisson}(q\lambda)$, dropped $\sim\text{Poisson}((1-q)\lambda)$, independent.<br>Superposition: independent $\text{Poisson}(\lambda_1)+\text{Poisson}(\lambda_2) = \text{Poisson}(\lambda_1+\lambda_2)$.<br>Regression: with $\eta = \mathbf w^\top\mathbf x$, $\lambda = e^\eta$, $$-\log p(k\mid\mathbf x) = \lambda - k\eta + \ln k!,\qquad \frac{\partial}{\partial\eta}(\cdot) = \lambda - k.$$`],
      ['ex', 'One training example', R`Features give $\eta = 0.5 + 0.3\times2 = 1.1$. The observed count is $k=5$.`, [
        R`$\lambda = e^{1.1}\approx3.004$.`,
        R`NLL $= 3.004 - 5(1.1) + \ln120 \approx 3.004 - 5.5 + 4.787 = 2.291$.`,
        R`Gradient in $\eta$: $\lambda - k = -1.996$: the model under-predicts, so gradient descent raises $\eta$ ✓.`]],
      ['trap', R`Assuming thinned streams are dependent because they come from one source. For Poisson inputs they are exactly independent, a special property (it fails for a fixed total).`],
      ['ck', { k: 'num', q: R`Emails arrive as Poisson with 10 per hour; each is spam with probability 0.3, independently. Find $P(\text{no spam in an hour})$ to 4 decimal places.`, a: Math.exp(-3),
        hint: R`Spam count is Poisson$(3)$.`,
        sol: R`$e^{-3}\approx0.0498$.`,
        miss: [[0.7 ** 10, R`$0.7^{10}$ assumes exactly 10 emails. The total itself is random.`]] }],
      ['ck', { k: 'num', q: R`Poisson regression with $\eta = \ln 4$ (so $\lambda = 4$) and observed $k = 1$. Find the gradient of the NLL with respect to $\eta$.`, a: 3,
        hint: R`$\lambda - k$.`,
        sol: R`$4 - 1 = 3$: over-prediction, so the step lowers $\eta$.`,
        miss: [[-3, R`Sign: the gradient is prediction minus target, $\lambda - k$.`]] }]
    ]}
  ],
  practice: [
    [1, R`$I$ is Bernoulli with $p = 0.8$. Find $\mathbb E[I]$, $\mathbb E[I^2]$ and $\text{Var}(I)$.`, R`$I^2 = I$.`, R`$0.8$, $0.8$, $0.8\times0.2 = 0.16$.`],
    [1, R`$X\sim\text{Binomial}(8, 0.5)$. Find $P(X=4)$.`, R`$\binom84/2^8$.`, R`$70/256\approx0.2734$.`],
    [2, R`A 10-question test has 4 options per question. Guessing every answer, find $P(\text{at least 5 correct})$.`, R`$1 - F(4)$ for Binomial$(10, 0.25)$.`, R`$p_0..p_4 = 0.0563, 0.1877, 0.2816, 0.2503, 0.1460$; $F(4) = 0.9219$; answer $\approx0.0781$.`],
    [2, R`A binomial has mean 6 and variance 4.2. Find $n$ and $p$.`, R`Divide variance by mean.`, R`$1-p = 4.2/6 = 0.7$, so $p = 0.3$ and $n = 6/0.3 = 20$.`],
    [2, R`$N\sim\text{Poisson}(1.5)$. Find $P(N\ge2)$.`, R`Complement of $\{0,1\}$.`, R`$1 - e^{-1.5}(1 + 1.5) = 1 - 2.5(0.2231) = 0.4422$.`],
    [3, R`Show that the binomial mass ratio is $\frac{p_{k+1}}{p_k} = \frac{(n-k)p}{(k+1)(1-p)}$ and deduce the mode.`, R`The masses rise while the ratio exceeds 1.`, R`The ratio exceeds 1 iff $(n-k)p\gt(k+1)(1-p)\iff k\lt(n+1)p - 1$. So masses rise up to $k = \lfloor(n+1)p\rfloor$, which is a mode (two modes when $(n+1)p$ is an integer).`],
    [3, R`Prove: independent $N_1\sim\text{Poisson}(\lambda_1)$, $N_2\sim\text{Poisson}(\lambda_2)$ give $N_1+N_2\sim\text{Poisson}(\lambda_1+\lambda_2)$.`, R`Sum over $j$ in $P(N_1 = j, N_2 = k-j)$ and use the binomial theorem.`, R`$P(N_1+N_2 = k) = \sum_{j=0}^k e^{-\lambda_1}\frac{\lambda_1^j}{j!}e^{-\lambda_2}\frac{\lambda_2^{k-j}}{(k-j)!} = \frac{e^{-(\lambda_1+\lambda_2)}}{k!}\sum_j\binom kj\lambda_1^j\lambda_2^{k-j} = e^{-(\lambda_1+\lambda_2)}\frac{(\lambda_1+\lambda_2)^k}{k!}$.`],
    [3, R`$X$ is uniform on $\{1, 2, 10\}$. Find its variance and compare with $(N^2-1)/12$.`, R`Compute $\mathbb E[X^2] - \mu^2$ directly.`, R`$\mu = 13/3$; $\mathbb E[X^2] = 105/3 = 35$; $\text{Var} = 35 - 169/9 = 146/9\approx16.2$. The grid formula would give $8/12$: it applies only to equally spaced consecutive values.`],
    [4, R`Show $\mathbb E[X(X-1)] = n(n-1)p^2$ for a binomial using indicator pairs, and give an example with $\mathbb P(I_i = 1) = p$ for all $i$ where it fails.`, R`$X(X-1) = \sum_{i\ne j}I_iI_j$.`, R`$X(X-1) = X^2 - X = \sum_{i\ne j}I_iI_j$, with $n(n-1)$ ordered pairs, each of mean $p^2$ by independence. Counterexample: all $I_i$ equal to one Bernoulli $I$. Then $X = nI$ and $\mathbb E[X(X-1)] = n(n-1)p\ne n(n-1)p^2$. Equal marginals are not enough.`],
    [4, R`Prove the law of rare events: $\binom nk(\lambda/n)^k(1-\lambda/n)^{n-k}\to e^{-\lambda}\lambda^k/k!$ for fixed $k$.`, R`Split into $\frac{n(n-1)\cdots(n-k+1)}{n^k}$, $\frac{\lambda^k}{k!}$, $(1-\lambda/n)^n$ and $(1-\lambda/n)^{-k}$.`, R`$\frac{n(n-1)\cdots(n-k+1)}{n^k}\to1$; $(1-\lambda/n)^n\to e^{-\lambda}$; $(1-\lambda/n)^{-k}\to1$. The product tends to $\frac{\lambda^k}{k!}e^{-\lambda}$.`],
    [4, R`For $\lambda = 1000$, compute $P(N = 1000)$ without underflow.`, R`Use logs: $\log p = -\lambda + k\ln\lambda - \ln k!$ and Stirling $\ln k!\approx k\ln k - k + \frac12\ln(2\pi k)$.`, R`With $k = \lambda = 1000$: $\log p\approx -1000 + 1000\ln1000 - (1000\ln1000 - 1000 + \frac12\ln(2000\pi)) = -\frac12\ln(6283.2)\approx-4.373$, so $p\approx0.0126$, i.e. $1/\sqrt{2\pi\lambda}$. The naive $e^{-1000}$ is $0$ in double precision.`]
  ]
});
}
