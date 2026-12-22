// Extra pictures and games, added to the lessons in c1.js to c8.js.
{
const { fmt, softmax, sum } = K;
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
K.fig('bandit', { h: 270, label: 'Explore or exploit', s: [['e', 'Exploration rate ε', 0, 1, 0.05, 0.1], ['n', 'Pulls', 10, 500, 10, 200]], pick: [['s', 'Lucky or unlucky start', ['run 1', 'run 2', 'run 3', 'run 4']]],
  draw(v, g) {
    const u = rng(11 + 97 * v.s), T = [0.3, 0.5, 0.7], q = [0, 0, 0], k = [0, 0, 0], P = []; let t = 0; for (let i = 1; i <= v.n; i++) { const a = u() < v.e ? Math.floor(u() * 3) : q.indexOf(Math.max(...q)), x = u() < T[a] ? 1 : 0; k[a]++; q[a] += (x - q[a]) / k[a]; t += x; P.push([i, t / i]); }
    g.axes({ x: [0, v.n], y: [0, 1], xt: [0, v.n / 2, v.n], yt: [0, 0.3, 0.5, 0.7, 1], xl: 'pulls', yl: 'average reward so far' }); g.line(0, 0.7, v.n, 0.7, K.GREEN, 1.5, '5 4'); g.path(P, K.BLUE, 2.5);
    return ['Pulls per arm: ' + k.join(', ') + ' (true chances 0.3, 0.5, 0.7)', v.e === 0 ? 'Pure greed: it stays with the first arm that pays and may never find the best one.' : v.e > 0.6 ? 'So much exploring that it hardly uses what it knows.' : 'A little exploring finds the best arm, and most pulls then use it. (Simulated.)'];
  } });
K.fig('vi', { h: 240, w: 480, label: 'Value iteration on a small map', s: [['k', 'Sweeps', 0, 10, 1, 0], ['g', 'Discount γ', 0.5, 1, 0.05, 0.9]],
  draw(v, g) {
    const N = [3, 5], wall = '1,1', goal = '0,4', pit = '1,4'; let V = Array.from({ length: 3 }, () => Array(5).fill(0)); const at = (i, j, a, b) => (i < 0 || j < 0 || i >= N[0] || j >= N[1] || i + ',' + j === wall ? V[a][b] : V[i][j]);
    V[0][4] = 10; V[1][4] = -10; for (let s = 0; s < v.k; s++) V = V.map((r, i) => r.map((q, j) => { const c = i + ',' + j; return c === goal ? 10 : c === pit ? -10 : c === wall ? 0 : -0.5 + v.g * Math.max(at(i - 1, j, i, j), at(i + 1, j, i, j), at(i, j - 1, i, j), at(i, j + 1, i, j)); }));
    g.cells(V, 45, 10, 74, { max: 10, d: 1, text: (q, i, j) => { const c = i + ',' + j; return c === wall ? 'wall' : c === goal ? '+10' : c === pit ? '−10' : fmt(q, 1); } });
    return [v.k + (v.k === 1 ? ' sweep' : ' sweeps'), 'Every step costs 0.5. The good news spreads one square per sweep from the goal. When the numbers stop changing, the best move everywhere is simply: go to the neighbour with the highest value.'];
  } });
K.fig('contr', { h: 240, label: 'Why the errors must shrink', s: [['g', 'Discount γ', 0, 0.99, 0.01, 0.8], ['k', 'Sweeps', 0, 40, 1, 10]],
  draw(v, g) {
    g.axes({ x: [0, 40], y: [0, 10.5], xt: [0, 10, 20, 30, 40], yt: [0, 5, 10], xl: 'sweeps', yl: 'largest error' }); const f = k => 10 * v.g ** k; g.curve(f, K.BLUE, 3); g.dot(v.k, f(v.k), K.ORANGE, 8); const h = v.g > 0 ? Math.ceil(Math.log(0.01) / Math.log(v.g)) : 1;
    return ['Error at most ' + fmt(f(v.k), 3) + ' after ' + v.k + ' sweeps', 'Each sweep multiplies the largest error by at most γ. To cut it to 1% you need ' + h + ' sweeps. A far-sighted agent, with γ close to 1, needs many more.'];
  } });
K.fig('pg', { h: 230, label: 'A softmax policy learns from rewards', s: [['n', 'Updates', 0, 60, 1, 0], ['h', 'Learning rate', 0.1, 1.5, 0.1, 0.5]], pick: [['b', 'Baseline', ['none', 'average reward']]],
  draw(v, g) {
    const R1 = [4, 5, 6], z = [0, 0, 0]; let u = rng(5), m = 5; for (let i = 0; i < v.n; i++) { const q = softmax(z), x = u(), a = x < q[0] ? 0 : x < q[0] + q[1] ? 1 : 2, A = (R1[a] - (v.b ? m : 0)) * v.h * 0.4; q.forEach((y, j) => { z[j] += A * ((j === a ? 1 : 0) - y); }); }
    const q = softmax(z); g.axes({ x: [0.4, 3.6], y: [0, 1.05], yt: [0, 0.5, 1], yl: 'probability of each action' }); q.forEach((x, i) => { g.bar(i + 1, x, i === 2 ? K.BLUE : K.ORANGE, 0.5); g.text(i + 1, -0.08, 'reward ' + R1[i]); });
    return ['Probabilities ' + q.map(x => fmt(x)).join(', '), v.b ? 'With a baseline, only actions that are better than average are pushed up. It heads for the best action.' : 'Without a baseline, every reward here is positive, so whatever is tried first gets pushed up. It can lock on to a poor action. (Simulated.)'];
  } });
K.fig('tail', { h: 230, label: 'Same average, different worst cases', s: [['w', 'Spread of the returns', 1, 10, 0.5, 6], ['a', 'Worst share looked at, %', 1, 50, 1, 10]],
  draw(v, g) {
    const f = x => Math.exp(-((x - 10) ** 2) / (2 * v.w * v.w)) / (v.w * Math.sqrt(2 * Math.PI)); let lo = -9, hi = 9; const Ph = z => { let t = 0.5, d = z / 200; for (let i = 0; i < 200; i++) { const x = (i + 0.5) * d; t += d * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); } return t; }; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (Ph(m) < v.a / 100) lo = m; else hi = m; } const z = lo, c = 10 - v.w * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) / (v.a / 100);
    g.axes({ x: [-20, 40], y: [0, 0.42], xt: [-20, -10, 0, 10, 20, 30, 40], xl: 'return' }); g.area(f, -20, Math.max(-20, 10 + z * v.w), K.ORANGE, 0.5); g.curve(f, K.BLUE, 2.5); g.line(c, 0, c, 0.12, K.ORANGE, 3); g.text(c, 0.14, 'CVaR', 'middle', true);
    return ['Mean 10, CVaR ' + fmt(c), 'The orange line is the average inside the orange tail. More spread leaves the mean alone but makes bad days much worse.'];
  } });
K.order('dqn', ['Choose an action (mostly the best one, sometimes a random one)', 'Store (state, action, reward, next state, done) in the replay buffer', 'Draw a random batch from the buffer', 'Compute targets with the frozen target network', 'Update the online network towards the targets', 'From time to time, copy the online network into the target network']);
K.sort('family', ['value-based', 'policy-based', 'needs a model of the rules'], [
  ['Q-learning', 0, 'It learns the worth of actions.'], ['DQN', 0, 'Q-learning with a neural network.'], ['REINFORCE', 1, 'It pushes action probabilities directly.'], ['PPO', 1, 'A policy method. It also trains a value network to help.'], ['Value iteration', 2, 'It needs all transition probabilities.'], ['GRPO', 1, 'It compares answers within a group and changes the policy.'], ['SARSA', 0, 'It learns the worth of actions under its own policy.']
]);
ADD('c1-l6', 'end', ['viz', 'bandit', R`Three machines. Set $\varepsilon$ to $0$ and try several runs.`]);
ADD('c2-l3', 'end', ['viz', 'vi', R`Move the sweeps one at a time and follow the numbers.`]);
ADD('c2-l9', 'end', ['viz', 'contr', R`Bring $\gamma$ close to $1$.`]);
ADD('c3-l6', 'last', ['h', 'Put the DQN loop in order'], ['viz', 'dqn', '']);
ADD('c4-l2', 'end', ['viz', 'pg', R`All rewards are positive. Compare no baseline with the average.`]);
ADD('c5-l11', 'last', ['h', 'Which family?'], ['viz', 'family', '']);
ADD('c8-l10', 'end', ['viz', 'tail', R`Widen the spread. The mean stays at $10$.`]);
}
