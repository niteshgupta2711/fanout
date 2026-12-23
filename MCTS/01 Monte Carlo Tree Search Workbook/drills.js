{
const r2 = x => Math.round(x * 100) / 100;
const r3 = x => Math.round(x * 1000) / 1000;

/* ---------- Unit 1: the size of the problem ---------- */

D('c1-l2', 1, 'How many leaves?', r => {
  const b = r.pick([12, 20, 25, 30, 40, 50, 60]), d = r.i(8, 20);
  const ans = r2(d * Math.log10(b));
  return { q: R`A search has branching factor ${b} and depth ${d}. What is $\log_{10}$ of the number of leaves? Give 2 decimal places.`,
    a: ans, l: 'log10 of leaves',
    hint: `Use $\\log_{10}(b^d) = d\\log_{10} b$, and $\\log_{10} ${b} = ${r3(Math.log10(b))}$.`,
    sol: R`$${d} \times \log_{10} ${b} = ${d} \times ${r3(Math.log10(b))} = ${ans}$, so about $10^{${ans}}$ leaves.`,
    miss: [[r2(b * Math.log10(d)), 'The branching factor is the base and the depth is the exponent, so it is $b^d$, not $d^b$.']] };
});

D('c1-l3', 2, 'Depth on a budget', r => {
  const b = r.pick([3, 4, 5, 6, 8, 10]), e = r.i(4, 9);
  const budget = Math.pow(10, e);
  let d = 0, used = 1;
  while (used + Math.pow(b, d + 1) <= budget) { d++; used += Math.pow(b, d); }
  if (d < 2) return null;
  return { q: R`Breadth-first search with branching factor ${b} can hold $10^{${e}}$ nodes. To what depth can it complete? Count the root as depth 0.`,
    a: d, l: 'depth',
    hint: `Levels 0 to d hold $(b^{d+1}-1)/(b-1)$ nodes in total. Add levels until the budget is passed.`,
    sol: R`Levels 0 to ${d} hold ${used.toLocaleString('en-US')} nodes, which fits inside $10^{${e}}$. Adding level ${d + 1} would need another ${Math.pow(b, d + 1).toLocaleString('en-US')}, taking the total past the budget. So depth ${d}.`,
    miss: [[d + 1, `Level ${d + 1} on its own needs ${Math.pow(b, d + 1).toLocaleString('en-US')} nodes, and levels 0 to ${d} have already used ${used.toLocaleString('en-US')} of the budget.`]] };
});

D('c1-l6', 2, 'What flat Monte Carlo converges to', r => {
  const k = r.i(3, 5);
  const good = r.pick([0.85, 0.9, 0.95]);
  const bad = r.pick([0.05, 0.1, 0.15, 0.2]);
  const flat = r2((good + (k - 1) * bad) / k);
  if (Math.abs(flat - 0.5) < 0.04) return null;
  return { q: R`Move M leads to ${k} replies: one worth ${good} to the player on move, and ${k - 1} worth ${bad} each. What value does flat Monte Carlo converge to for M? Give 2 decimal places.`,
    a: flat, l: 'value',
    hint: `A random playout picks each of the ${k} replies with equal probability, so average them.`,
    sol: R`$(${good} + ${k - 1} \times ${bad})/${k} = ${r3(good + (k - 1) * bad)}/${k} = ${flat}$. The true value, with the player choosing, is ${good}, so flat Monte Carlo is wrong by ${r2(good - flat)} and stays wrong for ever.`,
    miss: [[good, `That is the true value under best play. Flat Monte Carlo averages over replies chosen at random.`]] };
});

D('c1-l9', 3, 'Rollouts to resolve a gap', r => {
  const gap = r.pick([0.02, 0.025, 0.04, 0.05, 0.08, 0.1]), k = r.i(1, 3);
  const n = Math.round(0.5 * k * k / (gap * gap));
  return { q: R`Two moves differ in true value by ${gap} on a 0-to-1 scale. Using $\sigma^2 = 1/4$ and asking for ${k} standard error${k > 1 ? 's' : ''} of separation, how many rollouts does each move need?`,
    a: n, l: 'rollouts each',
    hint: `The difference of two averages has standard error $\\sqrt{2\\sigma^2/n}$. Set $k$ of those equal to the gap and solve.`,
    sol: R`$n = k^2 \cdot 2\sigma^2/\Delta^2 = ${k}^2 \times 0.5/${gap}^2 = ${k * k} \times 0.5/${r3(gap * gap)} = ${n.toLocaleString('en-US')}$ rollouts for each move.`,
    miss: [[Math.round(0.25 * k * k / (gap * gap)), 'That uses one move\u2019s variance. The difference of two averages has twice the variance, so double the count.']] };
});

/* ---------- Unit 2: bandits ---------- */

D('c2-l2', 1, 'Regret from a play count', r => {
  const best = r.pick([0.7, 0.8, 0.9]);
  const m = [best, r2(best - r.pick([0.05, 0.1, 0.2])), r2(best - r.pick([0.3, 0.4, 0.5]))];
  const n = [r.i(5, 9) * 100, r.i(1, 4) * 100, r.i(1, 3) * 50];
  const reg = r2(m.reduce((s, mu, i) => s + (best - mu) * n[i], 0));
  return { q: R`Three arms have means ${m[0]}, ${m[1]} and ${m[2]}. A policy pulls them ${n[0]}, ${n[1]} and ${n[2]} times. What is the regret?`,
    a: reg, l: 'regret',
    hint: `Gaps first: subtract each mean from the best one. Then multiply by the pull counts and add.`,
    sol: R`The gaps are $0$, $${r2(best - m[1])}$ and $${r2(best - m[2])}$. Regret $= ${r2(best - m[1])}(${n[1]}) + ${r2(best - m[2])}(${n[2]}) = ${r2((best - m[1]) * n[1])} + ${r2((best - m[2]) * n[2])} = ${reg}$.`,
    miss: [[r2((best - m[1]) * n[1]), 'You have left out the third arm.'],
      [r2(m.reduce((s, mu, i) => s + mu * n[i], 0)), 'You have multiplied the counts by the means rather than by the gaps. The best arm contributes nothing to regret.']] };
});

D('c2-l6', 2, 'The UCB1 bonus', r => {
  const t = r.pick([50, 100, 200, 500, 1000, 2000]), ni = r.pick([4, 5, 8, 10, 16, 25]);
  const c = r.pick([0.7, 1, 1.41]);
  const bonus = r3(c * Math.sqrt(Math.log(t) / ni));
  return { q: R`With $c = ${c}$, a total of ${t} pulls and $n_i = ${ni}$, what is the UCB1 exploration bonus? Give 3 decimal places.`,
    a: bonus, l: 'bonus',
    hint: `The bonus is $c\\sqrt{\\ln t / n_i}$, and $\\ln ${t} = ${r3(Math.log(t))}$.`,
    sol: R`$${c}\sqrt{${r3(Math.log(t))}/${ni}} = ${c}\sqrt{${r3(Math.log(t) / ni)}} = ${c} \times ${r3(Math.sqrt(Math.log(t) / ni))} = ${bonus}$.`,
    miss: [[r3(c * Math.sqrt(Math.log(ni) / ni)), 'You have used $\\ln n_i$ on top. UCB1 uses $\\ln t$, the total pull count, which is what makes a neglected arm resurface.']] };
});

D('c2-l9', 3, 'The pull-count bound', r => {
  const d = r.pick([0.05, 0.1, 0.2, 0.25, 0.4]), e = r.i(3, 7);
  const n = Math.pow(10, e);
  const ans = Math.round(8 * Math.log(n) / (d * d));
  return { q: R`Using $\mathbb{E}[T_i(n)] \le 8\ln n/\Delta_i^2$, how many pulls does the bound allow an arm with gap $\Delta_i = ${d}$ over $n = 10^{${e}}$ steps? Round to the nearest whole number.`,
    a: ans, l: 'pulls',
    hint: `$\\ln 10^{${e}} = ${r3(Math.log(n))}$, and $\\Delta_i^2 = ${r3(d * d)}$.`,
    sol: R`$8 \times ${r3(Math.log(n))}/${r3(d * d)} = ${r3(8 * Math.log(n))}/${r3(d * d)} = ${ans.toLocaleString('en-US')}$.`,
    miss: [[Math.round(8 * Math.log(n) / d), 'You have divided by $\\Delta_i$ rather than $\\Delta_i^2$. The pull count carries $1/\\Delta_i^2$; it is the regret that carries $1/\\Delta_i$.'],
      [Math.round(Math.log(n) / (d * d)), 'You have left out the factor of 8.']] };
});

D('c2-l5', 3, 'Samples for a confidence radius', r => {
  const a = r.pick([0.02, 0.025, 0.05, 0.1]), dl = r.pick([0.01, 0.05, 0.1]);
  const ans = Math.ceil(Math.log(1 / dl) / (2 * a * a));
  return { q: R`Using $a = \sqrt{\ln(1/\delta)/(2s)}$, how many samples are needed for a radius of ${a} at $\delta = ${dl}$? Round up to a whole number.`,
    a: ans, l: 'samples',
    hint: `Rearrange to $s = \\ln(1/\\delta)/(2a^2)$.`,
    sol: R`$s = \ln(1/${dl})/(2 \times ${a}^2) = ${r3(Math.log(1 / dl))}/${r3(2 * a * a)} = ${(Math.log(1 / dl) / (2 * a * a)).toFixed(1)}$, so ${ans.toLocaleString('en-US')} samples.`,
    miss: [[Math.ceil(Math.log(1 / dl) / (a * a)), 'You have left out the factor of 2 in the denominator.']] };
});

/* ---------- Unit 3: the algorithm ---------- */

D('c3-l3', 1, 'Updating a node', r => {
  const n = r.i(10, 60), w = r.i(3, n - 2), rew = r.pick([0, 1]);
  const q = r3((w + rew) / (n + 1));
  return { q: R`A node has $N = ${n}$ and $W = ${w}$. One iteration passes through and returns a reward of ${rew}. What is the new $Q$? Give 3 decimal places.`,
    a: q, l: 'Q',
    hint: `Raise $N$ by one and add the reward to $W$, then divide.`,
    sol: R`$N$ becomes ${n + 1} and $W$ becomes ${w + rew}, so $Q = ${w + rew}/${n + 1} = ${q}$.`,
    miss: [[r3(w / n), 'That is $Q$ before this iteration.'], [r3((w + rew) / n), 'You have divided by the old $N$ of ' + n + ' rather than the new one of ' + (n + 1) + '.']] };
});

D('c3-l5', 2, 'The visit-weighted average', r => {
  const n = [r.i(3, 8) * 100, r.i(1, 4) * 100, r.i(1, 2) * 50];
  const q = [r2(r.d(0.55, 0.85, 2)), r2(r.d(0.3, 0.5, 2)), r2(r.d(0.05, 0.25, 2))];
  const tot = n[0] + n[1] + n[2];
  const ans = r3((n[0] * q[0] + n[1] * q[1] + n[2] * q[2]) / tot);
  const plain = r3((q[0] + q[1] + q[2]) / 3);
  if (Math.abs(ans - plain) < 0.03) return null;
  return { q: R`A parent's three children have ${n[0]}, ${n[1]} and ${n[2]} visits, averaging ${q[0]}, ${q[1]} and ${q[2]}. No rollouts stopped at the parent. What is the parent's $Q$? Give 3 decimal places.`,
    a: ans, l: 'Q(parent)',
    hint: `Weight each child's average by its visit count, then divide by the total of ${tot} visits.`,
    sol: R`$(${n[0]} \times ${q[0]} + ${n[1]} \times ${q[1]} + ${n[2]} \times ${q[2]})/${tot} = ${r3(n[0] * q[0] + n[1] * q[1] + n[2] * q[2])}/${tot} = ${ans}$.`,
    miss: [[plain, 'That is the unweighted average of the three. A parent weights each child by how often the search actually went there, which is the mechanism that lets a tree beat flat Monte Carlo.'],
      [q[0], 'That is the best child\u2019s average. Backpropagation stores the visit-weighted mean, not the maximum.']] };
});

D('c3-l7', 2, 'A UCT score', r => {
  const N = r.pick([30, 50, 100, 200, 400]), ni = r.pick([3, 6, 9, 12, 20]);
  const wi = r.i(1, ni - 1), c = r.pick([0.7, 1, 1.4]);
  const ans = r3(wi / ni + c * Math.sqrt(Math.log(N) / ni));
  return { q: R`A node has ${N} visits. Its child has ${ni} visits and ${wi} wins. With $c = ${c}$, what is the child's UCT score? Give 3 decimal places.`,
    a: ans, l: 'score',
    hint: `Average first, then add $c\\sqrt{\\ln N(\\text{parent})/N(\\text{child})}$. $\\ln ${N} = ${r3(Math.log(N))}$.`,
    sol: R`Average $= ${wi}/${ni} = ${r3(wi / ni)}$. Bonus $= ${c}\sqrt{${r3(Math.log(N))}/${ni}} = ${c} \times ${r3(Math.sqrt(Math.log(N) / ni))} = ${r3(c * Math.sqrt(Math.log(N) / ni))}$. Score $= ${ans}$.`,
    miss: [[r3(wi / ni), 'That is the average only. UCT adds the exploration bonus.'],
      [r3(wi / ni + c * Math.sqrt(Math.log(ni) / ni)), 'You have used the child\u2019s own visit count on top. UCT uses the parent\u2019s.']] };
});

/* ---------- Unit 4: engineering ---------- */

D('c4-l1', 2, 'Progressive widening', r => {
  const C = r.pick([1, 2, 3, 4]), al = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
  const e = r.i(2, 6), N = Math.pow(10, e);
  const ans = Math.ceil(C * Math.pow(N, al));
  if (ans < 3) return null;
  return { q: R`With $C = ${C}$ and $\alpha = ${al}$, how many children does progressive widening open at a node with $10^{${e}}$ visits?`,
    a: ans, l: 'children',
    hint: `$k(N) = \\lceil C N^{\\alpha}\\rceil$, and $10^{${e} \\times ${al}} = ${r3(Math.pow(N, al))}$.`,
    sol: R`$N^{\alpha} = 10^{${r3(e * al)}} = ${r3(Math.pow(N, al))}$, so $k = \lceil ${C} \times ${r3(Math.pow(N, al))} \rceil = ${ans}$. Each open child then has about ${Math.round(N / ans).toLocaleString('en-US')} visits on average.`,
    miss: [[Math.ceil(Math.pow(N, al)), `You have left out the constant $C = ${C}$.`]] };
});

D('c4-l3', 2, 'Tree reuse', r => {
  const it = r.pick([50, 100, 200, 400]) * 1000;
  const a = r.pick([0.4, 0.5, 0.55, 0.6, 0.7]), b = r.pick([0.2, 0.25, 0.3, 0.4]);
  const ans = Math.round(it * a * b);
  return { q: R`A search of ${it.toLocaleString('en-US')} iterations gives its chosen move ${Math.round(a * 100)} per cent of root visits, and the opponent's reply holds ${Math.round(b * 100)} per cent of that subtree. How many iterations does the next search inherit?`,
    a: ans, l: 'iterations',
    hint: `Apply the two percentages one after the other.`,
    sol: R`$${Math.round(a * 100)}\%$ of ${it.toLocaleString('en-US')} is ${Math.round(it * a).toLocaleString('en-US')}, and $${Math.round(b * 100)}\%$ of that is ${ans.toLocaleString('en-US')} iterations' worth of tree.`,
    miss: [[Math.round(it * b), 'You have taken the second percentage of the original total rather than of the subtree under the chosen move.'],
      [Math.round(it * a), 'That is the subtree under your own move, before the opponent\u2019s reply narrows it.']] };
});

D('c4-l6', 3, 'Rollouts for a rare success', r => {
  const p = r.pick([0.001, 0.002, 0.005, 0.01, 0.02]), want = r.pick([5, 10, 20]);
  const ans = Math.round(want / p);
  return { q: R`A rollout succeeds with probability ${p}. Roughly how many rollouts at one node before you expect ${want} successes?`,
    a: ans, l: 'rollouts',
    hint: `Expected successes is $np$. Set that equal to ${want}.`,
    sol: R`$n = ${want}/${p} = ${ans.toLocaleString('en-US')}$ rollouts, for a single node. Comparing twenty children at that node needs twenty times as many before any of them has a usable estimate, which is why sparse reward is fatal rather than merely slow.`,
    miss: [[Math.round(want * p * 1000) / 1000, 'You have multiplied rather than divided. Set $np = ' + want + '$ and solve for $n$.']] };
});

D('c4-l8', 3, 'Games needed to detect an edge', r => {
  const p = r.pick([0.51, 0.52, 0.53, 0.54, 0.55, 0.57, 0.6]);
  const ans = Math.round(1 / Math.pow(p - 0.5, 2));
  return { q: R`You want to detect a true win rate of ${r2(p * 100)} per cent against a fixed opponent, at about two standard errors. Roughly how many games are needed?`,
    a: ans, l: 'games',
    hint: `Use $n \\approx 1/(p - 0.5)^2$.`,
    sol: R`$n \approx 1/(${r2(p - 0.5)})^2 = 1/${r3(Math.pow(p - 0.5, 2))} = ${ans.toLocaleString('en-US')}$ games.`,
    miss: [[Math.round(1 / (p - 0.5)), 'You have not squared the edge. The square is what makes small improvements so expensive to establish.']] };
});

/* ---------- Unit 5: priors and values ---------- */

D('c5-l2', 2, 'The PUCT bonus', r => {
  const cp = r.pick([1, 1.25, 1.5, 2]), P = r.pick([0.05, 0.1, 0.2, 0.3, 0.42]);
  const N = r.pick([100, 225, 400, 900, 1600]), ni = r.pick([0, 4, 9, 20, 49]);
  const ans = r3(cp * P * Math.sqrt(N) / (1 + ni));
  if (ans < 0.01) return null;
  return { q: R`With $c_{\text{puct}} = ${cp}$, a prior of ${P}, parent visits summing to ${N} and ${ni} visits on the move, what is $U(s,a)$? Give 3 decimal places.`,
    a: ans, l: 'U',
    hint: `$U = c_{\\text{puct}} P \\sqrt{\\sum_b N_b}/(1 + N_i)$, and $\\sqrt{${N}} = ${Math.sqrt(N)}$.`,
    sol: R`$${cp} \times ${P} \times ${Math.sqrt(N)}/(1 + ${ni}) = ${r3(cp * P * Math.sqrt(N))}/${1 + ni} = ${ans}$.`,
    miss: [[r3(cp * P * Math.sqrt(N) / Math.sqrt(1 + ni)), 'You have taken the square root of the denominator. PUCT divides by $1 + N_i$ itself, which is why its bonus decays faster than UCT\u2019s.'],
      [r3(cp * P), 'You have left out the factor $\\sqrt{\\sum_b N_b}/(1 + N_i)$.']] };
});

D('c5-l4', 2, 'What root noise does to a prior', r => {
  const p = r.pick([0.001, 0.002, 0.005, 0.01]), eta = r.pick([0.2, 0.3, 0.4, 0.5]);
  const eps = 0.25;
  const ans = r3((1 - eps) * p + eps * eta);
  return { q: R`A root move has prior ${p}. With $\varepsilon = 0.25$ and a Dirichlet draw giving it ${eta}, what is its effective prior? Give 3 decimal places.`,
    a: ans, l: 'effective prior',
    hint: `$P = (1-\\varepsilon)p_a + \\varepsilon\\eta_a$, with $\\varepsilon = 0.25$.`,
    sol: R`$0.75 \times ${p} + 0.25 \times ${eta} = ${r3(0.75 * p)} + ${r3(0.25 * eta)} = ${ans}$ — a rise by a factor of about ${Math.round(ans / p)}, which is enough to force the search to look at a move it had nearly ruled out.`,
    miss: [[r3(p + eta), 'The two are mixed with weights $1-\\varepsilon$ and $\\varepsilon$, not added outright.']] };
});

/* ---------- Units 6 and 7 ---------- */

D('c6-l3', 2, 'What a prior is worth', r => {
  const b = r.pick([5000, 10000, 20000, 40000]), keep = r.pick([20, 50, 100]), d = r.i(6, 12);
  const before = r2(d * Math.log10(b)), after = r2(d * Math.log10(keep));
  return { q: R`A node has ${b.toLocaleString('en-US')} applicable reactions and the expansion policy keeps ${keep}. At depth ${d}, by how many orders of magnitude does the number of leaves fall? Give 2 decimal places.`,
    a: r2(before - after), l: 'orders of magnitude',
    hint: `Compute $d\\log_{10} b$ for each branching factor and subtract.`,
    sol: R`Before: $${d} \times \log_{10} ${b} = ${before}$. After: $${d} \times \log_{10} ${keep} = ${after}$. The reduction is $${before} - ${after} = ${r2(before - after)}$ orders of magnitude — and $10^{${after}}$ leaves is still far beyond enumeration, which is why the prior alone does not solve the problem.`,
    miss: [[r2(Math.log10(b / keep)), 'That is the reduction at a single level. It compounds over all ' + d + ' levels.']] };
});

D('c7-l3', 3, 'Logarithm against power', r => {
  const e1 = r.i(3, 5), e2 = e1 + r.i(2, 4);
  const t1 = Math.pow(10, e1), t2 = Math.pow(10, e2);
  const uct = r3(Math.sqrt(Math.log(t2) / Math.log(t1)));
  return { q: R`With the child's visit count fixed, by what factor does UCT's $\sqrt{\ln t}$ bonus grow as the parent count rises from $10^{${e1}}$ to $10^{${e2}}$? Give 3 decimal places.`,
    a: uct, l: 'factor',
    hint: `The ratio is $\\sqrt{\\ln t_2/\\ln t_1}$, and $\\ln 10^{${e2}}/\\ln 10^{${e1}} = ${r3(e2 / e1)}$.`,
    sol: R`$\sqrt{${r3(Math.log(t2))}/${r3(Math.log(t1))}} = \sqrt{${r3(e2 / e1)}} = ${uct}$. Over the same range a $t^{1/4}$ bonus grows by $10^{${r3((e2 - e1) / 4)}} = ${r2(Math.pow(10, (e2 - e1) / 4))}$, and AlphaZero's $\sqrt t$ by $10^{${r3((e2 - e1) / 2)}} = ${r2(Math.pow(10, (e2 - e1) / 2))}$. That gap is what the finite-time proofs need.`,
    miss: [[r3(e2 / e1), 'That is the ratio of the logarithms. The bonus carries their square root.']] };
});
}
