// Year-by-year tree growth.
// Buds compete for light in a voxel shadow grid, light is turned into vigour, vigour flows up from
// the root and is split at every fork, and starved branches are shed. One loop pass = one year.
(function (root) {
'use strict';

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// height(age) follows a saturating curve: Hmax * (1 - exp(-k age))^p
const SPECIES = {
  oak: {
    name: 'Oak', latin: 'Quercus robur', hmax: 24, k: 0.034, p: 0.97, trunk: 0.0148,
    lambda: 0.50, alpha: 2.0, angle: 64, xi: 0.42, grav: 0.02, wander: 0.20, shed: 0.42, clear: 0.15,
    spread: 0.98, base: 0.15, top: 0.42, pipe: 2.35, leaf: 0, leafLen: 0.135, droop: 0.12, flex: 0.85, leaves: 1.0, twig: 0.42, fall: 0.03, up: 0.62, lift: 0.035
  },
  birch: {
    name: 'Birch', latin: 'Betula pendula', hmax: 23, k: 0.045, p: 1.0, trunk: 0.0105,
    lambda: 0.60, alpha: 2.0, angle: 44, xi: 0.30, grav: 0.10, wander: 0.13, shed: 0.36, clear: 0.20,
    spread: 0.52, base: 0.16, top: 0.34, pipe: 2.45, leaf: 1, leafLen: 0.085, droop: 0.62, flex: 1.35, leaves: 1.0, twig: 0.62, fall: 0.026, up: 0.8, lift: 0.05
  },
  cherry: {
    name: 'Cherry', latin: 'Prunus serrulata', hmax: 12.5, k: 0.055, p: 0.95, trunk: 0.021,
    lambda: 0.47, alpha: 2.0, angle: 58, xi: 0.40, grav: 0.0, wander: 0.18, shed: 0.42, clear: 0.15,
    spread: 1.12, base: 0.15, top: 0.46, pipe: 2.35, leaf: 2, leafLen: 0.10, droop: 0.15, flex: 1.0, leaves: 1.0, twig: 0.36, fall: 0.03, up: 0.65, lift: 0.04
  },
  willow: {
    name: 'Willow', latin: 'Salix babylonica', hmax: 18, k: 0.06, p: 0.95, trunk: 0.022,
    lambda: 0.48, alpha: 2.0, angle: 58, xi: 0.38, grav: 0.02, wander: 0.18, shed: 0.42, clear: 0.15,
    spread: 0.92, base: 0.22, top: 0.5, pipe: 2.4, leaf: 3, leafLen: 0.125, droop: 1.0, flex: 1.7, leaves: 1.0, twig: 0.5, weep: 1, fall: 0.034, up: 0.75, lift: 0.05
  }
};

function heightAt(sp, age) { return sp.hmax * Math.pow(1 - Math.exp(-sp.k * age), sp.p); }

const MAXN = 90000;

function growTree(opt) {
  const sp = SPECIES[opt.species], years = Math.max(2, Math.round(opt.age)), R = rng(opt.seed * 7919 + 13);
  const H = heightAt(sp, years);
  // Simulation unit is one metamer (internode). Yearly step count follows the height curve.
  const px = new Float32Array(MAXN), py = new Float32Array(MAXN), pz = new Float32Array(MAXN);
  const dx = new Float32Array(MAXN), dy = new Float32Array(MAXN), dz = new Float32Array(MAXN);
  const par = new Int32Array(MAXN), main = new Int32Array(MAXN).fill(-1), lat = new Int32Array(MAXN).fill(-1);
  const birth = new Float32Array(MAXN), order = new Uint8Array(MAXN), dead = new Uint8Array(MAXN), budDead = new Uint8Array(MAXN);
  const Q = new Float32Array(MAXN), V = new Float32Array(MAXN), cnt = new Int32Array(MAXN), roll = new Float32Array(MAXN);
  const Lb = new Float32Array(MAXN), Tb = new Float32Array(MAXN);
  let n = 0;

  const seg = 0.30;                                   // metres per metamer while simulating
  const Hs = Math.max(2.2, H), crownR = Hs * sp.spread * 0.5;
  // Shadow voxels
  const cell = Math.max(0.34, Hs / 34), GX = 84, GY = 56, half = GX / 2;
  const grid = new Float32Array(GX * GX * GY);
  const PYR = 5, fall = [0, 0, 0, 0, 0, 0];
  for (let q = 0; q <= PYR; q++) fall[q] = (opt.fall || sp.fall) * Math.pow(1.8, -q) * Math.pow(cell / 0.52, -0.6);
  function shade(x, y, z, s) {
    const cx = Math.floor(x / cell + half), cy = Math.floor(y / cell), cz = Math.floor(z / cell + half);
    for (let q = 0; q <= PYR; q++) {
      const yy = cy - q; if (yy < 0 || yy >= GY) continue;
      const v = fall[q] * s, x0 = Math.max(0, cx - q), x1 = Math.min(GX - 1, cx + q), z0 = Math.max(0, cz - q), z1 = Math.min(GX - 1, cz + q);
      for (let zz = z0; zz <= z1; zz++) { const o = (yy * GX + zz) * GX; for (let xx = x0; xx <= x1; xx++) grid[o + xx] += v; }
    }
  }
  function at(cx, cy, cz) {
    if (cx < 0 || cz < 0 || cx >= GX || cz >= GX || cy < 0) return 3; if (cy >= GY) return 0;
    return grid[(cy * GX + cz) * GX + cx];
  }
  const self = fall[0];
  // A soft crown outline per species keeps the silhouette recognisable without forcing it.
  let hNow = 1;
  const ph = [R() * 9, R() * 9, R() * 9, R() * 9];
  function outline(x, y, z) {
    const h = hNow, t = y / h, r = Math.hypot(x, z), W = h * sp.spread * 0.5;
    if (t < sp.base && h > 3) return 0;
    const u = (t - sp.base) / (1 - sp.base), pk = sp.top, an = Math.atan2(z, x);
    const lump = 1 + 0.13 * Math.sin(an * 3 + ph[0] + t * 5) + 0.10 * Math.sin(an * 5 + ph[1] - t * 9) + 0.07 * Math.sin(an * 2 + ph[2] + t * 14);
    const d = u < pk ? r / (W * lump * Math.pow(Math.max(0.02, u / pk), 0.55))
      : Math.hypot(r / (W * lump), (u - pk) / (1.02 - pk));
    return d < 0.82 ? 1 : Math.max(0, 1 - (d - 0.82) / 0.26);
  }
  function light(x, y, z) {
    const s = at(Math.floor(x / cell + half), Math.floor(y / cell), Math.floor(z / cell + half));
    return Math.max(0.0, 1 - Math.max(0, s - self)) * outline(x, y, z);
  }
  function add(p, x, y, z, ux, uy, uz, yr, ord) {
    const i = n++;
    px[i] = x; py[i] = y; pz[i] = z; dx[i] = ux; dy[i] = uy; dz[i] = uz;
    par[i] = p; birth[i] = yr; order[i] = ord; shade(x, y, z, 1);
    roll[i] = p < 0 ? R() * 6.283 : roll[p] + 2.39996 + (R() - 0.5) * 0.7;
    return i;
  }
  const V3 = [0, 0, 0];
  function open(x, y, z) { // direction of least shadow around a bud
    const cx = Math.floor(x / cell + half), cy = Math.floor(y / cell), cz = Math.floor(z / cell + half);
    let gx = 0, gy = 0, gz = 0;
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (let i = -1; i <= 1; i++) {
      if (!i && !j && !k) continue;
      const s = 1.6 - Math.min(1.6, at(cx + i, cy + j, cz + k)), w = s / Math.sqrt(i * i + j * j + k * k);
      gx += i * w; gy += j * w; gz += k * w;
    }
    const r = Math.hypot(x, z) + 1e-4, h = hNow; // push back towards the crown when over the edge
    const over = Math.max(0, r / (h * sp.spread * 0.5) - 0.9) * 4; gy *= sp.up; gx -= x / r * over; gz -= z / r * over;
    const l = Math.hypot(gx, gy, gz) + 1e-6; V3[0] = gx / l; V3[1] = gy / l; V3[2] = gz / l;
  }
  function shoot(p, ux, uy, uz, k, yr, ord, lateral) {
    let x = px[p], y = py[p], z = pz[p], prev = p;
    for (let m = 0; m < k && n < MAXN - 4; m++) {
      open(x, y, z);
      const trunk = ord === 0 ? 1 : 0, xi = sp.xi * (trunk ? 0.25 : 1), wa = sp.wander * (trunk ? 0.55 : 1);
      ux += V3[0] * xi * 0.5 + (R() - 0.5) * wa * 2; uz += V3[2] * xi * 0.5 + (R() - 0.5) * wa * 2;
      uy += V3[1] * xi * 0.5 + (R() - 0.5) * wa * 1.4 + (trunk ? 0.34 : sp.lift);
      const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
      const s = seg * (0.86 + R() * 0.28);
      x += ux * s; y += uy * s; z += uz * s; if (y < 0.25) y = 0.25;
      const i = add(prev, x, y, z, ux, uy, uz, yr + m / k * 0.8, ord);
      if (m === 0 && lateral) lat[prev] = i; else main[prev] = i;
      prev = i;
    }
  }

  add(-1, 0, 0, 0, 0, 1, 0, 0, 0);
  const BARE = 0.90;                                  // share of shade lost once a shoot stops carrying leaves
  const weak = new Uint8Array(MAXN);
  const unshade = i => shade(px[i], py[i], pz[i], -(weak[i] ? 1 - BARE : 1));
  for (let yr = 1; yr <= years; yr++) {
    hNow = Math.max(1.2, heightAt(sp, yr));
    const want = hNow, N0 = n;
    // 1. light at each bud, then the sum carried down to the root
    let topY = 0;
    for (let i = 0; i < N0; i++) if (!dead[i]) {
      if (py[i] > topY) topY = py[i];
      if (!weak[i] && yr - birth[i] > 3) { weak[i] = 1; shade(px[i], py[i], pz[i], -BARE); }
    }
    for (let i = 0; i < N0; i++) {
      Q[i] = 0; cnt[i] = 1; Lb[i] = 0; Tb[i] = 0; if (dead[i]) continue;
      const L = light(px[i], py[i], pz[i]);
      if (main[i] < 0) { if (budDead[i] < 3) Tb[i] = L; }
      if (lat[i] < 0 && i > 0 && budDead[i] < 3) {
        const age = yr - birth[i]; if (age < 7) Lb[i] = L * (age < 2.2 ? 0.9 : 0.35);
      }
      if (Tb[i] + Lb[i] < 0.02 && yr - birth[i] > 3) budDead[i]++;
    }
    for (let i = N0 - 1; i >= 0; i--) {
      if (dead[i]) continue;
      Q[i] += Tb[i] + Lb[i];
      const p = par[i]; if (p >= 0) { Q[p] += Q[i]; cnt[p] += cnt[i]; }
    }
    // 2. shed branches that no longer pay for themselves
    if (yr > 4) for (let i = 1; i < N0; i++) {
      if (dead[i]) continue;
      if (dead[par[i]]) { dead[i] = 1; unshade(i); continue; }
      const isLat = lat[par[i]] === i, age = yr - birth[i];
      if (isLat && age > 2.5 && (Q[i] / Math.pow(cnt[i], 0.82) < sp.shed * 0.24 ||
          (py[i] < want * sp.clear && age > 4))) {
        dead[i] = 1; lat[par[i]] = -1; budDead[par[i]] = 9; unshade(i);
      }
    }
    // 3. vigour flows up from the root, split at every fork (Borchert–Honda)
    for (let i = 0; i < N0; i++) V[i] = 0;
    V[0] = sp.alpha * Q[0];
    for (let i = 0; i < N0; i++) {
      if (dead[i]) continue;
      const v = V[i], m = main[i], l = lat[i];
      const qm = m >= 0 && !dead[m] ? Q[m] : Tb[i], ql = l >= 0 && !dead[l] ? Q[l] : Lb[i];
      const lam = order[i] === 0 ? Math.min(0.72, sp.lambda + 0.08 * (yr < years * 0.35 ? 1 : 0)) : sp.lambda;
      const sum = lam * qm + (1 - lam) * ql; if (sum <= 1e-5) continue;
      const vm = v * lam * qm / sum, vl = v * (1 - lam) * ql / sum;
      if (m >= 0 && !dead[m]) V[m] = vm; else Tb[i] = -vm;   // negative = vigour delivered to a bud
      if (l >= 0 && !dead[l]) V[l] = vl; else Lb[i] = -vl;
    }
    // 4. buds with enough vigour push new shoots
    const maxLen = Math.max(1, Math.round((want - topY) / seg + 1.0));
    for (let i = 0; i < N0 && n < MAXN - 64; i++) {
      if (dead[i]) continue;
      const crowd = 1 - Math.min(0.9, n / MAXN);
      if (Tb[i] < 0) {
        let k = Math.floor(-Tb[i] * crowd + R() * 0.6);
        k = Math.min(k, order[i] === 0 ? Math.max(1, maxLen) : 4);
        if (py[i] > want * 1.0 && order[i] === 0) k = 0; else if (py[i] > want * 1.03) k = 0;
        if (k > 0) shoot(i, dx[i], dy[i], dz[i], k, yr - 1, order[i], false);
      }
      if (Lb[i] < 0 && -Lb[i] > 0.75 + R() * 0.5) {
        const k = Math.min(3, Math.floor(-Lb[i] * crowd + 0.25));
        if (k > 0 && !(py[i] < want * sp.clear && yr > 6)) {
          // side bud: tilt away from the parent axis, golden-angle roll
          const a = (sp.angle + (R() - 0.5) * 24) * Math.PI / 180, ax = dx[i], ay = dy[i], az = dz[i];
          let sx = az, sy = 0, sz = -ax, sl = Math.hypot(sx, sz); if (sl < 0.05) { sx = 1; sz = 0; sl = 1; } sx /= sl; sz /= sl;
          const tx = ay * sz - az * sy, ty = az * sx - ax * sz, tz = ax * sy - ay * sx, c = Math.cos(roll[i]), s = Math.sin(roll[i]);
          const ox = sx * c + tx * s, oy = sy * c + ty * s, oz = sz * c + tz * s, ca = Math.cos(a), sa = Math.sin(a);
          shoot(i, ax * ca + ox * sa, ay * ca + oy * sa, az * ca + oz * sa, k, yr - 1, Math.min(250, order[i] + 1), true);
        }
      }
    }
  }

  // ---- compact, dropping shed wood -------------------------------------------------------------
  const map = new Int32Array(n).fill(-1); let N = 0;
  for (let i = 0; i < n; i++) if (!dead[i] && (i === 0 || map[par[i]] >= 0)) map[i] = N++;
  const cap = sp.weep ? N + 60000 : N;
  const o = {
    pos: new Float32Array(cap * 3), parent: new Int32Array(cap), birth: new Float32Array(cap), order: new Uint8Array(cap),
    main: new Int32Array(cap).fill(-1), radius: new Float32Array(cap), limb: new Int32Array(cap)
  };
  let top = 0.1;
  for (let i = 0; i < n; i++) if (map[i] >= 0) top = Math.max(top, py[i]);
  const S = H / top;
  for (let i = 0; i < n; i++) {
    const j = map[i]; if (j < 0) continue;
    o.pos[j * 3] = px[i] * S; o.pos[j * 3 + 1] = py[i] * S; o.pos[j * 3 + 2] = pz[i] * S;
    o.parent[j] = i ? map[par[i]] : -1; o.birth[j] = birth[i]; o.order[j] = order[i];
    if (main[i] >= 0 && map[main[i]] >= 0) o.main[j] = map[main[i]];
  }
  // relax kinks along each axis
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < N; i++) {
    const m = o.main[i], p = o.parent[i]; if (m < 0 || p < 0) continue;
    for (let c = 0; c < 3; c++) o.pos[i * 3 + c] = o.pos[i * 3 + c] * 0.5 + (o.pos[p * 3 + c] + o.pos[m * 3 + c]) * 0.25;
  }
  // ---- weeping species hang long withies from the outer crown -----------------------------------
  if (sp.weep) {
    const N1 = N;
    for (let i = 1; i < N1 && N < cap - 40; i++) {
      if (years - o.birth[i] > 5 || o.order[i] === 0) continue;
      const tip = o.main[i] < 0; if (R() > (tip ? 0.42 : 0.10)) continue;
      let x = o.pos[i * 3], y = o.pos[i * 3 + 1], z = o.pos[i * 3 + 2]; const r = Math.hypot(x, z) + 0.01;
      const len = Math.min(y - 0.5, (0.35 + R() * 0.75) * H * 0.40), st = 0.46, k = Math.floor(len / st); if (k < 2) continue;
      let a = R() * 6.283, ux = x / r * 0.55 + Math.cos(a) * 0.35, uz = z / r * 0.55 + Math.sin(a) * 0.35, uy = 0.25, prev = i;
      for (let q = 0; q < k && N < cap - 2; q++) {
        ux = ux * 0.70 + (R() - 0.5) * 0.10; uz = uz * 0.70 + (R() - 0.5) * 0.10; uy = uy * 0.6 - 0.42;
        const l = Math.hypot(ux, uy, uz); x += ux / l * st; y += uy / l * st; z += uz / l * st;
        const j = N++; o.pos[j * 3] = x; o.pos[j * 3 + 1] = y; o.pos[j * 3 + 2] = z;
        o.parent[j] = prev; o.birth[j] = Math.max(o.birth[i], years - 1.6) + q / k; o.order[j] = Math.min(250, o.order[i] + 1);
        if (q > 0 || tip) o.main[prev] = j; prev = j;
      }
    }
  }
  // ---- girth: pipe model, area of a fork is conserved --------------------------------------------
  const e = sp.pipe, acc = new Float64Array(N), tipR = 0.0042;
  for (let i = N - 1; i >= 0; i--) {
    if (acc[i] === 0) acc[i] = Math.pow(tipR, e);
    acc[i] += Math.pow(tipR * 0.32, e);
    o.radius[i] = Math.pow(acc[i], 1 / e);
    const p = o.parent[i]; if (p >= 0) acc[p] += acc[i];
  }
  // match a believable trunk girth for the height without touching the twigs
  const trunkR = Math.max(0.02, H * sp.trunk * (0.75 + 0.25 * Math.min(1, years / 60))), r0 = o.radius[Math.min(N - 1, 3)];
  const g = Math.log(trunkR / tipR) / Math.log(Math.max(r0 / tipR, 1.01));
  for (let i = 0; i < N; i++) o.radius[i] = Math.min(trunkR * 1.15, tipR * Math.pow(o.radius[i] / tipR, g));
  // limb id: which first-order branch a node belongs to
  let limbs = 0;
  for (let i = 0; i < N; i++) { const p = o.parent[i]; o.limb[i] = p < 0 ? 0 : o.order[i] === 0 ? 0 : o.order[i] === 1 && o.order[p] === 0 ? ++limbs : o.limb[p]; }
  let rad = 0; for (let i = 0; i < N; i++) rad = Math.max(rad, Math.hypot(o.pos[i * 3], o.pos[i * 3 + 2]));
  o.n = N; o.height = H; o.spread = rad; o.years = years; o.trunkR = trunkR; o.sp = sp;
  return o;
}

root.Grow = { growTree, SPECIES, rng, heightAt };
})(typeof window !== 'undefined' ? window : globalThis);
