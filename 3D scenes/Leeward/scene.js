// Turns a grown skeleton into GPU buffers: wood segments, twigs, leaves, and baked sky visibility.
(function (root) {
'use strict';
const DETAIL = {
  light:  { leaves: 60000,  leafSeg: 2, wood: [[16, 5], [8, 3], [5, 2], [3, 1]], twig: [3, 2], grow: 1.55 },
  medium: { leaves: 130000, leafSeg: 4, wood: [[28, 8], [12, 4], [6, 2], [4, 1]], twig: [3, 2], grow: 1.18 },
  full:   { leaves: 215000, leafSeg: 7, wood: [[48, 14], [20, 6], [8, 3], [5, 2]], twig: [4, 3], grow: 1.0 }
};
// half-width of each leaf along its length, 0 = stalk, 1 = tip
const LEAF = [
  v => 0.33 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.8) * (1 - 0.30 * Math.pow(Math.abs(Math.sin(v * Math.PI * 3.5)), 2)),  // oak, lobed
  v => 0.36 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.55)), 1.0),                                                                    // birch, small spade
  v => 0.27 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.85)), 0.9),                                                                    // cherry, oval with a drawn tip
  v => 0.085 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.7)                                                                    // willow, lance
];

function leafMesh(kind, seg) {                          // x = side, y = along, z = fold/curl
  const v = [], ix = [], w = LEAF[kind];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, h = (i === 0 || i === seg) ? 0 : w(t), c = -0.20 * t * t;
    if (h === 0) v.push(0, t, c, 0); else v.push(-h, t, c + h * 0.35, -1, 0, t, c, 0, h, t, c + h * 0.35, 1);
  }
  const row = i => i === 0 ? 0 : 1 + (i - 1) * 3, last = 1 + (seg - 1) * 3;
  for (let i = 0; i < seg; i++) {
    const a = row(i), b = row(i + 1);
    if (i === 0) ix.push(a, b + 1, b, a, b + 2, b + 1);
    else if (i === seg - 1) ix.push(a, a + 1, last, a + 1, a + 2, last);
    else ix.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
  }
  return { v: new Float32Array(v), i: new Uint16Array(ix) };
}
function blossomMesh() {                                // five notched petals in a shallow cup
  const v = [0, 0.5, 0, 0], ix = [];
  for (let p = 0; p < 5; p++) {
    const a = p / 5 * 6.2832, b = v.length / 4, P = (r, d, z, s) => v.push(Math.sin(a + d) * r, 0.5 + Math.cos(a + d) * r, z, s);
    P(0.30, -0.42, 0.10, -1); P(0.50, -0.30, 0.17, -1); P(0.46, 0, 0.15, 0.5); P(0.50, 0.30, 0.17, 1); P(0.30, 0.42, 0.10, 1);
    ix.push(0, b, b + 4, b, b + 1, b + 2, b, b + 2, b + 4, b + 2, b + 3, b + 4);
  }
  return { v: new Float32Array(v), i: new Uint16Array(ix) };
}
function tubeMesh(sides, rings) {                       // x = angle 0..1, y = along 0..1
  const v = [], ix = [];
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= sides; s++) v.push(s / sides, r / rings);
  for (let r = 0; r < rings; r++) for (let s = 0; s < sides; s++) { const a = r * (sides + 1) + s, b = a + sides + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  return { v: new Float32Array(v), i: new Uint16Array(ix) };
}

const cl = (v, a, b) => v < a ? a : v > b ? b : v;
function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function basisQuat(x, y, z) {                           // columns x,y,z
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], tr = m00 + m11 + m22;
  let s, q;
  if (tr > 0) { s = Math.sqrt(tr + 1) * 2; q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  else if (m00 > m11 && m00 > m22) { s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  else if (m11 > m22) { s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  else { s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s]; }
  return q;
}
const OFF = 2.0;                                        // metres covered by a normalised short

function build(tree, detail, seed) {
  const D = DETAIL[detail], sp = tree.sp, n = tree.n, R = root.Grow.rng(seed * 31 + 7), pos = tree.pos, par = tree.parent;
  // ---- which shoots carry leaves: the last few segments of every branch
  const td = new Uint8Array(n).fill(255);
  for (let i = n - 1; i > 0; i--) { if (tree.main[i] < 0) td[i] = 0; const p = par[i]; if (td[i] + 1 < td[p]) td[p] = td[i] + 1; }
  const leafy = [], reach = sp.weep ? 40 : 2; let wsum = 0;
  for (let i = 1; i < n; i++) if (td[i] <= reach && tree.radius[i] < 0.028 && (!sp.weep || tree.years - tree.birth[i] < 3 || td[i] < 2)) { const w = sp.weep ? 1 : 1 / (1 + td[i] * 0.55); leafy.push(i, w); wsum += w; }
  const perTwig = sp.weep ? 5 : sp.leaf === 1 ? 11 : 9, young = Math.min(1, 0.05 + tree.years / 22), want = Math.round(Math.min(D.leaves, D.leaves * young)), nTw = want / perTwig;
  const maxT = Math.ceil(nTw * 1.15) + 64, maxL = maxT * perTwig;
  const tw = new ArrayBuffer(maxT * 24), tI16 = new Int16Array(tw), tU32 = new Uint32Array(tw), tU8 = new Uint8Array(tw);
  const lf = new ArrayBuffer(maxL * 24), lI16 = new Int16Array(lf), lU32 = new Uint32Array(lf), lU8 = new Uint8Array(lf);
  const lw = new Float32Array(maxL * 4);
  const S = v => Math.round(cl(v, -1, 1) * 32767), twigLen = sp.twig * (0.55 + 0.45 * Math.min(1, tree.years / 15));
  let T = 0, L = 0;
  for (let a = 0; a < leafy.length; a += 2) {
    const i = leafy[a], p = par[i], e = nTw * leafy[a + 1] / wsum; let k = Math.floor(e + R());
    const sx = pos[i * 3] - pos[p * 3], sy = pos[i * 3 + 1] - pos[p * 3 + 1], sz = pos[i * 3 + 2] - pos[p * 3 + 2], sl = Math.hypot(sx, sy, sz) || 1;
    const cr = Math.hypot(pos[i * 3], pos[i * 3 + 2]) + 0.3;
    for (; k > 0 && T < maxT; k--) {
      const along = td[i] === 0 && R() < 0.3 ? 0 : R(), ang = R() * 6.2832, cz = R() * 2 - 1, cs = Math.sqrt(1 - cz * cz);
      const bx = -sx * along, by = -sy * along, bz = -sz * along;
      const dir = sp.weep ? norm([sx / sl * 0.7 + cs * Math.cos(ang) * 0.6, sy / sl * 0.7 + cz * 0.25 - 0.15, sz / sl * 0.7 + cs * Math.sin(ang) * 0.6])
        : norm([sx / sl * 0.55 + cs * Math.cos(ang) * 0.75 + pos[i * 3] / cr * 0.30, sy / sl * 0.45 + cz * 0.62 + 0.18 - sp.droop * 0.35, sz / sl * 0.55 + cs * Math.sin(ang) * 0.75 + pos[i * 3 + 2] / cr * 0.30]);
      const len = twigLen * (0.55 + R() * 0.75) * (sp.weep ? 0.35 : 1), drp = sp.droop * 0.55, ph = Math.floor(R() * 256), o = T * 12;
      tI16[o] = S(bx / OFF); tI16[o + 1] = S(by / OFF); tI16[o + 2] = S(bz / OFF); tI16[o + 3] = S(Math.min(0.0042, tree.radius[i] * 0.62) / 0.02);
      tI16[o + 4] = S(dir[0] * len / OFF); tI16[o + 5] = S(dir[1] * len / OFF); tI16[o + 6] = S(dir[2] * len / OFF); tI16[o + 7] = S(drp * len / OFF);
      tU32[T * 6 + 4] = i; tU8[T * 24 + 20] = Math.floor(R() * 256); tU8[T * 24 + 21] = 255; tU8[T * 24 + 22] = 0; tU8[T * 24 + 23] = ph;
      let side = Math.abs(dir[1]) > 0.94 ? [1, 0, 0] : norm([dir[2], 0, -dir[0]]); const upv = cross(side, dir); if (upv[1] < 0) { side = side.map(v => -v); upv[0] *= -1; upv[1] *= -1; upv[2] *= -1; }
      for (let j = 0; j < perTwig && L < maxL; j++) {
        const s = perTwig === 1 ? 1 : 0.14 + 0.86 * (j + R() * 0.5) / (perTwig - 0.5), sg = j === perTwig - 1 ? (R() - 0.5) * 0.6 : (j & 1 ? 1 : -1), spread = 0.95 + R() * 0.4;
        const oy = -drp * len * s * s;
        const ox = bx + dir[0] * len * s, oyy = by + dir[1] * len * s + oy, oz = bz + dir[2] * len * s;
        const ax = norm([dir[0] * 0.62 + side[0] * sg * spread * 0.85 + (R() - 0.5) * 0.7, dir[1] * 0.45 + 0.05 - sp.droop * 0.85 + (R() - 0.5) * 0.75, dir[2] * 0.62 + side[2] * sg * spread * 0.85 + (R() - 0.5) * 0.7]);
        let nm = norm([upv[0] * 0.5 + pos[i * 3] / cr * 0.45 + (R() - 0.5) * 1.0, 0.85 + (R() - 0.5) * 0.5, upv[2] * 0.5 + pos[i * 3 + 2] / cr * 0.45 + (R() - 0.5) * 1.0]);
        const d = nm[0] * ax[0] + nm[1] * ax[1] + nm[2] * ax[2]; nm = norm([nm[0] - ax[0] * d, nm[1] - ax[1] * d, nm[2] - ax[2] * d]);
        const qt = basisQuat(cross(ax, nm), ax, nm), sz2 = sp.leafLen * (0.68 + R() * 0.55) * (0.75 + 0.25 * s) * D.grow, m = L * 12;
        lI16[m] = S(ox / OFF); lI16[m + 1] = S(oyy / OFF); lI16[m + 2] = S(oz / OFF); lI16[m + 3] = S(sz2 / 0.4);
        lI16[m + 4] = S(qt[0]); lI16[m + 5] = S(qt[1]); lI16[m + 6] = S(qt[2]); lI16[m + 7] = S(qt[3]);
        lU32[L * 6 + 4] = i; lU8[L * 24 + 20] = Math.floor(R() * 256); lU8[L * 24 + 21] = 255; lU8[L * 24 + 22] = Math.floor(s * 255); lU8[L * 24 + 23] = ph;
        lw[L * 4] = pos[i * 3] + ox; lw[L * 4 + 1] = pos[i * 3 + 1] + oyy; lw[L * 4 + 2] = pos[i * 3 + 2] + oz; lw[L * 4 + 3] = sz2 * sz2 * 0.42; L++;
      }
      T++;
    }
  }
  // ---- sky visibility: leaf area in voxels, marched outwards over the upper hemisphere
  const G = 30, H = tree.height * 1.06, rad = tree.spread + 0.8, cxz = 2 * rad / G, cy = H / G, den = new Float32Array(G * G * G), vis = new Float32Array(G * G * G);
  const vi = (x, y, z) => (cl(Math.floor(y / cy), 0, G - 1) * G + cl(Math.floor((z + rad) / cxz), 0, G - 1)) * G + cl(Math.floor((x + rad) / cxz), 0, G - 1);
  for (let l = 0; l < L; l++) den[vi(lw[l * 4], lw[l * 4 + 1], lw[l * 4 + 2])] += lw[l * 4 + 3];
  const dirs = [[0, 1, 0, 1]]; for (let k = 0; k < 6; k++) { const a = k * 1.0472; dirs.push([Math.cos(a) * 0.6, 0.8, Math.sin(a) * 0.6, 0.8]); dirs.push([Math.cos(a + 0.5) * 0.93, 0.37, Math.sin(a + 0.5) * 0.93, 0.45]); }
  let dw = 0; for (const d of dirs) dw += d[3];
  function sky(x, y, z) {
    let sum = 0; const st = Math.min(cxz, cy);
    for (const d of dirs) {
      let o = 0, X = x, Y = y, Z = z;
      for (let k = 0; k < 40; k++) { X += d[0] * st; Y += d[1] * st; Z += d[2] * st; if (Y > H || X < -rad || X > rad || Z < -rad || Z > rad) break; o += den[vi(X, Y, Z)]; }
      sum += d[3] * Math.exp(-o * 0.5 * st / (cxz * cxz * cy));
    }
    return sum / dw;
  }
  for (let y = 0; y < G; y++) for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) { const id = (y * G + z) * G + x; if (den[id] > 0) vis[id] = sky((x + 0.5) * cxz - rad, (y + 0.5) * cy, (z + 0.5) * cxz - rad); else vis[id] = -1; }
  const visAt = (x, y, z) => { const v = vis[vi(x, y, z)]; return v < 0 ? sky(x, y, z) : v; };
  for (let l = 0; l < L; l++) lU8[l * 24 + 21] = Math.round(255 * visAt(lw[l * 4] + (R() - 0.5) * cxz, lw[l * 4 + 1] + (R() - 0.5) * cy, lw[l * 4 + 2] + (R() - 0.5) * cxz));
  for (let t = 0; t < T; t++) { const i = tU32[t * 6 + 4]; tU8[t * 24 + 21] = Math.round(255 * visAt(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])); }
  // shuffle leaves so any prefix is an even thinning of the whole crown
  const tmp = new Uint32Array(6);
  for (let l = L - 1; l > 0; l--) { const j = Math.floor(R() * (l + 1)); for (let c = 0; c < 6; c++) { tmp[c] = lU32[l * 6 + c]; lU32[l * 6 + c] = lU32[j * 6 + c]; lU32[j * 6 + c] = tmp[c]; } }
  // ground occlusion map
  const GA = 64, gext = rad * 1.5, gao = new Uint8Array(GA * GA);
  for (let z = 0; z < GA; z++) for (let x = 0; x < GA; x++) { const X = ((x + 0.5) / GA * 2 - 1) * gext, Z = ((z + 0.5) / GA * 2 - 1) * gext; let v = Math.abs(X) < rad && Math.abs(Z) < rad ? sky(X, 0.05, Z) : 1;
    v *= 1 - 0.55 * Math.exp(-Math.max(0, Math.hypot(X, Z) - tree.trunkR) / (0.35 + tree.trunkR)); gao[z * GA + x] = Math.round(255 * v); }

  // ---- wood: one Hermite tube per segment, bucketed by girth
  const buckets = [[], [], [], []], vlen = new Float32Array(n), side = new Float32Array(n * 3), tan = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = par[i], m = tree.main[i]; let a = [0, 1, 0], b = null;
    if (p >= 0) a = norm([pos[i * 3] - pos[p * 3], pos[i * 3 + 1] - pos[p * 3 + 1], pos[i * 3 + 2] - pos[p * 3 + 2]]);
    if (m >= 0) b = norm([pos[m * 3] - pos[i * 3], pos[m * 3 + 1] - pos[i * 3 + 1], pos[m * 3 + 2] - pos[i * 3 + 2]]);
    const t = p < 0 ? [0, 1, 0] : b ? norm([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) : a;
    tan.set(t, i * 3);
    let s = p >= 0 ? [side[p * 3], side[p * 3 + 1], side[p * 3 + 2]] : [1, 0, 0]; let d = s[0] * t[0] + s[1] * t[1] + s[2] * t[2];
    if (Math.abs(d) > 0.96) { s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; d = s[0] * t[0] + s[1] * t[1] + s[2] * t[2]; }
    side.set(norm([s[0] - t[0] * d, s[1] - t[1] * d, s[2] - t[2] * d]), i * 3);
    if (p >= 0) { vlen[i] = vlen[p] + Math.hypot(pos[i * 3] - pos[p * 3], pos[i * 3 + 1] - pos[p * 3 + 1], pos[i * 3 + 2] - pos[p * 3 + 2]); const r = tree.radius[i]; buckets[r > 0.085 ? 0 : r > 0.032 ? 1 : r > 0.011 ? 2 : 3].push(i); }
  }
  const wood = new Float32Array((n - 1) * 20), wI = new Uint32Array(wood.buffer), ranges = []; let w = 0;
  for (const B of buckets) {
    const start = w;
    for (const i of B) {
      const p = par[i], o = w * 20, cont = tree.main[p] === i || p === 0, r1 = tree.radius[i]; let T0, S0, r0;
      if (cont) { T0 = [tan[p * 3], tan[p * 3 + 1], tan[p * 3 + 2]]; S0 = [side[p * 3], side[p * 3 + 1], side[p * 3 + 2]]; r0 = Math.min(tree.radius[p], r1 * 1.7); }
      else {
        const a = norm([pos[i * 3] - pos[p * 3], pos[i * 3 + 1] - pos[p * 3 + 1], pos[i * 3 + 2] - pos[p * 3 + 2]]); T0 = norm([a[0] + tan[p * 3] * 0.55, a[1] + tan[p * 3 + 1] * 0.55, a[2] + tan[p * 3 + 2] * 0.55]);
        S0 = [side[i * 3], side[i * 3 + 1], side[i * 3 + 2]]; r0 = Math.min(r1 * 1.45, tree.radius[p] * 0.94);
      }
      wI[o] = p; wI[o + 1] = i; wood[o + 2] = visAt(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); wood[o + 3] = cont ? 1 : 0;
      wood.set(T0, o + 4); wood[o + 7] = r0; wood[o + 8] = tan[i * 3]; wood[o + 9] = tan[i * 3 + 1]; wood[o + 10] = tan[i * 3 + 2]; wood[o + 11] = r1;
      wood.set(S0, o + 12); wood[o + 15] = vlen[p]; wood[o + 16] = side[i * 3]; wood[o + 17] = side[i * 3 + 1]; wood[o + 18] = side[i * 3 + 2]; wood[o + 19] = vlen[i]; w++;
    }
    ranges.push([start, w - start]);
  }
  // crown points for leaves that tear loose
  const crown = new Float32Array(256 * 3); for (let k = 0; k < 256; k++) { const l = Math.floor(R() * L) * 4; crown[k * 3] = lw[l]; crown[k * 3 + 1] = lw[l + 1]; crown[k * 3 + 2] = lw[l + 2]; }
  let area = 0; for (let l = 0; l < L; l++) area += lw[l * 4 + 3];
  return { leaf: new Uint8Array(lf, 0, L * 24), leaves: L, twig: new Uint8Array(tw, 0, T * 24), twigs: T, wood: wood.subarray(0, w * 20), ranges, gao, GA, gext, crown, D, area, rad: tree.spread, height: tree.height };
}
root.Scene = { build, leafMesh, blossomMesh, tubeMesh, DETAIL, OFF };
})(typeof window !== 'undefined' ? window : globalThis);
