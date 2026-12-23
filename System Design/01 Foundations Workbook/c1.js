{
COURSE.push({ id: 'c1', num: '1', title: 'What a system is', blurb: 'Requests, memory, disks, waiting lines and copies. The whole vocabulary, from zero.', lessons: [

{ id: 'l1', lv: 1, title: 'What happens when you tap a button', goal: 'Name the parts that a single tap passes through, and say where the time goes.', b: [
 ['p', R`A small bakery puts its bread list on the web. You open the page on your phone, tap “Today’s bread”, and a list appears. It feels like one thing happened. In fact, several computers just had a short conversation.`],
 ['p', R`Your phone is the <b>client</b>: the side that asks. Far away, a computer runs the bakery’s program and waits for questions. That is the <b>server</b>: the side that answers. The question is called a <b>request</b>, the answer a <b>response</b>. The program keeps its lasting facts in a <b>database</b>, a separate program whose only job is to store data and find it again.`],
 ['viz', 's01_tap', 'Step through one tap. Before the last step, guess how much of the total time was real work.'],
 ['an', R`A restaurant. You (the client) tell the waiter what you want. The waiter (the server program) does not cook and does not keep the food in his pocket. He goes to the kitchen store (the database), comes back, and brings your plate. Most of your evening is waiting, and most of the waiter’s evening is walking.`],
 ['rule', 'A system', R`A <b>system</b> is a set of programs that work together by sending each other requests. To understand any system, follow <b>one request</b> from the first tap to the final answer, and write down every stop.`],
 ['ex', 'Where did the time go?', R`A tap takes 20 ms to reach the server, 1 ms of work there, 0.5 ms to reach the database, 2 ms of work there, 0.5 ms back, and 20 ms back to the phone. (1 ms, a millisecond, is a thousandth of a second.) What share was work?`, [
   R`Add all the parts: $20 + 1 + 0.5 + 2 + 0.5 + 20 = 44$ ms.`,
   R`Work is only what a processor did: $1 + 2 = 3$ ms.`,
   R`Share: $3 / 44 \approx 0.07$, so about 7%.`,
   R`Sanity check: the two long trips alone are 40 of the 44 ms. A faster processor could save at most 3 ms. A server closer to the user could save up to 40.` ]],
 ['trap', R`“The server” can mean the machine or the program running on it. One machine can run several programs, and one program can run on many machines. When somebody says “the server is slow”, ask which program, on which machine, doing what.`],
 ['ck', { k: 'choice', q: R`In the timing example above, which single change makes the tap clearly faster?`, o: [
   [R`A processor that is twice as fast`, false, R`That halves 3 ms of work and saves 1.5 ms out of 44.`],
   [R`A server in the user’s own city, 2 ms away in each direction`, true, R`The two trips fall from 40 ms to 4 ms. The total goes from 44 to 8 ms.`],
   [R`A database that answers in 1 ms instead of 2`, false, R`It saves 1 ms out of 44. Nobody will notice.`]],
   hint: R`Look for the biggest part of the 44 ms.`, sol: R`Travel is 40 of the 44 ms, so only a shorter road helps much. Always improve the biggest part first.` }]
]},

{ id: 'l2', lv: 1, title: 'Memory forgets, disks remember', goal: 'Decide when a program may say “saved”.', b: [
 ['p', R`Mia orders two loaves for Saturday. The program writes the order into a list and answers “accepted”. On Friday night the power fails for a second. On Saturday nobody has baked Mia’s bread, and the program has no idea that she ever ordered.`],
 ['p', R`A computer has two kinds of places for data. <b>Memory</b> (also called RAM) is fast, but it goes blank when the program stops or the power fails. A <b>disk</b>, today usually an <b>SSD</b> (solid-state drive), is about a thousand times slower to reach, but it keeps its contents without power. A running program is called a <b>process</b>; everything it holds in memory dies with it.`],
 ['viz', 's01_crash', 'First play “Only in memory”. Then find the one line in “Written down first” that changes the ending.'],
 ['an', R`Memory is what you keep in your head while you talk. Disk is the notebook. Telling a customer “I’ll remember” is quicker than writing it down, until you hit your head.`],
 ['rule', 'Save first, then promise', R`Do not tell a client “done” until the data is in a place that survives the failures you promised to survive. The confirmation from the database that the data is safely stored is called a <b>commit</b>. The order is always: write, commit, then answer.`],
 ['p', R`Notice the words “the failures you promised to survive”. A disk survives a restart. It does not survive a fire in the building. For that you need a second copy in another building. Every step of extra safety has a price, and Unit 2 shows how to choose.`],
 ['trap', R`Everything works in tests, because in tests nobody pulls the plug. The bug “we answered before the commit” is invisible until the first crash under load, and then it looks like customers inventing orders.`],
 ['ck', { k: 'choice', q: R`A program receives an order, starts saving it, and answers “accepted” without waiting for the commit. The machine restarts a moment later. What do we know about the order?`, o: [
   [R`It is lost`, false, R`Perhaps. The save may have finished just before the restart. You cannot be sure of either.`],
   [R`It is safe, because saving had already started`, false, R`“Started” is not “finished”. The data may still have been on its way in memory.`],
   [R`Nothing for certain: it may or may not be there`, true, R`That is exactly the problem. The program promised something it did not know.`]],
   hint: R`Which confirmation is missing?`, sol: R`Without the commit nobody knows. A promise needs the commit first.` }],
 ['ck', { k: 'choice', q: R`Which of these may live only in memory without breaking a reasonable promise?`, o: [
   [R`The list of paid orders`, false, R`Losing it loses money and trust.`],
   [R`A copy of today’s bread list that can be read again from the database`, true, R`If it disappears, the program simply reads the original again. Data you can rebuild may be forgotten.`],
   [R`The only record of which customer has an allergy`, false, R`The only record of a fact must survive a restart.`]],
   hint: R`Ask: if it vanished now, where would I get it back from?`, sol: R`Only the bread list has another source. A copy may be lost, an original may not.` }]
]},

{ id: 'l3', lv: 1, title: 'Latency and throughput are two different numbers', goal: 'Tell “how long one takes” apart from “how many per hour”.', b: [
 ['p', R`The bakery’s owner says: “We must get faster.” Does she mean that one loaf should be ready sooner? Or that more loaves should be ready per hour? She can buy a second oven. That gives more bread per hour, and every single loaf still needs its 30 minutes.`],
 ['viz', 's01_bakery', 'Add ovens. Which of the two numbers changes? Then find a setting that improves both.'],
 ['rule', 'Two numbers for speed', R`<b>Latency</b> is the time one piece of work takes, seen by the one who waits for it. Unit: seconds or milliseconds.<br><b>Throughput</b> is how much work is finished per unit of time. Unit: requests per second.<br>With $n$ workers that each handle one piece at a time, and no line in front of them: $$\text{throughput} = \frac{n}{\text{time per piece}}$$`],
 ['ex', 'A toll road', R`One toll booth needs 6 seconds per car. How many cars per hour? What do 5 booths change?`, [
   R`One booth: one car per 6 s, so $3600 / 6 = 600$ cars per hour.`,
   R`Five booths: $5 \cdot 600 = 3000$ cars per hour. Throughput is five times higher.`,
   R`Latency at the booth: still 6 s for each car.`,
   R`If a new payment card cuts the time to 3 s, both numbers improve: 3 s per car and $1200$ cars per hour for each booth.` ]],
 ['trap', R`Making groups (<b>batching</b>) often helps one number and hurts the other. An oven that waits until 12 loaves are ready to go in is efficient, and the first loaf waits for the other eleven. “We made it faster” is an incomplete sentence. Ask which number.`],
 ['ck', { k: 'num', q: R`A program handles one request at a time and needs 25 ms for each. What is its highest possible throughput, in requests per second?`, a: 40, l: 'requests/s', hint: R`How many times do 25 ms fit into 1000 ms?`, sol: R`$1000 / 25 = 40$ requests per second.`, miss: [[25, R`That is the latency in ms. Ask how many of them fit in one second.`], [400, R`Check the zeros: $1000 / 25$.`]] }],
 ['ck', { k: 'choice', q: R`You run four copies of that program side by side. What happens when the system is quiet and one user sends one request?`, o: [
   [R`It takes about 6 ms, because four copies share the work`, false, R`One request is not cut into four pieces. One copy handles it from start to end.`],
   [R`It takes 25 ms, exactly as before`, true, R`More copies raise throughput. The latency of a single request on an idle system stays the same.`],
   [R`It takes 100 ms, because all four must answer`, false, R`Only one copy gets the request.`]],
   hint: R`Does a second oven bake one loaf faster?`, sol: R`Four copies give up to 160 requests per second. Each request still needs its 25 ms.` }]
]},

{ id: 'l4', lv: 1, title: 'Every box is a waiting line', goal: 'Predict when a line grows without end, and why a line appears even with enough capacity.', b: [
 ['p', R`On Saturday at 9:00 the bakery opens its Christmas orders. In the first ten seconds 600 people tap “Order”. The program can handle 20 orders per second. Nothing is broken, and still most of those people stare at a spinner. They stand in a line that nobody drew.`],
 ['p', R`Every part of a system can only do so much at once: the program, the database, the disk, the network cable. When more work arrives than it can take, the rest waits in front of it. That line is called a <b>queue</b>.`],
 ['viz', 's01_line', 'Press Run with 8 arrivals per second, evenly spaced. Then choose “at random moments” and predict what changes. Finally push arrivals above 10.'],
 ['rule', 'When does a line grow?', R`<b>Capacity</b> is the most work a part can finish per second: $\text{workers} / \text{time per piece}$.<br>• Arrivals above capacity: the line grows by (arrivals − capacity) every second, for as long as that lasts.<br>• Arrivals below capacity: the line drains, but it still appears for short moments, because people do not arrive evenly.`],
 ['ex', 'The Christmas rush', R`600 people arrive during 10 seconds, evenly. Capacity is 20 orders per second. How long does the last one wait?`, [
   R`Arrivals: $600 / 10 = 60$ per second.`,
   R`The line grows by $60 - 20 = 40$ per second. After 10 s it holds $400$ people.`,
   R`The last person has 400 people ahead. At 20 per second that is $400 / 20 = 20$ seconds.`,
   R`Sanity check: all 600 orders need $600 / 20 = 30$ s in total. The last one arrives at 10 s and is served at 30 s, so it waits 20 s ✓.` ]],
 ['an', R`A supermarket with one cashier. If customers came exactly one per minute and each took 55 seconds, nobody would ever wait. Real customers come in clumps: three at once, then nobody for four minutes. The quiet minutes cannot be saved up for the busy ones.`],
 ['trap', R`“On average we have enough capacity” does not mean “nobody waits”. Averages hide the clumps. How long people wait at different loads has an exact and surprising answer. It is the subject of Unit 4.`],
 ['ck', { k: 'num', q: R`A photo service receives 50 photos per second and can process 42 per second. It starts with an empty line. How many photos are waiting after 5 minutes?`, a: 2400, l: 'photos', hint: R`First the growth per second, then how many seconds.`, sol: R`$50 - 42 = 8$ per second. $8 \cdot 300 = 2400$ photos.`, miss: [[40, R`That is the line after 5 seconds. The question says minutes.`], [15000, R`That is everything that arrived. Subtract what was processed.`]] }]
]},

{ id: 'l5', lv: 2, title: 'Every copy can be out of date', goal: 'Name the source of truth, and decide which answers may come from a copy.', b: [
 ['p', R`The second big idea after waiting lines is <b>copies</b>. Asking the database again and again is slow, so we keep copies of its data in nearer places: in the program’s memory, on another machine, in the phone itself. A copy kept nearby to answer faster is called a <b>cache</b>. A full second copy of the database on another machine is called a <b>replica</b>.`],
 ['p', R`Each copy buys speed or safety. Each copy also brings one new question: what happens when the original changes?`],
 ['viz', 's01_copies', 'Look at all three scenarios. In the third one, decide for yourself which screens may show “3 left”.'],
 ['rule', 'Source of truth', R`For every fact, exactly one place decides what is true. That place is the <b>source of truth</b>. All other places hold copies, and a copy that no longer matches is <b>stale</b>.<br>• <b>Showing</b> something may use a copy, if somebody agreed how old it may be.<br>• <b>Deciding</b> something (sell, pay, allow) must ask the source of truth.`],
 ['an', R`A printed train timetable on the wall is a copy. It is great for planning your day. When you stand on the platform, you look at the live board. And whether the train really leaves is decided by the train.`],
 ['ex', 'How wrong can the page be?', R`A stock page uses a copy that is refreshed every 30 seconds. During a rush, 4 loaves are sold per second. How wrong can the number on the page be?`, [
   R`The copy can be up to 30 s old.`,
   R`In that time up to $30 \cdot 4 = 120$ loaves are sold.`,
   R`So the page may show “120 left” when nothing is left.`,
   R`Two fixes: refresh every second during a rush (then the error is at most 4), or show “selling fast” instead of a number. The second one costs nothing.` ]],
 ['trap', R`Two places that both think they are the source of truth. The counter till says 3 loaves, the website says 5, and both sell. When you draw a system, write next to every fact where its truth lives. If two boxes claim it, you have found a future incident.`],
 ['ck', { k: 'choice', q: R`Which of these must <b>not</b> be answered from a copy that may be one minute old?`, o: [
   [R`How many people liked this photo?`, false, R`Nobody is harmed by 1,041 instead of 1,043.`],
   [R`Is this door card still allowed to open the laboratory?`, true, R`A card reported stolen a few seconds ago would still open the door. This is a decision, and it needs the truth or a much stricter limit.`],
   [R`What is the title of this book?`, false, R`Titles hardly ever change, and an old title for a minute does no damage.`]],
   hint: R`Which one is a decision with consequences?`, sol: R`The door card. Showing may be a little old; deciding may not, unless somebody accepted that risk in writing.` }]
]},

{ id: 'l6', lv: 2, title: 'How long things take', goal: 'Know the rough time of seven operations, and use them to spot an impossible design.', b: [
 ['p', R`A developer writes a page that asks the database for each of 200 products, one after another. On her laptop it is instant. In production the page takes a fifth of a second for no visible reason. She did nothing wrong in the code. She did not know what a round trip costs.`],
 ['p', R`Before the table, the units. 1 second = 1,000 <b>milliseconds</b> (ms). 1 ms = 1,000 <b>microseconds</b> (µs). 1 µs = 1,000 <b>nanoseconds</b> (ns). A <b>round trip</b> is there and back again over a network. A <b>data centre</b> is a building full of servers. Big cloud companies group a few data centres that are some kilometres apart into <b>zones</b> of one <b>region</b>, for example “Frankfurt”.`],
 ['rule', 'Seven times worth remembering (rounded, modern hardware)', R`<table class="t"><thead><tr><th>Operation</th><th>About</th><th>Per second, one after another</th></tr></thead><tbody>
 <tr><td>Read from the processor’s own cache</td><td>1 ns</td><td>1 billion</td></tr>
 <tr><td>Read from main memory</td><td>100 ns</td><td>10 million</td></tr>
 <tr><td>Read a small block from an SSD</td><td>0.1 ms</td><td>10,000</td></tr>
 <tr><td>Round trip inside one data centre</td><td>0.5 ms</td><td>2,000</td></tr>
 <tr><td>Round trip between zones of a region</td><td>1 ms</td><td>1,000</td></tr>
 <tr><td>Move the head of a spinning disk</td><td>10 ms</td><td>100</td></tr>
 <tr><td>Round trip across the Atlantic</td><td>80 ms</td><td>12</td></tr></tbody></table>
 These are sizes to think with. Your own system may differ by a factor of 2 or 3, so measure it.`],
 ['viz', 's01_ladder', 'Choose “Round trip inside a data centre” and move the slider to 1,000. This is the 200-products bug, only larger.'],
 ['ex', 'The 200-products page', R`200 separate questions to the database, each needing one round trip of 0.5 ms and 0.5 ms of database work.`, [
   R`One question: $0.5 + 0.5 = 1$ ms.`,
   R`One after another: $200 \cdot 1 = 200$ ms.`,
   R`Ask once for all 200 products: one round trip of 0.5 ms and perhaps 3 ms of work, so about 3.5 ms.`,
   R`The page is almost 60 times faster, and no hardware was bought. Asking many small questions in a loop is known as the <b>N+1 query</b> problem. Workbook 03 returns to it.` ]],
 ['p', R`The last line of the table is physics. Light in a glass fibre travels about 200,000 km per second. New York to London is roughly 5,600 km, so there and back needs at least $11{,}200 / 200{,}000 = 56$ ms, and real cables are longer than the straight line. No amount of money makes it 10 ms.`],
 ['trap', R`Counting only the size of the data and forgetting the number of trips. Ten small questions across the Atlantic, one after another, take 800 ms. One question that returns ten times as much data takes about 80 ms.`],
 ['ck', { k: 'num', q: R`A service in Europe makes 6 calls, one after another, to a database in America. Each round trip takes 80 ms, and the work itself is negligible. How long does the user wait, in ms?`, a: 480, l: 'ms', hint: R`One after another means: add.`, sol: R`$6 \cdot 80 = 480$ ms. Put the program next to the database: the user then pays one long trip and six short ones, about 83 ms.`, miss: [[80, R`That would be true if all six ran at the same time.`]] }],
 ['ck', { k: 'choice', q: R`A colleague promises: “Every write is confirmed by our servers in Europe <b>and</b> in America, and the user waits less than 20 ms.” Your answer?`, o: [
   [R`Possible with faster disks`, false, R`The disk is not the slow part. The ocean is.`],
   [R`Possible if both regions use the same provider`, false, R`Contracts do not make light faster.`],
   [R`Impossible, because one round trip across the ocean already takes longer`, true, R`At least 56 ms for the distance alone, about 80 ms in practice.`]],
   hint: R`Compare with the last line of the table.`, sol: R`Waiting for the other continent costs one round trip of about 80 ms. A promise of 20 ms cannot be kept.` }]
]},

{ id: 'l7', lv: 3, title: 'Averages hide people: percentiles', goal: 'Read p50, p95 and p99, and say who they leave out.', b: [
 ['p', R`The monthly report says: “average response time 89 ms”. It sounds fine. But 3 of every 100 visitors waited two seconds, and many of those left. The other 97 waited about 30 ms. Not one single visitor waited 89 ms.`],
 ['p', R`A better way to describe many response times: sort them from fast to slow, and look at certain positions in the row.`],
 ['rule', 'Percentile', R`Sort all measured times. <b>p95</b> (the 95th percentile) is the value that 95% of the requests do not exceed. With 100 sorted requests it is the 95th one.<br><b>p50</b>, the middle one, is also called the <b>median</b>: the typical experience. <b>p99</b> and beyond are called the <b>tail</b>.<br>A percentile says nothing about how bad things are for those above it.`],
 ['viz', 's01_pct', 'Set 4 slow requests out of 100. Look at p95, then at the four people on the right. Then raise it to 6.'],
 ['ex', 'Read a report', R`Of 2,000 requests, 1,960 took 40 ms and 40 took 3,000 ms. Find the average, p95 and p99.`, [
   R`Average: $(1960 \cdot 40 + 40 \cdot 3000) / 2000 = (78{,}400 + 120{,}000) / 2000 = 99.2$ ms.`,
   R`p95 is number $0.95 \cdot 2000 = 1900$ in the sorted row. The first 1,960 are fast, so p95 = 40 ms.`,
   R`p99 is number 1,980. That is after 1,960, so p99 = 3,000 ms.`,
   R`Three honest numbers from one set of data: 99, 40 and 3,000. Only p99 tells you that 2% of the people have a bad day.` ]],
 ['trap', R`Tail users are often your best customers. Someone with 5,000 orders in the account loads more data than a new visitor, so the heaviest users live in the slow tail every single day. “Only 1%” is not a random 1%.`],
 ['ck', { k: 'num', q: R`Of 1,000 requests, 970 take 50 ms and 30 take 800 ms. What is p95 in ms?`, a: 50, l: 'ms', hint: R`Which position in the sorted row is p95?`, sol: R`Number 950 in the sorted row. The first 970 are fast, so p95 = 50 ms. (p99 is number 990: 800 ms.)`, miss: [[72.5, R`That is the average. The question asks for the 950th value in the sorted row.`], [800, R`That is p99. The slow group begins after number 970.`]] }],
 ['ck', { k: 'choice', q: R`A user opens your app and it makes 1 request. Another user’s screen makes 60 requests and waits for all of them. Who meets the p99 time more often?`, o: [
   [R`Both the same, because p99 is a property of the server`, false, R`The chance per request is the same. The second user takes that chance 60 times.`],
   [R`The first one, because one request cannot hide among others`, false, R`One request has only a 1% chance of being that slow.`],
   [R`The second one, and by far`, true, R`With 60 independent tries, the chance to meet at least one slow answer is $1 - 0.99^{60} \approx 45\%$. Unit 4 follows this up.`]],
   hint: R`How many times does each user roll the dice?`, sol: R`One request: 1%. Sixty requests: about 45%. The tail of one server becomes the normal day of a busy screen.` }]
]},

{ id: 'l8', lv: 4, title: 'Measuring without fooling yourself', goal: 'Find the three classic lies in latency numbers: missing requests, averaged percentiles, and the wrong place to measure.', b: [
 ['p', R`A team tests its service before a big launch. The report says p95 = 10 ms. On launch day the server freezes for two seconds now and then, and thousands complain. The test had even seen a freeze. It counted it <b>once</b>.`],
 ['p', R`The test tool sent a request, waited for the answer, and only then sent the next one. During the freeze it was waiting, so it sent nothing. Real users do not wait for each other. This error has a name: <b>coordinated omission</b>. The tool and the server cooperate, without wanting to, in hiding the bad moments.`],
 ['viz', 's01_omit', 'Same freeze, two test tools. Compare the number of slow requests and p95. Predict p95 for a freeze of 4 seconds before you move the slider.'],
 ['rule', 'Lie 1: requests that were never sent', R`Generate load on a schedule (an <b>open</b> load model), whether or not earlier answers are back. Measure from the moment a request <b>should</b> have been sent.<br>A tool with a fixed number of users who each wait for their answer (a <b>closed</b> model) slows down together with the server, and so it can never show an overload.`],
 ['rule', 'Lie 2: the average of percentiles', R`Percentiles from different servers or minutes cannot be averaged or added. Combine the raw counts first, for example how many requests fell into each time bucket (a <b>histogram</b>), then read the percentile from the total.`],
 ['ex', 'Why averaging p99 is nonsense', R`Server A handled 990 requests, all in 10 ms. Server B handled 10 requests, all in 2,000 ms. What is the p99 of the service?`, [
   R`p99 of A is 10 ms, p99 of B is 2,000 ms. The average of the two is 1,005 ms.`,
   R`Now do it properly: 1,000 requests in one sorted row. Number 990 is the last fast one, so the true p99 is 10 ms.`,
   R`The average was wrong by a factor of 100. With other traffic shares it can be wrong in the opposite direction, which is worse.`,
   R`What both hide: B is sick. So look at each server on its own as well, and never by averaging.` ]],
 ['rule', 'Lie 3: the place of the clock', R`A clock inside the server starts when the program picks up the request. It does not see the time in the line before that, nor the network, nor requests that never arrived. A failed request that returns an error in 2 ms makes the average look better. Count failures as misses, and always write next to a number <b>where</b> it was measured.`],
 ['trap', R`During an overload the server’s own graph often looks calm: “each request takes 30 ms, as always”. The users wait five seconds in a line that the program cannot see. If users complain and the graph is flat, suspect the clock before you suspect the users.`],
 ['ck', { k: 'num', q: R`A test should send one request every 50 ms. The server freezes for 3 seconds. The tool waits for each answer before it sends the next one. How many requests that real users would have sent <b>while the server was frozen</b> are missing from the report?`, a: 59, l: 'requests', hint: R`How many were planned in 3 seconds? One of them was really sent.`, sol: R`Planned: $3000 / 50 = 60$. The tool sent one of them and then waited. $60 - 1 = 59$ are missing, and all of them would have been slow.`, miss: [[60, R`Close. One of the 60 was sent, and it is the one that got stuck.`]] }],
 ['ck', { k: 'choice', q: R`Ten servers each report their own p99 every minute. You want the p99 of the whole service over the day. What must the servers send instead?`, o: [
   [R`Their p99 together with their number of requests, for a weighted average`, false, R`Weights do not repair it. A percentile is a position in a sorted row, and the rows are gone.`],
   [R`The maximum of each minute`, false, R`The maximum of maxima is the true maximum, but it is not the p99.`],
   [R`Counts per time bucket, which can be added up`, true, R`Counts add up correctly over servers and minutes. You read the percentile from the sum, exact to the width of a bucket.`]],
   hint: R`What can be added without losing meaning?`, sol: R`Counts can be added; percentiles cannot. This is why monitoring systems store histograms. Workbook 10 shows sketches that do it with very little memory.` }]
]}
],
practice: [
 [1, R`Explain in three sentences, to someone who has never programmed, what a client, a server and a database are. Use a library as your example.`, R`Who asks, who answers, who remembers?`, R`A visitor asks for a book: the client. The librarian at the desk takes the question and gives an answer: the server. The catalogue, which knows where every book is and who has it, is the database. A good answer also says that the librarian does not know everything by heart and has to look it up.`],
 [1, R`A printer prints one page in 4 seconds. An office buys two more printers of the same kind. What happens to latency and to throughput? What happens to a single 30-page document?`, R`Can the pages of one document go to different printers?`, R`Latency per page stays 4 s. Throughput grows from 15 to 45 pages per minute. The 30-page document takes $30 \cdot 4 = 120$ s on one printer. Only if someone splits it into three parts does it finish in 40 s. That is a new idea: <b>parallel</b> work on one job needs the job to be divisible. Weak answer: “three times faster”, without saying for whom.`],
 [2, R`A chat program answers “message sent” as soon as the message is in its memory and saves it to disk one second later, 500 messages per second. The machine crashes. How many messages can be lost, and which sentence in the product’s promise is broken?`, R`How many messages are between memory and disk at any moment?`, R`Up to one second of messages: about 500. The broken sentence is “sent”. The user saw a promise that the program could not keep. Two honest options: wait for the commit before saying “sent”, or show “sending…” until it is saved. A third option is to accept the loss, but then somebody responsible for the product must agree to it.`],
 [2, R`Your page needs the user’s name, 5 messages and 1 advert. Each comes from a different service, and each service answers in 40 ms. How long does the page take if you ask one after another? How long if you ask all three at once? What limits the second number?`, R`One after another means add. At once means take the slowest.`, R`One after another: $3 \cdot 40 = 120$ ms. All at once: about 40 ms, the time of the slowest one. The limit is now the slowest service, so one bad service spoils the whole page. That is the price of asking many at once. If a later question needs the answer of an earlier one, it cannot run at the same time.`],
 [2, R`A cinema website shows free seats from a copy that is 10 seconds old. Two people click on seat F7 within the same second. Describe a design in which both see the seat as free, and only one gets it.`, R`Who decides? Where is the truth?`, R`Showing uses the copy; both see F7 as free. The purchase goes to the source of truth with a rule such as “reserve F7 only if it is still free”, done as one step that cannot be interrupted. The first one wins, the second gets “sorry, just taken” with other suggestions. A weak answer tries to make the copy perfectly fresh. That cannot work, because even a fresh answer is old by the time the person clicks.`],
 [3, R`Response times (ms) of 20 requests: 12, 14, 15, 15, 16, 17, 18, 18, 19, 20, 21, 22, 24, 25, 27, 30, 35, 60, 400, 900. Give p50, p95 and the average. Which number would you put into a weekly report, and why?`, R`p50 is the 10th value, p95 the 19th.`, R`p50 = 20 ms. p95 = the 19th value = 400 ms. Sum: $12+14+15+15+16+17+18+18+19+20 = 164$; $21+22+24+25+27+30+35+60 = 244$; $400 + 900 = 1300$. Total $1708$, average $85.4$ ms. Report p50 and p95 together: the typical case and the bad one. The average is higher than 18 of the 20 values and describes nobody. Mention also that 20 requests are far too few for a p99.`],
 [3, R`A server’s own graph shows a steady 25 ms per request during a sale. Users report waits of 8 seconds. The server handles 200 requests per second at most, and 260 per second were arriving. How long had the overload lasted when users waited 8 seconds? Why was the graph flat?`, R`How many people must stand in the line for a wait of 8 seconds?`, R`A wait of 8 s at 200 per second means $8 \cdot 200 = 1600$ requests in the line. The line grows by $260 - 200 = 60$ per second, so it needed $1600 / 60 \approx 27$ s. The graph was flat because its clock starts when the program picks up a request; the line in front of it is outside the measurement. Fix the clock: measure at the point where requests enter, or have the client report its own times.`],
 [4, R`Someone proposes: “We keep every fact in three databases and treat all three as equally true. If one is down, we use the others.” Write the shortest story in which this design sells one hotel room twice. Then name two different repairs and what each one costs.`, R`Two writes at the same moment, to different databases.`, R`Room 12 is free in all three. Guest A books at database 1, guest B books at database 2, in the same second. Both databases see “free” and accept. Then they exchange news, and room 12 has two guests.<br><b>Repair 1:</b> one of the three decides (a leader). The others only hold copies. Cost: when the leader dies, somebody must be made leader first, and during that time no bookings are possible.<br><b>Repair 2:</b> a booking counts only when a majority (2 of 3) has accepted it. Two bookings cannot both get 2 of 3 votes if each database votes once per room. Cost: every booking waits for a round trip to another database, and with two databases down nothing can be booked.<br>A weak answer says “synchronise more often”. That makes the gap smaller and never closes it. Workbook 06 builds both repairs.`],
 [4, R`You load-test a service with 50 simulated users. Each sends a request, waits for the answer, and immediately sends the next one. Answers normally take 100 ms. (a) What throughput do you measure? (b) The service becomes three times slower. What throughput do you measure now, and why does this test never show an overload? (c) What would 500 real requests per second do to the slow service?`, R`Each user completes one request per response time.`, R`(a) Each user finishes $1 / 0.1 = 10$ requests per second, 50 users make $500$ per second. (b) At 300 ms each user manages $3.33$ per second: $167$ per second in total. The test slows down together with the service. There are never more than 50 requests in the building, so no long line can form. (c) Real users keep arriving at 500 per second. If the service can only do 167 per second, the line grows by 333 every second, and after a minute 20,000 people wait. This is the difference between a closed and an open load model. The strong answer adds: use the closed test to find the capacity, and the open test to see what users will experience.`]
]
});
}
