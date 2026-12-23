{
const { fmt } = K, RED = 'var(--red)';

/* ================= Unit 1: from an address to a page ================= */
K.seq('s02_enter', { label: 'One page load, message by message, with a clock', w: 700, row: 34, actors: [['p', 'Phone', 'client'], ['d', 'DNS resolver', 'ext'], ['w', 'weather.example', 'service']],
  scenes: [
    { t: 'First visit', steps: [
      { t: '0 ms', at: 'p', msg: 'you press Enter', say: 'The phone knows a name. To send anything it needs a number, the IP address of the machine.' },
      { t: '0 ms', from: 'p', to: 'd', msg: 'where is weather.example?', say: 'It asks a DNS resolver, the phone book of the internet. The resolver is close by: 20 ms there and back.' },
      { t: '20 ms', from: 'd', to: 'p', k: 'reply', msg: '203.0.113.20', say: 'Now the phone has an address. <b>Clock: 20 ms.</b>' },
      { t: '20 ms', from: 'p', to: 'w', msg: 'SYN: can we talk?', say: 'The first of three small TCP messages that open a connection. The server is far away: 80 ms there and back.' },
      { t: '100 ms', from: 'w', to: 'p', k: 'reply', msg: 'SYN-ACK: yes', say: 'One round trip spent, and no useful data has moved. <b>Clock: 100 ms.</b>' },
      { t: '100 ms', from: 'p', to: 'w', msg: 'ACK + TLS hello', say: 'The phone confirms and starts TLS, the part that makes the connection private.' },
      { t: '180 ms', from: 'w', to: 'p', k: 'reply', msg: 'certificate + key', say: 'The server proves its name and both sides now share a secret. <b>Clock: 180 ms.</b>' },
      { t: '180 ms', from: 'p', to: 'w', msg: 'GET /today', say: 'Only now does the phone ask for what you wanted.' },
      { t: '220 ms', at: 'w', msg: 'builds the page: 30 ms', say: 'The request needs 40 ms to arrive, then the server works for 30 ms.' },
      { t: '290 ms', from: 'w', to: 'p', k: 'reply', msg: '200 OK, the page', say: '<b>Clock: 290 ms.</b> The server worked for 30 ms. The other 260 ms were travel.' }] },
    { t: 'Next request, same connection', steps: [
      { t: '0 ms', from: 'p', to: 'w', msg: 'GET /week', say: 'The address is remembered and the connection is still open, so the phone asks at once.' },
      { t: '40 ms', at: 'w', msg: 'builds the page: 30 ms', say: 'Same work as before.' },
      { t: '110 ms', from: 'w', to: 'p', k: 'reply', msg: '200 OK, the page', say: '<b>Clock: 110 ms</b> in place of 290 ms. The server did not get faster. The lookup and two round trips of opening disappeared.' },
      { t: '110 ms', from: 'p', to: 'w', msg: 'GET /map', say: 'Another click, still the same connection.' },
      { t: '220 ms', from: 'w', to: 'p', k: 'reply', msg: '200 OK, the map', say: 'Again 110 ms.' },
      { t: '220 ms', from: 'p', to: 'w', msg: 'GET /warnings', say: 'And a third one.' },
      { t: '330 ms', from: 'w', to: 'p', k: 'reply', msg: '200 OK, no warnings', say: '<b>Three answers in 330 ms.</b> With a new connection for each, they would need 290 + 270 + 270 = 830 ms.' }] }] });
K.order('s02_order_enter', ['Turn the name into an IP address', 'Open a TCP connection', 'Agree on keys and check the certificate (TLS)', 'Send the HTTP request', 'The server does the work', 'The first byte of the answer arrives']);

K.fig('s02_loss', { h: 270, label: 'When each packet becomes usable, with TCP and with UDP', s: [['k', 'Which packet gets lost', 0, 10, 1, 4, x => (x ? 'packet ' + x : 'none')], ['r', 'Round trip time', 20, 200, 10, 80, x => x + ' ms']],
  draw(v, g) {
    const ow = v.r / 2, at = j => (j - 1) * 20 + ow, T = v.k ? at(v.k + 3) + v.r : 0, top = Math.ceil((Math.max(at(12), T) + 60) / 100) * 100;
    g.axes({ x: [0, 12.6], y: [0, top], xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], yt: [0, top / 4, top / 2, 3 * top / 4, top], xl: 'packet number, one sent every 20 ms', yl: 'ms until the program can use it' });
    let wait = 0;
    for (let j = 1; j <= 12; j++) {
      const t = v.k && j >= v.k ? Math.max(at(j), T) : at(j); if (j !== v.k && t > at(j)) wait++;
      g.dot(j - 0.12, t, K.ORANGE, 6, 'TCP, packet ' + j + ': ' + fmt(t) + ' ms');
      if (j !== v.k) g.dot(j + 0.12, at(j), K.BLUE, 6, 'UDP, packet ' + j + ': ' + fmt(at(j)) + ' ms');
      else { const x = g.X(j + 0.12), y = g.Y(at(j)); g.px.line(x - 6, y - 6, x + 6, y + 6, RED, 3); g.px.line(x - 6, y + 6, x + 6, y - 6, RED, 3); }
    }
    g.legend([['TCP', K.ORANGE], ['UDP (✗ = never arrives)', K.BLUE]], 14, 330);
    return v.k ? [wait + ' good packets wait behind the gap', 'TCP notices the gap after three more packets, asks again and gets packet ' + v.k + ' at ' + fmt(T) + ' ms. Everything after it waits, even though it already arrived. UDP hands over what it has and leaves a hole.'] : ['Nothing lost: both are equally fast', 'After the connection is open, TCP is not slower than UDP. The difference appears when something goes missing.'];
  } });

K.flow('s02_dns', { w: 700, h: 310, label: 'How a name becomes an address', nodes: {
  p: [62, 150, 'Phone', 'client'], r: [238, 150, 'Resolver', 'service', 'remembers answers'], root: [450, 48, 'Root server', 'ext', 'knows .example'], tld: [596, 150, '.example server', 'ext', 'knows who runs it'], a: [450, 252, 'Zone server', 'db', 'weather.example'] },
  edges: ['p>r', 'r>root', 'r>tld', 'r>a'],
  scenes: [
    { t: 'Nobody has asked before', steps: [
      { t: 'Ask', go: 'p>r', msg: 'address?', say: 'The phone asks its resolver, usually run by the internet provider or a public service.' },
      { t: 'Start at the top', go: 'r>root', msg: 'who has .example?', say: 'The resolver knows nothing yet. It starts at a root server, which knows only who runs each ending.' },
      { t: 'One step down', go: 'r>tld', msg: 'who has weather.example?', say: 'The server for the ending points to the owner’s own name server.' },
      { t: 'Ask the owner', go: 'r>a', msg: 'address?', say: 'The zone server is the only one with the real answer.' },
      { t: 'Answer with an expiry time', go: ['a>r', 'r>p'], msg: ['.20, keep 300 s', '.20'], say: 'The answer carries a <b>TTL</b>, time to live: 300 seconds. The resolver keeps a copy that long.', note: { r: 'has .20, 300 s left' } }] },
    { t: 'Everyone after that', steps: [
      { t: 'Ask', go: 'p>r', msg: 'address?', say: 'Another phone asks the same resolver ten seconds later.', note: { r: 'has .20, 290 s left' } },
      { t: 'From memory', go: 'r>p', msg: '.20', say: 'No other server hears about it. This is why DNS survives billions of questions.' }] },
    { t: 'You move the server', steps: [
      { t: 'Change the record', say: 'The owner writes a new address. Nobody is told. Copies stay out there until they expire.', hot: ['a'], note: { a: 'now .77', r: 'has .20, 240 s left' } },
      { t: 'Old answer', go: 'r>p', msg: 'old .20', bad: 1, say: 'For up to 300 seconds this resolver sends people to the old address. If the old machine is off, they see an error.' },
      { t: 'Copy expires', go: ['r>a', 'a>r'], msg: ['address? → .77', ''], say: 'After the TTL the resolver asks again and learns the new address. Until then, keep the old machine running.', note: { r: 'has .77, 300 s left' } }] }] });

K.seq('s02_tcpgap', { label: 'A lost TCP segment holds back later bytes', w: 700, actors: [['s', 'Sender', 'client'], ['k', 'Operating system', 'service'], ['a', 'Program', 'service']], steps: [
  { from: 's', to: 'k', msg: 'bytes 1–100', say: 'Every byte has a number. The receiving operating system stores what arrives.' },
  { from: 'k', to: 's', k: 'reply', msg: 'ACK 101', say: 'The acknowledgement names the next byte it expects: “I have everything up to 100”.' },
  { from: 's', to: 'k', k: 'lost', msg: 'bytes 101–200', say: 'This piece is dropped somewhere on the way. Nobody says so.' },
  { from: 's', to: 'k', msg: 'bytes 201–300', say: 'The next piece arrives. There is a hole before it.' },
  { from: 'k', to: 's', k: 'reply', msg: 'ACK 101 (again)', say: 'The answer repeats: I still need byte 101. Newer TCP versions add “but I do have 201–300” (selective acknowledgement).' },
  { from: 'k', to: 'a', k: 'reply', msg: 'bytes 1–100 only', say: 'The program may read only what has no hole in front of it. Bytes 201–300 sit in memory, unusable. This is <b>head-of-line blocking</b>.' },
  { from: 's', to: 'k', msg: 'bytes 101–200 (again)', say: 'Repeated ACKs or a timer tell the sender to send the piece again.' },
  { from: 'k', to: 's', k: 'reply', msg: 'ACK 301', say: 'The hole is closed, so the acknowledgement jumps to 301.' },
  { from: 'k', to: 'a', k: 'reply', msg: 'bytes 101–300', say: 'Everything is handed over in order. The ACK was sent <b>before</b> the program looked at the bytes, so an ACK never means “saved”.' }] });

K.trace('s02_frame', { code: `
def read_messages(sock):
    buf = ""
    while True:
        buf += sock.recv(4096)
        while ":" in buf:
            size, rest = split(buf, ":")
            size = int(size)
            if len(rest) < size:
                break
            yield rest[:size]
            buf = rest[size:]`, steps: [
  { line: 2, vars: { 'sent': '5:SUNNY4:RAIN', buf: '(empty)' }, say: 'Each message starts with its length and a colon. The sender wrote two messages.' },
  { line: 4, vars: { 'recv gave': '5:SU', buf: '5:SU' }, say: 'The first read returns only four characters. TCP may cut the stream anywhere.' },
  { line: [6, 7, 8], vars: { size: '5', rest: 'SU' }, say: 'We know the message is 5 long and have 2 characters.' },
  { line: 9, say: 'Not enough yet. Leave the inner loop and read more. Code without this test would process “SU”.' },
  { line: 4, vars: { 'recv gave': 'NNY4:RA', buf: '5:SUNNY4:RA' }, say: 'The second read brings the end of one message <b>and</b> the start of the next.' },
  { line: 10, vars: { yields: 'SUNNY', rest: 'SUNNY4:RA' }, say: 'Now 5 characters are there. The first message is complete.' },
  { line: 11, vars: { buf: '4:RA' }, say: 'Keep what is left. Throwing it away is the second classic bug.' },
  { line: [6, 8, 9], vars: { size: '4', rest: 'RA' }, say: 'The next message is half here. Wait again.' },
  { line: [4, 10], vars: { 'recv gave': 'IN', buf: '(empty)', yields: 'RAIN' }, say: 'Three reads, two messages. The number of reads never tells you the number of messages.' }] });

K.seq('s02_tls', { label: 'TLS handshakes compared', w: 640, actors: [['p', 'Phone', 'client'], ['s', 'Server', 'service']], scenes: [
  { t: 'TLS 1.3: one round trip', steps: [
    { from: 'p', to: 's', msg: 'hello, my half of the key, the name I want', say: 'The phone guesses which kind of key the server likes and sends its half at once.' },
    { from: 's', to: 'p', k: 'reply', msg: 'my half, certificate, proof (encrypted)', say: 'The server answers with its half. From the two halves both sides compute the same secret. A listener who saw both halves cannot.' },
    { at: 'p', msg: 'check: right name? trusted signer? not expired?', say: 'The certificate says “this key belongs to weather.example” and is signed by an authority the phone already trusts.' },
    { from: 'p', to: 's', msg: 'finished + GET /today', say: 'The request rides along with the last handshake message. Cost: <b>1 round trip</b> before the request.' }] },
  { t: 'TLS 1.2: two round trips', steps: [
    { from: 'p', to: 's', msg: 'hello, these are the methods I know', say: 'In the older version the phone first lists what it can do.' },
    { from: 's', to: 'p', k: 'reply', msg: 'use this one, certificate, my half', say: 'The server chooses. First round trip gone.' },
    { from: 'p', to: 's', msg: 'my half, finished', say: 'Only now can the phone send its half of the key.' },
    { from: 's', to: 'p', k: 'reply', msg: 'finished', say: 'Second round trip gone.' },
    { from: 'p', to: 's', msg: 'GET /today', say: 'With 80 ms per round trip, TLS 1.2 costs 80 ms more than 1.3 on every new connection.' }] }] });

K.fig('s02_rtt', { h: 150, label: 'Where the time goes for several requests', s: [['r', 'Round trip time', 5, 300, 5, 80, x => x + ' ms'], ['n', 'Requests, one after another', 1, 20, 1, 6]],
  pick: [['t', 'Handshakes', ['TCP + TLS 1.3 (2 round trips)', 'TCP + TLS 1.2 (3 round trips)', 'QUIC, used by HTTP/3 (1 round trip)']], ['c', 'Connections', ['one, kept open', 'a new one for every request']]],
  draw(v, g) {
    const k = [2, 3, 1][v.t], work = 30, set = k * v.r, ask = v.r + work, total = v.c ? v.n * (set + ask) : set + v.n * ask, W = 560, x0 = 30; let x = x0;
    const seg = (ms, c, tip) => { const w = ms / total * W; g.px.rect(x, 50, Math.max(0.5, w - 1), 44, c, tip, 0.75); x += w; };
    for (let i = 0; i < v.n; i++) { if (i === 0 || v.c) seg(set, K.ORANGE, 'opening: ' + set + ' ms'); seg(ask, K.BLUE, 'request ' + (i + 1) + ': ' + ask + ' ms'); }
    g.legend([['opening a connection', K.ORANGE], ['asking and waiting (30 ms of work each)', K.BLUE]], 26, 40);
    g.px.text(x0, 118, '0', 'start'); g.px.text(x0 + W, 118, K.dur(total, 2), 'end', true);
    const open = v.c ? v.n * set : set;
    return [K.dur(total, 2) + ' in total, ' + fmt(100 * open / total, 0) + '% of it spent opening connections', v.c ? 'Every request pays the opening cost again. Switch to one kept-open connection and compare.' : 'The opening cost is paid once. The more requests share it, the less it matters.'];
  } });

K.fig('s02_hol', { h: 230, label: 'Packets of three files and one loss', s: [['L', 'Lost packet', 0, 12, 1, 2, x => (x ? 'number ' + x : 'none')]], pick: [['m', 'Protocol', ['HTTP/1.1, one connection', 'HTTP/2 over TCP', 'HTTP/3 over QUIC'], 1]],
  draw(v, g) {
    const names = ['style', 'photo', 'map'], order = []; for (let i = 0; i < 12; i++) order.push(v.m === 0 ? Math.floor(i / 4) : i % 3);
    const T = v.L ? v.L * 10 + 80 : 0, X = t => 90 + t * 2.05, done = [0, 0, 0]; let held = 0;
    g.px.line(X(0), 172, X(210), 172, 'var(--axis)', 1); [0, 50, 100, 150, 200].forEach(t => g.px.text(X(t), 190, t + ' ms')); 
    names.forEach((n, i) => { g.px.text(20, 58 + i * 46, n, 'start', true); g.px.line(X(0), 54 + i * 46, X(210), 54 + i * 46, K.SOFT, 1); });
    order.forEach((f, i) => {
      const num = i + 1, a = num * 10, lost = num === v.L, blocked = v.L && num > v.L && (v.m < 2 || f === order[v.L - 1]) && a < T, use = lost || blocked ? T : a, y = 38 + f * 46;
      done[f] = Math.max(done[f], use); if (blocked) held++;
      g.px.rect(X(a) - 10, y, 20, 30, lost ? RED : blocked ? K.ORANGE : K.BLUE, 'packet ' + num, lost ? 0.15 : 0.6); g.px.text(X(a), y + 20, lost ? '✗' : num, 'middle', true, 12);
      if (lost) { g.px.rect(X(T) - 10, y, 20, 30, K.BLUE, 'sent again', 0.6); g.px.text(X(T), y + 20, num, 'middle', true, 12); }
    });
    done.forEach((d, i) => g.px.text(610, 58 + i * 46, 'ready ' + d + ' ms', 'end', true, 12));
    g.legend([['usable at once', K.BLUE], ['arrived, but must wait', K.ORANGE], ['lost', RED]], 16, 96);
    return [held + ' packet' + (held === 1 ? '' : 's') + ' waiting for a loss that is ' + (v.L ? 'in the file “' + names[order[v.L - 1]] + '”' : 'not there'), !v.L ? 'Without loss the versions differ only in the order of sending. HTTP/1.1 sends whole answers one after another.' : v.m === 0 ? 'The files go one after another on one byte stream, so everything behind the gap waits. Browsers open about six connections to soften this.' : v.m === 1 ? 'HTTP/2 mixes the files, but TCP sees one single stream of bytes. A hole in one file blocks all three.' : 'QUIC keeps order for each stream separately. Only the file that lost a packet waits.'];
  } });

K.fig('s02_bdp', { h: 280, label: 'Speed limited by the window or by the link', s: [['b', 'Link speed', 10, 1000, 10, 200, x => x + ' Mbit/s'], ['w', 'Window: bytes allowed in flight', 16, 4096, 16, 256, x => K.bytes(x * 1000)], ['r', 'Round trip time', 2, 300, 2, 80, x => x + ' ms']],
  draw(v, g) {
    const top = v.b * 1.25, f = r => Math.min(v.b, v.w * 8 / r), y = f(v.r), need = v.b * 1e6 / 8 * v.r / 1000;
    g.axes({ x: [0, 300], y: [0, top], xt: [0, 50, 100, 150, 200, 250, 300], yt: [0, Math.round(v.b / 2), v.b], xl: 'round trip time in ms', yl: 'best possible speed, Mbit/s' });
    g.line(0, v.b, 300, v.b, K.MUTED, 1.5, '5 4'); g.curve(f, K.BLUE, 3, null, 1, 300); g.dot(v.r, y, K.ORANGE, 8);
    return [fmt(y, 1) + ' Mbit/s, which is ' + fmt(100 * y / v.b, 0) + '% of the link', y < v.b - 1e-9 ? 'The sender must stop after ' + K.bytes(v.w * 1000) + ' and wait a full round trip for the acknowledgement. To fill this link it needs ' + K.bytes(need) + ' in flight.' : 'The window is large enough (' + K.bytes(need) + ' needed). Now the link itself is the limit, and more window only builds a queue.'];
  } });

K.fig('s02_slow', { h: 290, label: 'Bytes delivered after each round trip in slow start', s: [['z', 'Size of the answer', 10, 2000, 10, 100, x => x + ' KB'], ['iw', 'First window, in packets of 1,460 bytes', 1, 40, 1, 10], ['r', 'Round trip time', 10, 300, 10, 80, x => x + ' ms']],
  draw(v, g) {
    const B = v.z * 1000, cum = []; let s = 0, w = v.iw * 1460; while (s < B) { s += w; cum.push(s); w *= 2; }
    const n = cum.length, top = Math.max(B, s) / 1000 * 1.12;
    g.axes({ x: [0, Math.max(5, n + 1)], y: [0, top], xt: Array.from({ length: Math.max(5, n + 1) }, (_, i) => i), yt: [0, Math.round(top / 2), Math.round(top)], xl: 'round trips after the request', yl: 'KB delivered', zero: false });
    cum.forEach((c, i) => { const before = i ? cum[i - 1] : 0; g.bar(i + 1, before / 1000, K.BLUE, 0.7, 'sent before'); g.px.rect(g.X(i + 0.65), g.Y(c / 1000), g.X(i + 1.35) - g.X(i + 0.65), g.Y(before / 1000) - g.Y(c / 1000), K.ORANGE, 'new in this round: ' + K.bytes(c - before), 0.8); });
    g.line(0, v.z, Math.max(5, n + 1), v.z, K.GREEN, 2, '6 4'); g.legend([['new in this round', K.ORANGE], ['delivered before', K.BLUE], ['size you need', K.GREEN]], 14, 210);
    return [n + ' round trip' + (n > 1 ? 's' : '') + ' = ' + n * v.r + ' ms, on a link of any speed', 'Each round may send twice as much as the one before: ' + cum.slice(0, 4).map(c => K.bytes(c)).join(', ') + (n > 4 ? ', …' : '') + ' in total. The green line is the size you need. Assumes no loss and that slow start is not over yet.'];
  } });

K.seq('s02_zero', { label: 'Zero round trip data and how it can be replayed', w: 680, actors: [['p', 'Phone', 'client'], ['x', 'Attacker on the path', 'ext'], ['s', 'Server', 'service']], scenes: [
  { t: 'A fast return visit', steps: [
    { at: 'p', msg: 'has a ticket from yesterday', say: 'After the first visit the server gave the phone a ticket, a key to use next time.' },
    { from: 'p', to: 's', msg: 'hello + ticket + GET /today', say: 'The request travels in the very first TLS message, already encrypted with the ticket key.' },
    { from: 's', to: 'p', k: 'reply', msg: '200 OK', say: 'Zero round trips of TLS before the request. That is the “0-RTT” in the name.' }] },
  { t: 'The replay', steps: [
    { from: 'p', to: 's', msg: 'hello + ticket + POST /pay', say: 'The same trick with a request that changes something.' },
    { at: 'x', msg: 'copies the bytes, cannot read them', say: 'The attacker sees only encrypted data. Copying needs no key.' },
    { from: 's', to: 'p', k: 'reply', msg: '200 OK, paid', say: 'The honest request works.' },
    { from: 'x', to: 's', msg: 'the same bytes again', bad: 1, say: 'The attacker sends the copy to the same server, or to another data centre.' },
    { at: 's', msg: 'looks valid: pays again', k: 'crash', say: 'In a normal handshake the server adds something fresh, so old bytes are useless. Early data arrives <b>before</b> the server has said anything fresh.' }] },
  { t: 'The safe rule', steps: [
    { from: 'p', to: 's', msg: 'hello + ticket + POST /pay', say: 'The front server marks early data for the application with the header Early-Data: 1.' },
    { from: 's', to: 'p', k: 'reply', msg: '425 Too Early', say: 'The application refuses anything that is not safe to repeat.' },
    { from: 'p', to: 's', msg: 'POST /pay after the handshake', say: 'The phone sends it again on the finished connection, where a replay cannot work. Reads still get the fast path.' }] }] });

/* ================= Unit 2: an API is a promise ================= */
K.flow('s02_promise', { w: 680, h: 320, label: 'Three clients that depend on one API', nodes: {
  app: [90, 60, 'Phone app', 'client', 'installed in March'], web: [90, 160, 'Web page', 'client', 'updated today'], school: [90, 260, 'School software', 'client', 'someone else’s code'],
  api: [370, 160, 'Library API', 'service', 'changes every week'], db: [580, 160, 'Loans', 'db'] },
  edges: ['app>api', 'web>api', 'school>api', 'api>db'],
  scenes: [
    { t: 'Same shape, new meaning', steps: [
      { t: 'The promise', go: ['api>app', 'api>web', 'api>school'], msg: ['available: 3', '3', '3'], say: 'The answer has a field <code>available</code>. Everyone reads it as “copies on the shelf now”.', note: { api: 'available = on the shelf' } },
      { t: 'A small change', hot: ['api'], say: 'The library team now also counts books that are due back today. The field name and its type stay the same. All tests are green.', note: { api: 'available = shelf + due today' } },
      { t: 'The updated client', go: 'api>web', msg: '3', say: 'The web page was changed on the same day. It now says “3 available today”. Fine.' },
      { t: 'The others', go: ['api>app', 'api>school'], msg: ['3', '3'], bad: 1, say: 'The phone app still says “3 on the shelf”. The shelf is empty, and people came by bus. The school software cannot be changed by you at all.', note: { app: 'wrong', school: 'wrong' } }] },
    { t: 'Each side fails alone', steps: [
      { t: 'Normal', go: ['app>api', 'api>db'], msg: ['loans?', ''], say: 'Inside one program, a function call either returns or the whole program is gone.' },
      { t: 'The database is slow', go: 'api>app', msg: '503, try in 5 s', bad: 1, say: 'Between programs, one part can fail while the rest lives. The API can say so clearly.', note: { db: 'slow' } },
      { t: 'The API is gone', down: ['api'], say: 'Or the other side cannot say anything. The app must know what to do with silence.', note: { app: 'shows saved loans', db: '' } },
      { t: 'The app is gone', up: ['api'], down: ['app'], go: 'api>app', msg: '200 OK', bad: 1, say: 'And the asking side can disappear too. The API did the work, and nobody hears the answer.', note: { app: '' } }] }] });

K.sort('s02_sort_method', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], [
  ['Show the loans of member 88', 0, 'It only reads.'],
  ['Borrow a book; the server chooses the loan number', 1, 'A new member of the collection /loans is created.'],
  ['Replace the whole opening-hours table of a branch with this new one', 2, 'PUT means: from now on this resource looks exactly like that.'],
  ['Change only the phone number of member 88', 3, 'Only the parts that are sent change.'],
  ['Cancel hold 7', 4, 'The hold should no longer exist.'],
  ['Renew loan 12: add 14 days', 1, 'Each renewal is a new event, for example POST /loans/12/renewals. Sending it twice adds 28 days.'],
  ['Search the catalogue for “birds”', 0, 'A search reads. If the filter is too large for a URL, the newer method QUERY can carry it in a body.']]);

K.decide('s02_decide_status', { start: 'a', at: {
  a: { q: 'Did the server do what was asked?', o: [['Yes', 'b'], ['Accepted, but it will happen later', 's202'], ['No', 'c']] },
  b: { q: 'What do you send back?', o: [['The data that was asked for', 's200'], ['A new thing was created', 's201'], ['There is nothing to say', 's204']] },
  c: { q: 'Who must change something before it can work?', o: [['The client', 'd'], ['The server side', 'e']] },
  d: { q: 'What is wrong with the request?', o: [['A value is missing or invalid', 's400'], ['No valid proof of who is calling', 's401'], ['Known caller, but not allowed', 's403'], ['There is no such thing', 's404'], ['It clashes with the present state', 's409'], ['Too many requests', 's429']] },
  e: { q: 'What happened on the server side?', o: [['An unexpected error in our own code', 's500'], ['We are overloaded or in maintenance', 's503'], ['A server behind us sent something unusable', 's502'], ['A server behind us did not answer in time', 's504']] },
  s200: { a: '200 OK', why: 'The body holds the result.' }, s201: { a: '201 Created', why: 'Add a <code>Location</code> header with the address of the new thing. Send it only after the thing is really stored.' }, s204: { a: '204 No Content', why: 'Good for a DELETE, or for a save when the client already has the data.' },
  s202: { a: '202 Accepted', why: 'Give the address of a status page for the job. Send 202 only after the job is stored somewhere that survives a restart.' },
  s400: { a: '400 Bad Request', why: 'Name the field and the rule. Some teams use 422 for “readable, but the values break a rule”. Either is fine. Choose one and write it down.' }, s401: { a: '401 Unauthorized', why: 'The name is misleading: it means “not authenticated”. The client should sign in or renew its token, then try again.' },
  s403: { a: '403 Forbidden', why: 'Signing in again will not help. If even the existence of the thing is secret, answer 404.' }, s404: { a: '404 Not Found', why: 'Also the polite lie for things the caller may not know about.' },
  s409: { a: '409 Conflict', why: 'For example: the book is already lent. Say what the present state is. If the client sent an If-Match condition that failed, use 412.' }, s429: { a: '429 Too Many Requests', why: 'Add <code>Retry-After</code> so that the client knows when to come back.' },
  s500: { a: '500 Internal Server Error', why: 'The client cannot fix it. For a write, the client also does not know whether it happened.' }, s502: { a: '502 Bad Gateway', why: 'Usually sent by a proxy. The real server may be crashing.' }, s503: { a: '503 Service Unavailable', why: 'Temporary. Add <code>Retry-After</code> if you know when it ends.' }, s504: { a: '504 Gateway Timeout', why: 'The proxy stopped waiting. The server behind may still finish the work, so a write has an unknown result.' } } });

K.sort('s02_sort_idem', ['safe', 'idempotent, not safe', 'neither'], [
  ['Read loan 12', 0, 'Nothing changes.'], ['Search for “birds”', 0, 'Nothing changes, however often you ask.'],
  ['Set the due date of loan 12 to 12 May', 1, 'The second time it is already 12 May.'], ['Cancel hold 7', 1, 'After the first time it is gone. The second answer may be 404, and the state is the same.'],
  ['Extend loan 12 by 14 days', 2, 'Twice means 28 days.'], ['Create a loan for a book', 2, 'Twice may create two loans.'],
  ['GET /next-number, which also increases the counter', 2, 'The method says safe, the behaviour is not. Every robot that follows links burns numbers.'], ['Replace the address of member 88 with this one', 1, 'Same result after one or five times.']]);

K.fig('s02_pages', { h: 240, label: 'Two pages of a list that changes in between', s: [['n', 'New items that arrive between the pages', 0, 4, 1, 2], ['d', 'Items of page 1 deleted in between', 0, 3, 1, 0]], pick: [['m', 'Page 2 is asked for by', ['offset: “skip 4, give me 4”', 'cursor: “the 4 after item 9”']]],
  draw(v, g) {
    const c = 37, x0 = 14, A = []; for (let i = 12; i >= 1; i--) A.push(i);
    const cell = (x, y, t, col, op) => { g.px.rect(x0 + x * c, y, c - 4, 34, col, null, op); g.px.text(x0 + x * c + (c - 4) / 2, y + 22, t, 'middle', true, 13); };
    g.px.text(x0, 22, 'The list when you read page 1 (newest first)', 'start'); A.forEach((i, x) => cell(x, 32, i, x < 4 ? K.BLUE : K.MUTED, x < 4 ? 0.5 : 0.12));
    const B = []; for (let i = v.n; i >= 1; i--) B.push('N' + i); A.forEach(i => { if (i <= 12 - v.d) B.push(i); });
    const from = v.m === 0 ? 4 : B.indexOf(9) >= 0 ? B.indexOf(9) + 1 : B.findIndex(q => q <= 8), page = B.slice(from, from + 4), again = page.filter(q => typeof q === 'number' && q >= 9), last = page.filter(q => typeof q === 'number').pop(), miss = B.filter(q => typeof q === 'number' && q <= 8 && !page.includes(q) && q > last);
    g.px.text(x0, 102, 'The list when you read page 2', 'start');
    B.forEach((q, x) => { const inP = page.includes(q), dup = inP && again.includes(q), ms = miss.includes(q); cell(x, 112, q, ms ? 'var(--red)' : dup ? K.ORANGE : inP ? K.GREEN : K.MUTED, inP ? 0.55 : ms ? 0.4 : 0.12); });
    g.legend([['page 1', K.BLUE], ['page 2', K.GREEN], ['seen twice', K.ORANGE], ['never seen', 'var(--red)']], 182, 24);
    g.px.text(x0, 214, v.m ? 'The cursor remembers a place in the order, so the shift does not matter.' : 'The offset counts from the top, and the top has moved.', 'start');
    return [again.length || miss.length ? (again.length ? again.length + ' item' + (again.length > 1 ? 's' : '') + ' shown twice' : '') + (again.length && miss.length ? ', ' : '') + (miss.length ? miss.length + ' item' + (miss.length > 1 ? 's' : '') + ' never shown' : '') : 'No item twice, none missed', v.m ? (v.n ? 'The new items are not on page 2, because they are newer than your starting point. The user sees them after a refresh.' : 'Try new items and deletions. The second page stays right.') : (v.n > v.d ? 'New items push old ones down, so page 2 repeats the end of page 1.' : v.d > v.n ? 'Deletions pull the rest up, so some items slip past you. Nobody notices a missing row.' : v.n ? 'Here the two movements cancel out by luck.' : 'While nothing changes, both ways agree.')];
  } });

K.flow('s02_auth', { w: 680, h: 320, label: 'Two questions before data is touched', nodes: { m: [70, 160, 'Member 88', 'client'], api: [270, 160, 'Loans API', 'service'], who: [500, 60, 'Token check', 'service', 'who is it?'], db: [500, 260, 'Loans', 'db', 'loan 1001: member 88'] },
  edges: ['m>api', 'api>who', 'api>db'], scenes: [
    { t: 'Done right', steps: [
      { t: 'Ask with a token', go: 'm>api', msg: 'GET /loans/1001', say: 'The request carries a token, a string that proves an earlier sign-in.' },
      { t: 'First question', go: 'api>who', msg: 'valid? whose?', say: '<b>Authentication.</b> If the token is missing or expired, the answer is 401 and the story ends here.' },
      { t: 'It is member 88', go: 'who>api', msg: 'member 88', say: 'Now the API knows who is asking. It knows nothing yet about what this person may do.' },
      { t: 'Second question', go: 'api>db', msg: 'loan 1001 of member 88?', say: '<b>Authorisation.</b> The question goes into the query itself: give me loan 1001 <b>if</b> it belongs to member 88.' },
      { t: 'Yes', go: ['db>api', 'api>m'], msg: ['found', '200 OK'], say: 'Both questions were answered before any data left.' }] },
    { t: 'The forgotten question', steps: [
      { t: 'Change one digit', go: 'm>api', msg: 'GET /loans/1002', say: 'Member 88 is curious and asks for the next number. The token is perfectly valid.' },
      { t: 'First question', go: ['api>who', 'who>api'], msg: ['valid?', ''], say: 'Yes, this is member 88. Many teams stop here, because “the user is logged in”.' },
      { t: 'No second question', go: ['db>api', 'api>m'], msg: ['loan of member 91', '200 OK'], bad: 1, say: 'The query was “loan 1002”, without the owner. Member 88 reads what member 91 borrowed. A loop from 1 to 1,000,000 copies the whole library.' }] }] });

K.seq('s02_oauth', { w: 780, label: 'OAuth: giving an app a limited key', actors: [['u', 'You (browser)', 'client'], ['a', 'Reading app', 'ext'], ['l', 'Library login', 'service'], ['r', 'Library API', 'service']], row: 36, steps: [
  { from: 'u', to: 'a', msg: 'connect my library', say: 'You want the reading app to see your loans. You do <b>not</b> want to give it your library password.' },
  { from: 'a', to: 'u', k: 'reply', msg: 'go to the login page', say: 'The app sends your browser away. It adds the hash of a fresh random secret and keeps the secret itself.' },
  { from: 'u', to: 'l', msg: 'password, and “yes, read loans”', say: 'You type the password only on the library’s own page. You also see what the app asks for.' },
  { from: 'l', to: 'u', k: 'reply', msg: 'one-time code', say: 'The login service sends your browser back with a short code. The code alone is useless to a thief.' },
  { from: 'u', to: 'a', msg: 'code', say: 'The browser hands the code to the app.' },
  { from: 'a', to: 'l', msg: 'code + the secret', say: 'The app proves that it started this. This step is called PKCE.' },
  { from: 'l', to: 'a', k: 'reply', msg: 'token: read loans, 15 min', say: 'The app gets an <b>access token</b>: a limited key with an end time.' },
  { from: 'a', to: 'r', msg: 'GET /loans + token', say: 'The API checks the token, its audience and its scope.' },
  { from: 'r', to: 'a', k: 'reply', msg: '200 OK', say: 'Reading works. Borrowing would be refused with 403, because the token does not allow it. You can withdraw it at any time without changing your password.' }] });

K.seq('s02_etag', { label: 'Two librarians edit one record', w: 700, actors: [['a', 'Ana', 'client'], ['s', 'API', 'service'], ['b', 'Ben', 'client']], scenes: [
  { t: 'Last one wins', steps: [
    { from: 'a', to: 's', msg: 'GET /books/5', say: 'Ana opens the record of a book.' }, { from: 'b', to: 's', msg: 'GET /books/5', say: 'Ben opens the same record a second later. Both see: title “Brids”, shelf A2.' },
    { from: 'a', to: 's', msg: 'PUT title “Birds”, shelf A2', say: 'Ana corrects the spelling.' }, { from: 'b', to: 's', msg: 'PUT title “Brids”, shelf C7', bad: 1, say: 'Ben moves the book to another shelf. His form still has the old title.' },
    { at: 's', k: 'crash', msg: 'title is “Brids” again', say: 'Ana’s correction is gone. Nobody got an error. This is a <b>lost update</b>.' }] },
  { t: 'With a version check', steps: [
    { from: 's', to: 'a', k: 'reply', msg: '200, ETag "v7"', say: 'Each answer carries an <b>ETag</b>, a label for this exact version.' }, { from: 's', to: 'b', k: 'reply', msg: '200, ETag "v7"', say: 'Ben has the same version.' },
    { from: 'a', to: 's', msg: 'PUT …, If-Match "v7"', say: 'Ana says: save this only if the record is still v7. It is. The record becomes v8.' }, { from: 'b', to: 's', msg: 'PUT …, If-Match "v7"', say: 'Ben sends the same condition.' },
    { from: 's', to: 'b', k: 'reply', msg: '412 Precondition Failed', bad: 1, say: 'The record is v8 now. Nothing is overwritten.' }, { from: 'b', to: 's', msg: 'GET, then PUT, If-Match "v8"', say: 'Ben’s program loads the new version, applies his shelf change again and saves.' }] }] });

K.anim('s02_bucket', { h: 240, label: 'A token bucket limiting one caller', every: 450, s: [['r', 'Refill: tokens per second', 1, 20, 1, 5], ['b', 'Bucket size', 5, 60, 5, 20], ['q', 'Requests per second from this caller', 0, 30, 1, 12]],
  start: v => ({ t: v.b, h: [], ok: 0, no: 0 }), tick(s, v) { s.t = Math.min(v.b, s.t + v.r); const ok = Math.min(s.t, v.q); s.t -= ok; s.ok += ok; s.no += v.q - ok; s.h.push([ok, v.q - ok, s.t]); if (s.h.length > 24) s.h.shift(); },
  draw(v, g, s) {
    const top = Math.max(10, Math.ceil(Math.max(v.b, v.q) * 1.15 / 5) * 5); g.axes({ x: [0, 25], y: [0, top], yt: [0, 5, 10, 20, 30, 40, 50, 60].filter(y => y <= top), xl: 'seconds', yl: 'requests, and tokens left', zero: false });
    s.h.forEach((q, i) => { g.bar(i + 1, q[0], K.BLUE, 0.7, 'accepted: ' + q[0]); g.px.rect(g.X(i + 0.65), g.Y(q[0] + q[1]), g.X(i + 1.35) - g.X(i + 0.65), g.Y(q[0]) - g.Y(q[0] + q[1]), K.ORANGE, 'refused with 429: ' + q[1]); });
    if (s.h.length > 1) g.path(s.h.map((q, i) => [i + 1, q[2]]), K.GREEN, 3);
    g.legend([['accepted', K.BLUE], ['429', K.ORANGE], ['tokens left', K.GREEN]], 14, 280);
    return [s.t + ' tokens in the bucket. ' + s.ok + ' accepted, ' + s.no + ' refused', v.q <= v.r ? 'The caller asks no more than the refill rate, so it is never refused.' : 'The full bucket allows a burst. Then the caller gets ' + v.r + ' per second, whatever it asks for.'];
  } });

K.sort('s02_sort_change', ['compatible', 'breaking'], [
  ['Add a new optional field to an answer', 0, 'Clients were told to ignore fields they do not know.'], ['Add a new required field to a request', 1, 'Every old client forgets it and gets an error.'],
  ['Make a required request field optional', 0, 'Old clients keep sending it.'], ['Rename a field and keep its meaning', 1, 'Old clients look for the old name.'],
  ['Return at most 50 items where the whole list came before', 1, 'Nothing fails, and clients silently miss the rest.'], ['Add a new endpoint', 0, 'Nobody calls it yet.'],
  ['Refuse names with accents that were accepted yesterday', 1, 'Stricter checks on input break callers that did nothing new.'], ['Change a price field from cents to euros', 1, 'Same name, same type, a hundred times wrong.'], ['Accept a new optional filter parameter', 0, 'Requests without it behave as before.']]);

K.fig('s02_deep', { label: 'Rows read for one deep page on many shards', s: [['s', 'Shards (machines that each hold a part)', 1, 64, 1, 20], ['p', 'Page size', 10, 200, 10, 50], ['n', 'Page number', 1, 2000, 1, 201]],
  draw(v, g) {
    const off = (v.n - 1) * v.p, a = v.s * (off + v.p), b = v.s * v.p;
    g.table(['Method', 'Each shard returns', 'The merging server receives', 'It throws away'], [['Offset ' + K.fmt(off), K.fmt(off + v.p) + ' rows', K.fmt(a) + ' rows', K.fmt(a - v.p) + ' rows'], ['Cursor', v.p + ' rows', K.fmt(b) + ' rows', K.fmt(b - v.p) + ' rows']]);
    return ['Page ' + K.fmt(v.n) + ': the offset costs ' + K.fmt(a / b, 1) + ' times more', off ? 'No shard knows how many of the skipped rows live on the others. So each must send all its candidates from the very top. The cursor names a place in the order, and every shard can start there.' : 'On the first page both are the same. That is why the problem never shows up in tests.'];
  } });

K.trace('s02_ladder', { code: `
CHANGES = [   # newest first
  ("2026-03-01", join_name),
  ("2025-06-15", due_as_text),
]

def answer(loan, client_version):
    body = render_latest(loan)
    for date, undo in CHANGES:
        if client_version < date:
            body = undo(body)
    return body`, steps: [
  { line: 6, vars: { client_version: '2025-01-10', body: '' }, say: 'A client that was written in January 2025 asks for a loan. Its version is fixed to that date.' },
  { line: 7, vars: { body: '{first: "Ana", last: "Ruiz", due: 1767225600}' }, say: 'The core code knows only the newest shape: two name fields and the due date as a number.' },
  { line: [8, 9], vars: { date: '2026-03-01' }, say: 'The newest change split the name in two. The client is older than that.' },
  { line: 10, vars: { body: '{name: "Ana Ruiz", due: 1767225600}' }, say: 'So we undo that change on the way out.' },
  { line: [8, 9], vars: { date: '2025-06-15' }, say: 'The next older change turned the due date from text into a number. The client is older than that too.' },
  { line: 10, vars: { body: '{name: "Ana Ruiz", due: "2026-01-01"}' }, say: 'Undo it as well. The answer now has the shape of January 2025.' },
  { line: 11, say: 'A client of version 2025-09-01 would have needed only the first undo. The core never needs to know old shapes.' }] });

/* ================= Unit 3: ways to talk ================= */
K.flow('s02_wait', { w: 730, h: 330, label: 'Ordering a cake: what must finish now', nodes: {
  shop: [70, 165, 'Shop app', 'client'], ord: [255, 165, 'Orders', 'service'], oven: [470, 55, 'Oven plan', 'service', 'free slot on Friday?'], q: [470, 165, 'Job queue', 'queue', 'kept on disk'], sms: [650, 165, 'SMS sender', 'worker'], ev: [470, 280, 'Event log', 'queue', 'kept for 30 days'], st: [650, 280, 'Statistics', 'service'] },
  edges: ['shop>ord', 'ord>oven', 'ord>q', 'q>sms', 'ord>ev', 'ev>st'],
  scenes: [
    { t: 'Everything waits', steps: [
      { t: 'Order', go: 'shop>ord', msg: 'cake, Friday', say: 'A customer orders a cake. The first version of the program does everything before it answers.' },
      { t: 'Is there room', go: 'ord>oven', msg: '40 ms', say: 'We must know whether the oven has a free slot. Without that, we cannot say yes.' },
      { t: 'Send the SMS', go: ['ord>q', 'q>sms'], msg: ['', '2,000 ms'], say: 'Then it calls the SMS company and waits. That is slow, and the customer watches a spinner.' },
      { t: 'Update statistics', go: ['ord>ev', 'ev>st'], msg: ['', '300 ms'], say: 'Then the statistics. More than 2.3 seconds are gone.' },
      { t: 'The SMS company is down', down: ['sms'], go: 'ord>shop', msg: '500', bad: 1, say: 'Now nobody can order a cake, because a text message cannot be sent.' }] },
    { t: 'Only what must finish', steps: [
      { t: 'Order', go: 'shop>ord', msg: 'cake, Friday', say: 'Same order.' },
      { t: 'Is there room', go: 'ord>oven', msg: '40 ms', say: 'The one question whose answer the customer needs now.' },
      { t: 'Write down the rest', go: ['ord>q', 'ord>ev'], msg: ['send SMS', 'cake ordered'], say: 'The SMS becomes a <b>task</b>. “Cake ordered” becomes an <b>event</b>, a fact for anyone who is interested. Both are stored on disk, which takes about 5 ms.' },
      { t: 'Answer', go: 'ord>shop', msg: '201, 45 ms', say: 'The customer has an honest yes: slot reserved, order saved, message promised.' },
      { t: 'Later', go: ['q>sms', 'ev>st'], msg: ['', ''], say: 'The others work at their own speed.' },
      { t: 'The SMS company is down', down: ['sms'], say: 'Orders go on. Tasks wait in the queue and are tried again. Watch the age of the oldest task, or nobody will notice.', note: { q: 'oldest task: 9 min' } }] }] });

K.seq('s02_three', { label: 'One screen, three styles', w: 680, row: 36, actors: [['p', 'Phone', 'client'], ['s', 'Bakery servers', 'service']], scenes: [
  { t: 'Resources (REST style)', steps: [
    { from: 'p', to: 's', msg: 'GET /orders/7', say: 'The screen shows an order, the customer’s name and the cakes. Three resources.' }, { from: 's', to: 'p', k: 'reply', msg: 'order: customer 3, cakes 5 and 9', say: 'First round trip. Only now does the phone know what else to ask for.' },
    { from: 'p', to: 's', msg: 'GET /customers/3,  GET /cakes?ids=5,9', say: 'The next two can go at the same time.' }, { from: 's', to: 'p', k: 'reply', msg: 'both answers, with 40 fields each', say: '<b>Two round trips</b>, three requests, and many fields that the screen does not show. In return, each piece can be cached by its address.' }] },
  { t: 'A query (GraphQL)', steps: [
    { from: 'p', to: 's', msg: '{ order(7) { customer { name } cakes } }', say: 'The client describes exactly the shape it needs, as a query in the body of a POST.' }, { at: 's', msg: 'collects from three places', say: 'The work of joining moves to the server.' },
    { from: 's', to: 'p', k: 'reply', msg: 'exactly these fields', say: '<b>One round trip</b>, no extra fields. In return, every client can invent a new, expensive question.' }] },
  { t: 'A procedure (RPC)', steps: [
    { from: 'p', to: 's', msg: 'GetOrderScreen(order_id: 7)', say: 'The server offers a function made for this screen.' }, { from: 's', to: 'p', k: 'reply', msg: 'OrderScreen { … }', say: '<b>One round trip</b>, a small answer, a cost you know in advance. In return, each new screen needs a new or changed function.' }] }] });

K.fig('s02_nplus1', { h: 150, label: 'Database queries for a nested question', s: [['n', 'Orders on the page', 1, 100, 1, 20], ['q', 'Time per database query', 0.5, 10, 0.5, 2, x => x + ' ms']], pick: [['d', 'The query asks for', ['orders { customer }', 'orders { customer { city } }', 'orders { customer { city { country } } }'], 1]],
  draw(v, g) {
    const lv = v.d + 1, a = 1 + lv * v.n, b = 1 + lv, X = 560 / a;
    g.px.text(24, 24, 'One by one: ' + a + ' queries', 'start', true); g.px.text(24, 92, 'Collected into groups: ' + b + ' queries', 'start', true);
    for (let i = 0; i < a; i++) g.px.rect(24 + i * X, 34, Math.max(0.6, X - (X > 4 ? 1.5 : 0.4)), 26, i ? K.ORANGE : K.BLUE, null, 0.7);
    for (let i = 0; i < b; i++) g.px.rect(24 + i * Math.min(X, 60), 102, Math.max(0.6, Math.min(X, 60) - (X > 4 ? 1.5 : 0.4)), 26, i ? K.GREEN : K.BLUE, null, 0.7);
    return [fmt(a * v.q, 1) + ' ms against ' + fmt(b * v.q, 1) + ' ms of waiting for the database', 'One query for the list, then one more <b>per row and per level</b>. Grouping turns “per row” into “per level”. (Worst case: every customer is different, queries run one after another.)'];
  } });

K.trace('s02_loader', { code: `
def orders_page():
    orders = db("… orders LIMIT 3")
    return [(o, load(o.customer_id))
            for o in orders]

def load(id):       # do not ask yet
    waiting.append(id)
    return promise_for(id)

def when_nobody_can_continue():
    ids = unique(waiting)
    rows = db("… customers"
              " WHERE id IN (ids)")
    for id in ids:
        fulfil(id, find(rows, id))`, steps: [
  { line: 2, vars: { queries: '1', orders: '#7 → c3, #8 → c4, #9 → c3' }, say: 'The first query brings three orders. Two belong to customer 3.' },
  { line: [3, 6, 7], vars: { waiting: 'c3' }, say: 'The first order wants its customer. The loader writes the wish down and returns a promise, a box that will be filled later.' },
  { line: [3, 6, 7], vars: { waiting: 'c3, c4, c3' }, say: 'The other two orders do the same. No query so far.' },
  { line: [10, 11], vars: { ids: 'c3, c4' }, say: 'Now all of them wait. This is the moment to ask once for everybody, without the repeat.' },
  { line: [12, 13], vars: { queries: '2', rows: 'c4, c3 (any order!)' }, say: 'One query for all customers. The database may return them in any order, and rows may be missing.' },
  { line: [14, 15], vars: { waiting: '(empty)' }, say: 'So match by ID, never by position. A classic bug gives order 7 the name of the wrong customer. Total: 2 queries in place of 4.' }] });

K.seq('s02_live', { label: 'Four ways to learn that the cake is ready', w: 640, row: 33, actors: [['p', 'Phone', 'client'], ['s', 'Server', 'service']], scenes: [
  { t: 'Polling', steps: [
    { from: 'p', to: 's', msg: 'ready?', say: 'Ask, wait five seconds, ask again.' }, { from: 's', to: 'p', k: 'reply', msg: 'no', say: 'Most answers say nothing new.' }, { from: 'p', to: 's', msg: 'ready?', say: 'Five seconds later.' }, { from: 's', to: 'p', k: 'reply', msg: 'no', say: 'Simple, works everywhere, and mostly wasted.' },
    { at: 's', msg: 'the cake is ready', say: 'The news exists, and the phone does not know.' }, { from: 'p', to: 's', msg: 'ready?', say: 'On average the news is 2.5 seconds old when it is fetched.' }, { from: 's', to: 'p', k: 'reply', msg: 'yes', say: 'Fine for slow news.' }] },
  { t: 'Long polling', steps: [
    { from: 'p', to: 's', msg: 'ready? I can wait 30 s', say: 'Same request, but the server holds it.' }, { at: 's', msg: 'keeps the request open', say: 'Nothing is sent while there is nothing to say.' }, { at: 's', msg: 'the cake is ready', say: 'Now there is.' }, { from: 's', to: 'p', k: 'reply', msg: 'yes', say: 'The answer leaves at once.' }, { from: 'p', to: 's', msg: 'anything after number 41?', say: 'The phone asks again at once and says what it has seen, so nothing is lost in the gap.' }] },
  { t: 'Server-sent events', steps: [
    { from: 'p', to: 's', msg: 'GET /orders/7/events', say: 'One ordinary HTTP request whose answer never ends.' }, { from: 's', to: 'p', k: 'reply', msg: 'id: 41  in the oven', say: 'Each piece of news is a few lines of text.' }, { from: 's', to: 'p', k: 'reply', msg: 'id: 42  ready', say: 'No new request needed.' }, { at: 'p', k: 'crash', msg: 'tunnel: connection lost', say: 'It happens all the time on phones.' }, { from: 'p', to: 's', msg: 'GET …, Last-Event-ID: 42', say: 'The browser reconnects by itself and says where it stopped. One direction only: server to phone.' }] },
  { t: 'WebSocket', steps: [
    { from: 'p', to: 's', msg: 'GET /chat, Upgrade: websocket', say: 'Starts as HTTP, then changes into a two-way line.' }, { from: 's', to: 'p', k: 'reply', msg: '101 Switching Protocols', say: 'From now on both sides may speak at any time.' }, { from: 'p', to: 's', msg: 'more cream please', say: 'Phone to server.' }, { from: 's', to: 'p', msg: 'the baker is typing…', say: 'Server to phone, without a question.' }, { from: 's', to: 'p', msg: 'done!', say: 'You must now build yourself what HTTP gave you: matching answers to questions, reconnecting, catching up, limits. Workbook 11 goes deep.' }] }] });

K.seq('s02_webhook', { label: 'A webhook, a forgery, a replay and a repeat', w: 720, row: 36, actors: [['b', 'Payment company', 'ext'], ['x', 'Stranger', 'ext'], ['s', 'Bakery server', 'service']], scenes: [
  { t: 'A good delivery', steps: [
    { from: 'b', to: 's', msg: 'POST /hooks: evt_9 “paid”, time, signature', say: 'You gave the payment company an address. It calls <b>you</b> when something happens.' }, { at: 's', msg: 'signature right? time fresh?', say: 'Both share a secret. The signature is computed from the ID, the time and the exact bytes of the body.' },
    { at: 's', msg: 'store evt_9, then answer', say: 'Save it on disk. Do the slow work later.' }, { from: 's', to: 'b', k: 'reply', msg: '200', say: 'A fast answer. It means “stored”, not “everything done”.' }] },
  { t: 'Forged', steps: [
    { from: 'x', to: 's', msg: 'POST /hooks: “paid”', bad: 1, say: 'Your address is not a secret. Anyone can send anything to it.' }, { at: 's', msg: 'signature wrong', say: 'Without the shared secret nobody can compute the right signature.' }, { from: 's', to: 'x', k: 'reply', msg: '401', say: 'No cake for free.' }] },
  { t: 'Replayed', steps: [
    { from: 'x', to: 's', msg: 'an old real message, copied', bad: 1, say: 'A genuine message from last week, for example taken from a log file. The signature is right!' }, { at: 's', msg: 'time is 7 days old', say: 'The time is part of the signed content, so it cannot be changed.' }, { from: 's', to: 'x', k: 'reply', msg: '401', say: 'Accept only messages from the last five minutes or so.' }] },
  { t: 'Sent twice', steps: [
    { from: 'b', to: 's', msg: 'evt_9 “paid”', say: 'A real delivery.' }, { at: 's', msg: 'stored', say: 'All good on your side.' }, { from: 's', to: 'b', k: 'lost', msg: '200', say: 'The answer is lost.' }, { from: 'b', to: 's', msg: 'evt_9 “paid” (again, with a new time)', say: 'So the sender tries again. It has to.' }, { at: 's', msg: 'evt_9 is already stored', say: 'The ID is the same. Do nothing.' }, { from: 's', to: 'b', k: 'reply', msg: '200', say: 'And say yes, otherwise it comes back.' }] }] });

K.sort('s02_sort_event', ['event: it happened', 'command: please do it'], [
  ['CakeCollected', 0, 'A fact. Nobody can refuse it any more.'], ['SendPickupReminder', 1, 'A wish. It can fail, and someone must report that.'], ['PriceChanged', 0, 'A fact about a change of state.'],
  ['RecalculateTax', 1, 'It asks for work.'], ['InvoiceEmailRequested', 0, 'A fact: someone asked for it. It does not say that the email was sent.'], ['OvenTooHot', 0, 'A measurement that was made.'], ['CancelOrder', 1, 'It can still be refused, for example because the cake is already baked.']]);

K.trace('s02_events', { code: `
def on_price_changed(event):
    cake = event["cake_id"]
    if event["id"] in seen:
        return "seen before"
    if event["version"] <= known[cake]:
        return "old news"
    price[cake] = event["price"]
    known[cake] = event["version"]
    seen.add(event["id"])`, steps: [
  { line: [7, 8, 9], vars: { event: 'e1: version 1, 20 euros', price: '20', known: '1', seen: 'e1' }, say: 'The first price arrives and is stored.' },
  { line: [7, 8, 9], vars: { event: 'e3: version 3, 24 euros', price: '24', known: '3', seen: 'e1, e3' }, say: 'The next one to arrive is number 3. Number 2 is still on its way.' },
  { line: [5, 6], vars: { event: 'e2: version 2, 22 euros' }, say: 'Now the late one comes. Without the version check the price would go <b>back</b> to 22 and stay wrong.' },
  { line: [3, 4], vars: { event: 'e3: version 3, 24 euros (again)' }, say: 'A repeat. The ID is known, so nothing happens. The last three lines must be saved together, or a crash between them brings the trouble back.' }] });

K.fig('s02_batch', { h: 270, label: 'Cost per item falls with batch size', s: [['l', 'Items arriving per second', 5, 3000, 5, 400], ['b', 'Send when this many are collected', 1, 200, 1, 50], ['t', '… or when the first has waited', 1, 200, 1, 20, x => x + ' ms']],
  draw(v, g) {
    const F = 10, c = 0.1, fill = (v.b - 1) / v.l * 1000, t = Math.min(fill, v.b === 1 ? 0 : v.t), n = Math.min(v.b, Math.floor(1 + v.l * t / 1000 + 1e-9)), per = F / n + c, busy = v.l * per / 1000;
    g.axes({ x: [0, 205], y: [0, 10.6], xt: [1, 50, 100, 150, 200], yt: [0, 2, 4, 6, 8, 10], xl: 'items per batch', yl: 'ms of database time per item' });
    g.curve(x => F / x + c, K.BLUE, 3, null, 1, 200); g.line(0, c, 205, c, K.MUTED, 1.5, '5 4'); g.dot(n, per, K.ORANGE, 8);
    g.text(n > 150 ? n - 6 : n + 6, Math.min(9.6, per + 0.7), n + ' items: ' + fmt(per) + ' ms each', n > 150 ? 'end' : 'start', true);
    return [busy > 1 ? 'Overload: ' + fmt(busy, 1) + ' connections’ worth of work' : fmt(100 * busy, 0) + '% of one connection is busy', (fill <= v.t ? 'The <b>size</b> rule fires first, after ' + fmt(fill, 1) + ' ms.' : 'The <b>time</b> rule fires first, with ' + n + ' item' + (n > 1 ? 's' : '') + '.') + ' The first item waits ' + fmt(t, 1) + ' ms for company, an average one about ' + fmt(t / 2, 1) + ' ms. Assumed cost: 10 ms per commit plus 0.1 ms per item.'];
  } });

K.decide('s02_decide_style', { start: 'a', at: {
  a: { q: 'Does the caller need the result before it can go on?', o: [['Yes', 'b'], ['No, it can happen later', 'l']] },
  b: { q: 'Who calls?', o: [['Strangers, partners, any language', 'rest'], ['Our own services', 'i'], ['Our own apps with many different screens', 'g']] },
  i: { q: 'Do you need streams, very many small calls, or generated code in several languages?', o: [['Yes', 'grpc'], ['No', 'rest2']] },
  g: { q: 'Do several client teams need different pieces of the same linked data, changing every week?', o: [['Yes', 'gql'], ['No', 'bff']] },
  l: { q: 'Who should act on it?', o: [['Exactly one worker of ours', 'q'], ['Several of our systems, perhaps more next year', 'e'], ['Another company', 'w'], ['A person looking at a screen', 's']] },
  s: { q: 'Must the user also send things quickly and often?', o: [['Yes, like a chat or a game', 'ws'], ['No, only watch', 'sse']] },
  rest: { a: 'Resources over HTTP with JSON', why: 'Every language and every tool can use it, caches and proxies understand it, and people can try it by hand. Describe it with OpenAPI.' },
  rest2: { a: 'The same HTTP and JSON style', why: 'One style less to run and to teach. Change when you can name the number that forces you.' },
  grpc: { a: 'gRPC with Protocol Buffers', why: 'Typed contracts, small messages, deadlines and streams are built in. The price: code generation, tools for binary messages, and balancing per request in place of per connection.' },
  gql: { a: 'GraphQL', why: 'Clients choose fields without waiting for a server team. Budget for grouping of queries, cost limits and per-field permissions.' },
  bff: { a: 'A small backend for each app', why: 'One endpoint per screen, owned by the app team. It gives one round trip without letting clients write queries.' },
  q: { a: 'A task in a queue', why: 'Stored first, done later, tried again on failure. Watch the age of the oldest task. Workbook 08 has the details.' },
  e: { a: 'An event in a log', why: 'You publish a fact and do not need to know the readers. You owe them stable meaning, an ID, an order rule and a retention time.' },
  w: { a: 'A webhook', why: 'Signed, repeated until accepted, with an ID against duplicates, plus a list endpoint so they can catch up.' },
  sse: { a: 'Server-sent events, or polling if the news is slow', why: 'Plain HTTP, and browsers reconnect by themselves. If a delay of a minute is fine, simple polling with ETags is even easier.' },
  ws: { a: 'WebSocket', why: 'Both sides can talk at any time. You must build reconnecting and catching up. Workbook 11 goes deep.' } } });

K.fig('s02_varint', { h: 190, label: 'A number as a varint', s: [['n', 'Number', 0, 70000, 1, 300, x => fmt(x)]],
  draw(v, g) {
    const by = []; let n = v.n; do { const low = n & 127; n >>>= 7; by.push(low | (n ? 128 : 0)); } while (n);
    const c = 22, x0 = 20;
    by.forEach((b, i) => { const x = x0 + i * (8 * c + 18); for (let k = 7; k >= 0; k--) { const bit = b >> k & 1; g.px.rect(x + (7 - k) * c, 46, c - 2, 34, k === 7 ? K.ORANGE : K.BLUE, null, bit ? 0.55 : 0.12); g.px.text(x + (7 - k) * c + c / 2 - 1, 68, bit, 'middle', true); } g.px.text(x, 34, 'byte ' + (i + 1), 'start'); g.px.text(x + 4 * c, 104, b.toString(16).toUpperCase().padStart(2, '0'), 'middle', true, 16); g.px.text(x + 4 * c, 126, i ? '7 bits × ' + fmt(128 ** i) : 'lowest 7 bits', 'middle'); });
    g.legend([['1 = another byte follows', K.ORANGE], ['7 bits of the number', K.BLUE]], 160, 30);
    return [fmt(v.n) + ' needs ' + by.length + ' byte' + (by.length > 1 ? 's' : '') + ': ' + by.map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' '), by.length > 1 ? by.map((b, i) => (b & 127) + (i ? ' × ' + fmt(128 ** i) : '')).join(' + ') + ' = ' + fmt(v.n) + '. The smallest part comes first.' : 'Up to 127 fits into one byte. Slide past 127 and watch the orange bit.'];
  } });

K.fig('s02_wire', { label: 'What an old reader sees', pick: [['c', 'The new writer', ['changed nothing', 'added field 4: vegan', 'reused number 3 for the price in cents', 'made field 3 a text, “800 g”']]],
  draw(v, g) {
    const base = [['08 07', '1, number', 'id = 7'], ['12 05 4F 70 65 72 61', '2, bytes', 'name = "Opera"']], ok = ['18 A0 06', '3, number', 'grams = 800'];
    const rows = [[...base, ok], [...base, ok, ['20 01', '4, number', 'unknown: skip 1 varint, keep the bytes']], [...base, ['18 92 13', '3, number', '<b>grams = 2,450</b>, and it was a price of 24.50']], [...base, ['1A 05 38 30 30 20 67', '3, bytes', 'field 3 should be a number: treated as unknown, <b>grams = 0</b>']]][v.c];
    g.table(['Bytes', 'Field number, kind', 'The old reader understands'], rows.map(r => ['<code>' + r[0] + '</code>', r[1], r[2]]));
    return [['Old reader: cake 7, Opera, 800 grams', 'Works. The old reader skips what it does not know', 'No error anywhere, and the scale says 2,450 grams', 'No error anywhere, and the weight is 0'][v.c], ['Twelve bytes. The names of the fields are not in the message, only their numbers.', 'It can skip because the kind says how long the value is. Good readers also keep the unknown bytes and pass them on.', 'Number and kind fit, so the reader has no way to notice. This is why a field number is never used twice. Mark it as <code>reserved</code>.', 'The kind on the wire changed from number to bytes. The default value 0 looks like real data. Add a new field with a new number.'][v.c]];
  } });
}
