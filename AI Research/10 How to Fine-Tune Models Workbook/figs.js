// Interactive figures for the fine-tuning workbook.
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

VIZ.softmax = host => {
  const box = panel(host);
  const a = slider(box, 'Score of “billing” (correct)', -3, 5, 0.1, 1, draw);
  const b = slider(box, 'Score of “delivery”', -3, 5, 0.1, 2, draw);
  const c = slider(box, 'Score of “account”', -3, 5, 0.1, 0, draw);
  const fill = table(box, ['Token', 'Score', 'Probability', 'Gradient (p − target)']), out = result(box);
  function draw() {
    const z = [a, b, c].map(s => s.valueAsNumber), e = z.map(Math.exp), t = e[0] + e[1] + e[2], p = e.map(v => v / t);
    fill(['billing', 'delivery', 'account'].map((n, i) => [n, z[i].toFixed(1), p[i].toFixed(3), signed(p[i] - (i ? 0 : 1), 3)]));
    out.textContent = `Loss = −ln(${p[0].toFixed(3)}) = ${(-Math.log(p[0])).toFixed(3)}`;
  }
  draw();
};

VIZ.diagnose = host => {
  const data = [
    ['Right answer, wrong format', 'Prompt and constrained output first', 'The model already knows the answer. Show the format, add examples, or force valid output with a schema.'],
    ['Outdated or private facts', 'Retrieval or a tool', 'Facts that change belong in the context, where you can update them in a minute.'],
    ['Confuses two categories despite a clear prompt', 'Check the label rule, then try fine-tuning', 'If people disagree on the label, training cannot fix it. If they agree, this is a good candidate.'],
    ['Tone or style drifts over long outputs', 'Fine-tuning', 'A consistent manner is hard to describe and easy to show with examples.'],
    ['Good, but too slow or too expensive', 'Distil into a smaller model', 'Use the large model’s reviewed answers to train a small one for this task.'],
    ['Fails at multi-step reasoning', 'Better prompt, larger model or tools; then training with checked solutions', 'A few hundred examples rarely add a new skill. They mostly shape skills that already exist.']];
  const box = panel(host), pick = select(box, 'What goes wrong?', data.map(d => d[0]), draw), out = result(box), why = H('p', '', '', box);
  function draw() { const d = data[pick.selectedIndex]; out.textContent = 'Try first: ' + d[1]; why.textContent = d[2]; }
  draw();
};

VIZ.slices = host => {
  const box = panel(host), names = ['Billing', 'Delivery', 'Account'], count = [50, 40, 10], before = [45, 32, 8];
  const now = [45, 40, 5].map((v, i) => slider(box, `${names[i]}: correct of ${count[i]}`, 0, count[i], 1, v, draw));
  const svg = plot(box, 620, 190, 'Accuracy per category before and after fine-tuning'), out = result(box), note = H('p', '', '', box);
  function draw() {
    svg.replaceChildren();
    const X = v => 110 + 440 * v;
    [0, .25, .5, .75, 1].forEach(v => { line(svg, X(v), 26, X(v), 156, 'var(--gl)'); text(svg, X(v), 176, Math.round(100 * v) + '%'); });
    dot(svg, 230, 13, 5, BLUE); text(svg, 240, 17, 'Original', 'start'); dot(svg, 330, 13, 5, ORANGE); text(svg, 340, 17, 'Fine-tuned', 'start');
    names.forEach((n, i) => {
      const y = 50 + i * 40, p = before[i] / count[i], q = now[i].valueAsNumber / count[i];
      text(svg, 100, y + 4, n, 'end', true); line(svg, X(p), y, X(q), y, 'var(--axis)', 2);
      dot(svg, X(p), y, 7, BLUE, `${n}, original: ${before[i]} of ${count[i]}`); dot(svg, X(q), y, 7, ORANGE, `${n}, fine-tuned: ${now[i].value} of ${count[i]}`);
    });
    const total = now.reduce((s, x) => s + x.valueAsNumber, 0), worse = names.filter((n, i) => now[i].valueAsNumber < before[i]);
    out.textContent = `Overall: 85 → ${total} of 100`;
    note.textContent = worse.length ? `Worse than before: ${worse.join(', ')}. The total does not show this.` : 'No category got worse.';
  }
  draw();
};

VIZ.rank = (host, o = {}) => {
  const box = panel(host), sizes = [4, 256, 768, 1024, 2048, 4096, 8192];
  const m = slider(box, 'Outputs m', 0, 6, 1, o.m ?? 5, draw, v => sizes[v].toLocaleString('en-US')), n = slider(box, 'Inputs n', 0, 6, 1, o.n ?? 5, draw, v => sizes[v].toLocaleString('en-US')), r = slider(box, 'Rank r', 1, 128, 1, o.r || 16, draw);
  const svg = plot(box, 620, 110, 'Trainable numbers: full matrix against LoRA'), out = result(box), note = H('p', '', '', box);
  function draw() {
    svg.replaceChildren();
    const M = sizes[m.value], N = sizes[n.value], R = r.valueAsNumber, full = M * N, lora = R * (M + N), top = Math.max(full, lora);
    text(svg, 110, 40, 'Full update', 'end', true); text(svg, 110, 80, 'LoRA update', 'end', true);
    bar(svg, 120, 26, 470 * full / top, 20, BLUE, full.toLocaleString('en') + ' numbers'); bar(svg, 120, 66, Math.max(2, 470 * lora / top), 20, ORANGE, lora.toLocaleString('en') + ' numbers');
    out.textContent = `${M} × ${N}: LoRA trains ${lora.toLocaleString('en')} of ${full.toLocaleString('en')} numbers (${(100 * lora / full).toFixed(2)}%)`;
    note.textContent = R > Math.min(M, N) ? `A ${M} × ${N} matrix cannot have a rank above ${Math.min(M, N)}, so this setting wastes numbers.` : lora >= full ? 'No saving here: the two factors together are as large as the matrix.' : `Break-even rank is mn/(m+n) = ${(full / (M + N)).toFixed(0)}.`;
  }
  draw();
};

const NF4 = [-1, -.6962, -.5251, -.3949, -.2844, -.1848, -.0911, 0, .0796, .1609, .2461, .3379, .4407, .5626, .723, 1];
VIZ.quant = host => {
  const box = panel(host), v = slider(box, 'Weight (block maximum is 1)', -1, 1, 0.01, 0.3, draw);
  const kind = select(box, 'Levels', ['NF4 (16 levels, dense near 0)', 'Evenly spaced, 16 levels', 'Evenly spaced, 4 levels (2-bit)'], draw);
  const svg = plot(box, 620, 120, 'Quantization levels on a number line'), out = result(box);
  function draw() {
    svg.replaceChildren();
    const k = kind.selectedIndex, levels = k ? Array.from({ length: k === 1 ? 16 : 4 }, (_, i) => -1 + 2 * i / (k === 1 ? 15 : 3)) : NF4;
    const X = x => 310 + 280 * x, w = v.valueAsNumber, q = levels.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a);
    line(svg, 20, 70, 600, 70, 'var(--axis)', 2);
    levels.forEach(l => { line(svg, X(l), 58, X(l), 82, BLUE, 3); });
    [-1, 0, 1].forEach(l => text(svg, X(l), 104, F(l)));
    line(svg, X(w), 40, X(q), 70, 'var(--muted)', 1, '3 3'); dot(svg, X(w), 34, 7, ORANGE, 'Original weight'); text(svg, X(w), 18, 'weight');
    out.textContent = `${F(w)} is stored as level ${levels.indexOf(q)} = ${F4(q)} · error ${signed(q - w, 4)}`;
  }
  draw();
};
const F = x => String(Math.round(x * 100) / 100).replace('-', '−');
const F4 = x => x.toFixed(4).replace('-', '−');

VIZ.memory = host => {
  const box = panel(host);
  const size = slider(box, 'Model size (billion parameters)', 1, 70, 1, 7, draw), how = select(box, 'Method', ['Full fine-tuning (bf16, 32-bit Adam)', 'LoRA on a bf16 base', 'QLoRA on a 4-bit base'], draw);
  how.selectedIndex = 1;
  const share = slider(box, 'Trainable share with LoRA (%)', 0.1, 3, 0.1, 0.5, draw), act = slider(box, 'Activations and overhead (GB, measure this)', 1, 40, 1, 4, draw);
  const svg = plot(box, 620, 150, 'Memory by part'), out = result(box), note = H('p', '', '', box);
  function draw() {
    svg.replaceChildren();
    const B = size.valueAsNumber, k = how.selectedIndex, weights = B * [2, 2, 4.127 / 8][k], state = k ? B * share.valueAsNumber / 100 * 16 : B * 10;
    const parts = [['Frozen or base weights', weights], ['Trainable state', state], ['Activations, overhead', act.valueAsNumber]], total = parts.reduce((s, p) => s + p[1], 0);
    parts[0][0] = k ? 'Base weights (frozen)' : 'Weights'; parts[1][0] = k ? 'Adapter + its state' : 'Gradients + Adam';
    parts.forEach(([n, g], i) => { const y = 20 + i * 42; text(svg, 190, y + 16, n, 'end', true); bar(svg, 200, y, Math.max(2, 330 * g / total), 22, BLUE, g.toFixed(1) + ' GB'); text(svg, 208 + Math.max(2, 330 * g / total), y + 16, g.toFixed(1) + ' GB', 'start'); });
    out.textContent = `Estimated total: ${total.toFixed(1)} GB`;
    note.textContent = 'Fits, on paper, in ' + ([8, 12, 16, 24, 48, 80, 96].find(c => c * 0.95 >= total) ? [8, 12, 16, 24, 48, 80, 96].find(c => c * 0.95 >= total) + ' GB.' : 'no single common GPU; use several GPUs or a smaller setup.') + ' Only a real run at your longest sequence length can confirm it.';
  }
  draw();
};

VIZ.mask = host => {
  const T = ['&lt;bos&gt;', '&lt;user&gt;', 'package', 'late', '&lt;assistant&gt;', 'delivery', '&lt;eos&gt;', '&lt;pad&gt;'], box = panel(host);
  const keep = slider(box, 'Tokens kept after truncation', 2, 8, 1, 8, draw), who = select(box, 'Score', ['Assistant answer only', 'Every real token'], draw), shift = select(box, 'Label shift', ['The API shifts once (correct)', 'You shift, then the API shifts again (bug)'], draw);
  const fill = table(box, ['Position', 'Reads', 'Should predict', 'Counts in the loss?']), out = result(box);
  function draw() {
    const n = keep.valueAsNumber, extra = shift.selectedIndex; let count = 0;
    fill(T.slice(0, n - 1).map((t, i) => {
      const j = i + 1 + extra, inside = j < n && j < 7, yes = inside && (who.selectedIndex || j === 5 || j === 6);
      if (yes) count++;
      return [i, t, j < n ? T[j] : '—', yes ? '<b>yes</b>' : 'no (−100)'];
    }));
    out.textContent = count ? `${count} scored target${count === 1 ? '' : 's'}` + (extra ? '. Each position is trained to skip a word.' : '') : 'No scored targets: this example teaches nothing.';
  }
  draw();
};

VIZ.accum = host => {
  const box = panel(host), a = slider(box, 'Targets in microbatch 1', 1, 100, 1, 10, draw), b = slider(box, 'Targets in microbatch 2', 1, 100, 1, 90, draw);
  const la = slider(box, 'Mean loss in microbatch 1', 0, 4, 0.1, 2, draw), lb = slider(box, 'Mean loss in microbatch 2', 0, 4, 0.1, 1, draw);
  const fill = table(box, ['Rule', 'Weight of one target in 1', 'Weight of one target in 2', 'Loss']), out = result(box);
  function draw() {
    const [n, m, x, y] = [a, b, la, lb].map(s => s.valueAsNumber), right = (n * x + m * y) / (n + m), wrong = (x + y) / 2;
    fill([['Sum, then divide by all targets', (1 / (n + m)).toFixed(4), (1 / (n + m)).toFixed(4), right.toFixed(3)], ['Mean of the two means', (0.5 / n).toFixed(4), (0.5 / m).toFixed(4), wrong.toFixed(3)]]);
    out.textContent = n === m ? 'Equal sizes: both rules agree.' : `A target in the smaller microbatch counts ${(Math.max(n, m) / Math.min(n, m)).toFixed(1)}× as much under the wrong rule.`;
  }
  draw();
};

VIZ.schedule = host => {
  const box = panel(host), peak = slider(box, 'Peak rate (×10⁻⁴)', 0.2, 5, 0.1, 2, draw), warm = slider(box, 'Warmup steps', 0, 300, 10, 100, draw), at = slider(box, 'Look at step', 0, 1000, 10, 50, draw);
  const svg = plot(box, 620, 210, 'Learning rate over 1,000 steps'), out = result(box);
  function draw() {
    svg.replaceChildren();
    const p = peak.valueAsNumber, w = warm.valueAsNumber, f = s => s < w ? p * s / w : p * 0.5 * (1 + Math.cos(Math.PI * (s - w) / (1000 - w)));
    const X = s => 60 + s * 0.53, Y = v => 165 - 135 * v / 5;
    [0, 1, 2, 3, 4, 5].forEach(v => { line(svg, 60, Y(v), 590, Y(v), 'var(--gl)'); text(svg, 50, Y(v) + 4, String(v), 'end'); });
    [0, 250, 500, 750, 1000].forEach(s => text(svg, X(s), 184, String(s))); text(svg, 325, 202, 'Optimizer step'); text(svg, 60, 18, 'Learning rate (×10⁻⁴)', 'start');
    const path = E('polyline', { points: Array.from({ length: 201 }, (_, i) => `${X(i * 5)},${Y(f(i * 5))}`).join(' ') }, svg); path.style.cssText = `fill:none;stroke:${BLUE};stroke-width:2.5`;
    const s = at.valueAsNumber; line(svg, X(s), 24, X(s), 165, 'var(--axis)', 1, '4 4'); dot(svg, X(s), Y(f(s)), 7, ORANGE);
    out.textContent = `Step ${s}: ${f(s).toFixed(3)} × 10⁻⁴ (${s < w ? 'warming up' : 'cosine decay'})`;
  }
  draw();
};

VIZ.dpo = host => {
  const box = panel(host), m = slider(box, 'Margin: how much more you now prefer “chosen” than the reference did', -20, 20, 0.5, 0, draw), beta = slider(box, 'β', 0.02, 0.5, 0.02, 0.1, draw);
  const svg = plot(box, 620, 200, 'DPO loss against margin'), out = result(box), note = H('p', '', '', box);
  function draw() {
    svg.replaceChildren();
    const b = beta.valueAsNumber, x = m.valueAsNumber, f = v => Math.log1p(Math.exp(-b * v)), X = v => 325 + v * 13, Y = v => 155 - 130 * Math.min(v, 4) / 4;
    [0, 1, 2, 3, 4].forEach(v => { line(svg, 60, Y(v), 590, Y(v), 'var(--gl)'); text(svg, 50, Y(v) + 4, String(v), 'end'); });
    [-20, -10, 0, 10, 20].forEach(v => text(svg, X(v), 174, F(v))); text(svg, 325, 193, 'Margin'); text(svg, 60, 16, 'Loss', 'start');
    const pts = []; for (let v = -20; v <= 20; v += 0.25) if (f(v) <= 4) pts.push(`${X(v)},${Y(f(v))}`);
    E('polyline', { points: pts.join(' ') }, svg).style.cssText = `fill:none;stroke:${BLUE};stroke-width:2.5`;
    if (f(x) <= 4) dot(svg, X(x), Y(f(x)), 7, ORANGE);
    out.textContent = `Loss ${f(x).toFixed(3)} · push on this pair ${(b / (1 + Math.exp(b * x))).toFixed(4)}`;
    note.textContent = x > 0 ? 'The model already prefers the chosen answer more than before, so the push fades.' : x < 0 ? 'The model moved the wrong way, so the push is strong.' : 'At the start the model equals the reference, so the loss is ln 2 = 0.693.';
  }
  draw();
};

VIZ.serve = host => {
  const box = panel(host), users = slider(box, 'Requests at the same time', 1, 128, 1, 32, draw), ctx = slider(box, 'Tokens held per request', 256, 32768, 256, 4096, draw), kv = select(box, 'Key/value heads', ['8 heads (grouped-query)', '32 heads (one per query head)'], draw);
  const first = slider(box, 'Time to first token (s)', 0.1, 3, 0.1, 0.3, draw), each = slider(box, 'Time per further token (ms)', 5, 100, 1, 20, draw), len = slider(box, 'Answer length (tokens)', 1, 1000, 1, 200, draw);
  const out = result(box), note = result(box);
  function draw() {
    const heads = kv.selectedIndex ? 32 : 8, gb = 2 * 32 * heads * 128 * 2 * users.valueAsNumber * ctx.valueAsNumber / 1e9, t = first.valueAsNumber + (len.valueAsNumber - 1) * each.valueAsNumber / 1000;
    out.textContent = `KV cache (32 layers, 16-bit): ${gb.toFixed(1)} GB for ${users.value} × ${Number(ctx.value).toLocaleString('en')} tokens`;
    note.textContent = `One answer takes ${t.toFixed(2)} s · steady load at this concurrency: ${(users.valueAsNumber / t).toFixed(1)} requests per second`;
  }
  draw();
};
}
