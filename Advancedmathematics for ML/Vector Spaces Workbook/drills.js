// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, mul, ang, det2 } = K;
const comb = (c, V) => V[0].map((_, i) => c.reduce((t, k, j) => t + k * V[j][i], 0));

D('c1-l3', 1, 'Build a linear combination', r => {
  const V = [r.vec(3, -4, 5), r.vec(3, -4, 5)], c = [r.nz(-3, 4), r.nz(-3, 4)], w = comb(c, V);
  return { q: R`Compute $${c[0]}\,${ang(V[0])}${s(c[1])}\,${ang(V[1])}$.`, a: w, hint: 'Scale each vector, then add entry by entry.', sol: R`$${ang(V[0].map(x => c[0] * x))} + ${ang(V[1].map(x => c[1] * x))} = ${ang(w)}$.`, miss: [[comb([c[0], -c[1]], V), 'The sign of the second multiple got lost.']] };
});
D('c1-l4', 2, 'Find the coefficients', r => {
  const V = [r.vec(2, -4, 5), r.vec(2, -4, 5)], c = r.vec(2, -4, 5), w = comb(c, V), d = V[0][0] * V[1][1] - V[1][0] * V[0][1]; if (!d) return null;
  return { q: R`Find $a$ and $b$ with $a\,${ang(V[0])} + b\,${ang(V[1])} = ${ang(w)}$.`, a: c, l: ['a', 'b'], hint: 'Each entry gives one equation. Two equations, two unknowns.', sol: R`Solve $${p(V[0][0])}a + ${p(V[1][0])}b = ${w[0]}$ and $${p(V[0][1])}a + ${p(V[1][1])}b = ${w[1]}$. You get $a = ${c[0]}$, $b = ${c[1]}$.`, miss: [[[c[1], c[0]], 'Right numbers in the wrong boxes.']] };
});
D('c1-l6', 3, 'Which value puts it in the span?', r => {
  const V = [r.vec(3, -3, 4), r.vec(3, -3, 4)], c = [r.nz(-3, 3), r.nz(-3, 3)], w = comb(c, V), d = V[0][0] * V[1][1] - V[1][0] * V[0][1]; if (!d) return null;
  return { q: R`For which $k$ is $${ang([w[0], w[1], 'k'])}$ in the span of $${ang(V[0])}$ and $${ang(V[1])}$?`, a: w[2], l: 'k =', hint: 'The first two entries already fix the two coefficients. Then the third entry has no choice.', sol: R`The first two entries force the coefficients $${c[0]}$ and $${c[1]}$. So $k = ${p(c[0])}\cdot${p(V[0][2])} + ${p(c[1])}\cdot${p(V[1][2])} = ${w[2]}$.` };
});
D('c1-l11', 1, 'Hadamard product', r => {
  const u = r.vec(3, -5, 6), v = r.vec(3, -5, 6), w = u.map((x, i) => x * v[i]);
  return { q: R`Compute $${ang(u)}\odot${ang(v)}$.`, a: w, hint: 'Entry times entry. The result is a vector, not one number.', sol: R`$${ang(w)}$. If you added these up you would get the dot product, $${dot(u, v)}$.`, miss: [[u.map((x, i) => x + v[i]), 'You added. The circle means multiply.']] };
});
D('c2-l8', 2, 'Complete a null-space vector', r => {
  const x = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)], a = [r.nz(-4, 4), r.nz(-4, 4)], t = -(a[0] * x[0] + a[1] * x[1]) / x[2]; if (!Number.isInteger(t) || !t) return null;
  const R2 = r.i(2, 3);
  return { q: R`For which $k$ is $${col([x[0], x[1], 'k'])}$ in the null space of $${mat([[a[0], a[1], t], [R2 * a[0], R2 * a[1], R2 * t]])}$?`, a: x[2], l: 'k =', hint: 'Both rows must give 0. Row 2 is a multiple of row 1, so one equation is enough.', sol: R`$${p(a[0])}\cdot${p(x[0])} + ${p(a[1])}\cdot${p(x[1])}${s(t)}k = 0$ gives $k = ${x[2]}$.`, miss: [[-x[2], 'Check the sign when you move the known part across.']] };
});
D('c2-l12', 3, 'Dimension of an intersection', r => {
  const N = r.i(4, 9), a = r.i(2, N - 1), b = r.i(2, N - 1), t = r.i(Math.max(a, b), Math.min(N, a + b));
  return { q: R`In $\mathbb R^{${N}}$, $\dim U = ${a}$, $\dim W = ${b}$ and $\dim(U + W) = ${t}$. Find $\dim(U\cap W)$.`, a: a + b - t, hint: 'Directions shared by both were counted twice.', sol: R`$\dim(U\cap W) = \dim U + \dim W - \dim(U+W) = ${a} + ${b} - ${t} = ${a + b - t}$.`, miss: [[N - t, 'Subtract the dimension of the sum from the two dimensions added together.']] };
});
D('c3-l8', 1, 'From coordinates back to the vector', r => {
  const V = [r.vec(2, -4, 5), r.vec(2, -4, 5)], c = [r.nz(-4, 4), r.nz(-4, 4)]; if (V[0][0] * V[1][1] === V[1][0] * V[0][1]) return null; const w = comb(c, V);
  return { q: R`$B = \{${ang(V[0])}, ${ang(V[1])}\}$ and $[\mathbf x]_B = ${col(c)}$. Find $\mathbf x$.`, a: w, hint: 'The coordinates are the amounts of each basis vector.', sol: R`$\mathbf x = ${c[0]}\,${ang(V[0])}${s(c[1])}\,${ang(V[1])} = ${ang(w)}$.`, miss: [[c, 'Those are the coordinates. Multiply by the basis vectors.']] };
});
D('c3-l7', 2, 'Coordinates in a new basis', r => {
  const V = [r.vec(2, -3, 4), r.vec(2, -3, 4)], c = r.vec(2, -4, 4), d = V[0][0] * V[1][1] - V[1][0] * V[0][1]; if (!d || Math.abs(d) > 9) return null; const w = comb(c, V);
  return { q: R`Find the coordinates of $${ang(w)}$ in the basis $\{${ang(V[0])}, ${ang(V[1])}\}$.`, a: c, l: ['first', 'second'], hint: 'Ask: how much of each basis vector do I need?', sol: R`Solve $c_1${ang(V[0])} + c_2${ang(V[1])} = ${ang(w)}$. This gives $c_1 = ${c[0]}$, $c_2 = ${c[1]}$. Check by building the vector again.`, miss: [[w, 'Those are the standard coordinates.']] };
});
D('c3-l13', 2, 'Orthonormal basis: just use dot products', r => {
  const [a, b] = r.pick([[0.6, 0.8], [0.8, 0.6]]), w = [5 * r.nz(-3, 3), 5 * r.nz(-3, 3)], c = [a * w[0] + b * w[1], -b * w[0] + a * w[1]];
  return { q: R`An orthonormal basis is $\mathbf u_1 = ${ang([a, b])}$, $\mathbf u_2 = ${ang([-b, a])}$. Find the coordinates of $${ang(w)}$.`, a: c, l: ['along u₁', 'along u₂'], hint: 'No system to solve. Take one dot product per coordinate.', sol: R`$\mathbf x\cdot\mathbf u_1 = ${n(c[0])}$ and $\mathbf x\cdot\mathbf u_2 = ${n(c[1])}$. Check: $${n(c[0])}^2 + ${p(c[1])}^2 = ${n(c[0] ** 2 + c[1] ** 2)}$, the same as $${p(w[0])}^2 + ${p(w[1])}^2$.` };
});
D('c4-l4', 2, 'Rank of a 3 by 3 matrix', r => {
  const u = r.vec(3, -3, 4), v = r.vec(3, -3, 4), k = r.i(0, 2), ind = [u[0] * v[1] - u[1] * v[0], u[0] * v[2] - u[2] * v[0], u[1] * v[2] - u[2] * v[1]].some(x => x); if (!ind || !u.some(x => x)) return null;
  const a = r.nz(-2, 3), b = r.nz(-2, 2), M = k === 0 ? [u, u.map(x => a * x), u.map(x => b * x)] : k === 1 ? [u, v, u.map((x, i) => a * x + b * v[i])] : [[1, r.i(-3, 3), r.i(-3, 3)], [0, r.nz(1, 3), r.i(-3, 3)], [0, 0, r.nz(1, 3)]];
  return { q: R`What is the rank of $${mat(M)}$?`, a: k + 1, hint: 'How many rows are left after removing those that are combinations of the others?', sol: [R`Rows 2 and 3 are multiples of row 1 ($${a}$ and $${b}$ times). Rank $1$.`, R`Row 3 is $${a}\cdot$row 1 $${s(b)}\cdot$row 2, and the first two rows are independent. Rank $2$.`, R`It is a staircase with three pivots. Rank $3$.`][k] };
});
D('c4-l8', 1, 'Rank plus nullity', r => {
  const m = r.i(2, 8), c = r.i(2, 9), k = r.i(1, Math.min(m, c));
  return { q: R`A $${m}\times${c}$ matrix has rank $${k}$. What is its nullity?`, a: c - k, hint: 'Rank and nullity share out the columns.', sol: R`Nullity $=$ columns $-$ rank $= ${c} - ${k} = ${c - k}$.`, miss: [[m - k, 'Use the number of columns, not rows.']] };
});
D('c5-l1', 3, 'Sizes of the four subspaces', r => {
  const m = r.i(2, 7), c = r.i(2, 8), k = r.i(1, Math.min(m, c));
  return { q: R`$A$ is $${m}\times${c}$ with rank $${k}$. Give the dimensions of the column space, row space, null space and left null space.`, a: [k, k, c - k, m - k], l: ['column', 'row', 'null', 'left null'], hint: 'The first two are equal. The other two fill up the input space and the output space.', sol: R`Column space and row space: $${k}$ each. Null space: $${c} - ${k} = ${c - k}$. Left null space: $${m} - ${k} = ${m - k}$.`, miss: [[[k, k, m - k, c - k], 'You swapped the last two. The null space lives with the inputs, so it uses the columns.']] };
});
D('c5-l4', 3, 'Closest multiple of one column', r => {
  const a = r.vec(3, -2, 3), b = r.vec(3, -4, 6), q = dot(a, a), t = dot(a, b); if (!q || !t || Math.abs(t / q) < 0.05) return null;
  return { q: R`Find the $x$ that makes $x\,${col(a)}$ as close as possible to $${col(b)}$. Round to 2 decimals.`, a: t / q, l: 'x =', hint: 'The miss must be perpendicular to the column.', sol: R`$x = \dfrac{\mathbf a\cdot\mathbf b}{\mathbf a\cdot\mathbf a} = \dfrac{${t}}{${q}} = ${n(t / q)}$.`, miss: [[t, 'Divide by the squared length of the column.'], [t / Math.sqrt(q), 'Divide by the squared length, not the length.']] };
});
D('c5-l6', 4, 'Error of the best low-rank copy', r => {
  const S = [r.i(12, 20), r.i(7, 11), r.i(3, 6), r.i(1, 2)], k = r.i(1, 3), e = Math.sqrt(K.sum(S.slice(k).map(x => x * x)));
  return { q: R`A matrix has singular values $${S.join(', ')}$. What is the Frobenius error of the best rank-$${k}$ copy? Round to 2 decimals.`, a: e, hint: 'The error is made of the singular values you threw away.', sol: R`Dropped: $${S.slice(k).join(', ')}$. Error $= \sqrt{${S.slice(k).map(x => x + '^2').join(' + ')}} = ${n(e)}$.`, miss: [[K.sum(S.slice(k)), 'Square them, add, then take the root.'], [S[k], 'That is the error in the spectral norm. The Frobenius norm uses all dropped values.']] };
});
}
