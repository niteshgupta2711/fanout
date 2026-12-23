{
COURSE.push({ id: 'c1', num: '1', title: 'From an address to a page', blurb: 'What happens between pressing Enter and seeing a page, counted in round trips and milliseconds.', lessons: [

{ id: 'l1', lv: 1, title: 'What happens when you press Enter', goal: 'Name every step of a page load and say which steps cost time.', b: [
 ['p', R`You are in Nairobi. You type <code>weather.example</code> and press Enter. The page appears after about a third of a second. The computer that made the page worked for only 30 thousandths of a second. Where did the rest go?`],
 ['p', R`It went into travel. The <b>client</b> (the program that asks, here your phone’s browser) and the <b>server</b> (the program that answers) sit thousands of kilometres apart. Before the server can answer your question, the two must find each other, open a connection and agree on a secret. Each of those needs messages to go there and come back.`],
 ['rule', 'Round trip time (RTT)', R`The <b>round trip time</b> is the time for a small message to reach the other side plus the time for its answer to come back. Light in glass fibre covers about 200,000 km per second, so 1,000 km of cable costs at least 5 ms one way and 10 ms for the round trip. No faster server can change that.`],
 ['viz', 's02_enter', 'Before each step, say what the clock will show. Then open the second tab and find out which trips disappeared.'],
 ['an', R`You want one sentence from a library in another city. First you look up its phone number, then you ring and wait for “hello”, then you prove who you are, and only then you ask. The answer takes five seconds. The rest of the call was getting ready to ask. If you stay on the line, your second question costs only the question.`],
 ['ex', 'Add up a first visit', R`DNS lookup 20 ms. Round trip to the server 80 ms. Opening the connection takes one round trip, the security handshake one more. The server works for 30 ms.`, [
   R`Find the address: $20$ ms.`,
   R`Open the connection (TCP) and set up the secret (TLS 1.3): $2 \times 80 = 160$ ms.`,
   R`Ask and get the answer: one round trip plus the work, $80 + 30 = 110$ ms.`,
   R`Total: $20 + 160 + 110 = 290$ ms.`,
   R`Sanity check: the server’s share is $30 / 290 \approx 10\%$. Making the server twice as fast saves 15 ms. Moving it closer, so that a round trip takes 20 ms, saves $3 \times 60 = 180$ ms ✓.`]],
 ['trap', R`Buying faster servers to fix a slow page when the time is spent travelling. Before you optimise, write the request as a list of round trips and a list of work, and look which list is longer.`],
 ['viz', 's02_order_enter', 'Put the six steps in order from memory.'],
 ['ck', { k: 'num', q: R`The address is already known (no DNS lookup). The round trip is 60 ms. Opening TCP costs one round trip, TLS 1.3 one more, and the request itself one more plus 40 ms of server work. After how many milliseconds does the answer arrive?`, a: 220, l: 'ms', hint: R`Count the round trips first, then add the work once.`, sol: R`$3 \times 60 + 40 = 220$ ms.`, miss: [[100, R`That is only the request itself. The connection must be opened first.`], [160, R`You counted two round trips. TCP, TLS and the request make three.`]] }],
 ['ck', { k: 'choice', q: R`A page takes 400 ms for users on another continent (round trip 110 ms, server work 70 ms) and 100 ms for users next door (round trip 10 ms). You may do one thing. Which helps the far users most?`, o: [
   [R`Halve the server work to 35 ms`, false, R`That saves 35 ms of 400. Useful, but small.`],
   [R`Answer from a copy near them, so the round trip is 20 ms`, true, R`Three round trips at 90 ms less each save 270 ms.`],
   [R`Double the network speed in megabits per second`, false, R`The messages are tiny. They wait for distance. More megabits do not shorten the cable.`],
   [R`Add a second server in the same building`, false, R`It lets more people be served. Each far user still waits for the same three trips.`]],
   hint: R`How many times is the 110 ms paid?`, sol: R`$3 \times 110 + 70 = 400$. With a 20 ms round trip it becomes $3 \times 20 + 70 = 130$ ms. This is why content delivery networks (servers spread around the world) exist. Workbook 13 covers them.` }]
]},

{ id: 'l2', lv: 1, title: 'Packets, and two ways to send them', goal: 'Explain what TCP adds to raw packets and when a program is better off without it.', b: [
 ['p', R`The internet moves <b>packets</b>: small parcels of up to about 1,500 bytes, each with a from-address and a to-address. The addresses are <b>IP addresses</b> (IP is the Internet Protocol). The network promises very little. A packet can be lost, arrive twice, or overtake another one.`],
 ['p', R`A machine runs many programs, so each packet also carries a <b>port</b>, a number that says which program it is for. Secure web servers listen on port 443. On top of packets there are two common ways to talk.`],
 ['rule', 'TCP and UDP', R`<b>TCP</b> (Transmission Control Protocol) opens a connection and gives both programs one ordered stream of bytes. Lost pieces are sent again, and later bytes wait until the hole is filled.<br><b>UDP</b> (User Datagram Protocol) sends single messages called datagrams. A message arrives whole or not at all, perhaps out of order. Nothing is repeated unless your program does it.`],
 ['viz', 's02_loss', 'Set the lost packet to none and compare. Then lose packet 4 and raise the round trip time. Predict how many packets will wait.'],
 ['an', R`TCP is a phone call with someone who says “sorry, repeat that” and does not listen further until you have. UDP is throwing postcards into a letter box. The phone call is right for reading out a bank account number. The postcards are right for “where am I now?” when the next card follows in a moment.`],
 ['p', R`A weather station sends its wind speed ten times per second to a live display. Reading 78 is lost. By the time it could be sent again, readings 79 and 80 are on the screen, so nobody wants 78 any more. The same station sends its daily report once. There every byte matters. One product, two needs.`],
 ['trap', R`“UDP is faster.” After the connection is open, a TCP byte and a UDP byte travel at the same speed on the same cable. UDP skips the opening round trip and skips waiting for lost data. If you then rebuild repeating and ordering on top of UDP by hand, you have written a worse TCP. Also, a UDP program must slow itself down when the network is full, because nobody does it for you.`],
 ['ck', { k: 'choice', q: R`A game sends each player’s <b>full position</b> 30 times per second and also sends “player bought a sword”. Which plan fits?`, o: [
   [R`Everything over TCP, because nothing may be lost`, false, R`One lost position would hold back all newer positions. The old position is worthless anyway.`],
   [R`Positions as skippable datagrams with a number, purchases over a reliable channel`, true, R`Each full position replaces the last one, and the number lets the receiver drop late ones. The purchase must arrive.`],
   [R`Everything over UDP, sending each message three times`, false, R`Three copies can still all get lost, and a purchase might be applied three times.`],
   [R`Positions as “moved 2 left since the last message” over UDP`, false, R`If one is lost, all later ones are wrong. Skipping works only when each message is complete on its own.`]],
   hint: R`Ask for each message: is an old one still useful after the next has arrived?`, sol: R`Skipping is safe only for messages that carry the full state. The number is needed because UDP can deliver an old message after a new one.` }]
]},

{ id: 'l3', lv: 2, title: 'DNS: from a name to a number', goal: 'Follow a lookup through its caches and plan a safe change of address.', b: [
 ['p', R`People remember names. Packets need numbers. The <b>DNS</b> (Domain Name System) turns one into the other. It is a tree of servers: the root knows who runs <code>.example</code>, that server knows who runs <code>weather.example</code>, and the owner’s <b>zone server</b> knows the number. Your phone asks a <b>resolver</b>, a helper that walks the tree for you and remembers the results.`],
 ['viz', 's02_dns', 'Compare the first two tabs. In the third tab, predict who still gets the old address and for how long.'],
 ['rule', 'TTL, time to live', R`Every DNS answer says how many seconds it may be kept. After you change a record, some people can still get the old address for <b>up to the old TTL</b>. Nobody can call the copies back.`],
 ['ex', 'Move a server without an outage', R`The record has a TTL of 86,400 seconds (one day). You want to move on Friday at 12:00 and accept at most 5 minutes of mixed answers.`, [
   R`Lowering the TTL is itself a change. Copies with the old TTL live for up to a day.`,
   R`So set the TTL to 300 by Thursday 12:00 at the latest. From Friday 12:00 on, no correct copy is older than 5 minutes.`,
   R`On Friday at 12:00 publish the new address. Keep the <b>old server running</b>.`,
   R`Watch the traffic on the old server. Most of it stops after 5 minutes. Some programs ignore the TTL and keep an address for as long as they run, so wait until the traffic is really gone.`,
   R`Raise the TTL again. Check: at no moment did a name lead to a machine that was off ✓.`]],
 ['p', R`A short TTL lets you move quickly. A long TTL means fewer questions and protects you when your zone server is unreachable. If 6,000 busy resolvers each refresh once per TTL, then 60 seconds means $6000/60 = 100$ questions per second, and one hour means fewer than 2.`],
 ['trap', R`Using DNS as an instant emergency switch. Removing a dead address from the record does nothing for copies already handed out, nor for connections already open. Fast failover needs an address that stays the same while the machines behind it change (chapter 5).`],
 ['p', R`DNS is also a single thing everyone depends on. In October 2025 a race between two automated DNS updaters inside AWS left the record for DynamoDB (a widely used database service) in one region <b>empty</b>. The database machines were fine. Nobody could find them, and services that depended on it failed for hours.`],
 ['ck', { k: 'choice', q: R`Your record has a TTL of 3,600 s. At 14:00 you lower the TTL to 60 s and at 14:01 you change the address. What is the latest time a well-behaved resolver may still hand out the old address?`, o: [
   [R`14:02`, false, R`That would be true if every copy already had the new TTL. Copies made before 14:00 carry the old one.`],
   [R`15:00`, true, R`A copy made just before 14:00 is allowed to live 3,600 s.`],
   [R`14:01`, false, R`Nobody tells the resolvers about your change.`],
   [R`15:01`, false, R`Copies fetched after 14:00 have only 60 s, so the last long copy was made at 14:00.`]],
   hint: R`Which copies still carry the long TTL?`, sol: R`The last copy with a TTL of 3,600 s was made just before 14:00 and expires at 15:00. Lower the TTL at least one <b>old</b> TTL before the move.` }],
 ['ck', { k: 'num', q: R`4,500 resolvers keep asking for your name, each once per TTL. The TTL is 90 seconds. How many questions per second reach your zone server?`, a: 50, l: 'per second', hint: R`Each resolver asks once every 90 s.`, sol: R`$4500 / 90 = 50$ per second.`, miss: [[405000, R`You multiplied. Each resolver asks only once in 90 s, so divide.`]] }]
]},

{ id: 'l4', lv: 2, title: 'TCP: numbered bytes, ACKs and gaps', goal: 'Trace a lost piece through TCP and say what an acknowledgement does not prove.', b: [
 ['p', R`A connection starts with three small messages: <b>SYN</b> (“let us talk, my numbering starts here”), <b>SYN-ACK</b> (“fine, mine starts here”) and <b>ACK</b> (“agreed”). The client may send data together with the third one, so opening costs one round trip.`],
 ['p', R`From then on every byte has a number. The receiver sends back an <b>acknowledgement</b>, or ACK, with the number of the next byte it needs. The sender keeps a copy of everything that has not been acknowledged yet, so it can send it again.`],
 ['viz', 's02_tcpgap', 'Stop after the fourth step. Bytes 201–300 have arrived. May the program read them?'],
 ['rule', 'Head-of-line blocking', R`TCP hands bytes to the program strictly in order. A missing piece blocks <b>everything</b> behind it on the same connection, for at least about one round trip, even if the later bytes are already in memory.`],
 ['p', R`TCP also protects a slow receiver. Each ACK says how much free space is left. This is <b>flow control</b>: when the receiving program stops reading, the space shrinks to zero and the sender has to stop.`],
 ['trap', R`Reading an ACK as “done”. The operating system sends the ACK when the bytes are in its memory. Your program may not have looked at them, and may crash before it does. If the question is “was my report saved?”, only an answer from the <b>program</b>, sent after the save, can tell you. And that answer can get lost too. Chapter 4 is about exactly this.`],
 ['ck', { k: 'num', q: R`A sender numbers its bytes from 1. The receiver has bytes 1–400 and 601–900. Which number does its ACK carry?`, a: 401, l: 'ACK', hint: R`The ACK names the next byte needed to continue without a hole.`, sol: R`Bytes 401–600 are missing. The ACK stays at 401 until they arrive, then jumps to 901.`, miss: [[901, R`That would claim that 401–600 arrived.`], [400, R`It names the next byte wanted, one more than the last good one.`]] }],
 ['ck', { k: 'choice', q: R`A client sends an order, sees that TCP acknowledged all its bytes, and then the connection breaks before any reply. What does the client know?`, o: [
   [R`The order was saved, because the server confirmed it`, false, R`The operating system confirmed bytes. That is not the program.`],
   [R`The order was not saved, otherwise there would be a reply`, false, R`The reply can be lost after a successful save.`],
   [R`The bytes reached the server machine, and nothing more`, true, R`Saved, half processed or thrown away in a crash: all are possible.`],
   [R`The order will be processed once the connection is back`, false, R`A new connection does not continue the old one.`]],
   hint: R`Who sends the ACK, the program or the operating system?`, sol: R`TCP acknowledges bytes in memory. Everything above that needs an answer from the application.` }]
]},

{ id: 'l5', lv: 2, title: 'A stream has no messages', goal: 'Add framing to a TCP stream and find the two classic bugs.', b: [
 ['p', R`Two weather stations test a home-made protocol. On one laptop it works perfectly. Over a mobile network it breaks once an hour with strange half-words. The code does one <code>recv</code> (read from the connection) per message. The author believed that one send on one side equals one read on the other.`],
 ['p', R`TCP makes no such promise. It carries a river of bytes. Two sends can arrive as one read, and one send can arrive as three. You must mark where each message ends. That is called <b>framing</b>.`],
 ['rule', 'Three ways to frame', R`<b>Delimiter</b>: a special mark after each message, such as a new line. The mark must not appear inside a message, or must be escaped.<br><b>Length first</b>: write the size, then exactly that many bytes. Works for any content.<br><b>Chunks</b>: several length-first pieces, then a piece of size 0. Useful when the total size is not known in advance.`],
 ['viz', 's02_frame', 'Three reads bring two messages. Before each step, say what is left in buf.'],
 ['p', R`HTTP uses all three. Header lines end with a line break, <code>Content-Length: 512</code> puts the length first, and <code>Transfer-Encoding: chunked</code> sends pieces. Your HTTP library does this for you. You meet framing again when you write a client for a raw socket, and on the attacker’s side: if two servers in a row disagree about where a request ends, a second hidden request can slip through. That attack is called <b>request smuggling</b>.`],
 ['trap', R`Trusting the length. A stranger sends “2000000000:” and your code tries to reserve two gigabytes. Always check the length against a maximum <b>before</b> you reserve memory, and give up on a peer that sends one byte per minute.`],
 ['ck', { k: 'choice', q: R`A receiver uses length-first framing. Its buffer holds <code>3:SUN4:RA</code>. What should it do now?`, o: [
   [R`Wait, because the buffer does not end with a complete message`, false, R`The first message is complete. Holding it back only adds delay.`],
   [R`Hand over SUN, keep <code>4:RA</code> and read more`, true, R`One complete message is there, plus the start of the next.`],
   [R`Hand over SUN and RA`, false, R`RA is 2 characters of a message that is 4 long.`],
   [R`Hand over SUN and empty the buffer`, false, R`The start of the next message would be lost, and every later one misread.`]],
   hint: R`How many complete messages are there?`, sol: R`Take out complete messages, keep the rest. In the lab, <code>python3 lab.py http</code> reads one byte at a time on purpose and still gets the right result.` }]
]},

{ id: 'l6', lv: 2, title: 'TLS: a private line to the right server', goal: 'Say what TLS protects, what it costs, and what a certificate really proves.', b: [
 ['p', R`On the café Wi-Fi, every packet passes through machines you do not know. <b>TLS</b> (Transport Layer Security) gives you three things on top of TCP: nobody on the way can <b>read</b> the data, nobody can <b>change</b> it unnoticed, and you are talking to the <b>real owner</b> of the name. HTTP over TLS is written <code>https</code>.`],
 ['p', R`The first two come from a shared secret key. The clever part is agreeing on a secret while someone listens. Both sides send half of a puzzle in the open, and each combines the other’s half with a private number it never sends. Both reach the same key. The listener has both open halves and still cannot.`],
 ['p', R`The third comes from a <b>certificate</b>: a small file that says “this public key belongs to weather.example”, signed by a certificate authority that your phone already trusts. The server also proves that it holds the matching private key.`],
 ['viz', 's02_tls', 'Count the arrows before GET in both tabs. Each there-and-back is one round trip.'],
 ['rule', 'What TLS costs', R`TLS 1.3 adds <b>1 round trip</b> to a new connection, TLS 1.2 adds <b>2</b>. The arithmetic of signing costs the server a fraction of a millisecond of processor time per new connection. After that, encryption is almost free. So the price is per <b>connection</b>, and reuse is the cure.`],
 ['trap', R`“It has the lock, so the site is honest.” The certificate proves the name only. <code>weather-examp1e.example</code> can have a perfectly valid certificate for its own misleading name. TLS also hides the content but not everything around it: the IP address, the amount of data and, unless a newer extension is used, the site name are visible.`],
 ['p', R`Certificates expire, and an expired one takes the whole site down in one second, on all servers at once. The allowed lifetime is shrinking: at most 200 days for certificates issued since March 2026, 100 days from March 2027 and 47 days from March 2029. Renewing by hand is over. Automate it, and raise an alarm on “days left” measured <b>from outside</b>, at the real address.`],
 ['ck', { k: 'choice', q: R`A phone app talks to your server over https. Someone controls the Wi-Fi router. What can they still do?`, o: [
   [R`Read the user’s password`, false, R`It is encrypted.`],
   [R`Change the amount in a payment`, false, R`Any change breaks the check on the data and the connection is closed.`],
   [R`Drop or delay the packets`, true, R`TLS cannot force a router to deliver. The connection breaks or hangs, and nothing false is accepted.`],
   [R`Show their own copy of the site with your name`, false, R`They have no valid certificate and key for your name.`]],
   hint: R`TLS protects content and identity. What about delivery?`, sol: R`Privacy, integrity and identity are covered. Availability is not. Your program must still handle silence.` }],
 ['ck', { k: 'num', q: R`Round trip 90 ms. How many milliseconds does a new connection save by moving from TLS 1.2 to TLS 1.3?`, a: 90, l: 'ms', hint: R`2 round trips become 1.`, sol: R`One round trip less: 90 ms, on every new connection.`, miss: [[180, R`TLS 1.3 still needs one round trip of its own.`]] }]
]},

{ id: 'l7', lv: 2, title: 'HTTP: the words on the wire', goal: 'Read a raw request and answer, and calculate what connection reuse saves.', b: [
 ['p', R`<b>HTTP</b> (Hypertext Transfer Protocol) is the agreement about what the two sides say once the line is open. One request, one response. In version 1.1 it is plain text, and you could type it by hand.`],
 ['ex', 'Read a request and its answer', R`<pre class="code"><code>GET /stations/17/today HTTP/1.1
Host: weather.example
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 42
Cache-Control: max-age=60

{"station":17,"temp_c":21.5,"wind_ms":3.4}</code></pre>`, [
   R`First line of the request: the <b>method</b> GET (what to do), the <b>path</b> (to what), the version.`,
   R`Then <b>headers</b>, one per line: facts about the request. <code>Host</code> is needed because one IP address can serve many sites.`,
   R`An empty line ends the headers. A GET has no body, so the request is over.`,
   R`The answer starts with a <b>status code</b>: 200 means it worked. Its headers describe the body: what kind, how many bytes, and that it may be kept for 60 seconds.`,
   R`After the empty line come exactly 42 bytes of <b>body</b>. That number is the framing from the last lesson ✓.`]],
 ['rule', 'HTTP is stateless', R`Each request must carry everything the server needs to understand it. The server may not rely on “the previous request on this connection”. That is why any copy of the server can answer, and why identity is sent with every request (chapter 2).`],
 ['p', R`Stateless does not mean that the connection must close. Since HTTP/1.1 it stays open by default and the next request uses it again. Programs that call other programs keep a set of open connections, a <b>connection pool</b>.`],
 ['viz', 's02_rtt', 'Set 6 requests and a round trip of 80 ms. Predict the total for one kept connection and for six new ones, then check.'],
 ['ex', 'What a pool is worth', R`A program makes 6 requests one after another. Round trip 80 ms, TCP plus TLS 1.3 two round trips, server work 30 ms.`, [
   R`One request on an open connection: $80 + 30 = 110$ ms.`,
   R`A new connection each time: $6 \times (160 + 110) = 1620$ ms.`,
   R`One kept connection: $160 + 6 \times 110 = 820$ ms.`,
   R`Inside one data centre the round trip is about 0.5 ms, so opening costs 1 ms. But at 5,000 requests per second those handshakes also eat processor time and ports. Reuse there too ✓.`]],
 ['trap', R`Creating a new HTTP client object inside the function that handles each request. It looks tidy, and it throws away the pool every time. Under load the machine runs out of local ports, because a closed TCP connection keeps its port busy for about a minute. Create the client once and share it.`],
 ['ck', { k: 'num', q: R`Round trip 50 ms, handshakes 2 round trips, server work 10 ms. How many milliseconds do 10 requests in a row need on <b>one kept</b> connection?`, a: 700, l: 'ms', hint: R`Pay the handshakes once.`, sol: R`$2 \times 50 + 10 \times (50 + 10) = 100 + 600 = 700$ ms.`, miss: [[1600, R`That opens a new connection for every request.`], [600, R`You forgot to open the connection the first time.`]] }]
]},

{ id: 'l8', lv: 3, title: 'HTTP/1.1, HTTP/2 and HTTP/3', goal: 'Explain what each version fixed and which waiting line it left behind.', b: [
 ['p', R`A page needs a style sheet, a large photo and a map. On one HTTP/1.1 connection the answers come one after another. The small style sheet may wait behind the photo. That is head-of-line blocking again, one floor higher: in the <b>HTTP</b> layer.`],
 ['p', R`<b>HTTP/2</b> (2015) cuts every request and answer into small frames and labels each with a <b>stream</b> number. Frames of many streams share one connection, mixed together. This is <b>multiplexing</b>. Headers are compressed too, since they repeat a lot.`],
 ['p', R`But underneath there is still one TCP stream. TCP does not know about HTTP streams. One lost packet blocks them all. <b>HTTP/3</b> (2022) replaces TCP by <b>QUIC</b>, a protocol built on UDP that has reliable streams inside, each with its own order. It also joins the transport and the TLS handshake into one round trip.`],
 ['viz', 's02_hol', 'Lose packet 2 and switch between the three protocols. Count the orange packets. Then move the loss to packet 11: does the choice still matter?'],
 ['rule', 'Three versions, one meaning', R`GET, 404 and headers mean the same in all three versions. Only the transport changes.<br><table class="t"><thead><tr><th></th><th>HTTP/1.1</th><th>HTTP/2</th><th>HTTP/3</th></tr></thead><tbody><tr><td>Runs on</td><td>TCP</td><td>TCP</td><td>QUIC on UDP</td></tr><tr><td>Requests at once per connection</td><td>1 in practice</td><td>many</td><td>many</td></tr><tr><td>A slow answer blocks others</td><td>yes</td><td>no</td><td>no</td></tr><tr><td>A lost packet blocks others</td><td>on that connection</td><td>all streams</td><td>only its own stream</td></tr><tr><td>Round trips before the first request</td><td>2 (TLS 1.3)</td><td>2</td><td>1</td></tr></tbody></table>`],
 ['p', R`When is it worth it? HTTP/3 shines on long, lossy paths, such as phones. A QUIC connection has its own identity number, so it survives a change from Wi-Fi to mobile data. Between servers in one data centre, loss is rare and round trips are tiny. There HTTP/2 is the usual choice, and HTTP/3 may even cost more processor time. Some company networks block UDP, so clients must be able to fall back to HTTP/2.`],
 ['trap', R`Believing that “no head-of-line blocking” means no shared fate. All streams of a QUIC connection still share one sending speed. If a lost packet carried data of two streams, both wait. And many streams on one connection are a gift to an attacker: in 2023 the <b>Rapid Reset</b> attack opened and cancelled HTTP/2 streams so quickly that Google measured 398 million requests per second. Limit the streams a client may start <b>and cancel</b>.`],
 ['ck', { k: 'choice', q: R`Users on trains (1–3% packet loss) load a page with 40 small images. You run HTTP/2. Some users see all images freeze together for a moment, again and again. What is the most likely reason?`, o: [
   [R`The server sends the images one after another`, false, R`HTTP/2 mixes them. That was the problem of HTTP/1.1.`],
   [R`Each image needs its own TLS handshake`, false, R`They share one connection.`],
   [R`A lost packet stops the shared TCP stream, and with it all 40 images`, true, R`That is transport-level head-of-line blocking. HTTP/3 limits it to the stream that lost data.`],
   [R`Header compression breaks when packets are lost`, false, R`TCP repairs the loss, so HTTP/2 never sees missing bytes.`]],
   hint: R`They freeze <b>together</b>. What do they share?`, sol: R`One TCP connection means one order for all bytes. With 1–3% loss a gap happens often.` }],
 ['ck', { k: 'choice', q: R`In which case does moving from HTTP/2 to HTTP/3 help <b>least</b>?`, o: [
   [R`A phone app on weak mobile data`, false, R`Loss and changing networks are where QUIC helps most.`],
   [R`First visits from another continent`, false, R`One round trip less before the first request is worth 100 ms or more.`],
   [R`One service calling another in the same data centre over warm connections`, true, R`Almost no loss, tiny round trips and no handshakes to save.`],
   [R`Video on hotel Wi-Fi`, false, R`Loss is common there, so separate streams help.`]],
   hint: R`HTTP/3 saves handshakes and limits the damage of loss.`, sol: R`Where there is no loss and no new connection, there is nothing to save.` }]
]},

{ id: 'l9', lv: 3, title: 'Two brakes: the receiver and the road', goal: 'Calculate the best possible speed of one connection from its window and its round trip time.', b: [
 ['p', R`You copy a backup from Frankfurt to São Paulo over a link of 200 Mbit/s. The copy runs at 26 Mbit/s. Nobody else uses the link. The disks are bored. What holds it back?`],
 ['p', R`A TCP sender may have only a limited number of unacknowledged bytes under way. That number is the <b>window</b>. When the window is used up, the sender stops and waits for an ACK, which takes one round trip. Two different brakes set the window.`],
 ['rule', 'Flow control and congestion control', R`<b>Flow control</b> protects the <b>receiver</b>: the receiver announces how much free memory it has.<br><b>Congestion control</b> protects the <b>network</b>: the sender guesses how much the path can carry. It raises the guess while things go well and lowers it when packets are lost or delays grow.<br>The sender obeys the smaller one: $$\text{speed} \le \frac{\text{window}}{\text{RTT}}$$`],
 ['viz', 's02_bdp', 'Set 200 Mbit/s, 256 KB and 80 ms to see a link that is mostly empty. Then find two different ways to fill it.'],
 ['ex', 'How much must be in flight?', R`Link 200 Mbit/s, round trip 80 ms, window 256 KB.`, [
   R`The speed the window allows: $256\,\text{KB} / 0.08\,\text{s} = 3.2$ MB/s $= 25.6$ Mbit/s. That explains the slow copy.`,
   R`To fill the link, one round trip’s worth of data must be under way: $200\,\text{Mbit/s} = 25$ MB/s, times $0.08$ s $= 2$ MB.`,
   R`This product is the <b>bandwidth-delay product</b>: what the pipe itself holds.`,
   R`Fixes: allow a larger window (receive buffers of 2 MB or more), or run 8 connections side by side, since $8 \times 25.6 \approx 205$.`,
   R`Check at a short distance: with a 2 ms round trip the same 256 KB would allow $1$ Gbit/s ✓. That is why it “worked in the lab”.`]],
 ['an', R`Think of a mountain cable car. The speed of the rope is the link. The number of cabins is the window. With only four cabins on a very long rope, most of the rope is empty, however fast it runs.`],
 ['p', R`How the network brake decides matters too. Classic methods such as <b>CUBIC</b> read a lost packet as “too fast” and cut the window by about a third. On a path that loses packets for other reasons, such as radio noise, they slow down for nothing. <b>BBR</b>, from Google, measures the delivery rate and the shortest round trip and builds its guess from these. It does better with random loss, but it must share fairly with others, which took several versions to improve.`],
 ['trap', R`Making every buffer huge. If routers can store seconds of data, nothing is dropped, so the loss-based sender never slows down. The data waits in the queue and every video call on that line gets a delay of seconds. This is called <b>bufferbloat</b>. A queue that is always full helps nobody.`],
 ['ck', { k: 'num', q: R`A connection has a window of 500 KB and a round trip of 100 ms. The link could do 1,000 Mbit/s. What is the best possible speed in Mbit/s?`, a: 40, l: 'Mbit/s', hint: R`Bytes per second first, then times 8.`, sol: R`$500\,\text{KB} / 0.1\,\text{s} = 5$ MB/s $= 40$ Mbit/s.`, miss: [[5, R`That is in megabytes per second. Multiply by 8 for megabits.`], [1000, R`The sender must stop after 500 KB and wait for the ACK.`]] }]
]},

{ id: 'l10', lv: 4, title: 'Slow start: how many round trips for 100 KB?', goal: 'Compute the delivery time of a small answer and use it to set a size budget.', b: [
 ['p', R`A new connection knows nothing about the path. If it sent at full speed at once, it could flood a weak link. So it begins small and doubles: this is <b>slow start</b>. The usual first window is 10 packets, about 14.6 KB. When their ACKs return, 20 packets may go out, then 40.`],
 ['rule', 'Slow start arithmetic', R`With a first window of $W$ bytes and doubling each round, the bytes delivered after $n$ round trips are $$W\,(2^n - 1).$$ With $W = 10 \times 1460 = 14{,}600$ bytes that is 14.6 KB, 43.8 KB, 102.2 KB, 219 KB, 453 KB, 920 KB. To deliver $B$ bytes you need the smallest $n$ with $W(2^n-1) \ge B$.`],
 ['viz', 's02_slow', 'Predict the number of round trips for 100 KB, then for 110 KB. Then find the largest size that fits into one round trip.'],
 ['ex', 'A first visit, fully counted', R`100 KB page, round trip 80 ms, address known, TLS 1.3, no loss. Link speed 1 Gbit/s.`, [
   R`Pure sending time on this link: $100\,\text{KB} \times 8 / 1\,\text{Gbit/s} = 0.8$ ms. Bandwidth is no problem at all.`,
   R`Handshakes: 2 round trips.`,
   R`Data: 14.6 KB after one round trip, 43.8 KB after two, 102.2 KB after three. So 3 round trips.`,
   R`Total: $5 \times 80 = 400$ ms, plus the server’s work.`,
   R`If the page were 14 KB, the total would be $3 \times 80 = 240$ ms ✓. The size cost two round trips, and the megabits cost nothing.`]],
 ['p', R`This gives three practical rules. Put what the user must see first into the first 14 KB. Keep connections open: a warm connection has a large window already (many systems shrink it again after an idle time, so check that setting). End connections <b>near the user</b>: a server 10 ms away does the slow start with 10 ms rounds and holds a warm connection to the distant origin.`],
 ['trap', R`Testing with a tool that repeats requests on one warm connection, and reporting that number as page speed. Real first visits start cold. Measure both, from the user’s region.`],
 ['p', R`What does loss do? A common estimate for long transfers with classic loss-based control is $$\text{speed} \approx \frac{1460\ \text{bytes}}{\text{RTT}} \cdot \frac{1.22}{\sqrt{p}}$$ where $p$ is the share of lost packets. With 80 ms and $p = 0.0001$ this gives about 2.2 MB/s. With $p = 0.01$ it gives about 0.22 MB/s. A hundred times more loss costs a factor of ten, on a link of any size.`],
 ['ck', { k: 'num', q: R`First window 14.6 KB, doubling each round, no loss. How many round trips after the request does a 500 KB answer need?`, a: 6, l: 'round trips', hint: R`$14.6 \times (2^n - 1)$ for $n = 5$ and $n = 6$.`, sol: R`$n=5$ gives $14.6 \times 31 = 452.6$ KB, not enough. $n=6$ gives $14.6 \times 63 = 919.8$ KB. So 6.`, miss: [[5, R`Five rounds deliver 452.6 KB. The last 47 KB need one more.`], [35, R`$500/14.6 \approx 34.2$ would be right without doubling.`]] }],
 ['ck', { k: 'choice', q: R`Your answer is 48 KB. Which is the <b>smallest</b> change that saves a whole round trip on cold connections (first window 14.6 KB)?`, o: [
   [R`Compress it to 45 KB`, false, R`Two rounds deliver 43.8 KB. 45 KB still needs three.`],
   [R`Compress it to 43 KB`, true, R`Now it fits into two rounds: $14.6 + 29.2 = 43.8$ KB.`],
   [R`Double the server’s bandwidth`, false, R`The window decides here, not the link.`],
   [R`Compress it to 30 KB`, false, R`It saves one round too, but 43 KB does the same with less effort. The next step down is only at 14.6 KB.`]],
   hint: R`The steps are at 14.6, 43.8 and 102.2 KB.`, sol: R`Delivery time is a staircase. Only crossing a step counts, and the step below 48 KB is at 43.8 KB.` }]
]},

{ id: 'l11', lv: 4, title: 'Zero round trips, and the replay', goal: 'Decide which requests may travel as TLS 1.3 early data.', b: [
 ['p', R`TLS 1.3 can go one step further. On a return visit the phone still has a secret from last time. It can encrypt its request with that secret and send it <b>inside the very first TLS message</b>. The handshake then costs zero round trips before the request. The name is <b>0-RTT</b>, and the request is called <b>early data</b>.`],
 ['viz', 's02_zero', 'In the second tab the attacker cannot read a single byte. Say why the attack works anyway.'],
 ['rule', 'Early data can be replayed', R`In a normal handshake the server’s fresh random value is mixed into the keys, so old bytes are useless later. Early data is sent before the server has said anything, so a recorded copy still looks valid. Accept early data only for requests that are <b>safe to repeat</b>, and answer <b>425 Too Early</b> to everything else.`],
 ['p', R`Could the server simply remember which tickets were used? Inside one machine, yes. In ten data centres, every request would have to ask a shared list first, and that costs the round trip you wanted to save. An attacker chooses the data centre that has not heard of the ticket yet. So servers combine three weak defences: tickets that work once per site, a short time limit, and the rule about safe requests.`],
 ['ex', 'What may go early?', R`A bank app on an 80 ms path: three requests. (a) read the exchange rates, (b) send 50 euros, (c) read the account balance.`, [
   R`(a) changes nothing, and a second answer goes to nobody who can read it. Early data is fine. Saves 80 ms.`,
   R`(b) changes something. A replay could pay twice. Never early, even if an idempotency key (chapter 4) would catch it. Do not depend on a single guard.`,
   R`(c) changes nothing either. But ask what the read triggers: does it count against a rate limit, write “last seen”, or start a costly report? A thousand replays are a cheap way to load your system.`,
   R`So the rule is: only requests that are safe <b>in your implementation</b>, and cheap ✓.`]],
 ['trap', R`Switching on 0-RTT at the edge server while the application behind it knows nothing about it. The edge has to pass on <code>Early-Data: 1</code>, and the application has to look at it. If either half is missing, a POST may be replayed and nobody finds out why.`],
 ['p', R`Early data also has weaker protection for the future. It is encrypted only with the old ticket secret. If the server’s ticket key is stolen later, recorded early data can be opened. Data sent after the full handshake cannot.`],
 ['ck', { k: 'choice', q: R`An endpoint is <code>GET /ticket/next</code>. It hands out the next waiting number and increases a counter. May it be sent as early data?`, o: [
   [R`Yes, GET requests are safe`, false, R`GET is <b>supposed</b> to be safe. This one changes a counter, so a replay burns numbers.`],
   [R`Yes, because the attacker cannot read the number`, false, R`The damage is in the change, not in the reading.`],
   [R`No, and the endpoint should not be a GET at all`, true, R`It has a side effect. It should be a POST, and POST must not go early.`],
   [R`No, because GET requests are too small for early data`, false, R`Size is no obstacle here.`]],
   hint: R`Look at what the server does. The method name is only a claim.`, sol: R`Browsers, proxies and TLS stacks all assume that GET is safe to repeat. An endpoint that breaks the assumption is broken in many places at once.` }]
]}
],
practice: [
 [1, R`Explain in four sentences, to a friend who has never programmed, what happens between typing an address and seeing the page. Use the words address, connection, secret and question.`, R`Use the phone call to a library.`, R`Your phone first looks up the numeric <b>address</b> that belongs to the name. Then it opens a <b>connection</b> to that machine, like ringing and hearing “hello”. The two agree on a <b>secret</b> so that nobody on the way can read along, and the machine proves that it really owns the name. Only then your phone asks its <b>question</b>, and the page comes back.<br>A weak answer forgets that three of these four steps happen before anything useful is asked.`],
 [1, R`A user is 9,000 km of cable away from the server. What is the shortest possible round trip, and the shortest possible first page load with TCP and TLS 1.3 and an address that is known? Ignore the server’s work.`, R`Light in fibre: about 200,000 km per second.`, R`One way: $9000 / 200000 = 0.045$ s $= 45$ ms. Round trip: 90 ms. First load: 3 round trips $= 270$ ms. Real paths are longer than the straight line and routers add time, so expect more. No code change can beat 270 ms from that distance. Only fewer round trips or a closer server can.`],
 [2, R`Your team lowers the DNS TTL from 24 hours to 1 minute, five minutes before switching to a new data centre, and turns the old one off right after the switch. What do users see, and for how long? Write the correct plan.`, R`Which copies exist at the moment of the switch?`, R`Resolvers that fetched the record before the change may keep the old address for up to 24 hours. Their users reach a data centre that is off and see errors for up to a day, in a pattern that looks random, because it depends on the resolver.<br>Correct plan: lower the TTL at least 24 hours before the switch. Switch. Leave the old data centre running and let it forward or serve. Turn it off only when its traffic is really close to zero, since some programs ignore TTLs. Then raise the TTL again.`],
 [2, R`A service makes 2,000 requests per second to a partner and opens a new connection for each one. A closed connection keeps its local port busy for 60 seconds, and about 28,000 local ports are available for one destination. What happens? Give two fixes.`, R`How many ports are busy at the same time?`, R`Busy ports: $2000 \times 60 = 120{,}000$, but only 28,000 exist. The limit is $28000 / 60 \approx 467$ new connections per second. After about 14 seconds ($28000/2000$) new connections fail with “cannot assign address”, although processor and memory look fine.<br>Fixes: reuse connections through a pool, which solves the cause. Or raise the limit with more destination addresses or ports, or more local addresses, which only moves the wall. A weak answer suggests “more servers” without seeing that the requests need almost no work.`],
 [2, R`Put these into the right box: “protects the receiver’s memory”, “protects the network path”, “finds message borders”, “finds the machine for a name”, “proves the owner of a name”. Boxes: DNS, TLS certificate, flow control, congestion control, framing.`, R`One each.`, R`Receiver’s memory: flow control. Network path: congestion control. Message borders: framing. Machine for a name: DNS. Owner of a name: TLS certificate.<br>People often mix up the middle two. Flow control listens to the other end. Congestion control listens to the road between.`],
 [3, R`An API returns 60 KB of JSON to phones with a 120 ms round trip over cold connections. Someone proposes gzip compression, which would give 12 KB. Estimate the saving in milliseconds. Then say when the saving would be almost zero.`, R`Count slow start rounds before and after.`, R`Before: 14.6, 43.8, 102.2 KB, so 3 rounds. After: 12 KB fits into the first window, so 1 round. Saving: $2 \times 120 = 240$ ms per cold request, for a millisecond or two of processor time.<br>Almost zero when the connection is warm and its window is already above 60 KB (then both need one round), or when the client is next to the server. On slow mobile links there is a second saving from sending time: 48 KB less at 2 Mbit/s is 192 ms.`],
 [3, R`An engineer says: “We moved to HTTP/2, so we can close the five extra connections. One connection is always better.” Give one case where one connection is worse, and one operational danger.`, R`Think of loss and of load balancers.`, R`Loss: with six TCP connections a lost packet blocks about a sixth of the traffic. With one it blocks all. On lossy paths HTTP/2 on one connection can be slower than HTTP/1.1 with six.<br>Operations: one long connection sticks to one server. A balancer that distributes <b>connections</b> then sends all requests of a busy client to the same machine. Chapter 5 shows this with numbers. The headline claim is right for clean networks, and wrong as an absolute.`],
 [3, R`A user on a train switches from Wi-Fi to mobile data in the middle of a 200 MB upload. Compare what happens with HTTP/2 over TCP and with HTTP/3. What must the <b>application</b> offer in both cases?`, R`What identifies a TCP connection?`, R`TCP identifies a connection by the two addresses and two ports. The phone’s address changes, so the connection dies, and the upload has to start on a new one. QUIC uses a connection ID that is independent of the address, so the connection can move and go on after a check of the new path.<br>Still, the phone can be switched off or stay in a tunnel for minutes. So the application needs a resumable upload: numbered parts and a way to ask “which parts do you have?”. The transport can hide short trouble. Only the application can survive long trouble.`],
 [4, R`A single TCP connection between two continents (RTT 160 ms) should carry 1 Gbit/s. (a) What window is needed? (b) With classic loss-based control, what packet loss is tolerable, using speed $\approx \frac{1460}{\text{RTT}} \cdot \frac{1.22}{\sqrt p}$? (c) What do you conclude?`, R`Turn everything into bytes per second. Solve for p.`, R`(a) 1 Gbit/s $= 125$ MB/s. Window: $125\,\text{MB/s} \times 0.16\,\text{s} = 20$ MB in flight.<br>(b) $125 \times 10^6 = \frac{1460}{0.16} \cdot \frac{1.22}{\sqrt p} = 9125 \cdot \frac{1.22}{\sqrt p}$. So $\sqrt p = 11132.5 / 125000000 \approx 8.9 \times 10^{-5}$ and $p \approx 7.9 \times 10^{-9}$. That is one lost packet in about 126 million.<br>(c) No real long path is that clean. So one classic connection cannot do it. Use many parallel connections, a control method that does not treat every loss as congestion (BBR; CUBIC also grows faster than this formula on such paths), or split the path into short parts with a relay in between. A weak answer stops at (a) and only raises the buffer.`],
 [4, R`Your edge servers accept TLS 1.3 early data for GET requests only. An attacker replays one captured <code>GET /reports/2026?format=pdf</code> 50,000 times. Nothing is changed in the database, so by the rule it is “safe”. Why is this still an incident, and what do you change? Give at least three measures and rank them.`, R`Safe is about meaning. What about cost?`, R`Each replay starts an expensive PDF job, so it is a cheap denial of service. It may also use up the victim’s rate limit, because the captured request carries the victim’s identity.<br>Measures, best first: (1) Do not accept early data for this route. Keep a short list of cheap, cacheable routes that may go early. (2) Reject repeated early data where you can: single-use tickets per site and a time window of a few seconds. This turns 50,000 replays into a handful, about one per site. (3) Cache the finished PDF by its key, so that repeats cost almost nothing. (4) Count early data in a separate, smaller rate limit.<br>The lesson: “safe” in HTTP means the client did not ask for a change. It says nothing about processor time. A strong answer separates meaning, cost and identity.`]
]});
}
