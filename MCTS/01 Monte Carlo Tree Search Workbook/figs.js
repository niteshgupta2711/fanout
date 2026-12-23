{
const { fmt, n: NN } = K;

/* ============================================================
   Shared pieces: a tiny repeatable random generator, a small
   game tree, and one MCTS implementation reused by several
   figures.
   ============================================================ */

const rngFrom = seed => { let a = (K.hash('mcts', seed) || 1) >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Two trees, depth 2, three moves at the root.
// p = chance a random playout that ends at that leaf comes back a win.
const TREES = [
  { t: 'Plain tree',
    kids: { root: ['A', 'B', 'C'], A: ['A1', 'A2'], B: ['B1', 'B2'], C: ['C1', 'C2'] },
    p: { A1: 0.80, A2: 0.70, B1: 0.50, B2: 0.44, C1: 0.30, C2: 0.26 },
    pos: { root: [310, 32], A: [120, 124], B: [310, 124], C: [500, 124], A1: [62, 228], A2: [178, 228], B1: [252, 228], B2: [368, 228], C1: [442, 228], C2: [558, 228] },
    best: 'A' },
  { t: 'Trap tree',
    kids: { root: ['A', 'B', 'C'], A: ['A1', 'A2', 'A3', 'A4'], B: ['B1', 'B2'], C: ['C1', 'C2'] },
    p: { A1: 0.05, A2: 0.05, A3: 0.05, A4: 0.95, B1: 0.62, B2: 0.60, C1: 0.30, C2: 0.26 },
    pos: { root: [310, 32], A: [120, 124], B: [330, 124], C: [500, 124], A1: [34, 228], A2: [90, 228], A3: [146, 228], A4: [202, 228], B1: [300, 228], B2: [360, 228], C1: [470, 228], C2: [530, 228] },
    best: 'A' }
];

const kidsOf = (T, id) => T.kids[id] || [];
const isLeaf = (T, id) => !T.kids[id];
const parentIn = T => { const m = {}; for (const p in T.kids) for (const k of T.kids[p]) m[k] = p; return m; };

// Average value of a node when every choice below it is made at random.
const randomValue = (T, id) => isLeaf(T, id) ? T.p[id] : kidsOf(T, id).reduce((s, k) => s + randomValue(T, k), 0) / kidsOf(T, id).length;
// Value of a node when the best choice is made below it.
const bestValue = (T, id) => isLeaf(T, id) ? T.p[id] : Math.max(...kidsOf(T, id).map(k => bestValue(T, k)));

const freshS = () => ({ N: { root: 0 }, W: { root: 0 }, path: [], leaf: null, r: null, it: 0, stage: '' });

// One full MCTS iteration. Returns the state, mutated.
function iterate(T, S, c, rnd) {
  const path = ['root'];
  let id = 'root', expanded = null;
  while (!isLeaf(T, id)) {
    const ks = kidsOf(T, id);
    const untried = ks.filter(k => !S.N[k]);
    if (untried.length) { id = untried[0]; path.push(id); expanded = id; break; }
    let bestK = ks[0], bv = -Infinity;
    for (const k of ks) {
      const score = S.W[k] / S.N[k] + c * Math.sqrt(Math.log(S.N[id]) / S.N[k]);
      if (score > bv) { bv = score; bestK = k; }
    }
    id = bestK; path.push(id);
  }
  let cur = id;
  while (!isLeaf(T, cur)) { const ks = kidsOf(T, cur); cur = ks[Math.floor(rnd() * ks.length)]; }
  const r = rnd() < T.p[cur] ? 1 : 0;
  for (const nd of path) { S.N[nd] = (S.N[nd] || 0) + 1; S.W[nd] = (S.W[nd] || 0) + r; }
  S.path = path; S.leaf = cur; S.r = r; S.expanded = expanded; S.it++;
  return S;
}

// Draw a tree with its visit counts. `hot` is the path to highlight.
function drawTree(T, S, g, o = {}) {
  const hot = new Set(o.hot || []), NW = 50, NH = 40, POS = T.pos, par = parentIn(T);
  for (const id in POS) {
    const p = par[id]; if (!p) continue;
    const [px, py] = POS[p], [x, y] = POS[id];
    const on = hot.has(id) && hot.has(p);
    g.px.line(px, py + NH / 2, x, y - NH / 2, on ? K.ORANGE : K.SOFT, on ? 3 : 1.2, S.N[id] ? 0 : '3 3');
  }
  for (const id in POS) {
    const [x, y] = POS[id], vis = S.N[id] || 0, seen = vis > 0;
    const isBest = o.markBest && id === T.best;
    const col = !seen ? K.MUTED : hot.has(id) ? K.ORANGE : isLeaf(T, id) ? K.PURPLE : K.BLUE;
    g.px.rect(x - NW / 2, y - NH / 2, NW, NH, col, null, seen ? (hot.has(id) ? 0.3 : 0.17) : 0.07);
    if (hot.has(id)) g.px.rect(x - NW / 2, y - NH / 2, NW, 3, K.ORANGE);
    g.px.text(x, y - 3, id === 'root' ? 'start' : id, 'middle', true, 12);
    g.px.text(x, y + 12, seen ? (vis >= 1000 ? K.big(vis) : vis) + '·' + fmt(S.W[id] / vis, 2) : '—', 'middle', false, 10);
    if (isBest) g.px.text(x, y + NH / 2 + 13, 'true best', 'middle', false, 10);
  }
  g.px.text(10, 18, 'visits · average', 'start', false, 11);
}

/* ============================================================
   1. How big is chemical space
   ============================================================ */

const UNIVERSE_S = 4.355e17;                                   // 13.8 billion years in seconds
const ANCHORS = [[11, 26.4e6, 'GDB-11'], [13, 977e6, 'GDB-13'], [17, 166.4e9, 'GDB-17']];

K.fig('m_space', { w: 620, h: 280, label: 'Estimated number of small molecules against the number of heavy atoms',
  s: [['n', 'Heavy atoms allowed', 8, 30, 1, 17], ['rate', 'Molecules you can test per second', 3, 12, 1, 9, x => '10^' + x]],
  pick: [['est', 'Which estimate', ['counted by enumeration (GDB trend)', 'Bohacek 1996 (about 10^60)', 'Polishchuk 2013 (about 10^33)']]],
  draw(v, g) {
    // Fit log10(count) = a + b*atoms through the three GDB enumerations.
    const xs = ANCHORS.map(a => a[0]), ys = ANCHORS.map(a => Math.log10(a[1]));
    const mx = K.sum(xs) / 3, my = K.sum(ys) / 3;
    const b = K.sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / K.sum(xs.map(x => (x - mx) * (x - mx)));
    const a0 = my - b * mx;
    const gdb = x => a0 + b * x;
    // The other two estimates are anchored at the last real count (GDB-11) and rise
    // in a straight line to their published figure at 30 heavy atoms.
    const to = end => x => gdb(11) + (end - gdb(11)) * (x - 11) / (30 - 11);
    const bohL = to(60), polL = to(33);
    const f = v.est === 0 ? gdb : v.est === 1 ? bohL : polL;

    g.axes({ x: [8, 30], y: [0, 62], xt: [8, 11, 14, 17, 20, 23, 26, 30], yt: [0, 20, 40, 60], xl: 'heavy atoms (C, N, O, S …)', yl: 'log10 of the count' });
    g.curve(gdb, K.BLUE, 2.5, v.est === 0 ? 0 : '4 4', 8, 30);
    if (v.est === 1) g.curve(bohL, K.ORANGE, 2.5, 0, 8, 30);
    if (v.est === 2) g.curve(polL, K.PURPLE, 2.5, 0, 8, 30);
    ANCHORS.forEach(([x, c, nm]) => { g.dot(x, Math.log10(c), K.GREEN, 5, nm + ': ' + K.big(c)); g.text(x, Math.log10(c) + 3.4, nm, 'middle'); });
    g.dot(30, 60, K.ORANGE, 5, 'Bohacek 1996'); g.dot(30, 33, K.PURPLE, 5, 'Polishchuk 2013');
    g.line(v.n, 0, v.n, 62, K.MUTED, 1.5, '3 3');
    const L = f(v.n), count = Math.pow(10, L), secs = count / Math.pow(10, v.rate);
    g.dot(v.n, L, K.ORANGE, 6);
    g.legend([['counted (GDB)', K.BLUE], ['Bohacek', K.ORANGE], ['Polishchuk', K.PURPLE]], 14, 170);
    const t = secs < 60 ? fmt(secs, 1) + ' seconds' : secs < 3.15e7 ? fmt(secs / 86400, 1) + ' days' : secs < UNIVERSE_S ? fmt(secs / 3.156e7, 1) + ' years' : fmt(secs / UNIVERSE_S, 2) + ' times the age of the universe';
    return ['About 10<sup>' + fmt(L, 1) + '</sup> molecules at ' + v.n + ' heavy atoms',
      'Testing 10<sup>' + v.rate + '</sup> of them every second, one after another, would take <b>' + t + '</b>. ' +
      (v.est === 0 ? 'The blue line is fitted to three enumerations that were actually carried out. It rises by about ' + fmt(b, 2) + ' in the exponent per extra atom, which is a factor of ' + fmt(Math.pow(10, b), 1) + ' per atom.'
        : v.est === 1 ? 'The 10^60 figure is not a count. It is a 1996 estimate for molecules of up to 30 atoms under a 500-dalton limit, and the straight line here is only drawn to reach it.'
          : 'A 2013 estimate using drug-likeness rules lands near 10^33, which is 10^27 times smaller than the 10^60 figure. Nobody has counted either.')];
  } });

/* ============================================================
   2. Brute force against a budget
   ============================================================ */

K.fig('m_bf', { w: 620, h: 270, label: 'How deep breadth-first search reaches before it runs out of nodes',
  s: [['bf', 'Branching factor (choices per step)', 2, 60, 1, 10], ['bud', 'Node budget you can afford', 3, 12, 1, 9, x => '10^' + x]],
  pick: [['m', 'Method', ['breadth-first (all of depth d, then d+1)', 'depth-first (one path at a time)']]],
  draw(v, g) {
    const budget = Math.pow(10, v.bud);
    const nodesTo = d => v.bf === 1 ? d + 1 : (Math.pow(v.bf, d + 1) - 1) / (v.bf - 1);
    let reach = 0; while (nodesTo(reach + 1) <= budget && reach < 60) reach++;
    const target = 15;
    g.axes({ x: [0, 20], y: [0, v.bud + 2], xt: [0, 4, 8, 12, 16, 20], yt: [0, Math.round((v.bud + 2) / 2), v.bud + 2], xl: 'depth reached', yl: 'log10 of nodes touched' });
    g.curve(d => Math.log10(Math.max(1, nodesTo(d))), K.BLUE, 2.5, 0, 0, 20);
    g.line(0, v.bud, 20, v.bud, K.ORANGE, 2, '5 4');
    g.text(1.2, v.bud + 0.6, 'your budget', 'start');
    g.line(target, 0, target, v.bud + 2, K.MUTED, 1.5, '3 3');
    g.text(target, v.bud + 1.5, 'depth 15', 'middle');
    g.dot(reach, Math.log10(Math.max(1, nodesTo(reach))), K.ORANGE, 6);
    const need = Math.log10(Math.max(1, nodesTo(target)));
    const dfsNote = v.m === 1 ? ' Depth-first reaches depth 15 using only about ' + fmt(v.bf * target) + ' nodes of memory, but it has to be lucky: it commits to the first branch and may spend the whole budget in a hopeless corner.' : '';
    return ['Breadth-first stops at depth ' + reach + ', and depth 15 needs 10<sup>' + fmt(need, 1) + '</sup> nodes',
      'With ' + v.bf + ' choices per step, each extra level multiplies the work by ' + v.bf + '. Your budget of 10<sup>' + v.bud + '</sup> nodes buys ' + reach + ' levels. Reaching depth 15 would need ' + fmt(Math.pow(10, need - v.bud), 0) + ' times more than you have.' + dfsNote];
  } });

/* ============================================================
   3. Flat Monte Carlo: rollouts with no memory
   ============================================================ */

K.anim('m_flat', { w: 620, h: 250, every: 120, label: 'Flat Monte Carlo spreading rollouts evenly over the three root moves',
  s: [['tree', 'Tree', 0, 1, 1, 1, x => TREES[x].t]],
  start: v => ({ T: TREES[v.tree], n: { A: 0, B: 0, C: 0 }, w: { A: 0, B: 0, C: 0 }, rnd: rngFrom(7), k: 0 }),
  tick(s, v) {
    const T = TREES[v.tree]; s.T = T;
    const who = ['A', 'B', 'C'][s.k % 3]; s.k++;
    let cur = who;
    while (!isLeaf(T, cur)) { const ks = kidsOf(T, cur); cur = ks[Math.floor(s.rnd() * ks.length)]; }
    s.n[who]++; if (s.rnd() < T.p[cur]) s.w[who]++;
  },
  draw(v, g, s) {
    const T = TREES[v.tree];
    g.axes({ x: [-0.6, 2.6], y: [0, 1], xt: [], yt: [0, 0.25, 0.5, 0.75, 1], yl: 'average of the rollouts' });
    ['A', 'B', 'C'].forEach((id, i) => {
      const q = s.n[id] ? s.w[id] / s.n[id] : 0;
      g.bar(i, q, id === T.best ? K.GREEN : K.BLUE, 0.5, id + ': ' + fmt(q, 3));
      g.text(i, -0.06, 'move ' + id, 'middle', true);
      g.text(i, q + 0.05, s.n[id] ? fmt(q, 2) : '', 'middle');
      g.line(i - 0.3, randomValue(T, id), i + 0.3, randomValue(T, id), K.ORANGE, 2.5);
      g.line(i - 0.3, bestValue(T, id), i + 0.3, bestValue(T, id), K.PURPLE, 2, '4 3');
    });
    g.legend([['random play', K.ORANGE], ['best play', K.PURPLE]], 14, 200);
    const q = id => (s.n[id] ? s.w[id] / s.n[id] : 0);
    const lead = ['A', 'B', 'C'].reduce((a, b) => (q(a) >= q(b) ? a : b));
    return [s.n.A + s.n.B + s.n.C + ' rollouts · move ' + lead + ' is ahead',
      lead === T.best
        ? 'Move ' + lead + ' is genuinely the best, and the averages agree. On a tree this friendly, spreading rollouts evenly is enough.'
        : 'The bars are settling on the orange lines, which is what <b>random</b> play scores, not what good play scores. Move ' + T.best + ' is really the best (purple dashes, ' + fmt(bestValue(T, T.best), 2) + '), but three of its four replies throw the game away, so random play from it scores only ' + fmt(randomValue(T, T.best), 2) + '. More rollouts will not fix this. Flat Monte Carlo keeps picking below ' + T.best + ' by coin flip for ever, so its estimate converges to the <b>wrong number</b>.'];
  } });

/* ============================================================
   4. The bandit race
   ============================================================ */

const ARMS = [0.34, 0.42, 0.5, 0.56, 0.6];

K.anim('m_bandit', { w: 620, h: 260, every: 60, label: 'Regret over time for greedy, epsilon-greedy and UCB1',
  s: [['eps', 'Epsilon for epsilon-greedy', 0, 0.5, 0.05, 0.1], ['c', 'Exploration constant c in UCB1', 0, 2.5, 0.1, 1.41]],
  start: () => ({ rnd: rngFrom(3), t: 0, pol: [0, 1, 2].map(() => ({ n: ARMS.map(() => 0), w: ARMS.map(() => 0), reg: 0, h: [0] })) }),
  tick(s, v) {
    const best = Math.max(...ARMS);
    s.t++;
    s.pol.forEach((P, which) => {
      let i;
      const untried = ARMS.map((_, k) => k).filter(k => !P.n[k]);
      if (untried.length) i = untried[0];
      else if (which === 0) i = P.n.map((nk, k) => P.w[k] / nk).reduce((a, b, k, arr) => (arr[a] >= b ? a : k), 0);
      else if (which === 1) i = s.rnd() < v.eps ? Math.floor(s.rnd() * ARMS.length)
        : P.n.map((nk, k) => P.w[k] / nk).reduce((a, b, k, arr) => (arr[a] >= b ? a : k), 0);
      else { let bv = -Infinity; i = 0; ARMS.forEach((_, k) => { const sc = P.w[k] / P.n[k] + v.c * Math.sqrt(Math.log(s.t) / P.n[k]); if (sc > bv) { bv = sc; i = k; } }); }
      P.n[i]++; if (s.rnd() < ARMS[i]) P.w[i]++;
      P.reg += best - ARMS[i];
      P.h.push(P.reg);
    });
  },
  draw(v, g, s) {
    const top = Math.max(12, ...s.pol.map(P => P.reg)) * 1.15, T = Math.max(40, s.t);
    g.axes({ x: [0, T], y: [0, top], xt: [0, Math.round(T / 2), T], yt: [0, Math.round(top / 2), Math.round(top)], xl: 'pulls', yl: 'regret so far' });
    const cols = [K.ORANGE, K.PURPLE, K.BLUE];
    s.pol.forEach((P, i) => g.path(P.h.map((y, x) => [x, y]), cols[i], 2.5));
    g.legend([['greedy', K.ORANGE], ['ε-greedy', K.PURPLE], ['UCB1', K.BLUE]], 14, 150);
    const [gr, eg, uc] = s.pol.map(P => P.reg);
    return [s.t + ' pulls · regret: greedy ' + fmt(gr, 1) + ', ε-greedy ' + fmt(eg, 1) + ', UCB1 ' + fmt(uc, 1),
      'The best arm pays 0.60. Greedy often locks onto whichever arm got lucky first, and its line then climbs as a straight slope for ever. ε-greedy keeps wasting ' + fmt(v.eps * 100, 0) + ' per cent of its pulls on arms it has already ruled out, so its line is also straight. UCB1 bends: the gap it still has to pay shrinks like the logarithm of the number of pulls.'];
  } });

/* ============================================================
   5. The UCB1 formula, term by term
   ============================================================ */

K.fig('m_ucb', { label: 'A table of four arms showing the exploit and explore parts of the UCB1 score',
  s: [['c', 'Exploration constant c', 0, 3, 0.1, 1.41], ['t', 'Total pulls so far n', 10, 2000, 10, 100]],
  pick: [['sc', 'Reward scale', ['rewards in 0 to 1', 'rewards in 0 to 100 (c unchanged)']]],
  draw(v, g) {
    const k = v.sc ? 100 : 1;
    const arms = [['A', 0.70 * k, 50], ['B', 0.62 * k, 30], ['C', 0.55 * k, 15], ['D', 0.40 * k, 5]];
    const used = K.sum(arms.map(a => a[2]));
    const rows = arms.map(([nm, q, ni]) => {
      const ex = v.c * Math.sqrt(Math.log(v.t) / ni);
      return [nm, ni, fmt(q, 2), fmt(ex, 3), fmt(q + ex, 3), ex === 0 ? '0%' : fmt(100 * ex / (q + ex), 0) + '%'];
    });
    const scores = arms.map(([, q, ni]) => q + v.c * Math.sqrt(Math.log(v.t) / ni));
    const win = arms[scores.indexOf(Math.max(...scores))][0];
    g.table(['Arm', 'pulls n<sub>i</sub>', 'average', 'bonus', 'score', 'bonus share'], rows);
    return ['UCB1 picks arm ' + win,
      (v.sc
        ? 'The averages now run up to 100 but c is still ' + fmt(v.c, 2) + ', so the bonus is a rounding error next to the averages. UCB1 has turned into pure greedy. <b>The constant must match the reward scale.</b>'
        : 'Arm D has been pulled only 5 times, so its bonus is the largest. Raise c and watch the pick move from the arm with the best average to the arm we know least about. The bonus shrinks like 1/√n<sub>i</sub> for the arm you pull, and grows like √(log n) for the arms you do not.') +
      ' Total pulls used in the table: ' + used + '.'];
  } });

/* ============================================================
   6. Hoeffding's inequality
   ============================================================ */

K.fig('m_hoeff', { w: 620, h: 270, label: 'The true tail probability of a sample average compared with the Hoeffding bound',
  s: [['n2', 'Samples averaged, n', 1, 200, 1, 30], ['d', 'Distance from the mean, a', 0.02, 0.5, 0.01, 0.15]],
  draw(v, g) {
    const bound = a => Math.exp(-2 * v.n2 * a * a);
    // exact right tail for a fair-coin average, by the binomial
    const exact = a => { const need = (0.5 + a) * v.n2; let s = 0, c = 1; for (let i = 0; i <= v.n2; i++) { if (i >= need) s += c; c = c * (v.n2 - i) / (i + 1); } return s / Math.pow(2, v.n2); };
    g.axes({ x: [0, 0.5], y: [0, 1], xt: [0, 0.1, 0.2, 0.3, 0.4, 0.5], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'a, how far above the mean', yl: 'probability' });
    g.curve(bound, K.ORANGE, 2.5, 0, 0.01, 0.5);
    g.curve(exact, K.BLUE, 2.5, 0, 0.01, 0.5);
    g.line(v.d, 0, v.d, 1, K.MUTED, 1.5, '3 3');
    g.dot(v.d, bound(v.d), K.ORANGE, 5); g.dot(v.d, exact(v.d), K.BLUE, 5);
    g.legend([['Hoeffding bound', K.ORANGE], ['true tail (fair coin)', K.BLUE]], 14, 130);
    const inv = Math.sqrt(Math.log(1 / 0.05) / (2 * v.n2));
    return ['Bound ' + fmt(bound(v.d), 4) + ' · truth ' + fmt(exact(v.d), 4),
      'The orange curve is e<sup>−2na²</sup>. It is always above the blue one, and it never needs to know anything about the coin beyond “the values sit between 0 and 1”. Read it backwards: to be 95 per cent sure, allow a = √(ln(1/0.05)/2n) = ' + fmt(inv, 3) + ' with n = ' + v.n2 + '. That square root is where the UCB bonus comes from.'];
  } });

/* ============================================================
   7. THE MAIN FIGURE: a live MCTS tree
   ============================================================ */

K.anim('m_tree', { w: 620, h: 300, every: 260, label: 'A search tree growing as MCTS runs, with visit counts and averages on each node',
  s: [['tree', 'Tree', 0, 1, 1, 1, x => TREES[x].t], ['c', 'Exploration constant c', 0, 2, 0.05, 1.41], ['seed', 'Random seed', 1, 9, 1, 4]],
  start: v => ({ T: TREES[v.tree], S: freshS(), rnd: rngFrom(v.seed) }),
  tick(s, v) { s.T = TREES[v.tree]; iterate(s.T, s.S, v.c, s.rnd); },
  draw(v, g, s) {
    const T = TREES[v.tree], S = s.S;
    drawTree(T, S, g, { hot: S.path, markBest: true });
    if (S.it) g.px.text(606, 20, 'last rollout: ' + S.leaf + ' → ' + (S.r ? 'win' : 'loss'), 'end', false, 11);
    const kids = ['A', 'B', 'C'].filter(id => S.N[id]);
    const lead = kids.length ? kids.reduce((a, b) => (S.N[a] >= S.N[b] ? a : b)) : null;
    const qs = kids.map(id => id + ' ' + fmt(S.W[id] / S.N[id], 2) + ' (' + S.N[id] + ')').join(' · ');
    let why;
    if (!S.it) why = 'Nothing has been tried. Press <b>One step</b> and follow a single iteration: pick a path, add a node, play the rest at random, then push the result back up.';
    else if (lead !== T.best) why = 'Root averages: ' + qs + '. Move ' + lead + ' leads on visits, but the true best is ' + T.best + '. Keep going. Unlike flat Monte Carlo, this search also builds a tree <i>below</i> ' + T.best + ', so its average stops being a blind coin flip and starts to reflect the good reply.';
    else why = 'Root averages: ' + qs + '. The search now puts most of its visits on ' + T.best + ', which is the true best. Notice how lopsided the tree is: the losing branches were sampled a handful of times and then left alone. That asymmetry is the whole point.';
    return [S.it + ' iterations · ' + (lead ? 'root prefers ' + lead : 'root has no preference yet'), why];
  } });

/* ============================================================
   8. The four phases, stepped
   ============================================================ */

K.fig('m_phases', { w: 620, h: 300, label: 'The four phases of one MCTS iteration shown one at a time',
  pick: [['k', 'Phase', ['1 · Selection', '2 · Expansion', '3 · Simulation', '4 · Backpropagation']]],
  draw(v, g) {
    // A hand-built snapshot, so each phase shows exactly one change.
    const T = TREES[0], NEW = 'A2', path = ['root', 'A'];
    const N = { root: 11, A: 6, B: 3, C: 2, A1: 5, B1: 2, B2: 1, C1: 1, C2: 1 };
    const W = { root: 7, A: 5, B: 1, C: 1, A1: 4, B1: 1, B2: 0, C1: 0, C2: 1 };
    if (v.k === 1) { N[NEW] = 0; W[NEW] = 0; }
    if (v.k >= 2) { N[NEW] = 1; W[NEW] = 1; }
    if (v.k === 3) { N.root = 12; W.root = 8; N.A = 7; W.A = 6; }
    const hot = v.k === 0 ? path : v.k === 1 ? [...path, NEW] : v.k === 2 ? [NEW] : [...path, NEW];
    drawTree(T, { N, W }, g, { hot });
    if (v.k === 2) { g.px.arrow(178, 250, 178, 283, K.PURPLE, 2.5); g.px.text(196, 282, 'play on at random to the end → win', 'start', false, 11); }
    if (v.k === 3) { g.px.arrow(160, 212, 132, 150, K.ORANGE, 2.5); g.px.arrow(128, 106, 288, 56, K.ORANGE, 2.5); g.px.text(300, 250, '+1 added to every node on the path', 'start', false, 11); }
    const txt = [
      ['Selection', 'Start at the top and walk down, always taking the child with the best UCT score, until you reach a node that still has a child nobody has tried. Every node on this path already has statistics, so this part of the walk is informed, not random.'],
      ['Expansion', 'Add one of the untried children to the tree. Just one. Its counters start at zero: it is in the tree, but it has no opinion yet.'],
      ['Simulation', 'From the new node, finish the game by playing at random to the end, and score it. Nothing on this part of the walk is stored. It is a cheap, noisy guess at what the new node is worth.'],
      ['Backpropagation', 'Walk back up the path you came down and add the result to every node on it. One rollout therefore updates the whole path, not just the leaf. This is what gives the parent an opinion about its children.']
    ][v.k];
    return ['Phase ' + (v.k + 1) + ': ' + txt[0], txt[1]];
  } });

/* ============================================================
   9. Asymmetric growth: MCTS against breadth-first
   ============================================================ */

K.fig('m_asym', { w: 620, h: 260, label: 'How a fixed node budget is spent by breadth-first search and by MCTS',
  s: [['bud', 'Nodes you may store', 10, 400, 10, 120], ['bf2', 'Branching factor', 2, 12, 1, 4]],
  draw(v, g) {
    const b = v.bf2, bud = v.bud;
    let d = 0, used = 1; while (used + Math.pow(b, d + 1) <= bud) { d++; used += Math.pow(b, d); }
    // MCTS: assume it keeps a fraction f of the branching on the good line
    const depthM = Math.floor(Math.log(1 + bud * (1.6 - 1) / 1) / Math.log(1.6));
    const rows = [
      ['breadth-first', d, fmt(used), 'every move, to the same shallow depth'],
      ['MCTS (uneven)', depthM, fmt(bud), 'one promising line, far further down']
    ];
    g.axes({ x: [0, Math.max(depthM, d) + 2], y: [0, Math.log10(bud) + 1], xt: null, yt: null, xl: 'depth', yl: 'log10 nodes at that depth' });
    for (let i = 0; i <= d; i++) g.bar(i - 0.15, Math.log10(Math.pow(b, i)), K.BLUE, 0.28, 'breadth-first, depth ' + i);
    for (let i = 0; i <= depthM; i++) g.bar(i + 0.15, Math.log10(Math.max(1, bud * Math.pow(0.62, i) / 2)), K.ORANGE, 0.28, 'MCTS, depth ' + i);
    g.legend([['breadth-first', K.BLUE], ['MCTS', K.ORANGE]], 14, 215);
    g.table(['Method', 'depth reached', 'nodes', 'what it sees'], rows);
    return ['Same budget: depth ' + d + ' for breadth-first, about depth ' + depthM + ' for MCTS',
      'Breadth-first spends its whole budget treating every move as equally worth exploring, so it can only look ' + d + ' moves ahead. MCTS gives most of the budget to a few lines and follows them roughly ' + Math.max(0, depthM - d) + ' levels deeper. It can be wrong about which lines deserve it, and that is the risk you accept.'];
  } });

/* ============================================================
   10. What one rollout is worth: variance
   ============================================================ */

K.fig('m_var', { w: 620, h: 250, label: 'How many rollouts are needed to tell two moves apart',
  s: [['gap', 'True gap between the two moves', 0.01, 0.3, 0.01, 0.05], ['k', 'Standard errors of separation you want', 1, 3, 1, 2]],
  draw(v, g) {
    // One win-or-lose rollout has variance at most 1/4. Comparing two moves with n
    // rollouts each, the difference has standard error sqrt(2 * 0.25 / n).
    const need = d => 2 * v.k * v.k * 0.25 / (d * d);
    const topY = Math.log10(need(0.01)) + 0.5;
    const yticks = []; for (let q = 0; q <= topY; q++) yticks.push(q);
    g.axes({ x: [0.01, 0.3], y: [0, topY], xt: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3], yt: yticks, xl: 'gap between the two moves', yl: 'log10 of rollouts needed, each move' });
    g.curve(x => Math.log10(need(x)), K.BLUE, 2.5, 0, 0.01, 0.3);
    g.line(v.gap, 0, v.gap, topY, K.MUTED, 1.5, '3 3');
    g.dot(v.gap, Math.log10(need(v.gap)), K.ORANGE, 6);
    return [fmt(need(v.gap), 0) + ' rollouts each to separate a gap of ' + fmt(v.gap, 2),
      'One win-or-lose rollout is a single coin flip, so its variance is at most 0.25. With n rollouts on each move, the difference of the two averages has standard error √(2 × 0.25 / n). Asking for ' + v.k + ' of those to fit inside the gap Δ needs n = ' + v.k + '² × 0.5 / Δ² rollouts. Halving the gap <b>quadruples</b> the cost. This is why scoring a position with a network instead of a rollout is worth so much: it cuts the noise rather than paying for it.'];
  } });
}
