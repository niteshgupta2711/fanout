// Extra pictures and games, added to the lessons in c1.js to c7.js.
{
const { fmt } = K;
K.fig('flow', { h: 260, label: 'Gradient size, layer by layer', s: [['f', 'Factor per layer', 0.25, 1.6, 0.05, 0.6], ['k', 'Layers', 2, 30, 1, 12]],
  draw(v, g) {
    const L = i => Math.log10(v.f) * i; g.axes({ x: [0, v.k + 0.6], y: [-8, 8], xt: [1, Math.round(v.k / 2), v.k], yt: [-8, -4, 0, 4, 8], xl: 'layers back from the loss', yl: 'size, as a power of 10' }); for (let i = 1; i <= v.k; i++) g.bar(i, Math.max(-8, Math.min(8, L(i))), L(i) < 0 ? K.BLUE : K.ORANGE, 0.7, 'after ' + i + ' layers: ' + fmt(v.f ** i, 6));
    const e = v.f ** v.k; return ['The first layer receives ' + (e < 0.001 || e > 9999 ? e.toExponential(1).replace('-', '−') : fmt(e, 3)) + ' times the gradient', e < 0.01 ? 'Vanishing: the first layers hardly learn. For a sigmoid the factor is at most 0.25 times the weight.' : e > 100 ? 'Exploding: the updates become huge. Clipping and better starting weights help.' : 'A factor near 1 keeps the signal alive. Good initialization, normalization and residual connections aim for that.'];
  } });
K.fig('adamf', { h: 250, label: 'SGD and Adam on two very different gradients', s: [['a', 'Gradient of weight 1', 0.01, 2, 0.01, 1], ['b', 'Gradient of weight 2', 0.01, 2, 0.01, 0.02], ['n', 'Steps', 1, 30, 1, 10]],
  draw(v, g) {
    const ad = 0.1 * v.n, B = [0.1 * v.a * v.n, 0.1 * v.b * v.n]; g.axes({ x: [0.4, 5], y: [0, 6.2], yt: [0, 2, 4, 6], yl: 'distance moved' }); [[1, B[0], K.ORANGE], [1.8, ad, K.BLUE], [3.4, B[0 + 1], K.ORANGE], [4.2, ad, K.BLUE]].forEach(([x, y, c]) => g.bar(x, Math.min(y, 6.2), c, 0.6, fmt(y, 3))); g.text(1.4, -0.45, 'weight 1'); g.text(3.8, -0.45, 'weight 2'); g.legend([['SGD', K.ORANGE], ['Adam', K.BLUE]], 14, 420);
    return ['SGD moved ' + fmt(B[0], 2) + ' and ' + fmt(B[1], 3) + '. Adam moved ' + fmt(ad) + ' and ' + fmt(ad), 'The gradients stay constant here. Adam divides each one by its own typical size, so both weights travel at the same speed, about one learning rate per step.'];
  } });
K.fig('rmsf', { h: 230, label: 'RMSNorm on four numbers', s: [['a', 'x₁', -6, 6, 0.5, 4], ['b', 'x₂', -6, 6, 0.5, -2], ['c', 'x₃', -6, 6, 0.5, 1], ['k', 'Multiply everything by', 0.25, 4, 0.25, 1]],
  draw(v, g) {
    const x = [v.a, v.b, v.c, 3].map(q => q * v.k), m = Math.sqrt(K.dot(x, x) / 4), y = x.map(q => q / m); g.axes({ x: [0.4, 4.6], y: [-8, 8], xt: [1, 2, 3, 4], yt: [-8, -4, 0, 4, 8] }); x.forEach((q, i) => { g.bar(i + 0.8, Math.max(-8, Math.min(8, q)), K.SOFT, 0.35, 'before: ' + fmt(q)); g.bar(i + 1.2, y[i], K.BLUE, 0.35, 'after: ' + fmt(y[i])); }); g.legend([['before', K.SOFT], ['after', K.BLUE]], 14, 440);
    return ['RMS = ' + fmt(m) + ', after: ' + y.map(q => fmt(q)).join(', '), 'Move the last slider. The grey bars grow, the blue ones do not move at all. That is scale invariance. The fourth number is fixed at 3.'];
  } });
K.fig('noise', { h: 260, label: 'Noisy steps with small batches', s: [['e', 'Batch size', 0, 8, 1, 2, x => 2 ** x], ['h', 'Learning rate', 0.05, 0.9, 0.05, 0.3]],
  draw(v, g) {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, z = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()); let w = 4; const P = [[0, w]], sd = 4 / Math.sqrt(2 ** v.e); for (let i = 1; i <= 80; i++) { w -= v.h * (w + sd * z()); P.push([i, w]); }
    g.axes({ x: [0, 80], y: [-4.5, 4.5], xt: [0, 20, 40, 60, 80], yt: [-4, -2, 0, 2, 4], xl: 'step', yl: 'distance of the weight from the best value' }); g.path(P, K.BLUE, 2); const t = P.slice(30).map(q => q[1]);
    return ['Typical wobble at the end: ' + fmt(Math.sqrt(K.dot(t, t) / t.length)), 'A small batch gives a noisy gradient, so the weight never settles. A bigger batch or a smaller learning rate calms it. (Simulated noise, the same random numbers each time.)'];
  } });
K.order('steporder', ['Forward pass: compute and keep every layer output', 'Compute the loss', 'Backward pass: compute ALL gradients with the old weights', 'Update every weight', 'Clear the gradients and take the next batch']);
K.sort('symptom', ['learning rate too high', 'learning rate too low', 'overfitting', 'a bug'], [
  ['The loss jumps up and becomes NaN', 0, 'Steps overshoot and grow.'], ['The loss falls very slowly in a smooth line', 1, 'Every step helps, but the steps are tiny.'], ['Training loss falls, validation loss rises', 2, 'The model memorises.'], ['The model cannot even learn 5 examples by heart', 3, 'Any working network can do that. Check shapes, labels and gradients.'], ['The gradient check disagrees by 50%', 3, 'The backward pass is wrong.'], ['The loss swings up and down around the same value', 0, 'It jumps across the valley.'], ['Every hidden neuron has exactly the same weights', 3, 'They started equal, so they stay equal.']
]);
ADD('c3-l2', 'rule', ['viz', 'k_chain', R`One link at a time: forwards, then backwards.`]);
ADD('c3-l9', 'rule', ['viz', 'flow', R`Change the factor a little, then the number of layers.`]);
ADD('c4-l1', 'rule', ['viz', 'k_gd', R`Take the steps one at a time.`]);
ADD('c4-l3', 'rule', ['viz', 'k_gd', R`Raise the learning rate past $0.5$, then past $1$.`, { lr: 0.6, n: 5 }]);
ADD('c4-l9', 'rule', ['viz', 'noise', R`Compare batch size 1 with 256.`]);
ADD('c5-l5', 'rule', ['viz', 'adamf', R`Two weights, one with a tiny gradient.`]);
ADD('c6-l3', 'rule', ['viz', 'rmsf', R`Change the numbers. Then scale all of them at once.`]);
ADD('c7-l4', 'last', ['h', 'Put one training step in order'], ['viz', 'steporder', '']);
ADD('c7-l10', 'last', ['h', 'What is wrong here?'], ['viz', 'symptom', '']);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c3-l6', 'start', ['h', 'First with small numbers'], ['p', R`One example has the inputs $2$ and $3$, and its output deserves a blame of $\delta = 4$. The first weight was multiplied by $2$, so it gets $2\cdot4 = 8$. The second gets $3\cdot4 = 12$. The bias gets $4$. A second example has the inputs $1$ and $5$ and the blame $-1$: it adds $-1$, $-5$ and $-1$. Totals: $7$, $7$ and $3$. The formula $X^\top\delta$ does exactly this bookkeeping for all examples at once.`]);
ADD('c3-l2', 'start', ['h', 'First with small numbers'], ['p', R`Take $x = 3$, $w = 2$, $b = 1$ and the target $5$. Then $z = 7$, the output is $7$, and the loss is $(7 - 5)^2 = 4$. Now raise $w$ by $0.01$. The output becomes $7.03$ and the loss $2.03^2 = 4.12$. It grew by about $0.12$, which is $12$ times the change of $w$. The chain rule gives this $12$ without trying: $2\cdot2$ from the square, times $1$ from ReLU, times $3$ from the input.`]);
ADD('c5-l5', 'start', ['h', 'First with small numbers'], ['p', R`Two weights have the gradients $100$ and $0.01$. Plain gradient descent with learning rate $0.1$ moves them by $10$ and by $0.001$: one jumps, the other sleeps. Adam divides each gradient by its own typical size. Both become about $1$, so in the first step both weights move by $0.1$.`]);
}
