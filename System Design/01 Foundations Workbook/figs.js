{
const { fmt, big, bytes, dur, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const rng = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const poisson = (m, u) => { let k = 0, p = Math.exp(-m), t = p, x = u(); while (x > t && k < 60) { k++; p *= m / k; t += p; } return k; };

/* ================= Unit 1: what a system is ================= */
K.flow('s01_tap', { w: 660, h: 220, label: 'A phone asks a server, the server asks a database, the answer travels back',
  nodes: { ph: [80, 100, 'Phone', 'client', 'the client'], sv: [320, 100, 'Bakery program', 'service', 'the server'], db: [570, 100, 'Orders', 'db', 'the database'] },
  edges: ['ph>sv', 'sv>db'],
  steps: [
    { t: 'You tap', hot: ['ph'], note: { ph: '0 ms' }, say: 'You open the bakery page and tap “Today’s bread”. Nothing has left your phone yet.' },
    { t: 'The request', go: 'ph>sv', msg: 'GET /bread', note: { ph: 'waiting' }, say: 'The phone sends a short message: “please give me the bread list”. That message is the <b>request</b>. It needs about 20 ms to travel.' },
    { t: 'The server asks for data', go: 'sv>db', msg: 'which loaves?', note: { sv: 'waiting' }, say: 'The program does not know the list by heart. It asks the database. Now the phone waits for the server, and the server waits for the database.' },
    { t: 'The data comes back', go: 'db>sv', msg: '12 rows', note: { db: '2 ms of work' }, say: 'The database finds twelve rows and returns them.' },
    { t: 'The response', go: 'sv>ph', msg: '200 OK + list', note: { sv: '1 ms of work' }, say: 'The program turns the rows into an answer, the <b>response</b>, and sends it back. Another 20 ms on the road.' },
    { t: 'You see bread', hot: ['ph'], note: { ph: 'about 45 ms', sv: '', db: '' }, say: 'Of roughly 45 ms, only about 3 ms was work. The rest was travelling and waiting. Keep this in mind: most of a request’s life is waiting.' }] });

K.seq('s01_crash', { label: 'An order kept in memory is lost by a crash; an order written to disk survives', actors: [['c', 'Phone', 'client'], ['s', 'Bakery program', 'service'], ['d', 'Disk', 'db']],
  scenes: [
    { t: 'Only in memory', steps: [
      { from: 'c', to: 's', msg: '2 loaves for Mia', say: 'Mia orders two loaves.' },
      { at: 's', msg: 'orders = [Mia: 2]', say: 'The program puts the order in a list in its own memory. That takes less than a millionth of a second.' },
      { from: 's', to: 'c', msg: '“Order accepted”', k: 'reply', say: 'It promises Mia that the order is safe.' },
      { at: 's', msg: 'power cut, program restarts', k: 'crash', say: 'The machine restarts. What is in the list now?' },
      { from: 'c', to: 's', msg: 'where is my order?', say: 'Mia asks the next morning.' },
      { from: 's', to: 'c', msg: '“You have no orders”', k: 'reply', bad: 1, say: 'The list started empty again. The program broke a promise, and it does not even know it.' }] },
    { t: 'Written down first', steps: [
      { from: 'c', to: 's', msg: '2 loaves for Mia', say: 'The same order.' },
      { from: 's', to: 'd', msg: 'save: Mia, 2', say: 'This time the program asks the disk to keep it, and waits.' },
      { from: 'd', to: 's', msg: 'written', k: 'reply', say: 'The disk confirms. This confirmation is called a <b>commit</b>.' },
      { from: 's', to: 'c', msg: '“Order accepted”', k: 'reply', say: 'Only now does the program promise. The answer is about a millisecond later than before.' },
      { at: 's', msg: 'power cut, program restarts', k: 'crash', say: 'The same crash.' },
      { from: 's', to: 'd', msg: 'read orders', say: 'After the restart the program reads its orders back from the disk.' },
      { from: 's', to: 'c', msg: '“2 loaves, ready at 9”', k: 'reply', say: 'The promise is kept. The price was one millisecond of waiting.' }] }] });

K.fig('s01_bakery', { w: 620, h: 250, label: 'Ovens baking batches over two hours', s: [['o', 'Ovens', 1, 5, 1, 2], ['t', 'Minutes in the oven', 10, 60, 5, 30, x => x + ' min'], ['b', 'Loaves per batch', 1, 12, 1, 6]],
  draw(v, g) {
    g.axes({ x: [0, 120], y: [0, 5], xt: [0, 30, 60, 90, 120], xl: 'minutes since opening', pad: [70, 16, 16, 36] });
    for (let i = 0; i < 5; i++) {
      g.px.text(62, g.Y(4.5 - i) + 4, 'oven ' + (i + 1), 'end', i < v.o);
      if (i >= v.o) continue;
      for (let s = 0, k = 0; s + 0.01 < 120; s += v.t, k++) { const x = g.X(s), w = g.X(Math.min(120, s + v.t)) - x - 3; g.px.rect(x + 1, g.Y(4.9 - i), w, 28, k ? BLUE : ORANGE, null, k ? 0.3 : 0.65); if (w > 26) g.px.text(x + w / 2, g.Y(4.5 - i) + 5, String(v.b), 'middle', true, 12); }
    }
    const th = v.o * v.b * 60 / v.t;
    return ['One loaf takes ' + v.t + ' min · the bakery makes ' + fmt(th, 0) + ' loaves per hour', 'The first number is latency: how long one customer waits for one loaf. The second is throughput: how much comes out per hour. Add ovens and watch which of the two moves.'];
  } });

K.anim('s01_line', { w: 620, h: 270, every: 300, label: 'Requests waiting in front of one or more servers', s: [['a', 'Requests arriving per second', 1, 25, 1, 8], ['c', 'Servers (10 requests/s each)', 1, 3, 1, 1]], pick: [['r', 'They arrive', ['evenly spaced', 'at random moments, like real people'], 0]],
  start: () => ({ q: 0, acc: 0, h: [0], u: rng(11), busy: 0, sum: 0, n: 0 }),
  tick(s, v) { let k; if (v.r) k = poisson(v.a / 10, s.u); else { s.acc += v.a / 10; k = Math.floor(s.acc + 1e-9); s.acc -= k; } s.q += k; s.busy = Math.min(v.c, s.q); s.q -= s.busy; s.h.push(s.q); if (s.h.length > 61) s.h.shift(); s.sum += s.q; s.n++; },
  draw(v, g, s) {
    const n = Math.min(26, s.q); for (let i = 0; i < n; i++) g.px.dot(420 - i * 15, 40, 6, ORANGE); if (s.q > 26) g.px.text(8, 68, '+ ' + (s.q - 26) + ' more waiting', 'start', true);
    if (!s.q) g.px.text(330, 45, 'nobody waits', 'middle');
    for (let i = 0; i < v.c; i++) { g.px.rect(450 + i * 54, 20, 46, 40, BLUE, null, i < s.busy ? 0.5 : 0.1); g.px.text(473 + i * 54, 45, i < s.busy ? 'busy' : 'free', 'middle', i < s.busy, 12); }
    const top = Math.max(10, ...s.h); g.axes({ x: [0, 60], y: [0, top * 1.1], xt: [0, 20, 40, 60], yt: [0, Math.round(top / 2), top], xl: 'last 60 steps of a tenth of a second', yl: 'waiting', pad: [46, 16, 104, 36] });
    g.path(s.h.map((q, i) => [i, q]), ORANGE, 3);
    const cap = v.c * 10, av = s.n ? s.sum / s.n : 0;
    return [s.q + ' waiting now, ' + fmt(av, 1) + ' on average', v.a > cap ? 'More arrive (' + v.a + '/s) than can leave (' + cap + '/s). The line has no reason to stop growing.' : v.a === cap ? 'Arrivals equal capacity. With even spacing it just works. With random arrivals every burst stays in the line.' : v.r ? 'There is enough capacity, and still a line comes and goes. Randomness alone makes people wait.' : 'Enough capacity and perfect spacing: nobody waits. Now switch to random moments.'];
  } });

K.flow('s01_copies', { w: 660, h: 300, label: 'A copy of the stock count goes out of date',
  nodes: { ph: [75, 150, 'Phone', 'client'], sv: [260, 150, 'Bakery program', 'service'], cp: [440, 60, 'Copy in memory', 'cache'], db: [570, 210, 'Stock', 'db', 'the truth'] },
  edges: ['ph>sv', 'sv>cp', 'sv>db'],
  scenes: [
    { t: 'Without a copy', steps: [
      { t: 'Ask', go: 'ph>sv', msg: 'rye left?', note: { db: 'rye: 3' }, say: 'Every visitor asks how much rye bread is left.' },
      { t: 'Read the truth', go: 'sv>db', msg: 'read', say: 'The program asks the stock table each time. Always right, and always one more job for the database.' },
      { t: 'Answer', go: ['db>sv', 'sv>ph'], msg: ['3', '3 left'], say: 'With 10,000 visitors looking at the same bread, the database answers the same question 10,000 times.' }] },
    { t: 'With a copy', steps: [
      { t: 'Ask', go: 'ph>sv', msg: 'rye left?', note: { db: 'rye: 3', cp: 'rye: 3' }, say: 'The program now keeps a copy of the number in its own memory.' },
      { t: 'Read the copy', go: ['sv>cp', 'sv>ph'], msg: ['read', '3 left'], say: 'Fast, and the database rests. This kind of nearby copy is called a <b>cache</b>.' }] },
    { t: 'The copy goes stale', steps: [
      { t: 'Start', note: { db: 'rye: 3', cp: 'rye: 3' }, hot: ['cp', 'db'], say: 'Both places say 3.' },
      { t: 'The shop sells out', hot: ['db'], note: { db: 'rye: 0' }, say: 'Three loaves are sold at the counter. The truth changes. Nobody told the copy.' },
      { t: 'A wrong answer', go: ['sv>cp', 'sv>ph'], msg: ['read', '3 left'], bad: 1, say: 'The copy still says 3. It is <b>stale</b>. For a page that says “a few left” this may be fine.' },
      { t: 'The dangerous moment', go: ['ph>sv', 'sv>db'], msg: ['buy 1 rye', 'sell if > 0'], say: 'For the sale itself the program must ask the truth, and let the truth decide.' },
      { t: 'Refused, correctly', go: ['db>sv', 'sv>ph'], msg: ['0 left', 'sold out'], say: 'The visitor is a little disappointed. Nobody is charged for bread that does not exist.' }] }] });

const OPS = [['Read from the processor’s own cache', 1e-6], ['Read from main memory', 1e-4], ['Read a small block from an SSD', 0.1], ['Round trip inside a data centre', 0.5], ['Round trip between two zones', 1], ['Move the head of a spinning disk', 10], ['Round trip across the Atlantic', 80]];
K.fig('s01_ladder', { w: 640, h: 270, label: 'How long common operations take, on a scale where each step is ten times longer', pick: [['op', 'Operation', OPS.map(o => o[0]), 3]], s: [['n', 'How many, one after another', 0, 6, 1, 0, x => fmt(10 ** x)]],
  draw(v, g) {
    const x0 = 262, x1 = 560, X = ms => x0 + (x1 - x0) * (Math.log10(ms) + 6) / 8;
    [[1e-6, '1 ns'], [1e-3, '1 µs'], [1, '1 ms'], [100, '100 ms']].forEach(([m, t]) => { g.px.line(X(m), 14, X(m), 232, 'var(--gl)'); g.px.text(X(m), 250, t); });
    OPS.forEach(([t, ms], i) => { const y = 20 + i * 30, on = i === v.op; g.px.text(x0 - 12, y + 15, t, 'end', on, 12.5); g.px.rect(x0 - 4, y, X(ms) - x0 + 6, 20, on ? ORANGE : BLUE, null, on ? 0.75 : 0.3); g.px.text(X(ms) + 8, y + 15, dur(ms), 'start', on, 12.5); });
    const [t, ms] = OPS[v.op], n = 10 ** v.n, tot = ms * n, h = ms * 1e6;
    const human = h < 60 ? fmt(h, 0) + ' second' + (h > 1 ? 's' : '') : h < 86400 ? fmt(h / 60, 0) + ' minutes' : h < 86400 * 365 ? fmt(h / 86400, 1) + ' days' : fmt(h / 86400 / 365, 1) + ' years';
    return [(n > 1 ? fmt(n) + ' times: ' : 'Once: ') + dur(tot), 'The scale is squeezed: the last bar stands for 80 million times the first one. If the processor’s cache took one second, this operation would take about ' + human + '.' + (tot > 1000 ? ' No user waits for that. Do them together, or do fewer.' : '')];
  } });

K.fig('s01_pct', { w: 620, h: 270, label: 'One hundred response times, sorted from fast to slow', s: [['s', 'Slow requests out of 100', 0, 20, 1, 3], ['m', 'A slow one takes', 200, 3000, 100, 2000, x => fmt(x) + ' ms']],
  draw(v, g) {
    const u = rng(5), a = Array.from({ length: 100 }, (_, i) => i < 100 - v.s ? 30 + 30 * u() : v.m * (0.9 + 0.2 * u())).sort((x, y) => x - y), P = p => a[p - 1], top = Math.max(200, ...a);
    g.axes({ x: [0, 100], y: [0, top * 1.12], xt: [50, 95, 99], yt: [0, Math.round(top / 2 / 50) * 50, Math.round(top / 50) * 50], xl: '100 requests, sorted: fastest on the left', yl: 'ms', pad: [52, 16, 26, 36] });
    a.forEach((y, i) => g.bar(i + 0.5, y, i + 1 === 50 || i + 1 === 95 || i + 1 === 99 ? ORANGE : BLUE, 0.8, 'request ' + (i + 1) + ': ' + fmt(y, 0) + ' ms'));
    const av = K.sum(a) / 100; g.line(0, av, 100, av, PURPLE, 2, '6 4'); g.text(2, av + top * 0.03, 'average', 'start', true);
    return ['average ' + fmt(av, 0) + ' · p50 ' + fmt(P(50), 0) + ' · p95 ' + fmt(P(95), 0) + ' · p99 ' + fmt(P(99), 0) + ' ms', v.s === 0 ? 'Nobody is slow, so all four numbers agree.' : v.s < 2 ? 'One person in a hundred waits. Even p99, the 99th bar, does not see it.' : v.s <= 5 ? 'p95 looks perfect while ' + v.s + ' people in every 100 suffer. The average describes a request that nobody had.' : 'Now p95 sees the slow group too. A percentile only sees trouble that is bigger than the share it ignores.'];
  } });

K.fig('s01_omit', { w: 620, h: 280, label: 'Response times measured during a stall, two ways of testing', s: [['s', 'The server freezes for', 0, 4, 0.5, 2, x => fmt(x, 1) + ' s']], pick: [['m', 'The test tool', ['waits for each answer before sending the next', 'sends on schedule, like real users'], 0]],
  draw(v, g) {
    const out = []; let free = 0;
    for (let i = 0; i < 100; i++) { const t = i * 0.1; if (!v.m && t < free - 1e-9) continue; const end = (t >= 3 && t < 3 + v.s ? 3 + v.s : t) + 0.01; out.push([t, (end - t) * 1000]); free = end; }
    const top = Math.max(500, v.s * 1000), s = out.map(x => x[1]).sort((a, b) => a - b), P = p => s[Math.ceil(p / 100 * s.length) - 1];
    g.axes({ x: [0, 10], y: [0, top * 1.1], xt: [0, 2, 4, 6, 8, 10], yt: [0, top / 2, top], xl: 'when the request was sent (seconds)', yl: 'measured ms', pad: [56, 16, 26, 36] });
    if (v.s) g.px.rect(g.X(3), 26, g.X(3 + v.s) - g.X(3), 210, MUTED, 'server frozen', 0.14);
    out.forEach(([t, y]) => g.dot(t, y, y > 100 ? ORANGE : BLUE, 4, fmt(y, 0) + ' ms'));
    const slow = out.filter(x => x[1] > 100).length;
    return [out.length + ' requests measured, ' + slow + ' slow · p95 = ' + fmt(P(95), 0) + ' ms', !v.s ? 'No freeze, nothing to hide. Move the slider.' : v.m ? 'Every 0.1 s somebody really arrives. All of them wait for the freeze to end, and all of them are counted.' : 'While the server was frozen the tool politely waited too. It sent one request instead of ' + fmt(v.s * 10) + ', so the report shows one slow request.'];
  } });

/* ================= Unit 2: the brief ================= */
K.fig('s01_trade', { w: 620, h: 260, label: 'Database work against the age of the answer', s: [['r', 'Refresh each copy every', 0, 60, 1, 5, x => (x ? x + ' s' : 'never keep one')], ['v', 'Visitors per second', 100, 2000, 100, 1000]], pick: [['w', 'What the copy says', ['how many copies of a book are on the shelf', 'whether this member is banned from borrowing'], 0]],
  draw(v, g) {
    const f = x => Math.min(v.v, 500 / Math.max(x, 1e-9)), y = v.r ? f(v.r) : v.v;
    g.axes({ x: [0, 60], y: [0, 2100], xt: [0, 15, 30, 45, 60], yt: [0, 500, 1000, 1500, 2000], xl: 'worst age of an answer (seconds)', yl: 'database reads per second', pad: [52, 16, 28, 36] });
    g.curve(f, BLUE, 3); g.dot(v.r, y, ORANGE, 9); g.text(Math.min(v.r + 1.5, 42), y + 110, fmt(y, 0) + ' reads/s, up to ' + v.r + ' s old', 'start', true);
    const ok = v.w === 0;
    return [fmt(y, 0) + ' reads per second · an answer can be ' + v.r + ' s old', v.r === 0 ? (ok ? 'Always right, and the most expensive choice. Is it worth it for a number that only informs?' : 'A decision such as “may this member borrow?” belongs here: ask the truth every time.') : ok ? 'For a shelf count, ' + v.r + ' seconds hurt nobody. Look at the curve: the first second of patience buys almost everything, the last thirty buy nothing.' : 'A banned member could borrow for up to ' + v.r + ' more seconds. Same curve, same saving, and now probably the wrong choice.'];
  } });

K.seq('s01_now', { label: 'Three ways to combine a loan with a confirmation e-mail', actors: [['c', 'Phone', 'client'], ['s', 'Shelf program', 'service'], ['d', 'Database', 'db'], ['m', 'Mail service', 'ext']], w: 720,
  scenes: [
    { t: 'All inside the request', steps: [
      { from: 'c', to: 's', msg: 'borrow “Emma”', say: 'A member borrows a book. The product also wants a confirmation e-mail.' },
      { from: 's', to: 'd', msg: 'save loan', say: 'The loan is saved in 2 ms.' },
      { from: 's', to: 'm', msg: 'send e-mail', say: 'Now the program calls the mail service, and waits.' },
      { at: 'm', msg: 'slow today: 9 s', bad: 1, say: 'The mail service has a bad day.' },
      { from: 's', to: 'c', msg: 'done, after 9 s', k: 'reply', bad: 1, say: 'The member waited nine seconds for something she did not ask for. If the mail service is down, borrowing is down.' }] },
    { t: 'Later, from memory', steps: [
      { from: 'c', to: 's', msg: 'borrow “Emma”', say: 'Second try. The same request.' },
      { from: 's', to: 'd', msg: 'save loan', say: 'The loan is saved.' },
      { at: 's', msg: 'remember in memory: mail', say: 'The program writes the e-mail on a list in memory, to send it later.' },
      { from: 's', to: 'c', msg: 'done, after 5 ms', k: 'reply', say: 'Fast answer. Everybody is happy.' },
      { at: 's', msg: 'restart for an update', k: 'crash', say: 'A normal update restarts the program. The list was in memory. The e-mail will never be sent, and nobody will know.' }] },
    { t: 'Later, from the database', steps: [
      { from: 'c', to: 's', msg: 'borrow “Emma”', say: 'Third try.' },
      { from: 's', to: 'd', msg: 'loan + “mail to send”', say: 'The loan <b>and</b> a small row “mail to send” are saved in one step: both or neither.' },
      { from: 's', to: 'c', msg: 'done, after 5 ms', k: 'reply', say: 'Still a fast answer.' },
      { at: 's', msg: 'restart for an update', k: 'crash', say: 'The same restart.' },
      { from: 's', to: 'd', msg: 'what is to send?', say: 'After the restart, a background worker asks the database what is still open.' },
      { from: 's', to: 'm', msg: 'send e-mail', say: 'The e-mail goes out, a little late. If the worker crashes after sending and before ticking the row off, it is sent twice. Workbook 08 deals with that.' }] }] });

K.fig('s01_slo', { w: 620, h: 250, label: 'One hundred requests: good, slow and failed', s: [['f', 'Requests that fail at once (5 ms)', 0, 30, 1, 0], ['w', 'Requests that are slow (900 ms)', 0, 30, 1, 4], ['l', 'The promise: a correct answer within', 100, 1000, 50, 300, x => fmt(x) + ' ms']],
  draw(v, g) {
    const u = rng(9), a = Array.from({ length: 100 }, (_, i) => (i < v.f ? [5, 'f'] : i < v.f + v.w ? [850 + 100 * u(), 's'] : [60 + 60 * u(), 'o'])), pos = Array.from({ length: 100 }, (_, i) => (i * 37) % 100);
    g.axes({ x: [0, 100], y: [0, 1050], yt: [0, 500, 1000], xl: '100 requests in the order they came', yl: 'ms', pad: [52, 16, 28, 26] });
    g.line(0, v.l, 100, v.l, PURPLE, 2, '6 4');
    a.forEach(([y, k], i) => { if (k === 'f') { const x = g.X(pos[i] + 0.5), q = g.Y(30); g.px.line(x - 4, q - 4, x + 4, q + 4, ORANGE, 2.5); g.px.line(x - 4, q + 4, x + 4, q - 4, ORANGE, 2.5); } else g.dot(pos[i] + 0.5, y, k === 's' && y > v.l ? ORANGE : BLUE, 4); });
    g.px.text(600, 16, '× failed   ● answered   - - the promise', 'end');
    const av = K.sum(a.map(x => x[0])) / 100, good = a.filter(([y, k]) => k !== 'f' && y <= v.l).length;
    return [good + '% good · average time ' + fmt(av, 0) + ' ms', v.f > 0 ? 'Every fast failure pulls the average <b>down</b>. The graph of the average improves while the service gets worse. “Good” counts only correct answers in time.' : good >= 95 ? 'At least 95 of 100 are correct and in time. A promise of “95% within ' + v.l + ' ms” is kept.' : 'Fewer than 95 of 100 are good. Now add some failures and watch the average.'];
  } });

K.flow('s01_four', { w: 660, h: 290, label: 'Four different promises of the library service',
  nodes: { ph: [75, 140, 'Phone', 'client'], sv: [270, 140, 'Shelf program', 'service'], db: [520, 70, 'Main database', 'db'], rp: [520, 215, 'Copy', 'db', 'a little behind'] },
  edges: ['ph>sv', 'sv>db', ['sv>rp', { dash: 1 }], ['db>rp', { dash: 1 }]],
  scenes: [
    { t: 'Not available', steps: [
      { t: 'The database program stops', down: 'db', note: { db: 'files intact' }, say: 'Somebody restarts the main database. Its files are fine.' },
      { t: 'Members see an error', go: ['ph>sv', 'sv>db'], msg: ['my loans?', 'read'], bad: 1, say: 'Nobody can see or borrow anything. Nothing is lost. This is a problem of <b>availability</b>: can I use it now?' },
      { t: 'Back again', up: 'db', go: ['db>sv', 'sv>ph'], msg: ['3 loans', '3 loans'], note: { db: '' }, say: 'Five minutes later everything works, and every loan is still there.' }] },
    { t: 'Not durable', steps: [
      { t: 'The disk dies', down: 'db', note: { db: 'disk destroyed' }, say: 'The disk of the main database breaks. The team starts an empty machine and loads last night’s backup.' },
      { t: 'It answers again', up: 'db', go: ['ph>sv', 'sv>db'], msg: ['my loans?', 'read'], note: { db: 'state of last night' }, say: 'The service is available again.' },
      { t: 'Today is missing', go: ['db>sv', 'sv>ph'], msg: ['2 loans', '2 loans'], bad: 1, say: 'The loan of this morning was confirmed, and it is gone. This is a problem of <b>durability</b>: does a confirmed fact survive?' }] },
    { t: 'Not consistent', steps: [
      { t: 'Borrow', go: ['ph>sv', 'sv>db'], msg: ['borrow', 'saved'], note: { db: '3 loans' }, say: 'A member borrows a third book. The main database has it safely on disk.' },
      { t: 'Look', go: ['ph>sv', 'sv>rp'], msg: ['my loans?', 'read'], note: { rp: 'still 2 loans' }, say: 'She opens “My loans” one second later. This read goes to the copy, which has not heard the news yet.' },
      { t: 'Where is my book?', go: ['rp>sv', 'sv>ph'], msg: ['2 loans', '2 loans'], bad: 1, say: 'Available, and durable, and still wrong for her. This is a question of <b>consistency</b>: what may a read see after a write?' }] },
    { t: 'The price', steps: [
      { t: 'All three improved', note: { db: 'waits for the copy', rp: 'other building' }, go: 'db>rp', msg: 'confirm', say: 'Let every write wait until the copy has it, and switch over if the main database dies. All three promises get stronger.' },
      { t: 'And the bill', hot: ['db', 'rp'], note: { db: 'twice the machines', rp: 'someone on call' }, say: 'Two machines instead of one, about 1 ms more for each write, and people who practise the switch. <b>Cost</b> is the fourth promise: what may it take, in money and in work?' }] }] });

K.fig('s01_rpo', { w: 640, h: 230, label: 'A timeline with backups, a disaster and the recovery', s: [['b', 'A backup every', 1, 24, 1, 12, x => x + ' h'], ['r', 'Time to restore', 0.5, 12, 0.5, 4, x => fmt(x, 1) + ' h'], ['t', 'The disk dies at hour', 1, 30, 1, 22]],
  draw(v, g) {
    g.axes({ x: [0, 44], y: [0, 3], xt: [0, 6, 12, 18, 24, 30, 36, 42], xl: 'hours', pad: [16, 16, 16, 36] });
    const last = Math.floor(v.t / v.b) * v.b, end = v.t + v.r, y = g.Y(1.1), h = 34;
    g.px.rect(g.X(0), y, g.X(last) - g.X(0), h, GREEN, null, 0.3); g.px.rect(g.X(last), y, g.X(v.t) - g.X(last), h, ORANGE, null, 0.6); g.px.rect(g.X(v.t), y, g.X(end) - g.X(v.t), h, PURPLE, null, 0.45); g.px.rect(g.X(end), y, g.X(44) - g.X(end), h, GREEN, null, 0.12);
    for (let x = 0; x <= v.t; x += v.b) g.px.arrow(g.X(x), y + h + 20, g.X(x), y + h + 2, GREEN, 2);
    g.px.line(g.X(v.t), 40, g.X(v.t), y + h, 'var(--red)', 3); g.px.text(g.X(v.t), 32, 'disk dies', 'middle', true);
    g.legend([['kept', GREEN], ['lost for ever', ORANGE], ['not usable', PURPLE]], 68, 24);
    const lost = v.t - last;
    return ['Lost: ' + (lost ? fmt(lost, 0) + ' h of data' : 'nothing, by luck') + ' · down for ' + fmt(v.r, 1) + ' h', (lost ? '' : 'This time the backup had just finished. ') + 'In the worst case the disk dies just before the next backup, so this plan can only promise: RPO ' + v.b + ' h, RTO ' + fmt(v.r, 1) + ' h plus the time until somebody notices.'];
  } });

const NINES = [['99%', 0.99], ['99.5%', 0.995], ['99.9%', 0.999], ['99.95%', 0.9995], ['99.99%', 0.9999], ['99.999%', 0.99999]];
K.fig('s01_budget', { w: 620, h: 130, label: 'An error budget being used up', pick: [['n', 'Target over 30 days', NINES.map(x => x[0]), 2]], s: [['k', 'Bad updates this month', 0, 8, 1, 2], ['m', 'Minutes until each one is rolled back', 1, 60, 1, 12]],
  draw(v, g) {
    const B = 43200 * (1 - NINES[v.n][1]), used = v.k * v.m, f = used / B, W = 560;
    g.px.text(30, 26, 'Allowed bad minutes: ' + fmt(B, 1), 'start', true); g.px.rect(30, 40, W, 34, GREEN, null, 0.2); g.px.rect(30, 40, Math.min(1, f) * W, 34, ORANGE, null, 0.7);
    g.px.text(30, 100, f > 1 ? 'spent ' + fmt(f, 1) + ' times over' : fmt(f * 100, 0) + '% spent', 'start');
    return ['Used ' + fmt(used, 0) + ' of ' + fmt(B, 1) + ' minutes', f > 1 ? 'The promise is broken for this month. The usual agreement: stop new features and work on reliability until the budget recovers.' : f > 0.6 ? 'Little is left. Slow down risky changes.' : 'There is room. An unused budget is permission to change things faster.'];
  } });

K.fig('s01_reqdraw', { w: 660, h: 300, label: 'The architecture that a set of requirements asks for',
  pick: [['m', 'If one machine dies', ['we may stop for an hour', 'we keep working'], 0], ['g', 'If a whole region is lost', ['restore from backup within a day', 'go on within minutes, a few seconds may be lost', 'go on within minutes, nothing may be lost'], 0]],
  s: [['w', 'A write must be confirmed within', 5, 200, 5, 50, x => x + ' ms'], ['r', 'Reads per second at the peak', 0, 5, 1, 1, x => fmt([10, 100, 1000, 10000, 50000, 100000][x])]],
  draw(v, g) {
    const R = [10, 100, 1000, 10000, 50000, 100000][v.r], app = Math.max(v.m ? 2 : 1, Math.ceil(R / 1000 / 0.6)), rep = Math.max(v.m ? 1 : 0, Math.ceil(R / 20000) - 1);
    const box = (x, y, w, h, t, c, sub) => { g.px.rect(x, y, w, h, 'var(--paper)'); g.px.rect(x, y, w, h, c, null, 0.2); g.px.text(x + w / 2, y + (sub ? 18 : 25), t, 'middle', true, 13); if (sub) g.px.text(x + w / 2, y + 34, sub, 'middle', false, 12); };
    g.px.rect(10, 26, 400, 262, MUTED, null, 0.07); g.px.text(20, 20, 'Region 1', 'start', true);
    const lb = app > 1; if (lb) { box(24, 130, 90, 42, 'Splitter', BLUE); g.px.arrow(116, 151, 146, 151, MUTED); }
    box(148, 124, 106, 54, 'Program', BLUE, '× ' + app); g.px.arrow(256, 140, 296, 104, MUTED); box(298, 72, 100, 54, 'Database', GREEN, 'writes'); if (rep) { box(298, 196, 100, 54, 'Copies', GREEN, '× ' + rep + (v.m ? ', stand-by' : '')); g.px.arrow(348, 128, 348, 194, MUTED); g.px.arrow(256, 162, 296, 210, MUTED); }
    if (v.g) { g.px.rect(440, 26, 210, 262, MUTED, null, 0.07); g.px.text(450, 20, 'Region 2', 'start', true); box(490, 72, 110, 54, 'Database', GREEN, v.g === 2 ? 'confirms writes' : 'a few s behind'); box(490, 196, 110, 54, 'Program', BLUE, 'waiting to start'); g.px.arrow(400, 99, 488, 99, v.g === 2 ? ORANGE : MUTED, 3); g.px.text(444, 88, v.g === 2 ? '+80 ms' : '', 'middle', true, 12); }
    else box(490, 196, 130, 54, 'Backup', GREEN, 'another city, nightly');
    const clash = v.g === 2 && v.w < 85;
    return [clash ? 'Impossible: these two wishes fight each other' : app + ' program cop' + (app > 1 ? 'ies' : 'y') + ', ' + (1 + rep + (v.g ? 1 : 0)) + ' database' + (1 + rep + (v.g ? 1 : 0) > 1 ? 's' : ''), clash ? '“Nothing may be lost with the region” means that every write waits for the other region, about 80 ms away. “Confirmed within ' + v.w + ' ms” cannot be true at the same time. One of the two has to change, and that is a talk with the product owner.' : (v.m ? 'Keeping on working after a loss needs a second one of everything. ' : 'One of everything is enough: an hour to rebuild is allowed. ') + (R >= 50000 ? 'Reads are now more than one database should carry, so copies serve them. Are old answers allowed?' : R >= 1000 ? 'The programs need several copies, the database is still comfortable.' : 'The load decides nothing here. Only the failure wishes shape this drawing.')];
  } });
}
