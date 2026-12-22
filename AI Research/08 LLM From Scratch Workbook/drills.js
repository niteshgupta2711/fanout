// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum, softmax, mat } = K;

D('c1-l3', 1, 'How many training windows?', r => {
  const N = r.i(20, 400), T = r.pick([4, 8, 16, 32]), st = r.pick([1, 2, T / 2, T]); if (N < 2 * T) return null; const v = Math.floor((N - 1 - T) / st) + 1;
  return { q: R`A text has $${N}$ tokens. You cut input windows of $${T}$ tokens, the start moves by $${st}$, and every window needs its targets one step to the right. How many complete windows do you get?`, a: v, l: 'windows', hint: R`Each window needs $${T} + 1$ tokens, because of the last target.`, sol: R`The last start is $${N} - 1 - ${T} = ${N - 1 - T}$. $\lfloor ${N - 1 - T}/${st}\rfloor + 1 = ${v}$.`, miss: [[Math.floor((N - T) / st) + 1, 'The last input token also needs a target, so one extra token is required.'], [Math.floor((N - 1 - T) / st), 'Count the window that starts at 0 too.']] };
});
D('c1-l4', 1, 'Scores into probabilities', r => {
  const z = r.vec(3, -1, 3), q = softmax(z); if (new Set(z).size < 2) return null;
  return { q: R`The model gives three tokens the scores $${z.join(', ')}$. Find their probabilities. Round to 2 decimals.`, a: q, l: ['token 1', 'token 2', 'token 3'], hint: R`$e$ to each score, divided by the total.`, sol: R`Powers $${z.map(x => n(Math.exp(x))).join(', ')}$, total $${n(sum(z.map(Math.exp)))}$: $${q.map(x => n(x)).join(', ')}$.` };
});
D('c1-l6', 2, 'Loss with padding', r => {
  const L = [r.d(0.5, 4, 1), r.d(0.5, 4, 1), r.d(0.5, 4, 1), r.d(0.5, 4, 1), r.d(0.5, 4, 1)], m = r.sh([1, 1, 1, 0, r.i(0, 1)]), v = dot(L, m) / sum(m);
  return { q: R`Losses per position: $${L.join(', ')}$. Mask (1 = real target, 0 = padding): $${m.join(', ')}$. What is the correct average loss? Round to 2 decimals.`, a: v, hint: 'Add the real ones and divide by how many real ones there are.', sol: R`$${n(dot(L, m))}/${sum(m)} = ${n(v)}$.`, miss: [[dot(L, m) / 5, 'Divide by the number of real targets, not by the length of the row.'], [sum(L) / 5, 'Padding must not count.']] };
});
D('c2-l1', 1, 'Parameters of an embedding table', r => {
  const V = 1000 * r.i(1, 128), d = r.pick([64, 128, 256, 512, 1024, 2048]), v = V * d / 1e6;
  return { q: R`The vocabulary has $${V}$ tokens and the model width is $${d}$. How many million parameters does the embedding table have? Round to 2 decimals.`, a: v, l: 'million', hint: 'One row per token.', sol: R`$${V}\cdot${d} = ${V * d}$, or $${n(v)}$ million.` };
});
D('c2-l4', 2, 'SwiGLU with one hidden unit', r => {
  const x = r.vec(2, -2, 3), a = r.vec(2, -2, 2), b = r.vec(2, -2, 3), g = dot(a, x), c = dot(b, x), si = g / (1 + Math.exp(-g)), w = r.nz(-3, 3); if (!g || !c) return null;
  return { q: R`$\mathbf x = ${ang(x)}$, gate weights $${ang(a)}$, value weights $${ang(b)}$, output weight $${w}$. Compute $\text{SiLU}(\text{gate})$ and the output. Round to 2 decimals.`, a: [si, si * c * w], l: ['gate', 'output'], hint: R`$\text{SiLU}(g) = g\,\sigma(g)$. Then gate × value × output weight.`, sol: R`$g = ${g}$, $\text{SiLU}(${g}) = ${n(si, 4)}$. Value $${c}$. Output $${n(si, 4)}\cdot${p(c)}\cdot${p(w)} = ${n(si * c * w)}$.` };
});
D('c3-l1', 2, 'Load on the experts', r => {
  const E = r.pick([4, 5, 8]), N = E * r.i(3, 20), a = r.i(1, N); if (a / N < 0.03) return null; const im = a / (N / E);
  return { q: R`$${N}$ tokens are routed to $${E}$ experts, one expert each. The busiest expert gets $${a}$ tokens. What share is that in percent, and how many times the fair share is it? Round to 2 decimals.`, a: [100 * a / N, im], l: ['percent', '× fair share'], hint: 'The fair share is tokens divided by experts.', sol: R`$${a}/${N} = ${n(100 * a / N)}\%$. Fair share $${N}/${E} = ${N / E}$, so $${n(im)}$ times.` };
});
D('c3-l7', 2, 'Tokens that do not fit', r => {
  const E = 4, L = r.vec(4, 1, 20), N = sum(L), cf = r.pick([1, 1.25, 1.5]), cap = Math.ceil(cf * N / E - 1e-9), v = sum(L.map(x => Math.max(0, x - cap)));
  return { q: R`Four experts are asked to handle $${L.join(', ')}$ tokens. The capacity of each is $\lceil ${cf}\cdot N/4\rceil$. Give the capacity and the number of dropped tokens.`, a: [cap, v], l: ['capacity', 'dropped'], hint: 'First count all tokens. Then look at each expert separately.', sol: R`$N = ${N}$, capacity $\lceil${n(cf * N / E)}\rceil = ${cap}$. Overflow: $${L.map(x => Math.max(0, x - cap)).join(' + ')} = ${v}$.` };
});
D('c3-l2', 2, 'Total and active parameters', r => {
  const E = r.pick([8, 16, 32, 64]), k = r.pick([1, 2, 4]), e = r.pick([0.1, 0.25, 0.5, 1, 2]), b = r.pick([2, 5, 10, 20]);
  return { q: R`A mixture-of-experts model has $${b}$ billion shared parameters and $${E}$ experts of $${e}$ billion each. Every token uses $${k}$ expert${k > 1 ? 's' : ''}. How many billion parameters are stored, and how many does one token use?`, a: [b + E * e, b + k * e], l: ['stored', 'used'], hint: 'All experts need memory. Only the chosen ones cost calculation.', sol: R`Stored: $${b} + ${E}\cdot${e} = ${n(b + E * e)}$. Used: $${b} + ${k}\cdot${e} = ${n(b + k * e)}$.` };
});
D('c4-l1', 2, 'What a latent cache saves', r => {
  const h = r.pick([8, 16, 32, 64, 128]), k = r.pick([64, 128]), dc = r.pick([128, 256, 512, 1024]), dr = r.pick([32, 64]), f = 2 * h * k;
  if (dc + dr >= f) return null;
  return { q: R`Ordinary attention with $${h}$ heads of width $${k}$ caches keys and values. Latent attention caches a record of $${dc}$ numbers and a position key of $${dr}$. How many numbers per token and layer does each store, and how many times smaller is the second? Round to 2 decimals.`, a: [f, dc + dr, f / (dc + dr)], l: ['ordinary', 'latent', 'times smaller'], hint: 'Ordinary: two vectors per head.', sol: R`$2\cdot${h}\cdot${k} = ${f}$ against $${dc} + ${dr} = ${dc + dr}$: a factor of $${n(f / (dc + dr))}$.`, miss: [[[h * k, dc + dr, h * k / (dc + dr)], 'Keys and values: twice.']] };
});
D('c5-l1', 1, 'Grouped queries', r => {
  const g = r.pick([2, 4, 8]), m = r.pick([2, 3, 4, 8]), k = r.i(0, g * m - 1);
  return { q: R`$${g * m}$ query heads share $${g}$ KV heads, in order. Counting from $0$: which KV head does query head $${k}$ use, and how many times smaller is the KV cache?`, a: [Math.floor(k / m), m], l: ['KV head', 'times smaller'], hint: 'How many queries belong to one group?', sol: R`Each group has $${g * m}/${g} = ${m}$ queries. $\lfloor${k}/${m}\rfloor = ${Math.floor(k / m)}$.` };
});
D('c5-l4', 2, 'Rotate a pair', r => {
  const [x, y] = [r.nz(-4, 5), r.nz(-4, 5)], [t, c, u] = r.pick([[90, 0, 1], [180, -1, 0], [60, 0.5, Math.sqrt(3) / 2], [30, Math.sqrt(3) / 2, 0.5], [45, Math.SQRT1_2, Math.SQRT1_2]]), v = [x * c - y * u, x * u + y * c];
  return { q: R`Rotary encoding turns the pair $${ang([x, y])}$ by $${t}^\circ$ counterclockwise. Where does it land? Round to 2 decimals.`, a: v, hint: R`$(x\cos\theta - y\sin\theta,\ x\sin\theta + y\cos\theta)$.`, sol: R`$${ang(v)}$. The length stays $${n(Math.hypot(x, y))}$.`, miss: [[[x * c + y * u, -x * u + y * c], 'You turned it the other way.']] };
});
D('c6-l1', 2, 'Time to answer', r => {
  const P = 100 * r.i(1, 80), a = 1000 * r.i(1, 10), N = 50 * r.i(1, 20), b = r.pick([20, 25, 40, 50, 80, 100]);
  return { q: R`A prompt has $${P}$ tokens. The server reads $${a}$ tokens per second and writes $${b}$ tokens per second. It writes $${N}$ tokens. How long is the reading phase and how long does everything take, in seconds? Round to 2 decimals.`, a: [P / a, P / a + N / b], l: ['reading', 'total'], hint: 'Two phases, two speeds.', sol: R`$${P}/${a} = ${n(P / a)}$ s, plus $${N}/${b} = ${n(N / b)}$ s, total $${n(P / a + N / b)}$ s.` };
});
D('c6-l7', 2, 'Round to 8 bits', r => {
  const m = r.pick([1.27, 2.54, 0.635, 6.35, 5.08]), S = m / 127, x = Math.round((r.u() * 2 - 1) * m * 100) / 100, q = Math.round(x / S); if (!q || Math.abs(Math.abs(x / S - Math.trunc(x / S)) - 0.5) < 0.02) return null;
  return { q: R`The largest weight in a group is $${m}$, so the step is $${m}/127 = ${n(S, 4)}$. Which integer stores the weight $${n(x)}$, and which value comes back? Round to 2 decimals.`, a: [q, q * S], l: ['integer', 'value'], hint: 'Divide by the step, round to a whole number, multiply back.', sol: R`$${n(x)}/${n(S, 4)} = ${n(x / S)}$, so $${q}$. Back: $${q}\cdot${n(S, 4)} = ${n(q * S, 3)}$.` };
});
}
