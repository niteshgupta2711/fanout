// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, mul } = K;
const det2 = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
const ang = v => '\\langle ' + v.map(x => n(x)).join(', ') + '\\rangle';

D('c1-l1', 1, 'Add and stretch arrows', r => {
  const u = r.vec(2, -5, 6), v = r.vec(2, -5, 6), a = r.i(2, 4), b = r.nz(-3, 3), w = [0, 1].map(i => a * u[i] + b * v[i]);
  return { q: R`Let $\mathbf u = ${ang(u)}$ and $\mathbf v = ${ang(v)}$. Find $${a}\mathbf u ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\mathbf v$.`, a: w,
    hint: 'Scale each vector first, then add the first entries together and the second entries together.',
    sol: R`First entry: $${a}\cdot${p(u[0])} + ${p(b)}\cdot${p(v[0])} = ${n(w[0])}$. Second entry: $${a}\cdot${p(u[1])} + ${p(b)}\cdot${p(v[1])} = ${n(w[1])}$.`,
    miss: [[[a * u[0] - b * v[0], a * u[1] - b * v[1]], 'The sign of the second vector is the wrong way round.']] };
});
D('c1-l4', 2, 'Distance walked along a line', r => {
  const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), sx = r.pick([-1, 1]), P = r.vec(2, -4, 5), t = r.pick([-3, -2, 2, 3, 4, 0.5]);
  return { q: R`You walk on $\mathbf r(t) = ${ang(P)} + t\,${ang([sx * a, b])}$ from $t = 0$ to $t = ${n(t)}$. How far did you walk?`, a: Math.abs(t) * c,
    hint: 'Find the length of the direction vector first.', sol: R`The direction has length $\sqrt{${a * a} + ${b * b}} = ${c}$. You use $|t| = ${n(Math.abs(t))}$ copies of it, so the distance is $${n(Math.abs(t) * c)}$.`,
    miss: [[Math.abs(t), 'That is $|t|$. Multiply by the length of the direction vector.'], [t * c, 'A distance is never negative.'], [Math.abs(t) * (a + b), 'The length is the square root of the sum of squares, not the sum of the entries.']] };
});
D('c1-l6', 1, 'Dot product in 3D', r => {
  const u = r.vec(3, -4, 5), v = r.vec(3, -4, 5), d = dot(u, v);
  return { q: R`Compute $${ang(u)}\cdot${ang(v)}$.`, a: d, hint: 'Three products, then one sum. Keep the signs.', sol: R`$${u.map((x, i) => p(x) + '\\cdot' + p(v[i])).join(' + ')} = ${n(d)}$. ${d === 0 ? 'Zero, so the vectors are perpendicular.' : d > 0 ? 'Positive, so they lean the same way.' : 'Negative, so they lean apart.'}`,
    miss: [[u.reduce((t, x, i) => t + Math.abs(x * v[i]), 0), 'You dropped the minus signs.']] };
});
D('c1-l6', 2, 'Make two vectors perpendicular', r => {
  const a = r.nz(-4, 5), b = r.nz(-4, 5), c = r.nz(-5, 5), k = -(a * c) / b;
  if (!Number.isInteger(k) || !k) return null;
  return { q: R`For which $k$ is $${ang([a, b])}$ perpendicular to $\langle ${c}, k\rangle$?`, a: k, l: 'k =', hint: 'Perpendicular means the dot product is zero.', sol: R`$${p(a)}\cdot${p(c)} + ${p(b)}k = 0$, so $${n(b)}k = ${n(-a * c)}$ and $k = ${n(k)}$.`, miss: [[-k, 'Check the sign when you move the first product across.']] };
});
D('c1-l7', 2, 'Equation of a plane', r => {
  const N = r.vec(3, -4, 5), P = r.vec(3, -3, 4); if (N.filter(x => x).length < 3) return null; const d = dot(N, P);
  return { q: R`A plane has normal $${ang(N)}$ and passes through $(${P.join(', ')})$. Its equation is $${n(N[0])}x${s(N[1])}y${s(N[2])}z = d$. Find $d$.`, a: d, l: 'd =', hint: 'Every point of the plane gives the same value on the left side. Use the point you know.', sol: R`Put the point in: $${N.map((x, i) => p(x) + '\\cdot' + p(P[i])).join(' + ')} = ${n(d)}$.`, miss: [[-d, 'That is $-d$. Keep the number on the right side.']] };
});
D('c1-l8', 2, 'Cross product', r => {
  const u = r.vec(3, -3, 4), v = r.vec(3, -3, 4), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (!w.some(x => x)) return null;
  return { q: R`Compute $${ang(u)}\times${ang(v)}$.`, a: w, hint: 'For each entry, cover that coordinate and take a 2 by 2 determinant. The middle one changes sign.', sol: R`$${ang(w)}$. Check: its dot product with each of the two vectors is $0$.`, miss: [[[w[0], -w[1], w[2]], 'The middle entry needs the opposite sign.'], [w.map(x => -x), 'You multiplied in the reverse order, which flips every sign.']] };
});
D('c1-l11', 3, 'Distance from a point to a plane', r => {
  const [N, L] = r.pick([[[1, 2, 2], 3], [[2, -1, 2], 3], [[2, 3, 6], 7], [[4, 4, 2], 6], [[1, -4, 8], 9]]), P = r.vec(3, -3, 5), d = r.i(-6, 8), e = dot(N, P) - d; if (!e) return null;
  return { q: R`How far is $(${P.join(', ')})$ from the plane $${N[0]}x${s(N[1])}y${s(N[2])}z = ${d}$? Round to 2 decimals.`, a: Math.abs(e) / L, hint: 'Put the point into the left side, subtract the right side, then divide by the length of the normal.', sol: R`Left minus right: $${n(dot(N, P))} - ${p(d)} = ${n(e)}$. The normal has length $${L}$. Distance $= ${n(Math.abs(e))}/${L} = ${n(Math.abs(e) / L)}$.`, miss: [[Math.abs(e), 'Divide by the length of the normal.'], [e / L, 'A distance is never negative.']] };
});
D('c2-l1', 1, '2 by 2 determinant', r => {
  const A = r.mat(2, 2, -6, 7), d = det2(A);
  return { q: R`Find $\det${mat(A)}$.`, a: d, hint: 'Main diagonal product minus the other diagonal product.', sol: R`$${p(A[0][0])}\cdot${p(A[1][1])} - ${p(A[0][1])}\cdot${p(A[1][0])} = ${n(d)}$.`, miss: [[-d, 'You subtracted the wrong way round.'], [A[0][0] * A[1][1] + A[0][1] * A[1][0], 'Subtract the second product, do not add it.']] };
});
D('c2-l3', 2, 'Find the value that makes it singular', r => {
  const a = r.nz(1, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), k = b * c / a; if (!Number.isInteger(k)) return null;
  return { q: R`For which $k$ is $\begin{bmatrix} ${a} & ${b} \\ ${c} & k\end{bmatrix}$ singular?`, a: k, l: 'k =', hint: 'Set the determinant to zero.', sol: R`$${a}k - ${p(b)}\cdot${p(c)} = 0$, so $${a}k = ${b * c}$ and $k = ${k}$.`, miss: [[-k, 'Watch the sign when you move the product across.']] };
});
D('c2-l4', 2, '3 by 3 determinant', r => {
  const A = r.mat(3, 3, -3, 4), C = [A[1][1] * A[2][2] - A[1][2] * A[2][1], A[1][0] * A[2][2] - A[1][2] * A[2][0], A[1][0] * A[2][1] - A[1][1] * A[2][0]], d = A[0][0] * C[0] - A[0][1] * C[1] + A[0][2] * C[2];
  return { q: R`Find $\det${mat(A)}$.`, a: d, hint: 'Expand along the first row with signs plus, minus, plus. A row or column with a zero saves work.', sol: R`Along row 1: $${p(A[0][0])}\cdot${p(C[0])} - ${p(A[0][1])}\cdot${p(C[1])} + ${p(A[0][2])}\cdot${p(C[2])} = ${n(d)}$.`, miss: [[A[0][0] * C[0] + A[0][1] * C[1] + A[0][2] * C[2], 'The middle term needs a minus sign.']] };
});
D('c2-l7', 3, 'Rules without computing', r => {
  const N = r.i(2, 4), a = r.nz(-4, 5), b = r.pick([1, 2, 4, 5, -1, -2]), k = r.i(2, 3), v = k ** N * a / b;
  return { q: R`$A$ and $B$ are $${N}\times${N}$ with $\det A = ${a}$ and $\det B = ${b}$. Find $\det(${k}A\,B^{-1})$. Round to 2 decimals if needed.`, a: v, hint: R`Pulling $${k}$ out of every row multiplies the determinant once per row.`, sol: R`$${k}^{${N}}\cdot\det A / \det B = ${k ** N}\cdot${p(a)}/${p(b)} = ${n(v)}$.`, miss: [[k * a / b, R`The factor $${k}$ comes out once for each of the $${N}$ rows.`], [k ** N * a * b, R`$\det(B^{-1})$ is $1/\det B$, not $\det B$.`]] };
});
D('c3-l3', 1, 'Solve two equations', r => {
  const x = r.vec(2, -5, 6), A = r.mat(2, 2, -4, 5); if (!det2(A) || A.flat().some(v => !v)) return null; const b = mul(A, x.map(v => [v])).flat();
  const f = (c, z, y) => (c === 1 ? '' : c === -1 ? '-' : n(c)) + z;
  const eq = i => f(A[i][0], 'x') + (A[i][1] < 0 ? ' - ' : ' + ') + f(Math.abs(A[i][1]), 'y') + ' = ' + b[i];
  return { q: R`Solve $${eq(0)}$ and $${eq(1)}$.`, a: x, l: ['x', 'y'], hint: 'Multiply the equations so that one unknown has matching numbers, then subtract.', sol: R`Removing $y$ gives $${n(det2(A))}\,x = ${n(det2(A) * x[0])}$, so $x = ${x[0]}$. Put it back: $y = ${x[1]}$. Test both equations: they give $${b[0]}$ and $${b[1]}$ ✓.`, miss: [[[x[1], x[0]], 'Right numbers, wrong boxes: swap them.']] };
});
D('c3-l8', 3, 'Count the free variables', r => {
  const m = r.i(2, 5), c = r.i(m, 7), k = r.i(1, m);
  return { q: R`A consistent system has $${m}$ equations, $${c}$ unknowns and rank $${k}$. How many free variables does its solution have?`, a: c - k, hint: 'Each pivot pins down one unknown.', sol: R`Free variables $=$ unknowns $-$ rank $= ${c} - ${k} = ${c - k}$. ${c === k ? 'So there is exactly one solution.' : 'So there are infinitely many solutions.'}`, miss: [[m - k, 'Subtract from the number of unknowns, not of equations.']] };
});
D('c4-l2', 2, 'Solve with a 2 by 2 inverse', r => {
  const A = r.mat(2, 2, -4, 5), x = r.vec(2, -4, 5), d = det2(A); if (!d || Math.abs(d) > 12) return null; const b = mul(A, x.map(v => [v])).flat();
  return { q: R`Solve $${mat(A)}\mathbf x = ${col(b)}$ with the 2 by 2 inverse formula.`, a: x, l: ['x₁', 'x₂'], hint: 'Swap the diagonal, negate the other two entries, divide by the determinant.', sol: R`$\det = ${d}$, so $\mathbf x = \tfrac{1}{${d}}${mat([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]])}${col(b)} = \tfrac{1}{${d}}${col(x.map(v => v * d))} = ${col(x)}$.`, miss: d === 1 ? [] : [[x.map(v => v * d), 'Divide by the determinant at the end.']] };
});
D('c4-l1', 1, 'One entry of a product', r => {
  const A = r.mat(2, 3, -4, 5), B = r.mat(3, 2, -4, 5), i = r.i(0, 1), j = r.i(0, 1), c = mul(A, B)[i][j];
  return { q: R`In $${mat(A)}${mat(B)}$, find the entry in row $${i + 1}$, column $${j + 1}$.`, a: c, hint: R`Use row $${i + 1}$ of the left matrix and column $${j + 1}$ of the right matrix.`, sol: R`$${A[i].map((x, k) => p(x) + '\\cdot' + p(B[k][j])).join(' + ')} = ${n(c)}$.`, miss: [[mul(A, B)[j][i], 'You mixed up the row and the column.']] };
});
D('c5-l2', 1, 'Apply an affine map', r => {
  const A = r.mat(2, 2, -3, 4), b = r.vec(2, -5, 5), u = r.vec(2, -3, 4), v = mul(A, u.map(x => [x])).flat(), w = v.map((x, i) => x + b[i]);
  return { q: R`$T(\mathbf u) = ${mat(A)}\mathbf u + ${col(b)}$. Where does $(${u.join(', ')})$ go?`, a: w, hint: 'Multiply first, then shift.', sol: R`The matrix part gives $${col(v)}$. Adding the shift gives $${col(w)}$.`, miss: [[v, 'You forgot to add the shift.'], [mul(A, u.map((x, i) => [x + b[i]])).flat(), 'You shifted first. The matrix acts first.']] };
});
D('c5-l4', 2, 'Area after an affine map', r => {
  const A = r.mat(2, 2, -3, 4), b = r.vec(2, -5, 5), S = r.i(2, 9), d = det2(A); if (!d) return null;
  return { q: R`A shape has area $${S}$. What is its area after $T(\mathbf u) = ${mat(A)}\mathbf u + ${col(b)}$?`, a: S * Math.abs(d), hint: 'Shifting never changes an area. What does the matrix do to areas?', sol: R`$\det A = ${d}$, so every area is multiplied by $${Math.abs(d)}$: $${S}\cdot${Math.abs(d)} = ${S * Math.abs(d)}$.`, miss: [[S * d, 'An area is never negative. Use the size of the determinant.'], [Math.abs(d), 'That is the factor. Multiply the old area by it.']] };
});
D('c5-l6', 3, 'Undo an affine map', r => {
  const A = r.mat(2, 2, -3, 4), b = r.vec(2, -4, 4), u = r.vec(2, -4, 4), d = det2(A); if (!d || Math.abs(d) > 10) return null; const w = mul(A, u.map(x => [x])).flat().map((x, i) => x + b[i]);
  return { q: R`$T(\mathbf u) = ${mat(A)}\mathbf u + ${col(b)}$. Which point goes to $(${w.join(', ')})$?`, a: u, hint: 'Undo in reverse: take away the shift first, then undo the matrix.', sol: R`Subtract the shift: $${col(w.map((x, i) => x - b[i]))}$. Multiply by $A^{-1} = \tfrac1{${d}}${mat([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]])}$: you get $${col(u)}$.` };
});
D('c5-l9', 4, 'Find the fixed point', r => {
  const A = r.mat(2, 2, -2, 4), u = r.vec(2, -4, 5), M = [[1 - A[0][0], -A[0][1]], [-A[1][0], 1 - A[1][1]]]; if (!det2(M)) return null; const b = mul(M, u.map(x => [x])).flat();
  return { q: R`Find the fixed point of $T(\mathbf u) = ${mat(A)}\mathbf u + ${col(b)}$.`, a: u, hint: R`A fixed point satisfies $\mathbf u = A\mathbf u + \mathbf b$. Collect the $\mathbf u$ terms.`, sol: R`$(I - A)\mathbf u = \mathbf b$, so $${mat(M)}\mathbf u = ${col(b)}$. Solving gives $${col(u)}$. Put it into $T$ to check that it stays.` };
});
}
