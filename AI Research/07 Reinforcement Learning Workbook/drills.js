// Question types with new numbers every time. Every answer is computed from the numbers shown.
{
const { n, p, s, dot, sum, softmax } = K;

D('c1-l2', 1, 'Discounted return', r => {
  const x = r.vec(4, -2, 6), g = r.pick([0.5, 0.8, 0.9]), v = sum(x.map((q, i) => q * g ** i));
  return { q: R`Rewards $${x.join(', ')}$ arrive one after the other, then the episode ends. With $\gamma = ${g}$, what is the return from the start? Round to 2 decimals.`, a: v, hint: 'The first reward counts fully, each later one is multiplied by γ once more.', sol: R`$${x.map((q, i) => p(q) + (i ? '\\cdot' + n(g ** i, 3) : '')).join(' + ')} = ${n(v)}$.`, miss: [[sum(x), 'You did not discount.'], [v * g, 'The first reward is not discounted.']] };
});
D('c1-l6', 1, 'Epsilon-greedy probabilities', r => {
  const k = r.i(2, 10), e = r.pick([0.05, 0.1, 0.2, 0.3, 0.5]), v = 1 - e + e / k;
  return { q: R`With $${k}$ actions and $\varepsilon = ${e}$, how likely is the best-looking action, and how likely is one particular other action? Round to 2 decimals.`, a: [v, e / k], l: ['best', 'one other'], hint: 'A random choice can also land on the best action.', sol: R`Other: $${e}/${k} = ${n(e / k, 4)}$. Best: $1 - ${e} + ${n(e / k, 4)} = ${n(v)}$.`, miss: [[[1 - e, e / k], 'Exploring picks the best action too, now and then.']] };
});
D('c1-l9', 2, 'Upper confidence bound', r => {
  const m = r.vec(2, 1, 9).map(x => x / 10), k = [r.i(2, 40), r.i(2, 40)], t = k[0] + k[1], u = m.map((x, i) => x + Math.sqrt(2 * Math.log(t) / k[i])); if (Math.abs(u[0] - u[1]) < 0.03) return null;
  return { q: R`Arm A: average $${m[0]}$ after $${k[0]}$ pulls. Arm B: average $${m[1]}$ after $${k[1]}$ pulls. Compute the two UCB scores $\bar x + \sqrt{2\ln t / n}$ with $t = ${t}$. Round to 2 decimals.`, a: u, l: ['A', 'B'], hint: 'Few pulls give a big bonus.', sol: R`A: $${m[0]} + ${n(u[0] - m[0])} = ${n(u[0])}$. B: $${m[1]} + ${n(u[1] - m[1])} = ${n(u[1])}$. Pull ${u[0] > u[1] ? 'A' : 'B'} next.` };
});
D('c2-l2', 2, 'Bellman equation for one state', r => {
  const g = r.pick([0.9, 0.5, 0.8]), q = r.pick([0.2, 0.3, 0.5, 0.7]), a = r.i(0, 12), b = r.i(-6, 9), R1 = r.i(-3, 5), v = R1 + g * (q * a + (1 - q) * b);
  return { q: R`You get reward $${R1}$. Then you land in a state worth $${a}$ with probability $${q}$, or in one worth $${b}$. $\gamma = ${g}$. What is this state worth? Round to 2 decimals.`, a: v, hint: 'Reward now plus discounted average of what comes next.', sol: R`$${R1} + ${g}\cdot(${q}\cdot${a} + ${n(1 - q)}\cdot${p(b)}) = ${n(v)}$.` };
});
D('c2-l5', 1, 'TD update', r => {
  const V = r.i(-4, 9), W = r.i(-4, 9), x = r.i(-3, 6), g = r.pick([0.9, 0.5, 1]), a = r.pick([0.1, 0.2, 0.5]), d = x + g * W - V; if (Math.abs(d) < 0.05) return null;
  return { q: R`$V(s) = ${V}$, $V(s') = ${W}$, reward $${x}$, $\gamma = ${g}$, step size $${a}$. Give the TD error and the new $V(s)$. Round to 2 decimals.`, a: [d, V + a * d], l: ['TD error', 'new V(s)'], hint: 'Better guess minus old guess. Then move part of the way.', sol: R`$\delta = ${x} + ${g}\cdot${p(W)} - ${p(V)} = ${n(d)}$. $V(s) = ${V} + ${a}\cdot${p(d)} = ${n(V + a * d)}$.` };
});
D('c2-l7', 2, 'SARSA target and Q-learning target', r => {
  const Q = r.vec(3, -3, 9), k = r.i(0, 2), x = r.i(-2, 5), g = r.pick([0.9, 0.5]), m = Math.max(...Q); if (Q[k] === m) return null;
  return { q: R`Reward $${x}$, $\gamma = ${g}$. In the next state the Q-values are $${Q.join(', ')}$, and the policy happens to choose action $${k + 1}$. Give the SARSA target and the Q-learning target. Round to 2 decimals.`, a: [x + g * Q[k], x + g * m], l: ['SARSA', 'Q-learning'], hint: 'One uses the action that was really chosen, the other the best one.', sol: R`SARSA: $${x} + ${g}\cdot${p(Q[k])} = ${n(x + g * Q[k])}$. Q-learning: $${x} + ${g}\cdot${p(m)} = ${n(x + g * m)}$.`, miss: [[[x + g * m, x + g * Q[k]], 'You swapped the two.']] };
});
D('c3-l8', 3, 'Double DQN target', r => {
  const A = r.vec(3, -2, 9), B = r.vec(3, -2, 9), i = A.indexOf(Math.max(...A)), x = r.i(-2, 4), g = r.pick([0.9, 0.5]); if (new Set(A).size < 3 || B[i] === Math.max(...B)) return null;
  return { q: R`Next state: the online network says $${A.join(', ')}$, the target network says $${B.join(', ')}$. Reward $${x}$, $\gamma = ${g}$. What is the Double DQN target? Round to 2 decimals.`, a: x + g * B[i], hint: 'The online network chooses. The target network judges.', sol: R`Online choice: action $${i + 1}$. Target value of it: $${B[i]}$. $${x} + ${g}\cdot${p(B[i])} = ${n(x + g * B[i])}$.`, miss: [[x + g * Math.max(...B), 'That is the ordinary DQN target, which tends to be too high.'], [x + g * Math.max(...A), 'Use the online network only to choose.']] };
});
D('c4-l1', 2, 'Policy gradient with a softmax', r => {
  const z = r.vec(3, -1, 2), q = softmax(z), k = r.i(0, 2), R1 = r.nz(-3, 5), g = q.map((x, i) => R1 * ((i === k ? 1 : 0) - x));
  return { q: R`A softmax policy has the probabilities $${q.map(x => n(x)).join(', ')}$. Action $${k + 1}$ was taken and the return was $${R1}$. Which update direction $R\,\nabla\log\pi$ do the three scores get? Round to 2 decimals.`, a: g, l: ['z₁', 'z₂', 'z₃'], hint: R`$\nabla_{z_i}\log\pi(a) = [i = a] - \pi_i$.`, sol: R`$${g.map(x => n(x)).join(', ')}$. ${R1 > 0 ? 'The chosen action becomes more likely, the others less.' : 'The return was bad, so the chosen action becomes less likely.'}` };
});
D('c4-l9', 3, 'Generalized advantage, backwards', r => {
  const d = r.vec(3, -3, 4), g = r.pick([0.9, 1]), l = r.pick([0.5, 0.8, 0.9]), c = [d[2]]; c.unshift(d[1] + g * l * c[0]); c.unshift(d[0] + g * l * c[0]);
  return { q: R`TD errors $${d.join(', ')}$ at the last three steps, $\gamma = ${g}$, $\lambda = ${l}$. Give the three advantages. Round to 2 decimals.`, a: c, l: ['A₁', 'A₂', 'A₃'], hint: R`Start at the end: $A_t = \delta_t + \gamma\lambda A_{t+1}$.`, sol: R`$A_3 = ${n(c[2])}$. $A_2 = ${d[1]} + ${n(g * l)}\cdot${p(c[2])} = ${n(c[1])}$. $A_1 = ${d[0]} + ${n(g * l)}\cdot${p(c[1])} = ${n(c[0])}$.` };
});
D('c5-l4', 2, 'The clipped PPO term', r => {
  const q = r.pick([0.5, 0.7, 0.85, 0.95, 1.05, 1.1, 1.25, 1.5, 2]), a = r.nz(-4, 5), e = r.pick([0.1, 0.2]), c = Math.min(Math.max(q, 1 - e), 1 + e), v = Math.min(q * a, c * a);
  return { q: R`Ratio $${q}$, advantage $${a}$, clip range $${e}$. What is the PPO term $\min(rA, \text{clip}(r)A)$?`, a: v, hint: 'Compute both products and take the smaller. Careful with negative numbers.', sol: R`$${q}\cdot${p(a)} = ${n(q * a)}$ and $${n(c)}\cdot${p(a)} = ${n(c * a)}$. The smaller is $${n(v)}$.`, miss: [[Math.max(q * a, c * a), 'Take the smaller one. With a negative advantage that is the more negative one.']] };
});
D('c7-l1', 1, 'GRPO advantages', r => {
  const x = r.pick([[1, 0, 0, 1], [1, 0, 0, 0], [1, 1, 1, 0], [2, 1, 0, 1], [3, 1, 1, 3], [0, 0, 2, 2], [5, 1, 3, 3], [4, 0, 2, 2]]), y = r.sh(x), m = sum(y) / 4, sd = Math.sqrt(sum(y.map(q => (q - m) ** 2)) / 4), k = r.i(0, 3); if (y[k] === m) return null;
  return { q: R`Four answers to one prompt get the rewards $${y.join(', ')}$. Normalize within the group (divide by $n$ in the variance). What advantage does answer $${k + 1}$ get? Round to 2 decimals.`, a: (y[k] - m) / sd, hint: 'Minus the group mean, divided by the group standard deviation.', sol: R`Mean $${n(m)}$, standard deviation $${n(sd)}$. $(${y[k]} - ${n(m)})/${n(sd)} = ${n((y[k] - m) / sd)}$.`, miss: [[y[k] - m, 'Divide by the standard deviation as well.']] };
});
D('c8-l5', 3, 'Reweight a log', r => {
  const x = r.vec(4, 0, 6), w = r.sh([0.25, 0.5, 1, 1.5, 2, 3, 4]).slice(0, 4), a = dot(x, w) / 4, b = dot(x, w) / sum(w), e = sum(w) ** 2 / dot(w, w); if (Math.abs(a - b) < 0.05) return null;
  return { q: R`Four logged rewards $${x.join(', ')}$ have importance weights $${w.join(', ')}$. Give the plain estimate, the self-normalized estimate and the effective sample size. Round to 2 decimals.`, a: [a, b, e], l: ['plain', 'normalized', 'effective n'], hint: R`Divide by $4$, or by the sum of the weights. Effective size: $(\sum w)^2/\sum w^2$.`, sol: R`Weighted sum $${n(dot(x, w))}$. Plain $${n(a)}$, normalized $${n(dot(x, w))}/${n(sum(w))} = ${n(b)}$. Effective size $${n(sum(w) ** 2)}/${n(dot(w, w))} = ${n(e)}$.` };
});
D('c8-l10', 2, 'Average of the worst cases', r => {
  const x = r.vec(10, -20, 30), k = r.pick([1, 2, 3, 4]), y = x.slice().sort((a, b) => a - b).slice(0, k), v = sum(y) / k;
  return { q: R`Ten runs gave the returns $${x.join(', ')}$. What is the CVaR at $${10 * k}\%$ (the average of the worst $${10 * k}\%$)? Round to 2 decimals.`, a: v, hint: 'Sort, take the lowest ones, average.', sol: R`Worst $${k}$: $${y.join(', ')}$. Average $${n(v)}$. The ordinary mean, $${n(sum(x) / 10)}$, hides this.` };
});
}
