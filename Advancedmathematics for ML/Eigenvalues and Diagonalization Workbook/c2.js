{
COURSE.push({
  id: 'c2', num: '2', title: 'Finding eigenvalues and eigenvectors', blurb: 'The characteristic equation $\det(A-\lambda I)=0$, the $2\times2$ trace and determinant shortcut, eigenspaces, root finding for cubics, and counting eigenvectors with algebraic and geometric multiplicity.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The key move: A minus lambda I must be singular', goal: 'Turn Av = λv into (A − λI)v = 0 and explain why det(A − λI) = 0 finds every eigenvalue.', b: [
      ['p', R`Guessing eigenvectors does not scale. Here is the systematic route. Move everything in $A\mathbf v=\lambda\mathbf v$ to one side: $A\mathbf v-\lambda\mathbf v=\mathbf 0$. You cannot subtract a number from a matrix, so write $\lambda\mathbf v=\lambda I\mathbf v$, where $I$ is the identity matrix. Then $(A-\lambda I)\mathbf v=\mathbf 0$.`],
      ['p', R`So an eigenvector is a <b>nonzero null vector</b> of $A-\lambda I$. A square matrix has a nonzero null vector exactly when it is singular, which is exactly when its determinant is $0$. That gives one equation in the single unknown $\lambda$.`],
      ['an', R`Tuning an old radio. For almost every dial setting $\lambda$ you hear static: $A-\lambda I$ is invertible and only $\mathbf v=\mathbf 0$ solves the equation. At a few special settings the matrix turns singular and a station comes through: a whole line of eigenvectors. The determinant tells you where the stations are.`],
      ['rule', 'The characteristic equation', R`$$\lambda\text{ is an eigenvalue of }A\iff\det(A-\lambda I)=0.$$ $A-\lambda I$ means: subtract $\lambda$ from the <b>diagonal</b> entries only. $\begin{bmatrix} a & b \\ c & d \end{bmatrix}-\lambda I=\begin{bmatrix} a-\lambda & b \\ c & d-\lambda \end{bmatrix}$.`],
      ['ex', 'All the eigenvalues at once', R`Find the eigenvalues of $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$.`, [
        R`$A-\lambda I=\begin{bmatrix} 4-\lambda & 1 \\ 2 & 3-\lambda \end{bmatrix}$.`,
        R`$\det(A-\lambda I)=(4-\lambda)(3-\lambda)-1\cdot2=\lambda^2-7\lambda+12-2=\lambda^2-7\lambda+10$.`,
        R`Factor: $(\lambda-5)(\lambda-2)=0$, so $\lambda=5$ or $\lambda=2$.`,
        R`These match chapter 1: $(1,1)$ had $\lambda=5$ and $(1,-2)$ had $\lambda=2$ ✓.`]],
      ['trap', R`Subtracting $\lambda$ from every entry, as in $\begin{bmatrix} 4-\lambda & 1-\lambda \\ 2-\lambda & 3-\lambda \end{bmatrix}$. $\lambda I$ has $\lambda$ on the diagonal and zeros elsewhere, so the off-diagonal entries are untouched.`],
      ['ck', { k: 'choice', q: R`For $A=\begin{bmatrix} 1 & 5 \\ 2 & 4 \end{bmatrix}$, what is $A-\lambda I$?`, o: [
        [R`$\begin{bmatrix} 1-\lambda & 5 \\ 2 & 4-\lambda \end{bmatrix}$`, true, R`Diagonal entries only.`],
        [R`$\begin{bmatrix} 1-\lambda & 5-\lambda \\ 2-\lambda & 4-\lambda \end{bmatrix}$`, false, R`$\lambda I$ has zeros off the diagonal, so $5$ and $2$ stay.`],
        [R`$\begin{bmatrix} 1-\lambda & 5 \\ 2 & 4 \end{bmatrix}$`, false, R`$\lambda I$ has $\lambda$ in <b>every</b> diagonal spot.`]],
        hint: R`Write out $\lambda I$ for a $2\times2$ matrix.`,
        sol: R`$\lambda I=\begin{bmatrix} \lambda & 0 \\ 0 & \lambda \end{bmatrix}$, so only the diagonal changes.` }],
      ['ck', { k: 'num', q: R`For $A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$, compute $\det(A-2I)$. Is $2$ an eigenvalue?`, a: -4, l: 'det(A − 2I)',
        hint: R`$A-2I=\begin{bmatrix} 3 & 4 \\ 1 & 0 \end{bmatrix}$.`,
        sol: R`$\det=3\cdot0-4\cdot1=-4\neq0$. The shift is invertible, so $2$ is <b>not</b> an eigenvalue. (The eigenvalues are $6$ and $1$.)`,
        miss: [[4, R`$3\cdot0-4\cdot1=-4$: the product of the off-diagonal entries is subtracted.`], [0, R`Recompute: $A-2I=\begin{bmatrix} 3 & 4 \\ 1 & 0 \end{bmatrix}$ has determinant $-4$.`]] }]
    ]},

    { id: 'l2', lv: 1, title: 'The 2 by 2 shortcut: trace and determinant', goal: 'Write the characteristic equation of any 2 by 2 matrix from its trace and determinant and solve it.', b: [
      ['p', R`Expand $\det\begin{bmatrix} a-\lambda & b \\ c & d-\lambda \end{bmatrix}=(a-\lambda)(d-\lambda)-bc=\lambda^2-(a+d)\lambda+(ad-bc)$. Two familiar numbers appear: the <b>trace</b> $T=a+d$ (sum of the diagonal) and the <b>determinant</b> $D=ad-bc$.`],
      ['an', R`A recipe card with only two ingredients. Whatever the four entries are, the eigenvalues of a $2\times2$ matrix depend only on $T$ and $D$. Measure those two and the rest is the quadratic formula.`],
      ['rule', '2 by 2 eigenvalues', R`$$\lambda^2-T\lambda+D=0,\qquad\lambda=\frac{T\pm\sqrt{T^2-4D}}{2},$$ where $T=a+d$ and $D=ad-bc$.`],
      ['viz', 'charpoly', 'Move the T and D sliders. The red dots, where the parabola meets the λ-axis, are the eigenvalues. Their sum always equals T and their product equals D.', { T: 5, D: 6 }],
      ['ex', 'Use the shortcut', R`Find the eigenvalues of $A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$.`, [
        R`$T=5+2=7$ and $D=5\cdot2-4\cdot1=6$.`,
        R`$\lambda^2-7\lambda+6=0$ factors as $(\lambda-6)(\lambda-1)=0$.`,
        R`$\lambda=6$ or $\lambda=1$. Check: $6+1=7=T$ and $6\cdot1=6=D$ ✓.`]],
      ['trap', R`Getting the sign of the middle term wrong. It is $\lambda^2\,{-}\,T\lambda+D$. With $+T\lambda$ every eigenvalue comes out with the wrong sign.`],
      ['ck', { k: 'num', q: R`Find the larger eigenvalue of $A=\begin{bmatrix} 2 & 3 \\ 4 & 1 \end{bmatrix}$.`, a: 5, l: 'larger λ',
        hint: R`$T=3$, $D=2-12=-10$.`,
        sol: R`$\lambda^2-3\lambda-10=(\lambda-5)(\lambda+2)=0$, so $\lambda=5$ or $-2$. The larger is $5$.`,
        miss: [[2, R`You used $\lambda^2+T\lambda+D$. The middle sign is minus: $\lambda^2-3\lambda-10$.`], [3, R`$3$ is the trace, the <b>sum</b> of the eigenvalues, not one of them.`]] }],
      ['ck', { k: 'num', q: R`Same matrix $A=\begin{bmatrix} 2 & 3 \\ 4 & 1 \end{bmatrix}$. Find the smaller eigenvalue.`, a: -2, l: 'smaller λ',
        hint: R`Use the other factor, or use the sum: the eigenvalues add to $T=3$.`,
        sol: R`$3-5=-2$. Check the product: $5\cdot(-2)=-10=D$ ✓.`,
        miss: [[2, R`Sign: $(\lambda+2)=0$ gives $\lambda=-2$.`]] }]
    ]},

    { id: 'l3', lv: 2, title: 'The discriminant decides the type', goal: 'Classify the eigenvalues of a 2 by 2 matrix as two real, one repeated or a complex pair from T² − 4D.', b: [
      ['p', R`The number under the square root, $T^2-4D$, is the <b>discriminant</b>. Its sign tells you what kind of eigenvalues to expect before you compute them. A quick bonus: if $D\lt0$ then $T^2-4D>0$ automatically, and since the product is negative the two eigenvalues have opposite signs.`],
      ['an', R`A parabola dropped onto the floor. It can cross the floor twice, just touch it once, or hover above it without touching. The floor is the $\lambda$-axis and the touching points are the real eigenvalues.`],
      ['rule', 'Three cases', R`<table class="t"><thead><tr><th>$T^2-4D$</th><th>Eigenvalues</th></tr></thead><tbody><tr><td>$>0$</td><td>two different real numbers</td></tr><tr><td>$=0$</td><td>one repeated real number, $\lambda=T/2$</td></tr><tr><td>$\lt0$</td><td>a complex pair $\tfrac T2\pm i\,\tfrac{\sqrt{4D-T^2}}2$, no real eigenvalue</td></tr></tbody></table>`],
      ['viz', 'charpoly', 'Press the presets. Repeated: the parabola touches the axis once. Complex: it floats above the axis. Opposite signs: D is negative, so the roots straddle 0.', { T: 4, D: 4 }],
      ['ex', 'Three matrices, three types', R`Classify $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ and $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$.`, [
        R`First: $T=4$, $D=3$, $T^2-4D=4>0$. Two real eigenvalues, $3$ and $1$.`,
        R`Second (a shear): $T=2$, $D=1$, $T^2-4D=0$. One repeated eigenvalue, $1$.`,
        R`Third (rotation by $90^\circ$): $T=0$, $D=1$, $T^2-4D=-4\lt0$. Complex pair $\pm i$, matching chapter 1: a rotation keeps no real line ✓.`]],
      ['trap', R`Reading a negative discriminant as "negative eigenvalues". A negative discriminant means <b>no real</b> eigenvalues at all. Negative real eigenvalues come from a positive discriminant together with, for example, $D\lt0$ or $T\lt0$.`],
      ['ck', { k: 'choice', q: R`What kind of eigenvalues does $\begin{bmatrix} 1 & -2 \\ 1 & 3 \end{bmatrix}$ have?`, o: [
        [R`a complex pair, $2\pm i$`, true, R`$T=4$, $D=3+2=5$, $T^2-4D=16-20=-4$.`],
        [R`two different real eigenvalues`, false, R`Check $D$: $1\cdot3-(-2)\cdot1=5$, not $1$.`],
        [R`one repeated eigenvalue $2$`, false, R`That needs $T^2-4D=0$; here it is $-4$.`]],
        hint: R`Compute $T$, $D$ and $T^2-4D$.`,
        sol: R`$T^2-4D=-4\lt0$: $\lambda=\tfrac{4\pm\sqrt{-4}}2=2\pm i$.` }],
      ['ck', { k: 'num', q: R`For which $k$ does $\begin{bmatrix} 1 & k \\ 1 & 1 \end{bmatrix}$ have a repeated eigenvalue?`, a: 0, l: 'k',
        hint: R`$T=2$ and $D=1-k$. Set $T^2-4D=0$.`,
        sol: R`$T^2-4D=4-4(1-k)=4k=0$, so $k=0$. Then the matrix is a shear with the single eigenvalue $1$.`,
        miss: [[1, R`$D=1\cdot1-k\cdot1=1-k$, so $T^2-4D=4k$, which is zero at $k=0$.`]] }]
    ]},

    { id: 'l4', lv: 2, title: 'From an eigenvalue to its eigenvectors', goal: 'Find the eigenvectors for a known eigenvalue by solving (A − λI)v = 0.', b: [
      ['p', R`Once you have an eigenvalue, plug it into $A-\lambda I$ and solve $(A-\lambda I)\mathbf v=\mathbf 0$. For a $2\times2$ matrix the two rows of $A-\lambda I$ are multiples of each other (the matrix is singular), so one equation is enough.`],
      ['an', R`The radio is tuned; now write down where the station is. The eigenvalue says that a station exists; solving the null-space equation tells you which direction it broadcasts from.`],
      ['rule', 'Eigenvectors for λ', R`Solve $(A-\lambda I)\mathbf v=\mathbf 0$ and keep the nonzero solutions.<br><b>2 by 2 shortcut:</b> if $(p,\ q)$ is a nonzero row of $A-\lambda I$, then $\mathbf v=(q,\ -p)$ works, because $p\,q+q\,(-p)=0$.`],
      ['ex', 'Both eigenvectors', R`$A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$ has eigenvalues $6$ and $1$. Find an eigenvector for each.`, [
        R`$\lambda=6$: $A-6I=\begin{bmatrix} -1 & 4 \\ 1 & -4 \end{bmatrix}$. Row 1 is $(-1,4)$, so $\mathbf v=(4,1)$.`,
        R`Check: $A(4,1)=(24,6)=6(4,1)$ ✓.`,
        R`$\lambda=1$: $A-I=\begin{bmatrix} 4 & 4 \\ 1 & 1 \end{bmatrix}$. Row 2 is $(1,1)$, so $\mathbf v=(1,-1)$.`,
        R`Check: $A(1,-1)=(5-4,\ 1-2)=(1,-1)=1\cdot(1,-1)$ ✓.`]],
      ['trap', R`Ending up with only $\mathbf v=\mathbf 0$. That cannot happen for a true eigenvalue, because $A-\lambda I$ is singular. If row reduction leaves only the zero solution, an eigenvalue or a subtraction is wrong: go back and recheck.`],
      ['ck', { k: 'vec', q: R`$A=\begin{bmatrix} 2 & 3 \\ 4 & 1 \end{bmatrix}$ has eigenvalue $5$. Give an eigenvector. (Any nonzero multiple is accepted.)`, a: [1, 1], par: true,
        hint: R`$A-5I=\begin{bmatrix} -3 & 3 \\ 4 & -4 \end{bmatrix}$.`,
        sol: R`Row 1 says $-3x+3y=0$, so $x=y$. Take $\mathbf v=(1,1)$. Check: $A(1,1)=(5,5)$ ✓.`,
        miss: [[[1, -1], R`$(1,-1)$ gives $-3-3\neq0$. From $-3x+3y=0$ you need $x=y$.`]] }],
      ['ck', { k: 'vec', q: R`The same $A$ has eigenvalue $-2$. Give an eigenvector.`, a: [3, -4], par: true,
        hint: R`$A+2I=\begin{bmatrix} 4 & 3 \\ 4 & 3 \end{bmatrix}$; use the shortcut on the row $(4,3)$.`,
        sol: R`$4x+3y=0$, so $\mathbf v=(3,-4)$. Check: $A(3,-4)=(6-12,\ 12-4)=(-6,8)=-2(3,-4)$ ✓.`,
        miss: [[[4, 3], R`That is the row itself. You need a vector perpendicular to it: swap and change one sign, $(3,-4)$.`], [[3, 4], R`$4\cdot3+3\cdot4\neq0$. One sign must change: $(3,-4)$.`]] }]
    ]},

    { id: 'l5', lv: 2, title: 'Eigenspace versus eigenvectors', goal: 'Describe all eigenvectors for λ as a null space and write down a full basis for it.', b: [
      ['p', R`For a fixed eigenvalue $\lambda$, collect every solution of $(A-\lambda I)\mathbf v=\mathbf 0$, including $\mathbf 0$. That set is the null space of $A-\lambda I$, so it is a subspace. It is called the <b>eigenspace</b> $E_\lambda$. The eigenvectors are its nonzero members. An eigenspace can be a line, a plane, or bigger.`],
      ['an', R`The eigenspace is the whole railway yard for one speed setting. Sometimes it is a single track (a line). Sometimes it is a flat yard (a plane) where every direction on the floor of the yard keeps its line.`],
      ['rule', 'Eigenspace', R`$$E_\lambda=\operatorname{Null}(A-\lambda I).$$ To describe it: row-reduce $A-\lambda I$, give every free variable its own parameter, and keep one basis vector per free variable.`],
      ['ex', 'A plane of eigenvectors', R`$A=\begin{bmatrix} 3 & 1 & 1 \\ 1 & 3 & 1 \\ 1 & 1 & 3 \end{bmatrix}$ has eigenvalue $2$. Find $E_2$.`, [
        R`$A-2I=\begin{bmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1 \end{bmatrix}$, which reduces to the single equation $x+y+z=0$.`,
        R`Two free variables: $y=s$, $z=t$, so $x=-s-t$.`,
        R`$\mathbf v=s(-1,1,0)+t(-1,0,1)$. A basis of $E_2$ is $\{(-1,1,0),\ (-1,0,1)\}$, and $\dim E_2=2$.`,
        R`Check one: $A(-1,1,0)=(-3+1,\ -1+3,\ -1+1)=(-2,2,0)=2(-1,1,0)$ ✓.`]],
      ['viz', 'rreflab', 'This is A − 2I from the example. Run it: one pivot, two free columns, and the lab prints the same two null-space basis vectors.', { A: '1 1 1; 1 1 1; 1 1 1' }],
      ['trap', R`Reporting one eigenvector when the eigenspace is a plane. $(-1,1,0)$ alone misses $(-1,0,1)$ and every combination of the two. Each free variable needs its own basis vector.`],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 4 & 0 & 0 \\ 0 & 4 & 0 \\ 1 & 0 & 4 \end{bmatrix}$. What is $\dim E_4$?`, a: 2, l: 'dim E₄',
        hint: R`Write $A-4I$ and count its free variables.`,
        sol: R`$A-4I=\begin{bmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \\ 1 & 0 & 0 \end{bmatrix}$ has one pivot, so $3-1=2$ free variables: $\dim E_4=2$, basis $(0,1,0),(0,0,1)$.`,
        miss: [[3, R`$A-4I$ is not the zero matrix: the $1$ in row 3 forces $x=0$.`], [1, R`Only one equation, $x=0$, so $y$ and $z$ are both free.`]] }],
      ['ck', { k: 'choice', q: R`Which statement about $E_\lambda$ is correct?`, o: [
        [R`It is a subspace containing $\mathbf 0$; its nonzero vectors are the eigenvectors for $\lambda$`, true, R`Exactly the definition.`],
        [R`It contains only the eigenvectors, so $\mathbf 0\notin E_\lambda$`, false, R`$E_\lambda$ is a null space, and every null space contains $\mathbf 0$.`],
        [R`It always has dimension 1`, false, R`The example above has a 2-dimensional eigenspace.`]],
        hint: R`$E_\lambda$ is a null space.`,
        sol: R`$E_\lambda=\operatorname{Null}(A-\lambda I)$ is a subspace, so it contains $\mathbf 0$; removing $\mathbf 0$ leaves the eigenvectors.` }]
    ]},

    { id: 'l6', lv: 2, title: 'The characteristic polynomial and its convention', goal: 'Write p_A(λ) = det(λI − A), know its degree and leading coefficient, and convert between the two sign conventions.', b: [
      ['p', R`$\det(A-\lambda I)$ is a polynomial in $\lambda$. For an $n\times n$ matrix it has degree $n$. Many books (and this course) prefer the version with leading coefficient $1$, called <b>monic</b>, which you get by subtracting the other way round: $\det(\lambda I-A)$. Swapping $A-\lambda I$ for $\lambda I-A$ multiplies each of the $n$ rows by $-1$, so the determinant changes by $(-1)^n$.`],
      ['an', R`Two thermometers, one with the scale printed upside down. They disagree about the sign of every reading, but they agree exactly on where zero is. The roots, which are all we need, are the same.`],
      ['rule', 'Characteristic polynomial', R`$$p_A(\lambda)=\det(\lambda I-A),\qquad\det(A-\lambda I)=(-1)^n p_A(\lambda).$$ $p_A$ has degree $n$ and leading coefficient $1$. Over $\mathbb C$ it factors completely, so the root multiplicities add up to $n$.`],
      ['ex', 'Both conventions', R`Compare the two conventions for $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ and for a $3\times3$ matrix.`, [
        R`$p_A(\lambda)=\det\begin{bmatrix} \lambda-4 & -1 \\ -2 & \lambda-3 \end{bmatrix}=(\lambda-4)(\lambda-3)-2=\lambda^2-7\lambda+10$.`,
        R`Here $n=2$, so $(-1)^2=1$ and $\det(A-\lambda I)$ is the same polynomial.`,
        R`For any $3\times3$ matrix, $(-1)^3=-1$: if $p_A(\lambda)=\lambda^3-6\lambda^2+11\lambda-6$ then $\det(A-\lambda I)=-\lambda^3+6\lambda^2-11\lambda+6$. Same roots $1,2,3$ ✓.`]],
      ['trap', R`Worrying that the two conventions give different eigenvalues. Multiplying a polynomial by $-1$ never moves its roots. Just be consistent when you compare coefficients.`],
      ['ck', { k: 'num', q: R`A $3\times3$ matrix has $p_A(\lambda)=\lambda^3-6\lambda^2+11\lambda-6$. What is the coefficient of $\lambda^3$ in $\det(A-\lambda I)$?`, a: -1, l: 'coefficient',
        hint: R`$\det(A-\lambda I)=(-1)^3p_A(\lambda)$.`,
        sol: R`$(-1)^3=-1$, so the leading term is $-\lambda^3$: coefficient $-1$.`,
        miss: [[1, R`That is $p_A$. The other convention multiplies by $(-1)^n$, and $n=3$ is odd.`]] }],
      ['ck', { k: 'num', q: R`Counting multiplicity, how many complex eigenvalues does a $5\times5$ matrix have?`, a: 5, l: 'count',
        hint: R`What is the degree of $p_A$?`,
        sol: R`$p_A$ has degree $5$, and over $\mathbb C$ a degree-5 polynomial has exactly $5$ roots counted with multiplicity.` }]
    ]},

    { id: 'l7', lv: 2, title: 'Triangular matrices: read the diagonal', goal: 'Read the eigenvalues and their algebraic multiplicities straight off the diagonal of a triangular matrix.', b: [
      ['p', R`If $A$ is triangular (all zeros below the diagonal, or all above), so is $\lambda I-A$, and the determinant of a triangular matrix is the product of its diagonal. So the characteristic polynomial factors immediately. The number of times a factor $(\lambda-r)$ appears is the <b>algebraic multiplicity</b> $m_a(r)$.`],
      ['an', R`The diagonal is the price tag. For a triangular matrix there are no hidden charges in the off-diagonal entries: what you see on the diagonal is exactly what you get.`],
      ['rule', 'Triangular eigenvalues', R`$$p_A(\lambda)=\prod_{j=1}^n(\lambda-a_{jj})\qquad(A\text{ triangular}).$$ The eigenvalues are the diagonal entries, and a value that appears $k$ times on the diagonal has algebraic multiplicity $k$.`],
      ['ex', 'Read it off', R`Find the eigenvalues of $A=\begin{bmatrix} 2 & 5 & -1 \\ 0 & 3 & 4 \\ 0 & 0 & 2 \end{bmatrix}$ with multiplicities.`, [
        R`$A$ is upper triangular, so $p_A(\lambda)=(\lambda-2)(\lambda-3)(\lambda-2)=(\lambda-2)^2(\lambda-3)$.`,
        R`Eigenvalue $2$ with $m_a(2)=2$; eigenvalue $3$ with $m_a(3)=1$.`,
        R`Check: $2+3+2=7=\operatorname{tr}A$ ✓. The entries $5,-1,4$ played no part in the eigenvalues (they will matter for the eigenvectors).`]],
      ['trap', R`Reading the diagonal of a matrix that is not triangular. $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ does not have eigenvalues $1$ and $4$: with $T=5$, $D=-2$ they are $\tfrac{5\pm\sqrt{33}}2$. General matrices need the determinant.`],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 3 & 1 & 0 & 2 \\ 0 & -1 & 5 & 1 \\ 0 & 0 & 3 & 7 \\ 0 & 0 & 0 & 3 \end{bmatrix}$. What is the algebraic multiplicity of the eigenvalue $3$?`, a: 3, l: 'm_a(3)',
        hint: R`Count the $3$s on the diagonal.`,
        sol: R`Diagonal: $3,-1,3,3$. So $p_A=(\lambda-3)^3(\lambda+1)$ and $m_a(3)=3$.`,
        miss: [[2, R`Look again: the diagonal entries are $3,-1,3,3$.`], [4, R`Only diagonal entries count; the $3$ in the off-diagonal part does not.`]] }],
      ['ck', { k: 'choice', q: R`What are the eigenvalues of $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$?`, o: [
        [R`$\tfrac{5\pm\sqrt{33}}2$`, true, R`$T=5$, $D=4-6=-2$, $T^2-4D=33$.`],
        [R`$1$ and $4$`, false, R`The matrix is not triangular, so the diagonal is not the answer.`],
        [R`$-2$ and $5$`, false, R`Those are $D$ and $T$, not the eigenvalues.`]],
        hint: R`Not triangular: use $T$ and $D$.`,
        sol: R`$\lambda=\tfrac{5\pm\sqrt{25+8}}2=\tfrac{5\pm\sqrt{33}}2$.` }]
    ]},

    { id: 'l8', lv: 3, title: 'The 3 by 3 characteristic polynomial', goal: 'Compute the characteristic polynomial of a 3 by 3 matrix and check it with the trace, principal minors and determinant.', b: [
      ['p', R`For a $3\times3$ matrix, expand $\det(\lambda I-A)$ by cofactors along the row or column with the most zeros. There is also a neat check: the coefficients are built from the trace, the three <b>principal minors</b> (the $2\times2$ determinants you get by deleting row $i$ and column $i$), and the determinant.`],
      ['an', R`A three-course meal with a printed menu. The menu (trace, minors, determinant) tells you what each course should be; the cofactor expansion is actually cooking it. If they disagree, something went wrong in the kitchen.`],
      ['rule', '3 by 3 coefficients', R`$$p_A(\lambda)=\lambda^3-(\operatorname{tr}A)\,\lambda^2+E_2\,\lambda-\det A,$$ where $E_2$ is the sum of the three principal $2\times2$ minors.`],
      ['ex', 'Expand and check', R`Find $p_A$ and the eigenvalues of $A=\begin{bmatrix} 1 & 2 & 0 \\ 2 & 1 & 0 \\ 0 & 0 & 3 \end{bmatrix}$.`, [
        R`Expand along column 3, which has only one nonzero entry: $p_A(\lambda)=(\lambda-3)\det\begin{bmatrix} \lambda-1 & -2 \\ -2 & \lambda-1 \end{bmatrix}$.`,
        R`$=(\lambda-3)\big[(\lambda-1)^2-4\big]=(\lambda-3)(\lambda-3)(\lambda+1)$.`,
        R`Multiply out: $\lambda^3-5\lambda^2+3\lambda+9$.`,
        R`Check: $\operatorname{tr}A=5$ ✓; minors $3+3+(1-4)=3$ ✓; $\det A=3(1-4)=-9$, so the constant is $+9$ ✓.`,
        R`Eigenvalues: $3$ (multiplicity 2) and $-1$.`]],
      ['viz', 'charpoly', 'The graph of λ³ − 5λ² + 3λ + 9: it crosses the axis at −1 and only touches it at 3. A touch is the visual sign of a repeated root.', { c: [1, -5, 3, 9] }],
      ['trap', R`Forgetting the checkerboard of signs $\begin{bmatrix} + & - & + \\ - & + & - \\ + & - & + \end{bmatrix}$ in a cofactor expansion, or expanding along a full row and drowning in algebra. Pick a row or column with zeros, and always run the trace and determinant check.`],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 1 & 2 & 3 \\ 0 & 4 & 5 \\ 1 & 0 & 6 \end{bmatrix}$. What is the coefficient of $\lambda^2$ in $p_A(\lambda)$?`, a: -11, l: 'coefficient',
        hint: R`It is $-\operatorname{tr}A$.`,
        sol: R`$\operatorname{tr}A=1+4+6=11$, so the coefficient is $-11$.`,
        miss: [[11, R`The rule has a minus sign: $-(\operatorname{tr}A)\lambda^2$.`]] }],
      ['ck', { k: 'num', q: R`Same $A$. What is the constant term of $p_A(\lambda)$?`, a: -22, l: 'constant term',
        hint: R`It is $-\det A$. Expand $\det A$ along row 1.`,
        sol: R`$\det A=1(24-0)-2(0-5)+3(0-4)=24+10-12=22$. The constant term is $-22$.`,
        miss: [[22, R`For a $3\times3$ matrix the constant term is $-\det A$ (it equals $p_A(0)=\det(-A)=(-1)^3\det A$).`]] }]
    ]},

    { id: 'l9', lv: 3, title: 'Find a root, then reduce the degree', goal: 'Find integer roots of a characteristic polynomial with the divisor test and divide them out.', b: [
      ['p', R`A cubic has no friendly formula, so test candidates. If the polynomial is monic with integer coefficients, any rational root must be an integer that divides the constant term. Test those few candidates. Each confirmed root $r$ lets you divide by $(\lambda-r)$, leaving a quadratic you can solve.`],
      ['an', R`A padlock with a short list of keys. Only the divisors of the constant term can possibly fit. Try them one by one; the moment one turns, the lock (the degree) drops by one.`],
      ['rule', 'Root test and division', R`$$p(r)=0\implies p(\lambda)=(\lambda-r)\,q(\lambda),\ \deg q=\deg p-1.$$ For monic $p$ with integer coefficients, rational roots are integer divisors of the nonzero constant term (try both signs). If the constant term is $0$, factor out $\lambda$ first.`],
      ['ex', 'Factor a cubic', R`Find the roots of $p(\lambda)=\lambda^3-6\lambda^2+11\lambda-6$.`, [
        R`Candidates: divisors of $6$: $\pm1,\pm2,\pm3,\pm6$.`,
        R`$p(1)=1-6+11-6=0$ ✓, so $\lambda=1$ is a root.`,
        R`Divide by $(\lambda-1)$ with synthetic division: bring down $1$; $1\cdot1-6=-5$; $-5\cdot1+11=6$; $6\cdot1-6=0$. Quotient $\lambda^2-5\lambda+6$, remainder $0$.`,
        R`$\lambda^2-5\lambda+6=(\lambda-2)(\lambda-3)$, so the roots are $1,2,3$. Check: sum $6$ matches the $-6\lambda^2$ term ✓.`]],
      ['trap', R`Dividing by $(\lambda-r)$ before checking that $p(r)=0$. If $r$ is not a root, the division leaves a remainder and the "factorization" is wrong. Verify first, then divide. And remember the negative divisors.`],
      ['ck', { k: 'num', q: R`$p(\lambda)=\lambda^3-2\lambda^2-5\lambda+6$ has three integer roots. Find the negative one.`, a: -2, l: 'root',
        hint: R`Test $\lambda=1$ first, divide, then factor the quadratic.`,
        sol: R`$p(1)=1-2-5+6=0$. Dividing gives $\lambda^2-\lambda-6=(\lambda-3)(\lambda+2)$. Roots $1,3,-2$; the negative one is $-2$.`,
        miss: [[2, R`$(\lambda+2)=0$ gives $\lambda=-2$. Check: $p(2)=8-8-10+6=-4\neq0$.`], [-3, R`$p(-3)=-27-18+15+6=-24\neq0$. Factor $\lambda^2-\lambda-6$ again.`]] }],
      ['ck', { k: 'num', q: R`$p(\lambda)=\lambda^3-4\lambda^2+4\lambda$. What is the algebraic multiplicity of the root $2$?`, a: 2, l: 'multiplicity',
        hint: R`The constant term is $0$: factor out $\lambda$ first.`,
        sol: R`$p=\lambda(\lambda^2-4\lambda+4)=\lambda(\lambda-2)^2$. The root $2$ has multiplicity $2$ (and $0$ has multiplicity $1$).`,
        miss: [[1, R`$\lambda^2-4\lambda+4=(\lambda-2)^2$: the factor appears twice.`]] }]
    ]},

    { id: 'l10', lv: 3, title: 'Trace is the sum, determinant is the product', goal: 'Use sum of eigenvalues = trace and product = determinant to check or complete an eigenvalue list.', b: [
      ['p', R`Write $p_A(\lambda)=(\lambda-\lambda_1)(\lambda-\lambda_2)\cdots(\lambda-\lambda_n)$ over $\mathbb C$ and multiply out. The $\lambda^{n-1}$ coefficient is $-(\lambda_1+\dots+\lambda_n)$ and the constant is $(-1)^n\lambda_1\cdots\lambda_n$. Comparing with $\det(\lambda I-A)$ gives two free checks on any eigenvalue computation.`],
      ['an', R`A shopping receipt. You may not remember every item, but the total (trace) and, oddly, the product of the prices (determinant) are printed at the bottom. If your list of items does not match those two numbers, an item is wrong or missing.`],
      ['rule', 'Sum and product', R`Counting multiplicity (and complex eigenvalues): $$\operatorname{tr}A=\sum_i\lambda_i,\qquad\det A=\prod_i\lambda_i.$$`],
      ['ex', 'Complete a list', R`A $3\times3$ matrix has trace $6$ and determinant $6$, and two of its eigenvalues are $1$ and $2$. Find the third.`, [
        R`Sum: $1+2+\lambda_3=6$, so $\lambda_3=3$.`,
        R`Check with the product: $1\cdot2\cdot3=6=\det A$ ✓.`,
        R`Had the product failed, the given information would have been inconsistent.`]],
      ['trap', R`Forgetting multiplicity. $\begin{bmatrix} 1 & 2 & 0 \\ 2 & 1 & 0 \\ 0 & 0 & 3 \end{bmatrix}$ has eigenvalues $3,3,-1$: the sum is $3+3-1=5=\operatorname{tr}A$. Listing $3$ only once gives $2$ and a false alarm.`],
      ['ck', { k: 'num', q: R`A $3\times3$ matrix has trace $4$ and two eigenvalues $2$ and $-1$. Find the third eigenvalue.`, a: 3, l: 'λ₃',
        hint: R`The three eigenvalues add up to the trace.`,
        sol: R`$2+(-1)+\lambda_3=4$, so $\lambda_3=3$.`,
        miss: [[1, R`$4-(2+(-1))=4-1=3$. Subtracting $-1$ adds 1.`], [5, R`The eigenvalues sum to $4$: $\lambda_3=4-1=3$.`]] }],
      ['ck', { k: 'num', q: R`Same matrix. What is $\det A$?`, a: -6, l: 'det A',
        hint: R`Multiply all three eigenvalues.`,
        sol: R`$2\cdot(-1)\cdot3=-6$.`,
        miss: [[6, R`One eigenvalue is negative, so the product is negative.`], [4, R`That is the trace (the sum). The determinant is the product.`]] }]
    ]},

    { id: 'l11', lv: 3, title: 'Algebraic versus geometric multiplicity', goal: 'Count independent eigenvectors with n − rank(A − λI) and compare that with the root count.', b: [
      ['p', R`A repeated root does not promise repeated eigenvectors. The <b>geometric multiplicity</b> of $\lambda$ is $\dim E_\lambda$, the number of independent eigenvectors it really has. By rank–nullity, that is $n$ minus the rank of $A-\lambda I$, which is the number of free variables.`],
      ['an', R`A double booking. The polynomial books two seats for the eigenvalue $2$ (algebraic multiplicity $2$), but sometimes only one guest turns up (one independent direction). Geometric multiplicity counts the guests, not the bookings.`],
      ['rule', 'Geometric multiplicity', R`$$\dim E_\lambda=n-\operatorname{rank}(A-\lambda I),\qquad1\le\dim E_\lambda\le m_a(\lambda).$$ Here $\lambda$ is an actual eigenvalue and $m_a(\lambda)$ is its algebraic multiplicity.`],
      ['ex', 'Same eigenvalues, different counts', R`Compare $A=\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ with $2I$.`, [
        R`Both are triangular with diagonal $2,2$: $p(\lambda)=(\lambda-2)^2$, so $m_a(2)=2$ for both.`,
        R`For $A$: $A-2I=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ has rank $1$, so $\dim E_2=2-1=1$. Only the line through $(1,0)$.`,
        R`For $2I$: $2I-2I=0$ has rank $0$, so $\dim E_2=2$. Every nonzero vector is an eigenvector.`,
        R`Same polynomial, different geometry: $A$ has a shortage of eigenvectors. Chapter 3 calls such a matrix <b>defective</b>.`]],
      ['viz', 'rreflab', 'A − 2I for the defective matrix. Run it: one pivot and one free column, so only one independent eigenvector even though 2 is a double root.', { A: '0 1; 0 0' }],
      ['trap', R`Assuming a double root gives two independent eigenvectors. Always count free variables of $A-\lambda I$. The root count is only an upper bound.`],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 3 & 1 & 0 \\ 0 & 3 & 1 \\ 0 & 0 & 3 \end{bmatrix}$. Find the geometric multiplicity of $\lambda=3$.`, a: 1, l: 'dim E₃',
        hint: R`Find the rank of $A-3I$.`,
        sol: R`$A-3I=\begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}$ has rank $2$, so $\dim E_3=3-2=1$, although $m_a(3)=3$.`,
        miss: [[3, R`$3$ is the algebraic multiplicity. Count free variables of $A-3I$: only $x$ is free.`], [2, R`$A-3I$ has two pivots, so $3-2=1$ free variable.`]] }],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 2 & 0 & 0 \\ 1 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix}$. Find the geometric multiplicity of $\lambda=2$.`, a: 2, l: 'dim E₂',
        hint: R`$A-2I$ has a single nonzero entry.`,
        sol: R`$A-2I=\begin{bmatrix} 0 & 0 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}$ has rank $1$, so $\dim E_2=3-1=2$ (basis $(0,1,0),(0,0,1)$), while $m_a(2)=3$.`,
        miss: [[3, R`$A-2I$ is not zero, so not every vector is an eigenvector: $x$ must be $0$.`], [1, R`Rank $1$ leaves $3-1=2$ free variables.`]] }]
    ]},

    { id: 'l12', lv: 3, title: 'Distinct eigenvalues give independent eigenvectors', goal: 'Prove that eigenvectors for different eigenvalues are linearly independent, and know what this does and does not give.', b: [
      ['p', R`Take eigenvectors $\mathbf v_1,\mathbf v_2$ with different eigenvalues $\lambda_1\neq\lambda_2$. Suppose $c_1\mathbf v_1+c_2\mathbf v_2=\mathbf 0$. Apply $A$: $c_1\lambda_1\mathbf v_1+c_2\lambda_2\mathbf v_2=\mathbf 0$. Subtract $\lambda_2$ times the first equation: $c_1(\lambda_1-\lambda_2)\mathbf v_1=\mathbf 0$. Since $\lambda_1\neq\lambda_2$ and $\mathbf v_1\neq\mathbf 0$, $c_1=0$, and then $c_2=0$. The same idea, by induction, works for any number of distinct eigenvalues.`],
      ['an', R`Different speed settings cannot imitate each other. If one track could be built from the others, applying $A$ would scale the pieces by different amounts and break the recipe. So each distinct eigenvalue contributes a genuinely new direction.`],
      ['rule', 'Independence', R`If $A\mathbf v_j=\lambda_j\mathbf v_j$, $\mathbf v_j\neq\mathbf 0$, with $\lambda_1,\dots,\lambda_k$ all different, then $\mathbf v_1,\dots,\mathbf v_k$ are linearly independent. In particular $n$ distinct real eigenvalues of a real $n\times n$ matrix give a basis of $\mathbb R^n$ made of eigenvectors.`],
      ['ex', 'Independent, not perpendicular', R`$A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ has eigenvectors $(1,1)$ for $5$ and $(1,-2)$ for $2$.`, [
        R`Independent: $\det\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}=-3\neq0$ ✓. They form a basis of $\mathbb R^2$.`,
        R`Perpendicular? $(1,1)\cdot(1,-2)=1-2=-1\neq0$. No.`,
        R`Independence is guaranteed; perpendicularity is a bonus that only symmetric matrices promise (chapter 4).`]],
      ['trap', R`Two slips. First: "independent, so perpendicular" (false, as above). Second: trusting a list of candidate eigenvectors without checking each one against <b>its own</b> eigenvalue. Verify $A\mathbf v_j=\lambda_j\mathbf v_j$ for every $j$.`],
      ['ck', { k: 'choice', q: R`A real $3\times3$ matrix has eigenvalues $1$, $2$ and $5$. Which must be true?`, o: [
        [R`Its eigenvectors can be chosen to form a basis of $\mathbb R^3$`, true, R`Three distinct real eigenvalues give three independent real eigenvectors.`],
        [R`Its eigenvectors are mutually perpendicular`, false, R`Only guaranteed for symmetric matrices.`],
        [R`It is symmetric`, false, R`$\begin{bmatrix} 1 & 1 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 5 \end{bmatrix}$ has these eigenvalues and is not symmetric.`]],
        hint: R`Distinct eigenvalues guarantee independence, nothing more.`,
        sol: R`Three distinct eigenvalues give three independent eigenvectors, which form a basis of $\mathbb R^3$.` }],
      ['ck', { k: 'num', q: R`Compute $(1,1)\cdot(1,-2)$, the dot product of the two eigenvectors in the example.`, a: -1, l: 'dot product',
        hint: R`Multiply matching entries and add.`,
        sol: R`$1\cdot1+1\cdot(-2)=-1\neq0$: independent but not perpendicular.`,
        miss: [[0, R`$1-2=-1$, not $0$. These eigenvectors are not perpendicular.`]] }]
    ]},

    { id: 'l13', lv: 4, title: 'Complex eigenvalues and rotation', goal: 'Compute complex eigenvalues and eigenvectors of a real 2 by 2 matrix and read off the rotation and scaling they describe.', b: [
      ['p', R`When $T^2-4D\lt0$ a real matrix has a complex conjugate pair $\lambda=a\pm bi$, and its eigenvectors are complex too (conjugates of each other). Geometrically the matrix rotates and scales: its size $|\lambda|=\sqrt{a^2+b^2}=\sqrt D$ is the scaling, and the angle of $\lambda$ is the rotation (exactly so for matrices of the form below; in general, after a change of basis).`],
      ['an', R`A spiral staircase. There is no direction you can walk that stays on a straight line, yet every step is the same: turn by a fixed angle and rise or shrink by a fixed factor. The complex eigenvalue packs both numbers into one.`],
      ['rule', 'Rotation–scaling matrices', R`$$\begin{bmatrix} a & -b \\ b & a \end{bmatrix}=r\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix},\quad\lambda=a\pm bi,\ r=|\lambda|=\sqrt{a^2+b^2}.$$ A real matrix's complex eigenvalues come in conjugate pairs. Over $\mathbb C$ every $n\times n$ matrix has exactly $n$ eigenvalues counted with multiplicity; for odd $n$ a real matrix has at least one real eigenvalue.`],
      ['viz', 'powers2d', 'Spiral preset: x, Ax, A²x, … turn by 30° and shrink by 0.9 each step. No green line appears because there is no real eigenvector.', { m: [0.779, -0.45, 0.45, 0.779], x: [5, 0], k: 12 }],
      ['ex', 'Eigenvalues and an eigenvector', R`Analyse $A=\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}$.`, [
        R`$T=2$, $D=2$, $T^2-4D=-4$. So $\lambda=\tfrac{2\pm2i}2=1\pm i$.`,
        R`$|\lambda|=\sqrt2$ and the angle of $1+i$ is $45^\circ$: $A$ rotates by $45^\circ$ and scales by $\sqrt2$.`,
        R`Eigenvector for $1+i$: $A-(1+i)I=\begin{bmatrix} -i & -1 \\ 1 & -i \end{bmatrix}$. Row 1 is $(-i,-1)$, so by the shortcut $\mathbf v=(-1,\ i)$, or equivalently $(1,-i)$.`,
        R`Check: $A(1,-i)=(1+i,\ 1-i)$ and $(1+i)(1,-i)=(1+i,\ -i-i^2)=(1+i,\ 1-i)$ ✓. The eigenvector for $1-i$ is the conjugate $(1,i)$.`]],
      ['trap', R`Saying "no eigenvalues" when the discriminant is negative. There are always eigenvalues over $\mathbb C$; there are just no real ones, and so no real line is kept. Whether that matters depends on the field you are working over (chapter 3).`],
      ['ck', { k: 'num', q: R`Find $|\lambda|$ for the eigenvalues of $\begin{bmatrix} 3 & -4 \\ 4 & 3 \end{bmatrix}$.`, a: 5, l: '|λ|',
        hint: R`$\lambda=3\pm4i$; or use $|\lambda|^2=D$.`,
        sol: R`$|3+4i|=\sqrt{9+16}=5$. Also $D=9+16=25=|\lambda|^2$ ✓.`,
        miss: [[25, R`$25$ is $D=|\lambda|^2$; take the square root.`], [7, R`$|a+bi|=\sqrt{a^2+b^2}$, not $a+b$.`]] }],
      ['ck', { k: 'choice', q: R`Why must every real $3\times3$ matrix have at least one real eigenvalue?`, o: [
        [R`Its characteristic polynomial is a real cubic, and every real cubic has a real root`, true, R`A cubic goes to $-\infty$ on one side and $+\infty$ on the other, so it crosses zero; and complex roots come in pairs, leaving one real.`],
        [R`Every real matrix has only real eigenvalues`, false, R`The $90^\circ$ rotation is a real matrix with eigenvalues $\pm i$.`],
        [R`Because the trace is real`, false, R`A real trace is consistent with complex pairs; it does not force a real root.`]],
        hint: R`Look at the degree of $p_A$ and at what complex roots do.`,
        sol: R`$p_A$ has odd degree $3$ with real coefficients. Non-real roots come in conjugate pairs, so at least one root is real.` }]
    ]},

    { id: 'l14', lv: 4, title: 'Why geometric never exceeds algebraic', goal: 'Prove 1 ≤ dim E_λ ≤ m_a(λ), and see that similar matrices and transposes share characteristic polynomials.', b: [
      ['p', R`Two facts carry most of the proof. <b>Similar matrices</b> ($B=S^{-1}AS$ for an invertible $S$) have the same characteristic polynomial: $\det(tI-S^{-1}AS)=\det\big(S^{-1}(tI-A)S\big)=\det(tI-A)$. And the determinant of a block triangular matrix is the product of the determinants of its diagonal blocks.`],
      ['rule', 'Proof that dim E_λ ≤ m_a(λ)', R`Let $g=\dim E_\lambda$ with basis $\mathbf v_1,\dots,\mathbf v_g$. Extend it to a basis of the whole space and let $S$ have these basis vectors as columns. Since $A\mathbf v_j=\lambda\mathbf v_j$, $$S^{-1}AS=\begin{bmatrix} \lambda I_g & B \\ 0 & C \end{bmatrix}.$$ So $p_A(t)=(t-\lambda)^g\,p_C(t)$: the factor $(t-\lambda)$ appears at least $g$ times, hence $g\le m_a(\lambda)$. And $g\ge1$ because $A-\lambda I$ is singular.`],
      ['p', R`<b>Transposes.</b> $\det(tI-A^{\mathsf T})=\det\big((tI-A)^{\mathsf T}\big)=\det(tI-A)$, so $A$ and $A^{\mathsf T}$ have the same eigenvalues with the same algebraic multiplicities. Since $\operatorname{rank}(A-\lambda I)=\operatorname{rank}(A-\lambda I)^{\mathsf T}$, the geometric multiplicities agree too. The eigenvectors, however, usually differ.`],
      ['ex', 'Same eigenvalues, different eigenvectors', R`Compare $A=\begin{bmatrix} 1 & 1 \\ 0 & 2 \end{bmatrix}$ and $A^{\mathsf T}=\begin{bmatrix} 1 & 0 \\ 1 & 2 \end{bmatrix}$ at $\lambda=2$.`, [
        R`Both have eigenvalues $1$ and $2$ (triangular, same diagonal).`,
        R`$A-2I=\begin{bmatrix} -1 & 1 \\ 0 & 0 \end{bmatrix}$ gives $\mathbf v=(1,1)$.`,
        R`$A^{\mathsf T}-2I=\begin{bmatrix} -1 & 0 \\ 1 & 0 \end{bmatrix}$ gives $\mathbf v=(0,1)$.`,
        R`Different eigenvectors for the same eigenvalue ✓. (Eigenvectors of $A^{\mathsf T}$ are called <b>left eigenvectors</b> of $A$: $\mathbf w^{\mathsf T}A=\lambda\mathbf w^{\mathsf T}$. They give PageRank and stationary distributions in chapter 5.)`]],
      ['trap', R`Thinking "same characteristic polynomial" means "same matrix up to a change of basis". $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ and $2I$ share $p(t)=(t-2)^2$ but are not similar: $2I$ is similar only to itself.`],
      ['ck', { k: 'choice', q: R`For some eigenvalue of a $5\times5$ matrix, which pair (algebraic, geometric) multiplicity is possible?`, o: [
        [R`$(3,\ 2)$`, true, R`$1\le2\le3$ ✓.`],
        [R`$(2,\ 3)$`, false, R`Geometric can never exceed algebraic.`],
        [R`$(2,\ 0)$`, false, R`An actual eigenvalue always has at least one eigenvector.`]],
        hint: R`$1\le g\le m_a$.`,
        sol: R`Only $(3,2)$ satisfies $1\le g\le m_a$.` }],
      ['ck', { k: 'vec', q: R`Find an eigenvector of $A^{\mathsf T}=\begin{bmatrix} 1 & 0 \\ 1 & 2 \end{bmatrix}$ for $\lambda=1$.`, a: [1, -1], par: true,
        hint: R`$A^{\mathsf T}-I=\begin{bmatrix} 0 & 0 \\ 1 & 1 \end{bmatrix}$.`,
        sol: R`$x+y=0$, so $\mathbf v=(1,-1)$. Check: $A^{\mathsf T}(1,-1)=(1,\ 1-2)=(1,-1)$ ✓. (For $A$ itself the $\lambda=1$ eigenvector is $(1,0)$.)`,
        miss: [[[1, 0], R`$(1,0)$ is the eigenvector of $A$, not of $A^{\mathsf T}$: $A^{\mathsf T}(1,0)=(1,1)$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Find the eigenvalues and eigenvectors of $\begin{bmatrix} 6 & 2 \\ 2 & 3 \end{bmatrix}$.`, R`$T=9$, $D=14$.`, R`$\lambda^2-9\lambda+14=(\lambda-7)(\lambda-2)$.<br>$\lambda=7$: $A-7I=\begin{bmatrix} -1 & 2 \\ 2 & -4 \end{bmatrix}$, row $(-1,2)$ gives $\mathbf v=(2,1)$.<br>$\lambda=2$: $A-2I=\begin{bmatrix} 4 & 2 \\ 2 & 1 \end{bmatrix}$, row $(2,1)$ gives $\mathbf v=(1,-2)$.<br>Check: $A(2,1)=(14,7)$ ✓, $A(1,-2)=(2,-4)$ ✓. (They happen to be perpendicular: the matrix is symmetric.)`],
    [1, R`Classify the eigenvalues of $\begin{bmatrix} 1 & 4 \\ -1 & 1 \end{bmatrix}$, $\begin{bmatrix} 3 & 1 \\ -1 & 1 \end{bmatrix}$ and $\begin{bmatrix} 1 & 2 \\ 3 & 0 \end{bmatrix}$, and find them.`, R`Compute $T$, $D$, $T^2-4D$ for each.`, R`First: $T=2$, $D=5$, $T^2-4D=-16$: complex, $1\pm2i$.<br>Second: $T=4$, $D=3+1=4$, $T^2-4D=0$: repeated, $\lambda=2$.<br>Third: $T=1$, $D=-6$, $T^2-4D=25$: real, $\lambda=\tfrac{1\pm5}2=3,-2$.`],
    [2, R`For $A=\begin{bmatrix} 5 & 0 & 0 \\ 0 & 2 & 1 \\ 0 & 0 & 2 \end{bmatrix}$ find each eigenvalue, its algebraic and geometric multiplicity, and a basis of each eigenspace.`, R`It is triangular. For each eigenvalue compute the rank of $A-\lambda I$.`, R`Eigenvalues $5$ ($m_a=1$) and $2$ ($m_a=2$).<br>$A-5I=\begin{bmatrix} 0 & 0 & 0 \\ 0 & -3 & 1 \\ 0 & 0 & -3 \end{bmatrix}$, rank 2, $E_5$ spanned by $(1,0,0)$.<br>$A-2I=\begin{bmatrix} 3 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}$, rank 2, so $\dim E_2=1$, spanned by $(0,1,0)$. Geometric $1$ is less than algebraic $2$.`],
    [2, R`Find $p_A$, the eigenvalues and a basis of each eigenspace for $A=\begin{bmatrix} 2 & 1 & 1 \\ 1 & 2 & 1 \\ 1 & 1 & 2 \end{bmatrix}$.`, R`Use the trace / minors / determinant formula, then the divisor test.`, R`$\operatorname{tr}=6$; each principal minor is $4-1=3$, so $E_2=9$; $\det A=4$. So $p_A=\lambda^3-6\lambda^2+9\lambda-4$.<br>$p_A(1)=1-6+9-4=0$; dividing gives $\lambda^2-5\lambda+4=(\lambda-1)(\lambda-4)$. So $p_A=(\lambda-1)^2(\lambda-4)$.<br>$E_4$: $A-4I$ reduces to $x=y=z$, basis $(1,1,1)$.<br>$E_1$: $A-I$ is all ones, so $x+y+z=0$, basis $(-1,1,0),(-1,0,1)$; $\dim E_1=2=m_a(1)$.`],
    [2, R`A $2\times2$ matrix has trace $1$ and determinant $-12$. Find its eigenvalues.`, R`Solve $\lambda^2-T\lambda+D=0$.`, R`$\lambda^2-\lambda-12=(\lambda-4)(\lambda+3)$, so $\lambda=4$ and $-3$. Check: sum $1$ ✓, product $-12$ ✓.`],
    [3, R`Let $A=\begin{bmatrix} 1 & k \\ 1 & 1 \end{bmatrix}$. For every real $k$, describe the eigenvalues and say how many independent real eigenvectors $A$ has.`, R`$T=2$, $D=1-k$, so $T^2-4D=4k$. Split into $k>0$, $k=0$, $k\lt0$.`, R`$k>0$: two real eigenvalues $1\pm\sqrt k$, two independent eigenvectors.<br>$k=0$: $A=\begin{bmatrix} 1 & 0 \\ 1 & 1 \end{bmatrix}$, repeated eigenvalue $1$; $A-I=\begin{bmatrix} 0 & 0 \\ 1 & 0 \end{bmatrix}$ has rank 1, so only one eigenvector, $(0,1)$.<br>$k\lt0$: complex pair $1\pm i\sqrt{-k}$, no real eigenvector.`],
    [3, R`Show that $A=\begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 6 & -11 & 6 \end{bmatrix}$ has $p_A(\lambda)=\lambda^3-6\lambda^2+11\lambda-6$, find its eigenvalues, and show that $(1,\lambda,\lambda^2)$ is an eigenvector for each eigenvalue $\lambda$.`, R`Expand $\det(\lambda I-A)$ along the first column. For the eigenvector, compute $A(1,\lambda,\lambda^2)$ and use $p_A(\lambda)=0$.`, R`$\det\begin{bmatrix} \lambda & -1 & 0 \\ 0 & \lambda & -1 \\ -6 & 11 & \lambda-6 \end{bmatrix}=\lambda\big[\lambda(\lambda-6)+11\big]-6\big[(-1)(-1)-0\big]=\lambda^3-6\lambda^2+11\lambda-6$.<br>Roots: $1,2,3$ (lesson 9).<br>$A(1,\lambda,\lambda^2)=(\lambda,\ \lambda^2,\ 6-11\lambda+6\lambda^2)$. Since $\lambda^3=6\lambda^2-11\lambda+6$ at a root, the last entry is $\lambda^3$, so the result is $\lambda(1,\lambda,\lambda^2)$ ✓. Such "companion matrices" turn any polynomial into a matrix whose eigenvalues are its roots; numerical libraries find polynomial roots exactly this way.`],
    [3, R`Prove that the eigenvalues of a triangular matrix are its diagonal entries, and explain why off-diagonal entries can still change the eigenvectors.`, R`$\lambda I-A$ is triangular too.`, R`If $A$ is triangular then so is $\lambda I-A$, with diagonal entries $\lambda-a_{jj}$. The determinant of a triangular matrix is the product of its diagonal, so $p_A(\lambda)=\prod(\lambda-a_{jj})$, whose roots are the $a_{jj}$.<br>The eigenvectors come from $\operatorname{Null}(A-\lambda I)$, and the off-diagonal entries appear there. Example: $\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$ and $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ have the same diagonal but 2 and 1 independent eigenvectors respectively.`],
    [4, R`Let every row of an $n\times n$ matrix $A$ sum to the same number $s$. Show that $s$ is an eigenvalue. Then show that if instead every <b>column</b> sums to $s$, $s$ is still an eigenvalue. Which vector is the eigenvector in each case?`, R`Try the all-ones vector. For columns, use $A^{\mathsf T}$.`, R`Rows: $A\mathbf 1$ has entries equal to the row sums, so $A\mathbf 1=s\mathbf 1$ with $\mathbf 1=(1,\dots,1)$.<br>Columns: then the rows of $A^{\mathsf T}$ sum to $s$, so $s$ is an eigenvalue of $A^{\mathsf T}$, and $A$ and $A^{\mathsf T}$ share eigenvalues. The eigenvector of $A$ itself is generally not $\mathbf 1$; you must solve $(A-sI)\mathbf v=\mathbf 0$. For a Markov matrix (columns sum to 1) that $\mathbf v$ is the long-run distribution (chapter 5).`],
    [4, R`Prove by induction that eigenvectors $\mathbf v_1,\dots,\mathbf v_k$ belonging to distinct eigenvalues $\lambda_1,\dots,\lambda_k$ are linearly independent.`, R`Assume it for $k-1$. From $\sum c_j\mathbf v_j=\mathbf 0$, apply $A$ and subtract $\lambda_k$ times the original.`, R`$k=1$: $\mathbf v_1\neq\mathbf 0$. Inductive step: suppose $\sum_{j=1}^k c_j\mathbf v_j=\mathbf 0$. Applying $A$ gives $\sum c_j\lambda_j\mathbf v_j=\mathbf 0$. Subtract $\lambda_k$ times the first: $\sum_{j=1}^{k-1}c_j(\lambda_j-\lambda_k)\mathbf v_j=\mathbf 0$. By the inductive hypothesis each $c_j(\lambda_j-\lambda_k)=0$, and $\lambda_j\neq\lambda_k$, so $c_1=\dots=c_{k-1}=0$. Then $c_k\mathbf v_k=\mathbf 0$ gives $c_k=0$.`],
    [4, R`Let $J$ be the $n\times n$ matrix of all ones. Find the eigenvalues of $J$ with multiplicities, then of $aI+bJ$, and deduce $\det(aI+bJ)$.`, R`$J$ has rank 1 and trace $n$. Then shift and scale.`, R`$J\mathbf 1=n\mathbf 1$, so $n$ is an eigenvalue. $J$ has rank $1$, so $\dim E_0=n-1$: eigenvalue $0$ with multiplicity $n-1$ (the multiplicities must add to $n$, and the trace $n$ confirms it).<br>$aI+bJ$ has the same eigenvectors with eigenvalues $a+bn$ (once) and $a$ ($n-1$ times).<br>$\det(aI+bJ)=(a+nb)\,a^{n-1}$. With $a=1,b=1,n=3$ this gives $4$, matching practice question 4.`]
  ]
});
}
