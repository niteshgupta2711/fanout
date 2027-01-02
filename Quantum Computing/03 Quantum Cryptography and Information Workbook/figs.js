{
const { fmt, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const PI = Math.PI, rad = d => d * PI / 180, c2 = d => Math.cos(rad(d)) ** 2;
const deg = x => x + '°', pc = (x, d = 1) => fmt(100 * x, d) + '%', pct = x => x + '%';
const h2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
const bitsOf = (n, k = 8) => n.toString(2).padStart(k, '0').split('').map(Number);
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
// A number in the form 3.2 × 10⁻⁵ when it is very small or very large.
const sci = (x, d = 1) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return e > -4 && e < 6 ? fmt(x, Math.max(d, d - e)) : fmt(x / 10 ** e, d) + ' × 10' + sup(e); };
// A photon seen from the front: a line with a head at both ends, angle counted from the horizontal.
const photon = (g, x, y, r, a, color, t = 3.5) => { const u = Math.cos(rad(a)) * r, w = -Math.sin(rad(a)) * r; g.px.dot(x, y, r + 5, SOFT); g.px.arrow(x, y, x + u, y + w, color, t); g.px.arrow(x, y, x - u, y - w, color, t); };
const chance = (g, x, y, w, p, color, label) => { g.px.text(x, y - 7, label, 'start'); g.px.rect(x, y, w, 20, SOFT, '', 0.8); if (p > 0.002) g.px.rect(x, y, w * p, 20, color, pc(p)); g.px.text(x + w + 8, y + 15, pc(p), 'start', true); };
const rowBits = (g, x, y, w, bits, color, o = {}) => bits.forEach((b, i) => { g.px.rect(x + i * w, y, w - 3, w - 3 > 24 ? 24 : w - 3, b ? color : SOFT, '', b ? 0.55 : 0.6); g.px.text(x + i * w + (w - 3) / 2, y + (w - 3 > 24 ? 17 : w * 0.66), String(b), 'middle', true, o.size || 13); });

/* ---------- Unit 1: XOR, pads and randomness ---------- */
const LET = ['A', 'K', 'Q', 'e', 'z', '7'];
K.fig('q03_xor', { h: 190, label: 'One letter locked with XOR', pick: [['m', 'Letter', LET, 0]], s: [['k', 'Key (a number from 0 to 255)', 0, 255, 1, 90]],
  draw(v, g) {
    const m = LET[v.m].charCodeAt(0), c = m ^ v.k, x = 170, w = 44;
    [['letter ' + LET[v.m], m, BLUE, 24], ['key', v.k, PURPLE, 64], ['locked', c, ORANGE, 104], ['key again', v.k, PURPLE, 144]].forEach(([t, n, col, y]) => { g.px.text(x - 14, y + 17, t, 'end', true); rowBits(g, x, y, w, bitsOf(n), col); g.px.text(x + 8 * w + 10, y + 17, String(n), 'start'); });
    return ['Locked byte: ' + c + '. Apply the key again: ' + (c ^ v.k) + ' = ' + LET[v.m], v.k === 0 ? 'Key 0 changes nothing. It is one of the 256 keys, and it must stay allowed: throwing it out would tell Eve something.' : 'Look at one column. Where the key has a 1 the bit is flipped; where it has a 0 the bit is left alone. Flipping twice brings it back.'];
  } });

const WORDS = ['LUNCH', 'TRAIN', 'MONEY', 'NEVER', 'ATTIC', 'ZZZZZ'], code = s => s.split('').flatMap(c => bitsOf(c.charCodeAt(0) - 65, 5));
const CT = code('LUNCH').map((b, i) => b ^ [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0][i]);
K.fig('q03_pads', { h: 170, label: 'Every message fits the same ciphertext', pick: [['m', 'Eve suspects the message is', WORDS, 1]],
  draw(v, g) {
    const m = code(WORDS[v.m]), k = m.map((b, i) => b ^ CT[i]), x = 88, w = 20.5;
    [['ciphertext', CT, ORANGE, 20], ['guess', m, BLUE, 62], ['key needed', k, PURPLE, 104]].forEach(([t, b, c, y]) => { g.px.text(x - 8, y + 14, t, 'end', true, 12); rowBits(g, x, y, w, b, c, { size: 11 }); });
    WORDS[v.m].split('').forEach((ch, i) => g.px.text(x + (i * 5 + 2.5) * w, 146, ch, 'middle', true, 15));
    return ['There is a key for ' + WORDS[v.m], 'And that key is exactly as likely as any other: 1 in 2²⁵ = 33,554,432. The ciphertext gives Eve no reason to prefer one five-letter word over another, not even ZZZZZ.'];
  } });

const ART1 = ['................', '................', '...##......##...', '..####....####..', '..####....####..', '...##......##...', '................', '................', '.......##.......', '................', '..#..........#..', '..##........##..', '...###....###...', '.....######.....', '................', '................'];
const ART2 = ['................', '.......##.......', '......####......', '.....######.....', '....########....', '...##########...', '..############..', '......####......', '......####......', '......####......', '......####......', '......####......', '......####......', '......####......', '................', '................'];
const noise = (i, j, s) => K.hash('pad' + i + ',' + j, s) % 97 % 2;
K.fig('q03_twice', { h: 400, label: 'Two pictures locked with the same key', s: [['r', 'Share of key cells that are used for both pictures', 0, 100, 10, 100, pct]],
  draw(v, g) {
    const sz = 10.5, at = (a, i, j) => (a[i][j] === '#' ? 1 : 0), k1 = (i, j) => noise(i, j, 3), k2 = (i, j) => (K.hash('r' + i + '.' + j, 5) % 100 < v.r ? k1(i, j) : noise(i, j, 11));
    const P = [['picture 1', (i, j) => at(ART1, i, j), BLUE], ['picture 2', (i, j) => at(ART2, i, j), BLUE], ['key', k1, PURPLE], ['locked 1', (i, j) => at(ART1, i, j) ^ k1(i, j), ORANGE], ['locked 2', (i, j) => at(ART2, i, j) ^ k2(i, j), ORANGE], ['locked 1 ⊕ locked 2', (i, j) => at(ART1, i, j) ^ k1(i, j) ^ at(ART2, i, j) ^ k2(i, j), GREEN]];
    P.forEach(([t, f, c], n) => { const x = 24 + (n % 3) * 202, y = 26 + Math.floor(n / 3) * 196; g.px.text(x + 84, y - 8, t, 'middle', true); g.px.rect(x - 2, y - 2, 172, 172, SOFT, '', 0.35); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if (f(i, j)) g.px.rect(x + j * sz, y + i * sz, sz, sz, c, null, 0.85); });
    return [v.r === 100 ? 'The key has vanished' : v.r === 0 ? 'Nothing to see' : v.r + '% of the key was used twice', v.r === 100 ? 'Each locked picture looks like snow. XOR them and the key cancels: both pictures appear, laid over each other.' : v.r === 0 ? 'Two fresh keys. The XOR of the locked pictures is snow as well.' : 'Every reused cell removes the key at that spot. The more you reuse, the more of the picture shows through.'];
  } });

K.fig('q03_rand', { h: 300, label: 'Each output plotted against the next one', pick: [['t', 'Source of numbers', ['rule x → (5x + 3) mod 64', 'rule x → (21x + 7) mod 256', 'numbers nobody can compute'], 0]], s: [['n', 'Numbers drawn', 5, 250, 5, 60]],
  draw(v, g) {
    const M = [64, 256, 256][v.t], f = [x => (5 * x + 3) % 64, x => (21 * x + 7) % 256][v.t], pts = []; let x = 1;
    if (v.t < 2) for (let i = 0; i < v.n; i++) { const y = f(x); pts.push([x, y]); x = y; } else for (let i = 0; i < v.n; i++) pts.push([K.hash('a' + i, 77) % 256, K.hash('b' + i, 78) % 256]);
    g.axes({ x: [0, M], y: [0, M], xt: [0, M / 4, M / 2, 3 * M / 4, M], yt: [0, M / 2, M], xl: 'one number', yl: 'the next number' });
    pts.forEach(([a, b]) => g.dot(a, b, v.t === 2 ? GREEN : ORANGE, 4, a + ' then ' + b));
    return [['The dots lie on 5 lines', 'The dots lie on 21 steep lines', 'No pattern'][v.t], v.t === 2 ? 'Knowing one number tells you nothing about the next. (This picture itself is made by a formula on your device. Looking random is not the same as being unguessable, and that is the point of this lesson.)' : 'The first six numbers: ' + pts.slice(0, 6).map(p => p[0]).join(', ') + '. Anyone who knows or works out the rule computes every later number, and so every later key.'];
  } });

K.fig('q03_mac', { h: 330, label: 'Keys that fit what Eve has seen', s: [['m', 'Message Eve wants to fake', 0, 10, 1, 7], ['t', 'Tag she tries', 0, 10, 1, 2]],
  draw(v, g) {
    const p = 11, m0 = 3, t0 = 5, sz = 24, X = 180, Y = 18; let both = [], one = 0;
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) {
      const s = (a * m0 + b) % p === t0, f = (a * v.m + b) % p === v.t, y = Y + (p - 1 - b) * sz, x = X + a * sz; if (s) one++; if (s && f) both.push([a, b]);
      g.px.rect(x, y, sz - 3, sz - 3, s && f ? GREEN : s ? BLUE : f ? ORANGE : SOFT, 'a = ' + a + ', b = ' + b, s && f ? 1 : s || f ? 0.55 : 0.5);
    }
    g.px.text(X + 130, Y + p * sz + 18, 'key part a, from 0 to 10', 'middle'); g.px.text(X - 12, Y + 130, 'key part b', 'end');
    [['fits what she saw', BLUE, 60], ['would accept the fake', ORANGE, 90], ['both', GREEN, 120]].forEach(([t, c, y]) => { g.px.dot(468, y - 4, 6, c); g.px.text(480, y, t, 'start'); });
    return [v.m === m0 ? (v.t === t0 ? 'That is the message she saw, with its own tag' : 'Same message, other tag: no key accepts it') : 'Chance that the fake is accepted: ' + both.length + ' of ' + one, v.m === m0 ? 'Choose a different message to see what a real forgery costs.' : 'Eve saw message 3 with tag 5, so 11 keys are still possible, all equally likely. Exactly one of them, a = ' + both[0][0] + ' and b = ' + both[0][1] + ', accepts message ' + v.m + ' with tag ' + v.t + '. Try any tag: it is always one.'];
  } });

/* ---------- Unit 2: BB84 ---------- */
const ALPH = ['+ alphabet (0° and 90°)', '× alphabet (45° and 135°)'], ang = (bit, al) => (al ? 45 : 0) + 90 * bit, KET = [['|0⟩', '|1⟩'], ['|+⟩', '|−⟩']];
K.fig('q03_alphabet', { h: 210, label: 'Four photons, two alphabets', pick: [['b', 'Bit', ['0', '1'], 0], ['a', 'Alphabet', ALPH, 0]],
  draw(v, g) {
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([b, a], i) => { const x = 90 + i * 146, on = b === v.b && a === v.a; photon(g, x, 92, 40, ang(b, a), on ? ORANGE : MUTED, on ? 5 : 3); g.px.text(x, 30, 'bit ' + b, 'middle', on); g.px.text(x, 160, ang(b, a) + '°', 'middle', on); g.px.text(x, 180, KET[a][b], 'middle', on); });
    g.px.text(163, 204, '+ alphabet'); g.px.text(455, 204, '× alphabet');
    return ['Alice sends a photon at ' + ang(v.b, v.a) + '°, which is ' + KET[v.a][v.b], 'The bit alone does not fix the photon. You also have to say which alphabet it is written in.'];
  } });

K.fig('q03_wrong', { h: 210, label: 'What Bob reads', pick: [['b', 'Alice’s bit', ['0', '1'], 1], ['a', 'Alice’s alphabet', ALPH, 0], ['c', 'Bob reads in', ALPH, 1]],
  draw(v, g) {
    const p0 = c2(ang(v.b, v.a) - ang(0, v.c)); g.px.text(90, 24, 'photon', 'middle', true); photon(g, 90, 96, 46, ang(v.b, v.a), ORANGE); g.px.text(90, 172, ang(v.b, v.a) + '°');
    g.px.text(235, 24, 'Bob’s two outcomes', 'middle', true); photon(g, 205, 96, 30, ang(0, v.c), BLUE, 3); photon(g, 285, 96, 30, ang(1, v.c), PURPLE, 3); g.px.text(205, 158, 'reads 0'); g.px.text(285, 158, 'reads 1');
    chance(g, 370, 70, 180, p0, BLUE, 'chance that he reads 0'); chance(g, 370, 130, 180, 1 - p0, PURPLE, 'chance that he reads 1');
    return [v.a === v.c ? 'Same alphabet: Bob reads ' + v.b + ', always' : 'Different alphabet: a fair coin', v.a === v.c ? 'The photon already points along one of his two directions, so cos² is 1 for that one and 0 for the other.' : 'The photon is 45° away from both of his directions and cos² 45° = ½. His result says nothing about Alice’s bit, and the photon now points along his direction.'];
  } });

const SIGN = ['+', '×'], read = (bit, from, to) => (from === to ? bit : Math.random() < 0.5 ? 0 : 1), rb = () => (Math.random() < 0.5 ? 0 : 1);
K.anim('q03_bb84', { h: 268, every: 260, label: 'BB84, photon by photon', s: [['f', 'Share of photons that Eve catches', 0, 100, 10, 0, pct]],
  start: () => ({ rows: [], n: 0, sift: 0, err: 0, touched: 0 }),
  tick(s, v) { const b = rb(), a = rb(), e = Math.random() * 100 < v.f, ea = rb(), eb = e ? read(b, a, ea) : null, c = rb(), r = e ? read(eb, ea, c) : read(b, a, c), keep = a === c; s.n++; if (e) s.touched++; if (keep) { s.sift++; if (r !== b) s.err++; } s.rows.push({ b, a, e, ea, c, r, keep }); if (s.rows.length > 12) s.rows.shift(); },
  draw(v, g, s) {
    const y = [34, 68, 112, 156, 190, 234]; ['Alice: bit', 'alphabet', 'Eve reads in', 'Bob: alphabet', 'he reads', 'kept?'].forEach((t, i) => g.px.text(104, y[i], t, 'end', i === 0 || i === 3));
    if (!s.rows.length) g.px.text(360, 130, 'Press Run, or take one step at a time.');
    s.rows.forEach((q, i) => { const x = 134 + i * 41, bad = q.keep && q.r !== q.b; g.px.rect(x - 18, 14, 36, 234, q.keep ? (bad ? ORANGE : GREEN) : SOFT, '', q.keep ? 0.24 : 0.22); g.px.text(x, y[0], String(q.b), 'middle', true); g.px.text(x, y[1], SIGN[q.a], 'middle', false, 17); g.px.text(x, y[2], q.e ? SIGN[q.ea] : '·', 'middle', false, 17); g.px.text(x, y[3], SIGN[q.c], 'middle', false, 17); g.px.text(x, y[4], String(q.r), 'middle', true); g.px.text(x, y[5], q.keep ? (bad ? 'wrong' : 'yes') : 'no', 'middle', q.keep, 11); });
    return [s.n + ' photons, ' + s.sift + ' kept, ' + s.err + ' wrong' + (s.sift ? ' (' + pc(s.err / s.sift) + ')' : ''), 'Expected in the long run: half the photons are kept, and ' + pc(v.f / 400, 1) + ' of the kept bits are wrong. ' + (v.f ? 'Each photon Eve catches brings a wrong bit with chance 1/4.' : 'Without Eve and with perfect equipment there are no wrong bits at all.')];
  } });

K.seq('q03_seq', { label: 'The BB84 conversation', w: 660, actors: [['a', 'Alice', 'client'], ['b', 'Bob', 'service']], scenes: [
  { t: '1 Photons', steps: [
    { at: 'a', msg: 'bits 1 0 0 1 1 0, signs + × + + × ×', say: 'Alice tosses two coins per photon: one for the bit, one for the alphabet. She writes both down.' },
    { from: 'a', to: 'b', msg: '90°  45°  0°  90°  135°  45°', say: 'She sends six photons over fibre or through the air. Nothing else travels yet.' },
    { at: 'b', msg: 'signs + + × + × +, reads 1 1 0 1 1 0', say: 'Bob tosses a coin for each photon to choose his alphabet. Where his sign differs from Alice’s, his result is a coin toss.' }] },
  { t: '2 Open talk', steps: [
    { from: 'b', to: 'a', msg: 'my signs were + + × + × +', say: 'Everybody may hear this. The photons have already been measured, so the signs help nobody to catch them.' },
    { from: 'a', to: 'b', msg: 'keep numbers 1, 4, 5', k: 'reply', say: 'Alice names the places where the signs agree. She never says a bit.' },
    { at: 'a', msg: 'has 1 1 1', say: 'Her bits at places 1, 4 and 5.' }, { at: 'b', msg: 'has 1 1 1', say: 'And his readings there. Same alphabet, same bit. This is called the sifted key.' }] },
  { t: '3 The test', steps: [
    { from: 'a', to: 'b', msg: 'let us compare 2,000 random places', say: 'In real life there are thousands of bits. They open a random part of them.' },
    { from: 'b', to: 'a', msg: 'my bits there: 0 1 1 0 …', k: 'reply', say: 'The opened bits are burnt: they will not be used in the key.' },
    { at: 'a', msg: 'error rate 2%: go on', say: 'Errors tell them how much an eavesdropper could know at most. Unit 3 turns that into a number.' },
    { at: 'b', msg: 'error rate 25%: throw it all away', bad: 1, say: 'The other ending. No secret is lost, because the bits were never used for a message.' }] }] });

K.fig('q03_catch', { h: 290, label: 'Chance that Eve has left at least one error', s: [['f', 'Share of photons that Eve catches', 10, 100, 10, 100, pct], ['n', 'Kept bits that are compared', 1, 100, 1, 20]],
  draw(v, g) {
    const e = v.f / 400, F = n => 1 - (1 - e) ** n; g.axes({ x: [0, 100], y: [0, 1], xt: [0, 20, 40, 60, 80, 100], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'bits compared', yl: 'chance that at least one of them is wrong' });
    g.curve(F, BLUE, 3); g.line(v.n, 0, v.n, F(v.n), ORANGE, 2, '5 4'); g.dot(v.n, F(v.n), ORANGE, 7);
    return [pc(F(v.n), F(v.n) > 0.9999 ? 7 : 2) + ' of the time she is noticed', 'Each compared bit is right with chance 1 − ' + fmt(e, 3) + ' = ' + fmt(1 - e, 3) + '. All ' + v.n + ' right: ' + fmt(1 - e, 3) + sup(v.n) + ' = ' + sci((1 - e) ** v.n, 2) + '.'];
  } });

K.fig('q03_sample', { h: 180, label: 'How well a sample measures the error rate', s: [['n', 'Bits compared', 100, 5000, 100, 400], ['e', 'Share of them that was wrong (%)', 1, 14, 0.5, 6]],
  draw(v, g) {
    const e = v.e / 100, s = Math.sqrt(e * (1 - e) / v.n), X = x => 50 + 520 * x / 0.2, lo = Math.max(0, e - 3 * s), hi = e + 3 * s;
    g.px.line(50, 110, 570, 110, 'var(--axis)', 1.5); for (let i = 0; i <= 20; i += 5) { g.px.line(X(i / 100), 106, X(i / 100), 114, 'var(--axis)', 1.5); g.px.text(X(i / 100), 132, i + '%'); }
    g.px.rect(X(lo), 84, X(Math.min(0.2, hi)) - X(lo), 22, BLUE, '', 0.4); g.px.dot(X(e), 95, 7, ORANGE); g.px.line(X(0.11), 46, X(0.11), 118, PURPLE, 2.5, '6 4'); g.px.text(X(0.11), 36, '11%: the limit from Unit 3', 'middle', true); g.px.text(310, 160, 'error rate of the whole key');
    return [pc(e) + ' ± ' + pc(3 * s, 2), 'One standard error is √(e(1 − e)/n) = ' + pc(s, 2) + '. The blue bar reaches three of them to each side. ' + (lo > 0.11 ? 'Even the low end is above the limit: stop.' : hi > 0.11 ? 'The bar crosses the limit: compare more bits before you decide.' : 'The whole bar is below the limit: carry on.')];
  } });

K.trace('q03_trace', { code: `
from random import getrandbits as coin
def send(bit, sign):      # Alice
    return (bit, sign)
def read(photon, sign):   # Bob
    bit, was = photon
    return bit if sign == was else coin(1)
key_a, key_b = [], []
for _ in range(8):
    a, sa = coin(1), coin(1)
    photon = send(a, sa)
    sb = coin(1)
    b = read(photon, sb)
    if sa == sb:          # said aloud
        key_a.append(a); key_b.append(b)
assert key_a == key_b`, steps: [
  { line: [8, 9], vars: { a: '1', sa: '0 (+)' }, say: 'First photon. Two independent coins: the bit and the alphabet.' },
  { line: [2, 3, 10], vars: { photon: '90°' }, say: 'On a quantum computer this is X if the bit is 1, then H if the alphabet is ×.' },
  { line: 11, vars: { sb: '1 (×)' }, say: 'Bob chooses his alphabet without knowing Alice’s.' },
  { line: [4, 5, 6, 12], vars: { b: 'coin → 0' }, say: 'The alphabets differ, so his reading is a fresh coin. On hardware: H if his alphabet is ×, then measure.' },
  { line: 13, vars: { kept: 'no' }, say: '0 is not 1: this photon is dropped.' },
  { line: [8, 9, 10], vars: { a: '0', sa: '1 (×)', photon: '45°' }, say: 'Second photon.' },
  { line: [11, 12], vars: { sb: '1 (×)', b: '0' }, say: 'Same alphabet this time, so the reading is exact.' },
  { line: [13, 14], vars: { kept: 'yes', key_a: '[0]', key_b: '[0]' }, say: 'One shared secret bit from two photons. That is the average, too.' },
  { line: 15, say: 'With no Eve and no noise the two lists are always equal. To add Eve, put photon = send(read(photon, s), s) between lines 10 and 11, with her own coin s.' }] });

K.fig('q03_angle', { h: 300, label: 'Eve turns her filter', s: [['t', 'Angle of Eve’s filter', 0, 45, 2.5, 0, deg]],
  draw(v, g) {
    const eP = t => Math.sin(rad(2 * t)) ** 2 / 2, eX = t => Math.cos(rad(2 * t)) ** 2 / 2, inf = t => 0.5 * (1 - h2(c2(t))) + 0.5 * (1 - h2(c2(45 - t))), gs = t => (c2(t) + c2(45 - t)) / 2;
    g.axes({ x: [0, 45], y: [0, 0.55], xt: [0, 15, 22.5, 30, 45], yt: [0, 0.25, 0.5], xl: 'angle of Eve’s filter (degrees)', yl: 'error rate, and bits learned', pad: [46, 16, 48, 34] });
    g.legend([['errors, + photons', BLUE], ['errors, × photons', PURPLE]], 14, 60); g.legend([['average error', ORANGE], ['Eve’s bits per kept bit', GREEN]], 14, 330);
    g.curve(eP, BLUE, 2.5); g.curve(eX, PURPLE, 2.5); g.curve(() => 0.25, ORANGE, 3.5); g.curve(inf, GREEN, 2.5, '6 4'); [[eP, BLUE], [eX, PURPLE], [() => 0.25, ORANGE], [inf, GREEN]].forEach(([f, c]) => g.dot(v.t, f(v.t), c, 6));
    return ['Average error: 25%, at every angle', 'At ' + v.t + '° she spoils ' + pc(eP(v.t)) + ' of the + bits and ' + pc(eX(v.t)) + ' of the × bits. What she spares in one alphabet she pays in the other. She learns ' + fmt(inf(v.t), 3) + ' bits per kept bit, and before the signs are announced she could guess the bit with chance ' + pc(gs(v.t)) + '.'];
  } });

K.seq('q03_mitm', { label: 'Man in the middle', w: 700, actors: [['a', 'Alice', 'client'], ['e', 'Eve', 'ext'], ['b', 'Bob', 'service']], scenes: [
  { t: 'No proof of identity', steps: [
    { from: 'a', to: 'e', msg: 'photons', say: 'Eve cuts the line and plays Bob. She runs a complete, honest BB84 with Alice.' }, { at: 'e', msg: 'key K1 with Alice', say: 'No errors, because Eve is not listening in. She is the other end.' },
    { from: 'e', to: 'b', msg: 'other photons', say: 'At the same time she plays Alice for Bob.' }, { at: 'e', msg: 'key K2 with Bob', say: 'Two perfect keys, and both belong to her.' },
    { from: 'a', to: 'e', msg: 'message ⊕ K1', bad: 1, say: 'Alice locks her message with K1. Eve opens it, reads it, and may change it.' }, { from: 'e', to: 'b', msg: 'message ⊕ K2', bad: 1, say: 'She locks it again with K2. Nobody notices anything.' }] },
  { t: 'With tags', steps: [
    { at: 'a', msg: 'a short secret from before', say: 'Alice and Bob start with a few hundred shared secret bits, for example from a meeting.' },
    { from: 'a', to: 'e', msg: 'photons', say: 'Eve tries the same trick.' }, { from: 'a', to: 'b', msg: 'signs + tag(signs)', say: 'The open talk now carries a tag made with the short secret, as in Unit 1.' },
    { from: 'e', to: 'b', msg: 'her signs + guessed tag', k: 'lost', say: 'Eve can send her own list, but her tag is right only with a tiny chance.' }, { at: 'b', msg: 'wrong tag: stop', say: 'Bob stops. Nothing secret was sent.' },
    { at: 'a', msg: 'next time: refill from the new key', say: 'After an honest run, a small part of the new key replaces the secret bits that were used up.' }] }] });

/* ---------- Unit 3: from noisy key to secret key ---------- */
K.fig('q03_h', { h: 300, label: 'The price of errors', s: [['e', 'Error rate (%)', 0, 25, 0.5, 3]],
  draw(v, g) {
    const e = v.e / 100, H = h2(e), left = Math.max(0, 1 - 2 * H), X = 60, W = 500;
    g.axes({ x: [0, 0.5], y: [0, 1], xt: [0, 0.11, 0.25, 0.5], yt: [0, 0.5, 1], yl: 'h(e): bits of doubt per bit', pad: [46, 16, 24, 110] }); g.px.text(325, 228, 'error rate e'); g.curve(h2, BLUE, 3); g.dot(e, H, ORANGE, 7);
    g.px.rect(X, 250, W * Math.min(1, H), 24, ORANGE, 'fix errors', 0.8); g.px.rect(X + W * Math.min(1, H), 250, W * Math.min(H, 1 - H), 24, PURPLE, 'squeeze Eve out', 0.8); if (left > 0) g.px.rect(X + 2 * W * H, 250, W * left, 24, GREEN, 'secret key', 0.8);
    g.legend([['said aloud to fix errors', ORANGE], ['given up because of Eve', PURPLE], ['secret key', GREEN]], 292, 70);
    return [left > 0 ? fmt(1000 * left, 0) + ' secret bits from 1,000 sifted bits' : 'No secret key', 'h(' + fmt(e, 3) + ') = ' + fmt(H, 4) + '. Each part costs h(e): one to repair the errors, one to remove what Eve may know. ' + (left > 0 ? 'Left: 1 − 2 × ' + fmt(H, 4) + ' = ' + fmt(left, 4) + '.' : 'Together they cost more than the key is long.')];
  } });

K.fig('q03_parity', { h: 190, label: 'Finding one wrong bit with parity questions', pick: [['p', 'Where the wrong bit is', ['place 1', 'place 2', 'place 3', 'place 4', 'place 5', 'place 6', 'place 7', 'place 8'], 5]], s: [['q', 'Questions asked', 0, 4, 1, 1]],
  draw(v, g) {
    const A = [1, 0, 1, 1, 0, 0, 1, 0], B = A.map((b, i) => (i === v.p ? 1 - b : b)); let lo = 0, hi = 8; const log = [];
    for (let k = 0; k < v.q; k++) { if (k === 0) { log.push('places 1–8: differ'); continue; } const mid = (lo + hi) / 2, left = v.p < mid; log.push('places ' + (lo + 1) + (mid - lo > 1 ? '–' + mid : '') + ': ' + (left ? 'differ' : 'agree')); if (left) hi = mid; else lo = mid; }
    const found = v.q === 4; [['Alice', A, 24], ['Bob', B, 66]].forEach(([t, r, y]) => { g.px.text(120, y + 17, t, 'end', true); rowBits(g, 136, y, 48, r, t === 'Bob' ? ORANGE : BLUE); });
    if (v.q) g.px.rect(133 + lo * 48, 98, (hi - lo) * 48 - 2, 8, GREEN, 'the wrong bit is in here');
    for (let i = 0; i < 8; i++) g.px.text(136 + i * 48 + 22, 124, String(i + 1)); log.forEach((t, i) => g.px.text(40 + (i % 2) * 290, 152 + Math.floor(i / 2) * 22, (i + 1) + '. ' + t, 'start'));
    return [v.q === 0 ? 'Bob does not know that a bit is wrong' : found ? 'Found: place ' + (v.p + 1) + '. Bob flips it.' : 'The wrong bit is somewhere in places ' + (lo + 1) + '–' + hi, v.q === 0 ? 'Ask the first question: is the number of 1s in the whole block even or odd?' : v.q + (v.q === 1 ? ' parity was' : ' parities were') + ' said aloud, so Eve has heard ' + v.q + (v.q === 1 ? ' bit' : ' bits') + ' about this block. ' + (found ? 'One check plus three halvings, because 2³ = 8.' : 'Each new question cuts the green part in half.')];
  } });

K.fig('q03_squeeze', { h: 290, label: 'XOR of many half-known bits', s: [['p', 'Chance that Eve guesses one bit (%)', 50, 99, 1, 85], ['m', 'Bits XORed into one key bit', 1, 40, 1, 4]],
  draw(v, g) {
    const d = 2 * v.p / 100 - 1, f = m => 0.5 * (1 + d ** m); g.axes({ x: [0, 40], y: [0.5, 1], xt: [1, 10, 20, 30, 40], yt: [0.5, 0.75, 1], xl: 'bits XORed together', yl: 'chance that Eve guesses the result', zero: false });
    g.path(Array.from({ length: 40 }, (_, i) => [i + 1, f(i + 1)]), BLUE, 3); g.dot(v.m, f(v.m), ORANGE, 7);
    return ['Eve guesses the new bit with chance ' + pc(f(v.m), 3), 'Her edge over a coin is ' + fmt(d, 2) + ' per bit, and edges multiply: ' + fmt(d, 2) + sup(v.m) + ' = ' + sci(d ** v.m, 3) + '. The chance is ½(1 + that).'];
  } });

const ERR = [['nothing (Φ+)', 0, 0], ['X, a bit flip (Ψ+)', 1, 0], ['Z, a phase flip (Φ−)', 0, 1], ['Y, both (Ψ−)', 1, 1]];
K.fig('q03_four', { label: 'Four things that can happen to half a Bell pair', s: [['x', 'X: bit flip (%)', 0, 15, 1, 4], ['z', 'Z: phase flip (%)', 0, 15, 1, 4], ['y', 'Y: both (%)', 0, 15, 1, 0]],
  draw(v, g) {
    const p = [100 - v.x - v.z - v.y, v.x, v.z, v.y], eb = (v.x + v.y) / 100, ep = (v.z + v.y) / 100, r = 1 - h2(eb) - h2(ep), H = -p.reduce((s, q) => s + (q > 0 ? q / 100 * Math.log2(q / 100) : 0), 0);
    g.table(['What the line did', 'Share', '+ bits disagree?', '× bits disagree?'], ERR.map(([t, a, b], i) => [t, p[i] + '%', a ? '<b>yes</b>' : 'no', b ? '<b>yes</b>' : 'no']));
    return ['+ errors ' + pc(eb, 0) + ', × errors ' + pc(ep, 0) + ': ' + (r > 0 ? fmt(r, 3) + ' secret bits per pair' : 'no key from this proof'), 'Cost of learning the bit flips: h(' + fmt(eb, 2) + ') = ' + fmt(h2(eb), 3) + '. Cost of the phase flips: h(' + fmt(ep, 2) + ') = ' + fmt(h2(ep), 3) + '. If all four shares were known separately, the cost would be only ' + fmt(H, 3) + ' instead of ' + fmt(h2(eb) + h2(ep), 3) + ': the two rates alone do not say how often both mistakes come together.'];
  } });

K.fig('q03_rates', { h: 310, label: 'Secret bits per sifted bit', s: [['e', 'Error rate (%)', 0, 14, 0.2, 4]],
  draw(v, g) {
    const bb = e => 1 - 2 * h2(e), six = q => (q <= 0 ? 1 : 1 + (1 - 1.5 * q) * Math.log2(1 - 1.5 * q) + 1.5 * q * Math.log2(q / 2)), e = v.e / 100, P = f => Math.max(0, f(e));
    g.axes({ x: [0, 0.15], y: [0, 1], xt: [0, 0.05, 0.1, 0.15], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'error rate', yl: 'secret bits per sifted bit', pad: [46, 16, 46, 34] }); g.legend([['two alphabets (BB84)', BLUE], ['three alphabets (six-state)', PURPLE]], 14, 60);
    g.curve(x => Math.max(0, bb(x)), BLUE, 3); g.curve(x => Math.max(0, six(x)), PURPLE, 3, '7 4'); g.dot(e, P(bb), BLUE, 7); g.dot(e, P(six), PURPLE, 7);
    return ['BB84: ' + fmt(P(bb), 3) + ' · six-state: ' + fmt(P(six), 3), 'The BB84 curve 1 − 2h(e) reaches 0 at e = 11.00%. With a third alphabet Alice and Bob also see how often both kinds of error come together, and the curve reaches 0 at 12.62%.'];
  } });

K.fig('q03_pns', { h: 300, label: 'Photons per flash, and what Eve can do with twins', s: [['m', 'Average photons per flash (μ)', 0.05, 1, 0.05, 0.1], ['L', 'Kilometres of fibre', 0, 200, 5, 80]],
  draw(v, g) {
    const P = n => Math.exp(-v.m) * v.m ** n / [1, 1, 2, 6, 24][n], multi = 1 - P(0) - P(1), eta = 10 ** (-0.02 * v.L), click = 1 - Math.exp(-v.m * eta);
    g.axes({ x: [-0.6, 4.6], y: [0, 1], xt: [0, 1, 2, 3, 4], yt: [0, 0.5, 1], xl: 'photons in one flash', yl: 'chance', zero: false }); [0, 1, 2, 3, 4].forEach(n => { g.bar(n, P(n), n === 0 ? MUTED : n === 1 ? BLUE : ORANGE, 0.6, sci(P(n), 2)); g.text(n, P(n) + 0.03, sci(P(n), 2), 'middle', true); });
    return [click > multi ? 'Bob expects more clicks than there are twins' : 'The twins alone can feed Bob: nothing here is safe', 'Flashes that make Bob click: ' + sci(click, 2) + ' of all. Flashes with two or more photons: ' + sci(multi, 2) + '. ' + (click > multi ? 'Some clicks must come from single photons.' : 'Eve can block every single photon, keep one twin of each group, and send the rest on through a better line. Bob sees the usual number of clicks and no errors.') + ' (Model: 0.2 dB per km, perfect detectors.)'];
  } });

K.fig('q03_decoy', { label: 'Decoy flashes reveal the twin thief', pick: [['c', 'What happens on the line', ['ordinary loss', 'Eve blocks single photons'], 0]], s: [['n', 'Brightness of the decoy (ν)', 0.02, 0.3, 0.02, 0.1], ['L', 'Kilometres of fibre', 50, 200, 10, 100]],
  draw(v, g) {
    const mu = 0.5, eta = 10 ** (-0.02 * v.L), Y0 = 1e-5, fac = n => (n < 2 ? 1 : n * fac(n - 1)), honest = n => 1 - (1 - Y0) * (1 - eta) ** n;
    const G = (Y, m) => { let s = 0; for (let n = 0; n < 18; n++) s += Y(n) * Math.exp(-m) * m ** n / fac(n); return s; };
    const multi = 1 - Math.exp(-mu) * (1 + mu), want = G(honest, mu), y2 = (want - Y0 * Math.exp(-mu)) / multi, Y = v.c ? n => (n === 0 ? Y0 : n === 1 ? 0 : y2) : honest;
    const Qm = G(Y, mu), Qn = G(Y, v.n), lb = mu / (mu * v.n - v.n ** 2) * (Qn * Math.exp(v.n) - Qm * Math.exp(mu) * v.n ** 2 / mu ** 2 - (mu ** 2 - v.n ** 2) / mu ** 2 * Y0), L1 = Math.max(0, lb);
    g.table(['', 'Signal, μ = 0.5', 'Decoy, ν = ' + fmt(v.n)], [['Bob clicks, measured', sci(Qm, 2), sci(Qn, 2)], ['Bob clicks, expected', sci(want, 2), sci(G(honest, v.n), 2)]]);
    return ['Single photons arrive with chance at least ' + (L1 < 1e-9 ? '0' : sci(L1, 2)), 'True value on this line: ' + (v.c ? '0' : sci(honest(1), 2)) + '. ' + (v.c ? 'Eve tuned the signal flashes to look normal, but she cannot tell a decoy from a signal. The decoys click far too rarely, and the guaranteed share of single photons falls to 0.' : 'The bound is computed from measured click rates only. A weaker decoy brings it closer to the truth.')];
  } });
}
