{
COURSE.push({
  id: 'c4', num: '4', title: 'Transforming random variables', blurb: 'Fanout 10.3. Push a law through a function: discrete maps, events, the CDF method, monotone and many-to-one maps, the Jacobian factor, atoms from flat pieces, and normalizing flows.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Relabelling a discrete variable', goal: 'Find the mass function of Y = g(X) when g is one-to-one.', b: [
      ['p', R`A new variable $Y = g(X)$ is computed from an old one. If $g$ never sends two different inputs to the same output (it is <b>one-to-one</b>, or <b>injective</b>), each output value has exactly one source value, and it simply inherits that source's probability.`],
      ['an', R`Renaming the prizes in a raffle. If "ticket 3" becomes "the blue prize", the chance of winning the blue prize is the chance ticket 3 was drawn. Nothing is created or lost, only relabelled.`],
      ['rule', 'One-to-one discrete map', R`$Y = g(X)$ with $g$ injective on the support $S_X$. Then $S_Y = g(S_X)$ and $$p_Y(y) = p_X\big(g^{-1}(y)\big),\quad y\in S_Y;\qquad p_Y(y) = 0 \text{ otherwise}.$$ There is no derivative factor for discrete laws.`],
      ['ex', 'Doubling and shifting', R`$X$ is uniform on $\{1,2,3\}$. Find the law of $Y = 2X+1$.`, [
        R`Images: $1\mapsto3$, $2\mapsto5$, $3\mapsto7$, all different.`,
        R`$p_Y(3) = p_Y(5) = p_Y(7) = 1/3$.`,
        R`$p_Y(4) = 0$: 4 is not an image.`,
        R`Check: masses add to 1 ✓.`]],
      ['trap', R`Multiplying by a "stretch factor" like $1/2$ because $Y$ is spread twice as wide. That correction belongs to <b>densities</b>. Point masses move as they are.`],
      ['ck', { k: 'num', q: R`$p_X(0) = 0.2$, $p_X(1) = 0.5$, $p_X(2) = 0.3$ and $Y = 10 - 3X$. Find $P(Y = 7)$.`, a: 0.5,
        hint: R`Which $x$ gives $10-3x = 7$?`,
        sol: R`$x = 1$, so $P(Y=7) = p_X(1) = 0.5$.`,
        miss: [[0.5 / 3, R`No $1/|a|$ factor for discrete laws: the mass moves unchanged.`], [0.3, R`$0.3 = p_X(2)$, which maps to $Y=4$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Transforming an event', goal: 'Compute P(g(X) in B) by solving for the input values.', b: [
      ['p', R`To find $P(Y\in B)$, translate the question back to $X$: which inputs land in $B$? Solve the inequality, keep only values $X$ can actually take, and add their probabilities.`],
      ['an', R`A thermostat in Fahrenheit and a weather report in Celsius. "Is it above 68°F?" is the same question as "is it above 20°C?". Translate the threshold, then look it up in the source you have.`],
      ['rule', 'Transform an event', R`$$P(Y\in B) = P(g(X)\in B) = P\big(X\in\{x : g(x)\in B\}\big).$$ For discrete laws keep track of strict ($\lt$) versus inclusive ($\le$) endpoints.`],
      ['ex', 'A die and a threshold', R`$X$ is a fair die. Find $P(2X+1\le 6)$.`, [
        R`Solve: $2x + 1\le 6\iff x\le 2.5$.`,
        R`Supported values: $x\in\{1,2\}$.`,
        R`$P = 2/6 = 1/3$.`]],
      ['trap', R`Keeping the non-integer threshold: "$P(X\le2.5) = 2.5/6$". A die cannot show 2.5; only the integers 1 and 2 qualify.`],
      ['ck', { k: 'num', q: R`$X$ is a fair die. Find $P(X^2\gt 10)$.`, a: 0.5,
        hint: R`Which faces have square above 10?`,
        sol: R`$4^2=16$, $5^2=25$, $6^2=36$ qualify; $3^2 = 9$ does not. $P = 3/6 = 0.5$.`,
        miss: [[2 / 3, R`$9\gt10$ is false, so face 3 does not count.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Many inputs, one output', goal: 'Add the masses of every supported preimage when g is not one-to-one.', b: [
      ['p', R`When several inputs give the same output, the output collects all of their probability. Find every supported input that maps to $y$ and add their masses. An algebraic root that $X$ cannot take contributes nothing.`],
      ['an', R`Several streams flowing into one lake. The lake holds the water of every stream that reaches it.`],
      ['rule', 'Combine all supported preimages', R`$$p_Y(y) = \sum_{x\in S_X,\ g(x) = y} p_X(x).$$ The events $\{X = x\}$ are disjoint, so their masses add. A constant map gives one output with mass 1.`],
      ['ex', 'Squaring a symmetric variable', R`$X$ is uniform on $\{-2,-1,0,1,2\}$. Find the law of $Y = X^2$.`, [
        R`$Y=0$ from $x=0$: mass $1/5$.`,
        R`$Y=1$ from $x=\pm1$: mass $2/5$.`,
        R`$Y=4$ from $x=\pm2$: mass $2/5$.`,
        R`$Y$ is not uniform even though $X$ was: the preimages have different sizes ✓.`]],
      ['trap', R`Counting a root that is not in the support. If $X\in\{0,1,2,3\}$ and $Y=X^2$, then $Y=4$ comes only from $x=2$; $x=-2$ is a solution of $x^2 = 4$ but is not a possible value.`],
      ['ck', { k: 'num', q: R`$p_X(-1)=0.1$, $p_X(0)=0.3$, $p_X(1)=0.4$, $p_X(2)=0.2$. Find $P(X^2 = 1)$.`, a: 0.5,
        hint: R`Both $-1$ and $1$ map to 1.`,
        sol: R`$0.1 + 0.4 = 0.5$.`,
        miss: [[0.4, R`You kept only $x=1$. $x=-1$ also squares to 1.`]] }],
      ['ck', { k: 'num', q: R`Same $X$. Find $P(|X - 1| = 1)$.`, a: 0.5,
        hint: R`Solve $|x-1| = 1$: $x=0$ or $x=2$.`,
        sol: R`$p_X(0)+p_X(2) = 0.3+0.2 = 0.5$.`,
        miss: [[0.3, R`$x = 2$ also satisfies $|x-1|=1$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'The CDF method', goal: 'Find the CDF of Y = g(X) by solving the threshold event g(X) ≤ y.', b: [
      ['p', R`For a continuous $X$, the safest general route is through the CDF: $F_Y(y) = P(g(X)\le y)$. Work out the output range first, then for each $y$ solve $g(x)\le y$ as a set of $x$ and take its probability. This method always works, even when $g$ is not one-to-one or creates atoms.`],
      ['an', R`Pouring sand through a funnel shaped like $g$. To know how much sand ends up below height $y$, find which parts of the original pile fall there and weigh them.`],
      ['rule', 'CDF method', R`$$F_Y(y) = P(Y\le y) = P(g(X)\le y).$$ Steps: (1) find the range of $Y$; (2) write $F_Y = 0$ below it and $1$ above it; (3) inside it, solve $g(x)\le y$ and integrate $f_X$ over that set.`],
      ['viz', 'transform', 'X ~ U(0,1) and Y = X². Top: the map. Middle: the inputs with g(x) ≤ y, shaded. Bottom: the output density. Drag the threshold: both shaded areas are always equal.', { x: 'u01', g: 'sq', y: 0.25 }],
      ['ex', 'Square of a uniform', R`$X\sim U(0,1)$, $Y = X^2$. Find $F_Y$.`, [
        R`Range: $Y\in[0,1]$, so $F_Y(y)=0$ for $y\lt0$ and $1$ for $y\ge1$.`,
        R`For $0\le y\lt1$: $X^2\le y\iff X\le\sqrt y$ (as $X\ge0$).`,
        R`$F_Y(y) = P(X\le\sqrt y) = \sqrt y$.`,
        R`Check: $F_Y(1) = 1$ and $F_Y$ is increasing ✓.`]],
      ['trap', R`Skipping the range. Writing $F_Y(y) = \sqrt y$ for every $y$ breaks down for $y\gt1$ (gives values above 1) and $y\lt0$ (undefined). Always add the exterior branches.`],
      ['ck', { k: 'num', q: R`$X\sim U(0,1)$, $Y=X^2$. Find $P(Y\le0.25)$.`, a: 0.5,
        hint: R`$F_Y(y) = \sqrt y$.`,
        sol: R`$\sqrt{0.25} = 0.5$: half of the inputs, those below $0.5$, square to at most $0.25$.`,
        miss: [[0.25, R`$0.25$ would be right if $Y$ were uniform. Squaring pushes values toward 0.`], [0.0625, R`$0.25^2$ applies $g$ again instead of solving $x^2\le0.25$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Increasing and decreasing maps', goal: 'Write F_Y directly from F_X when g is strictly monotone.', b: [
      ['p', R`If $g$ is strictly increasing with inverse $h$, then $g(X)\le y$ is the same event as $X\le h(y)$. If $g$ is strictly decreasing, the inequality flips: $g(X)\le y$ means $X\ge h(y)$.`],
      ['an', R`A seesaw. Push one end down and the other goes up. A decreasing map is a seesaw between $X$ and $Y$: small $Y$ comes from large $X$.`],
      ['rule', 'Monotone thresholds', R`With $h = g^{-1}$ and $y$ in the output range: $$F_Y(y) = \begin{cases} F_X(h(y)), & g \text{ increasing},\\ 1 - F_X(h(y)), & g\text{ decreasing}.\end{cases}$$ The decreasing formula assumes no atom of $X$ at $h(y)$; otherwise keep the exact event $X\ge h(y)$.`],
      ['viz', 'transform', 'Decreasing map Y = 3 − 2X on a uniform input. Shaded inputs sit on the right: small outputs come from large inputs.', { x: 'u01', g: 'dec', y: 1.5, gs: ['lin', 'dec'] }],
      ['ex', 'A decreasing map makes a uniform', R`$X\sim\text{Exp}(1)$, so $F_X(x) = 1 - e^{-x}$. Find the law of $Y = e^{-X}$.`, [
        R`$g(x) = e^{-x}$ decreases from 1 to 0, so $Y\in(0,1)$; inverse $h(y) = -\ln y$.`,
        R`$F_Y(y) = 1 - F_X(-\ln y) = e^{-(-\ln y)} = y$ for $0\lt y\lt1$.`,
        R`$F_Y(y) = y$ is the CDF of $U(0,1)$: $Y$ is uniform ✓.`]],
      ['trap', R`Using $F_X(h(y))$ for a decreasing map. That computes $P(X\le h(y))$, the probability of the <b>large</b> outputs, i.e. $P(Y\ge y)$.`],
      ['ck', { k: 'num', q: R`$X\sim U(0,1)$, $Y = 3-2X$. Find $F_Y(1.5) = P(Y\le1.5)$.`, a: 0.25,
        hint: R`$3-2X\le1.5\iff X\ge0.75$.`,
        sol: R`$P(X\ge0.75) = 0.25$.`,
        miss: [[0.75, R`$0.75 = P(X\le0.75)$: the inequality flips for a decreasing map.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'The Jacobian factor for densities', goal: 'Compute the density of Y = g(X) for a smooth monotone g.', b: [
      ['p', R`Differentiating the monotone CDF formulas gives the density directly. Probability in a thin slice is conserved, but the slice's width changes: if $g$ stretches widths by a factor $|g'|$, the density must shrink by the same factor. In terms of the inverse $h$, that factor is $|h'(y)|$.`],
      ['an', R`Pulling dough. A strip of dough holds a fixed amount of flour. Stretch it to twice the length and it gets half as thick. Density is thickness: amount per unit length.`],
      ['rule', 'Inverse-derivative (change of variables) formula', R`$X$ has density $f_X$ on $(a,b)$; $g$ is continuously differentiable and strictly monotone there with $g'\ne0$; $h = g^{-1}$. Then $$f_Y(y) = f_X(h(y))\,|h'(y)|\quad\text{for } y\in g((a,b)),\qquad f_Y(y) = 0 \text{ outside}.$$ Equivalently $f_Y(y) = f_X(x)/|g'(x)|$ at $x = h(y)$.`],
      ['viz', 'transform', 'Y = −ln X for X ~ U(0,1). The output density is e^(−y): uniform inputs become exponential waiting times. Watch the side panel compute f_X/|g′|.', { x: 'u01', g: 'nlog', y: 1 }],
      ['ex', 'Uniform to exponential', R`$X\sim U(0,1)$, $Y = -\ln X$. Find $f_Y$.`, [
        R`Range: $X\in(0,1)$ gives $Y\in(0,\infty)$. Inverse: $h(y) = e^{-y}$.`,
        R`$|h'(y)| = e^{-y}$ and $f_X(h(y)) = 1$.`,
        R`$f_Y(y) = e^{-y}$ for $y\gt0$: the exponential law with rate 1.`,
        R`Check: $\int_0^\infty e^{-y}dy = 1$ ✓.`]],
      ['trap', R`Substituting without the factor: $f_Y(y) = f_X(h(y))$. For $Y=-\ln X$ that would give $f_Y = 1$ on $(0,\infty)$, which has infinite area. The Jacobian factor is what keeps the total at 1.`],
      ['ck', { k: 'num', q: R`$X\sim\text{Exp}(1)$ and $Y = \sqrt X$. Find $f_Y(1)$ to 3 decimal places.`, a: 2 * Math.exp(-1),
        hint: R`$h(y) = y^2$, $h'(y) = 2y$, $f_X(x) = e^{-x}$.`,
        sol: R`$f_Y(y) = e^{-y^2}\cdot 2y$; $f_Y(1) = 2e^{-1}\approx 0.736$.`,
        miss: [[Math.exp(-1), R`$e^{-1}$ forgot the factor $|h'(1)| = 2$.`], [0.5 * Math.exp(-1), R`$1/(2y)$ is the factor for the opposite direction; use $|h'(y)| = 2y$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Affine changes of unit', goal: 'Transform a density and its region under Y = aX + b.', b: [
      ['p', R`The most common transformation is an <b>affine</b> one: change of units, shift of origin, standardization. Both the density formula and the region move. The factor $1/|a|$ compensates for widths being scaled by $|a|$.`],
      ['an', R`Converting a temperature histogram from Celsius to Fahrenheit. Every bar moves to its new position ($\times1.8 + 32$) and becomes $1.8$ times wider; to keep the same area its height drops by $1.8$.`],
      ['rule', 'Affine conversion', R`$Y = aX+b$ with $a\ne0$: $$f_Y(y) = \frac{1}{|a|}\,f_X\!\Big(\frac{y-b}{a}\Big).$$ The support maps to its image (endpoints reorder if $a\lt0$). If $a=0$, $Y$ is a point mass at $b$.`],
      ['ex', 'Uniform stretched', R`$X\sim U(0,1)$ and $Y = 2X+1$.`, [
        R`Support: $[0,1]\mapsto[1,3]$.`,
        R`$f_Y(y) = \frac12 f_X\big(\frac{y-1}{2}\big) = \frac12$ on $[1,3]$.`,
        R`So $Y\sim U(1,3)$. Area: $2\times\frac12 = 1$ ✓.`]],
      ['trap', R`Moving the formula but not the region: writing $f_Y = \frac12$ on $[0,1]$ instead of $[1,3]$. The density lives where $Y$ can actually be.`],
      ['ck', { k: 'num', q: R`$X$ has density $2x$ on $[0,1]$. $Y = 3-2X$. Find $f_Y(2)$.`, a: 0.5,
        hint: R`$x = (3-y)/2$; $|a| = 2$.`,
        sol: R`$x = 0.5$, $f_X(0.5) = 1$, so $f_Y(2) = \frac12\cdot1 = 0.5$.`,
        miss: [[1, R`$f_X(0.5) = 1$ needs the factor $1/|a| = 1/2$.`], [2, R`Multiplying by $|a|$ goes the wrong way: widths grow, so density shrinks.`]] }],
      ['ck', { k: 'choice', q: R`Same $X$ and $Y = 3-2X$. What is the support of $Y$?`, o: [
        [R`$[1,3]$`, true, R`Right: $x=0\mapsto3$ and $x=1\mapsto1$; the order flips.`],
        [R`$[3,5]$`, false, R`That uses $+2X$. The map subtracts.`],
        [R`$[0,1]$`, false, R`That is the support of $X$, not of $Y$.`]],
        hint: R`Map both endpoints.`,
        sol: R`$g(0) = 3$, $g(1) = 1$, so $Y\in[1,3]$, with density $f_Y(y) = \frac{3-y}{2}$ there.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Squares and absolute values', goal: 'Handle the two-sided events X² ≤ y and |X| ≤ y on a source that may be lopsided.', b: [
      ['p', R`$X^2\le y$ and $|X|\le y$ are two-sided: they hold on a symmetric interval around 0. Intersect that interval with where $X$ actually lives. On a lopsided support, one side runs out before the other; from then on only one branch keeps adding probability.`],
      ['an', R`A spotlight centred at 0 that widens as $y$ grows. If the stage extends further on the right than on the left, the left edge of the light hits the wall first; after that only the right side brings new area.`],
      ['rule', 'Square and absolute-value events', R`For $y\ge0$: $$P(X^2\le y) = P(-\sqrt y\le X\le\sqrt y),\qquad P(|X|\le y) = P(-y\le X\le y).$$ For $y\lt0$ both are 0.`],
      ['viz', 'transform', 'X ~ U(−1, 2), Y = X². For y below 1 both sides add area; above 1 the left side has hit −1, so only the right side grows. See the output density drop at y = 1.', { x: 'u12', g: 'sq', y: 2.25 }],
      ['ex', 'A lopsided uniform', R`$X\sim U(-1,2)$, density $1/3$. Find $F_Y$ for $Y = X^2$.`, [
        R`Range: $Y\in[0,4]$.`,
        R`$0\le y\lt1$: $[-\sqrt y,\sqrt y]$ lies inside $[-1,2]$, so $F_Y(y) = 2\sqrt y/3$.`,
        R`$1\le y\lt4$: the left end is cut at $-1$, so $F_Y(y) = P(-1\le X\le\sqrt y) = (\sqrt y+1)/3$.`,
        R`Check: both formulas give $2/3$ at $y=1$, and $F_Y(4) = 1$ ✓.`]],
      ['trap', R`Using $2\sqrt y/3$ for all $y$. At $y=4$ it gives $4/3\gt1$: the formula counted the left branch beyond the support.`],
      ['ck', { k: 'num', q: R`$X\sim U(-1,2)$, $Y = X^2$. Find $P(Y\le 2.25)$.`, a: 2.5 / 3,
        hint: R`$y\ge 1$: use $(\sqrt y + 1)/3$.`,
        sol: R`$(1.5 + 1)/3 = 2.5/3\approx 0.833$.`,
        miss: [[1, R`$2\sqrt{2.25}/3 = 1$ counted the interval $[-1.5,-1)$, which $X$ cannot reach.`]] }],
      ['ck', { k: 'num', q: R`$X\sim N(0,1)$ and $\Phi(1) = 0.8413$. Find $P(|X|\le1)$.`, a: 0.6826,
        hint: R`$P(-1\le X\le1) = \Phi(1) - \Phi(-1)$, and $\Phi(-1) = 1-\Phi(1)$.`,
        sol: R`$2\Phi(1) - 1 = 0.6826$.`,
        miss: [[0.8413, R`$0.8413 = P(X\le1)$, one-sided.`], [0.3413, R`$0.3413$ is only $P(0\le X\le1)$. Add the negative side.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Summing over inverse branches', goal: 'Find the density of Y = g(X) for a non-monotone g by adding one term per preimage.', b: [
      ['p', R`Split the input line into pieces where $g$ is smooth and monotone. On each piece the Jacobian formula applies. At a given $y$, each supported preimage contributes its own term; add them. Points where $g'=0$ (critical values) need a separate CDF check.`],
      ['an', R`Light from several lamps reaching one spot on the wall. Each lamp contributes brightness depending on how spread its beam is at that spot. The total brightness is the sum.`],
      ['rule', 'Regular inverse branches', R`$$f_Y(y) = \sum_{\substack{g(x_i) = y\\ x_i\ \text{supported}}}\frac{f_X(x_i)}{|g'(x_i)|},$$ summing over regular preimages ($g'(x_i)\ne0$). Constant pieces of $g$ may create atoms; critical values need a CDF or limit check.`],
      ['viz', 'transform', 'X ~ N(0,1), Y = X². Two preimages, ±√y, each contribute φ(√y)/(2√y). The result is the chi-square density with 1 degree of freedom.', { x: 'n01', g: 'sq', y: 1, gs: ['sq', 'abs', 'ex'] }],
      ['ex', 'Square of a standard normal', R`$X\sim N(0,1)$ with density $\varphi(x) = e^{-x^2/2}/\sqrt{2\pi}$. Find $f_Y$ for $Y=X^2$.`, [
        R`For $y\gt0$: preimages $x = \pm\sqrt y$, with $|g'(x)| = 2\sqrt y$.`,
        R`$f_Y(y) = \frac{\varphi(\sqrt y)}{2\sqrt y} + \frac{\varphi(-\sqrt y)}{2\sqrt y} = \frac{\varphi(\sqrt y)}{\sqrt y}$.`,
        R`$f_Y(y) = \frac{1}{\sqrt{2\pi y}}e^{-y/2}$ for $y\gt0$: the $\chi^2_1$ density (chapter 7).`,
        R`It blows up at $y=0$, but the area stays finite, since $\int_0^1 y^{-1/2}dy = 2$ ✓.`]],
      ['trap', R`Adding a term for an unsupported root. For $X\sim U(-1,2)$ and $y = 2.25$, the root $-1.5$ is outside the support and contributes 0.`],
      ['ck', { k: 'num', q: R`$X\sim U(-1,1)$ (density $\frac12$), $Y = X^2$. Find $f_Y(0.25)$.`, a: 1,
        hint: R`Roots $\pm0.5$, each with $|g'| = 1$.`,
        sol: R`$\frac{0.5}{1} + \frac{0.5}{1} = 1$. (In general $f_Y(y) = \frac{1}{2\sqrt y}$ on $(0,1)$.)`,
        miss: [[0.5, R`You used one branch. Both $+0.5$ and $-0.5$ map to $0.25$.`]] }],
      ['ck', { k: 'num', q: R`$X\sim U(-1,2)$ (density $\frac13$), $Y=X^2$. Find $f_Y(2.25)$.`, a: 1 / 9,
        hint: R`Only $x = 1.5$ is supported; $|g'(1.5)| = 3$.`,
        sol: R`$\frac{1/3}{3} = \frac19\approx0.111$.`,
        miss: [[2 / 9, R`$x=-1.5$ is outside $[-1,2]$ and adds nothing.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Flat pieces create atoms', goal: 'Detect and size the point masses created by clipping, ReLU and censoring.', b: [
      ['p', R`If $g$ is constant on an interval that has positive probability, every input in that interval lands on the same output. That output receives a positive mass: an <b>atom</b>. The output law is then mixed, and differentiating its CDF misses the atom.`],
      ['an', R`A shop that rounds every price under one euro up to exactly one euro. A whole range of prices collapses onto a single value, which suddenly becomes very common.`],
      ['rule', 'Atoms from flat pieces', R`If $g(x) = c$ for all $x\in I$ with $P(X\in I)\gt0$, then $P(Y = c)\ge P(X\in I)$. The CDF of $Y$ jumps by that amount at $c$. Examples: $\text{ReLU}(x)=\max(x,0)$, clipping $\min(\max(x,a),b)$, censoring $\min(X, T)$.`],
      ['viz', 'transform', 'Y = max(X, 0) with X ~ N(0,1): every negative input is sent to 0. The red spike is an atom of mass 1/2. Try Clip too.', { x: 'n01', g: 'relu', y: 0.5, gs: ['relu', 'clip'] }],
      ['ex', 'ReLU of a normal', R`$X\sim N(0,1)$, $Y = \max(X,0)$.`, [
        R`For $y\lt0$: $F_Y(y) = 0$.`,
        R`$F_Y(0) = P(X\le0) = \frac12$: a jump of $\frac12$ at 0.`,
        R`For $y\gt0$: $F_Y(y) = \Phi(y)$, with density $\varphi(y)$.`,
        R`Check total: atom $\frac12$ plus $\int_0^\infty\varphi = \frac12$ gives 1 ✓.`]],
      ['trap', R`Reporting $f_Y(y) = \varphi(y)$ for $y\gt0$ as "the density of $Y$". It integrates to only $\frac12$. The missing half is the atom at 0, which no density can represent.`],
      ['ck', { k: 'num', q: R`$X\sim U(-1,2)$ and $Y = \max(X,0)$. Find $P(Y=0)$.`, a: 1 / 3,
        hint: R`Which inputs map to 0?`,
        sol: R`All of $[-1,0]$, with probability $1/3$.`,
        miss: [[0, R`For a continuous $X$, $P(X=0) = 0$; but $Y=0$ collects all negative inputs.`]] }],
      ['ck', { k: 'num', q: R`$X\sim N(0,1)$ clipped to $[-1,1]$: $Y = \min(\max(X,-1),1)$. With $\Phi(1) = 0.8413$, find $P(Y=1)$.`, a: 0.1587,
        hint: R`$Y=1$ exactly when $X\ge1$.`,
        sol: R`$P(X\ge1) = 1-0.8413 = 0.1587$.`,
        miss: [[0.3174, R`$0.3174$ counts both clipped ends; only $X\ge1$ gives $Y=1$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'The probability integral transform', goal: 'Show that F(X) is uniform for any continuous X, and use it.', b: [
      ['p', R`Feed a continuous random variable into its own CDF and the result is uniform on $(0,1)$, whatever the original shape. This is the reverse of inverse-CDF sampling. It underlies p-values, calibration checks and copulas.`],
      ["an", R`Converting exam scores into percentiles. However the raw scores are spread, exactly 10% of students fall in each 10-point band of percentiles.`],
      ['rule', 'Probability integral transform', R`If $F_X$ is continuous, then $U = F_X(X)\sim U(0,1)$: $P(F_X(X)\le u) = u$ for $0\le u\le1$. This fails for discrete $X$: $F_X(X)$ then takes only a few values.`],
      ['viz', 'transform', 'Y = Φ(X) for X ~ N(0,1). The map squeezes the dense middle and stretches the sparse tails just enough to make the output density flat.', { x: 'n01', g: 'pit', y: 0.5, xs: ['n01', 'e1', 'u11'] }],
      ['ex', 'Exponential through its CDF', R`$X\sim\text{Exp}(2)$, $F(x) = 1-e^{-2x}$. Find $P(F(X)\le0.3)$.`, [
        R`$F(X)\le0.3\iff X\le F^{-1}(0.3) = -\ln(0.7)/2$.`,
        R`$P(X\le F^{-1}(0.3)) = F(F^{-1}(0.3)) = 0.3$.`,
        R`So $P(F(X)\le u) = u$: uniform, as claimed ✓.`]],
      ['p', R`In statistics, a test statistic with continuous null CDF gives a p-value that is uniform under the null hypothesis. In machine learning, a well-calibrated probabilistic regressor has uniform PIT values $F_{\text{pred}}(y_{\text{true}})$; a U-shaped PIT histogram signals over-confidence.`],
      ['trap', R`Applying it to a discrete variable. For a fair die, $F(X)$ takes only the values $\frac16,\dots,1$, so it is not uniform on $(0,1)$.`],
      ['ck', { k: 'choice', q: R`A forecaster's PIT values (true outcomes passed through the predicted CDFs) pile up near 0 and 1. What does this suggest?`, o: [
        [R`The predicted distributions are too narrow (over-confident)`, true, R`Right: outcomes keep landing in the tails of the forecasts, so the forecasts are too tight.`],
        [R`The predictions are perfectly calibrated`, false, R`Calibration gives a flat PIT histogram.`],
        [R`The predicted distributions are too wide`, false, R`Too-wide forecasts push PIT values toward the middle, giving a hump.`]],
        hint: R`Where does the truth land relative to each forecast?`,
        sol: R`Values near 0 or 1 mean the truth sits in a forecast tail, which should happen rarely. Too often means the forecasts are too narrow.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Several variables: the Jacobian determinant', goal: 'Transform a joint density in two dimensions with the absolute Jacobian determinant.', b: [
      ['p', R`For a vector $\mathbf X$ and an invertible smooth map $\mathbf Y = g(\mathbf X)$, small regions are stretched in area (or volume) by $|\det J_g|$. Density divides by that factor. The one-dimensional $|g'|$ is the special case of a $1\times1$ Jacobian.`],
      ['an', R`A rubber sheet with ink dots. Stretch it: each patch keeps its dots but covers more area, so the dot density drops by exactly the area stretch factor of that patch.`],
      ['rule', 'Multivariate change of variables', R`If $g$ is a smooth bijection with inverse $h$, $$f_{\mathbf Y}(\mathbf y) = f_{\mathbf X}(h(\mathbf y))\,\big|\det J_h(\mathbf y)\big| = \frac{f_{\mathbf X}(\mathbf x)}{|\det J_g(\mathbf x)|}\Big|_{\mathbf x = h(\mathbf y)}.$$ Linear case $\mathbf Y = A\mathbf X + \mathbf b$: $f_{\mathbf Y}(\mathbf y) = f_{\mathbf X}(A^{-1}(\mathbf y-\mathbf b))/|\det A|$. Normalization ($\int f = 1$) is a check, not a substitute for this computation.`],
      ['ex', 'A uniform square, sheared', R`$(X_1,X_2)$ uniform on $[0,1]^2$. $Y_1 = 2X_1$, $Y_2 = X_1 + X_2$.`, [
        R`$A = \begin{bmatrix} 2 & 0 \\ 1 & 1\end{bmatrix}$, $\det A = 2$.`,
        R`The square maps to a parallelogram with vertices $(0,0),(2,1),(2,2),(0,1)$, area 2.`,
        R`$f_{\mathbf Y} = 1/2$ on that parallelogram, 0 elsewhere.`,
        R`Check: area $2\times\frac12 = 1$ ✓.`]],
      ['trap', R`Forgetting the absolute value. A reflection has $\det A = -1$, but densities cannot be negative; use $|\det A| = 1$.`],
      ['ck', { k: 'num', q: R`$\mathbf X$ uniform on $[0,1]^2$ and $\mathbf Y = \begin{bmatrix} 3 & 1 \\ 0 & 2\end{bmatrix}\mathbf X$. What is the density of $\mathbf Y$ on its support?`, a: 1 / 6,
        hint: R`Divide by $|\det A|$.`,
        sol: R`$\det A = 6$, so $f_{\mathbf Y} = 1/6$ on the image parallelogram (area 6).`,
        miss: [[6, R`Area grows by 6, so density shrinks by 6.`], [1 / 5, R`$\det A = 3\cdot2 - 1\cdot0 = 6$, not $3+2$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Normalizing flows and log-densities', goal: 'Compute the log-density of a composed invertible map, as normalizing flows do.', b: [
      ['p', R`A <b>normalizing flow</b> builds a complicated density by pushing a simple one (usually standard normal) through a chain of invertible layers. The log-density of the output is the base log-density at the pulled-back point minus the sum of log-Jacobian terms of all layers. Training maximizes this exact log-likelihood.`],
      ['an', R`A stack of lenses. Each lens bends and stretches the light by a known amount. To know how bright a spot on the final screen is, trace the ray back through each lens and multiply up the stretch factors (add them, in logs).`],
      ['rule', 'Log-density of a flow', R`$\mathbf x = g_K\circ\cdots\circ g_1(\mathbf z)$ with $\mathbf z\sim p_Z$. With $\mathbf z_0 = \mathbf z$, $\mathbf z_k = g_k(\mathbf z_{k-1})$: $$\log p_X(\mathbf x) = \log p_Z(\mathbf z) - \sum_{k=1}^K\log\big|\det J_{g_k}(\mathbf z_{k-1})\big|.$$ Layers are designed (triangular Jacobians, coupling layers) so these determinants are cheap.`],
      ['viz', 'transform', 'The simplest flow: Y = e^X with X ~ N(0,1) gives the log-normal law. Its density is φ(ln y)/y.', { x: 'n01', g: 'ex', y: 1 }],
      ['ex', 'Log-normal density', R`$X\sim N(0,1)$, $Y = e^X$. Find $f_Y(y)$ and $f_Y(1)$.`, [
        R`Inverse $h(y) = \ln y$, $h'(y) = 1/y$, for $y\gt0$.`,
        R`$f_Y(y) = \varphi(\ln y)/y$.`,
        R`$f_Y(1) = \varphi(0) = 1/\sqrt{2\pi}\approx0.399$.`,
        R`Log form: $\log f_Y(y) = \log\varphi(\ln y) - \ln y$, base log-density minus $\log|g'(x)| = x$ ✓.`]],
      ['trap', R`Adding the log-determinant instead of subtracting it in the density of $\mathbf x$. Expansion ($|\det J|\gt1$) spreads mass out and <b>lowers</b> density.`],
      ['ck', { k: 'num', q: R`$X\sim N(0,1)$ and $Y = 3X$. Find $\log f_Y(0)$ to 3 decimal places (natural log; $\log\varphi(0) = -0.9189$).`, a: -0.9189 - Math.log(3),
        hint: R`Subtract $\log 3$.`,
        sol: R`$-0.9189 - 1.0986 = -2.0175$.`,
        miss: [[-0.9189 + Math.log(3), R`Sign slip: stretching by 3 lowers the density, so subtract $\log 3$.`]] }]
    ]}
  ],
  practice: [
    [1, R`$X$ is a fair die and $Y = X \bmod 3$ (remainder on division by 3). Find the law of $Y$.`, R`Group the faces by remainder.`, R`$Y=0$: $\{3,6\}$; $Y=1$: $\{1,4\}$; $Y=2$: $\{2,5\}$. Each has probability $1/3$: uniform, because all preimages have size 2.`],
    [1, R`$X\sim U(0,10)$ and $Y = 5X-2$. Give the support and density of $Y$.`, R`Map the endpoints; divide by $|a|$.`, R`Support $[-2,48]$; density $\frac15\cdot\frac1{10} = \frac1{50}$. So $Y\sim U(-2,48)$.`],
    [2, R`$X\sim U(0,1)$ and $Y = X^3$. Find $F_Y$ and $f_Y$.`, R`Increasing map with $h(y) = y^{1/3}$.`, R`$F_Y(y) = y^{1/3}$ on $[0,1]$ (0 below, 1 above). $f_Y(y) = \frac13y^{-2/3}$ on $(0,1)$.`],
    [2, R`$X\sim\text{Exp}(\lambda)$ and $Y = cX$ with $c\gt0$. Show $Y\sim\text{Exp}(\lambda/c)$.`, R`Use the survival function.`, R`$P(Y\gt y) = P(X\gt y/c) = e^{-(\lambda/c)y}$. That is the exponential survival function with rate $\lambda/c$. Scaling a time by $c$ divides the rate by $c$.`],
    [2, R`$X$ has density $2x$ on $(0,1]$ and $Y = 1/X$. Find $f_Y$.`, R`Decreasing map, $h(y) = 1/y$, $|h'(y)| = 1/y^2$.`, R`Support $[1,\infty)$. $f_Y(y) = 2\cdot\frac1y\cdot\frac{1}{y^2} = \frac{2}{y^3}$: the Pareto-type density from chapter 3, which has a mean but infinite variance.`],
    [3, R`$X\sim U(-\pi/2,\pi/2)$ and $Y = \tan X$. Find $f_Y$.`, R`$h(y) = \arctan y$, $h'(y) = 1/(1+y^2)$.`, R`$f_Y(y) = \frac1\pi\cdot\frac{1}{1+y^2}$ for all real $y$: the Cauchy law. A uniformly random angle of a laser pointer at a wall gives Cauchy hit positions.`],
    [3, R`$X\sim N(0,1)$ and $Y = |X|$. Find $f_Y$ and $P(Y\le 1)$ (use $\Phi(1) = 0.8413$).`, R`Two branches $\pm y$, each with $|g'| = 1$.`, R`$f_Y(y) = 2\varphi(y)$ for $y\ge0$ (half-normal). $P(Y\le1) = 2\Phi(1)-1 = 0.6826$.`],
    [3, R`A machine's lifetime is $X\sim\text{Exp}(1)$, but the study stops at time 2, so we record $Y = \min(X,2)$. Describe the law of $Y$.`, R`Which inputs give $Y = 2$?`, R`Density $e^{-y}$ on $(0,2)$, plus an atom $P(Y=2) = P(X\ge2) = e^{-2}\approx0.135$. Check: $1 - e^{-2} + e^{-2} = 1$. This "right-censoring" is central to survival analysis.`],
    [4, R`Box–Muller. $U_1, U_2$ independent $U(0,1)$; $R = \sqrt{-2\ln U_1}$, $\Theta = 2\pi U_2$, $X = R\cos\Theta$, $Y = R\sin\Theta$. Show $X, Y$ are independent $N(0,1)$.`, R`First find the joint density of $(R,\Theta)$, then use polar coordinates with Jacobian $r$.`, R`$P(R\gt r) = P(U_1\lt e^{-r^2/2}) = e^{-r^2/2}$, so $f_R(r) = re^{-r^2/2}$; $\Theta$ uniform on $[0,2\pi)$, independent. Polar to Cartesian has $|\det J| = r$, so $f_{X,Y} = \frac{re^{-r^2/2}}{2\pi}\cdot\frac1r = \frac{1}{2\pi}e^{-(x^2+y^2)/2} = \varphi(x)\varphi(y)$, which factorizes ✓.`],
    [4, R`$X, Y$ independent $U(0,1)$, $S = X+Y$. Find $f_S$ using the CDF method.`, R`$P(S\le s)$ is the area of the part of the unit square below the line $x+y = s$.`, R`For $0\le s\le1$: area $s^2/2$. For $1\le s\le2$: $1 - (2-s)^2/2$. Differentiating gives $f_S(s) = s$ on $[0,1]$ and $2-s$ on $[1,2]$: the triangle density of chapter 3. In general $f_{X+Y} = f_X * f_Y$ (convolution).`],
    [4, R`Prove $F_X(X)\sim U(0,1)$ when $F_X$ is continuous, and show by example that it fails for a Bernoulli($\frac12$) variable.`, R`Use the generalized quantile: $F(x)\ge u\iff x\ge Q(u)$.`, R`$P(F(X)\ge u) = P(X\ge Q(u)) = 1 - F(Q(u)^-) = 1-u$, since continuity gives $F(Q(u)^-) = F(Q(u)) = u$. So $P(F(X)\lt u) = u$, uniform. For Bernoulli($\frac12$): $F(0)=\frac12$, $F(1) = 1$, so $F(X)\in\{\frac12, 1\}$, not uniform. Randomized PIT, $F(X^-) + V\,(F(X)-F(X^-))$ with $V\sim U(0,1)$, repairs this.`]
  ]
});
}
