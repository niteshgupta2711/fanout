{
COURSE.push({
  id: 'c2', num: '2', title: 'When columns misbehave: dependence, minimum norm and conditioning', blurb: 'Real design matrices have duplicated or nearly duplicated columns. You learn the full solution family, the pseudoinverse, why some problems are numerically fragile, and how professionals solve them (QR, ridge, gradient descent).',
  lessons: [
    { id: 'l1', lv: 2, title: 'Dependent columns: many coefficients, one fit', goal: 'Show that adding a null-space vector to the coefficients leaves the fitted values unchanged.', b: [
      ['p', R`Suppose a data set records height twice: once in centimetres and once in inches. The two columns are multiples of each other. Raising one coefficient and lowering the other by the matching amount predicts exactly the same values. The columns are <b>dependent</b>: some nonzero $z$ has $Az = 0$. The set of all such $z$ is the <b>null space</b> $\operatorname{Null}(A)$.`],
      ['an', R`Two volume knobs wired to the same speaker. Turning one up by 2 and the other down by 2 changes nothing you can hear. Every pair of settings on that "trade-off line" sounds identical.`],
      ['rule', 'Null directions do not change the fit', R`$$Az = 0 \implies A(\beta + z) = A\beta.$$ So whenever $\operatorname{Null}(A) \ne \{0\}$, different coefficient vectors produce identical fitted values and identical residuals.`],
      ['ex', 'Duplicate-ish columns', R`$A = \begin{bmatrix} 1 & 2 \\ 1 & 2 \\ 1 & 2 \end{bmatrix}$: column 2 is twice column 1.`, [
        R`$z = (-2, 1)$ gives $Az = -2(1,1,1) + (2,2,2) = 0$ ✓.`,
        R`$\beta = (3, 0)$ fits $A\beta = (3,3,3)$.`,
        R`$\beta + z = (1, 1)$ fits $1\cdot(1,1,1) + 1\cdot(2,2,2) = (3,3,3)$: the same ✓.`]],
      ['trap', R`Reading a coefficient as "the effect" when columns are dependent. With the cm and inch columns, the split of credit between them is arbitrary; only the combination is determined by the data.`],
      ['ck', { k: 'num', q: R`For the same $A$, a null vector is $z = (-2, t)$. What must $t$ be?`, a: 1, hint: R`Solve $-2\cdot 1 + t\cdot 2 = 0$ row by row.`, sol: R`Each row reads $-2 + 2t = 0$, so $t = 1$.`, miss: [[2, R`Row check: $-2 + 2\cdot 2 = 2 \ne 0$. You need $2t = 2$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The normal equations are always solvable', goal: 'Row-reduce a singular normal system and find a particular least-squares solution.', b: [
      ['p', R`When $A^{T}A$ is singular, you cannot invert it. But the normal equations $A^{T}A\beta = A^{T}y$ still have solutions, always, for any real $A$ and any $y$. You find them with ordinary row reduction.`],
      ['an', R`A singular system is usually a gamble: it has either no solutions or infinitely many. The normal equations are a rigged gamble: they never land on "no solutions", because the right side $A^{T}y$ is built from the same columns as the left side.`],
      ['rule', 'Why a solution always exists', R`$\operatorname{Null}(A^{T}A) = \operatorname{Null}(A)$, so $A^{T}A$ and $A^{T}$ have the same rank, and $\operatorname{Col}(A^{T}A) = \operatorname{Col}(A^{T})$. Since $A^{T}y \in \operatorname{Col}(A^{T})$, the system $A^{T}A\beta = A^{T}y$ is consistent.`],
      ['ex', 'Row-reduce the normal system', R`$A = \begin{bmatrix} 1 & 2 \\ 1 & 2 \\ 1 & 2 \end{bmatrix}$, $y = (1, 2, 6)$.`, [
        R`$A^{T}A = \begin{bmatrix} 3 & 6 \\ 6 & 12 \end{bmatrix}$, $A^{T}y = (9, 18)$.`,
        R`$\left[\begin{array}{cc|c} 3 & 6 & 9 \\ 6 & 12 & 18 \end{array}\right] \to \left[\begin{array}{cc|c} 1 & 2 & 3 \\ 0 & 0 & 0 \end{array}\right]$: the zero row has a zero on the right, so it is consistent ✓.`,
        R`One equation, $\beta_1 + 2\beta_2 = 3$, with $\beta_2$ free. Setting $\beta_2 = 0$ gives a particular solution $(3, 0)$.`]],
      ['trap', R`Declaring "no solution" because $\det(A^{T}A) = 0$. A zero determinant means "not unique", not "impossible", for normal equations.`],
      ['ck', { k: 'num', q: R`Columns $a_1 = (1, 0, 1)$ and $a_2 = (2, 0, 2)$, $y = (1, 1, 3)$. The normal equations reduce to $\beta_1 + 2\beta_2 = c$. Find $c$.`, a: 2, hint: R`$A^{T}A = \begin{bmatrix} 2 & 4 \\ 4 & 8 \end{bmatrix}$, $A^{T}y = (4, 8)$.`, sol: R`First row: $2\beta_1 + 4\beta_2 = 4$, so $\beta_1 + 2\beta_2 = 2$. The second row is twice the first, consistent ✓.`, miss: [[4, R`Divide the first row $2\beta_1 + 4\beta_2 = 4$ by 2.`]] }]
    ]},
    { id: 'l3', lv: 3, title: 'The whole family: particular solution plus null space', goal: 'Write every least-squares solution as x0 + Null(A) and identify what stays unique.', b: [
      ['p', R`Once you have one least-squares solution $x_0$, you have them all: add any null-space vector. And because null vectors do not change $A\beta$, every member of the family has the same fitted vector and the same residual.`],
      ['an', R`A family of different routes that all end at the same front door. The routes (coefficients) differ, the destination (fitted vector) does not.`],
      ['rule', 'Solution set', R`$$\operatorname*{argmin}_x \|Ax - y\|^2 = x_0 + \operatorname{Null}(A),$$ for any least-squares solution $x_0$. The fitted vector $\hat y$ and residual $r$ are unique. The coefficients are unique exactly when $\operatorname{Null}(A) = \{0\}$.`],
      ['ex', 'The full family', R`Continue $A = \begin{bmatrix} 1 & 2 \\ 1 & 2 \\ 1 & 2 \end{bmatrix}$, $y = (1,2,6)$, $x_0 = (3,0)$.`, [
        R`$\operatorname{Null}(A)$ is spanned by $(-2, 1)$.`,
        R`Family: $\beta = (3, 0) + s(-2, 1) = (3 - 2s,\ s)$ for every real $s$.`,
        R`Fitted: $\hat y = (3,3,3)$ for every $s$ (the mean of $y$, since effectively one column of ones is fitted).`,
        R`Residual $r = (-2, -1, 3)$, SSE $= 14$, the same for all $s$ ✓.`]],
      ['trap', R`Asking for the ratio of two null-direction components without checking the denominator. Here $z = (-2, 1)$ gives $z_1/z_2 = -2$, but a null vector like $(0, 1)$ makes $z_2/z_1$ undefined. State the ratio only when the denominator component is nonzero.`],
      ['ck', { k: 'vec', q: R`For this family, give the unique fitted vector $\hat y$.`, a: [3, 3, 3], l: ['ŷ₁', 'ŷ₂', 'ŷ₃'], hint: R`Use any member, for example $(3, 0)$.`, sol: R`$A(3,0) = (3,3,3)$. Every other member gives the same.` }],
      ['ck', { k: 'choice', q: R`Is $\beta = (1, 1)$ a least-squares solution of this problem?`, o: [
        [R`Yes: $1 + 2\cdot 1 = 3$`, true, R`It satisfies the single reduced normal equation.`],
        [R`No: the particular solution was $(3, 0)$`, false, R`$(3,0)$ is one member; the family is a whole line.`],
        [R`No: least-squares solutions are unique`, false, R`Only when the columns are independent.`]],
        hint: R`Check $\beta_1 + 2\beta_2 = 3$.`, sol: R`$(1,1) = (3,0) + 1\cdot(-2, 1)$, so it is in the family ($s = 1$).` }]
    ]},
    { id: 'l4', lv: 3, title: 'Minimum norm: an extra rule to pick one', goal: 'Find the shortest least-squares solution and characterise it as the one perpendicular to the null space.', b: [
      ['p', R`When there are infinitely many best coefficient vectors, we need an extra rule to pick one. The standard rule: choose the <b>shortest</b>, the one with the smallest $\|x\|$. It is the member of the family with no component along the null space.`],
      ['an', R`All routes reach the door. Pick the one that uses the least fuel. Any detour along the useless null direction burns fuel without getting you closer.`],
      ['rule', 'Minimum-norm solution', R`$$x_* \perp \operatorname{Null}(A), \qquad \|x_* + z\|^2 = \|x_*\|^2 + \|z\|^2 \quad (z \in \operatorname{Null}(A)).$$ So $x_*$ is the unique shortest least-squares solution. It does <b>not</b> make the residual any smaller: every member already has the minimum residual.`],
      ['ex', 'Shortest member of a line of solutions', R`Family $(3 - 2s,\ s)$ with null direction $(-2, 1)$.`, [
        R`Require $x \perp (-2, 1)$: $-2(3 - 2s) + s = 0$.`,
        R`$-6 + 5s = 0$, so $s = 1.2$.`,
        R`$x_* = (0.6, 1.2)$, length squared $0.36 + 1.44 = 1.8$.`,
        R`Check against $s = 0$: $\|(3, 0)\|^2 = 9 = 1.8 + \|1.2(-2,1)\|^2 = 1.8 + 7.2$ ✓ Pythagoras.`]],
      ['trap', R`Thinking the minimum-norm choice is "a better fit". The residual is identical across the family. Minimum norm is a tie-breaker about the coefficients, not about the error.`],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 1 \end{bmatrix}$ (one equation, two unknowns), $y = 2$. Find the minimum-norm solution.`, a: [1, 1], hint: R`Solutions satisfy $x_1 + x_2 = 2$. The null direction is $(1, -1)$.`, sol: R`$x \perp (1,-1)$ means $x_1 = x_2$; with $x_1 + x_2 = 2$ this gives $(1, 1)$, length $\sqrt 2$.`, miss: [[[2, 0], R`$(2, 0)$ is a solution but has length 2. The shortest has equal entries.`]] }],
      ['ck', { k: 'choice', q: R`$A = 0$ (the zero matrix, $3\times 2$) and $y = (1, 2, 3)$. Which coefficient vector does the minimum-norm rule pick?`, o: [
        [R`$x_* = (0, 0)$`, true, R`Every $x$ gives residual $y$; the shortest is zero.`],
        [R`No solution exists`, false, R`Least squares always has solutions; here every $x$ is one.`],
        [R`$x_* = y$`, false, R`Sizes do not even match: $x$ has 2 entries.`]],
        hint: R`Every $x$ gives the same residual.`, sol: R`$\operatorname{Null}(A) = \mathbb R^2$, so all $x$ tie, and the shortest is $0$.` }]
    ]},
    { id: 'l5', lv: 3, title: 'The Moore–Penrose pseudoinverse', goal: 'Compute A⁺ from an SVD or a rank-one form, and use x* = A⁺y.', b: [
      ['p', R`The <b>pseudoinverse</b> $A^{+}$ is the matrix that sends every $y$ to the minimum-norm least-squares solution. It exists for every matrix, square or not, invertible or not. When $A$ is invertible it is just $A^{-1}$.`],
      ['an', R`An inverse undoes a machine. A pseudoinverse undoes it as well as possible: for outputs the machine could have made, it recovers the simplest input; for outputs it could not, it first moves them to the nearest possible output.`],
      ['rule', 'Pseudoinverse from the SVD', R`If $A = U\Sigma V^{T}$ (singular value decomposition), then $A^{+} = V\Sigma^{+}U^{T}$, where $\Sigma^{+}$ transposes $\Sigma$ and replaces each nonzero $\sigma_i$ by $1/\sigma_i$, leaving zeros as zeros. Special cases: full column rank $A^{+} = (A^{T}A)^{-1}A^{T}$; full row rank $A^{+} = A^{T}(AA^{T})^{-1}$; rank one $A = ab^{T}$ gives $A^{+} = \dfrac{ba^{T}}{\|a\|^2\|b\|^2}$.`],
      ['ex', 'Rank-one example', R`$A = \begin{bmatrix} 1 & 2 \\ 1 & 2 \\ 1 & 2 \end{bmatrix} = ab^{T}$ with $a = (1,1,1)$, $b = (1, 2)$; $y = (1,2,6)$.`, [
        R`$\|a\|^2 = 3$, $\|b\|^2 = 5$, so $A^{+} = \frac{1}{15}\begin{bmatrix} 1 \\ 2 \end{bmatrix}\begin{bmatrix} 1 & 1 & 1 \end{bmatrix}$.`,
        R`$a^{T}y = 9$, so $A^{+}y = \frac{9}{15}(1, 2) = (0.6, 1.2)$.`,
        R`This matches the minimum-norm solution found in lesson 4 ✓.`]],
      ['trap', R`Inverting the zero singular values. $\Sigma^{+}$ keeps zeros as zeros; writing $1/0$ is exactly the mistake the pseudoinverse is designed to avoid.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 2 & 0 \\ 0 & 0 \end{bmatrix}$. What is entry $(2,2)$ of $A^{+}$?`, a: 0, hint: R`Zeros stay zeros.`, sol: R`$A^{+} = \begin{bmatrix} 1/2 & 0 \\ 0 & 0 \end{bmatrix}$, so entry $(2,2)$ is $0$.` }],
      ['ck', { k: 'num', q: R`Same $A$. What is entry $(1,1)$ of $A^{+}$?`, a: 0.5, hint: R`Invert the nonzero singular value.`, sol: R`$1/2$.`, miss: [[2, R`Invert it: $1/2$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Near dependence and the condition number', goal: 'Measure how fragile a least-squares problem is with κ = σmax / σmin.', b: [
      ['p', R`Exactly dependent columns are rare in real data. Nearly dependent columns are common: two sensors that almost always agree. The coefficients are then unique in theory but wildly sensitive in practice. The <b>condition number</b> measures that sensitivity.`],
      ['an', R`Two nearly parallel roads cross at a very shallow angle. Nudge one road a hair sideways and the crossing point slides a long way. Steep crossings (perpendicular columns) barely move.`],
      ['rule', 'Condition number', R`For full column rank, with singular values $\sigma_{\max} \ge \dots \ge \sigma_{\min} > 0$: $$\kappa_2(A) = \sigma_{\max}/\sigma_{\min} \ \ge 1.$$ Relative errors in the data can be amplified by about $\kappa$ in the coefficients. Scaling the whole matrix ($cA$, $c \ne 0$) does not change $\kappa$; it is a <b>relative</b> measure.`],
      ['ex', 'A shallow crossing', R`Solve $A x = y$ with $A = \begin{bmatrix} 1 & 1 \\ 1 & 1.001 \end{bmatrix}$ (square, so least squares gives the exact solution).`, [
        R`$y = (2, 2.001)$ gives $x = (1, 1)$.`,
        R`$y = (2, 2.002)$, a change of $0.001$ in one entry, gives $x = (0, 2)$.`,
        R`The coefficients moved by $1$ in each entry: an amplification of about a thousand. Here $\kappa_2(A) \approx 4000$.`]],
      ['trap', R`Calling a matrix ill-conditioned because its entries are tiny. $10^{-6}I$ has $\kappa = 1$: perfectly conditioned. Only the ratio of the largest to smallest singular value matters.`],
      ['ck', { k: 'num', q: R`$A$ has orthogonal columns of lengths $10$ and $0.5$. What is $\kappa_2(A)$?`, a: 20, hint: R`With orthogonal columns, the singular values are the column lengths.`, sol: R`$\sigma_{\max} = 10$, $\sigma_{\min} = 0.5$, $\kappa = 20$.`, miss: [[0.05, R`Upside down: largest over smallest.`]] }],
      ['ck', { k: 'choice', q: R`Multiply every entry of a matrix by $1000$. What happens to $\kappa_2$?`, o: [
        [R`Unchanged`, true, R`Both singular values scale by 1000; the ratio is the same.`],
        [R`Multiplied by $1000$`, false, R`Only the largest? No: all singular values scale together.`],
        [R`Divided by $1000$`, false, R`The ratio does not move.`]],
        hint: R`$\sigma_i(cA) = |c|\sigma_i(A)$.`, sol: R`$\kappa(cA) = |c|\sigma_{\max}/(|c|\sigma_{\min}) = \kappa(A)$.` }]
    ]},
    { id: 'l7', lv: 4, title: 'Do not square the condition number', goal: 'Explain why forming AᵀA doubles the digits you lose, using κ(AᵀA) = κ(A)².', b: [
      ['p', R`The normal equations are perfect on paper. In floating point they have a flaw: $A^{T}A$ is much worse conditioned than $A$. Its singular values are the squares $\sigma_i^2$, so its condition number is the square of $A$'s.`],
      ['an', R`Photocopying a faint photocopy. Each copy loses contrast; copying twice loses it twice over. Forming $A^{T}A$ is the second copy.`],
      ['rule', 'Squaring', R`If $A = U\Sigma V^{T}$ has full column rank, then $A^{T}A = V\Sigma^{T}\Sigma V^{T}$, so $$\kappa_2(A^{T}A) = \kappa_2(A)^2.$$ Rule of thumb: you lose about $\log_{10}\kappa$ significant digits. Double precision carries about 16. With $\kappa(A) = 10^{8}$, QR or SVD loses about 8 digits; the normal equations lose about 16, which is everything.`],
      ['ex', 'Digits budget', R`A design has $\kappa_2(A) = 10^{5}$.`, [
        R`Normal equations: $\kappa(A^{T}A) = 10^{10}$, so about $10$ digits lost, about $6$ left.`,
        R`QR on $A$ directly: about $5$ digits lost, about $11$ left.`,
        R`The data and the method are the same; only the algorithm changed.`]],
      ['trap', R`Thinking exact dependence and near dependence are the same problem. Exact dependence makes the coefficient family nonunique (a mathematical fact). Near dependence makes a unique answer fragile (a numerical fact). Software that sets tiny singular values to zero ("thresholding") turns the second into the first and changes which solution you get.`],
      ['ck', { k: 'num', q: R`If $\kappa_2(A) = 20$, what is $\kappa_2(A^{T}A)$?`, a: 400, hint: R`Square it.`, sol: R`$20^2 = 400$.`, miss: [[40, R`It squares, it does not double.`]] }],
      ['ck', { k: 'choice', q: R`Your design has $\kappa_2(A) = 10^{9}$ and you need 4 correct digits. Which plan works in double precision?`, o: [
        [R`QR or SVD on $A$`, true, R`About 9 digits lost, about 7 left: enough.`],
        [R`Normal equations $A^{T}A\beta = A^{T}y$`, false, R`$\kappa(A^{T}A) = 10^{18}$ exceeds what 16 digits can hold: the answer can be garbage.`],
        [R`Either; they are algebraically identical`, false, R`Identical in exact arithmetic, not in floating point.`]],
        hint: R`Digits lost ≈ log₁₀κ of the matrix you actually factor.`, sol: R`Factor $A$, not $A^{T}A$.` }]
    ]},
    { id: 'l8', lv: 4, title: 'QR: how software actually solves least squares', goal: 'Solve a least-squares problem with A = QR and back-substitution, and read off the SSE.', b: [
      ['p', R`Factor $A = QR$, where $Q$ is $m\times n$ with <b>orthonormal</b> columns ($Q^{T}Q = I$) and $R$ is $n\times n$ upper triangular. Gram–Schmidt (or the more stable Householder method) produces it. Substituting into the normal equations, the $Q^{T}Q$ cancels and we never form $A^{T}A$.`],
      ['an', R`Before measuring a room, swap your crooked ruler (the columns of $A$) for a set square (orthonormal $Q$). Measurements with a set square do not interfere with each other, so solving becomes reading off numbers one at a time.`],
      ['rule', 'Least squares by QR', R`$$A^{T}A\beta = A^{T}y \iff R^{T}R\beta = R^{T}Q^{T}y \iff R\beta = Q^{T}y$$ (for full column rank, $R$ is invertible). Solve by back-substitution. The minimum SSE is $\|y\|^2 - \|Q^{T}y\|^2$.`],
      ['ex', 'QR on the four-point fit', R`Columns $a_1 = (1,1,1,1)$, $a_2 = (0,1,2,3)$, $y = (1,2,2,5)$.`, [
        R`$q_1 = a_1/2$. Then $q_1^{T}a_2 = 3$, so $a_2 - 3q_1 = (-1.5, -0.5, 0.5, 1.5)$, length $\sqrt 5$; $q_2$ is that over $\sqrt 5$.`,
        R`$R = \begin{bmatrix} 2 & 3 \\ 0 & \sqrt 5 \end{bmatrix}$ and $Q^{T}y = (5,\ 6/\sqrt 5)$.`,
        R`Back-substitute: $\sqrt 5\,\beta_1 = 6/\sqrt 5$ gives $\beta_1 = 1.2$; $2\beta_0 + 3(1.2) = 5$ gives $\beta_0 = 0.7$ ✓ same as chapter 1.`,
        R`SSE $= \|y\|^2 - \|Q^{T}y\|^2 = 34 - (25 + 7.2) = 1.8$ ✓.`]],
      ['trap', R`Using $QQ^{T} = I$. For a tall $Q$, $Q^{T}Q = I$ ($n\times n$) but $QQ^{T}$ is the $m\times m$ projector onto $\operatorname{Col}(A)$, not the identity.`],
      ['ck', { k: 'num', q: R`$A = QR$ with $R = \begin{bmatrix} 2 & 1 \\ 0 & 4 \end{bmatrix}$ and $Q^{T}y = (6, 8)$. What is $\hat\beta_1$ (the first coefficient)?`, a: 2, hint: R`Back-substitute: last row first.`, sol: R`Row 2: $4\beta_2 = 8$, $\beta_2 = 2$. Row 1: $2\beta_1 + 2 = 6$, $\beta_1 = 2$.`, miss: [[3, R`You ignored the $1\cdot\beta_2$ term in row 1.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Ridge regression: trade a little bias for stability', goal: 'Solve the ridge problem and see how it shrinks the fragile directions.', b: [
      ['p', R`<b>Ridge regression</b> adds a penalty on the size of the coefficients: minimise $\|y - A\beta\|^2 + \lambda\|\beta\|^2$ with $\lambda > 0$. The new normal matrix $A^{T}A + \lambda I$ is always invertible, so dependence and near dependence stop being a problem. The price: the fit no longer has the smallest residual.`],
      ['an', R`A leash on the coefficients. Without it, nearly parallel columns let two coefficients run off to $+1000$ and $-1000$ while cancelling each other. The leash makes such runaway pairs expensive.`],
      ['rule', 'Ridge solution and filter factors', R`$$(A^{T}A + \lambda I)\beta_\lambda = A^{T}y, \qquad \beta_\lambda = \sum_i \frac{\sigma_i}{\sigma_i^2 + \lambda}(u_i^{T}y)\,v_i.$$ Compared with least squares ($1/\sigma_i$), each direction is multiplied by the filter factor $\sigma_i^2/(\sigma_i^2 + \lambda)$: near 1 for large $\sigma_i$, near 0 for small. As $\lambda \to 0^{+}$, $\beta_\lambda \to A^{+}y$.`],
      ['ex', 'One column', R`$a = (1, 1)$, $y = (1, 3)$.`, [
        R`Least squares: $\hat\beta = a^{T}y / a^{T}a = 4/2 = 2$.`,
        R`Ridge with $\lambda = 2$: $(a^{T}a + \lambda)\beta = a^{T}y$ gives $\beta = 4/4 = 1$.`,
        R`The shrinkage factor is $a^{T}a/(a^{T}a + \lambda) = 2/4 = 1/2$ ✓.`]],
      ['trap', R`Penalising the intercept. In regression practice the ones column is usually left out of the penalty (or the data is centred first); otherwise the fit depends on where you put the origin of $y$.`],
      ['ck', { k: 'num', q: R`Same $a = (1,1)$, $y = (1,3)$, now $\lambda = 6$. What is $\beta_\lambda$?`, a: 0.5, hint: R`$\beta = a^{T}y / (a^{T}a + \lambda)$.`, sol: R`$4/(2 + 6) = 0.5$.`, miss: [[2, R`That is the unpenalised answer; add $\lambda$ to the denominator.`], [4 / 6, R`Keep $a^{T}a = 2$ in the denominator too: $2 + 6 = 8$.`]] }],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 1 \end{bmatrix}$, $y = 2$, $\lambda = 2$. Solve $(A^{T}A + \lambda I)\beta = A^{T}y$.`, a: [0.5, 0.5], l: ['β₁', 'β₂'], hint: R`$A^{T}A + 2I = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$, $A^{T}y = (2, 2)$. By symmetry $\beta_1 = \beta_2$.`, sol: R`$3b + b = 2$, so $b = 0.5$: $\beta = (0.5, 0.5)$. In general $2/(2 + \lambda)$ each, which tends to the minimum-norm $(1, 1)$ as $\lambda \to 0$.`, miss: [[[1, 1], R`That is the $\lambda \to 0$ limit (minimum norm). With $\lambda = 2$ it shrinks to $(0.5, 0.5)$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Gradient descent secretly picks minimum norm', goal: 'Explain why gradient descent started at zero converges to A⁺y, the basis of implicit regularisation.', b: [
      ['p', R`Modern machine-learning models often have more parameters than data points, so the training loss has infinitely many minimisers. Which one does gradient descent find? For least squares there is an exact answer. Every gradient $-2A^{T}r$ lies in $\operatorname{Row}(A) = \operatorname{Col}(A^{T})$. Starting from $0$, the iterates never leave $\operatorname{Row}(A)$, and the only least-squares solution in $\operatorname{Row}(A)$ is $A^{+}y$.`],
      ['an', R`You can only walk along certain corridors (the row space). The target room has many doors, but only one door opens onto your corridors: the minimum-norm one.`],
      ['rule', 'Implicit bias of gradient descent', R`For $L(\beta) = \|y - A\beta\|^2$ and step $0 \lt \eta \lt 1/\sigma_{\max}^2$, gradient descent from $\beta^{(0)}$ converges to $$A^{+}y + (I - A^{+}A)\beta^{(0)}.$$ From $\beta^{(0)} = 0$ this is the minimum-norm solution. $(I - A^{+}A)$ is the projector onto $\operatorname{Null}(A)$: the part of the start that gradients cannot see.`],
      ['ex', 'One equation, two unknowns', R`$A = \begin{bmatrix} 1 & 1 \end{bmatrix}$, $y = 2$.`, [
        R`Every gradient is a multiple of $A^{T} = (1, 1)$.`,
        R`From $(0,0)$ you move only along $(1,1)$ and stop on $x_1 + x_2 = 2$ at $(1, 1) = A^{+}y$.`,
        R`From $(2, -2)$, which lies in the null direction $(1,-1)$, the null part stays forever: the limit is $(1,1) + (2,-2) = (3, -1)$.`]],
      ['trap', R`Believing "gradient descent finds the minimum" settles which minimum. With many minimisers the start and the algorithm choose. That choice, called implicit regularisation, is one reason over-parameterised networks can still generalise.`],
      ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 1 & 1 \end{bmatrix}$, $y = 2$. Gradient descent starts at $(4, 0)$. Where does it converge?`, a: [3, -1], hint: R`Split $(4,0)$ into a row-space part (along $(1,1)$) and a null part (along $(1,-1)$). Only the null part survives.`, sol: R`$(4,0) = (2,2) + (2,-2)$. The null part $(2,-2)$ survives, so the limit is $(1,1) + (2,-2) = (3, -1)$. Check: $3 + (-1) = 2$ ✓ it solves the equation.`, miss: [[[1, 1], R`That is the limit from zero. From $(4,0)$ the null part $(2,-2)$ is kept.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Weighted least squares', goal: 'Solve AᵀWAβ = AᵀWy when observations deserve different trust.', b: [
      ['p', R`Some measurements are more reliable than others. <b>Weighted least squares</b> multiplies each squared residual by a weight $w_i > 0$ before adding. The natural choice is $w_i = 1/\sigma_i^2$, where $\sigma_i$ is the noise level of observation $i$: precise readings count more.`],
      ['an', R`A committee vote where experts get more votes than guessers. Everyone still speaks, but the final compromise leans toward the reliable voices.`],
      ['rule', 'Weighted normal equations', R`Minimise $\sum_i w_i r_i^2 = r^{T}Wr$ with $W = \operatorname{diag}(w_i)$: $$A^{T}WA\,\beta = A^{T}Wy.$$ Equivalently, scale row $i$ of $A$ and $y$ by $\sqrt{w_i}$ and run ordinary least squares. With a general covariance $\Sigma$ for the noise, $W = \Sigma^{-1}$ (generalised least squares).`],
      ['ex', 'Weighted mean', R`Fit a constant to $y = (2, 4)$ with weights $w = (3, 1)$.`, [
        R`$A = (1, 1)^{T}$, $A^{T}WA = 3 + 1 = 4$, $A^{T}Wy = 6 + 4 = 10$.`,
        R`$\hat\beta = 10/4 = 2.5$, pulled toward the trusted reading $2$.`,
        R`Unweighted would give the plain mean $3$.`]],
      ['trap', R`Putting $\sigma_i$ (or $\sigma_i^2$) as the weight instead of its inverse. Noisier observations must get smaller weights.`],
      ['ck', { k: 'num', q: R`Fit a constant to $y = (1, 5)$ with weights $w = (1, 3)$.`, a: 4, hint: R`Weighted mean: $\sum w_iy_i / \sum w_i$.`, sol: R`$(1 + 15)/4 = 4$.`, miss: [[3, R`That is the unweighted mean.`], [2, R`Weights swapped: the second reading has weight 3.`]] }]
    ]}
  ],
  practice: [
    [2, R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$, $y = (1, 0)$. Find the whole least-squares family, the fitted vector, and the residual.`, R`$A^{T}A$ is singular; row-reduce $[A^{T}A \mid A^{T}y]$.`, R`$A^{T}A = \begin{bmatrix} 5 & 10 \\ 10 & 20 \end{bmatrix}$, $A^{T}y = (1, 2)$, reducing to $\beta_1 + 2\beta_2 = 1/5$. Family $(1/5, 0) + s(-2, 1)$. $\hat y = \frac15(1, 2) = (0.2, 0.4)$ (projection of $y$ onto $(1,2)$), $r = (0.8, -0.4)$, perpendicular to $(1, 2)$ ✓.`],
    [2, R`For the same problem find the minimum-norm solution and check it against $A^{+} = \dfrac{ba^{T}}{\|a\|^2\|b\|^2}$ with $A = ab^{T}$.`, R`Minimum norm is perpendicular to $(-2, 1)$, so it is a multiple of $(1, 2)$.`, R`$x = c(1,2)$ with $c + 4c = 1/5$: $c = 1/25$, $x_* = (1/25, 2/25)$. Rank one: $a = (1,2)$, $b = (1,2)$, $A^{+}y = \frac{b(a^{T}y)}{5\cdot 5} = \frac{(1,2)\cdot 1}{25}$ ✓.`],
    [2, R`Write down $A^{+}$ for $A = \operatorname{diag}(3, 0, -2)$ and give $A^{+}(6, 7, 4)$.`, R`Invert nonzero diagonal entries only.`, R`$A^{+} = \operatorname{diag}(1/3, 0, -1/2)$. $A^{+}(6,7,4) = (2, 0, -2)$.`],
    [3, R`Prove: if $x_* \perp \operatorname{Null}(A)$ and $z \in \operatorname{Null}(A)$, then $\|x_* + z\|^2 = \|x_*\|^2 + \|z\|^2$. Conclude that there is exactly one minimum-norm least-squares solution.`, R`Expand the square; the cross term is $2x_*^{T}z$.`, R`$\|x_* + z\|^2 = \|x_*\|^2 + 2x_*^{T}z + \|z\|^2$ and $x_*^{T}z = 0$. So every other member is strictly longer unless $z = 0$. Existence: project any solution onto $\operatorname{Null}(A)^{\perp} = \operatorname{Row}(A)$; uniqueness: two such members differ by a null vector that is also in the row space, so it is $0$.`],
    [3, R`$A = \begin{bmatrix} 1 & 0 \\ 0 & 0.01 \\ 0 & 0 \end{bmatrix}$. Find $\kappa_2(A)$ and $\kappa_2(A^{T}A)$. Then find $\kappa_2(1000A)$.`, R`Orthogonal columns: singular values are column lengths.`, R`$\sigma = 1, 0.01$, so $\kappa = 100$, $\kappa(A^{T}A) = 10^{4}$, and $\kappa(1000A) = 100$ (scaling does not change it).`],
    [3, R`Columns $(1,1,1,1)$ and $(1,-1,1,-1)$, $y = (3, 1, 5, 3)$. Solve the least-squares problem using orthogonality, and give the SSE.`, R`Orthogonal columns make $A^{T}A$ diagonal.`, R`$A^{T}A = \operatorname{diag}(4, 4)$, $A^{T}y = (12, 4)$, so $\hat\beta = (3, 1)$. $\hat y = (4, 2, 4, 2)$, $r = (-1, -1, 1, 1)$, perpendicular to both columns ✓. SSE $= 4$.`],
    [3, R`$a = (1, 2)$, $y = (3, 1)$. Compute the least-squares and ridge ($\lambda = 5$) coefficients and the shrinkage factor.`, R`$a^{T}a = 5$, $a^{T}y = 5$.`, R`Least squares $5/5 = 1$. Ridge $5/(5 + 5) = 0.5$. Factor $a^{T}a/(a^{T}a + \lambda) = 1/2$.`],
    [4, R`Prove that the normal equations are always consistent by showing $\operatorname{Null}(A^{T}A) = \operatorname{Null}(A)$ and using rank–nullity.`, R`One inclusion is immediate; for the other use $x^{T}A^{T}Ax = \|Ax\|^2$.`, R`$Ax = 0 \Rightarrow A^{T}Ax = 0$. Conversely $A^{T}Ax = 0 \Rightarrow \|Ax\|^2 = 0 \Rightarrow Ax = 0$. Equal null spaces give equal rank $r$ (rank–nullity with $n$ columns). $\operatorname{Col}(A^{T}A) \subseteq \operatorname{Col}(A^{T})$ and both have dimension $r$, so they are equal; $A^{T}y$ lies in it.`],
    [4, R`Using the SVD, show that the ridge solution tends to $A^{+}y$ as $\lambda \to 0^{+}$, even when $A$ is rank deficient.`, R`Write $\beta_\lambda = \sum_i \frac{\sigma_i}{\sigma_i^2 + \lambda}(u_i^{T}y)v_i$ over all $i$.`, R`For $\sigma_i > 0$: $\sigma_i/(\sigma_i^2 + \lambda) \to 1/\sigma_i$. For $\sigma_i = 0$: the coefficient is $0$ for every $\lambda$. The limit is $\sum_{\sigma_i > 0}\frac{u_i^{T}y}{\sigma_i}v_i = V\Sigma^{+}U^{T}y = A^{+}y$.`],
    [4, R`Prove that gradient descent on $\|y - A\beta\|^2$ with a small enough step converges to $A^{+}y + (I - A^{+}A)\beta^{(0)}$. Which part of the start is forgotten, and which is kept?`, R`Decompose $\beta^{(k)}$ into row-space and null-space parts. The update $\beta \leftarrow \beta + 2\eta A^{T}(y - A\beta)$ only changes the row-space part.`, R`The null part never changes (updates lie in $\operatorname{Row}(A)$, and $A$ ignores the null part). On the row space, in SVD coordinates, each component $c_i$ obeys $c_i \leftarrow c_i + 2\eta\sigma_i(u_i^{T}y - \sigma_ic_i)$, a contraction toward $u_i^{T}y/\sigma_i$ when $0 \lt \eta \lt 1/\sigma_i^2$. So the row part tends to $A^{+}y$ and the null part $(I - A^{+}A)\beta^{(0)}$ is kept. Forgotten: the row-space part of the start.`]
  ]
});
}
