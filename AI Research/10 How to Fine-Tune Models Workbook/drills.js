// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum, softmax } = K;
const sig = z => 1 / (1 + Math.exp(-z));

D('c1-l10', 1, 'When does it pay?', r => {
  const f = 100 * r.i(2, 60), a = r.d(0.5, 5, 1), b = Math.round(a * r.pick([0.2, 0.25, 0.4, 0.5]) * 100) / 100, v = f / ((a - b) / 1000);
  return { q: R`Fine-tuning costs $${f}$ dollars once. The cost per $1000$ requests falls from $${a}$ to $${b}$ dollars. After how many thousand requests is the money back? Round to 2 decimals.`, a: v / 1000, l: 'thousand', hint: 'One-time cost divided by what you save each time.', sol: R`You save $${n(a - b)}$ dollars per thousand. $${f}/${n(a - b)} = ${n(v / 1000)}$ thousand requests.`, miss: [[f / a, 'Divide by the saving, not by the old price.']] };
});
D('c2-l2', 1, 'Loss of an answer', r => {
  const P = [r.pick([0.9, 0.8, 0.7, 0.95]), r.pick([0.5, 0.4, 0.6, 0.3]), r.pick([0.2, 0.1, 0.25, 0.05])], q = r.sh(P), v = -sum(q.map(Math.log)) / 3;
  return { q: R`The model gives the three correct tokens of an answer the probabilities $${q.join(', ')}$. What is the average loss? Round to 2 decimals.`, a: v, hint: 'Minus the natural logarithm of each, then the average.', sol: R`$${q.map(x => n(-Math.log(x))).join(' + ')} = ${n(3 * v)}$, divided by $3$: $${n(v)}$. The least likely token contributes most.`, miss: [[3 * v, 'Divide by the number of tokens.'], [-Math.log(sum(q) / 3), 'Take the logarithms first, then the average.']] };
});
D('c2-l3', 2, 'Gradient at the scores', r => {
  const P = r.sh(r.pick([[0.7, 0.2, 0.1], [0.5, 0.3, 0.2], [0.1, 0.1, 0.8], [0.25, 0.25, 0.5], [0.6, 0.3, 0.1]])), k = r.i(0, 2), g = P.map((x, i) => x - (i === k ? 1 : 0));
  return { q: R`Probabilities $${P.join(', ')}$, correct token: number $${k + 1}$. What is the gradient of the loss for the three scores?`, a: g, l: ['z₁', 'z₂', 'z₃'], hint: 'Prediction minus target.', sol: R`$${ang(g)}$.`, miss: [[g.map(x => -x), 'Prediction minus target, not the reverse.']] };
});
D('c3-l4', 1, 'Size of a LoRA adapter', r => {
  const d = r.pick([768, 1024, 2048, 4096]), k = r.pick([4, 8, 16, 32]), L = r.pick([12, 24, 32]), m = r.pick([2, 4]), v = 2 * d * k * m * L / 1e6;
  return { q: R`You put LoRA of rank $${k}$ on $${m}$ square matrices of size $${d}\times${d}$ in each of $${L}$ layers. How many million numbers are trained? Round to 2 decimals.`, a: v, l: 'million', hint: 'Two thin matrices per adapted matrix.', sol: R`$${k}\cdot(${d} + ${d})\cdot${m}\cdot${L} = ${n(v * 1e6)}$, so $${n(v)}$ million.`, miss: [[v / 2, 'There are two matrices, A and B.']] };
});
D('c3-l7', 2, 'The scale of LoRA', r => {
  const k = r.pick([4, 8, 16, 32, 64]), a = r.pick([8, 16, 32, 64]), w = r.nz(-5, 6), u = r.nz(-4, 4) / 2;
  return { q: R`Rank $r = ${k}$, $\alpha = ${a}$. For one entry, the frozen weight is $${w}$ and the entry of $BA$ is $${u}$. What is the entry of the merged weight?`, a: w + a / k * u, hint: R`$W + \tfrac{\alpha}{r}BA$.`, sol: R`$${w} + \tfrac{${a}}{${k}}\cdot${p(u)} = ${n(w + a / k * u)}$.`, miss: [[w + u, 'Multiply by the scale first.'], [w + k / a * u, R`The scale is $\alpha/r$, not $r/\alpha$.`]] };
});
D('c4-l2', 2, 'Quantize a weight', r => {
  const M = r.pick([0.7, 1.4, 2.1, 0.35, 2.8]), S = M / 7, x = Math.round((r.u() * 2 - 1) * M * 100) / 100, q = Math.round(x / S); if (!q || Math.abs(Math.abs(x / S % 1) - 0.5) < 0.05) return null;
  return { q: R`The largest weight in a block is $${M}$, and the levels run from $-7$ to $7$. Quantize $${n(x)}$: which level, and which value comes back? Round to 2 decimals.`, a: [q, q * S], l: ['level', 'value'], hint: 'The scale is the largest weight divided by 7.', sol: R`Scale $${n(S)}$. $${n(x)}/${n(S)} = ${n(x / S)}$, so level $${q}$ and value $${n(q * S)}$. Error $${n(Math.abs(q * S - x))}$.` };
});
D('c4-l6', 2, 'Will it fit?', r => {
  const m = r.pick([3, 7, 8, 13, 14, 32]), b = r.pick([0.56, 2, 1]), t = r.pick([10, 20, 40, 80]), a = r.i(1, 6), o = 2, v = m * b + t * 16 / 1000 + a + o;
  return { q: R`A model with $${m}$ billion weights uses $${b}$ bytes per weight. $${t}$ million numbers are trained at $16$ bytes each. Activations need $${a}$ GB and overhead $${o}$ GB. How many GB in total? Round to 2 decimals.`, a: v, l: 'GB', hint: 'Four parts. A billion bytes is one GB, a million is a thousandth of that.', sol: R`$${n(m * b)} + ${n(t * 16 / 1000)} + ${a} + ${o} = ${n(v)}$ GB. ${v < 23 ? 'That fits on a 24 GB card.' : 'That does not fit safely on a 24 GB card.'}` };
});
D('c6-l2', 1, 'How many updates?', r => {
  const N = 100 * r.i(3, 120), b = r.pick([1, 2, 4, 8]), a = r.pick([1, 2, 4, 8, 16]), e = r.i(1, 5), v = Math.ceil(N / (a * b)) * e;
  return { q: R`$${N}$ examples, micro-batches of $${b}$, $${a}$ accumulation steps, $${e}$ epochs. How many optimizer updates are that? (The last, smaller batch of an epoch counts as one update.)`, a: v, hint: 'How many examples go into one update?', sol: R`$${b}\cdot${a} = ${a * b}$ examples per update. $\lceil ${N}/${a * b}\rceil = ${Math.ceil(N / (a * b))}$ per epoch, times $${e}$: $${v}$.`, miss: [[Math.ceil(N / b) * e, 'Those are micro-batches. Several of them make one update.']] };
});
D('c6-l6', 2, 'Learning rate at a step', r => {
  const pk = r.pick([1, 2, 3, 5]), W = 100, T = 100 + 100 * r.pick([4, 9, 19]), up = r.u() < 0.4, k = up ? r.pick([10, 20, 25, 50, 75]) : W + (T - W) * r.pick([0.25, 0.5, 0.75, 1 / 5]), v = up ? pk * k / W : pk / 2 * (1 + Math.cos(Math.PI * (k - W) / (T - W))); if (v < 0.03) return null;
  return { q: R`Peak learning rate $${pk}\cdot10^{-4}$, warm-up $${W}$ steps, $${T}$ steps in total, then cosine decay to $0$. What is the learning rate at step $${n(k)}$, in units of $10^{-4}$? Round to 2 decimals.`, a: v, l: '× 10⁻⁴', hint: up ? 'You are still in the warm-up.' : 'Which share of the way from warm-up to the end is done? Put that share times π into the cosine.', sol: up ? R`$${pk}\cdot${n(k)}/${W} = ${n(v)}$.` : R`Share $(${n(k)} - ${W})/(${T} - ${W}) = ${n((k - W) / (T - W))}$. $\tfrac{${pk}}{2}(1 + \cos(${n((k - W) / (T - W))}\pi)) = ${n(v)}$.` };
});
D('c6-l8', 2, 'Clip a gradient', r => {
  const [x, y, z] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [0.3, 0.4, 0.5], [1.5, 2, 2.5], [2, 1.5, 2.5], [8, 6, 10]]), a = x * r.sh([1, -1])[0], b = y * r.sh([1, -1])[0], c = z, m = r.pick([0.5, 1, 2]), k = Math.min(1, m / c);
  return { q: R`The whole gradient is $${ang([a, b])}$. Clip it to a maximum norm of $${m}$. What remains? Round to 2 decimals.`, a: [a * k, b * k], hint: 'Is it longer than allowed? Then shrink it by one common factor.', sol: R`Norm $${c}$. ${c > m ? R`Multiply by $${m}/${c} = ${n(k, 4)}$: $${ang([a * k, b * k])}$.` : 'Already short enough, nothing changes.'}`, miss: [[[Math.sign(a) * Math.min(Math.abs(a), m), Math.sign(b) * Math.min(Math.abs(b), m)], 'Do not cut each number on its own. That changes the direction.']] };
});
D('c7-l4', 3, 'DPO by hand', r => {
  const v = [r.d(-20, -5, 1), r.d(-20, -5, 1)], d = [r.d(-1, 3, 1), r.d(-3, 1, 1)], b = r.pick([0.1, 0.2, 0.5]), m = d[0] - d[1], L = -Math.log(sig(b * m)); if (Math.abs(m) < 0.3) return null;
  return { q: R`Log-probabilities. Chosen answer: new model $${n(v[0] + d[0])}$, reference $${v[0]}$. Rejected answer: new model $${n(v[1] + d[1])}$, reference $${v[1]}$. With $\beta = ${b}$, give the margin and the DPO loss. Round to 2 decimals.`, a: [m, L], l: ['margin', 'loss'], hint: 'Change of the chosen one minus change of the rejected one.', sol: R`Margin $${p(d[0])} - ${p(d[1])} = ${n(m)}$. Loss $-\ln\sigma(${n(b * m)}) = ${n(L)}$. At margin $0$ it would be $0.69$.`, miss: [[[v[0] + d[0] - v[1] - d[1], -Math.log(sig(b * (v[0] + d[0] - v[1] - d[1])))], 'Compare with the reference model first.']] };
});
D('c8-l5', 1, 'Precision, recall and F1', r => {
  const [t, f, m] = [r.i(5, 60), r.i(1, 40), r.i(1, 40)], P = t / (t + f), Q = t / (t + m);
  return { q: R`$${t}$ cases were found correctly, $${f}$ were false alarms and $${m}$ were missed. Give precision, recall and $F_1$. Round to 2 decimals.`, a: [P, Q, 2 * t / (2 * t + f + m)], l: ['precision', 'recall', 'F1'], hint: 'Precision divides by all alarms, recall by all real cases.', sol: R`$${t}/${t + f} = ${n(P)}$, $${t}/${t + m} = ${n(Q)}$, $F_1 = ${2 * t}/${2 * t + f + m} = ${n(2 * t / (2 * t + f + m))}$.`, miss: [[[Q, P, 2 * t / (2 * t + f + m)], 'You swapped precision and recall.']] };
});
D('c8-l7', 2, 'Wilson interval', r => {
  const N = r.pick([20, 50, 100, 200, 500]), k = Math.round(N * r.pick([0.6, 0.7, 0.8, 0.85, 0.9, 0.95])), q = k / N, z = 1.96, d = 1 + z * z / N, c = q + z * z / (2 * N), h = z * Math.sqrt(q * (1 - q) / N + z * z / (4 * N * N));
  return { q: R`$${k}$ of $${N}$ answers are correct. Give the 95% Wilson interval, in percent. Round to 2 decimals.`, a: [100 * (c - h) / d, 100 * (c + h) / d], l: ['lower %', 'upper %'], hint: R`Centre $\hat p + z^2/2n$, divided by $1 + z^2/n$, with $z = 1.96$.`, sol: R`$\hat p = ${n(q)}$. Top: $${n(c, 4)} \pm ${n(h, 4)}$. Bottom: $${n(d, 4)}$. Interval $${n(100 * (c - h) / d)}\%$ to $${n(100 * (c + h) / d)}\%$.` };
});
D('c9-l4', 1, 'How long does the user wait?', r => {
  const t = 50 * r.i(2, 30), k = r.pick([5, 10, 20, 25, 40]), N = 10 * r.i(3, 80), v = (t + (N - 1) * k) / 1000;
  return { q: R`Time to first token $${t}$ ms, then $${k}$ ms per further token. How many seconds does an answer of $${N}$ tokens take? Round to 2 decimals.`, a: v, l: 's', hint: 'The first token is already paid for.', sol: R`$${t} + ${N - 1}\cdot${k} = ${t + (N - 1) * k}$ ms $= ${n(v)}$ s.` };
});
}
