{
const { fmt, big } = K, pct = (x, d = 1) => fmt(100 * x, d) + '%';

/* ================= Unit 1: a second copy ================= */
K.anim('s05_repeat', { h: 250, every: 260, label: 'Database work with and without a kept answer', s: [['r', 'Page views per second', 20, 1000, 20, 400], ['t', 'Keep the answer for', 0, 60, 5, 20, x => (x ? x + ' s' : 'not at all')]],
  start: () => ({ s: 0, a: [[0, 0]], b: [[0, 0]], n: 0 }),
  tick: (st, v) => { if (st.s >= 60) return; st.s++; const last = a => a[a.length - 1][1]; st.a.push([st.s, last(st.a) + v.r * 0.025]); const again = v.t === 0 ? v.r : (st.s - 1) % v.t === 0 ? 1 : 0; st.n += again; st.b.push([st.s, last(st.b) + again * 0.025]); },
  draw(v, g, st) {
    const top = Math.max(60, v.r * 0.025 * 60);
    g.axes({ x: [0, 60], y: [0, top * 1.08], xt: [0, 15, 30, 45, 60], yt: [0, Math.round(top / 2), Math.round(top)], xl: 'seconds', yl: 'seconds of database work done so far' });
    g.path(st.a, K.ORANGE, 3); g.path(st.b, K.BLUE, 3); g.legend([['build it for every view', K.ORANGE], ['build it, then keep it', K.BLUE]], 14, 300);
    const a = st.a[st.a.length - 1][1], b = st.b[st.b.length - 1][1];
    return [st.s + ' s: ' + fmt(a, 1) + ' s of work against ' + fmt(b, 2) + ' s', st.s === 0 ? 'Each build costs 25 ms of database time. Guess the two totals after a minute, then press Run.' : v.t === 0 ? 'Nothing is kept, so both lines are the same.' : 'Every view asked the same question. The page was built ' + fmt(v.r * st.s) + ' times on the orange line and ' + st.n + (st.n === 1 ? ' time' : ' times') + ' on the blue line.'];
  } });

K.flow('s05_read', { w: 690, h: 310, label: 'A catalogue page that keeps copies in a cache', nodes: {
  user: [70, 155, 'Reader', 'client'], app: [260, 155, 'Library app', 'service'], cache: [480, 62, 'Cache', 'cache', 'copies in memory'], db: [600, 235, 'Loans DB', 'db', 'source of truth'] },
  edges: ['user>app', 'app>cache', 'app>db'],
  scenes: [
    { t: 'Hit', steps: [
      { t: 'Ask', go: 'user>app', msg: 'is book 812 in?', say: 'A reader opens the page of book 812.', note: { cache: '812 → on shelf', db: '812: on shelf' } },
      { t: 'Look at the copy', go: 'app>cache', msg: 'book:812 ?', say: 'The app asks the cache for the key <code>book:812</code>. This costs about 1 ms.' },
      { t: 'Hit', go: ['cache>app', 'app>user'], msg: ['on shelf', 'on shelf'], say: 'The copy is there. That is a <b>hit</b>. The database did nothing at all.' }] },
    { t: 'Miss', steps: [
      { t: 'Look at the copy', go: 'app>cache', msg: 'book:812 ?', say: 'Same question, but this time the cache is empty.', note: { db: '812: on shelf' } },
      { t: 'Miss', go: 'cache>app', msg: 'nothing here', say: 'No copy. That is a <b>miss</b>. It says nothing about the book: only that nobody kept an answer.' },
      { t: 'Ask the source', go: 'app>db', msg: 'SELECT …', say: 'The app reads the real record. This costs about 25 ms.' },
      { t: 'Keep a copy', go: ['db>app', 'app>cache'], msg: ['on shelf', 'keep for 60 s'], say: 'It answers the reader and leaves a copy for the next one.', note: { cache: '812 → on shelf' } }] },
    { t: 'A wrong hit', steps: [
      { t: 'The world changes', say: 'Somebody borrows book 812 at the desk. The database knows. The copy does not.', note: { cache: '812 → on shelf', db: '812: ON LOAN' }, hot: ['db'] },
      { t: 'A fast answer', go: 'cache>app', msg: 'on shelf', say: 'The next reader gets a hit. It is quick, cheap and wrong.', bad: 1 },
      { t: 'Until when?', go: 'app>user', msg: 'on shelf', say: 'The answer stays wrong until the copy is thrown away. In this design that happens at most 60 seconds after it was made.', bad: 1 }] }] });

K.fig('s05_hitrate', { h: 260, label: 'Average wait against hit rate', s: [['h', 'Hit rate', 50, 100, 1, 90, x => x + '%'], ['c', 'Cache lookup', 0.5, 10, 0.5, 2, x => x + ' ms'], ['d', 'Source lookup', 10, 200, 5, 40, x => x + ' ms']],
  draw(v, g) {
    const f = h => v.c + (1 - h / 100) * v.d, top = f(50), h = v.h;
    g.axes({ x: [50, 101], y: [0, top * 1.1], xt: [50, 60, 70, 80, 90, 100], yt: [0, Math.round(top / 2), Math.round(top)], xl: 'hit rate (%)', yl: 'average wait (ms)' });
    g.curve(f, K.BLUE, 3, null, 50, 100); g.line(50, v.c, 100, v.c, K.GREEN, 1.5, '5 4'); g.dot(h, f(h), K.ORANGE, 8);
    g.px.text(g.X(52), g.Y(v.c) - 9, 'nothing can go below the cache itself', 'start');
    return ['average = ' + fmt(v.c) + ' + ' + fmt(1 - h / 100, 2) + ' × ' + v.d + ' = ' + fmt(f(h), 2) + ' ms', h === 100 ? 'No misses at all: only the cache lookup is left. Real systems never get here.' : 'But nobody waits the average. ' + h + ' of 100 requests wait ' + fmt(v.c) + ' ms and ' + (100 - h) + ' of 100 wait ' + fmt(v.c + v.d) + ' ms.' + (h < 95 ? ' The slowest 5% are all misses.' : ' The slowest 1% ' + (h < 99 ? 'are still all misses.' : 'are where the misses hide.'))];
  } });

K.fig('s05_load', { h: 270, label: 'Database load against hit rate', s: [['r', 'Reads per second', 5000, 100000, 5000, 40000, x => big(x)], ['h', 'Hit rate today', 81, 99.5, 0.5, 95, x => x + '%'], ['l', 'Points lost', 0, 10, 0.5, 5, x => x + ' points']],
  draw(v, g) {
    const lo = Math.max(70, v.h - v.l), a = v.r * (1 - v.h / 100), b = v.r * (1 - lo / 100), top = v.r * 0.3;
    g.axes({ x: [70, 100.5], y: [0, top * 1.06], xt: [70, 75, 80, 85, 90, 95, 100], yt: [0, top / 2, top], xl: 'hit rate (%)', yl: 'reads per second at the database', pad: [62, 16, 24, 34] });
    g.curve(h => v.r * (1 - h / 100), K.BLUE, 3, null, 70, 100);
    g.line(v.h, 0, v.h, a, K.GREEN, 6); g.line(lo, 0, lo, b, K.ORANGE, 6); g.dot(v.h, a, K.GREEN, 7); g.dot(lo, b, K.ORANGE, 7);
    g.legend([['today', K.GREEN], ['after the drop', K.ORANGE]], 14, 330);
    return [fmt(a) + ' → ' + fmt(b) + ' reads per second: ' + fmt(b / a, 1) + ' times the load', v.l === 0 ? 'Move “Points lost” and watch the ratio, not the distance.' : 'The database never sees hits. It sees the misses, and those went from ' + fmt(100 - v.h, 1) + '% to ' + fmt(100 - lo, 1) + '% of the traffic.' + (v.h >= 99 ? ' The better the cache, the more violent a small drop becomes.' : '')];
  } });

{
  const N = { br: [70, 70, 'Browser', 'client', 'one person'], cdn: [240, 70, 'CDN', 'cdn', 'one city'], gw: [410, 70, 'Gateway', 'lb', 'all users'], app: [600, 70, 'App process', 'service', 'own memory'], red: [330, 235, 'Shared cache', 'cache', 'all app servers'], db: [600, 235, 'Database', 'db', 'pages in memory'] };
  const E = ['br>cdn', 'cdn>gw', 'gw>app', 'app>red', 'app>db'];
  const S = [
    ['Browser', [], 'br', 'The browser kept the file. No network at all. Saves everything, but only for this one person, and you cannot reach in and delete it.'],
    ['CDN', ['br>cdn'], 'cdn', 'A <b>CDN</b> (content delivery network) is a set of servers close to users. A copy near the reader saves the long trip and all of your servers. It is shared, so only public answers may live here.'],
    ['Gateway', ['br>cdn', 'cdn>gw'], 'gw', 'The <b>gateway</b> is the front door of your own data centre. A hit saves the application, and also skips everything the application would have done, such as counting the view.'],
    ['Process', ['br>cdn', 'cdn>gw', 'gw>app'], 'app', 'A plain dictionary in the memory of the app. It costs well under a microsecond and no network. Every server has its own, and it is empty after each deploy.'],
    ['Shared', ['br>cdn', 'cdn>gw', 'gw>app', 'app>red'], 'red', 'One cache next to the app servers, such as Redis or Memcached. About half a millisecond away. One server fills it, all servers use it.'],
    ['Buffer pool', ['br>cdn', 'cdn>gw', 'gw>app', 'app>db'], 'db', 'The database keeps recently used disk pages in memory (its <b>buffer pool</b>). A hit saves the disk read. The query itself still has to be parsed, planned and run.']];
  K.flow('s05_where', { w: 690, h: 305, label: 'Six places where an answer can be kept', nodes: N, edges: E,
    scenes: S.map(([t, path, id, say]) => ({ t, steps: [{ t: 'Before', say: 'Suppose the copy is kept at: ' + t.toLowerCase() + '. How far does the request travel, and which boxes do no work?', note: { [id]: 'copy is here' }, hot: [id] }, { t: 'Answered at: ' + t.toLowerCase(), go: path, msg: path.map((_, i) => (i === path.length - 1 && t !== 'Buffer pool' ? 'hit' : t === 'Buffer pool' && i === path.length - 1 ? 'SELECT' : '')), hot: [id], say }] })) });
}

K.fig('s05_local', { h: 230, label: 'Refills at the database, own copies against a shared cache', s: [['n', 'App servers', 1, 200, 1, 40], ['t', 'Copies live for', 1, 120, 1, 10, x => x + ' s']],
  draw(v, g) {
    const R = 50000, K0 = 2000, per = R / K0, own = R / (1 + per / v.n * v.t), one = R / (1 + per * v.t), top = Math.max(own, one, 1000);
    [['Each server keeps its own', own, K.ORANGE, 60], ['One shared cache', one, K.BLUE, 135]].forEach(([t, x, c, y]) => { g.px.text(20, y - 12, t, 'start', true); g.px.rect(20, y, 470, 24, K.SOFT, null, 0.35); g.px.rect(20, y, Math.max(2, 470 * x / top), 24, c, null, 0.75); g.px.text(500, y + 17, fmt(x, 0) + ' refills/s', 'start', true); });
    g.px.text(20, 200, '50,000 reads per second spread over 2,000 pages (25 per second for each page)', 'start');
    return ['Hit rate: own copies ' + pct(1 - own / R) + ', shared ' + pct(1 - one / R), v.n === 1 ? 'With one server there is no difference. Now add servers.' : 'Each server sees only 25 ÷ ' + v.n + ' = ' + fmt(per / v.n, 2) + ' reads per second for a page, so its copies are reused less often. The database pays ' + fmt(own / one, 1) + ' times as many refills. The shared cache pays with a network trip on every read.'];
  } });

K.sort('s05_keys', ['must be in the key', 'leave it out'], [
  ['Book page: the language it is shown in', 0, 'A French page and an English page are different answers.'],
  ['“My loans” page: the member’s ID', 0, 'Without it, one member sees another member’s loans.'],
  ['Search results: the page number', 0, 'Page 2 is a different answer from page 1.'],
  ['Book page: a tracking tag in the web address, such as utm_source', 1, 'It does not change the page. In the key it creates a new, useless copy per tag.'],
  ['Book page: the time of the request in milliseconds', 1, 'Every request would be a new key, so nothing would ever hit.'],
  ['Any page: the version of the stored format (v3)', 0, 'New code must not try to read copies written by old code.'],
  ['Public book page: the member’s ID', 1, 'The page is the same for everybody. You would store one copy per member.'],
  ['Price list: the library branch, because prices differ by branch', 0, 'It changes the answer.']]);

K.seq('s05_http', { label: 'HTTP caching: fresh, revalidated, changed', actors: [['b', 'Browser', 'client'], ['s', 'Library server', 'service']], row: 40, scenes: [
  { t: 'Fresh copy', steps: [
    { from: 'b', to: 's', msg: 'GET /books/812', say: 'First visit. The browser has nothing.' },
    { from: 's', to: 'b', msg: '200 · 38 KB · max-age=60 · ETag "v7"', k: 'reply', say: 'The server sends the page, says “you may reuse this for 60 seconds”, and gives it a name tag: the <b>ETag</b> <code>"v7"</code>.' },
    { at: 'b', msg: '20 s later: use my copy', say: '20 seconds is less than 60. The browser shows its copy and sends nothing. Cost: zero.' }] },
  { t: 'Old but unchanged', steps: [
    { at: 'b', msg: '90 s later: my copy is too old', say: 'The copy is <b>stale</b>: older than its allowed age. That does not mean it is wrong. The browser must ask.' },
    { from: 'b', to: 's', msg: 'GET /books/812 · If-None-Match: "v7"', say: 'It asks a cheaper question: “has anything changed since v7?”' },
    { at: 's', msg: 'current tag is "v7" too', say: 'The server compares the two tags.' },
    { from: 's', to: 'b', msg: '304 Not Modified · no body', k: 'reply', say: 'Nothing changed. A few hundred bytes instead of 38 KB, and the copy is good for another 60 seconds. The round trip still had to be made.' }] },
  { t: 'Changed', steps: [
    { from: 'b', to: 's', msg: 'GET /books/812 · If-None-Match: "v7"', say: 'The same question, but the book was borrowed in the meantime.' },
    { at: 's', msg: 'current tag is "v8"', say: 'The tags differ.' },
    { from: 's', to: 'b', msg: '200 · 38 KB · ETag "v8"', k: 'reply', say: 'A normal, full answer with the new tag. The question cost nothing extra.' }] }] });

K.sort('s05_budget', ['minutes are fine', 'a few seconds at most', 'read the source for this'], [
  ['The description text of a book', 0, 'Nobody makes a decision from a comma that was fixed two minutes ago.'],
  ['The number of people who like a review', 0, 'A count that is a little behind harms nobody.'],
  ['“3 copies on the shelf” on the search page', 1, 'Readers walk to the shelf because of it. The desk still checks before lending.'],
  ['The check at the desk: may this member borrow today?', 2, 'It is a decision with a consequence. A blocked member would walk out with the book.'],
  ['The balance used when a fine is paid', 2, 'Two payments in a row must not both see the old balance.'],
  ['The list of opening hours', 0, 'It changes a few times a year, and the change is known in advance.'],
  ['Position in the waiting list shown on a member’s page', 1, 'Members refresh it to see movement. Seconds are fine, an hour is confusing.']]);

K.fig('s05_fanout', { h: 260, label: 'Chance that a page has to wait for at least one miss', s: [['h', 'Hit rate of one lookup', 90, 99.9, 0.1, 99, x => fmt(x, 1) + '%'], ['n', 'Lookups to build one page', 1, 200, 1, 50]],
  draw(v, g) {
    const f = n => 100 * (1 - Math.pow(v.h / 100, n));
    g.axes({ x: [0, 200], y: [0, 105], xt: [0, 50, 100, 150, 200], yt: [0, 25, 50, 75, 100], xl: 'lookups per page', yl: 'pages that wait for the database (%)' });
    g.curve(f, K.BLUE, 3); g.line(v.n, 0, v.n, f(v.n), K.ORANGE, 2, '5 4'); g.dot(v.n, f(v.n), K.ORANGE, 8);
    return [fmt(f(v.n), 1) + '% of pages contain at least one miss', '1 − ' + fmt(v.h / 100, 3) + ' to the power ' + v.n + '. ' + (f(v.n) > 50 ? 'Most pages wait for the database, although almost every single lookup is a hit.' : f(v.n) > 5 ? 'The lookup looks excellent. The page does not.' : 'Here the page is almost as good as the lookup.')];
  } });

/* ================= Unit 2: keeping copies honest ================= */
K.trace('s05_aside', { label: 'Cache-aside', scenes: [
  { t: 'Read', code: `
def fare(route):
    key = "fare:v1:" + route
    copy = cache.get(key)
    if copy is not None:
        return copy
    price = db.read_fare(route)
    cache.set(key, price, ttl=300)
    return price`, steps: [
    { line: 2, vars: { route: 'harbour-airport', key: 'fare:v1:harbour-airport' }, say: 'Build the key from everything that changes the answer.' },
    { line: 3, vars: { copy: 'None' }, say: 'Look in the cache. The first caller finds nothing.' },
    { line: 6, vars: { price: '240' }, say: 'A miss. Read the database: 240 cents.' },
    { line: 7, vars: { cache: '240, expires in 300 s' }, say: 'Leave a copy, with a deadline, in <b>one</b> command. If the program died between “store” and “set the deadline”, the copy would live for ever.' },
    { line: 8, say: 'Answer. If the store in line 7 failed, the answer is still right. Log it and go on.' },
    { line: [3, 4, 5], vars: { copy: '240' }, say: 'The next caller stops here. No database.' }] },
  { t: 'Write', code: `
def change_fare(route, price):
    db.write_fare(route, price)
    cache.delete("fare:v1:" + route)`, steps: [
    { line: 1, vars: { route: 'harbour-airport', price: '260', database: '240', cache: '240' }, say: 'The bus company raises the fare to 260.' },
    { line: 2, vars: { database: '260' }, say: 'First the source of truth. Between this line and the next, readers still see 240.' },
    { line: 3, vars: { cache: 'empty' }, say: 'Then throw the copy away. The next reader will miss and fetch 260. Notice: we <b>delete</b>, we do not store 260 ourselves. Lesson 5 shows why.' }] }] });

K.seq('s05_patterns', { label: 'Four other ways to connect a cache, with their failures', row: 37, actors: [['a', 'App', 'service'], ['c', 'Cache', 'cache'], ['d', 'Database', 'db']], scenes: [
  { t: 'Read-through', steps: [
    { from: 'a', to: 'c', msg: 'get fare', say: 'The app only knows the cache.' }, { at: 'c', msg: 'miss', say: 'The cache itself has the loading code.' }, { from: 'c', to: 'd', msg: 'read', say: 'It fetches the record.' }, { from: 'd', to: 'c', msg: '240', k: 'reply', say: 'It keeps a copy …' }, { from: 'c', to: 'a', msg: '240', k: 'reply', say: '… and answers. One place for the loading rule, and a natural place to merge equal misses.' }, { at: 'c', msg: 'cache is down', k: 'crash', say: 'The failure case: the app has no other road to the data. Decide in advance whether it may go around.' }] },
  { t: 'Write-through', steps: [
    { from: 'a', to: 'c', msg: 'set 260', say: 'Every write goes through the cache.' }, { from: 'c', to: 'd', msg: 'write 260', say: 'The cache writes the database before it says “done”.' }, { from: 'd', to: 'c', msg: 'ok', k: 'reply', say: 'Database first …' }, { at: 'c', msg: 'store 260', say: '… then its own copy.' }, { from: 'c', to: 'a', msg: 'ok', k: 'reply', say: 'Reads after this are hits. The writer paid for both steps.' }, { at: 'd', msg: 'admin script sets 280', say: 'The failure case: somebody writes the database without the cache.', bad: 1 }, { from: 'c', to: 'a', msg: '260', k: 'reply', bad: 1, say: 'The cache is never told. It is only right if <b>every</b> writer uses it.' }] },
  { t: 'Write-behind', steps: [
    { from: 'a', to: 'c', msg: 'set 260', say: 'The write stops at the cache.' }, { from: 'c', to: 'a', msg: 'ok', k: 'reply', say: 'Very fast: memory only. The database will be told later, in batches.' }, { from: 'a', to: 'c', msg: 'set 270', say: 'A second change before the batch leaves. Only the last value needs to be written: that is the gain.' }, { at: 'c', msg: 'crash', k: 'crash', say: 'The failure case: the cache dies before the batch is sent.' }, { from: 'a', to: 'd', msg: 'read', say: 'After the restart the app reads the database.' }, { from: 'd', to: 'a', msg: '240', k: 'reply', bad: 1, say: 'Both writes were confirmed and both are lost. The cache had become the source of truth without anybody saying so.' }] },
  { t: 'Refresh-ahead', steps: [
    { from: 'a', to: 'c', msg: 'get fare', say: 'The copy is valid, but 270 of its 300 seconds are over.' }, { from: 'c', to: 'a', msg: '240 (hit)', k: 'reply', say: 'The caller gets the copy at once.' }, { from: 'c', to: 'd', msg: 'read, in the background', k: 'async', say: 'Meanwhile the cache fetches a new one.' }, { from: 'd', to: 'c', msg: '260', k: 'reply', say: 'Popular keys never expire under a reader.' }, { at: 'c', msg: 'also refreshes unread keys', bad: 1, say: 'The failure case: refreshing keys that nobody will read again. Tie the refresh to a real read, as here, and not to a timer over all keys.' }] }] });

K.fig('s05_ttl', { h: 260, label: 'Hit rate and database reads against TTL', s: [['l', 'Reads of this key per second', 0.05, 10, 0.05, 0.5], ['t', 'TTL', 1, 300, 1, 60, x => x + ' s']],
  draw(v, g) {
    const f = t => 100 * v.l * t / (1 + v.l * t), load = v.l / (1 + v.l * v.t);
    g.axes({ x: [0, 300], y: [0, 105], xt: [0, 60, 120, 180, 240, 300], yt: [0, 25, 50, 75, 100], xl: 'TTL (seconds)', yl: 'hit rate (%)' });
    g.curve(f, K.BLUE, 3); g.line(v.t, 0, v.t, f(v.t), K.ORANGE, 2, '5 4'); g.dot(v.t, f(v.t), K.ORANGE, 8);
    return ['hit rate ' + fmt(f(v.t), 1) + '%, one database read every ' + K.dur(1000 / load), 'In one lifetime there is 1 miss and on average ' + fmt(v.l, 2) + ' × ' + v.t + ' = ' + fmt(v.l * v.t, 1) + ' hits. ' + (f(v.t) > 97 ? 'The curve is flat here: a longer TTL buys almost nothing and makes old answers older.' : f(v.t) < 60 ? 'This key is read too rarely for this TTL. Most reads miss.' : 'You are on the bend of the curve. Try half and double.')];
  } });

{
  // reaper: keys arrive, live 20 ticks, are never read again
  const mk = () => ({ live: [], n: 0, scan: 0, h: [], u: [] }), rng = seed => { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  K.anim('s05_reaper', { h: 250, every: 200, label: 'Expired keys that still use memory', s: [['a', 'New keys per second', 20, 200, 20, 100]], pick: [['m', 'Who removes expired keys?', ['Only readers (nobody comes back)', 'A full scan every 30 s', 'Sampling: 10 times per second, 20 keys, again while over 10% are dead'], 0]],
    start: () => ({ ...mk(), t: 0, r: rng(9) }),
    tick: (s, v) => {
      s.t++; s.scan = 0; for (let i = 0; i < v.a; i++) s.live.push(s.t + 20);
      if (v.m === 1 && s.t % 30 === 0) { s.scan = s.live.length; s.live = s.live.filter(d => d > s.t); }
      if (v.m === 2) for (let round = 0; round < 10; round++) for (let k = 0; k < 100; k++) { let dead = 0; const q = Math.min(20, s.live.length); for (let i = 0; i < q; i++) { const j = Math.floor(s.r() * s.live.length); if (s.live[j] <= s.t) { dead++; s.live[j] = s.live[s.live.length - 1]; s.live.pop(); } } s.scan += q; if (dead <= 0.1 * q) break; }
      s.h.push(s.live.length); s.u.push(s.live.filter(d => d > s.t).length); if (s.h.length > 100) { s.h.shift(); s.u.shift(); }
    },
    draw(v, g, s) {
      const top = Math.max(v.a * 30, ...s.h) * 1.1, n = s.h.length;
      g.axes({ x: [0, 100], y: [0, top], xt: [0, 25, 50, 75, 100], yt: [0, Math.round(top / 2.2), Math.round(top / 1.1)], xl: 'seconds (last 100)', yl: 'keys in memory', pad: [58, 16, 24, 34] });
      g.path(s.h.map((y, i) => [i, y]), K.ORANGE, 3); g.path(s.u.map((y, i) => [i, y]), K.BLUE, 2.5, '6 4'); g.legend([['all keys', K.ORANGE], ['still valid', K.BLUE]], 14, 380);
      const all = s.h[n - 1] || 0, ok = s.u[n - 1] || 0;
      return [fmt(all) + ' keys in memory, ' + fmt(ok) + ' still valid', !s.t ? 'Each key lives 20 seconds and is never read again. Predict the orange line for each choice.' : v.m === 0 ? 'The check at read time keeps answers correct, but a key nobody reads is never removed. Memory grows for ever.' : v.m === 1 ? 'Memory follows a saw-tooth. ' + (s.scan ? 'This second the scan visited all ' + fmt(s.scan) + ' keys. With a hundred million keys that is a long pause.' : 'Between two scans the dead keys pile up.') : 'About ' + fmt(s.scan) + ' keys looked at this second. The dead share stays small (now ' + fmt(100 * (all - ok) / Math.max(1, all), 0) + '%), and no single pause is long.'];
    } });
}

K.seq('s05_delset', { label: 'Update the copy or delete it', row: 37, actors: [['w1', 'Writer 1', 'service'], ['w2', 'Writer 2', 'service'], ['d', 'Database', 'db'], ['c', 'Cache', 'cache']], w: 700, scenes: [
  { t: 'Both set', steps: [
    { from: 'w1', to: 'd', msg: 'write 260', say: 'Writer 1 changes the fare to 260.' }, { from: 'w2', to: 'd', msg: 'write 280', say: 'Writer 2 changes it to 280 a moment later. The database ends with 280, which is right.' }, { from: 'w2', to: 'c', msg: 'set 280', say: 'Writer 2 is quick and stores 280.' }, { at: 'w1', msg: 'short pause', say: 'Writer 1 was delayed by a few milliseconds: a slow network packet, or a garbage collection.' }, { from: 'w1', to: 'c', msg: 'set 260', bad: 1, say: 'Now it overwrites the copy with an older value. Database 280, cache 260, and nobody will notice until the TTL ends.' }] },
  { t: 'Both delete', steps: [
    { from: 'w1', to: 'd', msg: 'write 260', say: 'The same two writers, the same order.' }, { from: 'w2', to: 'd', msg: 'write 280', say: 'The database ends with 280.' }, { from: 'w2', to: 'c', msg: 'delete', say: 'Writer 2 removes the copy.' }, { at: 'w1', msg: 'short pause', say: 'The same delay.' }, { from: 'w1', to: 'c', msg: 'delete', say: 'Deleting twice is the same as deleting once, and the order does not matter. The next reader fetches 280.' }] },
  { t: 'Delete too early', steps: [
    { from: 'w1', to: 'c', msg: 'delete', say: 'Writer 1 deletes the copy <b>before</b> it writes the database.' }, { from: 'w2', to: 'c', msg: 'get: miss', say: 'Here the second actor is a reader. It finds nothing …' }, { from: 'w2', to: 'd', msg: 'read 240', say: '… and reads the database, which still says 240.' }, { from: 'w2', to: 'c', msg: 'set 240', say: 'It stores 240.', bad: 1 }, { from: 'w1', to: 'd', msg: 'write 260', bad: 1, say: 'Only now is the new fare written. The cache holds 240 with a full, fresh TTL. This order loses in the most ordinary timing, so write the source first.' }] }] });

K.seq('s05_race', { label: 'The stale-set race', row: 40, actors: [['r', 'Reader', 'service'], ['c', 'Cache', 'cache'], ['d', 'Database', 'db'], ['w', 'Writer', 'service']], w: 700, steps: [
  { from: 'r', to: 'c', msg: 'get fare', say: 'A reader asks for the fare. The copy expired a moment ago.' }, { from: 'c', to: 'r', msg: 'miss', k: 'reply', say: 'Nothing there.' },
  { from: 'r', to: 'd', msg: 'read → 240', say: 'It reads the old fare. This is correct at this moment.' }, { at: 'r', msg: 'pause of 30 ms', say: 'Now the reader is held up for a moment, with 240 in its hand.' },
  { from: 'w', to: 'd', msg: 'write 260', say: 'The writer changes the fare.' }, { from: 'w', to: 'c', msg: 'delete fare', say: 'It deletes the copy, exactly as it should. But there is no copy to delete.' },
  { from: 'r', to: 'c', msg: 'set 240, TTL 300 s', bad: 1, say: 'The reader wakes up and stores what it has. The delete came too early to remove it.' }, { at: 'c', msg: '240 for 300 s', bad: 1, say: 'Everyone followed the rules, and the cache is wrong for five minutes.' }] });

K.seq('s05_lease', { label: 'Two ways to refuse a late set', row: 37, actors: [['r', 'Reader', 'service'], ['c', 'Cache', 'cache'], ['d', 'Database', 'db'], ['w', 'Writer', 'service']], w: 700, scenes: [
  { t: 'Lease token', steps: [
    { from: 'r', to: 'c', msg: 'get fare', say: 'The same race, with a cache that gives out tokens.' }, { from: 'c', to: 'r', msg: 'miss, token 71', k: 'reply', say: 'On a miss the cache hands out a number, a <b>lease</b>. It remembers “71 may fill this key”.' }, { from: 'r', to: 'd', msg: 'read → 240', say: 'The reader fetches the old fare.' }, { from: 'w', to: 'd', msg: 'write 260', say: 'The writer changes it …' }, { from: 'w', to: 'c', msg: 'delete fare', say: '… and deletes. The delete also cancels token 71, although there was no copy.' }, { from: 'r', to: 'c', msg: 'set 240, token 71', bad: 1, say: 'The late set arrives with a cancelled token.' }, { at: 'c', msg: 'refused, still empty', say: 'The cache stays empty. The next reader gets a new token and fetches 260.' }] },
  { t: 'Version check', steps: [
    { from: 'r', to: 'c', msg: 'get fare', say: 'Now every row in the database has a version number that grows with each change.' }, { from: 'c', to: 'r', msg: 'miss', k: 'reply', say: 'A miss.' }, { from: 'r', to: 'd', msg: 'read → 240, v7', say: 'The value comes with its version.' }, { from: 'w', to: 'd', msg: 'write 260, v8', say: 'The change makes version 8.' }, { from: 'w', to: 'c', msg: 'put 260, v8', say: 'The writer (or a change feed) stores the new value with its version.' }, { from: 'r', to: 'c', msg: 'put 240, v7', bad: 1, say: 'The late one arrives.' }, { at: 'c', msg: '7 < 8: keep v8', say: 'The cache compares versions in one atomic step and keeps the larger. Order of arrival no longer matters.' }] }] });

K.flow('s05_cdc', { w: 700, h: 320, label: 'Invalidation by the application or by the change log', nodes: {
  app: [80, 80, 'Fare admin', 'service'], db: [290, 80, 'Fares DB', 'db', 'and its log'], cdc: [470, 235, 'Log reader', 'worker', 'keeps its place'], cache: [620, 80, 'Cache', 'cache'] },
  edges: ['app>db', ['app>cache', { bend: -62 }], 'db>cdc', 'cdc>cache'],
  scenes: [
    { t: 'App deletes', steps: [
      { t: 'Commit', go: 'app>db', msg: 'fare = 260', say: 'The program writes the new fare. The database commits.', note: { cache: 'fare 240', db: 'fare 260' } },
      { t: 'Crash', down: 'app', say: 'The program is killed before the next line: a deploy, a full memory, a pulled plug. The delete is never sent.', note: { app: 'killed' } },
      { t: 'Wrong until the TTL', hot: ['cache'], say: 'Nobody will retry the delete, because nobody knows it is missing. The cache is wrong until its TTL ends. With no TTL it is wrong for ever.', bad: 1 }] },
    { t: 'Log deletes', steps: [
      { t: 'Commit', go: 'app>db', msg: 'fare = 260', say: 'The program only writes the database.', note: { cache: 'fare 240', db: 'fare 260' } },
      { t: 'Crash, again', down: 'app', say: 'The program dies. It does not matter: its job was finished at the commit.', note: { app: 'killed' } },
      { t: 'Read the log', go: 'db>cdc', msg: 'change #9014', say: 'The database writes every committed change to a log for its own use. A separate process follows that log. This is called <b>change data capture</b> (CDC).' },
      { t: 'Delete', go: 'cdc>cache', msg: 'delete fare', say: 'It sends the delete, typically well under a second after the commit.', note: { cache: 'empty' } },
      { t: 'Remember the place', hot: ['cdc'], say: 'Only after the cache said yes does it note “done up to 9014”. If it crashes earlier, it repeats some deletes. Repeating a delete is harmless.', note: { cdc: 'done up to 9014' } }] }] });

K.seq('s05_linear', { label: 'A reader sees the future, then the past', row: 40, actors: [['a', 'Ana', 'client'], ['c', 'Cache', 'cache'], ['d', 'Database', 'db'], ['b', 'Ben', 'client']], w: 700, steps: [
  { at: 'c', msg: 'holds 240', say: 'The cache has a valid copy: 240.' }, { from: 'b', to: 'd', msg: 'write 260', say: 'Ben raises the fare. The database commits it at this moment. His delete is on its way but has not arrived.' },
  { from: 'a', to: 'd', msg: 'read → 260', say: 'Ana’s first read goes to the database, for example because this server skips the cache for one request in a hundred. She sees 260.' },
  { from: 'a', to: 'c', msg: 'read → 240', bad: 1, say: 'Her second read is a hit: 240. For Ana, time ran backwards. No single register could behave like this.' },
  { from: 'b', to: 'c', msg: 'delete', say: 'Now the delete arrives. The window was a few milliseconds, but it existed, and no order of these steps removes it.' }] });

K.seq('s05_region', { label: 'Writing from a region with a lagging replica', row: 37, w: 720, actors: [['u', 'App in Asia', 'service'], ['c', 'Cache in Asia', 'cache'], ['r', 'Replica in Asia', 'db'], ['m', 'Main DB, Europe', 'db']], scenes: [
  { t: 'Plain delete', steps: [
    { from: 'u', to: 'm', msg: 'write 260 (150 ms)', say: 'All writes go to the main database, far away.' }, { from: 'u', to: 'c', msg: 'delete fare', say: 'The app removes its local copy.' }, { from: 'u', to: 'c', msg: 'get: miss', say: 'The next request misses …' }, { from: 'u', to: 'r', msg: 'read → 240', bad: 1, say: '… and reads the local replica, which has not heard of the change yet.' }, { from: 'u', to: 'c', msg: 'set 240', bad: 1, say: 'The old value goes back into the cache with a full TTL.' }, { from: 'm', to: 'r', msg: 'replicate 260', k: 'async', say: 'The replica catches up a second later. The cache does not know.' }] },
  { t: 'Remote marker', steps: [
    { from: 'u', to: 'c', msg: 'put marker “fare”', say: 'First leave a note: “the local replica may be behind for this key”.' }, { from: 'u', to: 'm', msg: 'write 260', say: 'Write to the main database. The change carries the name of the marker.' }, { from: 'u', to: 'c', msg: 'delete fare', say: 'Delete the local copy.' }, { from: 'u', to: 'c', msg: 'get: miss, marker!', say: 'A miss, and the marker is there.' }, { from: 'u', to: 'm', msg: 'read → 260 (150 ms)', say: 'So this read goes to the main database. Slow, but right.' }, { from: 'm', to: 'r', msg: 'replicate 260', k: 'async', say: 'The replica catches up …' }, { from: 'r', to: 'c', msg: 'remove marker', k: 'async', say: '… and the change feed removes the marker. Local reads are safe again.' }] }] });

/* ================= Unit 3: what to keep ================= */
const lruSteps = (T, c) => { const q = [], out = []; for (const k of T) { const i = q.indexOf(k), hit = i >= 0; let ev = null; if (hit) q.splice(i, 1); else if (q.length >= c) ev = q.pop(); q.unshift(k); out.push({ k, hit, ev, now: q.map(x => [x, '']) }); } return out; };
const lfuSteps = (T, c) => { const q = [], n = {}, out = []; for (const k of T) { const i = q.indexOf(k), hit = i >= 0; let ev = null; if (hit) { q.splice(i, 1); n[k]++; } else { if (q.length >= c) { const low = Math.min(...q.map(x => n[x])); for (let j = q.length - 1; j >= 0; j--) if (n[q[j]] === low) { ev = q[j]; q.splice(j, 1); delete n[ev]; break; } } n[k] = 1; } q.unshift(k); out.push({ k, hit, ev, now: q.map(x => [x, n[x] + '×']) }); } return out; };
const optSteps = (T, c) => { const q = [], out = []; T.forEach((k, t) => { const hit = q.includes(k); let ev = null; if (!hit) { if (q.length >= c) { const next = x => { const j = T.indexOf(x, t + 1); return j < 0 ? 1e9 : j; }; let w = q[0]; q.forEach(x => { if (next(x) > next(w)) w = x; }); ev = w; q.splice(q.indexOf(w), 1); } q.push(k); } out.push({ k, hit, ev, now: q.map(x => { const j = T.indexOf(x, t + 1); return [x, j < 0 ? 'never' : 'at ' + (j + 1)]; }) }); }); return out; };
const strip = (g, T, at, y) => T.forEach((k, i) => { const x = 24 + i * 36; g.px.rect(x, y, 30, 30, i === at ? K.ORANGE : K.SOFT, null, i === at ? 0.45 : i < at ? 0.55 : 0.18); g.px.text(x + 15, y + 20, k, 'middle', i <= at, 15); });
const rowOf = (g, S, at, y, name, cap, color) => {
  g.px.text(24, y, name, 'start', true, 14);
  for (let i = 0; i <= at; i++) g.px.text(24 + i * 36 + 15, y + 20, S[i].hit ? '✓' : '·', 'middle', S[i].hit, 15);
  for (let i = 0; i < cap; i++) { const c = at >= 0 && S[at].now[i], x = 24 + i * 84; g.px.rect(x, y + 32, 76, 40, c ? color : K.SOFT, null, c ? 0.25 : 0.15); if (c) { g.px.text(x + 22, y + 58, c[0], 'middle', true, 17); if (c[1]) g.px.text(x + 52, y + 57, c[1], 'middle', false, 12); } }
  if (at >= 0 && S[at].ev) g.px.text(24 + cap * 84 + 10, y + 57, 'removed: ' + S[at].ev, 'start', true, 13);
};
{
  const T = [...'ABCADBEACB'];
  K.fig('s05_lru', { h: 190, label: 'An LRU cache, request by request', s: [['n', 'Requests served', 0, T.length, 1, 3], ['c', 'Slots', 2, 5, 1, 3]],
    draw(v, g) {
      const S = lruSteps(T, v.c), at = v.n - 1; g.px.text(24, 16, 'requests', 'start'); strip(g, T, at, 24); rowOf(g, S, at, 88, 'cache, last used first', v.c, K.BLUE);
      const hits = S.slice(0, v.n).filter(x => x.hit).length, x = S[at];
      return [hits + ' hits in ' + v.n + ' requests', !x ? 'Move the first slider one step at a time. Before each step, say who will be removed.' : x.hit ? x.k + ' was in the cache. It moves to the front. Nobody leaves.' : x.ev ? x.k + ' was not there. The cache is full, so ' + x.ev + ' (last in the row) has to leave.' : x.k + ' was not there. There is still a free slot.'];
    } });
}
K.trace('s05_lrucode', { code: `
def get(key):
    node = where.get(key)   # dictionary
    if node is None: return None
    unlink(node)            # take out
    put_first(node)         # new front
    return node.value

def put(key, value):
    if new(key) and len(where) == MAX:
        last = list_end.prev
        unlink(last)
        del where[last.key]
    ...                     # put_first`, steps: [
  { line: 2, vars: { list: 'C ↔ B ↔ A', key: 'B' }, say: 'We want B. Without the dictionary we would walk through the list. With it we jump to the node: O(1), which means the time does not grow with the size.' },
  { line: 4, vars: { list: 'C ↔ A' }, say: 'B knows both neighbours, so removing it means changing two pointers: C.next and A.prev.' },
  { line: 5, vars: { list: 'B ↔ C ↔ A' }, say: 'Four more pointers and B is first.' },
  { line: 6, say: 'Notice what a <b>read</b> just did: it wrote to shared memory. With many threads this needs a lock on every hit.' },
  { line: [9, 10], vars: { key: 'D', last: 'A' }, say: 'Now D arrives and the cache is full. The victim is simply the node before the end.' },
  { line: [11, 12], vars: { list: 'B ↔ C' }, say: 'It leaves the list and the dictionary. Forget one of the two and you have a memory leak.' },
  { line: 13, vars: { list: 'D ↔ B ↔ C' }, say: 'D goes to the front. Every operation touched a fixed number of pointers.' }] });
{
  const TR = [[...'JKJKLJKMNOJKJK'], [...'PQPQPQPRSTRSTRS']];
  K.fig('s05_duel', { h: 290, label: 'LRU and LFU on the same requests', pick: [['q', 'Listeners', ['two favourites, then a crawler (L M N O)', 'taste changes from P Q to R S T'], 0]], s: [['n', 'Requests served', 0, 15, 1, 4], ['c', 'Slots', 2, 5, 1, 3]],
    draw(v, g) {
      const T = TR[v.q], n = Math.min(v.n, T.length), A = lruSteps(T, v.c), B = lfuSteps(T, v.c), at = n - 1; strip(g, T, at, 8);
      rowOf(g, A, at, 66, 'LRU: last used first', v.c, K.BLUE); rowOf(g, B, at, 176, 'LFU: with number of uses', v.c, K.GREEN);
      const h = S => S.slice(0, n).filter(x => x.hit).length;
      return ['LRU ' + h(A) + ' hits, LFU ' + h(B) + ' hits, of ' + n, n === 0 ? 'Predict which policy wins for each kind of listener. Then move the slider to the end.' : n < T.length ? 'Look at who is removed. LRU asks “how long ago?”, LFU asks “how often?”.' : v.q === 0 ? 'The crawler asked for four episodes once each. ' + (v.c <= 4 ? 'LRU let it push out J and K. LFU did not.' : 'With 5 slots there is room for the crawler and the favourites, so both are equal.') : (v.c <= 4 ? 'LFU protects P and Q because of old fame. The new favourites push each other out.' : 'With 5 slots everything fits and both are equal.')];
    } });
}
{
  // CLOCK as a queue with reinsertion, and SIEVE; newest at the left
  const T = [...'AABBCCDECFGHIBCA'];
  const run = (sieve, c) => {
    let q = [], hand = null; const out = [];
    for (const k of T) {
      const f = q.find(x => x.k === k), hit = !!f; let ev = null; const spared = [];
      if (hit) f.b = 1; else {
        if (q.length >= c) {
          if (sieve) { let i = hand ? q.findIndex(x => x.k === hand) : q.length - 1; if (i < 0) i = q.length - 1; while (q[i].b) { q[i].b = 0; spared.push(q[i].k); i = i > 0 ? i - 1 : q.length - 1; } ev = q[i].k; hand = i > 0 ? q[i - 1].k : null; q.splice(i, 1); }
          else { while (q[q.length - 1].b) { const x = q.pop(); x.b = 0; spared.push(x.k); q.unshift(x); } ev = q.pop().k; }
        }
        q.unshift({ k, b: 0 });
      }
      out.push({ k, hit, ev, spared, now: q.map(x => ({ ...x })), hand: sieve ? hand : null });
    }
    return out;
  };
  K.fig('s05_hand', { h: 225, label: 'CLOCK and SIEVE step by step', pick: [['m', 'Policy', ['CLOCK: a used entry goes back to the front', 'SIEVE: a used entry stays where it is'], 0]], s: [['n', 'Requests served', 0, T.length, 1, 6]],
    draw(v, g) {
      const c = 5, S = run(v.m === 1, c), at = v.n - 1, s = S[at]; strip(g, T, at, 8);
      for (let i = 0; i <= at; i++) g.px.text(39 + i * 36, 56, S[i].hit ? '✓' : '·', 'middle', S[i].hit, 15);
      g.px.text(24, 84, 'newest', 'start'); g.px.text(24 + c * 100 - 12, 84, 'oldest', 'end');
      for (let i = 0; i < c; i++) { const x = 24 + i * 100, e = s && s.now[i]; g.px.rect(x, 92, 88, 62, e ? K.BLUE : K.SOFT, null, e ? (e.b ? 0.4 : 0.12) : 0.15); if (e) { g.px.text(x + 44, 118, e.k, 'middle', true, 19); g.px.text(x + 44, 142, e.b ? 'used = 1' : 'used = 0', 'middle', !!e.b, 12); if (s.hand === e.k) { g.px.arrow(x + 44, 188, x + 44, 160, K.ORANGE, 3); g.px.text(x + 44, 204, 'hand', 'middle', true); } } }
      if (v.m === 1 && s && !s.hand) g.px.text(24 + c * 100 - 56, 190, 'hand starts here', 'middle');
      const hits = S.slice(0, v.n).filter(x => x.hit).length;
      return [hits + ' hits in ' + v.n + ' requests', !s ? 'A hit only sets one bit. The work is done when somebody has to leave. A, B and C are favourites, D to I are read once. Which policy still has the favourites when they come back?' : s.hit ? 'Hit on ' + s.k + ': set its bit to 1. Nothing moves, so no lock is needed.' : s.ev ? s.k + ' needs a slot. ' + (s.spared.length ? s.spared.join(' and ') + ' had the bit set: cleared, and spared this time. ' : '') + s.ev + ' had 0 and leaves.' : s.k + ' takes a free slot.'];
    } });
}
{
  // ---- the policy laboratory ----
  const rnd = seed => { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const zipf = (N, n, a, seed) => { const cum = []; let s = 0; for (let i = 1; i <= N; i++) cum.push(s += 1 / Math.pow(i, a)); const r = rnd(seed), out = []; for (let i = 0; i < n; i++) { const x = r() * s; let lo = 0, hi = N - 1; while (lo < hi) { const m = lo + hi >> 1; if (cum[m] < x) lo = m + 1; else hi = m; } out.push(lo); } return out; };
  const N = 500, n = 6000, base = zipf(N, n, 0.9, 5);
  const TR = [base, (() => { const o = []; let f = 1e6; base.forEach((k, i) => { o.push(k); if (i % 100 === 99) for (let j = 0; j < 70; j++) o.push(f++); }); return o; })(), Array.from({ length: n }, (_, i) => i % 60), base.map((k, i) => k + 90 * Math.floor(i / 800))];
  const first = m => m.keys().next().value;
  const lru = (T, c) => { const m = new Map(); let h = 0; for (const k of T) { if (m.has(k)) { h++; m.delete(k); } else if (m.size >= c) m.delete(first(m)); m.set(k, 1); } return h; };
  const fifo = (T, c) => { const m = new Map(); let h = 0; for (const k of T) { if (m.has(k)) { h++; continue; } if (m.size >= c) m.delete(first(m)); m.set(k, 1); } return h; };
  const lfu = (T, c) => { const m = new Map(); let h = 0; for (const k of T) { const o = m.get(k); if (o) { h++; m.delete(k); m.set(k, o + 1); continue; } if (m.size >= c) { let lo = 1e9, w; for (const [q, x] of m) if (x < lo) { lo = x; w = q; if (x === 1) break; } m.delete(w); } m.set(k, 1); } return h; };
  const clock = (T, c) => { const m = new Map(); let h = 0; for (const k of T) { if (m.has(k)) { h++; m.set(k, 1); continue; } if (m.size >= c) for (;;) { const f = first(m), b = m.get(f); m.delete(f); if (!b) break; m.set(f, 0); } m.set(k, 0); } return h; };
  const slru = (T, c) => { const top = c > 1 ? Math.max(1, Math.floor(c * 0.8)) : 0, a = new Map(), b = new Map(); let h = 0; for (const k of T) { if (b.has(k)) { h++; b.delete(k); b.set(k, 1); } else if (a.has(k)) { h++; if (top) { a.delete(k); b.set(k, 1); if (b.size > top) { const x = first(b); b.delete(x); a.set(x, 1); } } } else { if (a.size + b.size >= c) { const p = a.size ? a : b; p.delete(first(p)); } a.set(k, 1); } } return h; };
  const sieve = (T, c) => { const P = new Map(), X = new Map(), V = new Map(); let head = null, tail = null, hand = null, h = 0; for (const k of T) { if (V.has(k)) { h++; V.set(k, 1); continue; } if (V.size >= c) { let o = hand ?? tail; while (V.get(o)) { V.set(o, 0); o = P.get(o) ?? tail; } hand = P.get(o); const p = P.get(o), q = X.get(o); if (p != null) X.set(p, q); else head = q; if (q != null) P.set(q, p); else tail = p; P.delete(o); X.delete(o); V.delete(o); } P.set(k, null); X.set(k, head); V.set(k, 0); if (head != null) P.set(head, k); head = k; if (tail == null) tail = k; } return h; };
  const s3 = (T, c) => { const s = new Map(), m = new Map(), gh = new Map(), small = Math.max(1, Math.floor(c / 10)); let h = 0; const em = () => { while (m.size) { const t = first(m), f = m.get(t); m.delete(t); if (f > 0) m.set(t, f - 1); else return; } }; const ev = () => { if (s.size >= small || !m.size) while (s.size) { const t = first(s), f = s.get(t); s.delete(t); if (f > 1) m.set(t, 0); else { gh.set(t, 1); if (gh.size > c) gh.delete(first(gh)); return; } } em(); }; for (const k of T) { const q = s.has(k) ? s : m.has(k) ? m : null; if (q) { h++; q.set(k, Math.min(3, q.get(k) + 1)); continue; } while (s.size + m.size >= c) ev(); if (gh.has(k)) { gh.delete(k); m.set(k, 0); } else s.set(k, 0); } return h; };
  const tiny = (T, c) => { const wn = Math.max(1, Math.floor(c / 100)), mn = c - wn, top = Math.floor(mn * 0.8), w = new Map(), a = new Map(), b = new Map(); let cnt = new Map(), t = 0, h = 0; for (const k of T) { cnt.set(k, (cnt.get(k) || 0) + 1); if (++t >= 10 * c) { const z = new Map(); for (const [q, x] of cnt) if (x > 1) z.set(q, x >> 1); cnt = z; t >>= 1; } if (w.has(k)) { h++; w.delete(k); w.set(k, 1); } else if (b.has(k)) { h++; b.delete(k); b.set(k, 1); } else if (a.has(k)) { h++; if (top) { a.delete(k); b.set(k, 1); if (b.size > top) { const x = first(b); b.delete(x); a.set(x, 1); } } } else { w.set(k, 1); if (w.size > wn) { const x = first(w); w.delete(x); if (a.size + b.size < mn) a.set(x, 1); else if (mn) { const p = a.size ? a : b, q = first(p); if ((cnt.get(x) || 0) > (cnt.get(q) || 0)) { p.delete(q); a.set(x, 1); } } } } } return h; };
  const best = (T, c) => { const nx = new Array(T.length), last = new Map(); for (let i = T.length - 1; i >= 0; i--) { nx[i] = last.get(T[i]) ?? 1e9; last.set(T[i], i); } const m = new Map(); let h = 0; T.forEach((k, i) => { if (m.has(k)) h++; else if (m.size >= c) { let w, f = -1; for (const [q, x] of m) if (x > f) { f = x; w = q; } m.delete(w); } m.set(k, nx[i]); }); return h; };
  const P = [['FIFO', fifo], ['LRU', lru], ['CLOCK', clock], ['LFU', lfu], ['SLRU', slru], ['SIEVE', sieve], ['S3-FIFO', s3], ['W-TinyLFU', tiny], ['best possible', best]], memo = {};
  K.fig('s05_lab', { h: 300, label: 'Hit rate of nine eviction policies', pick: [['t', 'Traffic', ['popular episodes', 'popular episodes and a crawler', 'a loop of 60 items', 'taste changes every 800 requests'], 0]], s: [['c', 'Cache size (500 different episodes)', 5, 150, 5, 50]],
    draw(v, g) {
      const id = v.t + '.' + v.c, R = memo[id] || (memo[id] = P.map(([, f]) => 100 * f(TR[v.t], v.c) / n));
      R.forEach((x, i) => { const y = 8 + i * 32, me = i === 8; g.px.text(104, y + 17, P[i][0], 'end', true); g.px.rect(112, y, 420, 24, K.SOFT, null, 0.25); g.px.rect(112, y, Math.max(1, 4.2 * x), 24, me ? K.GREEN : i === 1 ? K.ORANGE : K.BLUE, null, 0.7); g.px.text(540, y + 17, fmt(x, 1) + '%', 'start', true); });
      const order = P.slice(0, 8).map((p, i) => [p[0], R[i]]).sort((a, b) => b[1] - a[1]);
      if (order[0][1] === 0) return ['Every practical policy scores 0% here', 'A loop is the worst case for a cache that is much too small. Only the green bar, which knows the future, gets something.'];
      if (v.t === 2 && v.c >= 60) return ['Everybody gets ' + fmt(R[1], 1) + '%', 'The loop of 60 fits, so nothing is ever removed. Go down to 55 and look at LRU.'];
      return ['Best practical policy here: ' + order[0][0] + ' (' + fmt(order[0][1], 1) + '%), LRU ' + fmt(R[1], 1) + '%', v.t === 2 && v.c < 60 ? 'The loop is longer than the cache. LRU always removes the item that comes next, so it never hits. The green bar shows what was possible.' : v.t === 3 ? 'Policies that trust old counts suffer when favourites change. Recency is worth something again.' : v.t === 1 ? 'The crawler’s own requests are not counted. Compare LRU with its value on “popular episodes”: that is the damage.' : 'Steady popularity: policies that remember how often beat plain LRU, and the best possible is still well ahead.'];
    } });

  /* ---- miss-ratio curve from stack distances ---- */
  const dist = T => { const st = [], out = []; for (const k of T) { const i = st.indexOf(k); out.push(i < 0 ? Infinity : i + 1); if (i >= 0) st.splice(i, 1); st.unshift(k); } return out; };
  const mix = (() => { const o = []; base.slice(0, 4000).forEach((k, i) => { o.push(k); if (i % 2) o.push(1e5 + (i >> 1) % 90); }); return o; })(), curves = [base.slice(0, 5000), mix].map(T => { const h = new Array(402).fill(0); dist(T).forEach(d => { if (d <= 400) h[d]++; }); let s = 0; return h.map(x => 100 * (1 - (s += x) / T.length)); });
  K.fig('s05_mrc', { h: 270, label: 'Miss-ratio curve', pick: [['t', 'Traffic', ['popular episodes', 'popular episodes and a loop over 90'], 0]], s: [['c', 'Cache size', 10, 390, 10, 100], ['r', 'Reads per second', 1000, 50000, 1000, 20000, x => big(x)]],
    draw(v, g) {
      const C = curves[v.t], a = C[v.c], b = C[Math.min(400, v.c + 50)];
      g.axes({ x: [0, 400], y: [0, 105], xt: [0, 100, 200, 300, 400], yt: [0, 25, 50, 75, 100], xl: 'cache size (entries)', yl: 'miss ratio of LRU (%)' });
      g.path(C.slice(1, 401).map((y, i) => [i + 1, y]), K.BLUE, 3); g.line(v.c, 0, v.c, a, K.ORANGE, 2, '5 4'); g.dot(v.c, a, K.ORANGE, 8);
      return ['size ' + v.c + ': miss ratio ' + fmt(a, 1) + '%, ' + fmt(v.r * a / 100, 0) + ' database reads per second', v.c <= 350 ? '50 more entries would save ' + fmt(v.r * (a - b) / 100, 0) + ' reads per second. ' + (v.t === 1 && a - b > 20 ? 'You are near the cliff: once the whole loop fits, its reads all become hits at once.' : 'Compare that with the price of the memory.') : 'Almost flat: more memory buys nothing. What is left are first requests, which no cache can hit.'];
    } });
}
K.fig('s05_bytes', { label: 'What one cached item really costs', s: [['n', 'Items', 1, 200, 1, 50, x => x + ' million'], ['k', 'Key length', 10, 120, 5, 40, x => x + ' B'], ['v', 'Value size', 20, 4000, 20, 200, x => x + ' B'], ['o', 'Overhead per item', 40, 120, 10, 70, x => x + ' B'], ['f', 'Fragmentation', 1, 1.5, 0.05, 1.2, x => '× ' + fmt(x)]],
  draw(v, g) {
    const raw = v.n * 1e6 * v.v, one = v.k + v.v + v.o, all = v.n * 1e6 * one * v.f, cap = all / 0.75;
    g.table(['Part', 'Per item', 'All items'], [['Values only', v.v + ' B', K.bytes(raw)], ['+ keys', v.k + ' B', K.bytes(v.n * 1e6 * v.k)], ['+ bookkeeping', v.o + ' B', K.bytes(v.n * 1e6 * v.o)], ['× fragmentation', '× ' + fmt(v.f), K.bytes(all)], ['Memory to buy (use 75%)', '', K.bytes(cap)]]);
    return ['Buy ' + K.bytes(cap) + ' to hold ' + K.bytes(raw) + ' of values', 'That is ' + fmt(cap / raw, 1) + ' times the size of the values. ' + (v.v < 100 ? 'With such small values, most of the memory is names and bookkeeping. Group them into hashes, or shorten the keys.' : 'The spare quarter is for growth, replication buffers and the copy made while saving to disk.')];
  } });
K.fig('s05_zipf', { h: 270, label: 'Share of traffic covered by the most popular keys', s: [['a', 'Skew (alpha)', 0, 1.4, 0.1, 1], ['c', 'Share of the keys you cache', -4, 0, 0.25, -2, x => fmt(100 * 10 ** x, 3) + '%']],
  draw(v, g) {
    const N = 1e6, H = n => { const m = Math.min(n, 200); let s = 0; for (let k = 1; k <= m; k++) s += k ** -v.a; if (n > m) s += Math.abs(v.a - 1) < 1e-9 ? Math.log((n + .5) / (m + .5)) : ((n + .5) ** (1 - v.a) - (m + .5) ** (1 - v.a)) / (1 - v.a); return s; }, all = H(N), f = x => 100 * H(Math.max(1, Math.round(N * 10 ** x))) / all;
    g.axes({ x: [-4, 0], y: [0, 105], yt: [0, 25, 50, 75, 100], yl: 'best possible hit rate (%)', zero: false }); [[-4, '0.01%'], [-3, '0.1%'], [-2, '1%'], [-1, '10%'], [0, '100%']].forEach(([x, s]) => g.px.text(Math.min(g.X(x), 592), g.h - 17, s)); g.px.text(330, g.h - 2, 'share of the 1,000,000 keys that are cached');
    g.curve(f, K.BLUE, 3); g.line(v.c, 0, v.c, f(v.c), K.ORANGE, 2, '5 4'); g.dot(v.c, f(v.c), K.ORANGE, 8);
    return ['Cache the top ' + fmt(100 * 10 ** v.c, 3) + '%: at best ' + fmt(f(v.c), 1) + '% hits', v.a < 0.35 ? 'Nearly equal popularity: the hit rate is about the share of keys you hold. Caching is weak here.' : v.a > 0.95 && v.a < 1.05 ? 'With alpha = 1 the curve is a straight line on this scale: every tenfold step in size adds the same 16 points.' : 'The stronger the skew, the more a small cache is worth.'];
  } });
K.fig('s05_che', { h: 270, label: 'Hit rate per key from the survival time', s: [['c', 'Cache size (1,000 keys exist, 20 reads per second)', 20, 800, 20, 200], ['t', 'TTL', 1, 120, 1, 120, x => (x === 120 ? 'none' : x + ' s')]],
  draw(v, g) {
    const N = 1000, R = 20, w = Array.from({ length: N }, (_, i) => (i + 1) ** -0.8), s = K.sum(w), L = w.map(x => R * x / s), held = t => K.sum(L.map(l => 1 - Math.exp(-l * t))); let lo = 0, hi = 1000; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (held(m) < v.c) lo = m; else hi = m; }
    const T = (lo + hi) / 2, noT = v.t === 120, h = l => (noT ? 1 - Math.exp(-l * T) : Math.min(1 - Math.exp(-l * T), l * v.t / (1 + l * v.t))), all = K.sum(L.map(l => l * h(l))) / R;
    g.axes({ x: [0, 3], y: [0, 105], yt: [0, 25, 50, 75, 100], yl: 'hit rate of that key (%)', zero: false }); [[0, '1'], [1, '10'], [2, '100'], [3, '1,000']].forEach(([x, q]) => g.px.text(Math.min(g.X(x), 588), g.h - 17, q)); g.px.text(330, g.h - 2, 'popularity rank of the key');
    g.curve(x => 100 * h(L[Math.min(N - 1, Math.round(10 ** x) - 1)]), K.BLUE, 3); g.line(0, 100 * all, 3, 100 * all, K.ORANGE, 2, '6 4'); g.px.text(g.X(0.05), g.Y(100 * all) - 8, 'all requests: ' + fmt(100 * all, 1) + '%', 'start', true);
    return ['An unused key survives about T = ' + fmt(T, 1) + ' s. Overall hit rate ' + fmt(100 * all, 1) + '%', noT ? 'A key hits when it is asked for again within T. Popular keys nearly always are. Rare keys nearly never.' : v.t < T ? 'The TTL is shorter than T, so entries die of age before eviction can reach them. More memory would not help. A longer TTL would.' : 'The TTL is longer than T, so eviction does the removing. More memory would help. A longer TTL would not.'];
  } });
{
  const T = [...'ABCDABEABCDE'];
  K.fig('s05_belady', { h: 290, label: 'LRU against the best possible policy', s: [['n', 'Requests served', 0, T.length, 1, 3], ['c', 'Slots', 2, 5, 1, 3]],
    draw(v, g) {
      const A = lruSteps(T, v.c), B = optSteps(T, v.c), at = v.n - 1; strip(g, T, at, 8); rowOf(g, A, at, 66, 'LRU: last used first', v.c, K.BLUE); rowOf(g, B, at, 176, 'Belady: with the next use', v.c, K.GREEN);
      const h = S => S.slice(0, v.n).filter(x => x.hit).length;
      return ['LRU ' + h(A) + ' hits, best possible ' + h(B) + ', of ' + v.n, !v.n ? 'The green cache can read the rest of the request list. Step forward and check each removal: is it really the one needed last?' : v.n < T.length ? 'Green removes the entry whose next use is furthest away, or that is never used again.' : 'Nobody can beat green on this list. The gap to LRU is what a smarter policy could still win.'];
    } });
}
}
