// Figures for the Probability Workbook (Fanout 10.1–10.6): events2, bayesbox, dens, pmf, transform, invcdf, clt. Load after viz.js.
{
const { E, set, H, tex, clamp, presets } = VZ;
const st = (el, css) => { el.setAttribute('style', css); return el; };
const N4 = x => { if (!isFinite(x)) return isNaN(x) ? '—' : (x > 0 ? '∞' : '−∞'); let r = Math.round(x * 1e4) / 1e4; if (Object.is(r, -0)) r = 0; return String(r).replace('-', '−'); };
const T4 = x => { let r = Math.round(x * 1e4) / 1e4; if (Object.is(r, -0)) r = 0; return String(r); };
function slider(side, lab, min, max, step, val, on) {
  const p = H('p', '', `<label>${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}" style="width:9em;vertical-align:middle"> <b></b></label>`, side);
  const inp = p.querySelector('input'), out = p.querySelector('b');
  const show = () => { out.textContent = N4(+inp.value); };
  inp.addEventListener('input', () => { show(); on(+inp.value); });
  show();
  return { inp, p, set: v => { inp.value = v; show(); }, range: (mn, mx) => { inp.min = mn; inp.max = mx; show(); } };
}
function check(side, lab, val, on) {
  const inp = H('p', '', `<label><input type="checkbox"${val ? ' checked' : ''}> ${lab}</label>`, side).querySelector('input');
  inp.addEventListener('change', () => on(inp.checked));
  return inp;
}
function mksvg(host, h, label) { const svg = E('svg', { viewBox: `0 0 10 ${h}`, class: 'vz', role: 'img', 'aria-label': label }, host); svg.style.aspectRatio = `10 / ${h}`; return svg; }
function resize(svg, h) { svg.setAttribute('viewBox', `0 0 10 ${h}`); svg.style.aspectRatio = `10 / ${h}`; }
function nice(span) { const r = span / 5, p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
function panel(svg, box, Rg, o = {}) {
  const [L, T, W, Hh] = box, [x0, x1, y0, y1] = Rg;
  const X = x => L + (x - x0) / (x1 - x0) * W, Y = y => T + Hh - (clamp(y, y0, y1) - y0) / (y1 - y0) * Hh;
  const bg = E('g', {}, svg);
  const sx = o.sx || nice(x1 - x0), sy = o.sy || nice(y1 - y0);
  for (let i = Math.ceil(x0 / sx - 1e-9); i * sx <= x1 + 1e-9; i++) {
    const x = i * sx;
    E('line', { x1: X(x), y1: T, x2: X(x), y2: T + Hh, class: Math.abs(x) < 1e-12 ? 'ax' : 'gl' }, bg);
    E('text', { x: X(x), y: T + Hh + 0.42, 'text-anchor': 'middle' }, bg).textContent = N4(x);
  }
  for (let j = Math.ceil(y0 / sy - 1e-9); j * sy <= y1 + 1e-9; j++) {
    const y = j * sy;
    E('line', { x1: L, y1: Y(y), x2: L + W, y2: Y(y), class: Math.abs(y) < 1e-12 ? 'ax' : 'gl' }, bg);
    E('text', { x: L - 0.1, y: Y(y) + 0.14, 'text-anchor': 'end' }, bg).textContent = N4(y);
  }
  if (o.title) st(E('text', { x: L + 0.05, y: T - 0.15 }, bg), 'fill:var(--ink);font-weight:700').textContent = o.title;
  const g = E('g', {}, svg);
  return { g, X, Y, x0, x1, y0, y1, L, T, W, H: Hh };
}
function curvePts(f, a, b, n) { const pts = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (isFinite(y)) pts.push([x, y]); } return pts; }
const dpath = (P, pts) => pts.length ? 'M' + pts.map(p => P.X(p[0]).toFixed(3) + ',' + P.Y(p[1]).toFixed(3)).join('L') : 'M0,0';
function line(P, f, a, b, css, n = 300) { return st(E('path', { d: dpath(P, curvePts(f, a, b, n)), fill: 'none' }, P.g), css || 'stroke:var(--blue);stroke-width:.06'); }
function fillArea(P, f, a, b, css, n = 200) {
  if (!(b > a)) return null;
  const pts = curvePts(f, a, b, n);
  if (!pts.length) return null;
  return st(E('path', { d: dpath(P, [[a, 0]].concat(pts, [[b, 0]])) + 'Z' }, P.g), css || 'fill:var(--blue);fill-opacity:.28');
}
function dashed(P, x1, y1, x2, y2, col) { return st(E('line', { x1: P.X(x1), y1: P.Y(y1), x2: P.X(x2), y2: P.Y(y2) }, P.g), `stroke:var(${col || '--or'});stroke-width:.05;stroke-dasharray:.15 .1`); }
function dot(P, x, y, col, open) { return st(E('circle', { cx: P.X(x), cy: P.Y(y), r: 0.11 }, P.g), open ? `fill:var(--paper);stroke:var(${col});stroke-width:.05` : `fill:var(${col})`); }

// ---------- numerics ----------
const LGC = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function LG(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - LG(1 - z);
  z -= 1; let x = 0.99999999999980993;
  for (let i = 0; i < 8; i++) x += LGC[i] / (z + i + 1);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function gammaP(s, x) {
  if (x <= 0) return 0;
  const lead = Math.exp(-x + s * Math.log(x) - LG(s));
  if (x < s + 1) { let term = 1 / s, sum = term; for (let n = 1; n < 1000; n++) { term *= x / (s + n); sum += term; if (term < sum * 1e-15) break; } return Math.min(1, sum * lead); }
  let b = x + 1 - s, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - s); b += 2;
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break;
  }
  return Math.max(0, 1 - lead * h);
}
const erf = x => x >= 0 ? gammaP(0.5, x * x) : -gammaP(0.5, x * x);
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function simpson(f, a, b, n) { if (b <= a) return 0; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
const tpdf = (x, v) => Math.exp(LG((v + 1) / 2) - LG(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + x * x / v));
const tcdf = (x, v) => { const a = simpson(t => tpdf(t, v), 0, Math.abs(x), 600); return x >= 0 ? 0.5 + a : 0.5 - a; };

// ---------- events2: two events as areas in the unit square ----------
VIZ.events2 = (host, o = {}) => {
  let a = o.a == null ? 0.5 : o.a, b = o.b == null ? 0.4 : o.b, c = o.c == null ? 0.2 : o.c;
  const svg = mksvg(host, 10, 'Two events drawn as areas inside the sample space');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const sA = slider(side, 'P(A)', 0, 1, 0.01, a, v => { a = v; fix(); draw(); });
  const sB = slider(side, 'P(B)', 0, 1, 0.01, b, v => { b = v; fix(); draw(); });
  const sC = slider(side, 'P(A∩B)', 0, 1, 0.01, c, v => { c = v; fix(); draw(); });
  presets(side, [['Independent', [0.5, 0.4, 0.2]], ['Disjoint', [0.3, 0.4, 0]], ['B inside A', [0.6, 0.3, 0.3]]], v => { [a, b, c] = v; fix(); draw(); });
  function fix() { c = clamp(c, Math.max(0, a + b - 1), Math.min(a, b)); c = Math.round(c * 100) / 100; sA.set(a); sB.set(b); sC.set(c); }
  function draw() {
    svg.textContent = '';
    const L = 0.6, T = 0.9, S = 8.6, X = u => L + u * S, Y = v => T + S - v * S;
    const hA = a > 0 ? c / a : 0, hO = a < 1 ? (b - c) / (1 - a) : 0;
    st(E('rect', { x: X(0), y: Y(1), width: a * S, height: S }, svg), 'fill:var(--blue);fill-opacity:.2');
    st(E('rect', { x: X(0), y: Y(hA), width: a * S, height: hA * S }, svg), 'fill:var(--or);fill-opacity:.55');
    st(E('rect', { x: X(a), y: Y(hO), width: (1 - a) * S, height: hO * S }, svg), 'fill:var(--or);fill-opacity:.35');
    st(E('rect', { x: X(0), y: Y(1), width: S, height: S, fill: 'none' }, svg), 'stroke:var(--ink);stroke-width:.06');
    st(E('line', { x1: X(a), y1: Y(0), x2: X(a), y2: Y(1) }, svg), 'stroke:var(--blue);stroke-width:.05');
    const t = (x, y, s, css) => { const e = E('text', { x, y, 'text-anchor': 'middle' }, svg); e.textContent = s; if (css) st(e, css); };
    t(X(1) - 0.3, T - 0.25, 'Ω', 'fill:var(--ink);font-weight:700');
    if (a > 0.03) t(X(a / 2), T - 0.25, 'A', 'fill:var(--blue);font-weight:700');
    if (a < 0.97) t(X((1 + a) / 2), T - 0.25, 'Aᶜ', 'fill:var(--muted);font-weight:700');
    if (c > 0.02) t(X(a / 2), Y(hA / 2) + 0.15, 'A∩B', 'fill:var(--ink);font-weight:700');
    if (b - c > 0.02) t(X((1 + a) / 2), Y(hO / 2) + 0.15, 'B∖A', 'fill:var(--ink);font-weight:700');
    tex(mF, R`P(A\cup B)=P(A)+P(B)-P(A\cap B)=${T4(a + b - c)}`);
    big.textContent = b > 0 ? `P(A | B) = ${N4(c)} / ${N4(b)} = ${N4(c / b)}` : 'P(A | B) is undefined: P(B) = 0.';
    n1.textContent = a > 0 ? `P(B | A) = ${N4(c / a)}. The orange height inside A is P(B | A); outside A it is P(B | Aᶜ) = ${a < 1 ? N4(hO) : '—'}.` : 'P(A) = 0, so P(B | A) is undefined.';
    const ind = Math.abs(c - a * b) < 0.005;
    n2.textContent = `P(A)P(B) = ${N4(a * b)}. ` + (ind ? 'Equal to P(A∩B): independent. The orange band has the same height inside and outside A.' : (c === 0 && a > 0 && b > 0 ? 'Disjoint with positive probabilities: knowing A happened rules B out, so they are strongly dependent.' : 'Not equal: dependent. The orange heights differ inside and outside A.'));
  }
  fix(); draw();
};

// ---------- bayesbox: prior widths times likelihood heights ----------
VIZ.bayesbox = (host, o = {}) => {
  let pr = o.pr == null ? 0.01 : o.pr, se = o.se == null ? 0.95 : o.se, fp = o.fp == null ? 0.05 : o.fp, neg = !!o.neg;
  const svg = mksvg(host, 10, 'Bayes box: prior as width, likelihood as height');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const s1 = slider(side, 'Prior P(H)', 0, 1, 0.005, pr, v => { pr = v; draw(); });
  const s2 = slider(side, 'P(E | H)', 0, 1, 0.01, se, v => { se = v; draw(); });
  const s3 = slider(side, 'P(E | Hᶜ)', 0, 1, 0.01, fp, v => { fp = v; draw(); });
  const cb = check(side, 'Evidence is negative (Eᶜ observed)', neg, v => { neg = v; draw(); });
  presets(side, [['Rare disease', [0.01, 0.95, 0.05]], ['Common condition', [0.3, 0.9, 0.1]], ['Spam word', [0.4, 0.6, 0.02]], ['Useless evidence', [0.2, 0.7, 0.7]]], v => { [pr, se, fp] = v; s1.set(pr); s2.set(se); s3.set(fp); draw(); });
  function draw() {
    svg.textContent = '';
    const L = 0.6, T = 1.0, S = 8.4, X = u => L + u * S, Y = v => T + S - v * S;
    const lH = neg ? 1 - se : se, lC = neg ? 1 - fp : fp;
    const rc = (x0, y0, w, h, css) => st(E('rect', { x: X(x0), y: Y(y0 + h), width: Math.max(0, w * S), height: Math.max(0, h * S) }, svg), css);
    rc(0, 0, pr, 1, 'fill:var(--blue);fill-opacity:.12');
    rc(pr, 0, 1 - pr, 1, 'fill:var(--or);fill-opacity:.12');
    if (neg) { rc(0, se, pr, 1 - se, 'fill:var(--blue);fill-opacity:.8'); rc(pr, fp, 1 - pr, 1 - fp, 'fill:var(--or);fill-opacity:.75'); }
    else { rc(0, 0, pr, se, 'fill:var(--blue);fill-opacity:.8'); rc(pr, 0, 1 - pr, fp, 'fill:var(--or);fill-opacity:.75'); }
    st(E('rect', { x: X(0), y: Y(1), width: S, height: S, fill: 'none' }, svg), 'stroke:var(--ink);stroke-width:.06');
    st(E('line', { x1: X(pr), y1: Y(0), x2: X(pr), y2: Y(1) }, svg), 'stroke:var(--ink);stroke-width:.04');
    const t = (x, y, s, css, anc) => { const e = E('text', { x, y, 'text-anchor': anc || 'middle' }, svg); e.textContent = s; if (css) st(e, css); };
    t(X(pr / 2), T - 0.25, 'H', 'fill:var(--blue);font-weight:700', pr < 0.06 ? 'start' : 'middle');
    t(X((1 + pr) / 2), T - 0.25, 'Hᶜ', 'fill:var(--or);font-weight:700');
    t(X(0.5), Y(0) + 0.55, 'width = prior · height = likelihood · coloured area = joint probability');
    const wH = pr * lH, wC = (1 - pr) * lC, Z = wH + wC, ev = neg ? 'Eᶜ' : 'E', evT = neg ? 'E^c' : 'E';
    tex(mF, R`P(H\mid ${evT})=\frac{${T4(pr)}\cdot ${T4(lH)}}{${T4(pr)}\cdot ${T4(lH)}+${T4(1 - pr)}\cdot ${T4(lC)}}`);
    if (!(Z > 0)) { big.textContent = `P(${ev}) = 0: conditioning on ${ev} is undefined.`; n1.textContent = ''; n2.textContent = ''; return; }
    big.textContent = `Posterior P(H | ${ev}) = ${N4(wH / Z)}  (prior ${N4(pr)})`;
    n1.textContent = `Natural frequencies: of 10,000 cases, about ${Math.round(1e4 * wH)} are H and show ${ev}, and ${Math.round(1e4 * wC)} are Hᶜ and show ${ev}. P(${ev}) = ${N4(Z)}.`;
    n2.textContent = (pr > 0 && pr < 1 && lC > 0) ? `Odds form: prior odds ${N4(pr / (1 - pr))} × likelihood ratio ${N4(lH / lC)} = posterior odds ${N4(wH / wC)}.` : 'Odds form needs 0 < P(H) < 1 and a nonzero likelihood under Hᶜ.';
  }
  draw();
};

// ---------- dens: densities, shaded probabilities and CDFs ----------
const DENS = {
  unif: { nm: 'Uniform', par: [['a', 'a', -3, 3, 0.5, 0], ['b', 'b', -2, 6, 0.5, 4]], fix: P => { if (P.b <= P.a) P.b = P.a + 0.5; },
    f: (x, P) => x >= P.a && x <= P.b ? 1 / (P.b - P.a) : 0, F: (x, P) => clamp((x - P.a) / (P.b - P.a), 0, 1),
    rng: P => [Math.min(P.a, 0) - 1, P.b + 1], tex: P => R`f(x)=\tfrac{1}{${T4(P.b - P.a)}}\ \text{on } [${T4(P.a)},\,${T4(P.b)}]` },
  tri: { nm: 'Triangle', f: x => x > 0 && x < 1 ? x : x >= 1 && x < 2 ? 2 - x : 0, F: x => x <= 0 ? 0 : x < 1 ? x * x / 2 : x < 2 ? 1 - (2 - x) * (2 - x) / 2 : 1,
    rng: () => [-0.5, 2.5], tex: () => R`f(x)=\begin{cases} x, & 0\le x\lt 1 \\ 2-x, & 1\le x\le 2 \end{cases}` },
  lin: { nm: '2x on [0,1]', f: x => x >= 0 && x <= 1 ? 2 * x : 0, F: x => clamp(x, 0, 1) ** 2, rng: () => [-0.25, 1.25], tex: () => R`f(x)=2x\ \text{on } [0,1],\ F(x)=x^2` },
  step: { nm: 'Two steps', f: x => x >= 0 && x < 2 ? 0.2 : x >= 2 && x < 3 ? 0.6 : 0, F: x => x <= 0 ? 0 : x < 2 ? 0.2 * x : x < 3 ? 0.4 + 0.6 * (x - 2) : 1,
    rng: () => [-0.5, 3.5], tex: () => R`f(x)=\begin{cases} 0.2, & 0\le x\lt 2 \\ 0.6, & 2\le x\lt 3 \end{cases}` },
  exp: { nm: 'Exponential', par: [['lam', 'λ', 0.2, 3, 0.1, 1]], f: (x, P) => x >= 0 ? P.lam * Math.exp(-P.lam * x) : 0, F: (x, P) => x > 0 ? 1 - Math.exp(-P.lam * x) : 0,
    rng: P => [-0.5, Math.min(15, 6 / P.lam)], tex: P => R`f(x)=${T4(P.lam)}e^{-${T4(P.lam)}x},\ x\ge 0` },
  pow: { nm: 'Power tail', f: x => x >= 0 ? 2 / (1 + x) ** 3 : 0, F: x => x > 0 ? 1 - 1 / (1 + x) ** 2 : 0, rng: () => [-0.5, 8], tex: () => R`f(x)=\dfrac{2}{(1+x)^3},\ x\ge 0` },
  par: { nm: '2/x³ on x ≥ 1', f: x => x >= 1 ? 2 / x ** 3 : 0, F: x => x > 1 ? 1 - 1 / (x * x) : 0, rng: () => [0, 8], tex: () => R`f(x)=\dfrac{2}{x^3},\ x\ge 1` },
  norm: { nm: 'Normal', par: [['mu', 'μ', -2, 2, 0.1, 0], ['sg', 'σ', 0.4, 2.5, 0.1, 1]], f: (x, P) => phi((x - P.mu) / P.sg) / P.sg, F: (x, P) => Phi((x - P.mu) / P.sg),
    rng: () => [-7, 7], tex: P => R`f(x)=\frac{1}{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/(2\sigma^2)},\ \mu=${T4(P.mu)},\ \sigma=${T4(P.sg)}` },
  gam: { nm: 'Gamma', cap: 1.6, par: [['s', 'shape s', 0.5, 10, 0.5, 2], ['lam', 'rate λ', 0.25, 3, 0.25, 1]],
    f: (x, P) => x > 0 ? Math.exp(P.s * Math.log(P.lam) - LG(P.s) + (P.s - 1) * Math.log(x) - P.lam * x) : 0, F: (x, P) => gammaP(P.s, P.lam * Math.max(x, 0)),
    rng: P => [-0.3, Math.min(40, (P.s + 5 * Math.sqrt(P.s) + 1) / P.lam)], tex: P => R`f(x)=\frac{\lambda^s}{\Gamma(s)}x^{s-1}e^{-\lambda x},\ s=${T4(P.s)},\ \lambda=${T4(P.lam)}` },
  chi: { nm: 'Chi-square', cap: 0.8, par: [['k', 'k', 1, 30, 1, 3]],
    f: (x, P) => x > 0 ? Math.exp(-(P.k / 2) * Math.LN2 - LG(P.k / 2) + (P.k / 2 - 1) * Math.log(x) - x / 2) : 0, F: (x, P) => gammaP(P.k / 2, Math.max(x, 0) / 2),
    rng: P => [-0.3, P.k + 5 * Math.sqrt(2 * P.k) + 2], tex: P => R`\chi^2_{${P.k}}:\ f(x)=\frac{x^{k/2-1}e^{-x/2}}{2^{k/2}\Gamma(k/2)}` },
  t: { nm: 'Student t', par: [['nu', 'ν', 1, 30, 1, 3]], f: (x, P) => tpdf(x, P.nu), F: (x, P) => tcdf(x, P.nu),
    rng: () => [-6, 6], tex: P => R`t_{${P.nu}}:\ f(x)\propto\left(1+\tfrac{x^2}{${P.nu}}\right)^{-${T4((P.nu + 1) / 2)}}` },
  logi: { nm: 'Logistic', f: x => { const e = Math.exp(-Math.abs(x)); return e / (1 + e) ** 2; }, F: x => 1 / (1 + Math.exp(-x)), rng: () => [-8, 8], tex: () => R`f(x)=\dfrac{e^{-x}}{(1+e^{-x})^2}` },
  cau: { nm: 'Cauchy', f: x => 1 / (Math.PI * (1 + x * x)), F: x => 0.5 + Math.atan(x) / Math.PI, rng: () => [-8, 8], tex: () => R`f(x)=\dfrac{1}{\pi(1+x^2)}` },
  mix: { nm: 'Mixed (atom)', atoms: [[0, 0.3]], f: x => x > 0 ? 0.7 * Math.exp(-x) : 0, F: x => x < 0 ? 0 : 0.3 + 0.7 * (1 - Math.exp(-x)),
    rng: () => [-1, 6], tex: () => R`P(X=0)=0.3,\ \ f(x)=0.7e^{-x}\ (x>0)` }
};
VIZ.dens = (host, o = {}) => {
  let key = o.fn || 'tri', mode = o.mode || 'int', showC = !!o.cdf, ovN = !!o.ovN, first = true, P = {}, a = o.a, b = o.b, ps = [];
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const svg = mksvg(wrap, 7.2, 'Density curve with the event area shaded');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const pbox = H('div', '', '', side);
  const sa = slider(side, mode === 'int' ? 'a' : 't', -10, 10, 0.05, 0, v => { a = v; draw(); });
  const sb = mode === 'int' ? slider(side, 'b', -10, 10, 0.05, 0, v => { b = v; draw(); }) : null;
  check(side, 'Show the CDF below', showC, v => { showC = v; draw(); });
  if (o.ovN != null) check(side, 'Overlay the standard normal', ovN, v => { ovN = v; draw(); });
  if (o.fns) presets(side, o.fns.map(k => [DENS[k].nm, k]), k => { key = k; setup(); });
  function setup() {
    const D = DENS[key]; P = {}; pbox.textContent = ''; ps = [];
    (D.par || []).forEach(([nm, lab, mn, mx, stp, dv]) => { P[nm] = first && o[nm] != null ? o[nm] : dv; ps.push([nm, slider(pbox, lab, mn, mx, stp, P[nm], v => { P[nm] = v; rng(false); draw(); })]); });
    rng(true); first = false; draw();
  }
  function rng(reset) {
    const D = DENS[key]; if (D.fix) D.fix(P); ps.forEach(([nm, s]) => s.set(P[nm]));
    const [x0, x1] = D.rng(P), r5 = v => Math.round(v * 20) / 20;
    sa.range(x0, x1); if (sb) sb.range(x0, x1);
    if (reset) { a = first && o.a != null ? o.a : r5(x0 + 0.3 * (x1 - x0)); b = first && o.b != null ? o.b : r5(x0 + 0.6 * (x1 - x0)); }
    a = clamp(a, x0, x1); b = clamp(b, x0, x1); sa.set(a); if (sb) sb.set(b);
  }
  function draw() {
    const D = DENS[key], [x0, x1] = D.rng(P), f = x => D.f(x, P), Fc = x => D.F(x, P);
    svg.textContent = ''; resize(svg, showC ? 11.2 : 7.2);
    let m = 0; for (let i = 0; i < 400; i++) { const v = f(x0 + (x1 - x0) * (i + 0.5) / 400); if (isFinite(v)) m = Math.max(m, v); }
    let ym = Math.min(m * 1.15, D.cap || 3); if (ovN) ym = Math.max(ym, 0.46); if (D.atoms) ym = Math.max(ym, 0.5); if (!(ym > 0)) ym = 1;
    const Pn = panel(svg, [0.9, 0.55, 8.8, 5.6], [x0, x1, 0, ym], { title: 'density f(x)' });
    let lo, hi;
    if (mode === 'int') { lo = Math.min(a, b); hi = Math.max(a, b); } else if (mode === 'right') { lo = a; hi = x1; } else { lo = x0; hi = a; }
    fillArea(Pn, f, lo, hi, 'fill:var(--blue);fill-opacity:.3', 300);
    line(Pn, f, x0, x1, 'stroke:var(--blue);stroke-width:.07', 600);
    if (ovN) line(Pn, phi, x0, x1, 'stroke:var(--or);stroke-width:.05;stroke-dasharray:.18 .12', 300);
    (D.atoms || []).forEach(([xa, ma]) => {
      const inS = mode === 'left' ? xa <= hi : (xa > lo && xa <= hi);
      st(E('line', { x1: Pn.X(xa), y1: Pn.Y(0), x2: Pn.X(xa), y2: Pn.Y(ym * 0.85) }, Pn.g), `stroke:var(--red);stroke-width:.12;opacity:${inS ? 1 : 0.4}`);
      dot(Pn, xa, ym * 0.85, '--red');
      E('text', { x: Pn.X(xa) + 0.2, y: Pn.Y(ym * 0.85) + 0.12 }, Pn.g).textContent = 'atom: mass ' + N4(ma);
    });
    const marks = mode === 'int' ? [a, b] : [a];
    marks.forEach(v => dashed(Pn, v, 0, v, ym));
    const Fl = mode === 'left' ? 0 : Fc(lo), Fh = mode === 'right' ? 1 : Fc(hi), pr = Fh - Fl;
    tex(mF, D.tex(P));
    const nmP = mode === 'int' ? (D.atoms ? `P(${N4(lo)} < X ≤ ${N4(hi)})` : `P(${N4(lo)} < X < ${N4(hi)})`) : mode === 'right' ? `P(X > ${N4(a)})` : `P(X ≤ ${N4(a)})`;
    big.textContent = nmP + ' = ' + N4(pr);
    n1.textContent = mode === 'int' ? `= F(${N4(hi)}) − F(${N4(lo)}) = ${N4(Fh)} − ${N4(Fl)}` : mode === 'right' ? `= 1 − F(${N4(a)}) = 1 − ${N4(Fc(a))}` : `= F(${N4(a)})`;
    n2.textContent = D.atoms ? 'The red spike is an atom: probability sitting on one point. Whether an interval includes x = 0 changes the answer.' : 'Shaded area = probability. The height is probability per unit of x, not a probability.';
    if (showC) {
      const Pc = panel(svg, [0.9, 7.6, 8.8, 2.9], [x0, x1, 0, 1], { title: 'CDF  F(x) = P(X ≤ x)', sy: 0.5 });
      const br = (D.atoms || []).map(q => q[0]).filter(v => v > x0 && v < x1), segs = [x0].concat(br, [x1]);
      for (let i = 0; i + 1 < segs.length; i++) {
        const s0 = segs[i], s1 = segs[i + 1], pts = [];
        for (let j = 0; j <= 300; j++) { const x = s0 + (s1 - s0) * j / 300; pts.push([x, j === 300 && i + 2 < segs.length ? Fc(x - 1e-9) : Fc(x)]); }
        st(E('path', { d: dpath(Pc, pts), fill: 'none' }, Pc.g), 'stroke:var(--pu);stroke-width:.07');
      }
      br.forEach(xa => { dot(Pc, xa, Fc(xa - 1e-9), '--pu', true); dot(Pc, xa, Fc(xa), '--pu'); });
      marks.forEach(v => { dashed(Pc, x0, Fc(v), v, Fc(v)); dot(Pc, v, Fc(v), '--or'); });
      if (mode === 'int') st(E('line', { x1: Pc.X(x0) + 0.15, y1: Pc.Y(Fl), x2: Pc.X(x0) + 0.15, y2: Pc.Y(Fh) }, Pc.g), 'stroke:var(--red);stroke-width:.16');
    }
  }
  setup();
};

// ---------- pmf: bar charts of discrete laws ----------
const lfact = n => LG(n + 1);
const PMF = {
  ber: { nm: 'Bernoulli', par: [['p', 'p', 0, 1, 0.01, 0.3]], pm: (k, P) => k === 1 ? P.p : k === 0 ? 1 - P.p : 0, sup: () => [0, 1], mu: P => P.p, v: P => P.p * (1 - P.p),
    tex: P => R`P(I=1)=${T4(P.p)},\ \ P(I=0)=${T4(1 - P.p)}` },
  bin: { nm: 'Binomial', par: [['n', 'n', 1, 60, 1, 10], ['p', 'p', 0, 1, 0.01, 0.3]],
    pm: (k, P) => { if (k < 0 || k > P.n) return 0; if (P.p <= 0) return k === 0 ? 1 : 0; if (P.p >= 1) return k === P.n ? 1 : 0; return Math.exp(lfact(P.n) - lfact(k) - lfact(P.n - k) + k * Math.log(P.p) + (P.n - k) * Math.log(1 - P.p)); },
    sup: P => [0, P.n], mu: P => P.n * P.p, v: P => P.n * P.p * (1 - P.p), tex: P => R`P(X=k)=\binom{${P.n}}{k}(${T4(P.p)})^k(${T4(1 - P.p)})^{${P.n}-k}` },
  poi: { nm: 'Poisson', par: [['lam', 'λ', 0.1, 25, 0.1, 3]], pm: (k, P) => k < 0 ? 0 : Math.exp(-P.lam + k * Math.log(P.lam) - lfact(k)),
    sup: P => [0, Math.ceil(P.lam + 4.5 * Math.sqrt(P.lam) + 4)], mu: P => P.lam, v: P => P.lam, tex: P => R`P(N=k)=e^{-${T4(P.lam)}}\dfrac{${T4(P.lam)}^k}{k!}` },
  du: { nm: 'Discrete uniform', par: [['a', 'a', -5, 5, 1, 1], ['b', 'b', -5, 12, 1, 6]], fix: P => { if (P.b < P.a) P.b = P.a; },
    pm: (k, P) => k >= P.a && k <= P.b ? 1 / (P.b - P.a + 1) : 0, sup: P => [P.a, P.b], mu: P => (P.a + P.b) / 2, v: P => ((P.b - P.a + 1) ** 2 - 1) / 12,
    tex: P => R`P(X=k)=\tfrac{1}{${P.b - P.a + 1}},\ k=${P.a},\dots,${P.b}` },
  geo: { nm: 'Geometric', par: [['p', 'p', 0.05, 1, 0.01, 0.3]], pm: (k, P) => k >= 1 ? (1 - P.p) ** (k - 1) * P.p : 0,
    sup: P => [1, P.p >= 1 ? 3 : Math.min(60, Math.max(8, Math.ceil(Math.log(0.004) / Math.log(1 - P.p))))], mu: P => 1 / P.p, v: P => (1 - P.p) / P.p ** 2,
    tex: P => R`P(X=k)=(${T4(1 - P.p)})^{k-1}(${T4(P.p)}),\ k\ge 1` }
};
VIZ.pmf = (host, o = {}) => {
  let key = o.fn || 'bin', ovOn = !!o.ovOn, first = true, P = {}, lo = o.lo, hi = o.hi, ps = [];
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const svg = mksvg(wrap, 7.2, 'Bar chart of a probability mass function');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const pbox = H('div', '', '', side);
  const sl = slider(side, 'from', 0, 10, 1, 0, v => { lo = v; draw(); }), sh = slider(side, 'to', 0, 10, 1, 0, v => { hi = v; draw(); });
  if (o.ov) check(side, o.ov === 'norm' ? 'Normal approximation with continuity correction' : 'Poisson(np) as orange dots', ovOn, v => { ovOn = v; draw(); });
  if (o.fns) presets(side, o.fns.map(k => [PMF[k].nm, k]), k => { key = k; setup(); });
  const sup = () => { const s = PMF[key].sup(P); return [s[0], Math.min(s[1], s[0] + 60)]; };
  function setup() {
    const D = PMF[key]; P = {}; pbox.textContent = ''; ps = [];
    (D.par || []).forEach(([nm, lab, mn, mx, stp, dv]) => { P[nm] = first && o[nm] != null ? o[nm] : dv; ps.push([nm, slider(pbox, lab, mn, mx, stp, P[nm], v => { P[nm] = v; rng(false); draw(); })]); });
    rng(true); first = false; draw();
  }
  function rng(reset) {
    const D = PMF[key]; if (D.fix) D.fix(P); ps.forEach(([nm, s]) => s.set(P[nm]));
    const [s0, s1] = sup();
    sl.range(s0, s1); sh.range(s0, s1);
    if (reset) { lo = first && o.lo != null ? o.lo : s0; hi = first && o.hi != null ? o.hi : Math.round(s0 + (s1 - s0) / 3); }
    lo = clamp(lo, s0, s1); hi = clamp(hi, s0, s1); sl.set(lo); sh.set(hi);
  }
  function draw() {
    const D = PMF[key], [s0, s1] = sup(), ks = [];
    for (let k = s0; k <= s1; k++) ks.push(k);
    const pv = ks.map(k => D.pm(k, P)), mx = Math.max(...pv), mu = D.mu(P), v = D.v(P), sd = Math.sqrt(v);
    const isN = o.ov === 'norm' && ovOn && sd > 0, isP = o.ov === 'poi' && ovOn && key === 'bin';
    let ym = mx * 1.18; if (isN) ym = Math.max(ym, 1.05 * phi(0) / sd); ym = Math.min(ym, 1.05) || 1;
    svg.textContent = '';
    const Pn = panel(svg, [0.9, 0.55, 8.8, 5.6], [s0 - 0.8, s1 + 0.8, 0, ym], { title: 'P(X = k)', sx: Math.max(1, nice(s1 - s0 + 1.6)) });
    const L = Math.min(lo, hi), U = Math.max(lo, hi);
    let tot = 0;
    if (isN) { fillArea(Pn, x => phi((x - mu) / sd) / sd, L - 0.5, U + 0.5, 'fill:var(--or);fill-opacity:.2', 200); }
    ks.forEach((k, i) => {
      const on = k >= L && k <= U; if (on) tot += pv[i];
      st(E('rect', { x: Pn.X(k - 0.35), y: Pn.Y(pv[i]), width: Pn.X(k + 0.35) - Pn.X(k - 0.35), height: Math.max(0, Pn.Y(0) - Pn.Y(pv[i])) }, Pn.g), `fill:var(--blue);fill-opacity:${on ? 0.8 : 0.22}`);
    });
    if (isN) line(Pn, x => phi((x - mu) / sd) / sd, s0 - 0.8, s1 + 0.8, 'stroke:var(--or);stroke-width:.06', 300);
    let poiSum = 0;
    if (isP) { const lam = P.n * P.p; ks.forEach(k => { const q = Math.exp(-lam + k * Math.log(Math.max(lam, 1e-300)) - lfact(k)); if (k >= L && k <= U) poiSum += q; dot(Pn, k, q, '--or'); }); }
    tex(mF, D.tex(P));
    big.textContent = (L === U ? `P(X = ${L})` : `P(${L} ≤ X ≤ ${U})`) + ' = ' + N4(tot);
    n1.textContent = `E[X] = ${N4(mu)},  Var(X) = ${N4(v)},  SD = ${N4(sd)}`;
    if (isN) { const ap = Phi((U + 0.5 - mu) / sd) - Phi((L - 0.5 - mu) / sd); n2.textContent = `Normal N(${N4(mu)}, ${N4(v)}) over [${N4(L - 0.5)}, ${N4(U + 0.5)}) gives ${N4(ap)}; error ${N4(ap - tot)}.`; }
    else if (isP) n2.textContent = `Poisson(np = ${N4(P.n * P.p)}) gives ${N4(poiSum)} for the same range. Raise n with np fixed and the dots sit on the bars.`;
    else n2.textContent = `Highlighted bars add up to the answer: F(${U}) − F(${L - 1}).`;
  }
  setup();
};

// ---------- transform: Y = g(X), preimage areas and the output density ----------
const XIN = {
  u01: { tx: R`X\sim U(0,1)`, f: x => x > 0 && x < 1 ? 1 : 0, F: x => clamp(x, 0, 1), R: [-0.25, 1.25], s: [0, 1] },
  u11: { tx: R`X\sim U(-1,1)`, f: x => x > -1 && x < 1 ? 0.5 : 0, F: x => clamp((x + 1) / 2, 0, 1), R: [-1.4, 1.4], s: [-1, 1] },
  u12: { tx: R`X\sim U(-1,2)`, f: x => x > -1 && x < 2 ? 1 / 3 : 0, F: x => clamp((x + 1) / 3, 0, 1), R: [-1.5, 2.5], s: [-1, 2] },
  n01: { tx: R`X\sim N(0,1)`, f: phi, F: Phi, R: [-3.6, 3.6], s: [-8, 8] },
  e1: { tx: R`X\sim \text{Exp}(1)`, f: x => x > 0 ? Math.exp(-x) : 0, F: x => x > 0 ? 1 - Math.exp(-x) : 0, R: [-0.4, 5], s: [0, 30] }
};
const GM = {
  lin: { g: x => 2 * x + 1, tx: 'Y=2X+1', nm: '2X+1' },
  dec: { g: x => 3 - 2 * x, tx: 'Y=3-2X', nm: '3−2X' },
  sq: { g: x => x * x, tx: 'Y=X^2', nm: 'X²' },
  abs: { g: Math.abs, tx: 'Y=|X|', nm: '|X|' },
  ex: { g: Math.exp, tx: 'Y=e^X', nm: 'eˣ' },
  nlog: { g: x => x > 0 ? -Math.log(x) : NaN, tx: R`Y=-\ln X`, nm: '−ln X' },
  sqrt: { g: x => x >= 0 ? Math.sqrt(x) : NaN, tx: R`Y=\sqrt X`, nm: '√X' },
  relu: { g: x => Math.max(x, 0), tx: R`Y=\max(X,0)`, nm: 'ReLU', flat: [[-Infinity, 0, 0]] },
  clip: { g: x => clamp(x, -1, 1), tx: R`Y=\min(\max(X,-1),1)`, nm: 'Clip', flat: [[-Infinity, -1, -1], [1, Infinity, 1]] },
  pit: { tx: R`Y=F_X(X)`, nm: 'F(X)' }
};
VIZ.transform = (host, o = {}) => {
  let xk = o.x || 'u01', gk = o.g || 'lin', y0 = o.y, cache = null;
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const svg = mksvg(wrap, 11.4, 'Transformation: map, input density and output density');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const sy = slider(side, 'threshold y', 0, 1, 0.01, 0, v => { y0 = v; draw(); });
  if (o.gs) presets(side, o.gs.map(k => [GM[k].nm, k]), k => { gk = k; y0 = null; build(); });
  if (o.xs) presets(side, o.xs.map(k => [XIN[k].tx.replace(R`X\sim `, '').replace(R`\text{Exp}`, 'Exp'), k]), k => { xk = k; y0 = null; build(); });
  const gfun = () => gk === 'pit' ? XIN[xk].F : GM[gk].g;
  function build() {
    const X = XIN[xk], M = GM[gk], g = gfun();
    const d0 = Math.max(X.s[0], -8), d1 = Math.min(X.s[1], 14), N = 8000, cont = [], cells = [], atoms = new Map();
    for (let i = 0; i < N; i++) {
      const xa = d0 + (d1 - d0) * i / N, xb = d0 + (d1 - d0) * (i + 1) / N, m = X.F(xb) - X.F(xa);
      if (m <= 0) continue;
      const xm = (xa + xb) / 2, fl = (M.flat || []).find(q => xm > q[0] && xm < q[1]);
      if (fl) atoms.set(fl[2], (atoms.get(fl[2]) || 0) + m); else { const yv = g(xm), ga = g(xa), gb = g(xb); if (isFinite(yv)) cont.push([yv, m]); if (isFinite(ga) && isFinite(gb)) cells.push([Math.min(ga, gb), Math.max(ga, gb), m]); }
    }
    cont.sort((p, q) => p[0] - q[0]);
    const ys = cont.map(p => p[0]), cum = []; let s = 0; cont.forEach(p => { s += p[1]; cum.push(s); });
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 600; i++) { const x = X.R[0] + (X.R[1] - X.R[0]) * i / 600; if (X.f(x) > 0) { const v = g(x); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } }
    atoms.forEach((m, yv) => { lo = Math.min(lo, yv); hi = Math.max(hi, yv); });
    hi = Math.min(hi, gk === 'ex' ? 8 : 6); lo = Math.max(lo, -6);
    const pad = 0.08 * (hi - lo || 1);
    const yR = o.yR || [lo - pad, hi + pad];
    const hm = cont.map((p, i) => cum[i] - p[1] / 2);
    const Fc = y => { let a = 0, b = ys.length; while (a < b) { const mid = (a + b) >> 1; if (ys[mid] <= y) a = mid + 1; else b = mid; } if (!a) return 0; if (a === ys.length) return cum[a - 1]; const t = ys[a] > ys[a - 1] ? (y - ys[a - 1]) / (ys[a] - ys[a - 1]) : 0; return hm[a - 1] + t * (hm[a] - hm[a - 1]); };
    cache = { yR, Fc, cells, atoms: [...atoms.entries()] };
    const step = Math.max(0.01, Math.round((yR[1] - yR[0]) / 200 * 100) / 100);
    sy.inp.step = step; sy.range(T4(yR[0]), T4(yR[1]));
    if (y0 == null) y0 = o.y != null && gk === (o.g || 'lin') && xk === (o.x || 'u01') ? o.y : Math.round((yR[0] + 0.55 * (yR[1] - yR[0])) * 100) / 100;
    sy.set(y0); y0 = +sy.inp.value;
    draw();
  }
  function draw() {
    const X = XIN[xk], M = GM[gk], g = gfun(), { yR, Fc, cells, atoms } = cache;
    svg.textContent = '';
    const [x0, x1] = X.R, FY = y => cells.reduce((s, [ca, cb, m]) => s + (cb <= y ? m : ca >= y ? 0 : m * (y - ca) / (cb - ca)), 0) + atoms.reduce((s, q) => s + (q[0] <= y ? q[1] : 0), 0);
    const PA = panel(svg, [0.9, 0.55, 8.8, 3.1], [x0, x1, yR[0], yR[1]], { title: 'the map y = g(x)' });
    let mfx = 0; for (let i = 0; i <= 400; i++) { const v = X.f(x0 + (x1 - x0) * i / 400); if (isFinite(v)) mfx = Math.max(mfx, v); }
    const PB2 = panel(svg, [0.9, 4.65, 8.8, 2.6], [x0, x1, 0, mfx * 1.2 || 1], { title: 'input density f_X: shaded where g(x) ≤ y' });
    const h = (yR[1] - yR[0]) / 120, fy = y => Math.max(0, (Fc(y + h) - Fc(y - h)) / (2 * h));
    let mfy = 0; for (let i = 0; i <= 240; i++) { const v = fy(yR[0] + (yR[1] - yR[0]) * i / 240); mfy = Math.max(mfy, v); }
    let ymC = Math.min(mfy * 1.15, 3); if (atoms.length) ymC = Math.max(ymC, 0.6); if (!(ymC > 0)) ymC = 1;
    const PC = panel(svg, [0.9, 8.2, 8.8, 2.6], [yR[0], yR[1], 0, ymC], { title: 'output density f_Y: shaded where Y ≤ y' });
    // runs where g(x) <= y0
    const n = 800, runs = []; let st0 = null;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, v = g(x), ok = isFinite(v) && v <= y0 + 1e-12;
      if (ok && st0 === null) st0 = x;
      if ((!ok || i === n) && st0 !== null) { runs.push([st0, ok ? x : x - (x1 - x0) / n]); st0 = null; }
    }
    runs.forEach(([ra, rb]) => {
      st(E('line', { x1: PA.X(ra), y1: PA.Y(yR[0]), x2: PA.X(rb), y2: PA.Y(yR[0]) }, PA.g), 'stroke:var(--blue);stroke-width:.2;stroke-linecap:round');
      fillArea(PB2, X.f, ra, rb, 'fill:var(--blue);fill-opacity:.32', 200);
    });
    line(PA, g, x0, x1, 'stroke:var(--ink);stroke-width:.07', 600);
    dashed(PA, x0, y0, x1, y0);
    line(PB2, X.f, x0, x1, 'stroke:var(--blue);stroke-width:.07', 600);
    fillArea(PC, fy, yR[0], y0, 'fill:var(--blue);fill-opacity:.32', 240);
    line(PC, fy, yR[0], yR[1], 'stroke:var(--pu);stroke-width:.07', 480);
    dashed(PC, y0, 0, y0, ymC);
    atoms.forEach(([ya, ma]) => {
      st(E('line', { x1: PC.X(ya), y1: PC.Y(0), x2: PC.X(ya), y2: PC.Y(ymC * 0.8) }, PC.g), `stroke:var(--red);stroke-width:.12;opacity:${ya <= y0 ? 1 : 0.4}`);
      dot(PC, ya, ymC * 0.8, '--red');
      E('text', { x: PC.X(ya) + 0.18, y: PC.Y(ymC * 0.8) + 0.12 }, PC.g).textContent = 'atom ' + N4(ma);
    });
    // regular preimages of y0
    const roots = [], dg = x => (g(x + 1e-6) - g(x - 1e-6)) / 2e-6;
    const N2 = 3000; let prev = null, px = null;
    for (let i = 0; i <= N2; i++) {
      const x = x0 + (x1 - x0) * i / N2, v = g(x) - y0;
      if (!isFinite(v)) { prev = null; continue; }
      if (prev !== null && ((prev < 0 && v >= 0) || (prev > 0 && v <= 0))) {
        let a = px, b = x; for (let k = 0; k < 50; k++) { const mid = (a + b) / 2, w = g(mid) - y0; if ((prev < 0) === (w < 0)) a = mid; else b = mid; }
        const r = (a + b) / 2, d = dg(r); if (Math.abs(d) > 1e-6 && X.f(r) > 0 && !roots.some(q => Math.abs(q[0] - r) < 1e-4)) roots.push([r, d]);
      }
      prev = v; px = x;
    }
    tex(mF, R`${M.tx},\quad ${X.tx}`);
    big.textContent = `P(Y ≤ ${N4(y0)}) = ${N4(FY(y0))}`;
    n1.textContent = 'Same number as the shaded input area: the event {Y ≤ y} is the event {g(X) ≤ y}.';
    let s = 0; const parts = roots.map(([r, d]) => { const c = X.f(r) / Math.abs(d); s += c; return `x = ${N4(r)}: f_X/|g′| = ${N4(X.f(r))}/${N4(Math.abs(d))} = ${N4(c)}`; });
    n2.textContent = (roots.length ? `Regular preimages of y: ${parts.join(';  ')}. Sum f_Y(y) = ${N4(s)}.` : 'No supported regular preimage of this y: f_Y(y) = 0 here (or y is an atom or critical value).') + (atoms.length ? ' Red spikes are atoms created by flat pieces of g.' : '');
  }
  build();
};

// ---------- invcdf: inverse-CDF sampling ----------
const IC = {
  sq: { nm: 'F = x²', F: x => clamp(x, 0, 1) ** 2, Q: u => Math.sqrt(u), f: x => x > 0 && x < 1 ? 2 * x : 0, R: [-0.2, 1.2], tx: R`F(x)=x^2\ \Rightarrow\ Q(u)=\sqrt u` },
  exp: { nm: 'Exponential', F: x => x > 0 ? 1 - Math.exp(-x) : 0, Q: u => -Math.log(1 - u), f: x => x > 0 ? Math.exp(-x) : 0, R: [-0.3, 5], tx: R`F(x)=1-e^{-x}\ \Rightarrow\ Q(u)=-\ln(1-u)` },
  logi: { nm: 'Logistic', F: x => 1 / (1 + Math.exp(-x)), Q: u => Math.log(u / (1 - u)), f: x => { const e = Math.exp(-Math.abs(x)); return e / (1 + e) ** 2; }, R: [-6, 6], tx: R`F(x)=\frac{1}{1+e^{-x}}\ \Rightarrow\ Q(u)=\ln\frac{u}{1-u}` },
  tab: { nm: 'Table', disc: [[1, 0.2], [2, 0.5], [4, 0.3]], R: [-0.5, 5], tx: R`P(X=1)=0.2,\ P(X=2)=0.5,\ P(X=4)=0.3` },
  gap: { nm: 'Flat stretch', F: x => x <= 0 ? 0 : x < 1 ? 0.5 * x : x < 2 ? 0.5 : x < 3 ? 0.5 + 0.5 * (x - 2) : 1, Q: u => u <= 0.5 ? 2 * u : 2 + 2 * (u - 0.5),
    f: x => (x > 0 && x < 1) || (x > 2 && x < 3) ? 0.5 : 0, R: [-0.5, 3.5], tx: R`F=0.5\ \text{on } [1,2]:\ Q(u)=\inf\{x: F(x)\ge u\}` }
};
VIZ.invcdf = (host, o = {}) => {
  let key = o.fn || 'exp', u = o.u == null ? 0.6 : o.u, data = [];
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const svg = mksvg(wrap, 10.2, 'Inverse CDF: a uniform height is mapped to a sample');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  const su = slider(side, 'u', 0.01, 0.99, 0.01, u, v => { u = v; draw(); });
  const D = () => IC[key];
  const Fx = x => { const d = D(); return d.disc ? d.disc.reduce((s, q) => s + (q[0] <= x + 1e-12 ? q[1] : 0), 0) : d.F(x); };
  const Qu = w => { const d = D(); if (d.disc) { let c = 0; for (const q of d.disc) { c += q[1]; if (c >= w - 1e-12) return q[0]; } return d.disc[d.disc.length - 1][0]; } return d.Q(w); };
  presets(side, [['Draw 1', 1], ['Draw 100', 100], ['Draw 1000', 1000], ['Reset', 0]], k => {
    if (!k) data = []; else { let w = 0; for (let i = 0; i < k; i++) { w = Math.random(); data.push(Qu(w)); } if (k === 1) { u = Math.min(0.99, Math.max(0.01, Math.round(w * 100) / 100)); su.set(u); } }
    draw();
  });
  if (o.fns) presets(side, o.fns.map(k => [IC[k].nm, k]), k => { key = k; data = []; draw(); });
  function draw() {
    const d = D(), [x0, x1] = d.R; svg.textContent = '';
    const PA = panel(svg, [0.9, 0.55, 8.8, 4.3], [x0, x1, 0, 1], { title: 'CDF F(x): go across at height u, then down', sy: 0.25 });
    if (d.disc) {
      let c = 0, xs = [x0].concat(d.disc.map(q => q[0]), [x1]);
      for (let i = 0; i + 1 < xs.length; i++) { if (i > 0) c += d.disc[i - 1][1]; st(E('line', { x1: PA.X(xs[i]), y1: PA.Y(c), x2: PA.X(xs[i + 1]), y2: PA.Y(c) }, PA.g), 'stroke:var(--pu);stroke-width:.07'); }
      c = 0; d.disc.forEach(q => { dot(PA, q[0], c, '--pu', true); c += q[1]; dot(PA, q[0], c, '--pu'); });
    } else line(PA, d.F, x0, x1, 'stroke:var(--pu);stroke-width:.07', 500);
    const q = Qu(u);
    dashed(PA, x0, u, q, u); dashed(PA, q, u, q, 0); dot(PA, q, u, '--or');
    // histogram
    let ym, bins = [];
    if (d.disc) { bins = d.disc.map(p => [p[0], data.filter(v => v === p[0]).length / (data.length || 1)]); ym = 0.75; }
    else {
      const nb = 24, w = (x1 - x0) / nb; bins = Array.from({ length: nb }, (_, i) => [x0 + (i + 0.5) * w, 0]);
      data.forEach(v => { const i = Math.floor((v - x0) / w); if (i >= 0 && i < nb) bins[i][1]++; });
      bins.forEach(b => { b[1] = data.length ? b[1] / (data.length * w) : 0; });
      let mf = 0; for (let i = 0; i <= 300; i++) mf = Math.max(mf, d.f(x0 + (x1 - x0) * i / 300)); ym = Math.max(mf, ...bins.map(b => b[1])) * 1.15 || 1;
    }
    const PB = panel(svg, [0.9, 6.0, 8.8, 3.3], [x0, x1, 0, ym], { title: d.disc ? 'share of samples (bars) vs true P (dots)' : 'histogram of samples vs density f(x)' });
    if (d.disc) { bins.forEach(([v, h]) => st(E('rect', { x: PB.X(v - 0.2), y: PB.Y(h), width: PB.X(v + 0.2) - PB.X(v - 0.2), height: Math.max(0, PB.Y(0) - PB.Y(h)) }, PB.g), 'fill:var(--blue);fill-opacity:.6')); d.disc.forEach(p => dot(PB, p[0], p[1], '--or')); }
    else { const w = (x1 - x0) / bins.length; bins.forEach(([c, h]) => st(E('rect', { x: PB.X(c - w / 2), y: PB.Y(h), width: PB.X(c + w / 2) - PB.X(c - w / 2), height: Math.max(0, PB.Y(0) - PB.Y(h)) }, PB.g), 'fill:var(--blue);fill-opacity:.45;stroke:var(--paper);stroke-width:.02')); line(PB, d.f, x0, x1, 'stroke:var(--or);stroke-width:.07', 400); }
    tex(mF, d.tx);
    big.textContent = `u = ${N4(u)}  →  x = Q(u) = ${N4(q)}`;
    n1.textContent = `Check: F(${N4(q)}) = ${N4(Fx(q))} ≥ u` + (d.disc || key === 'gap' ? ', and Q(u) is the first x where F reaches u.' : ', equal to u for a continuous strictly increasing F.');
    n2.textContent = `${data.length} samples drawn from U(0,1) heights. More samples make the histogram match the target.`;
  }
  draw();
};

// ---------- clt: law of large numbers and central limit theorem ----------
const BASE = {
  exp: { nm: 'Exponential(1)', d: () => -Math.log(1 - Math.random()), mu: 1, sd: 1 },
  unif: { nm: 'Uniform(0,1)', d: () => Math.random(), mu: 0.5, sd: Math.sqrt(1 / 12) },
  bern: { nm: 'Bernoulli(0.2)', d: () => Math.random() < 0.2 ? 1 : 0, mu: 0.2, sd: 0.4 },
  die: { nm: 'Fair die', d: () => 1 + Math.floor(6 * Math.random()), mu: 3.5, sd: Math.sqrt(35 / 12) },
  cau: { nm: 'Cauchy', d: () => Math.tan(Math.PI * (Math.random() - 0.5)), mu: NaN, sd: NaN }
};
VIZ.clt = (host, o = {}) => {
  let key = o.base || 'exp', n = o.n || 5, mode = o.mode || 'clt', data = [], run = [];
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const svg = mksvg(wrap, 7.2, mode === 'clt' ? 'Histogram of standardized sample means' : 'Running average of draws');
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), n1 = H('p', '', '', side), n2 = H('p', '', '', side);
  if (mode === 'clt') {
    slider(side, 'n per mean', 1, 100, 1, n, v => { n = v; data = []; draw(); });
    presets(side, [['Draw 1000 means', 1], ['Reset', 0]], k => { if (!k) data = []; else { const B = BASE[key]; for (let i = 0; i < 1000; i++) { let s = 0; for (let j = 0; j < n; j++) s += B.d(); data.push(s / n); } } draw(); });
  } else presets(side, [['New run of 2000 draws', 1]], () => { newRun(); draw(); });
  presets(side, Object.keys(BASE).map(k => [BASE[k].nm, k]), k => { key = k; data = []; if (mode !== 'clt') newRun(); draw(); });
  function newRun() { const B = BASE[key]; run = []; let s = 0; for (let i = 1; i <= 2000; i++) { s += B.d(); run.push(s / i); } }
  function draw() {
    const B = BASE[key]; svg.textContent = '';
    if (mode === 'clt') {
      const cau = isNaN(B.mu), R0 = cau ? -10 : -4, R1 = -R0, nb = 40, w = (R1 - R0) / nb, bins = new Array(nb).fill(0);
      const zs = data.map(m => cau ? m : (m - B.mu) / (B.sd / Math.sqrt(n)));
      zs.forEach(z => { const i = Math.floor((z - R0) / w); if (i >= 0 && i < nb) bins[i]++; });
      const hs = bins.map(c => data.length ? c / (data.length * w) : 0), ref = cau ? (x => 1 / (Math.PI * (1 + x * x))) : phi;
      const ym = Math.max(0.45, ...hs) * 1.12;
      const P = panel(svg, [0.9, 0.55, 8.8, 5.6], [R0, R1, 0, ym], { title: cau ? 'raw sample means (no standardizing possible)' : 'standardized means Z = (X̄ − μ)/(σ/√n)' });
      hs.forEach((h, i) => st(E('rect', { x: P.X(R0 + i * w), y: P.Y(h), width: P.X(R0 + (i + 1) * w) - P.X(R0 + i * w), height: Math.max(0, P.Y(0) - P.Y(h)) }, P.g), 'fill:var(--blue);fill-opacity:.45;stroke:var(--paper);stroke-width:.02'));
      line(P, ref, R0, R1, 'stroke:var(--or);stroke-width:.07', 300);
      tex(mF, cau ? R`\bar X_n \sim \text{Cauchy for every } n` : R`Z=\frac{\bar X_n-${T4(B.mu)}}{${T4(B.sd)}/\sqrt{${n}}}\ \approx N(0,1)`);
      big.textContent = `${B.nm}, n = ${n}: ${data.length} means drawn`;
      const inside = zs.filter(z => Math.abs(z) <= 1.96).length;
      n1.textContent = data.length ? (cau ? `Share of means in [−1.96, 1.96]: ${N4(inside / zs.length)}. It does not grow with n: averaging Cauchy draws does not help.` : `Share of Z in [−1.96, 1.96]: ${N4(inside / zs.length)} (normal: 0.95).`) : 'Press “Draw 1000 means”.';
      n2.textContent = cau ? 'Orange: the Cauchy density. The mean does not exist, so neither the LLN nor the CLT applies.' : 'Orange: the N(0,1) density. Raise n and the histogram settles onto it, whatever the starting shape.';
    } else {
      if (!run.length) newRun();
      const cau = isNaN(B.mu), lo = cau ? -5 : B.mu - 2.5 * B.sd, hi = cau ? 5 : B.mu + 2.5 * B.sd;
      const P = panel(svg, [0.9, 0.55, 8.8, 5.6], [0, run.length, lo, hi], { title: 'running average after k draws' });
      if (!cau) dashed(P, 0, B.mu, run.length, B.mu);
      st(E('path', { d: dpath(P, run.map((v, i) => [i + 1, v])), fill: 'none' }, P.g), 'stroke:var(--blue);stroke-width:.05');
      tex(mF, R`\bar X_k=\frac{X_1+\cdots+X_k}{k}`);
      big.textContent = `${B.nm}: average after 2000 draws = ${N4(run[run.length - 1])}`;
      n1.textContent = cau ? 'No mean exists: the running average keeps jumping, however long you wait.' : `True mean μ = ${N4(B.mu)} (dashed). The wiggles shrink like σ/√k.`;
      n2.textContent = 'Press “New run” a few times: every run settles at the same level when the mean exists.';
    }
  }
  draw();
};
}
