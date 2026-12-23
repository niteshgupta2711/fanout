{
const n = x => x.toLocaleString('en-US'), r2 = x => Math.round(x * 100) / 100, near = (a, b) => Math.abs(a - b) < 1e-9;

D('c1-l4', 1, 'The line after some minutes', r => {
  const cap = r.i(3, 30) * 10, more = r.i(1, 9) * r.pick([1, 2, 5]), m = r.i(2, 9), a = more * m * 60;
  return { q: `A ticket office can serve ${cap} requests per second. ${cap + more} arrive per second, for ${m} minutes. The line was empty. How many requests are waiting at the end?`, a, l: 'requests', hint: 'Arriving minus served, for every second.', sol: `The line grows by ${cap + more} − ${cap} = ${more} per second. ${more} × ${m * 60} s = ${n(a)}.`, miss: [[more * m, 'The minutes must become seconds.']] }; });

D('c1-l6', 1, 'Adding up a journey', r => {
  const far = r.pick([20, 30, 40, 75, 90]), k = r.i(3, 12), near1 = r.pick([0.5, 1]), w = r.i(1, 4), a = far + k * (near1 + w);
  return { q: `The round trip between phone and server takes ${far} ms. The server asks the database ${k} questions, one after the other. Each one needs a round trip of ${near1} ms and ${w} ms of work. How many ms does the user wait? (Ignore the rest.)`, a, l: 'ms', hint: 'One long trip and several short ones.', sol: `${far} + ${k} × (${near1} + ${w}) = ${far} + ${k * (near1 + w)} = ${a} ms.`, miss: [[k * (near1 + w), 'The trip to the phone and back is missing.'], [far + near1 + w, 'The questions are asked one after the other, so all of them count.']] }; });

D('c1-l7', 1, 'Find the percentile', r => {
  const f = r.i(8, 40), s = r.i(3, 20) * 100, tot = 1000, slow = r.pick([5, 8, 20, 30, 40, 60, 80]), p = r.pick([95, 99]), a = slow > (100 - p) * 10 ? s : f;
  return { q: `Of ${n(tot)} requests, ${tot - slow} took ${f} ms and ${slow} took ${n(s)} ms. What is p${p}, in ms? (Take number ${p * 10} in the sorted row.)`, a, l: 'ms', hint: `How many requests stand before the first slow one?`, sol: `Sorted, the first ${tot - slow} are fast. Number ${p * 10} is ${a === f ? 'still one of them' : 'after them'}: ${n(a)} ms.` }; });

D('c2-l7', 2, 'Back in time?', r => {
  const v = r.pick([100, 125, 200, 250]), h = r.i(1, 8), gb = v * 3600 * h / 1000, prep = r.pick([15, 30, 45]), rep = r.pick([10, 20, 25, 35]), a = h * 60 + prep + rep;
  return { q: `The database dies. Noticing and preparing takes ${prep} minutes. The backup has ${n(gb)} GB and loads at ${v} MB/s. Then ${rep} minutes of changes must be replayed. After how many minutes is the service back?`, a, l: 'minutes', hint: 'GB to MB, divided by MB/s gives seconds.', sol: `Loading: ${n(gb * 1000)} MB / ${v} = ${n(h * 3600)} s = ${h * 60} minutes. Plus ${prep} and ${rep}: ${a} minutes.`, miss: [[h * 60, 'That is only the loading.']] }; });

D('c2-l8', 2, 'Minutes of an error budget', r => {
  const [t, u] = r.pick([[99, .01], [99.5, .005], [99.9, .001], [99.95, .0005], [99.8, .002]]), used = r.i(1, 9) * r.pick([0.5, 1, 2]), all = 43200 * u, a = r2(all - used);
  if (a < 1) return null;
  return { q: `Target: ${t}% over 30 days, counted by time. This month there were already ${used} minutes of failure. How many minutes are left?`, a, l: 'minutes', hint: '30 days have 43,200 minutes.', sol: `Budget: 43,200 × ${u} = ${r2(all)} minutes. Left: ${r2(all)} − ${used} = ${a}.`, miss: [[r2(all), 'That is the whole budget. Subtract what is used.']] }; });

D('c2-l8', 3, 'How fast does the budget burn?', r => {
  const [t, u] = r.pick([[99.9, 0.1], [99.5, 0.5], [99, 1]]), b = r.pick([2, 3, 5, 6, 10, 12, 15, 20]), a = 30 / b;
  return { q: `Target: ${t}% good requests over 30 days. Since today ${r2(u * b)}% of the requests fail. If that goes on, after how many days is the whole budget used up?`, a, l: 'days', hint: 'Actual failures divided by allowed failures is the burn rate.', sol: `Allowed ${u}%, actual ${r2(u * b)}%: burn rate ${b}. 30 / ${b} = ${r2(a)} days.`, miss: [[b, 'That is the burn rate.']] }; });

D('c3-l1', 1, 'Zeros', r => {
  const m = r.i(2, 90), kb = r.pick([2, 5, 20, 50, 200, 500]), a = m * kb / 1000;
  if (a < 0.05) return null;
  return { q: `${m} million objects of ${kb} KB each. How many TB are that? (1 KB = 1,000 B)`, a, l: 'TB', hint: 'Million times thousand is billion (GB). A thousand GB are one TB.', sol: `${m} million × ${kb} KB = ${n(m * kb)} GB = ${a} TB.`, miss: [[a * 1000, 'That is the number of GB.']] }; });

D('c3-l2', 1, 'From people to a peak', r => {
  const avg = r.i(1, 60) * 10, per = r.pick([4, 5, 8, 10, 12, 20]), people = avg * 86400 / per / 1e6, pk = r.pick([2, 3, 4, 5, 8]), a = avg * pk;
  if (people < 0.4) return null;
  return { q: `${r2(people) === people ? people : people.toFixed(3)} million people are active each day, with ${per} requests each. The peak is ${pk} times the average. How many requests per second at the peak? Use 86,400 seconds a day and round to the nearest ten.`, a, l: 'requests/s', hint: 'Requests per day, then per second, then the peak.', sol: `About ${r2(people * per)} million per day. / 86,400 ≈ ${avg} per second. × ${pk} = ${n(a)}.`, miss: [[avg, 'That is the average.']] }; });

D('c3-l3', 2, 'What the database feels', r => {
  const p = r.i(2, 40) * 100, k = r.i(4, 30), h = r.pick([50, 80, 90, 95]), a = p * k * (100 - h) / 100;
  return { q: `At the peak ${n(p)} pages per second are built. Each needs ${k} reads. A cache answers ${h}% of them. How many reads per second reach the database?`, a, l: 'reads/s', hint: 'All reads first. Then only the part that the cache does not answer.', sol: `${n(p)} × ${k} = ${n(p * k)}. The cache leaves ${100 - h}%: ${n(a)}.`, miss: [...(h === 50 ? [] : [[p * k * h / 100, 'That is the part the cache answers.']]), [p * k, 'That is before the cache.']] }; });

D('c3-l4', 2, 'How big does it get?', r => {
  const m = r.i(1, 20), b = r.pick([100, 200, 250, 400, 500]), y = r.i(1, 5), c = r.pick([1, 2, 3]), a = m * b * 365 * y * c / 1000;
  return { q: `${m} million rows arrive per day, ${b} bytes each. They are kept for ${y} year${y > 1 ? 's' : ''} (365 days each), on ${c} machine${c > 1 ? 's' : ''} with a full copy. No indexes. How many GB in total?`, a, l: 'GB', hint: 'Million rows × bytes gives MB per day.', sol: `${m} M × ${b} B = ${n(m * b)} MB per day. × ${365 * y} days = ${n(m * b * 365 * y / 1000)} GB.${c > 1 ? ` × ${c} copies = ${n(a)} GB.` : ''}`, miss: c > 1 ? [[a / c, 'That is one copy.']] : [] }; });

D('c3-l5', 2, 'Bytes on the road', r => {
  const q = r.i(1, 40) * 100, kb = r.pick([5, 10, 25, 50, 100, 250]), a = q * kb * 8 / 1e6;
  if (a < 0.05) return null;
  return { q: `${n(q)} answers per second, ${kb} KB each. How many Gbit/s?`, a, l: 'Gbit/s', hint: 'KB per second, then × 8, then from kilo to giga.', sol: `${n(q)} × ${kb} KB = ${n(q * kb / 1000)} MB/s. × 8 = ${n(q * kb * 8 / 1000)} Mbit/s = ${a} Gbit/s.`, miss: [[a / 8, 'That is GB per second. A byte has 8 bits.']] }; });

D('c3-l7', 3, 'Servers for the bad day', r => {
  const z = r.pick([2, 3, 4]), c = r.pick([400, 500, 800, 1000]), p = r.i(2, 60) * 500, need = Math.ceil(p / (c * 0.8) - 1e-9), per = Math.ceil(need / (z - 1)), a = per * z;
  if (need < 2) return null;
  return { q: `Peak: ${n(p)} requests per second. One server does ${n(c)} at 100%, and none should pass 80%, also when one of ${z} zones is lost. All zones get the same number of servers. How many servers in total?`, a, l: 'servers', hint: 'First: how many must be alive after the loss? Then share them among the remaining zones.', sol: `${n(p)} / ${n(c * 0.8)} = ${r2(p / (c * 0.8))}, so ${need} must remain. ${z - 1} zone${z > 2 ? 's' : ''}: ${per} in each. Total ${z} × ${per} = ${a}.`, miss: a !== need ? [[need, 'That many must remain after the loss.']] : [] }; });

D('c4-l2', 2, 'How many threads?', r => {
  const c = r.pick([2, 4, 8, 16]), w = r.pick([1, 2, 4, 5, 10]), k = r.i(3, 20), a = c * k;
  return { q: `${c} cores. A request computes for ${w} ms and waits for ${w * (k - 1)} ms. How many threads keep the cores just fully busy?`, a, l: 'threads', hint: 'Total time divided by computing time, for each core.', sol: `(${w} + ${w * (k - 1)}) / ${w} = ${k} threads for each core. × ${c} = ${a}.`, miss: [[c * (k - 1), 'The computing belongs to the total time too.']] }; });

D('c4-l5', 3, 'The connection budget', r => {
  const p = r.i(4, 24), k = r.pick([5, 8, 10, 12]), w = r.i(1, 5) * 4, spare = r.pick([25, 50, 100]), extra = p * spare / 100;
  if (extra % 1) return null; const a = (p + extra) * k + w;
  return { q: `${p} program copies hold ${k} connections each. During an update up to ${spare}% more copies run. Background jobs need ${w} connections. How many connections must the database allow at least?`, a, l: 'connections', hint: 'Count the worst minute: the update.', sol: `${p} + ${extra} = ${p + extra} copies. × ${k} = ${(p + extra) * k}. Plus ${w}: ${a}.`, miss: [[p * k + w, 'The extra copies during the update are missing.'], [(p + extra) * k, 'The background jobs are missing.']] }; });

D('c4-l6', 2, 'Little’s law in three directions', r => {
  const lam = r.i(2, 40) * 50, ms = r.pick([20, 40, 60, 80, 100, 200, 500]), L = lam * ms / 1000, w = r.i(0, 2);
  if (L % 1) return null;
  const s = `L = λ × W: ${n(lam)} per second × ${ms / 1000} s = ${n(L)}.`;
  return w === 0 ? { q: `${n(lam)} requests arrive per second and stay ${ms} ms on average. How many are inside on average?`, a: L, l: 'requests', hint: 'Rate times time, in the same unit.', sol: s, miss: [[lam * ms, 'Milliseconds must become seconds.']] }
    : w === 1 ? { q: `${n(L)} requests are inside a service on average, and ${n(lam)} per second pass through. How many ms does one stay?`, a: ms, l: 'ms', hint: 'W = L / λ.', sol: s, miss: [[ms / 1000, 'Right in seconds. The question asks for ms.']] }
    : { q: `A service has room for ${n(L)} requests at the same time. Each stays ${ms} ms. How many requests per second can pass at most?`, a: lam, l: 'requests/s', hint: 'λ = L / W.', sol: s }; });

D('c4-l8', 3, 'Near the knee', r => {
  const s = r.pick([2, 4, 5, 8, 10, 20]), [rho, f] = r.pick([[50, 2], [60, 2.5], [75, 4], [80, 5], [90, 10], [95, 20]]), a = s * f;
  return { q: `One server, random arrivals (M/M/1). A request is ${s} ms of work on average. The server is ${rho}% busy. What is the average answer time, waiting included, in ms?`, a, l: 'ms', hint: 'Work divided by the free share.', sol: `${s} / (1 − ${rho / 100}) = ${s} × ${f} = ${a} ms.`, miss: [[a - s, 'That is only the waiting.']] }; });

D('c4-l9', 3, 'One of many is slow', r => {
  const k = r.pick([5, 10, 20, 30, 50, 80, 100, 200]), p = r.pick([0.1, 0.5, 1, 2]), a = r2(100 * (1 - (1 - p / 100) ** k));
  if (a < 0.4) return null;
  return { q: `A page needs ${k} independent parts at the same time. Each one is slow with a chance of ${p}%. What percentage of the pages is slow? (2 decimals, use a calculator)`, a, l: '%', hint: 'First: the chance that all parts are fast.', sol: `All fast: ${1 - p / 100}^${k} = ${((1 - p / 100) ** k).toFixed(4)}. Slow: ${a.toFixed(2)}%.`, miss: near(r2(k * p), a) ? [] : [[r2(k * p), 'Adding counts pages with two slow parts twice.']] }; });

D('c5-l2', 2, 'The narrowest stage', r => {
  const c = r.i(2, 9), e = r.pick([300, 400, 500]), k = r.pick([4, 5, 8, 10]), t = r.pick([5, 8, 10, 20]), db = r.i(4, 40) * 200, S = [c * e, c * k * 1000 / t, db], a = Math.min(...S);
  if (new Set(S).size < 3) return null;
  return { q: `${c} program copies can do ${e} requests per second each. Each copy has ${k} connections, and a request holds one for ${t} ms. The database can do ${n(db)} requests per second. How many requests per second can the whole chain pass?`, a, l: 'requests/s', hint: 'Compute all three stages. Take the smallest.', sol: `Program ${n(S[0])}, connections ${c * k} × ${1000 / t} = ${n(S[1])}, database ${n(S[2])}. The smallest: ${n(a)}.`, miss: S.filter(x => x !== a).map(x => [x, 'Another stage is narrower.']) }; });

D('c5-l4', 3, 'Parts in a row', r => {
  const pool = [[99.99, 1], [99.95, 5], [99.9, 10], [99.8, 20], [99.5, 50]], k = r.i(3, 4), p = r.sh(pool).slice(0, k), u = p.reduce((s, x) => s + x[1], 0), a = r2(u * 4.32);
  return { q: `An action needs all of these parts: ${p.map(x => x[0] + '%').join(', ')}. How many minutes of failure do you expect in 30 days? Add the failing shares.`, a, l: 'minutes', hint: '43,200 minutes. Failing share = 100% − availability.', sol: `Failing: ${p.map(x => r2(x[1] / 100) + '%').join(' + ')} = ${r2(u / 100)}%. Of 43,200 minutes: ${a}.` }; });

D('c5-l5', 4, 'The floor of common causes', r => {
  const p = r.pick([0.5, 1, 2]), b = r.pick([5, 10, 20, 25]), a = r2(p / 100 * b / 100 * 43200);
  return { q: `One copy is down ${p}% of the time. ${b}% of its failures come from causes that hit all copies at once. How many minutes in 30 days remain, however many copies you add?`, a, l: 'minutes', hint: 'Only the common part stays: β × p.', sol: `${b / 100} × ${p / 100} = ${+(b * p / 1e4).toFixed(6)}. × 43,200 = ${a} minutes.`, miss: [[r2(p * 432), 'That is one single copy.']] }; });

D('c5-l6', 4, 'The best number of machines', r => {
  const N = r.i(5, 60), al = r.pick([1, 2, 3, 4, 5, 8, 10]) / 100, be = (1 - al) / (N * N);
  return { q: `The Universal Scalability Law fits with α = ${al} and β = ${be.toPrecision(5)}. At how many machines is the throughput highest? Round to a whole number.`, a: N, l: 'machines', hint: 'The square root of (1 − α) / β.', sol: `(1 − ${al}) / ${be.toPrecision(5)} ≈ ${n(N * N)}. The root: ${N}.`, miss: [[N * N, 'Take the square root.']] }; });

D('c5-l8', 4, 'The safe load', r => {
  const k = r.i(1, 4), s = r.i(3, 30) * 10, cap = s * (1 + k);
  return { q: `A service can do ${n(cap)} requests per second. A client that gets no answer tries again up to ${k} more time${k > 1 ? 's' : ''}. Up to how many real users per second is the service certain to recover by itself after a disturbance?`, a: s, l: 'users/s', hint: `At worst, how many requests does one user make?`, sol: `At worst ${1 + k} requests for each user. ${n(cap)} / ${1 + k} = ${s}.`, miss: [[cap, 'That ignores the repeats.'], k > 1 ? [r2(cap / k), 'The first try counts as well.'] : [cap * 2, 'Repeats make the safe load smaller.']] }; });

D('c7-l1', 2, 'The price of sending bytes', r => {
  const m = r.i(2, 90) * 10, kb = r.pick([50, 100, 200, 400, 500]), c = r.pick([2, 4, 5, 8, 9]), a = m * kb / 1000 * 1000 * c / 100;
  return { q: `A service sends ${m} million answers a month, ${kb} KB each. One GB costs ${c} cents. How many dollars a month?`, a, l: 'dollars', hint: 'Million × KB = GB.', sol: `${m} M × ${kb} KB = ${n(m * kb)} GB. × ${c / 100} = ${n(a)} dollars.`, miss: [[a * 100, 'That is in cents.']] }; });

D('c7-l2', 3, 'Data with an end date', r => {
  const t = r.i(1, 12), h = r.i(1, 4), d = h + r.pick([4, 6, 8, 10, 12, 20]), a = t * h * 23 + t * (d - h);
  return { q: `${t} TB of new data per month. Quick storage for ${h} month${h > 1 ? 's' : ''} (23 dollars per TB and month), then an archive (1 dollar) until the data is ${d} months old, then deleted. What is the constant monthly bill in dollars?`, a, l: 'dollars', hint: 'How many TB lie in each class at any moment?', sol: `Quick: ${t} × ${h} = ${t * h} TB, ${t * h * 23} dollars. Archive: ${t} × ${d - h} = ${t * (d - h)} TB, ${t * (d - h)} dollars. Together ${n(a)}.`, miss: [[t * d * 23, 'Only the first part lies in quick storage.'], [t * h * 23 + t * d, `The archive holds the data for ${d - h} months, not ${d}.`]] }; });

D('c7-l4', 3, 'Does the cache pay?', r => {
  const c = r.pick([0.5, 1, 2]), d = r.pick([4, 5, 8, 10, 20, 40]), h = r.pick([10, 20, 30, 50, 60, 75, 80, 90, 95]), a = r2(c + (1 - h / 100) * d);
  return { q: `Asking the cache takes ${c} ms, asking the database ${d} ms. The cache answers ${h}% of the questions. What is the average time in ms?`, a, l: 'ms', hint: 'Everybody asks the cache. Who asks the database as well?', sol: `${c} + ${r2(1 - h / 100)} × ${d} = ${a} ms. Without a cache: ${d} ms. ${a < d ? 'It pays in time.' : a > d ? 'It is slower than before!' : 'No gain at all.'}`, miss: [[r2((1 - h / 100) * d), 'The time for asking the cache is missing.']] }; });
}
