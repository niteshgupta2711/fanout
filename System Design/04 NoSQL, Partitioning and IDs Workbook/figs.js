{
const { fmt, big, hash } = K, C4 = [K.BLUE, K.ORANGE, K.GREEN, K.PURPLE], L4 = ['A', 'B', 'C', 'D'];
const range = n => Array.from({ length: n }, (_, i) => i);

/* ===== Unit 1 ===== */
K.fig('s04_runway', { h: 270, label: 'Two limits of one machine over time', s: [
  ['w', 'Peak writes per second today', 500, 10000, 500, 3000, x => fmt(x)], ['g', 'Growth of the write rate per year', 1, 4, 0.25, 2, x => '×' + fmt(x)],
  ['b', 'Bytes per row', 100, 2000, 100, 500, x => fmt(x) + ' B'], ['d', 'Disk', 2, 64, 2, 16, x => x + ' TB']],
  draw(v, g) {
    const lg = Math.log(v.g), wr = t => v.w * v.g ** (t / 12) / 12000 * 100, mo = 2.628e6, rate = v.w / 3 * v.b * mo;
    const dk = t => rate * (v.g === 1 ? t : 12 / lg * (v.g ** (t / 12) - 1)) / (v.d * 1e12) * 100;
    const hit = f => { for (let t = 0; t <= 600; t += 0.25) if (f(t) >= 100) return t; return Infinity; }, a = hit(wr), b = hit(dk);
    g.axes({ x: [0, 48], y: [0, 130], xt: [0, 12, 24, 36, 48], yt: [0, 50, 100], xl: 'months from today', yl: '% of what one machine can do' });
    g.line(0, 100, 48, 100, 'var(--red)', 2, '6 4');
    const cut = f => { const p = []; for (let t = 0; t <= 48; t += 0.25) { const y = f(t); if (y > 130) break; p.push([t, y]); } return p; };
    g.path(cut(wr), K.BLUE, 3); g.path(cut(dk), K.ORANGE, 3); g.legend([['writes (limit 12,000/s)', K.BLUE], ['disk', K.ORANGE]], 14, 300);
    const say = m => (m === Infinity || m > 240 ? 'not within 20 years' : 'after ' + fmt(m, 0) + ' months');
    return ['Writes hit the limit ' + say(a) + ', the disk ' + say(b), (a === b ? 'Both at about the same time.' : b < a ? 'The disk is first. Ask how old the rows are: moving old ones away may be all you need.' : 'Writes are first. No copy, cache or index divides them. If the biggest machine is not enough, you must split.') + ' Assumption: average rate = one third of the peak, and every row is kept.'];
  } });

K.flow('s04_split', { w: 640, h: 310, label: 'A question with the partition key and one without it',
  nodes: { u: [70, 155, 'Library app', 'client'], r: [250, 155, 'Router', 'lb', 'knows the split'], a: [520, 50, 'Shard A', 'db', 'cards 0–33'], b: [520, 155, 'Shard B', 'db', 'cards 34–66'], c: [520, 260, 'Shard C', 'db', 'cards 67–99'] },
  edges: ['u>r', 'r>a', 'r>b', 'r>c'], scenes: [
    { t: 'Key in the question', steps: [
      { t: 'Ask', go: 'u>r', msg: 'card 12?', say: 'Ana asks for her own loans. The question contains the partition key, card 12.' },
      { t: 'Route', go: 'r>a', msg: 'card 12', say: 'Card 12 is between 0 and 33, so only shard A can have these rows. B and C never hear about the question.' },
      { t: 'Answer', go: ['a>r', 'r>u'], msg: ['4 loans', '4 loans'], say: 'One machine worked. If B or C were down, Ana would not notice.' }] },
    { t: 'No key', steps: [
      { t: 'Ask', go: 'u>r', msg: 'who has atlas 9?', say: 'The librarian knows the book and not the card.' },
      { t: 'Everyone searches', go: ['r>a', 'r>b', 'r>c'], msg: ['atlas 9?', 'atlas 9?', 'atlas 9?'], say: 'Nothing says where the row is. All three shards must look. This is three times the work for one answer.' },
      { t: 'Wait for the last', go: ['a>r', 'b>r', 'c>r'], msg: ['no', 'yes: 41', 'no'], say: 'The router can only say “nobody else has it” when all three have replied. The slowest shard sets the time.' },
      { t: 'One shard is down', go: ['r>a', 'r>b', 'r>c'], msg: ['atlas 9?', 'atlas 9?', 'atlas 9?'], bad: 1, down: 'c', say: 'With C down the answer is incomplete. The more shards a question needs, the more often this happens.' }] },
    { t: 'A replica is a copy', nodes: { a: [430, 50, 'Shard A', 'db', 'cards 0–33'], b: [430, 155, 'Shard B', 'db', 'cards 34–66'], c: [430, 260, 'Shard C', 'db', 'cards 67–99'], a2: [570, 50, 'Copy of A', 'db', 'cards 0–33'], c2: [570, 260, 'Copy of C', 'db', 'cards 67–99'] }, edges: [['a>a2', { dash: 1 }], ['c>c2', { dash: 1 }]], steps: [
      { t: 'A write', go: ['r>a', 'a>a2'], msg: ['new loan', ''], say: 'A new loan for card 12 goes to shard A, and shard A sends it to its copy. Both machines do the write.' },
      { t: 'What the copy gives you', go: 'r>a2', msg: '', down: 'a', say: 'If A fails, the copy takes over. The copy holds the same cards 0–33. It made shard A safer, and it did not make it smaller.' }] }] });

K.fig('s04_place', { h: 196, label: 'Twenty loans placed on four shards', pick: [['m', 'Placement rule', ['range: 5 neighbours per shard', 'hash of the number', 'directory: loans 1 to 12 belong to one big school on A']]],
  s: [['f', 'Ask for loans from', 1, 20, 1, 6], ['n', 'How many in a row', 1, 10, 1, 4]],
  draw(v, g) {
    const own = i => (v.m === 0 ? Math.min(3, Math.floor((i - 1) / 5)) : v.m === 1 ? hash('loan' + i, 5) % 4 : i <= 12 ? 0 : 1 + (i - 13) % 3);
    const to = Math.min(20, v.f + v.n - 1), asked = new Set(), cnt = [0, 0, 0, 0];
    range(20).forEach(k => { const i = k + 1, o = own(i), x = 14 + (k % 10) * 60, y = 8 + Math.floor(k / 10) * 54, on = i >= v.f && i <= to; cnt[o]++; if (on) asked.add(o);
      g.px.rect(x, y, 52, 44, C4[o], null, on ? 0.55 : 0.14); g.px.text(x + 26, y + 19, String(i), 'middle', true); g.px.text(x + 26, y + 36, 'shard ' + L4[o], 'middle', on, 11); });
    L4.forEach((l, o) => { const x = 14 + o * 150, on = asked.has(o); g.px.rect(x, 128, 138, 52, C4[o], null, on ? 0.45 : 0.08); g.px.text(x + 69, 150, 'Shard ' + l + ': ' + cnt[o] + ' loans', 'middle', true); g.px.text(x + 69, 169, on ? 'must answer' : 'not asked', 'middle', false, 12); });
    return ['Loans ' + v.f + ' to ' + to + ': ' + asked.size + ' of 4 shards must answer', ['Neighbours live together, so a short range needs one or two shards. Loan 21 and all later ones would go to D.', 'Neighbours are scattered. A range of four usually touches three or four shards, but new loans spread out by themselves.', 'A person decided this map. The big school has shard A to itself, and somebody must keep the map correct.'][v.m]];
  } });

K.fig('s04_keychoice', { label: 'Shard visits per second for three partition keys', s: [['n', 'Number of shards', 1, 64, 1, 16], ['a', '“My loans” per second (knows the member)', 0, 10000, 500, 5000, x => fmt(x)], ['b', '“Who has this copy?” per second (knows the copy)', 0, 3000, 100, 300, x => fmt(x)]],
  draw(v, g) {
    const n = v.n, wr = 1000, T = [['member_id', v.a, v.b * n, 2 * n], ['copy_id', v.a * n, v.b, 2 * n], ['branch_id', v.a * n, v.b * n, 2]], tot = T.map(r => r[1] + r[2] + r[3] + wr), best = tot.indexOf(Math.min(...tot));
    g.table(['Partition key', 'My loans', 'Who has it?', 'Overdue at a branch (2/s)', 'Writes', 'Total visits'], T.map((r, i) => [(i === best ? '<b>' + r[0] + ' ✓</b>' : r[0]), fmt(r[1]), fmt(r[2]), fmt(r[3]), fmt(wr), '<b>' + fmt(tot[i]) + '</b>']));
    return ['Best here: ' + T[best][0] + ', about ' + fmt(tot[best] / n, 0) + ' visits per second on each shard', n === 1 ? 'With one shard every key costs the same. The choice only matters after the split.' : 'The worst key costs ' + fmt(Math.max(...tot) / tot[best], 1) + ' times as much. Per shard, the worst key gives ' + fmt(Math.max(...tot) / n, 0) + ' visits, and that number hardly falls when you add machines.'];
  } });

K.trace('s04_merge', { code: `
heap = []     # (loan time, shard)
for s in shards:
    heap.push(first_row(s))   # newest

page = []
while len(page) < 5:
    row = heap.pop_newest()
    page.append(row)
    heap.push(next_row(row.shard))`, steps: [
  { line: [1, 2, 3], vars: { 'A sends': '18:09, 18:02, 17:40 …', 'B sends': '18:07, 18:06, 18:05 …', 'C sends': '17:58, 17:31, 17:12 …', heap: 'A 18:09, B 18:07, C 17:58', page: '–' }, say: 'Each shard sent its own 5 newest rows, sorted. The heap holds only the front row of each list.' },
  { line: [7, 8, 9], vars: { heap: 'B 18:07, A 18:02, C 17:58', page: '18:09 (A)' }, say: 'The newest front row is A 18:09. It goes on the page, and A’s next row takes its place in the heap.' },
  { line: [7, 8, 9], vars: { heap: 'B 18:06, A 18:02, C 17:58', page: '18:09 A, 18:07 B' }, say: 'B 18:07 is next. B’s following row, 18:06, enters the heap.' },
  { line: [7, 8, 9], vars: { heap: 'B 18:05, A 18:02, C 17:58', page: '18:09 A, 18:07 B, 18:06 B' }, say: 'B again. Two rows from the same shard in a row are normal.' },
  { line: [7, 8, 9], vars: { heap: 'A 18:02, C 17:58, B next', page: '18:09 A, 18:07 B, 18:06 B, 18:05 B' }, say: 'And B a third time. If B had sent only one or two rows, this page would already be wrong.' },
  { line: [6, 7, 8], vars: { page: '18:09 A, 18:07 B, 18:06 B, 18:05 B, 18:02 A' }, say: 'Five rows: done. C sent 5 rows and none was used. That waste is the price of not knowing in advance.' }] });

K.seq('s04_two', { label: 'Moving credit between two shards', w: 660, actors: [['p', 'App', 'service'], ['a', 'Shard A (Ana)', 'db'], ['c', 'Shard C (Bo)', 'db']], scenes: [
  { t: 'Two commits', steps: [
    { from: 'p', to: 'a', msg: 'Ana: minus 10', say: 'Ana has 30 credits, Bo has 5. The app takes 10 from Ana.' }, { from: 'a', to: 'p', msg: 'committed', k: 'reply', say: 'Ana now has 20. This is final.' },
    { at: 'p', msg: 'crash', k: 'crash', say: 'The app dies before it talks to shard C. Ana 20, Bo 5: ten credits have vanished, and nobody knows.' }] },
  { t: 'Commit plus message', steps: [
    { from: 'p', to: 'a', msg: 'minus 10 + note “77: C plus 10”', say: 'Both changes are on shard A, so one local transaction covers them.' }, { from: 'a', to: 'p', msg: 'committed', k: 'reply', say: 'The plan to finish now survives any crash.' },
    { at: 'p', msg: 'crash', k: 'crash', say: 'The same crash as before.' }, { from: 'a', to: 'c', msg: '77: plus 10', k: 'async', say: 'A worker reads unfinished notes from A and delivers them, again and again until it gets an answer.' },
    { at: 'c', msg: 'plus 10, remember 77', say: 'Bo has 15. C stores the number 77 in the same local transaction.' }, { from: 'a', to: 'c', msg: '77 again', k: 'async', say: 'A second delivery changes nothing, because C already knows 77.' }] },
  { t: 'Two-phase commit', steps: [
    { from: 'p', to: 'a', msg: 'prepare: minus 10', say: 'The app acts as coordinator. “Prepare” means: check it, store it, lock the row, and promise that you can commit.' }, { from: 'p', to: 'c', msg: 'prepare: plus 10', say: 'Same question to C.' },
    { from: 'a', to: 'p', msg: 'ready', k: 'reply', say: 'A promises.' }, { from: 'c', to: 'p', msg: 'ready', k: 'reply', say: 'C promises.' },
    { at: 'p', msg: 'crash before the decision', k: 'crash', say: 'Now A and C hold locks and may neither commit nor give up on their own. No money is lost, but both rows are blocked until the coordinator, or its stored decision, comes back.' }] }] });

K.fig('s04_tail', { h: 270, label: 'Slow pages against number of shards', s: [['n', 'Shards asked per page', 1, 200, 1, 100], ['p', 'Chance that one shard is slow', 0.1, 5, 0.1, 1, x => fmt(x, 1) + '%']],
  draw(v, g) {
    const p = v.p / 100, f = q => n => 100 * (1 - (1 - q) ** n);
    g.axes({ x: [0, 200], y: [0, 105], xt: [1, 50, 100, 150, 200], yt: [0, 25, 50, 75, 100], xl: 'shards asked', yl: '% of pages that are slow' });
    g.curve(f(p), K.ORANGE, 3, null, 1, 200); g.curve(f(p * p), K.GREEN, 3, null, 1, 200); g.dot(v.n, f(p)(v.n), K.ORANGE, 7); g.dot(v.n, f(p * p)(v.n), K.GREEN, 7);
    g.legend([['one try', K.ORANGE], ['second try for slow shards', K.GREEN]], 14, 340);
    const a = f(p)(v.n), b = f(p * p)(v.n);
    return [fmt(a, 1) + '% of pages are slow, ' + fmt(b, 2) + '% with a second try', 'Quick estimate for small numbers: ' + v.n + ' × ' + fmt(v.p, 1) + '% = ' + fmt(v.n * v.p, 0) + '%. ' + (v.n * v.p > 40 ? 'It is too high here, because one page can meet several slow shards.' : 'It is close, because pages with two slow shards are rare.') + ' The green line assumes that the two copies are slow independently.'];
  } });

/* ===== Unit 2 ===== */
K.seq('s04_lost', { label: 'Two writers change one recipe', w: 680, actors: [['m', 'Mara', 'client'], ['s', 'Store', 'db'], ['j', 'Import job', 'worker']], scenes: [
  { t: 'Replace everything', steps: [
    { from: 's', to: 'm', msg: 'title “Cake”, 40 min', k: 'reply', say: 'Mara loads the recipe. The title is wrong and the time is wrong.' }, { from: 's', to: 'j', msg: 'title “Cake”, 40 min', k: 'reply', say: 'The import job loads the same version.' },
    { from: 'm', to: 's', msg: 'save “Cake”, 45 min', say: 'Mara corrects the time. The whole recipe is saved.' }, { from: 'j', to: 's', msg: 'save “Nut cake”, 40 min', bad: 1, say: 'The job corrects the title and saves its whole copy, with the old time in it. Mara’s 45 is gone.' }] },
  { t: 'Change one field', steps: [
    { from: 'm', to: 's', msg: 'set minutes = 45', say: 'Only the field that changed is sent.' }, { from: 'j', to: 's', msg: 'set title = “Nut cake”', say: 'The job sends only the title. Both changes survive.' },
    { at: 's', msg: '“Nut cake”, 45 min', say: 'This works because the two writers touch different fields.' }, { from: 'j', to: 's', msg: 'set minutes = 35', bad: 1, say: 'If the job also sets the time, it overwrites Mara. A field update does not notice a conflict on the same field.' }] },
  { t: 'Only if version is 1', steps: [
    { from: 's', to: 'm', msg: '40 min, version 1', k: 'reply', say: 'The record carries a counter.' }, { from: 's', to: 'j', msg: '40 min, version 1', k: 'reply', say: 'Both writers have seen version 1.' },
    { from: 'm', to: 's', msg: 'if version 1: 45, version 2', say: 'The condition holds. The store checks and writes in one step.' }, { from: 'j', to: 's', msg: 'if version 1: 35, version 2', bad: 1, say: 'The version is 2 now. The store refuses.' }, { from: 's', to: 'j', msg: 'refused, read again', k: 'reply', say: 'The job learns that something changed. Nothing was lost in silence.' }] }] });

K.fig('s04_embed', { h: 240, label: 'Bytes written for a growing list', s: [['n', 'Comments', 50, 2000, 50, 100, x => fmt(x)], ['b', 'Bytes per comment', 50, 1000, 50, 200, x => x + ' B']],
  draw(v, g) {
    const grow = n => v.b * n * (n + 1) / 2 / 1e6, sep = n => v.b * n / 1e6, top = Math.max(1, grow(v.n) * 1.15);
    g.axes({ x: [0, v.n], y: [0, top], xt: [0, v.n / 2, v.n], yt: [0, K.round(top / 2, 1), K.round(top, 1)], xl: 'comments added so far', yl: 'MB written in total' });
    g.curve(grow, K.ORANGE, 3); g.curve(sep, K.GREEN, 3); g.legend([['inside one record', K.ORANGE], ['one record each', K.GREEN]], 14, 300);
    return [K.bytes(grow(v.n) * 1e6) + ' written inside one record, ' + K.bytes(sep(v.n) * 1e6) + ' as separate records', 'The list itself is only ' + K.bytes(v.b * v.n) + '. Ten times as many comments cost about a hundred times as many bytes, because each addition writes the whole list again.' + (v.b * v.n > 4e5 ? ' This list is already above the 400 KB limit of a DynamoDB item.' : '')];
  } });

K.fig('s04_layout', { h: 268, label: 'Twelve readings stored in three layouts', pick: [['l', 'Layout', ['rows in order of arrival', 'columnar: one field after another', 'wide-column: grouped by station, sorted by time']], ['q', 'Question', ['average temperature of all stations', 'temperature in the last 2 readings of station 7']]],
  draw(v, g) {
    const R = [[7, 1, 11, 3], [8, 1, 9, 5], [9, 1, 14, 2], [8, 2, 9, 6], [7, 2, 12, 3], [9, 2, 15, 1], [9, 3, 15, 2], [7, 3, 13, 4], [8, 3, 10, 5], [7, 4, 13, 3], [9, 4, 16, 2], [8, 4, 11, 4]], H = ['station', 'hour', 'temp', 'wind'];
    const rows = v.l === 2 ? [...R].sort((a, b) => a[0] - b[0] || a[1] - b[1]) : R;
    const read = (r, c) => (v.l === 0 ? true : v.l === 1 ? (v.q === 0 ? c === 2 : c < 3) : v.q === 0 ? true : r[0] === 7 && r[1] > 2), want = (r, c) => c === 2 && (v.q === 0 || (r[0] === 7 && r[1] > 2));
    let n = 0;
    if (v.l !== 1) rows.forEach((r, i) => { const x0 = 20 + Math.floor(i / 6) * 300, y = 34 + (i % 6) * (v.l === 2 ? 37 : 37); r.forEach((q, c) => { const on = read(r, c); n += on; g.px.rect(x0 + c * 68, y, 62, 30, on ? K.ORANGE : K.SOFT, null, on ? (want(r, c) ? 0.6 : 0.25) : 0.35); g.px.text(x0 + c * 68 + 31, y + 20, String(q), 'middle', want(r, c)); }); });
    else H.forEach((h, c) => { g.px.text(14, 58 + c * 58, h, 'start', true); R.forEach((r, i) => { const on = read(r, c); n += on; g.px.rect(76 + i * 45, 36 + c * 58, 40, 34, on ? K.ORANGE : K.SOFT, null, on ? (want(r, c) ? 0.6 : 0.25) : 0.35); g.px.text(96 + i * 45, 58 + c * 58, String(r[c]), 'middle', want(r, c)); }); });
    if (v.l !== 1) [0, 1].forEach(k => H.forEach((h, c) => g.px.text(51 + k * 300 + c * 68, 22, h, 'middle', true, 12)));
    return [n + ' of 48 cells read, ' + (v.q === 0 ? 12 : 2) + ' needed', [['Every row is read whole, although only the temperature is wanted.', 'Nothing says where station 7 is, so all rows are read.'], ['Only one field is read. This is the case columnar stores are made for.', 'Station and hour must be searched to find the rows, then the temperature. Real engines skip blocks when the data is sorted, but one record still lies in several places.'], ['The groups do not help here: every group is needed, with all its fields.', 'Go to the group of station 7, jump to the last two rows, read them, stop.']][v.l][v.q] + ' Dark cells hold the answer, light orange ones were read for nothing.'];
  } });

K.fig('s04_hops', { h: 260, label: 'Candidate paths by number of steps', s: [['d', 'Friends per person', 2, 200, 1, 50], ['k', 'Steps', 1, 6, 1, 3]], pick: [['h', 'Hub', ['no hub', 'one person at step 1 has 100,000 friends']]],
  draw(v, g) {
    const at = k => (v.h && k > 1 ? ((v.d - 1) * v.d + 1e5) * v.d ** (k - 2) : v.d ** k), top = 15;
    g.axes({ x: [0.4, 6.6], y: [0, top], xt: [1, 2, 3, 4, 5, 6], yt: [0, 3, 6, 9, 12, 15], xl: 'steps from the start', yl: 'candidate paths, as a power of ten (6 = one million)' });
    range(6).forEach(i => { const k = i + 1, y = Math.log10(at(k)), on = k <= v.k; g.bar(k, y, on ? K.ORANGE : K.SOFT, 0.6); g.text(k, y > 4.6 && y < 5.9 ? 6.35 : y + 0.45, big(at(k), 1), 'middle', on); });
    g.line(0.4, 6, 6.6, 6, 'var(--red)', 1.5, '6 4');
    return [big(at(v.k)) + ' candidates after ' + v.k + (v.k === 1 ? ' step' : ' steps'), (at(v.k) > 1e6 ? 'More than a million candidates. The engine meets them before any “limit 20” can help.' : 'Still manageable.') + ' Each step multiplies by ' + v.d + (v.h ? '. The hub alone adds 100,000 candidates at step 2.' : '.')];
  } });

K.fig('s04_quorum', { h: 178, label: 'Overlap of write and read copies', s: [['n', 'Copies N', 3, 7, 1, 3], ['w', 'Write waits for W', 1, 7, 1, 2], ['r', 'Read asks R', 1, 7, 1, 2]],
  draw(v, g) {
    const n = v.n, w = Math.min(v.w, n), r = Math.min(v.r, n), dx = 600 / n;
    range(n).forEach(i => { const x = 10 + dx * (i + 0.5), a = i < w, b = i >= n - r; g.px.dot(x, 86, 24, a ? K.ORANGE : K.SOFT); g.px.text(x, 91, a ? 'new' : 'old', 'middle', true); if (a) g.px.text(x, 46, 'written', 'middle', false, 12); if (b) { g.px.rect(x - 34, 54, 68, 64, K.BLUE, null, 0.16); g.px.text(x, 136, 'read', 'middle', a, 12); } });
    g.px.text(310, 20, 'Worst case: the read avoids the written copies as far as it can', 'middle'); g.px.text(310, 166, 'W + R = ' + (w + r) + (w + r > n ? ' is more than ' : ' is not more than ') + 'N = ' + n, 'middle', true);
    const o = w + r - n;
    return [o > 0 ? 'Overlap: at least ' + o + (o === 1 ? ' copy' : ' copies') + '. A completed write is seen.' : 'No guaranteed overlap. A read can miss a completed write.', 'Reads survive ' + (n - r) + ' lost ' + (n - r === 1 ? 'copy' : 'copies') + ', writes survive ' + (n - w) + '. ' + (w === n ? 'Every write needs every machine: one restart blocks writes.' : w * 2 <= n ? 'Two writes can also succeed on separate copies without meeting.' : 'Any two writes meet on at least one copy.')];
  } });

K.seq('s04_stale', { label: 'New value first, old value later', w: 700, actors: [['w', 'Writer', 'client'], ['a', 'Copy 1', 'db'], ['b', 'Copy 2', 'db'], ['c', 'Copy 3', 'db'], ['r', 'Readers', 'client']], steps: [
  { from: 'w', to: 'a', msg: 'price = 9', say: 'All copies hold price 7. The writer sends 9 to all three. The first message arrives quickly.' }, { at: 'b', msg: 'message still on its way', say: 'Copies 2 and 3 have not received it yet. The write has 1 of 2 confirmations, so it is not complete.' },
  { from: 'r', to: 'a', msg: 'reader 1?', say: 'Reader 1 asks copies 1 and 2.' }, { from: 'a', to: 'r', msg: '9 (newer)', k: 'reply', say: 'Copy 1 says 9, copy 2 says 7. The newest wins: reader 1 shows 9.' },
  { from: 'r', to: 'c', msg: 'reader 2?', say: 'Later, reader 2 asks copies 2 and 3.' }, { from: 'c', to: 'r', msg: '7', k: 'reply', bad: 1, say: 'Both still hold 7. Reader 2 started after reader 1 had finished, and yet it sees the older price. R + W > N was respected all the time.' },
  { from: 'w', to: 'b', msg: 'price = 9', say: 'Now the write completes. If reader 1 had first copied the 9 to a second copy before answering, reader 2 would have seen it. That is what “repair while reading” does.' }] });

K.decide('s04_store', { start: 'a', at: {
  a: { q: 'Can you name one frequent operation that your relational database does too slowly, after indexes and a prepared summary table?', o: [['No', 'stay'], ['Yes', 'b']] },
  b: { q: 'What is the limit?', o: [['Reads of the same data', 'cache'], ['Writes or data size on one machine', 'c'], ['Search in text or many free filters', 'search'], ['Sums over most of the rows', 'olap'], ['Following chains of unknown length', 'graph']] },
  c: { q: 'Do most operations name one key (user, device, chat), and can you list them today?', o: [['Yes', 'd'], ['No, joins and new questions keep coming', 'dsql']] },
  d: { q: 'What does one key give you?', o: [['One value, always whole', 'kv'], ['One bounded record with fields', 'doc'], ['A long sorted list per key', 'wide']] },
  stay: { a: 'Stay with the relational database', why: 'You have no operation to improve yet. A second store would only add backups, monitoring and lag.' },
  cache: { a: 'Add read replicas or a cache', why: 'Repeated reads do not need another data model. See Workbook 05, Caching and Fast Reads.' },
  search: { a: 'Add a search engine as a derived copy', why: 'Keep the truth where it is and feed the engine from it. See Workbook 09, Search and Retrieval.' },
  olap: { a: 'Add a columnar store as a derived copy', why: 'Reports read few fields of many rows. See Workbook 10, Analytics and Sketches.' },
  graph: { a: 'Try a recursive query first, then a graph store', why: 'Measure with your real hubs. Move when chains are a central part of the product and the table version is too slow or too hard to maintain.' },
  dsql: { a: 'Distributed SQL, or sharded SQL with a careful key', why: 'You keep joins and transactions. Those that cross shards cost extra round trips, so the choice of the key still matters.' },
  kv: { a: 'Key-value store', why: 'One exact key, one opaque value. The simplest thing that scales. Check the size limit, expiry and conditional writes.' },
  doc: { a: 'Document store', why: 'The record is a bounded aggregate. Plan validation, versions, and who updates the copied facts.' },
  wide: { a: 'Wide-column store, or DynamoDB with a sort key', why: 'Partition by the key, sort inside it, and bucket by time so that no partition grows without limit.' } } });

/* ===== Unit 3 ===== */
K.flow('s04_trips', { w: 640, h: 300, label: 'Four round trips or one', nodes: { u: [66, 150, 'Phone', 'client'], a: [220, 150, 'Tracking API', 'service'], p: [520, 40, 'parcels', 'db'], e: [520, 115, 'events', 'db'], d: [520, 190, 'depots', 'db'], c: [520, 265, 'couriers', 'db'] }, edges: ['u>a', 'a>p', 'a>e', 'a>d', 'a>c'], scenes: [
  { t: 'Tables copied over', steps: [
    { t: 'Trip 1', go: 'a>p', msg: 'parcel 88', say: 'The API reads the parcel. Waited so far: 5 ms.', note: { a: '5 ms' } },
    { t: 'Trip 2', go: 'a>e', msg: 'events of 88', say: 'Then its events. It could not be sent earlier only because the code was written that way.', note: { a: '10 ms' } },
    { t: 'Trip 3', go: 'a>d', msg: 'depot 4', say: 'The last event names depot 4, so this request really had to wait for the previous answer.', note: { a: '15 ms' } },
    { t: 'Trip 4', go: 'a>c', msg: 'courier 3', say: 'And the courier’s name. Four trips in a row, 20 ms, and four chances to meet a slow shard.', note: { a: '20 ms' }, bad: 1 }] },
  { t: 'One partition per parcel', nodes: { p: [520, 150, 'PARCEL#88', 'db', 'parcel + events + names'], e: [520, 40, 'other parcels', 'db'], d: [520, 265, 'other parcels ', 'db'], c: [360, 270, 'Writer', 'worker', 'on each scan'] }, edges: [['c>p', { dash: 1 }]], steps: [
    { t: 'Prepared earlier', go: 'c>p', msg: 'event + depot name', say: 'When a scan is stored, the writer also stores the depot’s name in the event. The join is paid once, at write time.' },
    { t: 'One trip', go: 'a>p', msg: 'all rows of 88', say: 'The page needs one read from one place: 5 ms.', note: { a: '5 ms' } },
    { t: 'What it costs', go: 'c>p', msg: 'new name?', say: 'If a depot changes its name, old events keep the old one. For a history that is right. For a live fact, somebody must update the copies.' }] }] });

K.fig('s04_pk', { label: 'A table with partition key and sort key', pick: [['q', 'Question', ['parcel 88 with everything', 'events of parcel 88 on 1 March', 'the newest parcel of customer 5', 'route of courier 3 on 2 March', 'all events scanned at depot 4']]],
  draw(v, g) {
    const T = [['PARCEL#88', 'META', 'to: Oslo, 2 kg'], ['PARCEL#88', 'EVENT#2026-03-01T08:15', 'depot 1'], ['PARCEL#88', 'EVENT#2026-03-01T14:02', 'depot 4'], ['PARCEL#88', 'EVENT#2026-03-02T07:40', 'in van 3'], ['CUST#5', 'PROFILE', 'Ana'], ['CUST#5', 'PARCEL#2026-02-27#081', 'delivered'], ['CUST#5', 'PARCEL#2026-03-01#088', 'on its way'], ['COURIER#3', 'STOP#2026-03-02#001#091', 'Elm Road 4'], ['COURIER#3', 'STOP#2026-03-02#002#088', 'Oak Street 9'], ['COURIER#3', 'STOP#2026-03-03#001#095', 'Hill 2']];
    const Q = [[i => i < 4, 'PK = PARCEL#88', 'One partition, read from start to end: the parcel and its history together.', i => i < 4], [i => i === 1 || i === 2, 'PK = PARCEL#88, SK begins with EVENT#2026-03-01', 'One stretch inside one partition.', i => i === 1 || i === 2], [i => i === 6, 'PK = CUST#5, SK begins with PARCEL#, backwards, limit 1', 'The date stands first in the sort key, so “newest” is simply the end of the stretch.', i => i === 6], [i => i === 7 || i === 8, 'PK = COURIER#3, SK begins with STOP#2026-03-02', 'The stop number has three digits, so stop 010 will come after 009.', i => i === 7 || i === 8], [i => i === 2, 'no partition key: scan every partition', 'All 10 rows are read to find 1, on every shard. This question needs its own key or an index.', () => true]][v.q];
    let n = 0; const rows = T.map((r, i) => { const rd = Q[3](i), hit = Q[0](i); n += rd; return [...r.map(x => (hit ? '<b>' + x + '</b>' : x)), rd ? (hit ? '✓ read, wanted' : 'read, thrown away') : '']; });
    g.table(['PK (place)', 'SK (order)', 'data', ''], rows);
    return [Q[1], n + ' of 10 rows read. ' + Q[2]];
  } });

K.flow('s04_index', { w: 660, h: 300, label: 'Local and global secondary index', nodes: { r: [80, 150, 'Router', 'lb'], a: [300, 45, 'Shard A', 'db', 'rows'], b: [300, 150, 'Shard B', 'db', 'rows'], c: [300, 255, 'Shard C', 'db', 'rows'] }, edges: ['r>a', 'r>b', 'r>c'], scenes: [
  { t: 'Local', nodes: { ia: [540, 45, 'phones of A', 'store', 'index part'], ib: [540, 150, 'phones of B', 'store', 'index part'], ic: [540, 255, 'phones of C', 'store', 'index part'] }, edges: [['a>ia', { dash: 1 }], ['b>ib', { dash: 1 }], ['c>ic', { dash: 1 }]], steps: [
    { t: 'Write', go: ['r>b', 'b>ib'], msg: ['new parcel 88', 'same commit'], say: 'The row and its index entry live on the same shard. One local transaction covers both.' },
    { t: 'Search', go: ['r>a', 'r>b', 'r>c'], msg: ['phone 555?', 'phone 555?', 'phone 555?'], say: 'Each shard knows only the phones of its own rows. All must be asked.' },
    { t: 'Look inside', go: ['a>ia', 'b>ib', 'c>ic'], msg: ['none', 'parcel 88', 'none'], say: 'Two of three looked for nothing. With 200 shards it would be 199.' }] },
  { t: 'Global', nodes: { ia: [540, 45, 'phones 0–3', 'store', 'index shard'], ib: [540, 150, 'phones 4–6', 'store', 'index shard'], ic: [540, 255, 'phones 7–9', 'store', 'index shard'] }, edges: [['r>ib', { dash: 1, bend: 52 }]], steps: [
    { t: 'Write', go: 'r>a', msg: 'new parcel 88', say: 'The row goes to its shard, chosen by parcel number, and is committed there.' },
    { t: 'Index later', go: 'a>ib', msg: 'phone 555 → 88', say: 'The index entry belongs to another shard, chosen by phone. It arrives a moment later. In between, the index is out of date.' },
    { t: 'Search', go: [ 'r>ib' ], msg: '', hot: ['ib'], say: 'A search for phone 555 goes straight to the one index shard that owns phones 4 to 6. One shard, however many there are.', note: { ib: 'finds 88' } }] }] });

K.fig('s04_idxcost', { h: 150, label: 'Shard visits for two kinds of index', s: [['n', 'Shards N', 2, 128, 2, 32], ['w', 'New rows per second W', 100, 10000, 100, 2500, x => fmt(x)], ['r', 'Searches per second R', 0, 1000, 10, 40]], pick: [['u', 'Index changes per write', ['1 (new rows)', '2 (the indexed value changes)']]],
  draw(v, g) {
    const u = v.u + 1, a = v.w + v.r * v.n, b = v.w * (1 + u) + v.r, m = Math.max(a, b), f = x => x / m * 400;
    [['local', a, K.ORANGE], ['global', b, K.BLUE]].forEach(([t, x, c], i) => { const y = 24 + i * 56; g.px.text(60, y + 24, t, 'end', true); g.px.rect(72, y, f(x), 38, c, null, 0.55); g.px.text(80 + f(x), y + 24, fmt(x), 'start', true); });
    const tie = u * v.w / (v.n - 1);
    return ['Equal at about ' + fmt(tie, 0) + ' searches per second', (a < b ? 'Now the local index does less work.' : 'Now the global index does less work.') + ' Local = ' + fmt(v.w) + ' + ' + v.r + ' × ' + v.n + '. Global = ' + fmt(v.w) + ' × ' + (1 + u) + ' + ' + v.r + '. The count ignores the slow tail of asking ' + v.n + ' shards, and the lag of the global index.'];
  } });

K.fig('s04_page', { label: 'Offset and keyset readers of a changing list', init: v => { v.L = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]; v.next = 13; v.o = []; v.k = []; }, b: [
  ['Next page', v => { const n = v.o.flat().length; v.o.push(v.L.slice(n, n + 3)); const last = v.k.flat().pop() ?? Infinity; v.k.push(v.L.filter(x => x < last).slice(0, 3)); }],
  ['A parcel arrives', v => { if (v.next < 25) v.L.unshift(v.next++); }], ['The newest parcel is deleted', v => { if (v.L.length > 4) v.L.shift(); }], ['Start again', v => { v.L = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]; v.next = 13; v.o = []; v.k = []; }]],
  draw(v, g) {
    const show = P => { const seen = new Set(); return P.map(p => '[' + (p.map(x => { const d = seen.has(x); seen.add(x); return d ? '<b>' + x + ' again!</b>' : x; }).join(' ') || 'end') + ']').join(' ') || '–'; };
    const o = v.o.flat(), k = v.k.flat(), dup = o.length - new Set(o).size, low = Math.min(Infinity, ...o), miss = v.L.filter(x => x > low && !o.includes(x) && x <= 12), gap = v.L.filter(x => k.length && x > Math.min(...k) && !k.includes(x) && x <= 12);
    g.table(['', 'parcel numbers'], [['The list now, newest first', v.L.join(' ')], ['Offset reader saw', show(v.o)], ['Keyset reader saw', show(v.k)]]);
    return [(dup ? 'The offset reader saw ' + dup + (dup === 1 ? ' parcel' : ' parcels') + ' twice. ' : '') + (miss.length ? 'The offset reader never saw ' + miss.join(', ') + '. ' : '') + (!dup && !miss.length ? 'Both readers agree so far.' : ''), 'Offset asks for “skip ' + o.length + ', take 3”. Keyset asks for “below ' + (k.length ? k[k.length - 1] : '∞') + ', take 3”. ' + (gap.length ? '' : 'Parcels that arrive after the start are above the boundary, so the keyset reader does not see them until it starts again.')];
  } });

K.seq('s04_lag', { label: 'Three wrong answers of a late index', w: 680, actors: [['u', 'App', 'client'], ['t', 'Table', 'db'], ['i', 'Global index', 'store']], scenes: [
  { t: 'Missing', steps: [
    { from: 'u', to: 't', msg: 'create parcel 88', say: 'The parcel is stored and confirmed.' }, { from: 't', to: 'u', msg: 'ok', k: 'reply', say: 'From now on it exists.' },
    { from: 'u', to: 'i', msg: 'parcels of phone 555?', say: 'The app opens the list, which uses the index.' }, { from: 'i', to: 'u', msg: 'none', k: 'reply', bad: 1, say: 'The index has not heard of parcel 88. The customer thinks it failed and creates it again.' },
    { from: 't', to: 'i', msg: 'add 555 → 88', k: 'async', say: 'The update arrives 300 ms after the commit.' }] },
  { t: 'Ghost', steps: [
    { from: 'u', to: 't', msg: '88: unpaid → paid', say: 'The customer pays. The table knows it.' }, { from: 'u', to: 'i', msg: 'unpaid parcels?', say: 'A clean-up job searches for unpaid parcels.' },
    { from: 'i', to: 'u', msg: '88', k: 'reply', bad: 1, say: 'The old entry is still there: a ghost.' }, { from: 'u', to: 't', msg: 'cancel 88 if still unpaid', say: 'The job lets the row decide.' }, { from: 't', to: 'u', msg: 'refused: paid', k: 'reply', say: 'The condition on the row saves the parcel. Without it, a paid parcel would be cancelled.' }] },
  { t: 'Two sign-ups', actors: [['u', 'Sign-up 1', 'client'], ['i', 'Email index', 'store'], ['t', 'Sign-up 2', 'client']], steps: [
    { from: 'u', to: 'i', msg: 'is ana@ taken?', say: 'Assume that this index has no lag at all.' }, { from: 't', to: 'i', msg: 'is ana@ taken?', say: 'The second person asks at the same moment.' }, { from: 'i', to: 'u', msg: 'no', k: 'reply', say: 'True at this moment.' }, { from: 'i', to: 't', msg: 'no', k: 'reply', say: 'Also true.' },
    { at: 'u', msg: 'create account', say: 'Sign-up 1 creates the account.' }, { at: 't', msg: 'create account', bad: 1, say: 'So does sign-up 2. Two accounts share one email, although every single answer was correct. Looking first can never replace a condition at the moment of writing.' }] }] });

/* ===== Unit 4 ===== */
K.fig('s04_mod', { h: 196, label: '120 players and their servers under hash modulo N', s: [['n', 'Servers now (N)', 2, 30, 1, 3]], pick: [['d', 'Change', ['one server joins', 'one server dies']]],
  draw(v, g) {
    const m = v.d ? v.n - 1 : v.n + 1; let mv = 0;
    range(120).forEach(i => { const h = hash('player' + i, 2), a = h % v.n, b = h % m, on = a !== b; mv += on; const x = 11 + (i % 20) * 30, y = 8 + Math.floor(i / 20) * 30; g.px.rect(x, y, 27, 27, on ? K.ORANGE : K.BLUE, 'player ' + i + ': ' + a + ' → ' + b, on ? 0.5 : 0.12); g.px.text(x + 13.5, y + 18, String(b), 'middle', on, 11); });
    const ideal = v.d ? 1 / v.n : 1 / m, th = v.d ? 1 - 1 / v.n : 1 - 1 / m;
    return [fmt(100 * mv / 120, 0) + '% of these 120 players changed server', 'The number in a cell is the new server, and orange cells moved. The formula says ' + fmt(100 * th, 1) + '% for many keys. Necessary would be only ' + fmt(100 * ideal, 1) + '%.'];
  } });

VIZ.s04_ring = host => {
  host.classList.add('one');
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.appendChild(e); return e; }, dv = (tag, c, p) => { const e = document.createElement(tag); if (c) e.className = c; p.appendChild(e); return e; };
  const box = dv('div', 'vzr sd', host), st = dv('div', 'sdstage', box), svg = el('svg', { viewBox: '0 0 620 340', role: 'group', 'aria-label': 'A hash ring with servers you can drag', class: 'kplot sdplot' }, st), out = dv('p', 'big', box), why = dv('p', 'kwhy', box), bt = dv('div', 'bt', box);
  out.setAttribute('aria-live', 'polite'); svg.style.minWidth = '560px';
  const cx = 178, cy = 170, r = 120, keys = range(80).map(i => hash('gamer' + i, 9) % 100), at = (p, q) => { const a = p / 100 * 2 * Math.PI; return [cx + q * Math.sin(a), cy - q * Math.cos(a)]; };
  let S, old, focus = -1, drag = -1;
  const reset = () => { S = [10, 45, 70]; old = null; }, order = () => S.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const owner = (k, o) => (o.find(x => x[0] >= k) || o[0])[1], txt = (x, y, t, a = 'middle', b, s = 13) => { const e = el('text', { x, y, 'text-anchor': a }, svg, t); e.style.cssText = 'font:' + (b ? 700 : 400) + ' ' + s + 'px var(--sans);fill:var(' + (b ? '--ink' : '--muted') + ')'; return e; };
  const arc = (from, len, c) => { const n = Math.max(2, Math.ceil(len)), d = range(n + 1).map(i => (i ? 'L' : 'M') + at(from + len * i / n, r).map(x => x.toFixed(1)).join(' ')).join(''); el('path', { d }, svg).style.cssText = 'fill:none;stroke:' + c + ';stroke-width:14;stroke-opacity:.45'; };
  const draw = () => {
    svg.replaceChildren(); const o = order(), own = keys.map(k => owner(k, o)), prev = old || own, cnt = S.map(() => 0); let moved = 0;
    o.forEach(([p, i], j) => { const q = o[(j + o.length - 1) % o.length][0], len = o.length === 1 ? 100 : (p - q + 100) % 100; arc(p - len, len, C4[i]); });
    [0, 25, 50, 75].forEach(p => { const [x, y] = at(p, r + 34); txt(x, y + 4, String(p), 'middle', false, 12); });
    keys.forEach((k, i) => { const w = own[i], mv = prev[i] !== w; cnt[w]++; moved += mv; const [x, y] = at(k, r - 22 - (i % 4) * 9); el('circle', { cx: x, cy: y, r: mv ? 5.5 : 3.6 }, svg).style.cssText = 'fill:' + C4[w] + ';stroke:' + (mv ? 'var(--ink)' : 'none') + ';stroke-width:1.5'; });
    txt(cx, cy - 2, '80 keys', 'middle', true); txt(cx, cy + 16, 'clockwise →', 'middle', false, 12);
    S.forEach((p, i) => { const [x, y] = at(p, r), h = el('g', { tabindex: 0, role: 'slider', 'aria-label': 'Server ' + L4[i], 'aria-valuemin': 0, 'aria-valuemax': 99, 'aria-valuenow': p }, svg); h.style.cssText = 'cursor:grab;touch-action:none;outline-offset:2px'; el('circle', { cx: x, cy: y, r: 16 }, h).style.cssText = 'fill:' + C4[i] + ';stroke:var(--paper);stroke-width:3'; const t = el('text', { x, y: y + 5, 'text-anchor': 'middle' }, h, L4[i]); t.style.cssText = 'font:700 15px var(--sans);fill:var(--paper);pointer-events:none';
      h.addEventListener('pointerdown', e => { e.preventDefault(); drag = i; focus = i; svg.setPointerCapture(e.pointerId); });
      h.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); S[i] = (S[i] + d + 100) % 100; focus = i; draw(); }); if (focus === i && drag < 0) h.focus({ preventScroll: true }); });
    o.forEach(([p, i], j) => { const q = o[(j + o.length - 1) % o.length][0], len = o.length === 1 ? 100 : (p - q + 100) % 100, y = 46 + j * 62; txt(362, y + 16, 'Server ' + L4[i] + ' at ' + p, 'start', true); txt(606, y + 16, len + '% of the ring, ' + cnt[i] + ' keys', 'end', false, 12); [[250, 0.12], [2.5 * len, 0.6]].forEach(([w, op]) => { el('rect', { x: 362, y: y + 24, width: w * 0.976, height: 12, rx: 3 }, svg).style.cssText = 'fill:' + C4[i] + ';fill-opacity:' + op; }); });
    if (old) txt(484, 318, 'keys with a dark border have moved', 'middle', false, 12);
    out.textContent = old ? moved + ' of 80 keys changed owner since you pressed “Remember”' : 'Each key belongs to the first server clockwise from it';
    why.textContent = old ? (S.length > old.n ? 'All moved keys went to the new server. The fair share of one of ' + S.length + ' servers would be ' + fmt(80 / S.length, 0) + ' keys. With one point each, the real share depends on luck.' : S.length < old.n ? 'All keys of the lost server went to a single neighbour.' : 'Moving a point changes only the arc behind it. All other keys stay.') : 'Drag a letter along the ring, or select it and press the arrow keys. A server owns the coloured arc that ends at it.';
  };
  const move = e => { if (drag < 0) return; const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 620 - cx, y = (e.clientY - b.top) / b.height * 340 - cy; S[drag] = Math.round(((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * 100) % 100; draw(); };
  svg.addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(n => svg.addEventListener(n, () => { drag = -1; }));
  const keep = () => { const o = order(); old = keys.map(k => owner(k, o)); old.n = S.length; };
  [['Remember this layout', keep], ['Add server D', () => { if (S.length < 4) { if (!old) keep(); S.push(90); } }], ['Remove server C', () => { if (S.length === 3) { if (!old) keep(); S.pop(); } else if (S.length === 4) { if (!old) keep(); S.splice(2, 1); } }], ['Start again', reset]].forEach(([t, f]) => { const b = dv('button', 'ghost', bt); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { focus = -1; f(); draw(); }); });
  reset(); draw();
};

K.trace('s04_lookup', { code: `
pts = [(10,'A'),(45,'B'),(70,'C'),(90,'D')]

def owner(pos):
    lo, hi = 0, len(pts)
    while lo < hi:
        mid = (lo + hi) // 2
        if pts[mid][0] < pos:
            lo = mid + 1   # go right
        else:
            hi = mid       # go left
    return pts[lo % len(pts)][1]`, scenes: [
  { t: 'Position 83', steps: [
    { line: 4, vars: { pos: '83', lo: '0', hi: '4' }, say: 'The answer is one of the indexes 0 to 3, or 4, which means “past the end”.' }, { line: [6, 7, 8], vars: { mid: '2 → point 70', lo: '3' }, say: '70 is smaller than 83, so C and everything before it are out. One comparison removed three points.' },
    { line: [6, 7, 9, 10], vars: { mid: '3 → point 90', hi: '3' }, say: '90 is not smaller than 83, so D is possible.' }, { line: 11, vars: { answer: 'D' }, say: 'lo = hi = 3. The first point at or after 83 is D at 90.' }] },
  { t: 'Position 95', steps: [
    { line: 4, vars: { pos: '95', lo: '0', hi: '4' }, say: 'Now a position after the last server.' }, { line: [6, 7, 8], vars: { mid: '2 → point 70', lo: '3' }, say: '70 is too early.' }, { line: [6, 7, 8], vars: { mid: '3 → point 90', lo: '4' }, say: '90 is too early as well. lo is now 4, and there is no point number 4.' },
    { line: 11, vars: { '4 % 4': '0', answer: 'A' }, say: 'The remainder turns “past the end” into index 0: wrap around to A at 10. Without it, the program would stop with an index error, but only for keys after the last point. Tests often miss that.' }] }] });

K.fig('s04_vnodes', { h: 250, label: 'Load of each server for a number of virtual nodes', s: [['n', 'Servers', 2, 12, 1, 6], ['e', 'Points per server V', 0, 8, 1, 0, x => String(2 ** x)]], pick: [['f', 'Failure', ['all servers are up', 'server 1 fails']]],
  draw(v, g) {
    const V = 2 ** v.e, P = []; range(v.n).forEach(i => range(V).forEach(j => P.push([hash('srv' + i + '#' + j, 77), i]))); P.sort((a, b) => a[0] - b[0]);
    const share = Q => { const s = Array(v.n).fill(0); Q.forEach((p, k) => { const d = (p[0] - Q[(k + Q.length - 1) % Q.length][0] + 2 ** 32) % 2 ** 32; s[p[1]] += (Q.length === 1 ? 2 ** 32 : d) / 2 ** 32 * v.n; }); return s; };
    const a = share(P), b = v.f ? share(P.filter(p => p[1] !== 0)) : a, top = Math.max(2, ...a, ...b) * 1.12;
    g.axes({ x: [0.4, v.n + 0.6], y: [0, top], xt: range(v.n).map(i => i + 1), yt: [0, 1, 2, 3, 4, 5].filter(y => y < top), xl: 'server', yl: 'load, where 1 = the average share' });
    a.forEach((y, i) => { const dead = v.f && i === 0; g.bar(i + 1, y, dead ? K.SOFT : K.BLUE, 0.62); if (v.f && i && b[i] - y > 1e-6) g.bar(i + 1, b[i], K.ORANGE, 0.62, 'received', y); if (dead) g.text(1, Math.max(y / 2, 0.1), 'down', 'middle', true); });
    g.line(0.4, 1, v.n + 0.6, 1, 'var(--red)', 1.5, '6 4'); if (v.f) g.legend([['own share', K.BLUE], ['taken over', K.ORANGE]], 14, 380);
    const mx = Math.max(...b), got = b.filter((x, i) => i && x - a[i] > 1e-6).length;
    return ['Busiest server: ' + fmt(mx, 2) + ' times the average' + (v.f ? ' after the failure' : ''), v.f ? 'The keys of server 1 went to ' + got + ' of the ' + (v.n - 1) + ' other servers. ' + (V === 1 ? 'With one point there is only one neighbour to take them.' : 'More points mean more neighbours who share the work.') : 'Rule of thumb: the shares vary by about 1/√' + V + ' = ' + fmt(100 / Math.sqrt(V), 0) + '% around the average.'];
  } });

K.trace('s04_jump', { code: `
def jump(key, shards):
    b, j = -1, 0
    while j < shards:
        b = j            # jump accepted
        key = key * 2862933555777941757 + 1
        key = key % 2**64
        coin = (key >> 33) + 1   # 1…2^31
        j = int((b + 1) * 2**31 / coin)
    return b`, steps: [
  { line: [2, 3], vars: { key: '34', shards: '10', j: '0', b: '−1' }, say: 'With one shard, every key lives on shard 0.' }, { line: [4, 5, 6, 7, 8], vars: { b: '0', j: '3' }, say: 'The repeatable coin says: this key stays on 0 while there are 1, 2 or 3 shards, and jumps when shard 3 appears.' },
  { line: [4, 5, 6, 7, 8], vars: { b: '3', j: '5' }, say: '3 is smaller than 10, so the jump counts. The next one happens when shard 5 appears.' }, { line: [4, 5, 6, 7, 8], vars: { b: '5', j: '6' }, say: 'And another one right after it, to shard 6.' }, { line: [4, 5, 6, 7, 8], vars: { b: '6', j: '26' }, say: 'The next jump would go to shard 26.' },
  { line: [3, 9], vars: { answer: '6' }, say: '26 does not exist yet, so the key lives on shard 6. It will stay there until the system has 27 shards. With 5 shards (0 to 4) the answer would have been 3.' }] });

const jumpHash = (k, n) => { let b = -1, j = 0, x = (BigInt(hash(k, 1)) << 32n) | BigInt(hash(k, 2)); while (j < n) { b = j; x = (x * 2862933555777941757n + 1n) & 0xffffffffffffffffn; j = Math.floor((b + 1) * (2147483648 / (Number(x >> 33n) + 1))); } return b; };
K.fig('s04_compare', { h: 156, label: 'Moved keys for five placement methods', pick: [['m', 'Method', ['modulo', 'ring, 1 point per server', 'ring, 100 points per server', 'rendezvous', 'jump hash', '1,024 fixed slots and a map'], 0], ['c', 'Change', ['a server joins', 'the last server leaves', 'server number 2 leaves']]], s: [['n', 'Servers before', 3, 16, 1, 10]],
  draw(v, g) {
    const N = v.n, KS = range(2000).map(i => 'k' + i), A = range(N), B = v.c === 0 ? range(N + 1) : v.c === 1 ? range(N - 1) : A.filter(s => s !== 2);
    const ring = (L, V) => { const P = L.flatMap(s => range(V).map(j => [hash('n' + s + '#' + j, 8), s])).sort((a, b) => a[0] - b[0]); return k => { const h = hash(k, 3); let lo = 0, hi = P.length; while (lo < hi) { const m = (lo + hi) >> 1; if (P[m][0] < h) lo = m + 1; else hi = m; } return P[lo % P.length][1]; }; };
    const slots = L => { const M = range(1024).map(i => i % N); if (L === A) return M; const cnt = {}; L.forEach(s => { cnt[s] = M.filter(x => x === s).length; }); if (L.length > N) { while (cnt[N] < Math.floor(1024 / L.length)) { const big1 = L.reduce((a, s) => (cnt[s] > cnt[a] ? s : a), 0), i = M.indexOf(big1); M[i] = N; cnt[big1]--; cnt[N]++; } } else M.forEach((s, i) => { if (!L.includes(s)) { const low = L.reduce((a, q) => (cnt[q] < cnt[a] ? q : a), L[0]); M[i] = low; cnt[low]++; } }); return M; };
    const make = L => [k => L[hash(k, 3) % L.length], ring(L, 1), ring(L, 100), k => { let b = -1, w = 0; const h = hash(k, 4); L.forEach(s => { let x = Math.imul(h ^ Math.imul(s + 1, 0x9e3779b1), 0x85ebca6b) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ x >>> 16) >>> 0; if (x > b) { b = x; w = s; } }); return w; }, k => L[jumpHash(k, L.length)], (M => k => M[hash(k, 3) % 1024])(slots(L))][v.m];
    const f = make(A), h = make(B); let mv = 0; const c = {}; KS.forEach(k => { const a = f(k), b = h(k); mv += a !== b; c[b] = (c[b] || 0) + 1; });
    const p = mv / 20, ideal = v.c === 0 ? 100 / (N + 1) : 100 / N, bal = Math.max(...Object.values(c)) / (2000 / B.length);
    [['moved', p, K.ORANGE], ['needed', ideal, K.GREEN]].forEach(([t, x, col], i) => { const y = 24 + i * 58; g.px.text(78, y + 25, t, 'end', true); g.px.rect(90, y, x * 4.4, 38, col, null, 0.55); g.px.text(98 + x * 4.4, y + 25, fmt(x, 1) + '%', 'start', true); });
    const note = [['Changing the divisor sends most keys somewhere else.', 'Same problem.', 'Same problem.'], ['Little movement on average, but it depends on the luck of a single arc.', 'One neighbour takes everything.', 'One neighbour takes everything.'], ['Close to the needed amount, and well spread.', 'Only its own keys move.', 'Only its own keys move.'], ['The new server wins only the keys it scores best on.', 'Only its own keys move, each to its second choice.', 'Only its own keys move, each to its second choice.'], ['Moves the needed amount and balances very well.', 'The last number can go without trouble.', 'Shards are only numbers. Without number 2, the servers after it must be renumbered, and their keys move.'], ['A planner moves whole slots until all servers are equal.', 'Its slots are shared out.', 'Its slots are shared out.']][v.m][v.c];
    return [fmt(p, 1) + '% of 2,000 keys moved, busiest server at ' + fmt(bal, 2) + ' times the average', note];
  } });

K.seq('s04_moved', { label: 'A write during the move of a slot', w: 680, actors: [['c', 'Client (old map)', 'client'], ['a', 'Server A (old owner)', 'db'], ['b', 'Server B (new owner)', 'db']], scenes: [
  { t: 'Unsafe', steps: [
    { from: 'a', to: 'b', msg: 'slot 7000: all keys', say: 'Slot 7000 moves from A to B. B is the owner now.' }, { from: 'c', to: 'a', msg: 'set score = 50', bad: 1, say: 'The client still has the old map and writes to A.' }, { from: 'a', to: 'c', msg: 'ok', k: 'reply', bad: 1, say: 'A accepts. Now A says 50, and B has the old value.' }, { at: 'b', msg: 'score = 40', say: 'Everyone with the new map reads 40. The write is lost, although it was confirmed.' }] },
  { t: 'With redirect', steps: [
    { from: 'a', to: 'b', msg: 'slot 7000: all keys', say: 'The same move.' }, { at: 'a', msg: 'slot 7000: not mine, epoch 12', say: 'A remembers that it gave the slot away, with the version number of the map.' }, { from: 'c', to: 'a', msg: 'set score = 50', say: 'The client guesses wrong.' }, { from: 'a', to: 'c', msg: 'MOVED 7000 → B', k: 'reply', say: 'A refuses and names the new owner. Nothing was written.' }, { from: 'c', to: 'b', msg: 'set score = 50', say: 'The client corrects its map and repeats the write. One extra trip, once.' }, { from: 'b', to: 'c', msg: 'ok', k: 'reply', say: 'One owner, one truth.' }] }] });

K.fig('s04_movecurve', { h: 250, label: 'Share of moved keys against the number of servers', s: [['n', 'Servers before (N)', 2, 50, 2, 10]], pick: [['c', 'Change', ['add one server', 'double the servers', 'add 50%']]],
  draw(v, g) {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a), M = n => [n + 1, 2 * n, 1.5 * n][v.c], mod = n => { const m = M(n), L = n * m / gcd(n, m); return 100 * (1 - n / L); }, best = n => 100 * (1 - n / M(n)), xs = range(25).map(i => 2 + 2 * i);
    g.axes({ x: [0, 51], y: [0, 104], xt: [2, 10, 20, 30, 40, 50], yt: [0, 25, 50, 75, 100], xl: 'servers before the change', yl: '% of keys that move' });
    g.path(xs.map(n => [n, mod(n)]), K.ORANGE, 2.5); g.path(xs.map(n => [n, best(n)]), K.GREEN, 2.5); g.dot(v.n, mod(v.n), K.ORANGE, 7); g.dot(v.n, best(v.n), K.GREEN, 7); g.legend([['modulo', K.ORANGE], ['least possible', K.GREEN]], 14, 380);
    return [v.n + ' → ' + M(v.n) + ': modulo moves ' + fmt(mod(v.n), 1) + '%, the least possible is ' + fmt(best(v.n), 1) + '%', ['With more servers, modulo gets worse and the necessary part gets smaller.', 'Doubling is the one growth step at which modulo is already optimal. Old systems were grown this way.', 'The least common multiple of N and 1.5 N is 3 N, so one third of the keys stays.'][v.c]];
  } });

K.anim('s04_balls', { h: 230, every: 220, label: 'Balls thrown into 40 bins', pick: [['d', 'Each ball', ['goes to one random bin', 'looks at two bins, takes the emptier one']]],
  start: () => ({ b: Array(40).fill(0), t: 0 }), tick(s, v) { if (s.t >= 1000) return; range(20).forEach(() => { s.t++; const i = hash('p' + s.t, 21) % 40, j = hash('q' + s.t, 22) % 40; s.b[v.d && s.b[j] < s.b[i] ? j : i]++; }); },
  draw(v, g, s) {
    const avg = s.t / 40, mx = Math.max(...s.b), mn = Math.min(...s.b), top = Math.max(8, mx * 1.15);
    g.axes({ x: [0, 41], y: [0, top], xt: [1, 10, 20, 30, 40], yt: [0, Math.round(top / 2), Math.floor(top)], xl: 'bin (a server)', yl: 'balls (keys)' });
    s.b.forEach((q, i) => g.bar(i + 1, q, q === mx && q ? K.ORANGE : K.BLUE, 0.75)); if (s.t) g.line(0, avg, 41, avg, 'var(--red)', 2, '6 4');
    return [s.t + ' balls: fullest ' + mx + ', emptiest ' + mn + ', average ' + fmt(avg, 1), s.t === 0 ? 'Press Run. The dashed line will show the average.' : v.d ? 'One extra look keeps the bins almost level.' : 'Formula for the fullest bin: ' + fmt(avg + Math.sqrt(2 * avg * Math.log(40)), 0) + '. The gap to the average keeps growing, like a square root.'];
  } });

K.anim('s04_bounded', { h: 250, every: 260, label: 'Requests on eight servers in ring order', s: [['h', 'Requests for one famous film', 0, 60, 5, 40, x => x + '%'], ['c', 'Factor c', 1.05, 2, 0.05, 1.25, x => fmt(x, 2)]], pick: [['on', 'Limit', ['off: plain ring', 'on: at most c × average'], 0]],
  start: () => ({ q: Array(8).fill(0), hot: Array(8).fill(0), t: 0 }),
  tick(s, v) { for (let k = 0; k < 6 && s.t < 240; k++) { s.t++; const hot = hash('r' + s.t, 5) % 100 < v.h, cap = v.on ? Math.ceil(v.c * s.t / 8 - 1e-9) : Infinity; let i = hot ? 2 : hash('film' + s.t, 6) % 8, n = 0; while (s.q[i] >= cap && n++ < 8) i = (i + 1) % 8; s.q[i]++; if (hot) s.hot[i]++; } },
  draw(v, g, s) {
    const avg = s.t / 8, mx = Math.max(...s.q), top = Math.max(12, mx * 1.18), cap = Math.ceil(v.c * avg - 1e-9), used = s.hot.filter(x => x).length;
    g.axes({ x: [0.4, 8.6], y: [0, top], xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [0, Math.round(top / 2), Math.floor(top)], xl: 'servers in ring order (the film’s home is 3)', yl: 'requests in progress' });
    s.q.forEach((q, i) => { if (s.hot[i]) g.bar(i + 1, s.hot[i], K.ORANGE, 0.66); if (q > s.hot[i]) g.bar(i + 1, q, K.BLUE, 0.66, null, s.hot[i]); }); if (v.on && s.t) g.line(0.4, cap, 8.6, cap, 'var(--red)', 2, '6 4');
    g.legend([['famous film', K.ORANGE], ['other films', K.BLUE]], 14, 390);
    return [s.t ? 'Busiest server: ' + mx + ' requests, average ' + fmt(avg, 1) + (v.on ? ', limit ' + cap : '') : 'Press Run', s.t ? (v.on ? 'The film is served by ' + used + (used === 1 ? ' server' : ' neighbouring servers, starting at its home') + '. They each fetch it once, and then all of them are hits.' : 'All requests for the film stay on server 3. The hit rate is perfect until the server falls over.') : 'Requests arrive and stay in progress. The film’s requests start at server 3.'];
  } });
}
