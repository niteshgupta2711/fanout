{
const { fmt, big, hash } = K;
const range = n => Array.from({ length: n }, (_, i) => i);

/* ===== Unit 5 ===== */
K.fig('s04_zipf', { h: 240, label: 'Load of each shard with Zipf popularity', s: [['n', 'Shards', 4, 100, 1, 10], ['z', 'How uneven the popularity is', 0, 1.2, 0.1, 1, x => fmt(x, 1)]],
  draw(v, g) {
    const M = 10000, w = range(M).map(i => 1 / (i + 1) ** v.z), T = w.reduce((a, b) => a + b, 0), hot = 1e5 * w[0] / T, L = Array(v.n).fill(0), C = Array(v.n).fill(0);
    w.forEach((x, i) => { const s = i === 0 ? 0 : hash('match' + i, 12) % v.n; L[s] += 1e5 * x / T; C[s]++; });
    const mx = Math.max(...L), avg = 1e5 / v.n, top = mx / 1000 * 1.15, step = [1, 2, 5, 10, 20, 50].find(s => v.n / s <= 10), kt = 10 ** Math.floor(Math.log10(top)), yt = range(10).map(i => i * kt).filter(y => y < top);
    g.axes({ x: [0, v.n + 1], y: [0, top], xt: range(v.n).map(i => i + 1).filter(i => i === 1 || i % step === 0), yt: yt.length > 5 ? yt.filter((_, i) => i % 2 === 0) : yt, xl: 'shard (the most popular match is on shard 1)', yl: 'thousand requests per second' });
    L.forEach((y, i) => g.bar(i + 1, y / 1000, K.BLUE, 0.75, 'shard ' + (i + 1) + ': ' + fmt(y, 0))); if (hot > 0.002 * mx) g.bar(1, L[0] / 1000, K.ORANGE, 0.75, 'the hottest match', (L[0] - hot) / 1000); g.line(0, avg / 1000, v.n + 1, avg / 1000, 'var(--red)', 1.5, '6 4');
    g.legend([['hottest match', K.ORANGE], ['all other matches', K.BLUE]], 14, 360);
    return ['Busiest shard: ' + fmt(mx, 0) + ' requests per second, average ' + fmt(avg, 0), '100,000 requests per second for 10,000 matches. The hottest match alone gets ' + fmt(hot / 1000, 1) + '% = ' + fmt(hot, 0) + ', and it stays on one shard. Every shard holds about ' + fmt(M / v.n, 0) + ' matches.'];
  } });

K.fig('s04_salt', { h: 240, label: 'Load per shard with a split key', s: [['r', 'Writes per second to the hot key', 2000, 60000, 2000, 24000, x => fmt(x)], ['k', 'Parts k', 1, 32, 1, 1], ['q', 'Reads of the total per second', 1, 500, 1, 50]],
  draw(v, g) {
    const N = 40, cap = 4000, L = Array(N).fill(700); range(v.k).forEach(i => { L[hash('MATCH#7#' + i, 33) % N] += v.r / v.k; });
    const mx = Math.max(...L), top = Math.max(5, mx / 1000 * 1.12), f = 10 ** Math.floor(Math.log10(top)), yt = range(10).map(i => i * f).filter(y => y < top);
    g.axes({ x: [0, N + 1], y: [0, top], xt: [1, 10, 20, 30, 40], yt: yt.length > 5 ? yt.filter((_, i) => i % 2 === 0) : yt, xl: 'shard', yl: 'thousand writes per second' });
    L.forEach((y, i) => g.bar(i + 1, y / 1000, y > cap ? 'var(--red)' : y > 701 ? K.ORANGE : K.SOFT, 0.75)); g.line(0, cap / 1000, N + 1, cap / 1000, 'var(--red)', 2, '6 4');
    g.legend([['overloaded', 'var(--red)'], ['holds a part', K.ORANGE], ['normal', K.SOFT]], 14, 330);
    const used = L.filter(y => y > 701).length;
    return ['Busiest shard: ' + fmt(mx, 0) + (mx > cap ? ', over its limit of ' : ', under its limit of ') + fmt(cap), v.k + (v.k === 1 ? ' part on 1 shard' : ' parts on ' + used + ' different shards') + '. Each part gets ' + fmt(v.r / v.k, 0) + ' writes per second. Reading the total ' + v.q + ' times per second now costs ' + fmt(v.q * v.k) + ' small reads per second.'];
  } });

K.anim('s04_edge', { h: 226, every: 330, label: 'Writes per shard for three kinds of keys', pick: [['k', 'Sort order of the store', ['time', 'match, then time', 'bucket 0–3, then time']]],
  start: () => ({ S: [{ lo: 0, n: 0, w: 0 }], t: 0 }),
  tick(s, v) {
    s.t++; s.S.forEach(x => { x.w = 0; });
    range(24).forEach(i => { const now = s.t + i / 24, h = hash('e' + s.t + '.' + i, 40), key = v.k === 0 ? now / 1000 : v.k === 1 ? (h % 200 + now / 1000) / 200 : (h % 4 + now / 1000) / 4; let j = 0; while (j + 1 < s.S.length && s.S[j + 1].lo <= key) j++; const x = s.S[j]; x.n++; x.w++; (x.keys = x.keys || []).push(key); });
    for (let j = 0; j < s.S.length && s.S.length < 16; j++) { const x = s.S[j]; if (x.n >= 60) { const K2 = x.keys.sort((a, b) => a - b), m = K2[K2.length >> 1]; if (m <= x.lo) continue; const R = K2.filter(q => q >= m), W = Math.round(x.w * R.filter(q => q >= m).length / K2.length); s.S.splice(j + 1, 0, { lo: m, n: R.length, w: v.k === 0 ? x.w : W, keys: R }); x.keys = K2.filter(q => q < m); x.n = x.keys.length; x.w = v.k === 0 ? 0 : x.w - W; j++; } }
  },
  draw(v, g, s) {
    const n = s.S.length, dx = 600 / Math.max(n, 6), busy = s.S.filter(x => x.w >= 1).length, mx = Math.max(...s.S.map(x => x.w));
    s.S.forEach((x, i) => { const a = 10 + i * dx; g.px.rect(a, 26, dx - 6, 78, K.BLUE, x.n + ' rows', 0.1); const h = Math.min(78, x.n / 60 * 78); g.px.rect(a, 104 - h, dx - 6, h, K.BLUE, null, 0.45); g.px.rect(a, 196 - x.w / 24 * 62, dx - 6, Math.max(1, x.w / 24 * 62), K.ORANGE, x.w + ' writes'); });
    g.px.text(10, 16, 'rows in each shard, in key order', 'start', true, 12); g.px.text(10, 126, 'writes in this second', 'start', true, 12); g.px.line(8, 197, 612, 197, K.MUTED, 1); g.px.text(10, 216, 'smallest keys', 'start', false, 12); g.px.text(610, 216, 'largest keys', 'end', false, 12);
    return [s.t ? busy + ' of ' + n + (n === 1 ? ' shard' : ' shards') + ' took the 24 new rows; the busiest took ' + mx : 'Press Run', s.t ? ['Time only grows, so every new row belongs to the last shard. After each split, the right half gets everything again.', 'Many matches are live at the same time, and each has its own place in the order. The writes spread over all shards.', 'There are four growing edges, one per bucket. So at most four shards are busy, however many exist.'][v.k] : 'A shard splits in the middle when it holds 60 rows. Each step writes 24 new rows with the current time.'];
  } });

K.fig('s04_boxes', { h: 214, label: '480 logical shards on machines', s: [['m', 'Machines now', 32, 120, 1, 40]],
  draw(v, g) {
    const B = 480, own = range(B).map(i => i % 32), cnt = range(v.m).map(i => (i < 32 ? 15 : 0)), low = Math.floor(B / v.m), extra = B % v.m; let moved = 0; const mv = new Set();
    const goal = range(v.m).map(i => low + (i < extra ? 1 : 0)); range(B).forEach(i => { if (cnt[own[i]] > goal[own[i]]) { cnt[own[i]]--; mv.add(i); moved++; } });
    range(B).forEach(i => { g.px.rect(10 + (i % 40) * 15, 8 + Math.floor(i / 40) * 15, 13, 13, mv.has(i) ? K.ORANGE : K.BLUE, 'box ' + i + (mv.has(i) ? ' moves' : ' stays on machine ' + own[i]), mv.has(i) ? 0.85 : 0.22); });
    g.px.text(310, 205, '480 boxes; orange boxes move to a new machine', 'middle', false, 12);
    return [v.m === 32 ? 'Today: 32 machines with 15 boxes each' : moved + ' of 480 boxes move (' + fmt(100 * moved / B, 1) + '%)', extra ? v.m + ' machines: some hold ' + (low + 1) + ' boxes and some ' + low + ', so the fullest has ' + fmt(100 * ((low + 1) / (B / v.m) - 1), 0) + '% more than the average. 480 cannot be divided by ' + v.m + '.' : v.m + ' machines hold exactly ' + low + ' boxes each: perfectly even, because 480 can be divided by ' + v.m + '.'];
  } });

K.flow('s04_move', { w: 660, h: 300, label: 'Moving box 17 from machine A to machine B', nodes: { u: [64, 150, 'App', 'client'], r: [206, 150, 'Router', 'lb', 'holds the map'], a: [420, 60, 'Machine A', 'db', 'old copy'], b: [420, 240, 'Machine B', 'db', 'new copy'], k: [590, 150, 'Copier', 'worker'] }, edges: ['u>r', 'r>a', 'r>b', ['a>k', { dash: 1 }], ['k>b', { dash: 1 }], ['a>b', { dash: 1 }]], steps: [
  { t: 'Normal life', go: ['u>r', 'r>a'], msg: ['read, write', ''], say: 'Machine A owns box 17. The version of the map is 41.', note: { a: 'owner' } },
  { t: 'Forward changes', go: 'a>b', msg: 'change log', say: 'Every change on A flows to B, in the order of A’s log. B is still nearly empty. That is fine: a change to an unknown row is simply stored with its version.', note: { a: 'owner', b: 'follows' } },
  { t: 'Backfill', go: ['a>k', 'k>b'], msg: ['old rows', 'only if newer'], say: 'The copier walks through the old rows in pieces, slowly. It never overwrites a newer version. If it crashes, it repeats the last piece.', note: { a: 'owner', b: '0 → 100%' } },
  { t: 'Verify', go: ['a>k', 'b>k'], msg: ['checksums', 'checksums'], say: 'All ranges are compared. Meanwhile some real reads go to both machines, and only the answer of A is used.', note: { a: 'owner', b: 'equal?' } },
  { t: 'Pause and switch', go: 'a>b', msg: 'last changes', hot: ['r'], say: 'A refuses writes for a moment. B applies the last changes. Then the map gets version 42: box 17 → B. Under one second, if B was close behind.', note: { a: 'fenced', r: '42: 17 → B' } },
  { t: 'B is in charge', go: ['u>r', 'r>b'], msg: ['', 'read, write'], say: 'New requests go to B. A router with the old map is refused by A and learns the new one.', note: { a: 'fenced', b: 'owner', r: '42: 17 → B' } },
  { t: 'Way back stays open', go: 'b>a', msg: 'change log', say: 'Changes now flow from B to A. If B causes trouble, the switch can be reversed without losing a write. After some days, the copy on A is deleted.', note: { a: 'follows', b: 'owner', r: '42: 17 → B' } }] });

K.trace('s04_hot', { code: `
COUNTERS = 3
count, error = {}, {}

def see(key):
    if key in count:
        count[key] += 1
    elif len(count) < COUNTERS:
        count[key], error[key] = 1, 0
    else:
        low = min(count, key=count.get)
        v = count.pop(low); error.pop(low)
        count[key] = v + 1
        error[key] = v`, steps: [
  { line: [5, 6, 7, 8], vars: { seen: 'A A B A C A', A: '4', B: '1', C: '1', D: '–' }, say: 'Six requests with three different keys. Every key has its own counter, and all counts are exact.' },
  { line: [10, 11, 12, 13], vars: { seen: '… D', B: '–', D: '2 (up to 1 wrong)' }, say: 'D is new and no counter is free. The smallest counter belongs to B, so D takes it over: 1 + 1 = 2. In reality D was seen once.' },
  { line: [5, 6], vars: { seen: '… D A', A: '5' }, say: 'A is in the list, so its count is simply raised.' },
  { line: [10, 11, 12, 13], vars: { seen: '… D A B', C: '–', B: '2 (up to 1 wrong)' }, say: 'B comes back and throws out C. Its true count is 2, and by luck the number is right. We still note that 1 may be wrong.' },
  { line: 4, vars: { requests: '9', 'largest error': '9 / 3 = 3', A: '5, surely hot' }, say: 'Nine requests, three counters: every key with more than 3 requests must be in the list. Only A has more, and its count is exact.' }] });

K.fig('s04_cap', { h: 250, label: 'Highest total throughput against the number of shards', s: [['p', 'Share of the hottest key', 0.1, 20, 0.1, 5, x => fmt(x, 1) + '%'], ['k', 'Parts of the hot key', 1, 32, 1, 1], ['n', 'Shards', 1, 200, 1, 60]],
  draw(v, g) {
    const C = 1, p = v.p / 100, T = n => { const each = p / v.k, onOne = Math.ceil(v.k / n); return C / (each * onOne + (1 - p) / n); }, top = 210, lim = v.k / p;
    g.axes({ x: [0, 200], y: [0, top], xt: [0, 50, 100, 150, 200], yt: [0, 50, 100, 150, 200], xl: 'shards', yl: 'total throughput (1 = one shard)' });
    g.path([[0, 0], [200, 200]], K.SOFT, 2.5); g.path(range(200).map(i => [i + 1, T(i + 1)]), K.ORANGE, 2.8); if (lim < top) g.line(0, lim, 200, lim, 'var(--red)', 1.5, '6 4'); g.dot(v.n, T(v.n), K.ORANGE, 7);
    g.legend([['with the hot key', K.ORANGE], ['ideal', K.SOFT], ['ceiling', 'var(--red)']], 14, 330);
    return [v.n + ' shards do the work of ' + fmt(T(v.n), 1), 'Ceiling: ' + v.k + ' / ' + fmt(v.p, 1) + '% = ' + fmt(lim, 0) + ' times one shard, with any number of machines. ' + (T(v.n) > 0.8 * lim ? 'You are close to it, so new shards are wasted money. Split the key.' : 'There is still room to grow by adding shards.')];
  } });

K.seq('s04_race', { label: 'Races between the copier and live traffic', w: 690, actors: [['o', 'Old side', 'db'], ['c', 'Copier', 'worker'], ['n', 'New side', 'db']], scenes: [
  { t: 'Old value wins', steps: [
    { from: 'o', to: 'c', msg: 'row 5 = 10 (v1)', say: 'The copier reads row 5 and is then busy for a moment.' }, { at: 'o', msg: 'row 5 = 25 (v2)', say: 'A user changes the row.' }, { from: 'o', to: 'n', msg: 'change: 25 (v2)', k: 'async', say: 'The change is forwarded at once. The new side is correct now.' },
    { from: 'c', to: 'n', msg: 'row 5 = 10', bad: 1, say: 'The copier writes what it read before. The new side falls back to 10, and no later message repairs it.' }] },
  { t: 'Deleted row returns', steps: [
    { from: 'o', to: 'c', msg: 'row 5 = 10 (v1)', say: 'The copier reads row 5.' }, { at: 'o', msg: 'delete row 5 (v2)', say: 'A user deletes it.' }, { from: 'o', to: 'n', msg: 'change: delete', k: 'async', say: 'The new side has never seen row 5. There is nothing to delete, so it forgets the message.' }, { from: 'c', to: 'n', msg: 'insert row 5 = 10', bad: 1, say: 'The deleted row is back. If the user had asked for the deletion of personal data, this is a serious mistake.' }] },
  { t: 'Half a double write', actors: [['o', 'Old side', 'db'], ['c', 'App', 'service'], ['n', 'New side', 'db']], steps: [
    { from: 'c', to: 'o', msg: 'row 9 = 3', say: 'Here the app itself writes to both sides.' }, { from: 'o', to: 'c', msg: 'ok', k: 'reply', say: 'The first write is done.' }, { at: 'c', msg: 'crash', k: 'crash', bad: 1, say: 'The app dies before the second write. The user saw success or a timeout. The two sides now differ, and nobody has written that down.' }] },
  { t: 'With versions', steps: [
    { from: 'o', to: 'c', msg: 'row 5 = 10 (v1)', say: 'The same start as in the first race.' }, { at: 'o', msg: 'row 5 = 25 (v2)', say: 'A user changes the row.' }, { from: 'o', to: 'n', msg: '25 (v2)', k: 'async', say: 'The change log brings the change together with its version.' }, { from: 'c', to: 'n', msg: '10 (v1), if newer', say: 'The copier sends the version too.' }, { from: 'n', to: 'c', msg: 'ignored: have v2', k: 'reply', say: 'The new side compares and keeps 25. The same rule also handles deletes, if a delete is stored as a marker with a version.' }] }] });

K.fig('s04_catchup', { h: 250, label: 'Copied data and new changes over time', s: [['s', 'Data to copy', 100, 2000, 100, 600, x => fmt(x) + ' GB'], ['c', 'Copy speed', 20, 400, 10, 100, x => x + ' MB/s'], ['w', 'New changes', 0, 200, 5, 20, x => x + ' MB/s']],
  draw(v, g) {
    const S = v.s * 1000, ok = v.c > v.w, t = ok ? S / (v.c - v.w) : 0, a = S / v.c, X = (ok ? Math.min(t * 1.15, a * 6) : a * 3) / 3600, ymax = (S + v.w * X * 3600) / 1000 * 1.08, st = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].find(s => X / s <= 6), yst = [50, 100, 200, 500, 1000, 2000, 5000, 1e4, 5e4].find(s => ymax / s <= 5);
    g.axes({ x: [0, X], y: [0, ymax], xt: range(8).map(i => i * st).filter(x => x <= X), yt: range(7).map(i => i * yst).filter(y => y < ymax), xl: 'hours since the start', yl: 'GB' });
    g.line(0, v.s, X, (S + v.w * X * 3600) / 1000, K.ORANGE, 2.8); const e = Math.min(X, ok ? t / 3600 : X); g.line(0, 0, e, v.c * e * 3.6, K.BLUE, 2.8); if (ok && t / 3600 <= X) g.dot(t / 3600, v.c * t / 1000, K.GREEN, 8);
    g.legend([['must be copied', K.ORANGE], ['is copied', K.BLUE]], 14, 340);
    return [ok ? 'Caught up after ' + K.dur(t * 1000) : 'The new side never catches up', ok ? 'The first pass alone takes ' + K.dur(a * 1000) + '. Then the changes of that time must be applied, and the changes of that second time, and so on: ' + fmt(S) + ' / (' + v.c + ' − ' + v.w + ') = ' + fmt(t, 0) + ' s.' : 'New changes arrive at least as fast as they are copied. Copy several ranges in parallel, or move a smaller box.'];
  } });

/* ===== Unit 6 ===== */
K.fig('s04_tills', { label: 'Ticket numbers from three tills', pick: [['m', 'Method', ['each till counts for itself', 'till 1 odd, till 2 even', 'blocks of 100 numbers', 'till letter + own counter', 'random, 6 digits']]], init: v => { v.c = [3, 2, 0]; }, b: [['Till 1 sells', v => { if (v.c[0] < 8) v.c[0]++; }], ['Till 2 sells', v => { if (v.c[1] < 8) v.c[1]++; }], ['Till 3 (new) sells', v => { if (v.c[2] < 8) v.c[2]++; }], ['Start again', v => { v.c = [0, 0, 0]; }]],
  draw(v, g) {
    const f = [(t, i) => i + 1, (t, i) => 2 * i + 1 + (t === 1 ? 1 : 0), (t, i) => 100 * t + i + 1, (t, i) => 'ABC'[t] + (i + 1), (t, i) => String(hash('till' + t + '.' + i, 90) % 1e6).padStart(6, '0')][v.m];
    const all = {}, L = v.c.map((n, t) => range(n).map(i => { const x = f(t, i); all[x] = (all[x] || 0) + 1; return x; })); const dup = Object.values(all).filter(n => n > 1).length;
    g.table(['till', 'tickets sold'], L.map((x, t) => ['Till ' + (t + 1), x.map(y => (all[y] > 1 ? '<b>' + y + ' ✗</b>' : y)).join(', ') || '–']));
    return [dup ? dup + (dup === 1 ? ' number was' : ' numbers were') + ' sold twice' : 'All numbers are different', ['Each number is unique at its till, but not in the company.', 'Two tills never meet. A third till has no numbers of its own: it takes the odd ones and collides with till 1. The step must be changed at all tills.', 'Each till owns its block. Nobody asks for each ticket, only for each new block.', 'The letter is the namespace. New tills need a new letter, and nobody else may use it.', 'Nobody has to agree on anything. With one million possible numbers this works for a few tickets only; Lesson 3 calculates how many.'][v.m]];
  } });

K.flow('s04_hand', { w: 650, h: 290, label: 'Three ways to hand out numbers', nodes: { c: [540, 145, 'Counter', 'db'], a: [250, 50, 'Server A', 'service'], b: [250, 145, 'Server B', 'service'], d: [250, 240, 'Server C', 'service'], u: [66, 145, 'Buyers', 'client'] }, edges: ['u>a', 'u>b', 'u>d', ['a>c', { dash: 1 }], ['b>c', { dash: 1 }], ['d>c', { dash: 1 }]], scenes: [
  { t: 'Ask each time', steps: [
    { t: 'Every ticket', go: ['u>a', 'a>c'], msg: ['buy', 'next number?'], say: 'Each ticket needs one question to the counter. At 50,000 tickets per second it is the busiest machine in the company.', note: { c: '80,001' } },
    { t: 'And the answer', go: 'c>a', msg: '80,001', say: 'Short, dense and sorted numbers. The price is a round trip for each one.', note: { c: '80,002', a: 'has 80,001' } },
    { t: 'The counter fails', down: ['c'], go: ['u>a', 'u>b', 'u>d'], bad: 1, say: 'Nobody can sell anything, although all three servers are healthy.', note: { a: 'waits', b: 'waits', d: 'waits' } }] },
  { t: 'Take blocks', steps: [
    { t: 'Fetch a block', go: 'a>c', msg: 'a block, please', say: 'Server A asks once and gets 10,000 numbers.', note: { a: '80,001–90,000', c: '90,001' } },
    { t: 'The others too', go: ['b>c', 'd>c'], say: 'The counter stores “given out up to 110,000” before it answers. If it crashed first and answered later, a block could be given twice.', note: { a: '80,001–90,000', b: '90,001–100,000', d: '100,001–110,000', c: '110,001' } },
    { t: 'The counter fails', down: ['c'], go: ['u>a', 'u>b', 'u>d'], say: 'All continue to sell from their blocks. The order between the servers is lost: 90,001 may be sold before 80,777.', note: { a: '80,777 next', b: '93,120 next', d: '101,500 next' } }] },
  { t: 'Own worker number', nodes: { c: [540, 145, 'Registry', 'db', 'worker numbers'] }, steps: [
    { t: 'Once, at the start', go: ['a>c', 'b>c', 'd>c'], msg: ['who am I?', 'who am I?', 'who am I?'], say: 'Each server asks one time and gets a worker number for some hours.', note: { a: 'worker 1', b: 'worker 2', d: 'worker 3' } },
    { t: 'Then alone', go: ['u>a', 'u>b', 'u>d'], say: 'IDs are made from the time, the own number and a counter. No question, no waiting.', note: { a: 'time·1·0', b: 'time·2·0', d: 'time·3·0' } },
    { t: 'The registry fails', down: ['c'], go: ['u>a', 'u>b', 'u>d'], say: 'Nothing happens for the running servers. Only a new server cannot start.', note: { a: 'time·1·7', b: 'time·2·4', d: 'time·3·9' } }] }] });

K.seq('s04_gap', { label: 'An ID that becomes visible late', w: 700, actors: [['a', 'Transaction 1', 'service'], ['b', 'Transaction 2', 'service'], ['t', 'Table', 'db'], ['x', 'Export job', 'worker']], steps: [
  { from: 'a', to: 't', msg: 'insert → ID 41', say: 'Transaction 1 gets number 41 and still has work to do. Nobody else can see the row.' }, { from: 'b', to: 't', msg: 'insert → ID 42', say: 'Transaction 2 gets 42.' }, { at: 'b', msg: 'commit', say: 'It finishes first. Row 42 is visible.' },
  { from: 'x', to: 't', msg: 'rows after 40?', say: 'The export asks for everything new.' }, { from: 't', to: 'x', msg: '42', k: 'reply', say: 'Only 42 is visible. The job remembers: last = 42.' }, { at: 'a', msg: 'commit', say: 'Now row 41 appears.' },
  { from: 'x', to: 't', msg: 'rows after 42?', say: 'The next run starts after 42.' }, { from: 't', to: 'x', msg: 'nothing', k: 'reply', bad: 1, say: 'Row 41 will never be exported, and there is no error message.' }] });

K.fig('s04_birthday', { h: 236, label: 'Chance of a collision against the number of random IDs', s: [['b', 'Random bits', 16, 122, 2, 32], ['e', 'IDs created', 1, 19, 0.5, 5, x => '10^' + fmt(x, 1)]],
  draw(v, g) {
    const p = e => { const x = 2 * e - v.b * Math.log10(2) - Math.log10(2); return x > 3 ? 1 : 1 - Math.exp(-(10 ** x)); }, half = v.b / 2 * Math.log10(2) + Math.log10(1.17741), n50 = 10 ** half;
    g.axes({ x: [1, 20], y: [0, 1.08], xt: [1, 4, 7, 10, 13, 16, 19], yt: [0, 0.5, 1], xl: 'IDs created, as a power of ten', yl: 'chance of at least one collision' });
    g.path(range(191).map(i => [1 + i / 10, p(1 + i / 10)]), K.BLUE, 2.8); if (half < 20) { g.line(half, 0, half, 0.5, K.GREEN, 1.5, '5 4'); g.dot(half, 0.5, K.GREEN, 6); } g.dot(v.e, p(v.e), K.ORANGE, 7);
    const x = 2 * v.e - (v.b + 1) * Math.log10(2), q = p(v.e);
    const pt = q > 0.9999 ? 'practically certain' : q > 0.001 ? fmt(100 * q, 1) + '%' : 'about 1 in 10^' + fmt(-x, 0);
    return ['Chance of a collision: ' + pt, '50% is reached at about ' + (n50 < 1e15 ? big(n50) : '10^' + fmt(half, 1)) + ' IDs (green). ' + v.b + ' bits give 10^' + fmt(v.b * Math.log10(2), 1) + ' possible values, but trouble begins at about the square root of this number.'];
  } });

K.fig('s04_bits', { h: 176, label: 'Bit layout of a 64-bit ID', s: [['w', 'Worker bits', 0, 20, 1, 10], ['q', 'Sequence bits', 0, 20, 1, 12]], pick: [['k', 'One tick', ['1 ms', '10 ms', '1 s']]],
  draw(v, g) {
    const tick = [1, 10, 1000][v.k], T = 63 - v.w - v.q, u = 600 / 64, yrs = 2 ** T * tick / 1000 / 86400 / 365.25; let x = 10;
    [[1, K.MUTED, '0'], [T, K.BLUE, 'time ' + T], [v.w, K.ORANGE, 'worker ' + v.w], [v.q, K.GREEN, 'seq ' + v.q]].forEach(([n, c, t], j) => { if (!n) return; range(n).forEach(i => g.px.rect(x + i * u + 0.8, 34, u - 1.6, 44, c, null, 0.6)); g.px.text(j === 0 ? 10 : x + n * u / 2, n * u < 60 && j ? (j === 2 ? 24 : 98) : j ? 24 : 98, j ? t : 'sign', j === 0 ? 'start' : j === 3 && n * u < 60 ? 'end' : 'middle', true, 12); x += n * u; });
    const wk = Math.min(5, 2 ** v.w - 1), sq = Math.min(3, 2 ** v.q - 1), id = (1000n << BigInt(v.w + v.q)) | (BigInt(wk) << BigInt(v.q)) | BigInt(sq);
    g.px.text(310, 132, 'tick 1,000, worker ' + wk + ', sequence ' + sq, 'middle', false, 13); g.px.text(310, 156, 'ID = ' + id.toLocaleString('en-US'), 'middle', true, 15);
    return ['Lasts ' + (yrs >= 1e4 ? 'more than 10,000' : fmt(yrs, 1)) + ' years, ' + fmt(2 ** v.w) + (v.w ? ' workers, ' : ' worker, ') + fmt(2 ** v.q) + (v.q ? ' IDs' : ' ID') + ' per tick and worker', 'One worker can make ' + big(2 ** v.q * 1000 / tick) + ' IDs per second, all workers together ' + big(2 ** (v.q + v.w) * 1000 / tick) + '. ' + (yrs < 20 ? 'Too short: the time runs out while you still work there.' : 'Every bit you add on one side is taken from another.')];
  } });

K.anim('s04_btree', { h: 214, every: 260, label: 'Leaf pages of an index while keys arrive', pick: [['k', 'New keys are', ['random (UUID v4)', 'growing with time (UUID v7)']]],
  start: () => ({ P: [{ k: [], t: -99 }], n: 0, splits: 0, last: [] }),
  tick(s, v) { if (s.n >= 480) return; range(12).forEach(() => { const key = v.k ? s.n : hash('uuid' + s.n, 14); let j = 0; while (j + 1 < s.P.length && s.P[j + 1].k[0] <= key) j++; const p = s.P[j]; p.k.push(key); p.k.sort((a, b) => a - b); p.t = s.n; s.last.push(p); if (p.k.length > 10) { const at = key === p.k[10] && j === s.P.length - 1 ? 10 : 5, q = { k: p.k.splice(at), t: s.n }; s.P.splice(j + 1, 0, q); s.splits++; } s.n++; }); s.last = s.last.slice(-24); },
  draw(v, g, s) {
    s.P.forEach((p, i) => { const x = 11 + (i % 20) * 30, y = 8 + Math.floor(i / 20) * 40, hot = s.n - p.t <= 24; g.px.rect(x, y, 27, 34, hot ? K.ORANGE : K.BLUE, p.k.length + ' of 10 places used', 0.13); const h = 34 * Math.min(1, p.k.length / 10); g.px.rect(x, y + 34 - h, 27, h, hot ? K.ORANGE : K.BLUE, null, 0.6); });
    if (!s.n) return ['Press Run', 'Each box is one page of the index with room for 10 keys. Orange pages were changed by the last 24 inserts.'];
    const hot = s.P.filter(p => s.n - p.t <= 24).length, fill = s.n / (10 * s.P.length);
    return ['The last 24 inserts changed ' + hot + ' of ' + s.P.length + ' pages', 'Pages are ' + fmt(100 * fill, 0) + '% full on average, after ' + s.n + ' keys and ' + s.splits + ' splits. ' + (v.k ? 'Only the right end of the index is busy. It easily stays in memory.' : 'Every part of the index is busy, so all of it must be in memory.')];
  } });

K.trace('s04_gen', { code: `
def next_id():
    global last, seq
    now = clock_ms()
    if now < last:     # went back
        now = last     # stay here
    if now == last:
        seq = (seq + 1) % 4096
        if seq == 0:   # all used
            now = wait_after(last)
    else:
        seq = 0
    last = now
    return now<<22 | WORKER<<12 | seq`, scenes: [
  { t: 'Normal', steps: [
    { line: 3, vars: { last: '5000', seq: '2', now: '5000' }, say: 'The last ID was made in millisecond 5000 with sequence 2. It is still millisecond 5000.' }, { line: [6, 7], vars: { seq: '3' }, say: 'The same millisecond, so the sequence goes up. The ID is 5000 · worker · 3.' },
    { line: [3, 10, 11, 12], vars: { now: '5001', seq: '0', last: '5001' }, say: 'The next call comes one millisecond later. A new time, so the sequence may start at 0 again.' }] },
  { t: 'Sequence full', steps: [
    { line: 3, vars: { last: '5000', seq: '4095', now: '5000' }, say: '4,096 IDs were already made in this millisecond.' }, { line: [6, 7], vars: { seq: '0' }, say: '4095 + 1 = 4096, and 4096 mod 4096 = 0. Sequence 0 of millisecond 5000 exists already!' },
    { line: [8, 9, 12, 13], vars: { now: '5001', last: '5001' }, say: 'So wait until the clock shows 5001. There, sequence 0 is new. The caller waited less than 1 ms.' }] },
  { t: 'Clock goes back', steps: [
    { line: 3, vars: { last: '5000', seq: '3', now: '4920' }, say: 'The clock was corrected by 80 ms. The generator has already worked in all these milliseconds.' }, { line: [4, 5], vars: { now: '5000' }, say: 'This is the line that prevents duplicates: stay at the old time.' },
    { line: [6, 7, 12, 13], vars: { seq: '4', last: '5000' }, say: 'The IDs continue with 5000 · worker · 4. For 80 ms the sequence is used up slowly. If it became full, the generator would wait until the clock has passed 5000. For a step of an hour, stop and call for help instead.' }] }] });

K.seq('s04_twin', { label: 'Two machines with worker number 7', w: 690, actors: [['o', 'Old server', 'service'], ['r', 'Lease service', 'db'], ['n', 'New server', 'service']], scenes: [
  { t: 'Check, then use', steps: [
    { from: 'r', to: 'o', msg: 'number 7 until 12:00:30', k: 'reply', say: 'The old server gets worker number 7 for a limited time.' }, { at: 'o', msg: 'lease ok? yes', say: 'It checks the lease: still valid.' }, { at: 'o', msg: 'sleeps 20 s', k: 'crash', say: 'The whole program stands still, for example because the machine is being moved.' },
    { from: 'r', to: 'n', msg: 'number 7 until 12:01:30', k: 'reply', say: 'The lease has ended. Number 7 goes to a new server.' }, { at: 'o', msg: 'ID 12:00:41 · 7 · 0', bad: 1, say: 'The old server wakes up behind its check, reads the clock and makes an ID.' }, { at: 'n', msg: 'ID 12:00:41 · 7 · 0', bad: 1, say: 'The new one makes the same ID in the same millisecond. The check was right, but too early.' }] },
  { t: 'Limit inside the ID', steps: [
    { from: 'r', to: 'o', msg: '7, times < 12:00:30', k: 'reply', say: 'The lease now limits which times may stand inside IDs.' }, { at: 'o', msg: 'sleeps 20 s', k: 'crash', say: 'The same pause.' }, { from: 'r', to: 'n', msg: '7, times ≥ 12:00:30', k: 'reply', say: 'The new server gets the time after it.' },
    { at: 'o', msg: 'now = 12:00:41 → refuse', say: 'The old server reads the clock once, puts this value into the ID and compares the same value with its limit. It is too late, so there is no ID.' }, { at: 'n', msg: 'ID 12:00:41 · 7 · 0', say: 'Only the owner of this period can make it. Even an ID that the old server had made before the pause is no problem: its time lies before 12:00:30.' }] }] });

K.seq('s04_skew', { label: 'Two servers with different clocks', w: 690, actors: [['a', 'Server A (+40 ms)', 'service'], ['b', 'Server B (exact)', 'service'], ['d', 'Chat screen', 'client']], scenes: [
  { t: 'The problem', steps: [
    { at: 'a', msg: 'question, stamp .140', say: 'True time .100. The clock of server A is 40 ms ahead, so the ID contains .140.' }, { from: 'a', to: 'b', msg: 'Is the bus running?', say: 'Ben sees the question on his phone, which talks to server B.' }, { at: 'b', msg: 'answer, stamp .125', say: 'True time .125. Server B has a correct clock. The answer gets the smaller ID.' },
    { from: 'b', to: 'd', msg: '.125 Yes', say: 'The screen sorts by ID.' }, { from: 'a', to: 'd', msg: '.140 Is the bus running?', bad: 1, say: 'The answer stands above the question. A gap of 25 ms was smaller than the difference of the clocks.' }] },
  { t: 'Repaired', steps: [
    { at: 'a', msg: 'question, stamp .140', say: 'The same start.' }, { from: 'a', to: 'b', msg: 'question with ID .140', say: 'The answer is sent as “a reply to message .140”.' }, { at: 'b', msg: 'max(.125, .140 + .001)', say: 'Server B sees that its clock is behind the parent, and takes .141.' }, { from: 'a', to: 'd', msg: '.140 Is the bus running?', say: 'Now the question comes first.' }, { from: 'b', to: 'd', msg: '.141 Yes', say: 'Cause before effect, although nobody has corrected a clock.' }] }] });

K.trace('s04_b62', { code: `
ABC = ('0123456789'
       'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
       'abcdefghijklmnopqrstuvwxyz')

def encode(n):
    if n == 0:
        return '0'
    out = []
    while n > 0:
        n, rest = divmod(n, 62)
        out.append(ABC[rest])
    return ''.join(reversed(out))`, steps: [
  { line: [5, 8], vars: { n: '125000', out: '[]' }, say: 'We want the digits of 125,000 in base 62.' }, { line: [10, 11], vars: { n: '2016', rest: '8 → “8”', out: '8' }, say: '125,000 = 62 × 2,016 + 8. The rest is the LAST digit.' },
  { line: [10, 11], vars: { n: '32', rest: '32 → “W”', out: '8 W' }, say: '2,016 = 62 × 32 + 32. Index 32 of the alphabet is W (10 digits, then A = 10, …, W = 32).' }, { line: [10, 11], vars: { n: '0', rest: '32 → “W”', out: '8 W W' }, say: '32 = 62 × 0 + 32. Nothing is left, so the loop ends.' },
  { line: 12, vars: { answer: 'WW8' }, say: 'The digits came out from right to left, so they are reversed. Check: 32 × 62² + 32 × 62 + 8 = 123,008 + 1,984 + 8 = 125,000 ✓' }] });

K.fig('s04_tank', { h: 170, label: 'Serial numbers seen and the estimated total', s: [['k', 'Numbers you have seen', 2, 20, 1, 5]], init: v => { v.r = 1; }, b: [['Another factory', v => { v.r++; }]],
  draw(v, g) {
    const N = 120 + hash('factory' + v.r, 3) % 360, S = new Set(); let i = 0; while (S.size < v.k) S.add(1 + hash('tank' + v.r + '.' + i++, 5) % N);
    const m = Math.max(...S), est = m * (1 + 1 / v.k) - 1, X = x => 20 + Math.min(720, x) / 720 * 580;
    g.px.line(20, 90, 600, 90, K.MUTED, 1.5); [0, 100, 200, 300, 400, 500, 600, 700].forEach(t => { g.px.line(X(t), 86, X(t), 94, K.MUTED, 1.5); g.px.text(X(t), 112, String(t), 'middle', false, 12); });
    [...S].forEach(x => g.px.dot(X(x), 90, 6, K.BLUE, 'number ' + x)); g.px.line(X(est), 44, X(est), 90, K.ORANGE, 2.5); g.px.text(X(est), 36, 'estimate ' + fmt(est, 0), 'middle', true); g.px.line(X(N), 90, X(N), 134, K.GREEN, 2.5); g.px.text(X(N), 152, 'really ' + N, 'middle', true);
    return ['Largest seen: ' + m + ', estimate ' + fmt(est, 0) + ', truth ' + N, 'The estimate is off by ' + fmt(100 * Math.abs(est - N) / N, 0) + '%. The formula adds the average gap, ' + fmt(m / v.k - 1, 0) + ' numbers, to the largest one. Try several factories: sometimes it is too high, sometimes too low.'];
  } });

K.anim('s04_draws', { h: 226, every: 200, label: 'How many draws until the first collision', s: [['b', 'Possible values', 0, 3, 1, 1, x => fmt([100, 365, 1000, 10000][x])]], start: () => ({ L: [], r: 0 }),
  tick(s, v) { const N = [100, 365, 1000, 10000][v.b]; range(10).forEach(() => { if (s.L.length >= 600) return; const S = new Set(); let n = 0, x; s.r++; do { x = hash('d' + s.r + '.' + n++, 51) % N; if (S.has(x)) break; S.add(x); } while (true); s.L.push(n); }); },
  draw(v, g, s) {
    const N = [100, 365, 1000, 10000][v.b], ex = Math.sqrt(Math.PI * N / 2), X = Math.ceil(ex * 3 / 10) * 10, w = X / 24, B = range(24).map(i => s.L.filter(n => n > i * w && n <= (i + 1) * w).length), top = Math.max(8, Math.max(...B) * 1.2);
    g.axes({ x: [0, X], y: [0, top], xt: [0, X / 2, X], yt: [0, Math.floor(top)], xl: 'draws until two values were equal', yl: 'number of experiments' }); B.forEach((n, i) => n && g.bar((i + 0.5) * w, n, K.BLUE, w * 0.85)); g.line(ex, 0, ex, top, 'var(--red)', 2, '6 4');
    const a = s.L.reduce((p, q) => p + q, 0) / (s.L.length || 1);
    return [s.L.length ? 'After ' + s.L.length + ' experiments: ' + fmt(a, 1) + ' draws on average' : 'Press Run', 'The rule says 1.25 × √' + fmt(N) + ' = ' + fmt(ex, 1) + ' (red line). ' + (s.L.length ? 'The earliest collision came after only ' + Math.min(...s.L) + ' draws.' : 'Each experiment draws random values until one appears for the second time.')];
  } });

/* ===== Unit 7 ===== */
const RX = range(16).map(i => 'R-' + (101 + 7 * i)), bitsOf = k => [0, 1, 2].map(j => hash(k, 60 + j) % 32);
K.fig('s04_bloom', { h: 150, label: 'A Bloom filter with 32 bits and 3 hash functions', pick: [['x', 'Prescription number', RX, 5]], init: v => { v.set = [0, 1, 2]; }, b: [['Add this number', v => { if (!v.set.includes(v.x)) v.set.push(v.x); }], ['Start with an empty filter', v => { v.set = []; }]],
  draw(v, g) {
    const on = {}; v.set.forEach(i => bitsOf(RX[i]).forEach(b => { (on[b] = on[b] || new Set()).add(RX[i]); })); const q = [...new Set(bitsOf(RX[v.x]))], all = q.every(b => on[b]), really = v.set.includes(v.x), false_ = RX.filter((k, i) => !v.set.includes(i) && bitsOf(k).every(b => on[b]));
    range(32).forEach(b => { const x = 14 + (b % 16) * 37, y = b < 16 ? 30 : 88, h = q.includes(b); if (h) g.px.rect(x - 4, y - 4, 42, 42, K.ORANGE, null, 0.35); g.px.rect(x, y, 34, 34, on[b] ? K.BLUE : K.SOFT, on[b] ? 'set by ' + [...on[b]].join(', ') : 'never set', on[b] ? 0.75 : 0.5); g.px.text(x + 17, y + 22, on[b] ? '1' : '0', 'middle', true, 14); });
    g.px.text(14, 14, 'orange frame: the three places of ' + RX[v.x], 'start', false, 12); g.px.text(606, 144, Object.keys(on).length + ' of 32 bits are 1', 'end', false, 12);
    return [RX[v.x] + ': ' + (all ? '“perhaps”' + (really ? ', and it was really added' : ', but it was never added: a false “perhaps”!') : '“certainly not”'), 'In the filter: ' + (v.set.map(i => RX[i]).join(', ') || 'nothing') + '. ' + (false_.length ? 'Numbers that would give a false “perhaps” now: ' + false_.join(', ') + '.' : 'At the moment no other number in the list gives a false “perhaps”. Add more.')];
  } });

K.fig('s04_fpr', { h: 240, label: 'Error rate against the number of hash functions', s: [['b', 'Planned bits per key', 4, 20, 1, 10], ['k', 'Hash functions k', 1, 16, 1, 3], ['g', 'Keys really added / planned', 0.5, 4, 0.5, 1, x => '×' + fmt(x, 1)]],
  draw(v, g) {
    const p = k => 100 * (1 - Math.exp(-k * v.g / v.b)) ** k, ks = range(16).map(i => i + 1), best = ks.reduce((a, k) => (p(k) < p(a) ? k : a), 1), top = Math.min(100, Math.max(2.5, p(1) * 1.1, p(v.k) * 1.15)), st = [0.5, 1, 2, 5, 10, 20, 25].find(q => top / q <= 5) || 25, sh = x => fmt(x, x < 0.01 ? 4 : x < 0.1 ? 3 : 2) + '%';
    g.axes({ x: [0, 17], y: [0, top], xt: [1, 4, 8, 12, 16], yt: range(8).map(i => i * st).filter(y => y <= top), xl: 'hash functions k', yl: '% false “perhaps”' });
    const pts = ks.filter(k => p(k) <= top).map(k => [k, p(k)]); g.path(pts, K.BLUE, 2.6); pts.forEach(q => g.dot(q[0], q[1], K.BLUE, 3)); g.dot(best, p(best), K.GREEN, 7); g.dot(v.k, p(v.k), K.ORANGE, 7); g.legend([['your k', K.ORANGE], ['best k', K.GREEN]], 14, 400);
    return ['Error rate ' + sh(p(v.k)) + ' with k = ' + v.k + '; best is k = ' + best + ' with ' + sh(p(best)), '100 million planned keys need ' + fmt(v.b * 12.5, 0) + ' MB. ' + (v.g > 1 ? 'The filter holds ' + fmt(v.g, 1) + ' times as many keys as planned, so too many bits are 1. Build a larger one.' : 'With the best k, about half of all bits are 1.')];
  } });

K.fig('s04_tier', { h: 190, label: 'Data in each tier and its cost', s: [['d', 'New data per day', 10, 300, 10, 80, x => x + ' GB'], ['h', 'Days in the hot tier', 7, 365, 1, 90], ['w', 'Then months in the warm tier', 0, 36, 1, 12], ['y', 'Kept in total', 1, 10, 1, 7, x => x + (x === 1 ? ' year' : ' years')]], pick: [['m', 'Old rows leave by', ['deleting rows', 'dropping partitions']]],
  draw(v, g) {
    const tot = v.y * 365, H = Math.min(v.h, tot), W = Math.min(v.w * 30.4, tot - H), C = tot - H - W, TB = [H, W, C].map(x => x * v.d / 1000), P = [100, 25, 4], cost = TB.map((x, i) => x * P[i]), sum = cost.reduce((a, b) => a + b), allHot = tot * v.d / 1000 * 100, m = Math.max(...TB, 0.001);
    ['hot', 'warm', 'cold'].forEach((t, i) => { const y = 14 + i * 58, c = [K.ORANGE, K.PURPLE, K.BLUE][i]; g.px.text(56, y + 25, t, 'end', true); g.px.rect(68, y, TB[i] / m * 330, 38, c, null, 0.5); g.px.text(76 + TB[i] / m * 330, y + 25, fmt(TB[i], 1) + ' TB, cost ' + fmt(cost[i], 0), 'start', i === 0); });
    const rows = v.d * 1e9 / 500;
    return ['Tiers cost ' + fmt(100 * sum / allHot, 0) + '% of keeping everything hot', 'Example prices: 100, 25 and 4 units per TB and month. ' + (v.m ? 'Leaving the hot tier is one action per day: detach the oldest partition.' : 'At 500 bytes per row, ' + big(rows) + ' rows leave the hot tier each day, ' + big(rows / 86400) + ' deletes per second around the clock, each with a log entry and changes in every index.')];
  } });

K.seq('s04_arch', { label: 'An archive run with a crash', w: 720, actors: [['j', 'Archive job', 'worker'], ['d', 'Database', 'db'], ['s', 'File storage', 'store'], ['m', 'Manifest', 'store']], steps: [
  { from: 'd', to: 'j', msg: 'rows of January', k: 'reply', say: 'January is closed and read-only. Readers still get it from the database.' }, { from: 'j', to: 's', msg: '2026-01/s7.parquet', say: 'The file name is calculated from the month and the shard. Nothing in it depends on the time of the run.' }, { at: 'j', msg: 'crash', k: 'crash', bad: 1, say: 'The upload was cut off. There is half a file and no manifest line, so nobody reads this file. January is still complete in the database.' },
  { at: 'j', msg: 'starts again', k: 'back', say: 'The manifest has no line for January, shard 7. So the job begins again at step 1.' }, { from: 'j', to: 's', msg: 'same name, replaced', say: 'The half file is replaced. There is never a second one.' }, { from: 's', to: 'j', msg: 'read back: count, sum', k: 'reply', say: 'The job reads the file from the storage and compares it with the database: 8,112,400 rows on both sides, equal checksums.' },
  { from: 'j', to: 'm', msg: 'January s7 → file', say: 'One small write. From this moment the file is the official home of January.' }, { at: 'j', msg: 'wait 7 days', say: 'Both copies exist. If a reader finds a problem, the line can be removed again.' }, { from: 'j', to: 'd', msg: 'drop partition January s7', say: 'Exactly the piece that stands in the manifest is dropped. If the job crashes before this, it simply does it in the next run.' }] });
}
