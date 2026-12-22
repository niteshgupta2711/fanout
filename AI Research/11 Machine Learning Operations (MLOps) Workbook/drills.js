// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, ang, sum } = K;
const c = t => '<code>' + t + '</code>';

D('c1-l1', 1, 'The wrong unit', r => {
  const w = r.pick([0.02, 0.05, 0.1, 0.5]), b = r.i(1, 9), x = r.i(5, 60);
  return { q: R`A model was trained with minutes: $y = ${w}\cdot\text{minutes} + ${b}$. A caller sends seconds by mistake. The true time is $${x}$ minutes. What is the right answer, and what does the service return?`, a: [w * x + b, w * x * 60 + b], l: ['right', 'returned'], hint: 'The service does not notice. It multiplies whatever number arrives.', sol: R`Right: $${w}\cdot${x} + ${b} = ${n(w * x + b)}$. Returned: $${w}\cdot${x * 60} + ${b} = ${n(w * x * 60 + b)}$. No error message appears.` };
});
D('c2-l2', 1, 'Which version gets committed?', r => {
  const a = r.i(1, 9), b = r.i(11, 19), d = r.i(21, 29), k = r.i(0, 2);
  const seq = [`echo ${a} > a.txt\ngit add a.txt\necho ${b} > a.txt\ngit commit -m "x"`, `echo ${a} > a.txt\ngit add a.txt\necho ${b} > a.txt\ngit add a.txt\necho ${d} > a.txt\ngit commit -m "x"`, `echo ${a} > a.txt\necho ${b} > a.txt\ngit add a.txt\ngit commit -m "x"\necho ${d} > a.txt`][k];
  return { q: '<pre class="code"><code>' + seq.replace(/>/g, '&gt;') + '</code></pre>Which number is in ' + c('a.txt') + ' inside the commit, and which one is in your folder?', a: [[a, b], [b, d], [b, d]][k], l: ['in the commit', 'in the folder'], hint: c('git add') + ' takes a copy at that moment.', sol: `The last ${c('git add')} before the commit copied ${[a, b, b][k]}. The folder keeps the last thing you wrote, ${[b, d, d][k]}.` };
});
D('c7-l2', 1, 'Precision, recall and F1', r => {
  const [t, f, m] = [r.i(5, 80), r.i(1, 60), r.i(1, 60)], P = t / (t + f), Q = t / (t + m);
  return { q: R`$TP = ${t}$, $FP = ${f}$, $FN = ${m}$. Give precision, recall and $F_1$. Round to 2 decimals.`, a: [P, Q, 2 * t / (2 * t + f + m)], l: ['precision', 'recall', 'F1'], hint: 'Precision looks at the alarms, recall at the real cases.', sol: R`$${t}/${t + f} = ${n(P)}$, $${t}/${t + m} = ${n(Q)}$, $${2 * t}/${2 * t + f + m} = ${n(2 * t / (2 * t + f + m))}$.`, miss: [[[Q, P, 2 * t / (2 * t + f + m)], 'You swapped precision and recall.']] };
});
D('c7-l6', 2, 'Threshold from costs', r => {
  const C = r.i(1, 9), V = C + r.i(2, 60), q = r.i(1, 19) * 0.05, g = q * V - C; if (Math.abs(g) < 0.05) return null;
  return { q: R`Contacting a customer costs $${C}$ euros. A customer who buys brings $${V}$ euros. From which probability on does it pay? And what is the expected gain for a customer with $p = ${n(q)}$? Round to 2 decimals.`, a: [C / V, g], l: ['threshold', 'expected gain'], hint: 'Expected gain is probability times value, minus the cost.', sol: R`$p \gt ${C}/${V} = ${n(C / V)}$. Gain $${n(q)}\cdot${V} - ${C} = ${n(g)}$ euros, so ${g > 0 ? 'contact' : 'do not contact'} this customer.` };
});
D('c7-l10', 3, 'Is the new model really better?', r => {
  const N = r.pick([200, 500, 1000, 2000]), b = r.i(10, 80), q = r.i(10, 80), d = (b - q) / N, se = Math.sqrt(b + q - (b - q) ** 2 / N) / N; if (b === q) return null; const v = [100 * (d - 1.96 * se), 100 * (d + 1.96 * se)];
  return { q: R`On $${N}$ test rows, only the new model is right in $${b}$ rows, only the old one in $${q}$. Give the 95% interval for the gain in accuracy, in percentage points. Round to 2 decimals.`, a: v, l: ['from', 'to'], hint: R`$d = (b - c)/n$ and $SE = \sqrt{b + c - (b - c)^2/n}\,/n$.`, sol: R`$d = ${n(100 * d)}$ points, $SE = ${n(100 * se)}$ points. Interval $${n(v[0])}$ to $${n(v[1])}$. ${v[0] > 0 ? 'The new model is better.' : v[1] < 0 ? 'The new model is worse.' : 'Zero is inside: not decided.'}` };
});
D('c8-l11', 2, 'Response time under load', r => {
  const S = r.pick([20, 50, 100, 200, 250]), q = r.pick([0.2, 0.5, 0.6, 0.75, 0.8, 0.9, 0.95]), l = q * 1000 / S;
  return { q: R`One request keeps the only worker busy for $${S}$ ms. On average $${n(l)}$ requests arrive per second, at random. How busy is the worker, in percent, and how long does a request take on average, in ms?`, a: [100 * q, S / (1 - q)], l: ['busy %', 'ms'], hint: R`$\rho = \lambda S$ with $S$ in seconds. Then $W = S/(1-\rho)$.`, sol: R`$\rho = ${n(l)}\cdot${S / 1000} = ${q}$, that is $${n(100 * q)}\%$. $W = ${S}/(1 - ${q}) = ${n(S / (1 - q))}$ ms. Waiting makes up $${n(S / (1 - q) - S)}$ ms of that.` };
});
D('c10-l10', 2, 'How many Pods during an update?', r => {
  const N = r.i(2, 20), a = r.pick([25, 10, 50, 20]), b = r.pick([25, 0, 10, 50]), up = Math.ceil(N * a / 100 - 1e-9), dn = Math.floor(N * b / 100 + 1e-9);
  return { q: R`A Deployment has $${N}$ copies, <code>maxSurge: ${a}%</code> and <code>maxUnavailable: ${b}%</code>. What is the largest number of Pods during the update, and the smallest number that must be ready?`, a: [N + up, N - dn], l: ['at most', 'at least ready'], hint: 'Surge is rounded up, unavailable is rounded down.', sol: R`Surge $\lceil ${n(N * a / 100)}\rceil = ${up}$, so at most $${N + up}$. Unavailable $\lfloor ${n(N * b / 100)}\rfloor = ${dn}$, so at least $${N - dn}$.` };
});
D('c10-l11', 2, 'How many copies does the autoscaler want?', r => {
  const N = r.i(2, 12), t = r.pick([50, 60, 70, 80]), m = r.i(20, 160), q = m / t, v = Math.abs(q - 1) <= 0.1 ? N : Math.ceil(N * q - 1e-9); if (Math.abs(Math.abs(q - 1) - 0.1) < 0.011) return null;
  return { q: R`$${N}$ copies run at an average CPU use of $${m}\%$. The target is $${t}\%$. How many copies does the autoscaler ask for? (Limits are far away.)`, a: v, l: 'copies', hint: 'Current number times measured over target, rounded up. Within 10% of the target nothing happens.', sol: Math.abs(q - 1) <= 0.1 ? R`The ratio is $${n(q)}$, within 10% of 1. It stays at $${N}$.` : R`$\lceil ${N}\cdot${m}/${t}\rceil = \lceil ${n(N * q)}\rceil = ${v}$.`, miss: [[Math.floor(N * q), 'Round up, otherwise the copies stay overloaded.']] };
});
D('c11-l5', 1, 'From a counter to a speed', r => {
  const t = r.pick([60, 120, 300]), d = t * r.pick([0.5, 1, 2, 4, 5, 8]), a = r.i(100, 9000), reset = r.u() < 0.35, x = r.i(5, Math.max(6, d - 5));
  if (reset && x >= d) return null;
  return reset ? { q: R`A counter is read three times in $${t}$ seconds: $${a}$, then $${a + d - x}$. The program restarts. The last value is $${x}$. What is the average speed per second?`, a: d / t, l: 'per second', hint: 'A counter only falls after a restart, and then it starts at zero again.', sol: R`Before the restart $${a + d - x} - ${a} = ${d - x}$, afterwards $${x}$. Together $${d}$, divided by $${t}$: $${n(d / t)}$ per second.`, miss: [[(x - a) / t, 'A speed cannot be negative here. Notice the restart.']] } : { q: R`A counter stands at $${a}$ and $${t}$ seconds later at $${a + d}$. What is the average speed per second?`, a: d / t, l: 'per second', hint: 'Difference divided by time.', sol: R`$(${a + d} - ${a})/${t} = ${n(d / t)}$ per second.` };
});
D('c11-l7', 3, 'A percentile from buckets', r => {
  const N = 100, a = r.i(30, 60), b = r.i(20, 30), d = r.i(5, 9), cum = [a, a + b, a + b + d, 100], ed = [0, 100, 200, 500, 1000], q = r.pick([50, 80, 90, 95]), i = cum.findIndex(x => x >= q); if (cum[i] === (cum[i - 1] || 0)) return null; const lo = i ? cum[i - 1] : 0, v = ed[i] + (ed[i + 1] - ed[i]) * (q - lo) / (cum[i] - lo);
  return { q: R`Out of $100$ requests, $${cum[0]}$ took at most $100$ ms, $${cum[1]}$ at most $200$ ms, $${cum[2]}$ at most $500$ ms and all at most $1000$ ms. Estimate the $${q}$th percentile the way Prometheus does (evenly spread inside a bucket). Round to 2 decimals.`, a: v, l: 'ms', hint: 'Which bucket contains request number ' + q + '? How far into the bucket is it?', sol: R`It lies between $${ed[i]}$ and $${ed[i + 1]}$ ms. $${ed[i]} + ${ed[i + 1] - ed[i]}\cdot(${q} - ${lo})/${cum[i] - lo} = ${n(v)}$ ms.`, miss: [[ed[i + 1], 'That is only the upper edge of the right bucket.']] };
});
D('c11-l13', 2, 'Burn rate', r => {
  const slo = r.pick([99, 99.5, 99.9]), bud = Math.round((100 - slo) * 10) / 10, B = r.pick([2, 4, 5, 10, 14.4, 20]), e = Math.round(B * bud * 1000) / 1000;
  return { q: R`The objective is $${slo}\%$ good answers in 30 days. At the moment $${e}\%$ of the answers fail. What is the burn rate, and after how many days is the whole budget gone at this speed? Round to 2 decimals.`, a: [B, 30 / B], l: ['burn rate', 'days'], hint: 'Current share of errors divided by the allowed share.', sol: R`Allowed: $${bud}\%$. $${e}/${bud} = ${n(B)}$. $30/${n(B)} = ${n(30 / B)}$ days.` };
});
D('c12-l2', 2, 'PSI by hand', r => {
  const P = r.pick([[0.5, 0.5], [0.6, 0.4], [0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.7, 0.3]]), sh = r.pick([0.05, 0.1, 0.15, 0.2]), Q = P.slice(); Q[0] = Math.round((Q[0] - sh) * 100) / 100; Q[P.length - 1] = Math.round((Q[P.length - 1] + sh) * 100) / 100; const T = P.map((x, i) => (Q[i] - x) * Math.log(Q[i] / x)), v = sum(T);
  return { q: R`Reference shares $${P.join(', ')}$. Today $${Q.join(', ')}$. Compute the PSI. Round to 2 decimals.`, a: v, hint: R`$(q - p)\ln(q/p)$ for each group, then add.`, sol: R`$${T.map(x => n(x, 4)).join(' + ')} = ${n(v, 3)}$. ${v < 0.1 ? 'Below 0.1: little change.' : v < 0.25 ? 'Between 0.1 and 0.25: worth a look.' : 'Above 0.25: a large change.'}` };
});
D('c12-l8', 1, 'Cost of 1,000 predictions', r => {
  const h = r.pick([0.2, 0.5, 1.2, 2, 4]), k = r.i(1, 6), q = r.pick([1, 2, 5, 10, 25, 50]), v = h * k / (q * 3600) * 1000; if (v < 0.03) return null;
  return { q: R`$${k}$ server${k > 1 ? 's' : ''} at $${h}$ euros per hour ${k > 1 ? 'each ' : ''}answer $${q}$ requests per second together, on average. What do $1000$ predictions cost? Round to 2 decimals.`, a: v, l: '€', hint: 'How many predictions are made in one hour?', sol: R`$${q}\cdot3600 = ${q * 3600}$ per hour. $${n(h * k)}/${q * 3600}\cdot1000 = ${n(v)}$ euros.` };
});
D('c5-l8', 2, 'The best of many tries', r => {
  const k = r.pick([5, 10, 20, 50, 100]), q = r.pick([0.01, 0.02, 0.05, 0.1]), v = 1 - (1 - q) ** k;
  return { q: R`By luck alone, a useless setting looks good in $${100 * q}\%$ of all runs. You try $${k}$ useless settings. How likely is it that at least one looks good, in percent? Round to 2 decimals.`, a: 100 * v, l: '%', hint: 'First: how likely is it that none looks good?', sol: R`$1 - ${1 - q}^{${k}} = ${n(100 * v)}\%$. So check the winner once more on fresh data.`, miss: [[100 * q * k, 'Adding counts double hits twice.']] };
});
}
