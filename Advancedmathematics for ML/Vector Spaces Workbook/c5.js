{
COURSE.push({
  id: 'c5', num: '5', title: 'The frontier: four subspaces, SVD and low rank',
  blurb: 'Put every idea together: the four fundamental subspaces, right angles between them, least squares, the SVD, and how rank shapes modern machine learning.',
  lessons: [
{ id: 'l1', lv: 3, title: 'The four fundamental subspaces', goal: 'Give the home and the dimension of all four subspaces of an m×n matrix of rank r.', b: [
 ['p', R`Every $m\times n$ matrix $A$ of rank $r$ splits its two spaces into two pieces each. In the input space $\mathbb R^n$: the row space (dimension $r$) and the null space (dimension $n - r$). In the output space $\mathbb R^m$: the column space (dimension $r$) and the left null space (dimension $m - r$). This picture is often called the fundamental theorem of linear algebra.`],
 ['an', R`Two rooms, each cut by a wall into two parts at right angles. In the input room, one part is what $A$ can see and the other is what it ignores. In the output room, one part is what $A$ can reach and the other is what it can never reach.`],
 ['rule', 'Four subspaces (A is m×n, rank r)', R`$$\begin{aligned} \operatorname{Row}(A) & \subseteq \mathbb R^n,\ \dim r & \operatorname{Null}(A) & \subseteq \mathbb R^n,\ \dim n - r \\ \operatorname{Col}(A) & \subseteq \mathbb R^m,\ \dim r & \operatorname{Null}(A^{\mathsf T}) & \subseteq \mathbb R^m,\ \dim m - r \end{aligned}$$`],
 ['ex', 'A rank-1 matrix', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix}$ ($3\times2$, rank 1).`, [
   R`$\operatorname{Row}(A) = \operatorname{span}\{(1,2)\} \subseteq \mathbb R^2$, dimension 1.`,
   R`$\operatorname{Null}(A) = \operatorname{span}\{(-2,1)\}$, dimension $2 - 1 = 1$. Check: $(1,2)\cdot(-2,1) = 0$ ✓.`,
   R`$\operatorname{Col}(A) = \operatorname{span}\{(1,2,3)\} \subseteq \mathbb R^3$, dimension 1.`,
   R`$\operatorname{Null}(A^{\mathsf T}) = \{\mathbf y : y_1 + 2y_2 + 3y_3 = 0\}$, a plane: dimension $3 - 1 = 2$ ✓.`]],
 ['trap', R`Putting the left null space in $\mathbb R^n$. It solves $A^{\mathsf T}\mathbf y = \mathbf 0$, and $A^{\mathsf T}$ has $m$ columns, so $\mathbf y \in \mathbb R^m$.`],
 ['ck', { k: 'vec', q: R`$A$ is $5\times7$ with rank 3. Give the dimensions of $\operatorname{Col}(A)$, $\operatorname{Null}(A)$, $\operatorname{Row}(A)$, $\operatorname{Null}(A^{\mathsf T})$.`, a: [3, 4, 3, 2], l: ['dim Col', 'dim Null', 'dim Row', 'dim Null(Aᵀ)'],
   hint: R`$m = 5$, $n = 7$, $r = 3$.`, sol: R`$r = 3$, $n - r = 4$, $r = 3$, $m - r = 2$.`,
   miss: [[[3, 2, 3, 4], R`Null(A) uses $n - r = 7 - 3$; the left null space uses $m - r = 5 - 3$.`]] }]
]},
{ id: 'l2', lv: 3, title: 'Orthogonal complements', goal: 'Split any input vector into a row-space part and a null-space part.', b: [
 ['p', R`The <b>orthogonal complement</b> $H^{\perp}$ of a subspace $H$ is the set of all vectors perpendicular to every vector of $H$. The null space is exactly the orthogonal complement of the row space, and the left null space is the complement of the column space. Complements have complementary dimensions, so every vector splits uniquely into a piece in $H$ plus a piece in $H^{\perp}$.`],
 ['an', R`Your shadow at noon. Every vector splits into the part along the floor and the part straight up. The two parts are at right angles and together rebuild the vector.`],
 ['rule', 'Complements', R`$$H^{\perp} = \{\mathbf x : \mathbf x\cdot\mathbf h = 0 \text{ for all } \mathbf h \in H\},\qquad \dim H + \dim H^{\perp} = n$$ $$\operatorname{Null}(A) = \operatorname{Row}(A)^{\perp},\qquad \operatorname{Null}(A^{\mathsf T}) = \operatorname{Col}(A)^{\perp}$$ For $H = \operatorname{span}\{\mathbf r\}$: $\mathbf x = \tfrac{\mathbf x\cdot\mathbf r}{\mathbf r\cdot\mathbf r}\,\mathbf r + (\text{the rest})$, and the rest lies in $H^{\perp}$.`],
 ['viz', 'plane3d', 'For A = [1 1 1], the plane x + y + z = 0 is Null(A) and the arrow n = (1, 1, 1) spans Row(A). They meet at right angles: dimensions 2 + 1 = 3. Drag to turn.', { planes: [{ n: [1, 1, 1], d: 0 }], pts: [{ p: [0, 0, 0], l: '0' }] }],
 ['ex', 'Split a vector', R`$A = [\,1\ \ 2\,]$, $\mathbf x = (3,1)$. Split $\mathbf x$ into row-space and null-space parts.`, [
   R`$\operatorname{Row}(A) = \operatorname{span}\{(1,2)\}$. Projection: $\tfrac{(3,1)\cdot(1,2)}{(1,2)\cdot(1,2)}(1,2) = \tfrac55(1,2) = (1,2)$.`,
   R`The rest: $(3,1) - (1,2) = (2,-1)$.`,
   R`Check: $(2,-1)\cdot(1,2) = 0$ ✓, and $A(2,-1) = 2 - 2 = 0$, so it is in $\operatorname{Null}(A)$ ✓.`]],
 ['trap', R`Thinking "perpendicular subspaces" means any two different subspaces. Two different lines in $\mathbb R^3$ can meet at 60°. Complements are perpendicular <b>and</b> fill the space together.`],
 ['ck', { k: 'vec', q: R`$A = [\,1\ \ 1\,]$ and $\mathbf x = (3,1)$. Give the null-space part of $\mathbf x$.`, a: [1, -1],
   hint: R`Row part: $\tfrac{4}{2}(1,1)$.`, sol: R`Row part $(2,2)$; null part $(3,1) - (2,2) = (1,-1)$. Check: $1 - 1 = 0$ ✓.`,
   miss: [[[2, 2], R`That is the row-space part. Subtract it from $\mathbf x$.`]] }],
 ['ck', { k: 'num', q: R`$H$ is a 2-dimensional subspace of $\mathbb R^5$. What is $\dim H^{\perp}$?`, a: 3,
   hint: R`Dimensions add to $n$.`, sol: R`$5 - 2 = 3$.`, miss: [[2, R`$\dim H + \dim H^{\perp} = 5$.`]] }]
]},
{ id: 'l3', lv: 3, title: 'When is Ax = b solvable? The left null space decides', goal: 'Test solvability by checking b against the left null space, and give a certificate of impossibility.', b: [
 ['p', R`$\mathbf b \in \operatorname{Col}(A)$ exactly when $\mathbf b$ is perpendicular to every $\mathbf y$ with $A^{\mathsf T}\mathbf y = \mathbf 0$. Such a $\mathbf y$ lists how to combine the equations so that every variable cancels: $\mathbf y^{\mathsf T}A = \mathbf 0^{\mathsf T}$. If the same combination of right sides is not zero, the equations contradict each other.`],
 ['an', R`A certificate of impossibility. Instead of trying every $\mathbf x$, you show one recipe for adding the equations that turns the left sides into 0 and the right sides into something nonzero: $0 = 1$.`],
 ['rule', 'Fredholm alternative', R`$$A\mathbf x = \mathbf b \text{ is solvable} \iff \mathbf y\cdot\mathbf b = 0 \text{ for every } \mathbf y \in \operatorname{Null}(A^{\mathsf T})$$ Exactly one of these holds: $A\mathbf x = \mathbf b$ has a solution, or some $\mathbf y$ has $A^{\mathsf T}\mathbf y = \mathbf 0$ and $\mathbf y\cdot\mathbf b \ne 0$.`],
 ['ex', 'Equations of the column space, again', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix}$. Which $\mathbf b$ give solutions?`, [
   R`$A^{\mathsf T}\mathbf y = \mathbf 0$ reduces to $y_1 + 2y_2 + 3y_3 = 0$, with basis $(-2,1,0)$ and $(-3,0,1)$.`,
   R`Conditions: $-2b_1 + b_2 = 0$ and $-3b_1 + b_3 = 0$.`,
   R`So $\mathbf b = b_1(1,2,3)$: exactly $\operatorname{Col}(A)$ ✓.`]],
 ['trap', R`Checking $\mathbf b$ against the null space $\operatorname{Null}(A)$. That lives in the input space. Solvability is about the <b>left</b> null space, in the output space.`],
 ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$, $\mathbf b = (2, k)$. For which $k$ is $A\mathbf x = \mathbf b$ solvable?`, a: 2,
   hint: R`$\mathbf y = (1,-1)$ satisfies $A^{\mathsf T}\mathbf y = \mathbf 0$.`, sol: R`Need $\mathbf y\cdot\mathbf b = 2 - k = 0$, so $k = 2$.`, miss: [[-2, R`$(1,-1)\cdot(2,k) = 2 - k$.`]] }]
]},
{ id: 'l4', lv: 3, title: 'Least squares: projecting onto the column space', goal: 'Fit a line by solving the normal equations, and see the residual as perpendicular to Col(A).', b: [
 ['p', R`When $A\mathbf x = \mathbf b$ has no solution, the next best thing is the $\hat{\mathbf x}$ that makes $A\hat{\mathbf x}$ as close to $\mathbf b$ as possible. The closest point of $\operatorname{Col}(A)$ to $\mathbf b$ is the one where the error $\mathbf b - A\hat{\mathbf x}$ is perpendicular to $\operatorname{Col}(A)$, that is, lies in the left null space. Writing that out gives the <b>normal equations</b>.`],
 ['an', R`The shadow of a pole on flat ground at noon. The tip of the shadow is the closest point on the ground to the tip of the pole, and the pole stands at a right angle to the ground.`],
 ['rule', 'Normal equations', R`$$A^{\mathsf T}(\mathbf b - A\hat{\mathbf x}) = \mathbf 0 \iff A^{\mathsf T}A\,\hat{\mathbf x} = A^{\mathsf T}\mathbf b$$ $\hat{\mathbf x}$ is unique exactly when $A$ has full column rank (Chapter 4, Lesson 13). $A\hat{\mathbf x}$ is the projection of $\mathbf b$ onto $\operatorname{Col}(A)$.`],
 ['viz', 'plane3d', 'The plane is Col(A) for the line-fitting example: span{(1,1,1), (0,1,2)}. The point b = (1, 2, 4) is off the plane; the arrow v from b points straight at the plane and the red dot where it lands is the projection Ab̂.', { planes: [{ n: [1, -2, 1], d: 0 }], normals: false, line: { p: [1, 2, 4], v: [-0.5, 1, -0.5], T: 2 }, pts: [{ p: [1, 2, 4], l: 'b' }, { p: [0, 0, 0], l: '0' }] }],
 ['ex', 'Fit a line to three points', R`Fit $y = c_0 + c_1t$ to $(0,1)$, $(1,2)$, $(2,4)$.`, [
   R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf b = (1,2,4)$. $A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{\mathsf T}\mathbf b = (7, 10)$.`,
   R`Solve: $3c_0 + 3c_1 = 7$ and $3c_0 + 5c_1 = 10$. Subtract: $2c_1 = 3$, $c_1 = 1.5$; then $c_0 = \tfrac{7 - 4.5}{3} = \tfrac56$.`,
   R`Predictions $A\hat{\mathbf x} = (\tfrac56,\ \tfrac73,\ \tfrac{23}{6})$, residual $(\tfrac16,\ -\tfrac13,\ \tfrac16)$.`,
   R`Check the right angle: residual $\cdot(1,1,1) = \tfrac16 - \tfrac26 + \tfrac16 = 0$ ✓ and residual $\cdot(0,1,2) = -\tfrac13 + \tfrac13 = 0$ ✓.`]],
 ['trap', R`Solving $A\mathbf x = \mathbf b$ with just two of the three equations. That fits two points exactly and ignores the third; least squares balances all of them.`],
 ['ck', { k: 'num', q: R`In that fit, what is the slope $c_1$?`, a: 1.5,
   hint: R`Subtract the two normal equations.`, sol: R`$2c_1 = 10 - 7 = 3$, so $c_1 = 1.5$.`, miss: [[2, R`2 is the slope through the last two points only.`]] }],
 ['ck', { k: 'num', q: R`And the intercept $c_0$?`, a: 5 / 6,
   hint: R`$3c_0 + 3(1.5) = 7$.`, sol: R`$3c_0 = 7 - 4.5 = 2.5$, so $c_0 = \tfrac56$.`, miss: [[1, R`1 is the first data value; the best line passes a little below it.`]] }]
]},
{ id: 'l5', lv: 4, title: 'The SVD: perfect bases for all four subspaces', goal: 'Read rank and orthonormal bases of all four subspaces from a singular value decomposition.', b: [
 ['p', R`Every real matrix factors as $A = U\Sigma V^{\mathsf T}$, the <b>singular value decomposition</b>. $V$ ($n\times n$) and $U$ ($m\times m$) have orthonormal columns; $\Sigma$ is $m\times n$ with the singular values $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ on its diagonal. It hands you orthonormal bases of all four subspaces at once, sorted by importance.`],
 ['an', R`Every matrix does three simple things in a row: rotate (or reflect) the input, stretch along the axes by the $\sigma$'s, then rotate into the output room. A circle always becomes an ellipse whose half-axes are the $\sigma$'s.`],
 ['rule', 'SVD and the four subspaces', R`$$A = U\Sigma V^{\mathsf T} = \sum_{i=1}^{r}\sigma_i\,\mathbf u_i\mathbf v_i^{\mathsf T},\qquad A\mathbf v_i = \sigma_i\mathbf u_i$$ With $r$ = number of nonzero $\sigma_i$ = rank:<br>• $\mathbf v_1..\mathbf v_r$: basis of $\operatorname{Row}(A)$; $\mathbf v_{r+1}..\mathbf v_n$: basis of $\operatorname{Null}(A)$<br>• $\mathbf u_1..\mathbf u_r$: basis of $\operatorname{Col}(A)$; $\mathbf u_{r+1}..\mathbf u_m$: basis of $\operatorname{Null}(A^{\mathsf T})$`],
 ['ex', 'The all-ones 2×2 matrix', R`$A = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$.`, [
   R`$\mathbf v_1 = \mathbf u_1 = \tfrac{1}{\sqrt2}(1,1)$: $A\mathbf v_1 = \tfrac{1}{\sqrt2}(2,2) = 2\mathbf u_1$, so $\sigma_1 = 2$.`,
   R`$\mathbf v_2 = \tfrac{1}{\sqrt2}(1,-1)$: $A\mathbf v_2 = \mathbf 0$, so $\sigma_2 = 0$ and $\mathbf v_2$ spans $\operatorname{Null}(A)$.`,
   R`Rank $= 1$ (one nonzero $\sigma$), and $A = 2\,\mathbf u_1\mathbf v_1^{\mathsf T} = 2\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$ ✓.`]],
 ['trap', R`Confusing singular values with eigenvalues. They agree for symmetric matrices with nonnegative eigenvalues, but $\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ has eigenvalues $0, 0$ and singular values $1, 0$. Singular values always exist, are never negative, and count the rank.`],
 ['ck', { k: 'vec', q: R`A $6\times4$ matrix has singular values $5, 2, 0, 0$. Give its rank and nullity.`, a: [2, 2], l: ['rank', 'nullity'],
   hint: R`Count nonzero $\sigma$'s, then use $n = 4$.`, sol: R`Rank 2; nullity $4 - 2 = 2$.`, miss: [[[2, 4], R`Nullity uses the 4 columns: $4 - 2$.`]] }]
]},
{ id: 'l6', lv: 4, title: 'The best low-rank approximation', goal: 'Truncate an SVD to the best rank-k approximation and compute its error and storage.', b: [
 ['p', R`Keep only the $k$ largest terms of the SVD: $A_k = \sum_{i\le k}\sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}$. The <b>Eckart–Young theorem</b> says no rank-$k$ matrix is closer to $A$. The errors are read straight from the discarded singular values. This one fact powers PCA, image compression, recommender systems (users $\times$ items $\approx$ low rank), embedding compression, and the intuition behind LoRA.`],
 ['an', R`A song through a graphic equaliser. Keep the loudest few frequency bands and drop the rest: the tune survives, and the error is exactly the energy you threw away.`],
 ['rule', 'Eckart–Young', R`$$\min_{\operatorname{rank}B\le k}\|A - B\|_2 = \sigma_{k+1},\qquad \min_{\operatorname{rank}B\le k}\|A - B\|_F = \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}$$ both achieved by $A_k$. Storing $A_k$ takes $k(m + n + 1)$ numbers instead of $mn$.`],
 ['ex', 'How much survives', R`Singular values $10, 6, 2, 1$. Keep rank 2.`, [
   R`Spectral error: $\sigma_3 = 2$.`,
   R`Frobenius error: $\sqrt{2^2 + 1^2} = \sqrt5 \approx 2.24$.`,
   R`Energy kept: $\tfrac{100 + 36}{100 + 36 + 4 + 1} = \tfrac{136}{141} \approx 96.5\%$ ✓.`]],
 ['trap', R`Choosing $k$ by a fixed rule like "keep half". The right $k$ depends on the decay of the $\sigma$'s: look for the elbow, or keep enough to reach a target share of energy.`],
 ['ck', { k: 'num', q: R`With singular values $10, 6, 2, 1$, what is the spectral-norm error $\|A - A_1\|_2$ of the best rank-1 approximation?`, a: 6,
   hint: R`It is the first discarded singular value.`, sol: R`$\sigma_2 = 6$.`, miss: [[Math.sqrt(41), R`$\sqrt{36 + 4 + 1}$ is the Frobenius error. The spectral error is just $\sigma_2$.`]] }],
 ['ck', { k: 'num', q: R`How many numbers does a rank-20 approximation of a $1000\times1000$ matrix need (store $U_k$, the $\sigma$'s and $V_k$)?`, a: 40020,
   hint: R`$k(m + n + 1)$.`, sol: R`$20(1000 + 1000 + 1) = 40{,}020$, versus $1{,}000{,}000$ for the full matrix.`, miss: [[40000, R`Do not forget the 20 singular values themselves: $+20$.`]] }]
]},
{ id: 'l7', lv: 4, title: 'Minimum-norm solutions and the pseudoinverse', goal: 'Pick the shortest solution of an underdetermined system by removing the null-space part.', b: [
 ['p', R`When $A\mathbf x = \mathbf b$ has infinitely many solutions, they form $\mathbf p + \operatorname{Null}(A)$. Exactly one of them lies in $\operatorname{Row}(A)$, with no null-space part, and it is the <b>shortest</b>, because any null-space part is perpendicular and only adds length. The <b>pseudoinverse</b> $A^{+} = V\Sigma^{+}U^{\mathsf T}$ (invert the nonzero $\sigma$'s) returns it, and also handles the inconsistent case by combining it with least squares.`],
 ['p', R`<b>Why ML cares:</b> gradient descent on least squares, started at $\mathbf 0$, only ever moves in directions $A^{\mathsf T}(\dots) \in \operatorname{Row}(A)$. So in an over-parameterised model it converges to the minimum-norm interpolating solution. This "implicit bias" is one explanation of why huge models can fit training data perfectly and still generalise.`],
 ['an', R`Of all the ways to hit the target, spend the least effort. Any effort in the null space is wasted motion: it changes nothing the targets can see.`],
 ['rule', 'Minimum-norm solution', R`$$\mathbf x^{+} = A^{+}\mathbf b \in \operatorname{Row}(A),\qquad \|\mathbf p + \mathbf z\|^2 = \|\mathbf x^{+}\|^2 + \|\mathbf z\|^2 \ \text{ for } \mathbf z \in \operatorname{Null}(A)$$`],
 ['ex', 'One equation, two unknowns', R`Find the shortest solution of $x_1 + x_2 = 2$.`, [
   R`$\operatorname{Row}(A) = \operatorname{span}\{(1,1)\}$, so look for $\mathbf x = t(1,1)$.`,
   R`$t + t = 2$, so $t = 1$ and $\mathbf x^{+} = (1,1)$ with length $\sqrt2$.`,
   R`Another solution, $(2,0) = (1,1) + (1,-1)$, has length $2 > \sqrt2$: the extra $(1,-1)$ is a null-space part ✓.`]],
 ['trap', R`Thinking the pseudoinverse is the inverse "when it exists". It always exists; when $A$ is invertible, $A^{+} = A^{-1}$, but for wide or rank-deficient matrices it is a genuinely different object.`],
 ['ck', { k: 'vec', q: R`Find the minimum-norm solution of $x_1 + 2x_2 = 10$.`, a: [2, 4],
   hint: R`Look for $\mathbf x = t(1,2)$.`, sol: R`$t + 4t = 10$, so $t = 2$: $\mathbf x^{+} = (2,4)$.`,
   miss: [[[10, 0], R`$(10,0)$ solves it but has a null-space part along $(2,-1)$; it is longer than $(2,4)$.`]] }]
]},
{ id: 'l8', lv: 4, title: 'Rank in modern machine learning', goal: 'Locate rank bottlenecks in attention, language-model outputs, autoencoders and fine-tuning.', b: [
 ['p', R`• <b>Attention:</b> scores are $QK^{\mathsf T}$ with $Q, K \in \mathbb R^{N\times d}$, so the $N\times N$ score matrix has rank at most $d$. With long sequences ($N \gg d$), this is a real bottleneck, and many "efficient attention" methods exploit it.<br>• <b>Softmax bottleneck:</b> a language model's logits are $HW^{\mathsf T}$ with hidden size $d$, so the logit matrix over contexts and vocabulary has rank $\le d$, which limits which next-word distributions it can express.<br>• <b>Linear autoencoder:</b> encoder $\mathbb R^{100}\to\mathbb R^{10}$, decoder back: the reconstruction map has rank $\le 10$, and the optimum spans the top 10 principal directions.<br>• <b>LoRA:</b> updates of rank $\le r$.<br>• <b>Dimensional collapse:</b> learned embeddings may occupy a low-dimensional subspace; researchers measure the <b>effective rank</b> from the spread of singular values.`],
 ['an', R`A pipe network. However wide the tanks at each end, the flow is limited by the narrowest pipe in between: the inner dimension.`],
 ['rule', 'Inner dimension bounds rank', R`$$\operatorname{rank}(XY) \le \min(\operatorname{rank}X, \operatorname{rank}Y) \le \text{inner dimension}$$ For $Q, K \in \mathbb R^{N\times d}$: $\operatorname{rank}(QK^{\mathsf T}) \le d$.`],
 ['ex', 'A long-context head', R`$N = 4096$ tokens, head dimension $d = 64$.`, [
   R`$QK^{\mathsf T}$ is $4096\times4096$, about 16.8 million scores.`,
   R`Its rank is at most 64: every score row is a combination of just 64 directions.`,
   R`(Softmax then applies a nonlinear function entrywise, which can raise the rank of the attention weights; that is part of why it works as well as it does.)`]],
 ['trap', R`Thinking a big matrix is automatically "high capacity". Its rank, set by the narrowest inner dimension, decides how many independent directions it can express.`],
 ['ck', { k: 'num', q: R`$Q$ and $K$ are $512\times64$. What is the largest possible rank of $QK^{\mathsf T}$?`, a: 64,
   hint: R`Inner dimension.`, sol: R`$\operatorname{rank} \le \min(\operatorname{rank}Q, \operatorname{rank}K^{\mathsf T}) \le 64$.`, miss: [[512, R`The matrix is $512\times512$, but it is a product through a 64-dimensional bottleneck.`]] }],
 ['ck', { k: 'choice', q: R`A linear autoencoder maps $\mathbb R^{100}\to\mathbb R^{10}\to\mathbb R^{100}$. What is true of the reconstruction map?`, o: [
   [R`Its rank is at most 10, so it cannot reconstruct arbitrary inputs`, true, R`Right: rank $\le$ the 10-dimensional bottleneck.`],
   [R`It can be the identity on $\mathbb R^{100}$ with enough training`, false, R`The identity has rank 100.`],
   [R`Its rank is exactly 100 because it is $100\times100$`, false, R`Shape bounds rank from above; the product's inner size bounds it further.`]],
   hint: R`Rank of a product through a 10-dimensional middle.`, sol: R`$\operatorname{rank}(DE) \le 10$, so at most a 10-dimensional subspace is reconstructed.` }]
]},
{ id: 'l9', lv: 4, title: 'Abstract vector spaces and isomorphism', goal: 'Compute dimensions of spaces of polynomials and matrices by finding a basis or using rank–nullity.', b: [
 ['p', R`Every $n$-dimensional real vector space behaves exactly like $\mathbb R^n$: choosing a basis gives the coordinate map $\mathbf x \mapsto [\mathbf x]_{\mathcal B}$, a linear one-to-one and onto correspondence (an <b>isomorphism</b>). So everything in this course works for polynomials, matrices and signals. Infinite-dimensional spaces (all polynomials, all continuous functions, the Hilbert spaces behind kernel methods) need extra care, but the ideas of span, independence and subspace carry over.`],
 ['an', R`Translation between languages. A polynomial in $P_2$ and a vector in $\mathbb R^3$ are the same sentence in two languages; the basis is the dictionary.`],
 ['rule', 'Standard dimensions', R`$\dim P_n = n + 1$ (basis $1, t, \dots, t^n$). $\dim\mathbb R^{m\times n} = mn$. Symmetric $n\times n$: $\tfrac{n(n+1)}{2}$. Trace-zero $n\times n$: $n^2 - 1$. Any $n$-dimensional $V$ is isomorphic to $\mathbb R^n$.`],
 ['ex', 'Symmetric 3×3 matrices', R`Find the dimension of the symmetric $3\times3$ matrices.`, [
   R`A symmetric matrix is fixed by its entries on and above the diagonal.`,
   R`That is $3$ diagonal entries plus $3$ above: 6 free choices.`,
   R`Basis: $E_{11}, E_{22}, E_{33}, E_{12}+E_{21}, E_{13}+E_{31}, E_{23}+E_{32}$. Dimension 6 ✓.`]],
 ['trap', R`Counting entries instead of free choices: a symmetric $3\times3$ has 9 entries but only 6 independent ones.`],
 ['ck', { k: 'num', q: R`What is the dimension of the space of symmetric $4\times4$ matrices?`, a: 10,
   hint: R`$\tfrac{n(n+1)}{2}$.`, sol: R`$\tfrac{4\cdot5}{2} = 10$.`, miss: [[16, R`16 counts all entries. Entries below the diagonal copy those above.`], [6, R`6 counts only the entries strictly above the diagonal; add the 4 on it.`]] }],
 ['ck', { k: 'num', q: R`What is $\dim\{p \in P_3 : p(1) = 0\}$?`, a: 3,
   hint: R`Kernel of $p \mapsto p(1)$, which is onto $\mathbb R$.`, sol: R`$\dim P_3 = 4$; the map has image dimension 1; kernel $4 - 1 = 3$.`, miss: [[2, R`$\dim P_3 = 4$, not 3.`], [4, R`One linear condition removes one dimension.`]] }]
]},
{ id: 'l10', lv: 4, title: 'Capstone: one matrix, everything at once', goal: 'Find rank, nullity, bases of all four subspaces and the solvability condition for one matrix, and check them against each other.', b: [
 ['p', R`A complete workout on one matrix. Every number must agree with every theorem in the course, which makes the checks powerful.`],
 ['viz', 'rreflab', 'The capstone matrix. Run all to confirm the rank, the column-space basis and the null-space basis below. Then tick augmented and append a fifth entry to each row to test right-hand sides.', { A: '1 2 0 1; 2 4 1 4; 3 6 1 5' }],
 ['ex', 'All four subspaces', R`$A = \begin{bmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 4 \\ 3 & 6 & 1 & 5 \end{bmatrix}$, RREF $\begin{bmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}$.`, [
   R`Rank 2, nullity $4 - 2 = 2$. $\operatorname{Col}(A)$: $(1,2,3), (0,1,1)$. $\operatorname{Row}(A)$: $(1,2,0,1), (0,0,1,2)$.`,
   R`$\operatorname{Null}(A)$: $(-2,1,0,0), (-1,0,-2,1)$. Each is perpendicular to each row-space vector: e.g. $(1,2,0,1)\cdot(-1,0,-2,1) = -1 + 1 = 0$ ✓.`,
   R`$\operatorname{Null}(A^{\mathsf T})$: $\mathbf y \perp (1,2,3)$ and $\mathbf y \perp (0,1,1)$ give $y_2 = -y_3$, $y_1 = -y_3$: basis $(-1,-1,1)$, dimension $3 - 2 = 1$ ✓.`,
   R`Solvability: $A\mathbf x = \mathbf b$ has a solution exactly when $(-1,-1,1)\cdot\mathbf b = 0$, i.e. $b_3 = b_1 + b_2$. Check every column: $3 = 1+2$, $6 = 2+4$, $1 = 0+1$, $5 = 1+4$ ✓.`]],
 ['trap', R`Skipping the cross-checks. Dimensions must add up ($2 + 2 = 4$ and $2 + 1 = 3$) and complements must be perpendicular. If anything fails, an arithmetic slip is hiding somewhere.`],
 ['ck', { k: 'num', q: R`For this $A$, for which $k$ is $A\mathbf x = (1, 3, k)$ solvable?`, a: 4,
   hint: R`$b_3 = b_1 + b_2$.`, sol: R`$k = 1 + 3 = 4$.`, miss: [[2, R`The condition is $b_3 = b_1 + b_2$, not $b_2 - b_1$.`]] }],
 ['ck', { k: 'vec', q: R`Give a basis vector of $\operatorname{Null}(A^{\mathsf T})$ for this $A$.`, a: [-1, -1, 1], par: true,
   hint: R`It must be perpendicular to $(1,2,3)$ and to $(0,1,1)$.`, sol: R`$y_2 + y_3 = 0$ and $y_1 + 2y_2 + 3y_3 = 0$ give $(-1,-1,1)$ (or any nonzero multiple). Check: $-1 - 2 + 3 = 0$ ✓.`,
   miss: [[[1, 1, 1], R`$(1,1,1)\cdot(1,2,3) = 6 \ne 0$.`]] }]
]}
  ],
  practice: [
[3, R`Find bases of all four fundamental subspaces of $A = \begin{bmatrix} 1 & 3 \\ 2 & 6 \end{bmatrix}$ and check the right angles.`, R`Rank 1. Rows and columns are each multiples of a single vector.`, R`$\operatorname{Row}(A) = \operatorname{span}\{(1,3)\}$, $\operatorname{Null}(A) = \operatorname{span}\{(-3,1)\}$: $(1,3)\cdot(-3,1) = 0$ ✓. $\operatorname{Col}(A) = \operatorname{span}\{(1,2)\}$, $\operatorname{Null}(A^{\mathsf T}) = \operatorname{span}\{(-2,1)\}$: $(1,2)\cdot(-2,1) = 0$ ✓. Dimensions $1 + 1 = 2$ in each space.`],
[3, R`Fit $y = c_0 + c_1t$ by least squares to $(0,0)$, $(1,1)$, $(2,1)$.`, R`$A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$ again. Compute $A^{\mathsf T}\mathbf b$.`, R`$A^{\mathsf T}\mathbf b = (0+1+1,\ 0+1+2) = (2,3)$. $3c_0 + 3c_1 = 2$, $3c_0 + 5c_1 = 3$, so $c_1 = \tfrac12$ and $c_0 = \tfrac{2 - 1.5}{3} = \tfrac16$. Line: $y = \tfrac16 + \tfrac12 t$. Residual $(-\tfrac16, \tfrac13, -\tfrac16)$, perpendicular to $(1,1,1)$ and $(0,1,2)$ ✓.`],
[3, R`Show that $A\mathbf x = \mathbf b$ has no solution for $A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$ and $\mathbf b = (1,1)$ by giving a certificate.`, R`Find $\mathbf y$ with $\mathbf y^{\mathsf T}A = \mathbf 0^{\mathsf T}$.`, R`$\mathbf y = (2,-1)$: $\mathbf y^{\mathsf T}A = (2 - 2,\ 4 - 4) = (0,0)$, but $\mathbf y\cdot\mathbf b = 2 - 1 = 1 \ne 0$. Combining the equations as $2(\text{eq}\,1) - (\text{eq}\,2)$ gives $0 = 1$.`],
[3, R`Split $\mathbf x = (1,2,3)$ into its $\operatorname{Row}(A)$ and $\operatorname{Null}(A)$ parts for $A = [\,1\ \ 1\ \ 1\,]$.`, R`Project onto $(1,1,1)$.`, R`Row part: $\tfrac{6}{3}(1,1,1) = (2,2,2)$. Null part: $(1,2,3) - (2,2,2) = (-1,0,1)$, and $-1 + 0 + 1 = 0$ ✓.`],
[4, R`A matrix has singular values $8, 4, 4, 0.01$. What is its exact rank, its numerical rank with tolerance $0.1$, and the Frobenius error of the best rank-1 approximation?`, R`Count; then $\sqrt{\text{sum of discarded }\sigma^2}$.`, R`Exact rank 4; numerical rank 3. Rank-1 Frobenius error $\sqrt{16 + 16 + 0.0001} \approx 5.657$.`],
[4, R`Prove $\operatorname{Null}(A^{\mathsf T}A) = \operatorname{Null}(A)$ and $\operatorname{Col}(A^{\mathsf T}A) = \operatorname{Row}(A)$.`, R`The first is Chapter 4. For the second, compare dimensions and use one inclusion.`, R`Null spaces: as in Chapter 4, $A^{\mathsf T}A\mathbf x = \mathbf 0 \Rightarrow \|A\mathbf x\|^2 = 0$. Column spaces: $A^{\mathsf T}A\mathbf x = A^{\mathsf T}(A\mathbf x)$, so $\operatorname{Col}(A^{\mathsf T}A) \subseteq \operatorname{Col}(A^{\mathsf T}) = \operatorname{Row}(A)$. Both have dimension $\operatorname{rank}A$, so they are equal.`],
[4, R`Find the minimum-norm solution of $x_1 + x_2 + x_3 = 3$ and prove every other solution is longer.`, R`Look in $\operatorname{Row}(A) = \operatorname{span}\{(1,1,1)\}$, then use perpendicularity.`, R`$t(1,1,1)$ with $3t = 3$ gives $(1,1,1)$. Any solution is $(1,1,1) + \mathbf z$ with $z_1 + z_2 + z_3 = 0$, so $\mathbf z \perp (1,1,1)$ and $\|(1,1,1) + \mathbf z\|^2 = 3 + \|\mathbf z\|^2 \ge 3$, with equality only for $\mathbf z = \mathbf 0$.`],
[4, R`LoRA on a $4096\times4096$ layer with $r = 16$: how many trainable numbers, what fraction of the full layer, and what is the largest possible rank of $W + BA$ if $W$ has rank 4096?`, R`$r(d + k)$, and rank of a sum.`, R`$16(4096 + 4096) = 131{,}072$, about $0.78\%$ of $16{,}777{,}216$. $\operatorname{rank}(W + BA) \le 4096$ simply by size; the update itself has rank $\le 16$, so it can change $W$ only within a 16-dimensional set of output directions.`],
[4, R`Find the dimension of the space of $3\times3$ matrices $M$ with $M(1,1,1) = \mathbf 0$, in two ways.`, R`Each row must be perpendicular to $(1,1,1)$. Or use rank–nullity on $M \mapsto M(1,1,1)$.`, R`Rows: each row lies in the 2-dimensional complement of $(1,1,1)$, so $3\times2 = 6$. Rank–nullity: $M \mapsto M(1,1,1)$ goes from a 9-dimensional space onto $\mathbb R^3$, so the kernel has dimension $9 - 3 = 6$ ✓.`],
[4, R`Prove that for an $m\times n$ matrix, the following are equivalent: (a) $A\mathbf x = \mathbf b$ is solvable for every $\mathbf b$; (b) $\operatorname{rank}A = m$; (c) $\operatorname{Null}(A^{\mathsf T}) = \{\mathbf 0\}$.`, R`(a)$\iff$(b) is about $\operatorname{Col}(A) = \mathbb R^m$. For (c) use complements.`, R`(a) says $\operatorname{Col}(A) = \mathbb R^m$, which is $\dim\operatorname{Col}(A) = m$, i.e. (b). By complements, $\dim\operatorname{Null}(A^{\mathsf T}) = m - \operatorname{rank}A$, which is 0 exactly when $\operatorname{rank}A = m$: (b)$\iff$(c). Equivalently, by Fredholm, every $\mathbf b$ passes the test exactly when there is no nonzero $\mathbf y$ to test against.`]
  ]
});
}
