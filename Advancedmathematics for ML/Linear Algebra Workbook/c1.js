{
COURSE.push({
id: "c1", num: "3.1", title: "Lines and planes",
blurb: "Describe every point on a line or plane, test points, and find where lines and planes meet.",
lessons: [
{ id: "l1", lv: 1, title: "Vectors: arrows you can add and stretch", goal: "Read, add and scale vectors. Every formula in this course is built from these two moves.", b: [
 ["p", R`A <b>vector</b> is a list of numbers you can picture as an arrow. $\langle 3, 2\rangle$ means "3 steps along $x$, then 2 steps along $y$". In 3D a vector has three parts, such as $\langle 1, 2, 3\rangle$.`],
 ["an", R`Think of treasure-map directions: "3 paces east, 2 paces north". Doing two sets of directions one after the other adds them part by part. Doing the same directions twice doubles every part.`],
 ["rule", "Adding and scaling", R`$$\langle a_1, a_2, a_3\rangle + \langle b_1, b_2, b_3\rangle = \langle a_1+b_1,\ a_2+b_2,\ a_3+b_3\rangle$$ $$k\,\langle a_1, a_2, a_3\rangle = \langle k a_1,\ k a_2,\ k a_3\rangle$$ A point $P = (1,2,3)$ and the arrow from the origin to $P$ use the same numbers. Bold letters such as $\mathbf p$ stand for that arrow.`],
 ["rule", "Length", R`$$\|\mathbf v\| = \sqrt{v_1^2 + v_2^2 + v_3^2}$$ This is Pythagoras in 3D. For example $\|\langle 2,4,4\rangle\| = \sqrt{4+16+16} = 6$.`],
 ["ex", "Combine two vectors", R`Compute $2\langle 1, -1, 3\rangle + \langle 0, 4, 1\rangle$.`, [
   R`Scale first: $2\langle 1,-1,3\rangle = \langle 2, -2, 6\rangle$.`,
   R`Add matching parts: $\langle 2+0,\ -2+4,\ 6+1\rangle$.`,
   R`Result: $\langle 2, 2, 7\rangle$.`]],
 ["ck", { k: "vec", q: R`Compute $3\langle 2, 0, -1\rangle - \langle 1, 4, -2\rangle$.`, a: [5, -4, -1], l: ["1st part", "2nd part", "3rd part"],
   hint: R`Scale every part by 3 first, then subtract part by part.`,
   sol: R`$3\langle 2,0,-1\rangle = \langle 6, 0, -3\rangle$. Subtract: $\langle 6-1,\ 0-4,\ -3-(-2)\rangle = \langle 5, -4, -1\rangle$.`,
   miss: [[[5, -4, -5], R`Look at the last part: $-3 - (-2) = -1$. Subtracting a negative adds.`]] }],
 ["ck", { k: "num", q: R`How long is the vector $\langle 1, 2, 2\rangle$?`, a: 3,
   hint: R`Square each part, add, then take the square root.`,
   sol: R`$\sqrt{1^2+2^2+2^2} = \sqrt{9} = 3$.`,
   miss: [[9, R`That is the length squared. Take the square root.`], [5, R`Square each part before adding: $1 + 4 + 4$.`]] }]
]},
{ id: "l2", lv: 1, title: "A line is a start point plus a direction", goal: "Write the equation of a line and use it to produce points.", b: [
 ["an", R`A line is a GPS instruction: "start at this address, then walk in this direction for any amount of time". The address is a point $\mathbf p$, the direction is an arrow $\mathbf v$, and the time is a number $t$. Negative $t$ means walking backwards.`],
 ["rule", "Vector equation of a line", R`$$\mathbf r(t) = \mathbf p + t\,\mathbf v, \qquad t \in \mathbb R,\quad \mathbf v \neq \mathbf 0$$ Each value of $t$ gives one point on the line, and each point of the line comes from exactly one $t$. Through two points $P$ and $Q$, use the direction $\mathbf v = \mathbf q - \mathbf p$.`],
 ["viz", "line2d", "Drag the black knob (P) and the orange knob (the tip of v). Move the slider to change t and watch the red dot r(t) travel. t = 0 sits on P, t = 1 sits on the tip of v."],
 ["ex", "The line through two points", R`Find the line through $P(1,2,0)$ and $Q(3,6,4)$, and the point at $t = -1$.`, [
   R`Direction: $\mathbf v = \mathbf q - \mathbf p = \langle 3-1,\ 6-2,\ 4-0\rangle = \langle 2,4,4\rangle$.`,
   R`Equation: $\mathbf r(t) = (1,2,0) + t\langle 2,4,4\rangle$.`,
   R`Check: $t=0$ gives $P$, and $t=1$ gives $(3,6,4) = Q$ ✓`,
   R`At $t=-1$: $(1-2,\ 2-4,\ 0-4) = (-1,-2,-4)$, one full step behind $P$.`]],
 ["ck", { k: "vec", q: R`The line is $\mathbf r(t) = (2,-1,3) + t\langle 1,4,-2\rangle$. Which point do you reach at $t = 2$?`, a: [4, 7, -1],
   hint: R`Multiply the direction by 2, then add it to the start point.`,
   sol: R`$2\langle 1,4,-2\rangle = \langle 2,8,-4\rangle$, so $\mathbf r(2) = (2+2,\ -1+8,\ 3-4) = (4,7,-1)$.`,
   miss: [[[3, 3, 1], R`That is $t = 1$. Multiply the direction by 2.`], [[2, 8, -4], R`That is $2\mathbf v$ alone. Add the start point.`]] }]
]},
{ id: "l3", lv: 1, title: "Is this point on the line?", goal: "Test a point with the one-shared-t rule.", b: [
 ["p", R`A point is on the line exactly when <b>one single value</b> of $t$ produces all of its coordinates at once. So find $t$ from one coordinate, then test the others with that same $t$.`],
 ["rule", "Parametric form", R`Writing $\mathbf r(t) = \mathbf p + t\mathbf v$ one coordinate at a time: $$\begin{cases} x = p_1 + t\,v_1\\ y = p_2 + t\,v_2\\ z = p_3 + t\,v_3\end{cases}$$ The constants are the start point. The numbers multiplying $t$ are the direction.`],
 ["ex", "Testing two points", R`The line is $\mathbf r(t) = (1,2,0) + t\langle 2,4,4\rangle$. Is $(5,10,8)$ on it? Is $(5,10,7)$?`, [
   R`First point. From $x$: $1 + 2t = 5$, so $t = 2$.`,
   R`Test $y$ with $t = 2$: $2 + 4\cdot 2 = 10$ ✓. Test $z$: $0 + 4\cdot 2 = 8$ ✓. So $(5,10,8)$ is on the line.`,
   R`Second point. $x$ again gives $t = 2$ and $y$ works, but $z = 0 + 8 = 8 \neq 7$ ✗`,
   R`No single $t$ makes all three true, so $(5,10,7)$ is <b>not</b> on the line.`]],
 ["trap", R`Solving each coordinate for its own $t$ and stopping there. If $x$ needs $t = 2$ but $z$ needs $t = 1.75$, the point is off the line.`],
 ["ck", { k: "choice", q: R`Is $(7,5,0)$ on the line $\mathbf r(t) = (1,-1,3) + t\langle 2,2,-1\rangle$?`, o: [
   [R`Yes, at $t = 3$`, true, R`$x$: $1 + 2t = 7$ gives $t = 3$. Then $y = -1 + 6 = 5$ and $z = 3 - 3 = 0$: one $t$ works for all three.`],
   [R`No, the coordinates need different values of $t$`, false, R`Solve $x$ for $t$, then test $y$ and $z$ with that same $t$. They agree here.`],
   [R`Yes, at $t = 7$`, false, R`$t$ is not the coordinate itself. Solve $1 + 2t = 7$.`]],
   hint: R`Get $t$ from the $x$-coordinate, then test $y$ and $z$ with it.`,
   sol: R`$1 + 2t = 7 \Rightarrow t = 3$. Then $y = -1 + 2(3) = 5$ ✓ and $z = 3 - 3 = 0$ ✓. Yes, at $t = 3$.` }],
 ["ck", { k: "choice", q: R`Is $(4,0,1)$ on the same line $\mathbf r(t) = (1,-1,3) + t\langle 2,2,-1\rangle$?`, o: [
   [R`No`, true, R`$x$ needs $t = 1.5$, but then $y = -1 + 3 = 2$, not $0$.`],
   [R`Yes, at $t = 1.5$`, false, R`$t = 1.5$ gives the right $x$, but test $y$: $-1 + 2(1.5) = 2 \neq 0$.`]],
   hint: R`Same method: $t$ from $x$, then test $y$.`,
   sol: R`$1 + 2t = 4 \Rightarrow t = 1.5$. Then $y = -1 + 3 = 2 \neq 0$. Not on the line.` }]
]},
{ id: "l4", lv: 2, title: "Segments, rays and distance walked", goal: "Restrict t to get pieces of a line, and turn t into a distance.", b: [
 ["rule", "Restricting t", R`For the line through $P$ and $Q$ with $\mathbf v = \mathbf q - \mathbf p$:<br>• $0 \le t \le 1$ gives the segment from $P$ to $Q$<br>• $t \ge 0$ gives the ray starting at $P$ and passing through $Q$<br>• $t = \tfrac12$ gives the midpoint $\tfrac12(\mathbf p + \mathbf q)$`],
 ["rule", "Distance", R`$$\|t\,\mathbf v\| = |t|\,\|\mathbf v\| = |t|\sqrt{v_1^2+v_2^2+v_3^2}$$ So $t$ is a distance only when $\|\mathbf v\| = 1$. Otherwise $t$ counts how many copies of $\mathbf v$ you walked.`],
 ["an", R`$t$ is a number of strides. If one stride ($\mathbf v$) is 6 metres long, then 2 strides is 12 metres, not 2.`],
 ["ex", "Midpoint and length", R`For $P(1,2,0)$ and $Q(3,6,4)$, find the midpoint, the length of $PQ$, and how far the point at $t = 2.5$ is from $P$.`, [
   R`$\mathbf v = \langle 2,4,4\rangle$. Midpoint at $t = \tfrac12$: $(1+1,\ 2+2,\ 0+2) = (2,4,2)$.`,
   R`Length of $PQ$ $= \|\mathbf v\| = \sqrt{4+16+16} = 6$.`,
   R`At $t = 2.5$ you have walked $2.5 \times 6 = 15$ units from $P$.`]],
 ["ck", { k: "vec", q: R`Find the midpoint of the segment from $A(1,1,1)$ to $B(5,-3,7)$.`, a: [3, -1, 4],
   hint: R`The midpoint is the average of the two points (the point at $t = \tfrac12$).`,
   sol: R`$\tfrac12(A + B) = \tfrac12(6, -2, 8) = (3,-1,4)$.`,
   miss: [[[4, -4, 6], R`That is $B - A$, the direction. Average the points instead.`]] }],
 ["ck", { k: "num", q: R`The line is $\mathbf r(t) = (0,0,0) + t\langle 1,2,2\rangle$. How far from the origin is the point at $t = -4$?`, a: 12,
   hint: R`Distance $= |t| \times \|\mathbf v\|$.`,
   sol: R`$\|\mathbf v\| = \sqrt{1+4+4} = 3$, so the distance is $|-4|\cdot 3 = 12$. Distances are never negative.`,
   miss: [[-12, R`Distance uses $|t|$, so it is never negative.`], [4, R`That is $|t|$. Multiply by the length of $\mathbf v$.`]] }]
]},
{ id: "l5", lv: 2, title: "Three ways to write the same line", goal: "Switch between vector, parametric and Cartesian forms, including when a direction part is zero.", b: [
 ["p", R`You already know the vector form $\mathbf r(t) = \mathbf p + t\mathbf v$ and the parametric form (one equation per coordinate). The third form removes $t$ completely.`],
 ["rule", "Cartesian (symmetric) form", R`Solve each parametric equation for $t$ and set them equal: $$\frac{x - p_1}{v_1} = \frac{y - p_2}{v_2} = \frac{z - p_3}{v_3}$$ This only works when every $v_i \neq 0$.`],
 ["p", R`If a direction part is zero, that coordinate never changes. Replace its fraction with a fixed equation. Two zero parts leave two fixed coordinates and one free one.`],
 ["ex", "From two points to Cartesian form", R`Write the line through $(1,-2,4)$ and $(3,1,4)$ in Cartesian form.`, [
   R`$\mathbf v = \langle 3-1,\ 1-(-2),\ 4-4\rangle = \langle 2, 3, 0\rangle$. The $z$-part is zero.`,
   R`So $z$ is fixed at its start value: $z = 4$.`,
   R`The other two coordinates: $\dfrac{x-1}{2} = \dfrac{y+2}{3}$, together with $z = 4$.`]],
 ["trap", R`Dividing by a zero direction part. The fraction form breaks there; write the fixed-coordinate equation instead.`],
 ["ck", { k: "choice", q: R`Which is the Cartesian form of the line through $(3,0,-2)$ with direction $\langle 2,0,5\rangle$?`, o: [
   [R`$\dfrac{x-3}{2} = \dfrac{z+2}{5}$ and $y = 0$`, true, R`The zero $y$-part means $y$ stays at its start value, 0.`],
   [R`$\dfrac{x-3}{2} = \dfrac{y}{0} = \dfrac{z+2}{5}$`, false, R`You cannot divide by zero. A zero part becomes a fixed equation.`],
   [R`$\dfrac{x+3}{2} = \dfrac{z-2}{5}$ and $y = 0$`, false, R`The signs are flipped. Each top is (coordinate − start value): $x - 3$ and $z - (-2) = z + 2$.`]],
   hint: R`One direction part is zero. What does that say about that coordinate?`,
   sol: R`$v_2 = 0$, so $y = 0$ always. The rest: $\dfrac{x-3}{2} = \dfrac{z+2}{5}$.` }]
]},
{ id: "l6", lv: 2, title: "The dot product: a perpendicular detector", goal: "Compute dot products and use them to test for right angles.", b: [
 ["rule", "Dot product", R`$$\mathbf a \cdot \mathbf b = a_1 b_1 + a_2 b_2 + a_3 b_3$$ The answer is one number. Three facts to remember:<br>• $\mathbf a \cdot \mathbf b = 0 \iff \mathbf a \perp \mathbf b$ (for nonzero vectors)<br>• $\mathbf a \cdot \mathbf a = \|\mathbf a\|^2$<br>• $\mathbf a\cdot\mathbf b = \|\mathbf a\|\,\|\mathbf b\|\cos\theta$, where $\theta$ is the angle between them`],
 ["an", R`The dot product measures how much two arrows agree. Pointing the same way: large and positive. Opposite ways: negative. At exactly 90°: zero, because neither arrow has any part along the other.`],
 ["ex", "Is it a right angle?", R`Are $\langle 2,-1,3\rangle$ and $\langle 1,2,0\rangle$ perpendicular? What about $\langle 1,1,1\rangle$ and $\langle 1,2,3\rangle$?`, [
   R`$2\cdot 1 + (-1)\cdot 2 + 3\cdot 0 = 2 - 2 + 0 = 0$, so the first pair is perpendicular.`,
   R`$1 + 2 + 3 = 6 \neq 0$, so the second pair is not. The positive sign says the angle is less than 90°.`]],
 ["ck", { k: "num", q: R`Compute $\langle 3, -2, 5\rangle \cdot \langle 4, 1, -2\rangle$.`, a: 0, ok: R`The two arrows are perpendicular.`,
   hint: R`Multiply matching parts, then add the three products.`,
   sol: R`$3\cdot4 + (-2)\cdot 1 + 5\cdot(-2) = 12 - 2 - 10 = 0$.`,
   miss: [[20, R`Watch the signs: $(-2)(1) = -2$ and $5(-2) = -10$.`]] }],
 ["ck", { k: "num", q: R`For which $k$ are $\langle 1, k, 2\rangle$ and $\langle 4, -2, 1\rangle$ perpendicular?`, a: 3,
   hint: R`Set the dot product equal to zero and solve for $k$.`,
   sol: R`$4 - 2k + 2 = 0 \Rightarrow 2k = 6 \Rightarrow k = 3$.`,
   miss: [[-3, R`Check the sign: $4 - 2k + 2 = 0$ gives $k = +3$.`]] }]
]},
{ id: "l7", lv: 2, title: "A plane is a point plus a normal", goal: "Turn a point and a normal vector into the equation ax + by + cz = d.", b: [
 ["an", R`Stand a flagpole $\mathbf n$ straight up out of a floor. Every arrow lying <b>in</b> the floor is at 90° to the pole. So a point $\mathbf r$ is on the floor exactly when the arrow from a known floor point $\mathbf p$ to $\mathbf r$ is perpendicular to the pole.`],
 ["rule", "Point-normal form", R`$$(\mathbf r - \mathbf p)\cdot \mathbf n = 0 \quad\Longleftrightarrow\quad ax + by + cz = d$$ where $\mathbf n = \langle a,b,c\rangle \neq \mathbf 0$ and $d = \mathbf p \cdot \mathbf n$. The coefficients of $x, y, z$ <b>are</b> the normal. Multiplying the whole equation by any $k \neq 0$ gives the same plane.`],
 ["viz", "plane3d", "The plane 2x − y + 3z = 8 with its normal n = ⟨2, −1, 3⟩ (red) and the point P(1, 0, 2). Drag the picture to turn it: the normal always stands straight out of the plane.", { planes: [{ n: [2, -1, 3], d: 8 }], pts: [{ p: [1, 0, 2], l: "P" }], focus: [1, 0, 2], scale: 0.9 }],
 ["ex", "Equation from a point and a normal", R`Find the plane through $\mathbf p = (1,0,2)$ with normal $\mathbf n = \langle 2,-1,3\rangle$.`, [
   R`The coefficients come from $\mathbf n$: the equation starts $2x - y + 3z = d$.`,
   R`$d = \mathbf p\cdot\mathbf n = 2(1) - 1(0) + 3(2) = 8$.`,
   R`Plane: $2x - y + 3z = 8$. Check $P$: $2 - 0 + 6 = 8$ ✓`,
   R`Is $(3, 1, 1)$ on it? $6 - 1 + 3 = 8$ ✓ Yes. Is the origin? $0 \neq 8$, no.`]],
 ["ck", { k: "num", q: R`The plane through $(1,2,-1)$ with normal $\langle 3,-2,4\rangle$ is $3x - 2y + 4z = d$. Find $d$.`, a: -5,
   hint: R`$d = \mathbf p \cdot \mathbf n$.`,
   sol: R`$d = 3(1) - 2(2) + 4(-1) = 3 - 4 - 4 = -5$.`,
   miss: [[3, R`Watch the signs: $-2 \cdot 2 = -4$ and $4\cdot(-1) = -4$.`]] }],
 ["ck", { k: "choice", q: R`Which equation describes the same plane as $2x - y + 3z = 8$?`, o: [
   [R`$-4x + 2y - 6z = -16$`, true, R`Every term, $d$ included, was multiplied by $-2$.`],
   [R`$4x - 2y + 6z = 8$`, false, R`The left side was doubled but $d$ was not. Scale both sides.`],
   [R`$2x - y + 3z = -8$`, false, R`Same normal but a different $d$: a parallel plane, not the same one.`]],
   hint: R`Multiplying both sides by the same nonzero number keeps the plane.`,
   sol: R`$-2 \times (2x - y + 3z = 8)$ gives $-4x + 2y - 6z = -16$.` }]
]},
{ id: "l8", lv: 2, title: "The cross product: building a normal", goal: "Find a vector perpendicular to two given vectors, and use it for the plane through three points.", b: [
 ["rule", "Cross product", R`$$\mathbf u \times \mathbf v = \langle u_2 v_3 - u_3 v_2,\ \ u_3 v_1 - u_1 v_3,\ \ u_1 v_2 - u_2 v_1\rangle$$ • The result is perpendicular to both $\mathbf u$ and $\mathbf v$.<br>• $\mathbf v \times \mathbf u = -(\mathbf u \times \mathbf v)$: swapping the order flips the sign.<br>• $\mathbf u \times \mathbf v = \mathbf 0$ exactly when $\mathbf u$ and $\mathbf v$ are parallel.<br>• Its length equals the area of the parallelogram spanned by $\mathbf u$ and $\mathbf v$.`],
 ["an", R`Memory trick: the index pairs cycle 2-3, 3-1, 1-2. Slot 1 uses parts 2 and 3, slot 2 uses parts 3 and 1, slot 3 uses parts 1 and 2. Each slot is "first index of u times second index of v, minus the other way round".`],
 ["ex", "The plane through three points", R`Find the plane through $A(1,0,0)$, $B(0,2,0)$ and $C(0,0,3)$.`, [
   R`Two arrows lying in the plane, both from $A$: $\mathbf u = B - A = \langle -1,2,0\rangle$ and $\mathbf v = C - A = \langle -1,0,3\rangle$.`,
   R`Slot 1 (parts 2, 3): $u_2 v_3 - u_3 v_2 = 2\cdot 3 - 0\cdot 0 = 6$.`,
   R`Slot 2 (parts 3, 1): $u_3 v_1 - u_1 v_3 = 0\cdot(-1) - (-1)\cdot 3 = 3$.`,
   R`Slot 3 (parts 1, 2): $u_1 v_2 - u_2 v_1 = (-1)\cdot 0 - 2\cdot(-1) = 2$. So $\mathbf n = \langle 6,3,2\rangle$.`,
   R`$d = A\cdot\mathbf n = 6$, giving $6x + 3y + 2z = 6$. Check $B$: $6$ ✓ and $C$: $6$ ✓`]],
 ["trap", R`Getting the middle slot backwards. It is $u_3 v_1 - u_1 v_3$. Always check your answer: $\mathbf n\cdot\mathbf u$ and $\mathbf n\cdot\mathbf v$ must both be 0.`],
 ["ck", { k: "vec", q: R`Compute $\langle 1,1,0\rangle \times \langle 0,1,2\rangle$.`, a: [2, -2, 1],
   hint: R`Slot 1: $1\cdot 2 - 0\cdot 1$. Slot 2: $0\cdot 0 - 1\cdot 2$. Slot 3: $1\cdot 1 - 1\cdot 0$.`,
   sol: R`$\langle 1\cdot2 - 0\cdot1,\ 0\cdot0 - 1\cdot2,\ 1\cdot1 - 1\cdot0\rangle = \langle 2, -2, 1\rangle$. Check: $\langle 2,-2,1\rangle\cdot\langle 1,1,0\rangle = 0$ ✓`,
   miss: [[[2, 2, 1], R`The middle slot is $u_3 v_1 - u_1 v_3 = 0 - 2 = -2$.`], [[-2, 2, -1], R`That is $\mathbf v \times \mathbf u$: the order is reversed.`]] }],
 ["ck", { k: "num", q: R`The plane through $A(1,0,1)$, $B(2,1,1)$ and $C(1,1,3)$ has normal $\langle 2,-2,1\rangle$ (from the check above, since $B - A = \langle 1,1,0\rangle$ and $C - A = \langle 0,1,2\rangle$). Its equation is $2x - 2y + z = d$. Find $d$.`, a: 3,
   hint: R`Put any of the three points into the left side.`,
   sol: R`$d = A\cdot\mathbf n = 2 - 0 + 1 = 3$. Check $B$: $4 - 2 + 1 = 3$ ✓ and $C$: $2 - 2 + 3 = 3$ ✓` }]
]},
{ id: "l9", lv: 3, title: "Parametric planes, and parallel versus inside", goal: "Describe a plane with two directions, and tell \"parallel to the plane\" from \"lying in it\".", b: [
 ["rule", "Parametric plane", R`$$\mathbf r(s,t) = \mathbf p + s\,\mathbf u + t\,\mathbf v, \qquad s,t\in\mathbb R$$ $\mathbf u$ and $\mathbf v$ must be independent: neither is zero and neither is a multiple of the other. They do <b>not</b> need to be perpendicular. Three points $A, B, C$ not on one line give $\mathbf u = B - A$ and $\mathbf v = C - A$.`],
 ["rule", "Parallel or inside?", R`For a plane with normal $\mathbf n$:<br>• a direction $\mathbf v$ is parallel to the plane $\iff \mathbf v\cdot\mathbf n = 0$<br>• a line $\mathbf p + t\mathbf v$ lies <b>inside</b> the plane $\iff \mathbf v \cdot\mathbf n = 0$ <b>and</b> $\mathbf p$ satisfies the plane's equation`],
 ["an", R`A pencil held parallel to a tabletop can float above it. It only lies on the table if it is parallel AND one of its points touches the table.`],
 ["ex", "Two lines, one plane", R`Plane $2x - y + 3z = 8$. Line $L_1$: $(1,0,2) + t\langle 1,2,0\rangle$. Line $L_2$: $(0,0,0) + t\langle 1,2,0\rangle$.`, [
   R`Direction test: $\langle 1,2,0\rangle\cdot\langle 2,-1,3\rangle = 2 - 2 + 0 = 0$, so both lines are parallel to the plane.`,
   R`Point of $L_1$: $2(1) - 0 + 3(2) = 8$ ✓, so $L_1$ lies inside the plane.`,
   R`Point of $L_2$: $0 \neq 8$, so $L_2$ runs parallel to the plane and never touches it.`]],
 ["ck", { k: "choice", q: R`Plane $x + y + z = 6$ and line $(1,2,3) + t\langle 1,-1,0\rangle$. How are they related?`, o: [
   [R`The line lies inside the plane`, true, R`$\mathbf v\cdot\mathbf n = 1 - 1 + 0 = 0$ and the point gives $1 + 2 + 3 = 6$ ✓`],
   [R`Parallel, never touching`, false, R`The direction is parallel, but test the point: $1 + 2 + 3 = 6$, so it touches.`],
   [R`It crosses the plane once`, false, R`A single crossing needs $\mathbf v\cdot\mathbf n \neq 0$. Here $\mathbf v\cdot\mathbf n = 0$.`]],
   hint: R`Two tests: $\mathbf v\cdot\mathbf n$, then whether the line's point satisfies the equation.`,
   sol: R`$\mathbf v\cdot\mathbf n = 0$ (parallel) and $(1,2,3)$ satisfies $x+y+z = 6$, so the whole line lies in the plane.` }]
]},
{ id: "l10", lv: 3, title: "Where a line meets a plane", goal: "Find the crossing point, or prove there is none.", b: [
 ["rule", "Substitute the line into the plane", R`Put $\mathbf r = \mathbf p + t\mathbf v$ into $\mathbf n\cdot\mathbf r = d$: $$t\,(\mathbf n\cdot\mathbf v) = d - \mathbf n\cdot\mathbf p$$ • $\mathbf n\cdot\mathbf v \neq 0$: exactly one crossing, at $t = \dfrac{d - \mathbf n\cdot\mathbf p}{\mathbf n\cdot\mathbf v}$<br>• $\mathbf n\cdot\mathbf v = 0$ and the right side is $0$: it reads $0 = 0$, so the whole line lies in the plane<br>• $\mathbf n\cdot\mathbf v = 0$ and the right side is not $0$: it reads $0 = $ nonzero, so they never meet`],
 ["viz", "plane3d", "The line (1, 1, 0) + t⟨1, 2, 3⟩ (orange) crossing the plane x + y + z = 12. The red dot is the crossing point (8/3, 13/3, 5). Drag to turn it.", { planes: [{ n: [1, 1, 1], d: 12, size: 3.4 }], line: { p: [1, 1, 0], v: [1, 2, 3], T: 7 }, focus: [2.5, 3.5, 3.5], scale: 0.62, axis: 6 }],
 ["ex", "One crossing", R`Where does $\mathbf r(t) = (1, 1, 0) + t\langle 1, 2, 3\rangle$ meet $x + y + z = 12$?`, [
   R`$\mathbf n\cdot\mathbf v = 1 + 2 + 3 = 6 \neq 0$, so there is exactly one crossing.`,
   R`$d - \mathbf n\cdot\mathbf p = 12 - (1 + 1 + 0) = 10$, so $t = 10/6 = 5/3$.`,
   R`Point: $(1 + 5/3,\ 1 + 10/3,\ 0 + 5) = (8/3,\ 13/3,\ 5)$.`,
   R`Check: $8/3 + 13/3 + 15/3 = 36/3 = 12$ ✓`]],
 ["trap", R`Saying "no intersection" as soon as $\mathbf n\cdot\mathbf v = 0$. Compare the right side first: it might be the whole line.`],
 ["ck", { k: "choice", q: R`Where does $\mathbf r(t) = (0,1,2) + t\langle 1,-1,1\rangle$ meet the plane $2x + y - z = 5$?`, o: [
   [R`Nowhere: the line is parallel to the plane and off it`, true, R`$\mathbf n\cdot\mathbf v = 2 - 1 - 1 = 0$ and $d - \mathbf n\cdot\mathbf p = 5 - (-1) = 6$, so the equation reads $0 = 6$.`],
   [R`The whole line lies in the plane`, false, R`That needs the right side to be 0 as well. Here $5 - (0 + 1 - 2) = 6$.`],
   [R`At exactly one point`, false, R`One crossing needs $\mathbf n\cdot\mathbf v \neq 0$. Compute it: $2 - 1 - 1$.`]],
   hint: R`Compute $\mathbf n\cdot\mathbf v$ first, then $d - \mathbf n\cdot\mathbf p$.`,
   sol: R`$\mathbf n\cdot\mathbf v = 0$, and $d - \mathbf n\cdot\mathbf p = 5 - (0 + 1 - 2) = 6 \neq 0$. The equation $t\cdot 0 = 6$ has no solution: they never meet.` }],
 ["ck", { k: "vec", q: R`Where does $\mathbf r(t) = (2,0,1) + t\langle 1,1,1\rangle$ meet the plane $x + 2y - z = 7$?`, a: [5, 3, 4],
   hint: R`$\mathbf n\cdot\mathbf v = 1 + 2 - 1$ and $\mathbf n\cdot\mathbf p = 2 + 0 - 1$. Find $t$, then the point.`,
   sol: R`$\mathbf n\cdot\mathbf v = 2$, $\mathbf n\cdot\mathbf p = 1$, so $t = (7 - 1)/2 = 3$. Point: $(2+3,\ 0+3,\ 1+3) = (5,3,4)$. Check: $5 + 6 - 4 = 7$ ✓`,
   miss: [[[3, 3, 3], R`That is $t\mathbf v$ alone. Add the start point $(2,0,1)$.`]] }]
]},
{ id: "l11", lv: 3, title: "Distance from a point to a plane", goal: "Measure the shortest distance to a plane, and find the closest point.", b: [
 ["an", R`Your height above the floor is measured straight down, along the normal. Any slanted path to the floor is longer.`],
 ["rule", "Point-to-plane distance", R`For the plane $\mathbf n\cdot\mathbf r = d$: $$\operatorname{dist}(P, \Pi) = \frac{|\mathbf n\cdot\mathbf p - d|}{\|\mathbf n\|}$$ Put the point into the left side and see how far it misses $d$. Dividing by $\|\mathbf n\|$ makes the answer the same however you scale the equation. The distance is 0 exactly when $P$ is on the plane.`],
 ["ex", "A distance, checked two ways", R`Find the distance from $P = (1, 2, 3)$ to the plane $2x - y + 2z = 1$.`, [
   R`$\mathbf n\cdot\mathbf p - d = 2 - 2 + 6 - 1 = 5$.`,
   R`$\|\mathbf n\| = \sqrt{4 + 1 + 4} = 3$, so the distance is $5/3$.`,
   R`Scaling check: the same plane written $4x - 2y + 4z = 2$ gives $|10|/6 = 5/3$, the same ✓`]],
 ["rule", "The closest point", R`Walk from $P$ along the normal: $\mathbf r = \mathbf p + t\,\mathbf n$. Put this into the plane's equation to find $t$. The point you land on is the foot of the perpendicular, the closest point of the plane to $P$.`],
 ["ck", { k: "num", q: R`Find the distance from $P(2,-1,4)$ to the plane $x + 2y + 2z = 3$.`, a: 5 / 3,
   hint: R`$\dfrac{|\mathbf n\cdot\mathbf p - d|}{\|\mathbf n\|}$ with $\mathbf n = \langle 1,2,2\rangle$.`,
   sol: R`$\mathbf n\cdot\mathbf p - d = 2 - 2 + 8 - 3 = 5$ and $\|\mathbf n\| = 3$, so the distance is $5/3 \approx 1.67$.`,
   miss: [[5, R`That is $|\mathbf n\cdot\mathbf p - d|$. Divide by $\|\mathbf n\| = 3$.`], [5 / 9, R`Divide by $\|\mathbf n\| = 3$, not by $\|\mathbf n\|^2$.`]] }],
 ["ck", { k: "vec", q: R`Find the point of the plane $x + y + z = 3$ closest to $P(2,2,2)$.`, a: [1, 1, 1],
   hint: R`Walk along the normal: $\mathbf r = (2,2,2) + t\langle 1,1,1\rangle$. Put it into the plane.`,
   sol: R`$(2+t) + (2+t) + (2+t) = 3 \Rightarrow 6 + 3t = 3 \Rightarrow t = -1$. Closest point $(1,1,1)$. Its distance $\sqrt 3$ matches $|6 - 3|/\sqrt 3 = \sqrt 3$ ✓` }]
]},
{ id: "l12", lv: 4, title: "Two planes meet in a line", goal: "Find the line where two planes cross, or show they never meet.", b: [
 ["rule", "Intersection of two planes", R`For $\mathbf n_1\cdot\mathbf r = d_1$ and $\mathbf n_2\cdot\mathbf r = d_2$:<br>• Direction of the line: $\mathbf v = \mathbf n_1 \times \mathbf n_2$. It is perpendicular to both normals, so it lies in both planes.<br>• One point on both: set a convenient variable to 0 and solve the two equations that are left.<br>• If $\mathbf n_1 \times \mathbf n_2 = \mathbf 0$, the normals are parallel: $\mathbf n_2 = \lambda\mathbf n_1$. Then $d_2 = \lambda d_1$ means the same plane, and $d_2 \neq \lambda d_1$ means parallel planes with no intersection.`],
 ["viz", "plane3d", "The planes x − y + z = 2 (blue) and 2x + y − z = 1 (green) meet in the black line (1, 0, 1) + t⟨0, 1, 1⟩. Drag to turn the picture and see the line lying in both planes.", { planes: [{ n: [1, -1, 1], d: 2, size: 3 }, { n: [2, 1, -1], d: 1, size: 3 }], focus: [1, 0, 1], scale: 0.85, normals: false }],
 ["ex", "The line of intersection", R`Find the line where $x - y + z = 2$ and $2x + y - z = 1$ meet.`, [
   R`$\mathbf n_1 = \langle 1,-1,1\rangle$, $\mathbf n_2 = \langle 2,1,-1\rangle$.`,
   R`$\mathbf n_1\times\mathbf n_2 = \langle (-1)(-1) - 1\cdot1,\ 1\cdot2 - 1\cdot(-1),\ 1\cdot1 - (-1)\cdot2\rangle = \langle 0, 3, 3\rangle$. Any multiple works, so take $\mathbf v = \langle 0,1,1\rangle$.`,
   R`A point: adding the equations gives $3x = 3$, so $x = 1$. Then $-y + z = 1$; choose $y = 0$, so $z = 1$. Point $(1,0,1)$.`,
   R`Line: $\mathbf r(t) = (1,0,1) + t\langle 0,1,1\rangle$. Check $t = 1$, the point $(1,1,2)$: $1 - 1 + 2 = 2$ ✓ and $2 + 1 - 2 = 1$ ✓`]],
 ["ck", { k: "vec", par: true, q: R`Give a direction vector for the line where $x + y + z = 6$ and $x - y + 2z = 5$ meet.`, a: [3, -1, -2],
   hint: R`Cross the two normals $\langle 1,1,1\rangle$ and $\langle 1,-1,2\rangle$.`,
   sol: R`$\langle 1\cdot2 - 1\cdot(-1),\ 1\cdot1 - 1\cdot2,\ 1\cdot(-1) - 1\cdot1\rangle = \langle 3,-1,-2\rangle$. Any nonzero multiple is also correct.` }],
 ["ck", { k: "choice", q: R`For which $k$ are $2x - 4y + 6z = 8$ and $-x + 2y - 3z = k$ the <b>same</b> plane?`, o: [
   [R`$k = -4$`, true, R`$\mathbf n_2 = -\tfrac12\mathbf n_1$, so the planes coincide when $k = -\tfrac12\cdot 8 = -4$.`],
   [R`$k = 4$`, false, R`The multiplier is $\lambda = -\tfrac12$, so $k$ must be $-\tfrac12 \cdot 8$.`],
   [R`$k = -16$`, false, R`You scaled the wrong way. Plane 2 is plane 1 times $-\tfrac12$, not times $-2$.`],
   [R`No value: they always meet in a line`, false, R`The normals are parallel ($\langle -1,2,-3\rangle = -\tfrac12\langle 2,-4,6\rangle$), so they cannot meet in a line.`]],
   hint: R`Find $\lambda$ with $\mathbf n_2 = \lambda\mathbf n_1$, then compare $k$ with $\lambda d_1$.`,
   sol: R`$\lambda = -\tfrac12$. Same plane exactly when $k = \lambda d_1 = -4$. For any other $k$ the planes are parallel and never meet.` }]
]},
{ id: "l13", lv: 4, title: "Skew lines and angles between planes", goal: "Classify any two lines in 3D, and test planes for perpendicularity.", b: [
 ["p", R`In 2D two lines either cross, are parallel, or are the same line. 3D adds a fourth option: <b>skew</b> lines, which are not parallel and still never meet.`],
 ["an", R`Two planes flying at different heights in different directions. On a map their paths cross, but in the sky they never meet.`],
 ["rule", "Classifying two lines", R`For $\mathbf p_1 + t\mathbf v_1$ and $\mathbf p_2 + s\mathbf v_2$:<br>1. Are $\mathbf v_1$ and $\mathbf v_2$ multiples of each other? Then the lines are parallel or the same (test one point).<br>2. Otherwise solve $\mathbf p_1 + t\mathbf v_1 = \mathbf p_2 + s\mathbf v_2$: three equations, two unknowns. Consistent means they cross; a contradiction means they are skew.`],
 ["ex", "Skew lines", R`Do $(1,0,0) + t\langle 1,1,0\rangle$ and $(0,1,1) + s\langle 0,1,-1\rangle$ meet?`, [
   R`The directions are not multiples, so the lines are not parallel.`,
   R`$x$: $1 + t = 0$, so $t = -1$. $y$: $t = 1 + s$, so $s = -2$.`,
   R`$z$: $0 = 1 - s = 1 + 2 = 3$ ✗ A contradiction.`,
   R`Not parallel and never meeting: the lines are <b>skew</b>.`]],
 ["rule", "Angle between planes", R`The angle between two planes is the angle between their normals: $$\cos\theta = \frac{|\mathbf n_1\cdot\mathbf n_2|}{\|\mathbf n_1\|\,\|\mathbf n_2\|}$$ In particular the planes are perpendicular exactly when $\mathbf n_1\cdot\mathbf n_2 = 0$.`],
 ["ck", { k: "choice", q: R`How are $(0,0,0) + t\langle 1,2,1\rangle$ and $(1,1,0) + s\langle 0,1,1\rangle$ related?`, o: [
   [R`They cross at $(1,2,1)$`, true, R`$x$ gives $t = 1$, $y$ gives $2 = 1 + s$ so $s = 1$, and $z$: $1 = 0 + 1$ ✓`],
   [R`They are skew`, false, R`Solve all three equations: they are consistent here, with $t = 1$, $s = 1$.`],
   [R`They are parallel`, false, R`$\langle 1,2,1\rangle$ and $\langle 0,1,1\rangle$ are not multiples of each other.`]],
   hint: R`Set the coordinates equal: $t = 1$, $2t = 1 + s$, $t = s$.`,
   sol: R`$t = 1$ from $x$, then $s = 1$ from $y$, and $z$: $t = s$ ✓ They meet at $(1,2,1)$.` }],
 ["ck", { k: "choice", q: R`Are the planes $x + 2y - z = 1$ and $3x - y + z = 4$ perpendicular?`, o: [
   [R`Yes`, true, R`$\mathbf n_1\cdot\mathbf n_2 = 3 - 2 - 1 = 0$.`],
   [R`No`, false, R`Compute $\langle 1,2,-1\rangle\cdot\langle 3,-1,1\rangle$.`]],
   hint: R`Dot the normals.`,
   sol: R`$\langle 1,2,-1\rangle\cdot\langle 3,-1,1\rangle = 3 - 2 - 1 = 0$, so yes.` }]
]}
],
practice: [
 [1, R`Find the line through $A(2,0,-1)$ and $B(4,3,-1)$, and the point at $t = -2$.`, R`Direction $B - A$, then put $t = -2$ into $\mathbf a + t\mathbf v$.`, R`$\mathbf v = \langle 2,3,0\rangle$, $\mathbf r(t) = (2,0,-1) + t\langle 2,3,0\rangle$. At $t = -2$: $(2-4,\ 0-6,\ -1) = (-2,-6,-1)$.`],
 [2, R`Find the plane through $(0,1,2)$ perpendicular to the line $(5,5,5) + t\langle 1,-2,2\rangle$.`, R`A line perpendicular to a plane points along its normal.`, R`$\mathbf n = \langle 1,-2,2\rangle$ and $d = 0 - 2 + 4 = 2$, so the plane is $x - 2y + 2z = 2$.`],
 [2, R`Find the plane through $A(1,1,1)$, $B(2,1,0)$ and $C(1,3,2)$.`, R`$\mathbf u = B - A$, $\mathbf v = C - A$, normal $= \mathbf u\times\mathbf v$.`, R`$\mathbf u = \langle 1,0,-1\rangle$, $\mathbf v = \langle 0,2,1\rangle$. $\mathbf u\times\mathbf v = \langle 0\cdot1 - (-1)\cdot2,\ (-1)\cdot0 - 1\cdot1,\ 1\cdot2 - 0\cdot0\rangle = \langle 2,-1,2\rangle$. $d = A\cdot\mathbf n = 3$: plane $2x - y + 2z = 3$. Check $B$: $4 - 1 + 0 = 3$ ✓, $C$: $2 - 3 + 4 = 3$ ✓`],
 [3, R`Where does $(1,2,-1) + t\langle 2,1,1\rangle$ meet $x - y + z = 4$?`, R`$t(\mathbf n\cdot\mathbf v) = d - \mathbf n\cdot\mathbf p$.`, R`$\mathbf n\cdot\mathbf v = 2 - 1 + 1 = 2$ and $\mathbf n\cdot\mathbf p = 1 - 2 - 1 = -2$, so $t = (4 + 2)/2 = 3$. Point $(7,5,2)$. Check: $7 - 5 + 2 = 4$ ✓`],
 [3, R`Find the distance between the parallel planes $x + 2y + 2z = 3$ and $x + 2y + 2z = 12$.`, R`Pick any point on the first plane and measure its distance to the second.`, R`$(3,0,0)$ is on the first plane. Distance to the second: $|3 - 12| / \sqrt{1+4+4} = 9/3 = 3$.`],
 [3, R`Find $k$ so that the line $(1,0,k) + t\langle 1,1,1\rangle$ lies entirely inside the plane $x - 2y + z = 4$.`, R`Two conditions: parallel, and one point on the plane.`, R`$\mathbf v\cdot\mathbf n = 1 - 2 + 1 = 0$, so it is parallel for every $k$. The point must satisfy the plane: $1 - 0 + k = 4$, so $k = 3$.`],
 [4, R`Find the line where $x + y = 3$ and $y + z = 5$ meet.`, R`Normals $\langle 1,1,0\rangle$ and $\langle 0,1,1\rangle$. For a point, set $y = 0$.`, R`$\mathbf v = \langle 1\cdot1 - 0\cdot1,\ 0\cdot0 - 1\cdot1,\ 1\cdot1 - 1\cdot0\rangle = \langle 1,-1,1\rangle$. With $y = 0$: $x = 3$, $z = 5$. Line $(3,0,5) + t\langle 1,-1,1\rangle$. Check $t = 1$, $(4,-1,6)$: $4 - 1 = 3$ ✓, $-1 + 6 = 5$ ✓`],
 [4, R`Reflect $P(3,3,3)$ in the plane $x + y + z = 3$.`, R`Find the foot of the perpendicular, then go the same distance again.`, R`$P + t\mathbf n = (3+t, 3+t, 3+t)$ in the plane: $9 + 3t = 3$, so $t = -2$ and the foot is $(1,1,1)$. Go twice as far: $P + 2t\mathbf n = (3-4,\ 3-4,\ 3-4) = (-1,-1,-1)$.`],
 [4, R`Are $(1,1,0) + t\langle 1,0,1\rangle$ and $(2,0,2) + s\langle 0,1,1\rangle$ crossing, parallel or skew?`, R`Directions first, then solve the three coordinate equations.`, R`The directions are not multiples. $x$: $1 + t = 2$, so $t = 1$. $y$: $1 = s$. $z$: $t = 2 + s$ gives $1 = 3$ ✗ They are <b>skew</b>.`],
 [4, R`Find the point on the line $t\langle 1,1,0\rangle$ closest to $Q(3,1,4)$, and that shortest distance.`, R`At the closest point, the arrow from the line to $Q$ is perpendicular to the line's direction.`, R`$(Q - \mathbf r(t))\cdot\mathbf v = (3 - t,\ 1 - t,\ 4)\cdot(1,1,0) = 4 - 2t = 0$, so $t = 2$ and the point is $(2,2,0)$. Distance $\|(1,-1,4)\| = \sqrt{18} = 3\sqrt2$.`]
]
});
}
