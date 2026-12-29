{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;

/* ================= Unit 3 ================= */
K.flow('s11_two', { w: 720, h: 330, label: 'Two servers with open lines', nodes: { m: [70, 70, 'Mia', 'client'], t: [70, 260, 'Tom', 'client'], a: [280, 70, 'Server A', 'service', 'holds Mia’s line'], b: [280, 260, 'Server B', 'service', 'holds Tom’s line'], h: [480, 165, 'Post office', 'queue'], d: [650, 165, 'Messages', 'db'] }, edges: ['m>a', 't>b', 'a>h', 'h>b', 'h>d'], scenes: [
  { t: 'Each server alone', steps: [
    { t: 'Mia writes', go: ['m>a'], msg: ['“ready?”'], say: 'Mia’s message arrives at server A, because her line ends there.' },
    { t: 'A looks', hot: ['a'], say: 'A looks for the members of the team among <b>its own</b> lines. Tom is not there.', note: { a: 'my lines: Mia' } },
    { t: 'Nothing', hot: ['t'], say: 'Tom sits next to Mia in the pub and sees nothing. With one server in the test, everything worked.', note: { t: '(nothing)' } }] },
  { t: 'With a post office', steps: [
    { t: 'B subscribes', go: ['b>h'], msg: ['send me: Owls'], say: 'When Tom’s line opened, server B told the post office: “I have somebody of team Owls”.', note: { h: 'Owls: A, B' } },
    { t: 'Mia writes', go: ['m>a', 'a>h'], msg: ['“ready?”', 'Owls: “ready?”'], say: 'Server A does not look for people. It hands the message to the post office with the name of the team.' },
    { t: 'Save', go: ['h>d'], msg: ['881'], say: 'The message is stored and gets its number. This comes first (lesson 4).' },
    { t: 'Deliver', go: ['h>b', 'b>t'], msg: ['881', '881'], say: 'The post office sends one copy to each server that asked. Server B hands it to Tom.' },
    { t: 'And Mia', go: ['h>a', 'a>m'], msg: ['881', '881'], say: 'Mia gets it back in the same way, with the number. Now her phone knows that it was accepted, and where it stands.' }] }] });

const spread = (S, m) => S * (1 - Math.pow(1 - 1 / S, m));
K.spread = spread;
K.fig('s11_spread', { h: 230, w: 620, label: 'On how many servers does a room live?', s: [['s', 'Servers', 2, 200, 1, 50], ['m', 'People in the room', 2, 1000, 1, 80]], draw(v, g) {
  const e = spread(v.s, v.m), xm = Math.max(100, v.m * 1.4); g.axes({ x: [1, xm], y: [0, v.s * 1.05], xt: [1, Math.round(xm / 2), Math.round(xm)], yt: [0, Math.round(v.s / 2), v.s], xl: 'people in the room', yl: 'servers with at least one of them' }); g.path(Array.from({ length: 121 }, (_, i) => { const x = 1 + i / 120 * (xm - 1); return [x, spread(v.s, x)]; }), BLUE, 3); g.dot(v.m, e, ORANGE, 6); g.line(1, v.s, xm, v.s, MUTED, 1.5, '5 4');
  return [fmt(e, 1) + ' of ' + v.s + ' servers need each message of this room', v.m <= v.s / 4 ? 'A small room: nearly every member sits on another server. ' + v.m + ' people, ' + fmt(e, 1) + ' copies between servers.' : e > 0.9 * v.s ? 'A large room lives on nearly every server. Then you may as well send its messages to all of them.' : 'If all members were put on one server on purpose, 1 copy would do. But then a person can be close to only one of his rooms.'];
} });

K.fig('s11_find', { s: [['s', 'Connection servers', 2, 200, 1, 50], ['m', 'Messages per second, whole system', 1000, 200000, 1000, 40000, x => fmt(x, 0)], ['e', 'Servers that need one message', 1, 50, 1, 6]], draw(v, g) {
  const e = Math.min(v.e, v.s), per = v.m * e / v.s; g.table(['', 'Megaphone: all to all', 'Subscriptions per room'], [['Each server receives per second', fmt(v.m, 0), fmt(per, 0)], ['Of these useful', fmt(100 * e / v.s, 1) + ' %', '100 %'], ['Copies between machines per second', K.big(v.m * v.s), K.big(v.m * e)], ['Must know who is where', 'no', 'yes, the list of subscriptions'], ['What happens when you double the servers', 'each still receives everything', 'each receives half']]);
  return ['With the megaphone each server handles ' + fmt(v.m, 0) + ' messages per second, of which ' + fmt(per, 0) + ' are useful', v.m > 50000 ? 'More servers do not help the megaphone: every new one gets everything, too.' : v.s <= 6 ? 'With few servers the megaphone is fine, and there is nothing to keep in order.' : 'It still works, but look at what happens when the messages grow.'];
} });

K.seq('s11_saved', { label: 'Store first, then push', w: 720, row: 38, actors: [['s', 'Quiz server', 'service'], ['d', 'Messages', 'db'], ['h', 'Post office', 'queue'], ['t', 'Tom’s phone', 'client']], scenes: [
  { t: 'Push first', steps: [
    { from: 's', to: 'h', msg: '“points: 31”', say: 'Quick: first to the screens, then into the table.' }, { from: 'h', to: 't', msg: '“points: 31”', say: 'Tom sees it and is happy.' }, { from: 's', to: 'd', msg: 'store', k: 'lost', bad: 1, say: 'The database refuses, or the server crashes at this moment.' }, { at: 't', msg: 'opens again: 30', say: 'Tom has seen something that never happened. You cannot take it back.' }] },
  { t: 'Store first', steps: [
    { from: 's', to: 'd', msg: 'store as 881', say: 'First the truth.' }, { from: 'd', to: 's', msg: 'done', k: 'reply', say: 'From now on the message exists, whatever happens.' }, { at: 's', msg: 'crash', k: 'crash', say: 'The server dies before it could push. Tom hears nothing. This is a <b>delay</b>, not a loss: 881 is in the table.' }, { from: 't', to: 'd', msg: 'I have 880, what else?', say: 'Tom’s phone asks at the next opportunity.' }, { from: 'd', to: 't', msg: '881', k: 'reply', say: 'And there it is.' }] },
  { t: 'Store, and make the push certain', steps: [
    { from: 's', to: 'd', msg: 'store 881', say: 'The table is also a log: every new row will be read by somebody.' }, { from: 'd', to: 'h', msg: '881 (read from the log)', k: 'async', say: 'A separate reader follows the log and hands each row over. If it crashes, it continues at its last place (outbox, change data capture: Workbook 08).' }, { from: 'h', to: 't', msg: '881', say: 'The push cannot be forgotten any more. It can come twice, and the number removes the second one.' }] }] });

K.trace('s11_gap', { code: `
last = 880
early = {}

def on_event(n, msg):
    global last
    if n <= last: return
    early[n] = msg
    while last + 1 in early:
        last += 1
        show(early.pop(last))
    if early:
        ask_for(last + 1, min(early) - 1)

def on_heartbeat(head):
    if head > last: ask_for(last + 1, head)`, steps: [
  { line: [1, 2], vars: { arrives: '', last: '880', early: '{}', screen: '… 880' }, say: 'The phone has shown everything up to 880.' },
  { line: [7, 8, 9, 10], vars: { arrives: '881', last: '881', screen: '… 880 881' }, say: '881 is the next one: show it.' },
  { line: [7, 11, 12], vars: { arrives: '883', early: '{883}', 'asks for': '882 to 882' }, say: '883 is too early. Something is missing. Keep it, and ask for the gap.' },
  { line: 6, vars: { arrives: '881 (again)', 'asks for': '' }, say: 'An old number: the same message a second time. Forget it. This line makes doubles harmless.' },
  { line: [7, 8, 9, 10], vars: { arrives: '882', last: '883', early: '{}', screen: '… 880 881 882 883' }, say: 'The gap is closed, and 883 follows by itself.' },
  { line: [14, 15], vars: { arrives: '(884 is lost, then silence)' }, say: '884 is lost, and nobody writes after it. There is <b>no gap to see</b>. The phone thinks that all is well.' },
  { line: [14, 15], vars: { arrives: 'heartbeat: newest is 884', 'asks for': '884 to 884' }, say: 'The heartbeat of the server carries the newest number. Now the phone knows. Without this, the last message is the one that gets lost.' }] });

K.fig('s11_resume', { s: [['g', 'Time in the tunnel (seconds)', 1, 3600, 1, 120, x => fmt(x, 0)], ['r', 'New messages per second in this room', 0.1, 20, 0.1, 0.5], ['k', 'The server keeps the last … minutes', 1, 60, 1, 10], ['b', 'Size of the complete state (KB)', 5, 500, 5, 60]], draw(v, g) {
  const n = Math.round(v.g * v.r), rep = n * 0.4, ok = v.g <= v.k * 60; g.table(['', 'Continue after my number', 'Load the state again'], [['Sends', n + ' messages, ' + fmt(rep, 1) + ' KB', fmt(v.b, 0) + ' KB'], ['Possible?', ok ? 'yes' : 'no, the server has forgotten them', 'always'], ['Who does the work', 'memory of one server', 'database'], ['Memory for this room', fmt(v.r * v.k * 60 * 0.4, 0) + ' KB', 'none']]);
  return [!ok ? 'Load the state again: the tunnel was longer than the memory' : rep < v.b ? 'Continue: ' + fmt(rep, 1) + ' KB in place of ' + v.b + ' KB' : 'Load the state again: ' + n + ' old messages are larger than the state', ok && rep >= v.b ? 'The phone could have continued. But nobody needs ' + n + ' steps to a state that fits into ' + v.b + ' KB.' : 'The server decides, not the phone. It must be able to answer: “too long ago, here is the state”.'];
} });

K.seq('s11_snap', { label: 'State plus changes, without a hole', w: 700, row: 36, actors: [['p', 'Phone', 'client'], ['l', 'Live channel', 'queue'], ['d', 'Table', 'db']], scenes: [
  { t: 'Load, then listen', steps: [
    { from: 'p', to: 'd', msg: 'the state, please', say: 'The obvious way: first the page, then the news.' }, { from: 'd', to: 'p', msg: 'state up to 40', k: 'reply', say: 'Complete up to number 40.' }, { from: 'd', to: 'l', msg: '41', k: 'async', say: 'In this moment 41 is written. The channel passes it to all listeners. The phone is not one of them yet.' }, { from: 'p', to: 'l', msg: 'listen', say: 'A tenth of a second too late.' }, { from: 'd', to: 'l', msg: '42', k: 'async', say: 'The next change.' }, { from: 'l', to: 'p', msg: '42', say: 'The phone has 40 and 42. If it does not look at the numbers, 41 is missing for ever.' }] },
  { t: 'Listen, then load', steps: [
    { from: 'p', to: 'l', msg: 'listen', say: 'First open the ears. Whatever comes is put into a box, not on the screen.' }, { from: 'd', to: 'l', msg: '41', k: 'async', say: '41 is written.' }, { from: 'l', to: 'p', msg: '41 (into the box)', say: 'It is in the box.' }, { from: 'p', to: 'd', msg: 'the state, please', say: 'Now load.' }, { from: 'd', to: 'p', msg: 'state up to 41', k: 'reply', say: 'The state already contains 41.' }, { from: 'l', to: 'p', msg: '42 (into the box)', say: '42 arrives a little later.' }, { at: 'p', msg: 'drop 41, apply 42', say: 'From the box, everything up to 41 is thrown away, the rest is applied. No hole, nothing twice.' }] },
  { t: 'A number that comes late', steps: [
    { from: 'p', to: 'l', msg: 'listen', say: 'The right order again. And still something goes wrong.' }, { at: 'd', msg: 'X takes 41, still working', say: 'Transaction X has already taken the number 41, but it is not finished.' }, { at: 'd', msg: 'Y takes 42, finished', say: 'Transaction Y overtakes it.' }, { from: 'd', to: 'p', msg: 'state up to 42', k: 'reply', bad: 1, say: 'The highest number that can be seen is 42. But 41 is <b>not</b> in the state.' }, { at: 'd', msg: 'X finished', say: 'Now 41 becomes visible.' }, { from: 'l', to: 'p', msg: '41', say: 'It arrives on the live channel.' }, { at: 'p', msg: '41 ≤ 42: dropped', k: 'crash', say: 'The phone thinks that it already has it. It is lost, although every rule was followed. “Up to 42” was a lie.' }] }] });

K.seq('s11_first', { label: 'Who was first?', w: 700, row: 36, actors: [['m', 'Mia', 'client'], ['r', 'Room Owls', 'service'], ['t', 'Tom', 'client']], scenes: [
  { t: 'Each screen by itself', steps: [
    { at: 'm', msg: 'shows: “B?”', say: 'Mia’s phone shows her own message at once.' }, { at: 't', msg: 'shows: “C!”', say: 'So does Tom’s, in the same second.' }, { from: 'm', to: 't', msg: '“B?”', k: 'async', say: 'Tom sees: C!, B?' }, { from: 't', to: 'm', msg: '“C!”', k: 'async', say: 'Mia sees: B?, C! Two screens, two stories. Nobody is wrong, and that is the problem.' }] },
  { t: 'The room decides', steps: [
    { from: 'm', to: 'r', msg: 'm-71: “B?”', say: 'Each message goes to <b>one</b> place, with a name that the phone gave it. Mia sees it in grey: “on its way”.' }, { from: 't', to: 'r', msg: 't-12: “C!”', say: 'Tom’s comes a moment later.' }, { at: 'r', msg: '881 = m-71, 882 = t-12', say: 'The room gives numbers. This is the order, for everybody and for ever.' }, { from: 'r', to: 'm', msg: '881 m-71, 882 t-12', k: 'async', say: 'Mia’s phone recognises m-71, turns it from grey to black and puts it in its place.' }, { from: 'r', to: 't', msg: '881 m-71, 882 t-12', k: 'async', say: 'On Tom’s phone, his own grey message moves down by one line. It jumps once, and then all see the same.' }] },
  { t: 'Sent twice', steps: [
    { from: 'm', to: 'r', msg: 'm-72: “yes”', say: 'Mia writes again.' }, { from: 'r', to: 'm', msg: '883 m-72', k: 'lost', say: 'It was accepted, but the line breaks before she learns it.' }, { from: 'm', to: 'r', msg: 'm-72: “yes”', say: 'After reconnecting, her phone sends it again with the <b>same</b> name.' }, { at: 'r', msg: 'm-72 is known', say: 'The room has seen this name. It writes nothing.' }, { from: 'r', to: 'm', msg: '883 m-72', k: 'reply', say: 'And answers with the old number.' }] }] });

K.fig('s11_lease', { h: 230, w: 640, label: 'Is Mia online?', s: [['l', 'Entry is valid for … s after the last sign', 20, 120, 5, 60], ['d', 'Phone dies silently at second', 20, 160, 5, 95], ['g', 'Show “offline” only after … more s', 0, 40, 5, 10]], pick: [['b', 'Laptop', ['closed', 'open from second 60 to 130'], 0]], draw(v, g) {
  const X = t => 90 + t / 300 * 530, bar = (y, a, b, c, op) => g.px.rect(X(a), y, Math.max(0, X(Math.min(300, b)) - X(a)), 20, c, '', op), beats = (a, b) => { const o = []; for (let t = a; t < b; t += 25) o.push(t); return o; }; const pb = beats(5, v.d), pe = pb[pb.length - 1] + v.l, lb = v.b ? beats(60, 130) : [], le = v.b ? 130 : 0, end = Math.max(pe, le), off = end + v.g;
  g.px.text(8, 34, 'phone', 'start', true); g.px.text(8, 84, 'laptop', 'start', true); g.px.text(8, 134, 'shown', 'start', true); bar(20, 5, v.d, BLUE, 0.75); bar(20, v.d, pe, ORANGE, 0.45); pb.forEach(t => g.px.dot(X(t), 30, 4, '#fff')); if (v.b) { bar(70, 60, 130, BLUE, 0.75); lb.forEach(t => g.px.dot(X(t), 80, 4, '#fff')); } bar(120, 5, off, GREEN, 0.75); bar(120, off, 300, MUTED, 0.25); g.px.text(X(Math.min(262, off + 6)), 134, 'offline', 'start', true, 12); g.px.line(X(v.d), 14, X(v.d), 146, ORANGE, 2, '4 4'); [0, 60, 120, 180, 240, 300].forEach(t => g.px.text(X(t), 166, t + ' s', 'middle', false, 11)); g.legend([['alive, with heartbeats', BLUE], ['dead, entry still valid', ORANGE], ['friends see a green dot', GREEN]], 196, 20); const wrong = Math.max(0, off - (v.b ? Math.max(v.d, 130) : v.d));
  return ['The green dot stays ' + fmt(wrong, 0) + ' s too long', v.b ? 'Two devices, one person: she is offline when the <b>last</b> entry has ended. The laptop said goodbye, so its entry ends at once.' : v.l < 50 ? 'Valid for less than two heartbeats (25 s each): one lost heartbeat makes a healthy person blink.' : 'Nobody can report the death of the phone. The entry simply runs out.'];
} });

K.fig('s11_quad', { h: 240, w: 620, label: 'Messages for the green dots of one group', s: [['n', 'Members online in the group', 5, 5000, 5, 500, x => fmt(x, 0)], ['c', 'Changes per person and hour', 1, 20, 1, 6], ['v', 'Names visible on one screen', 5, 50, 5, 20]], draw(v, g) {
  const q = n => n * (n - 1) * v.c / 3600, vis = n => n * Math.min(n - 1, v.v) * v.c / 3600, a = q(v.n), b = vis(v.n), ym = Math.max(1, a * 1.1); g.axes({ pad: [64, 16, 24, 34], x: [0, v.n], y: [0, ym], xt: [0, v.n / 2], yt: [0, ym / 2, ym].map(x => +x.toPrecision(2)), xl: 'members online', yl: 'messages per second' }); g.path(Array.from({ length: 81 }, (_, i) => [i / 80 * v.n, Math.max(0, q(i / 80 * v.n))]), ORANGE, 3); g.path(Array.from({ length: 81 }, (_, i) => [i / 80 * v.n, Math.max(0, vis(i / 80 * v.n))]), GREEN, 3); g.legend([['everybody hears about everybody', ORANGE], ['only names on the screen', GREEN]], 14, 200);
  return [fmt(a, a < 10 ? 1 : 0) + ' messages per second for one group, or ' + fmt(b, 1), 'Twice the members, four times the messages. If a phone asks only for the ' + v.v + ' names it shows, twice the members cost only twice as much.'];
} });

K.fig('s11_ocean', { s: [['d', 'One way between the continents (ms)', 20, 180, 5, 140], ['e', 'Phone to the nearest computing centre (ms)', 5, 60, 5, 15]], pick: [['h', 'The room gives its numbers in', ['Frankfurt', 'Sydney', 'both places, each for itself'], 0]], draw(v, g) {
  const P = ['Frankfurt', 'Sydney'], home = v.h, t = (a, b) => home === 2 ? (a === b ? 2 * v.e : 2 * v.e + v.d) : 2 * v.e + (a === home ? 0 : v.d) + (b === home ? 0 : v.d); g.table(['A message from … to …', 'arrives after', ''], [0, 1].flatMap(a => [0, 1].map(b => [P[a] + ' → ' + P[b], fmt(t(a, b), 0) + ' ms', home < 2 && a === b && a !== home ? 'crosses the ocean twice' : a !== b ? 'crosses it once' : '']))); const w = Math.max(...[0, 1].flatMap(a => [0, 1].map(b => t(a, b))));
  return [home === 2 ? 'Quick everywhere, but there is no common order' : 'One order for all. The slowest pair waits ' + fmt(w, 0) + ' ms', home === 2 ? 'Two people who write in the same moment are first on their own side. Later the two lists must be merged, and messages change their place on the screen.' : 'Two neighbours in ' + P[1 - home] + ' who chat in this room wait for ' + P[home] + ' each time. Give the room its home where most of its people are.'];
} });
//END-U3
}
