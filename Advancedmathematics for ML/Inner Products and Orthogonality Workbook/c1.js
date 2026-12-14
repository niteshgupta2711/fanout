{
COURSE.push({
  id: 'c1', num: '1', title: 'Dot product, length and distance',
  blurb: 'Multiply-and-add two lists of numbers, and you get a tool that measures alignment, length and distance. Fanout 6.1, first half.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The dot product: multiply and add', goal: 'Compute the dot product of two vectors of the same size.', b: [
      ['p', R`A <b>vector</b> in $\mathbb R^n$ is an ordered list of $n$ real numbers, such as $\mathbf x = (1, 2, 3)$ in $\mathbb R^3$. The <b>dot product</b> takes two vectors of the <i>same</i> size and returns one number: multiply matching entries, then add.`],
      ['an', R`A shopping receipt. One list holds quantities (2 apples, 1 loaf, 3 cans). The other holds prices (0.5, 2, 1). Quantity times price, added up, is the bill: $2(0.5) + 1(2) + 3(1) = 6$. That bill is a dot product.`],
      ['rule', 'Real dot product', R`For $\mathbf x, \mathbf y \in \mathbb R^n$:
$$\mathbf x\cdot\mathbf y = \mathbf x^{\mathsf T}\mathbf y = \sum_{i=1}^n x_i y_i = x_1y_1 + x_2y_2 + \dots + x_ny_n.$$
The output is a <b>scalar</b> (a single number), not a vector. Writing $\mathbf x^{\mathsf T}\mathbf y$ means: a row ($1\times n$) times a column ($n\times 1$) gives a $1\times 1$ matrix, which is that same number.`],
      ['ex', 'Three entries', R`Compute $(1, 2, 3)\cdot(4, -5, 6)$.`, [
        R`Multiply matching entries: $1\cdot4 = 4$, $\ 2\cdot(-5) = -10$, $\ 3\cdot 6 = 18$.`,
        R`Add: $4 - 10 + 18 = 12$.`,
        R`The answer is the number $12$ ✓ (one number, not a list).`]],
      ['trap', R`Two classic slips. (1) Dropping a minus sign: $3\cdot(-2)$ is $-6$, and it <i>subtracts</i>. (2) Trying to dot vectors of different sizes, like $(1,2)\cdot(1,2,3)$. That is undefined: there is no partner for the third entry.`],
      ['ck', { k: 'num', q: R`Compute $(2, -1, 3)\cdot(4, 0, -2)$.`, a: 2,
        hint: R`Three products: $2\cdot4$, $(-1)\cdot 0$, $3\cdot(-2)$. Then add.`,
        sol: R`$8 + 0 - 6 = 2$.`,
        miss: [[14, R`$3\cdot(-2) = -6$, so it subtracts: $8 + 0 - 6$.`], [-2, R`Check the signs again: $2\cdot 4 = +8$.`]] }],
      ['ck', { k: 'choice', q: R`What kind of object is $\mathbf x\cdot\mathbf y$ for $\mathbf x, \mathbf y\in\mathbb R^{5}$?`, o: [
        [R`A single real number`, true, R`Yes. Five products are added into one scalar.`],
        [R`A vector in $\mathbb R^5$`, false, R`That would be entry-by-entry multiplication (the Hadamard product). The dot product adds those products up.`],
        [R`A $5\times5$ matrix`, false, R`That is the outer product $\mathbf x\mathbf y^{\mathsf T}$, a column times a row. The dot product is a row times a column.`]],
        hint: R`Multiply, then <i>add</i>.`, sol: R`One number: $\sum_{i=1}^{5} x_iy_i$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'What the sign tells you', goal: 'Read alignment from the sign of a dot product, and know that x·x is never negative.', b: [
      ['p', R`The dot product measures how much two vectors point the same way. Big and positive: they lean together. Zero: they are at a right angle. Negative: they lean apart.`],
      ['an', R`Pushing a stuck car. Push along the road and all your effort counts (positive). Push straight sideways into the car door and none of it moves the car forward (zero). Push from the front and you work against it (negative).`],
      ['rule', 'Sign and self-product', R`• $\mathbf x\cdot\mathbf y > 0$: angle less than $90^\circ$ (acute).<br>• $\mathbf x\cdot\mathbf y = 0$: perpendicular.<br>• $\mathbf x\cdot\mathbf y \lt 0$: angle more than $90^\circ$ (obtuse).<br>A <b>self-product</b> $\mathbf x\cdot\mathbf x = x_1^2 + \dots + x_n^2$ is a sum of squares, so it is $\ge 0$, and it is $0$ only when $\mathbf x = \mathbf 0$. Mixed products $\mathbf x\cdot\mathbf y$ can have either sign.`],
      ['viz', 'dot2d', 'Drag a (orange) and b (purple). Watch the sign of a·b change exactly as the angle passes 90°. Try the presets.', { a: [4, 1], b: [2, 3] }],
      ['ex', 'Read the sign', R`Is the angle between $(1, 3)$ and $(4, -1)$ acute, right or obtuse?`, [
        R`Dot product: $1\cdot4 + 3\cdot(-1) = 4 - 3 = 1$.`,
        R`$1 > 0$, so the angle is acute.`,
        R`Check on the figure: set a = (4, −1), b = (1, 3). The angle shown is about $86^\circ$ ✓, just under a right angle.`]],
      ['trap', R`Thinking a negative dot product means "the vectors are small". Size and sign are different things: $(100, 0)\cdot(-1, 0) = -100$ is large and negative because the vectors point in opposite directions.`],
      ['ck', { k: 'choice', q: R`The angle between $(3, 1)$ and $(-1, 2)$ is…`, o: [
        [R`obtuse`, true, R`$3(-1) + 1(2) = -1 \lt 0$.`],
        [R`acute`, false, R`Compute it: $-3 + 2 = -1$, which is negative.`],
        [R`exactly $90^\circ$`, false, R`That needs a dot product of exactly 0; here it is $-1$.`]],
        hint: R`Compute the dot product and look only at its sign.`, sol: R`$(3)(-1) + (1)(2) = -1 \lt 0$, so obtuse.` }],
      ['ck', { k: 'num', q: R`Compute $\mathbf x\cdot\mathbf x$ for $\mathbf x = (3, -4)$.`, a: 25,
        hint: R`Square each entry and add.`, sol: R`$9 + 16 = 25$. Squares are never negative.`,
        miss: [[-7, R`$(-4)\cdot(-4) = +16$: a negative times a negative is positive.`], [5, R`That is the length $\sqrt{25}$. The question asks for $\mathbf x\cdot\mathbf x$ itself.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'The algebra rules', goal: 'Expand dot products of combinations using linearity and symmetry.', b: [
      ['p', R`You can expand a dot product of combinations exactly like multiplying out brackets. Two rules make that work: it is <b>linear</b> (scalars and sums pass through) and <b>symmetric</b> (order does not matter).`],
      ['an', R`A receipt again: doubling every quantity doubles the bill, and buying two baskets costs the sum of the two bills. That is linearity. Swapping the roles of "price list" and "quantity list" gives the same total. That is symmetry.`],
      ['rule', 'Distribute in each input', R`For real scalars $a, b$ and vectors $\mathbf x, \mathbf y, \mathbf z$:
$$(a\mathbf x + b\mathbf y)\cdot\mathbf z = a(\mathbf x\cdot\mathbf z) + b(\mathbf y\cdot\mathbf z), \qquad \mathbf x\cdot\mathbf y = \mathbf y\cdot\mathbf x.$$
Symmetry then gives linearity in the second input too.`],
      ['ex', 'Expand without coordinates', R`Given $\mathbf x\cdot\mathbf z = 3$ and $\mathbf y\cdot\mathbf z = -2$, find $(2\mathbf x - 5\mathbf y)\cdot\mathbf z$.`, [
        R`Linearity: $(2\mathbf x - 5\mathbf y)\cdot\mathbf z = 2(\mathbf x\cdot\mathbf z) - 5(\mathbf y\cdot\mathbf z)$.`,
        R`Substitute: $2(3) - 5(-2) = 6 + 10$.`,
        R`$= 16$ ✓. We never needed the coordinates.`]],
      ['ex', 'A difference of squares', R`Show $(\mathbf x + \mathbf y)\cdot(\mathbf x - \mathbf y) = \mathbf x\cdot\mathbf x - \mathbf y\cdot\mathbf y$.`, [
        R`Expand like brackets: $\mathbf x\cdot\mathbf x - \mathbf x\cdot\mathbf y + \mathbf y\cdot\mathbf x - \mathbf y\cdot\mathbf y$.`,
        R`Symmetry: $\mathbf y\cdot\mathbf x = \mathbf x\cdot\mathbf y$, so the middle terms cancel.`,
        R`Left over: $\mathbf x\cdot\mathbf x - \mathbf y\cdot\mathbf y$ ✓.`]],
      ['trap', R`"Dotting three vectors" is meaningless. $\mathbf x\cdot\mathbf y\cdot\mathbf z$ is undefined: $\mathbf x\cdot\mathbf y$ is a number, and you cannot dot a number with a vector. But $(\mathbf x\cdot\mathbf y)\,\mathbf z$ <i>is</i> fine: it is the number $\mathbf x\cdot\mathbf y$ times the vector $\mathbf z$ (scalar multiplication). Also $(\mathbf x\cdot\mathbf y)\mathbf z \ne \mathbf x(\mathbf y\cdot\mathbf z)$ in general: one points along $\mathbf z$, the other along $\mathbf x$.`],
      ['ck', { k: 'num', q: R`Given $\mathbf x\cdot\mathbf y = 4$ and $\mathbf x\cdot\mathbf x = 9$, find $\mathbf x\cdot(3\mathbf x - 2\mathbf y)$.`, a: 19,
        hint: R`Distribute: $3(\mathbf x\cdot\mathbf x) - 2(\mathbf x\cdot\mathbf y)$.`, sol: R`$3(9) - 2(4) = 27 - 8 = 19$.`,
        miss: [[35, R`The $-2$ stays negative: $27 - 8$, not $27 + 8$.`]] }],
      ['ck', { k: 'choice', q: R`Which expression is a well-defined vector?`, o: [
        [R`$(\mathbf x\cdot\mathbf y)\,\mathbf z$`, true, R`A number times a vector: scalar multiplication.`],
        [R`$\mathbf x\cdot\mathbf y\cdot\mathbf z$`, false, R`After the first dot you hold a number; a number cannot be dotted with $\mathbf z$.`],
        [R`$\mathbf x\cdot\mathbf y$`, false, R`Well defined, but it is a number, not a vector.`]],
        hint: R`Track the type: vector · vector = number.`, sol: R`Only $(\mathbf x\cdot\mathbf y)\mathbf z$ gives a vector.` }]
    ]},
    { id: 'l4', lv: 1, title: 'Length from the dot product', goal: 'Compute the Euclidean length of any vector.', b: [
      ['p', R`The <b>length</b> (or <b>norm</b>) of a vector is how long its arrow is. In 2D this is Pythagoras: $(3, 4)$ has length $\sqrt{9 + 16} = 5$. The dot product of a vector with itself is exactly "sum of squares", so length is its square root.`],
      ['an', R`Walking across a rectangular room diagonally. Three metres along one wall and four along the other: the diagonal is 5. In more dimensions you just keep adding squared legs under the root.`],
      ['rule', 'Euclidean norm', R`$$\|\mathbf x\|_2 = \sqrt{\mathbf x\cdot\mathbf x} = \sqrt{x_1^2 + x_2^2 + \dots + x_n^2}.$$
We often write just $\|\mathbf x\|$. Squaring both sides: $\|\mathbf x\|^2 = \mathbf x\cdot\mathbf x$, a handy form with no root.`],
      ['ex', 'Length in 3D', R`Find $\|(2, -3, 6)\|$.`, [
        R`Squares: $4,\ 9,\ 36$.`,
        R`Sum: $49$.`,
        R`Root: $\sqrt{49} = 7$ ✓.`]],
      ['trap', R`Forgetting the square root. $\mathbf x\cdot\mathbf x = 49$ is the <i>squared</i> length. The length is $7$.`],
      ['ck', { k: 'num', q: R`Find $\|(4, -4, 2)\|$.`, a: 6,
        hint: R`$16 + 16 + 4$, then a square root.`, sol: R`$\sqrt{16 + 16 + 4} = \sqrt{36} = 6$.`,
        miss: [[36, R`That is $\|\mathbf x\|^2$. Take the square root.`], [10, R`That adds the absolute values (the 1-norm, coming soon). The Euclidean length squares first.`], [2, R`Square the entries before adding; $4 - 4 + 2$ lets signs cancel.`]] }]
    ]},
    { id: 'l5', lv: 1, title: 'Scaling and unit vectors', goal: 'Scale lengths with |c| and turn any nonzero vector into a unit vector.', b: [
      ['p', R`Multiplying a vector by $c$ multiplies its length by $|c|$ (the absolute value: lengths are never negative). Dividing a nonzero vector by its own length gives a <b>unit vector</b>: length exactly 1, same direction.`],
      ['an', R`A unit vector is a compass needle: it tells you only the direction. Its length carries no information, so it is set to 1.`],
      ['rule', 'Scaling and normalization', R`$$\|c\mathbf x\| = |c|\,\|\mathbf x\|, \qquad \hat{\mathbf x} = \frac{\mathbf x}{\|\mathbf x\|}\quad(\mathbf x \ne \mathbf 0).$$
$\hat{\mathbf x}$ lies on the same ray from the origin as $\mathbf x$ and has $\|\hat{\mathbf x}\| = 1$. The zero vector <b>cannot</b> be normalized: dividing by $\|\mathbf 0\| = 0$ is undefined, and $\mathbf 0$ has no direction anyway.`],
      ['ex', 'Normalize', R`Normalize $\mathbf x = (3, 4)$.`, [
        R`Length: $\|\mathbf x\| = 5$.`,
        R`Divide each entry: $\hat{\mathbf x} = (3/5, 4/5) = (0.6, 0.8)$.`,
        R`Check: $0.36 + 0.64 = 1$ ✓, so the length is 1.`]],
      ['trap', R`Dividing by the <i>squared</i> length. $\mathbf x/\|\mathbf x\|^2$ points the right way but has length $1/\|\mathbf x\|$, not 1. Also: $\|-3\mathbf x\|$ is $3\|\mathbf x\|$, never negative.`],
      ['ck', { k: 'vec', q: R`Normalize $\mathbf x = (2, -1, 2)$.`, a: [2 / 3, -1 / 3, 2 / 3],
        hint: R`First find $\|\mathbf x\| = \sqrt{4 + 1 + 4}$.`, sol: R`$\|\mathbf x\| = 3$, so $\hat{\mathbf x} = (2/3, -1/3, 2/3)$. Check: $(4 + 1 + 4)/9 = 1$ ✓.`,
        miss: [[[2 / 9, -1 / 9, 2 / 9], R`You divided by $\|\mathbf x\|^2 = 9$. Divide by $\|\mathbf x\| = 3$.`]] }],
      ['ck', { k: 'num', q: R`If $\|\mathbf x\| = 5$, what is $\|-3\mathbf x\|$?`, a: 15,
        hint: R`$\|c\mathbf x\| = |c|\,\|\mathbf x\|$.`, sol: R`$|-3|\cdot 5 = 15$.`,
        miss: [[-15, R`Lengths are never negative: use $|c| = 3$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'What makes something a norm', goal: 'Test a size function against the three norm rules, including the triangle inequality.', b: [
      ['p', R`"Length" can be measured in more than one way. Any function that deserves the name <b>norm</b> must pass three tests. The Euclidean length passes all three. Many tempting alternatives fail one.`],
      ['an', R`A detour is never shorter than the direct road. Going from home to the shop and then to the office cannot beat going straight to the office. That is the triangle inequality.`],
      ['rule', 'Norm axioms', R`A norm $\|\cdot\|$ on a real vector space satisfies, for all vectors $\mathbf x, \mathbf y$ and scalars $c$:<br>1. <b>Positive definite</b>: $\|\mathbf x\| \ge 0$, and $\|\mathbf x\| = 0$ only for $\mathbf x = \mathbf 0$.<br>2. <b>Homogeneous</b>: $\|c\mathbf x\| = |c|\,\|\mathbf x\|$.<br>3. <b>Triangle inequality</b>: $\|\mathbf x + \mathbf y\| \le \|\mathbf x\| + \|\mathbf y\|$.`],
      ['ex', 'Squared length is not a norm', R`Test $f(\mathbf x) = \|\mathbf x\|^2$.`, [
        R`Homogeneity: $f(2\mathbf x) = 4\|\mathbf x\|^2 = 4f(\mathbf x)$, not $2f(\mathbf x)$ ✗.`,
        R`Triangle: take $\mathbf x = \mathbf y = (1, 0)$. Then $f(\mathbf x + \mathbf y) = \|(2,0)\|^2 = 4$, but $f(\mathbf x) + f(\mathbf y) = 2$ ✗.`,
        R`So $\|\mathbf x\|^2$ is useful (no roots!) but it is <b>not</b> a norm.`]],
      ['trap', R`Checking only rule 1. Positivity is the easy one. Most failures happen at homogeneity (wrong power) or the triangle inequality.`],
      ['ck', { k: 'choice', q: R`Which of these is a norm on $\mathbb R^2$?`, o: [
        [R`$f(\mathbf x) = 2\|\mathbf x\|$`, true, R`All three rules survive multiplying a norm by a positive constant.`],
        [R`$f(\mathbf x) = \|\mathbf x\|^2$`, false, R`Fails homogeneity and the triangle inequality (see the example).`],
        [R`$f(\mathbf x) = |x_1|$`, false, R`Fails positive definiteness: $f(0, 5) = 0$ although $(0, 5) \ne \mathbf 0$.`]],
        hint: R`For each, look for a nonzero vector with size 0, or a scaling that comes out wrong.`, sol: R`Only $2\|\mathbf x\|$ passes all three rules.` }]
    ]},
    { id: 'l7', lv: 2, title: 'Other ways to measure size: p-norms', goal: 'Compute the 1-norm, 2-norm and infinity-norm of a vector.', b: [
      ['p', R`The Euclidean length is one member of a family. The <b>$p$-norm</b> takes absolute values, raises them to the power $p$, adds, and takes the $p$-th root. Three members matter most: $p = 1$, $p = 2$ and the limit $p\to\infty$.`],
      ['an', R`Getting across a city. A crow flies straight (2-norm). A taxi must follow the street grid, so it pays for every block east plus every block north (1-norm). A chess king moves diagonally for free, so only the longer leg counts (infinity-norm).`],
      ['rule', 'p-norms', R`$$\|\mathbf v\|_p = \Big(\sum_i |v_i|^p\Big)^{1/p}\ \ (1 \le p \lt \infty), \qquad \|\mathbf v\|_\infty = \max_i |v_i|.$$
• $p = 1$: $\|\mathbf v\|_1 = \sum |v_i|$ (Manhattan, taxicab).<br>• $p = 2$: Euclidean.<br>• $p = \infty$: largest absolute entry (Chebyshev, max norm).`],
      ['viz', 'pnorm2d', 'Move the p slider. The blue shape is every point with the same p-size as v: a diamond for p = 1, a circle for p = 2, a square for p = ∞.', { p: 1, v: [3, 2] }],
      ['ex', 'All three', R`Find $\|\mathbf v\|_1, \|\mathbf v\|_2, \|\mathbf v\|_\infty$ for $\mathbf v = (3, -4, 1)$.`, [
        R`Absolute values: $3, 4, 1$.`,
        R`$\|\mathbf v\|_1 = 3 + 4 + 1 = 8$.`,
        R`$\|\mathbf v\|_2 = \sqrt{9 + 16 + 1} = \sqrt{26} \approx 5.10$.`,
        R`$\|\mathbf v\|_\infty = \max(3, 4, 1) = 4$. Notice $4 \le 5.10 \le 8$ ✓ (always true: more on that soon).`]],
      ['trap', R`Skipping the absolute values. For $(3, -4, 1)$ the 1-norm is $8$, not $3 - 4 + 1 = 0$. A size can never be zero for a nonzero vector.`],
      ['ck', { k: 'vec', q: R`For $\mathbf v = (-6, 2, 3)$ give $\|\mathbf v\|_1$, $\|\mathbf v\|_2$ and $\|\mathbf v\|_\infty$.`, a: [11, 7, 6], l: ['1-norm', '2-norm', '∞-norm'],
        hint: R`Absolute values first: $6, 2, 3$.`, sol: R`$\|\mathbf v\|_1 = 6 + 2 + 3 = 11$; $\ \|\mathbf v\|_2 = \sqrt{36 + 4 + 9} = 7$; $\ \|\mathbf v\|_\infty = 6$.`,
        miss: [[[-1, 7, 3], R`You skipped the absolute values in the 1-norm and the max. Use $|{-6}| = 6$.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Distance is the norm of a difference', goal: 'Compute Manhattan, Euclidean and Chebyshev distances between two points.', b: [
      ['p', R`To measure how far apart two points are, subtract them to get the <b>displacement</b> (the arrow from one to the other), then take its norm. Every norm gives its own distance.`],
      ['an', R`Your phone's map gives two different "distances" between the same two places: one as the crow flies, one along the roads. Same displacement, different ruler.`],
      ['rule', 'Distance from a norm', R`$$d_p(\mathbf a, \mathbf b) = \|\mathbf a - \mathbf b\|_p.$$
$p = 1$: Manhattan distance. $p = 2$: Euclidean distance. $p = \infty$: Chebyshev distance. Because $\|-\mathbf v\| = \|\mathbf v\|$, the order of subtraction does not matter.`],
      ['viz', 'pnorm2d', 'Drag point a (purple) and point b (orange). The blue shape shows every point at the same p-distance from a as b. Change p to switch rulers.', { dist: true, c: [-2, -1], v: [1, 3], p: 2 }],
      ['ex', 'Three rulers', R`Find all three distances between $\mathbf a = (1, 2)$ and $\mathbf b = (4, -2)$.`, [
        R`Displacement: $\mathbf a - \mathbf b = (-3, 4)$.`,
        R`$d_1 = 3 + 4 = 7$, $\ d_2 = \sqrt{9 + 16} = 5$, $\ d_\infty = \max(3, 4) = 4$.`,
        R`Order check: $4 \le 5 \le 7$ ✓.`]],
      ['trap', R`Taking norms of the points separately and subtracting: $\|\mathbf a\| - \|\mathbf b\|$ is <b>not</b> the distance. Two different points on the same circle around the origin have equal norms but are not at distance 0.`],
      ['ck', { k: 'vec', q: R`For $\mathbf a = (2, -1, 0)$ and $\mathbf b = (-1, 3, 2)$, give $d_1$, $d_2$ and $d_\infty$ (2 decimals are fine).`, a: [9, Math.sqrt(29), 4], l: ['d₁', 'd₂', 'd∞'],
        hint: R`$\mathbf a - \mathbf b = (3, -4, -2)$.`, sol: R`$d_1 = 3 + 4 + 2 = 9$; $\ d_2 = \sqrt{9 + 16 + 4} = \sqrt{29} \approx 5.39$; $\ d_\infty = 4$.`,
        miss: [[[-3, Math.sqrt(29), 3], R`Take absolute values of $(3, -4, -2)$ before adding or taking the max.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Below p = 1 it breaks', goal: 'Show that the p-formula with p below 1 violates the triangle inequality.', b: [
      ['p', R`The $p$-formula can be typed for any $p > 0$, but only $p \ge 1$ gives a norm. For $p \lt 1$ the "unit ball" (all points of size at most 1) caves inward, and the triangle inequality fails.`],
      ['an', R`A shortcut that costs more than the detour. With $p \lt 1$, walking diagonally is penalized so much that going east-then-north is "shorter" than the straight diagonal. A ruler like that cannot be trusted.`],
      ['rule', 'Only p ≥ 1', R`For $0 \lt p \lt 1$, $f(\mathbf v) = (\sum |v_i|^p)^{1/p}$ is positive and homogeneous but breaks the triangle inequality, so it is <b>not</b> a norm. The unit ball of a true norm is always <b>convex</b> (the segment between two points of the ball stays in the ball).`],
      ['viz', 'pnorm2d', 'At p = 0.5 the blue shape is a star with curved-in sides. Slide p up to 1 and watch it straighten into the diamond.', { p: 0.5, v: [2, 2] }],
      ['ex', 'A counterexample', R`Use $p = \tfrac12$ with $\mathbf x = (1, 0)$ and $\mathbf y = (0, 1)$.`, [
        R`$f(\mathbf x) = (1^{1/2})^2 = 1$ and $f(\mathbf y) = 1$, so $f(\mathbf x) + f(\mathbf y) = 2$.`,
        R`$f(\mathbf x + \mathbf y) = f(1, 1) = (1^{1/2} + 1^{1/2})^2 = 2^2 = 4$.`,
        R`$4 > 2$ ✗: the triangle inequality fails.`]],
      ['trap', R`Forgetting the outer power $1/p$. With $p = \tfrac12$ you take square roots inside and then <i>square</i> the sum at the end.`],
      ['ck', { k: 'num', q: R`With $p = \tfrac12$, compute $f(1, 4) = \big(|1|^{1/2} + |4|^{1/2}\big)^{2}$.`, a: 9,
        hint: R`$\sqrt1 + \sqrt4$, then square.`, sol: R`$(1 + 2)^2 = 9$.`,
        miss: [[3, R`You stopped before the outer power. Raise $1 + 2$ to the power $1/p = 2$.`], [5, R`Take square roots of the entries first: $\sqrt 1 + \sqrt 4 = 3$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Comparing the norms', goal: 'Use the standard inequalities between the 1-, 2- and infinity-norms.', b: [
      ['p', R`On $\mathbb R^n$ the three main norms never disagree by more than a fixed factor depending on $n$. The max norm is the smallest, the 1-norm the largest, and the gaps are controlled by $\sqrt n$ and $n$.`],
      ['an', R`Three bathroom scales that read in different units. You cannot get the exact reading of one from another, but if one says "tiny" the others cannot say "huge".`],
      ['rule', 'Norm inequalities on ℝⁿ', R`$$\|\mathbf v\|_\infty \le \|\mathbf v\|_2 \le \|\mathbf v\|_1 \le \sqrt n\,\|\mathbf v\|_2 \le n\,\|\mathbf v\|_\infty.$$
The step $\|\mathbf v\|_1 \le \sqrt n\|\mathbf v\|_2$ is Cauchy–Schwarz (chapter 3) applied to $(|v_1|, \dots, |v_n|)$ and $(1, \dots, 1)$. Equality holds for the all-ones vector.`],
      ['ex', 'All ones', R`Check every inequality for $\mathbf v = (1, 1, 1, 1)$ in $\mathbb R^4$.`, [
        R`$\|\mathbf v\|_\infty = 1$, $\|\mathbf v\|_2 = 2$, $\|\mathbf v\|_1 = 4$.`,
        R`$\sqrt4\,\|\mathbf v\|_2 = 4$ and $4\|\mathbf v\|_\infty = 4$.`,
        R`$1 \le 2 \le 4 \le 4 \le 4$ ✓: the right-hand inequalities are tight here.`]],
      ['trap', R`Expecting the 1-norm to be the smallest because "1 is the smallest $p$". It is the other way round: a larger $p$ gives a smaller (or equal) norm.`],
      ['ck', { k: 'num', q: R`In $\mathbb R^9$, a vector has $\|\mathbf v\|_2 = 1$. What is the largest possible value of $\|\mathbf v\|_1$?`, a: 3,
        hint: R`$\|\mathbf v\|_1 \le \sqrt n\,\|\mathbf v\|_2$, with equality when all $|v_i|$ are equal.`, sol: R`$\sqrt 9 \cdot 1 = 3$, reached by $\mathbf v = (\tfrac13, \dots, \tfrac13)$: nine entries of $1/3$ have 1-norm $3$ and 2-norm $\sqrt{9/9} = 1$ ✓.`,
        miss: [[9, R`You used the factor $n = 9$. Against the 2-norm the factor is $\sqrt n = 3$.`], [1, R`$\|\mathbf v\|_1$ can be larger than $\|\mathbf v\|_2$. Spread the mass equally over all 9 entries.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Metrics: the rules for distance', goal: 'Test a distance function against the three metric axioms.', b: [
      ['p', R`A <b>metric</b> is any rule $d$ that gives a distance between two points. A norm measures one vector; it <b>induces</b> a metric via $d(\mathbf a, \mathbf b) = \|\mathbf a - \mathbf b\|$. But metrics are more general: they do not need vectors at all (for example, distances between words or graphs).`],
      ['an', R`Road distance between cities. It is never negative, it is zero only from a city to itself, it is the same both ways, and going via a third city cannot make the trip shorter.`],
      ['rule', 'Metric requirements', R`For all points $a, b, c$:<br>1. $d(a, b) \ge 0$, and $d(a, b) = 0 \iff a = b$.<br>2. Symmetry: $d(a, b) = d(b, a)$.<br>3. Triangle inequality: $d(a, c) \le d(a, b) + d(b, c)$.`],
      ['ex', 'Squared distance fails', R`Is $d(x, y) = (x - y)^2$ a metric on $\mathbb R$?`, [
        R`Rules 1 and 2 hold: squares are $\ge 0$, zero only when $x = y$, and $(x - y)^2 = (y - x)^2$.`,
        R`Triangle: $d(0, 2) = 4$, but $d(0, 1) + d(1, 2) = 1 + 1 = 2$.`,
        R`$4 > 2$ ✗. Not a metric. (This is why "squared error" is a loss, not a distance.)`]],
      ['trap', R`Assuming every metric comes from a norm. The <b>discrete metric</b> ($d = 0$ if $a = b$, else $1$) is a valid metric, but no norm gives it: a norm-distance doubles when you double the displacement.`],
      ['ck', { k: 'choice', q: R`Which of these is <b>not</b> a metric on $\mathbb R$?`, o: [
        [R`$d(x, y) = (x - y)^2$`, true, R`Fails the triangle inequality, e.g. $d(0, 2) = 4 > d(0,1) + d(1,2) = 2$.`],
        [R`$d(x, y) = 2|x - y|$`, false, R`A positive multiple of a metric is a metric.`],
        [R`$d(x, y) = 0$ if $x = y$, else $1$`, false, R`The discrete metric passes all three rules (check the triangle: the right side is at least 1 whenever $a \ne c$).`]],
        hint: R`Test the triangle inequality with points $0, 1, 2$.`, sol: R`Only the squared difference fails.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Units change who is nearest', goal: 'Explain why rescaling one coordinate can change nearest-neighbour answers.', b: [
      ['p', R`In machine learning, data points are vectors of <b>features</b> (size, age, price…). Algorithms such as k-nearest neighbours and k-means decide everything by distances. If one feature is measured in large units, it dominates the distance and the others barely count.`],
      ['an', R`Judging how similar two people are by height in millimetres and age in decades. A 10 mm height difference swamps a 30-year age gap. Change height to metres and the verdict flips.`],
      ['rule', 'Scale matters', R`Rescaling a single coordinate changes distances unequally, so the <b>nearest point can change</b>. Moves that do <b>not</b> change Euclidean nearest neighbours: translating every point, rotating or reflecting every point (chapter 4), or scaling <i>all</i> coordinates by the same factor. That is why data are usually <b>standardized</b> (each feature shifted to mean 0 and divided by its standard deviation) before distance-based learning.`],
      ['ex', 'Houses', R`Query house $q = (100\ \text{m}^2, 3\ \text{rooms})$. Candidates $A = (110, 3)$ and $B = (101, 6)$.`, [
        R`In m²: $q - A = (-10, 0)$, distance $10$. $\ q - B = (-1, -3)$, distance $\sqrt{10} \approx 3.16$. Nearest: $B$.`,
        R`Measure size in tens of m² instead: $q = (10, 3)$, $A = (11, 3)$, $B = (10.1, 6)$.`,
        R`Now $\|q - A\| = 1$ and $\|q - B\| = \sqrt{0.01 + 9} \approx 3.00$. Nearest: $A$.`,
        R`Same houses, different units, different answer ✓. The metric and coordinate scales are part of the model.`]],
      ['trap', R`Believing distance-based methods are "unit-free". They are not; only the ranking-preserving changes listed above are safe.`],
      ['ck', { k: 'choice', q: R`Which change can alter which point is the Euclidean nearest neighbour of a query?`, o: [
        [R`Measuring one feature in different units`, true, R`It stretches one axis only, changing distances unequally.`],
        [R`Adding the same vector to every point and the query`, false, R`A translation leaves every displacement, so every distance, unchanged.`],
        [R`Rotating every point and the query by the same rotation`, false, R`Rotations preserve all Euclidean distances (chapter 4).`],
        [R`Multiplying every coordinate of everything by 2`, false, R`Every distance doubles, so the ranking is unchanged.`]],
        hint: R`Which move changes distances by different factors?`, sol: R`Only rescaling one feature changes distances unequally.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Norms in machine learning', goal: 'Connect the shape of the 1-, 2- and infinity-balls to sparsity, weight decay and adversarial attacks.', b: [
      ['p', R`Norms appear everywhere in ML as penalties and budgets. Their unit-ball shapes explain their behaviour.<br>• <b>L2 penalty</b> (ridge, weight decay): add $\lambda\|\mathbf w\|_2^2$ to the loss. It shrinks all weights smoothly.<br>• <b>L1 penalty</b> (lasso): add $\lambda\|\mathbf w\|_1$. The diamond has sharp corners on the axes, so the optimum often lands on a corner, where some weights are <b>exactly zero</b>: a sparse model.<br>• <b>$\ell_\infty$ budget</b>: an adversarial attack may change every pixel by at most $\varepsilon$, i.e. $\|\boldsymbol\delta\|_\infty \le \varepsilon$.`],
      ['an', R`Inflating a balloon until it touches a tilted wall. A round balloon (L2) touches at some generic spot. A balloon shaped like a diamond (L1) almost always touches with a corner first, and corners sit on the axes.`],
      ['rule', 'Budgets convert between norms', R`From the inequalities of lesson 10: if $\|\boldsymbol\delta\|_\infty \le \varepsilon$ in $\mathbb R^n$, then $\|\boldsymbol\delta\|_2 \le \sqrt n\,\varepsilon$ and $\|\boldsymbol\delta\|_1 \le n\varepsilon$. A perturbation invisible pixel by pixel can still be large in Euclidean size when $n$ is big.`],
      ['ex', 'A tiny attack that is not tiny', R`A $28\times28$ image has $n = 784$ pixels. An attack changes each by at most $\varepsilon = 0.01$.`, [
        R`Max norm: at most $0.01$ per pixel.`,
        R`Euclidean size: at most $\sqrt{784}\times 0.01 = 28\times0.01 = 0.28$.`,
        R`1-norm: at most $784\times 0.01 = 7.84$. Same perturbation, three very different "sizes" ✓.`]],
      ['trap', R`Thinking an L2 penalty makes weights exactly zero. It makes them small. Exact zeros come from the corners of the L1 ball.`],
      ['ck', { k: 'num', q: R`An attack on a $10\,000$-dimensional input changes every entry by exactly $\pm0.02$. What is $\|\boldsymbol\delta\|_2$?`, a: 2,
        hint: R`$\sqrt{\sum \delta_i^2} = \sqrt{n}\cdot 0.02$.`, sol: R`$\sqrt{10\,000\times 0.0004} = \sqrt 4 = 2$.`,
        miss: [[200, R`That is the 1-norm $n\varepsilon$. The 2-norm grows only like $\sqrt n$.`], [0.02, R`That is the max norm. Square, add all $10\,000$ entries, then take the root.`]] }]
    ]}
  ],
  practice: [
    [1, R`Compute $(1, 0, -2, 3)\cdot(2, 5, 1, -1)$. Is the angle acute, right or obtuse?`, R`Four products, then add. Only the sign decides the angle type.`, R`$2 + 0 - 2 - 3 = -3 \lt 0$, so the angle is obtuse.`],
    [1, R`Normalize $(1, -2, 2)$ and verify your answer has length 1.`, R`Length first.`, R`$\|(1, -2, 2)\| = \sqrt{1 + 4 + 4} = 3$, so the unit vector is $(1/3, -2/3, 2/3)$. Check: $(1 + 4 + 4)/9 = 1$ ✓.`],
    [2, R`Given $\|\mathbf x\| = 3$, $\|\mathbf y\| = 5$ and $\mathbf x\cdot\mathbf y = -4$, find $\|2\mathbf x + \mathbf y\|$.`, R`Expand $(2\mathbf x + \mathbf y)\cdot(2\mathbf x + \mathbf y)$.`, R`$\|2\mathbf x + \mathbf y\|^2 = 4\|\mathbf x\|^2 + 4\,\mathbf x\cdot\mathbf y + \|\mathbf y\|^2 = 36 - 16 + 25 = 45$, so $\|2\mathbf x + \mathbf y\| = \sqrt{45} = 3\sqrt5 \approx 6.71$.`],
    [2, R`Find $d_1, d_2, d_\infty$ between $(1, 1, 1, 1)$ and $(3, -1, 1, 0)$.`, R`Displacement first, then absolute values.`, R`Difference $(-2, 2, 0, 1)$. $d_1 = 2 + 2 + 0 + 1 = 5$, $\ d_2 = \sqrt{4 + 4 + 0 + 1} = 3$, $\ d_\infty = 2$.`],
    [2, R`For which values of $c$ does $(1, c, 2)$ have length 3? Can it ever have length 1?`, R`Square both sides.`, R`$1 + c^2 + 4 = 9 \Rightarrow c = \pm 2$. Length 1 would need $5 + c^2 = 1$, i.e. $c^2 = -4$: impossible. Its length is always at least $\sqrt5$.`],
    [3, R`Prove: if $\mathbf x\cdot\mathbf y = 0$ for every $\mathbf y \in \mathbb R^n$, then $\mathbf x = \mathbf 0$. Deduce that if $\mathbf x\cdot\mathbf z = \mathbf y\cdot\mathbf z$ for every $\mathbf z$, then $\mathbf x = \mathbf y$.`, R`You may choose $\mathbf y$. Choose a clever one.`, R`Take $\mathbf y = \mathbf x$: then $\mathbf x\cdot\mathbf x = 0$, and a self-product is zero only for $\mathbf 0$. For the second claim, linearity gives $(\mathbf x - \mathbf y)\cdot\mathbf z = 0$ for all $\mathbf z$, so $\mathbf x - \mathbf y = \mathbf 0$.`],
    [3, R`Show that $f(\mathbf x) = |x_1| + 2|x_2|$ is a norm on $\mathbb R^2$ and sketch its unit ball.`, R`Check the three rules one at a time; the triangle rule follows from $|a + b| \le |a| + |b|$ for numbers.`, R`(1) A sum of nonnegatives, zero only when $x_1 = x_2 = 0$. (2) $f(c\mathbf x) = |c||x_1| + 2|c||x_2| = |c| f(\mathbf x)$. (3) $f(\mathbf x + \mathbf y) = |x_1 + y_1| + 2|x_2 + y_2| \le |x_1| + |y_1| + 2|x_2| + 2|y_2| = f(\mathbf x) + f(\mathbf y)$. The unit ball is a diamond with corners $(\pm1, 0)$ and $(0, \pm\tfrac12)$: squashed vertically because the second coordinate costs double.`],
    [3, R`Prove $\|\mathbf v\|_\infty \le \|\mathbf v\|_2 \le \|\mathbf v\|_1$ for every $\mathbf v \in \mathbb R^n$.`, R`For the first, the biggest square is one of the squares. For the second, square $\|\mathbf v\|_1$ and expand.`, R`Let $m = \max|v_i|$. Then $\|\mathbf v\|_2^2 = \sum v_i^2 \ge m^2$, so $\|\mathbf v\|_2 \ge m$. Next $\|\mathbf v\|_1^2 = (\sum|v_i|)^2 = \sum v_i^2 + \sum_{i\ne j}|v_i||v_j| \ge \sum v_i^2 = \|\mathbf v\|_2^2$, since the cross terms are nonnegative.`],
    [4, R`Show that $\|\mathbf v\|_p \to \|\mathbf v\|_\infty$ as $p \to \infty$, for any fixed $\mathbf v \in \mathbb R^n$.`, R`Squeeze $\sum|v_i|^p$ between $m^p$ and $n\,m^p$, where $m = \max|v_i|$.`, R`$m^p \le \sum|v_i|^p \le n\,m^p$. Take $p$-th roots: $m \le \|\mathbf v\|_p \le n^{1/p} m$. As $p\to\infty$, $n^{1/p} \to 1$, so $\|\mathbf v\|_p \to m = \|\mathbf v\|_\infty$. This is why the max norm is written $\|\cdot\|_\infty$.`],
    [4, R`Show that for $p = \tfrac12$ the set $\{\mathbf v \in \mathbb R^2 : f(\mathbf v) \le 1\}$ is not convex, and explain why the unit ball of every genuine norm must be convex.`, R`Use the midpoint of $(1, 0)$ and $(0, 1)$. For a true norm, estimate $\|t\mathbf x + (1-t)\mathbf y\|$ with the triangle inequality.`, R`Both $(1, 0)$ and $(0, 1)$ have $f = 1$, but the midpoint has $f(\tfrac12, \tfrac12) = (2\sqrt{1/2})^2 = (\sqrt2)^2 = 2 > 1$, so it lies outside: not convex. For a real norm with $\|\mathbf x\|, \|\mathbf y\| \le 1$ and $0 \le t \le 1$: $\|t\mathbf x + (1-t)\mathbf y\| \le t\|\mathbf x\| + (1-t)\|\mathbf y\| \le 1$, using the triangle inequality then homogeneity. So convexity of the ball is equivalent to the triangle inequality (given the other two rules).`],
    [4, R`A k-nearest-neighbour model uses features (income in dollars, age in years). Explain precisely what goes wrong, and show that standardizing each feature cannot change the answer of a model that uses only <i>one</i> feature.`, R`Income differences are in the thousands; age differences in the tens. With one feature, distance is $|x - y|$ times a constant.`, R`With raw units, $d^2 = (\Delta\text{income})^2 + (\Delta\text{age})^2$ is almost entirely income, so age is ignored. Standardizing divides each feature by its spread, so both contribute comparably. With a single feature, standardizing maps $x \mapsto (x - \mu)/\sigma$, so every distance becomes $|x - y|/\sigma$: all distances are divided by the same $\sigma > 0$ and the ranking of neighbours is unchanged.`]
  ]
});
}
