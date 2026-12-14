// Figures for the Inner Products and Orthogonality Workbook: dot2d, pnorm2d, orth2d, gs2d, funcip, lsq2d. Load after viz.js.
{
const { E, set, H, G, F, tex, clamp, board, handle, arrow, label, presets } = VZ;
const EPS = 1e-9;
(function () {
  if (typeof document === 'undefined' || document.getElementById('figs4css')) return;
  const s = document.createElement('style'); s.id = 'figs4css';
  s.textContent = '.vz .v3{stroke:var(--green);stroke-width:.11}.vz .v3f{fill:var(--green)}.vz .v4{stroke:var(--blue);stroke-width:.11}.vz .v4f{fill:var(--blue)}.vz .v5{stroke:var(--red);stroke-width:.11}.vz .v5f{fill:var(--red)}.vzr select{font:inherit;padding:4px 6px;border-radius:8px}';
  document.head.appendChild(s);
})();
const st = (el, css) => { el.setAttribute('style', css); return el; };
const show = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
const seg = (el, a, b) => set(el, { x1: a[0], y1: a[1], x2: b[0], y2: b[1], visibility: 'visible' });
function longLine(el, d, p = [0, 0], k0 = 40) {
  const L = Math.hypot(d[0], d[1]);
  if (L < EPS) { show(el, false); return; }
  const k = k0 / L;
  set(el, { x1: p[0] - k * d[0], y1: p[1] - k * d[1], x2: p[0] + k * d[0], y2: p[1] + k * d[1], visibility: 'visible' });
}
const line = (lay, css) => st(E('line', {}, lay), css);
const dashed = (lay, c, w = 0.07) => line(lay, `stroke:var(${c});stroke-width:${w};stroke-dasharray:.22 .14`);
const poly = (lay, css) => st(E('polyline', {}, lay), 'fill:none;' + css);
const pts = a => a.map(p => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ');
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const nrm = v => Math.hypot(v[0], v[1]);
const sc = (k, v) => [k * v[0], k * v[1]];
const add = (u, v) => [u[0] + v[0], u[1] + v[1]];
const sub = (u, v) => [u[0] - v[0], u[1] - v[1]];
const col2 = v => R`\begin{bmatrix} ${G(v[0])} \\ ${G(v[1])} \end{bmatrix}`;
const mat2 = m => R`\begin{bmatrix} ${G(m[0])} & ${G(m[1])} \\ ${G(m[2])} & ${G(m[3])} \end{bmatrix}`;
const tag = (lab, v, k = 0.5) => { const L = nrm(v); if (L < EPS) lab(-9, -9); else lab(v[0] + k * v[0] / L, v[1] + k * v[1] / L - 0.15); };
function slider(side, lab, min, max, step, val, onIn, fmt = F) {
  const p = H('p', '', `<label>${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:9em;vertical-align:middle"> <b></b></label>`, side);
  const r = p.querySelector('input'), out = p.querySelector('b');
  r.setAttribute('aria-label', lab.replace(/<[^>]+>/g, ''));
  const sh = () => { out.textContent = fmt(+r.value); };
  r.addEventListener('input', () => { sh(); onIn(+r.value); });
  sh();
  return v => { r.value = v; sh(); };
}
function rightMark(el, p, along, perp, s = 0.32) {
  const a = nrm(along), b = nrm(perp);
  if (a < EPS || b < EPS) { show(el, false); return; }
  const u = sc(s / a, along), n = sc(s / b, perp);
  set(el, { points: pts([add(p, u), add(add(p, u), n), add(p, n)]), visibility: 'visible' });
}

/* 1. Dot product, angle and (with proj:true) projection onto the line through a. */
VIZ.dot2d = (host, o = {}) => {
  let a = (o.a || [4, 1]).slice(), b = (o.b || [2, 3]).slice();
  const proj = !!o.proj;
  const B = board(host, 6);
  const span = line(B.lay, 'stroke:var(--or);stroke-width:.05;opacity:.45');
  const arc = poly(B.lay, 'stroke:var(--green);stroke-width:.07');
  const rl = dashed(B.lay, '--green', 0.08);
  const mk = poly(B.lay, 'stroke:var(--ink);stroke-width:.05');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const pa = arrow(B.lay, 'v4'), aa = arrow(B.lay, 'v1'), ba = arrow(B.lay, 'v2');
  const ha = handle(B, 'h1', 'Vector a', q => { a = q; draw(); });
  const hb = handle(B, 'h2', 'Vector b', q => { b = q; draw(); });
  const la = label(B, 'a'), lb = label(B, 'b'), lp = label(B, proj ? 'p' : '');
  const side = H('div', 'vzr', '', host);
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side), ex = H('p', '', '', side);
  presets(side, o.presets || (proj
    ? [['Acute', [[4, 1], [2, 3]]], ['Obtuse', [[4, 1], [-3, 2]]], ['Already on line', [[2, 1], [4, 2]]], ['Perpendicular', [[3, 1], [-1, 3]]]]
    : [['Acute', [[4, 1], [2, 3]]], ['Right angle', [[3, 1], [-1, 3]]], ['Obtuse', [[4, 1], [-3, 2]]], ['Same line', [[2, 1], [4, 2]]], ['Opposite', [[2, 1], [-4, -2]]]]),
    v => { a = v[0].slice(); b = v[1].slice(); draw(); });
  function draw() {
    ha.at(a[0], a[1]); hb.at(b[0], b[1]); aa([0, 0], a); ba([0, 0], b);
    tag(la, a); tag(lb, b);
    const d = dot(a, b), na = nrm(a), nb = nrm(b);
    if (proj) longLine(span, a); else show(span, false);
    if (!proj && na > EPS && nb > EPS) {
      const t1 = Math.atan2(a[1], a[0]); let dl = Math.atan2(b[1], b[0]) - t1;
      while (dl > Math.PI) dl -= 2 * Math.PI; while (dl <= -Math.PI) dl += 2 * Math.PI;
      const rr = Math.min(1, 0.4 * Math.min(na, nb)), P = [];
      for (let i = 0; i <= 30; i++) { const t = t1 + dl * i / 30; P.push([rr * Math.cos(t), rr * Math.sin(t)]); }
      set(arc, { points: pts(P), visibility: 'visible' });
    } else show(arc, false);
    if (!proj) {
      show(rl, false); show(mk, false); pa([0, 0], [0, 0]); lp(-9, -9);
      tex(mm, R`\mathbf a\cdot\mathbf b = (${G(a[0])})(${G(b[0])}) + (${G(a[1])})(${G(b[1])}) = ${G(d)}`);
      if (na < EPS || nb < EPS) { big.textContent = `a·b = ${F(d)}; the angle is undefined`; why.textContent = 'The zero vector is orthogonal to everything, but it has no direction, so it has no angle.'; ex.textContent = ''; return; }
      const c = clamp(d / (na * nb), -1, 1), th = Math.acos(c) * 180 / Math.PI;
      big.textContent = `a·b = ${F(d)}, so θ = ${F(th)}°`;
      why.textContent = Math.abs(d) < EPS ? 'Zero dot product: a and b are perpendicular.' : d > 0 ? 'Positive: the angle is acute (they lean the same way).' : 'Negative: the angle is obtuse (they lean apart).';
      ex.textContent = `‖a‖ = ${F(na)}, ‖b‖ = ${F(nb)}, cos θ = ${F(c)}. Cauchy–Schwarz: |a·b| = ${F(Math.abs(d))} ≤ ‖a‖‖b‖ = ${F(na * nb)}${Math.abs(Math.abs(d) - na * nb) < 1e-9 ? ' (equal: same line)' : ''}.`;
      return;
    }
    if (na < EPS) { pa([0, 0], [0, 0]); show(rl, false); show(mk, false); lp(-9, -9); tex(mm, R`\mathbf a = \mathbf 0`); big.textContent = 'a = 0: the "line" is just the origin, so p = 0.'; why.textContent = 'Drag a away from the origin.'; ex.textContent = ''; return; }
    const c = d / (na * na), p = sc(c, a), r = sub(b, p);
    pa([0, 0], p); tag(lp, p, -0.55);
    if (nrm(r) > EPS) seg(rl, p, b); else show(rl, false);
    rightMark(mk, p, nrm(p) > EPS ? sc(-1, p) : a, r);
    tex(mm, R`\mathbf p = \frac{\mathbf b\cdot\mathbf a}{\mathbf a\cdot\mathbf a}\,\mathbf a = \frac{${G(d)}}{${G(na * na)}}\,\mathbf a = ${col2(p)}`);
    big.textContent = `Distance from b to the line = ‖b − p‖ = ${F(nrm(r))}`;
    why.textContent = `Coefficient b·a/a·a = ${F(c)}. Signed component b·a/‖a‖ = ${F(d / na)}. Residual r = b − p = (${F(r[0])}, ${F(r[1])}), and r·a = ${F(Math.abs(dot(r, a)) < 1e-9 ? 0 : dot(r, a))} always.`;
    ex.textContent = c < 0 ? 'The coefficient is negative: p points against a.' : Math.abs(c) < EPS ? 'b is perpendicular to a, so its shadow is the zero vector.' : nrm(r) < EPS ? 'b already lies on the line: p = b and the distance is 0.' : 'Drag a longer or shorter along its line: p does not change.';
  }
  draw();
};

/* 2. p-norm balls and distances. dist:true adds a draggable centre a. */
VIZ.pnorm2d = (host, o = {}) => {
  const PS = [0.5, 1, 1.5, 2, 3, 4, 8, Infinity];
  let pi = PS.indexOf(o.p === undefined ? 2 : o.p); if (pi < 0) pi = 3;
  let v = (o.v || [3, 2]).slice(), c = (o.c || [0, 0]).slice();
  const dist = !!o.dist;
  const B = board(host, 6);
  const curve = st(E('polygon', {}, B.lay), 'fill:var(--blue);fill-opacity:.12;stroke:var(--blue);stroke-width:.08');
  const legs = poly(B.lay, 'stroke:var(--muted);stroke-width:.06;stroke-dasharray:.2 .12');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const va = arrow(B.lay, 'v1');
  const hc = dist ? handle(B, 'h2', 'Point a', q => { c = q; draw(); }) : null;
  const hv = handle(B, 'h1', dist ? 'Point b' : 'Vector v', q => { v = q; draw(); });
  const lv = label(B, dist ? 'b' : 'v'), lc = label(B, dist ? 'a' : '');
  const side = H('div', 'vzr', '', host);
  const pn = (w, p) => { const x = Math.abs(w[0]), y = Math.abs(w[1]); return p === Infinity ? Math.max(x, y) : Math.pow(Math.pow(x, p) + Math.pow(y, p), 1 / p); };
  const fmtP = i => PS[i] === Infinity ? '∞' : String(PS[i]);
  slider(side, 'p =', 0, 7, 1, pi, i => { pi = i; draw(); }, fmtP);
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  function draw() {
    const p = PS[pi], w = sub(v, c), Rr = pn(w, p);
    hv.at(v[0], v[1]); if (hc) hc.at(c[0], c[1]);
    va(c, v); lv(v[0] + 0.35, v[1] + 0.45); lc(c[0] - 0.35, c[1] - 0.6);
    set(legs, { points: pts([c, [v[0], c[1]], v]) });
    if (Rr < EPS) show(curve, false);
    else {
      const P = [];
      for (let k = 0; k < 240; k++) { const t = 2 * Math.PI * k / 240, u = [Math.cos(t), Math.sin(t)], s = Rr / pn(u, p); P.push(add(c, sc(s, u))); }
      set(curve, { points: pts(P), visibility: 'visible' });
    }
    const d = dist ? R`\mathbf b - \mathbf a = (${G(w[0])},\ ${G(w[1])})` : R`\mathbf v = (${G(w[0])},\ ${G(w[1])})`;
    tex(mm, R`${d}\\ \|\cdot\|_1 = ${G(pn(w, 1))},\quad \|\cdot\|_2 = ${G(pn(w, 2))},\quad \|\cdot\|_\infty = ${G(pn(w, Infinity))}`);
    big.textContent = (dist ? `d_${fmtP(pi)}(a, b) = ` : `‖v‖_${fmtP(pi)} = `) + F(Rr);
    why.textContent = p < 1 ? 'Below p = 1 the shape caves in (not convex) and the triangle inequality fails: (1,0) and (0,1) each have size 1, but their sum has size 4. Not a norm.'
      : p === 1 ? 'p = 1, Manhattan: add the two grey legs. Every point on the blue diamond is the same taxicab distance away.'
      : p === 2 ? 'p = 2, Euclidean: the straight-line length. The equal-distance set is a circle.'
      : p === Infinity ? 'p = ∞, Chebyshev: only the larger leg counts. The equal-distance set is a square.'
      : 'Between the diamond (p = 1) and the square (p = ∞): as p grows, the shape swells outward.';
  }
  draw();
};

/* 3. Orthogonal or not: M = s · Rotation(θ) · (Mirror) · Shear(k). */
VIZ.orth2d = (host, o = {}) => {
  let th = o.th ?? 30, refl = !!o.refl, s = o.s ?? 1, k = o.k ?? 0, x = (o.x || [3, 1]).slice();
  const B = board(host, 5);
  const circ = [], N = 120;
  for (let i = 0; i < N; i++) { const t = 2 * Math.PI * i / N; circ.push([2 * Math.cos(t), 2 * Math.sin(t)]); }
  st(E('polygon', { points: pts(circ) }, B.lay), 'fill:none;stroke:var(--muted);stroke-width:.05;stroke-dasharray:.2 .12');
  const img = st(E('polygon', {}, B.lay), 'fill:var(--blue);fill-opacity:.1;stroke:var(--blue);stroke-width:.08');
  const F1 = poly(B.lay, 'stroke:var(--red);stroke-width:.12'), F2 = poly(B.lay, 'stroke:var(--red);stroke-width:.12');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const xa = arrow(B.lay, 'v1'), ya = arrow(B.lay, 'v2');
  const hx = handle(B, 'h1', 'Input vector x', q => { x = q; draw(); });
  const lx = label(B, 'x'), ly = label(B, 'Mx');
  const side = H('div', 'vzr', '', host);
  const sT = slider(side, 'turn θ', -180, 180, 15, th, v => { th = v; draw(); }, v => F(v) + '°');
  const sS = slider(side, 'scale s', 0.5, 2, 0.25, s, v => { s = v; draw(); });
  const sK = slider(side, 'shear k', -1, 1, 0.25, k, v => { k = v; draw(); });
  const cb = H('p', '', '<label><input type="checkbox"> Mirror first (flip y)</label>', side).querySelector('input');
  cb.checked = refl; cb.addEventListener('change', () => { refl = cb.checked; draw(); });
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  presets(side, [['Rotation 30°', [30, 0, 1, 0]], ['Reflection', [0, 1, 1, 0]], ['Scale 2', [0, 0, 2, 0]], ['Shear', [0, 0, 1, 1]], ['Rotate 90°', [90, 0, 1, 0]]], v => {
    th = v[0]; refl = !!v[1]; s = v[2]; k = v[3]; sT(th); sS(s); sK(k); cb.checked = refl; draw();
  });
  function draw() {
    const t = th * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), f = refl ? -1 : 1;
    // R(θ)·diag(1,f)·[[1,k],[0,1]]
    const a11 = cs, a12 = -sn * f, a21 = sn, a22 = cs * f;
    const M = [s * a11, s * (a11 * k + a12), s * a21, s * (a21 * k + a22)].map(z => Math.abs(z) < 1e-12 ? 0 : z);
    const ap = p => [M[0] * p[0] + M[1] * p[1], M[2] * p[0] + M[3] * p[1]];
    set(img, { points: pts(circ.map(ap)) });
    set(F1, { points: pts([[0, 0], [0, 2], [1.2, 2]].map(ap)) }); set(F2, { points: pts([[0, 1], [0.8, 1]].map(ap)) });
    const y = ap(x);
    hx.at(x[0], x[1]); xa([0, 0], x); ya([0, 0], y); tag(lx, x); tag(ly, y, 0.6);
    const MtM = [M[0] * M[0] + M[2] * M[2], M[0] * M[1] + M[2] * M[3], M[0] * M[1] + M[2] * M[3], M[1] * M[1] + M[3] * M[3]];
    const det = M[0] * M[3] - M[1] * M[2];
    const ok = Math.abs(MtM[0] - 1) + Math.abs(MtM[1]) + Math.abs(MtM[3] - 1) < 1e-9;
    tex(mm, R`M = ${mat2(M)},\quad M^{\mathsf T}M = ${mat2(MtM)}`);
    big.textContent = ok ? `Orthogonal: MᵀM = I (det = ${F(det)})` : `Not orthogonal: MᵀM ≠ I (det = ${F(det)})`;
    why.textContent = `‖x‖ = ${F(nrm(x))}, ‖Mx‖ = ${F(nrm(y))}. ` + (ok ? (det > 0 ? 'A pure rotation: lengths, angles and the F’s handedness are kept.' : 'A reflection: lengths and angles kept, but the F is mirror-reversed.')
      : Math.abs(k) < EPS ? 'Uniform scaling keeps every angle but changes every length, so it is not orthogonal.' : Math.abs(Math.abs(det) - 1) < 1e-9 ? 'det = ±1, yet the circle became an ellipse: det alone does not test orthogonality.' : 'The dashed circle turns into an ellipse: lengths change.');
  }
  draw();
};

/* 4. Gram–Schmidt on two vectors, one step at a time. */
VIZ.gs2d = (host, o = {}) => {
  let v1 = (o.v1 || [3, 1]).slice(), v2 = (o.v2 || [2, 3]).slice(), step = o.step ?? 0;
  const B = board(host, 5);
  const circ = [];
  for (let i = 0; i < 120; i++) { const t = 2 * Math.PI * i / 120; circ.push([Math.cos(t), Math.sin(t)]); }
  const uc = st(E('polygon', { points: pts(circ) }, B.lay), 'fill:none;stroke:var(--muted);stroke-width:.05;stroke-dasharray:.15 .1');
  const span = line(B.lay, 'stroke:var(--or);stroke-width:.05;opacity:.45');
  const drop = dashed(B.lay, '--green', 0.08);
  const mk = poly(B.lay, 'stroke:var(--ink);stroke-width:.05');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const ap = arrow(B.lay, 'v4'), aw = arrow(B.lay, 'v3'), a1 = arrow(B.lay, 'v1'), a2 = arrow(B.lay, 'v2'), q1 = arrow(B.lay, 'v5'), q2 = arrow(B.lay, 'v5');
  const h1 = handle(B, 'h1', 'Vector v1', q => { v1 = q; draw(); });
  const h2 = handle(B, 'h2', 'Vector v2', q => { v2 = q; draw(); });
  const L1 = label(B, 'v₁'), L2 = label(B, 'v₂'), LW = label(B, 'w₂'), LQ1 = label(B, 'q₁'), LQ2 = label(B, 'q₂');
  const side = H('div', 'vzr', '', host);
  presets(side, [['◀ Back', -1], ['Next step ▶', 1], ['Restart', 0]], d => { step = d === 0 ? 0 : clamp(step + d, 0, 4); draw(); });
  const stp = H('p', '', '', side), mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  presets(side, [['Example', [[3, 1], [2, 3]]], ['Nearly parallel', [[3, 1], [3, 2]]], ['Dependent', [[2, 1], [-4, -2]]], ['Swap order', [[2, 3], [3, 1]]]], v => { v1 = v[0].slice(); v2 = v[1].slice(); draw(); });
  function draw() {
    h1.at(v1[0], v1[1]); h2.at(v2[0], v2[1]); a1([0, 0], v1); a2([0, 0], v2); tag(L1, v1); tag(L2, v2);
    stp.textContent = `Step ${step} of 4`;
    const n1 = nrm(v1);
    const off = () => { ap([0, 0], [0, 0]); aw([0, 0], [0, 0]); q1([0, 0], [0, 0]); q2([0, 0], [0, 0]); show(drop, false); show(mk, false); show(uc, false); LW(-9, -9); LQ1(-9, -9); LQ2(-9, -9); };
    off();
    if (step >= 1) longLine(span, v1); else show(span, false);
    if (n1 < EPS) { tex(mm, R`\mathbf v_1 = \mathbf 0`); big.textContent = 'v₁ = 0: start from a nonzero vector instead.'; why.textContent = 'The first input sets the first direction, so it must not be zero. If both inputs are zero, the span is {0} and the basis is empty.'; return; }
    const c = dot(v2, v1) / (n1 * n1), p = sc(c, v1), w2 = sub(v2, p), n2 = nrm(w2);
    if (step === 0) { tex(mm, R`\mathbf v_1 = ${col2(v1)},\ \mathbf v_2 = ${col2(v2)}`); big.textContent = 'Two input vectors, in this order.'; why.textContent = `They are ${Math.abs(dot(v1, v2)) < EPS ? 'already perpendicular' : 'not perpendicular (v₁·v₂ = ' + F(dot(v1, v2)) + ')'}. Press Next step.`; return; }
    if (step === 1) { tex(mm, R`\mathbf w_1 = \mathbf v_1 = ${col2(v1)}`); big.textContent = 'Keep the first vector as it is: w₁ = v₁.'; why.textContent = 'Its line (faint orange) is the first direction of the new basis.'; return; }
    ap([0, 0], p); seg(drop, v2, p); rightMark(mk, p, nrm(p) > EPS ? sc(-1, p) : v1, w2);
    if (step === 2) { tex(mm, R`\frac{\langle \mathbf v_2,\mathbf w_1\rangle}{\langle \mathbf w_1,\mathbf w_1\rangle}\mathbf w_1 = \frac{${G(dot(v2, v1))}}{${G(n1 * n1)}}\mathbf w_1 = ${col2(p)}`); big.textContent = 'Find the shadow of v₂ on the line of w₁ (blue).'; why.textContent = 'This is the part of v₂ that points along w₁. It is the projection of v₂ onto a line (chapter 5).'; return; }
    aw([0, 0], w2); tag(LW, w2);
    if (n2 < EPS) { tex(mm, R`\mathbf w_2 = \mathbf v_2 - ${col2(p)} = \mathbf 0`); big.textContent = 'w₂ = 0: v₂ lies on the line of v₁.'; why.textContent = 'There is no second independent direction. Never divide by ‖w₂‖ = 0: the span is just the line, with basis {q₁}.'; return; }
    if (step === 3) { tex(mm, R`\mathbf w_2 = \mathbf v_2 - ${col2(p)} = ${col2(w2)}`); big.textContent = `Subtract it: w₂ = v₂ − shadow (green). Check w₁·w₂ = ${F(Math.abs(dot(v1, w2)) < 1e-9 ? 0 : dot(v1, w2))} ✓`; why.textContent = 'What is left of v₂ is perpendicular to w₁, and w₁, w₂ still span the same plane as v₁, v₂.'; return; }
    show(uc, true);
    const u1 = sc(1 / n1, v1), u2 = sc(1 / n2, w2);
    q1([0, 0], u1); q2([0, 0], u2); LQ1(u1[0] * 1.45, u1[1] * 1.45 - 0.15); LQ2(u2[0] * 1.45, u2[1] * 1.45 - 0.15);
    tex(mm, R`\mathbf q_1 = \frac{\mathbf w_1}{${G(n1)}} = ${col2(u1)},\ \ \mathbf q_2 = \frac{\mathbf w_2}{${G(n2)}} = ${col2(u2)}`);
    big.textContent = 'Normalize: divide each by its length (red, on the unit circle).';
    why.textContent = 'q₁, q₂ are orthonormal: each has length 1 and q₁·q₂ = 0. Try “Swap order”: the result changes.';
  }
  draw();
};

/* 5. Inner product of two functions: the signed area under f·g. */
VIZ.funcip = (host, o = {}) => {
  const FN = {
    '1': t => 1, 't': t => t, 't²': t => t * t, '(3t² − 1)/2': t => (3 * t * t - 1) / 2,
    'sin t': Math.sin, 'cos t': Math.cos, 'sin 2t': t => Math.sin(2 * t), 'cos 2t': t => Math.cos(2 * t), 'sin 3t': t => Math.sin(3 * t), '|t|': Math.abs
  };
  let f = o.f || 'sin t', g = o.g || 'cos t';
  const a = o.a ?? -Math.PI, b = o.b ?? Math.PI, r = o.r ?? 4, sx = o.sx ?? 1;
  const B = board(host, r);
  const shade = st(E('polygon', {}, B.lay), 'fill:var(--green);fill-opacity:.25;stroke:none');
  const pf = poly(B.lay, 'stroke:var(--or);stroke-width:.07'), pg = poly(B.lay, 'stroke:var(--pu);stroke-width:.07'), pp = poly(B.lay, 'stroke:var(--green);stroke-width:.09');
  [a, b].forEach(t => seg(dashed(B.lay, '--muted', 0.04), [t * sx, -r], [t * sx, r]));
  const side = H('div', 'vzr', '', host);
  const mk = (lab, cur, setv) => {
    const p = H('p', '', `<label>${lab} <select></select></label>`, side), s = p.querySelector('select');
    (o.list || Object.keys(FN)).forEach(k => { const op = H('option', '', '', s); op.value = k; op.textContent = k; });
    s.value = cur; s.addEventListener('change', () => { setv(s.value); draw(); });
  };
  mk('<b style="color:var(--or)">f(t)</b> =', f, v => { f = v; });
  mk('<b style="color:var(--pu)">g(t)</b> =', g, v => { g = v; });
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  const integ = h => { const n = 2000, dt = (b - a) / n; let s = h(a) + h(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * h(a + i * dt); return s * dt / 3; };
  function draw() {
    const ff = FN[f], gg = FN[g], P = [], Q = [], S = [];
    for (let i = 0; i <= 200; i++) { const t = a + (b - a) * i / 200; P.push([t * sx, ff(t)]); Q.push([t * sx, gg(t)]); S.push([t * sx, ff(t) * gg(t)]); }
    set(pf, { points: pts(P) }); set(pg, { points: pts(Q) }); set(pp, { points: pts(S) });
    set(shade, { points: pts([[a * sx, 0], ...S, [b * sx, 0]]) });
    const ip = integ(t => ff(t) * gg(t)), nf = Math.sqrt(integ(t => ff(t) ** 2)), ng = Math.sqrt(integ(t => gg(t) ** 2));
    const z = Math.abs(ip) < 1e-6 ? 0 : ip;
    tex(mm, R`\langle f,g\rangle = \int_{${o.al || R`-\pi`}}^{${o.bl || R`\pi`}} f(t)\,g(t)\,dt \approx ${G(z)}`);
    big.textContent = z === 0 ? 'Orthogonal: the green area above the axis cancels the area below.' : `Not orthogonal: ⟨f, g⟩ ≈ ${F(z)}`;
    why.textContent = `‖f‖ ≈ ${F(nf)}, ‖g‖ ≈ ${F(ng)}` + (nf > EPS && ng > EPS ? `, so cos θ ≈ ${F(z / (nf * ng))}.` : '.') + ' Green curve = f·g; its signed area is the inner product.';
  }
  draw();
};

/* 6. Least-squares line: drag data points; residuals are perpendicular to the columns of A. */
VIZ.lsq2d = (host, o = {}) => {
  let P = (o.pts || [[-3, -2], [-1, 0], [1, 0], [3, 3]]).map(p => p.slice());
  const B = board(host, 5);
  const fit = line(B.lay, 'stroke:var(--blue);stroke-width:.09');
  const res = P.map(() => dashed(B.lay, '--red', 0.07));
  const hs = P.map((_, i) => handle(B, 'h2', 'Data point ' + (i + 1), q => { P[i] = q; draw(); }));
  const side = H('div', 'vzr', '', host);
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  presets(side, [['Example', [[-3, -2], [-1, 0], [1, 0], [3, 3]]], ['On a line', [[-3, -1], [-1, 0], [1, 1], [3, 2]]], ['Outlier', [[-3, -2], [-1, -1], [1, 0], [3, 4.5]]], ['Same x', [[1, -2], [1, 0], [1, 1], [1, 3]]]],
    v => { v.forEach((p, i) => { P[i] = p.slice(); }); draw(); });
  function draw() {
    P.forEach((p, i) => hs[i].at(p[0], p[1]));
    const n = P.length; let Sx = 0, Sxx = 0, Sy = 0, Sxy = 0;
    P.forEach(([x, y]) => { Sx += x; Sxx += x * x; Sy += y; Sxy += x * y; });
    const det = n * Sxx - Sx * Sx;
    tex(mm, R`A^{\mathsf T}A = \begin{bmatrix} ${n} & ${G(Sx)} \\ ${G(Sx)} & ${G(Sxx)} \end{bmatrix},\ A^{\mathsf T}\mathbf b = ${col2([Sy, Sxy])}`);
    if (Math.abs(det) < EPS) { show(fit, false); res.forEach(e => show(e, false)); big.textContent = 'AᵀA is singular: every point has the same x.'; why.textContent = 'The columns 1 and x of A are parallel, so the line is not determined uniquely (a vertical line is not of the form y = c₀ + c₁x).'; return; }
    const c1 = (n * Sxy - Sx * Sy) / det, c0 = (Sy - c1 * Sx) / n;
    longLine(fit, [1, c1], [0, c0]);
    let sse = 0, sr = 0, sxr = 0;
    P.forEach(([x, y], i) => { const yh = c0 + c1 * x, rr = y - yh; sse += rr * rr; sr += rr; sxr += x * rr; seg(res[i], [x, y], [x, yh]); });
    big.textContent = `Best line y = ${F(c0)} + ${F(c1)}x, squared error ${F(sse)}`;
    why.textContent = `Residuals (red) satisfy Σr = ${F(Math.abs(sr) < 1e-9 ? 0 : sr)} and Σx·r = ${F(Math.abs(sxr) < 1e-9 ? 0 : sxr)}: the residual vector is perpendicular to both columns of A. Drag a point to see the line react.`;
  }
  draw();
};
}
