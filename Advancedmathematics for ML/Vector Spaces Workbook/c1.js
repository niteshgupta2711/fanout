{
COURSE.push({
  id: 'c1', num: '1', title: 'Vectors, spans and dependence',
  blurb: 'Build new vectors by scaling and adding, find everything you can reach, and spot when a vector is redundant.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Vectors as lists of numbers', goal: 'Add, subtract and scale vectors of the same length.', b: [
 ['p', R`A <b>vector</b> in $\mathbb R^n$ is an ordered list of $n$ real numbers, called its <b>entries</b> or <b>coordinates</b>. We write it as a column, or as a tuple like $(2,-1,5)$, which means the same column. The number $n$ is the vector's <b>length</b> (how many entries), and it is part of what the vector is: $(1,2)$ lives in $\mathbb R^2$, $(1,2,0)$ lives in $\mathbb R^3$, and they are different vectors.`],
 ['p', R`$\mathbb R^2$ is the flat plane, $\mathbb R^3$ is ordinary space, and $\mathbb R^{768}$ is where a language model keeps one word embedding. The rules are the same in every one of them.`],
 ['an', R`A vector is a shopping list with fixed slots: (apples, bread, milk). Two lists add slot by slot. Scaling by 3 means buying three times as much of everything. You cannot add a 3-slot list to a 4-slot list: there is no slot to put the fourth item in.`],
 ['rule', 'Vector arithmetic in ℝⁿ', R`$$\mathbb R^n = \{(a_1,\dots,a_n) : a_i \in \mathbb R\}$$ For $\mathbf u, \mathbf v \in \mathbb R^n$ and a real number $c$ (a <b>scalar</b>):<br>• $\mathbf u + \mathbf v = (u_1+v_1,\ \dots,\ u_n+v_n)$<br>• $c\,\mathbf u = (c u_1,\ \dots,\ c u_n)$<br>• the <b>zero vector</b> is $\mathbf 0 = (0,\dots,0)$, and $\mathbf u + \mathbf 0 = \mathbf u$.<br>Only vectors of the same length can be added or subtracted.`],
 ['ex', 'Combine two vectors', R`Let $\mathbf u = (1,-2,3)$ and $\mathbf v = (4,0,-1)$. Find $2\mathbf u - 3\mathbf v$.`, [
   R`Scale first: $2\mathbf u = (2,-4,6)$.`,
   R`Scale the other: $3\mathbf v = (12,0,-3)$.`,
   R`Subtract slot by slot: $(2-12,\ -4-0,\ 6-(-3)) = (-10,-4,9)$.`,
   R`Check one slot directly: first entry $2\cdot1 - 3\cdot4 = -10$ ✓.`]],
 ['trap', R`Adding vectors of different lengths, for example writing $(1,2)+(1,2,3) = (2,4,3)$. That sum is <b>undefined</b>. Padding with a zero quietly turns $(1,2)$ into a different vector in a different space.`],
 ['ck', { k: 'vec', q: R`Let $\mathbf u = (3,-1,2)$ and $\mathbf v = (-1,4,0)$. Compute $\mathbf u - 2\mathbf v$.`, a: [5, -9, 2],
   hint: R`Find $2\mathbf v$ first, then subtract it slot by slot.`,
   sol: R`$2\mathbf v = (-2,8,0)$, so $\mathbf u - 2\mathbf v = (3+2,\ -1-8,\ 2-0) = (5,-9,2)$.`,
   miss: [[[1, 7, 2], R`That is $\mathbf u + 2\mathbf v$. The question subtracts $2\mathbf v$.`], [[1, -9, 2], R`First slot: $3 - 2(-1) = 3 + 2 = 5$. Subtracting a negative adds.`]] }]
]},
{ id: 'l2', lv: 1, title: 'The dot product', goal: 'Compute a dot product and a length, and read a zero dot product as perpendicular.', b: [
 ['p', R`The <b>dot product</b> of two vectors of the same length multiplies matching entries and adds the results. The answer is one number (a scalar), not a vector.`],
 ['an', R`A checkout total. Your basket is (2 apples, 3 loaves, 1 milk) and the price list is (0.50, 2.00, 1.50). The bill is $2(0.5)+3(2)+1(1.5) = 8.5$: multiply each quantity by its price, then add. That is exactly a dot product.`],
 ['rule', 'Dot product and length', R`$$\mathbf a\cdot\mathbf b = \sum_{i=1}^{n} a_i b_i = a_1b_1 + \dots + a_nb_n$$ • It needs $\mathbf a, \mathbf b$ of the same length $n$, and gives a scalar.<br>• $\mathbf a\cdot\mathbf b = \mathbf b\cdot\mathbf a$.<br>• Length (norm): $\|\mathbf v\| = \sqrt{\mathbf v\cdot\mathbf v}$.<br>• $\mathbf a\cdot\mathbf b = \|\mathbf a\|\|\mathbf b\|\cos\theta$, so $\mathbf a\cdot\mathbf b = 0$ (with both nonzero) means the vectors are <b>perpendicular</b>, also called <b>orthogonal</b>.`],
 ['ex', 'A perpendicular pair', R`Compute $\mathbf a\cdot\mathbf b$ for $\mathbf a = (2,-1,3)$ and $\mathbf b = (4,5,-1)$.`, [
   R`Multiply matching entries: $2\cdot4 = 8$, $(-1)\cdot5 = -5$, $3\cdot(-1) = -3$.`,
   R`Add: $8 - 5 - 3 = 0$.`,
   R`A zero dot product with two nonzero vectors: they are perpendicular in $\mathbb R^3$ ✓.`]],
 ['trap', R`Writing the dot product as a vector. $(2,3)\cdot(4,5) = 8 + 15 = 23$, a single number. The list $(8,15)$ is a different operation, the entrywise (Hadamard) product, which you meet in lesson 11.`],
 ['ck', { k: 'num', q: R`Compute $(1,-2,3,0)\cdot(4,1,-1,5)$.`, a: -1,
   hint: R`Four products, then add them. Watch the signs.`,
   sol: R`$1\cdot4 + (-2)\cdot1 + 3\cdot(-1) + 0\cdot5 = 4 - 2 - 3 + 0 = -1$.`,
   miss: [[3, R`$(-2)\cdot 1 = -2$, not $+2$.`], [5, R`$3\cdot(-1) = -3$: subtract 3, do not add it.`]] }],
 ['ck', { k: 'num', q: R`Find the length $\|\mathbf v\|$ of $\mathbf v = (2,-1,2)$.`, a: 3,
   hint: R`Compute $\mathbf v\cdot\mathbf v$, then take the square root.`,
   sol: R`$\mathbf v\cdot\mathbf v = 4 + 1 + 4 = 9$, so $\|\mathbf v\| = \sqrt 9 = 3$.`,
   miss: [[9, R`$9$ is $\mathbf v\cdot\mathbf v = \|\mathbf v\|^2$. Take the square root.`], [Math.sqrt(7), R`$(-1)^2 = +1$, so the sum is $4+1+4 = 9$, not 7.`]] }]
]},
{ id: 'l3', lv: 1, title: 'Linear combinations', goal: 'Compute any linear combination of given vectors.', b: [
 ['p', R`A <b>linear combination</b> of vectors $\mathbf v_1,\dots,\mathbf v_k$ (all in the same $\mathbb R^n$) is what you get by scaling each one by a number and adding: $c_1\mathbf v_1 + \dots + c_k\mathbf v_k$. The numbers $c_j$ are the <b>coefficients</b> (or <b>weights</b>). They can be any real numbers: zero, negative, fractions.`],
 ['an', R`Mixing paint. $\mathbf v_1$ is a cup of red, $\mathbf v_2$ a cup of blue, and the coefficients say how many cups of each go into the bucket. Maths also lets you pour in $-1$ cups (take some out) or $\tfrac12$ a cup.`],
 ['rule', 'Linear combination', R`$$c_1\mathbf v_1 + c_2\mathbf v_2 + \dots + c_k\mathbf v_k,\qquad c_j \in \mathbb R,\ \ \mathbf v_j \in \mathbb R^n$$ The result is again a vector in $\mathbb R^n$. Compute it slot by slot.`],
 ['viz', 'span2d', 'Move the c₁ and c₂ sliders. The orange dashes are c₁v₁, the purple dashes add c₂v₂, and the red dot is the combination. Negative sliders reverse a vector.', {}],
 ['ex', 'Three ingredients', R`With $\mathbf v_1 = (1,0,2)$, $\mathbf v_2 = (0,1,-1)$, $\mathbf v_3 = (1,1,1)$, compute $2\mathbf v_1 - \mathbf v_2 + 3\mathbf v_3$.`, [
   R`Scale: $2\mathbf v_1 = (2,0,4)$, $-\mathbf v_2 = (0,-1,1)$, $3\mathbf v_3 = (3,3,3)$.`,
   R`Add slot by slot: $(2+0+3,\ 0-1+3,\ 4+1+3)$.`,
   R`Result: $(5,2,8)$. Check the third slot again: $2\cdot2 - (-1) + 3\cdot1 = 4+1+3 = 8$ ✓.`]],
 ['trap', R`Thinking coefficients must be positive whole numbers, as in a real recipe. $-\tfrac12\mathbf v_1 + \sqrt2\,\mathbf v_2$ is a perfectly good linear combination. This matters later: a "span" uses every real coefficient.`],
 ['ck', { k: 'vec', q: R`Compute $3(1,2) - 2(2,-1)$.`, a: [-1, 8], hint: R`$-2(2,-1) = (-4, 2)$.`,
   sol: R`$3(1,2) = (3,6)$ and $-2(2,-1) = (-4,2)$. Add: $(3-4,\ 6+2) = (-1, 8)$.`,
   miss: [[[-1, 4], R`Second slot: $-2\cdot(-1) = +2$, so $6 + 2 = 8$.`], [[7, 8], R`First slot: $3 - 4 = -1$. The $-2$ multiplies the 2 as well.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Solving for the coefficients', goal: 'Find the coefficients that build a given target vector by matching every coordinate.', b: [
 ['p', R`Often you know the target $\mathbf b$ and the vectors, and you want the coefficients. Write $c_1\mathbf v_1 + c_2\mathbf v_2 = \mathbf b$ slot by slot. Each slot gives one equation, so you get a linear system in the unknowns $c_1, c_2$.`],
 ['an', R`A recipe puzzle: you know the dish you want and which ingredients are in the pantry, and you must work out how much of each goes in. Every flavour (coordinate) has to come out exactly right.`],
 ['rule', 'Coordinates give equations', R`$$c_1\mathbf v_1 + \dots + c_k\mathbf v_k = \mathbf b \iff A\mathbf c = \mathbf b,\qquad A = [\,\mathbf v_1\ \cdots\ \mathbf v_k\,],\ \ \mathbf c = (c_1,\dots,c_k)$$ Row $i$ of the system says: (entry $i$ of the combination) $= b_i$. Every row must hold.`],
 ['viz', 'coords2d', 'Drag the black knob x. The panel solves for the two coefficients that build x from the orange and purple vectors. Follow the dashes: first along b₁, then along b₂.', { b1: [1, 2], b2: [3, 1], x: [5, 5] }],
 ['ex', 'Two unknowns, two equations', R`Find $c_1, c_2$ with $c_1(1,2) + c_2(3,1) = (5,5)$.`, [
   R`Slot 1: $c_1 + 3c_2 = 5$. Slot 2: $2c_1 + c_2 = 5$.`,
   R`From slot 1, $c_1 = 5 - 3c_2$. Put it into slot 2: $2(5-3c_2) + c_2 = 5$, so $10 - 5c_2 = 5$ and $c_2 = 1$.`,
   R`Then $c_1 = 5 - 3 = 2$.`,
   R`Check: $2(1,2) + 1(3,1) = (2+3,\ 4+1) = (5,5)$ ✓.`]],
 ['trap', R`Matching only some coordinates. In $\mathbb R^3$ with two vectors you get <b>three</b> equations for two unknowns. Values that satisfy two of them may break the third, and then no combination exists.`],
 ['ck', { k: 'vec', q: R`Find $(c_1, c_2)$ with $c_1(2,1) + c_2(1,-1) = (4,5)$.`, a: [3, -2], l: ['c₁', 'c₂'],
   hint: R`The equations are $2c_1 + c_2 = 4$ and $c_1 - c_2 = 5$. Add them.`,
   sol: R`Adding gives $3c_1 = 9$, so $c_1 = 3$; then $c_2 = c_1 - 5 = -2$. Check: $3(2,1) - 2(1,-1) = (6-2,\ 3+2) = (4,5)$ ✓.`,
   miss: [[[-2, 3], R`You swapped the order. $c_1$ multiplies $(2,1)$.`], [[3, 2], R`From $c_1 - c_2 = 5$: $c_2 = 3 - 5 = -2$.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Span: everything you can build', goal: 'Describe the span of a few vectors as a point, a line, a plane or more, always through the origin.', b: [
 ['p', R`The <b>span</b> of $\mathbf v_1,\dots,\mathbf v_k$ is the set of <b>all</b> their linear combinations, using every possible choice of real coefficients. It is usually infinitely many vectors.`],
 ['p', R`Choosing every coefficient to be 0 gives $\mathbf 0$, so a span always contains the zero vector. One nonzero vector spans a <b>line through the origin</b>. Two vectors that are not parallel span a <b>plane through the origin</b>, in $\mathbb R^2$ or in $\mathbb R^3$.`],
 ['an', R`Each vector is a move you may make any number of times, forwards, backwards or fractionally. The span is every place you can reach from home (the origin). A train with one track reaches a line. A boat with two independent engines reaches the whole lake.`],
 ['rule', 'Span', R`$$\operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\} = \Big\{\sum_{j=1}^{k} c_j\mathbf v_j : c_j \in \mathbb R\Big\}$$ • It always contains $\mathbf 0$.<br>• $\operatorname{span}\{\mathbf v\}$ for $\mathbf v \ne \mathbf 0$ is the line $\{t\mathbf v\}$.<br>• By convention $\operatorname{span}\varnothing = \{\mathbf 0\}$ (the empty combination is $\mathbf 0$).`],
 ['viz', 'plane3d', 'span{u, v} for u = (1, 0, 1) and v = (0, 1, 1) is this plane through the origin, with equation −x − y + z = 0. Drag to turn it: two vectors never fill all of space.', { planes: [{ n: [-1, -1, 1], d: 0 }], normals: false, pts: [{ p: [1, 0, 1], l: 'u' }, { p: [0, 1, 1], l: 'v' }, { p: [0, 0, 0], l: '0' }] }],
 ['ex', 'One vector spans a line', R`Describe $\operatorname{span}\{(2,4)\}$ and test the points $(3,6)$ and $(3,5)$.`, [
   R`Every combination is $t(2,4) = (2t, 4t)$, so each point has $y = 2x$: the line $y = 2x$ through the origin.`,
   R`$(3,6)$: take $t = 1.5$, giving $(3,6)$ ✓ in the span.`,
   R`$(3,5)$: we would need $2t = 3$ and $4t = 5$, so $t = 1.5$ and $t = 1.25$ at once. Impossible ✗ not in the span.`]],
 ['trap', R`Two classic slips: thinking $\operatorname{span}\{\mathbf u,\mathbf v\}$ is just the two vectors $\mathbf u$ and $\mathbf v$ (it is infinitely many), or thinking two vectors in $\mathbb R^3$ can span all of $\mathbb R^3$ (at most a plane).`],
 ['ck', { k: 'choice', q: R`In $\mathbb R^3$, what is $\operatorname{span}\{(1,2,3),\ (2,4,6)\}$?`, o: [
   [R`A line through the origin`, true, R`Right: $(2,4,6) = 2(1,2,3)$, so the second vector adds nothing new.`],
   [R`A plane through the origin`, false, R`A plane needs two vectors that are not parallel. These two are: one is twice the other.`],
   [R`All of $\mathbb R^3$`, false, R`Two vectors can never fill $\mathbb R^3$, and these two are even parallel.`],
   [R`Just the two points $(1,2,3)$ and $(2,4,6)$`, false, R`A span holds every combination, for example $\mathbf 0$ and $-5(1,2,3)$.`]],
   hint: R`Is one vector a multiple of the other?`, sol: R`$(2,4,6) = 2(1,2,3)$, so every combination is a multiple of $(1,2,3)$: a line through the origin.` }]
]},
{ id: 'l6', lv: 2, title: 'The membership test', goal: 'Decide whether a vector lies in a span by checking whether a linear system is consistent.', b: [
 ['p', R`To ask "is $\mathbf b$ in the span?", put the vectors as columns of a matrix $A$ and ask whether $A\mathbf c = \mathbf b$ has <b>any</b> solution. Row reduce the augmented matrix $[A \mid \mathbf b]$. If a row turns into $[\,0\ \cdots\ 0 \mid \text{nonzero}\,]$, it says $0 = $ something nonzero, so there is no solution.`],
 ['an', R`Can this dish be cooked from this pantry? Instead of guessing amounts, write down the recipe equations and let row reduction either produce the amounts or prove that none exist.`],
 ['rule', 'Membership', R`$$\mathbf b \in \operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\} \iff A\mathbf c = \mathbf b \text{ has a solution},\qquad A = [\,\mathbf v_1\ \cdots\ \mathbf v_k\,]$$ A system with at least one solution is called <b>consistent</b>. Uniqueness is not needed for membership.`],
 ['ex', 'One target in, one target out', R`$\mathbf v_1 = (1,0,2)$, $\mathbf v_2 = (2,1,3)$. Is $\mathbf b = (3,1,5)$ in their span? Is $\mathbf b' = (3,1,7)$?`, [
   R`Augment: $\left[\begin{array}{cc|c} 1 & 2 & 3 \\ 0 & 1 & 1 \\ 2 & 3 & 5 \end{array}\right]$. Do $R_3 - 2R_1$: row 3 becomes $[\,0\ \ {-1} \mid {-1}\,]$.`,
   R`$R_3 + R_2$: row 3 becomes $[\,0\ \ 0 \mid 0\,]$, which is fine. Back-substitute: $c_2 = 1$, $c_1 = 3 - 2 = 1$. Check $\mathbf v_1 + \mathbf v_2 = (3,1,5)$ ✓ in the span.`,
   R`For $\mathbf b'$ the same moves give row 3: $7 - 2\cdot3 = 1$, then $1 + 1 = 2$, so $[\,0\ \ 0 \mid 2\,]$.`,
   R`That row says $0 = 2$ ✗. So $\mathbf b'$ is not in the span.`]],
 ['viz', 'rreflab', 'This is [v₁ v₂ | b′] for b′ = (3, 1, 7). Press Step to watch the contradiction row appear. Then change the final 7 to 5, press Reset and Run all.', { A: '1 2 3; 0 1 1; 2 3 7', aug: true }],
 ['trap', R`Row reducing only $A$ and forgetting the column $\mathbf b$. The verdict lives in the last column: the same row operations must be applied to $\mathbf b$.`],
 ['ck', { k: 'num', q: R`For which $h$ is $(1, h, 5)$ in $\operatorname{span}\{(1,0,1),\ (0,1,2)\}$?`, a: 2,
   hint: R`Slots 1 and 2 force $c_1$ and $c_2$. Then slot 3 must also hold.`,
   sol: R`$c_1(1,0,1) + c_2(0,1,2) = (c_1,\ c_2,\ c_1 + 2c_2)$. Slot 1: $c_1 = 1$. Slot 2: $c_2 = h$. Slot 3: $1 + 2h = 5$, so $h = 2$. Check: $(1,0,1) + 2(0,1,2) = (1,2,5)$ ✓.`,
   miss: [[4, R`Slot 3 is $c_1 + 2c_2$: the second vector has a 2 there, so $1 + 2h = 5$.`]] }]
]},
{ id: 'l7', lv: 2, title: 'Linear independence', goal: 'State what independent and dependent mean, and prove dependence with one nonzero relation.', b: [
 ['p', R`A set of vectors is <b>linearly independent</b> when the only way to combine them into $\mathbf 0$ is to use all-zero coefficients. If some combination with at least one nonzero coefficient gives $\mathbf 0$, the set is <b>dependent</b>, and at least one vector is a combination of the others, so it is redundant.`],
 ['an', R`Directions on a map: "north" and "east" are independent. Add "north-east" and the set becomes dependent: north-east is just north plus east, so it never takes you anywhere new.`],
 ['rule', 'Independence', R`$$c_1\mathbf v_1 + \dots + c_k\mathbf v_k = \mathbf 0 \implies c_1 = \dots = c_k = 0 \qquad(\text{independent})$$ The choice of all zeros always works and is called the <b>trivial</b> solution. One <b>nontrivial</b> solution (not all zeros) proves the set is dependent.`],
 ['ex', 'A dependence in one line', R`Show $\{(1,2),\ (3,6)\}$ is dependent.`, [
   R`Notice $(3,6) = 3(1,2)$.`,
   R`Rearrange: $3(1,2) - 1\cdot(3,6) = (0,0)$.`,
   R`The coefficients $(3,-1)$ are not all zero, so the set is dependent ✓.`]],
 ['trap', R`Thinking "dependent" means <b>every</b> vector is a combination of the others. Only at least one must be. In $\{(1,0),(2,0),(0,1)\}$ the vector $(0,1)$ is not a combination of the others, yet the set is dependent because $(2,0) = 2(1,0)$.`],
 ['ck', { k: 'choice', q: R`Which set is linearly dependent?`, o: [
   [R`$\{(1,0),\ (0,1)\}$`, false, R`Neither is a multiple of the other: independent.`],
   [R`$\{(1,1),\ (1,-1)\}$`, false, R`Not parallel, so independent.`],
   [R`$\{(2,-4),\ (-3,6)\}$`, true, R`Right: $(-3,6) = -1.5\,(2,-4)$, so $1.5(2,-4) + (-3,6) = \mathbf 0$.`],
   [R`$\{(1,2)\}$`, false, R`A single nonzero vector is independent: $c(1,2) = \mathbf 0$ forces $c = 0$.`]],
   hint: R`Two vectors are dependent exactly when one is a multiple of the other.`, sol: R`$(-3,6) = -\tfrac32(2,-4)$, so $\{(2,-4),(-3,6)\}$ is dependent. The other three sets are independent.` }]
]},
{ id: 'l8', lv: 2, title: 'The pivot test for independence', goal: 'Test independence by row reducing the matrix whose columns are the vectors.', b: [
 ['p', R`Put the vectors as the columns of $A$ and solve $A\mathbf c = \mathbf 0$ (a <b>homogeneous</b> system: the right side is zero). After row reduction, a column with a <b>pivot</b> (the leading nonzero entry of a row) has its coefficient pinned down. A column without a pivot gives a <b>free variable</b>, which can be set to anything, so nontrivial solutions exist.`],
 ['an', R`Each pivot marks a vector that brought something new. A column with no pivot was predictable from the columns before it.`],
 ['rule', 'Homogeneous system test', R`$$A = [\,\mathbf v_1\ \cdots\ \mathbf v_k\,],\qquad A\mathbf c = \mathbf 0$$ • A pivot in every column $\iff$ only the trivial solution $\iff$ independent.<br>• Any free variable $\implies$ dependent.<br>• A set that contains $\mathbf 0$ is always dependent.`],
 ['viz', 'rreflab', 'Columns (1,2,3), (2,4,6), (0,1,1). Run it: column 2 gets no pivot because it is twice column 1, so the set is dependent. The lab even prints the relation.', { A: '1 2 0; 2 4 1; 3 6 1' }],
 ['ex', 'Three vectors in ℝ³', R`Are $(1,1,0)$, $(0,1,1)$, $(1,0,1)$ independent?`, [
   R`Columns: $A = \begin{bmatrix} 1 & 0 & 1 \\ 1 & 1 & 0 \\ 0 & 1 & 1 \end{bmatrix}$.`,
   R`$R_2 - R_1$: row 2 becomes $(0, 1, -1)$.`,
   R`$R_3 - R_2$: row 3 becomes $(0, 0, 2)$.`,
   R`Pivots in columns 1, 2 and 3: no free variable, so the set is independent ✓.`]],
 ['trap', R`Reading a zero <b>row</b> as dependence. Free <b>columns</b> decide independence. Two independent vectors in $\mathbb R^3$ always leave a zero row, because 3 rows hold only 2 pivots.`],
 ['ck', { k: 'choice', q: R`The RREF of $[\,\mathbf v_1\ \mathbf v_2\ \mathbf v_3\,]$ is $\begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & -1 \\ 0 & 0 & 0 \end{bmatrix}$. What do you conclude?`, o: [
   [R`Independent: two pivots are plenty`, false, R`Independence needs a pivot in every column. Column 3 has none.`],
   [R`Dependent, because column 3 has no pivot, so $c_3$ is free`, true, R`Right: a free variable gives nontrivial solutions.`],
   [R`Dependent, because there is a row of zeros`, false, R`The verdict is right but the reason is not: a zero row alone proves nothing (two independent vectors in $\mathbb R^3$ also give one).`]],
   hint: R`Look for a column without a pivot.`, sol: R`Column 3 has no pivot, so $c_3$ is free and $A\mathbf c = \mathbf 0$ has nontrivial solutions: dependent.` }],
 ['ck', { k: 'vec', q: R`For that same RREF, give the dependence coefficients $(c_1,c_2,c_3)$ with $c_3 = 1$.`, a: [-2, 1, 1], l: ['c₁', 'c₂', 'c₃'], par: true,
   hint: R`Row 1 says $c_1 + 2c_3 = 0$. Row 2 says $c_2 - c_3 = 0$.`,
   sol: R`With $c_3 = 1$: $c_1 = -2$ and $c_2 = 1$. So $-2\mathbf v_1 + \mathbf v_2 + \mathbf v_3 = \mathbf 0$, which means $\mathbf v_3 = 2\mathbf v_1 - \mathbf v_2$.`,
   miss: [[[2, -1, 1], R`Moving $2c_3$ to the other side flips its sign: $c_1 = -2c_3$.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Shortcuts that prove dependence', goal: 'Spot dependence without computing, and avoid the pairwise-parallel trap.', b: [
 ['p', R`Some sets are dependent before you do any arithmetic.`],
 ['rule', 'Instant dependence', R`For vectors in $\mathbb R^n$:<br>• <b>Zero vector:</b> if $\mathbf 0$ is in the set, then $1\cdot\mathbf 0 = \mathbf 0$ is a nontrivial relation.<br>• <b>Too many vectors:</b> if $k > n$, then $A$ has $n$ rows and $k$ columns, at most $n$ pivots, so at least $k - n$ free variables.<br>• <b>Two vectors:</b> dependent exactly when one is a multiple of the other.<br>• <b>A repeat:</b> $\mathbf v - \mathbf v = \mathbf 0$.`],
 ['an', R`Musical chairs. $\mathbb R^n$ has only $n$ pivot chairs (rows). Bring $k > n$ vectors and somebody must stand: that standing column is a free variable.`],
 ['ex', 'Three vectors in the plane', R`Show $\{(1,2),\ (3,-1),\ (0,5)\}$ is dependent and find a relation.`, [
   R`Three vectors in $\mathbb R^2$: $k = 3 > n = 2$, so dependent with no computation.`,
   R`For an explicit relation, write $(0,5) = a(1,2) + b(3,-1)$: $a + 3b = 0$ and $2a - b = 5$.`,
   R`$a = -3b$, so $-6b - b = 5$, $b = -\tfrac57$, $a = \tfrac{15}{7}$.`,
   R`Check: $\tfrac{15}{7}(1,2) - \tfrac57(3,-1) = (\tfrac{15-15}{7},\ \tfrac{30+5}{7}) = (0,5)$ ✓.`]],
 ['trap', R`"No two are parallel, so the set is independent." False for three or more vectors. $(1,0,0)$, $(0,1,0)$, $(1,1,0)$ are pairwise non-parallel, yet the third is the sum of the first two. Also, $k \le n$ guarantees nothing: it only removes one reason for dependence.`],
 ['ck', { k: 'choice', q: R`Which statement is always true?`, o: [
   [R`Any 4 vectors in $\mathbb R^3$ are dependent`, true, R`Right: 4 columns, at most 3 pivots.`],
   [R`Any 3 vectors in $\mathbb R^4$ are independent`, false, R`Fewer vectors than entries is allowed to be dependent, e.g. two equal vectors.`],
   [R`If no two vectors are parallel, the set is independent`, false, R`$(1,0,0),(0,1,0),(1,1,0)$ is a counterexample.`],
   [R`A set containing $\mathbf 0$ can be independent`, false, R`$1\cdot\mathbf 0 = \mathbf 0$ is always a nontrivial relation.`]],
   hint: R`Count pivots against columns.`, sol: R`A $3\times4$ matrix has at most 3 pivots, so one of the 4 columns is free: dependent.` }]
]},
{ id: 'l10', lv: 3, title: 'Spanning versus independence', goal: 'Tell apart a pivot in every row (spanning) and a pivot in every column (independence).', b: [
 ['p', R`Two different questions, two different pivot checks. For $A = [\,\mathbf v_1 \cdots \mathbf v_k\,]$ with $n$ rows: the columns <b>span</b> $\mathbb R^n$ when every target $\mathbf b$ is reachable, which needs a pivot in every <b>row</b> (otherwise some $\mathbf b$ produces a $0 = $ nonzero row). The columns are <b>independent</b> when every <b>column</b> has a pivot.`],
 ['an', R`A building crew. "Independent" means nobody on the crew is redundant. "Spanning" means every job is covered. A small crew can have no redundancy and still leave jobs undone; a big crew can cover every job while carrying passengers.`],
 ['rule', 'Rows versus columns', R`For $A$ of size $n\times k$:<br>• columns span $\mathbb R^n \iff$ pivot in every row (needs $k \ge n$);<br>• columns independent $\iff$ pivot in every column (needs $k \le n$);<br>• if $k = n$ (square), the two conditions are the same.`],
 ['ex', 'Four combinations', R`Sort the cases by shape.`, [
   R`$\{(1,2),(3,-1),(0,5)\}$: 2 pivots in a $2\times3$ matrix, so every row has one: <b>spans</b> $\mathbb R^2$, but <b>dependent</b>.`,
   R`$\{(1,0,0),(0,1,0)\}$: pivots in both columns, so <b>independent</b>, but row 3 has none: does <b>not span</b> $\mathbb R^3$.`,
   R`$\{(1,1,0),(0,1,1),(1,0,1)\}$: 3 pivots in a $3\times3$: <b>both</b>.`,
   R`$\{(1,2),(2,4)\}$: 1 pivot in a $2\times2$: <b>neither</b>.`]],
 ['trap', R`"Independent, so it spans everything." Independence only says nothing is wasted. Two independent vectors in $\mathbb R^3$ span only a plane.`],
 ['ck', { k: 'choice', q: R`$A$ is $3\times5$ and has 3 pivots. What is true of its 5 columns?`, o: [
   [R`They span $\mathbb R^3$ and are dependent`, true, R`Right: every row has a pivot, but 2 columns are free.`],
   [R`They are independent but do not span $\mathbb R^3$`, false, R`5 columns with only 3 pivots leave 2 free columns, so they are dependent. And every row has a pivot, so they span.`],
   [R`They span $\mathbb R^3$ and are independent`, false, R`At most 3 of 5 columns can carry pivots.`],
   [R`Neither`, false, R`3 pivots in 3 rows means every row is covered, so they span.`]],
   hint: R`Check rows for spanning and columns for independence separately.`, sol: R`3 pivots cover all 3 rows (spanning) but only 3 of the 5 columns (2 free: dependent).` }]
]},
{ id: 'l11', lv: 2, title: 'The Hadamard product', goal: 'Multiply same-shape arrays entry by entry and tell it apart from matrix multiplication.', b: [
 ['p', R`The <b>Hadamard product</b> $A\odot B$ multiplies matching entries and does <b>not</b> add anything up. Both arrays must have exactly the same shape, and the result has that shape too. For vectors, $(a_1,a_2)\odot(b_1,b_2) = (a_1b_1, a_2b_2)$.`],
 ['an', R`A stencil over a photo. Every pixel is multiplied by its own number on the stencil: 0 blocks it, 1 keeps it, 0.5 dims it. No pixel ever affects a neighbour.`],
 ['rule', 'Hadamard (entrywise) product', R`$$(A\odot B)_{ij} = a_{ij}\,b_{ij}$$ Shapes must match exactly. This is different from the ordinary product $AB$, which takes dot products of rows with columns.`],
 ['ex', 'Entrywise versus ordinary', R`$A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$, $B = \begin{bmatrix} 5 & 0 \\ -1 & 2 \end{bmatrix}$. Compare $A\odot B$ and $AB$.`, [
   R`Entrywise: $A\odot B = \begin{bmatrix} 1\cdot5 & 2\cdot0 \\ 3\cdot(-1) & 4\cdot2 \end{bmatrix} = \begin{bmatrix} 5 & 0 \\ -3 & 8 \end{bmatrix}$.`,
   R`Ordinary: row 1 of $A$ with each column of $B$ gives $5 - 2 = 3$ and $0 + 4 = 4$; row 2 gives $15 - 4 = 11$ and $0 + 8 = 8$.`,
   R`So $AB = \begin{bmatrix} 3 & 4 \\ 11 & 8 \end{bmatrix} \ne A\odot B$ ✓ two different operations.`]],
 ['trap', R`Assuming that when $AB$ is defined, $A\odot B$ is too. A $2\times3$ times a $3\times2$ is a fine ordinary product, but their Hadamard product is undefined: the shapes differ.`],
 ['ck', { k: 'vec', q: R`Compute $(2,-1,3)\odot(4,5,-2)$.`, a: [8, -5, -6],
   hint: R`Three separate products, no adding.`, sol: R`$(2\cdot4,\ (-1)\cdot5,\ 3\cdot(-2)) = (8,-5,-6)$.`,
   miss: [[[8, 5, -6], R`$(-1)\cdot5 = -5$.`]] }],
 ['ck', { k: 'num', q: R`Add up the three entries of $(2,-1,3)\odot(4,5,-2)$. (You have met this number before under another name.)`, a: -3,
   hint: R`$8 - 5 - 6$.`, sol: R`$8 - 5 - 6 = -3$, which is the dot product $(2,-1,3)\cdot(4,5,-2)$. In general $\mathbf a\cdot\mathbf b$ is the sum of the entries of $\mathbf a\odot\mathbf b$.`,
   miss: [[7, R`$8 - 5 = 3$, then $3 - 6 = -3$.`]] }]
]},
{ id: 'l12', lv: 3, title: 'Diagonal weighting and entrywise laws', goal: 'Rewrite an entrywise product as a diagonal matrix times a vector and use the Hadamard laws correctly.', b: [
 ['p', R`$\operatorname{diag}(\mathbf r)$ is the square matrix with the entries of $\mathbf r$ on its main diagonal and zeros elsewhere. Multiplying it by $\mathbf h$ scales each entry of $\mathbf h$ by its own weight, which is exactly the Hadamard product.`],
 ['an', R`A mixing desk. Every channel has its own volume knob and there is no cross-talk: channel 2's knob never touches channel 3's sound. A diagonal matrix is a mixing desk.`],
 ['rule', 'Diagonal weighting and the laws', R`$$\mathbf r\odot\mathbf h = \operatorname{diag}(\mathbf r)\,\mathbf h = \operatorname{diag}(\mathbf h)\,\mathbf r$$ For $A, B, C$ of one common shape and scalar $k$:<br>• $A\odot B = B\odot A$<br>• $(A\odot B)\odot C = A\odot(B\odot C)$<br>• $A\odot(B+C) = A\odot B + A\odot C$<br>• $k(A\odot B) = (kA)\odot B = A\odot(kB)$<br>The identity for $\odot$ is the all-ones matrix $J$, not $I$.`],
 ['ex', 'Weights as a diagonal matrix', R`$\mathbf r = (2,0,-1)$, $\mathbf h = (3,5,4)$. Check $\mathbf r\odot\mathbf h = \operatorname{diag}(\mathbf r)\mathbf h$.`, [
   R`$\mathbf r\odot\mathbf h = (6, 0, -4)$.`,
   R`$\operatorname{diag}(\mathbf r)\mathbf h = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -1 \end{bmatrix}\begin{bmatrix} 3 \\ 5 \\ 4 \end{bmatrix} = \begin{bmatrix} 6 \\ 0 \\ -4 \end{bmatrix}$ ✓.`,
   R`Each law above holds because it holds for ordinary numbers in every single slot.`]],
 ['trap', R`Treating $I$ as the identity for $\odot$. $A\odot I$ keeps only the diagonal of $A$ and zeros everything else. Also, $\odot$ does not mix with ordinary products: in general $A\odot(BC) \ne (A\odot B)C$.`],
 ['ck', { k: 'choice', q: R`For a $2\times2$ matrix $A$, what is $A\odot I$?`, o: [
   [R`$A$ with its off-diagonal entries replaced by 0`, true, R`Right: $I$ has 1 on the diagonal and 0 elsewhere.`],
   [R`$A$`, false, R`That would need the all-ones matrix $J$, not $I$.`],
   [R`$I$`, false, R`The diagonal entries become $a_{11}, a_{22}$, not 1.`],
   [R`The zero matrix`, false, R`Diagonal entries survive: $a_{ii}\cdot1 = a_{ii}$.`]],
   hint: R`Multiply slot by slot by the entries of $I$.`, sol: R`$A\odot I = \begin{bmatrix} a_{11} & 0 \\ 0 & a_{22} \end{bmatrix}$.` }],
 ['ck', { k: 'vec', q: R`Compute $\operatorname{diag}(1,-2,3)\,(4,0,-1)$.`, a: [4, 0, -3],
   hint: R`It equals $(1,-2,3)\odot(4,0,-1)$.`, sol: R`$(1\cdot4,\ -2\cdot0,\ 3\cdot(-1)) = (4,0,-3)$.`,
   miss: [[[4, -2, -3], R`$-2\cdot0 = 0$.`]] }]
]},
{ id: 'l13', lv: 4, title: 'Where these ideas live in machine learning', goal: 'Recognise dot products, combinations, spans, dependence and Hadamard products inside real models.', b: [
 ['p', R`• <b>Data are vectors.</b> One example with $d$ features is a vector in $\mathbb R^d$; a sentence token becomes an embedding in $\mathbb R^{768}$ or more.<br>• <b>Dot product = similarity.</b> Attention scores are $\mathbf q\cdot\mathbf k/\sqrt d$; recommenders score user$\cdot$item; cosine similarity is $\mathbf a\cdot\mathbf b/(\|\mathbf a\|\|\mathbf b\|)$.<br>• <b>Linear combination = prediction.</b> A linear model predicts $X\mathbf w = w_1\mathbf x^{(1)} + \dots + w_d\mathbf x^{(d)}$, a combination of the feature <b>columns</b>. So every prediction vector it can ever make lies in the span of those columns.<br>• <b>Dependence = multicollinearity.</b> If feature columns are dependent, different weight vectors give identical predictions, and the weights cannot be pinned down.<br>• <b>Hadamard = gating.</b> LSTM and GRU cells write $\mathbf f\odot\mathbf c$; dropout multiplies by a 0/1 mask; Adam scales each parameter's step separately.`],
 ['an', R`A model's feature columns are its vocabulary. Predictions are sentences built from that vocabulary. If two words always mean the same thing (dependent columns), you can swap one for the other and nobody can tell which you used.`],
 ['rule', 'Predictions are combinations of columns', R`$$X\mathbf w = \sum_{j=1}^{d} w_j\,\mathbf x^{(j)} \in \operatorname{span}\{\mathbf x^{(1)},\dots,\mathbf x^{(d)}\}$$ If $\sum_j z_j\mathbf x^{(j)} = \mathbf 0$ with $\mathbf z \ne \mathbf 0$, then $X(\mathbf w + t\mathbf z) = X\mathbf w$ for every $t$.`],
 ['ex', 'The dummy-variable trap', R`A model has an intercept column of all 1s and three one-hot columns: is_red, is_blue, is_green. Every row has exactly one colour.`, [
   R`In every row, is_red + is_blue + is_green $= 1$. So as columns: $\mathbf x_{\text{red}} + \mathbf x_{\text{blue}} + \mathbf x_{\text{green}} - \mathbf 1 = \mathbf 0$.`,
   R`That is a nontrivial relation with coefficients $(-1, 1, 1, 1)$ on (intercept, red, blue, green): the columns are dependent.`,
   R`So adding $t$ to the intercept weight and subtracting $t$ from each colour weight changes no prediction: infinitely many best-fit weight vectors.`,
   R`The standard fix: drop one colour column (it becomes the baseline). Then the columns are independent ✓.`]],
 ['trap', R`Thinking dependence only comes from duplicate columns. Any exact linear relation does it: "total spend = online + in-store", or temperature in both °C and °F (that one includes the intercept: $F = 1.8C + 32$).`],
 ['ck', { k: 'choice', q: R`A dataset has columns: hours studied, minutes studied ($= 60\times$ hours), and an intercept. What happens in linear regression?`, o: [
   [R`The hours and minutes weights cannot be separated: many weight vectors fit equally well`, true, R`Right: minutes $- 60\cdot$hours $= \mathbf 0$ is a nontrivial relation among the columns.`],
   [R`Nothing: the two columns are different numbers`, false, R`Different numbers, but one is a multiple of the other: dependent.`],
   [R`The model can no longer fit the data at all`, false, R`The fit is fine. The problem is that the weights are not unique.`]],
   hint: R`Write a nontrivial combination of the columns that equals $\mathbf 0$.`, sol: R`$\mathbf x_{\text{min}} - 60\,\mathbf x_{\text{hr}} = \mathbf 0$, so the weight pair $(w_{\text{hr}}, w_{\text{min}})$ can shift along $(-60, 1)$ without changing any prediction.` }],
 ['ck', { k: 'num', q: R`An attention head has $\mathbf q = (1,0,2,-1)$ and $\mathbf k = (3,1,0.5,2)$ with $d = 4$. Compute the scaled score $\mathbf q\cdot\mathbf k/\sqrt d$.`, a: 1,
   hint: R`Dot product first, then divide by $\sqrt4$.`, sol: R`$\mathbf q\cdot\mathbf k = 3 + 0 + 1 - 2 = 2$, and $2/\sqrt4 = 1$.`,
   miss: [[2, R`That is the raw dot product. Divide by $\sqrt d = 2$.`], [0.5, R`Divide by $\sqrt 4 = 2$, not by $d = 4$.`]] }]
]},
{ id: 'l14', lv: 4, title: 'Proving independence for symbols', goal: 'Prove that new sets built from independent vectors are independent, or exhibit a dependence.', b: [
 ['p', R`For general vectors you cannot row reduce numbers. The proof pattern is: assume a combination equals $\mathbf 0$, regroup it as a combination of the vectors you already know are independent, use that independence to get equations for the coefficients, and solve.`],
 ['rule', 'Proof template', R`To show $\{\mathbf w_1,\dots,\mathbf w_k\}$ is independent:<br>1. Assume $a_1\mathbf w_1 + \dots + a_k\mathbf w_k = \mathbf 0$.<br>2. Substitute each $\mathbf w_i$ in terms of known independent vectors and collect coefficients.<br>3. Set each collected coefficient to 0 (allowed by independence).<br>4. Show the only solution is $a_1 = \dots = a_k = 0$.`],
 ['an', R`A detective's alibi check. You assume the crime (a zero combination) happened, then show every suspect (coefficient) was provably elsewhere (equal to zero).`],
 ['ex', 'Sums of pairs', R`$\mathbf u, \mathbf v, \mathbf w$ are independent. Prove $\mathbf u+\mathbf v$, $\mathbf v+\mathbf w$, $\mathbf w+\mathbf u$ are independent.`, [
   R`Assume $a(\mathbf u+\mathbf v) + b(\mathbf v+\mathbf w) + c(\mathbf w+\mathbf u) = \mathbf 0$.`,
   R`Collect: $(a+c)\mathbf u + (a+b)\mathbf v + (b+c)\mathbf w = \mathbf 0$.`,
   R`Independence of $\mathbf u,\mathbf v,\mathbf w$ gives $a+c = 0$, $a+b = 0$, $b+c = 0$.`,
   R`Adding all three: $2(a+b+c) = 0$, so $a+b+c = 0$. Subtract each equation: $b = 0$, $c = 0$, $a = 0$ ✓ independent.`]],
 ['p', R`<b>Research-level footnote.</b> Step 4 divided by 2. Over the two-element number system $\{0,1\}$ with $1+1 = 0$ (used in error-correcting codes and cryptography), $2 = 0$, and indeed $(\mathbf u+\mathbf v)+(\mathbf v+\mathbf w)+(\mathbf w+\mathbf u) = 2(\mathbf u+\mathbf v+\mathbf w) = \mathbf 0$: the same three vectors become dependent. Linear algebra depends on which numbers you allow.`],
 ['trap', R`Checking one example such as $\mathbf u = \mathbf e_1, \mathbf v = \mathbf e_2, \mathbf w = \mathbf e_3$ and calling it a proof. One example can disprove a general claim, but never prove it.`],
 ['ck', { k: 'choice', q: R`$\mathbf u, \mathbf v, \mathbf w$ are independent. Which set is <b>dependent</b>?`, o: [
   [R`$\{\mathbf u-\mathbf v,\ \mathbf v-\mathbf w,\ \mathbf w-\mathbf u\}$`, true, R`Right: the three add to $\mathbf 0$, a relation with coefficients $(1,1,1)$.`],
   [R`$\{\mathbf u,\ \mathbf u+\mathbf v,\ \mathbf u+\mathbf v+\mathbf w\}$`, false, R`Triangular: $a\mathbf u + b(\mathbf u+\mathbf v) + c(\mathbf u+\mathbf v+\mathbf w) = \mathbf 0$ forces $c = 0$, then $b = 0$, then $a = 0$.`],
   [R`$\{\mathbf u+\mathbf v,\ \mathbf u-\mathbf v,\ \mathbf w\}$`, false, R`$\mathbf u$ coefficient $a+b$, $\mathbf v$ coefficient $a-b$, both 0, so $a = b = 0$; then $c = 0$.`],
   [R`$\{2\mathbf u,\ 3\mathbf v,\ -\mathbf w\}$`, false, R`Nonzero rescaling never creates a dependence.`]],
   hint: R`Try adding the three vectors.`, sol: R`$(\mathbf u-\mathbf v)+(\mathbf v-\mathbf w)+(\mathbf w-\mathbf u) = \mathbf 0$, a nontrivial relation.` }]
]}
  ],
  practice: [
[1, R`Let $\mathbf u = (2,-1,0,3)$ and $\mathbf v = (1,1,-2,0)$. Compute $\mathbf u + 3\mathbf v$ and $\mathbf u\cdot\mathbf v$.`, R`Scale $\mathbf v$ slot by slot first. For the dot product, four products and one sum.`, R`$3\mathbf v = (3,3,-6,0)$, so $\mathbf u + 3\mathbf v = (5,2,-6,3)$. $\mathbf u\cdot\mathbf v = 2 - 1 + 0 + 0 = 1$.`],
[1, R`Is $(4,-2)$ in $\operatorname{span}\{(-2,1)\}$? Is $(4,2)$?`, R`Look for a single $t$ with $t(-2,1)$ equal to the target.`, R`$-2(-2,1) = (4,-2)$, so yes. For $(4,2)$: $-2t = 4$ gives $t = -2$, but then $t = 2$ is needed for the second slot. Contradiction, so no.`],
[2, R`Decide whether $\mathbf b = (6,4,1)$ and $\mathbf b' = (7,4,1)$ lie in $\operatorname{span}\{(1,1,0),\ (2,0,1)\}$.`, R`Slots 2 and 3 each involve only one coefficient.`, R`$c_1(1,1,0) + c_2(2,0,1) = (c_1 + 2c_2,\ c_1,\ c_2)$. For both targets, slot 2 gives $c_1 = 4$ and slot 3 gives $c_2 = 1$, so slot 1 must be $4 + 2 = 6$. $\mathbf b$ is in the span ($4(1,1,0) + (2,0,1) = (6,4,1)$ ✓). $\mathbf b'$ needs slot 1 to be 7, so it is not.`],
[2, R`Test $(1,2,0)$, $(0,1,3)$, $(2,5,3)$ for independence. If dependent, give a relation.`, R`Is the third a combination of the first two? Try matching slot 1 and slot 3.`, R`$(2,5,3) = a(1,2,0) + b(0,1,3)$: slot 1 gives $a = 2$, slot 3 gives $b = 1$, and slot 2 checks: $4 + 1 = 5$ ✓. So $2\mathbf v_1 + \mathbf v_2 - \mathbf v_3 = \mathbf 0$: dependent.`],
[2, R`For which $k$ are $(1,k)$ and $(k,4)$ dependent?`, R`Two vectors in $\mathbb R^2$ are dependent exactly when $a_1b_2 - a_2b_1 = 0$.`, R`$1\cdot4 - k\cdot k = 0$, so $k^2 = 4$ and $k = 2$ or $k = -2$. Check $k = 2$: $(2,4) = 2(1,2)$ ✓. Check $k = -2$: $(-2,4) = -2(1,-2)$ ✓.`],
[3, R`For which $h$ are $(1,0,1)$, $(2,1,h)$, $(0,1,1)$ dependent?`, R`Row reduce the $3\times3$ matrix of columns, or use its determinant.`, R`$\det\begin{bmatrix} 1 & 2 & 0 \\ 0 & 1 & 1 \\ 1 & h & 1 \end{bmatrix} = 1(1 - h) - 2(0 - 1) + 0 = 3 - h$. Dependent exactly when $h = 3$. Check: $(2,1,3) = 2(1,0,1) + 1(0,1,1)$ ✓.`],
[3, R`Show that $\mathbf r\odot\mathbf h = \operatorname{diag}(\mathbf r)\mathbf h$ for all $\mathbf r, \mathbf h \in \mathbb R^n$, then compute it for $\mathbf r = (1,-2,3)$, $\mathbf h = (4,0,-1)$.`, R`Entry $i$ of $D\mathbf h$ is row $i$ of $D$ dotted with $\mathbf h$, and that row has a single nonzero entry.`, R`Row $i$ of $\operatorname{diag}(\mathbf r)$ is $r_i\mathbf e_i^{\mathsf T}$, so entry $i$ of the product is $r_ih_i = (\mathbf r\odot\mathbf h)_i$. Here: $(4, 0, -3)$.`],
[3, R`Explain why $\{\mathbf v\}$ is independent exactly when $\mathbf v \ne \mathbf 0$, and why any set with a repeated vector is dependent.`, R`Write the definition with one coefficient. For a repeat, use coefficients $1$ and $-1$.`, R`$c\mathbf v = \mathbf 0$ with $\mathbf v \ne \mathbf 0$: some entry $v_i \ne 0$ and $cv_i = 0$ forces $c = 0$, so independent. If $\mathbf v = \mathbf 0$, $c = 1$ works: dependent. A repeat $\mathbf v_i = \mathbf v_j$ gives $1\cdot\mathbf v_i - 1\cdot\mathbf v_j = \mathbf 0$, a nontrivial relation.`],
[4, R`Prove: every nonempty subset of an independent set is independent, and every set containing a dependent set is dependent.`, R`Extend a relation among the subset by giving the extra vectors coefficient 0.`, R`Suppose $S \subseteq T$. A nontrivial relation among the vectors of $S$ becomes a nontrivial relation among $T$ by giving every vector of $T$ outside $S$ the coefficient 0. So $S$ dependent $\implies$ $T$ dependent. The contrapositive: $T$ independent $\implies$ $S$ independent.`],
[4, R`Prove: $\mathbf v_1,\dots,\mathbf v_k$ (with $k\ge2$) are dependent exactly when some $\mathbf v_j$ is a combination of the others.`, R`For one direction, divide by a nonzero coefficient. For the other, move $\mathbf v_j$ to the other side.`, R`If $\sum c_i\mathbf v_i = \mathbf 0$ with $c_j \ne 0$, then $\mathbf v_j = -\sum_{i\ne j}(c_i/c_j)\mathbf v_i$. Conversely, if $\mathbf v_j = \sum_{i\ne j} a_i\mathbf v_i$, then $\sum_{i\ne j} a_i\mathbf v_i - \mathbf v_j = \mathbf 0$ has coefficient $-1 \ne 0$ on $\mathbf v_j$: nontrivial. (Sharper version: if $\mathbf v_1 \ne \mathbf 0$, some $\mathbf v_j$ is a combination of the earlier $\mathbf v_1,\dots,\mathbf v_{j-1}$: take $j$ the largest index with $c_j \ne 0$.)`],
[4, R`A regression has an intercept column $\mathbf 1$ and one-hot columns $\mathbf x_A, \mathbf x_B, \mathbf x_C$ (each row has exactly one of A, B, C). Show the four columns are dependent, describe every weight vector giving the same predictions as $\mathbf w = (w_0, w_A, w_B, w_C)$, and give one fix.`, R`What do the three one-hot entries add up to in each row?`, R`Each row has $x_A + x_B + x_C = 1$, so $\mathbf x_A + \mathbf x_B + \mathbf x_C - \mathbf 1 = \mathbf 0$: nontrivial, so dependent, with $\mathbf z = (-1, 1, 1, 1)$. Every $\mathbf w + t\mathbf z = (w_0 - t,\ w_A + t,\ w_B + t,\ w_C + t)$ predicts identically, because $X\mathbf z = \mathbf 0$. Fix: drop one dummy column (the baseline category), or drop the intercept, or add ridge regularisation, which picks one of these solutions.`]
  ]
});
}
