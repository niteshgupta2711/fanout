{
COURSE.push({ id: 'c8', num: '8', title: 'The last piece in stock', blurb: 'Five hundred signed records, two hundred thousand fans, eight o’clock sharp. Everything from this workbook at once, and then two interviews.', lessons: [

{ id: 'l1', lv: 1, title: 'Two buyers, one record', goal: 'Sell the last piece exactly once, with one statement.', b: [
 ['p', R`A small shop sells 500 signed records of a famous band. On Friday at 20:00 the sale starts, and 200,000 fans are waiting. Let us begin at the end: <b>one</b> record is left, and Ana and Ben press “buy” in the same moment.`],
 ['viz', 's08_race', 'Three scenes. In the first one, both see “1 left”, and both are right. Where does it go wrong?'],
 ['p', R`The program looks (“1 left”), thinks (“good, more than zero”), and writes (“0 left”). Between the look and the write, somebody else has looked. This is the oldest mistake in shops, and it is easy to measure. In <code>python3 lab.py stock</code>, eight threads try 80 purchases of 20 pieces. With “look, think, write”, up to 80 were sold, and the table still said that 10 pieces were left.`],
 ['rule', 'One statement that decides', R`<pre class="code"><code>UPDATE stock SET free = free - 1
 WHERE sale = 7 AND free &gt; 0;</code></pre>Read the number of changed rows. <b>1:</b> you have a piece. <b>0:</b> sold out.<br><br>The database locks the row for the change. A second buyer waits for some milliseconds, and then the condition is checked <b>again</b> with the new value. In the lab: 20 pieces, 20 sold, with the same eight threads.`],
 ['p', R`<b>A second lock on the door.</b> Add a rule to the table itself: <code>CHECK (free &gt;= 0)</code>. If a colleague writes a careless statement next year, the database refuses, loudly. And write the order in the <b>same</b> transaction as the counter. A counter that went down without an order is a piece that nobody owns and nobody can buy.`],
 ['ex', 'Ana presses twice', R`Her phone shows nothing for two seconds, so she presses again.`, [
   R`Two requests arrive, both correct. The conditional update gives her <b>two</b> records. The counter is fine, Ana is not.`,
   R`So the request carries a name that the phone made <b>before</b> the first press: <code>order 5f3a</code>. It is the primary key of the order.`,
   R`The second request finds the name and returns the <b>first</b> answer (Unit 1).`,
   R`And “one per person” is a rule of its own: <code>UNIQUE (sale, person)</code>. It also holds when she uses her phone and her laptop ✓`]],
 ['trap', R`The number on the product page. “3 left!” is a picture of the past, from a cache, some seconds old. That is all right. It decides nothing. Problems begin when the program believes its own page and sells on the word of it.`],
 ['ck', { k: 'choice', q: R`A colleague protects the sale with <code>SELECT free … </code>, an <code>if</code> in the program, and then <code>UPDATE stock SET free = 4</code> (the number that he has calculated). 5 pieces, 3 buyers at the same moment. What can happen?`, o: [
   [R`One buyer gets a piece, and the other two get an error`, false, R`Nothing in this code produces an error.`],
   [R`Three orders exist, and the table says that 4 are left`, true, R`All three read 5 and write 4. Two sales have left no trace in the counter.`],
   [R`The table says 2, because each update subtracts one`, false, R`It would, with <code>free = free - 1</code>. Here everybody writes the number 4.`],
   [R`The database notices that the value has changed and repeats the updates`, false, R`Under the usual isolation level it does not. It was never told that the 4 depends on the 5.`]],
   hint: R`What does each of the three read? What does each write?`, sol: R`Lost updates. Even a stock that is far from zero becomes wrong.` }],
 ['ck', { k: 'num', q: R`40 pieces are left. 100 different people send one correct request each, 10 of them press twice (same order name). The program uses the conditional update and the order name. How many orders exist at the end?`, a: 40, l: 'orders', hint: R`Do the repeated presses take pieces?`, sol: R`The repeated ones are recognised. 100 people want a piece, 40 get one.` }]
]},

{ id: 'l2', lv: 2, title: 'Mine for ten minutes', goal: 'Reserve before paying, and keep one equation true through every change.', b: [
 ['p', R`Paying takes time: card number, the bank’s app, a code. If you take the piece only <b>after</b> the payment, two people pay for one record. If you take it <b>before</b>, somebody who closes the window blocks it for ever. The answer lies between: a <b>reservation</b> with an end. “This one is yours until 20:14.”`],
 ['rule', 'The equation', R`At every moment, in every state of the table:<br><br><b>free + held + sold = 500</b><br><br>Each change moves a piece from one box to another, inside <b>one</b> transaction. Nothing creates a piece, nothing destroys one. If the sum is not 500, somebody has made a mistake, and a check every minute finds it before the customers do.`],
 ['viz', 's08_hold', 'Follow the three boxes. In which line could a piece be created out of nothing, if the condition were missing?'],
 ['p', R`A reservation has four states: <code>held</code>, and then one of <code>sold</code>, <code>cancelled</code>, <code>expired</code>. The last three are final. Every change asks for the old state:`],
 ['p', R`<pre class="code"><code>UPDATE holds SET state = 'sold'
 WHERE id = 'h9' AND state = 'held'
   AND until &gt; now();</code></pre>`],
 ['p', R`One row: sold. No row: something else was quicker. This single line is the judge between the buyer and the clock. It does not matter how many programs try to change the reservation, or how often: only one change can win.`],
 ['p', R`<b>Who ends a reservation?</b> The time does. A cleaner that runs every 30 seconds only <b>tidies up</b>: it moves pieces from held to free. If the cleaner is late, pieces lie around for a while, and you sell a little too slowly. You never sell too much. And if a buyer meets “0 free”, let the program look for expired reservations at once, before it says “sold out”.`],
 ['ex', 'How long should a reservation last?', R`500 pieces. 60% of the reservations end in a purchase, 40% are left lying.`, [
   R`First round: 500 reserved, 300 sold, 200 come back after the time has run out.`,
   R`Second round: 200 reserved, 120 sold, 80 back. Third: 48 sold, 32 back. Fourth: 19 sold, 13 back.`,
   R`With 10 minutes per round, the sale is nearly over after 40 minutes. With 30 minutes, after two hours, and all this time the page says “perhaps something comes back”.`,
   R`So: as short as an honest payment allows. For a card with a code from the bank that is about 5 to 10 minutes ✓`]],
 ['trap', R`The countdown in the browser as the judge. The clock of the phone is wrong, the network is slow, and anybody can change the page. The countdown is a <b>courtesy</b>. The server decides, with its own clock, in the statement above. If you want to be kind, show 9 minutes and allow 10.`],
 ['ck', { k: 'num', q: R`Total 500. The table says: 120 free, 260 sold. 150 reservations have the state <code>held</code>, and for 35 of them the time is over, but the cleaner has not come yet. How many pieces are wrong in the books?`, a: 30, l: 'pieces', hint: R`Expired but not cleaned still counts as held.`, sol: R`$120 + 260 + 150 = 530$. That is 30 too many. The 35 are no excuse: they are still held.`, miss: [[5, R`You have taken away the 35. But they have not been given back to “free” yet, so they still count as held.`]] }],
 ['ck', { k: 'choice', q: R`The cleaner runs on two machines at the same time. Both find the expired reservation h9. What prevents that two pieces are given back?`, o: [
   [R`The change checks the old state, and only a changed row gives back a piece`, true, R`The second cleaner changes 0 rows, and so gives back 0 pieces.`],
   [R`Both cleaners use the same clock of the database, so they agree on the time`, false, R`They agree that it has expired, and both give a piece back.`],
   [R`The rule <code>CHECK (free &gt;= 0)</code> in the table, which refuses every wrong number`, false, R`Here “free” becomes too large, not too small.`],
   [R`Nothing: only one cleaner may ever run, chosen by a leader election`, false, R`An election can fail while the old leader is only frozen. The condition is simpler and safe.`]],
   hint: R`How many rows does the second update change?`, sol: R`Give back as many as you have changed. Not as many as you have found.` }]
]},

{ id: 'l3', lv: 3, title: 'The money that comes too late', goal: 'Bring payment and stock together again, whatever the order in which their answers arrive.', b: [
 ['p', R`Ben pays at 20:13:58. The bank thinks for a while. The answer “paid” reaches you at 20:14:09, nine seconds after his reservation has ended. The piece already belongs to Cleo. Ben has paid for nothing. No clever program can prevent this case, because the bank is another system with another clock. But you can decide now what happens then.`],
 ['viz', 's08_late', 'Four endings. In which of them does a person have to help?'],
 ['rule', 'Four answers, four ways', R`<b>Refused:</b> cancel the reservation at once. Somebody else gets the piece.<br><b>Unknown</b> (no answer): do <b>not</b> treat it as refused. Ask the bank, with the same payment name, until you know.<br><b>Paid, in time:</b> held → sold.<br><b>Paid, too late:</b> try to take a free piece. If there is none, give the money back, automatically, and say so in the same minute.`],
 ['p', R`<b>Better: two steps with money.</b> Card payments know a difference between <b>authorise</b> (the money is held for you) and <b>capture</b> (you collect it). So: authorise, then held → sold in your database, then capture. If the piece is gone, you release the authorisation. The customer sees no payment and no refund, only a line that disappears. Capture is repeated until it works (Unit 6: only forward from here on).`],
 ['ex', 'The timing in numbers', R`The reservation lasts 10 minutes. The bank answers within 3 s in 99% of the cases, and within 60 s in 99.99%.`, [
   R`Close the “pay” button after 9 minutes. A payment that began at 8:59 has 61 s left.`,
   R`So at most 1 in 10,000 of the last-minute payments comes too late. With 500 purchases, you will probably never see it.`,
   R`With 5 million purchases per year, you see it every week. Then it must run without a person.`,
   R`And the record of the case is complete: payment p8, too late by 9 s, returned at 20:14:10 ✓`]],
 ['p', R`<b>Compare the books every night.</b> Take the list of the bank and the list of your orders, and look for three kinds of rows: money without an order, orders without money, and different amounts. This is <b>reconciliation</b>. It finds what all other protections have missed, also mistakes in your own code. A shop without it hears of its mistakes from its customers. (Payments in depth: Workbook 16.)`],
 ['trap', R`Extending the reservation “while the payment is running”, without an end. Bots find out soon: start a payment, never finish it, and the piece is blocked for hours. An extension is fine once, short, and with a limit.`],
 ['ck', { k: 'choice', q: R`The call to the bank ends with a timeout. The reservation has 4 minutes left. What do you do?`, o: [
   [R`Cancel the reservation, because the payment has failed`, false, R`You do not know that. Perhaps the money is taken.`],
   [R`Send a new payment with a new name, so that nothing is mixed up`, false, R`Perhaps the customer then pays twice.`],
   [R`Ask for the result, or repeat the call with the same name`, true, R`The name makes both harmless. Meanwhile the reservation protects the piece.`],
   [R`Mark the piece as sold, and hope for the best`, false, R`Then you send a record that perhaps nobody has paid for.`]],
   hint: R`Is a timeout a “no”?`, sol: R`Unknown is a third answer. It asks for a question, not for a guess.` }],
 ['ck', { k: 'choice', q: R`Which row is the most urgent one when you compare the books in the morning?`, o: [
   [R`An authorisation of yesterday that was never captured, order cancelled`, false, R`It ends by itself after some days. Release it, but nobody has lost money.`],
   [R`Money captured from Ben, and there is no order with this payment name`, true, R`A customer has paid and gets nothing, and he does not even have an order that he could ask about.`],
   [R`An order in the state “sold” whose capture has been repeated for 2 minutes`, false, R`It is still working. Look again later.`],
   [R`Two reservations of the same person, both expired`, false, R`Nothing has happened to anybody.`]],
   hint: R`Who has lost something, and does not know why?`, sol: R`Money without an order: return it or build the order, today.` }]
]},

{ id: 'l4', lv: 3, title: 'One row, one line', goal: 'Calculate how fast a single counter can be sold, and what that means for everybody behind it.', b: [
 ['p', R`All 500 records stand in <b>one row</b>. A row can be changed by one transaction at a time. The others wait in a line, and the next one may start only when the one before has committed. So the speed of the sale does not depend on the number of your servers, but on one number: <b>how long each buyer holds the lock</b>.`],
 ['viz', 's08_hotrow', 'Move the stock statement from the front to the back of the transaction. Then put the bank inside.'],
 ['rule', 'The ceiling of a hot row', R`<b>sales per second ≤ 1 ÷ (time from the update of the row to the end of the commit)</b><br><br>So: do everything else <b>before</b>, take the hot row <b>last</b>, commit at once. And never wait for another system while you hold it.`],
 ['ex', 'Three orders of the same work', R`Five statements, 1 ms on the network for each, 1 ms for the commit message, 2 ms to write it to the disk.`, [
   R`Stock first, then four other statements: the lock is held for $4 + 1 + 2 = 7$ ms: 143 sales per second.`,
   R`Stock last: $1 + 2 = 3$ ms: 333 per second. The same work in another order.`,
   R`With a call to the bank (800 ms) after the update: 807 ms: 1.24 per second. The 500 records need almost 7 minutes, and the database looks “idle”.`,
   R`All in one stored procedure, one trip over the network: the lock is held for 2 ms and a little: up to 500 per second ✓`]],
 ['p', R`For 500 records this is easily enough: at 333 per second, all are reserved after 1.5 s. The problem is not the 500. It is the other 199,500. While the row is busy, each of them holds a connection and waits. A database with 200 connections is full after a moment, and then the <b>rest</b> of the shop stands still as well.`],
 ['p', R`After the last piece, things become easy again: <code>free &gt; 0</code> is false, nothing is changed, no lock is needed. Still, 199,500 people ask. So as soon as somebody gets “0 rows”, write a sign into the cache: “sale 7: sold out”. The front servers read the sign and answer by themselves. If a reservation comes back, the sign is taken down again. The sign may be a second late. It protects, it does not decide.`],
 ['p', R`How large can this get? Alibaba reported a peak of 583,000 orders per second on its shopping day in 2020. Nobody does that with one row. But it was not one product either: spread over millions of products, most rows are quiet, and only a few are hot. Treat these few in a special way, and leave the rest simple.`],
 ['trap', R`More servers for a hot row. With 10 servers, 200 transactions wait for the lock. With 100 servers, 2,000 wait, the database must manage them all, and each sale becomes <b>slower</b>. In front of a hot row you want fewer guests, not more. (The curve of this: Unit 3, lesson on more workers.)`],
 ['ck', { k: 'num', q: R`After the update of the stock row, a transaction runs 2 more statements (1.5 ms each on the network), sends the commit (1.5 ms), and the commit takes 3.5 ms on the disk. How many sales per second are possible at most? Round to a whole number.`, a: 125, l: 'per second', hint: R`Add the times during which the lock is held.`, sol: R`$2 \times 1.5 + 1.5 + 3.5 = 8$ ms. $1000 / 8 = 125$.` }],
 ['ck', { k: 'choice', q: R`Which change makes a hot row <b>faster</b>?`, o: [
   [R`A larger pool of connections, so that more buyers get in at once`, false, R`More guests in the same line.`],
   [R`A read replica that answers a part of the buyers’ questions`, false, R`The changes still go through the one row in the primary.`],
   [R`Checking the address and writing the order before the stock statement`, true, R`This work no longer happens under the lock.`],
   [R`An index on the column <code>free</code>, so that the row is found faster`, false, R`The row is found by its key already. The index would have to be changed at every sale, too.`]],
   hint: R`What shortens the time between the update and the commit?`, sol: R`Late in, early out.` }]
]},

{ id: 'l5', lv: 4, title: 'Ten drawers and the last piece', goal: 'Split a hot counter, and handle the moment when some drawers are empty and others are not.', b: [
 ['p', R`Another sale: 2 million concert tickets without seat numbers, all of the same kind. One row at 500 sales per second needs 4,000 seconds, more than an hour. So split the row: ten rows with 200,000 tickets each, ten <b>drawers</b>. Each buyer draws from a random one. Ten locks, ten times the speed: 400 seconds.`],
 ['viz', 's08_drawers', 'Run it with “one drawer only”. When does the first buyer hear “sold out”, and how many pieces are still there?'],
 ['p', R`At the beginning this is perfect. At the end it is wrong: Ana’s drawer is empty, she hears “sold out”, and one second later Ben gets a ticket from another drawer. In the lab, with 500 pieces in 10 drawers, <b>92 pieces were still there</b> on average when the first buyer was sent away. 114 buyers per sale got a wrong “no”.`],
 ['rule', 'Splitting is easy, ending is hard', R`<b>1. Look further.</b> If your drawer is empty, try the others, each in turn. “Sold out” only when all are empty.<br><b>2. Join at the end.</b> When less than, say, 5% is left, put everything back into <b>one</b> row. The rush for that one is a problem again, so do it with a door in front (next lesson).<br><b>3. Never split</b> what is small. 500 records are sold in 1.5 s from one row.`],
 ['ex', 'Who tries the others, and in which order?', R`Drawer 4 is empty. The program tries 5, 6, 7, …`, [
   R`Everybody whose drawer is empty goes to the <b>next</b> one. So drawer 5 gets double visits, is empty sooner, then drawer 6 gets three times as many. The crowd rolls like a wave.`,
   R`Better: go through the others in a random order. The load stays spread.`,
   R`Do not hold one drawer’s lock while you wait for another. Each try is a transaction of its own.`,
   R`And remember empty drawers for some seconds, so that not everybody knocks at closed doors ✓`]],
 ['p', R`<b>Another cut: give away portions.</b> Each of 20 front servers takes 100 pieces at once from the database, as its own small stock, and sells them from its memory. The database is asked once per 100 sales. This is very fast. The price: if a server dies, its portion is lost until somebody counts, so each portion is a <b>reservation</b> with an end, just like that of a buyer. Shops do the same with different countries or warehouses.`],
 ['p', R`The same idea helps every counter that everybody wants to change: likes, visits, the number of open jobs (Workbook 03 calls it a split counter). If you only <b>add</b>, there is no ending and no difficulty. Difficult is only the lower limit: “not below zero” is a promise about the <b>sum</b>, and no drawer knows the sum.`],
 ['trap', R`A total on the page that is made from ten reads one after the other. While you read drawer 9, drawer 2 has changed. For the page this is fine (“about 1,200 left”). For the decision “close the sale” it is not. Close with a statement on each drawer, and count when all are closed.`],
 ['ck', { k: 'num', q: R`900,000 vouchers, one row manages 400 sales per second. The whole stock must be able to go out in 5 minutes. How many drawers do you need at least?`, a: 8, l: 'drawers', hint: R`Sales per second needed, divided by 400, rounded up.`, sol: R`$900{,}000 / 300 = 3000$ per second. $3000 / 400 = 7.5$: 8 drawers. In practice more, because they are never evenly busy.`, miss: [[7.5, R`Half a drawer does not exist.`]] }],
 ['ck', { k: 'choice', q: R`What is the <b>smallest</b> change that stops the wrong “sold out”, without making the normal case slower?`, o: [
   [R`Check the sum of all drawers before each sale`, false, R`Ten reads for each sale, also in the first minute, when nobody needs it.`],
   [R`If the chosen drawer is empty, try the others in a random order`, true, R`In the normal case one statement, as before. Only at the end some more.`],
   [R`Refill the empty drawers from the full ones once every hour by a job`, false, R`An hour is a long time at the end of a sale.`],
   [R`Use twenty drawers in place of ten, so that each one is smaller`, false, R`With smaller drawers, the first one is empty even earlier.`]],
   hint: R`When is the additional work really needed?`, sol: R`Pay only when the drawer is empty.` }]
]},

{ id: 'l6', lv: 3, title: 'A door in front of the shop', goal: 'Protect the shop with a waiting room, and choose a rule that is fair to people with a slow network.', b: [
 ['p', R`20:00:00. 200,000 people press the button within three seconds. The shop can serve 2,000 at the same time. You can let everybody in, and nobody buys anything, because everything breaks. Or you put a <b>door</b> in front: a simple page that hardly costs anything, where people wait, and from which some go in at a time.`],
 ['rule', 'The waiting room', R`<b>1.</b> A light page on a CDN. It can take millions, because it asks the shop nothing.<br><b>2.</b> Everybody gets a <b>signed</b> ticket (number, time, sale). It cannot be forged, and it is not worth anything twice.<br><b>3.</b> The door opens for as many as the shop can carry: people inside = people per second × seconds inside (Little, Unit 3).<br><b>4.</b> Inside, the ticket is valid for some minutes. Without a ticket, the front servers send you back, before anything expensive happens.`],
 ['p', R`A place in the waiting room is a promise about <b>entrance</b>, not about a record. Say this clearly on the page. The stock still decides alone. And when the last piece is gone, tell the whole room <b>at once</b>. Letting 190,000 people wait for an hour for nothing is the worst part of many sales.`],
 ['h', 'Who goes first?'],
 ['viz', 's08_door', 'Compare “first come, first served” with the draw. Who gets the 500 records?'],
 ['p', R`“First come, first served” sounds fair. On the internet it means: fast networks before slow ones, cities before villages, and programs before people. The first 500 requests arrive within some milliseconds, and hardly a human being is among them. Fairer: everybody who comes before 20:05 takes part, and then the order is <b>drawn by lot</b>. Now a millisecond is worth nothing. And since nobody has to press at exactly 20:00:00, the wave is gone as well.`],
 ['p', R`<b>Programs that buy.</b> A draw counts entries, so whoever has 10,000 accounts has 10,000 lots. No single trick helps, but several hurdles together make it expensive: accounts must be older than the announcement of the sale; one lot per person, checked by telephone number or payment card; one record per delivery address; and look again <b>after</b> the sale. You have days until the parcels leave. Cancelling 80 suspicious orders and offering them to the next in line is easier than recognising a program within 50 ms.`],
 ['ex', 'How fast may the door open?', R`The shop can carry 2,000 people. One person stays inside for 4 minutes on average.`, [
   R`Little: $2000 = \text{rate} \times 240$ s, so 8.3 people per second.`,
   R`In 5 minutes, 2,500 people get in. If 40% buy, 1,000 want a record: more than there are.`,
   R`So the door will be open for a few minutes only. For 197,000 people the sale takes place in the waiting room.`,
   R`Conclusion: with 500 pieces, a draw <b>before</b> the sale is kinder than any line. Draw 1,300, write to them, and send the others home early ✓ Why 1,300? Next lesson.`]],
 ['trap', R`Protecting the page, but not the API behind it. The waiting room is a pretty page, and the programs call <code>POST /orders</code> directly. The ticket must be checked where the order is created, on every way that leads there: web, app, partner.`],
 ['ck', { k: 'num', q: R`The shop can carry 6,000 people at once. A visit lasts 5 minutes on average. How many people per second may the door let in?`, a: 20, l: 'per second', hint: R`Rate = people inside ÷ time inside in seconds.`, sol: R`$6000 / 300 = 20$.` }],
 ['ck', { k: 'choice', q: R`20,000 programs and 180,000 people take part in a draw for 500 records, one lot each. How many records go to programs on average, and what lowers this number most?`, o: [
   [R`About 50. Fewer lots for programs: one per checked person`, true, R`$500 \times 20{,}000 / 200{,}000 = 50$. The number of their lots is the only thing that counts.`],
   [R`About 500, because programs are faster. A faster network for people`, false, R`In a draw, speed does not matter.`],
   [R`About 50. A shorter time to take part`, false, R`This would keep away slow people, not programs.`],
   [R`None, because a draw is random`, false, R`A program with a lot has the same chance as a person.`]],
   hint: R`What share of the lots do they have?`, sol: R`10% of the lots, 10% of the records. So make it hard to get many lots.` }]
]},

{ id: 'l7', lv: 4, title: 'How many may go in?', goal: 'Choose the number of invitations when only some of them lead to a purchase.', b: [
 ['p', R`You have 500 records and know from earlier sales: 40% of those who get in really buy. The first idea: invite $500 / 0.4 = 1250$. Then you sell 500 <b>on average</b>. But an average is not a promise. Sometimes 480 buy, sometimes 520. In the first case 20 records are left over, in the second one 20 people stand at an empty shelf.`],
 ['viz', 's08_letin', 'Begin with 1,250. How often do records remain? Then find the number at which this happens in about one of a hundred sales.'],
 ['rule', 'Average and spread', R`If $n$ people decide <b>independently</b> and each buys with probability $p$, then<br>the average is $np$, and the typical distance from it (standard deviation) is $\sqrt{np(1-p)}$.<br><br>In about 98 of 100 sales, the number lies above $np - 2\sqrt{np(1-p)}$. Choose $n$ so that this value reaches your stock.`],
 ['ex', 'The number for the records', R`$p = 0.4$, 500 pieces. Checked with <code>python3 lab.py stock</code>.`, [
   R`$n = 1250$: average 500, spread $\sqrt{1250 \times 0.4 \times 0.6} \approx 17.3$. Pieces remain in 49% of the sales.`,
   R`$n = 1300$: average 520, spread 17.7. Pieces remain in 12%, and 21 people come in vain on average.`,
   R`$n = 1350$: average 540, spread 18. Pieces remain in 1.2%, 40 people come in vain.`,
   R`So each further bit of safety for the shop is paid by disappointed people. Somebody must choose the number, and it is a business decision, not a technical one ✓`]],
 ['p', R`<b>Better: in waves.</b> Invite 1,150. On average 460 buy, and almost never more than 500, so hardly anybody comes in vain. About 40 pieces remain. Now invite $40 / 0.4 = 100$ more, and so on. Each wave is smaller, and so is its spread. It takes longer: three rounds of reservations. Waves are the best method whenever you have the time. The door of the last lesson does this by itself, if its speed follows the number of <b>free</b> pieces.`],
 ['p', R`<b>When people do not decide independently.</b> Four friends buy together or not at all. The average stays the same, but the spread <b>doubles</b>: instead of 1,300 single throws, you now have 325 throws that count four each. At $n = 1300$, pieces now remain in 27% of the sales, not 12%. The same happens if the bank is down for a minute: then nobody buys. Models with independent people always look too good.`],
 ['p', R`And if you <b>sell</b> more than you have, on purpose? Airlines do it, because some passengers never come. It works if the thing can be replaced (another flight, some money). A signed record cannot be replaced. So ask: what do I have to do for the one who gets nothing, and what does it cost?`],
 ['trap', R`Taking $p$ from last year. Last year the record cost 30 dollars, now 80. Measure $p$ in the first wave of the <b>same</b> evening, and calculate the second wave with it.`],
 ['ck', { k: 'num', q: R`900 people are invited, and each buys with probability 0.2, independently. What is the standard deviation of the number of buyers?`, a: 12, l: 'people', hint: R`$\sqrt{n p (1-p)}$`, sol: R`$\sqrt{900 \times 0.2 \times 0.8} = \sqrt{144} = 12$. The average is 180, so nearly always between 156 and 204.` }],
 ['ck', { k: 'choice', q: R`A theatre has 180 seats left, $p = 0.2$ per invitation. It invites 900 people at once. What will happen?`, o: [
   [R`All 180 seats are sold, because 900 × 0.2 = 180`, false, R`Only on average.`],
   [R`In about half of the cases, seats remain, usually fewer than 25`, true, R`180 is the average. The spread is 12, and two spreads are 24.`],
   [R`In nearly all cases, seats remain, because 80% do not buy`, false, R`The 80% are already in the calculation.`],
   [R`Nothing can be said without the names of the people`, false, R`About one person, nothing. About 900, quite a lot.`]],
   hint: R`Where does the average lie, compared with the number of seats?`, sol: R`If the average is equal to the stock, it is like throwing a coin: too few or too many.` }]
]},

{ id: 'l8', lv: 4, title: 'Where does the truth live?', goal: 'Use a fast counter in front of the database without selling anything twice when it fails.', b: [
 ['p', R`A counter in Redis answers more than 100,000 times per second. Compared with this, 333 sales per second from the database look poor. So many shops count in Redis: <code>DECR stock:7</code>, and if the result is not negative, you have a piece. It is correct, as long as nothing breaks. The interesting question is what happens in the minute after.`],
 ['viz', 's08_truth', 'First the counter alone, with a failover. Then the counter as a gate, with the truth behind it.'],
 ['p', R`Redis answers <b>before</b> its copy has the change (asynchronous replication, Workbook 04). The leader says “470 left” to Ana and dies. The copy takes over. Its last news was “473 left”. Three pieces are sold for the second time. This is rare, short and certain to happen on an evening with 200,000 people.`],
 ['rule', 'A gate and a judge', R`<b>The gate</b> (fast, in memory) lets only as many people through as there are pieces, plus some more. It may be wrong. Its job is to turn away 199,000 people cheaply.<br><b>The judge</b> (the database) makes the reservation with the conditional update. It is slow, and it does not matter, because only 600 people come to it.<br><br>If the gate lets too many in, the judge says no. If the gate lets too few in, pieces remain, and you correct the gate from the numbers of the judge.`],
 ['p', R`<b>In which direction may it be wrong?</b> A sale with 497 of 500 sold is a small loss. 503 of 500 sold is three broken promises. So let every unclear case fall to the side of “too few”: after a failover, set the gate to <b>zero</b>, count the free pieces in the database, and open it again with this number. Ten seconds of “please wait”, and all is right.`],
 ['ex', 'Pieces that nobody has', R`The gate goes from 500 to 499 for Cleo. Before the reservation is written, the server dies.`, [
   R`The gate believes that a piece is gone. The database knows nothing of it. The piece is not lost, but nobody can buy it.`,
   R`Such leaks are many: crashes, timeouts, people who close the window. After an hour, the gate stands at 0, and 30 pieces are free.`,
   R`Cure: every 5 seconds, compute the number again: gate = free pieces of the judge − permits that are on their way.`,
   R`Permits have an end of 10 s, so that “on their way” cleans itself ✓ The gate is a cache of the truth, and is treated like any cache.`]],
 ['p', R`Do you need the gate at all? With a waiting room that lets 20 people per second in, the database is bored. Then leave the gate away: one part less that can disagree. A gate is worth it for thousands of different sales at the same time, or when the door cannot limit people well enough.`],
 ['trap', R`A distributed lock around the sale: “take the lock for sale 7, read, write, release the lock.” It makes one line as well, but a slower one, and it adds a machine that can lose the lock while the holder still believes in it (Workbook 06). The conditional update already <b>is</b> the lock, and it sits exactly where the data is.`],
 ['ck', { k: 'choice', q: R`After a failover of the gate, its counter shows 473, and the database says: 465 free. What do you do?`, o: [
   [R`Leave the gate at 473, because it is the faster of the two`, false, R`8 more people go through and hear “no” from the judge. No harm to the stock, but you know better.`],
   [R`Set the database to 473, so that both agree`, false, R`You would invent 8 pieces.`],
   [R`Set the gate to 465, less the permits still on their way`, true, R`The truth stands in the database. The gate is derived from it.`],
   [R`Take the average of the two numbers, 469`, false, R`Between a truth and a guess there is no useful middle.`]],
   hint: R`Which of the two numbers has orders behind it?`, sol: R`Derived data is computed again from its source.` }],
 ['ck', { k: 'num', q: R`A leader confirms 60,000 changes per second, and its copy is 4 ms behind. The leader dies. How many confirmed changes are lost, on average?`, a: 240, l: 'changes', hint: R`Rate × delay.`, sol: R`$60{,}000 \times 0.004 = 240$. For a like button this is nothing. For a stock it is 240 possible double sales.` }]
]},

{ id: 'l9', lv: 4, title: 'Collect first, count later', goal: 'Turn a hot counter into a stream, and know what the user must wait for.', b: [
 ['p', R`The final of a song contest: 10 million votes in 60 seconds, for five songs. That is 167,000 changes per second on <b>five rows</b>. Drawers would help: for 500 changes per second and row, about 330 drawers. There is a calmer way. Nobody needs the exact number during this minute. What must not happen is that a vote is <b>lost</b>. So separate the two: first collect safely, then count.`],
 ['viz', 's08_votes', 'Raise the size of the batch from 1 to 1,000. Watch the last bar.'],
 ['ex', 'The way of a vote', R`A log with 64 partitions, key = voter.`, [
   R`The server writes the vote into the log and answers “counted” when the log has it safely (Unit 4). No row is touched. Per partition: $166{,}667 / 64 \approx 2600$ votes per second, easy.`,
   R`All votes of <b>one voter</b> lie in the same partition. So a single consumer can see that somebody votes twice, with a small table of its own.`,
   R`The consumer takes 1,000 votes, adds them up in memory, and writes <b>one</b> transaction: “song 3: +212, song 1: +97, …” together with its position.`,
   R`$166{,}667 / 1000 \approx 167$ transactions per second in all, each touching five rows. A thousandth of the work ✓ And if a consumer dies, the position tells the next one where to go on. Nothing is counted twice.`]],
 ['rule', 'Batches turn a hot row cold', R`Changes that can be <b>added up</b> need not reach the row one by one. Collect them by key, write the sum. The price is delay: the number on the screen is some seconds old.<br><br>The user waits only until his wish is <b>safe</b>, not until it has been <b>processed</b>. Tell him exactly this.`],
 ['p', R`<b>Can you sell records this way?</b> Yes: write all wishes into <b>one</b> partition per sale. One worker reads them in order, has the stock in its memory, and decides 1,000 wishes per transaction. No lock, no waiting, a clear order. But the buyer hears only “your wish has arrived”, and the decision comes a second later, by push or by asking again. This is a different product: a request list and not a shop. For a draw it is ideal. For somebody with a card in his hand it is strange.`],
 ['p', R`<b>And a change that touches two places?</b> Ana gives her ticket to Ben, and the two accounts lie in different databases. Write <b>one</b> event into the log: “transfer 81: ticket 7 from Ana to Ben”. A worker carries out both halves as <b>repeatable steps</b>: “take from Ana (transfer 81)”, “give to Ben (transfer 81)”, each with the name as a unique key. If it dies in between, the next one repeats both, and what is done already is not done again. For a moment the ticket is on its way. That is honest, if a state “on the way” exists and is shown (Unit 6, saga; money: Workbook 16).`],
 ['trap', R`“Counted” said too early. The server puts the vote into its memory, answers, and wants to write it to the log with the next batch. It restarts, and 4,000 votes are gone, with 4,000 confirmations. Batches <b>before</b> the log are allowed only if the answer waits for them.`],
 ['ck', { k: 'num', q: R`90,000 likes per second. Consumers add up 500 likes per batch, and each batch is one transaction. How many transactions per second does the database see?`, a: 180, l: 'per second', hint: R`Divide.`, sol: R`$90{,}000 / 500 = 180$.` }],
 ['ck', { k: 'choice', q: R`Votes are partitioned by <b>song</b> and not by voter. What breaks?`, o: [
   [R`The sum per song becomes wrong, because several consumers add to it`, false, R`On the contrary: each song would have only one consumer.`],
   [R`At most five partitions are busy, and nobody sees all votes of a voter`, true, R`Two disadvantages at once: a hot key, and no easy way to find double votes.`],
   [R`Votes could be lost when a consumer dies in the middle of a batch`, false, R`The position protects them with every key.`],
   [R`Nothing breaks, since the order of the votes does not matter`, false, R`The order does not matter, but the spread and the check do.`]],
   hint: R`How many different keys exist? And what must one consumer know?`, sol: R`The key decides about load and about what can be checked locally.` }]
]},

{ id: 'l10', lv: 2, title: 'Which kind of “later”?', goal: 'Choose the right tool for work outside of the request, and give the reason in one sentence.', b: [
 ['p', R`You have met eight kinds of “later” in this workbook. In an interview, and in real life, the first mistake is made before any detail: a log where a job table would do, or a chain of events where one leader should decide. So practise only this choice.`],
 ['viz', 's08_which', 'Go through the guide with a task from your own work.'],
 ['p', R`<table class="t"><thead><tr><th>Tool</th><th>The sentence that asks for it</th><th>Unit</th></tr></thead><tbody>
<tr><td>do it in the request</td><td>“The user needs the result now, and it takes 50 ms.”</td><td>1</td></tr>
<tr><td>job table</td><td>“It must happen, together with my database change.”</td><td>1, 2</td></tr>
<tr><td>job queue</td><td>“Somebody must do this once. Who, does not matter.”</td><td>2</td></tr>
<tr><td>log (event stream)</td><td>“Several teams want to know, each at its own speed, and perhaps again from the start.”</td><td>4</td></tr>
<tr><td>stream computing</td><td>“I need numbers over time, always up to date.”</td><td>5</td></tr>
<tr><td>scheduler</td><td>“At this time”, “every hour”</td><td>6</td></tr>
<tr><td>workflow</td><td>“Many steps, some wait for days, some must be taken back.”</td><td>6</td></tr>
<tr><td>rules, event bus</td><td>“Customers decide themselves what follows.”</td><td>7</td></tr></tbody></table>`],
 ['p', R`<b>Start small.</b> Up to some hundred jobs per second, a table in the database that you already have is the best queue: one system, one backup, one transaction with your data. Change when you <b>measure</b> a reason: many readers, a long memory, or a rate that the database feels.`],
 ['p', R`<b>A look inside the store.</b> A queue is a hard case for some databases, because it inserts at one end and deletes at the other. In a store with merged files (an LSM tree, Workbook 07), each finished job leaves a deletion mark, and the search for the next job has to step over all of them. Real queues and logs avoid this: they move a <b>position</b> forward and throw away whole files. On the other hand, a queue in <b>front</b> of such a store does it good: it turns waves of writes into an even stream, so that the merging in the background can keep up.`],
 ['ex', 'Three tasks, three answers', R`Give the tool and the reason.`, [
   R`“After a purchase, three departments want to know, and the data team wants the last year as well.” Log: several readers, and the past.`,
   R`“When a user deletes his account, clean up 14 systems within 30 days, and prove it.” Workflow with a stored state: many steps, waiting, a proof.`,
   R`“Make a small picture of each upload.” Job queue: once, by anybody. Repeating is harmless.`,
   R`“The bill must be created exactly when the order is saved.” Job table or outbox in the same transaction ✓`]],
 ['trap', R`“We take the log, because we can do everything with it.” You can. But a single slow message holds up its partition, there is no simple delay, and no simple “try this one again in ten minutes”. All that a queue gives you, you then build by hand. (The new share groups of Kafka close a part of this gap, Unit 4.)`],
 ['ck', { k: 'choice', q: R`An online course sends each new student a mail on day 1, 3 and 7. Whoever finishes the course early gets no further mails. Which tool?`, o: [
   [R`A log with three consumers, one for each mail`, false, R`A log has no “in three days”.`],
   [R`A state table with “next action at”, one row per student`, true, R`Waiting for days, and a condition that is checked just before each step.`],
   [R`Three jobs with a delay, put into the queue on day 0`, false, R`Possible, but the condition “finished” must then be checked in each job, a change of the plan does not reach jobs that are waiting, and many queues do not allow a delay of days.`],
   [R`A cron job that sends all three mails to all students`, false, R`Every student has a day 1 of his own.`]],
   hint: R`What waits, and who may stop it?`, sol: R`A small process per person with a memory.` }],
 ['ck', { k: 'choice', q: R`20 jobs per minute, one team, one Postgres. A new colleague suggests Kafka for the jobs. What is the best answer?`, o: [
   [R`Yes, because we will have to change anyway when we grow`, false, R`Perhaps in five years. Until then you run a cluster for one message every three seconds.`],
   [R`No: a job table is enough and can be exchanged later`, true, R`Less to run, more safety, and the way remains open.`],
   [R`No, because Kafka loses messages when a machine is restarted`, false, R`Not if it is set up correctly.`],
   [R`Yes, because a database must never be used as a queue`, false, R`An old rule. With SKIP LOCKED it works well far beyond this load.`]],
   hint: R`Which problem of today does it solve?`, sol: R`20 per minute are no reason for a second system.` }]
]},

{ id: 'l11', lv: 4, title: 'Interview: the sale at eight', goal: 'Design a flash sale in 45 minutes, and defend each part with a number.', b: [
 ['p', R`Now the whole evening at once. You know each part. The difficulty is the order: what do you ask first, what do you calculate, and where do you spend your time? Write your own answer for each phase <b>before</b> you open the model answer.`],
 ['viz', 's08_sale', 'Write first, then compare. Be strict with the points of the checklist.'],
 ['p', R`What the person on the other side listens for: <b>One</b> place that decides about the stock, named early. The equation. What happens when an answer does not arrive. A clear “no” to parts that you do not need. And at least one sentence about people: who is disappointed, and when do they learn it?`],
 ['rule', 'The order that works', R`<b>1.</b> What is promised? (one each, never too many, paid in time)<br><b>2.</b> Numbers: pieces, people, people per second, time inside.<br><b>3.</b> The core: reservation, payment, end of the reservation. On one database, correct.<br><b>4.</b> Only then the crowd: CDN, waiting room, draw.<br><b>5.</b> Then break it: which machine dies in which moment?`],
 ['ck', { k: 'choice', q: R`You have five minutes left. The interviewer asks: “And what if we have 10 such sales at the same time?” What do you say first?`, o: [
   [R`“Then I split the stock of each sale into ten drawers”`, false, R`Each sale is still a small row of its own. Nothing became hotter.`],
   [R`“They share the door and the connections. Each sale gets a limit there”`, true, R`You have looked for the shared part, and found it.`],
   [R`“Then I need ten databases, so that the sales do not meet at all”`, false, R`10 × 333 reservations per second for some seconds: one database can probably do this.`],
   [R`“Then I move the stock of all sales to Redis, because it is faster”`, false, R`A change of the truth, without a reason.`]],
   hint: R`Which parts do the ten sales use together?`, sol: R`Growth first hits what is shared.` }],
 ['ck', { k: 'num', q: R`Quick estimate for the interview: 300,000 people load a waiting page of 80 KB within 10 seconds. How many Gbit/s must the CDN deliver? (1 KB = 1000 bytes, one decimal.)`, a: 19.2, l: 'Gbit/s', hint: R`Bytes per second × 8.`, sol: R`$300{,}000 \times 80{,}000 / 10 = 2.4$ GB/s $= 19.2$ Gbit/s. Never from your own two servers. For a CDN it is an ordinary evening.`, miss: [[2.4, R`These are gigabytes. The question asks for bits.`]] }]
]},

{ id: 'l12', lv: 4, title: 'Interview: one million thermometers', goal: 'Design an alarm platform with rules, schedules and messages, end to end.', b: [
 ['p', R`The second challenge uses the other half of the workbook: streams, rules, timers, messages. It looks harmless (“if too warm, then send a message”) and has a trap in every corner: late data, silence, alarms that ring for hours, and one customer who drowns all the others.`],
 ['viz', 's08_alerts', 'Again: write first, then compare.'],
 ['p', R`Notice how the parts have <b>different</b> promises. Readings may be lost now and then: the next one comes in 30 seconds. Alarms must not be lost. Messages may come twice, but not forty times. If you demand the strongest promise everywhere, you pay for a million readings per half minute what only a hundred alarms per hour need.`],
 ['rule', 'Four numbers for every stream', R`<b>How many per second?</b> (load, partitions)<br><b>How late may it be?</b> (batch, windows, alarm for lag)<br><b>What if one is missing? What if one comes twice?</b> (promise, names)<br><b>How far back must we be able to go?</b> (time in the log, archive)<br><br>Say these four aloud for each arrow in your picture. Most mistakes become visible right there.`],
 ['ck', { k: 'choice', q: R`The alarm “too warm for 10 minutes” is computed from event times. A thermometer was without a network for two hours and then sends 240 old values at once, among them 15 warm minutes. What should happen?`, o: [
   [R`The normal alarm: “too warm now!”, because the rule has become true`, false, R`It is not warm now. It was, an hour ago.`],
   [R`Nothing, because data that is two hours late is always ignored`, false, R`Food may have been spoiled. Somebody must know this.`],
   [R`Another message: “was too warm from 14:05 to 14:20, now all right”`, true, R`Correct in time, and still useful. The rule works on event time, the text on the current state.`],
   [R`240 messages, one for each value`, false, R`An alarm is a state, not a value.`]],
   hint: R`What is true about the past, and what is true now?`, sol: R`Late truth is still truth, but it needs another sentence.` }],
 ['ck', { k: 'num', q: R`1 million devices, a reading of 100 bytes every 30 s. How many GB (10⁹ bytes) arrive per day, without copies?`, a: 288, l: 'GB', hint: R`Readings per second × bytes × 86,400 s.`, sol: R`$1{,}000{,}000 / 30 \times 100 \times 86{,}400 = 288$ GB.` }]
]},

{ id: 'l13', lv: 2, title: 'Know this cold', goal: 'Recall the rules and the numbers of this workbook without looking.', b: [
 ['p', R`Cover the right column with your hand. What you cannot say, look up in the unit. Come back in a week, and in a month.`],
 ['h', 'The rules'],
 ['p', R`<table class="t"><thead><tr><th>Question</th><th>Answer</th><th>Unit</th></tr></thead><tbody>
<tr><td>How do “save the order” and “send the mail” stay together?</td><td>job or event in the <b>same transaction</b> (outbox)</td><td>1</td></tr>
<tr><td>Why does every job run twice at some time?</td><td>a worker can die between the effect and “done”</td><td>1</td></tr>
<tr><td>What makes this harmless?</td><td>a name that is unique <b>at the place of the effect</b></td><td>1</td></tr>
<tr><td>How long is a lease?</td><td>longer than a normal job, extended by the living</td><td>2</td></tr>
<tr><td>Three answers to an error</td><td>repeat with a pause / never again / ask a person</td><td>2</td></tr>
<tr><td>How do many workers read one table?</td><td><code>FOR UPDATE SKIP LOCKED</code></td><td>2</td></tr>
<tr><td>Which number shows that a queue is sick?</td><td>the <b>age</b> of the oldest waiting job</td><td>3</td></tr>
<tr><td>Queue or log?</td><td>a job belongs to one / an event stays for all</td><td>4</td></tr>
<tr><td>What is ordered in a log?</td><td>only one partition, so choose the key by what must stay in order</td><td>4</td></tr>
<tr><td>Which time counts?</td><td>the time when it happened, with a watermark for “enough waited”</td><td>5</td></tr>
<tr><td>What does “exactly once” really mean?</td><td>state, position and result are stored together</td><td>4, 5</td></tr>
<tr><td>How does a schedule run only once?</td><td>unique name (rule, planned time)</td><td>6</td></tr>
<tr><td>Who starts the last step?</td><td>whoever lowers the counter to zero, in one statement</td><td>6</td></tr>
<tr><td>What is an alarm?</td><td>a state with two limits, not an event</td><td>7</td></tr>
<tr><td>On write or on read?</td><td>count both sides, treat the giants differently</td><td>7</td></tr>
<tr><td>How is the last piece sold once?</td><td>conditional update; free + held + sold = total</td><td>8</td></tr></tbody></table>`],
 ['h', 'The numbers'],
 ['p', R`<table class="t"><thead><tr><th>What</th><th>Formula or size</th></tr></thead><tbody>
<tr><td>work in the system (Little)</td><td>rate × time inside</td></tr>
<tr><td>workers needed</td><td>jobs per second × seconds per job ÷ target load (0.7)</td></tr>
<tr><td>time to catch up</td><td>backlog ÷ (capacity − arrivals)</td></tr>
<tr><td>calls with 5 tries on each of 3 levels</td><td>$5^3 = 125$</td></tr>
<tr><td>lag in seconds</td><td>messages behind ÷ messages per second</td></tr>
<tr><td>space of a log</td><td>rate × size × seconds × copies</td></tr>
<tr><td>shortest time of a graph</td><td>the larger of: sum ÷ workers, longest chain</td></tr>
<tr><td>packets with a failure</td><td>$1 - (1-p)^n$: 0.2% bad, 500 per packet: 63%</td></tr>
<tr><td>sales per second from one row</td><td>1 ÷ time under the lock (3 ms: 333)</td></tr>
<tr><td>buyers among $n$ invited</td><td>$np \pm 2\sqrt{np(1-p)}$</td></tr></tbody></table>`],
 ['h', 'The choice'],
 ['viz', 's08_which', 'The guide from lesson 10 once more. Say the answer aloud before you press the last button.'],
 ['h', 'Sentences that should make you suspicious'],
 ['p', R`<ul>
<li>“We send the event right after the commit.” (And if you crash in between?)</li>
<li>“Our queue guarantees exactly once.” (Up to where? The mail server, too?)</li>
<li>“We just add more workers.” (And the database behind them?)</li>
<li>“The queue has 0 waiting jobs, so all is well.” (Is anything arriving?)</li>
<li>“The messages are in order.” (All of them? Also after a repetition?)</li>
<li>“There is only one scheduler.” (Even while the old one is frozen?)</li>
<li>“That cannot happen twice, we check it before.” (And between check and write?)</li>
<li>“Failed messages go to the dead-letter queue.” (Who reads it?)</li></ul>`],
 ['rule', 'You are done when you can …', R`<ol>
<li>take a slow request apart and say what must stay in it, and what may happen later;</li>
<li>write an outbox, and an inbox that ignores repetitions, on an empty sheet of paper;</li>
<li>explain lease, repetition, pause and dead letters with one job that fails in four ways;</li>
<li>write the claim statement with <code>SKIP LOCKED</code>, and say why the table grows and what helps;</li>
<li>read lag, age and load, and say in five minutes whether you need workers, patience or a repair;</li>
<li>choose the key of a log and defend it, including the hot key;</li>
<li>say exactly where “exactly once” ends in a given design;</li>
<li>compute a number per minute from late and disordered events, and name its error;</li>
<li>plan 500,000 schedules for midnight without 100,000 workers;</li>
<li>draw a process with a way back, and find its point of no return;</li>
<li>decide between fan-out on write and on read with a calculation;</li>
<li>plan a broadcast by the capacity of the page behind it;</li>
<li>sell the last piece once, while the bank is silent and a server dies;</li>
<li>choose the simplest kind of “later” that is enough, and name the number at which you would change.</li></ol>`],
 ['p', R`Where next? <b>Workbook 09</b> shows how the events of this workbook fill a search index. <b>Workbook 10</b> takes the stream further into large analyses. <b>Workbook 11</b> builds the feed of which you saw the fan-out here. And whoever wants to know how all this stays alive at night goes to <b>Workbook 14</b>.`],
 ['ck', { k: 'choice', q: R`Which statement is <b>true</b>?`, o: [
   [R`A queue makes a system faster, because work is done side by side`, false, R`It makes the <b>answer</b> faster and the work later. The work itself does not shrink.`],
   [R`Repeated delivery and a unique name at the effect: it happens once`, true, R`This is the sentence on which nearly everything here is built.`],
   [R`More partitions keep more messages in order`, false, R`Each partition is in order only by itself.`],
   [R`A watermark guarantees that no late event comes any more`, false, R`It is a decision to stop waiting.`]],
   hint: R`Which one would you sign without “mostly”?`, sol: R`Repeat until it is confirmed, and make the repetition harmless.` }],
 ['ck', { k: 'num', q: R`Last calculation. A queue has 90,000 waiting jobs. 200 arrive per second. A job takes 0.25 s. You have 80 workers. After how many minutes is the backlog gone?`, a: 12.5, l: 'min', hint: R`Capacity minus arrivals.`, sol: R`Capacity: $80 / 0.25 = 320$ per second. Left for the backlog: 120. $90{,}000 / 120 = 750$ s = 12.5 min.`, miss: [[4.69, R`You have forgotten the new jobs.`]] }]
]}

],
practice: [
 [1, R`Write the four states of a reservation and all allowed changes between them. Which changes would be a disaster?`, R`Three states are final.`, R`held → sold, held → cancelled, held → expired. Nothing leaves the last three.<br>Disaster: expired → sold (the piece perhaps belongs to somebody else already), sold → expired (a late cleaner takes away a paid record), or expired → expired with a second “+1” to the free pieces. All three are impossible if each change asks for <code>state = 'held'</code>.`],
 [1, R`The page says “2 left”, Ana presses “buy” one second later and hears “sold out”. She is angry: “You lied.” Is this a bug? What can you improve?`, R`What does the number promise?`, R`No bug: the number was right a moment ago. Improve the words and the speed: “only a few left” in place of an exact number, no number at all in the last minute, a quick answer (“sold out” within 100 ms, not after 10 s), and an offer: “Shall we tell you if a reservation comes back?”`],
 [2, R`500 pieces, 10-minute reservations, 30% of the reservations are not paid. After how many full rounds are fewer than 5 pieces left?`, R`Multiply by 0.3 in each round.`, R`500 → 150 → 45 → 13.5 → 4.05. After 4 rounds, that is about 40 minutes after the start. If the last pieces should go faster, shorten the reservation for later rounds (5 minutes), or invite the next people a little early.`],
 [2, R`A transaction: (1) read the customer, (2) update the stock, (3) insert the order, (4) insert the outbox row, (5) commit. Each statement 1 ms, the commit 1 ms plus 2 ms disk. How many sales per second does the row allow? Reorder it and calculate again.`, R`Count from the update of the stock on.`, R`After the update: (3) 1 ms, (4) 1 ms, commit $1 + 2 = 3$ ms: 5 ms, 200 per second. New order: 1, 3, 4, 2, 5: only the commit remains, 3 ms: 333 per second.<br>Note: the order is now inserted <b>before</b> we know whether there is a piece. If the update changes 0 rows, roll back. After “sold out” this would be wasted work, so check the sign “sold out” first.`],
 [3, R`Find the mistake: “We take the Redis counter down with <code>DECR</code>. If the result is below 0, we put it back up with <code>INCR</code> and say sold out.” 1,000 people come for the last piece within a millisecond.`, R`What do people see while the counter is at −400?`, R`Exactly one gets 0 and wins. The other 999 get negative numbers, and give back their −1 later. While the counter is far below zero, a <b>returned</b> piece (an expired reservation, INCR) brings it from −400 to −399: the next buyer still hears “sold out”, although a piece is there. When all have given back their −1, it is right again. So it is never sold twice, but for a while too little is sold.<br>And if a server dies between DECR and INCR, the counter stays one too low for ever.<br><b>Better:</b> a small script or function that checks and lowers in one step (“only if above 0”), and a regular correction from the database.`],
 [3, R`The sale of 500 records is run as a draw with 60,000 participants. Write down what is stored, how the draw is done, and how you prove afterwards that it was fair.`, R`Who could have changed the list or the result?`, R`<b>Stored:</b> one row per checked person (person, time of entry, sale), closed at 20:05. <b>Draw:</b> sort all participants by hash(secret seed + person ID); the first 1,300 are invited, the others are the waiting list in this order. <b>Proof:</b> before the draw, publish hash(seed) and a fingerprint of the closed list. After it, publish the seed. Now everybody can recompute his place, and the shop could not have changed the seed or the list afterwards. (To exclude that the shop has chosen a convenient seed, mix in a number that nobody controls, for example tomorrow’s official lottery numbers.)<br>Personal data does not belong on the public list: only hashes of the participant numbers.`],
 [3, R`A colleague wants to put all requests of the sale into a queue: “Then the database is protected, and nobody gets an error.” 200,000 requests, 300 per second can be processed. Calculate, and answer him.`, R`How long does the last person wait? For what?`, R`$200{,}000 / 300 \approx 667$ s, 11 minutes. But the pieces are gone after the first two seconds of work, and 199,000 people then wait up to 11 minutes for a “no”. The queue protects the database, but it hides the decision.<br><b>Better:</b> as soon as the stock is 0, empty the queue at once with “sold out”. Or do not take more into the queue than could be served at all, for example 1,350, and tell all others immediately. A queue is good for work that will be <b>done</b>. For work that will mostly be refused, refuse at the door.`],
 [3, R`Seats in a theatre have numbers. How does this change the design of this unit? Think of the row, the drawers, the reservation, and the choice of the seats.`, R`Are the pieces still interchangeable?`, R`Every seat is a row of its own: <code>UPDATE seats SET state = 'held', hold = 'h9' WHERE seat = 'C14' AND state = 'free'</code>. No common counter, so no hot row, and no drawers are needed. New difficulties: (1) everybody wants the best seats: many hear “just gone”, so show the map with a small delay and offer “find me the best 2 seats together”, chosen by the server. (2) Two seats together: both rows in one transaction, always locked in the same order (deadlock!). (3) Single seats remain between groups: a rule “do not leave one seat alone”. (4) The map is read far more often than it is changed: a cache or a live stream with the newest state per seat (conflation, Unit 7).`],
 [4, R`Your shop runs in two regions, Europe and America, each with its own database. 500 records, one worldwide sale. The line between the regions takes 90 ms and fails sometimes. Give two designs, compare them with numbers, and choose.`, R`One place that decides, or two portions?`, R`<b>A: One home.</b> The stock lives in Europe. American buyers need 90 ms more per reservation. The lock on the row is <b>not</b> held during the trip if the whole transaction runs in Europe (call a service there, not single statements over the ocean): still 333 per second. If the line fails, America cannot sell. The records are not lost.<br><b>B: Portions.</b> 300 in Europe, 200 in America, each region decides alone, quickly, also without the line. At the end the last-piece problem: America is sold out, Europe has 60 left. Move portions: a transfer with a name, first “take 30 out in Europe”, then “put 30 in in America”; in between they belong to nobody. Never the other way round.<br><b>Choice:</b> for 500 pieces that are sold in seconds, A: 90 ms do not matter to anybody in a waiting room, and the end is clean. For a million vouchers over a week, B, with a job that balances every few minutes, and A for the last 2%.<br>A weak answer: “a database with two leaders”. Both would sell the last record, and find out 90 ms later.`],
 [4, R`Four weeks after a sale, an audit finds: 500 records, 500 orders “sold”, 503 captured payments, 497 parcels. All protections of this unit were in place. Find at least four different ways in which this can happen, and write the checks that would have found each within an hour.`, R`Look at the borders: shop–bank, shop–warehouse, and at people.`, R`<b>503 payments:</b> (1) A capture was repeated with a <b>new</b> name after a timeout, for example by hand in support. (2) A payment came too late, and the refund job lies in the dead letters, unread. (3) An order was cancelled by support (“sold → cancelled” by hand, and the piece sold again), without a refund.<br><b>497 parcels:</b> (4) The event “sold” reached the warehouse, but the consumer skipped a poisonous message and went on. (5) Two orders to the same address were packed as one, and only one was marked. (6) Three orders wait for a corrected address, in a state that no report shows.<br><b>Checks, every hour:</b> sum of captures per order = price, exactly (finds 1, 3); captures without a sold order (2, 3); age of the oldest entry in each dead-letter list (2, 4); orders “sold” for longer than 24 h without a parcel, and parcels without an order (4, 5, 6); number of changes made by hand, each with a reason and a second person (1, 3).<br><b>The deeper point:</b> the equation free + held + sold = 500 was true all the time. It speaks only about one database. Every border to another system needs an equation of its own. A weak answer looks for a race condition in the stock. There was none.`]
]});
}
