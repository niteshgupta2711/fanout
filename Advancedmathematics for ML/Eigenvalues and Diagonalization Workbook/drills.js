// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, mul, ang, det2 } = K;
// a 2 by 2 integer matrix with the given eigenvalues
const withEig = (r, x, y) => {
  const a = r.i(Math.min(x, y) - 2, Math.max(x, y) + 2), d = x + y - a, bc = a * d - x * y; if (!bc) return null;
  const b = r.pick([1, -1, 2, -2, 3, -3].filter(k => bc % k === 0)), c = bc / b; return Math.abs(c) > 9 ? null : [[a, b], [c, d]];
};
D('c1-l2', 1, 'Read the eigenvalue from one product', r => {
  const x = r.nz(-4, 6), y = r.nz(-4, 6), A = withEig(r, x, y); if (!A || x === y) return null;
  const v = [A[0][1], x - A[0][0]], w = mul(A, v.map(q => [q])).flat();
  return { q: R`$\mathbf v = ${col(v)}$ is an eigenvector of $A = ${mat(A)}$. What is its eigenvalue?`, a: x, l: 'λ =', hint: 'Multiply, then compare the result with the vector you started from.', sol: R`$A\mathbf v = ${col(w)} = ${n(x)}\,${col(v)}$, so $\lambda = ${n(x)}$.`, miss: [[y, 'That is the other eigenvalue of this matrix. Multiply this vector out.']] };
});
D('c2-l2', 1, 'Eigenvalues from trace and determinant', r => {
  const x = r.i(-5, 5), y = r.i(x, 7), A = withEig(r, x, y); if (!A) return null;
  return { q: R`Find both eigenvalues of $${mat(A)}$. Type the smaller one first.`, a: [x, y], l: ['smaller', 'larger'], hint: 'You need two numbers with a known sum and a known product.', sol: R`Trace $${n(x + y)}$, determinant $${n(x * y)}$. So $\lambda^2${s(-(x + y))}\lambda${s(x * y)} = 0$, and the roots are $${x}$ and $${y}$.`, miss: [[[-y, -x], 'The signs are reversed. The sum of the eigenvalues must be the trace.'], [[y, x], 'Right numbers. The smaller one goes first.']] };
});
D('c2-l3', 2, 'Which kind of eigenvalues?', r => {
  const A = r.mat(2, 2, -4, 5), t = A[0][0] + A[1][1], d = det2(A), D0 = t * t - 4 * d; if (r.u() < 0.6 && D0 > 0) return null;
  const k = D0 > 0 ? 0 : D0 === 0 ? 1 : 2;
  return { q: R`What eigenvalues does $${mat(A)}$ have?`, o: [['Two different real ones', k === 0, D0 > 0 ? 'The discriminant is positive.' : 'That needs a positive discriminant.'], ['One repeated real one', k === 1, D0 === 0 ? 'The discriminant is zero.' : 'That needs a discriminant of exactly zero.'], ['A complex pair', k === 2, D0 < 0 ? 'The discriminant is negative, so the matrix turns vectors.' : 'That needs a negative discriminant.']], hint: R`Compute $\text{trace}^2 - 4\det$ and look at its sign.`, sol: R`Trace $${t}$, determinant $${d}$: $${p(t)}^2 - 4\cdot${p(d)} = ${D0}$.` };
});
D('c2-l4', 2, 'Find an eigenvector', r => {
  const x = r.i(-4, 5), y = r.i(-4, 5), A = withEig(r, x, y); if (!A || x === y) return null; const k = (x - A[0][0]) / A[0][1]; if (!Number.isInteger(k * 2)) return null;
  return { q: R`$\lambda = ${x}$ is an eigenvalue of $${mat(A)}$. The vector $\langle 1, k\rangle$ is an eigenvector for it. Find $k$.`, a: k, l: 'k =', hint: R`Use the first row of $(A - \lambda I)\mathbf v = \mathbf 0$.`, sol: R`First row: $${p(A[0][0] - x)}\cdot 1 + ${p(A[0][1])}\,k = 0$, so $k = ${n(k)}$.`, miss: [[-k, 'Check the sign when you move the first term across.']] };
});
D('c2-l10', 2, 'Find the missing eigenvalue', r => {
  const L = [r.nz(-4, 6), r.nz(-4, 6), r.nz(-4, 6)];
  return { q: R`A $3\times3$ matrix has trace $${K.sum(L)}$. Two eigenvalues are $${L[0]}$ and $${L[1]}$. Give the third eigenvalue and the determinant.`, a: [L[2], L[0] * L[1] * L[2]], l: ['third', 'det'], hint: 'Trace is the sum. Determinant is the product.', sol: R`Third: $${K.sum(L)} - ${p(L[0])} - ${p(L[1])} = ${L[2]}$. Determinant: $${L.map(x => p(x)).join('\\cdot')} = ${L[0] * L[1] * L[2]}$.` };
});
D('c1-l8', 2, 'Eigenvalues of powers and shifts', r => {
  const x = r.pick([2, 3, -2, 4, -3, 5]), k = r.i(0, 3), c = r.nz(-4, 5), e = r.i(2, 3), v = [x ** e, 1 / x, x + c, x * c][k];
  return { q: R`$A\mathbf v = ${x}\mathbf v$. What is the eigenvalue of $${[`A^{${e}}`, 'A^{-1}', `A ${c < 0 ? '-' : '+'} ${Math.abs(c)}I`, `${c}A`][k]}$ for the same $\mathbf v$? Round to 2 decimals.`, a: v, hint: 'Do to the eigenvalue what was done to the matrix.', sol: R`$${[`${p(x)}^{${e}}`, `1/${p(x)}`, `${x}${s(c)}`, `${p(c)}\\cdot${p(x)}`][k]} = ${n(v)}$. The eigenvector does not change.`, miss: [[x, 'That is the eigenvalue of $A$ itself.']] };
});
D('c2-l13', 3, 'Turn and grow', r => {
  const z = r.pick([1, 1, 0.1]), a = K.round(r.i(1, 9) * z), b = K.round(r.i(1, 9) * z), c = Math.sqrt(a * a + b * b);
  return { q: R`$${mat([[a, -b], [b, a]])}$ has eigenvalues $${a} \pm ${b}i$. By what factor does each step stretch the length of a vector? Round to 2 decimals.`, a: c, hint: 'It is the size of the complex number.', sol: R`$\sqrt{${a}^2 + ${b}^2} = ${n(c)}$. ${c > 1.0001 ? 'Vectors spiral outwards.' : c > 0.9999 ? 'A pure rotation: lengths stay the same.' : 'Vectors spiral in to zero.'}`, miss: [[a, 'That is only the real part.'], [a + b, 'Use the square root of the sum of squares.']] };
});
D('c3-l4', 3, 'Many steps at once', r => {
  const L = r.sh([1, 2, 3, -1, -2, 0.5]).slice(0, 2), c = [r.nz(-3, 4), r.nz(-3, 4)], k = r.i(3, 5), V = r.pick([[[1, 1], [1, -1]], [[1, 0], [1, 1]], [[2, 1], [1, 1]]]), w = [0, 1].map(i => c[0] * L[0] ** k * V[0][i] + c[1] * L[1] ** k * V[1][i]);
  return { q: R`$A$ has eigenvectors $${ang(V[0])}$ with $\lambda = ${L[0]}$ and $${ang(V[1])}$ with $\lambda = ${L[1]}$. Let $\mathbf x = ${c[0]}\,${ang(V[0])}${s(c[1])}\,${ang(V[1])}$. Find $A^{${k}}\mathbf x$. Round to 2 decimals.`, a: w, hint: 'Each piece only stretches. Raise each eigenvalue to the power, then add the pieces.', sol: R`$${c[0]}\cdot${p(L[0])}^{${k}}\,${ang(V[0])}${s(c[1])}\cdot${p(L[1])}^{${k}}\,${ang(V[1])} = ${ang(w)}$.` };
});
D('c3-l12', 3, 'Closed form of a recurrence', r => {
  const [a, b] = r.pick([[2, 3], [2, -1], [3, -1], [3, -2], [4, 1], [2, 1], [3, 1]]), x = r.nz(-2, 3), y = r.nz(-2, 3), f = k => x * a ** k + y * b ** k, k = r.i(5, 7);
  return { q: R`$a_{n+2} = ${a + b}a_{n+1}${s(-a * b)}a_n$ with $a_0 = ${f(0)}$ and $a_1 = ${f(1)}$. Find $a_{${k}}$.`, a: f(k), hint: R`The roots of $\lambda^2${s(-(a + b))}\lambda${s(a * b)} = 0$ give the two building blocks.`, sol: R`Roots $${a}$ and $${b}$. The start fixes $a_n = ${x}\cdot${p(a)}^n${s(y)}\cdot${p(b)}^n$, so $a_{${k}} = ${f(k)}$. You can check it by stepping through the recurrence.` };
});
D('c3-l13', 4, 'Cayley–Hamilton shortcut', r => {
  const A = r.mat(2, 2, -4, 5), t = A[0][0] + A[1][1], d = det2(A);
  return { q: R`For $A = ${mat(A)}$, write $A^2 = \alpha A + \beta I$. Find $\alpha$ and $\beta$.`, a: [t, -d], l: ['α', 'β'], hint: 'A satisfies its own characteristic equation.', sol: R`$A^2 - (\text{trace})A + (\det)I = 0$. With trace $${t}$ and determinant $${d}$: $\alpha = ${t}$, $\beta = ${n(-d)}$.`, miss: [[[t, d], R`Move the determinant term to the other side: its sign changes.`]] };
});
D('c4-l13', 2, 'Sign of a quadratic form', r => {
  const a = r.nz(-5, 5), b = r.i(-4, 4), c = r.nz(-5, 5), d = a * c - b * b; if (!d) return null; const k = d < 0 ? 2 : a > 0 ? 0 : 1; if (k === 2 && r.u() < 0.5) return null;
  return { q: R`What is $${mat([[a, b], [b, c]])}$?`, o: [['Positive definite', k === 0, k === 0 ? 'The determinant is positive and the corner is positive.' : 'That needs a positive determinant and a positive corner.'], ['Negative definite', k === 1, k === 1 ? 'The determinant is positive and the corner is negative.' : 'That needs a positive determinant and a negative corner.'], ['Indefinite', k === 2, k === 2 ? 'A negative determinant means one eigenvalue of each sign.' : 'That needs a negative determinant.']], hint: 'Look at the determinant first. If it is positive, the top left corner decides.', sol: R`Determinant $${p(a)}\cdot${p(c)} - ${p(b)}^2 = ${d}$, corner $${a}$.` };
});
D('c5-l2', 2, 'Steady state of a two-state chain', r => {
  const a = r.pick([0.1, 0.2, 0.3, 0.4, 0.5]), b = r.pick([0.1, 0.2, 0.3, 0.4, 0.5]);
  return { q: R`Each day, a share $${a}$ of people in state $1$ move to state $2$, and a share $${b}$ of people in state $2$ move to state $1$. In the long run, what share is in state $1$? Round to 2 decimals.`, a: b / (a + b), hint: 'In the steady state the two flows are equal.', sol: R`$${a}\,\pi_1 = ${b}\,(1 - \pi_1)$, so $\pi_1 = ${b}/(${a} + ${b}) = ${n(b / (a + b))}$.`, miss: [[a / (a + b), 'That is the share in state 2.']] };
});
D('c5-l5', 2, 'Rayleigh quotient', r => {
  const a = r.i(-2, 6), b = r.i(-3, 3), c = r.i(-2, 6), x = [r.nz(-2, 3), r.nz(-2, 3)], q = a * x[0] ** 2 + 2 * b * x[0] * x[1] + c * x[1] ** 2, m = dot(x, x); if (!q || Math.abs(q / m) < 0.04) return null;
  return { q: R`Compute the Rayleigh quotient of $${mat([[a, b], [b, c]])}$ at $\mathbf x = ${ang(x)}$. Round to 2 decimals.`, a: q / m, hint: R`$\mathbf x^T S\mathbf x$ on top, $\mathbf x^T\mathbf x$ below.`, sol: R`Top: $${q}$. Bottom: $${m}$. Quotient $${n(q / m)}$. It always lies between the smallest and largest eigenvalue.`, miss: [[q, 'Divide by the squared length of the vector.']] };
});
D('c5-l7', 3, 'Largest safe step, best step', r => {
  const a = r.i(1, 4), b = r.i(a + 1, 16);
  return { q: R`A quadratic loss has Hessian eigenvalues $${a}$ and $${b}$. Give the limit of stable learning rates and the best fixed learning rate. Round to 2 decimals.`, a: [2 / b, 2 / (a + b)], l: ['limit', 'best'], hint: R`Each direction shrinks by $1 - \eta\lambda$ per step.`, sol: R`Limit: $2/\lambda_{\max} = 2/${b} = ${n(2 / b)}$. Best: $2/(${a} + ${b}) = ${n(2 / (a + b))}$, because it balances the slowest and the fastest direction.`, miss: [[[1 / b, 2 / (a + b)], R`Steps stay stable up to $2/\lambda_{\max}$, twice as far.`]] };
});
}
