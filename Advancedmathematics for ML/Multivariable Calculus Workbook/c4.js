{
COURSE.push({
  id: 'c4', num: '4', title: 'Jacobians and local approximation',
  blurb: 'The Jacobian as the best linear map; the chain rule as matrix multiplication; determinants as local area and volume scales; inverse functions; Hessians and quadratic Taylor models with error bounds; backpropagation and normalizing flows.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The Jacobian matrix', goal: 'Build the Jacobian of a map with several inputs and outputs, with the right shape.', b: [
      ['p', R`A map $F:\mathbb R^n\to\mathbb R^m$ takes $n$ inputs and returns $m$ outputs. Its <b>Jacobian</b> $J_F$ lists every partial derivative in an $m\times n$ table: row $i$ is output $F_i$, column $j$ is input $x_j$. Row $i$ is just the gradient of $F_i$, laid on its side.`],
      ['an', R`A spreadsheet of sensitivities. Each row is one gauge on a control panel; each column is one knob. Entry $(i,j)$ says how fast gauge $i$ moves when you turn knob $j$.`],
      ['rule', 'Output rows, input columns', R`$$F:U\subseteq\mathbb R^n\to\mathbb R^m,\qquad J_F=\left[\frac{\partial F_i}{\partial x_j}\right]\in\mathbb R^{m\times n}.$$ It acts on an input increment (an $n$-column) and returns an output increment (an $m$-column). If $F$ is differentiable, $J_F$ represents its derivative. Existing partials alone do not prove differentiability.`],
      ['ex', 'A $3\times2$ Jacobian', R`$F(x,y)=(x^2y,\ x+\sin y,\ e^{xy})$ at $(1,0)$.`, [
        R`Three outputs, two inputs: $3\times2$.`,
        R`$J_F=\begin{bmatrix} 2xy & x^2 \\ 1 & \cos y \\ ye^{xy} & xe^{xy} \end{bmatrix}$.`,
        R`At $(1,0)$: $J_F=\begin{bmatrix} 0 & 1 \\ 1 & 1 \\ 0 & 1 \end{bmatrix}$.`]],
      ['trap', R`Transposing the layout. A map $\mathbb R^2\to\mathbb R^3$ has a $3\times2$ Jacobian: one row per output.`],
      ['ck', { k: 'num', q: R`How many rows does the Jacobian of $F:\mathbb R^4\to\mathbb R^2$ have?`, a: 2, l: 'rows',
        hint: R`Rows index outputs.`,
        sol: R`Two outputs, so $2$ rows (and $4$ columns).`,
        miss: [[4, R`Rows count outputs; there are $4$ columns, one per input.`]] }],
      ['ck', { k: 'vec', q: R`Find $J_F(2,3)$ for $F(x,y)=(xy,\ x-y)$.`, a: [3, 2, 1, -1], l: ['row 1, col 1', 'row 1, col 2', 'row 2, col 1', 'row 2, col 2'],
        hint: R`Row 1 is $\nabla(xy)^{\mathsf T}=(y,x)$; row 2 is $\nabla(x-y)^{\mathsf T}$.`,
        sol: R`$J_F=\begin{bmatrix} y & x \\ 1 & -1 \end{bmatrix}=\begin{bmatrix} 3 & 2 \\ 1 & -1 \end{bmatrix}$.`,
        miss: [[[3, 1, 2, -1], R`You filled the matrix by columns. Row 1 holds both partials of the first output.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The derivative as the best linear map', goal: 'Use the Jacobian to predict the output of a map near a point.', b: [
      ['p', R`Near a point $a$, a differentiable map behaves like a linear map plus a shift: $F(a+h)\approx F(a)+J_F(a)h$. "Best" has a precise meaning: the error is tiny even compared with the step $h$. Only one matrix can do that, so the derivative is unique.`],
      ['an', R`A funhouse mirror bends your whole body, but a tiny patch of your shirt comes out simply stretched and turned: a linear map. The Jacobian is that local stretch-and-turn.`],
      ['rule', 'Derivative and relative error', R`$$\frac{\|F(a+h)-F(a)-DF(a)h\|}{\|h\|}\to0\quad(h\to0,\ h\ne0).$$ One linear map must control every small displacement; the numerator merely tending to $0$ is not enough. The affine prediction is $F(a)+DF(a)(x-a)$.`],
      ['ex', 'Predict a nearby output', R`$F(x,y)=(x^2-y,\ xy)$. Estimate $F(1.1,1.9)$ from $a=(1,2)$.`, [
        R`$F(1,2)=(-1,2)$ and $J_F=\begin{bmatrix} 2x & -1 \\ y & x \end{bmatrix}=\begin{bmatrix} 2 & -1 \\ 2 & 1 \end{bmatrix}$.`,
        R`$h=(0.1,-0.1)$: $J_Fh=(0.2+0.1,\ 0.2-0.1)=(0.3,0.1)$.`,
        R`Prediction $(-0.7,2.1)$. Actual $F(1.1,1.9)=(-0.69,2.09)$ ✓ close.`]],
      ['trap', R`Thinking an estimate is exact because the arithmetic is exact. $F(a)+J_Fh$ is an exact affine function; as a value of $F$ it is an approximation.`],
      ['ck', { k: 'vec', q: R`Same $F$ and base point. Use the Jacobian to estimate $F(1,2.1)$.`, a: [-1.1, 2.1],
        hint: R`$h=(0,0.1)$: only the second column of $J_F$ matters.`,
        sol: R`$J_Fh=0.1\cdot(-1,1)=(-0.1,0.1)$, so the estimate is $(-1.1,2.1)$, which here happens to be exact.`,
        miss: [[[-0.9, 2.1], R`The $(1,2)$ entry is $\partial(x^2-y)/\partial y=-1$, so the first output goes down.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The chain rule is matrix multiplication', goal: 'Compute the Jacobian of a composition by multiplying Jacobians in the right order at the right points.', b: [
      ['p', R`Do $F$ first, then $G$. A small input step $h$ becomes $J_Fh$ after $F$, then $J_G(J_Fh)$ after $G$. So the Jacobian of the composition is the product, with the inner map's Jacobian on the right. The outer Jacobian is evaluated at the inner output $F(a)$. For a scalar function the derivative is a row, $Df=\nabla f^{\mathsf T}$.`],
      ['an', R`Two gearboxes in a row: the overall gear ratio is the product of the two ratios, and the second gearbox sees whatever speed the first one delivers.`],
      ['rule', 'Composition', R`$$J_{G\circ F}(a)=J_G(F(a))\,J_F(a),\qquad Df(a)=\nabla f(a)^{\mathsf T}.$$ Shapes: $(p\times m)(m\times n)=p\times n$. Gradients are columns; scalar derivatives are rows.`],
      ['ex', 'Compose and check', R`$F(x,y)=(x+y,\ xy)$, $G(u,v)=u^2+v$, at $(x,y)=(1,2)$.`, [
        R`Inner output $F(1,2)=(3,2)$. $J_F=\begin{bmatrix} 1 & 1 \\ y & x \end{bmatrix}=\begin{bmatrix} 1 & 1 \\ 2 & 1 \end{bmatrix}$.`,
        R`Outer at $(3,2)$: $J_G=\begin{bmatrix} 2u & 1 \end{bmatrix}=\begin{bmatrix} 6 & 1 \end{bmatrix}$.`,
        R`$J_{G\circ F}=\begin{bmatrix} 6 & 1 \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 2 & 1 \end{bmatrix}=\begin{bmatrix} 8 & 7 \end{bmatrix}$.`,
        R`Check: $g=(x+y)^2+xy$ gives $g_x=2(x+y)+y=8$, $g_y=2(x+y)+x=7$ ✓.`]],
      ['trap', R`Evaluating $J_G$ at $a$ instead of at $F(a)$, or multiplying in the order $J_FJ_G$. The shapes will usually not even match; when they do, the answer is still wrong.`],
      ['ck', { k: 'num', q: R`$F(t)=(t,t^2)$ and $G(u,v)=uv$. Use the matrix chain rule to find $(G\circ F)'(1)$.`, a: 3, l: 'derivative',
        hint: R`$J_G=\begin{bmatrix} v & u \end{bmatrix}$ at $F(1)=(1,1)$; $J_F=\begin{bmatrix} 1 \\ 2t \end{bmatrix}$.`,
        sol: R`$\begin{bmatrix} 1 & 1 \end{bmatrix}\begin{bmatrix} 1 \\ 2 \end{bmatrix}=3$. Check: $G(F(t))=t^3$, derivative $3$ ✓.`,
        miss: [[2, R`Include both terms: $v\cdot1+u\cdot2t=1+2$.`]] }],
      ['ck', { k: 'choice', q: R`If $F:\mathbb R^3\to\mathbb R^5$ and $G:\mathbb R^5\to\mathbb R^2$, what shape is $J_{G\circ F}$?`, o: [
        [R`$2\times3$`, true, R`$(2\times5)(5\times3)=2\times3$.`],
        [R`$3\times2$`, false, R`Rows are outputs of $G\circ F$: there are $2$.`],
        [R`$5\times5$`, false, R`The middle dimension $5$ cancels.`]],
        hint: R`Outputs by inputs of the whole composition.`, sol: R`$G\circ F:\mathbb R^3\to\mathbb R^2$, so $2\times3$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'The Jacobian determinant as an area scale', goal: 'Read local area scaling and orientation from the determinant of a square Jacobian.', b: [
      ['p', R`When inputs and outputs have the same number of coordinates, the Jacobian is square and has a determinant. Its absolute value is the factor by which the map scales tiny areas (or volumes) near the point. Its sign says whether orientation is kept ($+$) or flipped like a mirror ($-$). For a linear map this is exact; for a nonlinear map it is exact only in the limit of tiny regions.`],
      ['an', R`A rubber stamp pressed onto stretchy fabric. $|\det J|$ says how much bigger the printed blot is than the stamp; a negative sign means the print came out mirror-reversed.`],
      ['rule', 'Scale and orientation', R`$$\text{local area scale}=|\det J_F(a)|.$$ A determinant exists only for a square matrix. The sign gives orientation at a nonsingular point. Some books call the determinant itself "the Jacobian".`],
      ['viz', 'jacgrid', 'Move the inputs and shrink h. Blue is the true image of a small square; the orange outline is the Jacobian parallelogram. Their areas divided by h² approach |det J|.', { map: 'square', maps: ['square', 'polar', 'expm', 'fold', 'shear', 'swap'] }],
      ['ex', 'Area growth of the squaring map', R`$F(u,v)=(u^2-v^2,\ 2uv)$ at $(1,0.5)$.`, [
        R`$J_F=\begin{bmatrix} 2u & -2v \\ 2v & 2u \end{bmatrix}=\begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}$.`,
        R`$\det J_F=4+1=5$ (in general $4(u^2+v^2)$).`,
        R`A small square of side $0.01$ (area $10^{-4}$) maps to a region of area about $5\times10^{-4}$, with orientation kept.`]],
      ['trap', R`Taking the determinant of a non-square Jacobian. A surface in space parameterized by $(u,v)$ has a $3\times2$ Jacobian; its area factor is $\sqrt{\det(J^{\mathsf T}J)}$ instead.`],
      ['ck', { k: 'num', q: R`Find $\det J$ for the linear map $F(u,v)=(u+2v,\ 3u+v)$.`, a: -5, l: 'det',
        hint: R`$J=\begin{bmatrix} 1 & 2 \\ 3 & 1 \end{bmatrix}$.`,
        sol: R`$1\cdot1-2\cdot3=-5$: areas grow by $5$ and orientation flips.`,
        miss: [[5, R`The sign matters: $1-6=-5$, an orientation flip.`], [7, R`$ad-bc$, not $ad+bc$.`]] }],
      ['ck', { k: 'num', q: R`For $F(u,v)=(u^2-v^2,\ 2uv)$, find $\det J_F$ at $(1,1)$.`, a: 8, l: 'det',
        hint: R`$\det J_F=4(u^2+v^2)$.`,
        sol: R`$J_F=\begin{bmatrix} 2 & -2 \\ 2 & 2 \end{bmatrix}$, $\det=4+4=8$.`,
        miss: [[0, R`$(-2)(2)$ is subtracted: $4-(-4)=8$.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Polar coordinates and the factor r', goal: 'Derive the area factor r for polar coordinates and use it on polar rectangles.', b: [
      ['p', R`The polar map sends $(r,\theta)$ to $(r\cos\theta,r\sin\theta)$. Its Jacobian determinant is $r$. So a tiny polar rectangle with sides $\Delta r$ and $\Delta\theta$ has area about $r\,\Delta r\,\Delta\theta$, not $\Delta r\,\Delta\theta$. That $r$ is exactly the $r$ in the integration formula $dA=r\,dr\,d\theta$ of Chapter 7.`],
      ['an', R`Pizza slices: two pieces cut with the same angle and the same radial thickness, one near the centre and one at the crust. The crust piece is wider, in proportion to its distance $r$ from the centre.`],
      ['rule', 'Polar Jacobian', R`$$J=\begin{bmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{bmatrix},\qquad\det J=r\cos^2\theta+r\sin^2\theta=r.$$ At $r=0$ the determinant vanishes: the origin is a coordinate singularity.`],
      ['viz', 'jacgrid', 'Polar grid lines are circles and rays. Increase the radius input: the image of the small square grows in proportion to r.', { map: 'polar' }],
      ['ex', 'Exact versus estimate', R`Area of the polar rectangle $2\le r\le2.1$, $0\le\theta\le0.1$.`, [
        R`Exact: a sector difference $\frac12(2.1^2-2^2)(0.1)=\frac12(0.41)(0.1)=0.0205$.`,
        R`Jacobian estimate at $r=2$: $r\,\Delta r\,\Delta\theta=2(0.1)(0.1)=0.02$ ✓ close.`]],
      ['trap', R`Writing $dA=dr\,d\theta$. Equal steps in $r$ and $\theta$ do not give equal areas; the factor $r$ corrects for that.`],
      ['ck', { k: 'num', q: R`What is $\det J$ of the polar map at $r=3$, $\theta=1$?`, a: 3, l: 'det',
        hint: R`It depends only on $r$.`,
        sol: R`$\det J=r=3$.`,
        miss: [[1, R`The determinant is $r$, not $1$ or $\theta$.`]] }],
      ['ck', { k: 'num', q: R`Find the exact area of the region $1\le r\le3$, $0\le\theta\le\frac\pi2$.`, a: 2 * Math.PI, l: 'area',
        hint: R`$\int_0^{\pi/2}\int_1^3 r\,dr\,d\theta$.`,
        sol: R`$\int_1^3r\,dr=\frac{9-1}{2}=4$; times $\frac\pi2$ gives $2\pi\approx6.283$.`,
        miss: [[Math.PI, R`You used $dr\,d\theta$ without the factor $r$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'The inverse function theorem', goal: 'Decide when a map can be undone near a point and compute the derivative of the inverse.', b: [
      ['p', R`If a smooth map does not squash space flat at a point ($\det J\ne0$), then near that point it can be undone by a smooth inverse map. The inverse's Jacobian is the inverse matrix of $J$, evaluated at the matching output point.`],
      ['an', R`Kneading dough without tearing or folding it: you can always knead a small piece back the way it came.`],
      ['rule', 'Local inverse', R`$$F\in C^1\text{ near }a,\ \ \det J_F(a)\ne0\implies J_{F^{-1}}(F(a))=[J_F(a)]^{-1}.$$ Same number of inputs and outputs. The inverse is $C^1$ on suitable neighborhoods of $a$ and $F(a)$. $C^1$ means continuous first partial derivatives.`],
      ['ex', 'Invert polar coordinates locally', R`$F(r,\theta)=(r\cos\theta,r\sin\theta)$ at $(2,\frac\pi2)$.`, [
        R`$F(2,\frac\pi2)=(0,2)$; $J_F=\begin{bmatrix} 0 & -2 \\ 1 & 0 \end{bmatrix}$, $\det=2\ne0$.`,
        R`$J_{F^{-1}}(0,2)=\frac12\begin{bmatrix} 0 & 2 \\ -1 & 0 \end{bmatrix}=\begin{bmatrix} 0 & 1 \\ -\frac12 & 0 \end{bmatrix}$.`,
        R`Check with $r=\sqrt{x^2+y^2}$: $r_x=\frac xr=0$, $r_y=\frac yr=1$ ✓. With $\theta$: $\theta_x=-\frac{y}{r^2}=-\frac12$, $\theta_y=\frac{x}{r^2}=0$ ✓.`]],
      ['trap', R`Evaluating the inverse's Jacobian at $a$. It lives at the output point $F(a)$.`],
      ['ck', { k: 'num', q: R`$F(x,y)=(x^3+y,\ y)$. Find the $(1,1)$ entry of $J_{F^{-1}}$ at $F(1,0)$.`, a: 1 / 3, l: 'entry',
        hint: R`$J_F(1,0)=\begin{bmatrix} 3 & 1 \\ 0 & 1 \end{bmatrix}$; invert it.`,
        sol: R`$\det=3$. Inverse: $\frac13\begin{bmatrix} 1 & -1 \\ 0 & 3 \end{bmatrix}$, so the $(1,1)$ entry is $\frac13$.`,
        miss: [[3, R`That is the entry of $J_F$. The inverse map's Jacobian is the inverse matrix.`]] }],
      ['ck', { k: 'num', q: R`For the polar map at $r=2$, what is $\det J_{F^{-1}}$ at the matching point?`, a: 0.5, l: 'det',
        hint: R`The determinant of an inverse matrix is the reciprocal.`,
        sol: R`$\frac{1}{\det J_F}=\frac1r=\frac12$.`,
        miss: [[2, R`Take the reciprocal: $\det(J^{-1})=1/\det J$.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'What the inverse theorem does not promise', goal: 'Recognize the limits of the inverse function theorem: zero determinants that still invert, and nonzero determinants that are not one-to-one.', b: [
      ['p', R`The theorem is local and one-directional. A zero determinant does <i>not</i> forbid a continuous inverse: it only rules out a differentiable one. And a determinant that is never zero still does not make the map one-to-one on its whole domain.`],
      ['an', R`Local permission is not global permission. Every short stretch of a ring road runs straight ahead, yet the whole road loops back to where it started.`],
      ['rule', 'Two warnings', R`$\det J_F(a)=0\ \not\Rightarrow$ no continuous local inverse. Example: $x\mapsto x^3$ has the continuous inverse $y^{1/3}$, which is not differentiable at $0$.<br>$\det J_F\ne0$ everywhere $\not\Rightarrow$ globally one-to-one. Example: $(e^u\cos v,\ e^u\sin v)$ has $\det=e^{2u}>0$ yet repeats every $2\pi$ in $v$.<br>Using $1/\det$ for the inverse requires corresponding points and the correct branch.`],
      ['viz', 'jacgrid', 'The exponential map wraps the strip around and around: v and v + 2π land on the same point, although det J = e^{2u} is never 0. Try Fold too: det J = 2v is 0 on the fold line.', { map: 'expm', maps: ['expm', 'fold'] }],
      ['ex', 'Locally fine, globally repeating', R`$F(u,v)=(e^u\cos v,\ e^u\sin v)$.`, [
        R`$J_F=\begin{bmatrix} e^u\cos v & -e^u\sin v \\ e^u\sin v & e^u\cos v \end{bmatrix}$, $\det=e^{2u}>0$ everywhere.`,
        R`So every point has a local inverse (a branch of the complex logarithm).`,
        R`But $F(0,0)=F(0,2\pi)=(1,0)$: not one-to-one globally.`]],
      ['trap', R`Concluding "$\det=0$, so no inverse at all". $x^3$ is a bijection of $\mathbb R$; its inverse just has a vertical tangent at $0$.`],
      ['ck', { k: 'choice', q: R`What does $f(x)=x^3$ show at $x=0$?`, o: [
        [R`$f'(0)=0$, yet $f$ has a continuous inverse; that inverse is not differentiable at $0$`, true, R`$y^{1/3}$ is continuous with infinite slope at $0$.`],
        [R`$f$ has no inverse near $0$`, false, R`$x^3$ is strictly increasing, so it is invertible.`],
        [R`The inverse function theorem applies at $0$`, false, R`It needs $f'(0)\ne0$.`]],
        hint: R`Is $x^3$ one-to-one? Is $y^{1/3}$ smooth at $0$?`, sol: R`$x^3$ is one-to-one with continuous inverse $y^{1/3}$, but $\frac{d}{dy}y^{1/3}=\frac13y^{-2/3}$ blows up at $0$.` }],
      ['ck', { k: 'num', q: R`For $F(u,v)=(e^u\cos v,\ e^u\sin v)$, how many points with $0\le v\lt6\pi$ map to $(1,0)$?`, a: 3, l: 'count',
        hint: R`$e^u=1$ and $v$ must be a multiple of $2\pi$.`,
        sol: R`$u=0$ and $v\in\{0,2\pi,4\pi\}$: three points.`,
        miss: [[1, R`$v=2\pi$ and $v=4\pi$ also work.`], [4, R`$6\pi$ is excluded by $v\lt6\pi$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Volume in three dimensions; spherical coordinates', goal: 'Compute a 3D Jacobian determinant as a triple product and derive the spherical volume factor.', b: [
      ['p', R`In three dimensions the columns of the Jacobian are the output velocities when you nudge each input. The determinant is their triple product: the signed volume of the box they span. For spherical coordinates this gives $r^2\sin\theta$.`],
      ['an', R`A tiny brick in $(r,\theta,\phi)$ space becomes a curved brick near the point. Its edges have lengths $\Delta r$, $r\Delta\theta$ and $r\sin\theta\,\Delta\phi$, so its volume is about $r^2\sin\theta\,\Delta r\,\Delta\theta\,\Delta\phi$.`],
      ['rule', 'Triple product and spherical coordinates', R`$$J_T=[T_u\ T_v\ T_w],\qquad\det J_T=T_u\cdot(T_v\times T_w).$$ $$T(r,\theta,\phi)=(r\sin\theta\cos\phi,\ r\sin\theta\sin\phi,\ r\cos\theta),\qquad\det J_T=r^2\sin\theta.$$ $\theta$ is measured from $+z$, $\phi$ in the $xy$-plane from $+x$. On $r>0$, $0\lt\theta\lt\pi$ the determinant is positive. Cylindrical $(r,\theta,z)$ gives $\det=r$.`],
      ['ex', 'Volume of a ball', R`Use the spherical factor to find the volume of the ball of radius $R$.`, [
        R`Volume $=\int_0^{2\pi}\int_0^\pi\int_0^R r^2\sin\theta\,dr\,d\theta\,d\phi$.`,
        R`$\int_0^Rr^2dr=\frac{R^3}{3}$, $\int_0^\pi\sin\theta\,d\theta=2$, $\int_0^{2\pi}d\phi=2\pi$.`,
        R`Product: $\frac43\pi R^3$ ✓.`]],
      ['trap', R`Swapping the angle conventions. Many physics books use $\theta$ for the polar angle and $\phi$ for the azimuth, as here; many maths books swap the letters. The factor is always $r^2\sin(\text{angle from the }z\text{-axis})$.`],
      ['ck', { k: 'num', q: R`Find $\det J_T$ for spherical coordinates at $r=3$, $\theta=\frac\pi6$.`, a: 4.5, l: 'det',
        hint: R`$r^2\sin\theta$.`,
        sol: R`$9\cdot\frac12=4.5$.`,
        miss: [[9 * Math.sqrt(3) / 2, R`Use $\sin\frac\pi6=\frac12$, not $\cos$.`], [1.5, R`Square the radius: $r^2=9$.`]] }],
      ['ck', { k: 'num', q: R`A linear map has Jacobian columns $(1,0,0)$, $(1,2,0)$, $(0,1,3)$. By what factor does it scale volume?`, a: 6, l: 'factor',
        hint: R`The matrix is upper triangular.`,
        sol: R`$\det=1\cdot2\cdot3=6$.`,
        miss: [[5, R`Multiply the diagonal of the triangular matrix; do not add.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The Hessian and curvature along a direction', goal: 'Compute second directional derivatives with the Hessian.', b: [
      ['p', R`The Hessian is the Jacobian of the gradient: differentiate each gradient entry with respect to each input. For smooth $f$ it is symmetric. Feeding it two directions gives the second derivative $D^2f[u,v]=u^{\mathsf T}Hv$. With the same direction twice, $v^{\mathsf T}Hv$ is the curvature of $f$ along the line $a+tv$.`],
      ['an', R`The gradient is the slope under your feet. The Hessian says how that slope bends as you walk: positive along a direction means a valley-shaped cross-section, negative a ridge.`],
      ['rule', 'Hessian and second derivatives', R`$$(H_f)_{ij}=\frac{\partial}{\partial x_j}\left(\frac{\partial f}{\partial x_i}\right),\qquad f\in C^2\text{ near }a\implies H_f(a)=H_f(a)^{\mathsf T}.$$ $$D^2f(a)[u,v]=u^{\mathsf T}H_f(a)v,\qquad\left.\frac{d^2}{dt^2}f(a+tv)\right|_{t=0}=v^{\mathsf T}H_f(a)v.$$ It is bilinear: linear in each slot. Unit-distance curvature needs $\|v\|=1$. A vector output has one Hessian per component.`],
      ['ex', 'Curvature along a diagonal', R`$f=x^2y+y^3$ at $(1,1)$ along $v=(1,-1)$.`, [
        R`$H=\begin{bmatrix} 2y & 2x \\ 2x & 6y \end{bmatrix}=\begin{bmatrix} 2 & 2 \\ 2 & 6 \end{bmatrix}$.`,
        R`$v^{\mathsf T}Hv=2-2-2+6=4$.`,
        R`Check: $f(1+t,1-t)=2-2t+2t^2-2t^3$, whose second derivative at $0$ is $4$ ✓.`]],
      ['trap', R`Forgetting the scale of $v$. Doubling $v$ multiplies $v^{\mathsf T}Hv$ by $4$. For curvature per unit distance, normalize: here $\frac{4}{\|v\|^2}=2$.`],
      ['ck', { k: 'num', q: R`For $f=x^2+3xy+y^2$, compute $v^{\mathsf T}Hv$ with $v=(1,1)$.`, a: 10, l: 'vᵀHv',
        hint: R`$H=\begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}$.`,
        sol: R`$2+3+3+2=10$. Check: $f(t,t)=5t^2$, second derivative $10$ ✓.`,
        miss: [[7, R`Both off-diagonal entries contribute: $2+3+3+2$.`]] }],
      ['ck', { k: 'num', q: R`Same $f$: what is the second derivative per unit distance along the unit direction $\frac{1}{\sqrt2}(1,1)$?`, a: 5, l: 'curvature',
        hint: R`Divide by $\|v\|^2=2$.`,
        sol: R`$\frac{10}{2}=5$.`,
        miss: [[10 / Math.sqrt(2), R`$v^{\mathsf T}Hv$ scales with $\|v\|^2$, so divide by $2$, not $\sqrt2$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'The quadratic Taylor model', goal: 'Build and evaluate the second-order Taylor model of a function of several variables.', b: [
      ['p', R`The linearization matches value and slope. The <b>quadratic Taylor model</b> also matches curvature, so it hugs the function much more tightly near the base point. It is the best-fitting bowl or saddle at that point, and the foundation of Newton's method.`],
      ['an', R`The tangent plane is a flat sheet of glass laid on the hill. The quadratic model is a curved shell moulded to the hill's shape at that spot.`],
      ['rule', 'Second-order model', R`$$T_2(p+d)=f(p)+\nabla f(p)^{\mathsf T}d+\tfrac12d^{\mathsf T}H_f(p)\,d.$$ In 2D with $d=(h,k)$: $\ \tfrac12d^{\mathsf T}Hd=\tfrac12\left(f_{xx}h^2+2f_{xy}hk+f_{yy}k^2\right)$, so the coefficient of $hk$ is $f_{xy}$.`],
      ['viz', 'field2d', 'The black dot is the base point. Drag p: f − L shrinks like distance², f − T₂ like distance³.', { fn: 'wave', p: [1.2, 0.9], approx: [0.5, 0.5], grad: false, fns: ['wave', 'bump', 'cubic'] }],
      ['ex', 'A second-order estimate', R`$f=e^x\cos y$ at $(0,0)$. Estimate $f(0.1,0.2)$.`, [
        R`$f=1$, $\nabla f=(e^x\cos y,-e^x\sin y)=(1,0)$.`,
        R`$H=\begin{bmatrix} e^x\cos y & -e^x\sin y \\ -e^x\sin y & -e^x\cos y \end{bmatrix}=\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$.`,
        R`$T_2=1+0.1+\frac12(0.01-0.04)=1.085$. Actual $\approx1.0831$; the linear estimate $1.1$ was further off.`]],
      ['trap', R`Writing the mixed term as $\frac12f_{xy}hk$. The two equal off-diagonal entries together give $2f_{xy}hk$ inside the $\frac12$, so the net coefficient is $f_{xy}$.`],
      ['ck', { k: 'num', q: R`For $f=x^2y$ at $(1,1)$, evaluate $T_2$ at $d=(0.1,0.1)$.`, a: 1.33, l: 'T₂',
        hint: R`$\nabla f=(2,1)$, $H=\begin{bmatrix} 2 & 2 \\ 2 & 0 \end{bmatrix}$.`,
        sol: R`$1+0.2+0.1+\frac12(2(0.01)+2\cdot2(0.01)+0)=1.3+0.03=1.33$. Actual $1.331$.`,
        miss: [[1.3, R`That is the linear model. Add $\frac12d^{\mathsf T}Hd=0.03$.`], [1.32, R`The mixed term counts twice: $2f_{xy}hk$ inside the $\frac12$.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'How far can you trust the model?', goal: 'Distinguish the local o(‖d‖²) statement from a numerical error bound, and use the cubic bound.', b: [
      ['p', R`Two different promises hide in Taylor's theorem. The <b>local</b> one: the error divided by $\|d\|^2$ tends to $0$; it says nothing about any particular step size. The <b>numerical</b> one: if the third derivatives are bounded by $M$ along the whole segment, the error is at most $M\|d\|^3/6$. Only the second gives a number you can rely on.`],
      ['an', R`A weather forecast is excellent for the next hour. A guarantee for next week needs to know how wild the weather can get: that is the role of $M$.`],
      ['rule', 'Remainder statements', R`$$f\in C^2\text{ near }p:\quad f(p+d)-T_2(p+d)=o(\|d\|^2).$$ $$|R_2|\le\frac{M\|d\|^3}{6}$$ if $f$ is $C^3$ on a neighborhood of the whole segment from $p$ to $p+d$ and $|D^3f[d,d,d]|\le M\|d\|^3$ there. The value, gradient and Hessian at one point alone give no fixed-distance guarantee.`],
      ['ex', 'A bound that is nearly sharp', R`$f=\sin(x+y)$ at the origin, $d=(0.1,0.1)$.`, [
        R`$f=0$, $\nabla f=(1,1)$, $H=-\sin(0)\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}=0$. So $T_2=0.2$.`,
        R`$D^3f[d,d,d]=-\cos(x+y)(d_1+d_2)^3$, and $|d_1+d_2|\le\sqrt2\|d\|$, so $M=2\sqrt2$ works.`,
        R`Bound: $\frac{2\sqrt2\,(0.1414)^3}{6}\approx0.001333$. Actual error $|\sin0.2-0.2|\approx0.001331$ ✓ just under the bound.`]],
      ['trap', R`Assuming the quadratic model is accurate at a fixed distance because it is "second order". Without a bound on third derivatives, a function can match $f$, $\nabla f$ and $H$ at $p$ and still be wildly different one step away.`],
      ['ck', { k: 'num', q: R`If an error behaves like $C\|d\|^3$, by what factor does it shrink when you halve $\|d\|$?`, a: 8, l: 'factor',
        hint: R`$(1/2)^3$.`,
        sol: R`$2^3=8$.`,
        miss: [[4, R`That is for an error like $\|d\|^2$ (the linear model).`]] }],
      ['ck', { k: 'num', q: R`With $M=6$ and $\|d\|=0.5$, what does the cubic bound give for $|R_2|$?`, a: 0.125, l: 'bound',
        hint: R`$M\|d\|^3/6$.`,
        sol: R`$6\cdot0.125/6=0.125$.`,
        miss: [[0.75, R`Divide by $6$.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Jacobians in machine learning', goal: 'Explain backpropagation as a product of transposed Jacobians and use the Jacobian determinant to transform probability densities.', b: [
      ['p', R`A neural network is a long composition $x\mapsto h_1\mapsto h_2\mapsto\dots\mapsto L$. By the chain rule its gradient is a product of Jacobians. <b>Reverse mode</b> (backpropagation) multiplies from the loss end: it carries a row vector backward, so each step is a cheap vector–Jacobian product and the full Jacobians are never built. <b>Forward mode</b> pushes a direction forward with Jacobian–vector products; it is cheap when there are few inputs. Separately, <b>normalizing flows</b> turn a simple density into a complicated one with an invertible map, and the Jacobian determinant tells how density changes.`],
      ['an', R`Backprop is blame passed backward down an assembly line: the last station reports how bad the product was, and each station passes on its share of the blame to the one before.`],
      ['rule', 'Two uses', R`Reverse mode: $\nabla_xL=J_1^{\mathsf T}J_2^{\mathsf T}\cdots J_k^{\mathsf T}\,\nabla_{h_k}L$, computed right to left as vector–Jacobian products.<br>Change of variables for densities: if $y=F(x)$ is invertible and smooth, $$p_Y(y)=\frac{p_X(x)}{|\det J_F(x)|},\qquad\log p_Y(y)=\log p_X(x)-\log|\det J_F(x)|.$$ Flows use triangular Jacobians, whose determinant is the product of the diagonal.`],
      ['ex', 'A density through a linear map', R`$X$ has density $p_X$ on $\mathbb R^2$ and $Y=AX$ with $A=\begin{bmatrix} 2 & 1 \\ 0 & 3 \end{bmatrix}$. If $p_X(x_0)=0.12$, what is $p_Y(Ax_0)$?`, [
        R`$\det A=6$: the map spreads probability over $6$ times the area.`,
        R`So the density drops by $6$: $p_Y(Ax_0)=\frac{0.12}{6}=0.02$.`]],
      ['ex', 'A triangular flow layer', R`$y_1=x_1$, $y_2=x_2e^{x_1}+x_1^2$.`, [
        R`$J=\begin{bmatrix} 1 & 0 \\ x_2e^{x_1}+2x_1 & e^{x_1} \end{bmatrix}$ is lower triangular.`,
        R`$\log|\det J|=\log e^{x_1}=x_1$: no matrix determinant needed. This is the trick behind coupling-layer flows.`]],
      ['trap', R`Dividing by $\det J$ at the wrong point or without the absolute value. The density formula uses $|\det J_F|$ at the input $x=F^{-1}(y)$.`],
      ['ck', { k: 'num', q: R`$Y=2X$ where $X$ is uniform on $[0,1]$ (density $1$). What is the density of $Y$ on $[0,2]$?`, a: 0.5, l: 'density',
        hint: R`$|\det J|=2$.`,
        sol: R`$p_Y=\frac{1}{2}$ on $[0,2]$: total probability stays $1$.`,
        miss: [[2, R`Stretching spreads probability out, so density goes down: divide by $2$.`]] }],
      ['ck', { k: 'choice', q: R`A loss $L:\mathbb R^{10^6}\to\mathbb R$ (a million weights, one number out). Which differentiation mode gives the full gradient most cheaply?`, o: [
        [R`Reverse mode (backpropagation)`, true, R`One backward pass gives all $10^6$ partials, because there is one output.`],
        [R`Forward mode`, false, R`Forward mode needs one pass per input direction: a million passes.`],
        [R`Building the full Jacobian of every layer`, false, R`That wastes memory and time; vector–Jacobian products avoid it.`]],
        hint: R`Count outputs versus inputs.`, sol: R`Reverse mode costs a small multiple of one forward pass per output. With one output it wins by a factor near $10^6$.` }]
    ]}
  ],
  practice: [
    [1, R`Find the Jacobian of $F(x,y,z)=(xyz,\ x^2+z)$ at $(1,2,3)$.`, R`Two rows, three columns.`, R`$J_F=\begin{bmatrix} yz & xz & xy \\ 2x & 0 & 1 \end{bmatrix}=\begin{bmatrix} 6 & 3 & 2 \\ 2 & 0 & 1 \end{bmatrix}$.`],
    [2, R`Use the Jacobian of $F(x,y)=\left(\frac xy,\ \ln x+y\right)$ at $(1,1)$ to estimate $F(1.1,0.9)$.`, R`$J=\begin{bmatrix} 1/y & -x/y^2 \\ 1/x & 1 \end{bmatrix}$.`, R`$F(1,1)=(1,1)$, $J=\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}$, $h=(0.1,-0.1)$: $Jh=(0.2,0)$. Estimate $(1.2,1)$. Actual $\approx(1.222,0.995)$.`],
    [2, R`$F(x,y)=(x^2-y^2,\ 2xy)$ and $G(u,v)=u+v^2$. Find $J_{G\circ F}(1,1)$ and check directly.`, R`Evaluate $J_G$ at $F(1,1)=(0,2)$.`, R`$J_G=\begin{bmatrix} 1 & 2v \end{bmatrix}=\begin{bmatrix} 1 & 4 \end{bmatrix}$; $J_F=\begin{bmatrix} 2 & -2 \\ 2 & 2 \end{bmatrix}$. Product $\begin{bmatrix} 10 & 6 \end{bmatrix}$. Directly $g=x^2-y^2+4x^2y^2$: $g_x=2x+8xy^2=10$, $g_y=-2y+8x^2y=6$ ✓.`],
    [2, R`Estimate the area of the image of a square of side $0.01$ at $(1,2)$ under $F(u,v)=(u^2,\ uv)$.`, R`$|\det J|$ times $10^{-4}$.`, R`$J=\begin{bmatrix} 2u & 0 \\ v & u \end{bmatrix}$, $\det=2u^2=2$. Area $\approx2\times10^{-4}$.`],
    [3, R`Find the Jacobian determinant of cylindrical coordinates $(r,\theta,z)\mapsto(r\cos\theta,r\sin\theta,z)$ and use it for the volume of a cylinder of radius $R$ and height $h$.`, R`Triple product, then integrate.`, R`$\det=\begin{vmatrix} \cos\theta & -r\sin\theta & 0 \\ \sin\theta & r\cos\theta & 0 \\ 0 & 0 & 1 \end{vmatrix}=r$. Volume $\int_0^h\int_0^{2\pi}\int_0^Rr\,dr\,d\theta\,dz=\frac{R^2}{2}\cdot2\pi\cdot h=\pi R^2h$.`],
    [3, R`$F(x,y)=(x+y,\ x-y+y^3)$. Find $J_{F^{-1}}$ at $F(0,0)$.`, R`Invert $J_F(0,0)$.`, R`$J_F(0,0)=\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$, $\det=-2$. $J_{F^{-1}}(0,0)=-\frac12\begin{bmatrix} -1 & -1 \\ -1 & 1 \end{bmatrix}=\begin{bmatrix} \frac12 & \frac12 \\ \frac12 & -\frac12 \end{bmatrix}$.`],
    [3, R`Write the quadratic Taylor model of $f=\ln(1+x+2y)$ at the origin.`, R`Let $s=x+2y$; $\ln(1+s)\approx s-\frac{s^2}{2}$.`, R`$\nabla f=\frac{(1,2)}{1+x+2y}=(1,2)$, $H=-\frac{1}{(1+x+2y)^2}\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}$. $T_2=h+2k-\frac12(h+2k)^2=h+2k-\frac12h^2-2hk-2k^2$.`],
    [3, R`For $f=xy^2$ at $(1,1)$, compute $\frac{d^2}{dt^2}f(1+t,1+2t)$ at $t=0$ using the Hessian, and check.`, R`$v=(1,2)$, $H=\begin{bmatrix} 0 & 2y \\ 2y & 2x \end{bmatrix}$.`, R`$H=\begin{bmatrix} 0 & 2 \\ 2 & 2 \end{bmatrix}$, $Hv=(4,6)$, $v^{\mathsf T}Hv=4+12=16$. Check: $(1+t)(1+2t)^2=1+5t+8t^2+4t^3$, second derivative at $0$ is $16$ ✓.`],
    [4, R`Prove that the derivative is unique: if two matrices $A$ and $B$ both satisfy the relative-error condition at $a$, then $A=B$.`, R`Subtract the two conditions and test along $h=tv$.`, R`$\frac{\|(A-B)h\|}{\|h\|}\le\frac{\|F(a+h)-F(a)-Ah\|}{\|h\|}+\frac{\|F(a+h)-F(a)-Bh\|}{\|h\|}\to0$. Put $h=tv$ with fixed unit $v$: the left side is $\|(A-B)v\|$, independent of $t$, so it must be $0$. Every unit $v$ gives $(A-B)v=0$, so $A=B$.`],
    [4, R`A flow maps $x\sim\mathcal N(0,I_2)$ to $y=(x_1,\ x_2e^{x_1})$. Write $\log p_Y(y)$.`, R`Invert the map, then subtract $\log|\det J|$.`, R`Inverse: $x_1=y_1$, $x_2=y_2e^{-y_1}$. $\det J=e^{x_1}$, so $\log|\det J|=x_1=y_1$. $\log p_Y(y)=-\log(2\pi)-\frac12\left(y_1^2+y_2^2e^{-2y_1}\right)-y_1$.`],
    [4, R`A network is a composition of $k$ layers from $\mathbb R^n$ to $\mathbb R^m$. Compare the cost of the full Jacobian by forward mode and by reverse mode, and say which to use for a scalar loss.`, R`Forward mode: one pass per input direction. Reverse mode: one pass per output.`, R`Forward mode computes $J v$ for one $v$ per pass, so it needs $n$ passes for the full $m\times n$ Jacobian. Reverse mode computes $u^{\mathsf T}J$ per pass, so it needs $m$ passes. Each pass costs a small constant multiple of the forward evaluation. For a scalar loss $m=1$, reverse mode gives the whole gradient in one backward pass: this is why backpropagation is used for training. Forward mode wins when $n\ll m$, for example sensitivities to a few hyperparameters.`]
  ]
});
}
