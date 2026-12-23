{
const { fmt, big, bytes, dur, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const rng = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const lg = x => fmt(10 ** x);

/* ================= Unit 3: numbers ================= */
const SHAPES = [
  t => 0.18 + 0.82 * Math.exp(-((t - 19.5) ** 2) / 14) + 0.45 * Math.exp(-((t - 12) ** 2) / 12),
  t => 1 + 0.22 * Math.sin((t - 9) / 24 * 2 * Math.PI),
  t => 0.3 + 0.35 * Math.exp(-((t - 15) ** 2) / 20) + 9 * Math.exp(-((t - 20) ** 2) / 0.08)];
const NORM = SHAPES.map(f => { let s = 0; for (let i = 0; i < 2400; i++) s += f(i / 100); return s / 2400; });
K.fig('s01_day', { w: 620, h: 270, label: 'Requests per second over one day', s: [['u', 'People active on a day', 4, 8, 0.5, 6, x => big(10 ** x)], ['a', 'Requests per person', 5, 50, 5, 20]], pick: [['k', 'When do they come?', ['one country: evenings', 'the whole world', 'a sale that opens at 20:00'], 0]],
  draw(v, g) {
    const day = 10 ** v.u * v.a, av = day / 86400, f = t => av * SHAPES[v.k](t) / NORM[v.k]; let pk = 0; for (let i = 0; i <= 2400; i++) pk = Math.max(pk, f(i / 100));
    g.axes({ x: [0, 24], y: [0, pk * 1.12], xt: [0, 4, 8, 12, 16, 20, 24], xl: 'hour of the day', yl: 'requests per second', pad: [20, 16, 28, 36] });
    g.area(f, 0, 24, BLUE, 0.18); const p = []; for (let i = 0; i <= 960; i++) p.push([i / 40, f(i / 40)]); g.path(p, BLUE, 3);
    g.line(0, av, 24, av, PURPLE, 2, '6 4'); g.text(0.3, av + pk * 0.03, 'average ' + fmt(av, 0) + '/s', 'start', true); g.line(0, pk, 24, pk, ORANGE, 2, '6 4'); g.text(0.3, pk * 0.93, 'peak ' + fmt(pk, 0) + '/s', 'start', true);
    return [big(day) + ' requests per day · peak = ' + fmt(pk / av, 1) + ' × average', ['Nobody reads at 4 in the morning, so the evening has to carry more. A factor of 2 to 5 is a usual first guess for one country.', 'When it is night here it is day there. Worldwide services have flatter days, but each single region still has its own peak.', 'The same number of requests per day, and a completely different system. The average tells you almost nothing here. Ask about events before you ask about products.'][v.k]];
  } });

K.fig('s01_amp', { label: 'The work behind one page view', s: [['p', 'Page views per second at the peak', 100, 5000, 100, 1200], ['q', 'Database queries per page', 1, 40, 1, 6], ['h', 'Answered from a copy', 0, 99, 1, 0, x => x + '%'], ['l', 'Loans per second at the peak', 5, 200, 5, 20], ['r', 'Rows written per loan', 1, 8, 1, 3], ['i', 'Indexes on each table', 0, 6, 1, 3], ['c', 'Database copies', 0, 4, 1, 2]],
  draw(v, g) {
    const rd = v.p * v.q, db = rd * (1 - v.h / 100), rows = v.l * v.r, wr = rows * (1 + v.i), all = wr * (1 + v.c);
    g.table(['What', 'Calculation', 'Per second'], [['Queries asked', v.p + ' × ' + v.q, fmt(rd, 0)], ['Queries that reach the database', fmt(rd, 0) + ' × ' + (100 - v.h) + '%', '<b>' + fmt(db, 0) + '</b>'], ['Rows written', v.l + ' × ' + v.r, fmt(rows, 0)], ['Rows and index entries written', fmt(rows, 0) + ' × (1 + ' + v.i + ')', '<b>' + fmt(wr, 0) + '</b>'], ['The same on all machines', fmt(wr, 0) + ' × (1 + ' + v.c + ')', fmt(all, 0)]]);
    return ['One page view = ' + fmt(v.q * (1 - v.h / 100), 2) + ' database reads · one loan = ' + fmt(all / v.l, 0) + ' small writes', db > 20000 ? 'That is a lot of queries for one database. First look at the queries per page, then at copies.' : 'Comfortable for one database. The factor behind each request matters more than the number of requests.'];
  } });

K.fig('s01_store', { w: 620, h: 260, label: 'Stored bytes growing over the years', s: [['n', 'New rows per day', 3, 9, 0.5, 5.5, x => big(10 ** x)], ['b', 'Bytes per row', 50, 2000, 50, 100, x => fmt(x) + ' B'], ['x', 'Indexes and empty space add', 0, 200, 10, 100, x => x + '%'], ['c', 'Copies of everything', 1, 5, 1, 3]],
  draw(v, g) {
    const one = y => 10 ** v.n * 365 * y * v.b * (1 + v.x / 100), T = one(5) * v.c, un = T >= 1e15 ? [1e15, 'PB'] : T >= 1e12 ? [1e12, 'TB'] : [1e9, 'GB'], top = T / un[0];
    g.axes({ x: [0, 5], y: [0, top * 1.1], xt: [0, 1, 2, 3, 4, 5], yt: [0, top / 2, top].map(x => K.round(x, x > 20 ? 0 : 2)), xl: 'years', yl: un[1], pad: [60, 90, 28, 36] });
    g.curve(y => one(y) * v.c / un[0], ORANGE, 3); g.curve(y => one(y) / un[0], BLUE, 3); g.text(5.06, top, 'all copies', 'start', true); if (v.c > 1) g.text(5.06, one(5) / un[0], 'one copy', 'start', true);
    if (8e12 / un[0] < top * 1.1 && 8e12 / un[0] > top * 0.05) { g.line(0, 8e12 / un[0], 5, 8e12 / un[0], PURPLE, 2, '6 4'); g.text(0.08, 8e12 / un[0] + top * 0.03, 'one 8 TB disk', 'start', true); }
    return ['After 5 years: ' + bytes(one(5)) + ' in one copy, ' + bytes(T) + ' in all', one(5) < 2e12 ? 'One copy fits on a single ordinary SSD with room to spare. Size is no reason to split this data.' : one(5) < 8e12 * 3 ? 'One copy still fits into one big machine. Backups and restores now take hours, so plan them.' : 'Too much for one comfortable machine. Do you really need every row for five years?'];
  } });

K.fig('s01_net', { w: 620, h: 150, label: 'How full a network cable gets', s: [['r', 'Answers per second', 1, 5, 0.25, 3, x => fmt(10 ** x, 0)], ['s', 'Size of one answer', 0, 4, 0.25, 1.25, x => bytes(1000 * 10 ** x)]], pick: [['l', 'Cable', ['1 Gbit/s', '10 Gbit/s', '25 Gbit/s', '100 Gbit/s'], 1]],
  draw(v, g) {
    const L = [1, 10, 25, 100][v.l] * 1e9, B = 10 ** v.r * 1000 * 10 ** v.s, f = B * 8 / L, W = 560;
    g.px.text(30, 28, bytes(B) + ' per second × 8 = ' + big(B * 8) + 'bit per second', 'start', true); g.px.rect(30, 44, W, 36, BLUE, null, 0.12); g.px.rect(30, 44, Math.min(1, f) * W, 36, f > 0.7 ? ORANGE : BLUE, null, 0.7); [0, 0.5, 1].forEach(x => g.px.text(30 + x * W, 102, x * 100 + '%', 'middle')); g.px.text(310, 132, 'share of the cable in use', 'middle');
    return [f > 1 ? 'Needs ' + fmt(f, 1) + ' cables like this' : 'The cable is ' + fmt(f * 100, 1) + '% full', f > 1 ? 'The answers do not fit. Make them smaller, or let somebody nearer to the users deliver the big files.' : f > 0.7 ? 'Above 70% short bursts already have to wait. Treat this as full.' : 'Did you remember the factor 8? Files are counted in bytes, cables in bits.'];
  } });

K.fig('s01_machine', { w: 620, h: 230, label: 'Four limits of one machine', s: [['c', 'Processor time per request', 0.1, 50, 0.1, 5, x => fmt(x, 1) + ' ms'], ['n', 'Cores', 2, 64, 2, 16], ['d', 'SSD reads per request', 0, 200, 5, 20], ['k', 'Size of the answer', 1, 1000, 1, 40, x => x + ' KB'], ['m', 'Memory held per request', 0.1, 50, 0.1, 5, x => fmt(x, 1) + ' MB'], ['w', 'Time a request stays inside', 10, 2000, 10, 100, x => fmt(x) + ' ms']],
  draw(v, g) {
    const L = [['Processor', v.n * 1000 / v.c], ['SSD', v.d ? 200000 / v.d : Infinity], ['Network', 1.25e9 / (v.k * 1000)], ['Memory', 32000 / v.m / (v.w / 1000)]], min = Math.min(...L.map(x => x[1])), X = x => 110 + 420 * Math.max(0.01, Math.min(1, (Math.log10(x) - 1) / 6));
    [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7].forEach(t => { g.px.line(X(t), 16, X(t), 180, 'var(--gl)'); g.px.text(X(t), 200, big(t)); }); g.px.text(320, 222, 'requests per second it would allow');
    L.forEach(([t, x], i) => { const y = 24 + i * 40, on = x === min; g.px.text(100, y + 19, t, 'end', on); g.px.rect(112, y, X(x) - 112, 28, on ? ORANGE : BLUE, null, on ? 0.75 : 0.3); g.px.text(Math.min(X(x) + 8, 536), y + 19, isFinite(x) ? big(x) : 'no limit', 'start', on); });
    return [fmt(min, 0) + ' requests per second, limited by the ' + L.find(x => x[1] === min)[0].toLowerCase(), 'The shortest bar decides. Improving any other bar changes nothing. Assumed: an SSD with 200,000 small reads per second, a 10 Gbit/s cable, 32 GB of memory. Plan to use about 60% of the shortest bar.'];
  } });

K.fig('s01_fleet', { w: 620, h: 220, label: 'Servers spread over zones', s: [['p', 'Requests per second at the peak', 200, 20000, 200, 1200, x => fmt(x)], ['c', 'One server can do (at 100%)', 100, 5000, 100, 800, x => fmt(x)]], pick: [['z', 'Zones', ['1', '2', '3', '4'], 2], ['x', 'Today', ['a normal day', 'one zone is lost'], 0]],
  draw(v, g) {
    const z = v.z + 1, need = Math.ceil(v.p / (0.8 * v.c)), per = z > 1 ? Math.ceil(need / (z - 1)) : need, N = per * z, W = 580 / z, alive = v.x ? z - 1 : z, use = alive ? v.p / (alive * per * v.c) : Infinity, cols = Math.max(4, Math.ceil(Math.sqrt(per * W / 130))), sz = Math.min(34, (W - 24) / cols, 130 / Math.ceil(per / cols));
    for (let i = 0; i < z; i++) { const dead = v.x && i === z - 1, x0 = 20 + i * W; g.px.rect(x0, 34, W - 12, 150, dead ? ORANGE : MUTED, null, 0.08); g.px.text(x0 + (W - 12) / 2, 26, 'Zone ' + (i + 1) + (dead ? ': lost' : ''), 'middle', true); for (let k = 0; k < per; k++) g.px.rect(x0 + 8 + (k % cols) * sz, 44 + Math.floor(k / cols) * sz, sz - 4, sz - 4, dead ? MUTED : BLUE, null, dead ? 0.15 : 0.25 + 0.6 * Math.min(1, use)); }
    g.px.text(310, 208, per + ' in each zone, ' + N + ' in total', 'middle');
    return [isFinite(use) ? (v.x ? N - per + ' of ' + N : N) + ' servers, each ' + fmt(use * 100, 0) + '% busy' : 'Everything is down', !isFinite(use) ? 'One zone means one common fate. No number of servers inside it helps.' : v.x ? 'The rest carries the whole load and stays below 80%. That is what the spare servers were for.' : 'Sized for the bad day: with one zone gone, the others must stay below 80%. More zones need fewer spares. Compare 2 with 4.'];
  } });

K.fig('s01_range', { w: 620, h: 250, label: 'The spread of an estimate built from uncertain guesses', s: [['a', 'Active share, wrong by up to', 1, 10, 0.5, 3, x => '× ' + x], ['b', 'Requests per person, wrong by up to', 1, 10, 0.5, 2, x => '× ' + x], ['c', 'Peak factor, wrong by up to', 1, 10, 0.5, 2, x => '× ' + x], ['d', 'Milliseconds per request, wrong by up to', 1, 10, 0.5, 5, x => '× ' + x]],
  draw(v, g) {
    const names = ['the active share', 'the requests per person', 'the peak factor', 'the milliseconds per request'], F = [v.a, v.b, v.c, v.d], L = F.map(f => Math.log(f) ** 2), tot = Math.sqrt(K.sum(L)), all = F.reduce((x, y) => x * y, 1), mid = 12, sd = Math.max(tot / 1.645, 0.02);
    const X = x => Math.log10(x); g.axes({ x: [-1.5, 3.6], y: [0, 1.15], pad: [20, 16, 20, 40], zero: false }); [0.1, 1, 10, 100, 1000].forEach(t => { g.px.text(g.X(X(t)), 227, fmt(t)); g.px.line(g.X(X(t)), 20, g.X(X(t)), 210, 'var(--gl)'); }); g.px.text(310, 246, 'servers needed (each step is × 10)');
    const f = x => Math.exp(-(((x - X(mid)) * Math.LN10) ** 2) / (2 * sd * sd)), lo = mid / Math.exp(tot), hi = mid * Math.exp(tot);
    g.area(f, X(lo), X(hi), BLUE, 0.25); g.curve(f, BLUE, 3); g.line(X(mid), 0, X(mid), 1.05, ORANGE, 2.5); g.text(X(mid), 1.08, 'best guess 12', 'middle', true);
    const m = L.indexOf(Math.max(...L)), sh = K.sum(L) ? L[m] / K.sum(L) : 0;
    return ['Between ' + fmt(lo, 1) + ' and ' + fmt(hi, 0) + ' servers (nine times out of ten)', sh ? 'If every guess were wrong in the same direction you would be off by × ' + fmt(all, 0) + '. Errors partly cancel, so × ' + fmt(Math.exp(tot), 1) + ' is realistic. Most of the doubt, ' + fmt(sh * 100, 0) + '%, comes from ' + names[m] + '. Measure that one first.' : 'You claim to know everything exactly. Really?'];
  } });

K.design('s01_weather', { title: 'Weather stations: numbers first', minutes: 20,
  brief: '<p>A country runs 50,000 small weather stations. Each one sends a reading every 10 seconds: station number, time, and eight measured values. Two million people look at the weather map or at a station’s graph on a normal day, about four times each. On stormy days it is twenty times the usual peak. Raw readings are wanted for one year.</p><p>Do not draw boxes yet. Find out with arithmetic what kind of problem this is.</p>',
  phases: [
    { t: 'Clarify', min: 3, ask: 'Which four questions change the design most? Give your assumption for each.', look: ['May a reading be lost or arrive late? (a gap of one reading, or a station that was offline)', 'How fresh must the map be: seconds or minutes?', 'Who needs raw readings after a day, and at which precision?', 'Do graphs over months need every point or an hourly value?'],
      model: '<p>My assumptions, to be confirmed: one lost reading of 10 seconds is harmless, an hour is not, so stations keep the last hours and send them again. The map may be one minute old. Researchers want raw data as files, not through the app. The app shows raw points for the last day and hourly minimum, average and maximum for anything older.</p>' },
    { t: 'Rates', min: 4, ask: 'Readings per second? Look-ups per second on average, and at a stormy peak? Which side is bigger?', look: ['50,000 / 10 = 5,000 readings per second, constant day and night', '2 million × 4 = 8 million look-ups per day, about 93 per second', 'A usual peak factor (say 4), then × 20 on stormy days: several thousand per second', 'The writes are steady, the reads are wild'],
      model: '<p>Writes: 50,000 / 10 = <b>5,000 per second</b>, all day. Reads: 8,000,000 / 86,400 ≈ <b>93 per second</b> on average, perhaps 370 at a normal evening peak and 20 × 370 ≈ <b>7,400 per second</b> in a storm. On a normal day this is one of the rare systems with more writes than reads.</p>' },
    { t: 'Bytes', min: 5, ask: 'How big is one reading? How much per day and per year? How much for hourly values?', look: ['8 values × 4 bytes + time 8 + station 4 = 44 bytes, say 60 with overhead', '432 million rows per day, about 26 GB per day', 'About 9.5 TB per year raw, before indexes and copies', 'Hourly values: 438 million rows per year, tens of GB'],
      model: '<p>One reading: 8 × 4 + 8 + 4 = 44 bytes, I plan with 60. Per day 5,000 × 86,400 = 432 million rows ≈ <b>26 GB</b>. Per year ≈ <b>9.5 TB</b> for one copy without indexes. Hourly values: 50,000 × 24 × 365 = 438 million rows of about 120 bytes ≈ <b>53 GB per year</b>. The table that people really look at is about 180 times smaller than the raw data.</p>' },
    { t: 'What kind of problem is it?', min: 5, ask: 'Which number is uncomfortable for one ordinary database? What is the smallest design that respects it?', look: ['5,000 separate commits per second is heavy; writing in groups of 100 to 1,000 makes it easy', 'The storm peak is about the same map for everybody: one copy, refreshed every minute, serves all', 'Raw data goes to cheap files, split by day, so a whole day can be deleted at once', 'Only hourly values and the last day stay in the database'],
      model: '<p>Neither the CPU nor the network is a problem: 5,000 × 60 B = 0.3 MB/s. The uncomfortable parts are 5,000 single commits per second and 9.5 TB of raw rows. So: collect readings for one second and write them as one group (1 to 10 commits per second). Keep the last day and the hourly values in one database, about 26 GB + 53 GB. Append raw data to compressed files per day in cheap storage. The map is one small file, recomputed every minute; 7,400 requests per second for the same file are easy for a cache.</p><p>Two program copies, one database with a stand-by, a file store. No more boxes, until a number asks for one.</p>' },
    { t: 'Change your mind', min: 3, ask: 'Which new facts would change this design?', look: ['Readings every second instead of every 10 (ten times the rate and the bytes)', 'Storm warnings within 5 seconds (then waiting and grouping need a limit)', 'Everybody may query raw data of the whole year in the app', 'Legal duty to keep raw data for 10 years'],
      model: '<p>One reading per second would mean 95 TB per year and a real discussion about storage formats (Workbook 10). Alarms within 5 seconds need a separate fast path that looks at readings as they arrive (Workbook 08). If the public may explore raw data freely, I need a database made for time series or columns. Each of these is a question for the customer, not a guess by me.</p>' }] });

/* ================= Unit 4: inside one server ================= */
// One core. Each request: a ms of computing, w ms of waiting for the database, b ms of computing. At most `cap` requests inside.
const runCore = (n, a, w, b, cap) => {
  const R = Array.from({ length: n }, () => []), ready = [], back = []; let t = 0, inside = 0, next = 0, done = 0, busy = 0;
  const admit = () => { while (inside < cap && next < n) { ready.push([next, 0, t]); R[next].push(['line', 0, t]); inside++; next++; } };
  admit();
  while (done < n) {
    back.sort((x, y) => x[1] - y[1]); while (back.length && back[0][1] <= t + 1e-9) { const [i, at] = back.shift(); ready.push([i, 1, at]); }
    if (!ready.length) { t = back[0][1]; continue; }
    const [i, ph, since] = ready.shift(), d = ph ? b : a; if (t > since + 1e-9) R[i].push(['cpuq', since, t]);
    R[i].push(['cpu', t, t + d]); t += d; busy += d;
    if (!ph) { R[i].push(['db', t, t + w]); back.push([i, t + w]); } else { R[i].end = t; done++; inside--; admit(); }
  }
  return { R, end: t, busy };
};
K.fig('s01_time', { w: 640, h: 300, label: 'Ten requests on one processor core', s: [['n', 'Requests arriving together', 1, 12, 1, 10], ['w', 'Waiting for the database', 0, 60, 5, 30, x => x + ' ms'], ['k', 'Threads in the pool', 1, 12, 1, 4]], pick: [['m', 'The server works', ['one request after the other', 'with a pool of threads', 'with an event loop'], 0]],
  draw(v, g) {
    const x = runCore(v.n, 4, v.w, 2, [1, v.k, 99][v.m]), top = Math.max(60, x.end), X = t => 74 + 550 * t / top, h = Math.min(19, 210 / v.n), C = { line: [MUTED, 0.13], cpu: [BLUE, 0.9], db: [PURPLE, 0.25], cpuq: [ORANGE, 0.6] };
    x.R.forEach((r, i) => { g.px.text(66, 40 + i * h + h * 0.7, 'request ' + (i + 1), 'end', false, 11); r.forEach(([k, a, b]) => g.px.rect(X(a), 40 + i * h, Math.max(0, X(b) - X(a) - 0.5), h - 4, C[k][0], null, C[k][1])); });
    const y = 48 + v.n * h; g.px.text(66, y + 13, 'processor', 'end', true, 11); x.R.forEach(r => r.forEach(([k, a, b]) => { if (k === 'cpu') g.px.rect(X(a), y, Math.max(1, X(b) - X(a) - 0.5), 16, BLUE, null, 0.9); }));
    for (let i = 0; i <= 4; i++) g.px.text(X(top * i / 4), 292, fmt(top * i / 4, 0) + (i === 4 ? '' : ''), i === 4 ? 'end' : 'middle'); g.px.text(40, 292, 'ms', 'end');
    g.legend([['computing', BLUE], ['waiting for the database', PURPLE], ['waiting for the processor', ORANGE], ['not started', MUTED]], 18, 80);
    return ['All done after ' + fmt(x.end, 0) + ' ms · processor busy ' + fmt(100 * x.busy / x.end, 0) + '% of the time', ['The processor sleeps while the database thinks. Everybody else queues outside.', 'Up to ' + v.k + ' requests are inside. While one waits, another computes. More threads help until the processor has no gaps left.', 'Everybody may start at once. The waits overlap, and only the computing has to take turns.'][v.m] + ' Computing alone needs ' + v.n * 6 + ' ms, and no method gets below that on one core.'];
  } });

K.trace('s01_loop', { code: `
def loop():
    while True:
        event = next_event()  # sleeps
        if event.kind == "new request":
            r = event.request
            open_requests[r.id] = r
            db.ask(r.query, tag=r.id)
        elif event.kind == "db answer":
            r = open_requests.pop(event.tag)
            r.reply(render(event.rows))`, steps: [
  { line: 3, vars: { open_requests: '{}', 'thread is': 'sleeping' }, say: 'There is one thread and one loop. With nothing to do it sleeps and costs nothing.' },
  { line: [4, 5, 6], vars: { event: 'new request A', open_requests: '{A}', 'thread is': 'working' }, say: 'Request A arrives. The loop writes down that A is open.' },
  { line: 7, vars: { event: 'new request A' }, say: 'It sends A’s question to the database and does <b>not</b> wait. The line returns after a few microseconds. This is called a <b>non-blocking</b> call.' },
  { line: [4, 5, 6, 7], vars: { event: 'new request B', open_requests: '{A, B}' }, say: 'Request B arrives 1 ms later. A is still waiting for its rows. The same thread starts B.' },
  { line: 3, vars: { event: 'none', 'thread is': 'sleeping' }, say: 'Two requests are open, and no thread is blocked. With 10,000 open requests this picture is the same, only the list is longer.' },
  { line: [8, 9], vars: { event: 'db answer for B', open_requests: '{A}', 'thread is': 'working' }, say: 'B’s rows arrive first. Order does not matter, because each answer carries a tag.' },
  { line: 10, vars: { event: 'db answer for B' }, say: '<code>render</code> is computing. During these milliseconds the loop can do nothing else. Remember this line: the next lesson is about it.' },
  { line: [8, 9, 10], vars: { event: 'db answer for A', open_requests: '{}' }, say: 'Then A’s rows. Both are answered, by one thread.' }] });

K.fig('s01_block', { w: 620, h: 260, label: 'Waiting times of small requests around one heavy request', s: [['h', 'One heavy request computes for', 0, 800, 50, 400, x => x + ' ms'], ['r', 'Small requests per second (1 ms each)', 20, 400, 20, 100]], pick: [['m', 'The heavy work runs', ['on the event loop', 'on the loop, in pieces of 5 ms', 'on another core'], 0]],
  draw(v, g) {
    const pts = [], gap = 1000 / v.r; let free = 0, heavy = v.h, H0 = 300, hd = null;
    for (let i = 0; i * gap < 1500; i++) {
      const at = i * gap; let t = Math.max(free, at);
      if (v.m === 0 && heavy && at >= H0) { t = Math.max(free, H0) + heavy; hd = t; heavy = 0; t = Math.max(t, at); }
      if (v.m === 1 && heavy > 0 && at >= H0) { const s0 = Math.max(free, at - gap, H0); let f = s0; while (heavy > 0 && f < at) { f += 5; heavy -= 5; } if (heavy <= 0) hd = f; t = Math.max(f, at); }
      if (v.m === 2 && heavy) { hd = H0 + heavy; heavy = 0; }
      free = t + 1; pts.push([at, free - at]);
    }
    const mx = Math.max(...pts.map(p => p[1])), top = Math.max(20, mx * 1.15);
    g.axes({ x: [0, 1500], y: [0, top], xt: [0, 300, 600, 900, 1200, 1500], yt: [0, Math.round(top / 2), Math.round(top)], xl: 'when the small request arrived (ms)', yl: 'its answer time (ms)', pad: [52, 16, 28, 36] });
    if (v.h) { g.px.line(g.X(300), 28, g.X(300), 224, 'var(--red)', 2, '4 4'); g.px.text(g.X(300) + 6, 38, 'heavy request starts', 'start', true); }
    pts.forEach(([x, y]) => g.dot(x, y, y > 50 ? ORANGE : BLUE, 3.5));
    const bad = pts.filter(p => p[1] > 50).length;
    return [bad + ' small requests waited more than 50 ms · worst ' + fmt(mx, 0) + ' ms', !v.h ? 'No heavy request, no problem.' : v.m === 0 ? 'One request computed. Everybody else stood still behind it, although each of them needs only 1 ms.' : v.m === 1 ? 'The heavy work lets others pass after every 5 ms. It finishes later itself' + (hd ? ', after ' + fmt(hd - 300, 0) + ' ms' : '') + '. The small ones hardly notice.' : 'The loop stays free. Only this choice really adds computing power.'];
  } });

K.fig('s01_pool', { w: 620, h: 170, label: 'Database connections opened by all program copies together', s: [['n', 'Program copies', 1, 40, 1, 6], ['p', 'Connections per copy', 1, 50, 1, 10], ['q', 'One query takes', 1, 50, 1, 5, x => x + ' ms'], ['u', 'Extra copies during an update', 0, 100, 10, 50, x => x + '%']],
  draw(v, g) {
    const T = v.n * v.p, U = Math.ceil(v.n * (1 + v.u / 100)) * v.p, max = 200, use = 34, top = Math.max(260, U * 1.08), X = x => 30 + 560 * x / top;
    g.px.rect(30, 46, X(U) - 30, 34, ORANGE, null, 0.35); g.px.rect(30, 46, X(T) - 30, 34, BLUE, null, 0.7); g.px.text(30, 36, T + ' on a normal day, ' + U + ' during an update', 'start', true);
    g.px.line(X(use), 44, X(use), 100, GREEN, 3); g.px.text(X(use) + 6, 104, 'about ' + use + ' can really work at once (16 cores)', 'start'); g.px.line(X(max), 44, X(max), 122, 'var(--red)', 3); g.px.text(X(max) + 6, 128, 'limit ' + max, 'start', true); g.px.text(310, 160, 'open connections at the database', 'middle');
    return ['One copy can send ' + fmt(v.p * 1000 / v.q, 0) + ' queries per second', U > max ? 'During an update the database refuses connections. The update itself causes the outage.' : T > use * 3 ? 'Far more connections than the database can work on. They do not make it faster; they queue inside it and use memory.' : v.p * 1000 / v.q < 500 ? 'A small pool with slow queries is a bottleneck of its own. The program waits for a connection while the database is idle.' : 'Reasonable. Each copy has enough, and all of them together leave the database room to breathe.'];
  } });

K.fig('s01_little', { w: 620, h: 290, label: 'People in a museum, drawn as bars over time', s: [['a', 'People arriving per hour', 2, 12, 1, 6], ['w', 'Average stay', 20, 120, 10, 60, x => x + ' min'], ['t', 'Count at minute', 0, 240, 5, 120]],
  draw(v, g) {
    const u = rng(3), N = v.a * 4, P = Array.from({ length: N }, (_, i) => [i * 60 / v.a + 30 / v.a, v.w * (0.5 + u())]), h = Math.min(18, 196 / N), X = m => 30 + 560 * m / 300;
    [0, 60, 120, 180, 240, 300].forEach(m => { g.px.line(X(m), 22, X(m), 236, 'var(--gl)'); g.px.text(X(m), 254, String(m)); }); g.px.text(310, 280, 'minutes since opening; each bar is one visit');
    let inside = 0; P.forEach(([a, w], i) => { const on = a <= v.t && a + w > v.t; inside += on; g.px.rect(X(a), 26 + i * h, X(Math.min(300, a + w)) - X(a), h - 2, on ? ORANGE : BLUE, fmt(w, 0) + ' min', on ? 0.85 : 0.3); });
    g.px.line(X(v.t), 18, X(v.t), 240, PURPLE, 2.5);
    return ['Inside at minute ' + v.t + ': ' + inside + ' · the law says ' + v.a + '/h × ' + fmt(v.w / 60, 2) + ' h = ' + fmt(v.a * v.w / 60, 1) + ' on average', 'Cut the picture into horizontal bars: people × stay. Cut it into vertical slices: people inside × time. Both add up to the same area. That is the whole proof.'];
  } });

K.anim('s01_backlog', { w: 620, h: 270, every: 200, label: 'Useful answers per second during an overload', s: [['a', 'Requests arriving per second', 50, 300, 10, 130], ['t', 'Users give up after', 1, 5, 1, 2, x => x + ' s']], pick: [['m', 'The line in front of the server', ['has no limit', 'holds at most 50, the rest is refused at once'], 0]],
  start: () => ({ q: [], n: 0, tick: 0, good: [], waste: [], no: 0, gone: 0 }),
  tick(s, v) {
    let k = v.a / 10; s.tick++; if (v.m) { const room = Math.max(0, 50 - s.n); s.no = Math.max(0, k - room); k = Math.min(k, room); } else s.no = 0;
    s.q.push([s.tick, k]); s.n += k; let c = 10, g = 0, w = 0;
    while (c > 1e-9 && s.q.length) { const h = s.q[0], d = Math.min(c, h[1]); if ((s.tick - h[0]) / 10 <= v.t) g += d; else w += d; h[1] -= d; c -= d; s.n -= d; if (h[1] < 1e-9) s.q.shift(); }
    s.good.push(g * 10); s.waste.push(w * 10); if (s.good.length > 120) { s.good.shift(); s.waste.shift(); }
  },
  draw(v, g, s) {
    g.axes({ x: [0, 120], y: [0, 125], xt: [0, 40, 80, 120], yt: [0, 50, 100], xl: 'last 12 seconds, in tenths', yl: 'answers per second', pad: [46, 16, 48, 36] });
    g.legend([['useful: the user is still there', GREEN], ['wasted: the user has left', ORANGE]], 16, 52);
    g.path(s.waste.map((y, i) => [i, y]), ORANGE, 3, '6 4'); g.path(s.good.map((y, i) => [i, y]), GREEN, 3.5);
    const good = s.good.length ? s.good[s.good.length - 1] : 0, wait = s.n / 100;
    return [fmt(s.n, 0) + ' in the line · wait ' + fmt(wait, 1) + ' s · ' + fmt(good, 0) + ' useful answers/s', !s.tick ? 'The server can do 100 per second, for ever. Predict: what happens to the useful answers at 130 arrivals per second?' : v.m ? (v.a > 100 ? fmt(s.no * 10, 0) + ' per second are refused at once. All others get an answer in time. The server works at its full 100.' : 'No overload, nothing is refused.') : wait > v.t ? 'The server works at 100%, and every answer goes to somebody who has already left. Full speed, zero use.' : v.a > 100 ? 'The line grows. For now everybody still gets an answer in time. Keep running.' : 'Arrivals below capacity: all is well.'];
  } });

const erlC = (c, rho) => { const a = c * rho; let t = 1, s = 1; for (let k = 1; k < c; k++) { t *= a / k; s += t; } const last = t * a / c / (1 - rho); return last / (s + last); };
const respF = (c, rho) => 1 + erlC(c, rho) / (c * (1 - rho));
K.fig('s01_knee', { w: 620, h: 280, label: 'Average answer time against utilisation', s: [['r', 'Busy share of the servers', 0.05, 0.98, 0.01, 0.6, x => fmt(x * 100, 0) + '%'], ['c', 'Servers behind one line', 1, 16, 1, 1], ['s', 'One request needs', 1, 50, 1, 10, x => x + ' ms']],
  draw(v, g) {
    g.axes({ x: [0, 1], y: [0, 20], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 5, 10, 15, 20], xl: 'busy share', yl: 'answer time ÷ working time', pad: [40, 16, 28, 36] });
    g.curve(x => 1 / (1 - x), SOFT, 3, null, 0, 0.95); if (v.c > 1) g.text(0.8, 6.2, '1 server', 'end');
    g.curve(x => respF(v.c, Math.max(0.001, x)), BLUE, 3.5, null, 0, 0.985); const y = respF(v.c, v.r); g.line(v.r, 0, v.r, Math.min(20, y), ORANGE, 1.5, '4 4'); g.dot(v.r, Math.min(20, y), ORANGE, 8);
    return ['Average answer after ' + fmt(y * v.s, y * v.s < 10 ? 1 : 0) + ' ms, of which ' + fmt((y - 1) * v.s, 1) + ' ms are waiting', v.c === 1 ? 'With one server the factor is 1 ÷ (1 − busy share). From 50% to 60% almost nothing happens. From 90% to 95% the time doubles.' : 'With ' + v.c + ' servers behind one shared line, the bend comes later and is sharper. Big groups may run hotter than small ones.'];
  } });

K.fig('s01_tail', { w: 620, h: 270, label: 'Chance that a page meets at least one slow answer', s: [['n', 'Calls that one page waits for', 1, 200, 1, 30], ['p', 'One call is slow in', 0, 3, 0.5, 2, x => '1 of ' + fmt(10 ** x, 0)]], pick: [['h', 'Help', ['none', 'if an answer is late, ask a second copy too'], 0]],
  draw(v, g) {
    const p0 = Math.min(0.5, 1 / 10 ** v.p), p = v.h ? p0 * p0 : p0, f = n => 100 * (1 - (1 - p) ** n), f0 = n => 100 * (1 - (1 - p0) ** n);
    g.axes({ x: [0, 200], y: [0, 100], xt: [0, 50, 100, 150, 200], yt: [0, 25, 50, 75, 100], xl: 'calls per page', yl: '% of pages that are slow', pad: [46, 16, 28, 36] });
    if (v.h) g.curve(f0, SOFT, 3); g.curve(f, BLUE, 3.5); g.line(v.n, 0, v.n, f(v.n), ORANGE, 1.5, '4 4'); g.dot(v.n, f(v.n), ORANGE, 8);
    return [fmt(f(v.n), 1) + '% of the pages are slow', '1 − (1 − ' + K.n(p, 6) + ')^' + v.n + '. ' + (v.h ? 'Both copies must be slow at the same moment, so the chance is squared. This only works if their troubles are independent.' : f(v.n) > 50 ? 'What is rare for one call is normal for this page.' : 'Now add calls, as a growing product does every quarter.')];
  } });
}
