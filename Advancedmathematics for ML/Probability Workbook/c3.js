{
COURSE.push({
  id: 'c3', num: '3', title: 'Random variables, densities and CDFs', blurb: 'Fanout 10.2. Mass functions, density functions, normalizing, splitting integrals, tails, cumulative distribution functions, continuity correction and inverse-CDF sampling.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A random variable is a number from an outcome', goal: 'Build the probability mass function of a discrete random variable.', b: [
      ['p', R`A <b>random variable</b> $X$ attaches a number to each outcome: the number of heads, a sensor reading, a waiting time. It is <b>discrete</b> if its possible values can be listed (0, 1, 2, …). Its <b>probability mass function</b> (PMF) $p_X(x) = P(X=x)$ says how much probability sits on each value.`],
      ['an', R`A cashier's till. The outcome is a whole shopping basket; the random variable is just the total on the receipt. Many different baskets can produce the same total.`],
      ['rule', 'Probability mass function', R`$p_X(x) = P(X = x) = P(\{\omega : X(\omega) = x\})$, with $p_X(x)\ge 0$ and $\sum_x p_X(x) = 1$. For a set $A$ of values: $P(X\in A) = \sum_{x\in A}p_X(x)$.`],
      ['ex', 'Heads in two tosses', R`Toss a fair coin twice. Let $X$ be the number of heads.`, [
        R`Outcomes $HH, HT, TH, TT$, each $1/4$.`,
        R`$X=0$: $\{TT\}$, so $p_X(0) = 1/4$.`,
        R`$X=1$: $\{HT, TH\}$, so $p_X(1) = 1/2$. $X=2$: $\{HH\}$, so $p_X(2) = 1/4$.`,
        R`Check: $\frac14+\frac12+\frac14 = 1$ ✓.`]],
      ['trap', R`Giving each value of $X$ equal probability because the outcomes were equally likely. $X=1$ collects two outcomes, so it gets twice the mass.`],
      ['ck', { k: 'num', q: R`Toss a fair coin three times; $X$ = number of heads. Find $P(X = 1)$.`, a: 3 / 8,
        hint: R`Which of the 8 outcomes have exactly one head?`,
        sol: R`$HTT, THT, TTH$: 3 of 8, so $3/8$.`,
        miss: [[0.25, R`$1/4$ treats the four values 0–3 as equally likely. They are not.`], [1 / 8, R`$1/8$ is one particular sequence; three sequences have one head.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Probability density: area is probability', goal: 'Compute the probability of an interval as the area under a density.', b: [
      ['p', R`A continuous quantity, such as a waiting time, can take any value in an interval. Single values then carry no probability; instead a <b>probability density function</b> (PDF) $f_X$ spreads probability along the line, and probability is <b>area</b> under its curve.`],
      ['an', R`Snow on a road. The depth at each point is the density; the amount of snow on a stretch is depth times length, added up. A deep but very short stretch holds little snow.`],
      ['rule', 'Density requirements', R`$$f_X\ge 0,\qquad \int_{\mathbb R}f_X(x)\,dx = 1,\qquad P(a\lt X\lt b) = \int_a^b f_X(x)\,dx.$$ Specify the region where $f_X$ is given and set it to 0 elsewhere. Density has units of probability per unit of $x$; area has no units.`],
      ['viz', 'dens', 'f(x) = 2x on [0,1]. Drag a and b: the shaded area is the probability. Notice the height reaches 2, yet no area exceeds 1.', { fn: 'lin', a: 0.5, b: 1 }],
      ['ex', 'Density 2x', R`$f(x) = 2x$ on $[0,1]$. Find $P(0.5\lt X\lt 1)$.`, [
        R`$\int_{0.5}^1 2x\,dx = \big[x^2\big]_{0.5}^1$.`,
        R`$= 1 - 0.25 = 0.75$.`,
        R`Sanity: the density is larger on the right half, so that half gets more than $0.5$ ✓.`]],
      ['trap', R`Reading density height as probability. Here $f(0.9) = 1.8$, which is not a probability (it is above 1). Only areas are probabilities.`],
      ['ck', { k: 'num', q: R`$f(x)=2x$ on $[0,1]$. Find $P(X\lt 0.3)$.`, a: 0.09,
        hint: R`Integrate from 0 to 0.3.`,
        sol: R`$\int_0^{0.3}2x\,dx = 0.3^2 = 0.09$.`,
        miss: [[0.6, R`$0.6 = f(0.3)$ is a height, not an area.`], [0.3, R`$0.3$ would be right for a uniform density; this one is $2x$.`]] }],
      ['ck', { k: 'choice', q: R`Can a probability density take the value 5 somewhere?`, o: [
        [R`Yes, if it is concentrated on a short interval`, true, R`Right: $f=5$ on $[0, 0.2]$ is a valid density with total area $1$.`],
        [R`No, probabilities never exceed 1`, false, R`Density values are not probabilities. Only areas must be at most 1.`],
        [R`Only for discrete variables`, false, R`Discrete variables have mass functions, which do stay in $[0,1]$. Densities can be large.`]],
        hint: R`What is the area of a height-5 rectangle of width 0.2?`,
        sol: R`$5\times0.2 = 1$, so $f = 5$ on $[0,0.2]$ is a fine density.` }]
    ]},
    { id: 'l3', lv: 1, title: 'Single points carry no probability', goal: 'Treat endpoints correctly for continuous and mixed laws.', b: [
      ['p', R`For a law described entirely by a density, a single point has zero width, so zero area: $P(X=a)=0$. This means including or excluding the endpoints of an interval makes no difference. An <b>atom</b> (positive probability at one value) needs a separate mass and is handled differently.`],
      ['an', R`Ask for the chance that a dart lands exactly on a mathematical line drawn on the board. The line has no width, so the chance is zero, even though the dart does land somewhere.`],
      ['rule', 'Points and endpoints', R`For a PDF law: $P(X=a) = 0$ and $P(a\lt X\lt b) = P(a\le X\le b)$. A <b>mixed</b> law has atoms with masses $m_j$ at points $x_j$ plus a density part; then $P(X\in A) = \sum_{x_j\in A}m_j + \int_A f$.`],
      ['ex', 'A mixed waiting time', R`At a light, 30% of cars pass with no wait ($X=0$). Otherwise the wait has density $0.7e^{-x}$ for $x>0$. Find $P(X\le 0)$ and $P(X\lt 0)$.`, [
        R`The point 0 carries an atom of mass 0.3.`,
        R`$P(X\le 0) = 0.3$, the atom.`,
        R`$P(X\lt 0) = 0$: nothing lies strictly below 0.`,
        R`Endpoints matter here because of the atom ✓.`]],
      ['trap', R`Reasoning "probability 0 means impossible". Every exact value of a continuous $X$ has probability 0, yet $X$ always takes some value. Probability zero events can happen.`],
      ['ck', { k: 'choice', q: R`$X$ has a density. Which equals $P(1\le X\le 2)$?`, o: [
        [R`$P(1\lt X\lt 2)$`, true, R`Right: the endpoints carry zero probability.`],
        [R`$P(1\lt X\lt 2) + f(1) + f(2)$`, false, R`Density values are not point probabilities. Each point adds $0$.`],
        [R`Cannot tell without the density`, false, R`Equality holds for every PDF law.`]],
        hint: R`What is $P(X=1)$ for a density law?`,
        sol: R`$P(X=1) = P(X=2) = 0$, so the closed and open intervals have the same probability.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Normalizing a candidate shape', goal: 'Find the constant that turns a nonnegative shape into a density.', b: [
      ['p', R`Models often give a density only "up to a constant": you know its <b>shape</b> $g$ but not its height. Divide by the total area to make the area 1.`],
      ['an', R`A recipe for 4 people when 1 person is eating. The proportions are right; you just rescale everything by one factor.`],
      ['rule', 'Normalizing constant', R`If $g\ge 0$ on $S$ and $0\lt\int_S g\,dx\lt\infty$, then $$c = \frac{1}{\int_S g(x)\,dx},\qquad f_X = c\,g \text{ on } S,\ 0 \text{ elsewhere}.$$ A function that integrates to 1 but goes negative anywhere is <b>not</b> a density.`],
      ['ex', 'A parabola on [0,2]', R`Find $c$ so that $f(x) = c\,x(2-x)$ on $[0,2]$ is a density.`, [
        R`$g(x) = 2x - x^2\ge 0$ on $[0,2]$ ✓.`,
        R`$\int_0^2(2x-x^2)\,dx = \big[x^2 - x^3/3\big]_0^2 = 4 - 8/3 = 4/3$.`,
        R`$c = 3/4$.`,
        R`Check: $\frac34\cdot\frac43 = 1$ ✓.`]],
      ['trap', R`Checking only the area. $f(x) = 4x - 1$ on $[0,1]$ has area $2 - 1 = 1$, but it is negative for $x\lt 1/4$, so it would give negative probabilities. It is not a density.`],
      ['ck', { k: 'num', q: R`Find $c$ so that $f(x) = c\,x^2$ on $[0,3]$ is a density.`, a: 1 / 9,
        hint: R`$\int_0^3 x^2\,dx$.`,
        sol: R`$\int_0^3 x^2\,dx = 27/3 = 9$, so $c = 1/9$.`,
        miss: [[9, R`9 is the area of the shape. The constant is its reciprocal.`], [1 / 27, R`$\int_0^3x^2dx = x^3/3$ evaluated, i.e. 9, not 27.`]] }],
      ['ck', { k: 'num', q: R`Find $c$ so that $f(x) = c\,e^{-3x}$ for $x\ge 0$ is a density.`, a: 3,
        hint: R`$\int_0^\infty e^{-3x}dx = 1/3$.`,
        sol: R`The area is $1/3$, so $c = 3$. This is the exponential density with rate 3.`,
        miss: [[1 / 3, R`$1/3$ is the area; $c$ is its reciprocal.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Split the integral where the formula changes', goal: 'Integrate a piecewise density over an event that crosses breakpoints.', b: [
      ['p', R`Many densities are defined in pieces. To integrate over an interval that crosses a breakpoint, split it there and use each piece's own formula. First intersect the event with the region where the density is nonzero.`],
      ['an', R`Paying for a taxi ride where the price per kilometre changes at the city boundary. You charge the inner kilometres at one rate and the outer kilometres at the other, then add.`],
      ['rule', 'Additivity of integrals', R`$$\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx\qquad (a\lt c\lt b).$$ Add disjoint pieces; do not double-count overlapping intervals.`],
      ['viz', 'dens', 'Triangle density: x on [0,1], 2 − x on [1,2]. Set a = 0.5 and b = 1.5 and compare with the worked example. Tick "Show the CDF" to see the same probability as a jump in F.', { fn: 'tri', a: 0.5, b: 1.5, fns: ['tri', 'step'] }],
      ['ex', 'Across the peak', R`$f(x) = x$ on $[0,1)$, $2-x$ on $[1,2]$. Find $P(0.5\lt X\lt 1.5)$.`, [
        R`Split at 1.`,
        R`$\int_{0.5}^1 x\,dx = \frac{1 - 0.25}{2} = 0.375$.`,
        R`$\int_1^{1.5}(2-x)\,dx = \big[2x - x^2/2\big]_1^{1.5} = 1.875 - 1.5 = 0.375$.`,
        R`Total $0.75$. Symmetry check: the two pieces are mirror images ✓.`]],
      ['trap', R`Integrating past the support with the wrong formula. For $P(X\gt 1.5)$ with the triangle, integrate $2-x$ only up to 2. Continuing to $\infty$ would give $\int_{1.5}^\infty(2-x)dx$, which diverges to $-\infty$.`],
      ['ck', { k: 'num', q: R`$f = 0.2$ on $[0,2)$ and $0.6$ on $[2,3)$. Find $P(1\lt X\lt 2.5)$.`, a: 0.5,
        hint: R`Rectangle areas: width times height on each piece.`,
        sol: R`$0.2\times1 + 0.6\times0.5 = 0.2 + 0.3 = 0.5$.`,
        miss: [[0.3, R`You kept only the second piece. The interval also covers $[1,2)$.`], [0.6, R`$0.6\times1.5$ uses one height for the whole interval.`]] }],
      ['ck', { k: 'num', q: R`Triangle density as above. Find $P(X\gt 1.2)$.`, a: 0.32,
        hint: R`Only the right piece matters; integrate $2-x$ from 1.2 to 2.`,
        sol: R`$\int_{1.2}^2(2-x)\,dx = \frac{(0.8)^2}{2} = 0.32$.`,
        miss: [[0.8, R`$0.8$ is the width. The area is a triangle: half base times height.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Conditional probability for intervals', goal: 'Compute P(X in A | X in B) with two integrals.', b: [
      ['p', R`Conditioning works for densities exactly as for events: restrict to $B$ and divide by its probability. The numerator only counts values that satisfy <b>both</b> conditions.`],
      ['an', R`You know your package is somewhere on the last half of the delivery route. What is the chance it arrives in the next ten minutes? Only the part of the route that is both "last half" and "next ten minutes" counts, out of the last half.`],
      ['rule', 'Conditional interval probability', R`$$P(X\in A\mid X\in B) = \frac{\int_{A\cap B}f_X(x)\,dx}{\int_B f_X(x)\,dx},\qquad \int_B f_X\gt 0.$$`],
      ['ex', 'Density 2x, given X > 0.25', R`$f(x)=2x$ on $[0,1]$. Find $P(X\gt 0.5\mid X\gt 0.25)$.`, [
        R`$A\cap B = (0.5, 1]$, with area $1 - 0.25 = 0.75$.`,
        R`$B = (0.25, 1]$, with area $1 - 0.0625 = 0.9375$.`,
        R`Ratio: $0.75/0.9375 = 0.8$.`,
        R`Check: larger than the unconditional $0.75$, because small values were ruled out ✓.`]],
      ['trap', R`Using $A$ instead of $A\cap B$ in the numerator. For $P(X\lt 0.6\mid X\gt 0.5)$ only $(0.5,0.6)$ counts, not the whole $[0,0.6)$.`],
      ['ck', { k: 'num', q: R`Triangle density ($x$ on $[0,1)$, $2-x$ on $[1,2]$). Find $P(X\lt 1.5\mid X\gt 1)$.`, a: 0.75,
        hint: R`Numerator: area on $(1,1.5)$. Denominator: area on $(1,2]$.`,
        sol: R`$0.375/0.5 = 0.75$.`,
        miss: [[0.875, R`$0.875 = P(X\lt1.5)$, unconditional. Restrict to $X\gt1$ and divide by $0.5$.`], [0.375, R`$0.375$ is the joint area. Divide by $P(X\gt 1) = 0.5$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Improper integrals and tail probabilities', goal: 'Compute probabilities over unbounded intervals with limits.', b: [
      ['p', R`For a variable that can be arbitrarily large, $P(X\gt t)$ needs an integral to infinity. Integrate to a finite cutoff $b$, then let $b\to\infty$. The tail probability $P(X\gt t)$ is called the <b>survival function</b>. How fast it shrinks decides how often extreme values occur.`],
      ['an', R`The tail of a comet. Some comets fade out quickly (light tail), others trail on and on (heavy tail). Both contain finite material, but the long one keeps surprising you far away.`],
      ['rule', 'Improper integrals; two tail models', R`$$\int_t^\infty f(x)\,dx = \lim_{b\to\infty}\int_t^b f(x)\,dx.$$ Exponential: $f(x) = \lambda e^{-\lambda x}$ $(x\ge0)$, $P(X\gt t) = e^{-\lambda t}$. Power tail: $g(x) = \frac{2}{(1+x)^3}$ $(x\ge0)$, $P(X\gt t) = \frac{1}{(1+t)^2}$. Both for $t\ge0$; for $t\lt0$ the tail is 1.`],
      ['viz', 'dens', 'Right-tail mode: drag t and read P(X > t). Switch between the exponential and the power tail and compare how fast the shaded tail shrinks.', { fn: 'exp', mode: 'right', a: 2, lam: 0.5, fns: ['exp', 'pow'] }],
      ['ex', 'Exponential tail', R`$f(x) = \lambda e^{-\lambda x}$, $\lambda = 0.5$. Find $P(X\gt 2)$.`, [
        R`$\int_2^b 0.5e^{-0.5x}dx = \big[-e^{-0.5x}\big]_2^b = e^{-1} - e^{-0.5b}$.`,
        R`As $b\to\infty$, $e^{-0.5b}\to0$.`,
        R`$P(X\gt2) = e^{-1}\approx 0.368$.`]],
      ['trap', R`Writing $\infty$ into an antiderivative directly, like $e^{-\infty}$, without the limit. It works for nice functions but hides divergence: always check that the boundary term at the cutoff actually goes to a finite limit.`],
      ['ck', { k: 'num', q: R`Power-tail density $2/(1+x)^3$. Find $P(X\gt3)$.`, a: 1 / 16,
        hint: R`$P(X\gt t) = 1/(1+t)^2$.`,
        sol: R`$1/(1+3)^2 = 1/16 = 0.0625$.`,
        miss: [[2 / 64, R`$2/64 = g(3)$ is a height. Integrate the tail instead.`], [0.25, R`$1/(1+t)$ is missing the square.`]] }],
      ['ck', { k: 'num', q: R`Exponential with $\lambda=2$. Find $P(X\gt 1)$.`, a: Math.exp(-2),
        hint: R`$e^{-\lambda t}$.`,
        sol: R`$e^{-2}\approx 0.1353$.`,
        miss: [[2 * Math.exp(-2), R`$2e^{-2}$ is the density at 1, not the tail area.`], [1 - Math.exp(-2), R`$1 - e^{-2}$ is $P(X\le 1)$.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'The cumulative distribution function', goal: 'Build a piecewise CDF from a density and use it to read probabilities.', b: [
      ['p', R`The <b>cumulative distribution function</b> (CDF) $F_X(x) = P(X\le x)$ is the running total of probability from the far left up to $x$. Every random variable has one, discrete, continuous or mixed. For a density law it is the area to the left of $x$.`],
      ['an', R`The odometer of a car driving along the number line, recording how much probability it has passed. It never runs backwards, starts at 0 and finishes at 1.`],
      ['rule', 'Cumulative probability', R`$$F_X(x) = P(X\le x) = \int_{-\infty}^x f_X(t)\,dt\quad\text{for a PDF law}.$$ Use a dummy variable $t$ inside the integral. Keep all area from earlier pieces, and write the 0 and 1 branches outside a bounded support.`],
      ['viz', 'dens', 'Tick "Show the CDF": the purple curve is the running area. The red bar on its left edge is F(b) − F(a), equal to the shaded area above.', { fn: 'tri', a: 0.5, b: 1.5, cdf: true }],
      ['ex', 'CDF of the triangle', R`$f(x) = x$ on $[0,1)$, $2-x$ on $[1,2]$, else 0.`, [
        R`$x\lt0$: $F(x) = 0$.`,
        R`$0\le x\lt1$: $F(x) = \int_0^x t\,dt = x^2/2$.`,
        R`$1\le x\lt 2$: earlier area $\tfrac12$ plus $\int_1^x(2-t)dt$, which simplifies to $F(x) = 1 - (2-x)^2/2$.`,
        R`$x\ge2$: $F(x)=1$. Check continuity at 1: both pieces give $\frac12$ ✓.`]],
      ['trap', R`Restarting the integral at the breakpoint. On $[1,2)$ writing $F(x) = \int_1^x(2-t)dt$ forgets the $\frac12$ already accumulated on $[0,1)$; it would give $F(2) = \frac12$ instead of 1.`],
      ['ck', { k: 'num', q: R`For the triangle density, find $F(1.5)$.`, a: 0.875,
        hint: R`$1 - (2-x)^2/2$.`,
        sol: R`$1 - 0.25/2 = 0.875$.`,
        miss: [[0.375, R`$0.375$ is only the area on $[1,1.5]$. Add the $0.5$ from $[0,1)$.`]] }],
      ['ck', { k: 'num', q: R`$f(x) = 3x^2$ on $[0,1]$. Find $F(0.5)$.`, a: 0.125,
        hint: R`$F(x) = x^3$ on $[0,1]$.`,
        sol: R`$\int_0^{0.5}3t^2\,dt = 0.5^3 = 0.125$.`,
        miss: [[0.75, R`$0.75 = f(0.5)$, the density height.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'CDF differences, tails and left limits', goal: 'Read any interval probability from a CDF, including at jumps.', b: [
      ['p', R`Once you have $F$, you never need to integrate again: interval and tail probabilities are differences of $F$. These identities hold for <b>every</b> law. Care is needed only at jumps, where "$\le$" and "$\lt$" differ; there you use the left limit $F(t^-)=\lim_{s\uparrow t}F(s)$.`],
      ['an', R`A staircase-and-ramp: the height you have climbed by step $t$ depends on whether you count the step you are standing on. On a smooth ramp it does not matter.`],
      ['rule', 'CDF differences and tails', R`$$P(a\lt X\le b) = F(b) - F(a),\qquad P(X\gt t) = 1 - F(t),\qquad P(X\ge t) = 1 - F(t^-).$$ Also $P(X = t) = F(t) - F(t^-)$, the jump size. With no atom at $t$, strict and inclusive versions agree.`],
      ['viz', 'dens', 'Mixed law: an atom of 0.3 at 0 plus density 0.7e^(−x). The CDF jumps at 0 (open dot = F(0−), filled dot = F(0)). Put a just below 0 and then just above it.', { fn: 'mix', a: -0.5, b: 1, cdf: true }],
      ['ex', 'At the atom', R`$F(x)=0$ for $x\lt 0$, $F(x) = 0.3 + 0.7(1-e^{-x})$ for $x\ge0$.`, [
        R`$P(X\gt0) = 1 - F(0) = 1 - 0.3 = 0.7$.`,
        R`$P(X\ge0) = 1 - F(0^-) = 1 - 0 = 1$.`,
        R`$P(X=0) = F(0)-F(0^-) = 0.3$, the atom ✓.`]],
      ['trap', R`Using $1-F(t)$ for $P(X\ge t)$ with a discrete or mixed law. For a die, $P(X\ge 5) = 1/3$ but $1 - F(5) = 1/6$: the mass at 5 itself was dropped.`],
      ['ck', { k: 'num', q: R`Same mixed law. Find $P(-1\lt X\le 1)$ to 3 decimal places.`, a: 0.3 + 0.7 * (1 - Math.exp(-1)),
        hint: R`$F(1) - F(-1)$, and $F(-1)=0$.`,
        sol: R`$F(1) = 0.3 + 0.7(1-e^{-1}) = 0.3 + 0.7(0.632) \approx 0.742$.`,
        miss: [[0.7 * (1 - Math.exp(-1)), R`$0.442$ misses the atom at 0, which lies inside $(-1, 1]$.`]] }],
      ['ck', { k: 'num', q: R`A fair die: $F(4) = 4/6$. Find $P(X\ge 4)$.`, a: 0.5,
        hint: R`$1 - F(4^-) = 1 - F(3)$ for an integer variable.`,
        sol: R`$1 - F(3) = 1 - 3/6 = 1/2$ (faces 4, 5, 6).`,
        miss: [[1 / 3, R`$1 - F(4) = 1/3$ is $P(X\gt4)$; the face 4 was dropped.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'What a CDF looks like, and getting f back', goal: 'Check whether a function is a valid CDF and differentiate it to recover the density.', b: [
      ['p', R`A CDF always has the same three features: it never decreases, it climbs from 0 at the far left to 1 at the far right, and at a jump it takes the upper value (it is <b>right-continuous</b>). A density law has a continuous CDF, and differentiating it returns the density.`],
      ['an', R`A water tank's fill gauge over time with a hose that only ever adds water: the level rises smoothly when water trickles in, jumps when a bucket is dumped in (an atom), and stays flat when nothing flows.`],
      ['rule', 'CDF shape and density recovery', R`$\lim_{x\to-\infty}F_X(x) = 0$, $\lim_{x\to\infty}F_X(x) = 1$, $F$ is nondecreasing and right-continuous. For a PDF law, $f_X = F_X'$ almost everywhere (except on a set of zero length, such as a few corner points). Jumps of $F$ record atoms.`],
      ['ex', 'From the power-tail CDF to its density', R`$F(x) = 1 - (1+x)^{-2}$ for $x\ge0$, and 0 for $x\lt0$.`, [
        R`Limits: $F(0)=0$ and $F(x)\to1$ as $x\to\infty$ ✓.`,
        R`Derivative for $x\gt 0$: $F'(x) = 2(1+x)^{-3}$.`,
        R`So $f(x) = \frac{2}{(1+x)^3}$, the power tail from before ✓.`]],
      ['trap', R`Differentiating a CDF that jumps and reporting only the derivative. A CDF with a jump of $0.3$ has an atom; its derivative alone integrates to $0.7$, not 1.`],
      ['ck', { k: 'num', q: R`$F(x) = x^3$ on $[0,1]$ (0 below, 1 above). Find the density at $x=0.5$.`, a: 0.75,
        hint: R`Differentiate.`,
        sol: R`$f(x) = 3x^2$, so $f(0.5) = 0.75$.`,
        miss: [[0.125, R`$0.125 = F(0.5)$, the cumulative value.`]] }],
      ['ck', { k: 'choice', q: R`Which function is a valid CDF?`, o: [
        [R`$F(x) = 1 - e^{-x}$ for $x\ge0$, $0$ for $x\lt0$`, true, R`Right: nondecreasing, limits 0 and 1, continuous.`],
        [R`$F(x) = e^{-x}$ for $x\ge 0$, $0$ for $x\lt0$`, false, R`It decreases for $x\gt0$ and tends to 0, not 1.`],
        [R`$F(x) = x^2$ for all real $x$`, false, R`It exceeds 1 and does not tend to 0 at $-\infty$.`]],
        hint: R`Check monotonicity and both limits.`,
        sol: R`Only $1-e^{-x}$ (the exponential CDF) passes all checks.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Continuity correction', goal: 'Approximate probabilities of an integer variable by a continuous one, using half-unit cells.', b: [
      ['p', R`An integer-valued $X$ (such as a binomial count) is often approximated by a continuous $Y$ (such as a normal). Each integer $k$ is replaced by the whole <b>cell</b> $[k-\frac12, k+\frac12)$ around it, so its probability becomes an area. First rewrite strict events as lists of included integers.`],
      ['an', R`A bar chart drawn as touching bricks of width 1. To compare with a smooth curve, you take the area of the curve over each brick's full width, not from the brick's centre.`],
      ['rule', 'Unit-lattice continuity correction', R`$$P(X=k)\approx P(k-\tfrac12\le Y\lt k+\tfrac12),\quad P(a\le X\le b)\approx P(a-\tfrac12\le Y\lt b+\tfrac12),$$ $$P(X\le k)\approx P(Y\lt k+\tfrac12),\qquad P(X\ge k)\approx P(Y\ge k-\tfrac12).$$ For lattice spacing $h$ use half-width $h/2$. The correction carries no error guarantee by itself.`],
      ['viz', 'pmf', 'Binomial bars with the normal curve. The orange area runs from (from − 0.5) to (to + 0.5). Compare the exact sum with the approximation as you move the range.', { fn: 'bin', n: 100, p: 0.5, lo: 40, hi: 55, ov: 'norm', ovOn: true }],
      ['ex', 'Coin flips', R`$X\sim$ Binomial$(100, 0.5)$ has mean 50 and SD 5. Approximate $P(X\le 55)$ with a normal $Y$, using $\Phi(1.1) = 0.8643$, where $\Phi$ is the standard normal CDF (chapter 7).`, [
        R`Include the whole cell of 55: $P(X\le55)\approx P(Y\lt 55.5)$.`,
        R`Standardize: $(55.5-50)/5 = 1.1$.`,
        R`$\Phi(1.1) = 0.8643$. The exact binomial value is $0.8644$ ✓.`]],
      ['trap', R`Correcting in the wrong direction. $P(X\gt 59)$ means $X\ge 60$, so the first included cell starts at $59.5$. Using $59 + \frac12$ for "$>59$" without first listing the integers is a common slip that shifts the answer by a whole cell.`],
      ['ck', { k: 'num', q: R`Same $X$. Approximate $P(X\ge 60)$ as a <b>percentage</b> to 2 decimal places, given $\Phi(1.9) = 0.9713$.`, a: 2.87,
        hint: R`$P(Y\ge 59.5)$, standardized.`,
        sol: R`$(59.5-50)/5 = 1.9$; $1 - 0.9713 = 0.0287$, that is $2.87\%$. (Exact: $2.84\%$.)`,
        miss: [[1.79, R`$1.79\%$ comes from $60.5$: that drops the cell of 60 itself.`], [2.28, R`$2.28\% = 1-\Phi(2)$ used 60 with no correction.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'Sampling with the inverse CDF', goal: 'Turn a uniform random number into a draw from a chosen continuous law.', b: [
      ['p', R`Computers produce uniform random numbers $U$ on $(0,1)$. To sample from a CDF $F$, solve $F(x) = U$ for $x$. The answer $X = F^{-1}(U)$ has exactly the CDF $F$. This is <b>inverse-transform sampling</b>.`],
      ['an', R`Throwing darts uniformly at the vertical axis of the CDF graph, then sliding each dart sideways until it hits the curve and dropping it to the $x$-axis. Steep parts of the curve catch many darts in a narrow $x$-range: that is where the density is high.`],
      ['rule', 'Inverse-CDF sampling', R`If $F$ is continuous and strictly increasing on its effective interval, with limits 0 and 1, $$U\sim\text{Unif}(0,1),\quad X = Q(U) = F^{-1}(U)\ \Longrightarrow\ P(X\le x) = F(x).$$ Useful quantiles (for $0\lt u\lt1$, natural log): $F=x^2$ on $[0,1]$: $Q(u)=\sqrt u$. Exponential: $Q(u) = -\ln(1-u)/\lambda$. Logistic $F = 1/(1+e^{-x})$: $Q(u) = \ln\frac{u}{1-u}$.`],
      ['viz', 'invcdf', 'Drag u, or press Draw: each uniform height becomes a sample. Draw 1000 and the histogram matches the density.', { fn: 'exp', u: 0.6, fns: ['sq', 'exp', 'logi'] }],
      ['ex', 'An exponential draw', R`Rate $\lambda = 2$. The generator returns $u = 0.75$. Find the sample.`, [
        R`Solve $1 - e^{-2x} = 0.75$: $e^{-2x} = 0.25$.`,
        R`$x = -\ln(0.25)/2 = \ln 4/2 \approx 0.693$.`,
        R`Check: $F(0.693) = 1 - e^{-1.386} = 1 - 0.25 = 0.75$ ✓.`]],
      ['trap', R`Inverting the density instead of the CDF. Solving $f(x) = u$ gives a value with the wrong distribution (and often no solution). Always invert cumulative probability.`],
      ['ck', { k: 'num', q: R`$F(x) = x^2$ on $[0,1]$. Find the sample for $u = 0.49$.`, a: 0.7,
        hint: R`$Q(u) = \sqrt u$.`,
        sol: R`$\sqrt{0.49} = 0.7$.`,
        miss: [[0.2401, R`$0.49^2$ applies $F$, not its inverse.`]] }],
      ['ck', { k: 'num', q: R`Logistic law. Find $Q(0.9)$ to 3 decimal places.`, a: Math.log(9),
        hint: R`$\ln(u/(1-u))$.`,
        sol: R`$\ln(0.9/0.1) = \ln 9\approx 2.197$.`,
        miss: [[-Math.log(9), R`Sign slip: $u = 0.9$ is above one half, so the quantile is positive.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'The generalized quantile', goal: 'Sample from any law, including tables and CDFs with jumps or flat stretches.', b: [
      ['p', R`If $F$ jumps (atoms) or stays flat (gaps in the support), $F^{-1}$ does not exist as an ordinary inverse. The fix is to take the <b>first</b> $x$ where $F$ reaches $u$. For a finite table, walk down the values in order, adding probabilities, and return the first value whose running total reaches $u$.`],
      ['an', R`A row of buckets of different widths laid along a shelf from 0 to 1. Drop a ball at a uniform position on the shelf; whichever bucket it lands in is the sampled value. Wider buckets catch more balls.`],
      ['rule', 'First crossing', R`$$Q(u) = \inf\{x\in\mathbb R : F(x)\ge u\},\qquad 0\lt u\lt 1.$$ Then $Q(U)$ has CDF $F$ for every law. Independent uniforms give independent draws.`],
      ['viz', 'invcdf', 'A table with values 1, 2, 4 and probabilities 0.2, 0.5, 0.3. The CDF is a staircase. Move u across 0.2 and 0.7 and watch Q(u) jump. Try the flat-stretch law too.', { fn: 'tab', u: 0.5, fns: ['tab', 'gap'] }],
      ['ex', 'Sampling a table', R`$P(X=1)=0.2$, $P(X=2)=0.5$, $P(X=4)=0.3$.`, [
        R`Running totals: 0.2 at 1, 0.7 at 2, 1.0 at 4.`,
        R`$u = 0.15$: the first total reaching 0.15 is 0.2, so $X=1$.`,
        R`$u = 0.65$: the first total reaching 0.65 is 0.7, so $X=2$. $u=0.71$ gives $X=4$.`,
        R`Each value is returned for an interval of $u$ of length equal to its probability ✓.`]],
      ['p', R`This is exactly how a language model samples its next token: it turns the softmax probabilities into running totals and draws $u$. Libraries speed it up with binary search on the totals or with the <b>alias method</b>, which makes each draw constant time.`],
      ['trap', R`Using "$\gt u$" instead of "$\ge u$". With $u=0.7$ exactly, $F(2)=0.7$ already reaches $u$, so $Q(0.7) = 2$. A strict test returns 4, which is the wrong convention (though it matters only on a set of probability 0).`],
      ['ck', { k: 'num', q: R`Same table. Find $Q(0.7)$.`, a: 2,
        hint: R`First value whose running total is at least 0.7.`,
        sol: R`The total at 2 is exactly 0.7, which reaches $u$. $Q(0.7) = 2$.`,
        miss: [[4, R`A strict inequality skipped 2. The rule is $F(x)\ge u$.`]] }],
      ['ck', { k: 'num', q: R`$F(x) = 0.5x$ on $[0,1)$, $0.5$ on $[1,2)$, $0.5 + 0.5(x-2)$ on $[2,3)$. Find $Q(0.5)$.`, a: 1,
        hint: R`$F$ first reaches 0.5 where?`,
        sol: R`$F(1) = 0.5$ and $F(x)\lt0.5$ for $x\lt1$, so $Q(0.5) = 1$, the left end of the flat stretch.`,
        miss: [[2, R`2 is the right end of the flat stretch. The infimum takes the first crossing.`], [1.5, R`Every $x\in[1,2]$ has $F(x)\ge 0.5$; the generalized inverse picks the smallest.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Why inverse sampling works, and where it breaks', goal: 'Prove that Q(U) has CDF F and handle the numerical edge cases.', b: [
      ['p', R`The whole method rests on one equivalence: $Q(u)\le x$ exactly when $u\le F(x)$. Apply it to $U$ and take probabilities. In code, the edges $u\to0$ and $u\to1$ send unbounded quantiles to $\pm\infty$, and floating point loses precision near 1.`],
      ['an', R`A ruler and its conversion chart. Reading the chart forwards (value to percentile) and backwards (percentile to value) must agree; the proof just checks that the two readings never disagree about "below".`],
      ['rule', 'The key equivalence', R`For the generalized quantile and $0\lt u\lt 1$: $$Q(u)\le x\iff u\le F(x).$$ Hence $P(Q(U)\le x) = P(U\le F(x)) = F(x)$. ($\Leftarrow$: $x$ is in the set whose infimum is $Q(u)$. $\Rightarrow$: right-continuity gives $F(Q(u))\ge u$, and $F$ is nondecreasing.)`],
      ['ex', 'Tails in floating point', R`Sample an exponential with $\lambda=1$ for a tail study.`, [
        R`$Q(u) = -\ln(1-u)$. For $u$ within $10^{-17}$ of 1, $1-u$ rounds to 0 and the result is $+\infty$.`,
        R`Since $1-U$ is also uniform, use $X = -\ln U$ instead: tiny $U$ values are represented accurately.`,
        R`Guard against $u = 0$ exactly (some generators return it): draw again or use $(k+\frac12)/2^{53}$ style generators.`,
        R`For logistic or normal quantiles use library functions like <code>log1p</code> and accurate inverse-normal routines rather than naive formulas ✓.`]],
      ['trap', R`Applying ordinary $F^{-1}$ to a CDF with a flat stretch. The equation $F(x)=0.5$ then has a whole interval of solutions, and a root-finder may return any of them, giving values the law never produces with positive density.`],
      ['ck', { k: 'choice', q: R`$U\sim\text{Unif}(0,1)$ and $F$ is the exponential(1) CDF. Which is <b>also</b> a valid exponential(1) sampler?`, o: [
        [R`$-\ln U$`, true, R`Right: $1-U$ has the same law as $U$, so $-\ln U$ has the same law as $-\ln(1-U)$.`],
        [R`$\ln U$`, false, R`$\ln U\lt 0$ always; exponential draws are positive.`],
        [R`$-\ln(U)/U$`, false, R`This is not a quantile transform of a uniform and has the wrong law.`]],
        hint: R`What is the law of $1-U$?`,
        sol: R`$1-U\sim U$, so $-\ln U \overset{d}{=} -\ln(1-U) = Q(U)$.` }]
    ]}
  ],
  practice: [
    [1, R`Three fair coins; $X$ = number of heads. Find $P(X\ge2)$.`, R`Count outcomes with 2 or 3 heads.`, R`$3/8 + 1/8 = 1/2$.`],
    [1, R`$f(x) = 1/4$ on $[0,4]$. Find $P(1\lt X\lt 2.5)$.`, R`Width times height.`, R`$1.5\times\frac14 = 0.375$.`],
    [2, R`$f(x) = c\,e^{-2x}$ for $x\ge0$. Find $c$ and $P(X\gt1)$.`, R`Normalize, then integrate the tail.`, R`$\int_0^\infty e^{-2x}dx = \frac12$, so $c=2$. $P(X\gt1) = e^{-2}\approx 0.135$.`],
    [2, R`$f(x) = c(1-x^2)$ on $[-1,1]$. Find $c$ and $P(X\gt 0.5)$.`, R`$\int_{-1}^1(1-x^2)dx = 4/3$.`, R`$c = 3/4$. $P(X\gt0.5) = \frac34\big[x - x^3/3\big]_{0.5}^1 = \frac34\big(\frac23 - \frac{11}{24}\big) = \frac34\cdot\frac{5}{24} = \frac{5}{32}\approx 0.156$.`],
    [2, R`For the power tail $f(x) = 2/(1+x)^3$ ($x\ge0$), find the median $m$ (where $F(m) = \frac12$).`, R`Use $P(X\gt m) = 1/(1+m)^2$.`, R`$1/(1+m)^2 = 1/2\Rightarrow 1+m = \sqrt2$, so $m = \sqrt2 - 1\approx 0.414$.`],
    [3, R`$F(x) = 0$ for $x\lt0$, $0.2 + 0.4x$ for $0\le x\lt1$, $1$ for $x\ge1$. Find all atoms, the density part, and $P(0\lt X\lt1)$.`, R`Jumps are atoms; the slope is the density.`, R`Jump at 0: $0.2$. Jump at 1: $1 - 0.6 = 0.4$. Density $0.4$ on $(0,1)$. $P(0\lt X\lt1) = F(1^-) - F(0) = 0.6 - 0.2 = 0.4$. Total: $0.2 + 0.4 + 0.4 = 1$ ✓.`],
    [3, R`An exponential lifetime has rate $\lambda$. Find $t$ with $P(X\gt t) = 0.01$.`, R`Solve $e^{-\lambda t} = 0.01$.`, R`$t = \ln(100)/\lambda\approx 4.605/\lambda$.`],
    [3, R`$f(x) = 3x^2$ on $[0,1]$. Give an inverse-CDF sampler and the sample for $u = 0.125$.`, R`$F(x) = x^3$.`, R`$Q(u) = u^{1/3}$; $Q(0.125) = 0.5$.`],
    [4, R`Pareto law: $f(x) = \alpha x^{-\alpha-1}$ for $x\ge1$, $\alpha\gt0$. Derive $F$, an inverse sampler, and check that $\alpha=2$ gives the density $2/x^3$.`, R`Integrate from 1 to $x$.`, R`$F(x) = 1 - x^{-\alpha}$, $Q(u) = (1-u)^{-1/\alpha}$ (or $U^{-1/\alpha}$). With $\alpha = 2$: $f = 2x^{-3}$ ✓. Pareto tails model incomes, file sizes and token frequencies.`],
    [4, R`Prove: $Q(u)\le x \iff u\le F(x)$, where $Q(u)=\inf\{t: F(t)\ge u\}$.`, R`For $\Rightarrow$, show $F(Q(u))\ge u$ using right-continuity.`, R`($\Leftarrow$) If $F(x)\ge u$, then $x$ is in the set, so its infimum $Q(u)\le x$. ($\Rightarrow$) Take $t_n\downarrow Q(u)$ with $F(t_n)\ge u$; right-continuity gives $F(Q(u))\ge u$. If $Q(u)\le x$, monotonicity gives $F(x)\ge F(Q(u))\ge u$.`],
    [4, R`Cauchy law: $f(x) = \frac{1}{\pi(1+x^2)}$. Show it is a density, find $P(|X|\gt1)$, and give an inverse-CDF sampler.`, R`$\int\frac{dx}{1+x^2} = \arctan x$.`, R`$\int_{-\infty}^\infty = \frac1\pi(\frac\pi2 + \frac\pi2) = 1$ ✓. $F(x) = \frac12 + \frac{\arctan x}{\pi}$; $P(|X|\gt1) = 2(1 - F(1)) = 2(\frac12 - \frac14) = \frac12$. Sampler: $Q(u) = \tan(\pi(u - \frac12))$. Half the mass lies beyond $\pm1$: this tail is so heavy that the mean does not exist (chapter 5).`]
  ]
});
}
