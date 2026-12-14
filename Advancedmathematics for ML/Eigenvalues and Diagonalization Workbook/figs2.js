// Vector-space figures: span2d, coords2d, subset2d, map2d, rreflab. Load after viz.js and figs.js.
{
const { E, set, H, G, F, tex, board, handle, arrow, label, presets } = VZ;
const EPS = 1e-9;
const st = (el, css) => { el.setAttribute('style', css); return el; };
const show = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
function longLine(el, p, d) {
  const L = Math.hypot(d[0], d[1]);
  if (L < EPS) { show(el, false); return; }
  const k = 40 / L;
  set(el, { x1: p[0] - k * d[0], y1: p[1] - k * d[1], x2: p[0] + k * d[0], y2: p[1] + k * d[1], visibility: 'visible' });
}
const col2 = v => R`\begin{bmatrix} ${G(v[0])} \\ ${G(v[1])} \end{bmatrix}`;
const dash = (lay, c) => st(E('line', {}, lay), `stroke:var(${c});stroke-width:.07;stroke-dasharray:.22 .14`);

/* Linear combinations of two vectors and the span they fill */
VIZ.span2d = (host, o = {}) => {
  const B = board(host, 6);
  let a = (o.a || [2, 1]).slice(), b = (o.b || [-1, 2]).slice(), c1 = o.c1 ?? 1.5, c2 = o.c2 ?? 1;
  const plane = st(E('rect', { x: -6, y: -6, width: 12, height: 12 }, B.lay), 'fill:var(--blue);opacity:.09');
  const sl = st(E('line', {}, B.lay), 'stroke:var(--blue);stroke-width:.16;opacity:.45');
  const p1 = dash(B.lay, '--or'), p2 = dash(B.lay, '--pu');
  const av = arrow(B.lay, 'v1'), bv = arrow(B.lay, 'v2');
  const dot = E('circle', { r: 0.2, class: 'ix' }, B.lay);
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const ha = handle(B, 'h1', 'Tip of v1 (orange)', q => { a = q; draw(); });
  const hb = handle(B, 'h2', 'Tip of v2 (purple)', q => { b = q; draw(); });
  const la = label(B, 'v₁'), lb = label(B, 'v₂'), lr = label(B, 'c₁v₁+c₂v₂');
  const side = H('div', 'vzr', '<label class="sl">c₁ = <span class="t1"></span><input type="range" min="-3" max="3" step="0.25" aria-label="Coefficient c1"></label><label class="sl">c₂ = <span class="t2"></span><input type="range" min="-3" max="3" step="0.25" aria-label="Coefficient c2"></label><div class="m"></div><p class="big"></p><p class="why"></p>', host);
  const [r1, r2] = side.querySelectorAll('input');
  const t1 = side.querySelector('.t1'), t2 = side.querySelector('.t2'), m = side.querySelector('.m'), big = side.querySelector('.big'), why = side.querySelector('.why');
  r1.value = c1; r2.value = c2;
  r1.addEventListener('input', () => { c1 = +r1.value; draw(); });
  r2.addEventListener('input', () => { c2 = +r2.value; draw(); });
  presets(side, [['Independent', [[2, 1], [-1, 2]]], ['Parallel', [[2, 1], [-4, -2]]], ['One is zero', [[2, 1], [0, 0]]], ['e₁, e₂', [[1, 0], [0, 1]]]], v => { a = v[0].slice(); b = v[1].slice(); draw(); });
  function draw() {
    ha.at(a[0], a[1]); hb.at(b[0], b[1]);
    t1.textContent = F(c1); t2.textContent = F(c2);
    const D = a[0] * b[1] - a[1] * b[0], za = Math.hypot(a[0], a[1]) < EPS, zb = Math.hypot(b[0], b[1]) < EPS;
    const s = [c1 * a[0], c1 * a[1]], r = [s[0] + c2 * b[0], s[1] + c2 * b[1]];
    show(plane, Math.abs(D) > EPS);
    if (Math.abs(D) > EPS || (za && zb)) show(sl, false); else longLine(sl, [0, 0], za ? b : a);
    set(p1, { x1: 0, y1: 0, x2: s[0], y2: s[1] }); set(p2, { x1: s[0], y1: s[1], x2: r[0], y2: r[1] });
    av([0, 0], a); bv([0, 0], b); set(dot, { cx: r[0], cy: r[1] });
    la(a[0] + 0.35, a[1] + 0.45); lb(b[0] + 0.35, b[1] + 0.45); lr(r[0] + 0.3, r[1] - 0.6);
    tex(m, R`${G(c1)}${col2(a)} + ${G(c2)}${col2(b)} = ${col2(r)}`);
    if (Math.abs(D) > EPS) {
      big.textContent = 'Span{v₁, v₂} = the whole plane ℝ² (shaded)';
      why.textContent = `The arrows are not parallel (a₁b₂ − a₂b₁ = ${F(D)} ≠ 0), so they are independent. Move the sliders: the red dot can reach any point.`;
    } else if (za && zb) {
      big.textContent = 'Span = {0}: a single point';
      why.textContent = 'Both vectors are zero, so every combination is the zero vector. The set is dependent.';
    } else {
      big.textContent = 'Span = one line through the origin (blue)';
      why.textContent = za || zb ? 'One vector is zero and adds nothing, so the set is dependent. The span is the line of the other vector.' : 'The arrows are parallel: one is a multiple of the other, so the set is dependent. Whatever c₁ and c₂ are, the red dot stays on the line.';
    }
  }
  draw();
};

/* Coordinates of x in an ordered basis (b1, b2), read off a slanted grid; optional second basis C */
VIZ.coords2d = (host, o = {}) => {
  const B = board(host, 6);
  let b1 = (o.b1 || [2, 1]).slice(), b2 = (o.b2 || [-1, 1]).slice(), x = (o.x || [1, 4]).slice();
  const C = o.C || null;
  const grid = E('g', {}, B.lay);
  const p1 = dash(B.lay, '--or'), p2 = dash(B.lay, '--pu');
  if (C) C.forEach(c => st(E('line', { x1: 0, y1: 0, x2: c[0], y2: c[1] }, B.lay), 'stroke:var(--green);stroke-width:.12'));
  const a1 = arrow(B.lay, 'v1'), a2 = arrow(B.lay, 'v2');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const hx = handle(B, 'h0', 'The vector x', q => { x = q; draw(); });
  const h1 = handle(B, 'h1', 'Basis vector b1 (orange)', q => { b1 = q; draw(); });
  const h2 = handle(B, 'h2', 'Basis vector b2 (purple)', q => { b2 = q; draw(); });
  const l1 = label(B, 'b₁'), l2 = label(B, 'b₂'), lx = label(B, 'x');
  if (C) { const lc = [label(B, 'c₁'), label(B, 'c₂')]; C.forEach((c, i) => lc[i](c[0] + 0.3, c[1] - 0.5)); }
  const side = H('div', 'vzr', '<div class="m mS"></div><div class="m mX"></div><p class="big"></p><p class="why"></p><div class="m mC"></div>', host);
  const mS = side.querySelector('.mS'), mX = side.querySelector('.mX'), big = side.querySelector('.big'), why = side.querySelector('.why'), mC = side.querySelector('.mC');
  presets(side, [['Standard', [[1, 0], [0, 1]]], ['Slanted', [[2, 1], [-1, 1]]], ['Stretched', [[2, 0], [0, 0.5]]], ['Parallel (broken)', [[2, 1], [-2, -1]]]], v => { b1 = v[0].slice(); b2 = v[1].slice(); draw(); });
  function draw() {
    h1.at(b1[0], b1[1]); h2.at(b2[0], b2[1]); hx.at(x[0], x[1]);
    a1([0, 0], b1); a2([0, 0], b2);
    l1(b1[0] + 0.3, b1[1] + 0.45); l2(b2[0] + 0.3, b2[1] + 0.45); lx(x[0] + 0.35, x[1] + 0.35);
    grid.replaceChildren();
    const D = b1[0] * b2[1] - b1[1] * b2[0];
    tex(mS, R`S_{\mathcal B} = [\,\mathbf b_1\ \mathbf b_2\,] = \begin{bmatrix} ${G(b1[0])} & ${G(b2[0])} \\ ${G(b1[1])} & ${G(b2[1])} \end{bmatrix}`);
    if (Math.abs(D) < EPS) {
      show(p1, false); show(p2, false); mX.textContent = ''; mC.textContent = '';
      big.textContent = 'Not a basis';
      why.textContent = 'b₁ and b₂ are parallel (or zero), so they only span a line. Most vectors x have no coordinates at all, and those on the line have infinitely many. A basis must be independent and spanning.';
      return;
    }
    for (let i = -14; i <= 14; i++) {
      const g1 = st(E('line', {}, grid), 'stroke:var(--or);stroke-width:.035;opacity:.55'); longLine(g1, [i * b1[0], i * b1[1]], b2);
      const g2 = st(E('line', {}, grid), 'stroke:var(--pu);stroke-width:.035;opacity:.55'); longLine(g2, [i * b2[0], i * b2[1]], b1);
    }
    const ca = (x[0] * b2[1] - x[1] * b2[0]) / D, cb = (b1[0] * x[1] - b1[1] * x[0]) / D;
    show(p1, true); show(p2, true);
    set(p1, { x1: 0, y1: 0, x2: ca * b1[0], y2: ca * b1[1] }); set(p2, { x1: ca * b1[0], y1: ca * b1[1], x2: x[0], y2: x[1] });
    tex(mX, R`\mathbf x = ${col2(x)} = ${G(ca)}\,\mathbf b_1 + ${G(cb)}\,\mathbf b_2, \qquad [\mathbf x]_{\mathcal B} = ${col2([ca, cb])}`);
    big.textContent = `B-coordinates of x: (${F(ca)}, ${F(cb)})`;
    why.textContent = `Walk ${F(ca)} step(s) along b₁ (orange dashes), then ${F(cb)} step(s) along b₂ (purple dashes). The slanted grid is the B-grid; the plain grid gives the standard entries (${F(x[0])}, ${F(x[1])}).`;
    if (!C) { mC.textContent = ''; return; }
    const [c1, c2] = C, DC = c1[0] * c2[1] - c1[1] * c2[0];
    const inC = v => [(v[0] * c2[1] - v[1] * c2[0]) / DC, (c1[0] * v[1] - c1[1] * v[0]) / DC];
    const q1 = inC(b1), q2 = inC(b2), xc = inC(x);
    tex(mC, R`P_{\mathcal B\to\mathcal C} = \big[[\mathbf b_1]_{\mathcal C}\ [\mathbf b_2]_{\mathcal C}\big] = \begin{bmatrix} ${G(q1[0])} & ${G(q2[0])} \\ ${G(q1[1])} & ${G(q2[1])} \end{bmatrix}, \quad [\mathbf x]_{\mathcal C} = P_{\mathcal B\to\mathcal C}[\mathbf x]_{\mathcal B} = ${col2(xc)}`);
  }
  draw();
};

/* Hunt for a counterexample: is this set closed under + and scaling? */
VIZ.subset2d = (host, o = {}) => {
  const B = board(host, 6);
  const S = {
    line: ['Line y = x/2', (x, y) => Math.abs(y - x / 2) < EPS, 'Subspace ✓ A full line through the origin: sums and multiples of points on it stay on it.'],
    shift: ['Line y = x/2 + 1', (x, y) => Math.abs(y - x / 2 - 1) < EPS, 'Not a subspace ✗ It misses the origin. Also p + q lands on y = x/2 + 2.'],
    ray: ['Ray (x ≥ 0 half of y = x/2)', (x, y) => Math.abs(y - x / 2) < EPS && x > -EPS, 'Not a subspace ✗ It contains 0 and is closed under +, but c = −1 flips a point off the ray.'],
    quad: ['Quadrant x ≥ 0, y ≥ 0', (x, y) => x > -EPS && y > -EPS, 'Not a subspace ✗ Closed under +, but a negative c sends points out.'],
    axes: ['Both axes (xy = 0)', (x, y) => Math.abs(x * y) < EPS, 'Not a subspace ✗ Closed under scaling, but (1, 0) + (0, 1) = (1, 1) is on neither axis.'],
    disk: ['Disk x² + y² ≤ 4', (x, y) => x * x + y * y <= 4 + EPS, 'Not a subspace ✗ It is bounded, so a large c pushes any nonzero point out.'],
    zero: ['Only the origin {0}', (x, y) => Math.abs(x) < EPS && Math.abs(y) < EPS, 'Subspace ✓ The smallest one: 0 + 0 = 0 and c·0 = 0.'],
    plane: ['The whole plane ℝ²', () => true, 'Subspace ✓ The largest one inside ℝ².']
  };
  let k = o.set || 'axes', p = (o.p || [2, 0]).slice(), q = (o.q || [0, 1.5]).slice(), c = o.c ?? -1;
  const shape = E('g', {}, B.lay);
  const sumD = E('circle', { r: 0.2, class: 'ix' }, B.lay);
  const sclD = st(E('circle', { r: 0.2 }, B.lay), 'fill:var(--green)');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B.lay);
  const hp = handle(B, 'h1', 'Point p (orange)', v => { p = v; draw(); });
  const hq = handle(B, 'h2', 'Point q (purple)', v => { q = v; draw(); });
  const lp = label(B, 'p'), lq = label(B, 'q'), ls = label(B, 'p+q'), lc = label(B, 'cp');
  const side = H('div', 'vzr', '<p class="nm"></p><label class="sl">c = <span class="tc"></span><input type="range" min="-3" max="3" step="0.5" aria-label="Scalar c"></label><div class="tbl"></div><p class="big"></p><p class="vd"></p>', host);
  const nm = side.querySelector('.nm'), rc = side.querySelector('input'), tc = side.querySelector('.tc'), tbl = side.querySelector('.tbl'), big = side.querySelector('.big'), vd = side.querySelector('.vd');
  rc.value = c; rc.addEventListener('input', () => { c = +rc.value; draw(); });
  presets(side, [['Line', 'line'], ['Shifted line', 'shift'], ['Ray', 'ray'], ['Quadrant', 'quad'], ['Axes', 'axes'], ['Disk', 'disk'], ['{0}', 'zero'], ['ℝ²', 'plane']], v => { k = v; vd.textContent = ''; draw(); });
  presets(side, [['Show verdict', 1]], () => { vd.textContent = S[k][2]; });
  const blue = 'stroke:var(--blue);stroke-width:.16;opacity:.6', fill = 'fill:var(--blue);opacity:.13';
  function drawShape() {
    shape.replaceChildren();
    const L = () => st(E('line', {}, shape), blue);
    if (k === 'line') longLine(L(), [0, 0], [2, 1]);
    else if (k === 'shift') longLine(L(), [0, 1], [2, 1]);
    else if (k === 'ray') { set(L(), { x1: 0, y1: 0, x2: 20, y2: 10 }); st(E('circle', { r: 0.18, cx: 0, cy: 0 }, shape), 'fill:var(--blue)'); }
    else if (k === 'quad') st(E('rect', { x: 0, y: 0, width: 7, height: 7 }, shape), fill);
    else if (k === 'axes') { longLine(L(), [0, 0], [1, 0]); longLine(L(), [0, 0], [0, 1]); }
    else if (k === 'disk') st(E('circle', { r: 2, cx: 0, cy: 0 }, shape), fill + ';stroke:var(--blue);stroke-width:.05');
    else if (k === 'zero') st(E('circle', { r: 0.25, cx: 0, cy: 0 }, shape), 'fill:var(--blue)');
    else st(E('rect', { x: -7, y: -7, width: 14, height: 14 }, shape), fill);
  }
  function draw() {
    drawShape();
    hp.at(p[0], p[1]); hq.at(q[0], q[1]);
    const s = [p[0] + q[0], p[1] + q[1]], cp = [c * p[0], c * p[1]], has = S[k][1];
    set(sumD, { cx: s[0], cy: s[1] }); set(sclD, { cx: cp[0], cy: cp[1] });
    lp(p[0] + 0.3, p[1] + 0.45); lq(q[0] + 0.3, q[1] + 0.45); ls(s[0] + 0.3, s[1] - 0.55); lc(cp[0] + 0.3, cp[1] - 0.55);
    tc.textContent = F(c); nm.innerHTML = '<b>H = ' + S[k][0] + '</b> (blue)';
    const P = has(...p), Q = has(...q), Sm = has(...s), Cm = has(...cp), Z = has(0, 0);
    const yn = t => (t ? '✓ yes' : '✗ no');
    tbl.innerHTML = `0 ∈ H? ${yn(Z)}<br>p = (${F(p[0])}, ${F(p[1])}) ∈ H? ${yn(P)}<br>q = (${F(q[0])}, ${F(q[1])}) ∈ H? ${yn(Q)}<br>p + q = (${F(s[0])}, ${F(s[1])}) ∈ H? ${yn(Sm)}<br>c·p = (${F(cp[0])}, ${F(cp[1])}) ∈ H? ${yn(Cm)}`;
    if (!Z) big.textContent = 'Counterexample: 0 is not in H, so H fails at once.';
    else if (!P || !Q) big.textContent = 'Drag both p and q onto the blue set first: closure is only about members of H.';
    else if (!Sm) big.textContent = 'Counterexample found: p and q are in H but p + q is not. Closure under addition fails.';
    else if (!Cm) big.textContent = 'Counterexample found: p is in H but c·p is not. Closure under scaling fails.';
    else big.textContent = 'No failure with these points. Keep hunting, or try to prove it always works.';
  }
  draw();
};

/* A 2x2 matrix as a map: Null(A) in the input plane, Col(A) in the output plane */
VIZ.map2d = (host, o = {}) => {
  host.classList.add('one');
  let m = (o.m || [1, 2, 2, 4]).slice(), x = (o.x || [1, 0.5]).slice();
  const wrap = H('div', '', '', host);
  wrap.setAttribute('style', 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px');
  const w1 = H('div', '', '<p><b>Input ℝ²</b>. Drag x. Red = Null(A).</p>', wrap);
  const w2 = H('div', '', '<p><b>Output ℝ²</b>. Blue = Col(A). Red dot = Ax.</p>', wrap);
  const B1 = board(w1, 5), B2 = board(w2, 5);
  const nPl = st(E('rect', { x: -5, y: -5, width: 10, height: 10 }, B1.lay), 'fill:var(--red);opacity:.1');
  const nLn = st(E('line', {}, B1.lay), 'stroke:var(--red);stroke-width:.16;opacity:.6');
  const fib = dash(B1.lay, '--ink');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B1.lay);
  const hx = handle(B1, 'h0', 'Input vector x', q => { x = q; draw(); });
  const lx = label(B1, 'x');
  const cPl = st(E('rect', { x: -5, y: -5, width: 10, height: 10 }, B2.lay), 'fill:var(--blue);opacity:.1');
  const cLn = st(E('line', {}, B2.lay), 'stroke:var(--blue);stroke-width:.16;opacity:.55');
  const k1 = arrow(B2.lay, 'v1'), k2 = arrow(B2.lay, 'v2');
  E('circle', { r: 0.12, class: 'o0', cx: 0, cy: 0 }, B2.lay);
  const ax = E('circle', { r: 0.2, class: 'ix' }, B2.lay);
  const l1 = label(B2, 'a₁'), l2 = label(B2, 'a₂'), lA = label(B2, 'Ax');
  const inp = i => `<input type="number" step="0.5" data-k="${i}" style="width:4.6em" aria-label="${['A row 1 column 1', 'A row 1 column 2', 'A row 2 column 1', 'A row 2 column 2'][i]}">`;
  const side = H('div', 'vzr', `<p><b>A</b> = <span style="display:inline-grid;grid-template-columns:auto auto;gap:4px;vertical-align:middle">${inp(0)}${inp(1)}${inp(2)}${inp(3)}</span></p><div class="m"></div><p class="big"></p><p class="why"></p>`, host);
  const ins = [...side.querySelectorAll('input')], mm = side.querySelector('.m'), big = side.querySelector('.big'), why = side.querySelector('.why');
  const fill = () => ins.forEach(n => { n.value = m[+n.dataset.k]; });
  ins.forEach(n => n.addEventListener('input', () => { const v = parseFloat(n.value); m[+n.dataset.k] = isNaN(v) ? 0 : v; draw(); }));
  presets(side, [['Invertible', [2, 1, 1, 2]], ['Rank 1', [1, 2, 2, 4]], ['Keep x only', [1, 0, 0, 0]], ['Rotate 90°', [0, -1, 1, 0]], ['Zero matrix', [0, 0, 0, 0]]], v => { m = v.slice(); fill(); draw(); });
  function draw() {
    const [a, b, c, d] = m, D = a * d - b * c;
    const rk = Math.abs(D) > EPS ? 2 : (a || b || c || d) ? 1 : 0;
    const y = [a * x[0] + b * x[1], c * x[0] + d * x[1]];
    hx.at(x[0], x[1]); lx(x[0] + 0.3, x[1] + 0.45);
    k1([0, 0], [a, c]); k2([0, 0], [b, d]); l1(a + 0.3, c + 0.45); l2(b + 0.3, d + 0.45);
    set(ax, { cx: y[0], cy: y[1] }); lA(y[0] + 0.3, y[1] - 0.55);
    show(nPl, rk === 0); show(cPl, rk === 2);
    const nv = (a || b) ? [-b, a] : [-d, c], cv = (a || c) ? [a, c] : [b, d];
    if (rk === 1) { longLine(nLn, [0, 0], nv); longLine(fib, x, nv); longLine(cLn, [0, 0], cv); } else { show(nLn, false); show(fib, false); show(cLn, false); }
    tex(mm, R`A\mathbf x = \begin{bmatrix} ${G(a)} & ${G(b)} \\ ${G(c)} & ${G(d)} \end{bmatrix}${col2(x)} = ${G(x[0])}\,\mathbf a_1 + ${G(x[1])}\,\mathbf a_2 = ${col2(y)}`);
    big.textContent = `rank ${rk} + nullity ${2 - rk} = 2 (the number of columns)`;
    why.textContent = rk === 2 ? 'Null(A) = {0}: only the origin is sent to 0, so different inputs give different outputs. Col(A) is the whole output plane.'
      : rk === 1 ? `Null(A) is the red line through (${F(nv[0])}, ${F(nv[1])}). Every input on the dashed line x + Null(A) lands on the same red dot. Col(A) is only the blue line: outputs off it are impossible.`
        : 'The zero matrix sends everything to 0: Null(A) is the whole input plane and Col(A) = {0}.';
  }
  fill(); draw();
};

/* Matrix lab: exact row reduction, one move at a time, then the full rank and null-space report */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
const qadd = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const qdiv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const qneg = a => [-a[0], a[1]];
const qz = a => a[0] === 0;
const qone = a => a[0] === 1 && a[1] === 1;
const qtex = a => a[1] === 1 ? String(a[0]) : (a[0] < 0 ? '-' : '') + R`\tfrac{${Math.abs(a[0])}}{${a[1]}}`;
const qtxt = a => a[1] === 1 ? String(a[0]) : a[0] + '/' + a[1];
function parseQ(s) {
  if (s.includes('/')) { const [p, q] = s.split('/').map(Number); return Number.isInteger(p) && Number.isInteger(q) && q !== 0 ? Q(p, q) : null; }
  const v = Number(s);
  if (!isFinite(v)) return null;
  return Number.isInteger(v) ? [v, 1] : Q(Math.round(v * 1e6), 1e6);
}
const vtex = v => R`\begin{bmatrix} ${v.map(qtex).join(R` \\ `)} \end{bmatrix}`;
function reduce(M0, nc) {
  const M = M0.map(r => r.slice()), m = M.length, cp = () => M.map(r => r.slice());
  const piv = [], steps = [{ M: cp(), msg: 'Start: the matrix as typed.', piv: [] }];
  let r = 0;
  for (let c = 0; c < nc && r < m; c++) {
    let i = r; while (i < m && qz(M[i][c])) i++;
    if (i === m) { steps.push({ M: cp(), msg: `Column ${c + 1}: every entry from row ${r + 1} down is 0, so this column gets no pivot. It is a free (non-pivot) column.`, piv: piv.slice() }); continue; }
    if (i !== r) { [M[i], M[r]] = [M[r], M[i]]; steps.push({ M: cp(), msg: `Swap R${r + 1} ↔ R${i + 1} to bring a nonzero entry into the pivot spot.`, piv: piv.slice() }); }
    const p = M[r][c];
    if (!qone(p)) { M[r] = M[r].map(v => qdiv(v, p)); steps.push({ M: cp(), msg: `R${r + 1} ← R${r + 1} ÷ (${qtxt(p)}) so the pivot becomes 1.`, piv: piv.slice() }); }
    const ops = [];
    for (let k = 0; k < m; k++) if (k !== r && !qz(M[k][c])) { const f = M[k][c]; M[k] = M[k].map((v, j) => qadd(v, qneg(qmul(f, M[r][j])))); ops.push(`R${k + 1} ← R${k + 1} − (${qtxt(f)})·R${r + 1}`); }
    piv.push(c);
    steps.push({ M: cp(), msg: ops.length ? `Clear column ${c + 1} above and below the pivot: ` + ops.join(';  ') + '.' : `Column ${c + 1} is already 0 above and below the pivot.`, piv: piv.slice() });
    r++;
  }
  steps.push({ M: cp(), msg: 'Done: this is the reduced row echelon form (RREF). Boxed entries are pivots.', piv: piv.slice(), done: true });
  return { steps, R: M, piv };
}
function mtex(M, nc, piv) {
  const n = M[0].length, spec = 'c'.repeat(nc) + (n > nc ? '|c' : '');
  const rows = M.map((row, i) => row.map((v, j) => (piv[i] === j ? R`\boxed{${qtex(v)}}` : qtex(v))).join(' & ')).join(R` \\ `);
  return R`\left[\begin{array}{${spec}} ${rows} \end{array}\right]`;
}
VIZ.rreflab = (host, o = {}) => {
  host.classList.add('one');
  const side = H('div', 'vzr', '<p><b>Matrix lab.</b> Type the rows, separated by <b>;</b> with spaces between entries. Fractions such as 1/2 are fine.</p><input type="text" class="rin" style="width:100%;font:inherit;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink)" aria-label="Matrix rows"><label style="display:block;margin:6px 0"><input type="checkbox" class="aug"> The last column is the right-hand side <b>b</b> (augmented)</label><div class="ctl"></div><div class="m mm"></div><p class="msg"></p><div class="sum"></div>', host);
  const rin = side.querySelector('.rin'), aug = side.querySelector('.aug'), mm = side.querySelector('.mm'), msg = side.querySelector('.msg'), sum = side.querySelector('.sum'), ctl = side.querySelector('.ctl');
  rin.value = o.A || '1 2 1; 2 4 0; 3 6 1'; aug.checked = !!o.aug;
  let A0 = null, nc = 0, run = null, at = 0;
  presets(ctl, [['Step ▸', 'step'], ['Run all ⏭', 'all'], ['Reset ↺', 'reset']], v => {
    if (v === 'reset' || !run) load();
    else if (v === 'step') at = Math.min(at + 1, run.steps.length - 1);
    else at = run.steps.length - 1;
    paint();
  });
  if (o.presets) presets(side, o.presets, v => { rin.value = v[0]; aug.checked = !!v[1]; load(); paint(); });
  rin.addEventListener('change', () => { load(); paint(); });
  aug.addEventListener('change', () => { load(); paint(); });
  function load() {
    run = null; at = 0;
    const rows = rin.value.split(';').map(r => r.trim()).filter(Boolean).map(r => r.split(/[\s,]+/).filter(Boolean).map(parseQ));
    if (!rows.length || rows.some(r => r.length !== rows[0].length || r.some(v => v === null))) { A0 = null; return; }
    A0 = rows; nc = rows[0].length - (aug.checked && rows[0].length > 1 ? 1 : 0);
    run = reduce(A0, nc);
  }
  function paint() {
    sum.replaceChildren();
    if (!run) { mm.textContent = ''; msg.textContent = 'Every row needs the same number of entries, and every entry must be a number or a fraction like 2/3.'; return; }
    const s = run.steps[at];
    tex(mm, mtex(s.M, nc, s.piv));
    msg.textContent = `Step ${at} of ${run.steps.length - 1}. ${s.msg}`;
    if (!s.done) return;
    const R0 = run.R, piv = run.piv, m = A0.length, rk = piv.length;
    const free = [...Array(nc).keys()].filter(j => !piv.includes(j));
    const line = (html, latex) => { const d = H('div', 'm', '', sum); if (latex) tex(d, latex); else d.innerHTML = html; };
    line(`<b>Pivot columns:</b> ${piv.map(j => j + 1).join(', ') || 'none'}. <b>Free columns:</b> ${free.map(j => j + 1).join(', ') || 'none'}.`);
    line(`<b>rank = ${rk}</b>, <b>nullity = ${free.length}</b>, and ${rk} + ${free.length} = ${nc} columns. ` + (free.length ? 'The columns are dependent.' : 'The columns are independent.') + (rk === m ? ` Every row has a pivot, so the columns span all of ℝ<sup>${m}</sup>.` : ` Not every row has a pivot, so the columns do not span ℝ<sup>${m}</sup>.`));
    const colB = piv.map(j => vtex(A0.map(r => r[j])));
    line('', colB.length ? R`\text{Basis of Col}(A)\text{ (original pivot columns)}: ${colB.join(',\ ')}` : R`\text{Col}(A) = \{\mathbf 0\},\ \text{basis} = \varnothing`);
    const nb = free.map(f => { const z = Array.from({ length: nc }, () => [0, 1]); z[f] = [1, 1]; piv.forEach((pc, i) => { z[pc] = qneg(R0[i][f]); }); return vtex(z); });
    line('', nb.length ? R`\text{Basis of Null}(A): ${nb.join(',\ ')}` : R`\text{Null}(A) = \{\mathbf 0\},\ \text{basis} = \varnothing`);
    free.forEach(f => {
      const terms = piv.map((pc, i) => [R0[i][f], pc]).filter(t => !qz(t[0])).map(t => (qone(t[0]) ? '' : (t[0][0] === -1 && t[0][1] === 1) ? '-' : qtex(t[0])) + R`\mathbf a_{${t[1] + 1}}`);
      line('', R`\mathbf a_{${f + 1}} = ${terms.length ? terms.join(' + ').replace(/\+ -/g, '- ') : R`\mathbf 0`}`);
    });
    if (nc < A0[0].length) {
      const bad = R0.some(r => r.slice(0, nc).every(qz) && !qz(r[nc]));
      if (bad) line('<b>Inconsistent:</b> a row reads 0 = (nonzero). So b is <b>not</b> in Col(A): no coefficients work.');
      else {
        const xp = Array.from({ length: nc }, () => [0, 1]); piv.forEach((pc, i) => { xp[pc] = R0[i][nc]; });
        line('', R`\text{Consistent: } \mathbf b \in \text{Col}(A).\ \text{One solution (free variables} = 0): ${vtex(xp)}` + (free.length ? R`\ \text{plus anything in Null}(A).` : R`\ \text{(the only one).}`));
      }
    }
  }
  load(); paint();
};
}
