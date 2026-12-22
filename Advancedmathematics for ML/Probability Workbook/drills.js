// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, sum } = K;
const C = (a, b) => { let v = 1; for (let i = 1; i <= b; i++) v = v * (a - b + i) / i; return Math.round(v); }, fact = k => (k < 2 ? 1 : k * fact(k - 1));

D('c1-l6', 1, 'Union of two events', r => {
  const a = r.d(0.2, 0.7), b = r.d(0.2, 0.7), c = r.d(0.05, Math.min(a, b), 2), u = a + b - c; if (u > 0.96 || c >= Math.min(a, b)) return null;
  return { q: R`$P(A) = ${a}$, $P(B) = ${b}$, $P(A\cap B) = ${c}$. Find $P(A\cup B)$ and the probability that neither happens.`, a: [u, 1 - u], l: ['union', 'neither'], hint: 'Add, then take away what you counted twice.', sol: R`$${a} + ${b} - ${c} = ${n(u)}$. Neither: $1 - ${n(u)} = ${n(1 - u)}$.`, miss: [[[a + b, 1 - a - b], 'The overlap was counted twice. Subtract it once.']] };
});
D('c1-l5', 2, 'How many teams?', r => {
  const N = r.i(5, 12), k = r.i(2, 4), o = r.u() < 0.5, v = o ? fact(N) / fact(N - k) : C(N, k);
  return { q: o ? R`$${N}$ runners compete. In how many ways can the first $${k}$ places be filled?` : R`In how many ways can you choose a group of $${k}$ from $${N}$ people?`, a: v, hint: 'Does the order matter here?', sol: o ? R`Order matters: $${Array.from({ length: k }, (_, i) => N - i).join('\\cdot')} = ${v}$.` : R`Order does not matter: $\binom{${N}}{${k}} = \dfrac{${Array.from({ length: k }, (_, i) => N - i).join('\\cdot')}}{${fact(k)}} = ${v}$.`, miss: [[o ? C(N, k) : fact(N) / fact(N - k), o ? 'First and second place are different, so order matters.' : 'You counted each group several times, once per order.']] };
});
D('c1-l8', 2, 'At least one', r => {
  const q = r.pick([0.05, 0.1, 0.2, 0.25, 0.3]), k = r.i(3, 10), v = 1 - (1 - q) ** k;
  return { q: R`Each request fails with probability $${q}$, independently. What is the probability of at least one failure in $${k}$ requests? Round to 2 decimals.`, a: v, hint: 'Work out the probability of no failure at all.', sol: R`$1 - ${n(1 - q)}^{${k}} = ${n(v)}$.`, miss: [[q * k, 'Adding counts double failures twice, and can even pass 1.'], [1 - v, 'That is the probability of no failure.']] };
});
D('c2-l1', 1, 'Condition on a row of a table', r => {
  const a = r.i(4, 40), b = r.i(4, 40), c = r.i(4, 40), d = r.i(4, 40);
  return { q: R`Of the emails, $${a}$ are spam with a link, $${b}$ spam without, $${c}$ normal with a link and $${d}$ normal without. Given that an email has a link, how likely is spam? Round to 2 decimals.`, a: a / (a + c), hint: 'Look only at emails with a link.', sol: R`$${a}/(${a} + ${c}) = ${n(a / (a + c))}$.`, miss: [[a / (a + b), 'You conditioned on spam. The condition here is the link.'], [a / (a + b + c + d), 'Divide by the emails with a link only.']] };
});
D('c2-l3', 2, 'Total probability', r => {
  const w = r.pick([0.2, 0.3, 0.4, 0.6, 0.7]), a = r.d(0.1, 0.95), b = r.d(0.05, 0.9); if (a === b) return null; const v = w * a + (1 - w) * b;
  return { q: R`A share $${w}$ of users are new. New users click with probability $${a}$, the others with probability $${b}$. What is the overall click probability? Round to 2 decimals.`, a: v, hint: 'Average the two rates, weighted by group size.', sol: R`$${w}\cdot${a} + ${n(1 - w)}\cdot${b} = ${n(v)}$.`, miss: [[(a + b) / 2, 'The groups have different sizes. Use them as weights.']] };
});
D('c2-l6', 2, 'What does a positive test mean?', r => {
  const b = r.pick([0.01, 0.02, 0.05, 0.1, 0.2]), t = r.pick([0.8, 0.9, 0.95, 0.99]), f = r.pick([0.01, 0.02, 0.05, 0.1]), v = b * t / (b * t + (1 - b) * f);
  return { q: R`A condition has base rate $${b}$. The test catches $${t}$ of the cases and gives a false alarm in $${f}$ of healthy people. A test is positive. How likely is the condition? Round to 2 decimals.`, a: v, hint: 'Imagine 10,000 people and count the positives of each kind.', sol: R`True positives $${b}\cdot${t} = ${n(b * t, 4)}$, false positives $${n(1 - b)}\cdot${f} = ${n((1 - b) * f, 4)}$. Share: $${n(v)}$.`, miss: [[t, 'That is the chance of a positive test given the condition, the reverse question.']] };
});
D('c2-l7', 3, 'Bayes with odds', r => {
  const a = r.i(1, 5), b = r.i(5, 40), k = r.pick([2, 3, 5, 10, 20]), m = r.pick([2, 0.5, 3, 4]), o = a / b * k * m, v = o / (1 + o);
  return { q: R`Prior odds are $${a}:${b}$. Two independent pieces of evidence have likelihood ratios $${k}$ and $${m}$. Find the posterior probability. Round to 2 decimals.`, a: v, hint: 'Multiply the odds, then turn odds into a probability.', sol: R`Odds $\tfrac{${a}}{${b}}\cdot${k}\cdot${m} = ${n(o, 3)}$. Probability $${n(o, 3)}/(1 + ${n(o, 3)}) = ${n(v)}$.`, miss: [[o, 'Those are odds. Divide by one plus the odds.']] };
});
D('c3-l4', 2, 'Normalize a density and use it', r => {
  const b = r.i(1, 5), k = r.i(1, 3), c = (k + 1) / b ** (k + 1), t = b * r.pick([0.5, 0.6, 0.8]), v = 1 - (t / b) ** (k + 1); if (c < 0.03) return null;
  return { q: R`$f(x) = c\,x${k > 1 ? '^' + k : ''}$ on $[0, ${b}]$ is a density. Find $c$ and $P(X \gt ${n(t)})$. Round to 2 decimals.`, a: [c, v], l: ['c', 'probability'], hint: 'The whole area must be 1.', sol: R`$c\cdot\tfrac{${b}^{${k + 1}}}{${k + 1}} = 1$ gives $c = ${n(c)}$. Then $P(X \gt ${n(t)}) = 1 - (${n(t)}/${b})^{${k + 1}} = ${n(v)}$.`, miss: [[[c, 1 - v], 'That is the area on the left. You need the right side.']] };
});
D('c3-l12', 3, 'Sample with the inverse CDF', r => {
  const l = r.pick([0.5, 1, 2, 4, 0.25]), u = r.d(0.1, 0.95, 2), x = -Math.log(1 - u) / l;
  return { q: R`Turn the uniform number $u = ${u}$ into a draw from the exponential law with rate $${l}$ by the inverse CDF. Round to 2 decimals.`, a: x, hint: R`Solve $1 - e^{-\lambda x} = u$ for $x$.`, sol: R`$x = -\ln(1 - ${u})/${l} = ${n(x)}$.`, miss: [[-Math.log(u) / l, R`That uses $u$ in place of $1-u$. It is also a valid sampler, but not the inverse of the CDF.`]] };
});
D('c5-l6', 1, 'Mean and variance from a table', r => {
  const X = r.sh([-2, -1, 0, 1, 2, 3, 5, 10]).slice(0, 3).sort((a, b) => a - b), P = r.pick([[0.2, 0.3, 0.5], [0.5, 0.25, 0.25], [0.1, 0.6, 0.3], [0.4, 0.4, 0.2]]), m = sum(X.map((x, i) => x * P[i])), v = sum(X.map((x, i) => x * x * P[i])) - m * m; if (m && Math.abs(m) < 0.04) return null;
  return { q: R`$X$ takes the values $${X.join(', ')}$ with probabilities $${P.join(', ')}$. Find the mean and the variance. Round to 2 decimals.`, a: [m, v], l: ['mean', 'variance'], hint: 'Average the values, average the squares, then subtract the squared mean.', sol: R`Mean $${n(m)}$. $E[X^2] = ${n(v + m * m)}$. Variance $${n(v + m * m)} - ${p(m)}^2 = ${n(v)}$.`, miss: [[[m, v + m * m], 'Subtract the square of the mean.'], [[m, Math.sqrt(v)], 'That is the standard deviation.']] };
});
D('c5-l7', 1, 'Shift and scale', r => {
  const m = r.i(-5, 10), v = r.i(1, 9), a = r.nz(-4, 5), b = r.i(-9, 9);
  return { q: R`$E[X] = ${m}$ and $\mathrm{Var}(X) = ${v}$. Find the mean and variance of $Y = ${n(a)}X${b ? s(b) : ''}$.`, a: [a * m + b, a * a * v], l: ['mean', 'variance'], hint: 'A shift moves the mean only. A scale enters the variance squared.', sol: R`Mean $${a}\cdot${p(m)}${b ? s(b) : ''} = ${a * m + b}$. Variance $${p(a)}^2\cdot${v} = ${a * a * v}$.`, miss: [[[a * m + b, a * v], 'Square the scale factor in the variance.']] };
});
D('c6-l3', 2, 'Binomial probability', r => {
  const N = r.i(3, 9), k = r.i(0, N), q = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), v = C(N, k) * q ** k * (1 - q) ** (N - k); if (v < 0.04) return null;
  return { q: R`A model answers each question correctly with probability $${q}$. What is the probability of exactly $${k}$ right out of $${N}$? Round to 2 decimals.`, a: v, hint: 'Number of arrangements times the probability of one arrangement.', sol: R`$\binom{${N}}{${k}}\cdot${q}^{${k}}\cdot${n(1 - q)}^{${N - k}} = ${C(N, k)}\cdot${n(q ** k * (1 - q) ** (N - k), 5)} = ${n(v)}$.`, miss: C(N, k) > 1 ? [[q ** k * (1 - q) ** (N - k), 'That is one particular order. Multiply by the number of orders.']] : [] };
});
D('c6-l10', 2, 'Poisson with a time window', r => {
  const l = r.pick([1, 2, 3, 4, 6]), t = r.pick([0.5, 1, 1.5, 2]), m = l * t, k = r.i(0, 4), v = Math.exp(-m) * m ** k / fact(k); if (v < 0.04) return null;
  return { q: R`Errors arrive at $${l}$ per hour on average. What is the probability of exactly $${k}$ in $${t}$ hours? Round to 2 decimals.`, a: v, hint: 'First find the expected number in this window.', sol: R`Expected number $${l}\cdot${t} = ${n(m)}$. $e^{-${n(m)}}\,${n(m)}^{${k}}/${k}! = ${n(v)}$.`, miss: [[Math.exp(-l) * l ** k / fact(k), 'You used the rate for one hour. Multiply by the length of the window.']] };
});
D('c7-l5', 2, 'Waiting time', r => {
  const m = r.pick([2, 4, 5, 8, 10, 20]), t = r.pick([1, 2, 3, 5, 6, 10]), v = Math.exp(-t / m); if (v < 0.04) return null;
  return { q: R`Waiting times are exponential with mean $${m}$ minutes. What is the probability of waiting longer than $${t}$ minutes? Round to 2 decimals.`, a: v, hint: 'The rate is one over the mean.', sol: R`$e^{-${t}/${m}} = ${n(v)}$. It is the same after you have already waited an hour.`, miss: [[1 - v, 'That is the probability of a shorter wait.'], [Math.exp(-t * m), 'The rate is one over the mean, not the mean.']] };
});
D('c8-l9', 3, 'KL divergence of two coins', r => {
  const a = r.pick([0.1, 0.2, 0.5, 0.8, 0.9]), b = r.pick([0.25, 0.4, 0.5, 0.6, 0.75]); if (Math.abs(a - b) < 0.2) return null; const v = a * Math.log(a / b) + (1 - a) * Math.log((1 - a) / (1 - b));
  return { q: R`Find $D_{KL}(p\,\|\,q)$ in nats for coins with $p = ${a}$ and $q = ${b}$ for heads. Round to 2 decimals.`, a: v, hint: R`$\sum p\ln(p/q)$, over heads and tails.`, sol: R`$${a}\ln\tfrac{${a}}{${b}} + ${n(1 - a)}\ln\tfrac{${n(1 - a)}}{${n(1 - b)}} = ${n(v)}$.`, miss: [[b * Math.log(b / a) + (1 - b) * Math.log((1 - b) / (1 - a)), 'You swapped the two. KL is not symmetric.']] };
});
}
