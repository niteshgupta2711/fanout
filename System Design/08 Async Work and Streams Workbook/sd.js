// System design kit (the same file in every System Design workbook): architecture diagrams you step
// through, sequence diagrams, code traces, live simulations, decision guides and design challenges.
{
const K = window.K, VIZ = window.VIZ;
const NS = 'http://www.w3.org/2000/svg';
const S = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const H = (n, c, h, p) => { const e = document.createElement(n); if (c) e.className = c; if (h) e.innerHTML = h; if (p) p.appendChild(e); return e; };
const math = el => { if (window.renderMathInElement) try { window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], ignoredClasses: ['nomath'], throwOnError: false }); } catch (e) { /* leave as text */ } };
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const btn = (label, p, c = 'ghost') => { const b = H('button', c, label, p); b.type = 'button'; return b; };
const arr = x => (x == null ? [] : Array.isArray(x) ? x : [x]);

/* ---------- numbers people say out loud ---------- */
const scale = (x, base, units, d) => { let i = 0, v = Math.abs(x); while (v >= base && i < units.length - 1) { v /= base; i++; } return (x < 0 ? '−' : '') + K.fmt(v, v >= 100 ? 0 : d) + units[i]; };
K.big = (x, d = 1) => scale(x, 1000, ['', ' K', ' M', ' B', ' T', ' Q'], d);                            // 12.5 M
K.bytes = (x, d = 1) => scale(x, 1000, [' B', ' KB', ' MB', ' GB', ' TB', ' PB', ' EB'], d);             // decimal units
K.dur = (ms, d = 1) => (ms < 0.001 ? K.fmt(ms * 1e6, d) + ' ns' : ms < 1 ? K.fmt(ms * 1e3, d) + ' µs' : ms < 1000 ? K.fmt(ms, d) + ' ms' : ms < 6e4 ? K.fmt(ms / 1e3, d) + ' s' : ms < 36e5 ? K.fmt(ms / 6e4, d) + ' min' : ms < 864e5 ? K.fmt(ms / 36e5, d) + ' h' : K.fmt(ms / 864e5, d) + ' days');
// Small repeatable hash (FNV-1a with a final mix), 32 bits, for ring, shard and sketch figures.
K.hash = (s, seed = 0) => { let h = (2166136261 ^ seed) >>> 0; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0; return (h ^ h >>> 16) >>> 0; };

/* ---------- wide figures scroll sideways on a phone instead of shrinking their labels ---------- */
const plain = K.fig;
K.fig = (name, o) => {
  plain(name, o);
  const f = VIZ[name];
  VIZ[name] = (host, opts) => { f(host, opts); const s = host.querySelector('svg.kplot'); if (s) { const w = document.createElement('div'); w.className = 'sdstage'; s.replaceWith(w); w.appendChild(s); s.classList.add('sdplot'); s.style.minWidth = Math.min(560, o.w || 620) + 'px'; } };
};

/* ---------- shared: a player with Back, Next and Play ---------- */
function player(box, scenes, show) {
  let sc = 0, at = 0, timer = 0;
  const top = scenes.length > 1 ? H('div', 'sdtabs', '', box) : null;
  const tabs = top ? scenes.map((s, i) => { const b = btn(s.t, top); b.addEventListener('click', () => { stop(); sc = i; at = 0; go(false); }); return b; }) : [];
  const stage = H('div', 'sdstage', '', box);
  const say = H('div', 'sdsay', '', box); say.setAttribute('aria-live', 'polite');
  const bar = H('div', 'bt sdbar', '', box);
  const back = btn('← Back', bar), next = btn('Next step →', bar, ''), play = btn('Play', bar), cnt = H('span', 'sdcnt', '', bar);
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  function go(fresh) {
    const steps = scenes[sc].steps, s = steps[at];
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === sc));
    show(stage, scenes[sc], at, fresh);
    const nm = s.t || 'Step ' + (at + 1); say.innerHTML = '<b>' + nm + (/[.?!:…]$/.test(nm) ? '' : '.') + '</b> ' + (s.say || ''); math(say);
    cnt.textContent = at + 1 + ' of ' + steps.length;
    back.disabled = at === 0; next.disabled = at === steps.length - 1;
  }
  const fwd = () => { if (!box.isConnected || at >= scenes[sc].steps.length - 1) return stop(); at++; go(true); };
  back.addEventListener('click', () => { stop(); if (at) { at--; go(false); } });
  next.addEventListener('click', () => { stop(); fwd(); });
  play.addEventListener('click', () => { if (timer) return stop(); if (at >= scenes[sc].steps.length - 1) { at = 0; go(true); } play.textContent = 'Pause'; timer = setInterval(fwd, 2600); });
  go(false);
}
const COL = { client: K.MUTED, service: K.BLUE, lb: K.BLUE, worker: K.BLUE, cache: K.ORANGE, queue: K.PURPLE, db: K.GREEN, store: K.GREEN, cdn: K.ORANGE, ext: K.MUTED };
const txt = (svg, x, y, s, size = 13, strong, color, a = 'middle') => { const e = S('text', { x, y, 'text-anchor': a }, svg); e.style.cssText = 'font:' + (strong ? 700 : 400) + ' ' + size + 'px var(--sans);fill:' + (color || (strong ? 'var(--ink)' : 'var(--muted)')) + ';paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round'; e.textContent = s; return e; };
const head = (svg, x, y, ux, uy, c, k = 9) => { S('path', { d: 'M' + x + ' ' + y + 'L' + (x - ux * k - uy * k * 0.5) + ' ' + (y - uy * k + ux * k * 0.5) + 'L' + (x - ux * k + uy * k * 0.5) + ' ' + (y - uy * k - ux * k * 0.5) + 'Z' }, svg).style.fill = c; };

/* ---------- architecture diagram ---------- */
// K.flow('name', { w, h, label, nodes: { id: [x, y, 'Title', 'kind', 'small text'] }, edges: ['a>b', ['a>c', { dash: 1, bend: 30, label: '…' }]],
//   steps: [{ t, say, go: 'a>b' | ['a>b', 'b>c'], msg, hot: ['a'], note: { a: 'text' }, down: ['c'], up: ['c'], bad: 1 }] })   or   scenes: [{ t, steps }]
K.flow = (name, o) => {
  const scenes = o.scenes || [{ t: '', steps: o.steps }], W = o.w || 640, HH = o.h || 300;
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr sd', '', host);
    player(box, scenes, (stage, scene, at, fresh) => {
      stage.innerHTML = '';
      const svg = S('svg', { viewBox: '0 0 ' + W + ' ' + HH, role: 'img', 'aria-label': o.label || name, class: 'kplot sdplot' }, stage);
      const notes = {}, down = new Set();
      for (let i = 0; i <= at; i++) { const s = scene.steps[i]; Object.assign(notes, s.note || {}); arr(s.down).forEach(d => down.add(d)); arr(s.up).forEach(d => down.delete(d)); }
      const st = scene.steps[at], go = arr(st.go), hot = new Set(arr(st.hot)), N = { ...o.nodes, ...(scene.nodes || {}) };
      go.forEach(g => g.split('>').forEach(x => hot.add(x)));
      const size = id => { const n = N[id]; return [Math.max(n[5] || 0, 84, n[2].length * 7.4 + 22, (n[4] || '').length * 6 + 18), n[4] ? 50 : 40]; };
      const geo = {};
      const edge = (e, opt = {}) => {
        const [a, b] = e.split('>'), A = N[a], B = N[b];
        if (!A || !B) throw new Error(name + ': unknown node in ' + e);
        const bend = opt.bend || 0, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, C = [(A[0] + B[0]) / 2 - dy / L * bend, (A[1] + B[1]) / 2 + dx / L * bend];
        const cut = (P, id, T) => { const [w, h] = size(id), ux = T[0] - P[0], uy = T[1] - P[1], t = Math.min(ux ? (w / 2 + 5) / Math.abs(ux) : 1e9, uy ? (h / 2 + 5) / Math.abs(uy) : 1e9); return [P[0] + ux * t, P[1] + uy * t]; };
        const p = cut(A, a, C), q = cut(B, b, p[0] === C[0] && p[1] === C[1] ? A : C);
        return { p, q, C, d: 'M' + p.map(x => x.toFixed(1)) + 'Q' + C.map(x => x.toFixed(1)) + ' ' + q.map(x => x.toFixed(1)), label: opt.label, dash: opt.dash };
      };
      [...(o.edges || []), ...(scene.edges || [])].forEach(e => {
        const [k, opt] = Array.isArray(e) ? e : [e, {}], g = geo[k] = edge(k, opt), [a, b] = k.split('>');
        if (!geo[b + '>' + a]) geo[b + '>' + a] = edge(b + '>' + a, { ...opt, bend: -(opt.bend || 0) });
        const p = S('path', { d: g.d }, svg); p.style.cssText = 'fill:none;stroke:' + K.SOFT + ';stroke-width:2' + (g.dash ? ';stroke-dasharray:6 5' : '');
        const L = Math.hypot(g.q[0] - g.C[0], g.q[1] - g.C[1]) || 1; head(svg, g.q[0], g.q[1], (g.q[0] - g.C[0]) / L, (g.q[1] - g.C[1]) / L, 'var(--line)', 8);
      });
      const col = st.bad ? 'var(--red)' : K.ORANGE, late = [];
      go.forEach((k, i) => {
        const g = geo[k] || edge(k, {}), p = S('path', { d: g.d }, svg); p.style.cssText = 'fill:none;stroke:' + col + ';stroke-width:3.5';
        const L = Math.hypot(g.q[0] - g.C[0], g.q[1] - g.C[1]) || 1; head(svg, g.q[0], g.q[1], (g.q[0] - g.C[0]) / L, (g.q[1] - g.C[1]) / L, col, 12);
        const m = arr(st.msg)[i] ?? (i === 0 ? arr(st.msg)[0] : ''); late.push([p, m, g]);
      });
      Object.entries(N).forEach(([id, n]) => {
        const [x, y, t, kind = 'service', sub] = n, [w, h] = size(id), c = down.has(id) ? 'var(--red)' : COL[kind] || K.BLUE, on = hot.has(id), g = S('g', {}, svg);
        const shape = (tag, a, extra) => { const e = S(tag, a, g); e.style.cssText = 'fill:' + c + ';fill-opacity:' + (on ? 0.3 : 0.12) + ';stroke:' + c + ';stroke-width:' + (on ? 2.5 : 1.5) + (extra || ''); return e; };
        const x0 = x - w / 2, y0 = y - h / 2;
        S('rect', { x: x0, y: y0, width: w, height: h, rx: kind === 'client' ? 20 : 8 }, g).style.fill = 'var(--paper)';
        if (kind === 'db' || kind === 'store') { shape('path', { d: 'M' + x0 + ' ' + (y0 + 3) + 'v' + (h - 6) + 'a' + w / 2 + ' 7 0 0 0 ' + w + ' 0v-' + (h - 6) + 'a' + w / 2 + ' 7 0 0 0 -' + w + ' 0a' + w / 2 + ' 7 0 0 0 ' + w + ' 0' }); }
        else shape('rect', { x: x0, y: y0, width: w, height: h, rx: kind === 'client' ? 20 : kind === 'queue' ? 2 : 8 }, kind === 'ext' ? ';stroke-dasharray:5 4' : '');
        if (kind === 'queue') [6, 11].forEach(d => { S('path', { d: 'M' + (x0 + w - d) + ' ' + y0 + 'v' + h }, g).style.cssText = 'stroke:' + c + ';stroke-width:1.5'; });
        const lift = kind === 'db' || kind === 'store' ? 4 : 0, plain = e => { e.style.stroke = 'none'; return e; };
        plain(txt(g, x, y + (sub ? -2 : 5) + lift, t, 13.5, true)); if (sub) plain(txt(g, x, y + 14 + lift, sub, 11.5));
        if (down.has(id)) { S('path', { d: 'M' + (x0 - 3) + ' ' + (y0 - 3) + 'l14 14m0 -14l-14 14' }, g).style.cssText = 'stroke:var(--red);stroke-width:3;stroke-linecap:round'; }
        if (notes[id]) String(notes[id]).split('\n').forEach((line, i) => txt(g, x, y + h / 2 + 16 + i * 14, line, 12, true, c));
      });
      late.forEach(([p, m, g]) => {
        const len = p.getTotalLength ? p.getTotalLength() : 0;
        if (m) { const c = len ? p.getPointAtLength(len / 2) : { x: g.C[0], y: g.C[1] }, dx = g.q[0] - g.p[0], dy = g.q[1] - g.p[1], flat = Math.abs(dy) < 24, steep = Math.abs(dx) < 24, side = steep || dx * dy > 0 ? 1 : -1; txt(svg, flat ? c.x : c.x + side * 7, flat ? c.y - 9 : steep ? c.y + 4 : c.y - 7, m, 12.5, true, 'var(--ink)', flat ? 'middle' : side > 0 ? 'start' : 'end'); }
        if (!len) return;
        const dot = S('circle', { r: 7, cx: g.q[0], cy: g.q[1] }, svg); dot.style.cssText = 'fill:' + col + ';stroke:var(--paper);stroke-width:2';
        if (!fresh || calm()) { dot.remove(); return; }
        const t0 = performance.now(), run = t => { if (!dot.isConnected) return; const f = Math.min(1, (t - t0) / 900), q = p.getPointAtLength(len * (1 - (1 - f) ** 2)); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); if (f < 1) requestAnimationFrame(run); else dot.remove(); };
        const s = p.getPointAtLength(0); dot.setAttribute('cx', s.x); dot.setAttribute('cy', s.y); requestAnimationFrame(run);
      });
    });
  };
};

/* ---------- sequence diagram ---------- */
// K.seq('name', { label, actors: [['id', 'Title', 'kind']], steps: [{ from, to, msg, say, k: 'call' | 'reply' | 'async' | 'lost' }, { at: 'id', msg, k: 'do' | 'crash' | 'back' }] })  or scenes
K.seq = (name, o) => {
  const scenes = o.scenes || [{ t: '', steps: o.steps }];
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr sd', '', host), max = Math.max(...scenes.map(s => s.steps.length));
    player(box, scenes, (stage, scene, at) => {
      stage.innerHTML = '';
      const A = scene.actors || o.actors, W = o.w || 640, gap = W / A.length, top = 54, row = o.row || 38, HH = top + 18 + max * row, X = {}, dead = {};
      const svg = S('svg', { viewBox: '0 0 ' + W + ' ' + HH, role: 'img', 'aria-label': o.label || name, class: 'kplot sdplot' }, stage);
      A.forEach(([id, t, kind], i) => {
        const x = X[id] = gap * (i + 0.5), c = COL[kind] || K.BLUE, w = Math.min(gap - 8, Math.max(80, t.length * 7.6 + 18));
        S('path', { d: 'M' + x + ' ' + (top - 10) + 'V' + (HH - 8) }, svg).style.cssText = 'stroke:var(--line);stroke-width:2;stroke-dasharray:3 5';
        S('rect', { x: x - w / 2, y: 10, width: w, height: 32, rx: 8 }, svg).style.cssText = 'fill:' + c + ';fill-opacity:.14;stroke:' + c + ';stroke-width:1.5';
        txt(svg, x, 31, t, 13.5, true).style.stroke = 'none';
      });
      scene.steps.slice(0, at + 1).forEach((s, i) => {
        const y = top + 22 + i * row, on = i === at, k = s.k || (s.at ? 'do' : 'call'), bad = k === 'lost' || k === 'crash' || s.bad, c = bad ? 'var(--red)' : on ? K.ORANGE : k === 'reply' ? K.MUTED : K.BLUE;
        if (s.at) {
          const x = X[s.at], right = x < W / 2, w = Math.min(W * 0.62, s.msg.length * 6.7 + 20), x0 = Math.max(4, Math.min(W - w - 4, right ? x - 14 : x + 14 - w));
          const r = S('rect', { x: x0, y: y - 15, width: w, height: 25, rx: 6 }, svg); r.style.cssText = 'fill:var(--paper);stroke:' + c + ';stroke-width:' + (on ? 2.5 : 1.5);
          txt(svg, x0 + w / 2, y + 2, s.msg, 12.5, on, bad ? 'var(--red)' : null).style.stroke = 'none';
          return;
        }
        const x1 = X[s.from], x2 = X[s.to]; if (x1 == null || x2 == null) throw new Error(name + ': unknown actor in step ' + (i + 1));
        const dir = Math.sign(x2 - x1), end = k === 'lost' ? x1 + (x2 - x1) * 0.78 : x2 - dir * 3;
        const l = S('path', { d: 'M' + (x1 + dir * 3) + ' ' + y + 'H' + end }, svg); l.style.cssText = 'stroke:' + c + ';stroke-width:' + (on ? 3 : 2) + (k === 'reply' || k === 'async' ? ';stroke-dasharray:6 4' : '');
        if (k === 'lost') S('path', { d: 'M' + (end - 6) + ' ' + (y - 6) + 'l12 12m0 -12l-12 12' }, svg).style.cssText = 'stroke:var(--red);stroke-width:3'; else head(svg, end, y, dir, 0, c, on ? 11 : 9);
        txt(svg, k === 'lost' ? x1 + (end - x1) * 0.46 : (x1 + x2) / 2, y - 6, s.msg, 12.5, on, bad ? 'var(--red)' : null);
      });
    });
  };
};

/* ---------- code with its variables, line by line ---------- */
// K.trace('name', { code: `…plain text…`, steps: [{ line: 2 | [2, 3], say, vars: { x: '1' } }] })  or scenes [{ t, code?, steps }]
K.trace = (name, o) => {
  const scenes = o.scenes || [{ t: '', steps: o.steps }], safe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr sd', '', host);
    player(box, scenes, (stage, scene, at) => {
      const vars = {}, st = scene.steps[at]; let last = {};
      for (let i = 0; i <= at; i++) { last = scene.steps[i].vars || {}; Object.assign(vars, last); }
      const on = new Set(arr(st.line)), code = (scene.code || o.code).replace(/^\n|\n\s*$/g, '').split('\n'), keys = Object.keys(vars);
      stage.innerHTML = '<div class="sdtr"><pre class="code"><code>' + code.map((l, i) => '<span class="' + (on.has(i + 1) ? 'on' : '') + '"><i>' + (i + 1) + '</i>' + (safe(l) || ' ') + '</span>').join('') + '</code></pre>'
        + (keys.length ? '<table class="t"><tbody>' + keys.map(k => '<tr class="' + (k in last ? 'on' : '') + '"><th>' + safe(k) + '</th><td>' + vars[k] + '</td></tr>').join('') + '</tbody></table>' : '') + '</div>';
    });
  };
};

/* ---------- a simulation that runs on its own ---------- */
// K.anim('name', { …everything K.fig takes…, every: 400, start: v => state, tick: (state, v) => {}, draw: (v, g, state) => [big, why] })
K.anim = (name, o) => {
  K.fig(name + '·', { ...o,
    init: v => { v.$ = o.start(v); v.$n = 0; if (o.init) o.init(v); },
    b: [['Run', () => {}], ['One step', v => { o.tick(v.$, v); v.$n++; }], ['Start again', v => { v.$ = o.start(v); v.$n = 0; }], ...(o.b || []).map(([t, f]) => [t, v => f(v.$, v)])],
    draw: (v, g) => o.draw(v, g, v.$) });
  VIZ[name] = (host, opts) => {
    VIZ[name + '·'](host, opts);
    const bs = [...host.querySelectorAll('.bt button')], out = host.querySelector('.big'); let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; bs[0].textContent = 'Run'; out.setAttribute('aria-live', 'polite'); };
    bs[0].addEventListener('click', () => { if (timer) return stop(); bs[0].textContent = 'Pause'; out.setAttribute('aria-live', 'off'); timer = setInterval(() => { if (!host.isConnected) return stop(); bs[1].click(); }, o.every || 450); });
    bs[2].addEventListener('click', stop);
  };
};

/* ---------- a decision guide ---------- */
// K.decide('name', { start: 'q1', at: { q1: { q: '…?', o: [['Yes', 'q2'], ['No', 'sql']] }, sql: { a: 'Use …', why: '…' } } })
K.decide = (name, o) => {
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr sd', '', host); let path = [];
    const draw = focus => {
      box.innerHTML = '';
      let id = o.start;
      if (path.length) { const ul = H('ol', 'sdpath', '', box); path.forEach(([q, i]) => { H('li', '', o.at[q].q + ' <b>' + o.at[q].o[i][0] + '</b>', ul); id = o.at[q].o[i][1]; }); }
      const n = o.at[id]; if (!n) throw new Error(name + ': no entry ' + id);
      const card = H('div', n.a ? 'sdans' : 'sdq', n.a ? '<b>' + n.a + '</b><p>' + (n.why || '') + '</p>' : '<b>' + n.q + '</b>', box); card.setAttribute('aria-live', 'polite');
      const bt = H('div', 'bt', '', box);
      if (!n.a) n.o.forEach(([t], i) => btn(t, bt, '').addEventListener('click', () => { path.push([id, i]); draw(true); }));
      if (path.length) { btn('← Back', bt).addEventListener('click', () => { path.pop(); draw(true); }); btn('Start again', bt).addEventListener('click', () => { path = []; draw(true); }); }
      math(box); if (focus) { const b = bt.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
    };
    draw();
  };
};

/* ---------- a design challenge: write first, then compare ---------- */
// K.design('name', { title, brief, minutes: 45, phases: [{ t: 'Clarify', min: 5, ask: '…', look: ['point the answer should contain', …], model: '…html…' }] })
K.design = (name, o) => {
  VIZ[name] = host => {
    host.classList.add('one');
    const box = H('div', 'vzr sd sddes', '', host), key = ((window.META || {}).key || 'sd') + '·' + name;
    let m = {}; try { m = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { /* storage unavailable */ }
    const keep = () => { try { localStorage.setItem(key, JSON.stringify(m)); } catch (e) { /* ignore */ } };
    H('p', 'big', o.title, box); H('div', '', o.brief, box);
    const bar = H('div', 'bt sdbar', '', box), clock = btn('Start the clock (' + (o.minutes || 45) + ' min)', bar), cnt = H('span', 'sdcnt', '', bar); let t0 = 0, timer = 0;
    clock.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = 0; clock.textContent = 'Start the clock (' + (o.minutes || 45) + ' min)'; return; }
      t0 = Date.now(); clock.textContent = 'Stop the clock';
      const tick = () => { if (!box.isConnected) return clearInterval(timer); const s = Math.floor((Date.now() - t0) / 1000), left = (o.minutes || 45) * 60 - s; cnt.textContent = (left < 0 ? 'over by ' : '') + Math.floor(Math.abs(left) / 60) + ':' + String(Math.abs(left) % 60).padStart(2, '0') + (left < 0 ? '' : ' left'); };
      tick(); timer = setInterval(tick, 1000);
    });
    const total = o.phases.reduce((t, p) => t + p.look.length, 0), out = H('p', 'big', '');
    const score = () => { const n = o.phases.reduce((t, p, i) => t + p.look.filter((_, j) => m[i + '.' + j]).length, 0), f = n / total; out.textContent = n + ' of ' + total + ' points covered. ' + (f >= 0.85 ? 'A strong senior answer.' : f >= 0.6 ? 'A solid answer. Study the points you missed.' : f > 0 ? 'Good start. Redo it tomorrow without looking.' : 'Write your answer first, then open each comparison and tick what you covered.'); };
    o.phases.forEach((p, i) => {
      const d = H('section', 'sdph', '<h3>' + (i + 1) + '. ' + p.t + (p.min ? ' <small>about ' + p.min + ' min</small>' : '') + '</h3><p>' + p.ask + '</p>', box);
      const ta = H('textarea', '', '', d); ta.rows = 4; ta.placeholder = 'Your answer, in short notes'; ta.setAttribute('aria-label', 'Your notes for ' + p.t.replace(/<[^>]*>/g, '')); ta.value = m['n' + i] || '';
      ta.addEventListener('input', () => { m['n' + i] = ta.value; keep(); });
      const open = btn('Compare with a strong answer', d), ans = H('div', 'sdmod', '', d); ans.hidden = true;
      open.addEventListener('click', () => {
        ans.hidden = !ans.hidden; open.textContent = ans.hidden ? 'Compare with a strong answer' : 'Hide the comparison';
        if (ans.hidden || ans.firstChild) return;
        const f = H('fieldset', '', '<legend>Tick what you covered</legend>', ans);
        p.look.forEach((x, j) => { const l = H('label', 'kch', '<input type="checkbox"> <span>' + x + '</span>', f), c = l.querySelector('input'); c.checked = !!m[i + '.' + j]; c.addEventListener('change', () => { m[i + '.' + j] = c.checked ? 1 : 0; keep(); score(); }); });
        H('div', 'sdmt', p.model, ans); math(ans);
      });
    });
    box.appendChild(out); out.setAttribute('aria-live', 'polite'); score();
  };
};
}
