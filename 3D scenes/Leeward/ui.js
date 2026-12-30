{
'use strict';
const $ = id => document.getElementById(id), W = Wind, T = W.T, FPS = W.FPS, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), clone = o => JSON.parse(JSON.stringify(o));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, handheld = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;

// ---- document -------------------------------------------------------------------------------------
const PRESETS = {
  'Still': { base: [{ t: 0, v: 0.4 }], dir: [{ t: 0, v: 0 }], gusts: [], turb: 0.3 },
  'Breeze': { base: [{ t: 0, v: 2.4 }, { t: 5, v: 3.6 }], dir: [{ t: 0, v: -8 }, { t: 5, v: 10 }], gusts: [{ t: 2.2, d: 2.5, peak: 2.6 }], turb: 0.5 },
  'Gusty': { base: [{ t: 0, v: 2.2 }, { t: 4.4, v: 3.2 }, { t: 8, v: 2.6 }], dir: [{ t: 0, v: -10 }, { t: 3.2, v: 14 }, { t: 7, v: 2 }], gusts: [{ t: 0.9, d: 2.5, peak: 5 }, { t: 4.3, d: 3.1, peak: 8.5 }, { t: 7.9, d: 1.8, peak: 4 }], turb: 0.6 },
  'Storm': { base: [{ t: 0, v: 6 }, { t: 3, v: 9.5 }, { t: 8, v: 7 }], dir: [{ t: 0, v: -25 }, { t: 3, v: 20 }, { t: 7, v: -6 }], gusts: [{ t: 0.6, d: 2.2, peak: 7 }, { t: 2.9, d: 3.4, peak: 12.5 }, { t: 6.6, d: 2.4, peak: 9 }], turb: 0.95 }
};
const withIds = w => { w = clone(w); let i = 1; for (const k of ['gusts', 'base', 'dir']) for (const o of w[k]) o.id = k[0] + i++; w.next = i; return w; };
// the scene as it opens: a mid-autumn evening, gusts, sun from the side, leaves coming down on still water
const START = { species: 'oak', age: 40, seed: 7, season: 2.25, density: 1, sway: 1, shutter: 180, sunEl: 6, sunAz: 138, detail: handheld ? 'light' : 'full', pinned: false, grid: true, measure: false, numbers: false, wind: withIds(PRESETS.Gusty), windName: 'Gusty', floor: 'water', ripple: 0.25, swell: 0.05, beams: 0.9, letgo: 1, afloat: 1 };
let S = clone(START);
const KEY = 'leeward.v3';
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.wind && Grow.SPECIES[o.species]) S = Object.assign(S, o); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };

let past = [], future = [], mark = clone(S);
function commit() { if (JSON.stringify(mark) === JSON.stringify(S)) return; past.push(mark); if (past.length > 80) past.shift(); future = []; mark = clone(S); save(); hist(); }
function hist() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; }
function travel(a, b) { if (!a.length) return; b.push(clone(S)); const old = S; S = a.pop(); mark = clone(S); save(); hist(); sel = null; if (['species', 'age', 'seed', 'detail'].some(k => old[k] !== S[k])) grow(false); if (old.floor !== S.floor) aim(); panel(); wind(); }

// ---- engine ---------------------------------------------------------------------------------------
let R = null, why = '';
try { R = Render.create($('gl'), { small: handheld }); if (!R) why = 'This tool draws in WebGL 2, which this browser or device has switched off. Try a recent Chrome, Edge, Firefox or Safari on a computer.'; } catch (e) { why = 'The 3D view could not start: ' + e.message.slice(0, 300); console.error(e); }
if (!R) { $('fail').hidden = false; $('failText').textContent = why; }
let tree = null, built = null, rig = null, baked = null, sway = null, growMs = 0, now = 1.9, lap = 0, playing = !calm, dirty = true, still = 0, viewAge = 1e9, leafOut = 1, replay = null, tris = 0;
const cam = { yaw: .30, pitch: .06, dist: 40, tx: 0, ty: 8, tz: 0, fov: 0.50, fitH: 0 };
const touch = () => { dirty = true; still = performance.now(); if (R) R.restart(); };
if (!R || !R.water) S.floor = 'grid';
const aim = () => { cam.yaw = S.floor === 'water' ? .30 : -.22; cam.pitch = S.floor === 'water' ? .072 : .25; cam.fov = S.floor === 'water' ? .76 : .50; if (tree) fit(); touch(); };
function fit() { const v = $('view').getBoundingClientRect(), a = Math.max(0.4, v.width / Math.max(1, v.height)), h = tree.height, r = built.rad, t = Math.tan(cam.fov / 2); cam.dist = Math.max(h * 0.60 / t, r * 1.18 / (t * a)) + r * 0.5; cam.tx = cam.tz = 0; cam.ty = h * (a < 1 ? 0.56 : 0.455); if (S.floor === 'water') { cam.dist *= a < 1 ? 1 : 1.17; cam.ty = h * (a < 1 ? .34 : .285); cam.tx = a < 1 ? 0 : 3.2; cam.tz = 0; } cam.fitH = h; }
function grow(refit = true) {
  if (!R) return; const t0 = performance.now();
  tree = Grow.growTree(S); rig = W.rig(tree); built = Scene.build(tree, S.detail, S.seed); R.setTree(tree, built, rig); R.gl.finish(); growMs = performance.now() - t0;
  const old = cam.fitH; if (refit || !old) fit(); else { const k = tree.height / old; cam.dist *= k; cam.ty *= k; cam.tx *= k; cam.tz *= k; cam.fitH = tree.height; }
  wind(); calmT = performance.now() + 1500; slow = []; firstMs = 0; capped = false; touch();
}
function wind() { if (!R || !rig) return; baked = W.bake(S.wind, rig.f0); sway = W.swayTrace(rig, baked, S.sway); R.setWind(baked); drawTL(); inspector(); touch(); }
const viewOf = () => Object.assign({}, S, { t: now + lap * T, cam, viewAge, leafOut, exposure: 1, floor: Render.lin('#c2b8a6'), floorKind: S.floor, swellM: S.swell * .045 });
function startReplay() { replay = { t: performance.now() }; viewAge = 0; leafOut = 0; touch(); }

// ---- frame loop -------------------------------------------------------------------------------------
let note = '', noteT = 0, last = performance.now(), calmT = 0, slow = [], fps = 0, hudT = 0;
// quality while moving, best first: [sharpness, share of leaves drawn (fewer are drawn larger)]. A paused view always gets both in full.
const STEPS = [[1, 1], [.9, .85], [.8, .75], [.8, .6], [.72, .5], [.64, .45], [.55, .4], [.45, .35]], START_STEP = handheld ? 3 : 2;
let step = START_STEP, best = 0, retryT = 0, wait = 20000, probing = false, firstMs = 0, capped = false;
function pace(m, ts) { // m: middle frame time of the last 24
  fps = 1000 / m; const end = STEPS.length - 1;
  if (m > 22 && !capped) {
    if (!firstMs) firstMs = m;
    if (step < end) { step++; best = step; if (probing) wait = Math.min(wait * 2, 320000); probing = false; retryT = ts + wait; return; }
    if (m > 42 && !S.pinned && !replay && S.detail !== 'light') { S.detail = S.detail === 'full' ? 'medium' : 'light'; step = START_STEP; firstMs = 0; grow(false); panel(); save(); mark = clone(S); note = 'Detail lowered to ' + S.detail + ' to keep the motion smooth. Set it back under View.'; noteT = ts; return; }
    if (m > firstMs * .9) { capped = true; step = START_STEP; } // less quality bought no speed: the screen itself is slow, so keep the picture
  } else if (m < 18) { firstMs = 0; if (best && ts > retryT) { best = 0; probing = true; } if (step > best) step--; }
} const FINAL = 96;
function frame(ts) {
  requestAnimationFrame(frame); if (!R || !tree || R.lost) return;
  const dt = Math.min(0.1, (ts - last) / 1000), raw = ts - last; last = ts;
  if (replay) {
    const e = (performance.now() - replay.t) / 1000, g = Math.min(1, e / 3.6), o = clamp((e - 3.1) / 1.7, 0, 1); viewAge = g < 1 ? tree.years * Math.pow(g, 0.85) : 1e9; leafOut = o; dirty = true;
    if (o >= 1) { replay = null; viewAge = 1e9; leafOut = 1; } }
  if (playing && !drag) { now += dt; if (now >= T) { now -= T; lap = (lap + 1) % 6; } dirty = true; }
  const v = $('view'), dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.max(16, Math.round(v.clientWidth * dpr)), ch = Math.max(16, Math.round(v.clientHeight * dpr));
  const idle = !playing && !replay && !dirty && ts - still > 260, V = viewOf();
  if (dirty || playing || $('gl').width !== cw || $('gl').height !== ch) {
    R.resize(cw, ch, STEPS[step][0]); V.lod = STEPS[step][1]; tris = R.render(V, false); R.restart(); dirty = false; overlay();
    if (raw < 250 && ts > calmT) slow.push(raw); if (slow.length >= 24) { slow.sort((a, b) => a - b); pace(slow[12], ts); slow = []; }
  } else if (idle && R.samples < FINAL) { slow = []; R.resize(cw, ch, 1); R.render(V, true); $('msg').textContent = R.samples < FINAL ? 'Refining still, ' + R.samples + ' of ' + FINAL : ''; }
  else slow = [];
  if (note && ts - noteT > 7000) note = ''; if (playing || drag || note) $('msg').textContent = note;
  if (ts - hudT > 120) { hudT = ts; hud(); } head();
}
const num = n => Math.round(n).toLocaleString('en-US');
function hud() {
  if (!tree) return; $('hud').hidden = !S.numbers; if (!S.numbers) return; const y = Math.min(tree.years, Math.max(0, Math.floor(viewAge))), k = Render.season(S.species, S.season);
  $('who').textContent = tree.sp.name + ', ' + (replay && y < tree.years ? 'year ' + y + ' of ' + tree.years : tree.years + ' years old');
  $('stats').innerHTML = [['Height', tree.height.toFixed(1) + ' m'], ['Polygons', num(tris)], ['Grown in', Math.round(growMs) + ' ms'], [k.blossom ? 'Blossoms' : 'Leaves', num(built.leaves * k.keep * S.density)], ['Wind', W.speed(S.wind, now).toFixed(1) + ' m/s'], ['Frame rate', playing ? Math.round(fps) + ' fps' : 'Paused']].map(([n, v]) => `<dt>${n}</dt><dd>${v}</dd>`).join('');
}
function overlay() {
  const o = $('over'); if (!S.measure || replay) { if (o.firstChild) o.replaceChildren(); return; }
  const v = $('view'), w = v.clientWidth, h = v.clientHeight, P = (x, y, z) => { const p = R.project(x, y, z); return p && [p[0] * w, p[1] * h]; }, H = tree.height, r = built.rad + 1.0;
  const rx = -Math.cos(cam.yaw), rz = Math.sin(cam.yaw), X = -rx * r, Z = -rz * r, a = P(X, 0, Z), b = P(X, H, Z); let s = ''; const L = (p, q, c = 1.2, op = 1) => p && q ? `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="currentColor" stroke-width="${c}" opacity="${op}"/>` : '';
  const sd = b && b[0] > w - 74 ? -1 : 1, an = sd < 0 ? 'end' : 'start'; s += L(a, b); for (let m = 0; m <= H; m++) { const p = P(X, m, Z); if (p) s += L(p, [p[0] + sd * (m % 5 ? 5 : 10), p[1]], 1.2, m % 5 ? 0.6 : 1); if (p && m && m % 5 === 0 && H - m > 1.2) s += `<text x="${(p[0] + sd * 14).toFixed(1)}" y="${(p[1] + 5).toFixed(1)}" text-anchor="${an}">${m} m</text>`; }
  if (b) s += L(b, [b[0] + sd * 14, b[1]]) + `<text x="${(b[0] + sd * 18).toFixed(1)}" y="${(b[1] + 5).toFixed(1)}" text-anchor="${an}" style="font-weight:600;font-size:16px">${H.toFixed(1)} m</text>`;
  // wind arrow on the floor, one metre per 2 m/s
  const d = W.curve(S.wind.dir, now) * Math.PI / 180, u = W.speed(S.wind, now), l = 0.6 + u * 0.42, dx = Math.cos(d), dz = Math.sin(d), bx = -dx * (r + 0.6 + l), bz = -dz * (r + 0.6 + l), p0 = P(bx, 0.02, bz), p1 = P(bx + dx * l, 0.02, bz + dz * l), p2 = P(bx + dx * (l - 0.7) - dz * 0.4, 0.02, bz + dz * (l - 0.7) + dx * 0.4), p3 = P(bx + dx * (l - 0.7) + dz * 0.4, 0.02, bz + dz * (l - 0.7) - dx * 0.4);
  if (p0 && p1 && p2 && p3 && Math.max(p0[0], p1[0]) > 0 && Math.min(p0[0], p1[0]) < w) { s += L(p0, p1, 3) + `<path d="M${p1.map(n => n.toFixed(1))}L${p2.map(n => n.toFixed(1))}L${p3.map(n => n.toFixed(1))}Z" fill="currentColor"/><text x="${Math.max(32, Math.min(w - 32, (p0[0] + p1[0]) / 2)).toFixed(1)}" y="${(Math.max(p0[1], p1[1]) + 22).toFixed(1)}" text-anchor="middle">${u.toFixed(1)} m/s</text>`; }
  o.innerHTML = s;
}

// ---- settings panel ----------------------------------------------------------------------------------
const seasonName = v => v < 0.5 ? 'Early spring' : v < 0.95 ? 'Late spring' : v < 1.85 ? 'Summer' : v < 2.1 ? 'Early autumn' : v < 2.5 ? 'Mid autumn' : v < 2.95 ? 'Late autumn' : 'Winter';
const SL = {
  age: ['Age', 3, 80, 1, v => v + ' years', 'g'], season: ['Season', 0, 3.6, 0.01, seasonName], density: ['Foliage', 0.1, 1, 0.01, v => Math.round(v * 100) + '%'],
  sway: ['Flexibility', 0.2, 2.2, 0.01, v => v.toFixed(2) + '×', 'w'], turb: ['Turbulence', 0, 1.2, 0.01, v => Math.round(v * 100) + '%', 'w'], shutter: ['Motion blur shutter', 0, 360, 5, v => v ? v + '°' : 'Off'],
  sunEl: ['Sun height', 3, 70, 0.5, v => Math.round(v) + '°'], sunAz: ['Sun heading', 0, 360, 1, v => Math.round(v) + '°'],
  ripple: ['Wind ripples', 0, 3, 0.05, v => v ? v.toFixed(1) + '×' : 'Mirror still'], swell: ['Swell', 0, 1, 0.01, v => (v * 4.5).toFixed(1) + ' cm'], beams: ['Sunbeams', 0, 2, 0.05, v => v ? v.toFixed(1) + '×' : 'Off'],
  letgo: ['Leaves letting go', 0, 1.4, 0.01, v => Math.round(v * 100) + '%'], afloat: ['Leaves on the water', 0, 1.8, 0.01, v => Math.round(v * 100) + '%']
};
let open = '';
const get = k => k === 'turb' ? S.wind.turb : S[k], set = (k, v) => { if (k === 'turb') S.wind.turb = v; else S[k] = v; };
const slider = k => { const [n, a, b, st, f] = SL[k], v = get(k); return `<label class="row" for="s-${k}"><span>${n}</span><output id="o-${k}">${f(v)}</output><input type="range" id="s-${k}" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}" style="--f:${(v - a) / (b - a) * 100}%"></label>`; };
const seg = (k, o, n) => `<div class="seg" role="group" aria-label="${n}">${Object.entries(o).map(([v, l]) => `<button data-seg="${k}" data-v="${v}" id="g-${k}-${v}" aria-pressed="${S[k] === v}">${l}</button>`).join('')}</div>`;
const chk = (id, v, l) => `<label class="chk"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}><span>${l}</span></label>`, btn = (id, l) => `<button id="${id}">${l}</button>`;
const hourName = e => e < 5 ? 'Sunset' : e < 14 ? 'Evening' : e < 34 ? 'Afternoon' : 'Midday', some = v => v < .02 ? 'None' : v < .5 ? 'A few' : v < 1.1 ? 'Plenty' : 'Heavy';
const SECT = { // name, one-word state, controls: each stays folded until it is opened
  tree: ['Season and tree', () => seasonName(S.season), () => slider('season') + seg('species', { oak: 'Oak', birch: 'Birch', cherry: 'Cherry', willow: 'Willow' }, 'Species') + ['age', 'density', 'sway'].map(slider).join('') + `<div class="pair"><input type="number" id="seed" min="1" max="99999" value="${S.seed}" aria-label="Seed">${btn('dice', 'New seed')}</div><div class="pair one">${btn('regrow', 'Watch it grow')}</div>`],
  leaves: ['Falling leaves', () => some(S.letgo), () => slider('letgo') + slider('afloat')],
  light: ['Light', () => hourName(S.sunEl), () => ['sunEl', 'sunAz', ...(S.floor === 'water' ? ['beams'] : [])].map(slider).join('')],
  wind: ['Wind', () => S.windName || 'Custom', () => `<div class="seg" role="group" aria-label="Wind">${Object.keys(PRESETS).map(k => `<button data-wind="${k}" id="w-${k}" aria-pressed="${S.windName === k}">${k}</button>`).join('')}</div>` + slider('turb') + `<div class="pair one">${btn('lines', $('dock').hidden ? 'Edit gusts on a timeline' : 'Hide the timeline')}</div>`],
  water: ['Water', () => S.floor === 'grid' ? 'Off' : S.ripple < .3 ? 'Mirror still' : S.ripple < 1.2 ? 'Still' : 'Rippled', () => (R && R.water ? seg('floor', { water: 'Water', grid: 'Studio floor' }, 'Ground') : '') + (S.floor === 'water' ? slider('ripple') + slider('swell') : chk('c-grid', S.grid, 'Show grid lines'))],
  view: ['View and saving', () => S.detail[0].toUpperCase() + S.detail.slice(1) + ' detail', () => seg('detail', { light: 'Light', medium: 'Medium', full: 'Full' }, 'Detail') + slider('shutter') + chk('c-numbers', S.numbers, 'Show the numbers') + chk('c-measure', S.measure, 'Measure the tree') + `<div class="pair">${btn('shot', 'Save picture')}${btn('rec', 'Record 10 s')}</div>`]
};
function panel() {
  const f = document.activeElement && document.activeElement.id; $('sets').innerHTML = Object.entries(SECT).map(([k, [n, v, b]]) => `<details id="d-${k}" data-sect="${k}" ${open === k ? 'open' : ''}><summary><span>${n}</span><output id="v-${k}">${v()}</output></summary><div class="in">${b()}</div></details>`).join('') + `<div class="pair one">${btn('again', 'Back to the autumn evening')}</div>`;
  if (f && $(f)) $(f).focus({ preventScroll: true }); saver(); hud();
}
const states = () => { for (const k in SECT) { const o = $('v-' + k), v = SECT[k][1](); if (o && o.textContent !== v) o.textContent = v; } };
$('sets').addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.sect; if (!k) return; if (e.target.open) { open = k; for (const d of $('sets').querySelectorAll('details')) if (d !== e.target) d.open = false; } else if (open === k) open = ''; }, true);
const narrow = () => innerWidth <= 760, showPanel = v => { $('panel').hidden = !v; $('gear').setAttribute('aria-expanded', v); document.documentElement.classList.toggle('panel', v); if (v && narrow()) showLines(false); touch(); }, showLines = v => { $('dock').hidden = !v; if (v && narrow()) showPanel(false); const b = $('lines'); if (b) b.textContent = v ? 'Hide the timeline' : 'Edit gusts on a timeline'; if (v && sway) { drawTL(); inspector(); } touch(); };
$('gear').onclick = () => showPanel($('panel').hidden); $('shut').onclick = () => { showPanel(false); $('gear').focus(); }; $('unline').onclick = () => { showLines(false); $('gear').focus(); };
let gt = 0;
$('panel').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const v = +e.target.value, [, a, b, , f, mode] = SL[k]; set(k, v); $('o-' + k).textContent = f(v); e.target.style.setProperty('--f', (v - a) / (b - a) * 100 + '%'); if (mode === 'g') { clearTimeout(gt); gt = setTimeout(() => grow(false), 40); } else if (mode === 'w') { clearTimeout(gt); gt = setTimeout(wind, 20); } if (k === 'turb') S.windName = ''; states(); touch(); });
$('panel').addEventListener('change', e => { const t = e.target, box = { 'c-grid': 'grid', 'c-measure': 'measure', 'c-numbers': 'numbers' }[t.id]; if (box) { S[box] = t.checked; hud(); touch(); } if (t.id === 'seed') { S.seed = clamp(Math.round(+t.value) || 1, 1, 99999); t.value = S.seed; grow(false); } commit(); });
$('panel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.seg) { const k = b.dataset.seg; if (k === 'detail') S.pinned = true; S[k] = b.dataset.v; panel(); if (k === 'species' || k === 'detail') { grow(false); if (k === 'species') fit(); } if (k === 'floor') aim(); touch(); commit(); }
  if (b.dataset.wind) { S.wind = withIds(PRESETS[b.dataset.wind]); S.windName = b.dataset.wind; sel = S.wind.gusts[0] ? S.wind.gusts[0].id : null; panel(); wind(); commit(); } if (b.id === 'lines') showLines($('dock').hidden);
  if (b.id === 'again') { const d = S.detail; S = Object.assign(clone(START), { detail: d, pinned: S.pinned, floor: R && R.water ? 'water' : 'grid' }); aim(); grow(true); panel(); commit(); }
  if (b.id === 'dice') { S.seed = 1 + Math.floor(Math.random() * 99998); $('seed').value = S.seed; grow(false); commit(); } if (b.id === 'regrow') startReplay(); if (b.id === 'shot') shot(); if (b.id === 'rec') record(); });

// ---- wind timeline ------------------------------------------------------------------------------------
const mine = () => { S.windName = ''; states(); };
let sel = 'g2', drag = null, G = {}, VMAX = 24; const svg = $('tl');
const find = id => { for (const k of ['gusts', 'base', 'dir']) { const o = S.wind[k].find(q => q.id === id); if (o) return [k, o]; } return [null, null]; };
function drawTL() {
  if ($('dock').hidden) return;
  const w = svg.clientWidth || 800, hh = svg.clientHeight || 216, nar = w < 620, x0 = nar ? 2 : 104, x1 = w - 12, yR = 20, wh = hh - yR - 40 - 46 - 12, L = { wind: [yR, wh], dir: [yR + wh + 6, 40], sway: [yR + wh + 52, 46] };
  if (!drag || drag.h === 'scrub') { let m = 0; for (let i = 0; i < 100; i++) m = Math.max(m, W.speed(S.wind, i / 10)); VMAX = Math.max(8, m * 1.32); }
  const step = VMAX > 20 ? 6 : VMAX > 12 ? 4 : 2, X = t => x0 + t / T * (x1 - x0), Yw = v => L.wind[0] + L.wind[1] - 4 - v / VMAX * (L.wind[1] - 10), Yd = v => L.dir[0] + L.dir[1] / 2 - v / 90 * (L.dir[1] / 2 - 5), mx = Math.max(0.1, ...sway), Ys = v => L.sway[0] + L.sway[1] - 3 - v / mx * (L.sway[1] - 14);
  G = { X, Yw, Yd, x0, x1, L, inv: x => clamp((x - x0) / (x1 - x0) * T, 0, T), iw: y => (L.wind[0] + L.wind[1] - 4 - y) / (L.wind[1] - 10) * VMAX, id: y => (L.dir[0] + L.dir[1] / 2 - y) / (L.dir[1] / 2 - 5) * 90 };
  const n = 200, path = (f, y, a = 0, b = T) => { let s = ''; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; s += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + y(f(t)).toFixed(1); } return s; }, base = t => Math.max(0, W.curve(S.wind.base, t));
  let s = `<defs><clipPath id="cp"><rect x="${x0}" y="0" width="${x1 - x0}" height="${hh}"/></clipPath></defs>`;
  for (const k of ['wind', 'dir', 'sway']) s += `<rect class="scrub" data-scrub="${k}" x="${x0}" y="${L[k][0]}" width="${x1 - x0}" height="${L[k][1]}" rx="4" fill="var(--lane)"/>`;
  s += `<rect class="scrub" data-scrub="r" x="${x0}" y="0" width="${x1 - x0}" height="${yR}" fill="transparent"/>`;
  for (let t = 0; t <= T; t++) s += `<path d="M${X(t)} ${yR - 5}V${L.sway[0] + L.sway[1]}" stroke="var(--rule)" pointer-events="none"/><text x="${X(t) + (t === T ? -3 : 4)}" y="13" ${t === T ? 'text-anchor="end"' : ''} pointer-events="none">${nar && t % 2 ? '' : t + ' s'}</text>`;
  for (let v = step; v < VMAX * 0.92; v += step) s += `<path d="M${x0} ${Yw(v)}H${x1}" stroke="var(--rule)" stroke-dasharray="2 4" pointer-events="none"/>` + (nar ? '' : `<text x="${x0 - 8}" y="${Yw(v) + 4}" text-anchor="end">${v}</text>`);
  s += nar ? `<text class="b" x="${x0 + 6}" y="${L.wind[0] + 15}" pointer-events="none">Wind, m/s</text><text class="b" x="${x0 + 6}" y="${L.dir[0] + 15}" pointer-events="none">Direction</text>` : `<text class="b" x="0" y="${L.wind[0] + 14}">Wind</text><text x="0" y="${L.wind[0] + 31}">m/s</text><text class="b" x="0" y="${L.dir[0] + 17}">Direction</text><text x="0" y="${L.dir[0] + 33}">±90°</text><text class="b" x="0" y="${L.sway[0] + 17}">Crown sway</text><text x="0" y="${L.sway[0] + 33}">max ${mx.toFixed(2)} m</text>`;
  s += `<g clip-path="url(#cp)"><path d="${path(base, Yw)}V${Yw(0)}H${x0}Z" fill="var(--wind)" opacity=".28" pointer-events="none"/>`;
  for (const g of S.wind.gusts) {
    const on = sel === g.id, pk = g.t + W.ATTACK * g.d, lab = `Gust, peak ${g.peak.toFixed(1)} metres per second over ${g.d.toFixed(1)} seconds, starting at ${g.t.toFixed(1)} seconds`; s += `<g tabindex="0" role="button" aria-label="${lab}" data-id="${g.id}">`;
    for (const o of g.t + g.d > T ? [0, -T] : [0]) { let d = ''; for (let i = 0; i <= 60; i++) { const u = i / 60, t = g.t + o + u * g.d; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Yw(base(t) + g.peak * W.envelope(u)).toFixed(1); } for (let i = 30; i >= 0; i--) { const t = g.t + o + i / 30 * g.d; d += 'L' + X(t).toFixed(1) + ' ' + Yw(base(t)).toFixed(1); }
      s += `<path class="h body ring" data-h="body" data-o="${o}" d="${d}Z" fill="var(--wind)" fill-opacity="${on ? .92 : .62}" stroke="${on ? 'var(--ink)' : 'var(--wind)'}" stroke-width="${on ? 1.5 : 1}"/>`;
      for (const [e, t] of [['l', g.t + o], ['r', g.t + o + g.d]]) s += `<g class="h edge" data-h="${e}" data-o="${o}"><rect x="${X(t) - 9}" y="${Yw(base(t)) - 22}" width="18" height="${Yw(0) - Yw(base(t)) + 24}" fill="transparent"/><path d="M${X(t)} ${Yw(base(t)) - 9}V${Yw(0)}" stroke="var(--ink)" stroke-width="${on ? 3 : 1.5}" opacity="${on ? 1 : .55}"/></g>`;
      const px = X(pk + o), py = Yw(base(pk) + g.peak); s += `<g class="h peak" data-h="peak" data-o="${o}"><circle cx="${px}" cy="${py}" r="16" fill="transparent"/><circle cx="${px}" cy="${py}" r="${on ? 6 : 4.5}" fill="${on ? 'var(--hot)' : 'var(--dock)'}" stroke="var(--ink)" stroke-width="1.5"/></g>`;
      if (px > x0 - 5 && px < x1) { const end = px > x1 - 110; s += `<text class="tag" x="${px + (end ? -9 : 9)}" y="${Math.max(yR + 14, py - 7)}" ${end ? 'text-anchor="end"' : ''} pointer-events="none">${g.peak.toFixed(1)} m/s over ${g.d.toFixed(1)} s</text>`; } }
    s += '</g>';
  }
  s += `<path d="${path(t => W.speed(S.wind, t), Yw)}" fill="none" stroke="var(--ink)" stroke-width="1.4" pointer-events="none"/><path d="${path(t => W.curve(S.wind.dir, t), Yd)}" fill="none" stroke="var(--wind)" stroke-width="2" pointer-events="none"/>`;
  const sw = t => { const f = W.wrap(t) * FPS, i = Math.floor(f) % sway.length; return sway[i] + (sway[(i + 1) % sway.length] - sway[i]) * (f - Math.floor(f)); }; s += `<path d="${path(sw, Ys)}V${L.sway[0] + L.sway[1]}H${x0}Z" fill="var(--ink)" opacity=".16" pointer-events="none"/><path d="${path(sw, Ys)}" fill="none" stroke="var(--ink)" stroke-width="1.4" pointer-events="none"/></g>`;
  if (nar) s += `<text class="tag" x="${x0 + 6}" y="${L.sway[0] + 15}" pointer-events="none">Crown sway, max ${mx.toFixed(2)} m</text>`;
  for (const [k, Y, f, u] of [['base', Yw, base, ' metres per second'], ['dir', Yd, t => W.curve(S.wind.dir, t), ' degrees']]) for (const q of S.wind[k]) { const x = X(q.t), y = Y(q.v), on = sel === q.id, r = on ? 6.5 : 5; s += `<g class="h key" tabindex="0" role="button" data-id="${q.id}" data-h="key" aria-label="${k === 'base' ? 'Steady wind' : 'Direction'} key at ${q.t.toFixed(1)} seconds, ${q.v.toFixed(1)}${u}"><circle cx="${x}" cy="${y}" r="15" fill="transparent"/><path class="ring" d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" fill="${on ? 'var(--hot)' : 'var(--dock)'}" stroke="var(--ink)" stroke-width="1.5"/></g>`; }
  s += `<g id="ph" pointer-events="none"><path d="M0 4V${L.sway[0] + L.sway[1]}" stroke="var(--hot)" stroke-width="2"/><path d="M-6 0H6V8L0 14L-6 8Z" fill="var(--hot)"/></g>`;
  const fid = document.activeElement && document.activeElement.closest && document.activeElement.closest('#tl [data-id]'), keep = fid && fid.dataset.id; svg.innerHTML = s; if (keep) { const q = svg.querySelector(`[data-id="${keep}"]`); if (q) q.focus({ preventScroll: true }); } head();
}
function head() { const p = $('ph'); if (p && G.X) p.setAttribute('transform', `translate(${G.X(now).toFixed(2)} 0)`); const f = Math.floor(now * FPS); $('clock').innerHTML = `${now.toFixed(2)} s <span>frame ${f}</span>`; }
const at = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
svg.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-h]'), g = e.target.closest('[data-id]'), sc = e.target.closest('[data-scrub]'), [x, y] = at(e);
  if (h && g) { sel = g.dataset.id; const [k, o] = find(sel); drag = { h: h.dataset.h, k, o, t: G.inv(x), o0: clone(o), y }; svg.setPointerCapture(e.pointerId); drawTL(); inspector(); e.preventDefault(); }
  else if (sc) { drag = { h: 'scrub', was: playing }; now = Math.min(T - 1e-3, G.inv(x)); svg.setPointerCapture(e.pointerId); touch(); }
});
svg.addEventListener('pointermove', e => {
  if (!drag) return; const [x, y] = at(e), t = G.inv(x), o = drag.o, q = drag.o0;
  if (drag.h === 'scrub') { now = Math.min(T - 1e-3, t); touch(); return; }
  const dt = t - drag.t, dv = drag.k === 'dir' ? G.id(y) - G.id(drag.y) : G.iw(y) - G.iw(drag.y), snap = v => Math.round(v * FPS) / FPS;
  if (drag.h === 'body') o.t = snap(W.wrap(q.t + dt)); if (drag.h === 'l') { const n = clamp(q.d - dt, 0.5, 8); o.d = snap(n); o.t = snap(W.wrap(q.t + q.d - o.d)); } if (drag.h === 'r') o.d = snap(clamp(q.d + dt, 0.5, 8));
  if (drag.h === 'peak') { o.peak = Math.round(clamp(q.peak + dv, 0.5, 18) * 10) / 10; o.t = snap(W.wrap(q.t + (Math.abs(dt) > 0.12 ? dt : 0))); } if (drag.h === 'key') { o.t = snap(clamp(q.t + dt, 0, T - 1 / FPS)); o.v = Math.round((drag.k === 'dir' ? clamp(q.v + dv, -90, 90) : clamp(q.v + dv, 0, 16)) * 10) / 10; S.wind[drag.k].sort((a, b) => a.t - b.t); }
  mine(); wind();
});
const drop = () => { if (!drag) return; const s = drag.h !== 'scrub'; drag = null; if (s) commit(); touch(); }; svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
svg.addEventListener('dblclick', e => { const hit = document.elementFromPoint(e.clientX, e.clientY), sc = hit && hit.closest('[data-scrub]'); // capture retargets e.target to the svg
  if (!sc) return; const [x, y] = at(e), t = G.inv(x); if (sc.dataset.scrub === 'wind') add('gusts', { t: W.wrap(t - 0.9), d: 2.5, peak: clamp(G.iw(y) - W.curve(S.wind.base, t), 1, 18) }); if (sc.dataset.scrub === 'dir') add('dir', { t, v: clamp(G.id(y), -90, 90) }); });
svg.addEventListener('focusin', e => { const g = e.target.closest('[data-id]'); if (g && sel !== g.dataset.id && !drag) { sel = g.dataset.id; drawTL(); inspector(); } });
svg.addEventListener('keydown', e => { const g = e.target.closest('[data-id]'); if (!g || !/^Arrow/.test(e.key)) return; const [k, o] = find(g.dataset.id); if (!o) return; const st = e.shiftKey ? 5 : 1, dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; e.preventDefault(); e.stopPropagation(); o.t = k === 'gusts' ? W.wrap(o.t + dx * st / FPS) : clamp(o.t + dx * st / FPS, 0, T - 1 / FPS); if (k === 'gusts') o.peak = clamp(o.peak + dy * st * 0.1, 0.5, 18); else o.v = clamp(o.v + dy * st * (k === 'dir' ? 1 : 0.1), k === 'dir' ? -90 : 0, k === 'dir' ? 90 : 16); if (k !== 'gusts') S.wind[k].sort((a, b) => a.t - b.t); wind(); commit(); });
function add(k, o) { if (k !== 'gusts' && S.wind[k].some(q => Math.abs(q.t - o.t) < 1 / FPS)) { sel = S.wind[k].find(q => Math.abs(q.t - o.t) < 1 / FPS).id; drawTL(); inspector(); return; } o.id = k[0] + S.wind.next++; for (const q of ['t', 'd', 'v', 'peak']) if (q in o) o[q] = Math.round(o[q] * 100) / 100; S.wind[k].push(o); if (k !== 'gusts') S.wind[k].sort((a, b) => a.t - b.t); sel = o.id; mine(); wind(); commit(); }
function remove() { const [k, o] = find(sel); if (!o || (k !== 'gusts' && S.wind[k].length < 2)) return; S.wind[k] = S.wind[k].filter(q => q !== o); sel = null; mine(); wind(); commit(); }
const FIELD = { peak: ['Peak', 'm/s', 0.5, 18, 0.1], d: ['Length', 's', 0.5, 8, 0.1], t: ['Start', 's', 0, T - 0.05, 0.05] };
function inspector() {
  const [k, o] = find(sel), box = $('edit'); if (!o) { box.innerHTML = ''; box.dataset.id = ''; return; }
  const fs = k === 'gusts' ? FIELD : { v: k === 'dir' ? ['Direction', '°', -90, 90, 1] : ['Steady', 'm/s', 0, 16, 0.1], t: ['At', 's', 0, T - 0.05, 0.05] };
  if (box.dataset.id !== sel) { box.dataset.id = sel; box.innerHTML = Object.entries(fs).map(([f, [n, u, a, b, st]]) => `<label for="e-${f}">${n}<input type="number" id="e-${f}" data-f="${f}" min="${a}" max="${b}" step="${st}">${u}</label>`).join('') + `<button id="del" ${k !== 'gusts' && S.wind[k].length < 2 ? 'disabled' : ''}>Delete</button>`; }
  for (const f in fs) { const i = $('e-' + f); if (i && document.activeElement !== i) i.value = +o[f].toFixed(2); }
}
$('edit').addEventListener('input', e => { const f = e.target.dataset.f, [k, o] = find(sel); if (!f || !o || e.target.value === '') return; o[f] = clamp(+e.target.value, +e.target.min, +e.target.max); if (k !== 'gusts') S.wind[k].sort((a, b) => a.t - b.t); wind(); }); $('edit').addEventListener('change', commit); $('edit').addEventListener('click', e => { if (e.target.id === 'del') remove(); });

// ---- transport, camera, keys ------------------------------------------------------------------------------
const setPlay = p => { playing = p; $('play').textContent = p ? 'Pause' : 'Play'; touch(); };
$('play').onclick = () => setPlay(!playing); $('undo').onclick = () => travel(past, future); $('redo').onclick = () => travel(future, past);
$('addGust').onclick = () => add('gusts', { t: W.wrap(now), d: 2.5, peak: 6 }); $('addBase').onclick = () => add('base', { t: now, v: clamp(W.curve(S.wind.base, now) + 1, 0, 16) }); $('addDir').onclick = () => add('dir', { t: now, v: W.curve(S.wind.dir, now) });
const C = $('gl'), ptr = new Map(); let pinch = 0, down = null;
const pan = (dx, dy) => { const k = cam.dist * Math.tan(cam.fov / 2) * 2 / C.clientHeight; cam.tx -= Math.cos(cam.yaw) * dx * k; cam.tz += Math.sin(cam.yaw) * dx * k; cam.ty = clamp(cam.ty + dy * k, 0, 40); }, zoom = f => { cam.dist = clamp(cam.dist * f, 1.2, 160); }, tilt = v => { cam.pitch = clamp(v, -.25, 1.5); };
function ripple(e) { if (!R || !R.water || S.floor !== 'water' || !playing || !R.cam.eye) return; const b = C.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2, E = R.cam.eye, G2 = R.cam.tg, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, f = nrm(G2.map((v, i) => v - E[i])), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), h = Math.tan(cam.fov / 2), d = f.map((v, i) => v + r[i] * x * h * b.width / b.height + u[i] * y * h); if (d[1] > -.002) return; const k = -E[1] / d[1]; R.water.poke(E[0] + d[0] * k, E[2] + d[2] * k, .09, -.012); }
C.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); C.setPointerCapture(e.pointerId); pinch = 0; down = [e.clientX, e.clientY]; });
C.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; pan(dx / 2, dy / 2); } else if (e.shiftKey || e.buttons & 6) pan(dx, dy); else { cam.yaw -= dx * 0.006; tilt(cam.pitch + dy * 0.005); } touch(); });
for (const t of ['pointerup', 'pointercancel']) C.addEventListener(t, e => { if (t === 'pointerup' && down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) ripple(e); down = null; ptr.delete(e.pointerId); pinch = 0; }); C.addEventListener('contextmenu', e => e.preventDefault()); C.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -80, 80) * (e.ctrlKey ? 0.01 : 0.0016))); touch(); }, { passive: false }); C.addEventListener('dblclick', aim);
C.addEventListener('keydown', e => { const k = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (k) { cam.yaw += k[0]; tilt(cam.pitch + k[1]); } else if (e.key === '+' || e.key === '=') zoom(0.92); else if (e.key === '-') zoom(1.09); else return; e.preventDefault(); e.stopPropagation(); touch(); });
addEventListener('keydown', e => { const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox', mod = e.metaKey || e.ctrlKey; if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.shiftKey ? travel(future, past) : travel(past, future); return; } if (typing || mod) return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.type !== 'checkbox') { e.preventDefault(); setPlay(!playing); } if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); remove(); } if (e.key === ',' || e.key === '.') { setPlay(false); now = W.wrap((Math.round(now * FPS) + (e.key === '.' ? 1 : -1)) / FPS); touch(); } });

// ---- files ---------------------------------------------------------------------------------------------------
let dl = window.claude ? null : { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); } };
const saver = () => { for (const i of ['shot', 'rec']) if ($(i)) $(i).hidden = !dl || (i === 'rec' && !window.MediaRecorder); }; if (window.claude) window.claude.use('downloads').then(d => { dl = d; saver(); });
const say = m => { $('msg').textContent = m; }, name = x => `leeward-${S.species}-${S.age}y.${x}`;
const put = async (x, data) => { try { await dl.save({ filename: name(x), data }); } catch (e) { say('That file was not saved.'); } };
function shot() { if (!R) return; const done = R.samples >= FINAL; const V = viewOf(); const n = done ? 1 : 40; const v = $('view'), d = Math.min(devicePixelRatio || 1, 2); setPlay(false); R.resize(Math.round(v.clientWidth * d), Math.round(v.clientHeight * d), 1); if (!done) R.restart(); for (let i = 0; i < n; i++) R.render(V, true); C.toBlob(b => { if (b) put('png', b); }, 'image/png'); }
function record() { const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type || !C.captureStream) { say('This browser cannot record the view.'); return; } const m = new MediaRecorder(C.captureStream(30), { mimeType: type, videoBitsPerSecond: 24e6 }), parts = []; m.ondataavailable = e => parts.push(e.data); m.onstop = () => { $('rec').disabled = false; $('rec').textContent = 'Record 10 s'; put(type.includes('mp4') ? 'mp4' : 'webm', new Blob(parts, { type: type.split(';')[0] })); }; now = 0; setPlay(true); $('rec').disabled = true; $('rec').textContent = 'Recording'; m.start(); setTimeout(() => m.stop(), T * 1000); }

const ro = new ResizeObserver(() => { if (sway) drawTL(); touch(); }); ro.observe(svg); ro.observe($('view'));
C.addEventListener('webglcontextlost', e => { e.preventDefault(); $('fail').hidden = false; $('failText').textContent = 'The graphics card dropped this view. Reload the page to bring the tree back.'; });
panel(); hist(); setPlay(playing); window.leeward = { get S() { return S; }, get info() { return { fps, step, scale: STEPS[step][0], leaves: STEPS[step][1], capped, tris, growMs, samples: R && R.samples, now, n: tree && tree.n, sway: sway && Math.max(...sway) }; }, cam, touch, setPlay, aim, R, setNow(t, l) { now = t; if (l !== undefined) lap = l; touch(); }, showPanel, showLines, grow, wind, panel };
aim();
requestAnimationFrame(() => setTimeout(() => { grow(true); requestAnimationFrame(frame); }, 30));
}
