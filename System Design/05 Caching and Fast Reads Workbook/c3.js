{
COURSE.push({ id: 'c3', num: '3', title: 'What to keep when the shelf is full', blurb: 'Eviction policies from LRU to SIEVE, the real memory bill, and how to choose a cache size with a curve instead of a guess.', lessons: [

{ id: 'l1', lv: 1, title: 'Something has to leave', goal: 'Explain eviction as a prediction and follow LRU by hand.', b: [
 ['p', R`A podcast app has two million episodes. The cache for episode pages has room for fifty thousand. Sooner or later the cache is full and a new episode arrives. One of the old ones must go. This is called <b>eviction</b>, and the rule that picks the victim is the <b>eviction policy</b>.`],
 ['p', R`A removed episode is not lost. It only costs a miss when somebody asks for it again. So the best victim is the one that will not be needed for the longest time. Nobody knows the future, so every policy is a <b>guess</b> built from the past.`],
 ['p', R`The most common guess is: what was used recently will be used again soon. So remove the one whose last use is longest ago, the <b>least recently used</b>, or <b>LRU</b>.`],
 ['viz', 's05_lru', 'Move one request at a time and name the victim before you see it. Then use 4 and 5 slots. How many hits does each extra slot bring?'],
 ['rule', 'LRU', R`Keep the entries in order of last use. A hit moves the entry to the front. When the cache is full, the entry at the end leaves.<br>Both reads <b>and</b> writes count as a use.`],
 ['an', R`Your desk. The papers you touched today lie on top. When there is no space, you take away the pile at the bottom that you have not touched for weeks. Usually right. Wrong on the one day a year when you need the tax form.`],
 ['p', R`Do not confuse eviction with expiry. <b>Expiry</b> asks “is this copy too old to be used?” and protects correctness. <b>Eviction</b> asks “who leaves so that something else fits?” and protects memory. An entry can be evicted long before its TTL ends, so your program must never rely on a copy being there.`],
 ['ex', 'By hand', R`Three slots, requests <b>A B C A D B</b>. Follow LRU.`, [
   R`A, B, C: three misses. Order from newest: C B A.`,
   R`A: hit. Order: A C B.`,
   R`D: miss. B is last, so B leaves. Order: D A C.`,
   R`B: miss! We removed it one step too early. C leaves. Order: B D A.`,
   R`1 hit of 6. ✓ With four slots, B would still be there: 2 hits of 6.`]],
 ['trap', R`Storing something in a cache because “it has no TTL, so it stays”. A full cache removes it anyway. Things that must stay, such as a waiting list or a set of used coupon codes, do not belong in a cache that evicts.`],
 ['ck', { k: 'num', q: R`An LRU cache with 2 slots starts empty. Requests: A B A C B A. How many hits?`, a: 1, l: 'hits', hint: R`Write down the order after every request, newest first.`, sol: R`A miss, B miss, A <b>hit</b> (order A B), C miss (B leaves: C A), B miss (A leaves: B C), A miss (C leaves). One hit.`, miss: [[2, R`Check the fifth request. When C came in, B was the older of the two, so B had left.`]] }],
 ['ck', { k: 'choice', q: R`An entry has a TTL of one hour. Ten minutes after it was stored, a read misses. No one deleted it. What is the most likely reason?`, o: [
   [R`The clock of the cache is wrong`, false, R`Possible, but rare. There is a normal explanation.`],
   [R`It was evicted because the cache was full`, true, R`A TTL is the longest possible life, not a guaranteed one.`],
   [R`A read shortened its life`, false, R`A read does not shorten a deadline.`]],
   hint: R`Which of the two mechanisms does not look at the TTL?`, sol: R`Eviction makes room whenever memory is needed. The TTL only limits the maximum age.` }]
]},

{ id: 'l2', lv: 2, title: 'LRU without searching', goal: 'Build LRU from a dictionary and a linked list so that every step takes constant time.', b: [
 ['p', R`“Move to the front” and “remove the last” sound easy. But with 50,000 entries, a simple list would have to be searched on every read. We need three things in constant time: find an entry, take it out of the middle, and put it at the front.`],
 ['p', R`No single structure can do all three. Two together can. A <b>dictionary</b> (hash map) finds the entry. A <b>doubly linked list</b>, in which every node knows its neighbour on both sides, keeps the order. The dictionary points directly to the nodes of the list.`],
 ['viz', 's05_lrucode', 'Watch the list on the right. Count how many pointers change on a hit. Does the number depend on the size of the cache?'],
 ['rule', 'Constant time', R`Find: dictionary lookup, $O(1)$ on average. Unlink a known node: 2 pointers. Insert at the front: 4 pointers. Evict: the node before the end marker, then remove its key from the dictionary. Nothing grows with the number of entries.`],
 ['p', R`Many languages have this ready: <code>OrderedDict</code> in Python, <code>LinkedHashMap</code> in Java, and the <code>Map</code> of JavaScript, which remembers insertion order, so “delete and insert again” moves a key to the newest end.`],
 ['h', 'The hidden cost: a read is a write'],
 ['p', R`On a hit, LRU changes six pointers in memory that all threads share. So every hit needs a <b>lock</b>, a rule that only one thread may enter at a time. With one thread nobody notices. With 32 processor cores that all want the same lock, they stand in line and the cache becomes slower as you add cores.`],
 ['ex', 'Where is the ceiling?', R`Moving an entry to the front holds the lock for 200 nanoseconds (ns).`, [
   R`One second has $10^9$ ns, so at most $10^9 / 200 = 5$ million hits per second can pass, on any number of cores.`,
   R`Split the cache into 16 parts by a hash of the key, each with its own lock and its own list: up to 80 million, if keys spread evenly.`,
   R`But one very popular key lives in one part and is back at 5 million.`,
   R`Other cures: move an entry only if it has not been moved in the last second; note hits in a small buffer and apply them later in one go; or use a policy whose hits only set a bit (next lessons). ✓ Real caches use one of these.`]],
 ['trap', R`Removing the victim from the list but not from the dictionary (or the other way round). The cache “works”, and memory grows slowly until the process is killed after some days. Test it: after 100,000 random operations both structures must have the same size. The lab does exactly this: <code>python3 lab.py lru</code>.`],
 ['ck', { k: 'choice', q: R`Why must the list be <b>doubly</b> linked?`, o: [
   [R`To walk through it faster in both directions`, false, R`We never walk through it.`],
   [R`To remove a node from the middle we must change its left neighbour, and a single link does not tell us who that is`, true, R`With one direction only, we would search from the start.`],
   [R`To keep a backup copy of the order`, false, R`The second set of pointers is not a safety copy.`]],
   hint: R`Which pointers change when B leaves A ↔ B ↔ C?`, sol: R`A.next and C.prev change. From B we must reach A directly, so B needs a pointer back.` }],
 ['ck', { k: 'num', q: R`A lock is held for 250 ns per hit. The cache is split into 8 parts with their own locks and the keys spread evenly. How many million hits per second can it serve at most?`, a: 32, l: 'million/s', hint: R`First one part.`, sol: R`$10^9/250 = 4$ million per part, times 8 is 32 million.`, miss: [[4, R`That is one part.`]] }]
]},

{ id: 'l3', lv: 2, title: 'Recently used or often used?', goal: 'Predict when LRU loses, when LFU loses, and why counts must fade.', b: [
 ['p', R`LRU looks only at the <b>last</b> use. An episode that was played ten thousand times this week, but not in the last minute, looks older than one that a crawler (a program that reads every page once) opened a second ago. The opposite idea is to count: remove the one with the fewest uses, the <b>least frequently used</b>, or <b>LFU</b>.`],
 ['viz', 's05_duel', 'Two kinds of listeners. For each one, bet on a winner, then move the slider to the end. In the second case look at the counts of P and Q.'],
 ['rule', 'Each policy forgets something', R`<b>LRU</b> forgets how often. A <b>scan</b> (many keys read once) flushes out the favourites.<br><b>LFU</b> forgets when. Old favourites with high counts stay long after everyone has moved on, and new favourites cannot build up a count, because they are thrown out first.`],
 ['p', R`The cure for LFU is to let fame fade, called <b>aging</b>: halve all counts now and then, or lower a count when the entry has not been used for some time. Redis does it with a tiny counter of 8 bits per key. The counter grows slower and slower (after about a million uses it is full at 255), and it loses one point per minute without use. That is enough to separate “hot now” from “hot last month”.`],
 ['an', R`A bookshop window. If you show only what sold today, one school class that buys thirty copies of a reader changes the whole window. If you show what sold most <b>ever</b>, the window still has the best-seller of 1997. A good owner looks at the last few weeks.`],
 ['ex', 'A nightly job', R`A cache holds 50,000 episodes with a 90% hit rate at 10,000 reads per second. At 3 a.m. a job reads all 2 million episodes once, at 2,000 per second, through the same cache.`, [
   R`Under LRU, a new page arrives with every read of the job. After $50{,}000 / 2{,}000 = 25$ s the job alone has brought 50,000 new pages.`,
   R`Favourites survive only if they are read again within roughly that time. The rest are thrown out.`,
   R`The job lasts $2{,}000{,}000 / 2{,}000 = 1{,}000$ s, about 17 minutes. All this time the hit rate is damaged.`,
   R`Cheap repair: the job reads past the cache and does not store. ✓ Better: a policy that does not let one-time visitors in. That is where we are going.`]],
 ['trap', R`Choosing the policy from a blog post. “LFU is better than LRU” is true for steady popularity and false when taste changes by the hour. Record a day of real requests (only the keys, hashed if they are private) and replay them against several policies. It is one afternoon of work.`],
 ['ck', { k: 'choice', q: R`A news app: today’s articles get nearly all reads, and yesterday’s are almost forgotten. Exact LFU without aging is used. What happens?`, o: [
   [R`It works very well, because news is popular`, false, R`Popular today, and gone tomorrow. The counts do not know about tomorrow.`],
   [R`Yesterday’s articles with huge counts fill the cache, and today’s push each other out`, true, R`New entries start with a count of 1 and are always the first victims.`],
   [R`It behaves exactly like LRU`, false, R`Only if all counts were equal.`]],
   hint: R`Who has the lowest count at 8 a.m.?`, sol: R`This is cache pollution by old fame. Aging or a recency window solves it.` }]
]},

{ id: 'l4', lv: 3, title: 'A second chance: CLOCK and segments', goal: 'Get most of LRU’s benefit with a single bit per entry, and protect favourites from scans.', b: [
 ['p', R`We found two problems with LRU: every hit writes to a shared list, and scans push out favourites. Operating systems and databases solved both decades ago.`],
 ['h', 'CLOCK: a bit instead of a move'],
 ['p', R`Give each entry one bit, “used since I last looked”. A hit only sets the bit. That can be done without moving anything. When a victim is needed, a pointer (the hand) looks at the oldest entry. If its bit is 1, the entry was used: clear the bit and give it a second chance. If the bit is 0, it leaves.`],
 ['viz', 's05_hand', 'A, B and C are favourites. D to I are passers-by who come once. Step to request 10 and see who is spared. Then watch what happens to A, B and C when they are not used for a while.', { m: 0 }],
 ['p', R`CLOCK treats the queue as a ring, so in a real implementation nothing moves at all: only the hand advances. Its hit rate is close to LRU, and hits cost almost nothing. PostgreSQL uses a relative of it for its buffer pool: each page has a small counter up to 5, and the sweeping hand lowers it by one per visit.`],
 ['h', 'Segmented LRU: earn your place'],
 ['p', R`The second idea splits the cache into a <b>probation</b> part and a <b>protected</b> part. New entries start on probation. Only a second use promotes them to the protected part. A scan reads each key once, so it only ever disturbs the probation part. This is <b>segmented LRU</b> (SLRU).`],
 ['rule', 'Scan resistance', R`Do not trust the first use. Give a newcomer a small trial space, and let only entries that were used <b>again</b> compete with the favourites.`],
 ['p', R`You can see the same rule in many systems. MySQL’s InnoDB puts a page that was just read into the middle of its list (at 3/8 from the old end), and promotes it only if it is used again after more than a second. Memcached keeps hot, warm and cold lists. Linux keeps active and inactive lists for file pages.`],
 ['ex', 'Why InnoDB waits a second', R`A report reads a whole table. Each page of 16 KB holds 200 rows, and the rows are processed one by one.`, [
   R`Reading 200 rows from one page touches the page 200 times, within about a millisecond.`,
   R`A rule “used twice means popular” would be fooled by every scan.`,
   R`So the second use counts only if it comes more than 1,000 ms after the first.`,
   R`The scan’s pages fail this test and leave through the cold end. ✓ The favourites in the young part do not notice the report.`]],
 ['trap', R`Making the probation part too small. If it holds only two seconds of new arrivals and a normal reader comes back after five, nobody ever gets promoted, and the protected part grows old. Watch how many entries are promoted per second. Zero is a bad sign.`],
 ['ck', { k: 'choice', q: R`In CLOCK, an entry was used 500 times since the hand last passed. The hand arrives. What happens?`, o: [
   [R`It is spared once: the bit is cleared, and next time it must have been used again`, true, R`One bit cannot count. 500 uses look like one.`],
   [R`It is spared for the next 500 visits`, false, R`That would need a counter. CLOCK remembers only yes or no.`],
   [R`It is removed because it is the oldest`, false, R`Its bit is 1, so it gets another round.`]],
   hint: R`How much can one bit remember?`, sol: R`Yes or no since the last visit. This is why CLOCK is close to LRU and not to LFU.` }]
]},

{ id: 'l5', lv: 3, title: 'Do newcomers deserve a place at all?', goal: 'Explain admission, and the ideas of W-TinyLFU, S3-FIFO and SIEVE.', b: [
 ['p', R`So far every missed item was stored. Look at what that means. Researchers studied thousands of real request logs from web and storage systems. They cut each log into stretches that contain a tenth of all its items, roughly what a cache can remember. In the median log, <b>72%</b> of the items in such a stretch were requested only once. So most of what you store is thrown away without a single hit. Such items are called <b>one-hit wonders</b>.`],
 ['p', R`This suggests a new question. Eviction asks “who leaves?”. <b>Admission</b> asks “should the newcomer enter at all?”. You can always return the answer to the user and simply not store it.`],
 ['p', R`<table class="t"><thead><tr><th>Policy</th><th>Idea in one sentence</th><th>Extra memory</th></tr></thead><tbody>
<tr><td><b>W-TinyLFU</b></td><td>A newcomer passes a tiny LRU window (about 1%), and then replaces the victim only if it was requested <b>more often</b> recently</td><td>a compact counter table (a sketch, see Workbook 10), some bits per entry</td></tr>
<tr><td><b>S3-FIFO</b></td><td>Newcomers wait in a small queue (about 10%); who is not used again leaves quickly, but its name is remembered in a “ghost” list, so a return goes straight to the main queue</td><td>2 bits per entry, and the ghost names</td></tr>
<tr><td><b>SIEVE</b></td><td>One queue, one bit, one hand; survivors stay in their place, so newcomers are the next to be inspected</td><td>1 bit per entry</td></tr></tbody></table>`],
 ['viz', 's05_hand', 'The same requests as in the last lesson, now with SIEVE. Compare request 12: whom does the hand meet first, the favourites or the passers-by?', { m: 1 }],
 ['p', R`The difference to CLOCK is tiny in code and large in effect. CLOCK moves a survivor to the front, so afterwards the favourites and the newcomers are mixed, and the favourites are soon inspected again. In SIEVE the hand walks past the survivors towards the newer entries. A newcomer that is not used soon is met early and removed. The designers call this <b>quick demotion</b>. On this short list SIEVE gets 7 hits and CLOCK gets 4.`],
 ['rule', 'What the modern policies share', R`<b>1.</b> Hits are cheap: set a bit or raise a tiny counter, no lock.<br><b>2.</b> Newcomers are removed fast unless they prove themselves.<br><b>3.</b> There is some memory of entries that already left, or a count for keys that are not stored.`],
 ['ex', 'Admission by comparison', R`W-TinyLFU must decide. The window pushes out the newcomer N, requested 3 times recently. The victim in the main part is V, requested 5 times recently.`, [
   R`Compare: $3 \lt 5$, so N is refused. V stays.`,
   R`N was still returned to its reader. Nobody waited longer.`,
   R`N is requested three more times. Its count rises to 6. The counter table remembers it although it is not in the cache.`,
   R`Next time $6 \gt 5$: N enters and V leaves. ✓ Popularity is judged before a place is given.`]],
 ['p', R`Which one should you use? For a library cache inside a Java program, W-TinyLFU is ready to use (Caffeine). SIEVE and S3-FIFO are young (published in 2024 and 2023), very simple, and have been added to several cache libraries. In a shared Redis you choose between its built-in approximations: LFU is often the better guess for steady popularity. In all cases the traffic decides, so go on to the laboratory.`],
 ['trap', R`Reading “SIEVE beats LRU” as “always”. The same authors note that SIEVE alone does not resist scans well when the cache is small. And a policy that is 3 points better does not repair a key design with a useless field in it.`],
 ['ck', { k: 'choice', q: R`A cache stores every answer it is asked for. 70% of the stored items leave without one hit. What does an admission policy change?`, o: [
   [R`The user of an item that is not admitted gets an error`, false, R`The answer is returned as always. Only the copy is not stored.`],
   [R`Those items stop taking the place of items that would have been hit`, true, R`The gain is not in the refused items. It is in what may stay.`],
   [R`Those 70% become hits`, false, R`They are requested once. No policy can turn a single request into a hit.`]],
   hint: R`Who benefits when a one-hit wonder is not stored?`, sol: R`Space is the scarce thing. Refusing a one-time visitor protects an entry with a future.` }]
]},

{ id: 'l6', lv: 3, title: 'The policy laboratory', goal: 'Read a comparison of policies critically and choose one for a given kind of traffic.', b: [
 ['p', R`Here are nine policies on four kinds of traffic: 6,000 requests, 500 different popular episodes. The green bar is the best possible policy. It cheats: it knows the future (lesson 10). It shows how much is left to win.`],
 ['viz', 's05_lab', 'First guess: on which traffic is LRU worst, and on which does it beat LFU? Then try sizes 5, 50 and 150 on each.'],
 ['p', R`What to look for:`],
 ['p', R`<ul><li><b>Popular episodes.</b> LRU at size 50 gets about 44%, the good policies about 54%. To reach 54% with LRU you would need a little over 80 slots, about 60% more memory.</li>
<li><b>With a crawler.</b> LRU falls from 44% to 34%. Policies that test newcomers lose about one point.</li>
<li><b>A loop of 60.</b> With 55 slots LRU has 0%. It removes each item just before it is needed again. This is not a rare toy: a report that reads the same table again and again is such a loop.</li>
<li><b>Changing taste.</b> Plain LFU is now among the worst, and LRU is close to the top.</li></ul>`],
 ['rule', 'How to choose', R`<b>1.</b> Record keys and sizes of real requests, at least a full day.<br><b>2.</b> Replay them at your real size, at half and at double.<br><b>3.</b> Compare the misses, weighted by their cost, not the hit rates.<br><b>4.</b> If the difference is under a point or two, take the simplest one, with the cheapest hit.`],
 ['ex', 'Is a better policy worth a week of work?', R`40,000 reads per second. LRU gives 90.0%, W-TinyLFU 92.5% in the replay. The database costs 6,000 dollars per month and is sized by read load.`, [
   R`Database reads: 4,000 per second with LRU, 3,000 with W-TinyLFU.`,
   R`That is 25% fewer. If the database size follows its reads, about 1,500 dollars per month.`,
   R`Alternative: how much more memory brings LRU to 92.5%? If the replay says 1.5 times the size, and memory costs 900 dollars per month, it is 450 dollars more per month and no work.`,
   R`Both are good. ✓ Now it is a decision about money and time, not about taste.`]],
 ['p', R`The lab program runs the same comparison on longer lists: <code>python3 lab.py policies</code>. Change the size there and see if the order changes.`],
 ['trap', R`Replaying a log that was recorded <b>behind</b> another cache. The first cache has already taken all the easy hits, so the log you see has almost no recency left. LRU looks terrible on it, and frequency looks brilliant. That is correct for the second cache and wrong for the first.`],
 ['ck', { k: 'choice', q: R`A nightly export reads 10,000 records in the same order, again and again. The LRU cache has room for 9,000 of them and gets 0% hits. Which single change brings the most?`, o: [
   [R`Room for 10,000 records or slightly more`, true, R`Then the whole loop fits and every read after the first round is a hit.`],
   [R`Room for 9,500 records`, false, R`Still smaller than the loop: LRU still removes each record just before its next use.`],
   [R`A shorter TTL`, false, R`Nothing here is too old. The problem is order and space.`]],
   hint: R`Look at “a loop of 60” with 55 and with 60 slots.`, sol: R`For LRU a loop is all or nothing. If you cannot add memory, another policy (even “keep the first 9,000 and refuse the rest”) would give 90%.` }]
]},

{ id: 'l7', lv: 3, title: 'The budget is bytes, not entries', goal: 'Estimate the real memory of a cache, and configure what happens at the limit.', b: [
 ['p', R`Textbook caches count entries. Real caches count bytes. And the value is only a part of the bill: the key itself, the bookkeeping per entry (pointers, deadline, type), and memory that is lost because blocks come in fixed sizes (<b>fragmentation</b>).`],
 ['viz', 's05_bytes', 'Start with values of 200 bytes, then go down to 20. Which part of the bill does not shrink?'],
 ['ex', 'Fifty million small things', R`50 million entries, key 40 bytes, value 200 bytes, about 70 bytes of bookkeeping, fragmentation factor 1.2.`, [
   R`Per entry: $40 + 200 + 70 = 310$ bytes. Values alone would be 200.`,
   R`All: $50 \times 10^6 \times 310 = 15.5$ GB. With fragmentation: $15.5 \times 1.2 = 18.6$ GB.`,
   R`Plan to use at most 75% of the machine’s memory: $18.6 / 0.75 = 24.8$ GB.`,
   R`Someone who computed $50\text{M} \times 200$ B $= 10$ GB would have bought less than half. ✓ The 70 bytes are an assumption: measure your own with <code>MEMORY USAGE key</code> in Redis.`]],
 ['p', R`What happens at the limit is a setting. In Redis it is called <code>maxmemory-policy</code>, and its default surprises people:`],
 ['p', R`<table class="t"><thead><tr><th>Setting</th><th>At the limit</th><th>Use it when</th></tr></thead><tbody>
<tr><td><code>noeviction</code> (default)</td><td>commands that need more memory get an <b>error</b>; reads still work</td><td>the data must not disappear silently</td></tr>
<tr><td><code>allkeys-lru</code>, <code>allkeys-lfu</code></td><td>any key may be removed</td><td>a pure cache</td></tr>
<tr><td><code>volatile-lru</code>, <code>-lfu</code>, <code>-ttl</code></td><td>only keys <b>with a TTL</b> may be removed; if there are none, it is like noeviction</td><td>rarely: better use two separate instances</td></tr></tbody></table>`],
 ['p', R`Redis does not keep an exact LRU list. For each eviction it looks at 5 random keys (configurable) and removes the best candidate among them and a small pool from earlier rounds. This saves two pointers per key and every move on a hit, and comes close to real LRU. Version 8.6 added a third family, <code>lrm</code>, which looks at the last <b>modification</b> instead of the last use. The names change with versions, so check the manual of yours.`],
 ['rule', 'Size and cost belong in the decision', R`One entry of 2 MB takes the space of 5,000 entries of 400 bytes. Judge an entry by the <b>work it saves per byte</b>:<br>$$\text{value of an entry} = \frac{\text{hits per hour} \times \text{cost of a miss}}{\text{size}}$$<br>Policies of the <b>GreedyDual-Size</b> family do this. Without them, use limits: refuse very large values, or give them their own cache.`],
 ['trap', R`Mixing a cache and precious data in one Redis: job queue, login sessions and page copies together. With <code>allkeys-lru</code> the queue can be evicted. With <code>noeviction</code> a flood of pages blocks new sessions. Two needs, two instances.`],
 ['ck', { k: 'num', q: R`20 million entries, key 30 bytes, value 100 bytes, bookkeeping 70 bytes, fragmentation 1.25, and you want to use 80% of the memory at most. How many GB do you buy? (1 GB = 1,000,000,000 bytes)`, a: 6.25, l: 'GB', hint: R`Per entry first, then all, then the two factors.`, sol: R`$200$ B per entry, $4$ GB in total, $\times 1.25 = 5$ GB, $/ 0.8 = 6.25$ GB.`, miss: [[2.5, R`You counted the values only.`], [5, R`The spare 20% is missing.`]] }],
 ['ck', { k: 'choice', q: R`A Redis instance used as a cache starts to answer every write with an “out of memory” error, while reads work. What is the most likely cause?`, o: [
   [R`The policy is <code>noeviction</code>, or <code>volatile-…</code> and no key has a TTL`, true, R`Then nothing may be removed, so new data has no place.`],
   [R`The policy is <code>allkeys-lru</code> and all keys are popular`, false, R`Then it removes the least recently used one anyway and accepts the write.`],
   [R`The network is overloaded`, false, R`That would show as timeouts on reads as well.`]],
   hint: R`Which settings do not allow a victim?`, sol: R`An error at the limit means that the policy found nobody it may remove. For a pure cache choose an allkeys policy.` }]
]},

{ id: 'l8', lv: 3, title: 'A few keys get most of the traffic', goal: 'Use the Zipf curve to estimate a hit rate before anything is built.', b: [
 ['p', R`Why does a cache with 1% of the items often serve more than half of the requests? Because popularity is not fair. Sort the episodes by plays. In many systems the second gets about half as many as the first, the third a third, the hundredth a hundredth. This pattern is called <b>Zipf’s law</b>.`],
 ['rule', 'Zipf popularity', R`The item on rank $r$ is requested in proportion to $1/r^{\alpha}$. The number $\alpha$ (alpha) is the <b>skew</b>: 0 means everything is equally popular, values near 1 are typical for web pages, and more than 1 is very uneven.<br>If you could always keep the $C$ most popular of $N$ items: $$\text{best hit rate} = \frac{\sum_{r=1}^{C} r^{-\alpha}}{\sum_{r=1}^{N} r^{-\alpha}}$$`],
 ['viz', 's05_zipf', 'With alpha 1, move the cached share from 0.1% to 1% to 10%. How much does each tenfold step add? Then set alpha to 0.6 and to 1.2.'],
 ['ex', 'A quick estimate without a computer', R`One million episodes, $\alpha = 1$. How good can a cache of 10,000 be? The sum $1 + 1/2 + \dots + 1/n$ is about $\ln n + 0.58$.`, [
   R`Top: $\ln 10{,}000 + 0.58 = 9.21 + 0.58 = 9.79$.`,
   R`Bottom: $\ln 1{,}000{,}000 + 0.58 = 13.82 + 0.58 = 14.40$.`,
   R`$9.79 / 14.40 = 68\%$ with 1% of the items.`,
   R`Ten times more memory: $(11.51 + 0.58)/14.40 = 84\%$. ✓ Each tenfold step adds $2.30/14.40 = 16$ points.`]],
 ['p', R`Read this result twice, because it has two messages. First: a small cache is worth a lot. Second: after that, each further point becomes expensive. Going from 68% to 84% costs nine times the memory you already have.`],
 ['p', R`Real LRU stays below this line, since it does not know the ranks, and new items appear all the time. In a study of many cache clusters at Twitter most workloads did follow such a curve, often with skew above 1, but with exceptions. So measure your $\alpha$: count requests per key for a day, sort, draw both axes in logarithmic scale, and read the slope of the middle part.`],
 ['trap', R`Using the famous “80/20 rule” as a fact. With $\alpha = 0.6$, 20% of the items get only about 52% of the requests. With $\alpha = 1.2$ they get over 97%. The rule is not a law. It is one point on one curve.`],
 ['ck', { k: 'num', q: R`Ten million items with $\alpha = 1$, and room for the 10,000 most popular. Use $\ln n + 0.58$. What is the best possible hit rate, rounded to a whole percent?`, a: 59, l: '%', hint: R`$\ln 10^4 = 9.21$ and $\ln 10^7 = 16.12$.`, sol: R`$9.79 / 16.70 = 0.586$, so 59%.`, miss: [[0.1, R`That is the share of the items, not of the requests.`], [57, R`Add 0.58 to both logarithms.`]] }],
 ['ck', { k: 'choice', q: R`Requests are almost equally spread over 5 million keys, and memory for 250,000 is available. What hit rate can you expect?`, o: [
   [R`About 5%`, true, R`Without skew, the hit rate is about the share of keys you hold. A cache hardly helps here.`],
   [R`About 80%, following the 80/20 rule`, false, R`That rule needs strong skew. Here there is none.`],
   [R`About 60%`, false, R`This would fit alpha near 1.`]],
   hint: R`What is alpha here?`, sol: R`Alpha is about 0, so each cached key brings the same small share: $250{,}000/5{,}000{,}000 = 5\%$. Look for another way to make reads fast (Unit 6).` }]
]},

{ id: 'l9', lv: 4, title: 'One pass over the log gives every cache size', goal: 'Compute stack distances, draw a miss-ratio curve, and choose the size from its slope.', b: [
 ['p', R`“How much memory do we need?” People answer by doubling until it feels good. There is an exact way. For LRU, one pass over a request log tells you the hit rate for <b>every</b> size at once.`],
 ['rule', 'Stack distance', R`For each request, count how many <b>different</b> keys were used since the last request for the same key, including the key itself. This number $d$ is the <b>stack distance</b>. In an LRU list the key now stands on place $d$. So a cache with $C$ slots has a hit exactly when $d \le C$.`],
 ['ex', 'Eight requests', R`Requests: <b>A B C A D B E A</b>.`, [
   R`First uses of A, B, C, D, E have no earlier use: distance infinite, always a miss.`,
   R`Second A: since the first A, the keys A, B, C were used: $d = 3$.`,
   R`Second B: since the first B: B, C, A, D: $d = 4$.`,
   R`Third A: since the second A: A, D, B, E: $d = 4$.`,
   R`So 3 slots give 1 hit, 4 slots give 3 hits, and more slots give nothing further. ✓ Eight requests, all sizes, one pass.`]],
 ['p', R`Count how many requests have distance 1, 2, 3 and so on, add them up from the left, and you have the <b>miss-ratio curve</b> (MRC): misses as a function of size.`],
 ['viz', 's05_mrc', 'Find the size at which 50 more entries stop being worth it. Then switch to the second traffic and look for the cliff.'],
 ['p', R`The curve answers what a single hit rate cannot. A <b>steep</b> part means: buy memory. A <b>flat</b> part means: you could give memory away. A <b>cliff</b> means that a loop or a big scan is about to fit, and that an average of “points per GB” would mislead you. With several applications sharing memory, give the next gigabyte to the one whose curve, weighted by its cost per miss, is steepest.`],
 ['p', R`Why does this work for LRU? Because the content of an LRU cache with $C$ slots is always contained in the content of one with $C+1$ slots. This is the <b>inclusion property</b>. FIFO (first in, first out) does not have it, and then strange things can happen: for the requests A B C D A B E A B C D E, FIFO with 3 slots has 3 hits and with 4 slots only 2. More memory, fewer hits. This is <b>Belady’s anomaly</b>.`],
 ['h', 'Making it cheap'],
 ['p', R`A day may have ten billion requests. Take a sample, but sample <b>keys</b>, not requests: choose the keys whose hash falls into one hundredth of the range, keep all their requests, and multiply the distances by 100. Every chosen key keeps its complete history, so the curve keeps its shape. One key in a hundred or even in a thousand is often enough. In the lab, <code>python3 lab.py mrc</code> gets within one point using 8% of the requests.`],
 ['trap', R`Sampling every hundredth <b>request</b>. The time between two uses of the same key is then stretched at random, almost all repeats disappear, and the cache looks useless. It is the most common mistake in this kind of analysis.`],
 ['ck', { k: 'num', q: R`Requests: P Q P R Q Q P. How many hits does an LRU cache with 3 slots have?`, a: 4, l: 'hits', hint: R`Compute the distance of each repeated request.`, sol: R`Distances: P –, Q –, P 2, R –, Q 3 (Q, P, R), Q 1, P 3 (P, R, Q). Four of them are at most 3, so 4 hits.`, miss: [[2, R`That is the number with 2 slots.`]] }],
 ['ck', { k: 'choice', q: R`Your curve shows a miss ratio of 12% at 40 GB, 11% at 80 GB, and 4% at 100 GB. You have 40 GB. What do you tell the team?`, o: [
   [R`“Doubling to 80 GB saves only one point, so memory is not the answer.”`, false, R`True for 80 and wrong for 100. You stopped just before the cliff.`],
   [R`“Go to a little over 100 GB or stay at 40. The sizes between are wasted money. And find out which loop makes the cliff.”`, true, R`From 40 to 80 you gain almost nothing. The gain is all at the cliff.`],
   [R`“Buy 80 GB, the middle way.”`, false, R`That is the worst choice: twice the price for one point.`]],
   hint: R`Where is the curve steep?`, sol: R`A cliff means all or nothing. Knowing what the loop is may be better still: perhaps that job should not use the cache at all.` }]
]},

{ id: 'l10', lv: 4, title: 'The best possible policy, and what it teaches', goal: 'Prove that removing the furthest next use is optimal, and know what LRU can guarantee.', b: [
 ['p', R`If you knew all future requests, which entry would you remove? In 1966 Laszlo Belady gave the answer: the one whose <b>next use is furthest in the future</b>. The policy is called <b>Belady’s MIN</b> or OPT. You cannot build it for live traffic. You can compute it afterwards for a recorded log, and then you know how far your policy is from perfect.`],
 ['viz', 's05_belady', 'Step slowly. At each removal compare the green choice with the blue one. Which request does LRU regret?'],
 ['ex', 'Why it cannot be beaten: the exchange argument', R`Take any other policy P that makes a different choice at some moment. We change P step by step into Belady’s policy without ever adding a miss.`, [
   R`Look at the first moment where they differ. Belady removes $f$ (furthest next use). P removes $x$ and keeps $f$.`,
   R`Build a new policy P′ that acts like P but removes $f$ and keeps $x$. The caches now differ in one place: P has $f$, P′ has $x$.`,
   R`As long as neither is requested, P′ copies every step of P. If P later removes $f$, then P′ removes $x$, and both caches are equal again.`,
   R`Otherwise $x$ is requested before $f$, because $f$ is the furthest. P has a miss there, P′ has a hit. When P fetches $x$, P′ does nothing, or brings in the item that makes the caches equal again.`,
   R`So P′ never has more misses than P, and it agrees with Belady one step longer. Repeat until the end. ✓ No policy beats Belady’s.`]],
 ['rule', 'What LRU can promise without knowing the future', R`Compare LRU with $k$ slots to the best possible policy with $h$ slots, $h \le k$. For every sequence of requests (apart from a constant for the start): $$\text{misses}_{LRU}(k) \le \frac{k}{k-h+1}\;\text{misses}_{OPT}(h)$$ With the same size ($h=k$) the factor is $k$: terrible, and reached by a loop. With <b>twice</b> the size ($k = 2h$) it is below 2.`],
 ['p', R`The idea of the proof is short. Cut the requests into phases in which LRU has exactly $k$ misses. In such a phase at least $k$ different items other than the one before it were requested. The best policy with $h$ slots starts the phase with at most $h-1$ useful items besides that one, so it must fetch at least $k-h+1$. The ratio is $k/(k-h+1)$. (Sleator and Tarjan, 1985.)`],
 ['p', R`And no policy that decides without knowing the future, and without dice, can do better than the factor $k$ at equal size: an opponent always requests the one item that you just removed. That is why you find no “best policy” in textbooks. There are only policies that fit your traffic.`],
 ['p', R`Two honest limits of the bound itself. Belady’s rule is optimal when all items have the same size and every miss costs the same. With different sizes the best choice is a hard computing problem, and people use good approximations. And it counts misses, not waiting time: if ten requests for a missing item arrive during its loading, they all wait, although a simple count may call nine of them hits.`],
 ['an', R`A chess program that is told all the moves of the opponent in advance. It is useless for playing, and very useful for judging: after the game it can say “here you lost the advantage, and this much was possible”.`],
 ['trap', R`Reporting “our policy reaches 92% of the hit rate of OPT” without the size of the cache. When the cache is big enough for almost everything, all policies are at 99% of OPT. Always compare at the size you will really use.`],
 ['ck', { k: 'choice', q: R`A colleague claims that his new policy has fewer misses than Belady’s MIN on a recorded log, with equal sizes and costs. What do you say?`, o: [
   [R`“Interesting, publish it.”`, false, R`The proof covers every policy, also his.`],
   [R`“There is an error in the measurement, for example another cache size, or first requests counted differently.”`, true, R`Nothing can have fewer misses than MIN under these conditions. It is a good test for simulators.`],
   [R`“Possible, because MIN is only good on average.”`, false, R`It is optimal for every single sequence, not on average.`]],
   hint: R`What exactly does the exchange argument prove?`, sol: R`MIN is a bound for each log. If a simulation goes below it, the simulation is wrong. The lab uses this as an assert.` }],
 ['ck', { k: 'num', q: R`LRU has 3,000 slots. It is compared with the best possible policy that has only 1,001 slots. At most how many times as many misses can LRU have (apart from the start)?`, a: 1.5, l: 'times', hint: R`Put $k = 3000$ and $h = 1001$ into the formula.`, sol: R`$3000 / (3000 - 1001 + 1) = 3000/2000 = 1.5$.` }]
]},

{ id: 'l11', lv: 4, title: 'Predict the hit rate with one number', goal: 'Use the characteristic time of a cache to estimate hit rates and to decide between more memory and a longer TTL.', b: [
 ['p', R`Watch one entry in an LRU cache. After its last use it slides slowly towards the end of the list, pushed by the others. If nobody asks for it again, it falls out. How long does that take? In a large cache this time is almost the <b>same for every key</b>, because it is the sum of very many small, independent pushes. Call it $T$, the <b>characteristic time</b> or survival time.`],
 ['rule', 'One equation for the whole cache', R`Let key $i$ be requested $\lambda_i$ times per second at random moments. It is in the cache if it was requested in the last $T$ seconds, which has probability $1 - e^{-\lambda_i T}$. The expected number of keys in the cache must equal its size $C$: $$\sum_i \left(1 - e^{-\lambda_i T}\right) = C.$$ Solve for $T$. Then key $i$ has the hit rate $1 - e^{-\lambda_i T}$. (Che and others, 2002.)`],
 ['viz', 's05_che', 'Predict: what does doubling the cache do to the popular keys on the left, and to the rare ones on the right? Then set the TTL to 5 s and make the cache larger. Why does nothing improve?'],
 ['ex', 'Two groups of keys, by hand', R`100 popular episodes, each requested once per second. 10,000 rare ones, each once per 1,000 seconds. The cache holds 200.`, [
   R`Guess that $T$ is several seconds. Then popular keys are nearly always inside: they take 100 places.`,
   R`The other 100 places are for rare keys: $10{,}000 \times (1 - e^{-T/1000}) = 100$, so $1 - e^{-T/1000} = 0.01$ and $T \approx 10$ s.`,
   R`Check the guess: $1 - e^{-10} = 0.99995$ ✓.`,
   R`Hit rate: requests per second are 100 (popular) and 10 (rare). Hits: $100 + 10 \times 0.01 = 100.1$ of 110, so 91.0%.`,
   R`Double the cache to 400: rare keys get 300 places, 3% of them are inside. Hits: 100.3 of 110, so 91.2%. ✓ Twice the memory, 0.2 points. The simple model told us so in five lines.`]],
 ['h', 'The practical use: compare T with the TTL'],
 ['p', R`You can measure $T$ directly: it is the <b>age since last use of the entries that are being evicted</b>. Many caches report it. Now compare:`],
 ['p', R`<table class="t"><thead><tr><th>What you see</th><th>What limits the hit rate</th><th>What helps</th></tr></thead><tbody>
<tr><td>$T$ is much <b>shorter</b> than the TTL</td><td>memory: entries are pushed out before they are too old</td><td>more memory, better policy, smaller entries</td></tr>
<tr><td>$T$ is much <b>longer</b> than the TTL</td><td>age: entries expire before they are pushed out</td><td>longer TTL with active deletes. More memory does nothing.</td></tr>
<tr><td>no evictions at all</td><td>first requests and expiry only</td><td>you may even have too much memory</td></tr></tbody></table>`],
 ['p', R`When the TTL is what limits you, the formula changes to the one from Unit 2: $\lambda T_{\text{ttl}} / (1 + \lambda T_{\text{ttl}})$, because a TTL runs from the store and not from the last use.`],
 ['trap', R`Applying the model to traffic that is not random: a loop, a daily rhythm, or many requests for one key in the same second. The model assumes independent requests at a steady rate. For a loop it is completely wrong, and the miss-ratio curve from a real log is right. Use the model to think, and the log to decide.`],
 ['ck', { k: 'choice', q: R`Entries leave your cache by eviction about 40 minutes after their last use. The TTL is 5 minutes. The hit rate is 85% and should be higher. What do you try first?`, o: [
   [R`Double the memory`, false, R`Nearly everything expires long before it is evicted. More room would hold more dead entries.`],
   [R`A longer TTL, with deletes when data changes`, true, R`Age is the limit here, so make old copies usable for longer in a safe way.`],
   [R`Change LRU to LFU`, false, R`The policy chooses victims. Here the TTL is doing the removing.`]],
   hint: R`Which comes first in the life of an entry?`, sol: R`$T = 40$ min is far above the TTL of 5 min. Expiry decides, so work on expiry.` }],
 ['ck', { k: 'num', q: R`A cache has a survival time $T$ of 100 s. A key is requested once every 100 s on average, at random. What is its hit rate in percent, to the nearest whole number? ($e^{-1} \approx 0.368$)`, a: 63, l: '%', hint: R`$\lambda T = 1$.`, sol: R`$1 - e^{-1} = 0.632$, so 63%.`, miss: [[50, R`That is the TTL formula, where the time runs from the store. In LRU each use renews the entry.`], [37, R`That is the miss rate.`]] }]
]}
],
practice: [
 [1, R`Explain the difference between expiry, eviction and invalidation to a friend, with one sentence and one everyday example each.`, R`Too old. No room. Known to be wrong.`, R`Expiry: the copy reached its age limit (milk past its date). Eviction: the copy left because something else needed the place (an old coat given away because the wardrobe is full). Invalidation: the copy was removed because the original changed (a price label torn off after a price change). A weak answer mixes up eviction and expiry. The test: eviction happens to perfectly good copies.`],
 [2, R`Follow LRU and LFU (ties: the older last use leaves) with 2 slots on: X X Y Z X Y. Count the hits of both.`, R`Write the content after each step, for LFU with counts.`, R`LRU: X miss, X hit, Y miss (Y X), Z miss (X leaves: Z Y), X miss (Y leaves: X Z), Y miss. 1 hit.<br>LFU: X miss, X hit (X2), Y miss (X2 Y1), Z miss (Y leaves: X2 Z1), X hit (X3), Y miss (Z leaves). 2 hits. LFU protects X, which was used twice.`],
 [2, R`A cache has 10 million entries of 1 KB each including everything. You could halve the entry size by compressing, at 20 µs of processor time per read. The replay says: 20 million entries raise the hit rate from 90% to 93%. A miss costs 8 ms. Is compression worth it, looking at the average time?`, R`Cost per read against saved misses per read.`, R`Saved: 3% of reads × 8 ms = 0.24 ms = 240 µs per read on average. Cost: 20 µs per hit (plus some for storing). Gain is about twelve times the cost, so yes. The database also gets 30% fewer reads (10% → 7%). A strong answer asks about processor load: at 50,000 reads per second, 20 µs each is one full core.`],
 [2, R`Your colleague sets the TTL of all keys to “random between 1 and 24 hours” and the cache is full. Evictions happen 40 minutes after last use. How often does the TTL actually matter, and what is it good for here?`, R`Compare the two times. Which keys live longer than 40 minutes?`, R`Only keys that are used again at least every 40 minutes survive eviction, and those are the only ones for which the TTL ever fires. For all others the TTL is irrelevant. For the popular keys it is the safety net that limits the age of a wrong copy to 24 hours. If that is too long for the data, the TTL must be shorter for these keys, and the memory limit does nothing about it.`],
 [3, R`<b>Find the bug.</b> A team writes its own LRU in a web server with 16 threads. <code>get</code> uses a shared (read) lock, <code>put</code> an exclusive (write) lock. After some hours the process hangs at 100% processor time on one core. Why?`, R`What does get() change?`, R`A hit moves the node to the front: it changes pointers. Two threads with a shared lock do this at the same time and damage the list, for example a node that points to itself. A later walk or unlink runs in a circle for ever. Fix: exclusive lock for hits as well (slow), or do not move on every hit: buffer the hits and apply them under the exclusive lock, or use CLOCK/SIEVE, where a hit only sets a bit. What a weak answer misses: the bug is not visible in tests with one thread.`],
 [3, R`An image service has a cache of 200 GB. The average image is 400 KB, but 2% of the images are 15 MB. The hit rate by requests is 88%, and the network team complains about traffic from the origin store. Explain with numbers and propose a change.`, R`Compare misses by count and by bytes.`, R`The average image is 400 KB. If 2% are 15 MB, they alone are $0.02 \times 15 = 0.3$ MB of the 0.4 MB, so 75% of the bytes. A request hit rate of 88% says nothing about bytes. If large images are rarely repeated, their misses are most of the traffic, and each one pushes about 150 small images (100 KB) out of the cache. Proposal: measure the <b>byte hit rate</b>. Give images above, say, 2 MB their own cache with its own limit, or store them only after a second request. The user-visible hit rate rises because more small images fit, and the traffic of the large ones is handled by a cheaper disk cache.`],
 [3, R`Estimate the memory for a cache of user profiles: 200 million users, 15% active per day, profile 1.2 KB, key 25 bytes, 70 bytes of bookkeeping, fragmentation 1.15, two copies of everything, 70% filling. Then say which assumption you would check first.`, R`Working set first: who needs to be inside?`, R`Working set: $200\text{M} \times 0.15 = 30$ million. Entry: $1{,}200 + 25 + 70 = 1{,}295$ B. $30\text{M} \times 1{,}295 = 38.9$ GB. Fragmentation: 44.7 GB. Two copies: 89.4 GB. At 70%: <b>about 128 GB</b>, for example 4 nodes of 32 GB. Check first: the working set. If a “daily active user” makes others’ profiles appear (in lists, comments), the number of needed profiles may be several times larger. Take the distinct profile IDs from one day of logs.`],
 [3, R`Redis with <code>allkeys-lfu</code>. A big sports event ends, and its pages, with counters at the maximum of 255, should leave. The decay is one point per minute without use. How long can they stay in the way, and what can you do?`, R`What must happen to the counter before new keys win?`, R`From 255 down to the level of ordinary keys (say 10) takes about 245 minutes, or four hours, if nobody reads them. In that time they hold memory. In practice the damage is limited: only keys that were <b>that</b> popular have such counters, and they are few. Options: give event pages a TTL that ends soon after the event; delete them when the event ends; make the decay faster (<code>lfu-decay-time</code>), which also makes normal favourites less stable. The strong part of the answer is the first step: estimate how much memory it is. 500 pages of 50 KB are 25 MB. Then do nothing.`],
 [4, R`Show that the LRU cache with $C$ slots is always contained in the LRU cache with $C+1$ slots if both start empty and see the same requests. Why does the argument fail for FIFO?`, R`Describe the content of an LRU cache without mentioning evictions.`, R`After any sequence, the LRU cache with $C$ slots contains exactly the $C$ most recently used <b>different</b> keys (or all, if there were fewer). Proof by induction: a request for $k$ makes $k$ the most recent. If it was inside, the set stays the same. If not, the least recent of the $C$ leaves, which gives exactly the new top $C$. The $C$ most recent keys are a subset of the $C+1$ most recent keys. ✓ So a larger LRU cache never has fewer hits.<br>In FIFO the content depends on when each key <b>entered</b>, and that depends on earlier misses, which depend on the size. The larger cache had a hit where the smaller one had a miss, so the key was re-entered (made “young”) only in the smaller one. Later the larger cache may throw it out first. The set cannot be described by the requests alone.`],
 [4, R`You have 100 GB of cache to divide between two services. A: 30,000 reads/s, a miss costs 2 ms of database time. B: 4,000 reads/s, a miss costs 25 ms. Both curves fall as $m(x) = 1/(1 + x/10)$, with $x$ in GB. How do you split the memory to minimise total database time? Give the condition first, then the numbers.`, R`At the best split, the last GB is worth the same in both.`, R`Database time per second: $f(x) = w_A\, m(x) + w_B\, m(100-x)$ with weights $w_A = 30{,}000 \times 2 = 60{,}000$ ms/s and $w_B = 4{,}000 \times 25 = 100{,}000$ ms/s.<br>Condition: equal slopes, $w_A\, m'(x_A) = w_B\, m'(x_B)$. Since $m'(x) = -\frac{1}{10}\left(1 + \frac{x}{10}\right)^{-2}$, we get $\frac{w_A}{(1+x_A/10)^2} = \frac{w_B}{(1+x_B/10)^2}$, so $\frac{1 + x_B/10}{1 + x_A/10} = \sqrt{100/60} = 1.291$.<br>With $x_A + x_B = 100$ the two brackets add to 12: $1 + x_A/10 = 12/2.291 = 5.238$, so $x_A = 42.4$ GB and $x_B = 57.6$ GB.<br>Check: total $= 60{,}000/5.238 + 100{,}000/6.762 = 11{,}455 + 14{,}789 = 26{,}244$ ms/s. An equal split gives $160{,}000/6 = 26{,}667$. ✓ Slightly better. The lesson: B has fewer reads and a lower hit-rate importance on paper, yet deserves more memory. And the optimum is flat: do not spend a week on it. With a cliff in a curve, equal slopes are not enough, and you must compare totals.`]
]});
}
