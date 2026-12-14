// Eigen figures: eigen2d, charpoly, diag2d, powers2d, spectral2d. Load after viz.js.
{
const { E, set, H, G, F, tex, board, handle, arrow, label, presets } = VZ;
const EPS = 1e-9;
const st = (el, css) => { el.setAttribute('style', css); return el; };
const show = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
function longLine(el, p, d, k0 = 40) {
  const L = Math.hypot(d[0], d[1]);
  if (L < EPS) { show(el, false); return; }
  const k = k0 / L;
  set(el, { x1: p[0] - k * d[0], y1: p[1] - k * d[1], x2: p[0] + k * d[0], y2: p[1] + k * d[1], visibility: 'visible' });
}
const seg = (el, a, b) => set(el, { x1: a[0], y1: a[1], x2: b[0], y2: b[1], visibility: 'visible' });
const col2 = v => R`\begin{bmatrix} ${G(v[0])} \\ ${G(v[1])} \end{bmatrix}`;
const mat2 = m => R`\begin{bmatrix} ${G(m[0])} & ${G(m[1])} \\ ${G(m[2])} & ${G(m[3])} \end{bmatrix}`;
const dashed = (lay, c, w = 0.07, op = 1) => st(E('line', {}, lay), `stroke:var(${c});stroke-width:${w};stroke-dasharray:.22 .14;opacity:${op}`);
const sg = v => (v < 0 ? '- ' + G(-v) : '+ ' + G(v));
const mul = (m, v) => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]];
const nrm = v => Math.hypot(v[0], v[1]);

// Real eigen-data of a 2x2 matrix [a, b, c, d] (row by row).
function eig2(m) {
  const [a, b, c, d] = m, T = a + d, D = a * d - b * c, disc = T * T - 4 * D;
  const out = { T, D, disc, ls: [], vs: [], all: false };
  const vecFor = l => {
    const r1 = [a - l, b], r2 = [c, d - l];
    const r = nrm(r1) >= nrm(r2) ? r1 : r2;
    return nrm(r) < 1e-9 ? null : [-r[1], r[0]];
  };
  if (disc > 1e-9) {
    const s = Math.sqrt(disc);
    [(T + s) / 2, (T - s) / 2].forEach(l => { out.ls.push(l); out.vs.push(vecFor(l)); });
  } else if (Math.abs(disc) <= 1e-9) {
    const l = T / 2, v = vecFor(l);
    out.ls.push(l, l); out.vs.push(v);
    if (!v) out.all = true;
  }
  return out;
}
function eigText(e) {
  if (e.disc > 1e-9) return `two real eigenvalues, λ = ${F(e.ls[0])} and ${F(e.ls[1])}`;
  if (Math.abs(e.disc) <= 1e-9) return e.all ? `one eigenvalue λ = ${F(e.ls[0])}, and every nonzero vector is an eigenvector (A = λI)` : `one repeated eigenvalue λ = ${F(e.ls[0])}, but only one eigen-line`;
  return `no real eigenvalues: λ = ${F(e.T / 2)} ± ${F(Math.sqrt(-e.disc) / 2)}i, so no line stays put`;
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
function slider(side, lab, min, max, step, val, onIn, fmt = F) {
  const p = H('p', '', `<label>${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:9em;vertical-align:middle"> <b></b></label>`, side);
  const r = p.querySelector('input'), out = p.querySelector('b');
  r.setAttribute('aria-label', lab.replace(/<[^>]+>/g, ''));
  const show2 = () => { out.textContent = fmt(+r.value); };
  r.addEventListener('input', () => { show2(); onIn(+r.value); });
  show2();
  return v => { r.value = v; show2(); };
}

/* 1. Drag v and watch Av: eigenvectors are the inputs whose output stays on the same line. */
VIZ.eigen2d = (host, o = {}) => {
  let m = (o.m || [2, 1, 1, 2]).slice(), v = (o.v || [2, 0]).slice(), seeLines = !o.hide;
  const B = board(host, 6);
  const eL = [0, 1].map(() => st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.1;stroke-dasharray:.3 .18;opacity:.85'));
  const span = st(E('line', {}, B.lay), 'stroke:var(--or);stroke-width:.05;opacity:.35');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const av = arrow(B.lay, 'v2'), va = arrow(B.lay, 'v1');
  const h = handle(B, 'h1', 'Input vector v', q => { v = q; draw(); });
  const lv = label(B, 'v'), lA = label(B, 'Av');
  const side = H('div', 'vzr', '', host);
  const fill = matInputs(side, () => m, q => { m = q; }, () => draw());
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side), eg = H('p', '', '', side);
  const tg = H('p', '', '<label><input type="checkbox"> Show the eigen-lines (green)</label>', side).querySelector('input');
  tg.checked = seeLines; tg.addEventListener('change', () => { seeLines = tg.checked; draw(); });
  presets(side, o.presets || [['Symmetric', [2, 1, 1, 2]], ['Unequal', [4, 1, 2, 3]], ['Shear', [1, 1, 0, 1]], ['Rotate 90°', [0, -1, 1, 0]], ['Mirror', [0, 1, 1, 0]], ['Project', [1, 0, 0, 0]]], val => { m = val.slice(); fill(); draw(); });
  function draw() {
    const w = mul(m, v), e = eig2(m);
    h.at(v[0], v[1]); va([0, 0], v); av([0, 0], w);
    lv(v[0] + 0.3, v[1] + 0.45); lA(w[0] + 0.3, w[1] - 0.55);
    longLine(span, [0, 0], v);
    for (let i = 0; i < 2; i++) { const d = e.vs[i]; if (seeLines && d && !e.all) longLine(eL[i], [0, 0], d); else show(eL[i], false); }
    tex(mm, R`A\mathbf v = ${mat2(m)}${col2(v)} = ${col2(w)}`);
    const nv = nrm(v), cr = v[0] * w[1] - v[1] * w[0];
    if (nv < EPS) { big.textContent = 'v = 0 is never an eigenvector'; why.textContent = 'A0 = λ0 for every λ, so the zero vector would give no information. Drag v away from the origin.'; }
    else if (Math.abs(cr) < 1e-6 * (1 + nrm(w)) * nv) {
      const lam = (v[0] * w[0] + v[1] * w[1]) / (nv * nv);
      big.textContent = `Eigenvector! Av = ${F(lam)}·v`;
      why.textContent = Math.abs(lam) < 1e-9 ? 'λ = 0: v is squashed to the origin. A is singular.' : lam < 0 ? `λ is negative, so Av points the opposite way along the same line${Math.abs(lam) === 1 ? '' : ' and is rescaled'}.` : Math.abs(lam - 1) < 1e-9 ? 'λ = 1: v is left exactly where it was.' : lam > 1 ? 'λ > 1: v is stretched along its own line.' : '0 < λ < 1: v is shrunk along its own line.';
    } else { big.textContent = 'Not an eigenvector'; why.textContent = 'Av has left the faint orange line through v: the matrix turned it. Keep dragging.'; }
    eg.textContent = `T = ${F(e.T)}, D = ${F(e.D)}, T² − 4D = ${F(e.disc)}: ${eigText(e)}.`;
  }
  fill(); draw();
};

/* 2. The characteristic polynomial as a graph; its roots are the eigenvalues. */
VIZ.charpoly = (host, o = {}) => {
  let T = o.T ?? 5, D = o.D ?? 6;
  const cf = o.c || null; // monic coefficients, highest power first, e.g. [1, -6, 11, -6]
  const B = board(host, 6);
  const path = st(E('path', {}, B.lay), 'fill:none;stroke:var(--blue);stroke-width:.1');
  const dots = [0, 1, 2, 3].map(() => st(E('circle', { r: 0.18 }, B.lay), 'fill:var(--red)'));
  label(B, 'λ')(5.55, 0.55); label(B, 'p(λ)')(0.35, 5.6);
  const side = H('div', 'vzr', '', host);
  let sT, sD;
  if (!cf) {
    sT = slider(side, 'T (trace)', -6, 6, 0.5, T, x => { T = x; draw(); });
    sD = slider(side, 'D (det)', -9, 9, 0.5, D, x => { D = x; draw(); });
  }
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  if (!cf) presets(side, [['Two real', [5, 6]], ['Repeated', [4, 4]], ['Complex', [2, 5]], ['Zero root', [3, 0]], ['Opposite signs', [1, -6]]], v => { T = v[0]; D = v[1]; sT(T); sD(D); draw(); });
  const p = x => cf ? cf.reduce((s, c) => s * x + c, 0) : x * x - T * x + D;
  function roots() {
    if (!cf) {
      const disc = T * T - 4 * D;
      if (disc > 1e-9) { const s = Math.sqrt(disc); return [(T - s) / 2, (T + s) / 2]; }
      return Math.abs(disc) <= 1e-9 ? [T / 2] : [];
    }
    const out = [], h = 0.001;
    for (let x = -7; x < 7; x += h) {
      const a = p(x), b = p(x + h);
      if (a === 0) { out.push(x); continue; }
      if (a * b < 0) { let lo = x, hi = x + h; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; (p(lo) * p(mid) <= 0) ? hi = mid : lo = mid; } out.push((lo + hi) / 2); }
      else if (Math.abs(b) < 1e-6 && (p(x + 2 * h) - b) * (b - a) < 0) out.push(x + h);
    }
    return out.filter((r, i) => i === 0 || Math.abs(r - out[i - 1]) > 0.01);
  }
  function draw() {
    let d = '';
    for (let x = -6.5; x <= 6.5001; x += 0.05) { const y = Math.max(-40, Math.min(40, p(x))); d += (d ? ' L ' : 'M ') + x.toFixed(3) + ' ' + y.toFixed(3); }
    set(path, { d });
    const rs = roots();
    dots.forEach((c, i) => { if (i < rs.length && Math.abs(rs[i]) < 6.3) { set(c, { cx: rs[i], cy: 0 }); show(c, true); } else show(c, false); });
    if (cf) {
      const deg = cf.length - 1;
      tex(mm, R`p(\lambda) = ` + cf.map((c, i) => { const k = deg - i; if (c === 0) return ''; const s = c < 0 ? ' - ' : (i ? ' + ' : ''); const a = Math.abs(c); const co = (a === 1 && k > 0) ? '' : G(a); return s + co + (k > 1 ? R`\lambda^{${k}}` : k === 1 ? R`\lambda` : ''); }).join(''));
      big.textContent = rs.length ? 'Real roots (eigenvalues): ' + rs.map(F).join(', ') : 'No real roots';
      why.textContent = 'Red dots are where the graph crosses or touches the λ-axis. A touch without crossing is a repeated root.';
      return;
    }
    const disc = T * T - 4 * D;
    tex(mm, R`\lambda^2 - (${G(T)})\lambda + (${G(D)}) = 0,\quad T^2-4D = ${G(disc)}`);
    if (disc > 1e-9) { big.textContent = `Two real eigenvalues: ${F(rs[0])} and ${F(rs[1])}`; why.textContent = `Check: sum ${F(rs[0] + rs[1])} = T and product ${F(rs[0] * rs[1])} = D.${Math.abs(D) < 1e-9 ? ' D = 0, so 0 is an eigenvalue: the matrix is singular.' : D < 0 ? ' D < 0 forces one positive and one negative eigenvalue.' : ''}`; }
    else if (Math.abs(disc) <= 1e-9) { big.textContent = `One repeated eigenvalue: ${F(T / 2)}`; why.textContent = 'The parabola just touches the axis. Algebraic multiplicity 2; the eigenvectors still have to be counted separately.'; }
    else { big.textContent = `Complex pair: ${F(T / 2)} ± ${F(Math.sqrt(-disc) / 2)}i`; why.textContent = 'The parabola never reaches the axis, so there is no real eigenvalue. Over ℂ there are still two roots.'; }
  }
  draw();
};

/* 3. A = P D P^{-1}: in eigen-coordinates the matrix only stretches each axis. */
VIZ.diag2d = (host, o = {}) => {
  let P = (o.P || [[1, 1], [1, -1]]).map(c => c.slice()), L = (o.l || [2, 0.5]).slice(), x = (o.x || [2, 0]).slice();
  const B = board(host, 6);
  const fam = [];
  for (let i = 0; i < 26; i++) fam.push(st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.035;opacity:.45'));
  const ev = [0, 1].map(() => st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.16;stroke-linecap:round'));
  const xd = [0, 1].map(() => dashed(B.lay, '--or', 0.06)), yd = [0, 1].map(() => dashed(B.lay, '--pu', 0.06));
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const ay = arrow(B.lay, 'v2'), ax = arrow(B.lay, 'v1');
  const h = handle(B, 'h1', 'Input vector x', q => { x = q; draw(); });
  const lx = label(B, 'x'), ly = label(B, 'Ax'), l1 = label(B, 'v₁'), l2 = label(B, 'v₂');
  const side = H('div', 'vzr', '', host);
  const s1 = slider(side, 'λ₁', -2, 3, 0.25, L[0], v => { L[0] = v; draw(); });
  const s2 = slider(side, 'λ₂', -2, 3, 0.25, L[1], v => { L[1] = v; draw(); });
  const mm = H('div', 'm', '', side), m2 = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  presets(side, [['v₁=(1,1), v₂=(1,−1)', [[1, 1], [1, -1]]], ['v₁=(1,1), v₂=(1,−2)', [[1, 1], [1, -2]]], ['v₁=(2,1), v₂=(0,1)', [[2, 1], [0, 1]]]], val => { P = val.map(c => c.slice()); draw(); });
  function draw() {
    const [v1, v2] = P, det = v1[0] * v2[1] - v2[0] * v1[1];
    const c = [(v2[1] * x[0] - v2[0] * x[1]) / det, (-v1[1] * x[0] + v1[0] * x[1]) / det];
    const dc = [L[0] * c[0], L[1] * c[1]];
    const y = [dc[0] * v1[0] + dc[1] * v2[0], dc[0] * v1[1] + dc[1] * v2[1]];
    for (let i = 0; i < 13; i++) { const t = i - 6; longLine(fam[i], [t * v2[0], t * v2[1]], v1); longLine(fam[13 + i], [t * v1[0], t * v1[1]], v2); }
    seg(ev[0], [0, 0], v1); seg(ev[1], [0, 0], v2); l1(v1[0] + 0.25, v1[1] + 0.5); l2(v2[0] + 0.25, v2[1] - 0.4);
    const cx1 = [c[0] * v1[0], c[0] * v1[1]], cx2 = [c[1] * v2[0], c[1] * v2[1]];
    const cy1 = [dc[0] * v1[0], dc[0] * v1[1]], cy2 = [dc[1] * v2[0], dc[1] * v2[1]];
    seg(xd[0], cx1, x); seg(xd[1], cx2, x); seg(yd[0], cy1, y); seg(yd[1], cy2, y);
    h.at(x[0], x[1]); ax([0, 0], x); ay([0, 0], y); lx(x[0] + 0.3, x[1] + 0.45); ly(y[0] + 0.3, y[1] - 0.55);
    const Pm = [v1[0], v2[0], v1[1], v2[1]], Pi = [v2[1] / det, -v2[0] / det, -v1[1] / det, v1[0] / det];
    const PD = [Pm[0] * L[0], Pm[1] * L[1], Pm[2] * L[0], Pm[3] * L[1]];
    const A = [PD[0] * Pi[0] + PD[1] * Pi[2], PD[0] * Pi[1] + PD[1] * Pi[3], PD[2] * Pi[0] + PD[3] * Pi[2], PD[2] * Pi[1] + PD[3] * Pi[3]];
    tex(mm, R`A = PDP^{-1} = ${mat2(Pm)}\begin{bmatrix} ${G(L[0])} & 0 \\ 0 & ${G(L[1])} \end{bmatrix}P^{-1} = ${mat2(A)}`);
    tex(m2, R`\mathbf c = P^{-1}\mathbf x = ${col2(c)},\; D\mathbf c = ${col2(dc)},\; A\mathbf x = P(D\mathbf c) = ${col2(y)}`);
    big.textContent = `x = ${F(c[0])}·v₁ + ${F(c[1])}·v₂  →  Ax = ${F(dc[0])}·v₁ + ${F(dc[1])}·v₂`;
    why.textContent = 'P⁻¹ reads off the eigen-coordinates (the orange dashed parallelogram). D multiplies each coordinate by its own λ. P rebuilds the output (purple parallelogram). The green grid of eigen-directions is only stretched, never sheared.';
  }
  draw();
};

/* 4. Repeated multiplication: x, Ax, A²x, … lines up with the dominant eigenvector. */
VIZ.powers2d = (host, o = {}) => {
  let m = (o.m || [0.9, 0.2, 0.1, 0.8]).slice(), x0 = (o.x || [5, 0]).slice(), K = o.k ?? 6;
  const B = board(host, 6);
  const eL = [0, 1].map(() => st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.09;stroke-dasharray:.3 .18;opacity:.8'));
  const path = st(E('path', {}, B.lay), 'fill:none;stroke:var(--pu);stroke-width:.05;opacity:.7');
  const dots = []; for (let i = 0; i <= 20; i++) dots.push(st(E('circle', { r: 0.11 }, B.lay), 'fill:var(--pu)'));
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const ax = arrow(B.lay, 'v1'), ak = arrow(B.lay, 'v2');
  const h = handle(B, 'h1', 'Starting vector x₀', q => { x0 = q; draw(); });
  const l0 = label(B, 'x₀'), lk = label(B, 'xₖ');
  const side = H('div', 'vzr', '', host);
  const fill = matInputs(side, () => m, q => { m = q; }, () => draw());
  const sk = slider(side, 'k (steps)', 0, 20, 1, K, v => { K = v; draw(); }, v => String(v));
  const mm = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  const c30 = Math.cos(Math.PI / 6) * 0.9, s30 = Math.sin(Math.PI / 6) * 0.9;
  presets(side, [['Markov', [[0.9, 0.2, 0.1, 0.8], [5, 0]]], ['Grow + shrink', [[1.25, 0.75, 0.75, 1.25], [1, 0]]], ['Decay', [[0.7, 0.2, 0.2, 0.7], [4, 1]]], ['Fibonacci', [[0, 1, 1, 1], [0, 1]]], ['Spiral', [[c30, -s30, s30, c30], [5, 0]]], ['Flip', [[-1.1, 0, 0, 0.5], [1, 4]]]], val => { m = val[0].slice(); x0 = val[1].slice(); fill(); draw(); });
  function draw() {
    const e = eig2(m), pts = [x0.slice()];
    for (let i = 1; i <= K; i++) pts.push(mul(m, pts[i - 1]));
    for (let i = 0; i < 2; i++) { const d = e.vs[i]; if (d && !e.all) longLine(eL[i], [0, 0], d); else show(eL[i], false); }
    let d = ''; pts.forEach((p, i) => { const q = [Math.max(-60, Math.min(60, p[0])), Math.max(-60, Math.min(60, p[1]))]; d += (i ? ' L ' : 'M ') + q[0].toFixed(3) + ' ' + q[1].toFixed(3); });
    set(path, { d });
    dots.forEach((c, i) => { if (i <= K && i > 0) { set(c, { cx: Math.max(-60, Math.min(60, pts[i][0])), cy: Math.max(-60, Math.min(60, pts[i][1])) }); show(c, true); } else show(c, false); });
    const xk = pts[K];
    h.at(x0[0], x0[1]); ax([0, 0], x0); l0(x0[0] + 0.3, x0[1] + 0.45);
    if (K > 0) { ak([0, 0], [Math.max(-60, Math.min(60, xk[0])), Math.max(-60, Math.min(60, xk[1]))]); lk(Math.max(-5.6, Math.min(5.6, xk[0] + 0.3)), Math.max(-5.6, Math.min(5.6, xk[1] - 0.55))); } else { ak([0, 0], [0, 0]); lk(99, 99); }
    tex(mm, R`\mathbf x_{${K}} = A^{${K}}\mathbf x_0 = ${col2(xk)}`);
    const r = K > 0 && nrm(pts[K - 1]) > EPS ? nrm(xk) / nrm(pts[K - 1]) : NaN;
    big.textContent = isNaN(r) ? 'Raise k to start multiplying.' : `Length ratio ‖xₖ‖/‖xₖ₋₁‖ = ${F(r)}`;
    if (e.disc > 1e-9) {
      const i = Math.abs(e.ls[0]) >= Math.abs(e.ls[1]) ? 0 : 1, v = e.vs[i];
      const ang = v && nrm(xk) > EPS ? Math.acos(Math.min(1, Math.abs(v[0] * xk[0] + v[1] * xk[1]) / (nrm(v) * nrm(xk)))) * 180 / Math.PI : NaN;
      why.textContent = Math.abs(Math.abs(e.ls[0]) - Math.abs(e.ls[1])) < 1e-9 ? `Both eigenvalues (${F(e.ls[0])}, ${F(e.ls[1])}) have the same size, so neither direction wins.` : `Eigenvalues ${F(e.ls[0])} and ${F(e.ls[1])}. The bigger one in size, ${F(e.ls[i])}, wins: xₖ is ${isNaN(ang) ? '—' : F(ang) + '°'} off its eigen-line, and the length ratio tends to ${F(Math.abs(e.ls[i]))}.`;
    } else if (e.disc < -1e-9) why.textContent = `Complex eigenvalues of size √D = ${F(Math.sqrt(e.D))}: the points spiral (${Math.sqrt(e.D) < 1 ? 'inward' : Math.sqrt(e.D) > 1 ? 'outward' : 'round a circle'}) instead of settling on a line.`;
    else why.textContent = 'Repeated eigenvalue ' + F(e.ls[0]) + (e.all ? ': A is a multiple of I, so every direction is kept.' : ': only one eigen-line, approached slowly.');
  }
  fill(); draw();
};

/* 5. Symmetric matrices: S = Q D Qᵀ. Perpendicular eigen-axes, the ellipse of S, and optional level curves of xᵀSx. */
VIZ.spectral2d = (host, o = {}) => {
  let th = o.th ?? 30, L = (o.l || [3, 1]).slice(), x = (o.x || [2, 1]).slice(), form = !!o.form;
  const B = board(host, 5);
  const circ = st(E('circle', { cx: 0, cy: 0, r: 1 }, B.lay), 'fill:none;stroke:var(--muted);stroke-width:.04;stroke-dasharray:.12 .1');
  const lev = []; for (let i = 0; i < 6; i++) lev.push(st(E('path', {}, B.lay), 'fill:none;stroke:var(--blue);stroke-width:.05;opacity:.75'));
  const ell = st(E('path', {}, B.lay), 'fill:var(--pu);fill-opacity:.08;stroke:var(--pu);stroke-width:.07');
  const axl = [0, 1].map(() => st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.06;opacity:.6'));
  const qa = [0, 1].map(() => st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.16;stroke-linecap:round'));
  const pd = [0, 1].map(() => dashed(B.lay, '--or', 0.05));
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const ay = arrow(B.lay, 'v2'), ax = arrow(B.lay, 'v1');
  const h = handle(B, 'h1', 'Vector x', q => { x = q; draw(); });
  const lx = label(B, 'x'), ly = label(B, 'Sx'), lq1 = label(B, 'q₁'), lq2 = label(B, 'q₂');
  const side = H('div', 'vzr', '', host);
  slider(side, 'angle of q₁', 0, 180, 5, th, v => { th = v; draw(); }, v => v + '°');
  const s1 = slider(side, 'λ₁', -3, 3, 0.25, L[0], v => { L[0] = v; draw(); });
  const s2 = slider(side, 'λ₂', -3, 3, 0.25, L[1], v => { L[1] = v; draw(); });
  const tg = H('p', '', '<label><input type="checkbox"> Show level curves of xᵀSx (blue)</label>', side).querySelector('input');
  tg.checked = form; tg.addEventListener('change', () => { form = tg.checked; draw(); });
  const mm = H('div', 'm', '', side), m2 = H('div', 'm', '', side), big = H('p', 'big', '', side), why = H('p', '', '', side);
  presets(side, [['Positive definite', [3, 1]], ['Semidefinite', [2, 0]], ['Indefinite', [2, -1]], ['Negative definite', [-1, -2.5]]], v => { L = v.slice(); s1(L[0]); s2(L[1]); draw(); });
  function draw() {
    const t = th * Math.PI / 180, q1 = [Math.cos(t), Math.sin(t)], q2 = [-Math.sin(t), Math.cos(t)];
    const S = [L[0] * q1[0] * q1[0] + L[1] * q2[0] * q2[0], L[0] * q1[0] * q1[1] + L[1] * q2[0] * q2[1], 0, L[0] * q1[1] * q1[1] + L[1] * q2[1] * q2[1]];
    S[2] = S[1];
    let d = '';
    for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI, p = mul(S, [Math.cos(a), Math.sin(a)]); d += (i ? ' L ' : 'M ') + p[0].toFixed(3) + ' ' + p[1].toFixed(3); }
    set(ell, { d: d + ' Z' });
    longLine(axl[0], [0, 0], q1); longLine(axl[1], [0, 0], q2);
    seg(qa[0], [0, 0], q1); seg(qa[1], [0, 0], q2);
    lq1(q1[0] * 1.35 + 0.1, q1[1] * 1.35 + 0.2); lq2(q2[0] * 1.35 + 0.1, q2[1] * 1.35 + 0.2);
    const levels = [1, 4, 9, -1, -4, -9];
    lev.forEach((pth, j) => {
      if (!form) { show(pth, false); return; }
      const c = levels[j]; let dd = '', pen = false;
      for (let i = 0; i <= 720; i++) {
        const a = i / 720 * 2 * Math.PI, u = [Math.cos(a) * q1[0] + Math.sin(a) * q2[0], Math.cos(a) * q1[1] + Math.sin(a) * q2[1]];
        const g = L[0] * Math.cos(a) ** 2 + L[1] * Math.sin(a) ** 2, rr = g * c > 0 ? Math.sqrt(c / g) : Infinity;
        if (rr < 9) { dd += (pen ? ' L ' : ' M ') + (rr * u[0]).toFixed(3) + ' ' + (rr * u[1]).toFixed(3); pen = true; } else pen = false;
      }
      set(pth, { d: dd.trim() || 'M 0 0' }); show(pth, !!dd);
    });
    const y = mul(S, x), c1 = q1[0] * x[0] + q1[1] * x[1], c2 = q2[0] * x[0] + q2[1] * x[1];
    seg(pd[0], [c1 * q1[0], c1 * q1[1]], x); seg(pd[1], [c2 * q2[0], c2 * q2[1]], x);
    h.at(x[0], x[1]); ax([0, 0], x); ay([0, 0], y); lx(x[0] + 0.3, x[1] + 0.45); ly(y[0] + 0.3, y[1] - 0.5);
    tex(mm, R`S = QDQ^{\mathsf T} = ${mat2(S)} = ${G(L[0])}\,\mathbf q_1\mathbf q_1^{\mathsf T} ${sg(L[1])}\,\mathbf q_2\mathbf q_2^{\mathsf T}`);
    const qf = x[0] * y[0] + x[1] * y[1];
    tex(m2, R`\mathbf q_1^{\mathsf T}\mathbf x = ${G(c1)},\ \mathbf q_2^{\mathsf T}\mathbf x = ${G(c2)},\quad \mathbf x^{\mathsf T}S\mathbf x = ${G(L[0])}(${G(c1)})^2 ${sg(L[1])}(${G(c2)})^2 = ${G(qf)}`);
    const mn = Math.min(...L), mx = Math.max(...L);
    big.textContent = mn > 0 ? 'Positive definite: xᵀSx > 0 for every x ≠ 0' : mx < 0 ? 'Negative definite: xᵀSx < 0 for every x ≠ 0' : mn === 0 && mx > 0 ? 'Positive semidefinite: xᵀSx ≥ 0, zero along an eigen-axis' : mx === 0 && mn < 0 ? 'Negative semidefinite' : mn === 0 && mx === 0 ? 'The zero matrix' : 'Indefinite: xᵀSx takes both signs';
    why.textContent = 'The green axes are always perpendicular. The purple curve is where S sends the unit circle: an ellipse whose half-axes lie along q₁ and q₂ with lengths |λ₁| and |λ₂|.' + (form ? ' Blue curves: xᵀSx = ±1, ±4, ±9 (ellipses when definite, hyperbolas when indefinite).' : '');
  }
  draw();
};
}
