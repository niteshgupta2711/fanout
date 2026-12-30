// Still water: a GPU wave-equation ripple field, planar reflections, a lit shallow bed, sun glitter and sunbeams.
(function (root) {
'use strict';
const { sin, cos, sqrt, PI, max, floor, exp, round } = Math, T = 10, HZ = 60, LONG = 60, SW = [[0.5, 9.0, 4, .5], [1.9, 6.1, 5, .3], [2.7, 4.3, 6, .2]], f = v => (+v).toFixed(6);
// short wind ripples; every wave fits a whole number of cycles into the loop
const RIP = [[0.92, .3], [0.61, -.5], [0.43, .9], [0.31, -.15], [0.23, .55], [0.17, -.8]].map(([l, a]) => { const k = 2 * PI / l, w = sqrt(9.81 * k + 7.3e-5 * k * k * k); return [k, a, round(w * T / (2 * PI))]; });

// the height and slope of the surface, shared with anything that floats on it
const SURF = `
uniform sampler2D uRip; uniform vec4 uRg, uWa, uWv; // field centre xz, size, texel | swell m, ripple gain, time, wind | wind dir, trunk r, bed clarity
vec3 swell(vec2 p){ vec3 o = vec3(0.0); float a = uWa.x * smoothstep(90.0, 25.0, length(p)); ${SW.map(([d, l, c, s]) => `{ vec2 k = vec2(${f(cos(d) * 2 * PI / l)}, ${f(sin(d) * 2 * PI / l)}); float q = dot(k, p) - ${f(2 * PI * c / T)} * uWa.z; o += ${f(s)} * a * vec3(sin(q), k * cos(q)); }`).join(' ')} return o; }
float field(vec2 p){ vec2 u = (p - uRg.xy) / uRg.z + 0.5, e = min(u, 1.0 - u); return textureLod(uRip, u, 0.0).r * smoothstep(0.0, 0.04, min(e.x, e.y)); }
vec2 fieldSlope(vec2 p){ float d = uRg.z * uRg.w; return vec2(field(p + vec2(d, 0.0)) - field(p - vec2(d, 0.0)), field(p + vec2(0.0, d)) - field(p - vec2(0.0, d))) / (2.0 * d); }
`;
function shaders(K) {
  const { HEAD, LIGHT, OUT, NOISE } = K;
  const SKYX = `
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p, 1e5); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.3; a *= 0.5; } return s; }
vec3 skyFull(vec3 d, float disc){ vec3 c = sky(d); float s = max(dot(d, uSun), 0.0), h = max(d.y, 0.0);
  vec2 q = d.xz / (h + 0.16); float cl = fbm(q * 0.62 + vec2(40.0, 71.0)), wisp = fbm(q * vec2(0.35, 1.5) + vec2(90.0, 20.0)), m = smoothstep(0.50, 0.78, cl) * 0.85 + smoothstep(0.52, 0.85, wisp) * 0.35; m *= smoothstep(0.02, 0.22, h); float th = smoothstep(0.50, 0.95, fbm((q + uSun.xz * 0.25) * 0.62 + vec2(40.0, 71.0)));
  vec3 lit = uHor * 0.80 + uSkyC * 0.42 + uSunC * (0.055 + 0.20 * pow(s, 10.0)); c = mix(c, lit * mix(1.06, 0.74, th), clamp(m, 0.0, 1.0) * 0.72); c += uSunC * (0.35 * pow(s, 350.0) + 0.9 * pow(s, 2600.0)) + uSunC * 26.0 * disc * smoothstep(0.999962, 0.999982, s);
  vec2 a = normalize(d.xz + 1e-5); float fw = 0.0014, h1 = 0.034 + 0.050 * fbm(a * 2.3 + 31.0) + 0.006 * vn(a * 40.0 + 60.0, 1e5), h2 = 0.012 + 0.030 * fbm(a * 4.1 + 11.0) + 0.0065 * vn(a * 95.0 + 200.0, 1e5) + 0.003 * vn(a * 260.0 + 500.0, 1e5);
  vec3 hz = sky(normalize(vec3(d.x, 0.0, d.z))), g1 = mix(hz, uZen * 0.42 + uGndC * 0.12, 0.34), g2 = mix(hz, uGndC * vec3(0.28, 0.36, 0.26) + uZen * 0.10, 0.52); g1 = mix(g1, hz, exp(-d.y * 46.0) * 0.55); g2 = mix(g2, hz, exp(-d.y * 90.0) * 0.62); c = mix(c, g1, smoothstep(h1 + fw, h1 - fw, d.y)); c = mix(c, g2, smoothstep(h2 + fw, h2 - fw, d.y)); return c; }
`;
  const FULL = HEAD + `out vec2 vUV; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUV = p; gl_Position = vec4(p * 2.0 - 1.0, 1.0, 1.0); }`;
  const FS_SKY2 = HEAD + LIGHT + OUT + NOISE + SKYX + `in vec2 vUV; uniform mat4 uIVP, uVP1; uniform vec4 uT; uniform float uDisc; void main(){ vec4 a = uIVP * vec4(vUV * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); if (d.y < 0.0) d = normalize(vec3(d.x, 0.0, d.z)); oC = vec4(skyFull(d, uDisc), 1e4); vec4 q = uVP1 * vec4(uEye + d * 800.0, 1.0); oV = vec4((vUV * 2.0 - 1.0 - q.xy / q.w) * 0.5 * uT.z, 0.0, 1.0); }`;
  // wave equation: r height, g velocity
  const FS_SIM = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; uniform vec4 uRg, uK; uniform int uN; uniform vec4 uS[24], uZ[24]; // K: c2, damping, trunk r, grid
float H(ivec2 p, float own){ ivec2 n = ivec2(uK.w); if (p.x < 0 || p.y < 0 || p.x >= n.x || p.y >= n.y) return own; vec2 w = ((vec2(p) + 0.5) / uK.w - 0.5) * uRg.z + uRg.xy; return length(w) < uK.z ? own : texelFetch(uA, p, 0).r; }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec2 s = texelFetch(uA, p, 0).rg, w = (vUV - 0.5) * uRg.z + uRg.xy; float h = s.r, l = (H(p + ivec2(1, 0), h) + H(p - ivec2(1, 0), h) + H(p + ivec2(0, 1), h) + H(p - ivec2(0, 1), h)) * 0.6666667 + (H(p + ivec2(1, 1), h) + H(p - ivec2(1, 1), h) + H(p + ivec2(-1, 1), h) + H(p + ivec2(1, -1), h)) * 0.1666667 - 3.3333333 * h;
  float v = (s.g + uK.x * l) * uK.y; for (int i = 0; i < uN; i++) { vec2 a = uS[i].xy, d = uS[i].zw - a; float t = clamp(dot(w - a, d) / max(dot(d, d), 1e-8), 0.0, 1.0), q = dot(w - a - d * t, w - a - d * t) / (uZ[i].x * uZ[i].x); if (q < 9.0) v += uZ[i].y * (1.0 - q) * exp(-q); }
  vec2 e = min(vUV, 1.0 - vUV); float sp = smoothstep(0.0, 0.06, min(e.x, e.y)); h = (h + v) * mix(0.93, 0.9994, sp); if (length(w) < uK.z) { h = 0.0; v = 0.0; } o = vec4(clamp(h, -0.08, 0.08), clamp(v, -0.05, 0.05), 0.0, 1.0); }`;
  const VS_WATER = HEAD + `layout(location=0) in vec2 aV; uniform mat4 uVP; uniform vec4 uCt;` + SURF + `out vec3 vW; void main(){ float r = uCt.z * (exp(aV.x * uCt.w) - 1.0), a = aV.y * 6.2831853; vec2 p = uCt.xy + r * vec2(cos(a), sin(a)); vW = vec3(p.x, swell(p).x + field(p), p.y); gl_Position = uVP * vec4(vW, 1.0); }`;
  const FS_WATER = HEAD + LIGHT + OUT + NOISE + SURF + SKYX + `
in vec3 vW; uniform mat4 uVP, uVP1; uniform vec4 uT; uniform sampler2D uRef, uRefV; uniform vec2 uRes; uniform float uFinal;
const vec3 RP[6] = vec3[6](${RIP.map(([k, a, c]) => `vec3(${f(k)}, ${f(a)}, ${f(2 * PI * c / T)})`).join(',')});
void main(){
  vec2 p = vW.xz; vec3 E = uEye - vW; float dist = length(E); vec3 V = E / dist; float fp = max(length(dFdx(p)), length(dFdy(p))) + 1e-5, var = 2.0e-6; vec3 sw = swell(p); vec2 sl = sw.yz + fieldSlope(p) * smoothstep(0.35, 0.03, fp);
  // cat's paws: wind ripples come and go in patches
  float gust = vn(p * 0.16 + vec2(40.0, 60.0) , 1e5), amp = uWa.y * (0.0035 + 0.0021 * uWa.w) * (0.25 + 1.3 * smoothstep(0.30, 0.80, gust)), wob = vn(p * 0.9 + 80.0, 1e5) * 3.0; for (int i = 0; i < 6; i++) { float k = RP[i].x, c = cos(RP[i].y), s = sin(RP[i].y); vec2 d = vec2(uWv.x * c - uWv.y * s, uWv.x * s + uWv.y * c); float w = exp(-pow(k * fp * 0.42, 2.0)), a = amp * (i < 3 ? 1.0 : 1.25); sl += d * a * cos(k * dot(d, p) - RP[i].z * uWa.z + wob * (1.0 + float(i) * 0.4)) * w; var += 0.5 * a * a * (1.0 - w * w); }
  vec3 N = normalize(vec3(-sl.x, 1.0, -sl.y)); float nv = max(dot(N, V), 0.012), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
  // mirror image, looked up where the bent ray would meet the reflected scene
  vec2 uv = gl_FragCoord.xy / uRes; float dr = clamp(textureLod(uRef, uv, 0.0).a - dist, 0.05, 40.0); vec3 R = reflect(-V, N); R.y = abs(R.y) + 1e-4; vec3 P = vW + R * dr; vec4 q = uVP * vec4(P.x, -P.y, P.z, 1.0); vec2 u1 = q.xy / q.w * 0.5 + 0.5; vec2 ed = min(u1, 1.0 - u1); float ins = smoothstep(-0.002, 0.03, min(ed.x, ed.y)); u1 = clamp(u1, 0.001, 0.999); float lod = clamp(log2(1.0 + sqrt(var) * dr / dist * uRes.y * 0.9), 0.0, 4.0); vec3 refl = textureLod(uRef, u1, lod).rgb; if (ins < 0.999) refl = mix(skyFull(R, 0.0), refl, ins);
  // the bed: sand and pebbles under a hand's depth of water near the tree, deeper further out
  float r0 = length(p), dep = 0.07 + 0.55 * smoothstep(1.5, 16.0, r0) + 0.03 * vn(p * 0.6 + 33.0, 1e5); vec3 Tv = refract(-V, N, 0.75); vec2 b = p + Tv.xz / max(-Tv.y, 0.2) * dep; float peb = vn(b * 9.0 + 70.0, 1e5) * 0.6 + vn(b * 23.0 + 20.0, 1e5) * 0.4, fine = smoothstep(0.10, 0.01, fp); vec3 bed = mix(vec3(0.115, 0.095, 0.066), vec3(0.255, 0.215, 0.155), smoothstep(0.35, 0.75, peb) * fine + 0.45 * (1.0 - fine)); bed = mix(bed, vec3(0.050, 0.062, 0.030), smoothstep(0.45, 0.75, vn(b * 0.7 + 12.0, 1e5)) * 0.6);
  vec3 Ts = refract(-uSun, vec3(0.0, 1.0, 0.0), 0.75); vec2 s0 = b - Ts.xz / -Ts.y * dep; float d2 = uRg.z * uRg.w * 1.5, lap = (field(s0 + vec2(d2, 0.0)) + field(s0 - vec2(d2, 0.0)) + field(s0 + vec2(0.0, d2)) + field(s0 - vec2(0.0, d2)) - 4.0 * field(s0)) / (d2 * d2); vec2 cq = s0 * 3.1 + vec2(sin(uWa.z * 0.6283185 * 3.0 + s0.y * 2.0), cos(uWa.z * 0.6283185 * 2.0 + s0.x * 2.3)) * 0.35; float cn = abs(vn(cq + 90.0, 1e5) - vn(cq * 1.3 + 40.0, 1e5)), caus = clamp(1.0 - lap * dep * 0.25, 0.35, 3.0) * mix(1.0, 0.72 + 1.5 * exp(-cn * 16.0), fine * smoothstep(0.55, 0.05, dep) * 0.8);
  float sh = shadeGround(vec3(s0.x, 0.0, s0.y)), sb = 1.0 - (0.02 + 0.98 * pow(1.0 - max(uSun.y, 0.0), 5.0)), path = dep / max(-Tv.y, 0.2) + dep / max(-Ts.y, 0.3); vec3 ab = exp(-path * vec3(2.6, 1.25, 1.35) * uWv.w); vec3 low = bed * (uSunC * max(-Ts.y, 0.0) * max(uSun.y, 0.05) * 1.6 * sb * sh * caus + uSkyC * 0.85) * ab + (1.0 - ab.g) * vec3(0.020, 0.050, 0.047) * (uSunC * 0.30 * (0.35 + 0.65 * sh) * sb + uSkyC * 0.8);
  vec3 col = mix(low, refl, F);
  // glitter: the share of tiny facets that mirror the sun into the eye
  vec3 H = normalize(V + uSun); float s2 = var + 3.5e-5 + fp * fp * 1e-4; vec2 m = -H.xz / max(H.y, 0.05) + N.xz / N.y; float pd = exp(-dot(m, m) / (2.0 * s2)) / (6.2831853 * s2), Fh = 0.02 + 0.98 * pow(1.0 - max(dot(V, H), 0.0), 5.0); col += uSunC * min(3.14159 * pd * Fh / (4.0 * nv * pow(max(H.y, 0.1), 4.0)), 42.0) * shade(vW, 0.02, 0.10);
  oC = vec4(haze(col, vW), dist); vec4 c0 = uVP * vec4(vW, 1.0), c1 = uVP1 * vec4(vW, 1.0); vec2 vs = (c0.xy / c0.w - c1.xy / c1.w) * 0.5 * uT.z, vr = textureLod(uRefV, u1, 0.0).rg; oV = vec4(mix(vs, vr, smoothstep(0.03, 0.30, F)), 0.0, 1.0); }`;
  // light scattered in the mist between leaves
  const FS_BEAM = HEAD + LIGHT + `in vec2 vUV; out vec4 o; uniform sampler2D uA; uniform mat4 uIVP; uniform vec4 uBm; // strength, frame jitter
void main(){ vec4 a = uIVP * vec4(vUV * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); float z = min(texture(uA, vUV).a, 60.0), j = fract(ign(gl_FragCoord.xy) + uBm.y), g = 0.0, st = z / 14.0; for (int i = 0; i < 14; i++) { float t = (float(i) + j) * st; vec3 p = uEye + d * t; vec3 q = (uLVP * vec4(p, 1.0)).xyz * 0.5 + 0.5; float s = all(greaterThan(q.xy, vec2(0.0))) && all(lessThan(q.xy, vec2(1.0))) ? textureLod(uSh, vec3(q.xy, q.z - 0.0004), 0.0) : 1.0; g += s * exp(-max(p.y, 0.0) * 0.12) * st; } float c = dot(d, uSun), ph = 0.10 + 0.55 * pow(max(c, 0.0), 6.0) + 0.9 * pow(max(c, 0.0), 40.0); o = vec4(uSunC * g * ph * uBm.x * 0.0042, 1.0); }`;
  const FS_ADD = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; void main(){ vec2 t = 1.0 / vec2(textureSize(uA, 0)); vec3 s = texture(uA, vUV).rgb * 2.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.785398; s += texture(uA, vUV + vec2(cos(a), sin(a)) * t * (i % 2 == 0 ? 1.5 : 2.6)).rgb; } o = vec4(s * 0.1, 0.0); }`;
  return { FULL, FS_SKY2, FS_SIM, VS_WATER, FS_WATER, FS_BEAM, FS_ADD };
}

function create(gl, K, opt = {}) {
  const S = shaders(K), { program, progs, tex, buf, bind, fbo } = K; program('sky2', S.FULL, S.FS_SKY2); program('sim', S.FULL, S.FS_SIM); program('water', S.VS_WATER, S.FS_WATER); program('beam', S.FULL, S.FS_BEAM); program('add', S.FULL, S.FS_ADD);
  const G = opt.grid || 1024, SIZE = 40, ctr = [4, 7], C = .62, st = [0, 1].map(() => { const t = tex(gl.RG16F, G, G, gl.RG, gl.HALF_FLOAT, gl.LINEAR); return { t, f: fbo(t) }; }); let cur = 0, simT = -1, pokes = [], rings = [];
  const empty = gl.createVertexArray(), NR = 150, NA = 288, vb = new Float32Array((NR + 1) * (NA + 1) * 2), ib = new Uint32Array(NR * NA * 6); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) vb.set([i / NR, j / NA], (i * (NA + 1) + j) * 2); let o = 0; for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j; ib.set([a, a + 1, a + NA + 1, a + 1, a + NA + 2, a + NA + 1], o); o += 6; }
  const wv = gl.createVertexArray(); gl.bindVertexArray(wv); buf(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(null);
  const clear = () => { gl.clearColor(0, 0, 0, 1); for (const s of st) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clear(gl.COLOR_BUFFER_BIT); } };
  function setRings(list) { rings = []; for (const r of list) { const k = floor(r[0] * HZ) % (LONG * HZ); (rings[k] = rings[k] || []).push(r); } simT = -1; } // [time, x, z, radius, push], one for every leaf that lands
  function sources(k) { const s = [], z = []; for (const r of rings[((k % (LONG * HZ)) + LONG * HZ) % (LONG * HZ)] || []) if (s.length < 80) { s.push(r[1], r[2], r[1], r[2]); z.push(r[3], r[4], 0, 0); } return [s, z]; }
  function step(k, live) { const [s, z] = sources(k); if (live) { for (const p of pokes) { if (s.length < 96) { s.push(p[0], p[1], p[0], p[1]); z.push(p[2], p[3], 0, 0); } } pokes = []; } const p = progs.sim, u = p.u, a = st[cur], b = st[cur ^ 1], n = s.length / 4; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); bind(p, 'uA', 0, a.t); gl.uniform1i(u.uN, n); if (n) { gl.uniform4fv(u['uS[0]'], s); gl.uniform4fv(u['uZ[0]'], z); } gl.drawArrays(gl.TRIANGLES, 0, 3); cur ^= 1; }
  function sim(t, trunk, on) { // bring the ripples to time t; after a jump, replay the seconds that led up to it
    const k = floor(t * HZ + 1e-6); if (!on) { if (simT !== -2) { clear(); simT = -2; } return; } let d = simT < 0 ? 1e9 : ((k - simT) % (LONG * HZ) + LONG * HZ) % (LONG * HZ); if (d === 0 && !pokes.length) return; const p = progs.sim; gl.useProgram(p.p); gl.bindVertexArray(empty); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const dx = SIZE / G; gl.viewport(0, 0, G, G);
    if (d > 30) { clear(); d = 270; } gl.uniform4f(p.u.uRg, ctr[0], ctr[1], SIZE, 1 / G); gl.uniform4f(p.u.uK, (C / HZ / dx) ** 2, exp(-.62 / HZ), trunk, G); for (let i = d - 1; i >= 0; i--) step(k - i, i === 0); simT = k; }
  // shared surface uniforms for any program that needs them
  function surf(p, c) { const u = p.u; bind(p, 'uRip', 11, st[cur].t); gl.uniform4f(u.uRg, ctr[0], ctr[1], SIZE, 1 / G); gl.uniform4f(u.uWa, c.swell, c.ripple, ((c.t % T) + T) % T, c.wind); gl.uniform4f(u.uWv, c.wd[0], c.wd[1], 0, c.clear); }
  function draw(c) { const p = progs.water, u = p.u; gl.useProgram(p.p); c.lit(p); surf(p, c); gl.uniformMatrix4fv(u.uVP1, false, c.VP1); gl.uniform4f(u.uT, 0, 0, c.vs, 0); bind(p, 'uRef', 12, c.ref); bind(p, 'uRefV', 13, c.refV); gl.uniform2f(u.uRes, c.w, c.h); const s = max(.01, c.dist * .05); gl.uniform4f(u.uCt, c.cx, c.cz, s, Math.log(420 / s + 1)); gl.bindVertexArray(wv); gl.drawElements(gl.TRIANGLES, ib.length, gl.UNSIGNED_INT, 0); return ib.length / 3; }
  function sky(c) { const p = progs.sky2; gl.useProgram(p.p); c.lit(p); gl.uniformMatrix4fv(p.u.uIVP, false, c.IVP); gl.uniformMatrix4fv(p.u.uVP1, false, c.VP1); gl.uniform4f(p.u.uT, 0, 0, c.vs, 0); gl.uniform1f(p.u.uDisc, c.disc); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  return { setRings, sim, surf, draw, sky, poke(x, z, r = .06, a = -.006) { pokes.push([x, z, r, a]); }, ctr, SIZE };
}
root.Water = { create, SURF, LONG };
})(window);
