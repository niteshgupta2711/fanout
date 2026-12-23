{
const { fmt } = K;
const rng2 = seed => { let a = (K.hash('adv', seed) || 1) >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ============================================================
   Progressive widening
   ============================================================ */

K.fig('m_widen', { w: 620, h: 260, label: 'How many children a node is allowed to open as its visit count grows',
  s: [['C', 'Constant C', 0.5, 6, 0.5, 2], ['al', 'Exponent alpha', 0.1, 0.9, 0.05, 0.4], ['tot', 'Children that actually exist', 10, 40000, 10, 1000]],
  draw(v, g) {
    const allow = N => Math.min(v.tot, Math.ceil(v.C * Math.pow(N, v.al)));
    const top = Math.log10(v.tot) + 0.3, yt = [];
    for (let q = 0; q <= top; q++) yt.push(q);
    g.axes({ x: [0, 5], y: [0, top], xt: [0, 1, 2, 3, 4, 5], yt, xl: 'log10 of visits to this node', yl: 'log10 of children opened' });
    g.curve(x => Math.log10(allow(Math.pow(10, x))), K.BLUE, 2.5, 0, 0, 5);
    g.line(0, Math.log10(v.tot), 5, Math.log10(v.tot), K.ORANGE, 2, '5 4');
    g.text(1, Math.log10(v.tot) + 0.12, 'all of them', 'start');
    const atN = [10, 100, 1000, 10000, 100000];
    g.table(['visits N', 'children opened', 'visits per child'],
      atN.map(N => [fmt(N), fmt(allow(N)), fmt(N / allow(N), 1)]));
    // visits needed before every child is open
    const full = Math.pow(v.tot / v.C, 1 / v.al);
    return ['At 1,000 visits the node opens ' + allow(1000) + ' of its ' + fmt(v.tot) + ' children',
      'Without widening, a node with ' + fmt(v.tot) + ' children has to try every one before UCT can compare any of them, and each gets a single noisy rollout. With ⌈C·N<sup>α</sup>⌉ the node opens children slowly, so the ones it has keep collecting visits. Opening all ' + fmt(v.tot) + ' would take about ' + (full > 1e6 ? '10<sup>' + fmt(Math.log10(full), 1) + '</sup>' : fmt(full, 0)) + ' visits, which is the point: you never do. Set α too low and good moves stay unseen; too high and you are back to spreading rollouts thin.'];
  } });

/* ============================================================
   PUCT against UCT
   ============================================================ */

const PM = [['e4', 0.42], ['d4', 0.31], ['Nf3', 0.14], ['c4', 0.08], ['g4', 0.03], ['a3', 0.02]];

K.fig('m_puct', { label: 'A table comparing the UCT bonus and the PUCT bonus for six moves',
  s: [['N', 'Total visits to the parent', 1, 800, 1, 50], ['cp', 'c_puct', 0.5, 4, 0.1, 1.5]],
  pick: [['vis', 'Visits so far', ['spread over the first three moves', 'all on the top move']]],
  draw(v, g) {
    const share = v.vis === 0 ? [0.5, 0.3, 0.2, 0, 0, 0] : [1, 0, 0, 0, 0, 0];
    const ns = share.map(s => Math.round(s * v.N));
    const tot = K.sum(ns) || 1;
    const rows = PM.map(([nm, p], i) => {
      const ni = ns[i], q = ni ? 0.5 + 0.1 * (3 - i) / 3 : 0;
      const uct = ni ? 1.41 * Math.sqrt(Math.log(tot) / ni) : Infinity;
      const puct = v.cp * p * Math.sqrt(tot) / (1 + ni);
      return [nm, fmt(p, 2), ni, ni ? fmt(q, 2) : '—', ni ? fmt(uct, 2) : 'infinite', fmt(puct, 3), fmt(q + puct, 3)];
    });
    const sc = PM.map(([, p], i) => (ns[i] ? 0.5 + 0.1 * (3 - i) / 3 : 0) + v.cp * p * Math.sqrt(tot) / (1 + ns[i]));
    const win = PM[sc.indexOf(Math.max(...sc))][0];
    g.table(['Move', 'prior P', 'visits N<sub>i</sub>', 'Q', 'UCT bonus', 'PUCT bonus', 'PUCT score'], rows);
    return ['PUCT picks ' + win,
      'The UCT bonus is infinite for any move with zero visits, so plain UCT must try all six before it can compare any of them. The PUCT bonus is finite at zero visits and proportional to the prior, so <b>a3 with a prior of 0.02 may never be tried at all</b>, and that is intended. Note the shape: √(sum of all the parent\'s visits) on top grows with the parent, while 1 + N<sub>i</sub> on the bottom is linear, not a square root. The bonus therefore falls off faster than UCT\'s once a move is being visited.'];
  } });

/* ============================================================
   RAVE: how fast the borrowed statistics are dropped
   ============================================================ */

K.fig('m_rave', { w: 620, h: 250, label: 'The weight given to RAVE statistics as the real visit count grows',
  s: [['b', 'Bias parameter b', 0.001, 0.2, 0.001, 0.05], ['nr', 'RAVE visits available', 10, 2000, 10, 400]],
  draw(v, g) {
    const beta = n => v.nr / (n + v.nr + 4 * n * v.nr * v.b * v.b);
    g.axes({ x: [0, 300], y: [0, 1], xt: [0, 50, 100, 150, 200, 250, 300], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'real visits to this move', yl: 'weight on the RAVE estimate' });
    g.curve(beta, K.BLUE, 2.5, 0, 0.5, 300);
    const half = (() => { let lo = 0.5, hi = 1e6; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (beta(m) > 0.5) lo = m; else hi = m; } return lo; })();
    if (half <= 300) { g.line(half, 0, half, 0.5, K.MUTED, 1.5, '3 3'); g.dot(half, 0.5, K.ORANGE, 5); }
    return ['RAVE still carries half the weight at ' + fmt(half, 0) + ' real visits',
      'RAVE answers “how did this move do anywhere in the rollout, not just here?”. It is biased, because a move can be good later and terrible now, but it arrives hundreds of times faster. The weight β = ñ / (n + ñ + 4nñb²) starts near 1 and decays to 0, so a node trusts the borrowed numbers early and the real ones later. Raise b and the search drops the borrowed numbers sooner.'];
  } });

/* ============================================================
   Three shapes of exploration bonus
   ============================================================ */

K.fig('m_bonus', { w: 620, h: 265, label: 'How the UCT, AlphaZero and polynomial exploration bonuses grow with the parent visit count',
  s: [['s', 'Visits to this child, s', 1, 200, 1, 20]],
  pick: [['norm', 'Scale', ['as written', 'each divided by its value at t = 100']]],
  draw(v, g) {
    const uct = t => Math.sqrt(Math.log(t) / v.s);
    const poly = t => Math.pow(t, 0.25) / Math.sqrt(v.s);
    const agz = t => Math.sqrt(t) / (1 + v.s);
    const k = v.norm ? [uct(100), poly(100), agz(100)] : [1, 1, 1];
    const fs = [t => uct(t) / k[0], t => poly(t) / k[1], t => agz(t) / k[2]];
    const top = Math.max(...fs.map(f => f(10000))) * 1.1;
    g.axes({ x: [1, 4], y: [0, top], xt: [1, 2, 3, 4], yt: [0, top / 2, top], xl: 'log10 of parent visits t', yl: 'size of the bonus' });
    const cols = [K.BLUE, K.PURPLE, K.ORANGE];
    fs.forEach((f, i) => g.curve(x => f(Math.pow(10, x)), cols[i], 2.5, 0, 1, 4));
    g.legend([['UCT', K.BLUE], ['polynomial', K.PURPLE], ['AlphaZero', K.ORANGE]], 14, 160);
    return ['At t = 10,000 and s = ' + v.s + ': UCT ' + fmt(uct(1e4), 3) + ', polynomial ' + fmt(poly(1e4), 3) + ', AlphaZero ' + fmt(agz(1e4), 3),
      'Blue is UCT\'s √(ln t / s), purple is t<sup>¼</sup>/√s, orange is AlphaZero\'s √t/(1+s). The logarithm is nearly flat: going from a thousand parent visits to ten thousand multiplies UCT\'s bonus by only ' + fmt(Math.sqrt(Math.log(1e4) / Math.log(1e3)), 2) + '. The other two keep climbing. That difference is not cosmetic: the finite-time proofs that exist for tree search need a bonus that grows like a <b>power</b> of t, not like √(log t). AlphaZero\'s √t/(1+s), chosen for practical reasons, happens to have the provable shape.'];
  } });

/* ============================================================
   Simple regret: picking the best arm with a fixed budget
   ============================================================ */

K.fig('m_simple', { w: 620, h: 275, label: 'Cumulative regret and chance of naming the best arm, both against the exploration constant',
  s: [['cc', 'Exploration constant c', 0, 3, 0.1, 1.4]],
  draw(v, g) {
    const arms = [0.60, 0.55, 0.50, 0.45, 0.40, 0.35, 0.30, 0.25];
    const K8 = arms.length, REPS = 200, BUD = 512, BEST = Math.max(...arms);
    const pull = (i, rnd) => (rnd() < arms[i] ? 1 : 0);
    // Pick an argmax at random, so a tie never quietly favours the best arm.
    const argmax = (xs, rnd) => { const m = Math.max(...xs), ties = xs.map((x, i) => [x, i]).filter(p => p[0] === m); return ties[Math.floor(rnd() * ties.length)][1]; };
    function ucb(c, rnd) {
      const n = arms.map(() => 0), w = arms.map(() => 0); let reg = 0;
      for (let t = 0; t < BUD; t++) {
        let i = n.findIndex(x => !x);
        if (i < 0) i = argmax(arms.map((_, k) => w[k] / n[k] + c * Math.sqrt(Math.log(t + 1) / n[k])), rnd);
        n[i]++; w[i] += pull(i, rnd); reg += BEST - arms[i];
      }
      return { reg, pick: argmax(n.map((x, k) => (x ? w[k] / x : -1)), rnd) };
    }
    function halving(rnd) {
      let live = arms.map((_, i) => i);
      const rounds = Math.ceil(Math.log2(K8)), n = arms.map(() => 0), w = arms.map(() => 0);
      for (let r = 0; r < rounds && live.length > 1; r++) {
        const per = Math.max(1, Math.floor(BUD / (live.length * rounds)));
        live.forEach(i => { for (let j = 0; j < per; j++) { n[i]++; w[i] += pull(i, rnd); } });
        live = live.map(i => [w[i] / n[i] + rnd() * 1e-9, i]).sort((a, b) => b[0] - a[0]).slice(0, Math.ceil(live.length / 2)).map(p => p[1]);
      }
      return live[0];
    }
    const measure = c => { let reg = 0, hits = 0; for (let r = 0; r < REPS; r++) { const o = ucb(c, rng2(r + 1)); reg += o.reg; if (o.pick === 0) hits++; } return [reg / REPS, hits / REPS]; };
    const CS = [0, 0.2, 0.3, 0.5, 0.7, 1, 1.4, 2, 2.5, 3];
    K.srCache = K.srCache || { pts: CS.map(c => [c, measure(c)]), sh: (() => { let h = 0; for (let r = 0; r < REPS; r++) if (halving(rng2(r + 1)) === 0) h++; return h / REPS; })() };
    const pts = K.srCache.pts, maxReg = Math.max(...pts.map(p => p[1][0]));
    g.axes({ x: [0, 3], y: [0, 1], xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'exploration constant c', yl: 'both scaled to 0–1' });
    g.path(pts.map(([c, r]) => [c, r[0] / maxReg]), K.ORANGE, 2.5);
    g.path(pts.map(([c, r]) => [c, r[1]]), K.BLUE, 2.5);
    g.line(0, K.srCache.sh, 3, K.srCache.sh, K.PURPLE, 2, '5 4');
    g.text(2.55, K.srCache.sh + 0.05, 'halving', 'middle');
    const lowReg = pts.reduce((a, b) => (a[1][0] <= b[1][0] ? a : b))[0];
    const bestId = pts.reduce((a, b) => (a[1][1] >= b[1][1] ? a : b))[0];
    g.line(lowReg, 0, lowReg, 1, K.ORANGE, 1.2, '3 3');
    g.line(bestId, 0, bestId, 1, K.BLUE, 1.2, '3 3');
    g.line(Math.SQRT2, 0, Math.SQRT2, 1, K.MUTED, 1.5);
    g.text(Math.SQRT2, 1.04, 'c = √2', 'middle');
    const here = measure(v.cc);
    g.dot(v.cc, here[0] / maxReg, K.ORANGE, 6); g.dot(v.cc, here[1], K.BLUE, 6);
    g.legend([['cumulative regret', K.ORANGE], ['names the best arm', K.BLUE]], 14, 175);
    g.table(['c', 'regret over 512 pulls', 'names the best arm'],
      [[fmt(v.cc, 1), fmt(here[0], 1), fmt(100 * here[1], 0) + '%'],
      ['√2 (the value in the proof)', fmt(measure(Math.SQRT2)[0], 1), fmt(100 * measure(Math.SQRT2)[1], 0) + '%'],
      ['sequential halving (no c)', '—', fmt(100 * K.srCache.sh, 0) + '%']]);
    return ['At c = ' + fmt(v.cc, 1) + ': regret ' + fmt(here[0], 1) + ', names the best arm ' + fmt(100 * here[1], 0) + '% of the time',
      'Two different jobs, measured on one bandit. <b>Cumulative regret</b> asks what the search lost while learning. <b>Naming the best arm</b> is all the root of a search tree is ever asked to do, and it does not care what the simulations scored on the way. The two curves do not have the same best c, and neither of them is happiest at √2, the value the regret proof uses. Bubeck, Munos and Stoltz proved this is not bad luck: the better an algorithm\'s guaranteed cumulative regret, the worse its guaranteed simple regret must be. Sequential halving (purple) needs no constant at all, which is why it replaced PUCT at the root in Gumbel MuZero.'];
  } });

/* ============================================================
   The worst case: a trap that UCT falls into
   ============================================================ */

K.fig('m_worst', { w: 620, h: 280, label: 'A chain of decisions where the only good leaf hides behind a bad-looking branch',
  s: [['D', 'Depth of the chain', 2, 12, 1, 6]],
  draw(v, g) {
    const D = v.D, xs = i => 56 + i * (520 / Math.max(1, D));
    for (let i = 0; i < D; i++) {
      const x = xs(i), y = 70;
      g.px.rect(x - 22, y - 16, 44, 32, K.BLUE, null, 0.18);
      g.px.text(x, y + 5, 's' + (i + 1), 'middle', true, 12);
      if (i < D - 1) g.px.arrow(x + 22, y, xs(i + 1) - 22, y, K.BLUE, 2);
      g.px.arrow(x, y + 16, x, y + 60, K.ORANGE, 2);
      g.px.rect(x - 20, y + 60, 40, 26, K.ORANGE, null, 0.16);
      g.px.text(x, y + 77, '0.5', 'middle', false, 11);
    }
    const xl = xs(D - 1);
    g.px.rect(xl - 26, 186, 52, 30, K.GREEN, null, 0.25);
    g.px.text(xl, 206, '1.0', 'middle', true, 13);
    g.px.arrow(xl, 86, xl, 186, K.GREEN, 2.5);
    g.px.text(xl, 238, 'the only prize', 'middle', false, 11);
    g.px.text(56, 250, 'Every step offers “leave now for 0.5” or “carry on”.', 'start', false, 12);
    // Rough count of the samples UCT needs: it must beat 0.5 at every level
    const tower = d => { let x = 2; for (let i = 1; i < d; i++) { x = Math.exp(Math.min(x, 700)); if (!isFinite(x)) return Infinity; } return x; };
    const t = tower(D);
    const show = !isFinite(t) ? 'more than 10<sup>300</sup>' : t > 1e6 ? '10<sup>' + fmt(Math.log10(t), 1) + '</sup>' : fmt(t, 0);
    return ['At depth ' + D + ', the sample count before UCT commits to the prize is about ' + show,
      'At every state, stopping pays a certain 0.5 and carrying on pays 0.5 until the very last step, where it pays 1. UCT sees a long line of children that all average 0.5, and its bonus only grows like √(log t), so it needs a huge number of samples before it is willing to push one level deeper. The requirement compounds down the chain. Coquelin and Munos (2007) showed the sample count can be a tower of exponentials in the depth D: exp(exp(…exp(2))) with D−1 exponentials. MCTS is not a guarantee. It is a bet that your problem is not shaped like this.'];
  } });

/* ============================================================
   Retrosynthesis: an AND/OR tree
   ============================================================ */

const RNODES = {
  T: { x: 310, y: 30, t: 'Target', kind: 'mol', step: 0 },
  r1: { x: 200, y: 96, t: 'amide coupling', kind: 'rxn', step: 1, from: 'T' },
  r2: { x: 440, y: 96, t: 'alkylation', kind: 'rxn', step: 1, from: 'T' },
  A: { x: 118, y: 168, t: 'acid A', kind: 'mol', step: 2, from: 'r1', stock: true },
  B: { x: 258, y: 168, t: 'amine B', kind: 'mol', step: 2, from: 'r1' },
  C: { x: 440, y: 168, t: 'halide C', kind: 'mol', step: 2, from: 'r2', dead: true },
  r3: { x: 258, y: 234, t: 'reduction', kind: 'rxn', step: 4, from: 'B' },
  D: { x: 258, y: 300, t: 'nitro D', kind: 'mol', step: 4, from: 'r3', stock: true }
};

K.fig('m_retro', { w: 620, h: 330, label: 'A retrosynthesis search tree where a reaction needs all of its starting materials',
  pick: [['k', 'Step', ['the target', 'two ways to make it', 'what each way needs', 'in stock or not', 'finish the open branch', 'the route that works']]],
  draw(v, g) {
    const upto = [0, 1, 2, 2, 4, 4][v.k];
    const route = new Set(['T', 'r1', 'A', 'B', 'r3', 'D']);
    // Faint outlines where the tree will grow, so the shape is visible from the first step.
    for (const id in RNODES) {
      const nd = RNODES[id]; if (nd.step <= upto) continue;
      const w = nd.kind === 'rxn' ? 108 : 78;
      g.px.rect(nd.x - w / 2, nd.y - 15, w, 30, K.MUTED, null, 0.05);
      g.px.line(nd.x - w / 2, nd.y - 15, nd.x + w / 2, nd.y - 15, K.SOFT, 1, '3 3');
      g.px.line(nd.x - w / 2, nd.y + 15, nd.x + w / 2, nd.y + 15, K.SOFT, 1, '3 3');
    }
    if (upto < 4) g.px.text(310, 322, 'the tree grows downwards: dashed outlines are steps still to come', 'middle', false, 11);
    for (const id in RNODES) {
      const nd = RNODES[id]; if (nd.step > upto) continue;
      if (!nd.from) continue;
      const p = RNODES[nd.from];
      const on = v.k === 5 && route.has(id) && route.has(nd.from);
      g.px.line(p.x, p.y + 15, nd.x, nd.y - 15, on ? K.GREEN : K.SOFT, on ? 3 : 1.4);
    }
    // the AND arc: r1 needs both A and B
    if (upto >= 2) {
      const col = v.k === 5 ? K.GREEN : K.ORANGE;
      g.px.line(RNODES.A.x, 140, RNODES.B.x, 140, col, 2.5);
      g.px.text((RNODES.A.x + RNODES.B.x) / 2, 134, 'AND', 'middle', true, 10);
    }
    for (const id in RNODES) {
      const nd = RNODES[id]; if (nd.step > upto) continue;
      const w = nd.kind === 'rxn' ? 108 : 78, h = 30;
      let col = nd.kind === 'rxn' ? K.PURPLE : K.BLUE, op = 0.16;
      if (v.k >= 3 && nd.stock) { col = K.GREEN; op = 0.26; }
      if (v.k >= 3 && nd.dead) { col = K.ORANGE; op = 0.22; }
      if (v.k === 5 && route.has(id)) op = 0.3;
      g.px.rect(nd.x - w / 2, nd.y - h / 2, w, h, col, null, op);
      g.px.text(nd.x, nd.y + 4, nd.t, 'middle', nd.kind === 'mol', nd.kind === 'rxn' ? 11 : 12);
      if (v.k >= 3 && nd.stock) g.px.text(nd.x, nd.y + 24, 'in the catalogue', 'middle', false, 10);
      if (v.k >= 3 && nd.dead) g.px.text(nd.x, nd.y + 24, 'not buyable, no route', 'middle', false, 10);
    }
    const say = [
      ['One molecule, no route yet', 'Retrosynthesis runs the chemistry backwards. A move is not “place a stone”, it is “assume this bond was made by that reaction”, which replaces the target with the materials that reaction consumes. You win when every leaf is something you can buy.'],
      ['Two candidate reactions', 'These are the two moves the expansion network proposes. In a real run it proposes up to fifty, drawn from hundreds of thousands of reaction rules extracted from published chemistry.'],
      ['Each reaction needs all of its inputs', 'Here is what makes this different from a game. The orange bar is an AND: to use the amide coupling you need <b>both</b> acid A and amine B. In Go, one child is enough. Here a node is only solved when every child under the chosen reaction is solved, so the tree is an AND/OR tree and the backup has to carry “all of them” up, not “the best of them”.'],
      ['One branch is already dead', 'Acid A and nitro D are in the catalogue, so they are solved. Halide C has no route and cannot be bought, which kills the alkylation branch outright, however good the reaction looked.'],
      ['Keep going under the open branch', 'Amine B is not buyable, so the search expands it: a reduction turns it into nitro D, which is in the catalogue.'],
      ['A complete route', 'Follow the green path: buy nitro D, reduce it to amine B, and couple it with acid A to get the target. Every leaf of the chosen branch is purchasable, so the search stops. Nothing here needed a rollout to the end of a game, because “can I buy it?” is a lookup.']
    ][v.k];
    return say;
  } });

/* ============================================================
   Reward design for molecule generation
   ============================================================ */

K.fig('m_reward', { w: 620, h: 260, label: 'What a search optimises when the reward is only partly specified',
  s: [['w', 'Weight on the synthesis-difficulty penalty', 0, 1, 0.05, 0]],
  pick: [['obj', 'Score being maximised', ['potency only', 'potency minus difficulty']]],
  draw(v, g) {
    // Candidate molecules: [potency, synthetic difficulty, label]
    const C = [[0.35, 0.10, 'small, dull'], [0.55, 0.22, 'lead-like'], [0.72, 0.40, 'elaborated'], [0.86, 0.68, 'big, greasy'], [0.97, 0.95, 'unmakeable']];
    const w = v.obj === 0 ? 0 : v.w;
    const score = ([p, d]) => p - w * d;
    g.axes({ x: [0, 1], y: [0, 1], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'predicted potency', yl: 'how hard it is to make' });
    const best = C.reduce((a, b) => (score(a) >= score(b) ? a : b));
    C.forEach(c => {
      const on = c === best;
      g.dot(c[0], c[1], on ? K.ORANGE : K.BLUE, on ? 9 : 6, c[2] + ': score ' + fmt(score(c), 2));
      g.text(c[0], c[1] + (c[1] > 0.8 ? -0.07 : 0.09), c[2], c[0] > 0.8 ? 'end' : 'middle', on);
    });
    g.curve(x => (w ? (score(best) - x) / -w : 2), K.MUTED, 1.5, '4 4', 0, 1);
    return ['The search returns: ' + best[2],
      v.obj === 0
        ? 'With potency as the only reward, every extra iteration pushes the search further into the top-right corner, and the molecule it hands back cannot be made. The search did nothing wrong. It maximised exactly what you wrote down. <b>In chemistry the reward is the hard part, not the search.</b>'
        : 'Subtracting a synthesis penalty with weight ' + fmt(v.w, 2) + ' moves the answer back down. Set the weight too high and the search returns something trivially makeable and useless. There is no correct weight, which is why real systems score routes on several axes and let a chemist choose, instead of collapsing everything into one number.'];
  } });

/* ============================================================
   The AlphaZero self-play loop
   ============================================================ */

K.flow('m_selfplay', { w: 660, h: 300, label: 'The loop in which search trains the network and the network guides the search',
  nodes: { net: [100, 70, 'Network', 'service', 'p and v'], mcts: [330, 70, 'MCTS', 'worker', '800 sims'], game: [560, 70, 'Self-play game', 'store'], buf: [430, 215, 'Position store', 'db'], tr: [150, 215, 'Training', 'worker'] },
  edges: ['net>mcts', 'mcts>game', 'game>buf', 'buf>tr', 'tr>net'],
  steps: [
    { t: 'Ask the network', go: 'net>mcts', msg: 'p, v', say: 'At each new position the network gives a guess at the best moves (the policy p) and at who is winning (the value v). No rollout is played.' },
    { t: 'Search', go: 'mcts>game', msg: 'visit counts', say: 'The search runs its simulations and comes back with visit counts over the moves. These are better than the raw policy, because search looked ahead.', hot: ['mcts'] },
    { t: 'Play and record', go: 'game>buf', msg: 'position, counts', say: 'The move actually played is sampled from the visit counts. The position and the counts are stored. The game is played to the end.' },
    { t: 'Label with the result', note: { buf: 'plus who won' }, say: 'When the game finishes, every stored position is labelled with the final result.' },
    { t: 'Train', go: 'buf>tr', msg: 'batch', say: 'The network is trained to make its policy look like the search\'s visit counts, and its value look like the game result.' },
    { t: 'Better guide', go: 'tr>net', msg: 'new weights', say: 'The better network makes the next search better, which produces better counts, which train a better network. Search is the teacher and the network is the student.', hot: ['net'] }] });

/* ============================================================
   The algorithm in code
   ============================================================ */

K.trace('m_code', { label: 'One MCTS iteration in code', code: `
def iteration(root):
    node = root
    while node.untried == [] and node.kids:
        node = max(node.kids, key=uct)
    if node.untried:
        node = node.expand()
    reward = rollout(node.state)
    while node:
        node.n += 1
        node.w += reward
        node = node.parent`, steps: [
  { line: 2, vars: { node: 'root', 'root.n': '40' }, say: 'Start every iteration at the top. The tree from the last iteration is still there.' },
  { line: [3, 4], vars: { node: 'A (n=22)' }, say: 'Walk down while this node is fully expanded. The child with the best UCT score wins. This is the only place the exploration constant is used.' },
  { line: [5, 6], vars: { node: 'A2 (n=0)' }, say: 'The walk stopped at a node with an untried child, so add that child. One node per iteration, which is what keeps memory under control.' },
  { line: 7, vars: { reward: '1' }, say: 'Play from the new node to the end, at random, and score the result. Nothing from this walk is stored.' },
  { line: [8, 9, 10, 11], vars: { 'A2.n': '1', 'A.n': '23', 'root.n': '41' }, say: 'Walk back up adding the result to every node on the path. Each iteration therefore touches exactly one path, which is why an iteration costs the depth of the tree, not its size.' }] });
}
