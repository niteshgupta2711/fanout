{
COURSE.push({
  id: 'c4', num: '4', title: 'Dimension, rank and nullity',
  blurb: 'Count what matters: the size of a basis, the pivots of a matrix, its free variables, and the one equation that ties them together.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Dimension: the size of any basis', goal: 'Find the dimension of a span by counting basis vectors, not generators or entries.', b: [
 ['p', R`The <b>dimension</b> of a space $V$, written $\dim V$, is the number of vectors in a basis of $V$. Every basis of $V$ has the same size (Lesson 3 proves it), so the number does not depend on which basis you pick.`],
 ['an', R`Degrees of freedom. A train on a track has 1 (forward or back). A boat on a lake has 2. A drone has 3. Dimension counts how many independent knobs you need to pin down a point of the space.`],
 ['rule', 'Dimension', R`$$\dim V = |\mathcal B| \quad\text{for any basis } \mathcal B \text{ of } V$$ Count <b>independent basis vectors</b>, not all the generators, not the number of entries in each vector, and not the number of points (infinitely many).`],
 ['ex', 'Prune, then count', R`Find $\dim\operatorname{span}\{(1,2,3),\ (2,4,6),\ (0,1,1)\}$.`, [
   R`$(2,4,6) = 2(1,2,3)$ is redundant.`,
   R`$(1,2,3)$ and $(0,1,1)$ are not parallel: independent. They form a basis.`,
   R`So the dimension is 2: a plane through the origin in $\mathbb R^3$ ✓.`]],
 ['trap', R`Answering 3 because there are three generators, or 3 because each vector has three entries. Neither counts redundancy.`],
 ['ck', { k: 'num', q: R`Find $\dim\operatorname{span}\{(1,0,2),\ (2,0,4),\ (0,0,0)\}$.`, a: 1,
   hint: R`Remove the zero vector and any multiples.`, sol: R`$(0,0,0)$ adds nothing and $(2,0,4) = 2(1,0,2)$. A basis is $\{(1,0,2)\}$, so the dimension is 1.`,
   miss: [[3, R`3 counts the generators. Two of them are redundant.`], [2, R`$(2,0,4)$ is $2\times(1,0,2)$, so it is redundant too.`]] }]
]},
{ id: 'l2', lv: 1, title: 'Dimension bounds in ℝⁿ', goal: 'Use 0 ≤ dim H ≤ n and the two extreme cases.', b: [
 ['p', R`A subspace $H$ of $\mathbb R^n$ has some dimension between 0 and $n$. The extremes are special: dimension 0 means $H = \{\mathbf 0\}$ (empty basis), and dimension $n$ means $H$ is all of $\mathbb R^n$.`],
 ['an', R`A room can hold points, straight rods and flat sheets, and the room itself. Nothing inside a 3D room can be "4D".`],
 ['rule', 'Coordinate-space bounds', R`$$\dim\{\mathbf 0\} = 0,\qquad \dim\mathbb R^n = n,\qquad 0 \le \dim H \le n$$ $\dim H = n \iff H = \mathbb R^n$, and $\dim H = 0 \iff H = \{\mathbf 0\}$. A space with no finite basis (such as all polynomials) is <b>infinite-dimensional</b>.`],
 ['ex', 'The subspaces of ℝ³ by dimension', R`Match each kind of subspace of $\mathbb R^3$ to its dimension.`, [
   R`$\{\mathbf 0\}$: dimension 0.`,
   R`A line through $\mathbf 0$: dimension 1.`,
   R`A plane through $\mathbf 0$: dimension 2.`,
   R`$\mathbb R^3$: dimension 3. There is nothing else ✓.`]],
 ['trap', R`"A plane in $\mathbb R^3$ has dimension 3 because its points have 3 coordinates." The ambient space has 3; the plane itself needs only 2 basis vectors.`],
 ['ck', { k: 'num', q: R`What is the dimension of the plane $x + y + z = 0$ in $\mathbb R^3$?`, a: 2,
   hint: R`Solve for $x$ and count the free parameters.`, sol: R`$x = -y - z$, so the plane is $\operatorname{span}\{(-1,1,0),(-1,0,1)\}$: dimension 2.`,
   miss: [[3, R`3 is the dimension of the room, not of the plane.`], [1, R`One equation removes one dimension: $3 - 1 = 2$.`]] }],
 ['ck', { k: 'choice', q: R`$H$ is a subspace of $\mathbb R^4$ with $\dim H = 4$. What can you conclude?`, o: [
   [R`$H = \mathbb R^4$`, true, R`Right: 4 independent vectors in $\mathbb R^4$ span all of it.`],
   [R`$H$ could still be a proper part of $\mathbb R^4$`, false, R`A basis of $H$ is 4 independent vectors in $\mathbb R^4$, so they span $\mathbb R^4$.`],
   [R`Nothing: you need a basis to decide`, false, R`The dimension alone forces $H = \mathbb R^4$.`]],
   hint: R`4 independent vectors in $\mathbb R^4$.`, sol: R`A basis of $H$ is 4 independent vectors in $\mathbb R^4$; a square matrix with independent columns has a pivot in every row, so they span $\mathbb R^4$. $H = \mathbb R^4$.` }]
]},
{ id: 'l3', lv: 2, title: 'Why every basis has the same size', goal: 'Explain the replacement argument that makes dimension well defined.', b: [
 ['p', R`The key fact: if $k$ independent vectors all lie in the span of $m$ vectors, then $k \le m$. Apply it twice to two bases $\mathcal B$ (size $m$) and $\mathcal C$ (size $k$): $\mathcal C$ is independent and lies in $\operatorname{span}\mathcal B$, so $k \le m$; swapping roles, $m \le k$. Hence $k = m$.`],
 ['an', R`You cannot get more independent colours than primaries you started with. Mixing 3 primary paints will never give you 4 colours none of which can be mixed from the others.`],
 ['rule', 'Exchange lemma', R`If $\mathbf c_1,\dots,\mathbf c_k \in \operatorname{span}\{\mathbf b_1,\dots,\mathbf b_m\}$ are independent, then $k \le m$. Consequently all bases of a finite-dimensional space have the same size.`],
 ['ex', 'Proof of the key fact', R`Why must $k \le m$?`, [
   R`Write each $\mathbf c_j = B\mathbf a_j$ with $B = [\,\mathbf b_1 \cdots \mathbf b_m\,]$ and $\mathbf a_j \in \mathbb R^m$ (possible because $\mathbf c_j$ is in the span).`,
   R`If $k > m$, the $k$ vectors $\mathbf a_j$ in $\mathbb R^m$ are dependent (Chapter 1 shortcut): $\sum t_j\mathbf a_j = \mathbf 0$ with some $t_j \ne 0$.`,
   R`Multiply by $B$: $\sum t_j\mathbf c_j = B\sum t_j\mathbf a_j = \mathbf 0$, a nontrivial relation among the $\mathbf c_j$.`,
   R`That contradicts their independence, so $k \le m$ ✓.`]],
 ['trap', R`Assuming every space has a finite basis. The space of all polynomials has the infinite basis $1, t, t^2, \dots$ and no finite one; "dimension" there needs more careful set theory.`],
 ['ck', { k: 'choice', q: R`A subspace $H$ has a basis of 3 vectors. Which is possible?`, o: [
   [R`A different basis of $H$ with 3 vectors`, true, R`Right: bases are not unique, but they all have size 3.`],
   [R`4 independent vectors in $H$`, false, R`By the exchange lemma, independent sets in $H$ have at most 3 vectors.`],
   [R`2 vectors that span $H$`, false, R`A spanning set of 2 would contain a basis of size at most 2, contradicting size 3.`]],
   hint: R`Independent sets can't exceed a spanning set in size.`, sol: R`Any basis of $H$ has exactly 3 vectors; independent sets have at most 3, spanning sets at least 3.` }]
]},
{ id: 'l4', lv: 2, title: 'Rank: count the pivots', goal: 'Find the rank of a matrix by counting pivots in an echelon form.', b: [
 ['p', R`The <b>rank</b> of $A$ is the dimension of its column space. Since the original pivot columns form a basis of $\operatorname{Col}(A)$, the rank is simply the number of pivots, which is also the number of nonzero rows in an echelon form.`],
 ['an', R`Rank is the number of genuinely different ingredients among the columns: how many of them bring something new.`],
 ['rule', 'Rank', R`$$\operatorname{rank}(A) = \dim\operatorname{Col}(A) = \text{number of pivots}$$ Row operations are reversible, so they never change the rank.`],
 ['viz', 'rreflab', 'All three rows are nonzero, but run it: only two pivots appear, so the rank is 2.', { A: '1 3 2; 2 6 5; -1 -3 0' }],
 ['ex', 'Three nonzero rows, rank 2', R`Find the rank of $A = \begin{bmatrix} 1 & 3 & 2 \\ 2 & 6 & 5 \\ -1 & -3 & 0 \end{bmatrix}$.`, [
   R`$R_2 - 2R_1 = (0,0,1)$ and $R_3 + R_1 = (0,0,2)$.`,
   R`$R_3 - 2R_2 = (0,0,0)$.`,
   R`Pivots in columns 1 and 3: $\operatorname{rank}(A) = 2$ ✓.`]],
 ['trap', R`Counting the nonzero rows of the <b>original</b> matrix. All three rows above are nonzero, yet the rank is 2. Only an echelon form shows the count.`],
 ['ck', { k: 'num', q: R`Find the rank of $\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 3 & 6 & 9 \end{bmatrix}$.`, a: 1,
   hint: R`Each row is a multiple of the first.`, sol: R`Rows 2 and 3 are $2\times$ and $3\times$ row 1, so one pivot: rank 1.`,
   miss: [[3, R`Three nonzero rows does not mean rank 3: they are multiples of each other.`]] }],
 ['ck', { k: 'num', q: R`Find the rank of $\begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & 1 \\ 1 & 1 & 3 \end{bmatrix}$.`, a: 2,
   hint: R`Is row 3 a combination of rows 1 and 2?`, sol: R`$R_3 - R_1 - R_2 = (0,0,0)$, so two pivots: rank 2.`,
   miss: [[3, R`Row 3 = row 1 + row 2, so a zero row appears.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Rank and the shape of the matrix', goal: 'Bound the rank by the shape and read full row rank and full column rank.', b: [
 ['p', R`Each pivot needs its own row and its own column, so an $m\times n$ matrix has at most $\min(m,n)$ pivots. Rank $n$ (a pivot in every column) is <b>full column rank</b>: the columns are independent. Rank $m$ (a pivot in every row) is <b>full row rank</b>: the columns span $\mathbb R^m$.`],
 ['an', R`Rooks on a chessboard that may not share a row or a column. On a board with 3 rows and 5 columns, you can place at most 3.`],
 ['rule', 'Shape bounds', R`$$0 \le \operatorname{rank}(A) \le \min(m,n)\qquad (A \in \mathbb R^{m\times n})$$ Full column rank: $\operatorname{rank} = n$. Full row rank: $\operatorname{rank} = m$. Rank 0 happens exactly for the zero matrix.`],
 ['ex', 'What a shape allows', R`What can you say about the rank of a $3\times5$ and of a $5\times3$ matrix?`, [
   R`$3\times5$: rank $\le 3$. It can have full row rank, never full column rank (5 columns, at most 3 pivots).`,
   R`$5\times3$: rank $\le 3$. It can have full column rank, never full row rank.`,
   R`Only a square matrix can have both at once ✓.`]],
 ['trap', R`Thinking a $4\times6$ matrix can have rank 6. There are only 4 rows for pivots.`],
 ['ck', { k: 'num', q: R`What is the largest possible rank of a $7\times4$ matrix?`, a: 4,
   hint: R`$\min(m,n)$.`, sol: R`$\min(7,4) = 4$.`, miss: [[7, R`Only 4 columns can carry pivots.`]] }],
 ['ck', { k: 'choice', q: R`$A$ is $6\times4$ with rank 4. Which is true?`, o: [
   [R`The columns are independent but do not span $\mathbb R^6$`, true, R`Right: full column rank, but only 4 of the 6 rows have pivots.`],
   [R`The columns span $\mathbb R^6$`, false, R`That needs rank 6.`],
   [R`The columns are dependent`, false, R`Rank 4 with 4 columns means a pivot in every column.`]],
   hint: R`Compare the rank with $m = 6$ and with $n = 4$.`, sol: R`Rank $= n = 4$: independent columns. Rank $\lt m = 6$: they do not span $\mathbb R^6$.` }]
]},
{ id: 'l6', lv: 2, title: 'Row rank equals column rank', goal: 'Use the fact that the row space and column space have the same dimension, and pick the right basis for each.', b: [
 ['p', R`The nonzero rows of an echelon form are a basis of the row space, and there is one per pivot. The pivot columns are a basis of the column space, again one per pivot. So the row space and the column space always have the same dimension, and $\operatorname{rank}(A^{\mathsf T}) = \operatorname{rank}(A)$, even for a non-square matrix.`],
 ['an', R`Two auditors check the same spreadsheet. One counts how many rows carry independent information, the other counts independent columns. They always report the same number.`],
 ['rule', 'Row rank = column rank', R`$$\dim\operatorname{Row}(A) = \dim\operatorname{Col}(A) = \operatorname{rank}(A) = \operatorname{rank}(A^{\mathsf T})$$ Row space basis: nonzero rows of an echelon form (row operations keep the row space). Column space basis: pivot columns of the <b>original</b> $A$.`],
 ['ex', 'A tall matrix', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 1 \end{bmatrix}$. Compare row rank and column rank.`, [
   R`$R_2 - 2R_1 = (0,0)$ and $R_3 - 3R_1 = (0,-5)$: two pivots, rank 2.`,
   R`Columns: $(1,2,3)$ and $(2,4,1)$ are not parallel, so 2 independent columns ✓.`,
   R`Rows: three vectors in $\mathbb R^2$, but only 2 independent ($(2,4) = 2(1,2)$) ✓. Both counts are 2.`]],
 ['trap', R`Mixing up the two recipes. Echelon rows are fine for a row-space basis, but echelon columns are wrong for a column-space basis: go back to the original columns.`],
 ['ck', { k: 'choice', q: R`Which is a basis of $\operatorname{Row}(A)$ for $A = \begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \end{bmatrix}$?`, o: [
   [R`$\{(1,2,3),\ (0,0,1)\}$`, true, R`Right: the nonzero rows of the echelon form after $R_2 - 2R_1$.`],
   [R`$\{(1,2),\ (2,4)\}$`, false, R`Those are columns (and dependent ones). Row-space vectors have 3 entries here.`],
   [R`$\{(1,2,3)\}$`, false, R`The rank is 2, so a basis needs 2 vectors.`]],
   hint: R`Reduce: $R_2 - 2R_1$.`, sol: R`$R_2 - 2R_1 = (0,0,1)$, so the echelon rows $(1,2,3)$ and $(0,0,1)$ are a basis of $\operatorname{Row}(A)$.` }]
]},
{ id: 'l7', lv: 2, title: 'Nullity: count the free variables', goal: 'Find the nullity by counting non-pivot columns.', b: [
 ['p', R`The <b>nullity</b> of $A$ is the dimension of its null space. The null-space basis has one vector per free variable, and free variables are exactly the non-pivot columns, so the nullity is the number of non-pivot columns.`],
 ['an', R`Free variables are unused dials: each gives an independent direction of inputs the machine ignores.`],
 ['rule', 'Nullity', R`$$\operatorname{nullity}(A) = \dim\operatorname{Null}(A) = \text{number of free variables (non-pivot columns)}$$ Count columns, not zero rows, and not parameter names in a redundant description.`],
 ['ex', 'Columns, not rows', R`RREF $\begin{bmatrix} 1 & 2 & 0 & 5 \\ 0 & 0 & 1 & -3 \\ 0 & 0 & 0 & 0 \end{bmatrix}$. Find the nullity.`, [
   R`Pivots in columns 1 and 3.`,
   R`Non-pivot columns: 2 and 4, so 2 free variables.`,
   R`Nullity 2, even though there is only one zero row ✓.`]],
 ['trap', R`Counting zero rows. Zero rows measure how far the rank falls short of $m$; free columns measure the null space.`],
 ['ck', { k: 'num', q: R`A $4\times5$ matrix has pivots in columns 1, 2 and 4. What is its nullity?`, a: 2,
   hint: R`How many of the 5 columns lack a pivot?`, sol: R`Columns 3 and 5 are free: nullity 2.`,
   miss: [[1, R`1 is the number of zero rows ($4 - 3$). Count free columns: $5 - 3 = 2$.`], [3, R`3 is the rank. Nullity counts the columns without pivots.`]] }]
]},
{ id: 'l8', lv: 2, title: 'The rank–nullity theorem', goal: 'Use rank + nullity = n to find one from the other.', b: [
 ['p', R`Every column is either a pivot column or a free column. Pivot columns count the rank; free columns count the nullity. So the two add up to the number of columns $n$, whatever the shape of $A$.`],
 ['an', R`A budget of $n$ input directions. Each direction is either seen by the machine (it shows up in the output) or unseen (it is crushed to zero). Seen plus unseen equals everything you put in.`],
 ['rule', 'Rank–nullity', R`$$\operatorname{rank}(A) + \operatorname{nullity}(A) = n\qquad (A \in \mathbb R^{m\times n})$$ The sum is the <b>input</b> dimension $n$ (columns), not the output dimension $m$. No square matrix is needed.`],
 ['viz', 'map2d', 'Every preset keeps rank + nullity = 2. Invertible: 2 + 0. Rank 1: 1 + 1. Zero matrix: 0 + 2. Edit the entries and try to break it.', { m: [1, 2, 2, 4] }],
 ['ex', 'A 5×8 matrix', R`$A$ is $5\times8$ with rank 3. Describe its column space and null space.`, [
   R`$\operatorname{nullity} = 8 - 3 = 5$.`,
   R`$\operatorname{Col}(A)$: a 3-dimensional subspace of $\mathbb R^5$.`,
   R`$\operatorname{Null}(A)$: a 5-dimensional subspace of $\mathbb R^8$. Check: $3 + 5 = 8$ columns ✓.`]],
 ['trap', R`Using rows: "$5 - 3 = 2$". The theorem counts columns.`],
 ['ck', { k: 'num', q: R`$A$ is $6\times9$ with rank 4. What is its nullity?`, a: 5,
   hint: R`$n - \operatorname{rank}$.`, sol: R`$9 - 4 = 5$.`, miss: [[2, R`$6 - 4$ uses rows. Use the 9 columns.`]] }],
 ['ck', { k: 'num', q: R`$A$ is $7\times5$ and $A\mathbf x = \mathbf 0$ has only the trivial solution. What is $\operatorname{rank}(A)$?`, a: 5,
   hint: R`Only the trivial solution means nullity 0.`, sol: R`Nullity 0, so rank $= 5 - 0 = 5$.`, miss: [[7, R`Rank cannot exceed the 5 columns.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Wide and tall matrices', goal: 'Predict uniqueness and existence of solutions from the shape and rank alone.', b: [
 ['p', R`A <b>wide</b> matrix ($n > m$) has rank at most $m$, so its nullity is at least $n - m > 0$: some nonzero input is sent to $\mathbf 0$, and solutions are never unique. A <b>tall</b> matrix ($m > n$) has rank at most $n \lt m$, so its columns cannot span $\mathbb R^m$: some targets are unreachable.`],
 ['an', R`A funnel (wide) must lose information: many inputs pour into the same output. A small projector in a big room (tall) cannot light every wall.`],
 ['rule', 'Shape consequences', R`$$n > m \implies \operatorname{nullity}(A) \ge n - m > 0$$ Even full row rank does not make solutions unique. For a rectangular matrix, nullity 0 (one-to-one) does not mean every $\mathbf b$ is reachable.`],
 ['ex', 'One of each', R`Compare a $3\times5$ matrix of rank 3 with a $5\times3$ matrix of rank 3.`, [
   R`$3\times5$, rank 3: a pivot in every row, so $A\mathbf x = \mathbf b$ is solvable for every $\mathbf b \in \mathbb R^3$. Nullity $5 - 3 = 2$, so every solution comes with a 2-dimensional family.`,
   R`$5\times3$, rank 3: nullity 0, so solutions are unique when they exist. But rank $3 \lt 5$, so most $\mathbf b \in \mathbb R^5$ have none.`]],
 ['trap', R`"Full row rank, so the solution is unique." Full row rank gives existence; uniqueness needs full column rank.`],
 ['ck', { k: 'choice', q: R`$A$ is $4\times6$ with rank 4. How many solutions does $A\mathbf x = \mathbf b$ have?`, o: [
   [R`Infinitely many, for every $\mathbf b$`, true, R`Right: rank $= m$ gives existence, nullity $6 - 4 = 2$ gives infinitely many.`],
   [R`Exactly one, for every $\mathbf b$`, false, R`Nullity 2 rules out uniqueness.`],
   [R`None, for some $\mathbf b$`, false, R`Every row has a pivot, so every $\mathbf b$ is reachable.`],
   [R`Only $\mathbf x = \mathbf 0$`, false, R`That describes $A\mathbf x = \mathbf 0$ for a matrix with nullity 0.`]],
   hint: R`Rank versus $m$ decides existence; nullity decides uniqueness.`, sol: R`Rank $4 = m$: always solvable. Nullity 2: infinitely many solutions.` }],
 ['ck', { k: 'num', q: R`What is the smallest possible nullity of a $10\times25$ matrix?`, a: 15,
   hint: R`The rank is at most 10.`, sol: R`$\operatorname{nullity} = 25 - \operatorname{rank} \ge 25 - 10 = 15$.`, miss: [[10, R`10 is the largest rank. Nullity is $25 - 10$.`]] }]
]},
{ id: 'l10', lv: 3, title: 'The invertible matrix theorem', goal: 'Use any one of the equivalent conditions to decide everything about a square matrix.', b: [
 ['p', R`For a <b>square</b> $n\times n$ matrix, a long list of conditions are all equivalent: if one holds, all hold; if one fails, all fail. They link everything in this course.`],
 ['an', R`Dominoes set in a ring: knock over any one and they all fall.`],
 ['rule', 'Invertible matrix theorem (A is n×n)', R`$$\begin{aligned} A \text{ invertible} & \iff \operatorname{rank}(A) = n \iff \operatorname{Col}(A) = \mathbb R^n \\ & \iff \operatorname{nullity}(A) = 0 \iff \operatorname{Null}(A) = \{\mathbf 0\} \\ & \iff \det(A) \ne 0 \end{aligned}$$ Also equivalent: a pivot in every row and column; columns independent; columns a basis of $\mathbb R^n$; $A\mathbf x = \mathbf b$ has exactly one solution for every $\mathbf b$; $A^{\mathsf T}$ invertible. Rectangular matrices do not get this full equivalence.`],
 ['ex', 'Everything fails at once', R`$A = \begin{bmatrix} 1 & 2 \\ 3 & 6 \end{bmatrix}$.`, [
   R`$\det A = 6 - 6 = 0$.`,
   R`So: rank 1, nullity 1, $\operatorname{Null}(A) = \operatorname{span}\{(-2,1)\}$, columns dependent, $\operatorname{Col}(A)$ only the line through $(1,3)$.`,
   R`And $A\mathbf x = (1,0)$ has no solution, since $(1,0)$ is not a multiple of $(1,3)$ ✓.`]],
 ['trap', R`Calling a tall matrix with nullity 0 "invertible". A $3\times2$ matrix with independent columns cannot reach most of $\mathbb R^3$, so it has no inverse.`],
 ['ck', { k: 'num', q: R`For which $k$ is $\begin{bmatrix} 2 & 1 & 0 \\ 0 & 1 & k \\ 1 & 0 & 1 \end{bmatrix}$ <b>not</b> invertible?`, a: -2,
   hint: R`Expand the determinant along the first row.`, sol: R`$\det = 2(1\cdot1 - k\cdot0) - 1(0\cdot1 - k\cdot1) + 0 = 2 + k$. Not invertible when $k = -2$.`,
   miss: [[2, R`The middle term is $-1\cdot(0 - k) = +k$, so $\det = 2 + k$.`]] }],
 ['ck', { k: 'choice', q: R`A $5\times5$ matrix $A$ has a nonzero $\mathbf x$ with $A\mathbf x = \mathbf 0$. Which is true?`, o: [
   [R`$\det A = 0$ and some $\mathbf b$ has no solution`, true, R`Right: nullity $\ge 1$ breaks every condition at once.`],
   [R`$A$ is invertible but not one-to-one`, false, R`For square matrices those cannot be separated.`],
   [R`$\operatorname{Col}(A) = \mathbb R^5$`, false, R`Rank $= 5 - \text{nullity} \le 4$.`]],
   hint: R`Nullity is at least 1.`, sol: R`Nullity $\ge 1$, so rank $\le 4$, $\det A = 0$, and $\operatorname{Col}(A) \ne \mathbb R^5$.` }]
]},
{ id: 'l11', lv: 3, title: 'The basis theorem: counting replaces checking', goal: 'Show p vectors form a basis of a p-dimensional space by checking just one condition.', b: [
 ['p', R`Once you know $\dim H = p$, half the work disappears. Any $p$ independent vectors in $H$ automatically span it, and any $p$ vectors that span $H$ are automatically independent.`],
 ['an', R`If a jigsaw has exactly 3 missing pieces, any 3 pieces that fit without overlapping complete it. You do not have to check the whole picture.`],
 ['rule', 'Basis theorem', R`If $\dim H = p \ge 1$, then for $p$ vectors <b>in $H$</b>: independent $\iff$ spanning $\iff$ basis.`],
 ['ex', 'Half the check', R`Show $(1,1,0)$, $(0,1,1)$, $(1,0,1)$ form a basis of $\mathbb R^3$.`, [
   R`$\dim\mathbb R^3 = 3$ and we have 3 vectors.`,
   R`They are independent (Chapter 1, Lesson 8: three pivots).`,
   R`By the basis theorem they span $\mathbb R^3$ too, so they form a basis ✓.`]],
 ['trap', R`Counting without checking either condition. Three vectors in $\mathbb R^3$ can easily be dependent. And the vectors must lie in $H$: two independent vectors in $\mathbb R^3$ are not a basis of a given plane unless both lie on it.`],
 ['ck', { k: 'choice', q: R`$H$ is a plane through the origin in $\mathbb R^3$, and $\mathbf u, \mathbf v \in H$ are not parallel. Are they a basis of $H$?`, o: [
   [R`Yes: 2 independent vectors in a 2-dimensional space`, true, R`Right: the basis theorem does the spanning check for you.`],
   [R`No: you need 3 vectors because the vectors have 3 entries`, false, R`$\dim H = 2$; the entries count the ambient space.`],
   [R`Only if they are perpendicular`, false, R`Perpendicular is nice, not necessary.`]],
   hint: R`What is $\dim H$?`, sol: R`$\dim H = 2$ and $\mathbf u, \mathbf v \in H$ are independent, so they are a basis.` }]
]},
{ id: 'l12', lv: 3, title: 'Rank–nullity for linear maps', goal: 'Apply dim V = dim image + dim kernel to maps between spaces of polynomials or matrices.', b: [
 ['p', R`A <b>linear map</b> $T : V \to W$ respects addition and scaling. Its <b>image</b> $\operatorname{im}(T)$ is the set of outputs; its <b>kernel</b> $\ker(T)$ is the set of inputs sent to $\mathbf 0$. These are the abstract versions of column space and null space, and the same theorem holds without choosing any matrix.`],
 ['an', R`Conservation of dimension. Every input dimension either survives into the output (image) or is crushed to zero (kernel). None vanish and none are created.`],
 ['rule', 'Rank–nullity, coordinate-free', R`$$\dim V = \dim\operatorname{im}(T) + \dim\ker(T)\qquad (T : V \to W \text{ linear},\ \dim V \lt \infty)$$ $\dim W$ only bounds the image: $\dim\operatorname{im}(T) \le \dim W$. It is not part of the sum.`],
 ['ex', 'Differentiating cubics', R`$D : P_3 \to P_3$, $D(p) = p'$. Check the theorem.`, [
   R`$\dim P_3 = 4$ (basis $1, t, t^2, t^3$).`,
   R`$\ker D$ = constant polynomials, dimension 1.`,
   R`$\operatorname{im} D$ = all polynomials of degree $\le 2$, dimension 3.`,
   R`$4 = 3 + 1$ ✓.`]],
 ['trap', R`Using $\dim W$ in the sum. For $T : \mathbb R^2 \to \mathbb R^5$, the 5 never appears in rank–nullity.`],
 ['ck', { k: 'num', q: R`$T : P_4 \to \mathbb R$, $T(p) = p(1)$. What is $\dim\ker T$?`, a: 4,
   hint: R`$\dim P_4 = 5$. Is $T$ onto $\mathbb R$?`, sol: R`$T$ is onto (constants $c$ map to $c$), so $\dim\operatorname{im} = 1$ and $\dim\ker = 5 - 1 = 4$.`,
   miss: [[3, R`$P_4$ has basis $1, t, t^2, t^3, t^4$: dimension 5, not 4.`], [5, R`The image has dimension 1, so subtract it.`]] }],
 ['ck', { k: 'num', q: R`$T$ maps $2\times2$ matrices to $\mathbb R$ by $T(A) = \operatorname{tr}(A)$. What is $\dim\ker T$?`, a: 3,
   hint: R`$2\times2$ matrices form a 4-dimensional space.`, sol: R`$T$ is onto, so $\dim\ker = 4 - 1 = 3$ (the trace-zero matrices).`, miss: [[4, R`The image has dimension 1; subtract it.`]] }]
]},
{ id: 'l13', lv: 4, title: 'Rank inequalities', goal: 'Bound the rank of products and sums, and prove rank(AᵀA) = rank(A).', b: [
 ['p', R`Products and sums cannot create rank out of nothing. These inequalities are used constantly in proofs, numerical analysis and the theory of neural networks.`],
 ['an', R`A pipeline is only as wide as its narrowest pipe. Feeding water through two pipes in a row cannot carry more than either pipe alone.`],
 ['rule', 'Rank inequalities (A is m×n, B is n×p)', R`• $\operatorname{rank}(AB) \le \min(\operatorname{rank}A,\ \operatorname{rank}B)$<br>• Sylvester: $\operatorname{rank}A + \operatorname{rank}B - n \le \operatorname{rank}(AB)$<br>• $\operatorname{rank}(A + C) \le \operatorname{rank}A + \operatorname{rank}C$<br>• $\operatorname{rank}(A^{\mathsf T}A) = \operatorname{rank}(A)$<br>• $\operatorname{rank}(\mathbf u\mathbf v^{\mathsf T}) = 1$ for nonzero $\mathbf u, \mathbf v$.`],
 ['ex', 'Proof of the product bound', R`Show $\operatorname{rank}(AB) \le \operatorname{rank}A$ and $\le \operatorname{rank}B$.`, [
   R`$AB\mathbf x = A(B\mathbf x)$, so every output of $AB$ is an output of $A$: $\operatorname{Col}(AB) \subseteq \operatorname{Col}(A)$, hence $\operatorname{rank}(AB) \le \operatorname{rank}A$.`,
   R`If $B\mathbf x = \mathbf 0$ then $AB\mathbf x = \mathbf 0$: $\operatorname{Null}(B) \subseteq \operatorname{Null}(AB)$, so $\operatorname{nullity}(AB) \ge \operatorname{nullity}(B)$.`,
   R`Both have $p$ columns, so by rank–nullity $\operatorname{rank}(AB) = p - \operatorname{nullity}(AB) \le p - \operatorname{nullity}(B) = \operatorname{rank}B$ ✓.`]],
 ['ex', 'Proof that rank(AᵀA) = rank(A)', R`Show $\operatorname{Null}(A^{\mathsf T}A) = \operatorname{Null}(A)$.`, [
   R`If $A\mathbf x = \mathbf 0$, then $A^{\mathsf T}A\mathbf x = \mathbf 0$.`,
   R`If $A^{\mathsf T}A\mathbf x = \mathbf 0$, then $\mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x = \|A\mathbf x\|^2 = 0$, so $A\mathbf x = \mathbf 0$.`,
   R`Same null space, same number of columns $n$, so the same rank ✓. This is why the normal equations of least squares have a unique solution exactly when $A$ has full column rank.`]],
 ['trap', R`Thinking $\operatorname{rank}(AB) = \min(\operatorname{rank}A, \operatorname{rank}B)$. With $A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ and $B = \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}$, both have rank 1 but $AB = 0$.`],
 ['ck', { k: 'num', q: R`$A$ is $5\times3$ with rank 3, and $B$ is $3\times4$ with rank 2. What is $\operatorname{rank}(AB)$?`, a: 2,
   hint: R`Use both the upper bound and Sylvester's lower bound with $n = 3$.`, sol: R`Upper: $\le \min(3,2) = 2$. Lower: $\ge 3 + 2 - 3 = 2$. So exactly 2.`,
   miss: [[3, R`The product cannot exceed $\operatorname{rank}B = 2$.`]] }],
 ['ck', { k: 'num', q: R`What is the rank of the $3\times2$ matrix $\begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}\begin{bmatrix} 4 & 5 \end{bmatrix}$?`, a: 1,
   hint: R`Every column is a multiple of $(1,2,3)$.`, sol: R`Columns $4(1,2,3)$ and $5(1,2,3)$: rank 1.`, miss: [[2, R`Both columns are multiples of $(1,2,3)$.`]] }]
]},
{ id: 'l14', lv: 4, title: 'Rank in practice: numerical rank and low-rank models', goal: 'Find a numerical rank from singular values and count the parameters of a low-rank update.', b: [
 ['p', R`On a computer, row reduction is unreliable for rank: rounding turns exact zeros into tiny nonzeros, so every pivot looks nonzero. Practitioners use the <b>singular values</b> $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ (Chapter 5) instead. The exact rank is the number of nonzero $\sigma_i$; the <b>numerical rank</b> is the number above a tolerance. NumPy's <code>matrix_rank</code> uses $\sigma_1\cdot\max(m,n)\cdot\varepsilon$, with $\varepsilon \approx 2.2\times10^{-16}$.`],
 ['p', R`Low rank is everywhere in modern ML. <b>LoRA</b> fine-tunes a big weight matrix $W$ ($d\times k$) by learning $\Delta W = BA$ with $B$ of size $d\times r$ and $A$ of size $r\times k$. Then $\operatorname{rank}\Delta W \le r$, and there are only $r(d+k)$ trainable numbers instead of $dk$.`],
 ['an', R`Compressing a photo. Most of the picture is carried by a handful of dominant patterns; the rest is fine detail and noise. Rank counts the patterns that matter.`],
 ['rule', 'Numerical rank and LoRA count', R`$$\text{numerical rank} = \#\{\,i : \sigma_i > \text{tol}\,\},\qquad \text{LoRA parameters} = r(d + k)\ \text{ vs }\ dk$$`],
 ['ex', 'A 4096×4096 layer', R`$W$ is $4096\times4096$ and LoRA uses $r = 8$.`, [
   R`Full fine-tuning: $4096^2 = 16{,}777{,}216$ numbers.`,
   R`LoRA: $8(4096 + 4096) = 65{,}536$ numbers.`,
   R`That is $65{,}536 / 16{,}777{,}216 \approx 0.39\%$ of the parameters, and $\operatorname{rank}\Delta W \le 8$ ✓.`]],
 ['trap', R`Trusting the pivot count of noisy data. A $1000\times50$ data matrix with a little measurement noise has exact rank 50 almost surely, even if the signal lives in 3 dimensions. Look for a <b>gap</b> in the singular values instead.`],
 ['ck', { k: 'num', q: R`LoRA on a $1024\times512$ weight matrix with $r = 4$. How many trainable numbers?`, a: 6144,
   hint: R`$r(d + k)$.`, sol: R`$4(1024 + 512) = 4\cdot1536 = 6144$.`, miss: [[524288, R`That is $d\cdot k$, the full matrix.`]] }],
 ['ck', { k: 'choice', q: R`A matrix has singular values $10,\ 3,\ 10^{-9},\ 10^{-12}$. What is its numerical rank for a sensible tolerance?`, o: [
   [R`2`, true, R`Right: a huge gap after $\sigma_2$; the last two are rounding noise.`],
   [R`4`, false, R`That is the exact rank of the stored numbers, but $10^{-9}$ and $10^{-12}$ are numerical noise.`],
   [R`1`, false, R`$\sigma_2 = 3$ is clearly real signal.`]],
   hint: R`Look for the gap.`, sol: R`$\sigma_1, \sigma_2$ are large and $\sigma_3, \sigma_4$ are tiny: numerical rank 2.` }]
]}
  ],
  practice: [
[1, R`Find $\dim\operatorname{span}\{(1,-1,0),\ (0,1,-1),\ (1,0,-1)\}$.`, R`Is the third vector a combination of the first two?`, R`$(1,-1,0) + (0,1,-1) = (1,0,-1)$, so the third is redundant. The first two are not parallel. Dimension 2.`],
[1, R`A $3\times4$ matrix has pivots in columns 1 and 2. Give its rank and nullity.`, R`Pivots and free columns.`, R`Rank 2 (two pivots), nullity $4 - 2 = 2$ (columns 3 and 4 are free).`],
[2, R`For $A = \begin{bmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 4 \\ 3 & 6 & 1 & 5 \end{bmatrix}$, give the rank, the nullity and a basis of $\operatorname{Null}(A)$.`, R`The RREF is $\begin{bmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}$.`, R`Pivots in columns 1, 3: rank 2, nullity 2. Free $c_2, c_4$: $c_1 = -2c_2 - c_4$, $c_3 = -2c_4$. Basis $\{(-2,1,0,0),\ (-1,0,-2,1)\}$. Check the second on row 3 of $A$: $-3 + 0 - 2 + 5 = 0$ ✓.`],
[2, R`$A$ is $8\times5$ with nullity 2. Find its rank and say whether $\operatorname{Col}(A) = \mathbb R^8$.`, R`Rank–nullity uses the 5 columns.`, R`Rank $= 5 - 2 = 3$. $\operatorname{Col}(A)$ is a 3-dimensional subspace of $\mathbb R^8$, so not all of $\mathbb R^8$.`],
[2, R`Can a $4\times7$ matrix have nullity 2?`, R`What rank would that need?`, R`Rank would be $7 - 2 = 5$, but rank $\le \min(4,7) = 4$. Impossible. The smallest possible nullity is $7 - 4 = 3$.`],
[3, R`For which $t$ does $A = \begin{bmatrix} 1 & 2 & 1 \\ 2 & t & 2 \\ 1 & 2 & t \end{bmatrix}$ have rank 3, 2 or 1?`, R`Reduce with $R_2 - 2R_1$ and $R_3 - R_1$, then split into cases.`, R`$R_2 - 2R_1 = (0,\ t-4,\ 0)$, $R_3 - R_1 = (0,\ 0,\ t-1)$. If $t \ne 4$ and $t \ne 1$: three pivots, rank 3. If $t = 4$: rows $(1,2,1), (0,0,0), (0,0,3)$, rank 2. If $t = 1$: rows $(1,2,1), (0,-3,0), (0,0,0)$, rank 2. Rank 1 never happens. (Check: $\det A = (t-1)(t-4)$.)`],
[3, R`$T : P_2 \to \mathbb R^2$, $T(p) = (p(0),\ p(1))$. Find $\dim\ker T$ and $\dim\operatorname{im}T$, and check rank–nullity.`, R`Which quadratics vanish at 0 and at 1?`, R`$\ker T$: $p(0) = p(1) = 0$ means $p = a\,t(t-1)$, dimension 1. $T$ is onto ($p = a + (b-a)t$ hits $(a,b)$), so $\dim\operatorname{im} = 2$. $3 = 2 + 1$ ✓.`],
[3, R`Prove: if $A$ is $m\times n$, $B$ is $n\times p$ and $AB = 0$, then $\operatorname{rank}A + \operatorname{rank}B \le n$.`, R`Where do the columns of $B$ go under $A$?`, R`$AB = 0$ means $A\mathbf b_j = \mathbf 0$ for every column of $B$, so $\operatorname{Col}(B) \subseteq \operatorname{Null}(A)$. Hence $\operatorname{rank}B \le \operatorname{nullity}A = n - \operatorname{rank}A$.`],
[4, R`Use $\dim(U + W) = \dim U + \dim W - \dim(U\cap W)$ to show two different planes through the origin in $\mathbb R^3$ meet in a line.`, R`What is $U + W$ when $U \ne W$?`, R`$U + W$ contains $U$ and a vector of $W$ outside $U$, so it has dimension $\ge 3$, hence $= 3$. Then $3 = 2 + 2 - \dim(U\cap W)$ gives $\dim(U\cap W) = 1$: a line.`],
[4, R`Prove $\operatorname{rank}(A^{\mathsf T}A) = \operatorname{rank}A$ and conclude when the least-squares normal equations $A^{\mathsf T}A\mathbf x = A^{\mathsf T}\mathbf b$ have a unique solution.`, R`Compare null spaces using $\|A\mathbf x\|^2$.`, R`$A\mathbf x = \mathbf 0 \Rightarrow A^{\mathsf T}A\mathbf x = \mathbf 0$. Conversely $A^{\mathsf T}A\mathbf x = \mathbf 0 \Rightarrow \|A\mathbf x\|^2 = \mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x = 0 \Rightarrow A\mathbf x = \mathbf 0$. Same null space and same $n$, so equal ranks. $A^{\mathsf T}A$ is $n\times n$, so it is invertible (unique solution) exactly when $\operatorname{rank}A = n$: full column rank.`],
[4, R`Prove $\operatorname{rank}(A + C) \le \operatorname{rank}A + \operatorname{rank}C$ for $m\times n$ matrices.`, R`Every output of $A + C$ is an output of $A$ plus an output of $C$.`, R`$(A+C)\mathbf x = A\mathbf x + C\mathbf x$, so $\operatorname{Col}(A+C) \subseteq \operatorname{Col}(A) + \operatorname{Col}(C)$. A basis of $\operatorname{Col}A$ together with a basis of $\operatorname{Col}C$ spans the sum, so its dimension is at most $\operatorname{rank}A + \operatorname{rank}C$.`]
  ]
});
}
