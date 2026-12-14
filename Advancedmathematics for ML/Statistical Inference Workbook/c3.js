{
COURSE.push({
  id: 'c3', num: '3', title: 'Sampling distributions: normal, chi-square, t and the CLT', blurb: 'The exact laws for normal data, the central limit theorem for everything else, proportions, finite populations, and the delta method and bootstrap.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The mean of normal data is exactly normal', goal: 'Standardise a sample mean from normal data and compute a probability about it.', b: [
      ['p', R`When the observations themselves are normal, the sample mean is <i>exactly</i> normal for every $n$, with the same centre $\mu$ and variance $\sigma^2/n$. Subtracting the mean and dividing by the standard error turns it into a standard normal $Z$, whose probabilities are tabulated.`],
      ['an', R`Mixing paints of the same colour family: blend any number of normal ingredients and the result is still normal, just more concentrated.`],
      ['rule', 'Exact normal mean', R`For IID $N(\mu, \sigma^2)$ observations with $\sigma \gt 0$ and any $n \ge 1$: $$\bar X \sim N\!\left(\mu, \frac{\sigma^2}{n}\right),\qquad Z = \frac{\bar X - \mu}{\sigma/\sqrt n} \sim N(0,1).$$ Notation: the second argument of $N$ is the <b>variance</b>. Rounding in a printed table is a separate issue from the exactness of the model.`],
      ['ex', 'IQ averages', R`IQ scores are $N(100, 15^2)$. Take $n = 9$. Find $P(\bar X \gt 110)$.`, [
        R`$\bar X \sim N(100, 225/9) = N(100, 25)$, so its SD is 5.`,
        R`$z = (110 - 100)/5 = 2$.`,
        R`$P(Z \gt 2) = 1 - \Phi(2) \approx 0.0228$.`]],
      ['trap', R`Standardising with $\sigma$ instead of $\sigma/\sqrt n$. One person scoring above 110 is common (about 25%); a group of nine averaging above 110 is rare.`],
      ['ck', { k: 'num', q: R`Same setting ($\mu = 100$, $\sigma = 15$, $n = 9$). Find $P(\bar X \lt 95)$. ($\Phi(-1) = 0.1587$)`, a: 0.1587,
        hint: R`$z = (95 - 100)/5$.`, sol: R`$z = -1$, so $\Phi(-1) \approx 0.1587$.`,
        miss: [[0.3694, R`You used $\sigma = 15$ instead of the standard error $15/3 = 5$.`]] }],
      ['ck', { k: 'num', q: R`$X_i \sim N(\mu, 36)$ and $n = 9$. What is the <b>standard deviation</b> of $\bar X$?`, a: 2,
        hint: R`36 is the variance.`, sol: R`$\mathrm{Var}(\bar X) = 36/9 = 4$, SD $= 2$.`,
        miss: [[4, R`4 is the variance of $\bar X$; take its square root.`], [0.6667, R`36 is already $\sigma^2$: compute $36/9$ then the square root.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Reading the standard normal', goal: 'Find normal areas with Phi, symmetry and the key cutoffs 1.645, 1.96 and 2.576.', b: [
      ['p', R`$\Phi(z) = P(Z \le z)$ is the area under the standard normal curve to the left of $z$. Every other area comes from it: right tails are $1 - \Phi(z)$, intervals are differences, and symmetry gives $\Phi(-z) = 1 - \Phi(z)$.`],
      ['an', R`A ruler for probability. $\Phi$ tells you how much of the bell's area sits to the left of each mark.`],
      ['rule', 'Normal areas', R`$P(a \lt Z \lt b) = \Phi(b) - \Phi(a)$, $\ P(Z \gt z) = 1 - \Phi(z)$, $\ \Phi(-z) = 1 - \Phi(z)$.<br>Landmarks: $\Phi(1) \approx 0.8413$, $\Phi(1.645) \approx 0.95$, $\Phi(1.96) \approx 0.975$, $\Phi(2.576) \approx 0.995$. So about 68% lies within 1 SD, 95% within 1.96 SD, 99% within 2.576 SD.`],
      ['viz', 'dist', 'Drag a and b. The shaded area is P(a < Z < b). Try a = −1.96, b = 1.96.', { mode: 'area', a: -1, b: 2 }],
      ['ex', 'An interval probability', R`Find $P(-1 \lt Z \lt 2)$.`, [
        R`$\Phi(2) \approx 0.9772$.`,
        R`$\Phi(-1) = 1 - \Phi(1) \approx 0.1587$.`,
        R`Difference: $0.9772 - 0.1587 = 0.8186$ (to 4 places 0.8186) ✓.`]],
      ['trap', R`Reading a "right-tail" table as if it were $\Phi$. Always check which area a table reports before using it.`],
      ['ck', { k: 'num', q: R`Find $P(Z \gt 1.645)$.`, a: 0.05,
        hint: R`$1 - \Phi(1.645)$.`, sol: R`$1 - 0.95 = 0.05$.`,
        miss: [[0.95, R`That is $\Phi(1.645)$, the area to the <i>left</i>.`]] }],
      ['ck', { k: 'num', q: R`Find $P(|Z| \gt 1.96)$.`, a: 0.05,
        hint: R`Two equal tails.`, sol: R`$2(1 - 0.975) = 0.05$.`,
        miss: [[0.025, R`That is one tail; $|Z| \gt 1.96$ includes both.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Chi-square: the law of the sample variance', goal: 'Use the chi-square law of (n − 1)S²/σ² for normal data to get the mean and variance of S².', b: [
      ['p', R`For normal data, the sample variance has an exact law too. The scaled quantity $(n-1)S^2/\sigma^2$ follows a <b>chi-square</b> distribution with $n - 1$ degrees of freedom: the distribution of a sum of $n-1$ squared independent standard normals. It is skewed right, so $S^2$ more often lands a bit below $\sigma^2$ and occasionally far above.`],
      ['an', R`Adding up squared measurement errors. Squares are never negative and big errors get magnified, so the total has a long right tail.`],
      ['rule', 'Chi-square law', R`For IID normal data, $n \ge 2$, $\sigma \gt 0$: $$\frac{(n-1)S^2}{\sigma^2} \sim \chi^2_{n-1},\qquad E[\chi^2_\nu] = \nu,\quad \mathrm{Var}(\chi^2_\nu) = 2\nu.$$ Hence $\mathrm{Var}(S^2) = \dfrac{2\sigma^4}{n-1}$ (normal data only; heavy tails make it larger).`],
      ['viz', 'dist', 'Chi-square density with its middle 95%. Move ν: the curve centres at ν and becomes more symmetric as ν grows.', { mode: 'chi2', df: 9, level: 0.95 }],
      ['ex', 'How noisy is S²?', R`Normal data, $n = 10$, $\sigma^2 = 4$.`, [
        R`$\mathrm{Var}(S^2) = 2\cdot 16/9 \approx 3.556$, so $\mathrm{SD}(S^2) \approx 1.886$: almost half of $\sigma^2$ itself.`,
        R`The upper 5% point of $\chi^2_9$ is $16.919$.`,
        R`So $P\big(S^2 \gt 16.919\cdot 4/9\big) = P(S^2 \gt 7.52) = 0.05$ ✓. Variances are hard to pin down with small samples.`]],
      ['trap', R`Using $2\sigma^2/(n-1)$ for the variance of $S^2$. Variance of a variance is in squared-squared units: $\sigma^4$.`],
      ['ck', { k: 'num', q: R`Normal data, $n = 11$, $\sigma = 3$. Find $\mathrm{Var}(S^2)$.`, a: 16.2,
        hint: R`$2\sigma^4/(n-1)$ with $\sigma^4 = 81$.`, sol: R`$2\cdot 81/10 = 16.2$.`,
        miss: [[1.8, R`Use $\sigma^4 = 81$, not $\sigma^2 = 9$.`]] }],
      ['ck', { k: 'num', q: R`Normal data, $n = 15$. What is $E\big[(n-1)S^2/\sigma^2\big]$?`, a: 14,
        hint: R`The mean of $\chi^2_\nu$ is $\nu$.`, sol: R`$\nu = n - 1 = 14$.`,
        miss: [[15, R`The degrees of freedom are $n - 1$, not $n$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Student t: when sigma is estimated', goal: 'Form the t ratio with S and explain why it has heavier tails than Z.', b: [
      ['p', R`In practice $\sigma$ is unknown, so you replace it by $S$. The ratio $(\bar X - \mu)/(S/\sqrt n)$ is no longer standard normal: $S$ is itself random and sometimes too small, which inflates the ratio. For normal data its exact law is <b>Student's t</b> with $n-1$ degrees of freedom, a bell with heavier tails.`],
      ['an', R`Measuring with a ruler whose markings are themselves a little uncertain. Your readings spread out more than with a perfect ruler, especially when the ruler is short (small $n$).`],
      ['rule', 'Unknown normal variance', R`For IID normal data, $n \ge 2$, $\sigma \gt 0$: $\bar X$ and $S^2$ are <b>independent</b>, and $$T = \frac{\bar X - \mu}{S/\sqrt n} \sim t_{n-1}.$$ The independence is a special property of the normal family and is what makes the $t$ law exact. Simply swapping $\sigma$ for $S$ in some other formula does not by itself give a $t$ law. As $\nu \to \infty$, $t_\nu \to N(0,1)$.`],
      ['viz', 'dist', 't density (blue) against the normal (purple). Lower ν to see the tails thicken and the cutoff move out.', { mode: 't', df: 4, level: 0.95 }],
      ['ex', 'A t statistic', R`$n = 16$, $\bar x = 52$, $s = 4$, hypothesised $\mu = 50$.`, [
        R`Estimated SE: $s/\sqrt n = 4/4 = 1$.`,
        R`$t = (52 - 50)/1 = 2$ on $15$ degrees of freedom.`,
        R`The 2.5% upper cutoff of $t_{15}$ is $2.131$ (versus $1.96$ for $Z$), so $t = 2$ is not quite in the outer 5% ✓.`]],
      ['trap', R`Using normal cutoffs with $S$ for small $n$. With $n = 5$ the correct 2.5% cutoff is $2.776$, not $1.96$.`],
      ['ck', { k: 'num', q: R`$n = 25$, $\bar x = 103$, $s = 10$, $\mu = 100$. Compute $t$.`, a: 1.5,
        hint: R`$s/\sqrt n = 2$.`, sol: R`$(103 - 100)/2 = 1.5$ on 24 df.`,
        miss: [[0.3, R`Divide by $s/\sqrt n = 2$, not by $s = 10$.`], [7.5, R`Divide by $s/\sqrt n = 10/5$, not $s/n = 0.4$.`]] }],
      ['ck', { k: 'choice', q: R`Why does $t_{n-1}$ have heavier tails than $N(0,1)$?`, o: [
        [R`Because $S$ varies and can be small, inflating the ratio`, true, R`Yes: the extra randomness in the denominator spreads the ratio.`],
        [R`Because the data are not normal`, false, R`The $t$ law is exact precisely when the data are normal.`],
        [R`Because $\bar X$ is biased`, false, R`$\bar X$ is unbiased; the issue is the estimated scale.`]],
        hint: R`What changed from $Z$ to $T$?`, sol: R`Only $\sigma \to S$ changed; the randomness of $S$ fattens the tails.` }]
    ]},
    { id: 'l5', lv: 2, title: 'The central limit theorem', goal: 'Approximate probabilities for a mean of non-normal data with the CLT, and know its limits.', b: [
      ['p', R`What if the data are not normal? The <b>central limit theorem</b> (CLT) says the standardised mean still approaches a standard normal as $n$ grows, whatever the population's shape, as long as the variance is finite. This is why normal-based methods work so widely. But "approaches" means approximate at any fixed $n$.`],
      ['an', R`Shaking a box of oddly shaped stones. Each stone is lumpy, but the average position of many stones settles into a smooth bell.`],
      ['rule', 'Central limit theorem (classical IID form)', R`If the $X_i$ are IID with finite mean $\mu$ and $0 \lt \sigma^2 \lt \infty$: $$\frac{\sqrt n(\bar X_n - \mu)}{\sigma} \xrightarrow{d} N(0,1),$$ meaning the CDF converges to $\Phi$ at every real threshold. For a fixed finite $n$ the result is generally approximate; "$n = 30$" is a rule of thumb, not a guarantee.`],
      ['viz', 'sampdist', 'Skewed exponential population. Start at n = 1 and draw 1000; then try n = 5, 30 and 100. Switch to "Two humps" or the die.', { pop: 'skew', n: 1, stats: ['mean'], pops: ['skew', 'uniform', 'bimodal', 'die', 'bern'] }],
      ['ex', 'Waiting times', R`Waits are exponential with mean 2 min and SD 2 min. You average $n = 64$ waits. Approximate $P(\bar X \gt 2.5)$.`, [
        R`CLT: $\bar X \approx N(2, 4/64)$, SD $= 0.25$.`,
        R`$z = (2.5 - 2)/0.25 = 2$.`,
        R`$P \approx 1 - \Phi(2) \approx 0.0228$. Because the population is right-skewed, the true tail is a bit heavier than this.`]],
      ['trap', R`Saying the CLT makes the <i>data</i> normal. It is about the distribution of the mean (or sum). A histogram of 1000 exponential waits stays skewed.`],
      ['ck', { k: 'num', q: R`Bulb lifetimes have mean 800 h and SD 100 h. Approximate $P(\bar X \lt 790)$ for $n = 100$ bulbs.`, a: 0.1587,
        hint: R`SE $= 100/10 = 10$.`, sol: R`$z = -1$, $\Phi(-1) \approx 0.1587$.`,
        miss: [[0.4602, R`Use the SE $\sigma/\sqrt n = 10$, not $\sigma = 100$.`]] }],
      ['ck', { k: 'choice', q: R`Which statement is true?`, o: [
        [R`For $n \ge 30$ the normal approximation is always accurate.`, false, R`Strongly skewed or heavy-tailed data can need far more.`],
        [R`The CLT needs a finite variance.`, true, R`Without it (e.g. Cauchy) the standardised mean need not approach a normal.`],
        [R`The CLT makes $\bar X$ exactly normal for large $n$.`, false, R`It gives a limit; any finite $n$ is approximate.`]],
        hint: R`Read the conditions in the rule.`, sol: R`Finite, positive variance is a stated condition; the others overclaim.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Sums and the continuity correction', goal: 'Approximate a probability for an integer count by a normal with a half-unit correction.', b: [
      ['p', R`The sum $\sum X_i$ is just $n\bar X$, so it is approximately $N(n\mu, n\sigma^2)$. When the sum is a whole-number count, like the number of heads, a continuous normal curve has to stand in for a staircase of integer probabilities. Widening each integer to the cell $[h - \tfrac12, h + \tfrac12]$ improves the approximation a lot.`],
      ['an', R`Approximating a bar chart with a smooth curve. Each bar at $h$ is a block from $h - \tfrac12$ to $h + \tfrac12$, so you must cover the whole block, not stop at its middle.`],
      ['rule', 'Mean, sum and integer cells', R`$$\bar X_n \approx N(\mu, \sigma^2/n),\qquad \sum X_i \approx N(n\mu, n\sigma^2),$$ $$a \le H \le b \;\rightsquigarrow\; a - \tfrac12 \lt Y \lt b + \tfrac12$$ for an integer-valued $H$, integers $a, b$, and $Y$ its normal approximation. Rewrite strict events first ($H \lt 45$ means $H \le 44$). Do not use it for an already continuous mean.`],
      ['ex', 'Coin flips', R`$H \sim \mathrm{Bin}(100, 0.5)$: mean 50, SD 5. Approximate $P(H \le 45)$.`, [
        R`Continuity correction: $P(Y \lt 45.5)$.`,
        R`$z = (45.5 - 50)/5 = -0.9$.`,
        R`$\Phi(-0.9) \approx 0.1841$. The exact binomial value is $0.1841$ ✓. Without the correction, $\Phi(-1) = 0.1587$ is noticeably off.`]],
      ['trap', R`Applying the correction to a strict inequality without rewriting it. $P(H \lt 45) = P(H \le 44)$, which becomes $P(Y \lt 44.5)$, not $P(Y \lt 45.5)$.`],
      ['ck', { k: 'num', q: R`$H \sim \mathrm{Bin}(100, 0.5)$. Approximate $P(H \lt 45)$. ($\Phi(-1.1) = 0.1357$)`, a: 0.1357,
        hint: R`First rewrite as $H \le 44$.`, sol: R`$P(Y \lt 44.5)$, $z = -1.1$, $\approx 0.1357$ (exact 0.1356).`,
        miss: [[0.1841, R`That is $P(H \le 45)$. A strict "less than 45" stops at 44.`]] }],
      ['ck', { k: 'num', q: R`You roll a fair die 50 times ($\mu = 3.5$, $\sigma^2 = 35/12$). What is the SD of the total? (2 decimals)`, a: Math.sqrt(50 * 35 / 12),
        hint: R`$\sqrt{n\sigma^2}$.`, sol: R`$\sqrt{50\cdot 35/12} = \sqrt{145.83} \approx 12.08$.`,
        miss: [[Math.sqrt(35 / 12 / 50), R`That is the SD of the <i>mean</i>. The sum's SD grows like $\sqrt n$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Proportions and their standard error', goal: 'Compute the true and the estimated standard error of a sample proportion.', b: [
      ['p', R`A proportion is a mean in disguise: code each yes as 1 and each no as 0, and $\hat p$ is the sample mean. Each 0/1 value has variance $p(1-p)$, so the chapter's rules give $\mathrm{Var}(\hat p) = p(1-p)/n$. Since $p$ is unknown, you plug in $\hat p$ to estimate the SE.`],
      ['an', R`Counting red beads drawn from a big jar. Each bead is a little 0/1 measurement; the fraction red is their average.`],
      ['rule', 'True and estimated proportion SE (IID Bernoulli)', R`$$\mathrm{SE}(\hat p) = \sqrt{\frac{p(1-p)}{n}},\qquad \widehat{\mathrm{SE}}(\hat p) = \sqrt{\frac{\hat p(1-\hat p)}{n}},\qquad \hat p \approx N\!\left(p, \frac{p(1-p)}{n}\right).$$ The estimated SE is 0 when $\hat p = 0$ or $1$, which does <i>not</i> prove the population is certain. "At least 10 expected successes and failures" is a heuristic for the normal approximation, not a guarantee.`],
      ['ex', 'Bike owners again', R`$n = 400$, $\hat p = 0.23$.`, [
        R`$\hat p(1 - \hat p) = 0.23\cdot 0.77 = 0.1771$.`,
        R`Divide by $n$: $0.1771/400 = 0.000443$.`,
        R`$\widehat{\mathrm{SE}} = \sqrt{0.000443} \approx 0.021$, about 2 percentage points.`]],
      ['trap', R`Reporting $\widehat{\mathrm{SE}} = 0$ after seeing 0 defects in 50 items as "no uncertainty". It reflects only that the plug-in formula broke down at the boundary; Chapter 6 gives a sensible interval for this case.`],
      ['ck', { k: 'num', q: R`$n = 100$, $\hat p = 0.2$. Find $\widehat{\mathrm{SE}}(\hat p)$.`, a: 0.04,
        hint: R`$\sqrt{0.2\cdot 0.8/100}$.`, sol: R`$\sqrt{0.0016} = 0.04$.`,
        miss: [[0.0016, R`That is the variance; take the square root.`]] }],
      ['ck', { k: 'num', q: R`For which $p$ is $\mathrm{SE}(\hat p)$ largest (fixed $n$)?`, a: 0.5,
        hint: R`Maximise $p(1-p)$.`, sol: R`$p(1-p)$ peaks at $p = 0.5$, giving the "worst case" SE $0.5/\sqrt n$ used in planning polls.`,
        miss: [[1, R`At $p = 1$ there is no variability at all: $p(1-p) = 0$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Sampling without replacement: hypergeometric', goal: 'Compute hypergeometric probabilities and the possible range of the success count.', b: [
      ['p', R`Polls and audits sample <i>distinct</i> units from a finite population: once someone is asked, they are not asked again. If the population of $N$ has $K$ successes and you draw $n$ without replacement, the number of successes $H$ follows the <b>hypergeometric</b> law. Each draw on its own is still a success with probability $K/N$, but the draws are dependent.`],
      ['an', R`Drawing cards without putting them back. The first card being a heart makes the second slightly less likely to be a heart.`],
      ['rule', 'Finite success count', R`For uniform sampling of $n$ distinct units from $N$, with $K$ successes and integer $h$: $$P(H = h) = \frac{\binom{K}{h}\binom{N-K}{n-h}}{\binom{N}{n}},\qquad \max(0, n - N + K) \le h \le \min(n, K).$$ Each position is marginally Bernoulli$(K/N)$; positions are not independent.`],
      ['ex', 'Defective items', R`$N = 20$ items, $K = 5$ defective, sample $n = 4$. Find $P(H = 1)$.`, [
        R`Choose 1 defective of 5: $\binom51 = 5$. Choose 3 good of 15: $\binom{15}{3} = 455$.`,
        R`All samples: $\binom{20}{4} = 4845$.`,
        R`$P(H = 1) = 5\cdot 455/4845 = 2275/4845 \approx 0.4696$.`]],
      ['trap', R`Thinking $h$ can be 0 whenever $n \le N$. If the failures are fewer than $n$, you are forced to draw some successes: $h \ge n - (N - K)$.`],
      ['ck', { k: 'num', q: R`Same setting. Find $P(H = 0)$. (4 decimals)`, a: 1365 / 4845,
        hint: R`All 4 from the 15 good items.`, sol: R`$\binom{15}{4}/\binom{20}{4} = 1365/4845 \approx 0.2817$.`,
        miss: [[Math.pow(0.75, 4), R`$0.75^4 \approx 0.316$ assumes replacement (independent draws).`]] }],
      ['ck', { k: 'num', q: R`$N = 12$, $K = 9$, $n = 6$. What is the smallest possible $h$?`, a: 3,
        hint: R`$\max(0, n - N + K)$.`, sol: R`$6 - 12 + 9 = 3$: only 3 failures exist, so at least 3 of 6 draws are successes.`,
        miss: [[0, R`Only $N - K = 3$ failures exist; 6 draws must include at least 3 successes.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The finite-population correction', goal: 'Shrink the variance of a proportion for sampling without replacement.', b: [
      ['p', R`Sampling without replacement is more informative than with replacement: you never waste a draw on someone already counted. The variance of $\hat p$ gets multiplied by the <b>finite-population correction</b> $(N-n)/(N-1)$, which is near 1 for a tiny sampling fraction and 0 for a census.`],
      ['an', R`Checking every seat in a small theatre versus a stadium. Asking 100 people in a 120-seat theatre tells you almost everything; 100 people in a 50,000-seat stadium tells you about as much as sampling with replacement.`],
      ['rule', 'Finite proportion precision', R`With $p = K/N$, $\hat p = H/n$, $N \gt 1$, $1 \le n \le N$: $$E[\hat p] = p,\qquad \mathrm{Var}(\hat p) = \frac{p(1-p)}{n}\cdot\frac{N-n}{N-1}.$$ SE is the square root. At a census ($n = N$) the variance is 0. With replacement or IID Bernoulli trials, omit the correction. (Behind it: each pair of draws has correlation $-1/(N-1)$, the equicorrelation of Chapter 2.)`],
      ['ex', 'A town survey', R`$N = 1000$, $n = 100$, $p = 0.3$.`, [
        R`Without correction: $0.21/100 = 0.0021$, SE $\approx 0.0458$.`,
        R`Correction: $900/999 \approx 0.901$.`,
        R`Corrected variance $\approx 0.00189$, SE $\approx 0.0435$: about 5% smaller.`]],
      ['trap', R`Applying the correction to IID trials (coin flips, a manufacturing process). There is no finite pool being used up, so $N$ does not exist.`],
      ['ck', { k: 'num', q: R`$N = 200$, $n = 40$, $p = 0.5$. Find $\mathrm{SE}(\hat p)$ to 3 decimals.`, a: Math.sqrt(0.25 / 40 * 160 / 199),
        hint: R`$\sqrt{\frac{0.25}{40}\cdot\frac{160}{199}}$.`, sol: R`$0.00625\cdot 0.804 = 0.005025$; SE $\approx 0.0709$.`,
        miss: [[Math.sqrt(0.25 / 40), R`$0.079$ ignores the finite-population correction.`]] }],
      ['ck', { k: 'num', q: R`A class of $N = 30$; you survey all $n = 30$. What is $\mathrm{Var}(\hat p)$?`, a: 0,
        hint: R`Census.`, sol: R`$(N - n)/(N-1) = 0$: you know $p$ exactly.`,
        miss: [[0.25 / 30, R`That ignores the correction; at a census nothing is random.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Two population-variance conventions', goal: 'Move between the divide-by-N and divide-by-(N − 1) forms of the finite-population variance.', b: [
      ['p', R`For a finite population of values $v_1, \dots, v_N$ there are two common definitions of "the population variance": dividing by $N$ or by $N-1$. Each gives its own tidy formula for the variance of $\bar X$ under simple random sampling without replacement. They are the same number written two ways.`],
      ['an', R`Quoting a price with or without tax. The total paid is the same; you just have to use the matching formula.`],
      ['rule', 'Two conventions, one answer', R`$$\sigma_N^2 = \frac1N\sum_j (v_j - \mu_N)^2,\qquad S_N^2 = \frac{1}{N-1}\sum_j (v_j - \mu_N)^2,$$ $$\mathrm{Var}(\bar X) = \frac{\sigma_N^2}{n}\cdot\frac{N-n}{N-1} = \left(1 - \frac nN\right)\frac{S_N^2}{n}.$$ A small sampling fraction $n/N$ only motivates the approximation $\mathrm{Var}(\bar X) \approx S_N^2/n$.`],
      ['ex', 'Check by listing every sample', R`Population $\{2, 4, 6, 8\}$, $n = 2$ without replacement.`, [
        R`$\mu_N = 5$; $\sum(v_j - 5)^2 = 9+1+1+9 = 20$; $\sigma_N^2 = 5$, $S_N^2 = 20/3$.`,
        R`First form: $\frac52\cdot\frac23 = \frac53$. Second form: $\frac12\cdot\frac{20/3}{2} = \frac53$ ✓.`,
        R`Brute force: the 6 pairs have means 3, 4, 5, 5, 6, 7; mean 5; $(4+1+0+0+1+4)/6 = 10/6 = 5/3$ ✓.`]],
      ['trap', R`Mixing the conventions: using $\sigma_N^2$ with the factor $(1 - n/N)$, or $S_N^2$ with $(N-n)/(N-1)$. Each variance goes with its own factor.`],
      ['ck', { k: 'num', q: R`Population $\{1, 2, 3, 4, 5\}$, $n = 2$ without replacement. Find $\mathrm{Var}(\bar X)$.`, a: 0.75,
        hint: R`$\sigma_N^2 = 2$.`, sol: R`$\sigma_N^2 = (4+1+0+1+4)/5 = 2$. $\frac{2}{2}\cdot\frac{3}{4} = 0.75$. Or $S_N^2 = 2.5$: $(1 - 0.4)\cdot 2.5/2 = 0.75$ ✓.`,
        miss: [[1, R`That ignores the finite-population factor $3/4$.`], [1.25, R`You used $S_N^2/n$ without the factor $(1 - n/N)$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'When the CLT is slow or fails', goal: 'Bound the CLT error with Berry–Esseen and recognise distributions where no CLT applies.', b: [
      ['p', R`The CLT tells you <i>that</i> the normal approximation eventually works, not <i>when</i>. The Berry–Esseen theorem puts a number on it: the error shrinks like $1/\sqrt n$ and grows with skewness. If the variance is infinite, the classical CLT fails outright.`],
      ['an', R`A rumour that eventually reaches everyone. Berry–Esseen tells you how many days it takes; for some rumours (infinite variance) it never settles into the usual story.`],
      ['rule', 'Berry–Esseen and the Cauchy exception', R`For IID data with $\rho = E|X - \mu|^3 \lt \infty$: $$\sup_z\left|P\!\left(\tfrac{\sqrt n(\bar X - \mu)}{\sigma} \le z\right) - \Phi(z)\right| \le \frac{C\,\rho}{\sigma^3\sqrt n},\quad C \le 0.4748.$$ Cauchy data have no mean and no variance; their average of $n$ is again standard Cauchy for every $n$, so it never concentrates.`],
      ['viz', 'sampdist', 'Cauchy population. Draw 1000 at n = 1 and n = 100: the histogram of means does not narrow.', { pop: 'cauchy', n: 1, stats: ['mean'], pops: ['cauchy', 'skew'] }],
      ['ex', 'Rare events need big n', R`Bernoulli with $p = 0.01$, $n = 100$.`, [
        R`$\sigma^3 = (0.0099)^{1.5}$ and $\rho = p(1-p)[(1-p)^2 + p^2] \approx 0.0097$, so $\rho/\sigma^3 \approx 9.85$.`,
        R`Bound: $0.4748\cdot 9.85/10 \approx 0.47$: useless. Only one success is expected, so the count is nowhere near a bell.`,
        R`For $p = 0.5$, $\rho/\sigma^3 = 1$ and the bound is $0.047$ at the same $n$ ✓.`]],
      ['trap', R`"The sample is large, so the CLT applies." For heavy tails (insurance claims, network traffic, wealth) and rare events, convergence can be extremely slow, and with infinite variance it may not happen at all.`],
      ['ck', { k: 'num', q: R`Fair coin ($\rho/\sigma^3 = 1$). What is the Berry–Esseen bound with $C = 0.4748$ at $n = 400$? (4 decimals)`, a: 0.4748 / 20,
        hint: R`$C/\sqrt n$.`, sol: R`$0.4748/20 \approx 0.0237$.`,
        miss: [[0.4748 / 400, R`Divide by $\sqrt n = 20$, not by $n$.`]] }],
      ['ck', { k: 'choice', q: R`You average 10,000 IID Cauchy observations. What is the distribution of the average?`, o: [
        [R`Approximately normal with tiny variance`, false, R`That would need a finite variance.`],
        [R`Standard Cauchy, exactly as for one observation`, true, R`Averaging gains nothing for Cauchy data.`],
        [R`Approximately normal with variance 1/10,000`, false, R`There is no finite $\sigma^2$ to divide.`]],
        hint: R`Look at the rule.`, sol: R`The mean of IID standard Cauchy variables is standard Cauchy for every $n$.` }]
    ]},
    { id: 'l12', lv: 4, title: 'The delta method', goal: 'Approximate the standard error of a smooth function of a mean.', b: [
      ['p', R`You often need the precision not of $\bar X$ itself but of something computed from it: a log, a ratio, a rate $1/\bar X$. If the function is smooth, a first-order Taylor expansion around $\mu$ says it behaves like a straight line near $\mu$, so the standard error just gets multiplied by the slope.`],
      ['an', R`Looking through a magnifying glass. Near the centre, every small wiggle in the input is stretched by the same factor: the local slope.`],
      ['rule', 'Delta method', R`If $\sqrt n(\bar X - \mu) \xrightarrow{d} N(0, \sigma^2)$ and $g$ is differentiable at $\mu$ with $g'(\mu) \ne 0$: $$g(\bar X) \approx N\!\left(g(\mu),\ g'(\mu)^2\frac{\sigma^2}{n}\right),\qquad \mathrm{SE}\big(g(\bar X)\big) \approx |g'(\mu)|\frac{\sigma}{\sqrt n}.$$ In practice plug in estimates for $\mu$ and $\sigma$.`],
      ['ex', 'Standard error of a rate', R`Mean waiting time $\mu = 2$, $\sigma = 1$, $n = 100$. Estimate the rate $1/\bar X$.`, [
        R`$g(x) = 1/x$, $g'(x) = -1/x^2$, so $|g'(2)| = 0.25$.`,
        R`SE of $\bar X$: $1/10 = 0.1$.`,
        R`SE of $1/\bar X$: $0.25\cdot 0.1 = 0.025$ ✓.`]],
      ['trap', R`Forgetting the slope and reporting $\sigma/\sqrt n$ for $g(\bar X)$, or using the delta method when $g'(\mu) = 0$ (then the first-order term vanishes and you need the second-order version).`],
      ['ck', { k: 'num', q: R`$\mu = 5$, $\sigma = 2$, $n = 64$. Approximate $\mathrm{SE}(\ln\bar X)$.`, a: 0.05,
        hint: R`$g'(x) = 1/x$.`, sol: R`$\frac15\cdot\frac28 = 0.05$.`,
        miss: [[0.25, R`$0.25$ is $\mathrm{SE}(\bar X)$; multiply by $g'(5) = 0.2$.`]] }],
      ['ck', { k: 'num', q: R`$\hat p$ from $n = 400$ with $p = 0.2$. Approximate SE of the log-odds $\ln\frac{\hat p}{1-\hat p}$. (Hint: $g'(p) = \frac{1}{p(1-p)}$.)`, a: 1 / Math.sqrt(400 * 0.2 * 0.8),
        hint: R`$\frac{1}{p(1-p)}\sqrt{\frac{p(1-p)}{n}} = \frac{1}{\sqrt{np(1-p)}}$.`, sol: R`$1/\sqrt{400\cdot 0.16} = 1/8 = 0.125$. This is the standard error of a logistic-regression intercept fitted to one group.`,
        miss: [[0.02, R`0.02 is $\mathrm{SE}(\hat p)$; multiply by $g'(0.2) = 6.25$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'The bootstrap', goal: 'Estimate a sampling distribution by resampling your own data with replacement.', b: [
      ['p', R`For many statistics (medians, ratios, a model's accuracy) there is no tidy SE formula. The <b>bootstrap</b> fakes repeated sampling: treat your data as if it were the population, draw many samples of size $n$ <i>with replacement</i> from it, recompute the statistic on each, and use the spread of those values as the standard error.`],
      ['an', R`Pulling yourself up by your bootstraps. You have only one sample, so you let it play the role of the whole population and sample from it again.`],
      ['rule', 'Nonparametric bootstrap', R`Given data $x_1,\dots,x_n$ and statistic $T$: repeat $B$ times: draw $x_1^*,\dots,x_n^*$ with replacement and compute $T^*$. Then $\widehat{\mathrm{SE}}_{\text{boot}} = \mathrm{SD}(T^*_1,\dots,T^*_B)$, and the middle 95% of the $T^*$ gives a percentile interval. For the mean, the bootstrap SE tends to $\hat\sigma_n/\sqrt n$, where $\hat\sigma_n^2$ divides by $n$.`],
      ['viz', 'enum', 'The data {1, 3, 5} resampled three times with replacement: every one of the 27 bootstrap samples is listed. The bars are the exact bootstrap distribution of the mean.', { pop: [1, 3, 5], n: 3, stat: 'mean', stats: ['mean', 'max', 's2'], pops: [['{1, 3, 5}', [1, 3, 5]], ['{0, 0, 1}', [0, 0, 1]], ['{2, 4, 9}', [2, 4, 9]]] }],
      ['ex', 'Exact bootstrap SE for a tiny sample', R`Data 1, 3, 5.`, [
        R`Plug-in variance (divide by $n$): $(4 + 0 + 4)/3 = 8/3$.`,
        R`Bootstrap variance of the mean: $\frac{8/3}{3} = 8/9$, so $\widehat{\mathrm{SE}}_{\text{boot}} = \sqrt{8/9} \approx 0.943$.`,
        R`Compare $s/\sqrt n = 2/\sqrt3 \approx 1.155$: the bootstrap is a little optimistic for tiny $n$, the same $n$ versus $n-1$ effect as in Chapter 2.`]],
      ['trap', R`Bootstrapping dependent data (time series, users with many rows) by resampling single rows. That breaks the dependence and understates the SE; resample whole blocks or whole users instead.`],
      ['ck', { k: 'num', q: R`Data 2, 4 ($n = 2$). What is the exact bootstrap SE of the mean?`, a: Math.sqrt(0.5),
        hint: R`Plug-in variance divided by $n$. Or list the 4 resamples.`, sol: R`Resample means: 2, 3, 3, 4 with mean 3; variance $(1 + 0 + 0 + 1)/4 = 0.5$; SE $\approx 0.707$. Plug-in: $\hat\sigma_n^2 = 1$, $1/2 = 0.5$ ✓.`,
        miss: [[1, R`That is $s/\sqrt n$ with the $n-1$ divisor; the bootstrap uses the plug-in variance (divide by $n$).`], [0.5, R`That is the variance; take the square root.`]] }]
    ]}
  ],
  practice: [
    [1, R`Heights are $N(170, 8^2)$ cm. For $n = 16$, find the distribution of $\bar X$ and $P(\bar X \gt 172)$.`, R`SE $= 8/4$.`, R`$\bar X \sim N(170, 4)$, SD 2. $z = 1$; $P = 1 - 0.8413 = 0.1587$.`],
    [1, R`Use symmetry to find $P(-1.645 \lt Z \lt 1.645)$ and $P(Z \lt -2.576)$.`, R`$\Phi(1.645) = 0.95$, $\Phi(2.576) = 0.995$.`, R`$0.95 - 0.05 = 0.90$; $1 - 0.995 = 0.005$.`],
    [2, R`A process has mean 50 and SD 12 (not normal). For $n = 36$, approximate $P(48 \lt \bar X \lt 53)$.`, R`SE $= 2$.`, R`$z$ from $-1$ to $1.5$: $\Phi(1.5) - \Phi(-1) = 0.9332 - 0.1587 = 0.7745$ (CLT approximation).`],
    [2, R`$H \sim \mathrm{Bin}(60, 0.5)$. Approximate $P(25 \le H \le 35)$ with the continuity correction.`, R`Mean 30, SD $\sqrt{15}$.`, R`$P(24.5 \lt Y \lt 35.5)$, $z = \pm 5.5/3.873 = \pm1.42$; $\approx 2\Phi(1.42) - 1 = 0.844$. (Exact: 0.8450.)`],
    [2, R`200 users were sampled; 46 clicked. Estimate $p$ and its SE. Is the normal approximation reasonable?`, R`Check expected successes and failures.`, R`$\hat p = 0.23$, $\widehat{\mathrm{SE}} = \sqrt{0.23\cdot 0.77/200} \approx 0.0298$. 46 successes and 154 failures, both well above 10, so the heuristic is satisfied (still only a heuristic).`],
    [3, R`Normal data, $n = 21$, $\sigma^2 = 10$. Find $E[S^2]$, $\mathrm{SD}(S^2)$, and the probability that $S^2$ exceeds 15.7 given $P(\chi^2_{20} \gt 31.41) = 0.05$.`, R`$(n-1)S^2/\sigma^2 \sim \chi^2_{20}$.`, R`$E[S^2] = 10$; $\mathrm{Var}(S^2) = 2\cdot100/20 = 10$, SD $\approx 3.16$. $S^2 \gt 15.7 \iff 20S^2/10 \gt 31.4$, probability $\approx 0.05$.`],
    [3, R`A lot of $N = 50$ items has $K = 10$ defectives. You inspect $n = 10$ without replacement. Find $E[H]$, $\mathrm{Var}(H)$, and compare with the binomial variance.`, R`$\mathrm{Var}(H) = n\,p(1-p)\frac{N-n}{N-1}$.`, R`$p = 0.2$, $E[H] = 2$. Binomial: $10\cdot0.16 = 1.6$. Hypergeometric: $1.6\cdot 40/49 \approx 1.306$.`],
    [3, R`Show $\frac{\sigma_N^2}{n}\cdot\frac{N-n}{N-1} = \left(1 - \frac nN\right)\frac{S_N^2}{n}$.`, R`$\sigma_N^2 = \frac{N-1}{N}S_N^2$.`, R`Substitute: $\frac{N-1}{N}\cdot\frac{S_N^2}{n}\cdot\frac{N-n}{N-1} = \frac{N-n}{N}\cdot\frac{S_N^2}{n} = \left(1-\frac nN\right)\frac{S_N^2}{n}$.`],
    [4, R`Derive the finite-population correction. Let $I_j$ be the success indicator of the $j$-th draw without replacement. Show $\mathrm{Cov}(I_j, I_k) = -\frac{p(1-p)}{N-1}$ for $j \ne k$ and deduce $\mathrm{Var}(H)$.`, R`$P(I_j = I_k = 1) = \frac KN\cdot\frac{K-1}{N-1}$.`, R`$\mathrm{Cov} = \frac{K(K-1)}{N(N-1)} - \frac{K^2}{N^2} = \frac{K}{N}\cdot\frac{K - N}{N(N-1)} = -\frac{p(1-p)}{N-1}$. Then $\mathrm{Var}(H) = np(1-p) + n(n-1)\left(-\frac{p(1-p)}{N-1}\right) = np(1-p)\frac{N-n}{N-1}$. The draws are equicorrelated with $\rho = -1/(N-1)$, the smallest value allowed for $N$ variables (Chapter 2): their total over all $N$ draws is the fixed number $K$.`],
    [4, R`Use the delta method for the SE of $\hat\sigma = S$ from normal data. Hint: $\mathrm{Var}(S^2) \approx 2\sigma^4/(n-1)$ and $g(v) = \sqrt v$.`, R`$g'(\sigma^2) = \frac{1}{2\sigma}$.`, R`$\mathrm{SE}(S) \approx \frac{1}{2\sigma}\sqrt{\frac{2\sigma^4}{n-1}} = \frac{\sigma}{\sqrt{2(n-1)}}$. With $n = 51$: $\sigma/10$, so even 51 points pin $\sigma$ down only to about $\pm 10\%$.`],
    [4, R`<b>ML evaluation.</b> A classifier gets 920 of 1000 test examples right. (a) Give the SE of the accuracy. (b) Why might a bootstrap over <i>examples</i> understate the uncertainty if the test set contains 200 users with 5 examples each, and what should you resample instead?`, R`(a) Proportion SE. (b) Chapter 2, dependent observations.`, R`(a) $\sqrt{0.92\cdot0.08/1000} \approx 0.0086$. (b) Examples from the same user are positively correlated (similar writing, same device), so the effective sample size is closer to the number of users. Resampling single examples treats them as independent and gives too small an SE (Chapter 2's $1 + (n-1)\rho$ factor). Resample whole users (a cluster bootstrap).`]
  ]
});
}
