{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;

/* a changed control starts the simulation again */
K.fresh = (v, s, key, start) => { if (s.K === undefined) s.K = key; if (s.K !== key) { s = v.$ = start(v); s.K = key; } return s; };

/* ================= Unit 1 ================= */
K.fig('s11_poll', { s: [['n', 'Open phones (thousands)', 1, 1000, 1, 600], ['p', 'Each phone asks every … seconds', 1, 60, 1, 2], ['c', 'Something new every … seconds', 1, 600, 1, 90]], draw(v, g) {
  const n = v.n * 1000, q = n / v.p, m = n / v.c, use = Math.min(1, v.p / v.c); g.table(['', 'Asking', 'Pushing'], [['Messages per second, on average', K.big(q), K.big(m)], ['Of these with something new', fmt(use * 100, 1) + ' %', '100 %'], ['Age of the news, on average', fmt(v.p / 2, 1) + ' s + travel', 'travel only'], ['Busiest second', K.big(q), K.big(n) + ' at once'], ['Held between messages', 'nothing', K.big(n) + ' open lines']]);
  return [q > m ? 'Pushing sends ' + fmt(q / m, 1) + ' times fewer messages' : q < m ? 'Here pushing sends ' + fmt(m / q, 1) + ' times MORE messages' : 'Both send the same number', q > m ? 'But look at the last two rows. The open lines must be kept, and one new question goes to everybody in the same second.' : 'News comes more often than the phones would ask. Then pushing every change is the expensive way. Combine several changes into one message.'];
} });

K.flow('s11_line', { w: 720, h: 230, label: 'An open line is notes in four machines', nodes: { p: [70, 90, 'Phone', 'client'], r: [250, 90, 'Mobile network', 'ext'], b: [450, 90, 'Balancer', 'lb'], s: [640, 90, 'Quiz server', 'service'] }, edges: ['p>r', 'r>b', 'b>s'], scenes: [
  { t: 'Open and silent', steps: [
    { t: 'Open', go: ['p>r', 'r>b', 'b>s'], msg: ['hello', '', ''], say: 'The phone opens a line. Each machine on the way writes a note: “these two belong together”.', note: { p: 'note: line 7', r: 'note: line 7', b: 'note: line 7', s: 'note: line 7, Mia' } },
    { t: 'Silence', say: 'Nobody speaks for a minute. Nothing travels at all. The line is these four notes and nothing else.' },
    { t: 'Push', go: ['s>b', 'b>r', 'r>p'], msg: ['question 8', '', ''], say: 'The server speaks first. It looks into its note, and each machine passes the message on because it still has its own.' }] },
  { t: 'One note is thrown away', steps: [
    { t: 'Open', go: ['p>r', 'r>b', 'b>s'], msg: ['hello', '', ''], say: 'The same start.', note: { p: 'note: line 7', r: 'note: line 7', b: 'note: line 7', s: 'note: line 7, Mia' } },
    { t: 'Ten silent minutes', hot: ['r'], say: 'The mobile network has little space for notes. It throws away those that were not used for some minutes. It tells nobody.', note: { r: '(thrown away)' } },
    { t: 'Push', go: ['s>b', 'b>r'], msg: ['question 8', '', ''], bad: 1, say: 'The server speaks. The network does not know line 7 any more and drops the message.' },
    { t: 'Who knows?', say: 'The phone shows “connected”. The server also believes that the line is open. Both are wrong, and both will stay wrong until somebody sends something and waits for an answer.', note: { p: '“connected”', s: '“connected”' } }] }] });

K.trace('s11_sse', { code: `
GET /quiz/42/events
200 OK, text/event-stream

id: 7
data: question 7 is open

: still here

id: 8
event: score
data: {"team":"Owls",
data:  "points":31}

id: 9
data: question 8 is op`, steps: [
  { line: [1, 2], vars: { 'last id': '(none)', 'events handed over': '0' }, say: 'One ordinary request. The answer has no length, because it does not end.' },
  { line: [4, 5], say: 'Two fields arrive. Nothing happens yet: the event is not finished.' },
  { line: 6, vars: { 'last id': '7', 'events handed over': '1: “question 7 is open”' }, say: 'The <b>empty line</b> ends the event. Now the program in the page is called.' },
  { line: 7, say: 'A line that starts with a colon is a comment. The browser ignores it. Its only purpose is to be traffic, so that no machine on the way throws its note away.' },
  { line: [9, 10, 11, 12], say: 'An event can have a name, and several data lines. The browser joins them with a line break.' },
  { line: 13, vars: { 'last id': '8', 'events handed over': '2: “score”, one JSON text' }, say: 'Empty line: done.' },
  { line: [14, 15], vars: { 'last id': '8' }, say: 'The train enters a tunnel here. Event 9 has no empty line at its end, so it <b>does not count</b>. The last id stays 8.' },
  { line: 1, vars: { 'sent with the new request': 'Last-Event-ID: 8' }, say: 'After a few seconds the browser opens the stream again by itself, and says which event it saw last. If the server keeps old events, it sends 9 completely.' }] });

K.seq('s11_hand', { label: 'The opening handshake of a WebSocket', w: 660, row: 40, actors: [['c', 'Browser', 'client'], ['s', 'Quiz server', 'service']], scenes: [
  { t: 'Opening', steps: [
    { from: 'c', to: 's', msg: 'TCP: hello', say: 'First an ordinary TCP connection: one round trip.' }, { from: 's', to: 'c', msg: 'TCP: hello back', k: 'reply', say: 'The road exists.' },
    { from: 'c', to: 's', msg: 'TLS 1.3 hello', say: 'Then encryption: one more round trip.' }, { from: 's', to: 'c', msg: 'certificate, keys', k: 'reply', say: 'From here on, nobody on the way can read along.' },
    { from: 'c', to: 's', msg: 'GET /line  Upgrade: websocket  Key: dGhl…', say: 'An ordinary HTTP request with a wish: “let us stop speaking HTTP”. The key is 16 random bytes.' },
    { at: 's', msg: 'SHA-1(key + fixed text)', say: 'The server glues a fixed text from the standard behind the key and computes a hash.' },
    { from: 's', to: 'c', msg: '101 Switching Protocols  Accept: s3pP…', k: 'reply', say: '101 means: agreed. The browser computes the same hash and compares. After this line there is no HTTP on this connection any more.' },
    { from: 's', to: 'c', msg: 'question 8 is open', k: 'async', say: 'The server speaks without being asked.' }, { from: 'c', to: 's', msg: 'answer: B', k: 'async', say: 'And the phone speaks without waiting for its turn.' }] },
  { t: 'An old server', steps: [
    { from: 'c', to: 's', msg: 'GET /line  Upgrade: websocket  Key: dGhl…', say: 'The same request reaches a program that knows nothing about WebSockets.' },
    { from: 's', to: 'c', msg: '200 OK  <html>…', k: 'reply', say: 'It ignores the wish and answers with a page.' },
    { at: 'c', msg: 'no 101, no right hash: give up', k: 'crash', say: 'The browser closes. This is what the hash is for: nobody can say “yes” by accident. It is <b>not</b> a proof of identity, and not encryption.' }] }] });

const HX = n => n.toString(16).padStart(2, '0'), frameHead = (L, mask) => { const m = mask ? 128 : 0; return L < 126 ? [0x81, m | L] : L < 65536 ? [0x81, m | 126, L >> 8, L & 255] : [0x81, m | 127, 0, 0, 0, 0, (L / 16777216) & 255, (L >> 16) & 255, (L >> 8) & 255, L & 255]; };
K.fig('s11_frame', { h: 92, w: 640, label: 'The bytes in front of a message', s: [['l', 'Length of the text in bytes', 0, 70000, 1, 40, x => fmt(x, 0)]], pick: [['d', 'Who sends', ['the server', 'the phone (must mask)'], 0]], draw(v, g) {
  const H = frameHead(v.l, v.d), M = v.d ? ['37', 'fa', '21', '3d'] : [], parts = [...H.map((b, i) => [HX(b), i === 0 ? ORANGE : i === 1 ? BLUE : PURPLE]), ...M.map(b => [b, GREEN])]; parts.forEach(([t, c], i) => { g.px.rect(10 + i * 40, 14, 36, 34, c, '', 0.25); g.px.text(28 + i * 40, 36, t, 'middle', true, 14); }); g.px.rect(10 + parts.length * 40, 14, 70, 34, SOFT, '', 0.6); g.px.text(45 + parts.length * 40, 36, 'text', 'middle', false, 13);
  g.legend([['kind', ORANGE], ['mask bit + length', BLUE], ...(H.length > 2 ? [['real length', PURPLE]] : []), ...(v.d ? [['mask', GREEN]] : [])], 78, 20);
  return [parts.length + ' bytes in front of ' + fmt(v.l, 0) + ' bytes', (v.l < 126 ? 'The length fits into the second byte.' : v.l < 65536 ? 'The second byte says 126: “the real length stands in the next two bytes”.' : 'The second byte says 127: “the real length stands in the next eight bytes”.') + ' An HTTP request with cookies carries some 500 to 1,000 bytes in front of the same text.'];
} });

K.trace('s11_pending', { code: `
pending = {}

def ask(q):
    n = next_number()
    pending[n] = Future(timeout=5)
    send({"t": "ask", "n": n, "q": q})
    return pending[n]

def on_message(m):
    if m["t"] == "reply":
        f = pending.pop(m["n"], None)
        if f: f.set(m["answer"])
    elif m["t"] == "event":
        show(m)`, steps: [
  { line: [3, 4, 5, 6], vars: { pending: '{17: score?}', 'on the wire': 'ask 17: score?' }, say: 'The phone asks for the score. It writes the number 17 on the question and keeps a note.' },
  { line: [3, 4, 5, 6], vars: { pending: '{17: score?, 18: my team?}', 'on the wire': 'ask 18: my team?' }, say: 'It does not wait. A second question leaves with the number 18.' },
  { line: [13, 14], vars: { 'on the wire': 'event: question 8 is open' }, say: 'Something arrives. It is <b>no</b> answer at all. A program that thinks “the next message is my answer” would now show a quiz question as the score.' },
  { line: [10, 11, 12], vars: { pending: '{17: score?}', 'on the wire': 'reply 18: Owls' }, say: 'The answer to 18 comes first, because it was quicker to compute. The number finds the right note.' },
  { line: 5, vars: { pending: '{}', 'on the wire': '(nothing for 5 s)' }, say: 'Answer 17 never comes. After 5 seconds the note reports a timeout. Without a time limit it would wait for ever, and the list would grow.' },
  { line: [11, 12], vars: { 'on the wire': 'reply 17: 31 points (late)' }, say: 'Now it arrives after all. No note, so it is ignored. That is the right thing: somebody has already been told “no answer”.' }] });

K.sort('s11_close', ['Come back by yourself, after a random pause', 'Change something first', 'Stay away'], [
  ['1001: the server is going away (a deploy)', 0, 'Another server is waiting. The random pause keeps the crowd apart.'],
  ['1006: the line broke, no goodbye was received', 0, 'This is what a tunnel looks like. Nobody ever sends 1006, your own browser reports it.'],
  ['1009: message too big', 1, 'The same message would be refused again. Make it smaller or send it over HTTP.'],
  ['4401 (your own code): the token has expired', 1, 'Fetch a new token, then open again. With the old one you would knock for ever.'],
  ['1000: normal end, the quiz is over', 2, 'There is nothing to come back for.'],
  ['4403 (your own code): this account is blocked', 2, 'Coming back changes nothing. A loop here is an attack on your own server.'],
  ['1013: try again later, the server is full', 0, 'Come back, but with a longer pause than usual.'],
  ['1002: protocol error in the frames of this app version', 1, 'A bug. The app must be updated. Reconnecting repeats it.']]);

K.seq('s11_auth', { label: 'Signing in on a line that lives for hours', w: 740, row: 38, actors: [['x', 'Other web page', 'ext'], ['c', 'Mia’s browser', 'client'], ['g', 'Quiz server', 'service'], ['a', 'Accounts', 'db']], scenes: [
  { t: 'The stranger’s page', steps: [
    { from: 'x', to: 'c', msg: 'new WebSocket(quiz…)', bad: 1, say: 'Mia visits a strange page while she is signed in to the quiz. A script there opens a line to the quiz server.' },
    { from: 'c', to: 'g', msg: 'Upgrade + Mia’s cookie', say: 'The browser adds the cookie of the quiz site, as it always does. The usual protection for foreign requests (CORS) does <b>not</b> apply to WebSockets.' },
    { at: 'g', msg: 'Origin: strange.example', say: 'But the browser also writes where the script came from. If the server does not look at it, the stranger now reads along as Mia.' },
    { from: 'g', to: 'c', msg: '403, wrong Origin', k: 'reply', say: 'The server compares the Origin with its own list and refuses. One line of code.' }] },
  { t: 'A ticket', steps: [
    { from: 'c', to: 'g', msg: 'POST /ticket, normal sign-in', say: 'The script in a page cannot add its own header to a WebSocket. So it first asks for a ticket over normal HTTP.' },
    { from: 'g', to: 'c', msg: 'ticket t9, 30 s, once', k: 'reply', say: 'Random, short, valid for a single use. Addresses end up in log files, so a long-lived token has no place there.' },
    { from: 'c', to: 'g', msg: 'Upgrade /line?ticket=t9', say: 'The ticket opens the line and is worthless afterwards.' }] },
  { t: 'Thrown out at 21:10', steps: [
    { from: 'c', to: 'g', msg: 'subscribe team Owls', say: '20:00. Mia is a member. The server asks once and remembers it in the line.' }, { from: 'g', to: 'a', msg: 'member?', say: 'Every subscription is checked, not only the opening.' }, { from: 'a', to: 'g', msg: 'yes, version 5', k: 'reply', say: 'She hears the team chat.' },
    { at: 'a', msg: '21:10 Mia removed, version 6', say: 'The team removes her. Her line is still open, and it still has the old “yes”.' },
    { from: 'a', to: 'g', msg: 'changed: Mia, Owls, v6', k: 'async', say: 'The change is announced to all servers with a line of Mia or of this team.' },
    { at: 'g', msg: 'subscription ends', say: 'Within a second she hears nothing more. As a safety net, the server also checks each subscription again every few minutes: announcements can be lost.' }] }] });

K.fig('s11_hol', { h: 250, w: 640, label: 'One lost packet and the messages after it', s: [['r', 'Messages per second', 5, 60, 5, 20], ['t', 'Round trip (ms)', 20, 300, 10, 100]], pick: [['m', 'Road', ['one line (WebSocket over TCP)', 'one stream per message (WebTransport)', 'datagrams (WebTransport)'], 0]], draw(v, g) {
  const n = 14, k = 3, dt = 1000 / v.r, late = 3 * dt + v.t, end = (n - 1) * dt + late + v.t / 2, xm = Math.max(end * 0.8, k * dt + v.t / 2 + late * 1.1), X = t => 78 + t / xm * 546; g.px.line(78, 50, 624, 50, MUTED, 2); g.px.line(78, 190, 624, 190, MUTED, 2); g.px.text(8, 54, 'sent', 'start', true); g.px.text(8, 194, 'shown', 'start', true); let held = 0;
  for (let i = 0; i < n; i++) { const s = i * dt, a = s + v.t / 2, back = k * dt + v.t / 2 + late; let q = a, c = BLUE; if (i === k) { q = v.m === 2 ? null : back; c = ORANGE; } else if (v.m === 0 && i > k && a < back) { q = back; c = PURPLE; held++; } if (X(s) > 628) continue; g.px.dot(X(s), 50, 5, c); if (q == null) { g.px.line(X(s), 50, X(s + v.t / 4), 118, c, 2, '4 4'); g.px.text(X(s + v.t / 4), 134, 'lost', 'middle', true, 12); continue; } g.px.line(X(s), 55, X(q), 185, c, i === k ? 2.5 : 1.6, i === k ? '6 4' : ''); g.px.dot(X(q), 190, 5, c); }
  g.legend([['arrives normally', BLUE], ['lost and sent again', ORANGE], ['arrived, but has to wait', PURPLE]], 228, 90);
  return [v.m === 0 ? held + ' messages wait for the lost one, up to ' + fmt(late, 0) + ' ms' : v.m === 1 ? 'Only the lost message is late, by ' + fmt(late, 0) + ' ms' : 'The lost message never comes. Nobody waits', 'Model: the loss is noticed after three later packets, then the repeat needs one round trip: 3 × ' + fmt(dt, 0) + ' + ' + v.t + ' = ' + fmt(late, 0) + ' ms. Real stacks have more tricks. ' + (v.m === 0 ? 'The later messages have already reached the phone, but TCP hands over bytes only in order.' : v.m === 1 ? 'Order between messages is now your own task.' : 'Right for positions and voice, wrong for chat.')];
} });

K.decide('s11_which', { start: 'fresh', at: {
  fresh: { q: 'May the news be as old as 10 seconds or more?', o: [['Yes', 'count'], ['No', 'dir']] },
  count: { q: 'Is the answer the same for many people, so that a cache can give it?', o: [['Yes', 'pollc'], ['No', 'often']] },
  often: { q: 'Would most answers say “nothing new”?', o: [['Yes, nearly all', 'dir'], ['No, there is usually something', 'poll']] },
  dir: { q: 'Does the phone itself send several messages per second, or need an answer within a blink?', o: [['Yes', 'loss'], ['No, a tap now and then', 'sse']] },
  loss: { q: 'Is a late message worthless (positions, voice, game moves of the last second)?', o: [['Yes', 'wt'], ['No, everything must arrive', 'ws']] },
  pollc: { a: 'Polling through a cache', why: 'The cache answers nearly everybody. No line to keep, nothing new to run. Add an ETag and a small random part to the interval.' },
  poll: { a: 'Plain polling', why: 'Every question brings something. An open line would save nothing.' },
  sse: { a: 'Server-sent events, and normal HTTP requests for the taps', why: 'One direction is enough. Reconnecting and “the last one I saw was …” are built in. Over HTTP/2 or HTTP/3 the stream shares the connection with everything else.' },
  ws: { a: 'WebSocket', why: 'Both sides speak often, and order matters. You build the matching of answers, reconnecting, catching up and the limits yourself.' },
  wt: { a: 'WebTransport with datagrams, and a WebSocket as the way back', why: 'Lost pieces are not repeated, so nothing waits for them. In all large browsers since March 2026; some company networks still block it.' } } });
//END-U1

/* ================= Unit 2 ================= */
K.fig('s11_fit', { s: [['c', 'Lines on this machine (thousands)', 10, 2000, 10, 600, x => fmt(x, 0)], ['k', 'Memory per line (KB)', 4, 100, 1, 30], ['h', 'Heartbeat every … seconds', 10, 120, 5, 30], ['m', 'Messages per line and minute', 0, 120, 1, 2]], draw(v, g) {
  const c = v.c * 1000, mem = c * v.k * 1e3, beats = 2 * c / v.h, msg = c * v.m / 60, cpu = (beats * 5 + msg * 20) / 1e6, net = (beats * 100 + msg * 400) * 8; const R = [['Memory', K.bytes(mem), '128 GB', mem / 128e9], ['Processor time', fmt(cpu, 1) + ' cores', '16 cores', cpu / 16], ['Network', fmt(net / 1e9, 2) + ' Gbit/s', '10 Gbit/s', net / 1e10], ['Open files (one per line)', fmt(c, 0), '1,048,576', c / 1048576]].sort((a, b) => b[3] - a[3]);
  g.table(['', 'Needed', 'The machine has', 'Used'], R.map((r, i) => [i ? r[0] : '<b>' + r[0] + '</b>', r[1], r[2], fmt(r[3] * 100, 0) + ' %'])); const t = R[0];
  return [t[3] > 1 ? 'Does not fit: ' + t[0].toLowerCase() + ' is used up first' : 'Fits. The tightest limit is ' + t[0].toLowerCase(), 'Assumed: 5 µs and 100 bytes per heartbeat packet, 20 µs and 400 bytes per message. Put in your own measurements. ' + (t[0][0] === 'O' ? 'The number of open files is only a setting of the system. Raise it, and look at the next row.' : t[0] === 'Memory' ? 'With quiet lines, memory decides. Raise the messages and watch the limit change its name.' : 'With busy lines, sending decides, not holding.')];
} });

K.fig('s11_beat', { s: [['h', 'Ping every … seconds', 5, 120, 5, 30], ['x', 'Give up after … missed answers', 1, 5, 1, 3], ['d', 'Lines that die silently per hour (percent)', 1, 30, 1, 5]], draw(v, g) {
  const c = 1e6, T = v.h * v.x, died = c * v.d / 100 / 3600, gh = died * T; g.table(['1,000,000 lines', ''], [['Pings per second', fmt(c / v.h, 0)], ['A dead line is found after about', fmt(T, 0) + ' s'], ['Lines that die silently, per second', fmt(died, 1)], ['Ghosts: dead lines still in the list', fmt(gh, 0)], ['With the default of TCP alone (2 h 11 min)', fmt(died * 7875, 0) + ' ghosts']]);
  return [fmt(gh, 0) + ' ghosts, ' + fmt(c / v.h, 0) + ' pings per second', T < 20 ? 'Quick, but a lift ride or a short radio gap now looks like death. Healthy lines are cut and return as new openings.' : v.h > 60 ? 'Few pings. But many machines on the way forget a line after 60 silent seconds, so this may kill healthy lines.' : 'A common choice. Ghosts = deaths per second × time until they are found (Little’s law).'];
} });

K.fig('s11_radio', { h: 190, w: 620, label: 'When the radio of the phone is awake', s: [['h', 'Something is sent every … seconds', 10, 900, 10, 30]], draw(v, g) {
  const tail = 11.6, on = Math.min(1, tail / v.h), mW = on * 1060 + (1 - on) * 11, Wh = mW * 24 / 1000, X = t => 20 + t / 600 * 580; g.px.text(20, 24, 'ten minutes in the pocket', 'start', true); g.px.rect(20, 40, 580, 60, BLUE, '', 0.12); for (let t = 0; t < 600; t += v.h) g.px.rect(X(t), 40, X(Math.min(600, t + Math.min(tail, v.h))) - X(t), 60, ORANGE, '', 0.75); g.px.line(20, 100, 600, 100, MUTED, 1.5); [0, 2, 4, 6, 8, 10].forEach(m => g.px.text(X(m * 60), 118, m + ' min', 'middle', false, 11)); g.legend([['radio awake (about 1,060 mW)', ORANGE], ['asleep (about 11 mW)', BLUE]], 146, 30);
  return ['Radio awake ' + fmt(on * 100, 0) + ' % of the time: ' + fmt(Wh, 1) + ' Wh per day', 'A phone battery holds about 15 to 20 Wh. Each tiny packet keeps the radio awake for some 11.6 seconds, because the network waits for more. (Measured on an LTE network in 2012. Newer phones and networks do better, the shape is the same.)'];
} });

K.seq('s11_bell', { label: 'A push message rings, the app fetches', w: 740, row: 38, actors: [['s', 'Quiz server', 'service'], ['a', 'Push service', 'ext'], ['p', 'Phone system', 'client'], ['q', 'Quiz app', 'client']], scenes: [
  { t: 'The bell', steps: [
    { at: 's', msg: 'no open line for Mia', say: 'The app is asleep. The system has closed its line some time ago. That is normal.' }, { from: 's', to: 'a', msg: 'Mia: new in quiz 42', say: 'The server asks Apple or Google to ring. The message is small (at most 4 KB) and carries no private text.' },
    { from: 'a', to: 'p', msg: 'ring', say: 'The phone keeps <b>one</b> line for all apps together. That is why this costs so little battery.' }, { from: 'p', to: 'q', msg: 'Mia taps', say: 'The person opens the app.' }, { from: 'q', to: 's', msg: 'I have up to 41', say: 'The app opens its own line and says what it has seen.' }, { from: 's', to: 'q', msg: '42, 43, 44', k: 'reply', say: 'It gets everything, not only the one that rang.' }] },
  { t: 'Three rings, one arrives', steps: [
    { at: 'p', msg: 'switched off for an hour', say: 'Mia is in a plane.' }, { from: 's', to: 'a', msg: 'new: 42', say: 'First ring.' }, { from: 's', to: 'a', msg: 'new: 43', say: 'Second.' }, { from: 's', to: 'a', msg: 'new: 44', say: 'Third.' },
    { at: 'a', msg: 'keeps only the last one', say: 'Apple’s service usually stores one message per app for a phone that cannot be reached. This is written in its documentation.' }, { from: 'a', to: 'p', msg: 'ring: 44', say: 'After landing, one ring.' }, { from: 'q', to: 's', msg: 'I have up to 41', say: 'If the messages themselves had been in the rings, 42 and 43 would be lost. But the ring was only a bell, so nothing is missing.' }] }] });

K.fig('s11_envel', { s: [['n', 'Listeners on this server (thousands)', 1, 200, 1, 100], ['j', 'Turn the message into bytes (µs)', 1, 100, 1, 20], ['w', 'Encrypt and send, per line (µs)', 1, 30, 1, 5]], pick: [['m', 'The program', ['turns it into bytes for every line', 'turns it into bytes once', 'once, but compresses for every line (30 µs)'], 0]], draw(v, g) {
  const n = v.n * 1000, A = [n * (v.j + v.w), v.j + n * v.w, v.j + n * (v.w + 30)], names = ['Bytes for every line', 'Bytes once', 'Once, compressed per line']; g.table(['', 'Processor time', 'With 8 cores, the last one gets it after'], A.map((x, i) => [i === v.m ? '<b>' + names[i] + '</b>' : names[i], K.dur(x / 1000), K.dur(x / 8000)]));
  return ['The last listener waits ' + K.dur(A[v.m] / 8000), v.m === 0 ? 'The same text is produced ' + fmt(n, 0) + ' times.' : v.m === 1 ? 'What remains is encrypting and sending. Every line has its own key, so this part cannot be shared.' : 'Compression with a memory per line makes every envelope different, and the shared work is lost again.'];
} });

const slow0 = () => ({ t: 0, q: [], h: [], cut: 0, max: 0, off: 0 }), SLOWP = ['no limit', 'keep the newest per kind', 'cut off when 3 s behind'];
K.anim('s11_slow', { h: 240, w: 620, label: 'How far behind a slow reader is', every: 180, s: [['r', 'Messages per second', 5, 60, 5, 20], ['t', 'Length of the tunnel (s)', 2, 20, 1, 8]], pick: [['p', 'Rule', SLOWP, 0]],
  start: () => slow0(), tick(s, v) { const dt = 0.5, tun = s.t >= 5 && s.t < 5 + v.t; if (!s.off) for (let i = 0; i < v.r * dt; i++) s.q.push(s.t); if (!tun) { if (s.off) { s.off = 0; s.q = []; } s.q.splice(0, Math.round(v.r * 1.5 * dt)); } if (v.p === 1 && s.q.length > 5) s.q = s.q.slice(-5); if (v.p === 2 && !s.off && s.q.length && s.t - s.q[0] > 3) { s.off = 1; s.cut++; s.q = []; } s.max = Math.max(s.max, s.q.length); s.t += dt; s.h.push([s.t, s.off || (tun && v.p === 1) ? s.t - 5 : s.q.length ? s.t - s.q[0] : 0, s.q.length]); },
  draw(v, g, s) { s = K.fresh(v, s, [v.r, v.t, v.p].join(), slow0); g.axes({ x: [0, 40], y: [0, 22], xt: [0, 10, 20, 30, 40], yt: [0, 5, 10, 15, 20], xl: 'seconds', yl: 'seconds behind the present' }); g.px.rect(g.X(5), 24, g.X(Math.min(40, 5 + v.t)) - g.X(5), 182, MUTED, 'tunnel', 0.15); g.text(5 + v.t / 2, 20.6, 'tunnel', 'middle', true); g.path(s.h.filter(p => p[0] <= 40), ORANGE, 3); const n = s.h.length ? s.h[s.h.length - 1] : [0, 0, 0];
    return [fmt(Math.max(0, n[1]), 1) + ' s behind, ' + n[2] + ' messages waiting on the server', s.t === 0 ? 'Press Run. The road is 1.5 times as fast as the messages, except in the tunnel.' : v.p === 0 ? 'Largest queue: ' + s.max + '. After the tunnel the reader sees old news for a long time, because it can only catch up slowly.' : v.p === 1 ? 'Never more than 5 waiting. After the tunnel the present is back at once. The steps in between are lost, which is fine for scores and positions.' : 'Cut off ' + s.cut + ' time(s). The server is free of this reader. After the tunnel the phone opens a new line and loads what it missed from the history.']; } });

K.seq('s11_drain', { label: 'Replacing a server that holds open lines', w: 700, row: 38, actors: [['p', 'Phone', 'client'], ['a', 'Old server', 'service'], ['b', 'New server', 'service']], scenes: [
  { t: 'Switch it off', steps: [
    { at: 'a', msg: 'stop: 50,000 lines end', k: 'crash', say: 'All phones of this server notice it in the same second.' }, { from: 'p', to: 'b', msg: 'open! (and 49,999 others)', bad: 1, say: 'All call at once. Each needs a key exchange, a sign-in, a look into the history.' }, { from: 'p', to: 'b', msg: 'answer to question 8', k: 'lost', say: 'What was on its way in this moment is lost, and the phone does not know it.' }] },
  { t: 'Drain it', steps: [
    { at: 'a', msg: 'takes no new lines', say: 'The balancer stops sending new phones here. The existing ones stay.' }, { from: 'a', to: 'p', msg: 'please move in 214 s', k: 'async', say: 'Each phone gets a <b>different</b> random time between 0 and 600 seconds. The server chooses the range, because only it knows how many there are.' },
    { from: 'p', to: 'b', msg: 'open, I have up to 881', say: 'After 214 s the phone opens the <b>new</b> line first. The old one still works.' }, { from: 'b', to: 'p', msg: 'ready, 882 follows', k: 'reply', say: 'The new line stands and has caught up.' }, { from: 'p', to: 'a', msg: 'goodbye (1000)', say: 'Only now the old line is closed. In between the phone heard some messages twice. It drops them by their number.' }, { at: 'a', msg: 'after 600 s: close the rest', say: 'Some old apps did not understand the request. They are cut off with code 1001. Few enough not to hurt.' }] }] });

const roll = (S, m) => { const c = Array(S).fill(1); let mv = 0, burst = 0; for (let i = 0; i < S; i++) { const x = c[i]; c[i] = 0; mv += x; if (m === 0) { for (let j = 0; j < S; j++) if (j !== i) c[j] += x / (S - 1); burst = Math.max(burst, x / (S - 1)); } else if (m === 1) { let rem = x; const o = c.map((_, j) => j).filter(j => j !== i), before = c.slice(); while (rem > 1e-9) { const lo = Math.min(...o.map(j => c[j])), L = o.filter(j => c[j] < lo + 1e-9), nx = Math.min(...o.filter(j => c[j] > lo + 1e-9).map(j => c[j])), add = Math.min(rem / L.length, nx - lo); L.forEach(j => { c[j] += add; }); rem -= add * L.length; } burst = Math.max(burst, ...o.map(j => c[j] - before[j])); } } return { c, mv: mv / S, burst }; };
K.roll = roll;
K.fig('s11_roll', { h: 250, w: 620, label: 'Lines per server after a rolling restart', s: [['s', 'Servers, restarted one after the other', 4, 40, 1, 20]], pick: [['m', 'A phone that must move goes to', ['a random other server', 'the server with the fewest lines'], 0]], draw(v, g) {
  const { c, mv, burst } = roll(v.s, v.m); g.axes({ x: [0, v.s + 1], y: [0, 2], xt: [1, Math.round(v.s / 2), v.s], yt: [0, 0.5, 1, 1.5, 2], xl: 'server, in the order of its restart', yl: 'lines, compared with the average' }); c.forEach((y, i) => g.bar(i + 1, y, y > 1.3 ? ORANGE : BLUE, 0.75, 'server ' + (i + 1) + ': ' + fmt(y, 2))); g.line(0, 1, v.s + 1, 1, MUTED, 1.5, '5 4'); if (v.m === 0) g.path(Array.from({ length: 41 }, (_, i) => [0.5 + i / 40 * v.s, Math.E - Math.exp(i / 40)]), GREEN, 2.5, '6 4');
  return ['First server ' + fmt(c[0], 2) + ' × average, last server ' + fmt(c[v.s - 1], 2) + ' ×', v.m === 0 ? 'Every line was moved ' + fmt(mv, 2) + ' times on average, although each server restarted only once. The dashed curve is e − eᵗ.' : 'Even at the end, except for the last server. But look at the price: every freshly started, empty server gets almost all moving lines at once (' + fmt(burst, 2) + ' × a normal server’s load). Each line moved ' + fmt(mv, 2) + ' times.'];
} });

const srnd = s => (K.hash('st' + s, 7) % 100000) / 100000;
const stormStep = (s, p, cap, W) => { const L = s.due[s.t] || []; const n = L.length, ok = Math.min(cap, n); L.sort((a, b) => a[1] - b[1]); for (let i = ok; i < n; i++) { const [k, z] = L[i], q = k + 1, r = srnd(z * 100000 + q * 7 + s.t); let d = p === 0 ? 5 : p === 1 ? Math.min(60, 2 ** q) : 1 + Math.floor(r * Math.min(60, 2 ** (q + 1))); (s.due[s.t + d] = s.due[s.t + d] || []).push([q, srnd(z * 99991 + q)]); } delete s.due[s.t]; s.h.push([s.t, n * 100, ok * 100]); s.done += ok; s.tries += n; s.t++; };
const stormStart = (p, W) => { const due = {}; for (let i = 0; i < 1000; i++) { const t = p === 3 ? Math.floor(srnd('a' + i) * W) : 0; (due[t] = due[t] || []).push([0, srnd('b' + i)]); } return { t: 0, due, h: [], done: 0, tries: 0 }; };
K.storm = (p, cap, W) => { const s = stormStart(p, W); while (s.done < 1000 && s.t < 3000) stormStep(s, p, cap, W); return { t: s.t, tries: s.tries * 100, peak: Math.max(...s.h.map(x => x[1])) }; };
K.anim('s11_storm', { h: 260, w: 620, label: 'Attempts to open a line, second by second', every: 220, s: [['c', 'The servers can open … lines per second', 2000, 20000, 1000, 5000], ['w', 'Spread (last rule only): 0 to … seconds', 5, 60, 5, 30]], pick: [['p', 'What a phone does after the break', ['tries at once, then every 5 s', 'tries at once, then waits 2, 4, 8 … s', 'tries at once, then waits a random time up to 4, 8, 16 … s', 'waits a random time first, then tries'], 0]],
  start: v => stormStart(v.p, v.w), tick(s, v) { if (s.done < 1000) stormStep(s, v.p, Math.round(v.c / 100), v.w); },
  draw(v, g, s) { s = K.fresh(v, s, [v.c, v.w, v.p].join(), x => stormStart(x.p, x.w)); const top = Math.max(v.c * 1.6, ...s.h.map(x => x[1])), xm = Math.max(40, s.t); g.axes({ pad: [64, 16, 24, 34], x: [-1, xm], y: [0, top * 1.05], xt: [0, Math.round(xm / 2), xm], yt: top > v.c * 10 ? [v.c, Math.round(top)] : [0, v.c, Math.round(top)], xl: 'seconds after the break', yl: 'attempts per second' }); s.h.forEach(([t, n, ok]) => { g.bar(t, n, ORANGE, 0.8, 't = ' + t + ' s: ' + n); g.bar(t, ok, GREEN, 0.8, 'opened: ' + ok); }); g.line(-1, v.c, xm, v.c, MUTED, 1.5, '5 4'); g.legend([['opened', GREEN], ['refused', ORANGE]], 14, 330);
    return [fmt(s.done * 100, 0) + ' of 100,000 lines are open, ' + fmt(s.tries * 100, 0) + ' attempts so far', s.done >= 1000 ? 'Done after ' + s.t + ' s. ' + (v.p === 0 ? 'The crowd came back together, every 5 seconds.' : v.p === 1 ? 'Longer pauses without chance: the waves stay together and only get rarer. Long empty times lie between them.' : v.p === 2 ? 'Chance breaks up the waves, but the first blow still hits with full force.' : s.tries > 1050 ? 'The window is too small. The floor is 100,000 / ' + fmt(v.c, 0) + ' = ' + fmt(1e5 / v.c, 0) + ' s, plus some room for chance.' : 'The first attempt was already spread out. Nearly nobody was refused.') : 'Press Run. The dashed line is what the servers can do.']; } });
//END-U2
}
