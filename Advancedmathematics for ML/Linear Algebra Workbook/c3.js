{
COURSE.push({
id: "c3", num: "3.3", title: "Solving linear systems",
blurb: "Elimination, echelon forms, free variables, the rank test, Cramer's rule and least squares.",
lessons: [
{ id: "l1", lv: 1, title: "What a system of equations asks", goal: "Know what a solution is, and test a candidate.", b: [
 ["p", R`A <b>linear system</b> is a list of equations where every unknown appears only to the first power, multiplied by a number. A <b>solution</b> is one choice of the unknowns that makes <b>every</b> equation true at the same time.`],
 ["an", R`Each equation is a clue in a detective story. One clue alone fits many suspects (a whole line of points). The solution is the suspect who fits every clue at once: where all the lines cross.`],
 ["viz", "lines2x2", "Each equation is a line. Here x + y = 3 (blue) and 2x − y = 3 (orange) cross at (2, 1). Change any number and watch the crossing point move.", { q: [1, 1, 3, 2, -1, 3] }],
 ["ex", "Testing a candidate", R`Is $(2,1)$ a solution of $x + y = 3$ and $2x - y = 3$? Is $(3,0)$?`, [
   R`$(2,1)$: $2 + 1 = 3$ ✓ and $4 - 1 = 3$ ✓. Both true, so it is a solution.`,
   R`$(3,0)$: $3 + 0 = 3$ ✓ but $6 - 0 = 6 \neq 3$ ✗. It is on the first line only, so it is not a solution.`]],
 ["ck", { k: "choice", q: R`Which point solves $3x + 2y = 1$ and $x - 4y = 5$?`, o: [
   [R`$(1, -1)$`, true, R`$3 - 2 = 1$ ✓ and $1 + 4 = 5$ ✓`],
   [R`$(5, 0)$`, false, R`It fits the second equation, but $3\cdot5 + 0 = 15 \neq 1$.`],
   [R`$(-1, 2)$`, false, R`$-3 + 4 = 1$ ✓, but $-1 - 8 = -9 \neq 5$.`]],
   hint: R`Put each point into both equations.`,
   sol: R`Only $(1,-1)$ satisfies both: $3(1) + 2(-1) = 1$ and $1 - 4(-1) = 5$.` }]
]},
{ id: "l2", lv: 1, title: "One, none or infinitely many", goal: "Recognise the only three possible outcomes of a linear system.", b: [
 ["rule", "The three outcomes", R`Every linear system has exactly one of:<br>• <b>exactly one</b> solution (the lines cross once)<br>• <b>no</b> solution (parallel lines, the system is <b>inconsistent</b>)<br>• <b>infinitely many</b> solutions (the same line twice)<br>Never exactly two: if $\mathbf x_1$ and $\mathbf x_2$ are both solutions, every point $\mathbf x_1 + t(\mathbf x_2 - \mathbf x_1)$ on the line through them is one too.`],
 ["viz", "lines2x2", "Use the presets: One crossing, Parallel, Same line. Notice that det A = 0 in exactly the two cases where there is not a single crossing."],
 ["an", R`Two train tracks: they cross at one level crossing, they run side by side forever and never meet, or they are the very same track.`],
 ["ex", "Classify without solving", R`Classify $x + 2y = 4,\ 2x + 4y = 9$ and $x + 2y = 4,\ 2x + 4y = 8$.`, [
   R`In both, the second left side is twice the first: $2(x + 2y) = 2x + 4y$. The lines are parallel or the same.`,
   R`First system: twice the first right side is 8, but the second says 9. Parallel lines: <b>no solution</b>.`,
   R`Second system: $2\cdot4 = 8$ matches. The second equation is the first one doubled: <b>infinitely many</b> solutions.`]],
 ["ck", { k: "choice", q: R`How many solutions does $3x - y = 2,\ -6x + 2y = -4$ have?`, o: [
   [R`Infinitely many`, true, R`The second equation is $-2$ times the first, right side included.`],
   [R`None`, false, R`Check the right side: $-2\cdot2 = -4$ matches, so they are the same line.`],
   [R`Exactly one`, false, R`The left sides are multiples ($\det = 6 - 6 = 0$), so there cannot be exactly one.`]],
   hint: R`Is the second equation a multiple of the first? Check the right side too.`,
   sol: R`$-2\times(3x - y = 2)$ gives $-6x + 2y = -4$: the same line, so infinitely many solutions.` }]
]},
{ id: "l3", lv: 1, title: "Elimination by hand", goal: "Solve a 2 by 2 system by eliminating one unknown.", b: [
 ["rule", "Elimination", R`Multiply one equation by a number and subtract it from the other so that one unknown disappears. Solve for the unknown that is left, then put it back to find the other.`],
 ["an", R`Two shopping receipts. One says 1 apple and 2 bananas cost 5. The other says 3 apples and 5 bananas cost 13. Triple the first receipt (3 apples, 6 bananas, 15) and compare it with the second: the difference is 1 banana and 2 money. So a banana costs 2.`],
 ["ex", "The receipts", R`Solve $x + 2y = 5$ and $3x + 5y = 13$.`, [
   R`Make the $x$ terms match: $3\times$(first) is $3x + 6y = 15$.`,
   R`Subtract the second equation: $(3x + 6y) - (3x + 5y) = 15 - 13$, so $y = 2$.`,
   R`Back into the first: $x + 4 = 5$, so $x = 1$.`,
   R`Check in the second: $3 + 10 = 13$ ✓ Solution $(1, 2)$.`]],
 ["ck", { k: "vec", q: R`Solve $2x + 3y = 12$ and $x - y = 1$.`, a: [3, 2], l: ["x", "y"],
   hint: R`Double the second equation and subtract it from the first.`,
   sol: R`$2(x - y) = 2$, so $(2x + 3y) - (2x - 2y) = 12 - 2$ gives $5y = 10$, $y = 2$, and $x = 1 + y = 3$. Check: $6 + 6 = 12$ ✓`,
   miss: [[[2, 3], R`Swapped? $x - y = 1$ needs $x$ one bigger than $y$.`]] }]
]},
{ id: "l4", lv: 2, title: "Matrix form and the augmented matrix", goal: "Write a system as Ax = b, multiply a matrix by a vector, and know the three legal row moves.", b: [
 ["rule", "Matrix times vector", R`Row $i$ of $A\mathbf x$ is the dot product of row $i$ of $A$ with $\mathbf x$: $$\begin{bmatrix} 1 & 2 \\ 3 & 5 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x + 2y \\ 3x + 5y \end{bmatrix}$$ So the system $x + 2y = 5,\ 3x + 5y = 13$ is just $A\mathbf x = \mathbf b$ with $\mathbf b = (5, 13)$. The same product read by columns: $A\mathbf x = x\,(\text{column 1}) + y\,(\text{column 2})$.`],
 ["rule", "Augmented matrix and row moves", R`Drop the unknowns and keep only the numbers: $[A \mid \mathbf b] = \left[\begin{array}{cc|c} 1 & 2 & 5 \\ 3 & 5 & 13 \end{array}\right]$. Three moves never change the solutions:<br>1. swap two rows<br>2. multiply a row by a <b>nonzero</b> number<br>3. add a multiple of one row to another`],
 ["an", R`The augmented matrix is the system written in shorthand, like a spreadsheet where the column headings are $x$, $y$ and "equals". Row moves are just the things you already do to equations.`],
 ["trap", R`Multiplying a row by 0. That deletes an equation and can add fake solutions, so it is not a legal move.`],
 ["ck", { k: "vec", q: R`Compute $\begin{bmatrix} 1 & 2 \\ 3 & -1 \\ 0 & 4 \end{bmatrix}\begin{bmatrix} 2 \\ 1 \end{bmatrix}$.`, a: [4, 5, 4], l: ["row 1", "row 2", "row 3"],
   hint: R`Each output entry is (row of $A$) $\cdot\ (2, 1)$.`,
   sol: R`$(1\cdot2 + 2\cdot1,\ 3\cdot2 - 1\cdot1,\ 0\cdot2 + 4\cdot1) = (4, 5, 4)$.` }],
 ["ck", { k: "choice", q: R`Which augmented matrix represents $2x - z = 1,\ y + 3z = 4,\ x + y = 0$?`, o: [
   [R`$\left[\begin{array}{ccc|c} 2 & 0 & -1 & 1 \\ 0 & 1 & 3 & 4 \\ 1 & 1 & 0 & 0 \end{array}\right]$`, true, R`Every missing unknown gets a 0 in its column.`],
   [R`$\left[\begin{array}{ccc|c} 2 & -1 & 0 & 1 \\ 1 & 3 & 0 & 4 \\ 1 & 1 & 0 & 0 \end{array}\right]$`, false, R`The columns must stay $x, y, z$ in order. A missing unknown needs a 0 in its own column.`]],
   hint: R`Columns are $x$, $y$, $z$, then the right side.`,
   sol: R`Row 1: $(2, 0, -1 \mid 1)$. Row 2: $(0, 1, 3 \mid 4)$. Row 3: $(1, 1, 0 \mid 0)$.` }]
]},
{ id: "l5", lv: 2, title: "Gaussian elimination", goal: "Reduce any system to a staircase and solve it from the bottom up.", b: [
 ["rule", "The algorithm", R`1. Use row 1 to make zeros below its first entry (the first <b>pivot</b>).<br>2. Move to row 2 and make zeros below its pivot.<br>3. Repeat until the matrix is a staircase (<b>row echelon form</b>).<br>4. <b>Back substitution</b>: solve the last equation, then the one above it, and so on.<br>If a pivot is 0, swap with a lower row that has a nonzero entry there.`],
 ["an", R`Like peeling an onion from the outside: each step removes one unknown from all the equations below, until the last equation has a single unknown. Then you climb back up, filling in one answer at a time.`],
 ["ex", "A 3 by 3 system", R`Solve $x + y + z = 6,\ 2x + y - z = 1,\ x - y + 2z = 5$.`, [
   R`$\left[\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & 1 & -1 & 1 \\ 1 & -1 & 2 & 5 \end{array}\right]$. $R_2 - 2R_1 = (0, -1, -3 \mid -11)$ and $R_3 - R_1 = (0, -2, 1 \mid -1)$.`,
   R`$R_3 - 2R_2 = (0, 0, 7 \mid 21)$. The matrix is now a staircase.`,
   R`Back substitution: $7z = 21 \Rightarrow z = 3$. Then $-y - 9 = -11 \Rightarrow y = 2$. Then $x + 2 + 3 = 6 \Rightarrow x = 1$.`,
   R`Check in the original third equation: $1 - 2 + 6 = 5$ ✓ Solution $(1, 2, 3)$.`]],
 ["trap", R`Arithmetic slips on the right-hand column. Every row move applies to the <b>whole</b> row, including the number after the bar.`],
 ["ck", { k: "vec", q: R`Solve $x + y + z = 2,\ x - y + 2z = 5,\ 2x + y - z = 2$.`, a: [2, -1, 1], l: ["x", "y", "z"],
   hint: R`$R_2 - R_1$ and $R_3 - 2R_1$ first. Then clear the second column below row 2.`,
   sol: R`$R_2 - R_1 = (0, -2, 1 \mid 3)$, $R_3 - 2R_1 = (0, -1, -3 \mid -2)$. $2R_3 - R_2 = (0, 0, -7 \mid -7)$, so $z = 1$. Then $-2y + 1 = 3 \Rightarrow y = -1$, and $x = 2 + 1 - 1 = 2$.` }]
]},
{ id: "l6", lv: 2, title: "Echelon forms and pivots", goal: "Recognise row echelon form and reduced row echelon form, and read off answers.", b: [
 ["rule", "Row echelon form (REF)", R`• Any all-zero rows are at the bottom.<br>• Each row's first nonzero entry (its <b>pivot</b>) is to the right of the pivot in the row above.<br>• Everything below a pivot is 0.`],
 ["rule", "Reduced row echelon form (RREF)", R`REF, plus:<br>• every pivot is 1<br>• every pivot is the only nonzero entry in its column.<br>RREF is unique: whatever moves you make, you reach the same RREF. Going all the way there is called Gauss–Jordan elimination.`],
 ["ex", "From REF to RREF", R`Reduce $\left[\begin{array}{ccc|c} 1 & 2 & -1 & 3 \\ 0 & 1 & 2 & 4 \\ 0 & 0 & 1 & 1 \end{array}\right]$ to RREF.`, [
   R`Clear column 3 above the last pivot: $R_2 - 2R_3 = (0, 1, 0 \mid 2)$ and $R_1 + R_3 = (1, 2, 0 \mid 4)$.`,
   R`Clear column 2 above its pivot: $R_1 - 2R_2 = (1, 0, 0 \mid 0)$.`,
   R`RREF is $\left[\begin{array}{ccc|c} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 2 \\ 0 & 0 & 1 & 1 \end{array}\right]$: read off $x = 0,\ y = 2,\ z = 1$.`]],
 ["ck", { k: "choice", q: R`Which matrix is in <b>reduced</b> row echelon form?`, o: [
   [R`$\begin{bmatrix} 1 & 3 & 0 & 2 \\ 0 & 0 & 1 & -1 \\ 0 & 0 & 0 & 0 \end{bmatrix}$`, true, R`Pivots are 1, each is alone in its column, and the zero row is at the bottom. Column 2 has no pivot, which is allowed.`],
   [R`$\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 4 \\ 0 & 0 & 1 \end{bmatrix}$`, false, R`It is in REF, but the entries above the pivots (2, 3 and 4) are not zero.`],
   [R`$\begin{bmatrix} 0 & 1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}$`, false, R`The row 2 pivot is to the left of the row 1 pivot: not a staircase.`]],
   hint: R`Check the three REF rules, then: pivots equal to 1, and zeros above them.`,
   sol: R`Only the first matrix has 1 as every pivot with zeros above and below.` }]
]},
{ id: "l7", lv: 3, title: "Free variables and infinitely many solutions", goal: "Describe a whole solution set with parameters.", b: [
 ["rule", "Pivot and free variables", R`After elimination, each column with a pivot gives a <b>pivot variable</b>. Every other unknown is a <b>free variable</b>: it can be any number. Write each pivot variable in terms of the free ones.`],
 ["an", R`A recipe that says "flour + sugar = 3 cups". You may choose the sugar freely; the flour then follows. The free variable is the knob you get to turn.`],
 ["ex", "Two planes meeting in a line", R`Solve $x + y + z = 3$ and $x - y + 3z = 1$.`, [
   R`$R_2 - R_1 = (0, -2, 2 \mid -2)$, so $-2y + 2z = -2$, which means $y = 1 + z$.`,
   R`Pivots are in the $x$ and $y$ columns, so $z$ is free. Call it $t$.`,
   R`$y = 1 + t$ and $x = 3 - y - z = 2 - 2t$.`,
   R`Solution set: $(x, y, z) = (2, 1, 0) + t\,(-2, 1, 1)$, a line in 3D. This is the line where the two planes from chapter 3.1 meet.`]],
 ["rule", "Structure of every solution set", R`$$\mathbf x = \mathbf x_p + \mathbf x_h$$ one <b>particular</b> solution plus <b>any</b> solution of the matching homogeneous system $A\mathbf x = \mathbf 0$. Above, $\mathbf x_p = (2,1,0)$ and $\mathbf x_h = t(-2,1,1)$.`],
 ["ck", { k: "vec", q: R`The system $x + 2y - z = 1,\ 2x + 4y - z = 5$ has infinitely many solutions. Find the one with $y = 0$.`, a: [4, 0, 3], l: ["x", "y", "z"],
   hint: R`$R_2 - 2R_1$ gets rid of both $x$ and $y$.`,
   sol: R`$R_2 - 2R_1$: $z = 3$. Then $x + 2y = 4$, so with $y = 0$, $x = 4$. All solutions: $(4, 0, 3) + t(-2, 1, 0)$.` }],
 ["ck", { k: "vec", par: true, q: R`Give a direction vector for that line of solutions.`, a: [-2, 1, 0],
   hint: R`$z$ is fixed at 3 and $x = 4 - 2y$. How do $x, y, z$ change when $y$ grows by 1?`,
   sol: R`When $y$ increases by 1, $x$ drops by 2 and $z$ stays: direction $(-2, 1, 0)$, or any nonzero multiple.` }]
]},
{ id: "l8", lv: 3, title: "No solution, and the rank test", goal: "Spot inconsistency and predict the number of solutions from ranks.", b: [
 ["rule", "The sign of a contradiction", R`If elimination produces a row $(0\ 0\ \cdots\ 0 \mid c)$ with $c \neq 0$, that row says $0 = c$. The system has <b>no</b> solution.`],
 ["rule", "Rank test (Rouché–Capelli)", R`The <b>rank</b> is the number of pivots. With $n$ unknowns:<br>• $\operatorname{rank}A \lt \operatorname{rank}[A\mid\mathbf b]$: no solution<br>• $\operatorname{rank}A = \operatorname{rank}[A\mid\mathbf b] = n$: exactly one solution<br>• $\operatorname{rank}A = \operatorname{rank}[A\mid\mathbf b] \lt n$: infinitely many, with $n - \operatorname{rank}A$ free variables`],
 ["ex", "A system with a dial", R`For which $k$ does $x + y + z = 1,\ x + 2y + 3z = 2,\ 2x + 3y + 4z = k$ have solutions?`, [
   R`$R_2 - R_1 = (0, 1, 2 \mid 1)$ and $R_3 - 2R_1 = (0, 1, 2 \mid k - 2)$.`,
   R`$R_3 - R_2 = (0, 0, 0 \mid k - 3)$.`,
   R`$k \neq 3$: the last row says $0 = k - 3 \neq 0$, so no solution.`,
   R`$k = 3$: the last row is $0 = 0$. Rank 2 with 3 unknowns: one free variable, infinitely many solutions.`]],
 ["ck", { k: "num", q: R`For which $k$ is $x + 2y = 3,\ 3x + 6y = k$ consistent?`, a: 9,
   hint: R`Eliminate $x$ and look at the right side.`,
   sol: R`$R_2 - 3R_1 = (0, 0 \mid k - 9)$, so it is consistent only when $k = 9$ (then infinitely many solutions).` }],
 ["ck", { k: "num", q: R`A consistent system has 5 unknowns and its coefficient matrix has rank 3. How many free variables does the solution have?`, a: 2,
   hint: R`Free variables $= n - \operatorname{rank}$.`,
   sol: R`$5 - 3 = 2$ free variables, so the solution set is a plane (2 parameters).` }]
]},
{ id: "l9", lv: 3, title: "Homogeneous systems: right side zero", goal: "Decide when Ax = 0 has solutions other than zero.", b: [
 ["p", R`A system with every right side 0, $A\mathbf x = \mathbf 0$, is called <b>homogeneous</b>. It always has at least one solution, $\mathbf x = \mathbf 0$ (the trivial solution). The question is whether there are others.`],
 ["rule", "When there are nonzero solutions", R`• Square $A$: nonzero solutions exist exactly when $\det A = 0$.<br>• More unknowns than equations: nonzero solutions <b>always</b> exist, because there must be a free variable.<br>The set of all solutions is the <b>null space</b> of $A$. It always passes through the origin.`],
 ["an", R`Nonzero solutions of $A\mathbf x = \mathbf 0$ are recipes for "nothing": a way to mix the columns of $A$ and get exactly zero. Having one means the columns are dependent.`],
 ["ex", "Finding the null space", R`Solve $x + 2y + 3z = 0$ and $x + y + z = 0$.`, [
   R`Subtract: $y + 2z = 0$, so $y = -2z$.`,
   R`Then $x = -y - z = 2z - z = z$.`,
   R`Null space: $t\,(1, -2, 1)$. Check: $1 - 4 + 3 = 0$ ✓ and $1 - 2 + 1 = 0$ ✓`]],
 ["ck", { k: "num", q: R`For which $k$ does $\begin{bmatrix} 1 & 2 \\ 3 & k \end{bmatrix}\mathbf x = \mathbf 0$ have a nonzero solution?`, a: 6,
   hint: R`Square matrix: set the determinant to zero.`,
   sol: R`$k - 6 = 0 \Rightarrow k = 6$. Then $\mathbf x = (2, -1)$ works.` }],
 ["ck", { k: "choice", q: R`A homogeneous system has 3 equations and 5 unknowns. What do you know for sure?`, o: [
   [R`It has infinitely many solutions`, true, R`At most 3 pivots, so at least 2 free variables.`],
   [R`It may have no solution`, false, R`A homogeneous system always has $\mathbf x = \mathbf 0$.`],
   [R`It has only the zero solution`, false, R`5 unknowns but at most 3 pivots leaves free variables.`]],
   hint: R`Count the most pivots possible.`,
   sol: R`Rank $\le 3 \lt 5$, so there are at least 2 free variables and infinitely many solutions.` }]
]},
{ id: "l10", lv: 4, title: "Cramer's rule", goal: "Write any single unknown as a ratio of determinants, and know when not to.", b: [
 ["rule", "Cramer's rule", R`If $\det A \neq 0$, the unique solution of $A\mathbf x = \mathbf b$ is $$x_i = \frac{\det A_i}{\det A}$$ where $A_i$ is $A$ with column $i$ replaced by $\mathbf b$.`],
 ["an", R`Column $i$ of $A$ is the "slot" of unknown $x_i$. Putting $\mathbf b$ into that slot and comparing volumes tells you how many copies of that column $\mathbf b$ needs.`],
 ["ex", "A 2 by 2 example", R`Solve $2x + y = 5,\ x - 3y = -1$ with Cramer.`, [
   R`$\det A = \begin{vmatrix} 2 & 1 \\ 1 & -3 \end{vmatrix} = -6 - 1 = -7$.`,
   R`$\det A_x = \begin{vmatrix} 5 & 1 \\ -1 & -3 \end{vmatrix} = -15 + 1 = -14$, so $x = -14/-7 = 2$.`,
   R`$\det A_y = \begin{vmatrix} 2 & 5 \\ 1 & -1 \end{vmatrix} = -2 - 5 = -7$, so $y = 1$.`]],
 ["trap", R`Cramer is great for one unknown of a small system, or for formulas with symbols. For big numeric systems it is far slower than elimination: it needs $n + 1$ determinants of size $n$.`],
 ["ck", { k: "num", q: R`For $x + y + z = 6,\ 2x + y - z = 1,\ x - y + 2z = 5$, $\det A = -7$. Use Cramer to find $z$.`, a: 3,
   hint: R`Replace column 3 with $(6, 1, 5)$ and compute that determinant.`,
   sol: R`$\det A_z = \begin{vmatrix} 1 & 1 & 6 \\ 2 & 1 & 1 \\ 1 & -1 & 5 \end{vmatrix} = 1(5 + 1) - 1(10 - 1) + 6(-2 - 1) = 6 - 9 - 18 = -21$, so $z = -21/-7 = 3$.`,
   miss: [[-3, R`Both determinants are negative, so the ratio is positive.`]] }]
]},
{ id: "l11", lv: 4, title: "Systems with a parameter", goal: "Split a system with a symbol into all its cases.", b: [
 ["p", R`Exam favourite: a system contains a letter, and you must say for which values there is one solution, none, or infinitely many. The method is always: find where $\det A = 0$, then examine those values one by one.`],
 ["viz", "lines2x2", "This is kx + y = 1, x + ky = 1 with k = 2. Change both k entries to 1 (same line), then to −1 (parallel), then to 3.", { q: [2, 1, 1, 1, 2, 1] }],
 ["ex", "Every case", R`Classify $kx + y = 1,\ x + ky = 1$ for all $k$.`, [
   R`$\det A = k^2 - 1 = (k - 1)(k + 1)$, zero at $k = \pm1$.`,
   R`$k \neq \pm 1$: one solution. By symmetry $x = y$, and $kx + x = 1$ gives $x = y = \dfrac{1}{k + 1}$.`,
   R`$k = 1$: both equations are $x + y = 1$. Infinitely many solutions.`,
   R`$k = -1$: $-x + y = 1$ and $x - y = 1$. Adding gives $0 = 2$. No solution.`]],
 ["trap", R`Stopping at "$\det = 0$ means no solution". A zero determinant only rules out a <b>unique</b> solution; you must check each value to see whether it gives none or infinitely many.`],
 ["ck", { k: "vec", q: R`Solve the same system for $k = 3$.`, a: [0.25, 0.25], l: ["x", "y"],
   hint: R`$x = y = 1/(k+1)$.`,
   sol: R`$x = y = 1/4$. Check: $3/4 + 1/4 = 1$ ✓` }],
 ["ck", { k: "choice", q: R`For $x + 2y = 3,\ 2x + ky = 6$, which is true?`, o: [
   [R`Unique for $k \neq 4$, infinitely many for $k = 4$, never none`, true, R`At $k = 4$ the second equation is exactly twice the first, right side included.`],
   [R`Unique for $k \neq 4$, none for $k = 4$`, false, R`Check the right side at $k = 4$: $2\cdot3 = 6$ matches.`],
   [R`Unique for every $k$`, false, R`$\det A = k - 4$ is zero at $k = 4$.`]],
   hint: R`$\det A = k - 4$. Then test $k = 4$.`,
   sol: R`$\det A = k - 4$. At $k = 4$ the system is $x + 2y = 3$ twice, so infinitely many. There is no value with no solution.` }]
]},
{ id: "l12", lv: 4, title: "No exact solution: least squares", goal: "Find the best approximate solution of an overdetermined system, the way linear regression does.", b: [
 ["p", R`Real data gives more equations than unknowns: fitting a line $y = c + mx$ to 100 points gives 100 equations in 2 unknowns. They almost never agree exactly, so $A\mathbf x = \mathbf b$ has no solution.`],
 ["an", R`You cannot pass a straight ruler through every point, so you place it where the total squared miss is smallest. Squaring makes every miss count as positive and punishes big misses most.`],
 ["rule", "The normal equations", R`The $\mathbf x$ that makes $\|A\mathbf x - \mathbf b\|^2$ as small as possible solves $$A^{\mathsf T}A\,\mathbf x = A^{\mathsf T}\mathbf b$$ If the columns of $A$ are independent, $A^{\mathsf T}A$ is invertible and the answer is unique. This is ordinary linear regression.`],
 ["ex", "Fitting a line", R`Fit $y = c + mx$ to the points $(0, 1),\ (1, 3),\ (2, 4)$.`, [
   R`One equation per point: $c = 1,\ c + m = 3,\ c + 2m = 4$. So $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf b = (1, 3, 4)$, with no exact solution.`,
   R`$A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$ (counts and sums of $x$) and $A^{\mathsf T}\mathbf b = (8, 11)$ (sum of $y$, sum of $xy$).`,
   R`Solve $3c + 3m = 8,\ 3c + 5m = 11$: subtracting gives $2m = 3$, so $m = 1.5$ and $c = 7/6$.`,
   R`Best line: $y = 7/6 + 1.5x$.`]],
 ["ck", { k: "vec", q: R`Fit $y = c + mx$ to the points $(0, 0),\ (1, 2),\ (2, 2)$.`, a: [1 / 3, 1], l: ["c", "m"],
   hint: R`Same $A$ as the example, so $A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5\end{bmatrix}$. Now $A^{\mathsf T}\mathbf b = (0 + 2 + 2,\ 0 + 2 + 4)$.`,
   sol: R`$A^{\mathsf T}\mathbf b = (4, 6)$. $3c + 3m = 4$ and $3c + 5m = 6$ give $2m = 2$, so $m = 1$ and $c = 1/3$.` }]
]}
],
practice: [
 [1, R`Solve $3x - y = 7,\ x + 2y = 7$.`, R`Double the first equation and add.`, R`$6x - 2y = 14$ plus $x + 2y = 7$ gives $7x = 21$, $x = 3$, then $y = 3x - 7 = 2$. Solution $(3, 2)$.`],
 [1, R`How many solutions does $2x - 4y = 6,\ -x + 2y = -3$ have?`, R`Compare the second equation with the first.`, R`$-2\times$ the second is $2x - 4y = 6$, the first equation. Same line: infinitely many solutions, $x = 3 + 2y$.`],
 [2, R`Solve $2x + y - z = 3,\ x - y + z = 0,\ 3x + 2y + z = 8$.`, R`Add the first two equations to remove $y$ and $z$ at once.`, R`Adding the first two: $3x = 3$, $x = 1$. Then $y - z = 1$ and $2y + z = 5$, so $3y = 6$, $y = 2$, $z = 1$. Solution $(1, 2, 1)$.`],
 [2, R`Write all solutions of the single equation $x - 2y + z = 4$.`, R`One pivot, two free variables.`, R`$x = 4 + 2s - t$ with $y = s$, $z = t$: $(4, 0, 0) + s(2, 1, 0) + t(-1, 0, 1)$, a plane.`],
 [3, R`Find the parabola $y = a + bx + cx^2$ through $(1, 2)$, $(2, 3)$ and $(3, 6)$.`, R`Three points, three equations in $a, b, c$.`, R`$a + b + c = 2$, $a + 2b + 4c = 3$, $a + 3b + 9c = 6$. Subtracting: $b + 3c = 1$ and $b + 5c = 3$, so $c = 1$, $b = -2$, $a = 3$: $y = 3 - 2x + x^2$.`],
 [3, R`Find the rank of $\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 1 & 1 & 1 \end{bmatrix}$ and a nonzero solution of $A\mathbf x = \mathbf 0$.`, R`Row 2 is twice row 1.`, R`$R_2 - 2R_1$ is a zero row, so the rank is 2. Solve $x + 2y + 3z = 0$, $x + y + z = 0$: $y = -2z$, $x = z$, so $\mathbf x = (1, -2, 1)$.`],
 [3, R`For which $a$ and $b$ does $x + y = 2,\ 2x + ay = b$ have (a) no solution (b) infinitely many?`, R`$\det = a - 2$.`, R`For $a \neq 2$ there is exactly one solution. At $a = 2$: the left sides are multiples; (a) $b \neq 4$ gives none, (b) $b = 4$ gives infinitely many.`],
 [4, R`Use Cramer's rule to find only $y$ in $x + 2y + z = 8,\ 3x - y + 2z = 7,\ x + y - z = 0$.`, R`$\det A$ and $\det A_y$ (column 2 replaced by $(8, 7, 0)$).`, R`$\det A = 1(1 - 2) - 2(-3 - 2) + 1(3 + 1) = 13$. $\det A_y = \begin{vmatrix} 1 & 8 & 1 \\ 3 & 7 & 2 \\ 1 & 0 & -1 \end{vmatrix} = -7 + 40 - 7 = 26$. So $y = 2$.`],
 [4, R`Fit $y = mx$ (a line through the origin) to $(1, 2),\ (2, 3),\ (3, 7)$ by least squares.`, R`$A$ is the single column of $x$ values, so $A^{\mathsf T}A = \sum x^2$ and $A^{\mathsf T}\mathbf b = \sum xy$.`, R`$m = \dfrac{\sum xy}{\sum x^2} = \dfrac{2 + 6 + 21}{1 + 4 + 9} = \dfrac{29}{14} \approx 2.07$.`],
 [4, R`Show that if $A\mathbf x = \mathbf b$ has two different solutions, it has infinitely many.`, R`Subtract the two equations $A\mathbf x_1 = \mathbf b$ and $A\mathbf x_2 = \mathbf b$.`, R`$A(\mathbf x_2 - \mathbf x_1) = \mathbf 0$ with $\mathbf x_2 - \mathbf x_1 \neq \mathbf 0$. Then $A(\mathbf x_1 + t(\mathbf x_2 - \mathbf x_1)) = \mathbf b + t\mathbf 0 = \mathbf b$ for every $t$: a whole line of solutions.`]
]
});
}
