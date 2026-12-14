// Shared globals for the content files, plus the interactive figures.
window.R = String.raw;
window.COURSE = [];
window.VIZ = {};
{
const NS = 'http://www.w3.org/2000/svg';
const E = (t, a, p) => { const n = document.createElementNS(NS, t); if (a) for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
const set = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };
const H = (t, cls, html, p) => { const n = document.createElement(t); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (p) p.appendChild(n); return n; };
const G = x => { let r = Math.round(x * 100) / 100; if (Object.is(r, -0)) r = 0; return String(r); };
const F = x => G(x).replace('-', '−');
const tex = (el, s) => {
  if (window.katex) { try { window.katex.render(s, el, { throwOnError: false }); return; } catch (e) { /* fall through */ } }
  el.textContent = s.replace(/\\(begin|end)\{[a-z]+\}/g, '').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, '');
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function board(host, r) {
  const svg = E('svg', { viewBox: `${-r} ${-r} ${2 * r} ${2 * r}`, class: 'vz', role: 'img' });
  host.appendChild(svg);
  const g = E('g', { transform: 'scale(1,-1)' }, svg);
  for (let i = -r; i <= r; i++) {
    E('line', { x1: i, y1: -r, x2: i, y2: r, class: i ? 'gl' : 'ax' }, g);
    E('line', { x1: -r, y1: i, x2: r, y2: i, class: i ? 'gl' : 'ax' }, g);
  }
  const tk = E('g', {}, svg);
  for (let i = -r + 1; i < r; i++) {
    if (!i || i % 2) continue;
    E('text', { x: i, y: 0.62, 'text-anchor': 'middle' }, tk).textContent = F(i);
    E('text', { x: -0.22, y: -i + 0.15, 'text-anchor': 'end' }, tk).textContent = F(i);
  }
  const lay = E('g', {}, g);
  const top = E('g', { class: 'lb' }, svg);
  const pt = ev => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, -q.y];
  };
  return { svg, lay, top, pt, r };
}
const snap = (p, r) => p.map(v => clamp(Math.round(v * 2) / 2, -r + 0.5, r - 0.5));

function handle(B, cls, label, onMove) {
  const h = E('g', { class: 'hd ' + cls, tabindex: 0, role: 'slider', 'aria-label': label + ': drag, or use the arrow keys' }, B.lay);
  E('circle', { r: 0.62, class: 'hit' }, h);
  E('circle', { r: 0.22, class: 'knob' }, h);
  h.pos = [0, 0];
  h.at = (x, y) => { h.pos = [x, y]; h.setAttribute('transform', `translate(${x},${y})`); };
  h.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    h.classList.add('drag');
    const mv = e => onMove(snap(B.pt(e), B.r));
    const up = () => { h.classList.remove('drag'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
  h.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[ev.key];
    if (!d) return;
    ev.preventDefault();
    onMove(snap([h.pos[0] + d[0], h.pos[1] + d[1]], B.r));
  });
  return h;
}

function arrow(lay, cls) {
  const l = E('line', { class: cls }, lay);
  const hd = E('polygon', { class: cls + 'f' }, lay);
  return (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const vis = L < 1e-6 ? 'hidden' : 'visible';
    l.setAttribute('visibility', vis); hd.setAttribute('visibility', vis);
    if (L < 1e-6) return;
    const s = Math.min(0.45, L * 0.45), ux = dx / L, uy = dy / L, bx = b[0] - ux * s, by = b[1] - uy * s, w = s * 0.55;
    set(l, { x1: a[0], y1: a[1], x2: bx, y2: by });
    hd.setAttribute('points', `${b[0]},${b[1]} ${bx - uy * w},${by + ux * w} ${bx + uy * w},${by - ux * w}`);
  };
}
function label(B, txt) {
  const t = E('text', { 'text-anchor': 'middle' }, B.top); t.textContent = txt;
  return (x, y) => set(t, { x: x, y: -y });
}
function presets(side, list, apply) {
  const box = H('div', 'pre', null, side);
  list.forEach(p => { const b = H('button', 'ghost', null, box); b.type = 'button'; b.textContent = p[0]; b.addEventListener('click', () => apply(p[1])); });
}

/* Line through a point: r(t) = p + t v */
VIZ.line2d = (host) => {
  const B = board(host, 6);
  let p = [-3, -1], v = [2, 1], t = 1.5;
  const full = E('line', { class: 'ln' }, B.lay);
  const seg = E('line', { class: 'seg' }, B.lay);
  const av = arrow(B.lay, 'v1');
  const dot = E('circle', { r: 0.2, class: 'rt' }, B.lay);
  const hp = handle(B, 'h0', 'Start point P', q => { p = q; draw(); });
  const hv = handle(B, 'h1', 'Tip of the direction arrow v', q => { v = [q[0] - p[0], q[1] - p[1]]; draw(); });
  const lP = label(B, 'P'), lV = label(B, 'p + v'), lR = label(B, 'r(t)');
  const side = H('div', 'vzr', '<label class="sl">t = <span class="tv"></span><input type="range" min="-3" max="3" step="0.1" value="1.5" aria-label="Value of t"></label><div class="m"></div><p class="d"></p><p class="note"></p>', host);
  const rng = side.querySelector('input'), tv = side.querySelector('.tv'), m = side.querySelector('.m'), d = side.querySelector('.d'), note = side.querySelector('.note');
  rng.addEventListener('input', () => { t = +rng.value; draw(); });
  function draw() {
    hp.at(p[0], p[1]); hv.at(p[0] + v[0], p[1] + v[1]);
    tv.textContent = F(t);
    const L = Math.hypot(v[0], v[1]);
    lP(p[0] - 0.45, p[1] - 0.6);
    if (L < 1e-9) {
      full.setAttribute('visibility', 'hidden'); seg.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); av(p, p);
      lV(-99, -99); lR(-99, -99);
      tex(m, R`\mathbf v = \mathbf 0`);
      d.textContent = 'A zero direction does not point anywhere, so it cannot make a line. Drag the orange knob away from P.';
      note.textContent = '';
      return;
    }
    full.setAttribute('visibility', 'visible'); seg.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible');
    const k = 30 / L;
    set(full, { x1: p[0] - k * v[0], y1: p[1] - k * v[1], x2: p[0] + k * v[0], y2: p[1] + k * v[1] });
    set(seg, { x1: p[0], y1: p[1], x2: p[0] + v[0], y2: p[1] + v[1] });
    av(p, [p[0] + v[0], p[1] + v[1]]);
    const r = [p[0] + t * v[0], p[1] + t * v[1]];
    set(dot, { cx: r[0], cy: r[1] });
    lV(p[0] + v[0] + 0.2, p[1] + v[1] + 0.45); lR(r[0] + 0.1, r[1] - 0.6);
    tex(m, R`\mathbf r(${G(t)}) = (${G(p[0])},\,${G(p[1])}) + ${G(t)}\,\langle ${G(v[0])},\,${G(v[1])}\rangle = (${G(r[0])},\,${G(r[1])})`);
    d.textContent = `Distance walked from P = |t| × ‖v‖ = ${F(Math.abs(t))} × ${F(L)} = ${F(Math.abs(t) * L)}`;
    note.textContent = t < 0 ? 'Negative t: you are walking backwards from P.' : (t <= 1 ? 'Between 0 and 1: you are on the segment from P to p + v (the thick part).' : 'Past t = 1: you have walked beyond the tip of v.');
  }
  draw();
};

/* Columns of a 2x2 matrix, the parallelogram they span, and its determinant */
VIZ.det2d = (host, o = {}) => {
  const B = board(host, 5);
  let a = (o.a || [3, 1]).slice(), b = (o.b || [1, 2]).slice();
  E('polygon', { class: 'us', points: '0,0 1,0 1,1 0,1' }, B.lay);
  const pg = E('polygon', { class: 'pg' }, B.lay);
  const aa = arrow(B.lay, 'v1'), ab = arrow(B.lay, 'v2');
  const ha = handle(B, 'h1', 'Column 1 (orange arrow)', q => { a = q; draw(); });
  const hb = handle(B, 'h2', 'Column 2 (purple arrow)', q => { b = q; draw(); });
  const la = label(B, 'col 1'), lb = label(B, 'col 2');
  const side = H('div', 'vzr', '<div class="m mA"></div><div class="m mD"></div><p class="big"></p><p class="ori"></p>', host);
  presets(side, [['Stretch', [[2, 0], [0, 1.5]]], ['Shear', [[1, 0], [1, 1]]], ['Rotate 90°', [[0, 1], [-1, 0]]], ['Mirror', [[0, 1], [1, 0]]], ['Flatten', [[2, 1], [4, 2]]]], v => { a = v[0].slice(); b = v[1].slice(); draw(); });
  const mA = side.querySelector('.mA'), mD = side.querySelector('.mD'), big = side.querySelector('.big'), ori = side.querySelector('.ori');
  function draw() {
    ha.at(a[0], a[1]); hb.at(b[0], b[1]);
    const D = a[0] * b[1] - b[0] * a[1];
    pg.setAttribute('points', `0,0 ${a[0]},${a[1]} ${a[0] + b[0]},${a[1] + b[1]} ${b[0]},${b[1]}`);
    pg.setAttribute('class', 'pg' + (Math.abs(D) < 1e-9 ? ' flat' : D < 0 ? ' neg' : ''));
    aa([0, 0], a); ab([0, 0], b);
    la(a[0] + (a[0] >= 0 ? 0.55 : -0.55), a[1] + 0.35); lb(b[0] + (b[0] >= 0 ? 0.55 : -0.55), b[1] + 0.35);
    tex(mA, R`A = \begin{bmatrix} ${G(a[0])} & ${G(b[0])} \\ ${G(a[1])} & ${G(b[1])} \end{bmatrix}`);
    tex(mD, R`\det A = (${G(a[0])})(${G(b[1])}) - (${G(b[0])})(${G(a[1])}) = ${G(D)}`);
    big.textContent = `Area of the shaded shape = |det A| = ${F(Math.abs(D))}. The grey unit square has area 1.`;
    ori.textContent = Math.abs(D) < 1e-9
      ? 'det = 0: both arrows lie on one line, so the square is squashed flat. This matrix is singular: nothing can undo it.'
      : D > 0 ? 'det > 0: turning from column 1 to column 2 goes counter-clockwise, the same way as from the x-axis to the y-axis. Orientation is kept.'
        : 'det < 0: turning from column 1 to column 2 goes clockwise. The picture is mirrored (shown in red), but the area is still |det|.';
  }
  draw();
};

/* Two equations in two unknowns as two lines */
VIZ.lines2x2 = (host, o = {}) => {
  const B = board(host, 6);
  let q = (o.q || [1, 2, 5, 3, 5, 13]).slice();
  const l1 = E('line', { class: 'L1' }, B.lay), l2 = E('line', { class: 'L2' }, B.lay);
  const dot = E('circle', { r: 0.2, class: 'ix' }, B.lay);
  const row = (i, col) => `<div class="eq"><span class="sw" style="background:var(${col})"></span><input type="number" step="0.5" data-k="${3 * i}" aria-label="Equation ${i + 1}, coefficient of x"> x + <input type="number" step="0.5" data-k="${3 * i + 1}" aria-label="Equation ${i + 1}, coefficient of y"> y = <input type="number" step="0.5" data-k="${3 * i + 2}" aria-label="Equation ${i + 1}, right-hand side"></div>`;
  const side = H('div', 'vzr', row(0, '--blue') + row(1, '--or') + '<div class="m"></div><p class="big"></p><p class="why"></p>', host);
  const ins = [...side.querySelectorAll('input')];
  const m = side.querySelector('.m'), big = side.querySelector('.big'), why = side.querySelector('.why');
  presets(side, [['One crossing', [1, 2, 5, 3, 5, 13]], ['Parallel', [1, 2, 4, 2, 4, 3]], ['Same line', [1, 2, 4, 2, 4, 8]], ['Crossing at (2, −1)', [1, 1, 1, 1, -1, 3]]], v => { q = v.slice(); fill(); draw(); });
  const fill = () => ins.forEach(n => { n.value = q[+n.dataset.k]; });
  ins.forEach(n => n.addEventListener('input', () => { const v = parseFloat(n.value); q[+n.dataset.k] = isNaN(v) ? 0 : v; draw(); }));
  function place(el, a, b, c) {
    const r = B.r + 1;
    if (Math.abs(b) > 1e-9) { set(el, { x1: -r, y1: (c + a * r) / b, x2: r, y2: (c - a * r) / b, visibility: 'visible' }); }
    else if (Math.abs(a) > 1e-9) { set(el, { x1: c / a, y1: -r, x2: c / a, y2: r, visibility: 'visible' }); }
    else el.setAttribute('visibility', 'hidden');
  }
  function draw() {
    const [a1, b1, c1, a2, b2, c2] = q;
    place(l1, a1, b1, c1); place(l2, a2, b2, c2);
    tex(m, R`\left[\begin{array}{cc|c} ${G(a1)} & ${G(b1)} & ${G(c1)} \\ ${G(a2)} & ${G(b2)} & ${G(c2)} \end{array}\right] \qquad \det A = ${G(a1 * b2 - a2 * b1)}`);
    const D = a1 * b2 - a2 * b1;
    if (Math.abs(D) > 1e-9) {
      const x = (c1 * b2 - c2 * b1) / D, y = (a1 * c2 - a2 * c1) / D;
      set(dot, { cx: x, cy: y, visibility: Math.abs(x) < B.r && Math.abs(y) < B.r ? 'visible' : 'hidden' });
      big.textContent = `Exactly one solution: (x, y) = (${F(x)}, ${F(y)})`;
      why.textContent = 'det ≠ 0, so the lines cross once and the coefficient matrix is invertible.';
      return;
    }
    dot.setAttribute('visibility', 'hidden');
    const z1 = Math.abs(a1) < 1e-9 && Math.abs(b1) < 1e-9, z2 = Math.abs(a2) < 1e-9 && Math.abs(b2) < 1e-9;
    if (z1 || z2) {
      const bad = (z1 && Math.abs(c1) > 1e-9) || (z2 && Math.abs(c2) > 1e-9);
      big.textContent = bad ? 'No solution' : (z1 && z2 ? 'Every (x, y) is a solution' : 'Infinitely many solutions');
      why.textContent = bad ? 'A row with zero coefficients reads 0 = c with c ≠ 0: a contradiction. It is not a line at all.' : 'A row with zero coefficients and zero on the right reads 0 = 0: always true, so it adds no information.';
      return;
    }
    const k = Math.abs(a1) > 1e-9 ? a2 / a1 : b2 / b1;
    const same = Math.abs(c2 - k * c1) < 1e-9;
    big.textContent = same ? 'Infinitely many solutions' : 'No solution';
    why.textContent = same
      ? `det = 0 and equation 2 is ${F(k)} × equation 1, right-hand side included: it is the same line twice. The matrix is singular.`
      : `det = 0: the left sides are multiples (×${F(k)}) but the right sides are not, so the lines are parallel and never meet. The matrix is singular.`;
  }
  fill(); draw();
};

/* Affine map T(u) = A u + b acting on the unit square and the letter F */
VIZ.affine = (host, o = {}) => {
  const B = board(host, 6);
  let m = (o.m || [2, 1, 1, 1, 1, 0]).slice();
  const ig = E('g', {}, B.lay);
  E('polygon', { class: 'us', points: '0,0 1,0 1,1 0,1' }, B.lay);
  const FP = [[[0.3, 0.12], [0.3, 0.88], [0.78, 0.88]], [[0.3, 0.5], [0.62, 0.5]]];
  E('path', { class: 'f0', d: FP.map(s => 'M' + s.map(p => p.join(',')).join(' L')).join(' ') }, B.lay);
  const im = E('polygon', { class: 'pg' }, B.lay);
  const fi = E('path', { class: 'f1' }, B.lay);
  const a1 = arrow(B.lay, 'v1'), a2 = arrow(B.lay, 'v2');
  const o0 = E('circle', { r: 0.15, class: 'o0' }, B.lay);
  const inp = k => `<input type="number" step="0.5" data-k="${k}" aria-label="${['A row 1 column 1', 'A row 1 column 2', 'A row 2 column 1', 'A row 2 column 2', 'shift b, first part', 'shift b, second part'][k]}">`;
  const side = H('div', 'vzr', `<p><b>T(u) = A u + b</b>: matrix A on the left, shift b after the bar.</p><div class="mg">${inp(0)}${inp(1)}<span>|</span>${inp(4)}${inp(2)}${inp(3)}<span>|</span>${inp(5)}</div><div class="m"></div><p class="big"></p><p class="ori"></p><p class="rng"></p><div class="m mi"></div>`, host);
  const ins = [...side.querySelectorAll('input')];
  const mm = side.querySelector('.m'), big = side.querySelector('.big'), ori = side.querySelector('.ori'), rng = side.querySelector('.rng'), mi = side.querySelector('.mi');
  presets(side, [['Identity', [1, 0, 0, 1, 0, 0]], ['Shift only', [1, 0, 0, 1, 2, 1]], ['Stretch x', [2, 0, 0, 1, 0, 0]], ['Rotate 90°', [0, -1, 1, 0, 0, 0]], ['Shear', [1, 1, 0, 1, 0, 0]], ['Mirror', [-1, 0, 0, 1, 0, 0]], ['Squash', [1, 2, 2, 4, 1, 1]], ['Zero matrix', [0, 0, 0, 0, 1, 1]]], v => { m = v.slice(); fill(); draw(); });
  const fill = () => ins.forEach(n => { n.value = m[+n.dataset.k]; });
  ins.forEach(n => n.addEventListener('input', () => { const v = parseFloat(n.value); m[+n.dataset.k] = isNaN(v) ? 0 : v; draw(); }));
  function draw() {
    const [a, b, c, d, e, f] = m;
    const T = (x, y) => [a * x + b * y + e, c * x + d * y + f];
    ig.replaceChildren();
    for (let i = -4; i <= 4; i++) {
      let p = T(i, -4), q = T(i, 4); E('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'igl' }, ig);
      p = T(-4, i); q = T(4, i); E('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'igl' }, ig);
    }
    const D = a * d - b * c, flat = Math.abs(D) < 1e-9;
    im.setAttribute('points', [T(0, 0), T(1, 0), T(1, 1), T(0, 1)].map(p => p.join(',')).join(' '));
    im.setAttribute('class', 'pg' + (flat ? ' flat' : D < 0 ? ' neg' : ''));
    fi.setAttribute('d', FP.map(s => 'M' + s.map(p => T(p[0], p[1]).join(',')).join(' L')).join(' '));
    const O = T(0, 0); a1(O, T(1, 0)); a2(O, T(0, 1)); set(o0, { cx: O[0], cy: O[1] });
    tex(mm, R`T(\mathbf u) = \begin{bmatrix} ${G(a)} & ${G(b)} \\ ${G(c)} & ${G(d)} \end{bmatrix}\mathbf u + \begin{bmatrix} ${G(e)} \\ ${G(f)} \end{bmatrix}, \quad \det A = ${G(D)}`);
    big.textContent = `Every area is multiplied by |det A| = ${F(Math.abs(D))}. The shift never changes area.`;
    ori.textContent = flat ? 'Orientation is lost: the plane is flattened.' : D > 0 ? 'det > 0: the letter F still reads the right way round.' : 'det < 0: the letter F comes out mirrored.';
    const rk = !flat ? 2 : (a || b || c || d) ? 1 : 0;
    const dir = (a || c) ? [a, c] : [b, d];
    rng.textContent = 'Range: ' + (rk === 2 ? 'the whole plane (rank 2).' : rk === 1 ? `the line through b = (${F(e)}, ${F(f)}) in direction (${F(dir[0])}, ${F(dir[1])}) (rank 1).` : `the single point b = (${F(e)}, ${F(f)}) (rank 0).`) + ((e || f) ? ' T(0) = b ≠ 0, so T is affine but not linear.' : ' b = 0, so T is linear.');
    if (flat) { mi.textContent = 'No inverse: two different inputs land on the same output, so nothing can undo T.'; return; }
    const p1 = d / D, p2 = -b / D, p3 = -c / D, p4 = a / D, s1 = -(p1 * e + p2 * f), s2 = -(p3 * e + p4 * f);
    tex(mi, R`T^{-1}(\mathbf x) = A^{-1}\mathbf x - A^{-1}\mathbf b = \begin{bmatrix} ${G(p1)} & ${G(p2)} \\ ${G(p3)} & ${G(p4)} \end{bmatrix}\mathbf x + \begin{bmatrix} ${G(s1)} \\ ${G(s2)} \end{bmatrix}`);
  }
  fill(); draw();
};

/* A small 3D view of planes, normals, lines and points. Drag to turn. */
VIZ.plane3d = (host, o = {}) => {
  host.classList.add('one');
  const svg = E('svg', { viewBox: '-6 -6 12 12', class: 'vz v3', tabindex: 0, role: 'img', 'aria-label': 'A 3D picture. Drag it, or use the arrow keys, to turn it.' }, host);
  const sc = E('g', {}, svg);
  let yaw = o.yaw ?? -0.75, pitch = o.pitch ?? 0.42;
  const S = o.scale || 0.85, f = o.focus || [0, 0, 0];
  const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map(v => v * k);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => mul(a, 1 / Math.hypot(...a));
  function P(v) {
    const x = v[0] - f[0], y = v[1] - f[1], z = v[2] - f[2];
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = cy * x - sy * y, y1 = sy * x + cy * y;
    return [S * x1, -S * (y1 * sp + z * cp)];
  }
  const seg = (a, b, cls) => { const p = P(a), q = P(b); E('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: cls }, sc); };
  const txt = (v, s, cls) => { const p = P(v); E('text', { x: p[0], y: p[1], class: cls || '', 'text-anchor': 'middle' }, sc).textContent = s; };
  function arr(a, b, cls) {
    const p = P(a), q = P(b), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    if (L < 1e-6) return;
    const s = Math.min(0.4, L * 0.4), ux = dx / L, uy = dy / L, bx = q[0] - ux * s, by = q[1] - uy * s, w = s * 0.55;
    E('line', { x1: p[0], y1: p[1], x2: bx, y2: by, class: cls }, sc);
    E('polygon', { points: `${q[0]},${q[1]} ${bx - uy * w},${by + ux * w} ${bx + uy * w},${by - ux * w}`, class: cls + 'f' }, sc);
  }
  function draw() {
    sc.replaceChildren();
    const A = o.axis || 4.5;
    [[A, 0, 0, 'x'], [0, A, 0, 'y'], [0, 0, A, 'z']].forEach(([x, y, z, l]) => { seg([-x, -y, -z], [x, y, z], 'ax3'); txt([x * 1.12, y * 1.12, z * 1.12], l); });
    const pls = o.planes || [];
    pls.forEach((pl, i) => {
      const n = pl.n, c = sub(f, mul(n, (dot(n, f) - pl.d) / dot(n, n)));
      const nh = unit(n), aux = Math.abs(nh[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], u = unit(cross(nh, aux)), w = cross(nh, u), s = pl.size || 3.2;
      const at = (i1, j1) => add(c, add(mul(u, i1 * s), mul(w, j1 * s)));
      E('polygon', { points: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)].map(P).map(p => p.join(',')).join(' '), class: 'pl' + i }, sc);
      for (let k = -0.5; k <= 0.5; k += 0.5) { seg(at(k, -1), at(k, 1), 'pg' + i); seg(at(-1, k), at(1, k), 'pg' + i); }
      if (o.normals !== false) { arr(c, add(c, mul(nh, 2)), 'nv'); txt(add(c, mul(nh, 2.45)), pls.length > 1 ? 'n' + (i + 1) : 'n', 'nl'); }
    });
    if (pls.length > 1) {
      const n1 = pls[0].n, n2 = pls[1].n, d1 = pls[0].d, d2 = pls[1].d, v = cross(n1, n2), vv = dot(v, v);
      if (vv > 1e-9) {
        const p0 = mul(add(mul(n1, d1 * dot(n2, n2) - d2 * dot(n1, n2)), mul(n2, d2 * dot(n1, n1) - d1 * dot(n1, n2))), 1 / vv);
        const vh = unit(v), mid = add(p0, mul(vh, dot(sub(f, p0), vh)));
        seg(sub(mid, mul(vh, 5)), add(mid, mul(vh, 5)), 'ixl');
      }
    }
    if (o.line) {
      const p = o.line.p, v = o.line.v, vh = unit(v), T = o.line.T || 6;
      seg(sub(p, mul(vh, T)), add(p, mul(vh, T)), 'ln3');
      arr(p, add(p, v), 'v3a'); txt(add(p, mul(v, 1.25)), 'v');
      if (pls[0]) {
        const nv = dot(pls[0].n, v);
        if (Math.abs(nv) > 1e-9) { const t = (pls[0].d - dot(pls[0].n, p)) / nv, h = P(add(p, mul(v, t))); E('circle', { cx: h[0], cy: h[1], r: 0.16, class: 'hit3' }, sc); }
      }
    }
    (o.pts || []).forEach(q => { const h = P(q.p); E('circle', { cx: h[0], cy: h[1], r: 0.13, class: 'pt3' }, sc); E('text', { x: h[0] + 0.25, y: h[1] - 0.2, class: 'ptl' }, sc).textContent = q.l; });
  }
  let last = null;
  svg.addEventListener('pointerdown', ev => { last = [ev.clientX, ev.clientY]; try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } });
  svg.addEventListener('pointermove', ev => {
    if (!last) return;
    yaw += (ev.clientX - last[0]) * 0.012; pitch = clamp(pitch + (ev.clientY - last[1]) * 0.012, -1.45, 1.45);
    last = [ev.clientX, ev.clientY]; draw();
  });
  const stop = () => { last = null; };
  svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
  svg.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[ev.key];
    if (!d) return;
    ev.preventDefault(); yaw += d[0]; pitch = clamp(pitch + d[1], -1.45, 1.45); draw();
  });
  draw();
};
}
