{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i), two = x => String(x).padStart(2, '0');

/* ===== Unit 6 ===== */
K.fig('s08_cron', { label: 'The next runs of a rule', pick: [['r', 'Rule', ['0 6 * * *', '*/15 8-17 * * 1-5', '30 22 1 * *', '0 9 13 * 5']]], s: [['d', 'We look from this day of May 2027 on', 1, 28, 1, 3]],
  draw(v, g) {
    const ok = [(m, h) => m === 0 && h === 6, (m, h, d, w) => m % 15 === 0 && h >= 8 && h <= 17 && w >= 1 && w <= 5, (m, h, d) => m === 30 && h === 22 && d === 1, (m, h, d, w) => m === 0 && h === 9 && (d === 13 || w === 5)][v.r];
    const out = []; let t = Date.UTC(2027, 4, v.d, 0, 0); for (let i = 0; i < 270000 && out.length < 6; i++, t += 60000) { const x = new Date(t); if (ok(x.getUTCMinutes(), x.getUTCHours(), x.getUTCDate(), x.getUTCDay())) out.push([['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][x.getUTCDay()], x.getUTCDate() + ' ' + ['May', 'June', 'July', 'August', 'September', 'October', 'November'][x.getUTCMonth() - 4], two(x.getUTCHours()) + ':' + two(x.getUTCMinutes())]); }
    g.table(['Weekday', 'Date', 'Time'], out);
    return [['Every day at 6:00', 'Monday to Friday, every 15 minutes, 8:00 to 17:45', 'On the first of each month at 22:30', 'On every 13th AND on every Friday at 9:00'][v.r], v.r === 3 ? 'Not only on Friday the 13th! If both the day of the month and the weekday are given, classic cron starts when ONE of them fits.' : 'All fields must fit the clock.'];
  } });

K.fig('s08_due', { h: 170, label: 'From due to running', pick: [['a', 'The planner looks', ['for what is due now', 'one minute ahead']]], s: [['p', 'Pause between two looks', 1, 60, 1, 30, x => x + ' s'], ['q', 'Waiting in the queue', 0, 30, 1, 3, x => x + ' s'], ['c', 'Starting a container', 0, 60, 1, 20, x => x + ' s']],
  draw(v, g) {
    const parts = [[v.p / 2, K.BLUE, 'found'], [v.q, K.PURPLE, 'queue'], [v.c, K.ORANGE, 'start']], sum = v.q + v.c, late = v.a ? Math.max(0, sum + v.p / 2 - 60) : v.p / 2 + sum, X = s => 150 + (s + (v.a ? 0 : 60)) * 3.6 - (v.a ? 0 : 0); const due = X(v.a ? 60 : 0); let x = v.a ? due - 216 : due;
    g.px.text(20, 24, v.a ? 'The way begins before the run is due' : 'The way begins when the run is due', 'start', true); const x0 = v.a ? 150 : 150; const D = v.a ? x0 + 60 * 3.2 : x0; let p = x0; parts.forEach(([w, c, t]) => { const W = w * 3.2; g.px.rect(p, 50, W, 38, c, null, 0.55); if (W > 44) g.px.text(p + W / 2, 74, t, 'middle', true, 12.5); p += W; });
    g.px.line(D, 36, D, 112, RED, 3); g.px.text(D, 130, 'due: 6:00:00', 'middle', true, 12); g.px.dot(Math.max(p, D), 69, 7, 'var(--ink)', 'running'); g.px.text(Math.max(p, D) + 12, 104, 'runs', 'start', false, 12); g.px.text(20, 74, 'average run', 'start', false, 12);
    const m = Math.max(...parts.map(a => a[0])), w = parts.find(a => a[0] === m)[2];
    return ['Late by ' + fmt(late, 1) + ' s on average', v.a ? (late ? 'More than a minute of preparation is needed. Look further ahead.' : 'Everything is prepared before the time comes. A warm worker waits for the second.') : 'The largest part: ' + { found: 'the pause between two looks (on average half of it)', queue: 'the queue', start: 'the start of the container' }[w] + '.'];
  } });

K.fig('s08_dst', { h: 200, label: 'Local time and real time in Berlin', pick: [['d', 'Day', ['28 March 2027 (spring)', '31 October 2027 (autumn)', 'a normal summer day']]], s: [['t', 'Planned local time', 0, 9, 1, 5, x => two(Math.floor(x / 2)) + ':' + (x % 2 ? '30' : '00')]],
  draw(v, g) {
    const H = [[[23, 0], [0, 1], [1, 3], [2, 4], [3, 5]], [[22, 0], [23, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5]], [[22, 0], [23, 1], [0, 2], [1, 3], [2, 4], [3, 5]]][v.d], W = 540 / H.length, h = Math.floor(v.t / 2), half = v.t % 2; let n = 0;
    g.px.text(12, 50, 'UTC', 'start', true); g.px.text(12, 104, 'Berlin', 'start', true); H.forEach(([u, l], i) => { const x = 66 + i * W; g.px.rect(x, 30, W - 3, 34, K.SOFT, null, 0.3); g.px.text(x + W / 2, 52, two(u) + ':00', 'middle', false, 12.5); const twice = H.filter(a => a[1] === l).length > 1; g.px.rect(x, 82, W - 3, 34, twice ? K.PURPLE : K.BLUE, null, twice ? 0.4 : 0.25); g.px.text(x + W / 2, 104, two(l) + ':00', 'middle', true, 12.5); if (l === h) { const X = x + W * (half ? 0.5 : 0) + 3; n++; g.px.line(X, 122, X, 142, K.ORANGE, 3); g.px.dot(X, 150, 7, K.ORANGE, 'moment'); } });
    g.px.text(12, 156, 'Moments', 'start', true); g.px.text(66, 190, n ? 'orange: when Berlin shows the planned time' : 'no moment: Berlin never shows this time today', 'start', n === 0, 12.5);
    const T = two(h) + ':' + (half ? '30' : '00'); return [T + (n === 0 ? ' does not exist on this day' : n === 1 ? ' exists once' : ' exists twice, one hour apart'), n === 0 ? 'At 2:00 the clock jumps to 3:00. Run at the first moment after the gap, or skip. Decide it.' : n === 2 ? 'At 3:00 the clock goes back to 2:00. Run at the first of the two.' : 'Berlin is ' + ((h - H.find(a => a[1] === h)[0] + 24) % 24) + (((h - H.find(a => a[1] === h)[0] + 24) % 24) === 1 ? ' hour' : ' hours') + ' ahead of UTC at this moment.'];
  } });

K.fig('s08_missed', { h: 200, label: 'What happens to missed runs', pick: [['p', 'Policy', ['skip', 'once', 'all']], ['j', 'The rule is', ['water the garden, every hour', 'report for each hour']]], s: [['d', 'Scheduler down from 1:50 for', 1, 10, 1, 6, x => x + ' h']],
  draw(v, g) {
    const X = h => 40 + h * 36, back = 1.83 + v.d; g.px.rect(X(1.83), 30, X(back) - X(1.83), 60, RED, null, 0.13); g.px.text((X(1.83) + X(back)) / 2, 22, 'down', 'middle', true, 12); g.px.line(X(0), 60, X(15.5), 60, 'var(--axis)', 1.5); let miss = 0;
    range(16).forEach(h => { const m = h >= 2 && h < back; if (m) miss++; g.px.dot(X(h), 60, 6, m ? RED : K.BLUE, h + ':00' + (m ? ' missed' : ' ran')); if (h % 2 === 0) g.px.text(X(h), 112, h + ':00', 'middle', false, 11.5); });
    const k = [0, 1, miss][v.p]; range(k).forEach(i => g.px.dot(X(back) + 4 + (i % 6) * 13, 138 + Math.floor(i / 6) * 15, 5.5, K.ORANGE, 'made up')); g.px.text(X(back) - 8, 142, 'made up on return:', 'end', false, 12); if (!k) g.px.text(X(back) + 4, 142, 'none', 'start', true, 12); g.px.text(40, 190, 'blue: ran on time, red: missed, orange: made up', 'start', false, 12);
    const good = v.j === 0 ? v.p === 1 || v.p === 0 : v.p === 2; return [miss + ' missed, ' + k + ' made up', v.j === 0 ? (v.p === 2 ? miss + ' waterings one after the other: the garden drowns.' : v.p === 1 ? 'One watering now. That is what a person would do.' : 'The garden waits for the next full hour. In most weather that is fine.') : good ? 'Every hour gets its report, each with its own planned time as input.' : v.p === 1 ? 'One report is written, ' + (miss - 1) + ' are missing for ever.' : 'All ' + miss + ' reports are missing for ever.'];
  } });

K.fig('s08_midnight', { h: 230, label: 'Runs per minute around midnight', s: [['w', 'Spread over', 0, 40, 1, 0, x => x ? x + ' min' : 'nothing (all in 10 s)']],
  draw(v, g) {
    const rate = v.w ? 500000 / (v.w * 60) : 50000, per = v.w ? 500000 / v.w : 500000, Y = n => 180 - n / 500000 * 150; range(50).forEach(i => { const m = i - 6, n = 3000 + (v.w ? (m >= 0 && m < v.w ? per : 0) : m === 0 ? per : 0); g.px.rect(30 + i * 11.4, Y(n), 9.4, 180 - Y(n), n > 3000 ? K.ORANGE : K.BLUE, m + ' min: ' + fmt(n, 0) + ' runs', 0.55); if (m % 10 === 0) g.px.text(34 + i * 11.4, 200, m < 0 ? '' : '0:' + two(m), 'middle', false, 12); });
    g.px.line(26, 180, 604, 180, 'var(--axis)', 1.5); g.px.text(v.w > 25 ? 34 : 604, 26, fmt(per + 3000, 0) + ' runs in the fullest minute', v.w > 25 ? 'start' : 'end', true, 12.5);
    return [fmt(rate, 0) + ' starts per second, ' + fmt(rate * 2, 0) + ' workers', v.w ? 'Each rule has a fixed shift between 0 and ' + v.w + ' minutes, computed from its ID.' : 'For ten seconds you need a hundred thousand workers. For the rest of the day, nearly none.'];
  } });

K.anim('s08_wheel', { h: 270, every: 700, label: 'Two rings of eight slots', start: () => ({ t: 0, T: [3, 5, 13, 22, 30, 41, 57].map(d => ({ d, s: 'wait' })), msg: '' }), tick(s) { if (s.t >= 63) return; s.t++; s.msg = ''; if (s.t % 8 === 0) { const m = s.T.filter(x => x.s === 'wait' && Math.floor(x.d / 8) === s.t / 8); if (m.length) s.msg = 'The outer hand moves: timer ' + m.map(x => x.d).join(', ') + ' falls into the inner ring.'; } s.T.forEach(x => { if (x.d === s.t) { x.s = 'rang'; s.msg = 'Timer ' + x.d + ' rings, exactly at step ' + s.t + '.'; } }); },
  draw(v, g, s) {
    const cx = 165, cy = 135, ring = (r, n, hand, name) => range(n).forEach(i => { const a = (i / n) * 2 * Math.PI - Math.PI / 2, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), inn = r < 80, T = s.T.filter(q => q.s === 'wait' && (inn ? Math.floor(q.d / 8) === Math.floor(s.t / 8) && q.d % 8 === i : Math.floor(q.d / 8) > Math.floor(s.t / 8) && Math.floor(q.d / 8) % 8 === i)), on = i === hand; g.px.rect(x - 17, y - 12, 34, 24, on ? K.ORANGE : inn ? K.BLUE : K.PURPLE, name + ' slot ' + i, on ? 0.5 : 0.16); g.px.text(x, y + 5, T.length ? T.map(q => q.d).join(' ') : '·', 'middle', T.length > 0, 13); });
    ring(64, 8, s.t % 8, 'inner'); ring(114, 8, Math.floor(s.t / 8) % 8, 'outer'); g.px.text(cx, cy + 5, String(s.t), 'middle', true, 17);
    g.px.text(330, 40, 'Timers (step at which they ring)', 'start', true, 13); s.T.forEach((x, i) => { const inn = Math.floor(x.d / 8) === Math.floor(s.t / 8); g.px.text(330, 66 + i * 22, x.d + ':  ' + (x.s === 'rang' ? 'rang' : inn ? 'inner ring, slot ' + x.d % 8 : 'outer ring, slot ' + Math.floor(x.d / 8)), 'start', x.s !== 'rang' && inn, 12.5); }); g.px.text(330, 240, 'inner: 1 step per slot, outer: 8 steps per slot', 'start', false, 12);
    return ['Step ' + s.t, s.msg || 'The program looks at one slot per step. It never compares two timers.'];
  } });

K.seq('s08_fire', { w: 700, label: 'Two planners and one rule', actors: [['a', 'Planner 1', 'worker'], ['d', 'Database', 'db'], ['b', 'Planner 2', 'worker']], scenes: [
  { t: 'No protection', steps: [{ from: 'a', to: 'd', msg: 'what is due?', say: 'Six o’clock.' }, { from: 'b', to: 'd', msg: 'what is due?', say: 'The second planner asks at the same time.' }, { from: 'd', to: 'a', msg: 'garden 88', k: 'reply', say: 'Both get the same answer.' }, { from: 'd', to: 'b', msg: 'garden 88', k: 'reply', say: 'Nobody knows of the other.' }, { from: 'a', to: 'd', msg: 'new run: 88', say: 'One run …' }, { from: 'b', to: 'd', msg: 'new run: 88', bad: 1, say: '… and another one. The garden is watered twice.' }] },
  { t: 'A leader that freezes', steps: [{ at: 'a', msg: 'leader, lease 10 s', say: 'Only planner 1 may plan.' }, { from: 'a', to: 'd', msg: 'what is due?', say: 'It finds garden 88.' }, { at: 'a', msg: 'freezes for 15 s', k: 'crash', say: 'The machine stands still. The lease ends.' }, { at: 'b', msg: 'leader now', say: 'Planner 2 takes over, correctly.' }, { from: 'b', to: 'd', msg: 'new run: 88', say: 'It creates the run.' }, { from: 'a', to: 'd', msg: 'new run: 88', bad: 1, say: 'Planner 1 wakes up and finishes its sentence. Two runs, in spite of the election.' }] },
  { t: 'The unique name', steps: [{ from: 'a', to: 'd', msg: 'what is due?', say: 'No election. Both may plan.' }, { from: 'b', to: 'd', msg: 'what is due?', say: 'Both find garden 88.' }, { from: 'a', to: 'd', msg: 'run (88, 6:00)', say: 'The name consists of the rule and the planned time.' }, { from: 'b', to: 'd', msg: 'run (88, 6:00)', say: 'Planner 2 sends the same name.' }, { from: 'd', to: 'b', msg: 'exists already', k: 'reply', say: 'The primary key refuses the second one. One watering, whatever the planners believe.' }] }] });

K.flow('s08_dag', { w: 760, h: 330, label: 'The steps of an episode', nodes: { c: [80, 165, 'Check', 'service', '4 min'], u: [250, 60, 'Cut', 'service', '20 min'], t: [250, 165, 'Transcript', 'service', '30 min'], o: [250, 270, 'Cover', 'service', '8 min'], m: [450, 60, 'Mix', 'service', '12 min'], r: [450, 165, '4 translations', 'service', '25 min each'], p: [670, 165, 'Publish', 'service', '3 min'] }, edges: ['c>u', 'c>t', 'c>o', 'u>m', 't>r', 'm>p', 'r>p', 'o>p'], scenes: [
  { t: 'One episode', steps: [
    { t: 'Only one step is ready', hot: ['c'], say: '“Check” has no needs. All others wait.', note: { p: 'open needs: 6' } }, { t: 'Three at once', hot: ['u', 't', 'o'], say: 'Check is done. Now three steps can run side by side.', note: { c: 'done' } },
    { t: 'The cover is quick', hot: ['u', 't'], say: 'The cover is done and lowers the counter of “publish”.', note: { o: 'done', p: 'open needs: 5' } }, { t: 'Mix', hot: ['m', 't'], say: 'The cut is done, so the mix can start. The transcript is still running.', note: { u: 'done' } },
    { t: 'Translations', hot: ['r', 'm'], say: 'The transcript is done, and four translations start.', note: { t: 'done' } }, { t: 'Almost', hot: ['r'], say: 'The mix is done.', note: { m: 'done', p: 'open needs: 4' } }, { t: 'Publish', hot: ['p'], say: 'The last translation lowers the counter to zero and starts “publish”.', note: { r: 'done', p: 'open needs: 0' } }] }] });

K.seq('s08_fanin', { w: 700, label: 'Who starts the last step?', actors: [['m', 'Mix', 'worker'], ['d', 'Database', 'db'], ['c', 'Cover', 'worker']], scenes: [
  { t: 'First ask, then mark', steps: [{ from: 'm', to: 'd', msg: 'is the cover done?', say: 'The mix is finished and looks around.' }, { from: 'c', to: 'd', msg: 'is the mix done?', say: 'The cover is finished at the same moment.' }, { from: 'd', to: 'm', msg: 'not yet', k: 'reply', say: 'Nobody has marked anything yet.' }, { from: 'd', to: 'c', msg: 'not yet', k: 'reply', say: 'The same answer.' }, { from: 'm', to: 'd', msg: 'mix: done', say: 'Both write their mark and go home.' }, { from: 'c', to: 'd', msg: 'cover: done', bad: 1, say: 'Everything is done, and nobody starts “publish”. The episode waits for ever.' }] },
  { t: 'First mark, then ask', steps: [{ from: 'm', to: 'd', msg: 'mix: done', say: 'Now the other way round.' }, { from: 'c', to: 'd', msg: 'cover: done', say: 'Both marks are written.' }, { from: 'm', to: 'd', msg: 'all done?', say: 'Then both ask.' }, { from: 'c', to: 'd', msg: 'all done?', say: 'At nearly the same time.' }, { from: 'd', to: 'm', msg: 'yes → publish', k: 'reply', say: 'The mix starts “publish”.' }, { from: 'd', to: 'c', msg: 'yes → publish', k: 'reply', bad: 1, say: 'The cover starts it as well. Two episodes.' }] },
  { t: 'Lower and read in one action', steps: [{ from: 'm', to: 'd', msg: 'lower the counter', say: 'One statement: subtract 1 and return the result.' }, { from: 'c', to: 'd', msg: 'lower the counter', say: 'The row lock lets the second one wait for a moment.' }, { from: 'd', to: 'm', msg: '1 left', k: 'reply', say: 'Not zero: the mix goes home.' }, { from: 'd', to: 'c', msg: '0 left', k: 'reply', say: 'Zero: the cover starts “publish”. Exactly one of them can see the zero.' }] }] });

const plan = (P, tr) => { const T = { check: [4, []], cut: [20, ['check']], transcript: [tr, ['check']], cover: [8, ['check']], mix: [12, ['cut']] }; ['it', 'fr', 'el', 'pl'].forEach(x => { T[x] = [25, ['transcript']]; }); T.publish = [3, ['mix', 'cover', 'it', 'fr', 'el', 'pl']]; const N = Object.keys(T), rank = k => T[k][0] + Math.max(0, ...N.filter(j => T[j][1].includes(k)).map(rank)), R = {}; N.forEach(k => { R[k] = rank(k); });
  const end = {}, w = Array(P).fill(0), out = []; let left = N.slice(), t = 0; while (left.length) { const rd = left.filter(k => T[k][1].every(d => end[d] != null && end[d] <= t)).sort((a, b) => R[b] - R[a]); for (const k of rd) { const i = w.findIndex(x => x <= t); if (i < 0) break; w[i] = end[k] = t + T[k][0]; out.push([k, i, t, end[k]]); left = left.filter(x => x !== k); } t = Math.min(...Object.values(end).filter(x => x > t), Infinity); if (t === Infinity) break; }
  const chain = new Set(); let k = 'check'; while (k) { chain.add(k); const nx = N.filter(j => T[j][1].includes(k)); k = nx.sort((a, b) => R[b] - R[a])[0]; } return { out, end: end.publish, sum: N.reduce((a, x) => a + T[x][0], 0), cp: R.check, chain }; };
K.fig('s08_path', { h: 270, label: 'A plan for the workers', s: [['p', 'Workers', 1, 7, 1, 2], ['t', 'Transcript takes', 10, 40, 5, 30, x => x + ' min']],
  draw(v, g) {
    const q = plan(v.p, v.t), X = m => 34 + m * 550 / 190, H = 30; range(v.p).forEach(i => g.px.text(8, 34 + i * H, 'W' + (i + 1), 'start', true, 12)); q.out.forEach(([k, i, a, b]) => { const c = q.chain.has(k); g.px.rect(X(a), 16 + i * H, X(b) - X(a) - 1.5, 25, c ? K.ORANGE : K.BLUE, k + ': ' + a + ' to ' + b + ' min', c ? 0.6 : 0.3); const s = k === 'transcript' ? (v.t > 20 ? 'transcript' : 'text') : k === 'publish' || k === 'check' ? '' : k; if (s && (b - a) * 2.9 > s.length * 6.4) g.px.text((X(a) + X(b)) / 2, 33 + i * H, s, 'middle', c, 11.5); });
    range(10).forEach(i => g.px.text(X(i * 20), 246, i * 20 + (i ? '' : ' min'), i ? 'middle' : 'start', false, 11.5)); g.px.line(X(q.cp), 10, X(q.cp), 232, K.ORANGE, 2, '5 5'); g.px.text(34, 264, 'orange: the longest chain, ' + q.cp + ' min. No plan can be left of the dashed line.', 'start', false, 12);
    return [q.end + ' minutes with ' + v.p + (v.p === 1 ? ' worker' : ' workers'), 'Limits: sum ÷ workers = ' + fmt(q.sum / v.p, 1) + ', longest chain = ' + q.cp + '. ' + (q.end === q.cp ? 'The chain is the limit. More workers change nothing.' : 'Promise of the simple rule: at most ' + fmt(q.sum / v.p + q.cp * (1 - 1 / v.p), 1) + '.')];
  } });

K.fig('s08_again', { h: 220, label: 'Rows per day after repetitions', pick: [['m', 'The step', ['adds rows to a table', 'deletes the day, then writes it', 'writes beside it, then switches']]], s: [['n', 'The run of 14 May was started', 1, 4, 1, 2, x => x + (x === 1 ? ' time' : ' times')], ['c', 'The last run', 0, 1, 1, 0, x => x ? 'dies in the middle' : 'finishes']],
  draw(v, g) {
    const full = v.n - v.c, y14 = v.m === 0 ? full * 100 + v.c * 50 : v.m === 1 ? (v.c ? 50 : 100) : full > 0 ? 100 : 0; const Y = n => 170 - n * 0.36; [['12 May', 100], ['13 May', 100], ['14 May', y14], ['15 May', 100]].forEach(([d, n], i) => { const x = 90 + i * 130; g.px.rect(x, Y(n), 84, 170 - Y(n), i === 2 ? (n === 100 ? K.GREEN : RED) : K.BLUE, null, i === 2 ? 0.55 : 0.3); g.px.text(x + 42, 190, d, 'middle', i === 2, 12.5); g.px.text(x + 42, Y(n) - 7, n + '%', 'middle', true, 12.5); }); g.px.line(70, 170, 600, 170, 'var(--axis)', 1.5); g.px.text(12, 212, '100% = the rows that the day really has', 'start', false, 12);
    return ['14 May has ' + y14 + '% of its rows', y14 === 100 ? (v.m === 0 ? 'Right, as long as nothing is ever repeated and nothing dies.' : v.m === 1 ? 'Right at the end. But readers saw an empty day in between.' : v.c ? 'The dead run left only a hidden half version. Readers still see the last complete one.' : 'Repeat it as often as you like.') : v.m === 0 ? 'Repeating adds. Every report on this day is wrong.' : v.m === 1 ? 'The old version is gone, and the new one is half finished.' : 'The first run died, so there is nothing yet, and nothing wrong either.'];
  } });

K.flow('s08_saga', { w: 740, h: 372, label: 'A chain that can be taken back', nodes: { l: [130, 120, 'Leader', 'service'], s: [130, 270, 'State of order 7', 'db'], a: [580, 50, 'Room', 'service'], b: [580, 140, 'Payment', 'service'], c: [580, 230, 'Guest', 'service'], d: [580, 315, 'Invitations', 'service'] }, edges: ['l>s', 'l>a', 'l>b', 'l>c', 'l>d'], scenes: [
  { t: 'A good run', steps: [
    { t: 'Room', go: 'l>a', msg: 'reserve, 15 min', say: 'First what is easy to take back.', note: { s: 'room: done', a: 'reserved' } }, { t: 'Payment', go: 'l>b', msg: 'hold 240', say: 'The money is held, not yet collected.', note: { s: 'payment: held', b: 'held' } },
    { t: 'Guest', go: 'l>c', msg: 'book', say: 'The guest says yes.', note: { s: 'guest: done', c: 'booked' } }, { t: 'Point of no return', go: 'l>b', msg: 'collect', say: 'Now the money is collected. From here on, only forward.', note: { s: 'decided', b: 'collected' } }, { t: 'Invitations', go: 'l>d', msg: 'send', say: 'This step is repeated until it works.', note: { s: 'finished', d: 'sent' } }] },
  { t: 'The guest says no', steps: [
    { t: 'So far', say: 'Room and payment are done.', note: { s: 'payment: held', a: 'reserved', b: 'held' } }, { t: 'Guest', go: 'l>c', msg: 'book', bad: 1, say: 'The guest is ill.', note: { s: 'taking back', c: 'no' } }, { t: 'Release the money', go: 'l>b', msg: 'release', say: 'Backwards, the last step first.', note: { b: 'released' } }, { t: 'Release the room', go: 'l>a', msg: 'cancel', say: 'The room is free again.', note: { a: 'free', s: 'taken back' } }] },
  { t: 'Crash while taking back', steps: [
    { t: 'Release the money', go: 'l>b', msg: 'release', say: 'The guest said no, and the leader has begun to take back.', note: { s: 'taking back: payment', a: 'reserved', b: 'released', c: 'no' } }, { t: 'The leader dies', down: 'l', bad: 1, say: 'It has not written down the answer of the payment service.' }, { t: 'A new leader reads the row', up: 'l', go: 's>l', msg: 'where are we?', say: 'It finds “taking back: payment”.' },
    { t: 'Release again', go: 'l>b', msg: 'release (order 7)', say: 'The same name. The payment service answers “already released”.' }, { t: 'Release the room', go: 'l>a', msg: 'cancel', say: 'And on it goes. If nobody had come back, the reservation would have ended by itself after 15 minutes.', note: { a: 'free', s: 'taken back' } }] }] });

K.trace('s08_durable', { code: `
def adopt(cat, person):
    call(check_home, person)
    sleep(days=14)
    answer = call(ask, person)
    if answer == "yes":
        call(sign, cat, person)`, scenes: [
  { t: 'The machine dies', steps: [
    { line: 1, vars: { day: '1', history: 'start', 'real calls': '–' }, say: 'The workflow starts. Its input is the first entry of the history.' }, { line: 2, vars: { history: '1: home ok', 'real calls': 'check_home' }, say: 'A real call. The result is stored.' }, { line: 3, vars: { history: '1: home ok, timer' }, say: 'A timer is stored in the service. The program leaves the memory. Nobody sleeps.' },
    { line: 4, vars: { day: '15', history: '1, timer, 2: “yes”', 'real calls': 'check_home, ask' }, say: 'After 14 days it goes on and asks. The answer is stored.' }, { line: 5, vars: { machine: 'dies here' }, say: 'The machine dies. The variable “answer” is gone.' }, { line: 1, vars: { machine: 'a new one' }, say: 'Another machine starts the function from the top, with the history in its hand.' },
    { line: 2, vars: { 'now': 'from the history' }, say: 'check_home is not called. The history has its result.' }, { line: 3, vars: { 'now': 'from the history' }, say: 'The 14 days are already over. No waiting.' }, { line: 4, vars: { 'now': 'from the history', answer: 'yes' }, say: 'The variable is back, without having been saved.' }, { line: 6, vars: { 'now': 'real', 'real calls': 'check_home, ask, sign' }, say: 'The first step without a result: from here on the program is real again.' }] },
  { t: 'The code has changed', code: `
def adopt(cat, person):
    call(check_address, person)   # new
    call(check_home, person)
    sleep(days=14)
    answer = call(ask, person)`, steps: [
    { line: 1, vars: { history: '1: check_home ok, timer', version: 'new code' }, say: 'A workflow that began last week meets the new code.' }, { line: 2, vars: { 'the code asks for': 'check_address', 'the history says': 'check_home' }, say: 'The first step does not fit.' }, { line: 2, vars: { result: 'stopped' }, say: 'The engine stops the workflow. Better a loud stop than the answer of one step given to another.' }] }] });

K.decide('s08_flowtool', { start: 'n', at: {
  n: { q: 'How many steps does the process have?', o: [['One', 'when'], ['Several that depend on each other', 'slice']] },
  when: { q: 'What starts it?', o: [['The clock', 'sched'], ['An event or a request', 'queue']] },
  slice: { q: 'Is it the same graph for every slice of time or data (day, hour, file)?', o: [['Yes', 'dag'], ['No, one process per customer, order, cat …', 'wait']] },
  wait: { q: 'Does it wait for people or days, or must it be taken back when something fails?', o: [['Yes', 'many'], ['No, it is over in seconds or minutes', 'chain']] },
  many: { q: 'How many states and branches?', o: [['A handful', 'table'], ['Many, with loops or parallel branches', 'durable']] },
  sched: { a: 'A scheduler with a table of rules and runs', why: 'Unique name (rule, planned time), a policy for missed runs, a fixed shift. The work itself goes into a queue.' },
  queue: { a: 'A job queue', why: 'Lease, limited tries, dead letters. Nothing more is needed.' },
  dag: { a: 'A DAG scheduler', why: 'One run per slice, repetition of single steps, backfill over months.' },
  chain: { a: 'A chain of jobs', why: 'Each job creates the next one in the same transaction in which it finishes. With a common ID, so that you can find the chain again.' },
  table: { a: 'A state table with a sweeper', why: 'A row per process, conditional updates, a time for the next action. Everybody can read it with SQL.' },
  durable: { a: 'Durable execution', why: 'Normal code with a memory. Learn its rules (deterministic, versions, size of the history) before the first long process starts.' } } });
}
