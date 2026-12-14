{
COURSE.push({
  id: 'c5', num: '5', title: 'Eigenvalues at work: dynamics, data and computation', blurb: 'Beyond the notes: long-run behaviour, Markov chains and PageRank, power iteration, the Rayleigh quotient, PCA, gradient descent and Hessians, the matrix exponential, Jordan form, how software really computes eigenvalues, spectral clustering and the step to the SVD.',
  lessons: [
    { id: 'l1', lv: 2, title: 'Long-run behaviour: the dominant eigenvalue wins', goal: 'Predict what A^k x looks like for large k from the eigenvalues of A.', b: [
      ['p', R`Write the start vector in eigen-coordinates, $\mathbf x=c_1\mathbf v_1+\dots+c_n\mathbf v_n$. Then $A^k\mathbf x=c_1\lambda_1^k\mathbf v_1+\dots+c_n\lambda_n^k\mathbf v_n$. Powers of the eigenvalue largest in size grow fastest (or shrink slowest), so after many steps that term dominates: $A^k\mathbf x$ lines up with its eigenvector and grows by about $|\lambda_1|$ per step.`],
      ['an', R`A race where every runner's speed is multiplied by a fixed factor each lap. After a few laps the runner with the biggest factor is so far ahead that the field looks like a single runner.`],
      ['rule', 'Spectral radius', R`The <b>spectral radius</b> is $\rho(A)=\max_i|\lambda_i|$. If $\rho(A)\lt1$ then $A^k\to0$ (true for every square matrix); if $\rho(A)>1$ some starting vectors blow up. A linear recurrence $\mathbf x_{k+1}=A\mathbf x_k$ is stable exactly when $\rho(A)\lt1$.`],
      ['viz', 'powers2d', 'Grow + shrink preset: eigenvalues 2 and 0.5. Step k up and watch the purple points swing onto the green line of the eigenvalue 2 while the length ratio settles at 2. Try Decay (both below 1) and Spiral (complex).', { m: [1.25, 0.75, 0.75, 1.25], x: [1, 0], k: 3 }],
      ['ex', 'Predict A¹⁰x', R`$A=\begin{bmatrix} 1.25 & 0.75 \\ 0.75 & 1.25 \end{bmatrix}$ has eigenpairs $(2,(1,1))$ and $(0.5,(1,-1))$. Predict $A^{10}(1,0)$.`, [
        R`$(1,0)=\tfrac12(1,1)+\tfrac12(1,-1)$.`,
        R`$A^{10}(1,0)=\tfrac12\cdot2^{10}(1,1)+\tfrac12\cdot0.5^{10}(1,-1)=512(1,1)+\tfrac1{2048}(1,-1)$.`,
        R`So $A^{10}(1,0)\approx(512.0005,\ 511.9995)$: essentially along $(1,1)$, as the dominant eigenvalue predicts.`]],
      ['p', R`<b>In machine learning.</b> Backpropagation through a recurrent network multiplies the gradient by (roughly) the same weight matrix at every time step. If $\rho>1$ gradients explode; if $\rho\lt1$ they vanish exponentially. This is the classic exploding/vanishing gradient problem, and it is why orthogonal initialisation (all $|\lambda|=1$), gradient clipping and gated units (LSTM, GRU) were invented.`],
      ['trap', R`Forgetting the coefficient. If the start vector has $c_1=0$, for example it lies exactly on another eigenvector, the dominant term never appears in exact arithmetic. (In floating point, rounding errors usually reintroduce it.)`],
      ['ck', { k: 'num', q: R`A $2\times2$ matrix has eigenvalues $0.5$ and $1.2$, and $\mathbf x$ has a nonzero component along the eigenvector for $1.2$. For large $k$, $\|A^{k+1}\mathbf x\|/\|A^k\mathbf x\|$ approaches what?`, a: 1.2, l: 'ratio',
        hint: R`The eigenvalue largest in size wins.`,
        sol: R`The $1.2^k$ term dominates, so each step multiplies the length by about $1.2$.`,
        miss: [[0.5, R`$0.5^k$ dies out; it is the other term that survives.`], [0.6, R`The ratio is the dominant eigenvalue itself, not a product.`]] }],
      ['ck', { k: 'choice', q: R`A linear recurrent network has recurrent matrix $W$ with $\rho(W)=0.8$. What happens to gradients sent back 100 time steps?`, o: [
        [R`They shrink roughly like $0.8^{100}$: they vanish`, true, R`$0.8^{100}\approx2\times10^{-10}$.`],
        [R`They explode`, false, R`That needs $\rho>1$.`],
        [R`They stay the same size`, false, R`Only $|\lambda|=1$ keeps the size.`]],
        hint: R`Raise $0.8$ to the 100th power.`,
        sol: R`Each step multiplies by at most about $0.8$, so after 100 steps the gradient is negligible.` }]
    ]},

    { id: 'l2', lv: 2, title: 'Markov chains and steady states', goal: 'Find the long-run distribution of a Markov chain as the eigenvector for λ = 1.', b: [
      ['p', R`A <b>Markov matrix</b> (column-stochastic) has nonnegative entries and every column sums to $1$. Entry $(i,j)$ is the probability of moving from state $j$ to state $i$. If $\mathbf x_k$ holds today's probabilities, tomorrow's are $\mathbf x_{k+1}=M\mathbf x_k$. Every Markov matrix has eigenvalue $1$ (its columns sum to 1, so $M^{\mathsf T}\mathbf 1=\mathbf 1$; see chapter 2), and every eigenvalue has $|\lambda|\le1$.`],
      ['an', R`Water in connected tanks with pipes that each move a fixed fraction per hour. Whatever the starting levels, they settle into the same proportions: the steady state.`],
      ['rule', 'Steady state', R`A <b>stationary distribution</b> $\boldsymbol\pi$ satisfies $$M\boldsymbol\pi=\boldsymbol\pi,\qquad\pi_i\ge0,\qquad\sum_i\pi_i=1.$$ If $M$ has positive entries, $\mathbf x_k\to\boldsymbol\pi$ from any start, with error shrinking like $|\lambda_2|^k$.`],
      ['viz', 'powers2d', 'Markov preset: start at (5, 0) = everyone sunny. The points slide along a straight line (the total stays 5) and settle on the green eigen-line of λ = 1 at (10/3, 5/3).', { m: [0.9, 0.2, 0.1, 0.8], x: [5, 0], k: 8 }],
      ['ex', 'Weather in the long run', R`Sunny stays sunny with probability $0.9$; rainy turns sunny with probability $0.2$. So $M=\begin{bmatrix} 0.9 & 0.2 \\ 0.1 & 0.8 \end{bmatrix}$ (state 1 sunny, state 2 rainy).`, [
        R`$M-I=\begin{bmatrix} -0.1 & 0.2 \\ 0.1 & -0.2 \end{bmatrix}$; the row $(-0.1,0.2)$ gives $\mathbf v=(2,1)$.`,
        R`Scale so the entries add to 1: $\boldsymbol\pi=(\tfrac23,\tfrac13)$. In the long run it is sunny two days in three.`,
        R`The other eigenvalue is $\operatorname{tr}M-1=0.7$, so the distance from steady state shrinks by $0.7$ each day ✓.`]],
      ['trap', R`Normalising the eigenvector to length 1. A probability vector must have entries that <b>add</b> to 1. Also mind the convention: with row-stochastic matrices (rows sum to 1, common in statistics) the steady state is a <b>left</b> eigenvector, $\boldsymbol\pi^{\mathsf T}P=\boldsymbol\pi^{\mathsf T}$.`],
      ['ck', { k: 'num', q: R`$M=\begin{bmatrix} 0.8 & 0.3 \\ 0.2 & 0.7 \end{bmatrix}$. Find $\pi_1$, the long-run probability of state 1.`, a: 0.6, l: 'π₁',
        hint: R`$M-I=\begin{bmatrix} -0.2 & 0.3 \\ 0.2 & -0.3 \end{bmatrix}$. Then scale the eigenvector to sum 1.`,
        sol: R`Eigenvector $(3,2)$, so $\boldsymbol\pi=(\tfrac35,\tfrac25)$ and $\pi_1=0.6$.`,
        miss: [[0.4, R`That is $\pi_2$. Check: $-0.2\pi_1+0.3\pi_2=0$ gives $\pi_1=1.5\pi_2$.`], [3 / Math.sqrt(13), R`You normalised to unit length. Probabilities must add to 1: divide by $3+2$.`]] }],
      ['ck', { k: 'num', q: R`Same $M$. What is its second eigenvalue (the factor by which the gap to steady state shrinks each step)?`, a: 0.5, l: 'λ₂',
        hint: R`The eigenvalues add to the trace, and one of them is 1.`,
        sol: R`$\operatorname{tr}M=1.5$, so $\lambda_2=1.5-1=0.5$.`,
        miss: [[1.5, R`$1.5$ is the trace; subtract the known eigenvalue $1$.`]] }]
    ]},

    { id: 'l3', lv: 3, title: 'PageRank: the eigenvector that ranked the web', goal: 'Build a link matrix, find its stationary vector, and explain why damping makes the ranking unique.', b: [
      ['p', R`Model a surfer who clicks a random link on each page. Page $j$ with $d_j$ out-links sends probability $1/d_j$ to each page it links to; that defines a column-stochastic link matrix $L$. The importance of a page is its long-run share of visits: the eigenvector $L\mathbf r=\mathbf r$. Real webs have dead ends and disconnected pieces, so Google used the damped matrix $G=\alpha L+\tfrac{1-\alpha}n\mathbf 1\mathbf 1^{\mathsf T}$ with $\alpha\approx0.85$: with probability $1-\alpha$ the surfer teleports to a random page.`],
      ['an', R`A popularity contest where your vote is worth more if you yourself are popular. A link from an important page passes on a lot of importance; a link from an obscure page passes on little. The self-consistent solution is an eigenvector.`],
      ['rule', 'Perron–Frobenius', R`If every entry of a square matrix is positive, its eigenvalue of largest size is real, positive and simple, and it has an eigenvector with all entries positive; every other eigenvalue is strictly smaller in size. For the Google matrix that eigenvalue is $1$, the ranking $\mathbf r$ is unique, and all other eigenvalues have $|\lambda|\le\alpha$, so power iteration converges like $\alpha^k$.`],
      ['ex', 'Three pages', R`Links: $1\to2$, $1\to3$, $2\to3$, $3\to1$. Find the ranking (take $\alpha=1$; this small web has no dead ends).`, [
        R`Columns: page 1 splits between 2 and 3: $(0,\tfrac12,\tfrac12)$. Page 2 sends all to 3: $(0,0,1)$. Page 3 sends all to 1: $(1,0,0)$. So $L=\begin{bmatrix} 0 & 0 & 1 \\ \tfrac12 & 0 & 0 \\ \tfrac12 & 1 & 0 \end{bmatrix}$.`,
        R`$L\mathbf r=\mathbf r$: $r_1=r_3$, $r_2=\tfrac12r_1$, $r_3=\tfrac12r_1+r_2=r_1$ ✓ consistent.`,
        R`Take $r_1=1$: $\mathbf r=(1,\tfrac12,1)$, then divide by $2.5$: $\mathbf r=(0.4,\ 0.2,\ 0.4)$.`,
        R`Pages 1 and 3 tie; page 2 gets only half of page 1's vote.`]],
      ['trap', R`Thinking a page ranks high because it has many <b>out</b>-links. Rank comes from <b>incoming</b> links, weighted by the rank of the pages they come from. Page 1 above links to two pages, yet page 3 earns the same rank from fewer, better-placed links.`],
      ['ck', { k: 'num', q: R`In the three-page example, what is the PageRank of page 2?`, a: 0.2, l: 'r₂',
        hint: R`Scale $(1,\tfrac12,1)$ to sum to 1.`,
        sol: R`$\tfrac12/2.5=0.2$.`,
        miss: [[0.5, R`$\tfrac12$ is before scaling; divide by the total $2.5$.`], [1 / 3, R`The pages are not equally ranked; solve $L\mathbf r=\mathbf r$.`]] }],
      ['ck', { k: 'choice', q: R`Why add the teleport (damping) term?`, o: [
        [R`It makes every entry positive, so Perron–Frobenius gives a unique positive ranking and fast convergence`, true, R`It also rescues the surfer from dead ends and disconnected pieces.`],
        [R`It makes the matrix symmetric`, false, R`$G$ is still not symmetric.`],
        [R`It removes the eigenvalue 1`, false, R`$G$ is still column-stochastic, so $1$ remains its top eigenvalue.`]],
        hint: R`What does a positive matrix guarantee?`,
        sol: R`A positive column-stochastic matrix has a simple eigenvalue $1$ with a positive eigenvector, and the rest are at most $\alpha$ in size.` }]
    ]},

    { id: 'l4', lv: 3, title: 'Power iteration', goal: 'Run power iteration, estimate the eigenvalue with a Rayleigh quotient, and predict its speed.', b: [
      ['p', R`Lesson 1 turned into an algorithm: start from a random vector, multiply by $A$ again and again, and rescale each time so the numbers stay finite. The direction converges to the dominant eigenvector. To read off the eigenvalue, use the <b>Rayleigh quotient</b> $R(\mathbf x)=\dfrac{\mathbf x^{\mathsf T}A\mathbf x}{\mathbf x^{\mathsf T}\mathbf x}$, which equals $\lambda$ exactly when $\mathbf x$ is an eigenvector.`],
      ['an', R`Passing a rumour through a crowd where one voice is louder than all the others. After a few rounds, only that voice's version survives.`],
      ['rule', 'Algorithm and speed', R`$$\mathbf x_{k+1}=\frac{A\mathbf x_k}{\|A\mathbf x_k\|},\qquad\lambda\approx R(\mathbf x_k).$$ The direction error shrinks like $|\lambda_2/\lambda_1|^k$ (for symmetric $A$ the Rayleigh quotient error like $|\lambda_2/\lambda_1|^{2k}$). It needs $|\lambda_1|>|\lambda_2|$.`],
      ['p', R`<pre class="code"><code>import numpy as np
def power_iteration(A, iters=100):
    x = np.random.randn(A.shape[0])
    for _ in range(iters):
        x = A @ x
        x /= np.linalg.norm(x)
    return x @ A @ x, x      # Rayleigh quotient, eigenvector</code></pre>`],
      ['ex', 'Three steps by hand', R`$A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ (eigenvalues $3,1$), start $\mathbf x_0=(1,0)$, skipping the rescaling.`, [
        R`$\mathbf x_1=(2,1)$, $\mathbf x_2=(5,4)$, $\mathbf x_3=(14,13)$: the entries approach each other, so the direction approaches $(1,1)$.`,
        R`Rayleigh quotient at $\mathbf x_3$: $A\mathbf x_3=(41,40)$, $\mathbf x_3^{\mathsf T}A\mathbf x_3=574+520=1094$, $\mathbf x_3^{\mathsf T}\mathbf x_3=365$.`,
        R`$1094/365\approx2.9973$, already close to $3$. The ratio $\lambda_2/\lambda_1=\tfrac13$ makes it fast.`]],
      ['p', R`<b>Where it runs today.</b> PageRank is computed this way. Spectral normalisation in GANs estimates each layer's largest singular value with one power-iteration step per training step. Inverse iteration, power iteration on $(A-\mu I)^{-1}$, finds the eigenvalue nearest any chosen $\mu$.`],
      ['trap', R`Expecting convergence when two eigenvalues tie in size, such as $1$ and $-1$, or a complex pair. The iterates then oscillate or rotate forever. Check that the gap $|\lambda_1|>|\lambda_2|$ exists, and expect slow convergence when the ratio is close to 1.`],
      ['ck', { k: 'num', q: R`Compute the Rayleigh quotient of $\mathbf x=(1,2)$ for $A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$.`, a: 2.8, l: 'R(x)',
        hint: R`$A\mathbf x=(4,5)$.`,
        sol: R`$\mathbf x^{\mathsf T}A\mathbf x=4+10=14$, $\mathbf x^{\mathsf T}\mathbf x=5$, so $R=2.8$, between the eigenvalues $1$ and $3$.`,
        miss: [[14, R`Divide by $\mathbf x^{\mathsf T}\mathbf x=5$.`]] }],
      ['ck', { k: 'num', q: R`A symmetric matrix has eigenvalues $10$, $9$ and $1$. By what factor does the direction error of power iteration shrink per step?`, a: 0.9, l: 'factor',
        hint: R`$|\lambda_2/\lambda_1|$.`,
        sol: R`$9/10=0.9$: slow, about 22 steps per decimal digit.`,
        miss: [[0.1, R`Use the second-largest eigenvalue, $9$, not the smallest.`]] }]
    ]},

    { id: 'l5', lv: 3, title: 'Eigenvalues as optimization: the Rayleigh quotient', goal: 'Find the largest and smallest values of xᵀAx on the unit sphere for symmetric A.', b: [
      ['p', R`For symmetric $A=QDQ^{\mathsf T}$ put $\mathbf y=Q^{\mathsf T}\mathbf x$. Then $R(\mathbf x)=\dfrac{\sum\lambda_iy_i^2}{\sum y_i^2}$, a weighted average of the eigenvalues with weights $y_i^2\ge0$. A weighted average cannot exceed its largest ingredient or fall below its smallest.`],
      ['an', R`Mixing paints of different brightness. However you mix them, the result is never brighter than the brightest paint; to reach that brightness, use only that paint, which means pointing $\mathbf x$ along the top eigenvector.`],
      ['rule', 'Rayleigh bounds', R`For symmetric $A$: $$\lambda_{\min}\le\frac{\mathbf x^{\mathsf T}A\mathbf x}{\mathbf x^{\mathsf T}\mathbf x}\le\lambda_{\max},$$ with equality at the corresponding eigenvectors. Equivalently, $\max_{\|\mathbf x\|=1}\mathbf x^{\mathsf T}A\mathbf x=\lambda_{\max}$. (Lagrange multipliers give the same: $\nabla(\mathbf x^{\mathsf T}A\mathbf x-\lambda\mathbf x^{\mathsf T}\mathbf x)=\mathbf 0\iff A\mathbf x=\lambda\mathbf x$.)`],
      ['ex', 'Maximise on the unit circle', R`Find the largest and smallest values of $2x^2+2xy+2y^2$ with $x^2+y^2=1$.`, [
        R`Matrix $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, eigenvalues $3$ and $1$.`,
        R`Maximum $3$ at $\pm\tfrac1{\sqrt2}(1,1)$: check $2\cdot\tfrac12+2\cdot\tfrac12+2\cdot\tfrac12=3$ ✓.`,
        R`Minimum $1$ at $\pm\tfrac1{\sqrt2}(1,-1)$: $1-1+1=1$ ✓.`]],
      ['p', R`<b>Uses.</b> The spectral norm $\|A\|_2=\max\|A\mathbf x\|/\|\mathbf x\|$ is $\sqrt{\lambda_{\max}(A^{\mathsf T}A)}$, by applying this to $A^{\mathsf T}A$. PCA (next lesson) maximises variance $\mathbf w^{\mathsf T}C\mathbf w$ over unit $\mathbf w$. The Courant–Fischer theorem extends the idea to every eigenvalue as a min–max.`],
      ['trap', R`Applying the bound to a non-symmetric matrix. For any square $M$, $\mathbf x^{\mathsf T}M\mathbf x$ only sees the symmetric part $\tfrac12(M+M^{\mathsf T})$ (chapter 4 practice), so the maximum is $\lambda_{\max}$ of that part, not of $M$.`],
      ['ck', { k: 'num', q: R`Find the maximum of $3x^2-4xy+3y^2$ on the unit circle.`, a: 5, l: 'maximum',
        hint: R`Matrix $\begin{bmatrix} 3 & -2 \\ -2 & 3 \end{bmatrix}$.`,
        sol: R`Eigenvalues $5$ and $1$; the maximum is $5$, at $\pm\tfrac1{\sqrt2}(1,-1)$.`,
        miss: [[3, R`$3$ is the value at $(1,0)$, not the maximum.`], [7, R`The off-diagonal entries are $-2$ (half of $-4$), giving eigenvalues $3\pm2$.`]] }],
      ['ck', { k: 'num', q: R`Same form. What is its minimum on the unit circle?`, a: 1, l: 'minimum',
        hint: R`The smallest eigenvalue.`,
        sol: R`$1$, at $\pm\tfrac1{\sqrt2}(1,1)$: $3\cdot\tfrac12-4\cdot\tfrac12+3\cdot\tfrac12=1$ ✓.`,
        miss: [[-1, R`The form is positive definite; its eigenvalues are $5$ and $1$.`]] }]
    ]},

    { id: 'l6', lv: 3, title: 'PCA: principal directions are eigenvectors', goal: 'Compute principal components from a covariance matrix and the share of variance each explains.', b: [
      ['p', R`Centre the data (subtract the mean of each feature) and stack the points as rows of $X$ ($n$ points, $d$ features). The covariance matrix $C=\tfrac1{n-1}X^{\mathsf T}X$ is symmetric and PSD. The variance of the data along a unit direction $\mathbf w$ is $\mathbf w^{\mathsf T}C\mathbf w$, so by the Rayleigh bound the direction of greatest variance is the top eigenvector of $C$. The next best direction perpendicular to it is the second eigenvector, and so on.`],
      ['an', R`Photographing a long loaf of bread. To show as much of it as possible, you shoot from the side, along its longest spread. PCA finds that side view automatically in any number of dimensions.`],
      ['rule', 'Principal components', R`$C=Q\Lambda Q^{\mathsf T}$ with $\lambda_1\ge\lambda_2\ge\dots\ge0$. The columns $\mathbf q_i$ are the principal directions; $\lambda_i$ is the variance along $\mathbf q_i$; the share explained by the first $k$ is $\dfrac{\lambda_1+\dots+\lambda_k}{\lambda_1+\dots+\lambda_d}$. Reduced data: $XQ_k$ (keep $k$ columns). Via the SVD $X=U\Sigma V^{\mathsf T}$: $Q=V$ and $\lambda_i=\sigma_i^2/(n-1)$.`],
      ['ex', 'Four points', R`Points $(-2,-1)$, $(-1,-2)$, $(1,2)$, $(2,1)$, already centred.`, [
        R`$\sum x^2=10$, $\sum y^2=10$, $\sum xy=2+2+2+2=8$. So $C=\tfrac13\begin{bmatrix} 10 & 8 \\ 8 & 10 \end{bmatrix}$.`,
        R`Eigenvalues $\tfrac{18}3=6$ with $(1,1)$ and $\tfrac23$ with $(1,-1)$.`,
        R`PC1 is the diagonal $(1,1)/\sqrt2$; it explains $\tfrac{6}{6+2/3}=0.9$ of the variance.`,
        R`Projecting onto PC1 keeps 90% of the spread with one number per point instead of two.`]],
      ['p', R`<pre class="code"><code>Xc = X - X.mean(axis=0)
C = Xc.T @ Xc / (len(X) - 1)
vals, vecs = np.linalg.eigh(C)          # ascending order for symmetric C
order = vals.argsort()[::-1]
vals, vecs = vals[order], vecs[:, order]
Z = Xc @ vecs[:, :k]                     # first k principal components</code></pre>`],
      ['trap', R`Skipping centring or scaling. Without centring, the top "direction" points at the mean, not along the spread. With features in different units (metres and grams), the large-unit feature dominates; standardise first if units are arbitrary.`],
      ['ck', { k: 'num', q: R`In the example, what fraction of the variance does PC1 explain?`, a: 0.9, l: 'fraction',
        hint: R`$\lambda_1/(\lambda_1+\lambda_2)$.`,
        sol: R`$6/(6+\tfrac23)=6/\tfrac{20}3=0.9$.`,
        miss: [[6, R`$6$ is the variance itself; divide by the total variance.`]] }],
      ['ck', { k: 'vec', q: R`Give the direction of PC1 for the data $(3,1)$, $(1,3)$, $(-3,-1)$, $(-1,-3)$. (Any nonzero multiple.)`, a: [1, 1], par: true,
        hint: R`$\sum x^2=\sum y^2=20$ and $\sum xy=12$.`,
        sol: R`$C=\tfrac13\begin{bmatrix} 20 & 12 \\ 12 & 20 \end{bmatrix}$, eigenvalues $\tfrac{32}3$ along $(1,1)$ and $\tfrac83$ along $(1,-1)$. PC1 is $(1,1)$.`,
        miss: [[[1, -1], R`That is the direction of least variance ($\tfrac83$).`]] }]
    ]},

    { id: 'l7', lv: 3, title: 'Gradient descent and the condition number', goal: 'Use Hessian eigenvalues to pick a stable learning rate and predict how fast gradient descent converges.', b: [
      ['p', R`Take the quadratic loss $f(\mathbf x)=\tfrac12\mathbf x^{\mathsf T}H\mathbf x-\mathbf b^{\mathsf T}\mathbf x$ with $H$ symmetric positive definite (its Hessian). Gradient descent is $\mathbf x_{k+1}=\mathbf x_k-\eta(H\mathbf x_k-\mathbf b)$. The error $\mathbf e_k=\mathbf x_k-\mathbf x^*$ obeys $\mathbf e_{k+1}=(I-\eta H)\mathbf e_k$: a matrix power again. Along eigenvector $\mathbf q_i$ the error is multiplied by $1-\eta\lambda_i$ each step.`],
      ['an', R`Rolling a ball down a long, narrow valley. Steep walls (large $\lambda$) force small steps or the ball bounces from wall to wall and flies out; the gentle valley floor (small $\lambda$) then takes forever. The ratio of steepnesses, the condition number, is what makes it slow.`],
      ['rule', 'Step size and rate', R`Converges $\iff|1-\eta\lambda_i|\lt1$ for all $i\iff0\lt\eta\lt\dfrac2{\lambda_{\max}}$. The best fixed step is $\eta=\dfrac2{\lambda_{\max}+\lambda_{\min}}$, giving error factor $\dfrac{\kappa-1}{\kappa+1}$ per step, where $\kappa=\lambda_{\max}/\lambda_{\min}$ is the <b>condition number</b>.`],
      ['viz', 'powers2d', 'Here the matrix is I − ηH for H = diag(10, 1) and η = 0.18: factors −0.8 and 0.82. The error zigzags across the steep direction while crawling along the shallow one. Edit the top-left entry to −1.1 (η too large) and watch it diverge.', { m: [-0.8, 0, 0, 0.82], x: [4, 4], k: 10 }],
      ['ex', 'A badly conditioned bowl', R`$H=\operatorname{diag}(10,1)$, so $\kappa=10$.`, [
        R`Stability: $\eta\lt2/10=0.2$.`,
        R`$\eta=0.1$: factors $1-1=0$ and $1-0.1=0.9$. The steep direction is solved in one step, the shallow one shrinks by only $0.9$.`,
        R`Best $\eta=2/11$: factors $-\tfrac9{11}$ and $\tfrac9{11}$, so the error shrinks by $\tfrac9{11}\approx0.82=\tfrac{\kappa-1}{\kappa+1}$ per step.`,
        R`Around 12 steps per decimal digit. With $\kappa=1000$ it would be over a thousand: this is why preconditioning, Newton's method and adaptive optimisers matter.`]],
      ['p', R`<b>In deep learning</b> the loss is not quadratic, but near a minimum its Hessian plays the role of $H$. The largest Hessian eigenvalue, the "sharpness", caps the learning rate at about $2/\lambda_{\max}$. Cohen et al. (2021) observed that full-batch training drives sharpness up to almost exactly $2/\eta$ and hovers there: the "edge of stability".`],
      ['trap', R`Choosing the learning rate from the gentle directions. The <b>largest</b> eigenvalue sets the speed limit; exceed $2/\lambda_{\max}$ and the steep direction diverges no matter how gentle the rest is.`],
      ['ck', { k: 'num', q: R`A Hessian has eigenvalues $4$ and $0.5$. What is the largest learning rate for which gradient descent converges?`, a: 0.5, l: 'η',
        hint: R`$2/\lambda_{\max}$.`,
        sol: R`$2/4=0.5$ (convergence needs $\eta\lt0.5$).`,
        miss: [[4, R`That is $2/\lambda_{\min}$. The steep direction, $\lambda=4$, sets the limit.`], [0.25, R`The bound is $2/\lambda_{\max}$, not $1/\lambda_{\max}$.`]] }],
      ['ck', { k: 'num', q: R`Same Hessian. What is its condition number $\kappa$?`, a: 8, l: 'κ',
        hint: R`$\lambda_{\max}/\lambda_{\min}$.`,
        sol: R`$4/0.5=8$.`,
        miss: [[2, R`Divide largest by smallest: $4/0.5$.`]] }]
    ]},

    { id: 'l8', lv: 3, title: 'Minima, maxima and saddles from the Hessian', goal: 'Classify critical points of a function of several variables by the eigenvalues of its Hessian.', b: [
      ['p', R`Near a critical point $\mathbf x^*$ (where $\nabla f=\mathbf 0$) Taylor's theorem gives $f(\mathbf x^*+\mathbf h)\approx f(\mathbf x^*)+\tfrac12\mathbf h^{\mathsf T}H\mathbf h$, where $H$ is the symmetric Hessian of second derivatives. So the shape near the point is the quadratic form of chapter 4.`],
      ['an', R`Standing on a mountain pass: uphill to the left and right, downhill ahead and behind. Mixed signs in the Hessian are exactly that saddle.`],
      ['rule', 'Second-derivative test', R`At a critical point: all eigenvalues of $H$ positive → local minimum; all negative → local maximum; both signs → saddle; some zero (and no opposite signs) → the test is inconclusive.`],
      ['ex', 'Two critical points', R`$f(x,y)=x^3-3x+y^2$.`, [
        R`$\nabla f=(3x^2-3,\ 2y)=\mathbf 0$ at $(1,0)$ and $(-1,0)$.`,
        R`$H=\begin{bmatrix} 6x & 0 \\ 0 & 2 \end{bmatrix}$.`,
        R`At $(1,0)$: eigenvalues $6,2$, a local minimum.`,
        R`At $(-1,0)$: eigenvalues $-6,2$, a saddle.`]],
      ['p', R`<b>In high dimensions</b> almost every critical point is a saddle: a random symmetric matrix is unlikely to have all its eigenvalues of one sign. Dauphin et al. (2014) argued that saddles, not bad local minima, are what slow neural-network training. Measured Hessian spectra of trained networks show a large bulk near zero plus a few large outliers.`],
      ['trap', R`Checking only the diagonal of the Hessian. $\begin{bmatrix} 1 & 3 \\ 3 & 1 \end{bmatrix}$ has a positive diagonal but eigenvalues $4$ and $-2$: a saddle. The off-diagonal (mixed) derivatives matter.`],
      ['ck', { k: 'choice', q: R`Classify the critical point of $f=x^2+xy+y^2$ at the origin.`, o: [
        [R`Local minimum`, true, R`$H=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, eigenvalues $3,1$.`],
        [R`Saddle`, false, R`Both eigenvalues are positive.`],
        [R`Inconclusive`, false, R`No eigenvalue is zero.`]],
        hint: R`Second derivatives: $f_{xx}=2$, $f_{xy}=1$, $f_{yy}=2$.`,
        sol: R`$H$ is positive definite, so the origin is a local (here global) minimum.` }],
      ['ck', { k: 'choice', q: R`Classify the critical point of $f=x^2+6xy+y^2$ at the origin.`, o: [
        [R`Saddle`, true, R`$H=\begin{bmatrix} 2 & 6 \\ 6 & 2 \end{bmatrix}$, eigenvalues $8$ and $-4$.`],
        [R`Local minimum`, false, R`The positive diagonal hides a negative eigenvalue.`],
        [R`Local maximum`, false, R`One eigenvalue is positive.`]],
        hint: R`$f_{xy}=6$.`,
        sol: R`Eigenvalues $2\pm6$: $8$ and $-4$, mixed signs, so a saddle.` }]
    ]},

    { id: 'l9', lv: 4, title: 'The matrix exponential and linear dynamics', goal: 'Solve x′ = Ax with e^{At} = Pe^{Dt}P⁻¹ and read stability from the eigenvalues.', b: [
      ['p', R`In continuous time, $x'=ax$ has solution $x(t)=e^{at}x(0)$. For a system $\mathbf x'=A\mathbf x$ the same holds with the <b>matrix exponential</b> $e^{At}=I+At+\tfrac{(At)^2}{2!}+\cdots$. For diagonalizable $A$, every power is $PD^kP^{-1}$, so $e^{At}=Pe^{Dt}P^{-1}$ with $e^{Dt}=\operatorname{diag}(e^{\lambda_it})$. Each eigen-direction grows or decays at its own exponential rate.`],
      ['an', R`A mixture of radioactive isotopes. Each isotope (eigen-direction) decays at its own rate; the total is a sum of exponentials, and after a long time only the slowest-decaying isotope is left.`],
      ['rule', 'Solution and stability', R`$$\mathbf x(t)=e^{At}\mathbf x(0)=\sum_ic_ie^{\lambda_it}\mathbf v_i.$$ Continuous time is stable ($\mathbf x(t)\to\mathbf 0$ for every start) iff every eigenvalue has $\operatorname{Re}\lambda\lt0$. Compare discrete time: $|\lambda|\lt1$. Complex eigenvalues add rotation: spirals.`],
      ['ex', 'Two decay rates', R`Solve $\mathbf x'=A\mathbf x$ with $A=\begin{bmatrix} -2 & 1 \\ 1 & -2 \end{bmatrix}$, $\mathbf x(0)=(1,0)$.`, [
        R`Eigenpairs: $(-1,(1,1))$ and $(-3,(1,-1))$.`,
        R`$(1,0)=\tfrac12(1,1)+\tfrac12(1,-1)$.`,
        R`$\mathbf x(t)=\tfrac12e^{-t}(1,1)+\tfrac12e^{-3t}(1,-1)$.`,
        R`Both rates are negative: stable. For large $t$ the $e^{-3t}$ part is gone and $\mathbf x(t)\approx\tfrac12e^{-t}(1,1)$. Check $t=0$: $(1,0)$ ✓.`]],
      ['p', R`<b>At the frontier.</b> State-space sequence models (S4, S4D, Mamba) run a linear system $\mathbf h'=A\mathbf h+B\mathbf u$ and discretise it with $e^{A\Delta}$. Making $A$ diagonal, with eigenvalues of negative real part, keeps long memories stable and turns $e^{A\Delta}$ into one scalar exponential per state: diagonalization is literally what makes these models fast.`],
      ['trap', R`Two classic slips. $e^{A}$ is not the matrix of $e^{a_{ij}}$ entry by entry (except for diagonal $A$). And $e^{A+B}=e^Ae^B$ only when $AB=BA$.`],
      ['ck', { k: 'num', q: R`In the example, for large $t$, $\mathbf x(t)\approx c\,e^{rt}(1,1)$. What is $r$?`, a: -1, l: 'r',
        hint: R`Which exponential decays more slowly?`,
        sol: R`$e^{-t}$ outlasts $e^{-3t}$, so $r=-1$: the eigenvalue closest to zero controls the long run.`,
        miss: [[-3, R`$e^{-3t}$ dies out faster; the survivor is $e^{-t}$.`]] }],
      ['ck', { k: 'choice', q: R`$\mathbf x'=A\mathbf x$ where $A$ has eigenvalues $-1\pm2i$. What do solutions do?`, o: [
        [R`Spiral into the origin`, true, R`Real part $-1\lt0$ decays; imaginary part $\pm2$ rotates.`],
        [R`Spiral outwards`, false, R`That needs a positive real part.`],
        [R`Move in straight lines to the origin`, false, R`Complex eigenvalues mean there is no real eigen-line.`]],
        hint: R`Split $\lambda$ into its real and imaginary parts.`,
        sol: R`$e^{(-1\pm2i)t}=e^{-t}(\cos2t\pm i\sin2t)$: shrinking and rotating, a stable spiral.` }]
    ]},

    { id: 'l10', lv: 4, title: 'When diagonalization fails: Jordan form', goal: 'Compute powers of a Jordan block and know what replaces diagonalization for defective matrices.', b: [
      ['p', R`A defective matrix has too few eigenvectors. The best you can do (over $\mathbb C$) is the <b>Jordan form</b>: $A$ is similar to a block diagonal matrix whose blocks look like $J=\lambda I+N$, with $1$s just above the diagonal. $N$ is nilpotent, and the number of blocks for $\lambda$ is $\dim E_\lambda$ while their total size is $m_a(\lambda)$. Because $\lambda I$ and $N$ commute, powers follow the binomial theorem.`],
      ['an', R`Two hikers roped together. The first walks at rate $\lambda$; the second is dragged along by the rope as well as walking, so it picks up an extra factor that grows with the number of steps, $k$.`],
      ['rule', 'Powers of a 2 by 2 Jordan block', R`$$\begin{bmatrix} \lambda & 1 \\ 0 & \lambda \end{bmatrix}^k=\begin{bmatrix} \lambda^k & k\lambda^{k-1} \\ 0 & \lambda^k \end{bmatrix},$$ since $(\lambda I+N)^k=\lambda^kI+k\lambda^{k-1}N$ when $N^2=0$. Defective behaviour is polynomial times exponential.`],
      ['ex', 'Transient growth', R`Compute powers of $J=\begin{bmatrix} 0.5 & 1 \\ 0 & 0.5 \end{bmatrix}$.`, [
        R`$(J^k)_{12}=k\,0.5^{k-1}$: for $k=1,2,3,4$ this is $1,\ 1,\ 0.75,\ 0.5$.`,
        R`Eventually it tends to $0$ because $\rho=0.5\lt1$.`,
        R`With a larger off-diagonal entry, say $10$, the corner is $10k\,0.5^{k-1}$, which stays near $10$ for the first couple of steps although every eigenvalue is $0.5$. Non-normal matrices can grow before they decay.`]],
      ['p', R`<b>In practice</b> nobody computes Jordan forms numerically: they jump under tiny perturbations. $\begin{bmatrix} 0 & 1 \\ \varepsilon & 0 \end{bmatrix}$ has eigenvalues $\pm\sqrt\varepsilon$, so a change of $10^{-10}$ in one entry moves the eigenvalues by $10^{-5}$. Software uses the <b>Schur decomposition</b> $A=UTU^*$ ($U$ unitary, $T$ triangular), which always exists and is stable.`],
      ['trap', R`Concluding "eigenvalues below 1 in size, so $\|A^k\mathbf x\|$ shrinks every step". That is true for symmetric (normal) matrices, but a non-normal matrix can amplify vectors for a while first. Stability analysis in control and in RNNs has to account for this transient.`],
      ['ck', { k: 'num', q: R`For $J=\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$, find the top-right entry of $J^{10}$.`, a: 10, l: '(J¹⁰)₁₂',
        hint: R`$k\lambda^{k-1}$ with $\lambda=1$.`,
        sol: R`$10\cdot1^9=10$. A shear applied ten times shears ten times as far.`,
        miss: [[1, R`Off-diagonal entries of a Jordan block grow like $k\lambda^{k-1}$.`]] }],
      ['ck', { k: 'num', q: R`For $J=\begin{bmatrix} 0.5 & 1 \\ 0 & 0.5 \end{bmatrix}$, find the top-right entry of $J^4$.`, a: 0.5, l: '(J⁴)₁₂',
        hint: R`$4\cdot0.5^3$.`,
        sol: R`$4\times0.125=0.5$.`,
        miss: [[0.0625, R`$0.5^4$ is the diagonal entry. The corner is $k\lambda^{k-1}$.`], [4, R`Multiply by $0.5^{3}=0.125$.`]] }]
    ]},

    { id: 'l11', lv: 4, title: 'How computers really find eigenvalues', goal: 'Explain why software never solves the characteristic polynomial and choose the right routine for a problem.', b: [
      ['p', R`For degree 5 and above there is no formula in radicals for polynomial roots (Abel–Ruffini), so every eigenvalue algorithm is iterative. Worse, polynomial roots are extremely sensitive to the coefficients: Wilkinson showed that changing one coefficient of $(x-1)(x-2)\cdots(x-20)$ by about $10^{-7}$ turns several roots complex. So libraries go the other way round: <code>np.roots</code> builds a companion matrix (chapter 2 practice) and calls an eigenvalue routine.`],
      ['an', R`You never weigh a feather by weighing a lorry with and without it. Expanding $\det(\lambda I-A)$ into coefficients is that lorry: tiny relative errors in huge coefficients swamp the answer.`],
      ['rule', 'What libraries do', R`<b>QR algorithm</b> (Francis, 1961): factor $A_k=Q_kR_k$, set $A_{k+1}=R_kQ_k=Q_k^{\mathsf T}A_kQ_k$, a similarity, so eigenvalues are preserved; it converges to triangular (Schur) form. With Hessenberg reduction and shifts it costs $O(n^3)$.<br><b>Symmetric:</b> use <code>eigh</code>. Eigenvalues are perfectly conditioned (Weyl): $|\lambda_i(A+E)-\lambda_i(A)|\le\|E\|_2$.<br><b>Large sparse, a few eigenvalues:</b> Lanczos (symmetric) or Arnoldi, e.g. <code>scipy.sparse.linalg.eigsh</code>.`],
      ['p', R`<pre class="code"><code>vals, vecs = np.linalg.eigh(S)    # symmetric/Hermitian: real, sorted, orthonormal
vals, vecs = np.linalg.eig(A)     # general: complex, unsorted, not orthogonal
from scipy.sparse.linalg import eigsh
vals, vecs = eigsh(L, k=10, which='SM')   # 10 smallest of a huge sparse matrix</code></pre>`],
      ['ex', 'Why QR iteration keeps the eigenvalues', R`Show that $A_{k+1}=R_kQ_k$ is similar to $A_k=Q_kR_k$.`, [
        R`From $A_k=Q_kR_k$ and $Q_k^{\mathsf T}Q_k=I$: $R_k=Q_k^{\mathsf T}A_k$.`,
        R`So $A_{k+1}=R_kQ_k=Q_k^{\mathsf T}A_kQ_k$.`,
        R`That is a similarity with the orthogonal $Q_k$, so $A_{k+1}$ has the same eigenvalues ✓. Repeating it pushes the lower triangle to zero, exposing the eigenvalues on the diagonal.`]],
      ['trap', R`Calling the general <code>eig</code> on a symmetric matrix. Rounding can give tiny imaginary parts and eigenvectors that are not quite orthogonal. <code>eigh</code> exploits symmetry: faster, real, and orthonormal by construction.`],
      ['ck', { k: 'choice', q: R`A symmetric matrix is perturbed by $E$ with $\|E\|_2=10^{-8}$. How far can each eigenvalue move?`, o: [
        [R`At most $10^{-8}$`, true, R`Weyl's inequality.`],
        [R`Possibly by $10^{-4}$ (the square root)`, false, R`Square-root sensitivity happens for defective, non-symmetric matrices, as in lesson 10.`],
        [R`Unboundedly`, false, R`Symmetric eigenvalues are perfectly conditioned.`]],
        hint: R`Symmetric eigenvalues are well-conditioned.`,
        sol: R`$|\lambda_i(A+E)-\lambda_i(A)|\le\|E\|_2=10^{-8}$.` }],
      ['ck', { k: 'choice', q: R`You need the 10 smallest eigenvalues of a $10^6\times10^6$ sparse symmetric graph Laplacian. Which tool?`, o: [
        [R`A Lanczos-type sparse solver such as <code>eigsh</code>`, true, R`It only needs matrix–vector products and finds a few eigenvalues.`],
        [R`<code>np.linalg.eigh</code> on the dense matrix`, false, R`Dense storage would need $10^{12}$ entries and $O(n^3)$ time.`],
        [R`Roots of the characteristic polynomial`, false, R`Hopelessly unstable and expensive.`]],
        hint: R`Size and sparsity rule out dense methods.`,
        sol: R`Use an iterative sparse eigensolver (Lanczos), which touches the matrix only through products $L\mathbf x$.` }]
    ]},

    { id: 'l12', lv: 4, title: 'Spectral clustering and the graph Laplacian', goal: 'Read connected pieces and natural clusters of a graph from the eigenvectors of its Laplacian.', b: [
      ['p', R`For a graph with symmetric weight (adjacency) matrix $W$ and degree matrix $D=\operatorname{diag}(\text{row sums})$, the <b>Laplacian</b> is $L=D-W$. It is symmetric and PSD, because $\mathbf x^{\mathsf T}L\mathbf x=\sum_{\text{edges }ij}w_{ij}(x_i-x_j)^2$. Small values of this sum mean $\mathbf x$ is nearly constant across edges, so the eigenvectors with small eigenvalues are smooth over the graph and reveal its structure.`],
      ['an', R`A network of masses joined by springs. The slowest vibration modes are the ones where whole groups move together and only the few springs between groups stretch. Those modes point out the clusters.`],
      ['rule', 'Laplacian spectrum', R`$\lambda=0$ always, with eigenvector $\mathbf 1$; its multiplicity equals the number of connected components. The second-smallest eigenvalue $\lambda_2$ (algebraic connectivity) is positive iff the graph is connected, and the signs of its eigenvector, the <b>Fiedler vector</b>, split the graph into two well-separated groups. Spectral clustering embeds each node using the first few eigenvectors and then runs $k$-means.`],
      ['ex', 'A path of three nodes', R`Nodes $1-2-3$. $W=\begin{bmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 0 \end{bmatrix}$, $D=\operatorname{diag}(1,2,1)$.`, [
        R`$L=\begin{bmatrix} 1 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 1 \end{bmatrix}$.`,
        R`$L(1,1,1)=\mathbf 0$: eigenvalue $0$ (one component).`,
        R`$L(1,0,-1)=(1,0,-1)$: eigenvalue $1$, the Fiedler value. $L(1,-2,1)=(3,-6,3)$: eigenvalue $3$.`,
        R`Fiedler vector $(1,0,-1)$: node 1 on one side, node 3 on the other, node 2 on the boundary ✓.`]],
      ['p', R`<b>In ML</b>, graph neural networks began as filters $g(L)=Ug(\Lambda)U^{\mathsf T}$ on the Laplacian spectrum (spectral GCNs), and the popular GCN layer is a first-order polynomial in the normalised Laplacian. Laplacian eigenvectors also serve as positional encodings in graph transformers.`],
      ['trap', R`Taking the <b>largest</b> eigenvectors of $L$ for clustering. For the Laplacian you want the smallest ones (smooth over edges). For affinity matrices like $W$ or $D^{-1/2}WD^{-1/2}$ it is the largest: know which matrix you have.`],
      ['ck', { k: 'num', q: R`A graph on 6 nodes consists of two separate triangles. What is the multiplicity of the eigenvalue $0$ of its Laplacian?`, a: 2, l: 'multiplicity',
        hint: R`Count connected components.`,
        sol: R`Two components, so $0$ has multiplicity $2$: eigenvectors constant on one triangle and zero on the other.`,
        miss: [[1, R`$\mathbf 1$ is one null vector, but so is the indicator of each triangle separately.`], [6, R`Only vectors constant on each component are null vectors.`]] }],
      ['ck', { k: 'num', q: R`For the three-node path, compute $\mathbf x^{\mathsf T}L\mathbf x$ for $\mathbf x=(1,0,-1)$ using the sum over edges.`, a: 2, l: 'xᵀLx',
        hint: R`Edges $(1,2)$ and $(2,3)$, each with weight $1$.`,
        sol: R`$(1-0)^2+(0-(-1))^2=1+1=2$. Dividing by $\mathbf x^{\mathsf T}\mathbf x=2$ gives the Rayleigh quotient $1=\lambda_2$ ✓.`,
        miss: [[4, R`There are only two edges; nodes 1 and 3 are not joined.`], [1, R`That is the Rayleigh quotient. The sum itself is $1+1$.`]] }]
    ]},

    { id: 'l13', lv: 4, title: 'From eigenvalues to the singular value decomposition', goal: 'Get singular values from the eigenvalues of AᵀA and see why the SVD exists for every matrix.', b: [
      ['p', R`Eigendecomposition needs a square, diagonalizable matrix, and the clean orthogonal version needs symmetry. The <b>singular value decomposition</b> works for any $m\times n$ matrix, and it is built from the spectral theorem. $A^{\mathsf T}A$ is symmetric PSD, so $A^{\mathsf T}A=V\Lambda V^{\mathsf T}$ with $\lambda_i\ge0$. Set $\sigma_i=\sqrt{\lambda_i}$ and, for $\sigma_i>0$, $\mathbf u_i=A\mathbf v_i/\sigma_i$. These $\mathbf u_i$ are orthonormal: $\mathbf u_i^{\mathsf T}\mathbf u_j=\dfrac{\mathbf v_i^{\mathsf T}A^{\mathsf T}A\mathbf v_j}{\sigma_i\sigma_j}=\dfrac{\lambda_j\,\mathbf v_i^{\mathsf T}\mathbf v_j}{\sigma_i\sigma_j}$, which is $1$ if $i=j$ and $0$ otherwise. Hence $AV=U\Sigma$.`],
      ['an', R`Every matrix, even a rectangular one, is "rotate, stretch along perpendicular axes, rotate". The spectral theorem is the special case where the two rotations are the same.`],
      ['rule', 'SVD from the spectral theorem', R`$$A=U\Sigma V^{\mathsf T},\qquad\sigma_i(A)=\sqrt{\lambda_i(A^{\mathsf T}A)},\qquad\|A\|_2=\sigma_{\max}.$$ For symmetric $A$, $\sigma_i=|\lambda_i|$. For other matrices singular values and eigenvalues can be very different. This links to chapter 5 of your Vector Spaces Workbook (four subspaces, SVD, low rank).`],
      ['ex', 'Singular values of a 2 by 2', R`Find the singular values of $A=\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$.`, [
        R`$A^{\mathsf T}A=\begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$, eigenvalues $45$ (with $(1,1)$) and $5$ (with $(1,-1)$).`,
        R`$\sigma_1=\sqrt{45}=3\sqrt5\approx6.71$, $\sigma_2=\sqrt5\approx2.24$.`,
        R`Check: $\sigma_1\sigma_2=15=|\det A|$ ✓. The eigenvalues of $A$ (triangular) are $3$ and $5$: different numbers.`]],
      ['p', R`<b>Why ML cares.</b> Truncating the SVD gives the best low-rank approximation (Eckart–Young), the basis of compression, recommender systems and LoRA fine-tuning, which updates a weight matrix by a low-rank product. PCA is the SVD of the centred data matrix. The spectral norm $\sigma_{\max}$ controls how much a layer can amplify its input, which is why spectral normalisation stabilises GANs.`],
      ['trap', R`Taking singular values to be the absolute eigenvalues for every matrix. $\begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$ has eigenvalues $1,1$ but singular values $\sqrt2\pm1\approx2.41,0.41$. They agree only for normal matrices, such as symmetric ones.`],
      ['ck', { k: 'num', q: R`Give the largest singular value of $A=\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$ (exact or to 3 decimals).`, a: 3 * Math.sqrt(5), l: 'σ_max',
        hint: R`$\sqrt{\lambda_{\max}(A^{\mathsf T}A)}$.`,
        sol: R`$\sqrt{45}=3\sqrt5\approx6.708$.`,
        miss: [[45, R`$45$ is the eigenvalue of $A^{\mathsf T}A$; take its square root.`], [5, R`$5$ is the largest eigenvalue of $A$, not its largest singular value.`]] }],
      ['ck', { k: 'num', q: R`What is $\|A\|_2$ for $A=\begin{bmatrix} 2 & 0 \\ 0 & -7 \end{bmatrix}$?`, a: 7, l: '‖A‖₂',
        hint: R`For a symmetric matrix $\sigma_i=|\lambda_i|$.`,
        sol: R`The singular values are $|2|$ and $|-7|$, so $\|A\|_2=7$.`,
        miss: [[-7, R`Singular values (and norms) are never negative.`], [2, R`The norm is the largest singular value.`]] }]
    ]}
  ],
  practice: [
    [2, R`Find the long-run distribution and the convergence factor of the Markov chain $M=\begin{bmatrix} 0.7 & 0.4 \\ 0.3 & 0.6 \end{bmatrix}$.`, R`Solve $(M-I)\boldsymbol\pi=\mathbf 0$ and use the trace for $\lambda_2$.`, R`$M-I=\begin{bmatrix} -0.3 & 0.4 \\ 0.3 & -0.4 \end{bmatrix}$ gives $(4,3)$, so $\boldsymbol\pi=(\tfrac47,\tfrac37)$. $\lambda_2=1.3-1=0.3$: the gap shrinks by $0.3$ per step.`],
    [2, R`Find and classify the critical points of $f(x,y)=x^3+y^3-3xy$.`, R`$\nabla f=(3x^2-3y,\ 3y^2-3x)$. Then $H=\begin{bmatrix} 6x & -3 \\ -3 & 6y \end{bmatrix}$.`, R`$y=x^2$ and $x=y^2$ give $x=x^4$, so $(0,0)$ and $(1,1)$.<br>At $(0,0)$: $H=\begin{bmatrix} 0 & -3 \\ -3 & 0 \end{bmatrix}$, eigenvalues $\pm3$: saddle.<br>At $(1,1)$: $H=\begin{bmatrix} 6 & -3 \\ -3 & 6 \end{bmatrix}$, eigenvalues $9,3$: local minimum.`],
    [2, R`Run three steps of (unscaled) power iteration on $A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$ from $(1,1)$ and compare with the true dominant eigenpair.`, R`Multiply three times; compare entry ratios with $(4,1)$.`, R`$(1,1)\to(9,3)\to(57,15)\to(345,87)$. Ratio of first entries $345/57\approx6.05$, close to $\lambda_1=6$; direction $345/87\approx3.97$, close to $(4,1)$. The error factor is $|\lambda_2/\lambda_1|=1/6$.`],
    [3, R`PCA on the points $(3,1)$, $(1,3)$, $(-3,-1)$, $(-1,-3)$: find both principal directions, the variance along each, the share explained by PC1, and the PC1 score of $(3,1)$.`, R`Data are centred. $C=\tfrac13X^{\mathsf T}X$.`, R`$C=\tfrac13\begin{bmatrix} 20 & 12 \\ 12 & 20 \end{bmatrix}$: variance $\tfrac{32}3$ along $\tfrac1{\sqrt2}(1,1)$ and $\tfrac83$ along $\tfrac1{\sqrt2}(1,-1)$. Share $\tfrac{32}{40}=0.8$. Score of $(3,1)$: $\tfrac{3+1}{\sqrt2}=2\sqrt2$.`],
    [3, R`For $f(\mathbf x)=\tfrac12\mathbf x^{\mathsf T}H\mathbf x$ with $H=\begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$, give the range of stable learning rates, the best fixed learning rate and its convergence factor.`, R`Eigenvalues $4$ and $2$.`, R`Stable for $0\lt\eta\lt2/4=0.5$. Best $\eta=2/(4+2)=\tfrac13$, giving factors $1-\tfrac43=-\tfrac13$ and $1-\tfrac23=\tfrac13$, so the error shrinks by $\tfrac13=\tfrac{\kappa-1}{\kappa+1}$ with $\kappa=2$.`],
    [3, R`Compute $e^{At}$ for $A=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ and for $B=\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$, and describe the motion each produces.`, R`$A^2=0$ ends the series early. For $B$, $B^2=-I$; group even and odd terms.`, R`$e^{At}=I+At=\begin{bmatrix} 1 & t \\ 0 & 1 \end{bmatrix}$: a shear growing linearly in $t$ (polynomial, not exponential, because $A$ is a Jordan block with $\lambda=0$).<br>$e^{Bt}=I\cos t+B\sin t=\begin{bmatrix} \cos t & -\sin t \\ \sin t & \cos t \end{bmatrix}$: rotation by angle $t$, matching the eigenvalues $\pm i$ with real part $0$ (neither growth nor decay).`],
    [3, R`Find the Laplacian eigenvalues of the 4-cycle $1-2-3-4-1$.`, R`$L=2I-W$, and $W$ (a circulant) has eigenvalues $2,0,0,-2$.`, R`$W$ has eigenvectors $(1,1,1,1)$ for $2$, $(1,-1,1,-1)$ for $-2$, and $(1,0,-1,0)$, $(0,1,0,-1)$ for $0$. So $L=2I-W$ has eigenvalues $0,2,2,4$. One zero: connected. $\lambda_2=2$, with a two-dimensional eigenspace (the cycle has no single best cut).`],
    [4, R`Prove that $\rho(A)\lt1$ implies $A^k\to0$ for diagonalizable $A$. Then show that $\|A^k\|$ can still exceed $1$ for a while, using $A=\begin{bmatrix} 0.5 & 10 \\ 0 & 0.5 \end{bmatrix}$.`, R`$A^k=PD^kP^{-1}$. For the example, use the Jordan-block power formula scaled by $10$.`, R`Diagonalizable: $\|A^k\|\le\|P\|\,\|P^{-1}\|\,\rho^k\to0$.<br>Example (not diagonalizable): $A=0.5I+10N$, so $A^k=0.5^kI+10k\,0.5^{k-1}N$. The corner $10k\,0.5^{k-1}$ is $10,10,7.5,5,\dots$ for $k=1,2,3,4$: far above $1$ before it decays. The constant $\|P\|\|P^{-1}\|$ (the condition number of the eigenbasis) is exactly what blows up as a matrix approaches a defective one.`],
    [4, R`Prove that for symmetric $A$, $\max_{\mathbf x\neq\mathbf 0}R(\mathbf x)=\lambda_{\max}$ and that every maximiser is an eigenvector for $\lambda_{\max}$.`, R`Write $R$ as a weighted average in eigen-coordinates and ask when equality holds.`, R`With $\mathbf y=Q^{\mathsf T}\mathbf x$: $R=\sum\lambda_iy_i^2/\sum y_i^2\le\lambda_{\max}\sum y_i^2/\sum y_i^2=\lambda_{\max}$, with equality iff every $y_i$ with $\lambda_i\lt\lambda_{\max}$ is $0$, i.e. iff $\mathbf x$ lies in $E_{\lambda_{\max}}$. The bound is attained at $\mathbf q_1$.`],
    [4, R`Prove that the multiplicity of the eigenvalue $0$ of a graph Laplacian (positive weights) equals the number of connected components.`, R`$L\mathbf x=\mathbf 0\iff\mathbf x^{\mathsf T}L\mathbf x=0$ for PSD $L$. Use the sum over edges.`, R`For PSD $L$, $L\mathbf x=\mathbf 0\iff\mathbf x^{\mathsf T}L\mathbf x=0$ (write $L=R^{\mathsf T}R$). And $\mathbf x^{\mathsf T}L\mathbf x=\sum w_{ij}(x_i-x_j)^2=0$ iff $x_i=x_j$ along every edge, i.e. $\mathbf x$ is constant on each connected component. The indicator vectors of the $c$ components are a basis of such vectors, so $\dim\operatorname{Null}(L)=c$; as $L$ is symmetric, $m_a(0)=\dim E_0=c$.`],
    [4, R`Training at the "edge of stability": on the quadratic $f=\tfrac12\mathbf x^{\mathsf T}H\mathbf x$, show that the component of the error along the top eigenvector grows if $\lambda_{\max}>2/\eta$. Then explain in eigen-terms why a network whose sharpness rises above $2/\eta$ cannot settle into that region.`, R`Along $\mathbf q_1$ the error is multiplied by $1-\eta\lambda_{\max}$ each step.`, R`If $\lambda_{\max}>2/\eta$ then $1-\eta\lambda_{\max}\lt-1$, so $|1-\eta\lambda_{\max}|>1$: the component along $\mathbf q_1$ flips sign and grows each step. Gradient descent therefore cannot converge to a point where the Hessian's top eigenvalue exceeds $2/\eta$; it oscillates along $\mathbf q_1$ and the nonlinearity pushes it towards flatter regions. Empirically (Cohen et al., 2021) full-batch training raises sharpness until $\lambda_{\max}\approx2/\eta$ and then hovers there while the loss keeps decreasing non-monotonically.`],
    [4, R`For $A=\begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$ find the eigenvalues, the singular values and $\|A\|_2$, and explain why $|\lambda|\le\sigma_{\max}$ always holds.`, R`$A^{\mathsf T}A=\begin{bmatrix} 1 & 2 \\ 2 & 5 \end{bmatrix}$. For the inequality, take norms in $A\mathbf v=\lambda\mathbf v$.`, R`Eigenvalues $1,1$. $A^{\mathsf T}A$ has $T=6$, $D=1$, so $\lambda=3\pm2\sqrt2=(\sqrt2\pm1)^2$ and $\sigma=\sqrt2\pm1\approx2.414,\ 0.414$. $\|A\|_2=1+\sqrt2$.<br>In general, if $A\mathbf v=\lambda\mathbf v$ with $\mathbf v\neq\mathbf 0$ then $|\lambda|\,\|\mathbf v\|=\|A\mathbf v\|\le\sigma_{\max}\|\mathbf v\|$, so $\rho(A)\le\|A\|_2$. Equality holds for normal matrices; here the gap $1$ vs $2.414$ is the non-normality.`]
  ]
});
}
