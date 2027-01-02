{
const META = window.META || {};
const TITLE = META.title || 'Course';
const KEY = META.key || ('course-' + TITLE.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-v1');
const LV = ['Practice', 'Beginner', 'Core', 'Advanced', 'Extreme'];
const C = window.COURSE || [];
const VIZ = window.VIZ || {};
const DR = window.DRILLS || [];
const main = document.getElementById('main'), toc = document.getElementById('toc');

// d: lessons done, c: check answers, p: practice marks, r: review plan [step, day], g: fresh-number drills [tries, right, in a row], n: own notes
const EMPTY = () => ({ d: {}, c: {}, p: {}, r: {}, g: {}, n: {}, last: '' });
let st = EMPTY();
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
try {
  const s = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (s && typeof s === 'object') {
    st = Object.assign(st, s);
    // Progress saved before the review plan existed: spread those answers over the next two weeks.
    if (!s.r) Object.keys(st.c).filter(id => st.c[id] && st.c[id].s).forEach((id, i) => { st.r[id] = [1, today() + i % 14]; });
  }
} catch (e) { /* storage unavailable */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } };

// The page already says “Correct.”, so drop a second “Right:” or “Yes,” from the explanation.
const tidy = m => { const t = String(m || '').replace(/^\s*(correct|right|yes)\s*[.:!,]\s*/i, ''); return t.charAt(0).toUpperCase() + t.slice(1); };
const ALL = [], BY = {}, CHECKS = {}, DRILL = {};
C.forEach((ch, ci) => {
  if (ch.practice && ch.practice.length) ch.lessons.push({ id: 'practice', lv: 0, title: 'Practice set', goal: 'Mixed questions, easy to extreme. Solve each on paper, then reveal. Mark the ones you missed: they go to your review queue.', practice: ch.practice });
  ch.lessons.forEach((ls, li) => {
    ls.key = ch.id + '-' + ls.id; ls.ch = ch; ls.ci = ci; ls.li = li; ls.dr = [];
    ALL.push(ls); BY[ls.key] = ls;
    let k = 0;
    // Named additions leave the saved answers and review entries of existing checks intact.
    (ls.b || []).forEach(bl => {
      if (bl[0] !== 'ck') return;
      bl.id = ls.key + '-' + (bl[1].id || 'k' + k++);
      CHECKS[bl.id] = { ck: bl[1], ls };
    });
  });
});
DR.forEach(d => { d.ls = BY[d.at]; if (d.ls) { d.ls.dr.push(d); DRILL[d.id] = d; } });
const checkIds = ls => (ls.b || []).filter(b => b[0] === 'ck').map(b => b.id);
const isDone = ls => !!st.d[ls.key];

// The right option comes first in many course files, so mix the options for display.
function shuffled(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function math(el) {
  if (!window.renderMathInElement) return;
  try {
    window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], ignoredClasses: ['nomath'], throwOnError: false });
  } catch (e) { /* leave text as written */ }
}

/* ---------- numbers typed by the learner ---------- */
/* Reads typed answers: 3, -1.5, 5/3, 2√3, sqrt(2)/2, (1+√5)/2, 2^10, 1e-3, π/4, e^2, ln(2). A tiny parser, never eval. */
function num(s) {
  s = String(s).trim().toLowerCase().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/,$/, '').replace(/sqrt/g, '√').replace(/pi/g, 'π').replace(/ln|log/g, 'L').replace(/\*\*/g, '^');
  if (!s) return NaN;
  let i = 0;
  const peek = () => s[i];
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const o = s[i++]; const w = term(); v = o === '+' ? v + w : v - w; } return v; }
  function term() {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === '*' || c === '/') { i++; const w = unary(); v = c === '*' ? v * w : v / w; }
      else if (c && '√(πeL'.includes(c)) v *= unary();
      else return v;
    }
  }
  function unary() { if (peek() === '-') { i++; return -unary(); } if (peek() === '+') { i++; return unary(); } return pow(); }
  function pow() { const v = atom(); if (peek() === '^') { i++; return Math.pow(v, unary()); } return v; }
  function atom() {
    const c = peek();
    if (c === '√') { i++; return Math.sqrt(atom()); }
    if (c === 'L') { i++; return Math.log(atom()); }
    if (c === 'π') { i++; return Math.PI; }
    if (c === 'e') { i++; return Math.E; }
    if (c === '(') { i++; const v = expr(); if (s[i++] !== ')') throw 0; return v; }
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/);
    if (!m) throw 0;
    i += m[0].length; return parseFloat(m[0]);
  }
  try { const v = expr(); return i === s.length && isFinite(v) ? v : NaN; } catch (e) { return NaN; }
}
const near = (x, a) => Math.abs(x - a) < 0.006 + 1e-9 * Math.abs(a);
function parallel(u, a) {
  if (u.every(v => Math.abs(v) < 1e-9)) return false;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (Math.abs(u[i] * a[j] - u[j] * a[i]) > 0.01) return false;
  return true;
}

/* ---------- review plan ---------- */
const GAP = [1, 3, 7, 16, 35, 90];
// A right answer on or after its day moves the question one step further away; a miss brings it back tomorrow.
function plan(id, good) {
  const r = st.r[id], t = today();
  if (good && r && r[1] > t) return;
  const k = good ? Math.min(r ? r[0] + 1 : 0, GAP.length - 1) : 0;
  st.r[id] = [k, t + GAP[k]];
}
const dueIds = () => { const t = today(); return Object.keys(st.r).filter(id => CHECKS[id] && st.r[id][1] <= t && !(st.c[id] && st.c[id].m)).sort((a, b) => st.r[a][1] - st.r[b][1]); };
function reviewItems() {
  const r = [];
  Object.keys(st.c).forEach(id => { if (st.c[id] && st.c[id].m && CHECKS[id]) r.push({ t: 'c', id }); });
  ALL.forEach(ls => (ls.practice || []).forEach((it, j) => { const id = ls.key + '-p' + j; if (st.p[id] === 'miss') r.push({ t: 'p', id, ls, it, j }); }));
  return r;
}

/* ---------- top bar and contents ---------- */
function updateTop() {
  const n = ALL.length, d = ALL.filter(isDone).length;
  document.getElementById('pf').style.width = (n ? 100 * d / n : 0) + '%';
  document.getElementById('pt').textContent = d + ' of ' + n + ' lessons done';
  const q = reviewItems().length + dueIds().length;
  document.getElementById('rq').textContent = q ? 'Review (' + q + ')' : 'Review';
}
const PAGES = [['train', 'Practice room'], ['review', 'Review'], ['cheat', 'Cheat sheet']];
function drawToc(cur) {
  const link = (id, t) => '<a class="tm' + (cur === id ? ' on' : '') + '" href="#' + id + '">' + t + '</a>';
  let h = '<label class="kfind"><span>Find a lesson</span><input type="search" id="fq" autocomplete="off" placeholder="Word or topic"></label><div id="fr" hidden></div><div id="tl">' + link('home', 'Course map');
  C.forEach(ch => {
    const open = cur && cur.indexOf(ch.id + '-') === 0;
    h += '<details class="tc"' + (open ? ' open' : '') + '><summary><span class="tn">' + ch.num + '</span><span class="tt">' + ch.title + '</span><span class="tk">' + ch.lessons.filter(isDone).length + '/' + ch.lessons.length + '</span></summary><ol>';
    ch.lessons.forEach(ls => {
      h += '<li><a href="#' + ls.key + '" class="' + (ls.key === cur ? 'on ' : '') + (isDone(ls) ? 'dn' : '') + '"' + (ls.key === cur ? ' aria-current="page"' : '') + '><i class="d L' + ls.lv + '" title="' + LV[ls.lv] + '"></i><span>' + ls.title + '</span>' + (isDone(ls) ? '<b aria-label="done">✓</b>' : '') + '</a></li>';
    });
    h += '</ol></details>';
  });
  h += PAGES.map(p => link(p[0], p[1])).join('');
  h += '<div class="rs"><button type="button" class="ghost" id="rs1">Reset my progress</button><p id="rs2" hidden>This erases every tick, answer and note in this browser. <br><button type="button" id="rsy">Erase progress</button> <button type="button" class="ghost" id="rsn">Keep it</button></p></div></div>';
  toc.innerHTML = h;
  const r1 = toc.querySelector('#rs1'), r2 = toc.querySelector('#rs2');
  r1.addEventListener('click', () => { r2.hidden = false; r1.hidden = true; });
  toc.querySelector('#rsn').addEventListener('click', () => { r2.hidden = true; r1.hidden = false; });
  toc.querySelector('#rsy').addEventListener('click', () => { st = EMPTY(); save(); location.hash = '#home'; route(); });
  const fq = toc.querySelector('#fq'), fr = toc.querySelector('#fr'), tl = toc.querySelector('#tl');
  fq.addEventListener('input', () => {
    const q = fq.value.trim(); tl.hidden = q.length > 1; fr.hidden = q.length < 2;
    if (q.length > 1) { const hits = find(q); fr.innerHTML = hits.length ? hits.map(x => '<a class="kh" href="#' + x.ls.key + '"><b>' + x.ls.title + '</b><small>' + x.ls.ch.num + ' ' + x.ls.ch.title + '</small></a>').join('') : '<p class="fmt">No lesson uses those words.</p>'; }
  });
  const on = toc.querySelector('li a.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
}
let INDEX = null;
const plain = x => String(x).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strings = x => (Array.isArray(x) ? x.map(strings).join(' ') : typeof x === 'string' ? x : x && typeof x === 'object' && x.q ? x.q : '');
function find(q) {
  if (!INDEX) INDEX = ALL.filter(l => !l.practice).map(ls => ({ ls, t: plain(ls.title).toLowerCase(), g: plain(ls.goal || '').toLowerCase(), b: plain(strings((ls.b || []).map(b => b.slice(1)))).toLowerCase() }));
  const w = q.toLowerCase().split(/\s+/);
  return INDEX.map(x => ({ ls: x.ls, s: w.reduce((a, k) => { const v = (x.t.includes(k) ? 12 : 0) + (x.g.includes(k) ? 5 : 0) + Math.min(4, x.b.split(k).length - 1); return a < 0 || !v ? -1 : a + v; }, 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 14);
}

/* ---------- blocks ---------- */
function blockHtml(bl, i) {
  switch (bl[0]) {
    case 'p': return '<p>' + bl[1] + '</p>';
    case 'h': return '<h2>' + bl[1] + '</h2>';
    case 'an': return '<aside class="an"><b class="tg">Picture it</b><div>' + bl[1] + '</div></aside>';
    case 'rule': return '<div class="rule"><b class="tg">' + bl[1] + '</b><div>' + bl[2] + '</div></div>';
    case 'trap': return '<aside class="trap"><b class="tg">Watch out</b><div>' + bl[1] + '</div></aside>';
    case 'viz': return '<figure class="fig"><div class="vzh" data-b="' + i + '"></div>' + (bl[2] ? '<figcaption>' + bl[2] + '</figcaption>' : '') + '</figure>';
    case 'ex': return '<section class="ex" data-b="' + i + '"><b class="tg">Worked example · ' + bl[1] + '</b><div>' + bl[2] + '</div><ol>' + bl[3].map(s => '<li hidden>' + s + '</li>').join('') + '</ol><p class="pr">Before each reveal, try to say the next step yourself.</p><div class="bt"><button type="button" class="b1"></button><button type="button" class="ghost b2">Show all steps</button></div></section>';
    case 'ck': return '<section class="ck" data-b="' + i + '" id="' + bl.id + '"></section>';
    default: return '';
  }
}
function mountEx(el) {
  const li = [...el.querySelectorAll('ol > li')].filter(x => x.parentNode.parentNode === el), b1 = el.querySelector('.b1'), b2 = el.querySelector('.b2'), pr = el.querySelector('.pr');
  let k = 0;
  const lab = () => {
    if (k >= li.length) { b1.hidden = true; b2.hidden = true; pr.hidden = true; return; }
    b1.textContent = 'Show step ' + (k + 1) + ' of ' + li.length;
  };
  b1.addEventListener('click', () => { if (li[k]) li[k].hidden = false; k++; lab(); });
  b2.addEventListener('click', () => { li.forEach(x => { x.hidden = false; }); k = li.length; lab(); });
  lab();
}

// ctx: title, done() when answered, review: a right answer clears the miss, quiet: fresh-number question, not saved, first(good): result of the first try
function mountCheck(el, ck, id, ctx) {
  ctx = ctx || {};
  const prev = ctx.quiet ? {} : st.c[id] || {};
  let h = '<b class="tg">' + (ctx.title || 'Check yourself') + '</b><div class="cq">' + ck.q + '</div>';
  if (ck.k === 'choice') {
    h += '<div class="ops">' + shuffled(ck.o.map((o, j) => '<button type="button" class="op" data-j="' + j + '">' + o[0] + '</button>')).join('') + '</div>';
  } else {
    const labs = ck.k === 'vec' ? (ck.l || ['x', 'y', 'z', 'w'].slice(0, ck.a.length)) : [ck.l || 'Your answer'];
    h += '<div class="ins">' + labs.map((l, j) => '<label>' + l + '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" id="' + id + '-i' + j + '"></label>').join('') + '<button type="button" class="go">Check</button></div><p class="fmt">Type numbers like −2, 1.5, 5/3 or 2√3. Two decimals are enough.' + (ck.par ? ' Any nonzero multiple of the right direction counts.' : '') + '</p>';
  }
  h += '<div class="fb" role="status" aria-live="polite"></div><div class="bt"><button type="button" class="ghost hb" aria-expanded="false">Hint</button><button type="button" class="ghost sb" aria-expanded="false">Show solution</button></div><div class="hn" hidden><b>Hint.</b> ' + ck.hint + '</div><div class="sol" hidden><b>Solution.</b> ' + ck.sol + '</div>';
  el.innerHTML = h;
  const fb = el.querySelector('.fb'), hn = el.querySelector('.hn'), so = el.querySelector('.sol'), hb = el.querySelector('.hb'), sb = el.querySelector('.sb');
  const say = (cls, html) => { fb.className = 'fb ' + cls; fb.innerHTML = html; math(fb); };
  if (prev.s === 'ok' && !ctx.review && !ctx.first) say('ok', '<b>Solved earlier ✓</b> You can try it again any time.');
  let tried = false;
  const first = good => {
    if (tried) return;
    tried = true;
    if (!ctx.quiet) { plan(id, good); save(); }
    if (ctx.first) ctx.first(good);
  };
  const ok = msg => {
    say('ok', '<b>Correct.</b> ' + tidy(msg));
    first(true);
    if (!ctx.quiet) { const c = st.c[id] || {}; c.s = 'ok'; if (ctx.review) c.m = false; st.c[id] = c; save(); }
    if (ctx.done) ctx.done();
    updateTop();
  };
  const no = msg => {
    say('no', '<b>Not yet.</b> ' + msg);
    first(false);
    if (!ctx.quiet) { const c = st.c[id] || {}; c.m = true; st.c[id] = c; save(); updateTop(); }
  };
  if (ck.k === 'choice') {
    el.querySelectorAll('.op').forEach(b => b.addEventListener('click', () => {
      const o = ck.o[+b.dataset.j];
      el.querySelectorAll('.op').forEach(x => x.classList.remove('y', 'n'));
      b.classList.add(o[1] ? 'y' : 'n');
      if (o[1]) ok(o[2]); else no(o[2] + ' Try another option.');
    }));
  } else {
    const ins = [...el.querySelectorAll('.ins input')];
    const go = () => {
      const v = ins.map(x => num(x.value));
      if (v.some(isNaN)) { say('mid', 'Type a number in every box, like −2, 1.5, 5/3 or 2√3.'); return; }
      const want = ck.k === 'vec' ? ck.a : [ck.a];
      const right = ck.par ? parallel(v, want) : v.every((x, j) => near(x, want[j]));
      if (right) { ok(ck.ok); return; }
      const hit = (ck.miss || []).find(m => { const w = Array.isArray(m[0]) ? m[0] : [m[0]]; return w.length === v.length && v.every((x, j) => near(x, w[j])); });
      no(hit ? hit[1] : 'Check each step again, or open the hint.');
    };
    el.querySelector('.go').addEventListener('click', go);
    ins.forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }));
  }
  hb.addEventListener('click', () => { hn.hidden = !hn.hidden; hb.setAttribute('aria-expanded', String(!hn.hidden)); });
  sb.addEventListener('click', () => {
    so.hidden = !so.hidden; sb.setAttribute('aria-expanded', String(!so.hidden));
    if (so.hidden) return;
    first(false);
    if (!ctx.quiet) { const c = st.c[id] || {}; if (c.s !== 'ok') { c.s = 'shown'; c.m = true; st.c[id] = c; save(); } }
    if (ctx.done) ctx.done();
    updateTop();
  });
}

/* ---------- fresh-number drills ---------- */
const streak = d => (st.g[d.id] || [0, 0, 0])[2];
const mastered = d => streak(d) >= 3;
const run3 = d => { const k = streak(d); return k >= 3 ? k + ' right in a row ✓' : k ? k + ' right in a row, aim for 3' : 'Aim for 3 right in a row'; };
function countDrill(d, good) { const g = st.g[d.id] || [0, 0, 0]; st.g[d.id] = [g[0] + 1, g[1] + (good ? 1 : 0), good ? g[2] + 1 : 0]; save(); }
let DN = 0;
function mountDrill(el, d) {
  el.innerHTML = '<div class="kdh"><span class="lv L' + d.lv + '">' + LV[d.lv] + '</span><b>' + d.title + '</b><span class="kst"></span></div><section class="ck"></section><div class="bt"><button type="button" class="nw">New numbers</button></div>';
  const say = () => { el.querySelector('.kst').textContent = run3(d); };
  const deal = () => {
    const box = el.querySelector('.ck');
    mountCheck(box, window.K.ask(d), 'dr' + (++DN), { title: 'Fresh numbers', quiet: true, first: g => { countDrill(d, g); say(); } });
    math(box);
  };
  el.querySelector('.nw').addEventListener('click', () => { deal(); const i = el.querySelector('.ck input, .ck .op'); if (i) i.focus({ preventScroll: true }); });
  say(); deal(); math(el.querySelector('.kdh'));
}
const drillList = list => list.map(d => '<details class="kd" data-d="' + d.id + '"><summary><i class="d L' + d.lv + '" title="' + LV[d.lv] + '"></i><span>' + d.title + '</span><small>' + (mastered(d) ? '✓ ' : '') + (streak(d) ? streak(d) + ' in a row' : LV[d.lv]) + '</small></summary><div class="kdb"></div></details>').join('');
function wireDrills(root) {
  root.querySelectorAll('.kd').forEach(el => el.addEventListener('toggle', () => { const b = el.querySelector('.kdb'); if (el.open && !b.firstChild) mountDrill(b, DRILL[el.dataset.d]); }));
}

/* ---------- a session: one question at a time, then a score ---------- */
function runSession(el, items, o) {
  o = o || {};
  const res = [];
  let i = 0;
  const from = it => (it.t === 'c' ? CHECKS[it.id].ls : it.t === 'g' ? it.d.ls : it.ls);
  function step() {
    if (i >= items.length) return end();
    const it = items[i], ls = from(it);
    el.innerHTML = '<div class="kse"><div class="ksh"><b>Question ' + (i + 1) + ' of ' + items.length + '</b><span class="pbar"><i style="width:' + (100 * i / items.length) + '%"></i></span></div><section class="ck' + (it.t === 'p' ? ' pq' : '') + '"></section><div class="bt"><button type="button" class="nq ghost">Skip</button></div></div>';
    const box = el.querySelector('.ck'), nq = el.querySelector('.nq');
    res[i] = null;
    const ready = () => { nq.className = 'nq'; nq.textContent = i + 1 < items.length ? 'Next question' : 'See the result'; };
    const first = g => { res[i] = g; if (it.t === 'g') countDrill(it.d, g); };
    if (it.t === 'c') mountCheck(box, CHECKS[it.id].ck, it.id, { title: LV[ls.lv], review: o.review, first, done: ready });
    else if (it.t === 'g') mountCheck(box, window.K.ask(it.d), 'dr' + (++DN), { title: LV[it.d.lv] + ' · fresh numbers', quiet: true, first, done: ready });
    else { box.innerHTML = practiceBody(it.it, ''); mountPractice(box, it.id, () => { res[i] = st.p[it.id] === 'got'; ready(); }, false); }
    nq.addEventListener('click', () => { i++; step(); el.scrollIntoView({ block: 'nearest' }); });
    math(box);
  }
  function end() {
    const right = res.filter(x => x).length, seen = res.filter(x => x !== null).length, bad = [...new Set(items.filter((_, j) => res[j] === false).map(from))];
    let h = '<div class="kse"><p class="big2">' + right + ' of ' + items.length + ' right at the first try</p>';
    if (seen < items.length) h += '<p>You skipped ' + (items.length - seen) + '.</p>';
    h += bad.length ? '<p>Go back to ' + (bad.length === 1 ? 'this lesson' : 'these lessons') + ' before your next session:</p><ul class="kbk">' + bad.map(l => '<li><a href="#' + l.key + '">' + l.ch.num + ' · ' + l.title + '</a></li>').join('') + '</ul>' : seen === items.length ? '<p>Nothing to go back to. Try a harder level or another chapter next.</p>' : '';
    el.innerHTML = h + '</div>';
    math(el); updateTop();
    if (o.end) o.end();
  }
  step();
}

const practiceBody = (it, n) => '<span class="lv L' + it[0] + '">' + LV[it[0]] + '</span><div class="cq">' + n + it[1] + '</div><div class="bt"><button type="button" class="ghost hb">Hint</button><button type="button" class="ghost sb">Solution</button></div><div class="hn" hidden><b>Hint.</b> ' + it[2] + '</div><div class="sol" hidden><b>Solution.</b> ' + it[3] + '</div><div class="rate" hidden>How did you do? <button type="button" class="g">I got it</button><button type="button" class="ghost m">I missed it</button></div><p class="rated"></p>';
const practiceHtml = ls => ls.practice.map((it, j) => '<section class="pq" data-p="' + j + '">' + practiceBody(it, '<b>Q' + (j + 1) + '.</b> ') + '</section>').join('');
function mountPractice(el, id, onRate, review) {
  const hn = el.querySelector('.hn'), so = el.querySelector('.sol'), rate = el.querySelector('.rate'), rated = el.querySelector('.rated');
  const show = () => {
    const v = st.p[id];
    rated.className = 'rated' + (v === 'got' ? ' g' : v === 'miss' ? ' m' : '');
    rated.textContent = v === 'got' ? (review ? 'Cleared from your review queue ✓' : 'Marked: got it ✓') : v === 'miss' ? 'Marked: missed. It is in your review queue.' : '';
  };
  const mark = v => { st.p[id] = v; save(); show(); if (onRate) onRate(); updateTop(); };
  el.querySelector('.hb').addEventListener('click', () => { hn.hidden = !hn.hidden; });
  el.querySelector('.sb').addEventListener('click', () => { so.hidden = !so.hidden; if (!so.hidden) rate.hidden = false; });
  el.querySelector('.g').addEventListener('click', () => mark('got'));
  el.querySelector('.m').addEventListener('click', () => mark('miss'));
  if (review) { el.querySelector('.m').textContent = 'Still missed it'; el.querySelector('.g').textContent = 'Got it now'; }
  show();
}

/* ---------- views ---------- */
function markDone(ls) {
  if (!st.d[ls.key]) { st.d[ls.key] = 1; save(); drawToc(ls.key); }
  const dn = document.getElementById('dn'); if (dn) dn.hidden = false;
  updateTop();
}
// One question from an earlier lesson: something due if there is any, else a lesson finished a while ago.
function warmUp(ls) {
  const i = ALL.indexOf(ls), early = id => ALL.indexOf(CHECKS[id].ls) < i - 1;
  const due = dueIds().filter(early); if (due.length) return due[0];
  const old = Object.keys(CHECKS).filter(id => isDone(CHECKS[id].ls) && early(id));
  return old.length > 2 ? old[Math.floor(Math.random() * old.length)] : null;
}
function viewLesson(ls) {
  st.last = ls.key; save();
  const ch = ls.ch, i = ALL.indexOf(ls), prev = ALL[i - 1], next = ALL[i + 1];
  const nLessons = ch.lessons.filter(x => !x.practice).length, wu = ls.practice ? null : warmUp(ls);
  const rules = (ls.b || []).filter(b => b[0] === 'rule'), chd = ls.practice ? ch.lessons.flatMap(x => x.dr) : [];
  let h = '<article class="sheet">';
  h += '<p class="crumb"><a href="#home">Course map</a><span>›</span>' + ch.num + ' ' + ch.title + '<span>›</span>' + (ls.practice ? 'Practice set' : 'Lesson ' + (ls.li + 1) + ' of ' + nLessons) + '</p>';
  h += '<span class="lv L' + ls.lv + '">' + LV[ls.lv] + '</span><h1>' + ls.title + '</h1>';
  if (ls.goal) h += '<p class="goal">' + ls.goal + '</p>';
  if (wu) h += '<details class="kbox" id="wu"><summary><b>Warm-up</b> One question from an earlier lesson, from memory</summary><div class="kdb"></div></details>';
  h += ls.practice ? practiceHtml(ls) : (ls.b || []).map(blockHtml).join('');
  h += '<div class="done" id="dn"' + (isDone(ls) ? '' : ' hidden') + '>' + (ls.practice ? 'Practice set complete ✓' : 'Lesson complete ✓') + '</div>';
  if (ls.dr.length) h += '<h2>Practise until it is easy</h2><p>New numbers every time, marked straight away. Three right in a row means you have it.</p><div id="ld">' + ls.dr.map(() => '<div class="kdr"></div>').join('') + '</div>';
  if (chd.length) h += '<h2>Fresh numbers for this chapter</h2><p>These never run out. Open one, or let the practice room mix them for you.</p>' + drillList(chd);
  if (ls.practice) h += '<div class="bt"><a class="kbtn" href="#train-' + ch.id + '">Take a mixed test on this chapter</a></div>';
  if (!ls.practice) h += '<details class="kbox" id="sy"><summary><b>Say it back</b> Explain this lesson in your own words</summary><div class="kdb"><label for="nt">Write it as if a friend asked you. One or two sentences are enough.</label><textarea id="nt" rows="3"></textarea><p class="fmt" id="ns">Saved in this browser as you type. Your notes also appear on the cheat sheet.</p>' + (rules.length ? '<button type="button" class="ghost" id="cp">Compare with the lesson</button><div id="cr" hidden>' + rules.map(r => blockHtml(r, 0)).join('') + '</div>' : '') + '</div></details>';
  h += '<nav class="pn" aria-label="Lesson navigation">' + (prev ? '<a class="bk" href="#' + prev.key + '">← Back</a>' : '<a class="bk" href="#home">← Course map</a>');
  h += next ? '<a class="nx" id="nx" href="#' + next.key + '">' + (next.ch !== ch ? 'Next chapter: ' + next.ch.num + ' ' + next.ch.title : 'Next: ' + next.title) + ' →</a>' : '<a class="nx" id="nx" href="#review">Finish: open your review →</a>';
  h += '</nav></article>';
  main.innerHTML = h;
  const ids = checkIds(ls);
  const resolve = () => { if (ids.length && ids.every(id => st.c[id] && (st.c[id].s === 'ok' || st.c[id].s === 'shown'))) markDone(ls); };
  main.querySelectorAll('[data-b]').forEach(el => {
    const bl = ls.b[+el.dataset.b];
    if (bl[0] === 'viz' && VIZ[bl[1]]) { try { VIZ[bl[1]](el, bl[3] || {}); } catch (e) { el.textContent = 'This picture could not be drawn.'; } }
    else if (bl[0] === 'ex') mountEx(el);
    else if (bl[0] === 'ck') mountCheck(el, bl[1], bl.id, { done: resolve });
  });
  if (ls.practice) {
    const rateAll = () => { if (ls.practice.every((_, j) => st.p[ls.key + '-p' + j])) markDone(ls); };
    main.querySelectorAll('.pq').forEach(el => mountPractice(el, ls.key + '-p' + el.dataset.p, rateAll, false));
  }
  if (wu) {
    const w = document.getElementById('wu'), b = w.querySelector('.kdb');
    w.addEventListener('toggle', () => {
      if (!w.open || b.firstChild) return;
      const src = CHECKS[wu].ls;
      b.innerHTML = '<p class="from">From <a href="#' + src.key + '">' + src.ch.num + ' · ' + src.title + '</a></p><section class="ck"></section>';
      mountCheck(b.querySelector('.ck'), CHECKS[wu].ck, 'wu-' + wu, { title: 'Warm-up', quiet: true, first: g => { plan(wu, g); if (!g) st.c[wu] = Object.assign(st.c[wu] || {}, { m: true }); save(); } });
      math(b);
    });
  }
  main.querySelectorAll('.kdr').forEach((el, j) => mountDrill(el, ls.dr[j]));
  wireDrills(main);
  const nt = document.getElementById('nt');
  if (nt) {
    nt.value = st.n[ls.key] || '';
    if (nt.value) document.getElementById('sy').open = true;
    nt.addEventListener('input', () => { if (nt.value.trim()) st.n[ls.key] = nt.value; else delete st.n[ls.key]; save(); });
    const cp = document.getElementById('cp');
    if (cp) cp.addEventListener('click', () => { const r = document.getElementById('cr'); r.hidden = !r.hidden; cp.textContent = r.hidden ? 'Compare with the lesson' : 'Hide the rule'; });
  }
  document.getElementById('nx').addEventListener('click', () => { if (!ids.length && !ls.practice) markDone(ls); });
  math(main);
}

function viewHome() {
  const n = ALL.length, d = ALL.filter(isDone).length;
  const firstOpen = ALL.find(x => !isDone(x)) || ALL[0];
  const cont = BY[st.last] && !isDone(BY[st.last]) ? BY[st.last] : firstOpen;
  const nPr = ALL.filter(x => x.practice).length, due = dueIds().length, miss = reviewItems().length;
  let h = '<article class="sheet">';
  h += '<div class="hero' + (META.hero ? '' : ' solo') + '"><div><h1>' + (META.headline || TITLE) + '</h1><p class="lead">' + (META.lead ? META.lead + ' ' : '') + C.length + (C.length === 1 ? ' chapter, ' : ' chapters, ') + (n - nPr) + ' short lessons and ' + nPr + ' practice sets, from beginner to extreme. Every lesson gives you one idea, a picture to hang it on, a worked example you reveal step by step, and a question that checks you really got it.</p>';
  h += '<p class="big2">' + d + ' of ' + n + ' lessons done</p><div class="pbar"><i style="width:' + (100 * d / n) + '%"></i></div>';
  h += '<div class="bt"><a class="nxb" href="#' + cont.key + '"><button type="button" tabindex="-1">' + (d ? 'Continue: ' + cont.title : 'Start lesson 1') + '</button></a></div><p class="fmt">Your progress is saved in this browser only.</p></div>';
  h += (META.hero ? '<figure class="fig" style="margin:0"><div class="vzh one" id="hv"></div><figcaption>' + (META.hero.caption || '') + '</figcaption></figure>' : '') + '</div>';
  h += '<div class="kto"><a href="#review"><b>' + (due + miss ? due + miss + ' to review today' : 'Nothing to review today') + '</b><span>' + (due + miss ? miss + ' missed, ' + due + ' due again. Do these before a new lesson.' : 'Questions you answer come back after 1, 3, 7, 16 and 35 days.') + '</span></a><a href="#train"><b>Practice room</b><span>' + (DR.length ? DR.length + ' question types with new numbers every time, and tests you build yourself.' : 'Build your own test from any chapters.') + '</span></a><a href="#cheat"><b>Cheat sheet</b><span>Every rule and every classic mistake, by chapter. Cover them and test yourself.</span></a></div>';
  const BI = META.bigIdea;
  if (BI && BI.items && BI.items.length) h += '<h2>' + (BI.title || 'The big idea') + '</h2>' + (BI.text ? '<p>' + BI.text + '</p>' : '') + '<div class="chain">' + BI.items.map(c => '<span class="c">' + c[0] + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</span>').join('<span class="eqv" aria-hidden="true">' + (BI.joiner || '→') + '</span>') + '</div>';
  h += '<h2>Chapters</h2><div class="chs">';
  C.forEach(ch => {
    const dn = ch.lessons.filter(isDone).length, tot = ch.lessons.length, nx = ch.lessons.find(x => !isDone(x)) || ch.lessons[0];
    h += '<a class="chc" href="#' + nx.key + '"><span class="n">' + ch.num + '</span><h3>' + ch.title + '</h3><p>' + ch.blurb + '</p><div class="pbar"><i style="width:' + (100 * dn / tot) + '%"></i></div><span class="k">' + dn + ' of ' + tot + ' done · ' + (dn === tot ? 'Review it' : dn ? 'Continue' : 'Start') + ' →</span></a>';
  });
  h += '</div><h2>How to use each lesson</h2><ol class="how"><li><b>Read the idea</b>Short, in plain words. The yellow box gives you a picture to hang it on.</li><li><b>Play with the picture</b>Move every control and guess what will happen first.</li><li><b>Predict each step</b>Worked examples open one step at a time. Say the next step before you reveal it.</li><li><b>Answer the check</b>You get marked straight away. A miss goes to your review.</li><li><b>Practise with new numbers</b>Repeat a question type until you get three right in a row.</li><li><b>Say it back</b>Explain the lesson in your own words, then compare with the rule.</li><li><b>Review first, next day</b>Old questions return just before you would forget them.</li></ol>';
  h += '</article>';
  main.innerHTML = h;
  const hv = document.getElementById('hv');
  if (META.hero && VIZ[META.hero.viz]) { try { VIZ[META.hero.viz](hv, META.hero.opts || {}); } catch (e) { /* ignore */ } }
  main.querySelectorAll('.nxb').forEach(a => { a.style.textDecoration = 'none'; });
  math(main);
}

function viewReview() {
  const items = reviewItems(), due = dueIds();
  let h = '<article class="sheet"><p class="crumb"><a href="#home">Course map</a><span>›</span>Review</p><h1>Review</h1>';
  h += '<p class="goal">Do this before you start a new lesson. Answer from memory: the effort of recalling is what makes it stay.</p>';
  h += '<h2>Due today</h2>' + (due.length ? '<p>' + due.length + (due.length === 1 ? ' question is' : ' questions are') + ' due. A right answer moves a question to 3, 7, 16, 35, then 90 days later. A wrong one comes back tomorrow.</p><div class="bt"><button type="button" id="dq">Start ' + (due.length > 12 ? 'with the first 12' : 'the review') + '</button></div><div id="dx"></div>' : '<p class="empty">Nothing is due today. Questions you answer come back after 1, 3, 7, 16, 35 and 90 days.</p>');
  h += '<h2>Questions you missed</h2>' + (items.length ? '<p>Solve each again without looking back. A check you now answer correctly leaves the list.</p>' : '<p class="empty">Nothing here. Every question you miss, or open the solution for, lands here.</p>');
  h += '<div id="rv"></div><h2>Mixed quiz</h2><p>Eight random check questions from lessons you have finished, or from the whole course if you have finished fewer than eight. Mixing topics makes you choose the method, as an exam does.</p><div class="bt"><button type="button" id="mq">Start a mixed quiz</button></div><div id="mx"></div></article>';
  main.innerHTML = h;
  const rv = document.getElementById('rv');
  items.forEach(it => {
    const box = document.createElement('div');
    if (it.t === 'c') {
      const c = CHECKS[it.id];
      box.innerHTML = '<p class="from">From <a href="#' + c.ls.key + '">' + c.ls.ch.num + ' · ' + c.ls.title + '</a></p><section class="ck"></section>';
      rv.appendChild(box);
      mountCheck(box.querySelector('.ck'), c.ck, it.id, { review: true });
    } else {
      box.innerHTML = '<p class="from">From <a href="#' + it.ls.key + '">' + it.ls.ch.num + ' · Practice set</a></p>' + '<section class="pq ck">' + practiceBody(it.it, '') + '</section>';
      rv.appendChild(box);
      mountPractice(box.querySelector('.pq'), it.id, null, true);
    }
  });
  const dq = document.getElementById('dq');
  if (dq) dq.addEventListener('click', () => { dq.hidden = true; runSession(document.getElementById('dx'), due.slice(0, 12).map(id => ({ t: 'c', id })), { end: () => { if (dueIds().length) { dq.hidden = false; dq.textContent = 'Reload for the rest'; dq.addEventListener('click', route, { once: true }); } } }); });
  const mq = document.getElementById('mq');
  mq.addEventListener('click', () => {
    const done = Object.keys(CHECKS).filter(id => isDone(CHECKS[id].ls));
    const pool = done.length >= 8 ? done : Object.keys(CHECKS);
    runSession(document.getElementById('mx'), shuffled(pool.slice()).slice(0, 8).map(id => ({ t: 'c', id })));
    mq.textContent = 'New mixed quiz';
  });
  math(main);
}

function viewTrain(only) {
  const nPr = ALL.reduce((a, l) => a + (l.practice || []).length, 0);
  const radio = (name, list, on) => list.map(([v, t]) => '<label class="kch"><input type="radio" name="' + name + '" value="' + v + '"' + (v === on ? ' checked' : '') + '><span>' + t + '</span></label>').join('');
  const tick = (name, list, on) => list.map(([v, t]) => '<label class="kch"><input type="checkbox" name="' + name + '" value="' + v + '"' + (on(v) ? ' checked' : '') + '><span>' + t + '</span></label>').join('');
  let h = '<article class="sheet"><p class="crumb"><a href="#home">Course map</a><span>›</span>Practice room</p><h1>Practice room</h1><p class="goal">Build a test, get it marked, and see which lessons to go back to.</p>';
  h += '<form id="bf"><fieldset><legend>Chapters</legend>' + tick('ch', C.map(c => [c.id, c.num + ' ' + c.title]), v => !only || v === only) + '<button type="button" class="ghost" id="fl">' + (only ? 'Pick all' : 'Clear all') + '</button></fieldset>';
  h += '<fieldset><legend>Level</legend>' + tick('lv', [1, 2, 3, 4].map(k => [String(k), LV[k]]), () => true) + '</fieldset>';
  h += '<fieldset><legend>Kinds of question</legend>' + tick('ty', (DR.length ? [['g', 'Fresh numbers']] : []).concat([['c', 'Lesson checks']], nPr ? [['p', 'Longer problems you mark yourself']] : []), v => v !== 'p') + '</fieldset>';
  h += '<fieldset><legend>Length</legend>' + radio('len', [['5', '5 questions'], ['10', '10 questions'], ['20', '20 questions']], '10') + '</fieldset>';
  h += '<div class="bt"><button type="submit">Start the test</button></div><p class="fmt" id="bm" role="status"></p></form><div id="ts"></div>';
  if (DR.length) h += '<h2>Drill one question type</h2><p>' + DR.length + ' types. The numbers change every time, so you can repeat one until it is easy.</p>' + C.map(c => { const l = c.lessons.flatMap(x => x.dr); return l.length ? '<h3 class="kh3">' + c.num + ' ' + c.title + '</h3>' + drillList(l) : ''; }).join('');
  main.innerHTML = h + '</article>';
  const f = document.getElementById('bf'), ts = document.getElementById('ts'), bm = document.getElementById('bm'), fl = document.getElementById('fl');
  const val = n => [...f.querySelectorAll('[name=' + n + ']:checked')].map(x => x.value);
  fl.addEventListener('click', () => { const b = [...f.querySelectorAll('[name=ch]')], on = b.every(x => x.checked); b.forEach(x => { x.checked = !on; }); fl.textContent = on ? 'Pick all' : 'Clear all'; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const ch = val('ch'), lv = val('lv').map(Number), ty = val('ty'), len = +val('len')[0], pools = [];
    const inn = l => ch.includes(l.ch.id);
    if (ty.includes('g')) pools.push(shuffled(DR.filter(d => d.ls && inn(d.ls) && lv.includes(d.lv)).map(d => ({ t: 'g', d }))));
    if (ty.includes('c')) pools.push(shuffled(Object.keys(CHECKS).filter(id => inn(CHECKS[id].ls) && lv.includes(CHECKS[id].ls.lv)).map(id => ({ t: 'c', id }))));
    if (ty.includes('p')) pools.push(shuffled(ALL.filter(l => l.practice && inn(l)).flatMap(ls => ls.practice.map((it, j) => ({ t: 'p', id: ls.key + '-p' + j, ls, it, j })).filter(x => lv.includes(x.it[0])))));
    const pick = [];
    while (pick.length < len && pools.some(p => p.length)) pools.forEach(p => { if (p.length && pick.length < len) pick.push(p.pop()); });
    if (!pick.length) { bm.textContent = 'No question fits these choices. Tick at least one chapter, one level and one kind.'; return; }
    bm.textContent = pick.length < len ? 'Only ' + pick.length + ' questions fit these choices.' : '';
    runSession(ts, shuffled(pick), {}); ts.scrollIntoView({ block: 'start' });
  });
  wireDrills(main);
  math(main);
}

function viewCheat() {
  let h = '<article class="sheet"><p class="crumb"><a href="#home">Course map</a><span>›</span>Cheat sheet</p><h1>Cheat sheet</h1><p class="goal">Every rule and classic mistake, by chapter. Cover the rules, say each one aloud, then tap to check yourself.</p><div class="bt"><button type="button" id="cv" aria-pressed="false">Cover the rules</button></div>';
  h += C.map((ch, i) => '<details class="kbox kcs" data-i="' + i + '"' + (i ? '' : ' open') + '><summary><b>' + ch.num + '</b> ' + ch.title + '</summary><div class="kdb"></div></details>').join('') + '</article>';
  main.innerHTML = h;
  const sheet = main.querySelector('.sheet'), cv = document.getElementById('cv');
  const fill = el => {
    const b = el.querySelector('.kdb'); if (!el.open || b.firstChild) return;
    b.innerHTML = C[+el.dataset.i].lessons.filter(l => !l.practice).map(l => {
      const r = l.b.filter(x => x[0] === 'rule'), t = l.b.filter(x => x[0] === 'trap');
      return r.length || t.length || st.n[l.key] ? '<section class="kcl"><h3><a href="#' + l.key + '">' + l.title + '</a></h3>' + r.map(x => blockHtml(x, 0)).join('') + t.map(x => blockHtml(x, 0)).join('') + (st.n[l.key] ? '<div class="kmy"><b class="tg">Your words</b><p></p></div>' : '') + '</section>' : '';
    }).join('');
    const own = C[+el.dataset.i].lessons.filter(l => st.n[l.key]);
    b.querySelectorAll('.kmy p').forEach((p, j) => { p.textContent = st.n[own[j].key]; });
    math(b);
  };
  main.querySelectorAll('.kcs').forEach(el => { el.addEventListener('toggle', () => fill(el)); fill(el); });
  cv.addEventListener('click', () => { const on = sheet.classList.toggle('cover'); cv.textContent = on ? 'Show all rules' : 'Cover the rules'; cv.setAttribute('aria-pressed', String(on)); sheet.querySelectorAll('.seen').forEach(x => x.classList.remove('seen')); });
  sheet.addEventListener('click', e => { const r = e.target.closest('.rule'); if (r && sheet.classList.contains('cover')) r.classList.toggle('seen'); });
  math(main);
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home', name = h.split('-')[0];
  document.body.classList.remove('navopen');
  let cur = h, t = '';
  if (BY[h]) { viewLesson(BY[h]); t = BY[h].title; }
  else if (h === 'review') { viewReview(); t = 'Review'; }
  else if (h === 'cheat') { viewCheat(); t = 'Cheat sheet'; }
  else if (name === 'train') { const c = h.slice(6); viewTrain(C.some(x => x.id === c) ? c : ''); cur = 'train'; t = 'Practice room'; }
  else { viewHome(); cur = 'home'; }
  drawToc(cur);
  document.title = (t ? plain(t).replace(/\$/g, '') + ' · ' : '') + TITLE;
  updateTop();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.querySelectorAll('.brand').forEach(b => { b.textContent = TITLE; });
document.getElementById('menu').addEventListener('click', () => document.body.classList.toggle('navopen'));
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.closest && t.closest('svg'))) return;
  if (e.key === 'ArrowRight') { const n = document.getElementById('nx'); if (n) { n.click(); location.hash = n.getAttribute('href'); } }
  if (e.key === 'ArrowLeft') { const b = document.querySelector('.pn .bk'); if (b) location.hash = b.getAttribute('href'); }
});
if (!C.length) main.innerHTML = '<article class="sheet"><p>The lessons did not load. Reload the page to try again.</p></article>';
else route();
}
