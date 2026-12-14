{
COURSE.push({
  id: 'c5', num: '5', title: 'Principal component analysis: the directions of spread', blurb: 'A cloud of data points usually spreads mostly along a few directions. You learn to centre data, build the covariance matrix, find those directions as eigenvectors, and read the new coordinates (scores) correctly.',
  lessons: [
    { id: 'l1', lv: 1, title: 'What PCA is for', goal: 'Describe the goal of PCA and set up the data matrix with observations as rows.', b: [
      ['p', R`You measure $p$ features (height, weight, arm span, ...) on $n$ people. Each person is a point in $p$-dimensional space. Often the cloud of points is nearly flat: it spreads a lot in a few directions and barely at all in the rest. <b>Principal component analysis</b> (PCA) finds those directions, ordered from most spread to least, so you can keep a few and drop the rest.`],
      ['an', R`Photographing a long loaf of bread: shoot it from the side and you see its full length; shoot it end-on and you see a small circle. PCA finds the "side view" automatically, in any number of dimensions.`],
      ['rule', 'Data matrix convention', R`$X$ is $n\times p$: rows are the $n$ observations, columns are the $p$ features. Principal directions live in feature space $\mathbb R^p$. Each observation gets one <b>score</b> per direction. PCA is unsupervised: there is no response $y$.`],
      ['ex', 'Shapes', R`500 flowers, 4 measurements each.`, [
        R`$X$ is $500\times 4$.`,
        R`Principal directions are vectors in $\mathbb R^4$ (one weight per measurement). There are at most 4.`,
        R`Keeping 2 directions turns each flower into 2 numbers you can plot.`]],
      ['trap', R`Putting observations in columns. Many formulas then transpose silently, and "directions" come out in observation space. Always check: rows = observations.`],
      ['ck', { k: 'vec', q: R`200 people, 5 measurements each. Give the shape of $X$.`, a: [200, 5], l: ['rows', 'columns'], hint: R`Rows are observations.`, sol: R`$200\times 5$.`, miss: [[[5, 200], R`Rows are observations (people), columns are features.`]] }],
      ['ck', { k: 'choice', q: R`In which space do the principal directions live?`, o: [
        [R`Feature space $\mathbb R^p$`, true, R`A direction is a recipe of feature weights.`],
        [R`Observation space $\mathbb R^n$`, false, R`Score vectors live there, not directions.`],
        [R`Response space`, false, R`PCA has no response.`]],
        hint: R`A direction is something you dot with one observation's features.`, sol: R`$v \in \mathbb R^p$ and the score of row $x_i$ is $(x_i - \mu)^{T}v$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Centre each feature', goal: 'Compute feature means and the centred data matrix.', b: [
      ['p', R`Spread is measured around the centre of the cloud, so first move the centre to the origin. For each feature (column) compute its mean and subtract it from every entry of that column.`],
      ['an', R`Before measuring how spread out a crowd is, you stand in the middle of it. Centring moves your viewpoint to the middle without changing how far apart the people are.`],
      ['rule', 'Centring', R`$$\mu_j = \frac1n\sum_i X_{ij}, \qquad X_c = X - \mathbf 1_n\mu^{T}.$$ $\mu$ is a $p$-entry column; $\mathbf 1_n\mu^{T}$ repeats $\mu^{T}$ in every row. Centring removes the mean offset without changing differences between observations. Every column of $X_c$ sums to zero.`],
      ['ex', 'Four points in the plane', R`Rows $(5,3), (1,-1), (4,0), (2,2)$.`, [
        R`$\mu_1 = (5 + 1 + 4 + 2)/4 = 3$, $\mu_2 = (3 - 1 + 0 + 2)/4 = 1$.`,
        R`Subtract $(3, 1)$ from every row: $X_c$ rows are $(2,2), (-2,-2), (1,-1), (-1,1)$.`,
        R`Check: each column of $X_c$ sums to $0$ ✓.`]],
      ['trap', R`Centring each row (subtracting a person's average across features). PCA centres each <b>column</b>: each feature across people.`],
      ['ck', { k: 'vec', q: R`Rows $(2, 7), (4, 1), (6, 4)$. Give $\mu$.`, a: [4, 4], l: ['μ₁', 'μ₂'], hint: R`Average each column.`, sol: R`$\mu_1 = 12/3 = 4$, $\mu_2 = 12/3 = 4$.`, miss: [[[12, 12], R`Those are column sums. Divide by $n = 3$.`]] }],
      ['ck', { k: 'vec', q: R`Same data. What is the centred first row?`, a: [-2, 3], l: ['col 1', 'col 2'], hint: R`$(2,7) - \mu$.`, sol: R`$(2 - 4, 7 - 4) = (-2, 3)$.` }]
    ]},
    { id: 'l3', lv: 2, title: 'The sample covariance matrix', goal: 'Build C = XcᵀXc / (n − 1) and read its entries.', b: [
      ['p', R`One matrix records all the spread of a centred cloud: the <b>sample covariance matrix</b>. Its diagonal entries are the variances of the features; its off-diagonal entries are covariances, which say whether two features rise and fall together.`],
      ['an', R`A covariance matrix is the cloud's "fingerprint" up to second order: how wide it is along each axis and how it tilts.`],
      ['rule', 'Sample covariance', R`$$C = \frac{X_c^{T}X_c}{n - 1}, \qquad n > 1.$$ $C$ is $p\times p$, symmetric and positive semidefinite (PSD): $v^{T}Cv = \|X_cv\|^2/(n - 1) \ge 0$. $C_{jj}$ is the sample variance of feature $j$; $C_{jk}$ the sample covariance of features $j$ and $k$.`],
      ['ex', 'Covariance of the four points', R`$X_c$ rows $(2,2), (-2,-2), (1,-1), (-1,1)$, $n = 4$.`, [
        R`$X_c^{T}X_c$: column dot products. Feature 1 with itself: $4 + 4 + 1 + 1 = 10$; feature 2 with itself: $10$; cross: $4 + 4 - 1 - 1 = 6$.`,
        R`$C = \frac13\begin{bmatrix} 10 & 6 \\ 6 & 10 \end{bmatrix} = \begin{bmatrix} 10/3 & 2 \\ 2 & 10/3 \end{bmatrix}$.`,
        R`Positive covariance: the cloud tilts up to the right.`]],
      ['trap', R`Forgetting to centre first. $X^{T}X/(n - 1)$ on raw data mixes in the means and is not the covariance. Another slip: dividing by $n$ here when the course convention is $n - 1$; both appear in the wild, so state which you use.`],
      ['ck', { k: 'num', q: R`Centred rows $(1, 2), (-1, 0), (0, -2)$. What is $C_{12}$?`, a: 1, hint: R`Cross dot product of the two columns, divided by $n - 1 = 2$.`, sol: R`$1\cdot 2 + (-1)\cdot 0 + 0\cdot(-2) = 2$, divided by 2: $C_{12} = 1$.`, miss: [[2, R`Divide by $n - 1 = 2$.`], [2 / 3, R`Divide by $n - 1 = 2$, not $n = 3$.`]] }],
      ['ck', { k: 'num', q: R`Same data. What is $C_{22}$, the variance of feature 2?`, a: 4, hint: R`$(4 + 0 + 4)/2$.`, sol: R`$(2^2 + 0^2 + (-2)^2)/2 = 4$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Variance along a direction', goal: 'Compute the variance of the data projected on a unit vector as vᵀCv.', b: [
      ['p', R`Pick a direction, a unit vector $v$. Project every centred point onto it: point $i$ becomes the single number $z_i = (x_i - \mu)^{T}v$. The variance of those numbers is the spread "seen" along $v$. It has a neat matrix form.`],
      ['an', R`Shine a light perpendicular to a line and look at the points' shadows on that line. Wide shadows: much variance along that direction. Bunched shadows: little.`],
      ['rule', 'Projected variance', R`$$z = X_cv, \qquad \operatorname{Var}_{\text{sample}}(z) = \frac{\|X_cv\|^2}{n - 1} = v^{T}Cv \quad (\|v\| = 1).$$ Directions must be unit length to be compared fairly.`],
      ['viz', 'pca2d', 'Turn the direction slider. Blue dots are the shadows on the line; the variance along v changes, but variance along v plus the perpendicular leftover is always the total tr C. Press "Snap to PC1".', { pts: [[5, 3], [1, -1], [4, 0], [2, 2]], th: 0 }],
      ['ex', 'Three directions', R`$C = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$.`, [
        R`$v = (1, 0)$: $v^{T}Cv = 5$ (just $C_{11}$).`,
        R`$v = (0, 1)$: $C_{22} = 2$.`,
        R`$v = (1,1)/\sqrt2$: $\frac12(5 + 2 + 2 + 2) = 5.5$, more than either axis.`]],
      ['trap', R`Using $v = (1, 1)$ without normalising: $v^{T}Cv = 11$, double the true $5.5$. Scaling $v$ by $c$ scales the "variance" by $c^2$, so only unit vectors compare fairly.`],
      ['ck', { k: 'num', q: R`$C = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$, $v = (1, -1)/\sqrt 2$. Compute $v^{T}Cv$.`, a: 1.5, hint: R`$\frac12(C_{11} - 2C_{12} + C_{22})$.`, sol: R`$\frac12(5 - 4 + 2) = 1.5$.`, miss: [[3, R`Divide by $\|(1,-1)\|^2 = 2$.`], [5.5, R`The cross term flips sign for $(1, -1)$: $-2C_{12}$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The best direction is the top eigenvector', goal: 'Find the direction of maximum variance by solving Cv = λv.', b: [
      ['p', R`Which unit $v$ makes $v^{T}Cv$ largest? The answer is an eigenvector of $C$ for its largest eigenvalue, and the maximum variance equals that eigenvalue. That direction is the <b>first principal component</b> (PC1).`],
      ['an', R`Spin a stick inside the cloud until its shadows spread the widest. The stick then lies along the cloud's long axis, and that axis is the direction $C$ only stretches, never turns.`],
      ['rule', 'First principal direction', R`$$\max_{\|v\| = 1} v^{T}Cv = \lambda_1, \quad \text{attained at } Cv_1 = \lambda_1v_1,$$ where $\lambda_1$ is the largest eigenvalue of the symmetric PSD matrix $C$. ($v^{T}Cv/v^{T}v$ is called the Rayleigh quotient.)`],
      ['ex', 'PC1 of a 2×2 covariance', R`$C = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$.`, [
        R`Characteristic polynomial: $\lambda^2 - 7\lambda + (10 - 4) = (\lambda - 6)(\lambda - 1)$.`,
        R`$\lambda_1 = 6$: $(C - 6I)v = 0$ reads $-v_1 + 2v_2 = 0$, so $v_1 = (2, 1)/\sqrt5$.`,
        R`Check: $v_1^{T}Cv_1 = \frac15(20 + 8 + 2) = 6$ ✓, bigger than the 5.5 found at 45°.`]],
      ['trap', R`Picking the feature with the largest variance as PC1. PC1 is usually a mixture of features; here it tilts toward feature 1 but includes feature 2.`],
      ['ck', { k: 'num', q: R`$C = \begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$. What is the largest possible variance along a unit direction?`, a: 4, hint: R`Largest eigenvalue. Try $v = (1,1)/\sqrt2$.`, sol: R`Eigenvalues $3 \pm 1$; $\lambda_1 = 4$ along $(1,1)/\sqrt 2$.`, miss: [[3, R`3 is the variance along an axis. A tilted direction does better.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'All the principal directions', goal: 'Diagonalise C to get every principal direction and its variance, and the total variance.', b: [
      ['p', R`After PC1, the next best direction <b>perpendicular to it</b> is PC2, and so on. All of them together are the orthonormal eigenvectors of $C$, sorted by eigenvalue. The spectral theorem guarantees a symmetric $C$ has such a basis.`],
      ['an', R`An ellipse-shaped cloud has a long axis and a short axis at right angles. In $p$ dimensions the cloud is an ellipsoid with $p$ perpendicular axes; the principal directions are those axes, longest first.`],
      ['rule', 'Principal directions', R`$$Cv_i = \lambda_iv_i, \quad V^{T}V = I, \quad \lambda_1 \ge \dots \ge \lambda_p \ge 0, \quad C = V\Lambda V^{T}.$$ $\lambda_i$ is the variance along $v_i$. Total variance $\operatorname{tr}C = \sum_j C_{jj} = \sum_i\lambda_i$. The share captured by PC $i$ is $\lambda_i/\sum_j\lambda_j$.`],
      ['ex', 'The four-point cloud', R`$C = \begin{bmatrix} 10/3 & 2 \\ 2 & 10/3 \end{bmatrix}$.`, [
        R`Symmetric with equal diagonal: eigenvectors $(1,1)/\sqrt2$ and $(1,-1)/\sqrt2$.`,
        R`$\lambda_1 = 10/3 + 2 = 16/3$, $\lambda_2 = 10/3 - 2 = 4/3$.`,
        R`Total $20/3 = \operatorname{tr}C$ ✓. PC1 share $= (16/3)/(20/3) = 0.8$.`]],
      ['trap', R`Expecting the eigenvalues to equal the diagonal entries. They do only when $C$ is diagonal (uncorrelated features). The <b>sum</b> always matches the trace, though.`],
      ['ck', { k: 'num', q: R`$C = \begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$ has eigenvalues 6 and 1. What share of the total variance does PC1 capture? (2 decimal places)`, a: 6 / 7, hint: R`$\lambda_1/(\lambda_1 + \lambda_2)$.`, sol: R`$6/7 \approx 0.86$.`, miss: [[6 / 5, R`Divide by the total $6 + 1 = 7$.`], [5 / 7, R`Use the eigenvalue 6, not the diagonal entry 5.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Scores: the data in new coordinates', goal: 'Compute score columns Z = XcV and show they are uncorrelated.', b: [
      ['p', R`Re-describe each observation by its coordinates along the principal directions. These coordinates are the <b>scores</b>. Score column $i$ holds one number per observation: how far along $v_i$ that observation sits. The new coordinates have a special property: different score columns are uncorrelated.`],
      ['an', R`Rotating a map so north points along the main road. Positions are the same; you just measure them along the road and across it, and "along" and "across" no longer interfere.`],
      ['rule', 'Scores', R`$$Z = X_cV, \qquad \frac{Z^{T}Z}{n - 1} = V^{T}CV = \operatorname{diag}(\lambda_i).$$ Each score column $z_i = X_cv_i$ has $n$ entries, sample mean $0$, sample variance $\lambda_i$, and zero sample covariance with every other score column.`],
      ['ex', 'Scores of the four points', R`$X_c$ rows $(2,2), (-2,-2), (1,-1), (-1,1)$; $v_1 = (1,1)/\sqrt2$, $v_2 = (1,-1)/\sqrt2$.`, [
        R`$z_1 = (4, -4, 0, 0)/\sqrt2 = (2\sqrt2, -2\sqrt2, 0, 0)$; variance $(8 + 8)/3 = 16/3 = \lambda_1$ ✓.`,
        R`$z_2 = (0, 0, \sqrt2, -\sqrt2)$; variance $4/3 = \lambda_2$ ✓.`,
        R`$z_1^{T}z_2 = 0$: uncorrelated ✓.`]],
      ['trap', R`Calling the directions $V$ "the reduced data". $V$ is $p\times k$: recipes. The reduced data is $Z$ ($n\times k$): one row per observation.`],
      ['ck', { k: 'num', q: R`What is the PC2 score of the centred point $(1, -1)$? (2 decimal places or exact)`, a: Math.SQRT2, hint: R`$(1, -1)\cdot(1,-1)/\sqrt2$.`, sol: R`$2/\sqrt2 = \sqrt2 \approx 1.41$.`, miss: [[2, R`Divide by $\|(1,-1)\| = \sqrt 2$: the direction must be unit length.`], [0, R`That is its PC1 score.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Two-by-two PCA in closed form', goal: 'Get both eigenvalues and the PC1 angle of a 2×2 covariance from a formula.', b: [
      ['p', R`For two features you never need a characteristic polynomial. The eigenvalues sit symmetrically around the average variance, and the tilt angle of PC1 comes from one arctangent.`],
      ['an', R`The two eigenvalues are like two ends of a seesaw balanced at the average variance $m$. The more unequal the variances and the bigger the covariance, the further apart the ends.`],
      ['rule', 'Symmetric 2×2 eigen-formula', R`For $C = \begin{bmatrix} a & b \\ b & c \end{bmatrix}$: $$\lambda_{1,2} = m \pm d, \quad m = \frac{a + c}2, \quad d = \sqrt{\left(\tfrac{a - c}{2}\right)^2 + b^2},$$ and PC1 makes angle $\theta$ with the first axis where $\tan 2\theta = \dfrac{2b}{a - c}$ (choose the solution that gives $\lambda_1$).`],
      ['ex', 'Back to C = [5 2; 2 2]', R`$a = 5$, $b = 2$, $c = 2$.`, [
        R`$m = 3.5$, $d = \sqrt{1.5^2 + 4} = \sqrt{6.25} = 2.5$.`,
        R`$\lambda_1 = 6$, $\lambda_2 = 1$ ✓.`,
        R`$\tan 2\theta = 4/3$, so $2\theta \approx 53.1^\circ$, $\theta \approx 26.6^\circ$: the direction $(2, 1)$ ✓.`]],
      ['trap', R`Forgetting the factor $\frac12$ inside the square root: $\sqrt{(a - c)^2 + b^2}$ is wrong. Test on $C = I$: you must get $d = 0$.`],
      ['ck', { k: 'num', q: R`$C = \begin{bmatrix} 6 & 2 \\ 2 & 3 \end{bmatrix}$. What is $\lambda_1$?`, a: 7, hint: R`$m = 4.5$, $d = \sqrt{1.5^2 + 2^2}$.`, sol: R`$d = \sqrt{2.25 + 4} = 2.5$, so $\lambda_1 = 7$ and $\lambda_2 = 2$. Check: sum $9 = 6 + 3$ ✓, product $14 = 18 - 4$ ✓.`, miss: [[4.5 + Math.sqrt(9 + 4), R`Use $\frac{a - c}{2} = 1.5$, not $a - c = 3$.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Signs, ties and zero directions', goal: 'Know what in PCA is unique and what is an arbitrary choice.', b: [
      ['p', R`Three things in PCA are not uniquely determined, and confusing them with real differences causes bugs. A direction's <b>sign</b> is arbitrary. When eigenvalues <b>tie</b>, any orthonormal basis of the tied eigenspace is valid. A <b>zero</b> eigenvalue means the data has no spread at all in that direction.`],
      ['an', R`A compass needle along a road: pointing "north along the road" or "south along the road" describes the same road. On a perfectly round lake (a tie) there is no "long axis" to point along at all.`],
      ['rule', 'What is and is not unique', R`$$z_i = X_cv_i, \qquad (-z_i)(-v_i)^{T} = z_iv_i^{T}.$$ Negating a direction negates its scores but preserves variance and reconstruction. Within a repeated eigenspace any orthonormal basis is valid; choosing $k$ components that cut through a tie makes the selected subspace non-unique. Zero eigenvalues give score columns that are identically zero.`],
      ['viz', 'pca2d', 'These four points form a perfect plus sign: λ₁ = λ₂. Turn the slider: every direction has the same variance. Then drag one point and the tie breaks.', { pts: [[2, 0], [-2, 0], [0, 2], [0, -2]], th: 30 }],
      ['ex', 'A zero direction', R`Points $(1, 2), (2, 4), (3, 6)$ all lie on the line through $(1, 2)$.`, [
        R`$\mu = (2, 4)$; centred rows $(-1,-2), (0,0), (1,2)$.`,
        R`$C = \frac12\begin{bmatrix} 2 & 4 \\ 4 & 8 \end{bmatrix} = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$, eigenvalues $5$ and $0$.`,
        R`PC2 $= (2,-1)/\sqrt5$ has scores $(0, 0, 0)$: no spread across the line.`]],
      ['trap', R`Comparing PCA results from two programs and concluding they disagree because loadings have opposite signs. Fix a sign convention (for example, largest entry positive) before comparing.`],
      ['ck', { k: 'choice', q: R`Program A returns $v_1 = (0.6, 0.8)$; program B returns $(-0.6, -0.8)$ on the same data. What is true?`, o: [
        [R`Both are correct; scores differ only in sign`, true, R`Sign is arbitrary; variance and reconstruction agree.`],
        [R`One program has a bug`, false, R`Eigenvectors are defined only up to sign.`],
        [R`B's PC1 captures negative variance`, false, R`$v^{T}Cv$ is unchanged by $v \to -v$.`]],
        hint: R`$(-v)^{T}C(-v) = v^{T}Cv$.`, sol: R`Both are unit eigenvectors for $\lambda_1$.` }],
      ['ck', { k: 'num', q: R`Data points $(1, 3), (2, 6), (4, 12)$. What is $\lambda_2$, the smaller eigenvalue of $C$?`, a: 0, hint: R`All points lie on one line through the origin.`, sol: R`Every centred point is a multiple of $(1, 3)$, so there is no spread perpendicular to it: $\lambda_2 = 0$.` }]
    ]},
    { id: 'l10', lv: 3, title: 'To standardise or not', goal: 'Decide whether to scale features, and compute standardised data.', b: [
      ['p', R`Variance depends on units. Measure height in millimetres instead of metres and its variance grows a million-fold, so PC1 swings toward height. <b>Standardising</b> divides each centred column by its standard deviation so every feature has variance 1. It is an extra modelling choice, not part of the definition of PCA.`],
      ['an', R`Comparing athletes on sprint time (seconds) and long jump (centimetres) without converting would let centimetres dominate just because the numbers are bigger. Standardising puts every event on a "how many standard deviations above average" scale.`],
      ['rule', 'Standardisation', R`$$X_{\text{std},ij} = \frac{X_{ij} - \mu_j}{s_j}, \qquad s_j = \sqrt{C_{jj}} > 0.$$ PCA on standardised data is PCA of the <b>correlation</b> matrix. Constant columns have $s_j = 0$ and must be removed or handled explicitly. Store the fitted $\mu$ and $s$ to transform later inputs the same way.`],
      ['ex', 'Units decide PC1', R`Raw $C = \begin{bmatrix} 100 & 6 \\ 6 & 1 \end{bmatrix}$ (feature 1 in small units).`, [
        R`Raw PCA: $m = 50.5$, $d = \sqrt{49.5^2 + 36} \approx 49.86$, so $\lambda_1 \approx 100.36$ with PC1 almost exactly feature 1.`,
        R`Correlation $\rho = 6/\sqrt{100\cdot 1} = 0.6$, so the correlation matrix is $\begin{bmatrix} 1 & 0.6 \\ 0.6 & 1 \end{bmatrix}$.`,
        R`Standardised PCA: PC1 $= (1,1)/\sqrt2$ with $\lambda_1 = 1.6$: both features count equally.`]],
      ['trap', R`Standardising by default. When features share meaningful units (pixel intensities, gene counts on one scale), scaling can amplify noise in nearly constant features. Decide from the meaning of the units.`],
      ['ck', { k: 'vec', q: R`A feature takes values $(2, 4, 6)$ on three observations. Give its standardised values (use $n - 1$).`, a: [-1, 0, 1], l: ['obs 1', 'obs 2', 'obs 3'], hint: R`$\mu = 4$; $s = \sqrt{(4 + 0 + 4)/2}$.`, sol: R`$s = \sqrt 4 = 2$, so $((2 - 4)/2, 0, (6 - 4)/2) = (-1, 0, 1)$.`, miss: [[[-2, 0, 2], R`You centred but did not divide by $s = 2$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Why the top eigenvector wins: the proof', goal: 'Prove the maximum-variance property and its k-dimensional version.', b: [
      ['p', R`Write any unit vector in the eigenbasis of $C$. The variance becomes a weighted average of the eigenvalues, with weights that sum to one. A weighted average can never beat its largest entry.`],
      ['an', R`Mixing paints of different brightness: the mixture is never brighter than the brightest paint. The eigenvalues are the paints; $c_i^2$ are the mixing proportions.`],
      ['rule', 'Rayleigh and Ky Fan', R`If $v = \sum_i c_iv_i$ with $\sum_i c_i^2 = 1$, then $$v^{T}Cv = \sum_i\lambda_ic_i^2 \le \lambda_1.$$ For $k$ orthonormal directions (columns of $W$, $p\times k$, $W^{T}W = I$): $$\max_W \operatorname{tr}(W^{T}CW) = \lambda_1 + \dots + \lambda_k,$$ attained by $W = V_k$ (Ky Fan). Restricting to $v \perp v_1$ gives $\lambda_2$ (Courant–Fischer).`],
      ['ex', 'A mixture direction', R`$\lambda = (6, 1)$, and $v$ makes a $45^\circ$ angle with $v_1$.`, [
        R`$c_1 = \cos 45^\circ$, $c_2 = \sin 45^\circ$, so $c_1^2 = c_2^2 = 1/2$.`,
        R`$v^{T}Cv = 6\cdot\frac12 + 1\cdot\frac12 = 3.5$.`,
        R`Between $\lambda_2 = 1$ and $\lambda_1 = 6$, as the inequality promises ✓.`]],
      ['trap', R`Thinking PC2 is "the second-best direction overall". The second-best unconstrained direction is arbitrarily close to PC1. PC2 is the best direction perpendicular to PC1.`],
      ['ck', { k: 'num', q: R`$\lambda = (6, 1)$. A unit $v$ makes angle $60^\circ$ with $v_1$. Compute $v^{T}Cv$.`, a: 2.25, hint: R`$c_1^2 = \cos^2 60^\circ = 1/4$, $c_2^2 = 3/4$.`, sol: R`$6/4 + 3/4 = 2.25$.`, miss: [[4.75, R`Swapped weights: $\cos^2 60^\circ = 1/4$ goes with $\lambda_1$.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Zero covariance is not independence', goal: 'Recognise nonlinear structure that PCA cannot see.', b: [
      ['p', R`PCA's scores are uncorrelated, which means no <b>linear</b> relationship between them. They can still be tightly related in a curved way. PCA only sees second-order (covariance) structure.`],
      ['an', R`Points on a smile-shaped curve: left and right halves cancel, so the covariance between $x$ and $y$ is zero, yet knowing $x$ tells you $y$ exactly.`],
      ['rule', 'Uncorrelated versus independent', R`Zero sample covariance between score columns does not rule out a nonlinear relation. Independence implies zero covariance, not conversely (except for jointly Gaussian data). Methods that look beyond covariance: independent component analysis, kernel PCA, autoencoders, manifold learning.`],
      ['ex', 'A parabola', R`Points $(-1, 1), (0, 0), (1, 1)$: $y = x^2$ exactly.`, [
        R`$\bar x = 0$, $\bar y = 2/3$.`,
        R`$\sum(x_i - \bar x)(y_i - \bar y) = (-1)(1/3) + 0 + (1)(1/3) = 0$.`,
        R`Covariance $0$, yet $y$ is a function of $x$. PCA reports two uncorrelated directions and misses the curve.`]],
      ['trap', R`Concluding "PC1 and PC2 are unrelated, so I can model them separately". Uncorrelated is a much weaker statement.`],
      ['ck', { k: 'choice', q: R`Two score columns have sample covariance $0$. What follows?`, o: [
        [R`No linear relation between them in this sample`, true, R`That is exactly what zero covariance means.`],
        [R`They are statistically independent`, false, R`Only for jointly Gaussian data.`],
        [R`Neither carries information about the other`, false, R`A curved relation can carry complete information.`]],
        hint: R`Remember the parabola.`, sol: R`Zero covariance means no best-fit slope; nonlinear dependence is still possible.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Many features, few observations: the Gram trick', goal: 'Compute PCA from the n × n matrix XcXcᵀ when p is huge.', b: [
      ['p', R`Face images can have $p = 10^{5}$ pixels but only $n = 300$ photos. The $p\times p$ covariance matrix is enormous; the $n\times n$ matrix $X_cX_c^{T}$ is small. Both share the same nonzero eigenvalues, and their eigenvectors convert into each other with one multiplication. This is how "eigenfaces" were first computed, and it is the seed of kernel PCA.`],
      ['an', R`Instead of comparing every pixel with every pixel, compare every photo with every photo. With few photos the second table is far smaller, and it holds the same information about the main directions.`],
      ['rule', 'Gram trick', R`If $X_cX_c^{T}u = \mu u$ with $\mu > 0$, then $v = X_c^{T}u$ satisfies $X_c^{T}X_c\,v = \mu v$. Normalise $v/\|v\|$ (note $\|X_c^{T}u\|^2 = \mu\|u\|^2$). Covariance eigenvalues are $\mu/(n - 1)$. The $n\times n$ Gram matrix has entries $(x_i - \mu)^{T}(x_j - \mu)$: only dot products between observations are needed.`],
      ['ex', 'Four points, Gram side', R`$X_c$ rows $(2,2), (-2,-2), (1,-1), (-1,1)$.`, [
        R`$X_cX_c^{T} = \begin{bmatrix} 8 & -8 & 0 & 0 \\ -8 & 8 & 0 & 0 \\ 0 & 0 & 2 & -2 \\ 0 & 0 & -2 & 2 \end{bmatrix}$, nonzero eigenvalues $16$ and $4$.`,
        R`$u = (1, -1, 0, 0)$ has eigenvalue $16$; $v = X_c^{T}u = (4, 4)$, normalised $(1,1)/\sqrt2$ ✓ PC1.`,
        R`$16/(n - 1) = 16/3 = \lambda_1$ ✓.`]],
      ['trap', R`Forgetting to normalise $v = X_c^{T}u$. Its length is $\sqrt{\mu}\,\|u\|$, not 1.`],
      ['ck', { k: 'num', q: R`In the example, the Gram eigenvector $u = (0, 0, 1, -1)$ has eigenvalue $4$. What covariance eigenvalue does it correspond to? (exact or 2 decimal places)`, a: 4 / 3, hint: R`Divide by $n - 1 = 3$.`, sol: R`$4/3 = \lambda_2$, with direction $X_c^{T}u = (2, -2) \propto (1,-1)/\sqrt2$.`, miss: [[4, R`That is the Gram eigenvalue; divide by $n - 1$.`], [1, R`Divide by $n - 1 = 3$, not $n = 4$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Centre the data with rows $(1, 4), (3, 0), (5, 2)$.`, R`Column means first.`, R`$\mu = (3, 2)$; $X_c$ rows $(-2, 2), (0, -2), (2, 0)$. Columns sum to zero ✓.`],
    [1, R`For the centred data above, compute $C$.`, R`$C = X_c^{T}X_c/(n - 1)$ with $n - 1 = 2$.`, R`Column 1 squared: $4 + 0 + 4 = 8$; column 2: $4 + 4 + 0 = 8$; cross: $-4 + 0 + 0 = -4$. $C = \begin{bmatrix} 4 & -2 \\ -2 & 4 \end{bmatrix}$.`],
    [2, R`For $C = \begin{bmatrix} 4 & -2 \\ -2 & 4 \end{bmatrix}$ find both principal directions, their variances and PC1's share.`, R`Equal diagonal: eigenvectors $(1, \pm 1)/\sqrt2$.`, R`$(1,-1)/\sqrt2$: $\lambda = 4 + 2 = 6$. $(1,1)/\sqrt2$: $\lambda = 2$. PC1 $= (1,-1)/\sqrt2$, share $6/8 = 0.75$.`],
    [2, R`Compute the PC1 scores of the centred rows $(-2, 2), (0, -2), (2, 0)$ using $v_1 = (1, -1)/\sqrt2$, and verify their sample variance is 6.`, R`Dot each row with $v_1$.`, R`$z_1 = (-4, 2, 2)/\sqrt2 = (-2\sqrt2, \sqrt2, \sqrt2)$. Mean $0$; variance $(8 + 2 + 2)/2 = 6$ ✓.`],
    [2, R`$C = \begin{bmatrix} 9 & 0 \\ 0 & 4 \end{bmatrix}$. What are the principal directions and variances? What is the variance along $(3, 4)/5$?`, R`Diagonal covariance: the axes are the directions.`, R`PC1 $= (1, 0)$ with 9, PC2 $= (0, 1)$ with 4. Along $(0.6, 0.8)$: $9(0.36) + 4(0.64) = 3.24 + 2.56 = 5.8$, between 4 and 9 ✓.`],
    [3, R`Show that replacing $v_i$ by $-v_i$ leaves the variance $v_i^{T}Cv_i$ and the rank-one reconstruction $z_iv_i^{T}$ unchanged.`, R`Track the two minus signs.`, R`$(-v)^{T}C(-v) = v^{T}Cv$. Scores become $X_c(-v_i) = -z_i$, and $(-z_i)(-v_i)^{T} = z_iv_i^{T}$.`],
    [3, R`Raw $C = \begin{bmatrix} 100 & 6 \\ 6 & 1 \end{bmatrix}$. Compute both raw eigenvalues and the correlation-matrix eigenvalues. Which PCA treats the features more equally?`, R`Use the 2×2 formula for both.`, R`Raw: $m = 50.5$, $d = \sqrt{2450.25 + 36} \approx 49.862$: $\lambda \approx 100.36, 0.64$. Correlation $\begin{bmatrix} 1 & 0.6 \\ 0.6 & 1 \end{bmatrix}$: $\lambda = 1.6, 0.4$ along $(1, \pm1)/\sqrt2$. The standardised version weights both features equally; the raw one is dominated by feature 1's units.`],
    [3, R`Data rows $(1,0), (-1,0), (0,1), (0,-1)$. Show $C$ is a multiple of $I$, and explain why both $\{(1,0), (0,1)\}$ and $\{(1,1)/\sqrt2, (1,-1)/\sqrt2\}$ are valid principal bases.`, R`Already centred.`, R`$X_c^{T}X_c = \operatorname{diag}(2, 2)$, so $C = \frac23 I$. Every unit vector is an eigenvector with $\lambda = 2/3$. Any orthonormal pair is a valid basis: a tie.`],
    [4, R`Prove that score columns are uncorrelated: $Z^{T}Z/(n - 1) = \operatorname{diag}(\lambda_i)$, and that every score column has sample mean zero.`, R`$Z = X_cV$ and $C = V\Lambda V^{T}$. For the mean use $\mathbf 1^{T}X_c = 0$.`, R`$Z^{T}Z/(n - 1) = V^{T}X_c^{T}X_cV/(n - 1) = V^{T}CV = V^{T}V\Lambda V^{T}V = \Lambda$. Means: $\mathbf 1^{T}Z = \mathbf 1^{T}X_cV = 0$.`],
    [4, R`Prove $\operatorname{rank}(C) \le n - 1$. What does this imply for $p = 1000$ features and $n = 50$ observations?`, R`Columns of $X_c$ are perpendicular to $\mathbf 1$.`, R`$\mathbf 1^{T}X_c = 0$, so the rows of $X_c$ are linearly dependent and $\operatorname{rank}X_c \le n - 1$; $\operatorname{rank}C = \operatorname{rank}X_c$. With $n = 50$, at most 49 eigenvalues are positive and at least 951 are exactly zero.`],
    [4, R`Prove the Gram trick: if $X_cX_c^{T}u = \mu u$ with $\mu > 0$, $u \ne 0$, then $v = X_c^{T}u$ is a nonzero eigenvector of $X_c^{T}X_c$ with eigenvalue $\mu$, and $\|v\|^2 = \mu\|u\|^2$.`, R`Multiply the eigen-equation on the left by $X_c^{T}$.`, R`$X_c^{T}X_c(X_c^{T}u) = X_c^{T}(\mu u) = \mu X_c^{T}u$. $\|v\|^2 = u^{T}X_cX_c^{T}u = \mu\|u\|^2 > 0$, so $v \ne 0$.`]
  ]
});
}
