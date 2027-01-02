{
const { fmt, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const PI = Math.PI, rad = d => d * PI / 180, c2 = d => Math.cos(rad(d)) ** 2;
const deg = x => x + '°', pc = (x, d = 1) => fmt(100 * x, d) + '%';

// A round filter seen from the front: a circle with a line along its axis.
const filter = (g, x, y, r, angle, color, label) => {
  const a = rad(angle), dx = Math.sin(a), dy = -Math.cos(a);
  g.px.dot(x, y, r, SOFT);
  for (const k of [-0.5, 0, 0.5]) {
    const h = r * Math.sqrt(1 - k * k) * 0.86, ox = -dy * k * r, oy = dx * k * r;
    g.px.line(x + ox - dx * h, y + oy - dy * h, x + ox + dx * h, y + oy + dy * h, color, k ? 1.5 : 3);
  }
  g.px.text(x, y + r + 18, label, 'middle', true);
};
// An arrow from a centre, with the angle counted from the right, anticlockwise.
const ray = (g, cx, cy, len, ang, color, t = 3) => g.px.arrow(cx, cy, cx + len * Math.cos(ang), cy - len * Math.sin(ang), color, t);
const ring = (g, cx, cy, r, color, t = 1.2) => { let p = null; for (let i = 0; i <= 60; i++) { const a = 2 * PI * i / 60, q = [cx + r * Math.cos(a), cy - r * Math.sin(a)]; if (p) g.px.line(p[0], p[1], q[0], q[1], color, t); p = q; } };
// A labelled horizontal bar that shows a chance from 0 to 1.
const chance = (g, x, y, w, p, color, label) => {
  g.px.text(x, y - 7, label, 'start');
  g.px.rect(x, y, w, 20, SOFT, '', 0.8);
  if (p > 0.002) g.px.rect(x, y, w * p, 20, color, pc(p));
  g.px.text(x + w + 8, y + 15, pc(p), 'start', true);
};

/* ---------- Unit 1: one photon at a time ---------- */
K.fig('q01_malus', { h: 270, label: 'Share of light that passes a second filter', s: [['a', 'Angle between the two filters', 0, 90, 5, 30, deg]],
  draw(v, g) {
    g.axes({ x: [0, 90], y: [0, 1], xt: [0, 15, 30, 45, 60, 75, 90], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'angle between the filters (degrees)', yl: 'share of the light that passes' });
    g.curve(c2, BLUE, 3); g.line(v.a, 0, v.a, c2(v.a), ORANGE, 2, '5 4'); g.dot(v.a, c2(v.a), ORANGE, 7);
    return [pc(c2(v.a)) + ' passes', 'cos(' + v.a + '°) = ' + fmt(Math.cos(rad(v.a)), 3) + ', and its square is ' + fmt(c2(v.a), 3) + '. ' + (v.a === 45 ? 'Exactly half. This angle will matter all through the course.' : v.a === 90 ? 'The filters are crossed: nothing passes.' : v.a === 0 ? 'Same direction: everything passes.' : 'Near 0° and near 90° the curve is flat. In the middle it falls fast.')];
  } });

K.anim('q01_photon', { h: 240, every: 90, label: 'Photons sent one at a time', s: [['a', 'Angle between photon and filter', 0, 90, 5, 30, deg]],
  start: () => ({ n: 0, k: 0, last: [], h: [] }),
  tick(s, v) { const hit = Math.random() < c2(v.a); s.n++; if (hit) s.k++; s.last.push(hit); if (s.last.length > 24) s.last.shift(); s.h.push(s.k / s.n); if (s.h.length > 300) s.h.shift(); },
  draw(v, g, s) {
    g.axes({ x: [0, 300], y: [0, 1], yt: [0, 0.5, 1], xl: 'photons sent (the last 300)', yl: 'share that passed so far', pad: [46, 16, 62, 34] });
    g.line(0, c2(v.a), 300, c2(v.a), ORANGE, 2, '6 5'); g.path(s.h.map((y, i) => [i, y]), BLUE, 2.5);
    s.last.forEach((hit, i) => { g.px.dot(58 + i * 22, 20, 7, hit ? BLUE : SOFT); g.px.text(58 + i * 22, 24, hit ? '1' : '0', 'middle', false, 11); });
    return [s.n ? s.k + ' of ' + s.n + ' passed: ' + pc(s.k / s.n) : 'Press Run', 'Dashed line: the predicted share, ' + pc(c2(v.a)) + '. Each photon is all or nothing (1 or 0). Only the long-run share is predictable.'];
  } });

K.fig('q01_three', { h: 250, label: 'Light through three polarising filters', s: [['m', 'Angle of the middle filter', 0, 90, 5, 45, deg]], pick: [['on', 'Middle filter', ['in place', 'taken away']]],
  draw(v, g) {
    const on = v.on === 0, a = 0.5, b = on ? a * c2(v.m) : a, c = on ? b * c2(90 - v.m) : 0;
    const X = [150, 320, 490], shares = [[40, 1], [235, a], [405, b], [575, c]];
    shares.forEach(([x, p]) => { g.px.line(x - 34, 92, x + 34, 92, ORANGE, Math.max(0.6, 16 * p)); g.px.text(x, 190, pc(p), 'middle', true); });
    g.px.text(310, 212, 'light left at each point, as a share of the unpolarised light that came in', 'middle');
    filter(g, X[0], 92, 44, 0, BLUE, '0°'); if (on) filter(g, X[1], 92, 44, v.m, PURPLE, v.m + '°'); filter(g, X[2], 92, 44, 90, BLUE, '90°');
    return [pc(c, 2) + ' comes out', on ? (c < 1e-9 ? 'The middle filter lines up with one of the others, so nothing gets through.' : 'Half, then × cos²(' + v.m + '°) = ' + fmt(c2(v.m), 3) + ', then × cos²(' + (90 - v.m) + '°) = ' + fmt(c2(90 - v.m), 3) + '.') : 'Crossed filters with nothing between them: dark. Adding an obstacle makes it brighter.'];
  } });

K.fig('q01_zeno', { h: 270, label: 'Turning a photon with many filters', s: [['n', 'Number of filters', 1, 60, 1, 2]],
  draw(v, g) {
    const f = n => Math.cos(PI / 2 / n) ** (2 * n), pts = []; for (let n = 1; n <= 60; n++) pts.push([n, f(n)]);
    g.axes({ x: [0, 60], y: [0, 1], xt: [1, 10, 20, 30, 40, 50, 60], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'number of equal steps', yl: 'chance that one photon survives all of them' });
    g.path(pts, BLUE, 2.5); g.dot(v.n, f(v.n), ORANGE, 7);
    return [pc(f(v.n)) + ' survive', v.n + (v.n === 1 ? ' step of 90°' : ' steps of ' + fmt(90 / v.n, 2) + '° each') + ': cos²(' + fmt(90 / v.n, 2) + '°) multiplied ' + v.n + (v.n === 1 ? ' time.' : ' times.')];
  } });

/* ---------- Unit 2: amplitudes ---------- */
K.fig('q01_two', { h: 260, label: 'Adding two arrows', s: [['p', 'Turn of the second arrow', 0, 360, 15, 75, deg], ['r', 'Length of the second arrow', 0, 0.5, 0.05, 0.5]],
  draw(v, g) {
    const cx = 170, cy = 130, u = 210, a = 0.5, x = a + v.r * Math.cos(rad(v.p)), y = v.r * Math.sin(rad(v.p)), P = x * x + y * y, sep = a * a + v.r * v.r;
    g.px.line(40, cy, 400, cy, 'var(--axis)'); g.px.line(cx - 60, 16, cx - 60, 246, 'var(--axis)');
    const ox = cx - 60; g.px.arrow(ox, cy, ox + u * a, cy, BLUE, 4);
    if (v.r > 0) g.px.arrow(ox + u * a, cy, ox + u * x, cy - u * y, PURPLE, 4);
    if (P > 1e-4) g.px.arrow(ox, cy, ox + u * x, cy - u * y, ORANGE, 3);
    g.px.text(ox + u * a / 2, cy + 20, 'path 1');
    chance(g, 420, 70, 120, P, ORANGE, 'chance with both paths'); chance(g, 420, 140, 120, sep, MUTED, 'if chances just added');
    return ['Chance ' + fmt(P, 3), 'The joined arrow has length ' + fmt(Math.sqrt(P), 3) + '. Square it. ' + (P > sep + 1e-6 ? 'More than the two chances added: the paths help each other.' : P < sep - 1e-6 ? 'Less than the two chances added: the paths work against each other.' : 'Equal to the plain sum: at a quarter turn the arrows neither help nor hurt.')];
  } });

K.fig('q01_plane', { h: 270, label: 'A complex number as an arrow', s: [['r', 'Length r', 0, 2, 0.1, 1], ['t', 'Angle', 0, 360, 15, 60, deg]],
  draw(v, g) {
    const cx = 310, cy = 135, u = 58, a = v.r * Math.cos(rad(v.t)), b = v.r * Math.sin(rad(v.t));
    g.px.line(140, cy, 480, cy, 'var(--axis)'); g.px.line(cx, 8, cx, 262, 'var(--axis)'); ring(g, cx, cy, u, MUTED);
    g.px.text(486, cy + 4, 'real', 'start'); g.px.text(cx + 8, 16, 'imaginary', 'start'); g.px.text(cx + u + 5, cy + 16, '1', 'start'); g.px.text(cx - 8, cy - u - 4, 'i', 'end');
    g.px.line(cx + u * a, cy, cx + u * a, cy - u * b, PURPLE, 2, '4 4'); g.px.line(cx, cy, cx + u * a, cy, BLUE, 3); if (v.r > 0) ray(g, cx, cy, u * v.r, rad(v.t), ORANGE, 4);
    const n = x => fmt(Math.abs(x) < 1e-9 ? 0 : x, 3);
    return [n(a) + (b < -1e-9 ? ' − ' : ' + ') + n(Math.abs(b)) + ' i', 'Real part r cos θ = ' + n(a) + ', imaginary part r sin θ = ' + n(b) + '. Squared size: ' + n(a) + '² + ' + n(b) + '² = ' + fmt(v.r * v.r, 3) + '. Turning the arrow never changes that.'];
  } });

K.fig('q01_mult', { h: 270, label: 'Multiplying two complex numbers', s: [['a', 'Angle of z', 0, 180, 15, 30, deg], ['r', 'Length of z', 0.5, 1.5, 0.1, 1.2], ['b', 'Angle of w', 0, 180, 15, 90, deg], ['q', 'Length of w', 0.5, 1.5, 0.1, 1]],
  draw(v, g) {
    const cx = 310, cy = 150, u = 54; g.px.line(130, cy, 490, cy, 'var(--axis)'); g.px.line(cx, 8, cx, 262, 'var(--axis)'); ring(g, cx, cy, u, MUTED);
    const A = (v.a + v.b) % 360; ray(g, cx, cy, u * v.r, rad(v.a), BLUE); ray(g, cx, cy, u * v.q, rad(v.b), PURPLE); ray(g, cx, cy, u * v.r * v.q, rad(A), ORANGE, 4);
    g.legend([['z', BLUE], ['w', PURPLE], ['z times w', ORANGE]], 20, 20);
    return ['length ' + fmt(v.r * v.q, 3) + ', angle ' + A + '°', 'Lengths multiply: ' + fmt(v.r, 2) + ' × ' + fmt(v.q, 2) + '. Angles add: ' + v.a + '° + ' + v.b + '°. With w of length 1, multiplying only turns z.'];
  } });

K.fig('q01_mz', { h: 290, label: 'Two-path interferometer', s: [['f', 'Extra turn on the upper path', 0, 360, 15, 0, deg]], pick: [['m', 'Lower path', ['open', 'blocked']]],
  draw(v, g) {
    const f = rad(v.f), open = v.m === 0, pA = open ? Math.cos(f / 2) ** 2 : 0.25, pB = open ? Math.sin(f / 2) ** 2 : 0.25;
    const L = 80, R = 320, T = 100, Bt = 220;
    g.px.line(16, Bt, L, Bt, ORANGE, 4); g.px.line(L, Bt, L, T, BLUE, 3); g.px.line(L, T, R, T, BLUE, 3);
    g.px.line(L, Bt, open ? R : 200, Bt, PURPLE, 3); if (open) g.px.line(R, Bt, R, T, PURPLE, 3); else { g.px.rect(192, Bt - 22, 18, 44, MUTED); g.px.text(201, Bt + 42, 'block'); }
    for (const [x, y] of [[L, Bt], [R, T]]) g.px.line(x - 18, y + 18, x + 18, y - 18, MUTED, 5);
    for (const [x, y] of [[L, T], [R, Bt]]) g.px.line(x - 18, y + 18, x + 18, y - 18, GREEN, 6);
    g.px.text(L, Bt + 40, 'splitter 1'); g.px.text(L, T - 28, 'mirror'); g.px.text(R, Bt + 40, 'mirror'); g.px.text(R - 26, T - 26, 'splitter 2', 'end');
    g.px.rect(176, T - 15, 50, 30, SOFT); g.px.text(201, T + 5, '+' + v.f + '°', 'middle', true);
    g.px.arrow(R, T, R + 58, T, ORANGE, Math.max(0.6, 5 * pA)); g.px.arrow(R, T, R, T - 62, ORANGE, Math.max(0.6, 5 * pB)); g.px.text(R + 66, T + 5, 'A', 'start', true); g.px.text(R + 12, T - 62, 'B', 'start', true);
    chance(g, 440, 70, 110, pA, BLUE, 'detector A'); chance(g, 440, 130, 110, pB, PURPLE, 'detector B'); if (!open) chance(g, 440, 190, 110, 0.5, MUTED, 'hits the block');
    return open ? ['A ' + pc(pA) + ', B ' + pc(pB), v.f === 0 ? 'Equal paths: every photon goes to A. At B the two arrows cancel.' : v.f === 180 ? 'Half a turn on one path: now they cancel at A, and every photon goes to B.' : 'The turn on one path alone steers where the photon ends up.'] : ['A 25%, B 25%, block 50%', 'With one path closed the turn no longer matters. Detector B, dark before, now clicks. Closing a path made more light arrive there.'];
  } });

/* ---------- Unit 3: vectors ---------- */
K.fig('q01_basis', { h: 280, label: 'One state measured in two bases', s: [['s', 'Angle of the state', 0, 180, 5, 30, deg], ['b', 'Angle of the measuring basis', 0, 90, 5, 0, deg]],
  draw(v, g) {
    const cx = 200, cy = 140, u = 112; ring(g, cx, cy, u, MUTED);
    for (const [ang, lab] of [[v.b, 'first'], [v.b + 90, 'second']]) { const a = rad(ang); g.px.line(cx - u * Math.cos(a), cy + u * Math.sin(a), cx + u * Math.cos(a), cy - u * Math.sin(a), BLUE, 1.6, '6 5'); g.px.text(cx + (u + 20) * Math.cos(a), cy - (u + 14) * Math.sin(a) + 4, lab); }
    const s = rad(v.s), b = rad(v.b), d = Math.cos(s - b), e = Math.sin(s - b), px = cx + u * Math.cos(s), py = cy - u * Math.sin(s);
    g.px.line(px, py, cx + u * d * Math.cos(b), cy - u * d * Math.sin(b), PURPLE, 2, '3 4'); g.px.line(px, py, cx - u * e * Math.sin(b), cy - u * e * Math.cos(b), PURPLE, 2, '3 4'); ray(g, cx, cy, u, s, ORANGE, 4);
    chance(g, 400, 90, 140, d * d, BLUE, 'first outcome'); chance(g, 400, 160, 140, e * e, PURPLE, 'second outcome');
    return ['amplitudes ' + fmt(d, 3) + ' and ' + fmt(e, 3), 'The state did not change when you turned the basis. Its shadows on the two axes did, and so did the chances.'];
  } });

K.fig('q01_phase', { h: 190, label: 'Relative phase shows up in one basis and hides in another', s: [['f', 'Relative phase', 0, 360, 15, 0, deg], ['g', 'Global phase', 0, 360, 15, 0, deg]],
  draw(v, g) {
    const p = Math.cos(rad(v.f) / 2) ** 2;
    g.px.text(40, 24, 'Ask “0 or 1?”', 'start', true); chance(g, 40, 56, 170, 0.5, BLUE, 'answer 0'); chance(g, 40, 116, 170, 0.5, PURPLE, 'answer 1');
    g.px.text(340, 24, 'Ask “+ or −?”', 'start', true); chance(g, 340, 56, 170, p, BLUE, 'answer +'); chance(g, 340, 116, 170, 1 - p, PURPLE, 'answer −');
    return ['+ with chance ' + pc(p), 'The relative phase never shows in the 0/1 question, yet it decides the +/− question. The global phase slider changes nothing at all, in any question.'];
  } });

// Bloch sphere, drawn with a simple tilted projection.
const proj = (x, y, z) => [x * -0.42 + y * 0.95, z * 0.96 - x * 0.28 + y * -0.06];
const ball = (g, cx, cy, u, vec, opts = {}) => {
  const P = (x, y, z) => { const q = proj(x, y, z); return [cx + u * q[0], cy - u * q[1]]; };
  ring(g, cx, cy, u, MUTED, 1.6); let p = null;
  for (let i = 0; i <= 48; i++) { const a = 2 * PI * i / 48, q = P(Math.cos(a), Math.sin(a), 0); if (p) g.px.line(p[0], p[1], q[0], q[1], MUTED, 1, Math.cos(a) < 0 ? '3 4' : ''); p = q; }
  for (const [x, y, z, t, dx, dy] of [[0, 0, 1, '0', 0, -8], [0, 0, -1, '1', 0, 20], [1, 0, 0, '+', -12, 14], [0, 1, 0, '+i', 18, 4]]) { const a = P(x, y, z), o = P(0, 0, 0); g.px.line(o[0], o[1], a[0], a[1], 'var(--axis)', 1.2); g.px.text(a[0] + dx, a[1] + dy, t, 'middle', true); }
  const o = P(0, 0, 0), e = P(...vec), f = P(vec[0], vec[1], 0); g.px.line(e[0], e[1], f[0], f[1], PURPLE, 1.5, '3 4'); g.px.line(o[0], o[1], f[0], f[1], PURPLE, 1.5, '3 4');
  if (Math.hypot(...vec) > 0.03) g.px.arrow(o[0], o[1], e[0], e[1], opts.color || ORANGE, 4); else g.px.dot(o[0], o[1], 6, opts.color || ORANGE);
  return P;
};
const three = (g, x, vec) => ['z: answer 0', 'x: answer +', 'y: answer +i'].forEach((t, i) => chance(g, x, 60 + i * 62, 140, (1 + vec[[2, 0, 1][i]]) / 2, [BLUE, GREEN, PURPLE][i], t));

K.fig('q01_bloch', { h: 290, label: 'A qubit on the Bloch sphere', s: [['t', 'θ, down from the top', 0, 180, 15, 60, deg], ['f', 'φ, around', 0, 360, 15, 45, deg]],
  draw(v, g) {
    const t = rad(v.t), f = rad(v.f), vec = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)];
    ball(g, 190, 145, 112, vec); three(g, 400, vec);
    return ['α = ' + fmt(Math.cos(t / 2), 3) + ', size of β = ' + fmt(Math.sin(t / 2), 3), 'α = cos(θ/2) and β = sin(θ/2) turned by φ = ' + v.f + '°. The arrow sits at (' + vec.map(x => fmt(Math.abs(x) < 1e-9 ? 0 : x, 2)).join(', ') + ').'];
  } });

K.fig('q01_sg', { h: 250, label: 'Three spin magnets in a row', pick: [['m', 'Middle magnet', ['none', 'along z', 'along x', 'along x, beams joined again']]],
  draw(v, g) {
    const up = [1, 1, 0.5, 1][v.m], box = (x, t, c) => { g.px.rect(x - 38, 85, 76, 56, c, '', 0.25); g.px.text(x, 118, t, 'middle', true); };
    g.px.line(10, 113, 62, 113, ORANGE, 5); box(100, 'z', BLUE); g.px.line(138, 100, 262, 100, ORANGE, 4); g.px.text(200, 88, 'up'); g.px.line(138, 128, 176, 158, MUTED, 2); g.px.text(186, 176, 'down: stopped');
    if (v.m) { box(300, v.m === 1 ? 'z' : 'x', PURPLE); g.px.line(338, 100, 462, 100, ORANGE, v.m === 2 ? 3 : 4); g.px.text(400, 88, v.m === 1 ? 'up' : v.m === 2 ? '+ only' : '+ and − joined'); if (v.m === 2) { g.px.line(338, 128, 376, 158, MUTED, 2); g.px.text(388, 176, '−: stopped'); } } else g.px.line(262, 100, 462, 100, ORANGE, 4);
    box(500, 'z', BLUE); g.px.line(538, 100, 600, 80, ORANGE, Math.max(0.6, 5 * up)); g.px.line(538, 126, 600, 146, ORANGE, Math.max(0.6, 5 * (1 - up))); g.px.text(580, 64, 'up ' + pc(up, 0), 'middle', true); g.px.text(576, 172, 'down ' + pc(1 - up, 0), 'middle', true);
    return [['Up again, always', 'Up again, always', '50% up, 50% down', 'Up again, always'][v.m], ['The particle left the first magnet as “up”, and nothing has touched it since.', 'Asking the same question twice gives the same answer.', 'The x question wiped out the z answer. “Up” is no longer stored anywhere.', 'If the two x beams are joined so that no trace of the path is left, the amplitudes add back to “up”. Separating was not the damage. Finding out was.'][v.m]];
  } });

/* ---------- Unit 4: matrices ---------- */
const rot = (vec, ax, a) => { const [x, y, z] = vec, c = Math.cos(a), s = Math.sin(a); return ax === 0 ? [x, y * c - z * s, y * s + z * c] : ax === 1 ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; };
K.fig('q01_rot', { h: 290, label: 'A gate is a rotation of the sphere', s: [['a', 'Angle', 0, 360, 15, 90, deg]], pick: [['ax', 'Turn around', ['the x axis', 'the y axis', 'the z axis'], 1], ['s', 'Start from', ['state 0', 'state +', 'state +i']]],
  draw(v, g) {
    const s = [[0, 0, 1], [1, 0, 0], [0, 1, 0]][v.s], e = rot(s, v.ax, rad(v.a)), P = ball(g, 190, 145, 112, e); let p = null;
    for (let i = 0; i <= v.a; i += 5) { const q = P(...rot(s, v.ax, rad(i))); if (p) g.px.line(p[0], p[1], q[0], q[1], BLUE, 3); p = q; }
    three(g, 400, e);
    return ['now at (' + e.map(x => fmt(Math.abs(x) < 1e-9 ? 0 : x, 2)).join(', ') + ')', Math.hypot(e[0] - s[0], e[1] - s[1], e[2] - s[2]) < 1e-9 && v.a % 360 ? 'This state lies on the axis, so the turn does not move it. It is an eigenstate.' : 'In the matrix only half of this angle appears: cos(' + v.a / 2 + '°) and sin(' + v.a / 2 + '°).'];
  } });

K.anim('q01_mean', { h: 250, every: 60, label: 'Average of many measurements', s: [['t', 'Bloch angle θ of the state', 0, 180, 15, 60, deg]],
  start: () => ({ n: 0, sum: 0, h: [] }),
  tick(s, v) { s.n++; s.sum += Math.random() < Math.cos(rad(v.t) / 2) ** 2 ? 1 : -1; s.h.push(s.sum / s.n); if (s.h.length > 400) s.h.shift(); },
  draw(v, g, s) {
    const m = Math.cos(rad(v.t)), sd = Math.sin(rad(v.t)); g.axes({ x: [0, 400], y: [-1.1, 1.1], yt: [-1, 0, 1], xl: 'measurements (the last 400)', yl: 'running average of +1 and −1' });
    g.line(0, m, 400, m, ORANGE, 2, '6 5'); g.path(s.h.map((y, i) => [i, y]), BLUE, 2.5);
    return [s.n ? 'average ' + fmt(s.sum / s.n, 3) + ' after ' + s.n : 'Press Run', 'Expected value cos θ = ' + fmt(m, 3) + '. Spread of a single answer: ' + fmt(sd, 3) + '.' + (s.n ? ' After ' + s.n + ' shots the average is typically off by about ' + fmt(sd / Math.sqrt(s.n), 3) + '.' : '')];
  } });

K.fig('q01_unc', { h: 260, label: 'The uncertainty trade-off', s: [['t', 'Bloch angle θ', 0, 180, 15, 45, deg], ['f', 'Bloch angle φ', 0, 180, 15, 90, deg]],
  draw(v, g) {
    const t = rad(v.t), f = rad(v.f), x = Math.sin(t) * Math.cos(f), y = Math.sin(t) * Math.sin(f), z = Math.cos(t), dx = Math.sqrt(Math.max(0, 1 - x * x)), dz = Math.sqrt(Math.max(0, 1 - z * z)), pr = dx * dz, lo = Math.abs(y);
    chance(g, 60, 50, 400, dx, GREEN, 'spread of X'); chance(g, 60, 105, 400, dz, BLUE, 'spread of Z'); chance(g, 60, 160, 400, pr, ORANGE, 'the two spreads multiplied'); chance(g, 60, 215, 400, lo, PURPLE, 'the floor: size of the average of Y');
    return [fmt(pr, 3) + ' ≥ ' + fmt(lo, 3), Math.abs(pr - lo) < 1e-6 ? 'The floor is touched: this state is as sharp as the rule allows.' : 'Above the floor. Look for states where the two lower bars are equal.'];
  } });

/* ---------- Unit 5: the edge ---------- */
K.fig('q01_ball', { h: 290, label: 'Mixed states live inside the ball', s: [['p', 'Share of state 0 in the mix', 0, 1, 0.05, 0.5]], pick: [['o', 'The rest is', ['state 1', 'state +']]],
  draw(v, g) {
    const q = 1 - v.p, vec = v.o === 0 ? [0, 0, v.p - q] : [q, 0, v.p], r = Math.hypot(...vec); ball(g, 190, 145, 112, vec); three(g, 400, vec);
    return ['length ' + fmt(r, 3) + ', purity ' + fmt((1 + r * r) / 2, 3), r < 1e-6 ? 'The centre of the ball: every question is a fair coin. No state is less informative.' : r > 1 - 1e-6 ? 'On the surface: a pure state.' : 'Inside the ball: some of the uncertainty is plain ignorance, and no choice of question removes it.'];
  } });

K.fig('q01_hel', { h: 280, label: 'Best success when telling two states apart', s: [['a', 'Angle between the two state arrows', 0, 90, 5, 45, deg]],
  draw(v, g) {
    const hel = a => (1 + Math.sin(rad(a))) / 2, usd = a => 1 - Math.cos(rad(a)); g.axes({ x: [0, 90], y: [0, 1], xt: [0, 15, 30, 45, 60, 75, 90], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'angle between the states (degrees)', yl: 'chance' });
    g.curve(hel, BLUE, 3); g.curve(usd, PURPLE, 3, '7 5'); g.dot(v.a, hel(v.a), ORANGE, 7); g.dot(v.a, usd(v.a), ORANGE, 7); g.legend([['best guess', BLUE], ['certain answers only', PURPLE]], 158, 62);
    return ['guess: ' + pc(hel(v.a)) + ', certain: ' + pc(usd(v.a)), v.a === 90 ? 'At a right angle both reach 100%: these states can be told apart perfectly.' : v.a === 0 ? 'Same state twice. Guessing gives 50%, certainty never comes.' : 'Two different jobs. One always answers and is sometimes wrong. The other is never wrong but sometimes says “I do not know”.'];
  } });

K.anim('q01_tomo', { h: 290, every: 60, label: 'Estimating an unknown state from many copies', s: [['t', 'True θ', 0, 180, 15, 60, deg], ['f', 'True φ', 0, 180, 15, 45, deg]],
  start: () => ({ n: [0, 0, 0], s: [0, 0, 0] }),
  tick(s, v) { const t = rad(v.t), f = rad(v.f), vec = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; for (let i = 0; i < 3; i++) { s.n[i]++; s.s[i] += Math.random() < (1 + vec[i]) / 2 ? 1 : -1; } },
  draw(v, g, s) {
    const t = rad(v.t), f = rad(v.f), vec = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)], est = s.n[0] ? s.s.map((x, i) => x / s.n[i]) : [0, 0, 0], err = Math.hypot(...est.map((x, i) => x - vec[i])), len = Math.hypot(...est);
    const P = ball(g, 190, 145, 112, vec), e = P(...est); g.px.dot(e[0], e[1], 7, BLUE); g.legend([['true state', ORANGE], ['estimate', BLUE]], 20, 400);
    ['x', 'y', 'z'].forEach((a, i) => g.px.text(400, 90 + i * 30, a + ': true ' + fmt(vec[i], 2) + ', estimated ' + fmt(est[i], 2), 'start'));
    return [s.n[0] ? 3 * s.n[0] + ' copies used, error ' + fmt(err, 3) : 'Press Run', len > 1.0001 ? 'The raw estimate has length ' + fmt(len, 2) + ', outside the ball. No such state exists, so real labs fit the nearest allowed state.' : 'Each copy answers one question and is then used up. Four times as many copies halve the error.'];
  } });

/* ---------- games and guides ---------- */
K.sort('q01_sortamp', ['amplitude', 'chance', 'could be either'], [
  ['−0.6', 0, 'A chance is never negative.'], ['0.5 + 0.5i', 0, 'A chance is a plain real number.'], ['0.36, found by squaring a size', 1, 'Squaring the size is the step from amplitude to chance.'],
  ['The thing you add when two paths lead to the same end', 0, 'Add amplitudes first, square afterwards.'], ['The share of 10,000 shots that gave 1', 1, 'Shares of counted outcomes estimate chances.'], ['The number 1 with no other information', 2, 'Both an amplitude of 1 and a chance of 1 are allowed.']]);
K.sort('q01_sortstate', ['same physical state', 'different state'], [
  ['|0⟩ and −|0⟩', 0, 'Only a global phase differs.'], ['|+⟩ and |−⟩', 1, 'The minus sign is between the two parts, so it is a relative phase.'], ['|1⟩ and i|1⟩', 0, 'A factor i on the whole state is a global phase.'],
  ['(|0⟩ + i|1⟩)/√2 and (|0⟩ − i|1⟩)/√2', 1, 'They sit at opposite ends of the y axis.'], ['(|0⟩ + |1⟩)/√2 and (i|0⟩ + i|1⟩)/√2', 0, 'The i can be pulled out of both parts.'], ['A 50/50 random mix of |0⟩ and |1⟩, and |+⟩', 1, 'The mix gives + half of the time. The state |+⟩ gives + always.']]);
K.order('q01_order', ['Write the state as a column of amplitudes', 'Pick the question, which means pick a basis', 'Take the inner product with each basis state', 'Square the size of each result to get chances', 'Draw one outcome at random with those chances', 'Replace the state by the basis state you found']);
K.decide('q01_which', { start: 'a', at: {
  a: { q: 'Do you know exactly how the qubit was prepared?', o: [['Yes, one definite recipe', 'b'], ['Only chances for several recipes', 'r'], ['It is half of a larger entangled system', 'r']] },
  b: { q: 'Is the step a measurement?', o: [['No, the qubit just evolves', 'u'], ['Yes', 'c']] },
  c: { q: 'Is it a plain two-answer question on the qubit alone?', o: [['Yes', 'p'], ['No: three or more answers, or a noisy detector', 'e']] },
  u: { a: 'State vector and a unitary matrix', why: 'Multiply the column by the matrix. Lengths are kept and nothing is lost.' },
  p: { a: 'Projective measurement (Born rule)', why: 'Inner products with the two basis states, squared.' },
  r: { a: 'Density matrix', why: 'It carries both kinds of uncertainty, and the chance of any outcome is one trace.' },
  e: { a: 'General measurement (POVM)', why: 'Positive matrices that add up to the identity, one for each answer.' } } });
}
