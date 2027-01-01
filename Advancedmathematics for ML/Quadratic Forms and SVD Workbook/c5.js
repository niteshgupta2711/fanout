{
COURSE.push({
  id: 'c5', num: '5', title: 'The singular value decomposition', blurb: 'Every real matrix, any shape, is rotate–stretch–rotate: A = UΣVᵀ. Build it from AᵀA, check it, handle signs, zeros and repeats, read off all four subspaces, prove it exists, and compute it safely.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Why we need the SVD', goal: 'Say what A = UΣVᵀ means and why it works for every matrix.', b: [
      ['p', R`Eigenvectors made symmetric matrices easy, but most matrices in practice are not symmetric, and most are not even square: a data table has $m$ rows (samples) and $n$ columns (features). The <b>singular value decomposition</b> (SVD) works for <b>every</b> real matrix. It finds perpendicular input directions $\mathbf v_i$ that $A$ sends to perpendicular output directions $\mathbf u_i$, stretched by amounts $\sigma_i \ge 0$.`],
      ['an', R`A potter's three moves. Turn the clay on the wheel (a rotation), pull it out along the table's edges (stretch each axis by its own amount), then turn it again to its final position. Every matrix, however messy, is just these three moves.`],
      ['rule', 'The SVD', R`Every real $m\times n$ matrix factors as $$A = U\Sigma V^{\mathsf T},\qquad A\mathbf v_i = \sigma_i\mathbf u_i,$$ where $V$ ($n\times n$) and $U$ ($m\times m$) are orthogonal (orthonormal columns) and $\Sigma$ ($m\times n$) is zero except for the <b>singular values</b> $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ on its diagonal. The $\mathbf v_i$ are the <b>right singular vectors</b>, the $\mathbf u_i$ the <b>left singular vectors</b>.`],
      ['viz', 'svd2d', 'Press the four stage buttons in order: input, after Vᵀ (turn), after Σ (stretch), after U (turn). The last picture is exactly what A does to the circle and the letter F.', { m: [2, 1, 0, 1.5], stage: 0 }],
      ['ex', 'A diagonal matrix with a negative entry', R`$A = \begin{bmatrix} 3 & 0 \\ 0 & -2 \end{bmatrix}$.`, [
        R`Inputs $\mathbf e_1, \mathbf e_2$: $A\mathbf e_1 = 3\mathbf e_1$ and $A\mathbf e_2 = 2(-\mathbf e_2)$.`,
        R`So $\sigma_1 = 3$, $\sigma_2 = 2$, $V = I$, $U = \begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$.`,
        R`Check: $U\Sigma V^{\mathsf T} = \begin{bmatrix} 3 & 0 \\ 0 & -2 \end{bmatrix}$ ✓. The minus sign went into $U$, not into $\Sigma$.`]],
      ['trap', R`Thinking singular values are eigenvalues. $\mathrm{diag}(3, -2)$ has eigenvalues $3, -2$ but singular values $3, 2$. Singular values are lengths, so they are never negative.`],
      ['ck', { k: 'num', q: R`What is the largest singular value of $\mathrm{diag}(-5, 1)$?`, a: 5,
        hint: R`It stretches $\mathbf e_1$ to length 5.`,
        sol: R`$\sigma_1 = 5$ (with $\mathbf u_1 = -\mathbf e_1$), $\sigma_2 = 1$.`,
        miss: [[-5, R`Singular values are lengths: $\|A\mathbf e_1\| = 5$. The sign goes into $\mathbf u_1$.`], [1, R`1 is the smaller one; order them $\sigma_1 \ge \sigma_2$.`]] }],
      ['ck', { k: 'choice', q: R`Which matrices have an SVD?`, o: [
        [R`Every real matrix, of any shape`, true, R`That is what makes the SVD so useful.`],
        [R`Only square matrices`, false, R`Rectangular matrices have one too; $\Sigma$ is then rectangular.`],
        [R`Only symmetric matrices`, false, R`Those have an eigendecomposition; the SVD needs no symmetry.`]],
        hint: R`The construction only uses $A^{\mathsf T}A$, which exists for any $A$.`,
        sol: R`Every real $m\times n$ matrix has an SVD.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Singular values measure lengths', goal: 'Compute singular values as square roots of the eigenvalues of AᵀA.', b: [
      ['p', R`Here is the bridge from quadratic forms. The squared length of an output, $\|A\mathbf x\|^2$, is a quadratic form in $\mathbf x$ with the symmetric PSD matrix $G = A^{\mathsf T}A$. Its eigenvalues are the squared stretches along its eigen-directions.`],
      ['an', R`A stretch test bench. Feed unit arrows through $A$ one at a time and measure how long they come out. The eigenvectors of $A^{\mathsf T}A$ are the arrows that come out longest and shortest; the singular values are those lengths.`],
      ['rule', 'Singular values from the Gram matrix (Fanout 7.2)', R`$$G = A^{\mathsf T}A,\quad \mathbf x^{\mathsf T}G\mathbf x = \|A\mathbf x\|^2 \ge 0,\quad G\mathbf v_i = \lambda_i\mathbf v_i,\ \|\mathbf v_i\| = 1,\quad \|A\mathbf v_i\| = \sqrt{\lambda_i} = \sigma_i.$$ Take nonnegative square roots. By chapter 4, $\sigma_1 = \max_{\|\mathbf x\| = 1}\|A\mathbf x\|$: the largest unit-input stretch.`],
      ['viz', 'svd2d', 'This is the shear [[1, 1], [0, 1]]. Its eigenvalues are 1 and 1, yet it stretches the circle into an ellipse with σ₁ ≈ 1.618 and σ₂ ≈ 0.618. Drag the knobs to try other matrices.', { m: [1, 1, 0, 1], stage: 3 }],
      ['ex', 'Singular values of [[3, 0], [4, 5]]', R`$A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$.`, [
        R`$A^{\mathsf T}A = \begin{bmatrix} 3 & 4 \\ 0 & 5 \end{bmatrix}\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix} = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$.`,
        R`Eigenvalues $25 \pm 20$: $\lambda_1 = 45$, $\lambda_2 = 5$.`,
        R`$\sigma_1 = \sqrt{45} = 3\sqrt5 \approx 6.71$, $\sigma_2 = \sqrt5 \approx 2.24$.`,
        R`Note: the eigenvalues of $A$ itself are 3 and 5. Different numbers ✓.`]],
      ['trap', R`Taking square roots of the <i>entries</i> of $A^{\mathsf T}A$, or using the eigenvalues of $A$. You need the eigenvalues of $A^{\mathsf T}A$, then their square roots.`],
      ['ck', { k: 'num', q: R`Find $\sigma_1$ for $A = \begin{bmatrix} 2 & 2 \\ 1 & -1 \end{bmatrix}$.`, a: 2 * Math.SQRT2,
        hint: R`$A^{\mathsf T}A = \begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}$.`,
        sol: R`Eigenvalues $8$ and $2$, so $\sigma_1 = \sqrt8 = 2\sqrt2 \approx 2.83$ and $\sigma_2 = \sqrt2$.`,
        miss: [[8, R`8 is $\lambda_1$, a squared stretch. Take the square root.`], [Math.sqrt(5), R`Do not take roots of entries; find the eigenvalues of $A^{\mathsf T}A$ first.`]] }],
      ['ck', { k: 'num', q: R`Find $\sigma_1$ for the shear $A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$.`, a: (1 + Math.sqrt(5)) / 2,
        hint: R`$A^{\mathsf T}A = \begin{bmatrix} 1 & 1 \\ 1 & 2 \end{bmatrix}$; eigenvalues $(3 \pm \sqrt5)/2$.`,
        sol: R`$\sigma_1 = \sqrt{(3 + \sqrt5)/2} = (1 + \sqrt5)/2 \approx 1.618$, the golden ratio. (Square $(1 + \sqrt5)/2$ to check.)`,
        miss: [[1, R`1 is the eigenvalue of $A$. The shear stretches more than that.`], [(3 + Math.sqrt(5)) / 2, R`That is $\lambda_1$; take its square root.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Counting: p, rank and zero stretches', goal: 'Count singular values, rank and zero directions for any shape.', b: [
      ['p', R`A matrix of size $m\times n$ has $p = \min(m, n)$ listed singular values. The number of positive ones is the rank $r$. The rest of the story is about the directions that get squashed to nothing.`],
      ['an', R`Photographing a 3D object onto flat 2D film. The film has only 2 directions, so at most 2 stretches are recorded, and one whole direction of the object (straight into the lens) is flattened to nothing.`],
      ['rule', 'Counts (Fanout 7.2)', R`$$p = \min(m, n),\qquad \sigma_1 \ge \dots \ge \sigma_p \ge 0,\qquad r = \#\{i : \sigma_i > 0\} = \mathrm{rank}\,A.$$ Count with multiplicity. $A^{\mathsf T}A$ has $n$ eigenvalues, so a wide matrix ($n > m$) has $n - m$ extra zero eigenvalues beyond the $p$ listed. A unit input in the kernel (null space) has stretch 0 even if all $p$ listed values are positive. The unit ball maps to a filled, possibly flattened, ellipsoid; points of the unit sphere can land inside it when the kernel is nontrivial.`],
      ['ex', 'A wide 2×3 matrix', R`$A = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \end{bmatrix}$.`, [
        R`$p = 2$; the listed singular values are $2, 1$; $r = 2$.`,
        R`$A^{\mathsf T}A = \mathrm{diag}(1, 4, 0)$ has three eigenvalues $4, 1, 0$: one extra zero.`,
        R`$A\mathbf e_3 = \mathbf 0$: a unit input with stretch 0, though both listed values are positive.`,
        R`The unit sphere goes to the filled ellipse $y_1^2 + y_2^2/4 \le 1$; $\mathbf e_3$ lands at its centre ✓.`]],
      ['trap', R`For a wide matrix, assuming the smallest listed $\sigma_p$ is the smallest stretch. Any kernel direction has stretch 0.`],
      ['ck', { k: 'num', q: R`$A$ is $5\times3$ with rank 2. How many of its listed singular values are zero?`, a: 1,
        hint: R`$p = \min(5, 3)$; subtract $r$.`,
        sol: R`$p = 3$ listed, $r = 2$ positive, so $3 - 2 = 1$ zero.`,
        miss: [[3, R`$p = 3$ is the number listed, not the number of zeros.`], [2, R`2 is the rank, the number of <i>positive</i> values.`]] }],
      ['ck', { k: 'num', q: R`$A$ is $2\times4$ with rank 2. How many zero eigenvalues does $A^{\mathsf T}A$ have?`, a: 2,
        hint: R`$A^{\mathsf T}A$ is $4\times4$ with rank 2.`,
        sol: R`4 eigenvalues, 2 positive ($\sigma_1^2, \sigma_2^2$), so 2 zeros: the kernel of $A$ is 2-dimensional.`,
        miss: [[0, R`Both listed $\sigma$ are positive, but $A^{\mathsf T}A$ is $4\times4$: two eigenvalues are left over, and they are 0.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Choose the smaller Gram problem', goal: 'Get singular values from AAᵀ or AᵀA, whichever is smaller.', b: [
      ['p', R`$A^{\mathsf T}A$ is $n\times n$ and $AA^{\mathsf T}$ is $m\times m$. They have the same <b>positive</b> eigenvalues, with the same multiplicities; only the number of zeros differs. So use the smaller one.`],
      ['an', R`Two receipts for the same purchase, one itemized and one summarized. The totals that matter (positive eigenvalues) match; the itemized one just has extra zero lines.`],
      ['rule', 'Same positive spectrum (Fanout 7.2)', R`$$A^{\mathsf T}A:\ n\times n,\qquad AA^{\mathsf T}:\ m\times m.$$ If $A^{\mathsf T}A\mathbf v = \lambda\mathbf v$ with $\lambda > 0$, then $AA^{\mathsf T}(A\mathbf v) = \lambda(A\mathbf v)$ and $A\mathbf v \ne \mathbf 0$. Use the smaller Gram matrix to get the $p$-value list. Exact Gram eigenvalues are never negative, and repeated values must be listed as many times as they repeat.`],
      ['ex', 'A 2×4 matrix through its 2×2 Gram matrix', R`$A = \begin{bmatrix} 1 & 1 & 1 & 1 \\ 1 & -1 & 1 & -1 \end{bmatrix}$.`, [
        R`$AA^{\mathsf T} = \begin{bmatrix} 4 & 0 \\ 0 & 4 \end{bmatrix}$ (rows are orthogonal, each of squared length 4).`,
        R`Eigenvalues $4, 4$: so $\sigma_1 = \sigma_2 = 2$. Both, not one.`,
        R`$A^{\mathsf T}A$ is $4\times4$ with eigenvalues $4, 4, 0, 0$: same positive part ✓.`]],
      ['trap', R`Writing a repeated value once. "$\sigma = 2$" is incomplete here; the list is $(2, 2)$, and that matters for the Frobenius check $\sum\sigma_i^2 = 8$.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 1 & 2 & 2 \end{bmatrix}$ (1×3). What is its only singular value?`, a: 3,
        hint: R`$AA^{\mathsf T}$ is 1×1.`,
        sol: R`$AA^{\mathsf T} = 1 + 4 + 4 = 9$, so $\sigma_1 = 3$, the length of the row.`,
        miss: [[9, R`9 is $\sigma_1^2$. Take the root.`]] }],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{bmatrix}$. Find $\sigma_1$.`, a: Math.sqrt(3),
        hint: R`$AA^{\mathsf T} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`,
        sol: R`Eigenvalues 3 and 1, so $\sigma_1 = \sqrt3 \approx 1.732$, $\sigma_2 = 1$.`,
        miss: [[3, R`3 is $\sigma_1^2$.`], [2, R`Find the eigenvalues of $AA^{\mathsf T}$, not its diagonal entries.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Two quick checks: entries and determinant', goal: 'Verify singular values with the Frobenius sum and |det A|, and read the condition number.', b: [
      ['p', R`Two identities let you check your singular values in seconds, using only the entries of $A$. A third number, the condition number, tells you how sensitive problems with $A$ are.`],
      ['an', R`A cash register check at the end of the day. The total of all item prices (squared entries) must match the total of the categories (squared singular values), however you sorted them.`],
      ['rule', 'Checks (Fanout 7.2)', R`$$\|A\|_F^2 = \sum_{i,j}a_{ij}^2 = \sum_{i=1}^p\sigma_i^2,\qquad \prod_{i=1}^n\sigma_i = |\det A|\ \ (A \text{ square}).$$ $\|A\|_F$ is the <b>Frobenius norm</b>. Why: $\sum a_{ij}^2 = \mathrm{tr}(A^{\mathsf T}A) = \sum\lambda_i$ and $|\det A| = \sqrt{\det(A^{\mathsf T}A)} = \sqrt{\prod\lambda_i}$. <b>Condition number</b> (full column rank): $\kappa_2(A) = \sigma_1/\sigma_p$. Forming $A^{\mathsf T}A$ squares it: $\kappa(A^{\mathsf T}A) = \kappa(A)^2$.`],
      ['ex', 'Check [[3, 0], [4, 5]]', R`Singular values $3\sqrt5$ and $\sqrt5$.`, [
        R`Entries: $9 + 0 + 16 + 25 = 50$. Values: $45 + 5 = 50$ ✓.`,
        R`$|\det A| = |15 - 0| = 15$. Product: $3\sqrt5\cdot\sqrt5 = 15$ ✓.`,
        R`$\kappa = 3\sqrt5/\sqrt5 = 3$; $\kappa(A^{\mathsf T}A) = 45/5 = 9$ ✓.`]],
      ['trap', R`Using the determinant check on a non-square matrix: there is no determinant. The Frobenius check works for every shape.`],
      ['ck', { k: 'num', q: R`A 2×2 matrix has $\sigma_1 = 6$ and $|\det A| = 12$. Find $\sigma_2$.`, a: 2,
        hint: R`$\sigma_1\sigma_2 = |\det A|$.`,
        sol: R`$12/6 = 2$.`,
        miss: [[6, R`Divide: $\sigma_2 = |\det A|/\sigma_1$.`]] }],
      ['ck', { k: 'num', q: R`A 2×2 matrix has squared entries summing to 30 and $\sigma_1 = 5$. Find $\sigma_2$.`, a: Math.sqrt(5),
        hint: R`$\sigma_1^2 + \sigma_2^2 = 30$.`,
        sol: R`$\sigma_2^2 = 30 - 25 = 5$, so $\sigma_2 = \sqrt5 \approx 2.236$.`,
        miss: [[5, R`$\sigma_2^2 = 5$; take the root.`], [25, R`Subtract $\sigma_1^2 = 25$ from 30.`]] }],
      ['ck', { k: 'num', q: R`$\kappa_2(A) = 1000$. What is $\kappa_2(A^{\mathsf T}A)$?`, a: 1e6,
        hint: R`The eigenvalues of $A^{\mathsf T}A$ are $\sigma_i^2$.`,
        sol: R`$(\sigma_1/\sigma_p)^2 = 10^6 = 1000000$. That is why solving least squares through $A^{\mathsf T}A$ can lose twice as many digits.`,
        miss: [[1000, R`Squaring the singular values squares the ratio.`], [2000, R`Square, do not double.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Building U from V', goal: 'Construct a full SVD: V from AᵀA, then each uᵢ = Avᵢ/σᵢ, then check.', b: [
      ['p', R`Once you have orthonormal right vectors $\mathbf v_i$ and the $\sigma_i$, the left vectors are not found separately. Push each $\mathbf v_i$ through $A$ and scale it to unit length. This automatically gives matching signs and order.`],
      ['an', R`Following each arrow through a lens and seeing where it lands. The landing direction is $\mathbf u_i$; how much the lens enlarged it is $\sigma_i$.`],
      ['rule', 'Matched singular directions (Fanout 7.2)', R`$$A^{\mathsf T}A\mathbf v_i = \sigma_i^2\mathbf v_i,\qquad \mathbf u_i = \frac{A\mathbf v_i}{\sigma_i}\ (\sigma_i > 0),\qquad A = U\Sigma V^{\mathsf T} = \sum_{i=1}^r\sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}.$$ The $\mathbf u_i$ are orthonormal because $\mathbf u_i^{\mathsf T}\mathbf u_j = \frac{\mathbf v_i^{\mathsf T}A^{\mathsf T}A\mathbf v_j}{\sigma_i\sigma_j} = \frac{\sigma_j^2\,\mathbf v_i^{\mathsf T}\mathbf v_j}{\sigma_i\sigma_j}$, which is 1 if $i = j$ and 0 otherwise. Each $\mathbf u_i\mathbf v_i^{\mathsf T}$ is an $m\times n$ rank-one matrix. Apply $V^{\mathsf T}$ first, then $\Sigma$, then $U$. Always check orthogonality and reconstruction.`],
      ['ex', 'Full SVD of [[3, 0], [4, 5]]', R`$A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$, $\lambda = 45, 5$.`, [
        R`$\mathbf v_1 = (1,1)/\sqrt2$, $\mathbf v_2 = (1,-1)/\sqrt2$; $\sigma_1 = 3\sqrt5$, $\sigma_2 = \sqrt5$.`,
        R`$A\mathbf v_1 = (3, 9)/\sqrt2$, so $\mathbf u_1 = (3,9)/(\sqrt2\cdot3\sqrt5) = (1, 3)/\sqrt{10}$.`,
        R`$A\mathbf v_2 = (3, -1)/\sqrt2$, so $\mathbf u_2 = (3, -1)/\sqrt{10}$. Check $\mathbf u_1^{\mathsf T}\mathbf u_2 = (3 - 3)/10 = 0$ ✓.`,
        R`Reconstruct: $\sigma_1\mathbf u_1\mathbf v_1^{\mathsf T} = \begin{bmatrix} 1.5 & 1.5 \\ 4.5 & 4.5 \end{bmatrix}$, $\sigma_2\mathbf u_2\mathbf v_2^{\mathsf T} = \begin{bmatrix} 1.5 & -1.5 \\ -0.5 & 0.5 \end{bmatrix}$, sum $\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$ ✓.`]],
      ['trap', R`Computing $U$ as eigenvectors of $AA^{\mathsf T}$ independently of $V$. Each eigenvector's sign is arbitrary, so the pairs may not match and $U\Sigma V^{\mathsf T}$ can come out wrong. Use $\mathbf u_i = A\mathbf v_i/\sigma_i$.`],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 2 & 2 \\ 1 & -1 \end{bmatrix}$ has $\mathbf v_1 = (1,1)/\sqrt2$ and $\sigma_1 = 2\sqrt2$. Find $\mathbf u_1$.`, a: [1, 0],
        hint: R`$\mathbf u_1 = A\mathbf v_1/\sigma_1$.`,
        sol: R`$A\mathbf v_1 = (4, 0)/\sqrt2$; dividing by $2\sqrt2$ gives $(1, 0)$. Similarly $\mathbf u_2 = A\mathbf v_2/\sqrt2 = (0, 1)$.`,
        miss: [[[4, 0], R`Normalize: divide $A\mathbf v_1$ by $\sigma_1$ (it already includes the $1/\sqrt2$).`], [[2.8284, 0], R`Divide by $\sigma_1 = 2\sqrt2$ as well.`]] }],
      ['ck', { k: 'num', q: R`$A$ is $3\times5$. How many entries does each rank-one piece $\mathbf u_i\mathbf v_i^{\mathsf T}$ have?`, a: 15,
        hint: R`$\mathbf u_i \in \mathbb R^3$, $\mathbf v_i \in \mathbb R^5$.`,
        sol: R`An outer product of a 3-vector and a 5-vector is $3\times5$: 15 entries (but only $3 + 5$ numbers determine it).`,
        miss: [[8, R`8 numbers <i>determine</i> it, but the matrix itself is $3\times5$.`], [1, R`$\mathbf u^{\mathsf T}\mathbf v$ would be a number; $\mathbf u\mathbf v^{\mathsf T}$ is a matrix.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Geometry: rotate, stretch, rotate', goal: 'Read A = UΣVᵀ as three moves and find the image of the unit circle.', b: [
      ['p', R`Read $A\mathbf x = U(\Sigma(V^{\mathsf T}\mathbf x))$ from right to left. $V^{\mathsf T}$ turns the input so that each $\mathbf v_i$ lands on the axis $\mathbf e_i$. $\Sigma$ stretches axis $i$ by $\sigma_i$. $U$ turns the result into place, sending $\mathbf e_i$ to $\mathbf u_i$.`],
      ['an', R`Stamping an ink circle with a roller. First you line up the stamp (turn), then the roller squashes it more in one direction than the other (stretch), then you rotate the paper (turn). You always get an ellipse.`],
      ['rule', 'The image of the unit circle', R`The unit circle (sphere) maps to an ellipse (ellipsoid) with semi-axes $\sigma_i\mathbf u_i$. In the plane, its area is $\pi\sigma_1\sigma_2 = \pi|\det A|$. A turn may include a reflection (determinant $-1$): watch the letter F in the figure flip.`],
      ['viz', 'svd2d', 'Choose "Flip" and step through the stages: one of the turns is a reflection, so the F comes out mirrored. Choose "Rank 1": Σ flattens the circle to a segment.', { m: [1, 1, 0, 1], stage: 0 }],
      ['ex', 'The shear, step by step', R`$A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ with $\sigma_1 = \varphi \approx 1.618$, $\sigma_2 = 1/\varphi \approx 0.618$.`, [
        R`$V^{\mathsf T}$: turn so $\mathbf v_1$ (about $58°$ from the $x$-axis) lies on $\mathbf e_1$.`,
        R`$\Sigma$: stretch by $1.618$ and shrink by $0.618$: an ellipse of area $\pi\cdot1.618\cdot0.618 = \pi$.`,
        R`$U$: turn into place. Area $\pi = \pi|\det A|$ ✓, since a shear keeps area.`]],
      ['trap', R`Applying the factors in reading order. In $U\Sigma V^{\mathsf T}\mathbf x$ the matrix nearest to $\mathbf x$ acts first: $V^{\mathsf T}$, then $\Sigma$, then $U$.`],
      ['ck', { k: 'num', q: R`A 2×2 matrix has singular values 3 and 2. The image of the unit disk has area $k\pi$. Find $k$.`, a: 6,
        hint: R`Area of an ellipse with semi-axes $a, b$ is $\pi ab$.`,
        sol: R`$\pi\cdot3\cdot2 = 6\pi$, so $k = 6$.`,
        miss: [[13, R`Multiply the semi-axes; do not add their squares.`], [5, R`Multiply, do not add: $3\cdot2$.`]] }],
      ['ck', { k: 'choice', q: R`What does $V^{\mathsf T}$ do to $\mathbf v_2$?`, o: [
        [R`Sends it to $\mathbf e_2$`, true, R`$V^{\mathsf T}\mathbf v_2$ has entries $\mathbf v_i^{\mathsf T}\mathbf v_2$: 1 in place 2, else 0.`],
        [R`Sends it to $\mathbf u_2$`, false, R`That is the whole of $A$ (up to $\sigma_2$).`],
        [R`Stretches it by $\sigma_2$`, false, R`$V^{\mathsf T}$ is orthogonal: it keeps lengths.`]],
        hint: R`Rows of $V^{\mathsf T}$ are the $\mathbf v_i$.`,
        sol: R`$V^{\mathsf T}\mathbf v_2 = (\mathbf v_1^{\mathsf T}\mathbf v_2, \mathbf v_2^{\mathsf T}\mathbf v_2, \dots) = \mathbf e_2$.` }]
    ]},
    { id: 'byhand', lv: 2, title: 'SVD of a 2 × 2 matrix by hand', goal: 'Find the two special input directions, calculate the stretches and reconstruct the original matrix with a pencil and paper.', b: [
      ['p', R`Think of a matrix as a machine. Feed this one a unit arrow pointing right. It lands at $(4,3)$, five units from the origin. Feed it a unit arrow pointing up. It lands at $(0,5)$, also five units away.
        $$A=\begin{bmatrix}4 & 0\\3 & 5\end{bmatrix}$$
        <b>Does every unit arrow come out five units long?</b> Try a diagonal arrow before you calculate anything.`],
      ['viz', 'svdByHand', R`Move the slider or compare $45^\circ$ with $135^\circ$. The dashed lines mark the two special directions. The plots use different scales, so read the output length above the ellipse.`],
      ['an', R`Picture the tip of a pencil tracing the input circle. A second pencil follows the transformed tip and traces an ellipse. Which input makes the second pencil reach farthest from the centre? Which brings it closest? Those are the two directions we want to find by hand.`],
      ['h', 'Where the three factors come from'],
      ['p', R`Call the perpendicular unit inputs $v_1,v_2$. Call the corresponding unit output directions $u_1,u_2$. Each positive stretch $\sigma_i$ tells you how far along $u_i$ the tip lands.
        $$Av_1=\sigma_1u_1,\qquad Av_2=\sigma_2u_2.$$
        Put the two equations side by side as columns, with $V=[v_1\ v_2]$ and $U=[u_1\ u_2]$.
        $$\begin{aligned}
        AV & =[\sigma_1u_1\ \sigma_2u_2]\\
 & =U\begin{bmatrix}\sigma_1 & 0\\0 & \sigma_2\end{bmatrix}=U\Sigma.
        \end{aligned}$$
        The columns of $V$ are perpendicular unit vectors, so $V^{-1}=V^T$. Multiply on the right by $V^T$ to obtain $A=U\Sigma V^T$.`],
      ['rule', 'Read the product from right to left', R`<b>$V^T$</b> measures how much of the input lies along each $v_i$. <b>$\Sigma$</b> scales those two coordinates independently. <b>$U$</b> combines the results along $u_1$ and $u_2$. The two orthogonal factors preserve lengths. All stretching and compression happens in $\Sigma$.`],
      ['h', '1. Find the stretches using inner products'],
      ['p', R`Start with the question we asked about length. Squaring it gives an inner product.
        $$\|Ax\|^2=(Ax)^T(Ax)=x^T(A^TA)x.$$
        Write $G=A^TA$. If $Gv=\lambda v$ and $\|v\|=1$, then
        $$\|Av\|^2=v^T(\lambda v)=\lambda.$$
        This is why we take square roots. An eigenvalue of $G$ gives a <b>squared</b> stretch.`],
      ['ex', 'Calculate the two singular values', R`Write down $A^T$, then multiply it by $A$. Predict the diagonal entries from the two lengths of 5.`, [
        R`$$G=\begin{bmatrix}4 & 3\\0 & 5\end{bmatrix}
          \begin{bmatrix}4 & 0\\3 & 5\end{bmatrix}
          =\begin{bmatrix}25 & 15\\15 & 25\end{bmatrix}.$$
          The off-diagonal $15$ is the dot product of the two columns. Their outputs point partly in the same direction, so adding them reinforces that component.`,
        R`Set $\det(G-\lambda I)=0$.
          $$\begin{vmatrix}25-\lambda & 15\\15 & 25-\lambda\end{vmatrix}
          =(25-\lambda)^2-225=0.$$`,
        R`Solve $25-\lambda=\pm15$. In descending order the roots are $\lambda_1=40$ and $\lambda_2=10$.`,
        R`Take the positive square roots.
          $$\Sigma=\begin{bmatrix}2\sqrt{10} & 0\\0 & \sqrt{10}\end{bmatrix}.$$
          The two lengths are about $6.32$ and $3.16$. The longer one is exactly twice the shorter.`]],
      ['ck', { k: 'num', q: R`How much longer is the longest output than the shortest, as a ratio $\sigma_1/\sigma_2$?`, a: 2,
        hint: R`The eigenvalues measure squared lengths.`, sol: R`$\sqrt{40}/\sqrt{10}=\sqrt4=2$.`,
        miss: [[4, R`You divided the squared lengths. Take the square root of that ratio.`]] }],
      ['h', '2. Find the input directions and assemble V'],
      ['p', R`Here is the connection to null spaces. For each eigenvalue, find a nonzero vector that $G-\lambda I$ sends to zero. Then divide by its length.`],
      ['ex', 'Solve the two small systems', R`Use $(s,t)$ for the entries of an unknown eigenvector. In each system the two rows give the same condition.`, [
        R`For $\lambda_1=40$,
          $$\begin{bmatrix}-15 & 15\\15 & -15\end{bmatrix}\begin{bmatrix}s\\t\end{bmatrix}=0.$$
          The first row says $s=t$. Choose $(1,1)$ and divide by $\sqrt2$. This gives $v_1=(1,1)^T/\sqrt2$.`,
        R`For $\lambda_2=10$,
          $$\begin{bmatrix}15 & 15\\15 & 15\end{bmatrix}\begin{bmatrix}s\\t\end{bmatrix}=0.$$
          Now $s=-t$. Choose $(-1,1)$ and normalize to get $v_2=(-1,1)^T/\sqrt2$.`,
        R`Check $v_1^Tv_2=(-1+1)/2=0$. Put them in <b>columns</b>, keeping the longer stretch first.
          $$V=\frac1{\sqrt2}\begin{bmatrix}1 & -1\\1 & 1\end{bmatrix}.$$`,
        R`Transpose to get the factor that first acts on the input.
          $$V^T=\frac1{\sqrt2}\begin{bmatrix}1 & 1\\-1 & 1\end{bmatrix}.$$
          Each row now takes a dot product with the input.`]],
      ['p', R`Why are these the extreme directions? Every unit input is $x=av_1+bv_2$ with $a^2+b^2=1$. Substituting into $x^TGx$ gives
        $$\|Ax\|^2=40a^2+10b^2=10+30a^2.$$
        The largest value is $40$ along $v_1$ and the smallest is $10$ along $v_2$. These are the two diagonals you tried in the picture.`],
      ['h', '3. Find the output directions and assemble U'],
      ['ex', 'Remove the stretch', R`Use $u_i=Av_i/\sigma_i$. First send the unit arrow through the original machine. Then divide by its new length.`, [
        R`$$Av_1=\frac1{\sqrt2}\begin{bmatrix}4\\3+5\end{bmatrix}
          =\frac1{\sqrt2}\begin{bmatrix}4\\8\end{bmatrix}.$$
          Divide by $\sqrt{40}$ to obtain $u_1=(4,8)^T/\sqrt{80}=(1,2)^T/\sqrt5$.`,
        R`$$Av_2=\frac1{\sqrt2}\begin{bmatrix}-4\\-3+5\end{bmatrix}
          =\frac1{\sqrt2}\begin{bmatrix}-4\\2\end{bmatrix}.$$
          Divide by $\sqrt{10}$ to obtain $u_2=(-4,2)^T/\sqrt{20}=(-2,1)^T/\sqrt5$.`,
        R`Both have length one. Their dot product is $(-2+2)/5=0$. Put them in columns.
          $$U=\frac1{\sqrt5}\begin{bmatrix}1 & -2\\2 & 1\end{bmatrix}.$$`]],
      ['p', R`That perpendicularity is guaranteed. The output dot product is $(Av_1)^T(Av_2)=v_1^TGv_2=\lambda_2v_1^Tv_2=0$. Dividing by the lengths keeps it zero.`],
      ['h', '4. Multiply the factors back together'],
      ['p', R`Here is the entire decomposition. Keep the same column order throughout.
        $$\underbrace{\frac1{\sqrt5}\begin{bmatrix}1 & -2\\2 & 1\end{bmatrix}}_{U}
        \underbrace{\begin{bmatrix}2\sqrt{10} & 0\\0 & \sqrt{10}\end{bmatrix}}_{\Sigma}
        \underbrace{\frac1{\sqrt2}\begin{bmatrix}1 & 1\\-1 & 1\end{bmatrix}}_{V^T}.$$`],
      ['ex', 'Recover all four original entries', R`Factor $\sqrt{10}$ out of $\Sigma$. What happens to the three scalar factors?`, [
        R`They cancel because $\sqrt{10}/(\sqrt5\sqrt2)=1$. The remaining diagonal entries are $2$ and $1$.`,
        R`Scale the first column by two and leave the second alone.
          $$\begin{bmatrix}1 & -2\\2 & 1\end{bmatrix}
          \begin{bmatrix}2 & 0\\0 & 1\end{bmatrix}
          =\begin{bmatrix}2 & -2\\4 & 1\end{bmatrix}.$$`,
        R`Multiply by the last matrix.
          $$\begin{aligned}
 & \begin{bmatrix}2 & -2\\4 & 1\end{bmatrix}
          \begin{bmatrix}1 & 1\\-1 & 1\end{bmatrix}\\
 & =\begin{bmatrix}2+2 & 2-2\\4-1 & 4+1\end{bmatrix}
          =\begin{bmatrix}4 & 0\\3 & 5\end{bmatrix}=A.
          \end{aligned}$$`]],
      ['ex', 'Follow one arrow through all three machines', R`Start with $x=(1,0)^T$. We already know the answer should be the first column of $A$.`, [
        R`Measure the input along $v_1,v_2$. We get $V^Tx=(1,-1)^T/\sqrt2$. The second coordinate is negative because the arrow points partly against $v_2$.`,
        R`Stretch each coordinate. $\Sigma V^Tx=(2\sqrt5,-\sqrt5)^T$.`,
        R`Combine along the output directions. $2\sqrt5\,u_1-\sqrt5\,u_2=2(1,2)^T-(-2,1)^T=(4,3)^T$. Its length is indeed 5.`]],
      ['h', '5. What survives if we keep only one direction?'],
      ['p', R`Multiplying by columns splits the matrix into two rank-one pieces. Each one reads a single coordinate $v_i^Tx$, scales it by $\sigma_i$ and sends it along $u_i$.
        $$\begin{aligned}
        A_1 & =\sigma_1u_1v_1^T=\begin{bmatrix}2 & 2\\4 & 4\end{bmatrix},\\
        A_2 & =\sigma_2u_2v_2^T=\begin{bmatrix}2 & -2\\-1 & 1\end{bmatrix}.
        \end{aligned}$$
        Add them entry by entry to recover $A$. Now try $A_1$ alone. Its columns are identical, so it sends $(-1,1)^T$ to zero. The discarded direction has become its null space, $\operatorname{span}(v_2)$.`],
      ['ck', { k: 'num', q: R`Keeping only $A_1$, what percentage of the original squared Frobenius norm remains? Enter a number from 0 to 100.`, a: 80,
        hint: R`The squared Frobenius norm is the sum of the squared entries. Equivalently, add the squared singular values.`,
        sol: R`The first piece contributes $40$ out of $40+10=50$. The retained percentage is $100(40/50)=80$.`,
        miss: [[20, R`That is the percentage discarded. Which piece did you keep?`], [50, R`One of two directions remains, but the two stretches have different sizes.`]] }],
      ['p', R`$A_1$ is the best rank-one approximation in Frobenius norm. The next chapter explains why. In LoRA, the related idea is to restrict a weight <b>update</b> to a small number of directions. Training learns those factors from examples. Here we calculated factors of a matrix we already knew.`],
      ['trap', R`If a singular value is zero, then $Av_i=0$. That input direction belongs to the null space of the original matrix. Never divide by zero to get $u_i$. Complete the output basis with a perpendicular unit vector instead.`],
      ['rule', 'Your pencil-and-paper checklist', R`Form $A^TA$. Find its eigenvalues in descending order and take square roots for $\Sigma$. Normalize the matching eigenvectors to build an orthonormal $V$. For each positive stretch, calculate $u_i=Av_i/\sigma_i$. Complete any missing basis vectors. Finally check $U\Sigma V^T=A$.`],
      ['p', R`On a computer, use a numerical SVD routine. Forming $A^TA$ squares the ratio of largest to smallest positive singular values, which can make small directions harder to resolve in floating-point arithmetic.`]
    ]},
    { id: 'l8', lv: 3, title: 'Signs and order stay paired', goal: 'Flip and reorder singular vectors only in matched pairs.', b: [
      ['p', R`Singular vectors are not unique in sign: you may flip $\mathbf u_i$ and $\mathbf v_i$ <b>together</b>. You may not flip just one. And the $i$-th column of $U$ must belong with the $i$-th column of $V$ and the $i$-th diagonal entry of $\Sigma$.`],
      ['an', R`Shoes come in pairs. You can turn a pair of shoes around together and they still match. Turn only one shoe and you have a mismatched pair.`],
      ['rule', 'Paired signs and order (Fanout 7.2)', R`$$\sigma_i(-\mathbf u_i)(-\mathbf v_i)^{\mathsf T} = \sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}.$$ Negating only one column changes that term's contribution by $-2\sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}$. Right and left orders must follow the same descending diagonal order. A given positive right column fixes the sign of its left column through $\mathbf u_i = A\mathbf v_i/\sigma_i$.`],
      ['ex', 'A supplied v fixes u', R`$A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$, and someone hands you $\mathbf v_1 = -(1,1)/\sqrt2$.`, [
        R`$A\mathbf v_1 = -(3, 9)/\sqrt2$.`,
        R`$\mathbf u_1 = A\mathbf v_1/\sigma_1 = -(1, 3)/\sqrt{10}$.`,
        R`$\sigma_1\mathbf u_1\mathbf v_1^{\mathsf T}$ is unchanged, since both signs flipped ✓.`]],
      ['trap', R`Getting $\mathbf u_1$ from an eigen-solver for $AA^{\mathsf T}$ that happened to return $+(1,3)/\sqrt{10}$ while $\mathbf v_1 = -(1,1)/\sqrt2$. The reconstruction is then off by $-2\sigma_1\mathbf u_1\mathbf v_1^{\mathsf T}$.`],
      ['ck', { k: 'choice', q: R`In a correct SVD you replace $\mathbf u_2$ by $-\mathbf u_2$ but keep $\mathbf v_2$. What happens to $U\Sigma V^{\mathsf T}$?`, o: [
        [R`It becomes $A - 2\sigma_2\mathbf u_2\mathbf v_2^{\mathsf T}$`, true, R`The term $\sigma_2\mathbf u_2\mathbf v_2^{\mathsf T}$ turns into its negative.`],
        [R`It is still $A$`, false, R`Only flipping both $\mathbf u_2$ and $\mathbf v_2$ keeps $A$.`],
        [R`It becomes $-A$`, false, R`Only the second term changes sign.`]],
        hint: R`Look at the second rank-one term only.`,
        sol: R`$\sigma_2(-\mathbf u_2)\mathbf v_2^{\mathsf T} = -\sigma_2\mathbf u_2\mathbf v_2^{\mathsf T}$, a change of $-2\sigma_2\mathbf u_2\mathbf v_2^{\mathsf T}$ (unless $\sigma_2 = 0$).` }],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 2 & 2 \\ 1 & -1 \end{bmatrix}$, $\sigma_1 = 2\sqrt2$, and you are given $\mathbf v_1 = -(1,1)/\sqrt2$. Find the matching $\mathbf u_1$.`, a: [-1, 0],
        hint: R`$\mathbf u_1 = A\mathbf v_1/\sigma_1$.`,
        sol: R`$A\mathbf v_1 = -(4, 0)/\sqrt2$, divided by $2\sqrt2$: $(-1, 0)$.`,
        miss: [[[1, 0], R`The supplied $\mathbf v_1$ has a minus sign, and it carries into $\mathbf u_1$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Zero singular values and completing the bases', goal: 'Finish U and V when some σᵢ = 0 or the matrix is rectangular.', b: [
      ['p', R`When $\sigma_i = 0$, the recipe $\mathbf u_i = A\mathbf v_i/\sigma_i$ divides by zero. Those $\mathbf v_i$ are kernel vectors ($A\mathbf v_i = \mathbf 0$), and the missing $\mathbf u$'s are chosen freely: any orthonormal vectors that complete the basis of $\mathbb R^m$.`],
      ['an', R`Filling the empty seats at a table. The guests who arrived (positive $\sigma$) have assigned seats. The empty seats still need chairs so the table is complete, but which chairs you use does not change the meal: they are multiplied by $\sigma = 0$.`],
      ['rule', 'Zero directions (Fanout 7.2)', R`$$\sigma_i = 0 \implies A\mathbf v_i = \mathbf 0.$$ Do not divide by zero. First build all positive left columns $\mathbf u_1, \dots, \mathbf u_r$; then complete them to an orthonormal basis of $\mathbb R^m$ by solving $\mathbf u^{\mathsf T}\mathbf u_j = 0$ for $j \le r$ (these are the vectors of $\mathrm{Null}(A^{\mathsf T})$), orthogonalizing (Gram–Schmidt) and normalizing. The zero input and output complements are chosen independently. For $A = 0$, every pair of orthogonal $U$, $V$ works with $\Sigma = 0$.`],
      ['ex', 'A rank-one 3×2 matrix', R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 0 \end{bmatrix}$.`, [
        R`$A^{\mathsf T}A = \begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix}$: $\lambda = 4, 0$. $\mathbf v_1 = (1,1)/\sqrt2$, $\sigma_1 = 2$; $\mathbf v_2 = (1,-1)/\sqrt2$, $\sigma_2 = 0$.`,
        R`$\mathbf u_1 = A\mathbf v_1/2 = (1, 1, 0)/\sqrt2$.`,
        R`Complete $\mathbb R^3$ with vectors $\perp\mathbf u_1$: $\mathbf u_2 = (1, -1, 0)/\sqrt2$, $\mathbf u_3 = (0, 0, 1)$.`,
        R`Check: $A = 2\mathbf u_1\mathbf v_1^{\mathsf T} = 2\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 0 \end{bmatrix}$ ✓.`]],
      ['trap', R`Trying $\mathbf u_2 = A\mathbf v_2/\sigma_2 = \mathbf 0/0$. Zero-$\sigma$ columns of $U$ come from completing the basis, never from the formula.`],
      ['ck', { k: 'num', q: R`$A$ is $4\times3$ with rank 2. How many columns of the full $U$ must be found by completing the basis?`, a: 2,
        hint: R`$U$ has $m = 4$ columns; $r$ of them come from $A\mathbf v_i/\sigma_i$.`,
        sol: R`$m - r = 4 - 2 = 2$ (they span $\mathrm{Null}(A^{\mathsf T})$).`,
        miss: [[1, R`That is $n - r$, the number of zero right vectors. $U$ has $m = 4$ columns.`]] }],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$. Give a right singular vector for $\sigma = 0$ (any nonzero multiple is accepted).`, a: [1, -1], par: true,
        hint: R`Solve $A\mathbf v = \mathbf 0$.`,
        sol: R`$x_1 + x_2 = 0$: $\mathbf v_2 = (1, -1)/\sqrt2$.`,
        miss: [[[1, 1], R`That is $\mathbf v_1$, the direction of the positive value 2.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Repeated singular values: many valid SVDs', goal: 'Rotate singular vectors inside a repeated block without breaking the factorization.', b: [
      ['p', R`If a positive singular value repeats, its singular vectors are not just unique up to sign: any rotation inside that block works, as long as the <b>same</b> rotation is applied to the left and the right vectors.`],
      ['an', R`A perfectly round wheel. Spin it by any angle and it looks the same. A repeated $\sigma$ is a round part of the ellipse, so there is no preferred pair of axes there.`],
      ['rule', 'Repeated blocks (Fanout 7.2)', R`For a block where $\sigma$ repeats, with columns $U_b$ and $V_b$, and any orthogonal $K$: $$(U_bK)(\sigma I)(V_bK)^{\mathsf T} = U_b(\sigma I)V_b^{\mathsf T}.$$ Independent changes generally fail. What is unique: the singular values, and the subspaces spanned by each block's singular vectors. When all positive $\sigma_i$ are distinct, $\mathbf u_i, \mathbf v_i$ are unique up to a joint sign.`],
      ['ex', 'SVDs of 2I', R`$A = 2I_2$.`, [
        R`$U = V = R_{30°}$ (rotation by $30°$): $U(2I)V^{\mathsf T} = 2R_{30°}R_{30°}^{\mathsf T} = 2I$ ✓.`,
        R`$U = R_{30°}$, $V = I$: $2R_{30°} \ne 2I$ ✗. The change must be shared.`,
        R`So $2I$ has infinitely many SVDs, all with $\Sigma = 2I$.`]],
      ['trap', R`Saying "the SVD is unique". The singular values are; the vectors are unique only up to these paired changes.`],
      ['ck', { k: 'num', q: R`$Q$ is a $3\times3$ orthogonal matrix. How many of its singular values equal 1?`, a: 3,
        hint: R`$Q^{\mathsf T}Q = I$.`,
        sol: R`$Q^{\mathsf T}Q = I$ has eigenvalues $1, 1, 1$, so all three singular values are 1. One SVD: $U = Q$, $\Sigma = I$, $V = I$; any orthogonal $V$ works with $U = QV$.`,
        miss: [[1, R`All three: $Q^{\mathsf T}Q = I$.`]] }],
      ['ck', { k: 'choice', q: R`$A$ has $\sigma_1 = \sigma_2 = 5$ with columns $U_b$, $V_b$. Which change still gives an SVD of $A$?`, o: [
        [R`$U_b \to U_bK$ and $V_b \to V_bK$ for the same orthogonal $K$`, true, R`The $K$'s cancel: $KK^{\mathsf T} = I$.`],
        [R`$U_b \to U_bK$ only`, false, R`Then the block becomes $5U_bKV_b^{\mathsf T} \ne 5U_bV_b^{\mathsf T}$.`],
        [R`$U_b \to U_bK_1$, $V_b \to V_bK_2$ with different orthogonal $K_1, K_2$`, false, R`Gives $5U_bK_1K_2^{\mathsf T}V_b^{\mathsf T}$, wrong unless $K_1 = K_2$.`]],
        hint: R`Expand $(U_bK)(5I)(V_bK)^{\mathsf T}$.`,
        sol: R`$5U_bKK^{\mathsf T}V_b^{\mathsf T} = 5U_bV_b^{\mathsf T}$.` }]
    ]},
    { id: 'l11', lv: 2, title: 'Full, thin and compact SVD', goal: 'Give the shapes of the three standard sizes of the SVD.', b: [
      ['p', R`The full SVD carries extra columns that multiply zeros. Dropping them gives smaller, equally exact factorizations. Software usually returns the <b>thin</b> one; theory often uses the <b>compact</b> one.`],
      ['an', R`Packing a suitcase. Full: bring the suitcase with every compartment, even empty ones. Thin: leave behind compartments that cannot hold anything for this shape. Compact: bring only compartments that actually hold something.`],
      ['rule', 'Three sizes (Fanout 7.2)', R`For $U\Sigma V^{\mathsf T}$ (the last factor already transposed), $p = \min(m, n)$, $r = \mathrm{rank}\,A$: $$\text{Full: } (m\times m)(m\times n)(n\times n),\quad \text{Thin: } (m\times p)(p\times p)(p\times n),\quad \text{Compact: } (m\times r)(r\times r)(r\times n).$$ Thin keeps $p$ columns; compact keeps the $r$ positive terms. "Reduced" is used for either. At rank 0 the compact expansion is the empty sum.`],
      ['ex', 'A 5×3 matrix of rank 2', R`Sizes of $U$, $\Sigma$, $V^{\mathsf T}$:`, [
        R`Full: $5\times5$, $5\times3$, $3\times3$.`,
        R`Thin ($p = 3$): $5\times3$, $3\times3$, $3\times3$.`,
        R`Compact ($r = 2$): $5\times2$, $2\times2$, $2\times3$. All three multiply to the same $A$ ✓.`]],
      ['trap', R`Writing the last factor of the compact SVD as $n\times r$. That is $V_r$; the factor in $U\Sigma V^{\mathsf T}$ is its transpose, $r\times n$.`],
      ['ck', { k: 'vec', q: R`$A$ is $100\times20$ with rank 7. How many columns does $U$ have in the full, thin and compact SVD?`, a: [100, 20, 7], l: ['full', 'thin', 'compact'],
        hint: R`$m$, $p = \min(m,n)$, $r$.`,
        sol: R`Full 100, thin 20, compact 7.`,
        miss: [[[100, 7, 7], R`Thin keeps $p = \min(100, 20) = 20$ columns, including zero-$\sigma$ ones.`]] }],
      ['ck', { k: 'num', q: R`How many numbers are stored in the compact SVD of that $100\times20$ rank-7 matrix ($U_r$, the $\sigma$'s, $V_r$)?`, a: 847,
        hint: R`$r(m + n + 1)$.`,
        sol: R`$7(100 + 20 + 1) = 847$, versus $2000$ entries in $A$.`,
        miss: [[840, R`Add the 7 singular values: $7\cdot121$.`], [2000, R`That is $mn$, the full matrix.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'The four fundamental subspaces from one SVD', goal: 'Read bases of Col(A), Null(Aᵀ), Row(A) and Null(A) from U and V.', b: [
      ['p', R`A full SVD hands you orthonormal bases for all four fundamental subspaces at once. The first $r$ columns of each factor span the "live" spaces; the rest span the null spaces.`],
      ['an', R`Two sorted filing cabinets. In the input cabinet ($V$), the first $r$ drawers hold what $A$ responds to (row space), and the rest hold what $A$ ignores (null space). In the output cabinet ($U$), the first $r$ drawers hold everything $A$ can produce (column space), and the rest hold what it can never reach.`],
      ['rule', 'Subspaces and transpose (Fanout 7.2)', R`<ul><li>$\mathbf u_1, \dots, \mathbf u_r$: basis of $\mathrm{Col}(A)$. $\mathbf u_{r+1}, \dots, \mathbf u_m$: basis of $\mathrm{Null}(A^{\mathsf T})$.</li><li>$\mathbf v_1, \dots, \mathbf v_r$: basis of $\mathrm{Row}(A)$. $\mathbf v_{r+1}, \dots, \mathbf v_n$: basis of $\mathrm{Null}(A)$.</li></ul>$$A^{\mathsf T} = V\Sigma^{\mathsf T}U^{\mathsf T},\qquad A^{\mathsf T}\mathbf u_i = \sigma_i\mathbf v_i:$$ transposing swaps the left and right roles. Dimension counts: $r + (n - r) = n$ (rank–nullity) and $r + (m - r) = m$.`],
      ['ex', 'All four for a rank-one 3×2', R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 0 \end{bmatrix}$ from lesson 9.`, [
        R`$\mathrm{Col}(A) = \mathrm{span}\{(1,1,0)\}$ and $\mathrm{Null}(A^{\mathsf T}) = \mathrm{span}\{(1,-1,0), (0,0,1)\}$.`,
        R`$\mathrm{Row}(A) = \mathrm{span}\{(1,1)\}$ and $\mathrm{Null}(A) = \mathrm{span}\{(1,-1)\}$.`,
        R`Checks: $1 + 2 = 3 = m$, $1 + 1 = 2 = n$; $A^{\mathsf T}\mathbf u_1 = (2, 2)/\sqrt2 = 2\mathbf v_1$ ✓.`]],
      ['trap', R`Mixing up which factor holds which space. Input-side spaces (row space, null space) live in $\mathbb R^n$ and come from $V$; output-side spaces live in $\mathbb R^m$ and come from $U$.`],
      ['ck', { k: 'num', q: R`$A$ is $7\times4$ with rank 3. What is $\dim\mathrm{Null}(A^{\mathsf T})$?`, a: 4,
        hint: R`It is spanned by the unused columns of the full $U$.`,
        sol: R`$m - r = 7 - 3 = 4$.`,
        miss: [[1, R`$n - r = 1$ is $\dim\mathrm{Null}(A)$. $A^{\mathsf T}$ acts on $\mathbb R^7$.`]] }],
      ['ck', { k: 'choice', q: R`Which identity holds for every $i \le r$?`, o: [
        [R`$A^{\mathsf T}\mathbf u_i = \sigma_i\mathbf v_i$`, true, R`Transpose $A = U\Sigma V^{\mathsf T}$ and apply to $\mathbf u_i$.`],
        [R`$A^{\mathsf T}\mathbf v_i = \sigma_i\mathbf u_i$`, false, R`$A^{\mathsf T}$ acts on $\mathbb R^m$, where the $\mathbf u$'s live, not the $\mathbf v$'s.`],
        [R`$A\mathbf u_i = \sigma_i\mathbf v_i$`, false, R`Wrong direction: $A\mathbf v_i = \sigma_i\mathbf u_i$.`]],
        hint: R`$A^{\mathsf T} = V\Sigma^{\mathsf T}U^{\mathsf T}$.`,
        sol: R`$A^{\mathsf T}\mathbf u_i = V\Sigma^{\mathsf T}\mathbf e_i = \sigma_i\mathbf v_i$.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Why every matrix has an SVD', goal: 'Prove existence, relate the SVD to eigendecompositions, and get the polar decomposition.', b: [
      ['p', R`Everything so far has been a recipe. Here is why the recipe always works, and how the SVD relates to the eigendecomposition and to the polar form "rotation times stretch".`],
      ['an', R`An existence proof is a guarantee on the box: whatever matrix you bring, the three-move factorization will fit it.`],
      ['rule', 'Existence proof', R`$A^{\mathsf T}A$ is symmetric PSD, so (spectral theorem) it has orthonormal eigenvectors $\mathbf v_1, \dots, \mathbf v_n$ with eigenvalues $\lambda_1 \ge \dots \ge \lambda_r > 0 = \lambda_{r+1} = \dots$. Set $\sigma_i = \sqrt{\lambda_i}$ and $\mathbf u_i = A\mathbf v_i/\sigma_i$ for $i \le r$: orthonormal (lesson 6). Complete to an orthonormal basis of $\mathbb R^m$. For $i > r$, $\|A\mathbf v_i\|^2 = \lambda_i = 0$, so $A\mathbf v_i = \mathbf 0$. Hence $AV = U\Sigma$ column by column, and $A = U\Sigma V^{\mathsf T}$. ∎`],
      ['rule', 'SVD versus eigendecomposition, and the polar form', R`<ul><li>Symmetric PSD $A$: the SVD <i>is</i> the eigendecomposition ($U = V$, $\sigma_i = \lambda_i$).</li><li>Symmetric indefinite: $\sigma_i = |\lambda_i|$ and $\mathbf u_i = \mathrm{sign}(\lambda_i)\mathbf v_i$.</li><li>Nonsymmetric: no simple link. The shear has eigenvalues $1, 1$ but $\sigma = 1.618, 0.618$.</li><li><b>Polar decomposition:</b> $A = (UV^{\mathsf T})(V\Sigma V^{\mathsf T}) = QP$ with $Q$ orthogonal and $P = (A^{\mathsf T}A)^{1/2}$ symmetric PSD: every square matrix is a stretch followed by a rotation/reflection.</li></ul>`],
      ['ex', 'Symmetric but indefinite', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & -2 \end{bmatrix}$, eigenvalues $2$ (along $(2,1)/\sqrt5$) and $-3$ (along $(1,-2)/\sqrt5$).`, [
        R`Singular values $|{-3}| = 3$ and $2$, sorted: $\sigma_1 = 3$, $\sigma_2 = 2$.`,
        R`$\mathbf v_1 = (1,-2)/\sqrt5$, $\mathbf u_1 = -\mathbf v_1$ (the sign of $-3$); $\mathbf v_2 = \mathbf u_2 = (2,1)/\sqrt5$.`,
        R`Check: $A\mathbf v_1 = (1 - 4, 2 + 4)/\sqrt5 = (-3, 6)/\sqrt5 = 3\cdot(-\mathbf v_1)$ ✓.`]],
      ['trap', R`For a nonsymmetric square matrix, assuming $\sigma_i = |\lambda_i|$. Only the product survives: $\prod\sigma_i = |\det A| = \prod|\lambda_i|$.`],
      ['ck', { k: 'num', q: R`A symmetric matrix has eigenvalues $3, -5, 0$. What is $\sigma_1$?`, a: 5,
        hint: R`$\sigma_i = |\lambda_i|$, then sort.`,
        sol: R`$|{-5}| = 5$ is the largest; the list is $5, 3, 0$.`,
        miss: [[3, R`3 is the largest eigenvalue, but $|{-5}| = 5$ is the largest absolute value.`], [-5, R`Singular values are nonnegative.`]] }],
      ['ck', { k: 'num', q: R`Polar form of $A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$: $P = (A^{\mathsf T}A)^{1/2}$, where $A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ has eigenvalues 45, 5 along $(1,1)$, $(1,-1)$. Find the top-left entry of $P$, to 2 decimal places.`, a: 2 * Math.sqrt(5),
        hint: R`$P = \sqrt{45}\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} + \sqrt5\cdot\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}$.`,
        sol: R`$(3\sqrt5 + \sqrt5)/2 = 2\sqrt5 \approx 4.47$. So $P = \begin{bmatrix} 2\sqrt5 & \sqrt5 \\ \sqrt5 & 2\sqrt5 \end{bmatrix}$, $\det P = 15 = |\det A|$ ✓.`,
        miss: [[5, R`That is $\sqrt{25}$, a root of an entry. Go through the eigenvalues.`], [3, R`Use the eigenvalues of $A^{\mathsf T}A$: $(\sqrt{45} + \sqrt5)/2$.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Computing the SVD in practice', goal: 'Know why real software never forms AᵀA, and what it does instead.', b: [
      ['p', R`By hand, $A^{\mathsf T}A$ is the clean route. In floating-point arithmetic it is dangerous: squaring the condition number can wipe out the small singular values completely. Real libraries work on $A$ directly.`],
      ['an', R`Measuring the thickness of a sheet of paper by first squaring it. A 0.1 mm sheet becomes 0.01, which your ruler rounds to zero. Measure the sheet itself instead.`],
      ['rule', 'What libraries do', R`<ul><li><b>Golub–Kahan:</b> orthogonal (Householder) transformations reduce $A$ to bidiagonal form, then an implicit QR iteration or divide-and-conquer finds the singular values. Cost about $O(mn^2)$ for $m \ge n$. Backward stable: each computed $\sigma_i$ has absolute error about $\varepsilon\,\sigma_1$, where $\varepsilon \approx 10^{-16}$ in double precision.</li><li><b>One-sided Jacobi:</b> rotates pairs of columns until they are orthogonal; slower but very accurate for small singular values. (It powers the image figure in the next chapter.)</li><li><b>Randomized SVD:</b> for a huge matrix of low rank $k$: sketch $Y = A\Omega$ with a random $n\times(k + p)$ matrix $\Omega$, orthonormalize $Y = QR$, compute the small SVD of $Q^{\mathsf T}A$. Cost about $O(mnk)$.</li></ul>`],
      ['ex', 'The Läuchli matrix', R`$A = \begin{bmatrix} 1 & 1 \\ \varepsilon & 0 \\ 0 & \varepsilon \end{bmatrix}$ with tiny $\varepsilon$.`, [
        R`Exactly: $A^{\mathsf T}A = \begin{bmatrix} 1 + \varepsilon^2 & 1 \\ 1 & 1 + \varepsilon^2 \end{bmatrix}$, eigenvalues $2 + \varepsilon^2$ and $\varepsilon^2$. So $\sigma_2 = \varepsilon$.`,
        R`With $\varepsilon = 10^{-8}$ in double precision, $1 + \varepsilon^2 = 1 + 10^{-16}$ rounds to exactly 1.`,
        R`The computed $A^{\mathsf T}A$ is $\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$: singular. $\sigma_2$ is lost entirely.`,
        R`A Golub–Kahan SVD of $A$ itself returns $\sigma_2 \approx 10^{-8}$ correctly ✓.`]],
      ['trap', R`Trusting $\sqrt{\lambda_{\min}(A^{\mathsf T}A)}$ from a computer for an ill-conditioned matrix. It can even come out as the square root of a tiny <i>negative</i> number caused by rounding, though exact Gram eigenvalues are never negative.`],
      ['ck', { k: 'choice', q: R`Why do numerical libraries avoid forming $A^{\mathsf T}A$ to compute the SVD?`, o: [
        [R`It squares the condition number, so small singular values can be lost to rounding`, true, R`$\kappa(A^{\mathsf T}A) = \kappa(A)^2$.`],
        [R`$A^{\mathsf T}A$ might not be symmetric`, false, R`It is always symmetric.`],
        [R`$A^{\mathsf T}A$ has different singular values from $A$`, false, R`It has the squares of them, which is exactly the problem, not a mismatch.`]],
        hint: R`Think about what squaring does to $10^{-8}$.`,
        sol: R`Squaring maps relative scale $10^{-8}$ to $10^{-16}$, below double-precision resolution relative to 1.` }],
      ['ck', { k: 'num', q: R`A randomized SVD targets rank $k = 10$ with oversampling $p = 5$ on a $10^6\times10^4$ matrix. How many columns does the sketch $Y = A\Omega$ have?`, a: 15,
        hint: R`$\Omega$ is $n\times(k + p)$.`,
        sol: R`$k + p = 15$. The expensive step is one pass of $A$ times a thin $10^4\times15$ matrix.`,
        miss: [[10, R`Add the oversampling: $k + p$.`], [10000, R`That is $n$. The sketch is thin.`]] }]
    ]}
  ],
  practice: [
    [1, R`Find the singular values of $\mathrm{diag}(3, -4)$ and give one SVD.`, R`Absolute values, sorted.`, R`$\sigma = 4, 3$. Order the inputs as $\mathbf v_1 = \mathbf e_2$, $\mathbf v_2 = \mathbf e_1$; then $A\mathbf e_2 = -4\mathbf e_2$, so $\mathbf u_1 = -\mathbf e_2$, and $\mathbf u_2 = \mathbf e_1$. $U = \begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$, $\Sigma = \mathrm{diag}(4, 3)$, $V = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$. Check: $U\Sigma V^{\mathsf T} = \begin{bmatrix} 3 & 0 \\ 0 & -4 \end{bmatrix}$ ✓.`],
    [2, R`Find the full SVD of $A = \begin{bmatrix} 2 & 2 \\ 1 & -1 \end{bmatrix}$ and verify both checks.`, R`$A^{\mathsf T}A = \begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}$.`, R`$\lambda = 8, 2$; $\mathbf v_1 = (1,1)/\sqrt2$, $\mathbf v_2 = (1,-1)/\sqrt2$; $\sigma = 2\sqrt2, \sqrt2$; $\mathbf u_1 = (1, 0)$, $\mathbf u_2 = (0, 1)$. So $A = I\,\mathrm{diag}(2\sqrt2, \sqrt2)\,V^{\mathsf T}$. Frobenius: $4 + 4 + 1 + 1 = 10 = 8 + 2$ ✓. $|\det A| = |{-2} - 2| = 4 = 2\sqrt2\cdot\sqrt2$ ✓.`],
    [2, R`Find the SVD of $A = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{bmatrix}$ using the smaller Gram matrix, then get $V$ from $\mathbf v_i = A^{\mathsf T}\mathbf u_i/\sigma_i$.`, R`$AA^{\mathsf T} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, R`$\lambda = 3, 1$; $\mathbf u_1 = (1,1)/\sqrt2$, $\mathbf u_2 = (1,-1)/\sqrt2$; $\sigma = \sqrt3, 1$. $\mathbf v_1 = A^{\mathsf T}\mathbf u_1/\sqrt3 = (1, 1, 2)/\sqrt6$; $\mathbf v_2 = A^{\mathsf T}\mathbf u_2/1 = (1, -1, 0)/\sqrt2$; complete with the kernel vector $\mathbf v_3 = (1, 1, -1)/\sqrt3$ (check $A\mathbf v_3 = \mathbf 0$ ✓).`],
    [2, R`$A = \mathbf a\mathbf b^{\mathsf T}$ with $\mathbf a = (1, 2, 2)$, $\mathbf b = (3, 4)$. Find its SVD without any eigenvalue computation.`, R`A rank-one matrix is already $\sigma\mathbf u\mathbf v^{\mathsf T}$ once you normalize.`, R`$\mathbf a\mathbf b^{\mathsf T} = \|\mathbf a\|\|\mathbf b\|\,\tfrac{\mathbf a}{\|\mathbf a\|}\tfrac{\mathbf b^{\mathsf T}}{\|\mathbf b\|}$, so $\sigma_1 = 3\cdot5 = 15$, $\mathbf u_1 = (1,2,2)/3$, $\mathbf v_1 = (3,4)/5$, and $\sigma_2 = 0$. Frobenius check: $\sum a_i^2b_j^2 = 9\cdot25 = 225 = 15^2$ ✓.`],
    [3, R`Write the full SVD of $A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \\ 0 & 0 \end{bmatrix}$ and list bases of its four subspaces.`, R`See lesson 9.`, R`$U = \begin{bmatrix} 1/\sqrt2 & 1/\sqrt2 & 0 \\ 1/\sqrt2 & -1/\sqrt2 & 0 \\ 0 & 0 & 1 \end{bmatrix}$, $\Sigma = \begin{bmatrix} 2 & 0 \\ 0 & 0 \\ 0 & 0 \end{bmatrix}$, $V = \tfrac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$. Col: $\mathbf u_1$; Null$(A^{\mathsf T})$: $\mathbf u_2, \mathbf u_3$; Row: $\mathbf v_1$; Null: $\mathbf v_2$.`],
    [3, R`Show that multiplying by orthogonal matrices does not change singular values: $\sigma_i(QAR) = \sigma_i(A)$ for orthogonal $Q$, $R$.`, R`Write an SVD of $QAR$.`, R`$QAR = (QU)\Sigma(R^{\mathsf T}V)^{\mathsf T}$, and $QU$, $R^{\mathsf T}V$ are orthogonal (products of orthogonal matrices). So this is an SVD of $QAR$ with the same $\Sigma$. Consequently $\|QAR\|_2 = \|A\|_2$ and $\|QAR\|_F = \|A\|_F$.`],
    [3, R`In a correct SVD you flip only $\mathbf u_1$. By how much does the product $U\Sigma V^{\mathsf T}$ differ from $A$ in Frobenius norm?`, R`The error is $-2\sigma_1\mathbf u_1\mathbf v_1^{\mathsf T}$.`, R`$\|2\sigma_1\mathbf u_1\mathbf v_1^{\mathsf T}\|_F = 2\sigma_1\|\mathbf u_1\|\|\mathbf v_1\| = 2\sigma_1$: the largest possible kind of mistake.`],
    [3, R`$A$ is $m\times n$. Show that $\sigma_1 = \max_{\|\mathbf x\| = 1}\|A\mathbf x\| = \max_{\|\mathbf x\| = \|\mathbf y\| = 1}\mathbf y^{\mathsf T}A\mathbf x$.`, R`Chapter 4 on $A^{\mathsf T}A$, and Cauchy–Schwarz.`, R`$\|A\mathbf x\|^2 = \mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x \le \lambda_{\max}(A^{\mathsf T}A) = \sigma_1^2$ on the unit sphere, with equality at $\mathbf v_1$. For the bilinear form: $\mathbf y^{\mathsf T}A\mathbf x \le \|\mathbf y\|\|A\mathbf x\| \le \sigma_1$ by Cauchy–Schwarz, with equality at $\mathbf x = \mathbf v_1$, $\mathbf y = \mathbf u_1$.`],
    [4, R`Prove existence of the SVD by the variational route: let $\sigma_1 = \max_{\|\mathbf x\| = 1}\|A\mathbf x\|$ and induct.`, R`Take maximizers $\mathbf v_1$, $\mathbf u_1 = A\mathbf v_1/\sigma_1$. Show $A$ maps $\mathbf v_1^\perp$ into $\mathbf u_1^\perp$.`, R`If $\sigma_1 = 0$, $A = 0$ and any $U, V$ work. Else pick a unit maximizer $\mathbf v_1$ and $\mathbf u_1 = A\mathbf v_1/\sigma_1$. Extend to orthogonal $[\mathbf u_1\ U_2]$, $[\mathbf v_1\ V_2]$. Then $[\mathbf u_1\ U_2]^{\mathsf T}A[\mathbf v_1\ V_2] = \begin{bmatrix} \sigma_1 & \mathbf w^{\mathsf T} \\ \mathbf 0 & B \end{bmatrix}$. Applying it to the unit vector $(\sigma_1, \mathbf w)/\sqrt{\sigma_1^2 + \|\mathbf w\|^2}$ gives length $\ge\sqrt{\sigma_1^2 + \|\mathbf w\|^2}$, which must be $\le\sigma_1$ (orthogonal changes keep the max stretch), so $\mathbf w = \mathbf 0$. Apply induction to the smaller matrix $B$, whose max stretch is $\le\sigma_1$, keeping the order.`],
    [4, R`Find the SVD of the symmetric matrix $A = \begin{bmatrix} 1 & 2 \\ 2 & -2 \end{bmatrix}$ and explain the general rule for symmetric matrices.`, R`Eigenvalues $2$ and $-3$.`, R`$\sigma_1 = 3$ with $\mathbf v_1 = (1, -2)/\sqrt5$, $\mathbf u_1 = -\mathbf v_1 = (-1, 2)/\sqrt5$; $\sigma_2 = 2$ with $\mathbf u_2 = \mathbf v_2 = (2, 1)/\sqrt5$. In general $A = \sum\lambda_i\mathbf q_i\mathbf q_i^{\mathsf T} = \sum|\lambda_i|(\mathrm{sign}\,\lambda_i\,\mathbf q_i)\mathbf q_i^{\mathsf T}$, sorted by $|\lambda_i|$.`],
    [4, R`Explain, with the Läuchli matrix and $\varepsilon = 10^{-8}$, how many correct digits $\sigma_2$ has when computed (a) via $A^{\mathsf T}A$ in double precision, (b) by a backward-stable SVD of $A$.`, R`Double precision resolves relative changes of about $10^{-16}$.`, R`(a) $A^{\mathsf T}A$ rounds to $\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$; its small eigenvalue is computed as roughly $\pm10^{-16}$ noise, so $\sigma_2$ has <b>no</b> correct digits (it may even come out as the root of a negative number). (b) A stable SVD has absolute error about $10^{-16}\sigma_1 \approx 1.4\times10^{-16}$ in $\sigma_2 = 10^{-8}$: relative error $\approx 10^{-8}$, so about 8 correct digits. Rule of thumb: forming $A^{\mathsf T}A$ loses $\log_{10}\kappa(A)$ extra digits.`]
  ]
});
}
