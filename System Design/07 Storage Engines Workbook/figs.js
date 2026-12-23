{
const { fmt, bytes, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);
const px10 = p => p.toString().replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

/* ===== Unit 1 ===== */
K.trace('s07_save', { code: `
def save(bikes):
    text = json.dumps(bikes)
    f = open("bikes.json", "w")
    f.write(text)
    f.close()`, scenes: [
  { t: 'A good day', steps: [
    { line: 1, vars: { 'in memory': '2,000 bikes', 'bikes.json': 'yesterday’s save, complete' }, say: 'The program holds 2,000 bikes in a dictionary. The file holds the last save.' },
    { line: 2, vars: { text: '110 KB of JSON' }, say: 'The dictionary becomes one long text. The file is still untouched.' },
    { line: 3, vars: { 'bikes.json': '0 bytes' }, say: 'Mode “w” means: cut the file to zero bytes, now. The old save is gone, and the new one is not there yet.' },
    { line: 4, vars: { 'bikes.json': 'growing: 40 KB, 80 KB, 110 KB' }, say: 'The text goes into the file piece by piece.' },
    { line: 5, vars: { 'bikes.json': 'today’s save, complete' }, say: 'Done. Between line 3 and here, there was no complete copy on the disk at all.' }] },
  { t: 'Power cut on line 4', steps: [
    { line: 3, vars: { 'in memory': '2,000 bikes', 'bikes.json': '0 bytes' }, say: 'The same program. The old save has just been cut away.' },
    { line: 4, vars: { 'bikes.json': '{"bike:1": "dock 4", "bike:2": "do' }, say: 'The power fails in the middle of the write. The file ends in the middle of a word.' },
    { line: 4, vars: { 'in memory': 'nothing, the machine is off' }, say: 'Memory forgets. The only place with all bikes was the memory.' },
    { line: 1, vars: { 'in memory': 'json error, no bikes' }, say: 'After the restart, the program cannot read the file. Yesterday’s save is gone too, although yesterday nothing went wrong.' }] }] });

K.fig('s07_disk', { h: 300, label: 'Data rate against request size for a spinning disk and an SSD', s: [['z', 'Size of one request', 0, 14, 1, 0, x => bytes(4096 * 2 ** x, 0)], ['q', 'Requests in flight at the same time (SSD)', 0, 8, 1, 0, x => String(2 ** x)]],
  draw(v, g) {
    const hdd = s => s / (0.01 + s / 300e6), ssd = (s, q) => Math.min(14e9, 3.3e6 * s, q * s / (70e-6 + s / 7e9)), L = Math.log10, s = 4096 * 2 ** v.z, q = 2 ** v.q;
    g.axes({ x: [0, 14], y: [5, 10.6], xt: [], yt: [], xl: 'size of one request (each step doubles it)', yl: 'data rate', pad: [76, 16, 24, 34] });
    [[6, '1 MB/s'], [7, '10 MB/s'], [8, '100 MB/s'], [9, '1 GB/s'], [10, '10 GB/s']].forEach(([y, t]) => { g.line(0, y, 14, y, 'var(--gl)', 1); g.px.text(g.X(0) - 6, g.Y(y) + 4, t, 'end', false, 12); });
    [[0, '4 KB'], [4, '66 KB'], [8, '1 MB'], [12, '17 MB']].forEach(([x, t]) => g.px.text(g.X(x), 283, t));
    g.curve(x => L(ssd(4096 * 2 ** x, q)), K.BLUE, 3); g.curve(x => L(hdd(4096 * 2 ** x)), K.ORANGE, 3);
    g.dot(v.z, L(ssd(s, q)), K.BLUE, 7); g.dot(v.z, L(hdd(s)), K.ORANGE, 7); g.legend([['server SSD, random places', K.BLUE], ['spinning disk, random places', K.ORANGE]], 14, 160);
    return ['Spinning disk ' + bytes(hdd(s)) + '/s, SSD ' + bytes(ssd(s, q)) + '/s', 'The spinning disk spends ' + fmt(100 * 0.01 / (0.01 + s / 300e6), 0) + '% of the time moving its head. ' + (v.q ? 'The SSD answers ' + q + ' requests side by side, because it consists of many chips. ' : 'With one request at a time, most chips of the SSD are idle. ') + 'Model: 10 ms per move and 300 MB/s for the disk; 70 µs per read, at most 3.3 million reads and 14 GB per second for the SSD.'];
  } });

K.flow('s07_places', { w: 700, h: 190, label: 'Four places on the way to the disk', nodes: {
  p: [75, 85, 'Program', 'client', 'its own buffer'], o: [260, 85, 'System', 'cache', 'page cache'], d: [450, 85, 'Drive cache', 'queue', 'memory in the drive'], m: [630, 85, 'Medium', 'db', 'flash or platter'] },
  edges: ['p>o', 'o>d', 'd>m'], scenes: [
    { t: 'The way down', steps: [
      { t: 'f.write(record)', say: 'The record is copied into a buffer inside the program. The operating system has not heard of it.', hot: ['p'], note: { p: 'record' } },
      { t: 'f.flush()', go: 'p>o', msg: 'write()', say: 'Now it is in the page cache: memory that belongs to the operating system. Other programs that read the file already see it.', note: { p: '', o: 'record' } },
      { t: 'os.fsync(), first half', go: 'o>d', msg: 'data', say: 'The system sends the pages of this file to the drive. Many drives first put them into their own memory.', note: { d: 'record' } },
      { t: 'os.fsync(), second half', go: 'd>m', msg: 'flush', say: 'The system orders the drive to empty its cache, and waits. Only when the drive says “done” does fsync return.', note: { m: 'record' } }] },
    { t: 'The program crashes', steps: [
      { t: 'After write()', say: 'Record 1 is in the page cache. Record 2 is still in the buffer of the program.', note: { p: 'record 2', o: 'record 1' } },
      { t: 'Crash', down: 'p', bad: 1, say: 'The program dies. Record 2 dies with it. Record 1 belongs to the operating system and is not affected.', note: { p: 'lost' } },
      { t: 'Some seconds later', go: ['o>d', 'd>m'], msg: ['data', ''], say: 'The system writes the page back by itself, usually within half a minute. Record 1 survives, although nobody called fsync.', note: { m: 'record 1' } }] },
    { t: 'The power fails', steps: [
      { t: 'Three records', say: 'Record 3 is in the page cache, record 2 in the cache of the drive, record 1 on the medium.', note: { o: 'record 3', d: 'record 2', m: 'record 1' } },
      { t: 'Power cut', down: ['p', 'o', 'd'], bad: 1, say: 'Everything that is only memory is empty. Record 1 stays. Record 2 stays only if the drive has a small battery or capacitors for this moment. Server SSDs have them, cheap ones do not.', note: { o: 'lost', d: 'lost?', m: 'record 1' } }] }] });

K.sort('s07_lost', ['survives', 'is lost'], [
  ['<code>f.write()</code> returned, then the program is killed', 1, 'The record was still in the buffer of the program (unless the buffer was full and had been emptied).'],
  ['<code>f.flush()</code> returned, then the program is killed', 0, 'The page cache belongs to the operating system. It writes the page back later.'],
  ['<code>f.flush()</code> returned, then the power fails after 1 ms', 1, 'The page cache is memory. One millisecond is not enough for the automatic write-back.'],
  ['<code>os.fsync()</code> returned on a drive that keeps its word, then the power fails', 0, 'That is exactly the promise of fsync.'],
  ['<code>os.fsync()</code> returned, then the drive itself dies', 1, 'fsync cannot protect against this. You need a second drive (Unit 7).'],
  ['<code>os.fsync()</code> returned, then a colleague deletes the file', 1, 'A true and lasting copy of a deletion. Only versions or a backup help.']]);

const SAVES = [['Overwrite in place', ['open: cut file to 0 bytes', 'write the new bytes', 'fsync the file']],
  ['Temp file, then rename', ['write temp file', 'rename temp → bikes']],
  ['Temp, fsync, rename', ['write temp file', 'fsync temp file', 'rename temp → bikes']],
  ['Temp, fsync, rename, fsync folder', ['write temp file', 'fsync temp file', 'rename temp → bikes', 'fsync the folder']]];
const AFTER = [[['old', 'empty'], ['old', 'empty', 'half', 'new'], ['new']], [['old'], ['old', 'empty', 'half', 'new']], [['old'], ['old'], ['old', 'new']], [['old'], ['old'], ['old', 'new'], ['new']]];
K.fig('s07_replace', { h: 236, label: 'What the file can contain after a power cut', pick: [['r', 'Recipe', SAVES.map(x => x[0])]], s: [['c', 'Power cut after step', 0, 4, 1, 2, x => (x ? String(x) : 'nothing done yet')]],
  draw(v, g) {
    const st = SAVES[v.r][1], c = Math.min(v.c, st.length), now = c ? AFTER[v.r][c - 1] : ['old'], bad = now.includes('half') || now.includes('empty');
    st.forEach((s, i) => { const y = 14 + i * 40, on = i < c; g.px.rect(10, y, 270, 32, on ? K.BLUE : K.SOFT, null, on ? 0.25 : 0.25); g.px.text(24, y + 21, (i + 1) + '. ' + s, 'start', on); });
    const y = 14 + c * 40 - 4; g.px.line(4, y, 300, y, RED, 3); g.px.text(306, y + 5, 'power cut', 'start', true, 12);
    g.px.text(500, 26, 'After the restart, “bikes” can be', 'middle', true);
    ['old', 'new', 'half', 'empty'].forEach((s, i) => { const on = now.includes(s), x = 400 + (i % 2) * 105, yy = 42 + Math.floor(i / 2) * 58, w = i > 1; g.px.rect(x, yy, 95, 46, w ? K.ORANGE : K.GREEN, null, on ? 0.45 : 0.05); g.px.text(x + 47, yy + 20, s, 'middle', on); g.px.text(x + 47, yy + 37, on ? 'possible' : 'impossible', 'middle', false, 11); });
    const all = c === st.length, sure = now.length === 1 && now[0] === 'new';
    g.px.text(500, 186, bad ? 'Can be broken' : 'Never broken here', 'middle', true); g.px.text(500, 206, all ? (sure ? '“Saved” is a true sentence now' : '“Saved” would be a lie: “old” can return') : 'Recipe not finished', 'middle', false, 12);
    return [now.length === 1 ? 'Only “' + now[0] + '” is possible' : now.length + ' different results are possible', bad ? 'The program must be ready to find ' + (now.includes('half') ? 'half a file' : 'an empty file') + '. The disk may carry out waiting work in any order.' : sure ? 'The new content and the new name are both on the medium.' : 'Whatever happens, a complete version is there.'];
  } });

K.order('s07_replaceorder', ['Write the new content into a temporary file in the same folder', 'fsync the temporary file', 'Rename it over the old name', 'fsync the folder', 'Tell the user “saved”']);

K.anim('s07_group', { h: 212, every: 300, label: 'Records waiting for a shared fsync', s: [['r', 'New records per millisecond', 1, 12, 1, 4], ['t', 'One fsync takes', 1, 8, 1, 4, x => x + ' ms']], pick: [['m', 'Rule', ['one fsync per group', 'one fsync per record']]],
  start: () => ({ now: 0, wait: [], run: null, left: 0, done: 0, sum: 0 }),
  tick(s, v) {
    s.now++;
    if (s.run && --s.left <= 0) { s.done += s.run.length; s.sum += s.run.reduce((a, x) => a + s.now - x, 0); s.run = null; }
    for (let i = 0; i < v.r; i++) s.wait.push(s.now);
    if (!s.run && s.wait.length) { s.run = v.m ? s.wait.splice(0, 1) : s.wait.splice(0); s.left = v.t; }
    if (s.wait.length > 400) s.wait.length = 400;
  },
  draw(v, g, s) {
    g.px.text(12, 20, 'Waiting for the next fsync: ' + (s.wait.length >= 400 ? 'over 400' : s.wait.length), 'start', true); s.wait.slice(0, 60).forEach((_, i) => g.px.rect(12 + (i % 30) * 20, 28 + Math.floor(i / 30) * 22, 16, 18, K.ORANGE, null, 0.6));
    const n = s.run ? s.run.length : 0; g.px.text(12, 100, 'Inside the running fsync: ' + n + (s.run ? ' (ready in ' + s.left + ' ms)' : ''), 'start', true); range(Math.min(60, n)).forEach(i => g.px.rect(12 + (i % 30) * 20, 108 + Math.floor(i / 30) * 22, 16, 18, K.BLUE, null, 0.6));
    g.px.text(12, 184, 'On the disk: ' + fmt(s.done), 'start', true); g.px.rect(130, 172, Math.min(470, s.done), 14, K.GREEN, null, 0.6);
    const per = v.m ? 1000 / v.t : v.r * 1000;
    return [s.now ? fmt(s.done / s.now * 1000, 0) + ' records per second so far, average wait ' + (s.done ? fmt(s.sum / s.done, 1) + ' ms' : 'not known yet') : 'Press Run', v.m ? 'One fsync per record allows ' + fmt(per, 0) + ' per second. ' + fmt(v.r * 1000) + ' arrive, so the line ' + (per >= v.r * 1000 ? 'holds.' : 'grows without end.') : 'Everything that arrived during one fsync goes together into the next. A slower disk makes the groups larger, and the rate stays the same. In this model the disk always has room for the bytes.'];
  } });

K.fig('s07_bill', { label: 'The bill of a complete save', s: [['d', 'Data', 0, 6, 1, 3, x => bytes(1e6 * 10 ** x, 0)], ['b', 'Bytes per change', 50, 1000, 50, 100, x => x + ' B'], ['r', 'Changes per second', 1, 5000, 1, 500, x => fmt(x)], ['e', 'Save everything every', 1, 600, 1, 10, x => x + ' s']],
  draw(v, g) {
    const D = 1e6 * 10 ** v.d, user = v.r * v.e * v.b, wa = D / user, rate = D / v.e;
    g.table(['Line of the bill', 'This design'], [['Written by the users per save', bytes(user)], ['Written to the disk per save', bytes(D)], ['Write amplification', '<b>' + fmt(wa, wa < 10 ? 1 : 0) + '</b>'], ['Data rate the disk needs', bytes(rate) + '/s'], ['Changes lost by a crash', 'up to ' + fmt(v.r * v.e)], ['Memory', 'everything: ' + bytes(D)]]);
    return [rate > 2e9 ? 'Not possible on one disk' : wa <= 3 ? 'A complete save is a good choice here' : 'Each changed byte costs ' + fmt(wa, wa < 10 ? 1 : 0) + ' written bytes', rate > 2e9 ? 'More than 2 GB per second, day and night, only to write down mostly unchanged data.' : 'Save less often: the disk works less and a crash costs more. This one slider is the whole freedom of the design.'];
  } });

K.seq('s07_fsyncfail', { w: 690, label: 'fsync reports an error once', actors: [['p', 'Database', 'service'], ['o', 'Page cache', 'cache'], ['d', 'Disk', 'db']], scenes: [
  { t: 'Try again', steps: [
    { from: 'p', to: 'o', msg: 'write page 7', say: 'Page 7 is changed in the page cache. It is marked “dirty”: newer than the disk.' },
    { from: 'p', to: 'o', msg: 'fsync', say: 'A checkpoint asks for real storage.' }, { from: 'o', to: 'd', msg: 'page 7', k: 'lost', say: 'The disk reports an error. Perhaps a network disk was full for a second.' },
    { at: 'o', msg: 'page 7 marked clean, error noted', say: 'Linux keeps the page readable and marks it clean. It will not try to write it again.' }, { from: 'o', to: 'p', msg: 'fsync: error', k: 'reply', say: 'The program hears about the error once.' },
    { from: 'p', to: 'o', msg: 'fsync again', say: 'The program thinks: a small problem, I try once more.' }, { from: 'o', to: 'p', msg: 'ok', k: 'reply', bad: 1, say: 'There is no dirty page, so there is nothing to do. The answer is “ok”, and page 7 never reached the disk.' },
    { at: 'p', msg: 'deletes the old log', bad: 1, say: 'The checkpoint counts as finished and the log is thrown away. The change now exists only in memory.' }] },
  { t: 'Stop and use the log', steps: [
    { from: 'p', to: 'o', msg: 'fsync', say: 'The same beginning.' }, { from: 'o', to: 'd', msg: 'page 7', k: 'lost', say: 'The same error.' }, { from: 'o', to: 'p', msg: 'fsync: error', k: 'reply', say: 'The program hears about it once.' },
    { at: 'p', msg: 'stops at once', k: 'crash', say: 'It does not trust the page cache any more. It stops itself on purpose.' }, { from: 'd', to: 'p', msg: 'old page 7 + complete log', k: 'reply', say: 'After the restart, it reads the last checkpoint and the log. The log had its own fsync before the change was confirmed.' },
    { from: 'p', to: 'd', msg: 'page 7, written again', say: 'The change is done again from the log. If the disk is really broken, the start fails loudly, and that is right.' }] }] });

K.fig('s07_cuts', { h: 210, label: 'Possible disk states after a power cut', s: [['n', 'Blocks written', 2, 12, 1, 6], ['k', 'fsync after every … blocks', 1, 12, 1, 12]],
  draw(v, g) {
    const n = v.n, k = Math.min(v.k, n), groups = Math.ceil(n / k); let states = 1; for (let i = 0; i < groups; i++) states += 2 ** Math.min(k, n - i * k) - 1;
    range(n).forEach(i => { const x = 14 + i * 50; g.px.rect(x, 40, 40, 40, i % (2 * k) < k ? K.BLUE : K.PURPLE, null, 0.3); g.px.text(x + 20, 65, String(i + 1), 'middle', true); if ((i + 1) % k === 0 && i < n - 1) g.px.line(x + 45, 28, x + 45, 92, K.GREEN, 3); });
    g.px.text(14, 22, 'Blocks in the order in which the program wrote them. Green line = fsync', 'start');
    const w = x => Math.min(590, Math.log2(x) * 46 + 14); [['prefixes (what a simple mind expects)', n + 1, K.GREEN], ['states that can really happen', states, K.ORANGE]].forEach(([t, x, c], i) => { g.px.rect(14, 116 + i * 46, w(x), 14, c, null, 0.6); g.px.text(14, 146 + i * 46, t + ': ' + fmt(x), 'start', true); });
    return [fmt(states) + ' states to test, ' + fmt(states - n - 1) + ' of them with holes', k === 1 ? 'With an fsync after each block, only prefixes are possible. It is simple to reason about, and slow.' : 'Between two fsync calls, each block may arrive or not. A test must try all combinations. Not counted: blocks that arrive only by half.'];
  } });

/* ===== Unit 2 ===== */
const utf = s => (encodeURIComponent(s).match(/%..|[^%]/g) || []).map(c => (c.length > 1 ? parseInt(c.slice(1), 16) : c.charCodeAt(0))), hex = b => b.toString(16).padStart(2, '0');
const crc32 = b => { let c = 0xffffffff; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } return (c ^ 0xffffffff) >>> 0; };
const le = (x, n) => range(n).map(i => Math.floor(x / 256 ** i) % 256);
const frame = (kind, key, val) => { const k = utf(key), w = utf(val), body = [kind, ...le(k.length, 2), ...le(w.length, 4), ...k, ...w]; return [...le(crc32(body), 4), ...body]; };

K.fig('s07_sep', { label: 'Text with separators against lengths', pick: [['t', 'Note for bike:17', ['front brake', 'light = broken', 'flat tyre⏎bike:23=stolen']], ['f', 'Format of the file', ['text lines: key=value⏎', 'length first, then the bytes']]],
  draw(v, g) {
    const note = ['front brake', 'light = broken', 'flat tyre\nbike:23=stolen'][v.t], show = s => s.replace(/\n/g, '⏎'), k = 'bike:17';
    if (v.f === 0) {
      const file = k + '=' + note + '\n', rows = file.split('\n').filter(Boolean).map(l => { const p = l.split('='); return [p[0], p.slice(1).join(' ? ')]; });
      g.table(['The file on the disk', 'What a simple reader finds'], [['<code>' + show(file) + '</code>', rows.map(r => '<code>' + r[0].trim() + '</code> → <code>' + r[1] + '</code>').join('<br>')]]);
      return [['Correct, by luck', 'Two “=” signs: where does the value begin?', 'One note became two records, and bike 23 is reported stolen'][v.t], ['This value contains no special character. Nobody promised that.', 'Splitting at every “=” gives three parts. You now need a rule for the second “=”.', 'The value contains a line break, so it can write its own records. Somebody can do this on purpose.'][v.t]];
    }
    g.table(['The file on the disk', 'What the reader finds'], [['<code>[7][' + utf(note).length + ']' + k + show(note) + '</code>', '<code>' + k + '</code> → <code>' + show(note) + '</code>']]);
    return ['Correct for every possible value', 'The reader takes exactly 7 bytes as key and exactly ' + utf(note).length + ' bytes as value. It never looks inside them, so no character is special.'];
  } });

K.fig('s07_hex', { h: 172, label: 'The bytes of one record', pick: [['r', 'Record', ['put bike:17 = dock 4', 'put café:3 = open', 'delete bike:17']], ['f', 'Explain', ['checksum', 'kind', 'key length', 'value length', 'key', 'value']]],
  draw(v, g) {
    const [kind, k, w] = [[1, 'bike:17', 'dock 4'], [1, 'café:3', 'open'], [2, 'bike:17', '']][v.r], b = frame(kind, k, w), kl = utf(k).length, vl = utf(w).length, cut = [0, 4, 5, 7, 11, 11 + kl, 11 + kl + vl], C = [K.PURPLE, K.ORANGE, K.BLUE, K.BLUE, K.GREEN, K.MUTED];
    b.forEach((x, i) => { const f = cut.findIndex((c, j) => i >= c && i < cut[j + 1]), X = 14 + (i % 12) * 50, Y = 24 + Math.floor(i / 12) * 78, on = f === v.f; g.px.rect(X, Y, 44, 36, C[f], null, on ? 0.6 : 0.16); g.px.text(X + 22, Y + 23, hex(x), 'middle', on, 14); g.px.text(X + 22, Y - 6, String(i), 'middle', false, 11); g.px.text(X + 22, Y + 52, f < 4 ? ['check', 'kind', 'k len', 'v len'][f] : x > 32 && x < 127 ? String.fromCharCode(x) : '·', 'middle', on, 11); });
    const say = ['Four bytes, calculated from all bytes after them. If one bit changes, the stored and the calculated value differ.', kind === 1 ? '1 means put, 2 means delete. A delete needs its own mark: an empty value is a value.' : '2 means delete. The record has no value, only the news that the key is gone.', 'Two bytes, so a key has at most 65,535 bytes. The smaller part stands first (“little-endian”): 07 00 is 7.', 'Four bytes. 06 00 00 00 is 6. The reader now knows where the next record begins without reading the value.', k + ' has ' + k.length + ' characters and ' + kl + ' bytes.' + (kl > k.length ? ' The é takes two bytes in UTF-8. Lengths count bytes, never characters.' : ''), vl ? 'The value: ' + vl + ' bytes that the engine never interprets.' : 'There is none.'][v.f];
    return [b.length + ' bytes: 11 for the frame, ' + kl + ' for the key, ' + vl + ' for the value', say];
  } });

const LOG4 = [[1, 'bike:17', 'dock 4'], [1, 'bike:23', 'in use'], [1, 'bike:17', 'dock 9'], [2, 'bike:23', '']].map(r => frame(...r)), ENDS = [8]; LOG4.forEach(r => ENDS.push(ENDS[ENDS.length - 1] + r.length));
K.fig('s07_torn', { h: 192, label: 'Damage in a log of four records', s: [['c', 'Cut the file after byte', 8, 98, 1, 98, x => (x === 98 ? 'not cut' : String(x))], ['f', 'Flip one bit in byte', 7, 97, 1, 7, x => (x === 7 ? 'none' : String(x))]],
  draw(v, g) {
    const data = LOG4.flat(), file = data.slice(); if (v.f > 7) file[v.f - 8] ^= 1; const len = v.c - 8;
    let at = 0, good = 0, why = null;
    while (at < len) { if (at + 11 > len) { why = 'header cut off'; break; } const kl = file[at + 5] + file[at + 6] * 256, vl = file[at + 7] + file[at + 8] * 256 + file[at + 9] * 65536 + file[at + 10] * 2 ** 24, e = at + 11 + kl + vl; if (e > len) { why = 'body cut off'; break; } if (crc32(file.slice(at + 4, e)) !== file[at] + file[at + 1] * 256 + file[at + 2] * 65536 + file[at + 3] * 2 ** 24) { why = 'checksum differs'; break; } good++; at = e; }
    const X = b => 14 + b * 6;
    g.px.rect(X(0), 60, 46, 46, K.MUTED, null, 0.3); g.px.text(X(4), 88, 'head', 'middle', true, 12);
    ['17 = dock 4', '23 = in use', '17 = dock 9', 'delete 23'].forEach((t, i) => { const a = X(ENDS[i]), w = (ENDS[i + 1] - ENDS[i]) * 6; g.px.rect(a + 1, 60, w - 2, 46, i < good ? K.GREEN : K.ORANGE, null, i < good ? 0.45 : 0.18); g.px.text(a + w / 2, 80, 'bike ' + t.replace('delete 23', '23'), 'middle', i < good, 12); g.px.text(a + w / 2, 97, t.startsWith('delete') ? 'deleted' : 'put', 'middle', false, 11); });
    ENDS.forEach(e => g.px.text(X(e), 126, String(e), 'middle', false, 11));
    if (v.c < 98) { g.px.line(X(v.c), 40, X(v.c), 150, RED, 3); g.px.text(X(v.c), 34, 'cut at ' + v.c, v.c > 80 ? 'end' : 'middle', true, 12); }
    if (v.f > 7) { g.px.arrow(X(v.f) + 3, 164, X(v.f) + 3, 110, RED, 2.5); g.px.text(X(v.f) + 3, 180, 'flipped bit in byte ' + v.f, v.f > 75 ? 'end' : v.f < 25 ? 'start' : 'middle', true, 12); }
    return [good + ' of 4 records are good' + (why ? ', then: ' + why : ''), why ? 'The reader stops at byte ' + (at + 8) + '. ' + (why === 'body cut off' && v.c === 98 ? 'Here a flipped bit in a length field looks exactly like a cut-off file. Remember this for Lesson 8.' : v.c === 98 ? 'All later records are not read, although their bytes may be perfect.' : 'Everything before is complete and can be trusted.') : v.c < 98 ? 'The cut hit exactly the end of a record. The reader sees a clean, shorter file and cannot know that something is missing.' : 'Every length fits and every checksum agrees.'];
  } });

K.flow('s07_footer', { w: 700, h: 270, label: 'Reading one value from a large file with a footer index', nodes: { a: [80, 135, 'App', 'service', 'index in memory'], d: [360, 60, 'Data', 'store', '9.80 MB', 130], i: [500, 60, 'Index', 'store', '58 KB'], f: [620, 60, 'Footer', 'store', '20 B'], s: [500, 215, 'File in storage', 'ext', '9,862,527 bytes'] },
  edges: [], scenes: [
    { t: 'Open the file', steps: [
      { t: 'Ask for the end', go: 'a>s', msg: 'bytes 9798527-9862526', say: 'The app knows the size of the file and asks for the last 64,000 bytes. It hopes that the index fits into them.' },
      { t: 'Read the footer', hot: ['f'], go: 's>a', msg: '206, 64,000 bytes', say: 'The last 20 bytes always have the same form: where the index begins, how long it is, its checksum, and the magic number.', note: { f: 'fixed size' } },
      { t: 'Read the index', hot: ['i'], say: 'The index was in the same 64,000 bytes. The app checks its checksum and keeps it: for each of the 2,000 photos a key, an offset, a length and a checksum.', note: { a: '2,000 entries' } }] },
    { t: 'One value', steps: [
      { t: 'Look up', hot: ['a'], say: 'The key photo/01234 is in the index: offset 5,973,993, length 3,477. No request was needed.', note: { a: 'offset + length' } },
      { t: 'Fetch the range', go: 'a>s', msg: 'bytes 5973993-5977469', hot: ['d'], say: 'One request for exactly these bytes. In HTTP both ends are included, so the last byte is offset + length − 1.' },
      { t: 'Check', go: 's>a', msg: '206, 3,477 bytes', hot: ['d'], say: 'Length and checksum agree with the index. Of 9.9 MB, 3.5 KB were moved.' }] },
    { t: 'A key that is not there', steps: [{ t: 'Look up', hot: ['a'], say: 'photo/99999 is not in the index. The index is complete, so the answer “not found” is certain, and no request is sent.', note: { a: 'surely absent' } }] },
    { t: 'The file was replaced', steps: [
      { t: 'Somebody uploads a new version', hot: ['s'], say: 'The first photo in the new file is one byte longer. All later photos have moved by one byte.', note: { s: 'new content, same name' } },
      { t: 'Old index, new file', go: 'a>s', msg: 'bytes 5973993-5977469', bad: 1, say: 'The app still has the old index. The range exists, the length is right, and the bytes belong to the wrong place.' },
      { t: 'Caught', go: 's>a', msg: 'checksum differs', bad: 1, say: 'Only the checksum notices. The real cure: never replace a file under the same name (Lesson 7).' }] }] });

K.fig('s07_prefix', { h: 214, label: 'Prefix compression with restart points', s: [['r', 'Write a complete key every … entries', 1, 16, 1, 4], ['w', 'Look for entry', 1, 16, 1, 11]],
  draw(v, g) {
    const keys = range(16).map(i => 'ride:2026-05-01:bike:' + (100 + Math.floor(i / 4) * 7) + ':' + String(1 + i % 4).padStart(2, '0')); let total = 0, prev = '';
    const start = Math.floor((v.w - 1) / v.r) * v.r;
    keys.forEach((k, i) => {
      let sh = 0; if (i % v.r) while (sh < prev.length && prev[sh] === k[sh]) sh++;
      const x = 10 + (i % 2) * 306, y = 8 + Math.floor(i / 2) * 25, full = i % v.r === 0; total += 3 + k.length - sh + (full ? 4 : 0); prev = k;
      g.px.rect(x, y, 296, 21, full ? K.GREEN : K.BLUE, null, i >= start && i < v.w ? 0.5 : full ? 0.22 : 0.08);
      g.px.text(x + 6, y + 15, String(i + 1), 'start', i + 1 === v.w, 11); g.px.text(x + 28, y + 15, sh ? 'take ' + sh + ' +' : 'complete', 'start', false, 11); g.px.text(x + 92, y + 15, k.slice(sh), 'start', true, 12);
    });
    const raw = 16 * keys[0].length;
    return [fmt(total) + ' bytes instead of ' + fmt(raw) + ' for the keys, ' + (v.w - start) + (v.w - start === 1 ? ' entry' : ' entries') + ' to decode', 'Dark = decoded to find entry ' + v.w + '. A search jumps to the last complete key before it and reads forward. ' + (v.r === 1 ? 'Every key is complete: quick to search and larger than the plain keys, because of the extra lengths and pointers.' : v.r === 16 ? 'Only one complete key: smallest, and every search begins at the front.' : 'Each entry stores “take this many characters from the key before me, then add”.')];
  } });

K.fig('s07_unit', { label: 'Compression unit and the cost of one read', s: [['u', 'Compress together', 0, 5, 1, 2, x => ['one record', '1 KB', '4 KB', '16 KB', '64 KB', 'the whole file'][x]], ['n', 'Data before compression', 1, 100, 1, 10, x => x + ' GB']],
  draw(v, g) {
    const R = [1.10, 3.87, 5.66, 6.64, 7.22, 7.61], B = [101, 1024, 4096, 16384, 65536, v.n * 1e9], file = i => v.n * 1e9 / R[i], c = i => B[i] / R[i];
    g.table(['Unit', 'Ratio', 'File', 'Read from disk for one record', 'Decompressed for one record'], ['one record', '1 KB', '4 KB', '16 KB', '64 KB', 'whole file'].map((t, i) => [(i === v.u ? '<b>' + t + ' ←</b>' : t), fmt(R[i], 1), bytes(file(i)), bytes(c(i)), bytes(B[i])]));
    return ['Ratio ' + fmt(R[v.u], 1) + ', and ' + bytes(B[v.u]) + ' must be unpacked for one record of 100 bytes', v.u === 0 ? 'A single small record has almost nothing to repeat, so there is nothing to save.' : v.u === 5 ? 'Best ratio, and useless for single reads: the stream must be unpacked from the beginning.' : v.u < 3 ? 'Most of the gain is already here. Larger units add little and cost every small read.' : 'Good for scans that need all neighbours anyway.'];
  } });

K.sort('s07_evolve', ['old program can read it', 'old program must refuse'], [
  ['A new optional field with its own length: “comment of the author”', 0, 'The old program skips it by its length. Mark it as “may be ignored”.'],
  ['The values are now compressed', 1, 'An old program would hand compressed bytes to the user as if they were data.'],
  ['A second, faster index is added behind the first', 0, 'The old program uses the first index and does not miss anything.'],
  ['Deleted records are now marked by a new kind, 3', 1, 'An old program that skips unknown kinds would bring deleted records back to life.'],
  ['Lengths have 8 bytes instead of 4', 1, 'Every position after the first record would be wrong.'],
  ['A footer field “created by version 7.2”', 0, 'Pure information.'],
  ['Keys are now sorted in a different order (é next to e)', 1, 'The bytes can be parsed, and the binary search of the old program finds wrong places.']]);

K.seq('s07_versions', { w: 700, row: 36, label: 'Readers, versions and cleaning up', actors: [['o', 'Reader', 'client'], ['c', 'CURRENT', 'store'], ['p', 'Publisher', 'service'], ['f', 'Files', 'db']], scenes: [
  { t: 'Works', steps: [
    { from: 'o', to: 'c', msg: 'which version?', say: 'The small file CURRENT contains one word: v1.' }, { at: 'o', msg: 'pin v1 (counter = 1)', say: 'The reader notes that it uses v1. As long as the counter is not zero, nobody may delete it.' },
    { from: 'p', to: 'f', msg: 'write v2, fsync', say: 'The publisher writes v2 with a new name. Nobody can see it yet.' }, { from: 'p', to: 'c', msg: 'replace: v2', say: 'CURRENT is replaced atomically. New readers get v2.' },
    { from: 'o', to: 'f', msg: 'read from v1', say: 'The old reader goes on with v1, with the index and the data that belong together.' }, { at: 'o', msg: 'release v1 (counter = 0)', say: 'Finished.' }, { from: 'p', to: 'f', msg: 'delete v1', say: 'Not current, and nobody has pinned it. Now the space comes back.' }] },
  { t: 'Race while pinning', steps: [
    { from: 'o', to: 'c', msg: 'which version?', say: 'The reader reads “v1” …' }, { at: 'o', msg: 'pause of 50 ms, not pinned yet', say: '… and at this moment the system lets another program run.' },
    { from: 'p', to: 'c', msg: 'replace: v2', say: 'The publisher switches to v2.' }, { from: 'p', to: 'f', msg: 'delete v1 (counter = 0)', bad: 1, say: 'Nobody has pinned v1, so it is deleted.' },
    { from: 'o', to: 'f', msg: 'read from v1', k: 'lost', say: 'The reader wakes up and pins a version that no longer exists.' }] },
  { t: 'Repaired', steps: [
    { from: 'o', to: 'c', msg: 'lock: read + pin v1', say: 'Reading CURRENT and raising the counter happen under one short lock. There is no gap between them.' }, { from: 'p', to: 'c', msg: 'lock: replace, counters?', say: 'The publisher looks at the counters under the same lock.' },
    { at: 'p', msg: 'v1 has 1 reader: keep it', say: 'It deletes v1 later, when the last reader has left. With readers on other machines, a counter is not enough: they need leases with an end time.' }] }] });

K.fig('s07_tail', { h: 176, label: 'Damage in a log, and what it can mean', pick: [['s', 'What the reader finds', ['the last record is cut off', 'record 5 damaged, 6 and 7 are fine, fsync after every record', 'record 5 damaged, 6 and 7 are fine, last fsync after record 4', 'record 5 damaged, nothing readable behind it']]],
  draw(v, g) {
    const bad = v.s === 0 ? 7 : 5, sync = [6, 7, 4, 4][v.s], unread = v.s === 3;
    range(7).forEach(i => { const n = i + 1, x = 14 + i * 86, b = n === bad, gone = unread && n > bad; g.px.rect(x, 50, n === 7 && v.s === 0 ? 44 : 78, 48, b ? K.ORANGE : gone ? K.SOFT : K.GREEN, null, b ? 0.6 : 0.3); g.px.text(x + (n === 7 && v.s === 0 ? 22 : 39), 79, gone ? '?' : String(n), 'middle', true); });
    if (v.s === 3) g.px.text(14 + 6 * 86, 122, 'zeros or garbage', 'middle', false, 12);
    const X = 14 + sync * 86 - 4; g.px.line(X, 26, X, 120, K.BLUE, 3); g.px.text(X - 6, 20, 'last surely finished fsync', sync > 5 ? 'end' : 'middle', true, 12); g.px.text(310, 152, 'orange = checksum differs', 'middle', false, 12);
    return [['Cut the tail and go on', 'Stop: confirmed data is damaged', 'Cut before record 5 and go on', 'It depends on something outside the log'][v.s], ['Record 7 was never confirmed. This is what a power cut normally leaves.', 'Record 5 had its own fsync, so somebody was told “saved”. Cutting here would silently delete 5, 6 and 7. Restore from a copy.', 'Records 5 to 7 were not confirmed. They may arrive in any order, so holes are normal.', 'It may be a torn tail, or a damaged length field that hides good records. Only a second source can decide: a stored “confirmed up to” position, or another copy of the log.'][v.s]];
  } });

/* ===== Unit 3 ===== */
K.trace('s07_putget', { code: `
def put(key, value):
    place = end_of(log)
    log.write(frame(1, key, value))
    where[key] = place

def delete(key):
    log.write(frame(2, key, b""))
    where.pop(key, None)

def get(key):
    place = where.get(key)
    if place is None:
        return None
    return read_record(log, place)`, scenes: [
  { t: 'Put', steps: [{ line: 1, vars: { 'log file': '80 bytes', where: '{ bike:17: 8, bike:23: 32 }' }, say: 'Bike 17 moves from dock 4 to dock 9. The map “where” lives in memory.' },
    { line: 2, vars: { place: '80' }, say: 'The new record will begin where the file ends now.' }, { line: 3, vars: { 'log file': '104 bytes' }, say: 'Append. Nothing old is touched, so a crash can only damage the new record at the end.' },
    { line: 4, vars: { where: '{ bike:17: 80, bike:23: 32 }' }, say: 'The map now points to the new record. The old one at byte 8 is still in the file, but no pointer leads to it. It is garbage.' }] },
  { t: 'Get', steps: [{ line: 11, vars: { key: 'bike:17', where: '{ bike:17: 80, bike:23: 32 }' }, say: 'The map is in memory: well under a microsecond.' }, { line: 12, vars: { place: '80' }, say: 'The key exists.' },
    { line: 14, vars: { value: 'dock 9' }, say: 'One read from the disk at a known place: about 0.1 ms on an SSD. The checksum is tested on the way.' }] },
  { t: 'Get of an absent key', steps: [{ line: 11, vars: { key: 'bike:99' }, say: 'The map contains every key that exists.' }, { line: 13, vars: { place: 'None' }, say: 'So “not in the map” means “does not exist”. The disk is not touched at all.' }] },
  { t: 'Delete', steps: [{ line: 6, vars: { key: 'bike:23', where: '{ bike:17: 80, bike:23: 32 }' }, say: 'Bike 23 is sold.' }, { line: 7, vars: { 'log file': '122 bytes' }, say: 'A delete is also an append. The record says: this key is gone. It is called a tombstone.' },
    { line: 8, vars: { where: '{ bike:17: 80 }' }, say: 'Without the tombstone, a restart would read the old record of bike 23 and bring it back to life.' }] }] });

const SEG = 8, KEYS = [5, 8, 17, 23, 42];
const bcPut = (s, k, val) => { if (s.segs[s.segs.length - 1].length === SEG) s.segs.push([]); const f = s.segs[s.segs.length - 1]; f.push({ k, val, id: ++s.id }); if (val) s.map[k] = s.id; else delete s.map[k]; s.writes++; };
const bcMerge = s => { const closed = s.segs.slice(0, -1); if (!closed.length) { s.say = 'There is no closed file yet.'; return; } const open = s.segs[s.segs.length - 1], live = closed.flat().filter(r => s.map[r.k] === r.id), before = closed.flat().length; s.segs = []; for (let i = 0; i < live.length; i += SEG) s.segs.push(live.slice(i, i + SEG)); s.segs.push(open); s.moved += live.length; s.say = 'Merge: read ' + before + ' records, kept ' + live.length + ', deleted ' + closed.length + ' old files.'; };
K.anim('s07_bitcask', { h: 262, every: 450, label: 'Log files and the map in memory', pick: [['m', 'Merge', ['only when I press the button', 'when 4 files are closed']]],
  start: () => ({ segs: [[]], map: {}, id: 0, writes: 0, moved: 0, n: 0, say: '' }),
  tick(s, v) { s.n++; const k = KEYS[hash('k' + s.n, 5) % 5], gone = hash('d' + s.n, 3) % 9 === 0 && s.map[k]; bcPut(s, k, gone ? 0 : 1 + hash('v' + s.n, 1) % 30); s.say = ''; if (v.m && s.segs.length > 4) bcMerge(s); },
  b: [['Merge closed files', s => bcMerge(s)], ['Delete bike 23', s => { bcPut(s, 23, 0); s.say = ''; }]],
  draw(v, g, s) {
    const rows = s.segs.slice(-7), hidden = s.segs.length - rows.length; g.px.text(8, 16, hidden ? hidden + ' older files above' : 'Files on the disk, oldest first', 'start', true, 12);
    rows.forEach((f, i) => { const y = 24 + i * 33, last = i === rows.length - 1; g.px.text(8, y + 19, last ? 'open' : 'closed', 'start', last, 12); range(SEG).forEach(j => { const r = f[j], x = 58 + j * 47, live = r && r.val && s.map[r.k] === r.id; g.px.rect(x, y, 43, 28, r ? live ? K.GREEN : K.MUTED : K.SOFT, null, r ? live ? 0.5 : 0.16 : 0.15); if (r) { g.px.text(x + 21, y + 12, 'bike ' + r.k, 'middle', !!live, 10.5); g.px.text(x + 21, y + 24, r.val ? 'dock ' + r.val : 'deleted', 'middle', false, 10); } }); });
    g.px.text(530, 16, 'Map in memory', 'middle', true, 12); KEYS.forEach((k, i) => { const y = 24 + i * 33; g.px.rect(452, y, 156, 28, K.BLUE, null, s.map[k] ? 0.2 : 0.04); let w = 'not there'; s.segs.forEach((f, a) => f.forEach((r, b) => { if (s.map[k] === r.id) w = 'file ' + (a + 1) + ', place ' + (b + 1); })); g.px.text(462, y + 18, 'bike ' + k, 'start', true, 12); g.px.text(600, y + 18, w, 'end', false, 11); });
    const all = s.segs.flat().length, live = Object.keys(s.map).length;
    return [all ? all + ' records on the disk, ' + live + ' alive: space amplification ' + fmt(all / Math.max(1, live), 1) : 'Press Run', (s.say ? s.say + ' ' : '') + 'Written so far: ' + s.writes + ' by users and ' + s.moved + ' again by merges' + (s.moved ? ' (write amplification ' + fmt(1 + s.moved / s.writes, 2) + ')' : '') + '. Grey = no pointer leads there.'];
  } });

K.fig('s07_keydir', { label: 'Memory for the map', s: [['n', 'Number of keys', 0, 5, 0.25, 2, x => big(Math.round(1e6 * 10 ** x))], ['k', 'Length of a key', 8, 200, 4, 24, x => x + ' B'], ['v', 'Length of a value', 0, 6, 1, 2, x => bytes(10 * 4 ** x, 0)], ['o', 'Overhead per entry in the map', 20, 100, 5, 60, x => x + ' B']],
  draw(v, g) {
    const n = 1e6 * 10 ** v.n, val = 10 * 4 ** v.v, mem = n * (v.k + v.o), data = n * (11 + v.k + val), inram = n * (v.k + val + v.o);
    g.table(['', 'Map in memory, values on the disk', 'Everything in memory'], [['Memory', '<b>' + bytes(mem) + '</b>', bytes(inram)], ['Live data on the disk', bytes(data), 'only for restarts'], ['Memory per byte of data', fmt(100 * mem / data, 0) + '%', fmt(100 * inram / data, 0) + '%']]);
    return [mem > 5e11 ? 'The map needs a very large machine, or several' : mem > 6e10 ? 'Possible, on an expensive machine' : 'The map fits into an ordinary server', val < 60 ? 'With values this small, the map is as large as the data. Then you save nothing with the disk.' : val > 1000 ? 'Large values are where this design shines: the memory holds only the way to them.' : 'Memory grows with the number of keys and not with the size of the values.'];
  } });

K.seq('s07_race', { w: 700, row: 38, label: 'A merge while users write', actors: [['w', 'User write', 'client'], ['m', 'Map', 'cache'], ['g', 'Merge', 'worker'], ['f', 'Files', 'db']], scenes: [
  { t: 'Lost update', steps: [
    { from: 'g', to: 'f', msg: 'read bike 17 in file 1', say: 'The merge finds “bike 17, dock 4” in file 1. The map says: this is the current record.' }, { from: 'g', to: 'f', msg: 'copy to file 9', say: 'It copies the record into the new file 9.' },
    { from: 'w', to: 'f', msg: 'append: dock 12, file 8', say: 'At this moment the bike moves. A new record goes to the open file 8.' }, { from: 'w', to: 'm', msg: '17 → file 8', say: 'The map points to the new record.' },
    { from: 'g', to: 'm', msg: '17 → file 9', bad: 1, say: 'The merge finishes its work and sets the pointer to its copy. The bike is back at dock 4.' }] },
  { t: 'Compare, then set', steps: [
    { from: 'g', to: 'f', msg: 'copy: file 1 → file 9', say: 'The same beginning.' }, { from: 'w', to: 'm', msg: '17 → file 8', say: 'The same user write in between.' },
    { from: 'g', to: 'm', msg: 'still file 1? then file 9', say: 'The merge now asks: does the map still point to the record that I copied? Only then may the pointer change.' }, { from: 'm', to: 'g', msg: 'no: file 8', k: 'reply', say: 'It does not. The pointer stays. The copy in file 9 is garbage, and a later merge removes it.' }] },
  { t: 'Tombstone dropped too early', steps: [
    { from: 'w', to: 'f', msg: 'file 1: bike 23, dock 7', say: 'File 1 is old and contains bike 23.' }, { from: 'w', to: 'f', msg: 'file 5: bike 23 deleted', say: 'Later the bike is sold. The tombstone is in file 5.' },
    { from: 'g', to: 'f', msg: 'merge only files 4 and 5', say: 'To save time, the merge takes two files. In them, bike 23 has only a tombstone.' }, { at: 'g', msg: 'drops the tombstone', bad: 1, say: '“A deleted key needs no space,” thinks the merge. But file 1 still has the old record.' },
    { at: 'm', msg: 'restart: rebuild the map', k: 'back', say: 'The server restarts and reads all files from old to new.' }, { from: 'f', to: 'm', msg: 'bike 23 → file 1', k: 'reply', bad: 1, say: 'Nothing contradicts file 1 any more. The sold bike is back.' }] }] });

K.fig('s07_restart', { label: 'Restart with and without hint files', s: [['n', 'Keys alive (million)', 1, 500, 1, 50], ['v', 'Length of a value', 0, 6, 1, 3, x => bytes(10 * 4 ** x, 0)], ['d', 'Garbage share of the files', 0, 80, 5, 40, x => x + '%'], ['r', 'Reading speed', 1, 40, 1, 10, x => fmt(x * 100) + ' MB/s']],
  draw(v, g) {
    const n = v.n * 1e6, val = 10 * 4 ** v.v, live = n * (11 + 24 + val), all = live / (1 - v.d / 100), hint = n * 34, R = v.r * 1e8, mem = n * 84, t1 = all / R, t2 = hint / R;
    g.table(['Start by reading', 'Bytes', 'Time at this speed'], [['all data files', bytes(all), dur(t1 * 1000)], ['only the hint files', bytes(hint), dur(t2 * 1000)], ['a saved copy of the map', bytes(mem), dur(mem / R * 1000)]]);
    return [t1 > 60 ? dur(t1 * 1000) + ' without answers, or ' + dur(t2 * 1000) + ' with hints' : 'Even the slow way takes only ' + dur(t1 * 1000), 'A hint has 34 bytes here: where the record is, how long it is, and a key of 24 bytes. ' + (val < 60 ? 'With tiny values the hints are nearly as large as the data, so they help little.' : 'The larger the values, the more the hints save.') + ' Inserting ' + fmt(v.n) + ' million entries into the map costs processor time as well, which this model leaves out.'];
  } });

const wa = u => { let e = 0.5; for (let i = 0; i < 400; i++) e = Math.exp(-(1 - e) / u); return 1 / (1 - e); };
const GS = 48, GP = 16;
const gcNew = v => { const s = { u: v.u, m: v.m, seg: range(GS).map(() => []), free: range(GS), at: {}, open: -1, age: {}, t: 0, user: 0, moved: 0, seed: 7, last: -1 }, n = Math.floor(v.u / 100 * GS * GP); s.n = n; for (let k = 0; k < n; k++) gcPut(s, k); for (let i = 0; i < 4000; i++) gcStep(s); s.user = s.moved = 0; return s; };
const gcPut = (s, k) => { if (s.open < 0 || s.seg[s.open].length === GP) { s.open = s.free.shift(); s.seg[s.open] = []; s.age[s.open] = ++s.t; } if (s.at[k]) s.live[s.at[k][0]]--; s.live = s.live || Array(GS).fill(0); s.live[s.open]++; s.at[k] = [s.open, s.seg[s.open].length]; s.seg[s.open].push(k); };
const gcStep = s => { s.seed = (s.seed * 48271) % 2147483647; const k = s.seed % s.n; gcPut(s, k); s.user++; while (s.free.length < 2) { let best = -1; for (let i = 0; i < GS; i++) { if (i === s.open || s.free.includes(i) || !s.seg[i].length) continue; if (best < 0 || (s.m ? s.age[i] < s.age[best] : s.live[i] < s.live[best])) best = i; } const old = s.seg[best]; s.last = best; old.forEach((k2, j) => { const a = s.at[k2]; if (a[0] === best && a[1] === j) { gcPut(s, k2); s.moved++; } }); s.seg[best] = []; s.live[best] = 0; s.free.push(best); } };
K.anim('s07_gc', { h: 224, every: 260, label: 'Cleaning segments', s: [['u', 'Space filled with valid data', 40, 88, 4, 72, x => x + '%']], pick: [['m', 'Clean first', ['the segment with the least valid data', 'the oldest segment']]],
  start: gcNew, tick: s => { for (let i = 0; i < 40; i++) gcStep(s); },
  draw(v, g, s) {
    if (s.u !== v.u || s.m !== v.m) s = v.$ = gcNew(v);
    range(GS).forEach(i => { const x = 12 + i * 12.5; if (i === s.last) g.px.text(x + 5, 14, '▼', 'middle', true, 11); range(GP).forEach(j => { const k = s.seg[i][j], ok = k !== undefined && s.at[k][0] === i && s.at[k][1] === j; g.px.rect(x, 20 + j * 11, 11, 9.5, k === undefined ? K.SOFT : ok ? i === s.open ? K.BLUE : K.GREEN : K.ORANGE, null, k === undefined ? 0.15 : ok ? 0.6 : 0.18); }); });
    g.px.text(310, 212, 'column = segment. green = valid, pale orange = garbage, blue = being filled, ▼ = cleaned last', 'middle', false, 12);
    const w = s.user ? 1 + s.moved / s.user : 0, f = wa(s.n / GP / (GS - 1.5));
    return [s.user ? 'Measured: ' + fmt(w, 2) + ' records written per user write' : 'Press Run', 'The formula below gives ' + fmt(f, 2) + ' for “oldest first” with random overwrites' + '. ' + (v.u >= 84 ? 'With so little free space, nearly every cleaned segment is full of valid records that must be moved.' : v.u <= 52 ? 'Much free space: the segments are mostly garbage when their turn comes.' : 'Every valid record in a cleaned segment must be written again.')];
  } });

K.fig('s07_ssd', { h: 214, label: 'Writes multiply through the layers', s: [['e', 'Write amplification of the engine', 1, 30, 1, 10], ['f', 'Drive space in use', 50, 96, 2, 80, x => x + '%'], ['u', 'User writes', 1, 200, 1, 20, x => x + ' MB/s']], pick: [['m', 'How the engine writes', ['small random pages', 'large files, deleted as a whole']]],
  draw(v, g) {
    const inner = v.f / 100 / 1.07, d = v.m ? 1.1 : wa(inner), t = v.e * d, rate = v.u * 1e6 * t, day = rate * 86400, life = 3.84e12 * 365 * 5 / day / 365, mx = Math.log10(30 * 12 * 1.5);
    [['Users', v.u, K.BLUE, 1], ['Engine → drive', v.u * v.e, K.PURPLE, v.e], ['Drive → flash', v.u * t, K.ORANGE, t]].forEach(([n, x, c, m], i) => { const y = 26 + i * 56, w = 24 + 380 * Math.log10(Math.max(1, m)) / mx; g.px.text(14, y + 22, n, 'start', true); g.px.rect(140, y, w, 34, c, null, 0.45); g.px.text(148 + w, y + 22, bytes(x * 1e6) + '/s', 'start', true); });
    g.px.text(14, 200, 'Bars on a logarithmic scale', 'start', false, 11.5);
    return ['1 byte from a user becomes ' + fmt(t, 1) + ' bytes in the flash', 'Engine ' + v.e + ' × drive ' + fmt(d, 1) + '. A 3.84 TB drive that is guaranteed for one full write per day during 5 years would last ' + (life > 30 ? 'more than 30' : fmt(life, 1)) + ' years at this load. ' + (v.m ? 'Whole files that die together leave the drive almost nothing to clean.' : 'Model: random page writes, all space rewritten evenly, 7% hidden reserve, oldest block first.')];
  } });

/* ===== Unit 4 ===== */
const newest = runs => { const m = new Map(); runs.flat().forEach(e => { if (!m.has(e.k) || m.get(e.k) < e.s) m.set(e.k, e.s); }); return [...m].map(([k, q]) => ({ k, s: q })).sort((a, b) => a.k - b.k); };
const chunks = (a, n) => range(Math.ceil(a.length / n)).map(i => a.slice(i * n, i * n + n)), size = a => a.reduce((x, r) => x + r.length, 0);
const LM = 12, LU = 420, LCAP = [0, 36, 144];
const lsmNew = p => ({ p, mem: [], q: 0, L: [[], [], [], []], user: 0, wr: 0, rr: 0, hot: -1, msg: '' });
const lsmStep = s => {
  s.hot = -1; const L = s.L;
  for (let i = 0; i < 4; i++) { const k = s.p === 2 ? s.q : hash('key' + s.q, 11) % LU; s.mem = newest([s.mem, [{ k, s: s.q++ }]]); s.user++; }
  if (s.mem.length >= LM) { L[0].push(s.mem); s.wr += s.mem.length; s.mem = []; s.hot = 0; s.msg = 'Flush: the memory became a sorted file in level 0.'; return; }
  s.msg = '4 changes went into the memory.';
  const done = (n, from, to) => { s.wr += n; s.hot = to; s.msg = 'Merge from level ' + from + ' to level ' + to + ': ' + n + ' records written.'; };
  if (s.p === 2) { const old = L[1].filter(f => f[f.length - 1].k < s.q - 330); if (old.length) { L[1] = L[1].filter(f => !old.includes(f)); s.msg = 'A window is older than the limit: the whole file was deleted, nothing was copied.'; s.hot = 1; } else if (L[0].length >= 4) { const m = newest(L[0]); L[1].push(m); L[0] = []; done(m.length, 0, 1); } return; }
  if (s.p === 1) { for (let i = 0; i < 4; i++) if (L[i].length >= 4) { const m = newest(L[i]); L[i] = []; const to = Math.min(3, i + 1); L[to].push(m); return done(m.length, i, to); } return; }
  if (L[0].length >= 4) { const m = newest([...L[0], ...L[1]]); L[0] = []; L[1] = chunks(m, LM); return done(m.length, 0, 1); }
  for (const i of [1, 2]) if (size(L[i]) > LCAP[i]) { const f = L[i].splice(s.rr++ % L[i].length, 1)[0], a = f[0].k, b = f[f.length - 1].k, hit = L[i + 1].filter(x => x[0].k <= b && x[x.length - 1].k >= a), m = newest([f, ...hit]); L[i + 1] = [...L[i + 1].filter(x => !hit.includes(x)), ...chunks(m, LM)].sort((x, y) => x[0].k - y[0].k); return done(m.length, i, i + 1); }
};
K.anim('s07_lsm', { h: 292, every: 420, label: 'Memory and sorted files in levels', pick: [['p', 'Rule for merging', ['levelled', 'tiered', 'time windows']]],
  start: v => { const s = lsmNew(v.p); for (let i = 0; i < 34; i++) lsmStep(s); return s; }, tick: s => lsmStep(s), b: [['50 steps', s => { for (let i = 0; i < 50; i++) lsmStep(s); }]],
  draw(v, g, s) {
    if (s.p !== v.p) { s = v.$ = lsmNew(v.p); for (let i = 0; i < 34; i++) lsmStep(s); }
    const from = s.p === 2 ? s.q - 400 : 0, X = k => 92 + (k - from) * (s.p === 2 ? 1.28 : 1.22), C = [K.PURPLE, K.BLUE, K.GREEN, K.ORANGE], lines = [[4, 1, 1, 1], [4, 4, 4, 4], [4, 1]][s.p], H = s.p === 1 ? 12 : 18;
    let y = 24; g.px.text(8, y + 5, 'Memory', 'start', true, 12); g.px.rect(92, y - 9, s.mem.length / LM * 512, 18, K.MUTED, null, 0.45); g.px.rect(92, y - 9, 512, 18, K.SOFT, null, 0.12); y += 24;
    lines.forEach((n, l) => { const runs = s.L[l], fl = s.p === 0 && l > 0 || s.p === 2 && l === 1; g.px.text(8, y + 11, 'Level ' + l, 'start', s.hot === l, 12); g.px.text(8, y + 25, size(runs) ? String(size(runs)) : '', 'start', false, 11);
      range(n).forEach(j => g.px.rect(92, y + j * H, 512, H - 2, K.SOFT, null, 0.1)); runs.forEach((r, j) => { const x = Math.max(92, X(r[0].k)), w = Math.max(3, X(r[r.length - 1].k) - x); g.px.rect(x, y + (fl ? 0 : j * H), w, H - 2, C[l], null, s.hot === l ? 0.75 : 0.45); }); y += Math.max(n * H, 28) + 10; });
    if (s.p === 2) { g.px.text(92, y + 12, 'older', 'start', false, 12); g.px.text(604, y + 12, 'now', 'end', false, 12); }
    const all = size(s.L.flat()) + s.mem.length, uniq = newest([s.mem, ...s.L.flat()]).length, runs = s.p === 1 ? s.L.flat().length : s.p === 0 ? s.L[0].length + s.L.slice(1).filter(x => x.length).length : s.L[0].length + 1;
    return ['Written ' + fmt(s.wr / s.user, 1) + ' × · space ' + fmt(all / uniq, 2) + ' × · a get may need ' + runs + (runs === 1 ? ' file' : ' files'), s.msg + ' Each box is a file, from its first to its last key. ' + ['Below level 0, the files of a level never overlap, so a get needs one file per level.', 'Files may overlap everywhere. Few copies are made, and a get must look at all of them.', 'Left is old, right is new. Files die as a whole.'][s.p]];
  } });

K.seq('s07_rotate', { w: 700, row: 36, label: 'From memory to a file', actors: [['w', 'Writer', 'client'], ['l', 'Logs', 'queue'], ['m', 'Memory', 'cache'], ['f', 'Files', 'db'], ['a', 'Manifest', 'store']], scenes: [
  { t: 'Normal', steps: [
    { from: 'w', to: 'l', msg: 'append + sync', say: 'First the change goes to log 7 and becomes durable, together with others.' }, { from: 'w', to: 'm', msg: 'insert', say: 'Then into the sorted memory. Now readers can see it, and the user gets “ok”.' },
    { at: 'm', msg: 'full: freeze, open new', say: 'At 64 MB the memory is frozen. New changes go to a new memory and a new log 8. Nobody waits.' }, { from: 'm', to: 'f', msg: 'write file 31', say: 'In the background, the frozen memory is written as a sorted file, front to back, and synced.' },
    { from: 'f', to: 'a', msg: '+ file 31, log ≥ 8', say: 'One record in the manifest says two things at once: file 31 exists, and log 7 is no longer needed.' }, { from: 'a', to: 'l', msg: 'delete log 7', say: 'Only now may log 7 go.' }] },
  { t: 'Crash before the manifest', steps: [
    { from: 'm', to: 'f', msg: 'write file 31', say: 'The file is complete.' }, { at: 'f', msg: 'power cut', k: 'crash', say: 'The manifest does not know file 31.' }, { at: 'f', msg: 'delete file 31', k: 'back', say: 'The restart reads the manifest and deletes files that are not in it.' },
    { from: 'l', to: 'm', msg: 'replay log 7, 8', say: 'All changes are still in the logs. The memory is rebuilt, and the flush happens again. Only work is lost.' }] },
  { t: 'Crash after the manifest', steps: [
    { from: 'f', to: 'a', msg: '+ file 31, log ≥ 8', say: 'The record is durable.' }, { at: 'a', msg: 'power cut', k: 'crash', say: 'Log 7 is still there.' }, { from: 'a', to: 'l', msg: 'start at log 8', k: 'reply', say: 'The restart ignores log 7 and deletes it. Reading it again would do no harm: each record has its sequence number.' }] },
  { t: 'Wrong order', steps: [
    { from: 'm', to: 'f', msg: 'write file 31', say: 'The file is written.' }, { at: 'l', msg: 'delete log 7', bad: 1, say: 'Somebody deletes the log now, because “the data is in the file”.' }, { at: 'l', msg: 'power cut', k: 'crash', say: 'The manifest does not name file 31.' },
    { at: 'f', msg: 'file 31 deleted', bad: 1, say: 'The restart removes the unknown file. Log 7 is gone too. 64 MB of confirmed changes are lost.' }] }] });

const BL = ['0010', '0102', '0214', '0310', '0425', '0533'], LOOK = [['0344', 3, 1, 1], ['0345', 3, 0, 0], ['0346', 3, 1, 0], ['0533', 5, 1, 1]];
K.fig('s07_sstable', { h: 236, label: 'Looking up a key in one sorted file', pick: [['k', 'Look for', ['bike:0344 (it exists)', 'bike:0345 (absent)', 'bike:0346 (absent, and the filter errs)', 'bike:0533 (first key of a block)']]], s: [['t', 'Step', 0, 3, 1, 0, x => ['start', 'filter', 'index', 'block'][x]]],
  draw(v, g) {
    const [k, b, maybe, there] = LOOK[v.k], stop = !maybe && v.t > 1, on = (n, i) => v.t === n && !stop || n === 3 && stop && false, lit = t => (v.t >= t && !(t > 1 && !maybe));
    g.px.text(10, 16, 'The file, from byte 0 to the end', 'start', true, 12);
    BL.forEach((f, i) => { const hit = lit(3) && i === b; g.px.rect(10 + i * 70, 26, 66, 56, K.GREEN, null, hit ? 0.65 : 0.2); g.px.text(43 + i * 70, 50, 'block ' + (i + 1), 'middle', hit, 12); g.px.text(43 + i * 70, 68, '4 KB', 'middle', false, 11); });
    [['filter', K.PURPLE, 1, '10 bits/key'], ['index', K.BLUE, 2, '1 per block'], ['footer', K.MUTED, 9, 'fixed']].forEach(([t, c, n, u], i) => { const l = n < 9 && lit(n); g.px.rect(432 + i * 60, 26, 56, 56, c, null, l ? 0.6 : 0.2); g.px.text(460 + i * 60, 50, t, 'middle', l, 12); g.px.text(460 + i * 60, 68, u, 'middle', false, 9.5); });
    g.px.text(10, 112, 'Index (kept in memory)', 'start', true, 12); BL.forEach((f, i) => { const hit = lit(2) && i === b; g.px.rect(10 + i * 100, 120, 94, 28, K.BLUE, null, hit ? 0.55 : 0.12); g.px.text(57 + i * 100, 139, i + 1 + ': from ' + f, 'middle', hit, 12); });
    const say = ['Look for bike:' + k + '.', maybe ? 'Filter: “perhaps in this file”.' : 'Filter: “surely not in this file”. Finished.', stop ? 'Nothing more to do.' : 'The last entry that is not larger than ' + k + ' is ' + BL[b] + ', so block ' + (b + 1) + ' or nowhere.', stop ? 'No block was read.' : there ? 'Read block ' + (b + 1) + ', test its checksum, search inside: found.' : 'Read block ' + (b + 1) + ', search inside: not there. One read in vain.'];
    range(v.t + 1).forEach(i => g.px.text(10, 172 + i * 18, (i ? i + '. ' : '') + say[i], 'start', i === v.t, 12.5));
    return [v.t < 3 || stop ? 'No read from the disk so far' : '1 block read, ' + (there ? 'key found' : 'in vain'), ['The footer was read when the file was opened. Filter and index are in memory.', 'The filter can only say “surely not” or “perhaps”.', 'The index has one entry per block and not per key. This is possible only because the keys are sorted.', 'The index alone cannot say whether a key exists. It only says where it would be.'][v.t]];
  } });

K.fig('s07_forty', { h: 218, label: 'One lookup in many sorted files', s: [['n', 'Files whose key range fits', 1, 60, 1, 40], ['b', 'Filter bits per key', 0, 16, 1, 0], ['k', 'Which key', 1, 30, 1, 1, x => '#' + x]], pick: [['w', 'The key', ['does not exist', 'is in a file in the middle']]],
  draw(v, g) {
    const p = v.b ? 0.6185 ** v.b : 1, at = v.w ? Math.ceil(v.n / 2) - 1 : -1; let reads = 0, no = 0;
    range(v.n).forEach(i => { const x = 12 + (i % 20) * 30, y = 26 + Math.floor(i / 20) * 50, unseen = v.w && i > at, found = i === at, fp = !found && hash('f' + i + 'k' + v.k, 9) / 2 ** 32 < p; if (!unseen) { if (found || fp) reads++; else no++; } g.px.rect(x, y, 26, 30, unseen ? K.SOFT : found ? K.GREEN : fp ? K.ORANGE : K.BLUE, null, unseen ? 0.12 : found ? 0.75 : fp ? 0.6 : 0.14); g.px.text(x + 13, y + 20, unseen ? '' : found ? '✓' : fp ? 'read' : 'no', 'middle', found || fp, 10.5); });
    g.px.text(12, 16, 'Newest file first', 'start', true, 12); g.px.text(12, 194, 'no = the filter answered, no disk · read = block read in vain · ✓ = found, older files are not asked', 'start', false, 12);
    const others = v.w ? at : v.n, exp = others * p + (v.w ? 1 : 0);
    return [reads + ' block' + (reads === 1 ? '' : 's') + ' read, about ' + dur(reads * 0.08) + ' on an SSD', 'On average over many keys: ' + fmt(exp, 2) + ' blocks. ' + (v.b ? 'Each filter is wrong with ' + fmt(100 * p, p < 0.01 ? 2 : 1) + '%, and ' + fmt(v.b / 8, 2) + ' bytes of memory per key are the price.' : 'Without filters, every file must be read, also for a key that does not exist.')];
  } });

const ITER = [['memory', [['06', 'dock 3', 91], ['17', 'dock 9', 90]]], ['new file', [['05', 'dock 1', 62], ['17', 'dock 4', 60], ['23', null, 63], ['42', 'dock 8', 61]]], ['old file', [['05', 'dock 7', 20], ['06', 'dock 2', 21], ['23', 'dock 7', 24], ['31', 'dock 6', 22], ['42', 'dock 5', 23]]]];
K.anim('s07_iter', { h: 262, every: 900, label: 'Merging three sorted sources', start: () => ({ at: [0, 0, 0], out: [], say: 'Three sorted sources. A pointer stands at the first record of each.' }),
  tick(s) { const heads = ITER.map(([, r], i) => r[s.at[i]]), ks = heads.filter(Boolean).map(h => h[0]).sort(); if (!ks.length) { s.say = 'All sources are at their end.'; return; } const k = ks[0], win = heads.findIndex(h => h && h[0] === k); const same = heads.filter(h => h && h[0] === k).length; s.out.push([k, heads[win][1]]); heads.forEach((h, i) => { if (h && h[0] === k) s.at[i]++; }); s.say = 'Smallest key: ' + k + '. ' + (same > 1 ? same + ' sources have it, the newest (' + ITER[win][0] + ') wins, and all of them move on. ' : 'Only one source has it. ') + (heads[win][1] ? '' : 'The newest record is a tombstone, so nothing is returned.'); },
  draw(v, g, s) {
    ITER.forEach(([n, r], i) => { const y = 14 + i * 52; g.px.text(10, y + 23, n, 'start', true, 12); r.forEach((e, j) => { const x = 90 + j * 104, done = j < s.at[i], h = j === s.at[i]; g.px.rect(x, y, 98, 36, h ? K.BLUE : K.SOFT, null, h ? 0.5 : done ? 0.08 : 0.25); g.px.text(x + 49, y + 15, 'bike ' + e[0], 'middle', h, 12); g.px.text(x + 49, y + 30, (e[1] || 'deleted') + ', no. ' + e[2], 'middle', false, 11); }); });
    g.px.text(10, 201, 'result', 'start', true, 12); s.out.forEach(([k, w], i) => { const x = 90 + i * 84; g.px.rect(x, 180, 78, 36, w ? K.GREEN : K.ORANGE, null, w ? 0.5 : 0.18); g.px.text(x + 39, 195, 'bike ' + k, 'middle', true, 12); g.px.text(x + 39, 210, w || 'skipped', 'middle', false, 11); });
    g.px.text(10, 246, 'no. = sequence number. A higher number is newer.', 'start', false, 12);
    return [s.out.filter(o => o[1]).length + ' records returned, ' + s.at.reduce((a, b) => a + b, 0) + ' read', s.say];
  } });

K.fig('s07_tomb', { h: 236, label: 'The way of a tombstone through the levels', pick: [['r', 'Rule for tombstones', ['keep until nothing older can exist', 'drop at the first merge']]], s: [['t', 'Time', 0, 4, 1, 1, x => ['before', 'bike 23 is deleted', 'merge 0 → 1', 'merge 1 → 2', 'merge 2 → 3'][x]]],
  draw(v, g) {
    const lv = v.t === 0 ? -1 : v.t - 1, bad = v.r && v.t >= 2, gone = !v.r && v.t === 4;
    range(4).forEach(l => { const y = 12 + l * 52; g.px.text(10, y + 26, 'Level ' + l, 'start', true, 12); g.px.rect(80, y, 330, 42, K.SOFT, null, 0.16); if (l === lv && !bad && !gone) { g.px.rect(96, y + 5, 138, 32, K.ORANGE, null, 0.55); g.px.text(165, y + 26, 'bike 23: deleted', 'middle', true, 12); } if (l === 3 && !gone) { g.px.rect(252, y + 5, 138, 32, K.GREEN, null, 0.5); g.px.text(321, y + 26, 'bike 23: dock 7', 'middle', true, 12); } });
    const ans = v.t === 0 ? 'dock 7' : bad ? 'dock 7 !' : 'not there'; g.px.text(515, 60, 'get(bike 23)', 'middle', true); g.px.rect(440, 76, 150, 44, bad ? K.ORANGE : K.BLUE, null, 0.35); g.px.text(515, 104, ans, 'middle', true, 15); g.px.text(515, 146, v.t === 0 ? 'correct' : bad ? 'the deleted bike is back' : 'correct', 'middle', false, 12); if (gone) g.px.text(245, 190, 'both removed', 'middle', false, 12);
    return [bad ? 'Wrong answer' : gone ? 'Now the space is really free' : v.t ? 'Correct, and the old value still occupies space' : 'The bike exists', bad ? 'The merge threw the news away, although level 3 still tells the old story.' : gone ? 'In the last level nothing older can exist. The tombstone and the old value disappear together.' : v.t ? 'The search goes from new to old and stops at the first record it finds: the tombstone. The old value lies ' + (3 - lv) + ' level' + (3 - lv === 1 ? '' : 's') + ' below it.' : 'Move the time forward.'];
  } });

K.anim('s07_debt', { h: 260, every: 90, label: 'Compaction debt over time', s: [['w', 'Normal user writes', 5, 60, 5, 20, x => x + ' MB/s'], ['b', 'Wave of 5 minutes', 1, 8, 1, 4, x => '× ' + x], ['c', 'Bandwidth for merging', 100, 1000, 50, 400, x => x + ' MB/s'], ['a', 'Merge work per user byte', 4, 20, 1, 10]],
  start: () => ({ t: 0, d: 0, h: [[0, 0]], got: [], lost: 0 }),
  tick(s, v) { if (s.t >= 1800) return; for (let i = 0; i < 10; i++) { const want = v.w * (s.t >= 60 && s.t < 360 ? v.b : 1), f = s.d < 64000 ? 1 : Math.max(0, 1 - (s.d - 64000) / 192000), got = want * f; s.lost += want - got; s.d = Math.max(0, s.d + got * v.a - v.c); s.t++; } s.h.push([s.t, s.d / 1000]); },
  draw(v, g, s) {
    g.axes({ x: [0, 1800], y: [0, 260], xt: [0, 360, 900, 1800], yt: [0, 64, 256], xl: 'seconds', yl: 'debt (GB)' }); g.px.rect(g.X(60), g.Y(260), g.X(360) - g.X(60), g.Y(0) - g.Y(260), K.PURPLE, null, 0.1); g.text(210, 236, 'wave', 'middle', true);
    g.line(0, 64, 1800, 64, K.ORANGE, 2, '5 4'); g.text(1790, 72, 'from here users are slowed down', 'end'); g.line(0, 256, 1800, 256, RED, 2, '5 4'); g.text(1790, 240, 'users are stopped', 'end'); g.path(s.h, K.BLUE, 3); const e = s.h[s.h.length - 1]; g.dot(e[0], e[1], K.BLUE, 5);
    const load = v.w * v.a / v.c, wl = load * v.b, spare = v.c - v.w * v.a;
    return [s.t ? 'Second ' + s.t + ': debt ' + fmt(s.d / 1000, 0) + ' GB' + (s.lost > 1 ? ', users could write ' + fmt(s.lost / 1000, 1) + ' GB less than they wanted' : '') : 'Load of the merge: ' + fmt(100 * load, 0) + '% normally, ' + fmt(100 * wl, 0) + '% in the wave', load >= 1 ? 'Even normal traffic creates more work than can be done. The debt grows until the users are slowed down, for ever.' : wl <= 1 ? 'The merge keeps up even during the wave.' : 'In the wave, the debt grows by ' + fmt(v.w * v.b * v.a - v.c) + ' MB each second. Afterwards ' + fmt(spare) + ' MB/s are left to pay it back, ' + fmt(300 * (v.w * v.b * v.a - v.c) / spare / 60, 0) + ' minutes in total if nobody is slowed down.'];
  } });

const lsmCost = (T, N) => { const L = Math.log(N + 1) / Math.log(T); return { L, lw: 1 + L * T / 2, lm: 1 + L * T, lr: L, tw: 1 + L, tr: L * (T - 1) }; };
K.fig('s07_amp', { h: 290, label: 'Write cost against number of runs', s: [['T', 'Size ratio T between levels', 2, 16, 1, 10], ['n', 'Data ÷ memory', 2, 5, 0.5, 4, x => fmt(Math.round(10 ** x))]],
  draw(v, g) {
    const N = 10 ** v.n, c = lsmCost(v.T, N); g.axes({ x: [0, 40], y: [0, 66], xt: [0, 10, 20, 30, 40], yt: [0, 20, 40, 60], xl: 'bytes written per user byte', yl: 'sorted runs when all levels are full' });
    const pts = (x, y) => range(29).map(i => lsmCost(2 + i / 2, N)).map(o => [o[x], o[y]]); g.path(pts('lw', 'lr'), K.BLUE, 3); g.path(pts('tw', 'tr'), K.ORANGE, 3);
    g.dot(c.lw, c.lr, K.BLUE, 7); g.dot(c.tw, c.tr, K.ORANGE, 7); g.legend([['levelled', K.BLUE], ['tiered', K.ORANGE]], 14, 340);
    return ['Levelled: ' + fmt(c.lw, 1) + ' written, ' + fmt(c.lr, 1) + ' runs. Tiered: ' + fmt(c.tw, 1) + ' written, ' + fmt(c.tr, 1) + ' runs', fmt(c.L, 1) + ' levels below the memory. ' + (v.T === 2 ? 'At T = 2 both rules are the same: each level holds one run. The two curves begin at one point.' : 'With a larger T there are fewer levels, and the two rules move apart. Levelled pays with writes, tiered with runs and space.') + ' Model with whole levels merged at once; the log is not counted.'];
  } });

K.fig('s07_monkey', { h: 250, label: 'Filter bits per level', s: [['b', 'Average bits per key', 2, 16, 1, 10], ['T', 'Size ratio T', 2, 12, 1, 10], ['L', 'Levels', 2, 6, 1, 4]],
  draw(v, g) {
    const w = range(v.L).map(i => v.T ** (i - v.L + 1)), tot = w.reduce((a, b) => a + b, 0), k = Math.LN2 ** 2, step = Math.log(v.T) / k; let bits = [], lo = -200, hi = 200;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; bits = w.map((_, j) => Math.max(0, m + (v.L - 1 - j) * step)); (bits.reduce((a, x, j) => a + x * w[j], 0) / tot > v.b) ? hi = m : lo = m; }
    const p = x => Math.exp(-x * k), ru = v.L * p(v.b), ro = bits.reduce((a, x) => a + p(x), 0), mx = Math.max(...bits, 20), cw = 560 / v.L;
    range(v.L).forEach(i => { const x = 40 + i * cw, H = z => z / mx * 150; g.px.rect(x, 190 - H(v.b), cw * 0.3, H(v.b), K.MUTED, null, 0.4); g.px.rect(x + cw * 0.34, 190 - H(bits[i]), cw * 0.3, H(bits[i]), K.BLUE, null, 0.6); g.px.text(x + cw * 0.15, 184 - H(v.b), fmt(v.b), 'middle', false, 12); g.px.text(x + cw * 0.49, 184 - H(bits[i]), fmt(bits[i], 1), 'middle', true, 12); g.px.text(x + cw * 0.32, 208, 'level ' + (i + 1), 'middle', true, 12); g.px.text(x + cw * 0.32, 224, fmt(100 * w[i] / tot, w[i] / tot < 0.01 ? 2 : 0) + '% of keys', 'middle', false, 11); });
    g.px.rect(40, 236, 12, 10, K.MUTED, null, 0.4); g.px.text(58, 246, 'the same everywhere', 'start', false, 12); g.px.rect(220, 236, 12, 10, K.BLUE, null, 0.6); g.px.text(238, 246, 'best distribution of the same memory', 'start', false, 12);
    return ['Reads in vain per absent key: ' + fmt(ru, 4) + ' → ' + fmt(ro, 4), 'The same total memory, ' + fmt(ru / ro, 1) + ' times fewer useless reads. ' + (bits[v.L - 1] === 0 ? 'With so little memory, the last level gets no filter at all.' : 'The small levels hold few keys, so extra bits are cheap there. The last level pays with ' + fmt(v.b - bits[v.L - 1], 2) + ' bits per key.')];
  } });

K.fig('s07_kvsep', { label: 'Values inside the tree or beside it', s: [['v', 'Length of a value', 0, 7, 1, 3, x => bytes(16 * 4 ** x, 0)], ['w', 'Write amplification of the tree', 2, 30, 1, 11], ['e', 'Valid share of value files when cleaned', 0, 80, 10, 40, x => x + '%'], ['n', 'Range scan: records', 10, 1000, 10, 100]],
  draw(v, g) {
    const k = 24, val = 16 * 4 ** v.v, rec = k + val, ptr = 12, inA = v.w, outA = ((k + ptr) * v.w + rec / (1 - v.e / 100)) / rec, io = (n, b) => Math.ceil(n / 32) * 0.09 + b / 3e6, sIn = 4 * 0.09 + v.n * rec / 3e6, sOut = 4 * 0.09 + v.n * (k + ptr) / 3e6 + io(v.n, v.n * Math.max(4096, rec));
    g.table(['', 'Value in the tree', 'Pointer in the tree'], [['Written per user byte', fmt(inA, 1), '<b>' + fmt(outA, 1) + '</b>'], ['Size of the tree for 1 billion keys', bytes(rec * 1e9), bytes((k + ptr) * 1e9)], ['Point read, cold', '1 block', '1 block + 1 value'], ['Scan of ' + v.n + ' records', dur(sIn), '<b>' + dur(sOut) + '</b>'], ['Extra work', 'none', 'cleaning value files, one more thing to recover']]);
    return [outA < inA * 0.5 ? 'Separation writes ' + fmt(inA / outA, 1) + ' times less' : outA < inA ? 'Separation helps a little, and the scan costs ' + fmt(sOut / sIn, 1) + ' times as much' : 'Separation makes everything worse', 'Model: SSD with 90 µs per read, 32 reads at a time, 3 GB/s. ' + (sOut > 3 * sIn ? 'The scan now jumps to a different place for every value.' : sOut > 1.4 * sIn ? 'The scan needs ' + fmt(sOut / sIn, 1) + ' times as long. Asking for many values side by side softens the blow.' : 'With values this large, each one is a long read anyway, so the scan hardly suffers.')];
  } });

/* ===== end of unit 4 ===== */
}
