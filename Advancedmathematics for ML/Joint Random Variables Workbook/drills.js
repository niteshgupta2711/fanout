// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, sum, dot, mat } = K;
const tab = T => '<table class="t"><tr><th></th><th>Y = 0</th><th>Y = 1</th></tr>' + T.map((q, i) => `<tr><th>X = ${i}</th><td>${n(q[0])}</td><td>${n(q[1])}</td></tr>`).join('') + '</table>';
const table = r => { const w = [r.i(1, 8), r.i(1, 8), r.i(1, 8)], z = 20 - sum(w); return z < 1 ? null : [[w[0] / 20, w[1] / 20], [w[2] / 20, z / 20]]; };

D('c1-l6', 1, 'Marginals of a small table', r => {
  const T = table(r); if (!T) return null;
  return { q: 'Joint probabilities:' + tab(T) + R`Find $P(X = 1)$ and $P(Y = 1)$.`, a: [T[1][0] + T[1][1], T[0][1] + T[1][1]], l: ['P(X = 1)', 'P(Y = 1)'], hint: 'Add along the row for X, down the column for Y.', sol: R`Row: $${n(T[1][0])} + ${n(T[1][1])} = ${n(T[1][0] + T[1][1])}$. Column: $${n(T[0][1])} + ${n(T[1][1])} = ${n(T[0][1] + T[1][1])}$.`, miss: [[[T[0][1] + T[1][1], T[1][0] + T[1][1]], 'You swapped rows and columns.']] };
});
D('c1-l8', 1, 'Conditional probability from a table', r => {
  const T = table(r); if (!T) return null; const c = T[0][1] + T[1][1];
  return { q: 'Joint probabilities:' + tab(T) + R`Find $P(X = 1 \mid Y = 1)$. Round to 2 decimals.`, a: T[1][1] / c, hint: R`Look only at the column $Y = 1$ and rescale it.`, sol: R`$${n(T[1][1])}/${n(c)} = ${n(T[1][1] / c)}$.`, miss: [[T[1][1], 'Divide by the total of the column you are in.'], [T[1][1] / (T[1][0] + T[1][1]), R`That is $P(Y=1\mid X=1)$, the reverse.`]] };
});
D('c1-l7', 2, 'Fill in a cell so that X and Y are independent', r => {
  const a = r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), b = r.pick([0.2, 0.3, 0.4, 0.5, 0.7]);
  return { q: R`$P(X = 1) = ${a}$ and $P(Y = 1) = ${b}$. If they are independent, what are $P(X=1, Y=1)$ and $P(X=0, Y=0)$?`, a: [a * b, (1 - a) * (1 - b)], l: ['both 1', 'both 0'], hint: 'Every cell is row total times column total.', sol: R`$${a}\cdot${b} = ${n(a * b)}$ and $${n(1 - a)}\cdot${n(1 - b)} = ${n((1 - a) * (1 - b))}$.`, miss: [[[a * b, 1 - a * b], 'Both 0 is not the opposite of both 1. Multiply the two other totals.']] };
});
D('c1-l11', 2, 'Rectangle from the joint CDF', r => {
  const a = r.d(0.05, 0.2, 2), b = K.round(a + r.d(0.05, 0.3, 2)), c = K.round(a + r.d(0.05, 0.3, 2)), v = r.d(0.05, 0.3, 2), d = K.round(b + c - a + v); if (d > 1) return null;
  return { q: R`$F(1,1) = ${a}$, $F(1,3) = ${b}$, $F(4,1) = ${c}$, $F(4,3) = ${d}$. Find $P(1 \lt X \le 4,\ 1 \lt Y \le 3)$.`, a: v, hint: 'Big corner, minus two strips, plus the small corner that was removed twice.', sol: R`$${d} - ${b} - ${c} + ${a} = ${n(v)}$.`, miss: [[d - b - c, 'The lower left corner was taken away twice. Add it back.'], [d - a, 'You still have to remove both strips.']] };
});
D('c2-l2', 2, 'Normalize a joint density', r => {
  const a = r.i(1, 3), b = r.i(1, 3), i = r.i(0, 2), j = r.i(1, 2), v = (i + 1) * (j + 1) / (a ** (i + 1) * b ** (j + 1)); if (v < 0.04) return null;
  const f = ['', 'x', 'x^2'][i] + ['', 'y', 'y^2'][j];
  return { q: R`$f(x,y) = c\,${f}$ on $0 \le x \le ${a}$, $0 \le y \le ${b}$. Find $c$. Round to 2 decimals.`, a: v, l: 'c =', hint: 'The total volume must be 1. The integral splits into two simple ones.', sol: R`$c\cdot\tfrac{${a}^{${i + 1}}}{${i + 1}}\cdot\tfrac{${b}^{${j + 1}}}{${j + 1}} = 1$, so $c = ${n(v)}$.`, miss: [[1 / v, 'You found the integral. Take one over it.']] };
});
D('c3-l5', 2, 'Variance of a combination', r => {
  const a = r.nz(-4, 4), b = r.nz(-4, 4), x = r.i(1, 9), y = r.i(1, 9);
  return { q: R`$X$ and $Y$ are independent with variances $${x}$ and $${y}$. Find $\mathrm{Var}(${n(a)}X${s(b)}Y)$.`, a: a * a * x + b * b * y, hint: 'Square the coefficients. Then everything is added.', sol: R`$${p(a)}^2\cdot${x} + ${p(b)}^2\cdot${y} = ${a * a * x + b * b * y}$.`, miss: [[a * a * x - b * b * y, 'Variances never subtract, even for a difference.'], [a * x + b * y, 'Square the coefficients.']] };
});
D('c3-l10', 3, 'Law of total variance', r => {
  const w = r.pick([0.2, 0.25, 0.4, 0.5, 0.6]), m = r.vec(2, 0, 12), v = r.vec(2, 1, 9), W = w * v[0] + (1 - w) * v[1], M = w * m[0] + (1 - w) * m[1], B = w * (1 - w) * (m[0] - m[1]) ** 2; if (m[0] === m[1]) return null;
  return { q: R`A share $${w}$ comes from group 1 (mean $${m[0]}$, variance $${v[0]}$), the rest from group 2 (mean $${m[1]}$, variance $${v[1]}$). Find the overall mean and variance. Round to 2 decimals.`, a: [M, W + B], l: ['mean', 'variance'], hint: 'Average of the variances, plus variance of the averages.', sol: R`Mean $${n(M)}$. Inside the groups: $${n(W)}$. Between the groups: $${w}\cdot${n(1 - w)}\cdot(${m[0]} - ${m[1]})^2 = ${n(B)}$. Total $${n(W + B)}$.`, miss: [[[M, W], 'Add the spread between the two group means.']] };
});
D('c4-l2', 1, 'Covariance by the shortcut', r => {
  const a = r.nz(-5, 6), b = r.nz(-5, 6), c = r.nz(-8, 9);
  return { q: R`$E[XY] = ${a * b + c}$, $E[X] = ${a}$, $E[Y] = ${b}$. Find $\mathrm{Cov}(X, Y)$.`, a: c, hint: 'Average of the product minus product of the averages.', sol: R`$${a * b + c} - ${p(a)}\cdot${p(b)} = ${c}$.`, miss: [[a * b + c, 'Take away the product of the means.']] };
});
D('c4-l5', 2, 'Variance of a sum with covariance', r => {
  const x = r.i(1, 9), y = r.i(1, 9), m = Math.floor(Math.sqrt(x * y)), c = r.nz(-m, m), k = r.pick([1, -1]);
  return { q: R`$\mathrm{Var}(X) = ${x}$, $\mathrm{Var}(Y) = ${y}$, $\mathrm{Cov}(X,Y) = ${c}$. Find $\mathrm{Var}(X ${k > 0 ? '+' : '-'} Y)$.`, a: x + y + 2 * k * c, hint: 'Both variances are added. The covariance counts twice, with the sign of the combination.', sol: R`$${x} + ${y} ${k > 0 ? '+' : '-'} 2\cdot${p(c)} = ${x + y + 2 * k * c}$.`, miss: [[x + y, 'Add the covariance term.'], [x + y + k * c, 'The covariance counts twice.']] };
});
D('c4-l7', 1, 'From covariance to correlation', r => {
  const a = r.i(1, 9), b = r.i(1, 9), c = r.nz(-a * b, a * b), v = c / (a * b); if (Math.abs(v) < 0.04) return null;
  return { q: R`$\mathrm{Cov}(X,Y) = ${c}$, $\mathrm{Var}(X) = ${a * a}$, $\mathrm{Var}(Y) = ${b * b}$. Find the correlation. Round to 2 decimals.`, a: v, hint: 'Divide by both standard deviations.', sol: R`$${c}/(${a}\cdot${b}) = ${n(v)}$.`, miss: [[c / (a * a * b * b), 'Divide by the standard deviations, not the variances.']] };
});
D('c4-l14', 4, 'The mix with the least variance', r => {
  const x = r.i(1, 16), y = r.i(1, 16), c = r.i(-3, 3), d = x + y - 2 * c; if (d <= 0 || c * c >= x * y) return null; const w = (y - c) / d, V = (x * y - c * c) / d; if ((w && Math.abs(w) < 0.04) || x === y) return null;
  return { q: R`$\mathrm{Var}(X) = ${x}$, $\mathrm{Var}(Y) = ${y}$, $\mathrm{Cov}(X,Y) = ${c}$. Which weight $w$ on $X$ (and $1-w$ on $Y$) gives the smallest variance, and what is it? Round to 2 decimals.`, a: [w, V], l: ['w', 'variance'], hint: R`Write the variance of $wX + (1-w)Y$ and set its derivative to zero.`, sol: R`$w = \dfrac{\sigma_Y^2 - c}{\sigma_X^2 + \sigma_Y^2 - 2c} = \dfrac{${n(y - c)}}{${d}} = ${n(w)}$. The variance there is $\dfrac{${x}\cdot${y} - ${p(c)}^2}{${d}} = ${n(V)}$.${w > 1 || w < 0 ? ' The weight lies outside 0 to 1: you would bet against one of the two.' : ''}` };
});
D('c5-l1', 1, 'Standardize', r => {
  const m = r.i(10, 100), sd = r.i(2, 15), z = r.pick([-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]), x = m + z * sd;
  return { q: R`Scores have mean $${m}$ and standard deviation $${sd}$. What is the z-score of $${n(x)}$?`, a: z, l: 'z =', hint: 'How many standard deviations from the mean?', sol: R`$(${n(x)} - ${m})/${sd} = ${z}$.`, miss: [[-z, 'Value minus mean, not mean minus value.'], [z * sd, 'Divide by the standard deviation.']] };
});
D('c5-l4', 2, 'Difference of two normals', r => {
  const a = r.i(5, 40), b = r.i(5, 40), [x, y, z] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [1, 2, 0], [2, 3, 0], [4, 4, 0]]), v = Math.hypot(x, y);
  return { q: R`$X \sim N(${a}, ${x}^2)$ and $Y \sim N(${b}, ${y}^2)$ are independent. Give the mean and the standard deviation of $X - Y$. Round to 2 decimals.`, a: [a - b, v], l: ['mean', 'sd'], hint: 'Means subtract. Variances add.', sol: R`Mean $${a} - ${b} = ${a - b}$. Variance $${x * x} + ${y * y} = ${x * x + y * y}$, so sd $${n(v)}$.`, miss: [[[a - b, Math.abs(x - y)], 'Standard deviations do not subtract. Add the variances, then take the root.'], [[a - b, x + y], 'Add the variances, not the standard deviations.']] };
});
D('c6-l7', 3, 'Condition a Gaussian pair', r => {
  const m = r.vec(2, -5, 9), a = r.i(1, 5), b = r.i(1, 5), q = r.pick([-0.8, -0.6, -0.5, 0.5, 0.6, 0.8]), k = r.pick([-2, -1, 1, 2]), x = m[0] + k * a, M = m[1] + q * b * k, V = b * b * (1 - q * q); if (M && Math.abs(M) < 0.04) return null;
  return { q: R`$X$ has mean $${m[0]}$ and sd $${a}$; $Y$ has mean $${m[1]}$ and sd $${b}$; they are jointly Gaussian with $\rho = ${q}$. You observe $X = ${x}$. Find the mean and variance of $Y$ now. Round to 2 decimals.`, a: [M, V], l: ['mean', 'variance'], hint: R`Turn $X$ into a z-score, multiply by $\rho$, turn back into the units of $Y$.`, sol: R`$z = ${k}$. Mean $${m[1]} + ${p(q)}\cdot${b}\cdot${p(k)} = ${n(M)}$. Variance $${b}^2(1 - ${n(q * q)}) = ${n(V)}$. The variance does not depend on the value you saw.`, miss: [[[m[1] + b * k, V], R`Multiply the shift by $\rho$. The guess moves back towards the mean.`]] };
});
D('c6-l11', 3, 'Combine a belief with a measurement', r => {
  const m = r.i(0, 20), v = r.pick([1, 2, 4, 9]), x = r.i(0, 20), e = r.pick([1, 2, 4, 9]); if (m === x) return null; const k = v / (v + e), M = m + k * (x - m), V = v * e / (v + e);
  return { q: R`Your belief is $N(${m}, ${v})$ (mean, variance). A sensor with noise variance $${e}$ reads $${x}$. Find the new mean and variance. Round to 2 decimals.`, a: [M, V], l: ['mean', 'variance'], hint: 'Move towards the reading by the share v/(v + noise).', sol: R`Share $${v}/(${v} + ${e}) = ${n(k)}$. Mean $${m} + ${n(k)}\cdot${p(x - m)} = ${n(M)}$. Variance $${v}\cdot${e}/${v + e} = ${n(V)}$, smaller than both.`, miss: [[[(m + x) / 2, V], 'Weight the two by how certain each one is.']].filter(() => v !== e) };
});
}
