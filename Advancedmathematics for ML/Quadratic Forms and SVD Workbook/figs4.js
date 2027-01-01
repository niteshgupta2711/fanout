// Figures for the Quadratic Forms and SVD Workbook: qform2d, svd2d, lowrank, pinv2d. Load after viz.js.
{
const { E, set, H, G, F, tex, board, handle, arrow, label, presets } = VZ;
const TOL = 1e-9;
const st = (el, css) => { el.setAttribute('style', css); return el; };
const show = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
const nrm = v => Math.hypot(v[0], v[1]);
const mul = (m, v) => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]];
const sc = (k, v) => [k * v[0], k * v[1]];
const mat2 = m => R`\begin{bmatrix} ${G(m[0])} & ${G(m[1])} \\ ${G(m[2])} & ${G(m[3])} \end{bmatrix}`;
const col2 = v => R`\begin{bmatrix} ${G(v[0])} \\ ${G(v[1])} \end{bmatrix}`;
const sg = v => (v < 0 ? '- ' + G(-v) : '+ ' + G(v));
const pathOf = pts => (pts.length ? 'M' + pts.map(p => p[0].toFixed(3) + ' ' + p[1].toFixed(3)).join('L') : '');
const dashed = (lay, c, w = 0.06, op = 0.9) => st(E('line', {}, lay), `stroke:var(${c});stroke-width:${w};stroke-dasharray:.25 .15;opacity:${op}`);
function longLine(el, d, k0 = 30) {
  const L = nrm(d);
  if (L < TOL) { show(el, false); return; }
  const k = k0 / L;
  set(el, { x1: -k * d[0], y1: -k * d[1], x2: k * d[0], y2: k * d[1], visibility: 'visible' });
}
const circ = (r, f = p => p) => { const pts = []; for (let i = 0; i <= 96; i++) { const t = (2 * Math.PI * i) / 96; pts.push(f([r * Math.cos(t), r * Math.sin(t)])); } return pts; };

// Symmetric 2x2 [[a,b],[b,c]]: eigenvalues l1 >= l2 with orthonormal eigenvectors.
function symEig(a, b, c) {
  const m = (a + c) / 2, r = Math.hypot((a - c) / 2, b), th = 0.5 * Math.atan2(2 * b, a - c);
  return { l1: m + r, l2: m - r, v1: [Math.cos(th), Math.sin(th)], v2: [-Math.sin(th), Math.cos(th)] };
}
// SVD of a 2x2 matrix [a,b,c,d] (row by row) through the Gram matrix A^T A.
function svd2(m) {
  const [a, b, c, d] = m, e = symEig(a * a + c * c, a * b + c * d, b * b + d * d);
  const Av1 = mul(m, e.v1), Av2 = mul(m, e.v2), s1 = nrm(Av1), s2 = nrm(Av2);
  const u1 = s1 > 1e-9 ? sc(1 / s1, Av1) : [1, 0];
  const u2 = s2 > 1e-9 ? sc(1 / s2, Av2) : [-u1[1], u1[0]];
  return { s1, s2: s2 > 1e-9 ? s2 : 0, v1: e.v1, v2: e.v2, u1, u2 };
}
function kind(l1, l2) {
  if (Math.abs(l1) <= TOL && Math.abs(l2) <= TOL) return 'the zero form (both PSD and NSD)';
  if (l2 > TOL) return 'positive definite (PD)';
  if (l1 < -TOL) return 'negative definite (ND)';
  if (l1 > TOL && l2 < -TOL) return 'indefinite';
  return l1 > TOL ? 'positive semidefinite, not definite' : 'negative semidefinite, not definite';
}
// Curves lambda1*y1^2 + lambda2*y2^2 = k in the eigen-axes v1, v2.
function level(l1, l2, v1, v2, k) {
  let L1 = l1, L2 = l2, K = k;
  if (K < 0) { L1 = -l1; L2 = -l2; K = -k; }
  const to = (y1, y2) => [y1 * v1[0] + y2 * v2[0], y1 * v1[1] + y2 * v2[1]], out = [];
  const p1 = L1 > TOL, p2 = L2 > TOL, n1 = L1 < -TOL, n2 = L2 < -TOL;
  const hyp = (a, bb, along1) => [1, -1].forEach(sgn => {
    const pts = [];
    for (let i = -60; i <= 60; i++) { const u = i / 15; const y = sgn * a * Math.cosh(u), z = bb * Math.sinh(u); pts.push(along1 ? to(y, z) : to(z, y)); }
    out.push(pts);
  });
  const lines = (c, along1) => [1, -1].forEach(sgn => out.push([-12, 12].map(t => (along1 ? to(sgn * c, t) : to(t, sgn * c)))));
  if (p1 && p2) { const a = Math.sqrt(K / L1), bb = Math.sqrt(K / L2); out.push(circ(1, p => to(a * p[0], bb * p[1]))); }
  else if (p1 && n2) hyp(Math.sqrt(K / L1), Math.sqrt(K / -L2), true);
  else if (n1 && p2) hyp(Math.sqrt(K / L2), Math.sqrt(K / -L1), false);
  else if (p1) lines(Math.sqrt(K / L1), true);
  else if (p2) lines(Math.sqrt(K / L2), false);
  return out;
}
function slider(side, lab, min, max, step, val, onIn) {
  const p = H('p', '', `<label>${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:8.5em;vertical-align:middle"> <b></b></label>`, side);
  const r = p.querySelector('input'), out = p.querySelector('b');
  r.setAttribute('aria-label', lab.replace(/<[^>]+>/g, ''));
  const sh = () => { out.textContent = F(+r.value); };
  r.addEventListener('input', () => { sh(); onIn(+r.value); });
  sh();
  return v => { r.value = v; sh(); };
}
const M_LABELS = ['A row 1 column 1', 'A row 1 column 2', 'A row 2 column 1', 'A row 2 column 2'];
function matInputs(side, getM, setM, onChange) {
  const grid = H('p', '', '<b>A</b> = <span style="display:inline-grid;grid-template-columns:auto auto;gap:4px;vertical-align:middle"></span>', side);
  const box = grid.querySelector('span');
  const ins = [0, 1, 2, 3].map(i => {
    const n = H('input', '', '', box);
    n.type = 'number'; n.step = '0.5'; n.style.width = '4.6em'; n.setAttribute('aria-label', M_LABELS[i]);
    n.addEventListener('input', () => { const v = parseFloat(n.value); const m = getM(); m[i] = isNaN(v) ? 0 : v; setM(m); onChange(); });
    return n;
  });
  return () => { const m = getM(); ins.forEach((n, i) => { n.value = +m[i].toFixed(3); }); };
}

/* 1. A quadratic form q(x) = x^T S x on the plane: sign map, level curves, eigen-axes, circle or constraint. */
VIZ.qform2d = (host, o = {}) => {
  let s = (o.s || [2, 1, 2]).slice(), x = (o.x || [1.5, 1]).slice();
  const mode = o.mode || 'level', RR = o.rad || 2, Bm = o.B || [0.25, 0, 1];
  const Bd = board(host, 4);
  const heat = E('g', {}, Bd.lay), cells = [];
  if (o.heat !== false) for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) cells.push([E('rect', { x: -4 + i * 0.25, y: -4 + j * 0.25, width: 0.26, height: 0.26 }, heat), -3.875 + i * 0.25, -3.875 + j * 0.25]);
  const ax = [0, 1].map(() => dashed(Bd.lay, '--green'));
  const lv = [['--blue', 0.1, 1], ['--red', 0.1, -1], ['--blue', 0.05, 4], ['--red', 0.05, -4]].map(([c, w, k]) => [st(E('path', {}, Bd.lay), `fill:none;stroke:var(${c});stroke-width:${w}`), k]);
  const ring = st(E('path', {}, Bd.lay), 'fill:none;stroke:var(--ink);stroke-width:.07;stroke-dasharray:.2 .12');
  const dots = [0, 1, 2, 3].map(i => st(E('circle', { r: 0.17 }, Bd.lay), `fill:var(${i < 2 ? '--green' : '--amber'});stroke:var(--paper);stroke-width:.04`));
  E('circle', { r: 0.1, class: 'o0', cx: 0, cy: 0 }, Bd.lay);
  const xa = arrow(Bd.lay, 'v1');
  const h = handle(Bd, 'h1', 'Input point x', q => { x = q; draw(); });
  const lx = label(Bd, 'x');
  const side = H('div', 'vzr', '', host);
  const setters = [];
  if (o.fixed !== true) {
    [['a (x² coefficient)', 0], ['b (half the xy coefficient)', 1], ['c (y² coefficient)', 2]].forEach(([lab, i]) => {
      setters[i] = slider(side, lab, -5, 5, 0.5, s[i], v => { s[i] = v; draw(); });
    });
    presets(side, o.pre || [['PD', [2, 1, 2]], ['Indefinite', [1, 2, -1]], ['PSD', [1, 1, 1]], ['ND', [-2, 1, -2]], ['Zero', [0, 0, 0]]], v => { s = v.slice(); setters.forEach((f, i) => f(s[i])); draw(); });
  }
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), ev = H('p', '', '', side), xv = H('p', '', '', side), note = H('p', '', '', side);
  function draw() {
    const [a, b, c] = s, e = symEig(a, b, c), q = v => a * v[0] * v[0] + 2 * b * v[0] * v[1] + c * v[1] * v[1];
    cells.forEach(([r, cx, cy]) => {
      const val = q([cx, cy]), op = Math.abs(val) < 0.02 ? 0 : 0.06 + 0.32 * Math.tanh(Math.abs(val) / 6);
      st(r, `fill:var(${val > 0 ? '--blue' : '--red'});opacity:${op.toFixed(3)}`);
    });
    longLine(ax[0], e.v1); longLine(ax[1], e.v2);
    lv.forEach(([el, k]) => set(el, { d: level(e.l1, e.l2, e.v1, e.v2, k).map(pathOf).join(' ') }));
    let xx = x.slice(), extra = '';
    if (mode === 'circle') {
      if (nrm(xx) < TOL) xx = sc(RR, e.v1); else xx = sc(RR / nrm(xx), xx);
      set(ring, { d: pathOf(circ(RR)) });
      [sc(RR, e.v1), sc(-RR, e.v1), sc(RR, e.v2), sc(-RR, e.v2)].forEach((p, i) => set(dots[i], { cx: p[0], cy: p[1], visibility: 'visible' }));
      const Rq = q(xx) / (RR * RR);
      extra = `On the circle of radius ${F(RR)}: q(x) = ${F(q(xx))}, always between r²λ₂ = ${F(RR * RR * e.l2)} and r²λ₁ = ${F(RR * RR * e.l1)}. Rayleigh quotient q(x)/‖x‖² = ${F(Rq)}. Green dots: maximizers ±r·v₁. Amber dots: minimizers ±r·v₂.`;
    } else if (mode === 'cons') {
      const [p, qq, r] = Bm, be = symEig(p, qq, r), bq = v => p * v[0] * v[0] + 2 * qq * v[0] * v[1] + r * v[1] * v[1];
      set(ring, { d: pathOf(circ(1, t => [t[0] / Math.sqrt(be.l1) * be.v1[0] + t[1] / Math.sqrt(be.l2) * be.v2[0], t[0] / Math.sqrt(be.l1) * be.v1[1] + t[1] / Math.sqrt(be.l2) * be.v2[1]])) });
      if (nrm(xx) < TOL) xx = [1, 0];
      xx = sc(1 / Math.sqrt(bq(xx)), xx);
      const dB = p * r - qq * qq, tr = a * r + c * p - 2 * b * qq, dA = a * c - b * b, disc = Math.sqrt(Math.max(0, tr * tr - 4 * dB * dA));
      const ls = [(tr + disc) / (2 * dB), (tr - disc) / (2 * dB)];
      ls.forEach((l, i) => {
        let v = [-(b - l * qq), a - l * p];
        if (nrm(v) < 1e-7) v = [c - l * r, -(b - l * qq)];
        if (nrm(v) < 1e-7) v = i ? [0, 1] : [1, 0];
        v = sc(1 / Math.sqrt(bq(v)), v);
        set(dots[2 * i], { cx: v[0], cy: v[1], visibility: 'visible' }); set(dots[2 * i + 1], { cx: -v[0], cy: -v[1], visibility: 'visible' });
      });
      extra = `On the dashed ellipse xᵀBx = 1: q(x) = ${F(q(xx))}. It always lies between the generalized eigenvalues ${F(ls[1])} and ${F(ls[0])} of Av = λBv. Green dots: maximizers. Amber dots: minimizers.`;
    } else { set(ring, { d: '' }); dots.forEach(d => show(d, false)); }
    xa([0, 0], xx); h.at(xx[0], xx[1]); lx(xx[0] + 0.3, xx[1] + 0.35);
    const poly = [[a, 'x^2'], [2 * b, 'xy'], [c, 'y^2']].filter(t => Math.abs(t[0]) > 1e-12)
      .map(([v, m], i) => (v < 0 ? '- ' : i ? '+ ' : '') + (Math.abs(v) === 1 ? '' : G(Math.abs(v))) + m).join(' ') || '0';
    tex(mm, R`S = \begin{bmatrix} ${G(a)} & ${G(b)} \\ ${G(b)} & ${G(c)} \end{bmatrix},\quad q = ${poly}`);
    big.textContent = 'This form is ' + kind(e.l1, e.l2) + '.';
    ev.textContent = `Eigenvalues λ₁ = ${F(e.l1)}, λ₂ = ${F(e.l2)} (green dashed lines are their eigen-axes). Leading minors Δ₁ = ${F(a)}, Δ₂ = ${F(a * c - b * b)}.`;
    xv.textContent = mode === 'level' ? `x = (${F(xx[0])}, ${F(xx[1])}), q(x) = ${F(q(xx))}. Blue region: q > 0. Red region: q < 0.` : extra;
    const sh = e.l2 > TOL || e.l1 < -TOL ? 'The level curves are ellipses.' : e.l1 > TOL && e.l2 < -TOL ? 'The level curves are hyperbolas, and q = 0 along two crossing lines.' : Math.abs(e.l1) + Math.abs(e.l2) < TOL ? 'q is 0 everywhere, so there are no level curves.' : 'The level curves are pairs of parallel lines, and q = 0 along a whole line (a zero direction).';
    note.textContent = sh + ' Thick curves: q = ±1. Thin curves: q = ±4.';
  }
  draw();
};

// One input angle drives both plots in the worked example. Scale the
// output plot by the maximum stretch so the two shapes fit side by side.
VIZ.svdByHand = host => {
  const A = [4, 0, 3, 5], { s1, v1, v2 } = svd2(A);
  host.classList.add('one');
  const pair = st(H('div', '', '', host), 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(222px,100%),1fr));gap:12px;text-align:center');
  function plot(name, transform, symbol, scale) {
    const panel = H('div', 'vzr', '', pair);
    const heading = H('b', '', name, panel);
    const svg = st(E('svg', { viewBox: '-125 -125 250 250', role: 'img', 'aria-label': name }, panel), 'display:block;width:100%;max-width:310px;margin:auto');
    const screen = p => {
      const [x, y] = transform(p);
      return [x * scale, -y * scale];
    };
    E('path', { d: 'M-112 0H112 M0 -112V112', stroke: 'var(--axis)' }, svg);
    E('path', { d: pathOf(circ(1, screen)), stroke: 'var(--muted)', fill: 'var(--bluebg)', 'fill-opacity': .45 }, svg);
    [v1, v2].forEach((v, i) => {
      const [x, y] = screen(v), k = 1 + 17 / Math.hypot(x, y);
      const ink = i ? 'var(--pu)' : 'var(--or)';
      E('line', { x1: -x, y1: -y, x2: x, y2: y, stroke: ink, 'stroke-width': 2, 'stroke-dasharray': i ? '3 4' : '8 4' }, svg);
      E('text', { x: k*x, y: k*y+5, 'text-anchor': 'middle', fill: ink, 'font-size': 15 }, svg).textContent = symbol + (i ? '₂' : '₁');
    });
    const shaft = E('path', { stroke: 'var(--ink)', 'stroke-width': 2.4 }, svg);
    const tip = E('path', { d: 'M0 0L-10 -5V5Z', fill: 'var(--ink)' }, svg);
    E('circle', { r: 3, fill: 'var(--ink)' }, svg);
    const readout = H('div', '', '', panel);
    return vector => {
      const [x, y] = screen(vector), p = transform(vector);
      set(shaft, { d: `M0 0L${x} ${y}` });
      set(tip, { transform: `translate(${x} ${y}) rotate(${Math.atan2(y,x)*180/Math.PI})` });
      heading.textContent = name + ' · length ' + F(nrm(p));
      readout.textContent = (symbol === 'v' ? 'x' : 'Ax') + ' = (' + p.map(F).join(', ') + ')';
    };
  }
  const input = plot('Input', x => x, 'v', 96);
  const output = plot('Output', x => mul(A, x), 'u', 96 / s1);
  const controls = H('div', 'vzr', '', host);
  const label = H('label', 'sl', 'Input angle', controls);
  const slider = st(H('input', '', null, label), 'min-width:0');
  set(slider, { type: 'range', min: 0, max: 180, value: 0 });
  const angle = H('output', '', '', label);
  const presets = H('div', 'pre', '', controls);
  const buttons = [[0, 'First column · 0°'], [45, 'v₁ · 45°'], [135, 'v₂ · 135°']].map(([deg, text]) => {
    const button = H('button', 'ghost', text, presets);
    button.type = 'button';
    button.onclick = () => { slider.value = deg; draw(); };
    return { button, deg };
  });
  const trace = H('div', '', '', controls);
  trace.setAttribute('aria-live', 'polite');
  function draw() {
    const deg = +slider.value, t = deg * Math.PI / 180, x = [Math.cos(t), Math.sin(t)];
    input(x); output(x);
    angle.value = deg + '°';
    buttons.forEach(({ button, deg: a }) => {
      button.setAttribute('aria-pressed', a === deg);
      button.classList.toggle('ghost', a !== deg);
    });
    const dot = v => x[0]*v[0] + x[1]*v[1];
    trace.textContent = `Coordinates along v₁ and v₂ are (${F(dot(v1))}, ${F(dot(v2))}). Output length is ${F(nrm(mul(A, x)))}.`;
  }
  slider.oninput = draw;
  draw();
};

/* 2. SVD as rotate - stretch - rotate. Drag the columns of A; step through V^T, Sigma, U. */
VIZ.svd2d = (host, o = {}) => {
  let m = (o.m || [2, 1, 0, 1.5]).slice(), stage = o.stage == null ? 3 : o.stage;
  const B = board(host, 4);
  st(E('path', { d: pathOf(circ(1)) }, B.lay), 'fill:none;stroke:var(--muted);stroke-width:.05;stroke-dasharray:.15 .1');
  const shape = st(E('path', {}, B.lay), 'fill:var(--bluebg);stroke:var(--blue);stroke-width:.08');
  const Fp = st(E('path', {}, B.lay), 'fill:none;stroke:var(--ink);stroke-width:.09;stroke-linejoin:round');
  E('circle', { r: 0.1, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const a1 = arrow(B.lay, 'v1'), a2 = arrow(B.lay, 'v2');
  const tx = () => E('text', { 'text-anchor': 'middle' }, B.top), l1 = tx(), l2 = tx();
  const h1 = handle(B, 'h0', 'Column 1 of A, the image of e1', q => { m[0] = q[0]; m[2] = q[1]; fill(); draw(); });
  const h2 = handle(B, 'h0', 'Column 2 of A, the image of e2', q => { m[1] = q[0]; m[3] = q[1]; fill(); draw(); });
  const side = H('div', 'vzr', '', host);
  presets(side, [['Input', 0], ['After Vᵀ', 1], ['After ΣVᵀ', 2], ['After UΣVᵀ = A', 3]], v => { stage = v; draw(); });
  const fill = matInputs(side, () => m, q => { m = q; }, () => draw());
  presets(side, o.pre || [['Shear', [1, 1, 0, 1]], ['Symmetric', [2, 1, 1, 2]], ['Rank 1', [2, 1, 1, 0.5]], ['Rotation', [0, -1, 1, 0]], ['Flip', [0, 2, 1, 0]]], v => { m = v.slice(); fill(); draw(); });
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), what = H('p', '', '', side), chk = H('p', '', '', side);
  const FL = [[-0.3, -0.6], [-0.3, 0.6], [0.35, 0.6], null, [-0.3, 0.1], [0.2, 0.1]];
  function draw() {
    const d = svd2(m), { s1, s2, v1, v2, u1, u2 } = d;
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    const map = p => {
      if (stage === 0) return p;
      const y = [dot(v1, p), dot(v2, p)];
      if (stage === 1) return y;
      const z = [s1 * y[0], s2 * y[1]];
      if (stage === 2) return z;
      return [z[0] * u1[0] + z[1] * u2[0], z[0] * u1[1] + z[1] * u2[1]];
    };
    set(shape, { d: pathOf(circ(1, map)) + 'Z' });
    let fp = '', pen = false;
    FL.forEach(p => { if (!p) { pen = false; return; } const q = map(p); fp += (pen ? 'L' : 'M') + q[0].toFixed(3) + ' ' + q[1].toFixed(3); pen = true; });
    set(Fp, { d: fp });
    const e1 = map(v1), e2 = map(v2);
    a1([0, 0], e1); a2([0, 0], e2);
    const tag = i => (stage === 0 ? 'v' + i : stage === 1 ? 'e' + i : stage === 2 ? 'σ' + i + 'e' + i : 'σ' + i + 'u' + i);
    [[l1, e1, 1], [l2, e2, 2]].forEach(([t, e, i]) => { const L = nrm(e) || 1, k = (L + 0.45) / L; set(t, { x: e[0] * k, y: -e[1] * k + 0.15 }); t.textContent = tag(i); });
    h1.at(m[0], m[2]); h2.at(m[1], m[3]);
    const U = [u1[0], u2[0], u1[1], u2[1]], Vt = [v1[0], v1[1], v2[0], v2[1]];
    tex(mm, R`${mat2(m)} = ${mat2(U)}\begin{bmatrix} ${G(s1)} & 0 \\ 0 & ${G(s2)} \end{bmatrix}${mat2(Vt)}`);
    big.textContent = `σ₁ = ${F(s1)}, σ₂ = ${F(s2)}  (rank ${s1 < 1e-9 ? 0 : s2 < 1e-9 ? 1 : 2})`;
    what.textContent = [
      'Stage 1, the input: the unit circle, the letter F, and the right singular vectors v₁ (orange) and v₂ (purple). They are perpendicular unit vectors.',
      'Stage 2, after Vᵀ: a rotation (or reflection) that sends v₁ to e₁ and v₂ to e₂. Lengths do not change, so the circle is still a circle.',
      `Stage 3, after Σ: stretch the x-axis by σ₁ = ${F(s1)} and the y-axis by σ₂ = ${F(s2)}. The circle becomes an axis-aligned ellipse.`,
      'Stage 4, after U: rotate (or reflect) the ellipse into place. Its semi-axes are σ₁u₁ and σ₂u₂. This is exactly what A does to the circle: the grey knobs are the columns of A.'][stage];
    const det = m[0] * m[3] - m[1] * m[2], fro = m.reduce((t, v) => t + v * v, 0);
    chk.textContent = `Checks: σ₁σ₂ = ${F(s1 * s2)} = |det A| = ${F(Math.abs(det))}.  σ₁² + σ₂² = ${F(s1 * s1 + s2 * s2)} = sum of squared entries = ${F(fro)}.` + (s2 > 1e-9 ? `  Condition number σ₁/σ₂ = ${F(s1 / s2)}.` : '  σ₂ = 0, so A flattens the plane onto a line.');
  }
  fill(); draw();
};

/* 3. Low-rank approximation of an image: keep the top k singular values. */
function jacobiSVD(A) {
  const m = A.length, n = A[0].length, U = A.map(r => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0;
    for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
      let al = 0, be = 0, ga = 0;
      for (let k = 0; k < m; k++) { const x = U[k][i], y = U[k][j]; al += x * x; be += y * y; ga += x * y; }
      if (ga === 0 || Math.abs(ga) <= 1e-13 * Math.sqrt(al * be)) continue;
      off = Math.max(off, Math.abs(ga) / Math.sqrt(al * be));
      const ze = (be - al) / (2 * ga), t = (ze >= 0 ? 1 : -1) / (Math.abs(ze) + Math.sqrt(1 + ze * ze)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let k = 0; k < m; k++) { const x = U[k][i], y = U[k][j]; U[k][i] = c * x - s * y; U[k][j] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = V[k][i], y = V[k][j]; V[k][i] = c * x - s * y; V[k][j] = s * x + c * y; }
    }
    if (off < 1e-11) break;
  }
  const sv = Array.from({ length: n }, (_, j) => { let q = 0; for (let k = 0; k < m; k++) q += U[k][j] * U[k][j]; return Math.sqrt(q); });
  const ord = sv.map((_, i) => i).sort((p, q) => sv[q] - sv[p]);
  return { s: ord.map(i => sv[i]), U: U.map(r => ord.map(i => (sv[i] > 1e-12 ? r[i] / sv[i] : 0))), V: V.map(r => ord.map(i => r[i])) };
}
function picture(kind, m, n) {
  const A = [];
  for (let i = 0; i < m; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      let v;
      if (kind === 'plaid') v = (Math.sin(i / 2.2) > 0 ? 1 : 0.25) * (Math.cos(j / 3.1) > -0.3 ? 0.95 : 0.3);
      else if (kind === 'checker') v = (Math.floor(i / 5) + Math.floor(j / 7)) % 2 ? 0.9 : 0.15;
      else if (kind === 'diag') v = Math.abs((i * (n - 1)) / (m - 1) - j) < 1.3 ? 0.08 : 0.95;
      else {
        v = 0.38 + 0.4 * (i / m);
        if ((i - 8) ** 2 + (j - 45) ** 2 < 26) v = 0.98;
        if (i >= 31) v = 0.22 + ((i + j) % 5 === 0 ? 0.08 : 0);
        if (i >= 18 && i < 31 && j >= 9 && j < 29) v = 0.82;
        if (i >= 8 && i < 18 && Math.abs(j - 18.5) <= (i - 7) * 1.05) v = 0.12;
        if (i >= 23 && i < 31 && j >= 16 && j < 21) v = 0.1;
        if (i >= 20 && i < 24 && ((j >= 11 && j < 15) || (j >= 23 && j < 27))) v = 0.45;
        if (i >= 24 && i < 31 && j >= 40 && j < 42) v = 0.15;
        if ((i - 19) ** 2 + (j - 41) ** 2 < 34) v = 0.26;
      }
      row.push(v);
    }
    A.push(row);
  }
  return A;
}
VIZ.lowrank = (host, o = {}) => {
  const m = 40, n = 56;
  let img = o.img || 'pic', k = o.k == null ? 5 : o.k, A, S;
  const left = H('div', '', '', host);
  const mk = cap => {
    const box = H('div', '', `<p style="margin:2px 0 4px"><small>${cap}</small></p>`, left);
    const cv = H('canvas', '', '', box);
    cv.width = n; cv.height = m; cv.style.cssText = 'width:100%;image-rendering:pixelated;border:1px solid var(--grid);border-radius:6px;display:block';
    cv.setAttribute('role', 'img');
    return cv;
  };
  const c0 = mk('Original (a 40 × 56 matrix of grey levels)'), c1 = mk('Rank-k approximation');
  const side = H('div', 'vzr', '', host);
  presets(side, [['Picture', 'pic'], ['Plaid', 'plaid'], ['Checkerboard', 'checker'], ['Diagonal line', 'diag']], v => { img = v; load(); });
  const setK = slider(side, 'Keep k =', 0, 40, 1, k, v => { k = v; draw(); });
  const big = H('p', 'big', '', side), st1 = H('p', '', '', side), st2 = H('p', '', '', side);
  const bars = E('svg', { viewBox: '0 0 100 34', role: 'img' }, side); bars.style.cssText = 'width:100%;display:block';
  const bl = []; for (let i = 0; i < 40; i++) bl.push(E('rect', { x: i * 2.5 + 0.3, width: 1.9 }, bars));
  const cap = H('p', '', '<small>Bars: σ₁ … σ₄₀ (scaled to σ₁). Blue bars are kept.</small>', side);
  const paint = (cv, M) => {
    const ctx = cv.getContext('2d'), id = ctx.createImageData(n, m);
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const g = Math.round(255 * Math.min(1, Math.max(0, M[i][j]))), p = 4 * (i * n + j); id.data[p] = id.data[p + 1] = id.data[p + 2] = g; id.data[p + 3] = 255; }
    ctx.putImageData(id, 0, 0);
  };
  function load() { A = picture(img, m, n); S = jacobiSVD(A); paint(c0, A); draw(); }
  function draw() {
    const Ak = A.map((r, i) => r.map((_, j) => { let t = 0; for (let q = 0; q < k; q++) t += S.s[q] * S.U[i][q] * S.V[j][q]; return t; }));
    paint(c1, Ak);
    const tot = S.s.reduce((t, v) => t + v * v, 0), kept = S.s.slice(0, k).reduce((t, v) => t + v * v, 0);
    const rank = S.s.filter(v => v > 1e-8 * S.s[0]).length, store = k * (m + n + 1);
    big.textContent = `Rank ${k} approximation (the image itself has rank ${rank}).`;
    st1.textContent = `Storage: k(m + n + 1) = ${store} numbers vs mn = ${m * n} (${F((100 * store) / (m * n))}%).` + (store >= m * n ? ' No saving at this k.' : '');
    st2.textContent = `Error: ‖A − Aₖ‖₂ = σₖ₊₁ = ${F(k < S.s.length ? S.s[k] : 0)}. Relative Frobenius error = ${F(100 * Math.sqrt(Math.max(0, tot - kept) / tot))}%. Energy kept Σσᵢ²(i ≤ k)/Σσᵢ² = ${F((100 * kept) / tot)}%.`;
    bl.forEach((r, i) => { const hgt = 32 * (S.s[i] / S.s[0]); set(r, { y: 33 - hgt, height: Math.max(0.2, hgt) }); st(r, `fill:var(${i < k ? '--blue' : '--grid'})`); });
  }
  load();
};

/* 4. Pseudoinverse: closest fit in the output space, shortest x in the input space. */
VIZ.pinv2d = (host, o = {}) => {
  host.className += ' one';
  let m = (o.m || [1, 2, 0.5, 1]).slice(), b = (o.b || [3, -1]).slice(), x = (o.x || [0, 0]).slice();
  const wrap = H('div', '', '', host); wrap.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
  const ci = H('div', '', '<p style="text-align:center;margin:0 0 4px"><b>Input space</b>: you choose x</p>', wrap);
  const co = H('div', '', '<p style="text-align:center;margin:0 0 4px"><b>Output space</b>: you choose b</p>', wrap);
  const Bi = board(ci, 4), Bo = board(co, 4);
  const rowL = dashed(Bi.lay, '--green', 0.07), nulL = dashed(Bi.lay, '--pu', 0.07);
  const solL = st(E('line', {}, Bi.lay), 'stroke:var(--or);stroke-width:.1;opacity:.75');
  const xs = st(E('circle', { r: 0.17 }, Bi.lay), 'fill:var(--red)');
  const hx = handle(Bi, 'h1', 'Input vector x', q => { x = q; draw(); });
  const lxs = label(Bi, 'x*'), lx = label(Bi, 'x');
  const colL = st(E('line', {}, Bo.lay), 'stroke:var(--blue);stroke-width:.1;opacity:.8');
  const res = st(E('line', {}, Bo.lay), 'stroke:var(--red);stroke-width:.08');
  const myr = st(E('line', {}, Bo.lay), 'stroke:var(--or);stroke-width:.05;stroke-dasharray:.15 .1');
  const pp = st(E('circle', { r: 0.17 }, Bo.lay), 'fill:var(--red)');
  const ax = st(E('circle', { r: 0.15 }, Bo.lay), 'fill:var(--or)');
  const hb = handle(Bo, 'h2', 'Target vector b', q => { b = q; draw(); });
  const lb = label(Bo, 'b'), lp = label(Bo, 'Ax*'), lax = label(Bo, 'Ax');
  const side = H('div', 'vzr', '', host);
  const fill = matInputs(side, () => m, q => { m = q; }, () => draw());
  presets(side, o.pre || [['Rank 1', [1, 2, 0.5, 1]], ['Rank 1, other line', [1, -1, -1, 1]], ['Invertible', [2, 1, 1, 1]], ['Zero', [0, 0, 0, 0]]], v => { m = v.slice(); fill(); draw(); });
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), rx = H('p', '', '', side), note = H('p', '', '', side);
  function draw() {
    const d = svd2(m), r = d.s1 < 1e-9 ? 0 : d.s2 < 1e-9 ? 1 : 2;
    let P = [0, 0, 0, 0];
    [[d.s1, d.v1, d.u1], [d.s2, d.v2, d.u2]].forEach(([s, v, u]) => { if (s > 1e-9) P = P.map((t, i) => t + [v[0] * u[0], v[0] * u[1], v[1] * u[0], v[1] * u[1]][i] / s); });
    const xs0 = mul(P, b), p = mul(m, xs0), Ax = mul(m, x);
    if (r === 1) { longLine(rowL, d.v1); longLine(nulL, d.v2); const k = 30; set(solL, { x1: xs0[0] - k * d.v2[0], y1: xs0[1] - k * d.v2[1], x2: xs0[0] + k * d.v2[0], y2: xs0[1] + k * d.v2[1], visibility: 'visible' }); longLine(colL, d.u1); }
    else { show(rowL, false); show(nulL, false); show(solL, false); show(colL, false); }
    set(xs, { cx: xs0[0], cy: xs0[1] }); lxs(xs0[0] + 0.25, xs0[1] - 0.45);
    hx.at(x[0], x[1]); lx(x[0] + 0.3, x[1] + 0.35);
    hb.at(b[0], b[1]); lb(b[0] + 0.3, b[1] + 0.35);
    set(pp, { cx: p[0], cy: p[1] }); lp(p[0] + 0.25, p[1] - 0.45);
    set(res, { x1: b[0], y1: b[1], x2: p[0], y2: p[1] }); set(myr, { x1: b[0], y1: b[1], x2: Ax[0], y2: Ax[1] });
    set(ax, { cx: Ax[0], cy: Ax[1] }); lax(Ax[0] - 0.9, Ax[1] + 0.35);
    tex(mm, R`A^+ = ${mat2(P)},\quad x^* = A^+b = ${col2(xs0)}`);
    const rmin = nrm([b[0] - p[0], b[1] - p[1]]), rme = nrm([b[0] - Ax[0], b[1] - Ax[1]]);
    big.textContent = `Rank ${r}. Smallest possible ‖Ax − b‖ = ${F(rmin)}, reached by x* with ‖x*‖ = ${F(nrm(xs0))}.`;
    rx.textContent = `Your x = (${F(x[0])}, ${F(x[1])}): ‖Ax − b‖ = ${F(rme)}, ‖x‖ = ${F(nrm(x))}.`;
    const onFit = Math.abs(rme - rmin) < 1e-6, isStar = nrm([x[0] - xs0[0], x[1] - xs0[1]]) < 1e-6;
    note.textContent = r === 2 ? 'A is invertible: Col(A) is the whole plane, the fit is exact, and A⁺ = A⁻¹. Only one x works.'
      : r === 0 ? 'A = 0: every x gives Ax = 0, so every x is a least-squares solution. The shortest is x* = 0, and A⁺ = 0.'
      : isStar ? 'You are on x*: the best fit AND the shortest such x ✓. It lies on the green row-space line.'
      : onFit ? `Your x is a best fit (it is on the orange line), but not the shortest: x = x* + z with z in Null(A) (purple), and ‖x‖² = ‖x*‖² + ‖z‖² = ${F(nrm(xs0) ** 2)} + ${F(nrm([x[0] - xs0[0], x[1] - xs0[1]]) ** 2)}.`
      : 'Drag x onto the orange line of best fits. Blue line: Col(A), every reachable output. Red segment: the smallest possible miss, from b to its projection Ax*.';
  }
  fill(); draw();
};
}
