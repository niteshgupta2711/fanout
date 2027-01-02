{
const { fmt, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const PI = Math.PI, r2 = Math.SQRT1_2, rad = d => d * PI / 180, deg = x => x + '°', pc = (x, d = 1) => fmt(100 * x + 1e-9, d) + '%';
const z = x => (Math.abs(x) < 1e-9 ? 0 : x);

/* ---------- a tiny simulator: a state is a list of 2^n complex numbers [re, im]; wire 0 is the top wire and the left symbol ---------- */
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], n2 = p => p[0] * p[0] + p[1] * p[1];
const e = a => [Math.cos(a), Math.sin(a)], R = m => m.map(x => (Array.isArray(x) ? x : [x, 0]));
const U = { I: R([1, 0, 0, 1]), X: R([0, 1, 1, 0]), Y: R([0, [0, -1], [0, 1], 0]), Z: R([1, 0, 0, -1]), H: R([r2, r2, r2, -r2]), S: R([1, 0, 0, [0, 1]]), 'S†': R([1, 0, 0, [0, -1]]), T: R([1, 0, 0, e(PI / 4)]), 'T†': R([1, 0, 0, e(-PI / 4)]), V: R([[.5, .5], [.5, -.5], [.5, -.5], [.5, .5]]), 'V†': R([[.5, -.5], [.5, .5], [.5, .5], [.5, -.5]]) };
// 'CX01' = X on wire 1 controlled by wire 0; 'SW01' swaps; objects { c, g, q, U, lab } are allowed too
const parse = s => { if (typeof s !== 'string') return { c: [], ...s }; const m = s.match(/^(C*)(SW|M|[A-Z]†?)(\d+)$/), d = [...m[3]].map(Number); return { c: d.slice(0, m[1].length), g: m[2], q: d.slice(m[1].length) }; };
const bit = (i, q, n) => (i >> (n - 1 - q)) & 1;
const apply = (st, n, gate) => {
  const G = parse(gate), out = st.slice(), ok = i => G.c.every(c => bit(i, c, n)); if (G.g === 'M') return out;
  if (G.g === 'SW') { const [a, b] = G.q; for (let i = 0; i < st.length; i++) if (ok(i) && bit(i, a, n) !== bit(i, b, n)) out[i] = st[i ^ (1 << (n - 1 - a)) ^ (1 << (n - 1 - b))]; return out; }
  const M = G.U || U[G.g], w = 1 << (n - 1 - G.q[0]);
  for (let i = 0; i < st.length; i++) if (!(i & w) && ok(i)) { out[i] = add(mul(M[0], st[i]), mul(M[1], st[i | w])); out[i | w] = add(mul(M[2], st[i]), mul(M[3], st[i | w])); }
  return out;
};
const ket = (i, n) => i.toString(2).padStart(n, '0'), basis = s => Array.from({ length: 1 << s.length }, (_, i) => [i === parseInt(s, 2) ? 1 : 0, 0]);
const run = (st, n, cols) => cols.reduce((s, c) => c.reduce((t, g) => apply(t, n, g), s), st);
// plain-text form of a state, with a common root pulled out when all sizes agree
const show = (st, n) => {
  const on = st.map((a, i) => [a, i]).filter(([a]) => n2(a) > 1e-9), k = on.length, same = on.every(([a]) => Math.abs(n2(a) * k - 1) < 1e-6), ph = ([x, y]) => { const s = Math.sqrt(k); return [[1, 0, ''], [-1, 0, '−'], [0, 1, 'i'], [0, -1, '−i']].find(t => Math.abs(x * s - t[0]) < 1e-6 && Math.abs(y * s - t[1]) < 1e-6); };
  if (same && on.every(([a]) => ph(a))) { const t = on.map(([a, i], j) => { const p = ph(a)[2]; return (j ? (p[0] === '−' ? ' − ' : ' + ') : p[0] === '−' ? '−' : '') + p.replace('−', '') + '|' + ket(i, n) + '⟩'; }).join(''); return k === 1 ? t : '(' + t + ')/' + ({ 4: '2', 16: '4' }[k] || '√' + k); }
  return on.map(([a, i], j) => { const im = Math.abs(a[1]) > 1e-6, s = im ? '(' + fmt(a[0], 3) + (a[1] < 0 ? ' − ' : ' + ') + fmt(Math.abs(a[1]), 3) + 'i)' : fmt(Math.abs(a[0]), 3); return (j ? (!im && a[0] < 0 ? ' − ' : ' + ') : !im && a[0] < 0 ? '−' : '') + s + '|' + ket(i, n) + '⟩'; }).join('');
};

/* ---------- drawing ---------- */
const box = (g, x, y, t, c, w = 30) => { g.px.rect(x - w / 2, y - 15, w, 30, 'var(--paper)'); g.px.rect(x - w / 2, y - 15, w, 30, c, '', 0.28); g.px.text(x, y + 5, t, 'middle', true, t.length > 2 ? 11 : 14); };
const ring = (g, x, y, r, c, t = 1.5) => { let p = null; for (let i = 0; i <= 40; i++) { const a = 2 * PI * i / 40, q = [x + r * Math.cos(a), y - r * Math.sin(a)]; if (p) g.px.line(p[0], p[1], q[0], q[1], c, t); p = q; } };
const gate = (g, x, Y, G, c) => {
  const all = [...G.c, ...G.q].map(Y); if (all.length > 1) g.px.line(x, Math.min(...all), x, Math.max(...all), c, 2.5);
  G.c.forEach(q => g.px.dot(x, Y(q), 6, c));
  if (G.g === 'SW') G.q.forEach(q => { const y = Y(q); g.px.line(x - 7, y - 7, x + 7, y + 7, c, 3); g.px.line(x - 7, y + 7, x + 7, y - 7, c, 3); });
  else if (G.g === 'X' && G.c.length) { const y = Y(G.q[0]); g.px.dot(x, y, 12, 'var(--paper)'); ring(g, x, y, 11, c, 2.5); g.px.line(x - 11, y, x + 11, y, c, 2.5); g.px.line(x, y - 11, x, y + 11, c, 2.5); }
  else if (G.g === 'Z' && G.c.length) g.px.dot(x, Y(G.q[0]), 6, c);
  else if (G.g === 'M') { const y = Y(G.q[0]); g.px.rect(x - 16, y - 15, 32, 30, 'var(--paper)'); g.px.rect(x - 16, y - 15, 32, 30, c, '', 0.28); let p = null; for (let i = 0; i <= 12; i++) { const a = PI * i / 12, q = [x + 10 * Math.cos(a), y + 6 - 10 * Math.sin(a)]; if (p) g.px.line(p[0], p[1], q[0], q[1], c, 2); p = q; } g.px.line(x, y + 6, x + 8, y - 9, c, 2); }
  else box(g, x, Y(G.q[0]), G.lab || G.g, c, (G.lab || '').length > 2 ? 40 : 30);
};
// wires plus gates; `at` columns are done, the last done one is orange
const wires = (g, n, cols, o = {}) => {
  const x0 = o.x0 ?? 64, cw = o.cw ?? Math.min(66, (600 - x0) / cols.length), y0 = o.y0 ?? 26, dy = o.dy ?? 42, Y = q => y0 + q * dy, end = x0 + cw * cols.length + 8;
  for (let q = 0; q < n; q++) { g.px.line(x0 - 8, Y(q), end, Y(q), 'var(--axis)', 1.6); if (o.names) g.px.text(x0 - 14, Y(q) + 5, o.names[q], 'end', true); }
  cols.forEach((col, i) => col.forEach(s => gate(g, x0 + cw * (i + .5), Y, parse(s), o.at == null ? BLUE : i === o.at - 1 ? ORANGE : i < o.at ? BLUE : MUTED)));
  return { x0, cw, Y, end };
};
// one clock per basis state: length of the hand = size of the amplitude, direction = phase (right is +, left is −, up is i)
const dials = (g, st, n, y, o = {}) => { const N = st.length, W = (o.w || 620), sp = Math.min(130, W / N), x0 = (o.x || 0) + (W - sp * N) / 2, r = o.r || 24; st.forEach((a, i) => { const x = x0 + sp * (i + .5), m = Math.sqrt(n2(a)); g.px.dot(x, y, r, SOFT); if (m > 1e-4) { if (m * r > 5) g.px.arrow(x, y, x + r * a[0], y - r * a[1], ORANGE, 3.5); else g.px.dot(x, y, 3, ORANGE); } g.px.text(x, y + r + 17, '|' + ket(i, n) + '⟩', 'middle', true); g.px.text(x, y + r + 33, m < 1e-4 ? '0%' : pc(m * m), 'middle'); }); };
// stepper: K.fig with a step slider, optional choice of circuit
const circ = (name, o) => {
  const sc = o.scenes, max = Math.max(...sc.map(s => s.cols.length)), dy = o.dy || 42, H = 26 + (o.n - 1) * dy + 140;
  K.fig(name, { h: H, label: o.label, s: [['t', 'Steps done', 0, max, 1, 0]], pick: sc.length > 1 ? [['k', o.ask || 'Circuit', sc.map(s => s.t)]] : [],
    draw(v, g) {
      const s = sc[v.k || 0], at = Math.min(v.t, s.cols.length), st = run(s.st || basis(s.init), o.n, s.cols.slice(0, at));
      wires(g, o.n, s.cols, { at, dy, names: s.names || [...s.init].map(b => '|' + b + '⟩') }); dials(g, st, o.n, 26 + (o.n - 1) * dy + 70, { r: o.n < 3 ? 31 : 27 });
      return [show(st, o.n), (at ? '' : 'Start. ') + (s.say[at] || '') + (v.t > at ? ' (This circuit is finished.)' : '')];
    } });
};
const chance = (g, x, y, w, p, color, label) => { g.px.text(x, y - 7, label, 'start'); g.px.rect(x, y, w, 20, SOFT, '', 0.8); if (p > 0.002) g.px.rect(x, y, w * p, 20, color, pc(p)); g.px.text(x + w + 8, y + 15, pc(p), 'start', true); };
window.Q2 = { PI, r2, rad, deg, pc, z, mul, add, n2, e, R, U, parse, apply, run, basis, ket, show, box, ring, gate, wires, dials, circ, chance, bit };

/* ---------- Unit 1: bits you can undo ---------- */
const bits = ['0', '1'], F = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) };
K.fig('q02_tt', { h: 210, label: 'A gate with two inputs and its truth table', pick: [['g', 'Gate', Object.keys(F)], ['a', 'Input a', bits], ['b', 'Input b', bits]],
  draw(v, g) {
    const t = Object.keys(F)[v.g], out = F[t](v.a, v.b), col = b => (b ? ORANGE : MUTED);
    g.px.line(70, 75, 160, 75, col(v.a), 4); g.px.line(70, 125, 160, 125, col(v.b), 4); g.px.line(240, 100, 310, 100, col(out), 4); g.px.rect(160, 55, 80, 90, BLUE, '', 0.25); g.px.text(200, 105, t, 'middle', true, 16);
    g.px.text(54, 80, 'a = ' + v.a, 'end', true); g.px.text(54, 130, 'b = ' + v.b, 'end', true); g.px.text(318, 105, 'out = ' + out, 'start', true);
    ['a', 'b', 'out'].forEach((h, j) => g.px.text(440 + j * 56, 30, h, 'middle', true));
    for (let i = 0; i < 4; i++) { const a = i >> 1, b = i & 1, y = 44 + i * 38, on = a === v.a && b === v.b; if (on) g.px.rect(410, y, 172, 34, ORANGE, '', 0.22); [a, b, F[t](a, b)].forEach((x, j) => g.px.text(440 + j * 56, y + 22, String(x), 'middle', on || j === 2, 15)); }
    return [v.a + ' ' + t + ' ' + v.b + ' = ' + out, { AND: '1 only when both are 1.', OR: '1 when at least one is 1.', XOR: '1 when the two differ.', NAND: 'AND, then flipped: 0 only when both are 1.', NOR: 'OR, then flipped: 1 only when both are 0.' }[t]];
  } });

const NET = { 'NOT a': [['p', 300, 100, 'a', 'a']], 'a AND b': [['p', 220, 100, 'a', 'b'], ['q', 400, 100, 'p', 'p']], 'a OR b': [['p', 220, 55, 'a', 'a'], ['q', 220, 145, 'b', 'b'], ['r', 400, 100, 'p', 'q']], 'a XOR b': [['p', 190, 100, 'a', 'b'], ['q', 330, 50, 'a', 'p'], ['r', 330, 150, 'p', 'b'], ['s', 470, 100, 'q', 'r']] };
K.fig('q02_nand', { h: 200, label: 'Other gates built from NAND gates only', pick: [['w', 'Build', Object.keys(NET), 3], ['a', 'Input a', bits, 1], ['b', 'Input b', bits]],
  draw(v, g) {
    const t = Object.keys(NET)[v.w], net = NET[t], pos = { a: [70, 40], b: [70, 160] }, val = { a: v.a, b: v.b }, col = b => (b ? ORANGE : MUTED);
    net.forEach(([id, x, y, p, q]) => { val[id] = F.NAND(val[p], val[q]); pos[id] = [x + 34, y]; });
    net.forEach(([id, x, y, p, q]) => [[p, -10], [q, 10]].forEach(([s, d]) => g.px.line(pos[s][0], pos[s][1], x - 34, y + d, col(val[s]), 3)));
    for (const s of t === 'NOT a' ? ['a'] : ['a', 'b']) { g.px.text(60, pos[s][1] + 5, s + ' = ' + val[s], 'end', true); }
    net.forEach(([id, x, y]) => { g.px.rect(x - 34, y - 20, 68, 40, 'var(--paper)'); g.px.rect(x - 34, y - 20, 68, 40, BLUE, '', 0.28); g.px.text(x, y + 5, 'NAND', 'middle', true); });
    const [id, x, y] = net[net.length - 1]; g.px.line(x + 34, y, x + 70, y, col(val[id]), 4); g.px.text(x + 78, y + 5, 'out = ' + val[id], 'start', true);
    return [t + ' = ' + val[id] + ', from ' + net.length + (net.length > 1 ? ' NAND gates' : ' NAND gate'), t === 'NOT a' ? 'Feed the same bit into both inputs: a NAND a is 1 only when a is 0.' : 'Thick orange lines carry a 1, grey lines a 0. Follow one input through by hand, then change it.'];
  } });

const MAP = { AND: [i => +(i === 3), ['0', '1']], XOR: [i => (i >> 1) ^ (i & 1), ['0', '1']], 'Reset both to 0': [() => 0, ['00']], CNOT: [i => (i & 2 ? i ^ 1 : i), null], SWAP: [i => ((i & 1) << 1) | (i >> 1), null] };
K.fig('q02_undo', { h: 230, w: 520, label: 'Where each input goes', pick: [['g', 'Operation', Object.keys(MAP)]],
  draw(v, g) {
    const t = Object.keys(MAP)[v.g], [f, o] = MAP[t], outs = o || ['00', '01', '10', '11'], yo = j => 115 + (j - (outs.length - 1) / 2) * 50, hit = outs.map(() => 0); g.px.text(130, 18, 'input'); g.px.text(390, 18, 'output');
    for (let i = 0; i < 4; i++) hit[f(i)]++;
    for (let i = 0; i < 4; i++) { const y = 40 + i * 50; g.px.text(118, y + 5, ket(i, 2), 'end', true, 16); g.px.arrow(132, y, 372, yo(f(i)), hit[f(i)] > 1 ? ORANGE : BLUE, 3); }
    outs.forEach((s, j) => g.px.text(386, yo(j) + 5, s, 'start', true, 16));
    const m = Math.max(...hit); return [m === 1 ? 'Can be undone' : 'Cannot be undone', m === 1 ? 'Every output has exactly one arrow coming in, so you can walk back.' : m + ' different inputs land on the same output. From the output alone nobody can say which one it was.'];
  } });

const REC = [['Toffoli', ['a', 'b', 'c'], 'CCX012', 'The third bit flips only when the first two are both 1.'], ['Toffoli as NOT', [1, 1, 'c'], 'CCX012', 'Hold both controls at 1 and the gate always flips c.'], ['Toffoli as AND', ['a', 'b', 0], 'CCX012', 'Start the target at 0 and it ends as a AND b.'], ['Toffoli as NAND', ['a', 'b', 1], 'CCX012', 'Start the target at 1 and it ends as NOT (a AND b). With NAND you can build anything.'], ['Toffoli as fan-out', [1, 'b', 0], 'CCX012', 'One control held at 1, target at 0: the value of b now sits on two wires.'], ['Fredkin', ['a', 'b', 'c'], 'CSW012', 'If a is 1, the other two change places. The number of 1s never changes.'], ['Fredkin as AND', ['a', 'b', 0], 'CSW012', 'The bottom wire ends as a AND b. The middle wire ends as (NOT a) AND b.'], ['Fredkin as fan-out and NOT', ['a', 0, 1], 'CSW012', 'The middle wire ends as a, the bottom wire as NOT a.']];
K.fig('q02_rev', { h: 200, w: 560, label: 'Three-bit gates that can be undone', pick: [['r', 'Use', REC.map(r => r[0])], ['a', 'a', bits, 1], ['b', 'b', bits, 1], ['c', 'c', bits]],
  draw(v, g) {
    const [t, ins, G, why] = REC[v.r], x = ins.map(s => (typeof s === 'number' ? s : v[s])), i = parseInt(x.join(''), 2), st = apply(basis(x.join('')), 3, G), out = ket(st.findIndex(a => a[0] > .5), 3);
    const w = wires(g, 3, [[G]], { x0: 210, cw: 120, y0: 40, dy: 56, at: 1 });
    ins.forEach((s, q) => { g.px.text(190, w.Y(q) + 5, (typeof s === 'number' ? 'fixed ' : s + ' = ') + x[q], 'end', true, 15); g.px.text(w.end + 10, w.Y(q) + 5, out[q], 'start', true, 18); if (+out[q] !== x[q]) g.px.text(w.end + 32, w.Y(q) + 5, 'changed', 'start'); });
    return [x.join('') + ' → ' + out, why + (ins.includes('c') ? '' : ' (The choices for fixed wires do nothing here.)')];
  } });

const GC = [['CCX013'], ['CCX324'], ['CCX013']];
K.fig('q02_garbage', { h: 270, label: 'Compute, use, and clean up', s: [['t', 'Steps done', 0, 3, 1, 0]], pick: [['a', 'a', bits, 1], ['b', 'b', bits, 1], ['c', 'c', bits, 1]],
  draw(v, g) {
    const nm = ['a', 'b', 'c', 'work', 'result'], x = [v.a, v.b, v.c, 0, 0].join(''); let st = basis(x); const val = [x];
    const w = wires(g, 5, GC, { x0: 110, cw: 130, y0: 34, dy: 50, at: v.t, names: nm });
    for (let i = 0; i < v.t; i++) { st = run(st, 5, [GC[i]]); val.push(ket(st.findIndex(a => a[0] > .5), 5)); }
    val.forEach((s, i) => [...s].forEach((b, q) => g.px.text(w.x0 + w.cw * i + (i ? 12 : 10), w.Y(q) - 6, b, 'middle', true, 15)));
    return ['work = ' + val[v.t][3] + ', result = ' + val[v.t][4], ['Two spare bits start at 0.', 'The work bit now holds a AND b.', 'The result bit holds (work AND c), which is a AND b AND c. The work bit is dirty if a and b are 1.', 'The first step again. It undoes itself, so the work bit is 0 whatever the inputs were, and only the result is new.'][v.t]];
  } });

K.fig('q02_landauer', { label: 'Smallest heat for erasing bits', s: [['T', 'Temperature', 1, 400, 1, 300, x => x + ' K'], ['n', 'Bits erased', 0, 30, 1, 21, x => '10^' + x]],
  draw(v, g) {
    const E = 1.380649e-23 * v.T * Math.LN2, tot = E * 10 ** v.n, h = tot / (1e-3 * 9.81), ex = x => { const p = Math.floor(Math.log10(x)); return fmt(x / 10 ** p, 2) + ' × 10<sup>' + String(p).replace('-', '−') + '</sup>'; };
    g.table(['', 'joules'], [['one bit, k T ln 2', ex(E)], ['10<sup>' + v.n + '</sup> bits', tot >= 0.01 && tot < 1e4 ? fmt(tot, 3) : ex(tot)]]);
    return [tot >= 0.01 && tot < 1e4 ? fmt(tot, 2) + ' J' : ex(tot) + ' J', 'The same energy lifts one gram by ' + (h > 0.01 && h < 1e5 ? fmt(h, 2) : ex(h)) + ' m. This is a floor set by physics, far below what today’s chips use.'];
  } });

const moves = (s, k) => { if (!k) return [s + 1]; const h = 2 ** (k - 1), a = moves(s, k - 1); return [...a, ...moves(s + h, k - 1), ...a.slice().reverse()]; };
const peb = k => ({ k, i: 0, on: new Set(), m: moves(0, k), top: 0 });
K.anim('q02_pebble', { h: 150, every: 260, label: 'Saving and removing snapshots of a long computation', s: [['k', 'Levels', 1, 4, 1, 3]], start: v => peb(v.k),
  tick(s, v) { if (s.k !== v.k) Object.assign(s, peb(v.k)); if (s.i >= s.m.length) return; const p = s.m[s.i++]; if (p > 1 && !s.on.has(p - 1)) s.bad = 1; s.on.has(p) ? s.on.delete(p) : s.on.add(p); s.top = Math.max(s.top, s.on.size); },
  draw(v, g, s) {
    if (s.k !== v.k) Object.assign(s, peb(v.k)); const N = 2 ** v.k, sp = Math.min(60, 580 / (N + 1)), x0 = 310 - sp * N / 2, last = s.i ? s.m[s.i - 1] : -1;
    for (let p = 0; p <= N; p++) { const x = x0 + sp * p; if (p) g.px.line(x - sp + 11, 70, x - 11, 70, MUTED, 2); const on = !p || s.on.has(p); g.px.dot(x, 70, 11, !p ? MUTED : on ? ORANGE : SOFT); if (p === last) ring(g, x, 70, 15, BLUE, 2.5); g.px.text(x, 106, String(p), 'middle', on); }
    g.px.text(310, 24, 'orange: a saved snapshot of step number p', 'middle');
    return [s.i + ' of ' + s.m.length + ' moves, ' + s.on.size + ' snapshots now, at most ' + s.top, s.i >= s.m.length ? 'Done: only the last snapshot is left. ' + N + ' steps cost 3^' + v.k + ' = ' + 3 ** v.k + ' moves but only ' + (v.k + 1) + ' places to store snapshots.' : 'A snapshot can be made or removed only when the one just before it is there. Press Run.'];
  } });

/* ---------- Unit 2: many qubits ---------- */
K.fig('q02_pair', { h: 250, label: 'Two independent photons as areas in a square', s: [['a', 'Angle of photon 1', 0, 90, 5, 30, deg], ['b', 'Angle of photon 2', 0, 90, 5, 45, deg]],
  draw(v, g) {
    const p = Math.cos(rad(v.a)) ** 2, q = Math.cos(rad(v.b)) ** 2, x = 60, y = 30, L = 190, c = [BLUE, GREEN, PURPLE, ORANGE], P = [p * q, p * (1 - q), (1 - p) * q, (1 - p) * (1 - q)];
    [[x, y, L * p, L * q], [x, y + L * q, L * p, L * (1 - q)], [x + L * p, y, L * (1 - p), L * q], [x + L * p, y + L * q, L * (1 - p), L * (1 - q)]].forEach((r, i) => { g.px.rect(...r, c[i], pc(P[i]), 0.5); if (r[2] > 26 && r[3] > 18) g.px.text(r[0] + r[2] / 2, r[1] + r[3] / 2 + 5, ket(i, 2), 'middle', true); });
    g.px.text(x + L / 2, 20, 'photon 1: 0 on the left, 1 on the right'); g.px.text(x + L / 2, 242, 'photon 2: 0 on top, 1 below');
    P.forEach((r, i) => chance(g, 340, 42 + i * 52, 170, r, c[i], 'answer ' + ket(i, 2)));
    return [pc(p) + ' × ' + pc(q) + ' = ' + pc(P[0], 2) + ' for 00', 'Independent photons: each of the four areas is a width times a height. Nothing photon 1 does changes the split of photon 2.'];
  } });

K.fig('q02_kron', { h: 250, label: 'Tensor product of two columns', s: [['a', 'Angle of the first column', 0, 180, 15, 30, deg], ['b', 'Angle of the second column', 0, 180, 15, 120, deg]], pick: [['i', 'Look at entry', ['00', '01', '10', '11'], 1]],
  draw(v, g) {
    const u = [Math.cos(rad(v.a)), Math.sin(rad(v.a))].map(z), w = [Math.cos(rad(v.b)), Math.sin(rad(v.b))].map(z), i = v.i >> 1, j = v.i & 1, W = []; for (const p of u) for (const q of w) W.push([p * q]);
    const cell = (m, x, y, on) => g.cells(m, x, y, 54, { d: 3, color: () => BLUE, op: (q, r) => (on.includes(r) ? 0.5 : 0.1) });
    g.px.text(86, 52, 'first', 'middle', true); cell(u.map(x => [x]), 60, 66, [i]); g.px.text(140, 126, '⊗', 'middle', true, 20); g.px.text(192, 52, 'second', 'middle', true); cell(w.map(x => [x]), 166, 66, [j]); g.px.text(252, 126, '=', 'middle', true, 20); cell(W, 290, 14, [v.i]);
    W.forEach((_, k) => g.px.text(354, 46 + k * 54, '|' + ket(k, 2) + '⟩ = first[' + (k >> 1) + '] × second[' + (k & 1) + ']', 'start', k === v.i, 12));
    return [fmt(u[i], 3) + ' × ' + fmt(w[j], 3) + ' = ' + fmt(W[v.i][0], 3), 'The left symbol picks the entry of the first column, the right symbol picks the entry of the second.'];
  } });

const NM = ['I', 'X', 'Z', 'H'];
K.fig('q02_block', { h: 250, w: 560, label: 'Tensor product of two matrices', pick: [['a', 'Gate on the first qubit', NM, 3], ['b', 'Gate on the second qubit', NM]],
  draw(v, g) {
    const A = U[NM[v.a]].map(x => x[0]), B = U[NM[v.b]].map(x => x[0]), M = [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => A[(r >> 1) * 2 + (c >> 1)] * B[(r & 1) * 2 + (c & 1)]));
    for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) g.px.rect(244 + j * 104, 32 + i * 104, 103, 103, A[i * 2 + j] ? ORANGE : SOFT, '', A[i * 2 + j] ? 0.22 : 0.3);
    g.cells(M, 246, 34, 52, { d: 3, color: q => (q ? BLUE : SOFT), op: q => (q ? 0.28 : 0.1) }); ['00', '01', '10', '11'].forEach((s, k) => { g.px.text(236, 64 + k * 52, s, 'end'); g.px.text(270 + k * 52, 24, s); });
    wires(g, 2, [[NM[v.a] + '0', NM[v.b] + '1']], { x0: 56, cw: 90, y0: 96, dy: 74, names: ['q1', 'q2'] });
    return [NM[v.a] + ' ⊗ ' + NM[v.b], 'Four blocks. Each block is the second matrix, multiplied by one entry of the first. Rows and columns are numbered 00, 01, 10, 11.'];
  } });

K.fig('q02_stride', { h: 190, label: 'Which amplitudes a one-qubit gate mixes', pick: [['q', 'The gate acts on', ['qubit 1 (left symbol)', 'qubit 2 (middle)', 'qubit 3 (right symbol)']]],
  draw(v, g) {
    const w = 4 >> v.q, X = i => 46 + i * 75, c = [BLUE, ORANGE, GREEN, PURPLE]; let k = 0;
    for (let i = 0; i < 8; i++) if (!(i & w)) { const a = X(i), b = X(i | w), h = 16 + 17 * (v.q === 0 ? i : v.q === 1 ? (i & 1) : 1), C = c[k++]; g.px.line(a, 128, a, 112 - h, C, 3); g.px.line(a, 112 - h, b, 112 - h, C, 3); g.px.line(b, 112 - h, b, 128, C, 3); }
    for (let i = 0; i < 8; i++) { g.px.rect(X(i) - 27, 126, 54, 34, 'var(--paper)'); g.px.rect(X(i) - 27, 126, 54, 34, BLUE, '', 0.18); g.px.text(X(i), 148, ket(i, 3), 'middle', true, 15); g.px.text(X(i), 178, 'place ' + i); }
    return ['Partners are ' + w + (w > 1 ? ' places' : ' place') + ' apart', 'The gate never looks at the other symbols. It takes each pair that differs only in this symbol and mixes the two with the same small 2×2 matrix. Four pairs, four small jobs.'];
  } });

const PS = [['|0⟩ ⊗ |+⟩', [r2, r2, 0, 0]], ['(|00⟩ + |11⟩)/√2', [r2, 0, 0, r2]], ['(|00⟩ + |01⟩ + |10⟩)/√3', [1, 1, 1, 0].map(x => x / Math.sqrt(3))], ['0.6|00⟩ + 0.8|11⟩', [.6, 0, 0, .8]], ['(|00⟩ + |01⟩ + |10⟩ + |11⟩)/2', [.5, .5, .5, .5]]];
K.fig('q02_partial', { h: 236, label: 'Looking at one qubit of a pair', pick: [['s', 'State', PS.map(s => s[0]), 2], ['q', 'Look at', ['qubit 1', 'qubit 2']], ['o', 'Answer seen', bits]],
  draw(v, g) {
    const a = PS[v.s][1], keep = i => bit(i, v.q, 2) === v.o, p = a.reduce((t, x, i) => t + (keep(i) ? x * x : 0), 0), b = a.map((x, i) => (keep(i) && p > 1e-9 ? x / Math.sqrt(p) : 0));
    const bars = (x0, t, arr, hi) => { g.px.text(x0 + 110, 18, t, 'middle', true); g.px.line(x0, 190, x0 + 220, 190, 'var(--axis)'); arr.forEach((x, i) => { const h = 130 * x * x; g.px.rect(x0 + 10 + i * 54, 190 - h, 40, h, hi(i) ? ORANGE : SOFT, pc(x * x)); g.px.text(x0 + 30 + i * 54, 182 - h, pc(x * x), 'middle', hi(i) && x !== 0); g.px.text(x0 + 30 + i * 54, 208, '|' + ket(i, 2) + '⟩', 'middle', true); }); };
    bars(30, 'chances before', a, keep); g.px.arrow(274, 120, 332, 120, MUTED, 3); if (p > 1e-9) bars(356, 'after seeing ' + v.o, b, keep); else g.px.text(466, 110, 'this never happens');
    return ['Chance of this answer: ' + pc(p), p > 1e-9 ? 'Strike out the parts that disagree (grey), then stretch the rest back to total chance 1 by dividing the amplitudes by √' + fmt(p, 3) + '.' : 'Every part with this answer has amplitude 0.'];
  } });

const JS = [['independent: 30° and 60°', [Math.cos(rad(30)) * Math.cos(rad(60)), Math.cos(rad(30)) * Math.sin(rad(60)), Math.sin(rad(30)) * Math.cos(rad(60)), Math.sin(rad(30)) * Math.sin(rad(60))]], ['Φ+ = (|00⟩ + |11⟩)/√2', [r2, 0, 0, r2]], ['Ψ− = (|01⟩ − |10⟩)/√2', [0, r2, -r2, 0]], ['0.6|00⟩ + 0.8|11⟩', [.6, 0, 0, .8]]];
const joint = (s, a, b) => { const A = [[Math.cos(rad(a)), Math.sin(rad(a))], [-Math.sin(rad(a)), Math.cos(rad(a))]], B = [[Math.cos(rad(b)), Math.sin(rad(b))], [-Math.sin(rad(b)), Math.cos(rad(b))]]; return [0, 1].map(i => [0, 1].map(j => { let t = 0; for (let k = 0; k < 4; k++) t += s[k] * A[i][k >> 1] * B[j][k & 1]; return t * t; })); };
Object.assign(window.Q2, { JS, joint });
K.fig('q02_joint', { h: 236, label: 'Asking each photon of a pair its own question', s: [['a', 'Filter angle for photon 1', 0, 180, 5, 0, deg], ['b', 'Filter angle for photon 2', 0, 180, 5, 0, deg]], pick: [['s', 'Pair', JS.map(s => s[0])]],
  draw(v, g) {
    const P = joint(JS[v.s][1], v.a, v.b), S = 72, x = 150, y = 46; g.cells(P, x, y, S, { text: q => pc(q), op: q => 0.08 + 0.6 * q, color: (q, i, j) => (i === j ? BLUE : PURPLE) });
    g.px.text(x + S - 2, 16, 'photon 2', 'middle', true); g.px.text(x + S / 2, 36, '0'); g.px.text(x + 1.5 * S, 36, '1'); g.px.text(60, y + S + 4, 'photon 1', 'middle', true); g.px.text(x - 14, y + S / 2 + 4, '0', 'end'); g.px.text(x - 14, y + 1.5 * S + 4, '1', 'end');
    const p0 = P[0][0] + P[0][1], q0 = P[0][0] + P[1][0], same = P[0][0] + P[1][1]; g.px.text(x + 2 * S + 8, y + S / 2 + 4, 'row: ' + pc(p0), 'start'); g.px.text(x + 2 * S + 8, y + 1.5 * S + 4, 'row: ' + pc(1 - p0), 'start');
    g.px.text(x + S / 2, y + 2 * S + 18, pc(q0)); g.px.text(x + 1.5 * S, y + 2 * S + 18, pc(1 - q0)); chance(g, 400, 80, 140, same, BLUE, 'same answer'); chance(g, 400, 140, 140, p0 > 1e-6 ? P[0][0] / p0 : 0, GREEN, p0 > 1e-6 ? 'photon 2 gives 0, once 1 gave 0' : 'photon 1 never gives 0 here');
    return ['Same answer: ' + pc(same), Math.abs(P[0][0] - p0 * q0) < 1e-6 ? 'Each cell equals its row total times its column total: for these questions the two answers are independent.' : 'The cells are not row total times column total: one answer tells you something about the other.'];
  } });

K.fig('q02_mem', { label: 'Memory for a full list of amplitudes', s: [['n', 'Qubits', 1, 60, 1, 30]],
  draw(v, g) { const N = 2 ** v.n; g.table(['', ''], [['amplitudes', K.big(N)], ['at 16 bytes each', K.bytes(16 * N)], ['real numbers left after fixing length and global phase', v.n < 30 ? fmt(2 * N - 2) : K.big(2 * N)], ['classical bits you can store and read back', v.n + (v.n > 1 ? ' bits' : ' bit')]]); return [K.bytes(16 * N), v.n < 30 ? 'Still fits in the memory of an ordinary laptop.' : v.n < 37 ? 'Somewhere around here a laptop gives up. Every extra qubit doubles the list.' : v.n < 50 ? 'Now you need a large cluster, and only for the list itself.' : 'Beyond any single memory ever built. Smarter methods exist for special circuits, but not this list.']; } });

K.fig('q02_rac', { h: 260, label: 'Best chance to read back a message stored in qubits', s: [['n', 'Qubits used', 1, 6, 1, 2], ['m', 'Message bits', 1, 10, 1, 4]],
  draw(v, g) {
    const f = m => Math.min(1, 2 ** (v.n - m)); g.axes({ x: [0, 11], y: [0, 1.05], xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [0, .25, .5, .75, 1], xl: 'message length in bits', yl: 'best possible chance to get the whole message right' });
    for (let m = 1; m <= 10; m++) g.bar(m, f(m), m === v.m ? ORANGE : BLUE, 0.6, pc(f(m), 2));
    return [v.m + (v.m > 1 ? ' bits' : ' bit') + ' in ' + v.n + (v.n > 1 ? ' qubits' : ' qubit') + ': at most ' + pc(f(v.m), 2), v.m <= v.n ? 'It fits. Use one basis state per message.' : 'The same number you get by storing ' + v.n + (v.n > 1 ? ' bits' : ' bit') + ' and guessing the other ' + (v.m - v.n) + '. The 2^n amplitudes do not help here.'];
  } });
}
