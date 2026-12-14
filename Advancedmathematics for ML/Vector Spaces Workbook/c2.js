{
COURSE.push({
  id: 'c2', num: '2', title: 'Subspaces, column spaces and null spaces',
  blurb: 'Learn which sets of vectors are closed under combining, and meet the two subspaces every matrix carries: its outputs and its invisible inputs.',
  lessons: [
{ id: 'l1', lv: 1, title: 'What a subspace is', goal: 'State the three conditions for a subspace and check them on a simple set.', b: [
 ['p', R`A <b>subspace</b> of $\mathbb R^n$ is a set $H$ of vectors in $\mathbb R^n$ that you can never leave by combining: it contains $\mathbf 0$, the sum of two members is a member, and every multiple of a member is a member. "Closed under addition" and "closed under scaling" are the names for the last two.`],
 ['an', R`A club with a no-exit rule. Whatever two members do together (add) and however much one member grows or shrinks or flips (scale), the result is still in the club. And the club always has one founding member: the zero vector.`],
 ['rule', 'Subspace test', R`$H \subseteq \mathbb R^n$ is a subspace when<br>$$\mathbf 0 \in H,\qquad \mathbf p + \mathbf q \in H,\qquad c\,\mathbf p \in H$$ for <b>all</b> $\mathbf p, \mathbf q \in H$ and all $c \in \mathbb R$. The empty set is not a subspace, because it lacks $\mathbf 0$.`],
 ['viz', 'subset2d', 'H is the line y = x/2. Drag p and q onto it (try (2, 1) and (−4, −2)) and move c. The red dot p + q and green dot cp never leave the line.', { set: 'line', p: [2, 1], q: [-4, -2], c: 1.5 }],
 ['ex', 'A line through the origin', R`Show $H = \{(t, 2t) : t \in \mathbb R\}$ is a subspace of $\mathbb R^2$.`, [
   R`Zero: $t = 0$ gives $(0,0) \in H$ ✓.`,
   R`Addition: take any members $(s,2s)$ and $(t,2t)$. Their sum is $(s+t,\ 2(s+t))$, which has the form $(u, 2u)$ with $u = s+t$ ✓.`,
   R`Scaling: $c(t,2t) = (ct,\ 2(ct))$, again of the form $(u,2u)$ ✓. All three hold, so $H$ is a subspace.`]],
 ['trap', R`Checking with particular numbers, say $(1,2)+(3,6) = (4,8)$, and calling that a proof. A proof must use <b>arbitrary</b> members, written with letters, because the rule says "for all".`],
 ['ck', { k: 'choice', q: R`Which of these is <b>not</b> a requirement for $H$ to be a subspace?`, o: [
   [R`$H$ contains at least one nonzero vector`, true, R`Right: $\{\mathbf 0\}$ on its own is a subspace (the smallest one).`],
   [R`$\mathbf 0 \in H$`, false, R`This is required.`],
   [R`$\mathbf p + \mathbf q \in H$ whenever $\mathbf p, \mathbf q \in H$`, false, R`This is required: closure under addition.`],
   [R`$c\mathbf p \in H$ for every real $c$ and $\mathbf p \in H$`, false, R`This is required: closure under scaling.`]],
   hint: R`Is the set containing only the zero vector a subspace?`, sol: R`$\{\mathbf 0\}$ passes all three tests, so a subspace need not contain a nonzero vector.` }]
]},
{ id: 'l2', lv: 1, title: 'All subspaces of the plane and of space', goal: 'List every possible subspace of ℝ² and ℝ³ and reject the look-alikes.', b: [
 ['p', R`In the plane there are only three kinds of subspace: $\{\mathbf 0\}$, a full line through the origin, and the whole plane. In space add a fourth kind: a full plane through the origin (and the whole space). Everything else fails: shifted lines, rays, quadrants, discs, curves.`],
 ['an', R`Subspaces are flat, endless and pinned at the origin. Think of straight rods and flat sheets of glass that extend forever, all passing through one fixed pin. Anything curved, cut off, or slid off the pin is out.`],
 ['rule', 'Geometry through the origin', R`$$\text{line: } \{t\mathbf v : t \in \mathbb R\},\ \mathbf v \ne \mathbf 0 \qquad \text{plane: } \{s\mathbf u + t\mathbf v : s,t \in \mathbb R\},\ \mathbf u,\mathbf v \text{ independent}$$ Subspaces of $\mathbb R^2$: $\{\mathbf 0\}$, lines through $\mathbf 0$, $\mathbb R^2$.<br>Subspaces of $\mathbb R^3$: $\{\mathbf 0\}$, lines through $\mathbf 0$, planes through $\mathbf 0$, $\mathbb R^3$.`],
 ['viz', 'subset2d', 'Use the set buttons. For each one, hunt for a counterexample with p, q and c, then press Show verdict. Only three of the eight survive.', { set: 'shift', p: [0, 1], q: [2, 2], c: 2 }],
 ['ex', 'Sort four sets in ℝ³', R`Which are subspaces: (a) the plane $x+y+z = 0$; (b) the plane $x+y+z = 1$; (c) the $x$-axis; (d) the solid ball $x^2+y^2+z^2 \le 1$?`, [
   R`(a) A plane through the origin ($0+0+0 = 0$) ✓ subspace.`,
   R`(b) $\mathbf 0$ gives $0 \ne 1$, so $\mathbf 0 \notin H$ ✗.`,
   R`(c) A full line through the origin, $\{t(1,0,0)\}$ ✓ subspace.`,
   R`(d) Bounded: $(1,0,0)$ is in it but $2(1,0,0)$ is not ✗.`]],
 ['trap', R`"It passes through zero, so it is a subspace." The ray, the quadrant and the pair of axes in the figure all contain $\mathbf 0$ and still fail. Containing $\mathbf 0$ is necessary, not sufficient.`],
 ['ck', { k: 'choice', q: R`Which subset of $\mathbb R^2$ is a subspace?`, o: [
   [R`$\{(x,y) : y = 3x\}$`, true, R`Right: a full line through the origin.`],
   [R`$\{(x,y) : y = 3x + 1\}$`, false, R`It misses the origin: $0 \ne 3\cdot0 + 1$.`],
   [R`$\{(x,y) : y = x^2\}$`, false, R`$(1,1)$ is in it, but $2(1,1) = (2,2)$ is not, since $2 \ne 4$.`],
   [R`$\{(x,y) : x \ge 0\}$`, false, R`$(1,0)$ is in it, but $-1\cdot(1,0)$ is not.`]],
   hint: R`Flat, endless, through the origin.`, sol: R`Only $y = 3x$ is a full line through the origin.` }]
]},
{ id: 'l3', lv: 2, title: 'Proving a set is a subspace', goal: 'Write a complete subspace proof for a set defined by equations.', b: [
 ['p', R`Sets described by <b>homogeneous</b> linear equations (every term has a variable, the right side is 0) are always subspaces, and the proof always runs the same way.`],
 ['rule', 'Proof template', R`1. Show $\mathbf 0$ satisfies the condition.<br>2. Take arbitrary $\mathbf p, \mathbf q \in H$ (letters, not numbers). Show $\mathbf p + \mathbf q$ satisfies the condition.<br>3. Take arbitrary $\mathbf p \in H$ and $c \in \mathbb R$. Show $c\mathbf p$ satisfies it.`],
 ['an', R`Security at both doors of a building. You cannot test every possible visitor one by one, so you check a generic visitor whose only known property is the badge (the defining condition).`],
 ['ex', 'A plane in ℝ³', R`Prove $H = \{(x,y,z) : x - 2y + z = 0\}$ is a subspace.`, [
   R`Zero: $0 - 2\cdot0 + 0 = 0$ ✓.`,
   R`Let $\mathbf p = (x_1,y_1,z_1)$, $\mathbf q = (x_2,y_2,z_2)$ be in $H$. Then $(x_1+x_2) - 2(y_1+y_2) + (z_1+z_2) = (x_1 - 2y_1 + z_1) + (x_2 - 2y_2 + z_2) = 0 + 0 = 0$ ✓.`,
   R`For $c \in \mathbb R$: $cx_1 - 2cy_1 + cz_1 = c(x_1 - 2y_1 + z_1) = c\cdot 0 = 0$ ✓.`,
   R`All three hold, so $H$ is a subspace (a plane through the origin).`]],
 ['trap', R`Running the same proof on $x - 2y + z = 5$. Step 2 becomes $5 + 5 = 10 \ne 5$, and step 1 fails at once. The right-hand side must be 0.`],
 ['ck', { k: 'choice', q: R`Which test fails for $H = \{(x,y) : xy \ge 0\}$ (the first and third quadrants, edges included)?`, o: [
   [R`Closure under addition`, true, R`Right: $(2,1)$ and $(-1,-2)$ are in $H$, but their sum $(1,-1)$ has $xy = -1$.`],
   [R`$\mathbf 0 \in H$`, false, R`$0\cdot0 = 0 \ge 0$, so $\mathbf 0 \in H$.`],
   [R`Closure under scaling`, false, R`$(cx)(cy) = c^2xy \ge 0$ whenever $xy \ge 0$, so scaling is fine.`],
   [R`None: it is a subspace`, false, R`Try adding a point from quadrant 1 to a point from quadrant 3.`]],
   hint: R`Take one point from each quadrant and add them.`, sol: R`$(2,1) + (-1,-2) = (1,-1)$ leaves $H$: addition fails, so $H$ is not a subspace.` }]
]},
{ id: 'l4', lv: 2, title: 'Disproving with one counterexample', goal: 'Find a single concrete counterexample that shows a set is not a subspace.', b: [
 ['p', R`To show a set is <b>not</b> a subspace, one specific failure is enough. Try in this order: is $\mathbf 0$ missing? Does $c = -1$ (or a large $c$) push a member out? Does adding members from two different "pieces" leave the set?`],
 ['an', R`A chain is only as strong as its weakest link. One broken link, shown concretely, ends the argument.`],
 ['rule', 'A valid counterexample', R`Name specific $\mathbf p$ (and $\mathbf q$) that <b>are in</b> $H$, and show that $\mathbf p+\mathbf q \notin H$ or $c\mathbf p \notin H$ for a specific $c$. Or show $\mathbf 0 \notin H$.`],
 ['viz', 'subset2d', 'The quadrant. p and q sit inside it and their sum stays inside, but move c below zero and watch the green dot cp leave.', { set: 'quad', p: [2, 1], q: [1, 3], c: 1 }],
 ['ex', 'The parabola', R`Show $H = \{(x,y) : y = x^2\}$ is not a subspace.`, [
   R`$\mathbf 0$: $0 = 0^2$, so $\mathbf 0 \in H$. No luck there.`,
   R`Pick a member: $\mathbf p = (1,1)$, since $1 = 1^2$ ✓.`,
   R`Scale by 2: $2\mathbf p = (2,2)$, but $2^2 = 4 \ne 2$ ✗. Scaling fails, so $H$ is not a subspace.`]],
 ['trap', R`Using a $\mathbf p$ that is not in $H$. "$(-1,0)$ is not in the quadrant, so the quadrant is not a subspace" proves nothing: closure is only about members.`],
 ['ck', { k: 'choice', q: R`Which is a valid counterexample showing the quadrant $H = \{(x,y) : x \ge 0, y \ge 0\}$ is not a subspace?`, o: [
   [R`$\mathbf p = (1,2) \in H$ and $c = -1$ give $(-1,-2) \notin H$`, true, R`Right: a member, a scalar, and a result outside $H$.`],
   [R`$\mathbf p = (-1,0)$ is not in $H$`, false, R`$\mathbf p$ must be a member of $H$ for the test to mean anything.`],
   [R`$(1,1) + (2,3) = (3,4)$`, false, R`$(3,4)$ is in $H$, so nothing failed.`],
   [R`$\mathbf 0$ is not in $H$`, false, R`$(0,0)$ satisfies $x \ge 0, y \ge 0$.`]],
   hint: R`Start from a genuine member.`, sol: R`$(1,2) \in H$, but $-1\cdot(1,2) = (-1,-2) \notin H$: scaling fails.` }]
]},
{ id: 'l5', lv: 2, title: 'Every span is a subspace', goal: 'Prove a set is a subspace by writing it as a span.', b: [
 ['p', R`A span is automatically closed: adding two combinations gives a combination, and scaling one gives a combination. So the quickest subspace proof is often "this set is the span of these vectors".`],
 ['an', R`If you can reach two places with your moves, you can reach their sum by doing both sets of moves. Reachable sets are closed by nature.`],
 ['rule', 'Spans are subspaces', R`$\operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\}$ is a subspace of $\mathbb R^n$:<br>• $\mathbf 0 = \sum 0\,\mathbf v_j$<br>• $\sum a_j\mathbf v_j + \sum b_j\mathbf v_j = \sum (a_j+b_j)\mathbf v_j$<br>• $c\sum a_j\mathbf v_j = \sum (ca_j)\mathbf v_j$<br>Conversely, every subspace of $\mathbb R^n$ is the span of finitely many vectors (Chapter 3).`],
 ['ex', 'A parametric set', R`Show $H = \{(a+2b,\ b,\ a-b) : a,b \in \mathbb R\}$ is a subspace and describe it.`, [
   R`Split by parameter: $(a+2b,\ b,\ a-b) = a(1,0,1) + b(2,1,-1)$.`,
   R`So $H = \operatorname{span}\{(1,0,1),\ (2,1,-1)\}$, a subspace.`,
   R`The two vectors are not parallel, so $H$ is a plane through the origin in $\mathbb R^3$ ✓.`]],
 ['trap', R`A constant term ruins it. $\{(a+2b,\ 1,\ a-b)\}$ cannot be split into $a(\dots)+b(\dots)$: the middle entry is always 1, so $\mathbf 0$ is never in the set.`],
 ['ck', { k: 'choice', q: R`Is $\{(a-b,\ 2a,\ b+1) : a,b \in \mathbb R\}$ a subspace of $\mathbb R^3$?`, o: [
   [R`No: no choice of $a, b$ gives the zero vector`, true, R`Right: $2a = 0$ forces $a = 0$, then $a - b = 0$ forces $b = 0$, but then $b + 1 = 1 \ne 0$.`],
   [R`Yes: it is a span of two vectors`, false, R`The $+1$ is a constant term, so it is a shifted plane, not a span.`],
   [R`Yes: setting $b = -1$ makes the last entry 0`, false, R`Then $a - b = 0$ needs $a = -1$, and $2a = -2 \ne 0$. All three entries must vanish together.`]],
   hint: R`Try to make all three entries 0 at the same time.`, sol: R`$2a = 0 \Rightarrow a = 0$; $a - b = 0 \Rightarrow b = 0$; then $b + 1 = 1$. So $\mathbf 0$ is not in the set: not a subspace.` }]
]},
{ id: 'l6', lv: 2, title: 'Column space: every output A can make', goal: 'Read Ac as a combination of the columns of A and describe Col(A).', b: [
 ['p', R`For an $m\times n$ matrix $A$ with columns $\mathbf a_1,\dots,\mathbf a_n$, the product $A\mathbf c$ is the combination $c_1\mathbf a_1 + \dots + c_n\mathbf a_n$. So the set of all outputs $A\mathbf c$ is the span of the columns. It is called the <b>column space</b> $\operatorname{Col}(A)$, and it lives in $\mathbb R^m$ (one entry per row).`],
 ['an', R`A paint mixer with $n$ base colours (the columns). A recipe $\mathbf c$ says how much of each to pour. The column space is every colour this machine can ever produce.`],
 ['rule', 'Column space', R`$$\operatorname{Col}(A) = \operatorname{span}\{\mathbf a_1,\dots,\mathbf a_n\} \subseteq \mathbb R^m$$ $$\mathbf b \in \operatorname{Col}(A) \iff A\mathbf c = \mathbf b \text{ is consistent}$$ Inputs $\mathbf c$ have $n$ entries; outputs have $m$. $\operatorname{Col}(A)$ is always a subspace.`],
 ['viz', 'map2d', 'Right board: drag x on the left and watch Ax. With this rank-1 matrix, Ax never leaves the blue line, which is Col(A). Press Invertible and the blue fills the whole plane.', { m: [1, 2, 2, 4] }],
 ['ex', 'A plane of outputs', R`Describe $\operatorname{Col}(A)$ for $A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{bmatrix}$.`, [
   R`$A\mathbf c = c_1(1,0,1) + c_2(0,1,1) = (c_1,\ c_2,\ c_1 + c_2)$.`,
   R`So the outputs are exactly the vectors with third entry = first + second: the plane $z = x + y$ in $\mathbb R^3$.`,
   R`$(2,3,5)$: $5 = 2 + 3$ ✓ in $\operatorname{Col}(A)$ (use $\mathbf c = (2,3)$). $(2,3,4)$: $4 \ne 5$ ✗ not in it.`]],
 ['trap', R`Putting $\operatorname{Col}(A)$ in the wrong space. For a $3\times2$ matrix the outputs have 3 entries, so $\operatorname{Col}(A) \subseteq \mathbb R^3$, even though the inputs have 2 entries.`],
 ['ck', { k: 'vec', q: R`For $A = \begin{bmatrix} 1 & 2 \\ 0 & 1 \\ 3 & -1 \end{bmatrix}$ and $\mathbf c = (2,-1)$, compute $A\mathbf c$ as $2\mathbf a_1 - \mathbf a_2$.`, a: [0, -1, 7],
   hint: R`$\mathbf a_1 = (1,0,3)$ and $\mathbf a_2 = (2,1,-1)$.`, sol: R`$2(1,0,3) - (2,1,-1) = (2-2,\ 0-1,\ 6+1) = (0,-1,7)$.`,
   miss: [[[0, -1, 5], R`Third entry: $6 - (-1) = 7$.`]] }]
]},
{ id: 'l7', lv: 2, title: 'Testing whether b is in Col(A)', goal: 'Find the equations that describe Col(A) by row reducing with a general right side.', b: [
 ['p', R`Row reduce $[A \mid \mathbf b]$ with $\mathbf b = (b_1, b_2, b_3)$ left as letters. Any row whose $A$ part becomes all zeros leaves an expression in the $b$'s that must equal 0. Those expressions are the equations of $\operatorname{Col}(A)$.`],
 ['an', R`Instead of testing targets one at a time, you write the bouncer's rule once: "you may enter if $b_3 = b_1 + b_2$".`],
 ['rule', 'Equations for the column space', R`Row reduce $[A \mid \mathbf b]$ with symbolic $\mathbf b$. Each zero row of the reduced $A$ gives a condition (linear expression in the $b_i$) $= 0$. $\mathbf b \in \operatorname{Col}(A)$ exactly when all of them hold.`],
 ['ex', 'A 3×2 matrix', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 5 \\ 3 & 7 \end{bmatrix}$. Which $\mathbf b$ are in $\operatorname{Col}(A)$?`, [
   R`$R_2 - 2R_1$: $[\,0\ \ 1 \mid b_2 - 2b_1\,]$. $R_3 - 3R_1$: $[\,0\ \ 1 \mid b_3 - 3b_1\,]$.`,
   R`$R_3 - R_2$: $[\,0\ \ 0 \mid b_3 - 3b_1 - b_2 + 2b_1\,] = [\,0\ \ 0 \mid b_3 - b_1 - b_2\,]$.`,
   R`So $\mathbf b \in \operatorname{Col}(A) \iff b_3 = b_1 + b_2$, a plane through the origin.`,
   R`Check with the columns themselves: $3 = 1 + 2$ ✓ and $7 = 2 + 5$ ✓.`]],
 ['viz', 'rreflab', 'Here b = (4, 1, 5), which satisfies b₃ = b₁ + b₂. Run all to see the solution. Then change the 5 to 6, press Reset and run again.', { A: '1 2 4; 2 5 1; 3 7 5', aug: true }],
 ['trap', R`Reducing $A$ alone and forgetting to carry $\mathbf b$. The condition lives in the $\mathbf b$ column, so every row operation must be applied to it too.`],
 ['ck', { k: 'num', q: R`For the same $A$, for which $k$ is $(4, 1, k)$ in $\operatorname{Col}(A)$?`, a: 5,
   hint: R`Use $b_3 = b_1 + b_2$.`, sol: R`$k = 4 + 1 = 5$. (Indeed $18(1,2,3) - 7(2,5,7) = (4,1,5)$.)`,
   miss: [[3, R`$4 - 1$ uses $b_1 - b_2$. The condition is $b_3 = b_1 + b_2$.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Null space: inputs sent to zero', goal: 'Solve Ac = 0 and write the null space in parametric vector form.', b: [
 ['p', R`The <b>null space</b> of $A$ is the set of all inputs $\mathbf c$ with $A\mathbf c = \mathbf 0$. To find it, row reduce $A$ (the zero right side stays zero, so you can leave it off), give each free variable its own parameter, solve for the pivot variables, and split by parameter.`],
 ['an', R`The null space is the set of invisible moves: changes to the input that the machine cannot see at all, because they produce no change in the output.`],
 ['rule', 'Null space', R`$$\operatorname{Null}(A) = \{\mathbf c \in \mathbb R^n : A\mathbf c = \mathbf 0\}\qquad (A \in \mathbb R^{m\times n})$$ Every vector in it has $n$ entries, one per column.`],
 ['ex', 'Two free variables', R`Find $\operatorname{Null}(A)$ for $A = \begin{bmatrix} 1 & 2 & 0 & -1 \\ 2 & 4 & 1 & 1 \end{bmatrix}$.`, [
   R`$R_2 - 2R_1$ gives the RREF $\begin{bmatrix} 1 & 2 & 0 & -1 \\ 0 & 0 & 1 & 3 \end{bmatrix}$. Pivots: columns 1 and 3. Free: $c_2 = s$, $c_4 = t$.`,
   R`Row 1: $c_1 = -2s + t$. Row 2: $c_3 = -3t$.`,
   R`Split: $\mathbf c = s(-2,1,0,0) + t(1,0,-3,1)$, so $\operatorname{Null}(A) = \operatorname{span}\{(-2,1,0,0),\ (1,0,-3,1)\}$.`,
   R`Check: $A(-2,1,0,0) = (-2+2,\ -4+4) = \mathbf 0$ ✓ and $A(1,0,-3,1) = (1-1,\ 2-3+1) = \mathbf 0$ ✓.`]],
 ['viz', 'rreflab', 'The same matrix. Step through it, then read the null-space basis the lab prints. It matches the worked example.', { A: '1 2 0 -1; 2 4 1 1' }],
 ['trap', R`Giving null vectors $m$ entries (one per row). They are inputs, so they have $n$ entries (one per column). Here: 4 entries, not 2.`],
 ['ck', { k: 'vec', q: R`For $A = [\,1\ \ {-3}\ \ 2\,]$, find the null vector with $c_2 = 1$ and $c_3 = 0$.`, a: [3, 1, 0], l: ['c₁', 'c₂', 'c₃'],
   hint: R`The single equation is $c_1 - 3c_2 + 2c_3 = 0$.`, sol: R`$c_1 = 3c_2 - 2c_3 = 3$. So $(3,1,0)$. Check: $3 - 3 + 0 = 0$ ✓.`,
   miss: [[[-3, 1, 0], R`Moving $-3c_2$ across flips its sign: $c_1 = +3c_2$.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Null space lives in the input space', goal: 'Prove Null(A) is a subspace of ℝⁿ and keep Null(A) and Col(A) in their own spaces.', b: [
 ['p', R`$\operatorname{Null}(A)$ is always a subspace, because matrix multiplication respects addition and scaling. It is never empty (it contains $\mathbf 0$). It is $\{\mathbf 0\}$ exactly when the columns are independent, and it is all of $\mathbb R^n$ for the zero matrix.`],
 ['an', R`Two rooms. The input room $\mathbb R^n$ holds the null space; the output room $\mathbb R^m$ holds the column space. A $5\times3$ matrix takes you from a 3D room to a 5D room, so they cannot even be compared.`],
 ['rule', 'Null(A) is a subspace of ℝⁿ', R`$A\mathbf 0 = \mathbf 0$;&nbsp; $A(\mathbf p+\mathbf q) = A\mathbf p + A\mathbf q = \mathbf 0 + \mathbf 0$;&nbsp; $A(c\mathbf p) = c\,A\mathbf p = \mathbf 0$.<br>$\operatorname{Null}(A) \subseteq \mathbb R^n$ (inputs), $\operatorname{Col}(A) \subseteq \mathbb R^m$ (outputs).`],
 ['viz', 'map2d', 'Left board: the red line is Null(A). Drag x onto it and Ax jumps to the origin on the right board. Try Invertible: Null(A) shrinks to the single point 0.', { m: [1, 2, 2, 4], x: [-2, 1] }],
 ['ex', 'A wide matrix', R`$A = \begin{bmatrix} 1 & 1 & 1 \\ 1 & -1 & 0 \end{bmatrix}$. Where do $\operatorname{Null}(A)$ and $\operatorname{Col}(A)$ live, and what are they?`, [
   R`$R_2 - R_1$: $(0,-2,-1)$, so $c_2 = -\tfrac12 c_3$ and $c_1 = -c_2 - c_3 = -\tfrac12 c_3$.`,
   R`With $c_3 = 2s$: $\mathbf c = s(-1,-1,2)$. $\operatorname{Null}(A)$ is a line in $\mathbb R^3$. Check: $-1-1+2 = 0$ ✓, $-1+1+0 = 0$ ✓.`,
   R`Both rows have pivots, so every $\mathbf b \in \mathbb R^2$ is reachable: $\operatorname{Col}(A) = \mathbb R^2$.`]],
 ['trap', R`Calling the solution set of $A\mathbf x = \mathbf b$ a subspace when $\mathbf b \ne \mathbf 0$. It does not contain $\mathbf 0$, since $A\mathbf 0 = \mathbf 0 \ne \mathbf b$.`],
 ['ck', { k: 'choice', q: R`$A$ is $5\times3$. Where do its null space and column space live?`, o: [
   [R`$\operatorname{Null}(A) \subseteq \mathbb R^3$, $\operatorname{Col}(A) \subseteq \mathbb R^5$`, true, R`Right: null vectors are inputs (3 entries), outputs have 5 entries.`],
   [R`$\operatorname{Null}(A) \subseteq \mathbb R^5$, $\operatorname{Col}(A) \subseteq \mathbb R^3$`, false, R`Swapped. Inputs have one entry per column (3).`],
   [R`Both in $\mathbb R^5$`, false, R`Null vectors multiply $A$ from the right, so they have 3 entries.`],
   [R`Both in $\mathbb R^3$`, false, R`Each column of $A$ has 5 entries, so $\operatorname{Col}(A) \subseteq \mathbb R^5$.`]],
   hint: R`Inputs have one entry per column; outputs one per row.`, sol: R`$\operatorname{Null}(A) \subseteq \mathbb R^3$, $\operatorname{Col}(A) \subseteq \mathbb R^5$.` }],
 ['ck', { k: 'num', q: R`$A$ is $4\times7$. How many entries does each vector in $\operatorname{Null}(A)$ have?`, a: 7,
   hint: R`Null vectors are inputs.`, sol: R`One entry per column: 7.`, miss: [[4, R`4 counts the rows, i.e. the output entries.`]] }]
]},
{ id: 'l10', lv: 3, title: 'Solutions of Ax = b form a shifted null space', goal: 'Write every solution of Ax = b as one particular solution plus the null space.', b: [
 ['p', R`If $\mathbf p$ is one solution of $A\mathbf x = \mathbf b$, then every solution is $\mathbf p + \mathbf z$ with $\mathbf z \in \operatorname{Null}(A)$. The solution set is the null space slid over to pass through $\mathbf p$: a shifted copy, parallel to $\operatorname{Null}(A)$.`],
 ['an', R`The null space is a railway track through the origin. The solutions of $A\mathbf x = \mathbf b$ are a parallel track through $\mathbf p$. Same direction, different station.`],
 ['rule', 'Particular plus homogeneous', R`If $A\mathbf p = \mathbf b$, then $$\{\mathbf x : A\mathbf x = \mathbf b\} = \{\mathbf p + \mathbf z : \mathbf z \in \operatorname{Null}(A)\}.$$ Why: $A(\mathbf p + \mathbf z) = \mathbf b + \mathbf 0$, and if $A\mathbf x = \mathbf b$ then $A(\mathbf x - \mathbf p) = \mathbf 0$. This set is a subspace only when $\mathbf b = \mathbf 0$.`],
 ['viz', 'map2d', 'The black dashed line through x is x + Null(A). Drag x along it: the output dot does not move. Every point on that dashed line solves Ax = (that output).', { m: [1, 2, 2, 4], x: [1, 0] }],
 ['ex', 'A line of solutions', R`Solve $A\mathbf x = (3,6)$ for $A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.`, [
   R`One solution: $\mathbf p = (3,0)$, since $3 + 0 = 3$ and $6 + 0 = 6$.`,
   R`$\operatorname{Null}(A)$: $x_1 + 2x_2 = 0$, so $\operatorname{Null}(A) = \operatorname{span}\{(-2,1)\}$.`,
   R`All solutions: $\mathbf x = (3,0) + t(-2,1) = (3-2t,\ t)$.`,
   R`Check $t = 1$: $(1,1)$ gives $1+2 = 3$ ✓ and $2+4 = 6$ ✓.`]],
 ['trap', R`Thinking you can scale a particular solution. $A(2\mathbf p) = 2\mathbf b$, so $2\mathbf p$ solves a different system. Only adding null-space vectors keeps you on the solution set.`],
 ['ck', { k: 'choice', q: R`$A\mathbf x = \mathbf b$ has two different solutions $\mathbf x_1$ and $\mathbf x_2$. What must be true?`, o: [
   [R`$\mathbf x_1 - \mathbf x_2$ is a nonzero vector in $\operatorname{Null}(A)$`, true, R`Right: $A(\mathbf x_1 - \mathbf x_2) = \mathbf b - \mathbf b = \mathbf 0$.`],
   [R`$\mathbf x_1 + \mathbf x_2$ is also a solution`, false, R`$A(\mathbf x_1 + \mathbf x_2) = 2\mathbf b$, which equals $\mathbf b$ only when $\mathbf b = \mathbf 0$.`],
   [R`$\mathbf b = \mathbf 0$`, false, R`Any consistent system with a nontrivial null space has many solutions, whatever $\mathbf b$ is.`],
   [R`The columns of $A$ are independent`, false, R`The opposite: a nonzero null vector means dependent columns.`]],
   hint: R`Apply $A$ to the difference.`, sol: R`$A(\mathbf x_1 - \mathbf x_2) = \mathbf 0$ and $\mathbf x_1 \ne \mathbf x_2$, so $\operatorname{Null}(A)$ has a nonzero vector.` }]
]},
{ id: 'l11', lv: 3, title: 'Row space and the four fundamental subspaces', goal: 'Name the four subspaces of a matrix and use the fact that null vectors are perpendicular to every row.', b: [
 ['p', R`Every matrix carries four subspaces. Two you know: $\operatorname{Col}(A) \subseteq \mathbb R^m$ and $\operatorname{Null}(A) \subseteq \mathbb R^n$. The <b>row space</b> $\operatorname{Row}(A)$ is the span of the rows, which equals $\operatorname{Col}(A^{\mathsf T})$ and lives in $\mathbb R^n$. The <b>left null space</b> $\operatorname{Null}(A^{\mathsf T}) = \{\mathbf y : A^{\mathsf T}\mathbf y = \mathbf 0\}$ lives in $\mathbb R^m$.`],
 ['p', R`$A\mathbf x = \mathbf 0$ says: (row $i$)$\cdot\mathbf x = 0$ for every row. So each null vector is perpendicular to every row, and hence to every vector in the row space.`],
 ['an', R`Each row is a sensor that measures the input by a dot product. The null space holds the directions that every sensor reads as zero: the blind spots, at right angles to all of them.`],
 ['rule', 'Four subspaces of A (m×n)', R`• $\operatorname{Col}(A) \subseteq \mathbb R^m$ and $\operatorname{Null}(A^{\mathsf T}) \subseteq \mathbb R^m$<br>• $\operatorname{Row}(A) \subseteq \mathbb R^n$ and $\operatorname{Null}(A) \subseteq \mathbb R^n$<br>• $\mathbf z \in \operatorname{Null}(A),\ \mathbf r \in \operatorname{Row}(A) \implies \mathbf z\cdot\mathbf r = 0$<br>• Row operations keep $\operatorname{Row}(A)$ and $\operatorname{Null}(A)$ the same, but can change $\operatorname{Col}(A)$.`],
 ['ex', 'Check the right angles', R`For $A = \begin{bmatrix} 1 & 2 & 0 & -1 \\ 0 & 0 & 1 & 3 \end{bmatrix}$, check $\mathbf z = (-2,1,0,0)$ against each row.`, [
   R`Row 1: $(1,2,0,-1)\cdot(-2,1,0,0) = -2 + 2 = 0$ ✓.`,
   R`Row 2: $(0,0,1,3)\cdot(-2,1,0,0) = 0$ ✓.`,
   R`So $\mathbf z$ is perpendicular to every row, and so to every combination of rows.`]],
 ['trap', R`Using a row-reduced matrix's columns for $\operatorname{Col}(A)$. Row operations mix rows, which keeps the row space but moves the columns. Chapter 3 fixes this by going back to the original columns.`],
 ['ck', { k: 'num', q: R`Find $h$ so that $(h, 1, -1) \in \operatorname{Null}(A)$ for $A = [\,2\ \ {-1}\ \ 3\,]$.`, a: 2,
   hint: R`The row dotted with the vector must be 0.`, sol: R`$2h - 1 - 3 = 0$, so $h = 2$.`,
   miss: [[-1, R`$3\cdot(-1) = -3$, so the equation is $2h - 1 - 3 = 0$.`]] }],
 ['ck', { k: 'choice', q: R`Which pair of subspaces is always perpendicular (every vector of one is orthogonal to every vector of the other)?`, o: [
   [R`$\operatorname{Null}(A)$ and $\operatorname{Row}(A)$`, true, R`Right: $A\mathbf x = \mathbf 0$ says $\mathbf x$ is orthogonal to every row.`],
   [R`$\operatorname{Null}(A)$ and $\operatorname{Col}(A)$`, false, R`They live in different spaces ($\mathbb R^n$ and $\mathbb R^m$), so the question does not even make sense in general.`],
   [R`$\operatorname{Row}(A)$ and $\operatorname{Col}(A)$`, false, R`Different spaces again, and for square $A = I$ they are equal, not perpendicular.`]],
   hint: R`Read $A\mathbf x = \mathbf 0$ row by row.`, sol: R`Each row dotted with a null vector is 0, so $\operatorname{Null}(A) \perp \operatorname{Row}(A)$. (Likewise $\operatorname{Null}(A^{\mathsf T}) \perp \operatorname{Col}(A)$.)` }]
]},
{ id: 'l12', lv: 4, title: 'Intersections, sums and unions', goal: 'Know which ways of combining subspaces give subspaces, and prove the union fact.', b: [
 ['p', R`Given subspaces $U$ and $W$ of $\mathbb R^n$: their <b>intersection</b> $U\cap W$ (vectors in both) is a subspace, and so is their <b>sum</b> $U + W = \{\mathbf u + \mathbf w\}$. Their <b>union</b> $U\cup W$ (vectors in either) is almost never a subspace.`],
 ['an', R`Two straight roads through a town square. The spot they share is the square, a fine subspace. But the two roads together are not closed: one step along each road lands you in a field that belongs to neither. Their sum is the whole field.`],
 ['rule', 'Combining subspaces', R`• $U \cap W$ is a subspace.<br>• $U + W = \operatorname{span}(U \cup W)$ is a subspace, the smallest one containing both.<br>• $U \cup W$ is a subspace $\iff U \subseteq W$ or $W \subseteq U$.`],
 ['ex', 'Why unions fail', R`Prove: if neither of $U, W$ contains the other, then $U \cup W$ is not a subspace.`, [
   R`Pick $\mathbf u \in U$ with $\mathbf u \notin W$, and $\mathbf w \in W$ with $\mathbf w \notin U$.`,
   R`If $\mathbf u + \mathbf w \in U$, then $\mathbf w = (\mathbf u + \mathbf w) - \mathbf u \in U$: contradiction.`,
   R`If $\mathbf u + \mathbf w \in W$, then $\mathbf u = (\mathbf u+\mathbf w) - \mathbf w \in W$: contradiction.`,
   R`So $\mathbf u + \mathbf w \notin U \cup W$ although both are in it ✓.`]],
 ['ex', 'Two planes meet in a line', R`$U$: $x + y + z = 0$ and $W$: $x - y = 0$ in $\mathbb R^3$. Find $U\cap W$.`, [
   R`$W$ gives $y = x$. Put it into $U$: $2x + z = 0$, so $z = -2x$.`,
   R`$U \cap W = \{x(1,1,-2)\} = \operatorname{span}\{(1,1,-2)\}$, a line through the origin ✓.`]],
 ['trap', R`Confusing the union with the sum. The $x$-axis $\cup$ $y$-axis is just two lines; the $x$-axis $+$ $y$-axis is the whole plane.`],
 ['ck', { k: 'vec', q: R`Give a direction vector for $U\cap W$, where $U$: $x + 2y - z = 0$ and $W$: $y + z = 0$.`, a: [-3, 1, -1], par: true,
   hint: R`From $W$, $z = -y$. Substitute into $U$.`, sol: R`$z = -y$, so $x + 2y + y = 0$ and $x = -3y$. With $y = 1$: $(-3, 1, -1)$. Check: $-3 + 2 + 1 = 0$ ✓, $1 - 1 = 0$ ✓.`,
   miss: [[[3, 1, -1], R`$x + 3y = 0$ means $x = -3y$.`]] }]
]},
{ id: 'l13', lv: 4, title: 'Subspaces beyond arrows', goal: 'Apply the subspace test to polynomials, matrices and functions.', b: [
 ['p', R`Nothing in the subspace test needs columns of numbers. Any collection you can add and scale, with the usual rules, is a <b>vector space</b>: polynomials of degree at most $n$ (written $P_n$), $m\times n$ matrices, continuous functions, sequences, audio signals. The same three checks find their subspaces.`],
 ['an', R`The rules do not care what the vectors are made of. Arrows, polynomials and sound waves all combine the same way, so the same club rules apply.`],
 ['rule', 'Typical subspaces and impostors', R`Subspaces: $\{p \in P_3 : p(1) = 0\}$; symmetric matrices; trace-zero matrices; solutions of $y'' + y = 0$ (all $a\cos t + b\sin t$).<br>Not subspaces: $\{p : p(0) = 1\}$; invertible matrices; matrices with $\det = 0$; solutions of $y'' + y = 1$.`],
 ['ex', 'Invertible matrices fail', R`Show the invertible $2\times2$ matrices do not form a subspace.`, [
   R`The zero matrix is not invertible, so $\mathbf 0$ is missing ✗.`,
   R`Addition also fails: $I$ and $-I$ are invertible, but $I + (-I) = 0$ is not.`,
   R`Contrast: trace-zero matrices pass, because $\operatorname{tr}(A+B) = \operatorname{tr}A + \operatorname{tr}B$ and $\operatorname{tr}(cA) = c\operatorname{tr}A$ ✓.`]],
 ['trap', R`"Singular matrices contain $0$, so they form a subspace." They are closed under scaling but not addition: $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} + \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix} = I$, which is invertible.`],
 ['ck', { k: 'choice', q: R`Which is a subspace of the $2\times2$ matrices?`, o: [
   [R`Matrices with trace 0`, true, R`Right: the trace is linear, so trace 0 is preserved by $+$ and scaling.`],
   [R`Invertible matrices`, false, R`The zero matrix is missing.`],
   [R`Matrices with $\det = 0$`, false, R`Two singular matrices can add up to $I$.`],
   [R`Matrices with all entries $\ge 0$`, false, R`Multiplying by $-1$ breaks it.`]],
   hint: R`Which condition is preserved by adding and by scaling?`, sol: R`$\operatorname{tr}(A+B) = 0 + 0$ and $\operatorname{tr}(cA) = c\cdot 0$, so trace-zero matrices form a subspace.` }]
]},
{ id: 'l14', lv: 4, title: 'Column and null spaces in machine learning', goal: 'Interpret Col(X) as reachable predictions and Null(X) as invisible weight changes in a linear model.', b: [
 ['p', R`In linear regression with data matrix $X$ ($N$ rows of examples, $d$ feature columns), predictions are $X\mathbf w$, so <b>every possible prediction vector lies in $\operatorname{Col}(X)$</b>. If the labels $\mathbf y$ are not in $\operatorname{Col}(X)$, no weights fit exactly, and least squares picks the closest point of $\operatorname{Col}(X)$ (Chapter 5).`],
 ['p', R`If $X\mathbf z = \mathbf 0$ with $\mathbf z \ne \mathbf 0$, then $\mathbf w$ and $\mathbf w + t\mathbf z$ make identical predictions on the training data. The weights are <b>not identifiable</b>. When there are more features than examples ($d > N$), this always happens, so there are infinitely many perfect fits. Gradient descent started at $\mathbf 0$ picks the one with no null-space component (the minimum-norm fit); ridge regularisation also picks a unique one.`],
 ['an', R`Two different recipes that taste identical on every dish you tested. You cannot tell from the tasting which recipe the cook used, and on a new dish they may taste very different.`],
 ['rule', 'Two subspaces, two questions', R`• Can the model fit $\mathbf y$ exactly? $\iff \mathbf y \in \operatorname{Col}(X)$.<br>• Are the best weights unique? $\iff \operatorname{Null}(X) = \{\mathbf 0\}$.`],
 ['ex', 'Two weight vectors, same predictions', R`$X = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix}$ (feature 2 is twice feature 1).`, [
   R`$\mathbf z = (2,-1)$: $X\mathbf z = (2-2,\ 4-4,\ 6-6) = \mathbf 0$, so $\mathbf z \in \operatorname{Null}(X)$.`,
   R`$\mathbf w = (1,1)$ predicts $X\mathbf w = (3,6,9)$.`,
   R`$\mathbf w + \mathbf z = (3,0)$ predicts $(3,6,9)$ too ✓ identical on the training data.`,
   R`On a new example $(1, 0)$ where the two features break their pattern, the predictions are $1$ and $3$: they disagree.`]],
 ['trap', R`Believing that a model with zero training error has found "the" weights. With a nonzero null space, the weights are one choice among a whole shifted subspace of equally perfect ones, and interpreting individual weights is meaningless.`],
 ['ck', { k: 'vec', q: R`For the same $X$, find the weight vector with second entry 0 that predicts exactly like $\mathbf w = (1,1)$.`, a: [3, 0], l: ['w₁', 'w₂'],
   hint: R`Move along $\mathbf z = (2,-1)$: $\mathbf w + t\mathbf z$.`, sol: R`$(1 + 2t,\ 1 - t)$ with $1 - t = 0$ gives $t = 1$ and $(3, 0)$.`,
   miss: [[[2, 0], R`Predictions depend only on $w_1 + 2w_2$, which must stay $1 + 2 = 3$. With $w_2 = 0$ that forces $w_1 = 3$.`]] }],
 ['ck', { k: 'choice', q: R`$X$ is $100\times1000$ (100 examples, 1000 features). What is guaranteed?`, o: [
   [R`$\operatorname{Null}(X)$ contains nonzero vectors, so best-fit weights are never unique`, true, R`Right: 1000 columns in $\mathbb R^{100}$ must be dependent.`],
   [R`$X\mathbf w = \mathbf y$ has a solution for every $\mathbf y$`, false, R`That needs a pivot in every row. Likely, but not guaranteed (e.g. if two examples are identical).`],
   [R`The columns of $X$ are independent`, false, R`More vectors (1000) than entries (100): always dependent.`]],
   hint: R`Compare the number of columns with the number of entries in each column.`, sol: R`1000 vectors in $\mathbb R^{100}$ are dependent, so $X\mathbf z = \mathbf 0$ has nonzero solutions.` }]
]}
  ],
  practice: [
[1, R`Is $\{(x,y) : 2x - 5y = 0\}$ a subspace of $\mathbb R^2$? Justify.`, R`Homogeneous equation: run the three-step template.`, R`Yes. $\mathbf 0$: $0 - 0 = 0$. If $2x_1 - 5y_1 = 0$ and $2x_2 - 5y_2 = 0$, then $2(x_1+x_2) - 5(y_1+y_2) = 0$. And $2(cx) - 5(cy) = c(2x - 5y) = 0$. It is the line $y = \tfrac25 x$ through the origin.`],
[1, R`Is $\{(x,y,z) : z = 1\}$ a subspace of $\mathbb R^3$?`, R`Check the zero vector.`, R`No: $(0,0,0)$ has $z = 0 \ne 1$. (It is a plane, but shifted off the origin.)`],
[2, R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$. Is $(1,2,3) \in \operatorname{Col}(A)$? Is $(1,1,3)$?`, R`Slot 1 gives $c_1$, slot 2 then gives $c_2$; slot 3 is the test.`, R`$A\mathbf c = (c_1,\ c_1 + c_2,\ c_1 + 2c_2)$. For $(1,2,3)$: $c_1 = 1$, $c_2 = 1$, slot 3: $1 + 2 = 3$ ✓ yes. For $(1,1,3)$: $c_1 = 1$, $c_2 = 0$, slot 3: $1 \ne 3$ ✗ no.`],
[2, R`Find $\operatorname{Null}(A)$ for $A = \begin{bmatrix} 1 & 2 & -1 \\ 2 & 4 & 1 \end{bmatrix}$.`, R`$R_2 - 2R_1$ first.`, R`$R_2 - 2R_1 = (0,0,3)$, so $c_3 = 0$. Row 1: $c_1 = -2c_2$. With $c_2 = t$: $\operatorname{Null}(A) = \operatorname{span}\{(-2,1,0)\}$. Check row 2: $-4 + 4 + 0 = 0$ ✓.`],
[2, R`Describe $\operatorname{Col}(A)$ and $\operatorname{Null}(A)$ for $A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$ as pictures in the plane.`, R`Column 2 is twice column 1.`, R`$\operatorname{Col}(A) = \operatorname{span}\{(1,2)\}$: the line $y = 2x$ in the output plane. $\operatorname{Null}(A)$: $x_1 + 2x_2 = 0$, so $\operatorname{span}\{(-2,1)\}$: the line $y = -x/2$ in the input plane.`],
[3, R`Prove that the solution set of $A\mathbf x = \mathbf b$ is a subspace if and only if $\mathbf b = \mathbf 0$.`, R`One direction is Lesson 9. For the other, test the zero vector.`, R`If $\mathbf b = \mathbf 0$ the set is $\operatorname{Null}(A)$, a subspace. If $\mathbf b \ne \mathbf 0$, then $A\mathbf 0 = \mathbf 0 \ne \mathbf b$, so $\mathbf 0$ is not a solution and the set is not a subspace.`],
[3, R`Find all $k$ for which $\{(x,y) : x + ky = k^2 - k\}$ is a subspace of $\mathbb R^2$.`, R`A line is a subspace exactly when it passes through the origin.`, R`$\mathbf 0$ needs $k^2 - k = 0$, so $k = 0$ or $k = 1$. $k = 0$: the line $x = 0$ (the $y$-axis) ✓. $k = 1$: $x + y = 0$ ✓. For every other $k$ the line misses the origin.`],
[3, R`Write every solution of $A\mathbf x = \mathbf b$ for $A = \begin{bmatrix} 1 & 1 & 1 \\ 1 & -1 & 0 \end{bmatrix}$, $\mathbf b = (3,1)$.`, R`Find one solution with $x_3 = 0$, then add $\operatorname{Null}(A)$ from Lesson 9.`, R`With $x_3 = 0$: $x_1 + x_2 = 3$, $x_1 - x_2 = 1$, so $\mathbf p = (2,1,0)$. $\operatorname{Null}(A) = \operatorname{span}\{(-1,-1,2)\}$. All solutions: $(2 - t,\ 1 - t,\ 2t)$. Check: sum $= 3$ ✓, $x_1 - x_2 = 1$ ✓.`],
[4, R`Prove that $U\cup W$ is a subspace if and only if $U \subseteq W$ or $W \subseteq U$.`, R`One direction is easy. For the other, take $\mathbf u \in U\setminus W$ and $\mathbf w \in W\setminus U$ and look at $\mathbf u + \mathbf w$.`, R`If $U \subseteq W$ then $U\cup W = W$, a subspace (similarly the other way). Conversely, if neither contains the other, choose $\mathbf u \in U\setminus W$, $\mathbf w \in W\setminus U$. If $\mathbf u + \mathbf w \in U$ then $\mathbf w \in U$; if it is in $W$ then $\mathbf u \in W$. Both are contradictions, so $\mathbf u + \mathbf w \notin U\cup W$.`],
[4, R`Show $H = \{p \in P_2 : p(1) = 0 \text{ and } p'(1) = 0\}$ is a subspace and describe all its members.`, R`Write $p(t) = at^2 + bt + c$ and turn the two conditions into linear equations in $a, b, c$.`, R`Both conditions are linear: $(p+q)(1) = p(1) + q(1)$ and $(cp)'(1) = c\,p'(1)$, and the zero polynomial satisfies them, so $H$ is a subspace. $p(1) = a + b + c = 0$ and $p'(1) = 2a + b = 0$ give $b = -2a$, $c = a$. So $p(t) = a(t^2 - 2t + 1) = a(t-1)^2$: $H = \operatorname{span}\{(t-1)^2\}$.`],
[4, R`A model has data matrix $X$ with $X\mathbf z = \mathbf 0$ for some $\mathbf z \ne \mathbf 0$. Prove that $\mathbf w$ and $\mathbf w + \mathbf z$ have the same training loss for any loss that depends only on the predictions, and give a test input on which they disagree.`, R`Training predictions are $X\mathbf w$. A test input $\mathbf x$ predicts $\mathbf x\cdot\mathbf w$.`, R`$X(\mathbf w + \mathbf z) = X\mathbf w + X\mathbf z = X\mathbf w$, so every training prediction, and hence the loss, is unchanged. On a test input $\mathbf x$ the predictions differ by $\mathbf x\cdot\mathbf z$; take $\mathbf x = \mathbf z$, giving a difference of $\|\mathbf z\|^2 > 0$.`]
  ]
});
}
