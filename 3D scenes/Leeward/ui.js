{
'use strict';
const $ = id => document.getElementById(id), W = Wind, T = W.T, FPS = W.FPS, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), clone = o => JSON.parse(JSON.stringify(o));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, handheld = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;

// ---- document -------------------------------------------------------------------------------------
const PRESETS = {
  'Still air': { base: [{ t: 0, v: 0.4 }], dir: [{ t: 0, v: 0 }], gusts: [], turb: 0.3 },
  'Light breeze': { base: [{ t: 0, v: 2.4 }, { t: 5, v: 3.6 }], dir: [{ t: 0, v: -8 }, { t: 5, v: 10 }], gusts: [{ t: 2.2, d: 2.5, peak: 2.6 }], turb: 0.5 },
  'Gusty afternoon': { base: [{ t: 0, v: 2.2 }, { t: 4.4, v: 3.4 }, { t: 8, v: 2.6 }], dir: [{ t: 0, v: -10 }, { t: 3.2, v: 14 }, { t: 7, v: 2 }], gusts: [{ t: 0.9, d: 2.5, peak: 6 }, { t: 4.3, d: 3.1, peak: 10.5 }, { t: 7.9, d: 1.6, peak: 4 }], turb: 0.6 },
  'Storm front': { base: [{ t: 0, v: 6 }, { t: 3, v: 9.5 }, { t: 8, v: 7 }], dir: [{ t: 0, v: -25 }, { t: 3, v: 20 }, { t: 7, v: -6 }], gusts: [{ t: 0.6, d: 2.2, peak: 7 }, { t: 2.9, d: 3.4, peak: 12.5 }, { t: 6.6, d: 2.4, peak: 9 }], turb: 0.95 }
};
const withIds = w => { w = clone(w); let i = 1; for (const k of ['gusts', 'base', 'dir']) for (const o of w[k]) o.id = k[0] + i++; w.next = i; return w; };
let S = { species: 'oak', age: 40, seed: 7, season: 1.35, density: 1, sway: 1, shutter: 220, sunEl: 38, sunAz: 268, detail: handheld ? 'light' : 'full', pinned: false, grid: true, measure: true, wind: withIds(PRESETS['Gusty afternoon']) };
const KEY = 'leeward.v1';
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.wind && Grow.SPECIES[o.species]) S = Object.assign(S, o); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };

let past = [], future = [], mark = clone(S);
function commit() { if (JSON.stringify(mark) === JSON.stringify(S)) return; past.push(mark); if (past.length > 80) past.shift(); future = []; mark = clone(S); save(); hist(); }
function hist() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; }
function travel(a, b) { if (!a.length) return; b.push(clone(S)); const old = S; S = a.pop(); mark = clone(S); save(); hist(); sel = null; if (['species', 'age', 'seed', 'detail'].some(k => old[k] !== S[k])) grow(false); panel(); wind(); }

// ---- engine ---------------------------------------------------------------------------------------
let R = null, why = '';
try { R = Render.create($('gl')); if (!R) why = 'This tool draws in WebGL 2, which this browser or device has switched off. Try a recent Chrome, Edge, Firefox or Safari on a computer.'; } catch (e) { why = 'The 3D view could not start: ' + e.message.slice(0, 300); console.error(e); }
if (!R) { $('fail').hidden = false; $('failText').textContent = why; }
let tree = null, built = null, rig = null, baked = null, sway = null, growMs = 0, now = 1.9, playing = !calm, dirty = true, still = 0, viewAge = 1e9, leafOut = 1, replay = null, tris = 0;
const cam = { yaw: -0.22, pitch: 0.25, dist: 40, tx: 0, ty: 8, tz: 0, fov: 0.50, fitH: 0 };
const touch = () => { dirty = true; still = performance.now(); if (R) R.restart(); };
function fit() { const v = $('view').getBoundingClientRect(), a = Math.max(0.4, v.width / Math.max(1, v.height)), h = tree.height, r = built.rad, t = Math.tan(cam.fov / 2); cam.dist = Math.max(h * 0.60 / t, r * 1.18 / (t * a)) + r * 0.5; cam.tx = cam.tz = 0; cam.ty = h * (a < 1 ? 0.56 : 0.455); cam.fitH = h; }
function grow(refit = true) {
  if (!R) return; const t0 = performance.now();
  tree = Grow.growTree(S); rig = W.rig(tree); built = Scene.build(tree, S.detail, S.seed); R.setTree(tree, built, rig); R.gl.finish(); growMs = performance.now() - t0;
  const old = cam.fitH; if (refit || !old) fit(); else { const k = tree.height / old; cam.dist *= k; cam.ty *= k; cam.tx *= k; cam.tz *= k; cam.fitH = tree.height; }
  wind(); touch();
}
function wind() { if (!R || !rig) return; baked = W.bake(S.wind, rig.f0); sway = W.swayTrace(rig, baked, S.sway); R.setWind(baked); drawTL(); inspector(); touch(); }
function startReplay() { replay = { t: performance.now() }; viewAge = 0; leafOut = 0; touch(); }

// ---- frame loop -------------------------------------------------------------------------------------
let note = '', noteT = 0, last = performance.now(), scale = 0.8, slow = [], fps = 0, hudT = 0; const FINAL = 96;
function frame(ts) {
  requestAnimationFrame(frame); if (!R || !tree || R.lost) return;
  const dt = Math.min(0.1, (ts - last) / 1000), raw = ts - last; last = ts;
  if (replay) {
    const e = (performance.now() - replay.t) / 1000, g = Math.min(1, e / 3.6), o = clamp((e - 3.1) / 1.7, 0, 1); viewAge = g < 1 ? tree.years * Math.pow(g, 0.85) : 1e9; leafOut = o; dirty = true;
    if (o >= 1) { replay = null; viewAge = 1e9; leafOut = 1; } }
  if (playing && !drag) { now = W.wrap(now + dt); dirty = true; }
  const v = $('view'), dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.max(16, Math.round(v.clientWidth * dpr)), ch = Math.max(16, Math.round(v.clientHeight * dpr));
  const idle = !playing && !replay && !dirty && ts - still > 260, V = Object.assign({}, S, { t: now, cam, viewAge, leafOut, exposure: 1, floor: Render.lin('#c2b8a6') });
  if (dirty || playing || $('gl').width !== cw || $('gl').height !== ch) {
    R.resize(cw, ch, scale); tris = R.render(V, false); R.restart(); dirty = false; overlay();
    slow.push(raw); if (slow.length >= 24) { slow.sort((a, b) => a - b); const m = slow[12]; fps = 1000 / m; if (m > 30 && scale > 0.45) scale = Math.max(0.45, scale * 0.86); else if (m < 13 && scale < 1) scale = Math.min(1, scale * 1.08); else if (m > 42 && !S.pinned && !replay && S.detail !== 'light') { S.detail = S.detail === 'full' ? 'medium' : 'light'; grow(false); panel(); save(); mark = clone(S); note = 'Detail lowered to ' + S.detail + ' to keep the motion smooth. Set it back under View.'; noteT = ts; } slow = []; }
  } else if (idle && R.samples < FINAL) { slow = []; R.resize(cw, ch, 1); R.render(V, true); $('msg').textContent = R.samples < FINAL ? 'Refining still, ' + R.samples + ' of ' + FINAL : ''; }
  else slow = [];
  if (note && ts - noteT > 7000) note = ''; if (playing || drag || note) $('msg').textContent = note;
  if (ts - hudT > 120) { hudT = ts; hud(); } head();
}
const num = n => Math.round(n).toLocaleString('en-US');
function hud() {
  const y = Math.min(tree.years, Math.max(0, Math.floor(viewAge)));
  $('who').textContent = tree.sp.name + ', ' + (replay && y < tree.years ? 'year ' + y + ' of ' + tree.years : tree.years + ' years old'); $('hH').textContent = tree.height.toFixed(1) + ' m'; $('hP').textContent = num(tris); $('hG').textContent = Math.round(growMs) + ' ms';
  const k = Render.season(S.species, S.season); $('hL').textContent = num(built.leaves * k.keep * S.density) + (k.blossom ? ' blossoms' : ''); $('hW').textContent = W.speed(S.wind, now).toFixed(1) + ' m/s'; $('hF').textContent = playing ? Math.round(fps) + ' fps' : 'Paused';
  const lo = S.sunEl < 9, vs = $('view').style; vs.setProperty('--hud', lo ? '#f6efe6' : '#1e2620'); vs.setProperty('--halo', lo ? '#4a3430' : '#e4dccd');
}
function overlay() {
  const o = $('over'); if (!S.measure || replay) { o.replaceChildren(); return; }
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
const seasonName = v => v < 0.5 ? 'Early spring' : v < 0.95 ? 'Late spring' : v < 1.85 ? 'Summer' : v < 2.35 ? 'Early autumn' : v < 2.95 ? 'Late autumn' : 'Winter';
const SL = {
  age: ['Age', 3, 80, 1, v => v + ' years', 'g'], season: ['Season', 0, 3.6, 0.01, seasonName], density: ['Foliage', 0.1, 1, 0.01, v => Math.round(v * 100) + '%'],
  sway: ['Flexibility', 0.2, 2.2, 0.01, v => v.toFixed(2) + '×', 'w'], turb: ['Turbulence', 0, 1.2, 0.01, v => Math.round(v * 100) + '%', 'w'], shutter: ['Motion blur shutter', 0, 360, 5, v => v ? v + '°' : 'Off'],
  sunEl: ['Sun height', 3, 70, 0.5, v => Math.round(v) + '°'], sunAz: ['Sun heading', 0, 360, 1, v => Math.round(v) + '°']
};
const get = k => k === 'turb' ? S.wind.turb : S[k], set = (k, v) => { if (k === 'turb') S.wind.turb = v; else S[k] = v; };
const slider = k => { const [n, a, b, st, f] = SL[k], v = get(k); return `<label class="row" for="s-${k}"><span>${n}</span><output id="o-${k}">${f(v)}</output><input type="range" id="s-${k}" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}" style="--f:${(v - a) / (b - a) * 100}%"></label>`; };
const seg = (k, o, n) => `<div class="seg" role="group" aria-label="${n}">${Object.entries(o).map(([v, l]) => `<button data-seg="${k}" data-v="${v}" id="g-${k}-${v}" aria-pressed="${S[k] === v}">${l}</button>`).join('')}</div>`;
function panel() {
  const f = document.activeElement && document.activeElement.id;
  $('panel').innerHTML = `<section><h2>Tree</h2>${seg('species', { oak: 'Oak', birch: 'Birch', cherry: 'Cherry', willow: 'Willow' }, 'Species')}${['age', 'season', 'density'].map(slider).join('')}
<div class="pair"><input type="number" id="seed" min="1" max="99999" value="${S.seed}" aria-label="Seed"><button id="dice">New seed</button></div><div class="pair" style="grid-template-columns:1fr"><button id="regrow">Replay growth</button></div></section>
<section><h2>Motion</h2>${['sway', 'turb', 'shutter'].map(slider).join('')}</section><section><h2>Light</h2>${['sunEl', 'sunAz'].map(slider).join('')}</section>
<section><h2>View</h2>${seg('detail', { light: 'Light', medium: 'Medium', full: 'Full' }, 'Detail')}<div class="pair"><label class="chk"><input type="checkbox" id="c-grid" ${S.grid ? 'checked' : ''}>Grid</label><label class="chk"><input type="checkbox" id="c-measure" ${S.measure ? 'checked' : ''}>Measure</label></div>
<div class="pair"><button id="frame">Frame tree</button><button id="shot">Save still</button></div><div class="pair" style="grid-template-columns:1fr"><button id="rec">Record loop</button></div></section>`;
  if (f && $(f)) $(f).focus(); saver();
}
let gt = 0;
$('panel').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const v = +e.target.value, [, a, b, , f, mode] = SL[k]; set(k, v); $('o-' + k).textContent = f(v); e.target.style.setProperty('--f', (v - a) / (b - a) * 100 + '%'); if (mode === 'g') { clearTimeout(gt); gt = setTimeout(() => grow(false), 40); } else if (mode === 'w') { clearTimeout(gt); gt = setTimeout(wind, 20); } touch(); });
$('panel').addEventListener('change', e => { const t = e.target; if (t.id === 'c-grid') { S.grid = t.checked; touch(); } if (t.id === 'c-measure') { S.measure = t.checked; touch(); } if (t.id === 'seed') { S.seed = clamp(Math.round(+t.value) || 1, 1, 99999); t.value = S.seed; grow(false); } commit(); });
$('panel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.seg) { if (b.dataset.seg === 'detail') S.pinned = true; S[b.dataset.seg] = b.dataset.v; const r = b.dataset.seg === 'species'; panel(); grow(false); if (r) fit(); commit(); }
  if (b.id === 'dice') { S.seed = 1 + Math.floor(Math.random() * 99998); $('seed').value = S.seed; grow(false); commit(); } if (b.id === 'regrow') startReplay(); if (b.id === 'frame') { fit(); touch(); } if (b.id === 'shot') shot(); if (b.id === 'rec') record(); });

// ---- wind timeline ------------------------------------------------------------------------------------
let sel = 'g2', drag = null, G = {}, VMAX = 24; const svg = $('tl');
const find = id => { for (const k of ['gusts', 'base', 'dir']) { const o = S.wind[k].find(q => q.id === id); if (o) return [k, o]; } return [null, null]; };
function drawTL() {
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
  $('preset').value = ''; wind();
});
const drop = () => { if (!drag) return; const s = drag.h !== 'scrub'; drag = null; if (s) commit(); touch(); }; svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
svg.addEventListener('dblclick', e => { const hit = document.elementFromPoint(e.clientX, e.clientY), sc = hit && hit.closest('[data-scrub]'); // capture retargets e.target to the svg
  if (!sc) return; const [x, y] = at(e), t = G.inv(x); if (sc.dataset.scrub === 'wind') add('gusts', { t: W.wrap(t - 0.9), d: 2.5, peak: clamp(G.iw(y) - W.curve(S.wind.base, t), 1, 18) }); if (sc.dataset.scrub === 'dir') add('dir', { t, v: clamp(G.id(y), -90, 90) }); });
svg.addEventListener('focusin', e => { const g = e.target.closest('[data-id]'); if (g && sel !== g.dataset.id && !drag) { sel = g.dataset.id; drawTL(); inspector(); } });
svg.addEventListener('keydown', e => { const g = e.target.closest('[data-id]'); if (!g || !/^Arrow/.test(e.key)) return; const [k, o] = find(g.dataset.id); if (!o) return; const st = e.shiftKey ? 5 : 1, dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; e.preventDefault(); e.stopPropagation(); o.t = k === 'gusts' ? W.wrap(o.t + dx * st / FPS) : clamp(o.t + dx * st / FPS, 0, T - 1 / FPS); if (k === 'gusts') o.peak = clamp(o.peak + dy * st * 0.1, 0.5, 18); else o.v = clamp(o.v + dy * st * (k === 'dir' ? 1 : 0.1), k === 'dir' ? -90 : 0, k === 'dir' ? 90 : 16); if (k !== 'gusts') S.wind[k].sort((a, b) => a.t - b.t); wind(); commit(); });
function add(k, o) { if (k !== 'gusts' && S.wind[k].some(q => Math.abs(q.t - o.t) < 1 / FPS)) { sel = S.wind[k].find(q => Math.abs(q.t - o.t) < 1 / FPS).id; drawTL(); inspector(); return; } o.id = k[0] + S.wind.next++; for (const q of ['t', 'd', 'v', 'peak']) if (q in o) o[q] = Math.round(o[q] * 100) / 100; S.wind[k].push(o); if (k !== 'gusts') S.wind[k].sort((a, b) => a.t - b.t); sel = o.id; $('preset').value = ''; wind(); commit(); }
function remove() { const [k, o] = find(sel); if (!o || (k !== 'gusts' && S.wind[k].length < 2)) return; S.wind[k] = S.wind[k].filter(q => q !== o); sel = null; $('preset').value = ''; wind(); commit(); }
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
$('preset').innerHTML = '<option value="">Wind presets</option>' + Object.keys(PRESETS).map(k => `<option>${k}</option>`).join(''); $('preset').onchange = e => { if (!PRESETS[e.target.value]) return; S.wind = withIds(PRESETS[e.target.value]); sel = S.wind.gusts[0] ? S.wind.gusts[0].id : null; panel(); wind(); commit(); };
const C = $('gl'), ptr = new Map(); let pinch = 0;
const pan = (dx, dy) => { const k = cam.dist * Math.tan(cam.fov / 2) * 2 / C.clientHeight; cam.tx -= Math.cos(cam.yaw) * dx * k; cam.tz += Math.sin(cam.yaw) * dx * k; cam.ty = clamp(cam.ty + dy * k, 0, 40); }, zoom = f => { cam.dist = clamp(cam.dist * f, 1.2, 160); };
C.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); C.setPointerCapture(e.pointerId); pinch = 0; });
C.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; pan(dx / 2, dy / 2); } else if (e.shiftKey || e.buttons & 6) pan(dx, dy); else { cam.yaw -= dx * 0.006; cam.pitch = clamp(cam.pitch + dy * 0.005, -0.25, 1.45); } touch(); });
for (const t of ['pointerup', 'pointercancel']) C.addEventListener(t, e => { ptr.delete(e.pointerId); pinch = 0; }); C.addEventListener('contextmenu', e => e.preventDefault()); C.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -80, 80) * (e.ctrlKey ? 0.01 : 0.0016))); touch(); }, { passive: false }); C.addEventListener('dblclick', () => { fit(); touch(); });
C.addEventListener('keydown', e => { const k = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (k) { cam.yaw += k[0]; cam.pitch = clamp(cam.pitch + k[1], -0.25, 1.45); } else if (e.key === '+' || e.key === '=') zoom(0.92); else if (e.key === '-') zoom(1.09); else return; e.preventDefault(); e.stopPropagation(); touch(); });
addEventListener('keydown', e => { const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox', mod = e.metaKey || e.ctrlKey; if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.shiftKey ? travel(future, past) : travel(past, future); return; } if (typing || mod) return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.type !== 'checkbox') { e.preventDefault(); setPlay(!playing); } if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); remove(); } if (e.key === ',' || e.key === '.') { setPlay(false); now = W.wrap((Math.round(now * FPS) + (e.key === '.' ? 1 : -1)) / FPS); touch(); } });

// ---- files ---------------------------------------------------------------------------------------------------
let dl = window.claude ? null : { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); } };
const saver = () => { for (const i of ['shot', 'rec']) if ($(i)) $(i).hidden = !dl || (i === 'rec' && !window.MediaRecorder); }; if (window.claude) window.claude.use('downloads').then(d => { dl = d; saver(); });
const say = m => { $('msg').textContent = m; }, name = x => `leeward-${S.species}-${S.age}y.${x}`;
const put = async (x, data) => { try { await dl.save({ filename: name(x), data }); } catch (e) { say('That file was not saved.'); } };
function shot() { if (!R) return; const done = R.samples >= FINAL; const V = Object.assign({}, S, { t: now, cam, viewAge, leafOut, exposure: 1, floor: Render.lin('#c2b8a6') }); const n = done ? 1 : 40; const v = $('view'), d = Math.min(devicePixelRatio || 1, 2); setPlay(false); R.resize(Math.round(v.clientWidth * d), Math.round(v.clientHeight * d), 1); if (!done) R.restart(); for (let i = 0; i < n; i++) R.render(V, true); C.toBlob(b => { if (b) put('png', b); }, 'image/png'); }
function record() { const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type || !C.captureStream) { say('This browser cannot record the view.'); return; } const m = new MediaRecorder(C.captureStream(30), { mimeType: type, videoBitsPerSecond: 24e6 }), parts = []; m.ondataavailable = e => parts.push(e.data); m.onstop = () => { $('rec').disabled = false; $('rec').textContent = 'Record loop'; put(type.includes('mp4') ? 'mp4' : 'webm', new Blob(parts, { type: type.split(';')[0] })); }; now = 0; setPlay(true); $('rec').disabled = true; $('rec').textContent = 'Recording 10 s'; m.start(); setTimeout(() => m.stop(), T * 1000); }

const ro = new ResizeObserver(() => { if (sway) drawTL(); touch(); }); ro.observe(svg); ro.observe($('view'));
C.addEventListener('webglcontextlost', e => { e.preventDefault(); $('fail').hidden = false; $('failText').textContent = 'The graphics card dropped this view. Reload the page to bring the tree back.'; });
panel(); hist(); setPlay(playing); window.leeward = { get S() { return S; }, get info() { return { fps, scale, tris, growMs, samples: R && R.samples, now, n: tree && tree.n, sway: sway && Math.max(...sway) }; }, cam, touch, setPlay, setNow(t) { now = t; touch(); }, grow, wind, panel };
requestAnimationFrame(() => setTimeout(() => { grow(true); if (!calm) startReplay(); requestAnimationFrame(frame); }, 30));
}
