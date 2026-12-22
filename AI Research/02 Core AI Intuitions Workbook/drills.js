// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum, softmax } = K;
const nrm = v => Math.sqrt(dot(v, v));

D('c1-l2', 1, 'Dot product as a score', r => {
  const q = r.vec(3, -3, 4), A = r.vec(3, -3, 4), B = r.vec(3, -3, 4), a = dot(q, A), b = dot(q, B); if (a === b) return null;
  return { q: R`Query $${ang(q)}$, items $A = ${ang(A)}$ and $B = ${ang(B)}$. Give both scores.`, a: [a, b], l: ['A', 'B'], hint: 'One dot product each.', sol: R`$\mathbf q\cdot A = ${a}$ and $\mathbf q\cdot B = ${b}$, so item ${a > b ? 'A' : 'B'} matches better.` };
});
D('c1-l4', 1, 'Cosine similarity', r => {
  const a = r.vec(3, -3, 5), b = r.vec(3, -3, 5), k = nrm(a) * nrm(b); if (!k) return null; const v = dot(a, b) / k;
  return { q: R`Find the cosine similarity of $${ang(a)}$ and $${ang(b)}$. Round to 2 decimals.`, a: v, hint: 'Dot product divided by both lengths.', sol: R`$${dot(a, b)}/(${n(nrm(a))}\cdot${n(nrm(b))}) = ${n(v)}$.`, miss: [[dot(a, b), 'Divide by the two lengths.']] };
});
D('c1-l6', 2, 'From cosine to distance', r => {
  const c = r.pick([-0.5, -0.2, 0, 0.1, 0.25, 0.3, 0.5, 0.6, 0.75, 0.8, 0.9, 0.95]), v = Math.sqrt(2 - 2 * c);
  return { q: R`Two vectors of length $1$ have cosine similarity $${c}$. How far apart are they? Round to 2 decimals.`, a: v, hint: R`Multiply out $\|\mathbf a - \mathbf b\|^2$.`, sol: R`$\sqrt{2 - 2\cdot${p(c)}} = ${n(v)}$.`, miss: [[2 - 2 * c, 'That is the squared distance.'], [1 - c, 'That is called cosine distance. The question asks for the straight-line distance.']] };
});
D('c1-l8', 2, 'Scaled score', r => {
  const d = r.pick([16, 64, 256, 512, 1024, 4, 100]), x = r.i(-60, 90); if (!x) return null;
  return { q: R`A query and a key of width $${d}$ have dot product $${x}$. What is the scaled attention score? Round to 2 decimals.`, a: x / Math.sqrt(d), hint: 'Divide by the root of the width.', sol: R`$${x}/\sqrt{${d}} = ${n(x / Math.sqrt(d))}$.`, miss: [[x / d, 'Divide by the square root of the width.']] };
});
D('c2-l2', 1, 'Softmax by hand', r => {
  const z = r.vec(3, -1, 3); if (new Set(z).size < 2) return null; const q = softmax(z);
  return { q: R`Turn the scores $${z.join(', ')}$ into probabilities. Round to 2 decimals.`, a: q, l: ['first', 'second', 'third'], hint: R`Raise $e$ to each score, then divide by the total.`, sol: R`$e^z$: $${z.map(x => n(Math.exp(x))).join(', ')}$, total $${n(sum(z.map(Math.exp)))}$. Probabilities $${q.map(x => n(x)).join(', ')}$.` };
});
D('c2-l3', 2, 'What a score gap means', r => {
  const a = r.d(-2, 4), d = r.pick([0.5, 1, 1.5, 2, 3]), v = Math.exp(d);
  return { q: R`Option A has score $${n(a + d)}$ and option B has $${a}$. How many times more likely is A than B after softmax? Round to 2 decimals.`, a: v, hint: 'The total cancels when you divide two probabilities.', sol: R`$e^{${n(a + d)} - ${p(a)}} = e^{${d}} = ${n(v)}$. Other options and a common shift do not matter.`, miss: [[d, 'Raise e to the gap.'], [(a + d) / a, 'Softmax cares about the difference of scores, not their ratio.']] };
});
D('c2-l5', 2, 'Temperature', r => {
  const z = [r.i(1, 4), 0], T = r.pick([0.5, 0.25, 2, 4, 1]), v = softmax(z, T)[0];
  return { q: R`Two scores: $${z[0]}$ and $0$. With temperature $${T}$, what is the probability of the first? Round to 2 decimals.`, a: v, hint: 'Divide the scores by the temperature first.', sol: R`Gap $${z[0]}/${T} = ${n(z[0] / T)}$. $1/(1 + e^{-${n(z[0] / T)}}) = ${n(v)}$.`, miss: [[softmax([z[0] * T, 0])[0], 'Divide by the temperature, do not multiply.']] };
});
D('c2-l8', 2, 'Gradient at the logits', r => {
  const P = r.sh(r.pick([[0.7, 0.2, 0.1], [0.5, 0.3, 0.2], [0.1, 0.1, 0.8], [0.25, 0.25, 0.5], [0.6, 0.3, 0.1]])), k = r.i(0, 2), g = P.map((x, i) => x - (i === k ? 1 : 0));
  return { q: R`Probabilities $${P.join(', ')}$, correct answer: number $${k + 1}$. Give the gradient for the three logits.`, a: g, l: ['z₁', 'z₂', 'z₃'], hint: 'p minus y.', sol: R`$${ang(g)}$. Only the correct logit is pushed up (its gradient is negative).`, miss: [[g.map(x => -x), 'Prediction minus target.']] };
});
D('c3-l2', 1, 'Broadcast two shapes', r => {
  const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9); if (new Set([a, b, c]).size < 3) return null; const k = r.i(0, 3), S = [[[a, 1, c], [b, 1]], [[a, b, c], [c]], [[b, 1], [1, c]], [[a, b, 1], [c]]][k], o = [[a, b, c], [a, b, c], [b, c], [a, b, c]][k], f = q => '(' + q.join(', ') + (q.length === 1 ? ',' : '') + ')', bad = [[a, 1, c], [a, b, 1], [a, b, c]][k % 3];
  const opts = [[f(o), 1, 'Line the shapes up from the right. A 1 stretches to the other size.'], ['It raises an error', 0, 'Every pair of sizes is equal or contains a 1, so it works.'], [f(o.slice().reverse()), 0, 'Sizes keep their positions, counted from the right.'], [f(o.map((x, i) => (i === o.length - 1 ? 1 : x))), 0, 'A size 1 is stretched, it does not survive next to a bigger size.']];
  if (new Set(opts.map(q => q[0])).size < 4) return null;
  return { q: `What shape do you get when you add arrays of shape <code>${f(S[0])}</code> and <code>${f(S[1])}</code>?`, o: opts, hint: 'Write the shapes under each other, aligned on the right.', sol: `The result is <code>${f(o)}</code>.` };
});
D('c3-l7', 2, 'Memory of an all-pairs grid', r => {
  const a = 1000 * r.i(1, 20), b = 1000 * r.i(1, 20), k = r.pick([2, 4, 8]), v = a * b * k / 1e9;
  return { q: R`You subtract every one of $${a}$ numbers from every one of $${b}$ numbers. Each result takes $${k}$ bytes. How many GB does the result need? Use $1\text{ GB} = 10^9$ bytes and round to 2 decimals.`, a: v, l: 'GB', hint: 'The grid really exists in memory, even though the inputs are small.', sol: R`$${a}\cdot${b}\cdot${k} = ${n(a * b * k)}$ bytes $= ${n(v)}$ GB.` };
});
D('c4-l1', 1, 'L1 and L2', r => {
  const v = r.vec(4, -5, 6), a = sum(v.map(Math.abs)), b = nrm(v); if (!a) return null;
  return { q: R`Find the L1 norm and the L2 norm of $${ang(v)}$. Round to 2 decimals.`, a: [a, b], l: ['L1', 'L2'], hint: 'Sum of sizes. Root of the sum of squares.', sol: R`L1: $${a}$. L2: $\sqrt{${dot(v, v)}} = ${n(b)}$.`, miss: [[[Math.abs(sum(v)), b], 'Drop the minus signs before adding.'], [[a, b * b], 'Take the root for L2.']] };
});
D('c4-l6', 3, 'Soft threshold', r => {
  const w = r.d(-3, 3, 1), t = r.pick([0.5, 1, 0.2, 0.8]), v = Math.sign(w) * Math.max(0, Math.abs(w) - t);
  return { q: R`The best weight without a penalty is $${w}$. Minimise $\tfrac12(x - ${p(w)})^2 + ${t}|x|$. What is $x$?`, a: v, l: 'x =', hint: 'L1 moves every weight towards zero by the same amount and stops at zero.', sol: Math.abs(w) <= t ? R`$|${w}| \le ${t}$, so the weight becomes exactly $0$.` : R`Move $${w}$ towards zero by $${t}$: $${n(v)}$.`, miss: [[w / (1 + t), 'That is what the squared penalty L2 would give.'], [w - t * Math.sign(w), 'It stops at zero. It never changes sign.']] };
});
D('c4-l7', 2, 'Which constant is best?', r => {
  const v = [r.i(1, 5), r.i(6, 9), r.i(10, 14), r.i(15, 20), r.i(40, 200)];
  return { q: R`Predict one constant for the targets $${r.sh(v).join(', ')}$. Which constant is best for the MAE, and which for the MSE?`, a: [v[2], sum(v) / 5], l: ['MAE', 'MSE'], hint: 'One is the middle value, the other the average.', sol: R`MAE: the median, $${v[2]}$. MSE: the mean, $${n(sum(v) / 5)}$. The outlier pulls only the mean.`, miss: [[[sum(v) / 5, v[2]], 'You swapped the two.']] };
});
D('c4-l8', 2, 'Clip a gradient', r => {
  const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [0.6, 0.8, 1], [1.5, 2, 2.5]]), m = r.pick([1, 2, 0.5]), k = Math.min(1, m / c);
  return { q: R`Clip the gradient $${ang([a, b])}$ to a maximum norm of $${m}$. Round to 2 decimals.`, a: [a * k, b * k], hint: 'Is it longer than allowed? Then shrink the whole vector by one factor.', sol: R`Norm $${c}$. ${c > m ? R`Factor $${m}/${c} = ${n(k, 4)}$, so you get $${ang([a * k, b * k])}$. The direction stays.` : R`Not longer than $${m}$, so it stays $${ang([a, b])}$.`}`, miss: [[[Math.min(a, m), Math.min(b, m)], 'That clips each entry on its own and turns the direction. Scale the whole vector.']] };
});
}
