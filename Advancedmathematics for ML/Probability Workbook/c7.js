{
COURSE.push({
  id: 'c7', num: '7', title: 'Continuous distributions', blurb: 'Fanout 10.6. Uniform and rounding error, exponential waiting times and memorylessness, the gamma function and gamma law, the normal, chi-square and Student t, and how the whole family connects.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The continuous uniform law', goal: 'Compute probabilities for a uniform variable as lengths.', b: [
      ['p', R`$X\sim U[a,b]$ is equally likely to fall anywhere in $[a,b]$: its density is the constant $1/(b-a)$. Probability is then just length inside the support divided by total length. It needs $a\lt b$; equal endpoints would be a point mass, not a density.`],
      ['an', R`A bus that comes every 8 minutes, and you arrive at a random moment. Your wait is uniform on $[0,8]$: each minute of the gap is as likely as any other.`],
      ['rule', 'Uniform law and probabilities', R`$$f_X(x) = \frac1{b-a}\ \text{on } [a,b],\ 0 \text{ elsewhere};\qquad P(X\in A) = \frac{\text{length}(A\cap[a,b])}{b-a}.$$ For unions, clip each piece to $[a,b]$ and remove overlaps before measuring length.`],
      ['viz', 'dens', 'Set a and b of the uniform law, then drag the event interval. The shaded area is width × 1/(b − a).', { fn: 'unif', a: 3, b: 5, cdf: true }],
      ['ex', 'A uniform on [2, 10]', R`$X\sim U[2,10]$. Find $P(3\lt X\lt5)$ and $P(X\lt 4)$.`, [
        R`Width $b - a = 8$, density $1/8$.`,
        R`$P(3\lt X\lt5) = 2/8 = 0.25$.`,
        R`$P(X\lt4) = \text{length}([2,4))/8 = 2/8 = 0.25$: the part below 2 has no length inside the support ✓.`]],
      ['trap', R`Measuring the event without clipping: $P(0\lt X\lt4) = 4/8$ is wrong for $U[2,10]$; only $[2,4)$ lies in the support, giving $2/8$.`],
      ['ck', { k: 'num', q: R`$X\sim U[2,10]$. Find $P(X\gt 8.5)$.`, a: 0.1875,
        hint: R`Length from 8.5 to 10.`,
        sol: R`$1.5/8 = 0.1875$.`,
        miss: [[0.15, R`Divide by the width 8, not 10.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Uniform CDF and moments', goal: 'Write the uniform CDF and use its mean and variance.', b: [
      ['p', R`The uniform CDF rises in a straight line from 0 at $a$ to 1 at $b$. Its mean is the midpoint. Its variance depends only on the width: $(b-a)^2/12$.`],
      ['an', R`A ruler laid between $a$ and $b$. The CDF reads off what fraction of the ruler lies to the left of $x$.`],
      ['rule', 'Uniform CDF and moments', R`$$F(x) = \begin{cases}0, & x\lt a\\ \frac{x-a}{b-a}, & a\le x\le b\\ 1, & x\gt b\end{cases}\qquad \mu = \frac{a+b}2,\quad \mathbb E[X^2] = \frac{a^2+ab+b^2}{3},$$ $$\text{Var}(X) = \frac{(b-a)^2}{12},\qquad \sigma = \frac{b-a}{\sqrt{12}}.$$`],
      ['ex', 'Moments of U[2, 10]', R`Find the mean, $\mathbb E[X^2]$ and variance.`, [
        R`$\mu = 6$.`,
        R`$\mathbb E[X^2] = \frac{4 + 20 + 100}{3} = \frac{124}{3}$.`,
        R`$\text{Var} = \frac{124}{3} - 36 = \frac{16}{3}$, and $\frac{(10-2)^2}{12} = \frac{64}{12} = \frac{16}3$ ✓.`]],
      ['trap', R`Dividing by 12 without squaring the width, or forgetting that the SD divides by $\sqrt{12}$, not 12.`],
      ['ck', { k: 'num', q: R`$X\sim U[0,6]$. Find $\text{SD}(X)$ to 3 decimal places.`, a: Math.sqrt(3),
        hint: R`$(b-a)/\sqrt{12}$.`,
        sol: R`$6/\sqrt{12} = \sqrt3\approx1.732$.`,
        miss: [[0.5, R`$6/12$ forgets the square root.`], [3, R`$3$ is the variance $36/12$.`]] }],
      ['ck', { k: 'num', q: R`$X\sim U[1,4]$. Find $\mathbb E[X^2]$.`, a: 7,
        hint: R`$(a^2+ab+b^2)/3$.`,
        sol: R`$(1 + 4 + 16)/3 = 7$.`,
        miss: [[6.25, R`$6.25 = \mu^2$. Add the variance $9/12 = 0.75$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Recovering endpoints and building uniforms', goal: 'Find a uniform law from its mean and SD, and generate any uniform from U[0,1].', b: [
      ['p', R`A uniform law is fixed by its two endpoints, so its mean and SD determine it: the endpoints sit $\sqrt3\,\sigma$ either side of the mean. Affine maps keep uniforms uniform, which is how $U[a,b]$ is generated from $U[0,1]$.`],
      ['an', R`Knowing the centre of a plank and how wide it feels, you can say exactly where its two ends are.`],
      ['rule', 'Endpoints and mechanisms', R`$$a = \mu - \sqrt3\,\sigma,\qquad b = \mu+\sqrt3\,\sigma\qquad(\sigma\gt0).$$ $U\sim U[0,1]\Rightarrow X = a + (b-a)U\sim U[a,b]$. For $c\ne0$, $cX + d$ is uniform on the ordered images of the endpoints, with variance multiplied by $c^2$. Knowing only that a quantity is bounded does <b>not</b> make it uniform.`],
      ['ex', 'From moments to endpoints', R`A uniform law has mean 10 and SD 2.`, [
        R`$\sqrt3\times2\approx3.464$.`,
        R`$a\approx6.536$, $b\approx13.464$.`,
        R`Check: $(b-a)/\sqrt{12} = 6.928/3.464 = 2$ ✓.`]],
      ['trap', R`Using $\mu\pm\sigma$ or $\mu\pm2\sigma$ as endpoints. A uniform's half-width is $\sqrt3\,\sigma\approx1.73\sigma$.`],
      ['ck', { k: 'num', q: R`A uniform law has mean 5 and SD $\sqrt3$. Find its right endpoint $b$.`, a: 8,
        hint: R`$\mu + \sqrt3\,\sigma$.`,
        sol: R`$5 + \sqrt3\cdot\sqrt3 = 8$. (Left endpoint 2.)`,
        miss: [[5 + Math.sqrt(3), R`Half-width is $\sqrt3\,\sigma = 3$, not $\sigma$.`]] }],
      ['ck', { k: 'choice', q: R`$U\sim U[0,1]$. What is the law of $4 - 3U$?`, o: [
        [R`$U[1,4]$`, true, R`Right: $U=0\mapsto4$, $U=1\mapsto1$; reorder the endpoints.`],
        [R`$U[4,7]$`, false, R`That uses $+3U$.`],
        [R`Not uniform, since the map is decreasing`, false, R`Affine maps with $c\ne0$ keep uniforms uniform, in either direction.`]],
        hint: R`Map both endpoints.`,
        sol: R`The image of $[0,1]$ is $[1,4]$, with constant density $1/3$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Rounding error and quantization noise', goal: 'Model rounding error as uniform and compute its spread.', b: [
      ['p', R`Round a measurement to a grid of spacing $h$. If the true value's position inside its rounding cell is uniform, the error (rounded minus true) is uniform on $[-h/2, h/2]$: mean 0, variance $h^2/12$. This is the standard model of <b>quantization noise</b> in digital audio and in low-precision neural networks.`],
      ['an', R`Reading a ruler marked only in whole centimetres. The error is somewhere between minus and plus half a centimetre, with no reason to prefer any part of that range.`],
      ['rule', 'Uniform rounding error', R`$$R\sim U[-h/2,\ h/2],\qquad\mathbb E[R] = 0,\qquad\text{Var}(R) = \frac{h^2}{12}.$$ Requires $h\gt0$, a uniform position within the cell, and no clipping at the ends of the range.`],
      ['ex', 'Sum of many rounded values', R`100 independent values are each rounded to the nearest integer and added. Find the SD of the total rounding error.`, [
        R`Each error has variance $1/12$.`,
        R`Independent errors add variances: $100/12\approx8.33$.`,
        R`SD $\approx2.89$: the errors partly cancel, so the total error grows like $\sqrt n$, not $n$ ✓.`]],
      ['trap', R`Assuming rounding error is always uniform. If the data are themselves on a coarse grid, or clipped at a maximum (saturation in int8 inference), the error is far from uniform.`],
      ['ck', { k: 'num', q: R`Values are rounded to the nearest 0.1. Find the SD of the rounding error to 4 decimal places.`, a: 0.1 / Math.sqrt(12),
        hint: R`$h/\sqrt{12}$.`,
        sol: R`$0.1/3.464\approx0.0289$.`,
        miss: [[0.05, R`$0.05$ is the maximum error $h/2$, not the SD.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The exponential waiting time', goal: 'Use the exponential density, CDF and survival function for waiting times.', b: [
      ['p', R`The time until the next event in a Poisson process with rate $\lambda$ is <b>exponential</b>. The rate has units of events per unit time; its reciprocal $\theta = 1/\lambda$ is the mean wait.`],
      ['an', R`Waiting for the next shooting star on a clear night with a steady average rate. Short waits are most common, but long waits are always possible.`],
      ['rule', 'Exponential law', R`For $\lambda\gt0$ and $x\ge0$: $$f(x) = \lambda e^{-\lambda x},\quad F(x) = 1 - e^{-\lambda x},\quad S(x) = P(X\gt x) = e^{-\lambda x}.$$ Below 0: density 0, CDF 0, survival 1. For $0\le a\lt b$: $P(a\lt X\lt b) = S(a) - S(b)$. Moments: $\mathbb E[X] = 1/\lambda$, $\mathbb E[X^2] = 2/\lambda^2$, $\text{Var}(X) = 1/\lambda^2$.`],
      ['viz', 'dens', 'Exponential density. Drag λ: larger rates mean shorter waits. The shaded area between a and b is S(a) − S(b).', { fn: 'exp', lam: 0.2, a: 2, b: 5, cdf: true }],
      ['ex', 'Waiting 2 to 5 minutes', R`$\lambda = 0.2$ per minute. Find $P(2\lt X\lt5)$.`, [
        R`$S(2) = e^{-0.4}\approx0.6703$.`,
        R`$S(5) = e^{-1}\approx0.3679$.`,
        R`$P = 0.6703 - 0.3679 = 0.3024$.`]],
      ['trap', R`Confusing rate and mean. "Mean wait 5 minutes" means $\lambda = 0.2$ per minute, not $\lambda=5$.`],
      ['ck', { k: 'num', q: R`Mean wait 5 minutes. Find $P(X\gt10)$ to 4 decimal places.`, a: Math.exp(-2),
        hint: R`$\lambda = 1/5$.`,
        sol: R`$e^{-10/5} = e^{-2}\approx0.1353$.`,
        miss: [[Math.exp(-50), R`Rate is $1/5$, not 5.`]] }],
      ['ck', { k: 'num', q: R`$\lambda = 0.5$ per hour. Find $\mathbb E[X^2]$ in hours².`, a: 8,
        hint: R`$2/\lambda^2$.`,
        sol: R`$2/0.25 = 8$.`,
        miss: [[4, R`$4 = 1/\lambda^2$ is the variance (and $(\mathbb EX)^2$). $\mathbb E[X^2]$ is twice that.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Memorylessness and constant hazard', goal: 'Compute residual waiting probabilities for an exponential law.', b: [
      ['p', R`An exponential wait has no memory: having already waited $s$, the chance of waiting $t$ more is the same as at the start. Equivalently its <b>hazard</b> (instant failure rate among survivors) $f/S$ is the constant $\lambda$. Among continuous laws, only the exponential has this property.`],
      ['an', R`A radioactive atom does not age. An atom that has survived a million years is exactly as likely to decay in the next second as a newly made one.`],
      ['rule', 'Residual waiting time', R`For $s,t\ge0$: $$P(X\gt s+t\mid X\gt s) = e^{-\lambda t},\qquad P(X\le s+t\mid X\gt s) = 1 - e^{-\lambda t}.$$ Use the <b>extra</b> time $t$, not the total $s+t$. Constant hazard describes the residual time; it does not make total and elapsed time independent.`],
      ['ex', 'A light bulb', R`Lifetimes are exponential with mean 1000 hours. A bulb has run 500 hours. Find the chance it runs at least 1000 more.`, [
        R`$\lambda = 1/1000$ per hour.`,
        R`Memoryless: $P(X\gt1500\mid X\gt500) = e^{-1000/1000}$.`,
        R`$= e^{-1}\approx0.368$, the same as for a new bulb ✓.`]],
      ['trap', R`Using the total deadline: $e^{-\lambda(s+t)}$ is the unconditional chance of lasting to $s+t$. Given survival to $s$, only the extra $t$ counts.`],
      ['ck', { k: 'num', q: R`$\lambda = 0.5$ per hour. You have waited 3 hours. Find the chance the event happens within 2 more hours, to 4 decimal places.`, a: 1 - Math.exp(-1),
        hint: R`$1 - e^{-\lambda t}$ with $t=2$.`,
        sol: R`$1 - e^{-1}\approx0.6321$.`,
        miss: [[1 - Math.exp(-2.5), R`You used the total time 5 hours. Only the extra 2 hours count.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'The gamma function', goal: 'Evaluate the gamma function at integers using the recursion.', b: [
      ['p', R`The <b>gamma function</b> extends the factorial to non-integers. It appears as the normalizing constant of the gamma, chi-square and $t$ laws. Integration by parts gives the recursion $\Gamma(s+1) = s\,\Gamma(s)$, and $\Gamma(1) = 1$, so at positive integers $\Gamma(n) = (n-1)!$.`],
      ['an', R`A smooth curve drawn through the dots $0!, 1!, 2!, 3!, \dots$ (shifted by one), so you can ask for "$2.5!$" and get a sensible answer.`],
      ['rule', 'Gamma integral and recursion', R`$$\Gamma(s) = \int_0^\infty t^{s-1}e^{-t}\,dt,\ \ s\gt0;\qquad\Gamma(s+1) = s\,\Gamma(s);\qquad\Gamma(n) = (n-1)!.$$ The recursion uses integration by parts after checking $t^se^{-t}\to0$ at both ends. The integral diverges for $s\le0$.`],
      ['ex', 'Gamma at 5', R`Compute $\Gamma(5)$ two ways.`, [
        R`Factorial: $\Gamma(5) = 4! = 24$.`,
        R`Recursion: $\Gamma(5) = 4\Gamma(4) = 4\cdot3\Gamma(3) = 4\cdot3\cdot2\Gamma(2) = 24\Gamma(1) = 24$ ✓.`]],
      ['trap', R`Off by one: $\Gamma(n) = n!$. It is $(n-1)!$; $\Gamma(1) = 0! = 1$.`],
      ['ck', { k: 'num', q: R`Compute $\Gamma(6)$.`, a: 120,
        hint: R`$(n-1)!$.`,
        sol: R`$5! = 120$.`,
        miss: [[720, R`$720 = 6!$, one step too far.`]] }],
      ['ck', { k: 'num', q: R`Compute $\Gamma(4.5)/\Gamma(3.5)$.`, a: 3.5,
        hint: R`Recursion with $s = 3.5$.`,
        sol: R`$\Gamma(4.5) = 3.5\,\Gamma(3.5)$, so the ratio is $3.5$.`,
        miss: [[4.5, R`$\Gamma(s+1) = s\Gamma(s)$ with $s = 3.5$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Half-integers and rescaled gamma integrals', goal: 'Use Γ(1/2) = √π and the substitution t = λx to evaluate integrals.', b: [
      ['p', R`Substituting $t = u^2$ links $\Gamma(\frac12)$ to the Gaussian integral, giving $\sqrt\pi$; the recursion then reaches every half-integer. Substituting $t=\lambda x$ evaluates any integral of the form $\int x^{s-1}e^{-\lambda x}dx$. In both substitutions, remember the differential factor.`],
      ['an', R`Changing the units on a ruler: the shape you measure is the same, but each tick is now worth a different amount, and you must convert every piece, including $dt$.`],
      ['rule', 'Half-integers and changed variables', R`$$\Gamma(\tfrac12) = \sqrt\pi,\qquad \Gamma(s) = 2\int_0^\infty u^{2s-1}e^{-u^2}du,\qquad \int_0^\infty x^{s-1}e^{-\lambda x}dx = \frac{\Gamma(s)}{\lambda^s}\quad(s,\lambda\gt0).$$`],
      ['ex', 'A rescaled integral', R`Evaluate $\int_0^\infty x^3e^{-2x}dx$.`, [
        R`Match the form: $s - 1 = 3$ so $s = 4$; $\lambda = 2$.`,
        R`$\Gamma(4)/2^4 = 6/16 = 0.375$.`,
        R`Check by substitution $t = 2x$, $dx = dt/2$: $\int(t/2)^3e^{-t}dt/2 = \Gamma(4)/16$ ✓.`]],
      ['trap', R`Dropping $dx = dt/\lambda$ in the substitution, which gives $\Gamma(s)/\lambda^{s-1}$, wrong by a factor of $\lambda$.`],
      ['ck', { k: 'num', q: R`Compute $\Gamma(5/2)$ to 4 decimal places.`, a: 0.75 * Math.sqrt(Math.PI),
        hint: R`$\Gamma(5/2) = \frac32\cdot\frac12\cdot\Gamma(\frac12)$.`,
        sol: R`$\frac34\sqrt\pi\approx1.3293$.`,
        miss: [[1.5 * Math.sqrt(Math.PI), R`$\Gamma(5/2) = \frac32\Gamma(\frac32)$ and $\Gamma(\frac32) = \frac12\sqrt\pi$; both factors are needed.`]] }],
      ['ck', { k: 'num', q: R`Evaluate $\int_0^\infty x^2e^{-3x}dx$ to 4 decimal places.`, a: 2 / 27,
        hint: R`$s = 3$, $\lambda = 3$.`,
        sol: R`$\Gamma(3)/3^3 = 2/27\approx0.0741$.`,
        miss: [[2 / 9, R`$\lambda^s = 3^3 = 27$, not $3^2$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The gamma distribution', goal: 'Use the gamma law with shape and rate, and compute its moments.', b: [
      ['p', R`Normalizing $x^{s-1}e^{-\lambda x}$ gives the <b>gamma</b> law with shape $s$ and rate $\lambda$. For integer $s$ it is the wait until the $s$-th event of a Poisson process (the sum of $s$ independent exponentials). Shape controls the form, rate the time scale. Some software uses the scale $\theta = 1/\lambda$ instead.`],
      ['an', R`Waiting for the third bus of the evening when buses come at random. The wait is no longer most likely near zero; it builds up to a hump and then trails off.`],
      ['rule', 'Gamma shape and rate', R`$$f(x) = \frac{\lambda^s}{\Gamma(s)}x^{s-1}e^{-\lambda x}\ \ (x\gt0),\qquad \mathbb E[X] = \frac s\lambda,\quad \mathbb E[X^2] = \frac{s(s+1)}{\lambda^2},\quad\text{Var}(X) = \frac{s}{\lambda^2}.$$ Shape 1 is the exponential. Moments follow from $\int x^{s+k-1}e^{-\lambda x}dx = \Gamma(s+k)/\lambda^{s+k}$.`],
      ['viz', 'dens', 'Gamma density. Shape s below 1 shoots up at 0; s = 1 is exponential; larger s gives a hump that becomes more symmetric.', { fn: 'gam', s: 3, lam: 2, a: 1, b: 2 }],
      ['ex', 'Mean of a gamma', R`Show $\mathbb E[X] = s/\lambda$.`, [
        R`$\mathbb E[X] = \frac{\lambda^s}{\Gamma(s)}\int_0^\infty x^{s}e^{-\lambda x}dx$.`,
        R`$= \frac{\lambda^s}{\Gamma(s)}\cdot\frac{\Gamma(s+1)}{\lambda^{s+1}}$.`,
        R`$= \frac{s\Gamma(s)}{\Gamma(s)\lambda} = \frac s\lambda$ ✓.`]],
      ['trap', R`Mixing up rate and scale conventions. Gamma(shape 2, scale 3) has mean 6; Gamma(shape 2, rate 3) has mean $2/3$. Always check which one a library uses.`],
      ['ck', { k: 'num', q: R`$X\sim\text{Gamma}(s=3, \lambda = 2)$. Find $\mathbb E[X^2]$.`, a: 3,
        hint: R`$s(s+1)/\lambda^2$.`,
        sol: R`$12/4 = 3$. (Variance $3/4$, mean $1.5$: $0.75 + 2.25 = 3$ ✓.)`,
        miss: [[0.75, R`$0.75$ is the variance.`], [2.25, R`$2.25 = \mu^2$; add the variance.`]] }]
    ]},
    { id: 'l10', lv: 2, title: 'The normal distribution', goal: 'Standardize normal variables and read probabilities from Φ.', b: [
      ['p', R`The <b>normal</b> (Gaussian) law $N(\mu,\sigma^2)$ is the bell curve. It is the limit of sums of many small independent effects (chapter 8), so it describes measurement error, heights and the noise in many models. Any normal is a shifted, scaled standard normal $Z\sim N(0,1)$, whose CDF $\Phi$ is tabulated.`],
      ['an', R`A Galton board: balls bounce left or right off many pins. Each bounce is a small random push; the pile at the bottom forms a bell.`],
      ['rule', 'Normal law', R`$$\varphi(z) = \frac{1}{\sqrt{2\pi}}e^{-z^2/2},\qquad X = \mu+\sigma Z,\qquad P(X\le x) = \Phi\Big(\frac{x-\mu}{\sigma}\Big).$$ Symmetry: $\Phi(-z) = 1-\Phi(z)$. About 68%, 95%, 99.7% of mass lies within 1, 2, 3 SDs. Sums of independent normals are normal. Useful values: $\Phi(1) = 0.8413$, $\Phi(1.96) = 0.975$, $\Phi(2) = 0.9772$.`],
      ['viz', 'dens', 'Normal density with adjustable μ and σ. Put a and b at μ ± σ and read about 0.68.', { fn: 'norm', mu: 0, sg: 1, a: -1, b: 1, cdf: true }],
      ['ex', 'IQ-style scores', R`$X\sim N(100, 15^2)$. Find $P(X\gt130)$.`, [
        R`Standardize: $z = (130-100)/15 = 2$.`,
        R`$P(Z\gt2) = 1 - 0.9772 = 0.0228$.`,
        R`About 1 person in 44 ✓.`]],
      ['trap', R`Dividing by the variance instead of the SD. In $N(100, 225)$ the 225 is $\sigma^2$; standardize with $\sigma = 15$.`],
      ['ck', { k: 'num', q: R`$X\sim N(100,15^2)$. Find $P(85\lt X\lt115)$, using $\Phi(1) = 0.8413$.`, a: 0.6826,
        hint: R`$\Phi(1) - \Phi(-1)$.`,
        sol: R`$2(0.8413) - 1 = 0.6826$.`,
        miss: [[0.8413, R`$0.8413 = P(X\lt115)$ only.`]] }],
      ['ck', { k: 'num', q: R`Same $X$. Find the value $x$ with $P(X\le x) = 0.975$.`, a: 129.4,
        hint: R`$z = 1.96$.`,
        sol: R`$100 + 1.96\times15 = 129.4$.`,
        miss: [[100 + 1.96 * 225, R`Use $\sigma = 15$, not $\sigma^2$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Chi-square: sums of squared normals', goal: 'Use the chi-square law, its moments and upper-tail tables.', b: [
      ['p', R`Square $k$ independent standard normals and add them: the result is <b>chi-square</b> with $k$ degrees of freedom. It measures squared distance from the origin in $k$ dimensions, so it governs sample variances, goodness-of-fit statistics and the norm of Gaussian noise vectors. It is a gamma law with shape $k/2$ and rate $\frac12$.`],
      ['an', R`Throwing darts at a target in $k$ dimensions with independent Gaussian errors on each axis. The squared miss distance is chi-square: on average $k$, with more dimensions giving larger, but relatively less variable, misses.`],
      ['rule', 'Chi-square law, moments and tables', R`$$Q = \sum_{i=1}^kZ_i^2\sim\chi^2_k,\qquad f_Q(x) = \frac{x^{k/2-1}e^{-x/2}}{2^{k/2}\Gamma(k/2)}\ (x\gt0),$$ $$\mathbb E[Q] = k,\quad\mathbb E[Q^2] = k(k+2),\quad\text{Var}(Q) = 2k.$$ A percentage-point table entry $c$ satisfies $P(Q\ge c) = p$ (upper tail). For a lower probability $q$, use the column $1-q$. For $k\lt2$ the density is infinite at 0 but integrable.`],
      ['viz', 'dens', 'Chi-square density. k = 1 and 2 peak at 0; larger k moves the hump to k − 2 and widens it like √(2k).', { fn: 'chi', k: 3, mode: 'right', a: 7.81 }],
      ['ex', 'The 5% point with 2 degrees of freedom', R`$\chi^2_2$ has density $\frac12e^{-x/2}$, the exponential with rate $\frac12$. Find $c$ with $P(Q\ge c) = 0.05$.`, [
        R`$P(Q\ge c) = e^{-c/2}$.`,
        R`$e^{-c/2} = 0.05\Rightarrow c = 2\ln 20\approx5.991$.`,
        R`This matches the familiar table entry 5.991 ✓.`]],
      ['trap', R`Reading a lower-tail value from an upper-tail table. The 95th percentile of $\chi^2_k$ is the entry in the $p = 0.05$ column.`],
      ['ck', { k: 'num', q: R`$Q\sim\chi^2_{10}$. Find $\text{SD}(Q)$ to 3 decimal places.`, a: Math.sqrt(20),
        hint: R`Variance $2k$.`,
        sol: R`$\sqrt{20}\approx4.472$.`,
        miss: [[20, R`$20$ is the variance.`], [Math.sqrt(10), R`Variance is $2k$, not $k$.`]] }],
      ['ck', { k: 'num', q: R`For $\chi^2_2$, find the upper 10% point $c$ (with $P(Q\ge c) = 0.1$) to 3 decimal places.`, a: 2 * Math.log(10),
        hint: R`$e^{-c/2} = 0.1$.`,
        sol: R`$c = 2\ln10\approx4.605$.`,
        miss: [[2 * Math.log(10 / 9), R`That is the lower 10% point. Upper tail means $P(Q\ge c) = 0.1$.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'Student t: a normal with an estimated scale', goal: 'Use the t law and its one- and two-tailed tables.', b: [
      ['p', R`When you divide a standard normal by an <b>estimated</b> scale, $\sqrt{V/\nu}$ with $V\sim\chi^2_\nu$ independent, you get Student's $t$ with $\nu$ degrees of freedom. It is symmetric like the normal but with heavier tails, because the estimated scale is sometimes too small. It is the law of the standardized sample mean when $\sigma$ is unknown.`],
      ['an', R`Measuring a distance with a ruler whose own length you had to estimate. Sometimes the ruler is too short and your numbers come out too big: extreme results become more common than with a perfect ruler.`],
      ['rule', 'Student t and its tails', R`$$T = \frac{Z}{\sqrt{V/\nu}},\quad Z\sim N(0,1),\ V\sim\chi^2_\nu\ \text{independent}.$$ Symmetric: $P(T\le-c) = P(T\ge c)$, and $P(|T|\gt c) = 2P(T\gt c)$ for $c\ge0$. Central coverage $1-\alpha$ uses the upper-tail $\alpha/2$ entry in the row for $\nu$. A computed ratio is a value, not a probability.`],
      ['viz', 'dens', 'Student t with the standard normal (dashed). Small ν gives visibly fatter tails; by ν = 30 they nearly coincide.', { fn: 't', nu: 3, mode: 'right', a: 2, ovN: true }],
      ['ex', 'A 95% two-sided cutoff', R`$\nu = 10$. A table gives $P(T\gt2.228) = 0.025$.`, [
        R`$P(|T|\gt2.228) = 2\times0.025 = 0.05$.`,
        R`So $[-2.228, 2.228]$ covers 95%.`,
        R`Normal comparison: $1.96$. The $t$ cutoff is wider to pay for estimating $\sigma$ ✓.`]],
      ['trap', R`Using the one-tail column for a two-sided interval. A 95% two-sided interval needs the $0.025$ upper-tail entry, not $0.05$.`],
      ['ck', { k: 'num', q: R`$\nu = 10$, $P(T\gt2.228) = 0.025$. Find $P(T\lt -2.228)$.`, a: 0.025,
        hint: R`Symmetry.`,
        sol: R`$P(T\le -c) = P(T\ge c) = 0.025$.`,
        miss: [[0.975, R`$0.975 = P(T\lt 2.228)$.`], [0.05, R`$0.05$ is both tails together.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Heavy tails: which t moments exist', goal: 'Decide which moments of a t law are finite and compute its variance.', b: [
      ['p', R`The $t_\nu$ density decays like $|x|^{-(\nu+1)}$, a power law. So $\mathbb E|T|^r$ is finite exactly when $r\lt\nu$. With $\nu=1$ (the Cauchy law) even the mean fails; with $1\lt\nu\le2$ the mean is 0 but the variance is infinite. As $\nu\to\infty$, $t_\nu\to N(0,1)$.`],
      ['an', R`A tail that thins out slowly. With very few degrees of freedom, a few enormous values are common enough to dominate any average.`],
      ['rule', 'Moment existence for t', R`$$\mathbb E|T|^r\lt\infty\iff r\lt\nu\ \ (r\gt0);\qquad \mathbb E[T] = 0\ (\nu\gt1);\qquad \text{Var}(T) = \frac{\nu}{\nu-2}\ (\nu\gt2).$$ Symmetry cannot cancel divergent tails into a mean. The standard scale of $t_\nu$ is 1, but its SD is $\sqrt{\nu/(\nu-2)}\gt1$.`],
      ['ex', 'Variance with 5 degrees of freedom', R`Find $\text{Var}(T)$ for $\nu = 5$.`, [
        R`$\nu = 5\gt2$, so the variance exists.`,
        R`$\frac{5}{5-2} = \frac53\approx1.667$.`,
        R`Larger than 1: heavier tails than the normal ✓.`]],
      ['trap', R`"The $t$ distribution is standardized, so its SD is 1." Only its scale parameter is 1. Robust ML losses (Student-$t$ likelihoods) exploit exactly these heavy tails to down-weight outliers.`],
      ['ck', { k: 'num', q: R`Find $\text{Var}(T)$ for $\nu = 3$.`, a: 3,
        hint: R`$\nu/(\nu-2)$.`,
        sol: R`$3/1 = 3$. The fourth moment, though, is infinite ($4\ge\nu$).`,
        miss: [[1, R`Its scale is 1, but the variance is $\nu/(\nu-2)$.`]] }],
      ['ck', { k: 'choice', q: R`For $t_2$, which is true?`, o: [
        [R`The mean is 0 but the variance is infinite`, true, R`Right: $r = 1\lt2$ is finite, $r = 2$ is not.`],
        [R`Both mean and variance are finite`, false, R`The variance needs $\nu\gt2$.`],
        [R`The mean does not exist`, false, R`The mean exists for $\nu\gt1$.`]],
        hint: R`$\mathbb E|T|^r\lt\infty\iff r\lt\nu$.`,
        sol: R`With $\nu=2$: first moment finite (mean 0 by symmetry), second infinite.` }]
    ]},
    { id: 'l14', lv: 4, title: 'How the family fits together', goal: 'Move between exponential, gamma, chi-square, normal and t laws using their exact links.', b: [
      ['p', R`The continuous laws in this chapter are one family. Sums of exponentials are gamma; chi-square is a gamma; squared normals give chi-square; normal over root-chi-square gives $t$; $t_1$ is Cauchy and $t_\infty$ is normal. Knowing the links lets you compute with the simplest member.`],
      ['an', R`A family tree. Once you know who is whose parent, a question about a distant cousin can be answered by asking a closer relative.`],
      ['rule', 'Exact links', R`• $\text{Exp}(\lambda) = \text{Gamma}(1,\lambda)$; sum of $s$ independent $\text{Exp}(\lambda)$ is $\text{Gamma}(s,\lambda)$ (Erlang): $P(S\gt t) = e^{-\lambda t}\sum_{j=0}^{s-1}\frac{(\lambda t)^j}{j!}$.<br>• $\chi^2_k = \text{Gamma}(k/2, 1/2)$; $\chi^2_2 = \text{Exp}(1/2)$; $Z^2\sim\chi^2_1$.<br>• $t_1$ is Cauchy; $t_\nu\to N(0,1)$ as $\nu\to\infty$.<br>• $G_1\sim\text{Gamma}(a,1)$, $G_2\sim\text{Gamma}(b,1)$ independent $\Rightarrow\frac{G_1}{G_1+G_2}\sim\text{Beta}(a,b)$, the root of Dirichlet sampling.`],
      ['ex', 'Waiting for the third event', R`Events arrive at rate 2 per hour. Find $P(\text{third event after 1 hour})$.`, [
        R`$S\sim\text{Gamma}(3, 2)$, the sum of three exponential gaps.`,
        R`"Third event after 1 hour" means at most 2 events in the first hour: Poisson$(2)$.`,
        R`$P = e^{-2}(1 + 2 + 2) = 5e^{-2}\approx0.677$ ✓. Gamma tails and Poisson CDFs are the same numbers.`]],
      ['trap', R`Treating parameters as interchangeable across conventions: $\chi^2_k$ has rate $\frac12$ (scale 2), not rate 2.`],
      ['ck', { k: 'num', q: R`$Q\sim\chi^2_2$. Find $P(Q\gt4)$ to 4 decimal places.`, a: Math.exp(-2),
        hint: R`$\chi^2_2$ is exponential with rate $\frac12$.`,
        sol: R`$e^{-4/2} = e^{-2}\approx0.1353$.`,
        miss: [[Math.exp(-8), R`Rate is $\frac12$, not 2.`]] }],
      ['ck', { k: 'num', q: R`Two independent Exp(1) waits are added: $S = X_1 + X_2$. Find $P(S\gt2)$ to 4 decimal places.`, a: 3 * Math.exp(-2),
        hint: R`Erlang with $s=2$, $\lambda t = 2$.`,
        sol: R`$e^{-2}(1+2) = 3e^{-2}\approx0.4060$.`,
        miss: [[Math.exp(-2), R`$e^{-2}$ is the chance for one wait; the sum is Gamma(2, 1).`]] }]
    ]}
  ],
  practice: [
    [1, R`$X\sim U[0,20]$. Find $P(X\in[5,8]\cup[7,12])$.`, R`Merge the overlapping intervals first.`, R`The union is $[5,12]$, length 7. $P = 7/20 = 0.35$ (adding $3/20 + 5/20$ would double-count $[7,8]$).`],
    [1, R`Exponential with rate 3 per hour. Find $P(X\gt 20\text{ minutes})$.`, R`Convert to hours.`, R`$e^{-3\cdot\frac13} = e^{-1}\approx0.368$.`],
    [2, R`A uniform law has mean 4 and variance 3. Find its endpoints.`, R`$\mu\pm\sqrt3\,\sigma$.`, R`$\sigma = \sqrt3$, half-width $3$: $[1, 7]$.`],
    [2, R`$X\sim N(50, 8^2)$. Find $P(X\lt40)$ given $\Phi(1.25) = 0.8944$.`, R`Standardize, then use symmetry.`, R`$z = -1.25$; $\Phi(-1.25) = 1 - 0.8944 = 0.1056$.`],
    [2, R`Compute $\Gamma(7/2)$.`, R`Recurse down to $\Gamma(1/2)$.`, R`$\frac52\cdot\frac32\cdot\frac12\sqrt\pi = \frac{15}{8}\sqrt\pi\approx3.323$.`],
    [3, R`Find the median of Exp($\lambda$) and compare with the mean.`, R`Solve $e^{-\lambda m} = \frac12$.`, R`$m = \ln2/\lambda\approx0.693/\lambda$, below the mean $1/\lambda$: the long right tail pulls the mean up.`],
    [3, R`Prove $\Gamma(\frac12) = \sqrt\pi$ from $\int_{-\infty}^\infty e^{-x^2}dx = \sqrt\pi$, and deduce that $\varphi$ integrates to 1.`, R`Substitute $t = u^2$ in the gamma integral.`, R`$\Gamma(\frac12) = \int_0^\infty t^{-1/2}e^{-t}dt$; with $t = u^2$, $dt = 2u\,du$: $= 2\int_0^\infty e^{-u^2}du = \sqrt\pi$. Then $\int e^{-z^2/2}dz = \sqrt2\int e^{-u^2}du = \sqrt{2\pi}$, so $\varphi$ has area 1. (The Gaussian integral itself follows from squaring it and using polar coordinates.)`],
    [3, R`A 95% confidence interval for a mean: $n = 10$ observations give $\bar x = 5.2$, $s = 1.5$. With $t_9$ upper 2.5% point $2.262$, compute the interval.`, R`$\bar x\pm t\cdot s/\sqrt n$.`, R`Half-width $2.262\times1.5/\sqrt{10}\approx1.073$. Interval $[4.13, 6.27]$. It uses $t_9$ because $(\bar X - \mu)/(S/\sqrt n)\sim t_{n-1}$ for normal data.`],
    [4, R`$X_1\sim\text{Exp}(\lambda_1)$, $X_2\sim\text{Exp}(\lambda_2)$ independent. Find the law of $\min(X_1,X_2)$ and $P(X_1\lt X_2)$.`, R`Survival of the minimum is a product.`, R`$P(\min\gt t) = e^{-\lambda_1t}e^{-\lambda_2t}$, so $\min\sim\text{Exp}(\lambda_1+\lambda_2)$. $P(X_1\lt X_2) = \int_0^\infty\lambda_1e^{-\lambda_1x}e^{-\lambda_2x}dx = \frac{\lambda_1}{\lambda_1+\lambda_2}$. This "exponential race" underlies competing risks and the Gumbel-max trick's cousin, the exponential-race sampler.`],
    [4, R`Derive $\mathbb E[Q] = k$ and $\text{Var}(Q) = 2k$ for $Q\sim\chi^2_k$ using $\mathbb E[Z^2] = 1$, $\mathbb E[Z^4] = 3$.`, R`Each $Z_i^2$ has mean 1 and variance $\mathbb E[Z^4] - 1$.`, R`$\mathbb E[Z_i^2] = 1$, $\text{Var}(Z_i^2) = 3 - 1 = 2$. Independence: $\mathbb E[Q] = k$, $\text{Var}(Q) = 2k$. Consequence: $\|Z\|^2/k\to1$ with relative spread $\sqrt{2/k}$: high-dimensional Gaussian vectors live near a sphere of radius $\sqrt k$.`],
    [4, R`Show $t_1$ is the Cauchy law: with $Z\sim N(0,1)$ and $V\sim\chi^2_1$ independent, $T = Z/\sqrt V$. Explain why $\mathbb E[T]$ does not exist.`, R`$V = W^2$ for an independent standard normal $W$, so $T = Z/|W|$, which has the same law as $Z/W$.`, R`$Z/W$ for independent standard normals: in polar coordinates $(Z,W)$ has a uniform angle $\Theta$, and $Z/W = \tan\Theta$, which is Cauchy (chapter 4 practice). Its density $\frac{1}{\pi(1+t^2)}$ has $\int|t|f = \infty$, so no mean: averages of $t_1$ draws never settle (chapter 8).`]
  ]
});
}
