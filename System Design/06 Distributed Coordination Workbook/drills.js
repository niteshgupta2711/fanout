{
const { fmt } = K, rd = (x, d) => K.round(x, d);
const majority = n => Math.floor(n / 2) + 1;

/* Unit 1 */
D('c1-l2', 1, 'What may have happened?', r => {
  const t = r.pick([2, 3, 5]), c = r.pick([
    [`The program could not open a connection: the other side <b>refused</b> it at once.`, 0, 'Nothing was sent, so nothing can have been done.'],
    [`The request was sent. For ${t} s no answer came, and the program gave up.`, 1, 'The request, the work or the answer may be missing. From outside this looks the same.'],
    [`The request was sent. Then the connection broke before an answer came.`, 1, 'The work may have been finished just before the break.'],
    [`An answer came: “transfer 81 booked”.`, 2, 'Only an answer brings certainty.'],
    [`An answer came: “not booked, the account is closed”.`, 0, 'The server says itself that it did nothing.'],
    [`The machine of the server crashed ${t} s after the request had arrived there. No answer came.`, 1, 'It had time to do the work, but we do not know how far it got.']]);
  const o = ['Surely not booked', 'Unknown: booked or not', 'Surely booked'];
  return { q: `A program asks a bank server to book a transfer. ${c[0]} What does the program know?`, o: o.map((x, i) => [x, i === c[1], i === c[1] ? c[2] : 'Go through the way of the message step by step. ' + c[2]]), hint: 'Which evidence does the program really hold in its hand?', sol: `<b>${o[c[1]]}.</b> ${c[2]}` };
});
D('c1-l4', 1, 'Everybody watches everybody', r => {
  const n = r.i(2, 40) * 10, p = r.pick([1, 2, 5]), a = n * (n - 1) / p;
  return { q: `${n} machines. Each one sends a heartbeat to each other one every ${p} s. How many heartbeats per second are on the network?`, a, l: 'per second', hint: 'Each machine has n − 1 others.', sol: `${n} × ${n - 1} / ${p} = <b>${fmt(a)}</b> per second. With one central watcher it would be ${fmt((n - 1) / p, 1)}.`, miss: [[n * n / p, 'A machine does not send to itself.'], [n * (n - 1) / 2 / p, 'Both directions are sent.']] };
});
D('c1-l4', 2, 'How long until the crash is noticed?', r => {
  const p = r.pick([1, 2, 3, 5]), T = p * r.i(3, 8);
  return { q: `A heartbeat is sent every ${p} s. The watcher suspects a machine ${T} s after the last heartbeat it has seen. The network takes no time. Between which two times after a crash is it noticed?`, a: [T - p, T], l: ['at least (s)', 'at most (s)'], hint: 'The crash may come just before the next heartbeat, or just after the last one.', sol: `Just after a heartbeat: the full <b>${T} s</b>. Just before the next one: ${p} s of silence have already passed, so ${T} − ${p} = <b>${T - p} s</b>.`, miss: [[[T, T + p], 'The patience starts at the last heartbeat, not at the crash.']] };
});
D('c1-l3', 1, 'Which clock-free fact do you know?', r => {
  const lo = r.i(1, 9) * 10, w = r.i(1, 5) * 20, k = r.i(2, 5);
  return { q: `In a special network each message surely arrives within ${lo} ms, and each machine surely answers within ${w} ms. After how many ms without an answer to a question may you <b>truly</b> say “it is dead”?`, a: 2 * lo + w, l: 'ms', hint: 'There, work, back.', sol: `${lo} + ${w} + ${lo} = <b>${2 * lo + w} ms</b>. Only in this synchronous world is a timeout a proof. In ordinary networks no such limits exist.`, miss: [[lo + w, 'The answer must travel back, too.']] };
});

/* Unit 2 */
D('c2-l2', 2, 'Lost with the leader', r => {
  const w = r.i(3, 90) * 100, lag = r.pick([20, 50, 80, 150, 200, 400, 500, 1200]), a = w * lag / 1000;
  return { q: `A leader confirms writes at once and copies them later. It takes ${fmt(w)} writes per second, and its best follower is ${lag} ms behind. The leader dies for good, and this follower takes over. About how many confirmed writes are lost?`, a, l: 'writes', hint: 'Rate times lag.', sol: `${fmt(w)} per second × ${lag / 1000} s = <b>${fmt(a)}</b>.` };
});
D('c2-l4', 1, 'Votes and failures', r => {
  const n = r.i(3, 13), v = majority(n);
  return { q: `A group has ${n} machines and decides by majority. How many votes does a decision need, and how many dead machines does the group survive?`, a: [v, n - v], l: ['votes', 'failures'], hint: 'More than half. The rest may be missing.', sol: `Votes: ⌊${n}/2⌋ + 1 = <b>${v}</b>. Failures: ${n} − ${v} = <b>${n - v}</b>.${n % 2 ? '' : ` ${n - 1} machines survive the same number and need fewer votes.`}` };
});
D('c2-l7', 3, 'Unequal quorums', r => {
  const n = r.pick([5, 6, 7, 8, 9]), w = r.i(2, majority(n) - 1), a = n - w + 1;
  return { q: `A group of ${n} machines wants quick writes: a write is finished when <b>${w}</b> machines have it. How many machines must a new leader ask at least, so that it surely finds every finished write?`, a, l: 'machines', hint: 'W + E must be larger than n.', sol: `E &gt; ${n} − ${w} = ${n - w}, so <b>${a}</b>. The price: with ${n - a + 1} dead machines no new leader can be chosen.`, miss: [[n - w, `${w} + ${n - w} = ${n}: the two groups can miss each other exactly.`], [majority(n), w + majority(n) > n ? 'Not needed here.' : 'A majority is enough only if writes use a majority as well.']] };
});
D('c2-l8', 4, 'Which zone hurts most?', r => {
  const z = r.pick([[2, 2, 1], [3, 1, 1], [3, 2, 2], [4, 2, 1], [2, 2, 3], [3, 3, 1], [1, 1, 1], [4, 1], [3, 2], [2, 1], [4, 3], [1, 1, 3]]), n = z.reduce((a, b) => a + b), left = n - Math.max(...z), ok = left >= majority(n);
  return { q: `The ${n} members of a group are placed in ${z.length} zones: ${z.join(' + ')}. The worst single zone fails. How many members are left, and how many votes are needed?`, a: [left, majority(n)], l: ['left', 'needed'], hint: 'The number needed is counted from all members, and not from those that are left.', sol: `The zone with ${Math.max(...z)} fails: <b>${left}</b> left, <b>${majority(n)}</b> needed. ${ok ? 'The group goes on.' : 'The group stands still.'}` };
});

/* Unit 3 */
D('c3-l2', 2, 'What may this read return?', r => {
  const s = r.i(5, 20), e = s + r.i(10, 30), k = r.i(0, 2), a = k === 0 ? r.i(0, s - 4) : k === 1 ? r.i(s - 3, e - 2) : e + r.i(1, 10), b = k === 0 ? r.i(a + 1, s - 1) : a + r.i(4, 15), o = ['Only 0', '0 or 1, both are allowed', 'Only 1'];
  if (k === 1 && b <= s) return null;
  return { q: `A register holds 0. One client writes 1. The call begins at ${s} ms and its answer comes at ${e} ms. Another client reads from ${a} ms to ${b} ms. There are no other operations. What may the read return, if the store is linearizable?`, o: o.map((x, i) => [x, i === k, i === k ? 'Correct.' : k === 1 ? 'The two bars overlap, so both orders are possible.' : 'The bars do not overlap, so real time fixes the order.']), hint: 'Draw both bars. Do they overlap?', sol: k === 0 ? `The read ended (${b}) before the write began (${s}): <b>only 0</b>.` : k === 1 ? `The bars ${s}–${e} and ${a}–${b} overlap. The instant of the write may lie before or after the read: <b>both</b>.` : `The write was confirmed at ${e}, before the read began at ${a}: <b>only 1</b>.` };
});
D('c3-l2', 3, 'Two reads during one write', r => {
  const e1 = r.i(20, 40), over = r.i(0, 1), a2 = over ? e1 - r.i(3, 10) : e1 + r.i(3, 15), v = r.i(0, 1);
  const ok = over || v === 0;
  return { q: `A write of 1 (old value 0) is on its way from 0 to 100 ms. Ana reads from ${e1 - 12} to ${e1} ms and gets <b>${v}</b>. Bo reads from ${a2} to ${a2 + 12} ms. May Bo get <b>${v ? 0 : 1}</b> in a linearizable store?`, o: [['Yes', !!ok, ok ? 'Correct.' : 'Ana has seen the new value, and Bo began later.'], ['No', !ok, ok ? (v ? 'The two reads overlap, so Bo’s may come first in the order.' : 'The write may take effect between the two reads.') : 'Correct.']], hint: 'First compare the two reads. Has one ended before the other began?', sol: v === 0 ? `<b>Yes.</b> From old to new is always allowed while the write is running${over ? '' : ', here in the order Ana, write, Bo'}.` : over ? `<b>Yes.</b> The reads overlap (${a2} is before ${e1}), so the order Bo, write, Ana is possible.` : `<b>No.</b> Ana ended at ${e1}, Bo began at ${a2}. New and then old would mean that the value went back.` };
});

/* Unit 4 */
D('c4-l2', 1, 'A clock runs away', r => {
  const p = r.pick([5, 10, 20, 40, 50, 100]), h = r.pick([1, 2, 4, 6, 12, 24]), a = rd(p * 1e-6 * h * 3600 * 1000, 2);
  return { q: `A clock runs wrong by ${p} ppm (millionths). For ${h} h it cannot reach a time server. By how many <b>milliseconds</b> can it be off? (up to 2 decimals)`, a, l: 'ms', hint: 'ppm × 10⁻⁶ × time.', sol: `${h} h = ${fmt(h * 3600)} s. ${p} × 10⁻⁶ × ${fmt(h * 3600)} s = ${fmt(a / 1000, 4)} s = <b>${fmt(a, 2)} ms</b>.`, miss: [[rd(a / 1000, 2), 'That is in seconds.']] };
});
D('c4-l2', 2, 'Ask a time server', r => {
  const off = r.i(-40, 40), go = r.i(4, 20), back = go + 2 * r.i(-1, 5), w = r.i(1, 5), t1 = r.i(100, 300), t2 = t1 + go + off, t3 = t2 + w, t4 = t3 + back - off, o = ((t2 - t1) + (t3 - t4)) / 2, rt = (t4 - t1) - (t3 - t2);
  if (o === 0 || back <= 0) return null;
  return { q: `The client asks at ${t1} (its clock). The server receives at ${t2} and answers at ${t3} (its clock). The answer arrives at ${t4} (client’s clock). All in ms. Compute the estimated offset and the round trip.`, a: [o, rt], l: ['offset', 'round trip'], hint: '((t2 − t1) + (t3 − t4)) / 2 and (t4 − t1) − (t3 − t2)', sol: `Offset: ((${t2 - t1}) + (${t3 - t4})) / 2 = <b>${o} ms</b>. Round trip: ${t4 - t1} − ${w} = <b>${rt} ms</b>. So the estimate is wrong by at most ${rt / 2} ms.`, miss: [[[-o, rt], 'Check the sign: positive means that the server’s clock is ahead.']] };
});
D('c4-l3', 2, 'Lamport number at the receiver', r => {
  const c = r.i(1, 30), m = r.i(1, 30), k = r.i(0, 3), a = Math.max(c + k, m) + 1;
  return { q: `A machine’s Lamport counter is ${c}. ${k ? `It does ${k} local step${k > 1 ? 's' : ''}. Then a` : 'A'} message with the number ${m} arrives. Which number does the receiving event get?`, a, l: 'number', hint: 'The larger of both, plus one.', sol: `${k ? `After the local steps: ${c + k}. ` : ''}max(${c + k}, ${m}) + 1 = <b>${a}</b>.`, miss: [[m + 1, 'Your own counter may be larger.'], [Math.max(c + k, m), 'Receiving is an event itself: plus one.'], [c + k + 1, 'The number in the message may be larger.']] };
});
D('c4-l4', 3, 'Compare two vectors', r => {
  const u = [r.i(0, 4), r.i(0, 4), r.i(0, 4)], k = r.i(0, 2), add = () => [r.i(0, 2), r.i(0, 2), r.i(0, 2)]; let v;
  if (k === 0) v = u.map((x, i) => x + add()[i]); else if (k === 1) { v = u; const d = add(); u.splice(0, 3, ...v.map((x, i) => x + d[i])); v = u.map((x, i) => x - d[i]); } else v = [r.i(0, 5), r.i(0, 5), r.i(0, 5)];
  const le = u.every((x, i) => x <= v[i]), ge = u.every((x, i) => x >= v[i]); if (le && ge) return null;
  const c = le ? 0 : ge ? 1 : 2, o = ['x happened before y', 'y happened before x', 'they are concurrent'];
  return { q: `Event x has the vector [${u.join(', ')}] and event y has [${v.join(', ')}]. What is their relation?`, o: o.map((t, i) => [t, i === c, i === c ? 'Correct.' : 'Compare place by place. “Before” means: no place larger, and at least one smaller.']), hint: 'Is one vector smaller or equal in all places?', sol: c === 2 ? `x is larger in one place and smaller in another: <b>concurrent</b>. Neither knew of the other.` : `${c ? 'y' : 'x'} is smaller or equal in every place: <b>${o[c]}</b>.` };
});
D('c4-l4', 3, 'Receive with a vector clock', r => {
  const me = r.i(0, 2), a = [r.i(0, 6), r.i(0, 6), r.i(0, 6)], m = [r.i(0, 6), r.i(0, 6), r.i(0, 6)], N = ['P', 'Q', 'S']; m[me] = r.i(0, a[me]);
  if (m.every((x, i) => x <= a[i])) return null;
  const mx = a.map((x, i) => Math.max(x, m[i])), z = mx.map((x, i) => x + (i === me));
  return { q: `The places of the vectors stand for P, Q, S. ${N[me]} has [${a.join(', ')}] and receives a message with [${m.join(', ')}]. Which vector does the receiving event have?`, a: z, l: N, hint: 'Take the larger number in each place. Then count your own event.', sol: `Larger numbers: [${mx.join(', ')}]. Plus one at ${N[me]}: <b>[${z.join(', ')}]</b>.`, miss: [[mx, 'Receiving is an event of its own: add one in your own place.']] };
});
D('c4-l6', 3, 'Merge two counters', r => {
  const a = [r.i(1, 20), r.i(1, 20), r.i(1, 20)], b = a.map(x => Math.max(0, x + r.i(-4, 6))), z = a.map((x, i) => Math.max(x, b[i])), s = z.reduce((p, q) => p + q);
  if (a.every((x, i) => x === b[i])) return null;
  const sum = [...a, ...b].reduce((p, q) => p + q);
  return { q: `A counter that only grows is kept on three copies. Each copy counts in its own place. Two states meet: [${a.join(', ')}] and [${b.join(', ')}]. Which value does the merged counter show?`, a: s, l: 'value', hint: 'Take the maximum in each place, and only then add.', sol: `Maximum per place: [${z.join(', ')}]. Sum: <b>${s}</b>.`, miss: [[sum, 'You counted the same clicks twice. The two states share most of their history.']] };
});
D('c4-l8', 4, 'Commit wait', r => {
  const e = r.pick([1, 2, 3, 4, 5, 7, 10, 50]), dt = r.i(0, 1);
  return dt ? { q: `Clocks return an interval with half width ε = ${e} ms. All writes to one row happen strictly one after another, and each one waits 2ε before the next may begin. The rest takes no time. How many writes per second can this row take at most? (2 decimals)`, a: rd(1000 / (2 * e), 2), l: 'per second', hint: 'How long is the row busy per write?', sol: `2 × ${e} = ${2 * e} ms per write: 1000 / ${2 * e} = <b>${fmt(1000 / (2 * e), 2)}</b> per second. That is why better clocks are worth real money.`, miss: [[rd(1000 / e, 2), 'The wait is 2ε, the whole width.']] }
    : { q: `The true time is 5,000 ms, and the clock returns [${fmt(5000 - e)}, ${fmt(5000 + e)}]. A transaction takes the stamp “latest”. The interval keeps its width and stays centred on the true time. At which true time does it surely lie in the past (earliest = stamp)?`, a: 5000 + 2 * e, l: 'ms', hint: 'The interval lies evenly around the true time, so earliest = true time − ε.', sol: `Stamp ${fmt(5000 + e)}. Earliest reaches it when true time − ${e} = ${fmt(5000 + e)}: at <b>${fmt(5000 + 2 * e)} ms</b>. The wait is 2ε = ${2 * e} ms.`, miss: [[5000 + e, 'At that moment the clock still says that it could be earlier.']] };
});

/* Unit 5 */
D('c5-l5', 3, 'How many votes?', r => {
  const L = () => [r.i(3, 6), r.i(4, 9)], c = L(), vs = [L(), L(), L(), L()], yes = vs.map(v => c[0] > v[0] || (c[0] === v[0] && c[1] >= v[1])), n = 1 + yes.filter(Boolean).length;
  return { q: `Raft with 5 machines. The candidate’s last entry has term ${c[0]} and position ${c[1]}. The last entries of the others are (term, position): ${vs.map(v => `(${v[0]}, ${v[1]})`).join(', ')}. All are reachable and have not voted in the new term. How many votes does the candidate get, with its own?`, a: n, l: 'votes', hint: 'First compare the terms. Only if they are equal compare the positions.', sol: vs.map((v, i) => `(${v[0]}, ${v[1]}): ${yes[i] ? 'yes' : 'no'}`).join(' · ') + `. With its own vote: <b>${n}</b>. ${n >= 3 ? 'It becomes the leader.' : 'Not enough: 3 are needed.'}` };
});
D('c5-l6', 4, 'How far may the leader commit?', r => {
  const T = r.i(4, 9), len = r.i(5, 8), first = r.i(3, len), term = i => (i >= first ? T : T - 1 - (i < 3 ? 1 : 0)), m = [0, 1, 2, 3].map(() => r.i(1, len)), all = [len, ...m].sort((a, b) => b - a), med = all[2], ok = med >= first;
  return { q: `A Raft leader of term ${T} has ${len} entries. Entries 1 to ${first - 1} come from older terms, and ${first === len ? `entry ${len} is` : `entries ${first} to ${len} are`} from term ${T}. The four followers have the leader’s entries up to position ${m.join(', ')}. In term ${T} it has committed nothing so far. Up to which position may it commit now? Answer 0 if it may commit nothing.`, a: ok ? med : 0, l: 'position', hint: 'Which position do 3 of 5 have? And from which term is that entry?', sol: `Sorted with the leader: ${all.join(', ')}. The third one is ${med}: 3 machines have everything up to there. ${ok ? `Entry ${med} is from term ${T}: commit up to <b>${med}</b>, and all older ones with it.` : `But entry ${med} is from an older term, so counting copies is not enough: <b>0</b>. It must wait until an entry of term ${T} reaches a majority.`}`, miss: ok ? [[len, 'Only the leader and perhaps some followers have the last ones.']] : [[med, 'A majority has it, but it is from an older term. A machine with a newer last term could still overwrite it.']] };
});
D('c5-l10', 4, 'Which value must the proposer take?', r => {
  const V = r.sh(['red', 'blue', 'green']), k = r.i(0, 2), mine = V[2], n = r.i(20, 40), a = r.i(3, 18); let b = r.i(3, 18); if (a === b) return null;
  const ans = k === 0 ? [null, null, null] : k === 1 ? r.sh([[a, V[0]], null, null]) : r.sh([[a, V[0]], [b, V[1]], null]), hi = ans.filter(Boolean).sort((x, y) => y[0] - x[0])[0], w = hi ? hi[1] : mine;
  return { q: `Paxos with 5 voters. A proposer with number ${n} would like the value “${mine}”. Three voters promise and report what they have accepted last: ${ans.map((x, i) => `voter ${i + 1}: ${x ? `number ${x[0]}, “${x[1]}”` : 'nothing'}`).join('; ')}. Which value must it propose?`, o: V.map(v => [v, v === w, v === w ? 'Correct.' : hi ? (v === mine ? 'Its own wish counts only if nobody reports a value.' : 'Look for the report with the highest number, and not for the most frequent value.') : 'Nobody has reported this value.']), hint: 'Is any value reported? If yes: which report has the highest number?', sol: hi ? `The highest reported number is ${hi[0]}, so <b>${w}</b>. This value may already be chosen, and the proposer cannot rule it out.` : `Nobody reports anything, so it is free: <b>${w}</b>.` };
});
D('c5-l13', 4, 'Liars in the group', r => {
  const f = r.i(1, 8), n = 3 * f + 1, q = 2 * f + 1;
  return { q: `A Byzantine protocol must survive ${f} lying machine${f > 1 ? 's' : ''}. Give the smallest group, the quorum, and the number of machines that two quorums surely share.`, a: [n, q, f + 1], l: ['machines', 'quorum', 'shared'], hint: '3f + 1, 2f + 1, and the overlap 2 × quorum − n.', sol: `n = 3 × ${f} + 1 = <b>${n}</b>. Quorum = 2 × ${f} + 1 = <b>${q}</b>. Shared: 2 × ${q} − ${n} = <b>${f + 1}</b>, so at least one honest machine is among them.` };
});

/* Unit 6 */
D('c6-l2', 2, 'Nobody holds the lock', r => {
  const k = r.pick([3, 4, 5]), p = r.i(2, 12), L = k * p;
  return { q: `A lease lasts ${L} s and is renewed every ${p} s. The holder crashes. Between which two times does the lock stay blocked? (The renewal is instant.)`, a: [L - p, L], l: ['at least (s)', 'at most (s)'], hint: 'When was the last renewal, at the earliest and at the latest?', sol: `Crash just after a renewal: the full <b>${L} s</b>. Just before the next one: ${L} − ${p} = <b>${L - p} s</b>.` };
});
D('c6-l3', 2, 'Which writes get through?', r => {
  const b = r.i(5, 60), s = []; for (let i = 0; i < 6; i++) s.push(b + r.i(0, 4)); let hi = 0, n = 0; const t = s.map(x => { const ok = x >= hi; if (ok) { hi = x; n++; } return `${x} ${ok ? '✓' : '✗'}`; }); if (n === 6) return null;
  return { q: `A storage remembers the largest token and refuses smaller ones. Writes arrive with the tokens ${s.join(', ')}. How many are accepted?`, a: n, l: 'accepted', hint: 'Equal is allowed: one owner may write several times.', sol: `${t.join(' · ')}. Accepted: <b>${n}</b>.`, miss: [[6, 'Compare each one with the largest token so far.']] };
});
D('c6-l8', 4, 'Time that is left in Redlock', r => {
  const T = r.pick([4, 5, 8, 10, 15, 20, 30]) * 1000, e = r.i(2, 60) * 20, d = T * 0.01 + 2, got = r.i(3, 5), a = T - e - d;
  return { q: `A client asks 5 servers for a lock of ${fmt(T)} ms. ${got} say yes. The asking took ${fmt(e)} ms. The library takes off 1% of the lock time plus 2 ms for clock differences. For how many ms may the client work?`, a, l: 'ms', hint: 'Lock time minus asking time minus allowance.', sol: `${fmt(T)} − ${fmt(e)} − (${fmt(T * 0.01)} + 2) = <b>${fmt(a)} ms</b>. And if it sleeps inside this time, only the receiver can help.`, miss: [[T - e, 'The allowance for the clocks is missing.'], [T, 'The first server began to count at the beginning of the asking.']] };
});
D('c6-l9', 3, 'Alone in two-phase commit', r => {
  const c = r.pick([['has not voted yet', 0, 'Without its yes no commit can exist, so it may refuse alone.'], ['has voted <b>no</b>', 0, 'With one no the result can only be an abort.'], ['has voted <b>yes</b>, and nobody else knows a decision', 2, 'Both results are possible. It has given its word and must keep the locks.'], ['has voted <b>yes</b>, and another participant says: “I got the commit”', 1, 'The decision exists, and it is the same for all.'], ['has voted <b>yes</b>, and another participant says: “I have not voted yet, and now I vote no”', 0, 'So the coordinator can never have collected all votes.']]), o = ['It may abort', 'It may commit', 'It must wait'];
  return { q: `The coordinator of a two-phase commit cannot be reached. A participant ${c[0]}. What may it do?`, o: o.map((x, i) => [x, i === c[1], i === c[1] ? c[2] : 'Ask: which decisions can the coordinator still have written? ' + c[2]]), hint: 'Which decisions can the coordinator have written down?', sol: `<b>${o[c[1]]}.</b> ${c[2]}` };
});
D('c6-l10', 3, 'Undo a saga', r => {
  const S = r.sh([['table', 'kitchen', 'music', 'flowers'], ['truck', 'driver', 'ferry', 'store room'], ['hall', 'speaker', 'camera', 'tickets']])[0], k = r.i(2, 4), done = S.slice(0, k - 1), w = [...done].reverse(), txt = a => a.map(x => 'cancel ' + x).join(', then ');
  const opt = [txt(w), txt(done), txt([...S].reverse()), 'nothing, the transaction is rolled back by itself'].filter((x, i, a) => a.indexOf(x) === i);
  return { q: `A saga books in this order: ${S.join(', ')}. The step “${S[k - 1]}” is <b>refused</b> for good (a clear no). What must happen now?`, o: opt.map(x => [x, x === opt[0], x === opt[0] ? 'Backwards, and only what was done.' : x === txt(done) ? 'Go backwards: later steps may depend on earlier ones.' : x.startsWith('nothing') ? 'Each step was a finished local transaction. Nobody undoes it for you.' : 'Steps that never happened need no cancellation here.']), hint: 'Which steps were finished? In which order do you take them back?', sol: `Finished: ${done.join(', ')}. So <b>${opt[0]}</b>. (After a timeout in place of a clear no, the step itself would have to be cancelled as well.)` };
});

/* Unit 7 */
D('c7-l2', 2, 'Rounds of a rumour', r => {
  const n = r.pick([100, 500, 1000, 2000, 5000, 10000, 50000]), f = r.pick([1, 2, 3]), x = Math.log(n) / Math.log(f + 1), y = Math.log(n) / f, a = rd(x + y, 1);
  return { q: `Push gossip among ${fmt(n)} machines, each informed one tells ${f} other${f > 1 ? 's' : ''} per round. Estimate the rounds with log<sub>${f + 1}</sub> n + ln(n)/${f}. (1 decimal)`, a, l: 'rounds', hint: `log of n to the base ${f + 1} is ln(n)/ln(${f + 1}).`, sol: `ln ${fmt(n)} = ${fmt(Math.log(n), 2)}. First part: ${fmt(Math.log(n), 2)} / ${fmt(Math.log(f + 1), 3)} = ${fmt(x, 2)}. Second: ${fmt(y, 2)}. Sum: <b>${fmt(a, 1)}</b>.`, miss: [[rd(x, 1), 'The second phase is missing: reaching the last few.']] };
});
D('c7-l4', 3, 'Comparisons in a Merkle tree', r => {
  const k = r.i(6, 22), a = 1 + 2 * k;
  return { q: `Two copies compare their Merkle trees. Each has 2<sup>${k}</sup> = ${fmt(2 ** k)} buckets, and exactly one bucket differs. How many hashes are compared, with the root?`, a, l: 'hashes', hint: 'One at the top, two on each level below.', sol: `1 + 2 × ${k} = <b>${a}</b>.`, miss: [[k + 1, 'On each level you compare both children.'], [2 * k, 'Do not forget the root.']] };
});
D('c7-l5', 2, 'A machine dies, copies must move', r => {
  const m = r.pick([50, 100, 200, 250, 400]), c = r.pick([2, 3, 5]), per = r.i(4, 40) * c, s = m * per / c, g = r.pick([2, 5, 10, 20]);
  return { q: `${fmt(s)} shards of ${g} GB, ${c} copies each, are spread evenly over ${m} machines. One machine dies. How many GB must be copied anew?`, a: per * g, l: 'GB', hint: 'How many copies lay on this machine?', sol: `${fmt(s)} × ${c} / ${m} = ${per} copies. × ${g} GB = <b>${fmt(per * g)} GB</b>. If all others help, that is about ${fmt(per * g / (m - 1), 1)} GB for each.`, miss: [[rd(s / m * g, 2), `Count all ${c} copies of each shard.`]] };
});
D('c7-l7', 3, 'Reserve that is already running', r => {
  const z = r.i(2, 5), p = r.i(3, 20), need = p * (z - 1) * r.pick([1, 2]), per = need / (z - 1);
  return { q: `A service needs ${need} machines at the peak and runs in ${z} zones. One zone may fail, and nothing may have to be started then. How many machines must run in total?`, a: per * z, l: 'machines', hint: `${z - 1} zone${z > 2 ? 's' : ''} must carry everything.`, sol: `${need} / ${z - 1} = ${per} per zone. ${z} × ${per} = <b>${per * z}</b>, that is ${fmt(100 / (z - 1), 0)}% more than needed.`, miss: [[need, 'After the loss too few would run.']] };
});
D('c7-l8', 4, 'Next jump on the ring', r => {
  const me = r.i(0, 63), N = [me]; let g = 0; while (N.length < 9 && g++ < 300) { const x = r.i(0, 63); if (N.every(y => Math.min((x - y + 64) % 64, (y - x + 64) % 64) > 2)) N.push(x); } if (N.length < 8) return null;
  const d = x => (x - me + 64) % 64, ring = N.slice().sort((a, b) => d(a) - d(b)), succ = t => { const q = ring.find(x => d(x) >= t); return q === undefined ? me : q; }, fing = [1, 2, 4, 8, 16, 32].map(succ), key = r.i(0, 63); if (N.includes(key) || d(key) <= d(ring[1])) return null;
  const uniq = [...new Set(fing)].filter(x => x !== me), best = uniq.filter(x => d(x) < d(key)).pop(); if (uniq.length < 3 || best === undefined) return null;
  return { q: `Chord ring with 64 places. Machine N${me} has these fingers for +1, +2, +4, +8, +16, +32: ${fing.map(x => 'N' + x).join(', ')}. It searches for key ${key}. To which machine does it jump?`, o: uniq.map(x => ['N' + x, x === best, x === best ? 'The furthest one before the key.' : d(x) > d(key) ? 'It lies behind the key (going clockwise).' : 'Correct direction, but another finger gets nearer.']), hint: `Count clockwise from N${me}: the key is at distance ${d(key)}.`, sol: `Distances from N${me}: key ${d(key)}; ${uniq.map(x => `N${x} ${d(x)}`).join(', ')}. The furthest one before ${d(key)} is <b>N${best}</b>.` };
});
D('c7-l9', 4, 'Nearest by XOR', r => {
  const key = r.i(0, 31), s = new Set(); while (s.size < 4) { const x = r.i(0, 31); if (x !== key) s.add(x); } const m = [...s], b = x => x.toString(2).padStart(5, '0'), w = m.slice().sort((p, q) => (p ^ key) - (q ^ key))[0];
  return { q: `The key is ${key} = <code>${b(key)}</code>. Which machine is nearest in Kademlia?`, o: m.map(x => [`${x} = <code>${b(x)}</code>`, x === w, `XOR: ${b(x ^ key)} = ${x ^ key}.`]), hint: 'Look for the longest common beginning. If two are equal there, compare further.', sol: m.map(x => `${x}: ${x ^ key}`).join(' · ') + `. The smallest is <b>${w}</b>.` };
});
D('c7-l10', 4, 'Surrounded by chance', r => {
  const p = r.pick([10, 20, 25, 30, 40, 50]), k = r.i(2, 4), a = rd(100 * (p / 100) ** k, 2); if (a < 0.05) return null;
  return { q: `An attacker owns ${p}% of the machines. Numbers are random. Each key has ${k} copies. For what percentage of the keys does he hold all copies? (2 decimals)`, a, l: 'percent', hint: 'All must be his: multiply.', sol: `${p / 100}<sup>${k}</sup> = ${fmt((p / 100) ** k, 6)} = <b>${fmt(a, 2)}%</b>.`, miss: [[rd(100 * (1 - (1 - p / 100) ** k), 2), 'That is “at least one copy”.'], [p, 'That is a single copy.']] };
});

/* Unit 8 */
D('c8-l2', 3, 'One write over distance', r => {
  const n = r.pick([3, 5]), f = []; while (f.length < n - 1) { const x = r.i(2, 40) * 5; if (!f.includes(x)) f.push(x); } const c = r.i(0, 20) * 5, s = f.slice().sort((a, b) => a - b), q = s[Math.floor(n / 2) - 1];
  return { q: `A group of ${n} members. Round trips from the leader to the others: ${f.join(', ')} ms. The client needs ${c} ms to the leader and back. How long does a write take, without disks?`, a: c + q, l: 'ms', hint: `The leader has the entry itself. How many others are needed for ${majority(n)} of ${n}?`, sol: `${Math.floor(n / 2)} other${n > 3 ? 's' : ''} must answer: the ${n > 3 ? 'second fastest' : 'fastest'} takes ${q} ms. ${c} + ${q} = <b>${c + q} ms</b>.`, miss: [[c + s[s.length - 1], 'The leader does not wait for the slowest one.'], ...(n > 3 ? [[c + s[0], 'One answer gives 2 of 5. That is no majority.']] : [])] };
});
D('c8-l5', 3, 'How many calls at the same time?', r => {
  const n = r.i(3, 40) * 6000, m = r.pick([2, 5, 10]), ms = r.pick([100, 200, 250, 400, 500, 800]), rate = n / (m * 60), a = rate * ms / 1000; if (a !== Math.round(a)) return null;
  return { q: `${fmt(n)} jobs must be sent within ${m} minutes. One call takes ${ms} ms. How many calls must run at the same time?`, a, l: 'at once', hint: 'Rate times duration.', sol: `${fmt(n)} / ${m * 60} s = ${fmt(rate, 2)} per second. × ${ms / 1000} s = <b>${fmt(a)}</b>.`, miss: [[rate, 'That is the rate per second.']] };
});
}
