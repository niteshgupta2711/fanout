{
COURSE.push({ id: 'c2', num: '2', title: 'A million open lines', blurb: 'Open lines are cheap while nobody speaks and nothing breaks. This unit is about the other moments: silent deaths, sleeping phones, one message for everybody, a slow reader, a deploy, and the minute in which all come back at once.', lessons: [

{ id: 'l1', lv: 1, title: 'A silent line still needs a chair', goal: 'Say what one open, silent line costs, and why one program can hold very many of them.', b: [
 ['p', R`Quiz Night now pushes. Between two questions nobody speaks for 89 seconds, and the processors do nothing. Still, the machine is not empty: 600,000 phones have a line to it. What do they cost while they are silent?`],
 ['an', R`A waiting room. The people in it say nothing and want nothing at the moment. But each needs a chair, and somebody must know their name when the door opens. The number of chairs limits you long before the work does.`],
 ['p', R`The chair is <b>memory</b>. The operating system keeps the state of the connection and small buffers. The encryption keeps its keys and buffers. Your program keeps the player, the team, the list of streams, and the numbers from Unit 1. Together this is often 10 to 50 KB per line. In this unit we count with 30 KB.`],
 ['rule', 'Memory for silent lines', R`$$\text{memory} = \text{lines} \times \text{memory per line}$$
600,000 lines × 30 KB = 18 GB. Measure the memory per line yourself: open 10,000 test lines, look at the memory of the machine before and after, and divide.`],
 ['p', R`There is a second question: who waits at each line? The simple way is one <b>thread</b> per line (a thread is one worker inside a program that can do one thing at a time). 600,000 workers who sit and wait are far too many: each needs its own memory, and switching between them costs time. So a server for open lines asks the operating system a different question: “tell me when <b>any</b> of these 600,000 lines has something”. A few threads then do all the work. This is called an <b>event loop</b>. In some languages it is hidden behind very light threads, which cost a few KB each.`],
 ['viz', 's11_fit', 'Leave the messages at 2 per minute. Raise the lines until something is used up. Then try 60 messages per minute.'],
 ['ex', 'One server for the whole quiz?', R`600,000 lines, 30 KB each, one ping per line every 30 seconds, 128 GB of memory in the machine.`, [
   R`Memory: 18 GB of 128. Plenty of room.`,
   R`Pings: $600{,}000 / 30 = 20{,}000$ per second, and as many answers. With about 5 µs each, this is $40{,}000 \times 5\,\mu\text{s} = 0.2$ s of processor time per second: a fifth of one core.`,
   R`So one machine can <b>hold</b> them all. Sending a question to all of them is another matter (lesson 5).`,
   R`And if this one machine stops, 600,000 phones are gone at once. “Fits” is not the same as “wise” ✓`]],
 ['trap', R`Doing something slow inside the event loop, such as a database query that blocks, or a large computation. The loop serves all lines one after the other. If one step takes 200 ms, every player on this server waits 200 ms.`],
 ['ck', { k: 'num', q: R`A server holds 250,000 lines at 24 KB each. How many GB of memory is that? (1 GB = 1,000,000 KB)`, a: 6, l: 'GB', hint: R`Lines × memory per line.`, sol: R`$250{,}000 \times 24 = 6{,}000{,}000$ KB $= 6$ GB.` }],
 ['ck', { k: 'choice', q: R`Why does a server with 100,000 quiet lines not need 100,000 threads?`, o: [
   [R`Because quiet lines are closed after a second and opened again when needed`, false, R`Then the server could not speak first.`],
   [R`Because a few threads can ask the system which of the lines has something to do right now`, true, R`Waiting is given to the operating system, which does it in one list.`],
   [R`Because each processor core can run 100,000 threads at the same moment`, false, R`A core runs one or two at a time.`]],
   hint: R`What does each thread do during the silence?`, sol: R`Nobody is needed for waiting. Workers are needed only for work.` }]
]},

{ id: 'l2', lv: 2, title: 'How many fit on one machine?', goal: 'Find the first limit of a connection server, and avoid the famous wrong one.', b: [
 ['p', R`Somebody in the team says: “A server can hold at most 65,000 connections, because there are only 65,535 ports.” You will hear this sentence for the rest of your life. It is wrong, but there is a true problem behind it, and it bites at a different place.`],
 ['rule', 'What names a connection', R`Four values together: <b>address and port of the caller, address and port of the server</b>. The server uses <b>one</b> port, 443, for all lines. Two phones have different addresses, so their lines are different.<br><br>
The limit counts only for one pair of machines: <b>one caller address</b> can open at most some 64,000 lines to <b>one server address and port</b>. On Linux, the usual setting allows 28,232 (ports 32768 to 60999).`],
 ['p', R`For phones this never matters. But look at the balancer. Towards the server, the balancer is the caller, and it often has <b>one</b> address. With the usual setting it can open only 28,232 lines to one server, although the server could hold a million. The error reads “cannot assign requested address”, and it appears on the balancer. The cures: more addresses for the balancer, several ports on the server, a wider range of ports, or a balancer that passes packets on without opening its own connection (Workbook 02).`],
 ['p', R`<table class="t"><thead><tr><th>Limit</th><th>What kind</th><th>What to do</th></tr></thead><tbody>
<tr><td>open files</td><td>a setting. Each line counts as an open file. The default per process is often only 1,024.</td><td>raise it, and test that it is really raised in production</td></tr>
<tr><td>ports between two machines</td><td>one pair of addresses</td><td>more addresses</td></tr>
<tr><td>table of connections in the firewall</td><td>a setting, easy to forget</td><td>raise it, or do not track these lines</td></tr>
<tr><td>memory</td><td>real</td><td>smaller buffers, less state per line</td></tr>
<tr><td>processor when sending to all</td><td>real</td><td>lesson 5</td></tr>
<tr><td>the crowd after a failure</td><td>real, and usually the smallest</td><td>fewer lines per machine, lessons 7 to 9</td></tr></tbody></table>`],
 ['ex', 'The number you should choose', R`One machine can hold 1,000,000 lines. The whole system can open 5,000 lines per second. The quiz has 600,000 phones.`, [
   R`One machine with all: after a crash, $600{,}000 / 5{,}000 = 120$ s until the last player is back. A whole question is lost.`,
   R`12 machines with 50,000 each: a crash hits 50,000 players, and they are back after 10 s at best.`,
   R`The other 11 machines take $50{,}000 / 11 \approx 4{,}545$ more lines each, 9% more. They have room for that.`,
   R`So the memory allows a million, and the bad day allows 50,000. The bad day wins ✓`]],
 ['p', R`How far can one machine go? In 2015 the makers of the Phoenix framework showed about 2 million WebSocket lines on one machine with 40 cores and 128 GB of memory. All of them only listened to one room. To produce this load they needed many test machines, because each of those could open only some 64,000 lines: the port limit, at its true place.`],
 ['trap', R`Testing with 1,000 lines from your laptop and multiplying. Many limits are walls, not slopes: at line 1,025, or 28,233, or 262,145, everything stops suddenly. Test above the planned number, through the real balancer.`],
 ['ck', { k: 'num', q: R`A balancer with one address uses the default port range (28,232 ports). It connects to 5 servers, each on one address and one port. How many lines can pass through it at most?`, a: 141160, l: 'lines', hint: R`The limit counts per pair of caller address and server address with port.`, sol: R`$5 \times 28{,}232 = 141{,}160$.`, miss: [[28232, R`That is the limit towards one server. Another server is another pair.`]] }],
 ['ck', { k: 'choice', q: R`At exactly 1,024 test lines your server refuses the next one with “too many open files”. Memory is almost empty. What is the problem?`, o: [
   [R`The server needs 1,024 more ports`, false, R`The server uses one port for all.`],
   [R`A setting of the operating system for this process is still at its default`, true, R`Raise the limit for the service, not only in your own terminal, and check it from inside the running process.`],
   [R`The disk is full of session files`, false, R`A line is counted as an open file, but nothing is on the disk.`]],
   hint: R`Round powers of two in an error usually mean one thing.`, sol: R`The exact number 1,024 gives it away.` }]
]},

{ id: 'l3', lv: 2, title: 'Heartbeats: finding the dead', goal: 'Choose the interval of pings from three numbers.', b: [
 ['p', R`The list on the server shows 600,000 players. In truth 40,000 of them left long ago: tunnels, empty batteries, a router that was switched off. Their lines died without a goodbye (Unit 1, lesson 2). The server sends every question to these ghosts, too, keeps memory for them, and shows them as “online”.`],
 ['p', R`The cure is a <b>heartbeat</b>: a tiny message at a fixed interval that must be answered. WebSocket has its own frames for it, ping and pong. If the answer is missing several times, the server closes the line and forgets it.`],
 ['rule', 'Three jobs, one interval', R`<b>Find the dead.</b> Found after about interval × allowed misses.<br>
<b>Keep the notes alive</b> in the machines on the way. The interval must be <b>shorter than the shortest patience</b> on the road. Many balancers close after 60 silent seconds.<br>
<b>Do not cost too much.</b> Pings per second = lines ÷ interval.<br><br>
$$\text{ghosts} = \text{silent deaths per second} \times \text{time until found}$$`],
 ['viz', 's11_beat', 'Find a setting with fewer than 1,000 ghosts that does not cut off a phone after a gap of 20 seconds.'],
 ['ex', 'Why the ping of TCP is not enough', R`1,000,000 lines. 5% die silently per hour.`, [
   R`Deaths: $1{,}000{,}000 \times 0.05 / 3{,}600 = 13.9$ per second.`,
   R`Ping every 30 s, three misses: found after about 90 s. Ghosts: $13.9 \times 90 \approx 1{,}250$, or 0.1% of all lines.`,
   R`TCP has its own check, “keepalive”. On Linux it begins after 2 hours of silence and then asks 9 times, every 75 s: 7,875 s in total. Ghosts: about 109,000, or 11%.`,
   R`Price of the 30 s: 33,333 pings per second and as many answers. Some 60 to 100 bytes each: a few MB per second ✓`]],
 ['p', R`<b>Who asks whom?</b> Both sides must find out, because both can be left alone. A script in the browser cannot send a WebSocket ping, and it does not see the pings of the server: the browser answers them by itself. So for the phone’s side, use a small message of your own: “nothing heard for 45 seconds, so I ask; no answer in 5 seconds, so I open a new line”.`],
 ['p', R`<b>Any message is a heartbeat.</b> If a question or a chat text arrived a moment ago, the line is alive, and no ping is needed. And spread the pings: if all lines are pinged in the same tick of a clock, you get 600,000 small packets in one instant and then silence. Give each line its own starting moment.`],
 ['trap', R`One missed answer means death. On a mobile phone, a gap of 5 to 20 seconds is normal: a lift, a change from Wi-Fi to the mobile network. If you cut the line at once, you create a new opening with key exchange and sign-in, which costs a hundred times more than waiting for the next ping.`],
 ['ck', { k: 'num', q: R`400,000 lines, one ping per line every 25 seconds. How many pings per second does the server send?`, a: 16000, l: 'pings/s', hint: R`Lines divided by the interval.`, sol: R`$400{,}000 / 25 = 16{,}000$.` }],
 ['ck', { k: 'num', q: R`8 lines per second die silently. A dead line is found after 75 seconds on average. How many ghosts are in the list at any moment?`, a: 600, l: 'ghosts', hint: R`Rate × time: Little’s law.`, sol: R`$8 \times 75 = 600$.` }],
 ['ck', { k: 'choice', q: R`Lines in your statistics often end after exactly 60 seconds of silence, although phones and servers are healthy. Pings go out every 75 seconds. What do you change?`, o: [
   [R`More memory for the servers`, false, R`Nothing here points to memory.`],
   [R`Ping more often than every 60 seconds, for example every 25 to 30, or raise the time limit in the balancer`, true, R`Something on the way loses patience at 60. The ping comes too late.`],
   [R`Allow more missed answers`, false, R`The line is already cut before the first ping leaves.`]],
   hint: R`Who closes at a round number?`, sol: R`Keep a margin: half of the shortest patience, so that one lost ping does no harm.` }]
]},

{ id: 'l4', lv: 3, title: 'The phone in the pocket', goal: 'Decide what an open line may do on a sleeping phone, and use push messages as a bell.', b: [
 ['p', R`A player puts the phone away. Your line sends a small ping every 30 seconds, as you just learned. In the evening he writes a review: “eats my battery”. One ping is 100 bytes. How can that be?`],
 ['p', R`The radio in a phone does not switch off directly after a packet. It stays awake for some seconds, because more usually follows. On the 4G networks measured in a well-known study of 2012, this tail was about <b>11.6 seconds</b>, with nearly one hundred times the power of a sleeping radio. So a packet every 30 seconds keeps the radio awake for more than a third of the day.`],
 ['viz', 's11_radio', 'How long must the pause be until the radio is awake for less than 5% of the time?'],
 ['p', R`That is why the systems themselves step in. If your app is no longer on the screen, Android and iOS stop it after a short while. The line dies, and no trick on your side changes this for long. In its place, the phone keeps <b>one</b> line for all apps together, to Apple’s or Google’s push service. You hand your message to them.`],
 ['rule', 'A push message is a bell, not a letter', R`<b>App on the screen:</b> your own open line. Fast and complete.<br>
<b>App asleep:</b> a push message that says “there is something new in quiz 42”. When the app wakes up, it opens its line, says what it has seen, and gets everything that is missing.<br><br>
The services promise to <b>try</b>. They may delay, merge and drop messages.`],
 ['viz', 's11_bell', 'Second tab: count how many of the three rings arrive, and how many messages the person sees in the end.'],
 ['ex', 'What the push services promise (as of 2026)', R`A phone is switched off over a long weekend. In this time 130 messages are written.`, [
   R`Google’s service (FCM) stores up to 100 messages per app and phone. If there are more, it throws <b>all</b> of them away, and tells the app “some were deleted, please load yourself”.`,
   R`Apple’s service (APNs) keeps only <b>one</b> message per app for a phone that is away, usually the newest.`,
   R`Both limit the size to about 4 KB, and the storage time to about four weeks.`,
   R`So 130 letters would be lost. One bell is enough: the app says “I have up to 41” and fetches the rest from <b>your</b> server ✓`]],
 ['p', R`<b>Do not ring twice.</b> Mia has the quiz open on her laptop, and the phone in her pocket should stay quiet. The usual rule: if one of her devices has an open line and shows the chat, wait some seconds. If it reports “read up to 44”, no bell. If not, ring. Unit 5 counts what “read” means.`],
 ['trap', R`Putting private text into the bell. It travels through a third company, and it appears on the locked screen on the table. Send only what may be seen there, or let the app load the text after the bell, or encrypt it so that only the app can read it.`],
 ['ck', { k: 'num', q: R`The radio stays awake for 12 seconds after each packet. An app sends one every 60 seconds. For what percentage of the time is the radio awake because of it?`, a: 20, l: '%', hint: R`Awake time per interval.`, sol: R`$12/60 = 20\%$.` }],
 ['ck', { k: 'choice', q: R`A chat app puts the complete message into each push message and inserts it into its local history. After a flight, Tom misses 14 messages, and nobody notices. What is the right repair?`, o: [
   [R`Send each push message three times`, false, R`If the service keeps only the newest one, the 14 are still lost.`],
   [R`Treat the push message as a bell: at waking, the app asks its own server for everything after its last number`, true, R`The number shows every gap, no matter why it arose.`],
   [R`Raise the priority of the push messages`, false, R`High priority helps with delay in light sleep. It does not store more.`]],
   hint: R`Who knows for certain which messages exist?`, sol: R`Only your own history is complete. The push service is a way to wake somebody.` }]
]},

{ id: 'l5', lv: 3, title: 'One message, 100,000 envelopes', goal: 'Compute when the last listener gets a message, and remove the work that is done 100,000 times.', b: [
 ['p', R`“Question 8 is open.” One small message, and one server must hand it to 100,000 lines. The first version loops over the lines, builds the text for each, and sends it. The last player sees the question more than 300 ms after the first. In a quiz where the quicker one wins, this is a lottery.`],
 ['p', R`Workbook 08 (chapter 7) counted copies between machines. Here we look into <b>one</b> machine. For each line three things happen: turn the message into bytes, encrypt it, hand it to the operating system. The first is the same for all. The other two are not: every line has its own key.`],
 ['viz', 's11_envel', 'Compare the three programs. Then ask: with which number of cores is the first program as quick as the second?'],
 ['rule', 'Do once what is the same for all', R`$$\text{last listener} \approx \frac{\text{once} + \text{lines} \times \text{per line}}{\text{cores}}$$
Turn the message into bytes <b>once</b>, and hand the same bytes to every line. Anything personal (“you are in 4th place”) breaks this. Send it as a separate message, or let the phone compute it from common data.`],
 ['ex', 'Where 250 milliseconds go', R`100,000 lines. Turning into bytes: 20 µs. Encrypting and sending: 5 µs per line. 8 cores.`, [
   R`Bytes for each line: $100{,}000 \times 25\,\mu\text{s} = 2.5$ s of processor time, on 8 cores 313 ms.`,
   R`Bytes once: $20\,\mu\text{s} + 100{,}000 \times 5\,\mu\text{s} = 0.5$ s, on 8 cores 63 ms.`,
   R`With compression per line (30 µs more): $3.5$ s, on 8 cores 438 ms. Worse than the first version! Compress once as well, without a memory per line, or not at all.`,
   R`And the network: 100,000 × 400 bytes = 40 MB. At 10 Gbit/s that takes 32 ms. So 63 ms is not far from the floor ✓`]],
 ['p', R`<b>Fairness needs a clock, not speed.</b> Whatever you do, some phones get the question earlier than others. So send it some seconds ahead: “show question 8 at 20:14:30.0”. The phone knows how far its clock is from the server’s (it asks on the open line and halves the round trip), and all show it at the same moment. The answer carries the time that passed on the phone since then. That can be cheated, so the server also checks it against the arrival.`],
 ['p', R`<b>Ticks.</b> In the final, points change 40 times per second. Do not send 40 messages. Collect for 200 ms and send one with the newest state: 5 messages per second. The price is an average delay of 100 ms, which nobody sees in a table of points.`],
 ['trap', R`Sending in the same loop that also reads. While the server writes 100,000 envelopes, nobody reads the answers, and the pongs wait too. Then the heartbeat decides that healthy lines are dead. Send in portions, for example 1,000 lines, and look at the other work in between.`],
 ['ck', { k: 'num', q: R`One server sends a message to 60,000 lines. The bytes are built once (this costs almost nothing). Sending costs 6 µs per line. With 4 cores, after how many ms has the last line been served?`, a: 90, l: 'ms', hint: R`All the processor time, divided by the cores.`, sol: R`$60{,}000 \times 6\,\mu\text{s} = 360$ ms. Divided by 4: 90 ms.`, miss: [[360, R`Four cores share the work.`]] }],
 ['ck', { k: 'choice', q: R`After you switch on compression with a memory per line, the traffic falls by 60%, but the last listener gets each message four times later. Why?`, o: [
   [R`Compressed bytes travel more slowly`, false, R`Fewer bytes travel faster, if anything.`],
   [R`Each line now gets different bytes, so the message is compressed once per line`, true, R`What was done once is now done 100,000 times.`],
   [R`The phones need longer to unpack`, false, R`Unpacking 400 bytes takes microseconds on a phone.`]],
   hint: R`What must be equal, so that bytes can be shared?`, sol: R`The compressed form depends on what this line received before. So no two are alike.` }]
]},

{ id: 'l6', lv: 3, title: 'The slow reader on your server', goal: 'Bound what a slow phone can cost, and choose what it loses.', b: [
 ['p', R`A phone in a tunnel does not read. The server does not know it and continues to send. Where do these messages go? First into a buffer of the operating system, then into a list in your program. If 2,000 of 100,000 phones are slow, their lists grow, and after some minutes the memory of the server is full. Then <b>all</b> 100,000 lose their line, because of the 2,000.`],
 ['p', R`Workbook 08 gave the four answers for a slow listener: wait for it, drop, keep only the newest, or cut it off. Waiting is impossible here, as one phone would stop all others. The other three depend on the <b>kind</b> of message.`],
 ['viz', 's11_slow', 'Run all three rules. After the tunnel, which one shows the present first, and which one loses something?'],
 ['rule', 'A limit per line, and a rule per kind', R`<b>State</b> (score, position, “12 online”): keep only the newest per key. Old values are worthless.<br>
<b>Events that matter</b> (chat, moves): never drop one silently. If the list is too long, <b>cut the line</b>. The phone returns and loads what is missing from the history (Unit 3).<br>
<b>Decoration</b> (hearts that fly over the screen, “is typing”): drop first.<br><br>
Measure the limit in <b>age</b>, not only in number: “the oldest waiting message is 5 seconds old”.`],
 ['ex', 'How quickly the memory fills', R`20 messages per second and line, 400 bytes each. 2% of 100,000 lines do not read.`, [
   R`One slow line: $20 \times 400 = 8$ KB per second.`,
   R`2,000 slow lines: 16 MB per second. In ten minutes: 9.6 GB.`,
   R`If all lines share the <b>same</b> bytes (lesson 5), the list holds only references, about 16 bytes each in place of 400. That buys time: 25 times more.`,
   R`With a limit of 5 seconds: at most 100 messages per line, so 80 MB for all 2,000 together. Bounded, whatever happens ✓`]],
 ['p', R`<b>The hidden buffer.</b> Your program hands bytes to the operating system, and the call says “done”. This only means that they are in the system’s buffer, which can grow to several megabytes per line. So your list looks empty while old news sits below it, and “keep only the newest” no longer works, because you cannot take bytes back. Make this buffer small for live lines (for example 64 KB), and use the answers of the phone (“seen up to 881”) to learn the truth.`],
 ['trap', R`Measuring the average. “The mean list length is 0.3” sounds healthy, and it hides 200 lines with 5,000 messages each. Watch the longest lists, the number of cut lines per minute, and the memory in all lists together.`],
 ['ck', { k: 'num', q: R`A line receives 30 messages per second of 500 bytes. The phone stops reading. The server cuts the line when the oldest waiting message is 4 seconds old. How many KB can wait at most? (1 KB = 1,000 bytes)`, a: 60, l: 'KB', hint: R`Messages in 4 seconds × size.`, sol: R`$30 \times 4 \times 500 = 60{,}000$ bytes $= 60$ KB.` }],
 ['ck', { k: 'choice', q: R`Which rule fits a line that carries the moves of a chess game?`, o: [
   [R`Keep only the newest move, because the present is what counts`, false, R`One missing move, and the board on the phone is wrong for the rest of the game.`],
   [R`Let the list grow, because no move may be lost`, false, R`Then the memory has no limit. The moves are stored in the history anyway.`],
   [R`Cut the line at the limit. The phone comes back and loads all moves after its last number`, true, R`Nothing is lost, and the server is protected. For chess you could also send the complete board each time, then “newest only” would work.`]],
   hint: R`Is a move a state or an event?`, sol: R`Each event changes the state. Skipping one breaks everything after it.` }]
]},

{ id: 'l7', lv: 3, title: 'A deploy without a storm', goal: 'Replace a server that holds 50,000 lines so that no player notices.', b: [
 ['p', R`A normal web server can be replaced in seconds: it takes no new requests, finishes the running ones, and stops. A running request takes 100 ms. A running <b>line</b> takes until the end of the evening. You cannot wait for it, and if you cut all of them, 50,000 phones come back in the same second.`],
 ['viz', 's11_drain', 'Compare what is lost in both ways. In the second one, find the moment in which the phone has two lines.'],
 ['rule', 'Draining a connection server', R`<b>1.</b> Start the new server first.<br>
<b>2.</b> The old one takes no new lines.<br>
<b>3.</b> It asks each phone to move, each after its <b>own random time</b> within a window.<br>
<b>4.</b> The phone opens the new line, catches up, and only then closes the old one.<br>
<b>5.</b> At the end of the window, close the rest with a code that says “come back”.<br><br>
$$\text{openings per second} = \frac{\text{lines on the server}}{\text{window}}$$`],
 ['ex', 'How long does a deploy take?', R`12 servers with 50,000 lines each. Window: 10 minutes. The system can comfortably open 500 lines per second in addition to the normal traffic.`, [
   R`One server at a time: $50{,}000 / 600 = 83$ openings per second. Nobody notices.`,
   R`12 servers one after the other: $12 \times 10 = 120$ minutes.`,
   R`Two hours for one deploy, and two hours back if it was bad? With 500 per second you may drain 6 at a time ($6 \times 83 \approx 500$): 20 minutes. But then half of your servers are leaving at once, so you need room for them.`,
   R`Check the other way: 600,000 lines at 500 per second = 1,200 s = 20 minutes ✓`]],
 ['p', R`The better answer is to <b>deploy this part rarely</b>. Cut the system in two. The <b>connection layer</b> holds the lines, checks the sign-in, passes messages in and out, and knows nothing about quizzes. It changes perhaps once a month. The logic runs behind it in ordinary servers that keep nothing in memory. You can replace them ten times a day, and no line breaks.`],
 ['p', R`Do not forget the machines you do not control: the balancer is updated too, a cloud provider moves your virtual machine, a certificate is replaced. All of these end lines. So a reconnect must be an ordinary event that happens every day, and not an emergency.`],
 ['trap', R`Removing servers automatically when the load falls. The automatic scaler sees 20% processor use at 22:30 and switches off half the servers, each with 50,000 open lines. For this layer, scale on the number of lines, scale down slowly, and always through draining.`],
 ['ck', { k: 'num', q: R`A server with 90,000 lines is to be drained. At most 150 openings per second are allowed. How long must the window be, in minutes?`, a: 10, l: 'minutes', hint: R`Lines ÷ openings per second gives seconds.`, sol: R`$90{,}000 / 150 = 600$ s $= 10$ minutes.` }],
 ['ck', { k: 'choice', q: R`Why does the phone open the new line before it closes the old one?`, o: [
   [R`So that it can receive twice as fast during the change`, false, R`It gets the same messages twice, not more of them.`],
   [R`So that there is no moment without a line; messages that come twice are recognised by their number`, true, R`Overlap plus numbers is easy. A gap is hard to repair.`],
   [R`Because the server allows a goodbye only if another line exists`, false, R`There is no such rule in the protocol.`]],
   hint: R`Which is easier to repair: a message twice, or a message missing?`, sol: R`You meet this principle again in Unit 3: overlap, then remove doubles.` }]
]},

{ id: 'l8', lv: 4, title: 'The last server gets nothing', goal: 'Derive the load after a rolling restart, and find a way in which each line moves once.', b: [
 ['p', R`You drained all 20 servers one after the other, slowly and politely. Then you look at the picture. The first server has 1.74 times as many lines as the average. The last one has <b>none</b>. Nobody made a mistake. Where does this come from?`],
 ['viz', 's11_roll', 'Predict the shape for 40 servers. Then change the rule and look at the price in the text.'],
 ['p', R`Follow one server. When its neighbours restart, their lines are spread over all others, so it receives a share. The servers that restart <b>later</b> have collected more until their turn, and hand out more. A server that has restarted keeps what it gets from then on. The last one gives everything away, and nobody restarts after it.`],
 ['rule', 'The curve behind it', R`Let the whole restart take the time from 0 to 1. A server that has not yet restarted has $x(t)$ lines, compared with the average, and $x(0) = 1$.<br><br>
In a short time $dt$, a share $dt$ of all servers restarts. Each hands out $x(t)$. Spread over all servers, each gets $x(t)\,dt$. So $x' = x$, and therefore $x(t) = e^t$.<br><br>
A server that restarts at time $t$ begins at zero and then collects
$$\int_t^1 e^s\,ds = e - e^t$$
The first ends with $e - 1 = 1.72$, the last with 0. All lines together are moved $\int_0^1 e^t\,dt = e - 1 = 1.72$ times on average.`],
 ['ex', 'Check the curve with four servers', R`4 servers, 1 unit each. The lines of a restarting server are spread evenly over the other three.`, [
   R`Restart A (1): B, C, D get 1/3 each. Now A 0, B 1.33, C 1.33, D 1.33.`,
   R`Restart B (1.33): the others get 0.44. A 0.44, B 0, C 1.78, D 1.78.`,
   R`Restart C (1.78): A 1.04, B 0.59, C 0, D 2.37. Restart D (2.37): A 1.83, B 1.38, C 0.79, D 0.`,
   R`Sum: $1.83 + 1.38 + 0.79 + 0 = 4$ ✓ And D carried 2.37 units just before its restart. With 20 servers the last one carries even 2.65. Can your server hold that?`]],
 ['p', R`<b>“Then send them to the server with the fewest lines.”</b> This makes the end nearly even. But look at the moment after a restart: the fresh server is empty, so <b>every</b> moving line goes to it. The next 50,000 openings hit one machine. And the last server is still empty.`],
 ['p', R`<b>A way in which each line moves once.</b> Begin with one spare server with the new version. Lines that must move may go <b>only to servers with the new version</b>, and there to the one with the fewest lines. Drain the first old server: its lines go to the spare one. Restart it: it is now new and empty, and takes the lines of the second old one. And so on. Every line moves exactly once, each server ends with one unit, and one is left over as the next spare. The price: all openings of one step still go to one machine, so the window must be long enough for a single server.`],
 ['trap', R`Looking only at the state after the deploy. The dangerous moment is during the deploy, shortly before its end: the last servers in the row then carry up to $e = 2.7$ times their normal load.`],
 ['ck', { k: 'num', q: R`In the model with very many servers, how many lines does a server have after everything, compared with the average, if it restarted exactly in the middle ($t = 0.5$)? (2 decimals)`, a: 1.07, l: '× average', hint: R`$e - e^{0.5}$`, sol: R`$2.718 - 1.649 = 1.07$.`, miss: [[1.65, R`That is its load just before its restart.`]] }],
 ['ck', { k: 'num', q: R`3 servers with 1 unit each restart one after the other. The lines are spread evenly over the other two each time. How many units does the first server have in the end?`, a: 1.88, l: 'units', hint: R`After A: B and C have 1.5. Then B hands out 1.5.`, sol: R`After A: 0, 1.5, 1.5. After B: 0.75, 0, 2.25. After C: $0.75 + 1.125 = 1.875$, and B has 1.125.` }]
]},

{ id: 'l9', lv: 4, title: 'The storm, second by second', goal: 'Compare four rules for coming back, and choose the window from two numbers.', b: [
 ['p', R`20:31. The cable of a computing centre is cut, and 100,000 lines end in the same second. The remaining servers can open 5,000 lines per second: key exchange, sign-in, loading the state. Workbook 02 counted this as a budget. Now you watch it, second by second. What each phone does in this moment was decided months ago, in the app.`],
 ['viz', 's11_storm', 'Run all four rules. Write down for each: when is the last phone back, and how many attempts were there?'],
 ['p', R`<table class="t"><thead><tr><th>Rule in the app</th><th>All back after</th><th>Attempts</th></tr></thead><tbody>
<tr><td>at once, then every 5 s</td><td>96 s</td><td>1,050,000</td></tr>
<tr><td>at once, then after 2, 4, 8 … 60 s</td><td>903 s</td><td>1,050,000</td></tr>
<tr><td>at once, then a random time up to 4, 8, 16 … 60 s</td><td>72 s</td><td>323,000</td></tr>
<tr><td>a random time up to 30 s first</td><td>30 s</td><td>100,000</td></tr></tbody></table>`],
 ['p', R`(The figure moves the phones in groups of 100. So it misses the last few unlucky ones and shows 58 s in the third line. The table comes from the lab, <code>python3 lab.py storm</code>, which follows each of the 100,000 phones.)`],
 ['p', R`The second line surprises most people. Longer pauses without chance are <b>worse</b> than fixed ones. All phones double their pause together, so they still come together, only more rarely. Each wave serves 5,000 and refuses the rest. The minutes between the waves are empty. <b>Chance</b> is what helps, not length.`],
 ['rule', 'The window', R`$$\text{window} \ge \frac{\text{lines that come back}}{\text{openings per second}}$$
100,000 / 5,000 = 20 s is the floor. Take half as much again, 30 s, because chance is uneven and the normal traffic needs room, too.<br><br>
The <b>first</b> attempt must already be random. Waiting only after a failure means that the first blow has already fallen.`],
 ['ex', 'What a refused attempt costs', R`An opening costs 1.5 ms of processor time for the keys, even if it is refused afterwards. The machines have 20 spare cores.`, [
   R`20 cores can do $20 / 0.0015 = 13{,}333$ key exchanges per second.`,
   R`First second with rule 1: 100,000 attempts. That is work for 7.5 seconds, for one second of arrivals.`,
   R`The queue grows, phones give up after 5 s and try again. Now the servers work on attempts whose phones have already left. In reality it is worse than in the figure, which refuses for free.`,
   R`So refuse <b>before</b> the expensive part: a limit in the balancer on new connections per second. A refused packet costs microseconds ✓`]],
 ['p', R`<b>How does the phone know the window?</b> For a deploy, the server tells it (lesson 7). For a cut cable nobody can tell it anything any more. So tell it <b>in good times</b>: “if we lose each other, come back within 30 seconds”. The server sends this number at the opening, and a new one when the crowd grows. On a Thursday with 600,000 phones it is larger than on a Monday.`],
 ['p', R`<b>Look behind the servers.</b> The slowest part is often not the opening. It is the sign-in database, or the loading of the state for 100,000 screens. Two savings: a signed ticket that is checked without a database, and <b>continuing</b> in place of starting again: “I have up to 881” costs three messages, a complete state costs three hundred (Unit 3).`],
 ['trap', R`Testing the reconnect with one phone. It works beautifully: 240 ms. The storm exists only with thousands. Practise it: cut the lines of one server on purpose, on a quiet Tuesday, and look at the curve of the sign-in service.`],
 ['ck', { k: 'num', q: R`240,000 lines break at once. The system can open 6,000 per second. Phones spread their first attempt evenly over a window. What is the smallest window in seconds with which nobody is refused, if chance were perfectly even?`, a: 40, l: 's', hint: R`Lines ÷ openings per second.`, sol: R`$240{,}000 / 6{,}000 = 40$ s. In practice take about 60.` }],
 ['ck', { k: 'choice', q: R`An app waits exactly 1, 2, 4, 8, … seconds after each failure, at most 60, the same for all phones. After an outage of ten minutes, the servers are healthy again, but every 60 seconds they collapse for a moment. What is the smallest repair?`, o: [
   [R`Make the longest pause 10 minutes`, false, R`The waves come more rarely, but they are as high.`],
   [R`Replace each pause by a random time between 0 and this pause`, true, R`After one or two rounds the crowd is spread over the whole minute.`],
   [R`Double the number of servers`, false, R`A wave of 100,000 in one second needs twenty times more, not twice.`],
   [R`Make the pause shorter, so that they come back sooner`, false, R`More waves of the same height.`]],
   hint: R`Why do all of them knock in the same second?`, sol: R`They began together and count alike. Only chance separates them.` }]
]}
],
practice: [
 [1, R`A messenger has 3 million open lines at the same time. Each needs 20 KB. A machine has 64 GB, of which you want to use at most half for lines. How many machines do you need for the memory alone? Which other number would you ask for before you decide?`, R`First the lines per machine.`, R`Half of 64 GB is 32 GB. $32{,}000{,}000\,\text{KB} / 20 = 1{,}600{,}000$ lines per machine, so 2 machines would do for the memory.<br>The other number: how many lines may break at once? If the system opens 5,000 per second, a machine with 1.5 million lines needs 300 s to come back. With at most 20 s of recovery: 100,000 lines per machine, 30 machines and some spare ones. Memory is not the limit here.`],
 [1, R`Explain the difference between “the server is alive”, “the line is alive” and “the person is there”. Which signal shows each?`, R`Three different things can answer: the machine, the app, the human.`, R`<b>Server alive:</b> it answers health checks. It says nothing about any one line.<br><b>Line alive:</b> a ping was answered recently. The pong of a browser comes from the browser itself, even if the page is in a hidden tab.<br><b>Person there:</b> something was tapped, typed or scrolled in the last minutes, or the app is in the foreground. Only the app can report this.<br>Mixing the second and third gives a “green dot” for somebody who has been asleep for hours with the laptop open.`],
 [2, R`Pings go out every 30 s, and a line is closed after 3 misses. Your phones often have gaps of 45 s in the underground. Are they cut? What happens with a setting of 10 s and 2 misses?`, R`How many pings fall into the gap?`, R`Into 45 s fall one or two pings, never three. The line survives, if TCP does not give up before (it repeats for many minutes).<br>With 10 s and 2 misses, four or five pings fall into the gap. The server cuts after about 20 s. Each ride through a tunnel becomes a new opening, and there are three times more pings.<br>A strong answer adds the other side: the phone itself knows when its network returns, and should test the line at once and not wait for a timer.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>every 30 seconds:
    for line in all_lines:
        if line.waiting_for_pong: line.close()
        line.waiting_for_pong = True
        line.send_ping()</code></pre> Name three problems with 200,000 lines.`, R`Look at the moment, the number of misses, and what else shows life.`, R`<b>1.</b> All 200,000 pings leave in one instant, and the answers come back in one instant. Spread them: each line has its own next ping time, or do 1/30 of the lines every second.<br><b>2.</b> One missing pong is enough to close. A short gap kills a healthy line. Count misses, or compare the time of the last sign of life.<br><b>3.</b> Other messages are ignored: a line that delivered ten chat messages is closed because one pong is late behind them. Any received byte is a sign of life.<br>Also: after <code>close()</code> the code continues and sends a ping on a closed line. And the loop blocks all other work while it runs.`],
 [2, R`Your balancer is replaced by the cloud provider at 03:00, and 40,000 lines break. At 03:00:05 the sign-in service is overloaded, although 40,000 is only 5% of the evening’s number. How can that be?`, R`How do 40,000 people arrive in the evening, and how now?`, R`In the evening, 800,000 people arrive over, say, 30 minutes: 444 per second. Now 40,000 arrive in about 2 seconds: 20,000 per second, 45 times more. Services are limited by the rate, not by the number.<br>Repair: a random first pause in the app, a limit on openings in the balancer, and sign-in tickets that can be checked without the service.`],
 [3, R`For the final you want all phones to show the question within 50 ms of each other. The messages arrive between 40 and 900 ms after sending. Design it, and say what remains unfair.`, R`Separate “has arrived” from “is shown”.`, R`Send the question early, for example 3 s before, with a start time. Each phone measures the difference between its clock and the server’s: ask for the time on the open line several times, take the answer with the shortest round trip, and assume that it was halfway. The error is at most half of this round trip, for good lines 10 to 30 ms.<br>At the start time each phone shows the question from its own memory. A phone that got it too late says so, and shows it at once.<br>What remains: the error of the clock, different screens and speakers, and cheating, because the question is in the phone 3 s early. So send it encrypted, and the key shortly before the start: the key is tiny, but it has the same delay problem. Or accept a smaller lead, such as 1 s. A strong answer names this conflict: early enough for the slowest, late enough for the cheater.`],
 [3, R`One server holds 80,000 lines. 3% of them do not read. Each line gets 15 messages per second of 600 bytes. The program keeps own copies in a list without a limit. After how many minutes are 20 GB full? Give two changes and what each achieves.`, R`Bytes per second for all slow lines.`, R`Slow lines: 2,400. Per second: $2{,}400 \times 15 \times 600 = 21.6$ MB. 20 GB are full after $20{,}000 / 21.6 = 926$ s, about 15 minutes.<br><b>Limit by age (5 s):</b> at most $2{,}400 \times 75 \times 600 = 108$ MB for all.<br><b>Shared bytes:</b> each list holds references of some 16 bytes. The time until full becomes about 37 times longer, but it is still not a limit. So the first change is needed, the second is a bonus.<br>A weak answer adds memory.`],
 [3, R`Your connection servers also contain the quiz logic, so they are deployed 5 times a day. With 24 servers, 25,000 lines each and a window of 10 minutes per server, compute how many hours per day a deploy is running, and how often one phone is moved per day. (Lines spread evenly over the other servers.) Then propose the change.`, R`One deploy takes 24 × 10 minutes. Lesson 8 gives the moves per line.`, R`One deploy: 240 minutes = 4 h. Five of them: 20 hours per day. There is practically always a deploy running.<br>Each line moves about $e - 1 \approx 1.7$ times per deploy, so 8 to 9 times per day if it stayed open all day.<br>The change: separate the thin connection layer (accept, sign-in, pass on, resume) from the logic. The logic becomes an ordinary service without memory and can be deployed in minutes. The thin layer changes once a month. In addition: one spare server and “only to new servers”, so that each line moves once.`],
 [4, R`Show that with the spare-server method of lesson 8 each line moves exactly once, and compute the highest number of openings on one machine per second for 20 servers with 50,000 lines and a window of 10 minutes. Then speed it up by a factor of 4 without raising this number.`, R`What is the state after step k? Which servers are “new”?`, R`After step k: k servers with the new version hold 1 unit each, one new server is empty, and 20 − k old servers hold 1 unit each. Step k + 1 drains one old server: its lines may only go to new servers, and the one with the fewest lines is the empty one. Until it is full, all go there. Then the old one restarts and is the new empty one. A line on a new server is never asked to move again. So each line moves exactly once.<br>Openings on the receiving machine: $50{,}000 / 600 = 83$ per second.<br>Four times faster: four spare servers and four drains at the same time. Each receiving machine still sees 83 per second, the whole system 333. Time: $20 / 4 \times 10 = 50$ minutes in place of 200.<br>What a weak answer misses: services shared by all (sign-in, history) see 333 per second, and this must be allowed.`],
 [4, R`600,000 lines on 12 servers in 3 zones (separate buildings). One zone fails in the final. The system can open 8,000 lines per second, and each server can hold 90,000 lines. Decide: do the lines fit? How long until all are back, at best? Which window do you send to the phones, and when? What do the players of the other zones notice?`, R`4 servers per zone. How many lines go where?`, R`A zone holds 200,000 lines. The other 8 servers have 400,000 and then 600,000: 75,000 each. This fits into 90,000. (Even one more failed server fits: $600{,}000 / 7 = 85{,}700$ each. With a limit of 80,000 it would not.)<br>At best $200{,}000 / 8{,}000 = 25$ s. Window: about 40 s. It must have been sent <b>before</b> the failure, with the opening. The number is chosen for the largest failure you want to survive: one zone, not one server.<br>For a crash of a single server, 40 s would be unnecessarily long: 50,000 lines need 6 s. The phone cannot tell which case it is. You can let it try once quickly with a small probability, or accept it.<br>The other players notice nothing, <b>if</b> openings have a limit and the sending of questions has its own processor share. Without this separation, the key exchanges push the pings and questions of healthy lines aside, those lines look dead, and the storm spreads. A strong answer names this second wave, and stops the quiz clock for 60 seconds: the cheapest repair is in the product.`]
]});
}
