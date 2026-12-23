{
const { fmt } = K;
/* Unit 1 */
D('c1-l5', 2, 'Group commit', r => {
  const t = r.pick([2, 4, 5, 8, 10]), g = r.i(5, 90), lam = g * 1000 / t;
  return { q: `One fsync takes ${t} ms, and one runs after the other. ${fmt(lam)} records arrive per second, evenly. How many records share one fsync?`, a: g, l: 'records', hint: 'Everything that arrives during one fsync goes into the next.', sol: `${fmt(lam)} per second × ${t / 1000} s = <b>${g}</b>. Average wait: 1.5 × ${t} = ${1.5 * t} ms.`, miss: [[K.round(1000 / t, 2), 'That is the number of fsync calls per second.']] };
});
D('c1-l6', 2, 'Write amplification of a complete save', r => {
  const d = r.pick([50, 100, 200, 400, 800]), n = r.pick([500, 1000, 2000, 4000, 5000]), b = r.pick([50, 100, 200, 250]), a = d * 1e6 / (n * b);
  if (a !== Math.round(a)) return null;
  return { q: `A store of ${d} MB is written completely in each save. Between two saves, users make ${fmt(n)} changes of ${b} bytes. What is the write amplification?`, a, l: 'times', hint: 'Bytes written by the disk divided by bytes changed by the users.', sol: `Users: ${fmt(n)} × ${b} = ${fmt(n * b)} bytes. Disk: ${fmt(d * 1e6)} bytes. Ratio <b>${fmt(a)}</b>.`, miss: [[d * 1e6 / b, 'That would be a save after each single change.']] };
});
D('c1-l2', 1, 'Many moves or one stream', r => {
  const n = r.pick([100, 200, 400, 500, 1000]), mb = r.pick([30, 60, 90, 150]), a = K.round(n * 0.01 + mb / 300, 2);
  return { q: `A spinning disk needs 10 ms to reach a place and then delivers 300 MB per second. How many seconds does it take to read ${mb} MB that lie in ${n} pieces at random places? (2 decimal places)`, a, l: 'seconds', hint: 'Moves plus transfer.', sol: `Moves: ${n} × 0.01 = ${fmt(n * 0.01)} s. Transfer: ${mb} / 300 = ${fmt(mb / 300)} s. Together <b>${fmt(a)}</b> s. In one piece it would be ${fmt(0.01 + mb / 300)} s.`, miss: [[K.round(mb / 300, 2), 'That is only the transfer.'], [K.round(n * 0.01, 2), 'That is only the moving of the head.']] };
});
D('c1-l8', 4, 'Crash states between barriers', r => {
  const g = r.i(2, 5), k = r.i(2, 4), a = 1 + k * (2 ** g - 1);
  return { q: `A program writes ${k} groups of ${g} blocks each and calls fsync after each group. Each block arrives completely or not at all. How many different disk states can a power cut leave, including “nothing written” and “everything written”?`, a, l: 'states', hint: 'Within one group, any subset is possible. Do not count the state between two groups twice.', sol: `Each group adds 2<sup>${g}</sup> − 1 = ${2 ** g - 1} new states, plus the empty one: 1 + ${k} × ${2 ** g - 1} = <b>${a}</b>. Without the barriers there would be 2<sup>${g * k}</sup> = ${fmt(2 ** (g * k))}.`, miss: [[k * 2 ** g, 'The end of one group and the beginning of the next are the same state.'], [2 ** (g * k), 'That is without the fsync calls between the groups.']] };
});
/* Unit 2 */
D('c2-l2', 2, 'Where does the scan stop?', r => {
  const recs = [1, 2, 3, 4].map(() => [r.i(5, 12), r.pick([0, 4, 6, 9, 20, 32])]), ends = [8]; recs.forEach(([k, w]) => ends.push(ends[ends.length - 1] + 11 + k + w));
  const cut = r.i(12, ends[4] - 1); if (ends.includes(cut)) return null; const a = Math.max(...ends.filter(e => e <= cut));
  return { q: `A MINI file has a header of 8 bytes. Four records follow, with an 11-byte frame each. Key and value sizes: ${recs.map(([k, w]) => k + ' + ' + w).join(', ')} bytes. A crash cut the file to ${cut} bytes. How many bytes are the valid prefix (header and complete records)?`, a, l: 'bytes', hint: 'Add up where each record ends.', sol: `Records end at ${ends.slice(1).join(', ')}. The last end that is not behind ${cut} is <b>${a}</b>.`, miss: [[cut, 'This includes a piece of a record that is not complete.']] };
});
D('c2-l3', 2, 'The last byte of a range', r => {
  const o = r.i(100, 9000) * r.pick([1, 10, 100]), n = r.i(50, 4000);
  return { q: `The index says: offset ${fmt(o)}, length ${fmt(n)}. Which <b>last</b> byte do you ask for in an HTTP range?`, a: o + n - 1, l: 'byte number', hint: 'Both ends are included.', sol: `${fmt(o)} + ${fmt(n)} − 1 = <b>${fmt(o + n - 1)}</b>.`, miss: [[o + n, 'One byte too many: the range 0–9 has 10 bytes.']] };
});
D('c2-l7', 3, 'Read the gap or ask twice?', r => {
  const L = r.pick([10, 15, 20, 25, 40, 50]), B = r.pick([50, 80, 100, 120, 200, 400]), a = K.round(L * B / 1000, 2);
  return { q: `A store needs ${L} ms until the first byte and then sends ${B} MB per second. Two ranges are needed, one after the other. Below which gap (in MB) is one request over both ranges faster?`, a, l: 'MB', hint: 'What could be transferred during the wait of one request?', sol: `${L} ms × ${B} MB/s = ${L / 1000} × ${B} = <b>${fmt(a)}</b> MB.` };
});
D('c2-l1', 1, 'Read a length field', r => {
  const lo = r.i(1, 255), hi = r.i(1, 9), h = x => x.toString(16).padStart(2, '0');
  return { q: `A two-byte length is stored with the smaller part first: <code>${h(lo)} ${h(hi)}</code> (hexadecimal). Which number is it?`, a: lo + 256 * hi, l: 'bytes', hint: 'First byte + 256 × second byte.', sol: `${h(lo)} is ${lo}, ${h(hi)} is ${hi}: ${lo} + 256 × ${hi} = <b>${lo + 256 * hi}</b>.`, miss: [[lo * 256 + hi, 'You took the first byte as the larger part.']] };
});
/* Unit 3 */
D('c3-l3', 2, 'What a merge costs', r => {
  const e = r.pick([20, 25, 40, 50, 60, 70, 75, 80, 90, 95]), u = r.i(2, 60), a = K.round(u / (1 - e / 100), 2);
  return { q: `Users write ${u} MB per second. The segments that are cleaned still contain ${e}% valid data. How many MB per second does the disk write in total (user data and copies)? (2 decimal places)`, a, l: 'MB/s', hint: 'Write amplification is 1/(1 − valid share).', sol: `1/(1 − ${e / 100}) = ${fmt(1 / (1 - e / 100), 2)}, times ${u} = <b>${fmt(a, 2)}</b> MB/s.`, miss: e === 50 ? [] : [[K.round(u / (e / 100), 2), 'You divided by the valid share. Divide by the free share.']] };
});
D('c3-l2', 2, 'Memory for the map', r => {
  const n = r.pick([20, 50, 80, 100, 150, 200, 400, 500]), k = r.pick([12, 16, 20, 24, 36, 40]), o = r.pick([40, 50, 60, 80]), a = K.round(n * (k + o) / 1000, 2);
  return { q: `${n} million keys of ${k} bytes each. The map needs ${o} more bytes per entry. Values have ${r.pick([200, 1000, 5000])} bytes and stay on the disk. How many GB of memory does the map need? (2 decimal places)`, a, l: 'GB', hint: 'The values do not matter.', sol: `${n} million × (${k} + ${o}) bytes = <b>${fmt(a, 2)}</b> GB.`, miss: [[K.round(n * k / 1000, 2), 'You forgot the overhead per entry.']] };
});
D('c3-l7', 3, 'From user bytes to flash bytes', r => {
  const u = r.i(2, 40), e = r.i(2, 15), d = r.pick([1.1, 1.5, 2, 2.5, 3]), a = K.round(u * e * d * 86.4 / 1000, 2);
  return { q: `Users write ${u} MB per second. The engine has a write amplification of ${e}, the drive of ${d}. How many TB are written to the flash per day? (2 decimal places)`, a, l: 'TB per day', hint: 'Multiply all factors. A day has 86,400 seconds.', sol: `${u} × ${e} × ${d} = ${fmt(u * e * d)} MB/s. × 86,400 s = <b>${fmt(a, 2)}</b> TB per day.`, miss: [[K.round(u * e * 86.4 / 1000, 2), 'You left out the drive.'], [K.round(u * (e + d) * 86.4 / 1000, 2), 'The factors multiply.']] };
});
/* Unit 4 */
D('c4-l4', 2, 'Reads for an absent key', r => {
  const R = r.i(4, 60), p = r.pick([0.5, 1, 2, 5, 10]), a = K.round(R * p / 100, 2); if (a < 0.05) return null;
  return { q: `${R} sorted files may contain a key that does not exist. Each filter says “perhaps” by mistake in ${p}% of the cases. How many blocks are read on average? (2 decimal places)`, a, l: 'blocks', hint: 'Files × error rate.', sol: `${R} × ${p / 100} = <b>${fmt(a, 2)}</b>. Without filters: ${R}.` };
});
D('c4-l5', 3, 'Merge three sources', r => {
  const ks = r.sh([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).sort(), src = [0, 1, 2].map(i => ks.filter(() => r.i(0, 9) < 6).map(k => [k, r.i(0, 9) < 3 && i < 2 ? null : r.i(10, 99)])); if (src.some(x => !x.length)) return null;
  const win = {}; [...src].reverse().forEach(x => x.forEach(([k, v]) => { win[k] = v; })); const live = Object.values(win).filter(v => v !== null), dead = Object.values(win).length - live.length; if (!dead || !live.length) return null;
  const show = x => x.map(([k, v]) => `${k}: ${v === null ? 'deleted' : v}`).join(', ');
  return { q: `Three sorted sources, newest first.<br><b>A</b> = (${show(src[0])})<br><b>B</b> = (${show(src[1])})<br><b>C</b> = (${show(src[2])})<br>A user scans everything. What is the <b>sum of the values</b> that are returned?`, a: live.reduce((x, y) => x + y, 0), l: 'sum', hint: 'For each key, the newest source that has it wins. A tombstone wins too.', sol: 'Result: ' + Object.keys(win).map(k => `${k}: ${win[k] === null ? '(deleted)' : win[k]}`).join(', ') + `. Sum <b>${live.reduce((x, y) => x + y, 0)}</b>.` };
});
D('c4-l8', 3, 'Does the store keep up?', r => {
  const w = r.i(5, 40), a = r.i(5, 18), c = r.pick([200, 300, 400, 500, 600, 800]), m = r.i(3, 6), sec = r.pick([60, 100, 120, 200, 300]), g = w * m * a - c; if (g <= 0 || w * a >= c * 0.9) return null;
  return { q: `Users write ${w} MB/s, in a wave ${w * m} MB/s for ${sec} seconds. Each user byte causes ${a} bytes of merge work. Merges may use ${c} MB/s. How many GB of compaction debt exist at the end of the wave? (2 decimal places)`, a: K.round(g * sec / 1000, 2), l: 'GB', hint: 'Work ordered per second minus work done per second, times the length of the wave.', sol: `${w * m} × ${a} − ${c} = ${fmt(g)} MB/s, times ${sec} s = <b>${fmt(K.round(g * sec / 1000, 2), 2)}</b> GB. Paying back takes ${fmt(g * sec / (c - w * a), 0)} s.`, miss: [[K.round(w * m * a * sec / 1000, 2), 'You forgot the work that was done during the wave.']] };
});
D('c4-l9', 4, 'Levels and copies', r => {
  const T = r.pick([4, 5, 8, 10]), L = r.i(2, 5), N = T ** L - 1; if (N > 1e6) return null; const lev = r.i(0, 1);
  return { q: `An LSM tree holds ${fmt(N)} memtables of data with a size ratio of T = ${T}. Use the model of the lesson (${lev ? 'levelled, T/2 copies per level' : 'tiered, one copy per level'}, plus the flush). What is the write amplification?`, a: lev ? 1 + L * T / 2 : 1 + L, l: 'times', hint: `First the levels: T to which power is ${fmt(N + 1)}?`, sol: `${T}<sup>${L}</sup> = ${fmt(N + 1)}, so L = ${L}. ${lev ? `1 + ${L} × ${T / 2}` : `1 + ${L}`} = <b>${lev ? 1 + L * T / 2 : 1 + L}</b>.` };
});
/* Unit 5 */
D('c5-l2', 2, 'Records per page', r => {
  const P = r.pick([4096, 8192, 16384]), h = r.pick([13, 24, 40, 120]), sl = r.pick([2, 4]), n = r.i(40, 400), a = Math.floor((P - h) / (n + sl));
  return { q: `A page has ${fmt(P)} bytes and a header of ${h} bytes. Each record needs ${n} bytes and a slot of ${sl} bytes. How many records fit?`, a, l: 'records', hint: 'Subtract the header, divide, round down.', sol: `(${fmt(P)} − ${h}) / ${n + sl} = ${fmt((P - h) / (n + sl), 2)}, so <b>${a}</b>.`, miss: Math.floor((P - h) / n) !== a ? [[Math.floor((P - h) / n), 'You forgot the slots.']] : [] };
});
D('c5-l4', 3, 'Page writes for small changes', r => {
  const f = r.pick([10, 20, 25, 40, 50, 60, 75, 80, 90, 95]), P = r.pick([4000, 8000, 16000]), c = r.pick([50, 80, 100, 160, 200, 400]), a = K.round((1 - f / 100) * P / c, 2);
  return { q: `The pool holds ${f}% of all pages. Pages have ${fmt(P)} bytes, random changes ${c} bytes. How many page bytes are written per user byte (without the log)? (2 decimal places)`, a, l: 'times', hint: 'Share of misses × page size ÷ change size.', sol: `${fmt(1 - f / 100)} × ${fmt(P)} / ${c} = <b>${fmt(a, 2)}</b>.`, miss: f === 50 ? [] : [[K.round(f / 100 * P / c, 2), 'You used the hits. A page is written when it is pushed out, and that happens at a miss.']] };
});
/* Unit 6 */
D('c6-l5', 2, 'Smallest part size', r => {
  const gb = r.pick([80, 150, 200, 300, 500, 800, 1200, 2000, 5000]), a = K.round(gb * 1000 / 10000, 2);
  return { q: `A file of ${fmt(gb)} GB is uploaded in parts. At most 10,000 parts are allowed. What is the smallest possible part size in MB? (1 GB = 1,000 MB)`, a, l: 'MB', hint: 'File size divided by the number of parts.', sol: `${fmt(gb * 1000)} MB / 10,000 = <b>${fmt(a)}</b> MB. Choose somewhat more, so that the file may grow.` };
});
D('c6-l10', 3, 'Price of a log on object storage', r => {
  const ms = r.pick([20, 25, 40, 50, 100, 200, 250, 500]), n = r.pick([1, 2, 5, 10, 20]), a = K.round(1000 / ms * n * 2.592 * 5, 2);
  return { q: `${n === 1 ? 'One writer stores' : n + ' writers each store'} a log object every ${ms} ms. One million PUTs cost 5 dollars. What does this cost in a month of 2.592 million seconds, in dollars? (2 decimal places)`, a, l: 'dollars', hint: 'PUTs per second × seconds × price per PUT.', sol: `${fmt(1000 / ms)} × ${n} = ${fmt(1000 / ms * n)} per second, × 2.592 million = ${fmt(1000 / ms * n * 2.592, 2)} million PUTs, × 5 = <b>${fmt(a, 2)}</b> dollars.` };
});
D('c6-l6', 3, 'Where to seal', r => {
  const base = r.i(20, 80) * 100, L = [0, r.i(0, 6), r.i(0, 6), r.i(0, 6)].map(x => base + x * 100); if (new Set(L).size < 3) return null; const all = r.sh(L), miss = r.i(0, 3), seen = all.filter((_, i) => i !== miss), a = Math.min(...seen);
  return { q: `An extent has four copies, and every record is confirmed only when all four have it. Confirmed so far: up to byte ${fmt(base)}. Then an append fails. The manager reaches three copies, with lengths ${seen.map(x => fmt(x)).join(', ')}. At which length does it seal the extent?`, a, l: 'byte', hint: 'After sealing, all copies must be the same.', sol: `The smallest answer: <b>${fmt(a)}</b>. It cannot be below ${fmt(base)}, because every copy has all confirmed records.`, miss: [[Math.max(...seen), 'The shortest reachable copy does not have these bytes.']].filter(m => m[0] !== a) };
});
/* Unit 7 */
D('c7-l2', 2, 'Rebuild with XOR', r => {
  const x = [1, 2, 3].map(() => r.i(1, 15)), P = x[0] ^ x[1] ^ x[2], i = r.i(0, 2), b = n => n.toString(2).padStart(4, '0'), rest = x.filter((_, j) => j !== i);
  return { q: `Three data values of 4 bits and their XOR parity. Known: ${b(rest[0])} (${rest[0]}), ${b(rest[1])} (${rest[1]}), parity ${b(P)} (${P}). Which decimal number was lost?`, a: x[i], l: 'value', hint: 'Column by column: the number of ones must be even.', sol: `${b(rest[0])} ⊕ ${b(rest[1])} ⊕ ${b(P)} = ${b(x[i])} = <b>${x[i]}</b>.` };
});
D('c7-l3', 3, 'A line modulo 11', r => {
  const m = z => ((z % 11) + 11) % 11, a = r.i(0, 10), b = r.i(0, 10); if (a === b) return null; const p3 = m(2 * b - a), p4 = m(3 * b - 2 * a);
  return { q: `Everything modulo 11. Points 1 and 2 of a line are lost. Point 3 has the value ${p3}, point 4 the value ${p4}. What were points 1 and 2?`, a: [a, b], l: ['point 1', 'point 2'], hint: 'Slope = point 4 − point 3. Then go back step by step.', sol: `Slope ${p4} − ${p3} = ${p4 - p3}, modulo 11: ${m(p4 - p3)}. Point 2: ${p3} − ${m(p4 - p3)} = ${m(b)} (mod 11). Point 1: ${b} − ${m(p4 - p3)} = ${m(a)} (mod 11).` };
});
D('c7-l4', 2, 'Raw space', r => {
  const pb = r.i(2, 80), [k, m] = r.pick([[4, 2], [6, 3], [8, 2], [8, 4], [10, 4], [10, 5], [12, 3], [16, 4]]), a = K.round(pb * (k + m) / k, 2);
  return { q: `${pb} PB of user data are stored with a code of ${k} + ${m}. How many PB of raw disk space are needed? (2 decimal places)`, a, l: 'PB', hint: `Factor (${k} + ${m}) / ${k}.`, sol: `${pb} × ${k + m} / ${k} = <b>${fmt(a, 2)}</b> PB. Three copies would need ${3 * pb} PB.`, miss: [[K.round(pb * m / k, 2), 'That is only the parity.']] };
});
D('c7-l7', 2, 'Speed of a scrubber', r => {
  const tb = r.pick([8, 10, 12, 16, 18, 20, 24]), d = r.pick([5, 7, 10, 14, 20, 30]), a = K.round(tb * 1e6 / (d * 86400), 2);
  return { q: `A disk holds ${tb} TB of data. Everything shall be read once in ${d} days. How many MB per second is that? (1 day = 86,400 s, 2 decimal places)`, a, l: 'MB/s', hint: 'MB divided by seconds.', sol: `${fmt(tb * 1e6)} MB / ${fmt(d * 86400)} s = <b>${fmt(a, 2)}</b> MB/s.` };
});
}
