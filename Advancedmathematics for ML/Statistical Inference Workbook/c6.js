{
COURSE.push({
  id: 'c6', num: '6', title: 'Confidence intervals for a mean, a proportion and a variance', blurb: 'Cutoffs, z and t intervals, what "95% confidence" really means, planning n, then Wald, Wilson and exact intervals for proportions and the intervals used to report ML results.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Upper-tail cutoffs', goal: 'Find the z cutoff for any confidence level using the upper-tail convention.', b: [
      ['p', R`Every interval in this chapter uses a cutoff: a number $z_p$ that leaves probability $p$ in the upper tail of the standard normal. For a two-sided interval at level $1 - \alpha$ (say 95%, so $\alpha = 0.05$), split $\alpha$ into two tails of $\alpha/2$ each and use $z_{\alpha/2}$.`],
      ['an', R`Trimming a loaf: to keep the middle 95%, cut 2.5% off each end. The cutoff is where the knife goes.`],
      ['rule', 'Upper-tail cutoff convention', R`$$P(Z \gt z_p) = p,\qquad z_p = \Phi^{-1}(1 - p).$$ Two-sided level $1-\alpha$: use $p = \alpha/2$. A lower-tail ($\Phi$) table needs $1 - \alpha/2$ instead.<br>Common values: $z_{0.10} = 1.282$, $z_{0.05} = 1.645$, $z_{0.025} = 1.960$, $z_{0.005} = 2.576$.`],
      ['viz', 'dist', 'Slide the level. Each red tail holds α/2; the cutoff is z_{α/2}.', { mode: 'z', level: 0.95 }],
      ['ex', 'A 90% interval', R`Which cutoff does a two-sided 90% interval need?`, [
        R`$1 - \alpha = 0.90$, so $\alpha = 0.10$ and $\alpha/2 = 0.05$.`,
        R`$z_{0.05} = \Phi^{-1}(0.95) \approx 1.645$.`,
        R`Check: $P(-1.645 \lt Z \lt 1.645) = 0.95 - 0.05 = 0.90$ ✓.`]],
      ['trap', R`Using $z_\alpha$ instead of $z_{\alpha/2}$ for a two-sided interval: for 95% that gives 1.645, and the "95%" interval actually covers only 90%.`],
      ['ck', { k: 'num', q: R`What cutoff does a two-sided 99% interval use?`, a: 2.576,
        hint: R`$\alpha/2 = 0.005$.`, sol: R`$z_{0.005} = \Phi^{-1}(0.995) \approx 2.576$.`,
        miss: [[2.326, R`2.326 is $z_{0.01}$, putting all of $\alpha$ in one tail.`]] }],
      ['ck', { k: 'num', q: R`A two-sided interval uses $z_{0.10} = 1.282$. What is its confidence level (as a decimal)?`, a: 0.8,
        hint: R`$\alpha/2 = 0.10$.`, sol: R`$\alpha = 0.20$, level $0.80$.`,
        miss: [[0.9, R`Two tails of 0.10 each leave 0.80 in the middle.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The z interval for a mean', goal: 'Compute a confidence interval for a mean when sigma is known.', b: [
      ['p', R`If $\sigma$ is known, the sample mean is within $z_{\alpha/2}\,\sigma/\sqrt n$ of $\mu$ with probability $1 - \alpha$. Turning that around gives an interval: estimate plus or minus a <b>margin of error</b>.`],
      ['an', R`A net cast around your best guess. The net's half-width is set by how jumpy the estimate is (the SE) and how sure you want to be (the cutoff).`],
      ['rule', 'Known-variance mean interval', R`$$\bar x \pm z_{\alpha/2}\frac{\sigma}{\sqrt n}.$$ The margin is $z_{\alpha/2}\sigma/\sqrt n$; the full width is twice that. Exact unrounded coverage for $n \ge 1$ IID normal observations with known $\sigma \gt 0$; for non-normal data the CLT makes coverage approximate.`],
      ['ex', 'A 95% interval', R`$\bar x = 52.3$, $\sigma = 6$, $n = 36$.`, [
        R`SE $= 6/6 = 1$.`,
        R`Margin $= 1.96\cdot 1 = 1.96$.`,
        R`Interval $[50.34, 54.26]$, width $3.92$.`]],
      ['trap', R`Calling the full width the margin of error. A poll "accurate to ±3 points" has width 6.`],
      ['ck', { k: 'num', q: R`$\sigma = 10$, $n = 25$, 95% level. What is the margin of error?`, a: 3.92,
        hint: R`$1.96\cdot\sigma/\sqrt n$.`, sol: R`$1.96\cdot 2 = 3.92$.`,
        miss: [[7.84, R`That is the full width; the margin is half of it.`]] }],
      ['ck', { k: 'num', q: R`$\bar x = 100$, $\sigma = 12$, $n = 16$, 90% level. What is the lower endpoint?`, a: 100 - 1.645 * 3,
        hint: R`SE $= 3$, cutoff 1.645.`, sol: R`$100 - 1.645\cdot3 = 95.065$.`,
        miss: [[94.12, R`1.96 is the 95% cutoff; 90% uses 1.645.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'What 95% confidence means', goal: 'State correctly what the confidence level promises about a random interval.', b: [
      ['p', R`Before sampling, the interval's endpoints are random; $\mu$ is a fixed number. "95% confidence" means: if you repeated the whole procedure many times, about 95% of the intervals produced would contain $\mu$. After you compute one interval, it either contains $\mu$ or it does not; the 95% describes the method's track record.`],
      ['an', R`A ring-toss machine that rings the peg 95% of the time. After one throw, the ring is either on the peg or not, but you trust the machine because of its record.`],
      ['rule', 'Coverage of a random interval', R`$$P_\mu\{L(\mathbf X) \le \mu \le U(\mathbf X)\} = 1 - \alpha.$$ $\mu$ is fixed and the endpoints depend on the sample. Coverage describes the procedure. It is not a posterior probability that $\mu$ lies in a computed interval, and not a range holding $1-\alpha$ of individual observations.`],
      ['viz', 'cisim', 'Each line is the interval from one fresh sample of size 10. Red lines miss the green truth. Draw 1000 and compare the hit rate with 95%.', { method: 'z', n: 10, level: 0.95 }],
      ['ex', 'Many studies', R`20 independent studies each report a 95% interval.`, [
        R`Each misses its target with probability 0.05.`,
        R`Expected misses: $20\cdot 0.05 = 1$.`,
        R`Chance all 20 cover: $0.95^{20} \approx 0.36$. Some miss is likely, and you cannot tell which.`]],
      ['trap', R`Saying "there is a 95% probability that $\mu$ is in $[50.34, 54.26]$". In this framework $\mu$ is not random; that sentence needs a Bayesian prior (Chapter 5's MAP idea taken further).`],
      ['ck', { k: 'choice', q: R`A 95% interval for mean height is [170, 174] cm. Which statement is right?`, o: [
        [R`95% of people are between 170 and 174 cm.`, false, R`The interval is for the mean, not for individuals; it is much narrower than the spread of heights.`],
        [R`The method that produced it captures the true mean in 95% of samples.`, true, R`Coverage is a property of the procedure.`],
        [R`$\mu$ moves around inside [170, 174] 95% of the time.`, false, R`$\mu$ is fixed; the intervals move.`]],
        hint: R`What is random here?`, sol: R`The endpoints are random; $\mu$ is fixed; 95% is the long-run capture rate.` }],
      ['ck', { k: 'num', q: R`20 independent 95% intervals. What is the probability that all of them cover? (3 decimals)`, a: Math.pow(0.95, 20),
        hint: R`Multiply.`, sol: R`$0.95^{20} \approx 0.358$.`,
        miss: [[0.95, R`That is one interval; all 20 must cover.`], [0.05, R`That is one interval's miss probability.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Pivots and one-sided bounds', goal: 'Build an interval by inverting a pivot, including one-sided confidence bounds.', b: [
      ['p', R`The trick behind every interval: find a <b>pivot</b>, a function of the data and the parameter whose distribution is completely known (it does not depend on the parameter). Write a probability statement about the pivot, then solve the inequalities for the parameter. If you only care about one direction (a minimum strength, a maximum error rate), put all of $\alpha$ in one tail.`],
      ['an', R`A seesaw with one end you can see (the data) and one you cannot (the parameter). The pivot is the plank: its behaviour is fixed and known, so pinning the visible end down pins the hidden one too.`],
      ['rule', 'Invert a pivot', R`$Z = \dfrac{\bar X - \mu}{\sigma/\sqrt n} \sim N(0,1)$ for every $\mu$, so $$P\Big(-z_{\alpha/2} \le \frac{\bar X - \mu}{\sigma/\sqrt n} \le z_{\alpha/2}\Big) = 1-\alpha \iff P\Big(\bar X - z_{\alpha/2}\tfrac{\sigma}{\sqrt n} \le \mu \le \bar X + z_{\alpha/2}\tfrac{\sigma}{\sqrt n}\Big) = 1-\alpha.$$ One-sided lower bound: $\mu \ge \bar x - z_\alpha\sigma/\sqrt n$ at level $1-\alpha$.`],
      ['ex', 'A minimum strength', R`Rope strength: $\bar x = 20$ kN, $\sigma = 4$, $n = 16$. Give a 95% lower confidence bound.`, [
        R`One-sided: use $z_{0.05} = 1.645$.`,
        R`SE $= 4/4 = 1$.`,
        R`$\mu \ge 20 - 1.645 = 18.355$ kN with 95% confidence.`]],
      ['trap', R`Using a statistic that depends on unknown quantities beyond the parameter of interest. $(\bar X - \mu)/(\sigma/\sqrt n)$ is a pivot only if $\sigma$ is known; otherwise you need the $t$ pivot of the next lesson.`],
      ['ck', { k: 'num', q: R`Same rope, 95% one-sided lower bound with $n = 64$ instead.`, a: 20 - 1.645 * 0.5,
        hint: R`SE $= 4/8$.`, sol: R`$20 - 1.645\cdot0.5 \approx 19.18$.`,
        miss: [[20 - 1.96 * 0.5, R`A one-sided 95% bound uses 1.645, not 1.96.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The t interval', goal: 'Compute a confidence interval for a mean with sigma estimated by s.', b: [
      ['p', R`When $\sigma$ is unknown (almost always), replace it with $s$ and the normal cutoff with the $t$ cutoff on $n-1$ degrees of freedom. The $t$ cutoff is larger, which widens the interval just enough to pay for not knowing $\sigma$.`],
      ['an', R`Driving in fog: you leave a bigger gap to the car in front, because your estimate of the distance is itself uncertain.`],
      ['rule', 'Unknown-variance mean interval', R`$$\bar x \pm t_{n-1,\alpha/2}\frac{s}{\sqrt n},\qquad s^2 = \frac{\sum(x_i - \bar x)^2}{n-1},\quad P(T_\nu \gt t_{\nu,p}) = p.$$ Exact for IID normal data with $n \ge 2$ (via the pivot $(\bar X - \mu)/(S/\sqrt n) \sim t_{n-1}$). For non-normal IID data with finite variance it is only asymptotically justified. $t_{8,0.025} = 2.306$, $t_{15,0.025} = 2.131$, $t_{4,0.025} = 2.776$.`],
      ['viz', 'cisim', 'Compare "t interval" with "z cutoff with s" at n = 5: the second undercovers. Also try a skewed population with the t interval.', { method: 't', n: 5, level: 0.95, methods: ['t', 'zs', 'z'], pops: ['normal', 'skew', 'lognorm'] }],
      ['ex', 'Nine measurements', R`$n = 9$, $\bar x = 24.6$, $s = 3.0$, 95%.`, [
        R`$t_{8,0.025} = 2.306$.`,
        R`SE $= 3/3 = 1$; margin $= 2.306$.`,
        R`Interval $[22.29, 26.91]$, wider than the $z$ version $[22.64, 26.56]$.`]],
      ['trap', R`Plugging $s$ into the $z$ formula for small $n$. At $n = 5$ that "95%" interval really covers about 88%.`],
      ['ck', { k: 'num', q: R`$n = 16$, $\bar x = 50$, $s = 8$, 95%. Find the upper endpoint ($t_{15,0.025} = 2.131$).`, a: 50 + 2.131 * 2,
        hint: R`SE $= 2$.`, sol: R`$50 + 2.131\cdot2 = 54.262$.`,
        miss: [[53.92, R`1.96 is the normal cutoff; with $s$ and $n = 16$ use $t_{15}$.`]] }],
      ['ck', { k: 'choice', q: R`Which assumption makes the $t$ interval exact?`, o: [
        [R`IID normal observations`, true, R`It supplies the chi-square law of $S^2$ and its independence from $\bar X$.`],
        [R`$n \ge 30$`, false, R`Large $n$ gives approximate, not exact, coverage.`],
        [R`Known $\sigma$`, false, R`With known $\sigma$ you would use $z$.`]],
        hint: R`Where did the $t$ law come from in Chapter 3?`, sol: R`Normality gives the exact $t_{n-1}$ pivot.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Planning the sample size', goal: 'Choose n so a future interval has a target margin of error.', b: [
      ['p', R`Before collecting data, decide how precise you need to be. Setting the margin $z\sigma/\sqrt n$ equal to a target $E$ and solving for $n$ gives the sample size; always round <i>up</i>. For a proportion, $p(1-p) \le 1/4$ gives a safe worst case.`],
      ['an', R`Buying enough paint: compute the exact amount, then round up to the next whole tin. Rounding down leaves a patch unpainted.`],
      ['rule', 'Sample size for a margin', R`Mean: $n \ge \left(\dfrac{z_{\alpha/2}\,\sigma}{E}\right)^2$. Proportion (worst case $p = 1/2$): $n \ge \left(\dfrac{z_{\alpha/2}}{2E}\right)^2$. Take the next integer.`],
      ['ex', 'Mean with σ = 15', R`Margin $E = 3$ at 95%.`, [
        R`$n \ge (1.96\cdot15/3)^2 = 9.8^2 = 96.04$.`,
        R`Round up: $n = 97$.`,
        R`Check: $1.96\cdot15/\sqrt{97} \approx 2.985 \le 3$ ✓; with 96 it would be $3.0006$.`]],
      ['trap', R`Rounding to the nearest integer. 96.04 rounds to 96, which misses the target.`],
      ['ck', { k: 'num', q: R`$\sigma = 8$, margin $E = 2$, 95%. Smallest $n$?`, a: 62,
        hint: R`$(1.96\cdot8/2)^2 = 61.47$.`, sol: R`Round up to 62.`,
        miss: [[61, R`61 gives a margin slightly above 2; always round up.`]] }],
      ['ck', { k: 'num', q: R`Poll with margin 5 points ($E = 0.05$) at 95%, worst case. Smallest $n$?`, a: 385,
        hint: R`$(1.96/0.1)^2 = 384.16$.`, sol: R`Round up to 385.`,
        miss: [[384, R`384 falls just short; round up.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'The Wald interval for a proportion', goal: 'Compute the textbook proportion interval and recognise when it breaks.', b: [
      ['p', R`The simplest interval for a proportion copies the $z$ interval: estimate $\pm$ cutoff times estimated SE. It is easy and fine for moderate $p$ and large $n$, but it is only approximate, and for rare outcomes it can be badly wrong.`],
      ['an', R`Measuring a room with a tape measure that stretches. Fine for the middle of the room, unreliable near the walls (proportions near 0 or 1).`],
      ['rule', 'Wald proportion interval', R`$$\hat p \pm z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}},\qquad \hat p = k/n.$$ IID Bernoulli trials. Approximate; sparse outcomes can give poor coverage, bounds below 0 or above 1, or a zero-width interval at $\hat p = 0$ or 1.`],
      ['viz', 'cisim', 'Wald with n = 30 and true p = 0.05: the exact coverage is far below 95%. Move p toward 0.5.', { method: 'wald', n: 30, p: 0.05, level: 0.95, methods: ['wald', 'wilson', 'cp'] }],
      ['ex', 'Survey', R`56 of 200 say yes.`, [
        R`$\hat p = 0.28$, $\widehat{\mathrm{SE}} = \sqrt{0.28\cdot0.72/200} \approx 0.03175$.`,
        R`Margin $= 1.96\cdot 0.03175 \approx 0.0622$.`,
        R`95% interval $\approx [0.218, 0.342]$.`]],
      ['trap', R`Reporting $[0, 0]$ after 0 defects in 30 items. The Wald interval collapses because its SE is estimated at $\hat p = 0$; the true $p$ could easily be several percent.`],
      ['ck', { k: 'num', q: R`120 of 400 succeed. What is the 95% Wald margin? (4 decimals)`, a: 1.96 * Math.sqrt(0.21 / 400),
        hint: R`$\hat p = 0.3$.`, sol: R`$1.96\sqrt{0.21/400} \approx 1.96\cdot0.02291 \approx 0.0449$.`,
        miss: [[Math.sqrt(0.21 / 400), R`That is the SE; multiply by 1.96.`]] }],
      ['ck', { k: 'choice', q: R`0 successes in 25 trials. What does the Wald 95% interval give?`, o: [
        [R`$[0, 0]$: it collapses`, true, R`$\hat p(1-\hat p) = 0$, so the margin is 0.`],
        [R`$[0, 0.14]$`, false, R`That is roughly what the exact or Wilson method gives, not Wald.`],
        [R`It cannot be computed`, false, R`It can, and gives a misleading zero width.`]],
        hint: R`Plug $\hat p = 0$ into the margin.`, sol: R`Margin $= 1.96\sqrt{0} = 0$, so $[0,0]$.` }]
    ]},
    { id: 'l8', lv: 3, title: 'The Wilson interval', goal: 'Invert the score test to get the Wilson interval by solving a quadratic in p.', b: [
      ['p', R`The Wald interval's flaw is that it estimates the SE at $\hat p$. Wilson's idea: keep the true SE $\sqrt{p(1-p)/n}$ in the inequality and ask which candidate values $p$ are consistent with the data. Squaring gives a quadratic inequality in $p$, solved between its two roots. The result never collapses and stays inside $[0,1]$.`],
      ['an', R`Instead of judging every suspect by the same yardstick, you judge each suspect by their own yardstick. Suspects near 0 have small spreads and get judged strictly, which is what fixes the boundary problem.`],
      ['rule', 'Wilson inversion', R`Keep $p$ with $|\hat p - p| \le z\sqrt{p(1-p)/n}$, $z = z_{\alpha/2}$. Squaring: $$(n + z^2)p^2 - (2n\hat p + z^2)p + n\hat p^2 \le 0.$$ The solution is between the roots: $$\frac{\hat p + \frac{z^2}{2n} \pm z\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}}}{1 + z^2/n}.$$ The algebra is exact; the coverage remains approximate because the normal reference is.`],
      ['viz', 'propci', 'The V is |p̂ − p|. The blue curve is z√(p(1−p)/n). Wilson keeps the p where the V is under the curve; Wald uses the flat orange line instead. Set k = 0.', { n: 20, k: 2, level: 0.95 }],
      ['ex', 'Zero successes in 10', R`$\hat p = 0$, $n = 10$, $z = 1.96$, $z^2 = 3.8416$.`, [
        R`Quadratic: $(10 + 3.8416)p^2 - 3.8416p + 0 \le 0$.`,
        R`Factor: $p\big(13.8416p - 3.8416\big) \le 0$, so $0 \le p \le 3.8416/13.8416$.`,
        R`Wilson: $[0, 0.2775]$, a sensible interval where Wald gave $[0,0]$ ✓.`]],
      ['trap', R`Expecting the Wilson interval to be centred at $\hat p$. Its centre $(\hat p + z^2/2n)/(1 + z^2/n)$ is pulled toward $1/2$, more so for small $n$.`],
      ['ck', { k: 'num', q: R`0 successes in 20 trials, 95%. What is the Wilson upper bound? (4 decimals)`, a: 3.8416 / 23.8416,
        hint: R`$z^2/(n + z^2)$ when $\hat p = 0$.`, sol: R`$3.8416/23.8416 \approx 0.1611$.`,
        miss: [[0, R`That is the collapsed Wald answer.`]] }],
      ['ck', { k: 'num', q: R`2 successes in 20, 95%. What is the Wilson centre $(\hat p + z^2/2n)/(1 + z^2/n)$? (3 decimals)`, a: (0.1 + 3.8416 / 40) / (1 + 3.8416 / 20),
        hint: R`$\hat p = 0.1$, $z^2/2n = 0.096$, $1 + z^2/n = 1.192$.`, sol: R`$0.196/1.192 \approx 0.164$; the interval is about $[0.028, 0.301]$.`,
        miss: [[0.1, R`0.1 is $\hat p$; the Wilson centre is shifted toward 1/2.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Zero successes: the exact upper bound', goal: 'Compute the exact binomial upper bound when nothing happened, and the rule of three.', b: [
      ['p', R`If you test $n$ items and see no failures, how bad could the failure rate be? The exact approach asks: for which $p$ would seeing 0 events still be reasonably likely? Set the probability of zero events, $(1-p)^n$, equal to the tail probability and solve.`],
      ['an', R`"No accidents in 300 flights" does not prove the accident rate is 0; it says rates much above 1% would probably have shown up.`],
      ['rule', 'No successes: exact binomial upper bound', R`For $k = 0$ among $n \ge 1$ IID Bernoulli trials, the equal-tail two-sided exact interval at level $1-\alpha$ is $[0, u]$ with $$(1-u)^n = \alpha/2,\qquad u = 1 - (\alpha/2)^{1/n}.$$ One-sided 95% bound: $1 - 0.05^{1/n} \approx 3/n$, the <b>rule of three</b>. Sampling without replacement from a finite population uses the hypergeometric law instead.`],
      ['ex', 'No defects in 30', R`$n = 30$, two-sided 95%.`, [
        R`$u = 1 - 0.025^{1/30}$.`,
        R`$0.025^{1/30} = e^{\ln(0.025)/30} = e^{-0.1230} \approx 0.8843$.`,
        R`$u \approx 0.1157$: the rate could be up to about 11.6%. One-sided: $1 - 0.05^{1/30} \approx 0.095$, close to $3/30 = 0.1$ ✓.`]],
      ['trap', R`Using the one-sided rule of three for a two-sided interval, or forgetting that $n$ here counts independent trials.`],
      ['ck', { k: 'num', q: R`No events in $n = 60$ trials. Two-sided 95% exact upper bound? (4 decimals)`, a: 1 - Math.pow(0.025, 1 / 60),
        hint: R`$1 - 0.025^{1/60}$.`, sol: R`$0.025^{1/60} = e^{-0.06148} \approx 0.9404$, so $u \approx 0.0596$.`,
        miss: [[0.05, R`$3/60 = 0.05$ is the one-sided rule-of-three shortcut.`]] }],
      ['ck', { k: 'num', q: R`Rule of three: no adverse reactions in 150 patients. Approximate one-sided 95% upper bound on the rate?`, a: 0.02,
        hint: R`$3/n$.`, sol: R`$3/150 = 0.02$, i.e. up to about 1 in 50 is still plausible.`,
        miss: [[0, R`Zero events do not prove a zero rate.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Intervals and tests are two sides of one coin', goal: 'Use a confidence interval to decide a two-sided test, and know what it cannot say.', b: [
      ['p', R`A two-sided level-$\alpha$ test of $H_0: \mu = \mu_0$ rejects exactly when $\mu_0$ falls outside the $1-\alpha$ confidence interval built from the same pivot. So an interval is a whole family of tests at once: it lists every value the data cannot rule out.`],
      ['an', R`A list of suspects not yet ruled out. Asking "is Smith ruled out?" is the same as checking whether Smith is off the list.`],
      ['rule', 'Duality', R`$\mu_0 \in [L, U] \iff$ the level-$\alpha$ two-sided test does not reject $\mu_0$. For the $z$ case, reject when $\big|\bar x - \mu_0\big|/(\sigma/\sqrt n) \gt z_{\alpha/2}$, which is the same as $\mu_0 \notin \bar x \pm z_{\alpha/2}\sigma/\sqrt n$.`],
      ['ex', 'Check two values', R`95% interval $[50.34, 54.26]$ from the earlier example.`, [
        R`$\mu_0 = 50$ is outside: a 5% test rejects it.`,
        R`$\mu_0 = 52$ is inside: not rejected.`,
        R`Not rejected is not "proved": 51 and 53 are also inside ✓.`]],
      ['trap', R`Reading "the interval contains 0" as "the effect is 0". It says only that 0 is among the values consistent with the data, alongside every other value in the interval.`],
      ['ck', { k: 'choice', q: R`A 95% interval for a drug's effect is $[-0.5, 4.0]$. Which conclusion is justified?`, o: [
        [R`The drug has no effect.`, false, R`Effects up to 4.0 are also consistent with the data.`],
        [R`A 5% two-sided test would not reject "effect = 0", and the data are consistent with effects from −0.5 to 4.0.`, true, R`That is exactly what duality gives.`],
        [R`The effect is 1.75 with 95% probability.`, false, R`Neither the midpoint nor a probability for the parameter follows.`]],
        hint: R`Interval = set of non-rejected values.`, sol: R`0 is inside, so it is not rejected, but so are large positive effects; the study is inconclusive, not negative.` }]
    ]},
    { id: 'l11', lv: 3, title: 'An interval for a variance', goal: 'Invert the chi-square pivot to get a confidence interval for sigma squared.', b: [
      ['p', R`The chi-square law gives a pivot for the variance: $(n-1)S^2/\sigma^2 \sim \chi^2_{n-1}$ for normal data. Trap it between two chi-square quantiles and solve for $\sigma^2$. Because dividing flips the inequalities, the <i>upper</i> quantile produces the <i>lower</i> endpoint. The interval is not symmetric around $s^2$.`],
      ['an', R`Judging how shaky a hand is from a few signatures. With few signatures your verdict is very uncertain, and more uncertain on the "very shaky" side.`],
      ['rule', 'Chi-square interval for σ²', R`With $q_{\text{lo}}, q_{\text{hi}}$ the lower and upper $\alpha/2$ quantiles of $\chi^2_{n-1}$: $$\left[\frac{(n-1)s^2}{q_{\text{hi}}},\ \frac{(n-1)s^2}{q_{\text{lo}}}\right].$$ Take square roots for $\sigma$. Unlike the $t$ interval, this one is very sensitive to non-normality (heavy tails), even for large $n$.`],
      ['viz', 'dist', 'Chi-square with 9 df: the two red tails are cut at the quantiles used below.', { mode: 'chi2', df: 9, level: 0.95 }],
      ['ex', 'Ten normal measurements', R`$n = 10$, $s^2 = 4$; $\chi^2_9$ quantiles $2.700$ and $19.023$.`, [
        R`$(n-1)s^2 = 36$.`,
        R`Lower endpoint: $36/19.023 \approx 1.89$. Upper: $36/2.700 \approx 13.33$.`,
        R`$\sigma^2 \in [1.89, 13.33]$, so $\sigma \in [1.38, 3.65]$: wide, and lopsided ✓.`]],
      ['trap', R`Dividing by the quantiles in the wrong order. A bigger divisor gives a smaller number, so the upper quantile makes the lower endpoint.`],
      ['ck', { k: 'num', q: R`$n = 10$, $s^2 = 9$; $\chi^2_9$ quantiles 2.700 and 19.023. What is the lower endpoint for $\sigma^2$? (2 decimals)`, a: 81 / 19.023,
        hint: R`$(n-1)s^2/q_{\text{hi}}$.`, sol: R`$81/19.023 \approx 4.26$.`,
        miss: [[30, R`$81/2.700 = 30$ is the upper endpoint.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Coverage is not what it says: better proportion intervals', goal: 'Compare the true coverage of Wald, Wilson and exact intervals and choose one.', b: [
      ['p', R`Because $\hat p$ only takes the values $0, 1/n, \dots, 1$, the true coverage of a proportion interval is a sum over a few possible outcomes and jumps around as $p$ changes. You can compute it exactly. Wald often falls far below nominal; Wilson stays close on average; Clopper–Pearson (the "exact" interval) never falls below nominal and is therefore conservative (wider).`],
      ['an', R`Three umbrellas. Wald is small and often leaves you wet. Clopper–Pearson is a golf umbrella: you stay dry but carry extra. Wilson is the sensible everyday size.`],
      ['rule', 'Three proportion intervals', R`Exact coverage at $p$: $C(p) = \sum_{k=0}^{n}\binom nk p^k(1-p)^{n-k}\,\mathbf 1[p \in \mathrm{CI}(k)]$.<br>• Clopper–Pearson: invert two one-sided binomial tests; endpoints are Beta quantiles, $\mathrm{Beta}(\tfrac\alpha2; k, n-k+1)$ and $\mathrm{Beta}(1-\tfrac\alpha2; k+1, n-k)$; $C(p) \ge 1-\alpha$ always.<br>• Agresti–Coull: add $z^2/2 \approx 2$ successes and 2 failures, then use Wald.<br>• Example at $n = 30$, $p = 0.05$, nominal 95%: Wald 78.2%, Wilson 93.9%, Clopper–Pearson 98.4%.`],
      ['viz', 'cisim', 'Switch method and move p. The panel reports the exact coverage at the current n and p.', { method: 'wald', n: 30, p: 0.05, level: 0.95, methods: ['wald', 'wilson', 'cp'] }],
      ['ex', 'Agresti–Coull for 0 of 10', R`$z^2/2 = 1.92$; $\tilde n = 10 + 3.84 = 13.84$, $\tilde p = 1.92/13.84$.`, [
        R`$\tilde p \approx 0.139$.`,
        R`$\mathrm{SE} = \sqrt{0.139\cdot0.861/13.84} \approx 0.093$.`,
        R`$0.139 \pm 1.96\cdot0.093 = [-0.043, 0.321]$; clip to $[0, 0.321]$. Compare Wilson $[0, 0.278]$.`]],
      ['trap', R`Believing an interval labelled "95%" has 95% coverage. For discrete data, nominal and actual coverage can differ a lot; check, or pick a method with known behaviour.`],
      ['ck', { k: 'choice', q: R`For a rare-event rate with small $n$, which interval is the most defensible default if under-coverage is unacceptable?`, o: [
        [R`Wald`, false, R`It can cover far less than nominal and collapses at 0.`],
        [R`Clopper–Pearson`, true, R`Its coverage never drops below nominal (at the cost of width).`],
        [R`Any of them; they are equivalent`, false, R`Their coverage differs sharply for small $n$ or extreme $p$.`]],
        hint: R`Which one guarantees at least the nominal coverage?`, sol: R`Clopper–Pearson guarantees $C(p) \ge 1-\alpha$; Wilson is a good less-conservative alternative.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Error bars for machine-learning results', goal: 'Put a confidence interval on a test-set metric and avoid the common reporting mistakes.', b: [
      ['p', R`A model's test accuracy is a proportion estimated from a finite test set, so it deserves an interval. With $n$ independent test examples, the Wald or Wilson interval applies directly. For metrics without a simple formula (F1, AUC, BLEU), use the bootstrap percentile interval: resample the test set, recompute the metric, take the middle 95%.`],
      ['an', R`A leaderboard where scores differ in the third decimal. Without error bars, you cannot tell skill from the luck of which examples landed in the test set.`],
      ['rule', 'Intervals for metrics', R`Accuracy $\hat a$ on $n$ independent examples: $\hat a \pm z_{\alpha/2}\sqrt{\hat a(1-\hat a)/n}$ (or Wilson). Bootstrap percentile: resample $n$ examples with replacement $B$ times, compute the metric, report the 2.5% and 97.5% quantiles. Caveats: examples must be independent (cluster by user or document otherwise), and a test set used repeatedly for model selection no longer gives an honest interval.`],
      ['ex', 'Accuracy on 500 examples', R`460 of 500 correct.`, [
        R`$\hat a = 0.92$, SE $= \sqrt{0.92\cdot0.08/500} \approx 0.0121$.`,
        R`Margin $\approx 1.96\cdot0.0121 \approx 0.0238$.`,
        R`95% interval $\approx [0.896, 0.944]$. A rival at 0.93 is well within the noise.`]],
      ['trap', R`Comparing two models by checking whether their separate intervals overlap. Both were scored on the same test set, so their errors are correlated; the right tool is an interval for the <i>paired</i> difference (next chapter).`],
      ['ck', { k: 'num', q: R`Accuracy 0.85 on 2000 independent test examples. 95% Wald margin? (4 decimals)`, a: 1.96 * Math.sqrt(0.85 * 0.15 / 2000),
        hint: R`$1.96\sqrt{0.85\cdot0.15/2000}$.`, sol: R`$1.96\cdot0.00798 \approx 0.0156$.`,
        miss: [[Math.sqrt(0.85 * 0.15 / 2000), R`That is the SE; multiply by 1.96.`]] }],
      ['ck', { k: 'num', q: R`How many independent test examples does a 95% margin of 1 percentage point need at the worst case $p = 0.5$?`, a: 9604,
        hint: R`$(1.96/(2\cdot0.01))^2$.`, sol: R`$(98)^2 = 9604$. Distinguishing models 1 point apart needs a test set of about ten thousand.`,
        miss: [[98, R`98 is $\sqrt n$; square it.`]] }]
    ]}
  ],
  practice: [
    [1, R`$\bar x = 72$, $\sigma = 9$, $n = 81$. Give 90%, 95% and 99% intervals.`, R`SE $= 1$.`, R`90%: $72 \pm 1.645$; 95%: $72 \pm 1.96$; 99%: $72 \pm 2.576$. Higher confidence, wider interval.`],
    [1, R`Explain in one sentence what is random and what is fixed in $P_\mu\{L \le \mu \le U\} = 0.95$.`, R`Which symbols depend on the sample?`, R`$L$ and $U$ are random (computed from the sample); $\mu$ is a fixed unknown constant; 0.95 is the long-run fraction of samples whose interval captures $\mu$.`],
    [2, R`Normal data: 12, 15, 9, 14, 10. Give a 95% $t$ interval ($t_{4,0.025} = 2.776$).`, R`$\bar x = 12$; compute $s$.`, R`Deviations $0, 3, -3, 2, -2$; squares sum to 26; $s^2 = 6.5$, $s \approx 2.550$; SE $\approx 1.140$; margin $\approx 3.165$; interval $\approx [8.83, 15.17]$.`],
    [2, R`How large must $n$ be for a 99% margin of 0.5 when $\sigma = 4$?`, R`$(2.576\cdot4/0.5)^2$.`, R`$(20.608)^2 \approx 424.7$, so $n = 425$.`],
    [2, R`30 of 150 customers churned. Give the 95% Wald interval.`, R`$\hat p = 0.2$.`, R`SE $= \sqrt{0.16/150} \approx 0.0327$; margin $\approx 0.064$; interval $\approx [0.136, 0.264]$.`],
    [3, R`Derive the Wilson quadratic from $(\hat p - p)^2 \le z^2p(1-p)/n$.`, R`Multiply by $n$ and collect powers of $p$.`, R`$n\hat p^2 - 2n\hat pp + np^2 \le z^2p - z^2p^2 \iff (n + z^2)p^2 - (2n\hat p + z^2)p + n\hat p^2 \le 0$. The leading coefficient is positive, so the solution set is the interval between the two roots.`],
    [3, R`No failures in 100 launches. Give the two-sided 95% exact upper bound and the one-sided rule-of-three bound.`, R`$1 - 0.025^{1/100}$ and $3/100$.`, R`$1 - e^{\ln 0.025/100} = 1 - e^{-0.03689} \approx 0.0362$. Rule of three: $0.03$ (exact one-sided $1 - 0.05^{0.01} \approx 0.0295$).`],
    [3, R`Show that the 95% $z$ interval and the 5% two-sided $z$ test agree for every $\mu_0$.`, R`Rearrange the rejection condition.`, R`Reject iff $|\bar x - \mu_0| \gt 1.96\sigma/\sqrt n$ iff $\mu_0 \lt \bar x - 1.96\sigma/\sqrt n$ or $\mu_0 \gt \bar x + 1.96\sigma/\sqrt n$ iff $\mu_0$ is outside the interval.`],
    [4, R`With $n = 5$, what is the true coverage of the interval $\bar x \pm 1.96\,s/\sqrt n$ for normal data? Explain using the $t$ law.`, R`Coverage $= P(|T_4| \le 1.96)$.`, R`$(\bar X - \mu)/(S/\sqrt5) \sim t_4$, so coverage $= 2F_{t_4}(1.96) - 1 \approx 0.878$, not 0.95. At $n = 10$ it is about 0.918. The $t$ cutoff exists precisely to restore 95%.`],
    [4, R`Compute the exact coverage of the Wald interval at $n = 2$, $p = 0.5$.`, R`List $k = 0, 1, 2$ and check which intervals contain 0.5.`, R`$k = 0$: $[0,0]$ ✗. $k = 2$: $[1,1]$ ✗. $k = 1$: $\hat p = 0.5$, $0.5 \pm 1.96\cdot0.354 = [-0.19, 1.19]$ ✓ (absurdly wide). Coverage $= P(k = 1) = 0.5$. A "95%" interval covering 50% of the time, while also producing impossible bounds.`],
    [4, R`<b>Test-set reuse.</b> You evaluate 50 model variants on the same 1000-example test set and report the best accuracy, 0.912, with a 95% interval. Why is the interval too optimistic, and what should you do?`, R`Think of the maximum of 50 noisy estimates.`, R`Each accuracy has SE about 0.009. Even if all 50 models were equally good, the best of 50 noisy scores is biased upward by roughly 2 SE (the expected max of 50 standard normals is about 2.25), so the "winner" looks about 0.02 better than it is, and the interval does not account for the selection. Fix: choose the model on a validation set and report the interval from a fresh, untouched test set (or correct for the selection, e.g. Bonferroni-style adjustments, Chapter 7).`]
  ]
});
}
