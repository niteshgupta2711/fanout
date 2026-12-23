{
const { fmt, big, bytes, dur, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const min30 = a => (1 - a) * 43200;
const down = m => (m >= 1440 ? fmt(m / 1440, 1) + ' days' : m >= 90 ? fmt(m / 60, 1) + ' hours' : m >= 1 ? fmt(m, 1) + ' minutes' : fmt(m * 60, m * 60 < 10 ? 2 : 0) + ' seconds');

/* ================= Unit 5: growing ================= */
K.flow('s01_scale', { w: 680, h: 300, label: 'Growing by a bigger machine or by more machines',
  nodes: { ph: [55, 150, 'Phone', 'client'], lb: [255, 150, 'Splitter', 'lb', 'load balancer'], a: [440, 75, 'Program A', 'service'], b: [440, 225, 'Program B', 'service'], db: [615, 150, 'Database', 'db'] },
  edges: ['ph>lb', 'lb>a', 'lb>b', 'a>db', 'b>db'],
  scenes: [
    { t: 'Bigger machine', nodes: { b: [440, 225, '(not there)', 'ext'], a: [440, 75, 'Program', 'service', '4 → 32 cores'] }, steps: [
      { t: 'Same drawing', go: ['ph>lb', 'lb>a', 'a>db'], msg: ['search', 'search', 'read'], say: 'Nothing in the code changes. The machine has eight times as many cores. This is <b>vertical scaling</b>, or scaling up.' },
      { t: 'Still one', down: 'a', go: 'lb>a', bad: 1, msg: 'search', say: 'It is one machine, so it is one accident. The biggest server in the world also has a power plug.' }] },
    { t: 'More copies, private memory', steps: [
      { t: 'Choose a book', go: ['ph>lb', 'lb>a'], msg: ['add “Emma”', 'add “Emma”'], note: { a: 'list: Emma' }, say: 'Two copies of the program now. A member puts a book on her list, and copy A keeps the list in its own memory.' },
      { t: 'Next tap', go: ['ph>lb', 'lb>b'], msg: ['show my list', 'show my list'], note: { b: 'list: ?' }, say: 'The next request goes to copy B. That is the splitter’s job: share the work.' },
      { t: 'Empty', go: ['b>lb', 'lb>ph'], msg: ['empty', 'empty'], bad: 1, say: 'B has never heard of this list. Now and then the book is there, now and then it is gone. Such bugs are hard to find on a developer’s laptop, because there is only one copy.' }] },
    { t: 'More copies, shared state', steps: [
      { t: 'Save it outside', go: ['ph>lb', 'lb>a', 'a>db'], msg: ['add “Emma”', 'add “Emma”', 'save list'], note: { db: 'list: Emma' }, say: 'The program keeps nothing for later. What must be remembered goes into the shared database.' },
      { t: 'Any copy will do', go: ['ph>lb', 'lb>b', 'b>db'], msg: ['show my list', 'show my list', 'read list'], say: 'B reads the same list. Such a program is called <b>stateless</b>. This is <b>horizontal scaling</b>, or scaling out.' },
      { t: 'A copy dies', down: 'a', go: ['ph>lb', 'lb>b', 'b>db'], msg: ['show my list', 'show my list', 'read list'], say: 'Nobody notices. Copies can be added, replaced and thrown away.' },
      { t: 'What is left', hot: ['db'], note: { db: 'one of a kind' }, say: 'All the difficulty has moved into one box. The database is now the limit and the accident. That is progress: one hard problem in one known place.' }] }] });

K.fig('s01_bottle', { w: 620, h: 250, label: 'The capacity of each stage against the load', s: [['l', 'Requests arriving per second', 200, 6000, 200, 2400, x => fmt(x)], ['n', 'Program copies (500/s each)', 1, 14, 1, 3], ['p', 'Connections per copy', 1, 30, 1, 4], ['h', 'A request holds a connection for', 2, 40, 2, 10, x => x + ' ms'], ['d', 'The database can do', 500, 8000, 500, 3000, x => fmt(x) + '/s']],
  draw(v, g) {
    const S = [['Program copies', v.n * 500], ['Connections', v.n * v.p * 1000 / v.h], ['Database', v.d]], out = Math.min(v.l, ...S.map(x => x[1])), top = Math.max(v.l, ...S.map(x => Math.min(x[1], 9000))) * 1.06, X = x => 140 + 450 * Math.min(x, top) / top, m = S.reduce((a, b) => (b[1] < a[1] ? b : a));
    S.forEach(([t, c], i) => { const y = 36 + i * 54, on = c === m[1] && c < v.l; g.px.text(130, y + 22, t, 'end', on); g.px.rect(140, y, X(c) - 140, 34, on ? ORANGE : BLUE, null, on ? 0.6 : 0.2); g.px.rect(140, y, X(Math.min(out, c)) - 140, 34, on ? ORANGE : BLUE, null, 0.45); g.px.text(X(c) - 8, y + 22, fmt(c, 0) + '/s', 'end', true); });
    g.px.line(X(v.l), 22, X(v.l), 200, PURPLE, 3, '6 4'); g.px.text(Math.min(X(v.l), 540), 16, 'load ' + fmt(v.l), 'middle', true); g.px.text(365, 226, 'what each stage can pass, in requests per second');
    return [fmt(out, 0) + ' of ' + fmt(v.l) + ' requests per second get through', m[1] >= v.l ? 'Every stage is wider than the load. Adding anything now would only cost money.' : 'The narrowest stage is: ' + m[0].toLowerCase() + '. Widen it and look for the next one. Widening any other stage changes nothing.'];
  } });

/* The story of Shelf, drawn from the number of members */
const shelf = m => {
  const P = m * 0.1 * 20 / 86400 * 5, L = m / 30 / 86400 * 5, x = { P, L, net: P * 610e3 * 8 };
  x.pair = m >= 1e5; x.prog = x.pair ? 3 * Math.max(1, Math.ceil(Math.ceil(P / 640) / 2)) : 1; x.cdn = x.net > 1e9; x.reads = P * 6; x.cache = x.reads > 20000; x.dbr = x.reads * (x.cache ? 0.2 : 1); x.rep = x.dbr > 20000 ? Math.ceil(x.dbr / 20000) : 0; x.cells = m >= 5e8;
  return x;
};
const growDraw = Lay => (v, g) => {
  const m = 10 ** v.m, x = shelf(m), fresh = [];
  const box = (k, t, c, sub, now) => { const [bx, by, bw = 100, bh = 48] = Lay[k]; g.px.rect(bx, by, bw, bh, 'var(--paper)'); g.px.rect(bx, by, bw, bh, c, null, now ? 0.5 : 0.18); g.px.text(bx + bw / 2, by + (sub ? 20 : bh / 2 + 5), t, 'middle', true, 13); if (sub) g.px.text(bx + bw / 2, by + 37, sub, 'middle', false, 12); };
  const arrow = (a, b, c = MUTED) => { const A = Lay[a], B = Lay[b], w = q => q[2] || 100, h = q => q[3] || 48, ca = [A[0] + w(A) / 2, A[1] + h(A) / 2], cb = [B[0] + w(B) / 2, B[1] + h(B) / 2], cut = (P, q, T) => { const ux = T[0] - P[0], uy = T[1] - P[1], t = Math.min(ux ? (w(q) / 2 + 4) / Math.abs(ux) : 9, uy ? (h(q) / 2 + 4) / Math.abs(uy) : 9); return [P[0] + ux * t, P[1] + uy * t]; }; const p = cut(ca, A, cb), q = cut(cb, B, ca); g.px.arrow(p[0], p[1], q[0], q[1], c, 2); };
  const near = lim => m >= lim && m < lim * 3.3;
  if (x.cells) { const c = Lay.cell; for (const d of [16, 8, 0]) g.px.rect(c[0] - d, c[1] - d, c[2], c[3], PURPLE, null, d ? 0.1 : 0.05); g.px.text(c[0] + 6, c[1] + c[3] - 8, 'one of these for each part of the world', 'start', true, 12); }
  box('us', 'Members', MUTED, big(m)); 
  if (x.pair) { box('lb', 'Splitter', BLUE, '', near(1e5)); arrow('us', 'lb'); arrow('lb', 'pr'); } else arrow('us', 'pr');
  box('pr', m < 5e3 ? 'One laptop' : 'Program', BLUE, m < 5e3 ? 'program' : '× ' + x.prog); box('db', 'Database', GREEN, m < 5e3 ? 'same laptop' : x.L < 1 ? (x.L * 60 < 2 ? 'few loans' : fmt(x.L * 60, 0) + ' loans/min') : fmt(x.L, 0) + ' loans/s'); arrow('pr', 'db');
  if (x.pair) { box('sb', 'Stand-by', GREEN, 'takes over', near(1e5)); arrow('db', 'sb'); }
  if (x.cdn) { box('cd', 'CDN', ORANGE, 'book covers', near(1.8e6)); arrow('us', 'cd'); }
  if (x.cache) { box('ca', 'Cache', ORANGE, 'shelf counts', near(28.8e6)); arrow('pr', 'ca'); }
  if (x.rep) { box('rp', 'Copies', GREEN, '× ' + x.rep + ' for reading', near(1.44e8)); arrow('pr', 'rp'); }
  const why = m < 5e3 ? 'One library. Fewer than one request per second. A laptop and a nightly backup are the right design.' : m < 1e5 ? 'A town. Still tiny. One rented machine and a backup in another building. Resist everything else.' : m < 1.8e6 ? 'A city depends on it now. The load is a joke, ' + fmt(x.P, 0) + ' requests per second. The <b>promise</b> forces the first new boxes: one dead machine must not close thirty libraries.' : m < 28.8e6 ? 'The covers need ' + fmt(x.net / 1e9, 1) + ' Gbit/s. That number brings the CDN. The database still smiles.' : m < 1.44e8 ? fmt(x.reads, 0) + ' reads per second are more than we plan for one database (20,000). Most of them ask for the same popular books, so a cache takes about 80% of them.' : m < 5e8 ? 'Even after the cache ' + fmt(x.dbr, 0) + ' reads per second remain. Reading copies share them. All loans still go to one database: ' + fmt(x.L, 0) + ' per second.' : 'People on other continents wait for the ocean, laws keep data at home, and one mistake would hit everybody. Loans never cross countries, so the whole system is simply repeated.';
  return ['At the peak: ' + (x.P < 10 ? fmt(x.P, 1) : fmt(x.P, 0)) + ' requests and ' + (x.L < 10 ? fmt(x.L, 2) : fmt(x.L, 0)) + ' loans per second', why];
};
K.fig('s01_grow', { w: 660, h: 300, label: 'Shelf from one laptop to a billion members', s: [['m', 'Members', 3, 9, 0.1, 8.2, x => big(10 ** x, 10 ** x < 1e4 ? 1 : 0)]],
  draw: growDraw({ us: [14, 126], lb: [150, 126, 86], pr: [272, 126], db: [416, 126, 108], sb: [550, 126, 96], cd: [14, 24], ca: [272, 24, 106], rp: [416, 226, 118], cell: [140, 16, 512, 280] }) });
const AV = [['99%', 0.99], ['99.5%', 0.995], ['99.9%', 0.999], ['99.95%', 0.9995], ['99.99%', 0.9999]];
K.fig('s01_avail', { w: 640, h: 230, label: 'Parts in a row, and copies next to each other', pick: [['a', 'Each single box works', AV.map(x => x[0] + ' of the time'), 2]], s: [['n', 'Parts that are all needed', 1, 10, 1, 4], ['c', 'Copies of each part (one is enough)', 1, 4, 1, 1]],
  draw(v, g) {
    const a = AV[v.a][1], part = 1 - (1 - a) ** v.c, all = part ** v.n, step = 600 / v.n, w = Math.min(54, step - 14);
    for (let i = 0; i < v.n; i++) { const x = 20 + step * (i + 0.5); for (let k = 0; k < v.c; k++) g.px.rect(x - w / 2, 108 - v.c * 22 + k * 44, w, 34, k ? GREEN : BLUE, null, k ? 0.3 : 0.5); if (i) g.px.arrow(x - step + w / 2 + 2, 103, x - w / 2 - 2, 103, MUTED, 1.5); }
    g.px.text(320, 216, v.n + ' in a row' + (v.c > 1 ? ', each with ' + v.c + ' copies' : ''), 'middle', true);
    return [fmt(all * 100, 5) + '% · about ' + down(min30(all)) + ' of failure in 30 days', v.c === 1 ? 'In a row the working shares are multiplied. ' + v.n + ' good parts make one part that is about ' + v.n + ' times worse.' : 'With copies the <b>failing</b> shares are multiplied. This looks wonderful, and it assumes that copies never fail for the same reason. Read the next lesson before you believe it.'];
  } });

K.fig('s01_corr', { w: 620, h: 270, label: 'Downtime against the number of copies, with common causes', s: [['b', 'Share of failures that hit all copies at once', 0, 30, 1, 10, x => x + '%']], pick: [['p', 'One copy is down', ['1% of the time', '0.1% of the time'], 0]],
  draw(v, g) {
    const p = [0.01, 0.001][v.p], b = v.b / 100, ind = n => p ** n, real = n => b * p + ((1 - b) * p) ** n, lo = -10;
    const Y = q => 26 + 190 * (Math.log10(q) + 1) / (lo + 1), y0 = 216;
    [[0.1, '3 days'], [0.001, '43 min'], [1e-5, '26 s'], [1e-7, '0.3 s'], [1e-9, '3 ms']].forEach(([q, t]) => { if (!t) return; g.px.line(86, Y(q), 600, Y(q), 'var(--gl)'); g.px.text(80, Y(q) + 4, t, 'end'); });
    for (let n = 1; n <= 4; n++) { const x = 130 + (n - 1) * 120; g.px.rect(x - 30, Y(Math.max(2e-10, ind(n))), 32, y0 - Y(Math.max(2e-10, ind(n))), SOFT, 'if independent'); g.px.rect(x + 6, Y(Math.max(2e-10, real(n))), 32, y0 - Y(Math.max(2e-10, real(n))), ORANGE, 'with common causes', 0.7); g.px.text(x + 4, 236, n + (n > 1 ? ' copies' : ' copy'), 'middle', true); }
    g.px.text(12, 16, 'bad time in 30 days', 'start'); g.legend([['on paper (independent)', MUTED], ['with common causes', ORANGE]], 260, 170);
    return ['3 copies: ' + down(real(3) * 43200) + ' in 30 days, on paper ' + down(ind(3) * 43200), b === 0 ? 'Perfectly independent copies. Nobody has ever owned such a system.' : 'The common causes alone give ' + down(b * p * 43200) + '. No number of copies gets below that floor. From here on, work on the common causes.'];
  } });

K.fig('s01_usl', { w: 620, h: 280, label: 'Throughput against the number of machines', s: [['a', 'Share of work that cannot be split', 0, 20, 1, 5, x => x + '%'], ['b', 'Cost of every pair agreeing', 0, 0.5, 0.05, 0.1, x => fmt(x, 2) + '%'], ['n', 'Machines', 1, 64, 1, 16]],
  draw(v, g) {
    const a = v.a / 100, b = v.b / 100, am = n => n / (1 + a * (n - 1)), us = n => n / (1 + a * (n - 1) + b * n * (n - 1)), top = 24;
    g.axes({ x: [1, 64], y: [0, top], xt: [1, 16, 32, 48, 64], yt: [0, 8, 16, 24], xl: 'machines', yl: 'times the work of one machine', pad: [40, 16, 48, 36], zero: false });
    g.curve(n => n, MUTED, 2, '6 4', 1, 24); g.curve(n => Math.min(24, am(n)), PURPLE, 2.5); g.curve(n => Math.min(24, us(n)), BLUE, 3.5); g.dot(v.n, Math.min(24, us(v.n)), ORANGE, 8); g.legend([['perfect', MUTED], ['one part in a row (Amdahl)', PURPLE], ['plus agreeing (USL)', BLUE]], 16, 50);
    const best = b ? Math.sqrt((1 - a) / b) : Infinity;
    return [v.n + ' machines do the work of ' + fmt(us(v.n), 1), !b && !a ? 'A perfect world: no shared part and nothing to agree on.' : b && v.n > best ? 'You are past the top at about ' + fmt(best, 0) + ' machines. Every further machine makes the whole system <b>slower</b>, because agreeing eats more than the new machine brings.' : b ? 'The best point is at about ' + fmt(best, 0) + ' machines. After it the curve falls.' : 'Without the cost of agreeing the curve flattens at ' + fmt(1 / a, 0) + ', and never falls.'];
  } });

K.flow('s01_cap', { w: 680, h: 300, label: 'Two sites that cannot talk to each other',
  nodes: { a: [80, 80, 'Ana', 'client'], n: [290, 80, 'Site North', 'db'], s: [290, 220, 'Site South', 'db'], b: [80, 220, 'Ben', 'client'], x: [560, 150, 'Last copy of “Emma”', 'ext', 'one real book'] },
  edges: ['a>n', 'b>s', 'n>s'],
  scenes: [
    { t: 'Connected', steps: [
      { t: 'Ana borrows', go: ['a>n', 'n>s'], msg: ['borrow', 'lent to Ana'], note: { n: 'lent', s: 'lent' }, say: 'North tells South before it confirms. That costs one round trip on every loan, also on good days.' },
      { t: 'Ben tries', go: ['b>s', 's>b'], msg: ['borrow? already lent', ''], say: 'South knows. The answer is right.' }] },
    { t: 'Cut: stay correct', steps: [
      { t: 'The line breaks', note: { n: 'cannot reach South', s: 'cannot reach North' }, hot: ['n', 's'], say: 'An excavator cuts the cable. Both sites run perfectly. They only cannot hear each other. This is a <b>partition</b>.' },
      { t: 'Ben asks', go: 'b>s', msg: 'borrow', say: 'South does not know whether North has lent the book a second ago.' },
      { t: 'South refuses', go: 's>b', msg: '“try later”', bad: 1, say: 'It gives up <b>availability</b> to stay correct. The book cannot be lent twice. Ben is annoyed.' }] },
    { t: 'Cut: stay open', steps: [
      { t: 'The line breaks', note: { n: 'cannot reach South', s: 'cannot reach North' }, hot: ['n', 's'], say: 'The same cut.' },
      { t: 'Both say yes', go: ['a>n', 'b>s'], msg: ['borrow', 'borrow'], note: { n: 'lent to Ana', s: 'lent to Ben' }, say: 'Both sites answer. Nobody waits.' },
      { t: 'One book, two owners', hot: ['x'], note: { x: 'Ana? Ben?' }, bad: 1, say: 'It gave up <b>consistency</b>. When the cable is repaired, somebody has to solve the conflict: an apology, a second copy, a rule.' }] },
    { t: 'Cut: a smarter question', steps: [
      { t: 'Give each copy a home', note: { n: 'decides for its books', s: 'decides for its books' }, hot: ['n', 's'], say: 'Every physical book belongs to one site. Only that site may lend it.' },
      { t: 'Local loans go on', go: ['a>n', 'n>a'], msg: ['borrow? yours', ''], note: { x: 'home: North' }, say: 'Ana borrows a North book at North: works, correct, no waiting for South.' },
      { t: 'Only the rare case fails', go: ['b>s', 's>b'], msg: ['North book? later', ''], say: 'Ben wants a North book from South. Only this is refused during the cut. The law still holds. The design made its painful case small.' }] }] });

K.anim('s01_meta', { w: 620, h: 280, every: 150, label: 'A short disturbance that never ends', s: [['l', 'Real users per second (capacity: 100)', 20, 95, 5, 70], ['r', 'Tries again after 1 s without an answer', 0, 3, 1, 3]],
  start: () => ({ t: 0, q: [], n: 0, wait: [], weak: 0, stop: 0, good: [], dem: [] }),
  b: [['Block all users for 5 s', s => { s.stop = s.t + 50; }], ['Throw the waiting line away', s => { s.q = []; s.n = 0; }]],
  tick(s, v) {
    s.t++; const cap = s.t > 40 && s.t <= 80 ? 3 : 10; let inn = 0;
    const add = (k, tries) => { if (k > 1e-6) { const c = { at: s.t, k, tries }; s.q.push(c); s.wait.push(c); s.n += k; inn += k; } };
    if (s.t > s.stop) add(v.l / 10, 0);
    while (s.wait.length && s.t - s.wait[0].at >= 10) { const c = s.wait.shift(); if (c.k > 1e-6 && c.tries < v.r && s.t > s.stop) add(c.k, c.tries + 1); }
    let c = cap, ok = 0; while (c > 1e-9 && s.q.length) { const h = s.q[0], d = Math.min(c, h.k); if (s.t - h.at <= 10) ok += d; h.k -= d; c -= d; s.n -= d; if (h.k < 1e-6) s.q.shift(); }
    s.good.push(ok * 10); s.dem.push(inn * 10); if (s.good.length > 200) { s.good.shift(); s.dem.shift(); }
  },
  draw(v, g, s) {
    const off = Math.max(0, s.t - 200); g.axes({ x: [0, 200], y: [0, 400], xt: [0, 50, 100, 150, 200], yt: [0, 100, 200, 300, 400], xl: 'time, in tenths of a second', yl: 'per second', pad: [46, 16, 48, 36] });
    const a = Math.max(0, 40 - off), b = Math.max(0, 80 - off); if (b > 0) { g.px.rect(g.X(a), g.Y(400), g.X(b) - g.X(a), g.Y(0) - g.Y(400), MUTED, 'trigger', 0.14); g.px.text(g.X(a) + 4, g.Y(375), 'disk trouble: 30/s', 'start', false, 12); }
    g.line(0, 100, 200, 100, PURPLE, 2, '6 4'); g.path(s.dem.map((y, i) => [i, y]), ORANGE, 3, '6 4'); g.path(s.good.map((y, i) => [i, y]), GREEN, 3.5); g.legend([['requests arriving, repeats included', ORANGE], ['useful answers', GREEN]], 16, 50);
    const G = s.good[s.good.length - 1] || 0, D = s.dem[s.dem.length - 1] || 0;
    return [fmt(D, 0) + ' requests/s arrive, ' + fmt(G, 0) + ' useful answers/s', !s.t ? 'Capacity 100, only ' + v.l + ' real users per second. At step 40 the disk is slow for four seconds, then it is healthy again. Predict what happens after step 80.' : s.t <= 40 ? 'All is well.' : s.t <= 80 ? 'The trigger: for four seconds the server can do only 30 per second.' : D > 100 && G < v.l * 0.5 ? 'The disk is healthy again, and the service is still down. The repeats alone keep it overloaded.' : 'Recovered. ' + v.l + ' users × ' + (1 + v.r) + ' tries = ' + v.l * (1 + v.r) + ' at worst' + (v.l * (1 + v.r) > 100 ? ', above 100: it could happen again.' : ', below 100: this system always comes back.')];
  } });
}
