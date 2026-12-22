// Interactive figures for the research paper workbook.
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

// AdamW and Muon-hybrid test losses for initialization seeds 10 to 39, from python3 lab.py torch 30.
const RUNS = [[.181,.256],[.492,.441],[.29,.351],[.361,.423],[.294,.354],[.843,.852],[.282,.303],[.239,.296],[.59,.509],[.804,.656],[.494,.373],[.277,.27],[.584,.486],[.234,.277],[.262,.3],[.231,.265],[.499,.517],[.224,.27],[.558,.56],[.404,.37],[.321,.283],[.197,.251],[.372,.321],[.326,.277],[.296,.321],[.553,.436],[.292,.291],[.393,.409],[.252,.315],[.398,.521]];
const DIFFS = RUNS.map(([a, b]) => b - a);
const mean = v => v.reduce((s, x) => s + x, 0) / v.length;
const sd = v => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); };
const T = { 2: 12.706, 3: 4.303, 4: 3.182, 5: 2.776, 6: 2.571, 7: 2.447, 8: 2.365, 9: 2.306, 10: 2.262, 11: 2.228, 12: 2.201, 13: 2.179, 14: 2.16, 15: 2.145, 16: 2.131, 17: 2.12, 18: 2.11, 19: 2.101, 20: 2.093, 21: 2.086, 22: 2.08, 23: 2.074, 24: 2.069, 25: 2.064, 26: 2.06, 27: 2.056, 28: 2.052, 29: 2.048, 30: 2.045 };

VIZ.seeds = (host, o = {}) => {
  const box = panel(host);
  const n = slider(box, 'Seeds you ran', 2, 30, 1, o.n || 3, draw);
  const svg = plot(box, 620, 190, 'Paired differences by seed with their mean and 95% interval');
  const out = result(box), note = H('p', '', '', box);
  const X = v => 310 + v * 1300;
  function draw() {
    svg.replaceChildren();
    const k = n.valueAsNumber, d = DIFFS.slice(0, k), m = mean(d), half = T[k] * sd(d) / Math.sqrt(k);
    [-0.2, -0.1, 0, 0.1, 0.2].forEach(v => { line(svg, X(v), 34, X(v), 140, v ? 'var(--gl)' : 'var(--axis)', v ? 1 : 2); text(svg, X(v), 158, v ? signed(v, 1) : '0'); });
    text(svg, 20, 22, '← Muon hybrid lower', 'start'); text(svg, 600, 22, 'AdamW lower →', 'end');
    text(svg, 310, 180, 'Muon hybrid loss minus AdamW loss');
    d.forEach((v, i) => dot(svg, X(v), 58 + (i % 4) * 11, 5, BLUE, `Seed ${10 + i}: AdamW ${RUNS[i][0]}, Muon hybrid ${RUNS[i][1]}, difference ${signed(v, 3)}`));
    const lo = Math.max(20, X(m - half)), hi = Math.min(600, X(m + half));
    line(svg, lo, 122, hi, 122, ORANGE, 3); dot(svg, X(m), 122, 7, ORANGE, 'Mean difference ' + signed(m));
    out.textContent = `n = ${k} · mean difference ${signed(m)} · 95% interval ${signed(m - half, 3)} to ${signed(m + half, 3)}` + (hi === 600 ? ' (runs off the chart)' : '');
    note.textContent = m - half > 0 || m + half < 0 ? 'At this exact stopping point the interval misses zero. Add one more seed and watch what happens: stopping here would be a mistake.' : 'Blue dots are seeds, the orange bar is the mean and its interval. The interval includes zero, so the data do not settle which is lower.';
  }
  draw();
};

VIZ.claim = host => {
  const box = panel(host);
  const task = select(box, 'Tasks tested', ['One small task', 'Three related tasks', 'Many varied tasks and sizes'], draw);
  const seeds = select(box, 'Repeat runs', ['One run each', 'Three paired seeds', 'Thirty paired seeds'], draw);
  const tune = select(box, 'Tuning', ['Only the new method was tuned', 'Equal tuning effort for both'], draw);
  const test = select(box, 'Final score from', ['The set used for tuning', 'An untouched test set'], draw);
  const zero = select(box, '95% interval for the gap', ['Includes zero', 'Excludes zero'], draw);
  const out = result(box), why = H('p', '', '', box);
  function draw() {
    const s = [task, seeds, tune, test, zero].map(x => x.selectedIndex);
    let claim, reason;
    if (!s[3]) [claim, reason] = ['“This is a development result. No final claim yet.”', 'The scores already guided your choices, so they flatter whatever you picked.'];
    else if (!s[2]) [claim, reason] = ['“A tuned B beat an untuned A.”', 'The gap may come from the tuning effort and not from the method.'];
    else if (!s[1]) [claim, reason] = ['“In one run of each, B scored better.”', 'One run cannot separate the method from the luck of its seed. An interval needs repeats.'];
    else if (!s[4]) [claim, reason] = ['“We did not detect a reliable difference. The interval shows which gaps remain possible.”', 'Report the interval. Not detecting a gap is different from showing the methods are equal.'];
    else [claim, reason] = [['“On this task, with these settings and budget, B had lower mean error.”', '“Across these three related tasks, B had lower mean error at this budget.”', '“B had lower mean error across the task family and size range we tested.”'][s[0]], ['One task supports a claim about that task only.', 'Name all three tasks and show each one, not only the average.', 'This is the widest claim here, and it still stops at the range you tested.'][s[0]]];
    out.textContent = 'Strongest honest claim: ' + claim; why.textContent = reason;
  }
  draw();
};

VIZ.bestof = host => {
  const max = { 1: 0, 2: .564, 3: .846, 4: 1.029, 5: 1.163, 6: 1.267, 7: 1.352, 8: 1.424, 9: 1.485, 10: 1.539, 15: 1.736, 20: 1.867, 50: 2.249 };
  const box = panel(host), keys = Object.keys(max).map(Number).sort((a, b) => a - b);
  const a = slider(box, 'Settings tried for A', 0, keys.length - 1, 1, 0, draw, v => keys[v]);
  const b = slider(box, 'Settings tried for B', 0, keys.length - 1, 1, 11, draw, v => keys[v]);
  const noise = slider(box, 'Noise per run (points)', 0.2, 3, 0.1, 1, draw);
  const svg = plot(box, 620, 130, 'Expected best score for two equally good methods');
  const out = result(box);
  function draw() {
    svg.replaceChildren();
    const s = noise.valueAsNumber, na = keys[a.value], nb = keys[b.value], A = 70 + s * max[na], B = 70 + s * max[nb];
    const X = v => 110 + (v - 68) * 48;
    [68, 70, 72, 74, 76, 78].forEach(v => { line(svg, X(v), 14, X(v), 92, 'var(--gl)'); text(svg, X(v), 112, String(v)); });
    line(svg, X(70), 14, X(70), 92, 'var(--axis)', 2, '4 4');
    text(svg, 96, 38, 'Method A', 'end', true); text(svg, 96, 74, 'Method B', 'end', true);
    dot(svg, X(A), 34, 8, BLUE, 'A best: ' + A.toFixed(2)); dot(svg, X(B), 70, 8, ORANGE, 'B best: ' + B.toFixed(2));
    out.textContent = `Both methods truly score 70. Best of ${na} for A: ${A.toFixed(2)} on average. Best of ${nb} for B: ${B.toFixed(2)}. Fake gap: ${signed(B - A, 2)} points.`;
  }
  draw();
};

VIZ.power = host => {
  const box = panel(host);
  const effect = slider(box, 'Gap you care about', 0.01, 0.1, 0.005, 0.03, draw);
  const spread = slider(box, 'SD of paired gaps', 0.01, 0.15, 0.001, 0.066, draw);
  const level = select(box, 'Chance to detect it', ['80%', '90%'], draw);
  const out = result(box), note = H('p', '', '', box);
  function draw() {
    const z = 1.96 + (level.selectedIndex ? 1.2816 : 0.8416), r = spread.valueAsNumber / effect.valueAsNumber;
    const n = Math.ceil((z * r) ** 2 - 1e-9);
    out.textContent = `Gap ${effect.valueAsNumber.toFixed(3)}, SD ${spread.valueAsNumber.toFixed(3)} → about ${n} paired seeds (${2 * n} training runs)`;
    note.textContent = n < 6 ? 'The formula uses a normal approximation, which is too optimistic for tiny samples. Add a few more pairs.' : 'Halve the gap and the number of seeds becomes four times larger.';
  }
  draw();
};

VIZ.bootstrap = host => {
  const box = panel(host);
  const size = select(box, 'Original sample', ['All 30 paired gaps', 'Only the first 3 gaps'], reset);
  const row = H('div', 'pre', '', box);
  const add = (name, k) => { const b = H('button', 'ghost', '', row); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => { for (let i = 0; i < k; i++) means.push(mean(pool.map(() => pool[Math.floor(Math.random() * pool.length)]))); draw(); }); };
  const svg = plot(box, 620, 200, 'Histogram of bootstrap means'), out = result(box);
  let means = [], pool = DIFFS;
  add('Resample once', 1); add('Resample 1,000 times', 1000);
  const clear = H('button', 'ghost', 'Start again', row); clear.type = 'button'; clear.addEventListener('click', reset);
  function reset() { means = []; pool = size.selectedIndex ? DIFFS.slice(0, 3) : DIFFS; draw(); }
  function draw() {
    svg.replaceChildren();
    const lo = -0.09, w = 0.0045, bins = Array(40).fill(0), X = v => 30 + (v - lo) / 0.18 * 560;
    means.forEach(m => { const i = Math.floor((m - lo) / w); if (i >= 0 && i < 40) bins[i]++; });
    const top = Math.max(1, ...bins);
    bins.forEach((c, i) => { if (c) { const r = E('rect', { x: X(lo + i * w) + 1, y: 160 - 135 * c / top, width: 12, height: 135 * c / top, rx: 2 }, svg); r.style.fill = BLUE; E('title', {}, r).textContent = `${c} means near ${signed(lo + (i + .5) * w, 3)}`; } });
    line(svg, 30, 160, 590, 160, 'var(--axis)'); line(svg, X(0), 16, X(0), 160, 'var(--axis)', 1, '4 4');
    [-0.08, -0.04, 0, 0.04, 0.08].forEach(v => text(svg, X(v), 180, v ? signed(v, 2) : '0'));
    const s = means.slice().sort((a, b) => a - b);
    out.textContent = !s.length ? 'Press a button. Each press draws a new sample of the same size, with repeats allowed, and records its mean.' : s.length < 200 ? `${s.length} resampled means. Latest: ${signed(means[means.length - 1])}` : `${s.length} resampled means · middle 95%: ${signed(s[Math.floor(.025 * s.length)], 3)} to ${signed(s[Math.ceil(.975 * s.length) - 1], 3)}`;
  }
  draw();
};

VIZ.spectrum = host => {
  const box = panel(host);
  const k = slider(box, 'Iterations', 0, 6, 1, 0, draw);
  const kind = select(box, 'Polynomial', ['Cubic: 1.5s − 0.5s³ (exact limit 1)', 'Muon’s quintic (fast, approximate)'], draw);
  const svg = plot(box, 620, 190, 'Singular values after each iteration'), out = result(box);
  function draw() {
    svg.replaceChildren();
    const f = kind.selectedIndex ? s => 3.4445 * s - 4.775 * s ** 3 + 2.0315 * s ** 5 : s => 1.5 * s - 0.5 * s ** 3;
    const Y = v => 150 - 100 * v;
    [0, 0.5, 1].forEach(v => { line(svg, 60, Y(v), 590, Y(v), v === 1 ? 'var(--axis)' : 'var(--gl)', v === 1 ? 2 : 1); text(svg, 50, Y(v) + 4, String(v), 'end'); });
    const vals = [0.9, 0.6, 0.2, 0.05].map(s => { for (let i = 0; i < k.valueAsNumber; i++) s = f(s); return s; });
    vals.forEach((v, i) => {
      const x = 130 + i * 125, r = E('rect', { x: x - 12, y: Y(v), width: 24, height: 100 * v, rx: 4 }, svg); r.style.fill = BLUE;
      text(svg, x, Y(v) - 7, v.toFixed(3), 'middle', true); text(svg, x, 170, 'started ' + [0.9, 0.6, 0.2, 0.05][i]);
    });
    out.textContent = `After ${k.value} step${k.value === '1' ? '' : 's'}: largest ÷ smallest singular value = ${(Math.max(...vals) / Math.min(...vals)).toFixed(2)}`;
  }
  draw();
};

VIZ.budget = host => {
  const box = panel(host);
  const steps = slider(box, 'Steps B needs (% of A)', 40, 120, 1, 75, draw);
  const cost = slider(box, 'Time per step of B (% of A)', 80, 200, 1, 140, draw);
  const out = result(box), note = H('p', '', '', box);
  function draw() {
    const s = steps.valueAsNumber / 100, c = cost.valueAsNumber / 100, t = s * c;
    const say = (v, what) => v < 0.995 ? `B wins on ${what} (${(1 / v).toFixed(2)}× speedup)` : v > 1.005 ? `A wins on ${what} (B needs ${v.toFixed(2)}×)` : `They tie on ${what}`;
    out.textContent = say(s, 'steps') + ' · ' + say(t, 'wall time');
    note.textContent = `Wall time ratio = ${s.toFixed(2)} × ${c.toFixed(2)} = ${t.toFixed(3)}. ` + ((s < 0.995) !== (t < 0.995) ? 'The winner changes with the budget, so the paper must name the budget.' : 'Here both budgets agree. That is not guaranteed.');
  }
  draw();
};

VIZ.abstract = host => {
  const box = panel(host), fields = [
    ['1 Context', 'Muon-style optimizers are reported to train networks in fewer steps than AdamW.'],
    ['2 Gap', 'Small comparisons often use few seeds, so it is unclear how stable such rankings are.'],
    ['3 What you did', 'We compare AdamW with a Muon hybrid on a 33-parameter regression network, with equal tuning effort and 80 updates per run.'],
    ['4 What you found', 'With 3 seeds AdamW had the lower mean test error; with 30 seeds the mean paired difference was 0.0004 (95% interval −0.024 to 0.025).'],
    ['5 What it means', 'On this task, three seeds were too few to rank the optimizers. We release all run records.']];
  const areas = fields.map(([name, value]) => {
    const l = H('label', '', '<b></b>', box); l.firstChild.textContent = name; l.style.cssText = 'display:block;margin:10px 0';
    const t = H('textarea', '', '', l); t.rows = 2; t.value = value;
    t.style.cssText = 'display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);resize:vertical';
    t.addEventListener('input', draw); return t;
  });
  const out = H('p', '', '', box), count = result(box);
  function draw() {
    const s = areas.map(t => t.value.trim()).filter(Boolean).join(' ');
    out.textContent = s;
    const found = areas[3].value, words = s ? s.split(/\s+/).length : 0;
    count.textContent = `${words} words · ${s.length} of arXiv’s 1,920 characters` + (s.length > 1920 ? ' · too long' : '') + (/\d/.test(found) ? '' : ' · the finding has no number yet');
  }
  draw();
};
}
