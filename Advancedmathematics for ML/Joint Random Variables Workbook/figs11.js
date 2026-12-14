// Figures for the Joint Random Variables Workbook (Fanout 11.1-11.5)
// pmfgrid  : joint PMF table: marginals, events, conditional slices, independence test, joint CDF, rectangles, conditional moments
// dens2d   : joint density on a region: event probabilities, slices (marginal + conditional), clipped CDF, rectangles, sampling
// cov2d    : point cloud with covariance ellipses, principal axes, regression line, conditional slice, variance in a direction
// normcurve: normal areas, binomial approximation with continuity correction, the shrinking sample mean
{
const { E, set, H, tex, clamp, presets } = VZ;

if (typeof document !== 'undefined' && !document.getElementById('jrv-css')) {
  const st = document.createElement('style'); st.id = 'jrv-css';
  st.textContent = `
.jwrap{overflow-x:auto;min-width:0}
.jt{border-collapse:collapse;margin:4px auto;font-size:15px;font-variant-numeric:tabular-nums}
.jt th,.jt td{border:1px solid var(--line);padding:6px 8px;text-align:center;min-width:54px}
.jt th{color:var(--muted);font-weight:600;font-size:13px}
.jt td.c{cursor:pointer}
.jt td.on{outline:3px solid var(--or);outline-offset:-3px;font-weight:700}
.jt td.dim{opacity:.38}
.jt td.mg{font-weight:700;background:var(--amberbg)}
.jt td.mg.on{outline:3px solid var(--or);outline-offset:-3px}
.jt td.good{box-shadow:inset 0 0 0 3px var(--green)}
.jt td.bad{box-shadow:inset 0 0 0 3px var(--red)}
.jt td.mo{font-size:13px;background:var(--bluebg)}
.jt small{display:block;color:var(--muted);font-size:11px;font-weight:400}
.vz .hm{stroke:none}
.vz .sup{fill:none;stroke:var(--blue);stroke-width:.06}
.vz .slc{stroke:var(--or);stroke-width:.13;stroke-linecap:round}
.vz .slc0{stroke:var(--or);stroke-width:.045;stroke-dasharray:.15 .1}
.vz .cdfq{fill:var(--pu);fill-opacity:.16;stroke:var(--pu);stroke-width:.05;stroke-dasharray:.14 .09}
.vz .rq{fill:var(--or);fill-opacity:.2;stroke:var(--or);stroke-width:.06}
.vz .kn{fill:var(--paper);stroke:var(--pu);stroke-width:.08}
.vz .cd{fill:var(--ink)}
.vz .pt{fill:var(--blue);fill-opacity:.5}
.vz .pt.qp{fill:var(--blue);fill-opacity:.8}
.vz .pt.qn{fill:var(--red);fill-opacity:.8}
.vz .pt.near{fill:var(--or);fill-opacity:1}
.vz .sp{fill:var(--ink);fill-opacity:.55}
.vz .ell{fill:none;stroke:var(--pu);stroke-width:.06}
.vz .eig{stroke:var(--green);stroke-width:.09}
.vz .reg{stroke:var(--red);stroke-width:.06}
.vz .cnd{stroke:var(--or);stroke-width:.16;stroke-linecap:round}
.vz .cnd2{stroke:var(--or);stroke-width:.07;stroke-opacity:.6}
.vz .cm{fill:var(--or)}
.vz .dash{stroke:var(--ink);stroke-width:.035;stroke-dasharray:.15 .1;opacity:.6}
.vz .dir{stroke:var(--green);stroke-width:.16;stroke-linecap:round}
.vz .crv{fill:none;stroke:var(--ink);stroke-width:.06}
.vz .crv0{fill:none;stroke:var(--muted);stroke-width:.05;stroke-dasharray:.15 .1}
.vz .crv2{fill:none;stroke:var(--blue);stroke-width:.07}
.vz .ar{fill:var(--blue);fill-opacity:.28;stroke:none}
.vz .bar{fill:var(--muted);fill-opacity:.3}
.vz .bar.on{fill:var(--or);fill-opacity:.55}
.vz .cap{fill:var(--ink);font-size:.4px}
.vzr input[type=range]{width:100%}
.vzr label{display:block;font-size:14px;color:var(--muted);margin-top:8px}`;
  document.head.appendChild(st);
}

// ---------- shared helpers ----------
const rnd = (v, k) => { const r = Math.round(v * k) / k; return Object.is(r, -0) ? '0' : String(r); };
const N2 = v => rnd(v, 100), N3 = v => rnd(v, 1000), N4 = v => rnd(v, 10000);
const TX = v => N2(v).replace('-', '−');
const LB = v => N3(v).replace('-', '−');
const fx3 = v => Math.round(v * 1000) / 1000;
const SQ2PI = Math.sqrt(2 * Math.PI);

function slider(side, txt, min, max, step, val, on, fmt) {
  const lab = H('label', '', txt + ' = <b></b>', side), b = lab.querySelector('b');
  const s = H('input', '', null, side);
  s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = val;
  s.setAttribute('aria-label', txt.replace(/<[^>]+>/g, ''));
  const show = () => { b.textContent = (fmt || TX)(+s.value); };
  s.addEventListener('input', () => { show(); on(+s.value); });
  show();
  return { el: s, lab, set: v => { s.value = v; show(); } };
}
function nice(span) {
  const raw = span / 8, m = Math.pow(10, Math.floor(Math.log10(raw))), q = raw / m;
  return m * (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10);
}
// a plot with its own x and y ranges; o.eq keeps equal scales, o.h sets the height (width is 10)
function plot(host, Rg, o = {}) {
  const [x0, x1, y0, y1] = Rg, W = 10, Ht = o.h || 10, L = o.yl === false ? 0.35 : 1.0, Bm = 0.75, Tp = 0.3, Rt = 0.3;
  const svg = E('svg', { viewBox: `0 0 ${W} ${Ht}`, class: 'vz', role: 'img' });
  if (Ht !== 10) svg.style.aspectRatio = W + ' / ' + Ht;
  host.appendChild(svg);
  let sx = (W - L - Rt) / (x1 - x0), sy = (Ht - Bm - Tp) / (y1 - y0);
  if (o.eq) { const s = Math.min(sx, sy); sx = s; sy = s; }
  const X = x => L + (x - x0) * sx, Y = y => Ht - Bm - (y - y0) * sy;
  const xs = o.xs || nice(x1 - x0), ys = o.ys || nice(y1 - y0);
  for (let i = Math.ceil(x0 / xs - 1e-9); i * xs <= x1 + 1e-9; i++) {
    const x = i * xs;
    E('line', { x1: fx3(X(x)), y1: fx3(Y(y0)), x2: fx3(X(x)), y2: fx3(Y(y1)), class: Math.abs(x) < 1e-9 ? 'ax' : 'gl' }, svg);
    if (i % 2 === 0) E('text', { x: fx3(X(x)), y: fx3(Y(y0) + 0.52), 'text-anchor': 'middle' }, svg).textContent = LB(x);
  }
  for (let j = Math.ceil(y0 / ys - 1e-9); j * ys <= y1 + 1e-9; j++) {
    const y = j * ys;
    E('line', { x1: fx3(X(x0)), y1: fx3(Y(y)), x2: fx3(X(x1)), y2: fx3(Y(y)), class: Math.abs(y) < 1e-9 ? 'ax' : 'gl' }, svg);
    if (o.yl !== false && j % 2 === 0) E('text', { x: fx3(X(x0) - 0.12), y: fx3(Y(y) + 0.15), 'text-anchor': 'end' }, svg).textContent = LB(y);
  }
  const g = E('g', {}, svg);
  const inv = ev => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [x0 + (q.x - L) / sx, y0 + (Ht - Bm - q.y) / sy];
  };
  return { svg, g, X, Y, inv, sx, sy };
}
function drag(P, on) {
  let d = false;
  P.svg.addEventListener('pointerdown', ev => { d = true; try { P.svg.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } on(P.inv(ev)); });
  P.svg.addEventListener('pointermove', ev => { if (d) on(P.inv(ev)); });
  const up = () => { d = false; };
  P.svg.addEventListener('pointerup', up); P.svg.addEventListener('pointercancel', up);
}
const pth = (pts, P) => 'M' + pts.map(q => fx3(P.X(q[0])) + ',' + fx3(P.Y(q[1]))).join('L');
function curve(P, fn, x0, x1, cls, N) {
  N = N || 240; const pts = [];
  for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; pts.push([x, fn(x)]); }
  return E('path', { d: pth(pts, P), class: cls }, P.g);
}
function mini(host, xr, fn, cap, mark) {
  const N = 240; let ym = 0;
  for (let i = 0; i <= N; i++) { const v = fn(xr[0] + (xr[1] - xr[0]) * i / N); if (v > ym) ym = v; }
  const top = ym > 0 ? ym * 1.25 : 1;
  const P = plot(host, [xr[0], xr[1], 0, top], { h: 5.2, yl: false });
  curve(P, fn, xr[0], xr[1], 'crv2', N);
  if (mark != null) E('line', { x1: fx3(P.X(mark)), y1: fx3(P.Y(0)), x2: fx3(P.X(mark)), y2: fx3(P.Y(top)), class: 'slc0' }, P.g);
  E('text', { x: 0.55, y: 0.7, class: 'cap' }, P.svg).textContent = cap;
  return P;
}
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function stats(pts) {
  const n = pts.length; let mx = 0, my = 0;
  pts.forEach(q => { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
  let vx = 0, vy = 0, c = 0;
  pts.forEach(q => { const dx = q[0] - mx, dy = q[1] - my; vx += dx * dx; vy += dy * dy; c += dx * dy; });
  vx /= n; vy /= n; c /= n;
  return { mx, my, vx, vy, c, r: vx > 0 && vy > 0 ? c / Math.sqrt(vx * vy) : NaN };
}
function eig2(a, b, d) {
  const m = (a + d) / 2, r = Math.sqrt(((a - d) / 2) ** 2 + b * b), l1 = m + r, l2 = m - r;
  let e1 = Math.abs(b) > 1e-12 ? [b, l1 - a] : (a >= d ? [1, 0] : [0, 1]);
  const nn = Math.hypot(e1[0], e1[1]); e1 = [e1[0] / nn, e1[1] / nn];
  return { l1, l2, e1, e2: [-e1[1], e1[0]] };
}
const erf = x => {
  const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
};
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * SQ2PI);
const LF = [0]; for (let i = 1; i <= 400; i++) LF[i] = LF[i - 1] + Math.log(i);
const bpmf = (n, p, k) => (k < 0 || k > n) ? 0 : Math.exp(LF[n] - LF[k] - LF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));

// ======================================================================
// pmfgrid: a joint probability table
// ======================================================================
const TAB = {
  t1: { xs: [0, 1, 2], ys: [0, 1, 2], p: [[.10, .05, .05], [.10, .20, .10], [.05, .15, .20]] },
  ind: { xs: [0, 1], ys: [0, 1, 2], p: [[.06, .15, .09], [.14, .35, .21]] },
  row: { xs: [0, 1, 2], ys: [0, 1, 2], p: [[.04, .08, .08], [.06, .24, .10], [.10, .08, .22]] },
  up: { xs: [0, 1, 2], ys: [0, 1, 2], p: [[.10, .20, .10], [0, .20, .20], [0, 0, .20]] },
  two: { xs: [0, 1], ys: [0, 1], p: [[.40, .10], [.10, .40]] },
  odd: { xs: [0, 0.5, 2], ys: [1, 3], p: [[.20, .10], [.30, .10], [.10, .20]] }
};
const MODE_NM = { table: 'Table', marg: 'Marginals', event: 'Events', cond: 'Conditional', indep: 'Independence test', cdf: 'Joint CDF', rect: 'Rectangle', mom: 'Moments' };
VIZ.pmfgrid = (host, o = {}) => {
  const T = o.tab || TAB[o.t || 't1'], xs = T.xs, ys = T.ys, p = T.p, m = xs.length, n = ys.length;
  const px = p.map(r => r.reduce((s, v) => s + v, 0));
  const py = ys.map((_, j) => p.reduce((s, r) => s + r[j], 0));
  const pmax = Math.max(...p.map(r => Math.max(...r)));
  const lo = Math.min(xs[0], ys[0]) - 1, hi = Math.max(xs[m - 1], ys[n - 1]) + 1;
  let mode = o.mode || 'table', ev = o.ev || 'eq', k = o.k != null ? o.k : 2;
  let cv = o.cond || ['Y', ys[1 % n]], sel = o.sel || null;
  let a = o.a != null ? o.a : xs[1 % m], b = o.b != null ? o.b : ys[1 % n];
  const R4 = (o.r || [xs[0], xs[m - 1], ys[0], ys[n - 1]]).slice();
  const wrap = H('div', 'jwrap', '', host);
  const side = H('div', 'vzr', '', host);
  const mA = H('div', 'm', '', side), big = H('p', 'big', '', side), mB = H('div', 'm', '', side), note = H('p', '', '', side);
  const ctl = H('div', '', '', side);
  if (o.modes) presets(side, o.modes.map(q => [MODE_NM[q], q]), q => { mode = q; build(); });
  const F = (aa, bb) => { let s = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (xs[i] <= aa + 1e-9 && ys[j] <= bb + 1e-9) s += p[i][j]; return s; };
  const EV = {
    eq: ['X=Y', 'X = Y', (x, y) => Math.abs(x - y) < 1e-9],
    lt: ['X\\lt Y', 'X < Y', (x, y) => x < y - 1e-9],
    gt: ['X\\gt Y', 'X > Y', (x, y) => x > y + 1e-9],
    sum: [null, 'X + Y ≤ k', (x, y) => x + y <= k + 1e-9],
    or0: ['X=0\\ \\text{or}\\ Y=0', 'X = 0 or Y = 0', (x, y) => x === 0 || y === 0],
    near: ['|X-Y|\\le 1', '|X − Y| ≤ 1', (x, y) => Math.abs(x - y) <= 1 + 1e-9]
  };
  const evTex = () => ev === 'sum' ? 'X+Y\\le ' + TX(k) : EV[ev][0];
  function build() {
    ctl.textContent = '';
    if (mode === 'event') {
      presets(ctl, (o.evs || ['eq', 'lt', 'gt', 'sum', 'or0']).map(q => [EV[q][1], q]), q => { ev = q; draw(); });
      slider(ctl, 'k (for X + Y ≤ k)', 0, xs[m - 1] + ys[n - 1], 1, k, v => { k = v; draw(); });
    } else if (mode === 'cond') {
      presets(ctl, ys.map(y => ['Given Y = ' + LB(y), ['Y', y]]).concat(xs.map(x => ['Given X = ' + LB(x), ['X', x]])), q => { cv = q; draw(); });
    } else if (mode === 'cdf') {
      slider(ctl, 'a (X ≤ a)', lo, hi, 0.25, a, v => { a = v; draw(); });
      slider(ctl, 'b (Y ≤ b)', lo, hi, 0.25, b, v => { b = v; draw(); });
    } else if (mode === 'rect') {
      ['r (r < X)', 's (X ≤ s)', 't (t < Y)', 'u (Y ≤ u)'].forEach((nm, q) => slider(ctl, nm, lo, hi, 0.25, R4[q], v => { R4[q] = v; draw(); }));
    }
    draw();
  }
  function draw() {
    const showM = ['marg', 'cond', 'indep', 'mom', 'table'].includes(mode) && o.marg !== false;
    let cj = -1, ci = -1;
    if (mode === 'cond') { if (cv[0] === 'Y') cj = ys.indexOf(cv[1]); else ci = xs.indexOf(cv[1]); }
    const test = mode === 'event' ? EV[ev][2] : null;
    let h = '<table class="jt"><thead><tr><th>X ↓ &nbsp; Y →</th>' + ys.map(y => '<th>' + LB(y) + '</th>').join('') + (showM ? '<th>p<sub>X</sub>(x)</th>' : '') + '</tr></thead><tbody>';
    for (let i = 0; i < m; i++) {
      h += '<tr><th>' + LB(xs[i]) + '</th>';
      for (let j = 0; j < n; j++) {
        const x = xs[i], y = ys[j], v = p[i][j]; let cls = 'c', sub = '';
        if (mode === 'event') cls += test(x, y) ? ' on' : ' dim';
        else if (mode === 'cond') {
          if (cj >= 0) { if (j === cj) { cls += ' on'; if (py[j] > 0) sub = '÷ ' + N3(py[j]) + ' → ' + N3(v / py[j]); } else cls += ' dim'; }
          else if (i === ci) { cls += ' on'; if (px[i] > 0) sub = '÷ ' + N3(px[i]) + ' → ' + N3(v / px[i]); } else cls += ' dim';
        } else if (mode === 'indep') {
          const q = px[i] * py[j], ok = Math.abs(q - v) < 1e-9; cls += ok ? ' good' : ' bad'; sub = (ok ? '✓ ' : '✗ ') + N4(q);
        } else if (mode === 'cdf') cls += (x <= a + 1e-9 && y <= b + 1e-9) ? ' on' : ' dim';
        else if (mode === 'rect') cls += (x > R4[0] + 1e-9 && x <= R4[1] + 1e-9 && y > R4[2] + 1e-9 && y <= R4[3] + 1e-9) ? ' on' : ' dim';
        else if (sel && mode === 'table' && i === sel[0] && j === sel[1]) cls += ' on';
        else if (sel && mode === 'marg' && (i === sel[0] || j === sel[1])) cls += ' on';
        const bg = v > 0 ? 'background:color-mix(in srgb, var(--blue) ' + Math.round(8 + 40 * v / pmax) + '%, transparent)' : '';
        h += '<td class="' + cls + '" data-i="' + i + '" data-j="' + j + '" tabindex="0" style="' + bg + '">' + N3(v) + (sub ? '<small>' + sub + '</small>' : '') + '</td>';
      }
      if (showM) h += '<td class="mg' + ((mode === 'cond' && i === ci) || (mode === 'marg' && sel && i === sel[0]) ? ' on' : '') + '">' + N3(px[i]) + '</td>';
      h += '</tr>';
    }
    if (showM) h += '<tr><th>p<sub>Y</sub>(y)</th>' + py.map((v, j) => '<td class="mg' + (j === cj || (mode === 'marg' && sel && j === sel[1]) ? ' on' : '') + '">' + N3(v) + '</td>').join('') + '<td class="mg">' + N3(px.reduce((s, v) => s + v, 0)) + '</td></tr>';
    const mY = ys.map((_, j) => py[j] > 0 ? xs.reduce((s, x, i) => s + x * p[i][j], 0) / py[j] : NaN);
    const vY = ys.map((_, j) => py[j] > 0 ? xs.reduce((s, x, i) => s + x * x * p[i][j], 0) / py[j] - mY[j] * mY[j] : NaN);
    if (mode === 'mom') {
      h += '<tr><th>m(y) = E[X | Y=y]</th>' + mY.map(v => '<td class="mo">' + N3(v) + '</td>').join('') + '<td></td></tr>';
      h += '<tr><th>v(y) = Var(X | Y=y)</th>' + vY.map(v => '<td class="mo">' + N3(v) + '</td>').join('') + '<td></td></tr>';
    }
    h += '</tbody></table>';
    wrap.innerHTML = h;
    mB.textContent = ''; mA.textContent = '';
    if (mode === 'table') {
      tex(mA, '\\sum_x\\sum_y p_{X,Y}(x,y)=' + N3(px.reduce((s, v) => s + v, 0)));
      big.textContent = sel ? 'P(X = ' + LB(xs[sel[0]]) + ', Y = ' + LB(ys[sel[1]]) + ') = ' + N3(p[sel[0]][sel[1]]) : 'Click a cell';
      note.textContent = 'Each cell is the probability of one ordered pair (x, y). Darker means more likely.' + (p.some(r => r.some(v => v === 0)) ? ' Zero cells are pairs that never happen: the support need not fill the whole grid.' : '');
    } else if (mode === 'marg') {
      const s0 = sel || [0, 0], i = s0[0], j = s0[1];
      tex(mA, 'p_X(' + LB(xs[i]) + ')=' + p[i].map(N3).join('+') + '=' + N3(px[i]));
      tex(mB, 'p_Y(' + LB(ys[j]) + ')=' + p.map(r => N3(r[j])).join('+') + '=' + N3(py[j]));
      big.textContent = 'Row total → p_X, column total → p_Y';
      note.textContent = 'Click any cell to pick its row and column. Each marginal adds to 1.';
    } else if (mode === 'event') {
      const terms = []; let tot = 0;
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (test(xs[i], ys[j])) { terms.push(N3(p[i][j])); tot += p[i][j]; }
      tex(mA, 'P(' + evTex() + ')=' + (terms.length ? terms.join('+') : '0'));
      big.textContent = '= ' + N3(tot);
      note.textContent = 'Test the condition at every pair; add each qualifying cell once.';
    } else if (mode === 'cond') {
      const useY = cj >= 0, idx = useY ? cj : ci, den = useY ? py[idx] : px[idx], val = useY ? ys[idx] : xs[idx];
      if (!(den > 0)) { big.textContent = 'The conditioning probability is 0: this conditional law is undefined.'; note.textContent = ''; return; }
      const vals = useY ? xs.map((x, i) => [x, p[i][idx] / den]) : ys.map((y, j) => [y, p[idx][j] / den]);
      tex(mA, useY ? 'p_{X\\mid Y}(x\\mid ' + LB(val) + ')=\\dfrac{p(x,' + LB(val) + ')}{' + N3(den) + '}' : 'p_{Y\\mid X}(y\\mid ' + LB(val) + ')=\\dfrac{p(' + LB(val) + ',y)}{' + N3(den) + '}');
      big.textContent = vals.map(q => (useY ? 'x=' : 'y=') + LB(q[0]) + ': ' + N3(q[1])).join(',  ');
      tex(mB, (useY ? 'E[X\\mid Y=' : 'E[Y\\mid X=') + LB(val) + ']=' + N3(vals.reduce((s, q) => s + q[0] * q[1], 0)));
      note.textContent = 'The highlighted slice is divided by its own total, so it adds to 1. Other cells do not matter.';
    } else if (mode === 'indep') {
      let bad = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (Math.abs(px[i] * py[j] - p[i][j]) > 1e-9) bad++;
      tex(mA, 'p_{X,Y}(x,y)\\overset{?}{=}p_X(x)\\,p_Y(y)');
      big.textContent = bad ? 'Dependent: ' + bad + ' of ' + (m * n) + ' cells fail' : 'Independent: every cell equals pX · pY';
      note.textContent = 'Small number = pX(x)·pY(y). Green ✓ matches, red ✗ fails. One ✗ proves dependence; ✓ cells alone prove nothing.';
    } else if (mode === 'cdf') {
      tex(mA, 'F(' + TX(a) + ',' + TX(b) + ')=P(X\\le ' + TX(a) + ',\\ Y\\le ' + TX(b) + ')');
      big.textContent = 'F = ' + N3(F(a, b));
      note.textContent = 'Both thresholds are inclusive. Sliding a threshold between support values adds no new mass.';
    } else if (mode === 'rect') {
      const [r, s, t, u] = R4, f1 = F(s, u), f2 = F(r, u), f3 = F(s, t), f4 = F(r, t);
      tex(mA, 'P(' + TX(r) + '\\lt X\\le ' + TX(s) + ',\\ ' + TX(t) + '\\lt Y\\le ' + TX(u) + ')');
      tex(mB, '=' + N3(f1) + '-' + N3(f2) + '-' + N3(f3) + '+' + N3(f4));
      big.textContent = (r < s && t < u) ? '= ' + N3(f1 - f2 - f3 + f4) : 'Need r < s and t < u';
      note.textContent = 'F(s,u) − F(r,u) − F(s,t) + F(r,t): take the big corner, remove two strips, restore their overlap once.';
    } else if (mode === 'mom') {
      const EX = xs.reduce((s, x, i) => s + x * px[i], 0), EY = ys.reduce((s, y, j) => s + y * py[j], 0);
      const VX = xs.reduce((s, x, i) => s + x * x * px[i], 0) - EX * EX, VY = ys.reduce((s, y, j) => s + y * y * py[j], 0) - EY * EY;
      let EXY = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) EXY += xs[i] * ys[j] * p[i][j];
      const Ev = vY.reduce((s, v, j) => s + (py[j] > 0 ? v * py[j] : 0), 0), Vm = VX - Ev, cov = EXY - EX * EY;
      tex(mA, 'E[X]=\\textstyle\\sum_y m(y)p_Y(y)=' + N3(EX));
      tex(mB, '\\mathrm{Var}(X)=\\underbrace{' + N3(Ev) + '}_{E[v(Y)]}+\\underbrace{' + N3(Vm) + '}_{\\mathrm{Var}(m(Y))}=' + N3(VX));
      big.textContent = 'Cov(X,Y) = ' + N3(cov) + ',  ρ = ' + (VX > 0 && VY > 0 ? N3(cov / Math.sqrt(VX * VY)) : 'undefined');
      note.textContent = 'Blue rows: the mean and variance of X inside each column. Averaging the means gives E[X]; spread within plus spread between gives Var(X).';
    }
  }
  wrap.addEventListener('click', e => {
    const td = e.target.closest('td[data-i]'); if (!td) return;
    sel = [+td.dataset.i, +td.dataset.j];
    if (mode === 'cond') cv = ['Y', ys[sel[1]]];
    draw();
  });
  wrap.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const td = e.target.closest('td[data-i]'); if (td) { e.preventDefault(); td.click(); }
  });
  build();
};

// ======================================================================
// dens2d: a joint density on a region
// ======================================================================
const DISK = []; for (let i = 0; i <= 72; i++) DISK.push([Math.cos(i * Math.PI / 36), Math.sin(i * Math.PI / 36)]);
const U01 = [0, 1, 0, 1], BX1 = [-0.25, 1.25, -0.25, 1.25], SQ = [[0, 0], [1, 0], [1, 1], [0, 1]], TRI = [[0, 0], [0, 1], [1, 1]];
const inSq = (x, y) => x > 0 && x < 1 && y > 0 && y < 1, inTri = (x, y) => x > 0 && x < y && y < 1;
const DEN = {
  tri: { nm: 'Triangle, f = 2', f: (x, y) => inTri(x, y) ? 2 : 0, box: BX1, sb: U01, fm: 2, sup: TRI,
    F: (a, b) => { const A = clamp(a, 0, 1), B = clamp(b, 0, 1); return B <= A ? B * B : 2 * A * B - A * A; } },
  sq: { nm: 'Unit square, f = 1', f: (x, y) => inSq(x, y) ? 1 : 0, box: BX1, sb: U01, fm: 1, sup: SQ,
    F: (a, b) => clamp(a, 0, 1) * clamp(b, 0, 1) },
  xy: { nm: 'f = x + y', f: (x, y) => inSq(x, y) ? x + y : 0, box: BX1, sb: U01, fm: 2, sup: SQ,
    F: (a, b) => { const A = clamp(a, 0, 1), B = clamp(b, 0, 1); return A * B * (A + B) / 2; } },
  prod: { nm: 'f = 4xy', f: (x, y) => inSq(x, y) ? 4 * x * y : 0, box: BX1, sb: U01, fm: 4, sup: SQ,
    F: (a, b) => { const A = clamp(a, 0, 1), B = clamp(b, 0, 1); return A * A * B * B; } },
  tri8: { nm: 'f = 8xy on the triangle', f: (x, y) => inTri(x, y) ? 8 * x * y : 0, box: BX1, sb: U01, fm: 8, sup: TRI,
    F: (a, b) => { const A = clamp(a, 0, 1), B = clamp(b, 0, 1); return B <= A ? B ** 4 : 2 * A * A * B * B - A ** 4; } },
  exp: { nm: 'f = e^(−x−y)', f: (x, y) => (x > 0 && y > 0) ? Math.exp(-x - y) : 0, box: [-0.5, 4.5, -0.5, 4.5], sb: [0, 10, 0, 10], fm: 1, G: 700, sup: [[0, 4.5], [0, 0], [4.5, 0]], open: true,
    F: (a, b) => (1 - Math.exp(-Math.max(0, a))) * (1 - Math.exp(-Math.max(0, b))) },
  disk: { nm: 'Uniform disk', f: (x, y) => x * x + y * y < 1 ? 1 / Math.PI : 0, box: [-1.4, 1.4, -1.4, 1.4], sb: [-1, 1, -1, 1], fm: 1 / Math.PI, sup: DISK, F: null }
};
const EVD = {
  sum: { nm: 'X + Y ≤ t', tx: t => 'X+Y\\le ' + TX(t), f: (x, y, t) => x + y <= t },
  diff: { nm: 'Y − X ≤ t', tx: t => 'Y-X\\le ' + TX(t), f: (x, y, t) => y - x <= t },
  x: { nm: 'X ≤ t', tx: t => 'X\\le ' + TX(t), f: (x, y, t) => x <= t },
  y: { nm: 'Y ≤ t', tx: t => 'Y\\le ' + TX(t), f: (x, y, t) => y <= t },
  max: { nm: 'max(X, Y) ≤ t', tx: t => '\\max(X,Y)\\le ' + TX(t), f: (x, y, t) => Math.max(x, y) <= t },
  prod: { nm: 'XY ≤ t', tx: t => 'XY\\le ' + TX(t), f: (x, y, t) => x * y <= t },
  y2x: { nm: 'Y ≤ t·X', tx: t => 'Y\\le ' + TX(t) + 'X', f: (x, y, t) => y <= t * x }
};
function integ(D, pred) {
  const [a0, a1, b0, b1] = D.sb, G = D.G || 500, hx = (a1 - a0) / G, hy = (b1 - b0) / G; let s = 0;
  for (let i = 0; i < G; i++) { const x = a0 + (i + 0.5) * hx; for (let j = 0; j < G; j++) { const y = b0 + (j + 0.5) * hy; if (pred(x, y)) s += D.f(x, y); } }
  return s * hx * hy;
}
function sliceInt(D, on, v, G) {
  G = G || 3000; const lo = on === 'y' ? D.sb[0] : D.sb[2], hi = on === 'y' ? D.sb[1] : D.sb[3], h = (hi - lo) / G; let s = 0;
  for (let i = 0; i < G; i++) { const w = lo + (i + 0.5) * h; s += on === 'y' ? D.f(w, v) : D.f(v, w); }
  return s * h;
}
function sliceRange(D, on, v) {
  const lo = on === 'y' ? D.sb[0] : D.sb[2], hi = on === 'y' ? D.sb[1] : D.sb[3], G = 2000, h = (hi - lo) / G; let a = null, b = null;
  for (let i = 0; i <= G; i++) { const w = lo + i * h; if ((on === 'y' ? D.f(w, v) : D.f(v, w)) > 0) { if (a === null) a = w; b = w; } }
  return a === null ? null : [a, b];
}
function sampleD(D, key, n) {
  const r = Math.random, out = [];
  if (key === 'tri') { for (let i = 0; i < n; i++) { const y = Math.sqrt(r()), x = y * r(); out.push([x, y]); } return out; }
  if (key === 'exp') { for (let i = 0; i < n; i++) out.push([-Math.log(1 - r()), -Math.log(1 - r())]); return out; }
  const [a0, a1, b0, b1] = D.sb;
  while (out.length < n) { const x = a0 + (a1 - a0) * r(), y = b0 + (b1 - b0) * r(); if (r() * D.fm < D.f(x, y)) out.push([x, y]); }
  return out;
}
VIZ.dens2d = (host, o = {}) => {
  let key = o.d || 'tri', mode = o.mode || 'region', ev = o.ev || 'sum', t = o.t != null ? o.t : 1;
  let on = o.on || 'y', v = o.v != null ? o.v : 0.6, a = o.a != null ? o.a : 0.5, b = o.b != null ? o.b : 0.75;
  const R4 = (o.r || [0.2, 0.5, 0.5, 1]).slice();
  let samp = null, P, cells, gO, aS, bS, vS;
  const margC = {};
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const side = H('div', 'vzr', '', host);
  const mA = H('div', 'm', '', side), big = H('p', 'big', '', side), mB = H('div', 'm', '', side), note = H('p', '', '', side);
  const minis = H('div', '', '', side), ctl = H('div', '', '', side);
  if (o.ds) presets(side, o.ds.map(q => [DEN[q].nm, q]), q => { key = q; samp = null; build(); });
  function vRange(D) { return on === 'y' ? [Math.max(D.box[2], D.sb[2]), Math.min(D.box[3], D.sb[3])] : [Math.max(D.box[0], D.sb[0]), Math.min(D.box[1], D.sb[1])]; }
  function build() {
    const D = DEN[key]; wrap.textContent = '';
    P = plot(wrap, D.box, { eq: true });
    const N = 48, [x0, x1, y0, y1] = D.box, cw = (x1 - x0) / N, ch = (y1 - y0) / N;
    const w = fx3(cw * P.sx + 0.012), hh = fx3(ch * P.sy + 0.012);
    cells = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const cx = x0 + (i + 0.5) * cw, cy = y0 + (j + 0.5) * ch, fv = D.f(cx, cy);
      if (!(fv > 0)) continue;
      const op = (0.1 + 0.55 * Math.min(1, fv / D.fm)).toFixed(3);
      cells.push({ x: cx, y: cy, op, r: E('rect', { x: fx3(P.X(x0 + i * cw)), y: fx3(P.Y(y0 + (j + 1) * ch)), width: w, height: hh, class: 'hm', style: 'fill:var(--blue);fill-opacity:' + op }, P.g) });
    }
    E('path', { d: pth(D.sup, P) + (D.open ? '' : 'Z'), class: 'sup' }, P.g);
    gO = E('g', {}, P.g);
    drag(P, q => {
      if (mode === 'cdf') { a = clamp(Math.round(q[0] * 20) / 20, D.box[0], D.box[1]); b = clamp(Math.round(q[1] * 20) / 20, D.box[2], D.box[3]); aS.set(a); bS.set(b); draw(); }
      else if (mode === 'slice') { const rg = vRange(D); v = clamp(Math.round((on === 'y' ? q[1] : q[0]) * 50) / 50, rg[0], rg[1]); vS.set(v); draw(); }
    });
    ctl.textContent = '';
    const lo = D.box[0], hi = D.box[1];
    if (mode === 'region') {
      presets(ctl, (o.evs || ['sum', 'x', 'y', 'max']).map(q => [EVD[q].nm, q]), q => { ev = q; draw(); });
      slider(ctl, 't', lo - (hi - lo) / 2, 2 * hi, 0.05, t, q => { t = q; draw(); });
    } else if (mode === 'slice') {
      presets(ctl, [['Condition on Y = v', 'y'], ['Condition on X = v', 'x']], q => { on = q; const rg = vRange(DEN[key]); v = clamp(v, rg[0], rg[1]); build(); });
      const rg = vRange(D); v = clamp(v, rg[0], rg[1]);
      vS = slider(ctl, 'v (' + on.toUpperCase() + ' = v)', rg[0], rg[1], 0.02, v, q => { v = q; draw(); });
    } else if (mode === 'cdf') {
      aS = slider(ctl, 'a', lo, hi, 0.05, a, q => { a = q; draw(); });
      bS = slider(ctl, 'b', D.box[2], D.box[3], 0.05, b, q => { b = q; draw(); });
    } else if (mode === 'rect') {
      ['r', 's', 't', 'u'].forEach((nm, q) => slider(ctl, nm, q < 2 ? lo : D.box[2], q < 2 ? hi : D.box[3], 0.05, R4[q], z => { R4[q] = z; draw(); }));
    } else if (mode === 'samp') presets(ctl, [['Draw 500 new samples', 1]], () => { samp = null; draw(); });
    draw();
  }
  function draw() {
    const D = DEN[key], [x0, x1, y0, y1] = D.box; gO.textContent = ''; minis.textContent = ''; mA.textContent = ''; mB.textContent = '';
    cells.forEach(c => set(c.r, { style: 'fill:var(--blue);fill-opacity:' + c.op }));
    if (mode === 'region') {
      const E0 = EVD[ev], pred = (x, y) => E0.f(x, y, t);
      cells.forEach(c => { if (pred(c.x, c.y)) set(c.r, { style: 'fill:var(--or);fill-opacity:' + (0.3 + 0.5 * c.op).toFixed(3) }); });
      const pr = integ(D, pred), ar = integ({ f: (x, y) => D.f(x, y) > 0 ? 1 : 0, sb: D.sb, G: D.G }, pred);
      tex(mA, 'P(' + E0.tx(t) + ')=\\iint_{E} f\\,dA');
      big.textContent = 'Probability ≈ ' + N3(pr);
      tex(mB, '\\text{orange area}\\approx ' + N3(ar));
      note.textContent = 'Orange = the event inside the support. Probability is the volume under the density over the orange part; for a constant density it is height × area.';
    } else if (mode === 'slice') {
      const fm = sliceInt(D, on, v), oth = on === 'y' ? 'x' : 'y', Up = on.toUpperCase(), Ot = oth.toUpperCase();
      if (on === 'y') E('line', { x1: fx3(P.X(x0)), y1: fx3(P.Y(v)), x2: fx3(P.X(x1)), y2: fx3(P.Y(v)), class: 'slc0' }, gO);
      else E('line', { x1: fx3(P.X(v)), y1: fx3(P.Y(y0)), x2: fx3(P.X(v)), y2: fx3(P.Y(y1)), class: 'slc0' }, gO);
      const rg = sliceRange(D, on, v);
      if (rg) { const A = on === 'y' ? [rg[0], v] : [v, rg[0]], B = on === 'y' ? [rg[1], v] : [v, rg[1]]; E('line', { x1: fx3(P.X(A[0])), y1: fx3(P.Y(A[1])), x2: fx3(P.X(B[0])), y2: fx3(P.Y(B[1])), class: 'slc' }, gO); }
      tex(mA, 'f_' + Up + '(' + TX(v) + ')=\\int f(' + (on === 'y' ? 'x,' + TX(v) : TX(v) + ',y') + ')\\,d' + oth + '\\approx ' + N3(fm));
      const ck = key + on;
      if (!margC[ck]) { const rr = vRange(D), pts = []; for (let i = 0; i <= 160; i++) { const w = rr[0] + (rr[1] - rr[0]) * i / 160; pts.push([w, sliceInt(D, on, w, 800)]); } margC[ck] = pts; }
      if (fm > 1e-9 && rg) {
        const cf = w => (on === 'y' ? D.f(w, v) : D.f(v, w)) / fm;
        const lo = on === 'y' ? D.sb[0] : D.sb[2], hi = on === 'y' ? D.sb[1] : D.sb[3], G = 3000, h = (hi - lo) / G; let mean = 0;
        for (let i = 0; i < G; i++) { const w = lo + (i + 0.5) * h; mean += w * cf(w) * h; }
        big.textContent = 'Slice: ' + oth + ' from ' + LB(rg[0]) + ' to ' + LB(rg[1]);
        tex(mB, 'E[' + Ot + '\\mid ' + Up + '=' + TX(v) + ']\\approx ' + N3(mean));
        mini(minis, on === 'y' ? [x0, x1] : [y0, y1], cf, 'conditional density of ' + Ot + ' given ' + Up + ' = ' + TX(v));
      } else big.textContent = 'f_' + Up + '(v) = 0 here: no conditional law at this value.';
      const mp = margC[ck], rr = vRange(D);
      mini(minis, on === 'y' ? [y0, y1] : [x0, x1], w => { if (w < rr[0] || w > rr[1]) return 0; const i = Math.min(159, Math.floor((w - rr[0]) / (rr[1] - rr[0]) * 160)); return mp[i][1]; }, 'marginal density of ' + Up + ' (dashed: v)', v);
      note.textContent = 'The thick orange slice is where the density lives at this value. Its total is the marginal density; divided by that total it becomes the conditional density.';
    } else if (mode === 'cdf') {
      const qa = clamp(a, x0, x1), qb = clamp(b, y0, y1);
      E('rect', { x: fx3(P.X(x0)), y: fx3(P.Y(qb)), width: fx3(Math.max(0, P.X(qa) - P.X(x0))), height: fx3(Math.max(0, P.Y(y0) - P.Y(qb))), class: 'cdfq' }, gO);
      E('circle', { cx: fx3(P.X(qa)), cy: fx3(P.Y(qb)), r: 0.17, class: 'kn' }, gO);
      const Fv = D.F ? D.F(a, b) : integ(D, (x, y) => x <= a && y <= b);
      tex(mA, 'F(' + TX(a) + ',' + TX(b) + ')=P(X\\le ' + TX(a) + ',\\ Y\\le ' + TX(b) + ')');
      big.textContent = 'F = ' + N4(Fv);
      if (key === 'tri') { const A = clamp(a, 0, 1), B = clamp(b, 0, 1); tex(mB, 'A=' + TX(A) + ',\\ B=' + TX(B) + (B <= A ? ':\\ B\\le A,\\ F=B^2' : ':\\ A\\lt B,\\ F=2AB-A^2')); }
      note.textContent = 'Drag in the picture or use the sliders. F collects the probability in the purple lower-left quadrant that overlaps the support.';
    } else if (mode === 'rect') {
      const [r, s, tt, u] = R4;
      if (r < s && tt < u) E('rect', { x: fx3(P.X(r)), y: fx3(P.Y(u)), width: fx3(P.X(s) - P.X(r)), height: fx3(P.Y(tt) - P.Y(u)), class: 'rq' }, gO);
      [[s, u], [r, u], [s, tt], [r, tt]].forEach(q => E('circle', { cx: fx3(P.X(q[0])), cy: fx3(P.Y(q[1])), r: 0.1, class: 'cd' }, gO));
      const Fv = (x, y) => D.F ? D.F(x, y) : integ(D, (pp, qq) => pp <= x && qq <= y);
      const f1 = Fv(s, u), f2 = Fv(r, u), f3 = Fv(s, tt), f4 = Fv(r, tt);
      tex(mA, 'P(' + TX(r) + '\\lt X\\le ' + TX(s) + ',\\ ' + TX(tt) + '\\lt Y\\le ' + TX(u) + ')');
      tex(mB, '=' + N4(f1) + '-' + N4(f2) + '-' + N4(f3) + '+' + N4(f4));
      big.textContent = (r < s && tt < u) ? '= ' + N4(f1 - f2 - f3 + f4) : 'Need r < s and t < u';
      note.textContent = 'Corner values F(s,u) − F(r,u) − F(s,t) + F(r,t): subtract the two strips, add back their overlap once.';
    } else if (mode === 'samp') {
      if (!samp) samp = sampleD(D, key, 500);
      cells.forEach(c => set(c.r, { style: 'fill:var(--blue);fill-opacity:' + (c.op * 0.5).toFixed(3) }));
      samp.forEach(q => { if (q[0] < x1 && q[1] < y1) E('circle', { cx: fx3(P.X(q[0])), cy: fx3(P.Y(q[1])), r: 0.055, class: 'sp' }, gO); });
      const S = stats(samp);
      tex(mA, '\\bar x\\approx ' + N3(S.mx) + ',\\quad \\bar y\\approx ' + N3(S.my));
      big.textContent = '500 draws of the pair (X, Y)';
      if (key === 'tri') tex(mB, 'Y=\\sqrt{U_1},\\quad X=Y\\,U_2');
      else mB.textContent = key === 'exp' ? 'X = −ln(1 − U₁), Y = −ln(1 − U₂): independent.' : 'Rejection sampling: propose uniformly, keep with probability f / max f.';
      note.textContent = 'Each dot is one draw. Where the density is high, dots crowd together.';
    }
  }
  build();
};

// ======================================================================
// cov2d: a cloud of pairs, its covariance ellipse and its slices
// ======================================================================
const ZZ = (() => {
  const r = rng(11), Z = [];
  for (let i = 0; i < 400; i++) { const u = r() || 1e-12, w = r(), R = Math.sqrt(-2 * Math.log(u)); Z.push([R * Math.cos(2 * Math.PI * w), R * Math.sin(2 * Math.PI * w)]); }
  const S = stats(Z), l11 = Math.sqrt(S.vx), l21 = S.c / l11, l22 = Math.sqrt(S.vy - l21 * l21);
  return Z.map(q => { const a = (q[0] - S.mx) / l11; return [a, (q[1] - S.my - l21 * a) / l22]; });
})();
const DS = {
  gauss: { nm: 'Gaussian cloud' },
  parab: { nm: 'Parabola', note: 'Y is nearly a function of X, yet ρ ≈ 0: the falling left half cancels the rising right half.', pts: ZZ.map(q => [q[0] * 1.2, 0.4 * (q[0] * 1.2) ** 2 - 1.6 + 0.3 * q[1]]) },
  ring: { nm: 'Ring', note: 'Knowing X pins Y to two values, yet ρ ≈ 0. Correlation only sees straight-line trends.', pts: ZZ.map((q, i) => { const t = 2 * Math.PI * i / ZZ.length; return [2.5 * Math.cos(t) + 0.12 * q[0], 2.5 * Math.sin(t) + 0.12 * q[1]]; }) },
  fan: { nm: 'Fan', note: 'The spread of Y grows with |X|, so they are dependent, but ρ ≈ 0.', pts: ZZ.map(q => [q[0] * 1.2, 0.8 * q[0] * 1.2 * q[1]]) },
  line: { nm: 'Exact line', note: 'Every point lies on one line: |ρ| = 1, Σ is singular and there is no density.', pts: ZZ.map(q => [q[0] * 1.3, -0.75 * q[0] * 1.3 + 0.5]) }
};
const SHOW_NM = { ell: 'Ellipses', eig: 'Principal axes', reg: 'Regression line', cond: 'Slice at x', dir: 'Direction', quad: 'Quadrant signs' };
VIZ.cov2d = (host, o = {}) => {
  let sx = o.sx || 1.5, sy = o.sy || 1, r = o.rho != null ? o.rho : 0.6, ds = o.data || 'gauss';
  const mx = o.mx || 0, my = o.my || 0, BX = o.box || [-4.5, 4.5, -4.5, 4.5];
  const sh = Object.assign({ pts: true }, o.show || {});
  let xc = o.x != null ? o.x : 1.5, th = o.th != null ? o.th : 30;
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const P = plot(wrap, BX, { eq: true, xs: 1, ys: 1 });
  const gP = E('g', {}, P.g), gO = E('g', {}, P.g);
  const dots = ZZ.map(() => E('circle', { r: 0.07, class: 'pt' }, gP));
  const side = H('div', 'vzr', '', host);
  const mA = H('div', 'm', '', side), big = H('p', 'big', '', side), mB = H('div', 'm', '', side), note = H('p', '', '', side);
  const gs = H('div', '', '', side);
  let xS, tS;
  if (!o.fixed) {
    slider(gs, 'σ<sub>X</sub>', 0.3, 2.5, 0.05, sx, q => { sx = q; draw(); });
    slider(gs, 'σ<sub>Y</sub>', 0.3, 2.5, 0.05, sy, q => { sy = q; draw(); });
    slider(gs, 'ρ', -1, 1, 0.05, r, q => { r = q; draw(); });
  }
  const tg = o.toggles || [];
  if (sh.cond || tg.includes('cond')) xS = slider(side, 'slice at x', BX[0], BX[1], 0.1, xc, q => { xc = q; draw(); });
  if (sh.dir || tg.includes('dir')) tS = slider(side, 'direction angle θ (degrees)', 0, 180, 5, th, q => { th = q; draw(); }, q => String(Math.round(q)));
  if (tg.length) presets(side, tg.map(q => ['Show / hide: ' + SHOW_NM[q], q]), q => { sh[q] = !sh[q]; draw(); });
  if (o.sets) presets(side, o.sets.map(q => [DS[q].nm, q]), q => { ds = q; gs.style.display = q === 'gauss' ? '' : 'none'; draw(); });
  drag(P, q => {
    if (sh.cond) { xc = clamp(Math.round(q[0] * 10) / 10, BX[0], BX[1]); xS.set(xc); draw(); }
    else if (sh.dir) { let a = Math.atan2(q[1] - my, q[0] - mx) * 180 / Math.PI; if (a < 0) a += 180; if (a > 180) a -= 180; th = Math.round(a / 5) * 5; tS.set(th); draw(); }
  });
  const ln = (p1, p2, cls) => E('line', { x1: fx3(P.X(p1[0])), y1: fx3(P.Y(p1[1])), x2: fx3(P.X(p2[0])), y2: fx3(P.Y(p2[1])), class: cls }, gO);
  function draw() {
    const g = ds === 'gauss', c0 = Math.sqrt(Math.max(0, 1 - r * r));
    const Q = g ? ZZ.map(q => [mx + sx * q[0], my + sy * (r * q[0] + c0 * q[1])]) : DS[ds].pts;
    const S = stats(Q);
    const ux = g ? mx : S.mx, uy = g ? my : S.my, vx = g ? sx * sx : S.vx, vy = g ? sy * sy : S.vy, cxy = g ? r * sx * sy : S.c;
    const rho = g ? r : S.r, slope = vx > 0 ? cxy / vx : 0;
    Q.forEach((q, i) => {
      const vis = sh.pts && q[0] > BX[0] && q[0] < BX[1] && q[1] > BX[2] && q[1] < BX[3];
      set(dots[i], { cx: fx3(P.X(q[0])), cy: fx3(P.Y(q[1])), visibility: vis ? 'visible' : 'hidden',
        class: 'pt' + (sh.quad ? ((q[0] - ux) * (q[1] - uy) >= 0 ? ' qp' : ' qn') : '') + (sh.cond && Math.abs(q[0] - xc) < 0.2 ? ' near' : '') });
    });
    gO.textContent = '';
    if (sh.quad) { ln([ux, BX[2]], [ux, BX[3]], 'dash'); ln([BX[0], uy], [BX[1], uy], 'dash'); }
    if (sh.ell) {
      const l11 = Math.sqrt(vx), l21 = l11 > 0 ? cxy / l11 : 0, l22 = Math.sqrt(Math.max(0, vy - l21 * l21));
      [1, 2].forEach(c => { const pts = []; for (let i = 0; i <= 120; i++) { const t = 2 * Math.PI * i / 120, a = Math.cos(t), b = Math.sin(t); pts.push([ux + c * l11 * a, uy + c * (l21 * a + l22 * b)]); } E('path', { d: pth(pts, P) + 'Z', class: 'ell' }, gO); });
    }
    const eg = eig2(vx, cxy, vy);
    if (sh.eig) [[eg.l1, eg.e1], [eg.l2, eg.e2]].forEach(([l, e]) => { const s = 2 * Math.sqrt(Math.max(0, l)); ln([ux - s * e[0], uy - s * e[1]], [ux + s * e[0], uy + s * e[1]], 'eig'); });
    if (sh.reg && vx > 0) ln([BX[0], uy + slope * (BX[0] - ux)], [BX[1], uy + slope * (BX[1] - ux)], 'reg');
    const cm = uy + slope * (xc - ux), csd = Math.sqrt(Math.max(0, vy - (vx > 0 ? cxy * cxy / vx : 0)));
    if (sh.cond) {
      ln([xc, BX[2]], [xc, BX[3]], 'dash');
      ln([xc, cm - 2 * csd], [xc, cm + 2 * csd], 'cnd2'); ln([xc, cm - csd], [xc, cm + csd], 'cnd');
      E('circle', { cx: fx3(P.X(xc)), cy: fx3(P.Y(cm)), r: 0.14, class: 'cm' }, gO);
    }
    const ad = [Math.cos(th * Math.PI / 180), Math.sin(th * Math.PI / 180)], dv = ad[0] * ad[0] * vx + 2 * ad[0] * ad[1] * cxy + ad[1] * ad[1] * vy;
    if (sh.dir) { ln([ux - 4.2 * ad[0], uy - 4.2 * ad[1]], [ux + 4.2 * ad[0], uy + 4.2 * ad[1]], 'dash'); const s = 2 * Math.sqrt(Math.max(0, dv)); ln([ux - s * ad[0], uy - s * ad[1]], [ux + s * ad[0], uy + s * ad[1]], 'dir'); }
    tex(mA, '\\Sigma=\\begin{bmatrix} ' + TX(vx) + ' & ' + TX(cxy) + ' \\\\ ' + TX(cxy) + ' & ' + TX(vy) + ' \\end{bmatrix}');
    big.textContent = (g ? 'ρ = ' : 'sample ρ ≈ ') + (isNaN(rho) ? 'undefined' : TX(rho));
    if (sh.cond) tex(mB, 'E[Y\\mid X=' + TX(xc) + ']=' + TX(cm) + ',\\quad \\mathrm{SD}(Y\\mid X)=' + TX(csd));
    else if (sh.dir) tex(mB, 'a=(\\cos\\theta,\\sin\\theta),\\quad a^\\top\\Sigma a=' + TX(dv));
    else if (sh.eig) tex(mB, '\\lambda_1=' + TX(eg.l1) + ',\\quad \\lambda_2=' + TX(eg.l2));
    else if (sh.quad) { const pos = Q.filter(q => (q[0] - ux) * (q[1] - uy) >= 0).length; tex(mB, '\\text{blue (same-sign) share}=' + N2(pos / Q.length) + ',\\quad \\mathrm{Cov}=' + TX(cxy)); }
    else tex(mB, '\\mathrm{Cov}(X,Y)=' + TX(cxy) + ',\\quad \\det\\Sigma=' + TX(vx * vy - cxy * cxy));
    let msg = '';
    if (!g) msg = DS[ds].note;
    else if (Math.abs(r) > 0.999) msg = 'ρ = ±1: every point lies on one line. Σ is singular (det Σ = 0), so there is no ordinary density.';
    else if (sh.cond) msg = 'Orange dot: the conditional mean on the red regression line. Thick bar: ±1 conditional SD, thin bar: ±2. The bar length does not depend on x.';
    else if (sh.dir) msg = 'Green bar: ±2 SD of the projection a·V. Turn θ to find the widest and narrowest directions.';
    else if (sh.quad) msg = 'Blue points have (x − μx)(y − μy) ≥ 0, red points are negative. Covariance is the average of that product.';
    else if (sh.ell && Math.abs(r) < 1e-9 && Math.abs(sx - sy) > 1e-9) msg = 'ρ = 0 with unequal spreads: the ellipses are axis-aligned, not circles.';
    else if (sh.ell) msg = 'Purple ellipses: points at Mahalanobis distance 1 and 2 from the mean.';
    else msg = 'Drag the sliders. Positive ρ tilts the cloud up to the right; negative tilts it down.';
    note.textContent = msg;
  }
  draw();
};

// ======================================================================
// normcurve: normal areas, the binomial approximation and sample means
// ======================================================================
VIZ.normcurve = (host, o = {}) => {
  const mode = o.mode || 'area';
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const side = H('div', 'vzr', '', host);
  const mA = H('div', 'm', '', side), big = H('p', 'big', '', side), mB = H('div', 'm', '', side), note = H('p', '', '', side);
  const shade = (P, f, l0, u0) => { if (!(u0 > l0)) return; const pts = [[l0, 0]]; for (let i = 0; i <= 120; i++) { const x = l0 + (u0 - l0) * i / 120; pts.push([x, f(x)]); } pts.push([u0, 0]); E('path', { d: pth(pts, P) + 'Z', class: 'ar' }, P.g); };
  if (mode === 'area') {
    let mu = o.mu != null ? o.mu : 0, sg = o.sg || 1, l = o.l != null ? o.l : -1, u = o.u != null ? o.u : 1;
    const s0 = sg, xr = o.xr || [mu - 4 * sg, mu + 4 * sg], st = o.st || s0 / 10, ym = 1.08 / (0.6 * s0 * SQ2PI);
    const draw = () => {
      wrap.textContent = '';
      const P = plot(wrap, [xr[0], xr[1], 0, ym], { h: 6.5, yl: false });
      const lInf = l <= xr[0] + 1e-9, uInf = u >= xr[1] - 1e-9;
      shade(P, x => npdf(x, mu, sg), Math.max(l, xr[0]), Math.min(u, xr[1]));
      curve(P, x => npdf(x, mu, sg), xr[0], xr[1], 'crv');
      E('line', { x1: fx3(P.X(mu)), y1: fx3(P.Y(0)), x2: fx3(P.X(mu)), y2: fx3(P.Y(npdf(mu, mu, sg))), class: 'dash' }, P.g);
      const zl = (l - mu) / sg, zu = (u - mu) / sg, pl = lInf ? 0 : Phi(zl), pu = uInf ? 1 : Phi(zu);
      tex(mA, 'P(' + (lInf ? '-\\infty' : TX(l)) + '\\lt W\\lt ' + (uInf ? '\\infty' : TX(u)) + ')=' + (uInf ? '1' : '\\Phi(' + TX(zu) + ')') + '-' + (lInf ? '0' : '\\Phi(' + TX(zl) + ')'));
      big.textContent = '= ' + N4(Math.max(0, pu - pl));
      tex(mB, 'W\\sim N(' + TX(mu) + ',\\ ' + TX(sg) + '^2),\\quad z=\\dfrac{x-\\mu}{\\sigma}');
      note.textContent = 'Slide l fully left for −∞, or u fully right for +∞. Φ(z) is the area under N(0, 1) to the left of z.';
    };
    if (!o.fixed) {
      slider(side, 'μ', mu - 2 * s0, mu + 2 * s0, st, mu, q => { mu = q; draw(); });
      slider(side, 'σ', 0.6 * s0, 2 * s0, s0 / 20, sg, q => { sg = q; draw(); });
    }
    slider(side, 'lower end l', xr[0], xr[1], st, Math.max(l, xr[0]), q => { l = q; draw(); });
    slider(side, 'upper end u', xr[0], xr[1], st, Math.min(u, xr[1]), q => { u = q; draw(); });
    draw();
  } else if (mode === 'binom') {
    let n = o.n || 100, p = o.p || 0.5, a = o.a != null ? o.a : 45, b = o.b != null ? o.b : 55;
    let aS, bS;
    const draw = () => {
      wrap.textContent = '';
      const mu = n * p, s = Math.sqrt(n * p * (1 - p));
      const xa = Math.max(-0.5, Math.min(mu - 4.5 * s, a - 1.5)), xb = Math.min(n + 0.5, Math.max(mu + 4.5 * s, b + 1.5));
      let pm = 0; for (let k = Math.ceil(xa); k <= xb; k++) pm = Math.max(pm, bpmf(n, p, k));
      const ym = 1.15 * Math.max(pm, npdf(mu, mu, s));
      const P = plot(wrap, [xa, xb, 0, ym], { h: 6.5, yl: false });
      const bw = P.X(1) - P.X(0);
      for (let k = Math.ceil(xa); k <= xb; k++) { const v = bpmf(n, p, k); if (v <= 0) continue; E('rect', { x: fx3(P.X(k - 0.5) + bw * 0.06), y: fx3(P.Y(v)), width: fx3(bw * 0.88), height: fx3(P.Y(0) - P.Y(v)), class: 'bar' + (k >= a && k <= b ? ' on' : '') }, P.g); }
      shade(P, x => npdf(x, mu, s), Math.max(xa, a - 0.5), Math.min(xb, b + 0.5));
      curve(P, x => npdf(x, mu, s), xa, xb, 'crv2');
      let ex = 0; for (let k = a; k <= b; k++) ex += bpmf(n, p, k);
      const ac = Phi((b + 0.5 - mu) / s) - Phi((a - 0.5 - mu) / s), an = Phi((b - mu) / s) - Phi((a - mu) / s);
      tex(mA, 'X\\sim\\mathrm{Bin}(' + n + ',\\ ' + N2(p) + '),\\quad Y\\sim N(' + N2(mu) + ',\\ ' + N3(s * s) + ')');
      big.textContent = 'Exact P(' + a + ' ≤ X ≤ ' + b + ') = ' + N4(ex);
      tex(mB, '\\text{with }\\pm\\tfrac12:\\ ' + N4(ac) + ',\\qquad \\text{without}:\\ ' + N4(an));
      const ok = mu >= 10 && n - mu >= 10;
      note.textContent = 'Orange bars: the exact event. Blue area: the normal approximation from a − ½ to b + ½. np = ' + N2(mu) + ', n(1 − p) = ' + N2(n - mu) + (ok ? ': both at least 10, so the bell fits well.' : ': one is below 10, so expect visible skew and a rougher fit.');
    };
    slider(side, 'n', 1, 200, 1, n, q => { n = q; aS.el.max = n; bS.el.max = n; a = Math.min(a, n); b = Math.min(b, n); aS.set(a); bS.set(b); draw(); }, q => String(q));
    slider(side, 'p', 0.01, 0.99, 0.01, p, q => { p = q; draw(); });
    aS = slider(side, 'a (lowest count included)', 0, n, 1, a, q => { a = Math.min(q, b); aS.set(a); draw(); }, q => String(q));
    bS = slider(side, 'b (highest count included)', 0, n, 1, b, q => { b = Math.max(q, a); bS.set(b); draw(); }, q => String(q));
    draw();
  } else if (mode === 'mean') {
    let n = o.n || 4, c = o.c != null ? o.c : null;
    const sg = o.sg || 10, mu = o.mu != null ? o.mu : 50, xr = [mu - 4 * sg, mu + 4 * sg];
    const draw = () => {
      wrap.textContent = '';
      const se = sg / Math.sqrt(n), ym = 1.12 * npdf(mu, mu, se);
      const P = plot(wrap, [xr[0], xr[1], 0, ym], { h: 6.5, yl: false });
      if (c != null) shade(P, x => npdf(x, mu, se), c, xr[1]);
      curve(P, x => npdf(x, mu, sg), xr[0], xr[1], 'crv0');
      curve(P, x => npdf(x, mu, se), xr[0], xr[1], 'crv2', 400);
      tex(mA, '\\bar X\\sim N\\!\\left(' + TX(mu) + ',\\ \\tfrac{' + TX(sg) + '^2}{' + n + '}\\right)');
      big.textContent = 'SD(X̄) = σ/√n = ' + N3(se);
      if (c != null) tex(mB, 'P(\\bar X\\gt ' + TX(c) + ')=1-\\Phi\\!\\left(\\tfrac{' + TX(c) + '-' + TX(mu) + '}{' + N3(se) + '}\\right)=' + N4(1 - Phi((c - mu) / se)));
      note.textContent = 'Dashed: one reading, N(μ, σ²). Solid: the mean of n independent readings. Quadruple n to halve the spread.';
    };
    slider(side, 'n (readings averaged)', 1, 100, 1, n, q => { n = q; draw(); }, q => String(q));
    if (c != null) slider(side, 'threshold c', xr[0], xr[1], sg / 10, c, q => { c = q; draw(); });
    draw();
  }
};
}
