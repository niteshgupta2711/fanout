// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, dot, ang, det2 } = K;
const t1 = (c, x) => (c === 1 ? x : c === -1 ? '-' + x : n(c) + x), t2 = (c, x) => (c < 0 ? ' - ' : ' + ') + (Math.abs(c) === 1 ? '' : n(Math.abs(c))) + x;

D('c2-l5', 1, 'Partial derivatives at a point', r => {
  const [a, b, c] = [r.nz(-3, 4), r.nz(-3, 4), r.nz(-4, 5)], x = r.nz(-2, 3), y = r.nz(-2, 3), g = [2 * a * x * y + c, a * x * x + 3 * b * y * y];
  return { q: R`$f(x,y) = ${t1(a, 'x^2y')}${t2(b, 'y^3')}${t2(c, 'x')}$. Find $f_x$ and $f_y$ at $(${x}, ${y})$.`, a: g, l: ['x-derivative', 'y-derivative'], hint: 'For the first, treat y as a fixed number. For the second, treat x as fixed.', sol: R`$f_x = ${n(2 * a)}xy${s(c)} = ${g[0]}$ and $f_y = ${t1(a, 'x^2')}${s(3 * b)}y^2 = ${g[1]}$.`, miss: [[[2 * a * x * y, g[1]], R`Do not lose the derivative of the term $${n(c)}x$.`]] };
});
D('c2-l11', 2, 'Estimate with the tangent plane', r => {
  const f0 = r.i(-5, 12), g = [r.nz(-5, 6), r.nz(-5, 6)], P = r.vec(2, -3, 5), d = [r.pick([0.1, -0.1, 0.2, -0.2]), r.pick([0.1, -0.1, 0.3, -0.3])], v = f0 + dot(g, d);
  return { q: R`$f(${P.join(', ')}) = ${f0}$, $f_x = ${g[0]}$ and $f_y = ${g[1]}$ there. Estimate $f(${n(P[0] + d[0])}, ${n(P[1] + d[1])})$.`, a: v, hint: 'Start value, plus slope times step for each input.', sol: R`$${f0} + ${p(g[0])}\cdot${p(d[0])} + ${p(g[1])}\cdot${p(d[1])} = ${n(v)}$.`, miss: [[dot(g, d), 'That is the change. Add it to the starting value.']] };
});
D('c2-l12', 2, 'Chain rule along a path', r => {
  const g = [r.nz(-6, 6), r.nz(-6, 6)], v = [r.nz(-4, 5), r.nz(-4, 5)], d = dot(g, v);
  return { q: R`At some moment $f_x = ${g[0]}$, $f_y = ${g[1]}$, $\dot x = ${v[0]}$ and $\dot y = ${v[1]}$. How fast does $f$ change in time?`, a: d, hint: 'Each input contributes its own slope times its own speed.', sol: R`$${p(g[0])}\cdot${p(v[0])} + ${p(g[1])}\cdot${p(v[1])} = ${d}$.` };
});
D('c3-l5', 2, 'Slope in a chosen direction', r => {
  const g = [r.nz(-6, 7), r.nz(-6, 7)], [a, b, c] = r.pick([[3, 4, 5], [4, -3, 5], [5, 12, 13], [-3, 4, 5], [8, 6, 10]]), v = (g[0] * a + g[1] * b) / c; if (Math.abs(v) < 0.04) return null;
  return { q: R`$\nabla f = ${ang(g)}$. Find the directional derivative in the direction of $${ang([a, b])}$. Round to 2 decimals.`, a: v, hint: 'Turn the direction into a unit vector first.', sol: R`Unit vector $\tfrac1{${c}}${ang([a, b])}$. Dot product: $${n(g[0] * a + g[1] * b)}/${c} = ${n(v)}$.`, miss: [[g[0] * a + g[1] * b, 'Divide by the length of the direction.']] };
});
D('c3-l6', 1, 'Steepest slope', r => {
  const x = r.nz(-3, 4), y = r.nz(-3, 4), a = r.i(1, 4), b = r.i(1, 4), g = [2 * a * x, 2 * b * y], m = Math.hypot(...g);
  return { q: R`$f(x,y) = ${t1(a, 'x^2')}${t2(b, 'y^2')}$. How steep is the steepest direction at $(${x}, ${y})$? Round to 2 decimals.`, a: m, hint: 'The length of the gradient.', sol: R`$\nabla f = ${ang(g)}$, with length $\sqrt{${dot(g, g)}} = ${n(m)}$.`, miss: [[dot(g, g), 'Take the square root.']] };
});
D('c4-l1', 2, 'Jacobian of a map', r => {
  const [a, b, c, d] = [r.nz(-3, 4), r.nz(-4, 4), r.nz(-3, 4), r.nz(-4, 4)], x = r.nz(-2, 3), y = r.nz(-2, 3), J = [[2 * a * x, b], [c * y, c * x + 2 * d * y]];
  return { q: R`$\mathbf F(x,y) = (${t1(a, 'x^2')}${t2(b, 'y')},\ ${t1(c, 'xy')}${t2(d, 'y^2')})$. Fill in the Jacobian at $(${x}, ${y})$, row by row.`, a: J.flat(), l: ['row 1, x', 'row 1, y', 'row 2, x', 'row 2, y'], hint: 'One row per output, one column per input.', sol: R`$J = \begin{bmatrix} ${n(2 * a)}x & ${b} \\ ${t1(c, 'y')} & ${t1(c, 'x')}${s(2 * d)}y\end{bmatrix} = ${mat(J)}$.`, miss: [[[J[0][0], J[1][0], J[0][1], J[1][1]], 'You wrote the transpose. Outputs go down, inputs go across.']] };
});
D('c4-l4', 2, 'How areas change', r => {
  const J = r.mat(2, 2, -4, 5), d = det2(J), A = r.pick([0.01, 0.02, 0.1, 0.5]); if (!d || A * Math.abs(d) < 0.04) return null;
  return { q: R`At a point a map has Jacobian $${mat(J)}$. A tiny patch there has area $${A}$. What is its area after the map? Round to 2 decimals.`, a: A * Math.abs(d), hint: 'Multiply by the size of the determinant.', sol: R`$|\det J| = ${Math.abs(d)}$, so the new area is $${A}\cdot${Math.abs(d)} = ${n(A * Math.abs(d))}$.` };
});
D('c5-l4', 2, 'Gradient of a quadratic form', r => {
  const A = r.mat(2, 2, -3, 4), x = r.vec(2, -3, 4), S = [[2 * A[0][0], A[0][1] + A[1][0]], [A[0][1] + A[1][0], 2 * A[1][1]]], g = S.map(q => dot(q, x)); if (A[0][1] === A[1][0]) return null;
  return { q: R`Find the gradient of $\mathbf x^TA\mathbf x$ for $A = ${mat(A)}$ at $\mathbf x = ${ang(x)}$. The matrix is not symmetric.`, a: g, hint: R`Use $(A + A^T)\mathbf x$.`, sol: R`$A + A^T = ${mat(S)}$, times $${ang(x)}$ gives $${ang(g)}$.`, miss: [[A.map(q => 2 * dot(q, x)), R`$2A\mathbf x$ is only right for symmetric $A$.`]] };
});
D('c5-l5', 3, 'Gradient of a squared error', r => {
  const X = r.mat(2, 2, -3, 4), w = r.vec(2, -2, 3), y = r.vec(2, -5, 6), e = X.map((q, i) => dot(q, w) - y[i]), g = [0, 1].map(j => 2 * (X[0][j] * e[0] + X[1][j] * e[1]));
  return { q: R`$L(\mathbf w) = \|X\mathbf w - \mathbf y\|^2$ with $X = ${mat(X)}$, $\mathbf y = ${ang(y)}$. Find $\nabla L$ at $\mathbf w = ${ang(w)}$.`, a: g, hint: R`Errors first, then $2X^T\mathbf e$.`, sol: R`$\mathbf e = X\mathbf w - \mathbf y = ${ang(e)}$. $2X^T\mathbf e = ${ang(g)}$.`, miss: [[g.map(v => v / 2), 'Do not lose the factor 2.'], [g.map(v => -v), 'The error is prediction minus target here.']] };
});
D('c7-l1', 1, 'Integral over a rectangle', r => {
  const a = r.i(1, 3), b = r.i(1, 4), c = r.nz(-4, 5), d = r.nz(-4, 5), v = c * a * a / 2 * b + d * b * b / 2 * a;
  return { q: R`Compute $\int_0^{${a}}\!\int_0^{${b}} (${t1(c, 'x')}${t2(d, 'y')})\,dy\,dx$. Round to 2 decimals.`, a: v, hint: 'Do the inside integral first and treat x as a number.', sol: R`Inside: $${n(c * b)}x${s(d * b * b / 2)}$. Outside, from $0$ to $${a}$: $${n(c * b * a * a / 2)}${s(d * b * b / 2 * a)} = ${n(v)}$.` };
});
D('c7-l4', 3, 'Integral over a triangle', r => {
  const a = r.i(1, 3), m = r.i(1, 3), c = r.i(1, 6), v = c * m * m * a ** 4 / 8;
  return { q: R`The region lies between $y = 0$ and $y = ${t1(m, 'x')}$ for $0 \le x \le ${a}$. Integrate $${t1(c, 'xy')}$ over it. Round to 2 decimals.`, a: v, hint: R`For each $x$, $y$ runs from $0$ to $${t1(m, 'x')}$.`, sol: R`Inside: $${t1(c, 'x')}\cdot\tfrac{(${t1(m, 'x')})^2}{2} = ${n(c * m * m / 2)}x^3$. Outside: $${n(c * m * m / 2)}\cdot\tfrac{${a}^4}{4} = ${n(v)}$.`, miss: [[c * a * a / 2 * (m * a) ** 2 / 2, 'That is the whole rectangle. The upper limit for y depends on x.']] };
});
D('c7-l7', 3, 'Integral in polar coordinates', r => {
  const a = r.i(1, 4), k = r.i(0, 2), v = 2 * a ** (k + 2) / (k + 2);
  return { q: R`Integrate $${['1', 'r', 'r^2'][k]}$ ${k ? 'over' : '(just the area) over'} the disc of radius $${a}$, where $r$ is the distance from the centre. Give the number that multiplies $\pi$. Round to 2 decimals.`, a: v, l: 'times π', hint: R`Do not forget the extra factor $r$ in $dA = r\,dr\,d\theta$.`, sol: R`$2\pi\int_0^{${a}} r^{${k + 1}}\,dr = 2\pi\cdot\tfrac{${a}^{${k + 2}}}{${k + 2}} = ${n(v)}\pi$.`, miss: [[2 * a ** (k + 1) / (k + 1), 'You left out the factor r.']] };
});
D('c8-l3', 2, 'Classify a critical point', r => {
  const a = r.nz(-6, 6), b = r.i(-5, 5), c = r.nz(-6, 6), d = a * c - b * b, k = d < 0 ? 2 : d === 0 ? 3 : a > 0 ? 0 : 1; if (k === 2 && r.u() < 0.6) return null; const w = 'Here D = ' + d + ' and f_xx = ' + a + '.';
  return { q: R`At a critical point $f_{xx} = ${a}$, $f_{xy} = ${b}$, $f_{yy} = ${c}$. What is it?`, o: ['Local minimum', 'Local maximum', 'Saddle point', 'The test does not decide'].map((t, i) => [t, i === k, w.replace('f_xx', '$f_{xx}$')]), hint: R`$D = f_{xx}f_{yy} - f_{xy}^2$.`, sol: R`$D = ${p(a)}\cdot${p(c)} - ${p(b)}^2 = ${d}$. ${['Positive, and it curves up.', 'Positive, and it curves down.', 'Negative: up one way, down another.', 'Zero: look at the function itself.'][k]}` };
});
D('c8-l2', 2, 'Find the critical point', r => {
  const a = r.i(1, 4), b = r.nz(-3, 3), c = r.i(1, 4), P = r.vec(2, -4, 5); if (4 * a * c === b * b) return null; const u = -(2 * a * P[0] + b * P[1]), v = -(b * P[0] + 2 * c * P[1]);
  return { q: R`Find the critical point of $f(x,y) = ${t1(a, 'x^2')}${t2(b, 'xy')}${t2(c, 'y^2')}${s(u)}x${s(v)}y$.`, a: P, hint: 'Set both partial derivatives to zero and solve the two equations.', sol: R`$${2 * a}x${s(b)}y = ${-u}$ and $${n(b)}x${s(2 * c)}y = ${-v}$. The solution is $(${P.join(', ')})$.` };
});
D('c8-l7', 3, 'Best product with a budget', r => {
  const a = r.i(1, 6), b = r.i(1, 6), c = 2 * a * b * r.i(1, 5), x = c / (2 * a), y = c / (2 * b);
  return { q: R`Maximise $xy$ subject to $${t1(a, 'x')}${t2(b, 'y')} = ${c}$ with $x, y \gt 0$. Find $x$ and $y$.`, a: [x, y], hint: R`$\nabla(xy) = \lambda\nabla g$ gives $y = ${a}\lambda$ and $x = ${b}\lambda$.`, sol: R`So $${t1(a, 'x')} = ${t1(b, 'y')}$: each part uses half the budget. $x = ${c}/${2 * a} = ${n(x)}$, $y = ${c}/${2 * b} = ${n(y)}$, and the product is $${n(x * y)}$.` };
});
D('c8-l12', 1, 'One step of gradient descent', r => {
  const a = r.i(1, 4), b = r.i(1, 4), x = r.vec(2, -5, 6), h = r.pick([0.05, 0.1, 0.2]), g = [2 * a * x[0], 2 * b * x[1]], w = x.map((v, i) => v - h * g[i]); if (w.some(v => v && Math.abs(v) < 0.04)) return null;
  return { q: R`$f(x,y) = ${t1(a, 'x^2')}${t2(b, 'y^2')}$. Take one step from $(${x.join(', ')})$ with learning rate $${h}$.`, a: w, hint: 'New point = old point minus learning rate times gradient.', sol: R`Gradient $${ang(g)}$. New point $(${w.map(v => n(v)).join(', ')})$.`, miss: [[x.map((v, i) => v + h * g[i]), 'You walked uphill. Subtract.']] };
});
}
