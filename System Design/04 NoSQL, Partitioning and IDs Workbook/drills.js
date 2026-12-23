{
const { fmt } = K, gcd = (a, b) => (b ? gcd(b, a % b) : a);

/* Unit 1 */
D('c1-l1', 1, 'How many shards?', r => {
  const w = r.i(12, 90) * 1000, c = r.pick([2000, 3000, 4000, 5000, 6000]), u = r.pick([50, 60, 80]), room = c * u / 100, a = Math.ceil(w / room);
  if (Math.abs(w / room - Math.round(w / room)) < 1e-9 && r.i(0, 3)) return null;
  return { q: `The peak is ${fmt(w)} writes per second. One shard can do ${fmt(c)}, and you want to use at most ${u}% of it. How many shards do you need?`, a, l: 'shards', hint: 'First find the usable writes per shard. Round up at the end.', sol: `Usable: ${fmt(c)} × ${u}% = ${fmt(room)} per shard. ${fmt(w)} / ${fmt(room)} = ${fmt(w / room, 2)}, rounded up: <b>${a}</b>.`, miss: [[Math.ceil(w / c), 'You used the full capacity and forgot the reserve.'], [Math.floor(w / room), 'Round up. With fewer shards the limit is passed.']] };
});
D('c1-l5', 2, 'Rows for a deep page', r => {
  const n = r.i(4, 40), k = r.pick([10, 20, 25, 50]), p = r.i(2, 12);
  return { q: `A list is sorted by date and spread over ${n} shards. You want page ${p} with ${k} rows per page, using an offset. How many rows must all shards send together, so that the merged page is surely right?`, a: n * p * k, l: 'rows', hint: 'All rows of the first pages could lie on a single shard.', sol: `Each shard must send its first ${p} × ${k} = ${p * k} rows. ${n} shards: <b>${fmt(n * p * k)}</b> rows for a page of ${k}.`, miss: [[n * k, 'That is enough for the first page only.'], [p * k, 'That is one shard. All shards must send this many.']] };
});
D('c1-l7', 3, 'The slowest of N shards', r => {
  const n = r.pick([5, 10, 20, 30, 40, 50, 80]), p = r.pick([0.5, 1, 2, 5]), a = K.round(100 * (1 - (1 - p / 100) ** n), 1);
  return { q: `A request asks ${n} shards at the same time. Each one is slow in ${p}% of all cases, independently. What percentage of requests meets at least one slow shard? One decimal place.`, a, l: 'percent', hint: 'Start with the chance that all of them are fast.', sol: `All fast: $${K.round(1 - p / 100, 3)}^{${n}} = ${fmt((1 - p / 100) ** n, 4)}$. At least one slow: <b>${fmt(a, 1)}%</b>.`, miss: [[n * p, 'Adding counts requests with two slow shards twice. It is only an upper limit.'], [K.round(100 * (1 - p / 100) ** n, 1), 'That is the share in which all shards are fast.']] };
});
/* Unit 2 */
D('c2-l3', 2, 'A list that grows inside a record', r => {
  const n = r.pick([100, 200, 400, 500, 1000, 2000]), b = r.pick([100, 200, 250, 400, 500]), a = K.round(b * n * (n + 1) / 2 / 1e6, 2);
  return { q: `A record contains a list. Entries of ${b} bytes are added one at a time until there are ${fmt(n)}. The store writes the whole list again with every addition. How many MB are written in total? (Two decimal places, 1 MB = 1,000,000 bytes.)`, a, l: 'MB', hint: 'The sum 1 + 2 + … + n is n(n+1)/2.', sol: `${b} × ${fmt(n)} × ${fmt(n + 1)} / 2 = ${fmt(b * n * (n + 1) / 2)} bytes = <b>${fmt(a, 2)} MB</b>. The list itself is only ${fmt(n * b / 1e6, 2)} MB.`, miss: [[K.round(b * n / 1e6, 2), 'That is the final size. Each addition writes everything again.'], [K.round(b * n * n / 1e6, 2), 'You counted the final size for each addition. The list starts small, so it is about half of that.']] };
});
D('c2-l7', 2, 'Smallest overlapping quorum', r => {
  const n = r.pick([3, 5, 7, 9]), x = r.i(1, n), rd = r.i(0, 1), a = n - x + 1;
  return { q: `There are ${n} copies. ${rd ? 'Each write waits for ' + x : 'Each read asks ' + x}. How many copies must each ${rd ? 'read ask' : 'write wait for'} at least, so that a read surely meets the newest completed write?`, a, l: 'copies', hint: 'R + W must be larger than N.', sol: `R + W &gt; ${n}, so the other number must be larger than ${n - x}: <b>${a}</b>.`, miss: [[n - x, `${x} + ${n - x} = ${n} is not larger than ${n}. The two groups can miss each other exactly.`]] };
});
/* Unit 3 */
D('c3-l4', 3, 'Work of a local and a global index', r => {
  const n = r.pick([8, 16, 32, 64]), w = r.i(5, 60) * 100, s = r.i(2, 40) * 10, g = r.i(0, 1), loc = w + s * n, glo = 2 * w + s;
  return { q: `${n} shards, ${fmt(w)} new rows and ${fmt(s)} searches by phone number per second. Each new row adds one index entry. How many shard visits per second does a <b>${g ? 'global' : 'local'}</b> index cause in total?`, a: g ? glo : loc, l: 'visits per second', hint: g ? 'A write visits the row’s shard and the index shard. A search visits one.' : 'A write visits one shard. A search visits all of them.', sol: g ? `Writes: 2 × ${fmt(w)}. Searches: ${fmt(s)} × 1. Sum: <b>${fmt(glo)}</b>. The local one would need ${fmt(loc)}.` : `Writes: ${fmt(w)}. Searches: ${fmt(s)} × ${n} = ${fmt(s * n)}. Sum: <b>${fmt(loc)}</b>. The global one would need ${fmt(glo)}.`, miss: [[g ? loc : glo, 'That is the other kind of index.'], [w + s, 'Look again at who must be visited for each write and each search.']] };
});
D('c3-l5', 2, 'Pages on a moving list', r => {
  const k = r.pick([10, 20, 25, 30]), m = r.i(2, k - 1), del = r.i(0, 1);
  return { q: `A reader has seen page 1 (${k} rows, newest first) and will load page 2 by <b>offset</b>. Meanwhile ${m} of the rows on page 1 are deleted and ${del ? 'none arrive' : 'nothing else happens'}. How many rows will the reader never see?`, a: m, l: 'rows', hint: 'All later rows move up by this many places.', sol: `The rows that stood at the top of page 2 move up into page 1. The reader skips ${k} rows and jumps over <b>${m}</b> of them. With “rows after the last key I saw” none is lost.`, miss: [[0, 'The offset counts places, and the places have changed.'], [k, 'Only as many as were deleted.']] };
});
/* Unit 4 */
D('c4-l2', 1, 'Owner on a ring', r => {
  const p = []; while (p.length < 4) { const x = r.i(3, 96); if (p.every(y => Math.abs(x - y) > 7)) p.push(x); } p.sort((a, b) => a - b);
  const key = r.i(0, 3) ? r.i(0, 99) : r.i(p[3] + 1, 99), i = p.findIndex(x => x >= key), o = i < 0 ? 0 : i, N = ['A', 'B', 'C', 'D'];
  return { q: `Positions go from 0 to 99. Servers: ${p.map((x, j) => N[j] + ' at ' + x).join(', ')}. Who owns position ${key}?`, o: N.map((n, j) => [`Server ${n}`, j === o, j === o ? 'First server at or after the position.' : j === (o + 3) % 4 ? 'That is the server before the position. Keys go clockwise, to the next one.' : `Between ${key} and ${p[j]} there is another server, or you must wrap around.`]), hint: 'First server at or after the position. After the last one, wrap around.', sol: i < 0 ? `No server between ${key} and 99, so wrap around to the first one: <b>${N[0]}</b> at ${p[0]}.` : `The first server at or after ${key} is <b>${N[o]}</b> at ${p[o]}.` };
});
D('c4-l2', 2, 'What a new server takes', r => {
  const a = r.i(5, 35), b = r.i(a + 15, 65), c = r.i(b + 12, 94), x = r.i(a + 3, c - 2); if (Math.abs(x - b) < 3) return null;
  const lo = x > b ? b : a, hi = x > b ? c : b;
  return { q: `Positions go from 0 to 99. Servers stand at ${a}, ${b} and ${c}. A new server joins at ${x}. How many positions does it take over?`, a: x - lo, l: 'positions', hint: 'From the server before it (not included) up to its own place (included).', sol: `The server before it stands at ${lo}. It takes ${lo + 1} to ${x}, which is <b>${x - lo}</b> positions. All of them come from the server at ${hi}.`, miss: [[hi - x, 'That part stays with the old owner.'], [hi - lo, 'That is the whole arc. The new server cuts it in two.'], [x - lo - 1, 'Its own position belongs to it as well.']] };
});
D('c4-l3', 2, 'Load after a failure', r => {
  const n = r.i(3, 12), u = r.i(30, 75), a = K.round(u * n / (n - 1), 1);
  return { q: `${n} equal servers with many virtual nodes each run at ${u}% of their capacity. One fails. At what percentage does each survivor run? One decimal place.`, a, l: 'percent', hint: 'The total work stays the same.', sol: `Total: ${n} × ${u} = ${n * u}. Shared by ${n - 1}: <b>${fmt(a, 1)}%</b>${a > 100 ? '. More than 100%: the group cannot survive one failure.' : '.'}`, miss: [[2 * u, 'That would be one neighbour taking everything, as with one point per server.'], [u, 'The work of the lost server must go somewhere.']] };
});
D('c4-l6', 3, 'Modulo from N to M', r => {
  const n = r.i(3, 16), m = r.pick([n + 1, n + 2, n + 3, 2 * n, n % 2 ? n + 1 : 1.5 * n]), L = n * m / gcd(n, m), a = K.round(100 * (1 - n / L), 1);
  return { q: `Keys are placed by <code>hash mod N</code>. You go from ${n} to ${m} servers. What percentage of the keys move? One decimal place.`, a, l: 'percent', hint: 'The share that stays is N divided by the least common multiple of N and M.', sol: `lcm(${n}, ${m}) = ${L}. Stay: ${n}/${L} = ${fmt(100 * n / L, 1)}%. Move: <b>${fmt(a, 1)}%</b>. The least possible would be ${fmt(100 * (1 - n / m), 1)}%.`, miss: [[K.round(100 * n / L, 1), 'That is the share that stays.'], [K.round(100 * (1 - n / m), 1), 'That is the least possible move, as with consistent hashing.']] };
});
D('c4-l8', 3, 'Limit with bounded loads', r => {
  const n = r.i(4, 20), m = r.i(50, 600), c = r.pick([1.1, 1.2, 1.25, 1.5, 2]), a = Math.ceil(c * m / n - 1e-9);
  return { q: `${n} servers, factor c = ${c}. With the new one, ${m} requests are in progress. How many may one server hold at most?`, a, l: 'requests', hint: 'Average, times c, rounded up.', sol: `Average: ${m}/${n} = ${fmt(m / n, 2)}. Times ${c}: ${fmt(c * m / n, 2)}. Rounded up: <b>${a}</b>.`, miss: [[Math.ceil(m / n), 'That is the average without the factor c.'], [Math.floor(c * m / n - 1e-9), 'Round up, otherwise there may be no room for the last request.']] };
});
/* Unit 5 */
D('c5-l1', 1, 'The busiest shard', r => {
  const t = r.pick([20, 40, 50, 80, 100, 200]) * 1000, p = r.pick([5, 10, 15, 20, 25, 30]), n = r.pick([10, 20, 25, 40, 50]), hot = t * p / 100, rest = (t - hot) / n;
  return { q: `${fmt(t)} requests per second reach ${n} shards. One key gets ${p}% of them, and the rest is spread evenly. How many requests per second does the busiest shard get?`, a: hot + rest, l: 'requests per second', hint: 'The hot key plus a normal share of the rest.', sol: `Hot key: ${fmt(hot)}. Rest: ${fmt(t - hot)} / ${n} = ${fmt(rest)}. Together <b>${fmt(hot + rest)}</b>, against ${fmt(t / n)} on average.`, miss: [[t / n, 'That is the average.'], [hot, 'The shard also has its share of the other keys.'], [hot + t / n, 'The rest is smaller than the total: take the hot key out first.']] };
});
D('c5-l3', 2, 'How many parts?', r => {
  const w = r.i(8, 90) * 1000, c = r.pick([1000, 2000, 3000, 4000]), q = r.pick([10, 20, 50, 100]), k = Math.ceil(w / c);
  return { q: `One key gets ${fmt(w)} writes per second. A shard may spend ${fmt(c)} on it. You choose the smallest number of parts. The total is read ${q} times per second by asking all parts. How many small reads per second is that?`, a: k * q, l: 'reads per second', hint: 'First the number of parts, rounded up.', sol: `${fmt(w)} / ${fmt(c)} = ${fmt(w / c, 2)}, so ${k} parts. ${k} × ${q} = <b>${fmt(k * q)}</b> small reads per second.`, miss: [[k, 'That is the number of parts. Each read of the total asks all of them.'], [q, 'Each read of the total must ask every part.']] };
});
D('c5-l5', 2, 'Boxes that must move', r => {
  const L = r.pick([240, 360, 480, 720, 960]), ds = Array.from({ length: L }, (_, i) => i + 1).filter(d => L % d === 0 && d >= 8 && d <= 120), i = r.i(0, ds.length - 2), n = ds[i], m = ds[Math.min(ds.length - 1, i + r.i(1, 2))];
  return { q: `${L} logical shards lie evenly on ${n} machines. You grow to ${m} machines, again evenly. How many logical shards must move at least?`, a: (m - n) * L / m, l: 'logical shards', hint: 'How many does each new machine need?', sol: `Each machine ends with ${L}/${m} = ${L / m}. The ${m - n} new ones need ${m - n} × ${L / m} = <b>${(m - n) * L / m}</b>. All others stay.`, miss: [[L * (1 - n / (n * m / gcd(n, m))), 'That is what “hash mod number of machines” would move.'], [L, 'Most of them can stay where they are.']] };
});
D('c5-l8', 3, 'Ceiling of a hot key', r => {
  const c = r.pick([1000, 2000, 3000, 5000, 10000]), p = r.pick([0.5, 1, 2, 4, 5, 10]), k = r.pick([1, 1, 2, 4, 8]);
  return { q: `One shard can do ${fmt(c)} requests per second. The hottest key gets ${p}% of all requests${k > 1 ? ' and is split into ' + k + ' equal parts on different shards' : ' and cannot be split'}. What is the highest possible total per second, with any number of shards?`, a: c * k / (p / 100), l: 'requests per second', hint: 'Capacity of one shard divided by the largest share that must stay on one shard.', sol: `Largest share on one shard: ${p}%${k > 1 ? ' / ' + k + ' = ' + fmt(p / k, 3) + '%' : ''}. ${fmt(c)} / ${fmt(p / k / 100, 5)} = <b>${fmt(c * k * 100 / p)}</b>.`, miss: [[c * p / 100, 'Divide by the share, do not multiply.'], k > 1 ? [c * 100 / p, 'That is the ceiling without the split.'] : [c, 'That is the limit of the hot key alone. All other requests go to other shards.']] };
});
D('c5-l9', 3, 'When has the copy caught up?', r => {
  const c = r.pick([50, 80, 100, 150, 200, 250]), w = r.pick([5, 10, 20, 25, 40, 50]), s = r.pick([90, 180, 270, 360, 540, 720, 900]); if (w >= c) return null; const t = s * 1000 / (c - w) / 60; if (Math.abs(t - Math.round(t)) > 1e-9) return null;
  return { q: `${s} GB must be copied at ${c} MB/s, while users write ${w} MB/s of changes. After how many <b>minutes</b> has the new side caught up? (1 GB = 1,000 MB)`, a: t, l: 'minutes', hint: 'S / (C − W), then divide by 60.', sol: `${fmt(s * 1000)} / (${c} − ${w}) = ${fmt(s * 1000 / (c - w))} s = <b>${fmt(t)}</b> minutes.`, miss: [[K.round(s * 1000 / c / 60, 2), 'That is the copy alone. Changes arrive during it.'], [K.round(s * 1000 / (c + w) / 60, 2), 'The changes work against you: subtract.']] };
});
/* Unit 6 */
D('c6-l2', 1, 'Calls for blocks', r => {
  const b = r.pick([1000, 2000, 5000, 10000, 20000]), c = r.i(2, 60), n = r.i(5, 40);
  return { q: `${n} servers together create ${fmt(b * c)} IDs per second and take blocks of ${fmt(b)} from a central counter. How many calls per second does the counter get?`, a: c, l: 'calls per second', hint: 'The number of servers does not matter.', sol: `${fmt(b * c)} / ${fmt(b)} = <b>${c}</b>. If each ID needed a call, it would be ${fmt(b * c)}.`, miss: [[c * n, 'The rate is already the total of all servers.'], [K.round(c / n, 2), 'That is per server.']] };
});
D('c6-l3', 2, 'Birthday estimate', r => {
  const N = r.pick([1e5, 1e6, 1e7, 1e8]), n = r.i(2, 30) * Math.sqrt(N / 1e4) * (r.i(0, 1) ? 1 : 2); if (n !== Math.round(n)) return null; const a = K.round(100 * (1 - Math.exp(-n * n / 2 / N)), 1); if (a < 0.5 || a > 97) return null;
  return { q: `${fmt(n)} random codes are drawn from ${fmt(N)} possible ones. Estimate the chance of at least one collision with $1 - e^{-n^2/(2N)}$, in percent, with one decimal place.`, a, l: 'percent', hint: 'Calculate n²/(2N) first.', sol: `n²/(2N) = ${fmt(n * n)} / ${fmt(2 * N)} = ${fmt(n * n / 2 / N, 4)}. $1 - e^{-${K.round(n * n / 2 / N, 4)}}$ = <b>${fmt(a, 1)}%</b>.`, miss: [[K.round(100 * n / N, 1), 'That is the chance that the next code hits a used one. Here any pair counts.'], [K.round(100 * (1 - Math.exp(-n * n / N)), 1), 'You forgot the 2: each pair counts once.']] };
});
D('c6-l4', 2, 'Take an ID apart', r => {
  const wb = r.pick([3, 4, 5]), sb = r.pick([3, 4, 5, 6]), w = r.i(1, 2 ** wb - 1), s = r.i(0, 2 ** sb - 1), t = r.i(5, 120), id = t * 2 ** (wb + sb) + w * 2 ** sb + s;
  return { q: `A small ID has, from the left: time, ${wb} worker bits, ${sb} sequence bits. The ID is ${fmt(id)}. Give time, worker and sequence.`, a: [t, w, s], l: ['time', 'worker', 'sequence'], hint: `Divide by 2^${wb + sb} = ${2 ** (wb + sb)}. The whole part is the time.`, sol: `${fmt(id)} = ${t} × ${2 ** (wb + sb)} + ${w * 2 ** sb + s}. The rest: ${w * 2 ** sb + s} = ${w} × ${2 ** sb} + ${s}. So time <b>${t}</b>, worker <b>${w}</b>, sequence <b>${s}</b>.`, miss: [[[t, s, w], 'Worker and sequence are exchanged. The sequence is on the far right.']] };
});
D('c6-l8', 2, 'Draws until a free code', r => {
  const f = r.pick([10, 20, 25, 40, 50, 60, 75, 80, 90, 95]), a = K.round(1 / (1 - f / 100), 2);
  return { q: `${f}% of all codes of one length are already used. How many random draws do you need on average to find a free one? Two decimal places.`, a, l: 'draws', hint: 'Each draw succeeds with chance 1 − f.', sol: `1 / (1 − ${f / 100}) = <b>${fmt(a, 2)}</b>.`, miss: [[K.round(100 / f, 2), 'You divided by the share that is used. A draw succeeds with the share that is free.']] };
});
D('c6-l9', 2, 'Count a stranger’s sales', r => {
  const k = r.pick([2, 4, 5, 8, 10, 20]), m = r.i(8, 90) * 20, a = K.round(m * (1 + 1 / k) - 1, 2);
  return { q: `Numbers start at 1 each month. You saw ${k} random invoices, and the largest number was ${fmt(m)}. Estimate the number of invoices in this month.`, a, l: 'invoices', hint: 'm (1 + 1/k) − 1', sol: `${fmt(m)} × (1 + 1/${k}) − 1 = <b>${fmt(a)}</b>.`, miss: [[m, 'It would be luck to have seen exactly the last one. Add the average gap.'], [2 * m, 'Doubling the largest is right only if you have seen a single one.']] };
});
/* Unit 7 */
D('c7-l1', 2, 'What a filter lets through', r => {
  const t = r.pick([10, 20, 40, 50, 80, 100]) * 1000, miss = r.pick([50, 60, 75, 80, 90, 95]), p = r.pick([1, 2, 5]), ex = t * (100 - miss) / 100, wr = t * miss / 100 * p / 100;
  return { q: `${fmt(t)} questions per second, and ${miss}% of them are for keys that do not exist. A Bloom filter with an error rate of ${p}% stands in front. How many questions per second reach the store?`, a: ex + wr, l: 'questions per second', hint: 'Existing keys always pass.', sol: `Existing: ${fmt(ex)}. Missing: ${fmt(t - ex)} × ${p}% = ${fmt(wr)}. Together <b>${fmt(ex + wr)}</b> instead of ${fmt(t)}.`, miss: [[wr, 'The existing keys must also be read.'], [ex, 'Some missing keys pass by mistake.'], [ex + t * p / 100, 'The error rate applies only to missing keys.']] };
});
D('c7-l3', 2, 'Average of two averages', r => {
  const n = r.pick([10, 20, 50, 100]), m = r.pick([200, 300, 400, 500, 900]), a = r.i(10, 50) * 10, b = r.i(1, 9) * 10, t = K.round((n * a + m * b) / (n + m), 2);
  return { q: `Hour 1: ${n} requests, ${a} ms on average. Hour 2: ${m} requests, ${b} ms on average. What is the true average of both hours in ms? Two decimal places.`, a: t, l: 'ms', hint: 'Total time divided by total number.', sol: `(${n} × ${a} + ${m} × ${b}) / ${n + m} = ${fmt(n * a + m * b)} / ${n + m} = <b>${fmt(t, 2)} ms</b>. So store sum and count, and never only the average.`, miss: [[(a + b) / 2, 'That is the average of the averages. The busy hour must count more.'], [K.round((m * a + n * b) / (n + m), 2), 'The weights are exchanged.']] };
});
}
