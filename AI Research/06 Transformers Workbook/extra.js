// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt, softmax, sum } = K;
const W = ['the', 'cat', 'sat', 'on', 'it'];
K.fig('mixer', { h: 270, w: 480, label: 'The output is a weighted mix of the values', s: [['a', 'Score of value 1', -3, 3, 0.25, 1], ['b', 'Score of value 2', -3, 3, 0.25, 0], ['c', 'Score of value 3', -3, 3, 0.25, 0]],
  draw(v, g) {
    const P = [[1, 0.6], [6.5, 1.2], [3.5, 4]], q = softmax([v.a, v.b, v.c]), o = [0, 1].map(j => sum(q.map((x, i) => x * P[i][j]))); g.axes({ x: [0, 8], y: [0, 4.8], pad: [8, 8, 8, 8] }); g.path([...P, P[0]], K.SOFT, 1.5);
    P.forEach((t, i) => { g.line(...t, ...o, K.MUTED, 1 + 6 * q[i]); g.dot(...t, K.BLUE, 6 + 14 * q[i]); g.text(t[0] + (i === 1 ? 0.35 : 0.5), t[1] + (i ? 0.35 : -0.5), 'v' + (i + 1) + ': ' + fmt(q[i]), 'start', true); }); g.dot(...o, K.ORANGE, 9);
    return ['Output = (' + fmt(o[0]) + ', ' + fmt(o[1]) + ')', 'The orange point always stays inside the triangle, because the weights are positive and add up to 1. Raise one score far enough and the output is almost that value alone.'];
  } });
K.fig('sinpos', { h: 250, label: 'Sinusoidal position codes', s: [['p', 'Position', 0, 40, 1, 7], ['k', 'Which wave (0 is the fastest)', 0, 4, 1, 1]],
  draw(v, g) {
    const w = k => 1 / 10000 ** (k / 5); g.axes({ x: [0, 40], y: [-1.2, 1.4], xt: [0, 10, 20, 30, 40], yt: [-1, 0, 1], xl: 'position' }); for (let k = 0; k < 5; k++) if (k !== v.k) g.curve(x => Math.sin(x * w(k)), K.SOFT, 1.5); g.curve(x => Math.sin(x * w(v.k)), K.BLUE, 3); for (let k = 0; k < 5; k++) g.dot(v.p, Math.sin(v.p * w(k)), k === v.k ? K.BLUE : K.ORANGE, 5);
    return ['Code of position ' + v.p + ' (sine parts): ' + [0, 1, 2, 3, 4].map(k => fmt(Math.sin(v.p * w(k)), 3)).join(', '), 'Fast waves tell neighbours apart, slow waves tell far regions apart. Together the dots are like the hands of a clock: seconds, minutes, hours.'];
  } });
K.fig('alibi', { h: 230, label: 'A penalty for distance', s: [['m', 'Slope of the penalty', 0, 1, 0.05, 0.25]],
  draw(v, g) {
    const q = softmax(Array.from({ length: 10 }, (_, i) => -v.m * (9 - i))); g.axes({ x: [0.4, 10.6], y: [0, 0.8], yt: [0, 0.4, 0.8], yl: 'attention weight (all content scores equal)' }); q.forEach((x, i) => { g.bar(i + 1, x, i === 9 ? K.ORANGE : K.BLUE, 0.6); g.text(i + 1, -0.07, i === 9 ? 'now' : String(9 - i) + ' back'); });
    return ['Weight on the current token: ' + fmt(q[9]), v.m ? 'Each step back costs ' + fmt(v.m) + ' points of score. Different heads get different slopes: steep ones read nearby words, flat ones look far back.' : 'No penalty: the head cannot tell near from far.'];
  } });
K.fig('kvwork', { h: 260, label: 'Work with and without the cache', s: [['t', 'New tokens', 1, 200, 1, 60], ['p', 'Prompt length', 0, 200, 10, 50]],
  draw(v, g) {
    const no = t => t * v.p + t * (t - 1) / 2, yes = t => v.p + Math.max(0, t - 1); const top = Math.max(no(200), 1); g.axes({ x: [0, 200], y: [0, top * 1.05], xt: [0, 50, 100, 150, 200], xl: 'new tokens', yl: 'token positions processed' }); g.curve(t => (t < 1 ? 0 : no(t)), K.ORANGE, 3); g.curve(t => (t < 1 ? 0 : yes(t)), K.BLUE, 3); g.dot(v.t, no(v.t), K.ORANGE); g.dot(v.t, yes(v.t), K.BLUE); g.legend([['no cache', K.ORANGE], ['with cache', K.BLUE]], 14, 380);
    return ['Without: ' + fmt(no(v.t), 0) + '. With: ' + fmt(yes(v.t), 0), 'Without a cache, every new token makes the model read the whole text again. With it, each token is processed once. You pay with memory.'];
  } });
K.fig('resid', { h: 240, label: 'What a residual connection saves', s: [['f', 'How much a block passes on by itself', 0, 1, 0.05, 0.5], ['k', 'Blocks', 1, 24, 1, 12]],
  draw(v, g) {
    const a = v.f ** v.k; g.axes({ x: [0, 24], y: [0, 1.1], xt: [0, 6, 12, 18, 24], yt: [0, 0.5, 1], xl: 'blocks', yl: 'share of the original signal' }); g.path(Array.from({ length: 25 }, (_, i) => [i, v.f ** i]), K.ORANGE, 3); g.line(0, 1, 24, 1, K.BLUE, 3); g.dot(v.k, a, K.ORANGE); g.dot(v.k, 1, K.BLUE); g.legend([['without', K.ORANGE], ['with x + f(x): the x itself', K.BLUE]], 14, 260);
    return ['After ' + v.k + ' blocks: ' + fmt(a, 4) + ' without, a full copy with the shortcut', 'x + f(x) always contains x. So the signal, and on the way back the gradient, has a free road past every block.'];
  } });
K.order('gen', ['Turn the text into token IDs', 'Look up the embedding of each token (and add the position)', 'Run all transformer blocks', 'Take the output of the LAST position and turn it into logits', 'Apply temperature, top-k or top-p, and softmax', 'Pick one token and append it', 'Repeat until a stop token appears']);
K.order('blk', ['Normalize the stream', 'Attention: tokens exchange information', 'Add the result to the stream', 'Normalize again', 'Feed-forward network: each token thinks for itself', 'Add the result to the stream']);
K.sort('canlook', ['allowed', 'blocked'], [
  ['Causal model: token 3 looks at token 1', 0, 'The past is open.'], ['Causal model: token 3 looks at token 3', 0, 'A token may see itself.'], ['Causal model: token 3 looks at token 4', 1, 'That is the answer it has to predict.'], ['Any model: a word looks at padding', 1, 'Padding is not text.'], ['Encoder (BERT style): token 3 looks at token 5', 0, 'It reads the whole sentence at once.'], ['Cross-attention: a translated word looks at the last source word', 0, 'The source is known completely.']
]);
ADD('c1-l6', 'rule', ['viz', 'mixer', R`Three value vectors, three scores. Try to move the orange point out of the triangle.`]);
ADD('c2-l11', 'last', ['h', 'May it look?'], ['viz', 'canlook', '']);
ADD('c3-l5', 'rule', ['viz', 'sinpos', R`Move the position and read the five dots like a clock.`]);
ADD('c3-l8', 'rule', ['viz', 'alibi', R`Raise the slope and see how far back this head still reads.`]);
ADD('c4-l1', 'last', ['h', 'Build a pre-norm block'], ['viz', 'blk', '']);
ADD('c4-l2', 'rule', ['viz', 'resid', R`Compare a deep stack with and without the shortcut.`]);
ADD('c6-l1', 'last', ['h', 'Put generation in order'], ['viz', 'gen', '']);
ADD('c6-l6', 'rule', ['viz', 'kvwork', R`Generate more tokens and compare the work.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c3-l5', 'start', ['h', 'First with small numbers'], ['p', R`Three hands turn at different speeds. At position $7$ they show $\sin(7) = 0.66$, $\sin(0.7) = 0.64$ and $\sin(0.07) = 0.07$. At position $8$ they show $0.99$, $0.72$ and $0.08$. The fast hand tells neighbours apart. The slow hand hardly moves, but it tells position $7$ from position $107$. Only all hands together name a position.`]);
ADD('c2-l6', 'start', ['h', 'First with small numbers'], ['p', R`A token gives $0.7$ of its attention to a word with the value $(10, 0)$ and $0.3$ to a word with $(0, 10)$. It takes home $0.7\cdot(10, 0) + 0.3\cdot(0, 10) = (7, 3)$. That is one row of the output. Every token has its own weights, so every token takes home its own mix.`]);
}
