{
const { fmt, hash } = K, range = n => Array.from({ length: n }, (_, i) => i), RED = 'var(--red)';

/* ===== Unit 6: leaders, locks and leases ===== */
K.sort('s06_need', ['one atomic step is enough', 'doing it twice does no harm', 'one owner for a longer time'], [
  ['Sell the last seat; seats are rows in one database', 0, 'A conditional update checks and changes in one step.'],
  ['Give every user a different user name', 0, 'A unique constraint in the database decides.'],
  ['Make a small preview of a photo (the result is always the same file)', 1, 'Two workers write the same bytes. You lose some processor time, and nothing else.'],
  ['Set the status of a parcel to “delivered”', 1, 'Setting it a second time changes nothing.'],
  ['One program steers the telescope, for ten minutes', 2, 'A long activity in the real world. Two pilots at once would be a fight.'],
  ['One of 8 program copies changes a table in 200 steps', 2, 'Between the steps nobody else may start the same work. This needs an owner, and steps that can continue after a crash.'],
  ['Count up the number of visitors; the counter is one row', 0, '“Set n = n + 1” is a single step inside the database.']]);

K.fig('s06_lease', { h: 200, label: 'A lease on a time line: holder, lock service and the next one in line',
  s: [['ttl', 'The lease lasts', 5, 60, 5, 30, x => x + ' s'], ['r', 'The holder renews every', 5, 30, 5, 10, x => x + ' s'], ['p', 'Length of the freeze', 5, 70, 5, 45, x => x + ' s']], pick: [['m', 'At 42 s the holder', ['crashes for good', 'freezes, and then goes on'], 0]],
  draw(v, g) {
    const X = t => 110 + t * 3.8, T = 42, bad = v.r >= v.ttl, last = bad ? 0 : Math.floor(T / v.r) * v.r, end = last + v.ttl, back = v.m ? T + v.p : 999, over = v.m && back > end;
    ['holder A', 'lock service', 'B waits'].forEach((t, i) => g.px.text(100, 42 + i * 50, t, 'end', true));
    g.px.rect(X(0), 24, X(T) - X(0), 28, K.BLUE, 'A works', 0.5); if (v.m) { g.px.rect(X(T), 24, X(Math.min(back, 130)) - X(T), 28, K.MUTED, 'frozen', 0.2); g.px.text((X(T) + X(Math.min(back, 130))) / 2, 42, 'frozen', 'middle'); if (back < 122) g.px.rect(X(back), 24, X(Math.min(130, back + 14)) - X(back), 28, over ? RED : K.BLUE, 'A works again', 0.55); } else g.px.text(X(T) + 8, 42, '✗ crashed', 'start');
    g.px.rect(X(0), 74, X(Math.min(end, 130)) - X(0), 28, K.GREEN, 'lease of A', 0.35); if (!bad) range(Math.floor(T / v.r) + 1).forEach(i => g.px.line(X(i * v.r), 74, X(i * v.r), 102, K.GREEN, 2)); end < 25 ? g.px.text(X(end) + 6, 92, 'A until ' + end + ' s', 'start', true) : g.px.text(X(Math.min(end, 130)) - 6, 92, 'A until ' + end + ' s', 'end', true);
    const free = v.m && back <= end; if (!free && end < 126) g.px.rect(X(end), 124, X(130) - X(end), 28, K.ORANGE, 'B works', 0.5); if (!free && end < 105) g.px.text(X(end) + 6, 142, 'B from ' + end + ' s', 'start', true);
    g.px.line(X(0), 172, X(130), 172, K.MUTED, 1.2); [0, 30, 60, 90, 120].forEach(t => g.px.text(X(t), 190, t + ' s', 'middle'));
    if (bad) return ['The renewal comes too late', 'The lease ends after ' + v.ttl + ' s, and the first renewal is planned after ' + v.r + ' s. A loses the lock while it works. Renew after about a third of the lease.'];
    if (over) return [(back - end) + ' s after its lease ended, A wakes up and goes on writing', 'The lock service did everything right. A does not know that time has passed. Now two owners work, for as long as A does not look at its lease again.'];
    if (free) return ['The freeze was shorter than the rest of the lease', 'A was frozen until ' + back + ' s, and its lease ran until ' + end + ' s. Nobody noticed. This was luck: the length of a freeze has no limit.'];
    return ['Nobody works for ' + (end - T) + ' s', 'After a crash the rest of the lease must run out: between ' + (v.ttl - v.r) + ' and ' + v.ttl + ' s. A shorter lease means a faster change, more renewals, and more false losses.'];
  } });

K.seq('s06_pause', { label: 'A client pauses while it holds a lock', w: 720, actors: [['a', 'Worker A', 'client'], ['l', 'Lock service', 'service'], ['b', 'Worker B', 'client'], ['s', 'Storage', 'store']], scenes: [
  { t: 'Lock only', steps: [
    { from: 'a', to: 'l', msg: 'lock “plan”', say: 'Both workers want to change the heating plan of a school.' }, { from: 'l', to: 'a', msg: 'yours for 30 s', k: 'reply', say: 'A has the lock.' }, { at: 'a', msg: 'frozen for 50 s', k: 'crash', say: 'The machine of A stands still. A does not feel it.' },
    { from: 'b', to: 'l', msg: 'lock “plan”', say: 'After 30 s the lease has ended.' }, { from: 'l', to: 'b', msg: 'yours for 30 s', k: 'reply', say: 'Correct from the point of view of the lock service.' }, { from: 'b', to: 's', msg: 'plan = winter', say: 'B writes.' }, { from: 'a', to: 's', msg: 'plan = summer', bad: 1, say: 'A wakes up in the middle of its work and writes. The new plan is gone. Checking the lock right before the write only makes the window smaller.' }] },
  { t: 'Lock with a number', steps: [
    { from: 'l', to: 'a', msg: 'yours, number 7', k: 'reply', say: 'Every grant gets a number that is larger than all before: the fencing token.' }, { at: 'a', msg: 'frozen for 50 s', k: 'crash', say: 'The same freeze.' }, { from: 'l', to: 'b', msg: 'yours, number 8', k: 'reply', say: 'B gets the next number.' },
    { from: 'b', to: 's', msg: '8: plan = winter', say: 'Every write carries the number.' }, { at: 's', msg: 'largest seen = 8', say: 'The storage remembers it, together with the data.' }, { from: 'a', to: 's', msg: '7: plan = summer', say: 'A wakes up and writes.' }, { from: 's', to: 'a', msg: '7 < 8: refused', k: 'reply', say: 'The storage says no. A learns that its time is over. No clock was needed for this decision.' }] },
  { t: 'The gap that remains', steps: [
    { from: 'l', to: 'a', msg: 'yours, number 7', k: 'reply', say: '' }, { at: 'a', msg: 'frozen', k: 'crash', say: '' }, { from: 'l', to: 'b', msg: 'yours, number 8', k: 'reply', say: '' }, { from: 'b', to: 's', msg: 'read plan', say: 'B reads first and thinks. It has not written anything yet.' }, { from: 'a', to: 's', msg: '7: plan = summer', bad: 1, say: 'A wakes up. The storage has not seen number 8, so it accepts 7.' },
    { from: 'b', to: 's', msg: '8: plan = old + 1 °C', bad: 1, say: 'B writes a result based on what it read before. The change of A is lost. Cure: B announces its number at the storage before it reads, or its write also says which version it has read.' }] }] });

K.trace('s06_store', { code: `def write(name, data, token):
    with row_lock(name):
        if token < highest.get(name, 0):
            return 'refused'
        highest[name] = token  # on disk
        files[name] = data  # both, or none
        return 'ok'`, steps: [
  { line: [1, 3], vars: { call: 'write(plan, A1, 7)', 'highest[plan]': '0', plan: '–' }, say: 'Worker A writes with token 7. Nothing larger was seen.' }, { line: [5, 6, 7], vars: { 'highest[plan]': '7', plan: 'A1' }, say: 'Token and data are stored together. If only one of them survived a crash, the check would lie later.' },
  { line: [3, 5, 6], vars: { call: 'write(plan, A2, 7)', 'highest[plan]': '7', plan: 'A2' }, say: 'The same owner writes again with the same token. Equal must be allowed, because one owner writes many times.' }, { line: [5, 6], vars: { call: 'write(plan, B1, 8)', 'highest[plan]': '8', plan: 'B1' }, say: 'The next owner arrives.' },
  { line: [3, 4], vars: { call: 'write(plan, A3, 7)', result: 'refused', 'highest[plan]': '8', plan: 'B1' }, say: 'The late write of A. 7 is smaller than 8.' }, { line: [3, 5, 6], vars: { call: 'write(menu, C1, 3)', result: 'ok', 'highest[menu]': '3' }, say: 'Another file has its own counter, if it is protected by another lock.' }] });

K.seq('s06_dns', { label: 'Two workers bring plans into an address table', w: 720, actors: [['p', 'Planner', 'service'], ['a', 'Worker 1', 'worker'], ['b', 'Worker 2', 'worker'], ['t', 'Address table', 'store']], scenes: [
  { t: 'Check too early', steps: [
    { from: 'p', to: 'a', msg: 'plan 5', say: 'The planner writes numbered plans. Any worker may carry them out.' }, { from: 'a', to: 't', msg: 'your version? 4', say: 'Worker 1 checks: 5 is newer than 4 ✓' }, { at: 'a', msg: 'very slow today', k: 'crash', say: 'Now worker 1 needs very long.' }, { from: 'p', to: 'b', msg: 'plan 9', say: 'Meanwhile new plans were made.' },
    { from: 'b', to: 't', msg: 'write plan 9', say: 'Worker 2 is quick. The table is up to date.' }, { from: 'a', to: 't', msg: 'write plan 5', bad: 1, say: 'Worker 1 goes on. Its check is long out of date. The old plan replaces the new one.' }, { from: 'b', to: 't', msg: 'clean up: delete plan 5', bad: 1, say: 'Worker 2 tidies away everything that is much older than 9. That includes the plan that is in use now. The table is empty.' }] },
  { t: 'The table checks', steps: [
    { from: 'p', to: 'a', msg: 'plan 5', say: 'The same start.' }, { at: 'a', msg: 'very slow today', k: 'crash', say: '' }, { from: 'p', to: 'b', msg: 'plan 9', say: '' }, { from: 'b', to: 't', msg: 'set 9 if version < 9', say: 'Check and write in one step, at the table.' }, { from: 't', to: 'b', msg: 'ok', k: 'reply', say: '' },
    { from: 'a', to: 't', msg: 'set 5 if version < 5', say: 'The late worker.' }, { from: 't', to: 'a', msg: 'no: I have 9', k: 'reply', say: 'Refused. The plan number is a fencing token.' }, { from: 'b', to: 't', msg: 'delete plans not in use', say: 'And the cleaner asks the table what is in use. It does not guess from the age.' }] }] });

K.fig('s06_lead', { h: 175, label: 'Times of a leader election with a lease', s: [['L', 'Others wait before they take over', 5, 60, 1, 15, x => x + ' s'], ['R', 'The leader gives up without renewal after', 2, 60, 1, 10, x => x + ' s'], ['f', 'The leader is frozen for', 0, 60, 1, 0, x => x + ' s']],
  draw(v, g) {
    const X = t => 120 + t * 7.4, stop = Math.max(v.R, v.f), take = v.L, over = stop > take;
    g.px.text(110, 42, 'old leader', 'end', true); g.px.text(110, 92, 'new leader', 'end', true); g.px.rect(X(0), 24, X(Math.min(stop, 66)) - X(0), 28, over ? RED : K.BLUE, 'acts as leader', 0.45); if (v.f) g.px.rect(X(0), 24, X(v.f) - X(0), 28, K.MUTED, 'frozen', 0.3);
    g.px.rect(X(take), 74, X(66) - X(take), 28, K.ORANGE, 'acts as leader', 0.5); g.px.line(X(0), 122, X(66), 122, K.MUTED, 1.2); [0, 15, 30, 45, 60].forEach(t => g.px.text(X(t), 140, t + ' s', 'middle')); g.px.text(X(0), 164, '0 = last successful renewal, after that the leader cannot reach the lock store', 'start', false, 12);
    return [over ? 'Two leaders for up to ' + (stop - take) + ' s' : 'No leader for about ' + (take - stop) + ' s, and never two',
      over ? (v.f > take ? 'The old leader was frozen and could not give up in time. The first thing it does after waking may be a write. Timers cannot prevent this. Only a number that is checked by the receiver can.' : 'The leader may keep its role longer than the others wait. This setting is simply wrong.') : 'The distance between the two times is the safety margin: ' + (v.L - v.R) + ' s for differences in clock speed and for short pauses.' + (v.f > v.R ? ' The freeze has used up a part of it.' : '')];
  } });

K.fig('s06_herd', { h: 150, label: 'Clients that wait for one lock', s: [['n', 'Clients waiting', 2, 1000, 1, 200]], pick: [['m', 'Each client watches', ['the lock itself', 'only the client in front of it'], 0]],
  draw(v, g) {
    const k = Math.min(9, v.n), y = 95; g.px.rect(24, y - 16, 62, 32, K.GREEN, 'the lock', 0.4); g.px.text(55, y + 5, 'lock', 'middle', true);
    range(k).forEach(i => { const x = 130 + i * 54; g.px.dot(x, y, 15, K.BLUE); g.px.text(x, y + 34, i === k - 1 && v.n > 9 ? '… ' + v.n : i + 1, 'middle'); if (v.m) g.px.arrow(x - 17, y - 8, x - 36, y - 8, K.ORANGE, 2); else { g.px.line(x, y - 18, x, 32 + 0 * i, K.ORANGE, 1.2); } });
    if (!v.m) { g.px.line(55, 32, 130 + (k - 1) * 54, 32, K.ORANGE, 1.2); g.px.arrow(55, 32, 55, y - 20, K.ORANGE, 2); }
    const total = v.m ? v.n : v.n * (v.n + 1) / 2;
    return [v.m ? 'One release wakes 1 client' : 'One release wakes ' + v.n + ' clients, and ' + (v.n - 1) + ' of them for nothing', 'Until all ' + v.n + ' have had their turn: ' + K.big(total) + ' notifications' + (v.m ? '. The queue is also fair: first come, first served.' : ', and nearly every one is followed by a new request to the store. This rush is called the herd effect.')];
  } });
K.order('s06_recipe', ['Create a node under /lock that disappears with your session and gets the next number', 'List all nodes under /lock and sort them by number', 'If yours is the smallest: you hold the lock, start working', 'If not: watch only the node directly in front of yours', 'When that node disappears: list again, because its owner may have died while waiting', 'When your work is done: delete your node']);

K.fig('s06_redlock', { h: 165, label: 'Five independent lock servers', s: [['ttl', 'The lock is asked for', 1, 60, 1, 12, x => x + ' s'], ['e', 'Asking all servers took', 0, 8000, 100, 400, x => x + ' ms']], pick: [['m', 'Then', ['nothing special happens', 'the clock of server 3 jumps forward', 'client A sleeps past the end'], 0], ['w', 'A reached servers', ['1, 2, 3', '1, 2, 3, 4', 'all five'], 0]],
  draw(v, g) {
    const got = 3 + v.w, drift = v.ttl * 10 + 2, valid = v.ttl * 1000 - v.e - drift, lost = v.m === 1, B = i => v.m === 2 || i >= got || (lost && i === 2);
    range(5).forEach(i => { const x = 44 + i * 114, a = i < got && !(lost && i === 2) && v.m !== 2; g.px.rect(x, 30, 96, 70, B(i) && v.m ? K.ORANGE : a ? K.BLUE : K.MUTED, null, 0.35); g.px.text(x + 48, 22, 'server ' + (i + 1), 'middle'); g.px.text(x + 48, 62, B(i) && v.m ? 'key of B' : a ? 'key of A' : 'free', 'middle', true); if (lost && i === 2) g.px.text(x + 48, 84, 'clock jumped', 'middle', false, 12); });
    const b = range(5).filter(B).length, two = v.m && b >= 3; g.px.text(44, 134, 'A may work for ' + v.ttl + ' s − ' + fmt(v.e / 1000, 1) + ' s − ' + fmt(drift / 1000, 3) + ' s (allowance for clocks) = ' + (valid > 0 ? fmt(valid / 1000, 3) + ' s' : 'nothing'), 'start', true);
    if (valid <= 0) return ['A must give the lock back', 'Asking took longer than the lock lasts.'];
    if (!v.m) return ['A holds a majority: ' + got + ' of 5', 'A counts from the moment before its first question and takes off an allowance for clock differences.'];
    if (v.m === 1) return [two ? 'Two owners: A believes in 1, 2, 3 and B has 3, 4, 5' : 'This time B gets only ' + b + ' server' + (b === 1 ? '' : 's') + ', no majority', two ? 'Server 3 ended the lock of A too early, by its own clock. No client did anything wrong.' : 'More than the minimum of answers helps against one bad clock. You cannot count on getting them.'];
    return ['Two owners: A woke up and does not know that the time is over', 'All keys of A have ended correctly, and B has all five. More lock servers do not help here. This case is the same as with a single server.'];
  } });

K.seq('s06_2pc', { label: 'One transaction over two databases', w: 700, actors: [['c', 'Coordinator', 'service'], ['t', 'Train database', 'db'], ['h', 'Hotel database', 'db'], ['o', 'Other clients', 'client']], scenes: [
  { t: 'Both say yes', steps: [
    { from: 'c', to: 't', msg: 'prepare: seat 14', say: 'Phase 1: “Can you do it, whatever happens?”' }, { from: 'c', to: 'h', msg: 'prepare: room 3', say: '' }, { from: 't', to: 'c', msg: 'yes (on disk, locked)', k: 'reply', say: 'A yes is a promise. The change is on disk, the row is locked, and the database gives up its right to change its mind.' }, { from: 'h', to: 'c', msg: 'yes (on disk, locked)', k: 'reply', say: '' },
    { at: 'c', msg: 'write: COMMIT', say: 'The decision. This one disk write is the moment at which the transaction becomes true.' }, { from: 'c', to: 't', msg: 'commit', say: 'Phase 2. From here on it is only a matter of telling them, as often as necessary.' }, { from: 'c', to: 'h', msg: 'commit', say: 'Both finish and release their locks.' }] },
  { t: 'One says no', steps: [
    { from: 'c', to: 't', msg: 'prepare: seat 14', say: '' }, { from: 'c', to: 'h', msg: 'prepare: room 3', say: '' }, { from: 't', to: 'c', msg: 'yes', k: 'reply', say: '' }, { from: 'h', to: 'c', msg: 'no: room is taken', k: 'reply', say: 'A single no is enough. No answer in time counts as no, too.' }, { from: 'c', to: 't', msg: 'abort', say: 'The train database undoes its change. Nothing has happened.' }] },
  { t: 'The blocking window', steps: [
    { from: 't', to: 'c', msg: 'yes', k: 'reply', say: 'Both have promised.' }, { from: 'h', to: 'c', msg: 'yes', k: 'reply', say: '' }, { at: 'c', msg: 'dead', k: 'crash', say: 'The coordinator dies. Has it decided? Nobody else can know.' }, { at: 't', msg: 'commit? abort? …', say: 'It promised “yes”, so it may not abort alone. Perhaps the hotel was already told to commit. It may not commit either: perhaps the hotel said no.' },
    { from: 't', to: 'h', msg: 'do you know?', say: 'Asking each other helps only if one of them knows the decision, or has not voted yet.' }, { from: 'o', to: 't', msg: 'seat 14?', k: 'lost', bad: 1, say: 'The row stays locked until the coordinator returns and reads its log. This can take hours.' }] }] });

K.seq('s06_saga', { label: 'A trip in four local steps', w: 740, actors: [['s', 'Trip service', 'service'], ['t', 'Train', 'service'], ['h', 'Hotel', 'service'], ['p', 'Payment', 'service']], scenes: [
  { t: 'All goes well', steps: [
    { at: 's', msg: 'note: trip 9, step 1', say: 'The trip service writes every step to its own table before and after it happens.' }, { from: 's', to: 't', msg: 'reserve seat (trip 9)', say: 'Local transaction 1. It is finished and visible at once.' }, { from: 's', to: 'h', msg: 'reserve room (trip 9)', say: 'Local transaction 2.' }, { from: 's', to: 'p', msg: 'charge card (trip 9)', say: 'Local transaction 3.' }, { at: 's', msg: 'note: trip 9 booked', say: 'No locks were held between the steps.' }] },
  { t: 'Step 3 fails', steps: [
    { from: 's', to: 't', msg: 'reserve seat (trip 9)', say: '' }, { from: 's', to: 'h', msg: 'reserve room (trip 9)', say: '' }, { from: 's', to: 'p', msg: 'charge card (trip 9)', say: '' }, { from: 'p', to: 's', msg: 'refused', k: 'reply', say: 'A clear no. (A timeout would not be a no. Then the saga must ask again.)' }, { at: 's', msg: 'note: going back', say: 'From now on the direction is backwards, also after a crash.' },
    { from: 's', to: 'h', msg: 'cancel room (trip 9)', say: 'Compensation, in the opposite order. It is a new action, not a rollback: others may have seen the reservation.' }, { from: 's', to: 't', msg: 'cancel seat (trip 9)', say: 'Compensations must work in the end, so they are repeated until they do.' }] },
  { t: 'The crash in between', steps: [
    { from: 's', to: 't', msg: 'reserve seat (trip 9)', say: '' }, { at: 's', msg: 'dead', k: 'crash', say: 'The trip service dies before it has noted the answer.' }, { at: 's', msg: 'back: step 1 is open', k: 'back', say: 'A new copy reads the table and finds an open step.' }, { from: 's', to: 't', msg: 'reserve seat (trip 9)', say: 'It simply repeats the step.' }, { from: 't', to: 's', msg: 'done already: seat 14', k: 'reply', say: 'The name of the trip makes the repeat harmless. Every step and every compensation needs this.' }] }] });

K.seq('s06_groups', { label: 'Two-phase commit between two consensus groups', w: 700, actors: [['c', 'Client', 'client'], ['a', 'Group A (3 copies)', 'store'], ['b', 'Group B (3 copies)', 'store']], scenes: [
  { t: 'Normal', steps: [
    { from: 'c', to: 'a', msg: 'move 10 from A to B', say: 'Group A plays the coordinator for this transaction.' }, { from: 'a', to: 'b', msg: 'prepare', say: '' }, { at: 'b', msg: 'log: prepared', say: 'The promise is an entry in the log of B, on a majority. It survives the death of any single machine.' }, { from: 'b', to: 'a', msg: 'yes', k: 'reply', say: '' }, { at: 'a', msg: 'log: COMMIT', say: 'The decision is an entry in the log of A.' }, { from: 'a', to: 'c', msg: 'done', k: 'reply', say: '' }, { from: 'a', to: 'b', msg: 'commit', k: 'async', say: 'B releases its locks.' }] },
  { t: 'The leader of A dies', steps: [
    { at: 'b', msg: 'log: prepared', say: 'B has promised and waits.' }, { from: 'b', to: 'a', msg: 'yes', k: 'reply', say: '' }, { at: 'a', msg: 'leader dead', k: 'crash', say: 'The same moment that blocked everything before.' }, { at: 'a', msg: 'new leader, same log', k: 'back', say: 'After a second or two another copy leads group A. It finds the open transaction in the log.' }, { from: 'a', to: 'b', msg: 'commit (or abort)', say: 'No decision in the log means that nobody was told anything, so it may choose. The window shrinks from hours to seconds.' }] }] });

/* ===== Unit 7: spreading the news ===== */
K.anim('s06_rumour', { h: 215, every: 700, label: 'A rumour spreads through a crowd', s: [['n', 'People', 20, 200, 20, 100], ['f', 'Each one tells … others per round', 1, 4, 1, 1]], pick: [['m', 'Talk', ['push: those who know tell others', 'push and pull: also ask “any news?”'], 0]],
  start: v => ({ k: range(v.n).map(i => i === 0), r: 0, h: [1] }),
  tick(s, v) { const nx = s.k.slice(); s.r++; range(v.n).forEach(i => range(v.f).forEach(j => { const o = hash('r' + s.r + ':' + i + ':' + j, 3) % v.n; if (s.k[i]) nx[o] = true; if (v.m && s.k[o]) nx[i] = true; })); s.k = nx; s.h.push(nx.filter(Boolean).length); },
  draw(v, g, s) { const c = 25; s.k.forEach((k, i) => g.px.dot(28 + (i % c) * 23.4, 20 + Math.floor(i / c) * 23, 8, k ? K.ORANGE : K.MUTED, k ? 'knows' : 'does not know')); const n = s.k.filter(Boolean).length; g.px.text(20, 208, 'know it per round: ' + s.h.slice(0, 16).join(', ') + (s.h.length > 16 ? ' …' : ''), 'start', true);
    return ['Round ' + s.r + ': ' + n + ' of ' + v.n + ' know it', n === v.n ? 'Everybody knows. Nobody had a list of who had already heard it, and nobody was in charge.' : n < v.n / 4 ? 'At the start the number multiplies in every round: nearly everybody who is told is new.' : 'Now many calls go to people who know it already. The last few take longest' + (v.m ? ', but with pull they find out by asking.' : '.')]; } });

K.fig('s06_gossipmath', { h: 220, label: 'Share of machines that know the news, per round', s: [['p', 'Machines (power of ten)', 1, 6, 1, 3, x => K.big(10 ** x)], ['f', 'Contacts per round', 1, 5, 1, 2], ['t', 'One round every', 100, 2000, 100, 500, x => x + ' ms']], pick: [['m', 'Way', ['push', 'push and pull'], 0]],
  draw(v, g) {
    const n = 10 ** v.p, pts = [[0, 1 / n]]; let x = 1 / n, r = 0; while (1 - x > 0.5 / n && r < 60) { const a = Math.exp(-v.f * x), b = v.m ? (1 - x) ** v.f : 1; x = 1 - (1 - x) * a * b; r++; pts.push([r, x]); }
    g.axes({ x: [0, 26], y: [0, 1], xt: [0, 5, 10, 15, 20, 25], yt: [0, 0.5, 1], xl: 'round', yl: 'share that knows' }); g.path(pts.filter(p => p[0] <= 26), K.BLUE, 2.5); pts.filter(p => p[0] <= 26).forEach(p => g.dot(p[0], p[1], K.BLUE, 3.5));
    return ['After about ' + r + ' rounds everybody knows: ' + fmt(r * v.t / 1000, 1) + ' s', 'Each machine sends ' + fmt(v.f * 1000 / v.t, 1) + ' messages per second, for 10 machines or for a million. If everybody told everybody directly in each round, it would be ' + K.big((n - 1) * 1000 / v.t) + ' per machine and second. (Average model, without lost messages.)'];
  } });

K.seq('s06_swim', { label: 'SWIM: finding dead members without a boss', w: 700, actors: [['a', 'A', 'service'], ['b', 'B', 'service'], ['c', 'C', 'service'], ['r', 'all others', 'service']], scenes: [
  { t: 'Broken path', steps: [
    { from: 'a', to: 'c', msg: 'ping', k: 'lost', say: 'In each period every machine picks one random member and pings it.' }, { from: 'a', to: 'b', msg: 'please ping C for me', say: 'No answer. Before A accuses C, it asks some helpers to try from their side.' }, { from: 'b', to: 'c', msg: 'ping', say: 'B has another path.' }, { from: 'c', to: 'b', msg: 'ack', k: 'reply', say: 'C is fine.' }, { from: 'b', to: 'a', msg: 'C answered', k: 'reply', say: 'Only the path from A to C is broken. No alarm.' }] },
  { t: 'Really dead', steps: [
    { from: 'a', to: 'c', msg: 'ping', k: 'lost', say: '' }, { from: 'a', to: 'b', msg: 'please ping C for me', say: '' }, { from: 'b', to: 'c', msg: 'ping', k: 'lost', say: 'The helper gets no answer either.' }, { from: 'a', to: 'r', msg: 'C is suspect (life 3)', k: 'async', say: 'A does not say “dead”. It says “suspect”. The news travels along with the normal pings.' }, { at: 'r', msg: 'wait some seconds', say: 'Time for C to defend itself.' }, { from: 'b', to: 'r', msg: 'C is dead (life 3)', k: 'async', say: 'No protest came. Now C is removed from everybody’s list.' }] },
  { t: 'Slow, but alive', steps: [
    { from: 'a', to: 'c', msg: 'ping', k: 'lost', say: '' }, { from: 'a', to: 'r', msg: 'C is suspect (life 3)', k: 'async', say: '' }, { from: 'r', to: 'c', msg: '… C is suspect (life 3)', k: 'async', say: 'C hears the rumour about itself.' }, { at: 'c', msg: 'life 3 → 4', say: 'Only C may raise its own number.' }, { from: 'c', to: 'r', msg: 'C is alive (life 4)', k: 'async', say: 'A higher number beats the older rumour, whatever order they arrive in. It is a small logical clock.' }] }] });

K.fig('s06_merkle', { h: 215, label: 'Two copies compare their hash trees', s: [['a', 'First bucket that differs', 1, 16, 1, 6], ['b', 'Second one (0 = none)', 0, 16, 1, 0]],
  draw(v, g) {
    const bad = [v.a, v.b].filter(x => x > 0).map(x => x - 1), diff = (l, i) => bad.some(b => b >> (4 - l) === i), cmp = (l, i) => l === 0 || diff(l - 1, i >> 1); let n = 0; const X = (l, i) => 34 + (i + 0.5) * 552 / 2 ** l, Y = l => 26 + l * 40;
    range(5).forEach(l => range(2 ** l).forEach(i => { if (l) g.px.line(X(l - 1, i >> 1), Y(l - 1) + 9, X(l, i), Y(l) - 9, cmp(l, i) ? K.ORANGE : K.SOFT, 1.5); }));
    range(5).forEach(l => range(2 ** l).forEach(i => { const c = cmp(l, i), d = diff(l, i); if (c) n++; g.px.dot(X(l, i), Y(l), 11, !c ? K.SOFT : d ? K.ORANGE : K.GREEN, !c ? 'never compared' : d ? 'different' : 'equal: everything below is equal, too'); if (c) g.px.text(X(l, i), Y(l) + 4, d ? '≠' : '=', 'middle', true); }));
    range(16).forEach(i => g.px.text(X(4, i), 210, i + 1, 'middle', bad.includes(i), 11));
    return [n + ' hashes compared, ' + new Set(bad).size + ' of 16 buckets sent', 'Equal hash (=): everything below is equal, stop. Different (≠): look at both children. With a million buckets, one difference costs 1 + 2 × 20 = 41 comparisons.'];
  } });

K.flow('s06_map', { w: 680, h: 330, label: 'A map of shards, its owner, and the machines that use it', nodes: { p: [90, 60, 'Planner', 'worker', 'one leader'], m: [330, 60, 'Map store', 'db', '3 copies'], c: [70, 230, 'Client', 'client'], r: [250, 230, 'Router', 'service', 'has a copy'], a: [560, 150, 'Machine A', 'store'], b: [560, 280, 'Machine B', 'store'] },
  edges: ['c>r', 'r>a', 'r>b', 'p>m', ['m>r', { dash: 1 }]], scenes: [
    { t: 'Normal day', steps: [{ t: 'The map is already there', go: 'm>r', msg: 'map 7', say: 'The router got the map when it started, and keeps it in memory.', note: { r: 'map 7', a: 'shards 1, 2', b: 'shard 3' } }, { t: 'A request', go: 'c>r', msg: 'key kiwi', say: 'The key belongs to shard 2. No question to the map store.' }, { t: 'Straight to the owner', go: 'r>a', msg: 'kiwi (map 7)', say: 'The request says which version of the map it used.' }] },
    { t: 'The map changes', steps: [{ t: 'Move shard 2', go: 'p>m', msg: 'map 8', say: 'The planner has moved shard 2 to machine B and writes a new version, on the condition that the old one was 7.', note: { m: 'map 8', r: 'map 7', a: 'shard 1', b: 'shards 2, 3' } }, { t: 'An old router', go: 'r>a', msg: 'kiwi (map 7)', say: 'The router has not heard of it yet and asks the old owner.', bad: 1 }, { t: 'The owner refuses', go: 'a>r', msg: 'not mine, see map 8', say: 'Machine A knows what it owns. It does not answer from old data. This check makes old maps harmless.' }, { t: 'Refresh', go: 'm>r', msg: 'map 8', say: 'The router loads the new version.', note: { r: 'map 8' } }, { t: 'Second try', go: 'r>b', msg: 'kiwi (map 8)', say: 'One extra round trip for one request, once.' }] },
    { t: 'Planner and store down', steps: [{ t: 'Nobody can change the map', go: 'c>r', msg: 'key kiwi', down: ['p', 'm'], say: 'The planner is dead and the map store has no majority.', note: { r: 'map 8' } }, { t: 'And nobody needs to', go: 'r>b', msg: 'kiwi (map 8)', say: 'The last map stays valid, because only a planner could have changed it. Reading and writing go on. Moving shards and replacing machines must wait.' }] }] });

K.seq('s06_watch', { label: 'Reading a list and then following its changes', w: 640, actors: [['c', 'Service', 'client'], ['s', 'Store', 'store'], ['w', 'Somebody else', 'client']], scenes: [
  { t: 'With a gap', steps: [
    { from: 'c', to: 's', msg: 'list all printers', say: 'The service wants to keep an up-to-date list in memory.' }, { from: 's', to: 'c', msg: 'P1, P2', k: 'reply', say: '' }, { from: 'w', to: 's', msg: 'add P3', say: 'Exactly now something changes.' }, { from: 'c', to: 's', msg: 'watch from now on', say: 'The watch begins after the change.' }, { at: 'c', msg: 'P3 is never seen', bad: 1, say: 'The gap between reading and watching lost an event. The list stays wrong until the next restart.' }] },
  { t: 'With a revision', steps: [
    { from: 'c', to: 's', msg: 'list all printers', say: '' }, { from: 's', to: 'c', msg: 'P1, P2 at revision 50', k: 'reply', say: 'Every change in the store raises one common number, the revision.' }, { from: 'w', to: 's', msg: 'add P3 (rev. 51)', say: '' }, { from: 'c', to: 's', msg: 'watch from revision 51', say: '“Tell me everything after what I have read.”' }, { from: 's', to: 'c', msg: '51: add P3', k: 'async', say: 'Nothing can fall into the gap, however late the watch starts.' }] },
  { t: 'Away for too long', steps: [
    { at: 'c', msg: 'offline for 2 hours', k: 'crash', say: 'The service has seen everything up to 51.' }, { from: 'c', to: 's', msg: 'watch from revision 52', say: '' }, { from: 's', to: 'c', msg: 'gone: oldest is 900', k: 'reply', say: 'The store keeps old events only for a while.' }, { from: 'c', to: 's', msg: 'list all printers', say: 'So the service starts again with a full list.' }, { from: 's', to: 'c', msg: 'P1, P4 at revision 973', k: 'reply', say: 'It must compare this list with its own and also remove what is gone. Then it watches from 974.' }] }] });

K.order('s06_boot', ['Every machine starts with a short list of addresses from its own disk', 'The three map store machines find each other with this list', 'They elect a leader and load their state from disk', 'The name service and the service for passwords start, using the map store', 'All other services start and register themselves', 'User traffic is let in, first a little, then all']);

const CH = [2, 9, 14, 20, 27, 33, 41, 48, 55, 60], M = 64, succ = k => CH.find(n => n >= k % M) ?? CH[0], inside = (x, a, b) => a < b ? x > a && x <= b : x > a || x <= b;
const chordPath = (s, k, fast) => { const p = [s]; let n = s; for (let i = 0; i < 70; i++) { const nx = succ(n + 1); if (k === n) break; if (inside(k, n, nx)) { p.push(nx); break; } let c = nx; if (fast) for (let j = 5; j >= 0; j--) { const f = succ(n + 2 ** j); if (f !== n && inside(f, n, (k + M - 1) % M)) { c = f; break; } } p.push(c); n = c; } return p; };
K.fig('s06_chord', { h: 330, label: 'A ring with 64 places and 10 machines', s: [['s', 'Start at machine', 0, 9, 1, 0, x => 'N' + CH[x]], ['k', 'Search for key', 0, 63, 1, 52]], pick: [['m', 'Each machine knows', ['machines at distance 1, 2, 4, 8, 16, 32 (fingers)', 'only its next neighbour'], 0]],
  draw(v, g) {
    const P = (id, r) => [310 + r * Math.sin(id / M * 2 * Math.PI), 165 - r * Math.cos(id / M * 2 * Math.PI)], path = chordPath(CH[v.s], v.k, v.m === 0), pts = range(65).map(i => P(i, 118)); pts.slice(1).forEach((q, i) => g.px.line(pts[i][0], pts[i][1], q[0], q[1], K.MUTED, 1.2));
    if (v.m === 0) range(6).forEach(j => { const f = succ(CH[v.s] + 2 ** j), [a, b] = P(CH[v.s], 110), [c, d] = P(f, 110); if (f !== CH[v.s]) g.px.line(a, b, c, d, K.SOFT, 1.5); });
    path.slice(1).forEach((n, i) => { const [a, b] = P(path[i], 106), [c, d] = P(n, 106); g.px.arrow(a, b, c, d, K.ORANGE, 2.5); });
    CH.forEach(n => { const [x, y] = P(n, 118), [a, b] = P(n, 140), on = path.includes(n); g.px.dot(x, y, on ? 9 : 7, n === path[path.length - 1] ? K.GREEN : on ? K.ORANGE : K.BLUE); g.px.text(a, b + 5, 'N' + n, 'middle', on); }); const [kx, ky] = P(v.k, 92); if (!CH.includes(v.k)) { g.px.dot(...P(v.k, 118), 4, RED); g.px.text(kx, ky + 4, 'key ' + v.k, 'middle', true, 12); }
    const h = path.length - 1; return ['Key ' + v.k + ' lives on N' + path[path.length - 1] + ', found after ' + h + ' step' + (h === 1 ? '' : 's'), path.map(n => 'N' + n).join(' → ') + '. ' + (v.m === 0 ? 'Each jump goes as far as possible without passing the key, so the remaining distance at least halves.' : 'Around the ring one by one. With a million machines that would be 500,000 steps on average.')];
  } });

const KN = [1, 6, 9, 13, 14, 18, 21, 23, 26, 28, 30], bin = x => x.toString(2).padStart(5, '0'), top = d => d ? Math.floor(Math.log2(d)) : -1;
K.fig('s06_kad', { label: 'A Kademlia search in a small space of 5 bits', s: [['s', 'Start at machine', 0, 10, 1, 0, x => KN[x] + ' = ' + bin(KN[x])], ['k', 'Search for key', 0, 31, 1, 22, x => x + ' = ' + bin(x)]],
  draw(v, g) {
    let n = KN[v.s]; const best = KN.reduce((a, b) => (b ^ v.k) < (a ^ v.k) ? b : a), rows = [];
    for (let i = 0; i < 7; i++) { const d = n ^ v.k, same = 5 - (top(d) + 1); rows.push([i ? 'step ' + i : 'start', n, '<code>' + bin(n) + '</code>', '<code>' + bin(d) + '</code> = ' + d, same]); if (n === best) break; const lvl = top(d), bucket = KN.filter(x => x !== n && top(x ^ n) === lvl), pool = bucket.length ? bucket : KN.filter(x => x !== n && (x ^ v.k) < d); n = bucket.length ? bucket[hash('b' + n + lvl, 1) % bucket.length] : pool.sort((a, b) => (a ^ v.k) - (b ^ v.k))[0]; }
    g.table(['', 'machine', 'in bits', 'distance = machine XOR key', 'leading bits that agree'], rows);
    return ['Closest machine: ' + best + ', after ' + (rows.length - 1) + ' step' + (rows.length === 2 ? '' : 's'), 'Key in bits: ' + bin(v.k) + '. Each machine knows at least one contact in every other part of the tree, here only one per part. So a step normally fixes at least one more leading bit.'];
  } });

K.fig('s06_eclipse', { label: 'An attacker joins a public hash table', s: [['h', 'Honest machines', 100, 20000, 100, 5000, x => fmt(x)], ['a', 'Machines of the attacker', 0, 20000, 10, 1000, x => fmt(x)], ['k', 'Copies of each key (nearest machines)', 1, 20, 1, 8]], pick: [['m', 'Machine numbers are', ['random and checked', 'chosen freely by the machine'], 0]],
  draw(v, g) {
    const sh = v.a / (v.a + v.h), all = v.m ? (v.a >= v.k ? 1 : 0) : sh ** v.k, any = v.m ? (v.a ? 1 : 0) : 1 - (1 - sh) ** v.k, pc = x => x === 1 ? '100%' : x === 0 ? '0%' : x < 0.0001 ? '1 in ' + K.big(1 / x) : fmt(100 * x, x < 0.01 ? 3 : 1) + '%';
    g.table(['Question', 'Chance'], [['a given machine belongs to the attacker', pc(sh)], ['at least one copy of a given key is with the attacker', pc(any)], ['<b>all</b> copies of a given key are with the attacker', '<b>' + pc(all) + '</b>']]);
    return [v.m ? v.a >= v.k ? v.k + ' machines are enough to take over one key' : 'Not enough machines yet to surround a key' : all < 0.001 ? 'Random numbers protect single keys well' : 'With this share even random numbers do not protect', v.m ? 'The attacker computes numbers right next to the key and starts ' + v.k + ' machines there. The size of the honest network does not matter.' : 'The attacker cannot aim. For a given key all ' + v.k + ' nearest machines must be his by chance.'];
  } });

/* ===== Unit 8 ===== */
const SITES = ['Frankfurt', 'Paris', 'London', 'Virginia', 'Oregon', 'Singapore'], RT = [[0, 10, 15, 90, 150, 160], [10, 0, 8, 85, 145, 160], [15, 8, 0, 75, 140, 170], [90, 85, 75, 0, 65, 220], [150, 145, 140, 65, 0, 165], [160, 160, 170, 220, 165, 0]];
const SETS = [['Frankfurt, Paris, London', [0, 1, 2]], ['Frankfurt, Virginia, Singapore', [0, 3, 5]], ['Frankfurt, Paris, Virginia, Oregon, Singapore', [0, 1, 3, 4, 5]], ['Virginia, Oregon, Frankfurt', [3, 4, 0]]];
K.fig('s06_ocean', { label: 'Time of one write for every possible leader', pick: [['g', 'Members of the group', SETS.map(s => s[0]), 0], ['c', 'The client is in', SITES, 0]],
  draw(v, g) {
    const m = SETS[v.g][1], q = Math.floor(m.length / 2), rows = m.map(l => { const o = m.filter(x => x !== l).map(x => RT[l][x]).sort((a, b) => a - b), c = Math.max(1, RT[v.c][l]); return [l, c, o[q - 1], c + o[q - 1]]; }), best = Math.min(...rows.map(r => r[3]));
    g.table(['Leader in', 'client to leader and back', 'leader to a majority and back', 'one write'], rows.map(r => [SITES[r[0]], r[1] + ' ms', r[2] + ' ms', r[3] === best ? '<b>' + r[3] + ' ms</b>' : r[3] + ' ms']));
    return ['Best case for this client: ' + best + ' ms', 'The group survives the loss of ' + q + ' place' + (q > 1 ? 's' : '') + '. The round trips are rounded example values. Disk and processing are left out.'];
  } });

K.sort('s06_tests', ['check a recorded history', 'run in a simulator with a fixed seed', 'model checking'], [
  ['The real product, on real machines, with cut cables. Did any reader see something illegal?', 0, 'Record all calls and answers, then search for an order that explains them.'],
  ['The error appears once in 50,000 runs, and it must come back exactly the same way', 1, 'All time, network and chance come from one seed. The same seed gives the same run.'],
  ['There is no code yet, only the plan of a protocol', 2, 'A short description of the states and steps is enough. The tool tries all orders of a small case.'],
  ['Run ten years of cluster time in one night', 1, 'Simulated time does not wait. It jumps to the next event.'],
  ['Prove for 3 machines and 2 crashes that no order of steps breaks the rule', 2, 'Every reachable state is visited.'],
  ['You buy a database and want to know whether it keeps its promise', 0, 'You need only its interface, not its code.']]);

K.decide('s06_decide', { start: 'a', at: {
  a: { q: 'What happens if two machines do it at the same time, or one does it twice?', o: [['Nothing bad, only wasted work', 'x1'], ['Something wrong', 'b']] }, x1: { a: 'No coordination. Make it safe to repeat', why: 'Give the action a name or make the result the same every time. A simple lock may save work, and it may fail sometimes.' },
  b: { q: 'Is all the data that decides about right and wrong in one database?', o: [['Yes, one database (or one shard)', 'c'], ['No, in several places', 'e']] },
  c: { q: 'Can check and change be one short step?', o: [['Yes', 'x2'], ['No, the work takes seconds or minutes', 'd']] }, x2: { a: 'One transaction, one conditional update, or a unique constraint', why: 'The database already has one owner per row. You need no lock service.' },
  d: { q: 'Can the database hold a claim: owner, end time, attempt number?', o: [['Yes, a few hundred claims per second', 'x3'], ['No, or many programs in many languages share it', 'f']] }, x3: { a: 'A claim row with an end time and an attempt number', why: 'Take it with a conditional update, renew it, and let the final write check the attempt number. It is a lease with a fencing token, without a new system.' },
  e: { q: 'Can one step be undone, or repeated until it works?', o: [['Yes', 'x4'], ['No, others must never see a half-finished state', 'x5']] }, x4: { a: 'Outbox plus a saga', why: 'One owner writes the decision, the others follow. Between the steps a half-finished state is visible. Plan for it.' }, x5: { a: 'A database with transactions over shards (two-phase commit over consensus groups)', why: 'Or change the split of the data so that both facts live together. Do not build two-phase commit yourself.' },
  f: { q: 'Can the receiver of the action check a number?', o: [['Yes', 'x6'], ['No (a mail, a machine arm, an old API)', 'g']] }, x6: { a: 'A coordination store: lease plus fencing token', why: 'etcd, ZooKeeper or Consul gives the lease and a growing number. The receiver refuses old numbers.' },
  g: { q: 'What is worse?', o: [['Doing it twice', 'x7'], ['Not doing it for some minutes', 'x8']] }, x7: { a: 'One owner, long waiting times, a note before each action, and a person for unclear cases', why: 'Write “I am going to do it” before, and “done” after. After a crash an open note means: ask first, do not repeat blindly.' }, x8: { a: 'A lease with an automatic takeover, and an action that can be recognised as a repeat', why: 'Accept a rare double action, and make it visible to the receiver, for example with an order number in the mail.' } } });

K.decide('s06_diag', { start: 'a', at: {
  a: { q: 'The alarm says: “coordination trouble”. What do you see?', o: [['Writes fail or hang, reads work', 'b'], ['The leader changes again and again', 'c'], ['Two owners did the same work', 'd'], ['A service uses an old address or an old setting', 'e']] },
  b: { q: 'How many members of the group can reach each other?', o: [['Fewer than a majority', 'x1'], ['A majority is there', 'x2']] }, x1: { a: 'Bring back a member. Do not force a restart from a minority', why: 'The group stands still on purpose. Everything it confirmed is safe. A forced restart from a minority can delete confirmed writes. It is the last step, after a backup of every disk.' }, x2: { a: 'Look at the disk, the storage limit and the leader', why: 'Slow disk syncs, a full store that accepts only reads, or a leader with a one-way cut. Compare the commit time and not only “leader: yes”.' },
  c: { q: 'Does it happen at regular times?', o: [['Yes', 'x3'], ['No', 'x4']] }, x3: { a: 'Look for a job with the same rhythm', why: 'A backup on the same disk, a big list request, a snapshot. Move it. Raise the timeout only as first aid.' }, x4: { a: 'Look for one member with bad contact, for pauses, and for processor limits', why: 'A member that cannot hear the leader calls elections. Check pre-vote, and take this member out for a moment.' },
  d: { q: 'Did the receiver check a token?', o: [['No', 'x5'], ['Yes', 'x6']] }, x5: { a: 'Expected: a pause was longer than the lease', why: 'Repair the double work, then add the check at the receiver. A longer lease makes it rarer and does not solve it.' }, x6: { a: 'Check where the number comes from', why: 'Was the lock store restored from a backup, so that numbers start again lower? Do two locks share one counter? Is the check in the same transaction as the write?' },
  e: { q: 'Is the entry in the store correct?', o: [['Yes, only the service is behind', 'x7'], ['No, the store itself is wrong', 'x8']] }, x7: { a: 'A lost watch', why: 'The connection was open and silent. Compare the revision of the service with that of the store, load the full list, and add a regular full comparison.' }, x8: { a: 'Find the writer, and check its condition', why: 'Usually a slow worker wrote an old plan over a new one. Restore the last good version, stop automatic writers, then make the write conditional.' } } });
}
