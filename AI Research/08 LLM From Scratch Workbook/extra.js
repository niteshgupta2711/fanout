// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt } = K;
K.fig('bpe', { h: 150, label: 'Merge the most frequent pair, again and again', s: [['k', 'Merges', 0, 6, 1, 0]],
  draw(v, g) {
    let W = ['low', 'lower', 'lowest', 'low', 'newer', 'wider'].map(w => w.split('')), last = '', dict = new Set(W.flat()); const start = dict.size;
    for (let s = 0; s < v.k; s++) { const c = new Map(); W.forEach(w => w.forEach((q, i) => { if (i) { const t = w[i - 1] + '|' + q; c.set(t, (c.get(t) || 0) + 1); } })); if (!c.size) break; const [t, m] = [...c].sort((a, b) => b[1] - a[1])[0], [a, b] = t.split('|'); last = '“' + a + '” + “' + b + '” ' + (m > 1 ? '(seen ' + m + ' times)' : '(seen only once, so it hardly pays)'); dict.add(a + b); W = W.map(w => { const o = []; for (let i = 0; i < w.length; i++) { if (w[i] === a && w[i + 1] === b) { o.push(a + b); i++; } else o.push(w[i]); } return o; }); }
    const C = [K.BLUE, K.GREEN, K.ORANGE, K.PURPLE]; W.forEach((w, i) => { let x = 12 + (i % 3) * 200; const y = 14 + Math.floor(i / 3) * 66; w.forEach((t, j) => { const z = 14 + t.length * 11; g.px.rect(x, y, z, 34, C[(t.charCodeAt(0) + t.length) % 4], t, 0.3); g.px.text(x + z / 2, y + 22, t, 'middle', true); x += z + 4; }); });
    return [W.flat().length + ' tokens, vocabulary of ' + dict.size, v.k ? 'Last merge: ' + last + '. Each merge adds one entry to the vocabulary and shortens the text.' : 'Every letter is its own token: a vocabulary of ' + start + '. Press on.'];
  } });
K.fig('window', { h: 150, label: 'Inputs and targets', s: [['a', 'Start', 0, 5, 1, 0], ['T', 'Window length', 2, 6, 1, 4]],
  draw(v, g) {
    const W = ['The', 'cat', 'sat', 'on', 'the', 'warm', 'mat', 'and', 'slept', 'long', 'today', '.'], z = 48; g.px.text(6, 16, 'input', 'start', true); g.px.text(6, 96, 'target', 'start', true);
    g.cells([W], 12, 24, z, { op: (q, i, j) => (j >= v.a && j < v.a + v.T ? 0.45 : 0.05), max: 1, text: q => q, fs: 12.5 }); g.cells([W], 12, 104, z - 4 + 4, { op: (q, i, j) => (j > v.a && j <= v.a + v.T ? 0.45 : 0.05), color: () => K.ORANGE, max: 1, text: q => q, fs: 12.5 });
    const L = Array.from({ length: v.T }, (_, i) => W.slice(v.a, v.a + i + 1).join(' ') + ' → ' + W[v.a + i + 1]);
    return [v.T + ' training examples from one window', L.join('<br>')];
  } });
K.fig('kvsize', { h: 240, label: 'Four ways to keep keys and values', s: [['h', 'Query heads', 8, 128, 8, 32], ['g', 'KV heads in grouped attention', 1, 16, 1, 8], ['c', 'Latent record', 64, 1024, 64, 512]],
  draw(v, g) {
    const B = [['every head', 2 * v.h * 128], ['grouped', 2 * Math.min(v.g, v.h) * 128], ['one KV head', 256], ['latent', v.c + 64]], m = B[0][1]; g.axes({ x: [0.4, 4.6], y: [0, m * 1.12], pad: [56, 16, 30, 34], yt: [0, m / 2, m], yl: 'numbers per token and layer' }); B.forEach(([t, y], i) => { g.bar(i + 1, y, i ? K.BLUE : K.ORANGE, 0.55, t + ': ' + y); g.text(i + 1, y + m * 0.03, String(y), 'middle', true); g.text(i + 1, -m * 0.1, t); });
    return ['Grouped: ' + fmt(m / B[1][1], 1) + '× smaller. Latent: ' + fmt(m / B[3][1], 1) + '× smaller', 'Head width 128 and a position key of 64 in the latent version. The latent size does not grow with the number of heads. That is its trick.'];
  } });
K.fig('qerr', { h: 250, label: 'Rounding weights to a few bits', s: [['b', 'Bits', 2, 8, 1, 4], ['o', 'One outlier weight', 1, 8, 0.5, 1]],
  draw(v, g) {
    const X = [-0.9, -0.62, -0.35, -0.12, 0.08, 0.27, 0.44, 0.71, 0.93], m = Math.max(1, v.o), S = m / (2 ** (v.b - 1) - 1), q = x => Math.round(x / S) * S, E = X.map(x => q(x) - x); g.axes({ x: [-1.1, 1.1], y: [0, 3], xt: [-1, -0.5, 0, 0.5, 1], xl: 'weight' }); for (let k = -Math.floor(1.1 / S); k * S <= 1.1; k++) if (S > 0.006) g.line(k * S, 0.3, k * S, 1.1, K.SOFT, 1.2); X.forEach(x => { g.line(x, 2, q(x), 0.7, K.MUTED, 1); g.dot(x, 2, K.BLUE, 6, 'true ' + fmt(x)); g.dot(q(x), 0.7, K.ORANGE, 6, 'stored as ' + fmt(q(x), 3)); }); g.legend([['true weight', K.BLUE], ['after rounding', K.ORANGE]], 14, 380);
    return ['Step ' + fmt(S, 3) + ', typical error ' + fmt(Math.sqrt(K.dot(E, E) / X.length), 3), v.o > 1 ? 'One large weight stretches the scale for the whole group, so all others are rounded more coarsely. That is why real schemes use small groups.' : 'Each bit less doubles the step. Now raise the outlier.'];
  } });
K.order('pretrain', ['Remove duplicates and set aside validation documents', 'Train the tokenizer and turn documents into token IDs', 'Overfit one tiny batch to prove the loop can learn', 'Forward pass and loss on real targets only', 'Backward pass, clip the gradient, optimizer step', 'Evaluate on the validation documents and save a checkpoint', 'Resume from the checkpoint once, to prove that it works']);
K.sort('bucket', ['weights', 'KV cache', 'needed for training only'], [
  ['Expert matrices that are not used by this token', 0, 'They still have to be stored.'], ['Keys of the tokens already read', 1, 'They grow with the length of the text.'], ['Momentum of the optimizer', 2, 'Not needed to write text.'], ['Embedding table', 0, 'One row per token of the vocabulary.'], ['Gradients', 2, 'Only while learning.'], ['A latent record per old token', 1, 'It replaces keys and values.'], ['Saved layer outputs for the backward pass', 2, 'Inference has no backward pass.']
]);
ADD('c1-l2', 'end', ['viz', 'bpe', R`Raise the number of merges and watch pieces of words appear.`]);
ADD('c1-l3', 'end', ['viz', 'window', R`One window gives several training examples at once.`]);
ADD('c2-l5', 'end', ['viz', 'k_chain', R`The same idea on a tiny model, step by step.`]);
ADD('c4-l1', 'end', ['viz', 'kvsize', R`Raise the number of heads. Which bars grow?`]);
ADD('c6-l2', 'last', ['h', 'Which memory bucket?'], ['viz', 'bucket', '']);
ADD('c6-l3', 'last', ['h', 'Put a pretraining run in order'], ['viz', 'pretrain', '']);
ADD('c6-l7', 'end', ['viz', 'qerr', R`Fewer bits, then one outlier.`]);
}
