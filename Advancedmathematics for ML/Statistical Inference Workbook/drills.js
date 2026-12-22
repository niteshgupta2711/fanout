// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, sum } = K;
const mean = v => sum(v) / v.length, svar = v => sum(v.map(x => (x - mean(v)) ** 2)) / (v.length - 1);

D('c1-l9', 1, 'Mean squared error', r => {
  const b = r.pick([-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3]), v = r.i(1, 12);
  return { q: R`An estimator has bias $${b}$ and variance $${v}$. Find its mean squared error.`, a: v + b * b, hint: 'Variance plus the square of something.', sol: R`$${v} + ${p(b)}^2 = ${n(v + b * b)}$.`, miss: b ? [[v + b, 'Square the bias before adding.']] : [] };
});
D('c2-l5', 1, 'Sample variance by hand', r => {
  const v = r.vec(4, 1, 12), q = svar(v); if (!q) return null;
  return { q: R`Find the mean and the sample variance of $${v.join(', ')}$. Round to 2 decimals.`, a: [mean(v), q], l: ['mean', 'variance'], hint: 'Squared distances from the mean, added, then divided by n − 1.', sol: R`Mean $${n(mean(v))}$. Squared distances add up to $${n(q * 3)}$. Divide by $3$: $${n(q)}$.`, miss: [[[mean(v), q * 3 / 4], 'Divide by n − 1, not n.'], [[mean(v), Math.sqrt(q)], 'That is the standard deviation.']] };
});
D('c2-l1', 1, 'Standard error of a mean', r => {
  const sd = r.i(2, 30), k = r.pick([4, 9, 16, 25, 50, 64, 100, 200, 400]);
  return { q: R`The population standard deviation is $${sd}$ and the sample size is $${k}$. Find the standard error of the mean. Round to 2 decimals.`, a: sd / Math.sqrt(k), hint: 'Divide by the square root of the sample size.', sol: R`$${sd}/\sqrt{${k}} = ${n(sd / Math.sqrt(k))}$.`, miss: [[sd / k, 'Divide by the square root of n, not by n.'], [sd * sd / k, 'That is the variance of the mean.']] };
});
D('c2-l2', 2, 'How many more samples?', r => {
  const k = r.pick([10, 20, 25, 40, 50, 100, 200]), f = r.pick([2, 3, 4, 5, 10]);
  return { q: R`With $${k}$ samples your standard error is too big by a factor of $${f}$. How many samples do you need in total?`, a: k * f * f, hint: 'The error falls with the square root of n.', sol: R`You need $${f}^2 = ${f * f}$ times as many: $${k * f * f}$.`, miss: [[k * f, R`That improves the error only by $\sqrt{${f}}$.`]] };
});
D('c2-l4', 3, 'Effective sample size', r => {
  const k = r.pick([10, 20, 50, 100, 200, 1000]), q = r.pick([0.01, 0.05, 0.1, 0.2, 0.5]), v = k / (1 + (k - 1) * q);
  return { q: R`$${k}$ measurements all have correlation $${q}$ with one another. How many independent measurements are they worth? Round to 2 decimals.`, a: v, hint: R`$n/(1 + (n-1)\rho)$.`, sol: R`$${k}/(1 + ${k - 1}\cdot${q}) = ${n(v)}$. Even with endless data you would never get past $1/${q} = ${n(1 / q)}$.` };
});
D('c3-l4', 2, 't statistic', r => {
  const m0 = r.i(10, 60), d = r.nz(-6, 8), sd = r.i(2, 12), k = r.pick([4, 9, 16, 25, 36]), t = d / (sd / Math.sqrt(k)); if (Math.abs(t) < 0.05) return null;
  return { q: R`A sample of $${k}$ has mean $${m0 + d}$ and sample standard deviation $${sd}$. Compute $t$ for the claim $\mu = ${m0}$, and give the degrees of freedom. Round to 2 decimals.`, a: [t, k - 1], l: ['t', 'df'], hint: 'Distance from the claim, measured in standard errors.', sol: R`Standard error $${sd}/\sqrt{${k}} = ${n(sd / Math.sqrt(k))}$. $t = ${d}/${n(sd / Math.sqrt(k))} = ${n(t)}$ with $${k - 1}$ degrees of freedom.`, miss: [[[d / sd, k - 1], 'Divide by the standard error, not the standard deviation.'], [[t, k], 'One degree of freedom went into the mean.']] };
});
D('c3-l9', 3, 'Finite population correction', r => {
  const N = r.pick([100, 200, 400, 500, 1000]), k = r.pick([20, 25, 50, 64, 90]), sd = r.i(4, 30), v = sd / Math.sqrt(k) * Math.sqrt((N - k) / (N - 1));
  return { q: R`You draw $${k}$ of the $${N}$ employees without replacement. The population standard deviation is $${sd}$. Find the standard error of the mean. Round to 2 decimals.`, a: v, hint: R`Multiply the usual formula by $\sqrt{(N-n)/(N-1)}$.`, sol: R`$\tfrac{${sd}}{\sqrt{${k}}}\cdot\sqrt{\tfrac{${N - k}}{${N - 1}}} = ${n(sd / Math.sqrt(k))}\cdot${n(Math.sqrt((N - k) / (N - 1)), 3)} = ${n(v)}$.`, miss: [[sd / Math.sqrt(k), 'You already saw a good part of the population. Use the correction.']] };
});
D('c4-l5', 2, 'Compare two values by likelihood', r => {
  const N = r.i(4, 9), k = r.i(1, N - 1), [a, b] = r.pick([[0.5, 0.25], [0.6, 0.3], [0.8, 0.4], [0.75, 0.5], [0.2, 0.4]]), v = (a / b) ** k * ((1 - a) / (1 - b)) ** (N - k); if (v < 0.05 || v > 200) return null;
  return { q: R`A coin gives $${k}$ heads in $${N}$ flips. How many times more likely is this data under $p = ${a}$ than under $p = ${b}$? Round to 2 decimals.`, a: v, hint: 'Write both likelihoods and divide. The counting factor cancels.', sol: R`$\left(\tfrac{${a}}{${b}}\right)^{${k}}\left(\tfrac{${n(1 - a)}}{${n(1 - b)}}\right)^{${N - k}} = ${n(v)}$. ${v > 1 ? R`The data favours $${a}$.` : R`Below 1: the data favours $${b}$.`}`, miss: [[1 / v, 'You divided the other way round.']] };
});
D('c5-l5', 2, 'Maximum likelihood for waiting times', r => {
  const v = r.vec(4, 1, 15), l = 4 / sum(v); if (l < 0.04) return null;
  return { q: R`Waiting times $${v.join(', ')}$ come from an exponential law. Find the maximum likelihood estimate of the rate $\lambda$. Round to 2 decimals.`, a: l, hint: 'One over the average wait.', sol: R`Mean $${n(mean(v))}$, so $\hat\lambda = 4/${sum(v)} = ${n(l)}$.`, miss: [[mean(v), 'That is the mean wait. The rate is one over it.']] };
});
D('c5-l10', 3, 'Standard error from curvature', r => {
  const N = r.pick([50, 100, 200, 400]), k = Math.round(N * r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.7])), q = k / N, se = Math.sqrt(q * (1 - q) / N);
  return { q: R`$${k}$ successes in $${N}$ trials. Give $\hat p$ and its standard error in <b>percent</b>. Round to 2 decimals.`, a: [100 * q, 100 * se], l: ['p̂ in %', 'SE in %'], hint: R`The information is $n/(p(1-p))$. The standard error is one over its root.`, sol: R`$\hat p = ${n(100 * q)}\%$. $\sqrt{${n(q)}\cdot${n(1 - q)}/${N}} = ${n(se, 4)} = ${n(100 * se)}\%$.` };
});
D('c6-l2', 1, 'A 95% interval', r => {
  const m = r.i(20, 90), sd = r.i(4, 20), k = r.pick([16, 25, 36, 64, 100, 225]), e = 1.96 * sd / Math.sqrt(k);
  return { q: R`Sample mean $${m}$, known $\sigma = ${sd}$, $n = ${k}$. Give the 95% interval, using $1.96$. Round to 2 decimals.`, a: [m - e, m + e], l: ['from', 'to'], hint: 'Mean plus and minus 1.96 standard errors.', sol: R`Standard error $${n(sd / Math.sqrt(k))}$, margin $${n(e)}$: from $${n(m - e)}$ to $${n(m + e)}$.`, miss: [[[m - 1.96 * sd, m + 1.96 * sd], 'Divide the standard deviation by the root of n first.']] };
});
D('c6-l6', 2, 'Plan the sample size', r => {
  const sd = r.i(5, 40), e = r.i(1, 6), v = Math.ceil((1.96 * sd / e) ** 2 - 1e-9); if (v < 10) return null;
  return { q: R`$\sigma = ${sd}$. How many samples do you need for a 95% margin of at most $${e}$? Use $1.96$ and round up.`, a: v, hint: R`Solve $1.96\,\sigma/\sqrt n \le ${e}$ for $n$.`, sol: R`$n \ge (1.96\cdot${sd}/${e})^2 = ${n((1.96 * sd / e) ** 2)}$, so $n = ${v}$.`, miss: [[v - 1, 'Round up, not down. Otherwise the margin is slightly too big.']] };
});
D('c6-l9', 2, 'Zero failures seen', r => {
  const k = r.i(15, 95), v = 100 * (1 - 0.05 ** (1 / k));
  return { q: R`You test a system $${k}$ times and see no failure. What is the exact 95% upper bound on the failure rate, in percent? Round to 2 decimals.`, a: v, hint: R`Which rate $p$ would give zero failures with probability only $0.05$?`, sol: R`$(1-p)^{${k}} = 0.05$ gives $p = 1 - 0.05^{1/${k}} = ${n(v)}\%$. The quick rule $3/n$ says $${n(300 / k)}\%$.`, miss: [[0, 'No failure seen does not mean the rate is zero.'], [300 / k, 'That is the quick rule of three. It is close. The question asks for the exact bound.']] };
});
D('c7-l1', 2, 'Interval for a difference', r => {
  const a = r.i(40, 90), b = r.i(40, 90), x = r.i(2, 9), y = r.i(2, 9), se = Math.hypot(x, y) / 5, d = a - b, e = 1.96 * se; if (!d) return null;
  return { q: R`Group A: mean $${a}$, $\sigma = ${x}$, $n = 25$. Group B: mean $${b}$, $\sigma = ${y}$, $n = 25$. Give the 95% interval for A minus B. Use $1.96$ and round to 2 decimals.`, a: [d - e, d + e], l: ['from', 'to'], hint: 'The two variances of the means add up.', sol: R`Standard error $\sqrt{${x * x}/25 + ${y * y}/25} = ${n(se)}$. Margin $${n(e)}$. From $${n(d - e)}$ to $${n(d + e)}$. ${(d - e) * (d + e) > 0 ? 'Zero is outside, so the difference is clear.' : 'Zero is inside, so the data does not settle it.'}` };
});
D('c7-l3', 2, 'Paired differences', r => {
  const v = r.vec(4, -2, 7), m = mean(v), sd = Math.sqrt(svar(v)); if (!sd || Math.abs(m) < 0.3) return null; const t = m / (sd / 2); if (Math.abs(t) > 40) return null;
  return { q: R`Four users were measured before and after. The differences are $${v.join(', ')}$. Compute the paired $t$ statistic for "no change". Round to 2 decimals.`, a: t, hint: 'Treat the four differences as one sample.', sol: R`Mean $${n(m)}$, sample sd $${n(sd)}$, standard error $${n(sd)}/2 = ${n(sd / 2)}$. $t = ${n(t)}$ with $3$ degrees of freedom.`, miss: [[m / sd, 'Divide the standard deviation by the root of 4 first.']] };
});
}
