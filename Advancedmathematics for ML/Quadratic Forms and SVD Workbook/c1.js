{
COURSE.push({
  id: 'c1', num: '1', title: 'What a quadratic form is', blurb: 'From one-vector linear functionals, to two-vector bilinear forms, to the quadratic form q(x) = xᵀSx, its one symmetric matrix, and why it is everywhere in machine learning.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Linear functionals: a vector in, a number out', goal: 'Evaluate a linear functional and recognise one.', b: [
      ['p', R`A <b>vector</b> in $\mathbb R^n$ is a list of $n$ real numbers, $\mathbf x = (x_1,\dots,x_n)$. A <b>functional</b> is any rule that eats a vector and returns one number. The simplest kind multiplies each coordinate by a fixed weight and adds up. That is a <b>linear functional</b>.`],
      ['an', R`A shopping receipt. $\mathbf x$ is how many of each item you bought, $\mathbf a$ is the price list, and the total is $a_1x_1 + a_2x_2 + \dots$. Buy twice as much of everything and the bill doubles. Combine two baskets and the bills add.`],
      ['rule', 'Linear functional', R`$$\ell(\mathbf x) = \mathbf a^{\mathsf T}\mathbf x = a_1x_1 + a_2x_2 + \dots + a_nx_n.$$ It is <b>linear</b>: $\ell(c\mathbf x + d\mathbf y) = c\,\ell(\mathbf x) + d\,\ell(\mathbf y)$. Every linear functional on $\mathbb R^n$ has this form, and the weights are its values on the basis vectors: $a_i = \ell(\mathbf e_i)$. Here $\mathbf e_i$ is the vector with a 1 in place $i$ and 0 elsewhere, and $\mathbf a^{\mathsf T}$ means $\mathbf a$ written as a row (the <b>transpose</b>).`],
      ['ex', 'Rebuild a functional from two values', R`A linear functional on $\mathbb R^2$ has $\ell(\mathbf e_1) = 2$ and $\ell(\mathbf e_2) = -5$. Find $\ell(3, 1)$.`, [
        R`The weights are the values on the basis: $\mathbf a = (2, -5)$.`,
        R`$\ell(3,1) = 2\cdot 3 + (-5)\cdot 1$.`,
        R`$= 6 - 5 = 1$.`,
        R`Check with linearity: $(3,1) = 3\mathbf e_1 + \mathbf e_2$, so $\ell = 3(2) + (-5) = 1$ ✓.`]],
      ['trap', R`$\ell(\mathbf x) = 3x_1 - x_2 + 1$ is <b>not</b> linear: it gives $\ell(\mathbf 0) = 1$, but every linear map sends $\mathbf 0$ to $0$. A constant term makes it <b>affine</b>, not linear.`],
      ['ck', { k: 'num', q: R`With $\mathbf a = (2, -1, 4)$ and $\mathbf x = (3, 5, -1)$, compute $\mathbf a^{\mathsf T}\mathbf x$.`, a: -3,
        hint: R`Multiply matching coordinates and add: $2\cdot 3$, $(-1)\cdot 5$, $4\cdot(-1)$.`,
        sol: R`$6 - 5 - 4 = -3$.`,
        miss: [[7, R`$(-1)\cdot 5 = -5$, not $+5$.`], [5, R`$4\cdot(-1) = -4$: the last term is negative.`]] }],
      ['ck', { k: 'choice', q: R`Which rule is a linear functional on $\mathbb R^2$?`, o: [
        [R`$\ell(x, y) = 3x - y$`, true, R`Yes: it is $\mathbf a^{\mathsf T}\mathbf x$ with $\mathbf a = (3,-1)$.`],
        [R`$\ell(x, y) = xy$`, false, R`Doubling both coordinates multiplies $xy$ by 4, not 2. Products of coordinates are degree 2.`],
        [R`$\ell(x, y) = x + 2$`, false, R`It sends $\mathbf 0$ to 2. The constant makes it affine.`]],
        hint: R`Test $\ell(2\mathbf x) = 2\ell(\mathbf x)$ and $\ell(\mathbf 0) = 0$.`,
        sol: R`Only $3x - y$ is a weighted sum of coordinates with no constant and no products.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Bilinear forms: two vectors in, a number out', goal: 'Evaluate B(x, y) = xᵀNy and read its matrix entries.', b: [
      ['p', R`A <b>bilinear form</b> takes two vectors and returns a number, and it is linear in each one while the other is held fixed. Every bilinear form on $\mathbb R^n$ comes from an $n\times n$ matrix $N$.`],
      ['an', R`A payoff table in a two-player game. Player one picks a mix $\mathbf x$ of rows, player two picks a mix $\mathbf y$ of columns, and the payoff is the table-weighted total. Fix one player's choice and the payoff is an ordinary receipt in the other player's choice.`],
      ['rule', 'Bilinear form', R`$$B(\mathbf x, \mathbf y) = \mathbf x^{\mathsf T}N\mathbf y = \sum_{i,j} n_{ij}\,x_i\,y_j, \qquad n_{ij} = B(\mathbf e_i, \mathbf e_j).$$ Linear in $\mathbf x$ for fixed $\mathbf y$, and linear in $\mathbf y$ for fixed $\mathbf x$. <b>Symmetric</b>, meaning $B(\mathbf x,\mathbf y) = B(\mathbf y,\mathbf x)$, is an extra condition: it holds exactly when $N^{\mathsf T} = N$.`],
      ['ex', 'Evaluate both orders', R`$N = \begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}$, $\mathbf x = (1, -1)$, $\mathbf y = (2, 1)$.`, [
        R`First $N\mathbf y = (1\cdot2 + 2\cdot1,\ 0\cdot2 + 3\cdot1) = (4, 3)$.`,
        R`Then $\mathbf x^{\mathsf T}(N\mathbf y) = 1\cdot4 + (-1)\cdot3 = 1$. So $B(\mathbf x,\mathbf y) = 1$.`,
        R`Swap: $N\mathbf x = (1 - 2,\ 0 - 3) = (-1, -3)$ and $\mathbf y^{\mathsf T}N\mathbf x = -2 - 3 = -5$.`,
        R`$B(\mathbf x,\mathbf y) \ne B(\mathbf y,\mathbf x)$, as expected: $N$ is not symmetric ✓.`]],
      ['trap', R`Bilinear is not the same as linear. $B(2\mathbf x, 2\mathbf y) = 4B(\mathbf x,\mathbf y)$, because each slot contributes its own factor of 2. "Linear in each slot separately" is the whole definition.`],
      ['ck', { k: 'num', q: R`$N = \begin{bmatrix} 2 & -1 \\ 3 & 0 \end{bmatrix}$, $\mathbf x = (1, 2)$, $\mathbf y = (3, 1)$. Compute $B(\mathbf x, \mathbf y) = \mathbf x^{\mathsf T}N\mathbf y$.`, a: 23,
        hint: R`Compute $N\mathbf y$ first, then dot with $\mathbf x$.`,
        sol: R`$N\mathbf y = (6 - 1,\ 9 + 0) = (5, 9)$. Then $\mathbf x^{\mathsf T}N\mathbf y = 1\cdot5 + 2\cdot9 = 23$.`,
        miss: [[3, R`That is $B(\mathbf y, \mathbf x) = \mathbf y^{\mathsf T}N\mathbf x$. The first vector goes on the left, as a row.`]] }],
      ['ck', { k: 'num', q: R`$B(\mathbf x,\mathbf y) = 3x_1y_1 - 2x_1y_2 + 5x_2y_1 + x_2y_2$. What is the entry $n_{21}$ of its matrix?`, a: 5,
        hint: R`$n_{ij}$ is the coefficient of $x_i y_j$: the first index belongs to $\mathbf x$.`,
        sol: R`$n_{21}$ multiplies $x_2y_1$, so $n_{21} = 5$. The full matrix is $\begin{bmatrix} 3 & -2 \\ 5 & 1 \end{bmatrix}$.`,
        miss: [[-2, R`$-2$ multiplies $x_1y_2$, so it is $n_{12}$. Row index goes with $\mathbf x$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Quadratic forms: the same vector twice', goal: 'Turn a matrix into its quadratic polynomial and evaluate it.', b: [
      ['p', R`Feed the <b>same</b> vector into both slots of a bilinear form and you get a <b>quadratic form</b>: $q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$. Written out, it is a polynomial in which every term has degree exactly 2: squares like $x_1^2$ and products like $x_1x_2$. No linear terms, no constant.`],
      ['an', R`A height map over the floor. Stand at $\mathbf x$ and $q(\mathbf x)$ is how high (or how deep) the ground is there. The most familiar one is squared length, $\|\mathbf x\|^2 = x_1^2 + x_2^2 = \mathbf x^{\mathsf T}I\mathbf x$: a round bowl.`],
      ['rule', 'Quadratic form', R`$$q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x = \sum_{i,j} n_{ij}x_ix_j.$$ In two variables, with $N = \begin{bmatrix} a & b \\ c & d \end{bmatrix}$: $$q(x, y) = ax^2 + (b + c)\,xy + dy^2.$$ The two off-diagonal entries merge into one $xy$ coefficient. Always $q(\mathbf 0) = 0$.`],
      ['viz', 'qform2d', 'Blue means q > 0, red means q < 0, and the curves are where q = ±1 and ±4. Drag the orange point to read q(x). Move the sliders to change the form.', { s: [1, 1, 3], x: [2, 1] }],
      ['ex', 'Two ways to the same number', R`$N = \begin{bmatrix} 1 & 4 \\ -2 & 3 \end{bmatrix}$, $\mathbf x = (2, 1)$.`, [
        R`Matrix route: $N\mathbf x = (2 + 4,\ -4 + 3) = (6, -1)$.`,
        R`$\mathbf x^{\mathsf T}N\mathbf x = 2\cdot 6 + 1\cdot(-1) = 11$.`,
        R`Polynomial route: $q = x^2 + (4 - 2)xy + 3y^2 = x^2 + 2xy + 3y^2$.`,
        R`At $(2,1)$: $4 + 4 + 3 = 11$ ✓.`]],
      ['trap', R`$x^2 + 3x + 1$ is a quadratic <i>function</i> but not a quadratic <i>form</i>. A form has only degree-2 terms. The linear part $3x$ and the constant $1$ are not allowed.`],
      ['ck', { k: 'num', q: R`$N = \begin{bmatrix} 3 & 1 \\ 5 & -2 \end{bmatrix}$ and $\mathbf x = (1, 2)$. Compute $q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$.`, a: 7,
        hint: R`The polynomial is $3x^2 + (1 + 5)xy - 2y^2$.`,
        sol: R`$q = 3x^2 + 6xy - 2y^2$. At $(1,2)$: $3 + 12 - 8 = 7$. Or $N\mathbf x = (5, 1)$ and $\mathbf x^{\mathsf T}N\mathbf x = 5 + 2 = 7$.`,
        miss: [[-3, R`The $xy$ coefficient is $n_{12} + n_{21} = 1 + 5 = 6$, not just 1.`], [15, R`$-2y^2$ at $y = 2$ is $-8$, not $+8$.`]] }],
      ['ck', { k: 'choice', q: R`Which one is a quadratic form in $(x, y)$?`, o: [
        [R`$2x^2 - xy$`, true, R`Every term has degree 2. (The $y^2$ coefficient is simply 0.)`],
        [R`$x^2 + y$`, false, R`$y$ has degree 1.`],
        [R`$xy + 1$`, false, R`The constant 1 has degree 0.`]],
        hint: R`Check the degree of every term.`,
        sol: R`Only $2x^2 - xy$ has every term of degree exactly 2.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Only the symmetric part matters', goal: 'Replace any matrix N by the symmetric S = (N + Nᵀ)/2 that gives the same quadratic form.', b: [
      ['p', R`Different matrices can give the same quadratic form. $\begin{bmatrix} 1 & 4 \\ -2 & 3 \end{bmatrix}$ and $\begin{bmatrix} 1 & 1 \\ 1 & 3 \end{bmatrix}$ both give $x^2 + 2xy + 3y^2$, because $q$ only sees the sum $n_{12} + n_{21}$. We always pick the <b>symmetric</b> one.`],
      ['an', R`Two friends split a shared cab. One paid 4 and the other paid $-2$ (got money back), or each paid 1. The total for the ride is 2 either way. The quadratic form only reads the total of each off-diagonal pair, so we split it fairly: half each.`],
      ['rule', 'Symmetric and skew parts', R`Every square $N$ splits as $N = S + K$ with $$S = \frac{N + N^{\mathsf T}}{2}\ (\text{symmetric}),\qquad K = \frac{N - N^{\mathsf T}}{2}\ (\text{skew: } K^{\mathsf T} = -K).$$ The skew part vanishes on self-pairing, $\mathbf x^{\mathsf T}K\mathbf x = 0$, so $$\mathbf x^{\mathsf T}N\mathbf x = \mathbf x^{\mathsf T}S\mathbf x.$$ Why: $\mathbf x^{\mathsf T}K\mathbf x$ is a single number, so it equals its own transpose $\mathbf x^{\mathsf T}K^{\mathsf T}\mathbf x = -\mathbf x^{\mathsf T}K\mathbf x$. A number equal to its own negative is 0.`],
      ['ex', 'Symmetrize and check', R`$N = \begin{bmatrix} 2 & 6 \\ 0 & 5 \end{bmatrix}$.`, [
        R`$N^{\mathsf T} = \begin{bmatrix} 2 & 0 \\ 6 & 5 \end{bmatrix}$, so $N + N^{\mathsf T} = \begin{bmatrix} 4 & 6 \\ 6 & 10 \end{bmatrix}$.`,
        R`Halve: $S = \begin{bmatrix} 2 & 3 \\ 3 & 5 \end{bmatrix}$. The diagonal is unchanged; the off-diagonal pair $6, 0$ became $3, 3$.`,
        R`Check at $\mathbf x = (1,1)$: $N\mathbf x = (8, 5)$, total $13$; $S\mathbf x = (5, 8)$, total $13$ ✓.`]],
      ['trap', R`Forgetting to halve. $N + N^{\mathsf T}$ is symmetric too, but it gives $2q$, not $q$. Diagonal entries of $S$ always equal the diagonal entries of $N$.`],
      ['ck', { k: 'num', q: R`$N = \begin{bmatrix} 4 & 7 \\ -1 & 0 \end{bmatrix}$. What is the off-diagonal entry $s_{12}$ of its symmetric representative?`, a: 3,
        hint: R`$s_{12} = (n_{12} + n_{21})/2$.`,
        sol: R`$(7 + (-1))/2 = 3$. So $S = \begin{bmatrix} 4 & 3 \\ 3 & 0 \end{bmatrix}$ and $q = 4x^2 + 6xy$.`,
        miss: [[7, R`That is $n_{12}$ alone. Average it with $n_{21} = -1$.`], [6, R`$n_{12} + n_{21} = 6$ is right, but then halve it.`], [4, R`$(7 + 1)/2$ uses $+1$; $n_{21}$ is $-1$.`]] }],
      ['ck', { k: 'num', q: R`$K = \begin{bmatrix} 0 & 5 \\ -5 & 0 \end{bmatrix}$ and $\mathbf x = (2, -3)$. Compute $\mathbf x^{\mathsf T}K\mathbf x$.`, a: 0,
        hint: R`$K$ is skew-symmetric. Or just compute $K\mathbf x$ and dot.`,
        sol: R`$K\mathbf x = (-15, -10)$, and $\mathbf x^{\mathsf T}K\mathbf x = -30 + 30 = 0$. A skew matrix always gives 0 on self-pairing.`,
        miss: [[-30, R`Add both terms: $2(-15) + (-3)(-10) = -30 + 30$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Reading S straight off the polynomial', goal: 'Write the symmetric matrix of any quadratic polynomial in one pass.', b: [
      ['p', R`You rarely need $N$ at all. Given a polynomial with only degree-2 terms, you can write its symmetric matrix directly: squares go on the diagonal as they are, and each cross coefficient is split in half between two mirror seats.`],
      ['an', R`A seating chart with mirror seats. The term $x_1x_2$ has two seats, row 1 column 2 and row 2 column 1. Its coefficient is shared equally. The term $x_1^2$ has a single seat on the diagonal, so it keeps all of its coefficient.`],
      ['rule', 'From polynomial to S', R`$$q(\mathbf x) = \sum_i s_{ii}x_i^2 + 2\sum_{i\lt j} s_{ij}x_ix_j.$$ So $s_{ii}$ = coefficient of $x_i^2$ (copy), and $s_{ij} = s_{ji}$ = half the coefficient of $x_ix_j$ (halve). A missing term means a 0 entry. The zero polynomial is a quadratic form too, with $S = 0$.`],
      ['ex', 'A three-variable form', R`$q = 3x_1^2 - 4x_1x_2 + 10x_1x_3 + x_2^2 - 6x_2x_3$.`, [
        R`Diagonal (copy): $s_{11} = 3$, $s_{22} = 1$, $s_{33} = 0$ since there is no $x_3^2$ term.`,
        R`Off-diagonal (halve): $s_{12} = -2$, $s_{13} = 5$, $s_{23} = -3$.`,
        R`$$S = \begin{bmatrix} 3 & -2 & 5 \\ -2 & 1 & -3 \\ 5 & -3 & 0 \end{bmatrix}.$$`,
        R`Check one cross term: $x_1x_3$ gets $s_{13} + s_{31} = 5 + 5 = 10$ ✓.`]],
      ['trap', R`Halving the squares as well. $3x_1^2$ gives $s_{11} = 3$, not $1.5$. Only cross terms are shared between two seats.`],
      ['ck', { k: 'num', q: R`$q(x, y) = 5x^2 - 8xy + y^2$. Find $s_{12}$.`, a: -4,
        hint: R`Halve the $xy$ coefficient.`,
        sol: R`$s_{12} = -8/2 = -4$, so $S = \begin{bmatrix} 5 & -4 \\ -4 & 1 \end{bmatrix}$.`,
        miss: [[-8, R`$-8$ is shared between two seats: halve it.`], [4, R`Keep the sign: $-8/2 = -4$.`]] }],
      ['ck', { k: 'vec', q: R`$q = 2x_1^2 + 6x_1x_3 - x_2^2 + 4x_2x_3 + 7x_3^2$. Give the entries of $S$.`, a: [2, -1, 7, 0, 3, 2], l: ['s11', 's22', 's33', 's12', 's13', 's23'],
        hint: R`Copy squares, halve cross terms, and a missing term ($x_1x_2$) gives 0.`,
        sol: R`$s_{11} = 2$, $s_{22} = -1$, $s_{33} = 7$, $s_{12} = 0$, $s_{13} = 3$, $s_{23} = 2$.`,
        miss: [[[2, -1, 7, 0, 6, 4], R`Cross coefficients must be halved: $6 \to 3$ and $4 \to 2$.`], [[1, -0.5, 3.5, 0, 3, 2], R`Do not halve the squares: they each have one seat.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Scaling: double the input, quadruple the output', goal: 'Use q(cx) = c²q(x) and the cross term in q(x + y).', b: [
      ['p', R`A quadratic form is not linear. Scaling the input by $c$ scales the output by $c^2$, and adding inputs creates an extra cross term.`],
      ['an', R`Enlarge a photo 3 times in each direction and the paper you need grows 9 times. Area is quadratic in size, and so is $q$.`],
      ['rule', 'Scaling and sums', R`For $q(\mathbf x) = \mathbf x^{\mathsf T}S\mathbf x$ with $S$ symmetric: $$q(c\mathbf x) = c^2 q(\mathbf x),\qquad q(\mathbf x + \mathbf y) = q(\mathbf x) + 2\,\mathbf x^{\mathsf T}S\mathbf y + q(\mathbf y).$$ In particular $q(-\mathbf x) = q(\mathbf x)$: the height map is symmetric through the origin. The middle term $2\mathbf x^{\mathsf T}S\mathbf y$ is why $q$ is not additive.`],
      ['viz', 'qform2d', 'Put the point at (1, 1), then at (2, 2) and (−1, −1). Doubling the point multiplies q by 4; flipping it leaves q unchanged.', { s: [1, 1, 3], x: [1, 1] }],
      ['ex', 'See the c² law', R`$q = x^2 + 2xy + 3y^2$.`, [
        R`$q(1,1) = 1 + 2 + 3 = 6$.`,
        R`$q(3,3) = 9 + 18 + 27 = 54 = 3^2\cdot 6$ ✓.`,
        R`$q(-1,-1) = 1 + 2 + 3 = 6$: the sign of $c$ disappears.`]],
      ['trap', R`Writing $q(2\mathbf x) = 2q(\mathbf x)$. That is the rule for linear maps. For a form it is $4q(\mathbf x)$.`],
      ['ck', { k: 'num', q: R`$q(\mathbf x) = 7$. Find $q(-3\mathbf x)$.`, a: 63,
        hint: R`$q(c\mathbf x) = c^2 q(\mathbf x)$.`,
        sol: R`$(-3)^2\cdot 7 = 63$.`,
        miss: [[-21, R`That treats $q$ as linear. The factor is $c^2 = 9$.`], [-63, R`$c^2 = (-3)^2 = +9$: the sign disappears.`], [21, R`Square the scale factor: 9, not 3.`]] }],
      ['ck', { k: 'num', q: R`$q(\mathbf x) = 4$, $q(\mathbf y) = 9$ and $\mathbf x^{\mathsf T}S\mathbf y = -1$. Find $q(\mathbf x + \mathbf y)$.`, a: 11,
        hint: R`$q(\mathbf x + \mathbf y) = q(\mathbf x) + 2\mathbf x^{\mathsf T}S\mathbf y + q(\mathbf y)$.`,
        sol: R`$4 + 2(-1) + 9 = 11$.`,
        miss: [[13, R`You dropped the cross term $2\mathbf x^{\mathsf T}S\mathbf y = -2$.`], [12, R`The cross term is $2\mathbf x^{\mathsf T}S\mathbf y$, twice the pairing.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Polarization: the pairing hidden inside q', goal: 'Recover the symmetric pairing xᵀSy using only values of q.', b: [
      ['p', R`If you only know the values of $q$, you can still recover the full symmetric bilinear pairing $\mathbf x^{\mathsf T}S\mathbf y$. Solve the sum rule from the last lesson for the cross term. This is called <b>polarization</b>.`],
      ['an', R`Tasting a recipe. Taste ingredient $x$ alone, $y$ alone, then both together. Whatever is extra in the combination, beyond the two solo tastes, is their interaction.`],
      ['rule', 'Polarization identities', R`$$\mathbf x^{\mathsf T}S\mathbf y = \frac{q(\mathbf x + \mathbf y) - q(\mathbf x) - q(\mathbf y)}{2} = \frac{q(\mathbf x + \mathbf y) - q(\mathbf x - \mathbf y)}{4}.$$ It recovers the <b>symmetric</b> pairing only. For a nonsymmetric $N$ you get $\mathbf x^{\mathsf T}\tfrac{N + N^{\mathsf T}}{2}\mathbf y$, never $\mathbf x^{\mathsf T}N\mathbf y$ itself.`],
      ['ex', 'Find an off-diagonal entry from three values', R`$q = x_1^2 + 4x_1x_2 - 2x_2^2$. Use $\mathbf x = \mathbf e_1$, $\mathbf y = \mathbf e_2$.`, [
        R`$q(\mathbf e_1) = 1$, $q(\mathbf e_2) = -2$.`,
        R`$q(\mathbf e_1 + \mathbf e_2) = q(1,1) = 1 + 4 - 2 = 3$.`,
        R`$\mathbf e_1^{\mathsf T}S\mathbf e_2 = (3 - 1 - (-2))/2 = 2$.`,
        R`That is $s_{12}$, half the cross coefficient 4 ✓.`]],
      ['trap', R`Forgetting the divide-by-2 in the first formula, or by 4 in the second. Without it you get twice (or four times) the pairing.`],
      ['ck', { k: 'num', q: R`$q(\mathbf x) = 5$, $q(\mathbf y) = 2$, $q(\mathbf x + \mathbf y) = 15$. Find $\mathbf x^{\mathsf T}S\mathbf y$.`, a: 4,
        hint: R`Subtract the solo values and halve.`,
        sol: R`$(15 - 5 - 2)/2 = 4$.`,
        miss: [[8, R`Divide by 2: the cross term in $q(\mathbf x + \mathbf y)$ is <i>twice</i> the pairing.`]] }],
      ['ck', { k: 'num', q: R`$q(\mathbf x + \mathbf y) = 20$ and $q(\mathbf x - \mathbf y) = 8$. Find $\mathbf x^{\mathsf T}S\mathbf y$.`, a: 3,
        hint: R`Use the four-term version: subtracting cancels the square parts.`,
        sol: R`$q(\mathbf x \pm \mathbf y) = q(\mathbf x) \pm 2\mathbf x^{\mathsf T}S\mathbf y + q(\mathbf y)$. Subtract: $20 - 8 = 4\,\mathbf x^{\mathsf T}S\mathbf y$, so the pairing is $3$.`,
        miss: [[6, R`The difference is $4\mathbf x^{\mathsf T}S\mathbf y$, so divide by 4, not 2.`], [12, R`Divide the difference by 4.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'One form, one symmetric matrix', goal: 'Prove the symmetric matrix is unique, and always classify a form through S, never through N.', b: [
      ['p', R`The symmetric representative is unique: two different symmetric matrices never give the same quadratic form. So "the matrix of $q$" always means $S$. Every property in the rest of this course (eigenvalues, definiteness, extremes) must be computed from $S$.`],
      ['an', R`A fingerprint. Each symmetric matrix leaves exactly one quadratic form, and each form points back to exactly one symmetric matrix. A nonsymmetric $N$ is a smudged print: it matches $q$ but hides the real pattern.`],
      ['rule', 'Uniqueness', R`If $S$ and $T$ are symmetric and $\mathbf x^{\mathsf T}S\mathbf x = \mathbf x^{\mathsf T}T\mathbf x$ for every $\mathbf x$, then $S = T$. <br><b>Proof.</b> Put $D = S - T$, symmetric, with $\mathbf x^{\mathsf T}D\mathbf x = 0$ for all $\mathbf x$. Taking $\mathbf x = \mathbf e_i$ gives $d_{ii} = 0$. Taking $\mathbf x = \mathbf e_i + \mathbf e_j$ gives $d_{ii} + 2d_{ij} + d_{jj} = 0$, so $d_{ij} = 0$. Hence $D = 0$.`],
      ['ex', 'A nonsymmetric matrix that lies', R`$N = \begin{bmatrix} 1 & 4 \\ 0 & 1 \end{bmatrix}$. Its eigenvalues are $1, 1$, both positive. Is $q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$ always positive?`, [
        R`$q = x^2 + 4xy + y^2$, so $S = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$.`,
        R`Eigenvalues of $S$: trace 2, determinant $1 - 4 = -3$, so $\lambda = 3$ and $-1$.`,
        R`Test the direction of the $-1$ eigenvector, $(1, -1)$: $q = 1 - 4 + 1 = -2 \lt 0$.`,
        R`So $q$ takes both signs. The eigenvalues of $N$ were misleading ✓.`]],
      ['trap', R`Reading eigenvalues or determinants off a nonsymmetric $N$ to judge $q$. Always symmetrize first.`],
      ['ck', { k: 'num', q: R`$N = \begin{bmatrix} 2 & 6 \\ 0 & 2 \end{bmatrix}$. Compute $q(1, -1)$ for $q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$.`, a: -2,
        hint: R`$q = 2x^2 + 6xy + 2y^2$.`,
        sol: R`$2 - 6 + 2 = -2$. Negative, even though both eigenvalues of $N$ equal 2.`,
        miss: [[10, R`$xy = (1)(-1) = -1$, so the middle term is $-6$.`], [4, R`The $xy$ coefficient is $6 + 0 = 6$, which contributes $-6$ here.`]] }],
      ['ck', { k: 'choice', q: R`Which statement is true for every real square $N$?`, o: [
        [R`$\mathbf x^{\mathsf T}N\mathbf x = \mathbf x^{\mathsf T}\tfrac{N + N^{\mathsf T}}{2}\mathbf x$ for all $\mathbf x$`, true, R`The skew part contributes nothing on self-pairing.`],
        [R`$q$ is positive for all $\mathbf x \ne \mathbf 0$ whenever all eigenvalues of $N$ are positive`, false, R`False for nonsymmetric $N$: see $\begin{bmatrix} 1 & 4 \\ 0 & 1 \end{bmatrix}$.`],
        [R`$\mathbf x^{\mathsf T}N\mathbf y = \mathbf x^{\mathsf T}\tfrac{N + N^{\mathsf T}}{2}\mathbf y$ for all $\mathbf x, \mathbf y$`, false, R`Only when $\mathbf x = \mathbf y$ (or $N$ is symmetric). With two different vectors the skew part does contribute.`]],
        hint: R`The skew part dies only when both slots hold the same vector.`,
        sol: R`Only the self-pairing statement always holds.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Gradient and Hessian of a quadratic form', goal: 'Differentiate xᵀNx and find where a quadratic bowl is flat.', b: [
      ['p', R`Optimization needs slopes. For a quadratic form the gradient is a matrix times $\mathbf x$, and the second derivative (the <b>Hessian</b>, the matrix of all second partial derivatives) is constant.`],
      ['an', R`On a bowl-shaped valley, the slope under your feet gets steeper in proportion to how far you are from the bottom. Twice as far out, twice as steep: the gradient is linear in $\mathbf x$.`],
      ['rule', 'Derivatives', R`$$\nabla(\mathbf a^{\mathsf T}\mathbf x) = \mathbf a,\qquad \nabla(\mathbf x^{\mathsf T}N\mathbf x) = (N + N^{\mathsf T})\mathbf x = 2S\mathbf x,\qquad \text{Hessian} = 2S.$$ For $f(\mathbf x) = \tfrac12\mathbf x^{\mathsf T}S\mathbf x - \mathbf b^{\mathsf T}\mathbf x + c$: $\nabla f = S\mathbf x - \mathbf b$, so the flat point solves $S\mathbf x = \mathbf b$. That is why the factor $\tfrac12$ is so common in machine learning formulas.`],
      ['ex', 'Check the formula against partial derivatives', R`$q = x^2 + 2xy + 3y^2$, so $S = \begin{bmatrix} 1 & 1 \\ 1 & 3 \end{bmatrix}$.`, [
        R`By hand: $\partial q/\partial x = 2x + 2y$ and $\partial q/\partial y = 2x + 6y$.`,
        R`Formula: $2S\mathbf x = 2(x + y,\ x + 3y) = (2x + 2y,\ 2x + 6y)$ ✓.`,
        R`Hessian: the second partials are $\begin{bmatrix} 2 & 2 \\ 2 & 6 \end{bmatrix} = 2S$ ✓.`]],
      ['trap', R`Writing $\nabla(\mathbf x^{\mathsf T}N\mathbf x) = 2N\mathbf x$ for a nonsymmetric $N$. The right answer is $(N + N^{\mathsf T})\mathbf x$, which equals $2N\mathbf x$ only when $N$ is symmetric.`],
      ['ck', { k: 'vec', q: R`Find the gradient of $q = 3x^2 - 4xy + y^2$ at $(1, 2)$.`, a: [-2, 0], l: ['∂q/∂x', '∂q/∂y'],
        hint: R`$\partial q/\partial x = 6x - 4y$ and $\partial q/\partial y = -4x + 2y$.`,
        sol: R`$(6 - 8,\ -4 + 4) = (-2, 0)$. Same as $2S\mathbf x$ with $S = \begin{bmatrix} 3 & -2 \\ -2 & 1 \end{bmatrix}$.`,
        miss: [[[-1, 0], R`That is $S\mathbf x$. The gradient of $\mathbf x^{\mathsf T}S\mathbf x$ is $2S\mathbf x$.`]] }],
      ['ck', { k: 'vec', q: R`$f(\mathbf x) = \tfrac12\mathbf x^{\mathsf T}S\mathbf x - \mathbf b^{\mathsf T}\mathbf x$ with $S = \begin{bmatrix} 2 & 0 \\ 0 & 4 \end{bmatrix}$, $\mathbf b = (4, 8)$. Where is $\nabla f = \mathbf 0$?`, a: [2, 2],
        hint: R`Solve $S\mathbf x = \mathbf b$.`,
        sol: R`$2x_1 = 4$ and $4x_2 = 8$, so $\mathbf x = (2, 2)$.`,
        miss: [[[8, 32], R`Solve $S\mathbf x = \mathbf b$: divide by the diagonal, do not multiply.`], [[1, 1], R`With the $\tfrac12$ in front, the gradient is $S\mathbf x - \mathbf b$, not $2S\mathbf x - \mathbf b$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Quadratic forms across machine learning', goal: 'Spot the quadratic form inside variance, distances, losses and attention.', b: [
      ['p', R`Quadratic forms are the language of second-order information. Once you see $\mathbf x^{\mathsf T}S\mathbf x$, you will find it in almost every model.`],
      ['an', R`Like the word "the" in English: short, plain, and in nearly every sentence. Learn to read it fluently and whole paragraphs of ML papers become simple.`],
      ['rule', 'Where they live', R`<ul><li><b>Variance of a projection:</b> $\mathrm{Var}(\mathbf w^{\mathsf T}X) = \mathbf w^{\mathsf T}\Sigma\mathbf w$, with $\Sigma$ the covariance matrix. PCA maximizes it (chapter 4).</li><li><b>Squared error:</b> $\|A\mathbf x - \mathbf b\|^2 = \mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x - 2\mathbf b^{\mathsf T}A\mathbf x + \mathbf b^{\mathsf T}\mathbf b$. Setting the gradient to 0 gives the normal equations $A^{\mathsf T}A\mathbf x = A^{\mathsf T}\mathbf b$.</li><li><b>Mahalanobis distance:</b> $(\mathbf x - \boldsymbol\mu)^{\mathsf T}\Sigma^{-1}(\mathbf x - \boldsymbol\mu)$, the exponent of a Gaussian density.</li><li><b>Second-order Taylor:</b> $f(\mathbf x + \mathbf h) \approx f(\mathbf x) + \nabla f^{\mathsf T}\mathbf h + \tfrac12\mathbf h^{\mathsf T}H\mathbf h$, the basis of Newton's method.</li><li><b>Penalties:</b> ridge $\lambda\|\mathbf w\|^2$; kernel methods $\boldsymbol\alpha^{\mathsf T}K\boldsymbol\alpha$.</li><li><b>Attention:</b> the score $\mathbf q^{\mathsf T}\mathbf k = \mathbf x_i^{\mathsf T}W_QW_K^{\mathsf T}\mathbf x_j$ is a bilinear form in the two tokens, generally not symmetric.</li></ul>`],
      ['ex', 'Variance of a difference', R`Two features have covariance matrix $\Sigma = \begin{bmatrix} 4 & 1 \\ 1 & 2 \end{bmatrix}$. Find $\mathrm{Var}(X_1 - X_2)$.`, [
        R`$X_1 - X_2 = \mathbf w^{\mathsf T}X$ with $\mathbf w = (1, -1)$.`,
        R`$\mathbf w^{\mathsf T}\Sigma\mathbf w = 4(1)^2 + 2(1)(1)(-1) + 2(-1)^2 = 4 - 2 + 2 = 4$.`,
        R`Check with the familiar rule: $\mathrm{Var}X_1 + \mathrm{Var}X_2 - 2\,\mathrm{Cov} = 4 + 2 - 2 = 4$ ✓.`]],
      ['trap', R`Dropping cross terms: $\mathrm{Var}(X_1 - X_2) = \mathrm{Var}X_1 + \mathrm{Var}X_2$ only when the features are uncorrelated. The off-diagonal of $\Sigma$ is exactly the correction.`],
      ['ck', { k: 'num', q: R`$\Sigma = \begin{bmatrix} 9 & -2 \\ -2 & 1 \end{bmatrix}$, $\mathbf w = (1, 2)$. Compute $\mathrm{Var}(\mathbf w^{\mathsf T}X) = \mathbf w^{\mathsf T}\Sigma\mathbf w$.`, a: 5,
        hint: R`$9w_1^2 + 2(-2)w_1w_2 + 1\cdot w_2^2$.`,
        sol: R`$9 - 8 + 4 = 5$.`,
        miss: [[13, R`You dropped the cross term $2(-2)(1)(2) = -8$.`], [9, R`The cross term appears twice ($s_{12}$ and $s_{21}$): it is $-8$, not $-4$.`]] }],
      ['ck', { k: 'num', q: R`Squared Mahalanobis distance of $\mathbf x = (2, 3)$ from $\boldsymbol\mu = \mathbf 0$ with $\Sigma = \begin{bmatrix} 4 & 0 \\ 0 & 1 \end{bmatrix}$: compute $\mathbf x^{\mathsf T}\Sigma^{-1}\mathbf x$.`, a: 10,
        hint: R`$\Sigma^{-1} = \mathrm{diag}(1/4, 1)$.`,
        sol: R`$4/4 + 9/1 = 10$. The first feature is more spread out, so distance along it counts less.`,
        miss: [[25, R`You used $\Sigma$ instead of $\Sigma^{-1}$: $16 + 9$.`], [13, R`That is the ordinary squared length. Divide each square by its variance.`]] }]
    ]}
  ],
  practice: [
    [1, R`Write $q(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$ as a polynomial for $N = \begin{bmatrix} 2 & -3 \\ 5 & 1 \end{bmatrix}$, and give its symmetric matrix.`, R`The $xy$ coefficient is $n_{12} + n_{21}$.`, R`$q = 2x^2 + (-3 + 5)xy + y^2 = 2x^2 + 2xy + y^2$. $S = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}$.`],
    [1, R`Find the symmetric matrix of $q = 4x^2 - 10xy + 7y^2$ and evaluate $q(1, 1)$.`, R`Copy squares, halve the cross coefficient.`, R`$S = \begin{bmatrix} 4 & -5 \\ -5 & 7 \end{bmatrix}$. $q(1,1) = 4 - 10 + 7 = 1$.`],
    [2, R`$N = \begin{bmatrix} 1 & 0 & 2 \\ 0 & -1 & 1 \\ 3 & 0 & 0 \end{bmatrix}$, $\mathbf x = (1, 1, 0)$, $\mathbf y = (0, 2, 1)$. Compute $B(\mathbf x, \mathbf y) = \mathbf x^{\mathsf T}N\mathbf y$.`, R`Compute $N\mathbf y$ first.`, R`$N\mathbf y = (0 + 0 + 2,\ 0 - 2 + 1,\ 0) = (2, -1, 0)$. Then $\mathbf x^{\mathsf T}N\mathbf y = 2 - 1 + 0 = 1$.`],
    [2, R`Write the symmetric matrix of $q = x_1^2 + 2x_2^2 - 3x_3^2 + 4x_1x_2 - 2x_1x_3 + 8x_2x_3$.`, R`Diagonal: 1, 2, −3. Halve 4, −2, 8.`, R`$S = \begin{bmatrix} 1 & 2 & -1 \\ 2 & 2 & 4 \\ -1 & 4 & -3 \end{bmatrix}$. Check $x_2x_3$: $4 + 4 = 8$ ✓.`],
    [2, R`$q(\mathbf x) = 3$. Find $q(-2\mathbf x)$ and $q(\mathbf x/3)$.`, R`Square the scale factor.`, R`$q(-2\mathbf x) = 4\cdot 3 = 12$. $q(\mathbf x/3) = \tfrac19\cdot 3 = \tfrac13$.`],
    [3, R`$q(\mathbf x) = 2$, $q(\mathbf y) = 5$ and $q(\mathbf x - \mathbf y) = 1$. Find $\mathbf x^{\mathsf T}S\mathbf y$ and $q(\mathbf x + \mathbf y)$.`, R`$q(\mathbf x - \mathbf y) = q(\mathbf x) - 2\mathbf x^{\mathsf T}S\mathbf y + q(\mathbf y)$.`, R`$1 = 2 + 5 - 2p$, so $p = \mathbf x^{\mathsf T}S\mathbf y = 3$. Then $q(\mathbf x + \mathbf y) = 2 + 2(3) + 5 = 13$. Check with the four-term identity: $(13 - 1)/4 = 3$ ✓.`],
    [3, R`Show that the quadratic forms on $\mathbb R^n$ form a vector space, and find its dimension. What is it for $n = 3$?`, R`Forms correspond one-to-one with symmetric matrices. Count the free entries of a symmetric matrix.`, R`Sums and multiples of forms are forms, matching sums and multiples of symmetric matrices, and the correspondence is one-to-one (uniqueness lesson). A symmetric $n\times n$ matrix is fixed by its diagonal ($n$ entries) and the part above it ($n(n-1)/2$ entries): $n(n+1)/2$ in total. For $n = 3$: $6$, matching the six monomials $x_1^2, x_2^2, x_3^2, x_1x_2, x_1x_3, x_2x_3$.`],
    [3, R`Prove: for a real square $K$, $\mathbf x^{\mathsf T}K\mathbf x = 0$ for every $\mathbf x$ if and only if $K^{\mathsf T} = -K$.`, R`One direction is the transpose trick. For the other, use uniqueness on the symmetric part.`, R`($\Leftarrow$) $\mathbf x^{\mathsf T}K\mathbf x$ is a number, so it equals its transpose $\mathbf x^{\mathsf T}K^{\mathsf T}\mathbf x = -\mathbf x^{\mathsf T}K\mathbf x$, hence 0. ($\Rightarrow$) Write $K = S + A$ with $S = (K + K^{\mathsf T})/2$ and $A$ skew. Then $\mathbf x^{\mathsf T}S\mathbf x = \mathbf x^{\mathsf T}K\mathbf x = 0$ for all $\mathbf x$, and $S$ is symmetric, so $S = 0$ by uniqueness. So $K = A$ is skew.`],
    [4, R`$f(\mathbf x) = \mathbf x^{\mathsf T}N\mathbf x$ with $N = \begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}$. Compute $\nabla f(1, 1)$ correctly, compute the wrong answer $2N\mathbf x$, and verify which is right with partial derivatives.`, R`$\nabla f = (N + N^{\mathsf T})\mathbf x$.`, R`$N + N^{\mathsf T} = \begin{bmatrix} 2 & 2 \\ 2 & 6 \end{bmatrix}$, so $\nabla f(1,1) = (4, 8)$. The wrong formula gives $2N(1,1) = 2(3, 3) = (6, 6)$. Check: $f = x^2 + 2xy + 3y^2$, $\partial_x f = 2x + 2y = 4$, $\partial_y f = 2x + 6y = 8$ ✓. So $(4, 8)$.`],
    [4, R`Fit a line $y = c_0 + c_1t$ to the points $(0, 1), (1, 2), (2, 4)$ by minimizing the quadratic $f(\mathbf c) = \|A\mathbf c - \mathbf b\|^2$. Expand $f$, find its Hessian, and solve the normal equations.`, R`$A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf b = (1, 2, 4)$. $f = \mathbf c^{\mathsf T}A^{\mathsf T}A\mathbf c - 2\mathbf b^{\mathsf T}A\mathbf c + \mathbf b^{\mathsf T}\mathbf b$.`, R`$A^{\mathsf T}A = \begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{\mathsf T}\mathbf b = (7, 10)$, $\mathbf b^{\mathsf T}\mathbf b = 21$. Hessian $= 2A^{\mathsf T}A$. The gradient $2A^{\mathsf T}A\mathbf c - 2A^{\mathsf T}\mathbf b = \mathbf 0$ gives $A^{\mathsf T}A\mathbf c = A^{\mathsf T}\mathbf b$. Determinant $15 - 9 = 6$, so $\mathbf c = \tfrac16\begin{bmatrix} 5 & -3 \\ -3 & 3 \end{bmatrix}(7, 10) = \tfrac16(5, 9) = (5/6,\ 3/2)$. Check: residuals $1 - 5/6 = 1/6$, $2 - 7/3 = -1/3$, $4 - 23/6 = 1/6$; they sum to 0 and are perpendicular to $(0,1,2)$ ✓.`],
    [4, R`In attention, the score between tokens $\mathbf x_i, \mathbf x_j \in \mathbb R^d$ is $s_{ij} = (W_Q^{\mathsf T}\mathbf x_i)^{\mathsf T}(W_K^{\mathsf T}\mathbf x_j)$ with $W_Q, W_K \in \mathbb R^{d\times d_k}$. Show it is a bilinear form, give its matrix, explain why $s_{ij} \ne s_{ji}$ in general, and bound the rank of the matrix.`, R`Rewrite as $\mathbf x_i^{\mathsf T}M\mathbf x_j$.`, R`$s_{ij} = \mathbf x_i^{\mathsf T}W_QW_K^{\mathsf T}\mathbf x_j$, so it is the bilinear form with $M = W_QW_K^{\mathsf T}$ ($d\times d$). It is linear in each token separately. $s_{ji} = \mathbf x_j^{\mathsf T}M\mathbf x_i = \mathbf x_i^{\mathsf T}M^{\mathsf T}\mathbf x_j$, which equals $s_{ij}$ for all tokens only if $M$ is symmetric; with $W_Q \ne W_K$ it usually is not, so "token $i$ attends to $j$" differs from the reverse. Rank: $M$ is a product through a $d_k$-dimensional space, so $\mathrm{rank}\,M \le d_k$, typically much less than $d$. This low-rank bilinear structure is the same idea as the truncated SVD of chapter 6.`]
  ]
});
}
