{
COURSE.push({
  id: 'c4', num: '4', title: 'Extremes on spheres and ellipses', blurb: 'The largest and smallest values of a form on a sphere are r² times its extreme eigenvalues. The Rayleigh quotient, every maximizer, ellipse constraints, Av = λBv, Lagrange, Courant–Fischer, then PCA, LDA and power iteration.',
  lessons: [
    { id: 'l1', lv: 2, title: 'Values on a sphere', goal: 'Find the maximum and minimum of a form on a circle or sphere of radius r.', b: [
      ['p', R`Without a constraint, a form can grow without limit: $q(c\mathbf x) = c^2q(\mathbf x)$. The meaningful question is: among all vectors of a fixed length $r$, which make $q$ biggest and smallest? The answer is read straight off the eigenvalues.`],
      ['an', R`A circular running track laid over a hilly field. As you run round, your height goes up and down. The highest point of the track is where it crosses the steepest uphill axis of the field; the lowest is where it crosses the gentlest one.`],
      ['rule', 'Values on a sphere (Fanout 7.1)', R`$A$ real symmetric, $r > 0$: $$\min_{\|\mathbf x\| = r}\mathbf x^{\mathsf T}A\mathbf x = r^2\lambda_{\min},\qquad \max_{\|\mathbf x\| = r}\mathbf x^{\mathsf T}A\mathbf x = r^2\lambda_{\max}.$$ Each bound is reached at $r$ times a unit eigenvector for that eigenvalue. <b>Why:</b> in principal axes $q = \sum\lambda_iy_i^2$ with $\sum y_i^2 = r^2$, so $r^2\lambda_{\min} \le q \le r^2\lambda_{\max}$. At radius $0$ only $\mathbf x = \mathbf 0$ is allowed and the value is 0.`],
      ['viz', 'qform2d', 'The point is held on the dashed circle of radius 2. Drag it around: q never goes above the green dots or below the amber dots, which sit on the eigen-axes.', { s: [3, 1, 3], x: [2, 0], mode: 'circle', rad: 2 }],
      ['ex', 'Extremes of 3x² + 2xy + 3y² on the circle of radius 2', R`$S = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$, $\lambda = 4$ along $(1,1)/\sqrt2$ and $2$ along $(1,-1)/\sqrt2$.`, [
        R`Max $= r^2\lambda_{\max} = 4\cdot 4 = 16$, at $\pm2\cdot(1,1)/\sqrt2 = \pm(\sqrt2, \sqrt2)$.`,
        R`Min $= 4\cdot 2 = 8$, at $\pm(\sqrt2, -\sqrt2)$.`,
        R`Check: $q(\sqrt2, \sqrt2) = 3\cdot2 + 2\cdot2 + 3\cdot2 = 16$ ✓.`]],
      ['trap', R`Forgetting the $r^2$. On a circle of radius 2 the maximum is $4\lambda_{\max}$, not $\lambda_{\max}$, because $q$ is quadratic.`],
      ['ck', { k: 'num', q: R`$q = 5x^2 + 4xy + 2y^2$ has eigenvalues 6 and 1. What is the maximum of $q$ on the circle $\|\mathbf x\| = 3$?`, a: 54,
        hint: R`$r^2\lambda_{\max}$.`,
        sol: R`$9\cdot 6 = 54$.`,
        miss: [[6, R`That is the maximum on the <i>unit</i> circle. Multiply by $r^2 = 9$.`], [18, R`Multiply by $r^2 = 9$, not $r = 3$.`]] }],
      ['ck', { k: 'num', q: R`Same form, same circle $\|\mathbf x\| = 3$. What is the minimum?`, a: 9,
        hint: R`$r^2\lambda_{\min}$.`,
        sol: R`$9\cdot 1 = 9$, at $\pm3(1, -2)/\sqrt5$.`,
        miss: [[0, R`On the circle $\mathbf x \ne \mathbf 0$; the minimum is $r^2\lambda_{\min} = 9$.`], [1, R`Multiply by $r^2 = 9$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The Rayleigh quotient', goal: 'Compute xᵀAx / xᵀx and see it as a weighted average of eigenvalues.', b: [
      ['p', R`Dividing by the squared length removes the size of $\mathbf x$ and leaves only its direction. That ratio is the <b>Rayleigh quotient</b>. It is the fair way to compare directions.`],
      ['an', R`A weighted class average. Each eigenvalue is a student's score; the weights are how much of $\mathbf x$ points along each eigen-direction. An average can never beat the top score or fall below the bottom one.`],
      ['rule', 'Rayleigh quotient (Fanout 7.1)', R`$A$ real symmetric, $\mathbf x \ne \mathbf 0$: $$\lambda_{\min} \le R_A(\mathbf x) = \frac{\mathbf x^{\mathsf T}A\mathbf x}{\mathbf x^{\mathsf T}\mathbf x} \le \lambda_{\max}.$$ In eigen-coordinates, $R_A(\mathbf x) = \sum_i w_i\lambda_i$ with weights $w_i = y_i^2/\|\mathbf y\|^2 \ge 0$ summing to 1. It is scale-free: $R_A(c\mathbf x) = R_A(\mathbf x)$. At an eigenvector, $R_A(\mathbf v) = \lambda$ exactly.`],
      ['ex', 'Weights you can see', R`$A = \mathrm{diag}(1, 4)$.`, [
        R`$\mathbf x = (1, 1)$: $R = (1 + 4)/2 = 2.5$, the plain average (weights $\tfrac12, \tfrac12$).`,
        R`$\mathbf x = (2, 1)$: $R = (4\cdot1 + 1\cdot4)/5 = 1.6$.`,
        R`Weights $4/5$ and $1/5$: $0.8\cdot1 + 0.2\cdot4 = 1.6$ ✓, between 1 and 4.`]],
      ['trap', R`Comparing raw values $q(\mathbf x)$ for vectors of different lengths to decide which direction is "steeper". A long vector wins by size, not by direction. Divide by $\|\mathbf x\|^2$ first.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf x = (1, 2)$. Compute $R_A(\mathbf x)$.`, a: 2.8,
        hint: R`$\mathbf x^{\mathsf T}A\mathbf x = 2x^2 + 2xy + 2y^2$ and $\mathbf x^{\mathsf T}\mathbf x = 5$.`,
        sol: R`$\mathbf x^{\mathsf T}A\mathbf x = 2 + 4 + 8 = 14$, so $R = 14/5 = 2.8$, inside $[1, 3]$ ✓.`,
        miss: [[14, R`Divide by $\mathbf x^{\mathsf T}\mathbf x = 5$.`], [10, R`The cross term is $2\cdot1\cdot1\cdot2 = 4$: total $14$, then divide by 5.`]] }],
      ['ck', { k: 'choice', q: R`$A = \mathrm{diag}(1, 3, 7)$. Which value can $R_A(\mathbf x)$ take?`, o: [
        [R`5`, true, R`It lies in $[1, 7]$; e.g. $\mathbf x = (0, 1, 1)$ gives $(3 + 7)/2 = 5$.`],
        [R`8`, false, R`Above $\lambda_{\max} = 7$.`],
        [R`0.5`, false, R`Below $\lambda_{\min} = 1$.`]],
        hint: R`The quotient always lies between the smallest and largest eigenvalue.`,
        sol: R`Only values in $[1, 7]$ are possible, and every one of them is attained.` }]
    ]},
    { id: 'l3', lv: 3, title: 'All the points where the extreme is reached', goal: 'List every maximizer and minimizer on the unit sphere, including repeated eigenvalues.', b: [
      ['p', R`"Where is the maximum?" has more than one answer. Since $q(-\mathbf x) = q(\mathbf x)$, maximizers always come in pairs. And if the top eigenvalue is repeated, a whole circle (or sphere) of directions ties for first place.`],
      ["an", R`A round, perfectly level table edge versus a tilted one. On a tilted table one spot of the rim is highest (and, by the form's symmetry, its opposite twin). On a level stretch, every point along it is equally high.`],
      ['rule', 'All maximizers (Fanout 7.1)', R`$A$ real symmetric: $$\operatorname*{argmax}_{\|\mathbf x\| = 1}\mathbf x^{\mathsf T}A\mathbf x = \{\mathbf x : A\mathbf x = \lambda_{\max}\mathbf x,\ \|\mathbf x\| = 1\}.$$ Replace max by min for the bottom eigenspace. A <b>simple</b> extreme eigenvalue (multiplicity 1) gives exactly two unit points $\pm\mathbf v$. A repeated one gives every unit vector in the whole eigenspace.`],
      ['ex', 'A repeated top eigenvalue', R`$A = \mathrm{diag}(5, 5, 2)$ on the unit sphere in $\mathbb R^3$.`, [
        R`$\lambda_{\max} = 5$ with eigenspace $\mathrm{span}(\mathbf e_1, \mathbf e_2)$, 2-dimensional.`,
        R`Maximizers: all $(a, b, 0)$ with $a^2 + b^2 = 1$: a whole circle.`,
        R`$\lambda_{\min} = 2$ is simple: minimizers are just $\pm\mathbf e_3$.`,
        R`Check: $q(a, b, 0) = 5a^2 + 5b^2 = 5$ ✓ for every point of the circle.`]],
      ['trap', R`Giving one maximizer, $\mathbf v$, and forgetting $-\mathbf v$; or, with a repeated eigenvalue, listing only the basis vectors $\mathbf e_1, \mathbf e_2$ instead of every unit combination of them.`],
      ['ck', { k: 'num', q: R`$A = \mathrm{diag}(4, 1, 1)$. How many unit vectors maximize $\mathbf x^{\mathsf T}A\mathbf x$?`, a: 2,
        hint: R`Is $\lambda_{\max} = 4$ simple?`,
        sol: R`Simple, so exactly two: $\pm\mathbf e_1$. (The minimum 1 is repeated, so its minimizers form a whole circle.)`,
        miss: [[1, R`Do not forget $-\mathbf e_1$: $q(-\mathbf x) = q(\mathbf x)$.`]] }],
      ['ck', { k: 'choice', q: R`$A = \mathrm{diag}(3, 1, 3)$. Which set is the set of unit maximizers?`, o: [
        [R`Every unit vector in $\mathrm{span}(\mathbf e_1, \mathbf e_3)$`, true, R`$\lambda_{\max} = 3$ has that 2-dimensional eigenspace.`],
        [R`$\{\mathbf e_1, \mathbf e_3\}$`, false, R`Combinations like $(\mathbf e_1 + \mathbf e_3)/\sqrt2$ also give 3.`],
        [R`$\{\pm\mathbf e_1, \pm\mathbf e_3\}$`, false, R`Still only four points; the full answer is a circle.`]],
        hint: R`Test $\mathbf x = (\mathbf e_1 + \mathbf e_3)/\sqrt2$.`,
        sol: R`$q(a, 0, c) = 3a^2 + 3c^2 = 3$ for every $a^2 + c^2 = 1$.` }]
    ]},
    { id: 'l4', lv: 3, title: 'Ellipse to circle', goal: 'Optimize a form on an axis-aligned ellipse by rescaling to a circle and mapping back.', b: [
      ['p', R`Now the constraint is an ellipse $x_1^2/a^2 + x_2^2/b^2 = 1$ instead of a circle. Trick: substitute $x_1 = ay_1$, $x_2 = by_2$. The ellipse becomes the unit circle in $\mathbf y$, and the previous lessons apply to the new matrix $P^{\mathsf T}AP$.`],
      ['an', R`A rubber ellipse. Stretch it into a circle, solve the easy circle problem, then let the rubber snap back: the answer points snap back with it.`],
      ['rule', 'Ellipse to circle (Fanout 7.1)', R`$$\frac{x_1^2}{a^2} + \frac{x_2^2}{b^2} = 1,\quad \mathbf x = P\mathbf y,\quad P = \mathrm{diag}(a, b),\quad \|\mathbf y\| = 1,\quad q_A(\mathbf x) = \mathbf y^{\mathsf T}P^{\mathsf T}AP\,\mathbf y.$$ Find the extreme eigenvalues and unit eigenvectors of $P^{\mathsf T}AP$; the eigenvalues are the extreme values; map the optimizing $\mathbf y$ back with $\mathbf x = P\mathbf y$.`],
      ['viz', 'qform2d', 'Here q = x₁x₂ and the dashed curve is the ellipse x₁²/4 + x₂² = 1. The point is held on the ellipse. Green dots: maximizers. Amber dots: minimizers.', { s: [0, 0.5, 0], x: [2, 1], mode: 'cons', B: [0.25, 0, 1], fixed: true }],
      ['ex', 'Maximize x₁x₂ on x₁²/4 + x₂² = 1', R`$A = \begin{bmatrix} 0 & 1/2 \\ 1/2 & 0 \end{bmatrix}$, $a = 2$, $b = 1$.`, [
        R`$P^{\mathsf T}AP = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ (the corner entry is $2\cdot\tfrac12\cdot1$).`,
        R`Eigenvalues $\pm1$; for $+1$ the unit eigenvectors are $\mathbf y = \pm(1, 1)/\sqrt2$.`,
        R`Map back: $\mathbf x = P\mathbf y = \pm(\sqrt2, 1/\sqrt2)$. Max value 1; min $-1$ at $\pm(\sqrt2, -1/\sqrt2)$.`,
        R`Check: $2/4 + 1/2 = 1$ ✓ on the ellipse, and $x_1x_2 = \sqrt2\cdot\tfrac1{\sqrt2} = 1$ ✓.`]],
      ['trap', R`Reporting the unit $\mathbf y$ as the answer. $(1,1)/\sqrt2$ is not on the ellipse: $\tfrac{1/2}{4} + \tfrac12 = 0.625 \ne 1$. Always map back with $\mathbf x = P\mathbf y$.`],
      ['ck', { k: 'num', q: R`Find the maximum of $x_1^2 + x_2^2$ on the ellipse $x_1^2/9 + x_2^2/4 = 1$.`, a: 9,
        hint: R`$A = I$, so $P^{\mathsf T}AP = \mathrm{diag}(9, 4)$.`,
        sol: R`Largest eigenvalue 9, at $\mathbf y = \pm\mathbf e_1$, $\mathbf x = (\pm3, 0)$. The farthest points of the ellipse are the ends of the long axis, at squared distance 9.`,
        miss: [[3, R`3 is the distance; $q$ is the <i>squared</i> distance.`], [4, R`That is the minimum.`]] }],
      ['ck', { k: 'vec', q: R`Give the maximizer of $x_1x_2$ on $x_1^2/4 + x_2^2 = 1$ with positive coordinates.`, a: [Math.SQRT2, Math.SQRT1_2],
        hint: R`$\mathbf y = (1,1)/\sqrt2$, then $\mathbf x = (2y_1, y_2)$.`,
        sol: R`$\mathbf x = (2/\sqrt2, 1/\sqrt2) = (\sqrt2, 1/\sqrt2) \approx (1.414, 0.707)$.`,
        miss: [[[Math.SQRT1_2, Math.SQRT1_2], R`That is $\mathbf y$, which is not on the ellipse. Multiply by $P = \mathrm{diag}(2,1)$.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'Any ellipsoid: the square root of B', goal: 'Build B^½ from eigenvalues and turn xᵀBx = 1 into a unit sphere.', b: [
      ['p', R`A general ellipsoid constraint is $\mathbf x^{\mathsf T}B\mathbf x = 1$ with $B$ symmetric positive definite (SPD). The "rescale to a circle" trick needs a matrix square root of $B$: a symmetric $B^{1/2}$ with $B^{1/2}B^{1/2} = B$.`],
      ['an', R`Glasses that undo the stretch. Looking through $B^{1/2}$, the tilted ellipse appears as a perfect circle, and you can solve the circle problem you already know.`],
      ['rule', 'Square root and change of variable (Fanout 7.1)', R`If $B = V\Lambda V^{\mathsf T}$ with all $\lambda_i > 0$, then $B^{1/2} = V\Lambda^{1/2}V^{\mathsf T}$, taking <b>positive</b> square roots of the eigenvalues. Then $$\mathbf y = B^{1/2}\mathbf x:\quad \mathbf x^{\mathsf T}B\mathbf x = \|\mathbf y\|^2 = 1,\qquad \mathbf x^{\mathsf T}A\mathbf x = \mathbf y^{\mathsf T}C\mathbf y,\quad C = B^{-1/2}AB^{-1/2}.$$ $C$ is symmetric, and its extreme eigenvalues are the constrained extreme values.`],
      ['ex', 'Square root of [[5, 4], [4, 5]]', R`Eigenvalues $9$ along $(1,1)/\sqrt2$ and $1$ along $(1,-1)/\sqrt2$.`, [
        R`$B^{1/2} = 3\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} + 1\cdot\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}$.`,
        R`$= \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`,
        R`Check: $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}^2 = \begin{bmatrix} 5 & 4 \\ 4 & 5 \end{bmatrix}$ ✓.`]],
      ['trap', R`Taking square roots of the entries. $\begin{bmatrix} \sqrt5 & 2 \\ 2 & \sqrt5 \end{bmatrix}^2$ has corner $5 + 4 = 9$, not 5. Matrix square roots go through the eigenvalues.`],
      ['ck', { k: 'num', q: R`$B = \begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix}$ has eigenvalues 16 and 4 with eigenvectors $(1,1)$ and $(1,-1)$. What is the top-left entry of $B^{1/2}$?`, a: 3,
        hint: R`$B^{1/2} = 4\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} + 2\cdot\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}$.`,
        sol: R`$B^{1/2} = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$; check $\begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}^2 = \begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix}$ ✓.`,
        miss: [[Math.sqrt(10), R`That is the square root of an entry. Use the eigenvalues: $(4 + 2)/2 = 3$.`], [10, R`Take square roots of the eigenvalues: $\sqrt{16} = 4$, $\sqrt4 = 2$.`]] }],
      ['ck', { k: 'choice', q: R`Why is $C = B^{-1/2}AB^{-1/2}$ symmetric?`, o: [
        [R`$B^{-1/2}$ and $A$ are symmetric, so $C^{\mathsf T} = B^{-1/2}A^{\mathsf T}B^{-1/2} = C$`, true, R`Transpose reverses the order and each factor is symmetric.`],
        [R`Because $B$ is positive definite`, false, R`Positive definiteness lets the root exist; symmetry comes from the transpose rule.`],
        [R`It is not symmetric in general`, false, R`It always is, which is the point: it lets us use the spectral theorem.`]],
        hint: R`Transpose a product of three symmetric matrices.`,
        sol: R`$(XYX)^{\mathsf T} = X^{\mathsf T}Y^{\mathsf T}X^{\mathsf T} = XYX$ when $X$ and $Y$ are symmetric.` }]
    ]},
    { id: 'l6', lv: 3, title: 'The generalized eigenproblem Av = λBv', goal: 'Solve constrained extremes directly from det(A − λB) = 0 and normalize in B.', b: [
      ['p', R`You do not have to build $B^{1/2}$. The eigenproblem for $C$ is equivalent to the <b>generalized eigenproblem</b> $A\mathbf x = \lambda B\mathbf x$, which you solve with $\det(A - \lambda B) = 0$. The only new care is normalization: scale each eigenvector so it satisfies the actual constraint $\mathbf x^{\mathsf T}B\mathbf x = 1$.`],
      ['an', R`Same recipe, different measuring cup. The eigen-directions come out as usual, but "unit length" now means one cup of $B$, not one cup of ordinary length.`],
      ['rule', 'Generalized eigenvectors (Fanout 7.1)', R`With $A$ symmetric and $B$ SPD: $C\mathbf y = \lambda\mathbf y \iff A\mathbf x = \lambda B\mathbf x$ (where $\mathbf y = B^{1/2}\mathbf x$). For $A\mathbf v = \lambda B\mathbf v$, $\mathbf v \ne \mathbf 0$: $$\mathbf x = \frac{\mathbf v}{\sqrt{\mathbf v^{\mathsf T}B\mathbf v}},\qquad \mathbf x^{\mathsf T}A\mathbf x = \lambda.$$ For an extreme $\lambda$, every $B$-unit vector in that generalized eigenspace attains the extremum: include both signs and, if repeated, all combinations.`],
      ['ex', 'Maximize (x₁ + x₂)² subject to 2x₁² + x₂² = 1', R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$, $B = \mathrm{diag}(2, 1)$.`, [
        R`$\det(A - \lambda B) = (1 - 2\lambda)(1 - \lambda) - 1 = 2\lambda^2 - 3\lambda = 0$: $\lambda = 0$ or $\tfrac32$.`,
        R`$\lambda = \tfrac32$: $A - \tfrac32B = \begin{bmatrix} -2 & 1 \\ 1 & -\tfrac12 \end{bmatrix}$, so $\mathbf v = (1, 2)$.`,
        R`$\mathbf v^{\mathsf T}B\mathbf v = 2 + 4 = 6$, so $\mathbf x = \pm(1, 2)/\sqrt6$.`,
        R`Check: $2/6 + 4/6 = 1$ ✓ and $(x_1 + x_2)^2 = 9/6 = \tfrac32$ ✓. The minimum is 0 at $\pm(1,-1)/\sqrt3$.`]],
      ['trap', R`Normalizing to $\|\mathbf v\| = 1$. Then $\mathbf x$ is not on the constraint, and $\mathbf x^{\mathsf T}A\mathbf x \ne \lambda$. Normalize in the actual constraint: divide by $\sqrt{\mathbf v^{\mathsf T}B\mathbf v}$.`],
      ['ck', { k: 'num', q: R`$A = \mathrm{diag}(4, 1)$, $B = \mathrm{diag}(2, 1)$. What is the maximum of $\mathbf x^{\mathsf T}A\mathbf x$ subject to $\mathbf x^{\mathsf T}B\mathbf x = 1$?`, a: 2,
        hint: R`$\det(A - \lambda B) = (4 - 2\lambda)(1 - \lambda)$.`,
        sol: R`$\lambda = 2$ or $1$; the maximum is 2, at $\mathbf x = \pm\mathbf e_1/\sqrt2$.`,
        miss: [[4, R`4 is the largest eigenvalue of $A$ alone, the answer on the unit circle. The constraint here is $2x_1^2 + x_2^2 = 1$.`]] }],
      ['ck', { k: 'num', q: R`Same problem. The maximizer is $\pm(t, 0)$. Find $t > 0$.`, a: Math.SQRT1_2,
        hint: R`$\mathbf v = \mathbf e_1$, $\mathbf v^{\mathsf T}B\mathbf v = 2$.`,
        sol: R`$t = 1/\sqrt2 \approx 0.707$. Check: $2t^2 = 1$ ✓ and $4t^2 = 2$ ✓.`,
        miss: [[1, R`$(1, 0)$ gives $\mathbf x^{\mathsf T}B\mathbf x = 2$, not 1. Normalize in $B$.`], [0.5, R`Divide by $\sqrt2$, not 2.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Lagrange multipliers explain everything', goal: 'Derive Ax = λBx from Lagrange multipliers and read the multiplier as the optimal value.', b: [
      ['p', R`Why do eigenvectors appear at all? The method of Lagrange multipliers says that at a constrained extreme, the gradient of the objective is parallel to the gradient of the constraint. For quadratics that condition is exactly an eigen-equation.`],
      ['an', R`On the highest point of a track, the hill's uphill direction must point straight across the track. If it had any component along the track, you could step that way and climb higher.`],
      ['rule', 'Lagrange for quadratic forms', R`Maximize $f = \mathbf x^{\mathsf T}A\mathbf x$ subject to $g = \mathbf x^{\mathsf T}B\mathbf x = 1$. Set $\nabla f = \mu\nabla g$: $$2A\mathbf x = \mu\,2B\mathbf x \iff A\mathbf x = \mu B\mathbf x.$$ Multiply on the left by $\mathbf x^{\mathsf T}$: $\mathbf x^{\mathsf T}A\mathbf x = \mu\,\mathbf x^{\mathsf T}B\mathbf x = \mu$. So the <b>multiplier is the value</b>. Every critical point is a generalized eigenvector, and the maximum is the largest generalized eigenvalue. With $B = I$ this proves the sphere result.`],
      ['ex', 'A golden maximum', R`Maximize $x^2 + 2xy$ on the unit circle.`, [
        R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 0 \end{bmatrix}$, $B = I$.`,
        R`$\lambda^2 - \lambda - 1 = 0$, so $\lambda = (1 \pm \sqrt5)/2$.`,
        R`Maximum $(1 + \sqrt5)/2 \approx 1.618$, the golden ratio; minimum $(1 - \sqrt5)/2 \approx -0.618$.`]],
      ['trap', R`Thinking the multiplier is just a helper to throw away. Here it is the answer: the optimal value equals $\mu$.`],
      ['ck', { k: 'num', q: R`Maximize $2xy$ on the unit circle $x^2 + y^2 = 1$.`, a: 1,
        hint: R`$A = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$.`,
        sol: R`Eigenvalues $\pm1$; maximum $1$ at $\pm(1,1)/\sqrt2$: $2\cdot\tfrac12 = 1$ ✓.`,
        miss: [[2, R`The off-diagonal entry of $S$ is 1 (half of 2), and the max is its eigenvalue 1.`], [0.5, R`$2xy$ at $x = y = 1/\sqrt2$ is $2\cdot\tfrac12 = 1$.`]] }],
      ['ck', { k: 'num', q: R`Minimize $x^2 + 2xy$ on the unit circle. Give the value to 3 decimal places.`, a: (1 - Math.sqrt(5)) / 2,
        hint: R`The smaller root of $\lambda^2 - \lambda - 1$.`,
        sol: R`$(1 - \sqrt5)/2 \approx -0.618$.`,
        miss: [[0, R`$q$ goes below 0: try $\mathbf x = (1, -2)/\sqrt5$, giving $(1 - 4)/5 = -0.6$.`], [-1, R`Solve $\lambda^2 - \lambda - 1 = 0$ exactly: $(1 - \sqrt5)/2$.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Courant–Fischer: every eigenvalue is an optimum', goal: 'Characterize every eigenvalue by min-max, and use it to bound eigenvalues under change.', b: [
      ['p', R`The largest eigenvalue is the maximum of the Rayleigh quotient. The second largest is the maximum <i>once you forbid the top direction</i>. Pushing this idea gives a formula for every eigenvalue, with no reference to eigenvectors. That makes it the main tool for proving how eigenvalues behave.`],
      ['an', R`Picking a team captain, then a vice-captain from the rest. The vice-captain is the best of those who remain, and it does not matter how you describe "the rest" as long as you remove the captain's direction.`],
      ['rule', 'Courant–Fischer min-max theorem', R`For symmetric $A$ with $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$: $$\lambda_k = \max_{\dim U = k}\ \min_{\mathbf x \in U,\,\mathbf x \ne \mathbf 0} R_A(\mathbf x) = \min_{\dim W = n-k+1}\ \max_{\mathbf x \in W,\,\mathbf x \ne \mathbf 0} R_A(\mathbf x).$$ Special case: $\lambda_2 = \max\{R_A(\mathbf x) : \mathbf x \perp \mathbf v_1\}$. Consequences: <b>Weyl:</b> $|\lambda_k(A + E) - \lambda_k(A)| \le \|E\|_2$ (eigenvalues of symmetric matrices are stable). <b>Cauchy interlacing:</b> eigenvalues of a principal $(n-1)\times(n-1)$ submatrix sit between consecutive eigenvalues of $A$.`],
      ['ex', 'Second eigenvalue as a constrained max', R`$A = \mathrm{diag}(5, 3, 1)$.`, [
        R`$\mathbf v_1 = \mathbf e_1$. Vectors $\perp\mathbf e_1$ are $(0, b, c)$.`,
        R`$R_A(0, b, c) = (3b^2 + c^2)/(b^2 + c^2) \le 3$.`,
        R`Equality at $(0, 1, 0)$, so $\lambda_2 = 3$ ✓.`]],
      ['trap', R`Using Weyl's bound for a nonsymmetric matrix. Eigenvalues of nonsymmetric matrices can move enormously under tiny changes; Courant–Fischer needs symmetry.`],
      ['ck', { k: 'num', q: R`$A$ is symmetric with eigenvalues $10, 5, 2$. $E$ is symmetric with $\|E\|_2 \le 0.3$. What is the largest possible value of $\lambda_2(A + E)$?`, a: 5.3,
        hint: R`Weyl's inequality.`,
        sol: R`$\lambda_2(A + E) \le \lambda_2(A) + \|E\|_2 = 5.3$; $E = 0.3I$ attains it.`,
        miss: [[10.3, R`That bounds $\lambda_1$. Weyl works index by index.`]] }],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 2 & 1 & 0 \\ 1 & 2 & 0 \\ 0 & 0 & 7 \end{bmatrix}$. The top-left 2×2 block has eigenvalues 3 and 1. Interlacing says $\lambda_2(A)$ is at least which of these block eigenvalues? Enter it.`, a: 1,
        hint: R`The eigenvalues of $A$ are $7, 3, 1$. Order the block's between them.`,
        sol: R`Interlacing: $\lambda_1(A) \ge \mu_1 \ge \lambda_2(A) \ge \mu_2 \ge \lambda_3(A)$, i.e. $7 \ge 3 \ge 3 \ge 1 \ge 1$. So $\lambda_2(A) \ge \mu_2 = 1$ (and in fact $\lambda_2 = 3$).`,
        miss: [[3, R`$\lambda_2 \le \mu_1 = 3$ is the <i>upper</i> bound. The lower bound is $\mu_2$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'PCA is a Rayleigh quotient problem', goal: 'Derive principal components as constrained maximizers of variance.', b: [
      ['p', R`Principal component analysis asks: which unit direction $\mathbf w$ spreads the data out the most? The spread of the projections $\mathbf w^{\mathsf T}\mathbf x$ is the variance $\mathbf w^{\mathsf T}\Sigma\mathbf w$, a quadratic form on the unit sphere. You already know the answer.`],
      ['an', R`Photographing a 3D object from the angle that shows the most detail. The best single camera direction captures the largest spread; the next best is the best among directions perpendicular to the first.`],
      ['rule', 'PCA', R`Covariance $\Sigma$ (symmetric PSD) with eigenvalues $\lambda_1 \ge \dots \ge \lambda_d$ and unit eigenvectors $\mathbf v_i$: $$\max_{\|\mathbf w\| = 1}\mathbf w^{\mathsf T}\Sigma\mathbf w = \lambda_1 \text{ at } \mathbf w = \pm\mathbf v_1.$$ The $k$-th component maximizes variance among unit vectors orthogonal to the first $k - 1$ (Courant–Fischer). The best $k$-dimensional subspace maximizes $\mathrm{tr}(W^{\mathsf T}\Sigma W)$ over orthonormal $W$ and is spanned by $\mathbf v_1, \dots, \mathbf v_k$ (<b>Ky Fan</b>). <b>Explained variance ratio</b> of the first $k$: $\sum_{i\le k}\lambda_i/\sum_i\lambda_i$.`],
      ['ex', 'Two features', R`$\Sigma = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$.`, [
        R`Eigenvalues $4$ along $(1,1)/\sqrt2$ and $2$ along $(1,-1)/\sqrt2$.`,
        R`First principal component: $\mathbf v_1 = (1,1)/\sqrt2$, variance 4.`,
        R`Explained variance ratio: $4/(4 + 2) \approx 66.7\%$.`]],
      ['trap', R`Forgetting to center the data. $\Sigma$ is computed from data with the mean subtracted; without centering, the "top direction" often just points at the mean.`],
      ['ck', { k: 'num', q: R`$\Sigma = \mathrm{diag}(6, 3, 1)$. What fraction of the total variance does the first principal component explain?`, a: 0.6,
        hint: R`$\lambda_1/(\lambda_1 + \lambda_2 + \lambda_3)$.`,
        sol: R`$6/10 = 0.6$.`,
        miss: [[6, R`Divide by the total variance $10$.`], [0.9, R`That is the first two components together.`]] }],
      ['ck', { k: 'num', q: R`$\Sigma = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$. What is the variance along the first principal component?`, a: 6,
        hint: R`Trace 7, determinant 6.`,
        sol: R`$\lambda^2 - 7\lambda + 6 = 0$: $\lambda_1 = 6$, along $(2,1)/\sqrt5$.`,
        miss: [[5, R`5 is the variance along the $x_1$-axis. Tilting to $(2,1)$ captures more.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Generalized Rayleigh problems in ML', goal: 'Recognise Av = λBv in LDA and spectral clustering, and power iteration as a Rayleigh method.', b: [
      ['p', R`The constrained problem $\max \mathbf x^{\mathsf T}A\mathbf x$ subject to $\mathbf x^{\mathsf T}B\mathbf x = 1$ is the same as maximizing the ratio $\frac{\mathbf x^{\mathsf T}A\mathbf x}{\mathbf x^{\mathsf T}B\mathbf x}$, the <b>generalized Rayleigh quotient</b>. Several classical ML methods are exactly this problem.`],
      ['an', R`Signal over noise. $A$ measures what you want (separation, spread), $B$ measures what you must pay for it (noise, cluster size). The best direction maximizes the ratio, not the signal alone.`],
      ['rule', 'Three classics', R`<ul><li><b>Fisher LDA:</b> maximize $\dfrac{\mathbf w^{\mathsf T}S_B\mathbf w}{\mathbf w^{\mathsf T}S_W\mathbf w}$ (between-class over within-class scatter) $\Rightarrow S_B\mathbf w = \lambda S_W\mathbf w$. For two classes, $\mathbf w \propto S_W^{-1}(\boldsymbol\mu_1 - \boldsymbol\mu_0)$.</li><li><b>Spectral clustering:</b> relaxing the normalized cut gives $\min \mathbf f^{\mathsf T}L\mathbf f$ subject to $\mathbf f^{\mathsf T}D\mathbf f = 1$, $\mathbf f \perp_D \mathbf 1$ $\Rightarrow L\mathbf f = \lambda D\mathbf f$: use the second-smallest generalized eigenvector (the <b>Fiedler vector</b>). Here $L = D - W$ is the graph Laplacian.</li><li><b>Power iteration:</b> $\mathbf x_{k+1} = A\mathbf x_k/\|A\mathbf x_k\|$ converges to the top eigenvector (if $|\lambda_1| > |\lambda_2|$); for symmetric $A$, $R_A(\mathbf x_k)$ estimates $\lambda_1$ with error shrinking like $(\lambda_2/\lambda_1)^{2k}$, twice as fast as the vector itself.</li></ul>`],
      ['ex', 'Two-class LDA direction', R`Within-class scatter $S_W = \mathrm{diag}(2, 1)$, class means differ by $\boldsymbol\mu_1 - \boldsymbol\mu_0 = (2, 2)$.`, [
        R`$\mathbf w \propto S_W^{-1}(2, 2) = (1, 2)$.`,
        R`The naive direction would be the mean difference $(1, 1)$.`,
        R`LDA tilts away from feature 1 because it is noisier (variance 2): separating along it costs more ✓.`]],
      ['trap', R`Projecting onto the mean difference alone. It ignores the noise shape; LDA "whitens" by $S_W^{-1}$ first.`],
      ['ck', { k: 'vec', q: R`$S_W = \mathrm{diag}(4, 1)$ and $\boldsymbol\mu_1 - \boldsymbol\mu_0 = (4, 1)$. Give the LDA direction (any nonzero multiple is accepted).`, a: [1, 1], par: true,
        hint: R`$S_W^{-1}(\boldsymbol\mu_1 - \boldsymbol\mu_0)$.`,
        sol: R`$(4/4, 1/1) = (1, 1)$.`,
        miss: [[[4, 1], R`That is the mean difference. Multiply by $S_W^{-1}$.`]] }],
      ['ck', { k: 'num', q: R`Power iteration on $A = \mathrm{diag}(2, 1)$ from $\mathbf x_0 = (1, 1)$: after two steps $\mathbf x_2 \propto (4, 1)$. Compute $R_A(\mathbf x_2)$ to 2 decimal places.`, a: 33 / 17,
        hint: R`$\mathbf x^{\mathsf T}A\mathbf x = 2\cdot16 + 1$ and $\mathbf x^{\mathsf T}\mathbf x = 17$.`,
        sol: R`$33/17 \approx 1.94$, already close to $\lambda_1 = 2$. The error $2 - 33/17 = 1/17$ shrinks by about $(1/2)^2 = 1/4$ per step.`,
        miss: [[2, R`Not yet exactly 2: compute $33/17$.`], [33, R`Divide by $\mathbf x^{\mathsf T}\mathbf x = 17$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Find the maximum and minimum of $q = 2x^2 + 2xy + 2y^2$ on the unit circle, and where they occur.`, R`$S = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, R`$\lambda = 3$ along $(1,1)/\sqrt2$ and $1$ along $(1,-1)/\sqrt2$. Max 3 at $\pm(1,1)/\sqrt2$; min 1 at $\pm(1,-1)/\sqrt2$.`],
    [2, R`Same form on the circle of radius 5.`, R`Multiply by $r^2$.`, R`Max $75$ at $\pm5(1,1)/\sqrt2$; min $25$ at $\pm5(1,-1)/\sqrt2$.`],
    [2, R`Compute $R_A(3, -1)$ for $A = \begin{bmatrix} 4 & 1 \\ 1 & 4 \end{bmatrix}$ and check it lies in the right interval.`, R`$\mathbf x^{\mathsf T}A\mathbf x = 4x^2 + 2xy + 4y^2$.`, R`$36 - 6 + 4 = 34$, divided by $10$: $3.4$. Eigenvalues $5, 3$, and $3 \le 3.4 \le 5$ ✓.`],
    [2, R`$A = \mathrm{diag}(2, 2, -1)$. Describe all unit maximizers and minimizers.`, R`Look at the eigenspaces.`, R`Maximum 2 on the whole unit circle $\{(a, b, 0) : a^2 + b^2 = 1\}$. Minimum $-1$ at $\pm\mathbf e_3$ only.`],
    [3, R`Find the maximum of $x_1x_2$ on the ellipse $x_1^2/9 + x_2^2/4 = 1$ and a maximizer. Generalize to $x_1^2/a^2 + x_2^2/b^2 = 1$.`, R`$P = \mathrm{diag}(3, 2)$, $A = \begin{bmatrix} 0 & 1/2 \\ 1/2 & 0 \end{bmatrix}$.`, R`$P^{\mathsf T}AP = \begin{bmatrix} 0 & 3 \\ 3 & 0 \end{bmatrix}$, eigenvalues $\pm3$. Max 3 at $\mathbf y = (1,1)/\sqrt2$, $\mathbf x = (3/\sqrt2, \sqrt2)$; check $\tfrac{9/2}{9} + \tfrac{2}{4} = 1$ ✓ and $x_1x_2 = 3$ ✓. In general $P^{\mathsf T}AP$ has off-diagonal $ab/2$, so the max is $ab/2$ at $(a, b)/\sqrt2$.`],
    [3, R`Find $B^{1/2}$ for $B = \begin{bmatrix} 13 & 12 \\ 12 & 13 \end{bmatrix}$.`, R`Eigenvalues $25$ and $1$.`, R`$B^{1/2} = 5\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} + 1\cdot\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix} = \begin{bmatrix} 3 & 2 \\ 2 & 3 \end{bmatrix}$. Check: $9 + 4 = 13$, $6 + 6 = 12$ ✓.`],
    [3, R`Find the largest value of $x_1^2 + x_2^2$ on the ellipse $2x_1^2 + 2x_1x_2 + x_2^2 = 1$ (the squared distance to its farthest point).`, R`$A = I$, $B = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}$. $I\mathbf x = \lambda B\mathbf x$ means $B\mathbf x = (1/\lambda)\mathbf x$.`, R`The eigenvalues of $B$ are $\mu = (3 \pm \sqrt5)/2$. Generalized eigenvalues are $\lambda = 1/\mu$. Max $= 1/\mu_{\min} = 2/(3 - \sqrt5) = (3 + \sqrt5)/2 \approx 2.618$: the square of the longest semi-axis.`],
    [3, R`Use Lagrange multipliers to show that every critical point of $\mathbf x^{\mathsf T}A\mathbf x$ on the unit sphere is an eigenvector, and that the value there equals its eigenvalue.`, R`$\nabla(\mathbf x^{\mathsf T}A\mathbf x) = 2A\mathbf x$ and $\nabla(\mathbf x^{\mathsf T}\mathbf x) = 2\mathbf x$.`, R`$2A\mathbf x = \mu\cdot2\mathbf x$, so $A\mathbf x = \mu\mathbf x$ with $\|\mathbf x\| = 1$: an eigenvector. Value $\mathbf x^{\mathsf T}A\mathbf x = \mu\mathbf x^{\mathsf T}\mathbf x = \mu$. Since the sphere is compact, max and min exist and are among these critical values: $\lambda_{\max}$ and $\lambda_{\min}$.`],
    [4, R`Prove $\lambda_2 = \max\{R_A(\mathbf x) : \mathbf x \ne \mathbf 0,\ \mathbf x \perp \mathbf v_1\}$ for symmetric $A$.`, R`Write $\mathbf x = \sum y_i\mathbf v_i$ with $y_1 = 0$.`, R`If $\mathbf x \perp \mathbf v_1$, then $y_1 = 0$ and $R_A(\mathbf x) = \sum_{i\ge2}\lambda_iy_i^2/\sum_{i\ge2}y_i^2 \le \lambda_2$, a weighted average of $\lambda_2, \dots, \lambda_n$. Equality at $\mathbf x = \mathbf v_2$, which is $\perp\mathbf v_1$. So the maximum is exactly $\lambda_2$.`],
    [4, R`Data points $(2,1), (-2,-1), (1,2), (-1,-2)$. Compute the covariance (divide by $n = 4$), the principal components, and the explained variance ratio.`, R`The data are already centered. $\Sigma = \tfrac14\sum\mathbf x\mathbf x^{\mathsf T}$.`, R`$\sum\mathbf x\mathbf x^{\mathsf T} = 2\begin{bmatrix} 4 & 2 \\ 2 & 1 \end{bmatrix} + 2\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix} = \begin{bmatrix} 10 & 8 \\ 8 & 10 \end{bmatrix}$, so $\Sigma = \begin{bmatrix} 2.5 & 2 \\ 2 & 2.5 \end{bmatrix}$. Eigenvalues $4.5$ along $(1,1)/\sqrt2$ and $0.5$ along $(1,-1)/\sqrt2$. PC1 explains $4.5/5 = 90\%$.`],
    [4, R`For symmetric $A$ with $|\lambda_1| > |\lambda_2| \ge \dots$, show that power iteration's Rayleigh quotient error shrinks like $(\lambda_2/\lambda_1)^{2k}$.`, R`Write $\mathbf x_k \propto \sum c_i\lambda_i^k\mathbf v_i$.`, R`$\mathbf x_k \propto \sum c_i\lambda_i^k\mathbf v_i$, so $R_A(\mathbf x_k) = \dfrac{\sum c_i^2\lambda_i^{2k+1}}{\sum c_i^2\lambda_i^{2k}} = \lambda_1\dfrac{1 + \sum_{i\ge2}(c_i/c_1)^2(\lambda_i/\lambda_1)^{2k+1}}{1 + \sum_{i\ge2}(c_i/c_1)^2(\lambda_i/\lambda_1)^{2k}}$. The corrections are $O((\lambda_2/\lambda_1)^{2k})$, while the direction error is only $O(|\lambda_2/\lambda_1|^k)$. Squared accuracy for free: that is why Rayleigh-quotient iteration converges so fast.`]
  ]
});
}
