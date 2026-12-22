// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, dot, ang, sum, softmax } = K;

D('c1-l3', 1, 'Scores for one query', r => {
  const q = r.vec(2, -3, 4), k = r.mat(3, 2, -3, 4), v = k.map(x => dot(q, x));
  return { q: R`Query $${ang(q)}$. Keys $${k.map(ang).join(', ')}$. Give the three raw scores.`, a: v, l: ['key 1', 'key 2', 'key 3'], hint: 'One dot product per key.', sol: R`$${v.join(', ')}$. The largest score marks the key that fits best.` };
});
D('c1-l6', 2, 'Mix the values', r => {
  const w = r.sh(r.pick([[0.5, 0.3, 0.2], [0.7, 0.2, 0.1], [0.6, 0.3, 0.1], [0.25, 0.25, 0.5], [0.8, 0.1, 0.1]])), V = r.mat(3, 2, -5, 9), o = [0, 1].map(j => sum(w.map((x, i) => x * V[i][j])));
  return { q: R`Weights $${w.join(', ')}$, value vectors $${V.map(ang).join(', ')}$. What does attention return?`, a: o, hint: 'Weighted average, entry by entry.', sol: R`First entry $${w.map((x, i) => x + '\\cdot' + p(V[i][0])).join(' + ')} = ${n(o[0])}$, second $${n(o[1])}$.` };
});
D('c1-l5', 2, 'Softmax of scaled scores', r => {
  const d = r.pick([4, 16, 64]), g = r.i(1, 12), v = 1 / (1 + Math.exp(-g / Math.sqrt(d))), b = r.i(-3, 5);
  return { q: R`Two keys have raw scores $${b + g}$ and $${b}$. The key width is $${d}$. What weight does the first one get after scaling and softmax? Round to 2 decimals.`, a: v, hint: 'Scale first. With two options only the gap matters.', sol: R`Gap $${g}/\sqrt{${d}} = ${n(g / Math.sqrt(d))}$. $1/(1 + e^{-${n(g / Math.sqrt(d))}}) = ${n(v)}$.`, miss: [[1 / (1 + Math.exp(-g)), R`Divide by $\sqrt{${d}}$ first.`]] };
});
D('c2-l5', 2, 'Weights after the causal mask', r => {
  const z = r.vec(4, -1, 3), t = r.i(1, 3), q = softmax(z.slice(0, t)), a = Array.from({ length: 4 }, (_, i) => q[i] || 0); if (t < 2) return null;
  return { q: R`In a causal model, token $${t}$ has the scores $${z.join(', ')}$ for tokens $1$ to $4$. Give its attention weight on token $1$ and on token $4$. Round to 2 decimals.`, a: [a[0], 0], l: ['token 1', 'token 4'], hint: R`Token $${t}$ may look at tokens $1$ to $${t}$ only.`, sol: R`Later scores become $-\infty$. Softmax over $${z.slice(0, t).join(', ')}$ gives $${q.map(x => n(x)).join(', ')}$. Token 4 gets $0$.`, miss: [[[softmax(z)[0], softmax(z)[3]], 'You included the future tokens.']] };
});
D('c3-l2', 1, 'Width of a head', r => {
  const h = r.pick([4, 6, 8, 12, 16, 32]), k = r.pick([32, 48, 64, 128]);
  return { q: R`A model has width $${h * k}$ and $${h}$ heads. How wide is each head, and by which number are its scores divided? Round to 2 decimals.`, a: [k, Math.sqrt(k)], l: ['head width', 'divided by'], hint: 'The heads share the width. The scale uses the width of one head.', sol: R`$${h * k}/${h} = ${k}$, and $\sqrt{${k}} = ${n(Math.sqrt(k))}$.`, miss: [[[k, Math.sqrt(h * k)], 'Use the width of one head under the root.']] };
});
D('c3-l9', 2, 'Grouped-query attention', r => {
  const g = r.pick([1, 2, 4, 8]), m = r.pick([2, 4, 8]), h = g * m, k = r.pick([64, 128]);
  return { q: R`A model has $${h}$ query heads and $${g}$ key-value heads, each of width $${k}$. How many numbers does the cache store per token and layer, and how many times smaller is that than with one KV head per query head?`, a: [2 * g * k, m], l: ['numbers', 'times smaller'], hint: 'The cache holds keys and values only.', sol: R`$2\cdot${g}\cdot${k} = ${2 * g * k}$. Saving: $${h}/${g} = ${m}$.`, miss: [[[g * k, m], 'Keys and values: count both.']] };
});
D('c4-l7', 2, 'Parameters of a block', r => {
  const d = r.pick([128, 256, 384, 512, 768, 1024, 2048, 4096]), L = r.pick([4, 6, 12, 24, 32]), v = 12 * d * d * L / 1e6;
  return { q: R`Estimate the parameters of $${L}$ standard transformer blocks of width $${d}$, in millions. Use the $12d^2$ rule and round to 2 decimals.`, a: v, l: 'million', hint: 'Attention has four matrices of size d by d, the feed-forward part eight.', sol: R`$12\cdot${d}^2\cdot${L} = ${n(v)}$ million.`, miss: [[v / L, 'That is one block. Multiply by the number of blocks.']] };
});
D('c5-l7', 1, 'Loss and perplexity', r => {
  const k = r.i(0, 1), L = r.d(0.5, 6, 1), P = r.i(2, 200);
  return k ? { q: R`The average loss is $${L}$ nats per token. What is the perplexity? Round to 2 decimals.`, a: Math.exp(L), hint: 'Raise e to the loss.', sol: R`$e^{${L}} = ${n(Math.exp(L))}$: as unsure as a fair choice between that many tokens.` } : { q: R`A model has perplexity $${P}$. What is its loss per token, in nats? Round to 2 decimals.`, a: Math.log(P), hint: 'Undo the exponential.', sol: R`$\ln ${P} = ${n(Math.log(P))}$.`, miss: [[Math.log2(P), 'That is in bits.']] };
});
D('c5-l4', 2, 'Cross-entropy from logits', r => {
  const z = r.vec(3, -1, 4), k = r.i(0, 2), v = -Math.log(softmax(z)[k]);
  return { q: R`The logits are $${z.join(', ')}$ and the next token is number $${k + 1}$. What is the loss? Round to 2 decimals.`, a: v, hint: 'Softmax, pick the right entry, minus the logarithm.', sol: R`Probability $${n(softmax(z)[k], 4)}$, loss $-\ln ${n(softmax(z)[k], 4)} = ${n(v)}$.` };
});
D('c5-l10', 3, 'Training compute', r => {
  const N = r.pick([0.1, 1, 3, 7, 13, 70]), Dn = r.pick([20, 100, 300, 1000, 2000]), v = 6 * N * Dn / 1000;
  return { q: R`You train a model with $${N}$ billion parameters on $${Dn}$ billion tokens. Estimate the compute in units of $10^{21}$ FLOP. Round to 2 decimals.`, a: v, l: '× 10²¹', hint: R`$6ND$.`, sol: R`$6\cdot${N}\cdot10^9\cdot${Dn}\cdot10^9 = ${n(v)}\cdot10^{21}$. The balanced rule of thumb would use $20\cdot${N} = ${n(20 * N)}$ billion tokens.` };
});
D('c6-l5', 2, 'Size of the top-p set', r => {
  const P = r.pick([[0.4, 0.25, 0.15, 0.1, 0.06, 0.04], [0.6, 0.2, 0.1, 0.05, 0.03, 0.02], [0.3, 0.25, 0.2, 0.12, 0.08, 0.05], [0.5, 0.2, 0.15, 0.1, 0.03, 0.02]]), t = r.pick([0.5, 0.7, 0.75, 0.8, 0.9, 0.95]); let c = 0, k = 0; while (c < t - 1e-9) c += P[k++];
  return { q: R`Token probabilities: $${P.join(', ')}$. With top-p $= ${t}$, how many tokens stay, and what is the new probability of the first? Round to 2 decimals.`, a: [k, P[0] / c], l: ['tokens', 'first'], hint: 'Add from the top until you reach p. Then divide by that sum.', sol: R`The first $${k}$ add up to $${n(c)}$. New first probability $${P[0]}/${n(c)} = ${n(P[0] / c)}$.` };
});
D('c6-l6', 2, 'Size of the KV cache', r => {
  const L = r.pick([12, 24, 32, 40, 80]), g = r.pick([1, 4, 8, 12, 16, 32]), k = r.pick([64, 128]), T = 1000 * r.pick([1, 2, 4, 8, 32, 128]), v = 2 * L * g * k * T * 2 / 1e9;
  return { q: R`$${L}$ layers, $${g}$ KV heads of width $${k}$, $${T}$ tokens, $2$ bytes per number. How many GB does the cache need? Use $10^9$ bytes and round to 2 decimals.`, a: v, l: 'GB', hint: 'Two (keys and values) × layers × heads × width × tokens × bytes.', sol: R`$2\cdot${L}\cdot${g}\cdot${k}\cdot${T}\cdot2$ bytes $= ${n(v)}$ GB.`, miss: [[v / 2, 'Count keys and values.']] };
});
D('c6-l10', 3, 'Speculative decoding', r => {
  const a = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), k = r.i(2, 6), v = (1 - a ** (k + 1)) / (1 - a);
  return { q: R`A draft model proposes $${k}$ tokens, and each is accepted with probability $${a}$, independently, until the first refusal. How many tokens do you gain on average per pass of the big model? Round to 2 decimals.`, a: v, hint: R`One token always comes from the big model itself: $1 + a + a^2 + \dots$`, sol: R`$1 + ${a} + \dots + ${a}^{${k}} = ${n(v)}$.`, miss: [[a * k, 'After a refusal the later drafts are lost. And one token always comes free.'], [v - 1, 'The big model adds one token of its own in every pass.']] };
});
}
