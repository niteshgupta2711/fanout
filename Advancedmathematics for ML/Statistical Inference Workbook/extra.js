// Extra pictures and games, added to the lessons in c1.js to c7.js.
{
const { fmt, sum } = K;
const N = (m, v) => x => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
K.fig('rootn', { h: 250, label: 'The square-root law', s: [['k', 'Sample size n', 1, 400, 1, 25], ['r', 'Correlation between samples', 0, 0.3, 0.01, 0]],
  draw(v, g) {
    const f = k => 10 * Math.sqrt((1 + (k - 1) * v.r) / k); g.axes({ x: [1, 400], y: [0, 10.5], xt: [1, 100, 200, 300, 400], yt: [0, 2, 4, 6, 8, 10], xl: 'sample size n', yl: 'standard error (σ = 10)', zero: false }); g.curve(k => 10 / Math.sqrt(k), K.SOFT, 2.5, '6 4'); g.curve(f, K.BLUE, 3); g.dot(v.k, f(v.k), K.ORANGE, 8);
    return ['Standard error ' + fmt(f(v.k)) + ' with n = ' + v.k, v.r ? 'Correlated samples hit a floor of ' + fmt(10 * Math.sqrt(v.r)) + '. More of the same data cannot get you below it.' : 'To halve the error you need four times the data: compare n = 25, 100 and 400.'];
  } });
K.fig('zci', { h: 230, label: 'What makes an interval wide', s: [['s', 'Standard deviation', 2, 20, 1, 10], ['k', 'Sample size', 4, 200, 1, 25]], pick: [['c', 'Confidence', ['80%', '95%', '99%'], 1]],
  draw(v, g) {
    const z = [1.2816, 1.96, 2.5758][v.c], se = v.s / Math.sqrt(v.k), e = z * se; g.axes({ x: [30, 70], y: [0, 0.45], xt: [30, 40, 50, 60, 70], xl: 'value (sample mean 50)' }); const f = N(50, se * se), h = 0.4 / f(50), q = x => f(x) * h; g.area(q, Math.max(30, 50 - e), Math.min(70, 50 + e), K.BLUE, 0.25); g.curve(q, K.BLUE, 2.5); g.line(50 - e, 0.03, 50 + e, 0.03, K.ORANGE, 5);
    return ['From ' + fmt(50 - e) + ' to ' + fmt(50 + e) + ' (margin ' + fmt(e) + ')', 'More spread or more confidence makes it wider. More data makes it narrower, but only with the square root of n. (The curve is scaled to the same height.)'];
  } });
K.fig('pairfig', { h: 280, label: 'Paired or not', s: [['g', 'Differences between people (sd)', 0, 20, 1, 12], ['d', 'Real effect', 0, 8, 0.5, 4]],
  draw(v, g) {
    const z = [-1.4, -0.9, -0.5, -0.1, 0.2, 0.6, 0.9, 1.2], e = [0.8, -1.1, 0.4, 1.3, -0.6, -1.2, 0.9, -0.5], A = z.map(x => 50 + v.g * x), B = A.map((a, i) => a + v.d + 1.5 * e[i]), D = B.map((b, i) => b - A[i]), m = x => sum(x) / 8, sv = x => sum(x.map(q => (q - m(x)) ** 2)) / 7, tp = m(D) / Math.sqrt(sv(D) / 8), tu = m(D) / Math.sqrt((sv(A) + sv(B)) / 8);
    g.axes({ x: [0, 3], y: [18, 88], yt: [20, 40, 60, 80], zero: false }); A.forEach((a, i) => { g.line(1, a, 2, B[i], K.SOFT, 2); g.dot(1, a, K.ORANGE); g.dot(2, B[i], K.BLUE); }); g.text(1, 21, 'before'); g.text(2, 21, 'after');
    return ['t with pairs: ' + fmt(tp) + '. t without pairs: ' + fmt(tu), 'Follow the grey lines: each person is compared with themselves. The differences between people cancel out, so the same effect becomes much easier to see. (Eight simulated people.)'];
  } });
K.fig('prior', { h: 260, label: 'Maximum likelihood and MAP', s: [['k', 'Heads out of 10', 0, 10, 1, 9], ['a', 'Strength of the prior (pretend flips)', 0, 40, 2, 10]],
  draw(v, g) {
    const a = v.k + v.a / 2, b = 10 - v.k + v.a / 2, L = (x, y) => t => (t <= 0 ? (x ? 0 : 1) : t >= 1 ? (y ? 0 : 1) : Math.exp((x ? x * Math.log(t) : 0) + (y ? y * Math.log(1 - t) : 0))), peak = (x, y) => (x + y ? x / (x + y) : 0.5), m1 = peak(v.k, 10 - v.k), m2 = peak(a, b), sc = (x, y, m) => { const f = L(x, y), h = f(m); return t => f(t) / h; };
    g.axes({ x: [0, 1], y: [0, 1.15], xt: [0, 0.25, 0.5, 0.75, 1], xl: 'chance of heads' }); g.curve(sc(v.k, 10 - v.k, m1), K.ORANGE, 2.5); g.curve(sc(a, b, m2), K.BLUE, 3); g.legend([['likelihood', K.ORANGE], ['with prior', K.BLUE]], 14, 400);
    return ['MLE ' + fmt(m1) + ', MAP ' + fmt(m2), v.a ? 'The prior acts like ' + v.a + ' extra flips, half of them heads. It pulls the estimate towards 0.5. (Both curves are scaled to height 1.)' : 'No prior: both estimates agree.'];
  } });
K.sort('cimean', ['correct', 'wrong'], [
  ['If we repeated the study many times, about 95% of such intervals would contain the true mean', 0, 'The 95% describes the method.'], ['There is a 95% probability that the true mean lies in this one interval', 1, 'In this theory the true mean is fixed. This interval contains it or not.'], ['95% of the data lies in the interval', 1, 'It is about the mean, not about single values.'],
  ['A wider interval means less precise knowledge', 0, 'Width measures uncertainty.'], ['If the interval for a difference contains 0, the two groups are equal', 1, 'It means the data does not settle it.'], ['With four times the data the interval is about half as wide', 0, 'The square-root law.'], ['A 99% interval is narrower than a 95% one', 1, 'More confidence needs more room.']
]);
ADD('c2-l2', 'rule', ['viz', 'rootn', R`Compare $n = 25$, $100$ and $400$. Then add a little correlation.`]);
ADD('c5-l12', 'rule', ['viz', 'prior', R`Nine heads in ten flips. How much should a prior hold you back?`]);
ADD('c6-l2', 'rule', ['viz', 'zci', R`Change one thing at a time and predict the width first.`]);
ADD('c6-l3', 'last', ['h', 'Which statements are right?'], ['viz', 'cimean', '']);
ADD('c7-l3', 'rule', ['viz', 'pairfig', R`Make people more different from each other. Watch the two t values.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c7-l6', 'start', ['h', 'First with small numbers'], ['p', R`Three points: $x = 1, 2, 3$ and $y = 2, 3, 7$. The mean of $x$ is $2$. The weights turn out to be $-\frac12, 0, \frac12$. So the slope is $-\frac12\cdot2 + 0\cdot3 + \frac12\cdot7 = 2.5$. The point in the middle had no say at all. Move it up or down, and the slope stays the same.`]);
}
