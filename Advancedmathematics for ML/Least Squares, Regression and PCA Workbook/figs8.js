// Figures for the Least Squares, Regression and PCA Workbook: fit2d, proj2d, pca2d, scree. Load after viz.js.
{
const { E, set, H, G, F, tex, clamp, board, handle, arrow, label, presets } = VZ;
const st = (el, css) => { el.setAttribute('style', css); return el; };
const F3 = x => F(Math.round(x * 1e6) / 1e6);
const show = (el, on) => el.setAttribute('visibility', on ? 'visible' : 'hidden');
const seg = (el, a, b) => set(el, { x1: a[0], y1: a[1], x2: b[0], y2: b[1], visibility: 'visible' });
function longLine(el, p, d, k0 = 40) {
  const L = Math.hypot(d[0], d[1]);
  if (L < 1e-9) { show(el, false); return; }
  const k = k0 / L;
  set(el, { x1: p[0] - k * d[0], y1: p[1] - k * d[1], x2: p[0] + k * d[0], y2: p[1] + k * d[1], visibility: 'visible' });
}
function slider(side, lab, min, max, step, val, on) {
  const p = H('p', '', `<label>${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:9em;vertical-align:middle"> <b></b></label>`, side);
  const inp = p.querySelector('input'), out = p.querySelector('b');
  const upd = () => { out.textContent = F(+inp.value); on(+inp.value); };
  inp.addEventListener('input', upd);
  return { inp, set: v => { inp.value = v; out.textContent = F(+inp.value); } , out };
}
function check(side, lab, val, on) {
  const inp = H('p', '', `<label><input type="checkbox"${val ? ' checked' : ''}> ${lab}</label>`, side).querySelector('input');
  inp.addEventListener('change', () => on(inp.checked));
  return inp;
}
// Solve M x = b (Gaussian elimination, partial pivoting). Returns null when singular.
function solve(M, b) {
  const n = b.length, A = M.map((r, i) => r.concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) return null;
    const tmp = A[c]; A[c] = A[p]; A[p] = tmp;
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
// Least-squares polynomial fit in powers of t (scaled by 1/5 inside for conditioning).
function polyFit(pts, deg, origin) {
  const pw = [];
  for (let k = origin ? 1 : 0; k <= deg; k++) pw.push(k);
  const X = pts.map(p => pw.map(k => Math.pow(p[0] / 5, k)));
  const m = pw.length;
  const XtX = pw.map((_, i) => pw.map((_, j) => X.reduce((s, row) => s + row[i] * row[j], 0)));
  const Xty = pw.map((_, i) => X.reduce((s, row, r) => s + row[i] * pts[r][1], 0));
  let c = m ? solve(XtX, Xty) : [];
  let unique = true;
  if (!c) { unique = false; c = solve(XtX.map((r, i) => r.map((v, j) => v + (i === j ? 1e-7 : 0))), Xty) || pw.map(() => 0); }
  const coef = pw.map((k, i) => c[i] / Math.pow(5, k));
  const distinct = new Set(pts.map(p => p[0])).size;
  return { pw, coef, unique, distinct, f: x => pw.reduce((s, k, i) => s + coef[i] * Math.pow(x, k), 0) };
}
function polyTex(pw, coef, v = 't') {
  let s = R`\hat y = `, first = true;
  pw.forEach((k, i) => {
    const c = coef[i];
    if (Math.abs(c) < 0.005 && pw.length > 1) return;
    const mag = G(Math.abs(c)), term = k === 0 ? mag : (k === 1 ? mag + v : mag + v + '^{' + k + '}');
    s += first ? (c < 0 ? '-' + term : term) : (c < 0 ? ' - ' : ' + ') + term;
    first = false;
  });
  return first ? s + '0' : s;
}
function stats2(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  let a = 0, b = 0, c = 0;
  pts.forEach(p => { const dx = p[0] - mx, dy = p[1] - my; a += dx * dx; b += dx * dy; c += dy * dy; });
  return { n, mx, my, sxx: a, sxy: b, syy: c };
}
function eigSym2(a, b, c) { // [[a,b],[b,c]]
  const m = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const th = 0.5 * Math.atan2(2 * b, a - c);
  return { l1: m + d, l2: m - d, v1: [Math.cos(th), Math.sin(th)], v2: [-Math.sin(th), Math.cos(th)], th };
}

// ---------- fit2d: scatter, fitted line or polynomial, vertical residuals and their squares ----------
VIZ.fit2d = (host, o = {}) => {
  const B = board(host, 5);
  const pts = (o.pts || [[-4, -2], [-2, -1.5], [0, 0.5], [2, 1], [4, 3]]).map(p => p.slice());
  const test = (o.test || []).map(p => p.slice());
  const origin = !!o.origin, manual = !!o.manual;
  let deg = o.deg == null ? 1 : o.deg, showSq = !!o.sq;
  let b0 = o.b ? o.b[0] : 0, b1 = o.b ? o.b[1] : 0.5;
  const gSq = E('g', {}, B.lay), gRes = E('g', {}, B.lay), gPerp = E('g', {}, B.lay);
  const sq = pts.map(() => st(E('rect', {}, gSq), 'fill:var(--red);fill-opacity:.16;stroke:var(--red);stroke-width:.03'));
  const res = pts.map(() => st(E('line', {}, gRes), 'stroke:var(--red);stroke-width:.07'));
  const perp = o.pca ? pts.map(() => st(E('line', {}, gPerp), 'stroke:var(--green);stroke-width:.05;stroke-dasharray:.15 .1')) : [];
  const curve = st(E('polyline', { fill: 'none' }, B.lay), 'stroke:var(--blue);stroke-width:.09');
  const pcl = o.pca ? st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.08') : null;
  const tres = test.map(() => st(E('line', {}, gRes), 'stroke:var(--red);stroke-width:.04;stroke-dasharray:.12 .1'));
  test.forEach(p => st(E('circle', { cx: p[0], cy: p[1], r: 0.2 }, B.lay), 'fill:var(--paper);stroke:var(--red);stroke-width:.07'));
  const hs = pts.map((p, i) => handle(B, 'h2', 'Data point ' + (i + 1), q => { pts[i] = q; draw(); }));
  if (o.fixed) hs.forEach(h => { h.style.pointerEvents = 'none'; h.removeAttribute('tabindex'); });
  const side = H('div', 'vzr', '<div class="m"></div><p class="big"></p><p class="n1"></p><p class="n2"></p>', host);
  const m = side.querySelector('.m'), big = side.querySelector('.big'), n1 = side.querySelector('.n1'), n2 = side.querySelector('.n2');
  let s0, s1;
  if (manual) {
    s0 = slider(side, 'Intercept β₀', -5, 5, 0.1, b0, v => { b0 = v; draw(); });
    s1 = slider(side, 'Slope β₁', -2, 2, 0.05, b1, v => { b1 = v; draw(); });
    s0.set(b0); s1.set(b1);
    presets(side, [['Snap to least squares', 1]], () => { const f = polyFit(pts, 1, false); b0 = f.coef[0]; b1 = f.coef[1]; s0.set(Math.round(b0 * 10) / 10); s1.set(Math.round(b1 * 20) / 20); draw(); });
  }
  if (o.degs) presets(side, (o.degs === true ? [0, 1, 2, 3, 5] : o.degs).map(d => ['Degree ' + d, d]), d => { deg = d; draw(); });
  check(side, 'Show each squared residual as a square', showSq, v => { showSq = v; draw(); });
  function draw() {
    pts.forEach((p, i) => hs[i].at(p[0], p[1]));
    const best = polyFit(pts, manual ? 1 : deg, origin);
    const f = manual ? (x => b0 + b1 * x) : best.f;
    const P = [];
    for (let x = -5; x <= 5.001; x += 0.1) P.push(x.toFixed(2) + ',' + clamp(f(x), -60, 60).toFixed(3));
    set(curve, { points: P.join(' ') });
    let sse = 0;
    pts.forEach((p, i) => {
      const yh = f(p[0]), r = p[1] - yh, s = Math.abs(r);
      sse += r * r;
      if (s < 1e-9) show(res[i], false); else seg(res[i], [p[0], yh], p);
      const left = p[0] + s > 5;
      set(sq[i], { x: left ? p[0] - s : p[0], y: Math.min(p[1], yh), width: s, height: s, visibility: showSq && s > 1e-9 ? 'visible' : 'hidden' });
    });
    let tsse = 0;
    test.forEach((p, i) => { const yh = f(p[0]); tsse += (p[1] - yh) ** 2; seg(tres[i], [p[0], clamp(yh, -60, 60)], p); });
    if (manual) {
      tex(m, R`\hat y = ${G(b0)} ${b1 < 0 ? '-' : '+'} ${G(Math.abs(b1))}\,t`);
      let bs = 0, ex = 0;
      pts.forEach(p => { bs += (p[1] - best.f(p[0])) ** 2; ex += ((b0 - best.coef[0]) + (b1 - best.coef[1]) * p[0]) ** 2; });
      big.textContent = 'Your SSE = ' + F3(sse);
      n1.textContent = `Smallest possible SSE = ${F3(bs)}, at β₀ = ${F3(best.coef[0])}, β₁ = ${F3(best.coef[1])}.`;
      n2.textContent = `Your extra error = ${F3(sse - bs)}, and ‖X(β − β̂)‖² = ${F3(ex)}. They always match (Pythagoras).`;
    } else {
      tex(m, polyTex(best.pw, best.coef));
      big.textContent = 'SSE = ' + F(sse) + (test.length ? '   ·   test SSE = ' + F(tsse) : '');
      const nc = best.pw.length;
      n1.textContent = !best.unique
        ? `${nc} coefficients but only ${best.distinct} distinct inputs: the columns are dependent, so the coefficients are not unique. This curve is one of infinitely many with the same fitted values.`
        : (sse < 1e-9 ? `The curve passes through every point: residuals are all zero (${nc} coefficients, ${best.distinct} distinct inputs).` : `${nc} coefficient${nc > 1 ? 's' : ''}, fitted to ${pts.length} points. Red segments are vertical residuals r = y − ŷ.`);
      if (o.pca) {
        const S = stats2(pts), e = eigSym2(S.sxx, S.sxy, S.syy);
        longLine(pcl, [S.mx, S.my], e.v1);
        let pd = 0;
        pts.forEach((p, i) => {
          const d = [p[0] - S.mx, p[1] - S.my], t = d[0] * e.v1[0] + d[1] * e.v1[1];
          const q = [S.mx + t * e.v1[0], S.my + t * e.v1[1]];
          pd += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
          seg(perp[i], q, p);
        });
        let pdOls = 0;
        const b = best.coef[1] || 0;
        pts.forEach(p => { pdOls += (p[1] - best.f(p[0])) ** 2 / (1 + b * b); });
        n2.textContent = `Blue (regression) slope ${F(b)} minimises vertical squares. Green (first principal component) slope ${Math.abs(e.v1[0]) < 1e-9 ? '∞' : F(e.v1[1] / e.v1[0])} minimises perpendicular squares: ${F(pd)} versus ${F(pdOls)} for the blue line.`;
      } else n2.textContent = test.length ? 'Hollow red circles are new points the fit never saw. Raise the degree and watch training SSE fall while test SSE can explode.' : 'Drag the purple points.';
    }
  }
  draw();
};

// ---------- proj2d: project y onto the line through a; residual is perpendicular ----------
VIZ.proj2d = (host, o = {}) => {
  const B = board(host, 5);
  let a = (o.a || [4, 2]).slice(), y = (o.y || [1, 4]).slice(), beta = o.beta == null ? 0.3 : o.beta;
  const ln = st(E('line', {}, B.lay), 'stroke:var(--blue);stroke-width:.06;opacity:.7');
  const tryL = st(E('line', {}, B.lay), 'stroke:var(--red);stroke-width:.06;stroke-dasharray:.2 .12');
  const resL = st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.09');
  const corner = st(E('polyline', { fill: 'none' }, B.lay), 'stroke:var(--green);stroke-width:.05');
  const av = arrow(B.lay, 'v1'), yv = arrow(B.lay, 'v2');
  const dotH = st(E('circle', { r: 0.17 }, B.lay), 'fill:var(--blue)');
  const dotT = st(E('circle', { r: 0.14 }, B.lay), 'fill:var(--red)');
  const ha = handle(B, 'h1', 'Column a', q => { a = q; draw(); });
  const hy = handle(B, 'h2', 'Target y', q => { y = q; draw(); });
  const la = label(B, 'a'), ly = label(B, 'y'), lh = label(B, 'ŷ'), lt = label(B, 'βa');
  const side = H('div', 'vzr', '<div class="m"></div><p class="big"></p><p class="n1"></p><p class="n2"></p>', host);
  const m = side.querySelector('.m'), big = side.querySelector('.big'), n1 = side.querySelector('.n1'), n2 = side.querySelector('.n2');
  const sb = slider(side, 'Try a coefficient β', -2, 3, 0.05, beta, v => { beta = v; draw(); });
  sb.set(beta);
  presets(side, [['Snap β to β̂', 0]], () => { const aa = a[0] * a[0] + a[1] * a[1]; beta = aa ? (a[0] * y[0] + a[1] * y[1]) / aa : 0; sb.set(Math.round(beta * 20) / 20); draw(); });
  function draw() {
    ha.at(a[0], a[1]); hy.at(y[0], y[1]);
    av([0, 0], a); yv([0, 0], y);
    la(a[0] * 1.08 + 0.3, a[1] * 1.08 + 0.3); ly(y[0] + 0.35, y[1] + 0.4);
    const aa = a[0] * a[0] + a[1] * a[1], ay = a[0] * y[0] + a[1] * y[1];
    const bh = aa > 1e-9 ? ay / aa : 0;
    const yh = [bh * a[0], bh * a[1]], r = [y[0] - yh[0], y[1] - yh[1]], tp = [beta * a[0], beta * a[1]];
    longLine(ln, [0, 0], a);
    set(dotH, { cx: yh[0], cy: yh[1] }); set(dotT, { cx: tp[0], cy: tp[1] });
    lh(yh[0] + 0.35, yh[1] - 0.45); lt(tp[0] - 0.35, tp[1] - 0.45);
    const rn = Math.hypot(r[0], r[1]);
    if (rn > 1e-6) seg(resL, yh, y); else show(resL, false);
    if (Math.hypot(tp[0] - y[0], tp[1] - y[1]) > 1e-6) seg(tryL, tp, y); else show(tryL, false);
    if (rn > 0.3 && aa > 1e-9) {
      const s = 0.35, al = Math.sqrt(aa), u = [a[0] / al * s, a[1] / al * s], w = [r[0] / rn * s, r[1] / rn * s];
      const sgn = (bh >= 0 ? -1 : 1);
      const p1 = [yh[0] + sgn * u[0], yh[1] + sgn * u[1]], p2 = [p1[0] + w[0], p1[1] + w[1]], p3 = [yh[0] + w[0], yh[1] + w[1]];
      set(corner, { points: `${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`, visibility: 'visible' });
    } else show(corner, false);
    if (aa < 1e-9) {
      tex(m, R`\mathbf a = \mathbf 0`);
      big.textContent = 'Every β gives the same fit ŷ = 0.';
      n1.textContent = 'No coefficient is better than another. The shortest choice, β = 0, is what the pseudoinverse picks.';
      n2.textContent = '';
      return;
    }
    tex(m, R`\hat\beta = \frac{\mathbf a^{T}\mathbf y}{\mathbf a^{T}\mathbf a} = \frac{${G(ay)}}{${G(aa)}} = ${G(bh)},\quad \mathbf r = \begin{bmatrix} ${G(r[0])} \\ ${G(r[1])} \end{bmatrix}`);
    const tryE = (y[0] - tp[0]) ** 2 + (y[1] - tp[1]) ** 2;
    big.textContent = `‖y − βa‖² = ${F3(tryE)}   (best possible ${F3(rn * rn)})`;
    n1.textContent = `aᵀr = ${F(a[0] * r[0] + a[1] * r[1])}: the green residual is perpendicular to the blue line.`;
    n2.textContent = `Pythagoras: ${F3(tryE)} = ${F3(rn * rn)} + (β − β̂)²‖a‖² = ${F3(rn * rn)} + ${F3((beta - bh) ** 2 * aa)}.`;
  }
  draw();
};

// ---------- pca2d: a cloud of points, a direction through the mean, projected variance ----------
VIZ.pca2d = (host, o = {}) => {
  const B = board(host, 5);
  const pts = (o.pts || [[-3, -2], [-2, -2.5], [-1, 0], [0, -0.5], [1, 1.5], [2, 1], [3, 2.5]]).map(p => p.slice());
  let th = o.th == null ? 0 : o.th, axes = !!o.axes;
  const gP = E('g', {}, B.lay);
  const perp = pts.map(() => st(E('line', {}, gP), 'stroke:var(--red);stroke-width:.05;stroke-dasharray:.14 .1'));
  const proj = pts.map(() => st(E('circle', { r: 0.12 }, gP), 'fill:var(--blue)'));
  const ln = st(E('line', {}, B.lay), 'stroke:var(--blue);stroke-width:.08');
  const pc1 = st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.12;stroke-linecap:round');
  const pc2 = st(E('line', {}, B.lay), 'stroke:var(--green);stroke-width:.12;stroke-linecap:round;opacity:.6');
  const mu = st(E('circle', { r: 0.2 }, B.lay), 'fill:var(--or)');
  const hs = pts.map((p, i) => handle(B, 'h2', 'Data point ' + (i + 1), q => { pts[i] = q; draw(); }));
  const lm = label(B, 'μ');
  const side = H('div', 'vzr', '<div class="m"></div><p class="big"></p><p class="n1"></p><p class="n2"></p>', host);
  const m = side.querySelector('.m'), big = side.querySelector('.big'), n1 = side.querySelector('.n1'), n2 = side.querySelector('.n2');
  const sl = slider(side, 'Direction angle (degrees)', 0, 179, 1, th, v => { th = v; draw(); });
  sl.set(th);
  const snapTo = k => { const S = stats2(pts), e = eigSym2(S.sxx, S.sxy, S.syy); let d = (e.th * 180 / Math.PI + (k === 2 ? 90 : 0)); d = ((Math.round(d) % 180) + 180) % 180; th = d; sl.set(d); draw(); };
  presets(side, [['Snap to PC1', 1], ['Snap to PC2', 2]], snapTo);
  check(side, 'Show both principal axes (green, length √λ)', axes, v => { axes = v; draw(); });
  function draw() {
    pts.forEach((p, i) => hs[i].at(p[0], p[1]));
    const S = stats2(pts), n = S.n, d = n - 1;
    const C = [S.sxx / d, S.sxy / d, S.syy / d], e = eigSym2(C[0], C[1], C[2]);
    const rad = th * Math.PI / 180, v = [Math.cos(rad), Math.sin(rad)];
    set(mu, { cx: S.mx, cy: S.my }); lm(S.mx - 0.45, S.my + 0.45);
    longLine(ln, [S.mx, S.my], v);
    const z = [];
    pts.forEach((p, i) => {
      const t = (p[0] - S.mx) * v[0] + (p[1] - S.my) * v[1]; z.push(t);
      const q = [S.mx + t * v[0], S.my + t * v[1]];
      set(proj[i], { cx: q[0], cy: q[1] });
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) seg(perp[i], q, p); else show(perp[i], false);
    });
    const along = C[0] * v[0] * v[0] + 2 * C[1] * v[0] * v[1] + C[2] * v[1] * v[1], tot = C[0] + C[2];
    if (axes) {
      const a1 = Math.sqrt(Math.max(e.l1, 0)), a2 = Math.sqrt(Math.max(e.l2, 0));
      seg(pc1, [S.mx - a1 * e.v1[0], S.my - a1 * e.v1[1]], [S.mx + a1 * e.v1[0], S.my + a1 * e.v1[1]]);
      seg(pc2, [S.mx - a2 * e.v2[0], S.my - a2 * e.v2[1]], [S.mx + a2 * e.v2[0], S.my + a2 * e.v2[1]]);
    } else { show(pc1, false); show(pc2, false); }
    tex(m, R`C = \begin{bmatrix} ${G(C[0])} & ${G(C[1])} \\ ${G(C[1])} & ${G(C[2])} \end{bmatrix},\quad \mathbf v = \begin{bmatrix} ${G(v[0])} \\ ${G(v[1])} \end{bmatrix}`);
    big.textContent = `Variance along v: vᵀCv = ${F(along)}`;
    n1.textContent = `Left over (perpendicular): ${F(tot - along)}. Total tr C = ${F(tot)} never changes. Eigenvalues: λ₁ = ${F(e.l1)}, λ₂ = ${F(e.l2)}.`;
    const tie = Math.abs(e.l1 - e.l2) < 1e-6;
    n2.textContent = tie ? 'Tie: λ₁ = λ₂, so every direction carries the same variance. There is no unique PC1.'
      : (pts.length <= 6 ? 'Scores z = (x − μ)·v: ' + z.map(F).join(', ') + '.' : `PC1 points at ${F(((e.th * 180 / Math.PI) % 180 + 180) % 180)}°. Blue dots are the projections; red dashes are what the line throws away.`);
  }
  draw();
};

// ---------- scree: variance per component, cumulative ratio, and the k chosen by a threshold ----------
VIZ.scree = (host, o = {}) => {
  let sig = (o.sig || [6, 3, 2, 1]).slice(), n = o.n || 5, tau = o.tau == null ? 0.9 : o.tau;
  const svg = E('svg', { viewBox: '0 0 10 10', class: 'vz', role: 'img' }, host);
  const g = E('g', {}, svg);
  const side = H('div', 'vzr', '<div class="m"></div><p class="big"></p><p class="n1"></p><p class="n2"></p>', host);
  const m = side.querySelector('.m'), big = side.querySelector('.big'), n1 = side.querySelector('.n1'), n2 = side.querySelector('.n2');
  const sl = slider(side, 'Requirement τ', 0.5, 1, 0.01, tau, v => { tau = v; draw(); });
  sl.set(tau);
  presets(side, (o.sets || [['Example σ = 6, 3, 2, 1', [6, 3, 2, 1]], ['Fast decay', [10, 3, 1, 0.5, 0.2, 0.1]], ['Flat', [2, 2, 2, 2, 2]]]), s => { sig = s.slice(); draw(); });
  function draw() {
    g.innerHTML = '';
    const s2 = sig.map(s => s * s), T = s2.reduce((a, b) => a + b, 0), p = sig.length;
    const x0 = 1.1, x1 = 9.6, y0 = 8.6, y1 = 0.8, H0 = y0 - y1, w = (x1 - x0) / p;
    E('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'ax' }, g); E('line', { x1: x0, y1: y0, x2: x0, y2: y1, class: 'ax' }, g);
    [0, 0.5, 1].forEach(f => { E('line', { x1: x0, y1: y0 - f * H0, x2: x1, y2: y0 - f * H0, class: 'gl' }, g); E('text', { x: x0 - 0.15, y: y0 - f * H0 + 0.14, 'text-anchor': 'end' }, g).textContent = (f * 100) + '%'; });
    let cum = 0, k = null; const cp = [];
    s2.forEach((v, i) => {
      cum += v; const rr = T ? cum / T : NaN;
      if (k === null && rr >= tau - 1e-12) k = i + 1;
      const h = T ? v / T * H0 : 0, xb = x0 + i * w + w * 0.18;
      st(E('rect', { x: xb, y: y0 - h, width: w * 0.64, height: h }, g), `fill:var(--blue);fill-opacity:${k === null || i + 1 <= k ? 0.75 : 0.25}`);
      E('text', { x: x0 + i * w + w / 2, y: y0 + 0.5, 'text-anchor': 'middle' }, g).textContent = 'PC' + (i + 1);
      cp.push([x0 + i * w + w / 2, y0 - (T ? rr : 0) * H0]);
    });
    st(E('polyline', { points: cp.map(q => q.join(',')).join(' '), fill: 'none' }, g), 'stroke:var(--or);stroke-width:.07');
    cp.forEach(q => st(E('circle', { cx: q[0], cy: q[1], r: 0.1 }, g), 'fill:var(--or)'));
    st(E('line', { x1: x0, y1: y0 - tau * H0, x2: x1, y2: y0 - tau * H0 }, g), 'stroke:var(--red);stroke-width:.05;stroke-dasharray:.2 .12');
    E('text', { x: x1, y: y0 - tau * H0 - 0.15, 'text-anchor': 'end' }, g).textContent = 'τ = ' + F(tau);
    const Rs = []; cum = 0; s2.forEach(v => { cum += v; Rs.push(T ? cum / T : 0); });
    tex(m, R`\sigma = (${sig.map(G).join(',\\ ')}),\ \ R_j = ${Rs.map(G).join(',\\ ')}`);
    if (!T) { big.textContent = 'Total variance is zero: the ratio is undefined.'; n1.textContent = ''; n2.textContent = ''; return; }
    const disc = s2.slice(k).reduce((a, b) => a + b, 0);
    big.textContent = `Smallest k with R_k ≥ τ: k = ${k}  (R_${k} = ${F(Rs[k - 1])})`;
    n1.textContent = `Discarded Σσᵢ² for i > ${k} = ${F(disc)}: the squared reconstruction error ‖X_c − X_cV_kV_kᵀ‖²_F.`;
    n2.textContent = `Divide by n − 1 = ${n - 1} to get discarded sample variance ${F(disc / (n - 1))}. Bars: share of variance per PC. Orange: cumulative R_j.`;
  }
  draw();
};
}
