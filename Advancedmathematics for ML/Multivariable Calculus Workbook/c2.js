{
COURSE.push({
  id: 'c2', num: '2', title: 'Partial derivatives',
  blurb: 'Domains, level sets and limits in two variables; partial derivatives and their rules; second derivatives and the Hessian; true differentiability, tangent planes, linearization and the chain rule.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Domains of two-variable functions', goal: 'Find the set of inputs where a formula in x and y makes sense over the real numbers.', b: [
      ['p', R`The <b>domain</b> of $f(x,y)$ is the set of input points where the formula gives a real number. Each operation brings its own rule, and an input must satisfy every rule at once. The <b>range</b> is the set of outputs actually produced.`],
      ['an', R`A building with several security checks in a row. You only get in if you pass every one: square roots, denominators and logarithms each check something different.`],
      ['rule', 'The four restrictions', R`$\sqrt u$: $u\ge0$. $\quad 1/v$: $v\ne0$. $\quad \ln u$: $u>0$. $\quad 1/\ln u$: $u>0$ and $u\ne1$.<br>A zero <i>numerator</i> is allowed; a zero <i>denominator</i> is not.`],
      ['ex', 'Combine three rules', R`Find the domain of $f(x,y)=\dfrac{\sqrt{4-x^2-y^2}}{\ln y}$.`, [
        R`Root: $4-x^2-y^2\ge0$, the closed disk of radius $2$.`,
        R`Logarithm: $y>0$, the open upper half-plane.`,
        R`Denominator: $\ln y\ne0$, so $y\ne1$.`,
        R`Domain: points of the disk with $0\lt y\le2$ and $y\ne1$. The point $(0,2)$ is allowed: the numerator is $0$ there, which is fine.`]],
      ['trap', R`Excluding points where a numerator vanishes. $\sqrt{4-x^2-y^2}=0$ on the circle is perfectly fine; only denominators may not be zero.`],
      ['ck', { k: 'choice', q: R`What is the domain of $f(x,y)=\ln(x-y)$?`, o: [
        [R`The open half-plane $x>y$`, true, R`A logarithm needs a strictly positive argument.`],
        [R`The closed half-plane $x\ge y$`, false, R`$\ln 0$ is undefined, so the line $x=y$ is excluded.`],
        [R`All of the plane`, false, R`$\ln$ of a negative number is not real.`]],
        hint: R`Logarithms need $u>0$, strictly.`, sol: R`$x-y>0$, the points strictly below the line $y=x$.` }],
      ['ck', { k: 'num', q: R`What is the largest value in the range of $g(x,y)=\sqrt{9-x^2-y^2}$?`, a: 3, l: 'max',
        hint: R`The radicand is largest when $x=y=0$.`,
        sol: R`$9-x^2-y^2\le9$, so $g\le3$, attained at the origin. The range is $[0,3]$.`,
        miss: [[9, R`$9$ is the radicand. Take its square root.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Level curves and contour maps', goal: 'Draw the level curves of a two-variable function and read steepness from their spacing.', b: [
      ['p', R`A <b>level curve</b> of $f$ is the set of inputs where $f$ takes one fixed value $c$. It lies in the input plane. Drawing several, for evenly spaced $c$, gives a <b>contour map</b>. Lifted to height $c$, each level curve becomes a horizontal trace of the graph.`],
      ['an', R`Contour lines on a hiking map. Each line is one altitude. Where the lines bunch together, the ground is steep.`],
      ['rule', 'Level set', R`$$L_c=\{(x,y)\in D : f(x,y)=c\}.$$ It can be a curve, several pieces, a single point or empty. It keeps the domain: inputs excluded from $D$ stay excluded even after you multiply out denominators, square or cancel.`],
      ['viz', 'field2d', 'Drag the orange knob. The purple curve is the level curve through your point; the faint curves are other levels. Blue is low ground, orange is high.', { fn: 'bowl', p: [1.2, 0.8], fns: ['bowl', 'saddle', 'xy', 'plane', 'wave'], grad: false }],
      ['ex', 'Level curves of a ratio', R`Describe the level curves of $f(x,y)=\dfrac yx$.`, [
        R`Domain: $x\ne0$.`,
        R`$\frac yx=c$ gives $y=cx$: a line through the origin with slope $c$.`,
        R`But $x\ne0$ removes the origin. So each $L_c$ is a line through the origin with the origin deleted (two open rays).`]],
      ['trap', R`Writing $L_c$ for $y/x$ as the full line $y=cx$. Multiplying by $x$ silently added the point $(0,0)$, which is not in the domain.`],
      ['ck', { k: 'choice', q: R`What is the level set of $f(x,y)=x^2+y^2$ at $c=-1$?`, o: [
        [R`Empty`, true, R`A sum of squares is never negative.`],
        [R`A circle of radius $1$`, false, R`That is $c=+1$.`],
        [R`The origin`, false, R`That is $c=0$.`]],
        hint: R`Can $x^2+y^2$ be negative?`, sol: R`$x^2+y^2\ge0$, so no input gives $-1$: $L_{-1}=\varnothing$.` }],
      ['ck', { k: 'num', q: R`The level curve $x^2+4y^2=4$ is an ellipse. How far does it reach along the $x$-axis from the center?`, a: 2, l: 'semiaxis',
        hint: R`Divide by $4$: $\frac{x^2}{4}+y^2=1$.`,
        sol: R`$\frac{x^2}{4}+y^2=1$: semiaxis $2$ along $x$, $1$ along $y$.`,
        miss: [[4, R`$4$ is the semiaxis squared.`], [1, R`$1$ is the semiaxis along $y$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Level surfaces of three-variable functions', goal: 'Describe the level sets of a function of x, y and z, including periodic ones.', b: [
      ['p', R`A function $w=f(x,y,z)$ has three inputs, so its graph would need four dimensions. Instead we draw its <b>level surfaces</b> $f(x,y,z)=c$ in ordinary space. Each one collects every point with the same output.`],
      ['an', R`Temperature in a room. The surfaces of equal temperature (isotherms) wrap around a heater like the layers of an onion.`],
      ['rule', 'Spheres as level surfaces', R`For $f=x^2+y^2+z^2$: $c>0$ gives the sphere of radius $\sqrt c$; $c=0$ gives the origin; $c\lt0$ gives the empty set.<br>A periodic output can give infinitely many pieces: include every branch the equation allows.`],
      ['ex', 'Three families', R`Describe some level surfaces of $x+2y+3z$, of $x^2+y^2-z^2$, and of $\cos z$.`, [
        R`$x+2y+3z=c$: parallel planes, all with normal $(1,2,3)$.`,
        R`$x^2+y^2-z^2=c$: one sheet for $c>0$, a cone for $c=0$, two sheets for $c\lt0$ (Chapter 1).`,
        R`$\cos z=1$: $z=2\pi n$ for every integer $n$, infinitely many horizontal planes.`]],
      ['trap', R`Keeping only one branch of a periodic equation: $\cos z=1$ is not just the plane $z=0$.`],
      ['ck', { k: 'num', q: R`The level surface $x^2+y^2+z^2-2z=3$ is a sphere. What is its radius?`, a: 2, l: 'radius',
        hint: R`Complete the square in $z$.`,
        sol: R`$x^2+y^2+(z-1)^2=4$: radius $2$, center $(0,0,1)$.`,
        miss: [[Math.sqrt(3), R`Complete the square first: the right side becomes $3+1=4$.`], [4, R`$4$ is the radius squared.`]] }],
      ['ck', { k: 'choice', q: R`What is the level surface $x^2+y^2-z^2=-4$?`, o: [
        [R`A hyperboloid of two sheets`, true, R`It is $\frac{z^2}{4}-\frac{x^2}{4}-\frac{y^2}{4}=1$.`],
        [R`A hyperboloid of one sheet`, false, R`Normalize the right side to $+1$ first.`],
        [R`Empty`, false, R`$(0,0,2)$ satisfies it.`]],
        hint: R`Multiply by $-1$ and divide by $4$.`, sol: R`$z^2-x^2-y^2=4$, two minus signs after normalizing: two sheets along $z$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Limits along every path', goal: 'Show a two-variable limit fails by comparing two paths, or prove it exists by squeezing.', b: [
      ['p', R`In one variable you approach a point from the left or the right. In the plane there are infinitely many ways in: along lines, along parabolas, spiralling. A limit $L$ exists only if $f$ gets close to $L$ no matter how you approach. So two paths with different limits prove there is <b>no</b> limit. Matching paths prove nothing; to prove a limit exists, trap $|f-L|$ under something that goes to $0$.`],
      ['an', R`A summit must be reachable at one height from every trail. If two trails arrive at different heights, there is a cliff at the top.`],
      ['rule', 'Limit and continuity', R`$\displaystyle\lim_{q\to p}f(q)=L$ means: $\forall\varepsilon>0\ \exists\delta>0$ such that $q\in D,\ 0\lt\|q-p\|\lt\delta\implies|f(q)-L|\lt\varepsilon.$<br>$f$ need not be defined at $p$. <b>Continuity</b> at $p$ also requires $p\in D$ and $f(p)=L$.`],
      ['viz', 'field2d', 'The level curves of xy/(x²+y²) are rays from the origin, each with its own value. Drag the point around the origin: values near (0,0) range over everything from −0.5 to 0.5.', { fn: 'path', p: [1, 0.5], grad: false }],
      ['ex', 'Two paths disagree', R`Does $\dfrac{xy}{x^2+y^2}$ have a limit at $(0,0)$?`, [
        R`Along $y=mx$ (with $x\ne0$): $\dfrac{mx^2}{x^2+m^2x^2}=\dfrac{m}{1+m^2}$.`,
        R`$m=0$ gives $0$; $m=1$ gives $\frac12$.`,
        R`Two paths, two limits: the limit does not exist.`]],
      ['ex', 'Squeeze to prove a limit', R`Find $\displaystyle\lim_{(x,y)\to(0,0)}\frac{x^2y}{x^2+y^2}$.`, [
        R`$\frac{x^2}{x^2+y^2}\le1$, so $\left|\frac{x^2y}{x^2+y^2}\right|\le|y|$.`,
        R`$|y|\to0$ however you approach, so the limit is $0$.`]],
      ['trap', R`Testing only straight lines. $\frac{x^2y}{x^4+y^2}$ tends to $0$ along every line $y=mx$, but along $y=x^2$ it equals $\frac{x^4}{2x^4}=\frac12$. No limit.`],
      ['ck', { k: 'num', q: R`What does $\dfrac{xy}{x^2+y^2}$ tend to along the path $y=x$?`, a: 0.5, l: 'limit',
        hint: R`Substitute $y=x$ and simplify.`,
        sol: R`$\frac{x^2}{2x^2}=\frac12$.`,
        miss: [[1, R`The denominator is $x^2+x^2=2x^2$.`], [0, R`$0$ is the limit along the axes, not along $y=x$.`]] }],
      ['ck', { k: 'choice', q: R`What is $\displaystyle\lim_{(x,y)\to(0,0)}\frac{x^3+y^3}{x^2+y^2}$?`, o: [
        [R`$0$`, true, R`$|x^3|\le|x|(x^2+y^2)$ and likewise for $y$, so $|f|\le|x|+|y|\to0$.`],
        [R`It does not exist`, false, R`Every path gives $0$, and a squeeze proves it.`],
        [R`$1$`, false, R`Along the $x$-axis the value is $x\to0$.`]],
        hint: R`Bound $\frac{|x|^3}{x^2+y^2}$ by $|x|$.`, sol: R`$\left|\frac{x^3+y^3}{x^2+y^2}\right|\le\frac{|x|x^2+|y|y^2}{x^2+y^2}\le|x|+|y|\to0$.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Partial derivatives: one input changes', goal: 'Compute a partial derivative by holding the other variable fixed, and see it as the slope of a slice.', b: [
      ['p', R`The <b>partial derivative</b> $f_x$ is the ordinary derivative in $x$ while $y$ is frozen. Geometrically, freeze $y=b$: the graph becomes a curve (a slice), and $f_x(a,b)$ is that curve's slope at $x=a$. Likewise $f_y$ freezes $x$.`],
      ['an', R`On a hill, $f_x$ is your slope when you walk due east; $f_y$ is your slope when you walk due north. Same spot, two different slopes.`],
      ['rule', 'Definition', R`$$f_x(a,b)=\lim_{h\to0}\frac{f(a+h,b)-f(a,b)}{h},\qquad f_y(a,b)=\lim_{h\to0}\frac{f(a,b+h)-f(a,b)}{h}.$$ These are finite two-sided limits. Find the derivative function first, then evaluate it. For $q(x)=x^2$ the quotient is $2x+h$, so $q'(x)=2x$.`],
      ['viz', 'surf3d', 'Move a and b. Orange: the slice with y held fixed, slope fx. Purple: the slice with x held fixed, slope fy.', { s: 'bowl', tan: 'slices', at: [0.8, 0.6] }],
      ['ex', 'Freeze, then differentiate', R`$f(x,y)=x^2y+3y^2$. Find $f_x$, $f_y$ at $(1,2)$.`, [
        R`$f_x$: treat $y$ as a constant. $\frac{\partial}{\partial x}(x^2y)=2xy$, and $3y^2$ is constant: $f_x=2xy$.`,
        R`$f_y$: treat $x$ as a constant. $f_y=x^2+6y$.`,
        R`At $(1,2)$: $f_x=4$, $f_y=13$.`]],
      ['trap', R`Differentiating the frozen variable. In $\frac{\partial}{\partial x}(x^2y)$, $y$ is a constant like $7$: the answer is $2xy$, with no extra term for $y$.`],
      ['ck', { k: 'num', q: R`For $f(x,y)=x^3y^2-4y$, find $f_x(1,2)$.`, a: 12, l: 'f_x',
        hint: R`$-4y$ does not depend on $x$.`,
        sol: R`$f_x=3x^2y^2$, so $f_x(1,2)=3\cdot1\cdot4=12$.`,
        miss: [[0, R`$0$ is $f_y(1,2)=2x^3y-4$. You differentiated in $y$.`], [8, R`Differentiate $x^3$ to $3x^2$: $3\cdot4=12$.`]] }],
      ['ck', { k: 'num', q: R`Same function: find $f_y(1,2)$.`, a: 0, l: 'f_y',
        hint: R`$\frac{\partial}{\partial y}(x^3y^2)=2x^3y$.`,
        sol: R`$f_y=2x^3y-4=4-4=0$.`,
        miss: [[4, R`Do not forget the $-4$ from $-4y$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Derivative rules with one variable frozen', goal: 'Apply the product, quotient, chain, exponential, logarithm and trigonometric rules to partial derivatives.', b: [
      ['p', R`Every single-variable rule still works. The frozen variable behaves like a number. The most common slip is in the chain rule: an inner function contributes its own partial derivative.`],
      ['an', R`It is single-variable calculus with a disguise: the other letter is just a constant wearing a costume.`],
      ['rule', 'Rules (primes mean the selected variable)', R`$(uv)'=u'v+uv'$, $\ (u/v)'=\frac{u'v-uv'}{v^2}$ ($v\ne0$), $\ (\phi(u))'=\phi'(u)u'$.<br>$(e^u)'=e^uu'$, $(a^u)'=a^u\ln(a)\,u'$ ($a>0$), $(\ln u)'=\frac{u'}{u}$, $(\log_au)'=\frac{u'}{u\ln a}$.<br>Radians: $(\sin u)'=\cos(u)u'$, $(\cos u)'=-\sin(u)u'$, $(\tan u)'=\frac{u'}{\cos^2u}$,<br>$(\arcsin u)'=\frac{u'}{\sqrt{1-u^2}}$, $(\arccos u)'=\frac{-u'}{\sqrt{1-u^2}}$ ($|u|\lt1$), $(\arctan u)'=\frac{u'}{1+u^2}$.`],
      ['ex', 'Product and chain together', R`$f(x,y)=e^{xy}\sin y$. Find $f_x$ and $f_y$ at $(0,\frac\pi2)$.`, [
        R`$f_x$: $\sin y$ is constant, and $(e^{xy})_x=ye^{xy}$. So $f_x=ye^{xy}\sin y$.`,
        R`$f_y$: product rule. $f_y=xe^{xy}\sin y+e^{xy}\cos y$.`,
        R`At $(0,\frac\pi2)$: $f_x=\frac\pi2\cdot1\cdot1=\frac\pi2$ and $f_y=0+1\cdot0=0$.`]],
      ['trap', R`Dropping the inner derivative: $\frac{\partial}{\partial x}\sin(xy^2)=y^2\cos(xy^2)$, not $\cos(xy^2)$.`],
      ['ck', { k: 'num', q: R`For $f(x,y)=\arctan(y/x)$, find $f_y(2,2)$.`, a: 0.25, l: 'f_y',
        hint: R`Inner function $u=y/x$ has $u_y=1/x$.`,
        sol: R`$f_y=\frac{1/x}{1+y^2/x^2}=\frac{x}{x^2+y^2}=\frac{2}{8}=\frac14$.`,
        miss: [[0.5, R`You forgot the inner factor $u_y=\frac1x=\frac12$.`]] }],
      ['ck', { k: 'num', q: R`For $f(x,y)=x^y$ with $x>0$, find $f_x(2,3)$.`, a: 12, l: 'f_x',
        hint: R`With $y$ frozen, $x^y$ is a power of $x$.`,
        sol: R`$f_x=yx^{y-1}=3\cdot2^2=12$. (By contrast $f_y=x^y\ln x=8\ln2$.)`,
        miss: [[8 * Math.LN2, R`That is $f_y=x^y\ln x$. With $y$ fixed, use the power rule in $x$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Coordinate tangent lines', goal: 'Write the tangent lines to the two coordinate slices of a graph at a point.', b: [
      ['p', R`Each slice through the point $P=(a,b,f(a,b))$ has a tangent line. Along the $x$-slice, moving $1$ in $x$ raises the height by $f_x$, so its direction is $(1,0,f_x)$. Along the $y$-slice the direction is $(0,1,f_y)$.`],
      ['an', R`Two skewers stuck into a cake at the same point: one aimed east, one aimed north, each lying flat against the icing.`],
      ['rule', 'Coordinate tangent lines', R`$$\ell_x=P+t\,(1,0,f_x(a,b)),\qquad \ell_y=P+t\,(0,1,f_y(a,b)).$$ The relevant partial must exist. Any nonzero multiple of a direction gives the same line. Having both lines does <b>not</b> prove $f$ is differentiable.`],
      ['viz', 'surf3d', 'The dashed lines are the coordinate tangent lines. Move a and b and watch their tilts follow fx and fy.', { s: 'hill', tan: 'slices', at: [1, 0.6] }],
      ['ex', 'Two tangent lines', R`$f(x,y)=4-x^2-2y^2$ at $(1,1)$.`, [
        R`$f(1,1)=1$, so $P=(1,1,1)$.`,
        R`$f_x=-2x=-2$, $f_y=-4y=-4$.`,
        R`$\ell_x=(1,1,1)+t(1,0,-2)$ and $\ell_y=(1,1,1)+t(0,1,-4)$.`]],
      ['trap', R`Writing a 2D direction like $(1,f_x)$. The line lives in space, so it needs three components, with $0$ in the frozen coordinate.`],
      ['ck', { k: 'vec', q: R`For $f(x,y)=x^2y+y^3$ at $(1,1)$, give a direction vector for $\ell_y$.`, a: [0, 1, 4], par: true,
        hint: R`$f_y=x^2+3y^2$.`,
        sol: R`$f_y(1,1)=1+3=4$, so $(0,1,4)$ (or any nonzero multiple).`,
        miss: [[[1, 0, 2], R`That is the direction of $\ell_x$ ($f_x=2xy=2$).`], [[0, 1, 2], R`$2$ is $f_x$. For $\ell_y$ use $f_y=4$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Second partials and the Hessian', goal: 'Compute all second partial derivatives in the right order and assemble the Hessian matrix.', b: [
      ['p', R`Partial derivatives are functions too, so you can differentiate them again. $f_{xx}$ differentiates $f_x$ in $x$; the <b>mixed partial</b> $f_{xy}$ differentiates $f_x$ in $y$. All four second partials go into a $2\times2$ table called the <b>Hessian</b>.`],
      ['an', R`The slope of a slope. $f_{xy}$ asks: as I walk north, how fast does my eastward steepness change?`],
      ['rule', 'Order convention and Hessian', R`$$f_{xy}=(f_x)_y=\frac{\partial^2f}{\partial y\,\partial x},\qquad H_f=\begin{bmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{bmatrix}.$$ Subscripts are read left to right; in the fraction the rightmost operator acts first. Finish differentiating before you evaluate.`],
      ['ex', 'All four second partials', R`$f(x,y)=x^3y^2+e^{2x}$ at $(1,1)$.`, [
        R`$f_x=3x^2y^2+2e^{2x}$, $\ f_y=2x^3y$.`,
        R`$f_{xx}=6xy^2+4e^{2x}$, $\ f_{xy}=6x^2y$, $\ f_{yx}=6x^2y$, $\ f_{yy}=2x^3$.`,
        R`At $(1,1)$: $H=\begin{bmatrix} 6+4e^2 & 6 \\ 6 & 2 \end{bmatrix}$. The mixed partials agree, as they will for smooth functions (next lesson).`]],
      ['trap', R`Evaluating too early. Plugging $y=1$ into $f_x$ and then differentiating in $y$ gives $0$, because the $y$ is gone.`],
      ['ck', { k: 'num', q: R`For $f(x,y)=x^2y^3$, find $f_{xy}(1,2)$.`, a: 24, l: 'f_xy',
        hint: R`$f_x=2xy^3$; now differentiate in $y$.`,
        sol: R`$f_{xy}=6xy^2=6\cdot1\cdot4=24$.`,
        miss: [[16, R`$16$ is $f_x(1,2)$. Differentiate once more in $y$.`]] }],
      ['ck', { k: 'num', q: R`Same function: find $f_{yy}(1,2)$.`, a: 12, l: 'f_yy',
        hint: R`$f_y=3x^2y^2$.`,
        sol: R`$f_{yy}=6x^2y=12$.`,
        miss: [[24, R`$24$ is $f_{xy}$. Differentiate $f_y$ in $y$ again.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'When mixed partials agree', goal: 'Use symmetry of mixed partials to test whether a proposed pair of partial derivatives can come from one function.', b: [
      ['p', R`For smooth functions the order of differentiation does not matter: $f_{xy}=f_{yx}$. This gives a quick test. If someone claims $f_x=P$ and $f_y=Q$, then $P_y$ and $Q_x$ must agree. A mismatch kills the claim. A match lets you try to build $f$, and producing $f$ proves it.`],
      ['an', R`On a smooth hill, "east then north" and "north then east" twist your slope by the same amount.`],
      ['rule', 'Symmetry and compatibility', R`If $f_{xy}$ and $f_{yx}$ exist and are continuous on an open neighborhood, then $f_{xy}=f_{yx}$ there. Mere existence is not enough. For order $r$, continuous partials through order $r$ let you reorder freely.<br>Compatibility: $f_x=P,\ f_y=Q\implies P_y=Q_x$.`],
      ['ex', 'Test and rebuild', R`Is there $f$ with $f_x=2xy+1$ and $f_y=x^2+3y^2$?`, [
        R`$P_y=2x$ and $Q_x=2x$: compatible.`,
        R`Integrate $P$ in $x$: $f=x^2y+x+g(y)$, where $g$ can depend on $y$ only.`,
        R`Then $f_y=x^2+g'(y)$ must equal $x^2+3y^2$, so $g=y^3$.`,
        R`$f=x^2y+x+y^3$ (plus any constant). Check: $f_x=2xy+1$ ✓, $f_y=x^2+3y^2$ ✓.`]],
      ['trap', R`Thinking $P_y=Q_x$ always guarantees an $f$ on any domain. $P=\frac{-y}{x^2+y^2}$, $Q=\frac{x}{x^2+y^2}$ match everywhere except the origin, yet no single smooth $f$ works around the whole punctured plane (the would-be $f$ is the angle $\theta$, which jumps by $2\pi$). Building $f$ explicitly is the real proof.`],
      ['ck', { k: 'choice', q: R`Can a smooth $f$ have $f_x=3y$ and $f_y=2x$?`, o: [
        [R`No`, true, R`$P_y=3$ but $Q_x=2$.`],
        [R`Yes, $f=3xy$`, false, R`Then $f_y=3x$, not $2x$.`],
        [R`Yes, $f=5xy/2$`, false, R`Then $f_x=\frac52y$, not $3y$.`]],
        hint: R`Compare $P_y$ with $Q_x$.`, sol: R`$P_y=3\ne2=Q_x$, so no smooth $f$ exists.` }],
      ['ck', { k: 'num', q: R`For which $k$ can $f_x=2x+ky$ and $f_y=4x+2y$ come from one smooth $f$?`, a: 4, l: 'k',
        hint: R`Set $P_y=Q_x$.`,
        sol: R`$P_y=k$ and $Q_x=4$, so $k=4$; then $f=x^2+4xy+y^2$.`,
        miss: [[2, R`$Q_x$ is the $x$-derivative of $4x+2y$, which is $4$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Differentiability: the error must vanish fast', goal: 'State what it means for f to be differentiable at a point and spot functions that have partials but are not differentiable.', b: [
      ['p', R`Partials only look along two directions. <b>Differentiable</b> asks more: the tangent-plane prediction must be good in <i>every</i> direction at once, with an error that shrinks faster than the step size. If $f$ is differentiable, it is continuous and has partials; the reverse can fail.`],
      ['an', R`Zoom into the graph under a microscope. A differentiable surface flattens into a plane. A pleated or creased surface never does, even if it looks flat along the two grid lines.`],
      ['rule', 'The error condition', R`$$E(h,k)=f(a+h,b+k)-f(a,b)-f_x(a,b)h-f_y(a,b)k,\qquad \frac{E(h,k)}{\sqrt{h^2+k^2}}\to0.$$ The limit is over nonzero $(h,k)\to(0,0)$. $E\to0$ alone is not enough.<br><b>Sufficient test:</b> if $f_x,f_y$ exist near $(a,b)$ and are continuous at $(a,b)$, then $f$ is differentiable there.`],
      ['ex', 'Partials exist, still not differentiable', R`$f(x,y)=\sqrt{|xy|}$ at the origin.`, [
        R`On the axes $f=0$, so $f_x(0,0)=f_y(0,0)=0$ and the candidate plane is $z=0$.`,
        R`Then $E(h,k)=\sqrt{|hk|}$. Along $h=k$: $\frac{E}{\sqrt{2h^2}}=\frac{|h|}{\sqrt2|h|}=\frac{1}{\sqrt2}$.`,
        R`That does not tend to $0$, so $f$ is not differentiable at the origin, even though both partials exist and $f$ is continuous.`]],
      ['trap', R`"Both partials exist, so $f$ is differentiable." The function $\frac{xy}{x^2+y^2}$ (with value $0$ at the origin) has $f_x(0,0)=f_y(0,0)=0$ but is not even continuous there.`],
      ['ck', { k: 'num', q: R`For $f(x,y)=x^2+y^2$ at $(1,0)$, compute $E(h,k)$ for $(h,k)=(0.1,0.2)$.`, a: 0.05, l: 'E',
        hint: R`$f_x(1,0)=2$, $f_y(1,0)=0$. Subtract the linear part from the true change.`,
        sol: R`True change: $1.1^2+0.2^2-1=0.25$. Linear part: $2(0.1)+0=0.2$. $E=0.05=h^2+k^2$, and $E/\sqrt{h^2+k^2}=\sqrt{h^2+k^2}\to0$ ✓.`,
        miss: [[0.25, R`$0.25$ is the full change. Subtract the linear part $f_xh=0.2$.`]] }],
      ['ck', { k: 'choice', q: R`Which statement is always true?`, o: [
        [R`Continuous partials near $p$ imply $f$ is differentiable at $p$`, true, R`This is the sufficient test.`],
        [R`If both partials exist at $p$, $f$ is continuous at $p$`, false, R`$\frac{xy}{x^2+y^2}$ is a counterexample.`],
        [R`If $f$ is differentiable at $p$, its partials are continuous at $p$`, false, R`The test is sufficient, not necessary; Lesson 14 has a differentiable function with discontinuous partials.`]],
        hint: R`Which direction does the sufficient test go?`, sol: R`Only the first is a theorem. The other two fail for standard counterexamples.` }]
    ]},
    { id: 'l11', lv: 3, title: 'Tangent planes and linearization', goal: 'Write the tangent plane to a graph and use it to estimate nearby values.', b: [
      ['p', R`At a point where $f$ is differentiable, the graph has a <b>tangent plane</b>. It contains both coordinate tangent lines. The plane, viewed as a function, is the <b>linearization</b> $L$: the best affine guess for $f$ near the base point.`],
      ['an', R`Lay a pane of glass on the hillside so it touches at one spot. Near that spot, the glass and the hill are almost the same height.`],
      ['rule', 'Tangent plane, normal and linearization', R`$$z-f(a,b)=f_x(a,b)(x-a)+f_y(a,b)(y-b),\qquad n=(-f_x,-f_y,1).$$ $$L(a+h,b+k)=f(a,b)+f_xh+f_yk,\qquad f(a+h,b+k)\approx L(a+h,b+k).$$ Requires differentiability at $(a,b)$. A horizontal tangent plane means both partials are $0$.`],
      ['viz', 'surf3d', 'Move a and b: the orange patch is the tangent plane. Rotate to see it touching the surface.', { s: 'hill', tan: true, at: [0.8, 0.5] }],
      ['ex', 'Estimate with the plane', R`$f(x,y)=x^2y$ near $(2,1)$. Estimate $f(2.1,0.9)$.`, [
        R`$f(2,1)=4$, $f_x=2xy=4$, $f_y=x^2=4$.`,
        R`$L(2.1,0.9)=4+4(0.1)+4(-0.1)=4$.`,
        R`Actual: $2.1^2\cdot0.9=3.969$. Error $0.031$, small compared with the steps of $0.1$.`]],
      ['trap', R`Using the plane far from the base point. $L$ is exact as an affine function, but as a guess for $f$ it is only local; a guaranteed accuracy needs a separate error bound (Chapter 4).`],
      ['ck', { k: 'num', q: R`Use the linearization of $f(x,y)=e^x\cos y$ at $(0,0)$ to estimate $f(0.1,0.2)$.`, a: 1.1, l: 'L',
        hint: R`$f(0,0)=1$, $f_x=e^x\cos y$, $f_y=-e^x\sin y$.`,
        sol: R`$f_x(0,0)=1$, $f_y(0,0)=0$. $L=1+0.1+0=1.1$. (Actual $\approx1.0831$.)`,
        miss: [[1.3, R`$f_y(0,0)=-\sin0=0$, so the $y$-step adds nothing.`], [1, R`Add $f_x\cdot h=0.1$.`]] }],
      ['ck', { k: 'vec', q: R`Give a normal vector to the graph of $z=x^2+y^2$ at the point above $(1,2)$.`, a: [-2, -4, 1], par: true,
        hint: R`$n=(-f_x,-f_y,1)$.`,
        sol: R`$f_x=2$, $f_y=4$, so $n=(-2,-4,1)$ or any nonzero multiple, such as $(2,4,-1)$.`,
        miss: [[[2, 4, 1], R`The first two components need the opposite sign relative to the last: $(-2,-4,1)$, or equivalently $(2,4,-1)$.`]] }]
    ]},
    { id: 'l12', lv: 3, title: 'The chain rule along a path', goal: 'Differentiate a function of two variables along a moving point.', b: [
      ['p', R`Suppose the input moves along a path $g(t)=(x(t),y(t))$. Then $f(g(t))$ is an ordinary one-variable function. Its rate of change has one term for each way $t$ affects $f$: through $x$ and through $y$. Add them.`],
      ['an', R`A hiker crossing a hill. Altitude change per minute = (east slope × east speed) + (north slope × north speed).`],
      ['rule', 'One independent variable', R`$$\frac{d}{dt}f(g(t))=f_x(g(t))\,x'(t)+f_y(g(t))\,y'(t).$$ Needs $g$ differentiable at $t$ and $f$ differentiable at $g(t)$. Include every direct and indirect path. This total derivative differs from a partial, which freezes the other input.`],
      ['ex', 'Around a circle', R`$f=x^2y$, $x=\cos t$, $y=\sin t$. Find $\frac{df}{dt}$ at $t=\frac\pi4$.`, [
        R`$f_x=2xy$, $f_y=x^2$; $x'=-\sin t$, $y'=\cos t$.`,
        R`At $t=\frac\pi4$: $x=y=\frac{\sqrt2}{2}$, so $f_x=1$, $f_y=\frac12$, $x'=-\frac{\sqrt2}{2}$, $y'=\frac{\sqrt2}{2}$.`,
        R`$\frac{df}{dt}=1\cdot\left(-\frac{\sqrt2}{2}\right)+\frac12\cdot\frac{\sqrt2}{2}=-\frac{\sqrt2}{4}\approx-0.354$.`,
        R`Check directly: $f=\cos^2t\sin t$, $f'=-2\cos t\sin^2t+\cos^3t=-\frac{\sqrt2}{2}+\frac{\sqrt2}{4}$ ✓.`]],
      ['trap', R`Writing $\frac{df}{dx}=f_x$ when $y$ secretly depends on $x$. The total derivative is $f_x+f_y\,y'(x)$.`],
      ['ck', { k: 'num', q: R`$f=xy$ with $x=t^2$, $y=t^3$. Find $\frac{df}{dt}$ at $t=1$.`, a: 5, l: 'df/dt',
        hint: R`$f_x=y$, $f_y=x$, $x'=2t$, $y'=3t^2$.`,
        sol: R`$1\cdot2+1\cdot3=5$. Check: $f=t^5$, $f'(1)=5$ ✓.`,
        miss: [[6, R`The chain rule adds the two contributions; it does not multiply the speeds.`], [2, R`You kept only the path through $x$. Add $f_yy'=3$.`]] }]
    ]},
    { id: 'l13', lv: 4, title: 'Chain rule with several inputs; implicit differentiation', goal: 'Apply the multivariable chain rule to coordinate changes and differentiate implicitly defined functions.', b: [
      ['p', R`If $f$ depends on intermediate variables that each depend on several independent ones, every independent variable gets its own chain rule: sum over all intermediates. A key special case: if $F(x,y)=0$ defines $y$ as a function of $x$, differentiating $F(x,y(x))=0$ gives $y'$ without solving for $y$.`],
      ['an', R`A tree diagram: $f$ at the top, intermediates in the middle, independent variables at the bottom. Each route from top to bottom contributes a product of derivatives; add all routes.`],
      ['rule', 'Several independent variables; implicit derivative', R`$$\partial_j(f\circ g)(a)=\sum_{i=1}^m f_i(g(a))\,\partial_jg_i(a).$$ Outer partials at $g(a)$, inner partials at $a$.<br>If $F(x,y)=0$ and $F_y\ne0$: $\displaystyle\frac{dy}{dx}=-\frac{F_x}{F_y}$. In space, $F(x,y,z)=0$ with $F_z\ne0$: $\displaystyle\frac{\partial z}{\partial x}=-\frac{F_x}{F_z}$.`],
      ['ex', 'Polar coordinates', R`For $x=r\cos\theta$, $y=r\sin\theta$, express $f_r$ and $f_\theta$, and test on $f=x^2+y^2$.`, [
        R`$f_r=f_x\cos\theta+f_y\sin\theta$, and $f_\theta=-f_x\,r\sin\theta+f_y\,r\cos\theta$.`,
        R`For $f=x^2+y^2$: $f_r=2r\cos^2\theta+2r\sin^2\theta=2r$ and $f_\theta=-2r^2\cos\theta\sin\theta+2r^2\sin\theta\cos\theta=0$.`,
        R`Check: $f=r^2$ directly, so $f_r=2r$ and $f_\theta=0$ ✓.`]],
      ['ex', 'Implicit slope of a circle', R`Find $\frac{dy}{dx}$ on $x^2+y^2=25$ at $(3,4)$.`, [
        R`$F=x^2+y^2-25$: $F_x=2x=6$, $F_y=2y=8$.`,
        R`$\frac{dy}{dx}=-\frac68=-\frac34$. The radius has slope $\frac43$; the tangent is perpendicular ✓.`]],
      ['trap', R`Dropping the minus sign in $-F_x/F_y$. It comes from moving $F_x$ across: $F_x+F_y\,y'=0$.`],
      ['ck', { k: 'num', q: R`On the curve $x^3+y^3=9$, find $\frac{dy}{dx}$ at $(1,2)$.`, a: -0.25, l: 'dy/dx',
        hint: R`$F_x=3x^2$, $F_y=3y^2$.`,
        sol: R`$-\frac{3\cdot1}{3\cdot4}=-\frac14$.`,
        miss: [[0.25, R`Keep the minus sign: $y'=-F_x/F_y$.`], [-4, R`You inverted the fraction: it is $F_x$ over $F_y$.`]] }],
      ['ck', { k: 'num', q: R`Suppose $f_x(1,0)=3$ and $f_y(1,0)=5$. In polar coordinates, find $f_\theta$ at $r=1$, $\theta=0$.`, a: 5, l: 'f_θ',
        hint: R`$f_\theta=-f_x\,r\sin\theta+f_y\,r\cos\theta$, with $(x,y)=(1,0)$.`,
        sol: R`$-3\cdot1\cdot0+5\cdot1\cdot1=5$.`,
        miss: [[3, R`At $\theta=0$ the $f_x$ term has $\sin0=0$; it is the $f_y$ term that survives.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Counterexamples that test every hypothesis', goal: 'Know the standard counterexamples showing which hypotheses in this chapter are essential.', b: [
      ['p', R`Each theorem in this chapter has a hypothesis that matters. Researchers keep a small zoo of counterexamples to check which. Knowing them stops you from over-trusting a formula.`],
      ['an', R`Crash tests for cars. A good counterexample is a controlled crash that shows exactly which safety feature was holding everything together.`],
      ['rule', 'The zoo', R`<b>1. Unequal mixed partials.</b> $f=\frac{xy(x^2-y^2)}{x^2+y^2}$, $f(0,0)=0$: $f_{xy}(0,0)=-1$ but $f_{yx}(0,0)=1$ (the mixed partials are not continuous at $0$).<br><b>2. Every line agrees, still no limit.</b> $\frac{x^2y}{x^4+y^2}$: $0$ along every line, $\frac12$ along $y=x^2$.<br><b>3. Differentiable with discontinuous partials.</b> $f=(x^2+y^2)\sin\frac{1}{\sqrt{x^2+y^2}}$, $f(0,0)=0$: $|E|\le h^2+k^2$, so it is differentiable at $0$, yet $f_x$ oscillates near $0$. The sufficient test is not necessary.`],
      ['ex', 'Compute the unequal mixed partials', R`For example 1, find $f_{xy}(0,0)$ with $f_{xy}=(f_x)_y$.`, [
        R`For $y\ne0$, the quotient rule gives $f_x(0,y)=\frac{(-y^3)(y^2)-0}{y^4}=-y$. Also $f_x(0,0)=0$ because $f(x,0)=0$.`,
        R`So $f_x(0,y)=-y$ for every $y$, and $f_{xy}(0,0)=\frac{d}{dy}(-y)=-1$.`,
        R`By the antisymmetry $f(y,x)=-f(x,y)$, $f_y(x,0)=x$, so $f_{yx}(0,0)=+1$.`]],
      ['p', R`<b>In machine learning:</b> functions like ReLU, $\max(0,u)$, are not differentiable at their kinks. Automatic differentiation simply picks a value there (usually $0$). That is a convention, justified by subgradients (Chapter 5), not a classical derivative.`],
      ['trap', R`Believing "$f_{xy}=f_{yx}$ always". It needs continuity of the mixed partials near the point.`],
      ['ck', { k: 'num', q: R`For $f=\frac{xy(x^2-y^2)}{x^2+y^2}$, what is $f_x(0,2)$?`, a: -2, l: 'f_x',
        hint: R`Use the formula $f_x(0,y)=-y$ from the worked example.`,
        sol: R`$f_x(0,y)=-y$, so $f_x(0,2)=-2$.`,
        miss: [[2, R`The sign is negative: $f_x(0,y)=\frac{-y^5}{y^4}=-y$.`]] }],
      ['ck', { k: 'choice', q: R`Along which path does $\frac{x^2y}{x^4+y^2}$ tend to $\frac12$?`, o: [
        [R`$y=x^2$`, true, R`$\frac{x^4}{x^4+x^4}=\frac12$.`],
        [R`$y=x$`, false, R`$\frac{x^3}{x^4+x^2}=\frac{x}{x^2+1}\to0$.`],
        [R`$x=0$`, false, R`The function is $0$ there.`]],
        hint: R`Choose $y$ so that $x^4$ and $y^2$ have the same size.`, sol: R`$y=x^2$ makes $x^4$ and $y^2$ equal, giving $\frac12$.` }]
    ]}
  ],
  practice: [
    [1, R`Find and describe the domain of $f(x,y)=\dfrac{\sqrt{x-y^2}}{x-1}$.`, R`Two restrictions: the root and the denominator.`, R`Need $x-y^2\ge0$, that is $x\ge y^2$ (the region on and to the right of the parabola $x=y^2$), and $x\ne1$. So: the closed region $x\ge y^2$ with the vertical line $x=1$ removed.`],
    [1, R`Describe the level curves of $f(x,y)=x-y^2$.`, R`Solve $x-y^2=c$ for $x$.`, R`$x=y^2+c$: congruent parabolas opening toward $+x$, with vertex $(c,0)$. Equal spacing in $c$ shifts them evenly to the right.`],
    [2, R`Show that $\lim_{(x,y)\to(0,0)}\frac{x^2-y^2}{x^2+y^2}$ does not exist.`, R`Try the two axes.`, R`Along $y=0$: $\frac{x^2}{x^2}=1$. Along $x=0$: $\frac{-y^2}{y^2}=-1$. Two paths, two limits, so no limit.`],
    [2, R`For $f(x,y)=x\,e^{y/x}$ ($x\ne0$), find $f_x$ and $f_y$.`, R`Product rule for $f_x$; the inner function $y/x$ has $x$-derivative $-y/x^2$.`, R`$f_x=e^{y/x}+x\,e^{y/x}\left(-\frac{y}{x^2}\right)=e^{y/x}\left(1-\frac yx\right)$. $f_y=x\,e^{y/x}\cdot\frac1x=e^{y/x}$.`],
    [2, R`Find the Hessian of $f(x,y)=\sin x\cos y+xy^2$ at $\left(\frac\pi2,0\right)$.`, R`Compute $f_x$, $f_y$, then differentiate each again.`, R`$f_x=\cos x\cos y+y^2$, $f_y=-\sin x\sin y+2xy$. $f_{xx}=-\sin x\cos y$, $f_{xy}=-\cos x\sin y+2y$, $f_{yy}=-\sin x\cos y+2x$. At $(\frac\pi2,0)$: $H=\begin{bmatrix} -1 & 0 \\ 0 & \pi-1 \end{bmatrix}$.`],
    [3, R`Find the tangent plane to $z=x\,e^{xy}$ at $(1,0)$.`, R`$f(1,0)=1$; compute $f_x$, $f_y$ at $(1,0)$.`, R`$f_x=e^{xy}+xye^{xy}=1$, $f_y=x^2e^{xy}=1$. Plane: $z=1+(x-1)+y$, that is $z=x+y$.`],
    [3, R`Estimate $\sqrt{3.02^2+3.97^2}$ with a linearization.`, R`Use $f=\sqrt{x^2+y^2}$ at $(3,4)$.`, R`$f(3,4)=5$, $f_x=\frac35$, $f_y=\frac45$. $L=5+0.6(0.02)+0.8(-0.03)=5+0.012-0.024=4.988$. The true value is about $4.98812$.`],
    [3, R`Find $f$ with $f_x=y\cos(xy)+2x$ and $f_y=x\cos(xy)+1$, or show none exists.`, R`Check $P_y=Q_x$, then integrate $P$ in $x$.`, R`$P_y=\cos(xy)-xy\sin(xy)=Q_x$: compatible. $\int P\,dx=\sin(xy)+x^2+g(y)$; then $f_y=x\cos(xy)+g'(y)=x\cos(xy)+1$ gives $g=y$. So $f=\sin(xy)+x^2+y+C$.`],
    [4, R`Show that $u(x,t)=\sin(x-ct)+(x+ct)^3$ satisfies the wave equation $u_{tt}=c^2u_{xx}$.`, R`Chain rule: the inner functions $x\mp ct$ have $t$-derivatives $\mp c$.`, R`$u_x=\cos(x-ct)+3(x+ct)^2$, $u_{xx}=-\sin(x-ct)+6(x+ct)$. $u_t=-c\cos(x-ct)+3c(x+ct)^2$, $u_{tt}=-c^2\sin(x-ct)+6c^2(x+ct)=c^2u_{xx}$ ✓.`],
    [4, R`Prove that $f=\sqrt{|xy|}$ has $f_x(0,0)=f_y(0,0)=0$ but is not differentiable at the origin.`, R`Use the definition of the partials, then test $E/\sqrt{h^2+k^2}$ along $h=k$.`, R`$f(h,0)=0$, so $f_x(0,0)=\lim\frac{0-0}{h}=0$; likewise $f_y(0,0)=0$. Candidate plane $z=0$, so $E(h,k)=\sqrt{|hk|}$. Along $h=k\ne0$: $\frac{E}{\sqrt{2}|h|}=\frac{1}{\sqrt2}\not\to0$. Not differentiable.`],
    [4, R`With $x=r\cos\theta$, $y=r\sin\theta$, prove $f_x^2+f_y^2=f_r^2+\frac{1}{r^2}f_\theta^2$ for $r>0$.`, R`Use $f_r=f_x\cos\theta+f_y\sin\theta$ and $f_\theta=r(-f_x\sin\theta+f_y\cos\theta)$.`, R`$f_r^2=f_x^2\cos^2\theta+2f_xf_y\sin\theta\cos\theta+f_y^2\sin^2\theta$. $\frac{f_\theta^2}{r^2}=f_x^2\sin^2\theta-2f_xf_y\sin\theta\cos\theta+f_y^2\cos^2\theta$. Adding, the cross terms cancel and $\cos^2+\sin^2=1$: $f_x^2+f_y^2$. So $\|\nabla f\|^2$ in polar coordinates is $f_r^2+f_\theta^2/r^2$.`]
  ]
});
}
