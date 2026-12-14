{
COURSE.push({
  id: 'c4', num: '4', title: 'Symmetric matrices and the spectral theorem', blurb: 'Symmetric matrices, $X^{\mathsf T}X$, unit vectors and orthogonal matrices, then the real spectral theorem $A=QDQ^{\mathsf T}$, Gram–Schmidt inside an eigenspace, rank-one pieces and quadratic forms.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Symmetric matrices', goal: 'Recognise a symmetric matrix and know which operations keep a matrix symmetric.', b: [
      ['p', R`The <b>transpose</b> $A^{\mathsf T}$ swaps rows and columns: the entry in row $i$, column $j$ of $A^{\mathsf T}$ is the entry in row $j$, column $i$ of $A$. A square matrix is <b>symmetric</b> if $S^{\mathsf T}=S$, which means it is a mirror image of itself across the main diagonal: $s_{ij}=s_{ji}$ for every $i,j$.`],
      ['an', R`Fold the matrix along its main diagonal like a sheet of paper. Every pair of entries that land on top of each other must match. The diagonal itself lies on the fold, so it can be anything.`],
      ['rule', 'Symmetry and what keeps it', R`$$S^{\mathsf T}=S.$$ If $S,T$ are symmetric of the same size and $c$ is real: $S+T$, $S-T$, $cS$ and every power $S^k$ are symmetric, and so is $S^{-1}$ when it exists, since $(S^{-1})^{\mathsf T}=(S^{\mathsf T})^{-1}=S^{-1}$.`],
      ['ex', 'Check and combine', R`Let $S=\begin{bmatrix} 2 & -1 & 3 \\ -1 & 0 & 5 \\ 3 & 5 & 4 \end{bmatrix}$.`, [
        R`Mirror pairs: $s_{12}=s_{21}=-1$, $s_{13}=s_{31}=3$, $s_{23}=s_{32}=5$ ✓. $S$ is symmetric.`,
        R`$S^2$ is symmetric because $(S^2)^{\mathsf T}=(S^{\mathsf T})^2=S^2$; no need to multiply it out.`,
        R`$3S-I$ is symmetric too: scaling and subtracting the symmetric $I$ keep the mirror pairs equal.`]],
      ['trap', R`Judging by rows that look alike. $\begin{bmatrix} 1 & 2 \\ 1 & 2 \end{bmatrix}$ has two equal rows but is <b>not</b> symmetric: $a_{12}=2$ while $a_{21}=1$. Symmetry compares mirror positions $(i,j)$ and $(j,i)$. A non-square matrix can never be symmetric.`],
      ['ck', { k: 'vec', q: R`Find $x$ and $y$ so that $\begin{bmatrix} 1 & x & 4 \\ 3 & 2 & y \\ 4 & 6 & 0 \end{bmatrix}$ is symmetric.`, a: [3, 6], l: ['x', 'y'],
        hint: R`Match $a_{12}$ with $a_{21}$ and $a_{23}$ with $a_{32}$.`,
        sol: R`$x=a_{12}$ must equal $a_{21}=3$, and $y=a_{23}$ must equal $a_{32}=6$.`,
        miss: [[[6, 3], R`Swapped: $x$ sits at $(1,2)$, mirroring $(2,1)$, which holds $3$.`]] }],
      ['ck', { k: 'choice', q: R`$S$ and $T$ are symmetric $3\times3$ matrices. Which might <b>fail</b> to be symmetric?`, o: [
        [R`$ST$`, true, R`Products need an extra condition (next lesson).`],
        [R`$S+T$`, false, R`Sums of symmetric matrices are symmetric.`],
        [R`$S^2-4T$`, false, R`Powers, scalar multiples and differences all keep symmetry.`]],
        hint: R`Which operation reverses order when transposed?`,
        sol: R`$(ST)^{\mathsf T}=TS$, which need not equal $ST$.` }]
    ]},

    { id: 'l2', lv: 1, title: 'Building symmetric matrices from any matrix', goal: 'Show that XᵀX, XXᵀ and M + Mᵀ are symmetric and give their shapes.', b: [
      ['p', R`Symmetric matrices appear whenever you compare things with themselves. For <b>any</b> matrix $X$, even a rectangular one, $X^{\mathsf T}X$ and $XX^{\mathsf T}$ are symmetric. For any square $M$, $M+M^{\mathsf T}$ is symmetric. The proof is one line each, using $(AB)^{\mathsf T}=B^{\mathsf T}A^{\mathsf T}$ and $(A^{\mathsf T})^{\mathsf T}=A$.`],
      ['an', R`A mileage table between cities. The distance from Leeds to York equals the distance from York to Leeds, so the table is symmetric. $X^{\mathsf T}X$ is such a table for the columns of $X$: entry $(i,j)$ is column $i$ dotted with column $j$, which is the same as column $j$ dotted with column $i$.`],
      ['rule', 'Symmetric constructions', R`$$(X^{\mathsf T}X)^{\mathsf T}=X^{\mathsf T}X,\qquad(XX^{\mathsf T})^{\mathsf T}=XX^{\mathsf T},\qquad(M+M^{\mathsf T})^{\mathsf T}=M+M^{\mathsf T}.$$ If $X$ is $m\times n$, then $X^{\mathsf T}X$ is $n\times n$ and $XX^{\mathsf T}$ is $m\times m$.`],
      ['ex', 'Both products', R`$X=\begin{bmatrix} 1 & 2 \\ 0 & 1 \\ 1 & 0 \end{bmatrix}$ is $3\times2$.`, [
        R`$X^{\mathsf T}X$ ($2\times2$): columns $\mathbf c_1=(1,0,1)$, $\mathbf c_2=(2,1,0)$. Entries $\mathbf c_1\cdot\mathbf c_1=2$, $\mathbf c_1\cdot\mathbf c_2=2$, $\mathbf c_2\cdot\mathbf c_2=5$: $\begin{bmatrix} 2 & 2 \\ 2 & 5 \end{bmatrix}$.`,
        R`$XX^{\mathsf T}$ ($3\times3$): rows dotted with rows: $\begin{bmatrix} 5 & 2 & 1 \\ 2 & 1 & 0 \\ 1 & 0 & 1 \end{bmatrix}$.`,
        R`Both are symmetric ✓, and both have trace $7$, as chapter 1 predicts ($AB$ and $BA$ share nonzero eigenvalues).`]],
      ['p', R`<b>In machine learning</b>, if the rows of $X$ are data points, $X^{\mathsf T}X$ (scaled) is the covariance or Gram matrix of the features, and $X^{\mathsf T}X\boldsymbol\beta=X^{\mathsf T}\mathbf y$ are the normal equations of least squares. Both are symmetric for this reason.`],
      ['trap', R`Assuming $X^{\mathsf T}X=XX^{\mathsf T}$. For a $3\times2$ matrix they are not even the same size. Even for square $X$ they usually differ (they are equal only for "normal" matrices).`],
      ['ck', { k: 'vec', q: R`Compute $X^{\mathsf T}X$ for $X=\begin{bmatrix} 1 & 1 \\ 1 & -1 \\ 2 & 0 \end{bmatrix}$.`, a: [6, 0, 0, 2], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`Dot the columns $(1,1,2)$ and $(1,-1,0)$ with each other.`,
        sol: R`$(1,1,2)\cdot(1,1,2)=6$, $(1,1,2)\cdot(1,-1,0)=0$, $(1,-1,0)\cdot(1,-1,0)=2$. So $X^{\mathsf T}X=\begin{bmatrix} 6 & 0 \\ 0 & 2 \end{bmatrix}$: the columns are perpendicular.`,
        miss: [[[2, 0, 0, 6], R`Entry $(1,1)$ is column 1 dotted with itself: $1+1+4=6$.`]] }],
      ['ck', { k: 'choice', q: R`$X$ is $5\times3$. What are the shapes of $X^{\mathsf T}X$ and $XX^{\mathsf T}$?`, o: [
        [R`$3\times3$ and $5\times5$`, true, R`$(3\times5)(5\times3)$ and $(5\times3)(3\times5)$.`],
        [R`$5\times5$ and $3\times3$`, false, R`$X^{\mathsf T}X$ multiplies the columns together, and there are $3$ columns.`],
        [R`both $5\times3$`, false, R`A matrix times its transpose is always square.`]],
        hint: R`Inner sizes must match; outer sizes give the shape.`,
        sol: R`$X^{\mathsf T}X$ is $3\times3$, $XX^{\mathsf T}$ is $5\times5$.` }]
    ]},

    { id: 'l3', lv: 2, title: 'Products need commuting', goal: 'Decide when a product of two symmetric matrices is symmetric.', b: [
      ['p', R`Transposing a product reverses the order: $(ST)^{\mathsf T}=T^{\mathsf T}S^{\mathsf T}$. If $S$ and $T$ are symmetric this is $TS$. So $ST$ is symmetric exactly when $ST=TS$, that is, when the two matrices <b>commute</b>.`],
      ['an', R`Socks and shoes. You put on socks, then shoes; to undo it you remove shoes first, then socks. Transposing a product undoes the order in the same way, so the product only looks the same in the mirror if the order did not matter in the first place.`],
      ['rule', 'Symmetric products', R`$$S=S^{\mathsf T},\ T=T^{\mathsf T}\implies(ST)^{\mathsf T}=TS.$$ Hence $ST$ is symmetric $\iff$ $ST=TS$.`],
      ['ex', 'A product that is not symmetric', R`$S=\begin{bmatrix} 1 & 0 \\ 0 & 2 \end{bmatrix}$, $T=\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$, both symmetric.`, [
        R`$ST=\begin{bmatrix} 0 & 1 \\ 2 & 0 \end{bmatrix}$: not symmetric ($1\neq2$).`,
        R`$TS=\begin{bmatrix} 0 & 2 \\ 1 & 0 \end{bmatrix}=(ST)^{\mathsf T}$ ✓, exactly as the rule says.`,
        R`They do not commute, so the product is not symmetric.`]],
      ['trap', R`Writing $(ST)^{\mathsf T}=S^{\mathsf T}T^{\mathsf T}$. The order reverses. This one slip is behind most wrong "proofs" that products of symmetric matrices are symmetric.`],
      ['ck', { k: 'num', q: R`$S=\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ and $T=\begin{bmatrix} 3 & 1 \\ 1 & 3 \end{bmatrix}$ commute. Compute the entry in row 1, column 2 of $ST$.`, a: 7, l: '(ST)₁₂',
        hint: R`Row 1 of $S$ dotted with column 2 of $T$.`,
        sol: R`$(1,2)\cdot(1,3)=1+6=7$. In full, $ST=\begin{bmatrix} 5 & 7 \\ 7 & 5 \end{bmatrix}$: symmetric, as it must be for commuting factors.`,
        miss: [[5, R`That is entry $(1,1)$: $(1,2)\cdot(3,1)$.`], [2, R`Multiply row 1 of $S$ by column 2 of $T$, not entry by entry.`]] }],
      ['ck', { k: 'choice', q: R`$S$ and $T$ are symmetric and $ST=TS$. Which is true?`, o: [
        [R`$ST$ is symmetric`, true, R`$(ST)^{\mathsf T}=TS=ST$.`],
        [R`$ST$ is symmetric only if $S=T$`, false, R`Commuting is enough; the example above has $S\neq T$.`],
        [R`$ST$ is never symmetric`, false, R`$S=T=I$ is a counterexample.`]],
        hint: R`Transpose the product.`,
        sol: R`$(ST)^{\mathsf T}=T^{\mathsf T}S^{\mathsf T}=TS=ST$.` }]
    ]},

    { id: 'l4', lv: 2, title: 'XᵀX is positive semidefinite', goal: 'Show zᵀXᵀXz is a sum of squares and conclude that XᵀX has no negative eigenvalues.', b: [
      ['p', R`A symmetric $S$ is <b>positive semidefinite</b> (PSD) if $\mathbf z^{\mathsf T}S\mathbf z\ge0$ for every $\mathbf z$, and <b>positive definite</b> (PD) if $\mathbf z^{\mathsf T}S\mathbf z>0$ for every $\mathbf z\neq\mathbf 0$. For $S=X^{\mathsf T}X$: $\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z=(X\mathbf z)^{\mathsf T}(X\mathbf z)=\|X\mathbf z\|^2$, a sum of squares, so $X^{\mathsf T}X$ is always PSD.`],
      ['an', R`A total of squared errors can never be negative. $\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z$ is literally the sum of the squares of the entries of $X\mathbf z$.`],
      ['rule', 'Gram matrices are PSD', R`$$\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z=\|X\mathbf z\|^2\ge0.$$ So every eigenvalue of $X^{\mathsf T}X$ is $\ge0$: if $X^{\mathsf T}X\mathbf v=\lambda\mathbf v$ then $\lambda\|\mathbf v\|^2=\|X\mathbf v\|^2$. It is PD exactly when $X$ has independent columns.`],
      ['ex', 'Check it', R`$X=\begin{bmatrix} 1 & 2 \\ 0 & 1 \\ 1 & 0 \end{bmatrix}$, $X^{\mathsf T}X=\begin{bmatrix} 2 & 2 \\ 2 & 5 \end{bmatrix}$, $\mathbf z=(1,-1)$.`, [
        R`$\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z=2(1)^2+2\cdot2(1)(-1)+5(-1)^2=2-4+5=3$.`,
        R`$X\mathbf z=(1-2,\ 0-1,\ 1-0)=(-1,-1,1)$ and $\|X\mathbf z\|^2=1+1+1=3$ ✓.`,
        R`Eigenvalues of $X^{\mathsf T}X$: $T=7$, $D=6$, so $6$ and $1$. Both positive: PD, as the columns of $X$ are independent.`]],
      ['trap', R`Thinking "all entries positive" means positive semidefinite. $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ has all positive entries but eigenvalue $-1$, and $\mathbf z=(1,-1)$ gives $\mathbf z^{\mathsf T}S\mathbf z\lt0$. Definiteness is about eigenvalues, not entries.`],
      ['ck', { k: 'num', q: R`Compute $\mathbf z^{\mathsf T}S\mathbf z$ for $S=\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ and $\mathbf z=(1,-1)$.`, a: -2, l: 'zᵀSz',
        hint: R`$S\mathbf z=(1-2,\ 2-1)$, then dot with $\mathbf z$.`,
        sol: R`$S\mathbf z=(-1,1)$ and $\mathbf z\cdot S\mathbf z=-1-1=-2\lt0$. So $S$ is not PSD.`,
        miss: [[2, R`$S\mathbf z=(-1,1)$; dotting with $(1,-1)$ gives $-1-1=-2$.`], [6, R`The cross terms enter with the sign of $z_1z_2=-1$.`]] }],
      ['ck', { k: 'choice', q: R`The second column of $X$ is twice the first. What can you say about $X^{\mathsf T}X$?`, o: [
        [R`PSD but not PD: it has eigenvalue $0$`, true, R`$\mathbf z=(2,-1)$ gives $X\mathbf z=\mathbf 0$, so $\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z=0$.`],
        [R`PD`, false, R`PD needs independent columns.`],
        [R`It has a negative eigenvalue`, false, R`$X^{\mathsf T}X$ never has negative eigenvalues.`]],
        hint: R`Find a nonzero $\mathbf z$ with $X\mathbf z=\mathbf 0$.`,
        sol: R`Dependent columns give a nonzero null vector, so $0$ is an eigenvalue: PSD, not PD.` }]
    ]},

    { id: 'l5', lv: 1, title: 'Length, unit vectors and perpendicularity', goal: 'Compute the length of a vector, normalise it, and test perpendicularity with a dot product.', b: [
      ['p', R`The <b>length</b> (norm) of a real vector is $\|\mathbf v\|=\sqrt{\mathbf v^{\mathsf T}\mathbf v}=\sqrt{v_1^2+\dots+v_n^2}$. Dividing a nonzero vector by its length gives a <b>unit vector</b>, length $1$, pointing the same way. Two vectors are <b>perpendicular</b> (orthogonal) when their dot product $\mathbf u^{\mathsf T}\mathbf v$ is $0$.`],
      ['an', R`Standardising arrows to a ruler of length 1. Any arrow can be shrunk or stretched to exactly one unit without changing where it points, which makes comparisons and projections clean.`],
      ['rule', 'Normalise', R`$$\|\mathbf v\|=\sqrt{\mathbf v^{\mathsf T}\mathbf v},\qquad\mathbf q=\frac{\mathbf v}{\|\mathbf v\|}\quad(\mathbf v\neq\mathbf 0),\qquad\mathbf u\perp\mathbf v\iff\mathbf u^{\mathsf T}\mathbf v=0.$$`],
      ['ex', 'A tidy unit vector', R`Normalise $\mathbf v=(1,2,2)$.`, [
        R`$\mathbf v^{\mathsf T}\mathbf v=1+4+4=9$, so $\|\mathbf v\|=3$.`,
        R`$\mathbf q=\tfrac13(1,2,2)=(\tfrac13,\tfrac23,\tfrac23)$.`,
        R`Check: $\tfrac19+\tfrac49+\tfrac49=1$ ✓.`]],
      ['trap', R`Dividing by $\mathbf v^{\mathsf T}\mathbf v$ instead of its square root. $\tfrac19(1,2,2)$ has length $\tfrac13$, not $1$.`],
      ['ck', { k: 'num', q: R`Normalise $\mathbf v=(2,-1,2)$. What is the first entry of $\mathbf q$?`, a: 2 / 3, l: 'q₁',
        hint: R`$\|\mathbf v\|=\sqrt{4+1+4}$.`,
        sol: R`$\|\mathbf v\|=3$, so $\mathbf q=(\tfrac23,-\tfrac13,\tfrac23)$; first entry $\tfrac23$.`,
        miss: [[2 / 9, R`You divided by $\mathbf v^{\mathsf T}\mathbf v=9$. Divide by its square root, $3$.`], [2, R`Divide by the length $3$.`]] }],
      ['ck', { k: 'num', q: R`Compute $\mathbf u^{\mathsf T}\mathbf w$ for $\mathbf u=(1,2,-1)$ and $\mathbf w=(3,-1,1)$. Are they perpendicular?`, a: 0, l: 'uᵀw',
        hint: R`Multiply matching entries and add.`,
        sol: R`$3-2-1=0$: perpendicular.`,
        miss: [[2, R`The last product is $(-1)(1)=-1$.`]] }]
    ]},

    { id: 'l6', lv: 2, title: 'Orthogonal matrices: the inverse is the transpose', goal: 'Test whether a square matrix is orthogonal and use Q⁻¹ = Qᵀ.', b: [
      ['p', R`Put vectors $\mathbf q_1,\dots,\mathbf q_n$ as the columns of a square matrix $Q$. Entry $(i,j)$ of $Q^{\mathsf T}Q$ is $\mathbf q_i^{\mathsf T}\mathbf q_j$. If the columns are perpendicular to each other <b>and</b> each has length $1$ (<b>orthonormal</b>), then $Q^{\mathsf T}Q=I$, so $Q^{-1}=Q^{\mathsf T}$: inverting is free. Such $Q$ is called <b>orthogonal</b>. It preserves lengths and angles: $\|Q\mathbf x\|=\|\mathbf x\|$.`],
      ['an', R`A rigid motion: turning a drawing or flipping it over without stretching anything. To undo it you just run the motion backwards, and for matrices "backwards" is the transpose.`],
      ['rule', 'Orthogonal matrix', R`For a <b>square</b> $Q$ with orthonormal columns: $$Q^{\mathsf T}Q=I\implies Q^{-1}=Q^{\mathsf T}.$$ Then also $QQ^{\mathsf T}=I$ and $\det Q=\pm1$.`],
      ['ex', 'Check two candidates', R`Test $Q=\tfrac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$ and $M=\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$.`, [
        R`Columns of $M$: $(1,1)\cdot(1,-1)=0$, perpendicular, but each has length $\sqrt2$.`,
        R`$M^{\mathsf T}M=\begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}=2I$, so $M^{-1}=\tfrac12M^{\mathsf T}$, <b>not</b> $M^{\mathsf T}$.`,
        R`$Q=\tfrac1{\sqrt2}M$ has unit columns: $Q^{\mathsf T}Q=\tfrac12\cdot2I=I$ ✓, so $Q^{-1}=Q^{\mathsf T}$.`]],
      ['trap', R`Replacing an inverse by a transpose when the columns are only perpendicular, not unit length (as with $M$). A second trap: a tall matrix with orthonormal columns has $Q^{\mathsf T}Q=I$ but $QQ^{\mathsf T}\neq I$; it has no inverse at all. $Q$ must be square.`],
      ['ck', { k: 'choice', q: R`Which matrix is orthogonal?`, o: [
        [R`$\tfrac15\begin{bmatrix} 3 & -4 \\ 4 & 3 \end{bmatrix}$`, true, R`Columns $(\tfrac35,\tfrac45)$ and $(-\tfrac45,\tfrac35)$ are unit length and perpendicular.`],
        [R`$\begin{bmatrix} 3 & -4 \\ 4 & 3 \end{bmatrix}$`, false, R`Perpendicular columns, but each has length $5$.`],
        [R`$\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$`, false, R`Its columns are not perpendicular: $(1,0)\cdot(1,1)=1$.`]],
        hint: R`Check perpendicular <b>and</b> unit length.`,
        sol: R`Only $\tfrac15\begin{bmatrix} 3 & -4 \\ 4 & 3 \end{bmatrix}$ has orthonormal columns.` }],
      ['ck', { k: 'num', q: R`For $M=\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$, $M^{\mathsf T}M=cI$. Find $c$.`, a: 2, l: 'c',
        hint: R`Each diagonal entry is a squared column length.`,
        sol: R`$(1,1)\cdot(1,1)=2$, $(1,-1)\cdot(1,-1)=2$, off-diagonal $0$. So $c=2$ and $M^{-1}=\tfrac12M^{\mathsf T}$.`,
        miss: [[1, R`That would make $M$ orthogonal, but its columns have length $\sqrt2$.`], [Math.SQRT2, R`$c$ is a squared length: $1^2+1^2=2$.`]] }]
    ]},

    { id: 'l7', lv: 2, title: 'The real spectral theorem', goal: 'State the spectral theorem and orthogonally diagonalize a 2 by 2 symmetric matrix.', b: [
      ['p', R`Symmetric matrices are the best-behaved matrices there are. Every real symmetric matrix has only <b>real</b> eigenvalues, is <b>always</b> diagonalizable (never defective), and its eigenvectors can be chosen <b>perpendicular</b>. So $P$ can be an orthogonal $Q$, and $P^{-1}$ becomes $Q^{\mathsf T}$. The converse is easy: $(QDQ^{\mathsf T})^{\mathsf T}=QD^{\mathsf T}Q^{\mathsf T}=QDQ^{\mathsf T}$.`],
      ['an', R`An ellipse. However you tilt it, it has two axes and they are always at right angles. A symmetric matrix maps the unit circle to an ellipse whose axes are its eigenvectors, stretched by the eigenvalues.`],
      ['rule', 'Spectral theorem (real)', R`For a real square matrix $A$: $$A=A^{\mathsf T}\iff A=QDQ^{\mathsf T},\qquad Q^{\mathsf T}AQ=D,$$ with $Q$ orthogonal and $D$ real diagonal. The columns of $Q$ are an orthonormal eigenbasis. Eigenvectors for distinct eigenvalues are automatically perpendicular.`],
      ['viz', 'spectral2d', 'Move the angle slider: the green eigen-axes rotate but stay perpendicular. Move λ₁ and λ₂: the purple ellipse (the image of the dotted unit circle) has half-axes |λ₁| and |λ₂|. Drag x: Sx is built from the two orange components.', { th: 30, l: [3, 1], x: [2, 1] }],
      ['ex', 'Orthogonal diagonalization', R`Write $A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ as $QDQ^{\mathsf T}$.`, [
        R`Eigenpairs: $3$ with $(1,1)$ and $1$ with $(1,-1)$. They are perpendicular ✓.`,
        R`Normalise: $\mathbf q_1=\tfrac1{\sqrt2}(1,1)$, $\mathbf q_2=\tfrac1{\sqrt2}(1,-1)$.`,
        R`$Q=\tfrac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$, $D=\operatorname{diag}(3,1)$.`,
        R`Check: $QDQ^{\mathsf T}=\tfrac12\begin{bmatrix} 3 & 1 \\ 3 & -1 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}=\tfrac12\begin{bmatrix} 4 & 2 \\ 2 & 4 \end{bmatrix}=A$ ✓.`]],
      ['trap', R`Skipping the normalisation and writing $A=MDM^{\mathsf T}$ with $M=\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$. That gives $2A$, because $M^{\mathsf T}\neq M^{-1}$. Either normalise, or keep $M^{-1}$.`],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 5 & 2 \\ 2 & 2 \end{bmatrix}$ has eigenvalues $6$ and $1$. Give the first entry of the unit eigenvector $\mathbf q_1$ for $\lambda=6$ (choose it with positive entries).`, a: 2 / Math.sqrt(5), l: 'first entry',
        hint: R`$A-6I=\begin{bmatrix} -1 & 2 \\ 2 & -4 \end{bmatrix}$ gives $(2,1)$. Now normalise.`,
        sol: R`$\|(2,1)\|=\sqrt5$, so $\mathbf q_1=\tfrac1{\sqrt5}(2,1)$ and the first entry is $\tfrac2{\sqrt5}\approx0.894$.`,
        miss: [[2, R`$(2,1)$ is an eigenvector but not a unit one. Divide by $\sqrt5$.`], [2 / 5, R`Divide by the length $\sqrt5$, not by $5$.`]] }],
      ['ck', { k: 'choice', q: R`Which matrix is guaranteed a real orthonormal eigenbasis?`, o: [
        [R`$\begin{bmatrix} 1 & 7 \\ 7 & -3 \end{bmatrix}$`, true, R`Symmetric, so the spectral theorem applies.`],
        [R`$\begin{bmatrix} 1 & 7 \\ -7 & 1 \end{bmatrix}$`, false, R`Not symmetric; its eigenvalues are $1\pm7i$.`],
        [R`$\begin{bmatrix} 1 & 7 \\ 0 & 1 \end{bmatrix}$`, false, R`Not symmetric, and defective: only one eigen-line.`]],
        hint: R`Look for $A=A^{\mathsf T}$.`,
        sol: R`Only the symmetric one.` }]
    ]},

    { id: 'l8', lv: 3, title: 'Why symmetric eigenvectors are perpendicular', goal: 'Prove that eigenvectors of a symmetric matrix for different eigenvalues are perpendicular.', b: [
      ['p', R`The key property of a symmetric $A$ is that it can hop across a dot product: $(A\mathbf u)\cdot\mathbf w=\mathbf u^{\mathsf T}A^{\mathsf T}\mathbf w=\mathbf u^{\mathsf T}A\mathbf w=\mathbf u\cdot(A\mathbf w)$. Apply this to two eigenvectors and the result drops out.`],
      ['an', R`A two-way street. For a symmetric matrix it does not matter which side of the dot product you apply $A$ to. Eigenvectors with different speeds would give two different answers for the same trip, unless the trip has length zero: the dot product is $0$.`],
      ['rule', 'Proof', R`Let $A\mathbf v_1=\lambda_1\mathbf v_1$, $A\mathbf v_2=\lambda_2\mathbf v_2$, $\lambda_1\neq\lambda_2$, $A=A^{\mathsf T}$. Then $$\lambda_1(\mathbf v_1\cdot\mathbf v_2)=(A\mathbf v_1)\cdot\mathbf v_2=\mathbf v_1\cdot(A\mathbf v_2)=\lambda_2(\mathbf v_1\cdot\mathbf v_2).$$ So $(\lambda_1-\lambda_2)(\mathbf v_1\cdot\mathbf v_2)=0$, and therefore $\mathbf v_1\cdot\mathbf v_2=0$.`],
      ['ex', 'Symmetric versus not', R`Compare $\begin{bmatrix} 6 & 2 \\ 2 & 3 \end{bmatrix}$ (symmetric) with $\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ (not).`, [
        R`Symmetric: eigenvectors $(2,1)$ for $7$ and $(1,-2)$ for $2$. Dot product $2-2=0$ ✓.`,
        R`Not symmetric: eigenvectors $(1,1)$ for $5$ and $(1,-2)$ for $2$. Dot product $-1$.`,
        R`The proof used $A^{\mathsf T}=A$ in the middle step; without it, nothing forces perpendicularity.`]],
      ['trap', R`Expecting eigenvectors <b>within one eigenspace</b> to be perpendicular automatically. The proof needs $\lambda_1\neq\lambda_2$. For $A=\begin{bmatrix} 3 & 1 & 1 \\ 1 & 3 & 1 \\ 1 & 1 & 3 \end{bmatrix}$, the $E_2$ basis $(-1,1,0),(-1,0,1)$ has dot product $1$. You fix that with Gram–Schmidt (next lesson).`],
      ['ck', { k: 'num', q: R`A symmetric $3\times3$ matrix has eigenvectors $(1,1,0)$ for $\lambda=3$ and $(1,a,2)$ for $\lambda=-1$. Find $a$.`, a: -1, l: 'a',
        hint: R`Different eigenvalues of a symmetric matrix: the eigenvectors are perpendicular.`,
        sol: R`$(1,1,0)\cdot(1,a,2)=1+a=0$, so $a=-1$.`,
        miss: [[1, R`$1+a=0$ gives $a=-1$.`], [0, R`The dot product is $1+a+0$, which must vanish.`]] }],
      ['ck', { k: 'choice', q: R`Which identity is the heart of the proof?`, o: [
        [R`$(A\mathbf u)\cdot\mathbf w=\mathbf u\cdot(A\mathbf w)$ for symmetric $A$`, true, R`It lets $A$ act on either eigenvector.`],
        [R`$\det(A-\lambda I)=0$`, false, R`That finds eigenvalues; it says nothing about angles.`],
        [R`$A\mathbf v=\lambda\mathbf v$ implies $\|\mathbf v\|=1$`, false, R`Eigenvectors can have any nonzero length.`]],
        hint: R`Where was $A^{\mathsf T}=A$ used?`,
        sol: R`$(A\mathbf u)\cdot\mathbf w=\mathbf u^{\mathsf T}A^{\mathsf T}\mathbf w=\mathbf u^{\mathsf T}A\mathbf w$.` }]
    ]},

    { id: 'l9', lv: 3, title: 'Orthogonalize within one eigenspace', goal: 'Use one Gram–Schmidt step to make two eigenvectors of the same eigenvalue perpendicular.', b: [
      ['p', R`When an eigenvalue repeats, row reduction hands you a basis of its eigenspace that is usually <b>not</b> perpendicular. Fix it by subtracting from $\mathbf v_2$ its shadow along $\mathbf v_1$. The result is still in the eigenspace (it is a combination of two vectors in that subspace), it is nonzero (the two were independent), and it is perpendicular to $\mathbf v_1$.`],
      ['an', R`Straightening a leaning fence post. Measure how far the second post leans towards the first (its projection), push it back by exactly that much, and it stands at a right angle. It is still in the same field (eigenspace).`],
      ['rule', 'Gram–Schmidt step', R`$$\mathbf w_1=\mathbf v_1,\qquad\mathbf w_2=\mathbf v_2-\frac{\mathbf v_2\cdot\mathbf w_1}{\mathbf w_1\cdot\mathbf w_1}\,\mathbf w_1.$$ Then normalise each $\mathbf w_j$. For a symmetric matrix, eigenvectors from different eigenspaces are already perpendicular; only orthogonalize inside each eigenspace.`],
      ['ex', 'Fix the E₂ basis', R`For $A=\begin{bmatrix} 3 & 1 & 1 \\ 1 & 3 & 1 \\ 1 & 1 & 3 \end{bmatrix}$, $E_2$ has basis $\mathbf v_1=(-1,1,0)$, $\mathbf v_2=(-1,0,1)$.`, [
        R`$\mathbf v_2\cdot\mathbf w_1=1+0+0=1$ and $\mathbf w_1\cdot\mathbf w_1=2$.`,
        R`$\mathbf w_2=(-1,0,1)-\tfrac12(-1,1,0)=(-\tfrac12,-\tfrac12,1)$. Scale by $2$: $(-1,-1,2)$.`,
        R`Checks: $\mathbf w_1\cdot\mathbf w_2=1-1+0=0$ ✓; still in $E_2$ since $-1-1+2=0$ ✓.`,
        R`The other eigenvector, $(1,1,1)$ for $\lambda=5$, is already perpendicular to both ✓.`]],
      ['trap', R`Running Gram–Schmidt across different eigenspaces of a <b>non</b>-symmetric matrix and keeping the results as eigenvectors. Mixing two eigenspaces produces vectors that are no longer eigenvectors. Stay inside one eigenspace.`],
      ['ck', { k: 'vec', q: R`$\mathbf v_1=(1,0,1)$ and $\mathbf v_2=(1,1,0)$ lie in the same eigenspace. Find $\mathbf w_2$, perpendicular to $\mathbf v_1$. (Any nonzero multiple is accepted.)`, a: [1, 2, -1], par: true,
        hint: R`$\mathbf v_2\cdot\mathbf v_1=1$, $\mathbf v_1\cdot\mathbf v_1=2$.`,
        sol: R`$\mathbf w_2=(1,1,0)-\tfrac12(1,0,1)=(\tfrac12,1,-\tfrac12)$, or $(1,2,-1)$. Check: $(1,0,1)\cdot(1,2,-1)=0$ ✓.`,
        miss: [[[1, 1, 0], R`That is $\mathbf v_2$ unchanged; its dot product with $\mathbf v_1$ is $1$, not $0$.`], [[0, 1, -1], R`You subtracted all of $\mathbf v_1$; the coefficient is $\tfrac{\mathbf v_2\cdot\mathbf v_1}{\mathbf v_1\cdot\mathbf v_1}=\tfrac12$.`]] }],
      ['ck', { k: 'choice', q: R`Why is $\mathbf w_2$ still an eigenvector for the same eigenvalue?`, o: [
        [R`It is a combination of $\mathbf v_1$ and $\mathbf v_2$, and $E_\lambda$ is a subspace`, true, R`Subspaces are closed under combinations.`],
        [R`Because it is perpendicular to $\mathbf v_1$`, false, R`Perpendicularity alone does not make a vector an eigenvector.`],
        [R`Because Gram–Schmidt always produces eigenvectors`, false, R`Only when you stay inside one eigenspace.`]],
        hint: R`What kind of set is $E_\lambda$?`,
        sol: R`$\mathbf w_2=\mathbf v_2-c\mathbf v_1\in E_\lambda$ because $E_\lambda$ is closed under linear combinations, and $\mathbf w_2\neq\mathbf 0$.` }]
    ]},

    { id: 'l10', lv: 3, title: 'Orthogonal diagonalization start to finish', goal: 'Carry out A = QDQᵀ for a 3 by 3 symmetric matrix, including a repeated eigenvalue.', b: [
      ['p', R`Put the pieces together into one procedure. It always works for a real symmetric matrix, because the spectral theorem guarantees enough perpendicular eigenvectors.`],
      ['an', R`An assembly line with five stations. Each station does one job, and the final inspection ($Q^{\mathsf T}Q=I$ and $AQ=QD$) catches anything that slipped.`],
      ['rule', 'Procedure', R`1. Eigenvalues.<br>2. A basis of each eigenspace (row-reduce $A-\lambda I$).<br>3. Gram–Schmidt inside each eigenspace of dimension $\ge2$.<br>4. Normalise every vector.<br>5. $Q=[\mathbf q_1\cdots\mathbf q_n]$, $D=\operatorname{diag}(\lambda_1,\dots,\lambda_n)$ in matching order. Check $Q^{\mathsf T}Q=I$.`],
      ['ex', 'The full job', R`Orthogonally diagonalize $A=\begin{bmatrix} 3 & 1 & 1 \\ 1 & 3 & 1 \\ 1 & 1 & 3 \end{bmatrix}$.`, [
        R`Eigenvalues: $A=2I+J$ with $J$ all ones, so $5,2,2$.`,
        R`Eigenspaces: $E_5$ spanned by $(1,1,1)$; $E_2$ spanned by $(-1,1,0),(-1,0,1)$.`,
        R`Gram–Schmidt in $E_2$ (lesson 9): $(-1,1,0)$ and $(-1,-1,2)$.`,
        R`Normalise: $\mathbf q_1=\tfrac1{\sqrt3}(1,1,1)$, $\mathbf q_2=\tfrac1{\sqrt2}(-1,1,0)$, $\mathbf q_3=\tfrac1{\sqrt6}(-1,-1,2)$.`,
        R`$Q=[\mathbf q_1\ \mathbf q_2\ \mathbf q_3]$, $D=\operatorname{diag}(5,2,2)$. Spot check: $A(1,1,1)=(5,5,5)$ ✓; all pairwise dot products are $0$ ✓.`]],
      ['trap', R`Forgetting to normalise the "easy" eigenvector. $(1,1,1)$ has length $\sqrt3$; leaving it unscaled breaks $Q^{\mathsf T}Q=I$ even though every other column is fine.`],
      ['ck', { k: 'vec', q: R`$A=\begin{bmatrix} 2 & 0 & 0 \\ 0 & 3 & 1 \\ 0 & 1 & 3 \end{bmatrix}$ has eigenvalue $4$. Give the unit eigenvector for $\lambda=4$ with nonnegative entries.`, a: [0, Math.SQRT1_2, Math.SQRT1_2],
        hint: R`$A-4I=\begin{bmatrix} -2 & 0 & 0 \\ 0 & -1 & 1 \\ 0 & 1 & -1 \end{bmatrix}$: $x=0$ and $y=z$.`,
        sol: R`Eigenvector $(0,1,1)$, length $\sqrt2$: $\mathbf q=(0,\tfrac1{\sqrt2},\tfrac1{\sqrt2})$.`,
        miss: [[[0, 1, 1], R`Right direction, but normalise: divide by $\sqrt2$.`]] }],
      ['ck', { k: 'num', q: R`Same matrix. Its eigenvalues are $2$, $4$ and $2$. Use them to find $\det A$.`, a: 16, l: 'det A',
        hint: R`Product of the eigenvalues.`,
        sol: R`$2\cdot4\cdot2=16$. Direct: $2\,(9-1)=16$ ✓.`,
        miss: [[8, R`$\lambda=2$ appears twice: $2\cdot4\cdot2$.`], [18, R`$2\cdot(3\cdot3-1\cdot1)=16$.`]] }]
    ]},

    { id: 'l11', lv: 3, title: 'A symmetric matrix as a sum of rank-one pieces', goal: 'Write A = Σ λᵢ qᵢqᵢᵀ and use qᵢqᵢᵀx as the component of x along qᵢ.', b: [
      ['p', R`Multiplying out $QDQ^{\mathsf T}$ column by column gives a sum. Each term $\lambda_i\mathbf q_i\mathbf q_i^{\mathsf T}$ is a rank-one matrix. Applied to $\mathbf x$, $\mathbf q_i\mathbf q_i^{\mathsf T}\mathbf x=(\mathbf q_i^{\mathsf T}\mathbf x)\,\mathbf q_i$ is the component of $\mathbf x$ along $\mathbf q_i$ (its projection onto that line). So $A$ splits $\mathbf x$ into perpendicular components, scales each by its eigenvalue, and adds them back.`],
      ['an', R`A mixing desk. The sound $\mathbf x$ is split into perpendicular channels $\mathbf q_i$; each fader $\lambda_i$ turns its channel up, down or into reverse; the output is the mix.`],
      ['rule', 'Spectral decomposition', R`$$A=\sum_i\lambda_i\,\mathbf q_i\mathbf q_i^{\mathsf T},\qquad A\mathbf x=\sum_i\lambda_i(\mathbf q_i^{\mathsf T}\mathbf x)\,\mathbf q_i,\qquad\sum_i\mathbf q_i\mathbf q_i^{\mathsf T}=I.$$ Terms with a repeated eigenvalue can be grouped: $\sum_{\mathbf q_i\in E_\lambda}\mathbf q_i\mathbf q_i^{\mathsf T}$ is the projection onto $E_\lambda$, which does not depend on the basis chosen inside $E_\lambda$.`],
      ['viz', 'spectral2d', 'Here S = [[2,1],[1,2]] (angle 45°, λ = 3 and 1). The orange dashed lines split x into its components along q₁ and q₂; Sx is 3 times the first plus 1 times the second.', { th: 45, l: [3, 1], x: [3, 1] }],
      ['ex', 'Rebuild and apply', R`$A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, $\mathbf q_1=\tfrac1{\sqrt2}(1,1)$, $\mathbf q_2=\tfrac1{\sqrt2}(1,-1)$, eigenvalues $3,1$.`, [
        R`$\mathbf q_1\mathbf q_1^{\mathsf T}=\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$, $\mathbf q_2\mathbf q_2^{\mathsf T}=\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}$.`,
        R`$3\cdot\tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}+1\cdot\tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ ✓.`,
        R`For $\mathbf x=(3,1)$: component along $\mathbf q_1$ is $(2,2)$, along $\mathbf q_2$ is $(1,-1)$; they add to $\mathbf x$ ✓.`,
        R`$A\mathbf x=3(2,2)+1(1,-1)=(7,5)$. Direct: $(6+1,\ 3+2)=(7,5)$ ✓.`]],
      ['trap', R`Using $\mathbf v\mathbf v^{\mathsf T}$ with a non-unit $\mathbf v$ as a projection. $\mathbf v\mathbf v^{\mathsf T}\mathbf x=(\mathbf v^{\mathsf T}\mathbf x)\mathbf v$ is too long by a factor $\|\mathbf v\|^2$. Use unit vectors, or divide by $\mathbf v^{\mathsf T}\mathbf v$.`],
      ['ck', { k: 'vec', q: R`Find the component of $\mathbf x=(4,2)$ along $\mathbf q_1=\tfrac1{\sqrt2}(1,1)$, that is, $\mathbf q_1\mathbf q_1^{\mathsf T}\mathbf x$.`, a: [3, 3],
        hint: R`$\mathbf q_1^{\mathsf T}\mathbf x=\tfrac6{\sqrt2}$; multiply by $\mathbf q_1$.`,
        sol: R`$\tfrac6{\sqrt2}\cdot\tfrac1{\sqrt2}(1,1)=3(1,1)=(3,3)$.`,
        miss: [[[6, 6], R`You used $(1,1)$ without normalising, which doubles the answer. Divide by $\|(1,1)\|^2=2$.`]] }],
      ['ck', { k: 'vec', q: R`Using the decomposition of $A=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, compute $A(4,2)$.`, a: [10, 8],
        hint: R`Components $(3,3)$ and $(1,-1)$; scale by $3$ and $1$.`,
        sol: R`$3(3,3)+1(1,-1)=(10,8)$. Direct: $(8+2,\ 4+4)=(10,8)$ ✓.`,
        miss: [[[4, 2], R`That is $\mathbf x$ itself. Scale the components by $3$ and $1$ before adding.`]] }]
    ]},

    { id: 'l12', lv: 4, title: 'Why the eigenvalues are real', goal: 'Prove that a real symmetric matrix has only real eigenvalues, and outline the proof of the full spectral theorem.', b: [
      ['p', R`Allow complex vectors for a moment. Suppose $A\mathbf v=\lambda\mathbf v$ with $\mathbf v\in\mathbb C^n$, $\mathbf v\neq\mathbf 0$. Multiply on the left by $\bar{\mathbf v}^{\mathsf T}$ (conjugate transpose): $\bar{\mathbf v}^{\mathsf T}A\mathbf v=\lambda\,\bar{\mathbf v}^{\mathsf T}\mathbf v=\lambda\|\mathbf v\|^2$. The number $\bar{\mathbf v}^{\mathsf T}A\mathbf v$ equals its own conjugate, because $A$ is real and symmetric: $\overline{\bar{\mathbf v}^{\mathsf T}A\mathbf v}=\mathbf v^{\mathsf T}A\bar{\mathbf v}=(\mathbf v^{\mathsf T}A\bar{\mathbf v})^{\mathsf T}=\bar{\mathbf v}^{\mathsf T}A^{\mathsf T}\mathbf v=\bar{\mathbf v}^{\mathsf T}A\mathbf v$. So it is real, $\|\mathbf v\|^2>0$ is real, and $\lambda$ is real.`],
      ['an', R`A bathroom scale cannot show an imaginary weight. $\bar{\mathbf v}^{\mathsf T}A\mathbf v$ is an "energy" that a symmetric matrix measures, and energy is a real number; dividing by the real, positive $\|\mathbf v\|^2$ leaves $\lambda$ real.`],
      ['rule', 'From real eigenvalues to the full theorem', R`Induction on $n$: take a real unit eigenvector $\mathbf q_1$. The perpendicular space $\mathbf q_1^\perp$ is mapped into itself: if $\mathbf x\cdot\mathbf q_1=0$ then $(A\mathbf x)\cdot\mathbf q_1=\mathbf x\cdot(A\mathbf q_1)=\lambda_1\,\mathbf x\cdot\mathbf q_1=0$. Restricted to that $(n-1)$-dimensional space, $A$ is still symmetric, so repeat. This builds an orthonormal eigenbasis.<br><b>Generalisations:</b> complex Hermitian $A=\bar A^{\mathsf T}$ gives $A=UDU^*$ with $U$ unitary; and "normal" matrices ($AA^*=A^*A$) are exactly the unitarily diagonalizable ones.`],
      ['ex', 'The 2 by 2 case by hand', R`Show directly that $\begin{bmatrix} a & b \\ b & c \end{bmatrix}$ has real eigenvalues.`, [
        R`$T=a+c$, $D=ac-b^2$.`,
        R`$T^2-4D=(a+c)^2-4ac+4b^2=(a-c)^2+4b^2$.`,
        R`A sum of squares is $\ge0$, so the eigenvalues are real ✓. It is $0$ only when $a=c$ and $b=0$, that is, for $aI$.`]],
      ['trap', R`"Real entries, so real eigenvalues." False: the rotation $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ is real with eigenvalues $\pm i$. It is <b>symmetry</b> that forces real eigenvalues.`],
      ['ck', { k: 'choice', q: R`When does a real symmetric $2\times2$ matrix have a repeated eigenvalue?`, o: [
        [R`Only when it is a multiple of $I$`, true, R`$(a-c)^2+4b^2=0$ forces $a=c$, $b=0$.`],
        [R`Whenever $a=c$`, false, R`With $b\neq0$ the discriminant $4b^2$ is positive.`],
        [R`Never`, false, R`$I$ itself has the repeated eigenvalue $1$.`]],
        hint: R`Set $(a-c)^2+4b^2=0$.`,
        sol: R`Both squares must vanish: $a=c$, $b=0$, i.e. the matrix is $aI$.` }],
      ['ck', { k: 'choice', q: R`The complex Hermitian matrix $H=\begin{bmatrix} 2 & i \\ -i & 2 \end{bmatrix}$ satisfies $\bar H^{\mathsf T}=H$. What are its eigenvalues?`, o: [
        [R`$1$ and $3$ (real)`, true, R`$(2-\lambda)^2-(i)(-i)=(2-\lambda)^2-1=0$.`],
        [R`$2\pm i$`, false, R`$i\cdot(-i)=1$, so the equation is $(2-\lambda)^2=1$.`],
        [R`$2$ twice`, false, R`The off-diagonal entries are not zero.`]],
        hint: R`Hermitian matrices have real eigenvalues; compute $\det(H-\lambda I)$.`,
        sol: R`$(2-\lambda)^2-1=0$ gives $\lambda=1,3$: real, as the Hermitian spectral theorem promises.` }]
    ]},

    { id: 'l13', lv: 4, title: 'Quadratic forms and definiteness', goal: 'Classify a quadratic form with eigenvalues and connect it to minima, maxima and saddles.', b: [
      ['p', R`A <b>quadratic form</b> is an expression like $2x^2+2xy+2y^2$. Every one can be written $\mathbf x^{\mathsf T}A\mathbf x$ with $A$ symmetric: squares go on the diagonal and <b>half</b> of each cross coefficient goes in each off-diagonal spot. In the eigen-coordinates $\mathbf y=Q^{\mathsf T}\mathbf x$ the cross terms vanish: $\mathbf x^{\mathsf T}A\mathbf x=\sum\lambda_iy_i^2$. So the signs of the eigenvalues decide everything.`],
      ['an', R`A landscape. All eigenvalues positive: a bowl, with one lowest point. All negative: a dome. Mixed signs: a horse saddle, up in one direction and down in another. A zero eigenvalue: a flat-bottomed trough.`],
      ['rule', 'Definiteness by eigenvalues', R`$$\mathbf x^{\mathsf T}A\mathbf x=\sum_i\lambda_iy_i^2,\quad\mathbf y=Q^{\mathsf T}\mathbf x.$$ PD $\iff$ all $\lambda_i>0$; PSD $\iff$ all $\ge0$; indefinite $\iff$ both signs. For $2\times2$: PD $\iff$ $a_{11}>0$ and $\det A>0$.<br><b>Optimization:</b> at a critical point of $f$, the symmetric Hessian $\nabla^2f$ decides: PD gives a local minimum, ND a local maximum, indefinite a saddle.`],
      ['viz', 'spectral2d', 'Level curves xᵀSx = ±1, ±4, ±9 are shown in blue. Positive definite: nested ellipses (a bowl). Press Indefinite: hyperbolas (a saddle). Semidefinite: parallel lines (a trough).', { th: 45, l: [3, 1], x: [2, 1], form: true }],
      ['ex', 'Two forms', R`Classify $f=2x^2+2xy+2y^2$ and $g=x^2+4xy+y^2$.`, [
        R`$f=\mathbf x^{\mathsf T}\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}\mathbf x$ (half of $2xy$ in each corner). Eigenvalues $3,1$: positive definite. In eigen-coordinates $f=3y_1^2+y_2^2$.`,
        R`$g=\mathbf x^{\mathsf T}\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}\mathbf x$. Eigenvalues $3,-1$: indefinite. $g=3y_1^2-y_2^2$, a saddle.`,
        R`Check $g$ at $(1,-1)$: $1-4+1=-2\lt0$, while at $(1,1)$: $6>0$ ✓ both signs.`]],
      ['trap', R`Putting the whole cross coefficient off the diagonal. For $4xy$ the matrix entries are $2$ and $2$, not $4$ and $4$, because $\mathbf x^{\mathsf T}A\mathbf x$ picks up $a_{12}xy+a_{21}yx$.`],
      ['ck', { k: 'choice', q: R`Classify $3x^2-4xy+3y^2$.`, o: [
        [R`Positive definite`, true, R`Matrix $\begin{bmatrix} 3 & -2 \\ -2 & 3 \end{bmatrix}$, eigenvalues $5$ and $1$.`],
        [R`Indefinite`, false, R`The minus sign on $xy$ is not enough; both eigenvalues are positive.`],
        [R`Positive semidefinite but not definite`, false, R`$\det=9-4=5\neq0$, so no zero eigenvalue.`]],
        hint: R`Build the matrix with $-2$ off the diagonal, then use $a_{11}>0$, $\det>0$.`,
        sol: R`$a_{11}=3>0$ and $\det=5>0$: positive definite (eigenvalues $5,1$).` }],
      ['ck', { k: 'num', q: R`$x^2+2kxy+4y^2$ is positive definite exactly when $|k|\lt c$. Find $c$.`, a: 2, l: 'c',
        hint: R`Matrix $\begin{bmatrix} 1 & k \\ k & 4 \end{bmatrix}$; require $\det>0$.`,
        sol: R`$a_{11}=1>0$ and $\det=4-k^2>0\iff|k|\lt2$. So $c=2$.`,
        miss: [[4, R`The condition is $k^2\lt4$, so $|k|\lt2$.`], [1, R`The off-diagonal entry is $k$ (half of $2k$), and $\det=4-k^2$.`]] }]
    ]}
  ],
  practice: [
    [1, R`Which of these are symmetric? $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$, $\begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$, $\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 5 \\ 3 & 5 & 6 \end{bmatrix}$, $\begin{bmatrix} 1 & 2 \\ 2 & 1 \\ 0 & 0 \end{bmatrix}$.`, R`Square, and mirror entries equal.`, R`First: yes. Second: no ($a_{12}=1$, $a_{21}=-1$; it is skew-symmetric). Third: yes. Fourth: no, it is not square.`],
    [1, R`Normalise $(2,-1,2)$ and $(1,1,1,1)$. Are $(1,1,0)$ and $(1,-1,5)$ perpendicular?`, R`Divide by the square root of the sum of squares.`, R`$(2,-1,2)/3=(\tfrac23,-\tfrac13,\tfrac23)$. $(1,1,1,1)/2=(\tfrac12,\tfrac12,\tfrac12,\tfrac12)$. $(1,1,0)\cdot(1,-1,5)=1-1+0=0$: yes, perpendicular.`],
    [2, R`Orthogonally diagonalize $A=\begin{bmatrix} 6 & 2 \\ 2 & 3 \end{bmatrix}$.`, R`Eigenvalues $7$ and $2$; eigenvectors $(2,1)$ and $(1,-2)$.`, R`$\mathbf q_1=\tfrac1{\sqrt5}(2,1)$, $\mathbf q_2=\tfrac1{\sqrt5}(1,-2)$, $Q=\tfrac1{\sqrt5}\begin{bmatrix} 2 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\operatorname{diag}(7,2)$. $Q^{\mathsf T}Q=\tfrac15\begin{bmatrix} 5 & 0 \\ 0 & 5 \end{bmatrix}=I$ ✓.`],
    [2, R`For $X=\begin{bmatrix} 1 & 0 & 1 \\ 2 & 1 & 0 \end{bmatrix}$, compute $X^{\mathsf T}X$ and $XX^{\mathsf T}$, and list the eigenvalues of each.`, R`Use chapter 1: they share their nonzero eigenvalues.`, R`$XX^{\mathsf T}=\begin{bmatrix} 2 & 2 \\ 2 & 5 \end{bmatrix}$ ($2\times2$), eigenvalues $6,1$.<br>$X^{\mathsf T}X=\begin{bmatrix} 5 & 2 & 1 \\ 2 & 1 & 0 \\ 1 & 0 & 1 \end{bmatrix}$ ($3\times3$), eigenvalues $6,1,0$ (the extra $0$ because rank $\le2$). Trace check: $5+1+1=7=6+1+0$ ✓.`],
    [2, R`Show that $(ST)^{\mathsf T}=TS$ for symmetric $S,T$, and give a pair of symmetric matrices whose product is not symmetric.`, R`Use $(AB)^{\mathsf T}=B^{\mathsf T}A^{\mathsf T}$.`, R`$(ST)^{\mathsf T}=T^{\mathsf T}S^{\mathsf T}=TS$. Example: $S=\operatorname{diag}(1,2)$, $T=\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ gives $ST=\begin{bmatrix} 0 & 1 \\ 2 & 0 \end{bmatrix}$, not symmetric.`],
    [3, R`Orthogonally diagonalize $A=\begin{bmatrix} 1 & 2 & 0 \\ 2 & 1 & 0 \\ 0 & 0 & 3 \end{bmatrix}$.`, R`Eigenvalues $3,3,-1$ (chapter 2). Check whether the $E_3$ basis is already perpendicular.`, R`$E_3$: basis $(1,1,0)$ and $(0,0,1)$, already perpendicular. $E_{-1}$: $(1,-1,0)$.<br>$Q=\begin{bmatrix} \tfrac1{\sqrt2} & 0 & \tfrac1{\sqrt2} \\ \tfrac1{\sqrt2} & 0 & -\tfrac1{\sqrt2} \\ 0 & 1 & 0 \end{bmatrix}$, $D=\operatorname{diag}(3,3,-1)$.`],
    [3, R`Find the symmetric matrix with orthonormal eigenvectors $\mathbf q_1=(\tfrac35,\tfrac45)$, $\mathbf q_2=(-\tfrac45,\tfrac35)$ and eigenvalues $2$ and $-1$.`, R`$A=2\mathbf q_1\mathbf q_1^{\mathsf T}-\mathbf q_2\mathbf q_2^{\mathsf T}$.`, R`$\mathbf q_1\mathbf q_1^{\mathsf T}=\tfrac1{25}\begin{bmatrix} 9 & 12 \\ 12 & 16 \end{bmatrix}$, $\mathbf q_2\mathbf q_2^{\mathsf T}=\tfrac1{25}\begin{bmatrix} 16 & -12 \\ -12 & 9 \end{bmatrix}$.<br>$A=\tfrac1{25}\begin{bmatrix} 2 & 36 \\ 36 & 23 \end{bmatrix}$. Check: trace $1=2-1$ ✓, $\det=\tfrac{46-1296}{625}=-2$ ✓.`],
    [3, R`Prove that an orthogonal $Q$ preserves length, and that every eigenvalue of $Q$ (real or complex) has $|\lambda|=1$.`, R`$\|Q\mathbf x\|^2=\mathbf x^{\mathsf T}Q^{\mathsf T}Q\mathbf x$. For complex eigenvectors use the conjugate transpose.`, R`$\|Q\mathbf x\|^2=\mathbf x^{\mathsf T}Q^{\mathsf T}Q\mathbf x=\mathbf x^{\mathsf T}\mathbf x=\|\mathbf x\|^2$. The same computation with $\bar{\mathbf v}^{\mathsf T}$ works for complex $\mathbf v$ since $Q$ is real. If $Q\mathbf v=\lambda\mathbf v$ then $\|\mathbf v\|=\|Q\mathbf v\|=|\lambda|\,\|\mathbf v\|$, so $|\lambda|=1$. Real eigenvalues are therefore $\pm1$; rotations have $e^{\pm i\theta}$.`],
    [4, R`Show that every square $M$ splits uniquely as symmetric plus skew-symmetric, and that $\mathbf x^{\mathsf T}M\mathbf x$ only sees the symmetric part. Then classify the form of $M=\begin{bmatrix} 1 & 4 \\ 0 & 1 \end{bmatrix}$, whose eigenvalues are $1,1$.`, R`$M=\tfrac12(M+M^{\mathsf T})+\tfrac12(M-M^{\mathsf T})$; a skew $K$ has $\mathbf x^{\mathsf T}K\mathbf x=0$.`, R`If $K^{\mathsf T}=-K$ then $\mathbf x^{\mathsf T}K\mathbf x$ is a number equal to its own transpose $\mathbf x^{\mathsf T}K^{\mathsf T}\mathbf x=-\mathbf x^{\mathsf T}K\mathbf x$, so it is $0$. Uniqueness: if $S_1+K_1=S_2+K_2$ then $S_1-S_2=K_2-K_1$ is both symmetric and skew, hence $0$.<br>For $M$: symmetric part $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$, eigenvalues $3,-1$: the form $x^2+4xy+y^2$ is <b>indefinite</b>, although $M$'s own eigenvalues are both $1$. For non-symmetric matrices, eigenvalues do not decide definiteness.`],
    [4, R`Prove the real spectral theorem by induction on $n$, assuming that real symmetric matrices have real eigenvalues.`, R`Find one unit eigenvector, then show its perpendicular space is invariant.`, R`$n=1$ is trivial. Take a real eigenvalue $\lambda_1$ and a unit eigenvector $\mathbf q_1$. Extend to an orthonormal basis, giving an orthogonal $U$ with first column $\mathbf q_1$. Then $U^{\mathsf T}AU$ is symmetric with first column $\lambda_1\mathbf e_1$, so by symmetry its first row is $\lambda_1\mathbf e_1^{\mathsf T}$: $U^{\mathsf T}AU=\begin{bmatrix} \lambda_1 & 0 \\ 0 & A' \end{bmatrix}$ with $A'$ symmetric of size $n-1$. By induction $A'=Q'D'Q'^{\mathsf T}$. Then $Q=U\begin{bmatrix} 1 & 0 \\ 0 & Q' \end{bmatrix}$ is orthogonal and $Q^{\mathsf T}AQ=\operatorname{diag}(\lambda_1,D')$.`],
    [4, R`For symmetric $A$, prove: $A$ is positive definite $\iff$ all eigenvalues are positive $\iff$ $A=R^{\mathsf T}R$ for some invertible $R$.`, R`Use $\mathbf x^{\mathsf T}A\mathbf x=\sum\lambda_iy_i^2$, and try $R=D^{1/2}Q^{\mathsf T}$.`, R`(1)⇒(2): $\lambda_i=\mathbf q_i^{\mathsf T}A\mathbf q_i>0$. (2)⇒(3): $R=D^{1/2}Q^{\mathsf T}$ is invertible and $R^{\mathsf T}R=QDQ^{\mathsf T}=A$. (3)⇒(1): $\mathbf x^{\mathsf T}R^{\mathsf T}R\mathbf x=\|R\mathbf x\|^2>0$ for $\mathbf x\neq\mathbf 0$ because $R$ is invertible.<br>A triangular choice of $R$ is the <b>Cholesky factorization</b>, the standard way to solve PD systems, to sample from Gaussians ($\mathbf x=R^{\mathsf T}\mathbf z$), and to test definiteness numerically.`]
  ]
});
}
