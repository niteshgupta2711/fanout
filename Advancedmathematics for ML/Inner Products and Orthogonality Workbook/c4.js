{
COURSE.push({
  id: 'c4', num: '4', title: 'Orthonormal sets and orthogonal matrices',
  blurb: 'Unit-length, mutually perpendicular vectors, and the matrices built from them: rotations and reflections that keep every length and angle. Fanout 6.2, second half.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Orthonormal: perpendicular and unit length', goal: 'Turn an orthogonal set into an orthonormal one and read the Kronecker delta.', b: [
      ['p', R`A set of vectors is <b>orthogonal</b> if every pair is perpendicular. It is <b>orthonormal</b> if, in addition, each vector has length 1. To go from orthogonal to orthonormal, divide each (nonzero) vector by its length.`],
      ['an', R`The edges of a sugar cube meeting at one corner: three directions, each at right angles to the others, each exactly one unit long.`],
      ['rule', 'Normalize an orthogonal collection', R`If $\mathbf u_1, \dots, \mathbf u_k$ are nonzero and pairwise orthogonal, then $\mathbf q_i = \mathbf u_i/\|\mathbf u_i\|$ satisfy
$$\mathbf q_i\cdot\mathbf q_j = \delta_{ij} = \begin{cases} 1 & i = j \\ 0 & i \ne j. \end{cases}$$
$\delta_{ij}$ is the <b>Kronecker delta</b>. The starting vectors must already be orthogonal: normalizing does not create right angles.`],
      ['ex', 'Normalize three vectors', R`$\mathbf u_1 = (1, 1, 0)$, $\mathbf u_2 = (1, -1, 0)$, $\mathbf u_3 = (0, 0, 2)$.`, [
        R`Pairwise dots: $1 - 1 + 0 = 0$, $0$, $0$ ✓ orthogonal.`,
        R`Lengths: $\sqrt2, \sqrt2, 2$.`,
        R`$\mathbf q_1 = \tfrac{1}{\sqrt2}(1, 1, 0)$, $\mathbf q_2 = \tfrac{1}{\sqrt2}(1, -1, 0)$, $\mathbf q_3 = (0, 0, 1)$ ✓ orthonormal.`]],
      ['trap', R`Normalizing a set that is not orthogonal and calling it orthonormal. $(1, 0)$ and $(1, 1)/\sqrt2$ both have length 1 but are at $45^\circ$.`],
      ['ck', { k: 'vec', q: R`$(2, -2, 1)$ is part of an orthogonal set. Give its normalized version.`, a: [2 / 3, -2 / 3, 1 / 3],
        hint: R`Length $= \sqrt{4 + 4 + 1}$.`, sol: R`$\|\cdot\| = 3$, so $(2/3, -2/3, 1/3)$.`,
        miss: [[[2 / 9, -2 / 9, 1 / 9], R`Divide by the length 3, not by the squared length 9.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'Orthogonal vectors are independent', goal: 'Prove that nonzero orthogonal vectors are linearly independent.', b: [
      ['p', R`Perpendicular nonzero vectors can never be combined to cancel out. Each one points somewhere the others do not reach at all. So $n$ of them in $\mathbb R^n$ automatically form a basis.`],
      ['an', R`Moving north, east and up. No combination of steps north and east can lift you off the ground, and no amount of going up moves you east.`],
      ['rule', 'Independence for free', R`If $\mathbf u_1, \dots, \mathbf u_k$ are nonzero and pairwise orthogonal, they are linearly independent. Proof: if $\sum c_i\mathbf u_i = \mathbf 0$, dot both sides with $\mathbf u_j$: all terms vanish except $c_j\|\mathbf u_j\|^2 = 0$, and $\|\mathbf u_j\| \ne 0$, so $c_j = 0$.<br>Consequence: $n$ nonzero orthogonal vectors in $\mathbb R^n$ form a basis.`],
      ['ex', 'Basis without row reduction', R`Is $\{(1, 1, 1), (1, -1, 0), (1, 1, -2)\}$ a basis of $\mathbb R^3$?`, [
        R`Dots: $1 - 1 + 0 = 0$; $\ 1 + 1 - 2 = 0$; $\ 1 - 1 + 0 = 0$ ✓.`,
        R`All nonzero and pairwise orthogonal, so independent.`,
        R`Three independent vectors in $\mathbb R^3$: a basis ✓, no determinant needed.`]],
      ['trap', R`Forgetting "nonzero". The set $\{(1, 0), \mathbf 0\}$ is pairwise orthogonal but dependent: $0\cdot(1,0) + 1\cdot\mathbf 0 = \mathbf 0$.`],
      ['ck', { k: 'num', q: R`At most how many nonzero, mutually orthogonal vectors can $\mathbb R^5$ contain?`, a: 5,
        hint: R`They are independent.`, sol: R`Independent sets in $\mathbb R^5$ have at most 5 vectors, and the standard basis reaches 5.`,
        miss: [[4, R`The 5 standard basis vectors are mutually orthogonal.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Orthogonal matrices', goal: 'Test a square matrix for orthogonality and invert it by transposing.', b: [
      ['p', R`Stack orthonormal vectors as the columns of a square matrix $Q$. Then $Q^{\mathsf T}Q$ is the table of all column dot products, which is the identity. Such a $Q$ is called an <b>orthogonal matrix</b>. (The name is historical: "orthonormal matrix" would be more accurate.) Its inverse is just its transpose, the cheapest inverse in mathematics.`],
      ['an', R`A turnstile you can walk back through. To undo a rotation you do not solve equations; you simply rotate back, and "rotating back" is reading the matrix across instead of down.`],
      ['rule', 'Square orthogonal matrix', R`A real $n\times n$ matrix $Q$ is orthogonal when
$$Q^{\mathsf T}Q = QQ^{\mathsf T} = I_n, \qquad\text{so}\qquad Q^{-1} = Q^{\mathsf T}, \qquad \det Q \in \{-1, 1\}.$$
For a square matrix either product identity is enough: each implies the other.`],
      ['ex', 'Test one', R`$Q = \begin{bmatrix} 0.6 & -0.8 \\ 0.8 & 0.6 \end{bmatrix}$.`, [
        R`Column lengths: $0.36 + 0.64 = 1$ and $0.64 + 0.36 = 1$.`,
        R`Column dot: $0.6(-0.8) + 0.8(0.6) = 0$.`,
        R`So $Q^{\mathsf T}Q = I$ ✓ and $Q^{-1} = Q^{\mathsf T} = \begin{bmatrix} 0.6 & 0.8 \\ -0.8 & 0.6 \end{bmatrix}$.`]],
      ['trap', R`Inverting an orthogonal matrix the long way (or making an arithmetic slip doing so). Just transpose.`],
      ['ck', { k: 'vec', q: R`Give $Q^{-1}$ for $Q = \begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$, entry by entry.`, a: [0, -1, 1, 0], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`Check it is orthogonal, then transpose.`, sol: R`Columns $(0, -1)$ and $(1, 0)$ are orthonormal, so $Q^{-1} = Q^{\mathsf T} = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$.`,
        miss: [[[0, 1, -1, 0], R`That is $Q$ itself. Transpose: swap rows and columns.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Orthonormal, not merely perpendicular', goal: 'Reject matrices that only look orthogonal: perpendicular columns or determinant ±1 are not enough.', b: [
      ['p', R`Two tempting shortcuts fail. Perpendicular columns that are not unit length give $Q^{\mathsf T}Q$ = a diagonal matrix, not $I$. And $\det Q = \pm1$ is a <i>consequence</i> of orthogonality, not a test for it.`],
      ['an', R`A passport photo that is the right size is not automatically you. Orthogonal matrices have determinant $\pm1$, but so do plenty of impostors.`],
      ['rule', 'The only test', R`$Q$ is orthogonal $\iff Q^{\mathsf T}Q = I$ (columns orthonormal) $\iff QQ^{\mathsf T} = I$ (rows orthonormal).<br>• Perpendicular columns of lengths $\ell_i$: $Q^{\mathsf T}Q = \operatorname{diag}(\ell_1^2, \dots, \ell_n^2)$.<br>• $\det = \pm1$ alone: not sufficient.`],
      ['viz', 'orth2d', 'Press "Shear": det stays 1 but the dashed circle becomes an ellipse, so it is not orthogonal. Press "Scale 2": angles survive, lengths double. Only rotations and reflections keep the circle.', { th: 0, k: 1 }],
      ['ex', 'Two impostors', R`Test $A = \begin{bmatrix} 1 & 1 \\ -1 & 1 \end{bmatrix}$ and $S = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$.`, [
        R`$A$: columns perpendicular ($-1 + 1 = 0$), but $A^{\mathsf T}A = \begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix} \ne I$ ✗. Fix it by dividing by $\sqrt2$.`,
        R`$S$: $\det S = 1$, but its columns $(1, 0)$, $(1, 1)$ have dot product $1 \ne 0$ ✗.`,
        R`Neither is orthogonal. But $A/\sqrt2$ is: a rotation by $-45^\circ$ (check: $\det = \tfrac12(1 + 1) = 1$).`]],
      ['trap', R`Testing only that columns are perpendicular. "Orthogonal matrix" means ortho<b>normal</b> columns.`],
      ['ck', { k: 'choice', q: R`Which matrix is orthogonal?`, o: [
        [R`$\tfrac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ -1 & 1 \end{bmatrix}$`, true, R`Columns are perpendicular and have length 1.`],
        [R`$\begin{bmatrix} 1 & 1 \\ -1 & 1 \end{bmatrix}$`, false, R`Perpendicular columns of length $\sqrt2$: $Q^{\mathsf T}Q = 2I$.`],
        [R`$\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$`, false, R`det 1, but the columns are not perpendicular.`]],
        hint: R`Compute $Q^{\mathsf T}Q$ for each.`, sol: R`Only the scaled matrix has $Q^{\mathsf T}Q = I$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Rotations and reflections in the plane', goal: 'Classify every 2×2 orthogonal matrix as a rotation or a reflection.', b: [
      ['p', R`In the plane there are only two kinds of orthogonal matrix. If $\det Q = 1$ it is a <b>rotation</b>; if $\det Q = -1$ it is a <b>reflection</b> across a line through the origin.`],
      ['an', R`Turning a page on the table versus flipping it over. A turn keeps the writing readable; a flip shows mirror writing. Lengths are kept either way.`],
      ['rule', 'All 2×2 orthogonal matrices', R`$$R_\theta = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}\ (\det = 1), \qquad F_\theta = \begin{bmatrix} \cos\theta & \sin\theta \\ \sin\theta & -\cos\theta \end{bmatrix}\ (\det = -1).$$
$R_\theta$ rotates by $\theta$. $F_\theta$ reflects across the line at angle $\theta/2$.`],
      ['viz', 'orth2d', 'Slide the turn θ, then tick "Mirror first". The red F reads backwards exactly when det = −1.', { th: 30 }],
      ['ex', 'Classify', R`$Q = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$.`, [
        R`Columns $(0, 1)$, $(1, 0)$: orthonormal ✓.`,
        R`$\det Q = 0 - 1 = -1$: a reflection.`,
        R`It matches $F_\theta$ with $\cos\theta = 0$, $\sin\theta = 1$: $\theta = 90^\circ$, so the mirror line is at $45^\circ$, the line $y = x$ ✓ (it swaps coordinates).`]],
      ['trap', R`Assuming every orthogonal matrix is a rotation. Reflections are orthogonal too; only the determinant tells them apart.`],
      ['ck', { k: 'choice', q: R`$Q = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ is…`, o: [
        [R`a rotation by $90^\circ$ counterclockwise`, true, R`$\det = 1$, and it matches $R_{90^\circ}$.`],
        [R`a reflection across $y = x$`, false, R`That matrix is $\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$, with det $-1$.`],
        [R`a rotation by $90^\circ$ clockwise`, false, R`It sends $(1, 0)$ to $(0, 1)$: counterclockwise.`]],
        hint: R`Find $\det Q$ and where $(1, 0)$ goes.`, sol: R`$\det = 1$; $(1, 0) \mapsto (0, 1)$: counterclockwise quarter turn.` }]
    ]},
    { id: 'l6', lv: 2, title: 'What orthogonal maps preserve', goal: 'Use the fact that orthogonal matrices keep dot products, lengths, distances and angles.', b: [
      ['p', R`Because $Q^{\mathsf T}Q = I$, the matrix $Q$ cancels out of every dot product. So an orthogonal map moves things rigidly: every length, distance and angle is exactly the same afterwards.`],
      ['an', R`Picking up a photograph and turning it in your hands. Everything in the picture keeps its size and shape; only its orientation changes.`],
      ['rule', 'Preserved geometry', R`For orthogonal $Q$ and all $\mathbf x, \mathbf y$:
$$(Q\mathbf x)\cdot(Q\mathbf y) = \mathbf x^{\mathsf T}Q^{\mathsf T}Q\mathbf y = \mathbf x\cdot\mathbf y, \quad \|Q\mathbf x\| = \|\mathbf x\|, \quad \|Q\mathbf x - Q\mathbf y\| = \|\mathbf x - \mathbf y\|.$$
Angles between nonzero vectors are preserved too.`],
      ['viz', 'orth2d', 'Drag x. With a rotation or reflection, ‖Mx‖ always equals ‖x‖. Turn on shear or scale and they come apart.', { th: 60, x: [3, 1] }],
      ['ex', 'No coordinates needed', R`$Q$ is orthogonal, $\|\mathbf x\| = 2$, $\mathbf x\cdot\mathbf y = 1$, $\|\mathbf y\| = 1$. Find $\|Q\mathbf x + Q\mathbf y\|$.`, [
        R`$\|Q\mathbf x + Q\mathbf y\| = \|Q(\mathbf x + \mathbf y)\| = \|\mathbf x + \mathbf y\|$.`,
        R`$\|\mathbf x + \mathbf y\|^2 = 4 + 2(1) + 1 = 7$.`,
        R`Answer: $\sqrt7$ ✓.`]],
      ['trap', R`Thinking only lengths are kept. Dot products, distances and angles all survive, because the length of a difference is a distance.`],
      ['ck', { k: 'num', q: R`$Q$ orthogonal; $\|\mathbf x\| = 3$, $\|\mathbf y\| = 4$, $\mathbf x\cdot\mathbf y = 2$. Find $\|Q\mathbf x - Q\mathbf y\|^2$.`, a: 21,
        hint: R`It equals $\|\mathbf x - \mathbf y\|^2$.`, sol: R`$9 - 2(2) + 16 = 21$.`,
        miss: [[25, R`Keep the cross term $-2\,\mathbf x\cdot\mathbf y = -4$.`], [29, R`For a difference the cross term is subtracted.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Combining orthogonal matrices', goal: 'Know which operations keep a matrix orthogonal.', b: [
      ['p', R`Do one rigid motion, then another: the result is rigid. So products of orthogonal matrices are orthogonal, and so are transposes and inverses. Sums and scalar multiples are not: they stretch.`],
      ['an', R`Turning a photo, then flipping it, then turning it again: still the same photo, just oriented differently. But "adding" two orientations has no physical meaning.`],
      ['rule', 'Closure', R`If $P, Q$ are orthogonal $n\times n$:
$$(PQ)^{\mathsf T}(PQ) = Q^{\mathsf T}P^{\mathsf T}PQ = Q^{\mathsf T}Q = I.$$
So $PQ$, $Q^{\mathsf T}$ and $Q^{-1}$ are orthogonal. $\det(PQ) = \det P\det Q$: two reflections make a rotation. ($O(n)$, the set of all orthogonal $n\times n$ matrices, is a <b>group</b>.)`],
      ['ex', 'Two reflections', R`Compose $F = \begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$ (flip $y$) with $G = \begin{bmatrix} -1 & 0 \\ 0 & 1 \end{bmatrix}$ (flip $x$).`, [
        R`$GF = \begin{bmatrix} -1 & 0 \\ 0 & -1 \end{bmatrix}$.`,
        R`$\det = (-1)(-1) = 1$: a rotation, by $180^\circ$.`,
        R`Check: $(GF)^{\mathsf T}(GF) = I$ ✓.`]],
      ['trap', R`Assuming $P + Q$ is orthogonal. $I + I = 2I$ doubles every length.`],
      ['ck', { k: 'choice', q: R`$P$ and $Q$ are orthogonal $3\times3$ matrices. Which must also be orthogonal?`, o: [
        [R`$P^{\mathsf T}QP$`, true, R`A product of orthogonal matrices ($P^{\mathsf T}$ is orthogonal).`],
        [R`$P + Q$`, false, R`Take $P = Q = I$: $2I$ is not orthogonal.`],
        [R`$-2P$`, false, R`Lengths double: $(-2P)^{\mathsf T}(-2P) = 4I$.`]],
        hint: R`Only products, transposes and inverses are safe.`, sol: R`$P^{\mathsf T}QP$.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Eigenvalues on the unit circle', goal: 'Show every eigenvalue of an orthogonal matrix has absolute value 1, and why that is not a test.', b: [
      ['p', R`An orthogonal matrix cannot stretch or shrink any vector, so no eigenvector can be scaled. Every eigenvalue has size 1. Real ones are $\pm1$. Rotations have complex eigenvalues $e^{\pm i\theta} = \cos\theta \pm i\sin\theta$, which also have size 1.`],
      ['an', R`A merry-go-round: nothing moves closer to or further from the centre. If any direction stays on its own line, it can only be kept (×1) or flipped (×−1).`],
      ['rule', 'Eigenvalue constraint', R`If $Q\mathbf v = \lambda\mathbf v$ with $\mathbf v \ne \mathbf 0$, then $\|\mathbf v\| = \|Q\mathbf v\| = |\lambda|\,\|\mathbf v\|$, so
$$|\lambda| = 1.$$
(For complex $\lambda$, use the complex norm; the same one-line argument works.) The converse is false: all eigenvalues on the unit circle does <b>not</b> make a matrix orthogonal.`],
      ['ex', 'A counterexample to the converse', R`$S = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$.`, [
        R`Triangular, so its eigenvalues are the diagonal entries: $1, 1$.`,
        R`Both have $|\lambda| = 1$.`,
        R`But $S(0, 1) = (1, 1)$ has length $\sqrt2 \ne 1$: not orthogonal ✗.`]],
      ['trap', R`Using "eigenvalues of size 1" as a test for orthogonality. It is a necessary condition, never a sufficient one.`],
      ['ck', { k: 'choice', q: R`Which statement is true for every orthogonal matrix $Q$?`, o: [
        [R`Every real eigenvalue is $1$ or $-1$`, true, R`$|\lambda| = 1$ and $\lambda$ real.`],
        [R`Every eigenvalue is real`, false, R`A $90^\circ$ rotation has eigenvalues $\pm i$.`],
        [R`If all eigenvalues have size 1, the matrix is orthogonal`, false, R`The shear above is a counterexample.`]],
        hint: R`Lengths are preserved.`, sol: R`Only this is always true: every <b>real</b> eigenvalue is $1$ or $-1$.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Recover dot products from lengths', goal: 'Use the polarization identity to compute a dot product from three lengths.', b: [
      ['p', R`Lengths alone determine dot products. Expand $\|\mathbf x + \mathbf y\|^2$ and solve for the cross term. This is why "preserves lengths" is as strong as "preserves dot products" for linear maps.`],
      ['an', R`Knowing the three side lengths of a triangle fixes all its angles (the law of cosines). Lengths secretly contain angles.`],
      ['rule', 'Polarization (real inner products)', R`$$\mathbf x\cdot\mathbf y = \frac{\|\mathbf x + \mathbf y\|^2 - \|\mathbf x\|^2 - \|\mathbf y\|^2}{2}.$$
So if a <b>linear</b> $T$ keeps every length, then $T(\mathbf x + \mathbf y) = T\mathbf x + T\mathbf y$ gives $(T\mathbf x)\cdot(T\mathbf y) = \mathbf x\cdot\mathbf y$.`],
      ['ex', 'Three lengths, one dot product', R`$\|\mathbf x\| = 2$, $\|\mathbf y\| = 3$, $\|\mathbf x + \mathbf y\| = 4$. Find $\mathbf x\cdot\mathbf y$ and the angle.`, [
        R`$\mathbf x\cdot\mathbf y = (16 - 4 - 9)/2 = 3/2$.`,
        R`$\cos\theta = \dfrac{3/2}{2\cdot3} = \dfrac14$.`,
        R`$\theta = \arccos(0.25) \approx 75.5^\circ$ ✓.`]],
      ['trap', R`Forgetting to divide by 2. The cross term in $\|\mathbf x + \mathbf y\|^2$ is $2\,\mathbf x\cdot\mathbf y$.`],
      ['ck', { k: 'num', q: R`$\|\mathbf x + \mathbf y\| = 5$, $\|\mathbf x\| = 3$, $\|\mathbf y\| = 2$. Find $\mathbf x\cdot\mathbf y$.`, a: 6,
        hint: R`$(25 - 9 - 4)/2$.`, sol: R`$12/2 = 6$. (Cauchy–Schwarz check: $6 = 3\cdot2$, so $\mathbf x$ and $\mathbf y$ point the same way, consistent with $5 = 3 + 2$.)`,
        miss: [[12, R`Divide by 2: the cross term is twice the dot product.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Exactly which maps are rigid', goal: 'Characterize orthogonal maps and reject angle-preserving impostors.', b: [
      ['p', R`For a linear map $T: \mathbb R^n \to \mathbb R^n$, several conditions turn out to be the same. Keeping angles is <b>not</b> one of them: scaling by 2 keeps every angle but doubles every length.`],
      ['an', R`A photocopier on 200% keeps the shape of every figure (all angles) but not its size. A rigid motion keeps both.`],
      ['rule', 'Equivalent conditions for linear T on ℝⁿ', R`These are equivalent:<br>1. $\|T\mathbf x\| = \|\mathbf x\|$ for all $\mathbf x$ (lengths).<br>2. $(T\mathbf x)\cdot(T\mathbf y) = \mathbf x\cdot\mathbf y$ for all $\mathbf x, \mathbf y$ (dot products).<br>3. $\|T\mathbf x - T\mathbf y\| = \|\mathbf x - \mathbf y\|$ (distances).<br>4. The matrix of $T$ in an orthonormal basis is orthogonal.<br>Angle preservation alone gives only $T = cQ$ with $c > 0$ and $Q$ orthogonal (a "similarity").`],
      ['ex', 'Why 1 implies 2', R`Assume lengths are preserved.`, [
        R`Polarization: $(T\mathbf x)\cdot(T\mathbf y) = \tfrac12(\|T\mathbf x + T\mathbf y\|^2 - \|T\mathbf x\|^2 - \|T\mathbf y\|^2)$.`,
        R`Linearity: $T\mathbf x + T\mathbf y = T(\mathbf x + \mathbf y)$, whose length is $\|\mathbf x + \mathbf y\|$.`,
        R`So it equals $\tfrac12(\|\mathbf x + \mathbf y\|^2 - \|\mathbf x\|^2 - \|\mathbf y\|^2) = \mathbf x\cdot\mathbf y$ ✓.`]],
      ['trap', R`Forgetting linearity. The translation $\mathbf x \mapsto \mathbf x + \mathbf b$ preserves distances but not lengths or dot products, and it is not linear (it moves $\mathbf 0$).`],
      ['ck', { k: 'choice', q: R`Which linear map preserves every angle but is <b>not</b> orthogonal?`, o: [
        [R`$T(\mathbf x) = 3\mathbf x$`, true, R`Angles are unchanged; lengths triple.`],
        [R`$T(\mathbf x) = -\mathbf x$`, false, R`$-I$ is orthogonal ($(-I)^{\mathsf T}(-I) = I$).`],
        [R`A reflection`, false, R`Reflections are orthogonal.`]],
        hint: R`Which one changes lengths?`, sol: R`$3I$ keeps angles but not lengths.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Householder reflections', goal: 'Build the mirror that reflects across the plane perpendicular to a vector u.', b: [
      ['p', R`To reflect across the hyperplane perpendicular to $\mathbf u$: keep the part of $\mathbf x$ that is perpendicular to $\mathbf u$, and flip the part along $\mathbf u$. Subtract the $\mathbf u$-part twice. This <b>Householder reflection</b> is the workhorse of numerical linear algebra.`],
      ['an', R`Your reflection in a wall mirror. Everything parallel to the mirror stays; your distance <i>into</i> the mirror is reversed.`],
      ['rule', 'Householder matrix', R`For nonzero $\mathbf u$:
$$H = I - 2\,\frac{\mathbf u\mathbf u^{\mathsf T}}{\mathbf u^{\mathsf T}\mathbf u}.$$
$H$ is symmetric and orthogonal, $H^2 = I$, $\det H = -1$. $H\mathbf u = -\mathbf u$, and $H\mathbf x = \mathbf x$ whenever $\mathbf x \perp \mathbf u$.`],
      ['ex', 'A 2×2 mirror', R`$\mathbf u = (1, 1)$.`, [
        R`$\mathbf u\mathbf u^{\mathsf T} = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$, $\mathbf u^{\mathsf T}\mathbf u = 2$.`,
        R`$H = I - \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} = \begin{bmatrix} 0 & -1 \\ -1 & 0 \end{bmatrix}$.`,
        R`Check: $H(1, 1) = (-1, -1)$ ✓ and $H(1, -1) = (1, -1)$ ✓. It reflects across the line $y = -x$.`]],
      ['trap', R`Writing $I - \mathbf u\mathbf u^{\mathsf T}$ without the 2 and the normalization. $I - \mathbf u\mathbf u^{\mathsf T}/\mathbf u^{\mathsf T}\mathbf u$ is a <i>projection</i> (chapter 5), which squashes; the 2 turns it into a reflection.`],
      ['ck', { k: 'vec', q: R`With $\mathbf u = (1, 2)$, compute $H\mathbf x$ for $\mathbf x = (3, 1)$.`, a: [1, -3],
        hint: R`$H\mathbf x = \mathbf x - 2\dfrac{\mathbf u\cdot\mathbf x}{\mathbf u\cdot\mathbf u}\mathbf u$.`, sol: R`$\mathbf u\cdot\mathbf x = 5$, $\mathbf u\cdot\mathbf u = 5$, so $H\mathbf x = (3, 1) - 2(1, 2) = (1, -3)$. Check: $\|(1, -3)\| = \sqrt{10} = \|(3, 1)\|$ ✓.`,
        miss: [[[2, -1], R`That subtracts the $\mathbf u$-part once (a projection). A reflection subtracts it twice.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Every 3D rotation has an axis', goal: 'Prove that a 3×3 orthogonal matrix with determinant 1 fixes a line, and read its angle from the trace.', b: [
      ['p', R`Turn a globe any way you like, as many times as you like. The final position is always a single rotation about one axis. Linear algebra proves this (Euler's rotation theorem) in three lines.`],
      ['an', R`Spin a basketball on your finger, then nudge it in another direction. However you combine spins, two points on its surface end up exactly where they started: the ends of the net axis.`],
      ['rule', 'Euler’s theorem and the trace', R`If $Q$ is $3\times3$ orthogonal with $\det Q = 1$, then $1$ is an eigenvalue:
$$\det(Q - I) = \det(Q - QQ^{\mathsf T}) = \det Q\,\det(I - Q^{\mathsf T}) = \det(I - Q) = (-1)^3\det(Q - I),$$
so $\det(Q - I) = 0$. The eigenvector is the axis. In a basis with the axis last, $Q$ is a plane rotation by $\theta$ plus a 1, so $\operatorname{tr}Q = 1 + 2\cos\theta$.`],
      ['ex', 'Find axis and angle', R`$Q = \begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}$.`, [
        R`$Q\mathbf e_3 = \mathbf e_3$: the axis is the $z$-axis.`,
        R`$\operatorname{tr}Q = 1 = 1 + 2\cos\theta \Rightarrow \cos\theta = 0$.`,
        R`$\theta = 90^\circ$ ✓: a quarter turn about $z$.`]],
      ['trap', R`Expecting the same in 2D or 4D. In 2D a rotation fixes only the origin. In 4D, $R_\alpha \oplus R_\beta$ (two independent plane rotations) fixes no nonzero vector. The argument used the odd dimension $3$.`],
      ['ck', { k: 'num', q: R`A $3\times3$ rotation matrix has trace $0$. What is its rotation angle in degrees?`, a: 120,
        hint: R`$1 + 2\cos\theta = 0$.`, sol: R`$\cos\theta = -\tfrac12$, so $\theta = 120^\circ$. (Example: the matrix that cycles the coordinates $x \to y \to z \to x$.)`, l: 'θ in degrees',
        miss: [[90, R`$\operatorname{tr} = 1 + 2\cos\theta$, not $2\cos\theta$.`], [60, R`$\cos\theta = -\tfrac12$, which is obtuse.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Orthogonal matrices in computing and ML', goal: 'Explain why orthogonal matrices are numerically perfect and where ML uses them.', b: [
      ['p', R`Errors in a computation are amplified by a matrix's <b>condition number</b> $\kappa(A) = \|A\|\,\|A^{-1}\|$ (the ratio of the most to the least a matrix stretches). An orthogonal matrix stretches nothing, so $\kappa(Q) = 1$: the best possible. That is why serious algorithms (QR, SVD, Householder) are built from orthogonal steps.`],
      ['an', R`Passing a message through a chain of people. If each person can mumble (stretch) or whisper (shrink), the message degrades. Orthogonal people repeat it perfectly, however long the chain.`],
      ['rule', 'Uses', R`• <b>Stability</b>: $\|Q\mathbf e\| = \|\mathbf e\|$, so rounding errors are never amplified.<br>• <b>Deep networks</b>: orthogonal initialization of weight matrices keeps signal and gradient norms steady through many layers; in RNNs, powers $W^t$ of an orthogonal $W$ neither explode nor vanish.<br>• <b>Data</b>: rotations (a change of orthonormal basis) leave Euclidean distances, and hence nearest neighbours and k-means, unchanged. PCA is exactly such a rotation.<br>• <b>Permutation matrices</b> (shuffling coordinates) are orthogonal.`],
      ['ex', 'Fifty layers', R`$\mathbf x$ has $\|\mathbf x\| = 3$ and passes through 50 orthogonal layers $Q_{50}\cdots Q_1\mathbf x$.`, [
        R`Each $Q_i$ keeps length.`,
        R`So the output still has length $3$ ✓.`,
        R`Compare: 50 layers that each stretch by $1.1$ give $3\times1.1^{50} \approx 352$; by $0.9$ give $\approx 0.015$. Exploding and vanishing.`]],
      ['trap', R`Assuming nonlinear networks stay exactly norm-preserving. Activations such as ReLU break this; orthogonal initialization helps, it does not guarantee.`],
      ['ck', { k: 'num', q: R`What is the condition number $\kappa(Q) = \|Q\|\,\|Q^{-1}\|$ of any orthogonal matrix (using the Euclidean norm, where $\|A\|$ is the largest stretch factor)?`, a: 1,
        hint: R`$Q$ and $Q^{-1} = Q^{\mathsf T}$ both stretch every vector by exactly 1.`, sol: R`$\|Q\| = 1$ and $\|Q^{-1}\| = 1$, so $\kappa = 1$.`,
        miss: [[0, R`The smallest possible condition number is 1, never 0.`]] }]
    ]}
  ],
  practice: [
    [1, R`Check that $(1, 2, 2)$, $(2, 1, -2)$, $(2, -2, 1)$ are pairwise orthogonal and build the orthogonal matrix $Q$ with these (normalized) columns.`, R`Three dot products, then divide by the common length.`, R`Dots: $2 + 2 - 4 = 0$, $2 - 4 + 2 = 0$, $4 - 2 - 2 = 0$ ✓. Each has length 3, so $Q = \tfrac13\begin{bmatrix} 1 & 2 & 2 \\ 2 & 1 & -2 \\ 2 & -2 & 1 \end{bmatrix}$.`],
    [1, R`Is $\tfrac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$ orthogonal? Rotation or reflection?`, R`Columns, then determinant.`, R`Columns have length 1 and dot product $\tfrac12(1 - 1) = 0$ ✓. $\det = \tfrac12(-1 - 1) = -1$: a reflection (across the line at $22.5^\circ$).`],
    [2, R`Solve $Q\mathbf x = (3, 0, 0)$ for the $Q$ of practice 1.`, R`$\mathbf x = Q^{\mathsf T}\mathbf b$.`, R`$Q$ is symmetric, so $Q^{\mathsf T} = Q$. $\mathbf x = \tfrac13(3, 6, 6) = (1, 2, 2)$. Check: $Q(1, 2, 2) = \tfrac13(1 + 4 + 4, 2 + 2 - 4, 2 - 4 + 2) = (3, 0, 0)$ ✓.`],
    [2, R`For which real $a, b$ is $\begin{bmatrix} a & b \\ -b & a \end{bmatrix}$ orthogonal?`, R`Columns must have length 1; check their dot product.`, R`Column dot: $ab - ba = 0$ always. Lengths: $a^2 + b^2 = 1$. So exactly when $a^2 + b^2 = 1$: it is a rotation by an angle with $\cos = a$, $\sin = -b$.`],
    [2, R`$Q$ is orthogonal and $Q\mathbf u = (3, 4)$. What is $\|\mathbf u\|$? If also $Q\mathbf v = (4, -3)$, what is $\mathbf u\cdot\mathbf v$?`, R`Orthogonal maps keep lengths and dot products.`, R`$\|\mathbf u\| = \|(3, 4)\| = 5$. $\mathbf u\cdot\mathbf v = (3, 4)\cdot(4, -3) = 0$.`],
    [3, R`Prove that $\det Q = \pm1$ for every orthogonal $Q$.`, R`Take determinants of $Q^{\mathsf T}Q = I$.`, R`$\det(Q^{\mathsf T})\det Q = \det I = 1$, and $\det Q^{\mathsf T} = \det Q$, so $(\det Q)^2 = 1$.`],
    [3, R`Show that every $n\times n$ permutation matrix (each row and column has a single 1) is orthogonal. What is its determinant?`, R`Its columns are the standard basis vectors in some order.`, R`The columns are distinct standard basis vectors, hence orthonormal, so $P^{\mathsf T}P = I$. $\det P = \pm1$: $+1$ for an even number of swaps, $-1$ for odd.`],
    [3, R`Show $H = I - 2\mathbf u\mathbf u^{\mathsf T}$ (with $\|\mathbf u\| = 1$) is symmetric, orthogonal and satisfies $H^2 = I$.`, R`Expand $H^2$ and use $\mathbf u^{\mathsf T}\mathbf u = 1$.`, R`$H^{\mathsf T} = I - 2(\mathbf u\mathbf u^{\mathsf T})^{\mathsf T} = H$. $H^2 = I - 4\mathbf u\mathbf u^{\mathsf T} + 4\mathbf u(\mathbf u^{\mathsf T}\mathbf u)\mathbf u^{\mathsf T} = I$. Then $H^{\mathsf T}H = H^2 = I$.`],
    [3, R`Find the axis and angle of the rotation $Q = \begin{bmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{bmatrix}$.`, R`Which vector is unchanged? Then use the trace.`, R`$Q(1, 1, 1) = (1, 1, 1)$: axis along $(1, 1, 1)$. $\operatorname{tr}Q = 0 = 1 + 2\cos\theta$, so $\theta = 120^\circ$. Check: $\det Q = 1$ ✓, and $Q^3 = I$ (three turns of $120^\circ$).`],
    [4, R`Prove that an upper triangular orthogonal matrix must be diagonal with entries $\pm1$. (This is the key to uniqueness of the QR factorization in chapter 6.)`, R`$Q^{-1} = Q^{\mathsf T}$. The inverse of an upper triangular matrix is upper triangular; the transpose is lower triangular.`, R`$Q^{\mathsf T} = Q^{-1}$ is both lower triangular (a transpose of upper) and upper triangular (an inverse of upper). So it is diagonal, hence $Q$ is diagonal. A diagonal matrix with orthonormal columns has $d_{ii}^2 = 1$, so $d_{ii} = \pm1$.`],
    [4, R`(Cayley transform.) Let $S$ be skew-symmetric ($S^{\mathsf T} = -S$). Prove $I + S$ is invertible and that $Q = (I - S)(I + S)^{-1}$ is orthogonal.`, R`For invertibility compute $\mathbf x^{\mathsf T}(I + S)\mathbf x$. For orthogonality use that $I - S$ and $I + S$ commute.`, R`$\mathbf x^{\mathsf T}S\mathbf x$ is a number equal to its own transpose $\mathbf x^{\mathsf T}S^{\mathsf T}\mathbf x = -\mathbf x^{\mathsf T}S\mathbf x$, so it is 0. Hence $\mathbf x^{\mathsf T}(I + S)\mathbf x = \|\mathbf x\|^2 > 0$ for $\mathbf x \ne \mathbf 0$, so $(I + S)\mathbf x \ne \mathbf 0$: invertible. Then $Q^{\mathsf T} = (I + S)^{-\mathsf T}(I - S)^{\mathsf T} = (I - S)^{-1}(I + S)$, and $Q^{\mathsf T}Q = (I - S)^{-1}(I + S)(I - S)(I + S)^{-1} = (I - S)^{-1}(I - S)(I + S)(I + S)^{-1} = I$, since $(I + S)(I - S) = I - S^2 = (I - S)(I + S)$. This is used to parametrize rotations in optimization on orthogonal matrices.`]
  ]
});
}
