{
COURSE.push({
  id: 'c7', num: '7', title: 'SVD and low-rank structure', blurb: 'Every matrix is a rotation, a stretch and a rotation. Singular values, the best low-rank approximation, parameter counting, and why LoRA works.',
  lessons: [
    { id: 'l1', lv: 2, title: 'A matrix stretches some directions', goal: 'Find directions a matrix only stretches, and read the stretch factors.', b: [
      ['p', R`Take $A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Most vectors get turned as well as stretched. But $[1, 1] \mapsto [3, 3]$: same direction, 3 times longer. And $[1, -1] \mapsto [1, -1]$: unchanged. These two perpendicular directions describe the whole matrix.`],
      ['an', R`Pull a sheet of rubber along one diagonal with force 3 and along the other with force 1. Draw a circle on it first: afterwards it is an ellipse whose long axis is the strong diagonal.`],
      ['rule', 'The picture', R`Every matrix maps the unit circle (or sphere) to an ellipse (or ellipsoid, possibly flattened). The lengths of its semi-axes are the <b>singular values</b> $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$.`],
      ['viz', 'svd2', 'Drag the two column tips. The dashed circle maps to the blue ellipse; the green axes have lengths σ₁ and σ₂. Try the Rank 1 preset.', { A: [[2, 1], [1, 2]] }],
      ['ex', 'Check the two directions', R`Apply $A$ to $[1, 1]$ and $[1, -1]$.`, [
        R`$A[1, 1] = [2 + 1, 1 + 2] = [3, 3] = 3\,[1, 1]$.`,
        R`$A[1, -1] = [2 - 1, 1 - 2] = [1, -1]$.`,
        R`Stretches $3$ and $1$: $\sigma_1 = 3$, $\sigma_2 = 1$ ✓ (this $A$ is symmetric with positive eigenvalues, so they coincide with its eigenvalues).`]],
      ['trap', R`Expecting singular values to equal eigenvalues in general. They agree for symmetric matrices with nonnegative eigenvalues. A rotation has $|\text{eigenvalues}|$ that are complex or of size 1, while its singular values are all 1.`],
      ['ck', { k: 'num', q: R`$A = \begin{bmatrix} 3 & 0 \\ 0 & -2 \end{bmatrix}$. What is its smaller singular value?`, a: 2, hint: R`Singular values are stretch lengths, never negative.`, sol: R`It stretches $x$ by 3 and $y$ by 2 (and flips $y$). Singular values $3$ and $2$.`, miss: [[-2, R`A singular value is a length, so it is $|-2| = 2$; the flip goes into $U$ or $V$.`]] }]
    ]},
    { id: 'l2', lv: 2, title: 'The decomposition A = UΣVᵀ', goal: 'Read each factor of the SVD as rotate, stretch, rotate.', b: [
      ['p', R`The <b>singular value decomposition</b> writes any real matrix as $A = U\Sigma V^\top$. Read right to left: $V^\top$ rotates (or reflects) the input so the special directions line up with the axes; $\Sigma$ stretches each axis by a singular value; $U$ rotates the result into place.`],
      ['an', R`A photographer: turn the subject to face the camera ($V^\top$), zoom each axis ($\Sigma$), then tilt the frame ($U$). Any linear map is just these three moves.`],
      ['rule', 'SVD', R`$A$ ($m\times n$) $= U\Sigma V^\top$ with $U$ ($m\times m$) and $V$ ($n\times n$) orthogonal ($U^\top U = I$, $V^\top V = I$) and $\Sigma$ ($m\times n$) diagonal with $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$. Columns $\mathbf v_i$ are input directions, $\mathbf u_i$ output directions: $A\mathbf v_i = \sigma_i\mathbf u_i$. Equivalently $A = \sum_i \sigma_i\mathbf u_i\mathbf v_i^\top$. The number of nonzero $\sigma_i$ is the <b>rank</b>.`],
      ['ex', 'The SVD of the example', R`$A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, [
        R`$\mathbf v_1 = \mathbf u_1 = \tfrac{1}{\sqrt2}[1, 1]$, $\sigma_1 = 3$.`,
        R`$\mathbf v_2 = \mathbf u_2 = \tfrac{1}{\sqrt2}[1, -1]$, $\sigma_2 = 1$.`,
        R`Check one entry: $3\cdot\tfrac12\cdot1 + 1\cdot\tfrac12\cdot1 = 2 = A_{11}$ ✓, using $\sigma_1u_{11}v_{11} + \sigma_2u_{21}v_{21}$ summed over the two rank-1 pieces.`]],
      ['p', R`<pre class="code"><code>import numpy as np
A = np.array([[2., 1.], [1., 2.]])
U, S, Vt = np.linalg.svd(A)
print(S)                                   # [3. 1.]
print(np.allclose(U @ np.diag(S) @ Vt, A)) # True</code></pre>`],
      ['trap', R`Forgetting that NumPy and PyTorch return $V^\top$ (often named <code>Vt</code> or <code>Vh</code>), not $V$. Using it as $V$ silently transposes your input directions.`],
      ['ck', { k: 'choice', q: R`A $5\times3$ matrix has singular values $4, 2, 0$. What is its rank?`, o: [
        [R`2`, true, R`Two nonzero singular values.`],
        [R`3`, false, R`A zero singular value means one input direction is flattened.`],
        [R`5`, false, R`Rank is at most $\min(5, 3) = 3$, and one $\sigma$ is 0.`]],
        hint: R`Count the nonzero singular values.`, sol: R`Rank 2.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Computing singular values', goal: 'Get singular values as square roots of the eigenvalues of AᵀA.', b: [
      ['p', R`$A^\top A = V\Sigma^\top U^\top U\Sigma V^\top = V\Sigma^2V^\top$. So the eigenvalues of the symmetric matrix $A^\top A$ are the squared singular values, and its eigenvectors are the input directions $\mathbf v_i$.`],
      ['an', R`$A^\top A$ applies the stretch twice (out and back), so every stretch gets squared. Take square roots to undo it.`],
      ['rule', 'Recipe', R`1. Form $A^\top A$. 2. Find its eigenvalues $\lambda_i \ge 0$. 3. $\sigma_i = \sqrt{\lambda_i}$. For $2\times2$: $\lambda = \tfrac{\operatorname{tr}}{2} \pm \sqrt{\left(\tfrac{\operatorname{tr}}{2}\right)^2 - \det}$.`],
      ['ex', 'A non-symmetric matrix', R`$A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$.`, [
        R`$A^\top A = \begin{bmatrix} 3 & 4 \\ 0 & 5 \end{bmatrix}\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix} = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$.`,
        R`Eigenvalues: $25 \pm 20$, i.e. $45$ and $5$.`,
        R`$\sigma_1 = \sqrt{45} \approx 6.708$, $\sigma_2 = \sqrt5 \approx 2.236$. Check: $\sigma_1\sigma_2 = 15 = |\det A|$ ✓.`]],
      ['trap', R`Taking square roots of the eigenvalues of $A$ itself. For non-symmetric $A$ those can be negative or complex. Always use $A^\top A$ (or $AA^\top$).`],
      ['ck', { k: 'num', q: R`Largest singular value of $\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$?`, a: 2, hint: R`$A^\top A = \begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix}$, eigenvalues 4 and 0.`, sol: R`$\sqrt4 = 2$; the other is 0, so the rank is 1.`, miss: [[4, R`That is the eigenvalue of $A^\top A$; take its square root.`]] }]
    ]},
    { id: 'l4', lv: 3, title: 'The best low-rank approximation', goal: 'Truncate an SVD to rank k and state the error it makes.', b: [
      ['p', R`Write $A = \sum_i \sigma_i\mathbf u_i\mathbf v_i^\top$: a sum of rank-1 layers, biggest first. Keep only the first $k$ layers and you get $A_k$. No other matrix of rank at most $k$ is closer to $A$.`],
      ['an', R`Describing a song with only the loudest few instruments. Dropping the quiet ones changes the sound a little; dropping the loud ones changes it a lot.`],
      ['rule', 'Eckart-Young', R`$A_k = \sum_{i=1}^{k}\sigma_i\mathbf u_i\mathbf v_i^\top$ minimises $\|A - B\|$ over all $B$ of rank $\le k$, in both the Frobenius norm (square root of the sum of squared entries) and the spectral norm. The errors are $$\|A - A_k\|_F = \sqrt{\textstyle\sum_{i>k}\sigma_i^2},\qquad \|A - A_k\|_2 = \sigma_{k+1}.$$`],
      ['viz', 'svd2', 'Press "Keep only σ₁". The ellipse collapses to the red segment: the best rank-1 picture of the matrix.', { A: [[2, 1], [1, 2]], rank1: true }],
      ['ex', 'Keep one direction', R`Rank-1 approximation of $A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, [
        R`$A_1 = 3\cdot\tfrac{1}{\sqrt2}[1, 1]^\top\tfrac{1}{\sqrt2}[1, 1] = \tfrac32\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$.`,
        R`$A_1 = \begin{bmatrix} 1.5 & 1.5 \\ 1.5 & 1.5 \end{bmatrix}$.`,
        R`Error $A - A_1 = \begin{bmatrix} 0.5 & -0.5 \\ -0.5 & 0.5 \end{bmatrix}$, Frobenius norm $\sqrt{4\cdot0.25} = 1 = \sigma_2$ ✓.`]],
      ['trap', R`Assuming the best approximation for squared error is the best for your task. Eckart-Young is about entrywise error. Compressing a network layer by SVD can hurt accuracy more than its small error suggests, which is why compressed models are usually fine-tuned afterwards.`],
      ['ck', { k: 'num', q: R`A matrix has singular values $5, 3, 1$. Frobenius error of its best rank-1 approximation, to 3 decimals?`, a: Math.sqrt(10), hint: R`$\sqrt{3^2 + 1^2}$.`, sol: R`$\sqrt{9 + 1} = \sqrt{10} \approx 3.162$.`, miss: [[4, R`Square, add, then take the root: $\sqrt{10}$, not $3 + 1$.`], [3, R`That is the spectral-norm error $\sigma_2$. The Frobenius error includes $\sigma_3$ too.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'Rank and parameter counts', goal: 'Count the parameters of a low-rank factorisation and the savings it gives.', b: [
      ['p', R`A rank-$r$ matrix of shape $m\times n$ can be stored as two thin factors, $B$ ($m\times r$) and $C$ ($r\times n$), with $BC$ equal to it. That needs $r(m + n)$ numbers instead of $mn$.`],
      ['an', R`A spreadsheet where every row is a mix of the same few template rows. You only need to store the templates and each row's mixing amounts.`],
      ['rule', 'Counting', R`Full: $mn$. Rank $r$: $r(m + n)$. Saving when $r \ll \min(m, n)$. Also, $(BC)\mathbf x = B(C\mathbf x)$ costs $2r(m + n)$ FLOPs instead of $2mn$.`],
      ['ex', 'A transformer-sized layer', R`$m = n = 4096$, rank $r = 8$.`, [
        R`Full: $4096^2 = 16{,}777{,}216$.`,
        R`Rank 8: $8(4096 + 4096) = 65{,}536$.`,
        R`Ratio $65{,}536/16{,}777{,}216 \approx 0.39\%$ ✓.`]],
      ['trap', R`Assuming trained weight matrices are low rank. Pretrained weights are usually close to full rank. What tends to be low rank is the <b>change</b> needed to adapt them to a new task, which is the bet LoRA makes.`],
      ['ck', { k: 'num', q: R`How many numbers store a rank-16 factorisation of a $1024\times4096$ matrix?`, a: 81920, hint: R`$r(m + n)$.`, sol: R`$16\cdot(1024 + 4096) = 16\cdot5120 = 81{,}920$.`, miss: [[67108864, R`That is $16\cdot1024\cdot4096$. Factors need $r(m + n)$, not $rmn$.`]] }]
    ]},
    { id: 'l6', lv: 4, title: 'LoRA: learning a low-rank update', goal: 'Write the LoRA forward pass, count its trainable parameters, and explain its initialisation.', b: [
      ['p', R`<b>LoRA</b> (Low-Rank Adaptation) fine-tunes a big model by freezing each weight $W_0$ and learning a low-rank update $\Delta W = BA$. Only $A$ and $B$ are trained. It does not compute any SVD of $W_0$; it simply restricts the update to rank $r$.`],
      ['an', R`Instead of repainting a whole mural, you add a thin transparent overlay with a few broad brush strokes. The mural (pretrained weights) stays intact; the overlay is cheap to store and can be swapped per task.`],
      ['rule', 'LoRA', R`$$\mathbf h = W_0\mathbf x + \frac{\alpha}{r}BA\mathbf x,$$ with $A$ ($r\times n$) initialised randomly and $B$ ($m\times r$) initialised to <b>zero</b>, so training starts exactly at the pretrained model. $\alpha$ is a scaling constant. After training, $W = W_0 + \tfrac{\alpha}{r}BA$ can be merged, so inference costs nothing extra. QLoRA additionally stores $W_0$ in 4-bit precision.`],
      ['ex', 'Trainable fraction', R`A layer with $m = n = 4096$ and $r = 8$.`, [
        R`Trainable: $r(m + n) = 65{,}536$.`,
        R`Frozen: $16{,}777{,}216$.`,
        R`About $0.39\%$ trainable ✓, and optimizer state (e.g. Adam's two moments) is needed only for that $0.39\%$.`]],
      ['trap', R`Initialising both $A$ and $B$ randomly. Then $BA \neq 0$ at the start and the model begins already perturbed away from the pretrained weights. Zero $B$ makes the start exact while still letting gradients reach $B$ (because $A$ is nonzero).`],
      ['ck', { k: 'choice', q: R`Why is $B$ (not both factors) initialised to zero in LoRA?`, o: [
        [R`So $BA = 0$ at the start, yet $\partial L/\partial B = \mathbf g(A\mathbf x)^\top \neq 0$ lets learning begin.`, true, R`Exactly. If $A$ were also zero, both gradients would vanish.`],
        [R`To save memory.`, false, R`Zero entries take as much memory as any other value.`],
        [R`Because $B$ is larger than $A$.`, false, R`Both are thin; the reason is the starting point and gradient flow.`]],
        hint: R`What does $BA$ equal at the start, and can gradients still flow?`, sol: R`$B = 0$ gives $\Delta W = 0$ initially. The gradient for $B$ is (upstream) times $(A\mathbf x)^\top$, which is nonzero because $A$ is random. If both were zero, neither would ever move.` }],
      ['ck', { k: 'num', q: R`LoRA with $r = 4$ on a $768\times3072$ layer. How many trainable parameters?`, a: 15360, hint: R`$r(m + n)$.`, sol: R`$4\cdot(768 + 3072) = 4\cdot3840 = 15{,}360$.` }]
    ]},
    { id: 'l7', lv: 4, title: 'SVD in the wild', goal: 'Use singular values to read conditioning, the spectral norm and PCA.', b: [
      ['p', R`Singular values summarise a matrix's behaviour in a few numbers, and several research tools are just "look at the SVD".`],
      ['rule', 'Four uses', R`• <b>Spectral norm</b> $\|A\|_2 = \sigma_1$: the most any input can be stretched. Spectral normalisation divides $W$ by $\sigma_1$ to control how fast a network's output can change (its Lipschitz constant), used in GANs.<br>• <b>Condition number</b> $\kappa = \sigma_1/\sigma_{\min}$: how much relative error in the input can be amplified. Large $\kappa$ means ill-conditioned: solving is unstable, and gradient descent on a quadratic with Hessian condition number $\kappa$ needs on the order of $\kappa$ steps.<br>• <b>Pseudo-inverse</b> $A^+ = V\Sigma^+U^\top$ (invert nonzero $\sigma_i$): gives least-squares solutions.<br>• <b>PCA</b>: for centred data $X$, the right singular vectors are the principal directions and $\sigma_i^2/(N - 1)$ are the variances along them.`],
      ['an', R`$\sigma_1$ is the strongest pull on the rubber sheet and $\sigma_{\min}$ the weakest. If one pull is a thousand times the other, tiny wobbles in the weak direction get lost in rounding: that ratio is the condition number.`],
      ['ex', 'Conditioning', R`$A = \operatorname{diag}(10, 0.1)$.`, [
        R`$\sigma_1 = 10$, $\sigma_2 = 0.1$.`,
        R`$\kappa = 100$.`,
        R`A 1% error in the $y$-component of $\mathbf b$ can become a 100× larger relative error in the solution ✓.`]],
      ['trap', R`Reading a tiny singular value as exactly zero, or vice versa. In floating point, "rank" means "number of $\sigma_i$ above a tolerance" (NumPy uses about $\sigma_1\max(m, n)\varepsilon$). Numerical rank is a choice, not a fact.`],
      ['ck', { k: 'num', q: R`Condition number of $\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$ (singular values $\sqrt{45}$ and $\sqrt5$)?`, a: 3, hint: R`$\sqrt{45}/\sqrt5$.`, sol: R`$\sqrt{45/5} = \sqrt9 = 3$.`, miss: [[9, R`That is $\sigma_1^2/\sigma_2^2$, the condition number of $A^\top A$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Singular values of $\operatorname{diag}(4, -1, 0)$, and its rank.`, R`Absolute values of the diagonal, sorted.`, R`$4, 1, 0$; rank 2.`],
    [2, R`Singular values of $\begin{bmatrix} 0 & 2 \\ 0 & 0 \end{bmatrix}$.`, R`Compute $A^\top A$.`, R`$A^\top A = \begin{bmatrix} 0 & 0 \\ 0 & 4 \end{bmatrix}$, so $\sigma = 2, 0$. It maps $[0, 1]$ to $[2, 0]$ and flattens $[1, 0]$.`],
    [2, R`Show that an orthogonal matrix $Q$ has all singular values equal to 1.`, R`$Q^\top Q = I$.`, R`$Q^\top Q = I$ has all eigenvalues 1, so every $\sigma_i = 1$: rotations and reflections preserve lengths.`],
    [2, R`Write $\begin{bmatrix} 2 & 4 \\ 1 & 2 \end{bmatrix}$ as an outer product $\mathbf u\mathbf v^\top$ and give its nonzero singular value.`, R`Column 2 is twice column 1.`, R`$[2, 1]^\top[1, 2]$. $\sigma_1 = \|\mathbf u\|\,\|\mathbf v\| = \sqrt5\cdot\sqrt5 = 5$.`],
    [3, R`Prove $\|A\mathbf x\| \le \sigma_1\|\mathbf x\|$.`, R`Write $\mathbf x$ in the $\mathbf v_i$ basis.`, R`$\mathbf x = \sum c_i\mathbf v_i$, so $A\mathbf x = \sum c_i\sigma_i\mathbf u_i$ and $\|A\mathbf x\|^2 = \sum c_i^2\sigma_i^2 \le \sigma_1^2\sum c_i^2 = \sigma_1^2\|\mathbf x\|^2$.`],
    [3, R`A $1000\times1000$ matrix has singular values $\sigma_i = 1/i$. What fraction of $\|A\|_F^2$ does the rank-10 approximation keep?`, R`$\sum 1/i^2$ converges to $\pi^2/6$.`, R`$\sum_{i\le10}1/i^2 \approx 1.5498$ versus $\sum_{i\le1000}1/i^2 \approx 1.6439$: about $94\%$ of the squared Frobenius norm with 1% of the rank.`],
    [3, R`Why do people plot the singular values of a trained LoRA update $BA$?`, R`What is its maximum rank?`, R`$\operatorname{rank}(BA) \le r$. The spectrum shows how many directions the adaptation actually uses; if only a few $\sigma_i$ are large, a smaller $r$ would do.`],
    [4, R`Show that $\|A\|_F^2 = \sum_i\sigma_i^2$.`, R`$\|A\|_F^2 = \operatorname{tr}(A^\top A)$.`, R`$\operatorname{tr}(A^\top A) = \operatorname{tr}(V\Sigma^\top\Sigma V^\top) = \operatorname{tr}(\Sigma^\top\Sigma V^\top V) = \sum\sigma_i^2$, using the cyclic property of the trace.`],
    [4, R`Gradient descent on $f(\mathbf x) = \tfrac12\mathbf x^\top H\mathbf x$ with $H = \operatorname{diag}(100, 1)$. What is the largest stable learning rate, and how fast does the slow direction converge at that rate?`, R`Per direction, the factor is $1 - \eta\lambda_i$.`, R`Need $|1 - 100\eta| \lt 1$, so $\eta \lt 0.02$. At $\eta$ just below $0.02$, the slow direction shrinks by $1 - 0.02 = 0.98$ per step, needing about 115 steps per factor of 10. The condition number $\kappa = 100$ sets the pace, which is why preconditioners and Adam help.`]
  ]
});
}
