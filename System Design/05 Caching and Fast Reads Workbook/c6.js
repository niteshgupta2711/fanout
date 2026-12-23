{
COURSE.push({ id: 'c6', num: '6', title: 'Fast reads without a cache, and good judgement', blurb: 'Better queries, replicas, views and ready-made pages. Then monitoring, money, security, two full design interviews and the sheet to know cold.', lessons: [

{ id: 'l1', lv: 2, title: 'Before you add a cache', goal: 'Try the cures without a second copy first, and compute what read replicas can give.', b: [
 ['p', R`A museum association runs a site with 40 million objects. The search page needs 1.2 seconds. Somebody says: “Let’s put Redis in front.” Stop for a moment. A cache helps only for the <b>second</b> person with the same question. The first one still waits 1.2 seconds. And from now on you own a second copy.`],
 ['p', R`Go through this list from the top. Every step above the line has <b>no</b> second copy that you must keep right.`],
 ['p', R`<table class="t"><thead><tr><th>Step</th><th>Ask</th><th>Typical gain</th></tr></thead><tbody>
<tr><td>1. Index</td><td>Does the query read a million rows to return ten? (Workbook 03)</td><td>100 to 1,000 times</td></tr>
<tr><td>2. Smaller answer</td><td>Do we need all 40 columns and all 5,000 rows?</td><td>2 to 50 times</td></tr>
<tr><td>3. Fewer queries</td><td>Are there 80 small queries where one would do?</td><td>5 to 50 times</td></tr>
<tr><td>4. The database’s own cache</td><td>Do the often used pages fit into its memory?</td><td>10 to 100 times</td></tr>
<tr><td><b>line</b></td><td colspan="2">from here on you have copies</td></tr>
<tr><td>5. Read replicas</td><td>Is the query good, but there are too many of them?</td><td>number of replicas</td></tr>
<tr><td>6. Precompute</td><td>Is the same heavy sum computed again and again?</td><td>very large</td></tr>
<tr><td>7. Cache</td><td>Are the same answers read again before they change?</td><td>$1/(1-h)$</td></tr></tbody></table>`],
 ['p', R`Step 4 is often forgotten. Every database keeps recently used pages in memory. A lookup by primary key in memory costs the database well under a millisecond. If your slow page is slow because of a missing index, a cache only hides it, until the day of the cold start.`],
 ['h', 'Read replicas'],
 ['p', R`A <b>read replica</b> is a full copy of the database that follows all changes and answers only reads. The database does the copying itself, so you have no invalidation to write. In return, there is a delay, the <b>replication lag</b>: usually milliseconds, sometimes seconds.`],
 ['viz', 's05_replicas', 'With 2,000 writes, how many replicas do 40,000 reads need? Then raise the writes to 8,000. What happens to the value of each replica?'],
 ['rule', 'Capacity of replicas', R`Every replica must repeat <b>all</b> writes. If a server can do $C$ operations per second and there are $w$ writes, $n$ replicas can serve about $$n \times (C - w)$$ reads per second. Replicas scale reads. They do nothing for writes.`],
 ['ex', 'Replica or cache?', R`40,000 reads per second, 2,000 writes, a server can do 10,000 operations. The answers are repeated often: a cache would have 90% hits.`, [
   R`Replicas: $40{,}000 / 8{,}000 = 5$ database servers with the full data.`,
   R`Cache with 90%: 4,000 reads remain. One server can do 2,000 writes and 4,000 reads. Plus two small cache nodes.`,
   R`The cache is cheaper. But if it is lost, 40,000 reads meet one server with room for 8,000.`,
   R`Mixed: one replica and a cache. Without the cache we serve $16{,}000$ of 40,000. ✓ And replicas answer <b>every</b> question, also the ones nobody asked before.`]],
 ['trap', R`Reading your own write from a replica. A user saves his profile, the next page reads a replica that is 300 ms behind, and shows the old name. He saves again. Cure: after a write, read from the primary for some seconds for this user, or remember the position of the write in the log and read only from a replica that has passed it.`],
 ['ck', { k: 'num', q: R`A database server can do 12,000 operations per second. There are 4,000 writes per second and 60,000 reads. How many read replicas do you need if the primary serves no reads?`, a: 8, l: 'replicas', hint: R`What remains for reads on each one?`, sol: R`$12{,}000 - 4{,}000 = 8{,}000$ each, and $60{,}000/8{,}000 = 7.5$, so 8. Take 9 to survive the loss of one.`, miss: [[5, R`Each replica must also apply all the writes.`]] }],
 ['ck', { k: 'choice', q: R`A report page takes 4 s because of a missing index. It is opened by 300 people per day, each with other filters. Which cure is best?`, o: [
   [R`Cache the pages for an hour`, false, R`Other filters, other keys: almost no hits.`],
   [R`Add the index`, true, R`It helps everyone, also the first one, and makes no second copy.`],
   [R`Three read replicas`, false, R`Then three servers take 4 seconds each.`]],
   hint: R`Is the same answer needed twice?`, sol: R`No repetition means no cache. A slow query stays slow on every replica.` }]
]},

{ id: 'l2', lv: 2, title: 'Compute it before anyone asks', goal: 'Use materialised views, and choose between rebuilding and adding only what is new.', b: [
 ['p', R`“How many visitors did each museum have per day?” The answer is a sum over 400 million tickets. Nine minutes of work, for a small table as the result. Thousands of people look at it. It would be silly to do these nine minutes when they ask. Do them <b>before</b>, and store the result. This is <b>precomputation</b>.`],
 ['p', R`Databases have a tool for it: the <b>materialised view</b>. A normal view is only a stored question. A materialised view stores the question <b>and the answer</b>.`],
 ['viz', 's05_matview', 'First scene: which step costs nine minutes, and how often? Second scene: what is the price for being always exact?'],
 ['p', R`<table class="t"><thead><tr><th></th><th>Rebuild it all</th><th>Add only what is new</th></tr></thead><tbody>
<tr><td>Work per refresh</td><td>all data, each time</td><td>only the changes</td></tr>
<tr><td>Age</td><td>up to one interval plus the run time</td><td>zero, or the delay of a queue</td></tr>
<tr><td>After a mistake</td><td>the next run repairs it</td><td>the error stays in the sum for ever</td></tr>
<tr><td>Difficult for</td><td>large data, short intervals</td><td>medians, distinct counts, deletions, changed rows</td></tr>
<tr><td>New problem</td><td>heavy load at each run</td><td>many writers on one row</td></tr></tbody></table>`],
 ['rule', 'The usual mixture', R`Add the new rows during the day, and rebuild yesterday completely each night. The nightly run repairs all small errors of the day.<br>Or: a stored sum for all finished hours, plus a live query for the current hour only.`],
 ['ex', 'Is it worth it?', R`The daily table is read 50,000 times per day. A live query would cost 9 minutes, or 0.4 seconds if limited to one museum and one month.`, [
   R`Live, the light version: $50{,}000 \times 0.4\,\text{s} = 20{,}000$ s of database time per day, more than 5 hours.`,
   R`Rebuild every hour: $24 \times 540\,\text{s} = 12{,}960$ s, 3.6 hours. Not much better!`,
   R`Adding: 1.2 million tickets per day × 0.1 ms more per sale = 120 s.`,
   R`✓ The refresh has a price too. Compute both sides before you say “precompute”.`]],
 ['p', R`The many-writers problem has a simple cure as well. If 300 sales per second change the same counter row, they wait for each other. Collect them: write each sale to its table only, and let a small job add the new ones to the counter every 5 seconds, in one update. Now the sum is 5 seconds old, and there is one writer. Workbook 10 goes much deeper into this.`],
 ['trap', R`Refreshing a view on every page load, “so that it is always fresh”. Then you have a slow query with an additional write. A view needs a rhythm that is independent of the readers.`],
 ['ck', { k: 'choice', q: R`A summary “sum of sales per shop” is kept by adding each new sale. Last week a bug booked 2% of the sales twice, and the sales table was corrected yesterday. What about the summary?`, o: [
   [R`It is correct, because it is computed from the sales`, false, R`It was computed <b>when</b> the wrong rows arrived. The correction did not pass through it.`],
   [R`It is still wrong and must be rebuilt for the affected days`, true, R`Adding never looks back. So always keep a way to rebuild.`],
   [R`The error disappears after some days`, false, R`Sums do not forget.`]],
   hint: R`Does anything look at the old rows again?`, sol: R`Every summary needs a rebuild button, for a chosen range of days.` }],
 ['ck', { k: 'num', q: R`A view is rebuilt every 15 minutes, and one run takes 4 minutes. A run reads the data as they were at its start. How old can the shown result be at most, in minutes?`, a: 19, l: 'minutes', hint: R`Think of the moment just before a new result appears.`, sol: R`A result shows the state at the start of its run. It is replaced when the next run (15 minutes later) is ready (4 minutes more): 19 minutes.`, miss: [[15, R`The next result needs 4 minutes to be computed.`], [4, R`That is the age when it appears.`]] }]
]},

{ id: 'l3', lv: 3, title: 'A page that is always ready', goal: 'Design a denormalised read model, and decide between it and a cache.', b: [
 ['p', R`The page of a painting shows the title, the artist, the room, three exhibitions, the opening hours of the museum and related works. In a clean database these are six tables, so six joins or lookups for each view. A clean database is made for <b>writing</b>: each fact stands in one place. The page wants the opposite: all facts together.`],
 ['p', R`So keep both. The clean tables stay the source of truth. Next to them you keep <b>finished pages</b>, one key per painting, with everything the page needs. A worker listens to the changes and rebuilds the pages that are affected. This second form is called a <b>read model</b>. It is <b>denormalised</b>: the same fact (the name of the artist) now stands in many places.`],
 ['viz', 's05_readmodel', 'Three scenes. In the second one: who notices that the builder is late, and how? In the third: why is a second set of pages built next to the old one?'],
 ['p', R`How is it different from a cache?`],
 ['p', R`<table class="t"><thead><tr><th></th><th>Cache-aside</th><th>Read model</th></tr></thead><tbody>
<tr><td>Who fills it</td><td>the reader who misses</td><td>the change</td></tr>
<tr><td>Holds</td><td>what was asked for lately</td><td>everything</td></tr>
<tr><td>“Not there” means</td><td>ask the source</td><td>it does not exist</td></tr>
<tr><td>First reader</td><td>waits</td><td>as fast as all others</td></tr>
<tr><td>Work grows with</td><td>misses</td><td>changes × pages per change</td></tr>
<tr><td>Stampede, cold start</td><td>yes</td><td>no, but a rebuild takes hours</td></tr></tbody></table>`],
 ['rule', 'Prepare or wait for the question?', R`Let $R$ be the page views per second that a cache would miss, $W$ the changes per second, and $F$ the number of pages that one change touches (the <b>fan-out</b>). If building a page costs the same in both designs, preparing is less work when $$W \times F \lt R_{\text{miss}}.$$ It may be worth it even above that, if the <b>first</b> reader must not wait.`],
 ['ex', 'Two changes, two fan-outs', R`2 changes per second to single paintings, and once per hour the name or dates of an artist, with 3,000 works on average. Page views that a cache would miss: 400 per second.`, [
   R`Paintings: $W F = 2 \times 1 = 2$ builds per second.`,
   R`Artists: $3{,}000 / 3{,}600 \approx 0.8$ builds per second on average, but 3,000 at once.`,
   R`Together 2.8 against 400: prepare the pages.`,
   R`The burst of 3,000 needs a queue: at 100 builds per second it takes 30 seconds. ✓ So the promise is “an artist’s name is right everywhere after one minute”.`]],
 ['p', R`When the fan-out is very large, mix both: put the facts that change rarely into the page, and read the few that change often, or touch millions of pages, at the time of the view. The museum’s opening hours, for example, belong to 200,000 pages. Do not copy them. Look them up under one key.`],
 ['p', R`In books you find this under the name <b>CQRS</b> (command query responsibility segregation): one model for writing, another one for reading. You can use the idea without the big word, and without events everywhere.`],
 ['trap', R`Writing to both in the application: first the table, then the page. If the program dies in between, the two differ for ever, and nobody notices. Unlike a cache, a read model usually has no TTL that heals it. Feed it from the committed change log, or from an outbox table (Workbook 08), and compare samples with the source.`],
 ['ck', { k: 'num', q: R`Each of 5 changes per second touches 60 pages. How many page builds per second does a read model need?`, a: 300, l: 'builds/s', hint: R`$W \times F$`, sol: R`$5 \times 60 = 300$. If a cache would have only 40 misses per second, the cache is less work here.` }],
 ['ck', { k: 'choice', q: R`A key is not found in the read model. What should the page do?`, o: [
   [R`Build it from the source and store it, as in cache-aside`, false, R`Then two writers fill the pages, the reader and the builder, and you have the stale-set race back.`],
   [R`Answer “not found”, and watch the lag of the builder`, true, R`The model claims to be complete. A missing page means that it does not exist, or that the builder has not reached it yet.`],
   [R`Wait until it appears`, false, R`For a painting that does not exist, this would be for ever.`]],
   hint: R`Who is allowed to write pages?`, sol: R`One writer keeps the model simple. For very new objects, the page after the creation can read the source.` }]
]},

{ id: 'l4', lv: 3, title: 'Watching a cache in real life', goal: 'Choose the few numbers that warn you early, and read the cause from the symptom.', b: [
 ['p', R`The dashboard of most teams shows one number for the cache: the hit rate, over everything, on a scale from 0 to 100. On this scale the difference between 97% and 95% is hardly visible. For the database it is 67% more reads. So let us build a better one.`],
 ['p', R`<table class="t"><thead><tr><th>Number</th><th>Why</th><th>Alarm</th></tr></thead><tbody>
<tr><td><b>Misses per second</b>, next to the database limit</td><td>it is what the source feels</td><td>above 50% of the limit</td></tr>
<tr><td>Hit rate <b>per key family</b> (menu, price, …)</td><td>the average hides a family with 3%</td><td>a sudden change</td></tr>
<tr><td><b>Unavailable</b>: timeouts and errors</td><td>they are not misses</td><td>above 0.1%</td></tr>
<tr><td>Load time, p50 and p99</td><td>the size of a stampede is $\lambda \times L$</td><td>twice the normal</td></tr>
<tr><td><b>Survival time</b> of evicted entries</td><td>compared with the TTL it says if memory is short</td><td>below the TTL of important keys</td></tr>
<tr><td>Busiest shard against the average</td><td>hot key, bad spreading</td><td>more than 2 times</td></tr>
<tr><td><b>Share of wrong copies</b></td><td>the only number about correctness</td><td>above your promise</td></tr></tbody></table>`],
 ['h', 'Measuring how wrong you are'],
 ['p', R`The last line is measured by almost nobody, and it is easy. For one hit in 10,000, read the source as well, in the background, and compare. If they differ, wait two seconds and compare again, because a change may be on its way at this very moment. Count what is still different, and record how old it is.`],
 ['p', R`A team at Meta went this way. They built a service that watches for copies that stay wrong for too long, and they were able to improve the share of correct reads from “six nines” (one wrong in a million) to “ten nines” (one in ten billion). The most important step was not a clever protocol. It was the measurement, which showed them <b>where</b> copies went wrong.`],
 ['viz', 's05_symptom', 'Read the symptom, name the cause. The time pattern and the number of affected nodes are your best hints.'],
 ['ex', 'From a symptom to a cause in four steps', R`10:15: the page is slow. Hit rate 96% → 88%.`, [
   R`<b>Which family?</b> Only <code>price</code> fell, from 98% to 70%. The others are normal. So it is not memory and not a dead node.`,
   R`<b>Since when?</b> Since 10:02, in one step. A release at 10:01.`,
   R`<b>What changed?</b> Number of keys in the family: 40,000 → 900,000. The key now contains the visitor’s country <b>and city</b>.`,
   R`<b>Cure:</b> go back to the old version. The old keys are still alive, so the hit rate returns at once.`,
   R`✓ Four questions: which family, since when, in one step or slowly, and how many keys.`]],
 ['rule', 'Every key family has a birth certificate', R`Name, example key, owner, source of truth, maximum age, how it is deleted, size, and what happens without the cache. One line per family in a table in the code. If somebody cannot fill in a line, the family should not exist.`],
 ['trap', R`Improving the hit rate as a goal of its own. Ways to raise it: longer TTL (more wrong copies), caching cheap things that are read often (no gain), counting the lookups of a loop. All of them make the number nicer and the system no better. The goal is less waiting and less load at an accepted age.`],
 ['ck', { k: 'num', q: R`50,000 reads per second. The hit rate falls from 98% to 96.5%. By how many percent does the load on the source rise?`, a: 75, l: '%', hint: R`Compare the miss rates.`, sol: R`From 2% to 3.5%: $3.5/2 = 1.75$, so 75% more (1,000 → 1,750 per second).`, miss: [[1.5, R`That is the change of the hit rate in points.`]] }],
 ['ck', { k: 'choice', q: R`You compare one of 10,000 hits with the source. 0.3% differ at first, and after two more seconds 0.001% still differ. What do you conclude?`, o: [
   [R`0.3% of all reads are wrong, an alarm`, false, R`Most of them are changes on their way that arrive within two seconds.`],
   [R`Most differences are normal delay; the 0.001% are copies that stay wrong, and these need an investigation`, true, R`The second look separates “late” from “lost”.`],
   [R`The method is useless because it changes the result`, false, R`It only reads.`]],
   hint: R`What is the second comparison for?`, sol: R`Late copies are covered by your promise about age. Lost invalidations are bugs, and their keys show you which code path makes them.` }]
]},

{ id: 'l5', lv: 4, title: 'Does this copy earn its place?', goal: 'Compute the break-even interval of an item, and the monthly result of a whole cache.', b: [
 ['p', R`Memory is rented by the month, whether anybody reads the item or not. A read from the database costs something each time. So for every item there is a break-even: if it is read more often than once per $T^*$, keeping it is cheaper. If it is read less often, reading it again is cheaper.`],
 ['rule', 'Break-even interval', R`Size $z$, price of memory $p_m$ per byte and second, cost of one read from the source $c_r$: $$T^{*} = \frac{c_r}{z \, p_m}.$$ Keep an item if it is read more often than once every $T^*$.`],
 ['viz', 's05_money', 'Find the break-even for 2 KB, for 20 KB and for 200 KB. Then make the source more expensive: 1 dollar per million reads.'],
 ['ex', 'Your own numbers, step by step', R`A database server costs 2 dollars per hour and serves 5,000 reads per second at its best. Cache memory costs 10 dollars per GB and month. Item: 2 KB with overhead.`, [
   R`One read: $2 / (3{,}600 \times 5{,}000) = 1.1 \times 10^{-7}$ dollars, or 0.11 dollars per million.`,
   R`Memory for 2 KB: $2 \times 10^{-6}\ \text{GB} \times 10 = 2 \times 10^{-5}$ dollars per month.`,
   R`Break-even: $2 \times 10^{-5} / 1.1 \times 10^{-7} = 180$ reads per month: one every 4 hours.`,
   R`For 200 KB with the same read cost: one every 2.4 minutes.`,
   R`✓ So a small item that is read twice a day does <b>not</b> pay for its place in money. It may still be worth it, for speed.`]],
 ['p', R`This way of thinking is old and famous. In 1987 Jim Gray and Franco Putzolu asked the same question about disk and memory, and got the <b>five-minute rule</b>: a page that is used at least every five minutes should stay in memory. The prices have changed by huge factors since then, and the formula has not. It works for every pair of storage levels: memory against SSD, SSD against object store, edge against origin.`],
 ['h', 'The whole cache'],
 ['ex', 'Two companies, the same cache', R`Three nodes: 900 dollars per month. Care and extra complexity: about a day of work per month, 600 dollars. Hit rate 92%.`, [
   R`Company A: 20,000 reads per second. Saved: 18,400 per second, or $4.8 \times 10^{10}$ per month, at 0.11 per million: about 5,250 dollars.`,
   R`Result for A: $5{,}250 - 1{,}500 = +3{,}750$ dollars per month.`,
   R`Company B: 300 reads per second. Saved: about 80 dollars. Result: $-1{,}420$ dollars.`,
   R`✓ B should cache only if waiting time is the reason: say the page gets 200 ms faster, and this is worth more than 1,420 dollars per month. That is a fair reason. But say it aloud.`]],
 ['p', R`Real savings come in steps: the database bill falls only if you can use a smaller server or one replica less. And a cache that hides 92% of the reads may allow you to skip the work of splitting the database for two years. This is often worth more than everything above.`],
 ['trap', R`Paying for the tail. The first 20% of the memory brings most of the hits (Unit 3). The last 50% often brings one or two points, and its items are read less than once per $T^*$. Use the miss-ratio curve and stop where a further GB costs more than the reads it saves.`],
 ['ck', { k: 'num', q: R`Memory costs 8 dollars per GB and month. Reads cost 0.2 dollars per million. An item has 50 KB. How many reads per month are the break-even? (1 GB = 1,000,000 KB)`, a: 2000, l: 'reads', hint: R`Cost of the place per month, divided by the cost per read.`, sol: R`Place: $50/10^6 \times 8 = 4 \times 10^{-4}$ dollars. Read: $2 \times 10^{-7}$. Quotient: 2,000 reads per month, one every 22 minutes.` }],
 ['ck', { k: 'choice', q: R`An answer costs 3 dollars to produce, because an outside service is paid per request. It has 100 KB, is read about twice per month, and does not change. Keep it?`, o: [
   [R`No, twice per month is far below the usual rate`, false, R`The usual rate belongs to usual read costs. Here a read costs 3 dollars.`],
   [R`Yes, at least on disk or in an object store: storage costs a tiny part of a cent`, true, R`The break-even depends on the cost of the miss. For expensive answers, keep them for months, in a cheap place.`],
   [R`Only in the browser`, false, R`Then every person pays 3 dollars again.`]],
   hint: R`Put $c_r = 3$ into the formula.`, sol: R`100 KB in memory cost 0.001 dollars per month. Any repetition pays. Such answers belong into durable storage and not only into a cache that evicts.` }]
]},

{ id: 'l6', lv: 4, title: 'When the cache gives your page to a stranger', goal: 'Recognise poisoning, deception and mixed answers, and design so that they cannot happen.', b: [
 ['p', R`A slow page is annoying. A page that shows someone else’s address is a reportable data breach. Shared caches are a special danger here, because one wrong answer is not given to one person. It is given to everybody who asks for this key.`],
 ['viz', 's05_poison', 'Three attacks or accidents. In each one find the moment when a private or manipulated answer gets a public name.'],
 ['p', R`All three have the same root, and you know it from Unit 1: <b>the name under which an answer is handed out does not say everything that shaped it</b>. Usually this name is the key. In the third scene it is the place in the line of answers.`],
 ['p', R`<table class="t"><thead><tr><th>Name</th><th>What the name did not say</th><th>Cure</th></tr></thead><tbody>
<tr><td><b>Poisoning</b></td><td>a header that the app uses but the cache ignores</td><td>remove unknown headers at the edge; never build a page from an input that is not in the key</td></tr>
<tr><td><b>Deception</b></td><td>who is logged in; the cache guessed from the end of the address</td><td>store only what the app marks as public; answer 404 for strange paths</td></tr>
<tr><td><b>Missing user ID</b></td><td>the user or tenant</td><td>one function that builds keys, with the owner as a required argument</td></tr>
<tr><td><b>Mixed answers</b></td><td>which question this answer belongs to</td><td>close a connection after a cancelled call; check the owner in the value</td></tr></tbody></table>`],
 ['p', R`These things happen to good teams. On 25 December 2015 the game shop Steam showed account pages of other people for more than an hour. During an attack with a flood of requests, a caching rule had been changed in a hurry, and some pages with personal data were stored as if they were public. About 34,000 people were affected. In March 2023 some users of ChatGPT saw titles of other people’s conversations, and payment details of 1.2% of the active paying users may have been visible within a window of nine hours. The cause was a bug in a Redis client library, the third scene of the figure: a cancelled request left an unread answer in a shared connection.`],
 ['rule', 'Four walls', R`<b>1. Private by default.</b> Nothing is stored in a shared cache unless the code says <code>public</code>.<br><b>2. The owner is in the key</b>, and in the value.<br><b>3. Check on the way out:</b> <code>if entry.owner != current_user: treat as a miss, and raise an alarm</code>.<br><b>4. Rights are checked at each request.</b> The cache may keep the document, not the permission to see it, or only for seconds.`],
 ['ex', 'What the third wall would have done', R`One line of code after each read of a personal entry: compare the owner in the value with the user of the request.`, [
   R`The key is wrong (user ID forgotten): the value says “Ana”, the request says “Ben”. Blocked.`,
   R`The answers on a connection are shifted by one: the same. Blocked.`,
   R`Two services use the same key name for different things: blocked.`,
   R`✓ One cheap comparison catches three different kinds of bugs, also those in libraries that you did not write. After the 2023 incident, a check of this kind was one of the published measures.`]],
 ['h', 'Smaller things that belong on your list'],
 ['p', R`<ul><li><b>Do not run objects from the cache.</b> Some languages can turn stored bytes into live objects (Python’s <code>pickle</code>, Java serialisation). Whoever can write into your cache can then run code on your servers. Store plain data such as JSON.</li>
<li><b>Close the door.</b> The cache belongs in a private network, with a password and encryption. Thousands of open Redis servers were found on the internet and misused.</li>
<li><b>Deleted means deleted everywhere.</b> If a person asks for the removal of his data, copies must go as well. The longest TTL is your honest answer to “how long does it take?”.</li>
<li><b>Logout.</b> After a logout or a changed password, a cached session must not live on for an hour.</li>
<li><b>Time tells.</b> A fast answer reveals that somebody asked for the same thing before. For very sensitive content do not share the cache at all.</li></ul>`],
 ['trap', R`Turning on caching at the edge during an attack or a traffic peak, in a hurry, for “everything”. This is the moment when mistakes are most likely. Prepare the emergency rules on a calm day, for an explicit list of public paths, and test them with two logged-in users.`],
 ['ck', { k: 'choice', q: R`A page uses the header <code>X-Forwarded-Host</code> to build its links. The CDN does not have this header in its key. Which is the best repair?`, o: [
   [R`A shorter lifetime at the CDN`, false, R`Then the attacker repeats his request more often.`],
   [R`Do not use this header in the page. Take the host name from the configuration, and remove the header at the edge.`, true, R`What is not used cannot poison.`],
   [R`Put all headers into the key`, false, R`Then nearly every request is different, and the hit rate is zero.`]],
   hint: R`Which input shaped the page without being in the key?`, sol: R`Either put it into the key or do not use it. For this header the second is right.` }],
 ['ck', { k: 'choice', q: R`Which of these answers may be stored in a <b>shared</b> cache under the key <code>doc:77</code>?`, o: [
   [R`The document, together with “Ana may read it”`, false, R`Ben asks for doc:77 and gets Ana’s right as well.`],
   [R`The document only. The right to read it is checked for each request before it is returned.`, true, R`Content is the same for all. Rights depend on the person and can be withdrawn at any moment.`],
   [R`The finished page with Ana’s name at the top`, false, R`This is a personal page under a public name.`]],
   hint: R`Which part is the same for everybody?`, sol: R`Separate what is shared (content) from what is personal (rights, name). This also raises the hit rate.` }]
]},

{ id: 'l7', lv: 4, title: 'Mock interview: half a million product pages per second', goal: 'Carry one design from the first question to the behaviour at 100 times the size.', b: [
 ['p', R`Now use everything in one piece. Take paper, start the clock, and answer each phase in your own words <b>before</b> you open the points. Speaking aloud helps. In a real interview the thinking has to be audible.`],
 ['p', R`What makes this task good: the page is not <b>one</b> thing. Title, price, stock and delivery promise change at different speeds, and a wrong price hurts more than a wrong rating. If you treat the page as one block, you will either be too slow or too wrong.`],
 ['rule', 'How to use the 45 minutes', R`Say the staleness budget first, then the numbers, then the drawing. In the deep dives choose the most dangerous thing yourself, before the interviewer does. End with what you would watch and how you would test it.`],
 ['viz', 's05_product', 'Write first, then compare with the points and with one possible answer.'],
 ['p', R`After the first round, go through the points you missed. Are they all of one kind? Many people forget the numbers behind each layer, or what happens without the cache. This is your training plan for the next round.`],
 ['trap', R`Starting with the drawing. “CDN, load balancer, service, Redis, database” takes two minutes and fits every question. It shows nothing. The interesting part is why the live part has 2 seconds and the static part 60, and what the television at 12:00 does to both.`],
 ['ck', { k: 'num', q: R`In this design, 75,000 views per second go to one product. If the CDN does not help at all and each of 300 page servers keeps the live part in its own memory for 1 s, how many reads per second reach the shared cache for this key?`, a: 300, l: 'reads/s', hint: R`Servers × reads per second and server.`, sol: R`One per second and server: 300. The traffic of 75,000 does not matter any more.` }],
 ['ck', { k: 'choice', q: R`The price must fall at exactly 12:00:00 on all pages. Which design is the calmest?`, o: [
   [R`Delete all copies at 12:00:00`, false, R`Everybody misses in the busiest second of the year.`],
   [R`Distribute “1,999 until 12:00, then 199” in advance and let the page choose by the clock`, true, R`The change is already everywhere before it happens. The check at checkout uses the same rule on the server’s clock.`],
   [R`A TTL that ends at 12:00:00 everywhere`, false, R`The same crowd as with a delete.`]],
   hint: R`What is known before 12:00?`, sol: R`If you know a change in advance, make the time part of the data. Then nothing has to be invalidated at the critical moment.` }]
]},

{ id: 'l8', lv: 4, title: 'Mock interview: build the cache itself', goal: 'Design a shared cache service for many teams, including isolation and recovery.', b: [
 ['p', R`This time you are on the other side. You do not use a cache, you <b>offer</b> one. 300 teams, 40 TB, 30 million operations per second. The technical core is known to you by now: slots, eviction, leases, limits. New is the question of how strangers share a system without hurting each other.`],
 ['viz', 's05_service', 'Take 45 minutes. Say at the beginning what your service does <b>not</b> promise.'],
 ['rule', 'What separates a good answer from a very good one', R`Good: slots, replicas, LRU, monitoring.<br>Very good: a <b>contract</b> that includes the loss of data; limits per team on <b>misses</b>, because they protect the databases behind; a plan for hot keys that works without calling anybody; a release process that never empties much at once; and proof by drills.`],
 ['p', R`A question for the end: would you build it yourself at all? With 40 TB and 300 teams it can be right. With 200 GB and five teams, use a ready service from your cloud provider and invest the time in key design and measurement. Saying this is a sign of experience.`],
 ['trap', R`Promising too much. “Our cache is highly available and durable” makes teams store precious data in it. Then you can never again restart a node without fear. A clear “any entry may vanish at any moment”, proven once per quarter, keeps the service simple for years.`],
 ['ck', { k: 'choice', q: R`Why should the service limit the number of <b>misses</b> that a team gets permission to load per second?`, o: [
   [R`Misses cost the cache more than hits`, false, R`For the cache itself they are cheap.`],
   [R`After a loss of data, all misses arrive at the team’s database at once. The cache is the only place that sees them all and can slow them down.`, true, R`The lease is the permission. If it is given out at the speed of the database, a cold start becomes a slow start and not an outage.`],
   [R`To improve the hit rate`, false, R`It protects the source. The hit rate even recovers a bit slower.`]],
   hint: R`Who suffers when a cache is empty?`, sol: R`A good platform protects its customers from its own failures.` }]
]},

{ id: 'l9', lv: 2, title: 'Know this cold', goal: 'Check yourself against the full list, and use the decision guide on a real case.', b: [
 ['p', R`Everything in this workbook hangs on one sentence: <b>a cache is a second copy, and every second copy can be wrong</b>. So for each piece of data you now ask: how wrong, for how long, and who notices?`],
 ['viz', 's05_decide', 'Take three pages of a product that you use every day. Walk through the guide for each one.'],
 ['h', 'Formulas'],
 ['p', R`<table class="t"><thead><tr><th>Question</th><th>Formula</th><th>Example</th></tr></thead><tbody>
<tr><td>Load behind a cache</td><td>$R\,(1-h)$; without it $\frac{1}{1-h}$ times more</td><td>95% → 90%: load doubles</td></tr>
<tr><td>Hit rate from a TTL</td><td>$\frac{\lambda T}{1+\lambda T}$</td><td>1 read per 10 s, TTL 60 s: 86%</td></tr>
<tr><td>Equal loads per expiry</td><td>$\lambda \times L$</td><td>200/s × 1 s = 200</td></tr>
<tr><td>Jitter</td><td>$N / (j \times \text{TTL}) \le$ limit</td><td>10,000 keys, 200/s, 300 s: 17%</td></tr>
<tr><td>Early refresh (XFetch)</td><td>chance $e^{-g/(\beta\delta)}$; about $e^{1/\beta}$ loads</td><td>2.7 loads at $\beta=1$</td></tr>
<tr><td>Hot key with local cache</td><td>servers ÷ local TTL</td><td>100 servers, 1 s: 100/s</td></tr>
<tr><td>Adding machine $n+1$</td><td>slots: $\frac{1}{n+1}$ move; modulo: $\frac{n}{n+1}$</td><td>5 → 6: 17% or 83%</td></tr>
<tr><td>Slow command</td><td>felt for $B/(1-\rho)$</td><td>80 ms at 60%: 200 ms</td></tr>
<tr><td>Replicas</td><td>$n\,(C - w)$ reads</td><td>5 × 8,000</td></tr>
<tr><td>Front cache for balance</td><td>about $n\ln n$ to $2n\ln n$ entries</td><td>100 servers: 460 to 920</td></tr>
<tr><td>Break-even</td><td>$T^* = c_r/(z\,p_m)$</td><td>2 KB: about 4 hours</td></tr></tbody></table>`],
 ['h', 'Five illnesses and their cures'],
 ['p', R`<table class="t"><thead><tr><th>Illness</th><th>Sign</th><th>Cure</th></tr></thead><tbody>
<tr><td>Stampede</td><td>the same query hundreds of times in a second</td><td>single flight, lease, old copy while refreshing</td></tr>
<tr><td>Wave</td><td>peaks in the rhythm of the TTL</td><td>jitter, warm-up in steps</td></tr>
<tr><td>Penetration</td><td>reads for things that do not exist</td><td>check the form, short negative copies, Bloom filter</td></tr>
<tr><td>Hot key</td><td>one shard at 100%</td><td>local cache for a second, several copies</td></tr>
<tr><td>Collapse that stays</td><td>cause gone, still down</td><td>limit at the door, no retries, traffic back in steps</td></tr></tbody></table>`],
 ['h', 'Keeping copies right'],
 ['p', R`<table class="t"><thead><tr><th>Tool</th><th>Protects against</th><th>Does not protect against</th></tr></thead><tbody>
<tr><td>TTL</td><td>everything, after a while</td><td>wrong copies until then</td></tr>
<tr><td>Delete after commit</td><td>normal changes</td><td>late stores, crash in between</td></tr>
<tr><td>Lease or version</td><td>late stores</td><td>a delete that was never sent</td></tr>
<tr><td>Deletes from the change log</td><td>crashes, writers you forgot</td><td>the delay of the log</td></tr>
<tr><td>Read the source</td><td>all of it</td><td>load</td></tr></tbody></table>`],
 ['h', 'You are done when you can …'],
 ['p', R`<ul><li>say in one minute why 90% is not “a bit less” than 95%;</li>
<li>name six places for a copy, and choose one with a reason;</li>
<li>build a key that contains everything that changes the answer, and nothing else;</li>
<li>draw the stale-set race from memory, and stop it with a lease or a version;</li>
<li>explain why a program should delete and not update a copy after a write;</li>
<li>choose a TTL from a promise about age, and jitter from a number;</li>
<li>write single flight, including the case that the load fails;</li>
<li>follow LRU, LFU, CLOCK and SIEVE on paper, and say for which traffic each one loses;</li>
<li>compute a miss-ratio curve from a short list of requests;</li>
<li>estimate the memory of a cache with overhead, copies and reserve;</li>
<li>show with numbers what happens to the database when the cache disappears, and what your plan is;</li>
<li>explain a metastable failure, find the tipping point, and lead a team out of it;</li>
<li>decide between a cache, replicas, a materialised view and a read model;</li>
<li>find the missing key part in a cache that shows a stranger’s page;</li>
<li>say “no cache here”, and defend it.</li></ul>`],
 ['trap', R`Believing that you know it because you have read it. Close the page and explain the stale-set race to somebody, with a pen. The place where you hesitate is the lesson to read again.`],
 ['ck', { k: 'choice', q: R`Last question. A new feature shows “your 5 last orders”. It is read about once per customer and day, and the query takes 4 ms with an index. Someone proposes Redis. Your answer?`, o: [
   [R`Yes, with a TTL of one hour`, false, R`Read once per day: the copy is dead before the second read. You get 0% hits and a new source of errors.`],
   [R`No. It is fast, rarely repeated, and personal. If anything, let the browser keep it.`, true, R`Good judgement is knowing when the second copy is not worth it.`],
   [R`Yes, with a TTL of one week and deletes`, false, R`Memory for every customer, to save one query of 4 ms per day.`]],
   hint: R`Go through the guide: is the same answer needed again before it changes?`, sol: R`No repetition, no expensive work, private data. Three reasons against, none in favour.` }]
]}
],
practice: [
 [1, R`Sort these needs into “index”, “replica”, “materialised view”, “cache”, “read model” and give one reason each: (a) the home page of a newspaper, 20,000 views per second; (b) analysts run many different heavy queries during the day; (c) “find a customer by e-mail” takes 3 s; (d) turnover per region and month; (e) a product page built from nine tables that must be fast for the very first visitor.`, R`Repeated? Different? Missing index? Sum? First visitor?`, R`(a) Cache: the same answer for all, thousands of times. (b) Replica: different questions each time, keep them away from the main database (a separate analytics store is the next step, Workbook 10). (c) Index: no copy needed. (d) Materialised view: a sum over many rows, with a small result. (e) Read model: the first visitor must not wait, and the joins are known in advance.`],
 [2, R`6 replicas, each server can do 15,000 operations per second, 5,000 writes. (a) Read capacity? (b) Writes grow to 11,000. What is left? (c) What would you do?`, R`$n(C-w)$`, R`(a) $6 \times 10{,}000 = 60{,}000$. (b) $6 \times 4{,}000 = 24{,}000$: the reads fall by 60% although no machine was lost. (c) More replicas bring only 4,000 each, and the primary itself is at 73% with writes only. The problem is writing now: collect writes, move heavy tables away, or split the data by key (Workbook 04). A cache lowers reads but does not help the primary with its writes. A weak answer adds six more replicas.`],
 [2, R`A materialised view “best-selling products per category” is rebuilt every 10 minutes, and the run takes 8 minutes. The data grow by 5% per month. What happens in the next half year, and what do you change?`, R`$8 \times 1.05^n$`, R`$8 \times 1.05^{n} > 10$ after about 4.6 months ($\ln 1.25 / \ln 1.05$). Then a run is not finished when the next one starts: they overlap, slow each other down, and block the database. Even today it is busy with it 80% of the time. Change: keep sums per category, product <b>and hour</b>; compute only the current hour again each time; add the finished hours. The work then depends on one hour of data. Protect the job against overlapping (skip if one is running). And ask: does anyone need 10 minutes, or is an hour enough?`],
 [2, R`<b>Find the bug.</b><pre class="code"><code>def key(doc_id, lang):
    return f"doc:{doc_id}:{lang}"

def show(user, doc_id):
    page = cache.get(key(doc_id, user.lang))
    if page is None:
        doc = db.load(doc_id)
        if not may_read(user, doc):
            return forbidden()
        page = render(doc, user)
        cache.set(key(doc_id, user.lang), page, 300)
    return page</code></pre>`, R`When is the right to read checked? What does render know?`, R`Two errors. (1) The permission is checked only on a miss. After Ana (allowed) has opened the document, Ben (not allowed) gets it for five minutes. The check must stand <b>before</b> the return in every case. (2) <code>render(doc, user)</code> gets the user, so the page may contain Ana’s name or her edit buttons, but the user is not in the key. Cache the document or a neutral page, check the rights for each request, and add the personal parts afterwards. For the check you need the owner or group of the document: store these with the entry, or in an own entry that is deleted when rights change.`],
 [3, R`An artist with 40,000 works changes her name. Your read model needs 25 ms per page build on 4 workers. How long are pages wrong? The product owner accepts 1 minute. Give three designs that meet it.`, R`Work = pages × time ÷ workers. Or avoid the copies.`, R`$40{,}000 \times 0.025 / 4 = 250$ s, more than 4 minutes. Designs: (1) More workers during bursts: 17 or more, if the source can take the reads; use batches, because the 40,000 pages share the same artist and museum data, which cuts the time per page strongly. (2) Do not copy the name: the page stores the artist’s ID, and the view adds the name from one small, cached entry. Then the change is one key. (3) Order the work: rebuild the most viewed pages first; 5% of the pages get most of the views and are ready in 13 seconds, the rest later. (3) does not meet the promise for all, but for nearly all views. A strong answer also protects normal changes: bursts go into a second queue, so that a single corrected title does not wait behind 40,000 pages.`],
 [3, R`A company wants to add a cache in front of a paid address service (0.4 cents per request, 3 million requests per month, 60% repeated within 30 days, each answer 1 KB). Contract: answers may be stored for at most 30 days. Compute the benefit, choose the storage, and name one legal and one technical risk.`, R`Which requests can be saved? What do 30 days of answers need as space?`, R`Requests cost $3 \times 10^6 \times 0.004 = 12{,}000$ dollars per month. 60% saved: 7,200 dollars. Storage: at most 3 million × 1 KB = 3 GB; even in memory about 30 dollars per month, and a normal table with an expiry date is enough and survives restarts. That matters: a cache that is emptied costs thousands of dollars here. Memory with eviction is the wrong place. Risks: legal: the 30 days must really be kept (delete, also in backups), and addresses are personal data. Technical: bad keys. “12 Main St” and “12 main street” are the same address: normalise before you build the key, or the 60% will be 35%. Wrong answers stay for 30 days: give support a way to delete one.`],
 [3, R`Your monitoring compares 1 of 5,000 hits with the source. In the family <code>stock</code> 0.8% stay wrong after 5 seconds, in all others under 0.001%. The TTL is 10 minutes, and the code deletes after each write. List possible causes, and an experiment for each.`, R`Who else writes? Which step can get lost? Is the comparison itself fair?`, R`(1) A writer that does not delete: a warehouse import, a script, another service. Experiment: for the wrong keys look up the last writer in the change log. If they are all one program, you have it. (2) Stale-set race: stock changes often and is read often, so it is likely here. Experiment: store the version with the copy; if the wrong copies carry the version just before the last change and were stored within milliseconds after the delete, it is the race. Cure: lease or version check. (3) The load reads from a replica that is behind. Experiment: compare the time of the store with the replication lag. Cure: load from the primary after a delete, or delay a second delete. (4) Lost deletes: timeouts of the delete call are ignored. Experiment: count errors of the delete call. Cure: deletes from the change log. (5) The measurement: rounding, or a field such as “updated at” that always differs. Look at ten examples by hand first. That is the cheapest experiment, so do it first.`],
 [3, R`Two teams argue. Team A: “Put GraphQL or API answers into the CDN for 10 seconds, that solves everything.” Team B: “Our answers are personal, so nothing can be cached.” Write a proposal that uses the best of both.`, R`Which part of an answer is personal?`, R`Split the answer. Usually most bytes are the same for all: products, texts, prices per country. Personal are the name, the basket, the prices of a contract, the rights. Public parts get their own address, <code>public, s-maxage=10, stale-while-revalidate=60</code>, and a key with language and country. Personal parts are a second small request, <code>private, no-store</code>, answered by the service. Benefits: the CDN takes most of the traffic, and personal data never reach a shared cache. Rules: the public request is sent without cookies, and the edge removes them; an answer that sets a cookie is never stored; a test with two logged-in users runs in each release. Price: two requests per page and some work in the client. Team A forgot leaks, team B forgot to look inside the answer.`],
 [4, R`<b>Cache or read model, with numbers.</b> A page: 6,000 views/s, build cost 30 ms of database time. 2,000,000 pages. Changes: 40 per second, each touching 12 pages. With a TTL of 5 minutes and deletes, the cache reaches 93%. Compute the database time per second for (a) no copy, (b) cache, (c) read model, (d) a mixture where the 10% most viewed pages, which get 85% of the views, are prepared and the others are cached with 60% hits. Changes are spread evenly over all pages. Which one do you choose, and what does the table not show?`, R`Builds per second × 0.03 s. In (d) only 10% of the touched pages are prepared.`, R`(a) $6{,}000 \times 0.03 = 180$ s per second: 180 busy cores. (b) $6{,}000 \times 0.07 = 420$ builds: 12.6. (c) $40 \times 12 = 480$ builds: 14.4. (d) Prepared: 10% of 480 = 48 builds. Others: 15% of the views = 900/s, 40% missed = 360 builds. Together 408 builds: 12.2.<br>The three designs are nearly equal in work, so the work does not decide. What the table does not show: (b) has stampedes, a cold start (180 cores needed!) and slow first readers. (c) has none of these, steady load, but needs a change log, a builder, a rebuild of 2 million pages ($2 \times 10^6 \times 0.03 = 60{,}000$ s of work, 1 hour on 17 cores), and storage for everything. (d) has the complexity of both. If changes grow, (c) grows with them; if views grow, (b) grows. With steady views and a strict promise for the first reader: (c). For a small team without a change log: (b) with single flight, old copies and a load limit. A weak answer chooses by the smallest number, 12.2.`],
 [4, R`<b>A post-mortem.</b> Timeline: 14:00 a deploy renames the cache key prefix. 14:01 the hit rate goes from 97% to 0%. 14:02 the database is at 100%, requests take 20 s. 14:05 the team rolls back to the old prefix. 14:06 the hit rate rises to 40%, then falls to 10%. 14:30 still down. Load 25,000 reads/s; the database can finish 3,000/s; TTL 120 s; about 150,000 keys; clients try 3 times in total. Explain every line, compute whether the system can recover alone, and write the action plan for 14:30 and for the week after.`, R`Why did the hit rate fall again after the rollback? Use the formula from the lesson about metastable failures.`, R`14:01: a new prefix is a complete cold start: 25,000 instead of 750 reads/s, 8 times the limit, with tries up to 75,000. 14:05: the rollback was right, and the old copies were still there, but only those younger than 120 s. Since 14:01 nobody had refreshed the old names, so at 14:05 nearly all were dead; what lived gave 40% for a moment, then also expired. Refills came too slowly.<br>Alone? $\frac{C^2T}{rDK} = \frac{9 \times 10^6 \times 120}{3 \times 25{,}000 \times 150{,}000} = \frac{1.08 \times 10^9}{1.125 \times 10^{10}} = 0.096 \lt 0.25$: there is a stuck state at $w = (1-\sqrt{1-0.384})/2 = 10.8\%$. This is what they see. It will not recover by itself. Tipping point: $1 - 3{,}000/25{,}000 = 88\%$.<br>14:30: (1) turn retries off. Then the value is 0.288, just above 0.25: it would recover, but slowly. (2) So also limit the reads that reach the database to 2,500 per second and refuse the rest early, or let in only 20 to 30% of the users. (3) Raise the TTL to 30 minutes for now, with deletes working, so that copies stop dying. (4) Preload the 20,000 most popular keys at a fixed speed. (5) Open in steps when the hit rate is above 90%, with a pause at each step.<br>Week after: a change of the key format goes out with a fallback to the old key and in steps of 5%; admission limit and single flight in the shared library; retry budget; serve old copies (hard TTL one day); alarm on misses per second; a drill at real load. What weak answers miss: “the rollback came four minutes too late” is the central fact, and with a longer hard TTL the rollback alone would have worked.`]
]});
}
