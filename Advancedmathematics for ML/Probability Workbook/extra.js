// Extra pictures and games, added to the lessons in c1.js to c8.js.
{
const { fmt, sum } = K;
const lg = x => { let t = 0; for (let i = 2; i < x; i++) t += Math.log(i); return t; };
K.fig('once', { h: 250, label: 'At least one', s: [['q', 'Chance of one failure', 0.01, 0.5, 0.01, 0.05], ['k', 'Number of tries', 1, 60, 1, 14]],
  draw(v, g) {
    const f = k => 1 - (1 - v.q) ** k; g.axes({ x: [0, 60], y: [0, 1.05], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 0.5, 1], xl: 'number of tries', yl: 'probability' }); g.curve(f, K.BLUE, 3); g.curve(k => Math.min(1.2, v.q * k), K.ORANGE, 2, '6 4'); g.dot(v.k, f(v.k), K.BLUE, 8); g.legend([['exact', K.BLUE], ['just adding', K.ORANGE]], 14, 380);
    return ['At least one: ' + fmt(f(v.k), 3) + '. None at all: ' + fmt(1 - f(v.k), 3), 'You pass one half after ' + Math.ceil(Math.log(0.5) / Math.log(1 - v.q)) + ' tries. Rare things become likely when you try often. Adding the chances only works while the total is small.'];
  } });
K.fig('bday', { h: 250, label: 'The birthday problem', s: [['k', 'People in the room', 2, 70, 1, 23]],
  draw(v, g) {
    const f = k => { let q = 1; for (let i = 1; i < k; i++) q *= 1 - i / 365; return 1 - q; }; g.axes({ x: [0, 70], y: [0, 1.05], xt: [0, 10, 23, 40, 57, 70], yt: [0, 0.5, 1], xl: 'people', yl: 'probability of a shared birthday' }); g.path(Array.from({ length: 69 }, (_, i) => [i + 2, f(i + 2)]), K.BLUE, 3); g.line(0, 0.5, 70, 0.5, K.ORANGE, 1.5, '5 4'); g.dot(v.k, f(v.k), K.ORANGE, 8);
    return ['With ' + v.k + ' people: ' + fmt(f(v.k), 3), 'There are ' + v.k * (v.k - 1) / 2 + ' pairs, and every pair is a chance to match. The number of pairs grows with the square of the number of people. The same maths limits hash codes.'];
  } });
K.fig('post', { h: 260, label: 'A belief that learns', s: [['h', 'Heads seen', 0, 40, 1, 6], ['t', 'Tails seen', 0, 40, 1, 2]], pick: [['b', 'Belief before the data', ['no idea: Beta(1, 1)', 'probably fair: Beta(10, 10)']]],
  draw(v, g) {
    const k = v.b ? 10 : 1, B = (a, b) => { const c = lg(a + b) - lg(a) - lg(b); return x => (x <= 0 || x >= 1 ? 0 : Math.exp(c + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x))); }, a = k + v.h, b = k + v.t, f = B(a, b), top = Math.max(...Array.from({ length: 99 }, (_, i) => f((i + 1) / 100)), 3.8);
    g.axes({ x: [0, 1], y: [0, top * 1.08], xt: [0, 0.25, 0.5, 0.75, 1], xl: 'chance of heads', yl: 'belief' }); g.curve(v.b ? B(10, 10) : () => 1, K.SOFT, 2.5, '6 4'); g.curve(f, K.BLUE, 3); g.line(a / (a + b), 0, a / (a + b), f(a / (a + b)), K.ORANGE, 2);
    return ['Belief after the data: Beta(' + a + ', ' + b + '), mean ' + fmt(a / (a + b), 3), 'You just add counts: heads to the first number, tails to the second. The dashed line is the belief before. With much data both starting beliefs end in almost the same place.'];
  } });
K.fig('ent', { h: 250, label: 'Entropy and the cost of a wrong belief', s: [['p', 'True chance of heads p', 0.02, 0.98, 0.02, 0.7], ['q', 'Believed chance q', 0.02, 0.98, 0.02, 0.4]],
  draw(v, g) {
    const l2 = Math.log2, H = p => (p <= 0 || p >= 1 ? 0 : -p * l2(p) - (1 - p) * l2(1 - p)), X = q => -v.p * l2(q) - (1 - v.p) * l2(1 - q); g.axes({ x: [0, 1], y: [0, 4], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2, 3, 4], xl: 'believed chance q', yl: 'bits per flip' });
    g.curve(X, K.BLUE, 3, null, 0.02, 0.98); g.line(0, H(v.p), 1, H(v.p), K.GREEN, 2, '5 4'); g.line(v.q, H(v.p), v.q, X(v.q), K.ORANGE, 4); g.dot(v.q, X(v.q), K.BLUE); g.legend([['cross-entropy', K.BLUE], ['entropy', K.GREEN], ['KL', K.ORANGE]], 14, 280);
    return ['Cross-entropy ' + fmt(X(v.q), 3) + ' = entropy ' + fmt(H(v.p), 3) + ' + KL ' + fmt(X(v.q) - H(v.p), 3), Math.abs(v.p - v.q) < 0.011 ? 'Your belief is right, so the extra cost is 0. This is the lowest point of the blue curve.' : 'The orange gap is the price of believing the wrong thing. It is never negative.'];
  } });
K.sort('whichlaw', ['Bernoulli or binomial', 'Poisson', 'exponential', 'normal', 'uniform'], [
  ['Correct answers in 20 independent questions', 0, 'A fixed number of yes-or-no trials.'], ['Support tickets that arrive in one hour', 1, 'A count of events in a window, with no upper limit.'], ['Minutes until the next ticket', 2, 'The wait between random events.'],
  ['The average of 500 measurements', 3, 'The central limit theorem.'], ['A random number generator on [0, 1]', 4, 'Every equal length is equally likely.'], ['Whether one user clicks', 0, 'One yes-or-no trial.'], ['Typing errors on a page', 1, 'Many chances, each very unlikely.']
]);
ADD('c1-l8', 'rule', ['viz', 'once', R`Compare the exact curve with simply adding the chances.`]);
ADD('c1-l9', 'rule', ['viz', 'bday', R`Guess how many people you need for an even chance. Then slide.`]);
ADD('c8-l8', 'rule', ['viz', 'post', R`Add heads and tails. Compare a blank start with a strong opinion.`]);
ADD('c8-l9', 'rule', ['viz', 'ent', R`Move your belief $q$ until the orange gap closes.`]);
ADD('c7-l14', 'last', ['h', 'Which law fits?'], ['viz', 'whichlaw', '']);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c7-l2', 'start', ['h', 'First with small numbers'], ['p', R`A bus arrives at a random moment between minute $10$ and minute $30$, all moments equally likely. How likely is it to come by minute $15$? You have covered $5$ of $20$ minutes, so $\frac5{20} = 0.25$. On average it comes in the middle, at minute $20$. The typical distance from the middle is $\frac{20}{\sqrt{12}} \approx 5.8$ minutes.`]);
}
