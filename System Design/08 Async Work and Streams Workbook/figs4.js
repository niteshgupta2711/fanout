{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);
const clock = (m, s) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0') + (s == null ? '' : ':' + String(s).padStart(2, '0'));

/* ===== Unit 5 ===== */
K.fig('s08_two', { h: 270, label: 'Runners per minute, counted in two ways', s: [['d', 'Mat without network from 10:20 for', 0, 30, 1, 20, x => x + ' min']],
  draw(v, g) {
    const X = m => 14 + m * 9.8, row = (y, t, f) => { g.px.text(14, y - 96, t, 'start', true); g.px.line(14, y, 604, y, 'var(--axis)'); range(60).forEach(m => { const n = f(m), h = Math.min(92, n / 5); if (n) g.px.rect(X(m), y - h, 8, h, n > 60 ? RED : K.BLUE, clock(620 - 20 + m) + ': ' + n, 0.5); if (n > 60) g.px.text(X(m) + 14, y - 74, fmt(n, 0) + ' at once', m > 45 ? 'end' : 'start', true, 12); }); };
    const e = 20 + v.d; row(122, 'by arrival', m => v.d && m >= 20 && m < e ? 0 : m === e && v.d ? 60 * v.d + 60 : 60); row(238, 'by event time, looked at after 11:00', () => 60); range(7).forEach(i => g.px.text(X(i * 10), 256, clock(600 + i * 10), i === 6 ? 'end' : 'middle', false, 11.5));
    return [v.d ? 'By arrival: ' + v.d + ' minutes with nobody, then ' + fmt(60 * v.d + 60, 0) + ' at once' : 'No fault: both ways agree', v.d ? 'In reality 60 runners crossed in every minute. Only the second row knows it, a little later.' : 'As long as the network is quick, the mistake stays hidden.'];
  } });

K.fig('s08_windows', { h: 240, label: 'Three kinds of windows', pick: [['k', 'Kind', ['fixed, 10 minutes', 'sliding, 10 minutes', 'sessions']]], s: [['e', 'Chosen event at', 0, 59, 1, 31, x => clock(600 + x)], ['s', 'Step of the sliding window', 2, 10, 1, 2, x => x + ' min'], ['p', 'Longest pause in a session', 3, 15, 1, 8, x => x + ' min']],
  draw(v, g) {
    const X = m => 24 + m * 9.5, E = [...new Set([3, 7, 12, 14, 16, 27, 34, 41, 44, 57, v.e])].sort((a, b) => a - b); let W = [];
    if (v.k === 0) W = range(6).map(i => [i * 10, i * 10 + 10]); else if (v.k === 1) { for (let a = -10 + v.s; a < 60; a += 1) if (((a % v.s) + v.s) % v.s === 0) W.push([a, a + 10]); } else { E.forEach(t => { const l = W[W.length - 1]; if (l && t - l[1] <= v.p) l[1] = t; else W.push([t, t]); }); }
    const inW = ([a, b]) => v.k === 2 ? v.e >= a && v.e <= b : v.e >= a && v.e < b, n = W.filter(inW).length;
    g.px.line(24, 50, 594, 50, 'var(--axis)', 1.5); range(7).forEach(i => g.px.text(X(i * 10), 228, clock(600 + i * 10), 'middle', false, 11.5)); E.forEach(t => g.px.dot(X(t), 50, t === v.e ? 7 : 4.5, t === v.e ? K.ORANGE : K.BLUE)); g.px.text(X(v.e), 32, 'chosen', v.e > 55 ? 'end' : v.e < 4 ? 'start' : 'middle', true, 12);
    const rows = v.k === 1 ? Math.ceil(10 / v.s) : 1; W.forEach(([a, b], i) => { const y = 74 + (i % rows) * Math.min(26, 130 / rows), x0 = Math.max(24, X(a) - (v.k === 2 ? 6 : 0)), x1 = Math.min(598, X(b) + (v.k === 2 ? 6 : -2)); g.px.rect(x0, y, Math.max(4, x1 - x0), Math.min(20, 130 / rows - 5), inW([a, b]) ? K.ORANGE : K.MUTED, clock(600 + a) + ' to ' + clock(600 + b), inW([a, b]) ? 0.6 : 0.22); }); g.px.line(X(v.e), 58, X(v.e), 212, K.ORANGE, 1.4);
    return ['The chosen event is in ' + n + (n === 1 ? ' window' : ' windows'), v.k === 0 ? 'Fixed windows do not overlap. Borders at round times.' : v.k === 1 ? 'Length 10, step ' + v.s + ': the windows overlap, and each event is counted ' + (10 % v.s ? 'about ' : '') + fmt(10 / v.s, 1) + ' times.' : W.length + ' sessions. Move the event into a gap, and two sessions can melt into one.'];
  } });

const ARR = [5, 12, 9, 25, 31, 22, 44, 52, 38, 63, 70, 58, 85, 47, 96, 55, 100, 90, 130];
K.fig('s08_mark', { h: 268, label: 'Reports, windows and the watermark', s: [['n', 'Reports that have arrived', 0, 19, 1, 12], ['p', 'Patience', 0, 60, 5, 30, x => x + ' s']],
  draw(v, g) {
    const X = t => 60 + t * 3.6, Y = i => 34 + i * 10.6; let mx = -1e9, W = -1e9; const inT = [0, 0, 0], late = [0, 0, 0], L = [];
    ARR.slice(0, v.n).forEach((t, i) => { const w = Math.floor(t / 60), isL = (w + 1) * 60 <= W; L.push(isL); (isL ? late : inT)[w]++; mx = Math.max(mx, t); W = Math.max(W, mx - v.p); });
    range(3).forEach(w => { const a = X(w * 60), b = Math.min(604, X(w * 60 + 60)), c = (w + 1) * 60 <= W; if (w < 2 || b > a) { g.px.rect(a + 1, 26, b - a - 2, 210, c ? K.MUTED : K.BLUE, null, c ? 0.2 : 0.08); g.px.text((a + b) / 2, 18, '10:2' + w + (c ? ' closed' : ' open'), 'middle', true, 12); } });
    ARR.slice(0, v.n).forEach((t, i) => g.px.dot(X(t), Y(i), 4.5, L[i] ? RED : K.BLUE, 'report ' + (i + 1) + ', event time 10:2' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')));
    if (W >= 0) { g.px.line(X(W), 26, X(W), 240, K.ORANGE, 3); g.px.text(Math.max(100, X(W)), 256, 'watermark', 'middle', true, 12); } g.px.text(52, 40, 'first', 'end', false, 11.5); g.px.text(52, 230, 'last', 'end', false, 11.5); g.px.text(600, 256, 'event time', 'end', false, 12);
    return [W >= 60 ? '10:20 is closed with ' + inT[0] + ' reports' + (late[0] ? ', ' + late[0] + ' too late' : '') : '10:20 is still open, ' + inT[0] + ' reports so far', W >= 60 ? (late[0] ? 'Red reports belong to a window that had been closed before.' : 'Nothing was late so far.') : 'It closes when a report from 10:2' + Math.floor((60 + v.p) / 60) + ':' + String((60 + v.p) % 60).padStart(2, '0') + ' or later arrives.'];
  } });

K.fig('s08_late', { h: 190, label: 'Publishing and receiving corrections', pick: [['p', 'The program publishes', ['the new total', 'the difference', 'take back, send again']], ['r', 'The receiver', ['replaces the old value', 'adds']], ['d', 'The last message comes twice', ['no', 'yes']]], s: [['t', 'Moment', 1, 3, 1, 3, x => ['early', 'at the watermark', 'late correction'][x - 1]]],
  draw(v, g) {
    const T = [41, 58, 60]; let M = []; range(v.t).forEach(i => { const o = i ? T[i - 1] : 0; M.push(v.p === 0 ? [[T[i], String(T[i])]] : v.p === 1 ? [[T[i] - o, (i ? '+' : '') + (T[i] - o)]] : i ? [[-o, '−' + o], [T[i], '+' + T[i]]] : [[T[i], '+' + T[i]]]); }); if (v.d) M.push(M[M.length - 1]);
    let x = 0; M.flat().forEach(([n]) => { x = v.r ? x + n : n; }); const right = T[v.t - 1], ok = x === right;
    g.px.text(12, 24, 'Messages for the window 10:20', 'start', true); M.forEach((m, i) => { const X = 12 + i * 112; g.px.rect(X, 36, 102, 44, K.PURPLE, null, 0.25); g.px.text(X + 51, 63, m.map(a => a[1]).join(', '), 'middle', true, 15); g.px.text(X + 51, 98, v.d && i === M.length - 1 ? 'repeated' : ['early', 'on time', 'late'][i], 'middle', false, 12); });
    g.px.text(12, 136, 'The receiver shows', 'start', true); g.px.rect(170, 114, 90, 36, ok ? K.GREEN : RED, null, 0.4); g.px.text(215, 138, String(x), 'middle', true, 17); g.px.text(280, 138, 'right would be ' + right, 'start'); g.px.text(12, 178, 'All runners who really crossed in this minute: 60', 'start', false, 12);
    return [ok ? 'Right: ' + x : 'Wrong: ' + x + ' in place of ' + right, ok ? (v.p === 0 && v.r === 0 ? 'Total and replace: also a repeated message does no harm.' : v.d ? 'This time the repetition did no harm.' : 'Publisher and receiver agree. Try a repeated message.') : v.d && ((v.p === 1 && v.r) || (v.p === 2 && v.r)) ? 'Adding needs a protection against repetitions: a message ID.' : 'Publisher and receiver do not speak the same language.'];
  } });

K.fig('s08_state', { h: 250, label: 'The state grows with time', s: [['n', 'New keys per day', 0.5, 10, 0.5, 2, x => fmt(x, 1) + ' million'], ['b', 'Bytes per key', 50, 2000, 50, 400]], pick: [['l', 'Lifetime', ['never deleted', '90 days', '14 days', '3 days']]],
  draw(v, g) {
    const L = [1e9, 90, 14, 3][v.l], per = v.n * v.b / 1000, f = d => per * Math.min(d, L), top = Math.max(per * 365, 1) * 1.05, r = x => +x.toPrecision(2); g.axes({ x: [0, 365], y: [0, top], xt: [0, 90, 180, 270, 365], yt: [0, r(top / 2.1), r(top / 1.05)], xl: 'days since the start', yl: 'state in GB', pad: [56, 20, 22, 32] }); g.area(f, 0, 365, K.BLUE, 0.2); g.curve(f, K.BLUE, 3); g.curve(d => per * d, K.MUTED, 1.4, '5 5');
    return [fmt(f(365), 1) + ' GB after a year', v.l === 0 ? fmt(per, 2) + ' GB more every day. Nothing ever stops it.' : 'After ' + L + ' days, as much is forgotten as is added.'];
  } });

K.fig('s08_join', { h: 200, label: 'Which version of the table?', pick: [['r', 'Join with', ['the value when the report arrives', 'the value at the event time']]], s: [['e', 'Ana crosses at', 645, 675, 1, 658, x => clock(x)], ['d', 'Delay of the report', 0, 25, 1, 7, x => x + ' min']],
  draw(v, g) {
    const X = m => 20 + (m - 640) * 9.4, a = v.e + v.d, q = v.r ? v.e : a, red = q >= 660, truth = v.e >= 660; g.px.text(20, 24, 'Ana’s team in the table', 'start', true); g.px.rect(20, 34, X(660) - 20, 34, K.BLUE, null, 0.4); g.px.text((20 + X(660)) / 2, 56, 'Blue', 'middle', true); g.px.rect(X(660), 34, 598 - X(660), 34, RED, null, 0.4); g.px.text((X(660) + 598) / 2, 56, 'Red', 'middle', true); g.px.text(X(660), 86, '11:00', 'middle', false, 12);
    g.px.line(20, 140, 598, 140, 'var(--axis)', 1.5); g.px.dot(X(v.e), 140, 7, K.ORANGE, 'crossing'); g.px.text(X(v.e), 164, 'crosses ' + clock(v.e), v.e < 648 ? 'start' : 'middle', false, 12); g.px.dot(X(a), 140, 7, K.PURPLE, 'arrival'); if (v.d > 0) g.px.arrow(X(v.e) + 8, 140, X(a) - 8, 140, K.MUTED, 1.6); g.px.text(X(a), 186, 'report arrives ' + clock(a), a > 693 ? 'end' : 'middle', false, 12); g.px.line(X(q), 72, X(q), 130, v.r ? K.ORANGE : K.PURPLE, 2.4, '4 4');
    return ['Counted for team ' + (red ? 'Red' : 'Blue') + (red === truth ? '' : ', which is wrong'), v.r ? 'The delay does not matter. Tomorrow’s recalculation gives the same answer.' : red === truth ? 'Right this time. Make the delay longer or shorter, and it may change.' : 'At ' + clock(v.e) + ' she ran for ' + (truth ? 'Red' : 'Blue') + '. The network has decided the result.'];
  } });

K.flow('s08_photo', { w: 700, h: 230, label: 'Counting coins that move', nodes: { a: [130, 110, 'Shop A', 'service'], b: [570, 110, 'Shop B', 'service'] }, edges: ['a>b'], scenes: [
  { t: 'Everybody counts alone', steps: [
    { t: 'At the start', hot: ['a', 'b'], say: 'Each shop has 100 coins, 200 in total.', note: { a: 'has 100', b: 'has 100' } }, { t: 'A counts', hot: ['a'], say: 'A writes 100 into its book.', note: { a: 'has 100, book: 100' } },
    { t: 'Coins travel', go: 'a>b', msg: '5 coins', say: 'Life goes on. A sends 5 coins to B.', note: { a: 'has 95, book: 100', b: 'has 105' } }, { t: 'B counts a little later', hot: ['b'], bad: 1, say: 'B writes 105. Together 205. The 5 coins were counted twice.', note: { b: 'has 105, book: 105' } }] },
  { t: 'With markers', steps: [
    { t: 'Coins are on the road', go: 'b>a', msg: '7 coins', say: 'B has just sent 7 coins. They have not arrived yet.', note: { a: 'has 100', b: 'has 93' } }, { t: 'A makes its picture', hot: ['a'], say: 'A writes 100. The 7 coins are still travelling.', note: { a: 'book: 100' } },
    { t: 'A sends a marker', go: 'a>b', msg: 'marker', say: 'The marker says: everything before me belongs to the picture, everything after me does not.' }, { t: 'A goes on working', go: 'a>b', msg: '5 coins', say: 'These coins travel behind the marker.' },
    { t: 'The 7 coins arrive', go: 'b>a', msg: '7 coins', say: 'They come after A’s picture and before B’s marker. So they were on the road. A notes them.', note: { a: 'book: 100, road: 7' } }, { t: 'B gets the marker', go: 'b>a', msg: 'marker', say: 'B writes 93 at once, before it touches the 5 coins, and sends its own marker.', note: { b: 'book: 93' } },
    { t: 'The 5 coins reach B', hot: ['b'], say: 'They belong to the time after the picture. They are already counted in A’s 100.', note: { b: 'book: 93, has 98' } }, { t: 'The sum', hot: ['a', 'b'], say: '100 + 7 + 93 = 200. Right, and nobody had to stop.' }] }] });

K.seq('s08_sink', { w: 640, label: 'The output after a crash', actors: [['p', 'Stream program', 'worker'], ['o', 'Output', 'db']], scenes: [
  { t: 'Add a row', steps: [{ at: 'p', msg: 'checkpoint 7', say: 'State and positions are saved.' }, { from: 'p', to: 'o', msg: '10:20 → 58', say: 'A window closes. The result is written.' }, { at: 'p', msg: 'crash', k: 'crash', say: 'Before checkpoint 8.' }, { at: 'p', msg: 'back to checkpoint 7', say: 'The program computes the same window again.' }, { from: 'p', to: 'o', msg: '10:20 → 58', bad: 1, say: 'And writes it again. Now there are two rows.' }] },
  { t: 'Replace by key', steps: [{ at: 'p', msg: 'checkpoint 7', say: 'The same beginning.' }, { from: 'p', to: 'o', msg: 'set (10:20) = 58', say: 'The window is the key.' }, { at: 'p', msg: 'crash', k: 'crash', say: 'The same crash.' }, { at: 'p', msg: 'back to checkpoint 7', say: 'The window is computed again, with the same result.' }, { from: 'p', to: 'o', msg: 'set (10:20) = 58', say: 'The same row gets the same value. Nobody notices.' }] },
  { t: 'Bound to the checkpoint', steps: [{ at: 'p', msg: 'checkpoint 7, new transaction', say: 'With each checkpoint, a new transaction begins.' }, { from: 'p', to: 'o', msg: '10:20 → 58 (open)', say: 'Written, but invisible for careful readers.' }, { at: 'p', msg: 'crash', k: 'crash', say: 'The transaction is never committed.' }, { from: 'p', to: 'o', msg: 'abort the open one', say: 'After the restart, it is declared void.' }, { from: 'p', to: 'o', msg: '10:20 → 58 (open)', say: 'The window is computed again.' }, { at: 'p', msg: 'checkpoint 8 complete', say: 'State and positions are safe.' }, { from: 'p', to: 'o', msg: 'commit', say: 'Only now does the result become visible. Exactly once, and later.' }] }] });

K.decide('s08_batch', { start: 'who', at: {
  who: { q: 'Who acts on the result?', o: [['A program, at once', 'one'], ['A person who watches a screen', 'age'], ['Nobody before tomorrow', 'batch']] },
  one: { q: 'What does the decision need?', o: [['Only this one event', 'reader'], ['Several events together (counts, pairs, pauses)', 'stream']] },
  age: { q: 'How old may the number be before a decision gets worse?', o: [['Some minutes', 'micro'], ['Some seconds', 'stream']] },
  reader: { a: 'A simple reader on the log', why: 'No windows, no state, no engine. A small program with an inbox is enough. If somebody is waiting for the answer, do it in the request.' },
  stream: { a: 'A stream program with state', why: 'It needs memory, timers, checkpoints and a plan for late events. Here the effort is worth it.' },
  micro: { a: 'A small batch every few minutes', why: 'It reads what is new since its last bookmark and replaces rows by key. Easy to repeat, easy to test.' },
  batch: { a: 'A nightly job over complete data', why: 'Exact, cheap, repeatable. Keep the raw events, so that you can always compute again.' } } });

K.anim('s08_min', { h: 230, every: 350, label: 'The common watermark is the smallest', pick: [['m', 'Mat 4', ['sends normally', 'falls silent at 11:10', 'silent, but declared idle after 5 minutes']]],
  start: () => ({ t: 0, w: [0, 0, 0, 0], last: 0, c: 0 }), tick(s, v) { if (s.t >= 50) return; s.t++; s.w = s.w.map((w, i) => { if (i === 3 && v.m && s.t > 10) return w; return Math.max(w, s.t - 1 - [0, 1, 2, 1][i] - hash('w' + i + s.t) % 2); }); if (!v.m || s.t <= 10) s.last = s.t; const idle = v.m === 2 && s.t - s.last > 5; s.c = Math.max(s.c, Math.min(...s.w.slice(0, idle ? 3 : 4))); s.idle = idle; },
  draw(v, g, s) {
    const X = m => 90 + m * 10; range(6).forEach(i => { g.px.line(X(i * 10), 16, X(i * 10), 178, 'var(--gl)'); g.px.text(X(i * 10), 196, clock(660 + i * 10), 'middle', false, 12); }); s.w.forEach((w, i) => { const y = 22 + i * 38; g.px.text(12, y + 18, 'Mat ' + (i + 1), 'start', true); g.px.rect(X(0), y, Math.max(2, w * 10), 26, i === 3 && s.idle ? K.MUTED : K.BLUE, null, 0.4); if (i === 3 && s.idle) g.px.text(X(w) + 8, y + 18, 'idle, does not count', 'start', false, 12); });
    g.px.line(X(s.t), 16, X(s.t), 178, K.MUTED, 2, '4 4'); g.px.line(X(s.c), 16, X(s.c), 178, K.ORANGE, 3); g.px.text(12, 220, 'orange: common watermark, dashed: the clock', 'start', false, 12);
    return ['Watermark ' + clock(660 + s.c) + ', ' + (s.t - s.c) + ' minutes behind the clock', v.m === 0 ? 'The slowest mat decides, and all are quick.' : v.m === 1 ? (s.t > 14 ? 'Three mats work perfectly, and no window closes any more.' : 'Let it run past 11:10.') : s.idle ? 'Mat 4 no longer counts. If it speaks again, its old reports may be too late.' : 'Let it run past 11:15.'];
  } });
}
