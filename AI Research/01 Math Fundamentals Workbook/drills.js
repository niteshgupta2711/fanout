// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, col, dot, mul, ang, sum } = K;
const pw = (c, k) => (c === 1 && k ? '' : c === -1 && k ? '-' : n(c)) + (k ? 'x' + (k > 1 ? '^' + k : '') : '');

D('c1-l7', 1, 'Mean squared error', r => {
  const y = r.vec(3, -4, 9), q = y.map(v => v + r.i(-3, 3)), e = q.map((v, i) => v - y[i]); if (!e.some(x => x)) return null;
  return { q: R`Targets $${y.join(', ')}$, predictions $${q.join(', ')}$. Find the mean squared error. Round to 2 decimals.`, a: dot(e, e) / 3, hint: 'Miss, square, add, divide by how many.', sol: R`Misses $${e.join(', ')}$, squares $${e.map(x => x * x).join(', ')}$, total $${dot(e, e)}$. Divided by $3$: $${n(dot(e, e) / 3)}$.`, miss: [[dot(e, e), 'Divide by the number of examples.']] };
});
D('c2-l4', 1, 'Derivative of a polynomial', r => {
  const [a, b, c] = [r.nz(-4, 5), r.nz(-5, 6), r.nz(-9, 9)], x = r.nz(-3, 4), v = 3 * a * x * x + 2 * b * x + c;
  return { q: R`$f(x) = ${pw(a, 3)}${s(b)}x^2${s(c)}x${s(r.nz(-9, 9))}$. Find $f'(${x})$.`, a: v, hint: 'Bring each power down, lower it by one. The constant disappears.', sol: R`$f'(x) = ${pw(3 * a, 2)}${s(2 * b)}x${s(c)}$, and at $${x}$ this is $${v}$.`, miss: [[a * x ** 3 + b * x * x + c * x, 'That is close to the value of the function, not its slope.']] };
});
D('c2-l7', 2, 'Slope of the sigmoid', r => {
  const z = r.d(-3, 3, 1), g = 1 / (1 + Math.exp(-z));
  return { q: R`Find $\sigma(${z})$ and $\sigma'(${z})$. Round to 2 decimals.`, a: [g, g * (1 - g)], l: ['σ', "σ'"], hint: R`$\sigma' = \sigma(1-\sigma)$. You only need the first number.`, sol: R`$\sigma = ${n(g, 4)}$. $\sigma' = ${n(g, 4)}\cdot${n(1 - g, 4)} = ${n(g * (1 - g))}$. It is never above $0.25$.` };
});
D('c3-l5', 1, 'Matrix times vector', r => {
  const M = r.mat(2, 3, -3, 4), x = r.vec(3, -3, 4), v = M.map(q => dot(q, x));
  return { q: R`Compute $${mat(M)}${col(x)}$.`, a: v, l: ['first', 'second'], hint: 'One dot product per row.', sol: R`Row 1: $${M[0].map((a, i) => p(a) + '\\cdot' + p(x[i])).join(' + ')} = ${v[0]}$. Row 2: $${M[1].map((a, i) => p(a) + '\\cdot' + p(x[i])).join(' + ')} = ${v[1]}$.` };
});
D('c3-l6', 1, 'Shape of a product', r => {
  const a = r.i(2, 64), b = r.i(2, 64), c = r.i(2, 64), d = r.i(2, 64); if (new Set([a, b, c, d]).size < 4) return null;
  return { q: R`$A$ is $${a}\times${b}$, $B$ is $${b}\times${c}$ and $C$ is $${c}\times${d}$. What is the shape of $ABC$?`, a: [a, d], l: ['rows', 'columns'], hint: 'Neighbouring inner sizes must match and then disappear.', sol: R`$(${a}\times${b})(${b}\times${c})(${c}\times${d})$ leaves the outer sizes: $${a}\times${d}$.`, miss: [[[d, a], 'Rows come from the first matrix, columns from the last.']] };
});
D('c4-l3', 1, 'One gradient descent step', r => {
  const w = r.i(-5, 9), g = r.nz(-9, 9), h = r.pick([0.01, 0.05, 0.1, 0.2, 0.5]);
  return { q: R`$w = ${w}$, gradient $${g}$, learning rate $${h}$. What is the new $w$?`, a: w - h * g, l: 'w =', hint: 'Step against the gradient.', sol: R`$${w} - ${h}\cdot${p(g)} = ${n(w - h * g)}$.`, miss: [[w + h * g, 'You walked uphill. Subtract.']] };
});
D('c4-l7', 2, 'Backprop through one neuron', r => {
  const x = r.nz(-3, 4), w = r.nz(-3, 4), b = r.i(-3, 3), y = r.i(-6, 9), e = w * x + b - y; if (!e) return null;
  return { q: R`$\hat y = wx + b$ with $x = ${x}$, $w = ${w}$, $b = ${b}$, target $y = ${y}$ and loss $(\hat y - y)^2$. Find $dL/dw$ and $dL/db$.`, a: [2 * e * x, 2 * e], l: ['dL/dw', 'dL/db'], hint: 'First the error. Then walk backwards and multiply.', sol: R`$\hat y = ${w * x + b}$, error $${e}$. $dL/d\hat y = 2\cdot${p(e)} = ${2 * e}$. Times $x$: $${2 * e * x}$. Times $1$: $${2 * e}$.`, miss: [[[e * x, e], 'The square brings down a factor 2.'], [[-2 * e * x, -2 * e], 'Error is prediction minus target here.']] };
});
D('c4-l5', 2, 'Chain rule', r => {
  const a = r.nz(-3, 4), b = r.nz(-4, 5), k = r.i(2, 3), x = r.nz(-2, 3), u = a * x + b, v = k * u ** (k - 1) * a; if (!u || Math.abs(v) > 900) return null;
  return { q: R`Find the derivative of $(${pw(a, 1)}${s(b)})^${k}$ at $x = ${x}$.`, a: v, hint: 'Outside slope times inside slope.', sol: R`Inside: $${u}$ with slope $${a}$. Outside slope: $${k}\cdot${p(u)}${k > 2 ? '^' + (k - 1) : ''} = ${k * u ** (k - 1)}$. Product: $${v}$.`, miss: [[k * u ** (k - 1), 'Multiply by the slope of the inside.']] };
});
D('c5-l2', 2, 'Predict a change with the Jacobian', r => {
  const J = r.mat(2, 2, -4, 5), d = [r.pick([0.1, -0.1, 0.2]), r.pick([0.1, -0.2, 0.3])], v = J.map(q => dot(q, d));
  return { q: R`The Jacobian at a point is $${mat(J)}$. The inputs change by $${ang(d)}$. About how much do the two outputs change?`, a: v, l: ['output 1', 'output 2'], hint: 'Matrix times small step.', sol: R`$J\,\Delta\mathbf x = ${col(v)}$.` };
});
D('c5-l9', 2, 'Softmax gradient', r => {
  const q = r.pick([[0.7, 0.2, 0.1], [0.5, 0.3, 0.2], [0.6, 0.1, 0.3], [0.2, 0.2, 0.6], [0.1, 0.8, 0.1], [0.4, 0.4, 0.2]]), P = r.sh(q), k = r.i(0, 2), g = P.map((x, i) => x - (i === k ? 1 : 0));
  return { q: R`Softmax gives $${P.join(', ')}$. The true class is number $${k + 1}$. What is the gradient of the cross-entropy with respect to the three logits?`, a: g, l: ['z₁', 'z₂', 'z₃'], hint: 'Prediction minus target, where the target is 1 for the true class and 0 elsewhere.', sol: R`$${ang(g)}$. The parts always add up to $0$.`, miss: [[P, 'Subtract 1 at the true class.'], [g.map(x => -x), 'Prediction minus target, not the reverse.']] };
});
D('c6-l2', 2, 'Entropy in bits', r => {
  const P = r.sh(r.pick([[0.5, 0.25, 0.25], [0.5, 0.5], [0.25, 0.25, 0.25, 0.25], [0.5, 0.25, 0.125, 0.125], [0.75, 0.25], [0.9, 0.1], [0.6, 0.4], [0.8, 0.1, 0.1], [0.7, 0.2, 0.1], [0.4, 0.4, 0.2]])), v = -sum(P.map(x => x * Math.log2(x)));
  return { q: R`Find the entropy of $(${P.join(', ')})$ in bits. Round to 2 decimals.`, a: v, l: 'bits', hint: R`Average surprise: $\sum p\log_2(1/p)$.`, sol: R`$${P.map(x => x + '\\cdot' + n(Math.log2(1 / x), 3)).join(' + ')} = ${n(v)}$ bits.` };
});
D('c6-l3', 2, 'Cross-entropy loss for one example', r => {
  const v = r.pick([0.05, 0.1, 0.2, 0.25, 0.3, 0.5, 0.6, 0.7, 0.8, 0.9, 0.4, 0.35, 0.65]);
  return { q: R`The model gives the true class a probability of $${v}$. What is the cross-entropy loss, in nats? Round to 2 decimals.`, a: -Math.log(v), hint: 'Only the probability of the true class counts.', sol: R`$-\ln ${v} = ${n(-Math.log(v))}$.`, miss: [[-Math.log2(v), 'That is in bits. Use the natural logarithm.'], [Math.log(v), 'A loss is not negative here. Put the minus sign in front.'], [1 - v, 'Take the logarithm of the probability.']] };
});
D('c7-l6', 2, 'Count LoRA parameters', r => {
  const a = r.pick([512, 768, 1024, 2048, 4096]), b = r.pick([512, 768, 1024, 2048, 4096]), k = r.pick([4, 8, 16, 32, 64]), v = k * (a + b);
  return { q: R`A $${a}\times${b}$ weight gets a LoRA update of rank $${k}$. How many new parameters are trained, and what percent of the original is that? Round to 2 decimals.`, a: [v, 100 * v / (a * b)], l: ['parameters', 'percent'], hint: 'Two thin matrices.', sol: R`$${k}\cdot(${a} + ${b}) = ${v}$. Original: $${a * b}$. Share: $${n(100 * v / (a * b))}\%$.` };
});
D('c8-l4', 2, 'Moving average with bias correction', r => {
  const b = r.pick([0.9, 0.8, 0.5]), g = r.vec(3, 1, 9); let m = 0; g.forEach(x => { m = b * m + (1 - b) * x; }); const c = m / (1 - b ** 3);
  return { q: R`An EMA with $\beta = ${b}$ starts at $0$ and sees $${g.join(', ')}$. Give the raw value and the bias-corrected value after the three steps. Round to 2 decimals.`, a: [m, c], l: ['raw', 'corrected'], hint: R`Divide by $1-\beta^3$ at the end.`, sol: R`Raw: $${n(m, 3)}$. $1 - ${b}^3 = ${n(1 - b ** 3, 3)}$. Corrected: $${n(c)}$, a sensible average of the three numbers.`, miss: [[[m, m / (1 - b)], R`Use $\beta$ to the power of the number of steps.`]] };
});
}
