// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, mat, dot, ang, sum } = K;
const sig = z => 1 / (1 + Math.exp(-z)), relu = z => Math.max(0, z);

D('c1-l1', 1, 'What does this neuron output?', r => {
  const x = r.vec(3, -3, 4), w = r.vec(3, -3, 4), b = r.i(-4, 4), z = dot(x, w) + b;
  return { q: R`Inputs $${ang(x)}$, weights $${ang(w)}$, bias $${b}$. Give the weighted sum $z$ and the output after ReLU.`, a: [z, relu(z)], l: ['z', 'output'], hint: 'Multiply pairs, add, add the bias. ReLU turns negatives into 0.', sol: R`$z = ${x.map((v, i) => p(v) + '\\cdot' + p(w[i])).join(' + ')} + ${p(b)} = ${z}$. ReLU gives $${relu(z)}$.`, miss: [[[z - b, relu(z - b)], 'Do not forget the bias.'], [[z, z], z < 0 ? 'ReLU turns a negative number into 0.' : 'Check again.']].slice(0, z < 0 ? 2 : 1) };
});
D('c2-l4', 1, 'Count the parameters', r => {
  const a = r.i(2, 50), b = r.i(2, 64), c = r.i(1, 10), v = a * b + b + b * c + c;
  return { q: R`A network has $${a}$ inputs, one hidden layer of $${b}$ neurons and $${c}$ outputs, all with bias. How many parameters?`, a: v, hint: 'Weights are inputs times outputs. Then one bias per neuron.', sol: R`Hidden: $${a}\cdot${b} + ${b} = ${a * b + b}$. Output: $${b}\cdot${c} + ${c} = ${b * c + c}$. Total $${v}$.`, miss: [[a * b + b * c, 'Add the biases.']] };
});
D('c2-l7', 2, 'A small forward pass', r => {
  const x = r.vec(2, -2, 3), W = r.mat(2, 2, -2, 3), b = r.vec(2, -2, 2), v = r.vec(2, -3, 3), c = r.i(-2, 2), z = W.map((q, i) => dot(q, x) + b[i]), h = z.map(relu), y = dot(h, v) + c;
  return { q: R`$\mathbf x = ${ang(x)}$. Hidden: $\mathbf h = \mathrm{ReLU}(${mat(W)}\mathbf x + ${K.col(b)})$. Output: $y = ${ang(v)}\cdot\mathbf h + ${p(c)}$. Find $h_1$, $h_2$ and $y$.`, a: [...h, y], l: ['h₁', 'h₂', 'y'], hint: 'One neuron at a time. ReLU comes before the output layer.', sol: R`Before ReLU: $${z.join(', ')}$. After: $${h.join(', ')}$. $y = ${p(v[0])}\cdot${h[0]} + ${p(v[1])}\cdot${h[1]} + ${p(c)} = ${y}$.`, miss: [[[...z, dot(z, v) + c], 'You skipped the ReLU.']] };
});
D('c3-l2', 2, 'One weight, one gradient', r => {
  const x = r.nz(-3, 4), w = r.nz(-2, 3), v = r.nz(-3, 3), y = r.i(-5, 9), h = relu(w * x), o = v * h, e = o - y; if (!e) return null;
  return { q: R`$h = \mathrm{ReLU}(wx)$, $\hat y = vh$, $L = (\hat y - y)^2$ with $x = ${x}$, $w = ${w}$, $v = ${v}$, $y = ${y}$. Find $dL/dv$ and $dL/dw$.`, a: [2 * e * h, h > 0 ? 2 * e * v * x : 0], l: ['dL/dv', 'dL/dw'], hint: 'Start with 2 times the error and multiply along the path. ReLU passes the slope only if its input is positive.', sol: R`$h = ${h}$, $\hat y = ${o}$, error $${e}$. $dL/dv = 2\cdot${p(e)}\cdot${h} = ${2 * e * h}$. ${h > 0 ? R`$dL/dw = 2\cdot${p(e)}\cdot${p(v)}\cdot1\cdot${p(x)} = ${2 * e * v * x}$.` : R`$wx = ${w * x}$ is negative, so ReLU blocks the slope: $dL/dw = 0$.`}` };
});
D('c3-l5', 2, 'Sigmoid with cross-entropy', r => {
  const z = r.d(-3, 3, 1), y = r.i(0, 1), q = sig(z);
  return { q: R`The logit is $${z}$ and the target is $${y}$. Give the prediction and the gradient of the loss with respect to the logit. Round to 2 decimals.`, a: [q, q - y], l: ['prediction', 'gradient'], hint: 'All the messy parts cancel. What remains?', sol: R`$\sigma(${z}) = ${n(q)}$. Gradient $p - y = ${n(q)} - ${y} = ${n(q - y)}$.`, miss: [[[q, y - q], 'Prediction minus target.']] };
});
D('c3-l9', 3, 'Does the signal survive?', r => {
  const f = r.pick([0.25, 0.5, 0.8, 0.9, 1.1, 1.2, 1.5, 2]), k = r.pick([3, 4, 5, 10, 20]), v = f ** k; if (v > 5000) return null;
  return { q: R`Going back through each layer multiplies the gradient by $${f}$. By how much is it multiplied after $${k}$ layers? Round to 2 decimals.`, a: v, hint: 'The same factor, many times.', sol: R`$${f}^{${k}} = ${n(v)}$. ${f < 1 ? 'The early layers learn slowly.' : 'The early layers get huge updates.'}`, miss: [[f * k, 'Factors multiply, they do not add.']] };
});
D('c4-l1', 1, 'Two steps downhill', r => {
  const w = r.nz(-6, 8), h = r.pick([0.1, 0.2, 0.25, 0.4]), a = r.i(1, 2), f = 1 - 2 * a * h;
  return { q: R`Loss $L(w) = ${a > 1 ? a : ''}w^2$, start $w = ${w}$, learning rate $${h}$. Give $w$ after one step and after two steps.`, a: [w * f, w * f * f], l: ['step 1', 'step 2'], hint: R`The gradient is $${2 * a}w$. Use the new $w$ for the second step.`, sol: R`$${w} - ${h}\cdot${p(2 * a * w)} = ${n(w * f)}$, then $${n(w * f)} - ${h}\cdot${p(2 * a * w * f)} = ${n(w * f * f)}$.`, miss: [[[w * f, w - 2 * h * 2 * a * w], 'The gradient changes after the first step. Compute it again.']] };
});
D('c4-l7', 2, 'Learning rate during warm-up', r => {
  const m = r.pick([1, 2, 3, 6, 10]), W = 100 * r.i(2, 20), k = W * r.pick([0.1, 0.25, 0.4, 0.5, 0.8]);
  return { q: R`The learning rate rises in a straight line from $0$ to $${m}\cdot10^{-4}$ over $${W}$ steps. What is it at step $${n(k)}$, in units of $10^{-4}$?`, a: m * k / W, l: '× 10⁻⁴', hint: 'Which share of the warm-up is done?', sol: R`$${m}\cdot${n(k)}/${W} = ${n(m * k / W)}$.` };
});
D('c5-l2', 2, 'Momentum by hand', r => {
  const b = r.pick([0.9, 0.8, 0.5]), g = r.vec(3, -5, 8), h = r.pick([0.1, 0.5, 1]); let v = 0, w = r.i(0, 9); const w0 = w; g.forEach(x => { v = b * v + x; w -= h * v; });
  return { q: R`$v \leftarrow ${b}v + g$, then $w \leftarrow w - ${h}v$. Start with $v = 0$, $w = ${w0}$. The gradients are $${g.join(', ')}$. Give $v$ and $w$ after three steps. Round to 2 decimals.`, a: [v, w], l: ['v', 'w'], hint: 'Update v first in every step, then w.', sol: R`$v$ runs through $${n(g[0])},\ ${n(b * g[0] + g[1])},\ ${n(v)}$. $w$ ends at $${n(w)}$.` };
});
D('c5-l5', 3, 'First step of Adam', r => {
  const g = r.nz(-60, 90) / r.pick([1, 10]), h = r.pick([0.1, 0.05, 0.5]), w = r.i(1, 9);
  return { q: R`Adam starts fresh with learning rate $${h}$. The first gradient of a weight $w = ${w}$ is $${n(g)}$. What is $w$ after this step? (Ignore $\epsilon$.)`, a: w - h * Math.sign(g), hint: R`After bias correction, $\hat m = g$ and $\hat v = g^2$.`, sol: R`$\hat m/\sqrt{\hat v} = ${n(g)}/${n(Math.abs(g))} = ${Math.sign(g)}$. So $w = ${w} ${g > 0 ? '-' : '+'} ${h} = ${n(w - h * Math.sign(g))}$, whatever the size of the gradient.`, miss: [[w - h * g, 'That is plain SGD. Adam divides by the typical size of the gradient.']] };
});
D('c6-l3', 1, 'RMSNorm', r => {
  const x = r.pick([[3, 4], [1, 7], [6, 8], [2, 2, 1], [1, 2, 2], [4, 4, 2], [2, 4, 4], [1, 1, 5, 3]]).map(v => v * r.pick([1, -1])), m = Math.sqrt(dot(x, x) / x.length), i = r.i(0, x.length - 1);
  return { q: R`Apply RMSNorm to $${ang(x)}$ (no learned scale). Give the RMS and the new value of entry number $${i + 1}$. Round to 2 decimals.`, a: [m, x[i] / m], l: ['RMS', 'new value'], hint: 'Root of the mean of the squares. Then divide.', sol: R`Mean square $${dot(x, x)}/${x.length} = ${n(dot(x, x) / x.length)}$, root $${n(m)}$. $${x[i]}/${n(m)} = ${n(x[i] / m)}$.`, miss: [[[Math.sqrt(dot(x, x)), x[i] / Math.sqrt(dot(x, x))], 'Take the mean of the squares, not their sum.']] };
});
D('c6-l7', 2, 'LayerNorm', r => {
  const x = r.vec(4, -4, 9), m = sum(x) / 4, sd = Math.sqrt(sum(x.map(v => (v - m) ** 2)) / 4), i = r.i(0, 3); if (sd < 0.5) return null;
  return { q: R`Apply LayerNorm to $${ang(x)}$ (no learned scale or shift, variance divided by $n$). Give the mean and the new value of entry number $${i + 1}$. Round to 2 decimals.`, a: [m, (x[i] - m) / sd], l: ['mean', 'new value'], hint: 'Subtract the mean, then divide by the standard deviation.', sol: R`Mean $${n(m)}$, standard deviation $${n(sd)}$. $(${x[i]} - ${p(m)})/${n(sd)} = ${n((x[i] - m) / sd)}$.` };
});
D('c7-l7', 3, 'How large should the first weights be?', r => {
  const a = r.pick([16, 50, 64, 100, 128, 200, 256, 512]), k = r.i(0, 1), b = r.pick([16, 50, 64, 100, 256]), v = k ? Math.sqrt(2 / a) : Math.sqrt(2 / (a + b));
  return { q: R`A layer has $${a}$ inputs and $${b}$ outputs. What standard deviation does ${k ? 'He (Kaiming) initialization for ReLU' : 'Xavier (Glorot) initialization'} use? Round to 2 decimals.`, a: v, hint: k ? R`$\sqrt{2/n_{\text{in}}}$.` : R`$\sqrt{2/(n_{\text{in}} + n_{\text{out}})}$.`, sol: k ? R`$\sqrt{2/${a}} = ${n(v)}$. The 2 makes up for the half that ReLU removes.` : R`$\sqrt{2/(${a} + ${b})} = ${n(v)}$.`, miss: [[v * v, 'That is the variance. Take the root.']] };
});
}
