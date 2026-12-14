{
COURSE.push({
  id: 'c5', num: '5', title: 'Matrix calculus',
  blurb: 'Gradients with respect to vectors and matrices: shapes and layouts, the differential method, quadratic forms, least squares, norms and subgradients, traces and outer products, log-determinants, and the backpropagation formulas used to train networks.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Shapes first: rows, columns and layouts', goal: 'Predict the shape of any derivative before computing it.', b: [
      ['p', R`Matrix calculus is mostly bookkeeping. This course uses one convention throughout (<b>numerator layout</b>): the Jacobian of $F:\mathbb R^n\to\mathbb R^m$ is $m\times n$, the derivative of a scalar is a <i>row</i>, and its gradient is the matching <i>column</i>. The gradient of a scalar with respect to a matrix has the same shape as that matrix.`],
      ['an', R`Checking units in physics. If an answer for a speed comes out in kilograms, it is wrong before you look further. Shapes play the same role here.`],
      ['rule', 'Derivative action and shapes', R`$$F:\mathbb R^n\to\mathbb R^m,\quad J_F\in\mathbb R^{m\times n},\quad DF(x)[h]=J_F(x)h,\qquad Df=\nabla f^{\mathsf T}.$$ For scalar $f$ of a matrix $X\in\mathbb R^{p\times q}$: $\nabla_Xf\in\mathbb R^{p\times q}$. Differentiability means the remainder divided by $\|h\|$ tends to $0$.`],
      ['ex', 'A linear function', R`$f(x)=a^{\mathsf T}x$ with $a,x\in\mathbb R^3$.`, [
        R`$Df=a^{\mathsf T}$, a $1\times3$ row. $\nabla f=a$, a $3\times1$ column.`,
        R`$Df[h]=a^{\mathsf T}h$: feed in a step, get the change.`]],
      ['trap', R`Mixing layouts. Some references use <b>denominator layout</b>, where every Jacobian is transposed and products appear in reverse order. Either is fine; mixing them gives nonsense. Translate fully before copying a formula.`],
      ['ck', { k: 'choice', q: R`$f$ is a scalar and $W$ is $4\times3$. What is the shape of $\nabla_Wf$?`, o: [
        [R`$4\times3$`, true, R`A gradient has the shape of the variable.`],
        [R`$3\times4$`, false, R`That is its transpose: the derivative's layout, not the gradient's.`],
        [R`$12\times1$`, false, R`Only if you vectorize $W$; then you must say so.`]],
        hint: R`Gradient shape = variable shape.`, sol: R`$\nabla_Wf$ has one entry per entry of $W$, arranged the same way: $4\times3$.` }],
      ['ck', { k: 'num', q: R`How many entries does the Jacobian of $F:\mathbb R^3\to\mathbb R^2$ have?`, a: 6, l: 'entries',
        hint: R`$m\times n$.`,
        sol: R`$2\times3=6$.`,
        miss: [[5, R`Multiply the dimensions, do not add them.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The first vector gradients', goal: 'Differentiate linear and squared-length expressions in a vector variable.', b: [
      ['p', R`Two building blocks cover a surprising amount. The linear function $a^{\mathsf T}x$ has gradient $a$, just like $\frac{d}{dx}(ax)=a$. The squared length $x^{\mathsf T}x$ has gradient $2x$, just like $\frac{d}{dx}x^2=2x$. Constants vanish. When two vectors appear, say which one is varying.`],
      ['an', R`The vector rules are the one-variable rules wearing bold type. Check them one coordinate at a time and they reduce to school calculus.`],
      ['rule', 'Basic gradients', R`$$\nabla_x(a^{\mathsf T}x)=a,\qquad\nabla_x(x^{\mathsf T}x)=2x.$$ $$f(w,x)=\alpha w^{\mathsf T}x+\beta w^{\mathsf T}w+\gamma:\qquad\nabla_wf=\alpha x+2\beta w,\qquad\nabla_xf=\alpha w.$$ $\alpha,\beta,\gamma$ are constants; hold the other vector fixed.`],
      ['ex', 'Prove one rule by coordinates', R`Show $\nabla(x^{\mathsf T}x)=2x$.`, [
        R`$x^{\mathsf T}x=\sum_jx_j^2$.`,
        R`$\frac{\partial}{\partial x_i}\sum_jx_j^2=2x_i$: only the $j=i$ term depends on $x_i$.`,
        R`Stacking the entries: $\nabla(x^{\mathsf T}x)=2x$ ✓.`]],
      ['trap', R`Answering $x$ for $\nabla_x(w^{\mathsf T}x)$. The varying vector is $x$; the coefficient that multiplies it is $w$.`],
      ['ck', { k: 'vec', q: R`$f=2w^{\mathsf T}x+w^{\mathsf T}w$. Find $\nabla_wf$ at $w=(1,1)$, $x=(3,-1)$.`, a: [8, 0],
        hint: R`$\alpha=2$, $\beta=1$: $\nabla_wf=2x+2w$.`,
        sol: R`$2(3,-1)+2(1,1)=(8,0)$.`,
        miss: [[[2, 2], R`That is $\nabla_xf=2w$. Here $w$ varies.`], [[7, -1], R`$w^{\mathsf T}w$ contributes $2w$, not $w$.`]] }],
      ['ck', { k: 'vec', q: R`Same $f$ and point: find $\nabla_xf$.`, a: [2, 2],
        hint: R`Only $2w^{\mathsf T}x$ depends on $x$.`,
        sol: R`$\nabla_xf=2w=(2,2)$.`,
        miss: [[[8, 0], R`That is $\nabla_wf$.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The differential method', goal: 'Find derivatives of matrix expressions by perturbing the input and keeping first-order terms.', b: [
      ['p', R`The most reliable technique: replace $X$ by $X+H$, expand, and keep only the terms linear in $H$. That linear part is $DF(X)[H]$. Matrix products do not commute, so each factor that contains $X$ contributes its own term, in its own position.`],
      ['an', R`Nudge and watch. Push the input by a hair and record only the response that is proportional to the push; anything proportional to the push squared is too small to matter.`],
      ['rule', 'Product rule for matrices', R`$$F(X)=X^{\mathsf T}X:\qquad DF(X)[H]=H^{\mathsf T}X+X^{\mathsf T}H.$$ $X,H$ are $m\times n$, the output is $n\times n$. The dropped exact term is $H^{\mathsf T}H$. Do not merge the two linear terms into $2X^{\mathsf T}H$ unless they really are equal.`],
      ['ex', 'A non-symmetric quadratic form', R`Find $\nabla(x^{\mathsf T}Ax)$ for any square $A$.`, [
        R`$(x+h)^{\mathsf T}A(x+h)=x^{\mathsf T}Ax+h^{\mathsf T}Ax+x^{\mathsf T}Ah+h^{\mathsf T}Ah$.`,
        R`Linear part: $h^{\mathsf T}Ax+x^{\mathsf T}Ah$. The first is a scalar, so it equals its transpose $x^{\mathsf T}A^{\mathsf T}h$.`,
        R`Linear part $=x^{\mathsf T}(A+A^{\mathsf T})h=\left((A+A^{\mathsf T})x\right)^{\mathsf T}h$, so $\nabla=(A+A^{\mathsf T})x$.`]],
      ['trap', R`Writing $D(X^{\mathsf T}X)[H]=2X^{\mathsf T}H$. The terms $H^{\mathsf T}X$ and $X^{\mathsf T}H$ are transposes of each other, not equal in general.`],
      ['ck', { k: 'choice', q: R`For square $X$, what is $D(X^2)[H]$?`, o: [
        [R`$HX+XH$`, true, R`$(X+H)^2=X^2+HX+XH+H^2$.`],
        [R`$2XH$`, false, R`Only if $X$ and $H$ commute.`],
        [R`$2HX$`, false, R`Same problem: matrix products do not commute.`]],
        hint: R`Expand $(X+H)(X+H)$ without swapping factors.`, sol: R`$(X+H)^2-X^2=HX+XH+H^2$; the linear part is $HX+XH$.` }],
      ['ck', { k: 'num', q: R`$F(X)=X^{\mathsf T}X$ with $X=\begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$, $H=\begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$. Find the $(2,2)$ entry of $DF(X)[H]$.`, a: 4, l: 'entry',
        hint: R`Compute $H^{\mathsf T}X$ and $X^{\mathsf T}H$ separately.`,
        sol: R`$H^{\mathsf T}X=\begin{bmatrix} 0 & 0 \\ 1 & 2 \end{bmatrix}$, $X^{\mathsf T}H=\begin{bmatrix} 0 & 1 \\ 0 & 2 \end{bmatrix}$. Sum $\begin{bmatrix} 0 & 1 \\ 1 & 4 \end{bmatrix}$: entry $4$.`,
        miss: [[5, R`$5$ includes the second-order term $H^{\mathsf T}H$, which the derivative drops.`], [2, R`Add both terms.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Gradients of quadratic forms', goal: 'Differentiate general and symmetric quadratic forms and find their stationary point.', b: [
      ['p', R`Quadratic forms are the most common objects in optimization: every smooth function looks like one near a minimum. For a general square $N$, $\nabla(x^{\mathsf T}Nx)=(N+N^{\mathsf T})x$. With a symmetric $H$ and the conventional $\frac12$, the gradient of $\frac12x^{\mathsf T}Hx+b^{\mathsf T}x+c$ is simply $Hx+b$, and its Hessian is $H$.`],
      ['an', R`The one-variable model $\frac12hx^2+bx+c$ has derivative $hx+b$. The $\frac12$ is there to cancel the $2$.`],
      ['rule', 'General and affine quadratics', R`$$\nabla_x(x^{\mathsf T}Nx)=(N+N^{\mathsf T})x,\qquad\nabla_x\left(\tfrac12x^{\mathsf T}Hx+b^{\mathsf T}x+c\right)=\tfrac12(H+H^{\mathsf T})x+b.$$ Symmetric: $2Nx$ and $Hx+b$. If the matrix itself depends on $x$, extra product-rule terms appear.`],
      ['ex', 'A non-symmetric matrix', R`$N=\begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}$, $x=(1,1)$.`, [
        R`$N+N^{\mathsf T}=\begin{bmatrix} 2 & 2 \\ 2 & 6 \end{bmatrix}$, so $\nabla=(4,8)$.`,
        R`Check: $x^{\mathsf T}Nx=x_1^2+2x_1x_2+3x_2^2$ has gradient $(2x_1+2x_2,\ 2x_1+6x_2)=(4,8)$ ✓.`,
        R`The tempting $2Nx=(6,6)$ is wrong because $N$ is not symmetric.`]],
      ['trap', R`Using $2Nx$ for a non-symmetric $N$. Only the symmetric part $\frac12(N+N^{\mathsf T})$ of $N$ affects $x^{\mathsf T}Nx$.`],
      ['ck', { k: 'vec', q: R`$H=\begin{bmatrix} 2 & 1 \\ 1 & 4 \end{bmatrix}$, $b=(1,-1)$. Find $\nabla\left(\frac12x^{\mathsf T}Hx+b^{\mathsf T}x\right)$ at $x=(1,0)$.`, a: [3, 0],
        hint: R`$Hx+b$.`,
        sol: R`$Hx=(2,1)$; plus $b$: $(3,0)$.`,
        miss: [[[5, 1], R`With the $\frac12$, the gradient is $Hx+b$, not $2Hx+b$.`]] }],
      ['ck', { k: 'vec', q: R`Same $H$ and $b$: find the stationary point (where $Hx+b=0$).`, a: [-5 / 7, 3 / 7],
        hint: R`Solve $Hx=-b=(-1,1)$; $\det H=7$.`,
        sol: R`$x=H^{-1}(-b)=\frac17\begin{bmatrix} 4 & -1 \\ -1 & 2 \end{bmatrix}\begin{bmatrix} -1 \\ 1 \end{bmatrix}=\left(-\frac57,\frac37\right)$.`,
        miss: [[[5 / 7, -3 / 7], R`Solve $Hx=-b$, not $Hx=b$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'The least-squares gradient', goal: 'Differentiate the residual loss of a linear model and connect it to the normal equations.', b: [
      ['p', R`Linear regression fits $Ax\approx c$ by minimizing $L(x)=\frac12\|Ax-c\|^2$. Write the residual $r=Ax-c$. The gradient is $A^{\mathsf T}r$: the transpose sends each residual back to the parameters that produced it. Setting it to zero gives the <b>normal equations</b> $A^{\mathsf T}Ax=A^{\mathsf T}c$.`],
      ['an', R`The residual is the list of misses. $A^{\mathsf T}$ is the return path: it tells each parameter how much it contributed to each miss, and adds those up.`],
      ['rule', 'Residual losses', R`$$L(x)=\tfrac12\|Ax-c\|_2^2:\qquad\nabla_xL=A^{\mathsf T}(Ax-c),\qquad DL(x)[h]=(Ax-c)^{\mathsf T}Ah.$$ $$L(x)=\beta\|\alpha Ax-c\|_2^2:\qquad\nabla_xL=2\beta\alpha A^{\mathsf T}(\alpha Ax-c).$$ $A$ is a fixed $m\times n$ matrix; no rank assumption is needed for the derivative.`],
      ['ex', 'Gradient of a line fit', R`$A=\begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $c=(1,2,2)$, at $x=(0,1)$ (intercept $0$, slope $1$).`, [
        R`$Ax=(0,1,2)$, residual $r=(-1,-1,0)$.`,
        R`$A^{\mathsf T}r=(-1-1+0,\ 0-1+0)=(-2,-1)$.`,
        R`Both entries negative: increase the intercept and the slope to reduce the loss.`]],
      ['trap', R`Dropping factors. Without the $\frac12$ the gradient is $2A^{\mathsf T}r$; with an inner scale $\alpha$ you get a second factor $\alpha$ from the chain rule.`],
      ['ck', { k: 'vec', q: R`Same $A$ and $c$. Find $\nabla L$ at $x=(1,0)$.`, a: [-2, -3],
        hint: R`$Ax=(1,1,1)$.`,
        sol: R`$r=(0,-1,-1)$, $A^{\mathsf T}r=(0-1-1,\ 0-1-2)=(-2,-3)$.`,
        miss: [[[2, 3], R`Residual is $Ax-c$, not $c-Ax$.`]] }],
      ['ck', { k: 'vec', q: R`$L=3\|2x-c\|^2$ with $c=(1,0)$ ($A=I$, $\alpha=2$, $\beta=3$). Find $\nabla L$ at $x=(1,1)$.`, a: [12, 24],
        hint: R`$2\beta\alpha(\alpha x-c)$.`,
        sol: R`$2\cdot3\cdot2\cdot((2,2)-(1,0))=12(1,2)=(12,24)$.`,
        miss: [[[6, 12], R`The inner scale $\alpha=2$ gives a second factor of $2$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Norms and outer scalar functions', goal: 'Differentiate Euclidean and L1 norms and compositions with roots and absolute values, noting where they fail.', b: [
      ['p', R`The squared norm is smooth everywhere. The plain Euclidean norm $\|w\|$ is a cone: smooth except at its tip $w=0$, with gradient the unit vector $w/\|w\|$. The L1 norm $\sum|w_i|$ has creases wherever a coordinate is $0$. For any outer function $\phi$ of a scalar $q(x)$, the gradient is $\phi'(q)\nabla q$.`],
      ['an', R`The gradient of $\|w\|$ is the direction a marble rolls off a cone: straight away from the tip, always with unit steepness. At the very tip there is no single direction.`],
      ['rule', 'Norm gradients and outer functions', R`$$\nabla\|w\|_2^2=2w,\qquad\nabla\|w\|_2=\frac{w}{\|w\|_2}\ (w\ne0),\qquad\nabla\|w\|_1=\operatorname{sign}(w)\ (\text{all }w_i\ne0).$$ $$\nabla\phi(q(x))=\phi'(q(x))\nabla q(x),\quad\nabla\sqrt q=\frac{\nabla q}{2\sqrt q}\ (q>0),\quad\nabla|q|=\operatorname{sign}(q)\nabla q\ (q\ne0).$$`],
      ['ex', 'Three gradients', R`Compute $\nabla\|w\|$ at $(3,4)$, $\nabla\|w\|_1$ at $(2,-5)$, and $\nabla\sqrt{1+\|x\|^2}$.`, [
        R`$\frac{(3,4)}{5}=(0.6,0.8)$.`,
        R`$\operatorname{sign}(2,-5)=(1,-1)$.`,
        R`$q=1+\|x\|^2$, $\nabla q=2x$, so $\nabla\sqrt q=\frac{2x}{2\sqrt q}=\frac{x}{\sqrt{1+\|x\|^2}}$ (smooth everywhere since $q\ge1$).`]],
      ['trap', R`Confusing the elementwise square $w\odot w$ (a vector) with $\|w\|^2$ (a scalar). Only the scalar has a gradient in the sense here.`],
      ['ck', { k: 'vec', q: R`Find $\nabla\|w\|_2$ at $w=(1,2,2)$.`, a: [1 / 3, 2 / 3, 2 / 3],
        hint: R`$\|w\|=3$.`,
        sol: R`$\frac{(1,2,2)}{3}$.`,
        miss: [[[2, 4, 4], R`That is $\nabla\|w\|^2=2w$. The plain norm gives $w/\|w\|$.`], [[1, 2, 2], R`Divide by $\|w\|=3$.`]] }],
      ['ck', { k: 'vec', q: R`Find $\nabla|x_1-x_2|$ at $(1,3)$.`, a: [-1, 1],
        hint: R`$q=x_1-x_2=-2$, $\nabla q=(1,-1)$.`,
        sol: R`$\operatorname{sign}(-2)(1,-1)=(-1,1)$.`,
        miss: [[[1, -1], R`$q=-2\lt0$, so multiply by $\operatorname{sign}(q)=-1$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Subgradients: slopes at a corner', goal: 'Describe the set of supporting slopes of the L1 norm and solve a one-dimensional lasso problem.', b: [
      ['p', R`At a corner there is no single tangent, but there are many <b>supporting</b> lines that stay below the graph. Their slopes form the <b>subdifferential</b>. For $|w|$ at $0$ every slope in $[-1,1]$ works. A point minimizes a convex function exactly when $0$ is among its subgradients. This is how L1 regularization (the lasso) sets weights to exactly zero.`],
      ['an', R`A V-shaped valley. At the crease you can rest a straight plank at any tilt between the two walls without it cutting into the ground.`],
      ['rule', 'L1 subgradients', R`$g$ is a subgradient of $\|\cdot\|_1$ at $w$ when $\|v\|_1\ge\|w\|_1+g^{\mathsf T}(v-w)$ for every $v$:<br>$g_i=\operatorname{sign}(w_i)$ if $w_i\ne0$, and $g_i\in[-1,1]$ if $w_i=0$.<br>Powers: with $s=\|w\|_1$, $f=\alpha s^k+a^{\mathsf T}w$ has $\nabla f=\alpha ks^{k-1}\operatorname{sign}(w)+a$ where every $w_i\ne0$. $\|w\|_1^2$ is differentiable at $w=0$ but has creases elsewhere on coordinate planes.`],
      ['ex', 'Soft thresholding', R`Minimize $\frac12(w-z)^2+\lambda|w|$ with $\lambda>0$.`, [
        R`For $w\ne0$: $w-z+\lambda\operatorname{sign}(w)=0$, so $w=z-\lambda$ (needs $z>\lambda$) or $w=z+\lambda$ (needs $z\lt-\lambda$).`,
        R`At $w=0$: need $0\in-z+\lambda[-1,1]$, that is $|z|\le\lambda$.`,
        R`Answer: $w^*=\operatorname{sign}(z)\max(|z|-\lambda,0)$. With $\lambda=1$: $z=3\mapsto2$, $z=0.5\mapsto0$.`]],
      ['trap', R`Calling $0$ "the gradient" of $|w|$ at $w=0$. It is one subgradient among a whole interval; libraries pick it as a convention.`],
      ['ck', { k: 'vec', q: R`$f=\|w\|_1^2+a^{\mathsf T}w$ with $a=(1,1)$. Find $\nabla f$ at $w=(2,-1)$.`, a: [7, -5],
        hint: R`$s=3$, $k=2$: $2s\operatorname{sign}(w)+a$.`,
        sol: R`$2\cdot3\cdot(1,-1)+(1,1)=(7,-5)$.`,
        miss: [[[5, -1], R`Use $s=\|w\|_1=3$, not $\|w\|_2$ or $w$ itself.`]] }],
      ['ck', { k: 'num', q: R`Minimize $\frac12(w-0.4)^2+0.5|w|$.`, a: 0, l: 'w*',
        hint: R`Compare $|z|=0.4$ with $\lambda=0.5$.`,
        sol: R`$|z|\le\lambda$, so the soft threshold gives $w^*=0$.`,
        miss: [[-0.1, R`$z-\lambda=-0.1$ has the wrong sign for the branch $w>0$; that branch is invalid, so $w^*=0$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Matrix variables: the Frobenius product and trace', goal: 'Use the trace to read off gradients with respect to a matrix.', b: [
      ['p', R`Treat a matrix as a long list of numbers. The <b>Frobenius inner product</b> multiplies matching entries and adds them, which equals a trace. The gradient $\nabla_Xf$ is the matrix that pairs with a step $H$ to give the first-order change. So if you can write $df=\operatorname{tr}(G^{\mathsf T}dX)$, the gradient is $G$.`],
      ['an', R`Unroll the matrix into one long column, take an ordinary dot product, roll it back up. The trace is a compact way of writing that dot product.`],
      ['rule', 'Frobenius gradient and trace', R`$$\langle U,V\rangle_F=\sum_{ij}U_{ij}V_{ij}=\operatorname{tr}(U^{\mathsf T}V),\qquad Df(X)[H]=\operatorname{tr}\left((\nabla_Xf)^{\mathsf T}H\right).$$ $$\nabla_X\operatorname{tr}(Q^{\mathsf T}X)=Q,\qquad\nabla_X\operatorname{tr}(X^{\mathsf T}X)=2X.$$ Cyclic rotations are allowed: $\operatorname{tr}(ABC)=\operatorname{tr}(BCA)=\operatorname{tr}(CAB)$. Arbitrary swaps are not.`],
      ['ex', 'Gradient of tr(AX)', R`Find $\nabla_X\operatorname{tr}(AX)$.`, [
        R`Rewrite as a Frobenius product: $\operatorname{tr}(AX)=\operatorname{tr}((A^{\mathsf T})^{\mathsf T}X)$.`,
        R`By the rule with $Q=A^{\mathsf T}$: $\nabla_X=A^{\mathsf T}$.`,
        R`Check one entry: $\operatorname{tr}(AX)=\sum_{i,j}A_{ij}X_{ji}$, so $\frac{\partial}{\partial X_{ji}}=A_{ij}=(A^{\mathsf T})_{ji}$ ✓.`]],
      ['trap', R`Swapping factors inside a trace. $\operatorname{tr}(ABC)=\operatorname{tr}(CAB)$, but in general $\operatorname{tr}(ABC)\ne\operatorname{tr}(BAC)$.`],
      ['ck', { k: 'num', q: R`Compute $\langle U,V\rangle_F$ for $U=\begin{bmatrix} 1 & 0 \\ 2 & 1 \end{bmatrix}$, $V=\begin{bmatrix} 3 & 1 \\ 1 & 2 \end{bmatrix}$.`, a: 7, l: '⟨U,V⟩',
        hint: R`Multiply matching entries and add.`,
        sol: R`$1\cdot3+0\cdot1+2\cdot1+1\cdot2=7$.`,
        miss: [[5, R`That is $\operatorname{tr}(UV)$. The Frobenius product is $\operatorname{tr}(U^{\mathsf T}V)$.`]] }],
      ['ck', { k: 'choice', q: R`What is $\nabla_X\operatorname{tr}(AX)$?`, o: [
        [R`$A^{\mathsf T}$`, true, R`$\operatorname{tr}(AX)=\langle A^{\mathsf T},X\rangle_F$.`],
        [R`$A$`, false, R`That would be the gradient of $\operatorname{tr}(A^{\mathsf T}X)$.`],
        [R`$X$`, false, R`$X$ is the variable, not the coefficient.`]],
        hint: R`Write it as $\operatorname{tr}(Q^{\mathsf T}X)$.`, sol: R`$Q=A^{\mathsf T}$, so the gradient is $A^{\mathsf T}$.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Weight gradients are outer products', goal: 'Compute gradients with respect to a weight matrix as outer products of error and input.', b: [
      ['p', R`A linear layer computes $y=Wx$. Weight $W_{ij}$ connects input $j$ to output $i$, so its gradient is (sensitivity of output $i$) $\times$ (value of input $j$). Collected over all $i,j$, that is an <b>outer product</b> $\delta x^{\mathsf T}$. Every backpropagation step for a dense layer uses this.`],
      ['an', R`Blame for a connection is shared by both ends: how wrong the receiving output was, times how active the sending input was. A silent input earns no blame.`],
      ['rule', 'Outer-product gradients', R`$Z$ is $m\times n$; $p\in\mathbb R^n$, $a,c\in\mathbb R^m$ fixed:<br>$$\nabla_Z(a^{\mathsf T}Zp)=ap^{\mathsf T},\qquad\nabla_Z\tfrac12\|Zp-c\|_2^2=(Zp-c)p^{\mathsf T},\qquad\nabla_Z\beta\|\alpha Zp-c\|_2^2=2\beta\alpha(\alpha Zp-c)p^{\mathsf T}.$$ Two-sided: $E=PZR-C$, $f=\frac12\|E\|_F^2\implies\nabla_Zf=P^{\mathsf T}ER^{\mathsf T}$ (from $df=\operatorname{tr}(E^{\mathsf T}P\,dZ\,R)$).`],
      ['ex', 'One layer, one example', R`$Z=I_2$, $p=(1,2)$, $c=(0,0)$, $f=\frac12\|Zp-c\|^2$.`, [
        R`Error: $Zp-c=(1,2)$.`,
        R`$\nabla_Zf=(1,2)^{\mathsf T}(1,2)=\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.`,
        R`Shape check: $m\times1$ times $1\times n$ is $m\times n$, the shape of $Z$ ✓.`]],
      ['trap', R`Writing $p(Zp-c)^{\mathsf T}$ (the transpose: wrong shape for non-square $Z$) or the scalar $p^{\mathsf T}(Zp-c)$.`],
      ['ck', { k: 'vec', q: R`Find $\nabla_Z(a^{\mathsf T}Zp)$ with $a=(1,-1)$, $p=(2,3)$.`, a: [2, 3, -2, -3], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`$ap^{\mathsf T}$: row $i$ is $a_i\,p^{\mathsf T}$.`,
        sol: R`$ap^{\mathsf T}=\begin{bmatrix} 2 & 3 \\ -2 & -3 \end{bmatrix}$.`,
        miss: [[[2, -2, 3, -3], R`That is $pa^{\mathsf T}$, the transpose.`]] }],
      ['ck', { k: 'num', q: R`For $y=Wx$ with upstream gradient $\delta=\nabla_yL=(0.5,-1)$ and input $x=(2,4)$, what is the $(2,1)$ entry of $\nabla_WL$?`, a: -2, l: 'entry',
        hint: R`$(\nabla_WL)_{ij}=\delta_ix_j$.`,
        sol: R`$\delta_2x_1=-1\cdot2=-2$.`,
        miss: [[2, R`$\delta_2=-1$: keep its sign.`], [1, R`Entry $(2,1)$ is $\delta_2x_1$, not $\delta_1x_2$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Chain rules, layouts and tensors', goal: 'Apply the column-gradient chain rule and count the entries of derivatives between matrix spaces.', b: [
      ['p', R`For a scalar $g$ of an intermediate $F(x)$, transpose the row chain rule: $\nabla(g\circ F)=J_F^{\mathsf T}\nabla g$. When inputs or outputs are matrices, the derivative is a 4-index array (a <b>tensor</b>) with output axes first. Stacking columns ("vec") turns it into an ordinary Jacobian. Choose one stacking and keep it at every step.`],
      ['an', R`Driving on the left or the right: either rule works, as long as everyone on the road uses the same one.`],
      ['rule', 'Column gradients and named axes', R`$$\nabla(g\circ F)(x)=J_F(x)^{\mathsf T}\,\nabla g(F(x)).$$ $F:\mathbb R^{p\times q}\to\mathbb R^{r\times s}$: $T_{abij}=\frac{\partial F_{ab}}{\partial X_{ij}}$, shape $r\times s\times p\times q$, and $(DF(X)[H])_{ab}=\sum_{i,j}T_{abij}H_{ij}$. Vectorized, it is an $rs\times pq$ Jacobian.`],
      ['ex', 'A chain through a linear map', R`$g(u)=\|u\|^2$, $F(x)=Ax$. Find $\nabla(g\circ F)$.`, [
        R`$\nabla g(u)=2u$ and $J_F=A$.`,
        R`$\nabla(g\circ F)=A^{\mathsf T}\cdot2Ax=2A^{\mathsf T}Ax$ ✓ (matches the least-squares rule with $c=0$, no $\frac12$).`]],
      ['trap', R`Writing $\nabla g\,J_F$: a column times an $m\times n$ matrix does not even multiply. The transpose of the Jacobian goes on the left.`],
      ['ck', { k: 'num', q: R`How many entries does the derivative tensor of $F:\mathbb R^{3\times2}\to\mathbb R^{2\times2}$ have?`, a: 24, l: 'entries',
        hint: R`$r\cdot s\cdot p\cdot q$.`,
        sol: R`$2\cdot2\cdot3\cdot2=24$; as a vectorized Jacobian, $4\times6$.`,
        miss: [[10, R`Multiply all four dimensions.`]] }],
      ['ck', { k: 'vec', q: R`$F(x)=(x_1+x_2,\ x_1x_2)$ and $g(u)=u_1^2+u_2$. Find $\nabla(g\circ F)$ at $x=(1,2)$ using $J_F^{\mathsf T}\nabla g$.`, a: [8, 7],
        hint: R`$F(1,2)=(3,2)$, $\nabla g=(2u_1,1)=(6,1)$, $J_F=\begin{bmatrix} 1 & 1 \\ x_2 & x_1 \end{bmatrix}$.`,
        sol: R`$J_F^{\mathsf T}=\begin{bmatrix} 1 & 2 \\ 1 & 1 \end{bmatrix}$; times $(6,1)$ gives $(8,7)$, matching Chapter 4's direct check.`,
        miss: [[[7, 13], R`You used $J_F$ instead of $J_F^{\mathsf T}$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Determinants and the log-determinant', goal: 'Differentiate determinants and log-determinants, and use the result for Gaussian likelihoods.', b: [
      ['p', R`The determinant measures volume, and its logarithm appears in every Gaussian likelihood and every normalizing flow. Its gradient is remarkably clean: $\nabla\ln\det X=X^{-\mathsf T}$, the inverse transpose. In $2\times2$ you can see why: $\partial\det/\partial a=d$, and so on, giving the cofactor matrix, which equals $\det X\cdot X^{-\mathsf T}$.`],
      ['an', R`$\ln\det$ is the log of a volume. Nudging one entry changes the volume in proportion to the "cofactor" of that entry: how much room the other entries leave for it to matter.`],
      ['rule', 'Determinant gradients', R`$2\times2$, $X=\begin{bmatrix} a & b \\ c & d \end{bmatrix}$, $\Delta=ad-bc$: $$\nabla_X(\det X)^2=2\Delta\begin{bmatrix} d & -c \\ -b & a \end{bmatrix}\quad(\text{valid for every }X\text{, even singular}).$$ $$\nabla_X\ln(\det X)=X^{-\mathsf T}\ \ (\det X>0),\qquad X^{-\mathsf T}=(X^{-1})^{\mathsf T}.$$ $\ln|\det X|$ has the same gradient on all invertible $X$; neither formula applies at singular $X$. Jacobi's formula: $d\det X=\det X\cdot\operatorname{tr}(X^{-1}dX)$.`],
      ['ex', 'Gaussian covariance fitting', R`For one centred sample $x$, the Gaussian log-likelihood in $\Sigma$ (symmetric positive definite) is $\ell=-\frac12\ln\det\Sigma-\frac12x^{\mathsf T}\Sigma^{-1}x+\text{const}$.`, [
        R`$\nabla_\Sigma\left(-\frac12\ln\det\Sigma\right)=-\frac12\Sigma^{-1}$ (symmetric, so $\Sigma^{-\mathsf T}=\Sigma^{-1}$).`,
        R`$d(\Sigma^{-1})=-\Sigma^{-1}d\Sigma\,\Sigma^{-1}$ gives $\nabla_\Sigma\left(-\frac12x^{\mathsf T}\Sigma^{-1}x\right)=\frac12\Sigma^{-1}xx^{\mathsf T}\Sigma^{-1}$.`,
        R`Over $N$ samples, setting the sum to zero gives $\Sigma=\frac1N\sum_nx_nx_n^{\mathsf T}$: the sample covariance is the maximum-likelihood estimate.`]],
      ['trap', R`Writing $X^{-1}$ instead of $X^{-\mathsf T}$ for a non-symmetric $X$.`],
      ['ck', { k: 'vec', q: R`Find $\nabla\ln\det X$ at $X=\begin{bmatrix} 2 & 0 \\ 1 & 1 \end{bmatrix}$.`, a: [0.5, -0.5, 0, 1], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`$\det X=2$, $X^{-1}=\frac12\begin{bmatrix} 1 & 0 \\ -1 & 2 \end{bmatrix}$; transpose.`,
        sol: R`$X^{-\mathsf T}=\frac12\begin{bmatrix} 1 & -1 \\ 0 & 2 \end{bmatrix}=\begin{bmatrix} 0.5 & -0.5 \\ 0 & 1 \end{bmatrix}$.`,
        miss: [[[0.5, 0, -0.5, 1], R`That is $X^{-1}$. Transpose it.`]] }],
      ['ck', { k: 'num', q: R`Find the $(1,1)$ entry of $\nabla(\det X)^2$ at the singular matrix $X=\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$.`, a: 0, l: 'entry',
        hint: R`$\Delta=?$`,
        sol: R`$\Delta=4-4=0$, so the whole gradient is the zero matrix. No inverse was needed.`,
        miss: [[8, R`Multiply by $2\Delta$, and $\Delta=0$ here.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Backpropagation through a layer; softmax cross-entropy', goal: 'Derive the gradients of a dense layer with an activation, and the p − y gradient of softmax cross-entropy.', b: [
      ['p', R`A dense layer computes $z=Wx+b$, then $a=\sigma(z)$ elementwise. Given the upstream gradient $\nabla_aL$, backpropagation computes $\delta=\nabla_zL=\sigma'(z)\odot\nabla_aL$, then three gradients: weights $\delta x^{\mathsf T}$, bias $\delta$, and input $W^{\mathsf T}\delta$ (passed to the previous layer). For classification, the output layer is <b>softmax</b> followed by <b>cross-entropy</b>, and their combined gradient collapses to $p-y$.`],
      ['an', R`Each layer is a relay runner: it receives the error signal from the runner ahead, multiplies by its own local slope, hands its weights their outer-product share, and passes $W^{\mathsf T}\delta$ back to the runner behind.`],
      ['rule', 'Layer and output gradients', R`$$z=Wx+b,\ a=\sigma(z):\quad\delta=\sigma'(z)\odot\nabla_aL,\quad\nabla_WL=\delta x^{\mathsf T},\quad\nabla_bL=\delta,\quad\nabla_xL=W^{\mathsf T}\delta.$$ $$p_i=\frac{e^{z_i}}{\sum_je^{z_j}},\ \ L=-\sum_iy_i\ln p_i\ (\textstyle\sum y_i=1):\qquad\nabla_zL=p-y.$$ The softmax Jacobian is $\operatorname{diag}(p)-pp^{\mathsf T}$. Logistic regression: $\nabla_wL=(\sigma(w^{\mathsf T}x)-y)\,x$.`],
      ['ex', 'Softmax cross-entropy', R`$z=(0,\ln3)$, true class $1$, so $y=(1,0)$.`, [
        R`$e^z=(1,3)$, $p=\left(\frac14,\frac34\right)$.`,
        R`$\nabla_zL=p-y=\left(-\frac34,\frac34\right)$.`,
        R`A descent step raises $z_1$ (the correct class) and lowers $z_2$. The entries sum to $0$ because adding a constant to all $z_i$ does not change $p$.`]],
      ['ex', 'Logistic regression', R`$w=(1,-1)$, $x=(2,1)$, $y=1$.`, [
        R`$w^{\mathsf T}x=1$, $\sigma(1)\approx0.731$.`,
        R`$\nabla_wL=(0.731-1)(2,1)\approx(-0.538,-0.269)$.`]],
      ['trap', R`Passing $W\delta$ backward instead of $W^{\mathsf T}\delta$, or forgetting the activation's slope $\sigma'(z)$. Shape-check: $\nabla_xL$ must have the shape of $x$.`],
      ['ck', { k: 'vec', q: R`$z=(0,\ln3,0)$ and the true class is 3, so $y=(0,0,1)$. Find $\nabla_zL$ for softmax cross-entropy.`, a: [0.2, 0.6, -0.8],
        hint: R`$e^z=(1,3,1)$, so $p=(0.2,0.6,0.2)$.`,
        sol: R`$p-y=(0.2,0.6,0.2-1)=(0.2,0.6,-0.8)$.`,
        miss: [[[0.2, 0.6, 0.2], R`Subtract the one-hot $y$.`], [[-0.2, -0.6, 0.8], R`It is $p-y$, not $y-p$.`]] }],
      ['ck', { k: 'vec', q: R`$W=\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ and $\delta=(1,-1)$. Find $\nabla_xL=W^{\mathsf T}\delta$.`, a: [-2, -2],
        hint: R`Column $j$ of $W$ dotted with $\delta$.`,
        sol: R`$W^{\mathsf T}\delta=(1-3,\ 2-4)=(-2,-2)$.`,
        miss: [[[-1, -1], R`That is $W\delta$. Backpropagation uses the transpose.`]] }]
    ]}
  ],
  practice: [
    [1, R`Find $\nabla f$ for $f(x)=3a^{\mathsf T}x-x^{\mathsf T}x+7$.`, R`Linear part, squared-length part, constant.`, R`$\nabla f=3a-2x$.`],
    [2, R`For $A=\begin{bmatrix} 1 & 4 \\ 0 & 2 \end{bmatrix}$, find the gradient and Hessian of $f(x)=x^{\mathsf T}Ax$.`, R`Symmetrize first.`, R`$\nabla f=(A+A^{\mathsf T})x=\begin{bmatrix} 2 & 4 \\ 4 & 4 \end{bmatrix}x$, and $H=\begin{bmatrix} 2 & 4 \\ 4 & 4 \end{bmatrix}$ (constant).`],
    [2, R`Solve the least-squares problem $\min\frac12\|Ax-c\|^2$ for $A=\begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$, $c=(1,2,2)$.`, R`Normal equations $A^{\mathsf T}Ax=A^{\mathsf T}c$.`, R`$A^{\mathsf T}A=\begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}$, $A^{\mathsf T}c=(5,6)$. $\det=6$: $x=\frac16\begin{bmatrix} 5 & -3 \\ -3 & 3 \end{bmatrix}(5,6)=\left(\frac76,\frac12\right)$. Residuals $\left(\frac16,-\frac13,\frac16\right)$ are orthogonal to both columns ✓.`],
    [2, R`Find $\nabla\sqrt{\|x\|^2+1}$ and its value at $x=0$.`, R`Outer function $\sqrt q$ with $q=\|x\|^2+1$.`, R`$\nabla=\frac{2x}{2\sqrt{\|x\|^2+1}}=\frac{x}{\sqrt{\|x\|^2+1}}$; at $x=0$ it is $0$. Unlike $\|x\|$, this smoothed norm is differentiable everywhere.`],
    [3, R`Ridge regression: find the gradient and the minimizer of $L=\frac12\|Ax-c\|^2+\frac\lambda2\|x\|^2$ with $\lambda>0$, and explain why it is always unique.`, R`Add the two gradients and solve.`, R`$\nabla L=A^{\mathsf T}(Ax-c)+\lambda x=0\iff(A^{\mathsf T}A+\lambda I)x=A^{\mathsf T}c$. For $v\ne0$, $v^{\mathsf T}(A^{\mathsf T}A+\lambda I)v=\|Av\|^2+\lambda\|v\|^2>0$, so the matrix is positive definite, hence invertible: a unique minimizer even when $A$ has dependent columns.`],
    [3, R`Show $\nabla_X\operatorname{tr}(AXB)=A^{\mathsf T}B^{\mathsf T}$.`, R`Rotate the trace so $X$ is last, then match $\operatorname{tr}(Q^{\mathsf T}X)$.`, R`$\operatorname{tr}(AXB)=\operatorname{tr}(BAX)=\operatorname{tr}\left(((BA)^{\mathsf T})^{\mathsf T}X\right)$, so the gradient is $(BA)^{\mathsf T}=A^{\mathsf T}B^{\mathsf T}$.`],
    [3, R`Find $\nabla_X\frac12\|XW-Y\|_F^2$.`, R`Two-sided rule with $P=I$, $R=W$.`, R`$E=XW-Y$, $df=\operatorname{tr}(E^{\mathsf T}dX\,W)=\operatorname{tr}(WE^{\mathsf T}dX)$, so $\nabla_X=EW^{\mathsf T}=(XW-Y)W^{\mathsf T}$.`],
    [3, R`Derive the soft-thresholding solution of $\min_w\frac12(w-z)^2+\lambda|w|$ from the subgradient condition $0\in w-z+\lambda\partial|w|$.`, R`Split into $w>0$, $w\lt0$, $w=0$.`, R`$w>0$: $w=z-\lambda$, valid iff $z>\lambda$. $w\lt0$: $w=z+\lambda$, valid iff $z\lt-\lambda$. $w=0$: need $z\in[-\lambda,\lambda]$. Together $w^*=\operatorname{sign}(z)\max(|z|-\lambda,0)$. Small coefficients are set exactly to $0$: this is why L1 gives sparse models.`],
    [4, R`Prove $\nabla\ln\det X=X^{-\mathsf T}$ for $2\times2$ $X$ with $\det X>0$.`, R`Differentiate $\ln(ad-bc)$ entry by entry and compare with the inverse formula.`, R`$\frac{\partial}{\partial a}=\frac{d}{\Delta}$, $\frac{\partial}{\partial b}=\frac{-c}{\Delta}$, $\frac{\partial}{\partial c}=\frac{-b}{\Delta}$, $\frac{\partial}{\partial d}=\frac{a}{\Delta}$. So $\nabla=\frac1\Delta\begin{bmatrix} d & -c \\ -b & a \end{bmatrix}$. Since $X^{-1}=\frac1\Delta\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$, this is $(X^{-1})^{\mathsf T}$ ✓.`],
    [4, R`Derive $\nabla_zL=p-y$ for softmax cross-entropy with $\sum_iy_i=1$.`, R`Write $L=-\sum_iy_iz_i+\ln\sum_je^{z_j}$.`, R`$\ln p_i=z_i-\ln\sum_je^{z_j}$, so $L=-\sum_iy_iz_i+\left(\sum_iy_i\right)\ln\sum_je^{z_j}=-\sum_iy_iz_i+\ln\sum_je^{z_j}$. Then $\frac{\partial L}{\partial z_k}=-y_k+\frac{e^{z_k}}{\sum_je^{z_j}}=p_k-y_k$.`],
    [4, R`For a two-layer network $h=\sigma(W_1x)$, $\hat y=W_2h$, $L=\frac12\|\hat y-y\|^2$, write $\nabla_{W_2}L$ and $\nabla_{W_1}L$.`, R`Backpropagate: output error, then through $W_2^{\mathsf T}$ and $\sigma'$.`, R`Output error $e=\hat y-y$. $\nabla_{W_2}L=e\,h^{\mathsf T}$. Pass back: $\nabla_hL=W_2^{\mathsf T}e$. Through the activation: $\delta_1=\sigma'(W_1x)\odot W_2^{\mathsf T}e$. Then $\nabla_{W_1}L=\delta_1x^{\mathsf T}$. Every step is an outer product or a transposed multiply; no full Jacobian is formed.`]
  ]
});
}
