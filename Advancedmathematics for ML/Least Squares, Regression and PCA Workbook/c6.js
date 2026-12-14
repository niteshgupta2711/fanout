{
COURSE.push({
  id: 'c6', num: '6', title: 'PCA through the SVD, and PCA in practice', blurb: 'The professional route to PCA is the singular value decomposition of the centred data. You learn how much variance k components keep, what they lose, how to reconstruct and transform new data without leakage, and where PCA meets regression, statistics and modern machine learning.',
  lessons: [
    { id: 'l1', lv: 2, title: 'PCA from the SVD of the centred data', goal: 'Read principal directions and variances directly from the SVD of Xc.', b: [
      ['p', R`Every real matrix has a <b>singular value decomposition</b> $X_c = U\Sigma V^{T}$: $U$ and $V$ have orthonormal columns and $\Sigma$ holds the non-negative singular values $\sigma_1 \ge \sigma_2 \ge \dots$ on its diagonal. Substitute it into $C = X_c^{T}X_c/(n - 1)$ and the covariance eigen-decomposition falls out. Software computes PCA this way, never by forming $C$, for the conditioning reason of chapter 2.`],
      ['an', R`The SVD is a three-step recipe for any data matrix: rotate the feature axes ($V^{T}$), stretch along each by $\sigma_i$ ($\Sigma$), and place the result among the observations ($U$). PCA only needs the first two steps.`],
      ['rule', 'SVD gives PCA', R`$$X_c = U\Sigma V^{T}, \qquad C = V\,\frac{\Sigma^{T}\Sigma}{n - 1}\,V^{T}, \qquad \lambda_i = \frac{\sigma_i^2}{n - 1} \quad (i \le \min(n, p)).$$ Full factors have shapes $n\times n$, $n\times p$, $p\times p$. Columns of $V$ are the principal directions (feature space, because observations are rows). Append zero eigenvalues up to $p$ when $p > n$.`],
      ['ex', 'The four-point cloud', R`$X_c$ rows $(2,2), (-2,-2), (1,-1), (-1,1)$, $n = 4$.`, [
        R`$X_c^{T}X_c = \begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix}$ has eigenvalues $16$ and $4$, so $\sigma_1 = 4$, $\sigma_2 = 2$.`,
        R`$\lambda_1 = 16/3$, $\lambda_2 = 4/3$ ✓ as in chapter 5.`,
        R`$V$ has columns $(1,1)/\sqrt2$, $(1,-1)/\sqrt2$, the same principal directions.`]],
      ['trap', R`Reading singular values as variances. $\sigma_i$ is not $\lambda_i$: square it and divide by $n - 1$.`],
      ['ck', { k: 'num', q: R`A centred data matrix with $n = 10$ rows has largest singular value $\sigma_1 = 6$. What is the variance along PC1?`, a: 4, hint: R`$\sigma_1^2/(n - 1)$.`, sol: R`$36/9 = 4$.`, miss: [[6, R`$\sigma_1$ is not a variance; square it and divide by $n - 1$.`], [3.6, R`Divide by $n - 1 = 9$, not $n = 10$.`]] }]
    ]},
    { id: 'l2', lv: 3, title: 'Centring limits the rank', goal: 'Bound the number of nonzero principal components by min(n − 1, p).', b: [
      ['p', R`Centring makes every column of $X_c$ sum to zero, that is, perpendicular to the all-ones vector. That one linear constraint on the rows costs one dimension: $n$ centred points span at most $n - 1$ directions.`],
      ['an', R`Two points always lie on a line and three on a plane. Measured from their own centre, two points give only one direction of spread, three points at most two.`],
      ['rule', 'Rank after centring', R`$$\mathbf 1_n^{T}X_c = 0, \qquad r = \operatorname{rank}(X_c) \le \min(n - 1, p).$$ Thin SVD keeps $s = \min(n, p)$ columns; compact SVD keeps only the $r$ positive singular values. Full feature-side zero directions may outnumber the available left singular columns.`],
      ['ex', 'Few observations, many features', R`$n = 3$ points in $p = 5$ dimensions.`, [
        R`At most $\min(3 - 1, 5) = 2$ nonzero singular values.`,
        R`So at least $5 - 2 = 3$ covariance eigenvalues are exactly zero.`,
        R`Three points always lie in a plane through their centre: PC3, PC4, PC5 carry no variance.`]],
      ['trap', R`Expecting $\min(n, p)$ positive eigenvalues. Centring removes one, so with $n \le p$ you get at most $n - 1$.`],
      ['ck', { k: 'num', q: R`$n = 4$ observations, $p = 10$ features. What is the largest possible number of nonzero principal variances?`, a: 3, hint: R`$\min(n - 1, p)$.`, sol: R`$\min(3, 10) = 3$.`, miss: [[4, R`Centring costs one: $n - 1 = 3$.`], [10, R`Ten features, but only four points.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'Variance retained by k components', goal: 'Compute the cumulative variance ratio Rk from singular values.', b: [
      ['p', R`Keep the first $k$ components and you keep their share of the total variance. Because the $n - 1$ cancels, you can compute the share from squared singular values alone.`],
      ['an', R`A music track compressed to its $k$ loudest frequencies: $R_k$ is the fraction of the total energy that survives.`],
      ['rule', 'Cumulative variance ratio', R`$$\operatorname{tr}(C) = \frac{\sum_i\sigma_i^2}{n - 1}, \qquad R_k = \frac{\sum_{i \le k}\sigma_i^2}{\sum_i\sigma_i^2}, \quad k \le \min(n, p).$$ Use the ordered singular values. The ratio requires positive total variance; it is undefined for zero centred data.`],
      ['viz', 'scree', 'Bars show each component’s share of variance; the orange line is the cumulative ratio Rⱼ. Move τ and watch which k is chosen. Try the presets.', { sig: [6, 3, 2, 1], n: 5, tau: 0.9 }],
      ['ex', 'Four singular values', R`$\sigma = (6, 3, 2, 1)$, $n = 5$.`, [
        R`Squares $36, 9, 4, 1$; total $50$.`,
        R`$R_1 = 0.72$, $R_2 = 45/50 = 0.9$, $R_3 = 0.98$, $R_4 = 1$.`,
        R`Total variance $\operatorname{tr}C = 50/4 = 12.5$.`]],
      ['trap', R`Using $\sigma_i$ instead of $\sigma_i^2$. With $\sigma = (6,3,2,1)$ that would give $R_1 = 0.5$ instead of $0.72$.`],
      ['ck', { k: 'num', q: R`$\sigma = (4, 2, 2, 1)$. Compute $R_2$.`, a: 0.8, hint: R`Squares $16, 4, 4, 1$.`, sol: R`$(16 + 4)/25 = 0.8$.`, miss: [[6 / 9, R`Square the singular values first.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Choose k with a stated requirement', goal: 'Pick the smallest k meeting a variance threshold τ, and know what the rule does not measure.', b: [
      ['p', R`A common rule: "keep enough components to explain at least 90% of the variance". Stated precisely, choose a requirement $\tau$ and the smallest $k$ with $R_k \ge \tau$. Equality counts.`],
      ['an', R`Packing a suitcase to at least 90% of what you might need: add items in order of usefulness until you reach 90%, then stop.`],
      ['rule', 'Threshold rule', R`$$k = \min\{j : R_j \ge \tau\}, \qquad 0 \lt \tau \le 1,$$ for positive total variance. A variance rule measures reconstruction fidelity, not predictive usefulness. Fit PCA on training rows; use validation for task-based choices of $k$; keep final test rows separate.`],
      ['ex', 'Equality qualifies', R`$R = (0.72, 0.9, 0.98, 1)$ and $\tau = 0.9$.`, [
        R`$R_1 = 0.72 \lt 0.9$: not enough.`,
        R`$R_2 = 0.9 \ge 0.9$ ✓ equality counts.`,
        R`$k = 2$.`]],
      ['trap', R`Choosing $k$ on the full data set and then evaluating a model on part of it. The variance rule was tuned on the test rows too: that is leakage.`],
      ['ck', { k: 'num', q: R`Same $R = (0.72, 0.9, 0.98, 1)$, now $\tau = 0.95$. What is $k$?`, a: 3, hint: R`First $R_j$ at or above $0.95$.`, sol: R`$R_2 = 0.9 \lt 0.95 \le 0.98 = R_3$, so $k = 3$.`, miss: [[2, R`$0.9$ is below $0.95$.`]] }]
    ]},
    { id: 'l5', lv: 3, title: 'Reconstruction error equals discarded variance', goal: 'Compute the error of a rank-k reconstruction from the discarded singular values.', b: [
      ['p', R`Project every centred row onto the first $k$ directions and you get the rank-$k$ approximation $X_cV_kV_k^{T}$. What it loses is exactly the trailing singular values. And no other rank-$k$ matrix does better: the <b>Eckart–Young</b> theorem.`],
      ['an', R`Describing every house on a street by its two most important measurements. What you lose is precisely the variation in all the other measurements you dropped.`],
      ['rule', 'Truncation error', R`$$\|X_c - X_cV_kV_k^{T}\|_F^2 = \sum_{i > k}\sigma_i^2.$$ ($\|M\|_F^2$, the Frobenius norm, is the sum of squared entries.) Squared reconstruction error becomes discarded sample variance only after division by $n - 1$. Eckart–Young: $X_cV_kV_k^{T} = U_k\Sigma_kV_k^{T}$ is the best rank-$k$ approximation of $X_c$ in Frobenius (and spectral) norm.`],
      ['ex', 'Error of the four-point cloud at k = 1', R`$X_c$ rows $(2,2), (-2,-2), (1,-1), (-1,1)$, $\sigma = (4, 2)$.`, [
        R`Project on $v_1 = (1,1)/\sqrt2$: rows become $(2,2), (-2,-2), (0,0), (0,0)$.`,
        R`Errors: $(0,0), (0,0), (1,-1), (-1,1)$; total squared error $2 + 2 = 4$.`,
        R`Formula: $\sigma_2^2 = 4$ ✓. Discarded variance $4/3 = \lambda_2$.`]],
      ['trap', R`Reporting the Frobenius error as "variance lost". The error is a sum over rows; divide by $n - 1$ for variance.`],
      ['ck', { k: 'num', q: R`$\sigma = (6, 3, 2, 1)$, $n = 5$, $k = 2$. What is the squared reconstruction error $\|X_c - X_cV_2V_2^{T}\|_F^2$?`, a: 5, hint: R`Sum the discarded $\sigma_i^2$.`, sol: R`$2^2 + 1^2 = 5$; discarded variance $5/4 = 1.25$.`, miss: [[1.25, R`That is the discarded variance; the Frobenius error is before dividing by $n - 1$.`], [3, R`Square the discarded singular values: $4 + 1$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Scores and raw reconstruction', goal: 'Compute the reduced data Z and map it back to raw feature units.', b: [
      ['p', R`The reduced data set is the score matrix $Z$: $n$ rows, $k$ columns. To return to the original features, multiply by $V_k^{T}$ and add the mean back.`],
      ['an', R`Writing a summary (scores), then expanding it back into a full report (reconstruction). The expanded report is faithful in the main points and blurry in the details you dropped.`],
      ['rule', 'Scores and reconstruction (centring, no scaling)', R`$$Z = X_cV_k = U_k\Sigma_k \in \mathbb R^{n\times k}, \qquad \hat X = ZV_k^{T} + \mathbf 1_n\mu^{T}.$$ $V_k$ is $p\times k$. Directions alone are not reduced data, and $U_k$ alone omits the singular-value scaling. Reconstruction is generally approximate after discarding nonzero components.`],
      ['ex', 'Reconstruct the raw four points with k = 1', R`Raw rows $(5,3), (1,-1), (4,0), (2,2)$, $\mu = (3,1)$, $v_1 = (1,1)/\sqrt2$, $Z = (2\sqrt2, -2\sqrt2, 0, 0)$.`, [
        R`Row 1: $\mu + z_1v_1 = (3,1) + 2\sqrt2\cdot(1,1)/\sqrt2 = (5, 3)$ ✓ exact.`,
        R`Row 2: $(3,1) - (2,2) = (1, -1)$ ✓ exact.`,
        R`Rows 3 and 4 have score 0, so both reconstruct to the mean $(3, 1)$: their PC2 detail is lost.`]],
      ['trap', R`Forgetting to add $\mu$ back. $ZV_k^{T}$ is a reconstruction of the centred data, not of the raw data.`],
      ['ck', { k: 'vec', q: R`A model has $\mu = (10, 20)$, $k = 1$, $v_1 = (0.6, 0.8)$. A row has score $z = 5$. Give its raw reconstruction.`, a: [13, 24], hint: R`$\mu + z v_1$.`, sol: R`$(10, 20) + 5(0.6, 0.8) = (13, 24)$.`, miss: [[[3, 4], R`Add the mean back.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Apply a stored transform to new data', goal: 'Transform and reconstruct a new observation with the fitted mean, scales and loadings, without refitting.', b: [
      ['p', R`After fitting PCA on training rows, a new observation must go through exactly the same pipeline: subtract the <b>training</b> mean, divide by the <b>training</b> scales (if you standardised), and project on the <b>training</b> directions. Refitting any part on new rows changes the coordinate system and leaks information.`],
      ['an', R`A translator who learned a dictionary must keep using that dictionary. Re-learning word meanings from each new document would make every translation incomparable.`],
      ['rule', 'Stored transform', R`$$z = V_k^{T}D_s^{-1}(x - \mu), \qquad \hat x = \mu + D_sV_kz.$$ $D_s = \operatorname{diag}(s_1, \dots, s_p)$ holds the fitted positive scales; set $D_s = I$ without scaling. Use the fitted feature order. Unequal scaling makes the projection minimise error in scaled coordinates, not raw Euclidean distance. Do not refit preprocessing separately on held-out or new rows.`],
      ['ex', 'A new point', R`Fitted $\mu = (3,1)$, $v_1 = (1,1)/\sqrt2$, no scaling; new $x = (5, 5)$.`, [
        R`$x - \mu = (2, 4)$.`,
        R`$z = (2 + 4)/\sqrt2 = 3\sqrt2 \approx 4.24$.`,
        R`$\hat x = (3,1) + 3\sqrt2\cdot(1,1)/\sqrt2 = (6, 4)$; error vector $(-1, 1)$, squared error $2$.`]],
      ['trap', R`Centring a test batch by its own mean. If the test batch happens to be shifted, its own mean hides the shift, and every score is wrong relative to the trained model.`],
      ['ck', { k: 'num', q: R`Same fitted model. New $x = (4, 4)$. What is its PC1 score? (2 decimal places or exact)`, a: 2 * Math.SQRT2, hint: R`$(x - \mu)\cdot v_1$.`, sol: R`$x - \mu = (1, 3)$, $z = 4/\sqrt2 = 2\sqrt2 \approx 2.83$.`, miss: [[4, R`Divide by $\sqrt2$: $v_1$ is unit length.`], [8 / Math.SQRT2, R`Subtract the mean first: $x - \mu = (1, 3)$.`]] }],
      ['ck', { k: 'vec', q: R`Give the reconstruction $\hat x$ of $x = (4, 4)$.`, a: [5, 3], hint: R`$\mu + zv_1$ with $z = 2\sqrt2$.`, sol: R`$(3,1) + 2\sqrt2(1,1)/\sqrt2 = (5, 3)$.`, miss: [[[2, 2], R`Add back $\mu = (3, 1)$.`]] }]
    ]},
    { id: 'l8', lv: 4, title: 'The PCA line versus the regression line', goal: 'Distinguish vertical least squares from perpendicular (total) least squares, which is PC1.', b: [
      ['p', R`Both regression and PCA draw a "best line" through a cloud. Regression of $y$ on $x$ minimises <b>vertical</b> squared gaps, treating $x$ as exact. The PC1 line through the mean minimises <b>perpendicular</b> squared distances, treating both coordinates symmetrically. This is <b>total least squares</b>, the right tool when both variables carry error.`],
      ['an', R`Regression is rain falling straight down onto a roof; PCA is a magnet pulling each point to the nearest spot on a rod. Different pulls, different best positions.`],
      ['rule', 'Three slopes', R`With centred sums $S_{xx}, S_{yy}, S_{xy} > 0$: regression of $y$ on $x$ has slope $S_{xy}/S_{xx}$; regression of $x$ on $y$, drawn in the same plot, has slope $S_{yy}/S_{xy}$; the PC1 slope lies between them. The minimum perpendicular sum of squares is $(n - 1)\lambda_2$.`],
      ['viz', 'fit2d', 'Blue is the regression line (vertical red gaps). Green is the first principal component (dashed perpendicular gaps). Drag points and compare the slopes.', { pca: true, pts: [[5, 3], [1, -1], [4, 0], [2, 2]] }],
      ['ex', 'The four-point cloud', R`$S_{xx} = 10$, $S_{yy} = 10$, $S_{xy} = 6$.`, [
        R`$y$ on $x$: slope $0.6$.`,
        R`PC1: direction $(1,1)$, slope $1$.`,
        R`$x$ on $y$: slope $10/6 \approx 1.67$. Order $0.6 \lt 1 \lt 1.67$ ✓. Perpendicular SSE $= 3\cdot\frac43 = 4$.`]],
      ['trap', R`Regressing $y$ on $x$ when $x$ is noisy too. The slope is biased toward zero ("regression dilution"); the PC1 (total least squares) slope corrects for that when both errors have equal variance.`],
      ['ck', { k: 'num', q: R`For centred data with $S_{xx} = 8$, $S_{yy} = 2$, $S_{xy} = 2$, what is the regression slope of $y$ on $x$?`, a: 0.25, hint: R`$S_{xy}/S_{xx}$.`, sol: R`$2/8 = 0.25$.`, miss: [[1, R`$S_{yy}/S_{xy} = 1$ is the $x$-on-$y$ line.`], [4, R`Upside down: $S_{xy}/S_{xx}$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Whitening and the Mahalanobis distance', goal: 'Rescale scores to unit variance and measure how unusual a point is.', b: [
      ['p', R`Divide each score by the standard deviation of its component and the cloud becomes round: covariance $I$. This is <b>whitening</b>. Distance in whitened coordinates is the <b>Mahalanobis distance</b>, which accounts for the shape of the cloud: a step along a thin direction counts as more unusual than the same step along a long one.`],
      ['an', R`Being 2 metres off course on a wide motorway is normal; 2 metres off on a narrow footbridge is alarming. Mahalanobis distance measures "off course" relative to the width of the road in that direction.`],
      ['rule', 'Whitening', R`$$w = \Lambda_k^{-1/2}V_k^{T}(x - \mu), \qquad d_M^2(x) = (x - \mu)^{T}C^{-1}(x - \mu) = \sum_i\frac{z_i^2}{\lambda_i}$$ (all components, $C$ invertible). Whitened training scores have sample covariance $I$. Dividing by tiny $\lambda_i$ amplifies noise, so in practice small components are dropped or regularised.`],
      ['ex', 'How unusual is (5, 5)?', R`$\mu = (3,1)$, $\lambda = (16/3, 4/3)$, $v_1 = (1,1)/\sqrt2$, $v_2 = (1,-1)/\sqrt2$.`, [
        R`$x - \mu = (2, 4)$: $z_1 = 6/\sqrt2$, so $z_1^2 = 18$; $z_2 = -2/\sqrt2$, so $z_2^2 = 2$.`,
        R`$d_M^2 = 18/(16/3) + 2/(4/3) = 3.375 + 1.5 = 4.875$.`,
        R`Euclidean $\|x - \mu\|^2 = 20$; the long PC1 direction discounts most of it.`]],
      ['trap', R`Whitening with eigenvalues that are essentially zero. Their reciprocals explode and the "whitened" data is dominated by noise.`],
      ['ck', { k: 'num', q: R`Same model. What is $d_M^2$ for $x = (4, 0)$ (a training point)?`, a: 1.5, hint: R`$x - \mu = (1, -1)$: $z_1 = 0$, $z_2 = \sqrt2$.`, sol: R`$0 + 2/(4/3) = 1.5$.`, miss: [[2, R`That is the Euclidean squared distance; divide each $z_i^2$ by $\lambda_i$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'PCA before regression: a warning', goal: 'Explain principal component regression and why high variance is not the same as predictive value.', b: [
      ['p', R`<b>Principal component regression</b> (PCR) regresses $y$ on the first $k$ score columns instead of on all features. It removes collinearity (scores are uncorrelated) and reduces the number of coefficients. But PCA never looked at $y$: the response might depend on a low-variance direction that PCA throws away.`],
      ['an', R`Choosing a team by height alone, then asking it to win a chess tournament. The most variable trait is not necessarily the useful one.`],
      ['rule', 'Hard versus soft truncation', R`In SVD coordinates, least squares uses factor $1$ on every direction; PCR uses $1$ for $i \le k$ and $0$ for $i > k$; ridge uses the smooth factor $\sigma_i^2/(\sigma_i^2 + \lambda)$ (chapter 2). Supervised alternatives that do look at $y$: partial least squares, lasso. Choose $k$ or $\lambda$ by validation error, not by $R_k$.`],
      ['ex', 'A low-variance signal', R`Two features: $x_1$ varies a lot but is pure noise; $x_2$ varies little, and $y = 3x_2$ exactly.`, [
        R`PC1 lies along $x_1$, PC2 along $x_2$.`,
        R`PCR with $k = 1$ keeps only $x_1$: it predicts $y$ no better than its mean.`,
        R`Keeping PC2, the "unimportant" component, recovers $y$ perfectly.`]],
      ['trap', R`Fitting PCA on all rows, then cross-validating the regression on top. The PCA step saw the validation rows. Put PCA inside the cross-validation loop.`],
      ['ck', { k: 'choice', q: R`Ridge and PCR both damp small-$\sigma$ directions. What distinguishes them?`, o: [
        [R`Ridge shrinks smoothly; PCR keeps or drops each direction`, true, R`Filter factors $\sigma^2/(\sigma^2 + \lambda)$ versus $0/1$.`],
        [R`Only PCR uses the SVD`, false, R`Both are expressed through it.`],
        [R`Ridge drops the largest directions`, false, R`Ridge barely touches large $\sigma$.`]],
        hint: R`Compare filter factors.`, sol: R`Ridge: smooth factor; PCR: step function at $k$.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Computing PCA at scale', goal: 'Use power iteration and matrix-free products to find top components of huge data.', b: [
      ['p', R`With millions of rows you never form $C$. You only need products $X_cv$ and $X_c^{T}w$. <b>Power iteration</b> repeats $v \leftarrow Cv/\|Cv\|$; components along PC1 grow fastest, so $v$ turns toward $v_1$. Randomised SVD and Lanczos methods are faster cousins that find the top $k$ at once.`],
      ['an', R`Shaking a bowl of marbles repeatedly along random directions: each shake amplifies motion along the bowl's longest axis more than the others, until everything rolls along it.`],
      ['rule', 'Power iteration', R`$v^{(t+1)} = \dfrac{Cv^{(t)}}{\|Cv^{(t)}\|}$, with $Cv = X_c^{T}(X_cv)/(n - 1)$ computed without forming $C$. If $\lambda_1 > \lambda_2$ and the start has a component along $v_1$, the error shrinks like $(\lambda_2/\lambda_1)^t$. Then deflate (remove $v_1$) or iterate a block of $k$ vectors (subspace iteration).`],
      ['ex', 'Two steps by hand', R`$C = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$ (PC1 $\propto (2, 1)$), start $v = (1, 0)$.`, [
        R`$Cv = (5, 2)$: ratio of entries $2.5$.`,
        R`$C(5, 2) = (29, 14)$: ratio $\approx 2.07$.`,
        R`Next $C(29,14) = (173, 86)$: ratio $\approx 2.01$. Converging to $2$ at rate $\lambda_2/\lambda_1 = 1/6$ per step.`]],
      ['trap', R`Starting power iteration exactly perpendicular to $v_1$ (or using a tie $\lambda_1 = \lambda_2$). Then there is nothing to amplify, or no unique limit. Random starts avoid the first problem; ties need block methods.`],
      ['ck', { k: 'num', q: R`Eigenvalues $\lambda_1 = 10$, $\lambda_2 = 9$. By roughly what factor does the error shrink per power step?`, a: 0.9, hint: R`$\lambda_2/\lambda_1$.`, sol: R`$9/10 = 0.9$: slow. About 22 steps per extra digit of accuracy.`, miss: [[10 / 9, R`It is $\lambda_2/\lambda_1$, which is below 1.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Beyond linear PCA', goal: 'Place PCA among probabilistic PCA, autoencoders, kernel PCA and low-rank methods in ML.', b: [
      ['p', R`PCA is the linear, second-order core of a large family. <b>Probabilistic PCA</b> models $x = Wz + \mu + \varepsilon$ with Gaussian $z$ and noise; its maximum-likelihood $W$ spans the top eigenvectors. A <b>linear autoencoder</b> trained with squared error learns the same subspace. <b>Kernel PCA</b> runs the Gram trick (chapter 5) with a kernel $k(x_i, x_j)$ in place of dot products, finding curved structure. Low-rank ideas reappear in latent semantic analysis, recommender systems and low-rank fine-tuning of large models.`],
      ['an', R`PCA is the straight ruler of dimension reduction. Kernel PCA and autoencoders are flexible rulers that can follow a curve; probabilistic PCA is a ruler that also tells you how much to trust each measurement.`],
      ['rule', 'What each extension keeps', R`Probabilistic PCA: $\hat W = V_k(\Lambda_k - \sigma^2I)^{1/2}R$ for any rotation $R$, with $\hat\sigma^2$ the average of the discarded eigenvalues. Linear autoencoder: the optimal encoder–decoder product is the projector $V_kV_k^{T}$, but individual weights are determined only up to an invertible $k\times k$ mixing. Kernel PCA: eigen-decompose the centred kernel matrix $\tilde K = (I - \tfrac1n\mathbf 1\mathbf 1^{T})K(I - \tfrac1n\mathbf 1\mathbf 1^{T})$.`],
      ['ex', 'Probabilistic PCA noise level', R`Covariance eigenvalues $(5, 2, 0.4, 0.3, 0.2, 0.1)$; keep $k = 2$.`, [
        R`Discarded: $0.4, 0.3, 0.2, 0.1$; average $\hat\sigma^2 = 0.25$.`,
        R`Loadings scale: $\sqrt{5 - 0.25}$ and $\sqrt{2 - 0.25}$ along $v_1, v_2$.`,
        R`The model explains the dropped directions as isotropic noise of variance $0.25$.`]],
      ['trap', R`Expecting a linear autoencoder's weights to be the principal directions. It learns the right subspace, but any invertible mix of the basis gives the same reconstruction; extra constraints (orthogonality, weight decay) are needed to pin down $V_k$ itself.`],
      ['ck', { k: 'choice', q: R`A linear autoencoder with a 3-unit bottleneck is trained to minimise squared reconstruction error on centred data. What is guaranteed at the optimum?`, o: [
        [R`Its reconstructions equal projection onto the top-3 principal subspace`, true, R`Eckart–Young: that is the best rank-3 reconstruction.`],
        [R`Its encoder rows are exactly $v_1, v_2, v_3$`, false, R`Only the subspace is determined.`],
        [R`It captures nonlinear structure PCA misses`, false, R`A linear network cannot.`]],
        hint: R`Best rank-3 reconstruction.`, sol: R`The optimal reconstruction map is $V_3V_3^{T}$; the factorisation into encoder and decoder is not unique.` }],
      ['ck', { k: 'num', q: R`Covariance eigenvalues $(8, 3, 1, 1, 1)$, probabilistic PCA with $k = 2$. What is $\hat\sigma^2$?`, a: 1, hint: R`Average of the discarded eigenvalues.`, sol: R`$(1 + 1 + 1)/3 = 1$.`, miss: [[3, R`Average them, do not sum: $3/3 = 1$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Centred data with $n = 26$ rows has singular values $\sigma = (10, 5, 1)$. Give all three principal variances and the total variance.`, R`$\lambda_i = \sigma_i^2/(n - 1)$.`, R`$\lambda = (100, 25, 1)/25 = (4, 1, 0.04)$. Total $5.04$.`],
    [2, R`With $\sigma = (10, 5, 1)$ compute $R_1, R_2$ and choose $k$ for $\tau = 0.8$ and for $\tau = 0.95$.`, R`Squares $100, 25, 1$.`, R`Total $126$. $R_1 = 100/126 \approx 0.794$, $R_2 = 125/126 \approx 0.992$. $\tau = 0.8$: $R_1 \lt 0.8$, so $k = 2$. $\tau = 0.95$: $k = 2$.`],
    [2, R`Same data, $k = 1$. Give the squared reconstruction error and the discarded sample variance.`, R`Sum the discarded squares; divide by $n - 1$.`, R`$25 + 1 = 26$; discarded variance $26/25 = 1.04 = \lambda_2 + \lambda_3$ ✓.`],
    [2, R`$\mu = (2, 0, 1)$, $V_2 = \begin{bmatrix} 1 & 0 \\ 0 & 0.6 \\ 0 & 0.8 \end{bmatrix}$ (columns $v_1, v_2$), scores $z = (3, -5)$. Reconstruct the raw row.`, R`$\hat x = \mu + V_2z$.`, R`$V_2z = (3, -3, -4)$, so $\hat x = (5, -3, -3)$.`],
    [3, R`$n = 20$ observations of $p = 50$ features. Give the maximum rank of $X_c$, the number of columns in a thin SVD, and the minimum number of zero covariance eigenvalues.`, R`$\min(n - 1, p)$ and $\min(n, p)$.`, R`Rank $\le 19$. Thin SVD keeps $\min(20, 50) = 20$ columns (at least one with $\sigma = 0$). At least $50 - 19 = 31$ zero eigenvalues.`],
    [3, R`A standardised PCA has $\mu = (10, 2)$, $s = (2, 0.5)$ and $v_1 = (1, 1)/\sqrt2$ in standardised coordinates. Transform $x = (14, 2)$ and reconstruct it in raw units.`, R`$z = v_1^{T}D_s^{-1}(x - \mu)$, then $\hat x = \mu + D_sv_1z$.`, R`$D_s^{-1}(x - \mu) = (4/2, 0/0.5) = (2, 0)$; $z = 2/\sqrt2 = \sqrt2$. $\hat x = (10, 2) + D_s(1,1) = (10, 2) + (2, 0.5) = (12, 2.5)$.`],
    [3, R`A team standardises the full data set, fits PCA, then splits rows into train and test for a classifier. Name the leak and the fix.`, R`Which statistics saw the test rows?`, R`$\mu$, $s$ and $V_k$ (and possibly $k$) were computed using test rows, so test performance is optimistic. Fix: split first, fit scaler and PCA on training rows only (inside each cross-validation fold), then apply the stored transform to validation and test rows.`],
    [4, R`Prove $\|X_c - X_cV_kV_k^{T}\|_F^2 = \sum_{i > k}\sigma_i^2$.`, R`$X_cV_kV_k^{T} = U_k\Sigma_kV_k^{T}$; the Frobenius norm is invariant under orthogonal factors.`, R`$X_cV_k = U\Sigma V^{T}V_k = U_k\Sigma_k$, so $X_cV_kV_k^{T} = \sum_{i \le k}\sigma_iu_iv_i^{T}$. The difference is $\sum_{i > k}\sigma_iu_iv_i^{T}$, whose squared Frobenius norm is $\sum_{i > k}\sigma_i^2$ because the rank-one pieces $u_iv_i^{T}$ are orthonormal in the Frobenius inner product.`],
    [4, R`For orthonormal $W$ ($p\times k$), show $\|X_c - X_cWW^{T}\|_F^2 = \|X_c\|_F^2 - \operatorname{tr}(W^{T}X_c^{T}X_cW)$. Conclude that minimising reconstruction error and maximising captured variance pick the same subspace.`, R`Expand $\|A - B\|_F^2 = \operatorname{tr}(A^{T}A) - 2\operatorname{tr}(A^{T}B) + \operatorname{tr}(B^{T}B)$ with $P = WW^{T}$, $P^2 = P$.`, R`$\|X_c - X_cP\|_F^2 = \operatorname{tr}(X_c^{T}X_c) - 2\operatorname{tr}(X_c^{T}X_cP) + \operatorname{tr}(PX_c^{T}X_cP) = \operatorname{tr}(X_c^{T}X_c) - \operatorname{tr}(X_c^{T}X_cP)$, and $\operatorname{tr}(X_c^{T}X_cWW^{T}) = \operatorname{tr}(W^{T}X_c^{T}X_cW) = (n - 1)\operatorname{tr}(W^{T}CW)$. The first term is fixed, so minimum error equals maximum variance, attained at $W = V_k$ by Ky Fan.`],
    [4, R`Prove that among all lines in the plane, the one through the mean along $v_1$ minimises the sum of squared perpendicular distances, and that the minimum is $(n - 1)\lambda_2$.`, R`For a line through point $a$ with unit normal $u$, the squared distance of $x_i$ is $(u^{T}(x_i - a))^2$. Optimise $a$ first, then $u$.`, R`$\sum_i(u^{T}(x_i - a))^2$ is minimised over $a$ when $u^{T}a = u^{T}\mu$ (a one-variable least-squares problem whose answer is the mean), so the best line passes through $\mu$. Then the sum is $\sum_i(u^{T}(x_i - \mu))^2 = (n - 1)u^{T}Cu$, minimised by $u = v_2$ with value $(n - 1)\lambda_2$. The line's direction is perpendicular to $v_2$, i.e. along $v_1$.`],
    [4, R`Show that power iteration from $v^{(0)} = \sum_ic_iv_i$ with $c_1 \ne 0$ and $\lambda_1 > \lambda_2 \ge \dots \ge 0$ converges in direction to $\pm v_1$, with error ratio $(\lambda_2/\lambda_1)^t$.`, R`$C^tv^{(0)} = \sum_i c_i\lambda_i^tv_i$; factor out $c_1\lambda_1^t$.`, R`$C^tv^{(0)} = c_1\lambda_1^t\left(v_1 + \sum_{i \ge 2}\frac{c_i}{c_1}\left(\frac{\lambda_i}{\lambda_1}\right)^tv_i\right)$. Each correction term shrinks at least like $(\lambda_2/\lambda_1)^t \to 0$; normalisation removes the scalar, leaving $\pm v_1$ (sign of $c_1$).`]
  ]
});
}
