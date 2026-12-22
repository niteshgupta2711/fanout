// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt } = K;
K.fig('type2', { h: 300, w: 480, label: 'Which type of quadratic form', s: [['a', 'a in ax² + 2bxy + cy²', -3, 3, 0.5, 2], ['b', 'b', -3, 3, 0.5, 1], ['c', 'c', -3, 3, 0.5, 1]],
  draw(v, g) {
    const d = v.a * v.c - v.b * v.b, t = v.a + v.c, q = Math.sqrt(t * t / 4 - d), hi = t / 2 + q, lo = t / 2 - q, f = u => v.a * Math.cos(u) ** 2 + 2 * v.b * Math.cos(u) * Math.sin(u) + v.c * Math.sin(u) ** 2;
    g.axes({ x: [0, 180], y: [-6.5, 6.5], xt: [0, 45, 90, 135, 180], yt: [-6, -3, 0, 3, 6], xl: 'direction on the unit circle, in degrees', yl: 'value of q' }); g.curve(x => f(x * Math.PI / 180), K.BLUE, 3); g.line(0, hi, 180, hi, K.GREEN, 1.5, '5 4'); g.line(0, lo, 180, lo, K.ORANGE, 1.5, '5 4');
    const z = x => Math.abs(x) < 1e-9;
    return [(z(d) ? (z(t) ? 'The zero form' : t > 0 ? 'Positive semidefinite' : 'Negative semidefinite') : d < 0 ? 'Indefinite' : t > 0 ? 'Positive definite' : 'Negative definite') + ': eigenvalues ' + fmt(hi) + ' and ' + fmt(lo), 'Determinant ' + fmt(d) + '. The curve shows q in every direction. It never leaves the two dashed lines, which are the eigenvalues. Above zero everywhere means positive definite.'];
  } });
K.fig('symhalf', { h: 0, s: [['p', 'Top right entry', -4, 8, 1, 6], ['q', 'Bottom left entry', -4, 8, 1, 0], ['x', 'x', -3, 3, 1, 1], ['y', 'y', -3, 3, 1, 2]],
  draw(v, g) {
    g.table(['matrix', 'cross term', 'value at (x, y)'], [['[2 ' + fmt(v.p) + '; ' + fmt(v.q) + ' 1]', fmt(v.p + v.q) + ' · xy', fmt(2 * v.x ** 2 + (v.p + v.q) * v.x * v.y + v.y ** 2)], ['symmetric version [2 ' + fmt((v.p + v.q) / 2) + '; ' + fmt((v.p + v.q) / 2) + ' 1]', fmt(v.p + v.q) + ' · xy', fmt(2 * v.x ** 2 + (v.p + v.q) * v.x * v.y + v.y ** 2)]]);
    return ['Only the sum ' + fmt(v.p) + ' + ' + fmt(v.q) + ' = ' + fmt(v.p + v.q) + ' matters', 'Move both entries so that their sum stays the same. The value never changes, which is why we may always choose the symmetric matrix.'];
  } });
K.fig('trunc', { h: 240, label: 'Keep the strongest layers', s: [['k', 'Layers kept', 0, 6, 1, 2]],
  draw(v, g) {
    const S = [10, 6, 3, 2, 1, 0.5], T = K.sum(S.map(x => x * x)), D0 = S.slice(v.k), e = Math.hypot(...D0, 0);
    g.axes({ x: [0.4, 6.6], y: [0, 11], xt: [1, 2, 3, 4, 5, 6], yt: [0, 5, 10], xl: 'layer', yl: 'singular value' }); S.forEach((x, i) => g.bar(i + 1, x, i < v.k ? K.BLUE : K.SOFT, 0.6, 'σ = ' + x));
    return ['Error: ' + fmt(D0[0] || 0) + ' (spectral), ' + fmt(e) + ' (Frobenius)', 'You keep ' + fmt(100 * (1 - e * e / T), 1) + '% of the squared size with ' + v.k + ' of 6 layers. The error is made of the grey bars only: the tallest one, or the root of their squares added up.'];
  } });
K.fig('filt', { h: 250, label: 'Two ways to treat small singular values', s: [['l', 'Ridge strength λ', 0, 10, 0.25, 1], ['c', 'Cut-off for truncation', 0, 5, 0.25, 1]],
  draw(v, g) {
    const f = x => (x === 0 && v.l === 0 ? 1 : x * x / (x * x + v.l));
    g.axes({ x: [0, 6], y: [0, 1.1], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 0.5, 1], xl: 'singular value σ', yl: 'share that is kept' }); g.path([[0, 0], [v.c, 0], [v.c, 1], [6, 1]], K.ORANGE, 2.5); g.curve(f, K.BLUE, 3); g.legend([['ridge', K.BLUE], ['truncation', K.ORANGE]], 14, 380);
    return ['Ridge keeps ' + fmt(100 * f(0.5), 0) + '% at σ = 0.5 and ' + fmt(100 * f(4), 0) + '% at σ = 4', 'Without help, the inverse multiplies noise along a weak direction by 1/σ. Truncation switches such directions off. Ridge turns them down smoothly.'];
  } });
K.sort('defs', ['positive definite', 'only semidefinite', 'indefinite'], [
  ['x² + y²', 0, 'Zero only at the origin.'], ['(x + y)²', 1, 'Zero along x = −y.'], ['x² − y²', 2, 'Positive on one axis, negative on the other.'], ['xy', 2, 'Positive at (1, 1), negative at (1, −1).'],
  ['x² + 2xy + 5y²', 0, 'It is (x + y)² + 4y².'], ['Eigenvalues 3 and 0', 1, 'One flat direction.'], ['Eigenvalues 4 and −1', 2, 'One of each sign.'], ['AᵀA when A has independent columns', 0, 'It is the squared length of Ax, and Ax is 0 only for x = 0.']
]);
ADD('c1-l4', 'rule', ['viz', 'symhalf', R`Change the two off-diagonal entries but keep their sum.`]);
ADD('c3-l4', 'rule', ['viz', 'type2', R`Try to reach every type. Then find the exact place where the type changes.`]);
ADD('c3-l3', 'last', ['h', 'Sort the forms'], ['viz', 'defs', '']);
ADD('c4-l2', 'rule', ['viz', 'type2', R`The curve is the Rayleigh quotient in every direction. Its top and bottom are the eigenvalues.`, { a: 3, b: 1, c: -1 }]);
ADD('c5-l4', 'rule', ['viz', 'k_circle', R`Set any $2\times2$ matrix and read its two stretches.`]);
ADD('c6-l4', 'rule', ['viz', 'trunc', R`Keep one more layer at a time. Predict the new error first.`]);
ADD('c6-l10', 'rule', ['viz', 'filt', R`Compare a hard cut with a soft one.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c6-l1', 'start', ['h', 'First with small numbers'], ['p', R`Look at $\begin{bmatrix} 6 & 4 \\ 4 & 6 \end{bmatrix} = \begin{bmatrix} 5 & 5 \\ 5 & 5 \end{bmatrix} + \begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix}$. Each part is very simple: all its rows are copies of one row, up to a factor. The first part is strong, the second is weak. If you keep only the first part, every entry is off by just $1$. The SVD finds such parts for <b>any</b> matrix, sorted from strong to weak.`]);
ADD('c5-l6', 'start', ['h', 'First with small numbers'], ['p', R`Take $A = \begin{bmatrix} 3 & 0 \\ 4 & 0 \\ 0 & 2 \end{bmatrix}$ and send two perpendicular arrows through it. $(1, 0)$ lands on $(3, 4, 0)$, which has length $5$. $(0, 1)$ lands on $(0, 0, 2)$, which has length $2$. So the stretches are $\sigma_1 = 5$ and $\sigma_2 = 2$. Divide each landing point by its length: $\mathbf u_1 = (0.6, 0.8, 0)$ and $\mathbf u_2 = (0, 0, 1)$. That is the whole method.`]);
}
