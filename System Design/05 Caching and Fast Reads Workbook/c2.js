{
COURSE.push({ id: 'c2', num: '2', title: 'Keeping copies honest', blurb: 'How a cache is filled and emptied, what a lifetime promises, and why “delete the copy after a change” is harder than it looks.', lessons: [

{ id: 'l1', lv: 1, title: 'Cache-aside: the pattern you will meet every day', goal: 'Write the read path and the write path of cache-aside and explain the order of the steps.', b: [
 ['p', R`A bus company sells tickets on its website. The fare from the harbour to the airport is 240 cents. It is read thousands of times a day and changes a few times a year. This fare is our example for the whole unit.`],
 ['p', R`In the most common design the <b>application</b> does all the work. It looks in the cache, reads the database on a miss, and stores a copy. The cache stands aside and knows nothing about the database. That is why the pattern is called <b>cache-aside</b>.`],
 ['viz', 's05_aside', 'Step through “Read” twice in your head: once for the first caller, once for the second. Then open “Write” and look for the moment when readers still see the old fare.'],
 ['rule', 'Cache-aside', R`<b>Read:</b> look in the cache → on a miss read the source → store a copy with a lifetime → answer.<br><b>Write:</b> change the source → delete the copy.<br>The next reader fetches the new value.`],
 ['an', R`You keep phone numbers in your head. When a friend says “I have a new number”, you write it in your address book and <b>forget</b> the old one. The next time you need it, you look it up. You do not try to learn it by heart on the spot.`],
 ['ex', 'Count the trips', R`On one day the fare is read 5,000 times, evenly spread over 24 hours, and changed once. The copy lives 300 s. A cache call takes 1 ms, a database read 10 ms.`, [
   R`Between two readers there are $86{,}400 / 5{,}000 \approx 17$ s, so many reads fall into one lifetime.`,
   R`One cycle is one miss plus the hits of the next 300 s: about $300/17.3 \approx 17$ hits. Hit rate: $17.4 / 18.4 \approx 94.6\%$.`,
   R`Misses per day: about $5{,}000 / 18.4 \approx 272$. The fare change adds at most one more.`,
   R`A miss makes three trips: look (1 ms), read (10 ms), store (1 ms). The store can happen after the answer was sent. ✓`]],
 ['p', R`Why is it so popular? It is simple, only things that somebody asked for are stored, and the cache can die without taking the data path with it. What it costs: three trips on a miss, the rule “every writer must delete” lives in every program that writes, and there is always a small moment in which the copy is old.`],
 ['trap', R`Storing the value with one command and the lifetime with a second one. If the program stops in between, that copy has no lifetime and stays for ever. Use one command that does both, for example <code>SET key value EX 300</code> in Redis.`],
 ['ck', { k: 'choice', q: R`In cache-aside, the database was read successfully but storing the copy in the cache fails with a timeout. What should the read return?`, o: [
   [R`An error, because the operation is incomplete`, false, R`The caller wanted a fare, and you have it. The copy was only a help for the next one.`],
   [R`The fare, and count the failed store`, true, R`The answer is right. The next reader simply misses again.`],
   [R`Undo the database read and try again`, false, R`A read changes nothing, so there is nothing to undo.`]],
   hint: R`Which of the two is the source of truth?`, sol: R`The copy is optional. Return the correct answer, record the failure in a metric, and go on.` }]
]},

{ id: 'l2', lv: 2, title: 'Four other ways to connect a cache', goal: 'Choose between read-through, write-through, write-behind and refresh-ahead by naming the failure you accept.', b: [
 ['p', R`Cache-aside puts the rules into the application. You can also put them into the cache layer, and you can move the moment when the database is told. Each choice wins something and breaks in its own way.`],
 ['viz', 's05_patterns', 'Four short stories. Every one ends with its typical failure. Try to name the failure before the last step.'],
 ['p', R`<table class="t"><thead><tr><th>Pattern</th><th>Who loads / writes</th><th>You win</th><th>You pay</th></tr></thead><tbody>
<tr><td><b>Cache-aside</b></td><td>application does both</td><td>simple, cache is optional</td><td>rules repeated in each program, short old moments</td></tr>
<tr><td><b>Read-through</b></td><td>cache loads on a miss</td><td>one loading rule, equal misses merged</td><td>the cache is now on the only road to the data</td></tr>
<tr><td><b>Write-through</b></td><td>cache writes the source, then keeps a copy</td><td>reads after a write hit</td><td>slower writes, memory filled with values nobody reads</td></tr>
<tr><td><b>Write-behind</b> (write-back)</td><td>cache confirms, writes the source later</td><td>very fast writes, many changes merged into one</td><td>confirmed writes can be lost</td></tr>
<tr><td><b>Refresh-ahead</b></td><td>cache reloads before expiry</td><td>popular keys never miss</td><td>extra reads, some for keys nobody asks for again</td></tr></tbody></table>`],
 ['rule', 'The question behind the table', R`Ask at which moment the user is told “done”, and which copies exist <b>at that moment</b>. If the only copy of a confirmed change is in memory, a power failure can take it back.`],
 ['ex', 'When write-behind is right', R`A video site counts plays: 80,000 per second, all on about 2,000 popular videos. The database can take 5,000 writes per second.`, [
   R`Writing each play: 80,000 writes per second, 16 times too many.`,
   R`Write-behind with one flush per second: at most one write per video per second, so 2,000 writes per second. It fits.`,
   R`If the cache node dies, at most about one second of plays is lost: up to 80,000 of several billion per day.`,
   R`For play counts that is acceptable. For ticket payments the same design would be a scandal. ✓ The pattern is not good or bad. The data decides.`]],
 ['trap', R`Believing that write-through makes the two stores one. The cache writes the database, then its own memory. Between the two, or if the second step fails, they differ. And a script that writes the database directly is never seen by the cache at all.`],
 ['p', R`Write-through is often combined with a lifetime anyway, as a safety net for exactly those cases. In practice you will see cache-aside for most data, read-through inside libraries and CDNs, write-behind for counters and measurements, and refresh-ahead for a short list of very popular keys.`],
 ['ck', { k: 'choice', q: R`Sensors in 300 greenhouses each send a temperature every second. Only the latest value is shown, and one value per minute is kept in the database. Losing a minute of data now and then is fine. Which pattern fits best?`, o: [
   [R`Write-behind: keep the latest value in memory, write one per minute`, true, R`It merges 60 writes into one, and the possible loss was accepted in the task.`],
   [R`Write-through on every value`, false, R`The database would get 60 times as many writes as it needs.`],
   [R`Cache-aside with delete on write`, false, R`Each value would delete the copy before anyone reads it, so almost every read would miss.`]],
   hint: R`How many writes does the database need, and what may be lost?`, sol: R`Merging many writes and accepting a small loss is exactly the bargain of write-behind.` }]
]},

{ id: 'l3', lv: 2, title: 'A lifetime is a promise about age', goal: 'Choose a TTL from two limits: how old an answer may be, and how much load the source can take.', b: [
 ['p', R`A <b>TTL</b> (time to live) is the lifetime you give a copy. When you store the fare, you store a deadline with it: “do not use after 12:05:00”. Every read compares the clock with the deadline. Reading the copy does not move the deadline.`],
 ['p', R`The TTL is the only protection that works when everything else fails: forgotten deletes, crashed programs, bugs. With a TTL of 300 s, any mistake heals itself in five minutes.`],
 ['viz', 's05_ttl', 'Set 0.5 reads per second. Predict the hit rate for 10 s, 60 s and 300 s. Where does more TTL stop helping?'],
 ['rule', 'What a TTL buys', R`If a key is read $\lambda$ times per second at random moments and lives $T$ seconds:<br>$$\text{hit rate} = \frac{\lambda T}{1+\lambda T}, \qquad \text{source reads per second} = \frac{\lambda}{1+\lambda T} \lt \frac{1}{T}$$<br>However popular a key becomes, the source sees it less than once per $T$ seconds (as long as one caller refills it, see Unit 4).`],
 ['ex', 'Where the formula comes from', R`The fare is read 0.5 times per second (every 2 s on average) and lives 60 s.`, [
   R`Follow one cycle. A miss stores the copy.`,
   R`During the next 60 s there are on average $0.5 \times 60 = 30$ reads, all hits.`,
   R`Then the copy expires, and the next read is a miss. The cycle starts again.`,
   R`So 1 miss for every 30 hits: $30/31 = 96.8\%$.`,
   R`Double the TTL: $60/61 = 98.4\%$. The hit rate rose by 1.6 points, the misses halved, and the answers can be twice as old. ✓`]],
 ['p', R`So a TTL has two borders. From above: the <b>staleness budget</b> of the field (Unit 1). From below: the <b>load</b> that the source can take. If the two borders cross, a TTL alone is not enough. You need active invalidation, which is the rest of this unit, with the TTL as a safety net behind it.`],
 ['p', R`How old can an answer be when the TTL is 60 s? Not exactly 60. Add the lag of the replica you read from, and the time between reading the source and storing the copy. For most pages this does not matter. For a promise in a contract it does.`],
 ['an', R`The date on a yoghurt says when to stop trusting it. It does not say that the yoghurt is good today: it may have been bad when it was packed. A fresh TTL on an old value is a new label on an old yoghurt.`],
 ['trap', R`Counting the TTL from the last <b>read</b> (a sliding lifetime) for data that can change. A popular key is read every second, so its deadline always moves, and the oldest answer in the system belongs to the most popular key. Sliding lifetimes are for sessions, where the question is “is this person still here?”.`],
 ['ck', { k: 'num', q: R`A key is read 2 times per second at random moments and has a TTL of 24.5 s. What is its hit rate in percent?`, a: 98, l: '%', hint: R`How many hits follow each miss?`, sol: R`$2 \times 24.5 = 49$ hits per miss, so $49/50 = 98\%$.`, miss: [[49, R`That is the number of hits per miss, not a share.`]] }],
 ['ck', { k: 'choice', q: R`The fare may be at most 30 s old. With a TTL of 30 s, the fare table causes 2,000 database reads per second, and the database can spare only 500 for it. What now?`, o: [
   [R`Set the TTL to 120 s, the load decides`, false, R`Then the promise of 30 s is broken without telling anyone.`],
   [R`Keep a long TTL and delete copies when a fare changes`, true, R`Age is then controlled by the deletes, load by the long TTL. The TTL remains as a safety net.`],
   [R`Set the TTL to 5 s so that data is always fresh`, false, R`This makes the load about six times larger.`]],
   hint: R`The two borders have crossed.`, sol: R`One number cannot satisfy both limits. Fares change rarely, so deleting on change costs almost nothing and allows a long TTL.` }]
]},

{ id: 'l4', lv: 3, title: 'Expired does not mean gone', goal: 'Separate “must not be used” from “memory is free”, and compare ways to find dead keys.', b: [
 ['p', R`The deadline has two jobs that are easy to mix up. <b>Correctness</b>: after the deadline, no reader may get the copy. <b>Memory</b>: some time after the deadline, the space should be free again. The first is a comparison at read time and is always exact. The second is housekeeping and may be late.`],
 ['p', R`If you only check at read time, a key that nobody reads again is never touched, so it is never removed. A shop that caches one page per visitor session collects millions of such ghosts.`],
 ['viz', 's05_reaper', 'Every key here lives 20 s and is never read again. Run all three choices for 100 seconds. What is the price of each?'],
 ['p', R`A cleaner that looks for dead keys without waiting for a reader is often called a <b>reaper</b>. The question is how it finds them:`],
 ['p', R`<table class="t"><thead><tr><th>Method</th><th>How it finds dead keys</th><th>Cost</th></tr></thead><tbody>
<tr><td>Full scan</td><td>visits every key now and then</td><td>grows with the whole cache, long pauses</td></tr>
<tr><td>Heap or sorted set by deadline</td><td>the earliest deadline is on top</td><td>$O(\log n)$ work on every store; replaced keys leave old records behind</td></tr>
<tr><td>Timer wheel</td><td>keys lie in time buckets, like seconds on a clock face; empty the current bucket</td><td>very cheap, but only as exact as one tick</td></tr>
<tr><td>Queue</td><td>if every key has the same TTL, they expire in the order they arrived</td><td>almost free, only for one common TTL</td></tr>
<tr><td>Random sampling</td><td>look at a few random keys, repeat if many were dead</td><td>no extra structure; some dead keys stay for a while</td></tr></tbody></table>`],
 ['p', R`Redis combines the check at read time with sampling. By default it wakes up ten times per second, looks at 20 keys that have a deadline, and goes on while more than about 10% of the sample was dead, limited to about a quarter of the processor time. So up to roughly a tenth of the keys with a deadline may be dead at any time, and that is by design.`],
 ['rule', 'Two rules for a reaper', R`<b>1.</b> Keep the check at read time, whatever the cleaner does. A late cleaner may waste memory. It must never cause an old answer.<br><b>2.</b> Before deleting, compare the deadline again. The key may have been stored anew since you made your note, and you would delete a fresh copy.`],
 ['ex', 'How much memory do ghosts take?', R`300 new session pages per second, 2 KB each, TTL 10 minutes, almost never read again. The sampler keeps the dead share at 10% of all keys.`, [
   R`Living keys: $300 \times 600 = 180{,}000$.`,
   R`They are 90% of the total, so the total is $180{,}000 / 0.9 = 200{,}000$ keys.`,
   R`Memory: $200{,}000 \times 2$ KB $= 400$ MB, of which 40 MB are ghosts.`,
   R`Without any cleaner: $300 \times 2$ KB $= 0.6$ MB per second, or 52 GB per day. ✓ So the sampler is not a luxury.`]],
 ['trap', R`Reading the number of keys in a monitoring graph as “number of usable copies”. It includes dead ones. After a mass expiry the count falls slowly although every read already misses.`],
 ['ck', { k: 'choice', q: R`The background cleaner of your cache stops working because of a bug. The check at read time still works. What do users notice?`, o: [
   [R`They see expired values`, false, R`The check at read time prevents that.`],
   [R`Nothing at first; later the memory fills up and useful copies are pushed out`, true, R`Answers stay correct. The hit rate suffers once ghosts take the space.`],
   [R`Every read becomes a miss`, false, R`Valid copies are still found.`]],
   hint: R`Which of the two jobs is broken?`, sol: R`Correctness is safe, memory is not. This is why the two jobs are kept apart.` }],
 ['ck', { k: 'num', q: R`A cleaner uses a timer wheel with ticks of 5 s. A key has a TTL of 60 s. The read-time check is exact. For at most how many seconds after its deadline can the key still occupy memory, if the cleaner is on time?`, a: 5, l: 's', hint: R`The key waits for the end of its bucket.`, sol: R`The bucket that contains the deadline is emptied at the end of its tick, at most 5 s later. Readers never see it in that time.` }]
]},

{ id: 'l5', lv: 2, title: 'When the source changes: update the copy or delete it?', goal: 'Explain why deleting after the write is the safer default, and in which order.', b: [
 ['p', R`The fare changes from 240 to 260. The database is updated. What should happen to the copy? You could store 260 in the cache (update), or remove the copy (delete). Updating looks better: the next reader gets a hit. Let us see it fail.`],
 ['viz', 's05_delset', 'In “Both set”, look at the last arrow: what is in the database, and what is in the cache? Then compare “Both delete”.'],
 ['p', R`Two “set” commands that arrive in the wrong order leave the older value. Two “delete” commands can arrive in any order, twice, or late: the result is always “empty”, and empty is never wrong. An operation with this property is called <b>idempotent</b>: doing it again changes nothing.`],
 ['rule', 'The default', R`<b>Write the source first, then delete the copy.</b><br>• Delete, not set: old deletes do no harm.<br>• Source first: if you delete first, a reader can bring back the old value before your write is done, and it gets a fresh TTL.<br>• Keep a TTL as a safety net for the delete that never arrives.`],
 ['an', R`A wrong price on a shelf. You may walk over with a new label. But if two colleagues carry two different new labels, the last one to arrive wins, not the right one. If instead everybody just <b>removes</b> the label, the cashier looks the price up.`],
 ['ex', 'What does deleting cost?', R`A timetable is read 100 times per second. It takes 20 ms to load. It changes 6 times per hour. Compare deleting with updating.`, [
   R`Deleting: each change causes at least one miss, so 6 extra loads per hour, about 120 ms of database work.`,
   R`During the 20 ms of a reload about $100 \times 0.02 = 2$ more readers arrive and also miss. So perhaps 18 loads per hour.`,
   R`Updating: no misses, but the writer must compute exactly the same value as the reader would, in the same format.`,
   R`18 short loads per hour are nothing. ✓ Delete. It would be different for a key that is read 50,000 times per second: then one miss is a thousand misses, and Unit 4 has other tools.`]],
 ['p', R`When is updating right? When the value is expensive to rebuild and the cache can decide which of two values is newer, using a version number (lesson 7). Then late arrivals are refused, and order stops mattering.`],
 ['trap', R`Forgetting the <b>derived</b> copies. The fare is in <code>fare:harbour-airport</code>, but also inside the page “all fares from the harbour”, inside a search result and inside a mail template. Deleting one key leaves three wrong ones. Keep a written list of keys per record, or let the page hold only names and fetch the fares separately.`],
 ['ck', { k: 'choice', q: R`Two programs change the same record almost at once. After the source write, each <b>sets</b> the new value in the cache. What can remain, and for how long?`, o: [
   [R`The older value, until the TTL ends or the record changes again`, true, R`If the older set arrives last, nothing corrects it earlier.`],
   [R`A mixture of both values`, false, R`One set replaces the whole value. It is old, not mixed.`],
   [R`The older value, but only until the next read`, false, R`A read is a hit. It does not repair anything.`]],
   hint: R`Does the cache know which value is newer?`, sol: R`The cache keeps the last one to arrive. Without a version it cannot know that it is older.` }]
]},

{ id: 'l6', lv: 3, title: 'The stale-set race, step by step', goal: 'Reproduce the race that survives “write, then delete”, and estimate how often it happens.', b: [
 ['p', R`Source first, then delete. Everybody follows the rule. And still, once in a while, a customer sees the old fare for exactly five minutes. This is the most famous race in caching. Walk through it slowly.`],
 ['viz', 's05_race', 'At each step ask: did anyone do something wrong? Before step 7, say what the reader is holding.'],
 ['rule', 'What the race needs', R`<b>1.</b> A reader misses and reads the <b>old</b> value from the source.<br><b>2.</b> Before it stores the copy, a writer changes the source <b>and</b> deletes.<br><b>3.</b> The reader stores the old value after the delete.<br>The delete found nothing to delete. The old value now has a full, fresh TTL.`],
 ['p', R`The two commands of the reader, “read the source” and “store the copy”, are each correct and complete. The mistake lives in the gap between them. Making every single cache command atomic (all-or-nothing) does not help.`],
 ['ex', 'How often does it happen?', R`A key is refilled once every 300 s on average. Between reading the source and storing the copy a server needs 5 ms. There are 2 million record changes per day, on keys like this one.`, [
   R`Look at the moment of a change. The race needs a reader that is inside its 5 ms gap right now.`,
   R`The share of time that a reader is in the gap: $5\ \text{ms} / 300\ \text{s} = 1.7 \times 10^{-5}$.`,
   R`Times 2 million changes: about 33 wrong copies per day, each living up to 5 minutes.`,
   R`This is the <b>friendly</b> estimate. Changes and reads come together in reality: after a change, the delete itself causes a miss, and a second change a few milliseconds later meets a reader in the gap. ✓ Expect more, and expect it on your busiest records.`]],
 ['p', R`Notice how it looks in production: one record, one server’s log, no error message, and it is gone before anyone investigates. Teams call it “a glitch” for years. The lab reproduces it with two real threads: run <code>python3 lab.py race</code>.`],
 ['an', R`You read the price on the shelf, walk to the cash desk, and write it on the invoice. On the way the shop changed the price and told the cash desk “forget the old price”. The desk had nothing written yet. Then you arrive with the old number.`],
 ['trap', R`“We delete twice, the second time after 500 ms.” This <b>delayed double delete</b> removes most stale sets, because most readers are faster than 500 ms. It is a cheap improvement. It is not a guarantee: a pause of one second (garbage collection, a full queue) goes straight through it.`],
 ['ck', { k: 'choice', q: R`Which change makes the stale-set race <b>impossible</b>, rather than just rarer?`, o: [
   [R`A shorter TTL`, false, R`The wrong copy lives shorter. It still appears.`],
   [R`Deleting before and after the write`, false, R`The reader can still store after the second delete.`],
   [R`The cache refuses a store if the key was deleted after the reader’s miss`, true, R`Then the late store is recognised and dropped, no matter how late it is.`]],
   hint: R`Who has the information that the value is too old?`, sol: R`The only place that sees both the miss, the delete and the late store is the cache. It must compare them. The next lesson builds this.` }],
 ['ck', { k: 'num', q: R`A key is refilled every 100 s, the gap is 10 ms, and there are 500,000 changes per day on such keys. How many stale sets per day does the simple estimate give?`, a: 50, l: 'per day', hint: R`Share of time in the gap, times the number of changes.`, sol: R`$0.010/100 = 10^{-4}$. Times 500,000 gives 50.`, miss: [[5, R`Check the milliseconds: 10 ms is 0.010 s.`]] }]
]},

{ id: 'l7', lv: 4, title: 'Leases and versions: making the late store fail', goal: 'Design an atomic check in the cache that rejects old values, and find its weak points.', b: [
 ['p', R`The late reader does not know that its value is old. The cache could know, if we give it something to compare. There are two good ways.`],
 ['viz', 's05_lease', 'Same race, two cures. In both, find the exact step where the late store is refused, and what was compared.'],
 ['rule', 'Lease', R`On a miss the cache returns a unique <b>token</b> and remembers it for that key. A store must present the token. A <b>delete cancels the token</b>. A store with a cancelled or unknown token is refused.<br>Order of events is now visible to the cache: miss → delete → store is rejected, miss → store → delete is fine.`],
 ['p', R`Facebook described this in 2013 for its very large Memcached installation. The same token does a second job. The cache gives out a token for a key only once every ten seconds. Everyone else who misses in that time is told “somebody is already loading, wait a moment and ask again”. For a set of keys that suffered from sudden crowds, the paper reports that the peak of database queries fell from about 17,000 to about 1,300 per second.`],
 ['p', R`The second way uses the source’s own order. Every row carries a <b>version</b> that grows with each change (a counter in the row, or the position in the database’s log). The cache keeps the version next to the value and accepts a store only if it is not older.`],
 ['p', R`<pre class="code"><code>-- one atomic step inside the cache (for example a Redis script)
put(key, value, version, ttl):
    have = stored version of key, or 0
    if version &lt; have: return "too old"
    store value and version with ttl
    return "ok"</code></pre>`],
 ['ex', 'Where versions leak', R`The cache holds nothing for the fare. A reader read v7 (240). The writer writes v8 (260) and then only <b>deletes</b> the key. The reader now stores v7.`, [
   R`The cache compares v7 with what it has: nothing, so version 0.`,
   R`$7 \ge 0$, accepted. The race is back!`,
   R`Repair: a delete must leave a trace. Store “deleted at v8” without a value, for a short time. This small note is called a <b>tombstone</b>.`,
   R`Now v7 is compared with 8 and refused.`,
   R`How long must the tombstone live? Longer than any reader can be late. Give readers a time limit: a loader that took more than 5 s must not store at all, and the tombstone lives 10 s. ✓`]],
 ['p', R`Tools you can use today: Memcached has had <code>gets</code>/<code>cas</code> (compare and set) for a long time, and its newer meta commands can mark an item as stale and choose one client to refill it. Redis runs a small script as one atomic step, and since version 8.4 its <code>SET</code> accepts conditions such as <code>IFEQ</code> (only if the present value equals this one). Note the trap in plain compare-and-set: it compares with an <b>existing</b> value. For a key that is absent there is nothing to compare, and the race happens exactly when the key is absent. That is why a lease must also exist for a key without a value.`],
 ['trap', R`Checking and storing in two commands: <code>if get_version(key) &lt; v: set(key, …)</code>. Another client can act between the two. It is the same race in a smaller gap. The comparison and the store must be <b>one</b> step inside the cache.`],
 ['p', R`And know the limits. A lease protects the <b>copy</b>. The late reader itself still returns 240 to its own caller, which is allowed, because its read started before the change. If the cache node is restarted, all tokens are forgotten: late stores are then refused, which is the safe direction. If versions come from two different databases, or from clocks of different machines, “newer” loses its meaning.`],
 ['ck', { k: 'choice', q: R`A lease cache restarts and forgets all its tokens while a reader is loading. What should happen to the reader’s store?`, o: [
   [R`Accept it, because no delete was seen`, false, R`The cache cannot know that. The delete may have come just before the restart.`],
   [R`Refuse it, because the token is unknown`, true, R`Refusing costs one more load. Accepting could store an old value for a whole TTL.`],
   [R`Accept it with a TTL of 1 s`, false, R`Less harm, but still a wrong answer that nobody asked for.`]],
   hint: R`Which mistake is cheap, which is expensive?`, sol: R`Unknown means no. The cost of a wrong refusal is one extra miss.` }],
 ['ck', { k: 'choice', q: R`Versions are created with the clock of the app server that makes the change. Two servers’ clocks differ by 200 ms. What can go wrong?`, o: [
   [R`Nothing, 200 ms is far below the TTL`, false, R`The TTL does not matter here. The comparison picks the wrong winner.`],
   [R`Two changes 100 ms apart can get versions in the wrong order, and the older value wins until its TTL ends`, true, R`The server with the clock that runs ahead always looks newer.`],
   [R`The cache refuses all stores`, false, R`Some are refused wrongly, not all.`]],
   hint: R`What must be true about versions for the comparison to be right?`, sol: R`Versions must grow in the order in which the source applied the changes. Let the source create them, for example a counter column that is raised in the same statement.` }]
]},

{ id: 'l8', lv: 3, title: 'The crash between two writes', goal: 'Use the database’s change log to make sure that every committed change leads to a delete.', b: [
 ['p', R`“Write the database, then delete the copy” is two steps in two systems. No matter how carefully you program, the process can die between them. Then the delete never happens and nobody knows. The more servers you run and the more often you deploy, the more often this occurs.`],
 ['viz', 's05_cdc', 'In the first story, decide who could repair the damage. In the second, find the thing that makes the delete survive a crash.'],
 ['rule', 'Make the delete follow from the commit', R`Do not let the program <b>remember</b> to delete. Let the delete be <b>derived</b> from the committed change:<br>• <b>Change data capture (CDC)</b>: a separate process reads the database’s own change log and sends the deletes.<br>• <b>Outbox</b>: in the same transaction as the change, the program inserts a row “please delete fare:harbour-airport” into a table. A worker sends it and marks it as done.<br>Both repeat until it works. Repeating a delete is harmless.`],
 ['p', R`The log also catches changes that no application code made: an admin script, a second service, a data repair at night. And it knows the right order. Its price is delay (usually well under a second, and more when the log reader falls behind), one more system to run, and a mapping from <i>rows</i> to <i>keys</i> that must be kept up to date.`],
 ['ex', 'Combine both', R`A direct delete by the program arrives after 1 ms but fails in 1 of 100,000 cases. The log reader needs 400 ms but never gives up. There are 10 million changes per day. Use both.`, [
   R`Direct only: 100 missed deletes per day. Each stays wrong up to the TTL, say 10 minutes.`,
   R`Log only: 0 missed, but every change is visible 400 ms late.`,
   R`Both: 99.999% of the copies disappear after 1 ms, the other 100 after 400 ms.`,
   R`And stale sets? A reader that stores an old value during the first 400 ms is swept away by the second delete. ✓ The slow path also works as a delayed double delete.`]],
 ['p', R`There is one method that needs no delete at all. Put the version into the name: <code>fare-table:v812</code>, and keep one small pointer “current version = 812”. A change writes <code>v813</code> and then moves the pointer. Old names are never read again and leave by eviction. It is excellent for things that change as a whole, such as price lists, configurations and compiled files. The pointer itself is now the thing with the short TTL.`],
 ['viz', 's05_inval', 'Answer for three things you know: a profile picture, a price list, a stock count.'],
 ['trap', R`Monitoring the log reader only for “is it running?”. It can run and be 40 minutes behind after a large import. Watch the <b>lag</b>: the age of the oldest change that has not yet been delivered. The staleness promise of your cache is only as good as that number.`],
 ['ck', { k: 'choice', q: R`The log reader sends a delete, the cache confirms, and then the reader crashes before it notes “done up to 9014”. What happens after its restart?`, o: [
   [R`Change 9014 is lost`, false, R`It was delivered, only the note is missing.`],
   [R`Change 9014 is delivered a second time, which causes at most one extra miss`, true, R`Deliver first, note afterwards: this gives “at least once”, and deletes can be repeated.`],
   [R`The cache holds an old value until the TTL ends`, false, R`The delete already happened.`]],
   hint: R`In which order were delivery and note?`, sol: R`At-least-once delivery plus an operation that can be repeated is a safe pair. If it noted first and delivered afterwards, a crash could lose a delete.` }]
]},

{ id: 'l9', lv: 4, title: 'What no cache-aside can promise', goal: 'Show with one interleaving why a cached system is not linearizable, and buy back the weaker guarantee you need.', b: [
 ['p', R`Suppose you did everything: source first, delete, leases, change log. Is the system now as good as the database alone? No, and it is worth knowing exactly what is missing.`],
 ['p', R`A store is <b>linearizable</b> if it behaves as if there were only one copy: once a write has finished, or any reader has seen the new value, no later read returns the old one. Watch this break without any bug or crash.`],
 ['viz', 's05_linear', 'Ana reads twice, one after the other. Find the two steps between which time runs backwards for her.'],
 ['rule', 'Why no order of steps helps', R`The change happens in the database at one instant, and in the cache at another. Between the two instants both values can be read. Whatever comes first, database or cache, a reader that visits both places in the wrong moment sees new, then old.<br>To close the gap, writers must <b>stop all readers of the copy</b> until both have changed. That is a price in waiting, and in failures: if one holder of a copy does not answer, the writer cannot go on.`],
 ['p', R`Processors do pay this price. Each core has its own cache, and before a core writes, the hardware takes the line away from all other cores and waits for their confirmation. This is <b>cache coherence</b>. It works because the cores sit on one chip, answer in nanoseconds, and do not vanish. Across a network the same promise would mean that one slow server can block every write. So distributed caches send <b>invalidation messages</b> and do not wait: “soon”, not “before anyone looks”.`],
 ['p', R`There is a middle way with a clock: a holder may use its copy only until a promised time (a time lease), and a writer waits until all such promises have ended or were given back. With promises of 2 seconds, a write may wait up to 2 seconds, and in return nobody ever reads an old value, as long as clocks run at nearly the same speed. Databases and lock services use this for small, important data.`],
 ['p', R`Most pages need much less than linearizability. Name the guarantee you need and buy only that:`],
 ['p', R`<table class="t"><thead><tr><th>Guarantee</th><th>The user would say</th><th>How to get it with a cache</th></tr></thead><tbody>
<tr><td><b>Read your own writes</b></td><td>“I changed it, and I see my change.”</td><td>After a write, this user reads from the source for some seconds; or carries the version they wrote, and a copy with a smaller version counts as a miss</td></tr>
<tr><td><b>Monotonic reads</b></td><td>“It never goes back.”</td><td>Keep a user on the same copy, or remember the highest version they have seen</td></tr>
<tr><td><b>Bounded staleness</b></td><td>“Never older than 10 s.”</td><td>TTL, plus deletes, plus an alarm on the lag</td></tr>
<tr><td><b>Linearizable</b></td><td>“Always the truth.”</td><td>Read the source. This is the cheap answer.</td></tr></tbody></table>`],
 ['ex', 'Read your own writes with a version', R`Mira changes her display name. The row goes from version 40 to 41. Her next page is served by a server whose cache still holds version 40.`, [
   R`The answer to her write contains “version 41”. Her browser keeps it, for example in a cookie, for one minute.`,
   R`Her next request says: “I have seen 41 for my profile.”`,
   R`The server finds a copy with 40. Because $40 \lt 41$, it treats it as a miss, reads the source and stores 41.`,
   R`Other visitors may see 40 for a moment, which harms nobody. ✓ Exactly one person needed the stronger promise, and only that person paid.`]],
 ['trap', R`Answering “is it consistent?” with “eventually”. In an interview and in a design review, say which guarantee, for whom, and how you measure it. Meta reported in 2022 that it raised the consistency of one large cache from 99.9999% to 99.99999999%, and the first step was a service that <b>measures</b> how many copies are still wrong some minutes after a change.`],
 ['ck', { k: 'choice', q: R`A user edits a comment and reloads. The old text appears, and two seconds later the new one. Which guarantee is missing, and what is the smallest fix?`, o: [
   [R`Linearizability; stop caching comments`, false, R`That works, but it takes the cache away from all readers to help one writer.`],
   [R`Read your own writes; for a few seconds, this user’s reads of this comment skip or check the cache`, true, R`Only the author can know that the text is old.`],
   [R`Monotonic reads; keep the user on one server`, false, R`The user did not see new and then old. They saw old after their own write.`]],
   hint: R`Who can tell that something is wrong?`, sol: R`Only the author expects the new text. Give the author a stronger path and leave everybody else on the copy.` }]
]},

{ id: 'l10', lv: 4, title: 'Two regions: a delete that arrives before the truth', goal: 'Explain the cross-region race and the remote marker, and place it on the map of invalidation methods.', b: [
 ['p', R`The bus company grows and opens a second data centre in Asia. All writes go to the main database in Europe. Asia has a <b>replica</b>, a read-only copy of the database that follows with a delay of about a second, and its own cache.`],
 ['p', R`Now there are two second copies in a row: a cache that is filled from a replica that is itself behind. The delete can overtake the change.`],
 ['viz', 's05_region', 'In “Plain delete”, ask at step 4: does the replica know about 260? In “Remote marker”, find the step that costs 150 ms and say why it is worth it.'],
 ['rule', 'Invalidate from where you refill', R`A delete is only useful if the next fill finds the <b>new</b> value. So the delete must come <b>after</b> the change has reached the store from which this cache is filled.<br>• Best default: derive deletes from the <b>replica’s own</b> change log. Then the row is there before the delete.<br>• For the writer’s own next read: a <b>marker</b> says “for this key, ask the main region until the change has arrived here”.`],
 ['ex', 'How big is the problem without it?', R`The replica is 800 ms behind on average. A popular fare page in Asia is read 50 times per second and has a TTL of 10 minutes. A program in Asia writes a fare and deletes the local copy at once.`, [
   R`The next read arrives after about 20 ms. The replica still has 240 for another 780 ms.`,
   R`So almost surely 240 is stored again. This is not a rare race. It is the <b>normal</b> case.`,
   R`Wrong for up to 10 minutes, for everybody in Asia.`,
   R`With deletes from the replica’s log: the copy is removed when the replica has 260. Wrong for about 0.8 s. ✓`]],
 ['p', R`The remote marker was described in the same 2013 paper as the lease. It trades a slower read (a trip to the other continent, only for keys that were just written) for a smaller chance of old data. If the marker is lost, you fall back to the ordinary short delay. Nothing breaks.`],
 ['p', R`A related trick helps when you start an empty cache cluster and fill it from a warm one instead of from the database. A client may delete a key in the cold cluster, and a second client may copy the old value over from the warm cluster a moment later. The cure in the paper: after a delete, the cold cluster refuses new stores of that key for two seconds.`],
 ['trap', R`Testing invalidation on a laptop, where the replica lag is zero. Everything passes. Build the delay into the test: hold back the replica for two seconds on purpose, then run write, delete, read, wait, read. The last read must be new.`],
 ['ck', { k: 'choice', q: R`A cache is filled from a replica that is usually 1 s behind and sometimes 30 s. Which invalidation keeps the wrong time short even on a bad day?`, o: [
   [R`The writer deletes the key 2 s after its write`, false, R`On a bad day the replica is 30 s behind, and the old value comes back.`],
   [R`The deletes come from the change log of the replica`, true, R`They arrive when this replica has the change, however long that takes.`],
   [R`The writer deletes the key before the write`, false, R`Even earlier than before: the refill is certain to find the old value.`]],
   hint: R`When does the next fill find the new value?`, sol: R`Tie the delete to the arrival of the change at the place you refill from. Time guesses fail exactly when the system is under stress.` }],
 ['ck', { k: 'num', q: R`The replica lags 1.5 s. Deletes are taken from the replica’s log and need 0.3 s to reach the cache. Browsers may keep the page for 5 s. What is the longest time in seconds after a change that a user can see the old value (ignoring races)?`, a: 6.8, l: 's', hint: R`Follow the change through the chain, then add the last copy.`, sol: R`$1.5 + 0.3 + 5 = 6.8$ s. A browser can load the old page just before the delete and keep it for 5 s.` }]
]}
],
practice: [
 [1, R`Write the write path of cache-aside in two lines. Then give one reason for each: why the source comes first, and why the copy is deleted and not updated.`, R`Think of a reader that arrives between the two lines, and of two writers.`, R`<code>db.write(x)</code>, then <code>cache.delete(key)</code>. Source first: if you delete first, a reader can miss, read the old value and store it again before the write is done. Delete, not update: two updates can arrive in the wrong order and leave the older value, while deletes give the same result in every order.`],
 [2, R`A key is read once every 10 seconds on average. What hit rate do you get with TTLs of 10 s, 90 s and 990 s? Which would you choose if the value may be 2 minutes old?`, R`Compute reads per lifetime.`, R`$\lambda T$ is 1, 9 and 99, so the hit rates are 50%, 90% and 99%. With a limit of 2 minutes, 90 to 110 s is possible: about 90 to 92%. A better question is whether this key is worth caching: it causes 0.1 reads per second. A weak answer picks 990 s for the nicer number and ignores the limit.`],
 [2, R`Which pattern do you choose, and what do you say about its failure? (a) “Likes” on photos, 30,000 per second. (b) A user’s delivery address. (c) The exchange rate table, needed on every request, renewed once per hour. (d) The result of a payment.`, R`For each: may a confirmed write be lost? Is there one popular key?`, R`(a) Write-behind with a flush every second or so: up to a second of likes may be lost, which is acceptable if you say it. (b) Cache-aside with delete, plus read-your-own-writes for the owner. (c) Refresh-ahead in process memory: one key, always popular, and an old rate is better than none for a few minutes if the business agrees. (d) Do not cache the decision. Write to the database and read from there. The finished receipt can be cached for ever because it never changes.`],
 [3, R`<b>Find the bugs</b> (there are three). <pre class="code"><code>def rename(user_id, name):
    cache.delete("user:" + user_id)
    db.update_name(user_id, name)
    profile = db_replica.read_user(user_id)
    cache.set("user:" + user_id, profile)</code></pre>`, R`Look at the order, at the place it reads from, and at what is missing in the last line.`, R`(1) Delete before write: a reader can restore the old name in between. (2) It reads back from a <b>replica</b>, which may not have the change yet, and stores the old profile itself, with no second reader needed. (3) No TTL: a wrong value stays for ever. Repair: update the database, then delete, and let the next reader fill with a TTL. If the value must be set, take it from the main database together with its version and let the cache compare versions.`],
 [3, R`Your cache has 40 million keys with a TTL. You want to delete dead keys exactly on time and consider a heap ordered by deadline. A key is rewritten on average 5 times before it expires. What goes wrong with a simple heap and what are two solutions?`, R`Each rewrite creates a new deadline. What happens with the old entry in the heap?`, R`Each store pushes a new record, so the heap holds up to 5 records per key: 200 million instead of 40 million. And when an old record reaches the top, a careless cleaner deletes the <b>new</b> copy. Solutions: (1) keep in each record the deadline (or a generation number), compare it with the current entry before deleting, and drop records that do not match. This is simple but uses memory. (2) Keep in each cache entry its position in the heap and move it on a rewrite: exact, with $O(\log n)$ work and more bookkeeping. Or avoid the problem: ask whether “exactly on time” matters at all, since readers check the deadline anyway. Sampling or a timer wheel is enough.`],
 [3, R`An online shop deletes product copies through CDC. After a nightly import of 3 million changed products the log reader needs 25 minutes to catch up. During this time customers see old prices. Give three different improvements and their costs.`, R`Shorten the queue, jump the queue, or protect the decision.`, R`(1) Work faster: several log readers, split by product ID so that the order per product is kept. Cost: more load on the cache, more complex operation. (2) Do not send 3 million deletes: change the version in the key prefix for the price list after the import, so that all old copies are out of use at once. Cost: a cold cache, so warm the popular products first and move the pointer afterwards. (3) Separate lanes: normal price changes use a fast lane, imports a slow one. (4) In any case, compute the price again at checkout from the source, so an old display never becomes a wrong charge. A weak answer only says “add more machines”. A strong one also adds an alarm on the lag.`],
 [3, R`An interviewer asks: “Why not just put a lock around the cache fill and the write?” Answer in four sentences, with a number.`, R`Who waits for whom, and what if the holder dies?`, R`It would work inside one process if every reader fill and every writer took the same lock per key. Across servers it needs a distributed lock: about 1 ms more for each fill and each write, and a rule for the case that the holder dies. A slow reader would then block a writer: if a load takes 800 ms, a price change waits 800 ms. A lease gives the same safety for the copy without making anybody wait, because a conflict is detected at the end and only costs one extra load.`],
 [4, R`Prove that with leases the following cannot happen: the cache holds value $v_1$ although a delete for a later value $v_2$ was processed by the cache and no fill started after that delete. State the assumption about the writer’s order.`, R`Look at the moment the cache accepted $v_1$, and at the token used.`, R`Assume writers change the source <b>before</b> they send the delete. Let $D$ be the moment the cache processes the delete for $v_2$. The cache now holds $v_1$, so some store of $v_1$ was accepted at a time $S > D$ (a copy stored before $D$ was removed by the delete). The store carried a token that was valid at $S$. The delete cancelled all tokens at $D$, so this token was issued at a time $M > D$. But then this fill started after the delete, against the assumption that no fill did. Contradiction. ✓<br>And if a fill did start after $D$, it read the source after the miss at $M > D$, and the source had $v_2$ before the delete was sent, so it reads $v_2$ or something newer (if it reads the main source, not a lagging replica). This last remark is exactly the hole that the remote marker closes.`],
 [4, R`Design “read your own writes” for a mobile app with 50 million users, a cache per region and database replicas that lag up to 5 s. The user may switch from Wi-Fi to mobile data and land in another region. No sticky sessions.`, R`What can the phone carry? What does each layer compare?`, R`After each write the server returns the position of the change in the main database’s log (or the row’s version). The phone stores the highest one per type of data and sends it with every request for the next minute, for example <code>X-Seen: profile=881204</code>. The server reads the cache: if the copy’s version is at least 881204, use it. If not, read the local replica, but only if the replica has replayed the log up to that position (databases can tell). If it has not, wait up to 200 ms or read from the main region. Only users who just wrote pay the long trip: with one write per user per day and one minute of extra care, that is under 0.1% of reads. The phone carries the information, so the region does not matter. Points that a weak answer misses: the copy must store its version, the token must have an end, and two devices of the same user do not share it unless the account keeps it on the server.`]
]});
}
