// Extra pictures and games, added to the lessons in c1.js to c4.js.
{
const { fmt, softmax } = K;
const Z = [1.3, -0.4, 0.2, -1.1, 0.7, -0.2];
K.fig('rootd', { h: 230, label: 'Why attention divides by root d', s: [['e', 'Width d', 0, 10, 1, 6, x => 2 ** x]], pick: [['c', 'Scores', ['raw dot products', 'divided by √d']]],
  draw(v, g) {
    const d = 2 ** v.e, z = Z.map(x => x * (v.c ? 1 : Math.sqrt(d))), q = softmax(z); g.axes({ x: [0.4, 6.6], y: [0, 1.05], xt: [1, 2, 3, 4, 5, 6], yt: [0, 0.5, 1], xl: 'source token', yl: 'attention weight' }); q.forEach((x, i) => g.bar(i + 1, x, v.c ? K.BLUE : K.ORANGE, 0.6, fmt(x, 3)));
    return ['Biggest weight ' + fmt(Math.max(...q), 3) + ', typical score size ' + fmt(v.c ? 1 : Math.sqrt(d), 1), v.c ? 'The scores keep the same size for every width, so the weights stay spread out and gradients flow.' : d > 60 ? 'The scores grow like √d. Softmax now picks one token and ignores the rest. Its gradient is almost 0, so it stops learning.' : 'Make the model wider and watch one bar take everything.'];
  } });
K.fig('topp', { h: 250, label: 'Which tokens may be sampled', s: [['T', 'Temperature', 0.2, 2, 0.1, 1], ['k', 'top-k', 1, 8, 1, 8], ['p', 'top-p', 0.1, 1, 0.05, 0.9]],
  draw(v, g) {
    const W = ['the', 'a', 'my', 'this', 'one', 'our', 'no', 'cat'], q = softmax([3, 2.2, 1.6, 1.2, 0.6, 0.2, -0.5, -1], v.T); let c = 0; const on = q.map((x, i) => { const y = i < v.k && c < v.p - 1e-9; c += x; return y; }), t = q.reduce((a, x, i) => a + (on[i] ? x : 0), 0);
    g.axes({ x: [0.4, 8.6], y: [0, 1.05], yt: [0, 0.5, 1], yl: 'probability' }); q.forEach((x, i) => { g.bar(i + 1, on[i] ? x / t : x, on[i] ? K.BLUE : K.SOFT, 0.6); g.text(i + 1, -0.09, W[i]); });
    return [on.filter(x => x).length + ' of 8 tokens can still be picked', 'Temperature reshapes all bars. top-k keeps the k tallest. top-p keeps the tallest until their sum reaches p. The kept bars are scaled up to add to 1. Grey tokens can never appear.'];
  } });
K.fig('prox', { h: 270, w: 480, label: 'Two penalties', s: [['w', 'Best weight without penalty', -3, 3, 0.1, 0.6], ['l', 'Penalty strength', 0, 2, 0.1, 0.8]],
  draw(v, g) {
    const a = w => Math.sign(w) * Math.max(0, Math.abs(w) - v.l), b = w => w / (1 + v.l); g.axes({ x: [-3, 3], y: [-3, 3], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [-2, 0, 2], xl: 'weight without penalty', yl: 'weight with penalty' }); g.curve(x => x, K.SOFT, 1.5, '5 4'); g.curve(b, K.ORANGE, 2.5); g.curve(a, K.BLUE, 3); g.dot(v.w, a(v.w), K.BLUE, 8); g.dot(v.w, b(v.w), K.ORANGE); g.legend([['L1', K.BLUE], ['L2', K.ORANGE]], 14, 340);
    return ['L1 gives ' + fmt(a(v.w)) + ', L2 gives ' + fmt(b(v.w)), a(v.w) === 0 ? 'L1 switched this weight off completely. L2 only made it smaller.' : 'L1 takes away a fixed amount. L2 takes away a share. Bring the weight closer to 0.'];
  } });
K.fig('robust', { h: 180, label: 'One outlier', s: [['o', 'Position of the outlier', 5, 60, 1, 6]],
  draw(v, g) {
    const D = [2, 3, 4, 5, v.o], m = K.sum(D) / 5; g.axes({ x: [0, 62], y: [0, 2], xt: [0, 10, 20, 30, 40, 50, 60] }); D.forEach((x, i) => g.dot(x, 0.35, i === 4 ? K.ORANGE : K.MUTED, 7)); g.line(4, 0, 4, 1.5, K.BLUE, 3); g.line(m, 0, m, 1.1, K.ORANGE, 3); g.text(4, 1.65, 'median', 'middle', true); g.text(Math.max(m, 4) + 1, 1.15, 'mean', 'start', true);
    return ['Median 4, mean ' + fmt(m), 'The mean follows the outlier because MSE squares large misses. The median, which minimises MAE, does not care how far away it is.'];
  } });
K.sort('bcast', ['works', 'error'], [
  ['(3, 4) + (4,)', 0, 'The vector is used for every row.'], ['(3, 4) + (3,)', 1, 'Aligned on the right, 4 meets 3.'], ['(3, 4) + (3, 1)', 0, 'One value per row, stretched across the columns.'], ['(5, 1) + (1, 7)', 0, 'All pairs: (5, 7).'], ['(2, 3, 4) + (3, 1)', 0, 'Missing sizes on the left count as 1.'], ['(2, 3) + (3, 2)', 1, '3 meets 2, and 2 meets 3.'], ['(8,) + (8, 1)', 0, 'It works, but gives (8, 8). This is the silent bug.']
]);
ADD('c1-l3', 'rule', ['viz', 'k_dot', R`Make the blue arrow longer without turning it. The score grows, the meaning does not.`]);
ADD('c1-l8', 'rule', ['viz', 'rootd', R`Make the model wider, with and without the division.`]);
ADD('c2-l9', 'rule', ['viz', 'topp', R`Three controls that decide which words can appear.`]);
ADD('c3-l2', 'last', ['h', 'Works or error?'], ['viz', 'bcast', '']);
ADD('c4-l6', 'rule', ['viz', 'prox', R`Move the weight close to zero and compare.`]);
ADD('c4-l7', 'rule', ['viz', 'robust', R`Push the outlier away. Which line moves?`]);
}
