{
COURSE.push({
  id: 'c5', num: '5', title: 'Projections and closest points',
  blurb: 'Drop a perpendicular to find the closest point on a line or subspace. Orthogonal bases make it a sum; any basis works through the normal equations. Fanout 6.3, first part.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Projecting onto a line', goal: 'Compute the projection of a vector onto the line through a nonzero vector a.', b: [
      ['p', R`The <b>projection</b> of $\mathbf b$ onto the line through $\mathbf a$ is the point $\mathbf p$ on that line closest to $\mathbf b$. It is the shadow of $\mathbf b$ when light falls perpendicular to the line. It is a multiple of $\mathbf a$, and the multiplier is a ratio of two dot products.`],
      ['an', R`At noon the sun is straight overhead and a stick leaning in the ground casts its shadow on the flat field. The shadow is the projection, and the stick-to-shadow line is vertical, at a right angle to the ground.`],
      ['rule', 'Projection onto a line', R`For $\mathbf a \ne \mathbf 0$ (standard dot product in $\mathbb R^n$):
$$\mathbf p = \frac{\mathbf b\cdot\mathbf a}{\mathbf a\cdot\mathbf a}\,\mathbf a.$$
The <b>coefficient</b> $\dfrac{\mathbf b\cdot\mathbf a}{\mathbf a\cdot\mathbf a}$ is a scalar; $\mathbf p$ is a vector. The denominator is the <b>squared</b> norm $\|\mathbf a\|^2$.`],
      ['viz', 'dot2d', 'Drag b and watch its shadow p slide along the line. Drag a along its own line (longer, shorter, even reversed): p does not move.', { a: [4, 1], b: [2, 3], proj: true }],
      ['ex', 'A clean projection', R`Project $\mathbf b = (3, 1)$ onto $\mathbf a = (1, 1)$.`, [
        R`$\mathbf b\cdot\mathbf a = 4$, $\ \mathbf a\cdot\mathbf a = 2$.`,
        R`Coefficient $4/2 = 2$, so $\mathbf p = 2(1, 1) = (2, 2)$.`,
        R`Check: $\mathbf b - \mathbf p = (1, -1)$ and $(1, -1)\cdot(1, 1) = 0$ ✓ perpendicular.`]],
      ['trap', R`Dividing by $\|\mathbf a\|$ instead of $\|\mathbf a\|^2$. One factor of $\|\mathbf a\|$ normalizes the direction, and the other turns $\mathbf b\cdot\mathbf a$ into a length along it: you need both.`],
      ['ck', { k: 'vec', q: R`Project $\mathbf b = (1, 2, 3)$ onto $\mathbf a = (1, 1, 1)$.`, a: [2, 2, 2],
        hint: R`$\mathbf b\cdot\mathbf a = 6$, $\mathbf a\cdot\mathbf a = 3$.`, sol: R`$\mathbf p = \tfrac63(1, 1, 1) = (2, 2, 2)$.`,
        miss: [[[6, 6, 6], R`Divide by $\mathbf a\cdot\mathbf a = 3$.`], [[2 * Math.sqrt(3), 2 * Math.sqrt(3), 2 * Math.sqrt(3)], R`Divide by $\|\mathbf a\|^2 = 3$, not by $\|\mathbf a\| = \sqrt3$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Residual and distance to a line', goal: 'Find the residual, check it is perpendicular, and compute the distance to the line.', b: [
      ['p', R`What is left after projecting, $\mathbf r = \mathbf b - \mathbf p$, is the <b>residual</b> (or error). It is always perpendicular to the line. Its length is the shortest distance from $\mathbf b$ to the line.`],
      ['an', R`The shortest path from a point to a straight road meets the road at a right angle. Any slanted path is longer.`],
      ['rule', 'Residual and distance', R`$$\mathbf r = \mathbf b - \mathbf p, \qquad \mathbf r\cdot\mathbf a = 0, \qquad \operatorname{dist}(\mathbf b, \operatorname{span}\{\mathbf a\}) = \|\mathbf r\|.$$
So $\mathbf b = \mathbf p + \mathbf r$ splits $\mathbf b$ into a part along $\mathbf a$ and a part perpendicular to it (the decomposition of chapter 3).`],
      ['ex', 'Distance from a point to a line', R`Distance from $\mathbf b = (2, 3)$ to the line through $\mathbf a = (4, 0)$.`, [
        R`$\mathbf p = \tfrac{8}{16}(4, 0) = (2, 0)$.`,
        R`$\mathbf r = (0, 3)$; check $\mathbf r\cdot\mathbf a = 0$ ✓.`,
        R`Distance $= \|\mathbf r\| = 3$ ✓ (the height above the $x$-axis, as expected).`]],
      ['trap', R`Reporting $\|\mathbf p\|$ as the distance. $\|\mathbf p\|$ is how far the shadow is from the origin; the distance to the line is $\|\mathbf b - \mathbf p\|$.`],
      ['ck', { k: 'num', q: R`Distance from $\mathbf b = (1, 2, 3)$ to the line through $(1, 1, 1)$ (2 decimals).`, a: Math.SQRT2,
        hint: R`You found $\mathbf p = (2, 2, 2)$ in lesson 1.`, sol: R`$\mathbf r = (-1, 0, 1)$, $\|\mathbf r\| = \sqrt2 \approx 1.41$.`,
        miss: [[Math.sqrt(12), R`That is $\|\mathbf p\|$. The distance is the length of $\mathbf b - \mathbf p$.`], [2, R`That is $\|\mathbf r\|^2$. Take the root.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Coefficient, component and vector', goal: 'Distinguish the projection coefficient, the signed scalar component and the projection vector.', b: [
      ['p', R`Three related quantities are easy to mix up. The <b>coefficient</b> tells you how many copies of $\mathbf a$ make $\mathbf p$. The <b>signed scalar component</b> tells you the signed length of $\mathbf p$. The <b>projection</b> $\mathbf p$ is the vector itself. Only the last two are independent of how long $\mathbf a$ is.`],
      ['an', R`"The shadow is 3 sticks long" (coefficient, depends on the stick) versus "the shadow is 6 m long" (component, a real length) versus the shadow itself (the vector).`],
      ['rule', 'Three quantities', R`<table class="t"><tr><th>Quantity</th><th>Formula</th><th>Changes if a is rescaled?</th></tr><tr><td>coefficient</td><td>$\dfrac{\mathbf b\cdot\mathbf a}{\|\mathbf a\|^2}$</td><td>yes</td></tr><tr><td>signed component</td><td>$\dfrac{\mathbf b\cdot\mathbf a}{\|\mathbf a\|}$</td><td>only its sign, if $\mathbf a$ is reversed</td></tr><tr><td>projection</td><td>$\dfrac{\mathbf b\cdot\mathbf a}{\|\mathbf a\|^2}\mathbf a$</td><td>no</td></tr></table>
Replacing $\mathbf a$ by $c\mathbf a$ ($c \ne 0$) leaves $\mathbf p$ unchanged. Projecting onto the zero subspace gives $\mathbf p = \mathbf 0$.`],
      ['ex', 'All three', R`$\mathbf b = (3, 4)$, $\mathbf a = (0, 2)$.`, [
        R`$\mathbf b\cdot\mathbf a = 8$, $\|\mathbf a\| = 2$.`,
        R`Coefficient $8/4 = 2$. Signed component $8/2 = 4$.`,
        R`Projection $2(0, 2) = (0, 4)$, whose length is the component $4$ ✓.`]],
      ['trap', R`Thinking the coefficient is "the length of the shadow". It is a count of copies of $\mathbf a$, and doubling $\mathbf a$ halves it.`],
      ['ck', { k: 'num', q: R`$\mathbf b = (2, 6)$, $\mathbf a = (0, 3)$. Find the signed scalar component of $\mathbf b$ along $\mathbf a$.`, a: 6,
        hint: R`$\mathbf b\cdot\mathbf a/\|\mathbf a\|$.`, sol: R`$18/3 = 6$. (The coefficient is $18/9 = 2$, and $\mathbf p = (0, 6)$.)`,
        miss: [[2, R`That is the coefficient $\mathbf b\cdot\mathbf a/\|\mathbf a\|^2$. Divide by $\|\mathbf a\|$ only once.`], [18, R`Divide the dot product by $\|\mathbf a\| = 3$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Line projection as a matrix', goal: 'Build the projection matrix onto a line and use it.', b: [
      ['p', R`Projecting is a linear operation, so it has a matrix. Rewrite $\mathbf p = \mathbf a\dfrac{\mathbf a^{\mathsf T}\mathbf b}{\mathbf a^{\mathsf T}\mathbf a}$: the numerator $\mathbf a\mathbf a^{\mathsf T}$ is an $n\times n$ matrix (a column times a row), the denominator is one positive number.`],
      ['an', R`A cookie cutter for shadows. Build it once from $\mathbf a$, then press it onto any $\mathbf b$ to get its shadow.`],
      ['rule', 'Projection matrix onto a line', R`$$P_L = \frac{\mathbf a\mathbf a^{\mathsf T}}{\mathbf a^{\mathsf T}\mathbf a}, \qquad \mathbf p = P_L\mathbf b.$$
For a unit vector $\mathbf a$, the denominator is 1: $P_L = \mathbf a\mathbf a^{\mathsf T}$. $P_L$ has rank 1, is symmetric, and $P_L^2 = P_L$.`],
      ['ex', 'Build and use', R`$\mathbf a = (1, 2)$.`, [
        R`$\mathbf a\mathbf a^{\mathsf T} = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$, $\mathbf a^{\mathsf T}\mathbf a = 5$.`,
        R`$P_L = \tfrac15\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.`,
        R`$P_L(5, 0) = (1, 2)$. Check with the formula: $\tfrac{5}{5}(1, 2)$ ✓.`]],
      ['trap', R`Writing $\mathbf a^{\mathsf T}\mathbf a$ in the numerator. $\mathbf a^{\mathsf T}\mathbf a$ is a number (the squared length); $\mathbf a\mathbf a^{\mathsf T}$ is the matrix.`],
      ['ck', { k: 'vec', q: R`Give the entries of $P_L$ for $\mathbf a = (2, 1)$.`, a: [0.8, 0.4, 0.4, 0.2], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`$\mathbf a\mathbf a^{\mathsf T} = \begin{bmatrix} 4 & 2 \\ 2 & 1 \end{bmatrix}$, divided by $5$.`, sol: R`$P_L = \begin{bmatrix} 0.8 & 0.4 \\ 0.4 & 0.2 \end{bmatrix}$. Check: trace $= 1$ (the rank), and $P_L\mathbf a = \mathbf a$ ✓.`,
        miss: [[[4, 2, 2, 1], R`Divide by $\mathbf a^{\mathsf T}\mathbf a = 5$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Coordinates in an orthogonal basis', goal: 'Find coordinates in an orthogonal basis with one dot product per coordinate.', b: [
      ['p', R`Normally, finding the coordinates of $\mathbf x$ in a basis means solving a linear system. If the basis is <b>orthogonal</b>, each coordinate is found on its own: project $\mathbf x$ onto each basis direction. The pieces never interfere.`],
      ['an', R`Reading a position off perpendicular rulers. Each ruler reads its own number; sliding along one does not change the reading on the other. Slanted rulers would interfere.`],
      ['rule', 'Orthogonal coordinates', R`If $\mathcal B = (\mathbf a_1, \dots, \mathbf a_k)$ is an orthogonal basis of $W$ (nonzero, pairwise orthogonal) and $\mathbf x \in W$:
$$[\mathbf x]_{\mathcal B} = (c_1, \dots, c_k)^{\mathsf T}, \qquad c_j = \frac{\langle \mathbf x, \mathbf a_j\rangle}{\langle \mathbf a_j, \mathbf a_j\rangle}, \qquad \mathbf x = \sum_j c_j\mathbf a_j.$$
If $\mathbf x \notin W$, the same sum gives the projection of $\mathbf x$ onto $W$ instead.`],
      ['ex', 'Coordinates in ℝ²', R`$\mathbf a_1 = (1, 1)$, $\mathbf a_2 = (1, -1)$, $\mathbf x = (5, 1)$.`, [
        R`$c_1 = \dfrac{5 + 1}{2} = 3$, $\ c_2 = \dfrac{5 - 1}{2} = 2$.`,
        R`$[\mathbf x]_{\mathcal B} = (3, 2)$.`,
        R`Check: $3(1, 1) + 2(1, -1) = (5, 1)$ ✓.`]],
      ['trap', R`Using this shortcut with a non-orthogonal basis. For $\mathbf a_1 = (1, 0)$, $\mathbf a_2 = (1, 1)$ and $\mathbf x = (0, 1)$, the "dot product coordinates" are $0$ and $\tfrac12$, but $0\mathbf a_1 + \tfrac12\mathbf a_2 = (\tfrac12, \tfrac12) \ne \mathbf x$. The true coordinates are $(-1, 1)$.`],
      ['ck', { k: 'vec', q: R`Basis $\mathbf a_1 = (1, 1, 0)$, $\mathbf a_2 = (1, -1, 0)$, $\mathbf a_3 = (0, 0, 1)$. Find $[\mathbf x]_{\mathcal B}$ for $\mathbf x = (3, 1, 2)$.`, a: [2, 1, 2], l: ['c₁', 'c₂', 'c₃'],
        hint: R`$c_j = \mathbf x\cdot\mathbf a_j/\mathbf a_j\cdot\mathbf a_j$; the first two denominators are 2.`, sol: R`$c_1 = 4/2 = 2$, $c_2 = 2/2 = 1$, $c_3 = 2/1 = 2$. Check: $2(1,1,0) + 1(1,-1,0) + 2(0,0,1) = (3, 1, 2)$ ✓.`,
        miss: [[[4, 2, 2], R`Divide by $\mathbf a_j\cdot\mathbf a_j$ (which is 2 for the first two).`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Orthonormal coordinates and Parseval', goal: 'Read coordinates as dot products in an orthonormal basis and compute norms from coordinates.', b: [
      ['p', R`With an <b>orthonormal</b> basis the denominators are all 1, so each coordinate is a single dot product. And the length of $\mathbf x$ can be computed from its coordinates exactly like from standard coordinates: Pythagoras in the new axes.`],
      ['an', R`Turning your head does not change how far away the door is. In any orthonormal set of axes, the sum of squared coordinates is the same squared distance.`],
      ['rule', 'Parseval’s identity', R`If $\mathbf q_1, \dots, \mathbf q_k$ form an orthonormal basis of a space containing $\mathbf x$:
$$c_j = \langle \mathbf x, \mathbf q_j\rangle, \qquad \|\mathbf x\|^2 = \sum_j |c_j|^2.$$
With an orthogonal but non-unit basis $\mathbf a_j$: $\|\mathbf x\|^2 = \sum_j |c_j|^2\,\|\mathbf a_j\|^2$. Coordinates follow the basis order; they need not equal the standard coordinates.`],
      ['ex', 'Check Parseval', R`$\mathbf q_1 = \tfrac15(3, 4)$, $\mathbf q_2 = \tfrac15(-4, 3)$, $\mathbf x = (5, 10)$.`, [
        R`$c_1 = \tfrac15(15 + 40) = 11$, $\ c_2 = \tfrac15(-20 + 30) = 2$.`,
        R`$c_1^2 + c_2^2 = 121 + 4 = 125$.`,
        R`$\|\mathbf x\|^2 = 25 + 100 = 125$ ✓.`]],
      ['trap', R`Forgetting the $\|\mathbf a_j\|^2$ weights for a non-unit basis. With $\mathbf a_1 = (1, 1)$, $\mathbf a_2 = (1, -1)$ and $\mathbf x = (5, 1)$, $c = (3, 2)$ but $\|\mathbf x\|^2 = 26 \ne 9 + 4$. Correct: $9\cdot2 + 4\cdot2 = 26$ ✓.`],
      ['ck', { k: 'num', q: R`In the basis $(1, 1, 0)$, $(1, -1, 0)$, $(0, 0, 1)$, a vector has coordinates $(2, 1, 2)$. Find $\|\mathbf x\|^2$ from the coordinates.`, a: 14,
        hint: R`$\sum c_j^2\|\mathbf a_j\|^2$ with $\|\mathbf a_j\|^2 = 2, 2, 1$.`, sol: R`$4\cdot2 + 1\cdot2 + 4\cdot1 = 14$. Check: $\mathbf x = (3, 1, 2)$, $9 + 1 + 4 = 14$ ✓.`,
        miss: [[9, R`The basis is orthogonal but not unit: weight each $c_j^2$ by $\|\mathbf a_j\|^2$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Projecting onto a subspace with an orthogonal basis', goal: 'Project onto a plane or higher subspace by adding line projections.', b: [
      ['p', R`To project onto a subspace $W$, you need an orthogonal basis of $W$. Then the projection is just the sum of the projections onto each basis line. Afterwards, check two things: $\mathbf p$ lies in $W$, and the residual is perpendicular to every basis direction.`],
      ['an', R`A shadow on the floor of a room can be measured with two perpendicular tape measures along the floor: how far east plus how far north.`],
      ['rule', 'Projection from an orthogonal basis', R`If $\mathbf a_1, \dots, \mathbf a_k$ are nonzero, pairwise orthogonal and span $W$:
$$\mathbf p = \operatorname{proj}_W\mathbf b = \sum_{j=1}^k \frac{\mathbf b\cdot\mathbf a_j}{\mathbf a_j\cdot\mathbf a_j}\,\mathbf a_j.$$
Check: $\mathbf p \in W$ and $(\mathbf b - \mathbf p)\cdot\mathbf a_j = 0$ for every $j$. A non-orthogonal basis <b>cannot</b> use this term-by-term shortcut.`],
      ['ex', 'Onto a plane in ℝ³', R`$W = \operatorname{span}\{(1, 0, 1), (0, 1, 0)\}$, $\mathbf b = (3, 4, 1)$.`, [
        R`Orthogonal? $(1, 0, 1)\cdot(0, 1, 0) = 0$ ✓.`,
        R`Coefficients: $\dfrac{3 + 1}{2} = 2$ and $\dfrac{4}{1} = 4$.`,
        R`$\mathbf p = 2(1, 0, 1) + 4(0, 1, 0) = (2, 4, 2)$.`,
        R`Residual $(1, 0, -1)$: dots with $(1, 0, 1)$ and $(0, 1, 0)$ are $0$ ✓.`]],
      ['trap', R`Applying the formula to a non-orthogonal basis. For $W$ = the $xy$-plane with basis $(1, 0, 0), (1, 1, 0)$ and $\mathbf b = (0, 1, 0)$: the sum gives $0 + \tfrac12(1, 1, 0) = (\tfrac12, \tfrac12, 0)$, but $\mathbf b$ is already in $W$, so the answer must be $(0, 1, 0)$ ✗. Orthogonalize first (chapter 6).`],
      ['ck', { k: 'vec', q: R`$W = \operatorname{span}\{(1, 1, 1, 1), (1, -1, 1, -1)\}$ in $\mathbb R^4$. Project $\mathbf b = (5, 1, 3, -1)$ onto $W$.`, a: [4, 0, 4, 0], l: ['x₁', 'x₂', 'x₃', 'x₄'],
        hint: R`Both basis vectors have squared length 4. The coefficients are $8/4$ and $8/4$.`, sol: R`$c_1 = (5 + 1 + 3 - 1)/4 = 2$, $c_2 = (5 - 1 + 3 + 1)/4 = 2$. $\mathbf p = 2(1,1,1,1) + 2(1,-1,1,-1) = (4, 0, 4, 0)$. Residual $(1, 1, -1, -1)$ is perpendicular to both ✓.`,
        miss: [[[1, 1, -1, -1], R`That is the residual $\mathbf b - \mathbf p$. The projection is the part inside $W$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Orthonormal columns: p = QQᵀb', goal: 'Project with a matrix of orthonormal columns and know when QQᵀ is the identity.', b: [
      ['p', R`Put an orthonormal basis of $W$ as the columns of an $n\times k$ matrix $Q$. Then $Q^{\mathsf T}\mathbf b$ lists the coordinates $\mathbf q_j\cdot\mathbf b$, and multiplying by $Q$ rebuilds the vector. So the projection matrix is $QQ^{\mathsf T}$. Note the order: $Q^{\mathsf T}Q = I_k$ always, but $QQ^{\mathsf T}$ is the identity only when $k = n$.`],
      ['an', R`$Q^{\mathsf T}$ is "measure along each ruler"; $Q$ is "walk that far along each ruler". Measure then walk gets you to the shadow, not back to $\mathbf b$, unless you have a ruler for every direction of space.`],
      ['rule', 'Orthonormal columns', R`If $Q$ is real $n\times k$ with orthonormal columns spanning $W$:
$$Q^{\mathsf T}Q = I_k, \qquad \mathbf p = QQ^{\mathsf T}\mathbf b, \qquad P_W = QQ^{\mathsf T}.$$
$QQ^{\mathsf T} = I_n$ only when $k = n$ (the columns span all of $\mathbb R^n$).`],
      ['ex', 'One column', R`$Q = \tfrac13(1, 2, 2)^{\mathsf T}$ (a $3\times1$ matrix), $\mathbf b = (3, 0, 0)$.`, [
        R`$Q^{\mathsf T}Q = \tfrac19(1 + 4 + 4) = 1 = I_1$ ✓.`,
        R`$Q^{\mathsf T}\mathbf b = \tfrac13\cdot 3 = 1$.`,
        R`$\mathbf p = Q\cdot1 = \tfrac13(1, 2, 2)$. And $QQ^{\mathsf T}$ is $3\times3$ of rank 1, certainly not $I_3$.`]],
      ['trap', R`Writing $Q^{\mathsf T}Q$ when you mean the projection. $Q^{\mathsf T}Q$ is the small $k\times k$ identity; $QQ^{\mathsf T}$ is the big $n\times n$ projection.`],
      ['ck', { k: 'choice', q: R`$Q$ is $5\times2$ with orthonormal columns. Which is true?`, o: [
        [R`$Q^{\mathsf T}Q = I_2$ and $QQ^{\mathsf T}$ projects onto a plane in $\mathbb R^5$`, true, R`Exactly.`],
        [R`$QQ^{\mathsf T} = I_5$`, false, R`Rank at most 2, so it cannot be $I_5$.`],
        [R`$Q$ is an orthogonal matrix`, false, R`Orthogonal matrices are square.`]],
        hint: R`Compare sizes and ranks.`, sol: R`$Q^{\mathsf T}Q = I_2$; $QQ^{\mathsf T}$ is the rank-2 projection.` }]
    ]},
    { id: 'l9', lv: 3, title: 'The closest point theorem', goal: 'Prove that the projection is the unique closest point of W to b.', b: [
      ['p', R`Why is the projection the <b>closest</b> point? For any other point $\mathbf w$ in $W$, the path $\mathbf b \to \mathbf p \to \mathbf w$ has a right angle at $\mathbf p$, so Pythagoras makes $\mathbf b \to \mathbf w$ longer.`],
      ['an', R`Standing on a balcony above a flat plaza. The point directly below is nearest; any other point of the plaza is the far end of a right triangle whose hypotenuse is longer.`],
      ['rule', 'Best approximation', R`For $\mathbf p = \operatorname{proj}_W\mathbf b$ and every $\mathbf w \in W$:
$$\|\mathbf b - \mathbf w\|^2 = \|\mathbf b - \mathbf p\|^2 + \|\mathbf p - \mathbf w\|^2.$$
Reason: $\mathbf b - \mathbf p \in W^\perp$ and $\mathbf p - \mathbf w \in W$ are perpendicular. So $\|\mathbf b - \mathbf w\| \ge \|\mathbf b - \mathbf p\|$, with equality only for $\mathbf w = \mathbf p$: the closest point is <b>unique</b>.`],
      ['ex', 'Compare candidates', R`$W$ = the $xy$-plane, $\mathbf b = (1, 2, 3)$, so $\mathbf p = (1, 2, 0)$. Try $\mathbf w = (4, 6, 0)$.`, [
        R`$\|\mathbf b - \mathbf p\|^2 = 9$.`,
        R`$\|\mathbf p - \mathbf w\|^2 = 9 + 16 = 25$.`,
        R`$\|\mathbf b - \mathbf w\|^2 = 9 + 16 + 9 = 34 = 9 + 25$ ✓.`]],
      ['trap', R`Believing the closest point could be found by rounding or by picking the nearest basis vector. Only the perpendicular foot is closest.`],
      ['ck', { k: 'num', q: R`$\|\mathbf b - \mathbf p\| = 3$ and $\mathbf w \in W$ is at distance $\|\mathbf p - \mathbf w\| = 4$ from $\mathbf p$. Find $\|\mathbf b - \mathbf w\|$.`, a: 5,
        hint: R`Pythagoras.`, sol: R`$\sqrt{9 + 16} = 5$.`, miss: [[7, R`Distances do not add here: there is a right angle at $\mathbf p$.`], [25, R`That is the square. Take the root.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Any basis: the normal equations', goal: 'Project onto the column space of A by solving AᵀAc = Aᵀb.', b: [
      ['p', R`When $W$'s basis is not orthogonal, put it as the columns of $A$. The projection is $\mathbf p = A\mathbf c$ for some coefficient vector $\mathbf c$. Find $\mathbf c$ from the one fact you know: the residual is perpendicular to every column, $A^{\mathsf T}(\mathbf b - A\mathbf c) = \mathbf 0$.`],
      ['an', R`You cannot read slanted rulers one at a time, so you solve for all the readings together. The normal equations are that joint system.`],
      ['rule', 'Normal equations', R`For real $n\times k$ $A$ with independent columns:
$$A^{\mathsf T}A\,\mathbf c = A^{\mathsf T}\mathbf b, \qquad \mathbf p = A\mathbf c, \qquad P_W = A(A^{\mathsf T}A)^{-1}A^{\mathsf T}.$$
$A^{\mathsf T}A$ is $k\times k$ and invertible exactly when the columns are independent.`],
      ['ex', 'A classic', R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf b = (6, 0, 0)$.`, [
        R`$A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{\mathsf T}\mathbf b = (6, 0)$.`,
        R`Solve $3c_1 + 3c_2 = 6$, $3c_1 + 5c_2 = 0$: subtract to get $2c_2 = -6$, so $c_2 = -3$, $c_1 = 5$.`,
        R`$\mathbf p = 5(1, 1, 1) - 3(0, 1, 2) = (5, 2, -1)$; $\mathbf r = (1, -2, 1)$.`,
        R`Check: $\mathbf r\cdot(1, 1, 1) = 0$ ✓ and $\mathbf r\cdot(0, 1, 2) = 0$ ✓.`]],
      ['trap', R`Trying to "cancel" $A^{\mathsf T}$ to get $A\mathbf c = \mathbf b$. That system usually has no solution: that is the whole point. $A^{\mathsf T}$ cannot be cancelled because it is not invertible (it is not even square).`],
      ['ck', { k: 'vec', q: R`Same $A$, now $\mathbf b = (1, 2, 4)$. Solve for $\mathbf c = (c_1, c_2)$.`, a: [5 / 6, 1.5], l: ['c₁', 'c₂'],
        hint: R`$A^{\mathsf T}\mathbf b = (7, 10)$.`, sol: R`$3c_1 + 3c_2 = 7$, $3c_1 + 5c_2 = 10$. Subtract: $2c_2 = 3$, $c_2 = 1.5$. Then $3c_1 = 7 - 4.5 = 2.5$, $c_1 = 5/6 \approx 0.83$.`,
        miss: [[[7, 10], R`That is $A^{\mathsf T}\mathbf b$. Now solve the $2\times2$ system.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Testing a projection matrix', goal: 'Recognize orthogonal projection matrices: symmetric and idempotent.', b: [
      ['p', R`A matrix $P$ is an <b>orthogonal projection</b> exactly when projecting twice is the same as once ($P^2 = P$, "idempotent") and it is symmetric ($P^{\mathsf T} = P$). Its image is $W$ and its null space is $W^\perp$. $I - P$ projects onto $W^\perp$.`],
      ['an', R`Taking the shadow of a shadow: it is already on the floor, so nothing changes.`],
      ['rule', 'Projection-matrix checks', R`$$P^{\mathsf T} = P, \qquad P^2 = P, \qquad \operatorname{Im}(P) = W, \qquad \operatorname{Null}(P) = W^\perp.$$
Eigenvalues are only $1$ (on $W$) and $0$ (on $W^\perp$), so $\operatorname{tr}P = \operatorname{rank}P = \dim W$. Projection onto a proper subspace is singular and is <b>not</b> an orthogonal matrix. Extremes: $W = \mathbb R^n$ gives $P = I$; $W = \{\mathbf 0\}$ gives $P = 0$.`],
      ['ex', 'An oblique impostor', R`Is $P = \begin{bmatrix} 1 & 1 \\ 0 & 0 \end{bmatrix}$ an orthogonal projection?`, [
        R`$P^2 = \begin{bmatrix} 1 & 1 \\ 0 & 0 \end{bmatrix} = P$ ✓ idempotent.`,
        R`$P^{\mathsf T} = \begin{bmatrix} 1 & 0 \\ 1 & 0 \end{bmatrix} \ne P$ ✗ not symmetric.`,
        R`It is an <b>oblique</b> projection onto the $x$-axis along $(1, -1)$: the "light" comes in at a slant, so $P(0, 1) = (1, 0)$ is not the closest point.`]],
      ['trap', R`Confusing "orthogonal projection" with "orthogonal matrix". A projection squashes $W^\perp$ to zero; an orthogonal matrix squashes nothing.`],
      ['ck', { k: 'num', q: R`$P$ is the orthogonal projection onto a 2-dimensional subspace of $\mathbb R^5$. What is $\operatorname{tr}P$?`, a: 2,
        hint: R`Eigenvalues: 1 on $W$, 0 on $W^\perp$.`, sol: R`Two eigenvalues equal 1 and three equal 0, so the trace is 2.`,
        miss: [[5, R`Only directions in $W$ have eigenvalue 1.`], [3, R`That is $\operatorname{tr}(I - P)$, the projection onto $W^\perp$.`]] }],
      ['ck', { k: 'choice', q: R`Which is an orthogonal projection matrix?`, o: [
        [R`$\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$`, true, R`Symmetric and $P^2 = P$: projection onto the line $y = x$.`],
        [R`$\begin{bmatrix} 1 & 1 \\ 0 & 0 \end{bmatrix}$`, false, R`Idempotent but not symmetric: oblique.`],
        [R`$\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$`, false, R`Symmetric, but $P^2 = I \ne P$: it is a reflection.`]],
        hint: R`Check both $P^{\mathsf T} = P$ and $P^2 = P$.`, sol: R`Only $\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$ passes both.` }]
    ]},
    { id: 'l12', lv: 3, title: 'Distance and angle to a subspace', goal: 'Compute the distance from a point to a subspace and the angle a vector makes with it.', b: [
      ['p', R`Once you have the projection, two numbers summarize how far $\mathbf b$ is from $W$: the <b>distance</b> $\|\mathbf b - \mathbf p\|$, and the <b>angle</b> between $\mathbf b$ and $W$, which is the angle between $\mathbf b$ and its own shadow.`],
      ['an', R`A ladder leaning on a wall: how high its top is above the floor (distance), and how steeply it leans (angle with the floor).`],
      ['rule', 'Distance and angle', R`$$\mathbf p = \operatorname{proj}_W\mathbf b, \quad d = \|\mathbf b - \mathbf p\|, \quad \theta = \arccos\frac{\|\mathbf p\|}{\|\mathbf b\|} \in [0, \pi/2].$$
Distance is always defined. The angle needs $\mathbf b \ne \mathbf 0$ and $W \ne \{\mathbf 0\}$. If $\mathbf p = \mathbf 0$ then $\theta = \pi/2$; if $\mathbf b \in W$ then $\theta = 0$. Compute in ambient coordinates, never with basis coefficients of a non-orthonormal basis.`],
      ['ex', 'A diagonal and the floor', R`$\mathbf b = (1, 1, 1)$, $W$ = the $xy$-plane.`, [
        R`$\mathbf p = (1, 1, 0)$, $d = \|(0, 0, 1)\| = 1$.`,
        R`$\cos\theta = \|\mathbf p\|/\|\mathbf b\| = \sqrt2/\sqrt3 \approx 0.816$.`,
        R`$\theta \approx 35.3^\circ$ ✓. Also $\sin\theta = d/\|\mathbf b\| = 1/\sqrt3$ (Pythagoras).`]],
      ['trap', R`Computing a "distance" from coefficient vectors. With the basis $(1, 0, 0), (1, 1, 0)$ the coefficients of $\mathbf p = (1, 1, 0)$ are $(0, 1)$: its length is not $\|(0, 1)\| = 1$ but $\sqrt2$.`],
      ['ck', { k: 'num', q: R`Find the angle, in degrees, between $\mathbf b = (3, 0, 3)$ and the $xy$-plane.`, a: 45,
        hint: R`$\mathbf p = (3, 0, 0)$.`, sol: R`$\cos\theta = 3/\sqrt{18} = 1/\sqrt2$, so $\theta = 45^\circ$.`, l: 'θ in degrees',
        miss: [[90, R`$\mathbf p = (3, 0, 0)$ is not zero, so $\theta \lt 90^\circ$.`]] }]
    ]},
    { id: 'l13', lv: 3, title: 'Planes given by equations', goal: 'Project onto a subspace described by homogeneous equations, using the complement.', b: [
      ['p', R`Often $W$ is given by equations, like the plane $x + y + z = 0$. Then $W = \operatorname{Null}(B)$ and $W^\perp = \operatorname{Row}(B)$. If $W^\perp$ is small (a single normal vector), it is easier to project onto $W^\perp$ and subtract.`],
      ['an', R`To find a stick's shadow on a tilted table, measure how much of the stick points straight out of the table and remove it.`],
      ['rule', 'Use the complement', R`$$W = \operatorname{Null}(B), \quad W^\perp = \operatorname{Row}(B), \quad \operatorname{proj}_W\mathbf b = \mathbf b - \operatorname{proj}_{W^\perp}\mathbf b.$$
For a plane through $\mathbf 0$ with normal $\mathbf n \ne \mathbf 0$: $\ \operatorname{proj}_W\mathbf b = \mathbf b - \dfrac{\mathbf b\cdot\mathbf n}{\mathbf n\cdot\mathbf n}\mathbf n$, and the distance to the plane is $\dfrac{|\mathbf b\cdot\mathbf n|}{\|\mathbf n\|}$.<br>An affine plane $\mathbf n\cdot\mathbf x = c$ ($c \ne 0$) does not pass through $\mathbf 0$: shift by a particular solution first.`],
      ['ex', 'Project onto x + y + z = 0', R`$\mathbf b = (1, 2, 3)$, $\mathbf n = (1, 1, 1)$.`, [
        R`$\dfrac{\mathbf b\cdot\mathbf n}{\mathbf n\cdot\mathbf n} = \dfrac63 = 2$.`,
        R`$\operatorname{proj}_W\mathbf b = (1, 2, 3) - 2(1, 1, 1) = (-1, 0, 1)$.`,
        R`Check: $-1 + 0 + 1 = 0$ ✓ it lies on the plane. Distance $= |6|/\sqrt3 = 2\sqrt3$.`]],
      ['ex', 'An affine plane', R`Closest point to $\mathbf 0$ on $x + y + z = 3$.`, [
        R`A particular solution: $\mathbf x_0 = (1, 1, 1)$. The plane is $\mathbf x_0 + W$ with $W$: $x + y + z = 0$.`,
        R`Project $\mathbf 0 - \mathbf x_0 = (-1, -1, -1)$ onto $W$: it is a multiple of $\mathbf n$, so the projection is $\mathbf 0$.`,
        R`Closest point $= \mathbf x_0 + \mathbf 0 = (1, 1, 1)$, at distance $3/\sqrt3 = \sqrt3$ ✓.`]],
      ['trap', R`Subtracting $(\mathbf b\cdot\mathbf n)\mathbf n$ without dividing by $\mathbf n\cdot\mathbf n$. That is only right for a unit normal.`],
      ['ck', { k: 'num', q: R`Distance from the origin to the plane $x + 2y + 2z = 6$.`, a: 2,
        hint: R`$|c|/\|\mathbf n\|$ with $\mathbf n = (1, 2, 2)$.`, sol: R`$6/3 = 2$. Closest point: $\tfrac69(1, 2, 2) = (\tfrac23, \tfrac43, \tfrac43)$.`,
        miss: [[6, R`Divide by $\|\mathbf n\| = 3$.`], [2 / 3, R`Divide by $\|\mathbf n\| = 3$, not by $\|\mathbf n\|^2 = 9$.`]] }],
      ['ck', { k: 'vec', q: R`Project $\mathbf b = (3, 3, 0)$ onto the plane $x - y + 2z = 0$.`, a: [3, 3, 0],
        hint: R`Compute $\mathbf b\cdot\mathbf n$ first.`, sol: R`$\mathbf b\cdot\mathbf n = 3 - 3 + 0 = 0$, so $\mathbf b$ is already on the plane: the projection is $\mathbf b$ itself.` }]
    ]},
    { id: 'l14', lv: 4, title: 'Redundant columns: projection is still unique', goal: 'Handle a dependent spanning set and see why p is unique while coefficients are not.', b: [
      ['p', R`If the columns of $A$ are dependent, $A^{\mathsf T}A$ is singular and the formula $A(A^{\mathsf T}A)^{-1}A^{\mathsf T}$ fails. But the subspace $\operatorname{Col}(A)$ still exists and the closest point is still unique. Only the <b>recipe</b> $\mathbf p = A\mathbf c$ becomes non-unique. The normal equations still have solutions, and every solution gives the same $\mathbf p$.`],
      ['an', R`Directions given as "3 blocks north" or "1 block north plus 2 blocks north": different instructions, same destination.`],
      ['rule', 'Dependent columns', R`$A^{\mathsf T}A\mathbf c = A^{\mathsf T}\mathbf b$ is always consistent. Its solutions differ by vectors of $\operatorname{Null}(A)$, which $A$ sends to $\mathbf 0$, so $\mathbf p = A\mathbf c$ is the same for all of them.<br>Remedies: keep an independent subset of columns, or take the minimum-length solution $\mathbf c = A^{+}\mathbf b$ (the <b>pseudoinverse</b>, built from the SVD).`],
      ['ex', 'Two parallel columns', R`$A = \begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix}$, $\mathbf b = (3, 4)$.`, [
        R`$\operatorname{Col}(A)$ is the $x$-axis, so $\mathbf p = (3, 0)$.`,
        R`$A\mathbf c = (c_1 + 2c_2, 0)$, so any $\mathbf c$ with $c_1 + 2c_2 = 3$ works: $(3, 0)$, $(1, 1)$, $(0, 1.5)$, …`,
        R`The shortest is $\mathbf c = \tfrac35(1, 2) = (0.6, 1.2)$ (perpendicular to $\operatorname{Null}(A)$). All give $\mathbf p = (3, 0)$ ✓.`]],
      ['trap', R`Concluding "no projection exists" when $A^{\mathsf T}A$ is singular. The projection exists; only the inverse formula fails.`],
      ['ck', { k: 'choice', q: R`$A$ has dependent columns. Which is true about projecting $\mathbf b$ onto $\operatorname{Col}(A)$?`, o: [
        [R`$\mathbf p$ is unique, but infinitely many $\mathbf c$ give $\mathbf p = A\mathbf c$`, true, R`Coefficients differ by null-space vectors; the point does not.`],
        [R`The normal equations have no solution`, false, R`They always have solutions: $A^{\mathsf T}\mathbf b$ lies in $\operatorname{Col}(A^{\mathsf T}) = \operatorname{Col}(A^{\mathsf T}A)$.`],
        [R`There are infinitely many closest points`, false, R`The closest point theorem gives uniqueness.`]],
        hint: R`Separate the point from its recipe.`, sol: R`Unique $\mathbf p$, non-unique $\mathbf c$.` }]
    ]}
  ],
  practice: [
    [1, R`Project $\mathbf b = (2, 5)$ onto $\mathbf a = (3, 4)$ and give the residual.`, R`$\mathbf b\cdot\mathbf a = 26$, $\|\mathbf a\|^2 = 25$.`, R`$\mathbf p = \tfrac{26}{25}(3, 4) = (3.12, 4.16)$. $\mathbf r = (-1.12, 0.84)$. Check: $\mathbf r\cdot\mathbf a = -3.36 + 3.36 = 0$ ✓.`],
    [1, R`Distance from $(4, 1)$ to the line $y = x$.`, R`Project onto $(1, 1)$.`, R`$\mathbf p = \tfrac52(1, 1) = (2.5, 2.5)$, $\mathbf r = (1.5, -1.5)$, distance $= 1.5\sqrt2 \approx 2.12$. (Formula check: $|4 - 1|/\sqrt2$ ✓.)`],
    [2, R`Build $P$ for the line through $(1, 1, 1)$ and verify $P^2 = P$ and $\operatorname{tr}P = 1$.`, R`$\mathbf a\mathbf a^{\mathsf T}$ is all ones.`, R`$P = \tfrac13 J$ where $J$ is the all-ones $3\times3$ matrix. $J^2 = 3J$, so $P^2 = \tfrac19\cdot3J = \tfrac13J = P$ ✓. $\operatorname{tr}P = 3\cdot\tfrac13 = 1$ ✓.`],
    [2, R`Project $\mathbf b = (1, 2, 3, 4)$ onto $W = \operatorname{span}\{(1, 1, 0, 0), (0, 0, 1, 1)\}$.`, R`The basis is orthogonal: each coefficient is an average.`, R`$c_1 = 3/2$, $c_2 = 7/2$. $\mathbf p = (1.5, 1.5, 3.5, 3.5)$. Residual $(-0.5, 0.5, -0.5, 0.5)$ is perpendicular to both ✓. (Projection onto "constant on blocks" = averaging within each block.)`],
    [2, R`Use the normal equations to project $\mathbf b = (1, 0, 0)$ onto the plane spanned by $(1, 1, 0)$ and $(0, 1, 1)$.`, R`$A^{\mathsf T}A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $A^{\mathsf T}\mathbf b = (1, 0)$.`, R`$2c_1 + c_2 = 1$, $c_1 + 2c_2 = 0 \Rightarrow c_1 = \tfrac23$, $c_2 = -\tfrac13$. $\mathbf p = \tfrac23(1, 1, 0) - \tfrac13(0, 1, 1) = (\tfrac23, \tfrac13, -\tfrac13)$. Residual $(\tfrac13, -\tfrac13, \tfrac13)$ is perpendicular to both columns ✓ (and is a multiple of the plane's normal $(1, -1, 1)$).`],
    [3, R`Redo the previous problem by projecting onto the normal and subtracting.`, R`The normal is $(1, 1, 0)\times(0, 1, 1) = (1, -1, 1)$.`, R`$\dfrac{\mathbf b\cdot\mathbf n}{\mathbf n\cdot\mathbf n}\mathbf n = \tfrac13(1, -1, 1)$, so $\mathbf p = (1, 0, 0) - \tfrac13(1, -1, 1) = (\tfrac23, \tfrac13, -\tfrac13)$ ✓, the same.`],
    [3, R`Prove that if $P^2 = P$ and $P^{\mathsf T} = P$, then $\mathbf b - P\mathbf b \perp P\mathbf y$ for all $\mathbf b, \mathbf y$.`, R`Compute $(P\mathbf y)^{\mathsf T}(\mathbf b - P\mathbf b)$.`, R`$\mathbf y^{\mathsf T}P^{\mathsf T}(I - P)\mathbf b = \mathbf y^{\mathsf T}(P - P^2)\mathbf b = 0$. So the residual is perpendicular to the whole image of $P$: $P$ is the orthogonal projection onto its image.`],
    [3, R`Show that $I - P$ is an orthogonal projection whenever $P$ is, and find its image.`, R`Check symmetry and idempotence.`, R`$(I - P)^{\mathsf T} = I - P$. $(I - P)^2 = I - 2P + P^2 = I - P$. Its image is $\operatorname{Null}(P) = W^\perp$, so $I - P = P_{W^\perp}$.`],
    [3, R`Find the closest point to $(1, 2, 3)$ on the affine plane $x + y + z = 3$.`, R`Shift by $(1, 1, 1)$, project onto $x + y + z = 0$, shift back.`, R`$\mathbf b - \mathbf x_0 = (0, 1, 2)$. Project onto $W$: subtract $\tfrac33(1,1,1)$ to get $(-1, 0, 1)$. Closest point $= (1, 1, 1) + (-1, 0, 1) = (0, 1, 2)$. Check: $0 + 1 + 2 = 3$ ✓; $\mathbf b - $ point $= (1, 1, 1)$, parallel to $\mathbf n$ ✓.`],
    [4, R`Prove that $P = A(A^{\mathsf T}A)^{-1}A^{\mathsf T}$ is symmetric and idempotent, and that $P\mathbf b$ is the closest point of $\operatorname{Col}(A)$ to $\mathbf b$.`, R`Use $((A^{\mathsf T}A)^{-1})^{\mathsf T} = (A^{\mathsf T}A)^{-1}$. For closeness, show the residual is in $\operatorname{Null}(A^{\mathsf T})$.`, R`$P^{\mathsf T} = A((A^{\mathsf T}A)^{-1})^{\mathsf T}A^{\mathsf T} = P$. $P^2 = A(A^{\mathsf T}A)^{-1}(A^{\mathsf T}A)(A^{\mathsf T}A)^{-1}A^{\mathsf T} = P$. $A^{\mathsf T}(\mathbf b - P\mathbf b) = A^{\mathsf T}\mathbf b - A^{\mathsf T}\mathbf b = \mathbf 0$, so the residual lies in $\operatorname{Col}(A)^\perp$; by the closest point theorem $P\mathbf b$ is the unique nearest point.`],
    [4, R`Show that the normal equations $A^{\mathsf T}A\mathbf c = A^{\mathsf T}\mathbf b$ always have a solution, even with dependent columns. (Hint: $\operatorname{Null}(A^{\mathsf T}A) = \operatorname{Null}(A)$.)`, R`First prove the hint with $\mathbf c^{\mathsf T}A^{\mathsf T}A\mathbf c = \|A\mathbf c\|^2$. Then compare column spaces via complements.`, R`If $A^{\mathsf T}A\mathbf c = \mathbf 0$ then $\|A\mathbf c\|^2 = \mathbf c^{\mathsf T}A^{\mathsf T}A\mathbf c = 0$, so $A\mathbf c = \mathbf 0$; the converse is clear. So $\operatorname{Null}(A^{\mathsf T}A) = \operatorname{Null}(A)$. Taking complements in $\mathbb R^k$: $\operatorname{Row}(A^{\mathsf T}A) = \operatorname{Row}(A)$, i.e. $\operatorname{Col}(A^{\mathsf T}A) = \operatorname{Col}(A^{\mathsf T})$ (as $A^{\mathsf T}A$ is symmetric). Since $A^{\mathsf T}\mathbf b \in \operatorname{Col}(A^{\mathsf T})$, the system is consistent.`]
  ]
});
}
