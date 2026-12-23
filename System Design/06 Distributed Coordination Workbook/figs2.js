{
const { fmt, hash } = K, range = n => Array.from({ length: n }, (_, i) => i), RED = 'var(--red)', maj = n => Math.floor(n / 2) + 1;

/* ===== Unit 4: order without a common clock ===== */
K.fig('s06_jump', { h: 170, label: 'One job measured with two kinds of clock',
  s: [['d', 'The job really takes', 1, 20, 1, 6, x => x + ' s'], ['j', 'During the job somebody corrects the wall clock by', -15, 15, 1, -9, x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x) + ' s']],
  draw(v, g) {
    const x0 = 290, w = 15, wall = v.d + v.j, zero = x0, bar = (y, val, c) => { const a = Math.min(zero, zero + val * w * 0.62), b = Math.abs(val) * w * 0.62; g.px.rect(a, y, Math.max(2, b), 24, c, null, 0.55); };
    [['the truth', v.d, K.MUTED], ['monotonic clock says', v.d, K.GREEN], ['wall clock says', wall, wall === v.d ? K.BLUE : RED]].forEach(([t, val, c], i) => { const y = 20 + i * 46; g.px.text(150, y + 17, t, 'end', i === 2); bar(y, val, c); g.px.text(610, y + 17, (val < 0 ? '−' : '') + Math.abs(val) + ' s', 'end', true); });
    g.px.line(zero, 10, zero, 150, K.MUTED, 1.5, '4 4'); g.px.text(zero, 164, '0');
    return [wall < 0 ? 'By the wall clock the job ended before it began' : wall === v.d ? 'No correction, no difference' : 'The wall clock is wrong by ' + Math.abs(v.j) + ' s',
      wall <= 0 ? 'A program that divides by this duration crashes. A timeout of 10 s measured this way would come ' + -v.j + ' s late.' : v.j > 0 ? 'A timeout of 10 s measured with the wall clock would fire after only ' + Math.max(0, 10 - v.j) + ' s.' : v.j < 0 ? 'A timeout of 10 s measured with the wall clock would fire after ' + (10 - v.j) + ' s.' : 'Move the second slider.'];
  } });

K.fig('s06_ntp', { h: 210, label: 'A client asks a time server and estimates its own error',
  s: [['o', 'The server’s clock is really ahead by', 0, 100, 5, 40, x => x + ' ms'], ['a', 'The question travels', 1, 80, 1, 10, x => x + ' ms'], ['b', 'The answer travels', 1, 80, 1, 30, x => x + ' ms']],
  draw(v, g) {
    const s = 2, tot = v.a + v.b + s, X = t => 90 + t / 162 * 480, est = v.o + (v.a - v.b) / 2, t1 = 0, t2 = v.a + v.o, t3 = t2 + s, t4 = tot;
    g.px.text(20, 55, 'server', 'start', true); g.px.text(20, 165, 'client', 'start', true); g.px.line(80, 50, 600, 50, K.MUTED, 1.5); g.px.line(80, 160, 600, 160, K.MUTED, 1.5);
    g.px.arrow(X(0), 158, X(v.a), 54, K.BLUE, 2); g.px.arrow(X(v.a + s), 52, X(tot), 156, K.ORANGE, 2);
    g.px.text(X(v.a), 34, 'its clock: ' + t2, 'middle', true); g.px.text(X(0), 182, 'my clock: ' + t1, 'middle', true); g.px.text(Math.max(X(tot), X(0) + 130), 182, 'my clock: ' + t4, 'middle', true);
    return ['Estimate: ' + fmt(est, 1) + ' ms ahead. Truth: ' + v.o + ' ms. Error: ' + fmt(Math.abs(est - v.o), 1) + ' ms',
      'Round trip without the server’s 2 ms: ' + (v.a + v.b) + ' ms. The client assumes that both ways take ' + fmt((v.a + v.b) / 2, 1) + ' ms. The error can never be larger than half the round trip, ' + fmt((v.a + v.b) / 2, 1) + ' ms, and the client cannot measure it.'];
  } });

/* events: [lane, name, text, sends message id, receives message id] */
const EV = [[0, 'S1', 'pack parcel'], [2, 'D1', 'open gate'], [0, 'S2', 'send m1', 'm1'], [1, 'T1', 'fill up'], [1, 'T2', 'get m1', null, 'm1'], [0, 'S3', 'print bill'], [1, 'T3', 'send m2', 'm2'], [2, 'D2', 'get m2', null, 'm2'], [2, 'D3', 'send m3', 'm3'], [0, 'S4', 'get m3', null, 'm3']];
const CL = (() => { const L = [0, 0, 0], V = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], msg = {}; return EV.map(([p, , , snd, rcv]) => { if (rcv) { L[p] = Math.max(L[p], msg[rcv].l); V[p] = V[p].map((x, i) => Math.max(x, msg[rcv].v[i])); } L[p]++; V[p] = V[p].slice(); V[p][p]++; const r = { l: L[p], v: V[p].slice() }; if (snd) msg[snd] = r; return r; }); })();
const leq = (a, b) => a.every((x, i) => x <= b[i]);
K.fig('s06_events', { h: 235, label: 'Ten events in a shop, a truck and a depot, joined by messages', s: [['k', 'Events so far', 1, 10, 1, 10]],
  pick: [['m', 'Write next to each event', ['what happened', 'Lamport number', 'vector [shop, truck, depot]'], 0], ['x', 'Compare', EV.map(e => e[1] + ' ' + e[2]), 5], ['y', 'with', EV.map(e => e[1] + ' ' + e[2]), 6]],
  draw(v, g) {
    const X = i => 92 + i * 52, Y = p => 48 + p * 78, NA = { T2: ['start', 3], D2: ['start', 3], D3: ['end', -3] }, LA = { S2: ['end', 9], T3: ['end', 9], S4: ['start', 3] }; ['Shop', 'Truck', 'Depot'].forEach((t, p) => { g.px.text(14, Y(p) + 4, t, 'start', true); g.px.line(70, Y(p), 606, Y(p), K.MUTED, 1.2); });
    EV.forEach(([p, , , , rcv], i) => { if (rcv && i < v.k) { const j = EV.findIndex(e => e[3] === rcv); g.px.arrow(X(j), Y(EV[j][0]), X(i) - 4, Y(p) + (EV[j][0] < p ? -9 : 9), K.MUTED, 1.6); } });
    EV.forEach(([p, n, t], i) => { if (i >= v.k) return; const on = i === v.x || i === v.y; g.px.dot(X(i), Y(p), on ? 9 : 6, on ? K.ORANGE : K.BLUE, n + ': ' + t); const na = NA[n] || ['middle', 0], la = LA[n] || ['middle', 0]; g.px.text(X(i) + na[1], Y(p) - 14, n, na[0], on);
      g.px.text(X(i) + la[1], Y(p) + 24, v.m === 0 ? t.split(' ')[0] : v.m === 1 ? CL[i].l : '[' + CL[i].v.join(',') + ']', la[0], v.m > 0, 12); });
    const a = EV[v.x], b = EV[v.y], A = CL[v.x], B = CL[v.y];
    if (v.x === v.y) return ['Choose two different events', 'Then the line above tells how they are related.'];
    const ab = leq(A.v, B.v), ba = leq(B.v, A.v), rel = ab ? a[1] + ' happened before ' + b[1] : ba ? b[1] + ' happened before ' + a[1] : a[1] + ' and ' + b[1] + ' are concurrent';
    return [rel, 'Lamport numbers: ' + a[1] + ' = ' + A.l + ', ' + b[1] + ' = ' + B.l + '. Vectors: [' + A.v.join(',') + '] and [' + B.v.join(',') + ']. ' + (ab || ba ? 'One vector covers the other in every place, so there is a chain of cause and effect.' : 'Each vector is larger in some place, so neither event can have influenced the other' + (A.l !== B.l ? ', although the Lamport numbers differ.' : '.'))];
  } });

K.seq('s06_siblings', { label: 'Two people change the same note on two copies', w: 700, actors: [['a', 'Ana', 'client'], ['x', 'Copy X', 'store'], ['y', 'Copy Y', 'store'], ['b', 'Bo', 'client']], scenes: [
  { t: 'One plain number', steps: [
    { from: 'a', to: 'x', msg: 'after v5: “gate 3”', say: 'Both have read version 5. Ana changes the meeting point on copy X.' }, { at: 'x', msg: 'v6 = “gate 3”', say: 'Copy X counts up: 6.' },
    { from: 'b', to: 'y', msg: 'after v5: “09:30”', say: 'At the same moment Bo changes the time on copy Y.' }, { at: 'y', msg: 'v6 = “09:30”', say: 'Copy Y also counts up: 6.' },
    { from: 'x', to: 'y', msg: 'v6?  v6?', bad: 1, say: 'Same number, different contents. With a single owner this could not happen. Without one, a plain number cannot say what is newer.' }] },
  { t: 'Later time wins', steps: [
    { from: 'a', to: 'x', msg: '“gate 3”', say: 'Copy X stamps 10:00:07. Its clock is 3 seconds fast.' }, { from: 'b', to: 'y', msg: '“09:30”', say: 'One second later Bo writes. Copy Y stamps 10:00:05.' }, { from: 'y', to: 'b', msg: 'saved', k: 'reply', say: 'Bo is told “saved”.' },
    { from: 'x', to: 'y', msg: '10:00:07 wins', k: 'async', bad: 1, say: 'The larger stamp wins on both copies. They agree now, and Bo’s confirmed change is gone. Nobody gets an error.' }] },
  { t: 'Version vectors', steps: [
    { from: 'a', to: 'x', msg: 'after {X3 Y2}: gate 3', say: 'The version is a small table: how many writes each copy has contributed. Ana has read {X:3, Y:2}.' }, { at: 'x', msg: '{X4 Y2}', say: 'Copy X raises its own place.' },
    { from: 'b', to: 'y', msg: 'after {X3 Y2}: 09:30', say: 'Bo has read the same version.' }, { at: 'y', msg: '{X3 Y3}', say: 'Copy Y raises its own place.' },
    { from: 'x', to: 'y', msg: '{X4 Y2} | {X3 Y3}', k: 'async', say: 'Compare place by place. X4 is larger here, Y3 is larger there. Neither covers the other: a real conflict. Keep both. They are called siblings.' },
    { from: 'y', to: 'b', msg: 'both, {X4 Y3}', k: 'reply', say: 'The next reader gets both texts and the joined version.' }, { from: 'b', to: 'y', msg: 'gate 3 at 09:30', say: 'Bo writes the merged text and says that he has seen {X:4, Y:3}.' }, { at: 'y', msg: '{X4 Y4}', say: 'This version covers both siblings, so they may be thrown away. Nothing was lost.' }] }] });

K.fig('s06_crdt', { label: 'A counter with one slot per copy', pick: [['m', 'When two copies meet', ['take the larger value in each slot', 'add the slots (wrong)'], 0]],
  init: v => { v.c = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; v.n = 0; v.last = 'Nothing counted yet.'; },
  b: [...['Gate A', 'Gate B', 'Gate C'].map((t, i) => ['+1 at ' + t, v => { v.c[i][i]++; v.n++; v.last = t + ' counts one visitor in its own slot.'; }]),
    ...[[0, 1], [1, 2]].map(([i, j]) => ['ABC'[i] + ' and ' + 'ABC'[j] + ' exchange', v => { const f = v.m === 0 ? Math.max : (a, b) => a + b, r = v.c[i].map((x, k) => f(x, v.c[j][k])); v.c[i] = r; v.c[j] = r.slice(); v.last = 'Gates ' + 'ABC'[i] + ' and ' + 'ABC'[j] + ' now hold the same table.'; }])],
  draw(v, g) {
    const S = v.c.map(r => r.reduce((a, b) => a + b, 0));
    g.table(['Copy at', 'slot A', 'slot B', 'slot C', 'sum shown'], v.c.map((r, i) => ['Gate ' + 'ABC'[i], ...r, '<b>' + S[i] + '</b>']));
    const over = S.some(s => s > v.n);
    return [over ? 'Counted twice: ' + Math.max(...S) + ' shown, ' + v.n + ' visitors came' : 'Visitors in total: ' + v.n + (S.every(s => s === v.n) ? '. All copies agree' : '. Some copies do not know it yet'),
      v.last + (over ? ' Adding counts the same news again each time it is told.' : v.m === 0 ? ' Press the same exchange twice: with “larger value” hearing old news again changes nothing.' : ' Press the same exchange twice and watch the sums.')];
  } });

K.seq('s06_orset', { label: 'A shared packing list on two phones', w: 640, actors: [['a', 'Ana’s phone', 'client'], ['b', 'Bo’s phone', 'client']], scenes: [
  { t: 'Plain set', steps: [
    { from: 'a', to: 'b', msg: '{tent}', say: 'Both phones have the tent on the list.' }, { at: 'b', msg: 'remove tent → { }', say: 'Bo removes it, without network.' }, { from: 'a', to: 'b', msg: '{tent}', k: 'async', say: 'The phones meet again. Ana’s list still has the tent.' },
    { at: 'b', msg: 'join: {tent}', bad: 1, say: 'Joining two sets brings the tent back. A plain set cannot tell “never had it” from “removed it”.' }] },
  { t: 'Set with tags', steps: [
    { at: 'a', msg: 'add tent, tag a1', say: 'Each add gets its own new tag.' }, { from: 'a', to: 'b', msg: 'tent:{a1}', k: 'async', say: 'Both phones know tag a1.' }, { at: 'b', msg: 'remove: cancel {a1}', say: 'Bo removes the tent. That means: cancel exactly the tags I can see.' },
    { at: 'a', msg: 'add tent again, tag a2', say: 'At the same time Ana adds the tent once more, on purpose. New tag a2. Bo has never seen it.' }, { from: 'b', to: 'a', msg: 'cancelled: {a1}', k: 'async', say: 'They exchange everything: tags and cancelled tags.' },
    { from: 'a', to: 'b', msg: 'tags {a1, a2}', k: 'async', say: 'Bo gets a2.' }, { at: 'a', msg: 'live tags: {a2} → tent stays', say: 'Both compute: all tags minus cancelled tags = {a2}. The tent is on both lists. Whoever adds at the same time as somebody removes, wins.' }] }] });

K.trace('s06_hlc', { code: `def local_or_send(now):
    if now > l:  l, c = now, 0
    else:        c = c + 1
    return (l, c)

def receive(now, lm, cm):
    old, l = l, max(l, lm, now)
    if l == old and l == lm:
        c = max(c, cm) + 1
    elif l == old:  c = c + 1
    elif l == lm:   c = cm + 1
    else:           c = 0
    return (l, c)`, steps: [
  { line: [2, 4], vars: { 'own clock': '100', message: '–', l: '100', c: '0' }, say: 'The clock keeps two numbers: l (like a time) and c. Our clock runs 8 ms behind the others. First event at 100: the clock is ahead of l, so we take it.' },
  { line: [6, 7], vars: { 'own clock': '103', message: '(110, 2)', l: '100', c: '0' }, say: 'A message arrives. It was sent at 110, and our clock says 103. By our clock it comes from the future.' },
  { line: [11, 13], vars: { 'own clock': '103', message: '(110, 2)', l: '110', c: '3' }, say: 'We take over the larger l and count one further: (110, 3). The receipt is later than the sending ✓' },
  { line: [3, 4], vars: { 'own clock': '105', message: '–', l: '110', c: '4' }, say: 'A local event. Our clock is still behind 110, so only c grows. The order is kept.' },
  { line: [2, 4], vars: { 'own clock': '111', message: '–', l: '111', c: '0' }, say: 'Our clock has passed 110. l follows the real clock again, and c returns to 0. The pair stays close to real time and never runs backwards.' }] });

K.fig('s06_truetime', { h: 200, label: 'Two transactions, one after the other, on two machines with imperfect clocks',
  s: [['e', 'The clock error is at most', 1, 20, 1, 7, x => '±' + x + ' ms'], ['p', 'Pause between “T1 confirmed” and “T2 begins”', 0, 20, 1, 2, x => x + ' ms']], pick: [['w', 'Before it confirms, T1', ['does not wait', 'waits until its stamp is surely in the past'], 0]],
  draw(v, g) {
    const X = t => 60 + (t + 42) / 124 * 530, wait = v.w ? 2 * v.e : 0, s1 = v.w ? v.e + v.e : v.e, conf = wait, b2 = conf + v.p, s2 = v.w ? b2 - v.e + v.e : b2 - v.e;
    /* clock 1 is fast by e, clock 2 is slow by e: the worst case. with waiting, stamp = latest = clock + e */
    g.px.line(50, 100, 600, 100, K.MUTED, 1.5); g.px.text(600, 120, 'true time →', 'end');
    g.px.line(X(0), 84, X(0), 116, K.BLUE, 2.5); g.px.text(X(0), 136, 'T1 picks its stamp', 'middle');
    if (wait) g.px.rect(X(0), 92, X(conf) - X(0), 16, K.BLUE, 'commit wait', 0.25);
    g.px.line(X(b2), 84, X(b2), 116, K.ORANGE, 2.5); g.px.text(X(b2) + (v.w ? 0 : 0), 156, 'T2 begins', 'middle');
    const ok = s1 < s2 || (v.w && s1 <= s2); g.px.dot(X(s1), 50, 7, K.BLUE); g.px.text(X(s1), 32, 'stamp of T1: ' + s1, 'middle', true); g.px.line(X(s1), 58, X(s1), 96, K.BLUE, 1, '3 3');
    g.px.dot(X(s2), 72, 7, K.ORANGE); g.px.text(X(s2) + (s2 >= s1 ? 14 : -14), 77, 'stamp of T2: ' + (s2 < 0 ? '−' : '') + Math.abs(s2), s2 >= s1 ? 'start' : 'end', true);
    return [ok ? 'The stamps agree with real time' : 'Wrong order: T2 began after T1, and has the smaller stamp',
      v.w ? 'T1 takes the latest time that “now” could be, and waits 2 × ' + v.e + ' = ' + wait + ' ms. When it confirms, its stamp is in the past for every clock. Any later stamp is larger. The price is ' + wait + ' ms per write.' : 'Worst case: the clock of T1 is ' + v.e + ' ms fast, that of T2 ' + v.e + ' ms slow. Without waiting the order is safe only if the pause is longer than ' + 2 * v.e + ' ms.'];
  } });

K.sort('s06_calm', ['needs no coordination', 'needs coordination'], [
  ['Collect every tag that was ever used on a photo', 0, 'New news can only add tags. An early answer is a true part of the final one.'],
  ['“Has anybody reported a fire?” (reports are never withdrawn)', 0, 'Once the answer is yes, no later message can make it no.'],
  ['“Nobody has reported a fire.”', 1, 'You must be sure that no report is still on its way. That is a question to everybody.'],
  ['Is the user name “kiwi” still free?', 1, 'A claim on the other side of a cut can change the answer.'],
  ['At least 1,000 people have signed (signatures cannot be withdrawn)', 0, 'The number only grows. When you see 1,000, it stays true.'],
  ['The highest bid at the end of the auction', 1, '“At the end” means that no more bids are on the way. Somebody must close the auction for all.'],
  ['Each of three shops sells its own fixed share of 20 tickets', 0, 'Each shop checks its own number. The coordination was done once, when the shares were given out.']]);

/* ===== Unit 5: consensus ===== */
K.fig('s06_vote', { h: 130, label: 'Five voters, each may vote once', s: [['a', 'Votes for Ana', 0, 5, 1, 2], ['b', 'Votes for Bo', 0, 5, 1, 2]],
  draw(v, g) {
    const b = Math.min(v.b, 5 - v.a), q = 5 - v.a - b;
    range(5).forEach(i => { const x = 90 + i * 110, t = i < v.a ? 'Ana' : i < v.a + b ? 'Bo' : '?'; g.px.dot(x, 50, 24, t === 'Ana' ? K.BLUE : t === 'Bo' ? K.ORANGE : K.MUTED); g.px.rect(x - 22, 82, 44, 22, K.SOFT, null, 0.5); g.px.text(x, 98, t, 'middle', true); });
    const win = v.a >= 3 ? 'Ana' : b >= 3 ? 'Bo' : '', open = Math.max(v.a, b) + q >= 3;
    return [win ? win + ' has a majority. Decided' : open ? 'Open: ' + q + ' voter' + (q > 1 ? 's have' : ' has') + ' not been heard' : 'Stuck: nobody can reach 3',
      win ? 'No other name can also get 3 of 5. This decision is safe for ever, even if two voters burn.' : open ? 'Perhaps the silent ones have voted and their messages are late. Perhaps they are dead. If they never answer, this vote never ends, and nobody may vote a second time.' : 'Every vote is given, and nobody has a majority. One round is not enough. We need new rounds, with rules about what the old round may already have decided.'];
  } });

K.fig('s06_rsm', { label: 'Two copies of an account execute commands', pick: [['m', 'What do the copies get?', ['the same commands in the same order', 'the same commands in different orders', 'the same order, but one command looks at the local clock'], 0]],
  draw(v, g) {
    const plus = x => x * 1.1, minus = x => x - 20, A = [100, plus(100), minus(plus(100))], B = v.m === 1 ? [100, minus(100), plus(minus(100))] : v.m === 0 ? A : [100, 100, minus(100)];
    g.table(['', 'Copy 1', 'Copy 2'], [['start', 100, 100], ['entry 1', v.m === 2 ? '“add 10% if it is before noon” (11:59)' : '“add 10%”', v.m === 1 ? '“take 20”' : v.m === 2 ? 'the same entry, at 12:00' : '“add 10%”'], ['value', fmt(A[1]), fmt(B[1])], ['entry 2', '“take 20”', v.m === 1 ? '“add 10%”' : '“take 20”'], ['value', '<b>' + fmt(A[2]) + '</b>', '<b>' + fmt(B[2]) + '</b>']]);
    return [fmt(A[2]) === fmt(B[2]) ? 'Equal: ' + fmt(A[2]) : 'Different: ' + fmt(A[2]) + ' and ' + fmt(B[2]), ['Same start, same commands, same order, no surprises inside a command: the copies must end equal.', 'Each copy did what it was told. The order was missing.', 'A command must not ask for the time, for a random number or for another service while it is executed. The leader asks once and writes the <b>answer</b> into the log.'][v.m]];
  } });

const PAT = (i, term, sp) => 150 + (sp ? hash('patience' + i + '/' + term, 7) % (sp + 1) : 0);
K.anim('s06_elect', { h: 235, every: 110, label: 'Five machines elect a leader', s: [['sp', 'Random extra patience, up to', 0, 200, 20, 200, x => x + ' ms'], ['dn', 'Machines that are down (the old leader is one)', 1, 3, 1, 1]],
  start: v => ({ t: 0, msgs: [], log: ['0 ms: the leader of term 1 is gone. Nobody knows it yet.'], n: range(5).map(i => ({ up: i >= v.dn, role: 'follower', term: 1, voted: -1, votes: 0, dl: PAT(i, 1, v.sp), pat: PAT(i, 1, v.sp), hb: 0 })), lead: -1 }),
  tick(s, v) {
    s.t += 10; const send = (from, to, k, term) => { if (s.n[to].up) s.msgs.push({ at: s.t + 20, from, to, k, term }); }, others = i => range(5).filter(j => j !== i), say = x => { s.log.push(s.t + ' ms: ' + x); if (s.log.length > 4) s.log.shift(); };
    const calm = (n, i) => { n.pat = PAT(i, n.term, v.sp); n.dl = s.t + n.pat; };
    const due = s.msgs.filter(m => m.at <= s.t); s.msgs = s.msgs.filter(m => m.at > s.t);
    due.forEach(m => { const n = s.n[m.to]; if (m.term > n.term) { n.term = m.term; n.role = 'follower'; n.voted = -1; }
      if (m.k === 'ask' && m.term === n.term && n.role === 'follower' && (n.voted < 0 || n.voted === m.from)) { n.voted = m.from; calm(n, m.to); send(m.to, m.from, 'yes', n.term); }
      if (m.k === 'yes' && n.role === 'candidate' && m.term === n.term && ++n.votes >= 3) { n.role = 'leader'; s.lead = m.to; n.hb = s.t; say('M' + (m.to + 1) + ' has 3 votes: leader of term ' + n.term + '.'); }
      if (m.k === 'beat' && m.term === n.term) { n.role = 'follower'; calm(n, m.to); } });
    s.n.forEach((n, i) => { if (!n.up) return; if (n.role === 'leader') { if (s.t >= n.hb) { others(i).forEach(j => send(i, j, 'beat', n.term)); n.hb = s.t + 50; } }
      else if (s.t >= n.dl) { n.role = 'candidate'; n.term++; n.voted = i; n.votes = 1; calm(n, i); say('M' + (i + 1) + ' loses patience and asks for votes in term ' + n.term + '.'); others(i).forEach(j => send(i, j, 'ask', n.term)); } });
  },
  draw(v, g, s) {
    s.n.forEach((n, i) => { const x = 18 + i * 119, c = !n.up ? K.MUTED : n.role === 'leader' ? K.GREEN : n.role === 'candidate' ? K.ORANGE : K.BLUE; g.px.rect(x, 12, 106, 92, c, null, n.up ? 0.2 : 0.1);
      g.px.text(x + 53, 32, 'M' + (i + 1), 'middle', true, 14); g.px.text(x + 53, 50, n.up ? n.role : 'down', 'middle', n.role !== 'follower'); if (!n.up) return; g.px.text(x + 53, 68, 'term ' + n.term + (n.role === 'candidate' ? ', ' + n.votes + ' vote' + (n.votes > 1 ? 's' : '') : ''), 'middle');
      if (n.role !== 'leader') { g.px.rect(x + 10, 82, 86, 8, K.MUTED, null, 0.25); g.px.rect(x + 10, 82, Math.max(1, 86 * Math.max(0, Math.min(1, (n.dl - s.t) / n.pat))), 8, c, 'patience left', 0.9); } });
    s.log.forEach((t, i) => g.px.text(20, 134 + i * 22, t, 'start', i === s.log.length - 1)); g.px.text(20, 226, 'bar = patience left', 'start', false, 11);
    const L = s.n.find(n => n.role === 'leader'), top = Math.max(...s.n.map(n => n.term));
    return [L ? 'Term ' + L.term + ' has a leader after ' + (top - 1) + ' election' + (top > 2 ? 's' : '') : s.t + ' ms without a leader', v.dn === 3 ? 'Only two machines are left, and a majority of five is three. They try for ever and never succeed. That is correct: a third machine could be alive on the other side of a cut.' : v.sp === 0 ? 'Without a random part all lose patience at the same moment, and each votes for itself. The vote splits in every round.' : 'The first one to lose patience usually has all the votes before the next one wakes up. Heartbeats then refill the patience of the others.'];
  } });

const LOGCOL = t => [K.MUTED, K.BLUE, K.GREEN, K.ORANGE, K.PURPLE, 'var(--red)'][t] || K.MUTED;
const logRow = (g, y, name, log, o = {}) => { g.px.text(o.nx || 86, y + 20, name, 'end', !!o.strong); range(o.max || 7).forEach(i => { const x = 98 + i * 44, t = log[i]; if (t === undefined) { g.px.rect(x, y, 40, 28, K.SOFT, null, 0.3); return; } g.px.rect(x, y, 40, 28, LOGCOL(t), 'position ' + (i + 1) + ', term ' + t, o.dead ? 0.12 : 0.34); g.px.text(x + 20, y + 19, t, 'middle', true); if (o.mark && o.mark(i)) { g.px.line(x, y + 30, x + 40, y + 30, K.GREEN, 3); } }); if (o.note) g.px.text(98 + (o.max || 7) * 44 + 8, y + 20, o.note, 'start', !!o.strong); };
const LEAD = [1, 1, 2, 2, 4, 4];
K.anim('s06_raftlog', { h: 215, every: 900, label: 'A new leader repairs the logs of two followers', pick: [['q', 'Follower Q', ['has 3 leftover entries of term 3', 'is empty (a new disk)'], 0]],
  start: v => ({ P: [1, 1, 2], Q: v.q ? [] : [1, 1, 2, 2, 3, 3, 3], np: 7, nq: 7, okP: false, okQ: false, sayP: '', sayQ: '' }),
  tick(s) {
    [['P', 'np'], ['Q', 'nq']].forEach(([f, nx]) => { if (s['ok' + f]) { s['say' + f] = 'up to date'; return; } const prev = s[nx] - 1; if (prev === 0 || s[f][prev - 1] === LEAD[prev - 1]) { s[f] = s[f].slice(0, prev).concat(LEAD.slice(prev)); s['ok' + f] = true; s['say' + f] = 'yes: matches, takes the rest'; } else { s['say' + f] = 'no: position ' + prev + ' differs'; s[nx]--; } });
  },
  draw(v, g, s) {
    const done = s.okP || s.okQ, com = done ? 6 : 3; range(7).forEach(i => g.px.text(118 + i * 44, 18, i + 1, 'middle', false, 11));
    logRow(g, 26, 'Leader', LEAD, { mark: i => i < com, note: 'leader of term 4', strong: true }); logRow(g, 82, 'P', s.P, { mark: i => s.okP && i < com, note: s.sayP || 'too short' }); logRow(g, 138, 'Q', s.Q, { mark: i => s.okQ && i < com, note: s.sayQ || (v.q ? 'empty' : 'has a wrong end') });
    g.px.text(98, 200, 'number = term of the entry, green line = known to be committed', 'start', false, 12);
    const w = (f, ok, n) => ok ? f + ' agrees with the leader.' : n === 1 ? f + ' has nothing in common, so the leader sends everything.' : 'Next question to ' + f + ': “Is your entry ' + (n - 1) + ' from term ' + (LEAD[n - 2] || 0) + '?”';
    return [s.okP && s.okQ ? 'All three logs are equal' : done ? 'On two of three machines: entries 5 and 6 are committed' : 'The leader searches the last common entry', (s.okP && s.okQ ? 'The leader never changed its own log. It only sent, and the followers cut off what did not fit.' + (v.q ? '' : ' The leftovers of term 3 were never on a majority, so nobody was told that they are saved.') : w('P', s.okP, s.np) + ' ' + w('Q', s.okQ, s.nq))];
  } });

const WL = [[1, 1, 2, 2, 3, 3], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 1, 2, 2], [1, 1, 2, 2, 2, 2]];
K.fig('s06_canwin', { h: 235, label: 'Which machine may become leader?', pick: [['c', 'Candidate', ['M1', 'M2', 'M3', 'M4', 'M5'], 4], ['r', 'A voter says yes if the candidate’s log is', ['at least as up to date: last term, then length', 'at least as long (wrong rule)'], 0]],
  draw(v, g) {
    const last = l => l[l.length - 1], C = WL[v.c], ok = l => v.r ? C.length >= l.length : last(C) > last(l) || (last(C) === last(l) && C.length >= l.length), votes = WL.map((l, i) => i === v.c || ok(l)), n = votes.filter(Boolean).length;
    range(6).forEach(i => g.px.text(118 + i * 44, 16, i + 1, 'middle', false, 11));
    WL.forEach((l, i) => logRow(g, 24 + i * 38, 'M' + (i + 1), l, { max: 6, strong: i === v.c, mark: k => k < 5 && l[k] === WL[0][k], note: i === v.c ? 'candidate, votes for itself' : votes[i] ? 'yes ✓' : 'no ✗ (mine is better)' })); g.px.text(98, 226, 'number = term, green line = part of the committed log 1 to 5', 'start', false, 12);
    const has = C[4] === 3;
    return ['M' + (v.c + 1) + ' gets ' + n + ' of 5 votes: ' + (n >= 3 ? 'it may lead' : 'it cannot win'), n >= 3 ? has ? 'It has entry 5 of term 3, the last committed one. Nothing confirmed can be lost.' : 'Disaster: it does not have entry 5 of term 3, which is committed on M1, M2 and M3. As a leader it would overwrite it.' : 'Entry 5 of term 3 is on three machines. Any majority of voters contains one of them, and that one says no.'];
  } });

const OLD = [
  [[[1, 2], [1, 2], [1], [1], [1]], [], 0, 'Term 2: M1 leads', 'It writes a new entry at position 2, copies it to M2, and then it crashes. Two of five: not committed.'],
  [[[1, 2], [1, 2], [1], [1], [1, 3]], [0], 4, 'Term 3: M5 leads', 'M3, M4 and M5 elect M5. It writes its own entry at position 2, and crashes before it can copy it.'],
  [[[1, 2, 4], [1, 2], [1, 2], [1], [1, 3]], [4], 0, 'Term 4: M1 leads again', ''],
  null];
K.fig('s06_old', { h: 225, label: 'Five logs over four terms', s: [['k', 'Step', 1, 4, 1, 1]], pick: [['r', 'When is an entry committed?', ['when a majority has it (wrong for old terms)', 'when a majority has it and it is of the leader’s own term'], 0]],
  draw(v, g) {
    let S = OLD[v.k - 1], big, why; const good = v.r === 1;
    if (v.k === 4) S = good ? [[[1, 2, 4], [1, 2, 4], [1, 2, 4], [1], [1, 3]], [4], 0] : [[[1, 2, 4], [1, 3], [1, 3], [1, 3], [1, 3]], [0], 4];
    if (v.k < 3) [, , , big, why] = S; else if (v.k === 3) { big = good ? 'Term 4: on three machines, and still not committed' : 'Term 4: “three of five have it, so it is saved”'; why = 'M1 is elected again and copies its old entry of term 2 to M3. It also has a new entry of term 4, on itself only. ' + (good ? 'M1 waits. It tells nobody “saved”.' : 'M1 counts three copies and tells the client “saved”.'); }
    else { big = good ? 'The entry of term 4 is on a majority: now both are committed' : 'M5 wins term 5 and overwrites a confirmed entry'; why = good ? 'M5 ends with term 3. M1, M2 and M3 end with term 4 and refuse to vote for it. The old entry is protected by the new one behind it.' : 'M5 ends with term 3, and M2, M3 and M4 end with terms 2, 2 and 1. By the voting rule they must say yes. M5 sends them its entry of term 3.'; }
    range(3).forEach(i => g.px.text(118 + i * 44, 16, i + 1, 'middle', false, 11));
    S[0].forEach((l, i) => { const dead = S[1].includes(i), com = v.k === 4 && good && i < 3 || v.k === 3 && !good && i < 3; logRow(g, 24 + i * 38, 'M' + (i + 1), l, { max: 3, dead, strong: i === S[2], mark: k => k === 0 || com && (good || k < 2), note: dead ? 'down' : i === S[2] ? 'leader of term ' + (v.k === 1 ? 2 : v.k === 2 ? 3 : v.k === 3 || good ? 4 : 5) : v.k === 4 && !good ? 'entry 2 replaced ✗' : '' }); });
    g.px.text(98, 220, 'number = term of the entry, green line = the leader said “saved”', 'start', false, 12); return [big, why];
  } });

K.seq('s06_reads', { label: 'Four ways to answer a read', w: 700, actors: [['c', 'Client', 'client'], ['o', 'Leader M1', 'store'], ['f', 'M2 and M3', 'store'], ['w', 'Writer', 'client']], scenes: [
  { t: 'Just answer', steps: [
    { at: 'o', msg: 'cut off, does not know', say: 'M1 was the leader. A cut separates it from M2 and M3, which have elected M2.' }, { from: 'w', to: 'f', msg: 'x = 2', say: 'The new leader takes a write.' }, { from: 'f', to: 'w', msg: 'saved', k: 'reply', say: 'Committed on M2 and M3.' },
    { from: 'c', to: 'o', msg: 'read x', say: 'Our client still knows the old leader.' }, { from: 'o', to: 'c', msg: 'x = 1', k: 'reply', bad: 1, say: 'An old answer, after a newer one was confirmed. Not linearizable. The old leader could not finish a write, but it can still talk.' }] },
  { t: 'Through the log', steps: [
    { from: 'c', to: 'o', msg: 'read x', say: 'The read is treated like a write.' }, { from: 'o', to: 'f', msg: 'entry 89: “read x”', say: 'It gets its own place in the log.' }, { from: 'f', to: 'o', msg: 'stored', k: 'reply', say: 'A majority has it. So M1 was still the leader at this point of the log.' },
    { from: 'o', to: 'c', msg: 'x = 2', k: 'reply', say: 'Correct, simple and expensive: every read costs a disk write on several machines.' }] },
  { t: 'Ask first (ReadIndex)', steps: [
    { from: 'c', to: 'o', msg: 'read x', say: 'Many reads may wait together from here on.' }, { at: 'o', msg: 'note: committed = 88', say: 'M1 remembers how far the log is committed at this moment.' }, { from: 'o', to: 'f', msg: 'am I still leader?', say: 'One empty heartbeat round, no disk write.' }, { from: 'f', to: 'o', msg: 'yes, term 4', k: 'reply', say: 'A majority confirms. So nobody else can have committed anything newer before this read began.' },
    { at: 'o', msg: 'wait: applied ≥ 88', say: 'Then it answers from its own state.' }, { from: 'o', to: 'c', msg: 'x = 2', k: 'reply', say: 'One round trip, no clock needed.' }] },
  { t: 'Lease', steps: [
    { from: 'o', to: 'f', msg: 'heartbeat, sent 10:00:00.0', say: 'M1 notes on its own clock when it sent this round.' }, { from: 'f', to: 'o', msg: 'ok', k: 'reply', say: 'Followers promise: no vote for anybody during the next second.' },
    { from: 'c', to: 'o', msg: 'read x', say: '0.4 s later.' }, { from: 'o', to: 'c', msg: 'x = 2', k: 'reply', say: 'M1 answers alone, with no round trip. That is only correct if all clocks run at nearly the same speed, and if M1 looks at its clock after the read has arrived.' }] }] });

K.seq('s06_prevote', { label: 'A machine comes back from a cut', w: 640, actors: [['a', 'M1 leader', 'store'], ['b', 'M2', 'store'], ['c', 'M3', 'store']], scenes: [
  { t: 'Without pre-vote', steps: [
    { at: 'c', msg: 'cut off: term 5, 6, … 9', say: 'M3 hears nothing. It calls one election after another and raises its term each time. Nobody answers.' }, { from: 'c', to: 'a', msg: 'vote for me, term 9', say: 'The line is back. M3’s first message has a huge term.' },
    { at: 'a', msg: '9 > 4: step down', bad: 1, say: 'The rule says: whoever sees a higher term becomes a follower. A healthy leader is thrown out.' }, { from: 'b', to: 'c', msg: 'no: your log is old', k: 'reply', say: 'M3 cannot even win. Its log is behind.' }, { at: 'b', msg: 'new election, term 10', say: 'The group was fine, and now it stands still until somebody wins again.' }] },
  { t: 'With pre-vote', steps: [
    { at: 'c', msg: 'cut off: stays at term 4', say: 'Before M3 raises its term, it asks a question without obligation.' }, { from: 'c', to: 'b', msg: 'would you vote for me?', k: 'lost', say: 'No answer during the cut. So it does not raise its term.' }, { from: 'c', to: 'b', msg: 'would you vote for me?', say: 'The line is back. It asks again.' },
    { from: 'b', to: 'c', msg: 'no: I hear a leader', k: 'reply', say: 'M2 heard M1 a moment ago.' }, { from: 'a', to: 'c', msg: 'heartbeat, term 4', say: 'M3 becomes a normal follower. Nobody noticed anything.' }] }] });

K.fig('s06_member', { h: 165, label: 'Old and new groups during a change of members', s: [['o', 'Old group size', 1, 7, 1, 3], ['n', 'New group size', 1, 9, 1, 5]],
  draw(v, g) {
    const t = Math.max(v.o, v.n), qo = maj(v.o), qn = maj(v.n), ov = qo + qn - t;
    g.px.text(96, 38, 'an old majority', 'end'); g.px.text(96, 128, 'a new majority', 'end');
    range(t).forEach(i => { const x = 112 + i * 54, a = v.n >= v.o ? i < qo : i >= t - qo, b = v.n >= v.o ? i >= t - qn : i < qn; if (a) g.px.rect(x, 20, 46, 28, K.BLUE, null, 0.5); g.px.dot(x + 23, 72, 14, i < v.o ? K.BLUE : K.MUTED); g.px.text(x + 23, 100, 'M' + (i + 1), 'middle'); if (b) g.px.rect(x, 110, 46, 28, K.ORANGE, null, 0.5); });
    const O = Math.max(0, ov), safe = O > 0;
    if (v.n === v.o) return ['No change', 'Move one of the sliders.'];
    return [safe ? 'Safe: the two majorities must share ' + O + ' machine' + (O > 1 ? 's' : '') : 'Dangerous: two leaders are possible', (safe ? 'While some machines use the old list and others the new one, no two separate decisions can happen.' : 'Machines that still use the old list elect one leader with ' + qo + ' votes. Machines with the new list elect another with ' + qn + ' votes. They need not meet.') + ' Old majority: ' + qo + ' of ' + v.o + ', new majority: ' + qn + ' of ' + v.n + '. The picture shows the worst case.'];
  } });

K.seq('s06_paxos', { label: 'Two proposers and three acceptors agree on one value', w: 780, row: 34, actors: [['a', 'Proposer A', 'service'], ['b', 'Proposer B', 'service'], ['x', 'Voter X', 'store'], ['y', 'Voter Y', 'store'], ['z', 'Voter Z', 'store']], scenes: [
  { t: 'A calm day', steps: [
    { from: 'a', to: 'x', msg: 'prepare 1', say: 'Phase 1. A chooses number 1 and asks: “Will you ignore smaller numbers? Have you accepted anything yet?”' }, { from: 'a', to: 'y', msg: 'prepare 1', say: 'It needs a majority: two of three.' },
    { from: 'x', to: 'a', msg: 'promise 1, nothing yet', k: 'reply', say: 'X writes the promise to its disk first.' }, { from: 'y', to: 'a', msg: 'promise 1, nothing yet', k: 'reply', say: 'Majority reached. Nobody has accepted anything, so A may propose its own value.' },
    { from: 'a', to: 'x', msg: 'accept 1: red', say: 'Phase 2.' }, { from: 'a', to: 'y', msg: 'accept 1: red', say: '' }, { from: 'x', to: 'a', msg: 'accepted', k: 'reply', say: '' }, { from: 'y', to: 'a', msg: 'accepted', k: 'reply', say: 'Two of three accepted number 1 with “red”. From this moment “red” is chosen, whether or not anybody knows it.' }] },
  { t: 'Taking over a value', steps: [
    { at: 'x', msg: 'accepted (1, red)', say: 'We continue the first scene.' }, { at: 'y', msg: 'accepted (1, red)', say: '“Red” is chosen, and A dies before it can tell anybody.' }, { from: 'b', to: 'y', msg: 'prepare 2', say: 'B wants “blue” and knows nothing of all this. It asks with a higher number.' }, { from: 'b', to: 'z', msg: 'prepare 2', say: '' },
    { from: 'y', to: 'b', msg: 'promise 2, had (1, red)', k: 'reply', say: 'Every majority contains X or Y. So B must hear of “red”.' }, { from: 'z', to: 'b', msg: 'promise 2, nothing', k: 'reply', say: '' }, { at: 'b', msg: 'must propose red', say: 'The decisive rule: if anybody reports an accepted value, take over the one with the highest number. B gives up “blue”.' },
    { from: 'b', to: 'z', msg: 'accept 2: red', say: 'So the choice can only be confirmed, never changed.' }, { from: 'z', to: 'b', msg: 'accepted', k: 'reply', say: 'Together with Y: red with number 2 has a majority as well.' }] },
  { t: 'An unfinished value', steps: [
    { at: 'x', msg: 'accepted (1, red)', say: 'This time only X accepted “red” before A failed. One of three: not chosen.' }, { from: 'b', to: 'y', msg: 'prepare 2', say: '' }, { from: 'b', to: 'z', msg: 'prepare 2', say: '' }, { from: 'y', to: 'b', msg: 'promise 2, nothing', k: 'reply', say: '' }, { from: 'z', to: 'b', msg: 'promise 2, nothing', k: 'reply', say: 'A majority knows of no value. So “red” cannot have been chosen, and never will be with number 1, because Y and Z now refuse it.' },
    { from: 'b', to: 'y', msg: 'accept 2: blue', say: 'B is free.' }, { from: 'b', to: 'z', msg: 'accept 2: blue', say: '“Blue” is chosen with number 2.' }, { from: 'a', to: 'x', msg: 'prepare 3', say: 'A comes back and tries again, at X and Y.' }, { from: 'a', to: 'y', msg: 'prepare 3', say: '' }, { at: 'a', msg: 'hears (1, red), (2, blue)', say: 'Two reports. The higher number counts: A must propose “blue”.' }] },
  { t: 'The duel', steps: [
    { from: 'a', to: 'y', msg: 'prepare 1 ✓', say: 'A gets its promises.' }, { from: 'b', to: 'y', msg: 'prepare 2 ✓', say: 'Before A can go on, B gets promises with a higher number.' }, { from: 'a', to: 'y', msg: 'accept 1', k: 'lost', say: 'Refused: Y has promised 2.' }, { from: 'a', to: 'y', msg: 'prepare 3 ✓', say: 'A tries with 3.' }, { from: 'b', to: 'y', msg: 'accept 2', k: 'lost', say: 'Refused: Y has promised 3.' }, { from: 'b', to: 'y', msg: 'prepare 4 ✓', bad: 1, say: 'This can go on for ever. Nothing wrong is ever chosen, but nothing is chosen at all. The cure is the same as before: random pauses, or one leader who proposes alone.' }] }] });

K.order('s06_flp', ['Find a starting state from which both answers are still possible. Call it “open”', 'Take any open state and the message that has been waiting longest', 'Show: this message can be delivered, now or a little later, so that the state after it is open again', 'Deliver it at that point', 'Go back to step 2 with the new open state', 'Result: every message is delivered in the end, no machine has crashed, and nobody ever decides']);

K.seq('s06_byz', { label: 'A captain and two engine rooms, one of the three lies', w: 640, actors: [['c', 'Captain', 'client'], ['p', 'Engine room 1', 'service'], ['q', 'Engine room 2', 'service']], scenes: [
  { t: 'The captain lies', steps: [{ from: 'c', to: 'p', msg: '“full speed”', say: 'The captain tells the two engine rooms different things.' }, { from: 'c', to: 'q', msg: '“stop”', bad: 1, say: '' }, { from: 'q', to: 'p', msg: 'I was told “stop”', say: 'Engine room 2 honestly passes on what it heard.' }, { at: 'p', msg: 'full? stop?', say: 'Engine room 1 has heard: captain “full”, room 2 says “stop”.' }] },
  { t: 'Engine room 2 lies', steps: [{ from: 'c', to: 'p', msg: '“full speed”', say: 'The captain is honest this time.' }, { from: 'c', to: 'q', msg: '“full speed”', say: '' }, { from: 'q', to: 'p', msg: 'I was told “stop”', bad: 1, say: 'Now room 2 lies.' }, { at: 'p', msg: 'full? stop?', say: 'Engine room 1 has heard exactly the same as in the first scene. Here it must obey the captain. There it must do the same as room 2. It cannot know which scene it is in.' }] }] });

K.fig('s06_bft', { h: 195, label: 'Quorums when some machines lie', s: [['f', 'Liars f', 0, 3, 1, 1], ['n', 'Machines n', 3, 13, 1, 4]],
  draw(v, g) {
    const { n, f } = v, q = n - f, ov = Math.max(0, 2 * q - n), raw = 2 * q - n, hon = ov - f, X = i => 128 + i * 37; if (q < 1) return ['Too few machines', ''];
    g.px.text(116, 43, 'first answer from', 'end'); g.px.text(116, 133, 'second answer from', 'end');
    range(n).forEach(i => { const both = i < q && i >= n - q, liar = both && i - (n - q) < f; if (i < q) g.px.rect(X(i), 26, 32, 26, K.BLUE, null, 0.45); if (i >= n - q) g.px.rect(X(i), 116, 32, 26, K.ORANGE, null, 0.45); g.px.dot(X(i) + 16, 84, 13, liar ? RED : both ? K.GREEN : K.MUTED, liar ? 'liar in both groups' : both ? 'honest, in both groups' : 'in one group'); g.px.text(X(i) + 16, 88, liar ? '✗' : both ? '✓' : '', 'middle', true); });
    g.px.text(128, 172, 'red ✗ = the liars, placed as badly as possible; green ✓ = honest and in both groups', 'start', false, 12);
    return [hon >= 1 ? 'Safe: at least ' + hon + ' honest machine' + (hon > 1 ? 's stand' : ' stands') + ' in both groups' : 'Not safe: the two groups may share only liars, or nobody',
      'You can wait for only n − f = ' + q + ' answers, because f may stay silent. Two such groups share at least 2 × ' + q + ' − ' + n + ' = ' + (raw < 0 ? '−' + -raw + ', so none' : raw) + '. Of these, up to ' + f + ' may lie. Needed: n − 3f ≥ 1, so n ≥ 3f + 1 = ' + (3 * f + 1) + '.'];
  } });
}
