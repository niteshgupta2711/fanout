// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, ang } = K;
const nrm = v => Math.sqrt(dot(v, v)), sq = v => v.map(x => p(x) + '^2').join(' + ');

D('c1-l4', 1, 'Length of a vector', r => {
  const v = r.vec(3, -6, 7), q = dot(v, v); if (!q) return null;
  return { q: R`Find $\|${ang(v)}\|$. Round to 2 decimals.`, a: Math.sqrt(q), hint: 'Square, add, take the root.', sol: R`$\sqrt{${sq(v)}} = \sqrt{${q}} = ${n(Math.sqrt(q))}$.`, miss: [[q, 'That is the squared length. Take the root.'], [K.sum(v.map(Math.abs)), 'That is the 1-norm. Square the entries first.']] };
});
D('c1-l5', 1, 'Make a unit vector', r => {
  const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), k = r.pick([1, 2, 3]), v = [a * k * r.pick([1, -1]), b * k * r.pick([1, -1])];
  return { q: R`Find the unit vector in the direction of $${ang(v)}$. Round to 2 decimals.`, a: v.map(x => x / (c * k)), hint: 'Divide by the length.', sol: R`Length $${c * k}$. Divide: $${ang(v.map(x => x / (c * k)))}$. Its length is $1$.`, miss: [[v.map(x => x / (c * k) ** 2), 'Divide by the length, not by its square.']] };
});
D('c1-l7', 1, 'Three ways to measure size', r => {
  const v = r.vec(3, -7, 8); if (!nrm(v)) return null; const a = [K.sum(v.map(Math.abs)), nrm(v), Math.max(...v.map(Math.abs))];
  return { q: R`Give the 1-norm, the 2-norm and the infinity-norm of $${ang(v)}$. Round to 2 decimals.`, a, l: ['1-norm', '2-norm', '∞-norm'], hint: 'Sum of sizes, root of sum of squares, biggest size.', sol: R`$\|\cdot\|_1 = ${a[0]}$, $\|\cdot\|_2 = \sqrt{${dot(v, v)}} = ${n(a[1])}$, $\|\cdot\|_\infty = ${a[2]}$. They always come in this order, largest first.` };
});
D('c2-l6', 2, 'Weighted dot product', r => {
  const w = r.vec(2, 1, 6), u = r.vec(2, -4, 5), v = r.vec(2, -4, 5), a = w[0] * u[0] * v[0] + w[1] * u[1] * v[1]; if (w[0] === w[1]) return null;
  return { q: R`With $\langle\mathbf u,\mathbf v\rangle = ${w[0]}u_1v_1 + ${w[1]}u_2v_2$, compute $\langle\mathbf u,\mathbf v\rangle$ for $\mathbf u = ${ang(u)}$, $\mathbf v = ${ang(v)}$.`, a, hint: 'Same as a dot product, but each product counts a different number of times.', sol: R`$${w[0]}\cdot${p(u[0])}\cdot${p(v[0])} + ${w[1]}\cdot${p(u[1])}\cdot${p(v[1])} = ${a}$.`, miss: [[dot(u, v), 'That is the ordinary dot product. Use the weights.']] };
});
D('c2-l9', 3, 'Inner product of two functions', r => {
  const [a, b, c, d] = [r.nz(-3, 3), r.i(-3, 3), r.nz(-3, 3), r.i(-3, 3)], v = a * c / 3 + (a * d + b * c) / 2 + b * d; if (Math.abs(v) < 0.04) return null;
  const f = (x, y) => (x === 1 ? 'x' : x === -1 ? '-x' : x + 'x') + (y ? s(y) : '');
  return { q: R`Compute $\langle f, g\rangle = \int_0^1 f(x)g(x)\,dx$ for $f(x) = ${f(a, b)}$ and $g(x) = ${f(c, d)}$. Round to 2 decimals.`, a: v, hint: 'Multiply out, then integrate each power on its own.', sol: R`The product is $${n(a * c)}x^2${s(a * d + b * c)}x${s(b * d)}$. Its integral from $0$ to $1$ is $\tfrac{${n(a * c)}}{3} + \tfrac{${n(a * d + b * c)}}{2} + ${p(b * d)} = ${n(v)}$.` };
});
D('c2-l11', 1, 'Frobenius inner product', r => {
  const A = r.mat(2, 2, -4, 5), B = r.mat(2, 2, -4, 5), a = dot(A.flat(), B.flat());
  return { q: R`Compute the Frobenius inner product of $${mat(A)}$ and $${mat(B)}$.`, a, hint: 'Treat each matrix as one long list.', sol: R`$${A.flat().map((x, i) => p(x) + '\\cdot' + p(B.flat()[i])).join(' + ')} = ${a}$.`, miss: [[K.mul(A, B)[0][0] + K.mul(A, B)[1][1], R`That is the trace of $AB$. The Frobenius product is the trace of $A^TB$.`]] };
});
D('c3-l2', 2, 'Length of a sum', r => {
  const a = r.i(2, 7), b = r.i(2, 7), c = r.i(-a * b + 1, a * b - 1), v = Math.sqrt(a * a + b * b + 2 * c); if (v < 0.5) return null;
  return { q: R`$\|\mathbf u\| = ${a}$, $\|\mathbf v\| = ${b}$ and $\mathbf u\cdot\mathbf v = ${c}$. Find $\|\mathbf u + \mathbf v\|$. Round to 2 decimals.`, a: v, hint: 'Square the length and multiply out.', sol: R`$\|\mathbf u+\mathbf v\|^2 = ${a}^2 + 2\cdot${p(c)} + ${b}^2 = ${n(v * v)}$, so the length is $${n(v)}$.`, miss: [[Math.sqrt(a * a + b * b), 'Pythagoras alone works only when the dot product is 0. Add the cross term.'], [v * v, 'Take the root at the end.']] };
});
D('c3-l6', 1, 'Cosine of an angle', r => {
  const u = r.vec(3, -4, 5), v = r.vec(3, -4, 5), k = nrm(u) * nrm(v); if (!k) return null; const c = dot(u, v) / k; if (Math.abs(c) < 0.04) return null;
  return { q: R`Find $\cos\theta$ for the angle between $${ang(u)}$ and $${ang(v)}$. Round to 2 decimals.`, a: c, hint: 'Dot product divided by both lengths.', sol: R`Dot product $${dot(u, v)}$, lengths $${n(nrm(u))}$ and $${n(nrm(v))}$. $\cos\theta = ${n(c)}$, an angle of about $${n(Math.acos(c) * 180 / Math.PI, 0)}°$.`, miss: [[dot(u, v), 'Divide by the two lengths.']] };
});
D('c4-l9', 3, 'Dot product from three lengths', r => {
  const u = r.vec(2, -5, 5), v = r.vec(2, -5, 5), a = dot(u, u), b = dot(v, v), t = a + b + 2 * dot(u, v), d = dot(u, v); if (!a || !b || !d) return null;
  return { q: R`You only know $\|\mathbf u\|^2 = ${a}$, $\|\mathbf v\|^2 = ${b}$ and $\|\mathbf u+\mathbf v\|^2 = ${t}$. Find $\mathbf u\cdot\mathbf v$.`, a: d, hint: 'Multiply out the squared length of the sum and solve for the dot product.', sol: R`$\mathbf u\cdot\mathbf v = \tfrac12(${t} - ${a} - ${b}) = ${d}$.`, miss: [[2 * d, 'Halve it. The cross term appears twice.']] };
});
D('c5-l1', 1, 'Project onto a line', r => {
  const a = [r.nz(-3, 4), r.nz(-3, 4)], b = r.vec(2, -6, 7), c = dot(a, b) / dot(a, a); if (!c || Math.abs(c * a[0]) < 0.04 || Math.abs(c * a[1]) < 0.04) return null;
  return { q: R`Project $\mathbf b = ${ang(b)}$ onto the line through $\mathbf a = ${ang(a)}$. Round to 2 decimals.`, a: a.map(x => c * x), hint: R`First the coefficient $\mathbf a\cdot\mathbf b / \mathbf a\cdot\mathbf a$, then multiply $\mathbf a$ by it.`, sol: R`Coefficient $${dot(a, b)}/${dot(a, a)} = ${n(c, 4)}$. Projection $${ang(a.map(x => c * x))}$. The miss $${ang(b.map((x, i) => x - c * a[i]))}$ is perpendicular to $\mathbf a$.`, miss: [[a.map(x => dot(a, b) / nrm(a) * x), 'Divide by the squared length of a, not by its length.']] };
});
D('c5-l2', 2, 'Distance to a line', r => {
  const a = [r.nz(-3, 4), r.nz(-3, 4)], b = r.vec(2, -6, 7), d = Math.abs(a[0] * b[1] - a[1] * b[0]) / nrm(a); if (d < 0.1) return null; const c = dot(a, b) / dot(a, a);
  return { q: R`How far is the point $(${b.join(', ')})$ from the line through the origin in direction $${ang(a)}$? Round to 2 decimals.`, a: d, hint: 'Project, subtract, measure what is left.', sol: R`Projection $${ang(a.map(x => c * x))}$, miss $${ang(b.map((x, i) => x - c * a[i]))}$, length $${n(d)}$.`, miss: [[nrm(b), 'That is the distance to the origin.'], [Math.abs(c) * nrm(a), 'That is the length of the shadow. You need the length of the miss.']] };
});
D('c5-l5', 2, 'One coordinate in an orthogonal basis', r => {
  const [B, i] = [r.pick([[[1, 1, 1], [1, -1, 0], [1, 1, -2]], [[1, 2, 2], [2, 1, -2], [2, -2, 1]], [[1, 0, 1], [1, 0, -1], [0, 1, 0]]]), r.i(0, 2)], x = r.vec(3, -5, 6), c = dot(x, B[i]) / dot(B[i], B[i]); if (Math.abs(c) < 0.04) return null;
  return { q: R`$\{${B.map(ang).join(', ')}\}$ is an orthogonal basis. How much of $${ang(B[i])}$ is in $${ang(x)}$? Round to 2 decimals.`, a: c, hint: 'With an orthogonal basis each coordinate is found on its own.', sol: R`$\dfrac{${dot(x, B[i])}}{${dot(B[i], B[i])}} = ${n(c)}$.`, miss: [[dot(x, B[i]), 'The basis vectors are not unit vectors here. Divide by the squared length.']] };
});
D('c5-l7', 3, 'Project onto a plane', r => {
  const B = r.pick([[[1, 1, 0], [1, -1, 1]], [[1, 0, 1], [0, 1, 0]], [[1, 2, 2], [2, 1, -2]], [[1, 1, 1], [1, -1, 0]]]), b = r.vec(3, -5, 6), c = B.map(v => dot(v, b) / dot(v, v)), w = [0, 1, 2].map(i => c[0] * B[0][i] + c[1] * B[1][i]); if (w.some(x => x && Math.abs(x) < 0.04)) return null;
  return { q: R`Project $${ang(b)}$ onto the plane spanned by the perpendicular vectors $${ang(B[0])}$ and $${ang(B[1])}$. Round to 2 decimals.`, a: w, hint: 'Project onto each vector separately and add. This works because they are perpendicular.', sol: R`Coefficients $${n(c[0], 4)}$ and $${n(c[1], 4)}$. Sum of the two projections: $${ang(w)}$.` };
});
D('c6-l1', 2, 'One Gram–Schmidt step', r => {
  const a = [r.i(1, 2), r.i(-1, 2), r.i(0, 2)], b = r.vec(3, -3, 5), c = dot(a, b) / dot(a, a); if (!Number.isInteger(c * 2) || !c) return null; const w = b.map((x, i) => x - c * a[i]); if (!nrm(w)) return null;
  return { q: R`Keep $\mathbf v_1 = ${ang(a)}$. Find $\mathbf v_2$ from $${ang(b)}$ so that it is perpendicular to $\mathbf v_1$.`, a: w, hint: 'Take away the shadow on the first vector.', sol: R`Shadow coefficient $${dot(a, b)}/${dot(a, a)} = ${n(c)}$. $\mathbf v_2 = ${ang(b)} - ${p(c)}${ang(a)} = ${ang(w)}$. Check: the dot product with $\mathbf v_1$ is $0$.`, miss: [[b.map((x, i) => x + c * a[i]), 'Subtract the shadow, do not add it.'], [a.map(x => c * x), 'That is the shadow itself. Subtract it from the second vector.']] };
});
D('c6-l6', 3, 'Read R from a QR factorization', r => {
  const [a, b] = r.pick([[0.6, 0.8], [0.8, 0.6], [0.8, -0.6], [-0.6, 0.8]]), R1 = [5 * r.i(1, 3), r.pick([-5, 5, 10, -10, 15]), 5 * r.i(1, 3)], x = [a * R1[0], b * R1[0]], y = [a * R1[1] - b * R1[2], b * R1[1] + a * R1[2]];
  return { q: R`Gram–Schmidt on the columns of $${mat([[x[0], y[0]], [x[1], y[1]]])}$ gives $R = \begin{bmatrix} r_{11} & r_{12} \\ 0 & r_{22}\end{bmatrix}$ with positive diagonal. Find the three numbers.`, a: R1, l: ['r₁₁', 'r₁₂', 'r₂₂'], hint: R`$r_{11}$ is the length of column 1. $r_{12}$ is column 2 dotted with the first unit vector.`, sol: R`$r_{11} = ${n(R1[0])}$, so $\mathbf q_1 = ${ang([a, b])}$. $r_{12} = \mathbf q_1\cdot\mathbf a_2 = ${n(R1[1])}$. What is left of column 2 has length $r_{22} = ${n(R1[2])}$.` };
});
}
