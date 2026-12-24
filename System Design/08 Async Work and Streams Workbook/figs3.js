{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);

/* ===== Unit 4 ===== */
K.anim('s08_log', { h: 230, every: 450, label: 'One log, three bookmarks', pick: [['c', 'Cheat finder', ['running', 'stopped']]],
  start: () => ({ end: 12, a: 12, b: 12, d: 10 }), tick(s, v) { s.end += 2; s.a = s.end; if (!v.c) s.b = Math.min(s.end, s.b + 5); if (s.end - s.d >= 10) s.d += 10; },
  draw(v, g, s) {
    const N = 26, from = Math.max(0, s.end - N + 2), X = o => 14 + (o - from) * 22.6; range(N).forEach(i => { const o = from + i; g.px.rect(X(o), 34, 20, 30, o < s.end ? K.BLUE : K.SOFT, 'entry ' + o, o < s.end ? 0.35 : 0.2); if (o < s.end && o % 4 === 0) g.px.text(X(o) + 10, 82, String(o), 'middle', false, 11); });
    g.px.text(14, 22, 'The log. New entries are added on the right, nothing is removed by reading.', 'start', false, 12.5);
    [['a', 'Live board', K.GREEN], ['b', 'Cheat finder', K.ORANGE], ['d', 'Archive (blocks of 10)', K.PURPLE]].forEach(([k, n, c], i) => { const y = 120 + i * 40, off = s[k] < from, x = off ? 8 : X(s[k]); g.px.line(x, 90, x, y - 12, c, 2.5); g.px.rect(x - 4, y - 14, 8, 8, c); const lo = Math.min(...['a', 'b', 'd'].map(q => s[q] < from ? 999 : X(s[q]))); g.px.text(off ? 20 : lo - 12, y, n + ': next is ' + s[k] + (off ? ' (far to the left)' : ''), off ? 'start' : 'end', true, 12.5); });
    return ['The cheat finder is ' + (s.end - s.b) + ' entries behind', v.c ? 'It stands still. The other readers and the writer do not notice.' : s.end - s.b > 0 ? 'It reads faster than new entries arrive, and catches up.' : 'Each reader has its own number, and nothing else.'];
  } });

K.fig('s08_parts', { h: 230, label: 'Which entry goes into which partition', pick: [['k', 'Key', ['the game', 'the player', 'the country', 'none, in turn']]], s: [['n', 'Moves so far', 4, 32, 1, 28]],
  draw(v, g) {
    const P = [[], [], [], []], seq = [0, 0, 0, 0], C = [K.BLUE, K.ORANGE, K.GREEN, K.PURPLE], order = [0, 1, 0, 2, 3, 1, 0, 2, 1, 3, 2, 0, 3, 1, 2, 0, 1, 3, 0, 2, 3, 1, 2, 0, 3, 1, 0, 2, 1, 3, 2, 0];
    range(v.n).forEach(i => { const m = order[i], k = ++seq[m]; P[v.k === 0 ? [2, 0, 3, 1][m] : v.k === 1 ? (m + (k % 2) * (m % 2 ? 1 : 2)) % 4 : v.k === 2 ? 1 : i % 4].push([m, k]); });
    P.forEach((p, i) => { const y = 14 + i * 50; g.px.text(12, y + 24, 'Partition ' + i, 'start', true); g.px.rect(96, y, 512, 36, K.SOFT, null, 0.18); p.forEach(([m, k], j) => { const w = p.length > 14 ? 15.6 : 34; g.px.rect(100 + j * w, y + 4, w - 2, 28, C[m], 'game ' + 'ABCD'[m] + ', move ' + k, 0.35); if (w > 20) g.px.text(99 + j * w + w / 2, y + 23, 'ABCD'[m] + k, 'middle', false, 12); }); });
    g.px.text(12, 222, 'A3 = move 3 of game A', 'start', false, 12);
    const split = range(4).filter(m => P.filter(p => p.some(x => x[0] === m)).length > 1).length, mx = Math.max(...P.map(p => p.length));
    return [split ? split + ' of 4 games are cut into pieces' : mx > v.n * 0.6 ? 'In order, but everything in one partition' : 'Every game in order, work spread', split ? 'The pieces are read by different readers at different speeds. Move 4 may be seen before move 3.' : mx > v.n * 0.6 ? 'All players come from one country tonight. One reader does everything, three are idle.' : 'Each game lies in one partition. Its moves cannot overtake each other.'];
  } });

K.fig('s08_gap', { h: 170, label: 'Where may the bookmark stand?', s: [['t', 'Moment', 0, 8, 1, 3]],
  draw(v, g) {
    const D = [1, 2, 6, 2, 3, 7, 4, 3, 5, 4, 8, 6], done = D.map(d => d <= v.t); let b = done.indexOf(false); if (b < 0) b = 12;
    D.forEach((_, i) => { const x = 14 + i * 49; g.px.rect(x, 40, 45, 44, done[i] ? (i < b ? K.GREEN : K.ORANGE) : K.SOFT, null, done[i] ? 0.4 : 0.3); g.px.text(x + 22, 60, String(40 + i), 'middle', true); g.px.text(x + 22, 76, done[i] ? 'done' : 'at work', 'middle', false, 10.5); });
    const x = 12 + b * 49; g.px.line(x, 26, x, 104, RED, 3); g.px.text(Math.min(520, Math.max(70, x)), 122, 'bookmark: ' + (40 + b), 'middle', true); g.px.text(14, 22, 'Entries 40 to 51', 'start', false, 12);
    const again = done.filter((d, i) => d && i > b).length; g.px.text(14, 158, 'Orange: done, but the bookmark cannot say so', 'start', false, 12);
    return ['The bookmark may stand at ' + (40 + b), b === 12 ? 'All are done. The next batch begins at 52.' : (again ? again + ' finished ' + (again === 1 ? 'entry lies' : 'entries lie') + ' behind the gap. After a crash now, ' + (again === 1 ? 'it is' : 'they are') + ' done again.' : 'No finished entry lies behind the first open one.')];
  } });

K.fig('s08_rebal', { h: 210, label: 'A new member joins the group', pick: [['m', 'Way', ['stop and deal again', 'only what must move']]], s: [['n', 'Members before', 1, 5, 1, 3]],
  draw(v, g) {
    const C = [K.BLUE, K.ORANGE, K.GREEN, K.PURPLE, RED, K.MUTED], n = v.n, before = range(12).map(i => Math.floor(i * n / 12)); let after;
    if (v.m === 0) after = range(12).map(i => Math.floor(i * (n + 1) / 12)); else { after = before.slice(); const lim = Math.floor(12 / (n + 1)); let take = lim; while (take > 0) { const cnt = range(n).map(m => after.filter(x => x === m).length), mx = cnt.indexOf(Math.max(...cnt)); after[after.lastIndexOf(mx)] = n; take--; } }
    const move = after.map((x, i) => x !== before[i]), stop = move.map(m => v.m === 0 || m);
    [['before', before], ['after', after]].forEach(([t, a], r) => { const y = 26 + r * 58; g.px.text(12, y + 24, t, 'start', true); a.forEach((m, i) => { const x = 84 + i * 43; g.px.rect(x, y, 39, 38, C[m], 'partition ' + i, 0.35); g.px.text(x + 19, y + 24, 'M' + (m + 1), 'middle', true, 12.5); }); });
    g.px.text(12, 166, 'stops', 'start', true); stop.forEach((s, i) => { const x = 84 + i * 43; g.px.rect(x, 146, 39, 28, s ? RED : K.SOFT, null, s ? 0.5 : 0.25); g.px.text(x + 19, 165, s ? 'stop' : 'reads', 'middle', s, 11); }); g.px.text(84, 198, 'partitions 0 to 11, M1 = member 1', 'start', false, 12);
    const k = stop.filter(Boolean).length; return [k + ' of 12 partitions stop', v.m === 0 ? 'Everybody puts everything down. ' + move.filter(Boolean).length + ' partitions change their member, the others stop for nothing.' : 'Only these change hands. All others are read without a pause.'];
  } });

K.flow('s08_isr', { w: 720, h: 310, label: 'One leader and two followers', nodes: { w: [80, 150, 'Chess server', 'client'], l: [310, 150, 'Leader', 'log', 'zone 1'], f: [570, 60, 'Follower 1', 'log', 'zone 2'], h: [570, 240, 'Follower 2', 'log', 'zone 3'] }, edges: ['w>l', 'f>l', 'h>l'], scenes: [
  { t: 'acks = 1', steps: [
    { t: 'Write', go: 'w>l', msg: 'move 31', say: 'The leader stores the move.', note: { l: 'has 31', f: 'has 30', h: 'has 30' } }, { t: 'Answer at once', go: 'l>w', msg: 'stored', say: 'It answers before anybody else has the move.' },
    { t: 'The leader dies', down: 'l', bad: 1, say: 'One moment later its machine is gone. The followers have not fetched yet.' }, { t: 'New leader', hot: ['f'], bad: 1, say: 'Follower 1 takes over. It has never heard of move 31. A confirmed move is lost.', note: { f: 'leader, has 30' } }] },
  { t: 'all, minimum 1', steps: [
    { t: 'Followers fall behind', go: 'f>l', msg: 'slow', say: 'Both followers have network trouble and leave the in-sync group.', note: { l: 'in sync: only me', f: 'behind', h: 'behind' } }, { t: 'Write', go: 'w>l', msg: 'move 31', say: '“All in-sync copies” are now one: the leader.' },
    { t: 'Answer', go: 'l>w', msg: 'stored', say: 'The setting says “all”, and the promise is worth one machine.' }, { t: 'The leader dies', down: 'l', bad: 1, say: 'Move 31 was confirmed and is gone.' }] },
  { t: 'all, minimum 2', steps: [
    { t: 'Followers fall behind', go: 'f>l', msg: 'slow', say: 'The same trouble.', note: { l: 'in sync: only me', f: 'behind', h: 'behind' } }, { t: 'Write', go: 'w>l', msg: 'move 31', say: 'The server sends the move.' },
    { t: 'Refused', go: 'l>w', msg: 'not enough copies', bad: 1, say: 'The leader does not promise what it cannot keep. The server keeps the move in its outbox.' }, { t: 'A follower returns', go: 'h>l', msg: 'fetch', say: 'Follower 2 catches up and is in sync again.', note: { l: 'in sync: 2', h: 'in sync' } },
    { t: 'Write again', go: 'w>l', msg: 'move 31', say: 'Now it is stored on two machines before the answer.', note: { l: 'has 31', h: 'has 31' } }, { t: 'The leader dies', down: 'l', hot: ['h'], say: 'Follower 2 becomes the leader. Nothing confirmed is lost.' }] }] });

const gcd = (a, b) => b ? gcd(b, a % b) : a;
K.fig('s08_add', { h: 200, label: 'Games that change their partition', s: [['a', 'Partitions before', 2, 24, 1, 8], ['b', 'Partitions after', 3, 48, 1, 12]],
  draw(v, g) {
    const a = v.a, b = v.b, L = a * b / gcd(a, b), stay = range(L).filter(h => h % a === h % b).length / L; let cut = 0;
    range(100).forEach(i => { const h = hash('game' + i), m = h % a !== h % b; if (m) cut++; g.px.rect(12 + (i % 25) * 24, 16 + Math.floor(i / 25) * 38, 20, 30, m ? RED : K.GREEN, 'game ' + i + ': ' + (h % a) + ' → ' + (h % b), m ? 0.5 : 0.35); });
    g.px.rect(12, 176, 14, 14, RED, null, 0.5); g.px.text(34, 188, 'cut into two partitions', 'start', false, 12.5); g.px.rect(220, 176, 14, 14, K.GREEN, null, 0.35); g.px.text(242, 188, 'stays in one', 'start', false, 12.5);
    return a === b ? ['Nothing changes', 'The same number: every game stays.'] : [fmt(100 * (1 - stay), 0) + '% of all keys move (here ' + cut + ' of 100)', b < a ? 'Kafka does not even allow fewer partitions. The picture shows why it would not be harmless.' : b === 2 * a ? 'Doubling is the kindest step, but half of the running games are still cut.' : 'Nearly any other step cuts more than doubling does.'];
  } });

K.seq('s08_seqno', { w: 640, label: 'A repeated packet', actors: [['s', 'Chess server', 'client'], ['l', 'Leader', 'log']], scenes: [
  { t: 'Without numbers', steps: [{ from: 's', to: 'l', msg: 'move 12', say: 'The server sends a move.' }, { at: 'l', msg: 'stored at 700', say: 'The leader stores it.' }, { from: 'l', to: 's', msg: 'stored', k: 'lost', say: 'The answer is lost.' }, { from: 's', to: 'l', msg: 'move 12', say: 'The server waits, and sends again.' }, { at: 'l', msg: 'stored at 701', k: 'crash', say: 'For the leader this is a new entry. The knight jumps twice.' }] },
  { t: 'With numbers', steps: [{ from: 's', to: 'l', msg: 'writer 9, no. 5: move 12', say: 'Each packet has the ID of the writer and a number.' }, { at: 'l', msg: 'stored, last no. = 5', say: 'The leader remembers the last number of writer 9.' }, { from: 'l', to: 's', msg: 'stored', k: 'lost', say: 'The answer is lost again.' }, { from: 's', to: 'l', msg: 'writer 9, no. 5: move 12', say: 'The library repeats the same packet.' }, { at: 'l', msg: 'no. 5 is known', say: 'Nothing is stored a second time.' }, { from: 'l', to: 's', msg: 'stored', k: 'reply', say: 'But the answer is the same as before.' }] },
  { t: 'After a restart', steps: [{ from: 's', to: 'l', msg: 'writer 9, no. 5: move 12', say: 'Stored. Then the server dies before it has noted this.' }, { at: 's', msg: 'restart: now writer 10', k: 'crash', say: 'The new process gets a new ID.' }, { from: 's', to: 'l', msg: 'writer 10, no. 0: move 12', bad: 1, say: 'To be safe, it sends the last move again.' }, { at: 'l', msg: 'stored a second time', k: 'crash', say: 'A new writer with its first packet: nothing looks wrong. Only an ID inside the event can help the reader.' }] }] });

K.seq('s08_txn', { w: 720, label: 'Three writes, one marker', actors: [['w', 'Rating program', 'worker'], ['a', 'Ratings (log)', 'log'], ['b', 'Bookmarks (log)', 'log'], ['r', 'Careful reader', 'service']], scenes: [
  { t: 'A good run', steps: [{ from: 'w', to: 'a', msg: 'Ana 1840 (open)', say: 'The entry is stored at once, but nobody careful may use it yet.' }, { from: 'w', to: 'a', msg: 'Ben 1492 (open)', say: 'The second rating.' }, { from: 'w', to: 'b', msg: 'next: 801 (open)', say: 'The bookmark is a third entry of the same transaction.' }, { from: 'r', to: 'a', msg: 'anything new?', say: 'The reader asks.' }, { from: 'a', to: 'r', msg: 'not yet', k: 'reply', say: 'It has to wait at the first open entry.' }, { from: 'w', to: 'a', msg: 'marker: commit', say: 'A coordinator writes the marker into every partition concerned.' }, { from: 'w', to: 'b', msg: 'marker: commit', say: 'Also for the bookmark.' }, { from: 'a', to: 'r', msg: 'Ana 1840, Ben 1492', k: 'reply', say: 'Now both are visible, together.' }] },
  { t: 'A crash', steps: [{ from: 'w', to: 'a', msg: 'Ana 1840 (open)', say: 'The same beginning.' }, { at: 'w', msg: 'dies', k: 'crash', say: 'No rating for Ben, no bookmark.' }, { at: 'w', msg: 'new process, epoch 2', say: 'The new process uses the same name and gets a higher number.' }, { from: 'w', to: 'a', msg: 'marker: abort', say: 'The half-finished work is declared void.' }, { from: 'a', to: 'r', msg: 'nothing (skips Ana)', k: 'reply', say: 'The careful reader jumps over it.' }, { from: 'w', to: 'a', msg: 'Ana 1840, Ben 1492', say: 'The bookmark is unchanged, so game 7 is read again and computed again.' }] },
  { t: 'The old one wakes up', steps: [{ at: 'w', msg: 'process 1 freezes', k: 'crash', say: 'The first process is not dead, only frozen (epoch 1).' }, { at: 'w', msg: 'process 2, epoch 2', say: 'A replacement starts with the same name.' }, { from: 'w', to: 'b', msg: 'next: 801, commit', say: 'Process 2 does the work.' }, { from: 'w', to: 'a', msg: 'process 1: commit!', bad: 1, say: 'Process 1 wakes up and wants to finish.' }, { from: 'a', to: 'w', msg: 'refused, epoch 1 is old', k: 'reply', say: 'The number decides, not the time. You know this fence from Workbook 06.' }] }] });

K.fig('s08_compact', { h: 176, label: 'Keep the newest entry of each key', s: [['c', 'Entries cleaned', 0, 10, 1, 7]], pick: [['t', 'Old “delete” entries', ['are still kept', 'are removed, too']]],
  draw(v, g) {
    const E = [['Ana', 1800], ['Ben', 1500], ['Ana', 1810], ['Cem', 2000], ['Ben', '✕'], ['Ana', 1840], ['Dia', 1700], ['Cem', 1990], ['Dia', 1720], ['Eva', 1600]]; let left = 0;
    E.forEach(([k, x], i) => { const cleaned = i < v.c, later = E.slice(i + 1, Math.max(i + 1, v.c)).some(e => e[0] === k), gone = cleaned && (later || (x === '✕' && v.t === 1)); if (!gone) left++; const X = 12 + i * 60; g.px.text(X + 27, 26, String(i), 'middle', false, 12); g.px.rect(X, 36, 54, 60, gone ? K.SOFT : x === '✕' ? RED : K.BLUE, null, gone ? 0.12 : 0.35); if (!gone) { g.px.text(X + 27, 60, k, 'middle', true, 13); g.px.text(X + 27, 82, x === '✕' ? 'delete' : String(x), 'middle', false, 12); } });
    const x = 9 + v.c * 60; g.px.line(x, 14, x, 108, K.ORANGE, 3); g.px.text(Math.max(60, Math.min(550, x)), 126, 'cleaned up to here', 'middle', false, 12); g.px.text(12, 160, 'Numbers above: offsets. They never change, so gaps appear.', 'start', false, 12);
    return [left + ' of 10 entries are left', v.c === 0 ? 'Nothing has been cleaned yet. Every change is still there.' : v.c === 10 ? 'A reader that starts now gets the current rating of everybody' + (v.t ? '. But one that had read only entry 1 never learns that Ben was deleted.' : ', and learns that Ben was deleted.') : 'In the cleaned part, each key appears once. The new part still has the full history.'];
  } });

K.seq('s08_cdc', { w: 700, label: 'How changes get out of a database', actors: [['s', 'Chess site', 'client'], ['d', 'Database', 'db'], ['r', 'Search page', 'search']], scenes: [
  { t: 'Ask every minute', steps: [{ from: 's', to: 'd', msg: 'Ana: 1810', say: 'A rating changes.' }, { from: 's', to: 'd', msg: 'Ana: 1840', say: 'And again, some seconds later.' }, { from: 's', to: 'd', msg: 'delete Ben', say: 'A player leaves.' }, { from: 'r', to: 'd', msg: 'changed since 12:00?', say: 'The search page asks.' }, { from: 'd', to: 'r', msg: 'Ana 1840', k: 'reply', say: 'It gets only the last value of Ana, and nothing about Ben.' }, { at: 'r', msg: 'Ben is still here', k: 'crash', say: 'A deleted row has no “changed at”. Ben can be found for ever.' }] },
  { t: 'Read the log', steps: [{ from: 's', to: 'd', msg: 'Ana: 1810', say: 'The same changes.' }, { from: 's', to: 'd', msg: 'Ana: 1840', say: 'Each one is written into the log of the database anyway.' }, { from: 's', to: 'd', msg: 'delete Ben', say: 'Also the deletion.' }, { from: 'd', to: 'r', msg: '510: Ana 1810', k: 'async', say: 'The reader follows the log.' }, { from: 'd', to: 'r', msg: '511: Ana 1840', k: 'async', say: 'Every change, in the order of the commits.' }, { from: 'd', to: 'r', msg: '512: delete Ben', k: 'async', say: 'And Ben disappears from the search.' }] },
  { t: 'Start a new copy', steps: [{ from: 'r', to: 'd', msg: 'hold position 500', say: 'First the bookmark. From now on the database keeps its log for this reader.' }, { from: 'd', to: 'r', msg: 'all rows as of 500', k: 'reply', say: 'Then the rows, in one consistent view. This may take hours.' }, { from: 's', to: 'd', msg: 'Ana: 1840', say: 'Meanwhile life goes on.' }, { from: 'd', to: 'r', msg: 'log from 500 on', k: 'async', say: 'Now the reader catches up with everything that happened during the copy.' }, { at: 'r', msg: 'complete', say: 'No gap, because the log begins where the picture was taken.' }] }] });

K.sort('s08_contract', ['safe today', 'breaks somebody'], [
  ['Add an optional field “opening”, with a clear meaning when it is missing', 0, 'Old readers ignore it, new readers know what to do with old entries.'],
  ['Rename the field “winner” to “result”', 1, 'Old readers no longer find what they need.'],
  ['Write the time in UTC and no longer in local time, in the same field', 1, 'The most dangerous kind: nothing fails, and everything is wrong by some hours.'],
  ['Publish a new kind of event in its own topic', 0, 'Nobody reads it yet, so nobody can break.'],
  ['Stop filling the field “duration”, because it can be computed', 1, 'Somebody reads it. First find all readers.'],
  ['Allow a third value “draw” in a field that readers know as “white” or “black”', 1, 'Readers with “if white … else …” now count draws as wins for black.'],
  ['The new version of your reader insists on a field that entries of last year do not have', 1, 'It will stop at the first old entry of a replay.']]);

K.fig('s08_zones', { label: 'Traffic between data centres', s: [['m', 'Incoming MB per second', 10, 500, 10, 100], ['n', 'Groups of readers', 1, 6, 1, 1], ['p', 'Assumed price per GB', 0, 0.04, 0.005, 0.02, x => fmt(x, 3) + ' dollars']], pick: [['k', 'Way', ['readers fetch from the leader', 'readers fetch in their own zone', 'object storage, no copies between machines']]],
  draw(v, g) {
    const gb = v.m * 86.4, A = v.k === 2 ? [0, 0, 0] : [2 / 3, 2, v.k === 0 ? v.n * 2 / 3 : 0], t = A.reduce((a, b) => a + b, 0), row = (n, x) => [n, fmt(x, 2), fmt(x * gb, 0), fmt(x * gb * v.p, 0)];
    g.table(['Part of the way', 'Border crossings per byte', 'GB per day', 'Dollars per day'], [row('Writers → leader', A[0]), row('Leader → 2 followers', A[1]), row('To the readers', A[2]), row('<b>Together</b>', t)]);
    return [v.k === 2 ? 'No traffic between zones' : fmt(t * gb * v.p * 30, 0) + ' dollars in 30 days', v.k === 2 ? 'Instead you pay for storage requests and with time: a write takes some hundred milliseconds. (Assumes that access to the object store from every zone is free of traffic costs.)' : v.k === 0 ? 'Every group pays again. The copies cost most.' : 'More groups cost nothing extra here. The copies remain.'];
  } });

K.anim('s08_share', { h: 250, every: 300, label: 'Two kinds of groups with slow entries', pick: [['m', 'Group', ['normal: one member per partition', 'shared: any member, any entry']]],
  start: () => ({ t: 0, q: [[], [], [], []], w: range(10).map(() => null), done: 0, id: 0 }), tick(s, v) {
    s.t++; s.q.forEach((q, p) => { const i = s.id++; q.push(hash('e' + i) % 12 === 0 ? 14 : 1); }); s.w = s.w.map(x => { if (!x) return null; x.l--; if (x.l <= 0) { s.done++; return null; } return x; });
    s.w.forEach((x, i) => { if (x) return; let p = -1; if (v.m === 0) { if (i < 4 && s.q[i].length) p = i; } else { const m = Math.max(...s.q.map(q => q.length)); if (m) p = s.q.findIndex(q => q.length === m); } if (p >= 0) { const d = s.q[p].shift(); s.w[i] = { p, l: d, d }; } }); },
  draw(v, g, s) {
    s.q.forEach((q, p) => { const y = 12 + p * 34; g.px.text(12, y + 18, 'Partition ' + p, 'start', true); q.slice(0, 38).forEach((d, i) => g.px.rect(96 + i * 12, y + 2, 10, 22, d > 1 ? RED : K.BLUE, d > 1 ? 'slow entry' : 'quick entry', d > 1 ? 0.6 : 0.35)); g.px.text(608, y + 18, q.length + ' wait', 'end', false, 12); });
    s.w.forEach((x, i) => { const X = 12 + i * 60; g.px.rect(X, 168, 54, 44, x ? (x.d > 1 ? RED : K.GREEN) : K.SOFT, null, x ? 0.4 : 0.25); g.px.text(X + 27, 186, 'M' + (i + 1), 'middle', true, 12.5); g.px.text(X + 27, 204, x ? 'part. ' + x.p : 'idle', 'middle', false, 11.5); });
    g.px.text(12, 238, 'Ten members. Red: a slow entry (14 steps), blue or green: a quick one (1 step). Step ' + s.t, 'start', false, 12);
    return [s.done + ' entries done, ' + s.q.reduce((a, q) => a + q.length, 0) + ' waiting', v.m === 0 ? 'Six members have no partition. A slow entry stops everything behind it.' : 'A slow entry occupies one member. The others overtake it, so the order is gone.'];
  } });
}
