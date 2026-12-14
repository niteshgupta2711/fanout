{
COURSE.push({
id: "c2", num: "3.2", title: "Determinants and singularity",
blurb: "One number that tells you how a matrix scales area and volume, whether it flips space, and whether it can be undone.",
lessons: [
{ id: "l1", lv: 1, title: "The determinant measures area change", goal: "Compute a 2 by 2 determinant and read it as an area scale factor.", b: [
 ["p", R`A $2\times 2$ matrix moves every point of the plane. Its two <b>columns</b> tell you where the two unit arrows go: column 1 is where $\langle 1,0\rangle$ lands, column 2 is where $\langle 0,1\rangle$ lands. The unit square (area 1) becomes the parallelogram spanned by the two columns.`],
 ["an", R`Picture a rubber sheet with a grid printed on it. A matrix stretches, shears or turns the sheet. The determinant answers one question: <b>how much bigger did each grid square get?</b> Every shape on the sheet grows by that same factor.`],
 ["rule", "The 2 by 2 determinant", R`$$\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$$ Main diagonal product minus the other diagonal product. The area of the parallelogram spanned by the columns is $|ad - bc|$, and any shape of area $S$ becomes a shape of area $|\det A|\cdot S$.`],
 ["viz", "det2d", "Drag the orange and purple knobs (the two columns). The shaded parallelogram is where the grey unit square goes, and its area is always |det A|. Try the presets."],
 ["ex", "Area of a parallelogram", R`What is $\det\begin{bmatrix} 4 & 3 \\ 1 & 4 \end{bmatrix}$, and what does it say?`, [
   R`Main diagonal: $4 \cdot 4 = 16$. Other diagonal: $3 \cdot 1 = 3$.`,
   R`$\det = 16 - 3 = 13$.`,
   R`The columns $\langle 4,1\rangle$ and $\langle 3,4\rangle$ span a parallelogram of area 13, and every shape becomes 13 times bigger.`]],
 ["trap", R`Doing $ad + bc$ or $ab - cd$. It is always top-left times bottom-right, <b>minus</b> top-right times bottom-left.`],
 ["ck", { k: "num", q: R`Compute $\det\begin{bmatrix} 2 & -3 \\ 4 & 1 \end{bmatrix}$.`, a: 14,
   hint: R`$ad - bc$ with $b = -3$ and $c = 4$.`,
   sol: R`$2\cdot 1 - (-3)\cdot 4 = 2 + 12 = 14$.`,
   miss: [[-10, R`$-(-3)(4)$ is $+12$: subtracting a negative adds.`]] }],
 ["ck", { k: "num", q: R`A shape of area $2.5$ is transformed by $A = \begin{bmatrix} 3 & 1 \\ -1 & 2 \end{bmatrix}$. What is the area of the new shape?`, a: 17.5,
   hint: R`New area $= |\det A| \times$ old area.`,
   sol: R`$\det A = 6 - (-1) = 7$, so the new area is $7 \times 2.5 = 17.5$.`,
   miss: [[7, R`That is the scale factor. Multiply it by the old area, 2.5.`], [12.5, R`$\det A = 3\cdot 2 - 1\cdot(-1) = 7$, not 5.`]] }]
]},
{ id: "l2", lv: 1, title: "The sign: flipped or not", goal: "Read the sign of the determinant as orientation, and zero as flattening.", b: [
 ["p", R`The determinant is a <b>signed</b> area. The size tells you the area factor. The sign tells you whether the picture was mirrored.`],
 ["rule", "Three cases", R`• $\det A > 0$: orientation kept. Going from column 1 to column 2 turns counter-clockwise, like going from the $x$-axis to the $y$-axis.<br>• $\det A \lt 0$: orientation reversed. The picture comes out mirrored, like a reflection.<br>• $\det A = 0$: the plane is squashed onto a line (or a point). Area becomes 0.`],
 ["an", R`Write your name on a transparent sheet. A matrix with positive determinant may stretch or rotate the sheet, but you can still read the name from the front. A negative determinant means you are now reading it from the back.`],
 ["viz", "det2d", "Here column 1 is ⟨1, 3⟩ and column 2 is ⟨2, 4⟩, so det = 4 − 6 = −2: the parallelogram is red because it is mirrored. Drag column 2 across column 1 and watch the sign flip as the area passes through 0.", { a: [1, 3], b: [2, 4] }],
 ["ex", "Reading the sign", R`Classify $A = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ and $B = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$.`, [
   R`$\det A = 0 - 1 = -1$. Area kept, picture mirrored. $A$ swaps $x$ and $y$: a reflection in the line $y = x$.`,
   R`$\det B = 0 - (-1) = 1$. Area kept, not mirrored. $B$ is a rotation by $90°$ counter-clockwise.`]],
 ["ck", { k: "choice", q: R`Which matrix mirrors the plane?`, o: [
   [R`$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$`, true, R`$\det = 4 - 6 = -2 \lt 0$: mirrored, and areas are doubled.`],
   [R`$\begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}$`, false, R`$\det = 6 - 1 = 5 > 0$: not mirrored.`],
   [R`$\begin{bmatrix} 2 & 4 \\ 1 & 2 \end{bmatrix}$`, false, R`$\det = 4 - 4 = 0$: flattened onto a line, not mirrored.`]],
   hint: R`Find the matrix with a negative determinant.`,
   sol: R`Only $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ has $\det \lt 0$ (it is $-2$).` }]
]},
{ id: "l3", lv: 2, title: "Singular means squashed flat", goal: "Connect a zero determinant to dependent columns and to a matrix that cannot be undone.", b: [
 ["p", R`When $\det A = 0$ the two columns lie on one line: one column is a multiple of the other. The whole plane is pressed onto that line. Such a matrix is called <b>singular</b>.`],
 ["an", R`A singular matrix is a paper shredder, not a folder. A fold can be unfolded. Once two different points have been pressed onto the same spot, nothing can tell them apart again, so no matrix can undo it.`],
 ["rule", "Singular, in three equal ways", R`For a square matrix $A$ these say the same thing:<br>• $\det A = 0$<br>• the columns are linearly dependent (for $2\times2$: one column is a multiple of the other)<br>• $A$ has no inverse. Non-singular matrices ($\det A \neq 0$) are exactly the invertible ones.`],
 ["viz", "det2d", "Column 2 is twice column 1, so the parallelogram has no area. Drag either knob slightly off the line and the area comes back.", { a: [2, 1], b: [4, 2] }],
 ["ex", "Find the value that breaks it", R`For which $k$ is $\begin{bmatrix} k & 6 \\ 2 & 3 \end{bmatrix}$ singular?`, [
   R`Set the determinant to zero: $3k - 6\cdot 2 = 0$.`,
   R`$3k = 12$, so $k = 4$.`,
   R`Check: the columns become $\langle 4,2\rangle$ and $\langle 6,3\rangle$, and $\langle 6,3\rangle = 1.5\,\langle 4,2\rangle$ ✓ dependent.`]],
 ["ck", { k: "num", q: R`For which $k$ is $\begin{bmatrix} 2 & k \\ 5 & 10 \end{bmatrix}$ singular?`, a: 4,
   hint: R`Solve $\det = 0$.`,
   sol: R`$2\cdot10 - 5k = 0 \Rightarrow k = 4$. Then column 2 $\langle 4,10\rangle = 2\,\langle 2,5\rangle$.`,
   miss: [[-4, R`$20 - 5k = 0$ gives $k = +4$.`]] }],
 ["ck", { k: "choice", q: R`For which values of $k$ is $\begin{bmatrix} k & 2 \\ 8 & k \end{bmatrix}$ singular?`, o: [
   [R`$k = 4$ or $k = -4$`, true, R`$k^2 - 16 = 0$ has two roots.`],
   [R`$k = 4$ only`, false, R`$k^2 = 16$ also has a negative root.`],
   [R`No value of $k$`, false, R`Try $k = 4$: the columns $\langle 4,8\rangle$ and $\langle 2,4\rangle$ are multiples.`]],
   hint: R`$\det = k\cdot k - 2\cdot 8$.`,
   sol: R`$k^2 - 16 = 0 \Rightarrow k = \pm 4$.` }]
]},
{ id: "l4", lv: 2, title: "Three by three: expanding along a row", goal: "Compute any 3 by 3 determinant with minors and cofactors.", b: [
 ["p", R`A $3\times3$ determinant is the signed volume factor in 3D. You compute it by breaking it into $2\times2$ determinants.`],
 ["rule", "Minors and cofactors", R`The <b>minor</b> $M_{ij}$ is the determinant left after deleting row $i$ and column $j$. The <b>cofactor</b> is $C_{ij} = (-1)^{i+j} M_{ij}$. The signs follow a checkerboard: $$\begin{bmatrix} + & - & + \\ - & + & - \\ + & - & + \end{bmatrix}$$`],
 ["rule", "Cofactor expansion", R`Along row 1: $$\det A = a_{11}C_{11} + a_{12}C_{12} + a_{13}C_{13}$$ You may expand along <b>any</b> row or column and get the same answer. Choose the one with the most zeros.`],
 ["an", R`It works like a family tree. The big determinant asks each entry of one row to bring its own small determinant (what is left when its row and column are crossed out), with a $+$ or $-$ badge from the checkerboard.`],
 ["ex", "A full expansion", R`Compute $\det\begin{bmatrix} 2 & 1 & 0 \\ 1 & 3 & 1 \\ 0 & 1 & 2 \end{bmatrix}$.`, [
   R`Entry $2$ (sign $+$): delete row 1, column 1, leaving $\begin{vmatrix} 3 & 1 \\ 1 & 2 \end{vmatrix} = 6 - 1 = 5$. Contribution $+2\cdot5 = 10$.`,
   R`Entry $1$ (sign $-$): delete row 1, column 2, leaving $\begin{vmatrix} 1 & 1 \\ 0 & 2 \end{vmatrix} = 2 - 0 = 2$. Contribution $-1\cdot2 = -2$.`,
   R`Entry $0$ (sign $+$): contributes nothing, whatever its minor is.`,
   R`$\det = 10 - 2 + 0 = 8$.`]],
 ["trap", R`Forgetting the checkerboard sign on the middle term. The pattern along row 1 is $+,\ -,\ +$.`],
 ["ck", { k: "num", q: R`For $B = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 10 \end{bmatrix}$, find the cofactor $C_{12}$.`, a: 2,
   hint: R`Delete row 1 and column 2, take that $2\times2$ determinant, then apply the sign $(-1)^{1+2}$.`,
   sol: R`$M_{12} = \begin{vmatrix} 4 & 6 \\ 7 & 10 \end{vmatrix} = 40 - 42 = -2$, and $C_{12} = (-1)^3(-2) = 2$.`,
   miss: [[-2, R`That is the minor $M_{12}$. Position $(1,2)$ has sign $-$, so $C_{12} = -M_{12}$.`]] }],
 ["ck", { k: "num", q: R`Now compute $\det B$ for the same $B = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 10 \end{bmatrix}$.`, a: -3,
   hint: R`$C_{11} = 50 - 48$, $C_{12} = 2$ (from above), $C_{13} = 32 - 35$.`,
   sol: R`$\det B = 1\cdot(50 - 48) + 2\cdot 2 + 3\cdot(32 - 35) = 2 + 4 - 9 = -3$.`,
   miss: [[-11, R`You used $-2$ for the middle term. $C_{12} = +2$, so the middle contribution is $+4$.`]] }]
]},
{ id: "l5", lv: 2, title: "Shortcuts: zeros and triangles", goal: "Spot the matrices whose determinant you can read off almost instantly.", b: [
 ["rule", "Triangular matrices", R`If every entry below the main diagonal is 0 (or every entry above it), the determinant is the <b>product of the diagonal</b>: $$\det\begin{bmatrix} a & * & * \\ 0 & d & * \\ 0 & 0 & f \end{bmatrix} = a\,d\,f$$ This holds for any size, and so for diagonal matrices too.`],
 ["rule", "Zero rows and repeated rows", R`• A row (or column) of zeros gives $\det = 0$.<br>• Two equal rows, or one row a multiple of another, give $\det = 0$.<br>• Expand along the row or column with the most zeros: zero entries contribute nothing.`],
 ["ex", "Triangular, then zero-rich", R`Compute $\det\begin{bmatrix} 3 & 5 & -2 \\ 0 & 2 & 7 \\ 0 & 0 & -5 \end{bmatrix}$ and $\det\begin{bmatrix} 1 & 0 & 2 \\ 3 & 0 & 1 \\ 4 & 5 & 6 \end{bmatrix}$.`, [
   R`First matrix is upper triangular: $3\cdot2\cdot(-5) = -30$. The numbers above the diagonal do not matter.`,
   R`Second matrix: column 2 has two zeros, so expand down column 2. Only the entry $5$ at position $(3,2)$ counts.`,
   R`Its sign is $(-1)^{3+2} = -1$ and its minor is $\begin{vmatrix} 1 & 2 \\ 3 & 1 \end{vmatrix} = 1 - 6 = -5$.`,
   R`$\det = 5 \cdot (-1)\cdot(-5) = 25$.`]],
 ["rule", "Sarrus (3 by 3 only)", R`Copy the first two columns to the right. Add the three down-right diagonal products and subtract the three up-right ones. It is quick but it is <b>only</b> valid for $3\times3$. For $4\times4$ and up, use expansion or row reduction.`],
 ["ck", { k: "num", q: R`Compute $\det\begin{bmatrix} 2 & 0 & 0 & 0 \\ 7 & -1 & 0 & 0 \\ 3 & 9 & 4 & 0 \\ 1 & 5 & 8 & -6 \end{bmatrix}$.`, a: 48,
   hint: R`Everything above the diagonal is 0. What does that make the matrix?`,
   sol: R`Lower triangular, so multiply the diagonal: $2\cdot(-1)\cdot4\cdot(-6) = 48$.`,
   miss: [[-48, R`Two negative factors: $(-1)$ and $(-6)$. Their product is positive.`]] }],
 ["ck", { k: "choice", q: R`What is $\det\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 5 & -1 & 7 \end{bmatrix}$?`, o: [
   [R`$0$`, true, R`Row 2 is twice row 1, so the rows are dependent.`],
   [R`$-30$`, false, R`No calculation is needed: look at rows 1 and 2.`],
   [R`$42$`, false, R`Look for a row that is a multiple of another.`]],
   hint: R`Compare row 2 with row 1.`,
   sol: R`Row 2 $= 2\times$ row 1, so $\det = 0$.` }]
]},
{ id: "l6", lv: 3, title: "How row operations change the determinant", goal: "Predict the effect of each row move, and use elimination to compute big determinants.", b: [
 ["rule", "The three row moves", R`• <b>Swap</b> two rows: the determinant changes sign.<br>• <b>Scale</b> one row by $k$: the determinant is multiplied by $k$.<br>• <b>Add</b> a multiple of one row to another: the determinant does <b>not</b> change.<br>Everything said here about rows is also true for columns, because $\det A^{\mathsf T} = \det A$.`],
 ["an", R`Think of the parallelogram again. Sliding one side along the direction of the other (a shear) leaves the base and height alone, so the area is unchanged. Swapping the two sides flips the orientation. Stretching one side by $k$ stretches the area by $k$.`],
 ["ex", "Determinant by elimination", R`Compute $\det\begin{bmatrix} 1 & 2 & 1 \\ 2 & 5 & 3 \\ -1 & 1 & 4 \end{bmatrix}$ by reducing to triangular form.`, [
   R`$R_2 - 2R_1$ gives $(0, 1, 1)$. $R_3 + R_1$ gives $(0, 3, 5)$. Adding multiples of rows changes nothing.`,
   R`$R_3 - 3R_2$ gives $(0, 0, 2)$. Still no change.`,
   R`Now it is triangular with diagonal $1, 1, 2$, so $\det = 1\cdot1\cdot2 = 2$.`]],
 ["ck", { k: "vec", q: R`A $3\times3$ matrix $A$ has $\det A = 5$. Give the determinant after each single move, applied to $A$: (1) swap rows 1 and 2, (2) multiply row 2 by 4, (3) add 3 times row 1 to row 3.`, a: [-5, 20, 5], l: ["after (1)", "after (2)", "after (3)"],
   hint: R`Swap flips the sign, scaling a row scales the determinant, adding a multiple of a row does nothing.`,
   sol: R`(1) $-5$, (2) $4\cdot5 = 20$, (3) $5$, unchanged.`,
   miss: [[[-5, 20, 15], R`Adding a multiple of another row never changes the determinant.`], [[-5, 320, 5], R`Only one row was multiplied by 4, so the factor is $4$, not $4^3$.`]] }],
 ["ck", { k: "num", q: R`Compute $\det\begin{bmatrix} 2 & 4 & 2 \\ 1 & 3 & 4 \\ 3 & 7 & 9 \end{bmatrix}$.`, a: 6,
   hint: R`Pull the factor 2 out of row 1 first, then eliminate below the first pivot.`,
   sol: R`$\det = 2\det\begin{bmatrix} 1 & 2 & 1 \\ 1 & 3 & 4 \\ 3 & 7 & 9 \end{bmatrix}$. $R_2 - R_1 = (0,1,3)$, $R_3 - 3R_1 = (0,1,6)$, then $R_3 - R_2 = (0,0,3)$. Diagonal product $1\cdot1\cdot3 = 3$, so $\det = 2\cdot3 = 6$.`,
   miss: [[3, R`You took the factor 2 out of row 1 but did not multiply it back in.`]] }]
]},
{ id: "l7", lv: 3, title: "Products, transposes, inverses and scalars", goal: "Use the algebra rules of determinants, and avoid the two classic traps.", b: [
 ["rule", "The rules", R`For $n\times n$ matrices $A$ and $B$: $$\det(AB) = \det A\,\det B \qquad \det(A^{\mathsf T}) = \det A$$ $$\det(A^{-1}) = \frac{1}{\det A} \qquad \det(kA) = k^n \det A$$`],
 ["an", R`Doing two transformations in a row multiplies their area factors: stretch areas by 3, then by 2, and the total is 6. Undoing a stretch by 3 must shrink areas by 3, which is why $\det(A^{-1}) = 1/\det A$.`],
 ["trap", R`$\det(kA) \neq k\det A$. Multiplying the matrix by $k$ multiplies <b>every</b> row by $k$, so the factor $k$ appears $n$ times. And $\det(A + B) \neq \det A + \det B$ in general: there is no rule for sums.`],
 ["ex", "Combining the rules", R`$A$ and $B$ are $3\times3$ with $\det A = 2$ and $\det B = -3$. Find $\det(2A)$ and $\det(A^{\mathsf T}B^{-1})$.`, [
   R`$\det(2A) = 2^3\det A = 8\cdot 2 = 16$.`,
   R`$\det(A^{\mathsf T}B^{-1}) = \det A^{\mathsf T}\cdot\det B^{-1} = 2\cdot\dfrac{1}{-3} = -\dfrac23$.`]],
 ["ck", { k: "vec", q: R`Same $A, B$ ($3\times3$, $\det A = 2$, $\det B = -3$). Find $\det(AB)$, $\det(-A)$ and $\det(A^{-1}B^2)$.`, a: [-6, -2, 4.5], l: ["det(AB)", "det(−A)", "det(A⁻¹B²)"],
   hint: R`$-A = (-1)A$, and $n = 3$ is odd.`,
   sol: R`$\det(AB) = 2(-3) = -6$. $\det(-A) = (-1)^3\cdot2 = -2$. $\det(A^{-1}B^2) = \tfrac12\cdot(-3)^2 = 4.5$.`,
   miss: [[[-6, 2, 4.5], R`$\det(-A) = (-1)^3\det A$, and $(-1)^3 = -1$.`], [[-6, -2, -4.5], R`$\det(B^2) = (\det B)^2 = 9$, which is positive.`]] }]
]},
{ id: "l8", lv: 3, title: "Volume in 3D", goal: "Use a 3 by 3 determinant as the volume of a box, and as a test for three vectors lying in one plane.", b: [
 ["rule", "Parallelepiped volume", R`Three vectors $\mathbf u, \mathbf v, \mathbf w$ in 3D span a slanted box (a parallelepiped). Put them in as the columns (or rows) of a matrix: $$\text{volume} = \left|\det\begin{bmatrix} \mathbf u & \mathbf v & \mathbf w\end{bmatrix}\right| = |\mathbf u\cdot(\mathbf v\times\mathbf w)|$$ The tetrahedron with the same three edges from one corner has volume $\tfrac16$ of that.`],
 ["an", R`A deck of cards is a box. Push the deck sideways so it leans: the cards slide but each one keeps its area, and the height is the same, so the volume is unchanged. The determinant measures exactly this leaning-box volume.`],
 ["rule", "Coplanar test", R`$\det\begin{bmatrix} \mathbf u & \mathbf v & \mathbf w\end{bmatrix} = 0$ exactly when the box is flat, which means the three vectors lie in one plane through the origin (they are dependent).`],
 ["ex", "A box", R`Find the volume of the box spanned by $\langle 1,0,0\rangle$, $\langle 1,2,0\rangle$ and $\langle 0,1,3\rangle$.`, [
   R`As columns: $\begin{bmatrix} 1 & 1 & 0 \\ 0 & 2 & 1 \\ 0 & 0 & 3 \end{bmatrix}$.`,
   R`Upper triangular, so $\det = 1\cdot2\cdot3 = 6$.`,
   R`Volume $6$. The tetrahedron on the same three edges has volume $1$.`]],
 ["ck", { k: "num", q: R`Find the volume of the box spanned by $\langle 2,0,1\rangle$, $\langle 1,1,0\rangle$ and $\langle 0,1,3\rangle$.`, a: 7,
   hint: R`Put the vectors in as rows and expand along row 1 (it has a zero).`,
   sol: R`$\det\begin{bmatrix} 2 & 0 & 1 \\ 1 & 1 & 0 \\ 0 & 1 & 3 \end{bmatrix} = 2(3 - 0) - 0 + 1(1 - 0) = 7$.`,
   miss: [[5, R`The last cofactor has sign $+$: $+1\cdot(1\cdot1 - 1\cdot0) = +1$.`]] }],
 ["ck", { k: "choice", q: R`Do $\langle 1,2,3\rangle$, $\langle 4,5,6\rangle$ and $\langle 7,8,9\rangle$ lie in one plane through the origin?`, o: [
   [R`Yes, the determinant is 0`, true, R`$\langle 7,8,9\rangle = 2\langle 4,5,6\rangle - \langle 1,2,3\rangle$, so they are dependent.`],
   [R`No, they span a box of positive volume`, false, R`Compute the determinant: $1(45 - 48) - 2(36 - 42) + 3(32 - 35) = -3 + 12 - 9 = 0$.`]],
   hint: R`Compute the $3\times3$ determinant.`,
   sol: R`$\det = -3 + 12 - 9 = 0$, so the box is flat: the vectors are coplanar.` }]
]},
{ id: "l9", lv: 3, title: "The singularity test in full", goal: "Know every statement that is equivalent to det A ≠ 0, and use it to find breaking values.", b: [
 ["rule", "The invertible matrix chain", R`For a square $n\times n$ matrix $A$, either <b>all</b> of these are true or <b>none</b> is:<br>1. $\det A \neq 0$<br>2. $A$ has an inverse<br>3. the columns (and rows) are linearly independent<br>4. $\operatorname{rank} A = n$<br>5. $A\mathbf x = \mathbf 0$ has only the solution $\mathbf x = \mathbf 0$<br>6. $A\mathbf x = \mathbf b$ has exactly one solution for every $\mathbf b$<br>7. $0$ is not an eigenvalue of $A$`],
 ["an", R`These are seven doors into the same room. To show a matrix is invertible, walk through whichever door is easiest. A determinant is a quick door for small matrices with symbols in them.`],
 ["ex", "Where does it break?", R`For which $k$ is $\begin{bmatrix} 1 & 2 & k \\ 0 & 1 & 2 \\ 1 & 0 & 1 \end{bmatrix}$ singular?`, [
   R`Expand along row 1: $1(1 - 0) - 2(0 - 2) + k(0 - 1)$.`,
   R`$= 1 + 4 - k = 5 - k$.`,
   R`Singular exactly when $k = 5$. For every other $k$ the system $A\mathbf x = \mathbf b$ has exactly one solution.`]],
 ["ck", { k: "choice", q: R`For which $k$ is $\begin{bmatrix} k & 1 & 0 \\ 1 & k & 0 \\ 0 & 0 & 2 \end{bmatrix}$ singular?`, o: [
   [R`$k = 1$ or $k = -1$`, true, R`$\det = 2(k^2 - 1)$, which is zero at $k = \pm1$.`],
   [R`$k = 2$`, false, R`The 2 in the corner is fixed; the determinant is $2(k^2 - 1)$.`],
   [R`$k = 0$`, false, R`At $k = 0$: $\det = 2(0 - 1) = -2 \neq 0$.`]],
   hint: R`Expand along row 3 or column 3: only the entry 2 is nonzero there.`,
   sol: R`$\det = 2\begin{vmatrix} k & 1 \\ 1 & k \end{vmatrix} = 2(k^2 - 1)$, so $k = \pm 1$.` }],
 ["ck", { k: "choice", q: R`A $4\times4$ matrix has a column equal to the sum of two other columns. Which statement is true?`, o: [
   [R`$A\mathbf x = \mathbf 0$ has a solution with $\mathbf x \neq \mathbf 0$`, true, R`Dependent columns: if column 4 = column 1 + column 2, then $\mathbf x = (1, 1, 0, -1)$ gives $A\mathbf x = \mathbf 0$.`],
   [R`$A$ is invertible`, false, R`Dependent columns put $A$ on the singular side of the chain.`],
   [R`$\operatorname{rank} A = 4$`, false, R`Dependent columns mean the rank is less than 4.`]],
   hint: R`Dependent columns is one of the links in the chain.`,
   sol: R`The columns are dependent, so every statement in the chain is false: $\det A = 0$, no inverse, rank $\lt 4$, and $A\mathbf x = \mathbf 0$ has nonzero solutions.` }]
]},
{ id: "l10", lv: 4, title: "Small determinant is not nearly singular", goal: "Understand why the size of det A is a poor measure of how close a matrix is to singular.", b: [
 ["p", R`It is tempting to think "$\det A$ is tiny, so $A$ is almost singular". That is wrong, because the determinant multiplies together the scaling in every direction.`],
 ["ex", "Two misleading matrices", R`Compare $A = 0.1\,I_{10}$ (the $10\times10$ identity times $0.1$) with $B = \begin{bmatrix} 1 & 1 \\ 1 & 1.0001 \end{bmatrix}$.`, [
   R`$\det A = 0.1^{10} = 10^{-10}$, which is tiny. But $A^{-1} = 10\,I_{10}$ exists and is perfectly well-behaved: $A$ just shrinks everything evenly.`,
   R`$\det B = 1.0001 - 1 = 0.0001$. Here the columns $\langle 1,1\rangle$ and $\langle 1, 1.0001\rangle$ point almost the same way. $B$ really is close to singular: a tiny change in $\mathbf b$ can swing the solution of $B\mathbf x = \mathbf b$ wildly.`,
   R`Multiply $B$ by 1000 and its determinant becomes $10^6\cdot 0.0001 = 100$, yet it is exactly as close to singular as before.`]],
 ["rule", "The better measure", R`What matters is the <b>ratio</b> of the strongest stretch to the weakest stretch, called the <b>condition number</b> $\kappa(A)$. It does not change when you scale $A$. $\kappa$ near 1 is healthy; a huge $\kappa$ means nearly singular. In machine learning, a huge condition number makes training slow and solutions unstable.`],
 ["ck", { k: "choice", q: R`Which statement is correct?`, o: [
   [R`Multiplying a matrix by 1000 changes its determinant but not how close it is to singular`, true, R`The determinant scales by $1000^n$, while the condition number is unchanged.`],
   [R`If $\det A = 10^{-12}$ then $A$ is numerically singular`, false, R`$10^{-1}I_{12}$ has that determinant and is perfectly invertible.`],
   [R`A large determinant guarantees a well-behaved matrix`, false, R`Scale $B$ above by 1000: big determinant, still nearly singular.`]],
   hint: R`What happens to $\det(cA)$ and to the shape of the transformation when you scale by $c$?`,
   sol: R`Scaling changes $\det$ by $c^n$ but not the ratio of stretches, so the determinant's size alone cannot measure near-singularity.` }]
]},
{ id: "l11", lv: 4, title: "Special structures", goal: "Compute determinants of block, orthogonal and rank-one-update matrices without expanding.", b: [
 ["rule", "Block triangular", R`$$\det\begin{bmatrix} A & B \\ 0 & D \end{bmatrix} = \det A\cdot\det D$$ where $A$ and $D$ are square blocks. The block $B$ does not matter, just like the entries above the diagonal of a triangular matrix.`],
 ["rule", "Orthogonal matrices", R`If $Q^{\mathsf T}Q = I$ (rotations and reflections), then $(\det Q)^2 = \det(Q^{\mathsf T})\det Q = \det I = 1$, so $\det Q = \pm1$. Rotations have $+1$, reflections $-1$. They never change volume.`],
 ["rule", "Rank one updates", R`A matrix $\mathbf u\mathbf v^{\mathsf T}$ (column times row) has rank 1, so for $n \ge 2$ its determinant is 0. Adding it to the identity gives the <b>matrix determinant lemma</b>: $$\det(I + \mathbf u\mathbf v^{\mathsf T}) = 1 + \mathbf v^{\mathsf T}\mathbf u$$`],
 ["ex", "Without expanding", R`Find $\det(I + \mathbf u\mathbf v^{\mathsf T})$ for $\mathbf u = (1,2,3)$, $\mathbf v = (1,0,1)$.`, [
   R`$\mathbf v^{\mathsf T}\mathbf u = 1\cdot1 + 0\cdot2 + 1\cdot3 = 4$.`,
   R`$\det = 1 + 4 = 5$.`,
   R`Check by writing it out: $I + \mathbf u\mathbf v^{\mathsf T} = \begin{bmatrix} 2 & 0 & 1 \\ 2 & 1 & 2 \\ 3 & 0 & 4 \end{bmatrix}$. Expand down column 2: $1\cdot(8 - 3) = 5$ ✓`]],
 ["ck", { k: "num", q: R`Find $\det(I + \mathbf u\mathbf u^{\mathsf T})$ for $\mathbf u = (1, 2, 2)$.`, a: 10,
   hint: R`Use the lemma with $\mathbf v = \mathbf u$.`,
   sol: R`$\mathbf u^{\mathsf T}\mathbf u = 1 + 4 + 4 = 9$, so $\det = 1 + 9 = 10$.`,
   miss: [[9, R`Do not forget the $1 +$ in the lemma.`]] }],
 ["ck", { k: "num", q: R`Compute $\det\begin{bmatrix} 2 & 1 & 7 & 9 \\ 1 & 1 & 4 & 6 \\ 0 & 0 & 3 & 1 \\ 0 & 0 & 2 & 2 \end{bmatrix}$.`, a: 4,
   hint: R`Block upper triangular: top-left $2\times2$ block and bottom-right $2\times2$ block.`,
   sol: R`$\det\begin{bmatrix} 2 & 1 \\ 1 & 1\end{bmatrix}\cdot\det\begin{bmatrix} 3 & 1 \\ 2 & 2\end{bmatrix} = 1\cdot 4 = 4$.` }]
]},
{ id: "l12", lv: 4, title: "Determinant puzzles and proofs", goal: "Use the rules to prove facts without computing a single entry.", b: [
 ["p", R`At the extreme end, questions give you an equation that a matrix satisfies, and ask what its determinant must be. The trick is always the same: <b>take the determinant of both sides</b> and use the product rules.`],
 ["ex", "Three classic proofs", R`(a) $A$ is $3\times3$ with $A^{\mathsf T} = -A$. (b) $A^2 = A$. (c) Can a real $3\times3$ matrix satisfy $A^2 = -I$?`, [
   R`(a) $\det A = \det A^{\mathsf T} = \det(-A) = (-1)^3\det A = -\det A$. So $2\det A = 0$ and $\det A = 0$. Every odd-size skew-symmetric matrix is singular.`,
   R`(b) $(\det A)^2 = \det A$, so $\det A(\det A - 1) = 0$: $\det A$ is 0 or 1.`,
   R`(c) $(\det A)^2 = \det(-I) = (-1)^3 = -1$. No real number squares to $-1$, so no. (For $2\times2$ it is possible: a $90°$ rotation does it.)`]],
 ["ck", { k: "num", q: R`A real $3\times3$ matrix satisfies $A^3 = 8I$. What is $\det A$?`, a: 8,
   hint: R`Take determinants: $\det(A^3) = (\det A)^3$ and $\det(8I_3) = 8^3$.`,
   sol: R`$(\det A)^3 = 8^3 = 512$, so $\det A = 8$.`,
   miss: [[2, R`$\det(8I)$ for a $3\times3$ is $8^3$, not 8.`], [512, R`That is $(\det A)^3$. Take the cube root.`]] }],
 ["ck", { k: "choice", q: R`$A$ is $5\times5$ and $AB = 0$ for some nonzero matrix $B$. What can you conclude?`, o: [
   [R`$\det A = 0$`, true, R`If $A$ were invertible, $B = A^{-1}AB = A^{-1}0 = 0$, contradicting $B \neq 0$.`],
   [R`$\det B \neq 0$`, false, R`If $B$ were invertible, $A = 0$, and then $AB = 0$ holds anyway. Nothing forces $B$ to be invertible.`],
   [R`$A = 0$`, false, R`Many nonzero singular $A$ work, e.g. $A$ with one nonzero entry.`]],
   hint: R`Assume $A$ is invertible and multiply $AB = 0$ by $A^{-1}$.`,
   sol: R`An invertible $A$ would give $B = 0$. So $A$ is singular: $\det A = 0$.` }]
]}
],
practice: [
 [1, R`Compute $\det\begin{bmatrix} 7 & 3 \\ 4 & 2 \end{bmatrix}$.`, R`$ad - bc$.`, R`$14 - 12 = 2$.`],
 [1, R`Find the area of the triangle with corners $(1,1)$, $(4,2)$ and $(2,5)$.`, R`Use edge vectors from $(1,1)$; a triangle is half the parallelogram.`, R`Edges $\langle 3,1\rangle$ and $\langle 1,4\rangle$. $\det = 12 - 1 = 11$, so the area is $11/2 = 5.5$.`],
 [2, R`Compute $\det\begin{bmatrix} 2 & -1 & 3 \\ 0 & 4 & 1 \\ 0 & 0 & -3 \end{bmatrix}$.`, R`Triangular.`, R`$2\cdot4\cdot(-3) = -24$.`],
 [2, R`Compute $\det\begin{bmatrix} 2 & 0 & 1 \\ 1 & 3 & 2 \\ 1 & 1 & 2 \end{bmatrix}$.`, R`Expand along row 1, which has a zero.`, R`$2(6 - 2) - 0 + 1(1 - 3) = 8 - 2 = 6$.`],
 [3, R`$A$ is $3\times3$ with $\det A = -2$. Find $\det(A^{-1})$, $\det(-A)$, $\det(A^{\mathsf T}A)$ and $\det(3A^{-1})$.`, R`$\det(kA) = k^n\det A$ and $\det(A^{-1}) = 1/\det A$.`, R`$-\tfrac12$; $(-1)^3(-2) = 2$; $(-2)(-2) = 4$; $27\cdot(-\tfrac12) = -13.5$.`],
 [3, R`For which $x$ is $\begin{bmatrix} x & 1 & 1 \\ 1 & x & 1 \\ 1 & 1 & x \end{bmatrix}$ singular?`, R`Expand and factor; try $x = 1$ first.`, R`$\det = x(x^2 - 1) - (x - 1) + (1 - x) = x^3 - 3x + 2 = (x - 1)^2(x + 2)$. Singular for $x = 1$ or $x = -2$.`],
 [3, R`Find the volume of the tetrahedron with corners $(0,0,0)$, $(2,0,0)$, $(0,3,0)$ and $(0,0,1)$.`, R`$\tfrac16|\det|$ of the three edge vectors from the origin.`, R`$\det = 2\cdot3\cdot1 = 6$ (diagonal), so the volume is $6/6 = 1$.`],
 [4, R`A $3\times3$ matrix has rows $\mathbf r_1, \mathbf r_2, \mathbf r_3$ and determinant 4. Find the determinant of the matrix with rows (a) $\mathbf r_1 + \mathbf r_2,\ \mathbf r_2,\ 2\mathbf r_3$; (b) $\mathbf r_3,\ \mathbf r_2,\ \mathbf r_1$; (c) $\mathbf r_1 - \mathbf r_2,\ \mathbf r_2 - \mathbf r_3,\ \mathbf r_3 - \mathbf r_1$.`, R`Track each row move. For (c), add the three rows together.`, R`(a) Adding $\mathbf r_2$ changes nothing, doubling row 3 doubles it: $8$. (b) One swap (rows 1 and 3): $-4$. (c) The three rows add up to $\mathbf 0$, so they are dependent: $0$.`],
 [4, R`Prove that if $A$ is $n\times n$ with $n$ odd and $A^{\mathsf T} = -A$, then $A$ is not invertible.`, R`Take the determinant of both sides of $A^{\mathsf T} = -A$.`, R`$\det A = \det A^{\mathsf T} = \det(-A) = (-1)^n\det A = -\det A$, so $\det A = 0$ and $A$ is singular.`],
 [4, R`Find $\det M$ where $M$ is the $4\times4$ matrix with 2 on the diagonal and 1 everywhere else.`, R`$M = I + \mathbf u\mathbf u^{\mathsf T}$ with $\mathbf u = (1,1,1,1)$.`, R`By the lemma, $\det M = 1 + \mathbf u^{\mathsf T}\mathbf u = 1 + 4 = 5$.`]
]
});
}
