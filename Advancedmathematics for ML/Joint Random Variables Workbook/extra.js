// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt } = K;
const N = (m, v) => x => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
K.fig('mixv', { h: 260, label: 'Variance of a mix', s: [['w', 'Weight on X', -0.5, 1.5, 0.05, 0.5], ['r', 'Correlation', -0.9, 0.9, 0.1, 0.2]],
  draw(v, g) {
    const c = v.r * 3 * 2, f = w => w * w * 9 + (1 - w) ** 2 * 4 + 2 * w * (1 - w) * c, b = (4 - c) / (13 - 2 * c); g.axes({ x: [-0.5, 1.5], y: [0, 22], xt: [-0.5, 0, 0.5, 1, 1.5], yt: [0, 5, 10, 15, 20], xl: 'weight on X (sd 3), the rest on Y (sd 2)', yl: 'variance' }); g.curve(f, K.BLUE, 3); g.dot(b, f(b), K.GREEN, 7); g.dot(v.w, f(v.w), K.ORANGE, 8);
    return ['Variance here ' + fmt(f(v.w)) + '. Best possible ' + fmt(f(b)) + ' at weight ' + fmt(b), f(b) < 3.995 ? 'The best mix beats putting everything on Y, which has variance 4. That is diversification. The lower the correlation, the more you gain.' : 'With this correlation, mixing gains nothing.'];
  } });
K.fig('tower', { h: 260, label: 'Average of averages', s: [['w', 'Share of group 1', 0, 1, 0.05, 0.3], ['a', 'Mean of group 1', 0, 10, 0.5, 8], ['b', 'Mean of group 2', 0, 10, 0.5, 3]],
  draw(v, g) {
    const m = v.w * v.a + (1 - v.w) * v.b, B = v.w * (1 - v.w) * (v.a - v.b) ** 2; g.axes({ x: [-1, 11], y: [0, 0.62], xt: [0, 2, 4, 6, 8, 10], xl: 'value (each group has sd 1)', yl: 'density' }); const f = x => v.w * N(v.a, 1)(x) + (1 - v.w) * N(v.b, 1)(x);
    g.area(f, -1, 11, K.BLUE, 0.2); g.curve(f, K.BLUE, 2.5); g.line(v.a, 0, v.a, 0.45, K.GREEN, 2, '5 4'); g.line(v.b, 0, v.b, 0.45, K.GREEN, 2, '5 4'); g.line(m, 0, m, 0.55, K.ORANGE, 3); g.text(m, 0.58, 'overall mean', 'middle', true);
    return ['Mean ' + fmt(v.w) + ' × ' + fmt(v.a) + ' + ' + fmt(1 - v.w) + ' × ' + fmt(v.b) + ' = ' + fmt(m), 'Variance = 1 inside the groups + ' + fmt(B) + ' between them = ' + fmt(1 + B) + '. Move the two means apart and only the second part grows.'];
  } });
K.fig('update', { h: 270, label: 'Belief, measurement, result', s: [['x', 'Sensor reading', -2, 12, 0.5, 8], ['e', 'Sensor noise (sd)', 0.5, 4, 0.25, 1], ['p', 'Uncertainty of the belief (sd)', 0.5, 4, 0.25, 2]],
  draw(v, g) {
    const V = v.p * v.p, E = v.e * v.e, k = V / (V + E), m = 3 + k * (v.x - 3), W = V * E / (V + E); g.axes({ x: [-5, 15], y: [0, 1], xt: [-5, 0, 5, 10, 15], xl: 'value' }); g.curve(N(3, V), K.MUTED, 2.5, '6 4'); g.curve(N(v.x, E), K.ORANGE, 2.5); g.curve(N(m, W), K.BLUE, 3.5); g.legend([['belief', K.MUTED], ['sensor', K.ORANGE], ['combined', K.BLUE]], 14, 330);
    return ['New mean ' + fmt(m) + ', new sd ' + fmt(Math.sqrt(W)), 'You move ' + fmt(100 * k, 0) + '% of the way from 3 towards the reading. The result is always narrower than both. The more certain source gets more weight.'];
  } });
K.fig('sumvar', { h: 240, w: 480, label: 'Variances as squares of lengths', s: [['r', 'Correlation', -1, 1, 0.1, 0], ['b', 'Standard deviation of Y', 1, 4, 0.5, 3]],
  draw(v, g) {
    g.axes({ x: [-1, 8.6], y: [-0.5, 4.3], pad: [6, 6, 6, 6] }); const w = [4 + v.b * v.r, v.b * Math.sqrt(1 - v.r * v.r)]; g.arrow(0, 0, 4, 0, K.BLUE, 3); g.arrow(4, 0, ...w, K.GREEN, 3); g.arrow(0, 0, ...w, K.ORANGE, 3); g.legend([['sd of X = 4', K.BLUE], ['sd of Y', K.GREEN], ['sd of X + Y', K.ORANGE]], 18, 20);
    return ['Var(X + Y) = 16 + ' + fmt(v.b * v.b) + (v.r < -0.04 ? ' − ' : ' + ') + '2 × ' + fmt(Math.abs(4 * v.b * v.r)) + ' = ' + fmt(16 + v.b * v.b + 8 * v.b * v.r), 'Standard deviations behave like arrows, and correlation is the cosine between them. ' + (Math.abs(v.r) < 0.04 ? 'Uncorrelated means a right angle, so the squares simply add.' : v.r > 0 ? 'Leaning together: the sum spreads more.' : 'Leaning apart: they cancel each other.')];
  } });
K.sort('indep', ['independent', 'dependent'], [
  ['Two separate dice', 0, 'One tells you nothing about the other.'], ['A die and the sum of that die and another', 1, 'A high die makes a high sum likely.'], ['f(x, y) = 4xy on the unit square', 0, 'It is 2x times 2y, on a rectangle.'], ['f(x, y) = 2 on the triangle y < x < 1', 1, 'Knowing x limits what y can be.'],
  ['X and X², where X is −1, 0 or 1 with equal chance', 1, 'The covariance is 0, but X fixes X² completely.'], ['Jointly Gaussian with correlation 0', 0, 'For joint Gaussians, zero correlation is enough.'], ['Heights of two people from the same family', 1, 'They share genes and food.']
]);
ADD('c2-l6', 'last', ['h', 'Independent or not?'], ['viz', 'indep', '']);
ADD('c3-l8', 'rule', ['viz', 'tower', R`Two groups, one overall mean. Change the share first, then the means.`]);
ADD('c4-l5', 'rule', ['viz', 'sumvar', R`See why the covariance term must be there. Try $-1$, $0$ and $1$.`]);
ADD('c4-l14', 'rule', ['viz', 'mixv', R`Find the weight with the least variance. Then make the correlation negative.`]);
ADD('c6-l11', 'rule', ['viz', 'update', R`Which one wins, the belief or the sensor? Change how certain each is.`]);
}
