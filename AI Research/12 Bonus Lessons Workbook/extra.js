// Extra pictures and games, added to the lessons in c1.js to c4.js.
{
const { fmt } = K;
K.fig('avg', { h: 230, label: 'Mean of means, or mean of tokens?', s: [['a', 'Tokens in microbatch 1', 10, 500, 10, 400], ['b', 'Tokens in microbatch 2', 10, 500, 10, 50], ['x', 'Mean loss 1', 0.5, 5, 0.1, 2], ['y', 'Mean loss 2', 0.5, 5, 0.1, 4]],
  draw(v, g) {
    const t = (v.a * v.x + v.b * v.y) / (v.a + v.b), m = (v.x + v.y) / 2, W = 100, w1 = W * v.a / (v.a + v.b); g.axes({ x: [0, W], y: [0, 5.6], yt: [0, 1, 2, 3, 4, 5], yl: 'loss' }); g.area(() => v.x, 0, w1, K.BLUE, 0.35); g.area(() => v.y, w1, W, K.ORANGE, 0.35); g.line(0, t, W, t, K.GREEN, 3); g.line(0, m, W, m, K.MUTED, 2, '6 4'); g.legend([['per token (right)', K.GREEN], ['mean of means', K.MUTED]], 14, 360); g.text(w1 / 2, 0.2, v.a + ' tokens'); g.text((w1 + W) / 2, 0.2, v.b + ' tokens');
    return ['Right: ' + fmt(t) + '. Mean of means: ' + fmt(m), 'The width of each block is its number of tokens. ' + (Math.abs(t - m) > 0.1 ? 'The small microbatch gets far too much say if you average the averages.' : 'The two agree when the blocks are equally wide or equally high.')];
  } });
K.fig('bnoise', { h: 250, label: 'What a larger batch buys', s: [['e', 'Batch size', 0, 12, 1, 5, x => 2 ** x], ['c', 'Noise scale', 2, 10, 1, 6, x => 2 ** x]],
  draw(v, g) {
    const f = x => 1 + 2 ** (v.c - x); g.axes({ x: [0, 12], y: [0, 12], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 1, 5, 10], xl: 'batch size, as a power of 2', yl: 'steps needed (1 = the minimum)' }); g.line(0, 1, 12, 1, K.GREEN, 1.5, '5 4'); g.curve(x => (f(x) > 12 ? NaN : f(x)), K.BLUE, 3); g.line(v.c, 0, v.c, 12, K.SOFT, 2); g.dot(v.e, Math.min(12, f(v.e)), K.ORANGE, 8);
    const q = f(v.e), ex = q * 2 ** v.e / 2 ** v.c; return ['About ' + fmt(q, 1) + ' × the minimum number of steps, ' + fmt(ex, 1) + ' × the minimum number of examples', (v.e < v.c - 1 ? 'Left of the grey line, doubling the batch nearly halves the steps. Good trade.' : v.e > v.c + 1 ? 'Right of the grey line, more examples hardly save steps. They are mostly wasted.' : 'Near the noise scale you pay about twice the minimum of both.') + ' (Simple model: steps = 1 + noise scale / batch.)'];
  } });
K.fig('gatefig', { h: 250, label: 'A gate decides how much passes', s: [['w', 'Steepness of the gate', -3, 3, 0.25, 1], ['u', 'Slope of the value', -3, 3, 0.25, 1]],
  draw(v, g) {
    const si = z => z / (1 + Math.exp(-z)), f = x => si(v.w * x) * v.u * x; g.axes({ x: [-3, 3], y: [-6, 10], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [-5, 0, 5, 10], xl: 'input' }); const cl = h => x => { const q = h(x); return q > 10 || q < -6 ? NaN : q; }; g.curve(cl(x => si(v.w * x)), K.GREEN, 2, '5 4'); g.curve(cl(x => v.u * x), K.ORANGE, 2, '5 4'); g.curve(cl(f), K.BLUE, 3.5); g.legend([['gate', K.GREEN], ['value', K.ORANGE], ['gate × value', K.BLUE]], 14, 330);
    return ['One gated unit bends like a one-sided parabola', v.w === 0 ? 'Gate weight 0: the gate is closed everywhere and nothing passes.' : 'On one side the gate is nearly shut and the output stays near 0. On the other side it grows like x². A ReLU unit can only make straight pieces.'];
  } });
K.order('trm', ['Start with the puzzle, a first answer and empty notes', 'Update the notes several times, using puzzle, answer and notes', 'Update the answer once, using the notes', 'Repeat these rounds. Only the last round is recorded for learning', 'Compare the answer with the solution and correct the weights', 'Carry answer and notes over to the next attempt']);
K.sort('lenbatch', ['grows with length', 'grows with the number of rows', 'stays the same'], [
  ['Tokens per step stay fixed. How far back can a token look?', 0, 'Only the length of the row decides.'], ['How many independent documents does one step see?', 1, 'More rows mean more different texts.'], ['Tokens fixed: the work for the weight matrices', 2, 'Every token costs the same.'], ['Tokens fixed: the work for the attention scores', 0, 'Each token reads more tokens.'], ['Memory of the KV cache for one conversation', 0, 'Every old token is kept.'], ['The number of weights (with rotary positions)', 2, 'The shape of the batch does not touch the weights.']
]);
ADD('c1-l8', 'end', ['viz', 'avg', R`Make the second block narrow and high.`]);
ADD('c1-l10', 'last', ['h', 'What depends on what?'], ['viz', 'lenbatch', '']);
ADD('c2-l3', 'end', ['viz', 'bnoise', R`Move the batch size past the noise scale.`]);
ADD('c3-l12', 'end', ['viz', 'gatefig', R`Change the two slopes and look at the blue curve.`]);
ADD('c4-l14', 'last', ['h', 'Put one training attempt in order'], ['viz', 'trm', '']);
}
