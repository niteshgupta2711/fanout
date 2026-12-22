// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum, mat } = K;
const silu = z => z / (1 + Math.exp(-z));

D('c1-l1', 1, 'Tokens per batch', r => {
  const e = r.i(3, 7), k = r.i(9, 13), B = 2 ** e, L = 2 ** k, m = r.pick([2, 4, 8]);
  return { q: R`A batch has $${B}$ rows of $${L}$ tokens. How many tokens is that? If each row becomes $${m}$ times as long and the number of tokens stays the same, how many rows are left?`, a: [B * L, B / m], l: ['tokens', 'rows'], hint: 'Rows times length. Then keep the product.', sol: R`$${B}\cdot${L} = ${B * L}$. Rows of $${L * m}$ tokens: $${B * L}/${L * m} = ${n(B / m)}$.` };
});
D('c1-l4', 1, 'Count the allowed pairs', r => {
  const B = r.i(1, 12), L = r.i(3, 40), v = B * L * (L + 1) / 2;
  return { q: R`$${B}$ row${B > 1 ? 's' : ''} of $${L}$ tokens, causal attention. How many pairs (reader, read token) are allowed in the batch?`, a: v, hint: R`Token $1$ reads one token, token $2$ reads two, and so on.`, sol: R`$${B}\cdot${L}\cdot${L + 1}/2 = ${v}$.`, miss: [[B * L * L, 'Tokens may not look ahead.'], [B * L * (L - 1) / 2, 'A token may read itself.']] };
});
D('c1-l8', 2, 'Average over tokens', r => {
  const a = 10 * r.i(1, 9), b = 10 * r.i(1, 9), x = r.d(1, 4, 1), y = r.d(1, 4, 1); if (a === b || Math.abs(x - y) < 0.4) return null; const v = (a * x + b * y) / (a + b);
  return { q: R`Microbatch 1: $${a}$ tokens, mean loss $${x}$. Microbatch 2: $${b}$ tokens, mean loss $${y}$. What is the true loss per token? Round to 2 decimals.`, a: v, hint: 'Turn the means back into sums first.', sol: R`$(${a}\cdot${x} + ${b}\cdot${y})/${a + b} = ${n(v)}$.`, miss: [[(x + y) / 2, 'The mean of the means gives short microbatches too much weight.']] };
});
D('c2-l2', 2, 'Steps, tokens and time', r => {
  const B = r.pick([8, 16, 32, 64]), L = r.pick([512, 1024, 2048]), G = r.pick([1, 2, 4]), S = 1000 * r.i(1, 20), t = r.pick([100, 200, 400]), v = B * L * G * S / 1e6, h = v * 1e6 / (t * 1000) / 3600;
  return { q: R`Microbatch $${B}\times${L}$ tokens, $${G}$ accumulation step${G > 1 ? 's' : ''}, $${S}$ updates. The machine handles $${t}$ thousand tokens per second. How many million tokens are used, and how many hours does it take? Round to 2 decimals.`, a: [v, h], l: ['million tokens', 'hours'], hint: 'Tokens per update times updates. Then divide by the speed.', sol: R`$${B}\cdot${L}\cdot${G}\cdot${S} = ${n(v)}$ million. $${n(v)}\cdot10^6/${t * 1000} = ${n(v * 1e6 / (t * 1000), 0)}$ s $= ${n(h)}$ h.` };
});
D('c2-l3', 2, 'Gradient noise scale', r => {
  const g = r.vec(2, -4, 5), t = r.i(20, 400), q = dot(g, g); if (q < 2) return null;
  return { q: R`The true gradient is $${ang(g)}$. The total variance of the gradients of single examples is $${t}$. What is the noise scale $B_{\text{simple}}$? Round to 2 decimals.`, a: t / q, hint: 'Variance divided by the squared length of the gradient.', sol: R`$${t}/${q} = ${n(t / q)}$. Far above this batch size, extra examples bring little.`, miss: [[t / Math.sqrt(q), 'Use the squared length.']] };
});
D('c2-l4', 2, 'Warm-up and scaling', r => {
  const a = r.pick([1, 2, 3, 4]), m = r.pick([4, 9, 16]), W = 100 * r.i(2, 20), k = W * r.pick([0.1, 0.25, 0.5, 0.75]), rt = r.u() < 0.5, v = a * (rt ? Math.sqrt(m) : m);
  return { q: R`Learning rate $${a}\cdot10^{-4}$. You make the batch $${m}$ times as large and use the ${rt ? 'square-root' : 'linear'} rule. What is the new peak? And what is the rate at step $${n(k)}$ of a linear warm-up over $${W}$ steps? Both in units of $10^{-4}$.`, a: [v, v * k / W], l: ['peak', 'at this step'], hint: rt ? 'The root rule multiplies by the root of the factor.' : 'The linear rule multiplies by the factor itself.', sol: R`Peak $${a}\cdot${rt ? R`\sqrt{${m}}` : m} = ${n(v)}$. In warm-up: $${n(v)}\cdot${n(k)}/${W} = ${n(v * k / W)}$.`, miss: [[[a * (rt ? m : Math.sqrt(m)), a * (rt ? m : Math.sqrt(m)) * k / W], rt ? 'That is the linear rule.' : 'That is the square-root rule.']] };
});
D('c2-l5', 2, 'Longer rows, same tokens', r => {
  const L = 2 ** r.i(9, 12), m = r.pick([2, 4, 8, 16]);
  return { q: R`Rows grow from $${L}$ to $${L * m}$ tokens, while the tokens per batch stay the same. By which factor does the work for the matrix multiplications grow, and by which factor (about) the work for the attention scores?`, a: [1, m], l: ['matrices', 'scores'], hint: 'What does one token pay in each case?', sol: R`Matrices: the same work per token, factor $1$. Scores: each token reads $${m}$ times as many tokens, factor $${m}$.`, miss: [[[1, m * m], 'Each row costs that factor, but there are fewer rows.']] };
});
D('c3-l2', 1, 'SiLU by hand', r => {
  const z = r.d(-4, 4, 1);
  return { q: R`Compute $\text{SiLU}(${z})$. Round to 2 decimals.`, a: silu(z), hint: R`$z\cdot\sigma(z)$.`, sol: R`$\sigma(${z}) = ${n(1 / (1 + Math.exp(-z)), 4)}$. Times $${z}$: $${n(silu(z))}$.`, miss: [[1 / (1 + Math.exp(-z)), 'Multiply by z as well.'], [Math.max(0, z), 'That is ReLU.']] };
});
D('c3-l4', 2, 'A SwiGLU block by hand', r => {
  const x = r.vec(2, -2, 3), G = r.mat(2, 2, -1, 2), U = r.mat(2, 2, -2, 3), d = r.vec(2, -2, 2), row = (M, j) => x[0] * M[0][j] + x[1] * M[1][j], g = [row(G, 0), row(G, 1)], u = [row(U, 0), row(U, 1)], h = [0, 1].map(j => silu(g[j]) * u[j]), y = dot(h, d); if (!g[0] || !g[1] || !d[0] || !d[1]) return null;
  return { q: R`$\mathbf x = ${K.row(x)}$, $W_{\text{gate}} = ${mat(G)}$, $W_{\text{up}} = ${mat(U)}$, $W_{\text{down}} = ${K.col(d)}$. Find the two hidden values and the output. Round to 2 decimals.`, a: [...h, y], l: ['h₁', 'h₂', 'y'], hint: 'The row x comes from the left: use the columns of the matrices.', sol: R`Gate $${g.join(', ')}$, SiLU $${g.map(v => n(silu(v))).join(', ')}$. Up $${u.join(', ')}$. Products $${h.map(v => n(v)).join(', ')}$. Output $${n(y)}$.` };
});
D('c3-l7', 2, 'A fair hidden width', r => {
  const d = r.pick([384, 512, 768, 1024, 1536, 3072, 4096]), h = 4 * d, v = 2 * h / 3, a = r.pick([64, 128, 256]);
  return { q: R`A plain block has width $${d}$ and hidden width $${h}$. Which hidden width gives SwiGLU equally many weights? Then round it up to a multiple of $${a}$. Round the first number to 2 decimals.`, a: [v, Math.ceil(v / a - 1e-9) * a], l: ['exact', 'rounded up'], hint: 'Three matrices share what two had.', sol: R`$\tfrac23\cdot${h} = ${n(v)}$. Next multiple of $${a}$: $${Math.ceil(v / a - 1e-9)}\cdot${a} = ${Math.ceil(v / a - 1e-9) * a}$.` };
});
D('c4-l5', 1, 'Depth without weights', r => {
  const T = r.i(2, 6), k = r.i(1, 8), l = r.i(1, 4), a = r.pick([4, 8, 16]), one = T * (k + 1) * l;
  return { q: R`A small network with $${l}$ layer${l > 1 ? 's' : ''} works in $${T}$ rounds. Each round updates the notes $${k}$ times and the answer once. How deep is one attempt, and how deep are $${a}$ attempts?`, a: [one, one * a], l: ['one attempt', a + ' attempts'], hint: 'Rounds times calls per round times layers.', sol: R`$${T}\cdot(${k} + 1)\cdot${l} = ${one}$, and $${a}\cdot${one} = ${one * a}$. The number of weights never changes.`, miss: [[[T * k * l, T * k * l * a], 'Count the answer update as well.']] };
});
D('c4-l12', 1, 'Count the votes', r => {
  const N = r.pick([20, 50, 100, 200, 1000]), w = r.i(2, 6), sh = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]), g = Math.round(N * sh), rest = N - g, each = Math.ceil(rest / w), win = g > each; if (g === each) return null;
  return { q: R`$${N}$ changed views of a puzzle are solved. $${g}$ of them give the right answer. The other $${rest}$ are spread as evenly as possible over $${w}$ wrong answers. How many votes does the strongest wrong answer get, and who wins?`, o: [[`${each} votes, the right answer wins`, win, 'The right answer only has to be the most frequent one.'], [`${each} votes, a wrong answer wins`, !win, 'The largest group of wrong votes decides.'], [`${rest} votes, a wrong answer wins`, false, 'The wrong votes are not all for the same answer.'], [`Nobody wins, because no answer has more than half of the votes`, false, 'A majority is not needed.']], hint: 'Divide the wrong votes by the number of wrong answers.', sol: R`$${rest}/${w} = ${n(rest / w)}$, so the strongest wrong answer has $${each}$ votes against $${g}$.` };
});
}
