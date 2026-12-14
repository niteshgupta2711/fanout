{
COURSE.push({
  id: 'c3', num: '3', title: 'Bases and coordinates',
  blurb: 'Find the fewest vectors that build a space, give every vector its own coordinates, and translate coordinates between two bases.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A basis: enough and nothing extra', goal: 'Check both basis conditions: spanning and independent.', b: [
 ['p', R`A <b>basis</b> of a subspace $H$ is a set of vectors in $H$ that (1) spans $H$, so every vector of $H$ can be built, and (2) is independent, so no vector is wasted. Spanning without independence has passengers; independence without spanning leaves gaps.`],
 ['an', R`A box of LEGO brick types. A basis is a set of brick types that can build every model in the catalogue ($H$), with no type that could be assembled from the others. Remove a type and some model becomes impossible; add one and it is redundant.`],
 ['rule', 'Basis', R`$$\operatorname{span}(\mathcal B) = H \qquad\text{and}\qquad \mathcal B \text{ is linearly independent}$$ The <b>standard basis</b> of $\mathbb R^n$ is $\mathbf e_1 = (1,0,\dots,0),\ \dots,\ \mathbf e_n = (0,\dots,0,1)$. A space has many different bases.`],
 ['viz', 'span2d', 'These two arrows are a basis of ℝ²: independent, and they span the whole plane. Use the presets to see sets that fail one condition.', { a: [1, 1], b: [1, -1] }],
 ['ex', 'Three candidates for ℝ²', R`Which are bases of $\mathbb R^2$: $\{(1,1),(1,-1)\}$, $\{(1,1),(1,-1),(2,0)\}$, $\{(1,1)\}$?`, [
   R`$\{(1,1),(1,-1)\}$: not parallel, so independent; 2 pivots in a $2\times2$, so spanning ✓ basis.`,
   R`$\{(1,1),(1,-1),(2,0)\}$: spans $\mathbb R^2$, but 3 vectors in $\mathbb R^2$ are dependent ($(2,0) = (1,1)+(1,-1)$) ✗.`,
   R`$\{(1,1)\}$: independent, but spans only a line ✗.`]],
 ['trap', R`Thinking a space has one "true" basis. $\{(1,0),(0,1)\}$, $\{(1,1),(1,-1)\}$ and $\{(3,1),(1,2)\}$ are all bases of $\mathbb R^2$. What they share is their size.`],
 ['ck', { k: 'choice', q: R`Which set is a basis of $\mathbb R^2$?`, o: [
   [R`$\{(3,1),\ (1,2)\}$`, true, R`Right: $3\cdot2 - 1\cdot1 = 5 \ne 0$, so independent and spanning.`],
   [R`$\{(2,1),\ (4,2)\}$`, false, R`Parallel, so dependent, and they span only a line.`],
   [R`$\{(1,0),\ (0,1),\ (1,1)\}$`, false, R`It spans, but three vectors in $\mathbb R^2$ are dependent.`],
   [R`$\{(0,0),\ (1,0)\}$`, false, R`Any set containing $\mathbf 0$ is dependent.`]],
   hint: R`Two vectors in $\mathbb R^2$, not parallel.`, sol: R`$\{(3,1),(1,2)\}$: not parallel, so it is independent and spans $\mathbb R^2$.` }]
]},
{ id: 'l2', lv: 1, title: 'Trimming a spanning set to a basis', goal: 'Remove redundant vectors from a spanning set without shrinking its span.', b: [
 ['p', R`If one vector in a spanning set is a combination of the others, you can delete it and the span does not change: anything it helped build can be built by substituting its recipe. Repeat until the set is independent. What is left is a basis.`],
 ['an', R`Pruning a recipe book. If one recipe is just two other recipes mixed, throw that page out: you can still cook every dish.`],
 ['rule', 'Spanning set theorem', R`If $\mathbf v_j \in \operatorname{span}$ of the other vectors, then $$\operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\} = \operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\} \text{ without } \mathbf v_j.$$ Every finite spanning set of $H \ne \{\mathbf 0\}$ contains a basis of $H$.`],
 ['ex', 'Prune to a basis', R`$H = \operatorname{span}\{(1,2),\ (2,4),\ (0,1)\}$. Find a basis.`, [
   R`$(2,4) = 2(1,2)$ is redundant: delete it. $H = \operatorname{span}\{(1,2),(0,1)\}$.`,
   R`$(1,2)$ and $(0,1)$ are not parallel: independent.`,
   R`So $\{(1,2),(0,1)\}$ is a basis of $H$, and $H = \mathbb R^2$ ✓.`]],
 ['trap', R`Deleting just any vector from a dependent set. Only a vector that is a combination of the others can go. In $\{(1,0),(2,0),(0,1)\}$, deleting $(0,1)$ shrinks the span from the plane to a line.`],
 ['ck', { k: 'choice', q: R`From $\{(1,0,0),\ (0,1,0),\ (1,1,0),\ (0,0,1)\}$, which vector can be removed without changing the span?`, o: [
   [R`$(1,1,0)$`, true, R`Right: $(1,1,0) = (1,0,0) + (0,1,0)$.`],
   [R`$(0,0,1)$`, false, R`It is the only vector with a nonzero third entry; without it, nothing reaches $z \ne 0$.`],
   [R`None: all four are needed`, false, R`Four vectors in $\mathbb R^3$ are dependent, so at least one is redundant.`]],
   hint: R`Which vector is the sum of two others?`, sol: R`$(1,1,0) = (1,0,0) + (0,1,0)$, so it is redundant.` }]
]},
{ id: 'l3', lv: 2, title: 'A basis for Col(A): the original pivot columns', goal: 'Choose a basis of the column space from the pivot columns of the original matrix.', b: [
 ['p', R`Row reduce $A$ to find which columns have pivots. Then take <b>those columns from the original $A$</b>. They form a basis of $\operatorname{Col}(A)$. Row operations keep every linear relation among the columns, so they tell you <b>which</b> columns are independent, but they move the columns themselves.`],
 ['an', R`Row reduction is a detective's notebook. It tells you which suspects are the real ones, but you arrest the real people (original columns), not the sketches in the notebook (RREF columns).`],
 ['rule', 'Original pivot columns', R`$$\operatorname{Col}(A) = \operatorname{span}\{\mathbf a_{p_1},\dots,\mathbf a_{p_k}\}$$ where $p_1,\dots,p_k$ are the pivot columns found by row reduction, and $\mathbf a_{p_i}$ are columns of the <b>original</b> $A$.`],
 ['viz', 'rreflab', 'Run all. Pivots land in columns 1 and 3, so the basis of Col(A) is original columns 1 and 3. The lab also shows how columns 2 and 4 are built from them.', { A: '1 2 0 1; 2 4 1 4; 3 6 1 5' }],
 ['ex', 'Pick the right columns', R`$A = \begin{bmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 4 \\ 3 & 6 & 1 & 5 \end{bmatrix}$. Find a basis of $\operatorname{Col}(A)$.`, [
   R`$R_2 - 2R_1$ and $R_3 - 3R_1$ give rows $(0,0,1,2)$ and $(0,0,1,2)$; then $R_3 - R_2$ gives a zero row.`,
   R`RREF: $\begin{bmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}$. Pivot columns: 1 and 3.`,
   R`Basis of $\operatorname{Col}(A)$: $(1,2,3)$ and $(0,1,1)$, from the original $A$ ✓.`]],
 ['trap', R`Using the RREF columns $(1,0,0)$ and $(0,1,0)$. Here $(1,0,0)$ is not even in $\operatorname{Col}(A)$: $a(1,2,3) + b(0,1,1) = (1,0,0)$ needs $a = 1$, $b = -2$, and then the third entry is $3 - 2 = 1 \ne 0$.`],
 ['ck', { k: 'choice', q: R`For that $A$, which is a basis of $\operatorname{Col}(A)$?`, o: [
   [R`$\{(1,2,3),\ (0,1,1)\}$`, true, R`Right: original columns 1 and 3.`],
   [R`$\{(1,0,0),\ (0,1,0)\}$`, false, R`Those are RREF columns, and they do not lie in $\operatorname{Col}(A)$.`],
   [R`$\{(1,2,3),\ (2,4,6)\}$`, false, R`Column 2 is twice column 1: dependent.`],
   [R`All four columns`, false, R`They span $\operatorname{Col}(A)$ but are dependent.`]],
   hint: R`Pivots are in columns 1 and 3. Take them from $A$, not from the RREF.`, sol: R`$\{(1,2,3),(0,1,1)\}$.` }]
]},
{ id: 'l4', lv: 2, title: 'Reading dependence recipes from RREF', goal: 'Write each non-pivot column as a combination of the pivot columns straight from the RREF.', b: [
 ['p', R`Row operations do not change which combinations of columns give $\mathbf 0$. In the RREF, a non-pivot column is visibly a combination of the pivot columns (which are standard basis vectors there). The same coefficients work for the original columns.`],
 ['an', R`The recipe for every redundant column is printed in its own RREF column: the entries are the amounts of each pivot column.`],
 ['rule', 'Coefficients from RREF', R`If column $j$ of the RREF is $(r_{1j}, \dots, r_{kj}, 0, \dots)$, then $$\mathbf a_j = r_{1j}\,\mathbf a_{p_1} + r_{2j}\,\mathbf a_{p_2} + \dots + r_{kj}\,\mathbf a_{p_k}.$$ Entry $i$ multiplies the $i$-th <b>pivot</b> column, not column $i$.`],
 ['ex', 'Read off a recipe', R`Same $A$ as before, RREF $\begin{bmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}$, pivots in columns 1 and 3.`, [
   R`Column 2 of the RREF is $(2,0,0)$: $\mathbf a_2 = 2\mathbf a_1$. Check: $(2,4,6) = 2(1,2,3)$ ✓.`,
   R`Column 4 is $(1,2,0)$: $\mathbf a_4 = 1\cdot\mathbf a_1 + 2\cdot\mathbf a_3$.`,
   R`Check: $(1,2,3) + 2(0,1,1) = (1,4,5)$ ✓.`]],
 ['trap', R`Pairing the entries with the wrong columns. In the example, $(1,2,0)$ means "$1\,\mathbf a_1 + 2\,\mathbf a_3$" because the pivots are columns 1 and 3, not "$1\,\mathbf a_1 + 2\,\mathbf a_2$".`],
 ['ck', { k: 'vec', q: R`A matrix has RREF $\begin{bmatrix} 1 & 0 & 3 & -1 \\ 0 & 1 & -2 & 4 \end{bmatrix}$. Write $\mathbf a_3 = x\,\mathbf a_1 + y\,\mathbf a_2$. Give $(x, y)$.`, a: [3, -2], l: ['x', 'y'],
   hint: R`Read column 3 of the RREF.`, sol: R`Column 3 is $(3,-2)$, so $\mathbf a_3 = 3\mathbf a_1 - 2\mathbf a_2$.`,
   miss: [[[-3, 2], R`No sign flip here. The sign flips when you solve $A\mathbf c = \mathbf 0$ (null space), not when you read a recipe.`]] }],
 ['ck', { k: 'vec', q: R`Same RREF. Write $\mathbf a_4 = x\,\mathbf a_1 + y\,\mathbf a_2$.`, a: [-1, 4], l: ['x', 'y'],
   hint: R`Column 4.`, sol: R`$\mathbf a_4 = -\mathbf a_1 + 4\mathbf a_2$.`, miss: [[[1, -4], R`Read the entries as they are: $(-1, 4)$.`]] }]
]},
{ id: 'l5', lv: 2, title: 'A basis for Null(A): one vector per free variable', goal: 'Build a null-space basis by setting each free variable to 1 in turn.', b: [
 ['p', R`Solve $A\mathbf c = \mathbf 0$. For each free variable in turn, set it to 1 and every other free variable to 0, then solve for the pivot variables. Each choice gives one full solution vector, and together they form a basis of $\operatorname{Null}(A)$. They are independent automatically: each has a 1 in its own free slot where the others have 0.`],
 ['an', R`Each free variable is a dial. Turning exactly one dial to 1 (others at 0) shows the shape that dial controls. Every null vector is some setting of the dials.`],
 ['rule', 'Null-space basis', R`$$A\mathbf c = \mathbf 0 \implies \mathbf c = t_1\mathbf z_1 + \dots + t_j\mathbf z_j$$ $\mathbf z_i$: free variable $i$ set to 1, other free variables 0, pivots solved. Each $\mathbf z_i$ has $n$ entries. Row-equivalent matrices have the same null space.`],
 ['viz', 'rreflab', 'This reduces to the RREF in the worked example. Run all and compare the printed null-space basis with the hand computation.', { A: '1 0 3 -1; 2 1 4 2' }],
 ['ex', 'Two dials', R`RREF $\begin{bmatrix} 1 & 0 & 3 & -1 \\ 0 & 1 & -2 & 4 \end{bmatrix}$. Find a basis of $\operatorname{Null}(A)$.`, [
   R`Free: $c_3, c_4$. Rows: $c_1 = -3c_3 + c_4$, $c_2 = 2c_3 - 4c_4$.`,
   R`$c_3 = 1, c_4 = 0$: $\mathbf z_1 = (-3, 2, 1, 0)$.`,
   R`$c_3 = 0, c_4 = 1$: $\mathbf z_2 = (1, -4, 0, 1)$.`,
   R`Check $\mathbf z_1$: row 1 gives $-3 + 3 = 0$, row 2 gives $2 - 2 = 0$ ✓. Same for $\mathbf z_2$: $1 - 1 = 0$, $-4 + 4 = 0$ ✓.`]],
 ['trap', R`Writing only the pivot entries, e.g. $(-3, 2)$. A null vector is an input and needs all $n$ entries, including the 1 and 0 in the free slots: $(-3,2,1,0)$.`],
 ['ck', { k: 'vec', q: R`RREF $\begin{bmatrix} 1 & 2 & 0 & 5 \\ 0 & 0 & 1 & -3 \end{bmatrix}$. Give the null-space basis vector with $c_4 = 1$ and $c_2 = 0$.`, a: [-5, 0, 3, 1],
   hint: R`$c_1 = -2c_2 - 5c_4$ and $c_3 = 3c_4$.`, sol: R`$c_1 = -5$, $c_3 = 3$: $(-5, 0, 3, 1)$. Check: $-5 + 5 = 0$ ✓, $3 - 3 = 0$ ✓.`,
   miss: [[[5, 0, -3, 1], R`Move the free terms across: their signs flip. $c_1 + 5c_4 = 0$ gives $c_1 = -5$.`]] }]
]},
{ id: 'l6', lv: 3, title: 'The zero subspace has an empty basis', goal: 'Give the basis of {0} correctly and explain why {0} itself is not a basis.', b: [
 ['p', R`When $A\mathbf c = \mathbf 0$ has no free variables, $\operatorname{Null}(A) = \{\mathbf 0\}$. Its basis is the <b>empty set</b> $\varnothing$: the empty combination (adding no vectors) is $\mathbf 0$ by convention, so $\varnothing$ spans $\{\mathbf 0\}$, and it is independent because there is no coefficient to be nonzero.`],
 ['an', R`An empty toolbox builds exactly one thing: nothing at all, which here is the zero vector. That is all $\{\mathbf 0\}$ contains.`],
 ['rule', 'The zero subspace', R`$$\operatorname{Null}(A) = \{\mathbf 0\} \implies \text{basis} = \varnothing,\qquad \dim\{\mathbf 0\} = 0$$ The set $\{\mathbf 0\}$ is <b>not</b> a basis: it is dependent, since $1\cdot\mathbf 0 = \mathbf 0$.`],
 ['ex', 'An invertible matrix', R`Find a basis of $\operatorname{Null}(A)$ for $A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$.`, [
   R`$R_2 - 3R_1 = (0, -2)$: pivots in both columns, no free variables.`,
   R`Only $\mathbf c = \mathbf 0$ solves $A\mathbf c = \mathbf 0$, so $\operatorname{Null}(A) = \{\mathbf 0\}$.`,
   R`Basis: $\varnothing$ ✓.`]],
 ['trap', R`Writing "basis $= \{\mathbf 0\}$". It spans the right set but fails independence.`],
 ['ck', { k: 'choice', q: R`$A$ is invertible. What is a basis of $\operatorname{Null}(A)$?`, o: [
   [R`$\varnothing$, the empty set`, true, R`Right: $\operatorname{Null}(A) = \{\mathbf 0\}$, whose basis is empty.`],
   [R`$\{\mathbf 0\}$`, false, R`$\{\mathbf 0\}$ is dependent, so it is not a basis.`],
   [R`$\{\mathbf e_1,\dots,\mathbf e_n\}$`, false, R`That is a basis of $\mathbb R^n$, which here equals $\operatorname{Col}(A)$, not the null space.`],
   [R`It has no basis`, false, R`Every subspace of $\mathbb R^n$ has a basis; for $\{\mathbf 0\}$ it is $\varnothing$.`]],
   hint: R`How many free variables does an invertible matrix have?`, sol: R`None, so $\operatorname{Null}(A) = \{\mathbf 0\}$ with basis $\varnothing$.` }]
]},
{ id: 'l7', lv: 2, title: 'Coordinates relative to a basis', goal: 'Find the coordinate vector of x in an ordered basis.', b: [
 ['p', R`Given an <b>ordered</b> basis $\mathcal B = (\mathbf b_1,\dots,\mathbf b_k)$ of $H$ and a vector $\mathbf x \in H$, there is exactly one list of coefficients with $\mathbf x = c_1\mathbf b_1 + \dots + c_k\mathbf b_k$. That list is the <b>coordinate vector</b> $[\mathbf x]_{\mathcal B}$. It exists because $\mathcal B$ spans, and it is unique because $\mathcal B$ is independent.`],
 ['an', R`Directions by landmarks: "walk 1 block along Main Street, then 2 blocks along Oak Avenue." Use different streets and the same house gets different numbers. The house does not move; only its description changes.`],
 ['rule', 'Coordinates', R`$$\mathbf x = \sum_{i=1}^k c_i\mathbf b_i,\qquad [\mathbf x]_{\mathcal B} = \begin{bmatrix} c_1 \\ \vdots \\ c_k \end{bmatrix}$$ The order of $[\mathbf x]_{\mathcal B}$ follows the order of $\mathcal B$. In the standard basis, coordinates are the usual entries.`],
 ['viz', 'coords2d', 'The slanted grid is the B-grid. x = (0, 3) has B-coordinates (1, 2): one step along b₁, two along b₂. Drag x, b₁ or b₂ and watch the coordinates change.', { b1: [2, 1], b2: [-1, 1], x: [0, 3] }],
 ['ex', 'Solve for coordinates', R`$\mathcal B = ((1,1),(1,-1))$ and $\mathbf x = (5,1)$. Find $[\mathbf x]_{\mathcal B}$.`, [
   R`Solve $c_1(1,1) + c_2(1,-1) = (5,1)$: $c_1 + c_2 = 5$ and $c_1 - c_2 = 1$.`,
   R`Add: $2c_1 = 6$, $c_1 = 3$; then $c_2 = 2$.`,
   R`$[\mathbf x]_{\mathcal B} = (3,2)$. Check: $3(1,1) + 2(1,-1) = (5,1)$ ✓.`]],
 ['trap', R`Reporting the entries of $\mathbf x$ as its coordinates. $(5,1)$ are the standard coordinates; the $\mathcal B$-coordinates are $(3,2)$. Also, reordering the basis reorders the coordinates.`],
 ['ck', { k: 'vec', q: R`$\mathcal B = ((2,1),(1,1))$ and $\mathbf x = (5,4)$. Find $[\mathbf x]_{\mathcal B}$.`, a: [1, 3], l: ['c₁', 'c₂'],
   hint: R`$2c_1 + c_2 = 5$ and $c_1 + c_2 = 4$. Subtract.`, sol: R`Subtracting: $c_1 = 1$, then $c_2 = 3$. Check: $(2,1) + 3(1,1) = (5,4)$ ✓.`,
   miss: [[[3, 1], R`Order: $c_1$ goes with $\mathbf b_1 = (2,1)$.`], [[5, 4], R`Those are the standard entries, not the $\mathcal B$-coordinates.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Reconstruct by multiplying, recover by solving', goal: 'Use the basis matrix to go from coordinates to the vector and back.', b: [
 ['p', R`Put the basis vectors as columns of $S_{\mathcal B}$. Then $S_{\mathcal B}[\mathbf x]_{\mathcal B}$ is the combination $\sum c_i\mathbf b_i$, which is $\mathbf x$. So going from coordinates to the vector is a multiplication, and going from the vector to coordinates is solving $S_{\mathcal B}\mathbf c = \mathbf x$.`],
 ['an', R`Encode and decode. $S_{\mathcal B}$ is the decoder: feed it coordinates and out comes the actual vector. Recovering the coordinates means running the decoder backwards, which is a solve.`],
 ['rule', 'Basis matrix', R`$$S_{\mathcal B} = [\,\mathbf b_1\ \cdots\ \mathbf b_k\,],\qquad S_{\mathcal B}[\mathbf x]_{\mathcal B} = \mathbf x$$ For a basis of $\mathbb R^n$, $S_{\mathcal B}$ is square and invertible, so $[\mathbf x]_{\mathcal B} = S_{\mathcal B}^{-1}\mathbf x$. For the standard basis, $S = I_n$.`],
 ['ex', 'Recover with an inverse', R`$\mathcal B = ((1,2),(3,5))$ and $\mathbf x = (4,7)$. Find $[\mathbf x]_{\mathcal B}$.`, [
   R`$S_{\mathcal B} = \begin{bmatrix} 1 & 3 \\ 2 & 5 \end{bmatrix}$, $\det = 5 - 6 = -1$.`,
   R`$S_{\mathcal B}^{-1} = \tfrac{1}{-1}\begin{bmatrix} 5 & -3 \\ -2 & 1 \end{bmatrix} = \begin{bmatrix} -5 & 3 \\ 2 & -1 \end{bmatrix}$.`,
   R`$[\mathbf x]_{\mathcal B} = S_{\mathcal B}^{-1}(4,7) = (-20 + 21,\ 8 - 7) = (1,1)$.`,
   R`Reconstruct to check: $S_{\mathcal B}(1,1) = (1+3,\ 2+5) = (4,7)$ ✓.`]],
 ['trap', R`Multiplying $S_{\mathcal B}\mathbf x$ to "get the coordinates". That is the wrong direction: $S_{\mathcal B}$ turns coordinates into vectors, not the other way round.`],
 ['ck', { k: 'vec', q: R`$\mathcal B = ((1,0,1),(0,2,1))$ is a basis of a plane $H$, and $[\mathbf x]_{\mathcal B} = (3,-1)$. Find $\mathbf x$.`, a: [3, -2, 2],
   hint: R`Reconstruct: $\mathbf x = 3\mathbf b_1 - \mathbf b_2$.`, sol: R`$3(1,0,1) - (0,2,1) = (3, -2, 2)$.`,
   miss: [[[3, 2, 2], R`Middle entry: $3\cdot0 - 2 = -2$.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Coordinates inside a subspace', goal: 'Find coordinates of a vector in a lower-dimensional subspace with a rectangular basis matrix.', b: [
 ['p', R`If $H$ is a plane inside $\mathbb R^3$, a basis has 2 vectors, so $S_{\mathcal B}$ is $3\times2$ and $[\mathbf x]_{\mathcal B}$ has only 2 entries. Solving $S_{\mathcal B}\mathbf c = \mathbf x$ gives 3 equations in 2 unknowns. If $\mathbf x \in H$ they are consistent with exactly one solution; if not, they are inconsistent.`],
 ['an', R`A sheet of graph paper floating in a room. A dot on the sheet needs only 2 numbers on the sheet's own grid, even though the room needs 3 to locate it.`],
 ['rule', 'Rectangular basis matrix', R`For a basis of $k$ vectors of $H \subseteq \mathbb R^n$: $S_{\mathcal B}$ is $n\times k$, $[\mathbf x]_{\mathcal B} \in \mathbb R^k$. Solve the consistent system $S_{\mathcal B}\mathbf c = \mathbf x$ and keep the $k$ coefficients. An inconsistent system means $\mathbf x \notin H$.`],
 ['viz', 'plane3d', 'H = span{b₁, b₂} with b₁ = (1, 0, 1), b₂ = (0, 2, 1) is this plane, −2x − y + 2z = 0. The point x = (2, 4, 4) = 2b₁ + 2b₂ lies on it, so [x]_B = (2, 2). Drag to turn.', { planes: [{ n: [-2, -1, 2], d: 0 }], normals: false, pts: [{ p: [1, 0, 1], l: 'b₁' }, { p: [0, 2, 1], l: 'b₂' }, { p: [2, 4, 4], l: 'x' }, { p: [0, 0, 0], l: '0' }] }],
 ['ex', 'In and out of the plane', R`$\mathcal B = ((1,0,1),(0,2,1))$. Find $[\mathbf x]_{\mathcal B}$ for $\mathbf x = (2,4,4)$, and test $\mathbf y = (1,1,1)$.`, [
   R`$c_1(1,0,1) + c_2(0,2,1) = (c_1,\ 2c_2,\ c_1 + c_2)$.`,
   R`For $\mathbf x$: $c_1 = 2$, $2c_2 = 4$ so $c_2 = 2$, and slot 3 checks: $2 + 2 = 4$ ✓. $[\mathbf x]_{\mathcal B} = (2,2)$.`,
   R`For $\mathbf y$: $c_1 = 1$, $c_2 = \tfrac12$, but slot 3 needs $1 + \tfrac12 = 1$ ✗. So $\mathbf y \notin H$ and has no $\mathcal B$-coordinates.`]],
 ['trap', R`Expecting 3 coordinates because $\mathbf x$ has 3 entries. $[\mathbf x]_{\mathcal B}$ has one entry per basis vector, here 2.`],
 ['ck', { k: 'vec', q: R`$\mathcal B = ((1,1,0),(0,1,1))$ and $\mathbf x = (2,5,3) \in H$. Find $[\mathbf x]_{\mathcal B}$.`, a: [2, 3], l: ['c₁', 'c₂'],
   hint: R`The combination is $(c_1,\ c_1 + c_2,\ c_2)$.`, sol: R`$c_1 = 2$, $c_2 = 3$, and slot 2 checks: $2 + 3 = 5$ ✓.`,
   miss: [[[2, 5], R`Slot 2 is $c_1 + c_2$, not $c_2$. Read $c_2$ from slot 3.`]] }],
 ['ck', { k: 'choice', q: R`Same $\mathcal B$. Is $(1,0,0)$ in $H$?`, o: [
   [R`No`, true, R`Right: $c_1 = 1$ and $c_2 = 0$ force slot 2 to be $1 \ne 0$.`],
   [R`Yes, with coordinates $(1, 0)$`, false, R`Check slot 2: $c_1 + c_2 = 1$, but it must be 0.`]],
   hint: R`Slots 1 and 3 fix $c_1$ and $c_2$; test slot 2.`, sol: R`$c_1 = 1$, $c_2 = 0$, slot 2 gives $1 \ne 0$: inconsistent, so not in $H$.` }]
]},
{ id: 'l10', lv: 3, title: 'Change of basis by substitution', goal: 'Convert coordinates from one basis to another by substituting and collecting.', b: [
 ['p', R`Suppose $\mathbf x = \sum_j a_j\mathbf b_j$ and each old basis vector is known in the new basis, $\mathbf b_j = \sum_i p_{ij}\mathbf c_i$. Substitute and collect the coefficient of each $\mathbf c_i$. The vector $\mathbf x$ never moves; only its list of coefficients changes.`],
 ['an', R`Currency conversion. You hold amounts of B-coins; each B-coin is worth a known amount of C-coins. Convert every B-coin, then total up by C-coin.`],
 ['rule', 'Substitute, then collect', R`$$\mathbf x = \sum_j a_j\mathbf b_j,\quad \mathbf b_j = \sum_i p_{ij}\mathbf c_i \implies \mathbf x = \sum_i\Big(\sum_j p_{ij}a_j\Big)\mathbf c_i$$ Express the <b>old</b> basis vectors in the <b>target</b> basis before substituting. If the relations go the other way, solve them first.`],
 ['ex', 'Two substitutions', R`$\mathbf b_1 = 2\mathbf c_1 + \mathbf c_2$, $\mathbf b_2 = -\mathbf c_1 + 3\mathbf c_2$, and $[\mathbf x]_{\mathcal B} = (3,1)$. Find $[\mathbf x]_{\mathcal C}$.`, [
   R`$\mathbf x = 3\mathbf b_1 + \mathbf b_2$.`,
   R`Substitute: $3(2\mathbf c_1 + \mathbf c_2) + (-\mathbf c_1 + 3\mathbf c_2)$.`,
   R`Collect: $(6 - 1)\mathbf c_1 + (3 + 3)\mathbf c_2 = 5\mathbf c_1 + 6\mathbf c_2$.`,
   R`$[\mathbf x]_{\mathcal C} = (5,6)$ ✓.`]],
 ['trap', R`Substituting relations that point the wrong way. If you are told $\mathbf c_1 = \dots$ in terms of the $\mathbf b$'s, you cannot plug that into $\mathbf x = \sum a_j\mathbf b_j$ directly. Solve for the $\mathbf b$'s first.`],
 ['ck', { k: 'vec', q: R`$\mathbf b_1 = \mathbf c_1 - \mathbf c_2$, $\mathbf b_2 = 2\mathbf c_1 + \mathbf c_2$, and $[\mathbf x]_{\mathcal B} = (2,-1)$. Find $[\mathbf x]_{\mathcal C}$.`, a: [0, -3],
   hint: R`$\mathbf x = 2\mathbf b_1 - \mathbf b_2$.`, sol: R`$2(\mathbf c_1 - \mathbf c_2) - (2\mathbf c_1 + \mathbf c_2) = 0\,\mathbf c_1 - 3\,\mathbf c_2$. So $(0,-3)$.`,
   miss: [[[4, -1], R`The second coordinate is $-1$: subtract $\mathbf b_2$, do not add it.`]] }]
]},
{ id: 'l11', lv: 3, title: 'The change-of-coordinates matrix', goal: 'Build P from B to C column by column and use it to convert coordinates.', b: [
 ['p', R`Doing the substitution once for all vectors gives a matrix. Column $j$ of $P_{\mathcal B\to\mathcal C}$ is $[\mathbf b_j]_{\mathcal C}$, the $j$-th old basis vector written in the new basis. It takes $\mathcal B$-coordinates in and gives $\mathcal C$-coordinates out. For two bases of the same $k$-dimensional space it is a square, invertible $k\times k$ matrix, even if the vectors live in a bigger $\mathbb R^n$.`],
 ['an', R`A travel adapter. The input socket accepts $\mathcal B$-plugs and the output plug fits $\mathcal C$-sockets. Each column records how one $\mathcal B$-pin is wired to the $\mathcal C$-pins.`],
 ['rule', 'Columns and direction', R`$$P_{\mathcal B\to\mathcal C} = \big[\,[\mathbf b_1]_{\mathcal C}\ \cdots\ [\mathbf b_k]_{\mathcal C}\,\big],\qquad [\mathbf x]_{\mathcal C} = P_{\mathcal B\to\mathcal C}[\mathbf x]_{\mathcal B},\qquad S_{\mathcal C}P_{\mathcal B\to\mathcal C} = S_{\mathcal B}$$ For bases of all of $\mathbb R^n$: $P = S_{\mathcal C}^{-1}S_{\mathcal B}$. In practice row reduce $[\,S_{\mathcal C} \mid S_{\mathcal B}\,] \to [\,I \mid P\,]$.`],
 ['viz', 'coords2d', 'Orange/purple: basis B = ((2, 3), (1, 0)). Green: basis C = ((1, 1), (0, 1)). x has [x]_B = (1, 2), and the panel converts it with P to [x]_C = (4, −1). Drag b₁, b₂ or x to watch P update.', { b1: [2, 3], b2: [1, 0], x: [4, 3], C: [[1, 1], [0, 1]] }],
 ['ex', 'Build P and use it', R`$\mathcal B = ((2,3),(1,0))$, $\mathcal C = ((1,1),(0,1))$. Find $P_{\mathcal B\to\mathcal C}$ and convert $[\mathbf x]_{\mathcal B} = (1,2)$.`, [
   R`$a(1,1) + b(0,1) = (a, a+b)$. For $\mathbf b_1 = (2,3)$: $a = 2$, $b = 1$, so $[\mathbf b_1]_{\mathcal C} = (2,1)$.`,
   R`For $\mathbf b_2 = (1,0)$: $a = 1$, $b = -1$, so $[\mathbf b_2]_{\mathcal C} = (1,-1)$. Hence $P = \begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix}$.`,
   R`Check $S_{\mathcal C}P = \begin{bmatrix} 1 & 0 \\ 1 & 1 \end{bmatrix}\begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 3 & 0 \end{bmatrix} = S_{\mathcal B}$ ✓.`,
   R`$[\mathbf x]_{\mathcal C} = P(1,2) = (2+2,\ 1-2) = (4,-1)$. Both describe $(4,3)$: $1(2,3) + 2(1,0) = (4,3)$ and $4(1,1) - 1(0,1) = (4,3)$ ✓.`]],
 ['trap', R`Building the columns from $[\mathbf c_j]_{\mathcal B}$ instead. That gives the reverse matrix $P_{\mathcal C\to\mathcal B}$. The columns are always the <b>input</b> basis written in the <b>output</b> basis.`],
 ['ck', { k: 'vec', q: R`$\mathcal B = ((3,1),(1,2))$, $\mathcal C = ((1,0),(1,1))$. Give the entries of $P_{\mathcal B\to\mathcal C}$.`, a: [2, -1, 1, 2], l: ['P₁₁', 'P₁₂', 'P₂₁', 'P₂₂'],
   hint: R`$a(1,0) + b(1,1) = (a+b,\ b)$. Find $[\mathbf b_1]_{\mathcal C}$ and $[\mathbf b_2]_{\mathcal C}$ and stand them up as columns.`,
   sol: R`$(3,1)$: $b = 1$, $a = 2$, so column 1 is $(2,1)$. $(1,2)$: $b = 2$, $a = -1$, so column 2 is $(-1,2)$. $P = \begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}$.`,
   miss: [[[2, 1, -1, 2], R`You laid the coordinate vectors out as rows. They are the columns.`]] }]
]},
{ id: 'l12', lv: 3, title: 'Reversing the direction', goal: 'Convert back from C to B with the inverse matrix and check by reconstructing.', b: [
 ['p', R`To go from $\mathcal C$-coordinates back to $\mathcal B$-coordinates, undo $P_{\mathcal B\to\mathcal C}$: use its inverse, or solve $P\mathbf a = [\mathbf x]_{\mathcal C}$. Match the arrow to the coordinates you are holding.`],
 ['an', R`A French-to-English dictionary and an English-to-French one. Using the same dictionary twice does not bring you back; you need the reverse one.`],
 ['rule', 'Reverse conversion', R`$$P_{\mathcal C\to\mathcal B} = P_{\mathcal B\to\mathcal C}^{-1},\qquad [\mathbf x]_{\mathcal B} = P_{\mathcal B\to\mathcal C}^{-1}[\mathbf x]_{\mathcal C}$$ Check by reconstructing the vector in both bases. Include zero coefficients for basis vectors that do not appear.`],
 ['ex', 'Back again', R`From Lesson 11, $P_{\mathcal B\to\mathcal C} = \begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix}$ and $[\mathbf x]_{\mathcal C} = (4,-1)$. Recover $[\mathbf x]_{\mathcal B}$.`, [
   R`$\det P = -2 - 1 = -3$, so $P^{-1} = -\tfrac13\begin{bmatrix} -1 & -1 \\ -1 & 2 \end{bmatrix} = \begin{bmatrix} \tfrac13 & \tfrac13 \\ \tfrac13 & -\tfrac23 \end{bmatrix}$.`,
   R`$P^{-1}(4,-1) = (\tfrac43 - \tfrac13,\ \tfrac43 + \tfrac23) = (1, 2)$.`,
   R`That matches the $[\mathbf x]_{\mathcal B}$ we started from ✓.`]],
 ['trap', R`Applying $P$ again when you hold $\mathcal C$-coordinates. $P_{\mathcal B\to\mathcal C}$ only accepts $\mathcal B$-coordinates as input.`],
 ['ck', { k: 'vec', q: R`$P_{\mathcal B\to\mathcal C} = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$ and $[\mathbf x]_{\mathcal C} = (5,3)$. Find $[\mathbf x]_{\mathcal B}$.`, a: [-1, 3],
   hint: R`$P^{-1} = \begin{bmatrix} 1 & -2 \\ 0 & 1 \end{bmatrix}$, or solve $a_1 + 2a_2 = 5$, $a_2 = 3$.`, sol: R`$a_2 = 3$, $a_1 = 5 - 6 = -1$. So $(-1,3)$. Check: $P(-1,3) = (-1 + 6,\ 3) = (5,3)$ ✓.`,
   miss: [[[11, 3], R`That is $P(5,3)$. You hold $\mathcal C$-coordinates, so use $P^{-1}$.`]] }]
]},
{ id: 'l13', lv: 4, title: 'Orthonormal bases: coordinates by dot products', goal: 'Get coordinates in an orthonormal basis with dot products, and know when that shortcut fails.', b: [
 ['p', R`A basis is <b>orthonormal</b> when its vectors are perpendicular to each other and each has length 1. Then no system needs solving: the coordinate along $\mathbf q_i$ is just $\mathbf q_i\cdot\mathbf x$. In matrix form, with $Q = [\,\mathbf q_1 \cdots \mathbf q_k\,]$, $[\mathbf x]_{\mathcal Q} = Q^{\mathsf T}\mathbf x$, because $Q^{\mathsf T}Q = I$.`],
 ['an', R`Perpendicular unit rulers. To measure $\mathbf x$ along each ruler, read off the length of its shadow on that ruler. With slanted rulers, shadows overlap and the reading is wrong.`],
 ['rule', 'Orthonormal coordinates', R`$$\mathbf q_i\cdot\mathbf q_j = \begin{cases} 1 & i = j \\ 0 & i \ne j \end{cases} \implies [\mathbf x]_{\mathcal Q} = (\mathbf q_1\cdot\mathbf x,\ \dots,\ \mathbf q_k\cdot\mathbf x) = Q^{\mathsf T}\mathbf x$$ The change of basis between two orthonormal bases is an orthogonal matrix: its inverse is its transpose.`],
 ['ex', 'Rotated rulers', R`$\mathbf q_1 = (\tfrac35, \tfrac45)$, $\mathbf q_2 = (-\tfrac45, \tfrac35)$, $\mathbf x = (5,10)$.`, [
   R`Check orthonormal: $\mathbf q_1\cdot\mathbf q_2 = -\tfrac{12}{25} + \tfrac{12}{25} = 0$, and $\|\mathbf q_1\| = \|\mathbf q_2\| = 1$ ✓.`,
   R`$\mathbf q_1\cdot\mathbf x = 3 + 8 = 11$, $\mathbf q_2\cdot\mathbf x = -4 + 6 = 2$.`,
   R`Reconstruct: $11(\tfrac35,\tfrac45) + 2(-\tfrac45,\tfrac35) = (6.6 - 1.6,\ 8.8 + 1.2) = (5,10)$ ✓.`]],
 ['p', R`<b>In machine learning</b>, PCA finds an orthonormal basis of directions ordered by variance. The coordinates $Q^{\mathsf T}\mathbf x$ are the "PCA scores"; keeping only the first $k$ of them is dimensionality reduction, and $QQ^{\mathsf T}\mathbf x$ is the reconstruction.`],
 ['trap', R`Using dot products with a basis that is not orthonormal. For $\mathcal B = ((1,0),(1,1))$ and $\mathbf x = (2,1)$, the true coordinates are $(1,1)$, but the dot products give $(2,3)$.`],
 ['ck', { k: 'vec', q: R`$\mathbf q_1 = \tfrac{1}{\sqrt2}(1,1)$, $\mathbf q_2 = \tfrac{1}{\sqrt2}(1,-1)$, $\mathbf x = (3,1)$. Find $[\mathbf x]_{\mathcal Q}$ (exact values like 2√2 are fine).`, a: [2 * Math.SQRT2, Math.SQRT2], l: ['c₁', 'c₂'],
   hint: R`$\mathbf q_1\cdot\mathbf x = \tfrac{3+1}{\sqrt2}$.`, sol: R`$\mathbf q_1\cdot\mathbf x = \tfrac{4}{\sqrt2} = 2\sqrt2$ and $\mathbf q_2\cdot\mathbf x = \tfrac{2}{\sqrt2} = \sqrt2$.`,
   miss: [[[4, 2], R`Remember the $\tfrac{1}{\sqrt2}$ that makes each $\mathbf q_i$ unit length.`]] }]
]},
{ id: 'l14', lv: 4, title: 'The same map in a different basis', goal: 'Write a linear map in a new basis as S⁻¹AS and use a good basis to make it diagonal.', b: [
 ['p', R`Coordinates change for maps too. If $T(\mathbf x) = A\mathbf x$ in standard coordinates and $S = S_{\mathcal B}$, then in $\mathcal B$-coordinates the same map is $[T]_{\mathcal B} = S^{-1}AS$: decode the input ($S$), apply $A$, encode the output ($S^{-1}$). Matrices related this way are <b>similar</b>: the same map seen through different rulers. A well-chosen basis can make the matrix diagonal.`],
 ['an', R`A stretch described with tilted rulers looks complicated. Line the rulers up with the stretch directions and it becomes "multiply ruler 1 by 3, leave ruler 2 alone".`],
 ['rule', 'Change of basis for a map', R`$$[T]_{\mathcal B} = S_{\mathcal B}^{-1}\,A\,S_{\mathcal B},\qquad [T(\mathbf x)]_{\mathcal B} = [T]_{\mathcal B}[\mathbf x]_{\mathcal B}$$ Column $j$ of $[T]_{\mathcal B}$ is $[A\mathbf b_j]_{\mathcal B}$. If $A\mathbf b_j = \lambda_j\mathbf b_j$ for every $j$, then $[T]_{\mathcal B} = \operatorname{diag}(\lambda_1,\dots,\lambda_n)$.`],
 ['ex', 'A diagonal view', R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathcal B = ((1,1),(1,-1))$.`, [
   R`$A(1,1) = (3,3) = 3\mathbf b_1$, so column 1 of $[T]_{\mathcal B}$ is $(3,0)$.`,
   R`$A(1,-1) = (1,-1) = 1\,\mathbf b_2$, so column 2 is $(0,1)$.`,
   R`$[T]_{\mathcal B} = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}$.`,
   R`Check with matrices: $S^{-1}AS = \begin{bmatrix} \tfrac12 & \tfrac12 \\ \tfrac12 & -\tfrac12 \end{bmatrix}\begin{bmatrix} 3 & 1 \\ 3 & -1 \end{bmatrix} = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}$ ✓.`]],
 ['trap', R`Writing $SAS^{-1}$. The input arrives in $\mathcal B$-coordinates, so $S$ must act first (on the right). Test with one basis vector if unsure.`],
 ['ck', { k: 'vec', q: R`$A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ and $\mathcal B = ((1,1),(1,-2))$. Give the diagonal entries of $[T]_{\mathcal B}$.`, a: [5, 2], l: ['(1,1) entry', '(2,2) entry'],
   hint: R`Compute $A\mathbf b_1$ and $A\mathbf b_2$ and compare with $\mathbf b_1$, $\mathbf b_2$.`, sol: R`$A(1,1) = (5,5) = 5\mathbf b_1$ and $A(1,-2) = (2,-4) = 2\mathbf b_2$. So $[T]_{\mathcal B} = \operatorname{diag}(5,2)$.`,
   miss: [[[2, 5], R`Order: the $(1,1)$ entry belongs to $\mathbf b_1 = (1,1)$.`]] }]
]}
  ],
  practice: [
[1, R`Is $\{(1,2,3),\ (0,1,4),\ (0,0,1)\}$ a basis of $\mathbb R^3$?`, R`Put the vectors in as columns and look at the shape of the matrix.`, R`The matrix $\begin{bmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 3 & 4 & 1 \end{bmatrix}$ is lower triangular with nonzero diagonal, so it has a pivot in every row and column: independent and spanning. Yes, a basis.`],
[1, R`Find $[\mathbf x]_{\mathcal B}$ for $\mathbf x = (7,2)$ and $\mathcal B = ((1,0),(1,1))$.`, R`$a(1,0) + b(1,1) = (a + b,\ b)$.`, R`$b = 2$, $a = 5$. $[\mathbf x]_{\mathcal B} = (5,2)$. Check: $5(1,0) + 2(1,1) = (7,2)$ ✓.`],
[2, R`Find bases of $\operatorname{Col}(A)$ and $\operatorname{Null}(A)$ for $A = \begin{bmatrix} 1 & 2 & 1 \\ 2 & 4 & 3 \\ 3 & 6 & 4 \end{bmatrix}$.`, R`Reduce to RREF; pivots tell you the columns, free variables the null vectors.`, R`$R_2 - 2R_1 = (0,0,1)$, $R_3 - 3R_1 = (0,0,1)$, $R_3 - R_2 = 0$, $R_1 - R_2 = (1,2,0)$. RREF $\begin{bmatrix} 1 & 2 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}$. Pivots in columns 1, 3: $\operatorname{Col}(A)$ basis $\{(1,2,3),(1,3,4)\}$. Free $c_2$: $c_1 = -2c_2$, $c_3 = 0$, so $\operatorname{Null}(A)$ basis $\{(-2,1,0)\}$.`],
[2, R`$H = \operatorname{span}\{(1,2,0),(0,1,1)\}$ and $\mathbf x = (3,7,1)$. Find $[\mathbf x]_{\mathcal B}$ for $\mathcal B = ((1,2,0),(0,1,1))$.`, R`The combination is $(c_1,\ 2c_1 + c_2,\ c_2)$.`, R`$c_1 = 3$, $c_2 = 1$, slot 2: $6 + 1 = 7$ ✓. $[\mathbf x]_{\mathcal B} = (3,1)$.`],
[2, R`Find $P_{\mathcal B\to\mathcal C}$ for $\mathcal B = ((1,2),(0,1))$ and $\mathcal C = ((1,0),(1,1))$.`, R`$a(1,0) + b(1,1) = (a+b,\ b)$. Write each $\mathbf b_j$ in $\mathcal C$.`, R`$(1,2)$: $b = 2$, $a = -1$. $(0,1)$: $b = 1$, $a = -1$. $P = \begin{bmatrix} -1 & -1 \\ 2 & 1 \end{bmatrix}$. Check: $S_{\mathcal C}P = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} -1 & -1 \\ 2 & 1 \end{bmatrix} = \begin{bmatrix} 1 & 0 \\ 2 & 1 \end{bmatrix} = S_{\mathcal B}$ ✓.`],
[3, R`Find $P_{\mathcal C\to\mathcal B}$ for the bases of the previous question and check it.`, R`Invert the $2\times2$ matrix $P_{\mathcal B\to\mathcal C}$.`, R`$\det = (-1)(1) - (-1)(2) = 1$. $P^{-1} = \begin{bmatrix} 1 & 1 \\ -2 & -1 \end{bmatrix}$. Check: $\begin{bmatrix} -1 & -1 \\ 2 & 1 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ -2 & -1 \end{bmatrix} = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$ ✓. Directly: $\mathbf c_1 = (1,0) = 1\cdot(1,2) - 2\cdot(0,1)$, matching column 1.`],
[3, R`Prove that coordinates in a basis are unique.`, R`Suppose two coefficient lists give the same $\mathbf x$ and subtract.`, R`If $\sum c_i\mathbf b_i = \mathbf x = \sum d_i\mathbf b_i$, then $\sum (c_i - d_i)\mathbf b_i = \mathbf 0$. By independence every $c_i - d_i = 0$, so the lists are equal.`],
[3, R`Show the coordinate map $\mathbf x \mapsto [\mathbf x]_{\mathcal B}$ is linear: $[\mathbf x + \mathbf y]_{\mathcal B} = [\mathbf x]_{\mathcal B} + [\mathbf y]_{\mathcal B}$ and $[c\mathbf x]_{\mathcal B} = c[\mathbf x]_{\mathcal B}$.`, R`Add the two expansions and use uniqueness.`, R`If $\mathbf x = \sum a_i\mathbf b_i$ and $\mathbf y = \sum b_i'\mathbf b_i$, then $\mathbf x + \mathbf y = \sum (a_i + b_i')\mathbf b_i$, and by uniqueness these are its coordinates. Similarly $c\mathbf x = \sum (ca_i)\mathbf b_i$. So the coordinate map is linear, and since only $\mathbf 0$ has coordinates $\mathbf 0$, it is one-to-one: $H$ and $\mathbb R^k$ are "the same space in disguise" (isomorphic).`],
[4, R`In $P_2$, let $\mathcal B = (1, t, t^2)$ and $\mathcal C = (1,\ 1+t,\ (1+t)^2)$. Find $[p]_{\mathcal C}$ for $p = 3 + 2t + t^2$.`, R`Let $s = 1 + t$, so $t = s - 1$, and rewrite $p$ in powers of $s$.`, R`$p = 3 + 2(s-1) + (s-1)^2 = 3 + 2s - 2 + s^2 - 2s + 1 = 2 + s^2$. So $p = 2\cdot1 + 0\cdot(1+t) + 1\cdot(1+t)^2$ and $[p]_{\mathcal C} = (2,0,1)$. Check: $2 + 1 + 2t + t^2 = 3 + 2t + t^2$ ✓.`],
[4, R`Prove $P_{\mathcal C\to\mathcal D}\,P_{\mathcal B\to\mathcal C} = P_{\mathcal B\to\mathcal D}$, and deduce that every change-of-coordinates matrix is invertible.`, R`Apply both sides to an arbitrary $[\mathbf x]_{\mathcal B}$.`, R`For every $\mathbf x$: $P_{\mathcal C\to\mathcal D}P_{\mathcal B\to\mathcal C}[\mathbf x]_{\mathcal B} = P_{\mathcal C\to\mathcal D}[\mathbf x]_{\mathcal C} = [\mathbf x]_{\mathcal D}$. Since every vector of $\mathbb R^k$ is some $[\mathbf x]_{\mathcal B}$, the two matrices agree on all inputs, so they are equal. Taking $\mathcal D = \mathcal B$: $P_{\mathcal C\to\mathcal B}P_{\mathcal B\to\mathcal C} = P_{\mathcal B\to\mathcal B} = I$, so $P_{\mathcal B\to\mathcal C}$ is invertible.`],
[4, R`PCA-style compression. $\mathbf q_1 = (1,0,0)$ and $\mathbf q_2 = \tfrac{1}{\sqrt2}(0,1,1)$ are orthonormal. For $\mathbf x = (2,1,3)$, find the 2 coordinates, the reconstruction $\hat{\mathbf x}$, and the reconstruction error $\|\mathbf x - \hat{\mathbf x}\|$.`, R`Coordinates are dot products; the reconstruction is $c_1\mathbf q_1 + c_2\mathbf q_2$.`, R`$c_1 = 2$, $c_2 = \tfrac{1+3}{\sqrt2} = 2\sqrt2$. $\hat{\mathbf x} = 2(1,0,0) + 2\sqrt2\cdot\tfrac{1}{\sqrt2}(0,1,1) = (2,2,2)$. Error vector $(0,-1,1)$, which is perpendicular to both $\mathbf q$'s, and $\|\cdot\| = \sqrt2$.`]
  ]
});
}
