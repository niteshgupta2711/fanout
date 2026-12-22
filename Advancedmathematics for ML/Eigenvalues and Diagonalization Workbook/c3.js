{
COURSE.push({
  id: 'c3', num: '3', title: 'Diagonalization', blurb: 'Use eigenvectors as a basis: $A=PDP^{-1}$. Powers, inverses and polynomials of $A$ become arithmetic on the diagonal, and a single counting test says when it is possible.',
  lessons: [
    { id: 'l1', lv: 1, title: 'In the right basis, a matrix only stretches', goal: 'Explain A = PDP⁻¹ as using eigenvectors for coordinates.', b: [
      ['p', R`Suppose an $n\times n$ matrix $A$ has $n$ independent eigenvectors $\mathbf v_1,\dots,\mathbf v_n$ with eigenvalues $\lambda_1,\dots,\lambda_n$. Put the eigenvectors side by side as the columns of a matrix $P$, and put the eigenvalues, in the same order, on the diagonal of a matrix $D$ (zeros elsewhere). Column $j$ of $AP$ is $A\mathbf v_j=\lambda_j\mathbf v_j$, which is column $j$ of $PD$. So $AP=PD$.`],
      ['p', R`The columns of $P$ are independent, so $P$ is invertible. Multiply $AP=PD$ on the right by $P^{-1}$ and you get $A=PDP^{-1}$. A matrix that can be written this way is called <b>diagonalizable</b>.`],
      ['an', R`Wood grain. A plank is hard to cut across the grain but splits cleanly along it. The eigenvectors are the grain of the matrix: measured along them, $A$ does nothing but stretch each direction by its own factor. $D$ is that list of factors.`],
      ['rule', 'Diagonalization', R`$$A=PDP^{-1}\iff D=P^{-1}AP\iff AP=PD,$$ with $P$ invertible and $D$ diagonal. Column $j$ of $P$ is a nonzero eigenvector for the eigenvalue $D_{jj}$.`],
      ['viz', 'diag2d', 'The green grid follows the eigenvectors v₁ and v₂. Drag x: the orange dashed lines show its eigen-coordinates. Ax (purple) has each coordinate multiplied by its own λ. Move the λ sliders and watch the grid squares stretch without shearing.', { P: [[1, 1], [1, -1]], l: [2, 0.5], x: [2, 0] }],
      ['ex', 'Check a diagonalization', R`$A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ has eigenpairs $(5,(1,1))$ and $(2,(1,-2))$. Build $P$, $D$ and check $AP=PD$.`, [
        R`$P=\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\begin{bmatrix} 5 & 0 \\ 0 & 2 \end{bmatrix}$.`,
        R`$AP$: columns $A(1,1)=(5,5)$ and $A(1,-2)=(2,-4)$, so $AP=\begin{bmatrix} 5 & 2 \\ 5 & -4 \end{bmatrix}$.`,
        R`$PD$ multiplies column $j$ of $P$ by $D_{jj}$: $\begin{bmatrix} 5 & 2 \\ 5 & -4 \end{bmatrix}$ ✓.`,
        R`$\det P=-3\neq0$, so $P$ is invertible and $A=PDP^{-1}$.`]],
      ['trap', R`Writing the factors in the wrong order, $A=P^{-1}DP$. Remember the check that needs no inverse: $AP=PD$, eigenvectors on the left, eigenvalues multiplying columns on the right.`],
      ['ck', { k: 'choice', q: R`Which set of statements describes a diagonalization correctly?`, o: [
        [R`$A=PDP^{-1}$, $D=P^{-1}AP$, $AP=PD$`, true, R`All three are the same statement.`],
        [R`$A=P^{-1}DP$, $D=PAP^{-1}$, $PA=DP$`, false, R`This has $P$ and $P^{-1}$ swapped; it would need the eigenvectors as the rows of $P^{-1}$.`],
        [R`$A=PD$ and $D=AP$`, false, R`$AP=PD$ is right, but $A=PD$ is not.`]],
        hint: R`Start from $AP=PD$ and multiply by $P^{-1}$ on the correct side.`,
        sol: R`$AP=PD\Rightarrow A=PDP^{-1}$ (multiply on the right) and $D=P^{-1}AP$ (multiply on the left).` }],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 5 & 4 \\ 1 & 2 \end{bmatrix}$, $P=\begin{bmatrix} 4 & 1 \\ 1 & -1 \end{bmatrix}$ and $D=\begin{bmatrix} 6 & 0 \\ 0 & d \end{bmatrix}$. Find $d$.`, a: 1, l: 'd',
        hint: R`Column 2 of $P$ is $(1,-1)$. Compute $A(1,-1)$.`,
        sol: R`$A(1,-1)=(5-4,\ 1-2)=(1,-1)=1\cdot(1,-1)$, so $d=1$.`,
        miss: [[-1, R`$A(1,-1)=(1,-1)$, which is $+1$ times the column.`], [6, R`$6$ belongs to column 1, $(4,1)$. Each column has its own eigenvalue.`]] }]
    ]},

    { id: 'l2', lv: 1, title: 'Build P and D with matching order', goal: 'Assemble P and D from eigenpairs in matching order and verify with AP = PD.', b: [
      ['p', R`The recipe is mechanical: find the eigenvalues, find an eigenvector for each, and line them up. The one rule that matters is <b>order</b>: the eigenvalue in position $j$ of $D$ must belong to the eigenvector in column $j$ of $P$.`],
      ['an', R`Pairing socks. Each eigenvector column has exactly one partner on the diagonal of $D$. Put a sock next to the wrong partner and the outfit (the factorization) fails.`],
      ['rule', 'Assembly', R`$$P=[\mathbf v_1\ \cdots\ \mathbf v_n],\qquad D=\operatorname{diag}(\lambda_1,\dots,\lambda_n),\qquad A\mathbf v_j=\lambda_j\mathbf v_j.$$ Check $\det P\neq0$ (independent columns) and $AP=PD$.`],
      ['ex', 'Diagonalize from scratch', R`Diagonalize $A=\begin{bmatrix} 2 & 3 \\ 4 & 1 \end{bmatrix}$.`, [
        R`Eigenvalues (chapter 2): $\lambda^2-3\lambda-10=0$, so $5$ and $-2$.`,
        R`Eigenvectors: $(1,1)$ for $5$ and $(3,-4)$ for $-2$.`,
        R`$P=\begin{bmatrix} 1 & 3 \\ 1 & -4 \end{bmatrix}$, $D=\begin{bmatrix} 5 & 0 \\ 0 & -2 \end{bmatrix}$, $\det P=-7\neq0$.`,
        R`Check: $AP$ has columns $(5,5)$ and $(6-12,\ 12-4)=(-6,8)$; $PD$ has columns $5(1,1)$ and $-2(3,-4)=(-6,8)$ ✓.`]],
      ['trap', R`Mismatched order, such as $P=[\mathbf v_1\ \mathbf v_2]$ with $D=\operatorname{diag}(\lambda_2,\lambda_1)$. Then $AP\neq PD$. Either order is fine, as long as columns and diagonal entries move together.`],
      ['ck', { k: 'choice', q: R`For $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ you choose $P=\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$. Which $D$ is correct?`, o: [
        [R`$\operatorname{diag}(5,2)$`, true, R`$(1,1)$ has $\lambda=5$ and $(1,-2)$ has $\lambda=2$.`],
        [R`$\operatorname{diag}(2,5)$`, false, R`Same numbers, wrong order: column 1 is $(1,1)$, whose eigenvalue is $5$.`],
        [R`$\operatorname{diag}(7,10)$`, false, R`$7$ and $10$ are the trace and determinant, not the eigenvalues.`]],
        hint: R`Match each column to its eigenvalue.`,
        sol: R`$D=\operatorname{diag}(5,2)$.` }],
      ['ck', { k: 'vec', q: R`For $A=\begin{bmatrix} 2 & 3 \\ 4 & 1 \end{bmatrix}$ someone uses $P=\begin{bmatrix} 3 & 1 \\ -4 & 1 \end{bmatrix}$. Give the diagonal of $D$.`, a: [-2, 5], l: ['D₁₁', 'D₂₂'],
        hint: R`Column 1 is $(3,-4)$; column 2 is $(1,1)$.`,
        sol: R`$(3,-4)$ has $\lambda=-2$ and $(1,1)$ has $\lambda=5$, so $D=\operatorname{diag}(-2,5)$.`,
        miss: [[[5, -2], R`That order matches $P=[(1,1)\ (3,-4)]$. Here the columns are swapped, so the eigenvalues swap too.`]] }]
    ]},

    { id: 'l3', lv: 2, title: 'Three moves: into eigen-coordinates, stretch, back out', goal: 'Compute Ax as P(D(P⁻¹x)) and say what each factor does.', b: [
      ['p', R`Read $A\mathbf x=PDP^{-1}\mathbf x$ from right to left, because the matrix nearest $\mathbf x$ acts first. $P^{-1}\mathbf x=\mathbf c$ gives the <b>eigen-coordinates</b>: the numbers with $\mathbf x=c_1\mathbf v_1+\dots+c_n\mathbf v_n$. $D$ multiplies each $c_j$ by $\lambda_j$. $P$ rebuilds an ordinary vector from the new coefficients.`],
      ['an', R`Cooking with a chef who only speaks another language. Translate your order into their language ($P^{-1}$), let them cook, which for this chef is just scaling each ingredient ($D$), and translate the dish back ($P$).`],
      ['rule', 'What P and P⁻¹ do', R`$P$ maps eigenvector coefficients to ordinary coordinates: $\mathbf x=P\mathbf c$. $P^{-1}$ does the reverse: $\mathbf c=P^{-1}\mathbf x$. So $$A\mathbf x=P\big(D(P^{-1}\mathbf x)\big)=\lambda_1c_1\mathbf v_1+\dots+\lambda_nc_n\mathbf v_n.$$`],
      ['viz', 'diag2d', 'Try the second preset, v₁ = (1,1), v₂ = (1,−2). The side panel shows the three moves: c = P⁻¹x, then Dc, then P(Dc) = Ax.', { P: [[1, 1], [1, -2]], l: [2, 0.5], x: [3, 0] }],
      ['ex', 'Apply A through its eigenvectors', R`$A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}=PDP^{-1}$ with $P=\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\operatorname{diag}(5,2)$. Compute $A(3,0)$ via the three moves.`, [
        R`$P^{-1}=\tfrac1{-3}\begin{bmatrix} -2 & -1 \\ -1 & 1 \end{bmatrix}=\tfrac13\begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix}$, so $\mathbf c=P^{-1}(3,0)=(2,1)$. Check: $2(1,1)+1(1,-2)=(3,0)$ ✓.`,
        R`Stretch: $D\mathbf c=(5\cdot2,\ 2\cdot1)=(10,2)$.`,
        R`Rebuild: $10(1,1)+2(1,-2)=(12,6)$.`,
        R`Direct check: $A(3,0)=(12,6)$ ✓.`]],
      ['trap', R`Reading $PDP^{-1}$ left to right ("first apply $P$"). The factor written next to $\mathbf x$ acts first, so $P^{-1}$ goes first.`],
      ['ck', { k: 'vec', q: R`Same $A$ and $P$. Find the eigen-coordinates $\mathbf c=P^{-1}\mathbf x$ of $\mathbf x=(0,3)$.`, a: [1, -1], l: ['c₁', 'c₂'],
        hint: R`Solve $c_1(1,1)+c_2(1,-2)=(0,3)$.`,
        sol: R`First entries: $c_1+c_2=0$. Second: $c_1-2c_2=3$. Subtract: $3c_2=-3$, so $c_2=-1$, $c_1=1$.`,
        miss: [[[-1, 1], R`Check: $-1(1,1)+1(1,-2)=(0,-3)$, the wrong sign.`]] }],
      ['ck', { k: 'vec', q: R`Now finish: compute $A(0,3)$ using the eigen-coordinates.`, a: [3, 9],
        hint: R`$A\mathbf x=5c_1\mathbf v_1+2c_2\mathbf v_2$.`,
        sol: R`$5(1)(1,1)+2(-1)(1,-2)=(5,5)+(-2,4)=(3,9)$. Direct: $A(0,3)=(3,9)$ ✓.`,
        miss: [[[7, 1], R`You stretched $\mathbf v_2$ by $+2$ but $c_2=-1$, so the term is $-2(1,-2)=(-2,4)$.`]] }]
    ]},

    { id: 'l4', lv: 2, title: 'Powers the easy way', goal: 'Compute A^k = PD^kP⁻¹ for any power k.', b: [
      ['p', R`$A^2=(PDP^{-1})(PDP^{-1})=PD(P^{-1}P)DP^{-1}=PD^2P^{-1}$. The inner $P^{-1}P$ is $I$ and disappears. Each extra factor does the same, so $A^k=PD^kP^{-1}$. And powering a diagonal matrix just powers its diagonal entries.`],
      ['an', R`A row of folding chairs. Each $P^{-1}P$ in the middle folds away, leaving only the two ends, $P$ and $P^{-1}$, around a stack of $D$s.`],
      ['rule', 'Powers', R`$$A^k=PD^kP^{-1},\qquad D^k=\operatorname{diag}(\lambda_1^k,\dots,\lambda_n^k),$$ for $k=0,1,2,\dots$, with $A^0=D^0=I$.`],
      ['ex', 'A formula for every power', R`Find $A^k$ for $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$.`, [
        R`$PD^k=\begin{bmatrix} 5^k & 2^k \\ 5^k & -2\cdot2^k \end{bmatrix}$ and $P^{-1}=\tfrac13\begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix}$.`,
        R`$A^k=\tfrac13\begin{bmatrix} 2\cdot5^k+2^k & 5^k-2^k \\ 2\cdot5^k-2\cdot2^k & 5^k+2\cdot2^k \end{bmatrix}$.`,
        R`Check $k=1$: $\tfrac13(10+2)=4$, $\tfrac13(5-2)=1$, $\tfrac13(10-4)=2$, $\tfrac13(5+4)=3$ ✓.`,
        R`Check $k=2$: $\tfrac13\begin{bmatrix} 54 & 21 \\ 42 & 33 \end{bmatrix}=\begin{bmatrix} 18 & 7 \\ 14 & 11 \end{bmatrix}$, which is $A\cdot A$ ✓.`]],
      ['trap', R`Powering the entries of $A$. $A^2\neq\begin{bmatrix} 16 & 1 \\ 4 & 9 \end{bmatrix}$. Only a <b>diagonal</b> matrix can be powered entry by entry; that is the whole point of moving to $D$.`],
      ['ck', { k: 'num', q: R`Using the formula, find the top-left entry of $A^3$ for $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$.`, a: 86, l: '(A³)₁₁',
        hint: R`$\tfrac13(2\cdot5^3+2^3)$.`,
        sol: R`$\tfrac13(250+8)=\tfrac{258}3=86$.`,
        miss: [[64, R`$64=4^3$ powers the entry. Use the formula: $\tfrac13(2\cdot125+8)$.`], [258, R`Do not forget the factor $\tfrac13$ from $P^{-1}$.`]] }],
      ['ck', { k: 'num', q: R`A diagonalizable $2\times2$ matrix has eigenvalues $1$ and $-1$. What is $\operatorname{tr}(A^{101})$?`, a: 0, l: 'trace',
        hint: R`$A^{101}=PD^{101}P^{-1}$ has eigenvalues $1^{101}$ and $(-1)^{101}$.`,
        sol: R`The eigenvalues of $A^{101}$ are $1$ and $-1$, so the trace is $0$. (In fact $A^2=I$, so $A^{101}=A$.)`,
        miss: [[2, R`$(-1)^{101}=-1$, since 101 is odd.`]] }]
    ]},

    { id: 'l5', lv: 2, title: 'Inverses and negative powers', goal: 'Compute A⁻¹ = PD⁻¹P⁻¹ and know when it exists.', b: [
      ['p', R`If every eigenvalue is nonzero, $D^{-1}=\operatorname{diag}(1/\lambda_1,\dots,1/\lambda_n)$ exists, and $(PDP^{-1})(PD^{-1}P^{-1})=I$. If some eigenvalue is $0$, $A$ is singular (chapter 1) and there is no inverse.`],
      ['an', R`Rewinding a video. Each direction was stretched by $\lambda_j$; to undo it, squeeze that same direction by $1/\lambda_j$. A direction that was crushed to zero cannot be un-crushed.`],
      ['rule', 'Inverse and negative powers', R`If every $\lambda_j\neq0$: $$A^{-1}=PD^{-1}P^{-1},\qquad A^{-k}=PD^{-k}P^{-1}.$$ If some $\lambda_j=0$, $A$ has no inverse.`],
      ['ex', 'Inverse through the eigenvalues', R`Find $A^{-1}$ for $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$.`, [
        R`Replace $5^k,2^k$ in the power formula by $5^{-1},2^{-1}$: $A^{-1}=\tfrac13\begin{bmatrix} \tfrac25+\tfrac12 & \tfrac15-\tfrac12 \\ \tfrac25-1 & \tfrac15+1 \end{bmatrix}$.`,
        R`$=\tfrac13\begin{bmatrix} \tfrac9{10} & -\tfrac3{10} \\ -\tfrac6{10} & \tfrac{12}{10} \end{bmatrix}=\tfrac1{10}\begin{bmatrix} 3 & -1 \\ -2 & 4 \end{bmatrix}$.`,
        R`The usual $2\times2$ formula gives the same: $\tfrac1{\det A}\begin{bmatrix} 3 & -1 \\ -2 & 4 \end{bmatrix}$ with $\det A=10$ ✓.`]],
      ['trap', R`Confusing $P^{-1}$ with $D^{-1}$. $P^{-1}$ changes coordinates and is always there (it is part of every diagonalization); $D^{-1}$ undoes the stretching and exists only when no eigenvalue is $0$.`],
      ['ck', { k: 'num', q: R`$A=PDP^{-1}$ with $D=\operatorname{diag}(2,-1,4)$. Find $\det(A^{-1})$.`, a: -1 / 8, l: 'det(A⁻¹)',
        hint: R`$A^{-1}$ has eigenvalues $\tfrac12,-1,\tfrac14$.`,
        sol: R`$\tfrac12\cdot(-1)\cdot\tfrac14=-\tfrac18$. (Equivalently $1/\det A=1/(-8)$.)`,
        miss: [[-8, R`$-8$ is $\det A$. The inverse has determinant $1/\det A$.`], [1 / 8, R`One eigenvalue is negative, so the product is negative.`]] }],
      ['ck', { k: 'choice', q: R`$A=PDP^{-1}$ with $D=\operatorname{diag}(3,0)$. What is $A^{-1}$?`, o: [
        [R`It does not exist`, true, R`An eigenvalue is $0$, so $A$ is singular.`],
        [R`$P\operatorname{diag}(\tfrac13,0)P^{-1}$`, false, R`$1/0$ is not $0$. Check: this times $A$ gives $P\operatorname{diag}(1,0)P^{-1}\neq I$.`],
        [R`$P^{-1}DP$`, false, R`That is not an inverse, and the order is wrong too.`]],
        hint: R`Is any eigenvalue zero?`,
        sol: R`$\lambda=0$ is an eigenvalue, so $A$ is singular and has no inverse.` }]
    ]},

    { id: 'l6', lv: 2, title: 'Polynomials of a matrix and reading the spectrum', goal: 'Compute f(A) = Pf(D)P⁻¹ and read trace, determinant and the eigenvalues of f(A) from D.', b: [
      ['p', R`Because every power of $A$ is $PD^kP^{-1}$, any polynomial $f(t)=c_0+c_1t+\dots+c_mt^m$ gives $f(A)=c_0I+c_1A+\dots+c_mA^m=Pf(D)P^{-1}$. The constant term becomes $c_0I$. The list of eigenvalues, counted with multiplicity, is called the <b>spectrum</b>; from it you can read the trace, the determinant and the spectrum of every $f(A)$.`],
      ['an', R`Whatever you do to $A$, the diagonal of $D$ feels it as the same operation done to ordinary numbers. Square $A$ and each $\lambda$ is squared; add $3I$ and each $\lambda$ gains 3.`],
      ['rule', 'Spectrum rules', R`$$f(A)=Pf(D)P^{-1},\quad f(D)=\operatorname{diag}(f(\lambda_1),\dots,f(\lambda_n)),$$ $$\operatorname{tr}A=\sum_i\lambda_i,\qquad\det A=\prod_i\lambda_i.$$ The factorization must contain a complete eigenvector basis with every column matched to its diagonal entry.`],
      ['ex', 'A polynomial that kills A', R`$A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ with eigenvalues $5,2$. Compute $f(A)$ for $f(t)=t^2-7t+10$ and for $g(t)=t^2-3t$.`, [
        R`$f(5)=25-35+10=0$ and $f(2)=4-14+10=0$, so $f(D)=0$ and $A^2-7A+10I=P\,0\,P^{-1}=0$.`,
        R`Direct check: $A^2=\begin{bmatrix} 18 & 7 \\ 14 & 11 \end{bmatrix}$, $7A=\begin{bmatrix} 28 & 7 \\ 14 & 21 \end{bmatrix}$, and $18-28+10=0$, $7-7=0$, $14-14=0$, $11-21+10=0$ ✓.`,
        R`$g(5)=10$, $g(2)=-2$: $g(A)=A^2-3A$ has eigenvalues $10,-2$, trace $8$ and determinant $-20$, without computing $g(A)$.`]],
      ['trap', R`Writing $A^2-7A+10$. You cannot add the number $10$ to a matrix; the constant term means $10I$. Forgetting the $I$ also breaks the trace: $\operatorname{tr}(10I)=10n$, not $10$.`],
      ['ck', { k: 'num', q: R`A diagonalizable $3\times3$ matrix has eigenvalues $1$, $2$, $4$. Find $\operatorname{tr}(A^2+I)$.`, a: 24, l: 'trace',
        hint: R`Apply $f(t)=t^2+1$ to each eigenvalue and add.`,
        sol: R`$(1+1)+(4+1)+(16+1)=24$.`,
        miss: [[21, R`$I$ adds $1$ to <b>each</b> of the three eigenvalues, so add 3, not 0.`], [22, R`$I$ adds $1$ to each of the three eigenvalues: $21+3=24$.`]] }],
      ['ck', { k: 'num', q: R`Same matrix. Find $\det(A+I)$.`, a: 30, l: 'det',
        hint: R`Eigenvalues of $A+I$ are $\lambda+1$.`,
        sol: R`$2\cdot3\cdot5=30$.`,
        miss: [[9, R`$\det(A+I)\neq\det A+1$. Multiply the shifted eigenvalues $2,3,5$.`]] }]
    ]},

    { id: 'l7', lv: 2, title: 'Distinct eigenvalues are enough', goal: 'Use n distinct eigenvalues to conclude diagonalizable, and say which field the factorization lives over.', b: [
      ['p', R`Chapter 2 showed that eigenvectors for different eigenvalues are independent. So if an $n\times n$ matrix has $n$ different eigenvalues, one eigenvector from each gives $n$ independent vectors: an eigenbasis, and a diagonalization. The field matters: a <b>real</b> diagonalization needs real eigenvalues and a real $P$; over $\mathbb C$ complex ones are allowed.`],
      ['an', R`$n$ different keys open $n$ different doors. Each distinct eigenvalue is a key that is guaranteed to open a new direction, so $n$ of them open the whole house.`],
      ['rule', 'Distinct eigenvalues suffice', R`An $n\times n$ matrix with $n$ distinct eigenvalues in the field $\mathbb F$ ($\mathbb R$ or $\mathbb C$) is diagonalizable over $\mathbb F$: $P=[\mathbf v_1\cdots\mathbf v_n]$, $D=\operatorname{diag}(\lambda_1,\dots,\lambda_n)$. Independence does not mean perpendicular.`],
      ['ex', 'Real or complex?', R`Is the $90^\circ$ rotation $A=\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ diagonalizable?`, [
        R`Eigenvalues: $\lambda^2+1=0$, so $\pm i$. No real eigenvalues, so <b>not</b> diagonalizable over $\mathbb R$.`,
        R`Over $\mathbb C$ the eigenvalues $i,-i$ are distinct, so it <b>is</b> diagonalizable there.`,
        R`Eigenvectors: $(1,-i)$ for $i$ and $(1,i)$ for $-i$. So $P=\begin{bmatrix} 1 & 1 \\ -i & i \end{bmatrix}$, $D=\operatorname{diag}(i,-i)$.`,
        R`Check: $A(1,-i)=(i,1)=i(1,-i)$ ✓, because $i\cdot(-i)=1$.`]],
      ['trap', R`Believing the converse, "repeated eigenvalue, so not diagonalizable". $I$ has the eigenvalue $1$ repeated $n$ times and is already diagonal. Distinct eigenvalues are sufficient, not necessary; the full test is next.`],
      ['ck', { k: 'choice', q: R`Is $A=\begin{bmatrix} 1 & 5 & 7 \\ 0 & 2 & 9 \\ 0 & 0 & 3 \end{bmatrix}$ diagonalizable over $\mathbb R$?`, o: [
        [R`Yes: it has three distinct real eigenvalues $1,2,3$`, true, R`Triangular, so the eigenvalues are the diagonal entries, and they are distinct.`],
        [R`No: it is not symmetric`, false, R`Symmetry is sufficient (chapter 4) but not necessary.`],
        [R`Cannot tell without computing $P$`, false, R`Distinct eigenvalues already guarantee an eigenbasis.`]],
        hint: R`Read the eigenvalues off the diagonal.`,
        sol: R`Eigenvalues $1,2,3$ are distinct and real, so $A$ is diagonalizable over $\mathbb R$.` }],
      ['ck', { k: 'choice', q: R`Which is true for $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$?`, o: [
        [R`Diagonalizable over $\mathbb C$ but not over $\mathbb R$`, true, R`Its eigenvalues $\pm i$ are distinct but not real.`],
        [R`Diagonalizable over $\mathbb R$`, false, R`It has no real eigenvector at all.`],
        [R`Not diagonalizable over any field`, false, R`Over $\mathbb C$ it has two distinct eigenvalues.`]],
        hint: R`Where do its eigenvalues live?`,
        sol: R`$\pm i$ are distinct complex numbers, so it is diagonalizable over $\mathbb C$ only.` }]
    ]},

    { id: 'l8', lv: 3, title: 'The general test: enough independent directions', goal: 'Decide diagonalizability by checking that the eigenspace dimensions add up to n.', b: [
      ['p', R`A diagonalization is exactly a basis of eigenvectors. Each eigenspace $E_\lambda$ can contribute at most $\dim E_\lambda$ independent vectors, and vectors from different eigenspaces are independent. So the question is simply whether the eigenspace dimensions add up to $n$.`],
      ['an', R`Picking a team of $n$ players. Each eigenvalue is a club that can lend you at most $\dim E_\lambda$ players. If the clubs together cannot supply $n$, you cannot field a team, no matter how many times a club's name appears on the list (algebraic multiplicity).`],
      ['rule', 'Existence test', R`For $A$ $n\times n$ and the field $\mathbb F$: $$A\text{ diagonalizable over }\mathbb F\iff\sum_{\lambda\in\mathbb F}\dim\operatorname{Null}(A-\lambda I)=n,$$ summing over the distinct eigenvalues in $\mathbb F$. When $p_A$ splits over $\mathbb F$, this is the same as $\dim E_\lambda=m_a(\lambda)$ for every eigenvalue.`],
      ['ex', 'Repeated, yet diagonalizable', R`Test $A=\begin{bmatrix} 1 & 2 & 0 \\ 2 & 1 & 0 \\ 0 & 0 & 3 \end{bmatrix}$ (eigenvalues $3,3,-1$ from chapter 2).`, [
        R`$A-3I=\begin{bmatrix} -2 & 2 & 0 \\ 2 & -2 & 0 \\ 0 & 0 & 0 \end{bmatrix}$ has rank $1$, so $\dim E_3=2$, basis $(1,1,0),(0,0,1)$.`,
        R`$\dim E_{-1}=1$, basis $(1,-1,0)$.`,
        R`$2+1=3=n$ ✓. Diagonalizable: $P=\begin{bmatrix} 1 & 0 & 1 \\ 1 & 0 & -1 \\ 0 & 1 & 0 \end{bmatrix}$, $D=\operatorname{diag}(3,3,-1)$.`,
        R`Contrast $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$: $\dim E_2=1\lt2$, so it is <b>not</b> diagonalizable. Such a matrix is called <b>defective</b>.`]],
      ['trap', R`Counting copies of a root instead of directions. Writing $D=\operatorname{diag}(2,2)$ for the defective matrix above is wrong: there is no second independent eigenvector to put in $P$, so $P$ would be singular.`],
      ['ck', { k: 'choice', q: R`Is $A=\begin{bmatrix} 3 & 1 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 5 \end{bmatrix}$ diagonalizable?`, o: [
        [R`No: $\dim E_3=1$ but $m_a(3)=2$`, true, R`$A-3I=\begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 2 \end{bmatrix}$ has rank 2, so $1+1=2\lt3$.`],
        [R`Yes: it is triangular`, false, R`Triangular gives the eigenvalues, not an eigenbasis.`],
        [R`Yes: its eigenvalues are real`, false, R`Real eigenvalues are necessary for a real diagonalization, not sufficient.`]],
        hint: R`Compute the rank of $A-3I$.`,
        sol: R`$\dim E_3=3-2=1$ and $\dim E_5=1$: total $2\lt3$. Not diagonalizable.` }],
      ['ck', { k: 'num', q: R`$A=\begin{bmatrix} 4 & 0 & 1 \\ 0 & 4 & 0 \\ 0 & 0 & 4 \end{bmatrix}$. Find $\dim E_4$. (Then decide: is $A$ diagonalizable?)`, a: 2, l: 'dim E₄',
        hint: R`$A-4I$ has a single nonzero entry.`,
        sol: R`$A-4I$ has rank $1$, so $\dim E_4=3-1=2\lt3=m_a(4)$. Not diagonalizable.`,
        miss: [[3, R`$A-4I$ is not the zero matrix, so not every vector is an eigenvector.`], [1, R`Rank $1$ leaves $3-1=2$ free variables.`]] }]
    ]},

    { id: 'l9', lv: 3, title: 'Deciding with a parameter', goal: 'Find every value of a parameter for which a matrix is diagonalizable.', b: [
      ['p', R`Exam favourite: "for which $a$ is this matrix diagonalizable?" Use a fixed workflow. (1) Find the eigenvalues, which may depend on the parameter. (2) Values where they are all distinct (and in your field) are automatically fine. (3) At each value where an eigenvalue repeats, compute $\operatorname{rank}(A-\lambda I)$ and compare $\dim E_\lambda$ with $m_a(\lambda)$.`],
      ['an', R`A pre-flight checklist. Most of the time the first check (distinct eigenvalues) clears the plane. Only the special cases where an eigenvalue doubles up need the detailed inspection.`],
      ['rule', 'Workflow', R`1. Eigenvalues, as functions of the parameter.<br>2. Distinct in $\mathbb F$ ⟹ diagonalizable.<br>3. For each repeated $\lambda$: diagonalizable only if $n-\operatorname{rank}(A-\lambda I)=m_a(\lambda)$.<br>4. Complex eigenvalues ⟹ not diagonalizable over $\mathbb R$.`],
      ['ex', 'One parameter', R`For which $a$ is $A=\begin{bmatrix} 2 & 0 & 0 \\ a & 2 & 0 \\ 1 & 1 & 3 \end{bmatrix}$ diagonalizable?`, [
        R`Triangular: eigenvalues $2,2,3$ for every $a$. So $\lambda=2$ always repeats with $m_a=2$.`,
        R`$A-2I=\begin{bmatrix} 0 & 0 & 0 \\ a & 0 & 0 \\ 1 & 1 & 1 \end{bmatrix}$.`,
        R`If $a\neq0$ the last two rows are independent: rank $2$, $\dim E_2=1\lt2$. Not diagonalizable.`,
        R`If $a=0$: rank $1$, $\dim E_2=2$ ✓. Diagonalizable exactly when $a=0$.`]],
      ['trap', R`Stopping at step 1 and saying "repeated eigenvalue, so never diagonalizable". The parameter can make the off-diagonal entries vanish and rescue the eigenbasis, as at $a=0$ above.`],
      ['ck', { k: 'num', q: R`For which value of $c$ is $\begin{bmatrix} c & 1 \\ 0 & 3 \end{bmatrix}$ <b>not</b> diagonalizable?`, a: 3, l: 'c',
        hint: R`Eigenvalues are $c$ and $3$. When do they collide, and what happens then?`,
        sol: R`For $c\neq3$ the eigenvalues are distinct: fine. For $c=3$, $A-3I=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ has rank 1, so $\dim E_3=1\lt2$. Only $c=3$ fails.`,
        miss: [[1, R`The $1$ is an off-diagonal entry. The eigenvalues are $c$ and $3$; trouble only comes when they are equal.`], [0, R`At $c=0$ the eigenvalues $0$ and $3$ are distinct, so it is diagonalizable.`]] }],
      ['ck', { k: 'choice', q: R`When is $\begin{bmatrix} 5 & 0 \\ k & 5 \end{bmatrix}$ diagonalizable?`, o: [
        [R`Exactly when $k=0$`, true, R`For $k\neq0$ it is a shear with one eigen-line.`],
        [R`For every $k$`, false, R`At $k=1$, $A-5I$ has rank 1, so only one eigenvector.`],
        [R`Never`, false, R`At $k=0$ it is $5I$, already diagonal.`]],
        hint: R`The eigenvalue $5$ is always double. Look at $\operatorname{rank}(A-5I)$.`,
        sol: R`$A-5I=\begin{bmatrix} 0 & 0 \\ k & 0 \end{bmatrix}$ has rank 0 only when $k=0$. So diagonalizable iff $k=0$.` }]
    ]},

    { id: 'l10', lv: 3, title: 'Many correct factorizations', goal: 'Recognise which alternative P and D are valid and what is truly fixed.', b: [
      ['p', R`A diagonalization is not unique. You may rescale any column of $P$ by a nonzero number, reorder the columns as long as $D$ is reordered the same way, and, inside an eigenspace of dimension 2 or more, use any basis at all. What cannot change: the eigenvalues with their multiplicities (so $D$ up to order) and the eigenspaces themselves.`],
      ['an', R`Laying a coordinate grid along the wood grain. You can choose where to put the tick marks (scale), which direction to call "first" (order), and, if the grain runs in a whole plane, which two lines in that plane to draw. The grain itself is fixed.`],
      ['rule', 'Freedom and invariants', R`Valid changes: $P\to P\,\operatorname{diag}(c_1,\dots,c_n)$ with all $c_j\neq0$; a simultaneous permutation of the columns of $P$ and the diagonal of $D$; a new basis within any repeated eigenspace. Fixed: the multiset of eigenvalues and each $E_\lambda$.`],
      ['ex', 'Three answers, all right', R`For $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ list three valid diagonalizations.`, [
        R`$P=\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\operatorname{diag}(5,2)$.`,
        R`Rescale column 1 by $-2$: $P=\begin{bmatrix} -2 & 1 \\ -2 & -2 \end{bmatrix}$, same $D$.`,
        R`Swap: $P=\begin{bmatrix} 1 & 1 \\ -2 & 1 \end{bmatrix}$, $D=\operatorname{diag}(2,5)$. Each satisfies $AP=PD$ ✓.`]],
      ['trap', R`Marking your answer wrong because $P$ differs from the answer key. Check $AP=PD$ and $\det P\neq0$ instead. Two different-looking $P$s can both be correct.`],
      ['ck', { k: 'choice', q: R`Which is also a valid diagonalization of $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$?`, o: [
        [R`$P=\begin{bmatrix} 2 & 1 \\ 2 & -2 \end{bmatrix}$, $D=\operatorname{diag}(5,2)$`, true, R`Column 1 is $2(1,1)$, still an eigenvector for $5$.`],
        [R`$P=\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\operatorname{diag}(2,5)$`, false, R`Columns kept, diagonal swapped: mismatched.`],
        [R`$P=\begin{bmatrix} 1 & 2 \\ 1 & 2 \end{bmatrix}$, $D=\operatorname{diag}(5,5)$`, false, R`$P$ is singular and $5$ is not a double eigenvalue.`]],
        hint: R`Rescaling columns is allowed; mismatching is not.`,
        sol: R`The one with columns $(2,2)$ and $(1,-2)$: a rescaled eigenvector, still paired with the correct eigenvalue.` }],
      ['ck', { k: 'num', q: R`A $3\times3$ matrix has distinct eigenvalues $1,2,3$. How many different diagonal matrices $D$ can appear in its diagonalizations?`, a: 6, l: 'count',
        hint: R`$D$ is fixed up to the order of its diagonal.`,
        sol: R`Any ordering of $1,2,3$: $3!=6$.`,
        miss: [[1, R`The order of the diagonal is free, so there are several.`], [3, R`Count orderings of three items: $3\cdot2\cdot1$.`]] }]
    ]},

    { id: 'l11', lv: 3, title: 'Similar matrices share a spectrum', goal: 'Use similarity invariants to compare matrices, and know their limits.', b: [
      ['p', R`Two matrices are <b>similar</b> if $B=S^{-1}AS$ for some invertible $S$: they are the same transformation written in two different bases. Diagonalizable means "similar to a diagonal matrix". Similar matrices share the characteristic polynomial (chapter 2), hence the eigenvalues with multiplicity, the trace and the determinant, and also the rank and every $\dim E_\lambda$.`],
      ['an', R`The same person photographed in different outfits. Height and weight (trace, determinant, eigenvalues) do not depend on the outfit (the basis). But two people of the same height and weight are not necessarily the same person.`],
      ['rule', 'Similarity', R`If $B=S^{-1}AS$: same $p_A$, eigenvalues, $\operatorname{tr}$, $\det$, rank and $\dim E_\lambda$. Two <b>diagonalizable</b> matrices with the same eigenvalues (with multiplicity) are similar, since both are similar to the same $D$.`],
      ['ex', 'Similar or not?', R`Is $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ similar to $B=\begin{bmatrix} 5 & 0 \\ 3 & 2 \end{bmatrix}$? Is $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ similar to $2I$?`, [
        R`$A$ has eigenvalues $5,2$. $B$ is triangular with eigenvalues $5,2$.`,
        R`Both have distinct eigenvalues, so both are diagonalizable and similar to $\operatorname{diag}(5,2)$. Hence $A$ and $B$ are similar ✓.`,
        R`$\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ and $2I$ share eigenvalues $2,2$, but $S^{-1}(2I)S=2I$ for every $S$: $2I$ is similar only to itself. Not similar.`]],
      ['trap', R`Concluding similarity from matching trace, determinant or eigenvalues alone. Those are necessary checks; they prove "not similar" when they fail, but they prove "similar" only when both matrices are diagonalizable.`],
      ['ck', { k: 'choice', q: R`Can $\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ be similar to $\begin{bmatrix} 5 & 0 \\ 0 & 1 \end{bmatrix}$?`, o: [
        [R`No: the traces differ ($5$ vs $6$)`, true, R`Similar matrices have equal traces.`],
        [R`Yes: both have a $5$ somewhere`, false, R`Entries are not invariants; trace and eigenvalues are.`],
        [R`Cannot tell without finding $S$`, false, R`A mismatched invariant already rules it out.`]],
        hint: R`Compare traces.`,
        sol: R`$\operatorname{tr}=5$ versus $6$. Similar matrices share the trace, so they are not similar.` }],
      ['ck', { k: 'choice', q: R`Is $\begin{bmatrix} 3 & 1 \\ 0 & 3 \end{bmatrix}$ similar to $3I$?`, o: [
        [R`No`, true, R`$S^{-1}(3I)S=3I$ always, and the given matrix is not $3I$.`],
        [R`Yes, they have the same eigenvalues`, false, R`Same eigenvalues is not enough when one matrix is not diagonalizable.`]],
        hint: R`What is $S^{-1}(3I)S$?`,
        sol: R`$3I$ is similar only to itself, so no.` }]
    ]},

    { id: 'l12', lv: 4, title: 'Recurrences in closed form: Fibonacci', goal: 'Solve a linear recurrence by diagonalizing its matrix.', b: [
      ['p', R`The Fibonacci numbers $0,1,1,2,3,5,8,\dots$ obey $F_{k+1}=F_k+F_{k-1}$. Stack two neighbours into a vector $\mathbf u_k=(F_{k+1},F_k)$. Then $\mathbf u_k=A\mathbf u_{k-1}$ with $A=\begin{bmatrix} 1 & 1 \\ 1 & 0 \end{bmatrix}$, so $\mathbf u_k=A^k\mathbf u_0$ with $\mathbf u_0=(1,0)$. Diagonalizing $A$ turns $A^k$ into a formula.`],
      ['an', R`Compound interest with two accounts that feed each other. Each eigenvector is a mix of the two accounts that grows at its own fixed rate. Write the starting money as a mix of those, and every future balance is just each part times its rate to the power $k$.`],
      ['rule', 'Binet’s formula', R`$A$ has $\lambda^2-\lambda-1=0$, so $\varphi=\tfrac{1+\sqrt5}2$ and $\psi=\tfrac{1-\sqrt5}2$, with eigenvectors $(\varphi,1)$ and $(\psi,1)$. Then $$F_k=\frac{\varphi^k-\psi^k}{\sqrt5}.$$ Since $|\psi|\lt1$, $F_k$ is the integer nearest to $\varphi^k/\sqrt5$ and $F_{k+1}/F_k\to\varphi$.`],
      ['viz', 'powers2d', 'Fibonacci preset: here the vector is (Fₖ, Fₖ₊₁), so the matrix is written the other way round. Step k up: the points rush along the green eigen-line of φ ≈ 1.618 and the length ratio tends to φ.', { m: [0, 1, 1, 1], x: [0, 1], k: 5 }],
      ['ex', 'Derive the formula', R`Diagonalize and expand $\mathbf u_0=(1,0)$.`, [
        R`Eigenvectors: $A(\lambda,1)=(\lambda+1,\lambda)$, which is $\lambda(\lambda,1)$ exactly when $\lambda^2=\lambda+1$ ✓.`,
        R`Coordinates of $\mathbf u_0$: $(1,0)=\tfrac1{\sqrt5}\big[(\varphi,1)-(\psi,1)\big]$, because $\varphi-\psi=\sqrt5$ and $1-1=0$.`,
        R`Apply $A^k$: $\mathbf u_k=\tfrac1{\sqrt5}\big[\varphi^k(\varphi,1)-\psi^k(\psi,1)\big]$.`,
        R`The second entry is $F_k=\tfrac{\varphi^k-\psi^k}{\sqrt5}$. Check $k=2$: $\varphi^2-\psi^2=(\varphi-\psi)(\varphi+\psi)=\sqrt5\cdot1$, so $F_2=1$ ✓.`]],
      ['trap', R`Off-by-one errors in the state vector. Decide once whether $\mathbf u_k=(F_{k+1},F_k)$ or $(F_k,F_{k+1})$, and match $\mathbf u_0$ and the matrix to that choice. The eigenvalues do not change, but the coefficients do.`],
      ['ck', { k: 'num', q: R`Use the formula (round $\varphi^k/\sqrt5$) or the recurrence to find $F_{12}$.`, a: 144, l: 'F₁₂',
        hint: R`$F_{10}=55$, $F_{11}=89$.`,
        sol: R`$F_{12}=55+89=144$. The formula agrees: $\varphi^{12}/\sqrt5\approx321.997/2.236\approx144.0$.`,
        miss: [[89, R`$89=F_{11}$. Add one more step.`], [233, R`$233=F_{13}$: you went one step too far.`]] }],
      ['ck', { k: 'num', q: R`What does $F_{k+1}/F_k$ approach as $k\to\infty$? (Exact form or 3 decimals.)`, a: (1 + Math.sqrt(5)) / 2, l: 'limit',
        hint: R`The bigger eigenvalue wins.`,
        sol: R`$\psi^k\to0$, so $F_{k+1}/F_k\to\varphi=\tfrac{1+\sqrt5}2\approx1.618$.`,
        miss: [[(1 - Math.sqrt(5)) / 2, R`That is $\psi$, the eigenvalue that dies out.`]] }]
    ]},

    { id: 'l13', lv: 4, title: 'Cayley–Hamilton and the minimal polynomial', goal: 'Use p_A(A) = 0 to compute powers and inverses, and test diagonalizability with the minimal polynomial.', b: [
      ['p', R`For a diagonalizable $A$: $p_A(A)=Pp_A(D)P^{-1}$ and $p_A(\lambda_i)=0$ for every eigenvalue, so $p_A(A)=0$. The <b>Cayley–Hamilton theorem</b> says this is true for every square matrix. For a $2\times2$ matrix it reads $A^2=TA-DI$, so every power of $A$ is a combination of $A$ and $I$, and $A^{-1}=\tfrac1D(TI-A)$.`],
      ['p', R`The <b>minimal polynomial</b> $m_A$ is the monic polynomial of lowest degree with $m_A(A)=0$. It divides $p_A$ and has the same roots. Its shape decides diagonalizability.`],
      ['rule', 'Two theorems', R`<b>Cayley–Hamilton:</b> $p_A(A)=0$ for every square $A$.<br><b>Minimal polynomial test:</b> $A$ is diagonalizable over $\mathbb F$ $\iff$ $m_A$ is a product of <b>distinct</b> linear factors over $\mathbb F$. Example: $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}-2I\neq0$ but its square is $0$, so $m_A=(t-2)^2$: not diagonalizable.`],
      ['ex', 'Inverse with no row reduction', R`Use Cayley–Hamilton on $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$ ($T=7$, $D=10$).`, [
        R`$A^2-7A+10I=0$ (verified in lesson 6).`,
        R`Rearrange: $A(7I-A)=10I$, so $A^{-1}=\tfrac1{10}(7I-A)$.`,
        R`$7I-A=\begin{bmatrix} 3 & -1 \\ -2 & 4 \end{bmatrix}$, giving $A^{-1}=\tfrac1{10}\begin{bmatrix} 3 & -1 \\ -2 & 4 \end{bmatrix}$, the same as lesson 5 ✓.`]],
      ['trap', R`The fake proof "substitute $\lambda=A$ into $\det(\lambda I-A)$ to get $\det(A-A)=0$". Inside the determinant $\lambda$ multiplies $I$ entry by entry, and the result is a number, while $p_A(A)$ is a matrix. The real proof needs more work (for example the density argument in the practice set).`],
      ['ck', { k: 'num', q: R`For $A=\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ ($T=5$, $D=-2$), Cayley–Hamilton gives $A^2=5A+2I$, hence $A^3=27A+10I$. Find the top-left entry of $A^3$.`, a: 37, l: '(A³)₁₁',
        hint: R`Top-left of $27A+10I$ is $27\cdot1+10$.`,
        sol: R`$27+10=37$. Direct check: $A^2=\begin{bmatrix} 7 & 10 \\ 15 & 22 \end{bmatrix}$ and $(A^3)_{11}=7\cdot1+10\cdot3=37$ ✓.`,
        miss: [[1, R`$1^3=1$ cubes the entry; matrix powers mix entries.`], [27, R`Do not forget the $10I$ term.`]] }],
      ['ck', { k: 'choice', q: R`A diagonalizable matrix has eigenvalues $2,2,5$. What is its minimal polynomial?`, o: [
        [R`$(t-2)(t-5)$`, true, R`Distinct linear factors, one for each distinct eigenvalue.`],
        [R`$(t-2)^2(t-5)$`, false, R`That is $p_A$. For a diagonalizable matrix the repeated factor is not needed: $(A-2I)(A-5I)=P(D-2I)(D-5I)P^{-1}=0$.`],
        [R`$(t-5)$`, false, R`$A-5I\neq0$ since $2$ is an eigenvalue.`]],
        hint: R`Check $(A-2I)(A-5I)$ through $P$ and $D$.`,
        sol: R`$(D-2I)(D-5I)=0$ entry by entry, so $m_A=(t-2)(t-5)$.` }]
    ]}
  ],
  practice: [
    [1, R`Diagonalize $A=\begin{bmatrix} 6 & 2 \\ 2 & 3 \end{bmatrix}$ and verify $AP=PD$.`, R`Eigenvalues $7$ and $2$ (chapter 2 practice).`, R`$P=\begin{bmatrix} 2 & 1 \\ 1 & -2 \end{bmatrix}$, $D=\operatorname{diag}(7,2)$.<br>$AP$: $A(2,1)=(14,7)$, $A(1,-2)=(2,-4)$, so $AP=\begin{bmatrix} 14 & 2 \\ 7 & -4 \end{bmatrix}$. $PD=\begin{bmatrix} 14 & 2 \\ 7 & -4 \end{bmatrix}$ ✓. $\det P=-5\neq0$.`],
    [1, R`$A=PDP^{-1}$ with $D=\operatorname{diag}(2,-1)$. Find $\operatorname{tr}A$, $\det A$, the eigenvalues of $A^2$, and whether $A$ is invertible.`, R`Read everything from $D$.`, R`$\operatorname{tr}A=1$, $\det A=-2$, $A^2$ has eigenvalues $4$ and $1$, and $A$ is invertible because neither eigenvalue is $0$.`],
    [2, R`Using $A^k=PD^kP^{-1}$, compute $A^5$ for $A=\begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$.`, R`Use the general formula from lesson 4 with $5^5=3125$, $2^5=32$.`, R`$A^5=\tfrac13\begin{bmatrix} 6250+32 & 3125-32 \\ 6250-64 & 3125+64 \end{bmatrix}=\begin{bmatrix} 2094 & 1031 \\ 2062 & 1063 \end{bmatrix}$. Check: trace $3157=5^5+2^5$ ✓.`],
    [2, R`Decide whether each is diagonalizable over $\mathbb R$: (a) $\begin{bmatrix} 1 & 1 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 2 \end{bmatrix}$, (b) $\begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 1 & 0 & 3 \end{bmatrix}$, (c) $\begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$.`, R`Eigenvalues first, then ranks for the repeated ones.`, R`(a) Eigenvalues $1,1,2$; $A-I$ has rank $2$, so $\dim E_1=1\lt2$: no.<br>(b) Eigenvalues $2,2,3$; $A-2I=\begin{bmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \\ 1 & 0 & 1 \end{bmatrix}$ has rank $1$, so $\dim E_2=2$: yes.<br>(c) $\lambda^2+1=0$: eigenvalues $\pm i$, not real: no over $\mathbb R$ (yes over $\mathbb C$).`],
    [2, R`Find the matrix with eigenvectors $(1,2)$ for $\lambda=2$ and $(1,3)$ for $\lambda=-1$.`, R`Compute $PDP^{-1}$ with $P=\begin{bmatrix} 1 & 1 \\ 2 & 3 \end{bmatrix}$.`, R`$\det P=1$, $P^{-1}=\begin{bmatrix} 3 & -1 \\ -2 & 1 \end{bmatrix}$, $PD=\begin{bmatrix} 2 & -1 \\ 4 & -3 \end{bmatrix}$.<br>$A=PDP^{-1}=\begin{bmatrix} 8 & -3 \\ 18 & -7 \end{bmatrix}$. Check: $A(1,2)=(2,4)$ ✓, $A(1,3)=(-1,-3)$ ✓, trace $1$ ✓, det $-2$ ✓.`],
    [3, R`Find all $a,b$ for which $A=\begin{bmatrix} 1 & a & 0 \\ 0 & 1 & b \\ 0 & 0 & 2 \end{bmatrix}$ is diagonalizable.`, R`Eigenvalues $1,1,2$. Compute $\operatorname{rank}(A-I)$ in the cases $a=0$ and $a\neq0$.`, R`$A-I=\begin{bmatrix} 0 & a & 0 \\ 0 & 0 & b \\ 0 & 0 & 1 \end{bmatrix}$.<br>If $a\neq0$, rows $(0,a,0)$ and $(0,0,1)$ are independent: rank $2$, $\dim E_1=1\lt2$. Not diagonalizable.<br>If $a=0$, every row is a multiple of $(0,0,1)$: rank $1$, $\dim E_1=2$ ✓.<br>Answer: diagonalizable exactly when $a=0$, for any $b$.`],
    [3, R`Find a matrix $B$ with $B^2=A=\begin{bmatrix} 5 & 4 \\ 4 & 5 \end{bmatrix}$. How many such $B$ share $A$'s eigenvectors?`, R`Diagonalize $A$ and take square roots on the diagonal.`, R`$A$ has eigenpairs $(9,(1,1))$ and $(1,(1,-1))$. Take $B=P\operatorname{diag}(3,1)P^{-1}=\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Check: $B^2=\begin{bmatrix} 5 & 4 \\ 4 & 5 \end{bmatrix}$ ✓.<br>With the same eigenvectors the diagonal can be $(\pm3,\pm1)$: four square roots, $\pm\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ and $\pm\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$.`],
    [3, R`Let $A=\begin{bmatrix} 0.9 & 0.2 \\ 0.1 & 0.8 \end{bmatrix}$. Find $\lim_{k\to\infty}A^k$.`, R`Eigenvalues $1$ and $0.7$. Diagonalize; $0.7^k\to0$.`, R`$T=1.7$, $D=0.7$: eigenvalues $1$ and $0.7$, eigenvectors $(2,1)$ and $(1,-1)$.<br>$P=\begin{bmatrix} 2 & 1 \\ 1 & -1 \end{bmatrix}$, $P^{-1}=\tfrac13\begin{bmatrix} 1 & 1 \\ 1 & -2 \end{bmatrix}$.<br>$A^k\to P\operatorname{diag}(1,0)P^{-1}=\tfrac13\begin{bmatrix} 2 & 2 \\ 1 & 1 \end{bmatrix}$. Every column is the long-run distribution $(\tfrac23,\tfrac13)$ (chapter 5).`],
    [4, R`Prove that a diagonalizable matrix with $A^k=0$ must be the zero matrix. Deduce that $\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ is not diagonalizable.`, R`What can the eigenvalues be?`, R`$A^k=0$ forces every eigenvalue to be $0$ (chapter 1), so $D=0$ and $A=P\,0\,P^{-1}=0$.<br>$N=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ satisfies $N^2=0$ but $N\neq0$, so it cannot be diagonalizable.`],
    [4, R`Let $A$ have $n$ distinct eigenvalues and let $AB=BA$. Prove that every eigenvector of $A$ is an eigenvector of $B$, so one $P$ diagonalizes both.`, R`Show $B\mathbf v$ lies in the same eigenspace as $\mathbf v$, and use that it is a line.`, R`If $A\mathbf v=\lambda\mathbf v$ then $A(B\mathbf v)=BA\mathbf v=\lambda B\mathbf v$, so $B\mathbf v\in E_\lambda$. With distinct eigenvalues each $E_\lambda$ is a line, so $B\mathbf v=\mu\mathbf v$ for some $\mu$. Thus the eigenbasis $P$ of $A$ is an eigenbasis of $B$: $A=PD_AP^{-1}$, $B=PD_BP^{-1}$. (More generally, commuting diagonalizable matrices are simultaneously diagonalizable. This is why quantum observables that commute can be measured together.)`],
    [4, R`Solve $a_{k+1}=5a_k-6a_{k-1}$ with $a_0=0$, $a_1=1$ in closed form.`, R`Matrix $\begin{bmatrix} 5 & -6 \\ 1 & 0 \end{bmatrix}$ acting on $(a_k,a_{k-1})$; its eigenvalues are the roots of $\lambda^2-5\lambda+6$.`, R`Eigenvalues $3$ and $2$, so $a_k=\alpha3^k+\beta2^k$. From $a_0=0$: $\alpha+\beta=0$. From $a_1=1$: $3\alpha+2\beta=1$. So $\alpha=1$, $\beta=-1$ and $a_k=3^k-2^k$.<br>Check: $a_2=5$ and $9-4=5$ ✓; $a_3=25-6=19$ and $27-8=19$ ✓.`],
    [4, R`Prove Cayley–Hamilton for diagonalizable matrices. Then sketch why it holds for all complex matrices, using the fact that matrices with $n$ distinct eigenvalues are dense (any matrix is a limit of such matrices).`, R`$p_A(A)=Pp_A(D)P^{-1}$. For the general case, both sides of $p_A(A)=0$ depend continuously on the entries of $A$.`, R`Diagonalizable: $p_A(D)=\operatorname{diag}(p_A(\lambda_1),\dots,p_A(\lambda_n))=0$, so $p_A(A)=0$.<br>General: perturb $A$ slightly to $A_\varepsilon$ with distinct eigenvalues (possible because the discriminant of $p_A$ is a nonzero polynomial in the entries). Then $A_\varepsilon$ is diagonalizable, so $p_{A_\varepsilon}(A_\varepsilon)=0$. The entries of $p_{A_\varepsilon}(A_\varepsilon)$ are polynomials in the entries of $A_\varepsilon$, hence continuous; letting $\varepsilon\to0$ gives $p_A(A)=0$.`]
  ]
});
}
