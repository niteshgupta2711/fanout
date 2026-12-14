{
COURSE.push({
id: "c4", num: "3.4", title: "Matrix invertibility",
blurb: "The undo button for a matrix: when it exists, how to compute it, its rules, and why computers avoid it.",
lessons: [
{ id: "l1", lv: 1, title: "Multiplying matrices, and the identity", goal: "Multiply two matrices and know what the identity matrix does.", b: [
 ["rule", "Matrix times matrix", R`Entry $(i, j)$ of $AB$ is row $i$ of $A$ dotted with column $j$ of $B$: $$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}\begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1\cdot5 + 2\cdot7 & 1\cdot6 + 2\cdot8 \\ 3\cdot5 + 4\cdot7 & 3\cdot6 + 4\cdot8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}$$ $AB$ means "do $B$ first, then $A$". Order matters: usually $AB \neq BA$.`],
 ["rule", "The identity matrix", R`$I$ has 1 on the diagonal and 0 everywhere else. It is the "do nothing" matrix: $I\mathbf x = \mathbf x$ and $AI = IA = A$.`],
 ["an", R`Matrices are actions, like "rotate" or "stretch". Multiplying them chains the actions. $I$ is the action "stand still", the matrix version of the number 1.`],
 ["ck", { k: "vec", q: R`Compute $\begin{bmatrix} 2 & 0 \\ 1 & 3 \end{bmatrix}\begin{bmatrix} 1 & 4 \\ -1 & 2 \end{bmatrix}$ and enter its four entries row by row.`, a: [2, 8, -2, 10], l: ["row 1, col 1", "row 1, col 2", "row 2, col 1", "row 2, col 2"],
   hint: R`Entry $(2,1)$: row 2 of the left matrix $(1, 3)$ dotted with column 1 of the right $(1, -1)$.`,
   sol: R`$(2\cdot1 + 0,\ 2\cdot4 + 0;\ 1 - 3,\ 4 + 6) = \begin{bmatrix} 2 & 8 \\ -2 & 10 \end{bmatrix}$.`,
   miss: [[[2, 0, -1, 6], R`That multiplies entry by entry. Use row times column.`]] }]
]},
{ id: "l2", lv: 1, title: "The inverse: an undo button", goal: "Know what an inverse is, and invert any 2 by 2 matrix.", b: [
 ["rule", "Definition", R`$A^{-1}$ is the matrix with $$A^{-1}A = AA^{-1} = I$$ Only square matrices can have one, and only if $\det A \neq 0$. If it exists, it is unique.`],
 ["an", R`If $A$ is "turn left 30° and double in size", then $A^{-1}$ is "halve in size and turn right 30°". Doing one then the other gets you back where you started.`],
 ["rule", "The 2 by 2 formula", R`$$\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$$ Swap the diagonal, negate the other two, divide by the determinant.`],
 ["ex", "Using the formula", R`Invert $A = \begin{bmatrix} 4 & 7 \\ 2 & 6 \end{bmatrix}$.`, [
   R`$\det A = 24 - 14 = 10$, not zero, so the inverse exists.`,
   R`Swap $4$ and $6$, negate $7$ and $2$: $\begin{bmatrix} 6 & -7 \\ -2 & 4 \end{bmatrix}$.`,
   R`Divide by 10: $A^{-1} = \begin{bmatrix} 0.6 & -0.7 \\ -0.2 & 0.4 \end{bmatrix}$.`,
   R`Check one entry of $AA^{-1}$: row 1 times column 1 $= 4(0.6) + 7(-0.2) = 2.4 - 1.4 = 1$ ✓`]],
 ["trap", R`Inverting each entry ($1/a$, $1/b$, ...). That is not the inverse. Always use the formula and check $AA^{-1} = I$.`],
 ["ck", { k: "vec", q: R`Invert $\begin{bmatrix} 3 & 1 \\ 5 & 2 \end{bmatrix}$ and enter the four entries row by row.`, a: [2, -1, -5, 3], l: ["row 1, col 1", "row 1, col 2", "row 2, col 1", "row 2, col 2"],
   hint: R`$\det = 6 - 5 = 1$, so you only need to swap and negate.`,
   sol: R`$\dfrac11\begin{bmatrix} 2 & -1 \\ -5 & 3 \end{bmatrix}$. Check: $3\cdot2 + 1\cdot(-5) = 1$ ✓`,
   miss: [[[3, -1, -5, 2], R`Swap the two diagonal entries, 3 and 2.`], [[2, 1, 5, 3], R`Negate the off-diagonal entries.`]] }]
]},
{ id: "l3", lv: 2, title: "Solving Ax = b with the inverse", goal: "Use the inverse to solve a system, and read the columns of the inverse.", b: [
 ["rule", "One line", R`Multiply both sides of $A\mathbf x = \mathbf b$ on the left by $A^{-1}$: $$\mathbf x = A^{-1}\mathbf b$$ One inverse solves the system for every right side $\mathbf b$.`],
 ["p", R`Column $j$ of $A^{-1}$ is the solution of $A\mathbf x = \mathbf e_j$, where $\mathbf e_j$ is column $j$ of $I$. That is why Gauss–Jordan (next lesson) solves all of them at once.`],
 ["ex", "Solving with the inverse", R`Solve $3x + y = 4,\ 5x + 2y = 7$.`, [
   R`$A^{-1} = \begin{bmatrix} 2 & -1 \\ -5 & 3 \end{bmatrix}$ from the last lesson.`,
   R`$\mathbf x = A^{-1}\mathbf b = (2\cdot4 - 1\cdot7,\ -5\cdot4 + 3\cdot7) = (1, 1)$.`,
   R`Check: $3 + 1 = 4$ ✓ and $5 + 2 = 7$ ✓`]],
 ["trap", R`Writing $\mathbf x = \mathbf b A^{-1}$. The inverse goes on the <b>left</b> of $\mathbf b$, because it was on the left of $\mathbf x$.`],
 ["ck", { k: "vec", q: R`Same matrix. Solve $3x + y = 0,\ 5x + 2y = 1$.`, a: [-1, 3], l: ["x", "y"],
   hint: R`$\mathbf b = (0, 1)$ picks out column 2 of $A^{-1}$.`,
   sol: R`$A^{-1}(0, 1) = $ column 2 $= (-1, 3)$. Check: $-3 + 3 = 0$ ✓, $-5 + 6 = 1$ ✓`,
   miss: [[[-5, 3], R`That is row 2. You want column 2 of $A^{-1}$.`]] }]
]},
{ id: "l4", lv: 2, title: "Gauss–Jordan: inverting any size", goal: "Invert a 3 by 3 matrix by row reducing [A | I].", b: [
 ["rule", "The method", R`Write $[A \mid I]$ and row reduce until the left half is $I$. The right half is then $A^{-1}$: $$[A \mid I] \longrightarrow [I \mid A^{-1}]$$ If a zero row appears on the left, $A$ is singular and has no inverse.`],
 ["an", R`Every row move you make is recorded on the right half, like footprints. When $A$ has been walked all the way back to $I$, the footprints spell out the route that undoes $A$.`],
 ["ex", "A 3 by 3 inverse", R`Invert $A = \begin{bmatrix} 1 & 1 & 0 \\ 0 & 1 & 1 \\ 1 & 0 & 1 \end{bmatrix}$.`, [
   R`$R_3 - R_1$: $(0, -1, 1 \mid -1, 0, 1)$. Then $R_3 + R_2$: $(0, 0, 2 \mid -1, 1, 1)$.`,
   R`$R_3 \div 2$: $(0, 0, 1 \mid -\tfrac12, \tfrac12, \tfrac12)$.`,
   R`$R_2 - R_3$: $(0, 1, 0 \mid \tfrac12, \tfrac12, -\tfrac12)$. Then $R_1 - R_2$: $(1, 0, 0 \mid \tfrac12, -\tfrac12, \tfrac12)$.`,
   R`$A^{-1} = \dfrac12\begin{bmatrix} 1 & -1 & 1 \\ 1 & 1 & -1 \\ -1 & 1 & 1 \end{bmatrix}$. Check row 1 of $A$ times column 1: $\tfrac12(1 + 1 + 0) = 1$ ✓`]],
 ["ck", { k: "vec", q: R`Find the first column of the inverse of $\begin{bmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ -1 & 3 & 1 \end{bmatrix}$.`, a: [1, -2, 7], l: ["row 1", "row 2", "row 3"],
   hint: R`Solve $A\mathbf x = (1, 0, 0)$ from the top down: the matrix is lower triangular.`,
   sol: R`$x_1 = 1$. $2x_1 + x_2 = 0 \Rightarrow x_2 = -2$. $-x_1 + 3x_2 + x_3 = 0 \Rightarrow x_3 = 1 + 6 = 7$. First column $(1, -2, 7)$.`,
   miss: [[[1, -2, 1], R`Row 3: $-1 + 3(-2) + x_3 = 0$, so $x_3 = 7$.`]] }]
]},
{ id: "l5", lv: 2, title: "The rules of inverses", goal: "Invert products, transposes and multiples correctly.", b: [
 ["rule", "Rules", R`$$(AB)^{-1} = B^{-1}A^{-1} \qquad (A^{\mathsf T})^{-1} = (A^{-1})^{\mathsf T}$$ $$(kA)^{-1} = \tfrac1k A^{-1} \qquad (A^{-1})^{-1} = A$$`],
 ["an", R`Socks and shoes. You put on socks, then shoes. To undo it you take off the shoes first, then the socks. Undoing a chain of actions reverses the order.`],
 ["trap", R`$(AB)^{-1} = A^{-1}B^{-1}$ is wrong (the order must flip). $(A + B)^{-1} = A^{-1} + B^{-1}$ is wrong too: there is no simple rule for sums.`],
 ["ex", "Why the order flips", R`Show that $B^{-1}A^{-1}$ really undoes $AB$.`, [
   R`$(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1}$ by regrouping.`,
   R`$= AIA^{-1} = AA^{-1} = I$ ✓`]],
 ["ck", { k: "vec", q: R`$A^{-1} = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$ and $B^{-1} = \begin{bmatrix} 1 & 0 \\ 3 & 1 \end{bmatrix}$. Find $(AB)^{-1}$, row by row.`, a: [1, 2, 3, 7], l: ["row 1, col 1", "row 1, col 2", "row 2, col 1", "row 2, col 2"],
   hint: R`$(AB)^{-1} = B^{-1}A^{-1}$: put $B^{-1}$ on the left.`,
   sol: R`$B^{-1}A^{-1} = \begin{bmatrix} 1 & 0 \\ 3 & 1 \end{bmatrix}\begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix} = \begin{bmatrix} 1 & 2 \\ 3 & 7 \end{bmatrix}$.`,
   miss: [[[7, 2, 3, 1], R`That is $A^{-1}B^{-1}$. The order must be reversed: $B^{-1}A^{-1}$.`]] }]
]},
{ id: "l6", lv: 3, title: "When there is no inverse", goal: "Recognise singular matrices quickly, by several different tests.", b: [
 ["rule", "Equivalent tests for 'no inverse'", R`A square matrix $A$ has no inverse exactly when any one of these holds:<br>• $\det A = 0$<br>• some nonzero $\mathbf x$ has $A\mathbf x = \mathbf 0$<br>• the columns (or rows) are dependent<br>• row reduction gives a zero row<br>• $\operatorname{rank} A \lt n$`],
 ["an", R`If $A$ sends a nonzero $\mathbf x$ to $\mathbf 0$, it also sends $\mathbf 0$ to $\mathbf 0$. Two different inputs, one output: an undo button would not know which one to return.`],
 ["ex", "Three quick verdicts", R`Which of these are invertible: $\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$, $\begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \\ 4 & 5 & 6 \end{bmatrix}$, $\begin{bmatrix} 2 & 0 \\ 0 & 5 \end{bmatrix}$?`, [
   R`First: row 2 $= 2\times$ row 1, so it is singular.`,
   R`Second: a zero row, so it is singular.`,
   R`Third: diagonal with nonzero entries, $\det = 10$. Invertible, with inverse $\begin{bmatrix} \tfrac12 & 0 \\ 0 & \tfrac15 \end{bmatrix}$.`]],
 ["ck", { k: "choice", q: R`$A$ is $3\times3$ and $A\begin{bmatrix} 1 \\ -1 \\ 2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 0 \end{bmatrix}$. What follows?`, o: [
   [R`$A$ has no inverse`, true, R`A nonzero vector goes to $\mathbf 0$, so $A$ cannot be undone.`],
   [R`$A$ is the zero matrix`, false, R`Many nonzero matrices send this one vector to zero.`],
   [R`Nothing: it depends on $A$`, false, R`One nonzero solution of $A\mathbf x = \mathbf 0$ is enough to make $A$ singular.`]],
   hint: R`Which test does a nonzero solution of $A\mathbf x = \mathbf 0$ trigger?`,
   sol: R`$A\mathbf x = \mathbf 0$ with $\mathbf x \neq \mathbf 0$ means the columns are dependent: column 1 $-$ column 2 $+ 2\cdot$column 3 $= \mathbf 0$. So $\det A = 0$ and $A$ is singular.` }]
]},
{ id: "l7", lv: 3, title: "The adjugate formula", goal: "Find a single entry of an inverse with cofactors.", b: [
 ["rule", "Inverse from cofactors", R`$$A^{-1} = \frac{1}{\det A}\operatorname{adj}A, \qquad \operatorname{adj}A = C^{\mathsf T}$$ where $C$ is the matrix of cofactors $C_{ij}$ from chapter 3.2. Note the transpose: $$(A^{-1})_{ij} = \frac{C_{ji}}{\det A}$$ The $2\times2$ formula is this rule for $n = 2$.`],
 ["an", R`For a whole inverse, Gauss–Jordan is faster. The adjugate shines when you need just one entry, or a formula with letters in it.`],
 ["ex", "One entry of a 3 by 3 inverse", R`For $A = \begin{bmatrix} 2 & 1 & 0 \\ 1 & 3 & 1 \\ 0 & 1 & 2 \end{bmatrix}$ ($\det A = 8$), find entry $(1, 3)$ of $A^{-1}$.`, [
   R`$(A^{-1})_{13} = C_{31}/\det A$: note the swapped indices.`,
   R`$C_{31} = (+1)\begin{vmatrix} 1 & 0 \\ 3 & 1 \end{vmatrix} = 1$ (delete row 3 and column 1).`,
   R`$(A^{-1})_{13} = 1/8$.`]],
 ["trap", R`Forgetting the transpose. Entry $(i, j)$ of the inverse uses cofactor $C_{ji}$. (For this symmetric $A$ it makes no difference, but in general it does.)`],
 ["ck", { k: "num", q: R`Same $A$. Find entry $(2, 2)$ of $A^{-1}$.`, a: 0.5,
   hint: R`$C_{22}$: delete row 2 and column 2, sign $+$.`,
   sol: R`$C_{22} = \begin{vmatrix} 2 & 0 \\ 0 & 2 \end{vmatrix} = 4$, so $(A^{-1})_{22} = 4/8 = 1/2$.`,
   miss: [[4, R`Divide the cofactor by $\det A = 8$.`]] }]
]},
{ id: "l8", lv: 3, title: "Row moves are matrices", goal: "Write each row operation as an elementary matrix and invert it.", b: [
 ["rule", "Elementary matrices", R`Doing one row move to $I$ gives an <b>elementary matrix</b> $E$. Multiplying $EA$ does that same move to $A$. Every $E$ is invertible, and $E^{-1}$ is the opposite move:<br>• swap rows $i, j$ ↔ swap them back<br>• multiply row $i$ by $k$ ↔ multiply it by $1/k$<br>• add $k\times$ row $j$ to row $i$ ↔ subtract $k\times$ row $j$`],
 ["p", R`Gauss–Jordan reduces $A$ to $I$ with moves $E_m\cdots E_2E_1A = I$. So $A^{-1} = E_m\cdots E_2E_1$: every invertible matrix is a product of elementary matrices.`],
 ["ex", "A move and its undo", R`$E = \begin{bmatrix} 1 & 0 \\ 3 & 1 \end{bmatrix}$. What does it do, and what is $E^{-1}$?`, [
   R`It is $I$ with $3\times$row 1 added to row 2, so $EA$ adds $3\times$row 1 of $A$ to row 2.`,
   R`The undo subtracts it again: $E^{-1} = \begin{bmatrix} 1 & 0 \\ -3 & 1 \end{bmatrix}$. Check: $EE^{-1} = I$ ✓`]],
 ["ck", { k: "choice", q: R`What is the inverse of $E = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & -4 & 1 \end{bmatrix}$?`, o: [
   [R`$\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 4 & 1 \end{bmatrix}$`, true, R`$E$ subtracts $4\times$row 2 from row 3; the undo adds it back.`],
   [R`$\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & -\tfrac14 & 1 \end{bmatrix}$`, false, R`The inverse of "add $k$ times" is "add $-k$ times", not $1/k$.`],
   [R`$\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & -4 \\ 0 & 0 & 1 \end{bmatrix}$`, false, R`That is the transpose, a different move (it changes row 2, not row 3).`]],
   hint: R`What row move does $E$ make? Undo it.`,
   sol: R`$E$ is "row 3 minus 4 times row 2". Its inverse is "row 3 plus 4 times row 2".` }]
]},
{ id: "l9", lv: 3, title: "Inverses you can write down at once", goal: "Invert diagonal, orthogonal and block-diagonal matrices without any work.", b: [
 ["rule", "Diagonal", R`$$\begin{bmatrix} d_1 & & \\ & \ddots & \\ & & d_n\end{bmatrix}^{-1} = \begin{bmatrix} 1/d_1 & & \\ & \ddots & \\ & & 1/d_n\end{bmatrix}$$ provided every $d_i \neq 0$.`],
 ["rule", "Orthogonal (rotations and reflections)", R`If the columns are unit length and mutually perpendicular, $Q^{\mathsf T}Q = I$, so $$Q^{-1} = Q^{\mathsf T}$$ A rotation by $\theta$ is undone by the rotation by $-\theta$, which is its transpose.`],
 ["rule", "Triangular and block diagonal", R`The inverse of an upper (lower) triangular matrix is upper (lower) triangular. A block diagonal matrix is inverted block by block.`],
 ["ck", { k: "vec", q: R`Invert $Q = \begin{bmatrix} 0.6 & -0.8 \\ 0.8 & 0.6 \end{bmatrix}$, row by row.`, a: [0.6, 0.8, -0.8, 0.6], l: ["row 1, col 1", "row 1, col 2", "row 2, col 1", "row 2, col 2"],
   hint: R`Check the columns: unit length and perpendicular? Then transpose.`,
   sol: R`$0.36 + 0.64 = 1$ and $0.6(-0.8) + 0.8(0.6) = 0$, so $Q$ is a rotation and $Q^{-1} = Q^{\mathsf T} = \begin{bmatrix} 0.6 & 0.8 \\ -0.8 & 0.6 \end{bmatrix}$.` }]
]},
{ id: "l10", lv: 4, title: "Matrix equations and polynomial tricks", goal: "Solve for an unknown matrix, and find inverses from an equation the matrix satisfies.", b: [
 ["rule", "Solving for a matrix", R`Multiply by inverses on the correct side: $$AX = C \Rightarrow X = A^{-1}C \qquad XA = C \Rightarrow X = CA^{-1}$$ $$AXB = C \Rightarrow X = A^{-1}CB^{-1}$$ You cannot "divide by $A$": left and right are different.`],
 ["rule", "Inverse from a polynomial", R`If $A$ satisfies an equation like $A^2 - 3A + 2I = 0$, rearrange to $A(\text{something}) = I$: $$A(3I - A) = 2I \Rightarrow A^{-1} = \tfrac12(3I - A)$$`],
 ["ex", "A polynomial trick", R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ satisfies $A^2 = 2A + 3I$. Find $A^{-1}$.`, [
   R`Rearrange: $A^2 - 2A = 3I$, so $A(A - 2I) = 3I$.`,
   R`So $A^{-1} = \tfrac13(A - 2I) = \tfrac13\begin{bmatrix} -1 & 2 \\ 2 & -1 \end{bmatrix}$.`,
   R`Check with the formula: $\det A = -3$, so $A^{-1} = -\tfrac13\begin{bmatrix} 1 & -2 \\ -2 & 1 \end{bmatrix}$, the same ✓`]],
 ["ck", { k: "vec", q: R`Solve $XA = B$ for $X$, with $A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ and $B = \begin{bmatrix} 2 & 3 \\ 1 & 4 \end{bmatrix}$. Enter $X$ row by row.`, a: [2, 1, 1, 3], l: ["row 1, col 1", "row 1, col 2", "row 2, col 1", "row 2, col 2"],
   hint: R`$X = BA^{-1}$, with $A^{-1} = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}$ on the right.`,
   sol: R`$BA^{-1} = \begin{bmatrix} 2 & -2 + 3 \\ 1 & -1 + 4 \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}$. Check: $XA = \begin{bmatrix} 2 & 3 \\ 1 & 4 \end{bmatrix}$ ✓`,
   miss: [[[1, -1, 1, 3], R`That is $A^{-1}B$. For $XA = B$, the inverse goes on the right: $X = BA^{-1}$.`]] }]
]},
{ id: "l11", lv: 4, title: "Inverses on a computer, and in machine learning", goal: "Know why software avoids computing inverses, and how regularisation makes them safe.", b: [
 ["p", R`On paper, $\mathbf x = A^{-1}\mathbf b$ is neat. In code, forming $A^{-1}$ is slower and less accurate than solving $A\mathbf x = \mathbf b$ directly by elimination (an LU factorisation). Libraries call this "solve", not "inverse".`],
 ["rule", "Ill-conditioning", R`If $A$ is close to singular (huge condition number), small rounding errors in $\mathbf b$ or $A$ become large errors in $\mathbf x$. An inverse may exist on paper and still be useless in floating point.`],
 ["rule", "Ridge regression", R`Least squares needs $(A^{\mathsf T}A)^{-1}$, which fails when features are dependent. Adding $\lambda I$ fixes it: $$\mathbf x = (A^{\mathsf T}A + \lambda I)^{-1}A^{\mathsf T}\mathbf b, \qquad \lambda > 0$$ $A^{\mathsf T}A + \lambda I$ is <b>always</b> invertible, because $\mathbf x^{\mathsf T}(A^{\mathsf T}A + \lambda I)\mathbf x = \|A\mathbf x\|^2 + \lambda\|\mathbf x\|^2 > 0$ for every $\mathbf x \neq \mathbf 0$.`],
 ["ex", "Fixing a singular matrix", R`Two identical features give $A^{\mathsf T}A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$. What does $\lambda = 0.1$ do?`, [
   R`$\det\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} = 0$: no inverse.`,
   R`$\begin{bmatrix} 1.1 & 1 \\ 1 & 1.1 \end{bmatrix}$ has $\det = 1.21 - 1 = 0.21 \neq 0$: invertible.`]],
 ["ck", { k: "choice", q: R`Which is the best way to compute $\mathbf x$ from $A\mathbf x = \mathbf b$ in code, for a large invertible $A$?`, o: [
   [R`Call a linear solver (elimination / LU) on $A$ and $\mathbf b$`, true, R`Faster and more accurate than building the inverse.`],
   [R`Compute $A^{-1}$, then multiply by $\mathbf b$`, false, R`It works, but costs more and loses accuracy.`],
   [R`Use Cramer's rule`, false, R`Needs $n + 1$ determinants: far too slow for large $n$.`]],
   hint: R`Think about cost and rounding error.`,
   sol: R`Solve directly with elimination (LU). Forming $A^{-1}$ is only worth it if you truly need the inverse matrix itself.` }]
]}
],
practice: [
 [1, R`Invert $\begin{bmatrix} 5 & 2 \\ 2 & 1 \end{bmatrix}$.`, R`$\det = 5 - 4$.`, R`$\det = 1$, so $A^{-1} = \begin{bmatrix} 1 & -2 \\ -2 & 5 \end{bmatrix}$.`],
 [1, R`Is $\begin{bmatrix} 6 & 4 \\ 9 & 6 \end{bmatrix}$ invertible?`, R`Compute the determinant.`, R`$36 - 36 = 0$. No: row 2 is $1.5\times$ row 1.`],
 [2, R`Use the inverse from Q1 to solve $5x + 2y = 3,\ 2x + y = 1$.`, R`$\mathbf x = A^{-1}\mathbf b$.`, R`$(1\cdot3 - 2\cdot1,\ -2\cdot3 + 5\cdot1) = (1, -1)$. Check: $5 - 2 = 3$ ✓`],
 [2, R`Invert $\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 4 \\ 0 & 0 & 1 \end{bmatrix}$.`, R`Gauss–Jordan from the bottom up; the answer is upper triangular.`, R`$\begin{bmatrix} 1 & -2 & 5 \\ 0 & 1 & -4 \\ 0 & 0 & 1 \end{bmatrix}$. Check row 1 times column 3: $5 - 8 + 3 = 0$ ✓`],
 [3, R`For which $k$ is $\begin{bmatrix} 1 & k & 0 \\ 0 & 1 & k \\ k & 0 & 1 \end{bmatrix}$ not invertible (real $k$)?`, R`Expand along row 1.`, R`$\det = 1(1) - k(0 - k^2) + 0 = 1 + k^3$. Zero only at $k = -1$.`],
 [3, R`Simplify $(A^{\mathsf T}B)^{-1}$ in terms of $A^{-1}$ and $B^{-1}$.`, R`Reverse the order, then use $(A^{\mathsf T})^{-1} = (A^{-1})^{\mathsf T}$.`, R`$(A^{\mathsf T}B)^{-1} = B^{-1}(A^{\mathsf T})^{-1} = B^{-1}(A^{-1})^{\mathsf T}$.`],
 [3, R`If $A^{-1} = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}$, find $A$.`, R`$A = (A^{-1})^{-1}$.`, R`$\det = 1$, so $A = \begin{bmatrix} 1 & -1 \\ -1 & 2 \end{bmatrix}$.`],
 [4, R`$A$ satisfies $A^3 = 0$. Show that $I - A$ is invertible and find its inverse.`, R`Think of $1/(1 - x) = 1 + x + x^2 + \cdots$`, R`$(I - A)(I + A + A^2) = I - A^3 = I$. So $(I - A)^{-1} = I + A + A^2$.`],
 [4, R`Solve $AXB = C$ for $X$ with $A = \begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}$, $B = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$, $C = \begin{bmatrix} 2 & 4 \\ 1 & 3 \end{bmatrix}$.`, R`$X = A^{-1}CB^{-1}$.`, R`$A^{-1}C = \begin{bmatrix} 1 & 2 \\ 1 & 3 \end{bmatrix}$. $B^{-1} = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}$, so $X = \begin{bmatrix} 1 & 1 \\ 1 & 2 \end{bmatrix}$. Check: $AXB = \begin{bmatrix} 2 & 2 \\ 1 & 2 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 0 & 1\end{bmatrix} = \begin{bmatrix} 2 & 4 \\ 1 & 3 \end{bmatrix}$ ✓`],
 [4, R`Prove that $A^{\mathsf T}A$ is invertible exactly when the columns of $A$ are independent.`, R`Suppose $A^{\mathsf T}A\mathbf x = \mathbf 0$ and multiply by $\mathbf x^{\mathsf T}$.`, R`$\mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x = \|A\mathbf x\|^2 = 0$, so $A\mathbf x = \mathbf 0$. With independent columns this forces $\mathbf x = \mathbf 0$, so $A^{\mathsf T}A$ is invertible. Conversely, if $A\mathbf x = \mathbf 0$ for some $\mathbf x \neq \mathbf 0$, then $A^{\mathsf T}A\mathbf x = \mathbf 0$ too, so it is singular.`]
]
});
}
