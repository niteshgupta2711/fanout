{
const META = window.META || {};
const TITLE = META.title || 'Course';
const KEY = META.key || ('course-' + TITLE.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-v1');
const LV = ['Practice', 'Beginner', 'Core', 'Advanced', 'Extreme'];
const C = window.COURSE || [];
const VIZ = window.VIZ || {};
const main = document.getElementById('main'), toc = document.getElementById('toc');

let st = { d: {}, c: {}, p: {}, last: '' };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') st = Object.assign(st, s); } catch (e) { /* storage unavailable */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } };

const ALL = [], BY = {}, CHECKS = {};
C.forEach((ch, ci) => {
  if (ch.practice && ch.practice.length) ch.lessons.push({ id: 'practice', lv: 0, title: 'Practice set', goal: 'Mixed questions, easy to extreme. Solve each on paper, then reveal. Mark the ones you missed: they go to your review queue.', practice: ch.practice });
  ch.lessons.forEach((ls, li) => {
    ls.key = ch.id + '-' + ls.id; ls.ch = ch; ls.ci = ci; ls.li = li;
    ALL.push(ls); BY[ls.key] = ls;
    let k = 0;
    (ls.b || []).forEach(bl => { if (bl[0] === 'ck') { bl.id = ls.key + '-k' + (k++); CHECKS[bl.id] = { ck: bl[1], ls }; } });
  });
});
const checkIds = ls => (ls.b || []).filter(b => b[0] === 'ck').map(b => b.id);
const isDone = ls => !!st.d[ls.key];

// The right option comes first in the course files, so mix the options for display.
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
/* Reads typed answers: 3, -1.5, 5/3, 2√3, √3/2, sqrt(2)/2, (1+√5)/2. A tiny parser, never eval. */
function num(s) {
  s = String(s).trim().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '').replace(/,$/, '').replace(/sqrt/gi, '√');
  if (!s) return NaN;
  let i = 0;
  const peek = () => s[i];
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const o = s[i++]; const w = term(); v = o === '+' ? v + w : v - w; } return v; }
  function term() {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === '*' || c === '/') { i++; const w = unary(); v = c === '*' ? v * w : v / w; }
      else if (c === '√' || c === '(') v *= unary();
      else return v;
    }
  }
  function unary() { if (peek() === '-') { i++; return -unary(); } if (peek() === '+') { i++; return unary(); } return atom(); }
  function atom() {
    const c = peek();
    if (c === '√') { i++; return Math.sqrt(atom()); }
    if (c === '(') { i++; const v = expr(); if (s[i++] !== ')') throw 0; return v; }
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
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

/* ---------- top bar and contents ---------- */
function reviewItems() {
  const r = [];
  Object.keys(st.c).forEach(id => { if (st.c[id] && st.c[id].m && CHECKS[id]) r.push({ t: 'c', id }); });
  ALL.forEach(ls => (ls.practice || []).forEach((it, j) => { const id = ls.key + '-p' + j; if (st.p[id] === 'miss') r.push({ t: 'p', id, ls, it, j }); }));
  return r;
}
function updateTop() {
  const n = ALL.length, d = ALL.filter(isDone).length;
  document.getElementById('pf').style.width = (n ? 100 * d / n : 0) + '%';
  document.getElementById('pt').textContent = d + ' of ' + n + ' lessons done';
  const q = reviewItems().length;
  document.getElementById('rq').textContent = q ? 'Review (' + q + ')' : 'Review';
}
function drawToc(cur) {
  let h = '<a class="tm' + (cur === 'home' ? ' on' : '') + '" href="#home">Course map</a>';
  C.forEach(ch => {
    const open = cur && cur.indexOf(ch.id + '-') === 0;
    h += '<details class="tc"' + (open ? ' open' : '') + '><summary><span class="tn">' + ch.num + '</span><span class="tt">' + ch.title + '</span><span class="tk">' + ch.lessons.filter(isDone).length + '/' + ch.lessons.length + '</span></summary><ol>';
    ch.lessons.forEach(ls => {
      h += '<li><a href="#' + ls.key + '" class="' + (ls.key === cur ? 'on ' : '') + (isDone(ls) ? 'dn' : '') + '"' + (ls.key === cur ? ' aria-current="page"' : '') + '><i class="d L' + ls.lv + '" title="' + LV[ls.lv] + '"></i><span>' + ls.title + '</span>' + (isDone(ls) ? '<b aria-label="done">✓</b>' : '') + '</a></li>';
    });
    h += '</ol></details>';
  });
  h += '<a class="tm' + (cur === 'review' ? ' on' : '') + '" href="#review">Review queue</a>';
  h += '<div class="rs"><button type="button" class="ghost" id="rs1">Reset my progress</button><p id="rs2" hidden>This erases every tick and answer in this browser. <br><button type="button" id="rsy">Erase progress</button> <button type="button" class="ghost" id="rsn">Keep it</button></p></div>';
  toc.innerHTML = h;
  const r1 = toc.querySelector('#rs1'), r2 = toc.querySelector('#rs2');
  r1.addEventListener('click', () => { r2.hidden = false; r1.hidden = true; });
  toc.querySelector('#rsn').addEventListener('click', () => { r2.hidden = true; r1.hidden = false; });
  toc.querySelector('#rsy').addEventListener('click', () => { st = { d: {}, c: {}, p: {}, last: '' }; save(); location.hash = '#home'; route(); });
  const on = toc.querySelector('li a.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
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
  const li = [...el.querySelectorAll('li')], b1 = el.querySelector('.b1'), b2 = el.querySelector('.b2'), pr = el.querySelector('.pr');
  let k = 0;
  const lab = () => {
    if (k >= li.length) { b1.hidden = true; b2.hidden = true; pr.hidden = true; return; }
    b1.textContent = 'Show step ' + (k + 1) + ' of ' + li.length;
  };
  b1.addEventListener('click', () => { if (li[k]) li[k].hidden = false; k++; lab(); });
  b2.addEventListener('click', () => { li.forEach(x => { x.hidden = false; }); k = li.length; lab(); });
  lab();
}

function mountCheck(el, ck, id, ctx) {
  ctx = ctx || {};
  const prev = st.c[id] || {};
  let h = '<b class="tg">' + (ctx.title || 'Check yourself') + '</b><div class="cq">' + ck.q + '</div>';
  if (ck.k === 'choice') {
    h += '<div class="ops">' + shuffled(ck.o.map((o, j) => '<button type="button" class="op" data-j="' + j + '">' + o[0] + '</button>')).join('') + '</div>';
  } else {
    const labs = ck.k === 'vec' ? (ck.l || ['x', 'y', 'z', 'w'].slice(0, ck.a.length)) : [ck.l || 'Your answer'];
    h += '<div class="ins">' + labs.map((l, j) => '<label>' + l + '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" id="' + id + '-i' + j + '"></label>').join('') + '<button type="button" class="go">Check</button></div><p class="fmt">Type numbers like −2, 1.5, 5/3 or 2√3.' + (ck.par ? ' Any nonzero multiple of the right direction counts.' : '') + '</p>';
  }
  h += '<div class="fb" role="status" aria-live="polite"></div><div class="bt"><button type="button" class="ghost hb" aria-expanded="false">Hint</button><button type="button" class="ghost sb" aria-expanded="false">Show solution</button></div><div class="hn" hidden><b>Hint.</b> ' + ck.hint + '</div><div class="sol" hidden><b>Solution.</b> ' + ck.sol + '</div>';
  el.innerHTML = h;
  const fb = el.querySelector('.fb'), hn = el.querySelector('.hn'), so = el.querySelector('.sol'), hb = el.querySelector('.hb'), sb = el.querySelector('.sb');
  const say = (cls, html) => { fb.className = 'fb ' + cls; fb.innerHTML = html; math(fb); };
  if (prev.s === 'ok' && !ctx.review) say('ok', '<b>Solved earlier ✓</b> You can try it again any time.');
  const ok = msg => {
    say('ok', '<b>Correct.</b> ' + (msg || ''));
    const c = st.c[id] || {}; c.s = 'ok'; if (ctx.review) c.m = false; st.c[id] = c; save();
    if (ctx.done) ctx.done(); updateTop();
  };
  const no = msg => {
    say('no', '<b>Not yet.</b> ' + msg);
    const c = st.c[id] || {}; c.m = true; st.c[id] = c; save(); updateTop();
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
    if (!so.hidden) {
      const c = st.c[id] || {};
      if (c.s !== 'ok') { c.s = 'shown'; c.m = true; st.c[id] = c; save(); if (ctx.done) ctx.done(); updateTop(); }
    }
  });
}

function practiceHtml(ls) {
  return ls.practice.map((it, j) => '<section class="pq" data-p="' + j + '"><span class="lv L' + it[0] + '">' + LV[it[0]] + '</span><div class="cq"><b>Q' + (j + 1) + '.</b> ' + it[1] + '</div><div class="bt"><button type="button" class="ghost hb">Hint</button><button type="button" class="ghost sb">Solution</button></div><div class="hn" hidden><b>Hint.</b> ' + it[2] + '</div><div class="sol" hidden><b>Solution.</b> ' + it[3] + '</div><div class="rate" hidden>How did you do? <button type="button" class="g">I got it</button><button type="button" class="ghost m">I missed it</button></div><p class="rated"></p></section>').join('');
}
function mountPractice(el, id, onRate, review) {
  const hn = el.querySelector('.hn'), so = el.querySelector('.sol'), rate = el.querySelector('.rate'), rated = el.querySelector('.rated');
  const show = () => {
    const v = st.p[id];
    rated.className = 'rated' + (v === 'got' ? ' g' : v === 'miss' ? ' m' : '');
    rated.textContent = v === 'got' ? (review ? 'Cleared from your review queue ✓' : 'Marked: got it ✓') : v === 'miss' ? 'Marked: missed. It is in your review queue.' : '';
  };
  el.querySelector('.hb').addEventListener('click', () => { hn.hidden = !hn.hidden; });
  el.querySelector('.sb').addEventListener('click', () => { so.hidden = !so.hidden; if (!so.hidden) rate.hidden = false; });
  el.querySelector('.g').addEventListener('click', () => { st.p[id] = 'got'; save(); show(); onRate && onRate(); updateTop(); });
  el.querySelector('.m').addEventListener('click', () => { st.p[id] = 'miss'; save(); show(); onRate && onRate(); updateTop(); });
  if (review) el.querySelector('.m').textContent = 'Still missed it';
  if (review) el.querySelector('.g').textContent = 'Got it now';
  show();
}

/* ---------- views ---------- */
function markDone(ls) {
  if (!st.d[ls.key]) { st.d[ls.key] = 1; save(); }
  const dn = document.getElementById('dn'); if (dn) dn.hidden = false;
  updateTop(); drawToc(ls.key);
}
function viewLesson(ls) {
  st.last = ls.key; save();
  const ch = ls.ch, i = ALL.indexOf(ls), prev = ALL[i - 1], next = ALL[i + 1];
  const nLessons = ch.lessons.filter(x => !x.practice).length;
  let h = '<article class="sheet">';
  h += '<p class="crumb"><a href="#home">Course map</a><span>›</span>' + ch.num + ' ' + ch.title + '<span>›</span>' + (ls.practice ? 'Practice set' : 'Lesson ' + (ls.li + 1) + ' of ' + nLessons) + '</p>';
  h += '<span class="lv L' + ls.lv + '">' + LV[ls.lv] + '</span><h1>' + ls.title + '</h1>';
  if (ls.goal) h += '<p class="goal">' + ls.goal + '</p>';
  h += ls.practice ? practiceHtml(ls) : (ls.b || []).map(blockHtml).join('');
  h += '<div class="done" id="dn"' + (isDone(ls) ? '' : ' hidden') + '>' + (ls.practice ? 'Practice set complete ✓' : 'Lesson complete ✓') + '</div>';
  h += '<nav class="pn" aria-label="Lesson navigation">' + (prev ? '<a class="bk" href="#' + prev.key + '">← Back</a>' : '<a class="bk" href="#home">← Course map</a>');
  h += next ? '<a class="nx" id="nx" href="#' + next.key + '">' + (next.ch !== ch ? 'Next chapter: ' + next.ch.num + ' ' + next.ch.title : 'Next: ' + next.title) + ' →</a>' : '<a class="nx" id="nx" href="#review">Finish: open your review queue →</a>';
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
  document.getElementById('nx').addEventListener('click', () => { if (!ids.length && !ls.practice) markDone(ls); });
  math(main);
}

function viewHome() {
  const n = ALL.length, d = ALL.filter(isDone).length;
  const firstOpen = ALL.find(x => !isDone(x)) || ALL[0];
  const cont = BY[st.last] && !isDone(BY[st.last]) ? BY[st.last] : firstOpen;
  let h = '<article class="sheet">';
  const nPr = ALL.filter(x => x.practice).length;
  h += '<div class="hero' + (META.hero ? '' : ' solo') + '"><div><h1>' + (META.headline || TITLE) + '</h1><p class="lead">' + (META.lead ? META.lead + ' ' : '') + C.length + (C.length === 1 ? ' chapter, ' : ' chapters, ') + (n - nPr) + ' short lessons and ' + nPr + ' practice sets, from beginner to extreme. Every lesson gives you one idea, a picture to hang it on, a worked example you reveal step by step, and a question that checks you really got it.</p>';
  h += '<p class="big2">' + d + ' of ' + n + ' lessons done</p><div class="pbar"><i style="width:' + (100 * d / n) + '%"></i></div>';
  h += '<div class="bt"><a class="nxb" href="#' + cont.key + '"><button type="button" tabindex="-1">' + (d ? 'Continue: ' + cont.title : 'Start lesson 1') + '</button></a></div><p class="fmt">Your progress is saved in this browser only.</p></div>';
  h += (META.hero ? '<figure class="fig" style="margin:0"><div class="vzh one" id="hv"></div><figcaption>' + (META.hero.caption || '') + '</figcaption></figure>' : '') + '</div>';
  const BI = META.bigIdea;
  if (BI && BI.items && BI.items.length) h += '<h2>' + (BI.title || 'The big idea') + '</h2>' + (BI.text ? '<p>' + BI.text + '</p>' : '') + '<div class="chain">' + BI.items.map(c => '<span class="c">' + c[0] + (c[1] ? '<small>' + c[1] + '</small>' : '') + '</span>').join('<span class="eqv" aria-hidden="true">' + (BI.joiner || '→') + '</span>') + '</div>';
  h += '<h2>Chapters</h2><div class="chs">';
  C.forEach(ch => {
    const dn = ch.lessons.filter(isDone).length, tot = ch.lessons.length, nx = ch.lessons.find(x => !isDone(x)) || ch.lessons[0];
    h += '<a class="chc" href="#' + nx.key + '"><span class="n">' + ch.num + '</span><h3>' + ch.title + '</h3><p>' + ch.blurb + '</p><div class="pbar"><i style="width:' + (100 * dn / tot) + '%"></i></div><span class="k">' + dn + ' of ' + tot + ' done · ' + (dn === tot ? 'Review it' : dn ? 'Continue' : 'Start') + ' →</span></a>';
  });
  h += '</div><h2>How to use each lesson</h2><ol class="how"><li><b>Read the idea</b>Short, in plain words. The yellow box gives you a picture to hang it on.</li><li><b>Play with the picture</b>Drag, edit and try the presets until the rule feels obvious.</li><li><b>Predict each step</b>Worked examples open one step at a time. Say the next step before you reveal it.</li><li><b>Answer the check</b>Type your answer and get it marked straight away. Misses go to your review queue.</li><li><b>Come back tomorrow</b>Open the review queue and redo what you missed, without looking.</li></ol>';
  h += '</article>';
  main.innerHTML = h;
  const hv = document.getElementById('hv');
  if (META.hero && VIZ[META.hero.viz]) { try { VIZ[META.hero.viz](hv, META.hero.opts || {}); } catch (e) { /* ignore */ } }
  main.querySelectorAll('.nxb').forEach(a => { a.style.textDecoration = 'none'; });
  math(main);
}

function viewReview() {
  const items = reviewItems();
  let h = '<article class="sheet"><p class="crumb"><a href="#home">Course map</a><span>›</span>Review</p><h1>Review queue</h1>';
  h += '<p class="goal">Questions you missed or revealed. Solve each again without looking back. A check you now answer correctly leaves the queue.</p>';
  if (!items.length) h += '<p class="empty">Nothing to review yet. Every question you miss, or open the solution for, lands here.</p>';
  h += '<div id="rv"></div><h2>Mixed quiz</h2><p>Eight random check questions from lessons you have finished (or from the whole course if you have finished fewer than eight). Mixing topics is what makes recall stick.</p><div class="bt"><button type="button" id="mq">Start a mixed quiz</button></div><div id="mx"></div></article>';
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
      box.innerHTML = '<p class="from">From <a href="#' + it.ls.key + '">' + it.ls.ch.num + ' · Practice set</a></p>' + '<section class="pq ck"><span class="lv L' + it.it[0] + '">' + LV[it.it[0]] + '</span><div class="cq">' + it.it[1] + '</div><div class="bt"><button type="button" class="ghost hb">Hint</button><button type="button" class="ghost sb">Solution</button></div><div class="hn" hidden><b>Hint.</b> ' + it.it[2] + '</div><div class="sol" hidden><b>Solution.</b> ' + it.it[3] + '</div><div class="rate" hidden>How did you do? <button type="button" class="g">Got it now</button><button type="button" class="ghost m">Still missed it</button></div><p class="rated"></p></section>';
      rv.appendChild(box);
      mountPractice(box.querySelector('.pq'), it.id, null, true);
    }
  });
  document.getElementById('mq').addEventListener('click', () => {
    const done = Object.keys(CHECKS).filter(id => isDone(CHECKS[id].ls));
    const pool = done.length >= 8 ? done : Object.keys(CHECKS);
    const pick = pool.slice().sort(() => Math.random() - 0.5).slice(0, 8);
    const mx = document.getElementById('mx'); mx.innerHTML = '';
    pick.forEach((id, j) => {
      const c = CHECKS[id], box = document.createElement('div');
      box.innerHTML = '<p class="from">Question ' + (j + 1) + ' of 8 · from <a href="#' + c.ls.key + '">' + c.ls.ch.num + ' · ' + c.ls.title + '</a></p><section class="ck"></section>';
      mx.appendChild(box);
      mountCheck(box.querySelector('.ck'), c.ck, id, { title: 'Mixed quiz' });
    });
    math(mx);
    document.getElementById('mq').textContent = 'New mixed quiz';
  });
  math(main);
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  document.body.classList.remove('navopen');
  if (h === 'review') { viewReview(); drawToc('review'); document.title = 'Review · ' + TITLE; }
  else if (BY[h]) { viewLesson(BY[h]); drawToc(h); document.title = BY[h].title + ' · ' + TITLE; }
  else { viewHome(); drawToc('home'); document.title = TITLE; }
  updateTop();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.querySelectorAll('.brand').forEach(b => { b.textContent = TITLE; });
document.getElementById('menu').addEventListener('click', () => document.body.classList.toggle('navopen'));
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.closest && t.closest('svg'))) return;
  if (e.key === 'ArrowRight') { const n = document.getElementById('nx'); if (n) { n.click(); location.hash = n.getAttribute('href'); } }
  if (e.key === 'ArrowLeft') { const b = document.querySelector('.pn .bk'); if (b) location.hash = b.getAttribute('href'); }
});
if (!C.length) main.innerHTML = '<article class="sheet"><p>The lessons did not load. Reload the page to try again.</p></article>';
else route();
}
