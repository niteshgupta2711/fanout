{
COURSE.push({
  id: 'c1', num: '1', title: 'Surfaces in three dimensions',
  blurb: 'Read an equation in x, y and z as a shape: graphs, spheres, ellipsoids, hyperboloids, paraboloids, cones and cylinders, plus how lines and planes cut them.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Points and graphs in space', goal: 'Plot a point in three dimensions and decide whether it lies on the graph of a two-input function.', b: [
      ['p', R`A point in space needs three numbers $(x,y,z)$: two to say where you stand on the floor, one for height. A <b>function of two variables</b> $f(x,y)$ takes an input point $(x,y)$ and returns one number. Its <b>graph</b> collects every point $(x,y,f(x,y))$. That set is a surface: a landscape floating over the $xy$-floor.`],
      ['an', R`Think of a hiking map. Each spot $(x,y)$ on the map has one altitude. The real mountain is the graph: the map spot lifted to its altitude.`],
      ['rule', 'Graph and distance', R`The graph of $f$ on its domain $D$ is $\{(x,y,z) : (x,y)\in D,\ z=f(x,y)\}$.<br>The distance between $(x_1,y_1,z_1)$ and $(x_2,y_2,z_2)$ is $$\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}.$$`],
      ['viz', 'surf3d', 'Drag to rotate. Each button is the graph of a different f(x,y): one height above every floor point.', { s: 'bowl', list: ['bowl', 'hill', 'wave', 'bump', 'plane'] }],
      ['ex', 'Is the point on the graph?', R`Is $(1,2,3)$ on the graph of $f(x,y)=x^2+y^2-2$? How far is it from the origin?`, [
        R`A point $(a,b,c)$ is on the graph exactly when $c=f(a,b)$.`,
        R`$f(1,2)=1+4-2=3$, which equals the third coordinate. ✓ On the graph.`,
        R`Distance from $(0,0,0)$: $\sqrt{1^2+2^2+3^2}=\sqrt{14}\approx 3.74$.`]],
      ['trap', R`Picturing the graph of $f(x,y)$ as a curve in the plane. It has two inputs and one output, so it needs three axes: it is a surface in space.`],
      ['ck', { k: 'num', q: R`How high is the graph of $f(x,y)=3-x^2-y^2$ above the input point $(1,-1)$?`, a: 1, l: 'height',
        hint: R`Substitute $x=1$, $y=-1$ and be careful with $(-1)^2$.`,
        sol: R`$f(1,-1)=3-1-(-1)^2=3-1-1=1$.`,
        miss: [[3, R`$(-1)^2=+1$, so $-y^2=-1$, not $+1$.`], [5, R`Both squares are subtracted: $3-1-1$.`]] }],
      ['ck', { k: 'num', q: R`Find the distance between $(1,2,3)$ and $(4,6,3)$.`, a: 5, l: 'distance',
        hint: R`Square each coordinate difference, add, then take the square root.`,
        sol: R`Differences $3,4,0$. $\sqrt{9+16+0}=5$.`,
        miss: [[7, R`You added the differences $3+4$. Square them first: $\sqrt{9+16}$.`], [25, R`$25$ is the squared distance. Take the square root.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Spheres and completing the square', goal: 'Read off the center and radius of a sphere, even when its equation is expanded.', b: [
      ['p', R`A <b>sphere</b> is every point at one fixed distance $r$ (the radius) from a center $(h,k,\ell)$. Squaring the distance formula gives its equation. When the equation arrives multiplied out, complete the square in each variable to recover the center.`],
      ['an', R`Tie a rope of length $r$ to a peg floating in the air. Every place the rope's end can reach, pulled tight, is the sphere. Slack rope reaches inside: that is the solid ball.`],
      ['rule', 'Sphere and ball', R`$$(x-h)^2+(y-k)^2+(z-\ell)^2=r^2$$ is the sphere with center $(h,k,\ell)$ and radius $r>0$. With $\le$ instead of $=$ it is the solid ball.<br>Completing the square: $x^2+px=\left(x+\tfrac p2\right)^2-\tfrac{p^2}{4}$.`],
      ['ex', 'Find the center and radius', R`$x^2+y^2+z^2-4x+6z=12$.`, [
        R`Group by variable: $(x^2-4x)+y^2+(z^2+6z)=12$.`,
        R`Complete squares: $x^2-4x=(x-2)^2-4$ and $z^2+6z=(z+3)^2-9$.`,
        R`So $(x-2)^2+y^2+(z+3)^2=12+4+9=25$.`,
        R`Center $(2,0,-3)$, radius $5$. Check: $(2,0,2)$ is $5$ above the center, and $4+0+4-8+12=12$ ✓.`]],
      ['trap', R`Reading the sign of the center wrongly. $(z+3)^2=(z-(-3))^2$, so the center has $\ell=-3$, not $+3$.`],
      ['ck', { k: 'vec', q: R`Find the center of $x^2+y^2+z^2+2x-8y=8$.`, a: [-1, 4, 0],
        hint: R`Complete the square in $x$ and in $y$. There is no linear $z$ term.`,
        sol: R`$(x+1)^2-1+(y-4)^2-16+z^2=8$, so $(x+1)^2+(y-4)^2+z^2=25$. Center $(-1,4,0)$.`,
        miss: [[[1, -4, 0], R`$(x+1)^2$ means $h=-1$, and $(y-4)^2$ means $k=+4$. You flipped both signs.`]] }],
      ['ck', { k: 'num', q: R`What is the radius of that sphere?`, a: 5, l: 'radius',
        hint: R`Move the constants from completing the square to the right side.`,
        sol: R`$8+1+16=25=r^2$, so $r=5$.`,
        miss: [[Math.sqrt(8), R`You forgot to add the $1$ and $16$ created by completing the square.`], [25, R`$25$ is $r^2$. The radius is $5$.`]] }]
    ]},
    { id: 'l3', lv: 1, title: 'Traces: slicing a surface with a plane', goal: 'Find the curve where a horizontal or vertical plane cuts a surface, and tell it apart from its shadow on the floor.', b: [
      ['p', R`A <b>trace</b> is what you get when you cut a surface with a plane such as $z=k$, $x=k$ or $y=k$. Substitute the fixed value into the equation. What remains describes a curve that still lives in that plane, at that fixed coordinate. Its <b>projection</b> onto the floor simply drops the fixed coordinate.`],
      ['an', R`Slice a loaf of bread. Each slice shows a cross-section. The trace is the slice itself; the projection is the slice's outline traced onto the cutting board.`],
      ['rule', 'Trace at a fixed height', R`Trace at $z=z_0$: $\{(x,y,z_0) : F(x,y,z_0)=0\}$.<br>Projection of that trace to the $xy$-plane: $\{(x,y) : F(x,y,z_0)=0\}$.<br>A horizontal trace can be a curve, a point, several pieces or empty.`],
      ['viz', 'surf3d', 'Slide the amber plane. The red curve is the trace. Try the bowl at k below 0: the trace is empty.', { s: 'bowl', tr: true, k: 1, list: ['bowl', 'saddle', 'sphere'] }],
      ['ex', 'Traces of a bowl', R`Describe the traces of $z=x^2+y^2$ in the planes $z=4$, $z=0$, $z=-1$ and $x=1$.`, [
        R`$z=4$: $x^2+y^2=4$, a circle of radius $2$ lifted to height $4$.`,
        R`$z=0$: $x^2+y^2=0$ forces $x=y=0$: the single point $(0,0,0)$.`,
        R`$z=-1$: $x^2+y^2=-1$ has no real solutions: empty.`,
        R`$x=1$: $z=1+y^2$, a parabola in the vertical plane $x=1$.`]],
      ['trap', R`Writing the trace at $z=4$ as just $x^2+y^2=4$ and stopping. In space, that equation alone is a whole cylinder. The trace is the circle together with $z=4$.`],
      ['ck', { k: 'choice', q: R`What is the trace of $z=x^2-y^2$ in the plane $z=0$?`, o: [
        [R`Two crossing lines $y=x$ and $y=-x$ in the plane $z=0$`, true, R`$x^2-y^2=0$ factors as $(x-y)(x+y)=0$.`],
        [R`A single point`, false, R`That happens for $x^2+y^2=0$, where both squares add.`],
        [R`A hyperbola`, false, R`Hyperbolas appear at $z=k\ne 0$. At $k=0$ the hyperbola degenerates into its two asymptotes.`],
        [R`Empty`, false, R`$(1,1,0)$ is on it, so it is not empty.`]],
        hint: R`Factor $x^2-y^2$.`, sol: R`$x^2-y^2=(x-y)(x+y)=0$ gives $y=\pm x$, at height $0$.` }],
      ['ck', { k: 'num', q: R`Find the radius of the trace of $x^2+y^2+z^2=25$ in the plane $z=3$.`, a: 4, l: 'radius',
        hint: R`Set $z=3$ and solve for $x^2+y^2$.`,
        sol: R`$x^2+y^2=25-9=16$, a circle of radius $4$ at height $3$.`,
        miss: [[2, R`Radius is not $5-3$. Use $x^2+y^2=25-3^2$.`], [16, R`$16$ is the radius squared.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'The ellipsoid', goal: 'Read the center, semiaxes and traces of an ellipsoid, and find where it crosses a coordinate axis.', b: [
      ['p', R`Stretch a sphere by different amounts along the three axes and you get an <b>ellipsoid</b>. Its standard form shows the center and the three <b>semiaxes</b>: the distances from the center to the surface along each axis direction.`],
      ['an', R`A beach ball squeezed in a vice: still closed and smooth, but longer one way than another.`],
      ['rule', 'Ellipsoid in standard form', R`$$\frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}+\frac{(z-\ell)^2}{c^2}=1,\qquad a,b,c>0.$$ Center $(h,k,\ell)$, semiaxes $a,b,c$, full axes $2a,2b,2c$. Using $\le 1$ gives the solid inside.<br>Trace at $z=z_0$: $\dfrac{(x-h)^2}{a^2}+\dfrac{(y-k)^2}{b^2}=1-\dfrac{(z_0-\ell)^2}{c^2}$. Right side positive: ellipse; zero: one point; negative: empty.`],
      ['viz', 'surf3d', 'Slide the plane through the ellipsoid: ellipse, then a single point at the top, then nothing.', { s: 'ellipsoid', tr: true, k: 0.4 }],
      ['ex', 'Read everything off', R`$\dfrac{(x-1)^2}{4}+\dfrac{(y+2)^2}{9}+\dfrac{z^2}{16}=1$.`, [
        R`Center $(1,-2,0)$; semiaxes $2,3,4$; full axes $4,6,8$.`,
        R`Trace at $z=2$: right side $1-\tfrac{4}{16}=\tfrac34>0$, an ellipse $\dfrac{(x-1)^2}{3}+\dfrac{(y+2)^2}{27/4}=1$.`,
        R`Where it crosses the $x$-axis: set $y=0$ and $z=0$. Then $\dfrac{(x-1)^2}{4}+\dfrac49=1$, so $(x-1)^2=\dfrac{20}{9}$.`,
        R`$x=1\pm\dfrac{2\sqrt5}{3}$. Check one: $\dfrac{20/9}{4}+\dfrac49=\dfrac59+\dfrac49=1$ ✓.`]],
      ['trap', R`To find the $x$-axis crossings, setting $y=k$ and $z=\ell$ (the center values). That finds the ends of the axis through the center, $x=h\pm a$, which lie on the original $x$-axis only when $k=\ell=0$.`],
      ['ck', { k: 'num', q: R`For $\dfrac{x^2}{9}+\dfrac{y^2}{4}+\dfrac{(z-1)^2}{25}=1$, how long is the full axis in the $z$-direction?`, a: 10, l: 'length',
        hint: R`The semiaxis is $c=\sqrt{25}$. The full axis is twice that.`,
        sol: R`$c=5$, so the full axis is $2c=10$ (from $z=-4$ to $z=6$).`,
        miss: [[5, R`$5$ is the semiaxis. The full axis is $2c$.`], [25, R`$25$ is $c^2$. Take the square root, then double.`]] }],
      ['ck', { k: 'choice', q: R`For the same ellipsoid, what is the trace in the plane $z=7$?`, o: [
        [R`Empty`, true, R`$1-\frac{36}{25}\lt 0$: the plane is above the top $z=6$.`],
        [R`An ellipse`, false, R`Check the sign of $1-\frac{(7-1)^2}{25}$.`],
        [R`A single point`, false, R`That happens only at $z=6$ or $z=-4$.`]],
        hint: R`Compute $1-\frac{(z_0-\ell)^2}{c^2}$ with $z_0=7$, $\ell=1$, $c=5$.`, sol: R`$1-\frac{36}{25}=-\frac{11}{25}\lt 0$, so no points.` }]
    ]},
    { id: 'l5', lv: 2, title: 'One surface, two graphs', goal: 'Split a closed surface into upper and lower graph branches and state their common domain.', b: [
      ['p', R`An ellipsoid is not the graph of one function: above most floor points there are two heights. Solving for $z$ produces a $\pm$. Each sign is its own function, called a <b>branch</b>. Both branches share one domain $D$: the shadow of the whole surface on the floor, a <i>filled</i> ellipse.`],
      ['an', R`A clam: a top shell and a bottom shell joined along the rim. Each shell alone is a graph. The rim is where they meet.`],
      ['rule', 'Branches of an ellipsoid', R`$$z=\ell\pm c\sqrt{1-\frac{(x-h)^2}{a^2}-\frac{(y-k)^2}{b^2}},\quad D=\left\{(x,y): \frac{(x-h)^2}{a^2}+\frac{(y-k)^2}{b^2}\le 1\right\}.$$ Inside $D$ there are two heights; on the rim of $D$ the square root is $0$ and they meet.`],
      ['ex', 'Upper half of a sphere', R`Split $x^2+y^2+z^2=4$ into branches and evaluate the upper one at $(1,1)$.`, [
        R`Solve: $z^2=4-x^2-y^2$, so $z=\pm\sqrt{4-x^2-y^2}$.`,
        R`The root needs $4-x^2-y^2\ge 0$: $D$ is the disk $x^2+y^2\le 4$.`,
        R`Upper branch at $(1,1)$: $\sqrt{4-1-1}=\sqrt2\approx1.414$. Check: $1+1+2=4$ ✓.`]],
      ['trap', R`Saying the domain is the circle $x^2+y^2=4$. That is only the rim. Every point strictly inside also has two heights, so $D$ is the whole disk.`],
      ['ck', { k: 'num', q: R`Evaluate the upper branch of $\dfrac{x^2}{4}+\dfrac{y^2}{9}+z^2=1$ at $(x,y)=(1,0)$.`, a: Math.sqrt(3) / 2, l: 'z',
        hint: R`$z=\sqrt{1-\frac{x^2}{4}-\frac{y^2}{9}}$.`,
        sol: R`$z=\sqrt{1-\frac14}=\sqrt{\frac34}=\frac{\sqrt3}{2}\approx0.866$.`,
        miss: [[0.75, R`$\frac34$ is $z^2$. Take the square root.`]] }],
      ['ck', { k: 'choice', q: R`For a floor point on the rim of $D$, how many points of the ellipsoid lie directly above or below it?`, o: [
        [R`Exactly one`, true, R`The square root is zero there, so $z=\ell$ only.`],
        [R`Two`, false, R`That is true strictly inside $D$.`],
        [R`None`, false, R`None happens outside $D$.`]],
        hint: R`What is the square root equal to on the rim?`, sol: R`On the rim the radicand is $0$, so both branches give $z=\ell$: one point.` }]
    ]},
    { id: 'l6', lv: 2, title: 'Hyperboloids: count the minus signs', goal: 'Normalize a hyperboloid equation and decide between one sheet and two sheets, and along which axis.', b: [
      ['p', R`Put all three squared terms on the left with positive denominators and make the right side $+1$. Now count minus signs. One minus sign: a <b>hyperboloid of one sheet</b>, a connected tube with a narrow waist. Two minus signs: a <b>hyperboloid of two sheets</b>, two separate bowls with a gap between. The odd-one-out variable (the one whose sign differs) names the axis.`],
      ['an', R`One sheet is a cooling tower: pinched in the middle, never broken. Two sheets are two salad bowls facing away from each other with empty air between.`],
      ['rule', 'The two hyperboloids', R`With $u=x-h$, $v=y-k$, $w=z-\ell$ and $a,b,c>0$:<br>$\dfrac{u^2}{a^2}+\dfrac{v^2}{b^2}-\dfrac{w^2}{c^2}=1$: one sheet, axis $w$. Branches $w=\pm c\sqrt{u^2/a^2+v^2/b^2-1}$, domain $u^2/a^2+v^2/b^2\ge1$.<br>$\dfrac{w^2}{c^2}-\dfrac{u^2}{a^2}-\dfrac{v^2}{b^2}=1$: two sheets, axis $w$. Branches $w=\pm c\sqrt{1+u^2/a^2+v^2/b^2}$, all $(u,v)$, and $|w|\ge c$.<br>Right side $0$ instead of $1$: a cone.`],
      ['viz', 'surf3d', 'Compare the buttons. Slide the plane through the gap of the two-sheet surface: the trace is empty there.', { s: 'hyp1', tr: true, k: 0.4, list: ['hyp1', 'hyp2', 'cone'] }],
      ['ex', 'Classify two surfaces', R`(a) $-x^2-\dfrac{y^2}{4}+\dfrac{z^2}{9}=1$. (b) $\dfrac{x^2}{4}-y^2+z^2=1$.`, [
        R`(a) Reorder: $\dfrac{z^2}{9}-x^2-\dfrac{y^2}{4}=1$. Two minus signs: two sheets.`,
        R`(a) The odd one out is $z$, so the axis is the $z$-axis, and $|z|\ge 3$. The band $-3\lt z\lt 3$ is empty.`,
        R`(b) One minus sign, on $y$: one sheet around the $y$-axis.`,
        R`(b) Waist at $y=0$: the ellipse $\frac{x^2}{4}+z^2=1$.`]],
      ['trap', R`Counting signs before normalizing. $x^2+y^2-z^2=-1$ looks like one sheet, but multiplying by $-1$ gives $z^2-x^2-y^2=1$: two sheets. Multiplying both sides by $-1$ never changes the surface, so always make the right side $+1$ first.`],
      ['ck', { k: 'choice', q: R`Classify $x^2-y^2-z^2=1$.`, o: [
        [R`Two sheets, axis along $x$`, true, R`Two minus signs, and $x$ is the odd one out.`],
        [R`One sheet, axis along $x$`, false, R`One sheet needs exactly one minus sign.`],
        [R`Two sheets, axis along $z$`, false, R`The axis is the variable whose sign differs: $x$.`],
        [R`A cone`, false, R`A cone has right side $0$.`]],
        hint: R`Count minus signs with the right side already $+1$.`, sol: R`Two minus signs: two sheets. The positive term is $x^2$, so the sheets open along the $x$-axis, with $|x|\ge1$.` }],
      ['ck', { k: 'num', q: R`On $\dfrac{z^2}{9}-x^2-y^2=1$, what is the smallest possible value of $|z|$?`, a: 3, l: '|z|',
        hint: R`$\frac{z^2}{9}=1+x^2+y^2\ge 1$.`,
        sol: R`$z^2=9(1+x^2+y^2)\ge 9$, so $|z|\ge 3$, attained at $x=y=0$.`,
        miss: [[9, R`$9$ is the smallest $z^2$. Take the square root.`], [1, R`Multiply by $9$: $z^2\ge 9$.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Paraboloids: one variable appears to the first power', goal: 'Identify the axis and opening of a paraboloid and tell a bowl from a saddle.', b: [
      ['p', R`If one variable appears only to the first power and the other two are squared, the surface is a <b>paraboloid</b>. The linear variable is the axis. If the two squared terms have the same sign you get a bowl (<b>elliptic paraboloid</b>). If their signs differ you get a <b>saddle</b> (<b>hyperbolic paraboloid</b>).`],
      ['an', R`A satellite dish versus a horse saddle. On the saddle, walking forward goes up while walking sideways goes down.`],
      ['rule', 'Paraboloid form', R`$$w-w_0=A(u-u_0)^2+B(v-v_0)^2,\quad A,B\ne0.$$ $AB>0$: elliptic paraboloid, opening toward increasing $w$ if $A,B>0$ and decreasing $w$ if $A,B\lt0$. $AB\lt0$: hyperbolic paraboloid with saddle point $(u_0,v_0,w_0)$.<br>Traces: $u^2+v^2=k$ is a circle ($k>0$), point ($k=0$) or empty ($k\lt0$). $u^2-v^2=k$ is a hyperbola for $k\ne0$ and the two lines $u=\pm v$ for $k=0$.`],
      ['viz', 'surf3d', 'Switch between bowl and saddle and slide the plane: circles versus hyperbolas.', { s: 'saddle', tr: true, k: 0.6, list: ['bowl', 'saddle', 'xy'] }],
      ['ex', 'Find the axis first', R`Classify $y-1=-2(x-3)^2-(z+1)^2$.`, [
        R`The linear variable is $y$, so the axis is parallel to the $y$-axis.`,
        R`Coefficients $-2$ and $-1$ have the same sign: elliptic paraboloid.`,
        R`Both negative: it opens toward decreasing $y$, from the vertex $(3,1,-1)$.`]],
      ['trap', R`Assuming every paraboloid opens along $z$. In $x=y^2+z^2$ the linear variable is $x$, so it is a bowl lying on its side, opening toward $+x$.`],
      ['ck', { k: 'choice', q: R`Classify $z=3-x^2+2y^2$.`, o: [
        [R`Hyperbolic paraboloid with saddle point $(0,0,3)$`, true, R`Coefficients $-1$ and $+2$ differ in sign.`],
        [R`Elliptic paraboloid opening down`, false, R`That needs both coefficients negative.`],
        [R`Hyperboloid of one sheet`, false, R`$z$ appears linearly, so it is a paraboloid.`]],
        hint: R`Write it as $z-3=-x^2+2y^2$ and compare the signs.`, sol: R`$z-3=-1\cdot x^2+2y^2$; $AB=-2\lt0$: a saddle at $(0,0,3)$.` }],
      ['ck', { k: 'choice', q: R`Toward which direction does $x=y^2+z^2$ open?`, o: [
        [R`$+x$`, true, R`$x\ge0$ always, growing away from the vertex.`],
        [R`$+z$`, false, R`$z$ is squared here, not linear.`],
        [R`$-x$`, false, R`The right side is never negative.`]],
        hint: R`Which variable is linear, and can it be negative?`, sol: R`$x$ is linear and equals a sum of squares, so $x\ge0$: it opens toward $+x$.` }]
    ]},
    { id: 'l8', lv: 2, title: 'Cones and their cross-sections', goal: 'Recognize a double cone, keep only one half when asked, and size its cross-sections.', b: [
      ['p', R`When the right side of a hyperboloid equation is $0$, the waist pinches to a point and you get a <b>double cone</b>. The squared equation contains both halves. To keep only the upper half add $w\ge0$, or write $w=c\sqrt{u^2/a^2+v^2/b^2}$.`],
      ['an', R`Two ice-cream cones glued tip to tip. Every horizontal slice is an ellipse whose size grows in proportion to the distance from the tip.`],
      ['rule', 'Cone and section sizes', R`$$\frac{u^2}{a^2}+\frac{v^2}{b^2}=\frac{w^2}{c^2}$$ has apex $u=v=w=0$. Its section at $w=k\ne0$ is an ellipse with semiaxes $\dfrac{a|k|}{c}$ and $\dfrac{b|k|}{c}$; at $k=0$ it is one point. A plane through the axis cuts two straight lines (generators). Tilted planes can cut ellipses, parabolas or hyperbolas: the conic sections.`],
      ['viz', 'surf3d', 'Slide through the apex: circles shrink to a point, then grow again on the other half.', { s: 'cone', tr: true, k: 1 }],
      ['ex', 'Size a section', R`Find the full axes of the section of $\dfrac{x^2}{4}+\dfrac{y^2}{9}=z^2$ at $z=2$.`, [
        R`Here $a=2$, $b=3$, $c=1$.`,
        R`Semiaxes: $\frac{2\cdot2}{1}=4$ and $\frac{3\cdot2}{1}=6$.`,
        R`Full axes $8$ and $12$. Check: $\frac{x^2}{4}+\frac{y^2}{9}=4$ is $\frac{x^2}{16}+\frac{y^2}{36}=1$ ✓.`]],
      ['trap', R`Thinking $z=\sqrt{x^2+y^2}$ is the double cone. A square root is never negative, so that is only the upper half. Squaring both sides adds the lower half back.`],
      ['ck', { k: 'num', q: R`For $x^2+y^2=4z^2$, what is the radius of the section at $z=3$?`, a: 6, l: 'radius',
        hint: R`Substitute $z=3$ directly.`,
        sol: R`$x^2+y^2=4\cdot9=36$, a circle of radius $6$.`,
        miss: [[1.5, R`The factor $4$ multiplies $z^2$: radius is $2|z|$, not $|z|/2$.`], [36, R`$36$ is the radius squared.`]] }],
      ['ck', { k: 'choice', q: R`What does the plane $x=0$ cut out of the cone $x^2+y^2=z^2$?`, o: [
        [R`The two lines $y=z$ and $y=-z$`, true, R`$y^2=z^2$ factors into two lines through the apex.`],
        [R`A circle`, false, R`Circles come from horizontal planes $z=k\ne0$.`],
        [R`A hyperbola`, false, R`A vertical plane through the axis gives straight generators. Off the axis, vertical planes give hyperbolas.`]],
        hint: R`Set $x=0$ and factor.`, sol: R`$y^2=z^2\iff(y-z)(y+z)=0$: two lines through the apex.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Cylinders: a missing variable is a free direction', goal: 'Classify a surface whose equation omits a variable, including degenerate bases.', b: [
      ['p', R`If an equation in space does not mention $y$, then $y$ is unrestricted. Every solution $(x,z)$ of the base equation extends to the whole line $(x,t,z)$, $t\in\mathbb R$. The surface is a <b>cylinder</b> over the base curve. Classify the base in its own plane: circle, ellipse, parabola, hyperbola, or a degenerate case.`],
      ['an', R`A cookie cutter pressed straight through a long block of dough. The base shape stays the same; it is just repeated along the free direction.`],
      ['rule', 'Cylinders and degenerate bases', R`$F(x,z)=0$ with $y$ free is the set $\{(x,y,z): F(x,z)=0,\ y\in\mathbb R\}$.<br>$x^2+z^2=0$: only $x=z=0$, so the surface is the $y$-axis (a line).<br>$x^2-z^2=0$: the two planes $x=z$ and $x=-z$.<br>A base with no real points (like $x^2+z^2=-1$) stays empty.`],
      ['viz', 'surf3d', 'The cylinder and trough have a free direction; slide a plane across it and the trace never changes shape.', { s: 'cyl', tr: true, tax: 1, k: 0, list: ['cyl', 'pcyl', 'planes'] }],
      ['ex', 'A parabolic cylinder', R`In space, describe $y^2-4z=0$.`, [
        R`No $x$ appears, so $x$ is free.`,
        R`Base in the $yz$-plane: $z=\frac{y^2}{4}$, a parabola.`,
        R`The surface is that parabola slid along the $x$-axis: a trough (parabolic cylinder).`]],
      ['trap', R`Calling $x^2+y^2=1$ a circle without checking the setting. In the plane it is a circle; in space, with $z$ free, it is an infinite circular cylinder.`],
      ['ck', { k: 'choice', q: R`In space, what is $x^2-z^2=0$?`, o: [
        [R`Two planes, $x=z$ and $x=-z$`, true, R`Each factor is a plane because $y$ is free.`],
        [R`Two lines`, false, R`In the $xz$-plane it is two lines; in space $y$ is free, so each line sweeps a plane.`],
        [R`A cone`, false, R`A cone needs all three variables squared.`],
        [R`The $y$-axis`, false, R`That is $x^2+z^2=0$.`]],
        hint: R`Factor, then remember $y$ is free.`, sol: R`$(x-z)(x+z)=0$, and $y$ is free, so the set is the union of the planes $x=z$ and $x=-z$.` }],
      ['ck', { k: 'choice', q: R`In space, what is $z^2+(y-1)^2=0$?`, o: [
        [R`A line parallel to the $x$-axis through $(0,1,0)$`, true, R`Both squares must be $0$: $y=1$, $z=0$, $x$ free.`],
        [R`A circular cylinder`, false, R`The radius squared is $0$, so the base is a single point.`],
        [R`Empty`, false, R`$(0,1,0)$ satisfies it.`]],
        hint: R`A sum of squares is $0$ only when each square is $0$.`, sol: R`$z=0$, $y=1$, and $x$ is free: the line $\{(t,1,0)\}$.` }]
    ]},
    { id: 'l10', lv: 3, title: 'Where a line meets a surface', goal: 'Find every intersection of a line with a quadric surface, handling degree drops and segments.', b: [
      ['p', R`Write the line as $r(t)=p+t\,d$ with direction $d\ne0$. Substitute every coordinate into the surface equation. For a quadric you get $at^2+bt+c=0$. Check the degree first. If $a\ne0$, the discriminant $\Delta=b^2-4ac$ counts real roots. If $a=0$ the equation is linear or constant. Then put each root back into the <i>line</i> to get the points, and check them in the surface.`],
      ['an', R`A laser through a balloon: it goes in at one point and out at another, just grazes it, or misses. Sometimes the laser runs parallel to a side of an open surface and pierces it only once.`],
      ['rule', 'Counting contact', R`$at^2+bt+c=0$, $a\ne0$: $\Delta>0$ two points, $\Delta=0$ one repeated (touching) point, $\Delta\lt0$ none.<br>$a=0$: solve the linear equation (one point), or the constant one (no points, or the whole line if it reads $0=0$).<br>For a segment or ray, keep only roots in the allowed $t$-range.`],
      ['ex', 'Line through a sphere', R`Where does $r(t)=(1,0,0)+t(1,1,1)$ meet $x^2+y^2+z^2=9$?`, [
        R`Substitute: $(1+t)^2+t^2+t^2=9$, so $3t^2+2t-8=0$.`,
        R`$\Delta=4+96=100>0$: two points. $t=\frac{-2\pm10}{6}$, so $t=\frac43$ or $t=-2$.`,
        R`Points: $\left(\frac73,\frac43,\frac43\right)$ and $(-1,-2,-2)$.`,
        R`Check: $\frac{49+16+16}{9}=9$ ✓ and $1+4+4=9$ ✓.`]],
      ['ex', 'A degree drop', R`Where does $r(t)=(1,0,0)+t(1,1,0)$ meet $x^2-y^2=1$?`, [
        R`$(1+t)^2-t^2=1$ becomes $1+2t=1$: the $t^2$ terms cancel, so $a=0$.`,
        R`Linear: $t=0$, one point $(1,0,0)$. The direction $(1,1,0)$ is parallel to an asymptote, so the line pierces only once.`]],
      ['trap', R`Forgetting the parameter range. If only the ray $t\ge0$ is allowed, the root $t=-2$ above is thrown away, leaving one point.`],
      ['ck', { k: 'num', q: R`How many points does the line $r(t)=t(1,0,1)$ share with $z=x^2+y^2+1$?`, a: 0, l: 'points',
        hint: R`Substitute $x=t$, $y=0$, $z=t$ and compute the discriminant.`,
        sol: R`$t=t^2+1$, so $t^2-t+1=0$ with $\Delta=1-4=-3\lt0$: no real intersection.`,
        miss: [[2, R`Compute $\Delta=b^2-4ac$ before assuming two roots.`]] }],
      ['ck', { k: 'num', q: R`The line $r(t)=(0,0,5)+t(1,0,-1)$ meets $x^2+y^2+z^2=25$ at $t=0$ and at one other $t$. Find it.`, a: 5, l: 't',
        hint: R`$t^2+(5-t)^2=25$.`,
        sol: R`$t^2+25-10t+t^2=25$ gives $2t^2-10t=0$, so $t=0$ or $t=5$. The point is $(5,0,0)$ ✓.`,
        miss: [[-5, R`$2t(t-5)=0$ gives $t=+5$.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Intersection curves and their shadows', goal: 'Describe the curve where a plane cuts a surface by projecting it, then lifting it back.', b: [
      ['p', R`If the plane can be solved as $z=g(x,y)$, substitute it into the surface equation. The result $F(x,y,g(x,y))=0$ lives in the floor: it is the <b>projection</b> (shadow) of the intersection curve. To recover the real curve, lift each floor point back up with $(x,y)\mapsto(x,y,g(x,y))$. On a tilted plane, lengths in the shadow are shorter than true lengths.`],
      ['an', R`Hold a tilted hula hoop under a ceiling light. Its shadow on the floor is an oval, but the hoop itself is still a circle.`],
      ['rule', 'Project, then lift', R`Surface $F(x,y,z)=0$, plane $z=g(x,y)$.<br>Shadow: $F(x,y,g(x,y))=0$. Curve: $\{(x,y,g(x,y)) : F(x,y,g(x,y))=0\}$.<br>If the plane has no $z$ (it is vertical), do not divide by a zero coefficient: solve for $x$ or $y$ instead.`],
      ['ex', 'A tilted cut through a sphere', R`Intersect $x^2+y^2+z^2=4$ with the plane $z=y$.`, [
        R`Substitute $z=y$: $x^2+2y^2=4$. The shadow is an ellipse with semiaxes $2$ (along $x$) and $\sqrt2$ (along $y$).`,
        R`Lift: the curve is $\{(x,y,y): x^2+2y^2=4\}$.`,
        R`The plane passes through the center, so the true curve is a great circle of radius $2$. The point $(0,\sqrt2,\sqrt2)$ is at distance $\sqrt{2+2}=2$ from the center ✓, not $\sqrt2$.`]],
      ['trap', R`Reporting the shadow as the intersection. $x^2+2y^2=4$ alone is a cylinder in space; the curve needs $z=y$ as well, and its true shape is a circle, not that ellipse.`],
      ['ck', { k: 'num', q: R`The plane $z=2x$ cuts the paraboloid $z=x^2+y^2$. Its shadow is a circle in the $xy$-plane. What is that circle's radius?`, a: 1, l: 'radius',
        hint: R`Set $x^2+y^2=2x$ and complete the square.`,
        sol: R`$x^2-2x+y^2=0$, so $(x-1)^2+y^2=1$: center $(1,0)$, radius $1$.`,
        miss: [[2, R`Complete the square: $(x-1)^2+y^2=1$, radius $1$.`], [Math.sqrt(2), R`The constant after completing the square is $1$, not $2$.`]] }],
      ['ck', { k: 'choice', q: R`Is the actual space curve (on the tilted plane $z=2x$) also a circle of radius $1$?`, o: [
        [R`No: the tilt stretches the $x$-direction, so it is an ellipse`, true, R`Moving $1$ in $x$ moves $2$ in $z$, a true length $\sqrt5$, while $y$-lengths are unchanged.`],
        [R`Yes, projections keep shapes`, false, R`Projection onto the floor shortens lengths along the tilt.`],
        [R`It is a parabola`, false, R`The curve is closed and bounded.`]],
        hint: R`How long is a step of $1$ in $x$ once you include the rise in $z$?`, sol: R`Along the plane, $(1,0,2)$ has length $\sqrt5$. The shadow circle's $x$-diameter stretches by $\sqrt5$, the $y$-diameter does not: an ellipse.` }]
    ]},
    { id: 'l12', lv: 3, title: 'Completing the square to classify', goal: 'Turn an expanded quadric with no cross terms into standard form, keeping track of the coefficients.', b: [
      ['p', R`An equation like $4x^2+y^2+9z^2-8x+2y-18z+13=0$ hides an ellipsoid. Complete the square in each variable, factoring out its coefficient first. Gather the leftover constants on the right. If all squared coefficients are positive, the right side decides: positive gives an ellipsoid, zero a single point, negative the empty set.`],
      ['an', R`Tidying a messy room: put each variable's clutter into one neat box (a perfect square), and see how much floor space (the constant) is left over.`],
      ['rule', 'Completing the square with a coefficient', R`$$Ax^2+Bx=A\left(x+\frac{B}{2A}\right)^2-\frac{B^2}{4A},\quad A\ne0.$$ Factor $A$ out including its sign. The compensating constant is $\frac{B^2}{4A}$, already multiplied by $A$.`],
      ['ex', 'Find the hidden ellipsoid', R`$4x^2+y^2+9z^2-8x+2y-18z+13=0$.`, [
        R`$4(x^2-2x)=4(x-1)^2-4$.`,
        R`$y^2+2y=(y+1)^2-1$ and $9(z^2-2z)=9(z-1)^2-9$.`,
        R`Sum: $4(x-1)^2+(y+1)^2+9(z-1)^2-14+13=0$, so $4(x-1)^2+(y+1)^2+9(z-1)^2=1$.`,
        R`Ellipsoid, center $(1,-1,1)$, semiaxes $\frac12,1,\frac13$. With $+14$ instead of $+13$ the right side is $0$: a point. With $+15$: empty.`]],
      ['trap', R`Forgetting to multiply the correction by the coefficient: $4(x^2-2x)=4(x-1)^2-4$, not $4(x-1)^2-1$.`],
      ['ck', { k: 'vec', q: R`Find the center of $2x^2+y^2+z^2-4x+6y=0$.`, a: [1, -3, 0],
        hint: R`$2(x^2-2x)$ and $y^2+6y$.`,
        sol: R`$2(x-1)^2-2+(y+3)^2-9+z^2=0$, so $2(x-1)^2+(y+3)^2+z^2=11$. Center $(1,-3,0)$.`,
        miss: [[[-1, 3, 0], R`$(x-1)^2$ centers at $x=+1$; $(y+3)^2$ centers at $y=-3$.`]] }],
      ['ck', { k: 'choice', q: R`What is $x^2+2y^2+z^2-2x+4y+3=0$?`, o: [
        [R`The single point $(1,-1,0)$`, true, R`It becomes $(x-1)^2+2(y+1)^2+z^2=0$.`],
        [R`An ellipsoid`, false, R`Compute the right side after completing the squares.`],
        [R`Empty`, false, R`Empty needs a negative right side.`]],
        hint: R`Complete both squares and collect constants: $-1-2+3$.`, sol: R`$(x-1)^2-1+2(y+1)^2-2+z^2+3=0$ gives $(x-1)^2+2(y+1)^2+z^2=0$: only $(1,-1,0)$.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Cross terms: rotate with eigenvectors', goal: 'Write a quadric with cross terms as a symmetric matrix and classify it using eigenvalues.', b: [
      ['p', R`A term like $4xy$ tilts the shape, so completing the square no longer works directly. Write the quadratic part as $x^{\mathsf T}Ax$ with a <b>symmetric</b> matrix $A$: a cross term $kxy$ puts $k/2$ in each off-diagonal entry. Symmetric matrices have perpendicular unit eigenvectors. Rotating to those axes (new coordinates $y=Q^{\mathsf T}x$) removes every cross term and keeps all lengths. The eigenvalues become the new squared coefficients.`],
      ['an', R`A tilted oval rug. Turn your head until the rug lines up with your eyes: it is the same rug, now easy to measure. The eigenvectors are the directions to turn to.`],
      ['rule', 'Matrix form of a quadric', R`$$F(x)=x^{\mathsf T}Ax+b^{\mathsf T}x+c,\quad A=A^{\mathsf T}.$$ With $A=Q\Lambda Q^{\mathsf T}$ and $x=Qy$: $x^{\mathsf T}Ax=\lambda_1y_1^2+\lambda_2y_2^2+\lambda_3y_3^2$. Rotation preserves lengths; unequal scaling would not. The signs of the $\lambda_i$ alone do not finish the job: the linear term and final constant must still be checked.`],
      ['ex', 'Untilt a quadric', R`Classify $x^2+4xy+y^2+z^2=1$.`, [
        R`Quadratic part: $A=\begin{bmatrix} 1 & 2 & 0 \\ 2 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$ (half of $4$ in each off-diagonal spot).`,
        R`The top block has eigenvalues $3$ (eigenvector $(1,1,0)/\sqrt2$) and $-1$ (eigenvector $(1,-1,0)/\sqrt2$); $z$ keeps $1$.`,
        R`In rotated coordinates: $3y_1^2-y_2^2+y_3^2=1$.`,
        R`One minus sign, right side $+1$: a hyperboloid of one sheet whose axis is the $(1,-1,0)$ direction.`]],
      ['trap', R`Putting $k$ instead of $k/2$ off the diagonal. With $A=\begin{bmatrix} 1 & 4 \\ 4 & 1 \end{bmatrix}$, $x^{\mathsf T}Ax=x^2+8xy+y^2$: the cross term doubled.`],
      ['ck', { k: 'num', q: R`Write $5x^2+6xy+5y^2$ as $x^{\mathsf T}Ax$ with $A$ symmetric. What is the off-diagonal entry?`, a: 3, l: 'entry',
        hint: R`The two off-diagonal entries together supply $6xy$.`,
        sol: R`$A=\begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}$: $3xy+3yx=6xy$.`,
        miss: [[6, R`Each off-diagonal entry contributes once, so each gets half: $3$.`]] }],
      ['ck', { k: 'num', q: R`That $A$ has eigenvalues $8$ and $2$. The curve $5x^2+6xy+5y^2=8$ is an ellipse. How long is its longest semiaxis?`, a: 2, l: 'semiaxis',
        hint: R`In rotated coordinates: $8y_1^2+2y_2^2=8$.`,
        sol: R`$y_1^2+\frac{y_2^2}{4}=1$: semiaxes $1$ and $2$. The longest is $2$, along the eigenvector $(1,-1)/\sqrt2$ of the small eigenvalue.`,
        miss: [[4, R`$4$ is the semiaxis squared.`], [1, R`That is the short semiaxis, along the large eigenvalue.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Flat directions: when a quadric is a cylinder', goal: 'Test whether a quadric is unchanged along a direction, and connect this to loss functions with many minimizers.', b: [
      ['p', R`A direction $d$ with $Ad=0$ is a <b>null direction</b> of the quadratic part: moving along it adds nothing quadratic. If also $b^{\mathsf T}d=0$, nothing linear is added either, and $F(x+td)=F(x)$ for every $t$: the surface is a cylinder along $d$. A zero eigenvalue alone is not enough; a surviving linear term can bend the shape, as in $z=x^2+y^2$.`],
      ['an', R`A long trough or valley floor: walk along it and your altitude never changes. A tilted trough is different: walking along it, you climb.`],
      ['rule', 'Invariance along a null direction', R`For symmetric $A$: $$Ad=0,\ \ b^{\mathsf T}d=0\ \Longrightarrow\ F(x+td)=F(x)\ \text{ for all } t.$$ Proof: $F(x+td)=F(x)+2t\,d^{\mathsf T}Ax+t^2d^{\mathsf T}Ad+t\,b^{\mathsf T}d$, and all three extra terms vanish.`],
      ['viz', 'field2d', 'Level curves of (x−y)² are parallel lines: moving along (1,1) never changes the value. The gradient always points across the valley.', { fn: 'flat', p: [1, -0.5], r: 3 }],
      ['ex', 'Find the free direction', R`Classify $F(x,y,z)=x^2+2xy+y^2+z-1=0$.`, [
        R`$A=\begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 0 \end{bmatrix}$, $b=(0,0,1)$.`,
        R`Null directions of $A$: $d_1=(1,-1,0)$ and $d_2=(0,0,1)$.`,
        R`$b^{\mathsf T}d_1=0$: invariant along $(1,-1,0)$. $b^{\mathsf T}d_2=1\ne0$: not invariant along $z$.`,
        R`So $(x+y)^2+z=1$ is a parabolic trough running along $(1,-1,0)$.`]],
      ['p', R`<b>Where this shows up in machine learning.</b> Least squares loss $L(w)=\|Xw-y\|^2$ is a quadric in $w$ with quadratic matrix $X^{\mathsf T}X$ and linear term $-2X^{\mathsf T}y$. If two features are identical, some $d\ne0$ has $Xd=0$. Then $X^{\mathsf T}Xd=0$ and $(X^{\mathsf T}y)^{\mathsf T}d=y^{\mathsf T}Xd=0$, so the loss is flat along $d$: a whole line of best weights. Ridge regularization adds $\lambda\|w\|^2$, removing the null direction and making the minimizer unique.`],
      ['trap', R`Concluding "zero eigenvalue, so cylinder". In $x^2+y^2-z=0$ the $z$-direction is null for $A$, but $b^{\mathsf T}e_z=-1\ne0$: it is a paraboloid, not a cylinder.`],
      ['ck', { k: 'choice', q: R`Along which direction is $F(x,y,z)=(x-z)^2+y$ unchanged?`, o: [
        [R`$(1,0,1)$`, true, R`It keeps $x-z$ fixed and does not touch $y$.`],
        [R`$(0,1,0)$`, false, R`It is null for $A$, but the linear term $y$ changes: $b^{\mathsf T}d=1$.`],
        [R`$(1,0,-1)$`, false, R`It changes $x-z$ by $2t$, so the square changes.`]],
        hint: R`Check both $Ad=0$ and $b^{\mathsf T}d=0$ with $b=(0,1,0)$.`, sol: R`$A$ has null space spanned by $(1,0,1)$ and $(0,1,0)$. Only $(1,0,1)$ also has $b^{\mathsf T}d=0$.` }]
    ]}
  ],
  practice: [
    [1, R`Find the center and radius of $x^2+y^2+z^2-6y+2z=6$.`, R`Complete the square in $y$ and in $z$.`, R`$x^2+(y-3)^2-9+(z+1)^2-1=6$, so $x^2+(y-3)^2+(z+1)^2=16$. Center $(0,3,-1)$, radius $4$.`],
    [1, R`Describe the traces of $z=4-x^2-y^2$ at $z=0$, $z=4$ and $z=5$.`, R`Set $z$ to each value and solve for $x^2+y^2$.`, R`$z=0$: $x^2+y^2=4$, a circle of radius $2$ at height $0$. $z=4$: $x^2+y^2=0$, the point $(0,0,4)$ (the summit). $z=5$: $x^2+y^2=-1$, empty.`],
    [2, R`Classify $4x^2-y^2+4z^2=4$ and describe its waist.`, R`Divide by $4$ and count minus signs.`, R`$x^2-\frac{y^2}{4}+z^2=1$: one minus sign on $y$, so a hyperboloid of one sheet around the $y$-axis. Waist at $y=0$: the circle $x^2+z^2=1$.`],
    [2, R`Classify $y=x^2-z^2$.`, R`Which variable is linear? Compare the signs of the squares.`, R`$y$ is linear; the squared coefficients $+1$ and $-1$ differ, so it is a hyperbolic paraboloid (saddle) with saddle point at the origin, axis along $y$.`],
    [2, R`For $\frac{(x-2)^2}{9}+\frac{y^2}{16}+\frac{(z+1)^2}{4}=1$ give the center, the full axes, and the trace at $z=0$.`, R`Trace: put $z_0=0$ into $1-\frac{(z_0-\ell)^2}{c^2}$.`, R`Center $(2,0,-1)$; full axes $6,8,4$. At $z=0$: right side $1-\frac14=\frac34$, so $\frac{(x-2)^2}{27/4}+\frac{y^2}{12}=1$, an ellipse with semiaxes $\frac{3\sqrt3}{2}$ and $2\sqrt3$.`],
    [3, R`Find every point where $r(t)=(2,0,1)+t(-1,1,0)$ meets $x^2+y^2=z^2+3$.`, R`Substitute all three coordinates; $z$ stays $1$.`, R`$(2-t)^2+t^2=1+3$, so $2t^2-4t=0$, $t=0$ or $t=2$. Points $(2,0,1)$ and $(0,2,1)$. Check: $4+0=1+3$ ✓ and $0+4=1+3$ ✓.`],
    [3, R`Put $z^2+2z+x^2-y^2=0$ in standard form and classify it.`, R`Complete the square in $z$.`, R`$(z+1)^2-1+x^2-y^2=0$, so $x^2-y^2+(z+1)^2=1$: one minus sign, on $y$. A hyperboloid of one sheet around the line $x=0,\ z=-1$ (parallel to the $y$-axis), centered at $(0,0,-1)$.`],
    [3, R`Find the shadow on the $xy$-plane of the curve where the cone $z^2=x^2+y^2$ meets the plane $z=1+y$, and parameterize the curve.`, R`Substitute $z=1+y$ and simplify.`, R`$(1+y)^2=x^2+y^2$ gives $1+2y=x^2$, so $y=\frac{x^2-1}{2}$: a parabola. Lift with $z=1+y=\frac{x^2+1}{2}$: the curve is $\left(x,\frac{x^2-1}{2},\frac{x^2+1}{2}\right)$, $x\in\mathbb R$. It is a parabola because the plane is parallel to a generator of the cone (the line $x=0$, $z=y$).`],
    [4, R`Classify $x^2-2xy+y^2+z^2=1$ in space, using the matrix test.`, R`Find the null space of $A$ and check $b$.`, R`$A=\begin{bmatrix} 1 & -1 & 0 \\ -1 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}$ has eigenvalues $2,0,1$ with null vector $d=(1,1,0)$, and $b=0$, so the surface is invariant along $(1,1,0)$. Indeed $(x-y)^2+z^2=1$. With $u=\frac{x-y}{\sqrt2}$ it reads $2u^2+z^2=1$: an elliptic cylinder along $(1,1,0)$ with cross-section semiaxes $\frac{1}{\sqrt2}$ and $1$.`],
    [4, R`For which $k$ does the plane $z=k$ meet $\frac{z^2}{4}-x^2-y^2=1$? For which slopes $m$ does the line $t(1,0,m)$ through the origin meet it?`, R`For the line, substitute and solve for $t^2$.`, R`Plane: $x^2+y^2=\frac{k^2}{4}-1\ge0$ needs $|k|\ge2$ (a single point when $|k|=2$). Line: $t^2\left(\frac{m^2}{4}-1\right)=1$ has real solutions only when $\frac{m^2}{4}>1$, that is $|m|>2$, giving two points $t=\pm\frac{1}{\sqrt{m^2/4-1}}$. Lines with $|m|\le2$ miss: they lie inside the asymptotic cone $\frac{z^2}{4}=x^2+y^2$ or on it.`],
    [4, R`Prove that if $A=A^{\mathsf T}$, $Ad=0$ and $b^{\mathsf T}d=0$, then $F(x)=x^{\mathsf T}Ax+b^{\mathsf T}x+c$ satisfies $F(x+td)=F(x)$. Then explain why duplicating a feature column in least squares gives infinitely many best weight vectors.`, R`Expand $(x+td)^{\mathsf T}A(x+td)$ and use symmetry.`, R`$F(x+td)=x^{\mathsf T}Ax+t\,x^{\mathsf T}Ad+t\,d^{\mathsf T}Ax+t^2d^{\mathsf T}Ad+b^{\mathsf T}x+t\,b^{\mathsf T}d+c$. Symmetry makes $x^{\mathsf T}Ad=d^{\mathsf T}Ax=(Ad)^{\mathsf T}x=0$; also $d^{\mathsf T}Ad=0$ and $b^{\mathsf T}d=0$, so $F(x+td)=F(x)$. If columns $j$ and $k$ of $X$ are equal, $d=e_j-e_k$ gives $Xd=0$. For $L(w)=\|Xw-y\|^2=w^{\mathsf T}X^{\mathsf T}Xw-2y^{\mathsf T}Xw+y^{\mathsf T}y$: $X^{\mathsf T}Xd=0$ and $(X^{\mathsf T}y)^{\mathsf T}d=y^{\mathsf T}Xd=0$. So if $w^*$ minimizes $L$, every $w^*+td$ does too.`]
  ]
});
}
