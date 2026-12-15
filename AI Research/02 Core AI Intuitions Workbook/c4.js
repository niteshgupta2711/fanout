{
COURSE.push({
  id: 'c4', num: '4', title: 'L1 versus L2 norms', blurb: 'Two ways to measure size and distance, their shapes and derivatives, why L1 makes weights exactly zero while L2 only shrinks them, robust losses, and the norms inside clipping, weight decay and RMSNorm.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Two ways to measure size', goal: 'Compute the L1 and L2 norms of a vector.', b: [
      ['p', R`How big is the vector $[3, 4]$? Add the absolute entries and you get the <b>L1 norm</b>, $7$. Take the straight-line length and you get the <b>L2 norm</b>, $5$. Both are legitimate sizes; they weigh entries differently.`],
      ['an', R`In a city laid out in blocks, a taxi drives 3 blocks east and 4 north: 7 blocks (L1, "Manhattan" distance). A crow flies straight: 5 blocks (L2, Euclidean).`],
      ['rule', 'L1 and L2 norms', R`$$\|\mathbf x\|_1 = \sum_i |x_i|,\qquad \|\mathbf x\|_2 = \sqrt{\sum_i x_i^2}.$$ Both are 0 only for the zero vector, scale with $|c|$ ($\|c\mathbf x\| = |c|\,\|\mathbf x\|$), and satisfy the triangle inequality.`],
      ['viz', 'norms', 'Drag the point. The diamond (L1), circle (L2) and square (L∞) all pass through it. On an axis they coincide.', { p: [3, 4] }],
      ['p', R`<pre class="code"><code>import math
for x in ([3, 4], [3, -4], [5, 0]):
    l1 = sum(abs(v) for v in x)
    l2 = math.sqrt(sum(v * v for v in x))
    print(x, l1, l2)      # 7 5.0 / 7 5.0 / 5 5.0</code></pre>`],
      ['ex', 'A three-entry vector', R`Norms of $[1, -2, 2]$.`, [
        R`L1: $1 + 2 + 2 = 5$.`,
        R`L2: $\sqrt{1 + 4 + 4} = 3$.`,
        R`L1 $\ge$ L2 ✓, as always.`]],
      ['trap', R`Forgetting the absolute values in L1. Without them $[3, -4]$ would have "size" $-1$. Sizes are never negative.`],
      ['ck', { k: 'num', q: R`L1 norm of $[-2, 0, 5, -1]$?`, a: 8, hint: R`Add absolute values.`, sol: R`$2 + 0 + 5 + 1 = 8$.`, miss: [[2, R`Take absolute values before adding.`]] }],
      ['ck', { k: 'num', q: R`L2 norm of $[-2, 0, 5, -1]$, to 3 decimals?`, a: Math.sqrt(30), hint: R`$4 + 0 + 25 + 1$.`, sol: R`$\sqrt{30} \approx 5.477$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Distance is the norm of a difference', goal: 'Compute L1 and L2 distances between two vectors.', b: [
      ['p', R`Every norm gives a distance: subtract the vectors, then measure the difference. The same two points can be "7 apart" or "5 apart" depending on the rule.`],
      ['an', R`Two addresses in the city: the taxi fare (L1) and the crow's flight (L2) measure the same trip differently.`],
      ['rule', 'Distance', R`$d_1(\mathbf a, \mathbf b) = \|\mathbf a - \mathbf b\|_1$, $\quad d_2(\mathbf a, \mathbf b) = \|\mathbf a - \mathbf b\|_2$.`],
      ['ex', 'From [1, 2] to [4, 6]', R`Find both distances.`, [
        R`Difference: $[3, 4]$.`,
        R`L1: $7$. L2: $5$.`,
        R`Same as the norms of $[3, 4]$ ✓.`]],
      ['trap', R`Comparing an L1 distance with an L2 distance. A nearest-neighbour search that mixes them, or a threshold tuned for one and used with the other, gives meaningless results.`],
      ['ck', { k: 'num', q: R`L1 distance between $[0, 0, 0]$ and $[1, -1, 2]$?`, a: 4, hint: R`$1 + 1 + 2$.`, sol: R`$4$. (L2 would be $\sqrt6 \approx 2.449$.)`, miss: [[2, R`Absolute values: $|-1| = 1$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Unit balls and the Lp family', goal: 'Picture the set of vectors of size 1 under L1, L2 and L-infinity.', b: [
      ['p', R`The set of all vectors with norm 1 is the <b>unit ball</b>'s boundary. Its shape tells you how the norm thinks. L2 gives a circle (every direction treated equally). L1 gives a diamond with sharp corners on the axes. The max norm $L_\infty$ gives a square.`],
      ['an', R`A budget of "1 unit of size". L1 says spending it all on one coordinate is as cheap as any split: the diamond's corners. L2 says splitting evenly lets you go furthest diagonally: the round circle.`],
      ['rule', 'The Lp family', R`$$\|\mathbf x\|_p = \Big(\sum_i |x_i|^p\Big)^{1/p},\quad p \ge 1,\qquad \|\mathbf x\|_\infty = \max_i |x_i|.$$ $p = 1$: diamond; $p = 2$: circle; $p \to \infty$: square. For $p \lt 1$ the formula is not a norm (the "ball" is not convex).`],
      ['viz', 'norms', 'Try the Diagonal preset: L1 is biggest relative to L2 there. On an axis all three agree.', { p: [2, 2] }],
      ['ex', 'Norms of [2, 2]', R`Compute $L_1$, $L_2$, $L_\infty$.`, [
        R`$L_1 = 4$.`,
        R`$L_2 = \sqrt8 \approx 2.83$.`,
        R`$L_\infty = 2$ ✓: $L_\infty \le L_2 \le L_1$.`]],
      ['trap', R`Thinking "the circle is the only real ball". All three are valid, and which one you use as a constraint or penalty changes the solutions you get (lesson 6).`],
      ['ck', { k: 'num', q: R`$\|[3, -7, 5]\|_\infty$?`, a: 7, hint: R`Largest absolute entry.`, sol: R`$\max(3, 7, 5) = 7$.`, miss: [[5, R`Absolute values: $|-7| = 7$ is the largest.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Squared L2 versus L2', goal: 'Tell the squared L2 penalty from the L2 norm, and differentiate both.', b: [
      ['p', R`Regularisation usually adds the <b>squared</b> L2 norm, $\|\mathbf w\|_2^2 = \sum_i w_i^2$, not the norm itself. Squaring removes the square root, which makes the derivative simple: each weight contributes $2w_i$.`],
      ['an', R`A spring attached to each weight, pulling it toward zero. The further out it is, the harder the spring pulls: the pull is proportional to the distance.`],
      ['rule', 'Derivatives', R`$\dfrac{\partial}{\partial w_i}\|\mathbf w\|_2^2 = 2w_i$, so $\nabla\|\mathbf w\|_2^2 = 2\mathbf w$.<br>$\nabla\|\mathbf w\|_2 = \mathbf w/\|\mathbf w\|_2$ (undefined at $\mathbf 0$): a unit vector, the same size wherever you are.`],
      ['ex', 'Penalty and pull', R`$\mathbf w = [3, 4]$, penalty $\lambda\|\mathbf w\|_2^2$ with $\lambda = 0.1$.`, [
        R`Penalty: $0.1\cdot25 = 2.5$ (not $0.1\cdot5$).`,
        R`Its gradient: $0.2\,\mathbf w = [0.6, 0.8]$.`,
        R`A gradient step subtracts $\eta[0.6, 0.8]$: every weight shrinks in proportion to its size ✓.`]],
      ['trap', R`Reporting $\|[3, 4]\|_2^2 = 5$. The squared norm is $25$; the norm is $5$. Papers write $\|\mathbf w\|^2$ and mean the squared one.`],
      ['ck', { k: 'num', q: R`Derivative of $w^2$ with respect to $w$ at $w = -1.5$?`, a: -3, hint: R`$2w$.`, sol: R`$2(-1.5) = -3$: the gradient points away from 0, so descent moves $w$ back toward 0.`, miss: [[3, R`Keep the sign: $2w$ with $w$ negative.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The slope of an absolute value', goal: 'Differentiate the L1 penalty and handle the kink at zero.', b: [
      ['p', R`$|w|$ has slope $+1$ for $w > 0$ and $-1$ for $w \lt 0$. At $w = 0$ there is a corner and no ordinary derivative. In practice any value in $[-1, 1]$ is allowed there (a <b>subgradient</b>); frameworks use $0$.`],
      ['an', R`A constant headwind toward the origin. Unlike the spring, it pushes just as hard on a weight of $0.01$ as on a weight of $100$.`],
      ['rule', 'Gradient of L1', R`$$\frac{\partial}{\partial w_i}\|\mathbf w\|_1 = \operatorname{sign}(w_i)\quad(w_i \neq 0),$$ and any value in $[-1, 1]$ at $w_i = 0$.`],
      ['viz', 'fnplot', 'Slide x through 0: the slope of |x| jumps from −1 to +1.', { f: 'abs', mode: 'tangent', x: 1, xr: [-3, 3], yr: [-1, 3], xs: 1 }],
      ['ex', 'L1 gradient of a vector', R`$\mathbf w = [3, -0.01, 0]$, penalty $\lambda\|\mathbf w\|_1$ with $\lambda = 0.1$.`, [
        R`Signs: $[1, -1, 0]$ (using 0 at 0).`,
        R`Gradient: $[0.1, -0.1, 0]$.`,
        R`The tiny weight $-0.01$ gets the same push as the large one ✓; it can reach 0.`]],
      ['trap', R`Assuming plain gradient descent on an L1 penalty lands exactly on 0. Each step jumps by $\eta\lambda$, so a weight near 0 hops back and forth across it. Exact zeros come from the proximal step of the next lesson.`],
      ['ck', { k: 'vec', q: R`Gradient of $\|\mathbf w\|_1$ at $\mathbf w = [-2, 5, -0.3]$.`, a: [-1, 1, -1], hint: R`Signs only.`, sol: R`$[-1, 1, -1]$.`, miss: [[[-2, 5, -0.3], R`That is the vector itself. L1's gradient keeps only the signs.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Why L1 gives exact zeros', goal: 'Solve the one-weight L1 and L2 problems and explain sparsity.', b: [
      ['p', R`Fit one weight to a target $a$ with a penalty. With L2 the answer shrinks toward 0 but never reaches it. With L1 it shrinks by a fixed amount and <b>stops at exactly 0</b> once $|a|$ is small. Across many weights, L1 therefore produces <b>sparse</b> solutions: many exact zeros.`],
      ['an', R`L2's spring pull fades as the weight nears 0, so it never quite arrives. L1's headwind stays constant, so a weak weight is blown all the way to 0 and held there. Geometrically, the L1 diamond's corners sit on the axes, and that is where the solution tends to touch.`],
      ['rule', 'One-weight solutions', R`$\min_w \tfrac12(w - a)^2 + \tfrac\lambda2 w^2 \ \Rightarrow\ w^* = \dfrac{a}{1 + \lambda}$ (shrink, never 0).<br>$\min_w \tfrac12(w - a)^2 + \lambda|w| \ \Rightarrow\ w^* = \operatorname{sign}(a)\max(|a| - \lambda, 0)$ (<b>soft-thresholding</b>).`],
      ['ex', 'Two targets, both penalties', R`$\lambda = 0.5$; targets $a = 2$ and $a = 0.3$.`, [
        R`L2: $2/1.5 \approx 1.33$ and $0.3/1.5 = 0.2$. Both nonzero.`,
        R`L1: $\max(2 - 0.5, 0) = 1.5$ and $\max(0.3 - 0.5, 0) = 0$.`,
        R`L1 zeroed the weak weight exactly ✓; L2 only shrank it.`]],
      ['trap', R`Expecting L1 to zero out every small weight in a neural network trained with SGD or Adam. Without proximal steps, weights hover near zero instead of equalling it. Exact sparsity needs proximal methods, thresholding, or pruning.`],
      ['ck', { k: 'num', q: R`Soft-thresholding with $\lambda = 1$: what is $w^*$ for $a = -2.5$?`, a: -1.5, hint: R`Shrink the size by 1, keep the sign.`, sol: R`$-\max(2.5 - 1, 0) = -1.5$.`, miss: [[1.5, R`Keep the sign of $a$.`], [-3.5, R`Shrink toward 0; do not push away.`]] }],
      ['ck', { k: 'num', q: R`L2 version, $\lambda = 1$, $a = -2.5$: what is $w^*$?`, a: -1.25, hint: R`$a/(1 + \lambda)$.`, sol: R`$-2.5/2 = -1.25$.` }]
    ]},
    { id: 'l7', lv: 3, title: 'MAE versus MSE: median versus mean', goal: 'Predict which constant minimises absolute or squared error, and why MAE resists outliers.', b: [
      ['p', R`The same choice appears in losses. Mean squared error (an L2 loss) is minimised by the <b>mean</b> of the targets; mean absolute error (L1) by the <b>median</b>. Squaring makes a large error count quadratically, so one outlier can drag an MSE fit a long way.`],
      ['an', R`Choosing a meeting spot for friends on a long street. Minimising total walking distance (L1) picks the middle friend's house. Minimising total squared distance (L2) picks the average position, which one friend living far away pulls toward them.`],
      ['rule', 'Constant predictions', R`$\arg\min_c\sum_i(y_i - c)^2 = \text{mean}$; $\ \arg\min_c\sum_i|y_i - c| = \text{median}$. The <b>Huber loss</b> is quadratic for small errors and linear for large ones (beyond $\delta$), combining smooth gradients near 0 with robustness to outliers.`],
      ['ex', 'One outlier', R`Targets $1, 2, 10$.`, [
        R`MSE's best constant: mean $13/3 \approx 4.33$.`,
        R`MAE's best constant: median $2$.`,
        R`The outlier 10 moved the MSE answer far from the bulk of the data ✓.`]],
      ['trap', R`Choosing MAE for regression and expecting smooth convergence. Its gradient is $\pm1$ regardless of how small the error is, so it keeps overshooting near the optimum unless the learning rate decays. Huber or smooth L1 fixes this.`],
      ['ck', { k: 'num', q: R`Targets $3, 4, 5, 100$. Best constant under MSE?`, a: 28, hint: R`Mean.`, sol: R`$112/4 = 28$. The median (any value between 4 and 5) is far more typical of the data.`, miss: [[4.5, R`That is the median, the MAE answer.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'Norms inside training', goal: 'Apply gradient clipping, decoupled weight decay and RMSNorm.', b: [
      ['p', R`Norms quietly run large-scale training. <b>Gradient clipping</b> caps the global L2 norm of the gradient to stop rare huge steps. <b>Weight decay</b> shrinks weights each step (chapter 8 of the math workbook explains why AdamW decouples it). <b>RMSNorm</b> rescales each token's activation vector by its root-mean-square, the L2 norm divided by $\sqrt n$.`],
      ['an', R`Clipping is a speed limiter: below the limit you drive as you like; above it, you keep your direction but slow to the limit.`],
      ['rule', 'Three formulas', R`• Clip by norm: if $\|\mathbf g\|_2 > c$, set $\mathbf g \leftarrow c\,\mathbf g/\|\mathbf g\|_2$ (direction kept).<br>• SGD with penalty $\tfrac\lambda2\|\mathbf w\|_2^2$: $\mathbf w \leftarrow (1 - \eta\lambda)\mathbf w - \eta\mathbf g$, i.e. weight decay.<br>• RMSNorm: $\operatorname{RMS}(\mathbf x) = \sqrt{\tfrac1n\sum x_i^2} = \|\mathbf x\|_2/\sqrt n$, output $\mathbf x/\operatorname{RMS}(\mathbf x)\odot\boldsymbol\gamma$ (a small $\varepsilon$ is added inside the root).`],
      ['ex', 'Clip a gradient', R`$\mathbf g = [6, 8]$, max norm $c = 5$.`, [
        R`$\|\mathbf g\|_2 = 10 > 5$.`,
        R`Scale by $5/10$: $[3, 4]$.`,
        R`Norm now $5$, direction unchanged ✓.`]],
      ['trap', R`Clipping each entry separately (clip by value) and expecting the same effect. Clipping $[6, 8]$ entrywise to $[-5, 5]$ gives $[5, 5]$, which changes the direction.`],
      ['ck', { k: 'vec', q: R`Clip $\mathbf g = [3, 4]$ to max norm $1$.`, a: [0.6, 0.8], hint: R`Divide by its norm, 5.`, sol: R`$[3, 4]/5 = [0.6, 0.8]$.`, miss: [[[1, 1], R`That is clipping by value; clipping by norm keeps the direction.`]] }],
      ['ck', { k: 'num', q: R`RMS of $\mathbf x = [3, 4]$ (no $\varepsilon$), to 3 decimals?`, a: Math.sqrt(12.5), hint: R`$\sqrt{(9 + 16)/2}$.`, sol: R`$\sqrt{12.5} \approx 3.536$; RMSNorm outputs $[0.849, 1.131]$ before $\boldsymbol\gamma$.`, miss: [[5, R`That is the L2 norm. RMS divides by $\sqrt n$ inside: $\sqrt{25/2}$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Inequalities between norms', goal: 'Bound one norm by another and use the bounds to reason about high-dimensional vectors.', b: [
      ['p', R`Norms of the same vector are tied together by simple inequalities. In $n$ dimensions they can differ by factors involving $n$, which matters when $n$ is in the thousands.`],
      ['an', R`Measuring a box by its longest side, its diagonal, or the sum of its sides. The three never disagree wildly for a small box, but for a box with thousands of sides the sum can be much larger than the diagonal.`],
      ['rule', 'Chain of inequalities', R`For $\mathbf x \in \mathbb R^n$: $$\|\mathbf x\|_\infty \le \|\mathbf x\|_2 \le \|\mathbf x\|_1 \le \sqrt n\,\|\mathbf x\|_2 \le n\,\|\mathbf x\|_\infty.$$ $\|\mathbf x\|_1 = \sqrt n\|\mathbf x\|_2$ when all $|x_i|$ are equal (dense vectors); $\|\mathbf x\|_1 = \|\mathbf x\|_2$ when only one entry is nonzero (maximally sparse). So the ratio $\|\mathbf x\|_1/\|\mathbf x\|_2$, between 1 and $\sqrt n$, is a measure of how spread out a vector is.`],
      ['ex', 'Dense versus sparse', R`In $n = 100$: $\mathbf a$ has all entries $0.1$; $\mathbf b$ has a single entry $1$.`, [
        R`$\|\mathbf a\|_2 = \sqrt{100\cdot0.01} = 1$; $\|\mathbf a\|_1 = 10$. Ratio $10 = \sqrt{100}$.`,
        R`$\|\mathbf b\|_2 = 1$; $\|\mathbf b\|_1 = 1$. Ratio $1$.`,
        R`Same L2 size, L1 sizes 10× apart ✓: L1 penalises spread-out weights more.`]],
      ['trap', R`Reading $\|\mathbf x\|_1 \le \sqrt n\,\|\mathbf x\|_2$ as "L1 is about $\sqrt n$ times L2". That only holds for dense vectors; for sparse ones they are nearly equal.`],
      ['ck', { k: 'num', q: R`A vector in $\mathbb R^{16}$ has $\|\mathbf x\|_2 = 3$. What is the largest possible $\|\mathbf x\|_1$?`, a: 12, hint: R`$\sqrt n\,\|\mathbf x\|_2$.`, sol: R`$\sqrt{16}\cdot3 = 12$, reached when all 16 entries have size $0.75$.`, miss: [[48, R`The factor is $\sqrt n = 4$, not $n = 16$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Compute $\|\mathbf x\|_1$, $\|\mathbf x\|_2$, $\|\mathbf x\|_\infty$ for $\mathbf x = [1, -1, 1, -1]$.`, R`All entries have size 1.`, R`$4$, $2$, $1$.`],
    [1, R`L1 and L2 distances between $[2, 2]$ and $[-1, 6]$.`, R`Difference $[3, -4]$.`, R`L1 $= 7$, L2 $= 5$.`],
    [2, R`Gradient of $\lambda\|\mathbf w\|_2^2$ and of $\lambda\|\mathbf w\|_1$ at $\mathbf w = [0.5, -2]$ with $\lambda = 0.1$.`, R`$2\lambda\mathbf w$ and $\lambda\operatorname{sign}(\mathbf w)$.`, R`L2: $[0.1, -0.4]$. L1: $[0.1, -0.1]$. L2 pushes the big weight harder; L1 pushes both equally.`],
    [2, R`Soft-threshold the vector $[0.2, -1.5, 3, -0.05]$ with $\lambda = 0.5$.`, R`Entrywise $\operatorname{sign}(a)\max(|a| - 0.5, 0)$.`, R`$[0, -1, 2.5, 0]$: two exact zeros.`],
    [2, R`Which constant minimises $\sum|y_i - c|$ for $y = [1, 3, 8, 9]$? Is it unique?`, R`Even number of points.`, R`Any $c$ in $[3, 8]$ minimises it (total $13$): the median is not unique for an even count.`],
    [3, R`Show that one SGD step on $L(\mathbf w) + \tfrac\lambda2\|\mathbf w\|_2^2$ equals "decay then step": $\mathbf w \leftarrow (1 - \eta\lambda)\mathbf w - \eta\nabla L$.`, R`Gradient of the penalty is $\lambda\mathbf w$.`, R`$\mathbf w - \eta(\nabla L + \lambda\mathbf w) = (1 - \eta\lambda)\mathbf w - \eta\nabla L$.`],
    [3, R`Derive the soft-thresholding solution for $\min_w \tfrac12(w - a)^2 + \lambda|w|$ when $a > \lambda > 0$.`, R`Guess $w > 0$ and set the derivative to 0.`, R`For $w > 0$: $w - a + \lambda = 0 \Rightarrow w = a - \lambda > 0$, consistent. Checking $w \le 0$ gives a larger objective, so $w^* = a - \lambda$.`],
    [3, R`Huber loss with $\delta = 1$: $\tfrac12e^2$ for $|e| \le 1$, else $|e| - \tfrac12$. Give its value and derivative for errors $0.5$ and $3$.`, R`Use the right branch.`, R`$e = 0.5$: value $0.125$, derivative $0.5$. $e = 3$: value $2.5$, derivative $1$ (capped). Large errors get a bounded pull.`],
    [4, R`Prove $\|\mathbf x\|_1 \le \sqrt n\,\|\mathbf x\|_2$.`, R`Cauchy-Schwarz with the vector of signs.`, R`$\|\mathbf x\|_1 = \sum|x_i| = \mathbf s\cdot\mathbf x$ with $s_i = \operatorname{sign}(x_i)$, so $\le\|\mathbf s\|_2\|\mathbf x\|_2 \le \sqrt n\,\|\mathbf x\|_2$.`],
    [4, R`Lasso regression minimises $\tfrac12\|X\mathbf w - \mathbf y\|_2^2 + \lambda\|\mathbf w\|_1$. Show that when the columns of $X$ are orthonormal ($X^\top X = I$), the solution is soft-thresholding of the least-squares solution $\hat{\mathbf w} = X^\top\mathbf y$, entry by entry. What does ridge ($\tfrac\lambda2\|\mathbf w\|_2^2$) give instead?`, R`Expand the square using $X^\top X = I$; the problem splits into one-weight problems.`, R`$\tfrac12\|X\mathbf w - \mathbf y\|^2 = \tfrac12\|\mathbf w\|^2 - \mathbf w\cdot\hat{\mathbf w} + \text{const} = \tfrac12\|\mathbf w - \hat{\mathbf w}\|^2 + \text{const}$. So each $w_i$ solves $\min \tfrac12(w_i - \hat w_i)^2 + \lambda|w_i|$, giving $w_i^* = \operatorname{sign}(\hat w_i)\max(|\hat w_i| - \lambda, 0)$: small coefficients become exactly 0. Ridge gives $w_i^* = \hat w_i/(1 + \lambda)$: every coefficient shrinks, none vanish.`]
  ]
});
}
