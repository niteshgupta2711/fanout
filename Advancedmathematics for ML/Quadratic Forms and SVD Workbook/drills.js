// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, ang, det2 } = K;
const quad = (a, b, c) => `${a === 1 ? '' : a === -1 ? '-' : n(a)}x^2${s(b)}xy${s(c)}y^2`;

D('c1-l3', 1, 'Evaluate a quadratic form', r => {
  const [a, b, c] = [r.nz(-4, 5), r.nz(-3, 4), r.nz(-4, 5)], x = r.vec(2, -3, 4), v = a * x[0] ** 2 + 2 * b * x[0] * x[1] + c * x[1] ** 2;
  return { q: R`For $S = ${mat([[a, b], [b, c]])}$ compute $\mathbf x^TS\mathbf x$ at $\mathbf x = ${ang(x)}$.`, a: v, hint: 'The off-diagonal entry is used twice.', sol: R`$${p(a)}\cdot${p(x[0])}^2 + 2\cdot${p(b)}\cdot${p(x[0])}\cdot${p(x[1])} + ${p(c)}\cdot${p(x[1])}^2 = ${v}$.`, miss: [[a * x[0] ** 2 + b * x[0] * x[1] + c * x[1] ** 2, 'The cross term appears twice, once for each off-diagonal entry.']] };
});
D('c1-l5', 1, 'Read the matrix off the polynomial', r => {
  const a = r.nz(-6, 7), b = r.nz(-8, 9), c = r.nz(-6, 7);
  return { q: R`Write $q(x,y) = ${quad(a, b, c)}$ as $\mathbf x^TS\mathbf x$ with $S$ symmetric. Give $s_{11}$, $s_{12}$ and $s_{22}$.`, a: [a, b / 2, c], l: ['s₁₁', 's₁₂', 's₂₂'], hint: 'The cross coefficient is shared by two entries.', sol: R`Squares go on the diagonal: $${a}$ and $${c}$. The cross coefficient $${b}$ is split in half: $${n(b / 2)}$.`, miss: [[[a, b, c], 'Split the cross coefficient between the two off-diagonal entries.']] };
});
D('c1-l6', 1, 'Scale the input', r => {
  const v = r.nz(-9, 12), k = r.pick([2, 3, -2, -3, 4, 0.5, 5]);
  return { q: R`A quadratic form has $q(\mathbf x) = ${v}$. What is $q(${n(k)}\mathbf x)$?`, a: v * k * k, hint: 'The input is used twice.', sol: R`$${p(k)}^2\cdot${p(v)} = ${n(v * k * k)}$.`, miss: [[v * k, 'The scale factor comes out squared.']] };
});
D('c1-l9', 2, 'Gradient of a quadratic form', r => {
  const [a, b, c] = [r.nz(-4, 5), r.nz(-3, 4), r.nz(-4, 5)], x = r.vec(2, -3, 4), g = [2 * (a * x[0] + b * x[1]), 2 * (b * x[0] + c * x[1])];
  return { q: R`$q(\mathbf x) = \mathbf x^T${mat([[a, b], [b, c]])}\mathbf x$. Find $\nabla q$ at $${ang(x)}$.`, a: g, hint: R`For symmetric $S$ the gradient is $2S\mathbf x$.`, sol: R`$S\mathbf x = ${ang(g.map(v => v / 2))}$. Double it: $${ang(g)}$.`, miss: [[g.map(v => v / 2), R`You have $S\mathbf x$. Double it.`]] };
});
D('c2-l6', 2, 'Complete the square', r => {
  const a = r.pick([1, 2, 3, 4]), h = r.pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), k = r.nz(-6, 7), b = 2 * a * h, c = k + a * h * h;
  return { q: R`Write $${quad(a, b, c)}$ as $${a}(x + hy)^2 + ky^2$. Find $h$ and $k$.`, a: [h, k], l: ['h', 'k'], hint: R`Half of $${n(b)}/${a}$ goes inside the bracket.`, sol: R`$h = ${p(b)}/(2\cdot${a}) = ${n(h)}$. The bracket creates $${n(a * h * h)}y^2$, so $k = ${n(c)} - ${n(a * h * h)} = ${k}$. The signs of $${a}$ and $${k}$ tell you the type.`, miss: [[[h, c], 'Take away the extra square that the bracket creates.']] };
});
D('c3-l4', 2, 'Name the type', r => {
  const a = r.nz(-5, 6), b = r.i(-5, 5), c = r.nz(-5, 6), d = a * c - b * b, k = d < 0 ? 2 : d === 0 ? 3 : a > 0 ? 0 : 1; if (k === 2 && r.u() < 0.6) return null;
  const why = 'Here the determinant is ' + d + ' and the corner is ' + a + '.';
  return { q: R`Classify $q(x, y) = ${quad(a, 2 * b, c)}$.`, o: ['Positive definite', 'Negative definite', 'Indefinite', 'Semidefinite only: zero along some direction'].map((t, i) => [t, i === k, why]), hint: 'Split the cross coefficient, then use the determinant and the corner.', sol: R`$S = ${mat([[a, b], [b, c]])}$, $\det S = ${d}$. ${['Positive determinant and positive corner.', 'Positive determinant and negative corner.', 'Negative determinant: one eigenvalue of each sign.', 'Determinant zero: one eigenvalue is 0.'][k]}` };
});
D('c3-l9', 3, 'Cholesky by hand', r => {
  const L = [r.i(1, 4), r.nz(-4, 4), r.i(1, 5)];
  return { q: R`Find $L = \begin{bmatrix} \ell_{11} & 0 \\ \ell_{21} & \ell_{22}\end{bmatrix}$ with positive diagonal and $LL^T = ${mat([[L[0] ** 2, L[0] * L[1]], [L[0] * L[1], L[1] ** 2 + L[2] ** 2]])}$.`, a: L, l: ['ℓ₁₁', 'ℓ₂₁', 'ℓ₂₂'], hint: 'Start in the top left corner with a square root, then go down.', sol: R`$\ell_{11} = \sqrt{${L[0] ** 2}} = ${L[0]}$. $\ell_{21} = ${L[0] * L[1]}/${L[0]} = ${L[1]}$. $\ell_{22} = \sqrt{${L[1] ** 2 + L[2] ** 2} - ${L[1] ** 2}} = ${L[2]}$.` };
});
D('c3-l12', 3, 'Where does it become positive definite?', r => {
  const a = r.i(1, 6), b = r.nz(-6, 6);
  return { q: R`$${mat([[a, b], [b, 'k']])}$ is positive definite exactly when $k$ is larger than which number? Round to 2 decimals.`, a: b * b / a, l: 'k >', hint: 'The corner is already positive. What must the determinant be?', sol: R`$${a}k - ${p(b)}^2 \gt 0$ means $k \gt ${b * b}/${a} = ${n(b * b / a)}$.`, miss: [[b / a, 'Square the off-diagonal entry.']] };
});
D('c4-l1', 2, 'Highest and lowest value on the unit circle', r => {
  const x = r.i(-5, 5), y = r.i(x + 1, 9), t = r.pick([[0.8, 0.6], [0.6, 0.8], [Math.SQRT1_2, Math.SQRT1_2]]), a = y * t[0] ** 2 + x * t[1] ** 2, b = (y - x) * t[0] * t[1], c = y * t[1] ** 2 + x * t[0] ** 2;
  if ([a, b, c].some(v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6)) return null;
  return { q: R`Find the smallest and largest value of $\mathbf x^T${mat([[a, b], [b, c]])}\mathbf x$ over all unit vectors.`, a: [x, y], l: ['smallest', 'largest'], hint: 'They are the eigenvalues. Use trace and determinant.', sol: R`Trace $${n(x + y)}$, determinant $${n(x * y)}$, so the eigenvalues are $${x}$ and $${y}$.`, miss: [[[Math.min(a, c), Math.max(a, c)], 'Those are the values on the axes. Other directions can do better.']] };
});
D('c5-l2', 2, 'Singular values when the columns are perpendicular', r => {
  const [a, b, h] = r.pick([[3, 4, 5], [4, 3, 5], [1, 0, 1], [5, 12, 13], [0, 1, 1]]), x = r.i(1, 4), y = r.i(1, 4), A = [[a * x, -b * y], [b * x, a * y]], S = [h * x, h * y].sort((u, v) => v - u);
  return { q: R`Find the singular values of $${mat(A)}$, larger first.`, a: S, l: ['σ₁', 'σ₂'], hint: 'The two columns are perpendicular. What are their lengths?', sol: R`$A^TA = ${mat([[(h * x) ** 2, 0], [0, (h * y) ** 2]])}$ is diagonal. The square roots are $${h * x}$ and $${h * y}$, so $\sigma_1 = ${S[0]}$ and $\sigma_2 = ${S[1]}$.`, miss: [[S.map(v => v * v), R`Those are the eigenvalues of $A^TA$. Take square roots.`]] };
});
D('c5-l5', 2, 'Use the two quick checks', r => {
  const x = r.i(3, 9), y = r.i(1, x), k = r.pick([0, 1]);
  return k ? { q: R`A $2\times2$ matrix has $\det A = ${r.pick([1, -1]) * x * y}$ and largest singular value $${x}$. Find the other singular value.`, a: y, l: 'σ₂ =', hint: 'The product of the singular values is the size of the determinant.', sol: R`$${x * y}/${x} = ${y}$. Singular values are never negative.`, miss: [[-y, 'Singular values are never negative.']] }
    : { q: R`The squares of all entries of a $2\times2$ matrix add up to $${x * x + y * y}$. Its largest singular value is $${x}$. Find the other one.`, a: y, l: 'σ₂ =', hint: 'The squared entries and the squared singular values have the same total.', sol: R`$\sigma_2^2 = ${x * x + y * y} - ${x * x} = ${y * y}$, so $\sigma_2 = ${y}$.`, miss: [[y * y, 'Take the square root.']] };
});
D('c6-l3', 2, 'Three norms from the singular values', r => {
  const S = [r.i(6, 12), r.i(3, 6), r.i(0, 3)], f = Math.hypot(...S);
  return { q: R`A matrix has singular values $${S.join(', ')}$. Give its spectral norm, Frobenius norm and nuclear norm. Round to 2 decimals.`, a: [S[0], f, K.sum(S)], l: ['spectral', 'Frobenius', 'nuclear'], hint: 'Largest, root of the sum of squares, plain sum.', sol: R`Largest: $${S[0]}$. Frobenius: $\sqrt{${S.map(x => x * x).join(' + ')}} = ${n(f)}$. Sum: $${K.sum(S)}$.` };
});
D('c6-l4', 3, 'Exact error of truncation', r => {
  const S = [r.i(14, 25), r.i(8, 13), r.i(4, 7), r.i(1, 3)], k = r.i(1, 3), e = Math.hypot(...S.slice(k));
  return { q: R`Singular values $${S.join(', ')}$. You keep the first $${k}$. Give the error in the spectral norm and in the Frobenius norm. Round to 2 decimals.`, a: [S[k], e], l: ['spectral', 'Frobenius'], hint: 'What are the singular values of the part you dropped?', sol: R`The dropped part has singular values $${S.slice(k).join(', ')}$. Largest: $${S[k]}$. Root of the sum of squares: $${n(e)}$.`, miss: [[[S[k - 1], e], 'The first dropped value, not the last kept one.']] };
});
D('c6-l6', 2, 'Does low rank save storage?', r => {
  const m = 100 * r.i(2, 20), c = 100 * r.i(2, 20), k = r.pick([5, 8, 10, 20, 40]), v = k * (m + c) / (m * c) * 100;
  return { q: R`A $${m}\times${c}$ matrix is stored as $${m}\times${k}$ times $${k}\times${c}$. How many percent of the original numbers do you store? Round to 2 decimals.`, a: v, l: '%', hint: 'Count the entries of the two thin matrices.', sol: R`$${k}\cdot(${m} + ${c}) = ${k * (m + c)}$ instead of $${m * c}$: $${n(v)}\%$.` };
});
D('c6-l7', 2, 'Pseudoinverse of a diagonal matrix', r => {
  const S = [r.pick([2, 4, 5, 8, 10]), r.pick([0, 0, 1, 2, 4])], b = r.vec(2, -9, 9), x = [b[0] / S[0], S[1] ? b[1] / S[1] : 0];
  return { q: R`$A = ${mat([[S[0], 0], [0, S[1]]])}$. Compute $A^+${col(b)}$. Round to 2 decimals.`, a: x, hint: 'Invert the nonzero stretches. Leave zeros as zeros.', sol: R`$A^+ = ${mat([[1 / S[0], 0], [0, S[1] ? 1 / S[1] : 0]])}$, so the answer is $${ang(x)}$.${S[1] ? '' : ' The second direction was squashed to zero, so the shortest answer uses none of it.'}` };
});
D('c6-l10', 3, 'How ridge damps a direction', r => {
  const x = r.pick([0.5, 1, 2, 3, 5, 10]), l = r.pick([0.5, 1, 2, 4, 9]), f = x * x / (x * x + l); if (f < 0.04) return null;
  return { q: R`Ridge regression with $\lambda = ${l}$ multiplies the part of the solution along singular value $\sigma = ${x}$ by a filter factor. Find it. Round to 2 decimals.`, a: f, hint: R`$\sigma^2/(\sigma^2+\lambda)$.`, sol: R`$${n(x * x)}/(${n(x * x)} + ${l}) = ${n(f)}$. ${f > 0.8 ? 'A strong direction: nearly untouched.' : f < 0.4 ? 'A weak direction: mostly removed.' : 'Partly damped.'}`, miss: [[x / (x + l), 'Square the singular value.']] };
});
}
