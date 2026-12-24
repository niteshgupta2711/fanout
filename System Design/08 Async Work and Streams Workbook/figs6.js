{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);
const named = (g, h, a, xt, yt) => { g.axes(a); yt.forEach(([y, t]) => { g.line(a.x[0], y, a.x[1], y, 'var(--gl)', 1); g.px.text(a.pad[0] - 6, g.Y(y) + 4, t, 'end', false, 12); }); xt.forEach(([x, t]) => g.px.text(g.X(x), h - a.pad[3] + 17, t, 'middle', false, 12)); };

/* ===== Unit 7 ===== */
K.fig('s08_rule', { label: 'A decision and its record', s: [['t', 'Temperature of truck 9', -25, 5, 0.5, -14, x => fmt(x, 1) + ' °C'], ['w', 'Warmer than −15 for', 0, 20, 1, 3, x => x + ' min'], ['m', 'Last message', 1, 120, 1, 90, x => x + ' min ago']],
  draw(v, g) {
    const warm = v.t > -15, w = warm ? v.w : 0, long = w >= 5, free = v.m >= 60, y = b => b ? 'yes' : 'no'; g.table(['Part of rule 12, version 3', 'What it saw', 'True?'], [['value > −15 °C', fmt(v.t, 1) + ' °C', y(warm)], ['for 5 minutes', warm ? w + ' min' : 'not warm now', y(long)], ['at most one message per hour', 'last one ' + v.m + ' min ago', y(free)]]);
    const fire = warm && long && free; return [fire ? 'Fire: job (rule 12, truck 9, 14:05)' : 'Do not fire', fire ? 'The record says why, with the version and the values.' : 'Reason in the record: ' + (!warm ? 'not warmer than −15.' : !long ? 'too warm, but only for ' + w + ' minutes.' : 'the pause runs for another ' + (60 - v.m) + ' minutes.')];
  } });

K.fig('s08_index', { h: 280, label: 'Checks per reading', pick: [['c', 'New rules come from', ['new customers (25 rules each)', 'the same 2,000 customers']]], s: [['n', 'Number of rules', 3, 6, 0.1, 4.7, x => big(Math.pow(10, x))]],
  draw(v, g) {
    const f = lx => { const N = Math.pow(10, lx), m = (v.c ? N / 2000 : 25) / 3; return m / 2 + Math.ceil(Math.log2(m + 1)); }, pw = x => big(Math.pow(10, x)); named(g, 280, { x: [3, 6], y: [0, 6], xl: 'number of rules', yl: 'checks per reading', pad: [70, 34, 34, 44] }, [[3, '1,000'], [4, '10,000'], [5, '100,000'], [6, '1 million']], [[0, '1'], [2, '100'], [4, '10,000'], [6, '1 million']]);
    g.curve(x => x, RED, 3); g.curve(x => Math.log10(f(x)), K.BLUE, 3); g.dot(v.n, v.n, RED, 6, 'ask all'); g.dot(v.n, Math.log10(f(v.n)), K.BLUE, 6, 'index'); g.legend([['ask every rule', RED], ['with the index', K.BLUE]], 18, 330);
    return [pw(v.n) + ' checks, or about ' + fmt(f(v.n), 0), v.c ? 'The groups grow, so the index line rises too, but it starts far lower.' : 'Each reading still meets only the 8 or so rules of its own group. More customers do not matter.'];
  } });

const TEMP = range(60).map(i => -15.4 + 1.1 * Math.sin(i / 9.5) + ((hash('h' + i) % 1000) / 1000 - 0.5) * 2.4 - (i > 46 ? 2.6 : 0));
K.fig('s08_hyst', { h: 260, label: 'One hour of a truck, one value per minute', s: [['lo', 'Closes below', -18, -15, 0.25, -15, x => fmt(x, 2) + ' °C'], ['d', 'Must be true for', 1, 6, 1, 1, x => x + (x === 1 ? ' value' : ' values')]],
  draw(v, g) {
    named(g, 260, { x: [0, 59], y: [-20, -11], yl: '°C', pad: [46, 28, 26, 34] }, [[0, '0'], [15, '15'], [30, '30'], [45, '45'], [59, '59 min']], [[-19, '−19'], [-17, '−17'], [-15, '−15'], [-13, '−13']]); let open = false, run = 0, n = 0; const seg = [], msg = []; TEMP.forEach((t, i) => { run = t > -15 ? run + 1 : 0; if (!open && run >= v.d) { open = true; n++; msg.push(i); seg.push([i, 59]); } else if (open && t < v.lo) { open = false; seg[seg.length - 1][1] = i; } });
    seg.forEach(([a, b]) => g.px.rect(g.X(a), 214, g.X(Math.max(b, a + 0.4)) - g.X(a), 11, K.ORANGE, 'open', 0.7)); g.line(0, -15, 59, -15, RED, 2); if (v.lo < -15) g.line(0, v.lo, 59, v.lo, K.GREEN, 2, '6 4'); g.path(TEMP.map((t, i) => [i, t]), 'var(--ink)', 1.4); TEMP.forEach((t, i) => g.dot(i, t, msg.includes(i) ? RED : K.BLUE, msg.includes(i) ? 6 : 2.4, 'minute ' + i + ': ' + fmt(t, 1))); g.legend([['opens above −15', RED], ['closes', K.GREEN], ['alarm is open', K.ORANGE]], 12, 250);
    return [n + (n === 1 ? ' message' : ' messages') + ' in one hour', v.lo === -15 && v.d === 1 ? 'One limit: each small swing is a new alarm (red dots).' : n <= 2 ? 'The driver hears about the problem, and not about the noise.' : 'Better. Move the lower limit further down.'];
  } });

K.order('s08_rollout', ['Check the rule: known fields, sensible limits, no loop with another rule', 'Run its decisions over the events of last week', 'Show the author the number of hits and five examples', 'Switch it on for 1% of the devices, with a limit per hour', 'Compare the real number with the forecast', 'Switch it on for all devices']);

const L = { a: [560, 45, 'Billing', 'service'], b: [560, 125, 'Gate', 'service'], c: [560, 205, 'Mail', 'service'], d: [560, 285, 'Statistics', 'service'] };
K.flow('s08_bus', { w: 720, h: 330, label: 'Who hears that truck 9 has arrived?', nodes: {}, edges: [], scenes: [
  { t: 'Direct calls', nodes: { t: [90, 165, 'Trucks', 'service'], ...L }, edges: ['t>a', 't>b', 't>c', 't>d'], steps: [
    { t: 'Billing', go: 't>a', msg: 'arrived', say: 'The truck service must know each listener.' }, { t: 'Gate', go: 't>b', msg: 'arrived', say: 'One call after the other.' }, { t: 'Mail is down', go: 't>c', msg: 'arrived', down: 'c', bad: 1, say: 'Now the truck service must decide: wait, repeat, or go on?', note: { c: 'down' } }, { t: 'Statistics waits', hot: ['t', 'd'], say: 'Statistics has done nothing wrong, and hears nothing yet.' }] },
  { t: 'Bus', nodes: { t: [90, 165, 'Trucks', 'service'], x: [320, 165, 'Event bus', 'queue'], ...L }, edges: ['t>x', 'x>a', 'x>b', 'x>c', 'x>d'], steps: [
    { t: 'Said once', go: 't>x', msg: 'truck 9 arrived', say: 'The truck service is finished. It knows no listener.' }, { t: 'Passed on', go: ['x>a', 'x>b', 'x>d'], say: 'Each listener has a subscription with its own queue.', note: { a: 'got it', b: 'got it', d: 'got it' } }, { t: 'Mail is down', go: 'x>c', down: 'c', bad: 1, say: 'Only the queue of the mail service grows.', note: { c: 'down, 1 waits' } }, { t: 'Mail comes back', go: 'x>c', up: 'c', msg: 'truck 9 arrived', say: 'It gets what it has missed. The truck service never noticed.', note: { c: 'got it' } }] }] });

K.fig('s08_fan', { h: 250, label: '3 million people, one square = 30,000', pick: [['m', 'Program', ['one loop, started again', 'one loop, not started again', 'packets of 500 with names']]], s: [['c', 'It dies after', 5, 95, 5, 55, x => x + '% of the people']],
  draw(v, g) {
    const done = v.c; range(100).forEach(i => { const x = 60 + (i % 20) * 25, y = 40 + Math.floor(i / 20) * 30, k = i < done ? (v.m === 0 ? 2 : 1) : (v.m === 1 ? 0 : 1); g.px.rect(x, y, 21, 24, [RED, K.BLUE, K.ORANGE][k], ['never', 'once', 'twice'][k], [0.5, 0.35, 0.75][k]); }); g.px.text(60, 26, 'the crash comes here:', 'start', false, 12); const X = 60 + (done % 20) * 25 - 2, Yy = 38 + Math.floor(done / 20) * 30; if (done < 100) g.px.line(X, Yy, X, Yy + 28, 'var(--ink)', 3);
    [['once', K.BLUE], ['twice', K.ORANGE], ['never', RED]].forEach(([t, c], i) => { g.px.rect(60 + i * 100, 206, 14, 14, c, null, 0.6); g.px.text(80 + i * 100, 218, t, 'start', false, 12.5); });
    const n = done * 30000; return [v.m === 0 ? big(n) + ' people get it twice' : v.m === 1 ? big(3e6 - n) + ' people never get it' : 'At most 500 people get it twice', v.m === 2 ? 'Finished packets are finished. Only the packet that was in the hand of the dead worker is repeated.' : v.m === 0 ? 'The loop has no memory, so it begins with the first person.' : 'Nobody is told twice, and many are not told at all.'];
  } });

K.fig('s08_wr', { h: 230, label: 'Work per day, 4 million users, 10,000 shows', s: [['e', 'New episodes per show and day', 0.5, 10, 0.5, 1, x => fmt(x, 1)], ['o', 'Page opened per user and day', 0.5, 10, 0.5, 5, x => fmt(x, 1) + ' times'], ['f', 'Shows that a user follows', 5, 50, 5, 20], ['g', 'Followers of the largest show', 0.1, 4, 0.1, 3, x => fmt(x, 1) + ' million']],
  draw(v, g) {
    const U = 4, w = U * v.f * v.e + U * v.o, r = 0.01 * v.e + U * v.o * v.f, M = Math.max(w, r), B = (y, n, c, t) => { g.px.text(20, y - 8, t, 'start', true, 13); g.px.rect(20, y, Math.max(3, n / M * 430), 30, c, null, 0.55); g.px.text(28 + Math.max(3, n / M * 430), y + 20, fmt(n, 0) + ' million', 'start', true, 13); }; B(38, w, K.BLUE, 'on write: entries into the lists + one list per page'); B(108, r, K.PURPLE, 'on read: one look per followed show and page');
    g.px.text(20, 180, 'One new episode of the largest show, on write:', 'start', true, 13); g.px.text(20, 202, fmt(v.g, 1) + ' million entries. At 50,000 per second: ' + fmt(v.g * 1e6 / 5e4, 0) + ' s until the last follower sees it.', 'start', false, 12.5); g.px.text(20, 222, 'With a mixture: 1 entry, and one more look per page for its followers.', 'start', false, 12.5);
    const q = r / w; return [Math.abs(q - 1) < 0.12 ? 'About equal' : q > 1 ? 'On write is ' + fmt(q, 1) + ' times cheaper' : 'On read is ' + fmt(1 / q, 1) + ' times cheaper', 'The balance hangs on episodes against page openings. The number of followed shows hardly changes it.'];
  } });

K.fig('s08_part', { h: 270, label: 'Packets with at least one failure', s: [['n', 'People per packet', 10, 1000, 10, 500], ['p', 'Bad addresses', 0.05, 2, 0.05, 0.2, x => fmt(x, 2) + '%']],
  draw(v, g) {
    const f = n => 100 * (1 - Math.pow(1 - v.p / 100, n)); g.axes({ x: [0, 1000], y: [0, 100], xt: [0, 250, 500, 750, 1000], yt: [0, 25, 50, 75, 100], xl: 'people per packet', yl: '% of packets with a failure', pad: [46, 24, 34, 44] }); g.curve(f, K.ORANGE, 3); g.line(v.n, 0, v.n, f(v.n), 'var(--axis)', 1.5, '4 4'); g.dot(v.n, f(v.n), K.ORANGE, 7, fmt(f(v.n), 1) + '%');
    return [fmt(f(v.n), 1) + '% of the packets are “partly failed”', 'On average ' + fmt(v.n * v.p / 100, 1) + (fmt(v.n * v.p / 100, 1) === '1' ? ' bad address' : ' bad addresses') + ' in a packet of ' + v.n + '. If you repeat the whole packet, all the good ones get the message again.'];
  } });

K.anim('s08_slow', { h: 250, every: 600, label: 'Four receivers, three new values per step (one per key)', pick: [['p', 'When the buffer is full (12)', ['no limit at all', 'the sender waits', 'drop the oldest', 'keep the newest per key', 'cut the connection']]], start: () => ({ t: 0, sent: 0, q: [0, 0, 0, 0], lost: 0, cut: false, dead: false, stop: 0 }),
  tick(s, v) {
    if (s.dead || s.t >= 40) return; s.t++; const tunnel = s.t >= 4 && s.t < 24, take = [3, 3, 3, tunnel ? 0 : 5]; if (s.cut && !tunnel) s.cut = false;
    if (v.p === 1 && s.q[3] >= 12) s.stop++; else { s.sent++; s.q = s.q.map((q, i) => i === 3 && s.cut ? 0 : q + 3); }
    s.q = s.q.map((q, i) => Math.max(0, q - take[i])); if (v.p === 2 && s.q[3] > 12) { s.lost += s.q[3] - 12; s.q[3] = 12; } if (v.p === 3) s.q[3] = Math.min(3, s.q[3]); if (v.p === 4 && s.q[3] >= 12) { s.cut = true; s.q[3] = 0; } if (v.p === 0 && s.q[3] >= 48) s.dead = true;
  },
  draw(v, g, s) {
    const tunnel = s.t >= 4 && s.t < 24; ['Receiver 1', 'Receiver 2', 'Receiver 3', 'Receiver 4'].forEach((n, i) => { const y = 24 + i * 48, slow = i === 3; g.px.text(16, y + 20, n, 'start', true, 13); g.px.rect(110, y, 300, 30, K.SOFT, null, 0.25); const w = Math.min(300, s.q[i] * 6.25); if (w) g.px.rect(110, y, w, 30, s.q[i] >= 12 ? RED : K.ORANGE, s.q[i] + ' waiting', 0.6); if (v.p > 0 && v.p !== 3) g.px.line(185, y - 3, 185, y + 33, 'var(--ink)', 1.5, '3 3');
      const st = s.dead ? 'connection lost' : slow && s.cut ? 'cut off' : slow && tunnel ? 'in the tunnel' : v.p === 1 && s.stop && s.q[3] >= 12 ? 'gets nothing new' : 'up to date'; g.px.text(424, y + 20, s.q[i] ? s.q[i] + ' waiting, ' + (st === 'up to date' ? 'catching up' : st) : st, 'start', false, 12.5); });
    g.px.text(16, 236, 'server memory: ' + s.q.reduce((a, b) => a + b, 0) + ' messages' + (v.p > 0 && v.p !== 3 ? ', dashed: limit of 12' : ''), 'start', false, 12.5);
    const say = s.dead ? 'The server’s memory is full. All four lose their connection because of one.' : [tunnel ? 'The buffer of receiver 4 grows and grows.' : 'All is well.', s.stop ? 'The sender has stood still for ' + s.stop + ' steps. Three healthy receivers waited with the slow one.' : 'All is well.', s.lost ? s.lost + ' messages for receiver 4 were thrown away. The others notice nothing.' : 'All is well.', 'Never more than 3 values wait. After the tunnel, one small packet is enough.', s.cut ? 'Receiver 4 has no connection. When it returns, it loads the current state.' : s.t >= 24 ? 'Receiver 4 has come back and loaded the current state.' : 'All is well.'][v.p];
    return [s.dead ? 'Everybody is down' : 'Step ' + s.t + (tunnel ? ': receiver 4 is in a tunnel' : ''), say];
  } });

K.fig('s08_blast', { h: 300, label: 'Two waves', s: [['n', 'People', 1, 50, 1, 20, x => x + ' million'], ['m', 'Sent within', 1, 30, 1, 10, x => x + ' min'], ['p', 'Tap on it', 1, 20, 1, 6, x => x + '%'], ['c', 'Your page can take', 1, 20, 1, 5, x => x + ',000 per second']],
  draw(v, g) {
    const N = v.n * 1e6, T = v.m, out = N / (T * 60), full = out * v.p / 100, k = Math.LN2, vis = t => t <= T ? full * (1 - Math.exp(-k * t)) : full * (1 - Math.exp(-k * T)) * Math.exp(-k * (t - T)), end = Math.max(10, T * 1.5), peak = vis(T), top = Math.max(peak, v.c * 1000) * 1.25; named(g, 300, { x: [0, end], y: [0, top], yl: 'visits per second', pad: [62, 34, 60, 30] }, range(6).map(i => [end * i / 5, fmt(end * i / 5, 0) + (i === 5 ? ' min' : '')]), [[0, '0'], [top / 2, big(top / 2)], [top, big(top)]]);
    g.area(vis, 0, end, K.PURPLE, 0.25); g.curve(vis, K.PURPLE, 3); g.line(0, v.c * 1000, end, v.c * 1000, RED, 2, '6 4'); g.line(0, top * 0.03, T, top * 0.03, K.BLUE, 7); g.legend([['visits to your page', K.PURPLE], ['what the page can take', RED], ['messages go out', K.BLUE]], 14, 120);
    return [big(out) + ' messages and up to ' + big(peak) + ' visits per second', (peak > v.c * 1000 ? 'Too much for the page. Send for at least ' + fmt(N * v.p / 100 / (v.c * 1000) / 60, 1) + ' minutes, or lighten the page.' : 'The page survives.') + ' (Model: half of those who tap do it within one minute.)'];
  } });
}
