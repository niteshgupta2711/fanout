// Interactive figures for the bonus lessons.
{
const { E, H } = VZ;
const BLUE = 'light-dark(#1b4cad,#6f96f0)', ORANGE = 'light-dark(#c25a0e,#e0823a)';

function panel(host) { host.classList.add('one'); return H('div', 'vzr', '', host); }
function slider(parent, name, min, max, step, value, update, show = v => v.toLocaleString('en-US')) {
  const row = H('label', '', '<span><span></span> <b></b></span>', parent);
  row.style.cssText = 'display:grid;grid-template-columns:minmax(120px,1fr) 2fr;gap:12px;align-items:center;margin:8px 0';
  row.firstChild.firstChild.textContent = name;
  const input = H('input', '', '', row), say = () => { row.firstChild.lastChild.textContent = show(input.valueAsNumber); };
  Object.assign(input, { type: 'range', min, max, step, value });
  input.addEventListener('input', () => { say(); update(); });
  say();
  return input;
}
function select(parent, name, options, update) {
  const row = H('label', '', '<span></span>', parent);
  row.style.cssText = 'display:grid;grid-template-columns:minmax(120px,1fr) 2fr;gap:12px;align-items:center;margin:8px 0';
  row.firstChild.textContent = name;
  const input = H('select', '', '', row);
  input.style.cssText = 'font:inherit;padding:6px;min-height:38px;max-width:100%';
  options.forEach(o => { H('option', '', '', input).textContent = o; });
  input.addEventListener('change', update);
  return input;
}
const result = box => { const p = H('p', 'big', '', box); p.setAttribute('aria-live', 'polite'); return p; };
const signed = (v, d = 4) => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(d);

function plot(box, w, h, label) {
  const svg = E('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label }, box);
  svg.style.cssText = 'display:block;width:100%;max-width:640px;height:auto;margin:10px auto;background:var(--paper);border:1px solid var(--line);border-radius:10px';
  return svg;
}
function text(svg, x, y, s, anchor = 'middle', strong) {
  const t = E('text', { x, y, 'text-anchor': anchor }, svg);
  t.style.cssText = `font:${strong ? 700 : 400} 13px var(--sans);fill:var(${strong ? '--ink' : '--muted'})`;
  t.textContent = s; return t;
}
function line(svg, x1, y1, x2, y2, color = 'var(--line)', width = 1, dash) {
  const l = E('line', { x1, y1, x2, y2 }, svg);
  l.style.cssText = `stroke:${color};stroke-width:${width};${dash ? 'stroke-dasharray:' + dash : ''}`; return l;
}
function dot(svg, x, y, r, color, tip) {
  const c = E('circle', { cx: x, cy: y, r }, svg);
  c.style.cssText = `fill:${color};stroke:var(--paper);stroke-width:2`;
  if (tip) E('title', {}, c).textContent = tip;
  return c;
}

function bar(svg, x, y, w, h, color, tip) {
  const r = E('rect', { x, y, width: Math.max(0, w), height: h, rx: 4 }, svg);
  r.style.fill = color; if (tip) E('title', {}, r).textContent = tip; return r;
}
function table(box, head) {
  const t = H('table', 't', '<thead><tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody></tbody>', box);
  return rows => { t.lastChild.innerHTML = rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join(''); };
}

const fmt = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d });
const sig = a => 1 / (1 + Math.exp(-a)), silu = a => a * sig(a);

VIZ.mask = host => {
  const Ls = [4, 8, 16, 32], box = panel(host);
  const pick = slider(box, 'Row length L', 0, 3, 1, 1, draw, i => Ls[i]), tok = slider(box, 'Token that reads', 0, 31, 1, 8, draw);
  const svg = plot(box, 620, 400, 'Which earlier tokens each token may read'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const L = Ls[pick.valueAsNumber], t = tok.valueAsNumber, c = 11, X = j => 130 + j * c, Y = i => 30 + i * c, start = Math.floor(t / L) * L; svg.replaceChildren();
    for (let i = 0; i < 32; i++) { const s = Math.floor(i / L) * L; const r = bar(svg, X(s), Y(i), (i - s + 1) * c - 1, c - 1, i === t ? ORANGE : BLUE, `token ${i} reads ${s} to ${i}`); r.setAttribute('rx', 1); r.style.fillOpacity = i === t ? 1 : .55; }
    [0, 8, 16, 24, 31].forEach(v => { text(svg, X(v) + c / 2, 22, v); text(svg, 122, Y(v) + c, v, 'end'); });
    text(svg, 306, 396, 'read (columns)'); text(svg, 60, 200, 'reads (rows)');
    out.textContent = `Token ${t} reads ${start === t ? 'only itself' : `tokens ${start} to ${t}`}: ${t - start + 1} in total`;
    why.textContent = `${32 / L} rows × ${L} tokens. Allowed pairs: ${32 / L} × ${L} × ${L + 1} ÷ 2 = ${32 / L * L * (L + 1) / 2}. Full squares of all rows: ${32 / L * L * L}.`;
  }
  draw();
};

VIZ.budget = host => {
  const box = panel(host), Ls = [512, 1024, 2048, 4096, 8192, 16384];
  const b = slider(box, 'Sequences per microbatch B', 1, 32, 1, 4, draw), l = slider(box, 'Sequence length L', 0, 5, 1, 2, draw, i => fmt(Ls[i])), a = slider(box, 'Accumulated microbatches A', 1, 16, 1, 2, draw), d = slider(box, 'Parallel workers D', 1, 16, 1, 1, draw);
  const fill = table(box, ['Quantity', 'Value', 'Depends on']), out = result(box);
  function draw() {
    const [B, L, A, D] = [b.valueAsNumber, Ls[l.valueAsNumber], a.valueAsNumber, d.valueAsNumber];
    fill([['Longest context of one token', fmt(L), 'L only'], ['Tokens in memory per worker', fmt(B * L), 'B × L'], ['Independent sequences per update', fmt(B * A * D), 'B × A × D'], ['Causal pairs per update', fmt(B * A * D * L * (L + 1) / 2), 'grows with L²']]);
    out.textContent = `Tokens per update: ${B} × ${fmt(L)} × ${A} × ${D} = ${fmt(B * L * A * D)}`;
  }
  draw();
};

VIZ.tradeoff = host => {
  const box = panel(host), s = slider(box, 'Batch size relative to the critical one', -4, 4, 0.5, 0, draw, v => fmt(2 ** v, 3) + '×'), svg = plot(box, 620, 230, 'Steps and examples needed against batch size'), out = result(box);
  function draw() {
    svg.replaceChildren(); const X = v => 60 + 510 * (v + 4) / 8, Y = v => 190 - 160 * Math.min(1, (v - 1) / 16);
    [1, 5, 9, 13, 17].forEach(v => { line(svg, 60, Y(v), 570, Y(v), 'var(--gl)'); text(svg, 52, Y(v) + 4, v + '×', 'end'); });
    [-4, -2, 0, 2, 4].forEach(v => text(svg, X(v), 212, fmt(2 ** v, 3) + '×'));
    const f = [v => 1 + 2 ** -v, v => 1 + 2 ** v];
    f.forEach((g, i) => { let p = null; for (let v = -4; v <= 4.001; v += .1) { const q = [X(v), Y(g(v))]; if (p) line(svg, ...p, ...q, [BLUE, ORANGE][i], 2); p = q; } });
    dot(svg, 210, 16, 5, BLUE); text(svg, 220, 20, 'Update steps', 'start'); dot(svg, 340, 16, 5, ORANGE); text(svg, 350, 20, 'Examples in total', 'start');
    const v = s.valueAsNumber; f.forEach((g, i) => dot(svg, X(v), Y(g(v)), 7, [BLUE, ORANGE][i]));
    out.textContent = `Steps: ${fmt(f[0](v))} × the minimum. Examples: ${fmt(f[1](v))} × the minimum.`;
  }
  draw();
};

VIZ.attcost = host => {
  const box = panel(host), s = slider(box, 'Sequence length', 9, 17, 1, 11, draw, v => fmt(2 ** v)), svg = plot(box, 620, 110, 'Share of attention scores in the calculation per token'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const L = 2 ** s.valueAsNumber, d = 4096, fixed = 2 * (4 * d * d + 3 * d * 11008), att = 4 * d * L / 2, share = att / (att + fixed); svg.replaceChildren();
    bar(svg, 30, 40, 560 * (1 - share) - 2, 30, BLUE); bar(svg, 30 + 560 * (1 - share), 40, 560 * share, 30, ORANGE);
    dot(svg, 40, 18, 5, BLUE); text(svg, 50, 22, 'Weight matrices: same for every length', 'start'); dot(svg, 350, 18, 5, ORANGE); text(svg, 360, 22, 'Attention scores: grow with L', 'start');
    text(svg, 310, 94, 'calculation per token in one layer');
    out.textContent = `Attention scores: ${fmt(100 * share, 1)}% of the calculation`;
    why.textContent = `Per token and layer: ${fmt(fixed / 1e6, 0)} million operations for the matrices, ${fmt(att / 1e6, 1)} million for the scores (width 4,096, feed-forward 11,008; on average L ÷ 2 readable positions).`;
  }
  draw();
};

VIZ.silu = host => {
  const box = panel(host), g = slider(box, 'Gate input a', -6, 6, 0.1, 1, draw, v => v.toFixed(1)), u = slider(box, 'Value branch', -3, 3, 0.1, 2, draw, v => v.toFixed(1)), svg = plot(box, 620, 250, 'SiLU and ReLU'), out = result(box), why = H('p', '', '', box);
  function draw() {
    svg.replaceChildren(); const X = v => 310 + 45 * v, Y = v => 200 - 28 * v;
    [0, 2, 4, 6].forEach(v => { line(svg, 40, Y(v), 580, Y(v), v ? 'var(--gl)' : 'var(--muted)'); text(svg, 34, Y(v) + 4, v, 'end'); }); [-6, -3, 0, 3, 6].forEach(v => text(svg, X(v), 238, v));
    line(svg, X(-6), Y(0), X(0), Y(0), ORANGE, 2, '5 4'); line(svg, X(0), Y(0), X(6), Y(6), ORANGE, 2, '5 4');
    let p = null; for (let v = -6; v <= 6.001; v += .1) { const q = [X(v), Y(silu(v))]; if (p) line(svg, ...p, ...q, BLUE, 2.5); p = q; }
    dot(svg, 60, 18, 5, BLUE); text(svg, 70, 22, 'SiLU', 'start'); dot(svg, 130, 18, 5, ORANGE); text(svg, 140, 22, 'ReLU (dashed)', 'start');
    const a = g.valueAsNumber, w = u.valueAsNumber; dot(svg, X(a), Y(silu(a)), 7, BLUE);
    out.textContent = `SiLU(${a.toFixed(1)}) = ${silu(a).toFixed(3)}; times ${w.toFixed(1)} = ${(silu(a) * w).toFixed(3)}`;
    why.textContent = `Sigmoid: ${sig(a).toFixed(3)}. ` + (a < 0 ? 'The gate is slightly negative, so it turns the sign of the value and shrinks it.' : 'The gate is positive. For large a it is almost a itself, so it can also amplify.');
  }
  draw();
};

VIZ.swiglu = host => {
  const box = panel(host), a = slider(box, 'Input x₁', -3, 3, 0.1, 1, draw, v => v.toFixed(1)), b = slider(box, 'Input x₂', -3, 3, 0.1, 2, draw, v => v.toFixed(1)), t = slider(box, 'Entry of W_up: row 1, column 3', 0, 1, 0.1, 1, draw, v => v.toFixed(1));
  const fill = table(box, ['', '1', '2', '3']), out = result(box);
  function draw() {
    const x = a.valueAsNumber, y = b.valueAsNumber, g = [x, -x, 2 * y], u = [2 * x, y, t.valueAsNumber * x], s = g.map(silu), p = s.map((v, i) => v * u[i]), f = v => v.map(z => (z + 0).toFixed(4).replace('-0.0000', '0.0000'));
    fill([['Gate input', ...f(g)], ['SiLU of it', ...f(s)], ['Value branch', ...f(u)], ['Product', ...f(p)]]);
    out.textContent = `Output: [${f([p[0] + p[2], p[1] + p[2]]).join(', ')}]`;
  }
  draw();
};

VIZ.width = host => {
  const ds = [512, 768, 1024, 2048, 4096], box = panel(host), d = slider(box, 'Model width d', 0, 4, 1, 1, draw, i => fmt(ds[i])), r = slider(box, 'Hidden width of the gated block, in multiples of d', 1, 5, 0.01, 2.67, draw, v => v.toFixed(2)), svg = plot(box, 620, 110, 'Parameters of both blocks'), out = result(box);
  function draw() {
    const D = ds[d.valueAsNumber], h = Math.round(D * r.valueAsNumber), plain = 8 * D * D, gated = 3 * D * h, max = 15 * D * D, X = v => 400 * v / max; svg.replaceChildren();
    [['Plain, width 4d', plain, BLUE], ['Gated', gated, ORANGE]].forEach(([n, v, c], i) => { text(svg, 140, 40 + i * 40, n, 'end'); bar(svg, 150, 24 + i * 40, X(v), 24, c); text(svg, 158 + X(v), 41 + i * 40, fmt(v / 1e6, 2) + ' M', 'start', true); });
    const q = 100 * (gated / plain - 1); out.textContent = `Hidden width ${fmt(h)}: ${Math.abs(q) < 0.5 ? 'about the same number of parameters' : `${fmt(Math.abs(q), 0)}% ${q > 0 ? 'more' : 'fewer'} parameters than the plain block`}`;
  }
  draw();
};

VIZ.trm = host => {
  const box = panel(host), n = slider(box, 'Work updates per round n', 1, 8, 1, 2, draw), T = slider(box, 'Rounds T', 1, 8, 1, 3, draw), s = slider(box, 'The one stored number (scale)', 0.1, 0.6, 0.05, 0.5, draw, v => v.toFixed(2));
  const svg = plot(box, 620, 240, 'States z and y after every call'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const N = n.valueAsNumber, R = T.valueAsNumber, k = s.valueAsNumber; let y = 0, z = 0; const zs = [0], ys = [0], ends = [];
    for (let r = 0; r < R; r++) { for (let i = 0; i < N; i++) { z = k * (z + y + 1); zs.push(z); ys.push(y); } y = k * (y + z); zs.push(z); ys.push(y); ends.push(zs.length - 1); }
    const m = zs.length - 1, top = Math.max(1, ...zs, ...ys), X = i => 50 + 530 * i / m, Y = v => 200 - 165 * v / top; svg.replaceChildren();
    [0, .5, 1].forEach(v => { line(svg, 50, Y(v * top), 580, Y(v * top), 'var(--gl)'); text(svg, 42, Y(v * top) + 4, fmt(v * top, 1), 'end'); });
    ends.forEach(e => line(svg, X(e), 30, X(e), 200, 'var(--line)', 1, '4 4'));
    [[zs, BLUE], [ys, ORANGE]].forEach(([v, c]) => { v.forEach((q, i) => { if (i) line(svg, X(i - 1), Y(v[i - 1]), X(i), Y(q), c, 2); }); if (m < 40) v.forEach((q, i) => dot(svg, X(i), Y(q), 4, c, q.toFixed(4))); });
    dot(svg, 60, 15, 5, BLUE); text(svg, 70, 19, 'z, working state', 'start'); dot(svg, 200, 15, 5, ORANGE); text(svg, 210, 19, 'y, answer state', 'start'); text(svg, 315, 226, 'calls (dashed: end of a round)');
    out.textContent = `y = ${y.toFixed(4)} after ${R} × (${N} + 1) = ${R * (N + 1)} calls. Stored numbers: 1`;
    why.textContent = k < 0.5 ? `With ${k.toFixed(2)} the states settle: y goes to ${(k * k / ((1 - k) ** 2 - k * k)).toFixed(3)}.` : k > 0.5 ? 'Above 0.5 the states grow faster and faster. Repeating is not automatically improving.' : 'At exactly 0.5 the states never settle: they keep growing by almost the same amount per round.';
  }
  draw();
};

VIZ.graph = host => {
  const box = panel(host), T = slider(box, 'Rounds T', 1, 6, 1, 3, draw), n = slider(box, 'Work updates n', 1, 8, 1, 6, draw), l = slider(box, 'Layers per call', 1, 4, 1, 2, draw), svg = plot(box, 620, 230, 'Which calls are recorded for backpropagation'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const R = T.valueAsNumber, N = n.valueAsNumber, K = l.valueAsNumber; svg.replaceChildren();
    for (let r = 0; r < R; r++) { text(svg, 84, 47 + r * 30, `round ${r + 1}`, 'end'); for (let i = 0; i <= N; i++) { const q = bar(svg, 96 + i * 54, 30 + r * 30, 48, 22, r === R - 1 ? ORANGE : BLUE); q.style.fillOpacity = r === R - 1 ? .9 : .3; text(svg, 120 + i * 54, 46 + r * 30, i < N ? 'z' : 'y', 'middle', true); } }
    dot(svg, 110, 14, 5, ORANGE); text(svg, 120, 18, 'recorded, gets gradients', 'start'); dot(svg, 330, 14, 5, BLUE); text(svg, 340, 18, 'only computed (no_grad)', 'start');
    out.textContent = `Depth in the forward pass: ${R} × ${N + 1} × ${K} = ${R * (N + 1) * K} layers; recorded: ${(N + 1) * K}`;
    why.textContent = `Recorded layers must keep their activations. That is ${fmt(100 / R, 0)}% of the memory of recording everything.`;
  }
  draw();
};

VIZ.flood = host => {
  const M = ['S#.......', '.#.#####.', '.#.#...#.', '.#.#.#.#.', '.#.#.#.#.', '.#.#.#.#.', '...#.#.#.', '####.#.#.', '.....#..G'], box = panel(host), k = slider(box, 'Passes of the same small rule', 0, 60, 1, 0, draw), svg = plot(box, 620, 300, 'Maze with the cells reached so far'), out = result(box);
  const dist = {}; let front = [[0, 0]]; dist['0,0'] = 0;
  while (front.length) { const next = []; for (const [r, c] of front) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = r + a, q = c + b, key = p + ',' + q; if (M[p] && M[p][q] && M[p][q] !== '#' && !(key in dist)) { dist[key] = dist[r + ',' + c] + 1; next.push([p, q]); } } front = next; }
  const goal = dist['8,8'];
  function draw() {
    const v = k.valueAsNumber; svg.replaceChildren();
    M.forEach((row, r) => [...row].forEach((ch, c) => { const d = dist[r + ',' + c], x = 165 + c * 32, y = 8 + r * 32, wall = ch === '#', q = bar(svg, x, y, 30, 30, wall ? 'var(--muted)' : d <= v ? BLUE : 'var(--line)', wall ? 'wall' : `distance ${d}`); q.style.fillOpacity = wall ? .9 : d <= v ? .75 : .7; if (ch === 'S' || ch === 'G') text(svg, x + 15, y + 20, ch, 'middle', true); }));
    out.textContent = v >= goal ? `The goal is reached. This maze needs ${goal} passes.` : `${v} passes: the goal has not been reached yet.`;
  }
  draw();
};
}
