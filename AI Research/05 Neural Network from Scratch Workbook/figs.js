// figs.js: interactive figures for the AI Research workbooks.
// Every workbook folder keeps its own copy, so each chapter stays self-contained.
// This copy adds figures 12-17 (neuron, boundary, attention, rotary positions, schedules).
{
const { E, set, H, G, F, tex, clamp, board, handle, arrow, label, presets } = VZ;
let uid = 0;

// ---------------------------------------------------------------- helpers
const st = (el, css) => { el.setAttribute('style', css); return el; };
const N4 = x => String(Math.round(x * 1e4) / 1e4).replace('-', '−');
const svgBox = (host, w, h) => {
  const s = E('svg', { viewBox: `0 0 ${w} ${h}`, class: 'vz', role: 'img' }, host);
  s.style.aspectRatio = w + ' / ' + h;
  return s;
};
const panel = host => {
  const side = H('div', 'vzr', '<div class="m"></div><p class="big"></p><p class="nt"></p>', host);
  return { side, m: side.querySelector('.m'), big: side.querySelector('.big'), nt: side.querySelector('.nt') };
};
const slider = (parent, name, min, max, step, val, on) => {
  const row = H('div', 'sl', null, parent);
  H('span', null, name, row);
  const inp = H('input', null, null, row);
  inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
  inp.setAttribute('aria-label', name);
  const out = H('span', null, F(val), row);
  inp.addEventListener('input', () => { out.textContent = F(+inp.value); on(+inp.value); });
  return v => { inp.value = v; out.textContent = F(+v); };
};
const button = (parent, text, on) => { const b = H('button', 'ghost', text, parent); b.type = 'button'; b.addEventListener('click', on); return b; };

// A plotting frame in its own coordinates: grid, axes, tick labels, clipped drawing layer.
function frame(svg, W, Hh, xr, yr, xs, ys) {
  const p = 0.55;
  const X = x => p + (x - xr[0]) / (xr[1] - xr[0]) * (W - 2 * p);
  const Y = y => Hh - p - (y - yr[0]) / (yr[1] - yr[0]) * (Hh - 2 * p);
  const g = E('g', {}, svg);
  const lab = (x, y, s, anchor) => { const t = E('text', { x, y, 'text-anchor': anchor || 'middle' }, g); t.textContent = s; };
  const y0 = clamp(0, yr[0], yr[1]), x0 = clamp(0, xr[0], xr[1]);
  for (let x = Math.ceil(xr[0] / xs - 1e-9) * xs; x <= xr[1] + 1e-9; x += xs) {
    E('line', { class: 'gl', x1: X(x), x2: X(x), y1: Y(yr[0]), y2: Y(yr[1]) }, g);
    if (Math.abs(x) > 1e-9 || x0 !== 0) lab(X(x), Y(y0) + 0.5, F(x));
  }
  for (let y = Math.ceil(yr[0] / ys - 1e-9) * ys; y <= yr[1] + 1e-9; y += ys) {
    E('line', { class: 'gl', x1: X(xr[0]), x2: X(xr[1]), y1: Y(y), y2: Y(y) }, g);
    if (Math.abs(y) > 1e-9) lab(X(x0) - 0.12, Y(y) + 0.14, F(y), 'end');
  }
  E('line', { class: 'ax', x1: X(xr[0]), x2: X(xr[1]), y1: Y(y0), y2: Y(y0) }, g);
  E('line', { class: 'ax', x1: X(x0), x2: X(x0), y1: Y(yr[0]), y2: Y(yr[1]) }, g);
  const id = 'fclip' + (++uid);
  const cp = E('clipPath', { id }, E('defs', {}, svg));
  E('rect', { x: X(xr[0]), y: Y(yr[1]), width: X(xr[1]) - X(xr[0]), height: Y(yr[0]) - Y(yr[1]) }, cp);
  const lay = E('g', { 'clip-path': `url(#${id})` }, svg);
  const curve = css => {
    const el = st(E('path', {}, lay), css);
    return fn => {
      let d = '', pen = false;
      for (let i = 0; i <= 300; i++) {
        const x = xr[0] + (xr[1] - xr[0]) * i / 300, y = fn(x);
        if (!isFinite(y) || Math.abs(y) > 1e4) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + X(x).toFixed(3) + ' ' + Y(y).toFixed(3);
        pen = true;
      }
      el.setAttribute('d', d);
    };
  };
  return { X, Y, lay, curve };
}

// ---------------------------------------------------------------- 1. function plot (value, secant, tangent)
const sig = x => 1 / (1 + Math.exp(-x));
const FN = {
  affine: { f: (x, p) => p.w * x + p.b, d: (x, p) => p.w, t: p => `f(x) = ${G(p.w)}x ${p.b < 0 ? '-' : '+'} ${G(Math.abs(p.b))}` },
  square: { f: x => x * x, d: x => 2 * x, t: () => 'g(x) = x^2' },
  cube: { f: x => x * x * x, d: x => 3 * x * x, t: () => 'f(x) = x^3' },
  sigmoid: { f: sig, d: x => sig(x) * (1 - sig(x)), t: () => R`\sigma(x) = \frac{1}{1 + e^{-x}}` },
  tanh: { f: Math.tanh, d: x => 1 - Math.tanh(x) ** 2, t: () => R`\tanh x` },
  relu: { f: x => Math.max(0, x), d: x => (x > 0 ? 1 : 0), t: () => R`\mathrm{ReLU}(x) = \max(0, x)` },
  exp: { f: Math.exp, d: Math.exp, t: () => 'e^x' },
  abs: { f: Math.abs, d: x => Math.sign(x), t: () => '|x|' },
};
VIZ.fnplot = (host, o = {}) => {
  const fn = FN[o.f || 'affine'], mode = o.mode || 'value';
  const par = { w: o.w ?? 2, b: o.b ?? 1 };
  const xr = o.xr || [-4, 4], yr = o.yr || [-4, 8];
  let x = o.x ?? 2, h = o.h ?? 1;
  const svg = svgBox(host, 12, 9);
  const P = frame(svg, 12, 9, xr, yr, o.xs || 1, o.ys || 1);
  const dcurve = P.curve('stroke:var(--green);stroke-width:.06;fill:none;stroke-dasharray:.18 .12');
  const curve = P.curve('stroke:var(--blue);stroke-width:.09;fill:none');
  const line = P.curve('stroke:var(--or);stroke-width:.07;fill:none');
  const guide = st(E('path', {}, P.lay), 'stroke:var(--muted);stroke-width:.04;fill:none;stroke-dasharray:.12 .1');
  const d1 = E('circle', { r: .15, class: 'ix' }, P.lay), d2 = st(E('circle', { r: .13 }, P.lay), 'fill:var(--or)');
  const S = panel(host);
  slider(S.side, 'Input x', xr[0], xr[1], mode === 'value' ? 0.5 : 0.1, x, v => { x = v; draw(); });
  if ((o.f || 'affine') === 'affine') {
    slider(S.side, 'Weight w', -3, 3, 0.5, par.w, v => { par.w = v; draw(); });
    slider(S.side, 'Bias b', -3, 3, 0.5, par.b, v => { par.b = v; draw(); });
  }
  let setH = null;
  if (mode === 'secant') {
    setH = slider(S.side, 'Step h', 0.01, 2, 0.01, h, v => { h = v; draw(); });
    presets(S.side, [['h = 1', 1], ['h = 0.1', 0.1], ['h = 0.01', 0.01], ['h = 0.001', 0.001]], v => { h = v; setH(v); draw(); });
  }
  const f = t => fn.f(t, par), df = t => fn.d(t, par);
  function draw() {
    curve(f); if (o.deriv) dcurve(df);
    const y = f(x);
    set(d1, { cx: P.X(x), cy: P.Y(y) });
    guide.setAttribute('d', `M${P.X(x)} ${P.Y(0)}L${P.X(x)} ${P.Y(y)}L${P.X(0)} ${P.Y(y)}`);
    tex(S.m, fn.t(par));
    if (mode === 'value') {
      line(() => NaN); set(d2, { r: 0 });
      S.big.textContent = `f(${F(x)}) = ${F(y)}`;
      S.nt.textContent = o.note || 'Move the input. The rule stays the same; only the output changes.';
    } else if (mode === 'secant') {
      const y2 = f(x + h), s = (y2 - y) / h;
      line(t => y + s * (t - x)); set(d2, { r: .13, cx: P.X(x + h), cy: P.Y(y2) });
      S.big.textContent = `Average rate over [${F(x)}, ${N4(x + h)}] = ${N4(s)}`;
      S.nt.textContent = `Derivative at x = ${F(x)}: ${N4(df(x))}. Shrink h and watch the orange line turn into the tangent.`;
    } else {
      const s = df(x);
      line(t => y + s * (t - x)); set(d2, { r: 0 });
      S.big.textContent = `Slope at x = ${F(x)}: ${N4(s)}`;
      S.nt.textContent = `Tangent estimate one step of 1 to the right: ${N4(y + s)}; true value: ${N4(f(x + 1))}.` + (o.deriv ? ' Green dashes: the derivative curve.' : '');
    }
  }
  draw();
};

// ---------------------------------------------------------------- 2. gradient descent on (w - 1)^2
VIZ.gd = (host, o = {}) => {
  let eta = o.eta ?? 0.25, w0 = o.w0 ?? 3, n = o.steps ?? 1;
  const L = w => (w - 1) ** 2, dL = w => 2 * (w - 1);
  const svg = svgBox(host, 12, 9);
  const P = frame(svg, 12, 9, [-4, 6], [-1, 26], 1, 5);
  P.curve('stroke:var(--blue);stroke-width:.09;fill:none')(L);
  const trail = st(E('path', {}, P.lay), 'stroke:var(--or);stroke-width:.07;fill:none;stroke-dasharray:.2 .12');
  const dots = E('g', {}, P.lay);
  const S = panel(host);
  tex(S.m, R`L(w) = (w-1)^2,\qquad w \leftarrow w - \eta\cdot 2(w-1)`);
  slider(S.side, 'Learning rate η', 0.05, 1.2, 0.05, eta, v => { eta = v; draw(); });
  slider(S.side, 'Start w', -3, 5, 0.5, w0, v => { w0 = v; draw(); });
  slider(S.side, 'Steps', 1, 8, 1, n, v => { n = v; draw(); });
  const tb = H('div', null, null, S.side);
  function draw() {
    const ws = [w0];
    for (let i = 0; i < n; i++) ws.push(ws[i] - eta * dL(ws[i]));
    let d = '';
    dots.innerHTML = '';
    ws.forEach((w, i) => {
      const px = P.X(w), py = P.Y(L(w));
      d += (i ? 'L' : 'M') + px + ' ' + py;
      E('circle', { cx: px, cy: py, r: i === n ? .17 : .12, class: i === n ? 'ix' : 'o0' }, dots);
    });
    trail.setAttribute('d', d);
    const k = 1 - 2 * eta;
    S.big.textContent = `After ${n} step${n > 1 ? 's' : ''}: w = ${N4(ws[n])}, loss = ${N4(L(ws[n]))}`;
    S.nt.textContent = `Each step multiplies the distance to the minimum by 1 − 2η = ${F(k)}. ` +
      (Math.abs(k) < 1e-9 ? 'Zero: one step lands exactly on w = 1.' : Math.abs(k) < 1 ? (k < 0 ? 'Negative: it overshoots, but the distance still shrinks.' : 'It shrinks every step.') : 'Its size is 1 or more, so the loss never settles.');
    tb.innerHTML = '<table class="t"><thead><tr><th>step</th><th>w</th><th>loss</th></tr></thead><tbody>' +
      ws.slice(0, 6).map((w, i) => `<tr><td>${i}</td><td>${N4(w)}</td><td>${N4(L(w))}</td></tr>`).join('') + '</tbody></table>';
  }
  draw();
};

// ---------------------------------------------------------------- 3. two vectors: dot product, lengths, cosine
VIZ.vecs = (host, o = {}) => {
  const B = board(host, 5);
  const a0 = o.a || [4, 1], b0 = o.b || [2, 3];
  let a = a0.slice(), b = b0.slice();
  const proj = st(E('line', {}, B.lay), 'stroke:var(--muted);stroke-width:.05;stroke-dasharray:.15 .1');
  const A = arrow(B.lay, 'v1'), Bv = arrow(B.lay, 'v2');
  const ha = handle(B, 'h1', 'Tip of a', p => { a = p; draw(); });
  const hb = handle(B, 'h2', 'Tip of b', p => { b = p; draw(); });
  const la = label(B, 'a'), lb = label(B, 'b');
  const S = panel(host);
  presets(S.side, [['Start', [a0, b0]], ['Same direction', [[2, 1], [4, 2]]], ['Perpendicular', [[3, 0], [0, 2]]], ['Opposite', [[2, 2], [-3, -3]]]],
    v => { a = v[0].slice(); b = v[1].slice(); draw(); });
  function draw() {
    ha.at(a[0], a[1]); hb.at(b[0], b[1]); A([0, 0], a); Bv([0, 0], b);
    la(a[0] * 1.1 + .35, a[1] * 1.1 + .35); lb(b[0] * 1.1 + .35, b[1] * 1.1 + .35);
    const dot = a[0] * b[0] + a[1] * b[1], na = Math.hypot(a[0], a[1]), nb = Math.hypot(b[0], b[1]);
    const c = na && nb ? dot / (na * nb) : NaN;
    if (na) { const t = dot / (na * na); set(proj, { x1: b[0], y1: b[1], x2: t * a[0], y2: t * a[1] }); }
    tex(S.m, R`\mathbf a\cdot\mathbf b = (${G(a[0])})(${G(b[0])}) + (${G(a[1])})(${G(b[1])}) = ${G(dot)}`);
    S.big.textContent = `a · b = ${F(dot)}    cos θ = ${isNaN(c) ? '—' : N4(c)}`;
    S.nt.textContent = `|a| = ${N4(na)}, |b| = ${N4(nb)}, angle ${isNaN(c) ? '—' : F(Math.acos(clamp(c, -1, 1)) * 180 / Math.PI) + '°'}. ` +
      (Math.abs(dot) < 1e-9 ? 'Dot product 0: perpendicular.' : dot > 0 ? 'Positive: roughly the same way.' : 'Negative: roughly opposite ways.') +
      ' Dashes: the foot of b on the line of a.';
  }
  draw();
};

// ---------------------------------------------------------------- 4. L1 / L2 / L-infinity balls through a point
VIZ.norms = (host, o = {}) => {
  const B = board(host, 5);
  let p = (o.p || [3, 4]).slice();
  const dia = st(E('polygon', {}, B.lay), 'fill:none;stroke:var(--green);stroke-width:.07');
  const cir = st(E('circle', { cx: 0, cy: 0 }, B.lay), 'fill:none;stroke:var(--blue);stroke-width:.07');
  const sq = st(E('polygon', {}, B.lay), 'fill:none;stroke:var(--pu);stroke-width:.07;stroke-dasharray:.2 .12');
  const ar = arrow(B.lay, 'v1');
  const hp = handle(B, 'h1', 'Point p', q => { p = q; draw(); });
  const S = panel(host);
  H('p', null, '<span style="color:var(--green)">◆ L1 diamond</span> · <span style="color:var(--blue)">● L2 circle</span> · <span style="color:var(--pu)">■ L∞ square</span>', S.side);
  presets(S.side, [['[3, 4]', [3, 4]], ['On an axis', [4, 0]], ['Diagonal', [2, 2]], ['[1, 0.5]', [1, 0.5]]], v => { p = v.slice(); draw(); });
  function draw() {
    hp.at(p[0], p[1]); ar([0, 0], p);
    const l1 = Math.abs(p[0]) + Math.abs(p[1]), l2 = Math.hypot(p[0], p[1]), li = Math.max(Math.abs(p[0]), Math.abs(p[1]));
    dia.setAttribute('points', `${l1},0 0,${l1} ${-l1},0 0,${-l1}`);
    cir.setAttribute('r', l2);
    sq.setAttribute('points', `${li},${li} ${-li},${li} ${-li},${-li} ${li},${-li}`);
    tex(S.m, R`\|\mathbf p\|_1 = ${G(l1)},\quad \|\mathbf p\|_2 = ${G(l2)},\quad \|\mathbf p\|_\infty = ${G(li)}`);
    S.big.textContent = `Squared L2 = ${F(l2 * l2)}`;
    S.nt.textContent = 'Each shape is every point whose size equals the size of p under one rule. ' +
      (p[0] === 0 || p[1] === 0 ? 'On an axis all three rules agree.' : 'Off the axes: L∞ ≤ L2 ≤ L1.');
  }
  draw();
};

// ---------------------------------------------------------------- 5. softmax with temperature and shift
VIZ.softmax = (host, o = {}) => {
  const z = (o.z || [2, 1, 0]).slice(), names = o.names || z.map((_, i) => 'class ' + (i + 1));
  let T = o.T ?? 1, c = 0;
  const n = z.length, W = 12, Hh = 8, base = Hh - 1, top = 0.9, bw = (W - 1) / n;
  const svg = svgBox(host, W, Hh);
  E('line', { class: 'ax', x1: 0.4, x2: W - 0.4, y1: base, y2: base }, svg);
  const bars = names.map((nm, i) => {
    const cx = 0.5 + i * bw + bw / 2;
    const r = st(E('rect', { x: cx - bw * 0.33, width: bw * 0.66 }, svg), 'fill:var(--blue);opacity:.85');
    const v = E('text', { x: cx, 'text-anchor': 'middle' }, svg);
    const t = E('text', { x: cx, y: base + 0.6, 'text-anchor': 'middle' }, svg); t.textContent = nm;
    return { r, v };
  });
  const S = panel(host);
  tex(S.m, R`p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}`);
  z.forEach((zi, i) => slider(S.side, 'Score ' + names[i], -6, 6, 0.5, zi, v => { z[i] = v; draw(); }));
  if (o.temp !== false) slider(S.side, 'Temperature T', 0.1, 5, 0.1, T, v => { T = v; draw(); });
  if (o.shift) slider(S.side, 'Add c to all', -10, 10, 1, 0, v => { c = v; draw(); });
  function draw() {
    const s = z.map(v => (v + c) / T), m = Math.max(...s), e = s.map(v => Math.exp(v - m));
    const tot = e.reduce((a, b) => a + b, 0), p = e.map(v => v / tot);
    p.forEach((pi, i) => { const h = pi * (base - top); set(bars[i].r, { y: base - h, height: Math.max(h, 0.001) }); set(bars[i].v, { y: base - h - 0.2 }); bars[i].v.textContent = pi.toFixed(3); });
    const ent = -p.reduce((a, q) => a + (q > 0 ? q * Math.log2(q) : 0), 0);
    S.big.textContent = 'Probabilities: ' + p.map(v => v.toFixed(3)).join(', ');
    S.nt.textContent = `Entropy ${ent.toFixed(3)} bits (most possible: ${Math.log2(n).toFixed(3)}). ` +
      (c ? `Every score moved by ${c}, and nothing changed.` : 'Only the differences between scores matter.');
  }
  draw();
};

// ---------------------------------------------------------------- 6. binary entropy, cross-entropy and KL
VIZ.dist = (host, o = {}) => {
  let p = o.p ?? 0.75, q = o.q ?? 0.5;
  const two = o.q !== false;
  const lg = x => (x > 0 ? Math.log2(x) : 0);
  const Hb = x => -(x * lg(x) + (1 - x) * lg(1 - x));
  const svg = svgBox(host, 12, 8);
  const P = frame(svg, 12, 8, [0, 1], [0, 1.1], 0.25, 0.25);
  P.curve('stroke:var(--blue);stroke-width:.08;fill:none')(Hb);
  const dq = st(E('circle', { r: two ? .16 : 0 }, P.lay), 'fill:var(--pu)');
  const dp = E('circle', { r: .17, class: 'ix' }, P.lay);
  const S = panel(host);
  slider(S.side, 'P(heads) = p', 0.01, 0.99, 0.01, p, v => { p = v; draw(); });
  if (two) slider(S.side, 'Q(heads) = q', 0.01, 0.99, 0.01, q, v => { q = v; draw(); });
  function draw() {
    set(dp, { cx: P.X(p), cy: P.Y(Hb(p)) }); set(dq, { cx: P.X(q), cy: P.Y(Hb(q)) });
    const HP = Hb(p);
    tex(S.m, R`H(P) = ${HP.toFixed(4)}\ \text{bits}`);
    if (!two) {
      S.big.textContent = `Entropy of a coin with P(heads) = ${F(p)}: ${HP.toFixed(4)} bits`;
      S.nt.textContent = 'Highest at p = 0.5 (exactly 1 bit). It falls toward 0 as one outcome becomes certain.';
      return;
    }
    const CE = -(p * lg(q) + (1 - p) * lg(1 - q)), KL = CE - HP;
    const KLr = -(q * lg(p) + (1 - q) * lg(1 - p)) - Hb(q);
    S.big.textContent = `KL(P‖Q) = ${KL.toFixed(4)} bits`;
    S.nt.textContent = `Cross-entropy H(P, Q) = ${CE.toFixed(4)} = H(P) + KL. Reverse KL(Q‖P) = ${KLr.toFixed(4)} bits. Red dot: P on the entropy curve; purple: Q.`;
  }
  draw();
};

// ---------------------------------------------------------------- 7. exponential moving average
VIZ.ema = (host, o = {}) => {
  let beta = o.beta ?? 0.9, init = o.init || 'zero', corr = !!o.correct;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const data = Array.from({ length: 40 }, (_, t) => (t < 20 ? 5 : 8) + (rnd() - 0.5) * 3);
  const svg = svgBox(host, 12, 8);
  const P = frame(svg, 12, 8, [0, 41], [0, 11], 5, 1);
  data.forEach((y, t) => st(E('circle', { cx: P.X(t + 1), cy: P.Y(y), r: .09 }, P.lay), 'fill:var(--muted)'));
  const path = st(E('path', {}, P.lay), 'stroke:var(--or);stroke-width:.09;fill:none');
  const S = panel(host);
  tex(S.m, R`v_t = \beta\, v_{t-1} + (1-\beta)\, x_t`);
  slider(S.side, 'β', 0, 0.99, 0.01, beta, v => { beta = v; draw(); });
  const box = H('div', 'pre', null, S.side);
  const bz = button(box, 'Start at 0', () => { init = 'zero'; draw(); });
  const bf = button(box, 'Start at first value', () => { init = 'first'; draw(); });
  const bc = button(box, 'Bias correction', () => { corr = !corr; draw(); });
  function draw() {
    let v = 0, d = '';
    const shown = [];
    data.forEach((x, i) => {
      const t = i + 1;
      v = init === 'first' && t === 1 ? x : beta * v + (1 - beta) * x;
      const y = init === 'zero' && corr ? v / (1 - beta ** t) : v;
      shown.push(y);
      d += (i ? 'L' : 'M') + P.X(t) + ' ' + P.Y(y);
    });
    path.setAttribute('d', d);
    bz.setAttribute('aria-pressed', init === 'zero'); bf.setAttribute('aria-pressed', init === 'first'); bc.setAttribute('aria-pressed', corr);
    bz.style.fontWeight = init === 'zero' ? 700 : 400; bf.style.fontWeight = init === 'first' ? 700 : 400; bc.style.fontWeight = corr ? 700 : 400;
    S.big.textContent = `Effective memory ≈ 1/(1 − β) = ${beta >= 0.995 ? '∞' : F(1 / (1 - beta))} steps`;
    S.nt.textContent = `First values: ${shown.slice(0, 3).map(N4).join(', ')} (data: ${data.slice(0, 3).map(N4).join(', ')}). ` +
      (init === 'zero' ? (corr ? 'Bias correction is on: each value is divided by 1 − βᵗ.' : 'Started at 0, so the early values are pulled toward 0.') : 'Started at the first observation: no startup bias, so no correction is applied.') +
      ' The level jumps from 5 to 8 at step 21: watch the lag.';
  }
  draw();
};

// ---------------------------------------------------------------- 8. matrix product or Hadamard product, cell by cell
VIZ.matmul = (host, o = {}) => {
  const A = o.A || [[4, 1], [0, 2]], B = o.B || [[2], [3]], had = o.mode === 'had';
  const m = A.length, n = A[0].length, p = B[0].length;
  const C = had ? A.map((r, i) => r.map((v, j) => v * B[i][j])) : A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  host.className += ' one';
  const wrap = H('div', 'vzr', null, host);
  const row = H('div', null, null, wrap);
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;font-size:17px';
  const cellCss = 'border:1px solid var(--line);min-width:2.6em;padding:7px 9px;text-align:center';
  const table = (M, tag) => {
    const t = H('table', null, null, row); t.style.borderCollapse = 'collapse';
    return M.map((r, i) => { const tr = H('tr', null, null, t); return r.map((v, j) => {
      const td = H('td', null, null, tr); td.style.cssText = cellCss;
      if (tag) { const b = H('button', 'ghost', F(v), td); b.type = 'button'; b.style.cssText = 'min-height:0;padding:2px 6px'; b.addEventListener('click', () => { sel = [i, j]; draw(); }); b.setAttribute('aria-label', `Output row ${i + 1}, column ${j + 1}`); }
      else td.textContent = F(v);
      return td; }); });
  };
  const TA = table(A); H('span', null, had ? '⊙' : '@', row).style.fontSize = '22px';
  const TB = table(B); H('span', null, '=', row).style.fontSize = '22px';
  const TC = table(C, true);
  const m1 = H('div', 'm', null, wrap), big = H('p', 'big', null, wrap), nt = H('p', null, null, wrap);
  let sel = [0, 0];
  function draw() {
    const [i, j] = sel;
    [TA, TB, TC].forEach(T => T.forEach(r => r.forEach(td => { td.style.background = ''; })));
    if (had) { TA[i][j].style.background = TB[i][j].style.background = 'var(--amberbg)'; }
    else { TA[i].forEach(td => { td.style.background = 'var(--amberbg)'; }); TB.forEach(r => { r[j].style.background = 'var(--amberbg)'; }); }
    TC[i][j].style.background = 'var(--bluebg)';
    const terms = had ? `(${G(A[i][j])})(${G(B[i][j])})` : A[i].map((v, k) => `(${G(v)})(${G(B[k][j])})`).join(' + ');
    tex(m1, R`C_{${i + 1}${j + 1}} = ${terms} = ${G(C[i][j])}`);
    big.textContent = had ? `Shapes (${m}×${n}) ⊙ (${m}×${n}) → (${m}×${n})` : `Shapes (${m}×${n}) @ (${n}×${p}) → (${m}×${p})`;
    nt.textContent = (had ? 'Each output entry uses only the matching entries.' : `Output row ${i + 1}, column ${j + 1} is row ${i + 1} of the left matrix dotted with column ${j + 1} of the right.`) + ' Click any output entry.';
  }
  draw();
};

// ---------------------------------------------------------------- 9. broadcasting shapes
VIZ.bcast = (host, o = {}) => {
  host.className += ' one';
  const S = H('div', 'vzr', null, host);
  const row = H('div', null, null, S); row.style.cssText = 'display:flex;gap:14px;flex-wrap:wrap;align-items:end';
  const draw = () => render();
  const mk = (lab, val) => { const l = H('label', null, lab, row); const i = H('input', null, null, l); i.type = 'text'; i.value = val; i.style.width = '160px'; i.addEventListener('input', draw); return i; };
  const ia = mk('Shape of A', o.a || '2, 3'), ib = mk('Shape of B', o.b || '3');
  presets(S, [['(2,3) + (3,)', ['2, 3', '3']], ['(2,3) + (2,)', ['2, 3', '2']], ['(2,1) − (2,)', ['2, 1', '2']], ['(4,) − (4,1)', ['4', '4, 1']], ['(8,1,6,1) & (7,1,5)', ['8, 1, 6, 1', '7, 1, 5']], ['scores + mask', ['2, 8, 5, 5', '2, 1, 1, 5']]],
    v => { ia.value = v[0]; ib.value = v[1]; render(); });
  const out = H('div', null, null, S), big = H('p', 'big', null, S), nt = H('p', null, null, S);
  const tup = a => '(' + a.join(', ') + (a.length === 1 ? ',' : '') + ')';
  const parse = s => { const t = s.replace(/[()[\]]/g, '').split(/[,\s]+/).filter(Boolean).map(Number); return t.length && t.every(v => Number.isInteger(v) && v >= 0) ? t : (s.trim() === '' || s.trim() === '()' ? [] : null); };
  function render() {
    const a = parse(ia.value), b = parse(ib.value);
    if (!a || !b) { out.innerHTML = ''; big.textContent = 'Type whole numbers separated by commas, for example 2, 3'; nt.textContent = ''; return; }
    const n = Math.max(a.length, b.length);
    const pa = Array(n - a.length).fill(null).concat(a), pb = Array(n - b.length).fill(null).concat(b);
    const res = [], why = []; let bad = -1;
    for (let k = 0; k < n; k++) {
      const x = pa[k] ?? 1, y = pb[k] ?? 1;
      if (x === y) { res.push(x); why.push(pa[k] === null || pb[k] === null ? 'new axis' : 'match'); }
      else if (x === 1 || y === 1) { res.push(x === 1 ? y : x); why.push((x === 1 ? 'A' : 'B') + (((x === 1 ? pa : pb)[k] === null) ? ' gets axis, stretched' : ' stretched')); }
      else { res.push('✗'); why.push('clash'); if (bad < 0) bad = k; }
    }
    const cell = (v, k) => `<td style="text-align:center;${why[k] === 'clash' ? 'background:var(--redbg);' : why[k] !== 'match' ? 'background:var(--amberbg);' : ''}">${v === null ? '·' : v}</td>`;
    out.innerHTML = '<table class="t"><thead><tr><th></th>' + pa.map((_, k) => `<th>axis ${k - n}</th>`).join('') + '</tr></thead><tbody>' +
      '<tr><th>A</th>' + pa.map(cell).join('') + '</tr><tr><th>B</th>' + pb.map(cell).join('') + '</tr>' +
      '<tr><th>result</th>' + res.map(cell).join('') + '</tr><tr><th>rule</th>' + why.map(w => `<td style="text-align:center"><small>${w}</small></td>`).join('') + '</tr></tbody></table>';
    if (bad >= 0) { big.textContent = `Error: axis ${bad - n} has lengths ${pa[bad]} and ${pb[bad]}; they differ and neither is 1.`; nt.textContent = 'Fix it by giving one input a length-1 axis in the right place (unsqueeze, None, or reshape), according to what the axes mean.'; return; }
    const cnt = res.reduce((s, v) => s * v, 1);
    big.textContent = `Result shape ${tup(res)}: ${cnt.toLocaleString()} element${cnt === 1 ? '' : 's'}`;
    nt.textContent = 'Shapes are lined up from the right. A missing axis counts as length 1, and a length-1 axis is reused along the other length.';
  }
  render();
};

// ---------------------------------------------------------------- 10. tensor memory: shape, stride, offset
VIZ.strides = (host, o = {}) => {
  host.className += ' one';
  const base = [1, 2, 3, 4, 5, 6];
  const CASES = [
    ['x', { st: base, shape: [2, 3], stride: [3, 1], off: 0, note: 'Row-major order: walk along a row, then jump 3 cells to the next row.' }],
    ['x.T', { st: base, shape: [3, 2], stride: [1, 3], off: 0, note: 'Same memory, strides swapped. Reading it row by row jumps around memory, so it is not contiguous and x.T.view(-1) raises an error.' }],
    ['x.reshape(3, 2)', { st: base, shape: [3, 2], stride: [2, 1], off: 0, note: 'Same memory, same reading order, cut into rows of 2. A view: no copy.' }],
    ['x.T.reshape(-1)', { st: [1, 4, 2, 5, 3, 6], shape: [6], stride: [1], off: 0, copy: true, note: 'No stride pattern reads the transposed order from the old memory, so reshape copied the values into new memory.' }],
    ['x[:, 1:]', { st: base, shape: [2, 2], stride: [3, 1], off: 1, note: 'A slice is a view. It starts at offset 1 and keeps the row stride 3, skipping cells, so it is not contiguous.' }],
    ['x.unsqueeze(0)', { st: base, shape: [1, 2, 3], stride: [6, 3, 1], off: 0, note: 'A new axis of length 1. No data moves; it is still contiguous.' }],
    ['b.expand(2, 3)', { st: [10, 20, 30], shape: [2, 3], stride: [0, 1], off: 0, note: 'Stride 0 on the first axis: both rows read the same three cells. This is how broadcasting avoids copying.' }],
  ];
  const S = H('div', 'vzr', null, host);
  const pre = H('div', 'pre', null, S);
  const code = H('p', null, null, S);
  const mem = H('div', null, null, S), grid = H('div', null, null, S);
  const big = H('p', 'big', null, S), nt = H('p', null, null, S);
  let cur = CASES[o.start || 0][1], curName = CASES[o.start || 0][0], sel = null;
  CASES.forEach(([nm, c]) => button(pre, nm, () => { cur = c; curName = nm; sel = null; draw(); }));
  const box = 'display:inline-block;min-width:2.4em;padding:7px 6px;margin:2px;border:1px solid var(--line);border-radius:6px;text-align:center';
  function draw() {
    const c = cur, nd = c.shape.length;
    const vis = c.shape.length > 2 ? c.shape.slice(-2) : c.shape.length === 1 ? [1, c.shape[0]] : c.shape;
    const lead = c.shape.length > 2 ? c.shape.slice(0, -2).map(() => 0) : [];
    const full = (i, j) => (nd === 1 ? [j] : lead.concat([i, j]));
    const offOf = idx => c.off + idx.reduce((s, v, k) => s + v * c.stride[k], 0);
    if (!sel) sel = full(0, 0);
    const hit = offOf(sel);
    const used = new Set();
    for (let i = 0; i < vis[0]; i++) for (let j = 0; j < vis[1]; j++) used.add(offOf(full(i, j)));
    code.innerHTML = `<code>${curName}</code>  shape <b>(${c.shape.join(', ')}${nd === 1 ? ',' : ''})</b>, stride <b>(${c.stride.join(', ')}${nd === 1 ? ',' : ''})</b>, offset <b>${c.off}</b>${c.copy ? ' · <b>new memory</b>' : ''}`;
    mem.innerHTML = '<small>Memory (one flat row of cells, numbered from 0):</small><br>' + c.st.map((v, k) =>
      `<span style="${box};${k === hit ? 'background:var(--bluebg);border-color:var(--blue);font-weight:700' : used.has(k) ? 'background:var(--amberbg)' : 'opacity:.55'}">${v}<br><small>${k}</small></span>`).join('');
    grid.innerHTML = '<small>What you see when you index it (click an entry):</small>';
    const t = H('div', null, null, grid);
    for (let i = 0; i < vis[0]; i++) {
      const r = H('div', null, null, t);
      for (let j = 0; j < vis[1]; j++) {
        const idx = full(i, j), k = offOf(idx);
        const b = H('button', 'ghost', String(c.st[k]), r); b.type = 'button';
        b.style.cssText = box + (idx.join() === sel.join() ? ';background:var(--bluebg);border-color:var(--blue);font-weight:700' : '');
        b.setAttribute('aria-label', 'Entry ' + idx.join(', '));
        b.addEventListener('click', () => { sel = idx; draw(); });
      }
    }
    const rm = []; let acc = 1;
    for (let k = nd - 1; k >= 0; k--) { rm[k] = acc; acc *= c.shape[k]; }
    const contig = c.shape.every((s, k) => s === 1 || c.stride[k] === rm[k]);
    big.textContent = `Entry [${sel.join(', ')}] is memory cell ${c.off} + ${sel.map((v, k) => v + '·' + c.stride[k]).join(' + ')} = ${hit}.  Contiguous: ${contig ? 'yes' : 'no'}.`;
    nt.textContent = c.note;
  }
  draw();
};

// ---------------------------------------------------------------- 11. 2x2 SVD: unit circle to ellipse
VIZ.svd2 = (host, o = {}) => {
  const B = board(host, 5);
  const A0 = o.A || [[2, 1], [1, 2]];
  let c1 = [A0[0][0], A0[1][0]], c2 = [A0[0][1], A0[1][1]], r1 = !!o.rank1;
  st(E('circle', { cx: 0, cy: 0, r: 1 }, B.lay), 'fill:none;stroke:var(--muted);stroke-width:.04;stroke-dasharray:.12 .1');
  const ell = st(E('path', {}, B.lay), 'fill:var(--bluebg);stroke:var(--blue);stroke-width:.07');
  const seg = st(E('path', {}, B.lay), 'fill:none;stroke:var(--red);stroke-width:.14;stroke-linecap:round');
  const s1 = st(E('line', { x1: 0, y1: 0 }, B.lay), 'stroke:var(--green);stroke-width:.12');
  const s2 = st(E('line', { x1: 0, y1: 0 }, B.lay), 'stroke:var(--green);stroke-width:.12;stroke-dasharray:.16 .1');
  const a1 = arrow(B.lay, 'v1'), a2 = arrow(B.lay, 'v2');
  const h1 = handle(B, 'h1', 'Column 1 of A', p => { c1 = p; draw(); });
  const h2 = handle(B, 'h2', 'Column 2 of A', p => { c2 = p; draw(); });
  const S = panel(host);
  presets(S.side, [['[[2,1],[1,2]]', [[2, 1], [1, 2]]], ['[[3,0],[4,5]]', [[3, 0], [4, 5]]], ['Rank 1', [[2, 4], [1, 2]]], ['Rotate ×2', [[0, -2], [2, 0]]]],
    M => { c1 = [M[0][0], M[1][0]]; c2 = [M[0][1], M[1][1]]; draw(); });
  const box = H('div', 'pre', null, S.side);
  const rb = button(box, 'Keep only σ₁ (rank 1)', () => { r1 = !r1; draw(); });
  function draw() {
    const Av = v => [v[0] * c1[0] + v[1] * c2[0], v[0] * c1[1] + v[1] * c2[1]];
    let d = '';
    for (let i = 0; i <= 96; i++) { const t = i / 96 * 2 * Math.PI, q = Av([Math.cos(t), Math.sin(t)]); d += (i ? 'L' : 'M') + q[0].toFixed(3) + ' ' + q[1].toFixed(3); }
    ell.setAttribute('d', d);
    const p = c1[0] ** 2 + c1[1] ** 2, q = c1[0] * c2[0] + c1[1] * c2[1], r = c2[0] ** 2 + c2[1] ** 2;
    const mid = (p + r) / 2, rad = Math.sqrt(((p - r) / 2) ** 2 + q * q);
    const sg1 = Math.sqrt(mid + rad), sg2 = Math.sqrt(Math.max(mid - rad, 0));
    let v1 = Math.abs(q) > 1e-12 ? [mid + rad - r, q] : (p >= r ? [1, 0] : [0, 1]);
    const nv = Math.hypot(v1[0], v1[1]); v1 = [v1[0] / nv, v1[1] / nv];
    const v2 = [-v1[1], v1[0]];
    const u1 = sg1 > 1e-9 ? Av(v1).map(x => x / sg1) : [1, 0];
    const u2 = sg2 > 1e-9 ? Av(v2).map(x => x / sg2) : [-u1[1], u1[0]];
    set(s1, { x2: sg1 * u1[0], y2: sg1 * u1[1] }); set(s2, { x2: sg2 * u2[0], y2: sg2 * u2[1] });
    seg.setAttribute('d', r1 ? `M${-sg1 * u1[0]} ${-sg1 * u1[1]}L${sg1 * u1[0]} ${sg1 * u1[1]}` : '');
    h1.at(c1[0], c1[1]); h2.at(c2[0], c2[1]); a1([0, 0], c1); a2([0, 0], c2);
    const A1 = [[u1[0] * v1[0], u1[0] * v1[1]], [u1[1] * v1[0], u1[1] * v1[1]]].map(rw => rw.map(x => sg1 * x));
    tex(S.m, R`A = \begin{bmatrix} ${G(c1[0])} & ${G(c2[0])} \\ ${G(c1[1])} & ${G(c2[1])} \end{bmatrix},\quad \sigma_1 = ${G(sg1)},\ \ \sigma_2 = ${G(sg2)}`);
    rb.style.fontWeight = r1 ? 700 : 400; rb.setAttribute('aria-pressed', r1);
    S.big.textContent = `Rank-1 part σ₁u₁v₁ᵀ = [[${A1[0].map(N4).join(', ')}], [${A1[1].map(N4).join(', ')}]]`;
    S.nt.textContent = `Drag the two column tips. The dashed unit circle becomes the blue ellipse; the green lines are its axes, σ₁u₁ and σ₂u₂. ` +
      (r1 ? `Rank 1 squashes the circle onto the red segment; the error (Frobenius) is σ₂ = ${N4(sg2)}.` : sg2 < 1e-9 ? 'σ₂ = 0: the matrix flattens the plane onto a line.' : '');
  }
  draw();
};

// ================================================================ figures added for Neural Network from Scratch and Transformers

// ---------------------------------------------------------------- 12. one neuron: weighted sum, bias, activation
const ACT = { relu: x => Math.max(0, x), sigmoid: sig, tanh: Math.tanh, none: x => x };
VIZ.neuron = (host, o = {}) => {
  const x = (o.x || [2, -1]).slice(), w = (o.w || [0.5, 1]).slice();
  let b = o.b ?? 0.5, act = o.act || 'relu';
  const svg = svgBox(host, 12, 9);
  const P = frame(svg, 12, 9, [-6, 6], [-2, 6], 1, 1);
  const cv = P.curve('stroke:var(--blue);stroke-width:.09;fill:none');
  const guide = st(E('path', {}, P.lay), 'stroke:var(--muted);stroke-width:.04;fill:none;stroke-dasharray:.12 .1');
  const dot = E('circle', { r: .17, class: 'ix' }, P.lay);
  const S = panel(host);
  const sl = (nm, v, on) => slider(S.side, nm, -3, 3, 0.5, v, on);
  sl('Input x₁', x[0], v => { x[0] = v; draw(); });
  sl('Input x₂', x[1], v => { x[1] = v; draw(); });
  sl('Weight w₁', w[0], v => { w[0] = v; draw(); });
  sl('Weight w₂', w[1], v => { w[1] = v; draw(); });
  sl('Bias b', b, v => { b = v; draw(); });
  presets(S.side, [['ReLU', 'relu'], ['Sigmoid', 'sigmoid'], ['tanh', 'tanh'], ['No activation', 'none']], v => { act = v; draw(); });
  function draw() {
    const f = ACT[act], z = x[0] * w[0] + x[1] * w[1] + b, y = f(z);
    cv(f);
    set(dot, { cx: P.X(clamp(z, -6, 6)), cy: P.Y(y) });
    guide.setAttribute('d', `M${P.X(z)} ${P.Y(0)}L${P.X(z)} ${P.Y(y)}`);
    tex(S.m, R`z = (${G(x[0])})(${G(w[0])}) + (${G(x[1])})(${G(w[1])}) + (${G(b)}) = ${G(z)}`);
    S.big.textContent = `z = ${F(z)}  →  output y = ${N4(y)}`;
    S.nt.textContent = (act === 'relu' ? (z > 0 ? 'z is positive, so ReLU passes it through unchanged.' : 'z ≤ 0, so ReLU outputs 0, and a small nudge to an input leaves the output at 0.')
      : act === 'none' ? 'No activation: the output is just the weighted sum plus the bias.'
      : act === 'sigmoid' ? 'Sigmoid squeezes any z into the range 0 to 1.' : 'tanh squeezes any z into the range −1 to 1.') + ' The blue curve is the activation; the dot sits at this z.';
  }
  draw();
};

// ---------------------------------------------------------------- 13. one neuron as a straight decision boundary
const GATES = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], XOR: [0, 1, 1, 0] };
VIZ.boundary = (host, o = {}) => {
  const pts = [[0, 0], [0, 1], [1, 0], [1, 1]];
  let gate = o.gate || 'AND', w = (o.w || [1, 1]).slice(), b = o.b ?? -1.5;
  const B = board(host, 2);
  const ln = E('line', { class: 'L2' }, B.lay);
  const nv = arrow(B.lay, 'v2');
  const rings = pts.map(() => st(E('circle', { r: .26 }, B.lay), 'fill:none;stroke:var(--or);stroke-width:.06'));
  const dots = pts.map(p => E('circle', { r: .14, cx: p[0], cy: p[1] }, B.lay));
  rings.forEach((c, i) => set(c, { cx: pts[i][0], cy: pts[i][1] }));
  const S = panel(host);
  presets(S.side, Object.keys(GATES).map(k => [k, k]), v => { gate = v; draw(); });
  slider(S.side, 'Weight w₁', -3, 3, 0.5, w[0], v => { w[0] = v; draw(); });
  slider(S.side, 'Weight w₂', -3, 3, 0.5, w[1], v => { w[1] = v; draw(); });
  slider(S.side, 'Bias b', -3, 3, 0.5, b, v => { b = v; draw(); });
  function draw() {
    const y = GATES[gate], nn = Math.hypot(w[0], w[1]);
    let ok = 0;
    pts.forEach((p, i) => {
      const pred = w[0] * p[0] + w[1] * p[1] + b > 0 ? 1 : 0;
      if (pred === y[i]) ok++;
      st(dots[i], `fill:${y[i] ? 'var(--green)' : 'var(--red)'}`);
      rings[i].style.opacity = pred === y[i] ? 0 : 1;
    });
    if (nn > 1e-9) {
      const p0 = [-b * w[0] / (nn * nn), -b * w[1] / (nn * nn)], d = [-w[1] / nn, w[0] / nn];
      set(ln, { x1: p0[0] - 9 * d[0], y1: p0[1] - 9 * d[1], x2: p0[0] + 9 * d[0], y2: p0[1] + 9 * d[1] });
      nv(p0, [p0[0] + 0.7 * w[0] / nn, p0[1] + 0.7 * w[1] / nn]);
    } else { set(ln, { x1: 0, y1: 0, x2: 0, y2: 0 }); nv([0, 0], [0, 0]); }
    tex(S.m, R`z = ${G(w[0])}\,x_1 + ${G(w[1])}\,x_2 + (${G(b)}),\quad \text{predict 1 if } z > 0`);
    S.big.textContent = `${ok} of 4 points correct for ${gate}`;
    S.nt.textContent = 'Green points should give 1, red points 0; an orange ring marks a mistake. The purple arrow points to the side where z > 0. ' +
      (gate === 'XOR' ? 'Try as long as you like: no straight line gets all four XOR points.' : 'The orange line is where z = 0.');
  }
  draw();
};

// ---------------------------------------------------------------- 14. attention for one query: scores, weights, mixture
VIZ.attn = (host, o = {}) => {
  const K = o.keys || [[1, 0], [0, 1]], V = o.values || [[10, 0], [0, 20]];
  const names = o.names || K.map((_, i) => String.fromCharCode(65 + i));
  let t = o.t ?? 1, s = o.s ?? 1, scale = o.scale !== false;
  const n = K.length, W = 12, Hh = 8, base = Hh - 1, top = 0.9, bw = (W - 1) / n;
  const svg = svgBox(host, W, Hh);
  E('line', { class: 'ax', x1: 0.4, x2: W - 0.4, y1: base, y2: base }, svg);
  const bars = names.map((nm, i) => {
    const cx = 0.5 + i * bw + bw / 2;
    const r = st(E('rect', { x: cx - bw * 0.3, width: bw * 0.6 }, svg), 'fill:var(--blue);opacity:.85');
    const v = E('text', { x: cx, 'text-anchor': 'middle' }, svg);
    const tt = E('text', { x: cx, y: base + 0.6, 'text-anchor': 'middle' }, svg); tt.textContent = 'source ' + nm;
    return { r, v };
  });
  const S = panel(host);
  tex(S.m, R`w_i = \operatorname{softmax}_i\!\left(\frac{\mathbf q\cdot\mathbf k_i}{\sqrt{d_k}}\right),\qquad \text{output} = \textstyle\sum_i w_i\,\mathbf v_i`);
  slider(S.side, 'Query direction t (q = s·[t, 1 − t])', 0, 1, 0.05, t, v => { t = v; draw(); });
  slider(S.side, 'Query size s', 1, 10, 1, s, v => { s = v; draw(); });
  const bt = button(S.side, '', () => { scale = !scale; draw(); });
  function draw() {
    const q = [s * t, s * (1 - t)], d = K[0].length;
    const sc = K.map(k => k.reduce((a, kj, j) => a + kj * q[j], 0) / (scale ? Math.sqrt(d) : 1));
    const m = Math.max(...sc), e = sc.map(v => Math.exp(v - m)), z = e.reduce((a, b) => a + b, 0), p = e.map(v => v / z);
    const out = V[0].map((_, j) => p.reduce((a, pi, i) => a + pi * V[i][j], 0));
    p.forEach((pi, i) => { const h = pi * (base - top); set(bars[i].r, { y: base - h, height: Math.max(h, 0.001) }); set(bars[i].v, { y: base - h - 0.2 }); bars[i].v.textContent = pi.toFixed(3); });
    bt.textContent = 'Divide scores by √d: ' + (scale ? 'on' : 'off');
    S.big.textContent = `Output ≈ [${out.map(v => v.toFixed(2)).join(', ')}]`;
    S.nt.textContent = `Query [${F(q[0])}, ${F(q[1])}], scores [${sc.map(v => v.toFixed(3)).join(', ')}]. Keys decide the weights; values are what gets mixed. A longer query (bigger s) makes the weights sharper.`;
  }
  draw();
};

// ---------------------------------------------------------------- 15. self-attention matrix with and without a causal mask
VIZ.attnmat = (host, o = {}) => {
  const X0 = (o.x || [[1, 0], [0, 1], [1, 1]]).map(r => r.slice()), vs = o.v || [10, 20];
  const names = o.names || X0.map((_, i) => String.fromCharCode(65 + i));
  const X = X0.map(r => r.slice()), last = X.length - 1;
  let mode = o.mode || 'causal';
  host.className += ' one';
  const wrap = H('div', 'vzr', null, host);
  const m1 = H('div', 'm', null, wrap);
  tex(m1, R`\text{weights} = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt d} + \text{mask}\right),\qquad \text{output} = \text{weights}\;V`);
  presets(wrap, [['No mask', 'none'], ['Causal mask (−∞)', 'causal'], ['Bug: future scores set to 0', 'zero']], v => { mode = v; draw(); });
  slider(wrap, `Change ${names[last]}: entry 1`, -10, 10, 1, X[last][0], v => { X[last][0] = v; draw(); });
  slider(wrap, `Change ${names[last]}: entry 2`, -10, 10, 1, X[last][1], v => { X[last][1] = v; draw(); });
  const grid = H('div', null, null, wrap);
  grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;justify-content:center';
  const big = H('p', 'big', null, wrap), nt = H('p', null, null, wrap);
  const dotp = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0);
  const run = Xs => {
    const d = Xs[0].length, Vm = Xs.map(r => r.map((v, j) => v * vs[j]));
    const Wm = Xs.map((q, i) => {
      const sc = Xs.map((k, j) => (j > i && mode === 'causal') ? -Infinity : (j > i && mode === 'zero') ? 0 : dotp(q, k) / Math.sqrt(d));
      const mx = Math.max(...sc), e = sc.map(v => Math.exp(v - mx)), z = e.reduce((a, b) => a + b, 0);
      return e.map(v => v / z);
    });
    return { Wm, O: Wm.map(w => Vm[0].map((_, j) => w.reduce((s, wi, k) => s + wi * Vm[k][j], 0))) };
  };
  const cell = p => `<td style="background:color-mix(in srgb, var(--blue) ${Math.round(p * 75)}%, transparent)">${p.toFixed(3)}</td>`;
  function draw() {
    const R0 = run(X0), R1 = run(X);
    grid.innerHTML = '<table class="t"><thead><tr><th>reader ↓ / source →</th>' + names.map(nm => `<th>${nm}</th>`).join('') + '</tr></thead><tbody>' +
      R1.Wm.map((r, i) => `<tr><th>${names[i]}</th>${r.map(cell).join('')}</tr>`).join('') + '</tbody></table>' +
      '<table class="t"><thead><tr><th>row</th><th>output</th></tr></thead><tbody>' +
      R1.O.map((r, i) => `<tr><th>${names[i]}</th><td>[${r.map(v => v.toFixed(3)).join(', ')}]</td></tr>`).join('') + '</tbody></table>';
    let moved = false;
    for (let i = 0; i < last; i++) R1.O[i].forEach((v, j) => { if (Math.abs(v - R0.O[i][j]) > 1e-9) moved = true; });
    const edited = X[last].some((v, j) => v !== X0[last][j]);
    big.textContent = mode === 'none' ? 'No mask: every row reads every row.' : mode === 'causal' ? 'Causal mask: each row reads itself and earlier rows only.' : 'Bug: future scores set to 0 instead of −∞.';
    nt.textContent = 'Each row is a reader; each column is a source; every row sums to 1. ' +
      (!edited ? `Now change ${names[last]} with the sliders and see whether the earlier outputs move.` :
        moved ? `Changing ${names[last]} changed an earlier output: information is leaking from the future.` : `Changing ${names[last]} left every earlier output unchanged ✓`);
  }
  draw();
};

// ---------------------------------------------------------------- 16. rotary position embedding in 2D
VIZ.rope = (host, o = {}) => {
  const q = o.q || [2, 0.5], k = o.k || [1.5, 1];
  let m = o.m ?? 2, n = o.n ?? 0, th = o.theta ?? 0.5;
  const B = board(host, 3);
  const A1 = arrow(B.lay, 'v1'), A2 = arrow(B.lay, 'v2');
  const lq = label(B, 'q'), lk = label(B, 'k');
  const S = panel(host);
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const sm = slider(S.side, 'Query position m', 0, 12, 1, m, v => { m = v; draw(); });
  const sn = slider(S.side, 'Key position n', 0, 12, 1, n, v => { n = v; draw(); });
  slider(S.side, 'Angle per position θ', 0.1, 1.5, 0.1, th, v => { th = v; draw(); });
  presets(S.side, [['m 2, n 0', [2, 0]], ['m 5, n 3', [5, 3]], ['m 11, n 9', [11, 9]], ['m 0, n 2', [0, 2]]], v => { m = v[0]; n = v[1]; sm(m); sn(n); draw(); });
  function draw() {
    const a = rot(q, m * th), b = rot(k, n * th);
    A1([0, 0], a); A2([0, 0], b);
    lq(a[0] * 1.18, a[1] * 1.18); lk(b[0] * 1.18, b[1] * 1.18);
    const dot = a[0] * b[0] + a[1] * b[1];
    tex(S.m, R`R(m\theta)\,\mathbf q\cdot R(n\theta)\,\mathbf k = ${G(dot)}`);
    S.big.textContent = `offset m − n = ${m - n},  score = ${N4(dot)}`;
    S.nt.textContent = 'q (orange) is turned by mθ and k (purple) by nθ. Move both positions by the same amount: the arrows turn together and the score stays put. Only the offset m − n matters.';
  }
  draw();
};

// ---------------------------------------------------------------- 17. learning-rate schedules with optional warm-up
VIZ.sched = (host, o = {}) => {
  let kind = o.kind || 'cosine', warm = o.warm ?? 0;
  const T = 100;
  const svg = svgBox(host, 12, 8);
  const P = frame(svg, 12, 8, [0, T], [0, 1.1], 20, 0.25);
  const cv = P.curve('stroke:var(--blue);stroke-width:.09;fill:none');
  const S = panel(host);
  const NAMES = { const: 'Constant', step: 'Step: halve every 25 updates', exp: 'Exponential: × 0.97 per update', cosine: 'Cosine to 0', linear: 'Linear to 0' };
  presets(S.side, Object.keys(NAMES).map(k => [NAMES[k].split(':')[0], k]), v => { kind = v; draw(); });
  slider(S.side, 'Warm-up updates', 0, 30, 1, warm, v => { warm = v; draw(); });
  const lr = t => {
    if (warm && t < warm) return (t + 1) / warm;
    const s = t - warm, u = s / Math.max(1, T - warm);
    return kind === 'const' ? 1 : kind === 'step' ? 0.5 ** Math.floor(s / 25) : kind === 'exp' ? 0.97 ** s : kind === 'cosine' ? 0.5 * (1 + Math.cos(Math.PI * u)) : 1 - u;
  };
  function draw() {
    cv(lr);
    tex(S.m, R`\eta_t = \eta_{\max}\cdot \text{schedule}(t)`);
    S.big.textContent = `${NAMES[kind]}${warm ? `, after ${warm} warm-up updates` : ''}`;
    S.nt.textContent = `As a fraction of the peak rate: update 0 → ${N4(lr(0))}, update 1 → ${N4(lr(1))}, update 2 → ${N4(lr(2))}, update 50 → ${N4(lr(50))}, update 99 → ${N4(lr(99))}. The counter here is optimizer updates, starting at 0.`;
  }
  draw();
};
}
