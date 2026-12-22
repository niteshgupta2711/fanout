// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, sum } = K;
const sh = q => '(' + q.join(', ') + (q.length === 1 ? ',' : '') + ')', c = t => '<code>' + t + '</code>';
const uniq = (r, k, a, b) => { const v = []; while (v.length < k) { const x = r.i(a, b); if (!v.includes(x)) v.push(x); } return v; };
const code = t => '<pre class="code"><code>' + t + '</code></pre>';
const ops = (right, why, wrong) => [[c(right), 1, why], ...wrong.map(([t, w]) => [c(t), 0, w])];

D('c2-l2', 1, 'Shape of a matrix product', r => {
  const [B, a, b, d] = uniq(r, 4, 2, 32);
  return { q: code(`x = torch.randn(${B}, ${a}, ${b})\nw = torch.randn(${b}, ${d})\ny = x @ w`) + 'What is <code>y.shape</code>?', o: ops(sh([B, a, d]), 'The last size of x meets the first size of w and disappears.', [[sh([B, d, a]), 'Rows come from the left factor, columns from the right.'], [sh([B, a, b, d]), 'The shared size disappears.'], [sh([a, d]), 'The batch size stays.']]), hint: 'Look at the last two sizes only. The batch comes along.', sol: `${c(sh([a, b]))} times ${c(sh([b, d]))} is ${c(sh([a, d]))}, for each of the ${B} batch entries.` };
});
D('c2-l4', 1, 'Parameters of nn.Linear', r => {
  const a = r.pick([10, 32, 64, 128, 256, 784]), b = r.pick([5, 10, 16, 64, 100, 512]), bias = r.u() < 0.6, v = a * b + (bias ? b : 0);
  return { q: `How many parameters does ${c(`nn.Linear(${a}, ${b}${bias ? '' : ', bias=False'})`)} have?`, a: v, hint: 'One weight per input-output pair. Then think about the bias.', sol: R`$${a}\cdot${b}${bias ? ' + ' + b : ''} = ${v}$.`, miss: [[bias ? a * b : a * b + b, bias ? 'Add one bias per output.' : 'The bias is switched off here.'], [a * b + a, 'One bias per output, not per input.']] };
});
D('c2-l10', 2, 'Cost of a matmul', r => {
  const a = 100 * r.i(1, 20), b = 100 * r.i(1, 20), d = 100 * r.i(1, 20), v = 2 * a * b * d / 1e9;
  return { q: R`Multiplying $(${a}\times${b})$ by $(${b}\times${d})$: about how many billion operations (GFLOP), counting one multiply and one add per pair? Round to 2 decimals.`, a: v, l: 'GFLOP', hint: 'Every output entry is a dot product.', sol: R`$2\cdot${a}\cdot${b}\cdot${d} = ${n(v)}\cdot10^9$.`, miss: [[v / 2, 'Count the additions as well.']] };
});
D('c3-l1', 1, 'What does −1 become?', r => {
  const [a, b, d] = uniq(r, 3, 2, 9), k = r.pick([a, b, a * d, b * d, d]);
  return { q: code(`x = torch.zeros(${a}, ${b}, ${d})\ny = x.reshape(${k}, -1)`) + 'What is the second size of <code>y</code>?', a: a * b * d / k, hint: 'The number of entries cannot change.', sol: R`$${a}\cdot${b}\cdot${d} = ${a * b * d}$ entries, divided by $${k}$ gives $${a * b * d / k}$.` };
});
D('c3-l4', 2, 'Find an entry in memory', r => {
  const [a, b, d] = [r.i(2, 5), r.i(2, 6), r.i(2, 6)], i = r.i(0, a - 1), j = r.i(0, b - 1), k = r.i(0, d - 1), v = i * b * d + j * d + k;
  return { q: `A new tensor has shape ${c(sh([a, b, d]))}. At which memory position is ${c(`x[${i}, ${j}, ${k}]`)}? Count from 0.`, a: v, hint: 'The last axis moves by 1, the one before by its size, and so on.', sol: R`Strides are $(${b * d}, ${d}, 1)$. $${i}\cdot${b * d} + ${j}\cdot${d} + ${k} = ${v}$.`, miss: [[v + 1, 'Count from 0.']] };
});
D('c3-l8', 2, 'Split into heads', r => {
  const [B, T] = uniq(r, 2, 2, 12), h = r.pick([2, 4, 8]), k = r.pick([8, 16, 32]), d = h * k; if ([B, T].includes(h) || [B, T].includes(k)) return null;
  return { q: code(`x = torch.randn(${B}, ${T}, ${d})\nq = x.view(${B}, ${T}, ${h}, -1)\nq = q.transpose(1, 2)`) + 'What is <code>q.shape</code>?', o: ops(sh([B, h, T, k]), 'Split the width into heads, then bring the head axis forward.', [[sh([B, T, h, k]), 'That is before the transpose.'], [sh([B, h, T, d]), 'Each head gets only its share of the width.'], [sh([B, h, k, T]), 'Only axes 1 and 2 are swapped.']]), hint: `The −1 becomes ${d} divided by ${h}.`, sol: `View gives ${c(sh([B, T, h, k]))}. Swapping axes 1 and 2 gives ${c(sh([B, h, T, k]))}.` };
});
D('c4-l2', 1, 'Length of a slice', r => {
  const N = r.i(8, 30), a = r.i(0, 6), b = r.i(a + 1, N + 6), k = r.i(1, 4), v = Math.ceil((Math.min(b, N) - a) / k);
  return { q: `${c('x')} has ${N} entries. How many does ${c(`x[${a}:${b}:${k}]`)} have?`, a: v, hint: 'The stop is not included, and it cannot reach past the end.', sol: R`The positions are $${a}, ${a + k}, \dots$ up to but not including $${Math.min(b, N)}$. That is $\lceil(${Math.min(b, N)} - ${a})/${k}\rceil = ${v}$.${b > N ? ' A stop beyond the end is cut back without an error.' : ''}`, miss: [[v + 1, 'The stop position is not included.']] };
});
D('c4-l3', 2, 'Integer or slice?', r => {
  const [a, b, d] = uniq(r, 3, 3, 12), i = r.i(0, 2), k = r.i(0, 2), S = [[`x[${i}]`, [b, d]], [`x[:, ${i}:${i + 1}]`, [a, 1, d]], [`x[:, ${i}]`, [a, d]]][k];
  return { q: `${c('x')} has shape ${c(sh([a, b, d]))}. What is the shape of ${c(S[0])}?`, o: [[c(sh([b, d])), k === 0, 'An integer on axis 0 removes axis 0.'], [c(sh([a, 1, d])), k === 1, 'A slice of length 1 keeps the axis with size 1.'], [c(sh([a, d])), k === 2, 'An integer on axis 1 removes axis 1.'], [c(sh([a, b])), false, 'That would need an integer on the last axis.']], hint: 'An integer drops its axis. A slice keeps it.', sol: `The result has shape ${c(sh(S[1]))}.` };
});
D('c4-l7', 1, 'cat and stack', r => {
  const [a, b] = uniq(r, 2, 2, 9), k = r.i(2, 4), st = r.u() < 0.5, ax = r.i(0, 1), A1 = st ? (ax ? [a, k, b] : [k, a, b]) : (ax ? [a, k * b] : [k * a, b]); if (a === k || b === k) return null;
  const all = [[k, a, b], [a, k, b], [k * a, b], [a, k * b]];
  return { q: `You have ${k} tensors of shape ${c(sh([a, b]))} in a list ${c('ts')}. What is the shape of ${c(`torch.${st ? 'stack' : 'cat'}(ts, dim=${ax})`)}?`, o: all.map((q, i) => [c(sh(q)), q === all.find(z => sh(z) === sh(A1)), ['stack puts a new axis first with dim=0.', 'stack puts the new axis second with dim=1.', 'cat makes the rows longer in number with dim=0.', 'cat makes each row longer with dim=1.'][i]]), hint: st ? 'stack creates a new axis.' : 'cat grows an axis that is already there.', sol: `${st ? 'A new axis of size ' + k + ' appears at position ' + ax : 'Axis ' + ax + ' becomes ' + k + ' times as long'}: ${c(sh(A1))}.` };
});
D('c5-l3', 2, 'What will backward() store?', r => {
  const w = r.nz(-3, 4), b = r.i(-3, 3), x = r.nz(-3, 4), t = r.i(-6, 8), e = w * x + b - t; if (!e) return null;
  return { q: code(`w = torch.tensor(${w}., requires_grad=True)\nb = torch.tensor(${b}., requires_grad=True)\nloss = (w * ${x} + b - ${t < 0 ? '(' + t + ')' : t}) ** 2\nloss.backward()`) + 'Give <code>w.grad</code> and <code>b.grad</code>.', a: [2 * e * x, 2 * e], l: ['w.grad', 'b.grad'], hint: 'Chain rule: 2 times the error, times what multiplies the parameter.', sol: R`Error $${e}$. $w$: $2\cdot${p(e)}\cdot${p(x)} = ${2 * e * x}$. $b$: $2\cdot${p(e)} = ${2 * e}$.`, miss: [[[e * x, e], 'Do not lose the factor 2 from the square.']] };
});
D('c5-l5', 2, 'Forgot zero_grad', r => {
  const g = r.vec(3, -5, 6), h = r.pick([0.1, 0.01, 0.5]), w = r.i(1, 9), v = w - h * (g[0] + (g[0] + g[1]) + sum(g)); if (!g[0] || !g[1] || !g[2]) return null; const good = w - h * sum(g);
  return { q: R`A weight starts at $${w}$. The gradients of three batches are $${g.join(', ')}$ (assume they do not depend on the weight). Plain SGD, learning rate $${h}$, and somebody forgot <code>zero_grad()</code>. What is the weight after three steps?`, a: v, hint: 'The stored gradient keeps growing: first, first plus second, all three.', sol: R`Stored gradients: $${g[0]}$, $${g[0] + g[1]}$, $${sum(g)}$. $${w} - ${h}\cdot${p(g[0] * 3 + g[1] * 2 + g[2])} = ${n(v)}$. With <code>zero_grad()</code> it would be $${n(good)}$.`, miss: [[good, 'That is the result with zero_grad. Without it, old gradients are added again.']] };
});
D('c1-l11', 1, 'Memory of a tensor', r => {
  const m = r.pick([1.5, 2, 3, 7, 8, 13, 34, 70]), [t, b] = r.pick([['float32', 4], ['float16', 2], ['bfloat16', 2], ['int8', 1]]), v = m * b;
  return { q: `A model has ${m} billion parameters in ${c(t)}. How many GB do the weights take? Use 1 GB = 10⁹ bytes.`, a: v, l: 'GB', hint: 'Bytes per number times how many numbers.', sol: R`$${m}\cdot10^9\cdot${b}$ bytes $= ${n(v)}$ GB. Training needs several times more, for gradients and optimizer state.` };
});
}
