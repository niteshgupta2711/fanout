// Figures for the Statistical Inference Workbook (Fanout 12.1-12.3).
{
const { E, set, H, G, F, tex, clamp, board, handle, presets } = VZ;

// ---------- styles for data plots ----------
if (typeof document !== 'undefined') {
const css = document.createElement('style');
css.textContent = `.vz.st{aspect-ratio:auto;margin-bottom:8px}
.vz.st text{font:12px var(--sans);fill:var(--muted)}
.vz.st text.tl{fill:var(--ink);font-weight:700}
.vz.st text.tb{fill:var(--blue);font-weight:700}.vz.st text.to{fill:var(--or);font-weight:700}.vz.st text.tg{fill:var(--green);font-weight:700}.vz.st text.tr{fill:var(--red);font-weight:700}.vz.st text.tp{fill:var(--pu);font-weight:700}
.vz.st .ax2{stroke:var(--axis);stroke-width:1}.vz.st .gr{stroke:var(--gl);stroke-width:1}
.vz.st .bar{fill:var(--blue);fill-opacity:.32;stroke:var(--blue);stroke-width:.7}
.vz.st .bar2{fill:var(--or);fill-opacity:.35;stroke:var(--or);stroke-width:.7}
.vz.st .cur{fill:none;stroke:var(--or);stroke-width:2.4}.vz.st .cur2{fill:none;stroke:var(--pu);stroke-width:2;stroke-dasharray:6 4}
.vz.st .cur3{fill:none;stroke:var(--blue);stroke-width:2.2}.vz.st .cur4{fill:none;stroke:var(--ink);stroke-width:2.6}
.vz.st .thin{fill:none;stroke:var(--muted);stroke-width:1;opacity:.45}
.vz.st .mk{stroke:var(--red);stroke-width:2}.vz.st .mkg{stroke:var(--green);stroke-width:2.4}.vz.st .mko{stroke:var(--or);stroke-width:2.4}.vz.st .mkb{stroke:var(--blue);stroke-width:5;stroke-linecap:round}.vz.st .mkp{stroke:var(--pu);stroke-width:5;stroke-linecap:round}.vz.st .mkor{stroke:var(--or);stroke-width:5;stroke-linecap:round}
.vz.st .tail{fill:var(--red);fill-opacity:.25}.vz.st .mid{fill:var(--blue);fill-opacity:.14}.vz.st .mid2{fill:var(--or);fill-opacity:.12}
.vz.st .hit1{stroke:var(--blue);stroke-width:2.2}.vz.st .miss1{stroke:var(--red);stroke-width:2.6}
.vz.st .dot{fill:var(--ink)}.vz.st .doto{fill:var(--or)}.vz.st .dotr{fill:var(--red)}
.vzr .row{display:flex;align-items:center;gap:8px;margin:6px 0;flex-wrap:wrap}
.vzr .row label{min-width:92px;font-size:14px}
.vzr .row input[type=range]{flex:1;min-width:110px}
.vzr .row output{min-width:46px;font-variant-numeric:tabular-nums;font-weight:700}
.vzr select{font:15px var(--sans);padding:6px;border-radius:8px;border:1.5px solid var(--line);background:var(--paper);color:var(--ink);max-width:100%}
.vzr table.mini{border-collapse:collapse;font-size:13.5px;margin:6px 0}.vzr table.mini td,.vzr table.mini th{border:1px solid var(--line);padding:3px 7px;text-align:center}
.vzr .stack{display:flex;height:16px;border-radius:6px;overflow:hidden;border:1px solid var(--line);margin:6px 0}.vzr .stack i{display:block;height:100%}`;
document.head.appendChild(css);
}

// ---------- numerics ----------
const LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
const lgam = x => {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgam(1 - x);
  x -= 1; let a = LC[0]; const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LC[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
};
const npdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
const ncdf = z => {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x);
  const r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return z >= 0 ? 1 - r / 2 : r / 2;
};
const nq = p => {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
};
function betacf(a, b, x) {
  const FP = 1e-300; const qab = a + b, qap = a + 1, qam = a - 1; let c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
  }
  return h;
}
const ibeta = (x, a, b) => {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
};
const bisect = (f, lo, hi, target) => { for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (f(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; };
const tcdf = (t, v) => { const p = 0.5 * ibeta(v / (v + t * t), v / 2, 0.5); return t >= 0 ? 1 - p : p; };
const tpdf = (t, v) => Math.exp(lgam((v + 1) / 2) - lgam(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + t * t / v));
const tq = (p, v) => bisect(t => tcdf(t, v), -800, 800, p);
function gammp(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 600; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; } return sum * Math.exp(-x + a * Math.log(x) - lgam(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 600; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; }
  return 1 - Math.exp(-x + a * Math.log(x) - lgam(a)) * h;
}
const chipdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - k / 2 * Math.log(2) - lgam(k / 2));
const chicdf = (x, k) => gammp(k / 2, x / 2);
const chiq = (p, k) => bisect(x => chicdf(x, k), 0, k + 80 * Math.sqrt(2 * k) + 80, p);
const betaq = (p, a, b) => bisect(x => ibeta(x, a, b), 0, 1, p);
const randn = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const binpmf = (k, n, p) => p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
window.STATS = { lgam, npdf, ncdf, nq, ibeta, tcdf, tpdf, tq, chicdf, chiq, betaq, binpmf };

// ---------- small UI and plotting helpers ----------
const N4 = x => !isFinite(x) ? (x > 0 ? '∞' : '−∞') : (Math.abs(x) >= 1e5 || (x !== 0 && Math.abs(x) < 1e-3)) ? x.toExponential(2).replace('-', '−') : String(Math.round(x * 10000) / 10000).replace('-', '−');
const T4 = x => !isFinite(x) ? (x > 0 ? R`\infty` : R`-\infty`) : (Math.abs(x) >= 1e5 || (x !== 0 && Math.abs(x) < 1e-3)) ? x.toExponential(2).replace(/e([+-]?)(\d+)/, (m, s, d) => R`\times 10^{${s === '-' ? '-' : ''}${d}}`) : String(Math.round(x * 10000) / 10000);
const fmtT = v => String(Math.round(v * 1000) / 1000).replace('-', '−');
function ticks(a, b, n) {
  const span = b - a; if (!(span > 0)) return [a];
  const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p, out = [];
  for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) out.push(Math.abs(v) < st * 1e-9 ? 0 : v);
  return out;
}
let clipN = 0;
function plot(parent, W, Hh, mg) {
  mg = mg || {};
  const svg = E('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'vz st', role: 'img' }, parent);
  const P = { svg, W, H: Hh, l: mg.l ?? 46, r: mg.r ?? 14, t: mg.t ?? 14, b: mg.b ?? 30, x0: 0, x1: 1, y0: 0, y1: 1 };
  const id = 'stclip' + (++clipN);
  const cp = E('clipPath', { id }, E('defs', {}, svg));
  const cr = E('rect', {}, cp);
  const bg = E('g', {}, svg), g = E('g', { 'clip-path': `url(#${id})` }, svg), fg = E('g', {}, svg);
  P.g = g; P.fg = fg;
  P.X = x => P.l + (x - P.x0) / (P.x1 - P.x0) * (W - P.l - P.r);
  P.Y = y => Hh - P.b - (y - P.y0) / (P.y1 - P.y0) * (Hh - P.t - P.b);
  P.clear = () => { [bg, g, fg].forEach(n => { while (n.firstChild) n.removeChild(n.firstChild); }); };
  P.range = (x0, x1, y0, y1) => { Object.assign(P, { x0, x1, y0, y1 }); set(cr, { x: P.l, y: P.t - 2, width: W - P.l - P.r, height: Hh - P.t - P.b + 2 }); };
  P.txt = (x, y, s, cls, anc, par) => { const t = E('text', { x, y, 'text-anchor': anc || 'middle', class: cls || '' }, par || fg); t.textContent = s; return t; };
  P.axes = (xl, yl, opt) => {
    opt = opt || {};
    ticks(P.x0, P.x1, opt.nx || 6).forEach(v => { E('line', { x1: P.X(v), x2: P.X(v), y1: P.t, y2: Hh - P.b, class: 'gr' }, bg); P.txt(P.X(v), Hh - P.b + 15, fmtT(v), '', 'middle', bg); });
    if (!opt.noy) ticks(P.y0, P.y1, opt.ny || 4).forEach(v => { E('line', { x1: P.l, x2: W - P.r, y1: P.Y(v), y2: P.Y(v), class: 'gr' }, bg); P.txt(P.l - 5, P.Y(v) + 4, fmtT(v), '', 'end', bg); });
    E('line', { x1: P.l, x2: W - P.r, y1: Hh - P.b, y2: Hh - P.b, class: 'ax2' }, bg);
    if (!opt.noy) E('line', { x1: P.l, x2: P.l, y1: P.t, y2: Hh - P.b, class: 'ax2' }, bg);
    if (xl) P.txt(W - P.r, Hh - 3, xl, 'tl', 'end', bg);
    if (yl) P.txt(P.l + 4, P.t + 2, yl, 'tl', 'start', fg);
  };
  P.path = (pts, cls, par) => {
    let d = '', pen = false;
    pts.forEach(p => { if (!isFinite(p[1])) { pen = false; return; } d += (pen ? 'L' : 'M') + P.X(p[0]).toFixed(1) + ',' + clamp(P.Y(p[1]), -5000, 5000).toFixed(1); pen = true; });
    return E('path', { d, class: cls }, par || g);
  };
  P.area = (pts, cls) => { if (!pts.length) return; const d = 'M' + P.X(pts[0][0]).toFixed(1) + ',' + P.Y(P.y0).toFixed(1) + pts.map(p => 'L' + P.X(p[0]).toFixed(1) + ',' + clamp(P.Y(p[1]), -5000, 5000).toFixed(1)).join('') + 'L' + P.X(pts[pts.length - 1][0]).toFixed(1) + ',' + P.Y(P.y0).toFixed(1) + 'Z'; return E('path', { d, class: cls }, g); };
  P.band = (lo, hi, cls) => { const d = 'M' + lo.map(p => P.X(p[0]).toFixed(1) + ',' + P.Y(p[1]).toFixed(1)).join('L') + 'L' + hi.slice().reverse().map(p => P.X(p[0]).toFixed(1) + ',' + P.Y(p[1]).toFixed(1)).join('L') + 'Z'; return E('path', { d, class: cls }, g); };
  P.line = (x1, y1, x2, y2, cls, par) => E('line', { x1: P.X(x1), y1: P.Y(y1), x2: P.X(x2), y2: P.Y(y2), class: cls }, par || g);
  P.vline = (x, cls) => E('line', { x1: P.X(x), x2: P.X(x), y1: P.t, y2: Hh - P.b, class: cls }, g);
  P.rect = (x0, x1, y0, y1, cls) => E('rect', { x: Math.min(P.X(x0), P.X(x1)), y: Math.min(P.Y(y0), P.Y(y1)), width: Math.abs(P.X(x1) - P.X(x0)), height: Math.abs(P.Y(y1) - P.Y(y0)), class: cls }, g);
  P.dot = (x, y, r, cls) => E('circle', { cx: P.X(x), cy: P.Y(y), r, class: cls }, g);
  return P;
}
function slider(side, lab, min, max, step, val, fmt, on) {
  const row = H('div', 'row', null, side);
  H('label', null, lab, row);
  const inp = H('input', null, null, row); Object.assign(inp, { type: 'range', min, max, step }); inp.value = val; inp.setAttribute('aria-label', lab.replace(/<[^>]+>/g, ''));
  const out = H('output', null, fmt(val), row);
  inp.addEventListener('input', () => { const v = +inp.value; out.textContent = fmt(v); on(v); });
  return { set(v) { inp.value = v; out.textContent = fmt(v); }, row, inp };
}
function dropdown(side, lab, opts, val, on) {
  const row = H('div', 'row', null, side);
  H('label', null, lab, row);
  const s = H('select', null, null, row); s.setAttribute('aria-label', lab);
  opts.forEach(([v, t]) => { const op = H('option', null, null, s); op.value = v; op.textContent = t; });
  s.value = val; s.addEventListener('change', () => on(s.value));
  return s;
}
function btns(side, list) {
  const box = H('div', 'pre', null, side), out = [];
  list.forEach(([t, f]) => { const b = H('button', 'ghost', null, box); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); out.push(b); });
  return out;
}
const pct = x => (Math.round(x * 1000) / 10) + '%';

// ======================================================================
// 1. enum — exact sampling distribution of a statistic by listing every sample
// ======================================================================
VIZ.enum = (host, o = {}) => {
  let pop = (o.pop || [1, 2, 3]).slice(), n = o.n || 2, st = o.stat || 'mean', repl = o.repl !== false;
  const P = plot(host, 420, 260);
  const side = H('div', 'vzr', null, host);
  const NAMES = { mean: 'Sample mean', max: 'Sample maximum', range: 'Range (max − min)', s2: 'S² (divide by n−1)', v: 'Variance dividing by n' };
  presets(side, (o.pops || [['{1, 2, 3}', [1, 2, 3]], ['{0, 0, 1}', [0, 0, 1]], ['{1, 2, 3, 4}', [1, 2, 3, 4]], ['{2, 4, 9}', [2, 4, 9]]]), v => { pop = v.slice(); if (!repl) n = Math.min(n, pop.length); nSel.value = n; draw(); });
  const sSel = dropdown(side, 'Statistic', (o.stats || Object.keys(NAMES)).map(k => [k, NAMES[k]]), st, v => { st = v; if ((st === 's2' || st === 'v' || st === 'range') && n < 2) { n = 2; nSel.value = 2; } draw(); });
  const nSel = dropdown(side, 'Sample size n', [['1', '1'], ['2', '2'], ['3', '3']], String(n), v => { n = +v; if ((st === 's2' || st === 'v' || st === 'range') && n < 2) { n = 2; nSel.value = '2'; } if (!repl) n = Math.min(n, pop.length); nSel.value = n; draw(); });
  const rSel = dropdown(side, 'Sampling', [['1', 'With replacement (IID)'], ['0', 'Without replacement']], repl ? '1' : '0', v => { repl = v === '1'; if (!repl) { n = Math.min(n, pop.length); nSel.value = n; } draw(); });
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), tb = H('div', null, null, side), note = H('p', null, null, side);
  function stat(xs) {
    const k = xs.length, mean = xs.reduce((a, b) => a + b, 0) / k;
    if (st === 'mean') return mean; if (st === 'max') return Math.max(...xs); if (st === 'range') return Math.max(...xs) - Math.min(...xs);
    const ss = xs.reduce((a, b) => a + (b - mean) ** 2, 0); return st === 's2' ? ss / (k - 1) : ss / k;
  }
  function tuples() {
    const out = [], N = pop.length;
    const rec = (cur, used) => { if (cur.length === n) { out.push(cur.slice()); return; } for (let i = 0; i < N; i++) { if (!repl && used.includes(i)) continue; cur.push(i); used.push(i); rec(cur, used); cur.pop(); used.pop(); } };
    rec([], []); return out;
  }
  function draw() {
    const tl = tuples(), tot = tl.length, groups = new Map();
    tl.forEach(ix => { const xs = ix.map(i => pop[i]); const t = Math.round(stat(xs) * 1e9) / 1e9; if (!groups.has(t)) groups.set(t, { c: 0, ex: [] }); const g = groups.get(t); g.c++; if (g.ex.length < 3) g.ex.push('(' + xs.join(',') + ')'); });
    const ts = [...groups.keys()].sort((a, b) => a - b);
    const ET = ts.reduce((a, t) => a + t * groups.get(t).c / tot, 0);
    const N = pop.length, mu = pop.reduce((a, b) => a + b, 0) / N, ssN = pop.reduce((a, b) => a + (b - mu) ** 2, 0);
    const target = st === 'mean' ? mu : st === 'max' ? Math.max(...pop) : st === 'range' ? Math.max(...pop) - Math.min(...pop) : ssN / N;
    const lo = Math.min(ts[0], target), hi = Math.max(ts[ts.length - 1], target), pad = Math.max(0.5, (hi - lo) * 0.12);
    let gap = Infinity; for (let i = 1; i < ts.length; i++) gap = Math.min(gap, ts[i] - ts[i - 1]);
    const w = Math.min(isFinite(gap) ? gap * 0.6 : 0.5, (hi - lo + 2 * pad) / 10);
    const pmax = Math.max(...ts.map(t => groups.get(t).c / tot));
    P.clear(); P.range(lo - pad, hi + pad, 0, Math.min(1, pmax * 1.25 + 0.02)); P.axes('value of the statistic t', 'P(T = t)');
    ts.forEach(t => P.rect(t - w / 2, t + w / 2, 0, groups.get(t).c / tot, 'bar'));
    P.vline(target, 'mkg'); P.vline(ET, 'mko');
    P.txt(P.X(target), P.t + 26, 'target', 'tg'); P.txt(P.X(ET), P.t + 40, 'E[T]', 'to');
    const fr = c => { const g = (a, b) => b ? g(b, a % b) : a; const d = g(c, tot); return (c / d) + '/' + (tot / d); };
    tb.innerHTML = '<table class="mini"><tr><th>t</th><th>samples</th><th>P(T = t)</th></tr>' + ts.map(t => { const g = groups.get(t); return `<tr><td>${N4(t)}</td><td>${g.ex.join(' ')}${g.c > 3 ? ' …' : ''}</td><td>${fr(g.c)}</td></tr>`; }).join('') + '</table>';
    tex(m, R`E[T]=\textstyle\sum_t t\,P(T=t) = ${T4(ET)}`);
    const bias = ET - target;
    big.textContent = `${tot} equally likely ordered samples. Bias = E[T] − target = ${N4(bias)}`;
    const tname = st === 'mean' ? 'the population mean μ' : st === 'max' ? 'the population maximum' : st === 'range' ? 'the population range' : 'σ²_N (population variance, divide by N); S²_N (divide by N−1) = ' + N4(N > 1 ? ssN / (N - 1) : NaN);
    note.textContent = 'Target: ' + tname + '. ' + (Math.abs(bias) < 1e-9 ? 'Unbiased here: the orange and green lines coincide.' : 'Biased here: on average the statistic misses its target.');
  }
  draw();
};

// ======================================================================
// 2. sampdist — simulate the sampling distribution of a statistic
// ======================================================================
const POPS = {
  normal: { name: 'Normal(5, 2²)', mu: 5, v: 4, lo: -1, hi: 11, draw: () => 5 + 2 * randn(), pdf: x => npdf((x - 5) / 2) / 2 },
  uniform: { name: 'Uniform(0, 1)', mu: 0.5, v: 1 / 12, lo: 0, hi: 1, draw: () => Math.random(), pdf: x => (x >= 0 && x <= 1) ? 1 : 0 },
  skew: { name: 'Exponential(1), skewed', mu: 1, v: 1, lo: 0, hi: 5, draw: () => -Math.log(1 - Math.random()), pdf: x => x >= 0 ? Math.exp(-x) : 0 },
  bimodal: { name: 'Two humps', mu: 5, v: 0.64 + 6.25, lo: 0, hi: 10, draw: () => (Math.random() < 0.5 ? 2.5 : 7.5) + 0.8 * randn(), pdf: x => 0.5 * (npdf((x - 2.5) / 0.8) + npdf((x - 7.5) / 0.8)) / 0.8 },
  die: { name: 'Fair die', mu: 3.5, v: 35 / 12, lo: 0.5, hi: 6.5, draw: () => 1 + Math.floor(6 * Math.random()), pmf: [1, 2, 3, 4, 5, 6].map(k => [k, 1 / 6]) },
  bern: { name: 'Bernoulli(0.3)', mu: 0.3, v: 0.21, lo: -0.05, hi: 1.05, draw: () => Math.random() < 0.3 ? 1 : 0, pmf: [[0, 0.7], [1, 0.3]] },
  cauchy: { name: 'Cauchy (no mean)', mu: 0, v: Infinity, lo: -8, hi: 8, draw: () => Math.tan(Math.PI * (Math.random() - 0.5)), pdf: x => 1 / (Math.PI * (1 + x * x)) }
};
VIZ.sampdist = (host, o = {}) => {
  let pk = o.pop || 'skew', n = o.n || 5, st = o.stat || 'mean';
  let vals = [], last = null;
  const SN = { mean: 'Sample mean X̄', sum: 'Sum ΣXᵢ', s2: 'S² (divide by n−1)', v: 'Variance dividing by n' };
  const wrap = H('div', null, null, host);
  const P1 = plot(wrap, 420, 120, { b: 24 }), P2 = plot(wrap, 420, 250);
  const side = H('div', 'vzr', null, host);
  const plist = o.pops || Object.keys(POPS), slist = o.stats || ['mean', 'sum', 's2', 'v'];
  const needs2 = () => st === 's2' || st === 'v';
  if (plist.length > 1) dropdown(side, 'Population', plist.map(k => [k, POPS[k].name]), pk, v => { pk = v; reset(); });
  if (slist.length > 1) dropdown(side, 'Statistic', slist.map(k => [k, SN[k]]), st, v => { st = v; if (needs2() && n < 2) { n = 2; sl.set(2); } reset(); });
  const sl = slider(side, 'Sample size n', 1, o.nmax || 100, 1, n, v => String(v), v => { n = needs2() ? Math.max(2, v) : v; reset(); });
  btns(side, [['Draw 1 sample', () => run(1)], ['Draw 100', () => run(100)], ['Draw 1000', () => run(1000)], ['Reset', reset]]);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function stat(xs) {
    const k = xs.length, mean = xs.reduce((a, b) => a + b, 0) / k;
    if (st === 'mean') return mean; if (st === 'sum') return mean * k;
    const ss = xs.reduce((a, b) => a + (b - mean) ** 2, 0); return st === 's2' ? ss / (k - 1) : ss / k;
  }
  function run(K) { const pp = POPS[pk]; for (let r = 0; r < K; r++) { const xs = []; for (let i = 0; i < n; i++) xs.push(pp.draw()); vals.push(stat(xs)); if (r === K - 1) last = xs; } if (vals.length > 30000) vals = vals.slice(-30000); render(); }
  function reset() { vals = []; last = null; render(); }
  function render() {
    const pp = POPS[pk], fin = isFinite(pp.v);
    // population panel
    let ymax = pp.pmf ? Math.max(...pp.pmf.map(q => q[1])) : 0;
    if (!pp.pmf) for (let i = 0; i <= 200; i++) ymax = Math.max(ymax, pp.pdf(pp.lo + (pp.hi - pp.lo) * i / 200));
    P1.clear(); P1.range(pp.lo, pp.hi, 0, ymax * 1.3); P1.axes('population: ' + pp.name, null, { noy: true, nx: 5 });
    if (pp.pmf) pp.pmf.forEach(q => P1.line(q[0], 0, q[0], q[1], 'cur3'));
    else { const pts = []; for (let i = 0; i <= 200; i++) { const x = pp.lo + (pp.hi - pp.lo) * i / 200; pts.push([x, pp.pdf(x)]); } P1.area(pts, 'mid'); P1.path(pts, 'cur3'); }
    if (fin) P1.vline(pp.mu, 'mkg');
    if (last) { last.forEach((x, i) => P1.dot(x, ymax * (0.08 + 0.18 * ((i * 0.618) % 1)), 3.2, 'dot')); if (st === 'mean') P1.vline(stat(last), 'mko'); }
    // statistic panel
    let lo, hi;
    if (st === 'mean') { lo = pp.lo; hi = pp.hi; }
    else if (st === 'sum') { if (fin) { lo = n * pp.mu - 4.5 * Math.sqrt(n * pp.v); hi = n * pp.mu + 4.5 * Math.sqrt(n * pp.v); } else { lo = n * pp.lo; hi = n * pp.hi; } }
    else { lo = 0; hi = fin ? pp.v * Math.max(3, 1 + 5 * Math.sqrt(2 / (n - 1))) : 60; }
    const NB = 60, bw = (hi - lo) / NB, cnt = new Array(NB).fill(0); let out = 0;
    vals.forEach(v => { const b = Math.floor((v - lo) / bw); if (b >= 0 && b < NB) cnt[b]++; else out++; });
    const K = vals.length;
    let th = null;
    if (fin && (st === 'mean' || st === 'sum')) { const mu = st === 'mean' ? pp.mu : n * pp.mu, sd = st === 'mean' ? Math.sqrt(pp.v / n) : Math.sqrt(n * pp.v); th = x => K * bw * npdf((x - mu) / sd) / sd; }
    let ym = Math.max(1, ...cnt); if (th && K) ym = Math.max(ym, th(st === 'mean' ? pp.mu : n * pp.mu));
    P2.clear(); P2.range(lo, hi, 0, ym * 1.12); P2.axes('value of the statistic', 'count');
    cnt.forEach((c, i) => { if (c) P2.rect(lo + i * bw, lo + (i + 1) * bw, 0, c, 'bar'); });
    if (th && K) { const pts = []; for (let i = 0; i <= 240; i++) { const x = lo + (hi - lo) * i / 240; pts.push([x, th(x)]); } P2.path(pts, 'cur'); }
    const avg = K ? vals.reduce((a, b) => a + b, 0) / K : NaN, sd = K > 1 ? Math.sqrt(vals.reduce((a, b) => a + (b - avg) ** 2, 0) / (K - 1)) : NaN;
    if (fin) { const tgt = st === 'mean' ? pp.mu : st === 'sum' ? n * pp.mu : pp.v; P2.vline(tgt, 'mkg'); P2.txt(P2.X(tgt), P2.t + 12, st === 's2' || st === 'v' ? 'σ²' : 'target', 'tg'); }
    if (K && (st === 's2' || st === 'v')) P2.vline(avg, 'mko');
    big.textContent = K ? `${K} samples drawn. Average of the statistic: ${N4(avg)}. SD of the statistic: ${N4(sd)}` : 'Press a Draw button.';
    if (!fin) { tex(m, R`\text{Cauchy: no mean, no variance}`); note.textContent = 'The average of n Cauchy draws is again standard Cauchy for every n: the histogram never narrows and no normal curve appears.' + (out ? ` (${out} values fell outside the window.)` : ''); return; }
    if (st === 'mean') tex(m, R`E[\bar X]=\mu=${G(pp.mu)},\quad \mathrm{SE}=\sigma/\sqrt n=${G(Math.sqrt(pp.v / n) * 1000) / 1000 === 0 ? '0' : N4(Math.sqrt(pp.v / n))}`);
    else if (st === 'sum') tex(m, R`E[\textstyle\sum X_i]=n\mu=${N4(n * pp.mu)},\quad \mathrm{SD}=\sqrt n\,\sigma=${N4(Math.sqrt(n * pp.v))}`);
    else if (st === 's2') tex(m, R`E[S^2]=\sigma^2=${N4(pp.v)}`);
    else tex(m, R`E[\tfrac1n\textstyle\sum(X_i-\bar X)^2]=\tfrac{n-1}{n}\sigma^2=${N4((n - 1) / n * pp.v)}`);
    note.textContent = st === 'mean' || st === 'sum' ? 'Orange curve: the normal approximation the central limit theorem predicts. Raise n and watch the histogram match it (and narrow, for the mean).' : 'Green line: the true σ². Orange line: the running average of the statistic. Dividing by n lands short of σ²; dividing by n−1 does not.';
  }
  render();
  if (o.auto) run(o.auto);
};

// ======================================================================
// 3. mse — bias, variance and mean squared error
// ======================================================================
VIZ.mse = (host, o = {}) => {
  const mode = o.mode || 'dart';
  const P = plot(host, 420, 260);
  const side = H('div', 'vzr', null, host);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), stk = H('div', 'stack', null, side), note = H('p', null, null, side);
  if (mode === 'dart') {
    let b = o.bias ?? 0.5, s = o.sd ?? 1;
    const s1 = slider(side, 'Bias', -2, 2, 0.05, b, F, v => { b = v; draw(); });
    const s2 = slider(side, 'SD of T', 0.1, 2, 0.05, s, F, v => { s = v; draw(); });
    presets(side, [['Unbiased, noisy', [0, 1.6]], ['Biased, tight', [0.6, 0.4]], ['Both bad', [1.5, 1.5]]], v => { b = v[0]; s = v[1]; s1.set(b); s2.set(s); draw(); });
    function draw() {
      P.clear(); P.range(-4, 4, 0, 1.1 / (s * Math.sqrt(2 * Math.PI)) + 0.02); P.axes('value of the estimator T', 'density');
      const pts = []; for (let i = 0; i <= 240; i++) { const x = -4 + 8 * i / 240; pts.push([x, npdf((x - b) / s) / s]); }
      P.area(pts, 'mid'); P.path(pts, 'cur3'); P.vline(0, 'mkg'); P.vline(b, 'mko');
      P.txt(P.X(0), P.t + 12, 'θ (truth)', 'tg'); P.txt(P.X(b), P.t + 28, 'E[T]', 'to');
      const v = s * s, b2 = b * b, mse = v + b2;
      tex(m, R`\mathrm{MSE}=\mathrm{Var}+\mathrm{Bias}^2=${G(v)}+${G(b2)}=${G(mse)}`);
      big.textContent = 'MSE = ' + F(mse);
      stk.innerHTML = `<i style="width:${100 * v / mse}%;background:var(--blue)"></i><i style="width:${100 * b2 / mse}%;background:var(--or)"></i>`;
      note.textContent = 'Blue share: variance (spread around E[T]). Orange share: squared bias (how far E[T] sits from θ).';
    }
    draw();
  } else {
    let mu = o.mu ?? 1, q = o.s2n ?? 1, c = o.c ?? 1;
    const sc = slider(side, 'Shrink c', 0, 1.5, 0.01, c, G, v => { c = v; draw(); });
    slider(side, 'True μ', 0, 3, 0.05, mu, G, v => { mu = v; draw(); });
    slider(side, 'σ²/n', 0.05, 3, 0.05, q, G, v => { q = v; draw(); });
    btns(side, [['Jump to best c', () => { c = Math.round(mu * mu / (mu * mu + q) * 100) / 100; sc.set(c); draw(); }]]);
    function draw() {
      const f = cc => cc * cc * q + (1 - cc) ** 2 * mu * mu; let ym = Math.max(f(0), f(1.5), q) * 1.1;
      P.clear(); P.range(0, 1.5, 0, ym); P.axes('c in T = c·X̄', 'error');
      const A = [], B = [], C = []; for (let i = 0; i <= 150; i++) { const x = i / 100; A.push([x, x * x * q]); B.push([x, (1 - x) ** 2 * mu * mu]); C.push([x, f(x)]); }
      P.path(A, 'cur3'); P.path(B, 'cur2'); P.path(C, 'cur4');
      const cs = mu * mu / (mu * mu + q); P.vline(cs, 'mkg'); P.vline(1, 'thin'); P.dot(c, f(c), 5, 'doto');
      P.txt(P.X(cs), P.t + 12, 'best c', 'tg'); P.txt(P.X(1), P.t + 28, 'X̄ itself', '');
      tex(m, R`\mathrm{MSE}(c)=c^2\tfrac{\sigma^2}{n}+(1-c)^2\mu^2=${G(f(c))}`);
      big.textContent = `Best c = ${G(cs)} gives MSE ${G(f(cs))}; plain X̄ (c = 1) gives ${G(q)}.`;
      stk.innerHTML = `<i style="width:${100 * c * c * q / Math.max(f(c), 1e-9)}%;background:var(--blue)"></i><i style="width:${100 * (1 - c) ** 2 * mu * mu / Math.max(f(c), 1e-9)}%;background:var(--pu)"></i>`;
      note.textContent = 'Blue: variance c²σ²/n. Purple dashed: squared bias (1−c)²μ². Black: their sum. A little shrinking always beats c = 1 when μ is finite, but the best c depends on the unknown μ.';
    }
    draw();
  }
};

// ======================================================================
// 4. dist — normal areas, z and t cutoffs, chi-square quantiles
// ======================================================================
const G3 = x => String(Math.round(x * 1000) / 1000);
const A3 = x => String(Math.round(x * 10000) / 10000);
VIZ.dist = (host, o = {}) => {
  let mode = o.mode || 'z', lev = o.level ?? 0.95, df = o.df ?? 5, a = o.a ?? -1, b = o.b ?? 1;
  const P = plot(host, 420, 250);
  const side = H('div', 'vzr', null, host);
  if (o.modes) dropdown(side, 'Show', o.modes.map(k => [k, { area: 'Normal area', z: 'z cutoffs', t: 't vs normal', chi2: 'Chi-square' }[k]]), mode, v => { mode = v; build(); });
  const ctl = H('div', null, null, side);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function build() {
    ctl.innerHTML = '';
    if (mode === 'area') { slider(ctl, 'Left a', -4, 4, 0.01, a, G, v => { a = v; draw(); }); slider(ctl, 'Right b', -4, 4, 0.01, b, G, v => { b = v; draw(); }); }
    else { slider(ctl, 'Level 1−α', 0.5, 0.995, 0.005, lev, v => pct(v), v => { lev = v; draw(); }); if (mode !== 'z') slider(ctl, 'df ν', 1, 60, 1, df, String, v => { df = v; draw(); }); }
    draw();
  }
  function draw() {
    P.clear();
    const al = 1 - lev;
    if (mode === 'chi2') {
      const hi = df + 6 * Math.sqrt(2 * df) + 4, pk = df > 2 ? chipdf(df - 2, df) : chipdf(Math.max(0.05, hi / 200), df);
      P.range(0, hi, 0, Math.min(pk * 1.2, 0.6)); P.axes('x', 'density');
      const ql = chiq(al / 2, df), qh = chiq(1 - al / 2, df), pts = []; for (let i = 1; i <= 300; i++) { const x = hi * i / 300; pts.push([x, chipdf(x, df)]); }
      P.area(pts.filter(p => p[0] <= ql), 'tail'); P.area(pts.filter(p => p[0] >= qh), 'tail'); P.path(pts, 'cur3'); P.vline(df, 'mkg');
      P.txt(P.X(df), P.t + 12, 'mean ν', 'tg');
      tex(m, R`\chi^2_{${df}}:\ q_{${A3(al / 2)}}=${G(ql)},\ \ q_{${A3(1 - al / 2)}}=${G(qh)}`);
      big.textContent = `Middle ${pct(lev)} lies between ${G3(ql)} and ${G3(qh)}`;
      note.textContent = 'Mean ν, variance 2ν. The curve is skewed right, so the two cutoffs are not symmetric about the mean.';
      return;
    }
    P.range(-4.5, 4.5, 0, 0.45); P.axes(mode === 'area' ? 'z' : 'value', 'density');
    const pts = [], pn = []; for (let i = 0; i <= 300; i++) { const x = -4.5 + 9 * i / 300; pn.push([x, npdf(x)]); pts.push([x, mode === 't' ? tpdf(x, df) : npdf(x)]); }
    if (mode === 'area') {
      const lo = Math.min(a, b), hi = Math.max(a, b);
      P.area(pn.filter(p => p[0] >= lo && p[0] <= hi), 'mid'); P.path(pn, 'cur3'); P.vline(a, 'mko'); P.vline(b, 'mko');
      tex(m, R`P(${G(lo)}\lt Z\lt ${G(hi)})=\Phi(${G(hi)})-\Phi(${G(lo)})`);
      big.textContent = 'Area = ' + (ncdf(hi) - ncdf(lo)).toFixed(4);
      note.textContent = `Φ(${G(hi)}) = ${ncdf(hi).toFixed(4)},  Φ(${G(lo)}) = ${ncdf(lo).toFixed(4)}. Symmetry: Φ(−z) = 1 − Φ(z).`;
      return;
    }
    const zc = nq(1 - al / 2), c = mode === 't' ? tq(1 - al / 2, df) : zc;
    P.area(pts.filter(p => p[0] <= -c), 'tail'); P.area(pts.filter(p => p[0] >= c), 'tail');
    if (mode === 't') P.path(pn, 'cur2'); P.path(pts, 'cur3'); P.vline(-c, 'mk'); P.vline(c, 'mk');
    if (mode === 't') { tex(m, R`t_{${df},\,${A3(al / 2)}}=${G3(c)}\quad z_{${A3(al / 2)}}=${G3(zc)}`); big.textContent = `t cutoff is ${G(c / zc)}× the z cutoff`; note.textContent = 'Blue: t with ν degrees of freedom. Purple dashed: standard normal. Heavier t tails push the cutoff out; as ν grows the two curves merge.'; }
    else { tex(m, R`z_{\alpha/2}=z_{${A3(al / 2)}}=\Phi^{-1}(${A3(1 - al / 2)})=${G3(c)}`); big.textContent = `Each red tail holds α/2 = ${A3(al / 2)}`; note.textContent = 'Two-sided level 1−α puts α/2 in each tail. Upper-tail notation: P(Z > z_p) = p.'; }
  }
  build();
};

// ======================================================================
// 5. lik — likelihood and log-likelihood explorer
// ======================================================================
const lp = (t, k) => k === 0 ? 0 : (t <= 0 ? -Infinity : k * Math.log(t));
const LIK = {
  bern: { name: 'Bernoulli: k successes in n trials', p: 'p', data: [['n', 1, 60, 1, 10], ['k', 0, 60, 1, 7]], fix: d => { d.k = Math.min(d.k, d.n); },
    rg: () => [0, 1], ll: (t, d) => lp(t, d.k) + lp(1 - t, d.n - d.k), mle: d => d.k / d.n, mt: d => R`\hat p=k/n=${d.k}/${d.n}` },
  binom: { name: 'Binomial counts: n observations of Bin(N, p)', p: 'p', data: [['n obs', 1, 20, 1, 4], ['N each', 1, 20, 1, 10], ['T = Σxᵢ', 0, 400, 1, 13]], fix: d => { d['T = Σxᵢ'] = Math.min(d['T = Σxᵢ'], d['n obs'] * d['N each']); },
    rg: () => [0, 1], ll: (t, d) => lp(t, d['T = Σxᵢ']) + lp(1 - t, d['n obs'] * d['N each'] - d['T = Σxᵢ']), mle: d => d['T = Σxᵢ'] / (d['n obs'] * d['N each']), mt: d => R`\hat p=\frac{T}{nN}=\frac{${d['T = Σxᵢ']}}{${d['n obs'] * d['N each']}}` },
  pois: { name: 'Poisson counts', p: 'λ', data: [['n', 1, 50, 1, 5], ['T = Σxᵢ', 0, 150, 1, 12]], fix: () => {},
    rg: d => [0, Math.max(3, 2.4 * d['T = Σxᵢ'] / d.n)], ll: (t, d) => t < 0 ? -Infinity : lp(t, d['T = Σxᵢ']) - d.n * t, mle: d => d['T = Σxᵢ'] / d.n, mt: d => R`\hat\lambda=T/n=${d['T = Σxᵢ']}/${d.n}` },
  exp: { name: 'Exponential waiting times', p: 'λ', data: [['n', 1, 50, 1, 5], ['S = Σxᵢ', 0, 50, 0.1, 10]], fix: () => {},
    rg: d => [0, d['S = Σxᵢ'] > 0 ? 3 * d.n / d['S = Σxᵢ'] : 10], ll: (t, d) => t <= 0 ? -Infinity : d.n * Math.log(t) - t * d['S = Σxᵢ'], mle: d => d['S = Σxᵢ'] > 0 ? d.n / d['S = Σxᵢ'] : Infinity, mt: d => R`\hat\lambda=n/S=${d.n}/${G(d['S = Σxᵢ'])}` },
  pareto: { name: 'Pareto shape (data ≥ 1)', p: 'θ', data: [['n', 1, 50, 1, 5], ['B = Σ ln xᵢ', 0, 20, 0.1, 2.5]], fix: () => {},
    rg: d => [0, d['B = Σ ln xᵢ'] > 0 ? 3 * d.n / d['B = Σ ln xᵢ'] : 10], ll: (t, d) => t <= 0 ? -Infinity : d.n * Math.log(t) - (t + 1) * d['B = Σ ln xᵢ'], mle: d => d['B = Σ ln xᵢ'] > 0 ? d.n / d['B = Σ ln xᵢ'] : Infinity, mt: d => R`\hat\theta=n/B=${d.n}/${G(d['B = Σ ln xᵢ'])}` },
  geom: { name: 'Geometric, trials until first success', p: 'p', data: [['n', 1, 30, 1, 5], ['S = Σxᵢ', 1, 150, 1, 15]], fix: d => { d['S = Σxᵢ'] = Math.max(d['S = Σxᵢ'], d.n); },
    rg: () => [0, 1], ll: (t, d) => lp(t, d.n) + lp(1 - t, d['S = Σxᵢ'] - d.n), mle: d => d.n / d['S = Σxᵢ'], mt: d => R`\hat p=n/S=${d.n}/${d['S = Σxᵢ']}` },
  norm: { name: 'Normal mean, σ known', p: 'μ', data: [['n', 1, 50, 1, 4], ['x̄', -2, 2, 0.1, 0.8], ['σ', 0.5, 3, 0.1, 1]], fix: () => {},
    rg: () => [-4, 4], ll: (t, d) => -d.n * (d['x̄'] - t) ** 2 / (2 * d['σ'] ** 2), mle: d => d['x̄'], mt: d => R`\hat\mu=\bar x=${G(d['x̄'])}` },
  unif: { name: 'Uniform(0, θ)', p: 'θ', data: [['n', 1, 30, 1, 5], ['max xᵢ', 0.5, 5, 0.1, 2]], fix: () => {},
    rg: () => [0, 7], ll: (t, d) => t >= d['max xᵢ'] ? -d.n * Math.log(t) : -Infinity, mle: d => d['max xᵢ'], mt: d => R`\hat\theta=\max_i x_i=${G(d['max xᵢ'])}` }
};
VIZ.lik = (host, o = {}) => {
  let mk = o.model || 'bern', logm = !!o.log, showci = !!o.ci, th = null, d = {};
  const P = plot(host, 420, 270);
  const side = H('div', 'vzr', null, host);
  const models = o.models || [mk];
  if (models.length > 1) dropdown(side, 'Model', models.map(k => [k, LIK[k].name]), mk, v => { mk = v; th = null; d = {}; build(); });
  const dbox = H('div', null, null, side);
  const tb = H('div', null, null, side);
  const lb = btns(side, [['Switch to ' + (logm ? 'L' : 'log L'), () => { logm = !logm; lb[0].textContent = 'Switch to ' + (logm ? 'L' : 'log L'); draw(); }], ['Go to the maximum', () => { const M = LIK[mk]; const h = M.mle(d); if (isFinite(h)) { th = h; ts.set(toS(th)); draw(); } }]]);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  let ts, sl = {};
  const toS = t => { const [a, b] = LIK[mk].rg(d); return Math.round((t - a) / (b - a) * 1000); };
  function build() {
    const M = LIK[mk]; dbox.innerHTML = ''; tb.innerHTML = ''; sl = {};
    M.data.forEach(([k, lo, hi, st, def]) => { if (d[k] === undefined) d[k] = (o.data && o.data[k] !== undefined) ? o.data[k] : def; });
    M.fix(d);
    M.data.forEach(([k, lo, hi, st]) => { sl[k] = slider(dbox, 'Data ' + k, lo, hi, st, d[k], v => st < 1 ? G(v) : String(v), v => { d[k] = v; M.fix(d); Object.keys(sl).forEach(q => sl[q].set(d[q])); const [a, b] = M.rg(d); th = clamp(th, a, b); ts.set(toS(th)); draw(); }); });
    const [a, b] = M.rg(d); if (th === null) th = o.theta ?? (a + b) / 2 * (M.p === 'μ' ? 0 : 1) + (M.p === 'μ' ? 0 : 0);
    ts = slider(tb, 'Try ' + M.p, 0, 1000, 1, toS(th), () => G(th), v => { const [a2, b2] = M.rg(d); th = a2 + (b2 - a2) * v / 1000; ts.set(v); draw(); });
    draw();
  }
  function draw() {
    const M = LIK[mk], [a, b] = M.rg(d), NG = 400, grid = [];
    for (let i = 0; i <= NG; i++) { const t = a + (b - a) * i / NG; grid.push([t, M.ll(t, d)]); }
    const hat = M.mle(d), fin = isFinite(hat);
    let lmax = fin ? M.ll(hat, d) : Math.max(...grid.map(q => q[1]).filter(isFinite));
    if (!isFinite(lmax)) lmax = Math.max(...grid.map(q => q[1]).filter(isFinite));
    P.clear();
    const lth = M.ll(th, d);
    if (logm) {
      P.range(a, b, lmax - 12, lmax + 1); P.axes(M.p, 'log L (constants dropped)');
      P.path(grid, 'cur3');
      const h = (b - a) * 1e-4, sc = (M.ll(th + h, d) - M.ll(th - h, d)) / (2 * h), w = (b - a) * 0.12;
      if (isFinite(lth) && isFinite(sc)) P.line(th - w, lth - sc * w, th + w, lth + sc * w, 'cur2');
      if (showci && fin) P.line(a, lmax - 1.92, b, lmax - 1.92, 'thin');
    } else {
      P.range(a, b, 0, 1.08); P.axes(M.p, 'L / L(max)');
      const rel = grid.map(q => [q[0], isFinite(q[1]) ? Math.exp(q[1] - lmax) : 0]); P.area(rel, 'mid'); P.path(rel, 'cur3');
    }
    if (fin) { P.vline(hat, 'mkg'); P.txt(P.X(hat), P.t + 12, 'MLE', 'tg'); }
    P.vline(th, 'mko');
    let ciTxt = '';
    if (showci && fin) {
      const keep = grid.filter(q => q[1] >= lmax - 1.92); const lo = keep.length ? keep[0][0] : NaN, hi = keep.length ? keep[keep.length - 1][0] : NaN;
      const h = (b - a) * 1e-4, J = -(M.ll(hat + h, d) - 2 * lmax + M.ll(hat - h, d)) / (h * h);
      const yb = logm ? lmax - 11.3 : 0.04; P.line(lo, yb, hi, yb, 'mkb');
      if (J > 0 && isFinite(J)) { const se = 1 / Math.sqrt(J), yb2 = logm ? lmax - 10.3 : 0.12; P.line(hat - 1.96 * se, yb2, hat + 1.96 * se, yb2, 'mkor'); ciTxt = ` Observed information J = ${G(J)}, SE ≈ 1/√J = ${N4(se)}. Orange bar: Wald θ̂ ± 1.96·SE = [${N4(hat - 1.96 * se)}, ${N4(hat + 1.96 * se)}].`; }
      ciTxt = `Blue bar: likelihood interval {log L ≥ max − 1.92} ≈ [${N4(lo)}, ${N4(hi)}].` + ciTxt;
    }
    const h2 = (b - a) * 1e-4, score = (M.ll(th + h2, d) - M.ll(th - h2, d)) / (2 * h2);
    tex(m, fin ? M.mt(d) + R`=${T4(hat)}` : R`\text{no maximum is attained}`);
    big.textContent = `At ${M.p} = ${G(th)}: log L = ${N4(lth)}, slope (score) = ${N4(score)}`;
    note.textContent = (logm ? 'Purple dashed: the tangent line; its slope is the score. At the MLE an interior peak has slope 0. ' : 'Curve scaled so the peak is 1: the ratio L(θ)/L(θ̂) shows how much less plausible each value is. ') + (fin ? '' : 'The likelihood keeps rising toward a boundary or infinity, so no MLE exists in the open parameter space. ') + ciTxt;
  }
  build();
};

// ======================================================================
// 6. cisim — coverage of confidence intervals by simulation
// ======================================================================
const CIM = { z: 'z interval, σ known', t: 't interval, σ unknown', zs: 'z cutoff with s (wrong for small n)', wald: 'Wald proportion', wilson: 'Wilson proportion', cp: 'Clopper–Pearson (exact)' };
const CIPOP = { normal: ['Normal', 0, 1, () => randn()], skew: ['Exponential (skewed)', 1, 1, () => -Math.log(1 - Math.random())], lognorm: ['Lognormal (very skewed)', Math.exp(0.5), Math.sqrt((Math.E - 1) * Math.E), () => Math.exp(randn())] };
VIZ.cisim = (host, o = {}) => {
  let meth = o.method || 'z', n = o.n || 10, lev = o.level || 0.95, p = o.p ?? 0.3, pop = o.pop || 'normal';
  let rows = [], tot = 0, hit = 0;
  const P = plot(host, 420, 330, { b: 30 });
  const side = H('div', 'vzr', null, host);
  const ml = o.methods || [meth];
  const isP = () => meth === 'wald' || meth === 'wilson' || meth === 'cp';
  if (ml.length > 1) dropdown(side, 'Method', ml.map(k => [k, CIM[k]]), meth, v => { meth = v; reset(); build(); });
  const ctl = H('div', null, null, side);
  btns(side, [['Draw 1', () => go(1)], ['Draw 50', () => go(50)], ['Draw 1000', () => go(1000)], ['Reset', () => { reset(); draw(); }]]);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function build() {
    ctl.innerHTML = '';
    slider(ctl, 'Sample size n', isP() ? 1 : 2, o.nmax || 100, 1, n, String, v => { n = v; reset(); draw(); });
    slider(ctl, 'Level 1−α', 0.5, 0.99, 0.01, lev, pct, v => { lev = v; reset(); draw(); });
    if (isP()) slider(ctl, 'True p', 0.01, 0.99, 0.01, p, G, v => { p = v; reset(); draw(); });
    else if (o.pops) dropdown(ctl, 'Population', o.pops.map(k => [k, CIPOP[k][0]]), pop, v => { pop = v; reset(); draw(); });
    if (meth === 'zs' && n < 2) n = 2;
    draw();
  }
  function reset() { rows = []; tot = 0; hit = 0; }
  function ci(k) { // proportion intervals from k successes
    const z = nq(1 - (1 - lev) / 2), ph = k / n;
    if (meth === 'wald') { const h = z * Math.sqrt(ph * (1 - ph) / n); return [ph - h, ph + h, ph]; }
    if (meth === 'wilson') { const den = 1 + z * z / n, c = (ph + z * z / (2 * n)) / den, h = z / den * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)); return [c - h, c + h, ph]; }
    const al = 1 - lev; return [k === 0 ? 0 : betaq(al / 2, k, n - k + 1), k === n ? 1 : betaq(1 - al / 2, k + 1, n - k), ph];
  }
  function one() {
    const z = nq(1 - (1 - lev) / 2);
    if (isP()) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return ci(k); }
    const pp = CIPOP[pop], xs = []; for (let i = 0; i < n; i++) xs.push(pp[3]());
    const xb = xs.reduce((a, b) => a + b, 0) / n, s = Math.sqrt(xs.reduce((a, b) => a + (b - xb) ** 2, 0) / (n - 1));
    const h = meth === 'z' ? z * pp[2] / Math.sqrt(n) : meth === 't' ? tq(1 - (1 - lev) / 2, n - 1) * s / Math.sqrt(n) : z * s / Math.sqrt(n);
    return [xb - h, xb + h, xb];
  }
  const truth = () => isP() ? p : CIPOP[pop][1];
  function go(K) { const tr = truth(); for (let i = 0; i < K; i++) { const r = one(); const ok = r[0] <= tr && tr <= r[1]; tot++; if (ok) hit++; rows.push([r[0], r[1], r[2], ok]); } rows = rows.slice(-50); draw(); }
  function exactCov() {
    if (isP()) { let c = 0; for (let k = 0; k <= n; k++) { const r = ci(k); if (r[0] <= p && p <= r[1]) c += binpmf(k, n, p); } return c; }
    if (pop !== 'normal') return null;
    if (meth === 'zs') return 2 * tcdf(nq(1 - (1 - lev) / 2), n - 1) - 1;
    return lev;
  }
  function draw() {
    const tr = truth(); let lo, hi;
    if (isP()) { const half = Math.max(4.5 * Math.sqrt(p * (1 - p) / n), 0.08); lo = Math.max(-0.15, p - half); hi = Math.min(1.15, p + half); }
    else { const sd = CIPOP[pop][2] / Math.sqrt(n); lo = tr - 5 * sd; hi = tr + 5 * sd; }
    P.clear(); P.range(lo, hi, 0, 51); P.axes(isP() ? 'p' : 'μ', null, { noy: true });
    if (isP()) { if (lo < 0) P.rect(lo, 0, 0, 51, 'tail'); if (hi > 1) P.rect(1, hi, 0, 51, 'tail'); }
    rows.forEach((r, i) => { const y = 50 - i; P.line(r[0], y, r[1], y, r[3] ? 'hit1' : 'miss1'); P.dot(r[2], y, 2.2, r[3] ? 'dot' : 'dotr'); });
    P.vline(tr, 'mkg'); P.txt(P.X(tr), P.H - P.b + 26, 'truth', 'tg');
    const ex = exactCov();
    tex(m, isP() ? R`p=${G(p)},\ n=${n},\ \text{nominal } ${G(lev * 100)}\%` : R`\mu=${G(tr)},\ n=${n},\ \text{nominal } ${G(lev * 100)}\%`);
    big.textContent = tot ? `Covered ${hit} of ${tot} = ${pct(hit / tot)}` : 'Press Draw: each line is one interval from one fresh sample.';
    note.textContent = (ex !== null ? `Exact coverage of this procedure at these settings: ${pct(ex)}. ` : 'Exact coverage is not available in closed form here: the simulation is the honest answer. ') + 'Red lines missed the green truth. The truth never moves; the intervals do.' + (isP() && lo < 0 || isP() && hi > 1 ? ' Red shading marks impossible values outside [0, 1].' : '');
  }
  build();
  if (o.auto) go(o.auto);
};

// ======================================================================
// 7. propci — Wald, Wilson and exact intervals for a proportion
// ======================================================================
VIZ.propci = (host, o = {}) => {
  let n = o.n || 20, k = o.k ?? 2, lev = o.level || 0.95;
  const P = plot(host, 420, 280);
  const side = H('div', 'vzr', null, host);
  const sk = slider(side, 'Successes k', 0, 100, 1, k, String, v => { k = Math.min(v, n); sk.set(k); draw(); });
  slider(side, 'Trials n', 1, 100, 1, n, String, v => { n = v; k = Math.min(k, n); sk.set(k); draw(); });
  slider(side, 'Level 1−α', 0.8, 0.99, 0.01, lev, pct, v => { lev = v; draw(); });
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function draw() {
    const z = nq(1 - (1 - lev) / 2), ph = k / n, al = 1 - lev;
    const ymax = Math.min(1, z * 0.5 / Math.sqrt(n) * 1.9);
    P.clear(); P.range(0, 1, -ymax * 0.3, ymax); P.axes('candidate p', 'distance');
    const V = [], C = []; for (let i = 0; i <= 400; i++) { const q = i / 400; V.push([q, Math.abs(ph - q)]); C.push([q, z * Math.sqrt(q * (1 - q) / n)]); }
    const ws = z * Math.sqrt(ph * (1 - ph) / n);
    P.path(C, 'cur3'); P.line(0, ws, 1, ws, 'cur'); P.path(V, 'cur4');
    const den = 1 + z * z / n, c = (ph + z * z / (2 * n)) / den, h = z / den * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n));
    const wil = [c - h, c + h], wal = [ph - ws, ph + ws], cp = [k === 0 ? 0 : betaq(al / 2, k, n - k + 1), k === n ? 1 : betaq(1 - al / 2, k + 1, n - k)];
    const y1 = -ymax * 0.07, y2 = -ymax * 0.15, y3 = -ymax * 0.23;
    P.line(wil[0], y1, wil[1], y1, 'mkb'); P.line(Math.max(-1, wal[0]), y2, wal[1], y2, 'mkor'); P.line(cp[0], y3, cp[1], y3, 'mkp');
    if (wal[1] - wal[0] < 1e-9) P.dot(ph, y2, 4, 'doto');
    P.dot(ph, 0, 4, 'dot');
    tex(m, R`\hat p=${k}/${n}=${G(ph)},\ \ z=${G(z)}`);
    big.innerHTML = `Wilson [${N4(wil[0])}, ${N4(wil[1])}]<br>Wald [${N4(wal[0])}, ${N4(wal[1])}]<br>Exact (Clopper–Pearson) [${N4(cp[0])}, ${N4(cp[1])}]`;
    note.textContent = 'Black V: |p̂ − p|. Blue curve: z·√(p(1−p)/n), which uses the candidate p. Wilson keeps every p where the V sits below the blue curve. Wald replaces the curve by the flat orange line at z·√(p̂(1−p̂)/n), which collapses to 0 when k = 0 or k = n.' + (k === 0 ? ` With k = 0 the exact upper bound is 1 − (α/2)^(1/n) = ${N4(1 - Math.pow(al / 2, 1 / n))}; the "rule of three" 3/n = ${N4(3 / n)} is the one-sided 95% shortcut.` : '');
  }
  draw();
};

// ======================================================================
// 8. regci — regression slope, intercept and mean-response intervals
// ======================================================================
VIZ.regci = (host, o = {}) => {
  const xs = o.xs || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], n = xs.length, b0 = o.b0 ?? 2, b1 = o.b1 ?? 0.5, sg = o.sigma ?? 1.2;
  let lev = o.level || 0.95, pred = !!o.pred, ghosts = [];
  const xb = xs.reduce((a, b) => a + b, 0) / n, Sxx = xs.reduce((a, b) => a + (b - xb) ** 2, 0);
  let c = o.c ?? xb;
  const draw1 = () => xs.map(x => b0 + b1 * x + sg * randn());
  let ys = o.ys ? o.ys.slice() : draw1();
  const xr = o.xr || [Math.min(0, Math.min(...xs) - 1), Math.max(...xs) + 2];
  const P = plot(host, 420, 300);
  const side = H('div', 'vzr', null, host);
  const sc = slider(side, 'Reference x = c', xr[0], xr[1], 0.5, c, G, v => { c = v; draw(); });
  slider(side, 'Level 1−α', 0.8, 0.99, 0.01, lev, pct, v => { lev = v; draw(); });
  const bb = btns(side, [['New sample', () => { ys = draw1(); draw(); }], ['Add 20 fitted lines', () => { for (let i = 0; i < 20; i++) ghosts.push(fit(draw1()).slice(0, 2)); ghosts = ghosts.slice(-60); draw(); }], ['Clear lines', () => { ghosts = []; draw(); }], [pred ? 'Hide prediction band' : 'Show prediction band', () => { pred = !pred; bb[3].textContent = pred ? 'Hide prediction band' : 'Show prediction band'; draw(); }]]);
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function fit(y) { const yb = y.reduce((a, b) => a + b, 0) / n; let sxy = 0; xs.forEach((x, i) => sxy += (x - xb) * (y[i] - yb)); const B1 = sxy / Sxx, B0 = yb - B1 * xb; const sse = xs.reduce((a, x, i) => a + (y[i] - B0 - B1 * x) ** 2, 0); return [B0, B1, Math.sqrt(sse / (n - 2)), sse]; }
  function draw() {
    const [B0, B1, s] = fit(ys), t = tq(1 - (1 - lev) / 2, n - 2);
    const line = x => B0 + B1 * x, se = x => s * Math.sqrt(1 / n + (x - xb) ** 2 / Sxx), sp = x => s * Math.sqrt(1 + 1 / n + (x - xb) ** 2 / Sxx);
    const yv = [...ys, b0 + b1 * xr[0], b0 + b1 * xr[1]]; let lo = Math.min(...yv) - 2.5 * sg, hi = Math.max(...yv) + 2.5 * sg;
    P.clear(); P.range(xr[0], xr[1], lo, hi); P.axes('x', 'y');
    const L = [], U = [], PL = [], PU = []; for (let i = 0; i <= 100; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 100; L.push([x, line(x) - t * se(x)]); U.push([x, line(x) + t * se(x)]); PL.push([x, line(x) - t * sp(x)]); PU.push([x, line(x) + t * sp(x)]); }
    P.band(L, U, 'mid');
    if (pred) { P.path(PL, 'cur2'); P.path(PU, 'cur2'); }
    ghosts.forEach(g => P.line(xr[0], g[0] + g[1] * xr[0], xr[1], g[0] + g[1] * xr[1], 'thin'));
    P.line(xr[0], b0 + b1 * xr[0], xr[1], b0 + b1 * xr[1], 'cur2');
    P.line(xr[0], line(xr[0]), xr[1], line(xr[1]), 'cur');
    xs.forEach((x, i) => P.dot(x, ys[i], 3.5, 'dot'));
    P.line(c, line(c) - t * se(c), c, line(c) + t * se(c), 'mkb'); P.vline(xb, 'thin');
    tex(m, R`b_1=${G(B1)},\ s=${G(s)},\ \mathrm{SE}(b_1)=\tfrac{s}{\sqrt{S_{xx}}}=${G(s / Math.sqrt(Sxx))}`);
    big.innerHTML = `Slope CI: ${G(B1)} ± ${G(t)}·${G(s / Math.sqrt(Sxx))} = [${G(B1 - t * s / Math.sqrt(Sxx))}, ${G(B1 + t * s / Math.sqrt(Sxx))}]<br>Mean response at x = ${G(c)}: ${G(line(c))} ± ${G(t * se(c))}`;
    note.textContent = `n = ${n}, x̄ = ${G(xb)}, Sxx = ${G(Sxx)}, t = ${G(t)} with n−2 = ${n - 2} df. Orange: fitted line. Purple dashed: the true line (unknown in practice). Blue band: confidence band for the mean response; it is narrowest at x̄, where SE = s/√n = ${G(s / Math.sqrt(n))}.` + (Math.abs(c) < 1e-9 ? ' At c = 0 the blue bar is exactly the intercept interval.' : '');
  }
  draw();
};

// ======================================================================
// 9. cov2d — sample covariance matrix, projected variance, rank
// ======================================================================
VIZ.cov2d = (host, o = {}) => {
  const B = board(host, 5);
  let pts = (o.pts || [[-3, -2], [-1, -1.5], [0, 0.5], [2, 1], [3, 3]]).map(p => p.slice()), ang = o.angle ?? 30;
  const ell = E('path', { class: 'pg' }, B.lay), pl = E('line', { class: 'L2' }, B.lay);
  const grp = E('g', {}, B.lay);
  const mean = E('circle', { r: 0.2, class: 'o0' }, B.lay);
  let segs = [], prj = [], hs = [];
  function makePts() {
    [...segs, ...prj, ...hs].forEach(el => el.remove());
    segs = pts.map(() => E('line', { class: 'ln' }, grp)); prj = pts.map(() => E('circle', { r: 0.13, class: 'ix' }, grp));
    hs = pts.map((p, i) => handle(B, 'h1', 'Point ' + (i + 1), q => { pts[i] = q; draw(); }));
  }
  makePts();
  const side = H('div', 'vzr', null, host);
  slider(side, 'Direction a (deg)', 0, 180, 1, ang, v => v + '°', v => { ang = v; draw(); });
  presets(side, o.presets || [['Upward cloud', [[-3, -2], [-1, -1.5], [0, 0.5], [2, 1], [3, 3]]], ['On one line', [[-3, -3], [-1, -1], [0, 0], [1, 1], [3, 3]]], ['Round', [[-2, 0], [2, 0], [0, 2], [0, -2], [0, 0]]]], v => { const k = pts.length; pts = v.map(p => p.slice()); if (pts.length !== k) makePts(); draw(); });
  const m = H('div', 'm', null, side), big = H('p', 'big', null, side), note = H('p', null, null, side);
  function draw() {
    const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
    let a11 = 0, a12 = 0, a22 = 0; pts.forEach(p => { const u = p[0] - mx, v = p[1] - my; a11 += u * u; a12 += u * v; a22 += v * v; });
    a11 /= n - 1; a12 /= n - 1; a22 /= n - 1;
    const tr = a11 + a22, det = a11 * a22 - a12 * a12, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det)), l1 = tr / 2 + disc, l2 = Math.max(0, tr / 2 - disc), phi = 0.5 * Math.atan2(2 * a12, a11 - a22);
    let d = ''; for (let i = 0; i <= 72; i++) { const t = 2 * Math.PI * i / 72, u = Math.sqrt(l1) * Math.cos(t), v = Math.sqrt(l2) * Math.sin(t); d += (i ? 'L' : 'M') + (mx + u * Math.cos(phi) - v * Math.sin(phi)).toFixed(3) + ',' + (my + u * Math.sin(phi) + v * Math.cos(phi)).toFixed(3); }
    set(ell, { d });
    const ax = Math.cos(ang * Math.PI / 180), ay = Math.sin(ang * Math.PI / 180);
    set(pl, { x1: mx - 9 * ax, y1: my - 9 * ay, x2: mx + 9 * ax, y2: my + 9 * ay });
    pts.forEach((p, i) => { hs[i].at(p[0], p[1]); const s = (p[0] - mx) * ax + (p[1] - my) * ay; set(segs[i], { x1: mx, y1: my, x2: p[0], y2: p[1] }); set(prj[i], { cx: mx + s * ax, cy: my + s * ay }); });
    set(mean, { cx: mx, cy: my });
    const q = a11 * ax * ax + 2 * a12 * ax * ay + a22 * ay * ay, rank = l1 < 1e-9 ? 0 : (l2 < 1e-9 * Math.max(1, l1) ? 1 : 2);
    tex(m, R`C=\begin{bmatrix} ${G(a11)} & ${G(a12)} \\ ${G(a12)} & ${G(a22)} \end{bmatrix},\ \ \mathbf a^{T}C\mathbf a=${G(q)}`);
    big.textContent = `Variance along a: ${F(q)}. rank(C) = ${rank}`;
    note.textContent = `n = ${n} points, mean (black) = (${F(mx)}, ${F(my)}). Red dots: projections of the points onto the orange line; their sample variance is aᵀCa. The shaded ellipse has semi-axes √λ: ${F(Math.sqrt(l1))} and ${F(Math.sqrt(l2))}.`;
  }
  draw();
};
}
