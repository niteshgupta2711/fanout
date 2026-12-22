// Interactive figures for the MLOps workbook.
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

function button(parent, label, onclick) {
  const b = H('button', '', '', parent);
  b.type = 'button'; b.textContent = label; b.addEventListener('click', onclick);
  b.style.cssText = 'font:inherit;min-height:40px;padding:6px 12px;margin:4px 6px 4px 0;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);cursor:pointer';
  return b;
}
const fmt = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d });

VIZ.contract = host => {
  const box = panel(host);
  const km = slider(box, 'True distance (km)', 0, 20, 0.5, 1, draw);
  const unit = select(box, 'What the client sends', ['the number in kilometres', 'the number in metres', 'the number in miles'], draw);
  const fill = table(box, ['', 'Value']), out = result(box);
  function draw() {
    const d = km.valueAsNumber, sent = d * [1, 1000, 0.621371][unit.selectedIndex], got = 5 + 2 * sent, right = 5 + 2 * d;
    fill([['Number that reaches the model', fmt(sent, 3)], ['Prediction, 5 + 2 × number', fmt(got, 2) + ' minutes'], ['Correct prediction', fmt(right, 2) + ' minutes'], ['HTTP status', '200 OK']]);
    out.textContent = Math.abs(got - right) < 0.005 ? 'Right number, right unit: the prediction is correct.' : `Wrong by ${fmt(Math.abs(got - right), 2)} minutes, and no error anywhere.`;
  }
  draw();
};

VIZ.gitareas = host => {
  const box = panel(host), fill = table(box, ['Place', 'Threshold']), out = result(box), row = H('div', '', '', box), log = H('p', '', '', box);
  let work, stage, commits;
  function reset() { work = 0.5; stage = 0.5; commits = [0.5]; draw('Start: one commit with threshold 0.5.'); }
  function draw(say) {
    const head = commits[commits.length - 1];
    fill([['Working file', work], ['Staging area', stage], [`Latest commit (commit ${commits.length})`, head]]);
    out.textContent = work === stage && stage === head ? 'Clean: all three agree.' : [work !== stage && '“git diff” shows a change', stage !== head && '“git diff --cached” shows a change'].filter(Boolean).join('; ') + '.';
    log.textContent = say;
  }
  button(row, 'Edit to 0.8', () => { work = 0.8; draw('You edited the file. Nothing is staged yet.'); });
  button(row, 'Edit to 0.9', () => { work = 0.9; draw('You edited the file. The staging area did not follow.'); });
  button(row, 'git add', () => { stage = work; draw('The staging area took a copy of the file as it is now.'); });
  button(row, 'git commit', () => {
    if (stage === commits[commits.length - 1]) return draw('Nothing staged, so there is nothing to commit.');
    commits.push(stage); draw(`The commit stored the staged copy: ${stage}.`);
  });
  button(row, 'git restore', () => { work = stage; draw('The working file was overwritten from the staging area.'); });
  button(row, 'git revert HEAD', () => {
    if (work !== stage || stage !== commits[commits.length - 1]) return draw('Git refuses here: commit or undo your changes first.');
    if (commits.length < 2) return draw('Only the first commit is left in this small model.');
    work = stage = commits[commits.length - 2]; commits.push(work); draw('A new commit undoes the last one. The history grew.');
  });
  button(row, 'Start again', reset);
  reset();
};

VIZ.dag = host => {
  const cases = [
    ['Nothing', [0, 0, 0], 'Every recorded fingerprint still matches.'],
    ['raw.json: a new message', [1, 1, 1], 'New training data gives a new model and new metrics.'],
    ['prepare.py: only a comment', [1, 0, 0], 'prepare runs because its code changed. It writes byte-identical train.json, so the later stages see no change.'],
    ['fit.py: a different rule', [0, 1, 1], 'prepare does not depend on fit.py.'],
    ['test.json: a corrected label', [0, 0, 1], 'Only the evaluation reads the test file.'],
    ['evaluate.py: another metric', [0, 0, 1], 'The model is untouched. Only the measurement changes.'],
    ['words.txt: read by fit.py but not declared', [0, 0, 0], 'Nothing runs, and the model is now stale. The declaration was wrong, not the tool.']];
  const box = panel(host), pick = select(box, 'What changed?', cases.map(c => c[0]), draw), svg = plot(box, 620, 110, 'Pipeline with the stages prepare, fit and evaluate'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const c = cases[pick.selectedIndex]; svg.replaceChildren();
    ['prepare', 'fit', 'evaluate'].forEach((n, i) => {
      const x = 30 + i * 200;
      if (i) line(svg, x - 40, 50, x, 50, 'var(--muted)', 2);
      const r = bar(svg, x, 22, 160, 56, c[1][i] ? ORANGE : 'var(--line)'); r.style.fillOpacity = c[1][i] ? .3 : .5;
      text(svg, x + 80, 46, n, 'middle', true); text(svg, x + 80, 66, c[1][i] ? 'runs' : 'skipped');
    });
    out.textContent = `Stages that run: ${c[1].reduce((a, b) => a + b)} of 3`; why.textContent = c[2];
  }
  draw();
};

VIZ.threshold = host => {
  const y = [0, 0, 0, 0, 1, 1], s = [0.1, 0.2, 0.3, 0.55, 0.8, 0.9];
  const box = panel(host), t = slider(box, 'Threshold', 0, 1, 0.05, 0.5, draw, v => v.toFixed(2));
  const svg = plot(box, 620, 120, 'Six scores on a line with the threshold'), fill = table(box, ['TP', 'FP', 'FN', 'Precision', 'Recall', 'F1']), out = result(box);
  function draw() {
    const c = t.valueAsNumber, X = v => 50 + 520 * v; svg.replaceChildren();
    line(svg, X(0), 66, X(1), 66, 'var(--muted)', 1); line(svg, X(c), 24, X(c), 86, 'var(--ink)', 2, '5 4'); text(svg, X(c), 16, 'threshold');
    [0, .5, 1].forEach(v => text(svg, X(v), 106, v.toFixed(1)));
    s.forEach((v, i) => { dot(svg, X(v), 66, 9, y[i] ? BLUE : ORANGE, `score ${v}, ${y[i] ? 'interested' : 'not interested'}`); text(svg, X(v), 48, y[i] ? '1' : '0', 'middle', true); });
    let tp = 0, fp = 0, fn = 0; s.forEach((v, i) => { const p = v >= c - 1e-9; if (p && y[i]) tp++; else if (p) fp++; else if (y[i]) fn++; });
    const f = 2 * tp / (2 * tp + fp + fn);
    fill([[tp, fp, fn, tp + fp ? fmt(tp / (tp + fp), 3) : 'undefined', fmt(tp / 2, 3), fmt(f, 3)]]);
    out.textContent = f > 0 ? `F1 = ${fmt(f, 3)}` : 'No interested person is found: F1 = 0';
  }
  draw();
};

VIZ.layers = host => {
  const good = [['FROM python:3.12-slim', 0, ''], ['COPY requirements.txt .', 1, 'req'], ['RUN pip install -r requirements.txt', 60, ''], ['COPY app/ app/', 1, 'app']];
  const bad = [['FROM python:3.12-slim', 0, ''], ['COPY . .', 1, 'req app doc'], ['RUN pip install -r requirements.txt', 60, '']];
  const box = panel(host), order = select(box, 'Dockerfile', ['requirements first', 'everything at once'], draw), what = select(box, 'You changed', ['one line in app/', 'requirements.txt', 'README.md', 'nothing'], draw);
  const fill = table(box, ['Instruction', 'Result', 'Seconds (invented)']), out = result(box);
  function draw() {
    const key = ['app', 'req', 'doc', '-'][what.selectedIndex]; let broken = false, sum = 0;
    fill([good, bad][order.selectedIndex].map(([n, s, k]) => { if (k.split(' ').includes(key)) broken = true; if (broken) sum += s; return [`<code>${n}</code>`, broken ? 'built again' : 'from cache', broken ? s : 0]; }));
    out.textContent = `Rebuild: ${sum} seconds`;
  }
  draw();
};

VIZ.probe = host => {
  const box = panel(host);
  const load = slider(box, 'Model needs to load (s)', 0, 200, 5, 60, draw), period = slider(box, 'Liveness period (s)', 1, 30, 1, 10, draw), fails = slider(box, 'Liveness failure threshold', 1, 10, 1, 3, draw);
  const st = slider(box, 'Startup probe attempts (0 = none, every 10 s)', 0, 30, 1, 0, draw);
  const svg = plot(box, 620, 110, 'Time line of loading and probes'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const L = load.valueAsNumber, P = period.valueAsNumber, F = fails.valueAsNumber, S = st.valueAsNumber, first = Math.floor(L / P) * P + (L % P ? P : 0);
    const kill = S ? (S - 1) * 10 : (F - 1) * P, ok = kill >= L, max = Math.max(210, L + 10), X = v => 40 + 540 * Math.min(1, v / max); svg.replaceChildren();
    bar(svg, X(0), 40, X(Math.min(L, ok ? L : kill)) - X(0), 22, ORANGE); if (ok) bar(svg, X(L), 40, X(max) - X(L), 22, BLUE);
    text(svg, X(0), 30, 'loading', 'start'); if (ok && L < max - 40) text(svg, X(max), 30, 'ready', 'end');
    if (!ok) { line(svg, X(kill), 34, X(kill), 74, 'var(--ink)', 3); text(svg, X(kill), 90, `restart at about ${kill} s`, kill > max * .8 ? 'end' : kill < max * .15 ? 'start' : 'middle', true); }
    else text(svg, X(0), 90, `0 to ${max} seconds`, 'start');
    out.textContent = ok ? 'The process survives its own start.' : 'Restart loop: the check kills the process before it can finish loading.';
    why.textContent = S ? `Startup budget: attempts at 0, 10, …, ${kill} s. Liveness waits until the startup probe has succeeded.` : `Without a startup probe, liveness fails at 0, ${P}, … and gives up at the ${['first', 'second', 'third', 'fourth'][F - 1] || F + 'th'} failure in a row. (Model: probes start at 0 and fail at once.)`;
  }
  draw();
};

VIZ.rollout = host => {
  const box = panel(host), n = slider(box, 'Replicas', 1, 20, 1, 4, draw), s = slider(box, 'maxSurge (%)', 0, 100, 5, 25, draw, v => v + '%'), u = slider(box, 'maxUnavailable (%)', 0, 100, 5, 25, draw, v => v + '%');
  const svg = plot(box, 620, 120, 'Fewest ready and most total Pods during a rollout'), out = result(box);
  function draw() {
    const N = n.valueAsNumber, S = Math.ceil(N * s.valueAsNumber / 100 - 1e-9), U = Math.floor(N * u.valueAsNumber / 100 + 1e-9), X = v => 190 + 390 * v / 40; svg.replaceChildren();
    [['Always available', N - U, BLUE], ['Requested', N, 'var(--muted)'], ['At most in total', N + S, ORANGE]].forEach(([l, v, c], i) => { text(svg, 180, 32 + i * 34, l, 'end'); bar(svg, X(0), 18 + i * 34, X(v) - X(0), 20, c); text(svg, X(v) + 14, 32 + i * 34, v, 'middle', true); });
    out.textContent = S === 0 && U === 0 ? 'Both are 0: the rollout could never start. Kubernetes rejects this.' : `Between ${N - U} available and ${N + S} total Pods while the update runs.`;
  }
  draw();
};

VIZ.hpa = host => {
  const box = panel(host), n = slider(box, 'Current replicas', 1, 20, 1, 4, draw), m = slider(box, 'Measured CPU (% of request)', 5, 200, 5, 90, draw, v => v + '%'), t = slider(box, 'Target (% of request)', 10, 100, 5, 60, draw, v => v + '%'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const N = n.valueAsNumber, r = m.valueAsNumber / t.valueAsNumber, d = Math.abs(r - 1) <= 0.1 + 1e-9 ? N : Math.ceil(N * r - 1e-9);
    out.textContent = `Desired replicas: ${d}`;
    why.textContent = d === N && Math.abs(r - 1) <= 0.1 + 1e-9 ? `Ratio ${r.toFixed(2)} is within the default 10% tolerance, so nothing changes.` : `ceil(${N} × ${r.toFixed(3)}) = ceil(${(N * r).toFixed(2)}) = ${d}`;
  }
  draw();
};

VIZ.rate = host => {
  const raw = [0, 12, 24, 36, 40, 40, 40, 40, 6, 18, 30, 42, 54];
  const box = panel(host), at = slider(box, 'Now (minute)', 1, 12, 1, 3, draw), w = slider(box, 'Window (minutes)', 1, 6, 1, 1, draw), svg = plot(box, 620, 220, 'Counter with a restart after minute 7'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const e = at.valueAsNumber, b = Math.max(0, e - w.valueAsNumber), X = v => 50 + 520 * v / 12, Y = v => 180 - 140 * v / 60; svg.replaceChildren();
    const r = bar(svg, X(b), 30, X(e) - X(b), 150, BLUE); r.style.fillOpacity = .14;
    [0, 20, 40, 60].forEach(v => { line(svg, 50, Y(v), 570, Y(v), 'var(--gl)'); text(svg, 42, Y(v) + 4, v, 'end'); });
    raw.forEach((v, i) => { if (i && i !== 8) line(svg, X(i - 1), Y(raw[i - 1]), X(i), Y(v), BLUE, 2); });
    line(svg, X(7), Y(40), X(8), Y(6), ORANGE, 2, '5 4'); text(svg, X(7.6), Y(48), 'restart');
    raw.forEach((v, i) => { dot(svg, X(i), Y(v), 5, BLUE, `minute ${i}: ${v}`); if (i % 2 === 0) text(svg, X(i), 204, i); });
    let inc = 0; const steps = []; for (let i = b + 1; i <= e; i++) { const d = raw[i] < raw[i - 1] ? raw[i] : raw[i] - raw[i - 1]; inc += d; steps.push(d); }
    out.textContent = `Counter: ${raw[e]}. Rate: ${fmt(inc / (e - b), 2)} per minute = ${fmt(inc / (e - b) / 60, 3)} per second`;
    why.textContent = `Increases in the window: ${steps.join(' + ')} = ${inc}. After the restart the counter begins at 0, so the first new value counts in full. (Prometheus also extrapolates to the window edges.)`;
  }
  draw();
};

VIZ.alertfor = host => {
  const series = [['Healthy', '1111111111'], ['Scrapes fail from minute 2', '1100000000'], ['One short failure', '1101111111'], ['Fails, recovers, fails', '1100100000'], ['Target disappears at minute 3', '111-------']];
  const box = panel(host), pick = select(box, 'What happens to the target?', series.map(s => s[0]), draw), hold = slider(box, 'for: (minutes)', 0, 6, 1, 2, draw);
  const fill = table(box, ['Minute', ...Array.from({ length: 10 }, (_, i) => i)]), out = result(box);
  function draw() {
    const s = series[pick.selectedIndex][1], run = test => { let since = null; return [...s].map((c, i) => { if (!test(c)) { since = null; return '·'; } if (since === null) since = i; return i - since >= hold.valueAsNumber ? 'FIRE' : 'wait'; }); };
    const a = run(c => c === '0'), b = run(c => c === '-');
    fill([['<code>up</code>', ...[...s].map(c => c === '-' ? 'none' : c)], ['ScrapeFailed', ...a], ['NoPredictionTargets', ...b]]);
    const f = [a, b].map(r => r.indexOf('FIRE')), msg = ['ScrapeFailed', 'NoPredictionTargets'].map((n, i) => f[i] >= 0 && `${n} fires at minute ${f[i]}`).filter(Boolean);
    out.textContent = msg.length ? msg.join('; ') : 'No alert fires.';
  }
  draw();
};

VIZ.burn = host => {
  const slos = [99, 99.5, 99.9, 99.95, 99.99], box = panel(host), s = slider(box, 'Objective', 0, 4, 1, 2, draw, i => slos[i] + '%'), e = slider(box, 'Failing requests right now (%)', 0, 10, 0.1, 1.4, draw, v => v.toFixed(1) + '%');
  const fill = table(box, ['Error budget', 'Burn rate', 'Budget used in one hour', 'Budget is gone after']), out = result(box);
  function draw() {
    const b = 100 - slos[s.valueAsNumber], r = e.valueAsNumber / b, h = r ? 720 / r : Infinity;
    fill([[fmt(b, 2) + '%', fmt(r, 1) + '×', fmt(100 * r / 720, 2) + '%', r ? (h >= 48 ? fmt(h / 24, 1) + ' days' : fmt(h, 1) + ' hours') : 'never']]);
    out.textContent = r >= 14.4 ? 'Wake someone up now.' : r >= 6 ? 'Page someone if it lasts for hours.' : r >= 1 ? 'Open a ticket: the budget will not last the 30 days.' : 'Within the budget.';
  }
  draw();
};

VIZ.psi = host => {
  const box = panel(host), ref = [0.25, 0.25, 0.25, 0.25], shift = slider(box, 'Shift towards long distances', 0, 1, 0.05, 0.4, draw, v => v.toFixed(2)), svg = plot(box, 620, 190, 'Share of requests per distance group, reference and now'), fill = table(box, ['Group', 'Reference', 'Now', 'Contribution']), out = result(box);
  const names = ['0–1 km', '1–3 km', '3–8 km', 'over 8 km'], end = [0.05, 0.10, 0.25, 0.60];
  function draw() {
    const k = shift.valueAsNumber, now = ref.map((r, i) => r + k * (end[i] - r)), c = now.map((q, i) => (q - ref[i]) * Math.log(q / ref[i])), psi = c.reduce((a, b) => a + b); svg.replaceChildren();
    const Y = v => 150 - 200 * v; line(svg, 40, 150, 590, 150, 'var(--muted)');
    names.forEach((n, i) => { const x = 60 + i * 136; bar(svg, x, Y(ref[i]), 44, 150 - Y(ref[i]), BLUE, 'reference ' + fmt(100 * ref[i], 0) + '%'); bar(svg, x + 48, Y(now[i]), 44, 150 - Y(now[i]), ORANGE, 'now ' + fmt(100 * now[i], 1) + '%'); text(svg, x + 46, 172, n); });
    dot(svg, 440, 14, 5, BLUE); text(svg, 450, 18, 'Reference', 'start'); dot(svg, 530, 14, 5, ORANGE); text(svg, 540, 18, 'Now', 'start');
    fill(names.map((n, i) => [n, ref[i].toFixed(2), now[i].toFixed(3), c[i].toFixed(4)]));
    out.textContent = `PSI = ${psi.toFixed(3)}: ` + (psi < 0.1 ? 'little change' : psi < 0.25 ? 'worth a look' : 'large change') + ' by the usual rule of thumb';
  }
  draw();
};

VIZ.queue = host => {
  const box = panel(host), l = slider(box, 'Requests per second', 1, 60, 1, 16, draw), s = slider(box, 'Time per prediction (ms)', 5, 200, 5, 50, draw), svg = plot(box, 620, 220, 'Average response time against load'), out = result(box), why = H('p', '', '', box);
  function draw() {
    const S = s.valueAsNumber / 1000, L = l.valueAsNumber, rho = L * S, X = v => 60 + 510 * v, Y = v => 180 - 145 * Math.min(1, v / 10); svg.replaceChildren();
    [0, 2, 4, 6, 8, 10].forEach(v => { line(svg, 60, Y(v), 570, Y(v), 'var(--gl)'); text(svg, 52, Y(v) + 4, v + '×', 'end'); });
    let px = X(0), py = Y(1); for (let r = 0.02; r <= 0.9; r += 0.02) { const x = X(r), y = Y(1 / (1 - r)); line(svg, px, py, x, y, BLUE, 2); px = x; py = y; }
    [0, .25, .5, .75, 1].forEach(v => text(svg, X(v), 204, Math.round(v * 100) + '%')); text(svg, 60, 20, 'Response time, in multiples of the service time; bottom: how busy', 'start');
    if (rho < 1) { dot(svg, X(rho), Y(1 / (1 - rho)), 7, ORANGE); out.textContent = `${Math.round(100 * rho)}% busy. Average response: ${fmt(1000 * S / (1 - rho), 0)} ms`; why.textContent = `Response = ${fmt(1000 * S, 0)} ms ÷ (1 − ${rho.toFixed(2)}). About ${fmt(rho / (1 - rho), 1)} requests are inside on average.`; }
    else { out.textContent = `${Math.round(100 * rho)}% busy: the queue grows without end.`; why.textContent = `One worker can finish ${fmt(1 / S, 1)} requests per second.`; }
  }
  draw();
};

VIZ.incident = host => {
  const data = [
    ['Pod is Pending', 'Scheduling', 'No node has room, or a volume or node rule cannot be met. Read the events with “kubectl describe pod”.'],
    ['ImagePullBackOff', 'Registry', 'Wrong image name or digest, or the node may not pull. The container never started.'],
    ['CrashLoopBackOff', 'The program itself', 'It starts and exits. Read “kubectl logs --previous”. Look for a missing file, variable or permission.'],
    ['OOMKilled, exit code 137', 'Memory limit', 'The process went above its memory limit. Compare the size of the loaded model with the limit.'],
    ['Running but not Ready', 'Readiness probe', 'Wrong path or port, or the model is still loading. The container is not restarted for this.'],
    ['Ready, but clients get no answer', 'Service selector or route', 'Look at the EndpointSlice. If it is empty, the labels do not match.'],
    ['Predictions fine, dashboard frozen', 'Monitoring path', 'Check the targets page of Prometheus: path, port, labels, last scrape and error.'],
    ['Everything green, users complain', 'Data or model', 'Compare units, input distribution and model version. Then measure against true outcomes.']];
  const box = panel(host), pick = select(box, 'Symptom', data.map(d => d[0]), draw), out = result(box), why = H('p', '', '', box);
  function draw() { const d = data[pick.selectedIndex]; out.textContent = 'Look first at: ' + d[1]; why.textContent = d[2]; }
  draw();
};
}
