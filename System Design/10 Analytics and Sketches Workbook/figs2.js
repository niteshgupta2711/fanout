{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const big = n => Math.round(n).toLocaleString('en-US');
const next = K.s10.next, rng = seed => { const s = { seed }; return () => next(s); };
const pct = p => (p >= 0.0995 ? fmt(p * 100, 0) : p >= 0.00095 ? fmt(p * 100, 2) : p >= 0.0000095 ? fmt(p * 100, 4) : '< 0.001') + '%';
/* ================= Unit 3: was it there, and how often? ================= */
const LOST = ['4471', '2093', '8820', '5530', '1207', '6642', '9385', '3078'], ASK = ['4471', '7001', '7003', '7006', '7012', '7014'];
const spots = (x, k, m) => Array.from({ length: k }, (_, s) => K.hash(x, s * 7 + 3) % m);
K.fig('s10_bloom', { h: 196, w: 640, label: 'Twenty-four bits and three places per card', s: [['n', 'Lost cards on the list', 0, 8, 1, 4]], pick: [['q', 'The driver asks about card', ASK, 1]], draw(v, g) {
  const M = 24, on = LOST.slice(0, v.n), B = Array(M).fill(0); on.forEach(c => spots(c, 3, M).forEach(i => B[i] = 1));
  const q = ASK[v.q], S = spots(q, 3, M), yes = S.every(i => B[i]), X = i => 14 + i * 25.6, real = on.includes(q);
  g.px.rect(270, 8, 100, 30, ORANGE, '', 0.25); g.px.text(320, 28, 'card ' + q, 'middle', true, 14);
  [...new Set(S)].forEach(i => g.px.arrow(320, 40, X(i) + 12, 92, ORANGE));
  B.forEach((b, i) => { g.px.rect(X(i), 96, 23, 30, b ? BLUE : SOFT, 'bit ' + i, b ? 0.7 : 0.35); g.px.text(X(i) + 11.5, 116, String(b), 'middle', true); g.px.text(X(i) + 11.5, 140, String(i), 'middle', false, 10.5); });
  g.px.text(14, 166, on.length ? 'on the list: ' + on.join(', ') : 'the list is empty', 'start', false, 12.5);
  g.px.text(14, 186, 'ones: ' + K.sum(B) + ' of 24', 'start', false, 12.5);
  const miss = S.filter(i => !B[i]);
  return [yes ? (real ? 'Perhaps on the list (and it is)' : 'Perhaps on the list: a false alarm!') : 'Surely not on the list', 'Card ' + q + ' looks at bits ' + S.join(', ') + '. ' + (yes ? (real ? 'All of them are 1, because this card set them itself.' : 'All of them are 1, but other cards set them.') : 'Bit ' + miss[0] + ' is 0. If the card had been added, this bit would be 1.')];
} });
K.trace('s10_bcode', { code: `
def add(card):
    for i in places(card):
        bits[i] = 1
def maybe(card):
    for i in places(card):
        if bits[i] == 0:
            return False
    return True`, steps: [
  { line: 1, vars: { ones: '0 of 24' }, say: 'The list begins as 24 zeros. Card 4471 is reported lost.' },
  { line: 3, vars: { places: '0, 13, 15', ones: '3 of 24' }, say: 'Three hash functions choose three places from 0 to 23. All three bits become 1. The number of the card itself is written down nowhere.' },
  { line: 3, vars: { places: '8, 11, 23', ones: '6 of 24' }, say: 'Card 2093 chooses 8, 11 and 23.' },
  { line: [6, 7], vars: { places: '9, 11, 20', answer: 'False' }, say: 'A reader comes with card 7001. Bit 11 is 1, but bit 9 is 0. The card was surely never added.' },
  { line: [6, 8], vars: { places: '0, 13, 15', answer: 'True' }, say: 'Card 4471: all three are 1. Perhaps on the list. Here it is true.' },
  { line: [6, 8], vars: { places: '0, 8, 23', answer: 'True' }, say: 'Card 7006 was never added, but the other two cards have set all its bits. A false alarm.' }] });
const wrong = (b, k, n = 1) => Math.pow(1 - Math.exp(-k * n / b), k);
K.fig('s10_fill', { h: 230, w: 620, label: 'Share of false alarms against the number of hash functions', s: [['b', 'Bits per card', 4, 20, 1, 10], ['k', 'Places per card (k)', 1, 16, 1, 3]], draw(v, g) {
  g.axes({ x: [0, 17], y: [-5, 0], xt: [1, 4, 7, 10, 13, 16], yl: 'false alarms (each line is 10 times fewer)', xl: 'places per card (k)', zero: false });
  for (let i = -5; i <= 0; i++) { g.line(0, i, 17, i, SOFT, 1); g.px.text(40, g.Y(i) + 4, ['0.001%', '0.01%', '0.1%', '1%', '10%', '100%'][i + 5], 'end', false, 11); }
  const L = k => Math.max(-5, Math.log10(wrong(v.b, k))); g.curve(L, BLUE, 3, null, 0.4, 16.4);
  const kb = v.b * Math.LN2; g.line(kb, -5, kb, 0, GREEN, 2, '5 4'); g.dot(v.k, L(v.k), ORANGE, 7);
  const f = 1 - Math.exp(-v.k / v.b); g.px.rect(330, 26, 260, 14, SOFT, '', 0.5); g.px.rect(330, 26, 260 * f, 14, BLUE, '', 0.7); g.px.text(330, 20, 'ones in the array: ' + fmt(f * 100, 0) + '%', 'start', true, 12);
  return [pct(wrong(v.b, v.k)) + ' false alarms', (Math.abs(v.k - kb) < 0.75 ? 'Near the best. The array is about half full.' : v.k < kb ? 'Too few places: each card is checked too weakly, and the array is less than half full.' : 'Too many places: each card fills so many bits that nearly everything is 1.') + ' The best k for ' + v.b + ' bits per card is about ' + fmt(kb, 1) + ' (green line).'];
} });
const FP = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
K.anim('s10_cuckoo', { h: 214, w: 640, label: 'Eight buckets with two places each', every: 700, start: () => ({ b: Array.from({ length: 8 }, () => []), i: 0, hand: null, moves: 0, full: false, hot: -1, say: 'Each card has a short mark (a letter) and two possible buckets.' }),
  tick(s) {
    if (s.full) return; const alt = (i, f) => i ^ (1 + (FP.indexOf(f) * 5) % 7);
    if (!s.hand) { if (s.i >= 16) { s.full = true; s.say = 'All 16 places are taken.'; return; } const n = K.hash('card' + s.i, 21), f = FP[s.i], a = n % 8, c = alt(a, f); s.i++; const t = s.b[a].length < 2 ? a : s.b[c].length < 2 ? c : -1; s.moves = 0;
      if (t >= 0) { s.b[t].push(f); s.hot = t; s.say = 'Mark ' + f + ' may live in bucket ' + a + ' or ' + c + '. There is room in ' + t + '.'; } else { s.hand = { f, i: a }; s.hot = a; s.say = 'Mark ' + f + ' may live in ' + a + ' or ' + c + '. Both are full. Somebody must move.'; } return; }
    const h = s.hand, r = s.moves % 2, out = s.b[h.i][r]; s.b[h.i][r] = h.f; const j = alt(h.i, out); s.moves++;
    if (s.b[j].length < 2) { s.b[j].push(out); s.hand = null; s.hot = j; s.say = h.f + ' takes the place of ' + out + '. ' + out + ' moves to its other bucket ' + j + ', where there is room.'; }
    else { s.hand = { f: out, i: j }; s.hot = j; s.say = h.f + ' takes the place of ' + out + '. The other bucket of ' + out + ' is ' + j + ', and it is full too. On we go.'; if (s.moves > 12) { s.full = true; s.say = 'More than 12 moves. The filter says: “I am full.” It must be built again, larger.'; } }
  },
  draw(v, g, s) {
    s.b.forEach((q, i) => { const x = 14 + i * 77; g.px.text(x + 33, 22, 'bucket ' + i, 'middle', i === s.hot); [0, 1].forEach(j => { g.px.rect(x, 32 + j * 46, 66, 40, q[j] ? (i === s.hot ? ORANGE : BLUE) : SOFT, '', q[j] ? 0.4 : 0.35); g.px.text(x + 33, 58 + j * 46, q[j] || '', 'middle', true, 16); }); });
    const n = K.sum(s.b.map(q => q.length)); g.px.text(14, 154, 'places taken: ' + n + ' of 16', 'start', true, 13);
    if (s.hand) { g.px.rect(300, 138, 44, 34, PURPLE, '', 0.35); g.px.text(322, 160, s.hand.f, 'middle', true, 16); g.px.text(354, 160, 'looks for a home', 'start', false, 13); }
    g.px.text(14, 196, 'A question looks into two buckets, never more.', 'start', false, 12.5);
    return [s.full ? 'Stop at ' + fmt(n / 16 * 100, 0) + ' percent' : s.hand ? 'Move ' + (s.moves + 1) : n + ' marks stored', s.say];
  } });
K.fig('s10_least', { h: 230, w: 620, label: 'Bits per key against the share of false alarms', s: [['e', 'False alarms: 1 in 2 to the power of', 3, 16, 1, 8]], draw(v, g) {
  g.axes({ x: [0, 17], y: [0, 26], xt: [4, 8, 12, 16], yt: [0, 5, 10, 15, 20, 25], xl: 'false alarms: 1 in 2 to the power of …', yl: 'bits per key', zero: false });
  const C = [['Bloom', b => b * 1.4427, BLUE], ['cuckoo', b => (b + 3) / 0.95, PURPLE], ['fuse', b => b * 1.125, GREEN], ['limit', b => b, ORANGE]];
  C.forEach(([, f, c], i) => g.curve(f, c, i === 3 ? 2 : 3, i === 3 ? '5 4' : null, 0, 17)); C.forEach(([, f, c]) => g.dot(v.e, f(v.e), c, 5)); g.legend(C.map(c => [c[0], c[2]]), 16, 330);
  return ['1 in ' + big(2 ** v.e) + ': the limit is ' + v.e + ' bits per key', C.slice(0, 3).map(([n, f]) => n + ' ' + fmt(f(v.e), 1)).join(', ') + ' bits. ' + (v.e <= 8 ? 'Up to about 1 in 300, the Bloom filter needs less than the cuckoo filter.' : 'Beyond about 1 in 300, the cuckoo filter needs less than Bloom.') + ' The fuse filter is closest, but it cannot take new keys.'];
} });
const WISH = 'tea,ink,map,tea,oak,sun,tea,map,fox,ink,tea,gem,sun,map,tea,owl,ink,tea,bee,map,tea,sun,elk,ivy'.split(',');
K.anim('s10_cms', { h: 236, w: 640, label: 'Three rows of eight counters', every: 700, pick: [['q', 'Ask for the title', ['tea', 'map', 'owl', 'cow (never lent)'], 1]], start: () => ({ i: 0, t: [0, 1, 2].map(() => Array(8).fill(0)), hot: [] }),
  tick(s) { if (s.i >= WISH.length) return; const x = WISH[s.i++]; s.hot = [0, 1, 2].map(r => K.hash(x, 40 + r) % 8); s.hot.forEach((c, r) => s.t[r][c]++); },
  draw(v, g, s) {
    const q = ['tea', 'map', 'owl', 'cow'][v.q], P = [0, 1, 2].map(r => K.hash(q, 40 + r) % 8), V = P.map((c, r) => s.t[r][c]), real = WISH.slice(0, s.i).filter(x => x === q).length, m = Math.min(...V);
    s.t.forEach((row, r) => { g.px.text(14, 44 + r * 50, 'row ' + (r + 1), 'start', false, 12.5); row.forEach((c, j) => { const x = 70 + j * 69, me = P[r] === j; g.px.rect(x, 20 + r * 50, 62, 40, me ? ORANGE : s.hot[r] === j ? BLUE : SOFT, '', me ? 0.45 : 0.35); g.px.text(x + 31, 46 + r * 50, String(c), 'middle', true, 15); }); });
    g.px.text(14, 188, (s.i > 14 ? s.i + ' lent, the last 14: ' : 'lent so far (' + s.i + '): ') + WISH.slice(Math.max(0, s.i - 14), s.i).join(' '), 'start', false, 12.5);
    g.px.text(14, 212, 'true number for “' + q + '”: ' + real + '. The orange cells are its counters.', 'start', false, 12.5);
    return ['“' + q + '”: smallest of ' + V.join(', ') + ' = ' + m, m === real ? (s.i ? 'Exactly right this time.' : 'Press “One step”: each loan raises one counter in every row.') : 'Too high by ' + (m - real) + '. In each row, some other title shares the cell. It can never be too low.'];
  } });
K.fig('s10_wide', { h: 216, w: 620, label: 'Error promise of a count-min sketch', s: [['w', 'Counters per row', 100, 10000, 100, 2000, x => big(x)], ['d', 'Rows', 1, 10, 1, 4], ['N', 'Events in total (millions)', 1, 200, 1, 50]], draw(v, g) {
  const eps = Math.E / v.w, del = Math.exp(-v.d), lim = eps * v.N * 1e6; const items = [['a title with 1,000,000 loans', 1e6], ['a title with 100,000 loans', 1e5], ['a title with 10,000 loans', 1e4], ['a title with 100 loans', 100]];
  g.px.text(14, 18, 'true number (blue) and largest promised extra (orange)', 'start', false, 12.5);
  const mx = 1e6 + lim; items.forEach(([t, n], i) => { const y = 34 + i * 44; g.px.text(14, y + 12, t, 'start', false, 12.5); const W = 590, a = Math.max(2, n / mx * W), b = Math.max(1, lim / mx * W); g.px.rect(14, y + 18, a, 13, BLUE, '', 0.75); g.px.rect(14 + a, y + 18, b, 13, ORANGE, '', 0.6); g.px.text(606, y + 12, 'at most ' + (lim / n >= 1 ? '× ' + big(1 + lim / n) : '+ ' + fmt(lim / n * 100, 1) + '%'), 'end', true, 12); });
  return ['At most ' + big(lim) + ' too many, in ' + fmt((1 - del) * 100, del < 0.01 ? 2 : 0) + '% of the questions', 'Memory: ' + K.bytes(v.w * v.d * 4) + ' with counters of 4 bytes, however many titles there are. The extra depends on all events together. A bestseller hardly notices it. A rare title disappears in it.'];
} });
const CS = 'a,b,a,c,d,a,e,b,f,a,g,h,b,a,i,j,c,a,k,b,l,a,m,d'.split(',');
K.anim('s10_careful', { h: 236, w: 640, label: 'The same events, counted in two ways', every: 700, start: () => ({ i: 0, p: [0, 1].map(() => Array(6).fill(0)), c: [0, 1].map(() => Array(6).fill(0)), hot: [], x: '', say: 'Two rows of six counters each. Left: raise every cell. Right: raise only the cells that hold the minimum.' }),
  tick(s) { if (s.i >= CS.length) return; const x = CS[s.i++], P = [0, 1].map(r => K.hash(x, 60 + r) % 6); s.hot = P; s.x = x; P.forEach((j, r) => s.p[r][j]++); const m = Math.min(...P.map((j, r) => s.c[r][j])), up = []; P.forEach((j, r) => { if (s.c[r][j] <= m) { s.c[r][j] = m + 1; up.push('row ' + (r + 1)); } });
    s.say = 'Event “' + x + '”. Its smallest careful cell was ' + m + ', so its number is at most ' + m + ', now ' + (m + 1) + '. Raised on the right: ' + up.join(' and ') + '.'; },
  draw(v, g, s) {
    [['plain: raise all', s.p, 14], ['careful: raise the smallest', s.c, 334]].forEach(([t, T, x0], z) => { g.px.text(x0, 18, t, 'start', true, 13); T.forEach((row, r) => row.forEach((c, j) => { g.px.rect(x0 + j * 48, 28 + r * 46, 43, 38, s.hot[r] === j ? ORANGE : z ? GREEN : BLUE, '', s.hot[r] === j ? 0.45 : 0.22); g.px.text(x0 + j * 48 + 21, 53 + r * 46, String(c), 'middle', true, 15); })); });
    const seen = CS.slice(0, s.i), keys = [...new Set(CS)], est = (T, k) => Math.min(...[0, 1].map(r => T[r][K.hash(k, 60 + r) % 6])), tot = T => K.sum(keys.map(k => est(T, k) - seen.filter(x => x === k).length));
    g.px.text(14, 150, 'all ' + keys.length + ' keys together: ' + tot(s.p) + ' too many', 'start', true, 13); g.px.text(334, 150, 'all ' + keys.length + ' keys together: ' + tot(s.c) + ' too many', 'start', true, 13);
    const line = k => k + ': true ' + seen.filter(x => x === k).length + ', plain ' + est(s.p, k) + ', careful ' + est(s.c, k); g.px.text(14, 184, line('a'), 'start', false, 12.5); g.px.text(334, 184, line('b'), 'start', false, 12.5); g.px.text(14, 208, line('c'), 'start', false, 12.5); g.px.text(334, 208, line('d'), 'start', false, 12.5);
    return [s.i + ' events', s.say];
  } });
K.fig('s10_attack', { h: 206, w: 640, label: 'An attacker pushes up the count of an innocent key', s: [['t', 'Keys that the attacker tries at home', 0, 6000, 50, 600, x => big(x)], ['p', 'Events that he then sends', 0, 50000, 1000, 25000, x => big(x)]], pick: [['s', 'The hash function', ['public and fixed', 'with a secret key'], 0]], draw(v, g) {
  const W = 1000, D = 5, r = rng(13), need = []; for (let i = 0; i < D; i++) { let t = 0, u; do { t++; u = r(); } while (Math.floor(u * W) !== 137 && t < 9000); need.push(t); }
  const got = v.s ? 0 : need.filter(t => t <= v.t).length, per = Math.floor(v.p / D), ben = got === D ? per + 12 : 12;
  g.px.text(14, 20, 'the five counters of “ben” (true number of loans: 12)', 'start', true, 13);
  for (let i = 0; i < D; i++) { const hit = !v.s && need[i] <= v.t, x = 14 + i * 124; g.px.rect(x, 32, 114, 62, hit ? ORANGE : SOFT, '', 0.4); g.px.text(x + 57, 56, big(hit ? 12 + per : 12), 'middle', true, 16); g.px.text(x + 57, 80, hit ? 'found a partner' : 'no partner yet', 'middle', false, 11.5); }
  g.px.text(14, 128, 'the sketch says: ben ' + big(ben), 'start', true, 15); g.px.text(14, 152, v.s ? 'Without the key, he cannot compute at home which names fall into ben’s cells.' : 'A partner is a made-up name that falls into the same cell. About 1 name in 1,000 fits for each row.', 'start', false, 12);
  g.px.text(14, 176, 'He never touches ben’s account.', 'start', false, 12);
  return [got === D ? 'Ben is framed: ' + big(ben) : 'Ben looks innocent', v.s ? 'He can only send names blindly. They spread over all cells, and each cell rises by about 1 event in 1,000. (Not drawn.)' : got === D ? 'One partner per row is enough. The minimum of the row values is no protection, if all rows are pushed up.' : got + ' of 5 cells are under his control. As long as one is missing, the minimum stays honest.'];
} });
/* ================= Unit 4: keep the right few ================= */
const Hn = (n, s = 1) => { let t = 0; const m = Math.min(n, 3000); for (let i = 1; i <= m; i++) t += Math.pow(i, -s); if (n > m) t += s === 1 ? Math.log(n / m) : (Math.pow(n, 1 - s) - Math.pow(m, 1 - s)) / (1 - s); return t; };
K.fig('s10_tail', { h: 210, w: 620, label: 'How many wishes the top songs get', s: [['k', 'Songs that we keep', 1, 100, 1, 10], ['n', 'Different songs (thousands)', 10, 5000, 10, 1000, x => big(x)]], pick: [['z', 'Popularity falls', ['like 1/rank (Zipf)', 'more slowly (1/rank to the 0.7)'], 0]], draw(v, g) {
  const s = v.z ? 0.7 : 1, N = v.n * 1000, H = Hn(N, s), sh = Hn(v.k, s) / H; g.axes({ x: [0, 41], y: [0, 1.05 / H], xt: [1, 10, 20, 30, 40], yt: [], xl: 'rank of the song', yl: 'share of all wishes', zero: false });
  for (let i = 1; i <= 40; i++) g.bar(i, Math.pow(i, -s) / H, i <= v.k ? ORANGE : BLUE, 0.75);
  g.px.text(600, 40, 'top ' + v.k + ': ' + fmt(sh * 100, 1) + '% of all wishes', 'end', true, 13); g.px.text(600, 60, 'the other ' + big(N - v.k) + ' songs: ' + fmt((1 - sh) * 100, 1) + '%', 'end', false, 13);
  return ['Exact counting keeps ' + big(N) + ' numbers to find ' + v.k, 'At 100 bytes per song in a hash table: ' + K.bytes(N * 100) + '. Nearly all of it belongs to songs that nobody will ever see in the list. A list of candidates needs a few kilobytes.'];
} });
const ST = 'R,B,R,G,R,Y,R,B,R,W,R,G,P,R,R,B,R,K,R,Y,R,B,R,R'.split(','), NAME = { R: 'Rain', B: 'Blue', G: 'Gold', Y: 'Yes', W: 'Wind', P: 'Park', K: 'Kite' };
K.anim('s10_cancel', { h: 226, w: 640, label: 'Three places and a stream of wishes', every: 800, pick: [['c', 'Places', ['1', '2', '3'], 1]], start: () => ({ i: 0, m: {}, out: 0, say: 'A wish needs a place. If all are taken by others, one wish of each is crossed out.' }),
  tick(s, v) { if (s.i >= ST.length) { s.say = 'The stream is over. Whatever is left is a candidate, and its number is a lower limit.'; return; } const x = ST[s.i++], c = v.c + 1; if (s.m[x]) { s.m[x]++; s.say = NAME[x] + ' has a place: plus one.'; } else if (Object.keys(s.m).length < c) { s.m[x] = 1; s.say = NAME[x] + ' takes a free place.'; } else { s.out++; const g = [x, ...Object.keys(s.m)]; Object.keys(s.m).forEach(k => { if (--s.m[k] === 0) delete s.m[k]; }); s.say = 'No place for ' + NAME[x] + '. Cross out one wish each: ' + g.map(k => NAME[k]).join(', ') + '. That is a group of ' + g.length + ' different songs.'; } },
  draw(v, g, s) {
    const c = v.c + 1; if (Object.keys(s.m).length > c) { s.m = {}; s.i = 0; s.out = 0; } ST.forEach((x, i) => { g.px.rect(14 + i * 25.6, 12, 22, 26, i < s.i ? (i === s.i - 1 ? ORANGE : BLUE) : SOFT, '', i < s.i ? 0.4 : 0.3); g.px.text(25 + i * 25.6, 30, x, 'middle', true, 12.5); });
    const E = Object.entries(s.m); for (let i = 0; i < c; i++) { const e = E[i], x = 14 + i * 150; g.px.rect(x, 62, 136, 66, e ? GREEN : SOFT, '', e ? 0.28 : 0.35); g.px.text(x + 68, 88, e ? NAME[e[0]] : 'free', 'middle', true, 14); if (e) g.px.text(x + 68, 114, String(e[1]), 'middle', true, 18); }
    const seen = ST.slice(0, s.i), t = k => seen.filter(x => x === k).length; g.px.text(14, 158, 'truth: ' + Object.keys(NAME).map(k => [k, t(k)]).filter(q => q[1]).sort((a, b) => b[1] - a[1]).map(q => NAME[q[0]] + ' ' + q[1]).join(', '), 'start', false, 12.5);
    g.px.text(14, 182, 'wishes so far: ' + s.i + ', rounds of crossing out: ' + s.out + ' (at most ' + s.i + ' ÷ ' + (c + 1) + ' = ' + Math.floor(s.i / (c + 1)) + ')', 'start', true, 12.5); g.px.text(14, 206, 'letters: R Rain, B Blue, G Gold, Y Yes, W Wind, P Park, K Kite', 'start', false, 11.5);
    return [s.out + (s.out === 1 ? ' round' : ' rounds') + ' of crossing out', s.say];
  } });
K.anim('s10_twins', { h: 222, w: 640, label: 'Two methods on the same stream', every: 800, start: () => ({ i: 0, m: {}, z: [], out: 0, say: 'Left: crossing out, with 2 places. Right: Space-Saving, with 3 places: a new song takes over the smallest place, with its number plus one.' }),
  tick(s) { if (s.i >= ST.length) return; const x = ST[s.i++]; let a; if (s.m[x]) { s.m[x]++; a = 'plus one'; } else if (Object.keys(s.m).length < 2) { s.m[x] = 1; a = 'free place'; } else { s.out++; Object.keys(s.m).forEach(k => { if (--s.m[k] === 0) delete s.m[k]; }); a = 'cross out'; }
    const e = s.z.find(q => q.k === x); let b; if (e) { e.n++; b = 'plus one'; } else if (s.z.length < 3) { s.z.push({ k: x, n: 1 }); b = 'free place'; } else { const q = s.z.reduce((p, r) => (r.n < p.n ? r : p)); b = 'takes over ' + NAME[q.k] + ' (' + q.n + ')'; q.k = x; q.n++; } s.say = 'Wish: ' + NAME[x] + '. Left: ' + a + '. Right: ' + b + '.'; },
  draw(v, g, s) {
    const mn = s.z.length < 3 ? 0 : Math.min(...s.z.map(q => q.n)); g.px.text(14, 20, 'crossing out, 2 places', 'start', true, 13); g.px.text(290, 20, 'Space-Saving, 3 places', 'start', true, 13);
    [0, 1].forEach(i => { const e = Object.entries(s.m)[i], x = 14 + i * 114; g.px.rect(x, 30, 104, 62, e ? GREEN : SOFT, '', 0.28); g.px.text(x + 52, 54, e ? NAME[e[0]] : 'free', 'middle', true, 13); if (e) g.px.text(x + 52, 80, String(e[1]), 'middle', true, 17); });
    [0, 1, 2].forEach(i => { const e = s.z[i], x = 290 + i * 114; g.px.rect(x, 30, 104, 62, e ? BLUE : SOFT, '', 0.25); g.px.text(x + 52, 54, e ? NAME[e.k] : 'free', 'middle', true, 13); if (e) g.px.text(x + 52, 80, String(e.n), 'middle', true, 17); });
    g.px.text(290, 116, 'smallest number on the right: ' + mn, 'start', false, 12.5); g.px.text(14, 116, 'rounds of crossing out: ' + s.out, 'start', false, 12.5);
    const R = s.z.map(q => [NAME[q.k], q.n - mn]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]); g.px.text(14, 150, 'right side, minus its smallest number: ' + (R.length ? R.map(q => q.join(' ')).join(', ') : 'nothing'), 'start', true, 13);
    const L = Object.entries(s.m).map(q => [NAME[q[0]], q[1]]).sort((a, b) => b[1] - a[1]); g.px.text(14, 174, 'left side: ' + (L.length ? L.map(q => q.join(' ')).join(', ') : 'nothing'), 'start', true, 13);
    const seen = ST.slice(0, s.i); g.px.text(14, 204, 'truth: ' + Object.keys(NAME).map(k => [NAME[k], seen.filter(x => x === k).length]).filter(q => q[1]).sort((a, b) => b[1] - a[1]).map(q => q.join(' ')).join(', '), 'start', false, 12.5);
    return ['After ' + s.i + ' wishes', s.say];
  } });
const SHOP = [[['Soup', 9], ['Ham', 8], ['Rice', 3], ['Jam', 0], ['Tea', 0]], [['Jam', 9], ['Ham', 8], ['Rice', 2], ['Soup', 0], ['Tea', 0]], [['Tea', 9], ['Ham', 8], ['Rice', 4], ['Soup', 0], ['Jam', 0]]];
const CITY = ['North', 'East', 'South'];
K.fig('s10_shops', { h: 236, w: 640, label: 'Three stations send their best songs', s: [['k', 'Songs that each station sends', 1, 3, 1, 1]], draw(v, g) {
  const nm = { Soup: 'Rain', Jam: 'Blue', Tea: 'Gold', Ham: 'Yes', Rice: 'Wind' }, sum = {}, know = {}; SHOP.forEach((L, i) => { g.px.text(14 + i * 126, 20, CITY[i], 'start', true, 13); L.filter(q => q[1]).forEach(([a, n], j) => { const sent = j < v.k, y = 30 + j * 32; g.px.rect(14 + i * 126, y, 114, 26, sent ? BLUE : SOFT, '', sent ? 0.4 : 0.3); g.px.text(24 + i * 126, y + 18, nm[a], 'start', sent, 13); g.px.text(118 + i * 126, y + 18, String(n), 'end', sent, 13); if (sent) { sum[a] = (sum[a] || 0) + n; know[a] = (know[a] || 0) + 1; } }); });
  const rest = SHOP.map(L => (L.filter(q => q[1]).length > v.k ? L.filter(q => q[1])[v.k - 1][1] : 0)), all = Object.keys(sum).map(a => [nm[a], sum[a], sum[a] + K.sum(SHOP.map((L, i) => (L.filter(q => q[1]).slice(0, v.k).some(q => q[0] === a) ? 0 : rest[i])))]).sort((a, b) => b[1] - a[1]);
  g.px.text(410, 20, 'the centre knows', 'start', true, 13); all.slice(0, 5).forEach((q, j) => { g.px.text(410, 48 + j * 28, q[0], 'start', !j, 13); g.px.text(470, 48 + j * 28, q[1] === q[2] ? 'exactly ' + q[1] : 'from ' + q[1] + ' to ' + q[2], 'start', !j, 13); });
  g.px.text(14, 180, 'truth: Yes 24, Rain 9, Blue 9, Gold 9, Wind 9', 'start', false, 12.5); const un = K.sum(rest); g.px.text(14, 204, 'a song that nobody sent may have up to ' + rest.join(' + ') + ' = ' + un, 'start', false, 12.5);
  const lead = all[0], second = Math.max(un, ...all.slice(1).map(q => q[2])), sure = lead[1] >= second;
  return [sure ? 'Proven: ' + lead[0] + ' is number one' : 'Not proven yet', v.k === 1 ? 'Three winners with 9 wishes each. The real number one, with 24, was second everywhere and is missing completely.' : 'The lower limit of ' + lead[0] + ' is ' + lead[1] + '. Everybody else can have at most ' + second + '.'];
} });
const TR = [['Evergreen', 5000, 5200, 70], ['Newcomer', 40, 400, 7], ['Tiny', 1, 12, 1], ['Weekend hit', 900, 1500, 260], ['Fading', 3000, 2400, 55]];
K.fig('s10_rising', { pick: [['m', 'Order by', ['wishes in this hour', 'growth: now ÷ usual', 'surprise: (now − usual) ÷ usual noise'], 0]], draw(v, g) {
  const S = TR.map(([n, u, x, sd]) => ({ n, u, x, sd, r: x / u, z: (x - u) / Math.max(sd, Math.sqrt(u)) })), key = ['x', 'r', 'z'][v.m]; S.sort((a, b) => b[key] - a[key]);
  g.table(['Place', 'Song', 'Usual at this hour', 'Now', 'Growth', 'Surprise'], S.map((q, i) => [String(i + 1), q.n, big(q.u), big(q.x), '× ' + fmt(q.r, 1), fmt(q.z, 1)]));
  return ['First: ' + S[0].n, ['The list of the most wished songs. It hardly changes from day to day.', 'Twelve people can carry a song to the top, if hardly anybody knew it before. This list is mostly noise.', 'The newcomer wins: 360 more than usual, for a song that varies by about 7. The tiny song had only 11 more, but even that is a “surprise” of 11, so a minimum number is still needed.'][v.m]];
} });
K.fig('s10_decay', { h: 214, w: 620, label: 'A score that forgets', s: [['h', 'Half-life (hours)', 0.5, 24, 0.5, 4], ['t', 'Look at hour', 0, 48, 1, 20]], draw(v, g) {
  const A = () => 100, B = t => (t >= 12 && t < 18 ? 400 : t >= 18 ? 20 : 5), dt = 0.25, f = Math.pow(0.5, dt / v.h), P = [[], []]; let a = 100 * v.h / Math.LN2, b = 5 * v.h / Math.LN2; for (let t = 0; t <= 48; t += dt) { P[0].push([t, a]); P[1].push([t, b]); a = a * f + A(t) * dt; b = b * f + B(t) * dt; }
  const top = Math.max(...P.flat().map(q => q[1])) * 1.12; g.axes({ x: [0, 48], y: [0, top], xt: [0, 12, 24, 36, 48], yt: [], xl: 'hours', yl: 'score', zero: false }); g.path(P[0], BLUE, 3); g.path(P[1], ORANGE, 3); g.line(v.t, 0, v.t, top, PURPLE, 2, '5 4'); g.legend([['steady song: 100 per hour', BLUE], ['short storm: hours 12 to 18', ORANGE]], 16, 190);
  const at = L => L[Math.round(v.t / dt)][1], x = at(P[0]), y = at(P[1]); const last = P[1].filter((q, i) => q[0] >= 18 && q[1] > P[0][i][1]).pop();
  return [y > x ? 'The storm leads' : 'The steady song leads', (last ? 'The storm song stays ahead until about hour ' + fmt(last[0], 0) + '. ' : 'The storm song is never ahead after the storm. ') + (v.h <= 1.5 ? 'A short half-life forgets quickly and reacts to every small wave.' : v.h >= 12 ? 'A long half-life is calm, and it notices changes late.' : 'After one half-life without wishes, half of the score is left.')];
} });
K.anim('s10_basin', { h: 226, w: 640, label: 'A basin with three places', every: 800, start: () => ({ n: 0, r: [], seed: 23, die: 0, say: 'Voice messages arrive one after another. We want three of them, and every message shall have the same chance.' }),
  tick(s) { if (s.n >= 40) return; s.n++; if (s.n <= 3) { s.r.push(s.n); s.die = 0; s.say = 'Message ' + s.n + ' takes a free place.'; return; } s.die = 1 + Math.floor(next(s) * s.n); if (s.die <= 3) { s.say = 'A die with ' + s.n + ' sides shows ' + s.die + '. Message ' + s.n + ' takes place ' + s.die + '. Message ' + s.r[s.die - 1] + ' is gone for ever.'; s.r[s.die - 1] = s.n; } else s.say = 'A die with ' + s.n + ' sides shows ' + s.die + '. That is more than 3, so message ' + s.n + ' is dropped.'; },
  draw(v, g, s) {
    for (let i = 1; i <= 40; i++) { const x = 14 + ((i - 1) % 20) * 30.8, y = 12 + Math.floor((i - 1) / 20) * 30, inn = s.r.includes(i); g.px.rect(x, y, 27, 24, inn ? ORANGE : i <= s.n ? BLUE : SOFT, '', inn ? 0.6 : i <= s.n ? 0.25 : 0.3); g.px.text(x + 13.5, y + 17, String(i), 'middle', inn, 11.5); }
    [0, 1, 2].forEach(i => { g.px.rect(14 + i * 130, 92, 118, 56, s.r[i] ? ORANGE : SOFT, '', s.r[i] ? 0.35 : 0.35); g.px.text(73 + i * 130, 112, 'place ' + (i + 1), 'middle', false, 12); g.px.text(73 + i * 130, 136, s.r[i] ? 'message ' + s.r[i] : 'free', 'middle', true, 14); });
    if (s.die) { g.px.rect(430, 92, 118, 56, PURPLE, '', 0.25); g.px.text(489, 112, 'die, 1 to ' + s.n, 'middle', false, 12); g.px.text(489, 137, String(s.die), 'middle', true, 17); }
    g.px.text(14, 182, s.n >= 3 ? 'chance of each of the ' + s.n + ' messages to be in the basin now: 3 ÷ ' + s.n + ' = ' + fmt(3 / s.n * 100, 1) + '%' : 'the basin is still filling', 'start', true, 13); g.px.text(14, 206, 'memory: three messages and one number', 'start', false, 12.5);
    return [s.n + (s.n === 1 ? ' message' : ' messages') + ' so far', s.say];
  } });
K.fig('s10_skip', { h: 214, w: 620, label: 'How often the basin changes', s: [['k', 'Places in the basin', 1, 100, 1, 10], ['e', 'Messages: 10 to the power of', 2, 9, 0.5, 6]], draw(v, g) {
  const n = Math.max(v.k, Math.pow(10, v.e)), f = e => { const m = Math.pow(10, e); return m <= v.k ? m : v.k * (1 + Math.log(m / v.k)); }, top = f(9) * 1.1; g.axes({ x: [0, 9], y: [0, top], xt: [0, 3, 6, 9], yt: [0, Math.round(f(9) / 2), Math.round(f(9))], xl: 'messages: 10 to the power of …', yl: 'messages that ever enter the basin', zero: false }); g.curve(f, BLUE, 3, null, 0, 9); g.dot(v.e, f(v.e), ORANGE, 7);
  return ['About ' + big(f(v.e)) + ' of ' + big(n) + ' messages enter', 'At the end, one message in ' + big(n / v.k) + ' changes the basin. So we can compute how many to skip, and rest until then: about ' + big(f(v.e) * 3) + ' random numbers in place of ' + big(n) + '.'];
} });
K.fig('s10_poll', { h: 190, w: 620, label: 'Range of the estimate', s: [['n', 'Messages in the sample', 25, 10000, 25, 400, x => big(x)], ['p', 'True share (percent)', 0.1, 50, 0.1, 20]], draw(v, g) {
  const p = v.p / 100, se = Math.sqrt(p * (1 - p) / v.n), lo = Math.max(0, p - 1.96 * se), hi = Math.min(1, p + 1.96 * se), mx = Math.min(1, Math.max(hi * 1.5, p * 2)); g.axes({ x: [0, mx * 100], y: [0, 1], xt: [0, +(mx * 25).toPrecision(2), +(mx * 50).toPrecision(2), +(mx * 75).toPrecision(2), +(mx * 100).toPrecision(2)], yt: [], xl: 'estimated share (percent)', yl: '', zero: false });
  const bell = x => Math.exp(-Math.pow((x / 100 - p) / se, 2) / 2) * 0.9; g.curve(bell, BLUE, 3, null, 0, mx * 100); g.line(lo * 100, 0, lo * 100, 0.6, ORANGE, 2, '5 4'); g.line(hi * 100, 0, hi * 100, 0.6, ORANGE, 2, '5 4');
  const none = Math.pow(1 - p, v.n), ex = v.n * p; return ['In 95 of 100 samples: ' + fmt(lo * 100, p < 0.02 ? 2 : 1) + '% to ' + fmt(hi * 100, p < 0.02 ? 2 : 1) + '%', ex < 10 ? 'Only about ' + fmt(ex, 1) + ' such messages are expected in the sample, so the bell curve is a bad picture here. The chance to see none at all is ' + fmt(none * 100, 1) + '%.' : 'Four times as many messages make the range half as wide. The number of all messages, a thousand or a billion, does not appear in this calculation.'];
} });
const UA = [0.83, 0.12, 0.57, 0.31, 0.94, 0.66], UB = [0.74, 0.08, 0.45, 0.9, 0.22, 0.52, 0.17, 0.61, 0.36, 0.79, 0.28, 0.97];
K.fig('s10_tickets', { h: 236, w: 640, label: 'Tickets on two servers', pick: [['m', 'Step', ['1. everybody draws a ticket', '2. each server keeps its three lowest', '3. the centre keeps the three lowest of six'], 0]], draw(v, g) {
  const A = UA.map((u, i) => ['A' + (i + 1), u]), B = UB.map((u, i) => ['B' + (i + 1), u]), low = L => L.slice().sort((a, b) => a[1] - b[1]).slice(0, 3), a3 = low(A), b3 = low(B), all = low([...a3, ...b3]); const has = (L, q) => L.some(r => r[0] === q[0]);
  [['server A: 6 messages', A, 14, 26], ['server B: 12 messages', B, 14, 106]].forEach(([t, L, x0, y0], z) => { g.px.text(x0, y0 - 6, t, 'start', true, 13); L.forEach((q, i) => { const x = x0 + (i % 12) * 51.4, keep = has(z ? b3 : a3, q), win = has(all, q), on = v.m === 0 || (v.m === 1 && keep) || (v.m === 2 && win); g.px.rect(x, y0, 47, 44, v.m === 2 && win ? ORANGE : on ? BLUE : SOFT, '', on ? 0.4 : 0.28); g.px.text(x + 23.5, y0 + 18, q[0], 'middle', on, 12); g.px.text(x + 23.5, y0 + 36, q[1].toFixed(2), 'middle', on, 11.5); }); });
  g.px.text(14, 180, v.m === 0 ? 'Each ticket is a random number between 0 and 1.' : v.m === 1 ? 'A keeps ' + a3.map(q => q[0]).join(', ') + '. B keeps ' + b3.map(q => q[0]).join(', ') + '.' : 'The sample of all 18: ' + all.map(q => q[0]).join(', ') + '.', 'start', true, 13);
  g.px.text(14, 206, 'Nobody had to know how many messages the other server has.', 'start', false, 12.5);
  return [['18 tickets', '6 tickets travel', 'Three fair winners'][v.m], ['The three lowest tickets of all shall win. That is a fair draw, because all tickets are drawn in the same way.', 'A message that is not among the three lowest of its own server cannot be among the three lowest of all. So nothing is lost.', 'The result is the same as if one server had seen all 18. B is twice as large, and it gets two places of three on average.'][v.m]];
} });
K.fig('s10_heavy', { h: 206, w: 620, label: 'Chances with weights', s: [['w', 'Weight of message M', 1, 20, 1, 5], ['k', 'Places in the sample', 1, 5, 1, 1]], draw(v, g) {
  const n = 10, W = Array(n).fill(1); W[0] = v.w; const inc = (() => { let out = 1, S = v.w + n - 1; for (let j = 0; j < v.k; j++) out *= (S - j - v.w) / (S - j); return 1 - out; })(), oth = (v.k - inc) / (n - 1), prop = Math.min(1, v.k * v.w / (v.w + n - 1));
  g.axes({ x: [0, 11], y: [0, 1.1], xt: [], yt: [0, 0.5, 1], yl: 'chance to be in the sample', zero: false }); W.forEach((w, i) => { g.bar(i + 1, i ? oth : inc, i ? BLUE : ORANGE, 0.7); g.px.text(g.X(i + 1), 200, i ? 'weight 1' : 'M: ' + v.w, 'middle', !i, 10.5); }); g.line(0.6, prop, 1.4, prop, PURPLE, 3); g.px.text(g.X(1.6), g.Y(prop) + 4, 'weight × places ÷ all weights', 'start', false, 11.5);
  return ['Message M: ' + fmt(inc * 100, 1) + '%, each other: ' + fmt(oth * 100, 1) + '%', v.k === 1 ? 'With one place, the chance is exactly weight ÷ all weights.' : 'With several places, M cannot be drawn twice. So its chance falls behind the purple line. Anybody who computes sums from the sample must use the real chance.'];
} });
K.s10.rng = rng; K.s10.pct = pct;
}
