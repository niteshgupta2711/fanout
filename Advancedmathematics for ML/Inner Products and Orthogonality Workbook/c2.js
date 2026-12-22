{
COURSE.push({
  id: 'c2', num: '2', title: 'Inner products on any vector space',
  blurb: 'Polynomials, functions and matrices are vectors too. Give them an inner product and they get lengths and angles. Fanout 6.1, second half.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Vectors that are not arrows', goal: 'Name the four ingredients of a vector space and do pointwise function arithmetic.', b: [
      ['p', R`A "vector" does not have to be a list of numbers. Matrices, polynomials and functions can all be added and scaled, so they can all be vectors. To describe a vector space you state four things: the <b>set</b> of objects, the allowed <b>scalars</b> (here the real numbers $\mathbb R$), how to <b>add</b> two objects and how to <b>scale</b> one.`],
      ['an', R`A recipe book. Recipes can be added (cook both) and scaled (double the recipe). You never need to draw a recipe as an arrow to do that arithmetic.`],
      ['rule', 'Pointwise operations on functions', R`For functions $f, g$ and real scalars $a, b$, the usual operations work point by point:
$$(af + bg)(t) = a\,f(t) + b\,g(t).$$
The zero vector is the zero function $0(t) = 0$ for every $t$.`],
      ['ex', 'Evaluate a combination', R`Let $f(t) = t^2$ and $g(t) = t + 1$. Find $(2f - 3g)(1)$.`, [
        R`Pointwise: $(2f - 3g)(1) = 2f(1) - 3g(1)$.`,
        R`$f(1) = 1$ and $g(1) = 2$.`,
        R`$2(1) - 3(2) = -4$ ✓.`]],
      ['trap', R`Treating $(fg)$ as a vector-space operation. Multiplying two functions is something you <i>can</i> do, but it is not one of the two vector-space operations. A vector space only promises addition and scaling.`],
      ['ck', { k: 'num', q: R`With $f(t) = t^2$ and $g(t) = t + 1$, find $(f + 4g)(-2)$.`, a: 0,
        hint: R`$f(-2) + 4g(-2)$.`, sol: R`$f(-2) = 4$ and $g(-2) = -1$, so $4 + 4(-1) = 0$.`,
        miss: [[8, R`$g(-2) = -2 + 1 = -1$, not $+1$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The eight laws', goal: 'Recognise the addition and scalar laws that define a vector space.', b: [
      ['p', R`Whatever the objects are, the operations must obey the same eight laws that arrows obey. These laws are what let you rearrange and cancel without ever writing coordinates.`],
      ['an', R`The rules of a board game. Different boxes (chess pieces, checkers, cards) can play the same game, as long as every move follows the rulebook.`],
      ['rule', 'Vector space laws', R`For all $\mathbf u, \mathbf v, \mathbf w$ in $V$ and real $a, b$ (with $\mathbf u + \mathbf v$ and $a\mathbf u$ always back in $V$):<br>
<b>Addition</b>: $\mathbf u + \mathbf v = \mathbf v + \mathbf u$; $\ (\mathbf u + \mathbf v) + \mathbf w = \mathbf u + (\mathbf v + \mathbf w)$; $\ \mathbf u + \mathbf 0_V = \mathbf u$; $\ \mathbf u + (-\mathbf u) = \mathbf 0_V$.<br>
<b>Scaling</b>: $1\mathbf u = \mathbf u$; $\ a(b\mathbf u) = (ab)\mathbf u$; $\ a(\mathbf u + \mathbf v) = a\mathbf u + a\mathbf v$; $\ (a + b)\mathbf u = a\mathbf u + b\mathbf u$.`],
      ['ex', 'Cancel without coordinates', R`Show that if $\mathbf u + \mathbf w = \mathbf v + \mathbf w$ then $\mathbf u = \mathbf v$.`, [
        R`Add $-\mathbf w$ to both sides: $(\mathbf u + \mathbf w) + (-\mathbf w) = (\mathbf v + \mathbf w) + (-\mathbf w)$.`,
        R`Associativity: $\mathbf u + (\mathbf w + (-\mathbf w)) = \mathbf v + (\mathbf w + (-\mathbf w))$.`,
        R`Opposites then identity: $\mathbf u + \mathbf 0_V = \mathbf v + \mathbf 0_V$, so $\mathbf u = \mathbf v$ ✓.`]],
      ['trap', R`Forgetting <b>closure</b>: the sum and the scalar multiples must stay inside the set. The laws are meaningless if $\mathbf u + \mathbf v$ escapes $V$.`],
      ['ck', { k: 'choice', q: R`Which law justifies $3(\mathbf u + \mathbf v) = 3\mathbf u + 3\mathbf v$?`, o: [
        [R`$a(\mathbf u + \mathbf v) = a\mathbf u + a\mathbf v$`, true, R`One scalar distributing over a sum of vectors.`],
        [R`$(a + b)\mathbf u = a\mathbf u + b\mathbf u$`, false, R`That distributes a sum of <i>scalars</i> over one vector.`],
        [R`$a(b\mathbf u) = (ab)\mathbf u$`, false, R`That combines two scalings into one.`]],
        hint: R`Here one scalar meets a sum of two vectors.`, sol: R`Distributivity over vector addition.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Polynomial spaces and closure', goal: 'Decide whether a set of polynomials is closed, using "degree at most k".', b: [
      ['p', R`$\mathbb P_k$ means all real polynomials of degree <b>at most</b> $k$. It contains the zero polynomial and is closed under addition and scaling, so it is a vector space of dimension $k + 1$ (basis $1, t, \dots, t^k$). The set of polynomials of degree <b>exactly</b> $k$ is not: it misses zero, and sums can drop degree.`],
      ['an', R`A club for "people at most 2 m tall" is closed: anyone who shrinks stays in. A club for "exactly 2 m tall" loses members the moment anyone changes.`],
      ['rule', 'Subspace test', R`If $W$ sits inside a known vector space $V$ and uses $V$'s operations, then $W$ is a subspace when:<br>1. $\mathbf 0_V \in W$;<br>2. $\mathbf u, \mathbf v \in W \Rightarrow \mathbf u + \mathbf v \in W$;<br>3. $\mathbf u \in W,\ a\in\mathbb R \Rightarrow a\mathbf u \in W$.<br>The other laws are inherited for free.`],
      ['ex', 'Exactly degree 2 fails', R`Let $S$ = polynomials of degree exactly 2.`, [
        R`$t^2 + t \in S$ and $-t^2 \in S$.`,
        R`Their sum is $t$, of degree 1, so $t \notin S$ ✗ (not closed).`,
        R`Also $0 \notin S$, since the zero polynomial has no degree 2 term ✗.`]],
      ['trap', R`Checking closure with only "nice" examples. Look for cancellation: leading terms can cancel.`],
      ['ck', { k: 'choice', q: R`Which set is a subspace of $\mathbb P_3$?`, o: [
        [R`$\{p \in \mathbb P_3 : p(1) = 0\}$`, true, R`Zero is in it, and $(p + q)(1) = 0 + 0$, $(ap)(1) = a\cdot0$.`],
        [R`$\{p \in \mathbb P_3 : p(1) = 2\}$`, false, R`The zero polynomial has $p(1) = 0 \ne 2$; also sums give $p(1) = 4$.`],
        [R`Polynomials of degree exactly 3`, false, R`No zero, and $t^3 + (-t^3) = 0$ drops out.`]],
        hint: R`Test the zero polynomial first.`, sol: R`Only $p(1) = 0$ passes all three tests.` }]
    ]},
    { id: 'l4', lv: 3, title: 'Strange operations, strange zero', goal: 'Find the zero vector and opposites when addition is defined in an unusual way.', b: [
      ['p', R`The laws do not care what "addition" means, only that it obeys them. With a nonstandard addition you must <b>find</b> the identity by solving $\mathbf u \oplus \mathbf 0_V = \mathbf u$ with the declared operation. It may not be the number $0$ at all.`],
      ['an', R`A currency exchange where "adding" means multiplying exchange rates. The "do nothing" rate is 1, not 0.`],
      ['rule', 'Positive reals with multiplication as addition', R`On $V = (0, \infty)$ define $x \oplus y = xy$ and $c \odot x = x^{c}$. All eight laws hold. Then:<br>• zero vector: $x \oplus \mathbf 0_V = x \Rightarrow x\cdot \mathbf 0_V = x \Rightarrow \mathbf 0_V = 1$;<br>• opposite of $x$: $x \oplus (-x) = 1 \Rightarrow -x = 1/x$.`],
      ['ex', 'Check a distributive law', R`Verify $c\odot(x \oplus y) = (c\odot x)\oplus(c\odot y)$.`, [
        R`Left side: $c \odot (xy) = (xy)^c$.`,
        R`Right side: $x^c \oplus y^c = x^c y^c$.`,
        R`$(xy)^c = x^cy^c$ ✓.`]],
      ['trap', R`Declaring "the zero vector is 0" by habit. Here $0 \notin V$ at all. Always solve for the identity using the declared operation.`],
      ['ck', { k: 'num', q: R`In this space ($x \oplus y = xy$), what is the opposite (additive inverse) of $x = 4$?`, a: 0.25,
        hint: R`Solve $4 \oplus y = \mathbf 0_V$, and remember $\mathbf 0_V = 1$.`, sol: R`$4y = 1$, so $y = 1/4$.`,
        miss: [[-4, R`$-4$ is not even in $V = (0, \infty)$. Solve $4y = 1$.`]] }],
      ['ck', { k: 'num', q: R`Same space. Compute $3 \odot 2$.`, a: 8,
        hint: R`$c \odot x = x^c$.`, sol: R`$2^3 = 8$.`,
        miss: [[6, R`Scaling here is a power, not a product.`], [9, R`You swapped base and exponent. The scalar is the exponent: $c\odot x = x^c = 2^3$, not $3^2$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The inner product axioms', goal: 'Test whether a proposed formula is an inner product.', b: [
      ['p', R`An <b>inner product</b> $\langle \mathbf x, \mathbf y\rangle$ generalizes the dot product to any real vector space. It must keep the three properties that made the dot product useful. Once you have one, you get lengths and right angles for free.`],
      ['an', R`A lab certifying rulers. Whatever material the ruler is made of, it must pass the same three checks before you trust its readings.`],
      ['rule', 'Real inner product', R`For all $\mathbf x, \mathbf y, \mathbf z$ and real $a, b$:<br>1. Linear in the first input: $\langle a\mathbf x + b\mathbf y, \mathbf z\rangle = a\langle \mathbf x, \mathbf z\rangle + b\langle \mathbf y, \mathbf z\rangle$.<br>2. Symmetric: $\langle \mathbf x, \mathbf y\rangle = \langle \mathbf y, \mathbf x\rangle$.<br>3. Positive definite: $\langle \mathbf x, \mathbf x\rangle \ge 0$, with equality only for $\mathbf x = \mathbf 0$.<br>Induced geometry: $\|\mathbf x\| = \sqrt{\langle \mathbf x, \mathbf x\rangle}$ and $\mathbf x \perp \mathbf y \iff \langle \mathbf x, \mathbf y\rangle = 0$.`],
      ['ex', 'A minus sign ruins it', R`Is $\langle \mathbf x, \mathbf y\rangle = x_1y_1 - x_2y_2$ an inner product on $\mathbb R^2$?`, [
        R`Linear and symmetric: yes, each term is.`,
        R`Positive definite? Try $\mathbf x = (1, 1)$: $\langle \mathbf x, \mathbf x\rangle = 1 - 1 = 0$ but $\mathbf x \ne \mathbf 0$ ✗.`,
        R`Worse, $(0, 1)$ gives $-1 \lt 0$. Not an inner product. (It is the "Minkowski form" from relativity.)`]],
      ['trap', R`Testing positivity only on the standard basis vectors. $x_1^2 + 4x_1x_2 + x_2^2$ is positive at $(1,0)$ and $(0,1)$, yet at $(1, -1)$ it is $1 - 4 + 1 = -2$.`],
      ['ck', { k: 'choice', q: R`Which axiom does $\langle \mathbf x, \mathbf y\rangle = x_1y_2 + x_2y_1$ on $\mathbb R^2$ fail first?`, o: [
        [R`Positive definiteness`, true, R`$\langle (1, -1), (1, -1)\rangle = -1 - 1 = -2 \lt 0$, and $(1, 0)$ gives $0$.`],
        [R`Symmetry`, false, R`Swap: $y_1x_2 + y_2x_1$ is the same expression.`],
        [R`Linearity`, false, R`Each term is linear in $\mathbf x$.`]],
        hint: R`Compute $\langle \mathbf x, \mathbf x\rangle = 2x_1x_2$.`, sol: R`$\langle \mathbf x, \mathbf x\rangle = 2x_1x_2$ can be zero or negative for nonzero $\mathbf x$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Weighted dot products', goal: 'Compute weighted inner products and know which weights are allowed.', b: [
      ['p', R`Give each coordinate its own importance. A <b>weighted dot product</b> multiplies each term by a weight. Positive weights keep all three axioms. A weight of zero or a negative weight breaks positive definiteness.`],
      ['an', R`An exam where questions carry different marks. The final score is a weighted sum, and every question must carry positive marks, or a student could answer it and gain nothing (or lose).`],
      ['rule', 'Weighted dot product', R`For weights $w_1, \dots, w_n$:
$$\langle \mathbf x, \mathbf y\rangle_w = \sum_{i} w_i x_i y_i$$
is an inner product on $\mathbb R^n$ <b>exactly when every $w_i > 0$</b>. If some $w_k \le 0$, then $\mathbf e_k$ (all zeros except a 1 in place $k$) has $\langle \mathbf e_k, \mathbf e_k\rangle_w = w_k \le 0$.`],
      ['ex', 'Compute one', R`Weights $(2, 1, 3)$; $\mathbf x = (1, -1, 2)$, $\mathbf y = (3, 4, 1)$.`, [
        R`Terms: $2(1)(3) = 6$, $\ 1(-1)(4) = -4$, $\ 3(2)(1) = 6$.`,
        R`Sum: $\langle \mathbf x, \mathbf y\rangle_w = 8$.`,
        R`Compare with the plain dot product $3 - 4 + 2 = 1$: different weights, different geometry ✓.`]],
      ['trap', R`Thinking orthogonality is a fixed fact about two vectors. It depends on the inner product: $(1, 1)$ and $(1, -1)$ are perpendicular for the plain dot product, but with weights $(2, 1)$: $2 - 1 = 1 \ne 0$.`],
      ['ck', { k: 'num', q: R`With weights $(3, 1)$, find $\|\mathbf x\|_w$ for $\mathbf x = (1, 2)$.`, a: Math.sqrt(7),
        hint: R`$\|\mathbf x\|_w^2 = 3x_1^2 + 1x_2^2$.`, sol: R`$3(1) + 1(4) = 7$, so $\|\mathbf x\|_w = \sqrt7 \approx 2.65$.`,
        miss: [[7, R`That is $\|\mathbf x\|_w^2$. Take the root.`], [Math.sqrt(5), R`That is the unweighted length. Multiply $x_1^2$ by its weight 3.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Inner products from matrices', goal: 'Use a symmetric positive definite matrix to define an inner product.', b: [
      ['p', R`Weights on a diagonal generalize to a whole matrix. Every inner product on $\mathbb R^n$ has the form $\mathbf x^{\mathsf T} M \mathbf y$ for one symmetric positive definite matrix $M$, whose entries are the inner products of the standard basis vectors: $M_{ij} = \langle \mathbf e_i, \mathbf e_j\rangle$.`],
      ['an', R`Graph paper drawn on a stretched rubber sheet. The grid squares are still there, but "length" and "right angle" are now measured on the stretched sheet. $M$ records how the sheet was stretched.`],
      ['rule', 'Matrix inner product', R`$$\langle \mathbf x, \mathbf y\rangle_M = \mathbf x^{\mathsf T}M\mathbf y$$
is an inner product exactly when $M$ is <b>symmetric</b> ($M^{\mathsf T} = M$) and <b>positive definite</b> ($\mathbf x^{\mathsf T}M\mathbf x > 0$ for all $\mathbf x \ne \mathbf 0$; for symmetric $M$, equivalently all eigenvalues are positive). For $2\times2$: $M = \begin{bmatrix} a & b \\ b & c \end{bmatrix}$ is positive definite iff $a > 0$ and $ac - b^2 > 0$.`],
      ['ex', 'A tilted geometry', R`$M = \begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}$. Compute $\langle \mathbf e_1, \mathbf e_2\rangle_M$ and $\|\mathbf e_1\|_M$.`, [
        R`Positive definite? $a = 2 > 0$ and $ac - b^2 = 6 - 1 = 5 > 0$ ✓.`,
        R`$\langle \mathbf e_1, \mathbf e_2\rangle_M = M_{12} = 1 \ne 0$: in this geometry the axes are <i>not</i> perpendicular.`,
        R`$\|\mathbf e_1\|_M = \sqrt{M_{11}} = \sqrt2$ ✓.`]],
      ['trap', R`Checking only that the entries of $M$ are positive. $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ has all positive entries, yet $ac - b^2 = 1 - 4 \lt 0$: $(1, -1)$ gives $1 - 4 + 1 = -2$.`],
      ['ck', { k: 'num', q: R`With $M = \begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}$, compute $\langle \mathbf x, \mathbf x\rangle_M$ for $\mathbf x = (1, -1)$.`, a: 3,
        hint: R`$\mathbf x^{\mathsf T}M\mathbf x = 2x_1^2 + 2x_1x_2 + 3x_2^2$.`, sol: R`$2(1) + 2(1)(-1) + 3(1) = 2 - 2 + 3 = 3$.`,
        miss: [[5, R`The cross term $2\cdot1\cdot x_1x_2$ is $-2$ here, not $0$.`], [7, R`$x_1x_2 = -1$, so the cross term subtracts.`]] }],
      ['ck', { k: 'choice', q: R`Which $M$ gives an inner product on $\mathbb R^2$?`, o: [
        [R`$\begin{bmatrix} 4 & 2 \\ 2 & 2 \end{bmatrix}$`, true, R`$4 > 0$ and $8 - 4 = 4 > 0$.`],
        [R`$\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$`, false, R`$1 - 4 \lt 0$: not positive definite.`],
        [R`$\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$`, false, R`Not symmetric, so $\langle \mathbf x, \mathbf y\rangle \ne \langle \mathbf y, \mathbf x\rangle$ in general.`]],
        hint: R`Symmetric, $a > 0$, and $ac - b^2 > 0$.`, sol: R`Only $\begin{bmatrix} 4 & 2 \\ 2 & 2 \end{bmatrix}$ passes all checks: it is symmetric, and its diagonal and determinant are positive.` }]
    ]},
    { id: 'l8', lv: 2, title: 'Polynomials: inner product by sampling', goal: 'Compute a sample-point inner product on a polynomial space and explain why k+1 points are needed.', b: [
      ['p', R`To compare two polynomials, evaluate both at some fixed points and take the dot product of the two lists of values. On $\mathbb P_k$ (degree at most $k$) this is an inner product when you use $k + 1$ <b>distinct</b> points.`],
      ['an', R`Judging two singers by recording them at a few fixed notes and comparing the recordings. With too few notes, two different singers could look identical.`],
      ['rule', 'Sample-point inner product on ℙₖ', R`With distinct $t_1, \dots, t_{k+1}$:
$$\langle p, q\rangle = \sum_{j=1}^{k+1} p(t_j)\,q(t_j).$$
Why $k + 1$: a nonzero polynomial of degree at most $k$ has at most $k$ roots, so it cannot vanish at all $k + 1$ points, so $\langle p, p\rangle > 0$ for $p \ne 0$. With only $k$ points, $p(t) = (t - t_1)\cdots(t - t_k)$ is nonzero but has $\langle p, p\rangle = 0$ ✗.`],
      ['ex', 'Orthogonal polynomials', R`On $\mathbb P_2$ with points $-1, 0, 1$: are $p = t$ and $q = t^2$ orthogonal?`, [
        R`Values of $p$: $(-1, 0, 1)$. Values of $q$: $(1, 0, 1)$.`,
        R`$\langle p, q\rangle = (-1)(1) + 0 + (1)(1) = 0$.`,
        R`Yes, orthogonal ✓, even though neither is zero.`]],
      ['trap', R`Using the polynomials' <i>coefficients</i> instead of their <i>values</i>. The formula samples $p(t_j)$.`],
      ['ck', { k: 'num', q: R`On $\mathbb P_2$ with points $-1, 0, 1$, compute $\langle 1 + t,\ t^2\rangle$.`, a: 2,
        hint: R`Values of $1 + t$: $(0, 1, 2)$. Values of $t^2$: $(1, 0, 1)$.`, sol: R`$0\cdot1 + 1\cdot0 + 2\cdot1 = 2$.`,
        miss: [[1, R`Use values, not coefficients: $1 + t$ at $t = 1$ is $2$.`]] }],
      ['ck', { k: 'choice', q: R`On $\mathbb P_2$, why does $\langle p, q\rangle = p(0)q(0) + p(1)q(1)$ fail to be an inner product?`, o: [
        [R`$p(t) = t(t - 1)$ is nonzero but has $\langle p, p\rangle = 0$`, true, R`Two points are too few for degree 2.`],
        [R`It is not symmetric`, false, R`Swapping $p$ and $q$ changes nothing.`],
        [R`It can be negative for $p = q$`, false, R`It is a sum of squares when $p = q$, so never negative; the problem is that it can be zero.`]],
        hint: R`Find a nonzero quadratic with roots at both sample points.`, sol: R`$t(t-1)$ vanishes at 0 and 1: a nonzero vector with zero self-product.` }]
    ]},
    { id: 'l9', lv: 2, title: 'Functions: inner product by integration', goal: 'Compute integral inner products, norms and orthogonality of functions.', b: [
      ['p', R`Sample at more and more points, weight each by the spacing, and the sum becomes an integral. For continuous functions on an interval $[a, b]$ with $a \lt b$, the integral of the product is an inner product.`],
      ['an', R`Infinitely many fixed notes: you compare the singers continuously over the whole song.`],
      ['rule', 'Integral inner product on C[a, b]', R`$$\langle f, g\rangle = \int_a^b f(t)\,g(t)\,dt, \qquad \|f\| = \sqrt{\int_a^b f(t)^2\,dt}.$$
Geometrically: $\langle f, g\rangle$ is the signed area under the product curve $f\cdot g$.`],
      ['viz', 'funcip', 'Pick f and g. The green curve is the product f·g; its signed area is ⟨f, g⟩. Try sin t with cos t, then sin t with sin 2t, then 1 with t².', { f: 'sin t', g: 'cos t' }],
      ['ex', 'On [0, 1]', R`On $[0, 1]$, compute $\langle t, t^2\rangle$ and $\|t\|$.`, [
        R`$\langle t, t^2\rangle = \int_0^1 t^3\,dt = \tfrac14$.`,
        R`$\|t\|^2 = \int_0^1 t^2\,dt = \tfrac13$, so $\|t\| = 1/\sqrt3 \approx 0.577$.`,
        R`On $[-1, 1]$, instead, $\langle t, t^2\rangle = \int_{-1}^1 t^3\,dt = 0$ (odd function) ✓: the interval is part of the inner product.`]],
      ['trap', R`Assuming orthogonality "comes with" the functions. $t$ and $t^2$ are orthogonal on $[-1, 1]$ but not on $[0, 1]$.`],
      ['ck', { k: 'num', q: R`On $[0, 1]$, compute $\langle 1 + t,\ t\rangle$.`, a: 5 / 6,
        hint: R`$\int_0^1 (t + t^2)\,dt$.`, sol: R`$\tfrac12 + \tfrac13 = \tfrac56 \approx 0.833$.`,
        miss: [[0.5, R`Multiply first: $(1 + t)t = t + t^2$. You dropped the $t^2$ part.`]] }],
      ['ck', { k: 'num', q: R`On $[-\pi, \pi]$, compute $\|\sin t\|^2 = \int_{-\pi}^{\pi}\sin^2 t\,dt$.`, a: Math.PI,
        hint: R`$\sin^2 t = \tfrac12(1 - \cos 2t)$, and $\cos 2t$ integrates to 0 over a full period.`, sol: R`$\int_{-\pi}^{\pi}\tfrac12\,dt = \pi \approx 3.14$.`,
        miss: [[0, R`$\sin^2 t \ge 0$ everywhere, so its integral is positive. You may have integrated $\sin t$ instead.`], [2 * Math.PI, R`You forgot the $\tfrac12$ in $\sin^2 t = \tfrac12(1 - \cos 2t)$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Why continuity and a < b matter', goal: 'Spot the failure of positive definiteness for discontinuous functions or a degenerate interval.', b: [
      ['p', R`The integral formula is an inner product only on a well-chosen space. If you allow arbitrary functions, a function that is nonzero at a single point has integral of its square equal to zero, so it would be a nonzero vector with zero length.`],
      ['an', R`A camera with a slow shutter. A flash lasting zero seconds leaves no trace on the photo, even though it happened.`],
      ['rule', 'Where the integral inner product lives', R`$\int_a^b f g\,dt$ is an inner product on <b>continuous</b> real functions on $[a, b]$ with $a \lt b$. A continuous $f$ with $f(t_0) \ne 0$ stays away from zero on a small interval around $t_0$, which forces $\int f^2 > 0$. Drop continuity, or let $a = b$, and positive definiteness fails.`],
      ['ex', 'A spike with zero length', R`On $[0, 1]$ let $h(t) = 1$ if $t = \tfrac12$ and $h(t) = 0$ otherwise.`, [
        R`$h$ is not the zero function: $h(\tfrac12) = 1$.`,
        R`But $\int_0^1 h(t)^2\,dt = 0$: a single point has no width.`,
        R`So $\langle h, h\rangle = 0$ with $h \ne 0$ ✗. Advanced courses fix this by declaring functions equal "almost everywhere" (the space $L^2$).`]],
      ['trap', R`Thinking "the integral is zero, so the function is zero". That needs continuity (or nonnegativity plus continuity).`],
      ['ck', { k: 'choice', q: R`Which space makes $\langle f, g\rangle = \int_0^1 f g\,dt$ a genuine inner product?`, o: [
        [R`Continuous functions on $[0, 1]$`, true, R`Continuity rules out zero-length nonzero functions.`],
        [R`All functions on $[0, 1]$ whose square is integrable, with no other identification`, false, R`A single-point spike is nonzero with $\langle h, h\rangle = 0$.`],
        [R`Continuous functions on $[1, 1]$ (a single point)`, false, R`With $a = b$ every integral is 0, so every function has zero length.`]],
        hint: R`Look for a nonzero function with zero self-product.`, sol: R`Only continuous functions on a genuine interval work.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Matrices as vectors: the Frobenius inner product', goal: 'Compute the Frobenius inner product and norm of matrices.', b: [
      ['p', R`An $m\times n$ matrix is just $mn$ numbers arranged in a grid. Flatten it into a long list and use the ordinary dot product. That is the <b>Frobenius inner product</b>. It can also be written with a trace (the sum of diagonal entries).`],
      ['an', R`Reading a spreadsheet cell by cell. The grid layout is only for display; the comparison is cell against matching cell.`],
      ['rule', 'Frobenius inner product', R`$$\langle A, B\rangle_F = \sum_{i,j} a_{ij}b_{ij} = \operatorname{tr}(A^{\mathsf T}B), \qquad \|A\|_F = \sqrt{\sum_{i,j} a_{ij}^2}.$$`],
      ['ex', 'Compute both ways', R`$A = \begin{bmatrix} 1 & 2 \\ 0 & -1 \end{bmatrix}$, $B = \begin{bmatrix} 3 & 1 \\ 4 & 2 \end{bmatrix}$.`, [
        R`Entrywise: $1\cdot3 + 2\cdot1 + 0\cdot4 + (-1)\cdot2 = 3 + 2 + 0 - 2 = 3$.`,
        R`Trace form: $A^{\mathsf T}B = \begin{bmatrix} 1 & 0 \\ 2 & -1 \end{bmatrix}\begin{bmatrix} 3 & 1 \\ 4 & 2 \end{bmatrix} = \begin{bmatrix} 3 & 1 \\ 2 & 0 \end{bmatrix}$.`,
        R`$\operatorname{tr} = 3 + 0 = 3$ ✓, the same.`]],
      ['trap', R`Using $\operatorname{tr}(AB)$ instead of $\operatorname{tr}(A^{\mathsf T}B)$. Without the transpose you pair the wrong entries.`],
      ['ck', { k: 'num', q: R`Find $\|A\|_F$ for $A = \begin{bmatrix} 1 & 2 \\ 2 & -4 \end{bmatrix}$.`, a: 5,
        hint: R`Square every entry and add.`, sol: R`$\sqrt{1 + 4 + 4 + 16} = \sqrt{25} = 5$.`,
        miss: [[25, R`That is $\|A\|_F^2$. Take the root.`], [1, R`Square before adding; signs must not cancel.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'Complex vectors need a conjugate', goal: 'Compute complex inner products and norms with the first-input-linear convention.', b: [
      ['p', R`For complex numbers, plain multiply-and-add breaks length: $(1, i)\cdot(1, i) = 1 + i^2 = 0$ although $(1, i) \ne \mathbf 0$. The fix is to <b>conjugate</b> one input. The conjugate of $a + bi$ is $\overline{a + bi} = a - bi$, and $z\bar z = |z|^2 = a^2 + b^2 \ge 0$.`],
      ['an', R`Measuring a spinning arrow. Multiplying it by itself would also double its spin; multiplying by its mirror image cancels the spin and leaves only the length.`],
      ['rule', 'Complex convention (this course)', R`$$\langle \mathbf x, \mathbf y\rangle = \sum_i x_i\overline{y_i}, \qquad \langle \mathbf x, \mathbf y\rangle = \overline{\langle \mathbf y, \mathbf x\rangle}, \qquad \langle \mathbf x, a\mathbf y\rangle = \bar a\,\langle \mathbf x, \mathbf y\rangle.$$
Linear in the <b>first</b> input; conjugate-linear in the second. Self-products $\langle \mathbf x, \mathbf x\rangle = \sum |x_i|^2$ are nonnegative real numbers, and $\|\mathbf x\| = \sqrt{\langle \mathbf x, \mathbf x\rangle}$. (Physics and some texts conjugate the <i>first</i> input instead; then scalars come out conjugated from the first slot.)`],
      ['ex', 'A complex length', R`Find $\|(1 + i,\ 2)\|$.`, [
        R`$|1 + i|^2 = (1 + i)(1 - i) = 1 + 1 = 2$.`,
        R`$|2|^2 = 4$.`,
        R`$\|\mathbf x\| = \sqrt{2 + 4} = \sqrt6$ ✓, a positive real number.`]],
      ['trap', R`Squaring complex entries instead of taking $|z|^2$. $(3i)^2 = -9$, but $|3i|^2 = 9$.`],
      ['ck', { k: 'num', q: R`Find $\|\mathbf x\|^2$ for $\mathbf x = (3i,\ 1 - i)$.`, a: 11,
        hint: R`$|3i|^2 + |1 - i|^2$.`, sol: R`$9 + (1 + 1) = 11$.`,
        miss: [[-9, R`You squared $3i$ to get $-9$. Use $|3i|^2 = 3i\cdot\overline{3i} = 9$.`]] }],
      ['ck', { k: 'choice', q: R`In this course's convention, $\langle \mathbf x, 2i\,\mathbf y\rangle$ equals…`, o: [
        [R`$-2i\,\langle \mathbf x, \mathbf y\rangle$`, true, R`A scalar leaves the second slot conjugated: $\overline{2i} = -2i$.`],
        [R`$2i\,\langle \mathbf x, \mathbf y\rangle$`, false, R`That is the rule for the <i>first</i> slot.`],
        [R`$2\,\langle \mathbf x, \mathbf y\rangle$`, false, R`The $i$ does not vanish; it is conjugated.`]],
        hint: R`$\langle \mathbf x, a\mathbf y\rangle = \bar a\langle \mathbf x, \mathbf y\rangle$.`, sol: R`$\overline{2i} = -2i$.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Which norms come from an inner product', goal: 'Use the parallelogram law to prove a norm has no inner product behind it.', b: [
      ['p', R`Every inner product gives a norm. The reverse fails: the 1-norm and the max norm come from no inner product at all. The test is the <b>parallelogram law</b>, and when it holds, the <b>polarization identity</b> rebuilds the inner product from lengths alone.`],
      ['an', R`A parallelogram's two diagonals versus its four sides. In true Euclidean-style geometry, the squares of the diagonals always add up to the squares of the four sides. A taxicab city breaks that rule.`],
      ['rule', 'Parallelogram law and polarization', R`A norm comes from a real inner product <b>if and only if</b> for all $\mathbf x, \mathbf y$:
$$\|\mathbf x + \mathbf y\|^2 + \|\mathbf x - \mathbf y\|^2 = 2\|\mathbf x\|^2 + 2\|\mathbf y\|^2.$$
Then the inner product is recovered by $\langle \mathbf x, \mathbf y\rangle = \tfrac14\big(\|\mathbf x + \mathbf y\|^2 - \|\mathbf x - \mathbf y\|^2\big)$.`],
      ['ex', 'The 1-norm fails', R`Test $\|\cdot\|_1$ with $\mathbf x = (1, 0)$, $\mathbf y = (0, 1)$.`, [
        R`$\|\mathbf x + \mathbf y\|_1 = \|(1, 1)\|_1 = 2$ and $\|\mathbf x - \mathbf y\|_1 = \|(1, -1)\|_1 = 2$.`,
        R`Left side: $4 + 4 = 8$. Right side: $2(1) + 2(1) = 4$.`,
        R`$8 \ne 4$ ✗: no inner product gives the 1-norm. This is also why "angle" makes no sense in the taxicab world.`]],
      ['trap', R`Concluding that a norm is "worse" because it has no inner product. The 1- and max norms are excellent for sparsity and robustness (chapter 1); they just lack angles and projections.`],
      ['ck', { k: 'num', q: R`Test the max norm with $\mathbf x = (1, 0)$, $\mathbf y = (0, 1)$. Compute the left side $\|\mathbf x + \mathbf y\|_\infty^2 + \|\mathbf x - \mathbf y\|_\infty^2$.`, a: 2,
        hint: R`$\|(1, 1)\|_\infty = 1$ and $\|(1, -1)\|_\infty = 1$.`, sol: R`$1 + 1 = 2$, while the right side is $2 + 2 = 4$. The parallelogram law fails, so the max norm has no inner product.`,
        miss: [[4, R`That is the right side $2\|\mathbf x\|^2 + 2\|\mathbf y\|^2$. The left side uses the diagonals $(1, 1)$ and $(1, -1)$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Let $f(t) = \sin t$ and $g(t) = t^2$. Write $(3f - g)(t)$ and evaluate it at $t = 0$ and $t = \pi/2$.`, R`Pointwise: $3f(t) - g(t)$.`, R`$(3f - g)(t) = 3\sin t - t^2$. At $0$: $0$. At $\pi/2$: $3 - \pi^2/4 \approx 0.53$.`],
    [1, R`Is the set of $2\times2$ matrices with trace 0 a subspace of all $2\times2$ matrices?`, R`Zero, sums, scalings: does the trace survive?`, R`Yes. $\operatorname{tr}(0) = 0$; $\operatorname{tr}(A + B) = \operatorname{tr}A + \operatorname{tr}B = 0$; $\operatorname{tr}(cA) = c\operatorname{tr}A = 0$. (Dimension 3.)`],
    [2, R`With weights $(1, 4)$, are $(2, 1)$ and $(2, -1)$ orthogonal? Are they orthogonal for the plain dot product?`, R`Compute $\sum w_ix_iy_i$.`, R`Weighted: $1(2)(2) + 4(1)(-1) = 4 - 4 = 0$: orthogonal. Plain: $4 - 1 = 3$: not orthogonal. Orthogonality depends on the inner product.`],
    [2, R`On $\mathbb P_2$ with points $-1, 0, 1$, find $\|1 + t + t^2\|$.`, R`Values at $-1, 0, 1$.`, R`Values $(1, 1, 3)$, so $\|p\|^2 = 1 + 1 + 9 = 11$ and $\|p\| = \sqrt{11}$.`],
    [2, R`On $[-1, 1]$ with $\langle f, g\rangle = \int_{-1}^1 fg\,dt$, find $\|1\|$, $\|t\|$ and show $\langle 1, t\rangle = 0$.`, R`Integrate $1$, $t^2$ and $t$.`, R`$\|1\|^2 = 2$, so $\|1\| = \sqrt2$. $\ \|t\|^2 = \tfrac23$, so $\|t\| = \sqrt{2/3}$. $\ \langle 1, t\rangle = \int_{-1}^1 t\,dt = 0$ (odd integrand).`],
    [3, R`For which real $k$ is $\langle \mathbf x, \mathbf y\rangle = x_1y_1 + k x_1y_2 + k x_2y_1 + 4x_2y_2$ an inner product on $\mathbb R^2$?`, R`It is $\mathbf x^{\mathsf T}M\mathbf y$ with $M = \begin{bmatrix} 1 & k \\ k & 4 \end{bmatrix}$.`, R`$M$ is symmetric. Positive definite iff $1 > 0$ and $4 - k^2 > 0$, i.e. $-2 \lt k \lt 2$. At $k = 2$, $\mathbf x = (2, -1)$ gives $4 - 4 - 4 + 4 = 0$: fails.`],
    [3, R`Prove from the axioms alone (no coordinates) that $\langle \mathbf 0, \mathbf y\rangle = 0$ for every $\mathbf y$.`, R`Write $\mathbf 0 = 0\cdot\mathbf 0$ and use linearity in the first slot.`, R`$\langle \mathbf 0, \mathbf y\rangle = \langle 0\cdot\mathbf 0, \mathbf y\rangle = 0\cdot\langle \mathbf 0, \mathbf y\rangle = 0$. So the zero vector is orthogonal to everything, in every inner-product space.`],
    [3, R`For complex vectors, compute $\langle (1, i), (i, 1)\rangle$ and $\langle (i, 1), (1, i)\rangle$ with $\langle \mathbf x, \mathbf y\rangle = \sum x_i\overline{y_i}$. Check conjugate symmetry.`, R`$\bar i = -i$.`, R`First: $1\cdot\bar i + i\cdot\bar 1 = -i + i = 0$. Second: $i\cdot\bar 1 + 1\cdot\bar i = i - i = 0$. Both 0, and $\bar 0 = 0$ ✓: these complex vectors are orthogonal.`],
    [4, R`Prove the polarization identity $\langle \mathbf x, \mathbf y\rangle = \tfrac14(\|\mathbf x + \mathbf y\|^2 - \|\mathbf x - \mathbf y\|^2)$ for any real inner product, and derive the parallelogram law along the way.`, R`Expand both squared norms using linearity and symmetry.`, R`$\|\mathbf x \pm \mathbf y\|^2 = \|\mathbf x\|^2 \pm 2\langle \mathbf x, \mathbf y\rangle + \|\mathbf y\|^2$. Subtracting: $4\langle \mathbf x, \mathbf y\rangle$, giving polarization. Adding: $2\|\mathbf x\|^2 + 2\|\mathbf y\|^2$, the parallelogram law.`],
    [4, R`Show that every inner product on $\mathbb R^n$ equals $\mathbf x^{\mathsf T}M\mathbf y$ for one symmetric positive definite $M$, and identify $M$.`, R`Write $\mathbf x = \sum x_i\mathbf e_i$, $\mathbf y = \sum y_j\mathbf e_j$ and expand.`, R`By linearity in both slots, $\langle \mathbf x, \mathbf y\rangle = \sum_{i,j} x_iy_j\langle \mathbf e_i, \mathbf e_j\rangle = \mathbf x^{\mathsf T}M\mathbf y$ with $M_{ij} = \langle \mathbf e_i, \mathbf e_j\rangle$. Symmetry of the inner product makes $M$ symmetric; positive definiteness of the inner product is exactly $\mathbf x^{\mathsf T}M\mathbf x > 0$ for $\mathbf x \ne 0$. $M$ is called the <b>Gram matrix</b> of the basis.`],
    [4, R`Show that the 1-norm on $\mathbb R^n$ ($n \ge 2$) and the max norm come from no inner product, and that the $p$-norm satisfies the parallelogram law only for $p = 2$.`, R`Use $\mathbf x = \mathbf e_1$, $\mathbf y = \mathbf e_2$ for general $p$.`, R`$\|\mathbf e_1 \pm \mathbf e_2\|_p = 2^{1/p}$, so the left side is $2\cdot 2^{2/p}$ and the right side is $4$. Equality needs $2^{2/p} = 2$, i.e. $p = 2$. For the max norm, the left side is $2$ and the right side $4$. So among $p$-norms, only the Euclidean one has angles.`]
  ]
});
}
