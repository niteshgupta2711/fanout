{
COURSE.push({
  id: 'c3', num: '3', title: 'Definiteness: is the energy always positive?', blurb: 'The five sign classes, and every way to test them: eigenvalues, the 2×2 shortcut, Sylvester\'s minors, Cholesky, Gram matrices. Then the second-derivative test, convexity and parameter problems.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Five sign classes', goal: 'Name the sign class of a form from its definition.', b: [
      ['p', R`The most important question about a quadratic form is: what signs can it take? There are five possible answers, and each has a name.`],
      ['an', R`Five shapes of ground. A <b>bowl</b> rises in every direction (positive definite). A <b>half-pipe</b> rises or stays flat (positive semidefinite). A <b>dome</b> falls in every direction (negative definite). An upside-down half-pipe falls or stays flat (negative semidefinite). A <b>saddle</b>, like a horse saddle or a Pringles crisp, rises one way and falls another (indefinite).`],
      ['rule', 'Sign classes (Fanout 7.1)', R`For every real $\mathbf x$ (and $\mathbf x \ne \mathbf 0$ for the strict ones): $$\text{PD}: q(\mathbf x) > 0,\quad \text{PSD}: q(\mathbf x) \ge 0,\quad \text{ND}: q(\mathbf x) \lt 0,\quad \text{NSD}: q(\mathbf x) \le 0.$$ <b>Indefinite</b>: $q$ takes both positive and negative values. Strict classes sit inside their semidefinite classes (PD is also PSD). The zero form is both PSD and NSD.`],
      ['viz', 'qform2d', 'Press each preset. Blue is positive, red is negative. PD is all blue, ND all red, indefinite has both, and PSD is blue with a white line where q = 0.', { s: [2, 1, 2], x: [1, 1] }],
      ['ex', 'Four quick classifications', R`In two variables:`, [
        R`$x^2 + y^2$: positive unless $x = y = 0$. <b>PD</b>.`,
        R`$x^2$: never negative, but $q(0, 1) = 0$ at a nonzero point. <b>PSD</b>, not PD.`,
        R`$x^2 - y^2$: $q(1,0) = 1$, $q(0,1) = -1$. <b>Indefinite</b>.`,
        R`$-(x + y)^2$: never positive, zero along $y = -x$. <b>NSD</b>, not ND.`]],
      ['trap', R`Calling $x^2$ positive definite "because squares are positive". In two variables the input $(0, 1)$ is nonzero and gives 0. Definite means strictly positive at <i>every</i> nonzero input.`],
      ['ck', { k: 'choice', q: R`Classify $q(x, y) = (x - 2y)^2$.`, o: [
        [R`PSD but not PD`, true, R`Never negative, and $q(2, 1) = 0$.`],
        [R`PD`, false, R`$q(2,1) = 0$ at a nonzero point.`],
        [R`Indefinite`, false, R`A square is never negative.`]],
        hint: R`Look for a nonzero input that gives 0.`,
        sol: R`It is a square, so $\ge 0$; it vanishes on the line $x = 2y$. PSD, not PD.` }],
      ['ck', { k: 'choice', q: R`Which classes does the zero form $q(\mathbf x) = 0$ belong to?`, o: [
        [R`Both PSD and NSD`, true, R`$0 \ge 0$ and $0 \le 0$ for every input.`],
        [R`PD`, false, R`PD needs $q > 0$ at nonzero inputs.`],
        [R`None: it is indefinite`, false, R`Indefinite needs both signs to occur. Zero never takes either.`]],
        hint: R`Check each inequality.`,
        sol: R`Both non-strict inequalities hold, neither strict one does.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Diagonal forms: read the signs', goal: 'Classify a form with no cross terms at a glance.', b: [
      ['p', R`When there are no cross terms, $q = d_1x_1^2 + \dots + d_nx_n^2$, every coordinate contributes on its own. Put $\mathbf x = \mathbf e_i$ and you get exactly $d_i$. So the signs of the $d_i$ decide everything.`],
      ['an', R`A row of independent springs. Each spring stores energy $d_ix_i^2$. If one spring has negative stiffness, pull only that one and the total energy goes negative.`],
      ['rule', 'Diagonal test', R`For $q = \sum d_ix_i^2$: PD $\iff$ all $d_i > 0$; PSD $\iff$ all $d_i \ge 0$; ND $\iff$ all $d_i \lt 0$; NSD $\iff$ all $d_i \le 0$; indefinite $\iff$ some $d_i > 0$ and some $d_j \lt 0$.`],
      ['ex', 'A zero coefficient', R`$q = 3x^2 + 0\cdot y^2 + 2z^2$.`, [
        R`Coefficients $3, 0, 2$: none negative, one zero.`,
        R`$q(0, 1, 0) = 0$ at a nonzero input.`,
        R`So PSD, not PD ✓.`]],
      ['trap', R`This shortcut only works with <b>no cross terms</b>. $x^2 + 4xy + y^2$ has positive diagonal and is indefinite: $q(1,-1) = -2$.`],
      ['ck', { k: 'num', q: R`What is the smallest integer $k$ that makes $q = 2x^2 + (k - 3)y^2$ positive definite?`, a: 4,
        hint: R`Both coefficients must be strictly positive.`,
        sol: R`$k - 3 > 0$, so $k > 3$; the smallest integer is $4$. At $k = 3$ the form $2x^2$ is only PSD.`,
        miss: [[3, R`At $k = 3$ the $y^2$ coefficient is 0, giving only PSD. Definite needs strictly positive.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The eigenvalue test', goal: 'Classify any symmetric form by the signs of its eigenvalues.', b: [
      ['p', R`Rotate to principal axes and every form becomes diagonal, with the eigenvalues as coefficients. Since a rotation is invertible, $\mathbf y$ runs over all of $\mathbb R^n$ exactly when $\mathbf x$ does. So the diagonal test applies to the eigenvalues.`],
      ['an', R`Turn the saddle until it is square to you. Now you can see plainly which directions go up and which go down, and how steeply: those slopes are the eigenvalues.`],
      ['rule', 'Eigenvalue test (Fanout 7.1)', R`For real symmetric $S$ with eigenvalues $\lambda_i$, since $q = \sum\lambda_iy_i^2$: $$\text{PD} \iff \text{all } \lambda_i > 0,\quad \text{PSD} \iff \text{all } \lambda_i \ge 0,$$ and likewise for ND, NSD; indefinite $\iff$ eigenvalues of both signs. Use the <b>symmetric</b> matrix.`],
      ['ex', 'Classify 2x² − 2xy + 2y²', R`$S = \begin{bmatrix} 2 & -1 \\ -1 & 2 \end{bmatrix}$.`, [
        R`Trace 4, determinant 3: $\lambda^2 - 4\lambda + 3 = 0$.`,
        R`$\lambda = 3$ and $1$, both positive.`,
        R`So PD ✓. In axes: $q = 3y_1^2 + y_2^2$.`]],
      ['trap', R`Testing a nonsymmetric $N$'s eigenvalues. $\begin{bmatrix} 1 & 4 \\ 0 & 1 \end{bmatrix}$ has eigenvalues $1, 1$, yet its form is indefinite (chapter 1). Symmetrize first.`],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} 3 & 2 \\ 2 & 0 \end{bmatrix}$. What is its smallest eigenvalue?`, a: -1,
        hint: R`Trace 3, determinant $-4$.`,
        sol: R`$\lambda^2 - 3\lambda - 4 = (\lambda - 4)(\lambda + 1)$, so $\lambda = 4, -1$. The form $3x^2 + 4xy$ is indefinite.`,
        miss: [[0, R`0 is a diagonal entry, not an eigenvalue.`], [1, R`The roots of $\lambda^2 - 3\lambda - 4$ are $4$ and $-1$.`]] }],
      ['ck', { k: 'choice', q: R`Classify $q = x^2 + 4xy + y^2$.`, o: [
        [R`Indefinite`, true, R`Eigenvalues 3 and $-1$.`],
        [R`PD`, false, R`Positive diagonal is not enough; $q(1, -1) = -2$.`],
        [R`PSD`, false, R`It takes negative values.`]],
        hint: R`$S = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$.`,
        sol: R`Eigenvalues $1 \pm 2 = 3, -1$: indefinite.` }]
    ]},
    { id: 'l4', lv: 2, title: 'The 2×2 shortcut', goal: 'Classify a 2×2 form from a and the determinant, without eigenvalues.', b: [
      ['p', R`For a 2×2 symmetric matrix you never need the eigenvalues. Their product is the determinant and their sum is the trace, and that is enough to know their signs.`],
      ['an', R`Two people's bank balances. If the product of the balances is positive, they are both in credit or both in debt. Then one look at either person tells you which.`],
      ['rule', '2×2 test', R`For $S = \begin{bmatrix} a & b \\ b & c \end{bmatrix}$ with $\det S = ac - b^2 = \lambda_1\lambda_2$: <ul><li>$\det S > 0$ and $a > 0$: PD.</li><li>$\det S > 0$ and $a \lt 0$: ND.</li><li>$\det S \lt 0$: indefinite.</li><li>$\det S = 0$: semidefinite (PSD if $a + c \ge 0$, NSD if $a + c \le 0$).</li></ul>Why: completing the square gives $q = a\left(x + \tfrac ba y\right)^2 + \tfrac{\det S}{a}y^2$.`],
      ['ex', 'Classify 4x² + 4xy + 3y²', R`$a = 4$, $b = 2$, $c = 3$.`, [
        R`$\det S = 12 - 4 = 8 > 0$.`,
        R`$a = 4 > 0$.`,
        R`So PD ✓. (Eigenvalues $(7 \pm \sqrt{17})/2 \approx 5.56, 1.44$.)`]],
      ['trap', R`Using the $xy$ coefficient as $b$. In $4x^2 + 4xy + 3y^2$, $b = 2$, not 4. With $b = 4$ you would get $\det = -4$ and wrongly call it indefinite.`],
      ['ck', { k: 'num', q: R`$q = x^2 + 2kxy + 4y^2$ is PD exactly for $|k| \lt$ some number. What number?`, a: 2,
        hint: R`$S = \begin{bmatrix} 1 & k \\ k & 4 \end{bmatrix}$. Need $\det S = 4 - k^2 > 0$.`,
        sol: R`$4 - k^2 > 0 \iff |k| \lt 2$. At $k = \pm2$ it is $(x \pm 2y)^2$, only PSD.`,
        miss: [[1, R`The off-diagonal entry is $k$ (half of $2k$), so $\det S = 4 - k^2$, not $4 - 4k^2$.`], [4, R`Solve $4 - k^2 > 0$: $|k| \lt 2$.`]] }],
      ['ck', { k: 'choice', q: R`Classify $S = \begin{bmatrix} -3 & 1 \\ 1 & -2 \end{bmatrix}$.`, o: [
        [R`Negative definite`, true, R`$\det = 6 - 1 = 5 > 0$ and $a = -3 \lt 0$.`],
        [R`Indefinite`, false, R`The determinant is positive, so the eigenvalues share a sign.`],
        [R`Positive definite`, false, R`$a \lt 0$, so the shared sign is negative.`]],
        hint: R`Determinant first, then the sign of $a$.`,
        sol: R`$\det S = 5 > 0$ (same signs) and $a \lt 0$ (both negative): ND.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Sylvester\'s criterion for positive definite', goal: 'Test positive definiteness with leading principal minors.', b: [
      ['p', R`For larger matrices, eigenvalues are hard to find by hand, but determinants are easy. The <b>leading principal minors</b> are the determinants of the top-left $1\times1$, $2\times2$, …, $n\times n$ blocks. A symmetric matrix is PD exactly when all of them are positive.`],
      ['an', R`Building a tower one floor at a time. Each new floor (the next top-left block) must keep the building standing (positive determinant). If every stage stands, the finished tower does.`],
      ['rule', 'Sylvester\'s criterion (Fanout 7.1)', R`$A$ real symmetric, $\Delta_k = \det A_{1:k,1:k}$: $$\text{PD} \iff \Delta_k > 0 \text{ for all } k = 1, \dots, n.$$ Link to completing squares: the pivots are $d_1 = \Delta_1$, $d_k = \Delta_k/\Delta_{k-1}$. All minors positive $\iff$ all pivots positive.`],
      ['ex', 'A 3×3 test', R`$S = \begin{bmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{bmatrix}$.`, [
        R`$\Delta_1 = 2$.`,
        R`$\Delta_2 = 4 - 1 = 3$.`,
        R`$\Delta_3 = 2(4 - 1) - (-1)(-2 - 0) + 0 = 6 - 2 = 4$.`,
        R`All positive: PD ✓. Pivots $2, 3/2, 4/3$.`]],
      ['trap', R`Checking only the full determinant. $\mathrm{diag}(-1, -1)$ has $\det = 1 > 0$ and is negative definite. Every leading minor must be positive.`],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} 1 & 2 & 0 \\ 2 & 5 & 1 \\ 0 & 1 & 3 \end{bmatrix}$. Compute $\Delta_3 = \det S$.`, a: 2,
        hint: R`Expand along the first row: $1(5\cdot3 - 1\cdot1) - 2(2\cdot3 - 1\cdot0) + 0$.`,
        sol: R`$1(14) - 2(6) = 2$. With $\Delta_1 = 1$, $\Delta_2 = 1$, all are positive: PD.`,
        miss: [[26, R`The middle cofactor gets a minus sign: $14 - 12$, not $14 + 12$.`], [14, R`You stopped after the first term. Include $-2\cdot\det\begin{bmatrix} 2 & 1 \\ 0 & 3 \end{bmatrix}$.`]] }],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} 2 & 1 & 1 \\ 1 & 2 & 1 \\ 1 & 1 & k \end{bmatrix}$ is PD exactly when $k$ is greater than what number?`, a: 2 / 3,
        hint: R`$\Delta_1 = 2$, $\Delta_2 = 3$. Compute $\Delta_3$ as a function of $k$.`,
        sol: R`$\Delta_3 = 2(2k - 1) - 1(k - 1) + 1(1 - 2) = 3k - 2$. PD $\iff 3k - 2 > 0 \iff k > 2/3$.`,
        miss: [[2, R`Check the cofactor signs: $\Delta_3 = 4k - 2 - k + 1 - 1 = 3k - 2$.`], [0.5, R`Recompute $\Delta_3$: it is $3k - 2$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Negative definite: alternate the signs', goal: 'Test negative definiteness with alternating minors.', b: [
      ['p', R`$S$ is ND exactly when $-S$ is PD. Flipping the sign of a $k\times k$ block multiplies its determinant by $(-1)^k$. So the minors of an ND matrix alternate: negative, positive, negative, …`],
      ['an', R`An upside-down bowl. Turn it over and it is a bowl. The minors of the flipped matrix just pick up a sign for each row in the block.`],
      ['rule', 'ND test (Fanout 7.1)', R`$$\text{ND} \iff (-1)^k\Delta_k > 0 \text{ for all } k,$$ i.e. $\Delta_1 \lt 0$, $\Delta_2 > 0$, $\Delta_3 \lt 0$, …`],
      ['ex', 'A 3×3 dome', R`$S = \begin{bmatrix} -2 & 1 & 0 \\ 1 & -2 & 1 \\ 0 & 1 & -2 \end{bmatrix}$ (the negative of the last example).`, [
        R`$\Delta_1 = -2 \lt 0$.`,
        R`$\Delta_2 = 4 - 1 = 3 > 0$.`,
        R`$\Delta_3 = (-1)^3\cdot 4 = -4 \lt 0$.`,
        R`Signs $-, +, -$: ND ✓.`]],
      ['trap', R`Requiring every minor to be negative. For 2×2, $\Delta_2 = \lambda_1\lambda_2$, which is <i>positive</i> when both eigenvalues are negative. A negative $\Delta_2$ means indefinite.`],
      ['ck', { k: 'choice', q: R`A symmetric 3×3 matrix has leading minors $\Delta_1, \Delta_2, \Delta_3$. Which pattern proves it is ND?`, o: [
        [R`$-1,\ 2,\ -3$`, true, R`Alternating, starting negative.`],
        [R`$-1,\ -2,\ -3$`, false, R`$\Delta_2 \lt 0$ means the top-left 2×2 block is indefinite, so $S$ is too.`],
        [R`$1,\ 2,\ 3$`, false, R`That pattern proves PD.`]],
        hint: R`ND needs $(-1)^k\Delta_k > 0$.`,
        sol: R`$(-1)^1(-1) = 1 > 0$, $(+1)(2) > 0$, $(-1)(-3) = 3 > 0$ ✓.` }],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} -1 & 1 \\ 1 & k \end{bmatrix}$ is ND exactly for $k \lt$ what number?`, a: -1,
        hint: R`Need $\Delta_1 = -1 \lt 0$ (true) and $\Delta_2 = -k - 1 > 0$.`,
        sol: R`$-k - 1 > 0 \iff k \lt -1$.`,
        miss: [[1, R`$\Delta_2 = (-1)k - 1 = -k - 1$; positive means $k \lt -1$.`], [0, R`$k$ negative is not enough: $\Delta_2 = -k - 1$ must be positive.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'The PSD trap: leading minors are not enough', goal: 'Test positive semidefiniteness correctly with all principal minors.', b: [
      ['p', R`You might guess "PSD $\iff$ all leading minors $\ge 0$". That is <b>false</b>. When a leading minor is 0, it hides what happens further down. For PSD you must check <b>every principal minor</b>: the determinant of the block on any set of rows with the same set of columns.`],
      ["an", R`A security guard who only checks the front door. If the front door is merely unlocked (a zero minor) rather than locked, someone could still be inside. You have to walk through every room.`],
      ['rule', 'PSD test (Fanout 7.1)', R`$$\text{PSD} \iff \text{all principal minors} \ge 0 \iff \text{all eigenvalues} \ge 0.$$ Nonnegative <i>leading</i> minors do not prove PSD. An $n\times n$ matrix has $2^n - 1$ principal minors; for 3×3 that is 7: three diagonal entries, three 2×2 blocks, and the determinant.`],
      ['ex', 'Leading minors that lie', R`$S = \begin{bmatrix} 0 & 0 & 0 \\ 0 & 1 & 2 \\ 0 & 2 & 1 \end{bmatrix}$.`, [
        R`Leading minors: $\Delta_1 = 0$, $\Delta_2 = 0$, $\Delta_3 = 0$. All $\ge 0$.`,
        R`But the principal minor on rows/columns $\{2, 3\}$ is $1 - 4 = -3 \lt 0$.`,
        R`So not PSD. Witness: $\mathbf x = (0, 1, -1)$ gives $q = 1 - 4 + 1 = -2$ ✓.`]],
      ['trap', R`The tiny version: $\begin{bmatrix} 0 & 0 \\ 0 & -1 \end{bmatrix}$ has $\Delta_1 = 0$ and $\Delta_2 = 0$, yet $q = -y^2$ is NSD, not PSD. The bottom-right entry is a principal minor too.`],
      ['ck', { k: 'choice', q: R`Is $S = \begin{bmatrix} 0 & 0 \\ 0 & -1 \end{bmatrix}$ positive semidefinite?`, o: [
        [R`No`, true, R`The principal minor $s_{22} = -1 \lt 0$, and $q(0, 1) = -1$.`],
        [R`Yes, since $\Delta_1 = 0 \ge 0$ and $\Delta_2 = 0 \ge 0$`, false, R`That is exactly the trap: leading minors are not enough for PSD.`]],
        hint: R`Evaluate $q(0, 1)$.`,
        sol: R`$q = -y^2$, so $q(0,1) = -1 \lt 0$: not PSD (it is NSD).` }],
      ['ck', { k: 'num', q: R`How many principal minors does a 4×4 matrix have?`, a: 15,
        hint: R`One for every nonempty subset of $\{1, 2, 3, 4\}$.`,
        sol: R`$2^4 - 1 = 15$: four 1×1, six 2×2, four 3×3, one 4×4.`,
        miss: [[4, R`4 is only the number of <i>leading</i> minors.`], [16, R`The empty subset does not count: $2^4 - 1$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Gram matrices are always PSD', goal: 'Show AᵀA is PSD and decide when it is PD.', b: [
      ['p', R`Take any real matrix $A$, square or not. The matrix $A^{\mathsf T}A$ is symmetric, and its quadratic form is a squared length. A squared length can never be negative. This one fact is the doorway to the SVD in chapter 5.`],
      ['an', R`The energy stored in a set of springs is a sum of squares of stretches. You can make it zero (leave everything at rest) but never negative.`],
      ['rule', 'Gram matrices (Fanout 7.2)', R`For real $m\times n$ $A$, $G = A^{\mathsf T}A$ is $n\times n$ symmetric and $$\mathbf x^{\mathsf T}G\mathbf x = (A\mathbf x)^{\mathsf T}(A\mathbf x) = \|A\mathbf x\|^2 \ge 0.$$ So $G$ is PSD. It is PD $\iff$ $A\mathbf x = \mathbf 0$ only for $\mathbf x = \mathbf 0$ $\iff$ the columns of $A$ are linearly independent. Conversely every PSD $S$ is a Gram matrix: $S = (\Lambda^{1/2}V^{\mathsf T})^{\mathsf T}(\Lambda^{1/2}V^{\mathsf T})$. Covariance and kernel matrices are Gram matrices, hence PSD.`],
      ['ex', 'Dependent columns give a zero direction', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 0 & 0 \end{bmatrix}$.`, [
        R`$A^{\mathsf T}A = \begin{bmatrix} 5 & 10 \\ 10 & 20 \end{bmatrix}$, $\det = 100 - 100 = 0$.`,
        R`Column 2 is twice column 1, so $A(2, -1) = \mathbf 0$.`,
        R`Then $q(2, -1) = \|A(2,-1)\|^2 = 0$: PSD, not PD ✓.`]],
      ['trap', R`Thinking independence of <b>rows</b> decides it. $A^{\mathsf T}A$ is PD exactly when the <b>columns</b> are independent. A wide matrix (more columns than rows) never has a PD $A^{\mathsf T}A$.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \\ 1 & 0 \end{bmatrix}$. Compute $\det(A^{\mathsf T}A)$.`, a: 3,
        hint: R`Entries of $A^{\mathsf T}A$ are dot products of columns.`,
        sol: R`Columns $(1,0,1)$ and $(1,1,0)$: $A^{\mathsf T}A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $\det = 3 > 0$. Columns independent, so PD.`,
        miss: [[4, R`The off-diagonal entry is the dot product of the two columns, $1$, so $\det = 4 - 1$.`]] }],
      ['ck', { k: 'choice', q: R`For a real $m\times n$ matrix $A$, when is $A^{\mathsf T}A$ positive definite?`, o: [
        [R`When the columns of $A$ are linearly independent`, true, R`Then $\|A\mathbf x\|^2 > 0$ for every $\mathbf x \ne \mathbf 0$.`],
        [R`When the rows of $A$ are linearly independent`, false, R`That makes $AA^{\mathsf T}$ PD instead.`],
        [R`Always`, false, R`Dependent columns give $A\mathbf x = \mathbf 0$ with $\mathbf x \ne \mathbf 0$.`]],
        hint: R`$q(\mathbf x) = \|A\mathbf x\|^2$ is zero exactly when $A\mathbf x = \mathbf 0$.`,
        sol: R`PD $\iff$ the null space of $A$ is $\{\mathbf 0\}$ $\iff$ independent columns.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Cholesky: a PD matrix as LLᵀ', goal: 'Factor a PD matrix as LLᵀ, and use the factorization as a test.', b: [
      ['p', R`Every PD matrix factors as $S = LL^{\mathsf T}$ with $L$ lower triangular with positive diagonal. This is the <b>Cholesky factorization</b>. The algorithm needs square roots of positive numbers; it breaks down exactly when $S$ is not PD. So running it is the cheapest practical PD test.`],
      ['an', R`Taking the square root of a matrix, the triangular way. Just as a positive number has a positive square root, a PD matrix has a triangular "square root" $L$.`],
      ['rule', 'Cholesky (2×2 and in general)', R`For $S = \begin{bmatrix} a & b \\ b & c \end{bmatrix}$: $$\ell_{11} = \sqrt a,\quad \ell_{21} = b/\ell_{11},\quad \ell_{22} = \sqrt{c - \ell_{21}^2}.$$ In general each diagonal entry is $\ell_{kk} = \sqrt{s_{kk} - \sum_{j\lt k}\ell_{kj}^2}$; the number under the root is the pivot $d_k$. It costs about $n^3/3$ operations, half of an LU factorization. <b>Use in ML:</b> to sample $\mathbf x \sim \mathcal N(\boldsymbol\mu, \Sigma)$, draw standard normal $\mathbf z$ and set $\mathbf x = \boldsymbol\mu + L\mathbf z$; then $\mathrm{Cov}(\mathbf x) = LL^{\mathsf T} = \Sigma$.`],
      ['ex', 'Factor [[4, 2], [2, 5]]', R`$a = 4$, $b = 2$, $c = 5$.`, [
        R`$\ell_{11} = \sqrt4 = 2$.`,
        R`$\ell_{21} = 2/2 = 1$.`,
        R`$\ell_{22} = \sqrt{5 - 1} = 2$. So $L = \begin{bmatrix} 2 & 0 \\ 1 & 2 \end{bmatrix}$.`,
        R`Check: $LL^{\mathsf T} = \begin{bmatrix} 4 & 2 \\ 2 & 1 + 4 \end{bmatrix}$ ✓.`]],
      ['trap', R`Forgetting to subtract $\ell_{21}^2$ inside the second root. $\sqrt c$ alone ignores the coupling between the variables.`],
      ['ck', { k: 'num', q: R`Cholesky of $S = \begin{bmatrix} 9 & 3 \\ 3 & 5 \end{bmatrix}$: find $\ell_{22}$.`, a: 2,
        hint: R`$\ell_{11} = 3$, $\ell_{21} = 1$.`,
        sol: R`$\ell_{22} = \sqrt{5 - 1^2} = 2$. $L = \begin{bmatrix} 3 & 0 \\ 1 & 2 \end{bmatrix}$.`,
        miss: [[Math.sqrt(5), R`Subtract $\ell_{21}^2 = 1$ first: $\sqrt{5 - 1}$.`], [4, R`Take the square root: $\sqrt4 = 2$.`]] }],
      ['ck', { k: 'vec', q: R`With $L = \begin{bmatrix} 2 & 0 \\ 1 & 2 \end{bmatrix}$ and standard normal draw $\mathbf z = (1, -1)$, compute the correlated sample $\mathbf x = L\mathbf z$ (mean $\mathbf 0$).`, a: [2, -1],
        hint: R`Multiply row by row.`,
        sol: R`$(2\cdot1 + 0,\ 1\cdot1 + 2\cdot(-1)) = (2, -1)$.`,
        miss: [[[1, -2], R`That is $L^{\mathsf T}\mathbf z$. Use $L$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'The second-derivative test in many variables', goal: 'Classify a critical point by the definiteness of the Hessian.', b: [
      ['p', R`Near a point where the gradient is zero, a smooth function looks like its quadratic Taylor term: $f(\mathbf x + \mathbf h) \approx f(\mathbf x) + \tfrac12\mathbf h^{\mathsf T}H\mathbf h$. So the sign class of the Hessian $H$ tells you what kind of point it is.`],
      ['an', R`Standing on flat ground in the hills, blindfolded. Feel the curvature in every direction. Up all round: you are at the bottom of a bowl. Down all round: on a summit. Up some ways and down others: on a mountain pass.`],
      ['rule', 'Second-derivative test', R`At a critical point ($\nabla f = \mathbf 0$): $H$ PD $\Rightarrow$ strict local minimum; $H$ ND $\Rightarrow$ strict local maximum; $H$ indefinite $\Rightarrow$ <b>saddle point</b>; $H$ only semidefinite $\Rightarrow$ inconclusive (higher-order terms decide).`],
      ['ex', 'f = x³ − 3x + y²', R`Gradient $(3x^2 - 3,\ 2y)$.`, [
        R`Critical points: $x = \pm1$, $y = 0$.`,
        R`Hessian $\begin{bmatrix} 6x & 0 \\ 0 & 2 \end{bmatrix}$.`,
        R`At $(1, 0)$: $\mathrm{diag}(6, 2)$, PD: local minimum.`,
        R`At $(-1, 0)$: $\mathrm{diag}(-6, 2)$, indefinite: saddle ✓.`]],
      ['trap', R`Calling a semidefinite Hessian a minimum. $x^4 + y^2$ and $-x^4 + y^2$ both have Hessian $\mathrm{diag}(0, 2)$ at the origin; the first has a minimum there, the second a saddle.`],
      ['ck', { k: 'choice', q: R`What kind of critical point does $f = x^2 + 4xy + y^2$ have at the origin?`, o: [
        [R`A saddle point`, true, R`$H = \begin{bmatrix} 2 & 4 \\ 4 & 2 \end{bmatrix}$, $\det = -12 \lt 0$: indefinite.`],
        [R`A local minimum`, false, R`Positive diagonal is not enough; $\det H \lt 0$.`],
        [R`Cannot tell`, false, R`$H$ is indefinite (not merely semidefinite), so the test does decide.`]],
        hint: R`Hessian of $\mathbf x^{\mathsf T}S\mathbf x$ is $2S$.`,
        sol: R`$H = 2S$ with $S = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$, eigenvalues of $H$: $6, -2$. Saddle.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Convexity and the PSD cone', goal: 'Link definiteness to convex optimization, minimizers and the Loewner order.', b: [
      ['p', R`The quadratic $f(\mathbf x) = \tfrac12\mathbf x^{\mathsf T}S\mathbf x - \mathbf b^{\mathsf T}\mathbf x$ is the model problem of all optimization. Its shape is fixed by the definiteness of $S$: bowl, trough, or saddle that falls forever.`],
      ['an', R`A marble on a surface. On a bowl it rolls to one bottom. In a trough it can rest anywhere along the floor, or roll off forever if the floor tilts. On a saddle it always escapes downhill.`],
      ['rule', 'Quadratic optimization', R`<ul><li>$S$ PD: $f$ is strictly convex, unique minimizer $\mathbf x^* = S^{-1}\mathbf b$, minimum value $-\tfrac12\mathbf b^{\mathsf T}S^{-1}\mathbf b$.</li><li>$S$ PSD and singular: convex; a minimizer exists iff $\mathbf b \in \mathrm{Col}(S)$, and then a whole line or plane of them.</li><li>$S$ has a negative eigenvalue: $f$ is unbounded below, no minimizer.</li></ul><b>PSD cone:</b> sums and nonnegative multiples of PSD matrices are PSD, so they form a convex cone. Write $A \succeq B$ (the <b>Loewner order</b>) when $A - B$ is PSD. Semidefinite programming optimizes over this cone.`],
      ['ex', 'Minimize ½xᵀSx − bᵀx', R`$S = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ (PD), $\mathbf b = (1, 1)$.`, [
        R`Solve $S\mathbf x = \mathbf b$: by symmetry $x_1 = x_2 = t$ with $3t = 1$, so $\mathbf x^* = (1/3, 1/3)$.`,
        R`Minimum value $-\tfrac12\mathbf b^{\mathsf T}\mathbf x^* = -\tfrac12\cdot\tfrac23 = -\tfrac13$.`,
        R`Check: $\tfrac12\mathbf x^{*\mathsf T}S\mathbf x^* - \mathbf b^{\mathsf T}\mathbf x^* = \tfrac12\cdot\tfrac23 - \tfrac23 = -\tfrac13$ ✓.`]],
      ['trap', R`Assuming the product of two PSD matrices is PSD. $AB$ need not even be symmetric. Sums keep PSD; products generally do not.`],
      ['ck', { k: 'num', q: R`Minimum value of $f(\mathbf x) = \tfrac12\mathbf x^{\mathsf T}S\mathbf x - \mathbf b^{\mathsf T}\mathbf x$ with $S = \mathrm{diag}(2, 4)$, $\mathbf b = (2, 4)$?`, a: -3,
        hint: R`$\mathbf x^* = S^{-1}\mathbf b = (1, 1)$; value $-\tfrac12\mathbf b^{\mathsf T}\mathbf x^*$.`,
        sol: R`$-\tfrac12(2 + 4) = -3$. Check: $\tfrac12(2 + 4) - 6 = -3$ ✓.`,
        miss: [[3, R`The minimum is below zero: $f(\mathbf 0) = 0$ and the bowl dips under it.`], [-6, R`Include the $\tfrac12$: $\tfrac12\mathbf x^{*\mathsf T}S\mathbf x^* = 3$, and $3 - 6 = -3$.`]] }],
      ['ck', { k: 'choice', q: R`$S = \mathrm{diag}(1, -1)$ and $\mathbf b = \mathbf 0$. What can you say about $\min f$ for $f = \tfrac12\mathbf x^{\mathsf T}S\mathbf x - \mathbf b^{\mathsf T}\mathbf x$?`, o: [
        [R`No minimum: $f \to -\infty$ along $(0, t)$`, true, R`$f(0, t) = -t^2/2$.`],
        [R`The minimum is 0 at the origin`, false, R`The origin is a saddle: $f(0, 1) = -\tfrac12 \lt 0$.`],
        [R`A line of minimizers`, false, R`That needs PSD with a zero eigenvalue.`]],
        hint: R`Look along the negative eigen-direction.`,
        sol: R`An indefinite $S$ makes $f$ unbounded below.` }]
    ]},
    { id: 'l12', lv: 4, title: 'Find all k: definiteness with a parameter', goal: 'Solve "for which values is it PD / PSD / indefinite" problems completely, including the boundary.', b: [
      ['p', R`Exam favourites ask for every value of a parameter that makes a matrix definite. The method: leading minors give the open PD region; at its boundary a minor hits 0, and you check PSD there with all principal minors or eigenvalues; outside, find a negative direction.`],
      ['an', R`Tuning a guitar string. Over a range of tensions it rings (PD). At the edge it goes slack along one direction (PSD, a zero eigenvalue). Past it, it buckles (indefinite).`],
      ['rule', 'Schur complement test', R`For a symmetric block matrix $M = \begin{bmatrix} A & B \\ B^{\mathsf T} & C \end{bmatrix}$ with $A$ PD: $$M \text{ PD} \iff C - B^{\mathsf T}A^{-1}B \text{ PD}.$$ The matrix $C - B^{\mathsf T}A^{-1}B$ is the <b>Schur complement</b>. It is a block version of completing the square, and in statistics it is the covariance of $\mathbf x_2$ given $\mathbf x_1$ for a Gaussian.`],
      ['ex', 'A one-parameter family', R`$S(k) = \begin{bmatrix} 1 & k & 0 \\ k & 1 & k \\ 0 & k & 1 \end{bmatrix}$.`, [
        R`$\Delta_1 = 1$, $\Delta_2 = 1 - k^2$, $\Delta_3 = 1(1 - k^2) - k(k - 0) = 1 - 2k^2$.`,
        R`PD $\iff 1 - k^2 > 0$ and $1 - 2k^2 > 0 \iff |k| \lt 1/\sqrt2$.`,
        R`At $|k| = 1/\sqrt2$: the eigenvalues $1,\ 1 \pm \sqrt2\,k$ are $0, 1, 2$: PSD, singular.`,
        R`For $|k| > 1/\sqrt2$: $1 - \sqrt2|k| \lt 0$, so indefinite ✓.`]],
      ['trap', R`Reporting the PD region and forgetting the boundary. "Find all $k$ for which $S$ is PSD" includes the values where the determinant is exactly zero, and those need the full PSD check.`],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} 2 & k \\ k & 8 \end{bmatrix}$ is PSD exactly for $|k| \le$ what number?`, a: 4,
        hint: R`Diagonal entries are positive; need $\det = 16 - k^2 \ge 0$.`,
        sol: R`$16 - k^2 \ge 0 \iff |k| \le 4$. PD for $|k| \lt 4$; at $k = \pm4$ PSD and singular.`,
        miss: [[16, R`Solve $k^2 \le 16$: $|k| \le 4$.`], [Math.sqrt(10), R`The determinant is $2\cdot8 - k^2$, a product, not a sum.`]] }],
      ['ck', { k: 'num', q: R`$S = \begin{bmatrix} 1 & 1 & 1 \\ 1 & 2 & 2 \\ 1 & 2 & k \end{bmatrix}$ is PD exactly when $k >$ what number?`, a: 2,
        hint: R`$\Delta_1 = 1$, $\Delta_2 = 1$. Compute $\Delta_3$, or use the Schur complement of the top-left block.`,
        sol: R`$\Delta_3 = 1(2k - 4) - 1(k - 2) + 1(2 - 2) = k - 2$. PD $\iff k > 2$. Schur route: $A = \begin{bmatrix} 1 & 1 \\ 1 & 2 \end{bmatrix}$, $B = (1, 2)$, $B^{\mathsf T}A^{-1}B = 2$, so the complement is $k - 2$ ✓.`,
        miss: [[4, R`$\Delta_3 = k - 2$: expand carefully with alternating cofactor signs.`], [1, R`Recompute $\Delta_3$; it equals $k - 2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Classify (a) $3x^2 + 2y^2 + z^2$, (b) $x^2 - 2xy + y^2$, (c) $xy$.`, R`Look for zero or negative values at nonzero inputs.`, R`(a) PD: positive diagonal, no cross terms. (b) $(x - y)^2$: PSD, zero along $x = y$. (c) $q(1,1) = 1$, $q(1,-1) = -1$: indefinite.`],
    [2, R`Classify $S = \begin{bmatrix} 2 & -1 & 0 \\ -1 & 2 & 0 \\ 0 & 0 & -1 \end{bmatrix}$ using minors and using eigenvalues.`, R`Block diagonal: a 2×2 block and a 1×1 block.`, R`$\Delta_1 = 2$, $\Delta_2 = 3$, $\Delta_3 = 3\cdot(-1) = -3$: not PD, not ND. Eigenvalues: $3, 1$ from the block, and $-1$. Indefinite.`],
    [2, R`For which $a$ is $\begin{bmatrix} a & 2 \\ 2 & a \end{bmatrix}$ PD, ND, PSD, indefinite?`, R`Eigenvalues are $a \pm 2$.`, R`PD: $a > 2$. ND: $a \lt -2$. PSD (not PD): $a = 2$. NSD (not ND): $a = -2$. Indefinite: $-2 \lt a \lt 2$.`],
    [2, R`Use Sylvester's criterion on $\begin{bmatrix} 3 & 1 & 1 \\ 1 & 3 & 1 \\ 1 & 1 & 3 \end{bmatrix}$ and check against its eigenvalues.`, R`Eigenvalues of $2I + J$ where $J$ is all ones.`, R`$\Delta_1 = 3$, $\Delta_2 = 8$, $\Delta_3 = 3(9 - 1) - 1(3 - 1) + 1(1 - 3) = 20$. PD. Eigenvalues $2 + 3 = 5$ and $2, 2$; product $20 = \Delta_3$ ✓.`],
    [3, R`Show $S = \begin{bmatrix} 0 & 0 & 0 \\ 0 & 1 & 2 \\ 0 & 2 & 1 \end{bmatrix}$ is not PSD, though all leading minors are 0. Find its inertia.`, R`Look at the lower-right 2×2 block.`, R`Principal minor $\{2,3\}$: $1 - 4 = -3 \lt 0$, so not PSD; $\mathbf x = (0,1,-1)$ gives $-2$. Eigenvalues: 0 and those of $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$, $3$ and $-1$. Inertia $(1, 1, 1)$.`],
    [3, R`Find the Cholesky factor of $S = \begin{bmatrix} 4 & 2 & 2 \\ 2 & 5 & 3 \\ 2 & 3 & 6 \end{bmatrix}$.`, R`Column by column: $\ell_{11}$, then $\ell_{21}, \ell_{31}$, then $\ell_{22}$, $\ell_{32}$, then $\ell_{33}$.`, R`$\ell_{11} = 2$; $\ell_{21} = 1$, $\ell_{31} = 1$; $\ell_{22} = \sqrt{5 - 1} = 2$; $\ell_{32} = (3 - 1\cdot1)/2 = 1$; $\ell_{33} = \sqrt{6 - 1 - 1} = 2$. $L = \begin{bmatrix} 2 & 0 & 0 \\ 1 & 2 & 0 \\ 1 & 1 & 2 \end{bmatrix}$. Check row 2 · row 3 of $L$: $1 + 2 = 3$ ✓; row 3 · row 3: $1 + 1 + 4 = 6$ ✓. So $S$ is PD.`],
    [3, R`Find and classify the critical points of $f = x^3 + y^3 - 3xy$.`, R`$\nabla f = (3x^2 - 3y,\ 3y^2 - 3x)$.`, R`$y = x^2$ and $x = y^2$ give $x = x^4$, so $(0,0)$ and $(1,1)$. $H = \begin{bmatrix} 6x & -3 \\ -3 & 6y \end{bmatrix}$. At $(0,0)$: $\det = -9$, saddle. At $(1,1)$: $\det = 27 > 0$, $6 > 0$, local minimum with $f = -1$.`],
    [3, R`Prove: $A^{\mathsf T}A$ is PD if and only if the columns of $A$ are linearly independent.`, R`$\mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x = \|A\mathbf x\|^2$.`, R`$q(\mathbf x) = \|A\mathbf x\|^2 \ge 0$, with equality iff $A\mathbf x = \mathbf 0$. PD means equality only at $\mathbf x = \mathbf 0$, i.e. $\mathrm{Null}(A) = \{\mathbf 0\}$, i.e. the only combination $\sum x_j\mathbf a_j = \mathbf 0$ of the columns is trivial: independence.`],
    [4, R`For $S(k) = \begin{bmatrix} 1 & k & 0 \\ k & 1 & k \\ 0 & k & 1 \end{bmatrix}$, find all $k$ for which $S$ is PD, PSD but not PD, and indefinite. Verify with eigenvectors.`, R`Try eigenvectors $(1, 0, -1)$ and $(1, \pm\sqrt2, 1)$.`, R`$S(1,0,-1) = (1, 0, -1)$: eigenvalue 1. $S(1, \sqrt2, 1) = (1 + \sqrt2k,\ \sqrt2 + 2k,\ 1 + \sqrt2k) = (1 + \sqrt2k)(1, \sqrt2, 1)$: eigenvalue $1 + \sqrt2k$; similarly $1 - \sqrt2k$. PD: $|k| \lt 1/\sqrt2$. PSD, not PD: $|k| = 1/\sqrt2$. Indefinite: $|k| > 1/\sqrt2$. Matches $\Delta_3 = 1 - 2k^2 = 1\cdot(1 + \sqrt2k)(1 - \sqrt2k)$ ✓.`],
    [4, R`Prove Sylvester's criterion: a real symmetric $S$ is PD iff all leading principal minors are positive.`, R`($\Rightarrow$) Restrict $q$ to the first $k$ coordinates. ($\Leftarrow$) Use pivots $d_k = \Delta_k/\Delta_{k-1}$.`, R`($\Rightarrow$) If $S$ is PD, so is each leading block $S_k$ (take $\mathbf x$ with zeros after position $k$). A PD matrix has positive eigenvalues, so $\Delta_k = \det S_k > 0$. ($\Leftarrow$) If all $\Delta_k > 0$, Gaussian elimination without row swaps never meets a zero pivot, and $S = LDL^{\mathsf T}$ with $d_k = \Delta_k/\Delta_{k-1} > 0$ (since elimination keeps leading minors). Then $q(\mathbf x) = \sum d_k(L^{\mathsf T}\mathbf x)_k^2 > 0$ for $\mathbf x \ne \mathbf 0$, because $L^{\mathsf T}$ is invertible.`],
    [4, R`For a Gaussian with covariance $\Sigma = \begin{bmatrix} \sigma_{11} & \sigma_{12} \\ \sigma_{12} & \sigma_{22} \end{bmatrix}$, the conditional variance of $X_2$ given $X_1$ is the Schur complement $\sigma_{22} - \sigma_{12}^2/\sigma_{11}$. Compute it for $\Sigma = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, and explain why $\Sigma$ PD implies it is positive.`, R`Schur complement test with $A = \sigma_{11}$.`, R`$2 - 1/2 = 3/2$. Knowing $X_1$ shrinks the variance of $X_2$ from 2 to 1.5. Since $\Sigma$ is PD with $\sigma_{11} > 0$, the Schur complement test says $\sigma_{22} - \sigma_{12}^2/\sigma_{11} > 0$; it equals $\det\Sigma/\sigma_{11} = 3/2$.`],
    [4, R`A sample covariance $\hat\Sigma = \tfrac{1}{n-1}X_c^{\mathsf T}X_c$ is built from $n$ centered data rows in $\mathbb R^d$. Show it is PSD, show its rank is at most $n - 1$, and explain what ridge regularization $\hat\Sigma + \lambda I$ ($\lambda > 0$) fixes, in Loewner-order language.`, R`Gram matrix; centered rows sum to zero.`, R`$\mathbf w^{\mathsf T}\hat\Sigma\mathbf w = \tfrac{1}{n-1}\|X_c\mathbf w\|^2 \ge 0$: PSD. The $n$ centered rows sum to $\mathbf 0$, so they span at most $n - 1$ dimensions, and $\mathrm{rank}\,\hat\Sigma = \mathrm{rank}\,X_c \le n - 1$. If $n - 1 \lt d$ it is singular: no inverse, no Mahalanobis distance, no Gaussian density. $\hat\Sigma + \lambda I \succeq \lambda I \succ 0$: every eigenvalue moves up by $\lambda$, so it is PD and invertible, with condition number $(\lambda_{\max} + \lambda)/\lambda$.`]
  ]
});
}
