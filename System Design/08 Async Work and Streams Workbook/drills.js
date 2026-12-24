{
const { fmt } = K, two = x => String(x).padStart(2, '0');
/* ===== Unit 1 ===== */
D('c1-l1', 1, 'What stays in the request?', r => {
  const s = r.pick([20, 30, 40, 50]), p = r.pick([400, 700, 900, 1500]), m = r.pick([150, 250, 350, 550]);
  return { q: `A request saves an order (${s} ms), makes a preview picture (${p} ms) and sends a mail (${m} ms), one after the other. Now only the saving stays, plus one insert of 2 ms that stores both jobs. By how many ms does the answer get faster?`, a: p + m - 2, l: 'ms', hint: 'Two parts go out, one small part comes in.', sol: `Before: ${s + p + m} ms. After: ${s + 2} ms. Gain: <b>${p + m - 2} ms</b>.`, miss: [[p + m, 'The insert of the jobs costs 2 ms.']] };
});
D('c1-l5', 2, 'How many messages fall into the gap?', r => {
  const c = r.pick([20, 50, 100, 200]), g = r.pick([2, 4, 5, 10]), k = r.pick([100, 200, 300, 500]), a = c * g / 1000 * k;
  if (a !== Math.round(a)) return null;
  return { q: `Without an outbox: one process commits ${c} orders per second, and sends each message ${g} ms after its commit. The process is killed ${k} times per week at random moments. How many messages are lost per week on average?`, a, l: 'messages', hint: 'How many orders are between commit and message at a random moment?', sol: `At any moment, ${c} × ${g / 1000} s = ${c * g / 1000} orders are in the gap. × ${k} kills = <b>${fmt(a)}</b>.` };
});
D('c1-l6', 3, 'The relay catches up', r => {
  const n = r.pick([100, 200, 500]), ms = r.pick([20, 25, 40, 50]), cap = n * 1000 / ms, arr = r.pick([500, 800, 1000, 1500]), t = r.pick([60, 100, 120, 200, 300]);
  if (cap <= arr) return null;
  return { q: `A relay sends ${n} rows per round, and a round takes ${ms} ms, one round after the other. ${fmt((cap - arr) * t)} rows have piled up, and ${fmt(arr)} new ones arrive every second. After how many seconds is the pile gone?`, a: t, l: 's', hint: 'Speed of the relay minus the new rows.', sol: `Speed: ${n} / ${ms / 1000} s = ${fmt(cap)} per second. Left for the pile: ${fmt(cap - arr)}. Time: <b>${t} s</b>.`, miss: [[K.round((cap - arr) * t / cap, 2), 'You have forgotten the new rows.']] };
});
D('c1-l7', 2, 'How large is the inbox?', r => {
  const d = r.pick([7, 10, 14, 18, 20]), m = r.pick([1, 2, 5, 10]), b = r.pick([40, 50, 100]);
  return { q: `An inbox must remember the ID of each message for ${d} days. ${m} million messages arrive per day, and one stored ID costs ${b} bytes. How many MB (10⁶ bytes) is the inbox?`, a: d * m * b, l: 'MB', hint: 'Days × messages per day × bytes.', sol: `${d} × ${m} million × ${b} bytes = <b>${fmt(d * m * b)} MB</b>.` };
});
/* ===== Unit 2 ===== */
D('c2-l1', 1, 'When does the job come back?', r => {
  const v = r.pick([60, 90, 120, 300, 600]), d = r.i(5, v - 10);
  return { q: `A job is hidden for ${v} s when a worker takes it. The worker dies ${d} s later, without having extended the time. How many seconds after the death can another worker take the job at the earliest?`, a: v - d, l: 's', hint: 'The hidden time began when the job was taken.', sol: `${v} − ${d} = <b>${v - d} s</b>. Nobody notices the death itself. Only the time runs out.` };
});
D('c2-l3', 2, 'What do hopeless jobs cost?', r => {
  const n = r.pick([2000, 5000, 10000, 20000]), p = r.pick([1, 2, 5]), t = r.pick([6, 9, 18, 36]), k = r.pick([3, 4, 5]), a = n * p / 100 * t * k / 3600;
  if (Math.abs(a * 100 - Math.round(a * 100)) > 1e-9) return null;
  return { q: `${fmt(n)} jobs per hour. ${p}% of them are hopeless and fail after ${t} s of work in each of ${k} tries. How many workers are busy with hopeless jobs on average? (Decimal number, exact.)`, a: K.round(a, 2), l: 'workers', hint: 'Seconds of work per hour, divided by 3,600.', sol: `${fmt(n * p / 100)} jobs × ${k} × ${t} s = ${fmt(n * p / 100 * k * t)} s per hour = <b>${K.round(a, 2)}</b> workers.` };
});
D('c2-l7', 2, 'Who finds the new job first?', r => {
  const w = r.pick([5, 10, 20, 25, 50]), s = r.pick([1, 2, 5, 10]);
  return { q: `${w} idle workers ask the table, each once every ${s} s, evenly spread over the time. How many ms does a new job wait on average until somebody asks?`, a: s * 1000 / w / 2, l: 'ms', hint: 'What is the distance between two questions? On average, the job arrives in the middle.', sol: `A question every ${s * 1000 / w} ms, so on average half of it: <b>${s * 500 / w} ms</b>.`, miss: [[s * 1000 / w, 'That is the longest wait.'], [s * 500, 'That would be one worker alone.']] };
});
D('c2-l9', 3, 'Groups set the limit', r => {
  const w = r.pick([20, 40, 60, 100]), g = r.pick([5, 8, 10, 15, 30, 80]), t = r.pick([0.2, 0.5, 2, 4]);
  return { q: `${w} workers, ${t} s per job. The jobs of one customer must run one after the other. ${g} customers have waiting jobs. How many jobs per second are possible at most?`, a: K.round(Math.min(w, g) / t, 2), l: 'per second', hint: 'How many jobs can run at the same moment?', sol: `At most min(${w}, ${g}) = ${Math.min(w, g)} at the same time. ${Math.min(w, g)} / ${t} = <b>${K.round(Math.min(w, g) / t, 2)}</b> per second.` };
});
/* ===== Unit 3 ===== */
D('c3-l1', 1, 'From depth to time', r => {
  const v = r.pick([5, 10, 20, 40, 50]), m = r.pick([2, 3, 5, 8, 12, 15]);
  return { q: `${fmt(v * m * 60)} jobs are waiting, first in, first out. The workers finish ${v} per second in all. How many minutes will a job that arrives now wait until a worker takes it?`, a: m, l: 'min', hint: 'Depth divided by speed.', sol: `${fmt(v * m * 60)} / ${v} = ${m * 60} s = <b>${m} min</b>.`, miss: [[m * 60, 'These are seconds.']] };
});
D('c3-l3', 2, 'After the outage', r => {
  const a = r.pick([40, 60, 90, 120, 200]), k = r.pick([1.25, 1.5, 2, 3]), t = r.pick([10, 20, 30, 40, 60]), c = a * k, x = a * t / (c - a);
  if (c !== Math.round(c) || x !== Math.round(x)) return null;
  return { q: `${a} jobs arrive per second, all day long. The service can do ${c} per second. It stands still for ${t} minutes. How many minutes after the restart is the line empty?`, a: x, l: 'min', hint: 'The pile, divided by (capacity − arrivals).', sol: `The pile holds ${t} minutes of arrivals. It shrinks by ${c - a} per second. ${a} × ${t} / ${c - a} = <b>${x} min</b>.`, miss: [[K.round(a * t / c, 2), 'New jobs keep arriving while you clean up.']] };
});
D('c3-l4', 3, 'The bend in the curve', r => {
  const b = r.pick([50, 60, 75, 80, 90, 95]), s = r.pick([1, 2, 4, 5]), a = K.round(b / 100 / (1 - b / 100) * s, 2);
  return { q: `One worker, busy ${b}% of the time. Jobs take ${s} s on average, with random lengths (C² = 1), and arrive at random. How many seconds does a job wait on average before it begins? Two decimals at most.`, a, l: 's', hint: 'load / (1 − load) × average length', sol: `${b / 100} / ${K.round(1 - b / 100, 2)} × ${s} = <b>${a} s</b>.` };
});
D('c3-l5', 3, 'Tries multiply', r => {
  const x = r.i(2, 5), y = r.i(2, 4), z = r.i(2, 6);
  return { q: `The partner is down. The HTTP library makes ${x} attempts per call. The job code calls the library up to ${y} times. The queue delivers the job up to ${z} times. How many calls does the partner get for one job at most?`, a: x * y * z, l: 'calls', hint: 'Each level repeats everything below it.', sol: `${x} × ${y} × ${z} = <b>${x * y * z}</b>. Repeat on one level only.`, miss: [[x + y + z, 'They multiply, they do not add up.']] };
});
D('c3-l6', 3, 'How many workers now?', r => {
  const v = r.pick([4, 5, 8, 10]), arr = r.pick([40, 80, 100, 200]), min = r.pick([5, 10, 15]), extra = r.pick([20, 40, 60, 100, 120]), a = Math.ceil((arr + extra) / v);
  return { q: `${arr} jobs arrive per second, and ${fmt(extra * min * 60)} are waiting. The pile should be gone in ${min} minutes. One worker does ${v} jobs per second. How many workers do you need at least?`, a, l: 'workers', hint: 'Arrivals plus the pile spread over the time.', sol: `${arr} + ${fmt(extra * min * 60)} / ${min * 60} = ${arr + extra} per second. ${arr + extra} / ${v} = ${K.round((arr + extra) / v, 2)}, so <b>${a}</b>.` };
});
/* ===== Unit 4 ===== */
D('c4-l3', 1, 'Who has nothing to do?', r => {
  const p = r.pick([6, 8, 12, 16, 24]), g1 = r.i(2, p + 8), g2 = r.i(1, p);
  return { q: `A topic has ${p} partitions. Group A has ${g1} members, group B has ${g2}. How many members of both groups together have no partition?`, a: Math.max(0, g1 - p), l: 'members', hint: 'Each group shares all partitions among its own members.', sol: `Group A: ${g1} members for ${p} partitions, ${Math.max(0, g1 - p)} without work. Group B: ${g2} members, all have work. Together <b>${Math.max(0, g1 - p)}</b>.` };
});
D('c4-l3', 2, 'Where may the bookmark stand?', r => {
  const s = r.i(20, 900), done = [0, 1, 2, 3, 4, 5, 6, 7].filter(() => r.i(0, 9) < 7), miss = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !done.includes(i));
  if (miss.length < 2 || miss.length > 5 || miss[0] === 0) return null;
  return { q: `Entries ${s} to ${s + 7} are being worked on by several threads. Finished are: ${done.map(i => s + i).join(', ')}. Which entry should be read first after a restart, so that nothing is lost and as little as possible is repeated?`, a: s + miss[0], l: 'offset', hint: 'Everything before the bookmark must be finished.', sol: `The first unfinished entry is <b>${s + miss[0]}</b>. Finished ones behind it are done once more.`, miss: [[s + Math.max(...done) + 1, 'Then the unfinished ones before it are never done.']] };
});
D('c4-l9', 2, 'How much disk does a log need?', r => {
  const v = r.pick([1000, 2000, 5000, 10000]), b = r.pick([200, 500, 1000]), d = r.pick([1, 5, 7, 10]), c = r.pick([2, 3]), a = K.round(v * b * 86400 * d * c / 1e9, 2);
  return { q: `${fmt(v)} entries per second, ${b} bytes each, kept for ${d} ${d === 1 ? 'day' : 'days'}, ${c} copies in all, no compression. How many GB (10⁹ bytes) of disk? Two decimals at most.`, a, l: 'GB', hint: 'Bytes per second × 86,400 s × days × copies.', sol: `${fmt(v * b / 1e6)} MB/s × 86,400 × ${d} × ${c} = <b>${fmt(a)} GB</b>.`, miss: [[K.round(a / c, 2), 'Count all copies.']] };
});
D('c4-l6', 3, 'The hot key', r => {
  const p = r.pick([10, 20, 40, 50]), h = r.pick([10, 20, 25, 40]), v = r.pick([10, 20, 50, 100]), one = K.round((h / 100 + (1 - h / 100) / p) * v, 2);
  return { q: `${v},000 entries per second, ${p} partitions. One key brings ${h}% of all entries. The others are spread evenly over all partitions. How many <b>thousand</b> entries per second does the busiest partition get? Two decimals at most.`, a: one, l: 'thousand', hint: 'All of the hot key, plus a fair share of the rest.', sol: `Hot key: ${K.round(h / 100 * v, 2)}. Share of the rest: ${K.round((1 - h / 100) * v, 2)} / ${p} = ${K.round((1 - h / 100) * v / p, 3)}. Together <b>${one}</b>.`, miss: [[v / p, 'That is the average partition.']] };
});
/* ===== Unit 5 ===== */
D('c5-l2', 1, 'Which window?', r => {
  const L = r.pick([5, 10, 15, 20]), h = r.i(8, 17), m = r.i(0, 59), edge = r.i(0, 3) === 0, M = edge ? Math.floor(m / L) * L : m, s = edge ? 0 : r.i(0, 59);
  return { q: `Windows of ${L} minutes start at each full hour. An event happened at ${h}:${two(M)}:${two(s)}. In which minute of the hour does its window <b>begin</b>?`, a: Math.floor(M / L) * L, l: 'minute', hint: 'A window contains its beginning and not its end.', sol: `The window is ${h}:${two(Math.floor(M / L) * L)} ≤ t &lt; ${Math.floor(M / L) * L + L === 60 ? h + 1 + ':00' : h + ':' + two(Math.floor(M / L) * L + L)}, so <b>${Math.floor(M / L) * L}</b>.` };
});
D('c5-l3', 3, 'Which event closes the window?', r => {
  const p = r.pick([30, 60, 90, 120]), t = [r.i(-50, 40), r.i(0, 80), r.i(20, 120), r.i(60, 170), r.i(150, 260)], i = t.findIndex(x => x >= p), T = x => { const z = 36300 + x; return Math.floor(z / 3600) + ':' + two(Math.floor(z % 3600 / 60)) + ':' + two(z % 60); };
  if (i < 1 || new Set(t).size < 5) return null;
  return { q: `A window ends at 10:05:00. The patience is ${p} s: watermark = newest event time − ${p} s. Five events arrive in this order: ${t.map(T).join(', ')}. Which of them (1 to 5) closes the window?`, a: i + 1, l: 'number', hint: 'The watermark must reach 10:05:00.', sol: `An event time of at least ${T(p)} is needed. The first one is number <b>${i + 1}</b> (${T(t[i])}).` };
});
D('c5-l5', 2, 'How much must it remember?', r => {
  const k = r.pick([1, 2, 5, 10, 20]), b = r.pick([50, 100, 200, 500]), d = r.pick([7, 10, 30, 60]), a = k * b * d / 1000;
  return { q: `Each day, ${k} million new keys appear, and each is used only on that day. The program keeps ${b} bytes per key for ${d} days after the last use. How many GB (10⁹ bytes) of state does it have in the long run?`, a, l: 'GB', hint: 'Keys that are alive × bytes.', sol: `${k} million × ${d} days × ${b} bytes = <b>${fmt(a)} GB</b>.` };
});
D('c5-l10', 4, 'The common watermark', r => {
  const w = r.sh([r.i(20, 28), r.i(30, 38), r.i(40, 48), r.i(49, 57)]), m = Math.min(...w), s = [...w].sort((x, y) => x - y);
  return { q: `Four inputs have the watermarks ${w.map(x => '11:' + two(x)).join(', ')}. The slowest one is declared idle and no longer counts. By how many minutes does the common watermark move forward?`, a: s[1] - s[0], l: 'min', hint: 'The common watermark is the smallest one.', sol: `Before: 11:${two(m)}. After: 11:${two(s[1])}. Gain <b>${s[1] - s[0]} min</b>.` };
});
/* ===== Unit 6 ===== */
D('c6-l3', 2, 'How late does it start?', r => {
  const p = r.pick([10, 20, 30, 60]), q = r.i(1, 12), c = r.pick([0, 5, 15, 25]);
  return { q: `The planner looks every ${p} s for runs that are due. The job then waits ${q} s in the queue, and the container needs ${c} s to start. How many seconds late does a run begin on average?`, a: p / 2 + q + c, l: 's', hint: 'On average, a run becomes due in the middle between two looks.', sol: `${p / 2} + ${q} + ${c} = <b>${p / 2 + q + c} s</b>.`, miss: [[p + q + c, 'That is the worst case.']] };
});
D('c6-l6', 2, 'Spread the crowd', r => {
  const n = r.pick([60000, 120000, 360000, 720000]), m = r.pick([5, 10, 20, 30, 60]), t = r.pick([3, 6, 9, 12]);
  return { q: `${fmt(n)} rules want to run at midnight. Each run takes ${t} s. You spread them evenly over ${m} minutes. How many workers are busy during this time?`, a: n / (m * 60) * t, l: 'workers', hint: 'Starts per second × seconds per run.', sol: `${fmt(n)} / ${m * 60} s = ${fmt(n / (m * 60))} per second. × ${t} s = <b>${fmt(n / (m * 60) * t)}</b>.` };
});
D('c6-l10', 3, 'Two walls', r => {
  const a1 = r.i(2, 9), b = r.i(5, 30), c = r.i(5, 30), d = r.i(5, 30), e = r.i(2, 9), w = r.i(1, 3), sum = a1 + b + c + d + e, ch = a1 + Math.max(b, c, d) + e, a = Math.max(ch, K.round(sum / w, 2));
  return { q: `Step A (${a1} min) comes first. Then B (${b}), C (${c}) and D (${d}) may run side by side. E (${e}) needs all three. You have ${w} ${w === 1 ? 'worker' : 'workers'}. Below which number of minutes can no plan come? (The larger of the two limits, two decimals at most.)`, a, l: 'min', hint: 'Longest chain, and sum divided by workers.', sol: `Chain: ${a1} + ${Math.max(b, c, d)} + ${e} = ${ch}. Sum / workers: ${sum} / ${w} = ${K.round(sum / w, 2)}. The larger one: <b>${a}</b>.` };
});
/* ===== Unit 7 ===== */
D('c7-l3', 2, 'How often does it ring?', r => {
  const hi = 80, lo = 70, v = Array.from({ length: 8 }, () => r.i(62, 92)); if (v.includes(80) || v.includes(70)) return null; let o = false, n = 0, naive = 0, prev = 0; v.forEach(x => { if (!o && x > hi) { o = true; n++; } else if (o && x < lo) o = false; if (x > hi && prev <= hi) naive++; prev = x; });
  if (n < 1 || naive === n) return null;
  return { q: `An alarm opens above ${hi} and closes below ${lo}. It is closed at first. Values: ${v.join(', ')}. How many times does it open?`, a: n, l: 'times', hint: 'Between 70 and 80 nothing changes.', sol: `Go through the values and write down the state: it opens <b>${n}</b> ${n === 1 ? 'time' : 'times'}. With one limit at 80 it would be ${naive}.`, miss: [[naive, 'So often the value rises above 80. But the alarm must close first, below 70.']] };
});
D('c7-l7', 3, 'On write or on read?', r => {
  const u = r.pick([1, 2, 5, 10]), f = r.pick([10, 20, 50, 100]), o = r.pick([2, 4, 5, 10]), e = r.pick([1, 2, 3]), a = 1000 * r.pick([2, 5, 10, 20]);
  if (e >= o) return null;
  return { q: `${u} million users follow ${f} authors each and open their page ${o} times a day. ${fmt(a)} authors write ${e} ${e === 1 ? 'post' : 'posts'} a day each, and the followers are spread evenly. How many <b>million</b> list entries per day does fan-out on write create?`, a: u * f * e, l: 'million', hint: 'Followers per author × posts. The number of authors cancels out.', sol: `All follow relations: ${u} × ${f} = ${u * f} million. Each brings ${e} ${e === 1 ? 'entry' : 'entries'} a day: <b>${fmt(u * f * e)} million</b>. (On read: ${fmt(u * f * o)} million reads.)`, miss: [[u * f * o, 'That is the work of fan-out on read.']] };
});
D('c7-l8', 2, 'Is one of them bad?', r => {
  const p = r.pick([0.1, 0.2, 0.5, 1, 2]), n = r.pick([50, 100, 200, 500, 1000]), a = K.round(100 * (1 - Math.pow(1 - p / 100, n)), 1);
  if (a > 99.5) return null;
  return { q: `${p}% of the addresses fail, independently. A packet has ${fmt(n)} addresses. What percentage of the packets has at least one failure? One decimal.`, a, l: '%', hint: '1 − (chance that all are good)', sol: `1 − ${K.round(1 - p / 100, 4)}<sup>${n}</sup> = <b>${a}%</b>.`, miss: [[K.round(100 - a, 1), 'That is the share without a failure.']] };
});
D('c7-l10', 4, 'How fast may you send?', r => {
  const n = r.pick([6, 12, 24, 30, 60]), p = r.pick([2, 5, 10]), c = r.pick([1000, 2000, 5000, 10000]), a = n * 1e6 * p / 100 / c / 60;
  if (Math.abs(a * 100 - Math.round(a * 100)) > 1e-9 || a < 1) return null;
  return { q: `${n} million people get a message, and ${p}% of them open your page at once. The page takes ${fmt(c)} visits per second. Over how many minutes must you spread the sending at least? (Exact, decimal number.)`, a: K.round(a, 2), l: 'min', hint: 'First the visits, then the time.', sol: `${fmt(n * 1e6 * p / 100)} visits / ${fmt(c)} = ${fmt(n * 1e6 * p / 100 / c)} s = <b>${K.round(a, 2)} min</b>.` };
});
/* ===== Unit 8 ===== */
D('c8-l2', 1, 'Is the equation true?', r => {
  const T = r.pick([200, 500, 800, 1000]), s = r.i(50, T / 2), h = r.i(20, T / 4), d = r.pick([-12, -7, -3, 4, 9, 15]), f = T - s - h + d, x = r.i(2, 15);
  return { q: `A sale has ${T} pieces. The table says: ${f} free, ${s} sold. ${h} reservations are in the state “held”, and ${x} of these have expired, but the cleaner has not run yet. By how many pieces are the books too high? (Too low: a negative number.)`, a: d, l: 'pieces', hint: 'Expired but not cleaned still counts as held.', sol: `${f} + ${s} + ${h} = ${f + s + h}. Compared with ${T}: <b>${d > 0 ? '+' : '−'}${Math.abs(d)}</b>.`, miss: [[d - x, 'The expired ones are still held in the books. They count.']] };
});
D('c8-l4', 3, 'The ceiling of a row', r => {
  const n = r.i(0, 5), t = r.pick([0.5, 1, 2]), c = r.pick([1, 2, 3, 5]), lock = (n + 1) * t + c, a = Math.floor(1000 / lock + 1e-9);
  return { q: `After the update of the stock row, a transaction sends ${n} more ${n === 1 ? 'statement' : 'statements'} and the commit. Each message takes ${t} ms on the network, and the commit takes ${c} ms on the disk. How many sales per second are possible at most? Round down.`, a, l: 'per second', hint: '1,000 divided by the ms under the lock.', sol: `Under the lock: ${n + 1} × ${t} + ${c} = ${lock} ms. 1,000 / ${lock} = ${K.round(1000 / lock, 1)}, so <b>${a}</b>.` };
});
D('c8-l5', 3, 'How many drawers?', r => {
  const n = r.pick([600, 900, 1200, 3000]), m = r.pick([5, 10, 20]), c = r.pick([200, 250, 300, 400]), need = n * 1000 / (m * 60), a = Math.ceil(need / c - 1e-9);
  if (a < 2) return null;
  return { q: `${fmt(n)},000 vouchers must be able to go out within ${m} minutes. One row manages ${c} sales per second. How many drawers do you need at least?`, a, l: 'drawers', hint: 'Sales per second, divided by the speed of one row, rounded up.', sol: `${fmt(n * 1000)} / ${m * 60} s = ${fmt(need)} per second. / ${c} = ${K.round(need / c, 2)}, so <b>${a}</b>.` };
});
D('c8-l7', 4, 'Average and spread', r => {
  const [n, p] = r.pick([[100, 0.5], [400, 0.5], [900, 0.5], [100, 0.2], [400, 0.2], [900, 0.2], [1600, 0.2], [2500, 0.2], [2500, 0.5], [1600, 0.5], [100, 0.1], [400, 0.1], [900, 0.1], [2500, 0.1], [625, 0.2], [225, 0.2]]), sd = Math.sqrt(n * p * (1 - p)), a = K.round(n * p - 2 * sd, 2);
  return { q: `${fmt(n)} people are invited. Each buys with probability ${p}, independently. In about 98 of 100 sales, at least how many buy? Use average − 2 × standard deviation. Two decimals at most.`, a, l: 'people', hint: '√(n·p·(1−p)) is the standard deviation.', sol: `Average ${K.round(n * p, 2)}, standard deviation √${K.round(n * p * (1 - p), 2)} = ${K.round(sd, 2)}. ${K.round(n * p, 2)} − ${K.round(2 * sd, 2)} = <b>${a}</b>.`, miss: [[K.round(n * p, 2), 'That is the average. In half of the sales fewer people buy.']] };
});
}
