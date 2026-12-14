{
COURSE.push({
  id: 'c2', num: '2', title: 'Changing coordinates and principal axes', blurb: 'How a form changes when you change variables (congruence), how rotating to eigen-axes removes every cross term, and Sylvester\'s law: the sign counts that never change.',
  lessons: [
    { id: 'l1', lv: 2, title: 'Substituting x = Py: congruence', goal: 'Compute the matrix of a form in new variables with PᵀAP.', b: [
      ['p', R`Often a form looks messy in the variables you were given and simple in others. If the old variables are written in terms of new ones as $\mathbf x = P\mathbf y$, just substitute. The new matrix comes out as $P^{\mathsf T}AP$.`],
      ['an', R`The same hill drawn on two different map grids. The height of each spot on the ground does not change. Only the formula that turns grid coordinates into height changes.`],
      ['rule', 'Forward change (Fanout 7.1)', R`$A$ real symmetric, $P$ invertible, $\mathbf x = P\mathbf y$: $$q(\mathbf x) = (P\mathbf y)^{\mathsf T}A(P\mathbf y) = \mathbf y^{\mathsf T}(P^{\mathsf T}AP)\mathbf y,\qquad A_y = P^{\mathsf T}AP.$$ $A_y$ is symmetric again. Two matrices linked this way are called <b>congruent</b>. "Invertible" guarantees each $\mathbf x$ matches exactly one $\mathbf y$, so no information is lost.`],
      ['ex', 'A saddle in disguise', R`$q = x_1^2 - x_2^2$, i.e. $A = \mathrm{diag}(1, -1)$. Substitute $x_1 = y_1 + y_2$, $x_2 = y_1 - y_2$, so $P = \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$.`, [
        R`Direct substitution: $(y_1 + y_2)^2 - (y_1 - y_2)^2 = 4y_1y_2$.`,
        R`Matrix route: $AP = \begin{bmatrix} 1 & 1 \\ -1 & 1 \end{bmatrix}$.`,
        R`$P^{\mathsf T}(AP) = \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ -1 & 1 \end{bmatrix} = \begin{bmatrix} 0 & 2 \\ 2 & 0 \end{bmatrix}$.`,
        R`That matrix is the form $2y_1y_2 + 2y_2y_1 = 4y_1y_2$ ✓.`]],
      ['trap', R`Using $P^{-1}AP$. That is the rule for a matrix acting as a <i>linear map</i>. A matrix acting as a <i>form</i> changes by $P^{\mathsf T}AP$: both slots receive $P$.`],
      ['ck', { k: 'vec', q: R`$A = \mathrm{diag}(2, 3)$ and $\mathbf x = P\mathbf y$ with $P = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$. Give the entries of $A_y = P^{\mathsf T}AP$.`, a: [2, 2, 5], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 2'],
        hint: R`Substitute $x_1 = y_1 + y_2$, $x_2 = y_2$ into $2x_1^2 + 3x_2^2$.`,
        sol: R`$2(y_1 + y_2)^2 + 3y_2^2 = 2y_1^2 + 4y_1y_2 + 5y_2^2$, so $A_y = \begin{bmatrix} 2 & 2 \\ 2 & 5 \end{bmatrix}$.`,
        miss: [[[2, 4, 5], R`4 is the whole $y_1y_2$ coefficient. The matrix entry is half of it.`], [[2, 2, 3], R`$x_1$ also contains $y_2$, so $2(y_1 + y_2)^2$ adds $2y_2^2$ to the corner: $3 + 2 = 5$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The reverse direction: y = Px', goal: 'Use P⁻ᵀAP⁻¹ when the new variables are given in terms of the old.', b: [
      ['p', R`Sometimes the change is given the other way round: the new variables in terms of the old, $\mathbf y = P\mathbf x$. Then $\mathbf x = P^{-1}\mathbf y$, and the forward rule with $P^{-1}$ in place of $P$ gives the answer.`],
      ['an', R`Currency conversion. "One dollar is 80 rupees" and "one rupee is 1/80 dollar" describe the same rate. Use the wrong one and every price is off by a factor of 80 squared, because a form is quadratic.`],
      ['rule', 'Reverse change (Fanout 7.1)', R`$$\mathbf y = P\mathbf x:\qquad A_y = P^{-\mathsf T}AP^{-1},$$ where $P^{-\mathsf T}$ means $(P^{-1})^{\mathsf T}$. First ask: which variables are written in terms of which? If old $= P\cdot$new, use $P^{\mathsf T}AP$. If new $= P\cdot$old, use $P^{-\mathsf T}AP^{-1}$.`],
      ['ex', 'Stretching a coordinate', R`$q = x_1^2 + x_2^2$, and new variables $y_1 = 2x_1$, $y_2 = x_2$, so $P = \mathrm{diag}(2, 1)$.`, [
        R`Invert: $x_1 = y_1/2$, $x_2 = y_2$.`,
        R`Substitute: $q = y_1^2/4 + y_2^2$.`,
        R`Matrix route: $P^{-1} = \mathrm{diag}(1/2, 1)$, $P^{-\mathsf T}IP^{-1} = \mathrm{diag}(1/4, 1)$ ✓.`]],
      ['trap', R`Applying $P^{\mathsf T}AP$ when you were given $\mathbf y = P\mathbf x$. Here it would give $\mathrm{diag}(4, 1)$, which is wrong by a factor of $2^2 = 4$ in the first entry, and then in the opposite direction.`],
      ['ck', { k: 'num', q: R`$q = 4x_1^2 + 9x_2^2$ and new variables $y_1 = 2x_1$, $y_2 = 3x_2$. What is the coefficient of $y_1^2$?`, a: 1,
        hint: R`$x_1 = y_1/2$.`,
        sol: R`$4(y_1/2)^2 = y_1^2$. In fact $q = y_1^2 + y_2^2$: these variables turn the form into plain squared length.`,
        miss: [[16, R`You used $P^{\mathsf T}AP$. The change was given as $\mathbf y = P\mathbf x$, so invert first.`], [2, R`$(y_1/2)^2 = y_1^2/4$, and $4\cdot\tfrac14 = 1$.`]] }],
      ['ck', { k: 'choice', q: R`You are told $\mathbf y = P\mathbf x$ with $P$ invertible. Which matrix represents $q$ in the $\mathbf y$ variables?`, o: [
        [R`$P^{-\mathsf T}AP^{-1}$`, true, R`Since $\mathbf x = P^{-1}\mathbf y$.`],
        [R`$P^{\mathsf T}AP$`, false, R`That is for $\mathbf x = P\mathbf y$.`],
        [R`$P^{-1}AP$`, false, R`That is similarity, the rule for linear maps.`]],
        hint: R`Write $\mathbf x$ in terms of $\mathbf y$, then substitute.`,
        sol: R`$\mathbf x = P^{-1}\mathbf y$, so $q = \mathbf y^{\mathsf T}(P^{-1})^{\mathsf T}AP^{-1}\mathbf y$.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Congruence is not similarity', goal: 'Tell which properties survive PᵀAP and which survive P⁻¹AP.', b: [
      ['p', R`A square matrix can play two roles. As a <b>linear map</b> it changes by <b>similarity</b>, $P^{-1}AP$, which keeps the eigenvalues. As a <b>quadratic form</b> it changes by <b>congruence</b>, $P^{\mathsf T}AP$, which generally changes the eigenvalues but keeps symmetry and the count of positive, negative and zero eigenvalues.`],
      ['an', R`A machine and a measuring tape. If you relabel the dials, the machine still does the same job (similar). If you recalibrate the tape, every reading changes size, but a positive reading stays positive (congruent).`],
      ['rule', 'Two transformation laws', R`<table class="t"><tr><th></th><th>similarity $P^{-1}AP$</th><th>congruence $P^{\mathsf T}AP$</th></tr><tr><td>eigenvalues</td><td>kept</td><td>changed in size</td></tr><tr><td>signs of eigenvalues (for symmetric $A$)</td><td>kept</td><td>kept (counts)</td></tr><tr><td>symmetry</td><td>not in general</td><td>kept</td></tr></table>When $P$ is <b>orthogonal</b> ($P^{\mathsf T}P = I$, so $P^{\mathsf T} = P^{-1}$) the two laws coincide.`],
      ['ex', 'Same P, different answers', R`$A = I$ (2×2) and $P = \mathrm{diag}(2, 1)$.`, [
        R`Similarity: $P^{-1}IP = I$. Eigenvalues stay $1, 1$.`,
        R`Congruence: $P^{\mathsf T}IP = \mathrm{diag}(4, 1)$. Eigenvalues become $4, 1$.`,
        R`Both still positive: the form is positive in both coordinate systems ✓.`]],
      ['trap', R`Expecting the eigenvalues of a quadratic form to stay the same after any change of variables. Only orthogonal changes (rotations and reflections) keep them.`],
      ['ck', { k: 'num', q: R`$A = \mathrm{diag}(3, -2)$ and $P = \mathrm{diag}(2, 5)$. The congruent matrix $P^{\mathsf T}AP$ is diagonal. What is its second diagonal entry?`, a: -50,
        hint: R`Diagonal entries are multiplied by $p_i^2$.`,
        sol: R`$P^{\mathsf T}AP = \mathrm{diag}(2^2\cdot 3,\ 5^2\cdot(-2)) = \mathrm{diag}(12, -50)$. Sizes changed; signs did not.`,
        miss: [[-2, R`That is similarity. Congruence multiplies by $5^2$.`], [-10, R`Both slots get a factor 5: $5\cdot(-2)\cdot 5$.`], [50, R`The sign is kept: $25\cdot(-2) = -50$.`]] }],
      ['ck', { k: 'choice', q: R`For which invertible $P$ is $P^{\mathsf T}AP = P^{-1}AP$ for every $A$?`, o: [
        [R`Exactly the orthogonal $P$ ($P^{\mathsf T}P = I$)`, true, R`Then $P^{\mathsf T} = P^{-1}$.`],
        [R`Every diagonal $P$`, false, R`$\mathrm{diag}(2,1)$ is diagonal, and the two laws gave different results above.`],
        [R`Every invertible $P$`, false, R`See the example: $\mathrm{diag}(4,1) \ne I$.`]],
        hint: R`Take $A = I$: you need $P^{\mathsf T}P = I$.`,
        sol: R`With $A = I$ the condition reads $P^{\mathsf T}P = I$, which is exactly orthogonality; conversely orthogonal $P$ has $P^{\mathsf T} = P^{-1}$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Singular substitutions lose information', goal: 'Recognise why a non-invertible P is not a change of basis for a form.', b: [
      ['p', R`If $P$ is not invertible, $\mathbf x = P\mathbf y$ only reaches the vectors in the column space of $P$, a smaller set. The new form sees only part of the old one. It can look more positive, or even zero, than the form really is.`],
      ['an', R`Surveying a mountain range by walking only along one road. You learn the heights on that road and nothing else. A saddle can look like a flat road if the road runs along its level line.`],
      ['rule', 'Only invertible P preserves the form', R`For singular $P$, $P^{\mathsf T}AP$ is still a valid form in $\mathbf y$, namely $q$ restricted to $\mathrm{Col}(P)$, but it is <b>not equivalent</b> to $q$: its rank and sign counts can drop. "Equivalent coordinates" in Fanout 7.1 always means invertible $P$.`],
      ['ex', 'A saddle that looks like zero', R`$q = x_1^2 - x_2^2$ with $x_1 = y_1$, $x_2 = y_1$, i.e. $P = \begin{bmatrix} 1 & 0 \\ 1 & 0 \end{bmatrix}$ (singular).`, [
        R`Substitute: $y_1^2 - y_1^2 = 0$. So $P^{\mathsf T}AP = 0$.`,
        R`But $q$ itself is not zero: $q(1, 0) = 1$ and $q(0, 1) = -1$.`,
        R`The substitution only visited the line $x_1 = x_2$, where $q$ happens to vanish ✓.`]],
      ['trap', R`Concluding a form is semidefinite (or zero) from $P^{\mathsf T}AP$ with a singular $P$. Always check $\det P \ne 0$ before drawing conclusions about $q$.`],
      ['ck', { k: 'num', q: R`$A = I$ (so $q = x_1^2 + x_2^2$, positive for every $\mathbf x \ne \mathbf 0$) and $P = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$. Compute $\det(P^{\mathsf T}AP)$.`, a: 0,
        hint: R`$P^{\mathsf T}P = \begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix}$.`,
        sol: R`$4 - 4 = 0$. The new form $2(y_1 + y_2)^2$ vanishes on $y_1 = -y_2$, even though $q$ vanishes only at $\mathbf 0$. The singular $P$ caused that.`,
        miss: [[4, R`$\det\begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix} = 4 - 4$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Principal axes: rotate away the cross terms', goal: 'Write a symmetric form as a weighted sum of squares along orthonormal eigenvectors.', b: [
      ['p', R`A real symmetric matrix always has an orthonormal basis of eigenvectors (the <b>spectral theorem</b>). Use those eigenvectors as new axes. Because they are orthonormal, the change is a rotation (or reflection): lengths are kept, and every cross term disappears.`],
      ['an', R`Turn the map until the valley runs exactly north–south. Along the new axes the landscape is just two separate parabolas added together, one per axis, with steepness $\lambda_1$ and $\lambda_2$.`],
      ['rule', 'Principal axes theorem (Fanout 7.1)', R`$A$ real symmetric: $$A = V\Lambda V^{\mathsf T},\quad V^{\mathsf T}V = I,\quad \mathbf x = V\mathbf y\ \ (\mathbf y = V^{\mathsf T}\mathbf x),$$ $$q_A(\mathbf x) = \sum_i \lambda_i y_i^2,\qquad \|\mathbf x\| = \|\mathbf y\|.$$ The columns of $V$ are unit eigenvectors (the <b>principal axes</b>); $\Lambda$ is the diagonal matrix of eigenvalues. $y_i = \mathbf v_i^{\mathsf T}\mathbf x$ is the coordinate of $\mathbf x$ along axis $i$.`],
      ['viz', 'qform2d', 'This is q = 5x² + 4xy + 2y². The green dashed lines are the principal axes: the ellipses line up with them. Try other sliders: the axes always stay perpendicular.', { s: [5, 2, 2], x: [1, 1] }],
      ['ex', 'Remove the cross term of 5x² + 4xy + 2y²', R`$S = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$.`, [
        R`Trace 7, determinant $10 - 4 = 6$, so $\lambda^2 - 7\lambda + 6 = 0$: $\lambda_1 = 6$, $\lambda_2 = 1$.`,
        R`$\lambda = 6$: $S - 6I = \begin{bmatrix} -1 & 2 \\ 2 & -4 \end{bmatrix}$, so $\mathbf v_1 = (2, 1)/\sqrt5$. $\lambda = 1$: $\mathbf v_2 = (1, -2)/\sqrt5$, perpendicular ✓.`,
        R`So $q = 6y_1^2 + y_2^2$ with $y_1 = (2x + y)/\sqrt5$, $y_2 = (x - 2y)/\sqrt5$.`,
        R`Check at $\mathbf x = (1, 0)$: original $q = 5$; new $6\cdot\tfrac45 + \tfrac15 = 5$ ✓.`]],
      ['trap', R`Forgetting to normalize the eigenvectors. With $\mathbf v_1 = (2, 1)$ unnormalized, $V$ is not orthogonal, lengths are not kept, and each coefficient gets multiplied by $\|\mathbf v_i\|^2 = 5$.`],
      ['ck', { k: 'num', q: R`Write $q = 3x^2 + 2xy + 3y^2$ in principal axes as $\lambda_1y_1^2 + \lambda_2y_2^2$ with $\lambda_1 \ge \lambda_2$. What is $\lambda_1$?`, a: 4,
        hint: R`$S = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$: trace 6, determinant 8.`,
        sol: R`$\lambda^2 - 6\lambda + 8 = 0$ gives $4$ and $2$. Axes $(1,1)/\sqrt2$ and $(1,-1)/\sqrt2$. So $q = 4y_1^2 + 2y_2^2$.`,
        miss: [[3, R`3 is a diagonal entry of $S$, not an eigenvalue. The cross term changes things.`], [2, R`That is $\lambda_2$, the smaller one.`]] }],
      ['ck', { k: 'num', q: R`Same form $q = 4y_1^2 + 2y_2^2$. What is $q$ at the unit vector $\mathbf x = (1, -1)/\sqrt2$?`, a: 2,
        hint: R`That vector is the second principal axis: $y_1 = 0$, $y_2 = 1$.`,
        sol: R`$q = 4\cdot0 + 2\cdot1 = 2$. Directly: $(3 - 2 + 3)/2 = 2$ ✓.`,
        miss: [[4, R`$(1,-1)/\sqrt2$ is the axis with eigenvalue 2, not 4.`], [1, R`Check directly: $3\cdot\tfrac12 + 2\cdot(-\tfrac12) + 3\cdot\tfrac12 = 2$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Completing the square: a quick diagonal form', goal: 'Diagonalize a form by completing squares, and know which numbers that does and does not give.', b: [
      ['p', R`You can also remove cross terms with plain algebra: complete the square. This is a congruence with a triangular $P$, not a rotation. It is quick and uses no square roots, but the coefficients you get are <b>not</b> the eigenvalues. Only their signs agree.`],
      ['an', R`Re-cutting a cake. A rotation (principal axes) cuts along the cake's natural grain. Completing squares cuts at a slant. You still end up with clean separate slices, just different sizes.`],
      ['rule', 'Complete the square (Lagrange\'s method)', R`If $a \ne 0$: $$ax^2 + 2bxy + cy^2 = a\left(x + \tfrac ba y\right)^2 + \left(c - \tfrac{b^2}{a}\right)y^2 = a\,u^2 + \frac{\det S}{a}\,v^2,$$ with $u = x + \tfrac ba y$, $v = y$. In matrix language this is $S = LDL^{\mathsf T}$ with $L$ unit lower triangular and $D$ diagonal. The pivots $d_i$ have the same signs as the eigenvalues (next lesson).`],
      ['ex', 'Two squares from 2x² + 12xy + 5y²', R`$a = 2$, $b = 6$, $c = 5$.`, [
        R`$2x^2 + 12xy = 2(x^2 + 6xy) = 2(x + 3y)^2 - 18y^2$.`,
        R`So $q = 2(x + 3y)^2 + (5 - 18)y^2 = 2(x + 3y)^2 - 13y^2$.`,
        R`Check: $\det S/a = (10 - 36)/2 = -13$ ✓. One plus, one minus: the form is indefinite.`]],
      ['trap', R`Calling 2 and $-13$ the eigenvalues. The eigenvalues of $\begin{bmatrix} 2 & 6 \\ 6 & 5 \end{bmatrix}$ are $(7 \pm \sqrt{153})/2 \approx 9.68$ and $-2.68$. Same signs, different sizes.`],
      ['ck', { k: 'num', q: R`Complete the square: $x^2 - 6xy + 4y^2 = (x - 3y)^2 + c\,y^2$. Find $c$.`, a: -5,
        hint: R`$(x - 3y)^2 = x^2 - 6xy + 9y^2$.`,
        sol: R`$4 - 9 = -5$. So $q = (x - 3y)^2 - 5y^2$: indefinite.`,
        miss: [[13, R`Subtract the $9y^2$ you added: $4 - 9$.`], [-9, R`The original $4y^2$ is still there: $4 - 9 = -5$.`]] }],
      ['ck', { k: 'num', q: R`$3x^2 + 6xy + 7y^2 = 3(x + y)^2 + c\,y^2$. Find $c$.`, a: 4,
        hint: R`$3(x + y)^2 = 3x^2 + 6xy + 3y^2$.`,
        sol: R`$7 - 3 = 4$. Or $\det S/a = (21 - 9)/3 = 4$. Both pivots positive: positive definite.`,
        miss: [[-2, R`$3(x + y)^2$ contributes $3y^2$, not $9y^2$: the 3 multiplies $y^2$, it is not squared.`], [7, R`Remove the $3y^2$ that $3(x + y)^2$ already contains.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Sylvester\'s law of inertia', goal: 'Use the invariant counts of positive, negative and zero coefficients.', b: [
      ['p', R`You have now seen two diagonal forms for the same $q$: eigenvalues (rotation) and pivots (completing squares). The sizes differ, but the number of positive, negative and zero coefficients is always the same. That triple is the <b>inertia</b> of the form, and no invertible change of variables can alter it.`],
      ['an', R`A rubber landscape. You can stretch and shear it as much as you like, but you cannot turn a hill into a valley. Directions that go up still go up; directions that go down still go down.`],
      ['rule', 'Sylvester\'s law of inertia', R`For real symmetric $A$ and invertible $P$, $A$ and $P^{\mathsf T}AP$ have the same <b>inertia</b> $(n_+, n_-, n_0)$: the counts of positive, negative and zero eigenvalues. Every diagonalization of $q$ by an invertible change of variables shows the same counts. Two related numbers: <b>rank</b> $= n_+ + n_-$ and <b>signature</b> $= n_+ - n_-$. Congruence also keeps the sign of the determinant, since $\det(P^{\mathsf T}AP) = (\det P)^2\det A$.`],
      ['ex', 'Two routes, one inertia', R`$q = x^2 + 4xy + y^2$, $S = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$.`, [
        R`Complete the square: $(x + 2y)^2 - 3y^2$. Coefficients $1, -3$.`,
        R`Eigenvalues: trace 2, determinant $-3$, so $3$ and $-1$.`,
        R`Both give inertia $(1, 1, 0)$ ✓: rank 2, signature 0.`]],
      ['trap', R`Thinking inertia means the eigenvalues themselves. Congruence keeps counts, not magnitudes (Fanout: "preserves counts of positive, negative and zero eigenvalues, but not their magnitudes").`],
      ['ck', { k: 'vec', q: R`Find the inertia $(n_+, n_-, n_0)$ of $S = \mathrm{diag}(5, -2, 0, 7)$.`, a: [2, 1, 1], l: ['n₊', 'n₋', 'n₀'],
        hint: R`Count signs on the diagonal.`,
        sol: R`Positive: 5, 7. Negative: $-2$. Zero: one. So $(2, 1, 1)$, rank 3, signature 1.`,
        miss: [[[2, 1, 0], R`The 0 on the diagonal counts as a zero eigenvalue.`]] }],
      ['ck', { k: 'choice', q: R`$B = P^{\mathsf T}AP$ with $A$ symmetric and $P$ invertible. What must $A$ and $B$ share?`, o: [
        [R`The numbers of positive, negative and zero eigenvalues`, true, R`Sylvester's law.`],
        [R`Their eigenvalues`, false, R`Only if $P$ is orthogonal.`],
        [R`Their determinant`, false, R`$\det B = (\det P)^2\det A$: same sign, but the size changes unless $|\det P| = 1$.`]],
        hint: R`Try $A = I$, $P = 2I$.`,
        sol: R`With $A = I$, $P = 2I$: $B = 4I$. Eigenvalues and determinant changed; the counts $(n, 0, 0)$ did not.` }]
    ]},
    { id: 'l8', lv: 3, title: 'Level curves: ellipse, hyperbola or lines', goal: 'Classify the curve q(x) = 1 and find its axes from the eigenvalues.', b: [
      ['p', R`In two variables, the set where $q(\mathbf x) = 1$ is a curve. In principal axes it reads $\lambda_1y_1^2 + \lambda_2y_2^2 = 1$, so its shape is decided by the signs of the eigenvalues, and its size by their values.`],
      ['an', R`Contour lines on a hiking map. A bowl shows nested closed rings. A mountain pass (a saddle) shows curves that bend away from each other. A long ridge shows straight parallel lines.`],
      ['rule', 'Shape of q = 1 in the plane', R`<ul><li>$\lambda_1, \lambda_2 > 0$: an <b>ellipse</b> with semi-axes $1/\sqrt{\lambda_1}$ and $1/\sqrt{\lambda_2}$ along the eigenvectors. Larger eigenvalue, shorter axis. Area $\pi/\sqrt{\lambda_1\lambda_2}$.</li><li>Opposite signs: a <b>hyperbola</b>; $q = 0$ is a pair of crossing lines.</li><li>One positive, one zero: two <b>parallel lines</b>.</li><li>Both $\le 0$: <b>empty</b> (no point has $q = 1$).</li></ul>Quick test without eigenvalues: $\det S > 0$ and $a > 0$ gives an ellipse; $\det S \lt 0$ gives a hyperbola.`],
      ['viz', 'qform2d', 'Press the presets PD, Indefinite and PSD. Watch the thick blue curve q = 1 change from ellipse to hyperbola to two parallel lines.', { s: [3, 1, 3], x: [1, 0] }],
      ['ex', 'The ellipse 5x² + 4xy + 2y² = 1', R`From lesson 5: $\lambda = 6, 1$ with axes $(2,1)/\sqrt5$ and $(1,-2)/\sqrt5$.`, [
        R`$6y_1^2 + y_2^2 = 1$: an ellipse.`,
        R`Semi-axis $1/\sqrt6 \approx 0.41$ along $(2,1)$, and $1$ along $(1,-2)$.`,
        R`Area $= \pi/\sqrt{6\cdot 1} \approx 1.28$.`]],
      ['trap', R`Pairing the larger eigenvalue with the longer axis. It is the other way: steeper walls (large $\lambda$) reach height 1 sooner, so that semi-axis is shorter, $1/\sqrt\lambda$.`],
      ['ck', { k: 'num', q: R`The curve $3x^2 + 2xy + 3y^2 = 1$ is an ellipse. How long is its <b>longer</b> semi-axis?`, a: 1 / Math.sqrt(2),
        hint: R`The eigenvalues are 4 and 2. The longer axis goes with the smaller eigenvalue.`,
        sol: R`$1/\sqrt2 \approx 0.707$, along $(1, -1)$. The shorter semi-axis is $1/\sqrt4 = 0.5$ along $(1, 1)$.`,
        miss: [[0.5, R`That is the shorter semi-axis, $1/\sqrt4$. Use the smaller eigenvalue.`], [Math.sqrt(2), R`The semi-axis is $1/\sqrt{\lambda}$, not $\sqrt\lambda$.`], [2, R`Take $1/\sqrt{\lambda}$, not $\lambda$.`]] }],
      ['ck', { k: 'choice', q: R`What is the curve $x^2 + 6xy + y^2 = 1$?`, o: [
        [R`A hyperbola`, true, R`$\det S = 1 - 9 \lt 0$: eigenvalues of opposite signs.`],
        [R`An ellipse`, false, R`Positive diagonal is not enough: the cross term is too big. $\det S \lt 0$.`],
        [R`Two parallel lines`, false, R`That needs $\det S = 0$.`]],
        hint: R`Compute $\det S$ with $S = \begin{bmatrix} 1 & 3 \\ 3 & 1 \end{bmatrix}$.`,
        sol: R`$\det S = -8$, so the eigenvalues ($4$ and $-2$) have opposite signs: a hyperbola.` }]
    ]},
    { id: 'l9', lv: 4, title: 'Why inertia cannot change: the proof', goal: 'Prove Sylvester\'s law with a dimension count, and bound how much congruence can move eigenvalues.', b: [
      ['p', R`The proof is a short, beautiful dimension argument. The key fact: $n_+$ is the largest dimension of a subspace on which $q$ is positive (except at $\mathbf 0$). That description never mentions a basis, so it cannot depend on one.`],
      ['an', R`Two rooms that are too big for the house must overlap. If one subspace is "too big" and another is "too big" too, their dimensions add to more than $n$ and they must share a nonzero vector.`],
      ['rule', 'Proof of Sylvester\'s law', R`Suppose $q = \sum_{i\le p} y_i^2 - (\ldots)$ in one basis with $p$ positive coefficients, and in another basis it has only $p' \lt p$. Let $U$ = span of the first $p$ basis vectors of the first basis: $q > 0$ on $U\setminus\{\mathbf 0\}$, $\dim U = p$. Let $W$ = span of the second basis's vectors with coefficients $\le 0$: $q \le 0$ on $W$, $\dim W = n - p'$. Then $\dim U + \dim W = n + (p - p') > n$, so some $\mathbf x \ne \mathbf 0$ lies in both, giving $q(\mathbf x) > 0$ and $q(\mathbf x) \le 0$. Contradiction. So $p = p'$; the same argument with $-q$ handles $n_-$, and $n_0 = n - n_+ - n_-$.`],
      ['rule', 'How far magnitudes move (Ostrowski\'s theorem)', R`For symmetric $A$ and invertible $P$, with eigenvalues sorted, $\lambda_k(P^{\mathsf T}AP) = \theta_k\,\lambda_k(A)$ for some $\theta_k$ between the smallest and largest eigenvalues of $P^{\mathsf T}P$ (the squared singular values of $P$, chapter 5).`],
      ['ex', 'Ostrowski in action', R`$A = \mathrm{diag}(1, -1)$, $P = \mathrm{diag}(2, 3)$.`, [
        R`$P^{\mathsf T}AP = \mathrm{diag}(4, -9)$.`,
        R`$P^{\mathsf T}P = \mathrm{diag}(4, 9)$, so each $\theta_k$ must lie in $[4, 9]$.`,
        R`$4 = 4\cdot 1$ and $-9 = 9\cdot(-1)$: $\theta = 4$ and $9$, both inside ✓.`]],
      ['trap', R`Thinking "positive on the basis vectors" means positive on their span. $q = x^2 - 4xy + y^2$ is 1 on both $\mathbf e_1$ and $\mathbf e_2$, but $q(1, 1) = -2$. That is why the proof uses a basis that already diagonalizes $q$.`],
      ['ck', { k: 'num', q: R`What is the largest dimension of a subspace of $\mathbb R^5$ on which $q = x_1^2 + x_2^2 - x_3^2 - x_4^2 - x_5^2$ is positive at every nonzero vector?`, a: 2,
        hint: R`That number is $n_+$.`,
        sol: R`$n_+ = 2$. The $x_1x_2$-plane works. Any 3-dimensional subspace meets the 3-dimensional space $\{x_1 = x_2 = 0\}$ (where $q \le 0$) in a nonzero vector, because $3 + 3 > 5$.`,
        miss: [[3, R`3 is $n_-$. A 3-dimensional subspace must meet the negative space.`]] }],
      ['ck', { k: 'num', q: R`$A = \mathrm{diag}(2, -1)$, and $P$ is invertible with $P^{\mathsf T}P$ having eigenvalues 1 and 9. What is the largest possible positive eigenvalue of $P^{\mathsf T}AP$?`, a: 18,
        hint: R`Ostrowski: the positive eigenvalue is $\theta\cdot 2$ with $\theta \in [1, 9]$.`,
        sol: R`$2\cdot 9 = 18$ (and the smallest possible is $2$). For example $P = \mathrm{diag}(3, 1)$ gives $\mathrm{diag}(18, -1)$.`,
        miss: [[6, R`$\theta$ ranges over the eigenvalues of $P^{\mathsf T}P$ (squared stretches), so up to 9, not 3.`], [2, R`2 is the smallest possible value. The largest uses $\theta = 9$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Congruence at work: whitening and counting eigenvalues', goal: 'Use congruence to whiten data and to count eigenvalues below a shift with LDLᵀ.', b: [
      ['p', R`Two professional uses of this chapter. <b>Whitening</b> picks a change of variables that turns a covariance matrix into $I$. <b>Spectrum slicing</b> uses Sylvester's law with completing squares ($LDL^{\mathsf T}$) to count how many eigenvalues lie below any number $\sigma$, without computing a single eigenvalue.`],
      ['an', R`Whitening is like resizing a stretched photo back to a square grid so that every direction counts equally. Slicing is like counting the people shorter than 1.7 m by asking each to stand under a bar: you get the count without measuring anyone exactly.`],
      ['rule', 'Whitening and slicing', R`<b>Whitening:</b> if $\Sigma = V\Lambda V^{\mathsf T}$ (positive eigenvalues), then $\mathbf z = W\mathbf x$ with $W = \Lambda^{-1/2}V^{\mathsf T}$ has covariance $W\Sigma W^{\mathsf T} = I$, and $\mathbf x^{\mathsf T}\Sigma^{-1}\mathbf x = \|\mathbf z\|^2$. <br><b>Slicing:</b> the number of eigenvalues of $A$ below $\sigma$ equals $n_-(A - \sigma I)$, the number of negative pivots in $A - \sigma I = LDL^{\mathsf T}$. For a 2×2 symmetric matrix the pivots are $d_1 = a$ and $d_2 = \det/a$.`],
      ['ex', 'How many eigenvalues of A lie below 2.5?', R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, [
        R`$A - 2.5I = \begin{bmatrix} -0.5 & 1 \\ 1 & -0.5 \end{bmatrix}$.`,
        R`Pivots: $d_1 = -0.5$, $d_2 = -0.5 - \frac{1^2}{-0.5} = -0.5 + 2 = 1.5$.`,
        R`One negative pivot, so one eigenvalue below 2.5.`,
        R`Check: the eigenvalues are $1$ and $3$ ✓.`]],
      ['trap', R`A zero pivot stops $LDL^{\mathsf T}$ without pivoting. If $d_k = 0$, $\sigma$ may be an eigenvalue, or the order of variables is unlucky; shift $\sigma$ slightly or reorder before counting.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 4 & 2 \\ 2 & 3 \end{bmatrix}$. Using pivots of $A - 2I$, how many eigenvalues of $A$ are less than 2?`, a: 1,
        hint: R`$A - 2I = \begin{bmatrix} 2 & 2 \\ 2 & 1 \end{bmatrix}$. Pivots $a$ and $\det/a$.`,
        sol: R`$d_1 = 2$, $d_2 = (2 - 4)/2 = -1$. One negative pivot: one eigenvalue below 2. Indeed the eigenvalues are $(7 \pm \sqrt{17})/2 \approx 5.56, 1.44$.`,
        miss: [[0, R`$d_2 = \det/d_1 = -2/2 = -1$ is negative.`], [2, R`$d_1 = 2$ is positive; only one pivot is negative.`]] }],
      ['ck', { k: 'num', q: R`Data has covariance $\Sigma = \mathrm{diag}(4, 9)$. After whitening, $\mathbf z = (x_1/2, x_2/3)$. Compute $\|\mathbf z\|^2$ for $\mathbf x = (2, 3)$, which equals the squared Mahalanobis distance.`, a: 2,
        hint: R`$\mathbf z = (1, 1)$.`,
        sol: R`$\mathbf z = (2/2, 3/3) = (1, 1)$, so $\|\mathbf z\|^2 = 2 = \mathbf x^{\mathsf T}\Sigma^{-1}\mathbf x = 4/4 + 9/9$ ✓.`,
        miss: [[13, R`That is $\|\mathbf x\|^2$, before whitening.`]] }]
    ]}
  ],
  practice: [
    [1, R`Substitute $x_1 = y_1 + y_2$, $x_2 = y_1 - y_2$ into $q = x_1^2 - x_2^2$, and confirm with $P^{\mathsf T}AP$.`, R`$P = \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$.`, R`$q = 4y_1y_2$. $P^{\mathsf T}AP = \begin{bmatrix} 0 & 2 \\ 2 & 0 \end{bmatrix}$ ✓.`],
    [2, R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ and $\mathbf x = P\mathbf y$ with $P = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}$. Find $A_y$ and verify by substitution.`, R`$A_y = P^{\mathsf T}AP$; substitution: $x_1 = y_1 - y_2$, $x_2 = y_2$.`, R`$AP = \begin{bmatrix} 2 & -1 \\ 1 & 1 \end{bmatrix}$, $P^{\mathsf T}AP = \begin{bmatrix} 1 & 0 \\ -1 & 1 \end{bmatrix}\begin{bmatrix} 2 & -1 \\ 1 & 1 \end{bmatrix} = \begin{bmatrix} 2 & -1 \\ -1 & 2 \end{bmatrix}$. Substitution: $2(y_1 - y_2)^2 + 2(y_1 - y_2)y_2 + 2y_2^2 = 2y_1^2 - 2y_1y_2 + 2y_2^2$ ✓.`],
    [2, R`Put $q = 2x^2 - 4xy + 5y^2$ into principal axes.`, R`$S = \begin{bmatrix} 2 & -2 \\ -2 & 5 \end{bmatrix}$: trace 7, determinant 6.`, R`$\lambda = 6, 1$. For 6: $S - 6I = \begin{bmatrix} -4 & -2 \\ -2 & -1 \end{bmatrix}$, so $\mathbf v_1 = (1, -2)/\sqrt5$. For 1: $\mathbf v_2 = (2, 1)/\sqrt5$. $q = 6y_1^2 + y_2^2$ with $y_1 = (x - 2y)/\sqrt5$, $y_2 = (2x + y)/\sqrt5$. Check at $(1,0)$: $6/5 + 4/5 = 2$ ✓.`],
    [2, R`Complete the square for $q = x^2 + 2xy + 5y^2$ and state its inertia.`, R`$(x + y)^2 = x^2 + 2xy + y^2$.`, R`$q = (x + y)^2 + 4y^2$. Pivots $1, 4$: inertia $(2, 0, 0)$, positive definite.`],
    [3, R`$\mathbf y = P\mathbf x$ with $P = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ and $q = x_1^2 + x_2^2$. Find $A_y$ and check by substitution.`, R`$A_y = P^{-\mathsf T}P^{-1}$, $P^{-1} = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}$.`, R`$P^{-\mathsf T}P^{-1} = \begin{bmatrix} 1 & 0 \\ -1 & 1 \end{bmatrix}\begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix} = \begin{bmatrix} 1 & -1 \\ -1 & 2 \end{bmatrix}$. Substitution: $x_2 = y_2$, $x_1 = y_1 - y_2$, $q = y_1^2 - 2y_1y_2 + 2y_2^2$ ✓.`],
    [3, R`Find the inertia of $q = x_1x_2 + x_2x_3 + x_3x_1$.`, R`$S = \tfrac12\begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} = \tfrac12(J - I)$, where $J$ is the all-ones matrix with eigenvalues $3, 0, 0$.`, R`Eigenvalues of $S$: $\tfrac12(3 - 1) = 1$ and $\tfrac12(0 - 1) = -\tfrac12$ twice. Inertia $(1, 2, 0)$, rank 3, signature $-1$. Check: $q(1,1,1) = 3 > 0$ and $q(1,-1,0) = -1 \lt 0$.`],
    [3, R`Describe the curve $3x^2 - 2xy + 3y^2 = 8$: type, axes directions, semi-axis lengths, area.`, R`Eigenvalues of $\begin{bmatrix} 3 & -1 \\ -1 & 3 \end{bmatrix}$ are $4$ and $2$.`, R`$\lambda = 4$ along $(1,-1)/\sqrt2$, $\lambda = 2$ along $(1,1)/\sqrt2$. $4y_1^2 + 2y_2^2 = 8$, i.e. $y_1^2/2 + y_2^2/4 = 1$: an ellipse with semi-axis $\sqrt2$ along $(1,-1)$ and $2$ along $(1,1)$. Area $\pi\cdot\sqrt2\cdot 2 = 2\sqrt2\,\pi$.`],
    [3, R`Show that $\det(P^{\mathsf T}AP) = (\det P)^2\det A$. Deduce that if $\det S \lt 0$ for a 2×2 symmetric $S$, the form is indefinite in every coordinate system.`, R`Determinant of a product, and $\det P^{\mathsf T} = \det P$.`, R`$\det(P^{\mathsf T}AP) = \det P^{\mathsf T}\det A\det P = (\det P)^2\det A$, the same sign as $\det A$. In 2×2, $\det S = \lambda_1\lambda_2 \lt 0$ means one positive and one negative eigenvalue, so inertia $(1,1,0)$, which congruence preserves.`],
    [4, R`Write out a full proof of Sylvester's law of inertia, including the case of $n_-$ and $n_0$.`, R`Characterize $n_+$ as the maximal dimension of a subspace where $q > 0$ off the origin.`, R`Let $m_+$ = max dimension of a subspace $U$ with $q(\mathbf x) > 0$ for all nonzero $\mathbf x \in U$. In any diagonalizing basis with $p$ positive coefficients, the span of those $p$ vectors shows $m_+ \ge p$. If $m_+ > p$, take such $U$ with $\dim U > p$ and $W$ = span of the remaining $n - p$ basis vectors (coefficients $\le 0$, so $q \le 0$ on $W$). $\dim U + \dim W > n$ forces a common nonzero vector: contradiction. So $p = m_+$ in every diagonalizing basis, a basis-free number. Apply this to $-q$ to get $n_-$. Finally $n_0 = n - n_+ - n_-$ (also $= \dim\mathrm{Null}\,S$).`],
    [4, R`Count the eigenvalues of $A = \begin{bmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{bmatrix}$ below $1.5$ and below $2.5$ using pivots, then confirm with the exact eigenvalues $2 - \sqrt2, 2, 2 + \sqrt2$.`, R`For a tridiagonal matrix, $d_1 = a_{11}$ and $d_{k} = a_{kk} - a_{k,k-1}^2/d_{k-1}$.`, R`$\sigma = 1.5$: diagonal $0.5$; $d_1 = 0.5$, $d_2 = 0.5 - 1/0.5 = -1.5$, $d_3 = 0.5 - 1/(-1.5) \approx 1.17$. One negative: one eigenvalue below 1.5 ($2 - \sqrt2 \approx 0.59$ ✓). $\sigma = 2.5$: diagonal $-0.5$; $d_1 = -0.5$, $d_2 = -0.5 - 1/(-0.5) = 1.5$, $d_3 = -0.5 - 1/1.5 \approx -1.17$. Two negatives: two eigenvalues below 2.5 ($0.59$ and $2$ ✓). Between: one eigenvalue in $[1.5, 2.5)$. Repeating with bisection on $\sigma$ pins down any eigenvalue: this is how LAPACK-style solvers find selected eigenvalues.`],
    [4, R`Whiten $\Sigma = \begin{bmatrix} 5 & 4 \\ 4 & 5 \end{bmatrix}$: find $W$ with $W\Sigma W^{\mathsf T} = I$, and verify that $\mathbf x^{\mathsf T}\Sigma^{-1}\mathbf x = \|W\mathbf x\|^2$ at $\mathbf x = (1, 1)$.`, R`Eigenvalues $9$ along $(1,1)/\sqrt2$ and $1$ along $(1,-1)/\sqrt2$.`, R`$W = \Lambda^{-1/2}V^{\mathsf T} = \begin{bmatrix} \tfrac{1}{3\sqrt2} & \tfrac{1}{3\sqrt2} \\ \tfrac{1}{\sqrt2} & -\tfrac{1}{\sqrt2} \end{bmatrix}$. Then $W\Sigma W^{\mathsf T} = \Lambda^{-1/2}V^{\mathsf T}V\Lambda V^{\mathsf T}V\Lambda^{-1/2} = I$. At $(1,1)$: $W\mathbf x = (\sqrt2/3, 0)$, $\|W\mathbf x\|^2 = 2/9$. And $\Sigma^{-1} = \tfrac19\begin{bmatrix} 5 & -4 \\ -4 & 5 \end{bmatrix}$ gives $(5 - 8 + 5)/9 = 2/9$ ✓. Any $QW$ with $Q$ orthogonal also whitens ("ZCA" uses $Q = V$).`]
  ]
});
}
