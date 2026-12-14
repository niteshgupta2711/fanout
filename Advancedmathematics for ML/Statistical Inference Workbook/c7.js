{
COURSE.push({
  id: 'c7', num: '7', title: 'Comparing groups and regression intervals', blurb: 'Differences of means, paired designs, what "contains zero" means, then intervals for a regression slope, intercept, mean response and new observation, and many intervals at once.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Difference of two independent means', goal: 'Build an interval for mu1 minus mu2 from two independent samples with known variances.', b: [
      ['p', R`Often the question is a comparison: does a new method beat the old one, are two groups different? Estimate the difference of means by the difference of sample means. For independent samples, variances add (even though the means subtract), so the SE of the difference combines both groups' noise.`],
      ['an', R`Two people each measuring with their own shaky ruler. The difference of their readings inherits both rulers' shakiness, never less.`],
      ['rule', 'Independent known-variance difference', R`$$d = \bar x_1 - \bar x_2,\qquad v = \frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2},\qquad d \pm z_{\alpha/2}\sqrt v.$$ Each sample IID and the two samples independent. Exact for normal populations with $v \gt 0$; the variances may differ (no pooling needed).`],
      ['ex', 'Two teaching methods', R`$\bar x_1 = 78$, $\sigma_1 = 10$, $n_1 = 50$; $\bar x_2 = 72$, $\sigma_2 = 12$, $n_2 = 40$.`, [
        R`$d = 6$; $v = 100/50 + 144/40 = 2 + 3.6 = 5.6$.`,
        R`$\sqrt v \approx 2.366$; margin $1.96\cdot 2.366 \approx 4.64$.`,
        R`95% interval $\approx [1.36, 10.64]$: method 1 is better by somewhere between 1.4 and 10.6 points.`]],
      ['trap', R`Subtracting the variances because the means are subtracted, or adding the two standard errors. Variances add; SEs combine like the sides of a right triangle.`],
      ['ck', { k: 'num', q: R`$\sigma_1 = \sigma_2 = 6$, $n_1 = n_2 = 18$, 95%. Margin for $\mu_1 - \mu_2$?`, a: 3.92,
        hint: R`$v = 36/18 + 36/18 = 4$.`, sol: R`$1.96\cdot\sqrt4 = 3.92$.`,
        miss: [[1.96 * 2 * 6 / Math.sqrt(18), R`You added the two SEs ($\approx 1.414$ each). Add variances, then take the root.`], [0, R`Variances add, they do not cancel.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'Unknown variances: Welch and pooled', goal: 'Compute the Welch standard error and degrees of freedom, and the pooled alternative.', b: [
      ['p', R`With unknown variances, plug in $s_1^2$ and $s_2^2$. The ratio is then only approximately $t$; Welch's formula gives an approximate degrees of freedom. If you are willing to assume equal population variances, you can pool the two samples' variance estimates and get an exact $t$ on $n_1 + n_2 - 2$ degrees of freedom.`],
      ['an', R`Two weather stations with different-quality thermometers. Welch trusts each station's own noise level; pooling assumes both thermometers are equally good and averages their noise estimates.`],
      ['rule', 'Welch and pooled', R`Welch: $\mathrm{SE} = \sqrt{\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}}$, $\ \nu \approx \dfrac{\left(\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}\right)^2}{\frac{(s_1^2/n_1)^2}{n_1 - 1} + \frac{(s_2^2/n_2)^2}{n_2-1}}$.<br>Pooled (equal variances): $s_p^2 = \dfrac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1 + n_2 - 2}$, $\ \mathrm{SE} = s_p\sqrt{\tfrac1{n_1} + \tfrac1{n_2}}$, $\nu = n_1 + n_2 - 2$.<br>Welch is the safer default: it stays valid when variances differ.`],
      ['ex', 'Welch by hand', R`$s_1 = 4$, $n_1 = 10$; $s_2 = 6$, $n_2 = 12$.`, [
        R`$s_1^2/n_1 = 1.6$, $s_2^2/n_2 = 3$; SE $= \sqrt{4.6} \approx 2.145$.`,
        R`$\nu \approx 4.6^2/(1.6^2/9 + 3^2/11) = 21.16/1.1026 \approx 19.2$.`,
        R`Use $t_{19.2,0.025} \approx 2.09$; margin $\approx 4.49$.`]],
      ['trap', R`Pooling when one group is much noisier and smaller. The pooled SE then borrows precision the noisy group does not have, and coverage can fall well below nominal.`],
      ['ck', { k: 'num', q: R`Same data. Find the pooled variance $s_p^2$.`, a: 27,
        hint: R`$(9\cdot16 + 11\cdot36)/20$.`, sol: R`$(144 + 396)/20 = 27$.`,
        miss: [[26, R`That is the plain average $(16 + 36)/2$; weight by degrees of freedom.`]] }],
      ['ck', { k: 'num', q: R`$s_1 = 3$, $n_1 = 9$; $s_2 = 4$, $n_2 = 16$. Welch SE?`, a: Math.sqrt(2),
        hint: R`$9/9 + 16/16$.`, sol: R`$\sqrt{1 + 1} = \sqrt2 \approx 1.414$.`,
        miss: [[2, R`2 is the variance of the difference (and also the sum of the two SEs, $1 + 1$). Take $\sqrt{1 + 1}$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Paired measurements', goal: 'Analyse before-and-after data through the differences and see how covariance helps.', b: [
      ['p', R`When each unit is measured twice (before and after, left eye and right eye, model A and model B on the same example), the two measurements are correlated. Subtract within each pair and analyse the differences as one sample. Positive correlation makes the differences much less noisy than two independent groups would be.`],
      ['an', R`Weighing a lorry before and after loading on the same scale. The scale's own error mostly cancels in the difference.`],
      ['rule', 'Paired measurements', R`$$\mathrm{Var}(A - B) = \mathrm{Var}(A) + \mathrm{Var}(B) - 2\,\mathrm{Cov}(A, B).$$ For $n$ IID pairs with finite second moments, divide by $n$ for the mean difference. Interval: $\bar d \pm t_{n-1,\alpha/2}\,s_d/\sqrt n$ (exact for normal differences). Omitting the covariance requires a justification such as independence.`],
      ['ex', 'Five patients', R`Improvements (after − before): 2, 4, 1, 3, 5.`, [
        R`$\bar d = 3$; $s_d^2 = (1 + 1 + 4 + 0 + 4)/4 = 2.5$, $s_d \approx 1.581$.`,
        R`SE $= 1.581/\sqrt5 \approx 0.707$; $t_{4,0.025} = 2.776$.`,
        R`95% interval $3 \pm 1.963 = [1.04, 4.96]$.`]],
      ['trap', R`Running a two-independent-samples analysis on paired data. It ignores the covariance, typically overstating the SE and wasting the design's advantage.`],
      ['ck', { k: 'num', q: R`$\mathrm{Var}(A) = 16$, $\mathrm{Var}(B) = 9$, $\mathrm{Cov}(A,B) = 6$. Find $\mathrm{Var}(A - B)$.`, a: 13,
        hint: R`$16 + 9 - 12$.`, sol: R`$13$, compared with 25 if independent.`,
        miss: [[37, R`The covariance term is subtracted for a difference.`], [25, R`You dropped the covariance term.`]] }],
      ['ck', { k: 'num', q: R`Paired data: $n = 16$, $\bar d = 2.5$, $s_d = 4$, $t_{15,0.025} = 2.131$. Lower 95% endpoint?`, a: 2.5 - 2.131,
        hint: R`SE $= 4/4$.`, sol: R`$2.5 - 2.131 = 0.369$.`,
        miss: [[2.5 - 1.96, R`With $s_d$ and $n = 16$ use $t_{15}$, not 1.96.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Reversing the target and reading zero', goal: 'Flip an interval for a difference and interpret an interval that contains zero.', b: [
      ['p', R`An interval for $\mu_1 - \mu_2$ immediately gives one for $\mu_2 - \mu_1$: negate both ends and swap them. More importantly, learn what an interval containing zero does and does not say. It says "no difference" is consistent with the data; it does not say the groups are the same.`],
      ['an', R`A blurry photo that does not show a scratch on a car. That is not proof the car is unscratched: the photo might be too blurry to show one.`],
      ['rule', 'Reverse the target', R`$$[L, U] \text{ for } \mu_1 - \mu_2 \;\longmapsto\; [-U, -L] \text{ for } \mu_2 - \mu_1.$$ Containing zero does not establish approximate equality. To claim equivalence within a margin $\delta$ that matters in practice, the whole interval must lie inside $(-\delta, \delta)$ (the TOST procedure uses a $1 - 2\alpha$ interval for a level-$\alpha$ claim).`],
      ['ex', 'Flip and interpret', R`95% interval for $\mu_1 - \mu_2$: $[-3.2, 1.5]$.`, [
        R`For $\mu_2 - \mu_1$: $[-1.5, 3.2]$.`,
        R`Zero is inside: no significant difference at 5%.`,
        R`But differences as large as 3.2 in one direction are also consistent. If 1 unit matters in practice, the study cannot claim equivalence ✓.`]],
      ['trap', R`Writing $[-L, -U]$ and getting the endpoints in the wrong order. Negation reverses the order, so swap.`],
      ['ck', { k: 'vec', q: R`An interval for $\mu_A - \mu_B$ is $[-0.8, 2.6]$. Give the interval for $\mu_B - \mu_A$.`, a: [-2.6, 0.8], l: ['lower', 'upper'],
        hint: R`$[-U, -L]$.`, sol: R`$[-2.6, 0.8]$.`,
        miss: [[[0.8, -2.6], R`Negating flips the order; the lower end is $-2.6$.`], [[-0.8, 2.6], R`That is the original interval.`]] }],
      ['ck', { k: 'choice', q: R`Equivalence margin $\delta = 1$. Which 90% interval for $\mu_1 - \mu_2$ supports a claim of equivalence?`, o: [
        [R`$[-0.4, 0.7]$`, true, R`Entirely inside $(-1, 1)$.`],
        [R`$[-1.8, 0.3]$`, false, R`It contains 0 but also differences beyond $-1$.`],
        [R`$[0.3, 1.6]$`, false, R`It reaches beyond $\delta = 1$, so differences that matter are not ruled out.`]],
        hint: R`Equivalence needs the whole interval inside the margin.`, sol: R`Only $[-0.4, 0.7]$ lies entirely inside $(-1, 1)$. Containing zero is neither necessary nor sufficient for equivalence: $[0.1, 0.8]$ would also show equivalence while excluding zero.` }]
    ]},
    { id: 'l5', lv: 2, title: 'The regression model and its assumptions', goal: 'State the conditional normal-error regression model behind exact slope intervals.', b: [
      ['p', R`A regression line is an estimate, so its slope and intercept deserve intervals too. The exact $t$ intervals rest on a specific model: the mean of $Y$ is linear in $x$, the errors are independent and normal with the same variance everywhere, and the $x$ values are treated as fixed. These are real assumptions about the world, not formalities.`],
      ['an', R`Shots at a straight rail. The rail is the true line; each shot lands above or below by a normal error of the same typical size, whatever point of the rail you aim at.`],
      ['rule', 'Conditional regression model', R`$$Y_i = \beta_0 + \beta_1x_i + \varepsilon_i,\qquad \varepsilon_i \overset{\text{iid}}{\sim} N(0, \sigma^2).$$ Predictors fixed or conditioned on. Exact $t$ inference needs $\sigma^2 \gt 0$, $n \gt 2$, and $S_{xx} = \sum(x_i - \bar x)^2 \gt 0$ (not all $x$ equal). Linear mean, independent errors and constant variance are substantive assumptions.`],
      ['viz', 'regci', 'Press New sample to see how the fitted orange line wobbles around the true purple line. Add 20 fitted lines: they pinch together near the mean of x.', { b0: 2, b1: 0.5, sigma: 1.2 }],
      ['ex', 'Checking assumptions', R`Residuals from a fit of house price on area fan out: small for small houses, large for big ones.`, [
        R`Linear mean: possibly fine.`,
        R`Constant variance: violated (heteroscedasticity).`,
        R`Consequence: the usual SE for the slope is wrong; use robust (sandwich) SEs or model log price ✓.`]],
      ['trap', R`Believing the $x$ values must be normal. The model is conditional on $x$; it is the errors that are assumed normal.`],
      ['ck', { k: 'choice', q: R`Which of these is <b>not</b> an assumption of the exact $t$ interval for the slope?`, o: [
        [R`The $x_i$ are normally distributed`, true, R`$x$ is conditioned on; its distribution does not matter.`],
        [R`The errors have constant variance`, false, R`That is assumed.`],
        [R`The errors are independent`, false, R`That is assumed.`]],
        hint: R`What is random in the model?`, sol: R`Only the errors are random; normality, independence and constant variance are about them.` }]
    ]},
    { id: 'l6', lv: 2, title: 'The slope is a weighted sum of the responses', goal: 'Write the least-squares slope as a weighted sum and derive its mean and variance.', b: [
      ['p', R`The least-squares slope can be written as a fixed weighted sum of the $Y_i$: points far from $\bar x$ get large weights, points at $\bar x$ get weight zero. Because the weights are fixed numbers, the mean and variance of the slope follow from Chapter 1 and 2 rules.`],
      ['an', R`A seesaw balanced at $\bar x$. Children (data points) far from the pivot have the most leverage on the tilt; a child at the pivot changes nothing.`],
      ['rule', 'Slope weights and variation', R`$$k_i = \frac{x_i - \bar x}{S_{xx}},\qquad B_1 = \sum_i k_iY_i,\qquad E[B_1] = \beta_1,\qquad \mathrm{Var}(B_1) = \frac{\sigma^2}{S_{xx}}.$$ The fixed weights satisfy $\sum k_i = 0$, $\sum k_ix_i = 1$, $\sum k_i^2 = 1/S_{xx}$, which give the mean and variance.`],
      ['ex', 'Five points', R`$x = 1, 2, 3, 4, 5$; $y = 2, 4, 5, 4, 5$.`, [
        R`$\bar x = 3$, $S_{xx} = 4 + 1 + 0 + 1 + 4 = 10$; $k = (-0.2, -0.1, 0, 0.1, 0.2)$.`,
        R`$b_1 = -0.4 - 0.4 + 0 + 0.4 + 1.0 = 0.6$.`,
        R`Mean: $E[B_1] = \sum k_i(\beta_0 + \beta_1x_i) = \beta_0\cdot0 + \beta_1\cdot1 = \beta_1$ ✓.`]],
      ['trap', R`Thinking more data near $\bar x$ helps pin the slope. Those points have tiny weights; spreading $x$ out (bigger $S_{xx}$) is what shrinks $\mathrm{Var}(B_1)$.`],
      ['ck', { k: 'num', q: R`$x = 1,\dots,5$ and $y = 1, 3, 2, 5, 4$. Find $b_1$.`, a: 0.8,
        hint: R`$\sum k_iy_i$ with $k = (-0.2, -0.1, 0, 0.1, 0.2)$.`, sol: R`$-0.2 - 0.3 + 0 + 0.5 + 0.8 = 0.8$.`,
        miss: [[8, R`That is $S_{xy}$; divide by $S_{xx} = 10$.`]] }],
      ['ck', { k: 'num', q: R`$\sigma = 2$, $S_{xx} = 10$. Find $\mathrm{Var}(B_1)$.`, a: 0.4,
        hint: R`$\sigma^2/S_{xx}$.`, sol: R`$4/10 = 0.4$.`,
        miss: [[0.2, R`Use $\sigma^2 = 4$, not $\sigma = 2$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Residual scale and the slope interval', goal: 'Estimate sigma from residuals with n − 2 degrees of freedom and build the slope interval.', b: [
      ['p', R`$\sigma$ is unknown, so estimate it from the residuals. Two parameters were fitted (intercept and slope), so two degrees of freedom are used up and you divide the residual sum of squares by $n - 2$. Then the slope's $t$ ratio has $n - 2$ degrees of freedom.`],
      ['an', R`The same "marking your own exam" penalty as $n - 1$ for the variance, but now you chose two things (a height and a tilt) from the data, so the penalty is two.`],
      ['rule', 'Residual scale and slope interval', R`$$s^2 = \frac{\mathrm{SSE}}{n-2},\qquad b_1 \pm t_{n-2,\alpha/2}\frac{s}{\sqrt{S_{xx}}}.$$ SSE is the sum of squared residuals. The $n-2$ divisor differs from the training loss $\mathrm{SSE}/n$. Under normal errors, fitted values and residuals are orthogonal Gaussian components, which supplies the independent chi-square denominator.`],
      ['viz', 'regci', 'The data from the example. The panel shows b₁, s, SE(b₁) and the slope interval.', { xs: [1, 2, 3, 4, 5], ys: [2, 4, 5, 4, 5], b0: 2.2, b1: 0.6, sigma: 0.9 }],
      ['ex', 'Finish the five-point example', R`$b_1 = 0.6$, $b_0 = \bar y - b_1\bar x = 4 - 1.8 = 2.2$.`, [
        R`Fitted: 2.8, 3.4, 4.0, 4.6, 5.2; residuals: $-0.8, 0.6, 1.0, -0.6, -0.2$; SSE $= 2.4$.`,
        R`$s^2 = 2.4/3 = 0.8$, $s \approx 0.894$; SE$(b_1) = 0.894/\sqrt{10} \approx 0.283$.`,
        R`$t_{3,0.025} = 3.182$: $0.6 \pm 0.900 = [-0.30, 1.50]$. Five points cannot even settle the slope's sign ✓.`]],
      ['trap', R`Dividing SSE by $n$ (the training-loss convention) or by $n - 1$. With two fitted parameters the unbiased divisor is $n - 2$.`],
      ['ck', { k: 'num', q: R`In the example, what is $s^2$?`, a: 0.8,
        hint: R`SSE $= 2.4$, $n = 5$.`, sol: R`$2.4/3 = 0.8$.`,
        miss: [[0.48, R`That divides by $n = 5$; use $n - 2 = 3$.`], [0.6, R`That divides by $n-1$; two parameters were fitted.`]] }],
      ['ck', { k: 'num', q: R`Regression with $n = 12$, SSE $= 40$, $S_{xx} = 25$. Find SE$(b_1)$.`, a: 0.4,
        hint: R`$s^2 = 40/10 = 4$.`, sol: R`$s = 2$; $2/\sqrt{25} = 0.4$.`,
        miss: [[0.8, R`You used $s^2 = 4$ instead of $s = 2$ in the numerator.`], [0.16, R`That is $s^2/S_{xx}$, the variance.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'The intercept interval', goal: 'Find the intercept weights and variance and build its interval.', b: [
      ['p', R`The intercept is also a weighted sum of the $Y_i$. Its variance has two parts: the uncertainty of the overall level ($\sigma^2/n$) and the slope's uncertainty magnified by how far $x = 0$ is from the data's centre. If the data are far from $x = 0$, the intercept is an extrapolation and its interval is wide.`],
      ['an', R`Extending a ruler past the end of a table to guess where it would hit the wall. A small wobble at the table becomes a big error at the wall.`],
      ['rule', 'Intercept weights and interval', R`$$\ell_i = \frac1n - \bar xk_i,\quad B_0 = \sum_i\ell_iY_i,\quad E[B_0] = \beta_0,\quad \mathrm{Var}(B_0) = \sigma^2\left(\frac1n + \frac{\bar x^2}{S_{xx}}\right).$$ The weights satisfy $\sum\ell_i = 1$ and $\sum\ell_ix_i = 0$. $\mathrm{Cov}(\bar Y, B_1) = 0$ follows from $\sum k_i = 0$. Interval: $$b_0 \pm t_{n-2,\alpha/2}\,s\sqrt{\frac1n + \frac{\bar x^2}{S_{xx}}}.$$ This targets the mean response at $x = 0$; it is not a prediction interval for a new observation.`],
      ['ex', 'Five-point example', R`$n = 5$, $\bar x = 3$, $S_{xx} = 10$, $s \approx 0.894$, $b_0 = 2.2$.`, [
        R`$\frac1n + \frac{\bar x^2}{S_{xx}} = 0.2 + 0.9 = 1.1$.`,
        R`SE$(b_0) = 0.894\sqrt{1.1} \approx 0.938$.`,
        R`$2.2 \pm 3.182\cdot0.938 = 2.2 \pm 2.985 = [-0.79, 5.19]$.`]],
      ['trap', R`Forgetting to square $\bar x$, or treating the intercept as meaningful when $x = 0$ is far outside the data (a house with zero area).`],
      ['ck', { k: 'num', q: R`$n = 5$, $\bar x = 3$, $S_{xx} = 10$. Compute the factor $\frac1n + \frac{\bar x^2}{S_{xx}}$.`, a: 1.1,
        hint: R`$0.2 + 9/10$.`, sol: R`$0.2 + 0.9 = 1.1$.`,
        miss: [[0.5, R`Square $\bar x$: $\bar x^2 = 9$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Moving the reference point', goal: 'Centre the predictor and find the standard error of the mean response at any x.', b: [
      ['p', R`The intercept is just the fitted mean response at $x = 0$. Shift the origin to any point $c$ and the "intercept" becomes the fitted mean at $x = c$. Its standard error is smallest at $c = \bar x$, where it equals $s/\sqrt n$, and grows as $c$ moves away. That is why confidence bands around a regression line are narrowest in the middle and flare out at the ends.`],
      ['an', R`A plank balanced on a fulcrum at $\bar x$. Rocking it barely moves the middle but swings the ends a lot.`],
      ['rule', 'Move the reference point', R`$$x^* = x - c,\qquad b_0^* = b_0 + b_1c,\qquad \widehat{\mathrm{Var}}(B_0^*) = s^2\left[\frac1n + \frac{(\bar x - c)^2}{S_{xx}}\right].$$ Centring preserves predictions, slope and residuals; it changes the intercept's target to $\beta_0 + \beta_1c$. At $c = \bar x$ the SE is $s/\sqrt n$. It does not improve inference about an unchanged old origin.`],
      ['viz', 'regci', 'Slide the reference point c. The blue bar is the interval for the mean response at c; it is shortest at x̄ and equals the intercept interval at c = 0.', { xs: [1, 2, 3, 4, 5], ys: [2, 4, 5, 4, 5], b0: 2.2, b1: 0.6, sigma: 0.9, c: 0 }],
      ['ex', 'SE at three places', R`$s \approx 0.894$, $n = 5$, $\bar x = 3$, $S_{xx} = 10$.`, [
        R`$c = 3$: $0.894\sqrt{0.2} = 0.4$, the minimum ($s/\sqrt n$).`,
        R`$c = 4$: $0.894\sqrt{0.2 + 0.1} \approx 0.490$.`,
        R`$c = 0$ or $c = 6$: $0.894\sqrt{1.1} \approx 0.938$, the intercept's SE ✓ symmetric around $\bar x$.`]],
      ['trap', R`Thinking centring makes the original intercept more precise. It changes the question being answered (the mean at $\bar x$ instead of at 0), not the precision of the old answer.`],
      ['ck', { k: 'num', q: R`Same fit. SE of the fitted mean at $c = 5$? (3 decimals)`, a: Math.sqrt(0.8) * Math.sqrt(0.2 + 0.4),
        hint: R`$(\bar x - c)^2/S_{xx} = 4/10$.`, sol: R`$0.894\sqrt{0.6} \approx 0.693$.`,
        miss: [[Math.sqrt(0.8) * Math.sqrt(0.2), R`That is the SE at $\bar x$; add $(3-5)^2/10$.`]] }],
      ['ck', { k: 'num', q: R`A fit has $s = 3$ and $n = 36$. What is the SE of the fitted mean at $x = \bar x$?`, a: 0.5,
        hint: R`$s/\sqrt n$.`, sol: R`$3/6 = 0.5$.`,
        miss: [[3, R`Divide by $\sqrt n$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Prediction intervals', goal: 'Build an interval for a new observation and contrast it with the mean-response interval.', b: [
      ['p', R`A confidence interval for the mean response at $x_0$ says where the <i>average</i> $Y$ at $x_0$ lies. A new individual observation also carries its own error $\varepsilon$, so a prediction interval adds $\sigma^2$ to the variance. However much data you collect, the prediction interval never shrinks below about $\pm z\sigma$.`],
      ['an', R`Predicting the average height of all 10-year-olds versus the height of the next 10-year-old who walks in. The first gets sharp with data; the second is always limited by how much children vary.`],
      ['rule', 'Mean response versus new observation', R`At $x_0$, with $\hat y_0 = b_0 + b_1x_0$: $$\text{mean: } \hat y_0 \pm t_{n-2,\alpha/2}\,s\sqrt{\frac1n + \frac{(x_0 - \bar x)^2}{S_{xx}}},\qquad \text{new } Y: \hat y_0 \pm t_{n-2,\alpha/2}\,s\sqrt{1 + \frac1n + \frac{(x_0 - \bar x)^2}{S_{xx}}}.$$ Both assume the model still holds at $x_0$; extrapolating beyond the data's range adds model risk no formula captures.`],
      ['viz', 'regci', 'Show the prediction band (purple dashed) alongside the confidence band (blue). Press New sample a few times: most points fall inside the prediction band, not the confidence band.', { b0: 2, b1: 0.5, sigma: 1.2, pred: true }],
      ['ex', 'Five-point example at x₀ = 3', R`$s \approx 0.894$, $t_{3,0.025} = 3.182$.`, [
        R`Mean: $3.182\cdot0.894\sqrt{0.2} \approx 1.27$.`,
        R`New observation: $3.182\cdot0.894\sqrt{1.2} \approx 3.12$.`,
        R`$\hat y_0 = 4$: mean in $[2.73, 5.27]$, a new $Y$ in $[0.88, 7.12]$.`]],
      ['trap', R`Using the confidence band to say where new data points will fall. It is far too narrow for that; typically many points lie outside it.`],
      ['ck', { k: 'num', q: R`Same fit. Half-width of the 95% prediction interval at $x_0 = 3$? (2 decimals)`, a: 3.182 * Math.sqrt(0.8) * Math.sqrt(1.2),
        hint: R`$t\,s\sqrt{1 + 1/n}$.`, sol: R`$3.182\cdot0.894\cdot1.095 \approx 3.12$.`,
        miss: [[3.182 * Math.sqrt(0.8) * Math.sqrt(0.2), R`That is the mean-response half-width; add 1 under the root.`]] }],
      ['ck', { k: 'choice', q: R`As $n \to \infty$ with fixed $x_0$ inside the data range, the 95% prediction interval half-width tends to:`, o: [
        [R`0`, false, R`The new observation's own noise $\sigma$ never averages away.`],
        [R`about $1.96\,\sigma$`, true, R`$1/n$ and $(x_0-\bar x)^2/S_{xx}$ vanish, $s \to \sigma$, $t \to 1.96$.`],
        [R`infinity`, false, R`It shrinks to a positive limit.`]],
        hint: R`Which term under the root does not depend on $n$?`, sol: R`The "1" stays: half-width $\to 1.96\sigma$.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Many intervals at once, and comparing two models', goal: 'Control the chance that any of several intervals misses, and compare models with a paired interval.', b: [
      ['p', R`Each 95% interval misses 5% of the time. Report ten of them and the chance at least one misses is much higher. The Bonferroni fix: to make all $m$ intervals hold together with probability at least $1 - \alpha$, build each at level $1 - \alpha/m$. And when two models are scored on the same test set, compare them with a paired interval on the per-example differences.`],
      ['an', R`Buying many lottery tickets. Each has a small chance, but buy enough and something "surprising" is almost certain to happen.`],
      ['rule', 'Simultaneous coverage and paired model comparison', R`Bonferroni: $P(\text{all } m \text{ cover}) \ge 1 - m\cdot\frac\alpha m = 1-\alpha$ by the union bound, for any dependence.<br>Two models on the same $n$ test examples: let $D_i = \mathbf 1[\text{A right}] - \mathbf 1[\text{B right}] \in \{-1, 0, 1\}$. Then $\bar D$ is the accuracy difference with $\widehat{\mathrm{SE}} = \sqrt{\widehat{\mathrm{Var}}(D)/n}$; only the examples where the models disagree contribute.`],
      ['ex', 'Model A versus model B', R`1000 test examples: A right and B wrong on 30, A wrong and B right on 18, otherwise they agree.`, [
        R`$\bar D = (30 - 18)/1000 = 0.012$; $\overline{D^2} = 48/1000 = 0.048$; $\widehat{\mathrm{Var}}(D) = 0.048 - 0.012^2 \approx 0.0479$.`,
        R`SE $= \sqrt{0.0479/1000} \approx 0.0069$; 95% interval $0.012 \pm 0.0136 = [-0.002, 0.026]$.`,
        R`Treating the two accuracies as independent would give SE $\approx 0.0138$, twice as large: pairing doubles the precision here ✓.`]],
      ['trap', R`Reporting the best of many comparisons with an unadjusted interval. Selection inflates apparent effects; adjust (Bonferroni or better) or confirm on fresh data.`],
      ['ck', { k: 'num', q: R`Ten independent 95% intervals. Probability all ten cover? (4 decimals)`, a: Math.pow(0.95, 10),
        hint: R`$0.95^{10}$.`, sol: R`$\approx 0.5987$: a 40% chance at least one misses.`,
        miss: [[0.95, R`That is one interval.`], [0.5, R`Bonferroni's union bound gives $1 - 10\cdot0.05 = 0.5$ as a lower limit; with independence the exact value is $0.95^{10}$.`]] }],
      ['ck', { k: 'num', q: R`Bonferroni with $m = 5$ two-sided intervals and family level 95%. Which $z$ cutoff does each use?`, a: 2.576,
        hint: R`Each at level $1 - 0.05/5 = 0.99$.`, sol: R`$z_{0.005} \approx 2.576$.`,
        miss: [[1.96, R`1.96 is for one 95% interval, not a family of five.`], [2.326, R`Split $\alpha/m = 0.01$ over two tails: $z_{0.005}$.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'The general pattern: any linear combination', goal: 'Compute the standard error of any linear combination of coefficients with the matrix formula.', b: [
      ['p', R`Every interval in this chapter is a special case of one formula. In matrix regression $\mathbf y = X\boldsymbol\beta + \boldsymbol\varepsilon$, the least-squares estimate is $\hat{\boldsymbol\beta} = (X^TX)^{-1}X^T\mathbf y$ with covariance $\sigma^2(X^TX)^{-1}$. Any quantity $\mathbf c^T\boldsymbol\beta$ (a slope, an intercept, a mean response, a contrast between groups) gets the interval estimate plus or minus $t$ times $s\sqrt{\mathbf c^T(X^TX)^{-1}\mathbf c}$.`],
      ['an', R`A master key. Slope, intercept and mean-response intervals are all the same lock opened with different choices of $\mathbf c$.`],
      ['rule', 'Intervals for linear combinations', R`With $p$ coefficients, $s^2 = \mathrm{SSE}/(n-p)$ and $$\mathbf c^T\hat{\boldsymbol\beta} \pm t_{n-p,\alpha/2}\,s\sqrt{\mathbf c^T(X^TX)^{-1}\mathbf c}.$$ Simple regression: $X$ has rows $(1, x_i)$, $p = 2$; $\mathbf c = (0,1)$ gives the slope, $(1,0)$ the intercept, $(1, x_0)$ the mean response at $x_0$.`],
      ['ex', 'Recover the earlier formulas', R`$x = 1,\dots,5$: $X^TX = \begin{bmatrix} 5 & 15 \\ 15 & 55 \end{bmatrix}$, $\det = 50$.`, [
        R`$(X^TX)^{-1} = \frac1{50}\begin{bmatrix} 55 & -15 \\ -15 & 5 \end{bmatrix} = \begin{bmatrix} 1.1 & -0.3 \\ -0.3 & 0.1 \end{bmatrix}$.`,
        R`Slope: $0.1 = 1/S_{xx}$ ✓. Intercept: $1.1 = \frac1n + \frac{\bar x^2}{S_{xx}}$ ✓. $\mathrm{Cov}(B_0, B_1) = -0.3\sigma^2 = -\bar x\sigma^2/S_{xx}$.`,
        R`Mean at $x_0 = 3$: $1.1 - 2(0.3)(3) + 0.1(9) = 0.2 = 1/n$ ✓.`]],
      ['trap', R`Adding the variances of $b_0$ and $b_1x_0$ to get the variance of $b_0 + b_1x_0$, forgetting their covariance. The matrix formula keeps it automatically.`],
      ['ck', { k: 'num', q: R`Same $X$. Compute $\mathbf c^T(X^TX)^{-1}\mathbf c$ for $\mathbf c = (1, 4)$.`, a: 0.3,
        hint: R`$1.1 + 2(4)(-0.3) + 16(0.1)$.`, sol: R`$1.1 - 2.4 + 1.6 = 0.3 = \frac15 + \frac{(4-3)^2}{10}$ ✓.`,
        miss: [[2.7, R`You dropped the covariance term $2\cdot4\cdot(-0.3) = -2.4$.`]] }],
      ['ck', { k: 'num', q: R`A regression has $n = 30$ observations and $p = 4$ coefficients. How many degrees of freedom does $s^2$ have?`, a: 26,
        hint: R`$n - p$.`, sol: R`$30 - 4 = 26$.`,
        miss: [[28, R`$n - 2$ is for simple regression with 2 coefficients.`], [29, R`$n - 1$ fits only a mean.`]] }]
    ]}
  ],
  practice: [
    [1, R`$\bar x_1 = 15.2$, $\sigma_1 = 3$, $n_1 = 36$; $\bar x_2 = 13.9$, $\sigma_2 = 4$, $n_2 = 64$. Give a 95% interval for $\mu_1 - \mu_2$.`, R`$v = 9/36 + 16/64$.`, R`$v = 0.25 + 0.25 = 0.5$, $\sqrt v \approx 0.707$; $1.3 \pm 1.386 = [-0.09, 2.69]$.`],
    [2, R`Compute Welch's degrees of freedom for $s_1 = 5$, $n_1 = 8$; $s_2 = 5$, $n_2 = 8$, and compare with the pooled $\nu$.`, R`Equal terms $25/8$.`, R`$\nu = (2\cdot3.125)^2/(2\cdot3.125^2/7) = 4\cdot7/2 = 14 = n_1 + n_2 - 2$. With equal variances and sizes, Welch and pooled agree.`],
    [2, R`Eight runners' times before and after training give differences with $\bar d = -4.5$ s and $s_d = 6$ s. Give a 95% interval ($t_{7,0.025} = 2.365$). What would ignoring the pairing risk?`, R`SE $= 6/\sqrt8$.`, R`SE $\approx 2.121$; $-4.5 \pm 5.02 = [-9.52, 0.52]$. An unpaired analysis would treat between-runner variation (large) as noise, inflating the SE and making a real improvement harder to detect.`],
    [2, R`The interval for $\mu_{\text{new}} - \mu_{\text{old}}$ is $[-2.1, -0.4]$. Give the interval for $\mu_{\text{old}} - \mu_{\text{new}}$ and interpret.`, R`$[-U, -L]$.`, R`$[0.4, 2.1]$: the old process is higher by 0.4 to 2.1 units; zero is excluded, so the difference is significant at 5%.`],
    [2, R`$x = 0, 1, 2, 3$, $y = 1, 3, 4, 8$. Compute $b_1$ with the weights and $b_0$.`, R`$\bar x = 1.5$, $S_{xx} = 5$.`, R`$k = (-0.3, -0.1, 0.1, 0.3)$; $b_1 = -0.3 - 0.3 + 0.4 + 2.4 = 2.2$; $\bar y = 4$, $b_0 = 4 - 2.2\cdot1.5 = 0.7$.`],
    [3, R`For the data in the previous problem, find $s^2$ and a 95% slope interval ($t_{2,0.025} = 4.303$).`, R`Residuals $0.3, 0.1, -1.1, 0.7$.`, R`SSE $= 0.09 + 0.01 + 1.21 + 0.49 = 1.8$; $s^2 = 1.8/2 = 0.9$; SE$(b_1) = \sqrt{0.9/5} \approx 0.424$; $2.2 \pm 1.825 = [0.37, 4.03]$.`],
    [3, R`Same data: 95% intercept interval.`, R`$\frac1n + \frac{\bar x^2}{S_{xx}} = 0.25 + 0.45$.`, R`SE$(b_0) = \sqrt{0.9}\sqrt{0.7} \approx 0.794$; $0.7 \pm 4.303\cdot0.794 = 0.7 \pm 3.42 = [-2.72, 4.12]$.`],
    [3, R`Prove $\sum k_i = 0$, $\sum k_ix_i = 1$, $\sum k_i^2 = 1/S_{xx}$, and deduce $\mathrm{Var}(B_1) = \sigma^2/S_{xx}$.`, R`$\sum(x_i - \bar x) = 0$ and $\sum(x_i - \bar x)x_i = S_{xx}$.`, R`$\sum k_i = \frac{1}{S_{xx}}\sum(x_i - \bar x) = 0$. $\sum k_ix_i = \frac{1}{S_{xx}}\sum(x_i-\bar x)x_i = \frac{1}{S_{xx}}\sum(x_i - \bar x)^2 = 1$ (subtracting $\bar x\sum(x_i - \bar x) = 0$). $\sum k_i^2 = S_{xx}/S_{xx}^2 = 1/S_{xx}$. With independent errors of variance $\sigma^2$: $\mathrm{Var}(\sum k_iY_i) = \sigma^2\sum k_i^2 = \sigma^2/S_{xx}$.`],
    [3, R`Show $\mathrm{Cov}(\bar Y, B_1) = 0$ and use it to derive $\mathrm{Var}(B_0)$.`, R`$B_0 = \bar Y - \bar xB_1$.`, R`$\mathrm{Cov}(\bar Y, B_1) = \mathrm{Cov}(\sum\frac1nY_i, \sum k_iY_i) = \frac{\sigma^2}{n}\sum k_i = 0$. So $\mathrm{Var}(B_0) = \mathrm{Var}(\bar Y) + \bar x^2\mathrm{Var}(B_1) = \sigma^2\left(\frac1n + \frac{\bar x^2}{S_{xx}}\right)$.`],
    [4, R`<b>Model comparison.</b> On 2000 test examples, model A is right and B wrong on 70; A wrong and B right on 40. Give the paired 95% interval for the accuracy difference. Is A significantly better?`, R`$\bar D = 30/2000$; $\overline{D^2} = 110/2000$.`, R`$\bar D = 0.015$; $\widehat{\mathrm{Var}}(D) = 0.055 - 0.000225 \approx 0.05478$; SE $= \sqrt{0.05478/2000} \approx 0.00523$; $0.015 \pm 0.0103 = [0.0047, 0.0253]$. Zero excluded: A is better at the 5% level. (This is the interval counterpart of McNemar's test.)`],
    [4, R`You report 95% intervals for the mean response at 20 different $x$ values and want them all to hold together with 95% confidence. Give the Bonferroni cutoff (normal approximation) and name a method designed for the whole line.`, R`$\alpha/m = 0.0025$, two-sided.`, R`Each at $1 - 0.0025$: $z_{0.00125} \approx 3.02$. For simultaneous coverage of the whole regression line, the Working–Hotelling band uses $\sqrt{2F_{2,n-2,\alpha}}$ in place of $t$, valid for every $x$ at once, and is often narrower than Bonferroni for many points.`],
    [4, R`<b>Heteroscedasticity.</b> Explain why, if $\mathrm{Var}(\varepsilon_i) = \sigma_i^2$ varies, the slope variance is $\sum k_i^2\sigma_i^2$ instead of $\sigma^2/S_{xx}$, and how the "sandwich" estimator handles it.`, R`$B_1 = \sum k_iY_i$ with fixed weights.`, R`$\mathrm{Var}(B_1) = \sum k_i^2\,\mathrm{Var}(Y_i) = \sum k_i^2\sigma_i^2$, which equals $\sigma^2/S_{xx}$ only when all $\sigma_i^2 = \sigma^2$. The sandwich (White) estimator plugs in squared residuals: $\widehat{\mathrm{Var}}(B_1) = \sum k_i^2e_i^2$. In matrix form $(X^TX)^{-1}\big(\sum e_i^2\mathbf x_i\mathbf x_i^T\big)(X^TX)^{-1}$: the "bread, meat, bread" that gives the name. It keeps intervals valid without modelling how the variance changes.`]
  ]
});
}
