{
COURSE.push({
  id: 'c6', num: '6', title: 'Gram–Schmidt, QR and orthogonality in ML',
  blurb: 'Manufacture orthonormal bases, factor A = QR, and see projections at work in regression, Fourier series, PCA, kernels and attention. Fanout 6.3, second part, then the frontier.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Gram–Schmidt for two vectors', goal: 'Turn two independent vectors into two perpendicular vectors with the same span.', b: [
      ['p', R`Chapter 5 showed that orthogonal bases make projections easy. Most bases you meet are not orthogonal. <b>Gram–Schmidt</b> fixes that: keep the first vector, then remove from the second its shadow on the first. What remains is perpendicular to the first, and the two still span the same space.`],
      ['an', R`Straightening a leaning fence post. Keep the first post. For the second, cut away the part that leans along the first one, and it stands at a right angle.`],
      ['rule', 'Two-vector Gram–Schmidt', R`For independent $\mathbf v_1, \mathbf v_2$ (in this order):
$$\mathbf w_1 = \mathbf v_1, \qquad \mathbf w_2 = \mathbf v_2 - \frac{\langle \mathbf v_2, \mathbf w_1\rangle}{\langle \mathbf w_1, \mathbf w_1\rangle}\mathbf w_1.$$
Then $\mathbf w_1, \mathbf w_2$ are nonzero, orthogonal and $\operatorname{span}\{\mathbf w_1, \mathbf w_2\} = \operatorname{span}\{\mathbf v_1, \mathbf v_2\}$.`],
      ['viz', 'gs2d', 'Press "Next step" to walk through the process: keep v₁, find the shadow of v₂, subtract it, then normalize. Drag v₁ or v₂ at any step.', { v1: [3, 1], v2: [2, 3] }],
      ['ex', 'In ℝ³', R`$\mathbf v_1 = (1, 1, 0)$, $\mathbf v_2 = (1, 0, 1)$.`, [
        R`$\mathbf w_1 = (1, 1, 0)$.`,
        R`Coefficient: $\dfrac{\mathbf v_2\cdot\mathbf w_1}{\mathbf w_1\cdot\mathbf w_1} = \dfrac12$.`,
        R`$\mathbf w_2 = (1, 0, 1) - \tfrac12(1, 1, 0) = (\tfrac12, -\tfrac12, 1)$.`,
        R`Check: $\mathbf w_1\cdot\mathbf w_2 = \tfrac12 - \tfrac12 + 0 = 0$ ✓.`]],
      ['trap', R`Subtracting the shadow of $\mathbf w_1$ on $\mathbf v_2$ (the wrong way round). You remove from $\mathbf v_2$ its component <i>along</i> $\mathbf w_1$, so $\mathbf w_1$ is the direction you project onto.`],
      ['ck', { k: 'vec', q: R`Apply Gram–Schmidt to $\mathbf v_1 = (1, 0, 1)$, $\mathbf v_2 = (2, 1, 0)$. Give $\mathbf w_2$.`, a: [1, 1, -1], par: true,
        hint: R`$\mathbf v_2\cdot\mathbf w_1 = 2$, $\mathbf w_1\cdot\mathbf w_1 = 2$.`, sol: R`$\mathbf w_2 = (2, 1, 0) - 1\cdot(1, 0, 1) = (1, 1, -1)$. Check: $(1, 0, 1)\cdot(1, 1, -1) = 0$ ✓.` }]
    ]},
    { id: 'l2', lv: 2, title: 'Normalize to an orthonormal basis', goal: 'Finish Gram–Schmidt by normalizing, and know that rescaling along the way is harmless.', b: [
      ['p', R`Divide each $\mathbf w_j$ by its length to get an orthonormal basis $\mathbf q_j$. You may also rescale any $\mathbf w_j$ by a nonzero number along the way to clear fractions: that keeps both orthogonality and the span.`],
      ['an', R`Cutting all your perpendicular fence posts to the same standard length. Their directions, and the fence they outline, do not change.`],
      ['rule', 'Normalize', R`$$\mathbf q_j = \frac{\mathbf w_j}{\|\mathbf w_j\|}.$$
The formula works over real or complex scalars with the chosen inner product (first-input linear) and its induced norm. Nonzero rescaling of any $\mathbf w_j$ before normalizing changes nothing except possibly the sign of $\mathbf q_j$.`],
      ['ex', 'Clear fractions first', R`Continue with $\mathbf w_1 = (1, 1, 0)$, $\mathbf w_2 = (\tfrac12, -\tfrac12, 1)$.`, [
        R`Rescale: $2\mathbf w_2 = (1, -1, 2)$, still perpendicular to $\mathbf w_1$.`,
        R`$\mathbf q_1 = \tfrac1{\sqrt2}(1, 1, 0)$, $\ \mathbf q_2 = \tfrac1{\sqrt6}(1, -1, 2)$.`,
        R`Check: $\|\mathbf q_2\|^2 = (1 + 1 + 4)/6 = 1$ ✓.`]],
      ['trap', R`Normalizing $\mathbf v_2$ instead of $\mathbf w_2$. The orthonormal basis is built from the <i>corrected</i> vectors.`],
      ['ck', { k: 'vec', q: R`From lesson 1's check, $\mathbf w_2 = (1, 1, -1)$. Give $\mathbf q_2$ (2 decimals are fine).`, a: [1 / Math.sqrt(3), 1 / Math.sqrt(3), -1 / Math.sqrt(3)],
        hint: R`$\|\mathbf w_2\| = \sqrt3$.`, sol: R`$\mathbf q_2 = \tfrac1{\sqrt3}(1, 1, -1) \approx (0.58, 0.58, -0.58)$.`,
        miss: [[[1, 1, -1], R`Divide by $\|\mathbf w_2\| = \sqrt3$ to get length 1.`], [[1 / 3, 1 / 3, -1 / 3], R`Divide by $\sqrt3$, not by $3$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'When the residual is zero', goal: 'Interpret a zero vector in Gram–Schmidt and handle zero inputs.', b: [
      ['p', R`If $\mathbf v_2$ already lies on the line of $\mathbf v_1$, its shadow is all of it and $\mathbf w_2 = \mathbf 0$. That is not an error: it is Gram–Schmidt telling you there is no second independent direction. Drop it; never divide by its zero length.`],
      ['an', R`Trying to straighten a second post that is lying exactly along the first: after cutting away the leaning part, there is nothing left to stand up.`],
      ['rule', 'Zero, dependence and order', R`$$\mathbf v_2 \in \operatorname{span}\{\mathbf v_1\} \implies \mathbf w_2 = \mathbf 0 \qquad (\mathbf v_1 \ne \mathbf 0).$$
A zero residual means dependence: discard it. If $\mathbf v_1 = \mathbf 0$, start from a nonzero input instead. If both inputs are zero, the span is $\{\mathbf 0\}$ and its basis is <b>empty</b>.`],
      ['viz', 'gs2d', 'Press "Dependent", then step through: at step 3 the green w₂ vanishes.', { v1: [2, 1], v2: [-4, -2], step: 3 }],
      ['ex', 'Detect dependence', R`$\mathbf v_1 = (1, 2, -1)$, $\mathbf v_2 = (-2, -4, 2)$.`, [
        R`Coefficient: $\dfrac{-2 - 8 - 2}{1 + 4 + 1} = -2$.`,
        R`$\mathbf w_2 = (-2, -4, 2) + 2(1, 2, -1) = \mathbf 0$.`,
        R`The span is a line, with orthonormal basis $\{\tfrac1{\sqrt6}(1, 2, -1)\}$ ✓.`]],
      ['trap', R`In floating point, "zero" may come out as something tiny like $10^{-16}$. Normalizing it creates a random, meaningless direction. Real code compares $\|\mathbf w_j\|$ with a tolerance.`],
      ['ck', { k: 'choice', q: R`Gram–Schmidt on $\mathbf v_1 = (3, 6)$, $\mathbf v_2 = (1, 2)$ gives $\mathbf w_2 = \mathbf 0$. What is an orthonormal basis of $\operatorname{span}\{\mathbf v_1, \mathbf v_2\}$?`, o: [
        [R`$\{\tfrac1{\sqrt5}(1, 2)\}$`, true, R`One direction, normalized.`],
        [R`$\{\tfrac1{\sqrt5}(1, 2), \mathbf 0\}$`, false, R`The zero vector cannot be in a basis (it is not unit length and makes the set dependent).`],
        [R`$\{(1, 0), (0, 1)\}$`, false, R`That spans the whole plane, but the span here is only a line.`]],
        hint: R`How many independent directions are there?`, sol: R`One: the line through $(1, 2)$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Order matters', goal: 'See that reordering the inputs changes the basis Gram–Schmidt produces, but not the span.', b: [
      ['p', R`Gram–Schmidt treats its inputs unequally: the first vector keeps its direction, the second gets bent. So feeding the same vectors in a different order usually gives a different orthonormal basis of the same space.`],
      ['an', R`Two people sharing a narrow corridor: whoever enters first walks straight; the second must step sideways.`],
      ['rule', 'What order controls', R`$\mathbf q_1$ always points along $\mathbf v_1$. In general $\operatorname{span}\{\mathbf q_1, \dots, \mathbf q_j\} = \operatorname{span}\{\mathbf v_1, \dots, \mathbf v_j\}$ for every $j$: each prefix of the output spans the same space as the same prefix of the input. Changing the order changes these prefixes, so it changes the basis.`],
      ['viz', 'gs2d', 'Step to the end, then press "Swap order". q₁ jumps to follow the new first vector.', { v1: [3, 1], v2: [2, 3], step: 4 }],
      ['ex', 'Swap and compare', R`$(1, 1)$ and $(1, 0)$ in both orders.`, [
        R`Order $(1, 1), (1, 0)$: $\mathbf w_2 = (1, 0) - \tfrac12(1, 1) = (\tfrac12, -\tfrac12)$, so $\mathbf q_1 = \tfrac1{\sqrt2}(1, 1)$, $\mathbf q_2 = \tfrac1{\sqrt2}(1, -1)$.`,
        R`Order $(1, 0), (1, 1)$: $\mathbf w_2 = (1, 1) - 1(1, 0) = (0, 1)$, so $\mathbf q_1 = (1, 0)$, $\mathbf q_2 = (0, 1)$.`,
        R`Different bases, same span ($\mathbb R^2$) ✓.`]],
      ['trap', R`Expecting Gram–Schmidt to find "the" orthonormal basis. Every subspace of dimension at least 2 has infinitely many.`],
      ['ck', { k: 'choice', q: R`Which statement about Gram–Schmidt on $\mathbf v_1, \mathbf v_2, \mathbf v_3$ is always true?`, o: [
        [R`$\mathbf q_1$ is a positive multiple of $\mathbf v_1$`, true, R`The first vector is only normalized.`],
        [R`$\mathbf q_3$ is a multiple of $\mathbf v_3$`, false, R`$\mathbf v_3$ has its components along $\mathbf q_1, \mathbf q_2$ removed.`],
        [R`Reordering the inputs gives the same $\mathbf q$'s in a new order`, false, R`See the example: entirely different vectors come out.`]],
        hint: R`Which input is never modified except by scaling?`, sol: R`$\mathbf q_1 = \mathbf v_1/\|\mathbf v_1\|$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Three or more vectors', goal: 'Run Gram–Schmidt on three vectors, subtracting one shadow per earlier direction.', b: [
      ['p', R`For the third vector, remove its shadows on <b>both</b> earlier directions. Because $\mathbf w_1 \perp \mathbf w_2$, the two shadows can be computed separately and subtracted: this is the projection onto $\operatorname{span}\{\mathbf w_1, \mathbf w_2\}$ from chapter 5.`],
      ['an', R`Straightening a third post in a corner: cut away its lean toward the first wall and its lean toward the second wall. What remains points straight up.`],
      ['rule', 'General step', R`$$\mathbf w_j = \mathbf v_j - \sum_{i \lt j}\frac{\langle \mathbf v_j, \mathbf w_i\rangle}{\langle \mathbf w_i, \mathbf w_i\rangle}\mathbf w_i, \qquad \mathbf q_j = \frac{\mathbf w_j}{\|\mathbf w_j\|}.$$
Each $\mathbf w_j$ is $\mathbf v_j$ minus its projection onto the span of the earlier vectors.`],
      ['ex', 'Three vectors in ℝ³', R`$\mathbf v_1 = (1, 1, 0)$, $\mathbf v_2 = (1, 0, 1)$, $\mathbf v_3 = (0, 1, 1)$.`, [
        R`From lesson 1: $\mathbf w_1 = (1, 1, 0)$, $\mathbf w_2 = (\tfrac12, -\tfrac12, 1)$ with $\mathbf w_2\cdot\mathbf w_2 = \tfrac32$.`,
        R`Coefficients for $\mathbf v_3$: $\dfrac{\mathbf v_3\cdot\mathbf w_1}{2} = \tfrac12$ and $\dfrac{\mathbf v_3\cdot\mathbf w_2}{3/2} = \dfrac{1/2}{3/2} = \tfrac13$.`,
        R`$\mathbf w_3 = (0, 1, 1) - \tfrac12(1, 1, 0) - \tfrac13(\tfrac12, -\tfrac12, 1) = (-\tfrac23, \tfrac23, \tfrac23)$.`,
        R`Check: $\mathbf w_3\cdot\mathbf w_1 = 0$ ✓ and $\mathbf w_3\cdot\mathbf w_2 = -\tfrac13 - \tfrac13 + \tfrac23 = 0$ ✓.`]],
      ['trap', R`Projecting $\mathbf v_3$ onto the original $\mathbf v_1, \mathbf v_2$ instead of the corrected $\mathbf w_1, \mathbf w_2$. The separate-shadow shortcut only works for an orthogonal set.`],
      ['ck', { k: 'vec', q: R`Gram–Schmidt on $\mathbf v_1 = (1, 1, 1)$, $\mathbf v_2 = (0, 1, 1)$, $\mathbf v_3 = (0, 0, 1)$. Give the direction of $\mathbf w_3$.`, a: [0, -1, 1], par: true,
        hint: R`$\mathbf w_2 = (0, 1, 1) - \tfrac23(1, 1, 1) = \tfrac13(-2, 1, 1)$. Use $(-2, 1, 1)$ for the second direction.`, sol: R`$\mathbf w_3 = (0, 0, 1) - \tfrac13(1, 1, 1) - \tfrac16(-2, 1, 1) = (0, -\tfrac12, \tfrac12)$, direction $(0, -1, 1)$. Check: perpendicular to $(1, 1, 1)$ and to $(-2, 1, 1)$ ✓.` }]
    ]},
    { id: 'l6', lv: 3, title: 'QR factorization', goal: 'Record Gram–Schmidt as A = QR and compute R from dot products.', b: [
      ['p', R`Gram–Schmidt secretly writes each original column as a combination of the $\mathbf q$'s, using only the $\mathbf q$'s that came <b>before or at</b> it. Collecting those coefficients gives an upper triangular matrix $R$, and $A = QR$.`],
      ['an', R`A recipe card for each original vector: "$\mathbf a_2$ = 2 parts $\mathbf q_1$ + 1.41 parts $\mathbf q_2$". $R$ is the stack of recipe cards; it is triangular because later ingredients do not exist yet when an early column is made.`],
      ['rule', 'Thin QR', R`If $A$ ($n\times k$) has independent columns $\mathbf a_1, \dots, \mathbf a_k$:
$$A = QR, \quad Q^{\mathsf T}Q = I_k, \quad R \text{ upper triangular}, \quad r_{ij} = \mathbf q_i\cdot\mathbf a_j\ (i \le j), \quad r_{jj} = \|\mathbf w_j\| > 0.$$
So $R = Q^{\mathsf T}A$. With positive diagonal, $Q$ and $R$ are unique.`],
      ['ex', 'A 3×2 example', R`$\mathbf a_1 = (3, 0, 4)$, $\mathbf a_2 = (2, 1, 1)$.`, [
        R`$r_{11} = \|\mathbf a_1\| = 5$, $\mathbf q_1 = (0.6, 0, 0.8)$.`,
        R`$r_{12} = \mathbf q_1\cdot\mathbf a_2 = 1.2 + 0.8 = 2$.`,
        R`$\mathbf w_2 = \mathbf a_2 - 2\mathbf q_1 = (0.8, 1, -0.6)$, $r_{22} = \sqrt{0.64 + 1 + 0.36} = \sqrt2$.`,
        R`$R = \begin{bmatrix} 5 & 2 \\ 0 & \sqrt2 \end{bmatrix}$. Check column 2: $2\mathbf q_1 + \sqrt2\,\mathbf q_2 = 2\mathbf q_1 + \mathbf w_2 = (2, 1, 1)$ ✓.`]],
      ['trap', R`Computing $r_{ij}$ with the original columns on both sides ($\mathbf a_i\cdot\mathbf a_j$). That gives $A^{\mathsf T}A$, not $R$.`],
      ['ck', { k: 'vec', q: R`QR of $A$ with columns $\mathbf a_1 = (1, 2, 2)$, $\mathbf a_2 = (3, 0, 3)$. Give $r_{11}, r_{12}, r_{22}$.`, a: [3, 3, 3], l: ['r₁₁', 'r₁₂', 'r₂₂'],
        hint: R`$\mathbf q_1 = \tfrac13(1, 2, 2)$; $r_{12} = \mathbf q_1\cdot\mathbf a_2$; then $\mathbf w_2 = \mathbf a_2 - r_{12}\mathbf q_1$.`, sol: R`$r_{11} = 3$. $r_{12} = \tfrac13(3 + 0 + 6) = 3$. $\mathbf w_2 = (3, 0, 3) - (1, 2, 2) = (2, -2, 1)$, so $r_{22} = 3$.`,
        miss: [[[3, 9, 3], R`$r_{12}$ uses the unit vector $\mathbf q_1$, not $\mathbf a_1$: divide $\mathbf a_1\cdot\mathbf a_2 = 9$ by $\|\mathbf a_1\| = 3$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Least squares with QR', goal: 'Solve least squares by Rc = Qᵀb and explain why it beats forming AᵀA.', b: [
      ['p', R`Substitute $A = QR$ into the normal equations: $R^{\mathsf T}Q^{\mathsf T}QR\mathbf c = R^{\mathsf T}Q^{\mathsf T}\mathbf b$, and $Q^{\mathsf T}Q = I$ collapses it to a triangular system solved by back-substitution. This avoids $A^{\mathsf T}A$, whose condition number is the <b>square</b> of $A$'s.`],
      ['an', R`Measuring a slightly blurry photo is fine. Photocopying it first, then measuring the copy, doubles the blur. Forming $A^{\mathsf T}A$ is the photocopy.`],
      ['rule', 'QR least squares', R`$$A = QR \implies R\mathbf c = Q^{\mathsf T}\mathbf b, \qquad \mathbf p = QQ^{\mathsf T}\mathbf b.$$
Numerically: $\kappa(A^{\mathsf T}A) = \kappa(A)^2$. With about 16 digits of precision, an answer loses roughly $\log_{10}\kappa$ digits; through $A^{\mathsf T}A$ it loses twice as many.`],
      ['ex', 'Using lesson 6', R`$A$ with columns $(3, 0, 4)$, $(2, 1, 1)$; $\mathbf b = (5, 1, 5)$.`, [
        R`$Q^{\mathsf T}\mathbf b$: $\mathbf q_1\cdot\mathbf b = 3 + 4 = 7$; $\ \mathbf q_2\cdot\mathbf b = \tfrac1{\sqrt2}(4 + 1 - 3) = \sqrt2$.`,
        R`Back-substitute: $\sqrt2\,c_2 = \sqrt2 \Rightarrow c_2 = 1$; $\ 5c_1 + 2(1) = 7 \Rightarrow c_1 = 1$.`,
        R`Check: $A(1, 1) = (5, 1, 5) = \mathbf b$ ✓, so here $\mathbf b$ was in the column space and the residual is zero.`]],
      ['trap', R`Believing the normal equations are wrong. They are exactly right in exact arithmetic; the trouble is only rounding error when $A$ is ill-conditioned.`],
      ['ck', { k: 'num', q: R`$\kappa(A) = 10^{3}$. What is $\kappa(A^{\mathsf T}A)$?`, a: 1e6,
        hint: R`It squares.`, sol: R`$(10^3)^2 = 10^6$: roughly 6 digits lost instead of 3.`, miss: [[2000, R`Condition numbers multiply, they do not add: $\kappa^2$.`], [1000, R`Forming $A^{\mathsf T}A$ squares the condition number.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Gram–Schmidt in floating point', goal: 'See how classical Gram–Schmidt loses orthogonality, and what professionals use instead.', b: [
      ['p', R`On a computer, numbers are rounded. <b>Classical</b> Gram–Schmidt computes every coefficient $\langle \mathbf v_j, \mathbf q_i\rangle$ from the original $\mathbf v_j$. Tiny rounding errors in $\mathbf q_1$ then survive in $\mathbf q_3$, and for nearly dependent inputs the output can be far from orthogonal. <b>Modified</b> Gram–Schmidt subtracts one shadow at a time and recomputes each coefficient from the partly-cleaned vector. Libraries usually use <b>Householder reflections</b> (chapter 4) instead: orthogonal by construction.`],
      ['an', R`Cleaning a window with a dirty cloth: wipe all the streaks at once and you smear dirt back on. Wipe one streak, rinse, wipe the next: far cleaner.`],
      ['rule', 'Classical vs modified', R`Classical: $\mathbf w_j = \mathbf v_j - \sum_{i\lt j}\langle \mathbf v_j, \mathbf q_i\rangle\mathbf q_i$.<br>Modified: $\mathbf w \leftarrow \mathbf v_j$; for $i = 1, \dots, j-1$: $\mathbf w \leftarrow \mathbf w - \langle \mathbf w, \mathbf q_i\rangle\mathbf q_i$.<br>Identical in exact arithmetic. Loss of orthogonality $\|Q^{\mathsf T}Q - I\|$: classical up to about $\varepsilon\kappa^2$, modified about $\varepsilon\kappa$, Householder about $\varepsilon$ (machine precision $\varepsilon \approx 10^{-16}$). <code>numpy.linalg.qr</code> uses Householder (LAPACK).`],
      ['ex', 'A famous breakdown (Läuchli)', R`$\mathbf v_1 = (1, \varepsilon, 0, 0)$, $\mathbf v_2 = (1, 0, \varepsilon, 0)$, $\mathbf v_3 = (1, 0, 0, \varepsilon)$, with $\varepsilon$ so small that the computer rounds $1 + \varepsilon^2$ to $1$.`, [
        R`Both methods: $\mathbf q_1 = \mathbf v_1$ (its length rounds to 1) and $\mathbf q_2 = \tfrac1{\sqrt2}(0, -1, 1, 0)$.`,
        R`Classical: $\langle \mathbf v_3, \mathbf q_2\rangle = 0$, so $\mathbf w_3 = \mathbf v_3 - \mathbf q_1 = (0, -\varepsilon, 0, \varepsilon)$ and $\mathbf q_3 = \tfrac1{\sqrt2}(0, -1, 0, 1)$. Then $\mathbf q_2\cdot\mathbf q_3 = \tfrac12$: a $60^\circ$ angle, not $90^\circ$ ✗.`,
        R`Modified: after removing $\mathbf q_1$, $\mathbf w = (0, -\varepsilon, 0, \varepsilon)$ has $\langle \mathbf w, \mathbf q_2\rangle = \varepsilon/\sqrt2 \ne 0$; removing it gives $\mathbf q_3 = \tfrac1{\sqrt6}(0, -1, -1, 2)$, and $\mathbf q_2\cdot\mathbf q_3 = 0$ ✓.`]],
      ['trap', R`Trusting $Q$ from a hand-written classical Gram–Schmidt on real data. Check $\|Q^{\mathsf T}Q - I\|$, or call a library QR. If you must use Gram–Schmidt, run it twice ("reorthogonalization").`],
      ['ck', { k: 'num', q: R`In the classical run above, what is the angle in degrees between the computed $\mathbf q_2$ and $\mathbf q_3$?`, a: 60,
        hint: R`$\mathbf q_2\cdot\mathbf q_3 = \tfrac12$ and both are unit vectors.`, sol: R`$\arccos\tfrac12 = 60^\circ$, a catastrophic failure of orthogonality.`, l: 'angle in degrees',
        miss: [[90, R`That is what exact arithmetic would give; the classical floating-point run does not.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Fitting a line is a projection', goal: 'Fit y = c0 + c1 x by least squares and see the residual as perpendicular to the columns.', b: [
      ['p', R`Data points $(x_i, y_i)$ rarely lie on one line. Write the wish "$c_0 + c_1x_i = y_i$ for every $i$" as $A\mathbf c = \mathbf y$ with columns $\mathbf 1 = (1, \dots, 1)$ and $\mathbf x = (x_1, \dots, x_n)$. It has no exact solution, so take the projection of $\mathbf y$ onto $\operatorname{Col}(A)$. That minimizes the sum of squared vertical errors: <b>least squares</b>.`],
      ['an', R`A tightrope through a crowd of balloons, each tied to the rope by a vertical spring. The rope settles where the total spring energy (sum of squared stretches) is smallest.`],
      ['rule', 'Least-squares line', R`$$A = \begin{bmatrix} 1 & x_1 \\ \vdots & \vdots \\ 1 & x_n \end{bmatrix}, \qquad A^{\mathsf T}A = \begin{bmatrix} n & \sum x_i \\ \sum x_i & \sum x_i^2 \end{bmatrix}, \qquad A^{\mathsf T}\mathbf y = \begin{bmatrix} \sum y_i \\ \sum x_iy_i \end{bmatrix}.$$
Residuals $r_i = y_i - (c_0 + c_1x_i)$ satisfy $\sum r_i = 0$ and $\sum x_ir_i = 0$: $\mathbf r \perp \mathbf 1$ and $\mathbf r \perp \mathbf x$. If $\sum x_i = 0$ (centred $x$), the columns are orthogonal and $c_0 = \bar y$, $c_1 = \sum x_iy_i/\sum x_i^2$.`],
      ['viz', 'lsq2d', 'Drag any data point. The blue line is the least-squares fit; the red dashes are the residuals. The panel shows the two orthogonality conditions staying at 0.', {}],
      ['ex', 'Centred data', R`Points $(-3, -2), (-1, 0), (1, 0), (3, 3)$.`, [
        R`$\sum x_i = 0$, so the columns $\mathbf 1$ and $\mathbf x$ are orthogonal.`,
        R`$c_0 = \bar y = 1/4 = 0.25$.`,
        R`$c_1 = \dfrac{\sum x_iy_i}{\sum x_i^2} = \dfrac{6 + 0 + 0 + 9}{9 + 1 + 1 + 9} = \dfrac{15}{20} = 0.75$.`,
        R`Residuals: $-2 - (0.25 - 2.25) = 0$, $0 - (-0.5) = 0.5$, $0 - 1 = -1$, $3 - 2.5 = 0.5$. Sum $= 0$ ✓.`]],
      ['trap', R`Minimizing perpendicular distances to the line. Least squares measures <b>vertical</b> errors (in $y$), because only $\mathbf y$ is being approximated. Perpendicular distances give a different line (total least squares, related to PCA).`],
      ['ck', { k: 'vec', q: R`Fit $y = c_0 + c_1x$ to $(-1, 0), (0, 2), (1, 1)$.`, a: [1, 0.5], l: ['c₀', 'c₁'],
        hint: R`$\sum x_i = 0$, so use the centred shortcuts.`, sol: R`$c_0 = \bar y = 3/3 = 1$. $c_1 = \dfrac{0 + 0 + 1}{1 + 0 + 1} = \tfrac12$. Residuals $-0.5, 1, -0.5$: they sum to 0 ✓ and $\sum x_ir_i = 0.5 + 0 - 0.5 = 0$ ✓.`,
        miss: [[[1, 1], R`$c_1 = \sum x_iy_i / \sum x_i^2 = 1/2$; don't forget the denominator.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Fourier series are projections', goal: 'Compute Fourier coefficients as orthogonal-basis coordinates of a function.', b: [
      ['p', R`On $[-\pi, \pi]$, the functions $1, \cos t, \sin t, \cos 2t, \sin 2t, \dots$ are pairwise orthogonal for $\langle f, g\rangle = \int_{-\pi}^{\pi} fg\,dt$. So the best approximation of a function $f$ by a trigonometric polynomial is its projection onto them, and each coefficient is one ratio of integrals, exactly the orthogonal-basis formula from chapter 5.`],
      ['an', R`A graphic equalizer. Each slider is one frequency; because the frequencies are orthogonal, setting one slider never disturbs the reading of another.`],
      ['rule', 'Fourier coefficients', R`$\|\cos nt\|^2 = \|\sin nt\|^2 = \pi$ for $n \ge 1$, and $\|1\|^2 = 2\pi$. So
$$a_0 = \frac{\langle f, 1\rangle}{2\pi}, \qquad a_n = \frac1\pi\int_{-\pi}^{\pi} f(t)\cos nt\,dt, \qquad b_n = \frac1\pi\int_{-\pi}^{\pi} f(t)\sin nt\,dt,$$
and $S_N = a_0 + \sum_{n=1}^N (a_n\cos nt + b_n\sin nt)$ is the projection of $f$ onto the first $2N + 1$ basis functions.`],
      ['viz', 'funcip', 'Check orthogonality: try sin t with sin 2t, cos t with sin 3t, cos 2t with 1. Then pick f = t and g = sin t: ⟨t, sin t⟩ = 2π, so b₁ = 2.', { f: 't', g: 'sin t' }],
      ['ex', 'f(t) = t', R`Find the Fourier coefficients of $f(t) = t$ on $[-\pi, \pi]$.`, [
        R`$t\cos nt$ and $t$ are odd, so $a_n = 0$ and $a_0 = 0$.`,
        R`Integration by parts: $\int_{-\pi}^{\pi} t\sin nt\,dt = \dfrac{2\pi(-1)^{n+1}}{n}$.`,
        R`So $b_n = \dfrac{2(-1)^{n+1}}{n}$: $b_1 = 2$, $b_2 = -1$, $b_3 = \tfrac23$, …`,
        R`$t \approx 2\sin t - \sin 2t + \tfrac23\sin 3t - \dots$ ✓.`]],
      ['trap', R`Forgetting to divide by $\|\sin nt\|^2 = \pi$ (or using $2\pi$, which is only right for the constant function).`],
      ['ck', { k: 'num', q: R`For $f(t) = t$ on $[-\pi, \pi]$, what is $b_4$?`, a: -0.5,
        hint: R`$b_n = 2(-1)^{n+1}/n$.`, sol: R`$2(-1)^5/4 = -\tfrac12$.`, miss: [[0.5, R`$(-1)^{n+1}$ with $n = 4$ is $-1$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Parseval proves 1 + 1/4 + 1/9 + … = π²/6', goal: 'Use Parseval’s identity in a function space to sum a famous series.', b: [
      ['p', R`Parseval's identity (chapter 5, lesson 6) says the squared length of a vector equals the sum of its squared coordinates, weighted by the squared lengths of an orthogonal basis. In a function space with infinitely many basis functions it still holds (the trigonometric system is <b>complete</b>). Apply it to $f(t) = t$, and a centuries-old problem (the Basel problem, solved by Euler) falls out.`],
      ['an', R`Counting a pile of coins two ways: by weighing the whole pile, and by adding up the weights of each denomination. Both give the same total, and that equation can reveal something you did not know.`],
      ['rule', 'Parseval and Bessel', R`For an orthogonal basis $\{\mathbf a_n\}$ and coordinates $c_n$:
$$\|f\|^2 = \sum_n c_n^2\,\|\mathbf a_n\|^2 \quad (\text{Parseval}), \qquad \sum_{n \le N} c_n^2\|\mathbf a_n\|^2 \le \|f\|^2 \quad (\text{Bessel, any } N).$$
Bessel holds for any orthogonal set; equality in the limit is completeness.`],
      ['ex', 'The Basel problem', R`Apply Parseval to $f(t) = t$ on $[-\pi, \pi]$, using $b_n = 2(-1)^{n+1}/n$ and $\|\sin nt\|^2 = \pi$.`, [
        R`Left: $\|t\|^2 = \int_{-\pi}^{\pi} t^2\,dt = \dfrac{2\pi^3}{3}$.`,
        R`Right: $\sum_n b_n^2\,\pi = \pi\sum_n \dfrac{4}{n^2}$.`,
        R`Equate: $\dfrac{2\pi^3}{3} = 4\pi\sum \dfrac1{n^2}$, so $\displaystyle\sum_{n=1}^\infty \frac1{n^2} = \frac{\pi^2}{6}$ ✓.`]],
      ['trap', R`Applying Parseval with a truncated basis and expecting equality. With finitely many terms you only get Bessel's inequality; the gap is $\|f - S_N\|^2$, the squared error of the projection.`],
      ['ck', { k: 'num', q: R`So what is $1 + \tfrac14 + \tfrac19 + \tfrac1{16} + \cdots$ (3 decimals)?`, a: Math.PI * Math.PI / 6,
        hint: R`$\pi^2/6$.`, sol: R`$\pi^2/6 \approx 1.645$.`, miss: [[Math.PI * Math.PI / 3, R`Recheck: $2\pi^3/3 = 4\pi S$ gives $S = \pi^2/6$.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'Orthogonal polynomials', goal: 'Build Legendre polynomials by Gram–Schmidt on 1, t, t², ….', b: [
      ['p', R`Run Gram–Schmidt on the monomials $1, t, t^2, t^3, \dots$ with $\langle f, g\rangle = \int_{-1}^{1} fg\,dt$. Out come the <b>Legendre polynomials</b>, an orthogonal basis of polynomials. Different inner products (weights, intervals) give other famous families (Chebyshev, Hermite, Laguerre), used in numerical integration, physics and spectral methods.`],
      ['an', R`The monomials $1, t, t^2, \dots$ are like fence posts that all lean the same way (on $[0, 1]$ they look very alike). Gram–Schmidt stands each one up straight.`],
      ['rule', 'First Legendre polynomials (up to scaling)', R`$$P_0 = 1, \quad P_1 = t, \quad P_2 \propto t^2 - \tfrac13, \quad P_3 \propto t^3 - \tfrac35 t.$$
Useful integrals: $\int_{-1}^1 t^{k}\,dt = \dfrac{2}{k + 1}$ for even $k$, and $0$ for odd $k$. Standard scaling makes $P_n(1) = 1$: $P_2 = \tfrac12(3t^2 - 1)$, $P_3 = \tfrac12(5t^3 - 3t)$.`],
      ['viz', 'funcip', 'On [−1, 1]: pick f = 1 and g = (3t² − 1)/2, then f = t with the same g. Both are orthogonal. Compare f = 1 with g = t²: not orthogonal.', { a: -1, b: 1, al: '-1', bl: '1', r: 2, sx: 1.9, f: '1', g: '(3t² − 1)/2', list: ['1', 't', 't²', '(3t² − 1)/2', '|t|'] }],
      ['ex', 'Build P₂', R`Gram–Schmidt step for $t^2$ against $1$ and $t$.`, [
        R`$\langle t^2, t\rangle = \int t^3 = 0$: no $t$ component.`,
        R`$\dfrac{\langle t^2, 1\rangle}{\langle 1, 1\rangle} = \dfrac{2/3}{2} = \dfrac13$.`,
        R`$\mathbf w_3 = t^2 - \tfrac13$. Check: $\int_{-1}^1 (t^2 - \tfrac13)\,dt = \tfrac23 - \tfrac23 = 0$ ✓.`]],
      ['trap', R`Using $[0, 1]$ by habit. On $[0, 1]$ the odd integrals are not zero and the polynomials come out different (the "shifted" Legendre polynomials).`],
      ['ck', { k: 'num', q: R`In the step for $t^3$, find the coefficient $\dfrac{\langle t^3, t\rangle}{\langle t, t\rangle}$ on $[-1, 1]$.`, a: 0.6,
        hint: R`$\langle t^3, t\rangle = \int t^4 = 2/5$ and $\langle t, t\rangle = 2/3$.`, sol: R`$\dfrac{2/5}{2/3} = \dfrac35$, giving $P_3 \propto t^3 - \tfrac35 t$.`,
        miss: [[0.4, R`That is just $\langle t^3, t\rangle$. Divide by $\langle t, t\rangle = 2/3$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'PCA: the best subspace to project onto', goal: 'Explain PCA as choosing the orthonormal basis whose projection loses the least.', b: [
      ['p', R`Principal component analysis (<b>PCA</b>) compresses centred data points $\mathbf x_1, \dots, \mathbf x_m \in \mathbb R^d$ by projecting them onto a $k$-dimensional subspace. Which subspace? The one with the smallest total squared residual. By Pythagoras, that is the same as the one that keeps the most squared length (variance). The answer: the span of the top $k$ eigenvectors of the covariance matrix $X^{\mathsf T}X$ (rows of $X$ = data points).`],
      ['an', R`Photographing a flat-ish cloud of birds. Choose the camera angle that shows the flock spread out the most; the depth you lose is what varies least.`],
      ['rule', 'PCA by Pythagoras', R`For $Q$ ($d\times k$) with orthonormal columns:
$$\sum_i \|\mathbf x_i - QQ^{\mathsf T}\mathbf x_i\|^2 = \sum_i\|\mathbf x_i\|^2 - \sum_i\|Q^{\mathsf T}\mathbf x_i\|^2.$$
The first sum on the right is fixed, so minimizing the error = maximizing $\sum\|Q^{\mathsf T}\mathbf x_i\|^2 = \operatorname{tr}(Q^{\mathsf T}X^{\mathsf T}XQ)$. The maximum is the sum of the top $k$ eigenvalues of $X^{\mathsf T}X$, reached by its top $k$ eigenvectors (orthonormal by the spectral theorem).`],
      ['ex', 'Four points', R`Centred data $(2, 2), (-2, -2), (1, -1), (-1, 1)$. Compare the lines through $\mathbf q = \tfrac1{\sqrt2}(1, 1)$ and $\mathbf q' = \tfrac1{\sqrt2}(1, -1)$.`, [
        R`Total $\sum\|\mathbf x_i\|^2 = 8 + 8 + 2 + 2 = 20$.`,
        R`Along $\mathbf q$: coordinates $2\sqrt2, -2\sqrt2, 0, 0$; kept $= 16$, error $= 4$.`,
        R`Along $\mathbf q'$: coordinates $0, 0, \sqrt2, -\sqrt2$; kept $= 4$, error $= 16$.`,
        R`PCA picks $\mathbf q$ ✓. Indeed $X^{\mathsf T}X = \begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix}$ has top eigenvalue $16$ with eigenvector $(1, 1)$.`]],
      ['trap', R`Forgetting to centre. PCA on uncentred data finds the direction of the mean, not of the spread.`],
      ['ck', { k: 'num', q: R`Centred data has $\sum\|\mathbf x_i\|^2 = 50$. Projecting onto the top 2 principal directions keeps $\sum\|Q^{\mathsf T}\mathbf x_i\|^2 = 42$. What is the total squared reconstruction error?`, a: 8,
        hint: R`Pythagoras: kept + lost = total.`, sol: R`$50 - 42 = 8$.`, miss: [[92, R`The pieces add up to the total; subtract.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Inner products inside modern ML', goal: 'Recognize inner products in attention, kernels and similarity search, and why attention divides by √d.', b: [
      ['p', R`Almost every modern model compares things with inner products.<br>• <b>Attention</b> (transformers): a query $\mathbf q$ scores every key $\mathbf k_j$ by $\mathbf q\cdot\mathbf k_j/\sqrt d$, and a softmax turns the scores into weights.<br>• <b>Kernels</b>: $k(\mathbf x, \mathbf y) = \langle\varphi(\mathbf x), \varphi(\mathbf y)\rangle$ is an inner product after a feature map $\varphi$, computed without ever building $\varphi$ (the "kernel trick"). Its Gram matrix $K_{ij} = k(\mathbf x_i, \mathbf x_j)$ is always positive semidefinite.<br>• <b>Retrieval</b>: embeddings are normalized so that the dot product is cosine similarity, and nearest-neighbour search by angle is fast.`],
      ['an', R`Matchmaking by questionnaire. Each person is a vector of answers; the dot product is the compatibility score. Attention lets each word ask all the others "how compatible are we?" and listen to the best matches.`],
      ['rule', 'Why √d', R`If $\mathbf q, \mathbf k \in \mathbb R^d$ have independent entries with mean 0 and variance 1, then $\mathbf q\cdot\mathbf k = \sum_i q_ik_i$ is a sum of $d$ independent terms of variance 1, so $\operatorname{Var}(\mathbf q\cdot\mathbf k) = d$ and its typical size is $\sqrt d$. Dividing by $\sqrt d$ keeps scores of size about 1, so the softmax does not saturate (put almost all weight on one key) and gradients stay healthy.`],
      ['ex', 'A kernel without features', R`$k(\mathbf x, \mathbf y) = (\mathbf x\cdot\mathbf y)^2$ on $\mathbb R^2$ with $\mathbf x = (1, 2)$, $\mathbf y = (3, 1)$.`, [
        R`Kernel: $(3 + 2)^2 = 25$.`,
        R`Feature map: $\varphi(\mathbf x) = (x_1^2, \sqrt2x_1x_2, x_2^2)$, so $\varphi(\mathbf x) = (1, 2\sqrt2, 4)$, $\varphi(\mathbf y) = (9, 3\sqrt2, 1)$.`,
        R`$\varphi(\mathbf x)\cdot\varphi(\mathbf y) = 9 + 12 + 4 = 25$ ✓. The kernel computed a 3-dimensional inner product using only a 2-dimensional one.`]],
      ['trap', R`Treating any similarity function as a kernel. It must produce positive semidefinite Gram matrices for every set of points; otherwise the "geometry" behind it does not exist and methods like SVMs can fail.`],
      ['ck', { k: 'num', q: R`Attention with head dimension $d = 64$ and random unit-variance entries: what is the typical size (standard deviation) of the raw score $\mathbf q\cdot\mathbf k$?`, a: 8,
        hint: R`Variance $d$; standard deviation $\sqrt d$.`, sol: R`$\sqrt{64} = 8$, which is why scores are divided by 8.`,
        miss: [[64, R`64 is the variance. The standard deviation is its square root.`]] }],
      ['ck', { k: 'num', q: R`With $k(\mathbf x, \mathbf y) = (\mathbf x\cdot\mathbf y)^2$, compute $k\big((1, -1), (2, 3)\big)$.`, a: 1,
        hint: R`Dot first, then square.`, sol: R`$(2 - 3)^2 = 1$.`, miss: [[-1, R`Square the dot product: $(-1)^2 = 1$.`], [13, R`Square the dot product, not each entry: $(\mathbf x\cdot\mathbf y)^2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Apply Gram–Schmidt to $(1, 2)$, $(3, 1)$ and give the orthonormal basis.`, R`Coefficient $\dfrac{(3,1)\cdot(1,2)}{(1,2)\cdot(1,2)}$.`, R`Coefficient $5/5 = 1$, so $\mathbf w_2 = (3, 1) - (1, 2) = (2, -1)$. $\mathbf q_1 = \tfrac1{\sqrt5}(1, 2)$, $\mathbf q_2 = \tfrac1{\sqrt5}(2, -1)$.`],
    [2, R`Apply Gram–Schmidt to $\mathbf 1 = (1, 1, 1, 1)$ and $\mathbf x = (1, 2, 3, 4)$. What familiar statistical operation did the second step perform?`, R`The coefficient on $\mathbf 1$ is an average.`, R`$\mathbf w_2 = \mathbf x - \tfrac{10}{4}\mathbf 1 = (-1.5, -0.5, 0.5, 1.5)$. Removing the component along $\mathbf 1$ subtracts the mean: it <b>centres</b> the data. That is why centring makes the intercept and slope columns orthogonal in regression.`],
    [2, R`Find the thin QR factorization of $A$ with columns $(1, 1, 0)$ and $(1, 0, 1)$.`, R`Use lessons 1–2: $\mathbf q_1 = \tfrac1{\sqrt2}(1, 1, 0)$, $\mathbf q_2 = \tfrac1{\sqrt6}(1, -1, 2)$.`, R`$r_{11} = \sqrt2$, $r_{12} = \mathbf q_1\cdot\mathbf a_2 = 1/\sqrt2$, $r_{22} = \|\mathbf w_2\| = \|(\tfrac12, -\tfrac12, 1)\| = \sqrt{3/2}$. So $R = \begin{bmatrix} \sqrt2 & 1/\sqrt2 \\ 0 & \sqrt{3/2} \end{bmatrix}$. Check: $\tfrac1{\sqrt2}\mathbf q_1 + \sqrt{3/2}\,\mathbf q_2 = (\tfrac12, \tfrac12, 0) + (\tfrac12, -\tfrac12, 1) = (1, 0, 1)$ ✓.`],
    [2, R`Fit $y = c_0 + c_1x$ to $(0, 1), (1, 3), (2, 4), (3, 4)$ and check both orthogonality conditions.`, R`$n = 4$, $\sum x = 6$, $\sum x^2 = 14$, $\sum y = 12$, $\sum xy = 23$.`, R`$4c_0 + 6c_1 = 12$ and $6c_0 + 14c_1 = 23$. Then $c_1 = (4\cdot23 - 6\cdot12)/(4\cdot14 - 36) = 20/20 = 1$ and $c_0 = (12 - 6)/4 = 1.5$. Residuals: $-0.5, 0.5, 0.5, -0.5$. $\sum r = 0$ ✓, $\sum xr = 0 + 0.5 + 1 - 1.5 = 0$ ✓. Squared error $= 1$.`],
    [3, R`Show that if $A = QR$ (thin, $R$ invertible) then the normal equations reduce to $R\mathbf c = Q^{\mathsf T}\mathbf b$, and that $A^{\mathsf T}A = R^{\mathsf T}R$.`, R`Substitute and use $Q^{\mathsf T}Q = I$.`, R`$A^{\mathsf T}A = R^{\mathsf T}Q^{\mathsf T}QR = R^{\mathsf T}R$ (this is the Cholesky factorization of $A^{\mathsf T}A$). The normal equations become $R^{\mathsf T}R\mathbf c = R^{\mathsf T}Q^{\mathsf T}\mathbf b$; $R^{\mathsf T}$ is invertible, so $R\mathbf c = Q^{\mathsf T}\mathbf b$.`],
    [3, R`Find the Fourier coefficients $a_0, a_1, a_2, a_3$ of $f(t) = |t|$ on $[-\pi, \pi]$.`, R`$|t|$ is even, so all $b_n = 0$. Use $\int_0^\pi t\cos nt\,dt = \dfrac{(-1)^n - 1}{n^2}$.`, R`$a_0 = \dfrac{1}{2\pi}\int_{-\pi}^{\pi}|t|\,dt = \dfrac{\pi}{2}$. $a_n = \dfrac{2}{\pi}\cdot\dfrac{(-1)^n - 1}{n^2}$: $a_1 = -\dfrac4\pi$, $a_2 = 0$, $a_3 = -\dfrac{4}{9\pi}$. So $|t| \approx \dfrac\pi2 - \dfrac4\pi\Big(\cos t + \dfrac{\cos 3t}{9} + \cdots\Big)$.`],
    [3, R`Prove that the thin QR factorization with positive diagonal in $R$ is unique.`, R`Suppose $Q_1R_1 = Q_2R_2$. Look at $Q_2^{\mathsf T}Q_1 = R_2R_1^{-1}$.`, R`$R_2R_1^{-1}$ is upper triangular with positive diagonal. It equals $Q_2^{\mathsf T}Q_1$; one checks $(R_2R_1^{-1})^{\mathsf T}(R_2R_1^{-1}) = R_1^{-\mathsf T}A^{\mathsf T}AR_1^{-1} = R_1^{-\mathsf T}R_1^{\mathsf T}R_1R_1^{-1} = I$, so it is an orthogonal upper triangular matrix: diagonal with entries $\pm1$ (chapter 4 practice). Positive diagonal forces $I$, so $R_1 = R_2$ and then $Q_1 = Q_2$.`],
    [3, R`Show that projecting onto $\operatorname{span}\{1, \cos t, \sin t, \dots, \cos Nt, \sin Nt\}$ gives the best approximation of $f$ in the sense of least squared error, and write the error with Bessel's inequality.`, R`Closest point theorem plus Pythagoras.`, R`$S_N$ is the orthogonal projection, so by the closest point theorem it minimizes $\|f - g\|$ over all $g$ in the span. Pythagoras: $\|f - S_N\|^2 = \|f\|^2 - \|S_N\|^2 = \|f\|^2 - \big(2\pi a_0^2 + \pi\sum_{n\le N}(a_n^2 + b_n^2)\big) \ge 0$, which is Bessel's inequality.`],
    [4, R`Continue Gram–Schmidt on $[-1, 1]$ to find $P_3$ and verify it is orthogonal to $P_2 = t^2 - \tfrac13$.`, R`$t^3$ is odd: only odd basis functions ($t$) can appear in its correction.`, R`$\langle t^3, 1\rangle = 0$, $\langle t^3, t^2 - \tfrac13\rangle = 0$ (odd integrands), and $\langle t^3, t\rangle/\langle t, t\rangle = \tfrac35$. So $P_3 \propto t^3 - \tfrac35t$, standardized as $\tfrac12(5t^3 - 3t)$. Orthogonal to $P_2$: $(t^3 - \tfrac35 t)(t^2 - \tfrac13)$ is odd, so its integral is $0$ ✓.`],
    [4, R`Prove that every kernel Gram matrix $K_{ij} = \langle\varphi(\mathbf x_i), \varphi(\mathbf x_j)\rangle$ is positive semidefinite, and that it is positive definite exactly when the $\varphi(\mathbf x_i)$ are linearly independent.`, R`Compute $\mathbf c^{\mathsf T}K\mathbf c$.`, R`$\mathbf c^{\mathsf T}K\mathbf c = \sum_{i,j}c_ic_j\langle\varphi(\mathbf x_i), \varphi(\mathbf x_j)\rangle = \big\|\sum_i c_i\varphi(\mathbf x_i)\big\|^2 \ge 0$. It is zero for some $\mathbf c \ne \mathbf 0$ exactly when $\sum c_i\varphi(\mathbf x_i) = \mathbf 0$, i.e. when the features are dependent. (The same argument shows every Gram matrix $A^{\mathsf T}A$ is positive semidefinite.)`],
    [4, R`Ridge regression minimizes $\|A\mathbf c - \mathbf y\|^2 + \lambda\|\mathbf c\|^2$ with $\lambda > 0$. Show its solution is $\mathbf c = (A^{\mathsf T}A + \lambda I)^{-1}A^{\mathsf T}\mathbf y$, that this inverse always exists, and that the "hat matrix" $H = A(A^{\mathsf T}A + \lambda I)^{-1}A^{\mathsf T}$ is symmetric but <b>not</b> a projection.`, R`Rewrite as ordinary least squares with the stacked matrix $\begin{bmatrix} A \\ \sqrt\lambda I \end{bmatrix}$ and right side $\begin{bmatrix} \mathbf y \\ \mathbf 0 \end{bmatrix}$. For the last part, look at eigenvalues.`, R`The stacked problem has normal equations $(A^{\mathsf T}A + \lambda I)\mathbf c = A^{\mathsf T}\mathbf y$. $\mathbf c^{\mathsf T}(A^{\mathsf T}A + \lambda I)\mathbf c = \|A\mathbf c\|^2 + \lambda\|\mathbf c\|^2 > 0$ for $\mathbf c \ne \mathbf 0$, so the matrix is invertible even when $A$'s columns are dependent. $H$ is symmetric. Using the SVD $A = U\Sigma V^{\mathsf T}$, $H$ has eigenvalues $\sigma_i^2/(\sigma_i^2 + \lambda)$, strictly between 0 and 1 for $\sigma_i > 0$, so $H^2 \ne H$: ridge <b>shrinks</b> toward the column space instead of projecting onto it.`]
  ]
});
}
