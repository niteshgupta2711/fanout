{
COURSE.push({
  id: 'c3', num: '3', title: 'Orthogonality, angles and complements',
  blurb: 'Right angles, the Cauchy–Schwarz inequality, angles between anything, and the orthogonal complement that splits space in two. Fanout 6.2, first half.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Perpendicular means zero', goal: 'Test and force perpendicularity with the dot product.', b: [
      ['p', R`Two vectors are <b>orthogonal</b> (perpendicular), written $\mathbf u \perp \mathbf v$, when their inner product is zero. In $\mathbb R^2$ and $\mathbb R^3$ this is the familiar right angle; in higher dimensions and in function spaces, the formula <i>is</i> the definition.`],
      ['an', R`A wall and the floor. Sliding along the floor gains you nothing up the wall: no part of one direction points along the other.`],
      ['rule', 'Orthogonality', R`$$\mathbf u \perp \mathbf v \iff \mathbf u\cdot\mathbf v = 0 \quad(\text{in general: } \langle \mathbf u, \mathbf v\rangle = 0).$$
The zero vector is orthogonal to every vector (because $\langle \mathbf 0, \mathbf v\rangle = 0$), but it has no angle: it has no direction.`],
      ['ex', 'Make them perpendicular', R`Find $k$ so that $(1, k, 2) \perp (4, 2, -1)$.`, [
        R`Set the dot product to zero: $4 + 2k - 2 = 0$.`,
        R`$2k = -2$, so $k = -1$.`,
        R`Check: $(1, -1, 2)\cdot(4, 2, -1) = 4 - 2 - 2 = 0$ ✓.`]],
      ['trap', R`Thinking "orthogonal" requires both vectors to be nonzero. By the definition, $\mathbf 0 \perp \mathbf v$ always. It is the <i>angle</i> that needs nonzero vectors.`],
      ['ck', { k: 'num', q: R`Find $k$ so that $(2, k, 1) \perp (3, -1, 4)$.`, a: 10,
        hint: R`$6 - k + 4 = 0$.`, sol: R`$10 - k = 0 \Rightarrow k = 10$. Check: $6 - 10 + 4 = 0$ ✓.`,
        miss: [[-10, R`$k\cdot(-1) = -k$, so the equation is $10 - k = 0$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Pythagoras and the cross term', goal: 'Expand the length of a sum and see the cross term vanish for perpendicular vectors.', b: [
      ['p', R`Expanding $\|\mathbf u + \mathbf v\|^2$ like a square of a bracket gives three terms. The middle one, the <b>cross term</b> $2\,\mathbf u\cdot\mathbf v$, measures how much the two vectors overlap. When they are perpendicular it is zero, and you get Pythagoras.`],
      ['an', R`Walking 3 km east then 4 km north puts you 5 km from home. Walking 3 km east then 4 km north-east puts you further, because part of the second leg repeats the first: that overlap is the cross term.`],
      ['rule', 'Square of a sum', R`$$\|\mathbf u + \mathbf v\|^2 = \|\mathbf u\|^2 + 2\,\mathbf u\cdot\mathbf v + \|\mathbf v\|^2, \qquad \|\mathbf u - \mathbf v\|^2 = \|\mathbf u\|^2 - 2\,\mathbf u\cdot\mathbf v + \|\mathbf v\|^2.$$
If $\mathbf u \perp \mathbf v$: $\|\mathbf u + \mathbf v\|^2 = \|\mathbf u\|^2 + \|\mathbf v\|^2$ (Pythagoras).`],
      ['ex', 'Without coordinates', R`$\|\mathbf u\| = 3$, $\|\mathbf v\| = 4$, $\mathbf u\cdot\mathbf v = 0$. Find $\|\mathbf u + \mathbf v\|$.`, [
        R`$\|\mathbf u + \mathbf v\|^2 = 9 + 2(0) + 16 = 25$.`,
        R`$\|\mathbf u + \mathbf v\| = 5$ ✓, the 3-4-5 triangle.`]],
      ['trap', R`Writing $\|\mathbf u + \mathbf v\| = \|\mathbf u\| + \|\mathbf v\|$. Lengths do not add (that is only the upper bound). Square, expand, and keep the cross term.`],
      ['ck', { k: 'num', q: R`$\|\mathbf u\| = 2$, $\|\mathbf v\| = 3$, $\mathbf u\cdot\mathbf v = -1$. Find $\|\mathbf u + \mathbf v\|^2$.`, a: 11,
        hint: R`$4 + 2(-1) + 9$.`, sol: R`$4 - 2 + 9 = 11$.`,
        miss: [[13, R`You dropped the cross term $2\,\mathbf u\cdot\mathbf v = -2$.`], [12, R`The cross term is <b>twice</b> $\mathbf u\cdot\mathbf v$.`]] }],
      ['ck', { k: 'num', q: R`Same vectors. Find $\|\mathbf u - \mathbf v\|^2$.`, a: 15,
        hint: R`The sign of the cross term flips.`, sol: R`$4 - 2(-1) + 9 = 15$.`,
        miss: [[11, R`For a difference the cross term is $-2\,\mathbf u\cdot\mathbf v = +2$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Cauchy–Schwarz', goal: 'State the Cauchy–Schwarz inequality, its equality case, and use it to bound a dot product.', b: [
      ['p', R`A dot product can never be bigger than the product of the two lengths. It reaches that bound only when the vectors lie on one line. This single inequality is what makes angles possible.`],
      ['an', R`Your shadow can never be longer than you are (with the sun overhead at some angle). It equals your height only when you lie flat along the ground in the sun's direction.`],
      ['rule', 'Cauchy–Schwarz inequality', R`For any inner product and its induced norm:
$$|\langle \mathbf u, \mathbf v\rangle| \le \|\mathbf u\|\,\|\mathbf v\|.$$
It includes zero vectors. Equality holds <b>exactly</b> when $\mathbf u, \mathbf v$ are linearly dependent (one is a multiple of the other).`],
      ['viz', 'dot2d', 'The last line of the panel compares |a·b| with ‖a‖‖b‖. Try to make |a·b| bigger: you cannot. Press "Same line" to hit equality.', { a: [4, 1], b: [1, 3] }],
      ['ex', 'Check an example', R`$\mathbf u = (1, 2)$, $\mathbf v = (3, 1)$.`, [
        R`$|\mathbf u\cdot\mathbf v| = |3 + 2| = 5$.`,
        R`$\|\mathbf u\|\,\|\mathbf v\| = \sqrt5\cdot\sqrt{10} = \sqrt{50} \approx 7.07$.`,
        R`$5 \le 7.07$ ✓, strict because the vectors are not parallel.`]],
      ['trap', R`Forgetting the absolute value. The inequality also says $\langle \mathbf u, \mathbf v\rangle \ge -\|\mathbf u\|\|\mathbf v\|$: dot products are trapped on both sides.`],
      ['ck', { k: 'choice', q: R`Is there a pair with $\|\mathbf u\| = 2$, $\|\mathbf v\| = 4$ and $\mathbf u\cdot\mathbf v = 10$?`, o: [
        [R`No: the dot product is at most 8`, true, R`$|\mathbf u\cdot\mathbf v| \le 2\cdot4 = 8 \lt 10$.`],
        [R`Yes, if they are parallel`, false, R`Parallel vectors reach the bound 8, but never exceed it.`],
        [R`Yes, in high enough dimension`, false, R`Cauchy–Schwarz holds in every dimension.`]],
        hint: R`Compute $\|\mathbf u\|\|\mathbf v\|$.`, sol: R`$10 > 8$ violates Cauchy–Schwarz.` }],
      ['ck', { k: 'num', q: R`$\|\mathbf u\| = 3$ and $\|\mathbf v\| = 5$. What is the smallest possible value of $\mathbf u\cdot\mathbf v$?`, a: -15,
        hint: R`$-\|\mathbf u\|\|\mathbf v\| \le \mathbf u\cdot\mathbf v$.`, sol: R`$-15$, reached when $\mathbf v = -\tfrac53\mathbf u$ (opposite directions).`,
        miss: [[0, R`Dot products can be negative. Point the vectors opposite ways.`], [15, R`That is the largest value. Opposite vectors give the smallest.`]] }]
    ]},
    { id: 'l4', lv: 3, title: 'Why Cauchy–Schwarz is true', goal: 'Prove Cauchy–Schwarz with a quadratic that is never negative, and use it to maximize a linear expression.', b: [
      ['p', R`The proof uses only the inner-product axioms, so it works for arrows, functions, matrices, anything. The trick: a length squared is never negative, even for the vector $\mathbf u - t\mathbf v$ with any number $t$.`],
      ['an', R`A parabola that never dips below the ground can touch it at most once. Its discriminant must therefore be at most zero, and that condition <i>is</i> the inequality.`],
      ['rule', 'The proof in one line', R`For $\mathbf v \ne \mathbf 0$ and every real $t$:
$$0 \le \|\mathbf u - t\mathbf v\|^2 = \|\mathbf u\|^2 - 2t\langle \mathbf u, \mathbf v\rangle + t^2\|\mathbf v\|^2.$$
A quadratic in $t$ that is never negative has discriminant $\le 0$: $4\langle \mathbf u, \mathbf v\rangle^2 - 4\|\mathbf u\|^2\|\mathbf v\|^2 \le 0$. Equality means some $t$ gives $\mathbf u - t\mathbf v = \mathbf 0$: dependence.`],
      ['ex', 'Maximize with Cauchy–Schwarz', R`Find the largest value of $3x + 4y$ when $x^2 + y^2 = 1$.`, [
        R`Write $3x + 4y = (3, 4)\cdot(x, y)$.`,
        R`Cauchy–Schwarz: $\le \|(3, 4)\|\,\|(x, y)\| = 5\cdot1 = 5$.`,
        R`Equality when $(x, y)$ is a positive multiple of $(3, 4)$: $(x, y) = (0.6, 0.8)$, giving $1.8 + 3.2 = 5$ ✓.`]],
      ['trap', R`Trying $x = y$ or "make both big". The best direction is the direction of the coefficient vector itself.`],
      ['ck', { k: 'num', q: R`Find the largest value of $x + 2y + 2z$ subject to $x^2 + y^2 + z^2 = 4$.`, a: 6,
        hint: R`$\|(1, 2, 2)\| = 3$ and $\|(x, y, z)\| = 2$.`, sol: R`$\le 3\cdot2 = 6$, reached at $(x, y, z) = \tfrac23(1, 2, 2)$: $\tfrac23(1 + 4 + 4) = 6$ ✓.`,
        miss: [[3, R`The constraint is $\|(x,y,z)\|^2 = 4$, so $\|(x,y,z)\| = 2$, not 1.`], [5, R`Use Cauchy–Schwarz rather than guessing: $\|(1,2,2)\|\cdot 2$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The triangle inequality, proved', goal: 'Derive the triangle inequality from Cauchy–Schwarz and know when it is an equality.', b: [
      ['p', R`In chapter 1 the triangle inequality was a rule a norm must obey. For norms that come from an inner product, it is a theorem: it follows in two lines from Cauchy–Schwarz.`],
      ['an', R`Two people pulling a cart with ropes. The combined pull is strongest when the ropes point the same way; any angle between them wastes some effort.`],
      ['rule', 'Triangle inequality', R`$$\|\mathbf u + \mathbf v\|^2 = \|\mathbf u\|^2 + 2\langle \mathbf u, \mathbf v\rangle + \|\mathbf v\|^2 \le \|\mathbf u\|^2 + 2\|\mathbf u\|\|\mathbf v\| + \|\mathbf v\|^2 = (\|\mathbf u\| + \|\mathbf v\|)^2.$$
So $\|\mathbf u + \mathbf v\| \le \|\mathbf u\| + \|\mathbf v\|$, with equality exactly when one vector is a <b>nonnegative</b> multiple of the other.`],
      ['ex', 'Equality case', R`When is $\|\mathbf u + \mathbf v\| = \|\mathbf u\| + \|\mathbf v\|$?`, [
        R`We needed $\langle \mathbf u, \mathbf v\rangle = \|\mathbf u\|\|\mathbf v\|$ (no absolute value).`,
        R`Cauchy–Schwarz equality gives dependence; the positive sign forces the same direction.`,
        R`E.g. $\mathbf u = (1, 2)$, $\mathbf v = (2, 4)$: $\|(3, 6)\| = 3\sqrt5 = \sqrt5 + 2\sqrt5$ ✓.`]],
      ['trap', R`Thinking "parallel" is enough. Opposite vectors $(1, 0)$ and $(-1, 0)$ are parallel, yet $\|\mathbf u + \mathbf v\| = 0 \lt 2$.`],
      ['ck', { k: 'choice', q: R`For which pair does $\|\mathbf u + \mathbf v\| = \|\mathbf u\| + \|\mathbf v\|$?`, o: [
        [R`$(2, -1)$ and $(6, -3)$`, true, R`$(6, -3) = 3(2, -1)$, a positive multiple.`],
        [R`$(2, -1)$ and $(-4, 2)$`, false, R`Parallel but opposite: the lengths partly cancel.`],
        [R`$(2, -1)$ and $(1, 2)$`, false, R`Perpendicular: $\|\mathbf u + \mathbf v\| = \sqrt{10} \lt 2\sqrt5$.`]],
        hint: R`You need the same direction, not just the same line.`, sol: R`Only a positive multiple gives equality.` }]
    ]},
    { id: 'l6', lv: 1, title: 'The angle between two vectors', goal: 'Compute the angle between nonzero vectors with the cosine formula.', b: [
      ['p', R`Cauchy–Schwarz says $\langle \mathbf u, \mathbf v\rangle / (\|\mathbf u\|\|\mathbf v\|)$ always lies between $-1$ and $1$. So it is the cosine of exactly one angle between $0$ and $\pi$ (180°). That angle is <b>defined</b> to be the angle between the vectors.`],
      ['an', R`The dot product is a raw score; dividing by the lengths turns it into a percentage of "how aligned". $+1$ means perfectly aligned, $0$ unrelated, $-1$ exactly opposed.`],
      ['rule', 'Angle formula', R`For nonzero real vectors:
$$\cos\theta = \frac{\langle \mathbf u, \mathbf v\rangle}{\|\mathbf u\|\,\|\mathbf v\|}, \qquad \theta = \arccos(\cdot) \in [0, \pi].$$
Keep the numerator <b>signed</b>: a negative cosine means an obtuse angle. The formula is undefined if either vector is zero.`],
      ['viz', 'dot2d', 'Drag the vectors and read θ. Notice the angle never exceeds 180°: the formula always measures the smaller angle.', { a: [3, 0], b: [2, 2] }],
      ['ex', 'A 3D angle', R`Angle between $(1, 0, 1)$ and $(1, 1, 0)$.`, [
        R`Dot product: $1$. Lengths: $\sqrt2$ and $\sqrt2$.`,
        R`$\cos\theta = 1/2$.`,
        R`$\theta = \arccos(1/2) = \pi/3 = 60^\circ$ ✓.`]],
      ['trap', R`Taking the absolute value of the dot product. That always gives an angle of at most $90^\circ$ and hides obtuse angles.`],
      ['ck', { k: 'num', q: R`Find the angle, in degrees, between $(2, 0)$ and $(-1, \sqrt3)$.`, a: 120,
        hint: R`Dot product $-2$; both lengths are $2$.`, sol: R`$\cos\theta = -2/4 = -\tfrac12$, so $\theta = 120^\circ$.`,
        l: 'θ in degrees',
        miss: [[60, R`You dropped the minus sign. $\cos\theta = -\tfrac12$ gives an obtuse angle.`]] }],
      ['ck', { k: 'num', q: R`Find the angle, in degrees, between $(1, 1, 0, 0)$ and $(1, 0, 0, 0)$.`, a: 45,
        hint: R`Dot $1$; lengths $\sqrt2$ and $1$.`, sol: R`$\cos\theta = 1/\sqrt2$, so $\theta = 45^\circ$.`, l: 'θ in degrees',
        miss: [[60, R`$\cos\theta = 1/\sqrt2$, not $1/2$: the second vector has length 1.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Angles between functions, cosine similarity and correlation', goal: 'Compute angles in other inner-product spaces and read correlation as a cosine.', b: [
      ['p', R`The angle formula works in any inner-product space. Functions have angles. Word embeddings (vectors that represent words) are compared by the cosine of their angle, called <b>cosine similarity</b>. And the statistical <b>correlation</b> of two data columns is the cosine of the angle between them after subtracting their means.`],
      ['an', R`Two playlists rated song by song. Cosine similarity ignores how generous each rater is overall (length) and keeps only whether they like the same songs (direction).`],
      ['rule', 'Cosine similarity and correlation', R`$\operatorname{cos\,sim}(\mathbf u, \mathbf v) = \dfrac{\mathbf u\cdot\mathbf v}{\|\mathbf u\|\|\mathbf v\|} \in [-1, 1]$.<br>For data $\mathbf x, \mathbf y \in \mathbb R^n$ with means removed ($\tilde{\mathbf x} = \mathbf x - \bar x\mathbf 1$, $\tilde{\mathbf y} = \mathbf y - \bar y\mathbf 1$): $\ r = \cos\theta(\tilde{\mathbf x}, \tilde{\mathbf y})$. Uncorrelated means the centred columns are orthogonal. $|r| \le 1$ is Cauchy–Schwarz.`],
      ['viz', 'funcip', 'Functions have angles too. Pick f = 1 and g = sin t: orthogonal. Pick f = t and g = sin t: a small angle, they are fairly aligned on [−π, π].', { f: 't', g: 'sin t' }],
      ['ex', 'Angle between two functions', R`On $[0, 1]$, find the angle between $f = 1$ and $g = t$.`, [
        R`$\langle 1, t\rangle = \int_0^1 t\,dt = \tfrac12$.`,
        R`$\|1\| = 1$ and $\|t\| = 1/\sqrt3$.`,
        R`$\cos\theta = \dfrac{1/2}{1/\sqrt3} = \dfrac{\sqrt3}{2}$, so $\theta = 30^\circ$ ✓.`]],
      ['trap', R`Treating cosine similarity as a distance. It is a similarity: $1$ means identical direction. Also, raw (uncentred) cosine is <i>not</i> correlation: subtract the means first.`],
      ['ck', { k: 'num', q: R`Find the cosine similarity of $(1, 2, 2)$ and $(2, 1, 2)$ (2 decimals).`, a: 8 / 9,
        hint: R`Dot product over the product of the lengths (both are 3).`, sol: R`$\dfrac{2 + 2 + 4}{3\cdot3} = \dfrac89 \approx 0.89$.`,
        miss: [[8, R`That is the raw dot product. Divide by $\|\mathbf u\|\|\mathbf v\| = 9$.`]] }],
      ['ck', { k: 'num', q: R`Data $\mathbf x = (1, 2, 3)$, $\mathbf y = (2, 4, 9)$. Compute the correlation $r$ (2 decimals).`, a: 7 / Math.sqrt(52),
        hint: R`Centre: $\tilde{\mathbf x} = (-1, 0, 1)$, $\tilde{\mathbf y} = (-3, -1, 4)$. Then use the cosine.`, sol: R`$\tilde{\mathbf x}\cdot\tilde{\mathbf y} = 3 + 0 + 4 = 7$; $\|\tilde{\mathbf x}\| = \sqrt2$, $\|\tilde{\mathbf y}\| = \sqrt{9 + 1 + 16} = \sqrt{26}$. So $r = 7/\sqrt{52} \approx 0.97$.`,
        miss: [[37 / Math.sqrt(14 * 101), R`That is the cosine of the raw vectors. Subtract the means $\bar x = 2$, $\bar y = 5$ first.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'The orthogonal complement', goal: 'Describe the set of all vectors perpendicular to a subspace, using only its generators.', b: [
      ['p', R`Given a subspace $W$ (a line, a plane, …), its <b>orthogonal complement</b> $W^\perp$ ("W perp") is the set of all vectors perpendicular to <i>every</i> vector in $W$. It is always a subspace itself. You do not need to test every vector of $W$: being perpendicular to each <b>generator</b> (spanning vector) is enough.`],
      ['an', R`A flagpole standing on a flat field. The field is $W$; the pole's line is $W^\perp$. The pole is perpendicular to every direction you can walk on the field, and to check that you only need two non-parallel walking directions.`],
      ['rule', 'Orthogonal complement', R`$$W^\perp = \{\mathbf x : \langle \mathbf x, \mathbf w\rangle = 0 \text{ for all } \mathbf w \in W\}.$$
If $W = \operatorname{span}\{\mathbf w_1, \dots, \mathbf w_k\}$, then $\mathbf x \in W^\perp \iff \langle \mathbf x, \mathbf w_j\rangle = 0$ for each $j$. Reason: $\langle \mathbf x, \sum c_j\mathbf w_j\rangle = \sum c_j\langle \mathbf x, \mathbf w_j\rangle = 0$.`],
      ['ex', 'Complement of a line in ℝ³', R`$W = \operatorname{span}\{(1, 1, 0)\}$.`, [
        R`$\mathbf x \in W^\perp \iff x_1 + x_2 = 0$.`,
        R`That is a plane through the origin, with basis $(1, -1, 0)$ and $(0, 0, 1)$.`,
        R`Check: both basis vectors dot $(1, 1, 0)$ to $0$ ✓. A line's complement in $\mathbb R^3$ is a plane.`]],
      ['trap', R`Confusing $W^\perp$ with "everything not in $W$". The set complement does not even contain $\mathbf 0$, so it is not a subspace. $W^\perp$ is much smaller: only the directions at right angles to all of $W$.`],
      ['ck', { k: 'vec', q: R`Find a nonzero vector perpendicular to both $(1, 2, 0)$ and $(0, 1, 1)$.`, a: [2, -1, 1], par: true,
        hint: R`Solve $x_1 + 2x_2 = 0$ and $x_2 + x_3 = 0$; let $x_3$ be free.`, sol: R`$x_3 = 1 \Rightarrow x_2 = -1 \Rightarrow x_1 = 2$. So $(2, -1, 1)$ (any nonzero multiple counts). Check: $2 - 2 + 0 = 0$ ✓, $0 - 1 + 1 = 0$ ✓.` }]
    ]},
    { id: 'l9', lv: 2, title: 'Complements by null space', goal: 'Compute orthogonal complements of row and column spaces as null spaces.', b: [
      ['p', R`Put the generators of $W$ as the <b>rows</b> of a matrix $A$. Then "perpendicular to every row" is exactly "$A\mathbf x = \mathbf 0$": each entry of $A\mathbf x$ is a row dotted with $\mathbf x$. So the complement of the row space is the null space. Apply the same idea to $A^{\mathsf T}$ for the column space.`],
      ['an', R`$A\mathbf x$ is a list of test results, one per row: "how much does $\mathbf x$ point along this row?". The null space is the set of $\mathbf x$ that score zero on every test.`],
      ['rule', 'Complement by a null space', R`For a real $n\times k$ matrix $A$:
$$\operatorname{Row}(A)^\perp = \operatorname{Null}(A)\ \text{ in } \mathbb R^k, \qquad \operatorname{Col}(A)^\perp = \operatorname{Null}(A^{\mathsf T})\ \text{ in } \mathbb R^n.$$`],
      ['ex', 'Row space complement', R`$A = \begin{bmatrix} 1 & 2 & -1 \\ 0 & 1 & 1 \end{bmatrix}$. Find $\operatorname{Row}(A)^\perp$.`, [
        R`Solve $A\mathbf x = \mathbf 0$: $x_2 + x_3 = 0$ and $x_1 + 2x_2 - x_3 = 0$.`,
        R`Let $x_3 = t$: $x_2 = -t$, $x_1 = -2(-t) + t = 3t$.`,
        R`$\operatorname{Row}(A)^\perp = \operatorname{span}\{(3, -1, 1)\}$. Check: $3 - 2 - 1 = 0$ ✓, $-1 + 1 = 0$ ✓.`]],
      ['trap', R`Mixing up the spaces. $\operatorname{Null}(A)$ lives where $\mathbf x$ lives ($\mathbb R^k$, the number of columns). The column space lives in $\mathbb R^n$ (the number of rows), so its complement needs $A^{\mathsf T}$.`],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & -3 \end{bmatrix}$. Give a vector spanning $\operatorname{Row}(A)^\perp$.`, a: [-2, 3, 1], par: true,
        hint: R`Already in reduced form: $x_1 = -2x_3$, $x_2 = 3x_3$.`, sol: R`$x_3 = 1$ gives $(-2, 3, 1)$. Check: $-2 + 0 + 2 = 0$ ✓, $0 + 3 - 3 = 0$ ✓.`,
        miss: [[[2, -3, 1], R`Move the free-variable terms across with a sign change: $x_1 + 2x_3 = 0 \Rightarrow x_1 = -2x_3$.`]] }],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 0 & 1 \end{bmatrix}$. Give a vector spanning $\operatorname{Col}(A)^\perp$ in $\mathbb R^3$.`, a: [1, -1, 1], par: true,
        hint: R`Solve $A^{\mathsf T}\mathbf y = \mathbf 0$: $y_1 + y_2 = 0$, $y_2 + y_3 = 0$.`, sol: R`$y_2 = -1$ gives $y_1 = 1$, $y_3 = 1$: $(1, -1, 1)$. It is perpendicular to both columns $(1, 1, 0)$ and $(0, 1, 1)$ ✓.` }]
    ]},
    { id: 'l10', lv: 2, title: 'Counting dimensions', goal: 'Use dim W + dim W-perp = n.', b: [
      ['p', R`In $\mathbb R^n$ a subspace and its complement share out the $n$ dimensions exactly: a line in $\mathbb R^3$ has a plane as complement, a plane has a line.`],
      ['an', R`Seats in a theatre with $n$ seats. Every seat is either "in $W$'s section" or "in $W^\perp$'s section"; together they fill the room with none left over and none shared.`],
      ['rule', 'Dimension count', R`For a subspace $W$ of $\mathbb R^n$:
$$\dim W + \dim W^\perp = n.$$
With $W = \operatorname{Row}(A)$ for $A$ with $n$ columns, this is rank–nullity: $\operatorname{rank}(A) + \dim\operatorname{Null}(A) = n$.`],
      ['ex', 'A hyperplane', R`$W = \{\mathbf x \in \mathbb R^4 : x_1 + x_2 + x_3 + x_4 = 0\}$.`, [
        R`$W = \operatorname{span}\{(1, 1, 1, 1)\}^\perp$.`,
        R`So $W^\perp = \operatorname{span}\{(1, 1, 1, 1)\}$, dimension 1.`,
        R`$\dim W = 4 - 1 = 3$ ✓.`]],
      ['trap', R`Subtracting from the wrong $n$. Use the dimension of the ambient space the vectors live in, not the number of generators you were given.`],
      ['ck', { k: 'num', q: R`$W$ is a 2-dimensional subspace of $\mathbb R^5$. What is $\dim W^\perp$?`, a: 3,
        hint: R`$\dim W + \dim W^\perp = 5$.`, sol: R`$5 - 2 = 3$.`, miss: [[2, R`The complement is not the same size; the dimensions add to 5.`]] }],
      ['ck', { k: 'num', q: R`$A$ is $3\times 7$ with rank 3. What is $\dim\operatorname{Row}(A)^\perp$?`, a: 4,
        hint: R`$\operatorname{Row}(A)$ lives in $\mathbb R^7$ and has dimension equal to the rank.`, sol: R`$\operatorname{Row}(A)^\perp = \operatorname{Null}(A)$ has dimension $7 - 3 = 4$.`,
        miss: [[0, R`The row space lives in $\mathbb R^7$ (one entry per column), not $\mathbb R^3$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Splitting every vector in two', goal: 'Decompose a vector uniquely into a part in W and a part in W-perp.', b: [
      ['p', R`Every vector of $\mathbb R^n$ can be written in exactly one way as (a piece in $W$) + (a piece in $W^\perp$). This is written $\mathbb R^n = W \oplus W^\perp$, a <b>direct sum</b>. The two pieces only share the zero vector, and taking the complement twice brings you back to $W$.`],
      ['an', R`Splitting a force on a ramp into the part along the ramp and the part pushing into it. Every force splits this way, and only one way.`],
      ['rule', 'Orthogonal decomposition', R`For a subspace $W$ of $\mathbb R^n$:
$$W \cap W^\perp = \{\mathbf 0\}, \qquad \mathbb R^n = W \oplus W^\perp, \qquad (W^\perp)^\perp = W.$$
So each $\mathbf b$ equals $\mathbf w + \mathbf z$ with $\mathbf w \in W$, $\mathbf z \in W^\perp$ uniquely. (Chapter 5 shows how to compute $\mathbf w$: it is the projection of $\mathbf b$ onto $W$.)`],
      ['ex', 'A split in the plane', R`Split $\mathbf b = (3, 1)$ along $W = \operatorname{span}\{(1, 1)\}$.`, [
        R`$W^\perp = \operatorname{span}\{(1, -1)\}$. Write $\mathbf b = s(1, 1) + t(1, -1)$.`,
        R`$s + t = 3$ and $s - t = 1$, so $s = 2$, $t = 1$.`,
        R`$\mathbf b = (2, 2) + (1, -1)$, and $(2, 2)\cdot(1, -1) = 0$ ✓.`]],
      ['trap', R`Why is $W \cap W^\perp = \{\mathbf 0\}$? A vector in both is perpendicular to itself: $\langle \mathbf x, \mathbf x\rangle = 0$, so $\mathbf x = \mathbf 0$. Do not think of $W$ and $W^\perp$ as disjoint: they always share $\mathbf 0$.`],
      ['ck', { k: 'vec', q: R`Write $\mathbf b = (4, 0, 2) = \mathbf w + \mathbf z$ with $\mathbf w \in W = \operatorname{span}\{(1, 0, 1)\}$ and $\mathbf z \in W^\perp$. Give $\mathbf z$.`, a: [1, 0, -1],
        hint: R`$\mathbf w = s(1, 0, 1)$, and $\mathbf z = \mathbf b - \mathbf w$ must satisfy $\mathbf z\cdot(1, 0, 1) = 0$.`, sol: R`$(4 - s) + (2 - s) = 0 \Rightarrow s = 3$. So $\mathbf w = (3, 0, 3)$ and $\mathbf z = (1, 0, -1)$. Check: $\mathbf z\cdot(1, 0, 1) = 0$ ✓.`,
        miss: [[[3, 0, 3], R`That is $\mathbf w$, the part in $W$. The question asks for the perpendicular part.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'When can Ax = b be solved?', goal: 'Use the left null space to test whether a linear system has a solution.', b: [
      ['p', R`$A\mathbf x = \mathbf b$ has a solution exactly when $\mathbf b$ is in $\operatorname{Col}(A)$. Since $\operatorname{Col}(A) = (\operatorname{Null}(A^{\mathsf T}))^\perp$, you can test this with a few dot products: $\mathbf b$ must be perpendicular to every vector $\mathbf y$ with $A^{\mathsf T}\mathbf y = \mathbf 0$.`],
      ['an', R`A lock with a few test keys. Each vector of $\operatorname{Null}(A^{\mathsf T})$ is a test; if $\mathbf b$ fails any test (nonzero dot product), no $\mathbf x$ can produce it.`],
      ['rule', 'Solvability test (Fredholm alternative)', R`$$A\mathbf x = \mathbf b \text{ is solvable} \iff \mathbf y\cdot\mathbf b = 0 \text{ for every } \mathbf y \text{ with } A^{\mathsf T}\mathbf y = \mathbf 0.$$
Together: $\operatorname{Row}(A) \perp \operatorname{Null}(A)$ in $\mathbb R^k$ and $\operatorname{Col}(A) \perp \operatorname{Null}(A^{\mathsf T})$ in $\mathbb R^n$. These are the <b>four fundamental subspaces</b>.`],
      ['ex', 'Test a system', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$. Which of $(3, 6)$ and $(1, 1)$ is reachable?`, [
        R`$A^{\mathsf T}\mathbf y = \mathbf 0$: $y_1 + 2y_2 = 0$, so $\operatorname{Null}(A^{\mathsf T}) = \operatorname{span}\{(2, -1)\}$.`,
        R`$(3, 6)\cdot(2, -1) = 0$ ✓ solvable (e.g. $\mathbf x = (3, 0)$).`,
        R`$(1, 1)\cdot(2, -1) = 1 \ne 0$ ✗ no solution.`]],
      ['trap', R`Testing against $\operatorname{Null}(A)$ instead of $\operatorname{Null}(A^{\mathsf T})$. The test vectors must live where $\mathbf b$ lives.`],
      ['ck', { k: 'num', q: R`Same $A$. For which $c$ is $A\mathbf x = (3, c)$ solvable?`, a: 6,
        hint: R`$(3, c)\cdot(2, -1) = 0$.`, sol: R`$6 - c = 0 \Rightarrow c = 6$.`,
        miss: [[1.5, R`Dot with $(2, -1)$, not $(1, 2)$: $6 - c = 0$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Proofs, and where they break', goal: 'Prove the dimension count and the double complement in finite dimensions, and see why they fail in infinite dimensions.', b: [
      ['p', R`The results of this chapter rely on finite dimension. In infinite-dimensional spaces of functions, a subspace can be so "spread out" that nothing nonzero is perpendicular to it, even though it is not the whole space.`],
      ['an', R`Rational numbers inside the real line: they are everywhere, yet they are not everything. A subspace can be like that, dense but incomplete.`],
      ['rule', 'Finite-dimensional proofs', R`<b>Dimension count:</b> choose a basis of $W$ as the rows of $A$ ($k$ rows, $n$ columns, rank $k$). Then $W^\perp = \operatorname{Null}(A)$, and rank–nullity gives $\dim W^\perp = n - k$.<br><b>Double complement:</b> every $\mathbf w \in W$ is perpendicular to all of $W^\perp$, so $W \subseteq (W^\perp)^\perp$. Both have dimension $n - (n - k) = k$, so they are equal.`],
      ['ex', 'An infinite-dimensional failure', R`Space: square-summable sequences $(x_1, x_2, \dots)$ with $\langle \mathbf x, \mathbf y\rangle = \sum x_iy_i$. $W$ = sequences with only finitely many nonzero entries.`, [
        R`If $\mathbf z \perp W$, then $\mathbf z \perp \mathbf e_i$ for each $i$, so $z_i = 0$ for all $i$: $W^\perp = \{\mathbf 0\}$.`,
        R`Then $(W^\perp)^\perp$ is the whole space.`,
        R`But $(1, \tfrac12, \tfrac14, \dots)$ is not in $W$. So $(W^\perp)^\perp \ne W$ ✗. The fix in analysis: require $W$ to be <b>closed</b>.`]],
      ['trap', R`Using "dimension" arguments in function spaces. $\dim W + \dim W^\perp = n$ has no meaning when $n = \infty$.`],
      ['ck', { k: 'choice', q: R`In the dimension-count proof, why does $W \subseteq (W^\perp)^\perp$ plus equal dimension give equality?`, o: [
        [R`A subspace inside another of the same finite dimension must equal it`, true, R`A basis of the smaller one is an independent set of full size in the larger, hence a basis of it.`],
        [R`Because $W \cap W^\perp = \{\mathbf 0\}$`, false, R`True but not the reason here.`],
        [R`Because complements are always unique`, false, R`Uniqueness of the complement does not by itself compare $W$ with $(W^\perp)^\perp$.`]],
        hint: R`Think about bases.`, sol: R`Same finite dimension plus inclusion forces equality.` }]
    ]}
  ],
  practice: [
    [1, R`Find all $k$ with $(k, 2, -1) \perp (k, k, 3)$.`, R`Set the dot product to zero and solve a quadratic.`, R`$k^2 + 2k - 3 = 0 \Rightarrow (k + 3)(k - 1) = 0$, so $k = 1$ or $k = -3$.`],
    [1, R`Find the angle between $(1, 0, 1)$ and $(0, 1, 1)$.`, R`Dot 1, lengths $\sqrt2$.`, R`$\cos\theta = 1/2$, so $\theta = 60^\circ$.`],
    [2, R`Verify Cauchy–Schwarz for $(1, 2, 3)$ and $(4, 5, 6)$.`, R`Compute both sides.`, R`Dot product $4 + 10 + 18 = 32$. Lengths $\sqrt{14}$ and $\sqrt{77}$, product $\sqrt{1078} \approx 32.83$. $32 \le 32.83$ ✓, close to equality because the vectors are nearly parallel (angle about $12.9^\circ$).`],
    [2, R`Find a basis for $W^\perp$ where $W = \operatorname{span}\{(1, 1, 1, 1), (1, -1, 1, -1)\}$ in $\mathbb R^4$. Check the dimension count.`, R`Two equations; add and subtract them.`, R`$x_1 + x_2 + x_3 + x_4 = 0$ and $x_1 - x_2 + x_3 - x_4 = 0$. Adding: $x_1 + x_3 = 0$. Subtracting: $x_2 + x_4 = 0$. Basis: $(1, 0, -1, 0)$, $(0, 1, 0, -1)$. $\dim W + \dim W^\perp = 2 + 2 = 4$ ✓.`],
    [2, R`Show that if $\|\mathbf u\| = \|\mathbf v\|$ then $\mathbf u + \mathbf v \perp \mathbf u - \mathbf v$. What does this say about a rhombus?`, R`Use the difference-of-squares identity from chapter 1.`, R`$(\mathbf u + \mathbf v)\cdot(\mathbf u - \mathbf v) = \|\mathbf u\|^2 - \|\mathbf v\|^2 = 0$. The diagonals of a rhombus (equal sides $\mathbf u, \mathbf v$) are perpendicular.`],
    [3, R`Prove the Pythagorean theorem for $k$ mutually orthogonal vectors: $\|\mathbf v_1 + \dots + \mathbf v_k\|^2 = \sum\|\mathbf v_i\|^2$.`, R`Expand the inner product of the sum with itself.`, R`$\langle \sum_i\mathbf v_i, \sum_j\mathbf v_j\rangle = \sum_{i,j}\langle \mathbf v_i, \mathbf v_j\rangle$. All terms with $i \ne j$ vanish, leaving $\sum_i\|\mathbf v_i\|^2$.`],
    [3, R`Prove that $W^\perp$ is always a subspace, even if $W$ is just a set of vectors (not a subspace).`, R`Check zero and the two closures using linearity in the first slot.`, R`$\langle \mathbf 0, \mathbf w\rangle = 0$. If $\langle \mathbf x, \mathbf w\rangle = \langle \mathbf y, \mathbf w\rangle = 0$ for all $\mathbf w \in W$, then $\langle a\mathbf x + b\mathbf y, \mathbf w\rangle = 0$ too. So $W^\perp$ is closed under combinations.`],
    [3, R`For which $c$ is the system $x + 2y = 1$, $2x + 4y = c$, $3x + 6y = 3$ solvable? Use the left null space.`, R`$A^{\mathsf T}\mathbf y = \mathbf 0$ for $A$ with rows $(1,2), (2,4), (3,6)$: find two independent test vectors.`, R`Columns are $(1, 2, 3)$ and $2(1, 2, 3)$, so $\operatorname{Null}(A^{\mathsf T}) = (1,2,3)^\perp$, spanned by $(2, -1, 0)$ and $(3, 0, -1)$. Tests: $2 - c = 0$ and $3 - 3 = 0$. So $c = 2$.`],
    [4, R`Prove the equality case of Cauchy–Schwarz: $|\langle \mathbf u, \mathbf v\rangle| = \|\mathbf u\|\|\mathbf v\|$ iff $\mathbf u, \mathbf v$ are dependent.`, R`If $\mathbf v \ne \mathbf 0$, take $t = \langle \mathbf u, \mathbf v\rangle/\|\mathbf v\|^2$ in $\|\mathbf u - t\mathbf v\|^2$.`, R`With that $t$: $\|\mathbf u - t\mathbf v\|^2 = \|\mathbf u\|^2 - \langle \mathbf u, \mathbf v\rangle^2/\|\mathbf v\|^2$. Equality in C–S makes this $0$, so $\mathbf u = t\mathbf v$. Conversely if $\mathbf u = t\mathbf v$, both sides equal $|t|\|\mathbf v\|^2$. If $\mathbf v = \mathbf 0$, both sides are 0 and the pair is dependent.`],
    [4, R`Find the angle between the diagonal $(1, 1, \dots, 1)$ of the unit cube in $\mathbb R^n$ and an edge $\mathbf e_1$. What happens as $n \to \infty$, and what does this suggest about high-dimensional data?`, R`$\cos\theta = 1/\sqrt n$.`, R`$\cos\theta = \dfrac{1}{1\cdot\sqrt n}$. For $n = 3$: $\theta \approx 54.7^\circ$. As $n\to\infty$, $\theta \to 90^\circ$. In high dimensions most pairs of directions are nearly orthogonal, which is why random feature vectors look "unrelated" and why cosine similarities of random embeddings cluster near 0.`],
    [4, R`Prove that a correlation coefficient always lies in $[-1, 1]$, and that $r = \pm1$ exactly when the data lie on a non-horizontal line $y = \alpha + \beta x$.`, R`Correlation is a cosine of centred vectors. Use the C–S equality case.`, R`$r = \tilde{\mathbf x}\cdot\tilde{\mathbf y}/(\|\tilde{\mathbf x}\|\|\tilde{\mathbf y}\|)$, so $|r| \le 1$ by Cauchy–Schwarz. $|r| = 1$ iff $\tilde{\mathbf y} = \beta\tilde{\mathbf x}$ with $\beta \ne 0$, i.e. $y_i - \bar y = \beta(x_i - \bar x)$ for all $i$, which is a line $y = \alpha + \beta x$ with $\alpha = \bar y - \beta\bar x$.`]
  ]
});
}
