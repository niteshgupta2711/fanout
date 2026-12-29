{
COURSE.push({ id: 'c3', num: '3', title: 'The right server, the right order', blurb: 'Mia and Tom hang on different servers. Now a message must find the right machine, survive a tunnel, arrive exactly once on the screen, and stand in the same place for everybody. This unit contains the ideas that make the difference between a demo and a product.', lessons: [

{ id: 'l1', lv: 1, title: 'Two servers, one conversation', goal: 'Explain why a chat that works with one server falls silent with two.', b: [
 ['p', R`On your laptop, the team chat works. In production there are 12 servers with open lines. Mia’s line ends at server A, Tom’s at server B. Mia writes “ready?”. Server A looks through its lines for members of the team, finds only Mia, and is done. Tom, who sits next to her, sees nothing.`],
 ['viz', 's11_two', 'In the first tab: which information does server A lack? In the second tab: who knows it now?'],
 ['an', R`Two villages, each with its own notice board. A notice in one village is not read in the other. You need a post office that knows which villages take which newspaper, and brings one copy to each.`],
 ['rule', 'Three roles', R`<b>Connection servers</b> hold the lines. They know who sits at which line, and nothing else.<br>
<b>The post office</b> (publish/subscribe, or pub/sub, Workbook 08) takes a message with the name of a <b>room</b> and gives one copy to each server that asked for this room.<br>
<b>The store</b> keeps every message with its number. It is the truth. The other two only carry.`],
 ['p', R`A <b>room</b> is simply a name for “those who should hear this”: a team, a pub, the whole final. In other systems it is called channel or topic. When Tom’s line opens, server B tells the post office: “send me everything for team Owls”. When its last member of this team has left, B says that it no longer needs it.`],
 ['ex', 'How many copies for one message?', R`A team of 6. 12 servers. By chance, the six sit on 5 different servers.`, [
   R`Server A sends 1 message to the post office.`,
   R`The post office sends 5 copies, one per server with a member. Not 6, and not 12.`,
   R`Each of the 5 servers writes to its own lines: 6 lines in total.`,
   R`So $1 + 5$ messages between machines and 6 to phones. For the final with 600,000 listeners: 12 copies between machines, and 50,000 lines per server ✓`]],
 ['trap', R`“Then we put a balancer in front that always sends the whole team to the same server.” It works for the team. But Mia is also in the pub and in the final. She has one line, so it can be close to only one of her rooms.`],
 ['ck', { k: 'choice', q: R`A chat works in the test with one server. With two servers, about half of the messages seem to vanish. The table contains all of them. Where is the mistake?`, o: [
   [R`The database loses rows when two servers write`, false, R`The table is complete, as the question says.`],
   [R`Each server delivers only to its own lines, and nobody tells the other server`, true, R`After reloading the page, everything is there. That is the typical sign.`],
   [R`The phones are too slow for two servers`, false, R`A phone has one line to one server.`]],
   hint: R`What does a connection server know about the lines of its neighbour?`, sol: R`Nothing. There must be a post office between them.` }],
 ['ck', { k: 'num', q: R`A room has 300 members. They sit on 9 of 12 servers. How many copies does the post office send for one message, if the servers have subscribed to their rooms?`, a: 9, l: 'copies', hint: R`One per server that needs it.`, sol: R`9. The 300 lines are served by the servers themselves.`, miss: [[300, R`That is the number of messages to phones.`], [12, R`Three servers have no member of this room and did not subscribe.`]] }]
]},

{ id: 'l2', lv: 2, title: 'Subscribe only to what you need', goal: 'Compute on how many servers a room lives, and what follows for the design.', b: [
 ['p', R`There are 100,000 teams, 7,500 pubs and one final. Does every server need all of them? It depends on how the members are scattered over the servers. A balancer scatters them by chance.`],
 ['viz', 's11_spread', 'With 50 servers, find the size of a room that lives on half of the servers.'],
 ['rule', 'The spread of a room', R`One person misses a certain server with probability $1 - 1/S$. All $m$ members miss it with probability $(1 - 1/S)^m$. So the number of servers with at least one member is on average
$$S \cdot \left(1 - \left(1 - \tfrac{1}{S}\right)^m\right)$$
<b>Small room:</b> nearly $m$, each member alone on a server.<br>
<b>Large room:</b> nearly $S$, everywhere.`],
 ['ex', 'Three rooms on 50 servers', R`A team of 6, a pub with 80 people, a final with 600,000.`, [
   R`Team: $50 \cdot (1 - 0.98^6) = 5.7$ servers.`,
   R`Pub: $50 \cdot (1 - 0.98^{80}) = 40$ servers. One room with 80 people already needs almost all machines!`,
   R`Final: 50 servers.`,
   R`Check with the smallest case: $m = 1$ gives $50 \cdot 0.02 = 1$ server ✓`]],
 ['p', R`<b>What follows?</b> Rooms fall into three classes. For <b>small</b> rooms, subscriptions save a lot. For <b>very large</b> ones, every server listens anyway. Between them lie the medium rooms, which cost almost as much as large ones, and there are many more of them. If the traffic between machines hurts, this is where to look: all phones of one pub could open their line to the <b>same</b> server, because the pub is the busiest room of the evening for them.`],
 ['p', R`<b>The list of subscriptions changes, too.</b> A line opens: a server may need three new rooms. A line closes: perhaps it needs one less. If you cancel at once and the phone returns 5 seconds later, you subscribe again. So keep a subscription for a minute after the last member has left. And a server that restarts must subscribe to thousands of rooms at once. Send them as one list.`],
 ['trap', R`Subscribing per <b>phone</b> and not per <b>server</b>. The post office then sends 80 copies to 40 servers. Inside the server, keep one table: room → list of lines. The post office sees each server once per room.`],
 ['ck', { k: 'num', q: R`10 servers, a room with 5 members, scattered by chance. On how many servers does the room live on average? (2 decimals)`, a: 4.1, l: 'servers', hint: R`$10 \cdot (1 - 0.9^5)$`, sol: R`$0.9^5 = 0.59$, so $10 \times 0.41 = 4.10$.`, miss: [[5, R`Sometimes two members sit on the same server.`]] }],
 ['ck', { k: 'choice', q: R`You double the number of connection servers from 50 to 100. How does the traffic from the post office change for (a) teams of 6, (b) the final with 600,000?`, o: [
   [R`(a) doubles, (b) doubles`, false, R`A team of 6 can never need more than 6 copies.`],
   [R`(a) stays nearly the same, (b) doubles`, true, R`5.7 becomes 5.9. The final needs one copy per server.`],
   [R`(a) halves, (b) stays the same`, false, R`More servers never reduce the spread.`]],
   hint: R`Use the two limits of the formula.`, sol: R`Small rooms: about $m$ copies, whatever $S$ is. Large rooms: $S$ copies.` }]
]},

{ id: 'l3', lv: 3, title: 'Phone book, formula or megaphone', goal: 'Compare three ways to reach the right server, and their behaviour when the system grows.', b: [
 ['p', R`A message must reach the server that holds Tom’s line. There are three families of solutions. All three are in use, and each is right somewhere.`],
 ['rule', 'Three ways', R`<b>Megaphone:</b> tell all servers. Each looks whether it has somebody. Nothing to keep in order.<br>
<b>Phone book</b> (a registry): a fast store with “Tom → server B”. Look it up, then send directly. The entries must be right, also after a crash.<br>
<b>Formula:</b> compute the place from the name, for example with consistent hashing (Workbook 04): room “Owls” is handled by server 7. Nobody needs to look anything up, but all must use the same list of servers.`],
 ['viz', 's11_find', 'Raise the messages to 100,000 per second. Then try to save the megaphone with more servers.'],
 ['ex', 'When the megaphone breaks', R`Each server can process 50,000 messages per second from the post office.`, [
   R`4 servers, 10,000 messages per second in total: each hears all 10,000. Fine, and nothing to repair at night.`,
   R`50 servers, 60,000 per second: each hears 60,000. Broken. With 100 servers: each hears 60,000. Still broken.`,
   R`With subscriptions, one message needs 6 servers: $60{,}000 \times 6 / 50 = 7{,}200$ per server. With 100 servers: 3,600.`,
   R`So the megaphone has a ceiling that no money can lift: the capacity of <b>one</b> server ✓`]],
 ['p', R`<b>The usual large design</b> uses all three. Phones connect to any connection server. A second layer, the <b>room servers</b>, is reached by <b>formula</b>: a hash of the room’s name says which one is responsible. The room server knows which connection servers want the room, and it can keep the last messages in memory. Slack has described such a layer: its servers for channels keep the state in memory, sit on a ring of consistent hashing, and each serves some 16 million channels at peak times. The <b>megaphone</b> remains for things that concern everybody. The <b>phone book</b> is for messages to one person: “ring all of Mia’s devices”.`],
 ['p', R`<b>When a room server dies,</b> the formula gives its rooms to others. The connection servers notice the new list and subscribe again there. For some seconds nobody handles these rooms. That is allowed, because of the next lessons: messages are stored, and phones find gaps by numbers. Slack, too, wrote that such a replacement takes less than 20 seconds.`],
 ['trap', R`Believing the phone book. Server B crashes and cannot delete its entries. The book says “Tom → B” for hours. Give every entry an end time and renew it (lesson 9), and treat a failed delivery as normal: store, ring the bell, go on.`],
 ['ck', { k: 'num', q: R`40 connection servers, 30,000 messages per second in total. Each message is needed by 8 servers on average. How many messages per second does one server receive with subscriptions?`, a: 6000, l: 'messages/s', hint: R`All copies, divided by the servers.`, sol: R`$30{,}000 \times 8 / 40 = 6{,}000$.`, miss: [[30000, R`That is the megaphone.`], [750, R`Each message is needed by 8 servers, not by one.`]] }],
 ['ck', { k: 'choice', q: R`A small club app has 3 connection servers and 200 messages per second. Which way do you choose?`, o: [
   [R`Room servers on a ring of consistent hashing, because it grows best`, false, R`A second layer with its own failures, for a load that a phone could handle.`],
   [R`The megaphone: each server hears 200 messages per second and drops what it does not need`, true, R`Nothing to keep right. Write down at which load you will change it.`],
   [R`A phone book in a database, so that no message travels in vain`, false, R`It saves 400 small messages per second and adds a table that can be wrong.`]],
   hint: R`What is the capacity of one server, and how far away are you?`, sol: R`200 of about 50,000. Choose the way with the fewest parts.` }]
]},

{ id: 'l4', lv: 2, title: 'Saved is not sent, sent is not saved', goal: 'Put storing and pushing in the right order, and say what a crash in between does.', b: [
 ['p', R`“31 points for the Owls!” The server must do two things: store the points and tell the phones. It cannot do both in the same instant. If it crashes in between, one is done and the other is not. Which half would you rather have?`],
 ['viz', 's11_saved', 'In the first two tabs, compare what Tom believes after the crash, and what is true.'],
 ['rule', 'First the truth, then the news', R`<b>Store, then push.</b> A crash in between makes the news <b>late</b>. The table is right, and every phone can still find it.<br><br>
Push, then store: a crash makes the news <b>false</b>. People have seen something that does not exist.<br><br>
The push is a hint: “there is something new”. The table is the truth. So the push may get lost, <b>if the phone has a way to notice it</b> (next lesson).`],
 ['p', R`This division makes the live part simple. The connection servers and the post office may forget everything at any time. They need no backup and no copies on disk. Only one part of the system must never lose anything, and it is the kind of part that you already know how to build.`],
 ['ex', 'What may be pushed without storing?', R`Go through the messages of the quiz.`, [
   R`“Mia is typing…”: worthless after 3 seconds. Push only.`,
   R`Finger on the map, 20 per second: the next one replaces it. Push only.`,
   R`Chat, points, questions, “Tom left the team”: somebody will ask for it later. Store first.`,
   R`A simple test: if a phone was in a tunnel for a minute, does it need this message afterwards? ✓`]],
 ['p', R`<b>And the time?</b> Storing first costs a few milliseconds before the push. If you must be quicker, you can push at once and mark the message as “not confirmed yet”. Then the screen shows it in grey, and it can disappear again. For most products the 5 ms are cheaper than this second state.`],
 ['trap', R`Treating the pub/sub system as the store: “the message was published, so it is safe”. Many of these systems keep nothing for those who do not listen at this moment. Read what yours promises: some keep messages for days (a log, Workbook 08), others for zero seconds.`],
 ['ck', { k: 'choice', q: R`The server stores a chat message and crashes before the push. Tom’s line stays open on another server, and nobody writes anything after that. What does Tom see?`, o: [
   [R`He sees the message a moment later, because the database pushes it`, false, R`A normal table tells nobody. A log reader would, if you built one.`],
   [R`Nothing, until something tells his phone that there is a newer number`, true, R`There is no gap to see, because no later message comes. The next lesson closes this hole.`],
   [R`An error message, because the server crashed`, false, R`Another server crashed, not the one with his line.`]],
   hint: R`Who could tell Tom’s phone?`, sol: R`Either a log reader that makes the push certain, or a heartbeat that carries the newest number. Good systems have both.` }],
 ['ck', { k: 'choice', q: R`Which of these may be pushed without being stored first?`, o: [
   [R`“The question was corrected: answer C counts, too”`, false, R`A phone that was in the lift needs it.`],
   [R`“12 people are typing”`, true, R`In five seconds it is wrong anyway.`],
   [R`“You have been removed from the team”`, false, R`The most important message of all to find in the table.`]],
   hint: R`Is it still needed after a minute in the tunnel?`, sol: R`State that renews itself needs no store.` }]
]},

{ id: 'l5', lv: 2, title: 'Number every message', goal: 'Let the phone detect gaps, doubles and a lost last message by itself.', b: [
 ['p', R`Messages can get lost: a slow line was cut, a server restarted, the post office had a bad second. They can also come twice. You cannot prevent it, but you can make it <b>visible</b>. The tool is as old as page numbers: whoever has page 7 and page 9 in the hand knows that 8 is missing.`],
 ['rule', 'Four rules for the phone', R`Each room counts its messages: 1, 2, 3, … The phone remembers the last one it has <b>shown</b>.<br>
<b>1.</b> The next number: show it.<br>
<b>2.</b> An old number: drop it. It is a double.<br>
<b>3.</b> A number too high: keep it, and ask for the gap.<br>
<b>4.</b> The heartbeat says what the newest number is. If the phone has less, it asks.`],
 ['viz', 's11_gap', 'Before the last step: how can the phone find out that 884 is missing, when nothing comes after it?'],
 ['p', R`The fourth rule is the one that is forgotten. A gap only shows itself when a <b>later</b> message arrives. If the last message of the evening is lost (“the quiz has moved to room 2!”), there is no later one. So the server adds the newest number of each room to its heartbeat.`],
 ['ex', 'How long may a loss stay hidden?', R`A team chat has one message every 40 seconds on average. The heartbeat comes every 30 seconds.`, [
   R`With rules 1 to 3 only: a lost message is found when the next one comes, after 40 s on average, and after minutes in a quiet room.`,
   R`With rule 4: after 30 s at most, 15 s on average.`,
   R`Costs: a phone with 3 rooms gets 3 numbers in each heartbeat, about 30 bytes.`,
   R`For the question in the final, 15 s is too long. There the phone also knows the start time of the next question, and asks if nothing has arrived ✓`]],
 ['p', R`<b>Numbers with holes.</b> The automatic counters of many databases skip numbers, for example when a transaction is cancelled. Then the phone sees 6, then 8, and asks for a 7 that never existed. Two cures. Either give the number in the same transaction that raises a counter in the row of the room: no holes, but messages of one room are stored one after the other. Or let each message name its <b>predecessor</b>: “I am 8, before me came 6”. Then holes do no harm.`],
 ['trap', R`One counter for the whole system. Tom gets 881, 902, 917, because the numbers between belong to rooms in which he is not a member. He cannot see a gap any more. Count <b>per room</b>, or per person if you send each person one mixed stream.`],
 ['ck', { k: 'num', q: R`The last shown message is 20. Then these arrive: 21, 23, 24, 21, 22. How many messages has the phone shown in addition at the end?`, a: 4, l: 'messages', hint: R`Which one is a double? What happens when 22 arrives?`, sol: R`21 is shown. 23 and 24 wait. The second 21 is dropped. 22 closes the gap: 22, 23, 24 follow. Together 4.`, miss: [[5, R`21 came twice.`]] }],
 ['ck', { k: 'choice', q: R`Every message has a number per room, and phones ask for gaps. Still, users report that the <b>last</b> message in the evening is missing now and then, until they write something themselves. Why?`, o: [
   [R`The last message has the highest number, and high numbers are dropped`, false, R`Only numbers up to the last shown one are dropped.`],
   [R`A loss is only noticed when a later number arrives, and after the last message none comes`, true, R`Send the newest number with the heartbeat.`],
   [R`The store deletes the last message at midnight`, false, R`Then it would not come back after they write.`]],
   hint: R`Which message reveals the gap?`, sol: R`Their own message gets the next number, and the gap becomes visible.` }]
]},

{ id: 'l6', lv: 3, title: 'Back after the tunnel', goal: 'Let a phone continue where it stopped, and know when it must start again.', b: [
 ['p', R`The train comes out of the tunnel. The phone opens a new line, probably to another server, and says: “Owls: 881, pub: 4,120, final: 57”. It wants only what is missing. For this, somebody must have kept the last messages.`],
 ['rule', 'Continue, or start again', R`The phone sends the last number for each room (a <b>resume token</b>). The server answers in one of two ways:<br>
<b>“Here are 882 to 890.”</b> Quick, from the memory of the room server.<br>
<b>“Too long ago. Here is the state, up to 2,300.”</b> Always possible.<br><br>
The second answer must exist and must be tested. A server that says nothing in this case leaves a hole that nobody sees.`],
 ['viz', 's11_resume', 'Find two different reasons to load the complete state again.'],
 ['ex', 'What does the memory cost?', R`7,500 pubs with 0.5 messages per second, 400 bytes each. Kept for 10 minutes.`, [
   R`One pub: $0.5 \times 600 = 300$ messages, 120 KB.`,
   R`All pubs: 900 MB. On 10 room servers that is 90 MB each. Nothing.`,
   R`How many breaks are shorter than 10 minutes? Measure it. If 95% of all returns can continue, only 5% ask the database.`,
   R`After the crash of a server with 50,000 lines: 2,500 loads of the state in place of 50,000. The storm of Unit 2 becomes 20 times smaller ✓`]],
 ['p', R`<b>Too much to continue.</b> If a phone has missed 4,000 messages, do not push them all. The user would see them fly by. Say: “there are 4,000 new ones; here are the newest 50, load the others when you scroll”. The phone then has a <b>known hole</b> in its history and fills it on demand.`],
 ['p', R`<b>When the numbers themselves start again.</b> The room server lost its data and begins again at 1. The phone says “I have 881”, the server is at 12 and thinks: nothing new for you. So the token has a second part, an <b>epoch</b>: a label that changes whenever the counting starts again. If the epoch differs, the only right answer is the complete state. You know this idea from the leader terms in Workbook 06.`],
 ['trap', R`Moving the mark too early. The phone notes “882” when the message arrives, then crashes before it is saved on the phone. After the restart it asks for everything after 882. The message is gone. Save the message and the mark <b>together</b>, in one transaction of the phone’s own database.`],
 ['ck', { k: 'num', q: R`A room gets 2 messages per second of 500 bytes. The server keeps 15 minutes. How many KB of memory does this room need? (1 KB = 1,000 bytes)`, a: 900, l: 'KB', hint: R`Seconds × messages × size.`, sol: R`$900 \times 2 \times 500 = 900{,}000$ bytes $= 900$ KB.` }],
 ['ck', { k: 'choice', q: R`A phone returns and says “epoch 3, number 5,000”. The room server is in epoch 4, at number 120. What does it answer?`, o: [
   [R`Nothing, since 5,000 is larger than 120`, false, R`The two numbers come from different counts. Comparing them is meaningless.`],
   [R`Messages 1 to 120, because these are new`, false, R`Perhaps. But what happened between 5,000 in epoch 3 and the change is unknown.`],
   [R`The complete state with “epoch 4, number 120”`, true, R`The only answer that is right in every case.`]],
   hint: R`What does the epoch say about the numbers?`, sol: R`A different epoch means: your number says nothing here.` }]
]},

{ id: 'l7', lv: 4, title: 'State plus changes, without a hole', goal: 'Prove the correct order of loading and listening, and find the case in which the proof breaks.', b: [
 ['p', R`A player opens the app in the middle of the evening. She needs the present state (points, members, the last messages) and from then on every change. Two sources: the table and the live channel. Between them lurks one of the most frequent mistakes in live systems, because in a quiet room it shows only once in some hundred openings.`],
 ['viz', 's11_snap', 'First tab: name the moment in which 41 is lost. Second tab: why is nothing doubled? Third tab: which rule was broken?'],
 ['rule', 'Listen first, then load', R`<b>1.</b> Subscribe to the channel. Put what comes into a box.<br>
<b>2.</b> Load the state. It says “complete up to number $N$”.<br>
<b>3.</b> From the box, drop everything with a number $\le N$. Apply the rest in order.<br>
<b>4.</b> From now on, apply directly.`],
 ['p', R`<b>Why this is right.</b> Take any change with the number $n$. If $n \le N$, it is in the state. If $n > N$, it was not yet visible when the state was read. So it became visible later, and at that time we were already listening. So it is in the box, or it is still coming. Each change is counted exactly once. ∎`],
 ['p', R`A proof is worth as much as its assumptions. Here are three, and each fails in real systems.`],
 ['p', R`<b>“Complete up to $N$” must be true.</b> A database gives numbers at the beginning of a transaction, and shows the rows at the end. So 42 can become visible before 41, as in the third tab. In our simulation with overtaking transactions, the correct order of steps still lost a change in 17 of 100 cases. Cures: one writer per room gives numbers in the order of storing. Or read the state from a <b>log</b>, whose positions are given in the order of the commits. Or report as $N$ only the number below which <b>all</b> transactions have ended.`],
 ['p', R`<b>The state must not be older than the listening.</b> If you load it from a copy of the database that is 3 seconds behind, then $N = 870$, although you have listened only since 880. The changes 871 to 879 are in neither place. Test: the first number in the box must be at most $N + 1$. If it is larger, there is a hole, so ask for it.`],
 ['p', R`<b>State and $N$ must belong to the same instant.</b> Two queries, first the points and then the number, can have a change between them. Read both in one transaction with a fixed view (snapshot isolation, Workbook 03).`],
 ['ex', 'How often does the wrong order hurt?', R`Between loading and listening lie 150 ms. A busy room has 2 changes per second. The app is opened 600,000 times per evening, each time with one such room.`, [
   R`Expected changes in the hole: $2 \times 0.15 = 0.3$.`,
   R`Probability of at least one: $1 - e^{-0.3} = 26\%$ in a busy room.`,
   R`In a quiet room with one change per minute: $0.15 / 60 = 0.25\%$. Of 600,000 openings that is 1,500 people per evening with a wrong state.`,
   R`And the developer, who tests alone in an empty room, never sees it ✓`]],
 ['trap', R`Repairing it with a pause: “wait one second after loading, then load again”. It makes the mistake rarer, and so harder to find. The order of the steps costs nothing.`],
 ['ck', { k: 'num', q: R`The box contains the changes 57, 58, 59, 60, 61. The state arrives with “complete up to 59”. How many changes from the box are applied?`, a: 2, l: 'changes', hint: R`Drop everything up to and including 59.`, sol: R`60 and 61.` }],
 ['ck', { k: 'choice', q: R`The state comes from a copy of the database that is a little behind: “complete up to 100”. The first change in the box is number 104. What is the right action?`, o: [
   [R`Apply 104, since it is larger than 100`, false, R`101 to 103 are neither in the state nor in the box.`],
   [R`Drop the box and trust the state`, false, R`Then 104 is lost as well.`],
   [R`Ask for 101 to 103 first, or load the state again from a source that has at least 103`, true, R`The box must join the state without a hole: its first number may be at most N + 1.`]],
   hint: R`Which numbers are in neither place?`, sol: R`The test “first in the box ≤ N + 1” finds this error every time.` }]
]},

{ id: 'l8', lv: 3, title: 'Who was first?', goal: 'Give all members of a room the same order, and still show your own message at once.', b: [
 ['p', R`The question is open. In the same second Mia writes “B?” and Tom writes “C!”. Mia sees B?, C! and Tom sees C!, B?. Then somebody writes “I agree with the first one”. Now the two of them are having different conversations.`],
 ['viz', 's11_first', 'In the second tab, watch Tom’s own message. Why does it move, and why only once?'],
 ['rule', 'One place counts, and the name comes from the phone', R`<b>Order:</b> each room has one place that gives the numbers. All screens sort by this number, and by nothing else.<br>
<b>At once:</b> your own message appears immediately, in grey, at the bottom. It has a <b>name</b> that your phone created (“m-71”).<br>
<b>Joined:</b> when the numbered message returns with this name, it replaces the grey one. It is not added.`],
 ['p', R`<b>Why not sort by time?</b> Every phone has its own clock, and some are minutes wrong. Server clocks differ by milliseconds, and two messages can have the same one (Workbook 06). The time is for the reader: “20:14”. The number is for the order. If a message from an hour in the tunnel arrives, it gets a <b>new</b> number and stands at the end, with a small “written at 19:20”.`],
 ['ex', 'How fast can one room be?', R`The place that gives numbers handles the messages of one room one after the other. Storing one takes 2 ms.`, [
   R`One after the other: at most $1000 / 2 = 500$ messages per second in one room.`,
   R`A pub of 80 people writes perhaps 1 per second. Far away.`,
   R`The final with 600,000 people and an open chat: 5,000 per second. Too many for one place. But also too many for a reader!`,
   R`So no real room needs more. If you must, store in groups: 20 messages in one write give 10,000 per second. Different rooms do not wait for each other at all ✓`]],
 ['p', R`<b>Two messages from the same phone.</b> Tom sends “I think” and then “B”. If they travel on two different HTTP requests, the second can arrive first. On one WebSocket they arrive in order, <b>if</b> the server handles them one after the other. The safe way: the phone sends the next one only when the previous one is confirmed, or gives its own running number, and the room waits for the missing one.`],
 ['p', R`<b>Across rooms</b> there is no order, and nobody misses it. That is the reason why the system can grow: thousands of rooms, each with its own small counter. Where an order between rooms matters (“removed from the team” before “new team photo”), you need more. Unit 4 ends with exactly this case.`],
 ['trap', R`Counting the grey message and the numbered one as two. It happens if the comparison uses the text (“same text, so the same message”), and somebody writes “yes” twice. Use the name from the phone. And keep the known names on the server at least as long as phones may repeat: days, not minutes.`],
 ['ck', { k: 'choice', q: R`Tom’s message is shown in grey, then the line breaks. After reconnecting, his phone sends it again. In the room it now stands twice. What was missing?`, o: [
   [R`A clock that agrees with the server`, false, R`Time does not tell whether two messages are the same.`],
   [R`A name given by the phone that stays the same in the second attempt, and a server that checks it`, true, R`Often a unique index on (sender, name) does the whole job.`],
   [R`A longer time limit before sending again`, false, R`The first one had already arrived. Waiting does not change that.`]],
   hint: R`How could the server know that it is the same wish?`, sol: R`Same name, same message: give back the old number and write nothing.` }],
 ['ck', { k: 'num', q: R`Storing takes 4 ms, and the messages of one room are stored one after the other. How many messages per second can one room take at most?`, a: 250, l: 'messages/s', hint: R`How many times do 4 ms fit into a second?`, sol: R`$1000 / 4 = 250$. For the whole system the limit is far higher: rooms work side by side.` }]
]},

{ id: 'l9', lv: 3, title: 'Who is online?', goal: 'Build the green dot from entries that expire, for people with several devices.', b: [
 ['p', R`A small green dot beside each name. It looks like the easiest feature of the app. “When the line opens, write <i>online</i>. When it closes, write <i>offline</i>.” After the first crash of a server, 50,000 people are online for ever, because nobody was left to write “offline”.`],
 ['rule', 'A sign of life that expires', R`Never store “online”. Store “<b>was alive at 20:14:30, valid for 60 seconds</b>”, and renew it. If nobody renews, it ends by itself. Such an entry with an end is called a <b>lease</b> (Workbook 06).<br><br>
A <b>person</b> is online if <b>at least one</b> device has a valid entry.`],
 ['viz', 's11_lease', 'Find a setting in which the dot blinks although Mia is there. Then open the laptop and let the phone die.'],
 ['p', R`<b>Several devices.</b> With one field per person, the laptop writes “online”, the phone says goodbye and writes “offline”, and Mia, who is typing on the laptop, vanishes. So store one entry per <b>line</b>: (Mia, phone, server A), (Mia, laptop, server C). The dot is computed from all of them.`],
 ['p', R`<b>Blinking.</b> A phone in a train changes between online and offline every few minutes. Each change is a message to all friends. Two brakes: announce “offline” only after a grace time of some 10 to 30 seconds. And separate two things: “the line is open” and “was active in the last 5 minutes”. People care about the second.`],
 ['ex', 'What do the signs of life cost?', R`600,000 lines. Each entry is valid for 60 s and is renewed every 25 s.`, [
   R`One write per line: $600{,}000 / 25 = 24{,}000$ writes per second, only to say “nothing has changed”.`,
   R`Better: the entries belong to a <b>server</b>. Only the server renews its own sign of life: 12 servers, 12 writes every 25 s.`,
   R`Entry of Mia’s phone: “on server A, run 71”. It is valid as long as server A, run 71 is alive. The server finds dead lines by its pings and deletes these entries itself.`,
   R`If the server crashes, its sign ends, and 50,000 entries become invalid together. The writes that remain are real changes: 600,000 lines that live 30 minutes give about 670 per second for opening and closing ✓`]],
 ['p', R`The word “run 71” matters. A restarted server A has the same name and none of the old lines. Without the number of the run, the old entries would come back to life.`],
 ['trap', R`Building something important on the green dot. “Tom is online, so I do not need to send a push message.” The dot is a guess that can be a minute old. Send the message, wait for a confirmation from a device, and ring if none comes.`],
 ['ck', { k: 'choice', q: R`Mia has the app open on a laptop and on a phone. She closes it on the phone, and all her friends see her as offline, although she is writing on the laptop. What is stored wrongly?`, o: [
   [R`One state per person, which the last device overwrites`, true, R`Store one entry per line, and compute the state of the person from them.`],
   [R`The validity is too short`, false, R`She said goodbye properly on the phone. No time limit was involved.`],
   [R`The laptop sends too few heartbeats`, false, R`Its line is healthy.`]],
   hint: R`Who wrote “offline”, and for whom does it speak?`, sol: R`A device may only speak for itself.` }],
 ['ck', { k: 'num', q: R`A phone sends its sign of life every 20 s, and each is valid for 50 s. It dies 5 s after its last sign. For how many seconds after its death does the dot stay green (without grace time)?`, a: 45, l: 's', hint: R`The last sign is valid for 50 s.`, sol: R`$50 - 5 = 45$ s.` }]
]},

{ id: 'l10', lv: 4, title: 'Why presence grows with the square', goal: 'Compute the traffic of green dots, and cut it by asking who is looking.', b: [
 ['p', R`The league opens one large group with 5,000 members. The chat in it is quiet. Still, the connection servers are at their limit. The messages are not texts. They are green dots.`],
 ['rule', 'Everybody tells everybody', R`Each of $n$ people online must hear about the $n - 1$ others. With $c$ changes per person and hour:
$$\text{messages per second} = \frac{n \, (n-1) \, c}{3600}$$
Twice the group, four times the messages. A chat message goes to $n$ people. A round of dots goes to $n^2$.`],
 ['viz', 's11_quad', 'Read the value at 500 and at 5,000 members. Then look at the green curve.'],
 ['ex', 'From harmless to impossible', R`6 changes per person and hour: arriving, leaving, changing the network.`, [
   R`Team of 6: $6 \times 5 \times 6 / 3600 = 0.05$ per second. Nothing.`,
   R`Group of 500: $500 \times 499 \times 6 / 3600 = 416$ per second.`,
   R`Group of 5,000: 41,658 per second. For one group, in which nobody says a word.`,
   R`Check: ten times the people, about a hundred times the messages ✓`]],
 ['p', R`<b>The cure is a question: who is looking?</b> A phone shows perhaps 20 names at once. It does not need to know about the other 4,979. So:`],
 ['p', R`<b>1. Subscribe to what is on the screen.</b> The phone names the 20 people it shows, and changes the list when somebody scrolls. Now the traffic is $n \times 20 \times c$ and grows only in proportion. For 5,000 people: 167 per second, 250 times less.<br>
<b>2. Send a number, not names.</b> “3,112 online” is one small message to everybody, every 10 seconds.<br>
<b>3. Ask in place of listening.</b> Load the state when the list of members is opened, and again every 30 seconds while it is visible.<br>
<b>4. Set a limit.</b> Above 1,000 members there are no live dots. Large chat products use limits of this kind.`],
 ['p', R`<b>The same shape hides in other places.</b> “Mia is typing” in a room of 5,000. “Seen by …” under each message: 5,000 readers of one message create 5,000 confirmations, and each of them for 5,000 people. A round of “me too” hearts. Whenever each member causes something that each member sees, look for the square.`],
 ['p', R`Workbook 02 met a storm when many come back at once. With presence, this storm has a second half: when a server with 50,000 lines crashes, 50,000 people go offline and online again. Each change goes to all their friends. With 100 friends online each, that is 10 million messages about nothing. So the grace time of the last lesson is part of the protection against storms: if somebody is back within 30 seconds, nobody needs to hear of it.`],
 ['trap', R`Counting the average group. 100,000 teams of 6 cause 5,000 messages per second together. One single group of 5,000 causes eight times as many. With a square, the <b>largest</b> group decides, and somebody will create a larger one.`],
 ['ck', { k: 'num', q: R`A group of 200 people online, 3 changes per person and hour. How many messages per second, if everybody hears about everybody? (1 decimal)`, a: 33.2, l: 'messages/s', hint: R`$200 \times 199 \times 3 / 3600$`, sol: R`$119{,}400 / 3600 = 33.2$.` }],
 ['ck', { k: 'choice', q: R`A group grows from 1,000 to 3,000 members online. Each phone subscribes only to the 15 names it shows. How does the traffic of the dots change?`, o: [
   [R`It becomes 9 times larger`, false, R`That is the square, when everybody hears about everybody.`],
   [R`It becomes 3 times larger`, true, R`$n \times 15 \times c$: only the number of phones has grown.`],
   [R`It stays the same, because 15 names are 15 names`, false, R`Per phone, yes. But there are three times as many phones.`]],
   hint: R`Which factor of the product has changed?`, sol: R`One factor is fixed at 15, so what remains is proportional.` }]
]},

{ id: 'l11', lv: 4, title: 'One room, two continents', goal: 'Place the counter of a room, and say who waits for it.', b: [
 ['p', R`A team has three players in Frankfurt and three in Sydney. Light needs time: a message takes about 140 ms from one to the other. You have computing centres in both cities. Where does this room get its numbers?`],
 ['viz', 's11_ocean', 'Compare the slowest pair in the three settings. Which two people have reason to complain about “Frankfurt”?'],
 ['rule', 'One order needs one place', R`<b>One home:</b> each room has a home region that gives the numbers. All see the same order. People far from home wait for a round trip, even for a message to their neighbour.<br>
<b>Two homes:</b> each side accepts by itself. Quick, but two people can both be first. The two lists must be merged later, and messages move on the screen.<br><br>
There is no third way that has both. It is the choice of Workbook 06 (consistency or latency) in a chat window.`],
 ['p', R`For chat, nearly everybody takes <b>one home</b>. Three details make the wait invisible.`],
 ['p', R`<b>Phones connect to the nearest region</b>, never across the ocean. Opening a line needs three round trips (Unit 1). At 30 ms each they take 90 ms, and across the ocean at 300 ms they would take 900 ms. Between the regions, warm lines that are always open carry everything.<br>
<b>Your own message appears at once</b>, in grey (lesson 8). So the sender feels no delay at all.<br>
<b>Things without an order take the short way.</b> “Is typing” goes directly to the neighbours and needs no number.`],
 ['ex', 'What Sydney feels', R`Phone to the nearest computing centre: 15 ms. Across the ocean: 140 ms. The home of the room is Frankfurt.`, [
   R`Frankfurt → Frankfurt: $15 + 15 = 30$ ms.`,
   R`Sydney → Frankfurt: $15 + 140 + 15 = 170$ ms.`,
   R`Sydney → Sydney: $15 + 140 + 140 + 15 = 310$ ms, for two people at the same table.`,
   R`People notice delays in a chat above about half a second, so this is fine. For a shared drawing board it is not: there each stroke is shown at once, and the order is repaired later ✓`]],
 ['p', R`<b>When the home fails.</b> Frankfurt burns. The room must move to Sydney. Messages that were stored in Frankfurt, but not yet copied, are missing. So you must choose again. Either a message counts only when both sides have stored it: no loss, and 140 ms more for everybody in Frankfurt. Or it counts at once, and a disaster costs the last second. Most chats take the second, and say so in their promises.`],
 ['p', R`After the move, Sydney must not continue with a number that Frankfurt has already given to another message. It starts a new <b>epoch</b> (lesson 6), and the old home may no longer accept anything, even when it comes back and still believes that it is the home (fencing, Workbook 06). All phones see the new epoch and load the state again. This is slow and safe, and happens perhaps once a year.`],
 ['trap', R`Choosing the home by where the room was <b>created</b>. A company in Sydney opens an account through a partner in Dublin, and for years all its messages travel around the world. Measure where the members are, and be able to move a room: stop, copy the rest, new epoch, continue.`],
 ['ck', { k: 'num', q: R`Phone to the nearest centre: 20 ms. Between the two centres: 90 ms one way. The room’s home is in A. After how many ms does a message from a person in B reach another person in B?`, a: 220, l: 'ms', hint: R`Phone → B → A → B → phone.`, sol: R`$20 + 90 + 90 + 20 = 220$ ms.`, miss: [[40, R`Then B would have given the number by itself.`], [130, R`The message must also travel back from A.`]] }],
 ['ck', { k: 'choice', q: R`A team wants: the same order for everybody, always, and never more than 50 ms delay for anybody, with members on two continents 140 ms apart. What do you answer?`, o: [
   [R`A faster database in both regions makes it possible`, false, R`The time is lost on the way, not in the database.`],
   [R`Not possible: whoever is far from the place that decides must wait for the way there and back`, true, R`You can hide the wait: show your own message at once, and correct the position later.`],
   [R`Exact clocks in both regions solve it`, false, R`Exact clocks let you sort later. But to know that nothing earlier is still on its way, you must wait for the other side.`]],
   hint: R`Can Sydney know what Frankfurt decided 10 ms ago?`, sol: R`No information gets from Sydney to Frankfurt through a cable in less than 80 ms, and an order is information about both sides.` }]
]}
],
practice: [
 [1, R`Draw (or describe) the way of a chat message from Mia (server A) to Tom and Ida (both on server B), with a post office and a store. Number the steps, and say which steps may fail without losing the message.`, R`What must be done before Mia gets a confirmation?`, R`1. Mia’s phone → server A, with a name given by the phone. 2. A → room or message service: check the right, give the number, <b>store</b>. 3. Confirmation to Mia with the number. 4. To the post office with the name of the room. 5. One copy to B, one to A (for Mia’s other devices). 6. B → Tom, B → Ida.<br>After step 2 everything may fail: the number in the heartbeat or the next message shows the gap. If step 1 or 2 fails, Mia gets no confirmation, and her phone sends again with the same name.`],
 [1, R`A server crashes with 40,000 lines. For each of these, say how it is cleaned up: the lines, the subscriptions at the post office, the entries for “online”, the messages in the lists of the slow readers.`, R`Who could do it, when the server itself is dead?`, R`<b>Lines:</b> the phones notice it by missing answers to their own test message and open new ones after a random time.<br><b>Subscriptions:</b> the post office sees that the connection to this server is dead, or its lease ends, and removes them all.<br><b>Online:</b> the entries belong to “server A, run 71”. Its sign of life ends, and they become invalid.<br><b>Waiting messages:</b> gone, and no harm: they are in the store, and the phones ask from their last number.<br>The pattern: nothing waits for the dead one to clean up after itself.`],
 [2, R`A room has 25 members on 30 servers, scattered by chance. On how many servers does it live on average? And 10,000 such rooms with one message every 20 seconds each: how many copies per second leave the post office, and how many arrive at each server?`, R`$30 \cdot (1 - (29/30)^{25})$`, R`$(29/30)^{25} = 0.4285$, so $30 \times 0.5715 = 17.1$ servers.<br>Messages: $10{,}000 / 20 = 500$ per second. Copies: about 8,570 per second. Per server: 286.<br>With the megaphone each server would get 500. So here subscriptions save less than half. For medium rooms and few servers, the simple megaphone is a serious candidate.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def on_open(line, last):
    for m in store.after(room, last):
        line.send(m)
    subscribe(room, line)</code></pre> When does a message get lost, and how do you repair it with the fewest changes?`, R`What happens between the last row read and the subscription?`, R`A message that is stored after the query and before <code>subscribe</code> is in neither. It is found only when a later one arrives, if the phone checks numbers at all.<br>Repair: subscribe first, with the live messages going into a box. Then read the store after <code>last</code> and send. Then send from the box only numbers above the last one sent. Then switch to direct sending.<br>If the phone already drops doubles and asks for gaps, it is even simpler: subscribe first, then read, and let the phone put things in order. Overlap is harmless, a hole is not.`],
 [2, R`The numbers of messages come from an automatic counter of the database, one for all rooms. Which of the four rules of lesson 5 still work? What would you change?`, R`What can the phone conclude from “881, then 902”?`, R`Dropping doubles works: a smaller or equal number is old. Sorting works. The newest number in the heartbeat works, if it is the newest number <b>of this room</b>.<br>Finding a gap does not work: 902 after 881 is normal, since the numbers in between belong to other rooms or to cancelled transactions.<br>Change: each message also carries the number of its predecessor in the same room (“902, before me 881”). Then a phone with 881 knows that nothing is missing, and one with 870 knows that it must ask. Or a counter per room, raised in the same transaction.`],
 [3, R`600,000 phones are each in 3 rooms. After the failure of a zone, 200,000 return within 40 s. 90% can continue (20 messages of 400 bytes on average), 10% load the state (80 KB, 12 ms of database time). Compute the bytes per second and the number of busy database cores. How would the numbers look if nobody could continue?`, R`200,000 in 40 s is 5,000 per second.`, R`Per second 5,000 returns: 4,500 continue ($4{,}500 \times 8\,\text{KB} = 36$ MB/s), 500 load ($500 \times 80\,\text{KB} = 40$ MB/s). Database: $500 \times 0.012 = 6$ cores.<br>If nobody can continue: $5{,}000 \times 80\,\text{KB} = 400$ MB/s and $60$ busy cores.<br>So the memory of the last ten minutes in the room servers decides whether the database survives the return. A strong answer adds: the room servers of the failed zone have lost their memory! Their rooms start with an empty list, so keep a copy in a second zone, or let the new room server first load the last minutes from the store, once per room and not once per phone.`],
 [3, R`Design “Mia is typing…”. How often is it sent, how does it end, what happens if the last message is lost, and what do you do in a room of 5,000?`, R`Think of a lease.`, R`While she types, the phone sends “typing” at most every 3 s. Each is valid for 5 s on the receiver’s side. If none follows, the text disappears by itself. So there is no “stopped typing” that could get lost. When her message arrives, it is removed at once.<br>Not stored, no number, dropped first when a line is slow.<br>In a room of 5,000: with 1% typing, that is 50 people × 5,000 listeners / 3 s = 83,000 messages per second. So switch it off above some 50 or 100 members, or send “several people are typing” once per room every few seconds.<br>What a weak answer misses: the end by time on the <b>receiver</b>.`],
 [3, R`Support reports: “My message has jumped up two lines after sending.” Is this a bug? Explain it to the support team in three sentences, and name two ways to make it rarer.`, R`What did the phone know when it showed the grey message?`, R`No. The phone showed the message at the bottom, in grey, before it knew its number. Two messages that the room had accepted <b>after</b> it reached the phone earlier than the confirmation, and they were shown above the grey one. When the number came, the message took its true place, two lines higher, and it will not move again.<br>Rarer: send the confirmation on the same ordered way as the messages, so that number 881 always reaches the phone before 882 and 883. And shorten the time to the number: nearest region, one round trip, no slow work before the number is given.<br>A weak answer proposes to sort by the clock of the phone. That makes the jumps permanent differences between screens.`],
 [4, R`Prove or disprove: “If the live channel delivers in order and without loss, and I load the state <b>twice</b> (once before subscribing, and once directly after), then I do not need numbers.”`, R`What can happen between the second reading and the changes that are already on their way?`, R`Disproved. After the second loading, no change is missing: everything up to the loading is in the state, and everything later comes on the channel. But there may be changes that are <b>in the state and also</b> still on their way in the channel. Without numbers you apply them twice. For “set points to 31” this is harmless in the end, although an old value can appear for a moment (31, then 30, then 31). For “plus one”, or “add message”, it is wrong for ever.<br>Example: subscribe; change X (+1) is written and sent; state is loaded, contains X; the message X arrives: +1 again.<br>So you need numbers, or changes that can be repeated without harm <b>and</b> in order. A strong answer notes that the first loading was useless: only the second one counts, so it is the method of lesson 7 without the numbers.`],
 [4, R`A room’s home moves from Frankfurt to Sydney while messages are arriving. Write the steps so that no confirmed message is lost, no number is used twice, and the pause is short. Then compute the pause with 140 ms one way.`, R`One moment must exist from which only the new home gives numbers. Copy most things before it.`, R`<b>Before:</b> Sydney copies the whole history and follows the log. No pause.<br><b>1.</b> The control service writes “room Owls: moving, next epoch 5, home Sydney”.<br><b>2.</b> Frankfurt stops giving numbers for this room. It refuses new messages with “home is moving to Sydney, try there”, and notes its last number, say 9,214.<br><b>3.</b> It sends “the last one is 9,214” to Sydney. Sydney waits until it has everything up to 9,214.<br><b>4.</b> Sydney opens the room with epoch 5, continuing at 9,215. (Because the end is known, phones can continue. After a disaster without step 3 they would have to load the state.)<br><b>5.</b> From now on, Frankfurt passes on whatever still arrives.<br>Pause: from step 2 to step 4 one way, 140 ms, plus the rest of the log. For a sender in Frankfurt it looks like one slow message of about 400 ms.<br>Safety: if Frankfurt does not hear step 1 (network cut), Sydney must not begin until Frankfurt’s right to give numbers has ended for certain, for example because its lease has run out. A weak answer lets both work for a moment.`]
]});
}
