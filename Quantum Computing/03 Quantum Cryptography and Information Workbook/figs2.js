{
const { fmt, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const PI = Math.PI, R2 = Math.SQRT1_2, rad = d => d * PI / 180, deg = x => x + '°', pc = (x, d = 1) => fmt(100 * x, d) + '%', pct = x => x + '%';
const h2 = p => (p <= 1e-12 || p >= 1 - 1e-12 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = (x, d = 1) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); return e > -4 && e < 6 ? fmt(x, Math.max(d, d - e)) : fmt(x / 10 ** e, d) + ' × 10' + sup(e); };
const ring = (g, cx, cy, r, color, t = 1.2, sx = 1, sz = 1, dx = 0, dz = 0) => { let p = null; for (let i = 0; i <= 72; i++) { const a = 2 * PI * i / 72, q = [cx + r * (dx + sx * Math.sin(a)), cy - r * (dz + sz * Math.cos(a))]; if (p) g.px.line(p[0], p[1], q[0], q[1], color, t); p = q; } };
// The Bloch disk: |0⟩ up, |1⟩ down, |+⟩ right, |−⟩ left. Angles are counted from the top, clockwise.
const disk = (g, cx, cy, r) => { ring(g, cx, cy, r, MUTED); g.px.line(cx, cy - r, cx, cy + r, 'var(--axis)'); g.px.line(cx - r, cy, cx + r, cy, 'var(--axis)'); g.px.text(cx, cy - r - 8, '|0⟩'); g.px.text(cx, cy + r + 18, '|1⟩'); g.px.text(cx + r + 8, cy + 4, '|+⟩', 'start'); g.px.text(cx - r - 8, cy + 4, '|−⟩', 'end'); };
const ray = (g, cx, cy, r, a, c, t = 3) => g.px.arrow(cx, cy, cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a)), c, t);
// Circuits: wires are y positions, gates are small boxes.
const box = (g, x, y, t, c, on) => { g.px.rect(x - 17, y - 16, 34, 32, 'var(--paper)'); g.px.rect(x - 17, y - 16, 34, 32, c, '', on ? 0.5 : 0.16); g.px.text(x, y + 5, t, 'middle', true, 15); };
const cnot = (g, x, y1, y2, c) => { g.px.line(x, y1, x, y2 + (y2 > y1 ? 11 : -11), c, 2.5); g.px.dot(x, y1, 6, c); ring(g, x, y2, 11, c, 2.5); g.px.line(x - 11, y2, x + 11, y2, c, 2.5); };
// Two real-amplitude qubits as [a00, a01, a10, a11].
const sgn = (x, first) => (x < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '), NAMES = ['|00⟩', '|01⟩', '|10⟩', '|11⟩'];
const ket = v => { const on = v.map((x, i) => [x, NAMES[i]]).filter(([x]) => Math.abs(x) > 1e-9); return on.length === 1 ? sgn(on[0][0], true) + on[0][1] : '(' + on.map(([x, n], i) => sgn(x, i === 0) + n).join('') + ')/' + (on.length === 2 ? '√2' : '2'); };
const X1 = v => [v[2], v[3], v[0], v[1]], Z1 = v => [v[0], v[1], -v[2], -v[3]], CX = v => [v[0], v[1], v[3], v[2]], H1 = v => [v[0] + v[2], v[1] + v[3], v[0] - v[2], v[1] - v[3]].map(x => x * R2);

/* ---------- Unit 4: entanglement at work ---------- */
const MSG = ['00', '01', '10', '11'];
K.fig('q03_dense', { h: 220, label: 'Superdense coding, step by step', pick: [['m', 'Alice’s two bits', MSG, 1]], s: [['k', 'Step', 0, 4, 1, 0]],
  draw(v, g) {
    const z = v.m >> 1, x = v.m & 1, yA = 70, yB = 150, hot = k => (v.k === k ? ORANGE : BLUE); g.px.line(70, yA, 590, yA, MUTED, 2); g.px.line(70, yB, 590, yB, MUTED, 2);
    g.px.text(60, yA + 5, 'Alice’s', 'end', true); g.px.text(60, yB + 5, 'Bob’s', 'end', true); g.px.text(112, 115, 'shared Φ+', 'middle'); g.px.line(112, yA, 112, 100, PURPLE, 2, '4 3'); g.px.line(112, 122, 112, yB, PURPLE, 2, '4 3');
    box(g, 190, yA, x ? 'X' : '–', hot(1), v.k === 1); box(g, 236, yA, z ? 'Z' : '–', hot(1), v.k === 1); g.px.line(300, 30, 300, 190, SOFT, 2, '5 5'); g.px.text(300, 22, 'her qubit travels to Bob'); cnot(g, 370, yA, yB, hot(2)); box(g, 440, yA, 'H', hot(3), v.k === 3); box(g, 520, yA, 'M', hot(4), v.k === 4); box(g, 520, yB, 'M', hot(4), v.k === 4);
    let s = [R2, 0, 0, R2]; if (v.k > 0) { if (x) s = X1(s); if (z) s = Z1(s); } if (v.k > 1) s = CX(s); if (v.k > 2) s = H1(s);
    if (v.k === 4) { g.px.text(562, yA - 12, String(z), 'middle', true, 18); g.px.text(562, yB - 12, String(x), 'middle', true, 18); } g.px.text(310, 212, 'left symbol = Alice’s qubit');
    return [(v.k === 4 ? 'Bob reads ' + MSG[v.m] : 'State: ' + ket(s)), ['Before the message exists, a source has given one half of Φ+ to each of them.', 'The second bit decides whether Alice applies X, the first whether she applies Z. She touches only her own qubit, and the pair turns into one of four Bell states.', 'Bob now holds both qubits. The CNOT takes them apart again: the second qubit already carries the second bit.', 'The H turns + into 0 and − into 1, so the first qubit carries the first bit.', 'Two certain results, two bits, one qubit sent.'][v.k]];
  } });

K.seq('q03_tele', { label: 'Teleportation', w: 680, row: 42, actors: [['a', 'Alice', 'client'], ['b', 'Bob', 'service']], scenes: [
  { t: 'The recipe', steps: [
    { from: 'a', to: 'b', msg: 'half of a Bell pair', say: 'Some time earlier: a pair in Φ+ is made and each of them keeps one half. This can be yesterday.' },
    { at: 'a', msg: 'an unknown qubit ψ arrives', say: 'Alice cannot read ψ without disturbing it, and nobody tells her what it is.' },
    { at: 'a', msg: 'CNOT: ψ controls her half', say: 'Now ψ is tied to the pair.' }, { at: 'a', msg: 'H on ψ, then measure both', say: 'Two results, z from the first qubit and x from the second. All four combinations have chance 1/4, whatever ψ is. Her copy of ψ is gone.' },
    { from: 'a', to: 'b', msg: 'z and x: two ordinary bits', say: 'By phone, radio or post. Not faster than light.' },
    { at: 'b', msg: 'if x = 1: X.  if z = 1: Z', say: 'Bob’s half is now exactly ψ, amplitudes and phase included.' }] },
  { t: 'The call never comes', steps: [
    { from: 'a', to: 'b', msg: 'half of a Bell pair', say: 'Same start.' }, { at: 'a', msg: 'measures: z = 1, x = 0', say: 'Alice has her results.' }, { from: 'a', to: 'b', msg: 'z and x', k: 'lost', say: 'The message is lost.' },
    { at: 'b', msg: 'has one of four states, no idea which', bad: 1, say: 'For Bob this is an even mixture of ψ, Xψ, Zψ and XZψ. That mixture is always I/2, so nothing about ψ can be found in it.' }] }] });

const OUT = ['z x = 0 0', 'z x = 0 1', 'z x = 1 0', 'z x = 1 1'], TURN = [t => t, t => 180 - t, t => -t, t => 180 + t], LAB = ['ψ', 'Xψ', 'Zψ', 'XZψ'], FIX = ['nothing', 'X', 'Z', 'X, then Z'];
K.fig('q03_telecalc', { h: 270, label: 'Bob’s qubit after Alice’s measurement', pick: [['o', 'Alice’s result', OUT, 3]], s: [['t', 'Direction of ψ on the Bloch disk', 0, 175, 5, 50, deg]],
  draw(v, g) {
    const cx = 170, cy = 132, r = 100; disk(g, cx, cy, r); TURN.forEach((f, i) => { if (i !== v.o) ray(g, cx, cy, r, f(v.t), SOFT, 2.5); }); ray(g, cx, cy, r, v.t, BLUE, 2.5); ray(g, cx, cy, r, TURN[v.o](v.t), ORANGE, 4);
    const a = fmt(Math.cos(rad(v.t / 2)), 3), b = fmt(Math.sin(rad(v.t / 2)), 3), st = ['α|0⟩ + β|1⟩', 'β|0⟩ + α|1⟩', 'α|0⟩ − β|1⟩', '−β|0⟩ + α|1⟩'][v.o];
    [['ψ = α|0⟩ + β|1⟩', BLUE, 60], ['Bob holds ' + st, ORANGE, 90], ['the other three cases', SOFT, 120]].forEach(([t, c, y]) => { g.px.dot(350, y - 5, 6, c); g.px.text(364, y, t, 'start', c === ORANGE); }); g.px.text(350, 160, 'α = ' + a + ',  β = ' + b, 'start'); g.px.text(350, 190, 'Bob applies: ' + FIX[v.o], 'start', true);
    return ['Result ' + OUT[v.o].slice(6) + ' leaves Bob with ' + LAB[v.o], (v.o ? 'Applying ' + FIX[v.o] + ' brings the orange arrow onto the blue one. ' : 'Nothing to repair. ') + 'The four possible arrows always cancel when you add them, so before the call Bob’s average arrow has length 0.'];
  } });

K.fig('q03_noisy', { h: 290, label: 'Teleporting through an imperfect pair', s: [['F', 'Quality F of the pair: overlap with Φ+', 0.25, 1, 0.01, 0.85]],
  draw(v, g) {
    const f = x => (2 * x + 1) / 3; g.axes({ x: [0.25, 1], y: [0.4, 1], xt: [0.25, 0.5, 0.75, 1], yt: [0.5, 0.667, 0.8, 1], xl: 'quality F of the shared pair', yl: 'average quality of the teleported qubit', zero: false });
    g.curve(f, BLUE, 3); g.line(0.25, 2 / 3, 1, 2 / 3, PURPLE, 2.5, '6 4'); g.text(0.98, 0.625, 'best without entanglement: 2/3', 'end'); g.dot(v.F, f(v.F), ORANGE, 7);
    return ['Average fidelity (2F + 1)/3 = ' + fmt(f(v.F), 3), v.F > 0.5 ? 'Above 2/3: no measure-and-rebuild trick can do this. The pair was really used.' : v.F === 0.5 ? 'Exactly 2/3: the pair is no better than a phone call.' : 'Below 2/3: throw the pair away, measure ψ and phone the result. That does better.'];
  } });

const SETS = [['all four: I, X, Z, XZ', [0, 1, 2, 3]], ['only I and X', [0, 1]], ['only I and Z', [0, 2]], ['no key', [0]]];
K.fig('q03_qotp', { h: 260, label: 'Locking a qubit', pick: [['k', 'Keys in use', SETS.map(s => s[0]), 0]], s: [['t', 'Direction of the qubit', 0, 180, 5, 50, deg]],
  draw(v, g) {
    const cx = 170, cy = 128, r = 98; disk(g, cx, cy, r); const A = SETS[v.k][1].map(i => TURN[i](v.t)), mx = K.sum(A.map(a => Math.sin(rad(a)))) / A.length, mz = K.sum(A.map(a => Math.cos(rad(a)))) / A.length, L = Math.hypot(mx, mz); A.forEach(a => ray(g, cx, cy, r, a, BLUE, 2.5));
    g.px.dot(cx + r * mx, cy - r * mz, 9, ORANGE); [['possible locked states', BLUE, 80], ['what Eve sees: their average', ORANGE, 110]].forEach(([t, c, y]) => { g.px.dot(350, y - 5, 6, c); g.px.text(364, y, t, 'start'); }); g.px.text(350, 150, 'length of the average: ' + fmt(L, 3), 'start', true);
    return [L < 1e-9 ? 'Eve sees I/2: nothing at all' : 'Eve still sees an arrow of length ' + fmt(L, 3), v.k === 0 ? 'Move the slider: the average stays in the centre for every direction. That is what “perfectly locked” means for a qubit. It costs two secret bits.' : v.k === 3 ? 'The qubit travels in the open.' : 'With one secret bit some directions happen to cancel (try ' + (v.k === 1 ? '|0⟩, at 0°' : '|+⟩, at 90°') + '), but ' + (v.k === 1 ? '|+⟩, at 90°,' : '|0⟩, at 0°,') + ' is not hidden at all.'];
  } });

K.fig('q03_swap', { h: 220, label: 'Entanglement swapping', s: [['k', 'Step', 0, 3, 1, 0]],
  draw(v, g) {
    const X = [70, 260, 350, 540], y = 100, nm = ['1', '2', '3', '4'], link = (a, b, c, lift = 0) => { let p = null; for (let i = 0; i <= 60; i++) { const t = i / 60, x = X[a] + (X[b] - X[a]) * t, q = [x, y - lift * Math.sin(PI * t) + 6 * Math.sin(t * PI * (b - a > 1 ? 24 : 10)) * Math.min(1, 8 * t, 8 * (1 - t))]; if (p) g.px.line(p[0], p[1], q[0], q[1], c, 2.5); p = q; } };
    g.px.rect(218, 62, 174, 76, SOFT, '', 0.5); g.px.text(70, 150, 'Alice', 'middle', true); g.px.text(305, 158, 'station', 'middle', true); g.px.text(540, 150, 'Bob', 'middle', true);
    if (v.k < 2) { link(0, 1, PURPLE); link(2, 3, PURPLE); } else link(0, 3, GREEN, 62); if (v.k === 1) { g.px.rect(236, 76, 138, 48, ORANGE, '', 0.35); g.px.text(305, 54, 'Bell measurement'); }
    if (v.k >= 2) g.px.text(305, 184, v.k === 2 ? 'result 1 0 → one phone call' : 'Bob applied Z', 'middle');
    X.forEach((x, i) => { const gone = v.k >= 2 && (i === 1 || i === 2); g.px.dot(x, y, 13, gone ? SOFT : BLUE); if (!gone) g.px.text(x, y + 34, 'qubit ' + nm[i], 'middle', false, 12); });
    return [['Two pairs: 1–2 and 3–4', 'The station measures qubits 2 and 3 together', 'Qubits 1 and 4 are now a Bell pair', 'Repaired: 1–4 is in Φ+'][v.k], ['Alice and Bob each share a pair with the station. Alice and Bob share nothing.', 'The same measurement as in teleportation: CNOT, H, read two bits. Here it teleports qubit 2 into qubit 4.', 'Qubits 1 and 4 never met and never sent each other anything. Which of the four Bell states they are in depends on the station’s result, here Φ−.', 'One Pauli on Bob’s side turns any of the four results into Φ+. Chain this and you have a repeater (Unit 6).'][v.k]];
  } });

const AA = [0, 45, 90], BB = [45, 90, 135];
K.fig('q03_e91', { h: 234, label: 'E91: three settings each', pick: [['a', 'Alice’s setting', AA.map(x => x + '°'), 0], ['b', 'Bob’s setting', BB.map(x => x + '°'), 0]], s: [['f', 'Share of pairs that Eve measures', 0, 100, 10, 0, pct]],
  draw(v, g) {
    [[130, 'Alice', AA, v.a, BLUE], [430, 'Bob', BB, v.b, PURPLE]].forEach(([cx, t, L, on, c]) => { const cy = 120, r = 82; ring(g, cx, cy, r, SOFT, 1.5); L.forEach((a, i) => { ray(g, cx, cy, r, a, i === on ? c : MUTED, i === on ? 4.5 : 2); const q = r + 18; g.px.text(cx + q * Math.sin(rad(a)), cy - q * Math.cos(rad(a)) + 4, a + '°', 'middle', i === on); }); g.px.text(cx - 50, cy + 30, t, 'middle', true); });
    const S = 2 * Math.SQRT2 * (1 - v.f / 100) + Math.SQRT2 * v.f / 100, use = (a, b) => (a === b ? 'key' : AA.indexOf(a) !== 1 && BB.indexOf(b) !== 1 ? 'Bell test' : 'not used');
    g.table(['Alice \\ Bob', ...BB.map(b => b + '°')], AA.map((a, i) => [a + '°', ...BB.map((b, j) => (i === v.a && j === v.b ? '<b>' + use(a, b) + '</b>' : use(a, b)))]));
    const a = AA[v.a], b = BB[v.b], E = Math.cos(rad(a - b)); return ['S = ' + fmt(S, 3) + (S > 2 ? ' > 2: nature still vouches for the pairs' : ' ≤ 2: stop, no key'), 'This pair of settings is for: ' + use(a, b) + '. For a clean Φ+ the average of the product is cos(' + a + '° − ' + b + '°) = ' + fmt(E, 3) + (a === b ? ', so the results always agree.' : '.') + ' Angles are on the Bloch sphere; filters for photons stand at half these angles. Eve is modelled as measuring both halves along one direction.'];
  } });

K.fig('q03_di', { h: 310, label: 'Key from a Bell test alone', s: [['q', 'Error rate (%)', 0, 12, 0.2, 2]],
  draw(v, g) {
    const S = q => 2 * Math.SQRT2 * (1 - 2 * q), chi = q => (S(q) > 2 ? h2((1 + Math.sqrt((S(q) / 2) ** 2 - 1)) / 2) : 1), di = q => Math.max(0, 1 - h2(q) - chi(q)), bb = q => Math.max(0, 1 - 2 * h2(q)), q = v.q / 100;
    g.axes({ x: [0, 0.13], y: [0, 1], xt: [0, 0.03, 0.06, 0.09, 0.12], yt: [0, 0.5, 1], xl: 'error rate Q', yl: 'secret bits per key round', pad: [46, 16, 46, 34] }); g.legend([['boxes trusted (BB84)', BLUE], ['boxes not trusted', ORANGE]], 14, 60);
    g.curve(bb, BLUE, 3); g.curve(di, ORANGE, 3); g.dot(q, bb(q), BLUE, 6); g.dot(q, di(q), ORANGE, 7);
    return ['S = ' + fmt(S(q), 3) + ', key rate without trust: ' + fmt(di(q), 3), 'Eve knows at most ' + fmt(chi(q), 3) + ' of each bit; repairing errors costs h(' + fmt(q, 3) + ') = ' + fmt(h2(q), 3) + '. The orange curve ends at 7.1% errors, the blue one at 11.0%. Giving up trust in the equipment costs rate and range.'];
  } });

/* ---------- Unit 5: counting information ---------- */
K.fig('q03_surprise', { h: 190, label: 'Surprise and its average', s: [['a', 'Weight of sun', 0, 8, 1, 4], ['b', 'Weight of cloud', 0, 8, 1, 2], ['c', 'Weight of rain', 0, 8, 1, 1], ['d', 'Weight of snow', 1, 8, 1, 1]],
  draw(v, g) {
    const w = [v.a, v.b, v.c, v.d], t = K.sum(w), p = w.map(x => x / t), I = p.map(x => (x > 0 ? -Math.log2(x) : 0)), H = K.sum(p.map((x, i) => x * I[i]));
    let q = w.filter(x => x > 0).sort((a, b) => a - b), c = 0; while (q.length > 1) { const s = q.shift() + q.shift(); c += s; q.push(s); q.sort((a, b) => a - b); }
    ['sun', 'cloud', 'rain', 'snow'].forEach((s, i) => { const y = 14 + i * 42; g.px.text(70, y + 19, s, 'end', true); g.px.rect(82, y, 380 * p[i], 28, BLUE, '', 0.6); g.px.text(90 + 380 * p[i], y + 19, pc(p[i]) + (p[i] > 0 ? ' · surprise ' + fmt(I[i], 2) + (I[i] === 1 ? ' bit' : ' bits') : ' · never happens'), 'start'); });
    return ['Average surprise: H = ' + fmt(H, 3) + ' bits', 'The best yes/no code for one day at a time needs ' + fmt(c / t, 3) + ' questions on average. It can never be below H. ' + (Math.abs(c / t - H) < 1e-9 ? 'Here it is equal, because every chance is a half, a quarter, an eighth …' : 'Coding many days together brings it as close to H as you like.')];
  } });

K.fig('q03_vn', { h: 270, label: 'The entropy of a mixture of two states', s: [['p', 'Chance of |0⟩ (%)', 0, 100, 5, 50, pct], ['t', 'Direction of the other state', 0, 180, 10, 90, deg]],
  draw(v, g) {
    const cx = 170, cy = 132, r = 100, p = v.p / 100, x = (1 - p) * Math.sin(rad(v.t)), z = p + (1 - p) * Math.cos(rad(v.t)), L = Math.min(1, Math.hypot(x, z)), S = h2((1 + L) / 2); disk(g, cx, cy, r); ray(g, cx, cy, r, 0, BLUE, 2.5); ray(g, cx, cy, r, v.t, PURPLE, 2.5); g.px.line(cx, cy - r, cx + r * Math.sin(rad(v.t)), cy - r * Math.cos(rad(v.t)), SOFT, 2, '4 4'); g.px.dot(cx + r * x, cy - r * z, 9, ORANGE);
    [['first state, |0⟩', BLUE, 60], ['second state', PURPLE, 88], ['the mixture', ORANGE, 116]].forEach(([t, c, y]) => { g.px.dot(350, y - 5, 6, c); g.px.text(364, y, t, 'start'); }); g.px.text(350, 160, 'arrow length r = ' + fmt(L, 3), 'start'); g.px.text(350, 184, 'eigenvalues ' + fmt((1 + L) / 2, 3) + ' and ' + fmt((1 - L) / 2, 3), 'start', true);
    return ['S = h(' + fmt((1 + L) / 2, 3) + ') = ' + fmt(S, 3) + ' bits', 'The coin that chose the state has ' + fmt(h2(p), 3) + (h2(p) === 1 ? ' bit' : ' bits') + ' of entropy. ' + (v.t === 180 ? 'The two states are opposite, so they can be told apart and S equals the coin.' : S < h2(p) - 1e-6 ? 'S is smaller, because the two states overlap and the coin cannot be read back from the qubit.' : 'There is nothing to choose here.')];
  } });

K.fig('q03_holevo', { h: 300, label: 'How many bits two states can carry', s: [['t', 'Angle between the two states as vectors', 0, 90, 5, 45, deg]],
  draw(v, g) {
    const chi = t => h2((1 + Math.cos(rad(t))) / 2), acc = t => 1 - h2((1 + Math.sin(rad(t))) / 2); g.axes({ x: [0, 90], y: [0, 1], xt: [0, 15, 30, 45, 60, 75, 90], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'angle between the states (degrees)', yl: 'bits per qubit', pad: [46, 16, 46, 34] }); g.legend([['Holevo limit χ', BLUE], ['best you can read from one qubit', ORANGE]], 14, 60);
    g.curve(chi, BLUE, 3); g.curve(acc, ORANGE, 3); g.dot(v.t, chi(v.t), BLUE, 7); g.dot(v.t, acc(v.t), ORANGE, 7);
    return ['χ = ' + fmt(chi(v.t), 3) + ' bits, readable: ' + fmt(acc(v.t), 3) + ' bits', v.t === 0 ? 'The two states are the same. Nothing can be read.' : v.t === 90 ? 'The two states are orthogonal. Both numbers are 1: an ordinary bit.' : 'Measuring qubits one by one gives the orange value. Long code words measured all together can come close to the blue one, never above it.'];
  } });

const CH = [['bit flip', p => [1, 1 - 2 * p, 0, 'The left–right axis is safe, because X leaves |+⟩ and |−⟩ alone.']], ['phase flip', p => [1 - 2 * p, 1, 0, 'The up–down axis is safe, because Z leaves |0⟩ and |1⟩ alone.']], ['depolarising', p => [1 - p, 1 - p, 0, 'With chance p the qubit is replaced by I/2. All directions shrink alike.']], ['amplitude damping', p => [Math.sqrt(1 - p), 1 - p, p, '|1⟩ falls to |0⟩ with chance p. The disk shrinks and moves up: this noise has a favourite state.']]];
K.fig('q03_kraus', { h: 260, label: 'What noise does to the Bloch disk', pick: [['c', 'Channel', CH.map(c => c[0]), 3]], s: [['p', 'Strength p', 0, 1, 0.05, 0.35], ['t', 'Input state, angle from |0⟩', 0, 360, 15, 120, deg]],
  draw(v, g) {
    const cx = 300, cy = 128, r = 98, [sx, sz, dz, say] = CH[v.c][1](v.p); disk(g, cx, cy, r); ring(g, cx, cy, r, ORANGE, 3, Math.max(sx, -1), sz, 0, dz); ray(g, cx, cy, r, v.t, BLUE, 2.5); const x = sx * Math.sin(rad(v.t)), z = dz + sz * Math.cos(rad(v.t)); g.px.dot(cx + r * x, cy - r * z, 8, ORANGE); g.px.text(470, 60, 'blue: before', 'start'); g.px.text(470, 84, 'orange: after', 'start', true); g.px.text(470, 124, 'length ' + fmt(Math.hypot(x, z), 3), 'start');
    return [CH[v.c][0] + ', p = ' + fmt(v.p), say + (v.c < 2 && v.p > 0.5 ? ' Beyond p = ½ the flip happens more often than not, so the picture is turned over and grows again.' : '')];
  } });

const STEP = [[1 / 3, 'entangled'], [Math.SQRT1_2, 'breaks a Bell inequality'], [0.78, 'one-way BB84 key'], [0.857, 'key without trusting the boxes']];
K.fig('q03_ladder', { h: 210, label: 'One noise level, several thresholds', s: [['p', 'Share p of perfect Φ+ in the mixture', 0, 1, 0.01, 0.6]],
  draw(v, g) {
    const X = p => 40 + 540 * p, C = Math.max(0, (3 * v.p - 1) / 2); g.px.rect(40, 150, 540, 16, SOFT); g.px.rect(40, 150, 540 * v.p, 16, ORANGE);
    STEP.forEach(([p, t], i) => { const y = 24 + (3 - i) * 30, on = v.p > p; g.px.line(X(p), y + 6, X(p), 150, on ? GREEN : MUTED, 2, on ? null : '4 4'); g.px.text(X(p) - 6, y + 10, (on ? '✓ ' : '') + t + ', p > ' + fmt(p, 3), 'end', on); }); [0, 0.25, 0.5, 0.75, 1].forEach(p => g.px.text(X(p), 186, fmt(p)));
    return [v.p <= 1 / 3 ? 'Not entangled: this state can be made by phone' : 'Entangled, concurrence ' + fmt(C, 3) + ', entanglement of formation ' + fmt(h2((1 + Math.sqrt(1 - C * C)) / 2), 3), 'F = (3p + 1)/4 = ' + fmt((3 * v.p + 1) / 4, 3) + ', error rate (1 − p)/2 = ' + pc((1 - v.p) / 2) + ', best S = 2√2 p = ' + fmt(2 * Math.SQRT2 * v.p, 3) + '. The state is p Φ+ + (1 − p) I/4.'];
  } });

/* ---------- Unit 6: distance, money, promises ---------- */
K.fig('q03_loss', { h: 330, label: 'Secret bits per use of the line, on a log scale', s: [['L', 'Kilometres of fibre', 10, 1000, 10, 300], ['n', 'Stations in the middle', 0, 4, 1, 1]],
  draw(v, g) {
    const lg = (L, n) => { const e = 10 ** (-0.02 * L / (n + 1)), k = e > 1e-9 ? -Math.log2(1 - e) : e / Math.LN2; return Math.log10(k); }, dir = L => Math.log10(0.5) - 0.02 * L;
    g.axes({ x: [0, 1000], y: [-20, 1], xt: [0, 200, 400, 600, 800, 1000], yt: [-20, -15, -10, -5, 0], xl: 'kilometres (0.2 dB per km)', yl: 'power of ten of the key rate per use', pad: [46, 16, 48, 34] }); g.legend([['limit with no station (PLOB)', BLUE], ['ideal single-photon BB84', MUTED]], 14, 60); g.legend([['limit with ' + v.n + (v.n === 1 ? ' station' : ' stations'), ORANGE]], 14, 462);
    g.curve(L => lg(Math.max(L, 2), 0), BLUE, 3); g.curve(dir, MUTED, 2, '4 4'); g.curve(L => lg(Math.max(L, 2), v.n), ORANGE, 3, v.n ? null : '7 5'); g.dot(v.L, lg(v.L, 0), BLUE, 6); g.dot(v.L, lg(v.L, v.n), ORANGE, 6);
    const t = 1 / (1e9 * 10 ** lg(v.L, 0)); return ['Without a station: ' + sci(10 ** lg(v.L, 0), 2) + ' bits per use. With ' + v.n + ': ' + sci(10 ** lg(v.L, v.n), 2), 'At a billion uses per second, the best possible direct line gives one secret bit every ' + K.dur(t * 1000) + '. A station halfway turns η into √η: on this scale the slope is halved. These are limits for ideal equipment, not rates of real devices.'];
  } });

K.anim('q03_wait', { h: 220, every: 120, label: 'Links that wait for each other', s: [['n', 'Links in the chain', 1, 6, 1, 3], ['p', 'Chance that a link succeeds in one try (%)', 10, 60, 5, 20, pct]],
  start: () => ({ up: [], A: [], B: [], ta: 0, tb: 0, flash: [] }),
  tick(s, v) {
    const p = v.p / 100; if (s.n !== v.n || s.p !== v.p) { Object.assign(s, { n: v.n, p: v.p, up: Array(v.n).fill(false), A: [], B: [], ta: 0, tb: 0 }); } if (s.up.every(Boolean)) s.up = Array(v.n).fill(false);
    s.ta++; s.up = s.up.map(u => u || Math.random() < p); if (s.up.every(Boolean)) { s.A.push(s.ta); s.ta = 0; } s.tb++; s.flash = Array.from({ length: v.n }, () => Math.random() < p); if (s.flash.every(Boolean)) { s.B.push(s.tb); s.tb = 0; } },
  draw(v, g, s) {
    const w = 540 / v.n, avg = a => (a.length ? fmt(K.sum(a) / a.length, 1) : '–'); let m = 0; const p = v.p / 100; for (let k = 1, c = 1; k <= v.n; k++) { c = c * (v.n - k + 1) / k; m += (k % 2 ? 1 : -1) * c / (1 - (1 - p) ** k); }
    [['with memories: a finished link waits', s.up, 52, GREEN], ['without memories: all at once or start again', s.flash, 138, ORANGE]].forEach(([t, L, y, c]) => { g.px.text(40, y - 20, t, 'start', true); for (let i = 0; i < v.n; i++) g.px.rect(46 + i * w, y - 5, w - 12, 10, (L || [])[i] && s.n === v.n ? c : SOFT, '', 0.9); for (let i = 0; i <= v.n; i++) g.px.dot(40 + i * w, y, 9, BLUE); });
    g.px.text(40, 194, 'average tries so far: ' + avg(s.A) + ' with memories, ' + avg(s.B) + ' without', 'start');
    return ['Expected tries: ' + fmt(m, 1) + ' with memories, ' + fmt(p ** -v.n, 0) + ' without', 'With memories the wait grows slowly with the number of links. Without them it multiplies by ' + fmt(1 / p, 1) + ' for every extra link. (Model: swaps always work and memories never forget.)'];
  } });

const PUR = F => { const q = (1 - F) / 3, s = F * F + 2 * F * q + 5 * q * q; return [(F * F + q * q) / s, s]; };
K.fig('q03_purify', { h: 320, w: 460, label: 'Two bad pairs become one better pair', s: [['F', 'Quality of the pairs you start with', 0.3, 0.95, 0.01, 0.7], ['n', 'Rounds', 0, 8, 1, 3]],
  draw(v, g) {
    g.axes({ x: [0.25, 1], y: [0.25, 1], xt: [0.25, 0.5, 0.75, 1], yt: [0.25, 0.5, 0.75, 1], xl: 'quality before', yl: 'quality after one round', zero: false }); g.line(0.25, 0.25, 1, 1, MUTED, 1.5, '4 4'); g.curve(F => PUR(F)[0], BLUE, 3); let F = v.F, c = 1; g.dot(F, F, ORANGE, 5);
    for (let i = 0; i < v.n; i++) { const [f, s] = PUR(F); g.line(F, F, F, f, ORANGE, 2); g.line(F, f, f, f, ORANGE, 2); c *= 2 / s; F = f; } g.dot(F, F, ORANGE, 7);
    return ['After ' + v.n + (v.n === 1 ? ' round' : ' rounds') + ': F = ' + fmt(F, 4), v.F > 0.5 ? 'Each round uses up two pairs and sometimes fails, so this cost about ' + fmt(c, 1) + ' starting pairs per final pair. The closer you get to 1, the less a round helps.' : 'At or below F = ½ the curve lies under the dashed line or on it: purification does not help. (Exactly ½ stays ½.)'];
  } });

K.fig('q03_money', { h: 300, label: 'Two banknotes from one', s: [['n', 'Qubits on the note', 1, 40, 1, 20]], pick: [['s', 'Forger', ['measures each qubit and copies the result', 'uses the best machine physics allows'], 0]],
  draw(v, g) {
    const q = v.s ? 0.75 : 0.625; g.axes({ x: [0, 40], y: [-9, 0], xt: [1, 10, 20, 30, 40], yt: [-9, -6, -3, 0], xl: 'qubits on the note', yl: 'power of ten of the chance that both notes pass', zero: false }); g.line(1, Math.log10(0.625), 40, 40 * Math.log10(0.625), v.s ? MUTED : ORANGE, v.s ? 2 : 3); g.line(1, Math.log10(0.75), 40, 40 * Math.log10(0.75), v.s ? ORANGE : MUTED, v.s ? 3 : 2); g.dot(v.n, v.n * Math.log10(q), BLUE, 7);
    return ['Both notes pass with chance ' + sci(q ** v.n, 2), v.s ? 'The best possible forger wins each qubit with chance 3/4 (proved by Molina, Vidick and Watrous in 2012). Still, (3/4)' + sup(v.n) + ' shrinks with every qubit.' : 'Right alphabet (chance ½): both copies pass. Wrong alphabet: each copy passes with chance ½, both with ¼. Together ½ + ½ · ¼ = 5/8 per qubit.'];
  } });

K.seq('q03_commit', { label: 'Bit commitment', w: 680, actors: [['a', 'Alice', 'client'], ['b', 'Bob', 'service']], scenes: [
  { t: 'Honest Alice', steps: [
    { at: 'a', msg: 'decides: my bit is 0', say: 'The plan: bit 0 means “I send + photons”, bit 1 means “I send × photons”.' }, { from: 'a', to: 'b', msg: 'photons with random bits in the + alphabet', say: 'This is the sealed envelope. Bob stores the photons.' },
    { at: 'b', msg: 'sees I/2, whatever her bit is', say: 'A random + photon and a random × photon have the same density matrix. Bob learns nothing. So far, good.' }, { from: 'a', to: 'b', msg: 'opens: bit 0, and the photon bits', say: 'Later she says which alphabet and which bits.' }, { at: 'b', msg: 'measures in +: all correct', say: 'Bob is convinced that she had chosen 0 from the start.' }] },
  { t: 'Alice cheats', steps: [
    { at: 'a', msg: 'decides nothing', say: 'She makes Bell pairs Φ+ instead.' }, { from: 'a', to: 'b', msg: 'one half of each pair', say: 'Bob again sees I/2. He cannot notice the difference, by the very property that protected her.' },
    { at: 'a', msg: 'now chooses: today it is 1', bad: 1, say: 'Months later she measures her halves in the alphabet she likes.' }, { from: 'a', to: 'b', msg: 'opens: bit 1, and her results', bad: 1, say: 'In Φ+ the results agree in both alphabets, so her list is always right.' }, { at: 'b', msg: 'measures in ×: all correct', bad: 1, say: 'The envelope was never sealed.' }] }] });

/* ---------- Unit 7: after Shor ---------- */
K.fig('q03_mosca', { h: 190, label: 'Is it already too late?', s: [['x', 'Years the data must stay secret', 0, 40, 1, 15], ['y', 'Years you need to change the systems', 0, 15, 1, 5], ['z', 'Years until a large enough quantum computer (nobody knows)', 1, 40, 1, 15]],
  draw(v, g) {
    const X = t => 30 + 560 * t / 56, late = v.x + v.y - v.z; g.px.rect(X(0), 30, X(v.y) - X(0), 30, PURPLE, '', 0.75); g.px.rect(X(v.y), 30, X(v.x) - X(0), 30, BLUE, '', 0.75); g.px.rect(X(0), 84, X(v.z) - X(0), 30, ORANGE, '', 0.75);
    if (late > 0) g.px.rect(X(v.z), 30, X(v.x + v.y) - X(v.z), 84, ORANGE, '', 0.16); for (let t = 0; t <= 50; t += 10) g.px.text(X(t), 136, t === 0 ? 'today' : '+' + t); g.legend([['changing', PURPLE], ['must stay secret', BLUE], ['machine arrives', ORANGE]], 168, 60);
    return [late > 0 ? 'Too late by ' + late + (late === 1 ? ' year' : ' years') : late === 0 ? 'Exactly at the limit' : 'In time, with ' + -late + (late === -1 ? ' year' : ' years') + ' to spare', 'The last message locked the old way is sent in year ' + v.y + ' and must hold until year ' + (v.x + v.y) + '. ' + (late > 0 ? 'Somebody who stores the traffic now can read it from year ' + v.z + ' on.' : 'No machine before that year, by your own guess.')];
  } });

const LQ = 97, LS = [23, 61, 8], LA = Array.from({ length: 8 }, (_, i) => [0, 1, 2].map(j => K.hash('A' + i + j, 9) % LQ));
K.fig('q03_lwe', { h: 290, label: 'A bit hidden behind noise', pick: [['b', 'Secret bit', ['0', '1'], 1]], s: [['e', 'Size of the noise: each error between −E and E', 0, 12, 1, 2], ['r', 'Random choice of rows', 1, 255, 1, 181]],
  draw(v, g) {
    const E = LA.map((_, i) => (v.e ? K.hash('e' + i, 21) % (2 * v.e + 1) - v.e : 0)), B = LA.map((a, i) => (((K.dot(a, LS) + E[i]) % LQ) + LQ) % LQ), rows = [...Array(8).keys()].filter(i => (v.r >> i) & 1);
    const a = [0, 1, 2].map(j => K.sum(rows.map(i => LA[i][j])) % LQ), c = (K.sum(rows.map(i => B[i])) + v.b * 48) % LQ, d = (((c - K.dot(a, LS)) % LQ) + LQ) % LQ, tot = K.sum(rows.map(i => E[i])), near1 = d > 24 && d < 73, got = near1 ? 1 : 0, cx = 150, cy = 142, r = 100;
    const P = (n, q) => [cx + q * Math.sin(2 * PI * n / LQ), cy - q * Math.cos(2 * PI * n / LQ)]; for (let n = 0; n < LQ; n++) { const [x, y] = P(n, r), one = n > 24 && n < 73; g.px.dot(x, y, 4, one ? PURPLE : BLUE); } const [x, y] = P(d, r); g.px.line(cx, cy, x, y, ORANGE, 3); g.px.dot(x, y, 9, ORANGE); g.px.text(cx, 22, '0', 'middle', true); g.px.text(cx, 272, '48', 'middle', true);
    [['blue half: read as 0', 60], ['purple half: read as 1', 84]].forEach(([t, q]) => g.px.text(310, q, t, 'start')); g.px.text(310, 124, 'rows added: ' + rows.length, 'start'); g.px.text(310, 148, 'locked: a = (' + a.join(', ') + '), c = ' + c, 'start'); g.px.text(310, 172, 'sum of the errors: ' + fmt(tot), 'start'); g.px.text(310, 196, 'c − a · s = ' + d + ' (mod 97)', 'start', true);
    return ['Reads ' + got + (got === v.b ? ': correct' : ': WRONG, too much noise'), v.e === 0 ? 'No noise: the needle points exactly at 0 or 48. But now Eve can find s from three rows with school algebra, so this is not a lock.' : 'The needle misses 0 or 48 by the sum of the errors. It stays on the right half as long as that sum is smaller than about a quarter of 97.'];
  } });

K.fig('q03_lattice', { h: 330, label: 'The same dots, two descriptions', pick: [['b', 'Arrows used for rounding', ['short, almost square', 'long, almost parallel'], 0]], s: [['x', 'Target, sideways', -4, 4, 0.1, 1.6], ['y', 'Target, upwards', -2, 2, 0.1, 0.9]],
  draw(v, g) {
    const B = [[[2, 0.4], [-0.3, 1.5]], [[7.1, 7.1], [9.1, 7.5]]][v.b], sc = 52, O = [310, 165], P = ([x, y]) => [O[0] + sc * x, O[1] - sc * y], t = [v.x, v.y], G = [[2, 0.4], [-0.3, 1.5]], solve = (M, q) => { const D = M[0][0] * M[1][1] - M[1][0] * M[0][1]; return [(q[0] * M[1][1] - q[1] * M[1][0]) / D, (M[0][0] * q[1] - M[0][1] * q[0]) / D]; }, mix = (M, c) => [c[0] * M[0][0] + c[1] * M[1][0], c[0] * M[0][1] + c[1] * M[1][1]];
    let best = null; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const q = mix(G, [i, j]), [x, y] = P(q); if (x > 6 && x < 614 && y > 6 && y < 324) g.px.dot(x, y, 4, MUTED); const d = Math.hypot(q[0] - t[0], q[1] - t[1]); if (!best || d < best[1]) best = [q, d]; }
    const u = mix(B, solve(B, t).map(Math.round)), d = Math.hypot(u[0] - t[0], u[1] - t[1]), inside = ([x, y]) => x > 8 && x < 612 && y > 8 && y < 322, [tx, ty] = P(t); if (v.b === 0) B.forEach(b => g.px.arrow(...O, ...P(b), BLUE, 3)); else B.forEach(b => { const k = Math.min(1, 2.9 / b[1]); g.px.line(...O, ...P([b[0] * k, b[1] * k]), BLUE, 3); });
    if (inside(P(u))) { g.px.line(tx, ty, ...P(u), ORANGE, 2.5, '5 4'); g.px.dot(...P(u), 9, ORANGE); } g.px.dot(tx, ty, 7, PURPLE, 'target'); const ok = d < best[1] + 1e-9;
    return [ok ? 'Found the nearest dot, at distance ' + fmt(d) : 'Missed: landed ' + fmt(d) + ' away, the nearest dot is ' + fmt(best[1]) + ' away', v.b ? 'The long arrows make exactly the same dots, but rounding with them can throw you far off' + (inside(P(u)) ? '.' : ', here right out of the picture.') + ' This is the public description.' : 'With short, almost square arrows, rounding each coordinate lands on the nearest dot or next to it. This is the private description.'];
  } });

K.fig('q03_lamport', { h: 210, label: 'A one-time signature', s: [['a', 'First signed message (0 to 255)', 0, 255, 1, 178], ['b', 'Second signed message', 0, 255, 1, 178]],
  draw(v, g) {
    const A = v.a.toString(2).padStart(8, '0'), B = v.b.toString(2).padStart(8, '0'), same = v.a === v.b; let n = 0;
    [0, 1].forEach(r => g.px.text(84, 92 + r * 56, 'secret for ' + r, 'end')); for (let i = 0; i < 8; i++) { const x = 100 + i * 62; g.px.text(x + 24, 26, A[i], 'middle', true, 16); g.px.text(x + 24, 50, B[i], 'middle', true, 16); [0, 1].forEach(r => { const o1 = +A[i] === r, o2 = +B[i] === r; g.px.rect(x, 68 + r * 56, 48, 40, o1 || o2 ? ORANGE : SOFT, '', o1 || o2 ? 0.6 : 0.7); g.px.text(x + 24, 93 + r * 56, o1 || o2 ? 'open' : 'shut', 'middle', o1 || o2, 12); }); if (A[i] !== B[i]) n++; }
    g.px.text(84, 26, 'message 1', 'end'); g.px.text(84, 50, 'message 2', 'end'); g.px.text(100, 200, 'each box holds the secret number whose hash is published', 'start');
    return [same ? 'One message signed: nobody can sign another one' : 'Anybody can now sign ' + 2 ** n + ' different messages', same ? 'To sign any other message, a forger needs at least one shut box, and that means inverting the hash.' : 'In ' + n + (n === 1 ? ' place' : ' places') + ' both boxes are open, so the forger may choose 0 or 1 there freely: 2' + sup(n) + ' = ' + 2 ** n + '. One key, one signature.'];
  } });

const SIZE = [['Key exchange: bytes sent by both sides together', [['X25519 (broken by Shor)', 64, MUTED], ['ML-KEM-512', 1568, BLUE], ['ML-KEM-768', 2272, BLUE], ['ML-KEM-1024', 3136, BLUE], ['X25519 + ML-KEM-768', 2336, GREEN]]], ['Signature: public key + one signature, in bytes', [['ECDSA P-256 (broken by Shor)', 128, MUTED], ['FN-DSA-512 (Falcon)', 1563, BLUE], ['ML-DSA-44', 3732, BLUE], ['ML-DSA-65', 5261, BLUE], ['SLH-DSA-128s', 7888, PURPLE]]]];
K.fig('q03_sizes', { h: 230, label: 'What the new algorithms cost in bytes', pick: [['k', 'Compare', SIZE.map(s => s[0]), 0]],
  draw(v, g) {
    const L = SIZE[v.k][1], m = Math.max(...L.map(x => x[1])); L.forEach(([t, n, c], i) => { const y = 12 + i * 43; g.px.text(214, y + 19, t, 'end'); g.px.rect(224, y, 320 * n / m, 28, c, '', 0.75); g.px.text(232 + 320 * n / m, y + 19, fmt(n), 'start', true); });
    return [v.k ? 'Signatures grow most' : 'A post-quantum handshake costs about two kilobytes', v.k ? 'A website certificate chain carries several keys and signatures, so this is the harder half of the move. The hash-based one is the biggest, and rests on the most modest assumption.' : 'Two network packets instead of one. Mixed with the old exchange, an attacker has to break both.'];
  } });

K.decide('q03_choose', { start: 'a', at: {
  a: { q: 'Do the two ends already share a long random secret that nobody else has?', o: [['Yes', 'b'], ['No', 'c']] },
  b: { q: 'Is there at least as much of it as there is data, and will each bit be used once?', o: [['Yes', 'pad'], ['No', 'aes']] },
  c: { q: 'Is there a dedicated fibre or a line of sight between the two ends?', o: [['No, they meet on the internet', 'pqc'], ['Yes', 'd']] },
  d: { q: 'Is the distance under a few hundred kilometres, or do you trust the stations in between?', o: [['Yes', 'e'], ['No', 'pqc']] },
  e: { q: 'Would it be a disaster if a mathematical breakthrough opened the recorded traffic decades later?', o: [['Yes', 'both'], ['No', 'pqc']] },
  pad: { a: 'One-time pad with a one-time tag', why: 'Proved safe against any computer. The whole cost is moving and guarding the key.' }, aes: { a: 'AES-256 in an authenticated mode, such as GCM', why: 'A short key protects a lot of data. Grover’s algorithm does not change that in practice.' },
  pqc: { a: 'Post-quantum key exchange, mixed with a classical one', why: 'Works over any network and in software: ML-KEM together with X25519, signatures for identity, then AES.' }, both: { a: 'Post-quantum cryptography first, QKD as an extra layer', why: 'Combine both keys so that an attacker needs to break both. Do not rely on QKD alone: it still needs authentication, trusted hardware and a reserve plan for when the line is cut.' } } });

K.design('q03_plan', { title: 'Protect a hospital group for 30 years', brief: '<p>Five hospitals in one city and a research partner 900 km away exchange scans and genome data. Patient records must stay secret for 30 years. Today everything runs over TLS with elliptic-curve key exchange and RSA certificates, plus nightly backups sent to a cloud store. Budget exists for either a QKD link between two of the sites or a software programme over two years. What do you do, and in which order?</p>', minutes: 40, phases: [
  { t: 'Name the threat', min: 5, ask: 'Who attacks, what do they hold, and which of your protections fail against a future quantum computer?', look: ['Somebody may be recording traffic today', 'Key exchange is urgent, because it can be broken backwards in time', 'Signatures must be safe only until the day they are checked', 'AES-256 backups are fine if the keys were not sent with RSA or elliptic curves'], model: '<p>The data must hold 30 years and the change takes about 2, so with Mosca’s rule we are late unless no large machine exists for 32 years. Nobody can promise that. What falls: the elliptic-curve key exchange (recorded today, opened later) and RSA keys used to wrap backup keys. What bends but holds: AES and SHA-2. What is not urgent in the same way: certificates, since a signature forged in 2045 does not open a session from today.</p>' },
  { t: 'Make the list', min: 5, ask: 'What do you need to know about your own systems before you change anything?', look: ['Every place where keys are exchanged or wrapped', 'Who controls each end: own servers, medical devices, suppliers, cloud', 'How long each kind of data must stay secret', 'Which devices cannot be updated'], model: '<p>An inventory with one row per connection: protocol, library version, key exchange, certificate type, data lifetime, owner, can it be updated. Old scanners with fixed firmware are the usual surprise. They go behind a gateway that speaks the new protocol for them.</p>' },
  { t: 'Choose the cryptography', min: 8, ask: 'Which algorithms, in which mode, and why mixed?', look: ['X25519 mixed with ML-KEM-768 for key exchange', 'AES-256-GCM for data', 'ML-DSA for signatures when the certificate system is ready', 'The mixed mode protects against a mistake in the new maths'], model: '<p>TLS 1.3 with the mixed key exchange X25519 + ML-KEM-768 costs about 2.3 kB more per connection, which nobody will notice next to a scan. The session key depends on both parts, so it holds as long as one of them holds. Backups: new random AES-256 keys, wrapped with ML-KEM. Old backups: lock them again, and accept that copies somebody took earlier cannot be called back.</p>' },
  { t: 'Judge the QKD offer', min: 10, ask: 'What would the QKD link add between two of the sites, and what not?', look: ['It protects one link, not the five-site network or the partner at 900 km', 'It needs authentication, so it does not remove the need for signatures or pre-shared keys', 'It falls back to nothing when the fibre is cut or disturbed', 'Security authorities advise post-quantum cryptography first', '900 km would need trusted stations or a research-grade setup'], model: '<p>Between two city sites with their own fibre, QKD would work: 20 km at 0.2 dB/km loses only 4 dB. But it covers one of many connections, its security depends on the boxes as built, and every site between the city and the partner would have to be trusted. I would spend the money on the software programme first. If money remains, add QKD as a second, independent key on the one link, mixed in and never alone.</p>' },
  { t: 'Order of work', min: 7, ask: 'Give the sequence for the two years, with one number you would watch.', look: ['Outside links that carry long-lived data first', 'Then backups, then internal links, then certificates', 'Watch the share of connections that really use the mixed exchange', 'A way back if something breaks, and a switch to change algorithms'], model: '<p>Quarter 1: inventory, and switch on the mixed exchange where the software already supports it. Quarters 2–3: partner link and backups. Year 2: internal links, gateways for old devices, then certificates. I watch the share of connections that negotiate the mixed exchange, per system; anything stuck below 100% has an owner and a date. Every system keeps the choice of algorithm in its settings, because this will not be the last change.</p>' }] });

K.seq('q03_node', { label: 'A key carried over a middle station', w: 680, actors: [['a', 'Alice', 'client'], ['s', 'Station', 'service'], ['b', 'Bob', 'client']], scenes: [
  { t: 'How it works', steps: [
    { from: 'a', to: 's', msg: 'quantum key K1 = 1011', say: 'Alice and the station make a key over the first half of the way.' }, { from: 'b', to: 's', msg: 'quantum key K2 = 0110', say: 'Bob and the station make another key over the second half. Both lines are short, so both are fast.' },
    { at: 's', msg: 'computes K1 ⊕ K2 = 1101', say: 'XOR, bit by bit: equal bits give 0, different bits give 1.' }, { from: 's', to: 'b', msg: 'says aloud: 1101', say: 'This is K1 locked with the one-time key K2. Eve may hear it.' }, { at: 'b', msg: '1101 ⊕ 0110 = 1011', say: 'Bob removes K2 and holds K1. Alice and Bob share a key.' }] },
  { t: 'The weak point', steps: [
    { at: 's', msg: 'holds K1 = 1011 in its memory', bad: 1, say: 'The station has to know K1 for a moment. Physics protects the lines, not the room.' }, { from: 's', to: 'b', msg: 'says aloud: 1101', say: 'Everything looks as it should.' }, { at: 's', msg: 'sells K1', bad: 1, say: 'Nobody sees an error. That is why it is called a trusted node: you have no choice but to trust it.' }] }] });

K.fig('q03_twin', { h: 210, label: 'Two dim flashes meet in the middle', pick: [['a', 'Alice’s bit', ['0: phase 0°', '1: phase 180°'], 0], ['b', 'Bob’s bit', ['0: phase 0°', '1: phase 180°'], 1]], s: [['d', 'Drift between the two lasers (degrees)', 0, 90, 5, 0]],
  draw(v, g) {
    const fa = v.a * 180, fb = v.b * 180 + v.d, same = Math.cos((fa - fb) * PI / 360) ** 2, want = v.a === v.b ? same : 1 - same;
    [[90, fa, 'Alice', BLUE], [220, fb, 'Bob', PURPLE]].forEach(([x, f, t, c]) => { g.px.text(x, 24, t, 'middle', true); g.px.dot(x, 100, 54, SOFT); g.px.arrow(x, 100, x + 46 * Math.cos(f * PI / 180), 100 - 46 * Math.sin(f * PI / 180), c, 4); g.px.text(x, 186, fmt(((f % 360) + 360) % 360) + '°', 'middle'); });
    [['detector “same”', same, GREEN, 52], ['detector “different”', 1 - same, ORANGE, 122]].forEach(([t, q, c, y]) => { g.px.text(330, y - 8, t, 'start'); g.px.rect(330, y, 200, 24, SOFT, '', 0.9); if (q > 0.002) g.px.rect(330, y, 200 * q, 24, c, '', 0.85); g.px.text(540, y + 17, pc(q), 'start', true); });
    return [v.a === v.b ? 'Equal bits: “same” should click' : 'Different bits: “different” should click', 'If a photon arrives, the right detector clicks with chance ' + pc(want) + '. A drift of ' + v.d + '° costs an error rate of sin²(' + fmt(v.d / 2) + '°) = ' + pc(1 - want) + '. The station learns whether the bits are equal, and never what they are.'];
  } });
}
