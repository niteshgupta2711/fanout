{
COURSE.push({ id: 'c1', num: '1', title: 'A second copy', blurb: 'What a cache is, what a hit rate does to waiting time and to the database, where copies can live, and the three questions to ask about every copy.', lessons: [

{ id: 'l1', lv: 1, title: 'The same question, 400 times a second', goal: 'Notice repeated work and put a number on it.', b: [
 ['p', R`A city library has a web page called “New this week”. To build it, the program asks the database for all books that arrived in the last seven days, joins them with authors and branches, sorts them, and takes the first thirty. That costs about 25 milliseconds (ms) of database time. A <b>database</b> is the program that stores the library’s records and answers questions about them.`],
 ['p', R`On a normal day nobody cares about 25 ms. Then the library is on television, and 400 people open the page every second. Each view costs 25 ms of database work, so every second brings`],
 ['p', R`$$400 \times 25\ \text{ms} = 10{,}000\ \text{ms} = 10\ \text{seconds of work}.$$`],
 ['p', R`One processor core can do one second of work per second. So ten cores are busy all day to build <b>the same list</b> again and again. The list changes about six times a day, when a delivery is unpacked.`],
 ['viz', 's05_repeat', 'Guess both totals after one minute, then press Run. Then set “Keep the answer for” to 5 s, 20 s and 60 s and watch how little the blue line cares.'],
 ['an', R`A tourist office next to the station. People ask “when does the museum open?” all day. The clerk could phone the museum each time. After the third call she writes the answer on a card and reads it from there.`],
 ['p', R`Keep the finished list for 60 seconds and the database builds it once a minute instead of 24,000 times. Nothing became faster. The work simply stopped being repeated. That is the whole idea of this workbook, and almost everything else is about the price of the card on the desk: the museum may change its hours while the card still says the old ones.`],
 ['rule', 'When keeping an answer helps', R`Keeping an answer is worth thinking about when three things are true:<br>• the same question is asked again <b>before the answer changes</b>;<br>• making the answer costs clearly more than fetching a kept one;<br>• an answer that is slightly old does no harm, or you know how to replace it in time.`],
 ['ex', 'Is this page worth it?', R`The page “Opening hours” is viewed 30 times a second. Building it takes 4 ms of database time. It changes twice a year.`, [
   R`Work per second: $30 \times 4 = 120$ ms, so 12% of one core.`,
   R`Kept for 5 minutes, it would be built once per 300 s. Views in that time: $30 \times 300 = 9{,}000$.`,
   R`So 8,999 of 9,000 builds disappear. Saved: practically all of the 12%.`,
   R`Is 12% of a core worth a new thing that can be wrong? On a quiet system, no. On a database that is already 85% busy, yes. ✓ The same numbers can give different decisions.`]],
 ['trap', R`Reaching for a cache because a page is slow. If the 25 ms come from a missing index, fix the query first: it helps every request, including the first one, and no copy can go out of date. Cache <b>repeated</b> work, not badly done work.`],
 ['ck', { k: 'num', q: R`A page is viewed 150 times per second and each build costs 40 ms of database work. How many processor cores are kept busy by this page alone?`, a: 6, l: 'cores', hint: R`Seconds of work that arrive in one second.`, sol: R`$150 \times 0.040 = 6$ seconds of work per second, so 6 cores.`, miss: [[6000, R`That is milliseconds of work per second. One core delivers 1,000 ms per second.`], [3.75, R`You divided 150 by 40. Multiply: every view brings 40 ms.`]] }],
 ['ck', { k: 'choice', q: R`Which of these gains the most from keeping the answer?`, o: [
   [R`The balance of one member’s account, read about once a day by that member`, false, R`Hardly ever asked twice before it changes, and a wrong balance hurts.`],
   [R`The front page, 200 views per second, changed every 10 minutes`, true, R`About 120,000 equal questions between two changes.`],
   [R`A search for a random word, because search is slow`, false, R`Slow, yes, but people type different words. Without repetition a kept answer is never used.`]],
   hint: R`Count how often the same question comes before the answer changes.`, sol: R`Repetition per change is what matters. $200 \times 600 = 120{,}000$ views share one version of the front page.` }]
]},

{ id: 'l2', lv: 1, title: 'Hit, miss, and the sentence behind everything', goal: 'Use the words cache, key, hit, miss and source of truth correctly, and say why every cache can be wrong.', b: [
 ['p', R`Let us give the card on the desk its proper names. A <b>cache</b> is a place that keeps copies of answers so that the next request can skip some work. Each copy is stored under a <b>key</b>, a short name such as <code>book:812</code>. The place where the real record lives is the <b>source of truth</b>, here the loans database.`],
 ['p', R`When the cache has a usable copy, that is a <b>hit</b>. When it has none, that is a <b>miss</b>, and somebody must go to the source.`],
 ['viz', 's05_read', 'Three short stories. Before you open “A wrong hit”, guess which box in the picture knows the truth and which one answers.'],
 ['rule', 'The one sentence', R`<b>A cache is a second copy, and every second copy can be wrong.</b><br>So for each thing you cache, answer three questions: <b>How wrong</b> can it be? <b>For how long?</b> And <b>who notices?</b>`],
 ['p', R`Two things follow at once. First, a cache should be <b>disposable</b>: if you empty it, nothing is lost except time. If throwing it away would lose something, it is not a cache. It is a database without a backup. Second, a miss tells you nothing about the real world. “Not in the cache” and “no such book” are different facts.`],
 ['an', R`A photograph of a notice board. It is quick to look at and you can carry it with you. It was true when it was taken. The photograph never changes when the board does, and it does not know that it is old.`],
 ['ex', 'What does each answer prove?', R`The app looks for <code>book:812</code> and then acts. Say what it knows after each step.`, [
   R`Hit, “on shelf”: it knows what was true when the copy was made. It does not know what is true now.`,
   R`Miss: it knows only that nobody kept a copy. Book 812 may exist, be lost, or never have existed.`,
   R`The database says “no such book”: now, and only now, the app may show “not found”.`,
   R`The cache does not answer at all: the app knows nothing, not even whether there is a copy. ✓ That third outcome gets its own lessons in Unit 5.`]],
 ['trap', R`Treating a miss as “does not exist” and showing <i>404 Not found</i>. In production this appears right after a restart of the cache: suddenly half of the catalogue is “gone”, although no record was touched.`],
 ['ck', { k: 'choice', q: R`Your team empties the cache by accident at noon. Which reaction shows that it was a real cache?`, o: [
   [R`“Some counters since this morning are lost, we must rebuild them from log files.”`, false, R`Then the cache held the only copy of something. It was the source of truth in secret.`],
   [R`“Pages were slower for some minutes and the database was busy. No data is missing.”`, true, R`Disposable: only time was lost.`],
   [R`“Nothing changed at all.”`, false, R`Then it was saving no work, and you should ask why it exists.`]],
   hint: R`What may be lost when a second copy disappears?`, sol: R`A cache may cost time when it is lost, never data. If nothing at all happens, it was not useful.` }]
]},

{ id: 'l3', lv: 1, title: 'What a hit rate does to waiting', goal: 'Compute the average wait from the hit rate and know who still waits long.', b: [
 ['p', R`The <b>hit rate</b> is the share of lookups that are hits. If 90 of 100 lookups find a copy, the hit rate is 90%, and the <b>miss rate</b> is 10%.`],
 ['p', R`Every request looks in the cache. Only the misses also go to the source. So the average wait has two parts.`],
 ['rule', 'Average wait', R`With hit rate $h$, cache lookup time $t_c$ and source time $t_s$:<br>$$\text{average} = t_c + (1-h)\, t_s$$<br>A miss waits $t_c + t_s$: it pays for the failed look <b>and</b> for the source.`],
 ['viz', 's05_hitrate', 'Predict the average at 80%, 90% and 95% before you move the slider. Then make the source 200 ms and see which part of the formula takes over.'],
 ['ex', 'The book page', R`A cache lookup takes 2 ms, the database 40 ms, and 90% of lookups are hits.`, [
   R`Average: $2 + 0.1 \times 40 = 6$ ms. Without a cache it was 40 ms.`,
   R`But no request waits 6 ms. Ninety of a hundred wait 2 ms and ten wait 42 ms.`,
   R`Sort the hundred waits from short to long. Number 95 in the row is a miss: 42 ms. This is the <b>95th percentile</b> (p95), the wait that 95% of requests stay below or reach.`,
   R`Check: before the cache, p95 was about 40 ms. Now it is 42 ms. ✓ The average became almost seven times better, and the slow end became slightly <b>worse</b>.`]],
 ['an', R`A shortcut through a park that saves ten minutes, with a gate that is locked one day in ten. On those days you walk to the gate, turn around, and take the long way. On average you win. On those days you are later than ever.`],
 ['trap', R`Reporting only the average. A team shows “6 ms!” on a slide while one request in ten is still slow. Always show the hit rate, the average, and the 99th percentile next to each other.`],
 ['p', R`There is also a lower limit for usefulness. The cache saves $h \cdot t_s$ and costs $t_c$ on every request. So it makes the average better only when $h > t_c / t_s$. With 2 ms and 40 ms that is 5%. Against a source that answers in 3 ms the limit is 67%, and the cache is hardly worth its trouble for speed alone.`],
 ['ck', { k: 'num', q: R`A cache lookup takes 1 ms, the source 50 ms, and the hit rate is 94%. What is the average wait in ms?`, a: 4, l: 'ms', hint: R`Everybody pays the lookup. Only 6% pay the source.`, sol: R`$1 + 0.06 \times 50 = 1 + 3 = 4$ ms.`, miss: [[3.94, R`You charged the 1 ms only to the hits. A miss pays for the failed lookup too.`], [48, R`You used the hit rate where the miss rate belongs.`]] }],
 ['ck', { k: 'choice', q: R`The hit rate rises from 90% to 95%. What happens to the slowest 1% of the requests?`, o: [
   [R`They become about twice as fast`, false, R`That is the change of the average of the miss part, not of a single request.`],
   [R`They stay as slow as before`, true, R`More than 1% are still misses, and each miss still pays lookup plus source.`],
   [R`They become as fast as a hit`, false, R`That would need a hit rate above 99%.`]],
   hint: R`Is the slowest 1% made of hits or of misses?`, sol: R`At 95% there are 5% misses. The slowest 1% are all misses, and a miss costs the same as before.` }]
]},

{ id: 'l4', lv: 2, title: 'Why losing five points can double the load', goal: 'Turn a hit rate into database load, and read a drop in the right way.', b: [
 ['p', R`For people the cache is about waiting. For the database it is about <b>load</b>, the number of queries it must answer. The database never sees a hit. It only sees the misses. So do not look at the 95%. Look at the 5%.`],
 ['rule', 'Load behind a cache', R`$$\text{source reads per second} = R\,(1-h)$$ where $R$ is all reads per second. When the hit rate falls from $h_1$ to $h_2$, the load is multiplied by $$\frac{1-h_2}{1-h_1}.$$`],
 ['viz', 's05_load', 'Start at 95% and lose 5 points. Then start at 99% and lose the same 5 points. Say the factor before you look.'],
 ['ex', 'A harmless-looking change', R`The catalogue serves 40,000 reads per second at a 95% hit rate. A developer adds the user’s time zone to every cache key. The hit rate falls to 90%.`, [
   R`Before: $40{,}000 \times 0.05 = 2{,}000$ database reads per second.`,
   R`After: $40{,}000 \times 0.10 = 4{,}000$ database reads per second.`,
   R`The graph of the hit rate moved from 95 to 90, which looks like a small dent. The database got <b>twice</b> the work.`,
   R`If the database can do 3,000 reads per second, it is now overloaded. ✓ A five-point dent became an outage.`]],
 ['p', R`The better the cache works, the sharper this edge becomes. Going from 99% to 98% also doubles the load. A cache with 99.9% hides 999 of 1,000 reads from the database, and if it disappears the database suddenly meets a crowd <b>a thousand times</b> larger. Unit 5 is about surviving that moment.`],
 ['an', R`A dam with small leaks. The height of the wall is the number everyone photographs. The people in the valley only care about the water that comes through.`],
 ['trap', R`Setting an alarm on “hit rate below 80%”. For a system built around 98%, a fall to 90% is already five times the load and the alarm stays silent. Put the alarm on <b>misses per second</b> compared with what the source can take.`],
 ['ck', { k: 'num', q: R`A service has 60,000 reads per second. Its hit rate falls from 98% to 95%. By what factor does the load on the database grow?`, a: 2.5, l: 'times', hint: R`Compare the miss rates, not the hit rates.`, sol: R`Misses go from 2% to 5%: $5 / 2 = 2.5$. In numbers, from 1,200 to 3,000 reads per second.`, miss: [[1.03, R`You divided 98 by 95. The database does not see hits.`], [3, R`That is the difference in points. The question asks for the factor.`]] }],
 ['ck', { k: 'num', q: R`The database can safely answer 3,000 reads per second, and 60,000 reads per second arrive in total. What is the lowest hit rate, in percent, that keeps it safe?`, a: 95, l: '%', hint: R`Which share of 60,000 is 3,000?`, sol: R`$3{,}000 / 60{,}000 = 5\%$ misses are allowed, so the hit rate must stay at 95% or higher.`, miss: [[5, R`That is the allowed miss rate.`]] }]
]},

{ id: 'l5', lv: 2, title: 'Six places where a copy can live', goal: 'Choose a place by the work it saves and by the work it skips.', b: [
 ['p', R`A page view passes through many machines before it reaches the database. A copy can wait at any of them. The earlier the request finds one, the more work is saved, and the less control you have over the copy.`],
 ['viz', 's05_where', 'For each tab, first say which boxes will do no work. Then step.'],
 ['p', R`<table class="t"><thead><tr><th>Place</th><th>Shared by</th><th>A hit saves</th><th>What to be careful about</th></tr></thead><tbody>
<tr><td>Browser or phone app</td><td>one person</td><td>everything, even the network</td><td>You cannot delete it from far away. The next person on the same device must not see it.</td></tr>
<tr><td>CDN (servers near users)</td><td>everyone in a region</td><td>the long trip and all your servers</td><td>Only public answers. Deleting everywhere takes time.</td></tr>
<tr><td>Gateway or reverse proxy</td><td>all users</td><td>the application</td><td>Login checks, counting and logging in the application are skipped too.</td></tr>
<tr><td>Memory of the app process</td><td>one server</td><td>a network call</td><td>Each server has its own copy. Empty after each restart.</td></tr>
<tr><td>Shared cache (Redis, Memcached)</td><td>all app servers</td><td>the database query</td><td>A network trip, and one more system that can fail.</td></tr>
<tr><td>Database buffer pool</td><td>all queries</td><td>reading from disk</td><td>The query still runs. You steer it only by memory size and by your queries.</td></tr></tbody></table>`],
 ['rule', 'Place it by the work it skips', R`A hit skips <b>everything behind it</b>, the wanted work and the unwanted. Before you put a copy in front of a component, list what that component does besides producing the answer: checks permissions, counts, writes a log, starts a session.`],
 ['ex', 'The counter that stopped', R`The library pays authors a small sum per view, and the application writes one row per view. Someone lets the CDN keep the book pages for 10 minutes to save money.`, [
   R`Before: 5 million views per day reach the application, and 5 million rows are written.`,
   R`After: the CDN answers 92% of the views. The application sees $5 \times 0.08 = 0.4$ million.`,
   R`The pages are fine and fast. The authors’ payments fall by 92%.`,
   R`Two honest repairs: cache one step later (keep the page content in the shared cache, still run the application), or count in another way, for example a small separate request from the page that is never cached. ✓`]],
 ['p', R`Two more shelves you will meet. A database can hold a table that lives only in memory, such as a MySQL <code>MEMORY</code> table: you can query it with normal SQL, its rows are gone after a restart, it locks the whole table on writes, and it cannot hold large text. And a <b>materialised view</b> stores the finished result of a query as a table until someone refreshes it (Unit 6). MySQL also used to cache whole query results. That feature threw away every cached result of a table at each write to it, became a bottleneck on machines with many cores, and was removed in version 8.0. It is a good lesson: a cache with a careless invalidation rule can cost more than it saves.`],
 ['trap', R`Adding every layer because “more caching is better”. Each layer multiplies the number of old copies you must think about when something changes. Start with one, chosen for the most expensive work, and add the next only when a measurement asks for it.`],
 ['ck', { k: 'choice', q: R`A query is already answered from the database’s buffer pool, yet the database’s processors are 90% busy with it. Which place helps?`, o: [
   [R`More memory for the buffer pool`, false, R`The pages are in memory already. The processor time comes from running the query.`],
   [R`A cached result in front of the database, such as a shared cache`, true, R`A hit there skips parsing, joining and sorting, which is the work that hurts.`],
   [R`A faster disk`, false, R`The disk is not involved in these reads.`]],
   hint: R`Which work is left after a buffer pool hit?`, sol: R`The buffer pool saves disk reads only. To save processor time, the query must not run at all.` }]
]},

{ id: 'l6', lv: 2, title: 'In my own memory, or in one shared place?', goal: 'Compare a cache inside each server with a shared one, using refills per second.', b: [
 ['p', R`The two most common places are the memory of the app itself and one shared cache beside the app servers. The first is the fastest thing there is: a lookup in a dictionary takes less than a microsecond, a thousand times faster than a network call. So why would anyone use the second?`],
 ['p', R`Because copies in 40 servers are 40 separate copies. Each server has to miss before it hits. And each server sees only a fortieth of the traffic, so its copy is reused less often before it expires.`],
 ['viz', 's05_local', 'Set 1 server, then 40, then 200. What happens to the hit rate of the servers’ own copies? Then find a lifetime that brings the orange bar down again.'],
 ['ex', 'Forty servers', R`50,000 reads per second go to 2,000 pages, so 25 per second for each page. A copy lives 10 seconds. There are 40 servers.`, [
   R`Shared cache: per page and lifetime there is 1 miss and about $25 \times 10 = 250$ hits. Hit rate $250/251 = 99.6\%$.`,
   R`Own memory: each server sees $25/40 = 0.625$ reads per second for a page. That is about 6.25 hits per miss, so $6.25/7.25 = 86.2\%$.`,
   R`Refills at the database: shared $50{,}000 / 251 \approx 199$ per second. Own memory $50{,}000 / 7.25 \approx 6{,}897$ per second.`,
   R`Check with the ratio of the misses: $13.8\% / 0.4\% \approx 35$ times. ✓ And if someone adds servers to handle more traffic, the database gets <b>more</b> work, not less.`]],
 ['p', R`<table class="t"><thead><tr><th></th><th>Own memory</th><th>Shared cache</th></tr></thead><tbody>
<tr><td>Cost of a hit</td><td>under 1 µs</td><td>about 0.3 to 1 ms inside one data centre</td></tr>
<tr><td>After a deploy</td><td>empty on every new process</td><td>still warm</td></tr>
<tr><td>When data changes</td><td>40 copies to tell, and they can disagree</td><td>one copy to delete</td></tr>
<tr><td>When it fails</td><td>it fails with its server</td><td>everybody loses it at once</td></tr>
<tr><td>Good for</td><td>small, very popular, slow-changing data: settings, currency rates, the top 100 pages</td><td>the large rest</td></tr></tbody></table>`],
 ['rule', 'Two tiers', R`Many busy systems use both: a tiny copy in each process that lives only a few seconds (<b>tier 1</b>, L1), in front of the shared cache (<b>tier 2</b>, L2), in front of the source. The short lifetime limits how long servers can disagree. The shared tier protects the source.`],
 ['trap', R`A reader refreshes a page and sees 3 copies, then 2, then 3 again. Nothing is broken in any single place: the requests land on different servers whose copies have different ages. If jumping back and forth would confuse people, shorten the lifetime of tier 1, or do not keep that field there.`],
 ['ck', { k: 'choice', q: R`You double the number of app servers. Each keeps copies in its own memory for 30 s, and traffic stays the same. What happens to the reads at the database?`, o: [
   [R`They stay the same, because traffic is the same`, false, R`The same traffic is now spread over more, colder caches.`],
   [R`They fall, because there is more cache memory in total`, false, R`The extra memory holds the same popular pages once more. It adds copies, not coverage.`],
   [R`They grow, to almost double when most reads were hits`, true, R`Every server must refill its own copy every 30 s, and there are twice as many servers.`]],
   hint: R`How many separate caches must refill each page?`, sol: R`Refills per page and lifetime are about one per server. With twice the servers there are nearly twice the refills.` }]
]},

{ id: 'l7', lv: 2, title: 'The key must name everything that changes the answer', goal: 'Design cache keys that never mix up two answers, and handle the three outcomes of a lookup.', b: [
 ['p', R`A cache does not understand your data. It compares names. If two different answers get the same name, one of them will be given to the wrong person. If one answer gets a thousand names, nothing is ever found again.`],
 ['rule', 'A good key', R`<code>what : version : everything that changes the answer</code><br>For example <code>book-page:v3:812:fr:branch-5</code>.<br>• <b>Too little</b> in the key gives wrong answers, in the worst case somebody else’s private data.<br>• <b>Too much</b> in the key gives a low hit rate.`],
 ['viz', 's05_keys', 'Sort each piece: does it change the answer?'],
 ['p', R`The <b>version</b> in the middle is the version of the stored <i>format</i>. Suppose release 41 of your program stores a page as a list and release 42 stores it as an object with fields. During the rollout both releases run at the same time and read each other’s copies. If release 42 writes under <code>v4</code> instead of <code>v3</code>, they never meet, and going back to release 41 is safe too. The old copies are simply never asked for again and leave by themselves.`],
 ['ex', 'Count the names', R`A search page is cached. The key contains the search words, the page number, the sort order (4 kinds), the language (3) and, by mistake, the exact screen width of the visitor (about 200 different values).`, [
   R`Per search and page number there should be $4 \times 3 = 12$ different answers.`,
   R`With the screen width there are $12 \times 200 = 2{,}400$ names for these 12 answers.`,
   R`A popular search with 600 views per copy lifetime had $600/12 = 50$ views per copy, a hit rate of about 98%.`,
   R`Now it has $600/2{,}400 = 0.25$ views per copy. Almost every lookup is a miss. ✓ Nothing is wrong on the page, only the database notices.`]],
 ['p', R`A lookup can end in <b>three</b> ways, and your code should be able to tell them apart:`],
 ['p', R`<table class="t"><thead><tr><th>Outcome</th><th>What you know</th><th>What to do</th></tr></thead><tbody>
<tr><td><b>Hit</b></td><td>There is a copy, and it can be read and has the expected format</td><td>Use it</td></tr>
<tr><td><b>Miss</b></td><td>The cache answered: no copy under this name</td><td>Read the source, store a copy</td></tr>
<tr><td><b>Unavailable</b></td><td>Timeout, error, or a value that cannot be read. You know nothing.</td><td>Follow the plan for a broken cache (Unit 5). Count it separately from misses.</td></tr></tbody></table>`],
 ['trap', R`Catching every cache error and returning “nothing found”. The code looks tidy. During an outage of the cache your dashboard then shows a mysterious fall of the hit rate instead of a red light, and every request happily goes to the database at once.`],
 ['ck', { k: 'choice', q: R`A company portal shows “Monthly report”. The result is cached under <code>report:2026-11</code>. Managers of two departments complain. What is the most likely complaint?`, o: [
   [R`“The report is slow every time.”`, false, R`That would come from too much in the key.`],
   [R`“I see the numbers of the other department.”`, true, R`The report depends on the department, and the key does not say which. The first viewer fills it for everyone.`],
   [R`“The report disappears after a deploy.”`, false, R`A shared cache survives a deploy, and a miss would only make it slower.`]],
   hint: R`Two different answers, how many names?`, sol: R`The key names the month only. The answer also depends on the department, so the department must be in the key.` }],
 ['ck', { k: 'num', q: R`A price depends on the product, the country (30), the customer group (4) and whether it is a sale day (yes or no). How many copies per product can there be at most?`, a: 240, l: 'copies', hint: R`Multiply the choices.`, sol: R`$30 \times 4 \times 2 = 240$. If that is too many, cache the parts separately: one base price per country, and compute the group discount in the program.`, miss: [[36, R`You added the choices. Each combination is its own answer.`]] }]
]},

{ id: 'l8', lv: 3, title: 'The cache that is already in every browser', goal: 'Read and write the HTTP caching headers, and use an ETag to ask “has it changed?”.', b: [
 ['p', R`<b>HTTP</b> is the language between browsers and servers. Every answer can carry extra lines called headers, and some of them tell all caches on the way what they may do with a copy. You get this cache for free, and it is the only one that can save the network trip itself. (Workbook 13 covers CDNs in depth. Here we need the rules.)`],
 ['p', R`A copy is <b>fresh</b> while it is younger than its allowed age, and <b>stale</b> afterwards. A fresh copy may be used without asking. A stale copy must be checked first. The check uses a tag called <b>ETag</b>, a fingerprint of the content.`],
 ['viz', 's05_http', 'In the second story, guess how many bytes travel. Which part of the cost is still there?'],
 ['p', R`<table class="t"><thead><tr><th>Header</th><th>What it says</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>Cache-Control: max-age=60</code></td><td>Fresh for 60 seconds, in any cache</td><td>pages that may be a minute old</td></tr>
<tr><td><code>s-maxage=600</code></td><td>Shared caches (such as a CDN) may use 600 s instead</td><td>when you can delete from the CDN but not from browsers</td></tr>
<tr><td><code>private</code></td><td>Only the user’s own browser may keep it</td><td>“My loans”</td></tr>
<tr><td><code>no-cache</code></td><td>You may keep it, but <b>ask every time</b> before using it</td><td>pages that must be current but are large</td></tr>
<tr><td><code>no-store</code></td><td>Do not keep it anywhere</td><td>bank statements, one-time codes</td></tr>
<tr><td><code>stale-while-revalidate=30</code></td><td>For 30 s after it goes stale, show the old copy and refresh in the background</td><td>busy public pages</td></tr>
<tr><td><code>immutable</code></td><td>Will never change, do not even ask on reload</td><td>files with a fingerprint in their name</td></tr>
<tr><td><code>Vary: Accept-Language</code></td><td>The answer also depends on this request header: part of the key</td><td>translated pages</td></tr></tbody></table>`],
 ['rule', 'The strongest trick: never change, rename', R`Give a file a name that contains a hash of its content, such as <code>app.3f9c1b.js</code>, and send <code>max-age=31536000, immutable</code>. When the content changes, so does the name. There is nothing to invalidate, ever. Only the small HTML page that contains the names needs a short lifetime.`],
 ['ex', 'What does a 304 save?', R`A page is 38 KB. The connection carries 5 Mbit/s and one round trip takes 80 ms. Compare a full answer with a 304 (300 bytes).`, [
   R`Sending 38 KB: $38{,}000 \times 8 / 5{,}000{,}000 \approx 61$ ms, plus the round trip of 80 ms: about 141 ms.`,
   R`Sending 300 bytes: under 1 ms, plus 80 ms: about 80 ms.`,
   R`A fresh copy: 0 ms.`,
   R`So the tag saves the bytes and not the trip. ✓ For small answers a 304 is hardly better than the full answer. The big win is freshness.`]],
 ['trap', R`Reading <code>no-cache</code> as “do not store”. It means “store, but always ask first”. For secrets you need <code>no-store</code>. The opposite accident is saying nothing: when there are no headers at all, a cache is allowed to guess a lifetime (often a tenth of the time since the last change), so a page that has not changed for ten days may be reused for a day.`],
 ['p', R`One more detail for later: the server must <b>compute</b> the current ETag to compare it. If it builds the whole page to do so, a 304 saves bandwidth and no server work. A version number that is stored next to the record gives you a cheap tag.`],
 ['ck', { k: 'choice', q: R`“My loans” may be shown from the browser’s own copy only after the server confirms that it is still current, and it must never be stored on a shared server. Which header fits?`, o: [
   [R`<code>Cache-Control: private, no-cache</code>`, true, R`Private keeps it out of shared caches. No-cache forces a check before each use.`],
   [R`<code>Cache-Control: no-store</code>`, false, R`Then there is no copy to confirm. It is safe, but it gives up the saving that was asked for.`],
   [R`<code>Cache-Control: public, max-age=60</code>`, false, R`Public allows shared servers to keep it, and for a minute nobody asks.`]],
   hint: R`Two separate wishes: who may keep it, and when to ask.`, sol: R`<code>private</code> answers “who”, <code>no-cache</code> answers “ask every time”.` }]
]},

{ id: 'l9', lv: 3, title: 'How wrong, for how long, who notices?', goal: 'Write a staleness budget for each field and find the reads that must not use a copy.', b: [
 ['p', R`“How long should we cache the book page?” has no answer, because the page is not one thing. It shows a title, a description, a rating, the number of copies on the shelf and a button “Reserve”. Each has its own tolerance.`],
 ['p', R`The time that a copy may lag behind the source is its <b>staleness budget</b>. It is a decision about people and money. The technical lifetime comes afterwards.`],
 ['p', R`<table class="t"><thead><tr><th>Field</th><th>How wrong can it be?</th><th>For how long?</th><th>Who notices, and what happens?</th></tr></thead><tbody>
<tr><td>Title, description</td><td>an old typing error</td><td>an hour</td><td>an editor who just fixed it. Offer her a “refresh” button.</td></tr>
<tr><td>Average rating</td><td>4.3 instead of 4.4</td><td>10 minutes</td><td>nobody</td></tr>
<tr><td>Copies on the shelf</td><td>1 instead of 0</td><td>5 to 10 seconds</td><td>a reader who walks to the shelf. Annoying.</td></tr>
<tr><td>“Reserve” is allowed</td><td>allowed instead of blocked</td><td>not at all, at the moment of reserving</td><td>two people get the same last copy. A real conflict.</td></tr></tbody></table>`],
 ['rule', 'Show from a copy, decide from the source', R`A copy is fine for <b>showing</b>. When a read leads to a <b>decision</b> that cannot be undone cheaply (lending, paying, allowing), check the source at that moment, in the same step that makes the change. The number on the page is a hint. The check at the desk is the truth.`],
 ['viz', 's05_budget', 'Sort the reads. For the third bin, say what goes wrong when the copy is old.'],
 ['an', R`Milk and medicine both have a date on the package. For milk you look, smell, and maybe drink it a day later. For a strong medicine you do not negotiate. The date is not a property of the fridge. It depends on what happens if you are wrong.`],
 ['ex', 'From budget to lifetime', R`“Copies on the shelf” may be at most 10 seconds old on the screen. The path is: shared cache, then a browser copy.`, [
   R`Ages add up. If the shared cache may hold it for 10 s and the browser for 10 s, the screen can show a value that is nearly 20 s old.`,
   R`Also count the replica (a read-only second database) that fills the cache: it may be 1 s behind the main one.`,
   R`So split the budget: replica 1 s + shared cache 6 s + browser 3 s = 10 s.`,
   R`Check the worst case: a change happens just after the replica was read, the shared copy is used in its last moment, and the browser keeps it for 3 s more. $1 + 6 + 3 = 10$ s ✓`]],
 ['trap', R`Asking “is the cache consistent?” and accepting “mostly” as an answer. Ask for a number per field, write it next to the key in the code, and measure it (Unit 6). “At most 10 seconds, checked daily by sampling” can be discussed. “Eventually” cannot.`],
 ['ck', { k: 'num', q: R`A database replica lags by up to 2 s, the shared cache keeps values for 30 s, and each server’s own memory keeps them for 5 s more. How old, in seconds, can a displayed value be in the worst case?`, a: 37, l: 's', hint: R`Each layer can pass on a value in its very last moment.`, sol: R`$2 + 30 + 5 = 37$ s.`, miss: [[30, R`Only the largest one? The layers are read one after the other, so their ages add.`]] }],
 ['ck', { k: 'choice', q: R`A theatre shows free seats from a cache that is up to 15 s old. What makes this safe?`, o: [
   [R`Making the cache time 1 s`, false, R`Smaller, not safe. Two people can still click the same seat within one second.`],
   [R`Checking and taking the seat in the database at the moment of booking`, true, R`The page may be wrong. The decision is made at the source, once.`],
   [R`Deleting the cached seat map after every booking`, false, R`Nice for the display, but a second buyer may already have loaded the old map.`]],
   hint: R`Where is the decision made?`, sol: R`Show from the copy, decide at the source. The booking step tests “is the seat still free?” and takes it in one database operation.` }]
]},

{ id: 'l10', lv: 4, title: 'Three ways a good hit rate lies to you', goal: 'Correct for fan-out, for stacked caches and for the part of the time that was never cached.', b: [
 ['p', R`A 99% hit rate sounds like the end of the work. Here are three pieces of arithmetic that experienced engineers do before they believe it.`],
 ['h', '1. Pages are made of many lookups'],
 ['p', R`A page that needs 50 lookups at the same time is ready when the <b>slowest</b> one is ready. It avoids the database only if all 50 are hits. If they are independent, that chance is $h^{50}$.`],
 ['viz', 's05_fanout', 'Set 99% and 50 lookups. Then find the hit rate at which only 5% of the pages wait.'],
 ['p', R`With $h = 0.99$: $0.99^{50} = 0.605$, so <b>39.5%</b> of the pages wait for the database. To bring that down to 5% you need about 99.9% per lookup. This is why large sites fetch hundreds of keys per page in few parallel batches and fight for the last tenth of a percent.`],
 ['h', '2. The second cache only sees the leftovers'],
 ['ex', 'Is the shared cache useless?', R`Each server has a small tier 1 with a 90% hit rate. Behind it the shared tier 2 shows a hit rate of only 60%. Someone wants to switch it off.`, [
   R`Tier 1 takes the easy, popular reads. Tier 2 receives only the 10% that remain, the hard ones.`,
   R`Of these 10%, 60% are hits: 6% of all reads. The rest, 4%, reach the database.`,
   R`Total hit rate: $1 - 0.10 \times 0.40 = 96\%$.`,
   R`Without tier 2 the database gets 10% instead of 4%: $10/4 = 2.5$ times the load. ✓ The “bad” cache removes more than half of the database’s work.`]],
 ['h', '3. You only speed up the part you cached'],
 ['rule', 'The ceiling (Amdahl’s law)', R`If a request spends a share $p$ of its time on the cached part, then even with a perfect, free cache it becomes at most $$\frac{1}{1-p}$$ times faster. With $p = 0.6$ that is 2.5 times, no matter how good the cache is.`],
 ['p', R`There is a fourth, quieter lie: counting all misses as equal. A cache that hits a million cheap reads and misses ten thousand reports of 800 ms each has a hit rate of 99% and saves almost nothing. Weigh each hit by the time or the money it saves: $\sum (\text{hits}_k \times \text{cost}_k)$ is the number to maximise.`],
 ['trap', R`Comparing the hit rates of two systems, or of one system before and after a change of traffic. The hit rate describes the traffic as much as the cache. Compare <b>source reads per user action</b> and <b>p99 of the page</b> instead.`],
 ['ck', { k: 'num', q: R`Tier 1 has a hit rate of 80%, tier 2 (seeing only the misses of tier 1) has 75%. What is the total hit rate in percent?`, a: 95, l: '%', hint: R`Which share of all reads passes both?`, sol: R`$0.20 \times 0.25 = 0.05$ reach the source, so 95% are hits.`, miss: [[77.5, R`That is the average of the two. They are not side by side: the second sees only the misses of the first.`], [60, R`$0.8 \times 0.75$ is the chance to hit both, which never happens.`]] }],
 ['ck', { k: 'num', q: R`A request takes 200 ms, of which 150 ms is a database query. You cache the query perfectly and a lookup costs nothing. How many times faster does the request become?`, a: 4, l: 'times', hint: R`What is left?`, sol: R`50 ms remain, so $200/50 = 4$ times. The formula gives the same: $1/(1-0.75) = 4$.`, miss: [[1.33, R`You compared 200 with 150. Compare the old total with what remains.`]] }]
]}
],
practice: [
 [1, R`Give one example of a cache from daily life that is not a computer. Name its key, its source of truth, and say how it becomes wrong.`, R`Think of notes, photos, lists, and memory in your head.`, R`Example: the phone numbers in your phone. Key: the person’s name. Source of truth: the person (or the phone company). It becomes wrong when the person gets a new number, and you notice only when a call fails. A weak answer gives an example that cannot be wrong. If it cannot be wrong, it is not a second copy of something that changes.`],
 [1, R`A lookup costs 3 ms, the database 60 ms. Compute the average wait for hit rates of 0%, 50%, 90% and 99%. What surprises you at 0%?`, R`Use $t_c + (1-h)t_s$ four times.`, R`0%: $3 + 60 = 63$ ms. 50%: $3 + 30 = 33$ ms. 90%: $3 + 6 = 9$ ms. 99%: $3 + 0.6 = 3.6$ ms. At 0% the cache makes everything slower than having none (60 ms). An empty cache is a cost.`],
 [2, R`A news site has 120,000 reads per second and a database that survives 4,000 reads per second. (a) Which hit rate is needed? (b) The team wants to survive the loss of one of ten equal cache nodes, whose keys then all miss. Which hit rate do they need in normal times?`, R`For (b): when one node is lost, a tenth of the traffic misses completely.`, R`(a) $4{,}000/120{,}000 = 3.33\%$ misses, so at least 96.7%.<br>(b) With normal hit rate $h$, after the loss the misses are $0.1 + 0.9(1-h)$. This alone is at least 10%, or 12,000 reads per second, three times too much. <b>No</b> hit rate is enough. The team needs something else: replicas of cache nodes, spare nodes, a limit on database reads with old copies as fallback, or a bigger database. A weak answer computes a hit rate anyway.`],
 [2, R`Your page shows a book in one of 5 languages, with prices in one of 3 currencies, and a header line “Hello, Mira”. You want to cache whole pages at the CDN. What do you change?`, R`Which part differs for every person?`, R`The greeting makes every page personal, so a shared copy would show “Hello, Mira” to others, or one copy per user would be needed. Take the greeting out of the cached page: load it with a small separate request marked <code>private</code>, or fill it in from the browser’s own storage. Then the key is book, language, currency: 15 copies per book. Make sure the CDN’s key really contains language and currency, for example through the web address (<code>/fr/eur/book/812</code>) rather than through cookies.`],
 [2, R`Estimate: a shared cache answers in 0.5 ms and a page does 30 lookups one after the other. How long do the lookups take, and what are two ways to improve that without touching the database?`, R`One after the other means the times add.`, R`$30 \times 0.5 = 15$ ms, all of it waiting for the network. Ways: ask for all 30 keys in one request (a multi-get), which is one trip of perhaps 0.6 to 1 ms; or send the requests in parallel. Also possible: keep the most popular few in process memory. The point is that a fast cache used 30 times in a row is no longer fast.`],
 [3, R`<b>Find the bug.</b> <pre class="code"><code>def loans_page(member_id):
    page = cache.get("loans-page")
    if page: return page
    page = render(db.loans(member_id))
    cache.set("loans-page", page, ttl=60)
    return page</code></pre> What will users see, when will the tests miss it, and what is the smallest repair?`, R`Who fills the cache, and who reads it next?`, R`The member is not in the key. The first visitor’s loans are shown to everyone for 60 seconds. Tests with one user pass. Tests with two users pass too if the cache is empty before each one. Smallest repair: <code>"loans-page:v1:" + member_id</code>. Better: also store the member’s ID <b>inside</b> the value and compare it after reading, so that a mistake in the key becomes an error instead of a data leak. A strong answer also mentions a test that calls the function for two members in a row.`],
 [3, R`A team reports: “We raised our hit rate from 80% to 95%, but the p99 of the page did not move.” Give two different explanations and a measurement that tells them apart.`, R`One is about the slowest percent, the other about the number of lookups per page.`, R`(1) p99 is made of misses in both cases, since more than 1% still miss, and a miss costs the same as before. (2) The page makes many lookups, so most pages contain at least one miss: with 40 lookups, $1 - 0.95^{40} = 87\%$. Measurement: record per page how many lookups missed. If slow pages have exactly one miss, attack the cost of a miss (faster query, refresh before expiry). If nearly all pages have misses, attack the number of lookups or the hit rate. A third possibility is that the slow part was never cached: look at a trace of a slow page first.`],
 [3, R`Write a staleness budget for a train operator’s app: timetable, delay of a train, platform number, ticket price, seat reservation. For each: how old at most, and is there a read that must go to the source?`, R`Ask who acts on it and what it costs them.`, R`One defensible answer. Timetable: hours, but publish changes with a new version name. Delay: 15 to 30 s, because people run or do not run. Platform: 10 s and, better, push the change, because a wrong platform means a missed train. Ticket price: minutes for display, but the price charged is computed at the source at checkout and shown again if it differs. Seat reservation: the map may be 15 s old, taking the seat happens in the database. What a weak answer misses: the ages of layers add up, and the platform is more critical than the price although it is “just text”.`],
 [4, R`Tier 1 is a dictionary in each of $n$ servers. Requests for one page arrive at a total rate $\lambda$, spread evenly. A copy lives $T$ seconds from the moment it is filled. Show that tier 1 sends $\lambda / (1 + \lambda T / n)$ reads per second to the next tier, and say what happens as $n$ grows without limit.`, R`Look at one server. How long is one full cycle: from a fill, to expiry, to the next request?`, R`One server receives $\lambda/n$ requests per second. After a fill the copy lives $T$ seconds. After it expires, the next request arrives after $n/\lambda$ seconds on average and refills it. So one cycle takes $T + n/\lambda$ and contains exactly one miss. Misses per second per server: $1/(T + n/\lambda)$. For all $n$ servers: $n/(T + n/\lambda) = \lambda/(1 + \lambda T/n)$. ✓<br>When $n$ grows, $\lambda T / n$ goes to 0 and the result goes to $\lambda$: every request is a miss. So a tier in process memory loses its value as the fleet grows, unless requests for the same page are sent to the same server.`],
 [4, R`An interviewer says: “We have a 99.9% hit rate, so the database is 1,000 times smaller than it would have to be. Great design?” Answer in a way that shows both sides, with numbers.`, R`What if the cache is empty for one minute?`, R`Great on a good day: with 500,000 reads per second the database sees 500. But the design now has a hidden requirement: the cache must never lose more than a small part of its contents at once. If the database can take 5,000 reads per second (ten times today’s load), it survives a fall of the hit rate to 99%, not to 98%. Losing 1 of 20 cache nodes means 5% of 500,000 = 25,000 reads per second, five times its limit. So before I call it great I ask: what limits the reads that reach the database? Are cache nodes replicated or refilled slowly? Can we serve old copies? How long does a cold start take, and did you ever try it? The 99.9% is also an average over keys: which queries make up the 0.1%, and are they the expensive ones? A weak answer praises the number, or says only “the cache is a single point of failure” without computing anything.`]
]});
}
