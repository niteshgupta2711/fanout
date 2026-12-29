// Shared kit (the same file in every workbook): interactive figures, sorting games,
// question generators with fresh numbers, and a way to add blocks to existing lessons.
{
const VIZ = window.VIZ = window.VIZ || {};
const K = window.K = {
  BLUE: 'light-dark(#1b4cad,#6f96f0)', ORANGE: 'light-dark(#c25a0e,#e0823a)', PURPLE: 'light-dark(#6a3dbd,#a98bf0)',
  GREEN: 'light-dark(#15734a,#4fb98a)', MUTED: 'var(--muted)', SOFT: 'var(--line)'
};
const NS = 'http://www.w3.org/2000/svg';
const S = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const H = (n, c, h, p) => { const e = document.createElement(n); if (c) e.className = c; if (h) e.innerHTML = h; if (p) p.appendChild(e); return e; };
const math = el => {
  if (window.renderMathInElement) try { window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], ignoredClasses: ['nomath'], throwOnError: false }); } catch (e) { /* leave as text */ }
};

/* ---------- number and matrix text ---------- */
const round = (x, d = 2) => { const v = Math.round((x + Number.EPSILON * Math.sign(x)) * 10 ** d) / 10 ** d; return v === 0 ? 0 : v; };
K.round = round;
K.fmt = (x, d = 2) => (isFinite(x) ? round(x, d).toLocaleString('en-US', { maximumFractionDigits: d }).replace('-', '−') : '∞');
K.n = (x, d = 2) => String(round(x, d));                                             // for formulas
K.p = (x, d = 2) => (round(x, d) < 0 ? '(' + K.n(x, d) + ')' : K.n(x, d));           // brackets around negatives
K.s = (x, d = 2) => (round(x, d) < 0 ? ' - ' + K.n(-x, d) : ' + ' + K.n(x, d));      // signed term
K.mat = (m, d = 2) => '\\begin{bmatrix} ' + m.map(r => r.map(v => (typeof v === 'number' ? K.n(v, d) : v)).join(' & ')).join(' \\\\ ') + ' \\end{bmatrix}';
K.col = (v, d = 2) => K.mat(v.map(x => [x]), d);
K.row = (v, d = 2) => '[' + v.map(x => K.n(x, d)).join(',\\ ') + ']';
K.dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
K.mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((t, x, k) => t + x * B[k][j], 0)));
K.det2 = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
K.ang = v => '\\langle ' + v.map(x => (typeof x === 'number' ? K.n(x) : x)).join(', ') + '\\rangle';
K.sum = v => v.reduce((a, b) => a + b, 0);
K.softmax = (z, T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), t = K.sum(e); return e.map(v => v / t); };

/* ---------- figures ---------- */
K.fig = (name, o) => {
  VIZ[name] = (host, opts = {}) => {
    host.classList.add('one');
    const box = H('div', 'vzr', '', host), v = {};
    const row = label => { const r = H('label', 'krow', '<span><span>' + label + '</span> <b></b></span>', box); return r; };
    (o.s || []).forEach(([id, label, min, max, step, start, show]) => {
      const r = row(label), inp = H('input', '', '', r);
      Object.assign(inp, { type: 'range', min, max, step, value: opts[id] ?? start });
      const say = () => { v[id] = inp.valueAsNumber; r.querySelector('b').textContent = show ? show(v[id]) : K.fmt(v[id], 3); };
      inp.addEventListener('input', () => { say(); draw(); }); say();
    });
    (o.pick || []).forEach(([id, label, list, start]) => {
      const r = row(label), sel = H('select', '', list.map((t, i) => '<option value="' + i + '">' + t + '</option>').join(''), r);
      sel.value = opts[id] ?? start ?? 0; v[id] = +sel.value;
      sel.addEventListener('change', () => { v[id] = +sel.value; draw(); });
    });
    const svg = o.h ? S('svg', { viewBox: '0 0 ' + (o.w || 620) + ' ' + o.h, role: 'img', 'aria-label': o.label || name, class: 'kplot' }, box) : null;
    const tab = H('div', 'ktab', '', box);
    const out = H('p', 'big', '', box); out.setAttribute('aria-live', 'polite');
    const why = H('p', 'kwhy', '', box);
    if (o.b) { const bt = H('div', 'bt', '', box); o.b.forEach(([label, act]) => { const b = H('button', 'ghost', label, bt); b.type = 'button'; b.addEventListener('click', () => { act(v); draw(); }); }); }
    if (o.init) o.init(v);
    const g = pen(svg, o, tab);
    function draw() {
      if (svg) svg.replaceChildren();
      tab.innerHTML = '';
      const r = o.draw(v, g), a = Array.isArray(r) ? r : [r];
      out.innerHTML = a[0] || ''; why.innerHTML = a[1] || '';
    }
    draw();
  };
};
function pen(svg, o, tab) {
  const w = o.w || 620, h = o.h || 0, g = { w, h, X: x => x, Y: y => y };
  const css = (e, s) => { e.style.cssText = s; return e; };
  g.px = {
    line: (x1, y1, x2, y2, c = K.SOFT, t = 1, dash) => css(S('line', { x1, y1, x2, y2 }, svg), 'stroke:' + c + ';stroke-width:' + t + (dash ? ';stroke-dasharray:' + dash : '')),
    dot: (x, y, r, c, tip) => { const e = css(S('circle', { cx: x, cy: y, r }, svg), 'fill:' + c + ';stroke:var(--paper);stroke-width:2'); if (tip) S('title', {}, e).textContent = tip; return e; },
    rect: (x, y, a, b, c, tip, op) => { const e = css(S('rect', { x, y, width: Math.max(0, a), height: Math.max(0, b), rx: Math.min(4, a / 4, b / 4) }, svg), 'fill:' + c + (op != null ? ';fill-opacity:' + op : '')); if (tip) S('title', {}, e).textContent = tip; return e; },
    text: (x, y, s, a = 'middle', strong, size = 13) => { const e = css(S('text', { x, y, 'text-anchor': a }, svg), 'font:' + (strong ? 700 : 400) + ' ' + size + 'px var(--sans);fill:var(' + (strong ? '--ink' : '--muted') + ')'); e.textContent = s; return e; },
    arrow: (x1, y1, x2, y2, c, t = 2.5) => {
      const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = Math.min(10, L * 0.6);
      g.px.line(x1, y1, x2 - ux * k * 0.7, y2 - uy * k * 0.7, c, t);
      css(S('path', { d: 'M' + x2 + ' ' + y2 + 'L' + (x2 - ux * k - uy * k * 0.45) + ' ' + (y2 - uy * k + ux * k * 0.45) + 'L' + (x2 - ux * k + uy * k * 0.45) + ' ' + (y2 - uy * k - ux * k * 0.45) + 'Z' }, svg), 'fill:' + c);
    }
  };
  // axes({x:[from,to], y:[from,to], xt:[ticks], yt:[ticks], xl, yl}) then use data units below.
  g.axes = a => {
    const [l, r, t, b] = a.pad || [46, 16, 24, 34], [x0, x1] = a.x, [y0, y1] = a.y;
    g.X = x => l + (w - l - r) * (x - x0) / (x1 - x0); g.Y = y => h - b - (h - t - b) * (y - y0) / (y1 - y0); g.lim = a;
    (a.yt || []).forEach(y => { g.px.line(l, g.Y(y), w - r, g.Y(y), 'var(--gl)'); g.px.text(l - 6, g.Y(y) + 4, K.fmt(y, 3), 'end'); });
    (a.xt || []).forEach(x => g.px.text(g.X(x), h - b + 17, K.fmt(x, 3)));
    if (y0 <= 0 && y1 >= 0) g.px.line(l, g.Y(0), w - r, g.Y(0), 'var(--axis)');
    if (x0 <= 0 && x1 >= 0 && a.zero !== false) g.px.line(g.X(0), t, g.X(0), h - b, 'var(--axis)');
    if (a.xl) g.px.text((l + w - r) / 2, h - 3, a.xl);
    if (a.yl) g.px.text(l, t - 9, a.yl, 'start');
  };
  const clamp = y => Math.max(-50, Math.min(h + 50, y));
  g.path = (pts, c = K.BLUE, t = 2.5, dash) => { const d = pts.filter(p => isFinite(p[1])).map((p, i) => (i ? 'L' : 'M') + g.X(p[0]).toFixed(1) + ' ' + clamp(g.Y(p[1])).toFixed(1)).join(''); return css(S('path', { d: d || 'M0 0' }, svg), 'fill:none;stroke:' + c + ';stroke-width:' + t + (dash ? ';stroke-dasharray:' + dash : '')); };
  g.curve = (f, c, t, dash, from, to) => { const [a, b] = [from ?? g.lim.x[0], to ?? g.lim.x[1]], p = []; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; p.push([x, f(x)]); } return g.path(p, c, t, dash); };
  g.area = (f, from, to, c, op = 0.25) => { let d = 'M' + g.X(from) + ' ' + g.Y(0); for (let i = 0; i <= 80; i++) { const x = from + (to - from) * i / 80; d += 'L' + g.X(x).toFixed(1) + ' ' + clamp(g.Y(f(x))).toFixed(1); } return css(S('path', { d: d + 'L' + g.X(to) + ' ' + g.Y(0) + 'Z' }, svg), 'fill:' + c + ';fill-opacity:' + op); };
  g.line = (x1, y1, x2, y2, c, t, dash) => g.px.line(g.X(x1), g.Y(y1), g.X(x2), g.Y(y2), c, t, dash);
  g.arrow = (x1, y1, x2, y2, c, t) => g.px.arrow(g.X(x1), g.Y(y1), g.X(x2), g.Y(y2), c, t);
  g.dot = (x, y, c = K.BLUE, r = 6, tip) => g.px.dot(g.X(x), g.Y(y), r, c, tip);
  g.text = (x, y, s, a, strong) => g.px.text(g.X(x), g.Y(y), s, a, strong);
  g.bar = (x, y, c = K.BLUE, wd = 0.7, tip, base = 0) => { const a = g.X(x - wd / 2), b = g.X(x + wd / 2), t = Math.min(g.Y(y), g.Y(base)), k = Math.abs(g.Y(y) - g.Y(base)); return g.px.rect(a, t, b - a, k, c, tip || K.fmt(y, 4)); };
  g.legend = (items, y = 14, x = 60) => { items.forEach(([s, c]) => { g.px.dot(x, y - 4, 5, c); g.px.text(x + 10, y, s, 'start'); x += 34 + s.length * 6.6; }); };
  // rows of numbers as coloured cells; at x,y in pixels
  g.cells = (m, x, y, size, o2 = {}) => m.forEach((r, i) => r.forEach((q, j) => {
    const max = o2.max || 1, op = o2.op ? o2.op(q, i, j) : Math.min(1, Math.abs(q) / max) * 0.4 + 0.06;
    g.px.rect(x + j * size, y + i * size, size - 3, size - 3, o2.color ? o2.color(q, i, j) : q < 0 ? K.ORANGE : K.BLUE, null, op);
    if (o2.show !== false) g.px.text(x + j * size + size / 2 - 1.5, y + i * size + size / 2 + 3, o2.text ? o2.text(q, i, j) : K.fmt(q, o2.d ?? 2), 'middle', true, o2.fs || 12);
  }));
  g.table = (head, rows) => { tab.innerHTML += '<table class="t"><thead><tr>' + head.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>'; };
  return g;
}

/* ---------- figures used by several workbooks ---------- */
const HI = 0.5, LO = 0.1;
K.fig('k_matmul', { h: 170, label: 'One entry of a matrix product', pick: [['i', 'Row of A', ['row 1', 'row 2']], ['j', 'Column of B', ['column 1', 'column 2']]],
  draw(v, g) {
    const A = [[1, 2, 0], [3, -1, 2]], B = [[2, 1], [0, 4], [5, -2]], C = K.mul(A, B);
    g.px.text(88, 30, 'A (2×3)', 'middle', true); g.cells(A, 20, 42, 46, { color: () => K.ORANGE, op: (q, i) => (i === v.i ? HI : LO) });
    g.px.text(185, 92, '×', 'middle', true, 20);
    g.px.text(256, 12, 'B (3×2)', 'middle', true); g.cells(B, 210, 20, 46, { color: () => K.BLUE, op: (q, i, j) => (j === v.j ? HI : LO) });
    g.px.text(330, 92, '=', 'middle', true, 20);
    g.px.text(402, 30, 'C (2×2)', 'middle', true); g.cells(C, 356, 42, 46, { color: () => K.GREEN, op: (q, i, j) => (i === v.i && j === v.j ? HI : LO) });
    return ['Entry (' + (v.i + 1) + ', ' + (v.j + 1) + ') = ' + A[v.i].map((a, k) => K.fmt(a) + '·' + (B[k][v.j] < 0 ? '(' + K.fmt(B[k][v.j]) + ')' : B[k][v.j])).join(' + ') + ' = ' + K.fmt(C[v.i][v.j]),
      'One row of A meets one column of B. Multiply the pairs, then add. The two 3s in the middle must match; the outer 2 and 2 give the size of the answer.'];
  } });
K.fig('k_dot', { h: 260, w: 420, label: 'Two arrows and their dot product', s: [['t', 'Angle between them', 0, 180, 5, 60, x => x + '°'], ['b', 'Length of the blue arrow', 0.5, 3, 0.5, 2]],
  draw(v, g) {
    g.axes({ x: [-3.4, 3.4], y: [-0.5, 3.4], pad: [10, 10, 10, 10] });
    const r = v.t * Math.PI / 180, x = v.b * Math.cos(r), y = v.b * Math.sin(r), d = 3 * x;
    g.line(x, y, x, 0, K.MUTED, 1.5, '5 4'); g.line(0, 0, x, 0, d < 0 ? K.ORANGE : K.GREEN, 8);
    g.arrow(0, 0, 3, 0, K.ORANGE, 3); g.arrow(0, 0, x, y, K.BLUE, 3);
    return ['a · b = 3 × ' + K.fmt(v.b) + ' × cos ' + v.t + '° = ' + K.fmt(d), d > 0.01 ? 'Positive: the blue arrow leans the same way as the orange one. The thick bar is its shadow on the orange line.' : d < -0.01 ? 'Negative: the shadow falls behind the start, so the arrows point against each other.' : 'Zero: no shadow at all. The arrows are perpendicular.'];
  } });
K.fig('k_gd', { h: 280, label: 'Gradient descent on a parabola', s: [['lr', 'Learning rate', 0.05, 1.1, 0.05, 0.2], ['n', 'Steps taken', 0, 12, 1, 4]],
  draw(v, g) {
    g.axes({ x: [-5.4, 5.4], y: [0, 28], xt: [-4, -2, 0, 2, 4], yt: [0, 10, 20], xl: 'weight w', yl: 'loss = w²' });
    g.curve(x => x * x, K.SOFT, 3);
    const p = [4]; for (let i = 0; i < v.n; i++) p.push(p[i] - v.lr * 2 * p[i]);
    g.path(p.map(w => [w, w * w]), K.ORANGE, 1.5, '4 3'); p.forEach((w, i) => { if (Math.abs(w) < 5.4) g.dot(w, w * w, i === p.length - 1 ? K.BLUE : K.ORANGE, i === p.length - 1 ? 8 : 4, 'step ' + i + ': w = ' + K.fmt(w)); });
    const f = 1 - 2 * v.lr, w = p[p.length - 1];
    return ['After ' + v.n + ' steps: w = ' + K.fmt(w, 3) + ', loss = ' + K.fmt(w * w, 3), 'Each step multiplies w by 1 − 2 × ' + K.fmt(v.lr) + ' = ' + K.fmt(f) + '. ' + (Math.abs(f) > 1 ? 'That is bigger than 1 in size, so the weight runs away.' : Math.abs(f) === 1 ? 'Size exactly 1: it bounces for ever.' : f < 0 ? 'Negative: it jumps across the valley each time, but still settles.' : 'Between 0 and 1: it slides down one side.')];
  } });
K.fig('k_fit', { h: 300, label: 'A line, its misses and their squares', s: [['m', 'Slope', -1, 3, 0.1, 0.2], ['c', 'Intercept', -2, 5, 0.1, 3]], pick: [['q', 'Show', ['the misses', 'the squares of the misses']]],
  draw(v, g) {
    const P = [[1, 2], [2, 3], [3, 5], [4, 6]];
    g.axes({ x: [0, 5.2], y: [-1, 8], xt: [1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8] });
    const k = (g.Y(0) - g.Y(1)) / (g.X(1) - g.X(0));
    P.forEach(([x, y]) => { const e = y - v.m * x - v.c; if (v.q) g.px.rect(g.X(x), Math.min(g.Y(y), g.Y(y - e)), Math.abs(e) * (g.X(1) - g.X(0)) * k, Math.abs(g.Y(e) - g.Y(0)), K.ORANGE, null, 0.25); g.line(x, y, x, y - e, K.ORANGE, 2.5); });
    g.curve(x => v.m * x + v.c, K.BLUE, 3); P.forEach(([x, y]) => g.dot(x, y, K.GREEN, 7, '(' + x + ', ' + y + ')'));
    const E = P.map(([x, y]) => y - v.m * x - v.c), s = K.sum(E.map(e => e * e));
    return ['Sum of squared misses = ' + K.fmt(s, 2), s < 0.21 ? 'You found it. The best line is y = 1.4x + 0.5 with a total of 0.2. No other line does better.' : 'Misses: ' + E.map(e => K.fmt(e, 1)).join(', ') + '. Move both sliders to make the total as small as you can. The best possible is 0.2.'];
  } });
K.fig('k_proj', { h: 280, w: 480, label: 'Projecting an arrow onto a line', s: [['a', 'Angle of the line', 0, 90, 5, 25, x => x + '°'], ['c', 'Try a multiple c of the line direction', -1, 5, 0.1, 1]],
  draw(v, g) {
    g.axes({ x: [-1, 6], y: [-0.6, 4], pad: [10, 10, 10, 10] });
    const r = v.a * Math.PI / 180, u = [Math.cos(r), Math.sin(r)], b = [3, 3], best = K.dot(u, b), p = [v.c * u[0], v.c * u[1]], e = [b[0] - p[0], b[1] - p[1]];
    g.line(-u[0], -u[1], 7 * u[0], 7 * u[1], K.SOFT, 2); g.arrow(0, 0, 3, 3, K.BLUE, 3); g.arrow(0, 0, p[0], p[1], K.GREEN, 4);
    g.line(p[0], p[1], 3, 3, K.ORANGE, 2.5, '5 4'); g.dot(p[0], p[1], K.GREEN, 6); g.text(3.1, 3.2, 'b', 'start', true);
    const ok = Math.abs(v.c - best) < 0.051;
    return ['Distance left = ' + K.fmt(Math.hypot(...e), 2) + ' · miss · line = ' + K.fmt(K.dot(e, u), 2), ok ? 'This is the closest point. The orange miss meets the line at a right angle, so its dot product with the line is about 0.' : 'Slide c until the distance is smallest. Watch what happens to the angle, and to the dot product of the miss with the line.'];
  } });
K.fig('k_circle', { h: 300, w: 480, label: 'What a matrix does to the unit circle', s: [['a', 'Entry a', -2, 2, 0.25, 1.5], ['b', 'Entry b', -2, 2, 0.25, 1], ['c', 'Entry c', -2, 2, 0.25, 0], ['d', 'Entry d', -2, 2, 0.25, 1]],
  draw(v, g) {
    g.axes({ x: [-4.8, 4.8], y: [-3, 3], pad: [6, 6, 6, 6] });
    const T = t => [v.a * Math.cos(t) + v.b * Math.sin(t), v.c * Math.cos(t) + v.d * Math.sin(t)], c = [], e = [];
    for (let i = 0; i <= 120; i++) { const t = i * Math.PI / 60; c.push([Math.cos(t), Math.sin(t)]); e.push(T(t)); }
    g.path(c, K.MUTED, 1.5, '4 3'); g.path(e, K.BLUE, 3);
    const p = v.a * v.a + v.c * v.c, q = v.a * v.b + v.c * v.d, s = v.b * v.b + v.d * v.d, th = 0.5 * Math.atan2(2 * q, p - s), s1 = Math.hypot(...T(th)), s2 = Math.hypot(...T(th + Math.PI / 2));
    g.arrow(0, 0, ...T(th), K.ORANGE, 3); if (s2 > 0.05) g.arrow(0, 0, ...T(th + Math.PI / 2), K.GREEN, 3);
    return ['Stretches: σ₁ = ' + K.fmt(s1) + ', σ₂ = ' + K.fmt(s2), 'Matrix [' + K.fmt(v.a) + ' ' + K.fmt(v.b) + '; ' + K.fmt(v.c) + ' ' + K.fmt(v.d) + ']. The dashed circle becomes the blue ellipse. The longest and shortest half-widths are the singular values. Their product, ' + K.fmt(s1 * s2) + ', is the size of the determinant ' + K.fmt(v.a * v.d - v.b * v.c) + (s2 < 0.01 ? '. One stretch is 0: the plane is squashed onto a line.' : '.')];
  } });
K.fig('k_chain', { h: 210, label: 'Numbers forward, slopes backward', s: [['x', 'Input x', -2, 3, 0.5, 2], ['w', 'Weight w', -2, 2, 0.5, 1.5], ['y', 'Target y', -2, 4, 0.5, 1]], pick: [['k', 'Show', ['the forward pass', 'the backward pass']]],
  draw(v, g) {
    const p = v.w * v.x, e = p - v.y, L = e * e, N = [['w', v.w, 2 * e * v.x], ['p = w·x', p, 2 * e], ['e = p − y', e, 2 * e], ['L = e²', L, 1]];
    N.forEach(([t, f, b], i) => {
      const x = 14 + i * 152;
      g.px.rect(x, 62, 122, 66, v.k ? K.ORANGE : K.BLUE, null, 0.16); g.px.text(x + 61, 84, t, 'middle', true, 14); g.px.text(x + 61, 110, v.k ? 'dL = ' + K.fmt(b) : K.fmt(f), 'middle', true, 15);
      if (i < 3) { if (v.k) g.px.arrow(x + 150, 95, x + 124, 95, K.ORANGE); else g.px.arrow(x + 124, 95, x + 150, 95, K.BLUE); g.px.text(x + 137, 50, ['×' + K.fmt(v.x), '×1', '×' + K.fmt(2 * e)][i], 'middle', false, 12); }
    });
    g.px.text(305, 26, 'Local slope on each arrow', 'middle'); g.px.text(305, 160, v.k ? 'Read right to left: start with 1, multiply by each local slope' : 'Read left to right: compute each value once and keep it', 'middle');
    return v.k ? ['dL/dw = ' + K.fmt(2 * e) + ' × 1 × ' + K.fmt(v.x) + ' = ' + K.fmt(2 * e * v.x), 'Each box holds how fast the loss changes if that number moves. ' + (e === 0 ? 'The prediction is perfect, so every slope is 0.' : 2 * e * v.x > 0 ? 'Positive: making w smaller lowers the loss.' : v.x === 0 ? 'The input is 0, so w has no effect here.' : 'Negative: making w bigger lowers the loss.')] : ['Loss = ' + K.fmt(L), 'Now switch to the backward pass and see how the same picture is used in reverse.'];
  } });

/* ---------- sorting and ordering games ---------- */
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// items: [text, index of the right bin, why]
K.sort = (name, bins, items) => {
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr ksort', '', host);
    const start = () => {
      box.innerHTML = ''; let left = items.length, good = 0;
      const out = H('p', 'big', '0 of ' + items.length + ' sorted', null); out.setAttribute('aria-live', 'polite');
      mix(items).forEach(([t, bin, why]) => {
        const it = H('div', 'kitem', '<p>' + t + '</p>', box), bt = H('div', 'bt', '', it), fb = H('p', 'kwhy', '', it); let first = true;
        bins.forEach((b, i) => {
          const x = H('button', 'ghost', b, bt); x.type = 'button';
          x.addEventListener('click', () => {
            const ok = i === bin; if (first && ok) good++; first = false;
            it.classList.toggle('y', ok); it.classList.toggle('n', !ok);
            fb.innerHTML = (ok ? '<b>Right.</b> ' : '<b>Not this one.</b> Try again.') + (ok ? why || '' : ''); math(fb);
            if (ok) { bt.querySelectorAll('button').forEach(q => { q.disabled = true; }); left--; out.textContent = left ? items.length - left + ' of ' + items.length + ' sorted' : 'Done: ' + good + ' of ' + items.length + ' right at the first try'; again.hidden = left > 0; }
          });
        });
      });
      box.appendChild(out);
      const again = H('button', 'ghost', 'Mix and try again', box); again.type = 'button'; again.hidden = true;
      again.addEventListener('click', () => { start(); math(box); });
    };
    start();
  };
};
K.order = (name, steps) => {
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr ksort', '', host), list = H('ol', 'kord', '', box), bt = H('div', 'bt', '', box), out = H('p', 'big', '', box);
    out.setAttribute('aria-live', 'polite');
    let cur;
    const deal = () => { do cur = mix(steps.map((_, i) => i)); while (steps.length > 1 && cur.every((v, i) => v === i)); draw(); out.textContent = ''; };
    const draw = mark => {
      list.innerHTML = '';
      cur.forEach((s, i) => {
        const li = H('li', mark ? (s === i ? 'y' : 'n') : '', '<span>' + steps[s] + '</span>', list);
        [['↑', -1, 'Move up'], ['↓', 1, 'Move down']].forEach(([t, d, lab]) => {
          const b = H('button', 'ghost', t, li); b.type = 'button'; b.setAttribute('aria-label', lab); b.disabled = i + d < 0 || i + d >= cur.length;
          b.addEventListener('click', () => { [cur[i], cur[i + d]] = [cur[i + d], cur[i]]; draw(); out.textContent = ''; const n = list.children[i + d]; const q = n && n.querySelectorAll('button')[d < 0 ? 0 : 1]; if (q) q.focus(); });
        });
      });
      math(list);
    };
    const chk = H('button', '', 'Check the order', bt), re = H('button', 'ghost', 'Mix again', bt); chk.type = re.type = 'button';
    chk.addEventListener('click', () => { draw(true); const k = cur.filter((s, i) => s === i).length; out.textContent = k === steps.length ? 'All in the right order.' : k + ' of ' + steps.length + ' in the right place. Move the marked ones.'; });
    re.addEventListener('click', deal);
    deal();
  };
};

/* ---------- questions with fresh numbers ---------- */
const DRILLS = window.DRILLS = [];
K.rand = rnd => {
  const r = {
    u: rnd, i: (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick: a => a[Math.floor(rnd() * a.length)],
    nz: (a, b) => { let v; do v = r.i(a, b); while (!v); return v; },
    d: (a, b, d = 1) => round(a + rnd() * (b - a), d),
    vec: (n, a, b) => Array.from({ length: n }, () => r.i(a, b)), mat: (m, n, a, b) => Array.from({ length: m }, () => r.vec(n, a, b)),
    sh: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };
  return r;
};
// D('c2-l1', level, 'Title', r => ({ q, a, hint, sol, miss, l, o })); return null to draw new numbers.
window.D = (at, lv, title, make) => { DRILLS.push({ id: at + '-g' + DRILLS.filter(d => d.at === at).length, at, lv, title, make }); };
K.ask = (d, rnd = Math.random) => {
  let q = null;
  for (let i = 0; i < 600 && !q; i++) {
    q = d.make(K.rand(rnd));
    // Answers are marked to two decimals, so never ask for one that is nearly zero.
    if (q && q.a != null && [].concat(q.a).some(x => Math.abs(x) > 1e-9 && Math.abs(x) < 0.03)) q = null;
  }
  if (!q) throw new Error('no numbers found for ' + d.title);
  q.k = q.o ? 'choice' : Array.isArray(q.a) ? 'vec' : 'num';
  if (q.k !== 'choice') {
    const tidy = x => (Math.abs(x) < 1e-9 ? 0 : x); q.a = Array.isArray(q.a) ? q.a.map(tidy) : tidy(q.a);
    const a = [].concat(q.a), far = m => { const w = [].concat(m[0]); return w.length === a.length && w.every(isFinite) && w.some((x, i) => Math.abs(x - a[i]) > 0.013); };
    q.miss = (q.miss || []).filter(far);
  }
  return q;
};

/* ---------- additions to existing lessons ---------- */
// ADD('c1-l4', 'start' | 'end' | 'an' | 'rule' | 'ex' | 'trap' | 'last', ...blocks)
// 'end' = before the first check; a block name = right after that block; 'last' = after the checks.
window.ADD = (key, where, ...blocks) => {
  const [c, l] = [key.slice(0, key.indexOf('-')), key.slice(key.indexOf('-') + 1)];
  const ls = (window.COURSE || []).filter(x => x.id === c).flatMap(x => x.lessons).find(x => x.id === l);
  if (!ls) throw new Error('ADD: no lesson ' + key);
  let i = where === 'start' ? 0 : where === 'last' ? ls.b.length : ls.b.findIndex(b => b[0] === (where === 'end' ? 'ck' : where));
  if (i < 0) i = ls.b.findIndex(b => b[0] === 'ck'); else if (!['start', 'end', 'last'].includes(where)) i++;
  if (i < 0) i = ls.b.length;
  if (where !== 'last' && blocks.some(b => b[0] === 'ck')) throw new Error('ADD: put checks last, so that saved answers keep their place (' + key + ')');
  ls.b.splice(i, 0, ...blocks);
};
}
