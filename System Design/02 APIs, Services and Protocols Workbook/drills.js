{
const f = (x, d = 2) => Number(x.toFixed(d));
const big = x => x.toLocaleString('en-US').replace(/,/g, '{,}');

D('c1-l1', 1, 'First answer on a new connection', r => {
  const rtt = 5 * r.i(4, 40), s = 5 * r.i(2, 30), a = 3 * rtt + s;
  return { q: `The round trip to a server takes ${rtt} ms, and the server needs ${s} ms to work. The address is known already, but the connection (TCP and TLS 1.3) is new. After how many ms does the first byte of the answer arrive?`, a, l: 'ms', hint: 'One round trip for TCP, one for TLS, one for the request.', sol: `$3 \\times ${rtt} + ${s} = ${a}$ ms.`, miss: [[rtt + s, 'That is a request on an open connection.'], [2 * rtt + s, 'Count TCP, TLS and the request.']] };
});
D('c1-l9', 3, 'How much must be on the way', r => {
  const b = r.pick([50, 100, 200, 400, 800, 1000]), rtt = r.pick([10, 20, 40, 80, 100, 160]), a = b * rtt / 8;
  return { q: `A path carries ${b} Mbit per second and has a round trip of ${rtt} ms. How many kilobytes must be on the way at the same time to fill it?`, a, l: 'KB', hint: 'Speed times round trip, then divide by 8 for bytes.', sol: `$${b}\\,\\text{Mbit/s} \\times ${rtt}\\,\\text{ms} = ${b * rtt}$ kbit, and divided by 8: ${f(a)} KB.`, miss: [[b * rtt, 'That is kilobits. A byte has 8 bits.']] };
});
D('c1-l10', 4, 'Round trips of slow start', r => {
  const kb = r.pick([12, 25, 40, 60, 90, 100, 150, 200, 300, 400, 600, 900]); let n = 0, c = 0; while (c < kb) { c += 14.6 * 2 ** n; n++; }
  return { q: `A server sends ${kb} KB on a fresh connection. It starts with 14.6 KB and doubles the amount in each round trip. Nothing is lost. How many round trips does the transfer take?`, a: n, l: 'round trips', hint: 'Add 14.6 + 29.2 + 58.4 + … until it is enough.', sol: `After ${n} round trips $14.6 \\times (2^{${n}} - 1) = ${f(c, 1)}$ KB have been sent, and ${n > 1 ? `after ${n - 1} only ${f(c - 14.6 * 2 ** (n - 1), 1)} KB` : 'one is enough'}.` };
});
D('c2-l3', 2, 'Which status code?', r => {
  const all = [['The request has no valid login.', '401'], ['The login is valid, but this user may not do this.', '403'], ['Two people changed the same thing, and the second one has an old version.', '412'], ['This client sent too many requests.', '429'], ['The whole service is overloaded for a moment.', '503'], ['A new object was created.', '201'], ['The work was accepted and will be done later.', '202'], ['The address does not belong to anything.', '404']];
  const [q, a] = r.pick(all), why = { 401: 'Unauthorized in name, “not signed in” in meaning', 403: 'Signed in, and still not allowed', 412: 'A condition such as If-Match was not fulfilled', 429: 'Too many requests from this caller', 503: 'The server cannot do it at the moment', 201: 'Created', 202: 'Accepted, not finished', 404: 'Not found' };
  const other = r.sh(Object.keys(why).filter(x => x !== a)).slice(0, 3);
  return { q: `Which status code fits best? “${q}”`, o: r.sh([[a, true, why[a] + '.'], ...other.map(x => [x, false, why[x] + '.'])]), hint: '4xx: the caller must change something. 5xx: the server has a problem.', sol: `${a}: ${why[a]}.` };
});
D('c2-l6', 2, 'What page number 500 costs', r => {
  const p = r.i(20, 900), n = r.pick([10, 20, 25, 50, 100]), a = p * n;
  return { q: `A list is read with LIMIT ${n} OFFSET … How many rows does the database walk through to deliver page ${p} (the first page is 1)?`, a, l: 'rows', hint: 'It walks through all earlier pages and then reads this one.', sol: `$${p - 1} \\times ${n}$ rows are skipped, ${n} are delivered: $${a}$. With a cursor it would be ${n}.`, miss: [[n, 'That is what a cursor needs.'], [(p - 1) * n, 'The page itself must be read too.']] };
});
D('c2-l10', 2, 'A token bucket', r => {
  const b = 10 * r.i(2, 20), s = r.i(2, 20), t = r.i(3, 30), a = b + s * t;
  return { q: `A bucket holds at most ${b} tokens and gets ${s} new ones per second. It is full. A client now sends as much as it can. How many requests get through in ${t} seconds?`, a, l: 'requests', hint: 'The store plus everything that flows in.', sol: `$${b} + ${s} \\times ${t} = ${a}$.`, miss: [[s * t, 'The full bucket at the start counts too.']] };
});
D('c3-l1', 1, 'A chain of services', r => {
  const p = r.pick([99, 99.5, 99.8, 99.9]), n = r.i(3, 8), a = f(100 * (p / 100) ** n);
  return { q: `A request needs ${n} services one after another. Each is available ${p}% of the time, independently. What is the availability of the request in percent, to 2 decimals?`, a, l: '%', hint: 'Multiply the availabilities.', sol: `$${p / 100}^{${n}} = ${f((p / 100) ** n, 6)}$, so ${a}%.`, miss: [[p, 'That is one service.']] };
});
D('c3-l4', 2, 'What polling costs', r => {
  const u = 1000 * r.i(5, 90), s = r.pick([2, 4, 5, 10, 20]), a = u / s;
  return { q: `${big(u).replace(/\{,\}/g, ',')} open apps ask “anything new?” every ${s} seconds. How many requests per second is that?`, a, l: 'requests per second', hint: 'Each app sends one request per interval.', sol: `$${big(u)} / ${s} = ${big(a)}$ per second.`, miss: [[u, 'They do not all ask every second.']] };
});
D('c3-l5', 3, 'Count the queries', r => {
  const n = r.i(10, 80), k = r.i(1, 3), a = 1 + n * k;
  return { q: `A list of ${n} orders is loaded with one query. For each order, ${k === 1 ? 'one more object is' : k + ' more objects are'} loaded, each with its own query. How many queries run in total?`, a, l: 'queries', hint: 'One for the list, then per row.', sol: `$1 + ${n} \\times ${k} = ${a}$. Collected into groups it would be ${1 + k}.`, miss: [[n * k, 'The query for the list is missing.'], [1 + k, 'That is with grouping.']] };
});
D('c3-l8', 3, 'Share the fixed cost', r => {
  const F0 = r.pick([5, 8, 10, 12, 20]), c = r.pick([0.1, 0.2, 0.5]), n = r.pick([4, 5, 8, 10, 20, 25, 40, 50]), a = f(F0 / n + c, 3); if (Math.abs(a * 100 - Math.round(a * 100)) > 1e-6) return null;
  return { q: `A call costs ${F0} ms plus ${c} ms per item. How many ms per item does a batch of ${n} cost?`, a, l: 'ms per item', hint: 'Divide the fixed part by the number of items. Add the item’s own part.', sol: `$${F0}/${n} + ${c} = ${a}$ ms.`, miss: [[f(F0 + c * n), 'That is the whole batch.'], [f(F0 / n, 3), 'The item’s own part is missing.']] };
});
D('c3-l10', 4, 'Write a varint', r => {
  const x = r.i(130, 16000), lo = x % 128, hi = (x - lo) / 128;
  return { q: `Encode ${x} as a varint. Give the two bytes as decimal numbers.`, a: [lo + 128, hi], l: ['byte 1', 'byte 2'], hint: 'Divide by 128. The remainder goes first, with 128 added.', sol: `$${x} = ${hi} \\times 128 + ${lo}$. First byte $${lo} + 128 = ${lo + 128}$, second byte ${hi}.`, miss: [[[lo, hi], 'The first byte needs its top bit set, because another byte follows.'], [[hi, lo + 128], 'The smallest part comes first.']] };
});
D('c3-l10', 4, 'Read a key byte', r => {
  const n = r.i(1, 15), k = r.pick([0, 1, 2, 5]), a = n * 8 + k;
  return { q: `A protobuf message contains the key byte ${a} (decimal). Which field number and which kind does it carry?`, a: [n, k], l: ['field number', 'kind'], hint: 'Divide by 8 with remainder.', sol: `$${a} = ${n} \\times 8 + ${k}$: field ${n}, kind ${k} (${{ 0: 'a varint follows', 1: '8 bytes follow', 2: 'a length and then that many bytes', 5: '4 bytes follow' }[k]}).` };
});
D('c4-l2', 2, 'When the partner hangs', r => {
  const q = 10 * r.i(2, 60), t = r.pick([0.5, 1, 2, 3, 5, 10]), k = r.i(1, 3), a = q * t * k;
  return { q: `Your service gets ${q} requests per second. Each calls a partner with a timeout of ${t} s, at most ${k} ${k === 1 ? 'try' : 'tries'}, no pause between them. The partner is dead. How many requests are waiting at the same time?`, a, l: 'requests', hint: 'Arrivals per second × seconds each one stays.', sol: `Each stays $${t} \\times ${k} = ${f(t * k)}$ s. $${q} \\times ${f(t * k)} = ${a}$.`, miss: k > 1 ? [[q * t, 'All tries count.']] : [[q, 'Those are the arrivals of one second.']].filter(m => m[0] !== a) };
});
D('c4-l3', 2, 'The longest pause', r => {
  const b = r.pick([50, 100, 200, 250]), n = r.i(1, 7), c = r.pick([1000, 2000, 5000]), raw = b * 2 ** n, a = Math.min(raw, c);
  return { q: `Full jitter with base ${b} ms and cap ${c} ms: $\\text{wait} = \\text{random}(0, \\min(\\text{cap}, \\text{base} \\times 2^n))$. ${n} ${n === 1 ? 'retry has' : 'retries have'} been made already, so $n = ${n}$. What is the longest possible wait in ms before the next one?`, a, l: 'ms', hint: 'Compute the power, then compare with the cap.', sol: `$${b} \\times 2^{${n}} = ${raw}$${raw > c ? `, cut to the cap ${c}` : ', below the cap'}: ${a} ms.`, miss: raw > c ? [[raw, 'The cap applies.']] : [] };
});
D('c4-l3', 2, 'Try again or not?', r => {
  const all = [['GET /timetable, timeout', 0], ['GET /timetable, 503 with Retry-After: 5', 2], ['POST /tickets without a key, timeout', 1], ['POST /tickets with an idempotency key, connection broke', 0], ['POST /tickets with a key, answer 422', 1], ['DELETE /tickets/5, timeout', 0], ['GET /tickets/9, answer 404', 1], ['Any request, 429 with Retry-After: 30', 2], ['POST /tickets without a key, answer 502', 1]];
  const [q, a] = r.pick(all), O = [['Try again after a short random pause', 'Right when doing it twice is harmless and the fault may pass.'], ['Do not simply send it again', 'Right when the answer will not change, or when it may already have happened and nobody could recognise the repeat.'], ['Try again, but only after the time the server named', 'Right when the server says how long to stay away.']];
  return { q: `What should the client do? <b>${q}</b>`, o: O.map(([t, w], i) => [t, i === a, w]), hint: 'Did it perhaps happen? Would twice do harm? Did the server name a time?', sol: O[a][0] + '. ' + O[a][1] };
});
D('c4-l7', 3, 'Retries over several layers', r => {
  const L = r.i(2, 4), t = r.i(2, 4), a = t ** L;
  return { q: `${L} layers call each other. Each makes at most ${t} tries. The service at the bottom fails completely. How many calls does it receive for one user request?`, a, l: 'calls', hint: 'Multiply, layer by layer.', sol: `$${t}^{${L}} = ${a}$.`, miss: t * L === a ? [] : [[t * L, 'You added. Each try above starts all tries below again.']] };
});
D('c4-l9', 3, 'How many places', r => {
  const q = 10 * r.i(5, 80), w = 10 * r.i(2, 60), a = f(q * w / 1000);
  return { q: `A partner is called ${q} times per second and answers in ${w} ms on average. How many calls are open at the same time on average?`, a, l: 'calls', hint: 'Little’s law with seconds.', sol: `$${q} \\times ${w / 1000} = ${a}$.`, miss: [[q * w, 'Use seconds, not milliseconds.']] };
});
D('c4-l10', 4, 'How much time is left?', r => {
  const D0 = 100 * r.i(8, 20), q = 10 * r.i(3, 25), w = 10 * r.i(2, 20), k = 10 * r.i(1, 6), a = D0 - q - w - k; if (a < 100) return null;
  return { q: `A request arrives with ${D0} ms left. It waits ${q} ms in a line, then ${w} ms of work follow. ${k} ms are kept for the own answer. How many ms may be passed on to the next service?`, a, l: 'ms', hint: 'Subtract everything since the arrival, and the reserve.', sol: `$${D0} - ${q} - ${w} - ${k} = ${a}$ ms.`, miss: [[a + q, 'The time in the line counts.'], [a + k, 'Keep the reserve.']].filter(m => m[0] !== a) };
});
D('c5-l5', 3, 'How long until it is removed', r => {
  const i = r.i(2, 15), k = r.i(2, 5), o = r.i(1, 3), a = i * k + o;
  return { q: `Health checks run every ${i} s with a time limit of ${o} s. A server is removed after ${k} misses in a row. How many seconds at most does a dead server receive traffic?`, a, l: 's', hint: 'interval × misses + time limit', sol: `$${i} \\times ${k} + ${o} = ${a}$ s.`, miss: [[i * k, 'The last check must run into its time limit too.']] };
});
D('c5-l8', 3, 'Who has to move', r => {
  const n = r.pick([4, 5, 8, 10, 16, 20, 25]), mode = r.i(0, 1), a = mode ? f(100 * (n - 1) / n) : f(100 / n);
  return { q: `${n} servers share the keys, and one of them leaves. ${mode ? `The rule was hash mod ${n} and is now hash mod ${n - 1}.` : 'They stand on a consistent hash ring with many points each.'} What percentage of the keys changes its server, on average (2 decimals)?`, a, l: '%', hint: mode ? 'A key stays only if both remainders agree. That happens for one key in n.' : 'Only the keys of the leaving server move.', sol: mode ? `Of ${n * (n - 1)} hash values in a row, ${n - 1} keep their remainder: one in ${n}. So $1 - 1/${n} = ${a}\\%$ move.` : `$1/${n} = ${a}\\%$.`, miss: [[f(100 - a), mode ? 'That is the ring.' : 'That is the simple mod rule.']] };
});
D('c5-l10', 4, 'Everybody comes back', r => {
  const c = 10000 * r.i(2, 20), m = r.pick([0.5, 1, 2, 3, 4]), k = r.pick([2, 4, 5, 8, 10]), a = f(c * m / 1000 / k); if (Math.abs(a - c * m / 1000 / k) > 1e-9) return null;
  return { q: `${big(c).replace(/\{,\}/g, ',')} devices reconnect. Each new connection costs ${m} ms of processor time, and ${k} cores are free for it. Over how many seconds must they spread out at least?`, a, l: 's', hint: 'Total work in core-seconds, divided by the cores.', sol: `$${big(c)} \\times ${m}\\,\\text{ms} = ${f(c * m / 1000)}$ core-seconds. Divided by ${k}: ${a} s.`, miss: [[f(c * m / 1000), 'That is for one core.']] };
});
D('c6-l1', 1, 'Time with a line', r => {
  const s = r.pick([2, 4, 5, 6, 8, 10, 20]), u = r.pick([50, 60, 75, 80, 90, 95]), a = f(s / (1 - u / 100));
  return { q: `One worker needs ${s} ms per job and is busy ${u}% of the time. Arrivals and lengths are random. How many ms pass on average from arrival to finish?`, a, l: 'ms', hint: '$W = S/(1 - \\rho)$', sol: `$${s}/(1 - ${u / 100}) = ${a}$ ms.`, miss: [[f(a - s), 'That is only the waiting.'], [f(s * 100 / u), 'Divide by 1 − ρ, not by ρ.']].filter(m => Math.abs(m[0] - a) > 0.01) };
});
D('c6-l4', 3, 'Refusing is not free', r => {
  const C = 100 * r.i(5, 20), c = r.pick([5, 10, 20]), x = 50 * r.i(2, Math.floor(C / 50) - 1), A = x + (C - x) / (c / 100); if (A !== Math.round(A) || A / C < 1.2 || A / C > 6) return null;
  return { q: `A server can do ${C} requests per second. A refusal costs ${c}% of a request. ${A} arrive per second. How many are served per second?`, a: x, l: 'requests per second', hint: `$x + ${c / 100}\\,(${A} - x) = ${C}$`, sol: `$${f(1 - c / 100)}x = ${C} - ${f(c / 100 * A)}$, so $x = ${x}$.`, miss: [[C, 'The refusals use a part of the capacity.']] };
});
D('c6-l5', 3, 'How long is the line dead?', r => {
  const C = 10 * r.i(4, 30), d = 5 * r.i(1, 4), p = r.i(2, 6), t = 10 * r.i(2, 15), Q = p * C + d * t;
  return { q: `Capacity ${C} per second, normal traffic ${C - d} per second. ${Q} requests stand in the line, oldest first, nothing is dropped. Users wait at most ${p} s. After how many seconds is somebody served in time again?`, a: t, l: 's', hint: 'The line must fall to patience × capacity. How fast does it fall?', sol: `It must fall to $${p} \\times ${C} = ${p * C}$ and shrinks by ${d} per second: $(${Q} - ${p * C})/${d} = ${t}$ s.`, miss: [[f(Q / d), 'It need not be empty.']] };
});
D('c6-l6', 3, 'The slow page', r => {
  const n = r.pick([5, 10, 20, 30, 50, 80, 100]), p = r.pick([0.1, 0.5, 1, 2]), a = f(100 * (1 - (1 - p / 100) ** n), 1);
  return { q: `A page asks ${n} services in parallel and waits for all. Each is slow in ${p}% of the cases, independently. What percentage of the pages is slow? (1 decimal)`, a, l: '%', hint: '$1 - (1 - p)^n$', sol: `$1 - ${f(1 - p / 100, 4)}^{${n}} = ${f(a / 100, 3)}$, so ${a}%.`, miss: Math.abs(n * p - a) > 0.05 ? [[f(n * p, 1), 'Simple adding counts pages twice in which two parts are slow.']] : [] };
});
}
