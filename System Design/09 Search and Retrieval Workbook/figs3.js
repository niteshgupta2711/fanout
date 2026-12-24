{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const uni = (s, k = 1) => (K.hash(s, k) % 9973 + 0.5) / 9973, nor = s => Math.sqrt(-2 * Math.log(uni(s, 3))) * Math.cos(2 * Math.PI * uni(s, 11)), neg = x => String(x).replace('-', '−');

/* ================= Unit 5 ================= */
const PRR = [1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1];
K.fig('s09_pr', { h: 170, w: 620, label: 'Twelve results, right and wrong ones', s: [['k', 'Look at the first … results', 1, 12, 1, 5]], draw(v, g) {
  PRR.forEach((r, i) => { const on = i < v.k; g.px.rect(12 + i * 50, 14, 44, 44, r ? GREEN : ORANGE, '', on ? 0.55 : 0.12); g.px.text(34 + i * 50, 42, r ? '✓' : '✗', 'middle', on, 16); g.px.text(34 + i * 50, 74, String(i + 1), 'middle', false, 11); });
  g.px.line(12 + v.k * 50 - 3, 6, 12 + v.k * 50 - 3, 82, BLUE, 2.5); const h = PRR.slice(0, v.k).reduce((a, b) => a + b, 0), P = h / v.k, Q = h / 6;
  [['precision', P, BLUE], ['recall', Q, PURPLE]].forEach(([t, x, c], i) => { g.px.text(90, 112 + i * 32, t, 'end', true); g.px.rect(100, 96 + i * 32, 420 * x, 22, c, '', 0.65); g.px.text(108 + 420 * x, 112 + i * 32, fmt(x, 2), 'start', true); });
  return ['Precision ' + h + ' / ' + v.k + ' = ' + fmt(P, 2) + ', recall ' + h + ' / 6 = ' + fmt(Q, 2), 'Six recipes in the whole collection are right for this query. Five of them are in the list, and one was never found. So the recall cannot go above ' + fmt(5 / 6, 2) + ', however far we look.'];
} });

const dcg = G => G.reduce((a, x, i) => a + (2 ** x - 1) / Math.log2(i + 2), 0), apv = G => { let h = 0, s = 0; G.forEach((x, i) => { if (x) { h++; s += h / (i + 1); } }); return h ? s / h : 0; };
K.fig('s09_ndcg', { s: [1, 2, 3, 4].map(i => ['g' + i, 'Grade of result ' + i, 0, 3, 1, [3, 0, 1, 2][i - 1]]), draw(v, g) {
  const G = [v.g1, v.g2, v.g3, v.g4], I = G.slice().sort((a, b) => b - a), D0 = dcg(G), D1 = dcg(I), rr = G.findIndex(x => x > 0);
  g.table(['Place', 'Grade', 'Gain 2^grade − 1', 'Divide by', 'Counts', 'Ideal order'], G.map((x, i) => [i + 1, x, 2 ** x - 1, fmt(Math.log2(i + 2), 2), fmt((2 ** x - 1) / Math.log2(i + 2), 2), fmt((2 ** I[i] - 1) / Math.log2(i + 2), 2)]).concat([['', '', '', 'Sum', fmt(D0, 2), fmt(D1, 2)]]));
  return [D1 ? 'nDCG = ' + fmt(D0, 2) + ' / ' + fmt(D1, 2) + ' = ' + fmt(D0 / D1, 3) : 'No right result at all: nDCG is set to 0', 'The same list with yes or no (grade 1 and more is “right”): reciprocal rank ' + (rr < 0 ? 0 : fmt(1 / (rr + 1), 2)) + ', average precision ' + fmt(apv(G), 3) + '. These two do not see the difference between a good and a perfect result.'];
} });

const PN = [1, 0, 1, 1, 0, 1, 0, 1, 0, 1], PD = [2, 4, 7, 40, 9, 60, 15, 18, 80, 130];
K.fig('s09_pool', { h: 120, w: 620, label: 'Ten results of a new system, judged or not judged', s: [['d', 'Judged: the first … results of each old system', 5, 150, 5, 10]], pick: [['m', 'A result without judgement', ['counts as wrong', 'is left out'], 0]], draw(v, g) {
  let ok = 0, n = 0; PN.forEach((r, i) => { const j = PD[i] <= v.d; if (j) { n++; ok += r; } g.px.rect(12 + i * 60, 14, 52, 46, j ? (r ? GREEN : ORANGE) : SOFT, '', j ? 0.5 : 0.9); g.px.text(38 + i * 60, 43, j ? (r ? '✓' : '✗') : '?', 'middle', true, 17); g.px.text(38 + i * 60, 78, 'old: ' + PD[i], 'middle', false, 10); });
  g.px.text(12, 106, '“old” is the best place of this document in the lists of the old systems.', 'start', false, 11); const P = v.m ? (n ? ok / n : 0) : ok / 10;
  return ['Measured precision ' + fmt(P, 2) + ', true precision 0.6', n === 10 ? 'Everything is judged. The measured value is the true one.' : 'For ' + (10 - n) + ' of 10 results nobody has decided. The new system finds documents that the old ones placed far down, and ' + (v.m ? 'the value rests on only ' + n + ' results.' : 'it is punished for that.')];
} });

K.fig('s09_random', { h: 220, w: 620, label: 'All sums that chance alone can give', s: [['g', 'True improvement (hundredths)', 0, 10, 1, 4], ['n', 'Queries', 4, 12, 1, 8], ['r', 'Sample', 1, 20, 1, 1]], draw(v, g) {
  const d = Array.from({ length: v.n }, (_, i) => v.g + 6 * nor('rq' + v.r + '/' + i)), S = d.reduce((a, b) => a + b, 0), N = 2 ** v.n, bins = Array(41).fill(0), M = d.reduce((a, b) => a + Math.abs(b), 0); let ext = 0;
  for (let m = 0; m < N; m++) { let s = 0; for (let i = 0; i < v.n; i++) s += m >> i & 1 ? d[i] : -d[i]; if (Math.abs(s) >= Math.abs(S) - 1e-9) ext++; bins[Math.min(40, Math.round((s / M + 1) * 20))]++; }
  const mx = Math.max(...bins), at = (Math.abs(S) / M) * 20; bins.forEach((b, i) => { const h = b / mx * 140, e = Math.abs(i - 20) >= at - 0.5; g.px.rect(14 + i * 14.6, 160 - h, 12.6, h, e ? ORANGE : BLUE, '', 0.7); }); g.px.line(14 + ((S / M + 1) * 20) * 14.6 + 6, 10, 14 + ((S / M + 1) * 20) * 14.6 + 6, 168, PURPLE, 2.5);
  g.px.text(313, 180, 'average difference 0', 'middle', false, 11); g.px.text(14, 206, 'per query: ' + d.map(x => neg((x > 0 ? '+' : '') + Math.round(x))).join('  '), 'start', false, 12);
  const p = ext / N; return ['Measured ' + neg((S > 0 ? '+' : '') + fmt(S / v.n / 100, 3)) + ', p = ' + fmt(p, 3), 'If both systems were equal, each difference could just as well have the other sign. Of the ' + N + ' possible combinations of signs, ' + ext + ' give a sum at least as extreme as ours (orange). ' + (p < 0.05 ? 'That is rare. Luck is a poor explanation.' : 'That is not rare enough to rule out luck.')];
} });

K.seq('s09_logs', { w: 720, label: 'Events of one search', actors: [['p', 'Phone', 'client'], ['s', 'Search service', 'service'], ['l', 'Event log', 'queue']], scenes: [
  { t: 'A useful record', steps: [
    { from: 'p', to: 's', msg: '“lemon cake”', say: 'Each search gets its own number, here q-71.' },
    { from: 's', to: 'l', msg: 'q-71 showed 5, 9, 2', k: 'async', say: 'The service writes down what it <b>offered</b>: which recipes, in which order, with which version of the ranking.' },
    { from: 's', to: 'p', msg: 'recipes 5, 9, 2', k: 'reply', say: 'The page appears.' },
    { from: 'p', to: 'l', msg: 'q-71 seen: 5, 9', k: 'async', say: 'Recipe 2 was below the edge of the screen. The person never saw it. “Not clicked” would be unfair to it.' },
    { from: 'p', to: 'l', msg: 'q-71 click 9, event e-4', k: 'async', say: 'The click names the search, the recipe, and an identifier of its own.' },
    { from: 'p', to: 'l', msg: 'q-71 read 9 for 180 s', k: 'async', say: 'Three minutes on the page: probably a good answer. Three seconds and back would mean the opposite.' }] },
  { t: 'What goes wrong', steps: [
    { from: 'p', to: 'l', msg: 'click 9, event e-4', k: 'lost', bad: 1, say: 'The confirmation is lost in a tunnel. The phone does not know whether the click arrived.' },
    { from: 'p', to: 'l', msg: 'click 9, event e-4', k: 'async', say: 'It sends the event again, with the <b>same</b> identifier. The reader of the log drops the second one. (Workbook 08.)' },
    { at: 'l', msg: 'click without a search', k: 'do', say: 'A click for a search that is not in the log: a robot, or a lost record. It must not be used for learning.' },
    { at: 'l', msg: 'late events', k: 'do', say: 'Some phones send their events hours later. So a day is counted only after some waiting time, and corrected later.' }] }] });

K.fig('s09_bias', { s: [['a', 'True value of the old recipe (percent)', 5, 90, 5, 30], ['b', 'True value of the new recipe (percent)', 5, 90, 5, 45], ['p', 'Place of the new recipe', 1, 10, 1, 4]], pick: [['e', 'People look at place r with chance', ['1 / r', '1 / √r', '1 (they look at everything)'], 0]], draw(v, g) {
  const L = r => [1 / r, 1 / Math.sqrt(r), 1][v.e], q = v.p === 1 ? 2 : 1, R = [['old', v.a / 100, q], ['new', v.b / 100, v.p]].map(([n, t, r]) => { const seen = 10000 * L(r), c = Math.round(seen * t); return [n, r, fmt(L(r), 2), 10000, c, fmt(c / 100, 1) + ' %', fmt(c / L(r) / 100, 1) + ' %']; });
  g.table(['Recipe', 'Place', 'Chance to be seen', 'Shown', 'Clicks', 'Clicks / shown', 'Weighted: each click counts 1 / chance'], R); const raw = R[0][4] >= R[1][4] ? 'old' : 'new', tr = v.a >= v.b ? 'old' : 'new';
  return [raw === tr ? 'Raw clicks point to the right recipe' : 'Raw clicks prefer the ' + raw + ' recipe, but the ' + tr + ' one is better', 'Expected numbers for 10,000 page views. The weighted column gives back the true values, because the chance to be seen is divided out.'];
} });

K.fig('s09_ips', { h: 220, w: 620, label: 'Estimates from many samples', s: [['p', 'Chance that the place is seen (percent)', 2, 100, 1, 10], ['c', 'Largest weight that is allowed', 2, 50, 1, 50], ['n', 'Displays per estimate', 100, 5000, 100, 1000]], draw(v, g) {
  const p = v.p / 100, r = 0.4, w = Math.min(v.c, 1 / p), m = p * r * w, sd = Math.sqrt((p * r * w * w - m * m) / v.n), X = x => 20 + x * 560; g.px.line(X(0), 170, X(1), 170, MUTED, 1.5); [0, 0.2, 0.4, 0.6, 0.8, 1].forEach(x => g.px.text(X(x), 188, fmt(x, 1), 'middle', false, 11)); g.px.line(X(r), 10, X(r), 170, GREEN, 2.5); g.px.text(X(r) + 6, 20, 'truth 0.4', 'start', true);
  for (let i = 0; i < 160; i++) { const x = Math.max(0, Math.min(1, m + sd * nor('ip' + i))); g.px.dot(X(x), 40 + (i * 37) % 118, 3.2, ORANGE); } g.px.line(X(m), 30, X(m), 170, PURPLE, 2, '4 3'); g.px.text(300, 212, 'estimated value of one recipe, 160 repetitions', 'middle', false, 11);
  return ['Average ' + fmt(m, 2) + ', typical error ± ' + fmt(sd, 3), (w < 1 / p - 1e-9 ? 'The weight should be ' + fmt(1 / p, 0) + ' but is cut to ' + v.c + '. The dots stand closer together, around a wrong value.' : 'Each click counts ' + fmt(1 / p, 1) + ' times. The average is right. The rarer the place is seen, the wider the dots are spread.')];
} });

const RA = ['a', 'b', 'c', 'd', 'e'], RB = ['b', 'e', 'a', 'f', 'g'];
K.fig('s09_interleave', { h: 200, w: 560, label: 'Two rankings mixed into one', s: [['s', 'Coin throws (try another series)', 1, 12, 1, 1], ['c', 'The person clicks on place', 1, 5, 1, 2]], draw(v, g) {
  const out = [], used = new Set(); let na = 0, nb = 0, k = 0; while (out.length < 5) { const A = na < nb || (na === nb && uni('il' + v.s + '/' + k++, 5) < 0.5), L = A ? RA : RB, x = L.find(d => !used.has(d)); used.add(x); out.push([x, A]); if (A) na++; else nb++; }
  [['Ranking A', RA, 20], ['Shown', null, 210], ['Ranking B', RB, 400]].forEach(([t, L, x]) => { g.px.text(x + 65, 18, t, 'middle', true); (L ? L.map(d => [d, t === 'Ranking A']) : out).forEach(([d, A], i) => { const hit = !L && i === v.c - 1; g.px.rect(x, 28 + i * 33, 130, 28, A ? BLUE : PURPLE, '', hit ? 0.75 : 0.3); g.px.text(x + 65, 47 + i * 33, d + (L ? '' : A ? '  (from A)' : '  (from B)') + (hit ? ' ← click' : ''), 'middle', hit, 12); }); });
  const w = out[v.c - 1][1]; return ['This click is a point for ' + (w ? 'A' : 'B'), 'The two rankings take turns like captains who choose teams. When both have the same number, a coin decides who chooses next. Each takes its best recipe that is still free. The person sees one ordinary list.'];
} });

K.fig('s09_sample', { s: [['p', 'Searches that end well today (percent)', 5, 90, 1, 30], ['d', 'Smallest improvement to detect (percentage points)', 0.1, 3, 0.1, 0.3], ['t', 'Searches per day in the test (thousands)', 10, 2000, 10, 200]], draw(v, g) {
  const p = v.p / 100, d = v.d / 100, n = 16 * p * (1 - p) / d / d; g.table(['', 'Value'], [['Searches needed in each group', K.big(Math.round(n), 1)], ['Both groups together', K.big(Math.round(2 * n), 1)], ['Days', fmt(2 * n / v.t / 1000, 1)]]);
  return [fmt(Math.max(1, Math.ceil(2 * n / v.t / 1000)), 0) + ' day' + (2 * n / v.t / 1000 > 1 ? 's' : '') + ' at least', 'Rule of thumb n = 16 · p · (1 − p) / d², for a 5 percent error level and an 80 percent chance to see a real effect. Half the improvement needs four times as many searches. Always run full weeks, because weekends are different.'];
} });

const LD = [['A', 9, 0.2, 1], ['B', 6, 0.9, 3], ['C', 7, 0.5, 2], ['D', 3, 0.8, 1], ['E', 8, 0.1, 0]];
K.fig('s09_pairs', { s: [['w', 'Weight of the popularity', 0, 12, 0.5, 0]], draw(v, g) {
  const R = LD.map(d => [...d, d[1] + v.w * d[2]]).sort((a, b) => b[4] - a[4] || (a[0] < b[0] ? -1 : 1)); let bad = 0, all = 0; const list = []; R.forEach((a, i) => R.slice(i + 1).forEach(b => { if (a[3] !== b[3]) { all++; if (a[3] < b[3]) { bad++; list.push(b[0] + ' should be above ' + a[0]); } } }));
  g.table(['Recipe', 'BM25', 'Popularity', 'Score', 'Grade by a judge'], R.map(r => [r[0], r[1], r[2], fmt(r[4], 1), r[3]])); return [bad + ' of ' + all + ' pairs are in the wrong order', bad ? 'Wrong pairs: ' + list.slice(0, 4).join('; ') + (list.length > 4 ? '; …' : '.') : 'Every better recipe stands above every worse one. The exact scores do not matter, only their order.'];
} });

K.fig('s09_lambda', { s: [['a', 'Score of X (grade 0)', -2, 4, 0.1, 2], ['b', 'Score of Y (grade 3)', -2, 4, 0.1, 1], ['c', 'Score of Z (grade 1)', -2, 4, 0.1, 0]], draw(v, g) {
  const D = [['X', 0, v.a], ['Y', 3, v.b], ['Z', 1, v.c]], O = D.slice().sort((p, q) => q[2] - p[2]), rk = n => O.findIndex(o => o[0] === n) + 1, G = x => 2 ** x - 1, d = r => 1 / Math.log2(r + 1), id = 7 + 1 / Math.log2(3), F = { X: 0, Y: 0, Z: 0 }, rows = [];
  [[1, 0], [1, 2], [2, 0]].forEach(([i, j]) => { const [p, q] = [D[i], D[j]], de = Math.abs((G(p[1]) - G(q[1])) * (d(rk(p[0])) - d(rk(q[0])))) / id, rho = 1 / (1 + Math.exp(p[2] - q[2])), l = de * rho; F[p[0]] += l; F[q[0]] -= l; rows.push([p[0] + ' above ' + q[0], rk(p[0]) < rk(q[0]) ? 'yes' : 'no', fmt(de, 3), fmt(rho, 3), fmt(l, 3)]); });
  g.table(['Pair', 'In order?', 'nDCG change if swapped', 'Doubt 1 / (1 + e^(s₁ − s₂))', 'Push'], rows); g.table(['Recipe', 'Total push'], ['X', 'Y', 'Z'].map(n => [n, neg(fmt(F[n], 3))]));
  const n = O.reduce((a, o, i) => a + G(o[1]) * d(i + 1), 0) / id; return ['Order ' + O.map(o => o[0]).join(', ') + ', nDCG ' + fmt(n, 3), 'A positive push moves a recipe up. The pushes always add up to 0. The next tree of the model is built so that it predicts these three numbers.'];
} });

const LQ = [0.22, 0.30, 0.18, 0.26, 0.12, 0.45, 0.20, 0.15];
K.anim('s09_loop', { h: 220, w: 620, label: 'Eight recipes, their true value and what the system believes', every: 350, s: [['e', 'Searches with a random recipe on place 3 (percent)', 0, 30, 5, 0]], start: () => ({ t: 0, n: LQ.map((_, i) => (i < 3 ? 400 : 20)), c: LQ.map((q, i) => (i < 3 ? 400 : 20) * (i < 3 ? q : 0.1)) }), tick(s, v) {
  for (let u = 0; u < 60; u++) { const est = LQ.map((_, i) => s.c[i] / s.n[i]), top = est.map((x, i) => i).sort((a, b) => est[b] - est[a]).slice(0, 3); if (uni('ex' + s.t + '/' + u, 3) * 100 < v.e) top[2] = K.hash('pk' + s.t + '/' + u, 9) % 8; top.forEach((i, r) => { const w = 1 / (r + 1); if (uni('lk' + s.t + '/' + u + '/' + r, 1) < w) { s.n[i]++; if (uni('cl' + s.t + '/' + u + '/' + r, 2) < LQ[i]) s.c[i]++; } }); } s.t++; },
  draw(v, g, s) { const est = LQ.map((_, i) => s.c[i] / s.n[i]), top = est.map((x, i) => i).sort((a, b) => est[b] - est[a]).slice(0, 3); LQ.forEach((q, i) => { const x = 20 + i * 75, y = z => 170 - z * 300; g.px.rect(x, y(q), 26, q * 300, SOFT, 'true value ' + q, 1); g.px.rect(x + 28, y(est[i]), 26, est[i] * 300, top.includes(i) ? GREEN : BLUE, 'believed ' + fmt(est[i], 2), 0.7); g.px.text(x + 27, 188, String.fromCharCode(65 + i), 'middle', true); g.px.text(x + 27, 206, 'seen ' + K.big(Math.round(s.n[i])), 'middle', false, 10); });
    g.legend([['true value', SOFT], ['believed', BLUE], ['on the page', GREEN]], 14, 330); return ['On the page: ' + top.map(i => String.fromCharCode(65 + i)).join(', ') + (top.includes(5) ? '. The best recipe F was discovered.' : '. The best recipe, F, is not there.'), v.e ? 'A few random places give every recipe a chance. This costs some clicks today and corrects wrong beliefs.' : 'Only recipes that are already on the page are seen, and only seen recipes can get clicks. F had a bad start, and the system never finds out that it was wrong. (Clicks are counted only for looks here, so there is no position bias.)']; } });
//END-U5

/* ================= Unit 6 ================= */
const LAG = [['main store: change log', 0.2], ['waiting in the stream', 0], ['analyzer and extra data', 0.4], ['written to the shard and its copies', 0.1], ['until the next refresh', 0.5]];
K.fig('s09_lag', { h: 180, w: 620, label: 'Where the seconds go between a change and its visibility', s: [['in', 'Changes per second', 100, 5000, 100, 2000], ['cap', 'The indexer can do … per second', 500, 6000, 100, 3000], ['b', 'Changes waiting after a bulk import (thousands)', 0, 2000, 20, 0]], draw(v, g) {
  const w = v.b * 1000 / v.cap, P = LAG.map((l, i) => [l[0], i === 1 ? w : l[1]]), all = P.reduce((a, p) => a + p[1], 0), C = [BLUE, ORANGE, PURPLE, GREEN, MUTED]; let x = 14; P.forEach(([t, s], i) => { const q = s / all * 590; g.px.rect(x, 14, Math.max(1, q), 34, C[i], t, 0.7); x += q; g.px.dot(20, 72 + i * 22, 5, C[i]); g.px.text(32, 76 + i * 22, t, 'start', false, 12); g.px.text(420, 76 + i * 22, K.dur(s * 1000), 'end', true, 12); });
  const free = v.cap - v.in; return ['A change can be found after about ' + K.dur(all * 1000), v.b === 0 ? (free <= 0 ? 'But more changes arrive than the indexer can do. The queue grows, and so does the delay, without end.' : 'Nothing waits. Now import a million recipes with the third slider.') : free <= 0 ? 'The queue will never become empty: more arrives than is done.' : 'The queue becomes empty after ' + K.dur(v.b * 1000 / free * 1000) + ', because only ' + free.toLocaleString('en-US') + ' per second are left for old work.'];
} });

K.seq('s09_dual', { w: 720, label: 'Writing to two systems', actors: [['a', 'Recipe service', 'service'], ['d', 'Main store', 'db'], ['x', 'Search index', 'store']], scenes: [
  { t: 'Two writes', steps: [
    { from: 'a', to: 'd', msg: 'title = “Lemon cake”', say: 'The service writes the change to the main store.' },
    { at: 'a', msg: 'crash', k: 'crash', bad: 1, say: 'Between the two writes the program dies. No error reaches anybody.' },
    { at: 'x', msg: 'still “Lemon pie”', k: 'do', bad: 1, say: 'The index keeps the old title. Not for a second: <b>forever</b>, until somebody edits this recipe again. Swapping the two writes only swaps the damage.' }] },
  { t: 'Two editors', steps: [
    { from: 'a', to: 'd', msg: 'copy 1: “Lemon cake”', say: 'Two copies of the service handle two edits of the same recipe, one shortly after the other.' },
    { from: 'a', to: 'd', msg: 'copy 2: “Lemon tart”', say: 'In the main store, “Lemon tart” is the last one and wins.' },
    { from: 'a', to: 'x', msg: 'copy 2: “Lemon tart”', say: 'Copy 2 is quick.' },
    { from: 'a', to: 'x', msg: 'copy 1: “Lemon cake”', bad: 1, say: 'Copy 1 had a short pause and writes last. Now the index says “cake” and the store says “tart”. Nobody crashed, and both are wrong together.' }] },
  { t: 'One write, one log', steps: [
    { from: 'a', to: 'd', msg: 'recipe + event, together', say: 'The service writes only to the main store: the recipe and a note “recipe 71 changed, version 8” in <b>one transaction</b>. (Or the database’s own log is read, CDC.)' },
    { from: 'd', to: 'x', msg: 'recipe 71, version 8', k: 'async', say: 'A separate program reads the log in order and updates the index.' },
    { from: 'd', to: 'x', msg: 'recipe 71, version 8', k: 'async', say: 'If it dies, it starts again at its last bookmark. Some changes come twice. That is harmless if the index checks the version.' }] }] });

const EV = [['v1', 1, 'Lemon pie'], ['v3', 3, 'Lemon tart'], ['v2', 2, 'Lemon cake'], ['v4', 4, null], ['v3 again', 3, 'Lemon tart']];
K.fig('s09_versions', { s: [['i', 'Messages that have arrived', 0, 5, 1, 0]], pick: [['m', 'The index', ['writes whatever arrives', 'keeps the version, but forgets deleted recipes', 'keeps the version, also of deleted recipes'], 0]], draw(v, g) {
  let doc = null, ver = 0; const rows = EV.slice(0, v.i).map(([n, k, t]) => { const ok = v.m === 0 || k > ver; if (ok) { doc = t; ver = t === null && v.m === 1 ? 0 : k; } return [n, t === null ? 'delete' : 'title = ' + t, ok ? 'done' : 'ignored: ' + k + ' is not newer than ' + ver, doc || '(not there)']; });
  g.table(['Message', 'Content', 'What the index does', 'Then the index holds'], rows.length ? rows : [['–', '–', '–', '(not there)']]);
  const truth = v.i < 1 ? null : v.i < 2 ? 'Lemon pie' : v.i < 4 ? 'Lemon tart' : null; return [doc === truth ? 'The index agrees with the newest version that has arrived' : 'Wrong: the index holds ' + (doc ? '“' + doc + '”' : 'nothing') + ', but it should hold ' + (truth ? '“' + truth + '”' : 'nothing'), v.i === 5 ? (doc ? 'A deleted recipe is alive again. This is the worst kind: a text that somebody wanted to remove can be found by everybody.' : 'The old message could do no harm, because the version of the deletion was remembered.') : 'The messages arrive in the wrong order, and one of them twice. That is normal with several senders and repeated deliveries.'];
} });

K.seq('s09_rebuild', { w: 760, label: 'Building a new index beside the old one', actors: [['d', 'Store + log', 'db'], ['b', 'Builder', 'worker'], ['o', 'Index A (old)', 'store'], ['n', 'Index B (new)', 'store']], scenes: [
  { t: 'Forgetting the tail', steps: [
    { from: 'd', to: 'b', msg: 'copy of all recipes', say: 'The builder reads a copy of all 40 million recipes, as they were at 08:00.' },
    { from: 'b', to: 'n', msg: 'analysed, written', say: 'This takes six hours. The live index A gets all changes in the meantime.' },
    { at: 'n', msg: 'switch at 14:00', k: 'do', bad: 1, say: 'Now the site uses B. Every recipe that was changed or deleted between 08:00 and 14:00 has jumped back to its state of the morning.' }] },
  { t: 'With the tail', steps: [
    { at: 'd', msg: 'note log place 5,000', k: 'do', say: '<b>First</b> write down the place in the change log. Then make the copy.' },
    { from: 'd', to: 'b', msg: 'copy of all recipes', say: 'The copy may contain some changes after place 5,000 already. That does not matter.' },
    { from: 'b', to: 'n', msg: 'copy, with versions', say: 'Every recipe is written with its version number.' },
    { from: 'd', to: 'n', msg: 'log from 5,000 on', k: 'async', say: 'Now B reads the log from the noted place. Changes that are in the copy already come a second time and are ignored, because their version is not newer.' },
    { from: 'd', to: 'o', msg: 'log, live as always', k: 'async', say: 'A continues to work all the time. When B has caught up, both are equally fresh.' },
    { at: 'n', msg: 'compare, then switch', k: 'do', say: 'Compare counts and results of real queries. Then point the alias “recipes” to B. That is one tiny step.' },
    { at: 'o', msg: 'keep A for days', k: 'back', say: 'A still gets all changes for a few days. If B shows a fault, one more tiny step brings A back.' }] }] });

K.fig('s09_recon', { h: 150, w: 640, label: 'Comparing 64 groups of recipes', s: [['w', 'Recipes that differ', 0, 60, 1, 3]], draw(v, g) {
  const bad = new Set(); for (let i = 0; i < v.w; i++) bad.add(K.hash('rc' + i, 4) % 64); for (let i = 0; i < 64; i++) g.px.rect(12 + (i % 16) * 39, 12 + Math.floor(i / 16) * 30, 35, 25, bad.has(i) ? ORANGE : GREEN, 'group ' + i, bad.has(i) ? 0.85 : 0.3); g.px.text(12, 146, 'Each box is one group: all recipes whose hash falls into it, with one fingerprint per side.', 'start', false, 11);
  return [bad.size + ' of 64 groups differ', 'Only the recipes of these groups are compared one by one: ' + K.big(bad.size * 625000) + ' of 40 M.' + (v.w > 25 ? ' With many differences nearly every group is hit, and this gives no advantage. Use more and smaller groups, in several levels.' : ' Splitting such a group again into 64 smaller ones leaves about 10,000 recipes for each difference.')];
} });

const HOSTS = [['news.example', 9, 1], ['shop.example', 14, 2], ['blog.example', 5, 0], ['wiki.example', 11, 0]];
K.anim('s09_frontier', { h: 210, w: 640, label: 'A crawler with one queue per site', every: 550, s: [['gap', 'Seconds between two visits to the same site', 1, 8, 1, 4]], pick: [['m', 'Next address', ['oldest first, no matter where', 'one queue for each site, with a waiting time'], 1]], start: () => ({ t: 0, left: HOSTS.map(h => h[1]), free: [0, 0, 0, 0], got: [], hit: -1, rude: 0, last: [-99, -99, -99, -99] }), tick(s, v) {
  s.t++; s.hit = -1; let i = -1; if (v.m) { const c = [0, 1, 2, 3].filter(h => s.left[h] && s.free[h] <= s.t).sort((a, b) => s.free[a] - s.free[b] || s.left[b] - s.left[a]); i = c.length ? c[0] : -1; } else i = [1, 3, 0, 2].find(h => s.left[h]) ?? -1;
  if (i >= 0) { s.left[i]--; s.free[i] = s.t + v.gap; if (s.t - s.last[i] < v.gap) s.rude++; s.last[i] = s.t; s.hit = i; s.got.push(i); } }, draw(v, g, s) {
  HOSTS.forEach(([h, n], i) => { g.px.text(12, 28 + i * 38, h, 'start', s.hit === i); for (let k = 0; k < s.left[i]; k++) g.px.rect(130 + k * 20, 12 + i * 38, 16, 22, BLUE, '', 0.45); const w = s.free[i] - s.t; g.px.text(628, 28 + i * 38, s.hit === i ? 'visited now' : v.m && w > 0 && s.left[i] ? 'wait ' + w + ' s' : s.left[i] ? 'ready' : 'done', 'end', s.hit === i, 12); });
  g.px.text(12, 176, 'visits', 'start', true); s.got.slice(-34).forEach((h, k) => g.px.rect(70 + k * 16, 162, 13, 18, [BLUE, ORANGE, PURPLE, GREEN][h], HOSTS[h][0], 0.75)); g.px.text(70, 200, 'one box per page, the colour shows the site', 'start', false, 11);
  return [s.got.length + ' pages in ' + s.t + ' seconds, ' + s.rude + ' visits too early', v.m ? 'Each site has its own queue and its own clock. When one site must rest, another one is visited.' : 'All addresses of one site stand together in the queue, because they were found on the same page. The crawler hits this site every second.']; } });

const RBT = [['allow', '/recipes/'], ['disallow', '/recipes/print/'], ['disallow', '/search'], ['allow', '/search/help'], ['disallow', '/private']], RP = ['/recipes/71', '/recipes/print/71', '/search?q=soup', '/search/help', '/about', '/private/notes'];
K.fig('s09_robots', { pick: [['p', 'The crawler wants', RP, 0], ['s', 'Asking for robots.txt gives', ['the rules below (200)', 'not found (404)', 'server error (503)'], 0]], draw(v, g) {
  const p = RP[v.p], M = RBT.filter(r => p.startsWith(r[1])).sort((a, b) => b[1].length - a[1].length), b = M[0]; if (v.s === 0) g.table(['Rule', 'Path', 'Fits?', 'Length'], RBT.map(r => [r[0], r[1], p.startsWith(r[1]) ? (r === b ? '<b>yes, the longest</b>' : 'yes') : 'no', r[1].length]));
  else g.table(['Answer', 'What the standard says'], v.s === 1 ? [['404', 'There are no rules. The crawler may visit everything.']] : [['503', 'The rules are unknown. The crawler must act as if everything were forbidden, and try again later.']]);
  const ok = v.s === 1 || (v.s === 0 && (!b || b[0] === 'allow')); return [ok ? 'Allowed' : 'Forbidden', v.s ? 'The same crawler, the same page. Only the kind of failure is different.' : b ? 'The longest fitting rule decides, not the first one: “' + b[0] + ' ' + b[1] + '”.' : 'No rule fits, so the page may be visited.'];
} });

const UR = ['http://Food.example/cake', 'http://food.example:80/cake', 'http://food.example/cake/', 'http://food.example/cake?utm_source=mail', 'http://food.example/cake?session=81f3', 'http://food.example/cake#steps', 'http://food.example/list?sort=a&page=2', 'http://food.example/list?page=2&sort=a', 'http://food.example/print/cake'];
const CS = ['as found', 'host in small letters, no standard port, no part after #', '+ no slash at the end', '+ no tracking and session values, the rest sorted by name', '+ the page itself names its main address'];
K.fig('s09_canon', { pick: [['k', 'Rules', CS, 0]], draw(v, g) {
  const f = u => { if (v.k > 0) { u = u.replace(/#.*/, '').replace(/^(http:\/\/)([^/]*)/, (m, a, b) => a + b.toLowerCase().replace(/:80$/, '')); } if (v.k > 1) u = u.replace(/\/$/, ''); if (v.k > 2) { const [a, q] = u.split('?'); const z = (q || '').split('&').filter(x => x && !/^(utm_|session)/.test(x)).sort(); u = a + (z.length ? '?' + z.join('&') : ''); } if (v.k > 3) u = u.replace('/print/', '/'); return u; };
  const N = UR.map(f), D = [...new Set(N)]; g.table(['Address found', 'Address used'], UR.map((u, i) => [u.replace('http://', '').replace(/&/g, '&amp;'), N[i].replace('http://', '').replace(/&/g, '&amp;')])); return [D.length + ' different addresses for 2 pages', v.k === 4 ? 'The last step needs the text of the page: a “canonical” link in its head. It is a hint of the author, not a proof.' : v.k === 0 ? 'Without rules, the crawler loads and stores the same cake recipe eight times.' : 'Each rule removes a kind of difference that has no meaning. (The rule about the slash is not always right: test it per site.)'];
} });

const SH = t => { const w = t.split(' '); return w.slice(0, -1).map((x, i) => x + ' ' + w[i + 1]); }, MT = 'fresh tomato soup with basil and bread', MV = ['fresh tomato soup with cream and bread', 'our best fresh tomato soup with basil and bread', 'pasta with basil and hot bread'];
K.fig('s09_minhash', { s: [['n', 'Hash functions', 4, 400, 4, 8]], pick: [['b', 'Compare “' + MT + '” with', MV.map(x => '“' + x + '”'), 0]], draw(v, g) {
  const A = [...new Set(SH(MT))], B = [...new Set(SH(MV[v.b]))], both = A.filter(x => B.includes(x)).length, J = both / (A.length + B.length - both), mn = (S, k) => S.reduce((a, x) => { const h = K.hash(x, 1000 + k * 7) % 1000; return h < a[0] ? [h, x] : a; }, [1e9, '']); let eq = 0; const rows = [];
  for (let k = 0; k < v.n; k++) { const a = mn(A, k), b = mn(B, k); if (a[0] === b[0]) eq++; if (k < 6) rows.push([k + 1, a[0] + ' (' + a[1] + ')', b[0] + ' (' + b[1] + ')', a[0] === b[0] ? 'equal' : '–']); }
  g.table(['Function', 'Smallest value, first text', 'Smallest value, second text', ''], rows); return [eq + ' of ' + v.n + ' are equal: estimate ' + fmt(eq / v.n, 2) + ', true value ' + fmt(J, 2), 'Pairs of words in common: ' + both + ' of ' + (A.length + B.length - both) + ' different ones. Only the first six functions are shown. Typical error with ' + v.n + ' functions: ± ' + fmt(Math.sqrt(J * (1 - J) / v.n), 2) + '.'];
} });

K.fig('s09_bands', { h: 240, w: 600, label: 'Chance that two pages become a candidate pair', s: [['b', 'Bands', 1, 50, 1, 20], ['r', 'Values per band', 1, 12, 1, 5], ['s', 'Similarity of the two pages (percent)', 0, 100, 1, 80]], draw(v, g) {
  const f = x => 1 - (1 - x ** v.r) ** v.b, t = (1 / v.b) ** (1 / v.r); g.axes({ x: [0, 1], y: [0, 1.05], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 0.5, 1], xl: 'similarity (Jaccard)', yl: 'chance to be compared' }); g.line(t, 0, t, 1, MUTED, 1.5, '5 4'); g.curve(f, BLUE, 3.5); g.dot(v.s / 100, f(v.s / 100), ORANGE, 7);
  return ['Chance ' + fmt(f(v.s / 100) * 100, 2) + ' percent', v.b * v.r + ' MinHash values per page. The curve is steep near (1/' + v.b + ')^(1/' + v.r + ') = ' + fmt(t, 2) + '. More bands move it to the left (more is found, more is compared for nothing), longer bands move it to the right.'];
} });

const SA = 'fresh tomato soup with basil and bread for cold winter days', SV = [['the same text', SA], ['one word changed', SA.replace('basil', 'cream')], ['three words changed', SA.replace('basil', 'cream').replace('cold', 'dark').replace('days', 'evenings')], ['another recipe', 'quick lemon cake without eggs in a small round tin']];
const sim = t => { const V = Array(32).fill(0); t.split(' ').forEach(w => { const h = K.hash(w, 77); for (let b = 0; b < 32; b++) V[b] += h >>> b & 1 ? 1 : -1; }); return V; };
K.fig('s09_simhash', { h: 170, w: 660, label: 'Fingerprints of two texts, 32 bits', pick: [['b', 'Second text', SV.map(x => x[0]), 1]], draw(v, g) {
  const A = sim(SA), B = sim(SV[v.b][1]); let d = 0; [['first', A, 20], ['second', B, 84]].forEach(([t, V, y]) => { g.px.text(8, y + 18, t, 'start', true, 12); V.forEach((x, i) => { const df1 = (A[i] > 0) !== (B[i] > 0); g.px.rect(60 + i * 18.6, y, 16.6, 26, df1 ? ORANGE : x > 0 ? BLUE : SOFT, 'sum of votes ' + x, df1 ? 0.7 : x > 0 ? 0.5 : 0.7); g.px.text(68 + i * 18.6, y + 18, x > 0 ? '1' : '0', 'middle', df1, 12); g.px.text(68 + i * 18.6, y + 40, neg(x), 'middle', false, 9); }); }); A.forEach((x, i) => { if ((x > 0) !== (B[i] > 0)) d++; });
  g.px.text(8, 158, 'Small numbers: the sum of the votes of all words for this bit.', 'start', false, 11); return [d + ' of 32 bits differ', v.b === 0 ? 'Equal texts give equal fingerprints.' : v.b === 3 ? 'Two unrelated texts differ in about half of the bits, like coin throws.' : 'A bit changes only if the vote was close. So similar texts keep most of their bits. (Real pages have hundreds of words, so a single word changes far less than here.)'];
} });

const FR = (l, f) => (f > 0 ? f / l * (1 - Math.exp(-l / f)) : 0);
K.fig('s09_fresh', { h: 230, w: 600, label: 'Freshness against the division of the visits', s: [['a', 'Visits per day to page A (of 2 in total)', 0, 2, 0.05, 1], ['l', 'Page A changes … times a day', 1, 20, 1, 10]], draw(v, g) {
  const f = x => (FR(v.l, x) + FR(0.5, 2 - x)) / 2; let b = 0; for (let x = 0; x <= 2; x += 0.01) if (f(x) > f(b)) b = x; const prop = 2 * v.l / (v.l + 0.5);
  g.axes({ x: [0, 2], y: [0, 0.6], xt: [0, 0.5, 1, 1.5, 2], yt: [0, 0.2, 0.4, 0.6], xl: 'visits per day to page A, the rest goes to page B', yl: 'average freshness' }); g.curve(f, BLUE, 3.5); g.dot(v.a, f(v.a), BLUE, 7); g.dot(prop, f(prop), ORANGE, 6); g.dot(b, f(b), GREEN, 6); g.legend([['proportional to the changes', ORANGE], ['best', GREEN]], 16, 330);
  return ['Average freshness ' + fmt(f(v.a) * 100, 0) + ' percent', 'Page A is up to date ' + fmt(FR(v.l, v.a) * 100, 0) + ' percent of the time, page B (one change every two days) ' + fmt(FR(0.5, 2 - v.a) * 100, 0) + ' percent. “Visit often what changes often” gives ' + fmt(f(prop) * 100, 0) + ', the best division ' + fmt(f(b) * 100, 0) + ' percent.'];
} });

const PG = { A: [110, 60], B: [330, 40], C: [330, 180], D: [540, 110] }, GR = [{ A: 'BC', B: 'C', C: 'A', D: 'C' }, { A: 'BCD', B: 'C', C: 'A', D: '' }, { A: 'BC', B: 'C', C: 'C', D: 'C' }];
K.anim('s09_pagerank', { h: 250, w: 640, label: 'PageRank on four pages', every: 900, s: [['d', 'Chance to follow a link (percent)', 0, 100, 5, 85]], pick: [['k', 'Links', ['ordinary', 'D is a dead end', 'C links only to itself'], 0]], start: () => ({ n: 0, r: { A: 0.25, B: 0.25, C: 0.25, D: 0.25 } }), tick(s, v) { const G = GR[v.k], d = v.d / 100, x = {}; for (const p in G) x[p] = (1 - d) / 4; for (const p in G) for (const q of G[p]) x[q] += d * s.r[p] / G[p].length; s.r = x; s.n++; }, draw(v, g, s) {
  const G = GR[v.k]; for (const p in G) for (const q of G[p]) { if (p === q) { g.px.arrow(PG[p][0] - 60, PG[p][1] + 22, PG[p][0] - 26, PG[p][1] + 8, MUTED, 2); g.px.text(PG[p][0] - 70, PG[p][1] + 34, 'itself', 'middle', false, 11); continue; } const [x1, y1] = PG[p], [x2, y2] = PG[q], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, two = G[q].includes(p) ? 6 : 0; g.px.arrow(x1 + ux * 34 - uy * two, y1 + uy * 34 + ux * two, x2 - ux * 36 - uy * two, y2 - uy * 36 + ux * two, MUTED, 1.8); }
  for (const p in PG) { const [x, y] = PG[p], q = 12 + 34 * Math.sqrt(Math.min(1, s.r[p])); g.px.dot(x, y, q, p === 'C' ? ORANGE : BLUE); g.px.text(p === 'B' ? x + q + 8 : x, p === 'B' ? y + 4 : p === 'D' ? y - q - 8 : y + q + 16, p + '  ' + fmt(s.r[p], 3), p === 'B' ? 'start' : 'middle', true); }
  const sum = Object.values(s.r).reduce((a, b) => a + b, 0); return ['Round ' + s.n + ', sum of all ranks ' + fmt(sum, 3), v.k === 1 ? 'D has no links, so its rank disappears in every round. The usual repair: a visitor at a dead end jumps to a random page.' : v.k === 2 ? 'C keeps everything it gets. Only the random jumps let some rank out again. Try 100 percent: C swallows it all.' : 'In each round, every page gives its rank away in equal parts over its links, and gets a small basic amount. After some rounds the numbers stand still.'];
} });

K.fig('s09_farm', { h: 200, w: 600, label: 'Rank of a page with a link farm', s: [['n', 'Pages in the farm', 0, 500, 5, 20], ['d', 'Chance to follow a link (percent)', 50, 95, 5, 85]], pick: [['t', 'Random jumps go to', ['every page', 'only trusted pages'], 0]], draw(v, g) {
  const d = v.d / 100, x = v.t ? 0 : v.n ? (1 + d * v.n) / (1 + d) : 1 - d, m = Math.max(40, x * 1.15); g.px.text(12, 40, 'your page alone', 'start', false, 12); g.px.rect(150, 22, Math.max(2, (v.t ? 0 : 1 - d) / m * 400), 28, BLUE, '', 0.7); g.px.text(158 + (1 - d) / m * 400, 41, v.t ? '0' : fmt(1 - d, 2), 'start', true); g.px.text(12, 100, 'with the farm', 'start', false, 12); g.px.rect(150, 82, Math.max(2, x / m * 400), 28, ORANGE, '', 0.7); g.px.text(158 + x / m * 400, 101, fmt(x, 1), 'start', true); g.px.text(12, 160, 'Unit: the average rank 1/N of one page. Every farm page links to your page,', 'start', false, 12); g.px.text(12, 178, 'and your page links back to all of them. No honest page links to any of them.', 'start', false, 12);
  return [v.t ? 'The farm is worth nothing' : v.n + ' empty pages give ' + fmt(x / (1 - d), 0) + ' times the rank', v.t ? 'If random jumps land only on pages that people have checked, no rank ever starts inside the farm. It can only pass on what comes in from outside.' : 'Every page gets a small basic amount, even an empty one. The farm collects it and hands it to one page: (1 + d·n) / (1 + d) times 1/N.'];
} });

const LK = [['the hits are filtered at the end, the counter is not', '3 results', 'none', '“3 results” for zero hits: documents about this exist.'], ['the counts beside the list use all documents', '0 results', 'Legal department (2), Board (1)', 'The menu tells which departments write about it.'], ['suggestions come from all documents', '0 results', 'suggestion: “project falcon layoffs march”', 'The title of a secret document appears in the search box.'], ['the filter is part of every query, all numbers use it', '0 results', 'none', 'Nothing. A secret document and a missing one look the same.']];
K.fig('s09_leak', { pick: [['m', 'How the rights are applied', LK.map(l => l[0]), 0]], draw(v, g) { const l = LK[v.m]; g.table(['What an employee sees when she types “layoffs”', ''], [['Hits', 'an empty list'], ['Counter', l[1]], ['Menu and suggestions', l[2]]]); return [v.m === 3 ? 'Nothing leaks here' : 'She has learned a secret without opening a document', l[3]]; } });
//END-U6
}
