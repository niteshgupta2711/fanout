// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum } = K;
const ms = v => { const m = sum(v) / v.length; return [m, Math.sqrt(sum(v.map(x => (x - m) ** 2)) / (v.length - 1))]; };

D('c2-l3', 1, 'Points or percent?', r => {
  const a = r.d(10, 60, 1), d = r.d(0.5, 8, 1), b = Math.round((a + d) * 10) / 10;
  return { q: R`Accuracy rises from $${a}\%$ to $${b}\%$. How many percentage points is that, and how many percent better than before? Round to 2 decimals.`, a: [b - a, 100 * (b - a) / a], l: ['points', 'percent'], hint: 'One is a difference, the other a difference divided by the old value.', sol: R`Points: $${n(b - a)}$. Relative: $${n(b - a)}/${a} = ${n(100 * (b - a) / a)}\%$. A paper must say which of the two it means.`, miss: [[[100 * (b - a) / a, b - a], 'You swapped the two.']] };
});
D('c3-l4', 3, 'First step of AdamW', r => {
  const w = r.nz(-6, 8), g = r.nz(-9, 9) / r.pick([1, 2, 10]), h = r.pick([0.1, 0.05, 0.2]), l = r.pick([0.1, 0.01, 0.5, 0.2]), v = w - h * l * w - h * Math.sign(g);
  return { q: R`First step of AdamW with $w = ${w}$, gradient $${n(g)}$, learning rate $\eta = ${h}$ and weight decay $\lambda = ${l}$. Ignore $\epsilon$. What is the new weight? Round to 2 decimals.`, a: v, hint: R`After bias correction, $\hat m = g$ and $\sqrt{\hat v} = |g|$. The decay is a separate term $\eta\lambda w$.`, sol: R`Decay: $${h}\cdot${l}\cdot${p(w)} = ${n(h * l * w, 4)}$. Adam part: $${h}\cdot(${Math.sign(g)}) = ${n(h * Math.sign(g))}$. New weight: $${w} - ${p(Math.round(h * l * w * 1e4) / 1e4, 4)} - ${p(h * Math.sign(g))} = ${n(v)}$.`, miss: [[w - h * g, 'That is plain SGD.'], [w - h * Math.sign(g), 'Subtract the weight decay as well.']] };
});
D('c3-l7', 2, 'Was the tuning fair?', r => {
  const a = r.pick([2, 3, 4, 5, 10]), b = r.pick([2, 3, 4]), c = r.pick([3, 5]), o = r.i(1, 6), v = a * b * c;
  return { q: R`For the new method you tried $${a}$ learning rates, $${b}$ weight decays and $${c}$ seeds each. The baseline got $${o}$ runs. How many runs did the new method get, and how many times as many is that? Round to 2 decimals.`, a: [v, v / o], l: ['runs', 'times'], hint: 'Every combination is one run.', sol: R`$${a}\cdot${b}\cdot${c} = ${v}$ runs, $${v}/${o} = ${n(v / o)}$ times as many. ${v / o > 1.5 ? 'A part of any gain may simply come from more tuning.' : ''}` };
});
D('c4-l1', 1, 'Mean and standard deviation', r => {
  const v = r.vec(4, 60, 90), [m, d] = ms(v); if (d < 1) return null;
  return { q: R`Four seeds give the scores $${v.join(', ')}$. Find the mean and the sample standard deviation. Round to 2 decimals.`, a: [m, d], l: ['mean', 'SD'], hint: R`Divide the squared deviations by $n - 1$.`, sol: R`Mean $${n(m)}$. Squared deviations add up to $${n(d * d * 3)}$; divided by $3$ and rooted: $${n(d)}$.`, miss: [[[m, d * Math.sqrt(0.75)], R`Divide by $n - 1 = 3$, not by $4$.`]] };
});
D('c4-l2', 1, 'Standard error', r => {
  const d = r.d(0.5, 9, 1), k = r.pick([3, 4, 5, 9, 10, 16, 25]);
  return { q: R`$${k}$ runs have a standard deviation of $${d}$. What is the standard error of their mean? Round to 2 decimals.`, a: d / Math.sqrt(k), hint: 'More runs make the mean steadier, but only by the root.', sol: R`$${d}/\sqrt{${k}} = ${n(d / Math.sqrt(k))}$.`, miss: [[d / k, R`Divide by $\sqrt n$.`]] };
});
D('c4-l3', 2, 'Interval for a paired gap', r => {
  const v = r.vec(5, -2, 8).map(x => x / 10), [m, d] = ms(v), h = 2.776 * d / Math.sqrt(5); if (d < 0.05 || Math.abs(m) < 0.05) return null;
  return { q: R`Five matched pairs give the differences $${v.join(', ')}$ (new minus old). Use $t^\star = 2.776$. Give the lower and the upper end of the 95% interval. Round to 2 decimals.`, a: [m - h, m + h], l: ['lower', 'upper'], hint: R`$\bar d \pm t^\star s_d/\sqrt 5$.`, sol: R`$\bar d = ${n(m)}$, $s_d = ${n(d, 4)}$, half width $2.776\cdot${n(d, 4)}/\sqrt5 = ${n(h)}$. Interval $${n(m - h)}$ to $${n(m + h)}$. ${m - h > 0 || m + h < 0 ? 'Zero is outside.' : 'Zero is inside, so the runs do not settle which method is better.'}` };
});
D('c4-l5', 2, 'Sign-flip test by hand', r => {
  const k = r.i(3, 5), d = Array.from({ length: k }, () => r.nz(-3, 9)), o = Math.abs(sum(d)); let c = 0; if (!o) return null;
  for (let m = 0; m < 2 ** k; m++) if (Math.abs(sum(d.map((x, i) => (m >> i & 1 ? -x : x)))) >= o) c++;
  return { q: R`The paired differences are $${d.join(', ')}$. Flip the signs in all $2^{${k}} = ${2 ** k}$ ways. How many patterns give a sum at least as large in size as yours, and what is the p-value? Round to 2 decimals.`, a: [c, c / 2 ** k], l: ['patterns', 'p'], hint: 'Your own pattern and its mirror image always count. Which flips lose little or nothing?', sol: R`Your sum has size $${o}$. $${c}$ of $${2 ** k}$ patterns reach it, so $p = ${n(c / 2 ** k)}$. The smallest possible value with $${k}$ pairs is $2/${2 ** k} = ${n(2 / 2 ** k)}$.`, miss: [[[c / 2, c / 2 / 2 ** k], 'Count sums in both directions.']] };
});
D('c4-l7', 2, 'How many seeds?', r => {
  const d = r.d(0.3, 2, 1), g = r.pick([0.3, 0.5, 0.8, 1, 1.5]), x = (2.8 * d / g) ** 2, v = Math.ceil(x); if (v < 2 || v > 200 || Math.abs(x - Math.round(x)) < 0.02) return null;
  return { q: R`In a pilot, the paired differences have SD $${d}$. You care about gaps of $${g}$ or more. How many seeds does the planning formula ask for (5% test, 80% power, rounded up)?`, a: v, l: 'seeds', hint: R`$n \approx (2.8\,s_d/\delta)^2$.`, sol: R`$(2.8\cdot${d}/${g})^2 = ${n(x)}$, rounded up: $${v}$. Half the gap would need four times as many.`, miss: [[Math.ceil(2.8 * d / g), 'Do not forget the square.']] };
});
D('c4-l8', 2, 'False alarms among many tests', r => {
  const m = r.i(2, 40), v = 1 - 0.95 ** m;
  return { q: R`You run $${m}$ independent tests at the 5% level. Nothing is really there. How likely is at least one false alarm, in percent? Which p-value limit does Bonferroni ask for, in percent? Round to 2 decimals.`, a: [100 * v, 5 / m], l: ['false alarm %', 'limit %'], hint: 'First find the probability that all tests stay quiet.', sol: R`$1 - 0.95^{${m}} = ${n(100 * v)}\%$. Bonferroni: $5\%/${m} = ${n(5 / m)}\%$.`, miss: [[[5 * m, 5 / m], 'Adding counts double alarms twice.']] };
});
D('c4-l9', 2, 'Noise of an accuracy', r => {
  const q = r.pick([0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95]), k = r.pick([100, 200, 400, 500, 1000, 2000, 5000, 10000]), v = 100 * Math.sqrt(q * (1 - q) / k);
  return { q: R`A model has $${100 * q}\%$ accuracy on $${k}$ test examples. What is the standard error, in percentage points? Round to 2 decimals.`, a: v, l: 'points', hint: R`$\sqrt{p(1-p)/n}$.`, sol: R`$\sqrt{${q}\cdot${n(1 - q)}/${k}} = ${n(v / 100, 4)}$, so $${n(v)}$ points. A 95% interval is about $\pm${n(1.96 * v)}$ points.` };
});
D('c4-l10', 2, 'Effective sample size', r => {
  const k = r.pick([2, 4, 5, 10, 20]), G = r.i(5, 60), q = r.pick([0.05, 0.1, 0.2, 0.5, 0.8]), N = k * G, v = N / (1 + (k - 1) * q);
  return { q: R`$${N}$ test questions come in groups of $${k}$ about the same document. Within a group the correlation is $${q}$. How many independent questions are they worth? Round to 2 decimals.`, a: v, hint: R`$N/(1 + (k-1)\rho)$.`, sol: R`$${N}/(1 + ${k - 1}\cdot${q}) = ${n(v)}$.`, miss: [[N / (1 + k * q), R`Use $k - 1$: an item is not correlated with itself in this count.`], [G, 'That is the worst case, with correlation 1.']] };
});
D('c4-l11', 3, 'Equal, better or unclear?', r => {
  const D0 = r.pick([0.5, 1, 1.5]), m = r.d(-1.5, 1.5, 1), h = r.d(0.1, 1.5, 1), lo = Math.round((m - h) * 10) / 10, hi = Math.round((m + h) * 10) / 10, eq = lo > -D0 && hi < D0; if (Math.abs(Math.abs(lo) - D0) < 0.05 || Math.abs(Math.abs(hi) - D0) < 0.05) return null; const non = lo > -D0;
  return { q: R`You planned a margin of $${D0}$ points. The 90% interval for new minus old (higher is better) runs from $${lo}$ to $${hi}$. What may you write?`, o: [['The two methods are equivalent within the margin.', eq, 'This needs the whole interval between minus and plus the margin.'], ['The new method is not worse by more than the margin, but equivalence is not shown.', !eq && non, 'This needs the lower end above minus the margin while the upper end lies outside.'], ['Neither equivalence nor non-inferiority is shown.', !non, 'This is the case when the lower end falls below minus the margin.'], ['The two methods are exactly equal.', false, 'No experiment can show an exact zero.']], hint: 'Compare each end of the interval with minus and plus the margin.', sol: R`The allowed range is $-${D0}$ to $${D0}$. The lower end $${lo}$ is ${non ? 'inside' : 'outside'}, the upper end $${hi}$ is ${hi < D0 ? 'inside' : 'outside'}.` };
});
D('c3-l8', 2, 'Why pairs help', r => {
  const a = r.vec(3, 40, 80), d = [r.i(1, 4), r.i(1, 4), r.i(1, 4)], b = a.map((x, i) => x + d[i]), [m, q] = ms(d), S = ms(a)[1]; if (S < 6 || q < 0.4) return null;
  return { q: R`Three seeds. Method A: $${a.join(', ')}$. Method B with the same seeds: $${b.join(', ')}$. Give the mean difference (B minus A) and the SD of the differences. Round to 2 decimals.`, a: [m, q], l: ['mean difference', 'SD of differences'], hint: 'Subtract seed by seed first.', sol: R`Differences $${d.join(', ')}$: mean $${n(m)}$, SD $${n(q)}$. The scores of A alone have an SD of $${n(S)}$. Pairing removes that part.` };
});
}
