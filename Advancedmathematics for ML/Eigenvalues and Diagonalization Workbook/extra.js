// Extra pictures and games, added to the lessons in c1.js to c5.js.
{
const { fmt } = K;
K.fig('power', { h: 300, w: 480, label: 'Power iteration', s: [['k', 'Steps', 0, 8, 1, 0], ['a', 'Start angle', 0, 180, 10, 120, x => x + '°'], ['r', 'Smaller eigenvalue (the larger is 3)', 0, 3, 0.25, 1]],
  draw(v, g) {
    g.axes({ x: [-1.9, 1.9], y: [-1.15, 1.15], pad: [8, 8, 8, 8] });
    const u = [Math.SQRT1_2, Math.SQRT1_2], w = [-Math.SQRT1_2, Math.SQRT1_2]; g.line(-2 * u[0], -2 * u[1], 2 * u[0], 2 * u[1], K.GREEN, 2, '6 4');
    const t = v.a * Math.PI / 180, x = [Math.cos(t), Math.sin(t)]; let c = [x[0] * u[0] + x[1] * u[1], x[0] * w[0] + x[1] * w[1]], last;
    for (let i = 0; i <= v.k; i++) { const L = Math.hypot(...c); c = c.map(q => q / L); last = [c[0] * u[0] + c[1] * w[0], c[0] * u[1] + c[1] * w[1]]; g.arrow(0, 0, ...last, i === v.k ? K.BLUE : K.SOFT, i === v.k ? 3.5 : 2); if (i < v.k) c = [c[0] * 3, c[1] * v.r]; }
    const off = Math.acos(Math.min(1, Math.abs(c[0]))) * 180 / Math.PI;
    return ['After ' + v.k + ' steps the arrow is ' + fmt(off, 1) + '° away from the main eigenvector', v.r === 3 ? 'Both eigenvalues are 3, so no direction wins and the arrow never turns.' : 'Each step multiplies the wrong part by ' + fmt(v.r / 3) + ' compared with the right part. ' + (Math.abs(((v.a - 45) % 180) - 90) < 1 ? 'You started exactly on the other eigenvector, so it cannot find the main one.' : 'The closer the two eigenvalues, the slower it turns.')];
  } });
K.fig('ray', { h: 270, label: 'Rayleigh quotient around the circle', s: [['t', 'Direction', 0, 180, 1, 0, x => x + '°']],
  draw(v, g) {
    const f = d => { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180); return 3 * c * c + 2 * c * s + 3 * s * s; };
    g.axes({ x: [0, 180], y: [1.5, 4.5], xt: [0, 45, 90, 135, 180], yt: [2, 3, 4], xl: 'direction of x in degrees', yl: 'quotient' }); g.curve(f, K.BLUE, 3); g.dot(v.t, f(v.t), K.ORANGE, 8);
    return ['Quotient at ' + v.t + '° = ' + fmt(f(v.t)), 'The matrix is [3 1; 1 3], with eigenvalues 4 and 2. ' + (v.t === 45 ? 'You are at the top: the eigenvector ⟨1, 1⟩ with eigenvalue 4.' : v.t === 135 ? 'You are at the bottom: the eigenvector ⟨−1, 1⟩ with eigenvalue 2.' : 'Find the top and the bottom of the curve. Which directions are they?')];
  } });
K.fig('spectra', { h: 230, label: 'Growing and fading pieces', s: [['a', 'Eigenvalue 1', -1.2, 1.2, 0.1, 1.1], ['b', 'Eigenvalue 2', -1.2, 1.2, 0.1, 0.6], ['k', 'Power k', 0, 12, 1, 5]],
  draw(v, g) {
    g.axes({ x: [0, 12], y: [-4, 9], xt: [0, 3, 6, 9, 12], yt: [-4, 0, 4, 8], xl: 'power k', yl: 'size of each piece' });
    const P = q => Array.from({ length: 13 }, (_, i) => [i, q ** i]); g.path(P(v.a), K.BLUE, 2.5); g.path(P(v.b), K.ORANGE, 2.5); g.dot(v.k, v.a ** v.k, K.BLUE); g.dot(v.k, v.b ** v.k, K.ORANGE); g.legend([['λ₁ to the k', K.BLUE], ['λ₂ to the k', K.ORANGE]], 14, 300);
    return ['λ₁ᵏ = ' + fmt(v.a ** v.k, 3) + ', λ₂ᵏ = ' + fmt(v.b ** v.k, 3), 'Size above 1 grows, below 1 fades, exactly 1 stays. A negative eigenvalue flips sign each step. You never multiply matrices, only powers of two numbers.'];
  } });
K.sort('candiag', ['diagonalizable', 'not diagonalizable', 'cannot tell yet'], [
  ['3 by 3 with eigenvalues 1, 2, 5', 0, 'Three different eigenvalues give three independent eigenvectors.'],
  ['[2 1; 0 2]', 1, 'The eigenvalue 2 is double but has only one eigenvector direction.'],
  ['[2 0; 0 2]', 0, 'It already is diagonal. A repeated eigenvalue alone is no problem.'],
  ['Any real symmetric matrix', 0, 'The spectral theorem promises it.'],
  ['3 by 3 with eigenvalues 1, 1, 5 and nothing else known', 2, 'You need the number of independent eigenvectors for 1.'],
  ['3 by 3, eigenvalues 1, 1, 5, and two independent eigenvectors for 1', 0, 'Two plus one makes three.'],
  ['A nonzero matrix N with N² = 0', 1, 'All eigenvalues are 0. If it were diagonalizable, it would be the zero matrix.']
]);
K.order('dostep', ['Solve det(A − λI) = 0 for the eigenvalues', 'For each eigenvalue, solve (A − λI)v = 0', 'Count the independent eigenvectors: you need n of them', 'Put the eigenvectors into P as columns', 'Put the eigenvalues into D in the same order', 'Check that AP = PD']);
ADD('c3-l2', 'last', ['h', 'Put the method in order'], ['viz', 'dostep', '']);
ADD('c3-l4', 'rule', ['viz', 'spectra', R`Each eigenvector piece has its own simple story. Try $-0.9$ and $1$ too.`]);
ADD('c3-l8', 'last', ['h', 'Can it be diagonalized?'], ['viz', 'candiag', '']);
ADD('c5-l4', 'rule', ['viz', 'power', R`Move the steps one at a time. Then bring the two eigenvalues close together.`]);
ADD('c5-l5', 'rule', ['viz', 'ray', R`Turn the direction and hunt for the highest and lowest value.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c4-l4', 'start', ['h', 'First with small numbers'], ['p', R`Take $X = \begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 0 & 1 \end{bmatrix}$ and $\mathbf z = (1, -1)$. Then $X\mathbf z = (-1, -1, -1)$, and its squares add up to $3$. Now with $X^{\mathsf T}X = \begin{bmatrix} 10 & 14 \\ 14 & 21 \end{bmatrix}$: $\mathbf z^{\mathsf T}X^{\mathsf T}X\mathbf z = 10 - 28 + 21 = 3$. The same number. A sum of squares can never be negative, whatever $\mathbf z$ you try.`]);
ADD('c3-l4', 'start', ['h', 'First with small numbers'], ['p', R`Suppose a matrix stretches one direction by $2$ and another by $3$. Used five times, it stretches them by $2^5 = 32$ and $3^5 = 243$. That is all that happens. So for $A^5$ you do not need to multiply $A$ again and again. You raise two ordinary numbers to a power, and change directions once at the start and once at the end.`]);
ADD('c3-l5', 'start', ['h', 'First with small numbers'], ['p', R`A matrix stretches one direction by $2$ and another by $5$. To undo it, shrink the first by $\frac12$ and the second by $\frac15$, along the <b>same</b> directions. But if one stretch is $0$, a whole line of points has landed on one spot. Nobody can tell you where each point came from, so there is no inverse.`]);
ADD('c4-l5', 'start', ['h', 'First with small numbers'], ['p', R`The arrow $(3, 4)$ has length $\sqrt{9 + 16} = 5$. Divide it by $5$: $(0.6, 0.8)$. Its length is $\sqrt{0.36 + 0.64} = 1$ and it points the same way. And $(3, 4)$ is perpendicular to $(4, -3)$, because $3\cdot4 + 4\cdot(-3) = 0$.`]);
ADD('c3-l6', 'start', ['h', 'First with small numbers'], ['p', R`A matrix $A$ has the eigenvalues $2$ and $5$. Then $A^2$ has $4$ and $25$. $A + 3I$ has $5$ and $8$. And $A^2 - A$ has $4 - 2 = 2$ and $25 - 5 = 20$. Whatever you do to the matrix, you do to each eigenvalue. The directions stay the same.`]);
ADD('c4-l2', 'start', ['h', 'First with small numbers'], ['p', R`Take the columns $(1, 3, 0)$ and $(2, 4, 1)$. Dot every column with every column: first with first $10$, first with second $14$, second with first $14$, second with second $21$. The table is $\begin{bmatrix} 10 & 14 \\ 14 & 21 \end{bmatrix}$. It must be symmetric, because the order in a dot product does not matter. This table is $X^{\mathsf T}X$.`]);
}
