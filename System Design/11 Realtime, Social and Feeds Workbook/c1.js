{
COURSE.push({ id: 'c1', num: '1', title: 'The server speaks first', blurb: 'A phone that keeps asking “anything new?” wastes nearly all of its questions. Here the line stays open and the server speaks when there is news. You learn what travels on such a line, byte by byte, and what you must build yourself once HTTP is gone.', lessons: [

{ id: 'l1', lv: 1, title: 'The question that is asked all evening', goal: 'Compute how much of your traffic carries no news, and what pushing would cost instead.', b: [
 ['p', R`Quiz Night is an app for pubs. On Thursday evening 600,000 phones are open. Every 90 seconds a new question appears, and all phones should show it at once. The first version of the app is simple: each phone asks the server every 2 seconds, “is there a new question?”`],
 ['p', R`That makes $600{,}000 / 2 = 300{,}000$ requests per second. In 90 seconds, one phone asks 45 times, and 44 answers say “no”. About 98% of the traffic carries nothing. And it is still slow: on average the new question is one second old when a phone hears of it, and some people hear it two seconds before others. In a quiz that is unfair.`],
 ['an', R`A child in the back of the car asks “are we there yet?” every minute. You could also say once: “I will tell you when we arrive.” That is <b>pushing</b>. It only works if you both stay in the same car. On the internet, “the same car” is a connection that stays open.`],
 ['rule', 'Who pays for what', R`<b>Asking (polling)</b> costs: listeners ÷ interval. It does not matter whether anything happens.<br>
<b>Pushing</b> costs: listeners × changes per second. It does not matter how impatient people are, but every listener needs an <b>open line</b>.<br><br>
Pushing sends fewer messages as long as changes are rarer than questions.`],
 ['viz', 's11_poll', 'Start with the quiz. Then set “something new” to 1 second and “asks every” to 5 seconds, and say first who sends more.'],
 ['ex', 'The bill for one evening', R`600,000 phones, one question every 90 seconds, about 1 KB per request with its answer.`, [
   R`Asking every 2 s: $300{,}000 \times 1\,\text{KB} = 300$ MB per second, all evening.`,
   R`Pushing: $600{,}000 / 90 \approx 6{,}700$ messages per second on average. That is 45 times fewer.`,
   R`But look closer: all 600,000 messages leave in the <b>same</b> second, and then nothing happens for 89 seconds. The average hides a hammer blow. Unit 2 deals with it.`,
   R`Check: 45 questions per phone in 90 s against 1 message: factor 45 ✓`]],
 ['trap', R`“Real time” as a wish without a number. Write down how old the news may be. A quiz question: under half a second. The table of the league: a minute is fine. If a minute is fine, asking once per minute with a cache in front is cheaper to run than anything in this workbook.`],
 ['ck', { k: 'num', q: R`40,000 phones ask every 4 seconds. Something new appears once per minute. What percentage of the answers brings news? (1 decimal)`, a: 6.7, l: '%', hint: R`How often does one phone ask within one minute?`, sol: R`One phone asks 15 times per minute, and one answer is new: $1/15 = 6.7\%$.`, miss: [[93.3, R`That is the share <b>without</b> news.`]] }],
 ['ck', { k: 'choice', q: R`A map shows 200 trams, and each tram reports its place every second. 1,000 people look at the whole map. Today each app asks every 5 seconds and gets all places in one answer. Somebody wants to push every single report to everybody. What happens to the number of messages?`, o: [
   [R`It falls, because pushing never sends anything twice`, false, R`It also never leaves anything out. Count the reports.`],
   [R`It rises from 200 per second to 200,000 per second`, true, R`Asking: $1000/5 = 200$. Pushing: 200 reports × 1,000 people.`],
   [R`It stays the same, because the same places are shown`, false, R`The old answers put 200 places into one message.`]],
   hint: R`Changes per second × listeners.`, sol: R`Pushing each change is only good when changes are rare. Here you would push one summary every second or two, over the open line.` }]
]},

{ id: 'l2', lv: 1, title: 'A line that stays open', goal: 'Say what an open connection consists of, and why it can be dead without anybody noticing.', b: [
 ['p', R`If the server is to speak first, there must already be a connection from the phone to the server. The phone has to open it, because phones have no public address that a server could call. Mobile networks and home routers hide them. So the phone calls once, and then <b>nobody hangs up</b>.`],
 ['p', R`What is this open line made of? There is no wire that belongs to it. It is a set of <b>notes</b>. The phone notes: “line 7, to the quiz server, next byte number 5,120”. The server notes the same from its side, plus the name of the player. The mobile network and the balancer in between have their own notes, so that they know where to send what arrives. When nobody speaks, <b>nothing</b> travels.`],
 ['viz', 's11_line', 'In the second tab, stop before the push and predict who notices that something is wrong.'],
 ['rule', 'What follows from this', R`<b>A quiet line costs memory, not traffic.</b> Each machine on the way keeps a note.<br>
<b>A line can be dead for hours without a sign.</b> A machine that lost its note does not tell anybody. You find out only by sending something and waiting for an answer.<br>
<b>The line belongs to one server process.</b> If that process stops, the line is gone, and no other server can continue it.`],
 ['p', R`The third point changes how you build. A normal web server forgets you after each answer, so any copy of it can take your next request (Workbook 02). A server with open lines <b>remembers</b>. You cannot simply switch it off, and you cannot send a message to Mia from a server that does not hold her line. Units 2 and 3 are about these two problems.`],
 ['ex', 'Why holding is better than calling again', R`One round trip between phone and server takes 80 ms.`, [
   R`Opening a line: one round trip for TCP, one for TLS, one for the first request. $3 \times 80 = 240$ ms.`,
   R`Sending on a line that is already open: half a round trip, $40$ ms.`,
   R`So news on an open line is about 200 ms fresher than news for which a line must first be opened.`,
   R`Check with asking every 2 s on a line that is reused: on average 1 s of waiting for the next question. The interval costs far more than the opening ✓`]],
 ['trap', R`Trusting the word “connected” on the screen. It only means: nobody has told me otherwise. A phone in a lift shows it, too. Good apps show how old the last sign of life is, and Unit 2 shows how to produce these signs cheaply.`],
 ['ck', { k: 'choice', q: R`Somebody pulls the power plug of a server that holds 50,000 quiet lines. What do the 50,000 phones notice in the next second?`, o: [
   [R`They get an error, because the connection is broken`, false, R`Who should send this error? The server has no power.`],
   [R`Nothing at all, until they send something or a time limit runs out`, true, R`Silence from a dead server looks exactly like silence from a healthy one.`],
   [R`The balancer moves their lines to another server`, false, R`The new server has none of the notes: no byte numbers, no keys, no player.`]],
   hint: R`What travels on a quiet line?`, sol: R`If a program crashes but the machine lives, its operating system says goodbye for it. Without power, nobody does.` }],
 ['ck', { k: 'num', q: R`A round trip takes 120 ms. A line needs three round trips to open: TCP, TLS, and the request with its answer. How many ms pass from the start until the first answer is there?`, a: 360, l: 'ms', hint: R`Three times there and back.`, sol: R`$3 \times 120 = 360$ ms.` }]
]},

{ id: 'l3', lv: 2, title: 'One answer that never ends: server-sent events', goal: 'Read an event stream line by line, and predict what is repeated after a break.', b: [
 ['p', R`Workbook 02 introduced four ways to bring news: polling, long polling, server-sent events (SSE) and WebSocket. SSE is the most modest way to keep a line open, and it is often enough. The phone sends one ordinary request, and the server never finishes the answer. Whenever there is news, it adds a few lines of text.`],
 ['viz', 's11_sse', 'At line 15, stop and say whether event 9 counts.'],
 ['rule', 'The format in five lines', R`<code>data: …</code> the content, one or more lines<br>
<code>id: …</code> the number of this event<br>
<code>event: …</code> a name, if there are several kinds<br>
<code>retry: 4000</code> how many milliseconds to wait before reconnecting<br>
An <b>empty line</b> ends the event. An event without its empty line does not exist.<br><br>
After a break, the browser reconnects by itself and sends the last number it saw: <code>Last-Event-ID: 8</code>.`],
 ['p', R`The browser remembers the <b>number</b>. It does not remember the events. Somebody on the server must translate “the last one was 8” into “then send 9, 10 and 11”. If the server keeps no old events, the header is polite and useless. Unit 3 builds this memory.`],
 ['p', R`<b>Three things that surprise people.</b> First, some proxies collect an answer before they pass it on. Your stream then arrives in one piece after a minute. Test through the real balancer, not on your own machine. Second, with HTTP/1.1 a browser opens at most <b>6 connections to one host</b>, counted over all tabs. The seventh tab with a stream hangs. With HTTP/2 or HTTP/3 all streams share one connection, and the limit is usually around 100. Third, <code>EventSource</code>, the browser’s built-in reader, cannot send your own headers and carries only text.`],
 ['ex', 'What a reconnect repeats', R`A phone has seen event 8. Event 9 was cut off in the middle. Events 10 and 11 were created while the phone was in the tunnel.`, [
   R`The phone reconnects with <code>Last-Event-ID: 8</code>.`,
   R`The server sends 9, 10, 11. Event 9 travels a second time, which is right: the phone never finished it.`,
   R`Now suppose 9 had arrived completely, but the app crashed before it drew it. The browser has counted it. After a restart of the app, nobody asks for 9 again.`,
   R`So “the browser saw it” and “my program used it” are two different marks. If it matters, keep your own number, and move it only after the work is done.`]],
 ['trap', R`Forgetting to be noisy. A balancer closes connections on which nothing has moved for some time; 60 seconds is a common default. A comment line (<code>: still here</code>) every 15 to 20 seconds keeps the stream alive.`],
 ['ck', { k: 'num', q: R`A stream delivers these lines: <code>id: 4</code>, <code>data: a</code>, <code>data: b</code>, (empty), <code>: hello</code>, <code>id: 5</code>, <code>data: c</code>, (empty), <code>data: d</code>. Then the connection breaks. How many events were handed to the program in the page?`, a: 2, l: 'events', hint: R`Count the empty lines that end an event.`, sol: R`Event 4 with two data lines, and event 5. The line “data: d” has no empty line after it. The comment is not an event.`, miss: [[3, R`The last one was never finished.`], [4, R`Two data lines before one empty line are a single event.`]] }],
 ['ck', { k: 'choice', q: R`A company page uses SSE over HTTP/1.1. A user opens it in eight tabs. Tabs 7 and 8 stay empty, and even pictures no longer load. Why?`, o: [
   [R`The server refuses more than six lines per user`, false, R`The server never sees the other requests.`],
   [R`The browser has used its six connections to this host for streams that never end`, true, R`Everything else from this host waits for a free connection. HTTP/2 solves it, or one stream shared by all tabs.`],
   [R`SSE allows six events per second`, false, R`There is no such limit.`]],
   hint: R`Who limits the connections, and when does an SSE answer end?`, sol: R`Normal answers free their connection after milliseconds. An endless answer never does.` }]
]},

{ id: 'l4', lv: 2, title: 'From HTTP to WebSocket: the handshake', goal: 'Follow the opening of a WebSocket, and say what the hash in it proves and what it does not.', b: [
 ['p', R`In the quiz, players also send: answers, chat, “I am typing”. With SSE each of these is a normal HTTP request beside the stream. That works. But if a phone sends several small things per second, the repeated headers cost more than the content, and you would like one line for both directions. This is a <b>WebSocket</b>.`],
 ['viz', 's11_hand', 'First tab: count the round trips until the server can speak. Second tab: why does the browser give up although the answer was “200 OK”?'],
 ['p', R`It begins as HTTP for a practical reason: port 443, the certificates, the balancers and the sign-in already exist. The request asks for a change of language. The answer <b>101</b> agrees. After the empty line behind the headers, both sides speak frames, which you will take apart in the next lesson.`],
 ['p', R`<pre class="code"><code>GET /line HTTP/1.1
Host: quiz.example
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Origin: https://quiz.example

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=</code></pre>`],
 ['rule', 'What the Accept value is', R`$$\text{Accept} = \text{base64}(\text{SHA-1}(\text{key} + \text{fixed text of the standard}))$$
The fixed text is the same everywhere in the world. So the value proves only one thing: <b>the other side has understood that this is a WebSocket</b>. A program that repeats requests, or a cache with an old answer, cannot produce it by accident.<br><br>
It proves nothing about who you are, and it hides nothing. For that you need TLS (<code>wss://</code>) and a sign-in.`],
 ['p', R`Run <code>python3 lab.py wire</code>: the lab opens a real WebSocket on your own machine with 40 lines of code and prints these bytes.`],
 ['ex', 'How long until the first question appears?', R`A phone with a round trip of 90 ms opens the app.`, [
   R`TCP: 1 round trip. TLS 1.3: 1 round trip. Upgrade and 101: 1 round trip.`,
   R`$3 \times 90 = 270$ ms. The server may send the open question directly behind its 101, so it arrives at the same moment.`,
   R`With a request for the state after the opening, it would be one more round trip: 360 ms.`,
   R`So: let the server speak first with “here is the present state”. One round trip saved for every start of the app ✓`]],
 ['trap', R`A proxy in the middle that knows only HTTP/1.1 request and answer. It passes the request on without the Upgrade line, and the server answers 400 or 426. This is a setting, not a bug in your code. Look for “upgrade” or “websocket” in the balancer’s configuration, and for its idle time limit, which counts for the open line as well.`],
 ['ck', { k: 'choice', q: R`What does a correct Sec-WebSocket-Accept value tell the browser?`, o: [
   [R`That the server belongs to the owner of the domain`, false, R`That is the job of the TLS certificate.`],
   [R`That the user is signed in`, false, R`The hash contains nothing about a user.`],
   [R`That the answer comes from something that speaks WebSocket and saw this very request`, true, R`The key is new for each opening, so an old, stored answer does not fit.`],
   [R`That the messages will be encrypted`, false, R`Key and hash are both visible to everybody on an open network.`]],
   hint: R`Which inputs does the hash have?`, sol: R`A random key of this request and a public text. More cannot be in it.` }],
 ['ck', { k: 'num', q: R`Round trip 70 ms. TCP, TLS 1.3 and the upgrade need one round trip each. The server sends the current state together with its 101. After how many ms does the phone have the state?`, a: 210, l: 'ms', hint: R`The state travels with the last answer.`, sol: R`$3 \times 70 = 210$ ms.`, miss: [[280, R`An extra question for the state is not needed.`]] }]
]},

{ id: 'l5', lv: 2, title: 'Frames, byte by byte', goal: 'Decode the head of a WebSocket frame, and say how much it adds to a message.', b: [
 ['p', R`TCP delivers a stream of bytes without borders (Workbook 02). Somebody must say where one message ends. In a WebSocket, each message is packed into a <b>frame</b>: a few bytes in front that say what comes and how long it is.`],
 ['rule', 'The head of a frame', R`<b>Byte 1:</b> one bit “this is the last piece”, three spare bits, and four bits for the kind: 1 text, 2 binary, 8 goodbye, 9 ping, 10 pong. A complete text message begins with <code>81</code>.<br>
<b>Byte 2:</b> one bit “masked”, and seven bits for the length.<br>
• 0 to 125: this is the length.<br>
• 126: the real length stands in the next <b>2</b> bytes.<br>
• 127: it stands in the next <b>8</b> bytes.<br>
<b>Then 4 bytes of mask</b>, only from the phone to the server.`],
 ['viz', 's11_frame', 'Find the two lengths at which the head grows. How large is it at most?'],
 ['ex', 'The message “ok”, in both directions', R`The letters “ok” are the bytes <code>6f 6b</code>.`, [
   R`From the server: <code>81 02 6f 6b</code>. Last piece and text, length 2, then the letters.`,
   R`From the phone the mask bit is set: $128 + 2 = 130$, written <code>82</code>. Then four random bytes, say <code>37 fa 21 3d</code>.`,
   R`Each letter is combined with a mask byte by XOR (equal bits give 0, different bits give 1): <code>6f</code> with <code>37</code> gives <code>58</code>, <code>6b</code> with <code>fa</code> gives <code>91</code>.`,
   R`On the wire: <code>81 82 37 fa 21 3d 58 91</code>. The server applies the same XOR again and gets the letters back ✓`]],
 ['p', R`<b>Why does the phone mask, when the mask travels along in the open?</b> It is not a secret. Around 2010, researchers showed that a hostile script could send bytes over such a line that <i>looked</i> like an HTTP request. Some badly built caches in the middle believed it, and stored a forged page for everybody behind them. With a random mask, a script can no longer choose which bytes appear on the wire. The browser chooses the mask, not the script.`],
 ['p', R`A long message may be cut into several frames. Between the pieces, control frames (ping, pong, goodbye) may slip in, but no other message. So a 50 MB file sent as one message blocks everything else on this line. Send large things over HTTP, or cut them yourself into messages with a number.`],
 ['trap', R`Reading once from the socket and treating the result as one message. A read can return half a frame, or three and a half. The test on your own machine never shows it. Collect bytes in a buffer, and take a message out only when it is complete.`],
 ['ck', { k: 'num', q: R`A phone sends a text of 300 bytes as one frame. How many bytes travel in total, head included?`, a: 308, l: 'bytes', hint: R`300 does not fit into seven bits. And who sends?`, sol: R`2 bytes, plus 2 for the real length, plus 4 for the mask: 8. Total 308.`, miss: [[304, R`You forgot the mask: the phone sends.`], [306, R`A length above 125 needs two more bytes.`]] }],
 ['ck', { k: 'num', q: R`A frame from the server begins with the bytes <code>82 7e 01 00</code> (hexadecimal; <code>7e</code> is 126). How long is the content, in bytes?`, a: 256, l: 'bytes', hint: R`126 means: read the next two bytes as one number.`, sol: R`<code>01 00</code> is $1 \times 256 + 0 = 256$. The first byte <code>82</code> says: complete, binary.`, miss: [[126, R`126 is not a length here. It says where the length stands.`], [100, R`The bytes are hexadecimal: 0x0100 = 256.`]] }]
]},

{ id: 'l6', lv: 2, title: 'Which answer belongs to which question?', goal: 'Design the small envelope that every message on an open line needs.', b: [
 ['p', R`HTTP gave you a simple gift: the answer comes back on the request it belongs to. On a WebSocket there are only messages, in two directions, at any time. The phone asks “what is our score?”, and the next thing that arrives is “question 8 is open”. Workbook 02 promised that you must now build yourself what HTTP did for you. This lesson builds the most important part.`],
 ['viz', 's11_pending', 'Before step 4: two questions are open, and one answer arrives. How does the program know which one?'],
 ['rule', 'An envelope with three kinds', R`<b>ask</b>: number, name of the operation, content. The sender keeps a note and a time limit.<br>
<b>reply</b>: the same number, and either a result or an error.<br>
<b>event</b>: something happened. It carries no number of a question, but the name of its stream and its place in it (Unit 3).<br><br>
The number is chosen by the side that asks, and is unique among its open questions. Replies may come in any order.`],
 ['p', R`<pre class="code"><code>{"t":"ask",   "n":17, "op":"score", "team":"owls"}
{"t":"reply", "n":17, "ok":{"points":31}}
{"t":"reply", "n":18, "error":"not_a_member"}
{"t":"event", "stream":"quiz/42", "pos":8, "kind":"open"}</code></pre>`],
 ['p', R`<b>And when the line breaks while a question is open?</b> The phone does not know whether its “my answer is B” arrived. This is the old problem of the silent partner (Workbook 02), and it has the old cure. Give each action that <b>changes</b> something a second name, an <b>operation ID</b>, which the phone creates once and keeps over the break. After reconnecting, it sends the action again with the same ID, and the server recognises it. The small number <code>n</code> cannot do this job: it starts again at 1 on every new line.`],
 ['ex', 'How many notes are open at once?', R`A busy screen asks 12 questions per second. An answer takes 250 ms on average. The time limit is 5 s.`, [
   R`Little’s law (Workbook 01): open at once = rate × duration.`,
   R`Normally $12 \times 0.25 = 3$ notes.`,
   R`If the server stops answering: $12 \times 5 = 60$ notes, then the time limits begin to clear them.`,
   R`Without a time limit the list grows by 12 per second for ever. After ten minutes: 7,200 notes and as many frozen spinners ✓`]],
 ['trap', R`A server that handles the messages of one line in parallel. “Set name to Mia”, “set name to Mia B.” may then finish in the wrong order. Replies in any order are fine. <b>Changes</b> to the same thing must be handled one after the other, or carry a version.`],
 ['ck', { k: 'choice', q: R`After a break the phone sends its quiz answer again. How should the server recognise that it already has it?`, o: [
   [R`By the number n of the question on the old line`, false, R`The numbers start again on each line. n = 17 can be something else today.`],
   [R`By an ID for this action that the phone created once and sends with each try`, true, R`It lives longer than the line.`],
   [R`By comparing the text: the same answer is the same action`, false, R`For a quiz answer this might even work. For “send 5 points to Tom”, two equal wishes can both be meant.`],
   [R`TCP removes repeated messages`, false, R`Only within one connection. This is a new one.`]],
   hint: R`What survives the end of the line?`, sol: R`One number for the conversation, one ID for the action.` }],
 ['ck', { k: 'num', q: R`A screen sends 40 questions per second, and answers take 150 ms. How many notes are open on average?`, a: 6, l: 'notes', hint: R`Rate × duration.`, sol: R`$40 \times 0.15 = 6$.` }]
]},

{ id: 'l7', lv: 3, title: 'Limits, goodbyes and versions', goal: 'List what else HTTP did for you, and replace each part with a rule.', b: [
 ['p', R`After three months the quiz server falls over. One player has found out that he can send a “chat message” of 80 MB. The server collects it in memory, politely, together with 200 others. With HTTP, the web server in front would have refused it. On an open line, nothing stands in front of you.`],
 ['p', R`<table class="t"><thead><tr><th>HTTP gave you</th><th>Now you decide</th></tr></thead><tbody>
<tr><td>a maximum size, set in the web server</td><td>a maximum per message, checked on the <b>length in the head</b>, before collecting</td></tr>
<tr><td>limits per second in the gateway</td><td>a limit per line, per account, and for expensive operations</td></tr>
<tr><td>status codes</td><td>an error in the reply, and a code when the line is closed</td></tr>
<tr><td>a line in the log for each request</td><td>your own log and trace number in each message</td></tr>
<tr><td>a fair choice of server for each request</td><td>one choice for hours (Unit 2)</td></tr>
<tr><td>a version in the address</td><td>an agreement at the handshake: <code>Sec-WebSocket-Protocol: quiz.v3</code></td></tr>
<tr><td>an answer from a cache</td><td>nothing. Load large, common things over HTTP</td></tr></tbody></table>`],
 ['rule', 'Say goodbye with a reason', R`A line is closed with a code. The code should tell the app <b>what to do next</b>: come back after a pause, change something first, or stay away. The codes from 4000 to 4999 are free for your own reasons.<br><br>
Code <b>1006</b> is special. Nobody sends it. The browser reports it when the line ended without a goodbye.`],
 ['viz', 's11_close', 'Sort by what the app should do. The most expensive mistake is a loop of reconnecting that can never succeed.'],
 ['ex', 'What a missing limit can cost', R`One server holds 100,000 lines. Messages are collected until they are complete.`, [
   R`Allowed size 1 MB: in the worst case $100{,}000 \times 1\,\text{MB} = 100$ GB of half-finished messages.`,
   R`Allowed size 16 KB: $1.6$ GB. That is a number you can plan for.`,
   R`Nothing useful in the quiz is larger than 2 KB. So take 16 KB, and close with code 1009 above it.`,
   R`Check the other half: many tiny messages. 100,000 lines × 50 messages per second = 5 million per second. So a second limit is needed: messages per second and line ✓`]],
 ['p', R`<b>Compression</b> looks free and is not. The usual extension (<code>permessage-deflate</code>) can keep a memory of earlier messages for each line, so that repeated words cost nearly nothing. With zlib’s default settings this memory is about 256 KB for sending and 40 KB for receiving. For 100,000 lines that is 30 GB. Smaller windows, or “no memory between messages”, are the usual compromise. The next unit shows a second reason against it.`],
 ['p', R`<b>Old apps stay for years.</b> On the web you deploy and everybody has the new page tomorrow. A phone app from last spring still knocks at your door. Agree on the version when opening. Ignore unknown fields and unknown kinds of events in place of crashing. And keep one message that every version understands: “please update”.`],
 ['trap', R`Answering a flood by closing the line without a pause rule. The app reconnects at once, floods again, is closed again. Each round costs you a TLS handshake. Close with a code that means “stay away for a while”, and let the server remember the account for that time.`],
 ['ck', { k: 'choice', q: R`Your statistics show that 30% of all lines end with code 1006. What does this tell you?`, o: [
   [R`The server sends the wrong code in 30% of the cases`, false, R`1006 is never sent by anybody.`],
   [R`These lines ended without a goodbye: networks, sleeping phones, time limits in the middle, or crashed servers`, true, R`To tell them apart, look at the length of silence before the end. A peak at 60 s is a time limit.`],
   [R`30% of the users were not allowed in`, false, R`You would see your own code from 4000 on for that.`]],
   hint: R`Who writes 1006?`, sol: R`It is the browser’s way to say: I do not know why.` }],
 ['ck', { k: 'num', q: R`Each line may keep one half-finished message of at most 32 KB. How many GB does this need in the worst case for 250,000 lines? (1 GB = 1,000,000 KB)`, a: 8, l: 'GB', hint: R`Multiply, then change the unit.`, sol: R`$250{,}000 \times 32\,\text{KB} = 8{,}000{,}000$ KB $= 8$ GB.` }]
]},

{ id: 'l8', lv: 3, title: 'Signed in for eight hours', goal: 'Place the checks of identity and permission on a line that outlives its token.', b: [
 ['p', R`With HTTP, every request brings its proof of identity, and every request is checked. On an open line the proof is shown once, at the beginning. Then the line lives for hours. In this time the token expires, the password is changed, and somebody is thrown out of the team. Your line has seen the old “yes” and lives with it.`],
 ['viz', 's11_auth', 'Three scenes. In each one, find the moment at which a check is missing or too old.'],
 ['rule', 'Check at four moments', R`<b>1. Opening:</b> who is this? Is the page that opened the line one of ours (Origin)?<br>
<b>2. Subscribing:</b> may this person hear this stream? Ask for each one.<br>
<b>3. Acting:</b> may this person do this, <b>now</b>? Never trust the answer from the opening.<br>
<b>4. Change:</b> when a right is taken away, tell the servers that hold lines. And as a safety net, check each subscription again every few minutes.`],
 ['p', R`<b>How does the proof get in?</b> A script in a browser cannot add its own headers when it opens a WebSocket or an <code>EventSource</code>. Three ways remain. The <b>cookie</b> travels by itself, also when a foreign page opens the line. Modern cookies with <code>SameSite</code> stay at home in that case, but you still check the Origin, because other pages under your own domain count as “same site”. A <b>ticket</b> in the address is short-lived and used once. Or the <b>first message</b> carries the token, and the server closes the line if nothing valid comes within a few seconds. Native apps can simply set the header.`],
 ['ex', 'How long does a removed person listen?', R`Tom is removed from a team. The server checks each subscription again every 10 minutes. The announcement of changes works in 98% of the cases.`, [
   R`With the announcement: under a second.`,
   R`Without it, he is found at the next round. The removal falls at a random moment, so it takes <b>5 minutes on average</b>, 10 at most.`,
   R`On average over all removals: $0.02 \times 5\,\text{min} = 6$ s. But for one in fifty it is minutes, and this one will complain.`,
   R`The cost of the rounds: 600,000 lines with 3 subscriptions each, every 600 s: 3,000 checks per second. Bundled per account and answered from a cache, this is cheap ✓`]],
 ['p', R`<b>And the token that expires?</b> Do not close the line at the exact minute. All lines opened at eight would close at nine, all together. The app sends a fresh token over the open line some minutes before the end, at a random moment. If none comes, the server closes with a code that means “get a new token first”.`],
 ['trap', R`Checking the permission when a message is <b>stored</b>, and forgetting the check when it is <b>delivered</b>. The team removes Tom at 21:10. The chat message of 21:11 is stored correctly, for members only. The gateway still has Tom in its list and hands it to him.`],
 ['ck', { k: 'choice', q: R`A bank page uses a cookie for sign-in and opens a WebSocket. The server checks the cookie and nothing else. The cookie has SameSite=None, because a partner site embeds the page. What is missing?`, o: [
   [R`The mask of the frames, so that nobody can read them`, false, R`The mask is not a secret. TLS hides the content.`],
   [R`The Origin: any page can open a line with the visitor’s cookie and read along`, true, R`The name of this attack is cross-site WebSocket hijacking.`],
   [R`A CORS header in the 101 answer`, false, R`The browser does not apply CORS to WebSockets. The server itself must compare the Origin.`]],
   hint: R`Who may start a WebSocket, and what does the browser add by itself?`, sol: R`Compare the Origin with a fixed list before you say 101.` }],
 ['ck', { k: 'num', q: R`Rights are checked again every 6 minutes for each line, at moments that are spread evenly. There is no announcement of changes. How many minutes does a removed person still listen on average?`, a: 3, l: 'minutes', hint: R`The removal happens at a random moment between two checks.`, sol: R`Half of the interval: 3 minutes. At most 6.`, miss: [[6, R`That is the longest time.`]] }]
]},

{ id: 'l9', lv: 4, title: 'One lost packet holds up everybody', goal: 'Compute how long one loss blocks a live line, and say which newer road avoids it.', b: [
 ['p', R`In the final round, the app shows where each team’s finger is on a map, 20 updates per second. In the pub with the bad Wi-Fi, the picture freezes every few seconds and then jumps. Only 1% of the packets are lost. Why does everything stop?`],
 ['p', R`TCP promises bytes <b>in order</b>. If packet 4 is lost, packets 5, 6 and 7 may already be in the phone. The operating system keeps them back until 4 has been sent again. This is called <b>head-of-line blocking</b>: the first in the line holds up all others. For a text it is exactly right. For positions it is absurd: by the time position 4 arrives, nobody wants it.`],
 ['viz', 's11_hol', 'Watch the purple messages on “one line”. Then change the road. With which message rate does one loss hold up the most messages?'],
 ['rule', 'The delay after one loss (a simple model)', R`The sender notices a gap after three later packets have been confirmed. Then the repeat needs a round trip:
$$\text{delay} \approx \frac{3}{\text{messages per second}} + \text{round trip}$$
All messages sent in this time wait as well. The model has one message per packet, and leaves out the newer tricks of TCP and the case that the repeat is lost, too.`],
 ['ex', 'Why 1% becomes 5%', R`20 messages per second, round trip 100 ms, 1% loss.`, [
   R`Delay: $3 / 20 + 0.1 = 0.25$ s.`,
   R`One message leaves every 50 ms. The next 4 are held back. The fifth arrives together with the repeat. So 5 messages are late, the lost one included.`,
   R`A message is on time only if neither it nor one of the 4 before it was lost: $0.99^5 \approx 0.95$.`,
   R`So about 5% of the messages are late, up to a quarter of a second. At 20 messages per second that is a visible stutter roughly every 5 seconds ✓`]],
 ['p', R`<b>The newer roads.</b> HTTP/2 puts many streams on one TCP connection. They no longer wait for each other in the program, but one lost packet still stops all of them (Workbook 02). HTTP/3 runs over QUIC, which repeats losses <b>per stream</b>. A loss in one stream does not stop another.`],
 ['p', R`<table class="t"><thead><tr><th>Road</th><th>Runs over</th><th>A loss stops</th><th>State in 2026</th></tr></thead><tbody>
<tr><td>WebSocket (RFC 6455)</td><td>its own TCP connection</td><td>this line</td><td>everywhere</td></tr>
<tr><td>WebSocket in HTTP/2 (RFC 8441)</td><td>one stream of a shared TCP connection</td><td>everything on the connection</td><td>in several browsers, must be switched on in servers</td></tr>
<tr><td>WebSocket in HTTP/3 (RFC 9220)</td><td>one QUIC stream</td><td>this stream</td><td>standard exists, still rare</td></tr>
<tr><td>WebTransport</td><td>HTTP/3 with many streams and datagrams</td><td>one stream, or nothing</td><td>in all large browsers since March 2026, server libraries differ</td></tr></tbody></table>`],
 ['p', R`A <b>datagram</b> is a message that is sent once and never repeated. Lost is lost. For positions, voice and “I am typing”, that is what you want: the next one is better than the last one. For chat you want order <b>within</b> a room, and none between rooms: one stream per room.`],
 ['trap', R`Moving to datagrams with messages that say “plus two to the left”. If one is lost, everything after it is wrong. On a road that may lose, each message must carry the <b>whole</b> state: “the finger is at (212, 80), number 5,871”. The receiver ignores numbers smaller than the newest one.`],
 ['ck', { k: 'num', q: R`A line carries 25 messages per second, one per packet. The round trip is 80 ms. By the model above, how many ms late is a message whose packet is lost once?`, a: 200, l: 'ms', hint: R`Three later packets, then one round trip.`, sol: R`$3/25 = 120$ ms, plus 80 ms $= 200$ ms.`, miss: [[80, R`The sender must first notice the gap.`]] }],
 ['ck', { k: 'choice', q: R`A chat app has 30 rooms on one WebSocket over TCP. Somebody moves it to one QUIC stream for everything, and finds no improvement with packet loss. Why?`, o: [
   [R`QUIC also delivers in order within a stream, and there is only one stream`, true, R`The gain comes from <b>several</b> streams: one per room.`],
   [R`QUIC does not repeat lost packets`, false, R`Streams are reliable. Only datagrams are not.`],
   [R`Chat messages are too small for QUIC`, false, R`Size does not matter here.`]],
   hint: R`Where does the waiting happen?`, sol: R`Order is the reason for waiting. Ask for order only where you need it.` }]
]},

{ id: 'l10', lv: 3, title: 'Which line for which job?', goal: 'Choose a road from the numbers, and defend the boring choice.', b: [
 ['p', R`You know the parts now. The choice depends on five questions. How old may the news be? How often does something change <b>for this listener</b>? Who speaks, one side or both? Is a late message still worth something? And who will take care of the open lines at night?`],
 ['viz', 's11_which', 'Try three cases: the league table of the quiz, the live question, the finger on the map.'],
 ['p', R`<table class="t"><thead><tr><th></th><th>Good at</th><th>You pay with</th></tr></thead><tbody>
<tr><td>Polling</td><td>simple, stateless, works with caches</td><td>questions without news, age up to one interval</td></tr>
<tr><td>Long polling</td><td>works through every old proxy</td><td>one open request per phone, and a new request after each piece of news</td></tr>
<tr><td>SSE</td><td>server to phone, resuming built in</td><td>one direction, text, an open line</td></tr>
<tr><td>WebSocket</td><td>both directions, small heads</td><td>everything in lessons 6 to 8 is your work</td></tr>
<tr><td>WebTransport</td><td>no blocking, may drop old things</td><td>HTTP/3 on the server, a second road for closed networks</td></tr></tbody></table>`],
 ['ex', 'The bed board of Workbook 01, kept promise', R`In the last chapter of Workbook 01, 1.2 million screens in 100 countries asked for the state of all hospital beds every 5 seconds: 240,000 questions per second. In the whole world there were 700 changes per second. The promise was that pushing removes most of the load. Is that true?`, [
   R`One country: 12,000 screens and 7 changes per second. Push every change to every screen: $7 \times 12{,}000 = 84{,}000$ messages per second. Asking was only 2,400!`,
   R`So pushing <b>everything to everybody</b> would be 35 times worse. A screen would get 7 messages per second in place of one answer every 5 seconds.`,
   R`But nobody looks at a whole country. A screen shows one region, say 1 of 70. Then it gets $7/70 = 0.1$ changes per second, one every 10 seconds.`,
   R`Per country $12{,}000 \times 0.1 = 1{,}200$ messages per second: half as many, each with news, and at most a moment old.`,
   R`And the real gain: the database is no longer asked at all. Each change is read <b>once</b>, and copied in memory. The 2,400 reads per second become 7 ✓`]],
 ['rule', 'Before you push', R`Compare two numbers for <b>one</b> listener: how often would it ask, and how often does something change <b>that it shows</b>?<br><br>
If changes are more frequent, first make them rarer: subscribe only to what is on the screen, or combine the changes of one second into one message.`],
 ['trap', R`Taking a WebSocket because “we may need the other direction later”. Taps are rare, and a normal POST beside an SSE stream does the job, with all the protection of your existing gateway. The other mistake is as common: 15 different little pollers in one app, each with its own interval. One open line for all of them would be simpler than the zoo.`],
 ['ck', { k: 'choice', q: R`A build server shows the log of a running program: 5 to 50 lines per second, read by one or two people. They can press “cancel”. What fits best?`, o: [
   [R`WebSocket, because the user can press a button`, false, R`One press in ten minutes is a normal request.`],
   [R`SSE for the lines, a POST for “cancel”`, true, R`One direction carries the stream. If the line breaks, “the last line I saw was 812” continues it.`],
   [R`Polling every 100 ms`, false, R`Ten requests per second for one reader, and still jerky.`],
   [R`WebTransport datagrams, because of the high rate`, false, R`A log with missing lines is worse than a slow log.`]],
   hint: R`Which direction carries the traffic? May a line be lost?`, sol: R`Mostly one direction, order needed, nothing may be lost.` }],
 ['ck', { k: 'num', q: R`8,000 screens each show one of 40 factories. All factories together have 120 changes per second, spread evenly. How many messages per second does the server push if each screen gets only its own factory?`, a: 24000, l: 'messages/s', hint: R`Changes per second for one screen first.`, sol: R`$120 / 40 = 3$ per second and screen. $8{,}000 \times 3 = 24{,}000$.`, miss: [[960000, R`That is every change to every screen.`]] }]
]}
],
practice: [
 [1, R`An app for a bus company has 90,000 open phones. Each asks every 15 seconds whether the bus is late. The state of one line changes about every 5 minutes. Compute: requests per second, the share of answers with news, and messages per second if changes are pushed.`, R`One phone asks 20 times in 5 minutes.`, R`Requests: $90{,}000 / 15 = 6{,}000$ per second.<br>Share with news: $15 / 300 = 5\%$.<br>Pushing: $90{,}000 / 300 = 300$ messages per second, 20 times fewer.<br>A good answer adds: 6,000 small requests per second, mostly answered by a cache with one entry per bus line, are no problem at all. The reason to push would be freshness (7.5 s average age), not load.`],
 [1, R`Explain to a friend why a server cannot simply “call” a phone when there is news, and what the phone does about it.`, R`Who has an address that others can reach?`, R`A phone in a mobile or home network has no public address of its own. The network translates between inside and outside, and it only lets answers in for conversations that were started from inside. So the phone starts the conversation and leaves it open. The network keeps a note about this connection, and through this note the server can speak at any time. The note is thrown away after some silence, so somebody must speak now and then.<br>The other road for a sleeping phone is the push service of Apple or Google: they keep one line per phone for all apps together (Unit 2).`],
 [2, R`Write down the exact bytes (hexadecimal) of the frame with which a server sends the text “hi”. Then say how many bytes the same text needs from a phone.`, R`h is 68, i is 69. A complete text frame begins with 81.`, R`<code>81 02 68 69</code>: complete text, length 2, two letters. 4 bytes.<br>From a phone: the second byte has the mask bit, <code>82</code>, then 4 bytes of mask, then 2 masked bytes: $2 + 4 + 2 = 8$ bytes.<br>A weak answer forgets the mask, or thinks that the mask makes the message secret.`],
 [2, R`An SSE stream works on your laptop. In production, users see nothing for 40 seconds, and then 20 events at once. Name the most likely cause, a second one, and how you would find out.`, R`What stands between the server and the user in production, and not on the laptop?`, R`A proxy or balancer collects the answer before passing it on. Second: compression in the web server, which waits until its buffer is full.<br>Find out: open the stream directly on the server, then through each station (<code>curl -N</code> prints without buffering). The station at which the events begin to come in blocks is guilty. Cure: switch off buffering for this path, flush after each event, and send the right content type (<code>text/event-stream</code>).<br>What a weak answer misses: this must be part of the automatic test after each deploy, because the setting is outside of your code.`],
 [2, R`<b>Find the bug.</b> A client keeps <code>lastAsked</code>, sends a question, and treats the next message with <code>t = "reply"</code> as its answer. It works for months. Then a second developer adds a background question every 30 seconds. What do users see, and how often?`, R`When are two questions open at the same time?`, R`If both questions are open at once, the first reply is given to whoever asked last. The user sees, for example, the member list in the place of the score, or an error in reading the data.<br>How often: if an answer takes 0.2 s and the user asks once every 10 s, then one of the two is open in the moment of the other in about $2 \times 0.2 / 10 = 4\%$ of the background questions. With one background question every 30 s, that is once in 12 minutes and user. Rare enough to pass every test.<br>Cure: a number in each question, a table of open questions, a time limit.`],
 [3, R`Your quiz server closes the line at the moment the token expires, one hour after sign-in. Every Thursday at 21:00 there is a peak of 400,000 reconnects. Explain it, and give two changes that remove it.`, R`When did all these people sign in?`, R`The quiz begins at 20:00, so most people sign in within the same few minutes, and their tokens expire together one hour later.<br><b>Change 1:</b> the app renews the token over the open line, at a random moment between 50% and 90% of its life. No line needs to close.<br><b>Change 2:</b> the server does not close at the exact end, but with a random delay of some minutes, and with a code that says “get a token first”. The new token has a life that is varied by ±10%.<br>A strong answer adds: the sign-in service would also be hit by 400,000 requests, and it is often the weaker part.`],
 [3, R`You must defend against a client that opens a line and then sends one byte every 20 seconds, for ever, with 50,000 such lines from many addresses. Which limits help, and which do not?`, R`At which stage is each byte: TLS, handshake, or frames?`, R`A limit on messages per second does not help: he sends almost nothing. A maximum message size does not help either.<br>What helps: a time limit for the <b>handshake</b> (complete within 5 to 10 s), a time limit for a <b>started message</b> (complete within some seconds after its first byte), a limit on lines per account and per address, and a rule that a line which has not signed in after 5 s is closed. Together they force the attacker to use real accounts and finish what he starts.<br>And count: 50,000 idle lines at 20 KB are 1 GB. Annoying, not deadly, if you have limits per server and an alarm on “open but not signed in”.`],
 [3, R`Choose a road for each, with one sentence: (a) the balance after a payment, seen once; (b) a shared drawing board with four pens; (c) the departure board at a station, 60 identical screens; (d) a two-player game with 30 positions per second on mobile phones.`, R`Direction, frequency, number of equal readers, value of a late message.`, R`(a) Long polling or a few quick polls: one piece of news, then it is over. An open line for hours has no use.<br>(b) WebSocket: both directions, many small messages, nothing may be lost, order per board.<br>(c) Polling every 5 to 10 s with an ETag, or one SSE stream per screen. 60 screens are no load, choose what is simplest to repair at night.<br>(d) WebTransport datagrams with complete positions and a number, plus a stream for things that must arrive (score, end of the game). A WebSocket as the way back.<br>A weak answer names one technology for all four.`],
 [4, R`A trading screen gets 50 price messages per second over one WebSocket. The round trip is 200 ms, the loss 0.5%. By the model of lesson 9, compute the delay after a loss, the number of messages that are late per loss, and the share of late messages. Then propose a design in which a late price is never shown as new.`, R`Delay = 3/r + round trip. The messages sent in this time wait.`, R`Delay: $3/50 + 0.2 = 0.26$ s. A message leaves every 20 ms, so the next 12 are held back, and the 13th arrives together with the repeat. With the lost one, 13 are late per loss. Share: $1 - 0.995^{13} = 6.3\%$.<br>Design: each message carries the instrument, the complete price, a sequence number and the time at the source. The screen shows the newest number per instrument and marks a price as old if its time is more than, say, one second behind. On a road with streams or datagrams, a loss affects one instrument only.<br>What a weak answer misses: these messages all arrive in the same instant. If the screen draws each of them, it flickers. Draw only the newest one per instrument in each frame of the picture.`],
 [4, R`Someone claims: “If we build our own acknowledgement for every message on the WebSocket, delivery is guaranteed.” Judge the sentence precisely. What does TCP already confirm, what does your acknowledgement add, and what stays impossible?`, R`Three places where a message can be: the operating system of the phone, the program, the screen in front of the person.`, R`TCP confirms that the bytes reached the <b>operating system</b> of the other side. The program may have crashed before it read them, and the sender’s program does not even see these confirmations.<br>Your acknowledgement says: the <b>program</b> has processed the message (if you send it after the work, not before). With it the server can repeat what is missing, also over a new line. Then every message is processed at least once, <b>if the phone comes back</b> and the server still has the message.<br>Impossible: a guarantee for a phone that never returns, and “exactly once” by confirmations alone. The last confirmation can be lost, so the server repeats, and the phone must recognise repeats by their number (Workbook 02, Workbook 06: two generals).<br>And one more border: processed by the program is not seen by the person. “Read” is a different message, sent when the text was on the screen.`]
]});
}
