// Wind track + tree motion. Everything is a pure function of time, so scrubbing, looping and
// sub-frame motion blur all land on exactly the same pose.
(function (root) {
'use strict';
const T = 10, FPS = 24, NS = 1200, K = 14;            // loop seconds, frame rate, baked samples, sway classes
const TAU = Math.PI * 2, wrap = t => ((t % T) + T) % T;

// ---- keyframed curves (periodic, monotone cubic: never overshoots a key) -------------------------
function curve(keys, t) {
  const n = keys.length; if (!n) return 0; if (n === 1) return keys[0].v;
  t = wrap(t);
  let i = n - 1; for (let k = 0; k < n; k++) if (keys[k].t <= t) i = k; if (t < keys[0].t) i = n - 1;
  const K0 = j => { const m = ((j % n) + n) % n; return { t: keys[m].t + T * Math.floor(j / n), v: keys[m].v }; };
  if (t < keys[0].t) t += T;
  const a = K0(i - 1), b = K0(i), c = K0(i + 1), d = K0(i + 2);
  const h = Math.max(1e-4, c.t - b.t), s = (c.v - b.v) / h, s0 = (b.v - a.v) / Math.max(1e-4, b.t - a.t), s1 = (d.v - c.v) / Math.max(1e-4, d.t - c.t);
  const m0 = s * s0 <= 0 ? 0 : Math.sign(s) * Math.min(Math.abs(s0 + s) / 2, 3 * Math.min(Math.abs(s0), Math.abs(s)));
  const m1 = s * s1 <= 0 ? 0 : Math.sign(s) * Math.min(Math.abs(s1 + s) / 2, 3 * Math.min(Math.abs(s1), Math.abs(s)));
  const u = (t - b.t) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b.v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * c.v + (u3 - u2) * h * m1;
}
const ATTACK = 0.36;                                   // gusts arrive faster than they leave
function envelope(u) {
  if (u <= 0 || u >= 1) return 0;
  if (u < ATTACK) { const x = u / ATTACK; return x * x * (3 - 2 * x); }
  return Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (u - ATTACK) / (1 - ATTACK)), 1.15);
}
const gustAt = (g, t) => g.peak * envelope(wrap(t - g.t) / g.d);
function speed(w, t) { let v = Math.max(0, curve(w.base, t)); for (const g of w.gusts) v += gustAt(g, t); return v; }

// ---- bake: drive one damped oscillator per sway class with the wind load -------------------------
function noise(R, lo, hi, slope) {
  const out = new Float32Array(NS); let e = 0; const c = [];
  for (let j = 0; j < 14; j++) { const h = Math.round(lo * Math.pow(hi / lo, (j + R()) / 14)), a = Math.pow(h, -slope); c.push([h, a, R() * TAU]); e += a * a / 2; }
  for (let i = 0; i < NS; i++) { let v = 0; for (const [h, a, p] of c) v += a * Math.sin(TAU * h * i / NS + p); out[i] = v / Math.sqrt(e); }
  return out;
}
function bake(w, f0) {
  const R = root.Grow.rng(77), U = new Float32Array(NS), D = new Float32Array(NS + 1), A = new Float32Array(K * NS), C = new Float32Array(K * NS), dir = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { const t = i / NS * T; U[i] = speed(w, t); dir[i] = curve(w.dir, t) * Math.PI / 180; }
  for (let i = 0; i < NS; i++) D[i + 1] = D[i] + U[i] * T / NS;
  const dt = T / NS, I = w.turb, freq = new Float32Array(K);
  for (let k = 0; k < K; k++) {
    const f = f0 * Math.pow(4.4 / f0, k / (K - 1)), om = TAU * f; freq[k] = f;
    const n1 = noise(R, 2, Math.min(60, 8 + f * 14), 0.45), n2 = noise(R, 2, Math.min(60, 8 + f * 14), 0.35);
    let x = 0, v = 0, y = 0, z = 0;
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < NS; i++) {
      const u = U[i], g = u * (1 + 0.42 * I * n1[i]) / 10, F = g * Math.abs(g), G = 0.75 * I * n2[i] * u * u / 100, zeta = 0.10 + 0.05 * k / K + 0.006 * u;
      v += (om * om * (F - x) - 2 * zeta * om * v) * dt; x += v * dt;
      z += (om * om * (G - y) - 2 * zeta * om * z) * dt; y += z * dt;
      if (pass === 2) { A[k * NS + i] = x; C[k * NS + i] = y; }
    }
  }
  return { U, D, A, C, dir, freq, f0, total: D[NS] };
}

// ---- pose: walk the skeleton from root to tip ----------------------------------------------------
function rig(tree) {
  const n = tree.n, R = root.Grow.rng(tree.n + 5), f0 = Math.min(1.3, Math.max(0.22, 4.6 / tree.height));
  const off = new Float32Array(n * 3), len = new Float32Array(n), comp = new Float32Array(n), cls = new Float32Array(n), jit = new Float32Array(n);
  tree.pos[1] = -0.12;
  for (let i = 0; i < n; i++) {
    const p = tree.parent[i], r = tree.radius[i];
    if (p < 0) { continue; }
    let l = 0; for (let c = 0; c < 3; c++) { off[i * 3 + c] = tree.pos[i * 3 + c] - tree.pos[p * 3 + c]; l += off[i * 3 + c] ** 2; }
    l = Math.sqrt(l); len[i] = l;
    const eps = 0.00018 + 0.00020 * Math.exp(-r / 0.022);
    comp[i] = Math.min(0.045, eps * tree.sp.flex * l / Math.max(r, 0.0045));     // constant-stress limb: bend per metre ~ 1 / radius
    if (tree.pos[i * 3 + 1] < 0.8) comp[i] *= 0.3;                            // root flare is stiff
    const f = Math.min(4.4, f0 * Math.pow(tree.trunkR / r, 0.52));
    cls[i] = Math.min(K - 1.001, Math.max(0, Math.log(f / f0) / Math.log(4.4 / f0) * (K - 1)));
    const fork = tree.main[p] !== i, o = tree.order[i];
    jit[i] = fork ? jit[p] + (R() - 0.5) * (o === 1 ? 0.9 : 0.35) : jit[p];
  }
  // tallest path, for the sway read-out
  let tip = 0; for (let i = 0; i < n; i++) if (tree.pos[i * 3 + 1] > tree.pos[tip * 3 + 1]) tip = i;
  const path = []; for (let i = tip; i >= 0; i = tree.parent[i]) path.push(i); path.reverse();
  return { tree, n, off, len, comp, cls, jit, f0, path };
}
// P: xyz + local wind speed. Q: rotation xyz + growth (0..1). `only` limits the walk to one path.
function pose(rg, bk, t, sway, viewAge, P, Q, only) {
  const { tree, off, comp, cls, jit } = rg, par = tree.parent, rest = tree.pos, birth = tree.birth, yrs = tree.years;
  const { U, A, C, dir } = bk, full = viewAge >= yrs, H = tree.height, m = only ? only.length : rg.n;
  const rate = NS / T, di = dir[Math.floor(wrap(t) * rate) % NS], wx = Math.cos(di), wz = Math.sin(di), s0 = wrap(t) * rate + NS * 4;
  for (let q = 0; q < m; q++) {
    const i = only ? only[q] : q, p = par[i], a = i * 4;
    if (p < 0) { P[a] = 0; P[a + 1] = rest[1]; P[a + 2] = 0; P[a + 3] = 0; Q[a] = Q[a + 1] = Q[a + 2] = 0; Q[a + 3] = full ? 1 : Math.min(1, viewAge / yrs); continue; }
    const b = p * 4, i3 = i * 3, X = rest[i3], Y = rest[i3 + 1], Z = rest[i3 + 2];
    // gust front crosses the crown at walking-to-running pace, each limb answers in its own time
    const s = s0 - ((X * wx + Z * wz) * 0.115 + jit[i]) * rate, si = s | 0, sf = s - si, u0 = si % NS, u1 = (si + 1) % NS;
    const k = cls[i] | 0, kf = cls[i] - k, k0 = k * NS, k1 = k0 + NS;
    const av = (A[k0 + u0] * (1 - sf) + A[k0 + u1] * sf) * (1 - kf) + (A[k1 + u0] * (1 - sf) + A[k1 + u1] * sf) * kf;
    const cv = (C[k0 + u0] * (1 - sf) + C[k0 + u1] * sf) * (1 - kf) + (C[k1 + u0] * (1 - sf) + C[k1 + u1] * sf) * kf;
    const ox = off[i3], oy = off[i3 + 1], oz = off[i3 + 2], g = full ? 1 : Math.min(1, Math.max(0, (viewAge - birth[i]) * 1.1));
    const c = comp[i] * sway / (rg.len[i] + 1e-6), hp = 0.55 + 0.45 * Math.min(1, Y / H);
    let ka = c * av * hp, kc = c * cv * hp; const lim = 0.09 / (rg.len[i] + 1e-6); ka = lim * Math.tanh(ka / lim); kc = lim * Math.tanh(kc / lim);
    // torque axis = segment x force; force = along-wind drag + cross-wind sway + a little lift
    const fx = wx * ka - wz * kc, fz = wz * ka + wx * kc, fy = Math.abs(ka) * 0.10;
    let ex = (oy * fz - oz * fy) * 0.5, ey = (oz * fx - ox * fz) * 0.5, ez = (ox * fy - oy * fx) * 0.5;
    // compose small rotation with the parent's
    const px = Q[b], py = Q[b + 1], pz = Q[b + 2], pw = Math.sqrt(Math.max(0, 1 - px * px - py * py - pz * pz));
    const ew = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey - ez * ez));
    let qx = ew * px + ex * pw + ey * pz - ez * py, qy = ew * py - ex * pz + ey * pw + ez * px, qz = ew * pz + ex * py - ey * px + ez * pw, qw = ew * pw - ex * px - ey * py - ez * pz;
    if (qw < 0) { qx = -qx; qy = -qy; qz = -qz; qw = -qw; }
    // rotate the rest offset, scaled by how far this shoot has grown
    const tx = 2 * (qy * oz - qz * oy), ty = 2 * (qz * ox - qx * oz), tz = 2 * (qx * oy - qy * ox);
    P[a] = P[b] + (ox + qw * tx + qy * tz - qz * ty) * g; P[a + 1] = P[b + 1] + (oy + qw * ty + qz * tx - qx * tz) * g; P[a + 2] = P[b + 2] + (oz + qw * tz + qx * ty - qy * tx) * g;
    P[a + 3] = (U[u0] * (1 - sf) + U[u1] * sf) * hp;
    Q[a] = qx; Q[a + 1] = qy; Q[a + 2] = qz;
    Q[a + 3] = full ? 1 : g <= 0 ? 0 : Math.pow(Math.min(1, Math.max(0.0, (viewAge - birth[i] + 0.2) / (yrs - birth[i] + 0.2))), 0.8);
  }
}
// Crown-top displacement in metres for every frame of the loop.
function swayTrace(rg, bk, sway) {
  const P = new Float32Array(rg.n * 4), Q = new Float32Array(rg.n * 4), N = T * FPS, out = new Float32Array(N), tip = rg.path[rg.path.length - 1] * 4, r = rg.tree.pos, j = tip / 4 * 3;
  for (let f = 0; f < N; f++) { pose(rg, bk, f / FPS, sway, 1e9, P, Q, rg.path); out[f] = Math.hypot(P[tip] - r[j], P[tip + 2] - r[j + 2]); }
  return out;
}
root.Wind = { T, FPS, NS, K, ATTACK, wrap, curve, envelope, speed, bake, rig, pose, swayTrace };
})(typeof window !== 'undefined' ? window : globalThis);
