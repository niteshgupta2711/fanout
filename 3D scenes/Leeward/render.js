// WebGL2 renderer: shadow map, 4x MSAA HDR colour + screen velocity, tile-based motion blur,
// and a progressive mode that averages true sub-frames (time, sun disc, pixel) while paused.
(function (root) {
'use strict';
const TW = 256, W = root.Wind, LONG = root.Water ? root.Water.LONG : 60; // the wind repeats every 10 s, the falling leaves every 60 s

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
`;
const RIG = `
uniform sampler2D uP0, uQ0, uP1, uQ1; uniform mat4 uVP, uVP1; uniform vec4 uT; uniform vec4 uWd; uniform float uShadow;
const float TAU = 6.2831853;
ivec2 ix(uint i){ return ivec2(int(i) & 255, int(i) >> 8); }
vec3 rot(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 quat(vec4 s){ return vec4(s.xyz, sqrt(max(0.0, 1.0 - dot(s.xyz, s.xyz)))); }
// twig-level sway shared by twigs and the leaves riding on them; s = 0 at the branch, 1 at the tip
vec3 twigMove(float w, float s, float ph, float t){
  float n1 = 9.0 + floor(ph * 13.0), n2 = 17.0 + floor(fract(ph * 7.3) * 16.0), e = min(w, 22.0);
  vec3 d = vec3(uWd.x, 0.05, uWd.y) * min(0.22, e * e * 0.0008);
  d += vec3(-uWd.y, 0.0, uWd.x) * sin(TAU * (n1 * t / 10.0 + ph)) * e * 0.0052;
  d += vec3(uWd.x * 0.4, 1.0, uWd.y * 0.4) * sin(TAU * (n2 * t / 10.0 + ph * 3.7)) * e * 0.0034;
  return d * s;
}
vec2 screenVel(vec4 a, vec4 b){ return (a.xy / a.w - b.xy / b.w) * 0.5 * uT.z; }
`;
const LIGHT = `
uniform vec3 uSun, uSunC, uSkyC, uGndC, uHor, uZen, uEye; uniform mat4 uLVP; uniform vec4 uLS; // texel, range, soft, extent
uniform sampler2DShadow uSh; uniform sampler2D uShZ;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 disc(int i, int n, float a){ float r = sqrt((float(i) + 0.5) / float(n)), t = float(i) * 2.399963 + a; return r * vec2(cos(t), sin(t)); }
float tap(vec3 p){ return texture(uSh, p); }
float shade(vec3 wp, float bias, float rad){
  vec3 p = (uLVP * vec4(wp, 1.0)).xyz * 0.5 + 0.5; p.z -= bias / uLS.y;
  if (any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p.xy, vec2(1.0)))) return 1.0;
  if (uLS.z < 0.5) return tap(p);
  float a = ign(gl_FragCoord.xy) * 6.2831853, s = 0.0;
  for (int i = 0; i < 5; i++) s += tap(vec3(p.xy + disc(i, 5, a) * rad / uLS.w, p.z));
  return s * 0.2;
}
float shadeGround(vec3 wp){
  vec3 p = (uLVP * vec4(wp, 1.0)).xyz * 0.5 + 0.5; p.z -= 0.02 / uLS.y;
  if (any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p.xy, vec2(1.0)))) return 1.0;
  if (uLS.z < 0.5) return tap(p);
  float a = ign(gl_FragCoord.xy) * 6.2831853, zb = 0.0, n = 0.0;
  for (int i = 0; i < 8; i++) { float z = texture(uShZ, p.xy + disc(i, 8, a) * 0.40 / uLS.w).r; if (z < p.z) { zb += z; n += 1.0; } }
  if (n < 0.5) return 1.0;
  float r = clamp((p.z - zb / n) * uLS.y * 0.022, 0.012, 0.42), s = 0.0;
  for (int i = 0; i < 16; i++) s += tap(vec3(p.xy + disc(i, 16, a) * r / uLS.w, p.z));
  return s / 16.0;
}
vec3 sky(vec3 d){
  float h = max(d.y, 0.0); vec3 c = mix(uHor, uZen, 1.0 - exp(-h * 12.0));
  float s = max(dot(d, uSun), 0.0); return c + uSunC * (0.05 * pow(s, 5.0) + 0.12 * pow(s, 40.0));
}
vec3 haze(vec3 c, vec3 wp){ vec3 v = wp - uEye; float d = length(v); return mix(c, sky(normalize(vec3(v.x, 0.0, v.z))), 1.0 - exp(-pow(d / 230.0, 2.0))); }
`;
const OUT = `layout(location=0) out vec4 oC; layout(location=1) out vec4 oV;`;

const VS_LEAF = HEAD + RIG + `
layout(location=0) in vec4 aV; layout(location=1) in vec4 aOff; layout(location=2) in vec4 aQ; layout(location=3) in uint aI; layout(location=4) in vec4 aM;
uniform vec4 uLf; // size, leaf-out 0..1, tree height, thin-out compensation
uniform vec3 uC0, uC1, uC2; uniform vec4 uMix; // alt share, inner darkening, blossom, hue jitter
out vec3 vN, vC, vW; out vec4 vU; out vec2 vVel;
vec3 leaf(sampler2D P, sampler2D Q, float t, out vec3 N){
  vec4 p = texelFetch(P, ix(aI), 0), qs = texelFetch(Q, ix(aI), 0), q = quat(qs); float w = p.w, s = aM.z, ph = aM.w, r = aM.x;
  float out1 = clamp(uLf.y * 2.2 - (p.y / uLf.z) * 0.8 - r * 0.4, 0.0, 1.0); out1 = out1 * out1 * (3.0 - 2.0 * out1);
  float size = aOff.w * 0.4 * uLf.x * out1 * step(0.02, qs.w);
  vec3 off = rot(q, aOff.xyz * 2.0) + twigMove(w, s, ph, t);
  vec3 a = rot(q, rot(aQ, vec3(0.0, 1.0, 0.0))), n = rot(q, rot(aQ, vec3(0.0, 0.0, 1.0)));
  // leaves stream out along the wind as it rises, and flutter about their stalks
  float k = smoothstep(2.0, 21.0, w) * 0.72; a = normalize(mix(a, vec3(uWd.x, 0.10 + 0.25 * (r - 0.5), uWd.y), k));
  float f1 = 21.0 + floor(r * 34.0), f2 = 33.0 + floor(fract(r * 9.7) * 24.0), A = min(0.95, 0.02 + w * 0.052);
  float b1 = sin(TAU * (f1 * t / 10.0 + r * 5.0)), b2 = sin(TAU * (f2 * t / 10.0 + r * 11.0));
  a = normalize(a + n * b2 * A * 0.32);
  n = normalize(n - a * dot(n, a)); vec3 sd = cross(a, n); float c = cos(b1 * A), z = sin(b1 * A); vec3 s2 = sd * c + n * z; n = n * c - sd * z; sd = s2;
  N = normalize(n + sd * aV.w * -0.30 + a * aV.y * 0.25);
  return p.xyz + off + (sd * aV.x + a * aV.y + n * aV.z) * size;
}
void main(){
  vec3 N, N1; vec3 wp = leaf(uP0, uQ0, uT.x, N); gl_Position = uVP * vec4(wp, 1.0);
  if (uShadow > 0.5) return;
  vec4 pv = uVP1 * vec4(leaf(uP1, uQ1, uT.y, N1), 1.0);
  vVel = screenVel(gl_Position, pv); vN = N; vW = wp;
  float r = aM.x, r2 = fract(r * 17.31), patchy = 0.5 + 0.5 * sin(wp.x * 0.9 + aM.w * 2.0) * sin(wp.y * 0.8 + 1.7) * sin(wp.z * 0.9 + 0.6);
  float m = clamp((r2 * 0.45 + patchy * 0.75 + (wp.y / uLf.z) * 0.25 - 1.0 + uMix.x * 1.35), 0.0, 1.0);
  vec3 c = mix(uC0, uC1, smoothstep(0.1, 0.95, r)); c = mix(c, uC2, smoothstep(0.15, 0.75, m));
  vC = c * (1.0 + (fract(r * 41.7) - 0.5) * uMix.w); vU = vec4(aV.w, aV.y, aM.y, r);
}`;
const FS_LEAF = HEAD + LIGHT + OUT + `
in vec3 vN, vC, vW; in vec4 vU; in vec2 vVel; uniform vec4 uMix;
void main(){
  vec3 V = normalize(uEye - vW), N = normalize(vN); bool under = dot(N, V) < 0.0; if (under) N = -N;
  vec3 c = vC; if (uMix.z < 0.5) { c = mix(c, c * 1.28 + 0.012, exp(-abs(vU.x) * 9.0) * 0.55); if (under) c = mix(c, vec3(dot(c, vec3(0.33))) + c * 0.35, 0.42) * 1.10; }
  else c = mix(vec3(0.62, 0.20, 0.24), c, smoothstep(0.0, 0.22, length(vec2(vU.x * 0.4, vU.y - 0.5))));
  float nl = dot(N, uSun), sh = shade(vW + N * 0.012, 0.05, 0.045), ao = vU.z;
  vec3 tr = c * c * vec3(2.3, 2.5, 0.9) + c * vec3(0.30, 0.34, 0.05); if (uMix.z > 0.5) tr = c * 0.55;
  vec3 L = c * max(nl, 0.0) * 0.95 + tr * max(-nl, 0.0) * 0.95 + tr * 0.22 * pow(max(dot(-V, uSun), 0.0), 5.0);
  vec3 H = normalize(V + uSun); float sp = pow(max(dot(N, H), 0.0), 34.0) * (0.05 + 0.5 * pow(1.0 - max(dot(V, H), 0.0), 5.0)) * (under ? 0.35 : 1.0) * step(0.0, nl) * 2.4;
  vec3 amb = mix(uGndC * (0.35 + 0.65 * ao), uSkyC, 0.5 + 0.5 * N.y) * (0.10 + 0.90 * ao * ao) * mix(c, tr, 0.22);
  vec3 col = (L + sp) * uSunC * sh * mix(0.75, 1.0, ao) + amb + c * c * uSunC * 0.10 * ao;
  oC = vec4(haze(col, vW), length(uEye - vW)); oV = vec4(vVel, 0.0, 1.0);
}`;

const VS_TWIG = HEAD + RIG + `
layout(location=0) in vec2 aV; layout(location=1) in vec4 aOff; layout(location=2) in vec4 aQ; layout(location=3) in uint aI; layout(location=4) in vec4 aM;
uniform vec4 uLf; out vec3 vN, vW; out vec4 vU; out vec2 vVel;
vec3 twig(sampler2D P, sampler2D Q, float t, out vec3 N){
  vec4 p = texelFetch(P, ix(aI), 0), qs = texelFetch(Q, ix(aI), 0), q = quat(qs); float s = aV.y * smoothstep(0.0, 0.6, uLf.y) * step(0.02, qs.w);
  vec3 d = aQ.xyz * 2.0, o = aOff.xyz * 2.0 + d * s - vec3(0.0, aQ.w * 2.0 * s * s, 0.0), u = normalize(cross(d, vec3(0.31, 0.2, 0.93))), v = normalize(cross(d, u));
  N = rot(q, u * cos(aV.x * TAU) + v * sin(aV.x * TAU)); return p.xyz + rot(q, o) + twigMove(p.w, s, aM.w, t) + N * aOff.w * 0.02 * (1.0 - 0.72 * aV.y);
}
void main(){ vec3 N, N1; vec3 wp = twig(uP0, uQ0, uT.x, N); gl_Position = uVP * vec4(wp, 1.0); if (uShadow > 0.5) return;
  vec4 pv = uVP1 * vec4(twig(uP1, uQ1, uT.y, N1), 1.0); vVel = screenVel(gl_Position, pv); vN = N; vW = wp; vU = vec4(aV.x, 0.0, aM.y, 0.004); }`;

const VS_WOOD = HEAD + RIG + `
layout(location=0) in vec2 aV; layout(location=1) in uvec2 aI; layout(location=2) in vec2 aE; layout(location=3) in vec4 aT0; layout(location=4) in vec4 aT1; layout(location=5) in vec4 aS0; layout(location=6) in vec4 aS1;
uniform float uRootR; out vec3 vN, vW; out vec4 vU; out vec2 vVel;
vec3 wood(sampler2D P, sampler2D Q, out vec3 N, out vec2 uv, out float R){
  vec4 p0 = texelFetch(P, ix(aI.x), 0), p1 = texelFetch(P, ix(aI.y), 0), s0 = texelFetch(Q, ix(aI.x), 0), s1 = texelFetch(Q, ix(aI.y), 0), q0 = quat(s0), q1 = quat(s1);
  float t = aV.y, t2 = t * t, t3 = t2 * t, L = distance(p0.xyz, p1.xyz); vec3 m0 = rot(q0, aT0.xyz) * L, m1 = rot(q1, aT1.xyz) * L;
  vec3 c = (2.0*t3-3.0*t2+1.0)*p0.xyz + (t3-2.0*t2+t)*m0 + (3.0*t2-2.0*t3)*p1.xyz + (t3-t2)*m1;
  vec3 T = normalize((6.0*t2-6.0*t)*(p0.xyz-p1.xyz) + (3.0*t2-4.0*t+1.0)*m0 + (3.0*t2-2.0*t)*m1 + m1 * 1e-4);
  vec3 S = mix(rot(q0, aS0.xyz), rot(q1, aS1.xyz), t); S = normalize(S - T * dot(S, T)); vec3 B = cross(T, S);
  float g = mix(aE.y > 0.5 ? s0.w : s1.w, s1.w, t), a = aV.x * TAU; R = mix(aT0.w, aT1.w, aE.y > 0.5 ? t : sqrt(t)) * g;
  float v = mix(aS0.w, aS1.w, t); uv = vec2(aV.x, v);
  if (aT0.w > 0.03 && aE.y > 0.5) { float fl = exp(-max(v, 0.0) * 1.9 / max(uRootR * 3.4, 0.05)) * step(aT0.w, 9.0) * smoothstep(uRootR * 0.72, uRootR * 0.9, aT0.w); R *= 1.0 + fl * (0.75 + 0.42 * sin(a * 5.0 + 0.7) + 0.22 * sin(a * 3.0 + 2.0)); }
  N = S * cos(a) + B * sin(a); return c + N * R;
}
void main(){ vec3 N, N1; vec2 uv; float R, R1; vec3 wp = wood(uP0, uQ0, N, uv, R); gl_Position = uVP * vec4(wp, 1.0); if (uShadow > 0.5) return;
  vec4 pv = uVP1 * vec4(wood(uP1, uQ1, N1, uv, R1), 1.0); vVel = screenVel(gl_Position, pv); vN = N; vW = wp; vU = vec4(uv, aE.x, R); }`;
const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); float a = hash(vec2(mod(i.x, per), i.y)), b = hash(vec2(mod(i.x+1.0, per), i.y)), c = hash(vec2(mod(i.x, per), i.y+1.0)), d = hash(vec2(mod(i.x+1.0, per), i.y+1.0)); return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
`;
const FS_WOOD = HEAD + LIGHT + OUT + NOISE + `
in vec3 vN, vW; in vec4 vU; in vec2 vVel; uniform vec3 uBark, uBark2; uniform float uBirch;
void main(){
  float R = vU.w, per = max(4.0, floor(R * 6.2832 / 0.045)); vec2 uv = vec2(vU.x * per, vU.y / 0.16);
  float wob = vn(vec2(vU.x * 4.0, vU.y * 1.3), 4.0) * 1.6, h;
  vec3 c; float big = smoothstep(0.012, 0.06, R);
  if (uBirch > 0.5) {
    float bands = smoothstep(0.62, 0.80, vn(vec2(vU.x * 6.0, vU.y * 13.0), 6.0)), base = smoothstep(1.6, 0.0, vU.y - vn(vec2(vU.x * 8.0, vU.y * 2.0), 8.0) * 1.2);
    c = mix(uBark, uBark2, max(bands * 0.85, base * 0.9) * big); c = mix(uBark2 * 1.5, c, smoothstep(0.008, 0.035, R)); h = bands * -0.35 + vn(uv, per) * 0.25;
  } else {
    float r1 = abs(vn(vec2(uv.x, uv.y * 0.55 + wob), per) - 0.5) * 2.0, r2 = vn(vec2(uv.x * 2.0, uv.y * 2.2), per * 2.0);
    h = pow(r1, 0.6) * 0.8 + r2 * 0.3; c = mix(uBark2, uBark, smoothstep(0.10, 0.75, h)); c = mix(uBark * 0.8, c, big); c *= 0.86 + 0.28 * vn(vec2(vU.x * 5.0, vU.y * 0.9), 5.0);
  }
  vec3 N = normalize(vN), dx = dFdx(vW), dy = dFdy(vW); float hs = h * min(0.02, R * 0.12) * big, hx = dFdx(hs), hy = dFdy(hs);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1); vec3 g = sign(det) * (hx * r1 + hy * r2); N = normalize(abs(det) * N - g * 1.2 + N * 1e-9);
  float nl = max(dot(N, uSun), 0.0), sh = shade(vW + vN * 0.02, 0.06, 0.05), ao = vU.z, y = clamp(vW.y * 0.35, 0.0, 1.0);
  vec3 amb = mix(uGndC, uSkyC, 0.5 + 0.5 * N.y) * (0.16 + 0.84 * ao) * c * mix(0.75, 1.0, h);
  vec3 col = c * nl * uSunC * sh + amb + c * uGndC * 0.35 * (1.0 - y) * max(0.0, 0.4 - N.y);
  oC = vec4(haze(col, vW), length(uEye - vW)); oV = vec4(vVel, 0.0, 1.0);
}`;

// leaves that let go: rock down through the air, touch the water, then float off. DRIFT mirrors this path on the CPU for the ripples.
const VS_DRIFT = HEAD + RIG + (root.Water ? root.Water.SURF : 'uniform vec4 uWa; vec3 swell(vec2 p){ return vec3(0.0); } float field(vec2 p){ return 0.0; } vec2 fieldSlope(vec2 p){ return vec2(0.0); }') + `
layout(location=0) in vec4 aV; layout(location=1) in vec4 aR; layout(location=2) in vec4 aC; // four dice; where it starts, and 1 if it is already afloat
uniform sampler2D uWT; uniform vec4 uDr, uWk; // share that falls, share afloat, spare, on water | wind carried per 10 s, long time now and a moment ago
uniform vec3 uC0, uC1, uC2; uniform vec4 uLf; uniform float uMir; out vec3 vN, vC, vW; out vec4 vU; out vec2 vVel;
vec2 carried(float t){ float n = floor(t / 10.0), x = (t - n * 10.0) * 120.0, i = floor(x); return n * uWk.xy + mix(texelFetch(uWT, ivec2(int(i), 0), 0).ba, texelFetch(uWT, ivec2(int(i) + 1, 0), 0).ba, x - i); }
float U(float t){ return texelFetch(uWT, ivec2(int(mod(t, 10.0) * 120.0) % 1200, 0), 0).r; }
vec3 place(float t, out vec3 a, out vec3 n, out float s){
  float th = aR.w * 6.2832, tr = aR.y * ${LONG}.0, age = mod(t - tr, ${LONG}.0), vf = 0.62 + aR.z * 0.55, fl = aC.w, fall = fl > 0.5 ? 0.0 : aC.y / vf, land = min(age, fall), r5 = fract(aR.w * 7.31);
  float rel = 0.22 + 0.78 * smoothstep(3.0, 10.0, U(tr)); s = (fl > 0.5 ? step(aR.x, uDr.y) * smoothstep(0.0, 3.0, age) : step(aR.x, uDr.x * rel) * smoothstep(0.0, 0.15, age)) * smoothstep(${LONG}.0, ${LONG - 3}.0, age);
  vec2 c0 = carried(tr), c1 = carried(tr + land), c2 = carried(tr + age), g = vec2(cos(th * 3.0), sin(th * 3.0)); float q = land * (2.1 + 1.3 * aR.z) + th, A = 0.16 + 0.34 * r5, up = smoothstep(0.0, 1.2, fall - land);
  vec3 p; p.xz = aC.xz + (c1 - c0) * (0.10 + 0.13 * aR.z) + (c2 - c1) * 0.016 * uDr.w + g * A * (sin(q) - sin(th)); p.y = aC.y - vf * land + A * 0.24 * (cos(2.0 * q) - cos(2.0 * th)) * up;
  float ti = 0.95 * sin(q), y0 = th + land * (0.5 + aR.z), k = land * (2.6 + 3.0 * aR.w); vec3 na = r5 < 0.7 ? vec3(-g.x * sin(ti), cos(ti), -g.y * sin(ti)) : vec3(sin(k * 1.3), cos(k), sin(y0 * 0.7));
  float w = age - land, y1 = y0 + 0.05 * w * (r5 - 0.5); vec3 nf = vec3(0.22 * sin(th * 3.0), 1.0, 0.22 * cos(th * 5.0)); float h = 0.012;
  if (uDr.w > 0.5) { h = 0.005 + (swell(p.xz).x + field(p.xz)); vec2 sl = swell(p.xz).yz + fieldSlope(p.xz); nf = normalize(vec3(-sl.x, 1.0, -sl.y) + vec3(cos(w * 2.4 + th), 0.0, sin(w * 2.0 + th)) * 0.22 * exp(-w * 0.8) + 0.05 * vec3(sin(th * 3.0), 0.0, cos(th * 5.0))); }
  float air = fl > 0.5 ? 0.0 : smoothstep(0.0, 0.35, fall - land); p.y = max(mix(h, p.y, air), h); a = vec3(cos(y1), 0.0, sin(y1)); n = normalize(mix(nf, na, air)); s *= mix(1.0, air, uMir); return p; }
void main(){
  vec3 a, n, a1, n1; float s, s1; vec3 p = place(uWk.z, a, n, s), p1 = place(uWk.w, a1, n1, s1); float z = uLf.w * (1.0 + 0.7 * fract(aR.w * 5.7));
  a = normalize(a - n * dot(n, a)); a1 = normalize(a1 - n1 * dot(n1, a1)); vec3 sd = cross(a, n);
  vec3 wp = p + (sd * aV.x + a * (aV.y - 0.5) + n * aV.z) * z * s; gl_Position = uVP * vec4(wp, 1.0); if (uShadow > 0.5) return;
  vec4 pv = uVP1 * vec4(p1 + (cross(a1, n1) * aV.x + a1 * (aV.y - 0.5) + n1 * aV.z) * z * s, 1.0); vVel = screenVel(gl_Position, pv) * step(0.02, s1) * step(abs(p.x - p1.x), 0.5); vN = n; vW = wp;
  float d = fract(aR.w * 13.7); vC = (d < 0.40 ? uC1 : d < 0.72 ? uC0 : uC2) * (0.80 + 0.45 * fract(aR.w * 29.3)); vU = vec4(aV.w, aV.y, 0.95, aR.z); }`;

const VS_GROUND = HEAD + `layout(location=0) in vec2 aV; uniform mat4 uVP; out vec3 vW; void main(){ vW = vec3(aV.x * 420.0, 0.0, aV.y * 420.0); gl_Position = uVP * vec4(vW, 1.0); }`;
const FS_GROUND = HEAD + LIGHT + OUT + NOISE + `
in vec3 vW; uniform mat4 uVP, uVP1; uniform vec4 uT; uniform vec3 uFloor; uniform vec4 uGr; uniform sampler2D uGAO; // grid on, ao extent, crown height, line strength
float line(vec2 p, float w){ vec2 f = fwidth(p), d = abs(fract(p - 0.5) - 0.5); vec2 l = smoothstep(f * 1.1 + w, f * 0.1 + w, d); vec2 fade = clamp(1.0 - f * 1.6, 0.0, 1.0); return max(l.x * fade.x, l.y * fade.y); }
void main(){
  float d = length(vW - uEye), ao = 1.0; vec2 u = vW.xz / uGr.y * 0.5 + 0.5; if (all(greaterThan(u, vec2(0.0))) && all(lessThan(u, vec2(1.0)))) { vec2 e = min(u, 1.0 - u); ao = mix(1.0, texture(uGAO, u).r, smoothstep(0.0, 0.08, min(e.x, e.y))); }
  vec3 c = uFloor * (0.96 + 0.07 * vn(vW.xz * 0.35 + 50.0, 1e5) + 0.03 * vn(vW.xz * 19.0 + 900.0, 1e5));
  if (uGr.x > 0.5) { float m = line(vW.xz, 0.0), M = line(vW.xz / 5.0, 0.0012); c *= 1.0 - m * 0.16 * uGr.w; c *= 1.0 - M * 0.42 * uGr.w; }
  float sh = shadeGround(vW), rim = 1.0; vec3 col = c * (uSunC * max(uSun.y, 0.0) * sh + uSkyC * ao * 0.98);
  vec4 c0 = uVP * vec4(vW, 1.0), c1 = uVP1 * vec4(vW, 1.0); oC = vec4(haze(col, vW), d); oV = vec4((c0.xy / c0.w - c1.xy / c1.w) * 0.5 * uT.z, 0.0, 1.0);
}`;
const VS_FULL = HEAD + `out vec2 vUV; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUV = p; gl_Position = vec4(p * 2.0 - 1.0, 1.0, 1.0); }`;
const FS_SKY = HEAD + LIGHT + OUT + `in vec2 vUV; uniform mat4 uIVP, uVP1; uniform vec4 uT; void main(){ vec4 a = uIVP * vec4(vUV * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - uEye); if (d.y < 0.0) d = normalize(vec3(d.x, 0.0, d.z)); oC = vec4(sky(d), 1e4); vec4 q = uVP1 * vec4(uEye + d * 800.0, 1.0); oV = vec4((vUV * 2.0 - 1.0 - q.xy / q.w) * 0.5 * uT.z, 0.0, 1.0); }`;
const FS_TILE = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; uniform ivec2 uDir; void main(){ ivec2 b = ivec2(gl_FragCoord.xy), sz = textureSize(uA, 0); ivec2 s = uDir.x > 0 ? ivec2(b.x * 16, b.y) : ivec2(b.x, b.y * 16); vec2 m = vec2(0.0); float l = 0.0;
  for (int i = 0; i < 16; i++) { vec2 v = texelFetch(uA, min(s + uDir * i, sz - 1), 0).rg; float d = dot(v, v); if (d > l) { l = d; m = v; } } o = vec4(m, 0.0, 1.0); }`;
const FS_NEAR = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; void main(){ ivec2 b = ivec2(gl_FragCoord.xy), sz = textureSize(uA, 0); vec2 m = vec2(0.0); float l = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 v = texelFetch(uA, clamp(b + ivec2(x, y), ivec2(0), sz - 1), 0).rg; float d = dot(v, v); if (d > l) { l = d; m = v; } } o = vec4(m, 0.0, 1.0); }`;
const FS_BLUR = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA, uV, uN; uniform vec2 uRes;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){ vec4 c0 = texture(uA, vUV); float j = ign(gl_FragCoord.xy) - 0.5; vec2 vm = texture(uN, vUV + vec2(j, fract(j * 7.0) - 0.5) * 8.0 / uRes).rg * 0.5; float lm = min(length(vm * uRes), 40.0);
  if (lm < 0.4) { o = c0; return; } vm = normalize(vm * uRes) * lm;
  float l0 = max(length(texture(uV, vUV).rg * uRes) * 0.5, 0.5), w = 1.0 / l0, z0 = c0.a; vec3 s = c0.rgb * w;
  for (int i = 0; i < 13; i++) { float t = (float(i) + 0.5 + j) / 13.0 * 2.0 - 1.0; vec2 u = vUV + vm * t / uRes; vec4 c = texture(uA, u); float l = max(length(texture(uV, u).rg * uRes) * 0.5, 0.5), d = abs(t) * lm;
    float f = clamp(1.0 + (z0 - c.a) / 0.25, 0.0, 1.0), b = clamp(1.0 + (c.a - z0) / 0.25, 0.0, 1.0), a = f * clamp(1.0 - d / l, 0.0, 1.0) + b * clamp(1.0 - d / l0, 0.0, 1.0) + (1.0 - smoothstep(0.95 * l, 1.05 * l, d)) * (1.0 - smoothstep(0.95 * l0, 1.05 * l0, d)) * 2.0; s += c.rgb * a; w += a; }
  o = vec4(s / w, c0.a); }`;
const FS_COPY = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; void main(){ o = texture(uA, vUV); }`;
const FS_TONE = HEAD + `in vec2 vUV; out vec4 o; uniform sampler2D uA; uniform float uEv; uniform vec2 uRes;
vec3 con(vec3 x){ vec3 a = x*x, b = a*a; return 15.5*b*a - 40.14*b*x + 31.96*b - 6.868*a*x + 0.4298*a + 0.1191*x - 0.00232; }
void main(){ vec3 c = max(texture(uA, vUV).rgb, 0.0) * uEv;
  const mat3 m = mat3(0.842479062253094,0.0423282422610123,0.0423756549057051,0.0784335999999992,0.878468636469772,0.0784336,0.0792237451477643,0.0791661274605434,0.879142973793104);
  const mat3 k = mat3(1.19687900512017,-0.0528968517574562,-0.0529716355144438,-0.0980208811401368,1.15190312990417,-0.0980434501171241,-0.0990297440797205,-0.0989611768448433,1.15107367264116);
  c = con(clamp((log2(max(m * c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0)); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = l + (pow(max(c, 0.0), vec3(1.10)) - l) * 1.30; c = k * max(c, 0.0);
  vec2 q = vUV - 0.5; c *= 1.0 - dot(q, q) * 0.16; c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; o = vec4(clamp(c, 0.0, 1.0), 1.0); }`;

// ---- tiny matrix kit ---------------------------------------------------------------------------
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  ortho(e, n, z) { return new Float32Array([1 / e, 0, 0, 0, 0, 1 / e, 0, 0, 0, 0, -2 / (z - n), 0, 0, 0, -(z + n) / (z - n), 1]); },
  look(e, c, u) { let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], l = Math.hypot(...z); z = z.map(v => v / l); let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; l = Math.hypot(...x) || 1; x = x.map(v => v / l); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]); },
  inv(m) { const o = new Float32Array(16), a = Array.from(m), b = [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]; for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[c * 4 + r]) > Math.abs(a[c * 4 + p])) p = r; for (let k = 0; k < 4; k++) { let t = a[k*4+c]; a[k*4+c] = a[k*4+p]; a[k*4+p] = t; t = b[k*4+c]; b[k*4+c] = b[k*4+p]; b[k*4+p] = t; } const d = a[c*4+c]; for (let k = 0; k < 4; k++) { a[k*4+c] /= d; b[k*4+c] /= d; } for (let r = 0; r < 4; r++) if (r !== c) { const f = a[c*4+r]; for (let k = 0; k < 4; k++) { a[k*4+r] -= f * a[k*4+c]; b[k*4+r] -= f * b[k*4+c]; } } } o.set(b); return o; }
};
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

// ---- light by sun height, and leaf colour by season ----------------------------------------------
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const HOURS = [ // sun height in degrees, sun, horizon, zenith, sky fill, floor bounce, exposure
  [2,  [3.6, 1.10, 0.36], [1.50, 0.62, 0.36], [0.26, 0.34, 0.66], [0.42, 0.42, 0.64], [0.36, 0.21, 0.17], 1.00],
  [12, [6.6, 3.60, 1.55], [1.75, 1.12, 0.66], [0.42, 0.66, 1.00], [0.56, 0.64, 0.82], [0.58, 0.40, 0.27], 0.92],
  [32, [5.8, 4.60, 3.20], [1.70, 1.50, 1.20], [0.48, 0.82, 1.18], [0.64, 0.76, 0.92], [0.56, 0.48, 0.38], 0.90],
  [75, [5.6, 5.00, 4.20], [1.45, 1.52, 1.50], [0.40, 0.80, 1.25], [0.64, 0.78, 0.96], [0.58, 0.54, 0.48], 0.90]
];
function hour(e) { let i = 0; while (i < HOURS.length - 2 && e > HOURS[i + 1][0]) i++; const a = HOURS[i], b = HOURS[i + 1], t = Math.min(1, Math.max(0, (e - a[0]) / (b[0] - a[0]))); return a.map((v, k) => k === 0 ? e : k === 6 ? v + (b[6] - v) * t : mix(v, b[k], t)); }
const LEAVES = { // [spring, summer, autumn, late autumn], each: main, lighter, alternate, share of alternate
  oak:    [['#8fa63c', '#b5bf55', '#a88a4a', .25], ['#3f5f24', '#6b8a37', '#7f9a3e', .18], ['#c47a1c', '#e5ae33', '#b43f1b', .50], ['#93591f', '#bb7d30', '#84381b', .6]],
  birch:  [['#93b53f', '#bfd163', '#a8c04c', .3],  ['#53762c', '#7e9f42', '#92aa4a', .22], ['#d9a92e', '#eecb52', '#b7a53a', .35], ['#c98f2c', '#dcae48', '#8f6a2c', .5]],
  cherry: [['#f0c3cd', '#fbe6ea', '#e79fb4', .3],  ['#41662b', '#6c8e3b', '#80984a', .2],  ['#c4502a', '#e08a3c', '#8e2b2a', .5],  ['#a2412a', '#c06a36', '#6f2a2a', .5]],
  willow: [['#a9bd4c', '#cdd674', '#bcc75c', .3],  ['#5f7d38', '#8da551', '#9db25e', .25], ['#c9b040', '#e0cb62', '#9fa544', .4],  ['#b1923a', '#cbae50', '#86733a', .5]]
};
const BARK = { oak: ['#8a7a68', '#3a3029', 0], birch: ['#e4ddd2', '#3b3430', 1], cherry: ['#7c5d52', '#38282a', 0], willow: ['#84765f', '#352d25', 0] };
// season runs 0..4: spring, summer, autumn, winter
function season(sp, s) {
  const L = LEAVES[sp], stops = [[0, 0], [0.55, 0], [1.0, 1], [1.75, 1], [2.25, 2], [2.8, 3], [4, 3]];
  let i = 0; while (i < stops.length - 2 && s > stops[i + 1][0]) i++;
  const t = Math.min(1, Math.max(0, (s - stops[i][0]) / (stops[i + 1][0] - stops[i][0]))), a = L[stops[i][1]], b = L[stops[i + 1][1]], cl = (v, lo, hi) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  const blossom = sp === 'cherry' && s < 0.62;
  return { c0: mix(lin(a[0]), lin(b[0]), t), c1: mix(lin(a[1]), lin(b[1]), t), c2: mix(lin(a[2]), lin(b[2]), t), alt: a[3] + (b[3] - a[3]) * t, blossom,
    size: blossom ? 0.72 : 0.55 + 0.45 * cl(s, 0.1, 0.9), keep: s < 0.12 ? (blossom ? 0.75 : 0.45) + s * 2 : 1 - Math.pow(cl(s, 2.1, 3.05), 1.4),
    air: blossom ? 0.9 : 0.05 + 0.95 * cl(s, 1.9, 2.4) * (1 - cl(s, 3.0, 3.3)), litter: blossom ? 0.7 : cl(s, 1.8, 2.55) * (1 - 0.6 * cl(s, 3.3, 4)) };
}

function create(canvas, opt = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const linF = gl.getExtension('OES_texture_float_linear');
  const progs = {};
  function program(name, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ' link: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return progs[name] = { p, u };
  }
  const FS_NONE = HEAD + 'void main(){}';
  program('leaf', VS_LEAF, FS_LEAF); program('twig', VS_TWIG, FS_WOOD); program('wood', VS_WOOD, FS_WOOD); program('drift', VS_DRIFT, FS_LEAF);
  program('leafS', VS_LEAF, FS_NONE); program('twigS', VS_TWIG, FS_NONE); program('woodS', VS_WOOD, FS_NONE); program('driftS', VS_DRIFT, FS_NONE);
  program('ground', VS_GROUND, FS_GROUND); program('sky', VS_FULL, FS_SKY); program('tile', VS_FULL, FS_TILE); program('near', VS_FULL, FS_NEAR); program('blur', VS_FULL, FS_BLUR); program('copy', VS_FULL, FS_COPY); program('tone', VS_FULL, FS_TONE);

  const tex = (ifmt, w, h, fmt, type, filt, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filt], [gl.TEXTURE_MAG_FILTER, filt], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const fbo = (...ts) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (ts.length > 1) gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  const buf = (target, data, usage) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, usage || gl.STATIC_DRAW); return b; };
  const bind = (P, name, unit, t) => { if (P.u[name] === undefined) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], unit); };

  // the water brings its own programs; if a driver refuses them, the tree still works
  let wa = null, extra = ''; if (root.Water && opt.water !== false) try { const K = { HEAD, LIGHT, OUT, NOISE, program, progs, tex, buf, bind, fbo }; wa = root.Water.create(gl, K, { grid: opt.small ? 512 : 1024 }); } catch (e) { wa = null; extra = e.message; console.error(e); }
  // shadow map read two ways: hardware compare and raw depth for the blocker search
  const SMS = 2048, shTex = tex(gl.DEPTH_COMPONENT32F, SMS, SMS, gl.DEPTH_COMPONENT, gl.FLOAT, gl.NEAREST), shF = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]);
  const cmp = gl.createSampler(), raw = gl.createSampler();
  for (const s of [cmp, raw]) { gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const f = s === cmp ? gl.LINEAR : gl.NEAREST; gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, f); }
  gl.samplerParameteri(cmp, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(cmp, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);

  const quadVAO = gl.createVertexArray(), empty = gl.createVertexArray();
  gl.bindVertexArray(quadVAO); buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  // ---- targets ----
  let RT = null, w = 0, h = 0;
  function targets(W_, H_) {
    if (RT && w === W_ && h === H_) return; w = W_; h = H_;
    if (RT) { RT.tex.forEach(t => gl.deleteTexture(t)); RT.fb.forEach(f => gl.deleteFramebuffer(f)); RT.rb.forEach(r => gl.deleteRenderbuffer(r)); }
    const HF = gl.HALF_FLOAT, L = gl.LINEAR, N = gl.NEAREST, s = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = [gl.RGBA16F, gl.RG16F, gl.DEPTH_COMPONENT24].map(f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, w, h); return r; });
    const ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb[0]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, rb[1]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb[2]); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const col = tex(gl.RGBA16F, w, h, gl.RGBA, HF, L), vel = tex(gl.RG16F, w, h, gl.RG, HF, N), tw = Math.ceil(w / 16), th = Math.ceil(h / 16), t1 = tex(gl.RG16F, tw, h, gl.RG, HF, N), t2 = tex(gl.RG16F, tw, th, gl.RG, HF, N), nb = tex(gl.RG16F, tw, th, gl.RG, HF, N), post = tex(gl.RGBA16F, w, h, gl.RGBA, HF, L), acc = tex(gl.RGBA16F, w, h, gl.RGBA, HF, L);
    RT = { ms, rb, col, vel, t1, t2, nb, post, acc, tw, th, tex: [col, vel, t1, t2, nb, post, acc] };
    if (wa) { const hw = Math.max(8, w >> 1), hh = Math.max(8, h >> 1), rr = [gl.RGBA16F, gl.RG16F, gl.DEPTH_COMPONENT24].map(f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, hw, hh); return r; }), rm = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, rm); [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.DEPTH_ATTACHMENT].forEach((a, i) => gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, rr[i])); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); rb.push(...rr);
      const ref = tex(gl.RGBA16F, hw, hh, gl.RGBA, HF, L), refV = tex(gl.RG16F, hw, hh, gl.RG, HF, N), bm = tex(gl.RGBA16F, hw, hh, gl.RGBA, HF, L); gl.bindTexture(gl.TEXTURE_2D, ref); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); Object.assign(RT, { rm, ref, refV, bm, hw, hh }); RT.tex.push(ref, refV, bm); }
    RT.fcol = fbo(col); RT.fvel = fbo(vel); RT.f1 = fbo(t1); RT.f2 = fbo(t2); RT.fn = fbo(nb); RT.fp = fbo(post); RT.fa = fbo(acc); RT.fb = [ms, RT.fcol, RT.fvel, RT.f1, RT.f2, RT.fn, RT.fp, RT.fa]; if (wa) { RT.fref = fbo(RT.ref); RT.frefV = fbo(RT.refV); RT.fbm = fbo(RT.bm); RT.fb.push(RT.rm, RT.fref, RT.frefV, RT.fbm); } accN = 0;
  }

  // ---- tree ----
  let tr = null, accN = 0, bkTex = null, bk = null;
  const garbage = []; const keep = b => (garbage.push(b), b);
  function instVAO(mesh, comps, inst, layout) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v); const mb = keep(buf(gl.ARRAY_BUFFER, mesh.v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, comps, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); layout(0); keep(buf(gl.ELEMENT_ARRAY_BUFFER, mesh.i)); gl.bindVertexArray(null); return { v, n: mesh.i.length, layout, inst };
  }
  const packed = o => { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.SHORT, true, 24, o); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.SHORT, true, 24, o + 8); gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_INT, 24, o + 16); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 24, o + 20); for (let i = 1; i < 5; i++) gl.vertexAttribDivisor(i, 1); };
  const woody = o => { gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_INT, 80, o); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 80, o + 8); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 80, o + 16 + i * 16); } for (let i = 1; i < 7; i++) gl.vertexAttribDivisor(i, 1); };
  function setTree(tree, b, rig) {
    for (const g of garbage.splice(0)) gl.deleteBuffer(g); if (tr) { for (const v of tr.vaos) gl.deleteVertexArray(v); for (const t of tr.tex) gl.deleteTexture(t); }
    const S = root.Scene, n = tree.n, th = Math.ceil(n / TW), mk = () => tex(gl.RGBA32F, TW, th, gl.RGBA, gl.FLOAT, gl.NEAREST);
    const lb = keep(buf(gl.ARRAY_BUFFER, b.leaf)), tb = keep(buf(gl.ARRAY_BUFFER, b.twig)), wb = keep(buf(gl.ARRAY_BUFFER, b.wood));
    const leaf = instVAO(S.leafMesh(tree.sp.leaf, b.D.leafSeg), 4, lb, packed), leafS = instVAO(S.leafMesh(tree.sp.leaf, 2), 4, lb, packed), bloom = instVAO(S.blossomMesh(), 4, lb, packed), twig = instVAO(S.tubeMesh(...b.D.twig), 2, tb, packed);
    const wood = b.D.wood.map(([s, r], i) => { const o = instVAO(S.tubeMesh(s, r), 2, wb, () => woody(b.ranges[i][0] * 80)); o.count = b.ranges[i][1]; return o; }), woodS = b.D.wood.map(([s, r], i) => { const o = instVAO(S.tubeMesh(Math.min(s, 10), Math.min(r, 3)), 2, wb, () => woody(b.ranges[i][0] * 80)); o.count = b.ranges[i][1]; return o; });
    const R = root.Grow.rng(99), NA = opt.small ? 4000 : 9000, NF = opt.small ? 3000 : 7000, ND = NA + NF, dr = new Float32Array(ND * 8); for (let i = 0; i < ND; i++) { const q = [R(), R(), R(), R()]; let c; // first the leaves that will fall, then those already on the water
      if (i < NA && i % 7 === 0) c = [(R() - .5) * 46, 4 + R() * 11, 5 + R() * 30, 0]; /* blown in from trees out of view, for depth */ else if (i < NA) { const k = Math.floor(R() * 256) * 3; c = [b.crown[k] + (R() - .5) * 1.4, Math.max(1.2, b.crown[k + 1] + (R() - .5) * 1.2), b.crown[k + 2] + (R() - .5) * 1.4, 0]; } else { const a = R() * 6.2832, near = R() < .5, r = near ? b.rad * 1.5 * Math.sqrt(-Math.log(1 - R() * .97)) * .75 : 36 * Math.sqrt(R()), far = near ? 0 : 1; c = [Math.cos(a) * r + 3, 0, Math.sin(a) * r + 10 * far, 1]; } dr.set([...q, ...c], i * 8); }
    const db = keep(buf(gl.ARRAY_BUFFER, dr)), dl = o => { for (const [l, k] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o + k); gl.vertexAttribDivisor(l, 1); } };
    const drift = instVAO(S.leafMesh(tree.sp.leaf, 6), 4, db, dl), petal = instVAO(S.leafMesh(1, 2), 4, db, dl); drift.count = petal.count = ND;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const gao = tex(gl.R8, b.GA, b.GA, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR, b.gao); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    const P = [mk(), mk()], Q = [mk(), mk()];
    tr = { tree, b, rig, n, th, leaf, leafS, bloom, twig, wood, woodS, drift, petal, dr, NA, gao, P, Q, cur: 0, ts: [NaN, NaN], key: ['', ''], pa: new Float32Array(TW * th * 4), qa: new Float32Array(TW * th * 4), vaos: [leaf, leafS, bloom, twig, ...wood, ...woodS, drift, petal].map(o => o.v), tex: [gao, ...P, ...Q] };
    accN = 0;
  }
  let walk = [0, 0], ringKey = '', windN = 0;
  function setWind(baked) { // speed, distance run, and where that wind would have carried a leaf
    bk = baked; windN++; const n = W.NS, d = new Float32Array((n + 1) * 4); let x = 0, z = 0; for (let i = 0; i <= n; i++) { d.set([bk.U[i % n], bk.D[i], x, z], i * 4); const u = bk.U[i % n] * W.T / n; x += Math.cos(bk.dir[i % n]) * u; z += Math.sin(bk.dir[i % n]) * u; } walk = [d[n * 4 + 2], d[n * 4 + 3]]; bk.walk = d;
    if (bkTex) gl.deleteTexture(bkTex); bkTex = tex(gl.RGBA32F, n + 1, 1, gl.RGBA, gl.FLOAT, gl.NEAREST, d); if (tr) tr.key = ['', '']; accN = 0; }
  function touchdowns(share) { // where and when every falling leaf meets the water, the same path the shader draws
    const out = [], d = bk.walk, fr = v => v - Math.floor(v), sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, at = t => { const n = Math.floor(t / 10), x = (t - n * 10) * 120, i = Math.min(1199, Math.floor(x)), f = x - i; return [2, 3].map(k => n * walk[k - 2] + d[i * 4 + k] * (1 - f) + d[i * 4 + 4 + k] * f); };
    for (let i = 0; i < tr.NA; i++) { const [r0, r1, r2, r3, cx, cy, cz] = tr.dr.subarray(i * 8, i * 8 + 7), t0 = r1 * LONG; if (r0 > share * (.22 + .78 * sm(3, 10, d[(Math.floor((t0 % 10) * 120) % 1200) * 4]))) continue; const th = r3 * 6.2832, fall = cy / (.62 + r2 * .55), q = fall * (2.1 + 1.3 * r2) + th, A = (.16 + .34 * fr(r3 * 7.31)) * (Math.sin(q) - Math.sin(th)), a = at(t0), b = at(t0 + fall), k = .10 + .13 * r2;
      out.push([(t0 + fall) % LONG, cx + (b[0] - a[0]) * k + Math.cos(th * 3) * A, cz + (b[1] - a[1]) * k + Math.sin(th * 3) * A, .062, -.0042 * (.7 + .6 * r2)]); } return out; }
  function pose(slot, t, s) {
    const key = s.sway + '|' + s.viewAge; if (tr.ts[slot] === t && tr.key[slot] === key) return;
    W.pose(tr.rig, bk, t, s.sway, s.viewAge, tr.pa, tr.qa); tr.ts[slot] = t; tr.key[slot] = key; gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tr.P[slot]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, tr.th, gl.RGBA, gl.FLOAT, tr.pa); gl.bindTexture(gl.TEXTURE_2D, tr.Q[slot]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, tr.th, gl.RGBA, gl.FLOAT, tr.qa);
  }
  const cam = { vp: null, eye: null };
  function camera(s, aspect, jx, jy, lens) {
    const c = s.cam, cp = Math.cos(c.pitch), P = M.persp(c.fov, aspect, Math.max(0.05, c.dist * 0.02), 900); let eye = [c.tx + Math.sin(c.yaw) * cp * c.dist, Math.max(0.15, c.ty + Math.sin(c.pitch) * c.dist), c.tz + Math.cos(c.yaw) * cp * c.dist]; const tg = [c.tx, c.ty, c.tz], up = [0, 1, 0]; let V = M.look(eye, tg, up);
    if (lens) { eye = eye.map((v, i) => v + V[i * 4] * lens[0] + V[i * 4 + 1] * lens[1]); V = M.look(eye, tg, up); } P[8] += jx; P[9] += jy; return { VP: M.mul(P, V), eye, tg };
  }
  function tree(P, sfx, s, sea, cheap, top) { // draws everything that moves; returns triangles
    let tris = 0; const go = (name, o, count, ex) => { if (!count) return; const p = progs[name + sfx]; gl.useProgram(p.p); P(p); if (ex) ex(p); gl.bindVertexArray(o.v); gl.drawElementsInstanced(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0, count); tris += o.n / 3 * count; };
    for (const o of sfx || cheap ? tr.woodS : tr.wood) go('wood', o, o.count);
    if (s.leafOut > 0) go('twig', tr.twig, tr.b.twigs);
    const lod = s.lod || 1, thin = cheap ? Math.max(0.2, 0.34 * lod) : sfx ? Math.max(0.28, 0.55 * lod) : lod, nL = Math.floor(tr.b.leaves * sea.keep * s.density * thin), grow = p => { if (thin < 1) gl.uniform4f(p.u.uLf, sea.size / Math.sqrt(Math.max(0.35, s.density) * thin), s.leafOut, tr.b.height, sea.blossom ? 0.035 : tr.tree.sp.leafLen); }; if (s.leafOut > 0) go('leaf', sfx || cheap ? (sea.blossom ? tr.bloom : tr.leafS) : sea.blossom ? tr.bloom : tr.leaf, nL, grow);
    if (s.leafOut >= 1 && (sea.air > 0.06 || sea.litter > 0)) go('drift', sea.blossom ? tr.petal : tr.drift, tr.drift.count, p => { if (wa) wa.surf(p, top); gl.uniform1f(p.u.uMir, cheap ? 1 : 0); if (p.u.uMix) gl.uniform4f(p.u.uMix, 0, 0, 0, 0); });
    return tris;
  }
  function render(s, final) { // s: view state, final: accumulate sub-frame number accN
    if (!tr || !bk) return 0;
    const water = !!(wa && s.floorKind === 'water');
    const shutter = s.shutter / 360 / W.FPS, sea = season(s.species, s.season); let t = s.t, jx = 0, jy = 0, sj = [0, 0], lens = null;
    if (final) { const i = accN + 1; t = s.t + (halton(i, 5) - 0.5) * shutter; jx = (halton(i, 2) - 0.5) * 2 / w; jy = (halton(i, 3) - 0.5) * 2 / h; const a = i * 2.399963, r = Math.sqrt((i % 32 + 0.5) / 32) * 0.021; sj = [Math.cos(a) * r, Math.sin(a) * r]; if (s.lens) { const q = i * 2.399963 * 1.7 + 1, z = Math.sqrt(halton(i, 7)) * s.lens; lens = [Math.cos(q) * z, Math.sin(q) * z]; } }
    const dt = 1 / 240; pose(0, t, s); if (!final && shutter > 0) pose(1, t - dt, s); const pi = !final && shutter > 0 ? 1 : 0, vs = pi ? shutter / dt : 0;
    const el = s.sunEl * Math.PI / 180, az = s.sunAz * Math.PI / 180, H = hour(s.sunEl); let sun = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
    const base = sun, u0 = [Math.cos(az), 0, -Math.sin(az)], v0 = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)]; if (final) { sun = sun.map((v, i) => v + u0[i] * sj[0] + v0[i] * sj[1]); const l = Math.hypot(...sun); sun = sun.map(v => v / l); }
    const hh = tr.b.height, rad = Math.hypot(hh * 0.5, tr.b.rad) * 1.06 + 0.6, ctr = [0, hh * 0.5, 0], far = rad * 2 + hh / Math.max(0.05, Math.sin(el)) + 14, LV = M.look([ctr[0] + sun[0] * rad * 1.5, ctr[1] + sun[1] * rad * 1.5, ctr[2] + sun[2] * rad * 1.5], ctr, [0, 1, 0]), LVP = M.mul(M.ortho(rad, 0, far + rad), LV);
    const wi = Math.floor(W.wrap(t) * W.NS / W.T) % W.NS, di = bk.dir[wi], wd = [Math.cos(di), Math.sin(di)], comp = 1 / Math.sqrt(Math.max(0.35, s.density));
    const common = (VP, VP1) => p => {
      const u = p.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uVP1, false, VP1 || VP); bind(p, 'uP0', 0, tr.P[0]); bind(p, 'uQ0', 1, tr.Q[0]); bind(p, 'uP1', 2, tr.P[pi]); bind(p, 'uQ1', 3, tr.Q[pi]); bind(p, 'uWT', 7, bkTex);
      gl.uniform4f(u.uT, W.wrap(t), pi ? W.wrap(t) - dt : W.wrap(t), vs, 0); gl.uniform4f(u.uWd, wd[0], wd[1], 0, 0); gl.uniform1f(u.uShadow, 0); gl.uniform4f(u.uLf, sea.size * comp, s.leafOut, hh, (sea.blossom ? 0.035 : tr.tree.sp.leafLen)); gl.uniform1f(u.uRootR, tr.tree.trunkR);
      gl.uniform3fv(u.uC0, sea.c0); gl.uniform3fv(u.uC1, sea.c1); gl.uniform3fv(u.uC2, sea.c2); gl.uniform4f(u.uMix, sea.alt, 0, sea.blossom ? 1 : 0, 0.22); const long = q => ((q % LONG) + LONG) % LONG; gl.uniform4f(u.uDr, sea.air * s.letgo, Math.min(1, sea.litter * s.afloat), 0, water ? 1 : 0); gl.uniform4f(u.uWk, walk[0], walk[1], long(t), pi ? long(t) - dt : long(t));
    };
    const top = { swell: s.swellM, ripple: s.ripple, t, wind: bk.U[wi], wd, clear: 1 }; if (wa) { const share = s.leafOut >= 1 ? sea.air * s.letgo : 0, key = [share, windN, s.species, s.age, s.seed].join(); if (water && key !== ringKey) { ringKey = key; wa.setRings(touchdowns(share)); } wa.sim(final ? s.t : t, tr.tree.trunkR * 1.35, water); }
    // shadow pass
    gl.bindSampler(4, null); gl.bindSampler(5, null); gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.viewport(0, 0, SMS, SMS); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    const cs = common(LVP); tree(p => { cs(p); gl.uniform1f(p.u.uShadow, 1); }, 'S', s, sea, false, top);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // colour + velocity
    const C = camera(s, w / h, jx, jy, lens), VP = C.VP, VP1 = VP; cam.eye = C.eye; cam.tg = C.tg; cam.vp = final ? cam.vp || VP : VP; const bark = BARK[s.species];
    const litOf = (VP, VP1, eye) => { const cc = common(VP, VP1); return p => { const u = p.u; cc(p); gl.uniform3fv(u.uSun, sun); gl.uniform3fv(u.uSunC, H[1]); gl.uniform3fv(u.uHor, H[2]); gl.uniform3fv(u.uZen, H[3]); gl.uniform3fv(u.uSkyC, H[4]); gl.uniform3fv(u.uGndC, H[5]); gl.uniform3fv(u.uEye, eye); gl.uniformMatrix4fv(u.uLVP, false, LVP); gl.uniform4f(u.uLS, 1 / SMS, far + rad, final ? 0 : 1, rad * 2);
      bind(p, 'uSh', 4, shTex); bind(p, 'uShZ', 5, shTex); if (u.uBark) { gl.uniform3fv(u.uBark, lin(bark[0])); gl.uniform3fv(u.uBark2, lin(bark[1])); gl.uniform1f(u.uBirch, bark[2]); } }; };
    const lit = litOf(VP, VP1, C.eye), pix = 2 * Math.tan(s.cam.fov / 2) / h; gl.bindSampler(4, cmp); gl.bindSampler(5, raw);
    let tris = 0, bw = null; const start = (f, a, b) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, a, b); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }, resolve = (f, a, b, col, vel) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, col); gl.blitFramebuffer(0, 0, a, b, 0, 0, a, b, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (vel) { gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, vel); gl.blitFramebuffer(0, 0, a, b, 0, 0, a, b, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.readBuffer(gl.COLOR_ATTACHMENT0); } };
    if (water) { // the mirrored scene, seen from under the surface
      const flip = m => { const o = m.slice(); for (let i = 4; i < 8; i++) o[i] = -o[i]; return o; }, A = flip(VP), B = flip(VP1), lr = litOf(A, B, [C.eye[0], -C.eye[1], C.eye[2]]); start(RT.rm, RT.hw, RT.hh); tris += tree(lr, '', s, sea, true, top); wa.sky({ lit: lr, IVP: M.inv(A), VP1: B, vs, disc: 0 }); resolve(RT.rm, RT.hw, RT.hh, RT.fref, RT.frefV); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RT.ref); gl.generateMipmap(gl.TEXTURE_2D);
    }
    start(RT.ms, w, h); tris += tree(lit, '', s, sea, false, top); let p;
    if (water) { bw = { ...top, lit, VP1, vs, ref: RT.ref, refV: RT.refV, w, h, dist: Math.hypot(...C.eye.map((v, i) => v - C.tg[i])), cx: C.tg[0], cz: C.tg[2], pix, IVP: M.inv(VP), disc: 1 }; tris += wa.draw(bw); wa.sky(bw); }
    else { p = progs.ground; gl.useProgram(p.p); lit(p); gl.uniform3fv(p.u.uFloor, s.floor); gl.uniform4f(p.u.uGr, s.grid ? 1 : 0, tr.b.gext, hh, 1); bind(p, 'uGAO', 6, tr.gao); gl.bindVertexArray(quadVAO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); tris += 2; p = progs.sky; gl.useProgram(p.p); lit(p); gl.uniformMatrix4fv(p.u.uIVP, false, M.inv(VP)); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    // resolve
    resolve(RT.ms, w, h, RT.fcol, pi ? RT.fvel : null); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty);
    const pass = (name, f, W2, H2, set) => { const q = progs[name]; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, W2, H2); gl.useProgram(q.p); set(q); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    if (water && s.beams > 0) { pass('beam', RT.fbm, RT.hw, RT.hh, q => { lit(q); bind(q, 'uA', 0, RT.col); gl.uniformMatrix4fv(q.u.uIVP, false, bw.IVP); gl.uniform4f(q.u.uBm, s.beams, final ? (accN * 0.618034) % 1 : 0, 0, 0); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pass('add', RT.fcol, w, h, q => bind(q, 'uA', 0, RT.bm)); gl.disable(gl.BLEND); }
    gl.bindSampler(4, null); gl.bindSampler(5, null); let src = RT.col;
    if (final) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (accN + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); pass('copy', RT.fa, w, h, q => bind(q, 'uA', 0, RT.col)); gl.disable(gl.BLEND); accN++; src = RT.acc; }
    else if (pi) {
      pass('tile', RT.f1, RT.tw, h, q => { bind(q, 'uA', 0, RT.vel); gl.uniform2i(q.u.uDir, 1, 0); }); pass('tile', RT.f2, RT.tw, RT.th, q => { bind(q, 'uA', 0, RT.t1); gl.uniform2i(q.u.uDir, 0, 1); }); pass('near', RT.fn, RT.tw, RT.th, q => bind(q, 'uA', 0, RT.t2));
      pass('blur', RT.fp, w, h, q => { bind(q, 'uA', 0, RT.col); bind(q, 'uV', 1, RT.vel); bind(q, 'uN', 2, RT.nb); gl.uniform2f(q.u.uRes, w, h); }); src = RT.post;
    }
    if (final && accN < 6) return tris; // keep the last moving frame up until the average has settled
    pass('tone', null, canvas.width, canvas.height, q => { bind(q, 'uA', 0, src); gl.uniform1f(q.u.uEv, H[6] * s.exposure); gl.uniform2f(q.u.uRes, w, h); });
    return tris;
  }
  return {
    gl, setTree, setWind, resize(cw, ch, k) { if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } targets(Math.max(16, Math.round(cw * k)), Math.max(16, Math.round(ch * k))); }, render, restart() { accN = 0; }, get samples() { return accN; },
    project(x, y, z) { const m = cam.vp; if (!m) return null; const W2 = m[3] * x + m[7] * y + m[11] * z + m[15]; if (W2 <= 0.01) return null; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / W2 * 0.5 + 0.5, 0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / W2 * 0.5]; },
    get lost() { return gl.isContextLost(); }, water: wa, extra, cam
  };
}
root.Render = { create, season, hour, lin };
})(window);
