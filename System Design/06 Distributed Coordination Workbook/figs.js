{
const { fmt, hash } = K, range = n => Array.from({ length: n }, (_, i) => i), RED = 'var(--red)';

/* ===== Unit 1: is it dead or slow? ===== */
const TRUTH = ['dead', 'slow', 'cut'], NIGHT = [1, 0, 2, 1, 0, 1, 2, 0, 1, 2, 0, 1], BACK = [12, 0, 0, 27, 0, 7, 0, 0, 38, 0, 0, 18];
K.fig('s06_dead', { h: 190, label: 'A stand-by robot listens to a silent robot', init: v => { v.r = 0; v.t = 5; v.over = ''; v.ok = 0; v.twice = 0; v.wait = 0; },
  b: [['Wait 5 more seconds', v => { if (v.over) return; v.t += 5; const k = NIGHT[v.r % 12]; if (k === 1 && v.t >= BACK[v.r % 12]) { v.over = 'back'; v.ok++; } else if (k !== 1) v.wait += 5; }],
    ['Take over now', v => { if (v.over) return; if (NIGHT[v.r % 12] === 0) { v.over = 'right'; v.ok++; } else { v.over = 'twice'; v.twice++; } }],
    ['Next night', v => { v.r++; v.t = 5; v.over = ''; }]],
  draw(v, g) {
    const k = NIGHT[v.r % 12], show = !!v.over;
    g.px.rect(20, 50, 150, 70, K.BLUE, null, 0.16); g.px.text(95, 80, 'You: robot B', 'middle', true, 14); g.px.text(95, 102, 'stand-by');
    g.px.rect(440, 50, 160, 70, show && k === 0 ? RED : K.ORANGE, null, 0.16); g.px.text(520, 80, 'Robot A', 'middle', true, 14); g.px.text(520, 102, !show ? '? ? ?' : k === 0 ? 'dead' : k === 1 ? 'alive, was slow' : 'alive, still working');
    g.px.line(175, 85, 435, 85, show && k === 2 ? RED : K.MUTED, 2, '6 5'); if (show && k === 2) g.px.text(305, 74, '✗ cable cut', 'middle', true);
    else g.px.text(305, 74, v.over === 'back' ? 'answer: “I am here”' : '“are you there?” … silence', 'middle', v.over === 'back');
    g.px.text(305, 110, 'silent for ' + v.t + ' s', 'middle', true, 15);
    g.px.text(20, 24, 'Night ' + (v.r + 1), 'start', true, 15);
    g.px.text(20, 158, 'right decisions: ' + v.ok, 'start'); g.px.text(200, 158, 'medicine given twice: ' + v.twice, 'start'); g.px.text(420, 158, 'patients waited: ' + v.wait + ' s', 'start');
    const m = { '': ['Silence. Is it dead?', 'Decide: wait, or take over. If A is alive and you take over, two robots hand out the same medicine. If A is dead and you wait, nobody hands it out.'],
      back: ['A answers after ' + v.t + ' seconds: it was only slow', 'Waiting was right this time. You could not have known.'], right: ['A was dead. Taking over was right', 'But look at what you saw before you pressed: exactly the same silence as on every other night.'],
      twice: [k === 1 ? 'A was only slow. Now both hand out medicine' : 'A was fine. Only the cable between you was cut', 'Two robots, two doses. From your place this night looked the same as a night with a dead robot.'] };
    return m[v.over];
  } });

K.seq('s06_msg', { label: 'What can happen to messages', w: 640, actors: [['o', 'Control room', 'client'], ['s', 'Sluice gate', 'service']], scenes: [
  { t: 'Lost', steps: [
    { from: 'o', to: 's', msg: 'open to 40 cm', k: 'lost', say: 'The order never arrives. The gate stays closed.' }, { at: 'o', msg: 'no answer after 2 s', say: 'The control room sees silence.' }] },
  { t: 'Done, answer lost', steps: [
    { from: 'o', to: 's', msg: 'open to 40 cm', say: 'The order arrives.' }, { at: 's', msg: 'gate opens to 40 cm', say: 'The work is done.' }, { from: 's', to: 'o', msg: 'done', k: 'lost', say: 'The answer is lost.' }, { at: 'o', msg: 'no answer after 2 s', say: 'The control room sees exactly the same silence as before.' }] },
  { t: 'Late and out of order', steps: [
    { from: 'o', to: 's', msg: 'A: open to 40 cm', k: 'async', say: 'Order A leaves, and gets stuck on a slow connection.' }, { at: 'o', msg: 'timeout, new connection', say: 'The control room gives up on it and changes its mind.' },
    { from: 'o', to: 's', msg: 'B: close', say: 'Order B travels on another connection and overtakes A.' }, { at: 's', msg: 'gate closes', say: 'So far so good.' }, { at: 's', msg: 'A arrives: gate opens again', bad: 1, say: 'Now the old order arrives. TCP keeps the order inside one connection. These were two.' }] },
  { t: 'Twice', steps: [
    { from: 'o', to: 's', msg: 'raise by 10 cm', say: 'This order says “by”, not “to”.' }, { from: 's', to: 'o', msg: 'done', k: 'lost', say: 'The answer is lost.' }, { from: 'o', to: 's', msg: 'raise by 10 cm (again)', bad: 1, say: 'The control room repeats it. The gate is now 20 cm higher.' }] }] });

const DLY = range(26).map(i => 6 + hash('d' + i, 3) % 13);
K.fig('s06_models', { h: 250, label: 'Message delays under three assumptions', pick: [['m', 'The world you assume', ['synchronous: a known limit', 'asynchronous: no limit at all', 'partially synchronous: a limit, but from some unknown moment on']]], s: [['t', 'Your timeout', 5, 80, 1, 20, x => x + ' ms']],
  draw(v, g) {
    const d = DLY.map((x, i) => (v.m === 0 ? x : v.m === 1 ? (i % 7 === 3 ? 70 + hash('w' + i) % 40 : x) : i < 14 && i % 3 === 1 ? 45 + hash('p' + i) % 60 : x)), late = d.filter(x => x > v.t).length;
    g.axes({ x: [0, 27], y: [0, 115], yt: [0, 20, 50, 100], xt: [1, 7, 14, 20, 26], xl: 'message number', yl: 'delay in ms' });
    d.forEach((x, i) => g.bar(i + 1, x, x > v.t ? K.ORANGE : K.BLUE, 0.62)); g.line(0, v.t, 27, v.t, RED, 2, '6 4');
    if (v.m === 2) { g.line(14.5, 0, 14.5, 112, K.GREEN, 2); g.text(14.8, 106, 'calm from here on (nobody is told)', 'start', true); }
    return [late + ' of 26 messages arrive after your timeout', ['Here every message needs at most 20 ms, and you know it. A timeout above 20 ms never accuses a living machine. Real networks rarely give this promise.', 'Whatever line you choose, a later message can still cross it. In this world a timeout proves nothing, ever.', 'Before the green line anything goes. After it, delays stay below 20 ms. Real systems are built for this world: never wrong before the line, and getting work done after it.'][v.m]];
  } });

K.sort('s06_faults', ['crash', 'omission', 'Byzantine'], [
  ['The machine loses power and stays off', 0, 'It stops, and it never says anything wrong.'], ['A program is killed because memory ran out', 0, 'It stops. After a restart it knows only what was on disk.'],
  ['A full network buffer drops every tenth reply', 1, 'Messages are missing. Those that arrive are true.'], ['A firewall rule blocks answers but lets requests in', 1, 'The machine works, and some of its messages never arrive.'],
  ['A bad memory chip changes a stored number, and the machine sends the wrong one', 2, 'It says something false. Nobody has to be evil for this.'], ['A stolen node tells machine 1 “yes” and machine 2 “no”', 2, 'It says different things to different listeners.'],
  ['An old program version answers with numbers in the wrong unit', 2, 'The answers arrive and are wrong. Majorities of crash-only protocols do not catch it.']]);

K.fig('s06_beats', { h: 210, label: 'Heartbeats, pauses and a crash', s: [['p', 'A heartbeat every', 0.5, 5, 0.5, 1, x => fmt(x) + ' s'], ['k', 'Suspect after a silence of … periods', 1, 10, 1, 3, x => x + ' periods']],
  draw(v, g) {
    const T = v.k * v.p, crash = 50, end = 80, ar = []; for (let i = 0; i * v.p < crash; i++) { let t = i * v.p; if (t > 14 && t < 18.5) t = 18.5; if (t > 33 && t < 36.7) t = 36.7; ar.push(t + 0.02 + (hash('j' + i) % 25) / 100); }
    ar.sort((a, b) => a - b);
    g.axes({ x: [0, end], y: [0, 3], xt: [0, 10, 20, 30, 40, 50, 60, 70, 80], xl: 'seconds' });
    let wrong = 0, found = 0; ar.forEach((a, i) => { const nx = ar[i + 1] ?? Infinity; g.line(a, 0.5, a, 1.4, K.BLUE, 1.6); if (nx - a > T) { const s = a + T, e = Math.min(nx, end); if (s < end) g.px.rect(g.X(s), g.Y(2.4), Math.max(2, g.X(e) - g.X(s)), 22, nx === Infinity ? K.GREEN : K.ORANGE, null, 0.6); if (nx === Infinity) found = s - crash; else wrong++; } });
    g.line(crash, 0, crash, 2.9, RED, 2.5, '5 4'); g.text(crash + 0.7, 2.75, 'crash at 50 s', 'start', true); g.text(1, 1.62, 'heartbeats that arrive', 'start'); g.text(1, 2.55, 'suspected', 'start');
    return [wrong + ' false alarm' + (wrong === 1 ? '' : 's') + ', the real crash is noticed after ' + fmt(found, 1) + ' s', 'The sender pauses twice, near 14 s and 33 s, and then works again. Timeout = ' + v.k + ' × ' + fmt(v.p) + ' = ' + fmt(T) + ' s. With 1,000 machines the listener gets ' + fmt(1000 / v.p, 0) + ' heartbeats per second.'];
  } });

/* tail of the normal curve, as −log10, stable for large z */
const phiOf = z => { if (z < 2.5) { let s = 0; const n = 200, h = (8 - z) / n; for (let i = 0; i <= n; i++) { const x = z + i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-x * x / 2); } return -Math.log10(s * h / 3 / Math.sqrt(2 * Math.PI)); } let c = z; for (let k = 40; k >= 1; k--) c = z + k / c; return z * z / 2 * Math.LOG10E + Math.log10(Math.sqrt(2 * Math.PI)) + Math.log10(c); };
K.fig('s06_phi', { h: 260, label: 'Suspicion grows with silence', s: [['m', 'Usual gap between heartbeats', 0.5, 3, 0.1, 1, x => fmt(x, 1) + ' s'], ['s', 'Spread of the gaps (standard deviation)', 0.05, 1, 0.05, 0.2, x => fmt(x) + ' s'], ['q', 'Silence so far', 0, 8, 0.1, 1.6, x => fmt(x, 1) + ' s'], ['h', 'Act when φ reaches', 1, 12, 1, 8]],
  draw(v, g) {
    const f = t => Math.min(16, phiOf((t - v.m) / v.s)); let at = v.m; while (f(at) < v.h && at < 60) at += 0.01;
    g.axes({ x: [0, 8], y: [0, 16], xt: [0, 2, 4, 6, 8], yt: [0, 4, 8, 12, 16], xl: 'seconds since the last heartbeat', yl: 'φ, the level of suspicion' });
    g.curve(f, K.BLUE, 3); g.line(0, v.h, 8, v.h, RED, 2, '6 4'); g.dot(v.q, f(v.q), K.ORANGE, 8);
    const p = phiOf((v.q - v.m) / v.s);
    return ['φ = ' + fmt(p, 1) + (p >= v.h ? ': act' : ': keep waiting'), 'A living machine would be this late about once in ' + (p > 15 ? 'a million billion' : K.big(10 ** p, 1)) + ' gaps, if gaps really follow this bell curve. Your limit is reached after ' + fmt(at, 1) + ' s of silence. Real pauses have a fatter tail than the bell curve, so treat φ as a scale and not as a true probability.'];
  } });

K.flow('s06_partial', { w: 640, h: 300, label: 'Four kinds of broken connection', nodes: { a: [110, 70, 'A', 'service', 'leader'], b: [530, 70, 'B', 'service'], c: [320, 235, 'C', 'service'] }, edges: ['a>b', 'a>c', 'c>b'], scenes: [
  { t: 'Clean cut', steps: [
    { t: 'One machine is alone', go: ['a>b', 'c>b'], msg: ['✗', '✗'], bad: 1, say: 'B cannot be reached by anybody. A and C agree about that, and B sees that it is alone.', note: { b: 'alone' } }] },
  { t: 'Partial cut', steps: [
    { t: 'Two of three pairs work', go: 'a>b', msg: '✗', bad: 1, say: 'Only the link between A and B is broken. A says “B is dead”. B says “A is dead”. C says “you are both fine”. Everybody reports the truth as they see it.', note: { a: 'B is dead!', b: 'A is dead!', c: 'both fine' } },
    { t: 'What follows', go: ['b>c', 'a>c'], msg: ['elect me', 'I lead!'], say: 'If B may start an election whenever it misses the leader, C is pulled back and forth. The leadership can change again and again, and hardly any work gets done.', note: { c: 'whom to follow?' } }] },
  { t: 'One-way cut', steps: [
    { t: 'A can send', go: ['a>b', 'a>c'], msg: ['heartbeat', 'heartbeat'], say: 'A’s heartbeats reach everybody. Nobody suspects it.' },
    { t: 'A hears nothing', go: ['b>a', 'c>a'], msg: ['✗ reply', '✗ reply'], bad: 1, say: 'The replies are lost. A can never learn that a write was stored, so no write finishes. The others see a healthy leader and wait. Without a rule for this case the group stands still.', note: { a: 'no replies' } },
    { t: 'The cure', say: 'A leader that has not heard from a majority for a while must resign by itself. Its heartbeats stop, and the others can choose a new leader.', note: { a: 'I step down' }, hot: ['a'] }] },
  { t: 'Gray failure', steps: [
    { t: 'The check says “fine”', go: 'c>a', msg: 'ping → pong in 1 ms', say: 'A answers small pings at once. The monitoring is green.', note: { a: 'healthy ✓' } },
    { t: 'The users say “broken”', go: 'b>a', msg: 'real work: 30 s', bad: 1, say: 'A’s disk needs seconds for each write. Real requests hang. Two observers, two opinions about the same machine: this difference is the mark of a gray failure.', note: { a: 'disk is dying' } }] }] });

K.fig('s06_fleet', { label: 'Private and shared circuit breakers', s: [['n', 'Program copies that call the server', 10, 500, 10, 200], ['b', 'Copies whose own path is broken', 0, 50, 5, 20, x => x + '%'], ['w', 'Pause before a new trial call', 1, 30, 1, 5, x => x + ' s']], pick: [['m', 'Where the breaker state lives', ['in each copy', 'one shared state for all', 'one state per zone']]],
  draw(v, g) {
    const bad = Math.round(v.n * v.b / 100), good = v.n - bad, trip = v.b >= 10, zones = 4;
    const served = v.m === 0 ? good : v.m === 1 ? (trip ? 0 : good) : Math.max(0, v.n - Math.ceil(v.b / 25 - 1e-9) * v.n / zones), learn = v.m === 0 ? v.n * 5 : v.m === 1 ? 20 : zones * 20, probes = v.m === 0 ? v.n : v.m === 1 ? 1 : zones;
    g.table(['What happens', 'Result with this choice'], [['The path of ' + v.b + '% of the copies is broken, the server is fine', 'copies still served: <b>' + fmt(served, 0) + '</b> of ' + good + ' that could be'], ['The server really dies', 'failed calls until everyone stops: about <b>' + fmt(learn) + '</b>'], ['While it is down', 'trial calls: ' + fmt(probes) + ' every ' + v.w + ' s'], ['It comes back', 'trial calls that may arrive together: <b>' + fmt(probes) + '</b>']]);
    return [['Each copy judges its own path', 'One vote for all: fast, and easily wrong', 'Copies that share a path share a state'][v.m], ['Slow to learn: every copy pays for its own 5 failures. But nobody is stopped by somebody else’s broken cable.', trip ? 'The broken ' + v.b + '% push the failure rate over the limit of 10%, and the healthy copies are refused too. A local problem became a global one.' : 'Fast to learn. As long as fewer than 10% of the calls fail, the healthy copies keep working.', 'The broken paths are assumed to lie in as few of the 4 zones as possible. Only copies in those zones are refused.'][v.m] + ' Model: a private breaker opens after 5 failures of its own, a shared one after 20 failures and at least 10% failing.'];
  } });

K.seq('s06_generals', { label: 'Two sides try to be sure', w: 640, actors: [['a', 'Crane driver A', 'client'], ['b', 'Crane driver B', 'client']], scenes: [
  { t: '1 message', steps: [
    { from: 'a', to: 'b', msg: 'lift at 9:00', say: 'Both cranes must lift the same bridge part at the same time. One alone breaks it. The radio loses messages.' }, { at: 'a', msg: 'did B hear me?', say: 'A does not know. If A lifts now and B did not hear, the part breaks.' }] },
  { t: '2 messages', steps: [
    { from: 'a', to: 'b', msg: 'lift at 9:00', say: 'The same start.' }, { from: 'b', to: 'a', msg: 'OK, 9:00', k: 'reply', say: 'Now A is sure that B knows.' }, { at: 'b', msg: 'did A get my OK?', say: 'If the OK was lost, A will not lift. So now B is the one who is unsure.' }] },
  { t: '3 messages', steps: [
    { from: 'a', to: 'b', msg: 'lift at 9:00', say: 'Again.' }, { from: 'b', to: 'a', msg: 'OK, 9:00', k: 'reply', say: 'Again.' }, { from: 'a', to: 'b', msg: 'got your OK', say: 'Now B is calm.' }, { at: 'a', msg: 'did B get that?', say: 'If not, B is still unsure and may not lift. A is unsure again. The doubt moves from side to side and never disappears.' }] },
  { t: 'What works instead', steps: [
    { from: 'a', to: 'b', msg: 'lift at 9:00 (×20)', say: 'Send it many times. The chance that all are lost becomes tiny. It is never zero.' }, { from: 'b', to: 'a', msg: 'OK (×20)', k: 'reply', say: 'The same in the other direction.' }, { at: 'a', msg: 'lift slowly, stop if it tilts', say: 'And make the action itself safe when the other side is missing: start small, check, undo. Real systems do both.' }] }] });

/* ===== Unit 2: copies and who is in charge ===== */
K.seq('s06_room', { label: 'Room 12 and three databases', w: 700, actors: [['g', 'Guest Ana', 'client'], ['h', 'Guest Bo', 'client'], ['d1', 'DB 1', 'db'], ['d2', 'DB 2', 'db']], scenes: [
  { t: 'Everyone decides', steps: [
    { from: 'g', to: 'd1', msg: 'room 12?', say: 'Ana asks database 1. Its copy says “free”.' }, { from: 'h', to: 'd2', msg: 'room 12?', say: 'Bo asks database 2 in the same second. Its copy also says “free”.' },
    { from: 'd1', to: 'g', msg: 'yours', k: 'reply', say: 'Database 1 accepts.' }, { from: 'd2', to: 'h', msg: 'yours', k: 'reply', say: 'Database 2 accepts as well.' }, { from: 'd1', to: 'd2', msg: 'Ana has 12', bad: 1, say: 'Now they exchange news. Both answers were already given. No amount of copying can take one back.' }] },
  { t: 'One decides', steps: [
    { from: 'g', to: 'd1', msg: 'room 12?', say: 'Database 1 is the leader for all bookings. The others only copy.' }, { from: 'h', to: 'd2', msg: 'room 12?', say: 'Bo reaches a follower.' }, { from: 'd2', to: 'd1', msg: 'room 12 for Bo?', say: 'The follower does not decide. It passes the question on.' },
    { at: 'd1', msg: 'Ana first, Bo second', say: 'One place, one order. The second booking meets a room that is taken.' }, { from: 'd1', to: 'g', msg: 'yours', k: 'reply', say: 'Ana gets it.' }, { from: 'd1', to: 'd2', msg: 'log 41: 12 → Ana', k: 'async', say: 'The leader sends its decisions to the copies, numbered, in order.' }, { from: 'd2', to: 'h', msg: 'taken', k: 'reply', say: 'Bo hears the truth.' }] }] });

K.fig('s06_ack', { h: 236, label: 'Which confirmed writes survive a failover', pick: [['a', 'The leader answers “saved” when …', ['its own disk has the write', 'the follower has received it', 'the follower has it on disk', 'the follower has applied it']], ['f', 'What happens', ['the leader’s machine is lost', 'the leader is lost and the follower restarts']]],
  s: [['r', 'Writes still on the way to the follower', 0, 4, 1, 2], ['d', 'Received, not yet on the follower’s disk', 0, 3, 1, 1], ['p', 'On its disk, not yet applied', 0, 3, 1, 1]],
  draw(v, g) {
    const R = 10 - v.r, F = R - v.d, A = F - v.p, told = [10, R, F, A][v.a], live = v.f ? F : R;
    [['leader’s disk', 10], ['follower received', R], ['follower’s disk', F], ['follower applied', A], ['client was told', told], ['after the failover', live]].forEach(([t, n], j) => {
      const y = 8 + j * 37; g.px.text(150, y + 20, t, 'end', j > 3);
      range(10).forEach(i => { const on = i < n, lost = j === 4 && i < told && i >= live, extra = j === 5 && i < live && i >= told; g.px.rect(162 + i * 44, y, 40, 30, lost ? RED : extra ? K.PURPLE : j === 4 ? K.ORANGE : j === 5 ? K.GREEN : K.BLUE, null, on ? 0.45 : 0.05); if (on) g.px.text(182 + i * 44, y + 20, String(i + 1), 'middle', true); });
    });
    const lost = Math.max(0, told - live), ex = Math.max(0, live - told), rg = (a, b) => (b - a === 1 ? 'write ' + b : 'writes ' + (a + 1) + ' to ' + b);
    return [lost ? 'Lost although the client was told “saved”: ' + rg(live, told) : 'No confirmed write is lost', (ex ? 'The opposite also happens: ' + rg(told, live) + ' survived, and nobody was told “saved”. Those clients will try again, so repeating must be safe. ' : '') + (lost ? 'Every write between the last confirmed one and the last surviving one is gone.' : 'Everything the clients heard about is on the machine that takes over.') + ' Model: one follower, and it is the one that takes over.'];
  } });

K.seq('s06_split', { label: 'Two masters', w: 760, actors: [['c', 'Clients west', 'client'], ['a', 'DB west (master)', 'db'], ['b', 'DB east', 'db'], ['d', 'Clients east', 'client'], ['w', 'Watcher', 'service']], scenes: [
  { t: 'A timeout decides', steps: [
    { from: 'a', to: 'b', msg: 'copy 1 to 80', k: 'async', say: 'The western database is the master. The eastern one copies.' }, { from: 'w', to: 'a', msg: 'alive?', k: 'lost', say: 'The line between west and east breaks. The watcher sits in the east and hears nothing.' },
    { from: 'w', to: 'b', msg: 'you are master', say: 'After 10 seconds of silence it promotes the eastern copy.' }, { from: 'c', to: 'a', msg: 'write 81', say: 'In the west nobody noticed. The old master still works and still says “saved”.' }, { from: 'd', to: 'b', msg: 'write 81′', say: 'The new master takes other writes under the same numbers.' },
    { at: 'b', msg: 'line is back: two different 81s', bad: 1, say: 'Two histories, both confirmed to customers. Every way out loses something or needs people who compare rows by hand.' }] },
  { t: 'A majority decides', actors: [['c', 'Clients west', 'client'], ['a', 'West (leader)', 'db'], ['b', 'East', 'db'], ['m', 'North', 'db'], ['d', 'Clients east', 'client']], steps: [
    { from: 'a', to: 'b', msg: 'write 81', k: 'lost', say: 'Three databases now. The west is cut off from both others.' }, { from: 'a', to: 'm', msg: 'write 81', k: 'lost', say: 'A write counts only when 2 of 3 have it. The west has 1.' }, { from: 'a', to: 'c', msg: 'sorry, not saved', k: 'reply', say: 'The old leader is still running and still believes in itself. But it cannot confirm anything.' },
    { from: 'b', to: 'm', msg: 'vote for me?', say: 'East asks north. Two of three can talk.' }, { from: 'm', to: 'b', msg: 'yes, term 2', k: 'reply', say: 'East becomes the leader of the next term.' }, { from: 'd', to: 'b', msg: 'write 81′', say: 'Only this side can finish writes. There is one history. The price: the west cannot write until the line is back.' }] }] });

K.fig('s06_major', { h: 170, label: 'Which side of a cut may continue', s: [['n', 'Machines in the group', 1, 9, 1, 5], ['k', 'Machines left of the cut', 0, 9, 1, 2]],
  draw(v, g) {
    const k = Math.min(v.k, v.n), q = Math.floor(v.n / 2) + 1, L = k >= q, R = v.n - k >= q, x = i => 60 + i * 56 + (i >= k ? 36 : 0);
    range(v.n).forEach(i => { const on = i < k ? L : R; g.px.dot(x(i), 70, 21, on ? K.GREEN : K.MUTED); g.px.text(x(i), 75, on ? '✓' : '✗', 'middle', true, 15).style.fill = 'var(--paper)'; });
    if (k > 0 && k < v.n) g.px.line(x(k) - 46, 20, x(k) - 46, 120, RED, 3, '7 5');
    g.px.text(20, 145, 'majority of ' + v.n + ' = ' + q, 'start', true); g.px.text(300, 145, 'survives the loss of ' + (v.n - q), 'start', true);
    return [L ? 'The left side has ' + k + ' of ' + v.n + ' and may decide' : R ? 'The right side has ' + (v.n - k) + ' of ' + v.n + ' and may decide' : 'No side has a majority: everything stops, and nothing goes wrong', 'Two sides can never both have more than half. ' + (v.n % 2 === 0 ? 'With ' + v.n + ' machines you survive the loss of ' + (v.n - q) + ', the same as with ' + (v.n - 1) + '. The extra machine buys no safety against failures, and an even cut stops everything.' : 'To survive f lost machines you need 2f + 1. Here f = ' + (v.n - q) + '.')];
  } });

K.flow('s06_chain', { w: 680, h: 250, label: 'Chain replication', nodes: { w: [70, 60, 'Writer', 'client'], h: [160, 170, 'Head', 'db'], m: [340, 170, 'Middle', 'db'], t: [520, 170, 'Tail', 'db'], r: [610, 60, 'Reader', 'client'] }, edges: ['w>h', 'h>m', 'm>t', 't>r'], scenes: [
  { t: 'A write', steps: [
    { t: 'In at the head', go: 'w>h', msg: 'x = 5', say: 'Every write enters at the first machine, which puts them in order.', note: { h: 'x = 5' } }, { t: 'Down the chain', go: 'h>m', msg: 'x = 5', say: 'Each machine stores it and passes it on. The head sends it once, not once per copy.', note: { m: 'x = 5' } },
    { t: 'At the tail', go: 'm>t', msg: 'x = 5', say: 'When the tail has it, everybody before it has it too. The write is now complete.', note: { t: 'x = 5' } }, { t: 'Answer and read', go: 't>r', msg: 'x = 5', say: 'The tail confirms the write and answers all reads. It only ever shows complete writes, so reads are never stale and never shown too early.' }] },
  { t: 'The middle fails', edges: [['h>t', { dash: 1, bend: -110 }]], steps: [
    { t: 'A gap', go: 'h>m', msg: 'x = 6', bad: 1, down: 'm', say: 'The middle machine dies. Writes stop, because the chain is broken. Reads at the tail go on.', note: { h: 'x = 6', t: 'x = 5' } },
    { t: 'Somebody must decide', say: 'A small separate group of machines keeps the list “who is in the chain”. It removes the middle and tells the others. That group itself needs agreement (unit 5).', hot: ['h', 't'] },
    { t: 'Repair', go: 'h>t', msg: 'x = 6', say: 'The head sends everything the tail may have missed, and the chain is whole again with two machines. A new machine joins at the end later.', note: { t: 'x = 6' } }] }] });

K.sort('s06_arr', ['one leader', 'several leaders', 'no leader', 'chain'], [
  ['A ticket shop in one city: every sale must see the one before', 0, 'One place that orders all writes, with copies next to it.'], ['A notes app that must accept edits on a phone without network', 1, 'Each device takes writes by itself and merges later. A device is a small leader.'],
  ['An office suite with a writable site on each of three continents, conflicts settled per field', 1, 'Each site accepts writes. Conflicts are expected and have a rule.'], ['Sensor readings that must be stored even if some machines are down; each reading has its own key', 2, 'Any machine takes the write, a few copies must answer, and keys never conflict.'],
  ['Large blocks for a file system: strict reads, and the network card of the first machine must not send three copies', 3, 'Each machine sends the block once, and the tail answers.'], ['Bank accounts, one data centre, automatic takeover', 0, 'Conflicts are not acceptable, so one leader orders the writes.']]);

K.fig('s06_quorum', { h: 190, label: 'Two groups that must share a machine', s: [['n', 'Machines n', 3, 9, 1, 5], ['w', 'Copies needed for a write, W', 1, 9, 1, 3], ['e', 'Votes needed for a new leader, E', 1, 9, 1, 3]],
  draw(v, g) {
    const W = Math.min(v.w, v.n), E = Math.min(v.e, v.n), o = W + E - v.n;
    range(v.n).forEach(i => { const x = 60 + i * 62, a = i < W, b = i >= v.n - E; if (a) g.px.rect(x - 25, 38, 50, 32, K.BLUE, null, 0.5); if (b) g.px.rect(x - 25, 92, 50, 32, K.ORANGE, null, 0.5); g.px.text(x, 86, String(i + 1), 'middle', true); if (a && b) g.px.text(x, 142, 'both', 'middle', true); });
    g.px.text(35, 28, 'write stored here (W = ' + W + ')', 'start'); g.px.text(35, 166, 'votes came from here (E = ' + E + '), placed as badly as possible', 'start');
    return [o > 0 ? 'Safe: at least ' + o + ' voter' + (o > 1 ? 's' : '') + ' knows every finished write' : 'Unsafe: a new leader can be elected by machines that never saw the write', W + ' + ' + E + ' = ' + (W + E) + (o > 0 ? ' > ' : ' is not more than ') + v.n + '. Writes go on with ' + (v.n - W) + ' machine' + (v.n - W === 1 ? '' : 's') + ' down, a change of leader works with ' + (v.n - E) + ' down.' + (o > 0 && 2 * E <= v.n ? ' Two elections could now use separate voters. Paxos survives that, because its ballot numbers belong to one proposer each. Raft’s “one vote per term” does not.' : '')];
  } });

const PLACE = [['all 5 in one rack', [5]], ['3 + 2 in two racks', [3, 2]], ['2 + 2 + 1 in three zones', [2, 2, 1]], ['5 different racks', [1, 1, 1, 1, 1]], ['1 + 1 + 1 (only three machines)', [1, 1, 1]]];
const noMajority = (pl, p, q) => { const n = pl.reduce((a, b) => a + b, 0), need = Math.floor(n / 2) + 1; let d = [1]; pl.forEach(m => { const one = Array(m + 1).fill(0); for (let k = 0; k <= m; k++) { let c = 1; for (let i = 0; i < k; i++) c = c * (m - i) / (i + 1); one[k] = (1 - q) * c * (1 - p) ** k * p ** (m - k); } one[0] += q; const e = Array(d.length + m).fill(0); d.forEach((x, i) => one.forEach((y, k) => { e[i + k] += x * y; })); d = e; }); return d.slice(0, need).reduce((a, b) => a + b, 0); };
K.fig('s06_racks', { h: 218, label: 'Time without a majority for five placements', s: [['p', 'One machine is down', 0.1, 3, 0.1, 1, x => fmt(x, 1) + '% of the time'], ['q', 'A whole rack or zone is down', 0, 0.5, 0.01, 0.05, x => fmt(x) + '% of the time']],
  draw(v, g) {
    const M = PLACE.map(([, pl]) => noMajority(pl, v.p / 100, v.q / 100) * 525600), top = Math.max(...M, 1);
    PLACE.forEach(([t], i) => { const y = 8 + i * 42, w = M[i] / top * 270; g.px.text(225, y + 20, t, 'end', true); g.px.rect(236, y, Math.max(2, w), 30, i < 2 ? K.ORANGE : K.BLUE, null, 0.55); g.px.text(246 + w, y + 20, fmt(M[i], M[i] < 10 ? 1 : 0) + ' min', 'start', true); });
    return ['Five machines in one rack: ' + fmt(M[0], 0) + ' minutes a year without a majority. In five racks: ' + fmt(M[3], 1), 'With 0% rack failures all rows with five machines are equal. Even 0.05% is enough to spoil the first two rows. ' + (M[4] < M[0] ? 'Three machines in three racks beat five in one.' : 'With such reliable racks, five machines in one beat three in three.') + ' Model: machines and racks fail independently of each other.'];
  } });

/* ===== Unit 3: what may a reader see? ===== */
K.seq('s06_score', { label: 'A goal that comes and goes', w: 720, actors: [['a', 'Ana', 'client'], ['r1', 'Copy 1', 'db'], ['m', 'Leader', 'db'], ['r2', 'Copy 2', 'db'], ['b', 'Bo', 'client']], scenes: [
  { t: 'Two friends', steps: [
    { at: 'm', msg: 'goal! score 1', say: 'The leader stores the goal.' }, { from: 'm', to: 'r1', msg: '1', k: 'async', say: 'Copy 1 hears of it at once. Copy 2 is slow today.' }, { from: 'r1', to: 'a', msg: 'score 1', k: 'reply', say: 'Ana refreshes and shouts “Goal!”' },
    { from: 'r2', to: 'b', msg: 'score 0', k: 'reply', bad: 1, say: 'Bo hears her, refreshes, and sees 0. His question started after her answer had arrived.' }] },
  { t: 'One person, two copies', steps: [
    { at: 'm', msg: 'goal! score 1', say: 'The same goal.' }, { from: 'm', to: 'r1', msg: '1', k: 'async', say: 'Copy 1 has it, copy 2 does not.' }, { from: 'r1', to: 'a', msg: 'score 1', k: 'reply', say: 'Ana sees 1.' }, { from: 'r2', to: 'a', msg: 'score 0', k: 'reply', bad: 1, say: 'She refreshes again, lands on copy 2, and the goal is gone. For her, time ran backwards.' }] }] });

/* a brute-force checker for tiny histories: op = [client, start, end, 'w' or 'r', value, register] */
const search = (ops, before) => { const go = (left, st, out) => { if (!left.length) return out; for (const o of left) { if (left.some(p => p !== o && before(p, o))) continue; const rest = left.filter(p => p !== o), g = o[5] || 'x'; if (o[3] === 'w') { const r = go(rest, { ...st, [g]: o[4] }, [...out, o]); if (r) return r; } else if ((st[g] || 0) === o[4]) { const r = go(rest, st, [...out, o]); if (r) return r; } } return null; }; return go(ops, {}, []); };
const own = (a, b) => a[0] === b[0] && a[1] < b[1];
const linear = H => search(H, (a, b) => a[2] < b[1]), sequential = H => search(H, own);
const causal = H => {
  const n = H.length, C = H.map((a, i) => H.map((b, j) => i !== j && (own(a, b) || (a[3] === 'w' && b[3] === 'r' && a[4] === b[4])))); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (C[i][k] && C[k][j]) C[i][j] = true;
  const ix = new Map(H.map((o, i) => [o, i])); return [...new Set(H.map(o => o[0]))].every(c => search(H.filter(o => o[3] === 'w' || o[0] === c), (a, b) => C[ix.get(a)][ix.get(b)]));
};
const HIST = [
  ['1. Two readers during one slow write', [['Ana', 0, 10, 'w', 1], ['Bo', 1, 3, 'r', 0], ['Cem', 5, 7, 'r', 1]], 'The change may “happen” at any instant between 0 and 10. Put it at 4, and both answers fit.'],
  ['2. New, and then old', [['Ana', 0, 10, 'w', 1], ['Bo', 1, 3, 'r', 1], ['Cem', 5, 7, 'r', 0]], 'Bo saw 1 at time 3 at the latest, so the change had happened. Cem started later and saw 0. No single instant fits both.'],
  ['3. The write was finished', [['Ana', 0, 2, 'w', 1], ['Bo', 5, 7, 'r', 0]], 'The write was over at 2, the read began at 5. In real time the order is fixed, so 0 is too old. Without real time you may put the read first.'],
  ['4. One reader goes backwards', [['Ana', 0, 10, 'w', 1], ['Bo', 1, 3, 'r', 1], ['Bo', 5, 7, 'r', 0]], 'Bo saw 1 and later 0. No order of the three steps explains this and keeps Bo’s own order.'],
  ['5. Two readers disagree about the order', [['Ana', 0, 9, 'w', 1], ['Bo', 0, 9, 'w', 2], ['Cem', 1, 3, 'r', 1], ['Cem', 5, 7, 'r', 2], ['Dia', 1, 3, 'r', 2], ['Dia', 5, 7, 'r', 1]], 'Cem needs “1 before 2”, Dia needs “2 before 1”. One order for all cannot do both. The two writes knew nothing of each other, so causal consistency has no objection.'],
  ['6. Both readers agree', [['Ana', 0, 9, 'w', 1], ['Bo', 0, 9, 'w', 2], ['Cem', 1, 3, 'r', 2], ['Cem', 6, 8, 'r', 1], ['Dia', 4, 6.5, 'r', 2]], 'Order: write 2, Cem reads 2, Dia reads 2, write 1, Cem reads 1. Every step lies inside its bar.'],
  ['7. Answer without its reason', [['Ana', 0, 1, 'w', 1], ['Bo', 2, 3, 'r', 1], ['Bo', 4, 5, 'w', 2], ['Cem', 6, 7, 'r', 2], ['Cem', 8, 9, 'r', 1]], 'Bo wrote 2 after he had seen 1, so 1 comes before 2 for everybody. Cem saw 2 and then 1 again.'],
  ['8. A write that never got an answer', [['Ana', 0, 10, 'w', 1], ['Bo', 2, 3, 'r', 0], ['Bo', 5, 6, 'r', 1], ['Cem', 7, 8, 'r', 1]], 'Ana’s program crashed while waiting, so her bar has no end. The write may take effect at any later time, or never. Here it took effect between 3 and 6.']];
const lanes = (g, H, open, regs) => { const C = [...new Set(H.map(o => o[0]))]; C.forEach((c, j) => { const y = 34 + j * 44; g.px.text(48, y + 17, c, 'end', true); g.px.line(56, y + 12, 606, y + 12, 'var(--line)', 1); H.filter(o => o[0] === c).forEach(o => { const x = 62 + o[1] * 53, w = (o[2] - o[1]) * 53, pend = open && o[3] === 'w'; g.px.rect(x, y, w, 25, o[3] === 'w' ? K.ORANGE : K.BLUE, null, 0.35); if (pend) g.px.text(x + w - 4, y + 17, '?', 'end', true); g.px.text(x + w / 2, y + 17, (o[3] === 'w' ? 'write ' : 'read: ') + (regs ? o[5] + ' = ' : '') + o[4], 'middle', true, w < 75 ? 11 : 13); }); }); return C.length; };
K.fig('s06_hist', { h: 236, label: 'Bars are operations from question to answer', pick: [['h', 'History (the value starts at 0)', HIST.map(x => x[0])], ['s', 'Verdict', ['decide by yourself first', 'show it']]],
  draw(v, g) {
    const [, H, why] = HIST[v.h]; g.px.text(62, 18, 'time →', 'start'); lanes(g, H, v.h === 7);
    if (!v.s) return ['Which models allow this?', 'Look for one instant inside each bar at which the operation could have happened. Then switch the verdict on.'];
    const y = ok => (ok ? '<b>allowed ✓</b>' : 'not allowed ✗'), L = linear(H), Q = sequential(H), C = causal(H);
    g.table(['Linearizable', 'Sequential', 'Causal', 'Eventual'], [[y(L), y(Q), y(C), y(true)]]);
    const o = L || Q; return [L ? 'Fine for every model' : Q ? 'Only a clock on the wall proves that something is wrong' : C ? 'No common order exists' : 'Even causal consistency forbids it', why + (o ? ' One order that explains it: ' + o.map(q => q[0] + (q[3] === 'w' ? ' writes ' : ' reads ') + q[4]).join(', ') + '.' : '')];
  } });

K.seq('s06_token', { label: 'Reading your own change from a copy', w: 680, actors: [['p', 'Phone', 'client'], ['l', 'Leader', 'db'], ['f1', 'Copy 1', 'db'], ['f2', 'Copy 2', 'db']], scenes: [
  { t: 'Any copy', steps: [
    { from: 'p', to: 'l', msg: 'nick = “Kiwi”', say: 'You change your nickname.' }, { from: 'l', to: 'p', msg: 'saved', k: 'reply', say: 'Saved at position 57 of the leader’s log.' }, { from: 'l', to: 'f1', msg: 'log 57', k: 'async', say: 'Copy 1 gets it soon. Copy 2 is at 52.' },
    { from: 'f2', to: 'p', msg: 'nick = “Bear”', k: 'reply', bad: 1, say: 'The page reloads from copy 2. Your change seems to have failed, so you type it again.' }] },
  { t: 'With a position', steps: [
    { from: 'p', to: 'l', msg: 'nick = “Kiwi”', say: 'The same change.' }, { from: 'l', to: 'p', msg: 'saved, position 57', k: 'reply', say: 'The answer carries the position. The phone remembers the largest one it has seen.' },
    { from: 'p', to: 'f2', msg: 'nick? at least 57', say: 'Every read sends it along.' }, { at: 'f2', msg: 'I have applied 52: wait or refuse', say: 'Copy 2 knows that it is too old for you. For other people it may answer at once.' }, { from: 'p', to: 'f1', msg: 'nick? at least 57', say: 'The phone, or the router, tries copy 1.' },
    { from: 'f1', to: 'p', msg: '“Kiwi”, position 60', k: 'reply', say: 'Fresh enough. The phone now remembers 60, so later reads cannot go back behind 60 either.' }] }] });

K.seq('s06_causal', { label: 'An answer that arrives before its question', w: 680, actors: [['a', 'Ana (Lima)', 'client'], ['b', 'Bo (Oslo)', 'client'], ['c', 'Cem (Seoul)', 'client']], scenes: [
  { t: 'No rule', steps: [
    { from: 'a', to: 'b', msg: 'Is the river flooded?', say: 'Ana asks the group. Her message reaches Bo quickly.' }, { from: 'b', to: 'c', msg: 'No, all dry', say: 'Bo answers. His message reaches Cem first.' }, { at: 'c', msg: 'sees “No, all dry”', bad: 1, say: 'Cem reads an answer without a question.' },
    { from: 'a', to: 'c', msg: 'Is the river flooded?', k: 'async', say: 'The question took a slow road. Every copy has all messages in the end, and still Cem was misled.' }] },
  { t: 'With “after”', steps: [
    { from: 'a', to: 'b', msg: 'A1: Is the river flooded?', say: 'Every message has a name.' }, { from: 'b', to: 'c', msg: 'B1 (after A1): No, all dry', say: 'Bo’s app adds what Bo had seen when he wrote.' }, { at: 'c', msg: 'A1 is missing: hold B1 back', say: 'Cem’s app waits with B1. Messages that do not depend on A1 are shown at once.' },
    { from: 'a', to: 'c', msg: 'A1: Is the river flooded?', k: 'async', say: 'The question arrives.' }, { at: 'c', msg: 'show A1, then B1', say: 'Now both appear, in an order that makes sense. No leader was asked.' }] }] });

K.seq('s06_cap', { label: 'Two worlds that look the same to one machine', w: 660, actors: [['x', 'Ana', 'client'], ['a', 'Machine A', 'db'], ['b', 'Machine B', 'db'], ['y', 'Bo', 'client']], scenes: [
  { t: 'World 1', steps: [
    { at: 'a', msg: 'the line between A and B is cut', bad: 1, say: 'Bed 5 is free on both machines. Then the line breaks.' }, { from: 'y', to: 'b', msg: 'bed 5 free?', say: 'Bo asks B.' }, { from: 'b', to: 'y', msg: 'free', k: 'reply', say: 'Nothing has changed anywhere. “Free” is the correct answer.' }] },
  { t: 'World 2', steps: [
    { at: 'a', msg: 'the line between A and B is cut', bad: 1, say: 'The same cut.' }, { from: 'x', to: 'a', msg: 'take bed 5', say: 'Ana reaches A.' }, { from: 'a', to: 'x', msg: 'done', k: 'reply', say: 'A must answer every request, so it says “done”.' }, { from: 'y', to: 'b', msg: 'bed 5 free?', say: 'Later Bo asks B.' }, { from: 'b', to: 'y', msg: 'free', k: 'reply', bad: 1, say: 'B has seen exactly the same as in world 1, so it gives the same answer. Here it is wrong.' }] },
  { t: 'Two honest ways out', steps: [
    { at: 'b', msg: 'way 1: “I cannot say right now”', say: 'B refuses. The answers stay correct, and some people get none. (Or A refuses to say “done”.)' }, { at: 'b', msg: 'way 2: “free, as of 10:42”', say: 'B answers with what it knows, and says how old it is. Everyone gets an answer, and some answers are out of date. The choice belongs to each question.' }] }] });

K.sort('s06_promise', ['about time and copies', 'about transactions', 'both together'], [
  ['After a write is confirmed, every later read shows it', 0, 'This is linearizability for one object.'], ['The result equals some order in which the transactions ran one after another', 1, 'Serializability. The order may differ from the clock on the wall.'],
  ['One order of whole transactions, and it agrees with real time', 2, 'Strict serializability.'], ['I always see my own changes', 0, 'A session guarantee: about copies, for one person.'],
  ['All my reads come from one consistent photo of the database', 1, 'Snapshot isolation. It says nothing about how old the photo is.'], ['If transfer 1 was confirmed before transfer 2 began, no report shows 2 without 1', 2, 'Transactions plus real time. Spanner calls it external consistency.']]);

const TWO = [['Ana', 0, 2, 'w', 1, 'x'], ['Ana', 5, 7, 'r', 0, 'y'], ['Bo', 0, 2, 'w', 1, 'y'], ['Bo', 5, 7, 'r', 0, 'x']];
K.fig('s06_compose', { h: 146, label: 'Two registers seen alone and together', pick: [['m', 'Look at', ['only door x', 'only door y', 'both doors']], ['r', 'Rule', ['sequential: keep each person’s own order', 'linearizable: also keep real time']]],
  draw(v, g) {
    const H = TWO.filter(o => v.m === 2 || o[5] === 'xy'[v.m]); lanes(g, H, false, true); g.px.text(62, 18, 'time →   (0 = open, 1 = locked)', 'start');
    const o = v.r ? linear(H) : sequential(H);
    return [o ? 'Allowed ✓' : 'Not allowed ✗', o ? 'One order: ' + o.map(q => q[0] + (q[3] === 'w' ? ' locks ' : ' reads ') + q[5] + (q[3] === 'r' ? ' = ' + q[4] : '')).join(', then ') + '.' : v.r ? 'The read began after the other person’s write had been confirmed, and still shows the old value. You can see it on one door alone.' : 'Ana’s read of y must come before Bo’s write of y. That comes before Bo’s read of x, which must come before Ana’s write of x. That comes before Ana’s read. The chain is a circle.'];
  } });
}
