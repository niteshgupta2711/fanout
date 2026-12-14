{
COURSE.push({
  id: 'c1', num: '1', title: 'Least squares: the best answer to an impossible system', blurb: 'When there are more equations than unknowns there is usually no exact solution. You learn to find the closest one, prove it is the best, and check your answer in one line.',
  lessons: [
    { id: 'l1', lv: 1, title: 'More equations than unknowns', goal: 'Recognise an overdetermined system and see why it usually has no exact solution.', b: [
      ['p', R`Suppose you measure something three times and want a straight line $y = C + Dt$ through the points $(t, y) = (0, 6), (1, 0), (2, 0)$. Each point gives one equation. That is three equations for only two unknowns, $C$ and $D$. A system like this is called <b>overdetermined</b>: more equations (rows) than unknowns (columns).`],
      ['p', R`Write the three equations as one matrix equation $A\beta = y$. Each row of $A$ holds what multiplies $C$ and $D$ in one equation:`],
      ['p', R`$$\underbrace{\begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}}_{A}\underbrace{\begin{bmatrix} C \\ D \end{bmatrix}}_{\beta} = \underbrace{\begin{bmatrix} 6 \\ 0 \\ 0 \end{bmatrix}}_{y}$$`],
      ['an', R`Three friends each tell you where to meet, and two numbers can only satisfy two of them. You cannot please everyone, so you look for the compromise that leaves the group least unhappy overall.`],
      ['rule', 'Overdetermined system', R`$A$ is $m\times n$ with $m > n$ (more rows than columns), $\beta$ has $n$ unknowns and $y$ has $m$ entries. An exact solution exists only when $y$ is a combination of the columns of $A$, that is $y \in \operatorname{Col}(A)$. With noisy data that almost never happens.`],
      ['ex', 'Try to fit the three points exactly', R`Can a line pass through $(0,6), (1,0), (2,0)$?`, [
        R`The first equation $C + 0D = 6$ gives $C = 6$.`,
        R`The second, $C + D = 0$, then gives $D = -6$.`,
        R`The third needs $C + 2D = 0$, but $6 + 2(-6) = -6 \ne 0$ ✗.`,
        R`No line works. The system is <b>inconsistent</b>. Least squares will choose the line that misses by the least, measured in a precise way.`]],
      ['trap', R`Thinking "no exact solution" means "no answer". Least squares always has an answer. It changes the question from "solve $A\beta = y$" to "make $A\beta$ as close to $y$ as possible".`],
      ['ck', { k: 'num', q: R`Using the line through the first two points ($C = 6$, $D = -6$), how far is the third point's observed $y$ above the line's prediction at $t = 2$? (observed minus predicted)`, a: 6, hint: R`Predict with $C + 2D$, then subtract from the observed value $0$.`, sol: R`Prediction $6 + 2(-6) = -6$. Observed minus predicted $= 0 - (-6) = 6$.`, miss: [[-6, R`That is predicted minus observed. A residual is observed minus predicted: $0 - (-6) = 6$.`]] }],
      ['ck', { k: 'choice', q: R`A model has 4 unknown coefficients and you have 50 observations. What is the shape of $A$?`, o: [
        [R`$50 \times 4$`, true, R`One row per observation, one column per coefficient.`],
        [R`$4 \times 50$`, false, R`That is $A^{T}$. Rows are observations.`],
        [R`$50 \times 50$`, false, R`$A$ is square only when there are as many coefficients as observations.`]],
        hint: R`Each observation gives one equation, which is one row.`, sol: R`Rows = observations = 50, columns = coefficients = 4, so $A$ is $50\times 4$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Residuals: observed minus fitted', goal: 'Compute the fitted vector and the residual vector for any coefficient choice.', b: [
      ['p', R`Pick any coefficients $\beta$. The model then predicts the vector $A\beta$, called the <b>fitted</b> values. The <b>residual</b> is what the model failed to explain: observed minus fitted.`],
      ['an', R`A residual is a receipt for the error. Each entry says how much the model owes that observation. Positive: the point sits above the model. Negative: below.`],
      ['rule', 'Residual vector', R`$$r = y - A\beta, \qquad r_i = y_i - (A\beta)_i.$$ It has one entry per observation ($m$ entries), the same size as $y$.`],
      ['ex', 'Residual of one candidate line', R`For $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $y = (6,0,0)$ and $\beta = (5, -3)$, find $r$.`, [
        R`Fitted: $A\beta = (5 + 0,\ 5 - 3,\ 5 - 6) = (5, 2, -1)$.`,
        R`Residual: $r = y - A\beta = (6-5,\ 0-2,\ 0-(-1)) = (1, -2, 1)$.`,
        R`Read it: point 1 is 1 above the line, point 2 is 2 below, point 3 is 1 above.`]],
      ['trap', R`Writing fitted minus observed. The sign convention matters later: the rule "residuals sum to zero" and the certificate $A^{T}r = 0$ are stated for $r = y - A\beta$.`],
      ['ck', { k: 'vec', q: R`Same $A$ and $y = (6,0,0)$ as the example, but now $\beta = (4, -2)$. Find the residual $r$.`, a: [2, -2, 0], l: ['r₁', 'r₂', 'r₃'], hint: R`First compute $A\beta = (4,\ 4-2,\ 4-4)$.`, sol: R`$A\beta = (4, 2, 0)$, so $r = (6-4,\ 0-2,\ 0-0) = (2, -2, 0)$.`, miss: [[[-2, 2, 0], R`You computed fitted minus observed. The residual is $y - A\beta$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Score a fit: the sum of squared errors', goal: 'Turn a residual vector into one number, the SSE, and compare two candidate fits.', b: [
      ['p', R`To compare fits we need one number. Adding residuals fails: $+5$ and $-5$ cancel even though both points are badly missed. Squaring every residual first fixes that. The total is the <b>sum of squared errors</b> (SSE).`],
      ['an', R`Picture each residual as the side of a square tile. The SSE is the total tile area. Big misses cost a lot (a miss of 3 costs 9), small misses cost little. Least squares means "smallest total tile area".`],
      ['rule', 'SSE and residual norm', R`$$\text{SSE} = \sum_{i} r_i^2 = \|r\|^2, \qquad \text{residual norm} = \|r\| = \sqrt{\textstyle\sum_i r_i^2}.$$ The <b>least-squares</b> coefficients minimise $\|y - A\beta\|^2$. Minimising the norm or its square picks the same $\beta$, because squaring is increasing for non-negative numbers.`],
      ['viz', 'fit2d', 'Move the sliders. The red squares are the squared residuals; the SSE is their total area. Press "Snap to least squares" to see the smallest total.', { manual: true, sq: true, b: [0, 0.2] }],
      ['ex', 'Which candidate is better?', R`Compare $\beta = (5,-3)$ with residual $(1,-2,1)$ and $\beta = (4,-2)$ with residual $(2,-2,0)$.`, [
        R`First SSE: $1^2 + (-2)^2 + 1^2 = 6$.`,
        R`Second SSE: $2^2 + (-2)^2 + 0^2 = 8$.`,
        R`$6 \lt 8$, so $(5,-3)$ fits better. (It is in fact the best possible, as you will prove in lesson 9.)`]],
      ['trap', R`Judging a fit by the plain sum of residuals. $r = (5,-5,0)$ sums to $0$ but has SSE $50$. A zero sum says nothing about quality.`],
      ['ck', { k: 'num', q: R`The residual is $r = (2, -2, 0)$. What is the residual <b>norm</b> $\|r\|$? (2 decimal places or exact)`, a: Math.sqrt(8), hint: R`Norm is the square root of the SSE.`, sol: R`SSE $= 4 + 4 + 0 = 8$, so $\|r\| = \sqrt 8 = 2\sqrt 2 \approx 2.83$.`, miss: [[8, R`$8$ is the SSE (squared norm). The norm is its square root, $\sqrt 8 \approx 2.83$.`], [0, R`That is the plain sum. Square each entry first.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'One column: the shadow on a line', goal: 'Find the best multiple of a single column with the formula aᵀy / aᵀa.', b: [
      ['p', R`Start with the simplest model: one column $a$ and one coefficient, so we want $y \approx \beta a$. The fitted vectors $\beta a$ fill a line through the origin. The best one is the point on that line closest to $y$.`],
      ['an', R`Hold a stick (the line through $a$) and shine a light straight down onto it from $y$'s direction at a right angle. The shadow of $y$ on the stick is the best fit $\hat\beta a$. The light ray, from the shadow up to $y$, is the residual.`],
      ['rule', 'Projection onto one column', R`$$\hat\beta = \frac{a^{T}y}{a^{T}a}, \qquad \hat y = \hat\beta a, \qquad r = y - \hat y \ \text{ with } \ a^{T}r = 0 \quad (a \ne 0).$$`],
      ['viz', 'proj2d', 'Drag a (orange) and y (purple). The blue dot is the best fit; the green residual always meets the line at a right angle. Move the β slider to try other coefficients: the red dashed miss is always longer.', { a: [4, 2], y: [1, 4], beta: 0.3 }],
      ['ex', 'Best multiple in three dimensions', R`$a = (1, 2, 2)$, $y = (3, 0, 3)$. Find $\hat\beta$ and $r$.`, [
        R`$a^{T}y = 3 + 0 + 6 = 9$ and $a^{T}a = 1 + 4 + 4 = 9$.`,
        R`$\hat\beta = 9/9 = 1$, so $\hat y = (1, 2, 2)$.`,
        R`$r = (3-1,\ 0-2,\ 3-2) = (2, -2, 1)$.`,
        R`Check: $a^{T}r = 2 - 4 + 2 = 0$ ✓ perpendicular.`]],
      ['trap', R`Forgetting to divide by $a^{T}a$. The ratio is what makes the answer independent of how long $a$ is: doubling $a$ halves $\hat\beta$ but leaves the fitted vector $\hat\beta a$ unchanged.`],
      ['ck', { k: 'num', q: R`Fit $y = (1, 2, 6)$ by a multiple of $a = (1,1,1)$. What is $\hat\beta$?`, a: 3, hint: R`Compute $a^{T}y$ and $a^{T}a$.`, sol: R`$a^{T}y = 9$, $a^{T}a = 3$, so $\hat\beta = 3$. Notice: fitting a constant gives the <b>mean</b> of $y$.`, ok: R`Fitting a constant always returns the average. The mean is a least-squares estimate.`, miss: [[9, R`You stopped at $a^{T}y$. Divide by $a^{T}a = 3$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The residual is perpendicular to every column', goal: 'Test any candidate with the certificate Aᵀr = 0.', b: [
      ['p', R`With several columns, the fitted vectors $A\beta$ fill the <b>column space</b> $\operatorname{Col}(A)$: a flat plane (or higher-dimensional flat) through the origin. The best fit is the point of that flat closest to $y$. At that point the residual sticks straight out of the flat, perpendicular to every direction in it, so perpendicular to every column.`],
      ['an', R`The shortest way from a lamp on the ceiling to the floor is straight down. Any slanted path is longer. "Straight down" means "perpendicular to every direction you can walk on the floor".`],
      ['rule', 'Orthogonality certificate', R`$\hat\beta$ is a least-squares solution exactly when $$A^{T}r = 0, \quad r = y - A\hat\beta,$$ that is $a_j^{T}r = 0$ for every column $a_j$. The orthogonality lives in output space $\mathbb R^m$, where $y$ and the columns live.`],
      ['ex', 'Certify a claimed solution', R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $y = (6,0,0)$, claimed $\hat\beta = (5,-3)$ with $r = (1,-2,1)$.`, [
        R`Column 1 is $(1,1,1)$: $1 - 2 + 1 = 0$ ✓.`,
        R`Column 2 is $(0,1,2)$: $0 - 2 + 2 = 0$ ✓.`,
        R`Both zero, so $(5,-3)$ is a least-squares solution. No search needed.`]],
      ['trap', R`Checking $\beta^{T} r = 0$ or $r = 0$ instead. The test dots $r$ with the <b>columns of $A$</b>. And $r$ is usually not zero; it is perpendicular.`],
      ['ck', { k: 'num', q: R`For the same $A$ and $y$, the candidate $\beta = (4,-2)$ has $r = (2,-2,0)$. Compute column 2 dotted with $r$.`, a: -2, hint: R`Column 2 is $(0,1,2)$.`, sol: R`$0\cdot 2 + 1\cdot(-2) + 2\cdot 0 = -2 \ne 0$, so $(4,-2)$ is not optimal.`, miss: [[0, R`Column 1 gives $0$; column 2 is $(0,1,2)$ and gives $-2$.`]] }],
      ['ck', { k: 'choice', q: R`A candidate passes $a_1^{T}r = 0$ but fails $a_2^{T}r = 0$. What can you conclude?`, o: [
        [R`It is not a least-squares solution`, true, R`The certificate needs every column.`],
        [R`It is optimal for column 1, so it is good enough`, false, R`Optimality is a joint property; one failing column means a better $\beta$ exists.`],
        [R`The problem has no least-squares solution`, false, R`A least-squares solution always exists.`]],
        hint: R`All columns, or nothing.`, sol: R`$A^{T}r$ must be the zero vector. A nonzero entry means moving that coefficient lowers the SSE.` }]
    ]},
    { id: 'l6', lv: 2, title: 'The normal equations', goal: 'Turn the certificate into a square system AᵀAβ = Aᵀy and solve it.', b: [
      ['p', R`Substitute $r = y - A\beta$ into $A^{T}r = 0$ and move one term across. The result is a square $n\times n$ system called the <b>normal equations</b> ("normal" is an old word for perpendicular).`],
      ['an', R`The original system is a tall stack of $m$ demands that cannot all be met. Multiplying by $A^{T}$ is like asking each coefficient's "representative" (a column) to summarise its demands. You get $n$ summary equations for $n$ unknowns, and they can always be met.`],
      ['rule', 'Normal equations', R`$$A^{T}(y - A\hat\beta) = 0 \iff A^{T}A\,\hat\beta = A^{T}y.$$ $A^{T}A$ is $n\times n$ and $A^{T}y$ has $n$ entries. Every solution of the normal equations is a least-squares solution, and every least-squares solution solves them, even when the columns are dependent.`],
      ['ex', 'The three-point line', R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $y = (6,0,0)$.`, [
        R`$A^{T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{T}y = \begin{bmatrix} 6 \\ 0 \end{bmatrix}$.`,
        R`Equations: $3C + 3D = 6$ and $3C + 5D = 0$.`,
        R`Subtract: $2D = -6$, so $D = -3$, then $C = 2 - D = 5$.`,
        R`Best line $y = 5 - 3t$, matching the certified answer from lesson 5 ✓.`]],
      ['trap', R`"Solving" by deleting equations until $A$ is square. Keeping only two of the three rows fits those two exactly and ignores the third. The normal equations use every row.`],
      ['ck', { k: 'vec', q: R`Solve the least-squares problem $A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{bmatrix}$, $y = (1, 1, 0)$. Give $\hat\beta$.`, a: [1 / 3, 1 / 3], l: ['β₁', 'β₂'], hint: R`$A^{T}A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $A^{T}y = (1, 1)$.`, sol: R`$2\beta_1 + \beta_2 = 1$ and $\beta_1 + 2\beta_2 = 1$. Subtracting gives $\beta_1 = \beta_2$, so $3\beta_1 = 1$: $\hat\beta = (1/3, 1/3)$. Check: $r = (2/3, 2/3, -2/3)$ and $A^{T}r = (0, 0)$ ✓.`, miss: [[[1, 1], R`$(1,1)$ solves the first two equations exactly but misses the third by 2. Use the normal equations.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Build AᵀA from dot products', goal: 'Write every entry of AᵀA and Aᵀy as a dot product of columns, and use symmetry.', b: [
      ['p', R`You never need to multiply matrices blindly. Name the columns $a_1, \dots, a_n$. Entry $(i, j)$ of $A^{T}A$ is row $i$ of $A^{T}$ (which is $a_i$) dotted with column $j$ of $A$ (which is $a_j$). This matrix of all pairwise dot products is called the <b>Gram matrix</b>.`],
      ['an', R`The Gram matrix is a friendship table for the columns: each entry says how much two columns point the same way. Like any friendship table it is symmetric: $i$ with $j$ equals $j$ with $i$.`],
      ['rule', 'Entries as dot products', R`$$(A^{T}A)_{ij} = a_i^{T}a_j, \qquad (A^{T}y)_i = a_i^{T}y.$$ $A^{T}A$ is symmetric, $(A^{T}A)_{ij} = (A^{T}A)_{ji}$, even when it is singular. Diagonal entries are squared lengths $\|a_i\|^2 \ge 0$.`],
      ['ex', 'Gram matrix for a line fit', R`Columns $a_1 = (1,1,1,1)$ (ones) and $a_2 = (0,1,2,3)$ (times), $y = (1,2,2,5)$.`, [
        R`$a_1^{T}a_1 = 4$ (the number of points), $a_1^{T}a_2 = 0+1+2+3 = 6$ (the sum of times).`,
        R`$a_2^{T}a_2 = 0+1+4+9 = 14$ (the sum of squared times).`,
        R`$a_1^{T}y = 10$ (sum of $y$) and $a_2^{T}y = 0+2+4+15 = 21$.`,
        R`$A^{T}A = \begin{bmatrix} 4 & 6 \\ 6 & 14 \end{bmatrix}$, $A^{T}y = \begin{bmatrix} 10 \\ 21 \end{bmatrix}$.`]],
      ['trap', R`Computing $AA^{T}$ by accident. $AA^{T}$ is $m\times m$ (here $4\times 4$) and is the wrong matrix. Check the size: the normal matrix is $n\times n$, one row per coefficient.`],
      ['ck', { k: 'num', q: R`Columns $a_1 = (1, 2, 0)$ and $a_2 = (3, -1, 4)$. What is $(A^{T}A)_{12}$?`, a: 1, hint: R`It is $a_1^{T}a_2$.`, sol: R`$1\cdot 3 + 2\cdot(-1) + 0\cdot 4 = 3 - 2 + 0 = 1$.`, miss: [[5, R`Watch the sign: $2\cdot(-1) = -2$.`]] }],
      ['ck', { k: 'num', q: R`A Gram matrix is given with one entry missing: $\begin{bmatrix} 5 & ? \\ -2 & 8 \end{bmatrix}$. What is the missing entry?`, a: -2, hint: R`Gram matrices are symmetric.`, sol: R`$(A^{T}A)_{12} = a_1^{T}a_2 = a_2^{T}a_1 = (A^{T}A)_{21} = -2$.` }]
    ]},
    { id: 'l8', lv: 2, title: 'A full least-squares solve by hand', goal: 'Go from data to coefficients, fitted values, residuals and SSE, and certify the result.', b: [
      ['p', R`Here is the whole routine in order. Use it every time; each step catches a different mistake.`],
      ['rule', 'The routine', R`1. Write $A$ (check $m\times n$) and $y$.<br>2. Build $A^{T}A$ and $A^{T}y$ from dot products.<br>3. Solve $A^{T}A\hat\beta = A^{T}y$ by elimination.<br>4. Compute $\hat y = A\hat\beta$ and $r = y - \hat y$.<br>5. Certify $A^{T}r = 0$, then report what was asked.`],
      ['an', R`It is like a recipe with a taste test at the end. Step 5 is the taste test: if $A^{T}r \ne 0$ something went wrong earlier, and you know before anyone else does.`],
      ['ex', 'Four points', R`$A$ has columns $(1,1,1,1)$ and $(0,1,2,3)$, $y = (1,2,2,5)$. From lesson 7, $A^{T}A = \begin{bmatrix} 4 & 6 \\ 6 & 14 \end{bmatrix}$ and $A^{T}y = (10, 21)$.`, [
        R`Solve: $4\beta_0 + 6\beta_1 = 10$ and $6\beta_0 + 14\beta_1 = 21$. Multiply the first by $1.5$: $6\beta_0 + 9\beta_1 = 15$. Subtract: $5\beta_1 = 6$, so $\beta_1 = 1.2$, and $\beta_0 = (10 - 7.2)/4 = 0.7$.`,
        R`Fitted: $\hat y = 0.7 + 1.2t = (0.7,\ 1.9,\ 3.1,\ 4.3)$.`,
        R`Residual: $r = (0.3,\ 0.1,\ -1.1,\ 0.7)$.`,
        R`Certify: sum $= 0$ ✓; times-weighted $0 + 0.1 - 2.2 + 2.1 = 0$ ✓. SSE $= 0.09 + 0.01 + 1.21 + 0.49 = 1.8$.`]],
      ['trap', R`Skipping the certificate. A small arithmetic slip in step 3 gives coefficients that look plausible. $A^{T}r = 0$ exposes it instantly.`],
      ['ck', { k: 'vec', q: R`Fit $y = \beta_0 + \beta_1 t$ to $(0, 1), (1, 2), (2, 2)$. Give $\hat\beta$.`, a: [7 / 6, 1 / 2], l: ['β₀', 'β₁'], hint: R`$A^{T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{T}y = (5, 6)$.`, sol: R`$3\beta_0 + 3\beta_1 = 5$, $3\beta_0 + 5\beta_1 = 6$. Subtract: $2\beta_1 = 1$, $\beta_1 = 1/2$; then $\beta_0 = 5/3 - 1/2 = 7/6$.`, miss: [[[1, 0.5], R`$\beta_0 = 1$ is the line through the first point only. From $3\beta_0 = 5 - 3(1/2) = 3.5$ you get $7/6$.`]] }],
      ['ck', { k: 'num', q: R`For the fit you just found, what is the minimum SSE?`, a: 1 / 6, hint: R`$\hat y = 7/6 + t/2$ at $t = 0, 1, 2$.`, sol: R`$\hat y = (7/6,\ 5/3,\ 13/6)$, $r = (-1/6,\ 1/3,\ -1/6)$, SSE $= 1/36 + 4/36 + 1/36 = 1/6$.`, miss: [[0, R`Three points that are not on one line cannot have zero SSE.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Why it is the best: a Pythagoras proof', goal: 'Prove that any solution of the normal equations beats every other coefficient vector.', b: [
      ['p', R`Why is a normal-equation solution the global minimum, not just a flat spot? Take any other coefficients $\hat\beta + h$, where $h$ is the change. The new residual is $r - Ah$. Because $r$ is perpendicular to every column, it is perpendicular to $Ah$ (a combination of columns). Pythagoras finishes the job.`],
      ['an', R`From the lamp to the floor: the straight-down drop $r$ and any walk $Ah$ along the floor form a right triangle. The slanted path to where you walked is the hypotenuse, and a hypotenuse is never shorter than a leg.`],
      ['rule', 'Pythagoras for least squares', R`If $A^{T}r = 0$ then for every $h \in \mathbb R^n$ $$\|y - A(\hat\beta + h)\|^2 = \|r\|^2 + \|Ah\|^2 \ \ge\ \|r\|^2.$$ Equality holds exactly when $Ah = 0$.`],
      ['ex', 'The proof, one move at a time', R`Show the identity above.`, [
        R`$y - A(\hat\beta + h) = r - Ah$.`,
        R`$\|r - Ah\|^2 = \|r\|^2 - 2(Ah)^{T}r + \|Ah\|^2$.`,
        R`$(Ah)^{T}r = h^{T}(A^{T}r) = h^{T}0 = 0$, so the cross term vanishes.`,
        R`Hence $\|r - Ah\|^2 = \|r\|^2 + \|Ah\|^2 \ge \|r\|^2$: no change of coefficients can do better ✓.`]],
      ['viz', 'fit2d', 'Move the sliders away from the best line. The side panel shows your extra SSE and ‖X(β − β̂)‖². They are always equal: that is the identity.', { manual: true, b: [1, 0.5] }],
      ['trap', R`Assuming the best fit satisfies $A\hat\beta = y$. In an inconsistent problem it never does: $\|r\|^2 > 0$. The guarantee is "smallest possible miss", not "no miss".`],
      ['ck', { k: 'num', q: R`For the four-point fit ($A$ columns $(1,1,1,1)$ and $(0,1,2,3)$), the minimum SSE is $1.8$ at $\hat\beta = (0.7, 1.2)$. Without computing any residuals, what is the SSE at $\beta = (0.7, 1.7)$?`, a: 5.3, hint: R`$h = (0, 0.5)$. Compute $Ah$, then $\|Ah\|^2$.`, sol: R`$Ah = 0.5\,(0,1,2,3) = (0, 0.5, 1, 1.5)$, so $\|Ah\|^2 = 0 + 0.25 + 1 + 2.25 = 3.5$. SSE $= 1.8 + 3.5 = 5.3$.`, miss: [[2.05, R`You added $\|h\|^2 = 0.25$. The extra error is $\|Ah\|^2$: multiply by $A$ first.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Independent columns give exactly one answer', goal: 'Know when the least-squares coefficients are unique and why AᵀA is then invertible.', b: [
      ['p', R`The Pythagoras identity says every $\hat\beta + h$ with $Ah = 0$ ties for best. If the columns are <b>independent</b> (rank $n$, also called full column rank), the only $h$ with $Ah = 0$ is $h = 0$. Then the answer is unique.`],
      ['an', R`Independent columns are like knobs that each do something different. If two knobs did the same job, you could turn one up and the other down and get the same sound: many settings, one result.`],
      ['rule', 'Full column rank', R`For every $x$, $x^{T}A^{T}Ax = \|Ax\|^2 \ge 0$, so $A^{T}A$ is positive semidefinite. If $\operatorname{rank}(A) = n$ then $Ax \ne 0$ for $x \ne 0$, so $A^{T}A$ is <b>positive definite</b> and invertible, and $$\hat\beta = (A^{T}A)^{-1}A^{T}y$$ is the unique solution. Separately, whether $y \in \operatorname{Col}(A)$ (consistency) decides whether the minimum residual is zero.`],
      ['ex', 'A dependent design', R`$A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \\ 3 & 6 \end{bmatrix}$.`, [
        R`Column 2 $= 2\times$ column 1, so the rank is 1, not 2.`,
        R`$A^{T}A = \begin{bmatrix} 14 & 28 \\ 28 & 56 \end{bmatrix}$, determinant $14\cdot 56 - 28^2 = 0$: singular.`,
        R`So the inverse formula is unavailable and the coefficients are not unique. Chapter 2 handles this case.`]],
      ['trap', R`Computing $(A^{T}A)^{-1}$ by hand to solve a $2\times 2$ or $3\times 3$ problem. Elimination on $A^{T}A\hat\beta = A^{T}y$ is shorter and less error-prone. The inverse formula is for theory.`],
      ['ck', { k: 'choice', q: R`$A$ is $10\times 3$ with independent columns, and $y$ happens to lie in $\operatorname{Col}(A)$. Which is true?`, o: [
        [R`Unique $\hat\beta$ and minimum SSE $= 0$`, true, R`Independence gives uniqueness; consistency gives zero residual.`],
        [R`Unique $\hat\beta$ but SSE $> 0$`, false, R`$y \in \operatorname{Col}(A)$ means some $\beta$ hits $y$ exactly.`],
        [R`Infinitely many $\hat\beta$`, false, R`That needs dependent columns.`]],
        hint: R`Two separate questions: unique? and zero residual?`, sol: R`Rank 3 makes $A^{T}A$ invertible, so $\hat\beta$ is unique. Since $y = A\beta$ for some $\beta$, that $\beta$ gives SSE $0$ and must be $\hat\beta$.` }],
      ['ck', { k: 'choice', q: R`Why is $x^{T}A^{T}Ax$ never negative?`, o: [
        [R`It equals $\|Ax\|^2$`, true, R`A squared length is at least 0.`],
        [R`Because $A^{T}A$ has positive entries`, false, R`Off-diagonal entries can be negative: columns $(1,0)$ and $(-1,1)$ give $-1$. The sign of the quadratic form comes from a squared length instead.`],
        [R`Because $A$ is tall`, false, R`Shape has nothing to do with it.`]],
        hint: R`Group as $(Ax)^{T}(Ax)$.`, sol: R`$x^{T}A^{T}Ax = (Ax)^{T}(Ax) = \|Ax\|^2 \ge 0$.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Audit the quantity requested', goal: 'Keep coefficients, fitted values, residuals, SSE and residual norm apart, and use the ones-column check.', b: [
      ['p', R`Exam and interview questions often ask for one specific object. They are different things with different sizes, and mixing them up is the most common way to lose a correct solve.`],
      ['rule', 'Five different objects', R`<table class="t"><thead><tr><th>Object</th><th>Formula</th><th>Size</th></tr></thead><tbody><tr><td>coefficients</td><td>$\hat\beta$</td><td>$n$</td></tr><tr><td>fitted values</td><td>$\hat y = A\hat\beta$</td><td>$m$</td></tr><tr><td>residual</td><td>$r = y - \hat y$</td><td>$m$</td></tr><tr><td>minimum SSE</td><td>$\sum_i r_i^2$</td><td>number</td></tr><tr><td>residual norm</td><td>$\sqrt{\sum_i r_i^2}$</td><td>number</td></tr></tbody></table>If $A$ has a column of ones, $\mathbf 1^{T}r = 0$: the residuals <b>sum to zero</b>.`],
      ['an', R`A receipt lists the price per item (coefficients), what you were charged per line (fitted), the refund per line (residuals), the total of squared refunds (SSE) and its square root. Ask the cashier which one before you answer.`],
      ['ex', 'Use the ones-column check', R`A model with an intercept gives residuals $r_1 = 0.4$, $r_2 = -1.0$, and $r_3$ unreadable on a 3-point data set.`, [
        R`An intercept means a ones column, so $r_1 + r_2 + r_3 = 0$.`,
        R`$r_3 = -(0.4 - 1.0) = 0.6$.`,
        R`If a computed $r_3$ were different, an arithmetic error happened somewhere.`]],
      ['trap', R`Reporting the SSE when the norm was asked, or $\hat\beta$ when the fitted values were asked. Write the size next to your answer: a vector of length $m$ cannot be the coefficients.`],
      ['ck', { k: 'num', q: R`The four-point fit had $r = (0.3, 0.1, -1.1, 0.7)$. What is the minimum residual <b>norm</b>? (2 decimal places)`, a: Math.sqrt(1.8), hint: R`Square root of the SSE.`, sol: R`SSE $= 1.8$, norm $= \sqrt{1.8} \approx 1.34$.`, miss: [[1.8, R`That is the SSE. The norm is $\sqrt{1.8}$.`]] }],
      ['ck', { k: 'num', q: R`A model <b>with</b> an intercept, fitted to 4 points, has residuals $0.5, -0.2, 0.9$ and one more. What is the fourth?`, a: -1.2, hint: R`They sum to zero.`, sol: R`$0.5 - 0.2 + 0.9 = 1.2$, so the fourth is $-1.2$.`, miss: [[1.2, R`The fourth must cancel the others: $-1.2$.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'The calculus view: gradient equals zero', goal: 'Derive the normal equations by setting a gradient to zero, and see why the problem is convex.', b: [
      ['p', R`Machine learning trains models by following gradients. Least squares is the cleanest case. Write the loss $L(\beta) = \|y - A\beta\|^2$, expand it, and differentiate with respect to the vector $\beta$.`],
      ['an', R`$L$ is a bowl. The normal equations say "the floor is flat here". Because the bowl curves up in every direction (or is flat along some valley), flat means bottom, never a hilltop or a saddle.`],
      ['rule', 'Gradient and Hessian', R`$$L(\beta) = y^{T}y - 2\beta^{T}A^{T}y + \beta^{T}A^{T}A\beta,$$ $$\nabla L = 2A^{T}A\beta - 2A^{T}y = -2A^{T}r, \qquad \nabla^2 L = 2A^{T}A \succeq 0.$$ $\nabla L = 0$ is the normal equations. A positive semidefinite Hessian makes $L$ convex, so every stationary point is a global minimum.`],
      ['ex', 'One gradient-descent step', R`For $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $y = (6,0,0)$, start at $\beta = (4,-2)$ with $r = (2,-2,0)$.`, [
        R`$A^{T}r = (2 - 2 + 0,\ 0 - 2 + 0) = (0, -2)$.`,
        R`$\nabla L = -2A^{T}r = (0, 4)$.`,
        R`A step $\beta \leftarrow \beta - \eta\nabla L$ with $\eta = 0.1$ gives $(4, -2.4)$, moving the slope toward the optimum $-3$.`]],
      ['trap', R`Writing $\nabla L = 2A^{T}r$ with the wrong sign. With $r = y - A\beta$, the gradient is $-2A^{T}r$: you move along $+A^{T}r$ to go downhill.`],
      ['ck', { k: 'vec', q: R`For the four-point fit (columns $(1,1,1,1)$, $(0,1,2,3)$; $y = (1,2,2,5)$) evaluate $\nabla L$ at $\beta = (0, 0)$.`, a: [-20, -42], l: ['∂L/∂β₀', '∂L/∂β₁'], hint: R`At $\beta = 0$, $r = y$, so $\nabla L = -2A^{T}y$.`, sol: R`$A^{T}y = (10, 21)$, so $\nabla L = -2(10, 21) = (-20, -42)$.`, miss: [[[20, 42], R`Sign: $\nabla L = 2A^{T}A\beta - 2A^{T}y$, which is $-2A^{T}y$ at $\beta = 0$.`], [[-10, -21], R`Keep the factor 2 from differentiating a square.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'The projection matrix', goal: 'Write the fit as a matrix acting on y and prove its defining properties.', b: [
      ['p', R`With independent columns, $\hat y = A(A^{T}A)^{-1}A^{T}y$. The matrix in front of $y$ depends only on $A$. Call it $P$. It takes any $y$ to its closest point in $\operatorname{Col}(A)$: an <b>orthogonal projector</b>.`],
      ['an', R`$P$ is a photocopier that flattens any page onto the column-space plane. Copying a copy changes nothing ($P^2 = P$). What it throws away, $(I-P)y$, is the residual, standing perpendicular to the plane.`],
      ['rule', 'Orthogonal projector', R`$$P = A(A^{T}A)^{-1}A^{T}, \quad \hat y = Py, \quad r = (I - P)y,$$ $$P^2 = P, \quad P^{T} = P, \quad \operatorname{tr}P = \operatorname{rank}P = n.$$ The residual is zero exactly when $y \in \operatorname{Col}(A)$, i.e. $Py = y$.`],
      ['ex', 'Projector onto one column', R`$a = (1, 2)$ in $\mathbb R^2$.`, [
        R`$A^{T}A = a^{T}a = 5$, so $P = \frac{1}{5}aa^{T} = \frac15\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.`,
        R`$P^2 = \frac{1}{25}\begin{bmatrix} 5 & 10 \\ 10 & 20 \end{bmatrix} = P$ ✓.`,
        R`$\operatorname{tr}P = (1 + 4)/5 = 1 = $ number of columns ✓.`]],
      ['trap', R`Thinking $P = I$ because "$A(A^{T}A)^{-1}A^{T}$ cancels". You may cancel only for square invertible $A$. For tall $A$, $(A^{T}A)^{-1} \ne A^{-1}(A^{T})^{-1}$ because $A^{-1}$ does not exist.`],
      ['ck', { k: 'num', q: R`$A$ is $50 \times 4$ with independent columns. What is $\operatorname{tr}(I - P)$, with $I$ the $50\times 50$ identity?`, a: 46, hint: R`$\operatorname{tr}I = 50$ and $\operatorname{tr}P = 4$.`, sol: R`$\operatorname{tr}(I - P) = 50 - 4 = 46$. This number, $m - n$, will become the "degrees of freedom" of the residual in chapter 4.`, miss: [[4, R`That is $\operatorname{tr}P$. Subtract it from $\operatorname{tr}I = 50$.`]] }],
      ['ck', { k: 'num', q: R`For $a = (1, 2)$, $P = \frac15\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$. Project $y = (5, 0)$: what is the first entry of $Py$?`, a: 1, hint: R`Row 1 of $P$ dotted with $y$.`, sol: R`$\frac15(1\cdot 5 + 2\cdot 0) = 1$. In fact $Py = (1, 2)$, and $r = (4, -2)$ is perpendicular to $a$ ✓.` }]
    ]}
  ],
  practice: [
    [1, R`Points $(0,1), (1,3), (2,4)$ and the line $y = 1 + 1.5t$. Find the residual vector and the SSE.`, R`Fitted values at $t = 0, 1, 2$, then observed minus fitted.`, R`$\hat y = (1, 2.5, 4)$. $r = (0, 0.5, 0)$. SSE $= 0.25$.`],
    [1, R`Fit a constant $y \approx \beta\,\mathbf 1$ to $y = (2, 4, 9)$. Give $\hat\beta$ and the minimum SSE.`, R`One column of ones: $\hat\beta = \mathbf 1^{T}y / \mathbf 1^{T}\mathbf 1$.`, R`$\hat\beta = 15/3 = 5$ (the mean). $r = (-3, -1, 4)$, sum $0$ ✓. SSE $= 9 + 1 + 16 = 26$.`],
    [2, R`For $A = \begin{bmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{bmatrix}$ and $y = (1,2,2)$ build $A^{T}A$, $A^{T}y$ and solve for $\hat\beta$.`, R`Dot products: count, sum of $t$, sum of $t^2$; sum of $y$, sum of $ty$.`, R`$A^{T}A = \begin{bmatrix} 3 & 6 \\ 6 & 14 \end{bmatrix}$, $A^{T}y = (5, 11)$. Determinant $42 - 36 = 6$. $\hat\beta = \frac16\begin{bmatrix} 14 & -6 \\ -6 & 3 \end{bmatrix}\begin{bmatrix} 5 \\ 11 \end{bmatrix} = \frac16(4, 3) = (2/3, 1/2)$. Residual $(-1/6, 1/3, -1/6)$; $A^{T}r = (0, -1/6 + 2/3 - 1/2) = (0, 0)$ ✓.`],
    [2, R`Someone claims $\beta = (1, 1)$ solves the least-squares problem $A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{bmatrix}$, $y = (1, 1, 0)$. Check the claim with one computation.`, R`Compute $r$ and $A^{T}r$.`, R`$r = y - A\beta = (0, 0, -2)$. $A^{T}r = (-2, -2) \ne 0$, so the claim is false. The correct answer is $(1/3, 1/3)$, with $r = (2/3, 2/3, -2/3)$ and SSE $4/3$, smaller than the claim's SSE of $4$.`],
    [2, R`Project $y = (1,1,1)$ onto the line through $a = (2,1,2)$. Give $\hat y$, $r$, and verify $\|y\|^2 = \|\hat y\|^2 + \|r\|^2$.`, R`$\hat\beta = a^{T}y / a^{T}a = 5/9$.`, R`$\hat y = \frac59(2,1,2) = (10/9, 5/9, 10/9)$, $r = (-1/9, 4/9, -1/9)$, $a^{T}r = (-2 + 4 - 2)/9 = 0$ ✓. $\|\hat y\|^2 = 225/81 = 25/9$, $\|r\|^2 = 18/81 = 2/9$, sum $27/9 = 3 = \|y\|^2$ ✓.`],
    [3, R`For $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $y = (6,0,0)$ the minimum SSE is $6$ at $(5, -3)$. Use only the Pythagoras identity to find the SSE at $\beta = (4, -2)$.`, R`$h = \beta - \hat\beta$. Compute $\|Ah\|^2$.`, R`$h = (-1, 1)$, $Ah = (-1, 0, 1)$, $\|Ah\|^2 = 2$. SSE $= 6 + 2 = 8$, matching lesson 3's direct computation ✓.`],
    [3, R`Prove: if $A$ contains a column of ones, then the residuals sum to zero and the mean of the fitted values equals the mean of $y$.`, R`One row of $A^{T}r = 0$ is $\mathbf 1^{T}r = 0$.`, R`The certificate gives $a_j^{T}r = 0$ for every column; with $a_j = \mathbf 1$ this is $\sum_i r_i = 0$. Since $y = \hat y + r$, summing gives $\sum y_i = \sum \hat y_i$; divide by $m$.`],
    [3, R`Prove that $A^{T}A$ is invertible if and only if the columns of $A$ are independent.`, R`Use $x^{T}A^{T}Ax = \|Ax\|^2$ in one direction and $Ax = 0 \Rightarrow A^{T}Ax = 0$ in the other.`, R`If the columns are dependent, some $x \ne 0$ has $Ax = 0$, so $A^{T}Ax = 0$: singular. If $A^{T}A$ is singular, some $x \ne 0$ has $A^{T}Ax = 0$; then $\|Ax\|^2 = x^{T}A^{T}Ax = 0$, so $Ax = 0$: dependent. Hence $\operatorname{Null}(A^{T}A) = \operatorname{Null}(A)$.`],
    [4, R`Show that $P = A(A^{T}A)^{-1}A^{T}$ satisfies $P^2 = P$ and $P^{T} = P$, and that $I - P$ maps every $y$ into $\operatorname{Null}(A^{T})$. What does this say about the space where residuals live?`, R`Multiply out $P\cdot P$; use $(M^{-1})^{T} = (M^{T})^{-1}$ and that $A^{T}A$ is symmetric.`, R`$P^2 = A(A^{T}A)^{-1}(A^{T}A)(A^{T}A)^{-1}A^{T} = P$. $P^{T} = A((A^{T}A)^{-1})^{T}A^{T} = A(A^{T}A)^{-1}A^{T} = P$. $A^{T}(I - P)y = A^{T}y - A^{T}y = 0$. So residuals live in $\operatorname{Null}(A^{T})$, the orthogonal complement of $\operatorname{Col}(A)$, which has dimension $m - n$.`],
    [4, R`For $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$ and a general $y = (y_1, y_2, y_3)$: (a) show every least-squares residual is a multiple of $(1, -2, 1)$; (b) find the minimum SSE as a formula in $y$; (c) find all $y$ with zero residual. Check (b) on $y = (6,0,0)$.`, R`Residuals lie in $\operatorname{Null}(A^{T})$, which is one-dimensional here. Then $r$ is the projection of $y$ onto that line.`, R`(a) $\operatorname{Null}(A^{T})$ solves $w_1 + w_2 + w_3 = 0$ and $w_2 + 2w_3 = 0$: $w = (1, -2, 1)$ up to scale, and $r$ lies there. (b) $r$ is the projection of $y$ onto $w$: $r = \frac{w^{T}y}{6}w$, so SSE $= \frac{(y_1 - 2y_2 + y_3)^2}{6}$. (c) Zero residual iff $y_1 - 2y_2 + y_3 = 0$ (equally spaced points are collinear). Check: $y = (6,0,0)$ gives $36/6 = 6$ ✓ and $r = (1,-2,1)$ ✓.`]
  ]
});
}
