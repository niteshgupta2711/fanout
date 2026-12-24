{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);
const mins = s => s < 90 ? fmt(s, 0) + ' s' : s < 5400 ? fmt(s / 60, 0) + ' min' : fmt(s / 3600, 1) + ' h';

/* ===== Unit 3 ===== */
K.fig('s08_age', { h: 170, label: 'Depth and waiting time', s: [['n', 'Jobs waiting', 0, 1200, 20, 600], ['m', 'Jobs finished per second', 0, 2, 0.05, 2, x => fmt(10 ** x, 0)]],
  draw(v, g) {
    const m = Math.round(10 ** v.m), w = v.n / m, X = s => 110 + 480 * Math.min(1, Math.log10(1 + s) / 3.2);
    g.px.text(12, 40, 'Depth', 'start', true); g.px.rect(110, 20, 480, 30, K.SOFT, null, 0.25); g.px.rect(110, 20, 480 * v.n / 1200, 30, K.MUTED, null, 0.4); g.px.text(118, 41, fmt(v.n, 0) + ' jobs', 'start');
    g.px.text(12, 104, 'Waiting time', 'start', true); g.px.rect(110, 84, 480, 30, K.SOFT, null, 0.25); g.px.rect(110, 84, X(w) - 110, 30, w > 60 ? RED : K.GREEN, null, 0.5); g.px.text(118, 105, mins(w), 'start', true);
    g.px.line(X(60), 76, X(60), 122, K.ORANGE, 3); g.px.text(X(60), 138, 'promise: 60 s', 'middle', false, 12); g.px.text(590, 160, 'time in steps of ten: 1 s, 10 s, 100 s …', 'end', false, 12);
    return ['A new job waits ' + mins(w), v.n === 0 ? 'Empty. Is everything fine, or does nothing arrive?' : w > 60 ? 'The promise is broken, whatever the depth looks like.' : 'The promise is kept, whatever the depth looks like.'];
  } });

K.fig('s08_lags', { h: 150, label: 'Where the time goes', s: [['a', 'Before the queue', 0, 60, 1, 22, x => x + ' s'], ['b', 'In the queue', 0, 60, 1, 5, x => x + ' s'], ['c', 'In the worker', 0, 60, 1, 39, x => x + ' s']],
  draw(v, g) {
    const f = 580 / 180; let x = 20; [['a', K.PURPLE, 'before'], ['b', K.BLUE, 'queue'], ['c', K.ORANGE, 'worker']].forEach(([k, c, t]) => { const w = v[k] * f; g.px.rect(x, 40, w, 36, c, null, 0.55); if (w > 50) g.px.text(x + w / 2, 63, t, 'middle', true, 12.5); if (k === 'b') { g.px.line(x, 92, x + w, 92, K.BLUE, 3); g.px.text(Math.max(75, x + w / 2), 110, 'the usual “lag” screen', 'middle', false, 12); } x += w; });
    g.px.text(20, 28, 'happened', 'start', false, 12); if (x > 140) g.px.text(x, 28, 'visible', 'end', false, 12);
    const t = v.a + v.b + v.c, big1 = v.a >= v.b && v.a >= v.c ? 'the way to the queue' : v.b >= v.c ? 'the queue' : 'the work itself';
    return ['The customer waits ' + t + ' s, the screen shows ' + v.b + ' s', t ? 'The largest part is ' + big1 + '. ' + (v.b >= v.a && v.b >= v.c ? 'Here more workers help.' : 'More workers would change little.') : ''];
  } });

K.fig('s08_tank', { h: 250, label: 'A line grows and shrinks', s: [['m', 'Capacity per second', 50, 125, 1, 80], ['p', 'Arrivals from 7 to 9 o’clock', 60, 160, 5, 120], ['q', 'Arrivals afterwards', 0, 80, 5, 40]],
  draw(v, g) {
    const grow = Math.max(0, v.p - v.m), B = grow * 7200, spare = v.m - v.q, end = B === 0 ? 9 : spare > 0 ? 9 + B / spare / 3600 : Infinity, at = h => h <= 7 ? 0 : h <= 9 ? grow * (h - 7) * 3600 : Math.max(0, B - spare * (h - 9) * 3600), top = Math.max(1e5, B, at(15)) * 1.12;
    g.axes({ x: [6, 15], y: [0, top], xt: [7, 9, 11, 13, 15], yt: [0, top / 2, top * 0.95].map(x => +x.toPrecision(2)), xl: 'o’clock', yl: 'jobs waiting', pad: [72, 20, 22, 32] }); g.area(at, 6, 15, K.BLUE, 0.2); g.curve(at, K.BLUE, 3); g.line(9, 0, 9, B, K.ORANGE, 2);
    const w = B / v.m, h = Math.floor(end), mi = Math.round((end - h) * 60);
    return [B ? 'Highest point ' + big(B) + ', longest wait ' + mins(w) : 'No line', B ? (end === Infinity ? 'The line never gets shorter: after the peak, as many or more arrive as leave.' : 'Empty at ' + (mi === 60 ? h + 1 : h) + ':' + String(mi === 60 ? 0 : mi).padStart(2, '0') + ' o’clock.') + (w <= 600 ? ' Nobody waits longer than 10 minutes.' : '') : 'The capacity is as high as the peak. For most of the day it is unused.'];
  } });

K.fig('s08_busy', { h: 250, label: 'Waiting grows with load and spread', s: [['r', 'Workers are busy', 10, 95, 1, 80, x => x + ' %']], pick: [['k', 'Job lengths (average 1 s)', ['95% short, 5% long', 'random (C² = 1)', 'all equal']]],
  draw(v, g) {
    const C = [6.84, 1, 0], W = (r, c) => r / (1 - r) * (1 + c) / 2; g.axes({ x: [0, 100], y: [0, 40], xt: [0, 20, 40, 60, 80, 100], yt: [0, 10, 20, 30, 40], xl: 'busy in %', yl: 'average wait in s', pad: [44, 20, 22, 32] });
    C.forEach((c, i) => { let m = 1; while (m < 98 && W((m + 0.5) / 100, c) < 40) m += 0.5; g.curve(x => W(x / 100, c), i === v.k ? K.ORANGE : K.MUTED, i === v.k ? 3 : 1.6, null, 0, m); });
    const w = W(v.r / 100, C[v.k]); g.line(v.r, 0, v.r, Math.min(40, w), K.BLUE, 2); if (w <= 40) g.dot(v.r, w, K.BLUE);
    return ['Average wait ' + fmt(w, 1) + ' s for jobs of 1 s', 'One worker, jobs arrive at random moments. ' + (v.k === 0 ? 'The few long jobs make everybody behind them wait.' : v.k === 1 ? 'Lengths vary, but there are no giants.' : 'Only the random arrivals make a line here.')];
  } });

K.fig('s08_retry', { h: 180, label: 'Load with repeated attempts', s: [['r', 'Load without failures', 30, 95, 5, 70, x => x + ' %'], ['p', 'Attempts that fail', 0, 95, 1, 10, x => x + ' %'], ['m', 'Tries per job at most', 1, 10, 1, 3]], pick: [['b', 'Budget for repetitions', ['none', 'at most 10% of all attempts']]],
  draw(v, g) {
    const p = v.p / 100, free = (1 - p ** v.m) / (1 - p), f = v.b ? Math.min(free, 1 / 0.9) : free, L = v.r * f, X = x => 20 + 560 * Math.min(1, x / 300);
    g.px.text(20, 24, 'Calls to the service, in % of what it can do', 'start', true); g.px.rect(20, 40, X(v.r) - 20, 44, K.BLUE, null, 0.5); g.px.rect(X(v.r), 40, X(L) - X(v.r), 44, L > 100 ? RED : K.ORANGE, null, 0.55);
    g.px.line(X(100), 32, X(100), 104, 'var(--ink)', 3); g.px.text(X(100), 120, '100 %', 'middle', true, 12); [200, 300].forEach(t => { g.px.line(X(t), 84, X(t), 104, 'var(--gl)'); g.px.text(X(t), 120, t + ' %', t === 300 ? 'end' : 'middle', false, 12); });
    g.px.rect(20, 142, 14, 14, K.BLUE, null, 0.5); g.px.text(42, 154, 'first attempts', 'start', false, 12.5); g.px.rect(170, 142, 14, 14, L > 100 ? RED : K.ORANGE, null, 0.55); g.px.text(192, 154, 'repeated attempts', 'start', false, 12.5);
    return ['Factor ' + fmt(f, 2) + ', load ' + fmt(L, 0) + ' %', (L > 100 ? 'Overloaded. Now more attempts will run into their time limit, and the failure rate rises further.' : 'The service can still carry it.') + (v.b && free > 1 / 0.9 ? ' The other repetitions have to wait in the queue.' : '')];
  } });

K.anim('s08_scale', { h: 270, every: 90, label: 'A scaling rule during a wave', pick: [['r', 'Rule', ['always 20', 'one more while there is a line', 'arrivals + backlog in 5 min']]],
  start: () => ({ t: 0, w: 10, on: [], lag: 0, sm: 40, H: [[40, 50, 0]], cost: 0 }), tick(s, v) {
    if (s.t >= 480) return; const t = s.t, a = 40 + (t >= 60 && t < 150 ? 260 : 0) + (t >= 260 && t < 300 ? 100 : 0); while (s.on.length && s.on[0] <= t) { s.on.shift(); s.w++; }
    s.sm += (a - s.sm) / 2; s.lag = Math.max(0, s.lag + (a - s.w * 5) * 10); s.cost += s.w / 6; s.H.push([a, s.w * 5, s.lag / (s.w * 5) / 60]);
    const want = Math.max(2, Math.min(200, v.r === 0 ? 20 : v.r === 1 ? (s.lag > 0 ? s.w + 1 : s.w - 1) : Math.ceil(s.sm / 5 / 0.8 + s.lag / 1500))), have = s.w + (v.r === 1 ? 0 : s.on.length);
    if (want > have) range(want - have).forEach(() => s.on.push(t + 6)); else if (want < s.w && !s.on.length) s.w = Math.max(want, s.w - Math.max(1, Math.floor(s.w / 10))); s.t++; },
  draw(v, g, s) {
    const X = t => 46 + t * 1.13, Y = q => 150 - q * 120 / 620, Z = q => 250 - Math.min(30, q) * 70 / 30, P = (f, c, w) => { for (let i = 1; i < s.H.length; i++) g.px.line(X(i - 1), f(s.H[i - 1]), X(i), f(s.H[i]), c, w); };
    g.px.text(46, 20, 'jobs per second', 'start', false, 12); g.px.line(46, 150, 590, 150, 'var(--axis)'); g.px.line(46, 250, 590, 250, 'var(--axis)'); g.px.text(40, 154, '0', 'end', false, 12); g.px.text(40, Y(300) + 4, '300', 'end', false, 12); g.px.line(46, Y(300), 590, Y(300), 'var(--gl)'); g.px.text(46, 176, 'waiting time in minutes', 'start', false, 12); g.px.text(40, 254, '0', 'end', false, 12); g.px.text(40, Z(30) + 4, '30', 'end', false, 12);
    P(h => Y(h[0]), K.MUTED, 2.5); P(h => Y(Math.min(600, h[1])), K.BLUE, 2.5); P(h => Z(h[2]), K.ORANGE, 3); g.px.text(590, 20, 'grey: arrivals, blue: what the workers can do', 'end', false, 12);
    const m = Math.max(...s.H.map(h => h[2])); return ['Longest wait so far ' + fmt(m, 1) + ' min, ' + fmt(s.cost, 0) + ' worker minutes', s.t + ' of 480 steps of 10 s. ' + ['The wave is higher than 20 workers can carry.', 'Every 10 s it orders one more and does not count those that are on their way. So it overshoots.', 'It computes the need with a reserve of 20%, and orders all at once. The rest of the delay comes from the 60 s that a worker needs to start.'][v.r]];
  } });

K.fig('s08_down', { h: 250, label: 'Workers in front of a narrow place', s: [['n', 'Workers', 5, 120, 1, 20], ['l', 'The database allows, jobs per second', 50, 400, 10, 160]],
  draw(v, g) {
    const s = 5, best = v.l / s, T = n => { const ideal = n * s; const over = Math.max(0, n / best - 1); return Math.min(ideal, v.l) / (1 + 0.095 * over); }, y = T(v.n);
    g.axes({ x: [0, 120], y: [0, 450], xt: [0, 20, 40, 60, 80, 100, 120], yt: [0, 100, 200, 300, 400], xl: 'workers', yl: 'jobs per second', pad: [46, 20, 22, 32] }); g.curve(n => Math.min(450, n * s), K.MUTED, 1.6, '5 5', 0, 90); g.curve(T, K.BLUE, 3); g.line(0, v.l, 120, v.l, K.ORANGE, 1.6, '4 4'); g.dot(v.n, y, K.ORANGE, 6);
    return [fmt(y, 0) + ' jobs per second, ' + fmt(v.n / y, 2) + ' s per job', v.n <= best ? 'The workers are the narrow place. More of them help.' : 'The database is the narrow place. ' + fmt(v.n - best, 0) + ' workers only wait in front of it, and they cost it a little strength.' + ' (Model: 5 jobs per second per free worker; the loss through crowding is an assumption.)'];
  } });

K.fig('s08_fresh', { h: 250, label: 'Two ways to count', s: [['d', 'The stop lasts', 0, 30, 1, 10, x => x + ' min'], ['t', 'Now: minute', 1, 60, 1, 29]],
  draw(v, g) {
    const s0 = 20, e = s0 + v.d, lam = 1000, mu = 2000, end = v.d ? e + v.d * lam / (mu - lam) : s0;
    const doneAt = m => m < s0 || m >= end ? m : e + (m - s0) * lam / mu, ok = m => doneAt(m) - m <= 1;
    const A = t => { if (t >= s0 && t < e) return null; if (t < s0 || t >= end) return 1; const m = s0 + (t - e) * mu / lam; return ok(m) ? 1 : 0; }, D = t => ok(t - 1) ? 1 : 0;
    g.axes({ x: [0, 60], y: [0, 112], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 50, 100], xl: 'minute', yl: '', pad: [46, 20, 34, 32] });
    const a = [[]], d = []; for (let t = 0; t <= v.t; t += 0.25) { const x = A(t); if (x == null) { if (a[a.length - 1].length) a.push([]); } else a[a.length - 1].push([t, x * 100 + 3]); d.push([t, D(t) * 97]); } a.filter(x => x.length > 1).forEach(x => g.path(x, K.MUTED, 3)); g.path(d, K.ORANGE, 3);
    g.legend([['in time, % of jobs finishing now', K.MUTED], ['in time, % of jobs whose 60 s end now', K.ORANGE]], 16);
    const n = A(v.t), m = D(v.t); return ['Counted at the finish: ' + (n == null ? 'no data' : n * 100 + ' %') + '. Counted at the deadline: ' + m * 100 + ' %', n == null ? 'Nothing is finished, so the first method has nothing to say. The second one already shows the damage.' : !m && n ? 'The two methods disagree: finished jobs look fine while others are overdue.' : m ? 'Both agree at this moment.' : 'Now the first method shows the damage as well, long after the beginning.'];
  } });

K.fig('s08_mountain', { h: 260, label: 'Three orders for a mountain of work', s: [['m', 'Workers do, per second', 350, 900, 10, 500], ['b', 'Photos waiting', 0.5, 4, 0.1, 2, x => fmt(x, 1) + ' million']], pick: [['o', 'Order', ['oldest first', 'newest first', 'two lanes, 60% for new ones']]],
  draw(v, g) {
    const lam = 300, B = v.b * 1e6, E = B / (v.m - lam), laneNew = 0.6 * v.m, own = Math.max(0, laneNew - lam), H = 14, slow = v.o === 2 && laneNew < lam;
    const fresh = t => { const s = t * 3600; if (v.o === 0) return s >= E ? 0 : (B - (v.m - lam) * s) / v.m / 60; if (v.o === 1) return 0; return slow ? Math.min(s, E) * (lam - laneNew) / laneNew / 60 * (s < E ? 1 : 0) : 0; };
    const top = Math.max(30, fresh(0), slow ? fresh(E / 3600 - 0.01) : 0) * 1.15; g.axes({ x: [0, H], y: [0, top], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [0, top / 2, top * 0.9].map(x => Math.round(x / 5) * 5), xl: 'hours after the accident', yl: 'wait of a photo taken now, minutes', pad: [46, 20, 22, 32] });
    g.curve(fresh, K.BLUE, 3); const e = Math.min(H, E / 3600); g.line(e, 0, e, top * 0.8, K.ORANGE, 2, '5 5'); g.text(e + (e > 11 ? -0.15 : 0.15), top * 0.76, 'mountain gone', e > 11 ? 'end' : 'start', true);
    return ['Mountain gone after ' + mins(E), v.o === 0 ? 'Every new photo stands behind all old ones: ' + mins(B / v.m) + ' at the beginning.' : v.o === 1 ? 'New photos never wait. The oldest ones wait until the very end, and under permanent overload for ever.' : slow ? 'The lane for new photos is too narrow: 60% are ' + fmt(laneNew, 0) + ' per second, and 300 arrive.' : 'New photos never wait. Places that they do not need go to the mountain, which also has its own 40%.'];
  } });
}
