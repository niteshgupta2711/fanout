// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt, sum } = K;
const fit = (X, Y) => { const k = X.length, mx = sum(X) / k, my = sum(Y) / k, Sxx = sum(X.map(x => (x - mx) ** 2)), b = sum(X.map((x, i) => (x - mx) * (Y[i] - my))) / Sxx; return { mx, Sxx, b, a: my - b * mx }; };
K.fig('lever', { h: 300, label: 'One point pulls the line', s: [['x', 'Position of the orange point', 0, 12, 0.5, 11], ['y', 'Its height', 0, 10, 0.5, 2]],
  draw(v, g) {
    const X = [1, 2, 3, 4, 5], Y = [2.2, 2.9, 4.1, 4.8, 6.1], A = fit(X, Y), B = fit([...X, v.x], [...Y, v.y]), h = 1 / 6 + (v.x - B.mx) ** 2 / B.Sxx;
    g.axes({ x: [0, 12.5], y: [0, 11], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 5, 10] }); g.curve(x => A.a + A.b * x, K.SOFT, 2.5, '6 4'); g.curve(x => B.a + B.b * x, K.BLUE, 3); X.forEach((x, i) => g.dot(x, Y[i], K.GREEN)); g.dot(v.x, v.y, K.ORANGE, 8);
    return ['Leverage ' + fmt(h) + ', slope ' + fmt(B.b) + ' (without this point ' + fmt(A.b) + ')', h > 0.6 ? 'Far from the other inputs: the line has to run almost through this point, whatever its height.' : 'Near the middle: moving it up or down lifts the line but hardly tilts it.'];
  } });
K.fig('shrink', { h: 250, label: 'Ridge paths', s: [['l', 'Penalty λ', 0, 50, 1, 5]],
  draw(v, g) {
    const F = [[40, 60, K.BLUE, 'strong feature'], [6, 12, K.ORANGE, 'weak feature'], [15, -15, K.GREEN, 'negative slope']];
    g.axes({ x: [0, 50], y: [-1.3, 2.5], xt: [0, 10, 20, 30, 40, 50], yt: [-1, 0, 1, 2], xl: 'penalty λ', yl: 'coefficient' }); F.forEach(([a, b, c]) => { g.curve(l => b / (a + l), c, 2.5); g.dot(v.l, b / (a + v.l), c); }); g.legend(F.map(f => [f[3], f[2]]), 14, 230);
    return ['At λ = ' + v.l + ': ' + F.map(([a, b]) => fmt(b / (a + v.l))).join(', '), 'Every slope moves towards 0 and none ever reaches it. The weak feature, with little spread in the data, is shrunk fastest.'];
  } });
K.fig('scores', { h: 300, w: 480, label: 'Spread along a direction', s: [['t', 'Direction', 0, 180, 5, 90, x => x + '°']],
  draw(v, g) {
    const P = [[-3, -2.1], [-2, -0.8], [-1.2, -1.3], [-0.4, 0.4], [0.5, -0.2], [1.3, 1.2], [2, 0.9], [2.8, 1.9]], u = [Math.cos(v.t * Math.PI / 180), Math.sin(v.t * Math.PI / 180)], q = P.map(p => K.dot(p, u)), m = sum(q) / 8, V = sum(q.map(x => (x - m) ** 2)) / 7;
    g.axes({ x: [-4.6, 4.6], y: [-2.8, 2.8], pad: [6, 6, 6, 6] }); g.line(-5 * u[0], -5 * u[1], 5 * u[0], 5 * u[1], K.SOFT, 2);
    P.forEach((p, i) => { g.line(...p, q[i] * u[0], q[i] * u[1], K.MUTED, 1, '3 3'); g.dot(...p, K.BLUE, 5); g.dot(q[i] * u[0], q[i] * u[1], K.ORANGE, 5); });
    let best = 0, bv = 0; for (let d = 0; d < 180; d += 5) { const w = [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)], z = P.map(p => K.dot(p, w)), a = sum(z) / 8, y = sum(z.map(x => (x - a) ** 2)) / 7; if (y > bv) { bv = y; best = d; } }
    return ['Variance of the orange scores: ' + fmt(V), v.t === best ? 'This is the best 5° step. The first principal component points here.' : 'The scores are the shadows on the line. Turn it until they spread out as much as possible. The best value is ' + fmt(bv) + '.'];
  } });
K.sort('regfacts', ['always true', 'not always true'], [
  ['With an intercept, the residuals add up to 0', 0, 'The column of ones is perpendicular to the residual.'],
  ['With an intercept, the line passes through the two means', 0, 'That is what a = ȳ − b·x̄ says.'],
  ['The residuals are uncorrelated with the input x', 0, 'The residual is perpendicular to every column.'],
  ['Adding a column lowers the training error or leaves it equal', 0, 'The old fit is still available.'],
  ['Adding a column lowers the test error', 1, 'It may only fit noise.'],
  ['A high R² means x causes y', 1, 'R² knows nothing about causes.'],
  ['Without an intercept, the residuals add up to 0', 1, 'There is no column of ones to force it.'],
  ['A large residual means high leverage', 1, 'Leverage depends on the inputs only. High leverage often makes the residual small.']
]);
K.order('pcasteps', ['Subtract the mean of each feature', 'Decide whether to divide by the standard deviations', 'Compute the covariance matrix, or the SVD of the centred data', 'Sort the directions by variance, largest first', 'Choose how many directions to keep', 'Project: multiply the centred data by those directions']);
ADD('c1-l6', 'rule', ['viz', 'k_fit', R`Search by hand for the best line. The normal equations find it in one go.`]);
ADD('c2-l9', 'rule', ['viz', 'shrink', R`Three coefficients under a growing penalty.`]);
ADD('c3-l5', 'last', ['h', 'Always true?'], ['viz', 'regfacts', '']);
ADD('c3-l8', 'rule', ['viz', 'lever', R`Move the orange point sideways, then up and down.`]);
ADD('c5-l7', 'rule', ['viz', 'scores', R`Each orange dot is the score of one blue point.`]);
ADD('c5-l6', 'last', ['h', 'PCA in order'], ['viz', 'pcasteps', '']);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c3-l4', 'start', ['h', 'First with small numbers'], ['p', R`Three points: $t = 1, 2, 3$ and $y = 2, 3, 7$. The means are $2$ and $4$. Measure from the means: $t$ becomes $-1, 0, 1$ and $y$ becomes $-2, -1, 3$. Multiply the pairs and add: $2 + 0 + 3 = 5$. Add the squares of the first list: $2$. The slope is $\frac52 = 2.5$. The line passes through $(2, 4)$, so it starts at $4 - 2.5\cdot2 = -1$.`]);
}
