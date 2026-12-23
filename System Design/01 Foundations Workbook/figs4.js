{
const { fmt, big, bytes, dur, BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;

/* ================= Unit 6: code and teams ================= */
K.flow('s01_layers', { w: 680, h: 310, label: 'A rule copied into every entrance, and a rule with one owner',
  nodes: { web: [75, 60, 'Website', 'client'], app: [75, 155, 'Phone app', 'client'], imp: [75, 250, 'Night import', 'worker'], db: [605, 155, 'Database', 'db'] },
  scenes: [
    { t: 'Copied rule', edges: ['web>db', 'app>db', 'imp>db'], steps: [
      { t: 'Three doors', note: { web: 'max. 5 loans', app: 'max. 5 loans', imp: 'max. 5 loans' }, say: 'Each entrance checks the limit of 5 loans and then writes to the database. Three copies of one sentence.' },
      { t: 'The rule changes', note: { web: 'max. 8 loans', app: 'max. 8 loans', imp: 'max. 5 loans' }, hot: ['imp'], say: 'The library now allows 8. Two copies are changed. Nobody remembers the import that brings loans from the self-service machines at night.' },
      { t: 'A strange morning', go: ['web>db', 'imp>db'], msg: ['6th loan: ok', '6th loan: refused'], bad: 1, say: 'A member could borrow a sixth book online, and the same act at the machine is refused hours later. No line of code is “wrong”. The rule simply lives in three places.' }] },
    { t: 'One owner', nodes: { loans: [345, 155, 'Loans module', 'service', 'max. 8 loans'] }, edges: ['web>loans', 'app>loans', 'imp>loans', 'loans>db'], steps: [
      { t: 'Ask the owner', note: { web: '', app: '', imp: '' }, go: ['web>loans', 'loans>db'], msg: ['borrow', 'save'], say: 'Every entrance asks one module. Only this module writes to the table of loans.' },
      { t: 'Change it once', hot: ['loans'], say: 'The next change of the limit is one line, one test, one place to look when somebody asks “why was this refused?”' },
      { t: 'Also at night', go: ['imp>loans', 'loans>db'], msg: ['borrow', 'save'], say: 'The import uses the same door. It cannot forget the rule, because it does not know the rule.' }] }] });

K.trace('s01_answers', { scenes: [
  { t: 'Hides the trouble', code: `
def my_loans(member):
    try:
        return db.loans_of(member)
    except Exception:
        return []`, steps: [
    { line: 3, vars: { database: 'fine', result: '2 books', 'Ana sees': '“2 books”' }, say: 'A good day.' },
    { line: [4, 5], vars: { database: 'down', result: '[ ]', 'Ana sees': '“You have no loans”' }, say: 'The database is down. The program answers with an empty list. It looks tidy, and it is a <b>false statement</b>.' },
    { line: 5, vars: { 'what follows': 'she does not return the books' }, say: 'Worse, the program that sends reminders calls the same function. No loans, no reminder. No alarm rings either, because nothing “failed”.' }] },
  { t: 'Says what it knows', code: `
def my_loans(asker, member):
    if not may_see(asker, member):
        return NotAllowed()
    try:
        rows = db.loans_of(member)
    except Timeout:
        return Unavailable("try again")
    return Found(rows)`, steps: [
    { line: [2, 3], vars: { asker: 'Ben', member: 'Ana', result: 'NotAllowed' }, say: 'Ben asks for Ana’s loans. That is a clear answer of its own kind.' },
    { line: [5, 8], vars: { asker: 'Ana', database: 'fine', result: 'Found([ ])', 'Ana sees': '“You have no loans”' }, say: 'She really has none. An <b>empty</b> answer that we know to be true.' },
    { line: [6, 7], vars: { database: 'down', result: 'Unavailable', 'Ana sees': '“We cannot show your loans now”' }, say: 'We do not know. So we say that we do not know. The reminder program will try again later, and the alarm rings.' }] }] });

const repo = `
class SqlLoans:            # the real one
    def count_open(self, m):
        return sql("SELECT count(*)...", m)

class MemoryLoans:         # for tests
    def __init__(self):
        self.rows = []
    def count_open(self, m):
        return self.rows.count(m)

def borrow(copy, m, loans):
    if loans.count_open(m) >= 8:
        return "limit reached"
    loans.add(copy, m)
    return "it is yours"`;
K.trace('s01_repo', { scenes: [
  { t: 'In the running system', code: repo, steps: [
    { line: 11, vars: { loans: 'SqlLoans' }, say: 'Somebody outside decides which storage is passed in. <code>borrow</code> only receives “something that can count and add loans”.' },
    { line: 12, vars: { loans: 'SqlLoans', question: 'how many open loans?' }, say: 'The rule asks in the language of the library. No table names, no SQL here.' },
    { line: [2, 3], vars: { 'open loans': '3', time: 'about 1 ms' }, say: 'This class translates the question into SQL. It is the only place that knows the tables.' },
    { line: [14, 15], vars: { result: 'it is yours' }, say: '3 is less than 8. The loan is added through the same small set of methods.' }] },
  { t: 'In a test', code: repo, steps: [
    { line: [6, 7], vars: { loans: 'MemoryLoans', rows: '[Ana × 8]' }, say: 'The test builds a storage in memory and puts eight loans of Ana into it. No database is installed.' },
    { line: 12, vars: { question: 'how many open loans?' }, say: 'The <b>same</b> rule, not a copy for tests, asks the same question.' },
    { line: [8, 9], vars: { 'open loans': '8', time: 'about 0.001 ms' }, say: 'The other class answers from a list.' },
    { line: 13, vars: { result: 'limit reached' }, say: 'The rule is proved right in microseconds. Thousands of such tests run while you drink a sip of coffee.' }] }] });

const A3 = [['p', 'Program', 'service'], ['d', 'Database', 'db'], ['m', 'Mail service', 'ext']];
K.seq('s01_atomic', { label: 'Work that belongs together, with a crash in the middle', actors: A3, scenes: [
  { t: 'Two separate writes', steps: [
    { from: 'p', to: 'd', msg: 'save loan: Emma → Ana', say: 'The loan is written and final.' },
    { at: 'p', msg: 'crash', k: 'crash', say: 'The program dies in exactly the wrong millisecond.' },
    { from: 'p', to: 'd', msg: 'mark copy as lent', k: 'lost', bad: 1, say: 'This never happens. The book is lent and shown as free. Ben will walk to the shelf for nothing.' }] },
  { t: 'One transaction', steps: [
    { from: 'p', to: 'd', msg: 'BEGIN', say: '“What follows belongs together.”' },
    { from: 'p', to: 'd', msg: 'save loan', say: 'Written, but not yet valid for anybody else.' },
    { at: 'p', msg: 'crash', k: 'crash', say: 'The same crash.' },
    { at: 'd', msg: 'undo everything', say: 'The database never got the word COMMIT, so it removes the half-finished work. Either all or nothing. Workbook 03 shows how.' }] },
  { t: 'Mail in the middle', steps: [
    { from: 'p', to: 'd', msg: 'BEGIN, save loan', say: 'The team puts the mail into the transaction, to be safe.' },
    { from: 'p', to: 'm', msg: 'send “enjoy Emma!”', say: 'The mail leaves. Nobody can call it back.' },
    { from: 'p', to: 'd', msg: 'COMMIT', say: 'Now the database checks the rules.' },
    { from: 'd', to: 'p', msg: 'refused: already lent', k: 'reply', bad: 1, say: 'The loan is undone, the mail is not. A transaction protects only what is inside <b>one</b> database.' }] },
  { t: 'A note in the same transaction', steps: [
    { from: 'p', to: 'd', msg: 'loan + note “mail Ana”', say: 'The loan and a small note “send this mail” are saved in one transaction, in the same database. This table of notes is called an <b>outbox</b>.' },
    { at: 'p', msg: 'crash', k: 'crash', say: 'A crash now does no harm. The note is safe.' },
    { at: 'p', msg: 'back again', k: 'back', say: 'A small worker looks for open notes, now or in five minutes.' },
    { from: 'd', to: 'p', msg: 'open note: mail Ana', k: 'reply', say: 'It finds the note.' },
    { from: 'p', to: 'm', msg: 'send', say: 'The mail goes out, late but surely. If the worker dies before it ticks off the note, the mail goes out twice. That price, and how to avoid it, is a topic of Workbook 08.' }] }] });

K.flow('s01_split', { w: 700, h: 310, label: 'One program, several services, and several services on one database',
  nodes: {}, 
  scenes: [
    { t: 'One tidy program', nodes: { u: [60, 150, 'Phone', 'client'], l: [250, 150, 'Loans', 'service', 'module'], m: [400, 70, 'Members', 'service', 'module'], n: [400, 230, 'Notices', 'service', 'module'], d: [600, 150, 'Database', 'db'] }, edges: ['u>l', 'l>m', 'l>n', 'l>d'], steps: [
      { t: 'Borrow', go: 'u>l', msg: 'borrow', say: 'One program with three modules. Each module has a clear door and its own tables.' },
      { t: 'Ask a neighbour', go: 'l>m', msg: 'may she?', note: { m: '0.0001 ms' }, say: 'A call between modules is a function call. It is a thousand times faster than the network, and it cannot get lost.' },
      { t: 'Save together', go: ['l>d'], msg: ['one transaction'], say: 'Loan and note are saved in one transaction. One thing to start, one log to read, one thing to update.' }] },
    { t: 'Three services', nodes: { u: [60, 150, 'Phone', 'client'], l: [230, 150, 'Loans', 'service', 'own team'], m: [430, 60, 'Members', 'service', 'own team'], n: [430, 240, 'Notices', 'service', 'own team'], dl: [230, 270, 'Loan data', 'db'], dm: [610, 60, 'Member data', 'db'], dn: [610, 240, 'Notice data', 'db'] }, edges: ['u>l', 'l>m', 'l>n', 'l>dl', 'm>dm', 'n>dn'], steps: [
      { t: 'Borrow', go: ['u>l', 'l>m', 'm>dm'], msg: ['borrow', 'may she?', ''], note: { m: '1 to 5 ms' }, say: 'The same question now crosses the network. It can be slow, fail, or be answered after we gave up.' },
      { t: 'Members is down', down: 'm', go: 'l>m', msg: 'may she?', bad: 1, note: { m: '' }, say: 'Loans must decide what to do without an answer. This question did not exist in one program.' },
      { t: 'The gain', up: 'm', hot: ['n'], note: { n: 'new version, 14:05' }, say: 'And here is what you buy: the notices team updates its service five times a day, without asking anybody. That is worth a lot with 80 people, and very little with 6.' }] },
    { t: 'The worst of both', nodes: { u: [60, 150, 'Phone', 'client'], l: [250, 150, 'Loans', 'service', 'own team'], m: [420, 60, 'Members', 'service', 'own team'], n: [420, 240, 'Notices', 'service', 'own team'], d: [610, 150, 'One database', 'db'] }, edges: ['u>l', 'l>m', 'l>n', 'l>d', 'm>d', 'n>d'], steps: [
      { t: 'Looks modern', go: ['l>d', 'm>d', 'n>d'], msg: ['', '', ''], say: 'Three services, but all of them read and write the same tables.' },
      { t: 'A small change', hot: ['d'], note: { d: 'column renamed' }, say: 'The members team renames a column.' },
      { t: 'All must move together', down: ['l', 'n'], say: 'Two other services break. All three must be updated at the same minute. You pay for the network and get no freedom. This is a <b>distributed monolith</b>.', bad: 1 }] }] });

K.fig('s01_comm', { w: 620, h: 270, label: 'People, teams and the number of conversations', s: [['n', 'People', 2, 40, 1, 12], ['t', 'Teams', 1, 8, 1, 1]],
  draw(v, g) {
    const t = Math.min(v.t, v.n), size = Array.from({ length: t }, (_, i) => Math.floor(v.n / t) + (i < v.n % t ? 1 : 0)), R = t === 1 ? 0 : 92, C = i => [310 + R * 2.1 * Math.cos(2 * Math.PI * i / t - Math.PI / 2), 135 + R * Math.sin(2 * Math.PI * i / t - Math.PI / 2)], pt = [];
    if (t > 1) for (let i = 0; i < t; i++) for (let j = i + 1; j < t; j++) g.px.line(...C(i), ...C(j), ORANGE, 2.5);
    size.forEach((k, i) => { const [cx, cy] = C(i), r = t === 1 ? 112 : Math.min(34, 10 + k * 2.4); if (t > 1) g.px.dot(cx, cy, r + 9, 'var(--paper)'); const p = Array.from({ length: k }, (_, j) => [cx + r * Math.cos(2 * Math.PI * j / k), cy + r * Math.sin(2 * Math.PI * j / k)]); for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) g.px.line(...p[a], ...p[b], BLUE, k > 20 ? 0.4 : 1); pt.push(...p); });
    pt.forEach(p => g.px.dot(p[0], p[1], t === 1 ? 6 : 4, BLUE));
    const all = v.n * (v.n - 1) / 2, ins = size.reduce((a, k) => a + k * (k - 1) / 2, 0), bet = t * (t - 1) / 2;
    return [fmt(ins + bet) + ' lines of conversation' + (t > 1 ? ' instead of ' + fmt(all) : ''), t === 1 ? 'Everybody may have to talk with everybody: ' + v.n + ' × ' + (v.n - 1) + ' / 2.' : fmt(ins) + ' inside the teams (blue) and ' + bet + ' between teams (orange), <b>if</b> each pair of teams can live with one agreed interface. If they cannot, all ' + fmt(all) + ' lines come back.'];
  } });

/* ================= Unit 7: judgement ================= */
const usd = x => (x >= 1e6 ? fmt(x / 1e6, 2) + ' M' : fmt(x, x < 10 ? 2 : 0));
K.fig('s01_bill', { w: 620, h: 220, label: 'The monthly bill, line by line', s: [['m', 'Members', 4, 8, 0.1, 7, x => big(10 ** x, 10 ** x < 1e6 ? 0 : 1)], ['k', 'Size of one answer', 10, 1000, 10, 610, x => x + ' KB'], ['e', 'Price of sending 1 GB out', 1, 9, 1, 6, x => x + ' cents']], pick: [['p', 'People', ['leave them out', 'two engineers, 20,000 a month'], 0]],
  draw(v, g) {
    const m = 10 ** v.m, P = m * 0.1 * 20 / 86400 * 5, prog = m < 1e5 ? 1 : 3 * Math.max(1, Math.ceil(Math.ceil(P / 640) / 2)), dbs = m < 1e5 ? 1 : 2 + (P * 6 * 0.2 > 20000 ? Math.ceil(P * 6 * 0.2 / 20000) : 0), req = m * 0.1 * 20 * 30;
    const R = [['Program servers', prog * 150], ['Database servers', dbs * 600], ['Database disks', m / 1e7 * 122 * dbs * 0.12], ['Bytes sent out', req * v.k / 1e6 * v.e / 100], ['People', v.p ? 20000 : 0]], sum = R.reduce((a, r) => a + r[1], 0), max = Math.max(...R.map(r => r[1])), top = R.find(r => r[1] === max);
    R.forEach(([t, c], i) => { const y = 14 + i * 40, w = 400 * c / max; g.px.text(140, y + 19, t, 'end', c === max); g.px.rect(150, y, Math.max(2, w), 28, c === max ? ORANGE : BLUE, null, c === max ? 0.75 : 0.45); g.px.text(158 + w, y + 19, usd(c), 'start', c === max); });
    return [usd(sum) + ' dollars a month · ' + fmt(sum / req * 1e5, 2) + ' cents per 1,000 requests', 'The largest line is <b>' + top[0].toLowerCase() + '</b> with ' + fmt(max / sum * 100, 0) + '% of the bill. Halving any other line saves at most ' + fmt((sum - max) / sum * 50, 0) + '%.' + (top[0] === 'People' ? ' For a small system people are the bill. Every box that needs care is expensive, also when the machine is cheap.' : '')];
  } });

K.fig('s01_tier', { w: 620, h: 270, label: 'The monthly bill for data that keeps arriving', s: [['n', 'New data per month', 1, 20, 1, 5, x => x + ' TB'], ['h', 'Keep it quickly readable for', 1, 60, 1, 12, x => x + ' months'], ['d', 'Delete it after', 1, 60, 1, 36, x => (x === 60 ? 'never' : x + ' months')]],
  draw(v, g) {
    const HOT = 23, COLD = 1, all = t => v.n * t * HOT, D = v.d === 60 ? 1e9 : v.d, plan = t => { const h = Math.min(t, v.h, D), c = Math.max(0, Math.min(t, D) - h); return v.n * (h * HOT + c * COLD); }, top = v.n * 60 * HOT, T = [0, 0.25, 0.5, 0.75, 1].map(x => x * top);
    g.axes({ x: [0, 60], y: [0, top], xt: [0, 12, 24, 36, 48, 60], yt: T, xl: 'months since the start', yl: 'dollars per month', pad: [62, 16, 48, 40] });
    g.curve(all, ORANGE, 3, '6 4', 0, 60); const pts = Array.from({ length: 61 }, (_, t) => [t, plan(t)]); g.path(pts, BLUE, 3.5);
    g.legend([['everything, quick, for ever', ORANGE], ['your plan', BLUE]], 16, 78);
    const s = f => Array.from({ length: 60 }, (_, t) => f(t + 1)).reduce((a, b) => a + b, 0);
    return ['After five years: ' + usd(plan(60)) + ' instead of ' + usd(all(60)) + ' dollars a month', 'Paid in total over five years: ' + usd(s(plan)) + ' against ' + usd(s(all)) + ' dollars.' + (v.d < v.h ? ' You delete before the data ever becomes cold.' : v.d === 60 ? ' Without an end date the line still rises for ever, only more slowly.' : ' With an end date the bill stops growing.')];
  } });

K.fig('s01_idle', { w: 620, h: 260, label: 'Load over a day and the capacity that is paid for', s: [['a', 'Requests per second, on average', 0, 4, 0.1, 1.5, x => fmt(10 ** x, 10 ** x < 10 ? 1 : 0)], ['p', 'The peak is higher by', 2, 20, 1, 5, x => '× ' + x]],
  draw(v, g) {
    const a = 10 ** v.a, lo = 0.3, w = 24 * (1 - lo) / ((v.p - lo) * Math.sqrt(Math.PI)), L = h => { const d = Math.min(Math.abs(h - 19), 24 - Math.abs(h - 19)); return a * (lo + (v.p - lo) * Math.exp(-((d / w) ** 2))); };
    const n = Math.max(2, Math.ceil(a * v.p / 640) + 1), cap = n * 800, top = cap * 1.12, dec = top < 100 ? 1 : 0;
    g.axes({ x: [0, 24], y: [0, top], xt: [0, 6, 12, 18, 24], yt: [0, cap / 2, cap], xl: 'hour of the day', yl: 'requests per second', pad: [62, 16, 48, 40] });
    g.area(() => cap, 0, 24, ORANGE, 0.16); g.area(L, 0, 24, BLUE, 0.55); g.line(0, cap, 24, cap, ORANGE, 3); g.curve(L, BLUE, 3);
    g.legend([['paid for: ' + n + ' servers', ORANGE], ['used', BLUE]], 16, 78);
    const srv = n * 150, fn = a * 2.592 * 0.62;
    return [fmt(a / cap * 100, a / cap < 0.1 ? 1 : 0) + '% of the paid capacity is used', 'Servers: ' + usd(srv) + ' dollars a month. Paying for each request: ' + usd(fn) + ' dollars. ' + (fn < srv * 0.8 ? 'Paying per request wins here: the servers mostly wait.' : fn > srv * 1.2 ? 'Servers win here: there is enough steady work for them.' : 'About equal. Then choose what your team already knows.') + ' You pay for servers by the <b>peak</b>, and for functions by the <b>average</b>.'];
  } });

K.fig('s01_cachepay', { w: 620, h: 250, label: 'Average time with and without a cache', s: [['h', 'Answered by the cache', 0, 100, 1, 60, x => x + '%'], ['c', 'Asking the cache takes', 0.2, 5, 0.1, 1, x => fmt(x, 1) + ' ms'], ['d', 'Asking the database takes', 1, 50, 1, 4, x => x + ' ms']],
  draw(v, g) {
    const f = h => v.c + (1 - h / 100) * v.d, top = (v.c + v.d) * 1.1, be = v.c / v.d * 100;
    g.axes({ x: [0, 100], y: [0, top], xt: [0, 25, 50, 75, 100], yt: [0, v.d], xl: 'share answered by the cache, in percent', yl: 'average time in ms', pad: [44, 16, 48, 44] });
    g.line(0, v.d, 100, v.d, ORANGE, 3, '6 4'); g.curve(f, BLUE, 3.5); g.dot(v.h, f(v.h), BLUE, 8); g.legend([['without a cache', ORANGE], ['with a cache', BLUE]], 16, 60);
    if (be < 100) g.line(be, 0, be, v.d, MUTED, 2, '3 4');
    return [fmt(f(v.h), 2) + ' ms instead of ' + v.d + ' ms', be >= 100 ? 'The cache is as slow as the database. It can never pay in time.' : v.h < be ? 'Below ' + fmt(be, 0) + '% the cache makes the page <b>slower</b>: most questions ask twice.' : 'Better than nothing from ' + fmt(be, 0) + '% on. The database does ' + (100 - v.h) + '% of its former work. For that you accept old answers, one more thing that can fail, and an empty cache after every restart.'];
  } });

K.flow('s01_final', { w: 720, h: 320, label: 'Shelf for ten million members',
  nodes: { u: [60, 160, 'Phone', 'client'], cd: [60, 55, 'CDN', 'cdn', 'book covers'], lb: [215, 160, 'Splitter', 'lb', 'load balancer'], pr: [390, 160, 'Program', 'service', '3 copies, 3 zones'], db: [590, 105, 'Database', 'db', 'zone 1'], sb: [590, 230, 'Stand-by', 'db', 'zone 2'], wk: [470, 275, 'Worker', 'worker', 'same program'], ml: [290, 275, 'Mail', 'ext'] },
  edges: ['u>cd', 'u>lb', 'lb>pr', 'pr>db', 'db>sb', 'db>wk', 'wk>ml'],
  scenes: [
    { t: 'Search', steps: [
      { t: 'Ask', go: ['u>lb', 'lb>pr', 'pr>db'], msg: ['“emma”', '', 'index look-up'], say: '1,200 per second at the peak. The three program copies are 50% busy, and 75% if one of them dies. The answer is 10 KB of text.' },
      { t: 'Pictures', go: 'u>cd', msg: 'covers', say: '98% of all bytes go this way and never touch our machines.' }] },
    { t: 'Borrow', steps: [
      { t: 'Ask', go: ['u>lb', 'lb>pr'], msg: ['borrow', 'borrow'], say: 'About 20 per second at the peak. Rare, and every single one matters.' },
      { t: 'One transaction', go: ['pr>db', 'db>sb'], msg: ['loan + note', 'copy'], say: 'The database refuses a second open loan for the same copy. The commit waits for the stand-by, so a confirmed loan lives in two buildings.' },
      { t: 'Answer now', go: ['pr>lb', 'lb>u'], msg: ['yours', 'yours'], say: 'About 30 ms. The mail is not finished, and it does not have to be.' },
      { t: 'Mail later', go: ['db>wk', 'wk>ml'], msg: ['open notes', 'send'], say: 'The worker finds the note and sends the mail. If the mail company is down, notes wait. Nobody at the counter notices.' }] },
    { t: 'The main database dies', steps: [
      { t: 'Gone', down: 'db', note: { db: '' }, say: 'A disk controller burns out in zone 1.' },
      { t: 'Take over', hot: ['sb'], note: { sb: 'is now the main one' }, edges: [], say: 'A watcher waits 15 seconds to be sure, then promotes the stand-by. The programs reconnect. About one minute without loans.' },
      { t: 'Still working', go: 'u>cd', msg: 'covers', say: 'Covers never stopped. Search answered from copies in memory, marked “state of 14:05”. No confirmed loan is lost.' }] }] });

K.design('s01_beds', { title: 'Which hospital has a free bed?', minutes: 45,
  brief: '<p>A country has 400 hospitals with 250 beds each. When an ambulance picks somebody up, its crew needs to know now: which hospital nearby has a free bed of the right kind (normal, intensive care, children)? Today they phone around.</p><p>Build a national bed board. Hospital staff update the beds. Control rooms and ambulances see free beds and can <b>hold</b> one for a patient on the way. 12,000 screens show the board all day. Afterwards, authorities must be able to see who changed what.</p><p>Write your own answer for each phase before you open the model answer.</p>',
  phases: [
    { t: 'Clarify', min: 5, ask: 'Who does what? What must always be true? Which wrong answer is the dangerous one? Write down your assumptions.', look: ['Three roles: ward staff (change beds), control room or ambulance (search, hold), authority (read history)', 'Invariant: a bed is held for or occupied by at most one patient', 'A bed shown as free that is not free is worse than the opposite', 'How long does a hold last? What happens when the ambulance does not come?', 'What does a hospital do when its connection is down? It must go on working', 'Patient names: do we need them at all? Probably only a case number'],
      model: '<p><b>In:</b> change the state of a bed, search free beds by kind and region, hold a bed, turn a hold into an admission, cancel, read the history. <b>Out:</b> medical records, staff planning, billing, route planning.</p><p><b>Always true:</b> at most one patient per bed, holds included. Every change has a person and a time. <b>Assumptions:</b> a hold lasts 20 minutes and can be extended. The board may be 5 seconds old. A hold is always checked against the truth. No names, only a case number, so that a leak hurts less. Hospitals keep working on paper or locally if the line is cut.</p><p><b>Promises:</b> hold and search 99.95% of valid requests per month, 95% within 500 ms, no confirmed hold lost after the failure of one building.</p>' },
    { t: 'Numbers', min: 5, ask: 'Beds, changes per second, reads per second, bytes, storage for ten years. What kind of problem is it?', look: ['100,000 beds', 'Say 6 changes per bed and day: 600,000 a day, 7 per second, about 35 at the peak', '12,000 screens asking every 5 seconds: 2,400 reads per second', 'The whole current state is a few MB', 'History: 600,000 × 200 B = 120 MB a day, 44 GB a year, 440 GB in ten years', 'Conclusion: tiny. Correctness and availability are the hard part'],
      model: '<p>400 × 250 = <b>100,000 beds</b>. 6 changes a day each (occupied, left, cleaning, free, held, cancelled) = 600,000 a day ≈ <b>7 per second</b>, times 5 ≈ <b>35 per second</b> at the peak. Screens: 12,000 / 5 s = <b>2,400 reads per second</b>, steady. Current state: 100,000 × 100 B = <b>10 MB</b>. It fits into the memory of a phone. History: 120 MB a day, <b>440 GB in ten years</b>.</p><p>So: one ordinary database handles the writes at about 1% of its ability. No splitting, no special database. All effort goes into two questions: can two crews get the same bed, and what happens when something is down?</p>' },
    { t: 'The calls', min: 4, ask: 'Write the four or five calls. Which ones must be safe to repeat, because an ambulance has a bad connection?', look: ['Search free beds: kind, region, or distance', 'Hold a bed with a key chosen by the client, so that a repeat does not take a second bed', 'Ward staff: change state, with the state they saw before', 'Changes since version N for the screens', 'Clear answers: held for you / just taken, here are three others / unknown, try again'],
      model: '<pre class="code"><code>GET  /beds/free?kind=icu&amp;near=52.5,13.4   -> list, "as of" time\nPOST /holds   {request_id, bed_id, case}   -> 201 held until 14:25\n                                           -> 409 taken + 3 others\nPOST /holds/{id}/admit | /extend | /cancel\nPOST /beds/{id}/state  {from, to}          -> 409 if "from" is old\nGET  /boards/{region}?since=81234          -> only what changed</code></pre><p>The ambulance’s device makes up <code>request_id</code> before the first try. If the answer is lost in a tunnel, it repeats the same request and gets the <b>same</b> hold, not a second bed.</p>' },
    { t: 'The data', min: 6, ask: 'Which tables? Where does the current state live, where the history? Which rule can the database itself guard?', look: ['One row per bed with kind, state, version, hold with an end time', 'One row per event, only added, never changed', 'Both written in the same transaction', 'Unique index on request_id', 'State changes are conditional: only from the state that was expected'],
      model: '<pre class="code"><code>beds(id, hospital, kind, state, case_no,\n     held_until, version, updated_at)\nbed_events(id, bed_id, from_state, to_state, case_no,\n           who, at, request_id UNIQUE)</code></pre><p>States: free, held, occupied, cleaning, closed. A bed has <b>one</b> column for its state and <b>one</b> for its case number. There is no place for a second patient, so the shape of the table protects the invariant. Every change writes the bed row and an event in one transaction. The events are the history for the authority, and they can rebuild the board. Index: (kind, state, hospital).</p>' },
    { t: 'First drawing', min: 4, ask: 'Draw the smallest system that keeps the promises. Give a reason for each box.', look: ['Splitter and three program copies in three zones: because of the promise, not the load', 'One database with a synchronous stand-by in another building', 'No queue, no cache cluster, no microservices: no number asks for them', 'Screens ask for changes since a version, or get them pushed'],
      model: '<p>Screens and devices → load balancer → 3 program copies in 3 zones → one relational database with a stand-by in a second zone that confirms every commit. A backup every night and the log of changes every few minutes go to another region.</p><p>Reasons: 35 writes and 2,400 small reads per second fit on one machine. The copies exist for failures only. Each program copy keeps the board in memory, refreshed every second with “changes since version N”, so that screens cost the database 3 small queries per second instead of 2,400. That is a cache of 10 MB without a new box.</p>' },
    { t: 'Hard part 1: two crews, one bed', min: 7, ask: 'Two crews tap the same free bed in the same second. Write the statement. What happens to a hold when the ambulance never arrives? What if the clock of a device is wrong?', look: ['One conditional UPDATE, and count the changed rows', 'The search result is only a suggestion. The hold decides', 'An expired hold is ignored in the condition; no clean-up job is needed for correctness', 'Only the clock of the database counts', 'Offer alternatives in the refusal', 'Extend before the end; a warning to the ward'],
      model: '<pre class="code"><code>UPDATE beds\n   SET state = \'held\', case_no = :case,\n       held_until = now() + interval \'20 minutes\',\n       version = version + 1\n WHERE id = :bed\n   AND (state = \'free\' OR\n        (state = \'held\' AND held_until &lt; now()));</code></pre><p>The database runs the two updates of one row one after the other. The first changes 1 row. The second finds the condition false and changes 0 rows: “just taken”, together with the three nearest others. No lock in the program, and it also works with many program copies.</p><p>If the ambulance never comes, the hold simply stops counting after 20 minutes, even if no clean-up job runs. <code>now()</code> is the clock of the database, so wrong clocks in ambulances do not matter. A patient who is really in the bed always wins: when the ward taps “occupied”, a running hold is cancelled and the crew gets an alarm at once.</p>' },
    { t: 'Hard part 2: the line is cut', min: 6, ask: 'A hospital loses its connection for 40 minutes. What does the hospital do, what does the board show, what may be held? What happens afterwards?', look: ['Say CAP for this operation: refuse holds at unreachable hospitals, or accept them as unsure', 'The hospital goes on: patients also walk in', 'The board shows age: “state of 14:02, connection lost”', 'Afterwards: local changes are sent in order; reality (a person in a bed) wins', 'Practised way without the system: phone numbers on every screen'],
      model: '<p>The truth about a bed is in the ward, not in our database. During the cut the ward keeps its changes locally, with a sequence number. The board shows the hospital in grey, with “no contact since 14:02” and the phone number. Holds there are <b>not</b> confirmed by the system: crews call. We give up availability of one action for one hospital, and keep the invariant. The other 399 hospitals notice nothing.</p><p>After the cut, the ward’s changes are sent in their order, each with its own request_id, so repeats do no harm. If a hold and a real patient meet, the patient wins, and the crew with the hold gets an alarm. The number of such conflicts per month is measured.</p>' },
    { t: 'Failures and operation', min: 5, ask: 'Take away each box. What do people see? Which three alarms do you want? How do you put a new version live?', look: ['Program copy: nobody notices', 'Main database: about a minute without holds; screens keep the last state with its time', 'Whole region: restore from the other region, phone in the meantime', 'Alarms on what people feel: failed holds, age of the board, hospitals without contact', 'A bed that has not changed for 24 hours is suspicious: ask the ward', 'New versions: one copy first, and never all at once'],
      model: '<p>Program copy dies: the load balancer leaves it out after a few seconds. Database dies: the stand-by takes over in 30 to 60 seconds with all confirmed holds; screens show the last board with its time. Mistake of a person or a bug: events allow us to rebuild the board at any minute, and backups are out of reach of the normal accounts.</p><p>Alarms: more than 1% failed holds in 5 minutes, board older than 15 seconds, more than 3 hospitals without contact. A quiet danger is data that looks fine and is wrong: wards forget to tap. So show the age of each ward’s last change, and compare every night with the hospital’s own system.</p>' },
    { t: 'A hundred times larger', min: 3, ask: 'The whole world uses it: 10 million beds, 1.2 million screens. What breaks first, and what does not?', look: ['Writes: 700 per second average, 3,500 at the peak: possible, but one accident would hit all', 'Screens: 240,000 questions per second: push changes instead, or let copies near the users answer', 'Beds in one country do not depend on another: one complete system per country', 'Privacy laws ask for the same border'],
      model: '<p>Writes: 700 per second, 3,500 at the peak. One strong database could still do it. We split anyway, by country: laws demand it, distance costs time, and no failure should reach all hospitals of the world. Every country is a cell with exactly the drawing from above. Screens: 240,000 questions per second would be the first real load problem, but a country has only its share, and pushing changes over open connections (Workbook 11) removes most of them.</p><p><b>What would change the design?</b> If holds became payments, or if beds had to be assigned automatically by an algorithm for a whole region, the hard part would be fairness and optimisation, no longer the storage.</p>' }] });
}
