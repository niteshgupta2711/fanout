{
COURSE.push({ id: 'c5', num: '5', title: 'The shared cache as a system', blurb: 'A cache is a server like any other: it blocks, it moves, it dies. How to use Redis well, and how to survive the day it is gone.', lessons: [

{ id: 'l1', lv: 2, title: 'More than get and set', goal: 'Choose the right structure in Redis, so that a change touches only what changed.', b: [
 ['p', R`A food delivery service keeps its menus, couriers and orders in a shared cache. The first version stores everything as text: read the text, change one thing, write the text back. For a menu that is fine. For the position of a courier, which changes every few seconds, it is a problem. Two programs read the same text, each changes another field, and the second write erases the first. This is a <b>lost update</b>.`],
 ['p', R`<b>Redis</b> is a server that keeps data structures in memory, and lets you change them <b>in place</b> with one command. You do not fetch, change and store. You send the change.`],
 ['p', R`<table class="t"><thead><tr><th>Structure</th><th>Think of</th><th>Good for</th><th>Typical commands</th></tr></thead><tbody>
<tr><td><b>string</b></td><td>a note</td><td>finished pages, counters, locks</td><td><code>GET SET INCR</code></td></tr>
<tr><td><b>hash</b></td><td>a form with fields</td><td>a record whose fields change separately</td><td><code>HSET HGET HINCRBY</code></td></tr>
<tr><td><b>list</b></td><td>a queue at a counter</td><td>the latest 100 events</td><td><code>LPUSH LTRIM</code></td></tr>
<tr><td><b>set</b></td><td>a guest list</td><td>“is this one in it?”</td><td><code>SADD SISMEMBER</code></td></tr>
<tr><td><b>sorted set</b></td><td>a ranking table</td><td>top 50, things due before a time</td><td><code>ZADD ZRANGE</code></td></tr>
<tr><td><b>stream</b></td><td>a logbook with readers</td><td>work that must be confirmed</td><td><code>XADD XREADGROUP XACK</code></td></tr>
<tr><td><b>HyperLogLog</b></td><td>a clever estimate</td><td>how many different visitors</td><td><code>PFADD PFCOUNT</code></td></tr></tbody></table>`],
 ['viz', 's05_types', 'Put each need into the simplest structure that fits. The question is always: which part changes, and how is it read?'],
 ['rule', 'Send the change, not the whole', R`Read as a whole and replaced as a whole: string. One field changes: hash. Order matters: sorted set. If a change depends on the current value, use one command that does both (<code>INCR</code>) or a short script on the server. Never read, compute and write in three steps.`],
 ['ex', 'A counter goes wrong', R`Two servers count the orders of a restaurant. The value is 41. Both do: read, add 1, write.`, [
   R`Server 1 reads 41. Server 2 reads 41.`,
   R`Server 1 writes 42. Server 2 writes 42.`,
   R`Two orders, one counted.`,
   R`With <code>INCR orders:r7</code> Redis reads, adds and writes in one step. The answers are 42 and 43. ✓ No lock was needed.`]],
 ['p', R`In a real program you often combine: the menu as a string, the courier as a hash, and a sorted set “open orders by promised time”. Remember that each copy in another structure is one more copy that must be kept right.`],
 ['trap', R`Using these structures makes Redis feel like a database, and slowly it becomes one: “the ranking is only in Redis”. That is allowed, but it is a decision. Then you need persistence, copies and backups for it (lesson 4), and it must not live next to a cache that evicts.`],
 ['ck', { k: 'choice', q: R`You show “the 20 couriers nearest to finishing their tour”, by a finish time that changes all the time. What fits best?`, o: [
   [R`A string with a sorted list as text`, false, R`Each change rewrites and sorts everything, and parallel changes overwrite each other.`],
   [R`A sorted set with the finish time as the score`, true, R`A change is one command, and the first 20 are read directly.`],
   [R`A list`, false, R`A list keeps the order of insertion, not the order of a value.`]],
   hint: R`Order by a value, and only the first few.`, sol: R`<code>ZADD tours 1764612300 c17</code> to change, <code>ZRANGE tours 0 19</code> to read.` }]
]},

{ id: 'l2', lv: 3, title: 'One command at a time', goal: 'Predict what a slow command does to everyone else, and avoid big keys.', b: [
 ['p', R`Why did <code>INCR</code> need no lock? Because Redis runs all commands on <b>one thread</b>, one after the other. (Newer versions can use more threads for reading and writing the network, but the commands themselves still run one by one.) Each command has the whole data for itself. A simple one takes a microsecond or less, so one thread is enough for a hundred thousand or more per second.`],
 ['p', R`The same design has a dangerous side. If one command takes 80 milliseconds, <b>nothing else</b> happens for 80 milliseconds. All clients wait, also those who never heard of your big list.`],
 ['viz', 's05_thread', 'Predict the peak of the queue for 60% normal load. Then try 90%. How long after the slow command do people still wait? Finally, choose the slices.'],
 ['ex', 'How long does it hurt?', R`The server can do 100 commands per ms. Normal load is 60 per ms. One command blocks it for 80 ms.`, [
   R`During the block $80 \times 60 = 4{,}800$ commands arrive and wait.`,
   R`Afterwards the server has $100 - 60 = 40$ commands per ms to spare for the waiting ones.`,
   R`$4{,}800 / 40 = 120$ ms until the queue is empty.`,
   R`So 80 ms of blocking hurt for 200 ms. ✓ At 90% load it would be $7{,}200/10 = 720$ ms more, 800 ms in total.`]],
 ['p', R`In general a block of $B$ at load $\rho$ (the used share) is felt for $B/(1-\rho)$. The busier the server, the longer the echo.`],
 ['p', R`<table class="t"><thead><tr><th>Dangerous</th><th>Why</th><th>Better</th></tr></thead><tbody>
<tr><td><code>KEYS menu:*</code></td><td>looks at every key in the server</td><td><code>SCAN</code>, in small steps</td></tr>
<tr><td><code>DEL</code> of a huge collection</td><td>frees millions of small pieces</td><td><code>UNLINK</code>: removes the name now, cleans up in the background</td></tr>
<tr><td><code>HGETALL</code>, <code>SMEMBERS</code>, <code>LRANGE 0 -1</code> on big ones</td><td>builds a huge answer</td><td>read parts: <code>HSCAN</code>, ranges, or a smaller key</td></tr>
<tr><td>a long Lua script</td><td>counts as one command</td><td>keep scripts to a few operations</td></tr></tbody></table>`],
 ['rule', 'Big keys', R`Keep one collection below some ten thousand members and one value below about 100 KB. Split larger ones: <code>orders:r7:2026-12-01</code> per day, or <code>followers:42:0</code> to <code>followers:42:15</code> by hash. A big key also cannot be split between machines, and it blocks the server when it is copied to another node.`],
 ['trap', R`A clean-up script with <code>KEYS</code> that worked on the test server with 500 keys. In production with 80 million keys it stops the service for a good part of a minute. Many teams disable <code>KEYS</code> in production completely.`],
 ['ck', { k: 'num', q: R`A server can do 200 commands per ms and has a load of 150 per ms. A command blocks it for 40 ms. How many ms after the <b>end</b> of the block is the queue empty?`, a: 120, l: 'ms', hint: R`Waiting commands, then the spare speed.`, sol: R`$40 \times 150 = 6{,}000$ waiting. Spare: 50 per ms. $6{,}000/50 = 120$ ms. In total people feel it for 160 ms, which is $40/(1-0.75)$ ✓.`, miss: [[160, R`That is counted from the start of the block.`], [30, R`During the clean-up new commands keep arriving. Only the spare capacity helps.`]] }],
 ['ck', { k: 'choice', q: R`Every day at 04:00 all calls to the cache time out for two seconds. Nothing else is unusual. What do you look for first?`, o: [
   [R`A scheduled job that uses one expensive command (KEYS, a big DEL, a big read)`, true, R`The slow log of Redis names it. All others wait behind it.`],
   [R`Too many keys with the same TTL`, false, R`This makes misses, not timeouts of the cache itself.`],
   [R`A too small connection pool`, false, R`This would show at the busiest hour, not at 04:00.`]],
   hint: R`What can stop everyone at once?`, sol: R`<code>SLOWLOG GET</code> lists the slowest commands with their time.` }]
]},

{ id: 'l3', lv: 3, title: 'Which machine holds my key?', goal: 'Compare modulo, fixed slots and a ring, and use slots without surprises.', b: [
 ['p', R`One machine has 64 GB of memory, and you need 300 GB. So the keys are divided over several machines. Every client must be able to compute where a key lives, without asking anyone. The first idea of everybody is: hash the key, divide by the number of machines, take the remainder.`],
 ['viz', 's05_slots', 'Add a sixth server under the first rule and look at the orange part. Then switch to slots.'],
 ['p', R`With the remainder rule, adding one machine to five moves 83% of the keys. Moved means missing: the new machine does not have them. The database suddenly sees an almost empty cache, because somebody added capacity.`],
 ['rule', 'Two steps instead of one', R`<b>key → slot</b> never changes: $\text{slot} = \text{hash}(\text{key}) \bmod 16{,}384$.<br><b>slot → machine</b> is a small table, and only this table changes.<br>A new machine as number $n+1$ takes over $1/(n+1)$ of the slots, so only this part of the keys moves.`],
 ['p', R`Redis Cluster works like this, with 16,384 slots. Memcached clients often use <b>consistent hashing</b> instead, a ring of hash values, which has the same effect without a table (Workbook 04 builds one).`],
 ['viz', 's05_moved', 'Who knows the table? Watch what happens when a client has an old one.'],
 ['h', 'What changes for your program'],
 ['p', R`<ul><li><b>Several keys in one command</b> work only if all are in the same slot. You can force this with braces: only the part in <code>{…}</code> is hashed, so <code>{r7}:menu</code> and <code>{r7}:hours</code> live together.</li>
<li><b>But not too much together.</b> <code>{menu}:1</code>, <code>{menu}:2</code>, … puts all menus into one slot, on one machine.</li>
<li><b>Reading 100 keys</b> becomes several requests, one per machine, sent in parallel. The library does it for you, but the slowest machine decides about the time.</li></ul>`],
 ['ex', 'Waiting for the slowest', R`A page needs 60 keys, spread over 30 machines. Each machine is slow (over 10 ms) in 1% of its answers.`, [
   R`Chance that one machine is fast: 0.99.`,
   R`All 30 fast: $0.99^{30} = 0.74$.`,
   R`So 26% of the pages wait for at least one slow machine.`,
   R`With 60 machines: $1 - 0.99^{60} = 45\%$. ✓ More machines made the page <b>slower</b>. Put things that are read together into one value or one slot.`]],
 ['p', R`There is one more surprise in this. If the machines are limited by the <b>number of requests</b> and not by memory, doubling them does not halve the requests per machine: each page still asks nearly every one of them. Then copies of the whole set help more than further splitting.`],
 ['trap', R`Changing the hash function or the format of the keys in a release. It does the same as the remainder rule: all keys “move” at once. Treat a change of the key format like a cold start (lesson 7).`],
 ['ck', { k: 'num', q: R`A cluster has 7 machines and gets an eighth. Slots are spread evenly before and after. What percentage of the keys moves?`, a: 12.5, l: '%', hint: R`Only the new machine receives keys.`, sol: R`$1/8 = 12.5\%$. With the remainder rule it would be $7/8 = 87.5\%$.`, miss: [[87.5, R`That is the rule “hash modulo number of machines”.`]] }],
 ['ck', { k: 'choice', q: R`Your client library gets the answer <code>MOVED 9189 10.0.0.7</code>. What does it mean?`, o: [
   [R`The key was evicted`, false, R`Then the answer would be empty: a miss.`],
   [R`Your table is old. This slot lives on another machine now; update the table and ask there.`, true, R`The cluster never answers with a wrong value, it redirects you.`],
   [R`The machine is overloaded`, false, R`This would be a timeout.`]],
   hint: R`What does the number 9189 stand for?`, sol: R`Slot 9189 has a new owner. A good client reloads its table and goes on.` }]
]},

{ id: 'l4', lv: 3, title: 'What survives a crash?', goal: 'Choose between no persistence, snapshots and a log, and know what a replica does not promise.', b: [
 ['p', R`Memory is empty after a restart. Is that bad? For a pure cache not in principle, since the source has everything. But an empty cache means a hard morning for the database. And for data that lives only in Redis, it would be a real loss. So Redis can write to disk, in two ways.`],
 ['p', R`A <b>snapshot</b> (RDB) is a photo of all data, made every few minutes. A <b>log</b> (AOF, append-only file) writes down every change. After a restart, the photo is loaded, or the changes are replayed.`],
 ['viz', 's05_persist', 'Move the crash. For each of the four ways: what is lost, and what does each write cost?'],
 ['p', R`<table class="t"><thead><tr><th></th><th>Lost in a crash</th><th>Price</th><th>Fits</th></tr></thead><tbody>
<tr><td>nothing on disk</td><td>everything</td><td>none</td><td>pure cache with a warm-up plan</td></tr>
<tr><td>snapshot</td><td>minutes</td><td>a copy of the process while it writes; more memory at that time</td><td>warm restart of a cache</td></tr>
<tr><td>log, flushed each second</td><td>about a second</td><td>steady disk writes</td><td>data you would miss</td></tr>
<tr><td>log, flushed for every write</td><td>nothing confirmed, if the disk survives</td><td>every write waits for the disk</td><td>rarely; think about a database</td></tr></tbody></table>`],
 ['h', 'Copies on other machines'],
 ['p', R`A <b>replica</b> is a second server that repeats all changes. If the first one dies, the replica takes over (<b>failover</b>), and the cache is warm at once. That is the main reason to have replicas for a cache. But the copying is <b>asynchronous</b>: the first server answers “OK” to the client, and sends the change to the replica a moment later.`],
 ['ex', 'A confirmed write disappears', R`A lock and a delete, both confirmed.`, [
   R`10:00:00.000: the primary confirms “lock for order 88 belongs to worker 1”.`,
   R`10:00:00.001: the primary dies. The change was not sent yet.`,
   R`10:00:05: the replica becomes the new primary. It has no lock. Worker 2 gets the lock for order 88.`,
   R`Two workers have the same lock. For a load lock: double work, harmless. For “charge the credit card”: a disaster.`,
   R`The same can happen to a <b>delete</b>: the old copy is back after the failover. ✓ This is one more reason why every key needs a TTL.`]],
 ['rule', 'For a designer', R`Write down for each kind of data: is Redis a copy, or the only place? Copy: snapshots or replicas, for a warm start. Only place: log with flush each second <b>and</b> replicas <b>and</b> backups, and accept that about a second can be lost. If you cannot accept it, use a database whose commit waits for several copies.`],
 ['trap', R`Leaving too little free memory. For a snapshot Redis makes a copy of its process (a <b>fork</b>). Memory pages are shared until they are changed. If many keys change while the snapshot is written, memory can grow a lot, in the worst case to double. A server at 95% memory is then killed by the operating system, in the middle of its own backup.`],
 ['ck', { k: 'choice', q: R`A shop keeps the baskets of all visitors only in Redis, with a snapshot every 15 minutes and one replica. The primary fails, the replica takes over in 5 seconds. What is lost?`, o: [
   [R`Up to 15 minutes of baskets`, false, R`This would be true if both machines died, or if a restart read the snapshot.`],
   [R`Usually a fraction of a second: the changes that had not been sent to the replica`, true, R`The replica was nearly up to date. The snapshot is for the case in which both are gone.`],
   [R`Nothing`, false, R`Copying is asynchronous, so the last changes may be missing.`]],
   hint: R`Who takes over, and how fresh is it?`, sol: R`Replica: small loss, for one dead machine. Snapshot: larger loss, for the worse accidents, such as a deleted data set.` }],
 ['ck', { k: 'num', q: R`Snapshots start every 300 s. The server handles 3,000 writes per second. How many writes can be lost at most if it dies just before the next snapshot starts?`, a: 900000, l: 'writes', hint: R`300 s of writes.`, sol: R`$300 \times 3{,}000 = 900{,}000$. In fact slightly more, because the snapshot itself takes time to finish.` }]
]},

{ id: 'l5', lv: 2, title: 'Patience, pools and round trips', goal: 'Set time limits, connections and batches so that a sick cache cannot take the app down.', b: [
 ['p', R`A cache normally answers in under a millisecond. So nobody thinks about what happens when it does not. The default time limit of many client libraries is one or more <b>seconds</b>, sometimes there is none at all. One day the cache hangs. Every request of every user now waits for seconds, all threads of the app are busy with waiting, and the site is down, although the database is healthy.`],
 ['rule', 'A cache is not worth much waiting', R`<b>Time limit</b> a few times above the normal slow case. If 99.9% of the answers come within 5 ms, set 20 to 50 ms, not 2 s.<br><b>At most one retry</b>, and only if there is time left.<br><b>Total budget</b>: the time for all cache calls of a request has its own limit.<br>Count a timeout as “unavailable”, <b>not</b> as a miss.`],
 ['viz', 's05_conns', 'Start with the given numbers: where is the hidden problem? Then set the timeout to 500 ms with 4 tries and read the last line of the table.'],
 ['h', 'Connections'],
 ['p', R`Opening a connection costs at least one round trip, more with encryption. So a program keeps some open and lends them out: a <b>connection pool</b>. Too few, and requests wait for a free connection, which looks like a slow cache. Too many, and the server has to manage ten thousands of them. The total is easy to compute and surprisingly often forgotten.`],
 ['ex', 'Growing into the limit', R`200 app servers, 8 processes each, 10 connections per process.`, [
   R`$200 \times 8 \times 10 = 16{,}000$ connections to every shard.`,
   R`Redis accepts 10,000 clients by default.`,
   R`With 120 servers it was 9,600: everything fine.`,
   R`So the limit was hit on the day of the big campaign, when servers were added. ✓ How many connections are needed? By Little’s law: $20{,}000$ commands/s at 1 ms each keep $20{,}000 \times 0.001 = 20$ connections busy, for the <b>whole</b> fleet.`]],
 ['h', 'Fewer trips'],
 ['p', R`A page needs 40 keys. One after the other, at 0.5 ms per round trip, this is 20 ms. In one command (<code>MGET</code>) or in one <b>pipeline</b> (send all commands without waiting, then read all answers), it is about 0.6 ms. The server does the same work. You save the waiting for the network.`],
 ['trap', R`Loading 40 keys in a loop, hidden in a helper function <code>get_dish(id)</code>. With a hit rate of 99% nobody looks at it. The page still spends 20 ms only on travelling. It is the N+1 problem from Workbook 03, now with a cache.`],
 ['ck', { k: 'num', q: R`A page makes 25 lookups one after the other. Normal time per lookup 0.4 ms. The cache hangs, the time limit is 100 ms, and the library tries each lookup twice. How many ms does the page wait at most for the cache?`, a: 5000, l: 'ms', hint: R`Lookups × tries × limit.`, sol: R`$25 \times 2 \times 100 = 5{,}000$ ms. One batch instead of 25 lookups would wait 200 ms.`, miss: [[2500, R`Each lookup is tried twice.`], [10, R`This is the normal case.`]] }],
 ['ck', { k: 'choice', q: R`Why should a timeout be counted separately from a miss?`, o: [
   [R`Because a timeout is faster`, false, R`It is much slower than both hit and miss.`],
   [R`A miss means “load and store”. A timeout means “the cache may be sick”: many of them should stop the calls, and the database must be protected.`, true, R`The right reactions are different, and so is the alarm.`],
   [R`It is only important for the bill`, false, R`It is important for survival.`]],
   hint: R`What do you do after each of them?`, sol: R`Mixing them hides the illness: the dashboard shows a “bad hit rate”, and people look for a wrong key design.` }]
]},

{ id: 'l6', lv: 3, title: 'The day the cache is gone', goal: 'Compute the load that falls through, and design an answer that keeps most users served.', b: [
 ['p', R`The most common design sentence about cache failure is: “if the cache is down, we read from the database”. It sounds safe. Do the arithmetic.`],
 ['rule', 'The falling load', R`With hit rate $h$ the database sees $1-h$ of the reads. Without the cache it sees all of them. The factor is $$\frac{1}{1-h}.$$ 90% → 10 times. 96% → 25 times. 99% → 100 times. <b>The better your cache, the harder the fall.</b>`],
 ['viz', 's05_fallback', 'Play all three scenes. In each one: how many of the 50,000 requests per second get a menu?'],
 ['p', R`The first scene ends with nobody served, because an overloaded database does not do 12% of the work. It does much less: queries wait, reach their time limits, are thrown away and are tried again. So the first duty is to keep the database in the range where it works.`],
 ['ex', 'A plan in five parts', R`Write these before you go live:`, [
   R`<b>Notice quickly.</b> A <b>circuit breaker</b> counts errors. If more than half of 20 calls fail, stop calling the cache for some seconds, then try with one call.`,
   R`<b>Limit the source.</b> A counter of slots: at most 4,000 menu reads per second, or at most 40 at the same time. No slot, no query.`,
   R`<b>Merge.</b> Equal loads share one slot (single flight).`,
   R`<b>Have something old.</b> Popular menus in the memory of each server, or the CDN with stale-if-error.`,
   R`<b>Refuse early and politely.</b> Without slot and without old copy: a short clear message at once, no waiting for 30 seconds.`,
   R`✓ Then test it. Switch the cache off at a quiet hour, on purpose.`]],
 ['p', R`Who gets the slots, if there are not enough? Decide it beforehand: orders before menus, menus before recommendations. This is called <b>load shedding</b> with priorities, and Workbook 14 treats it in full.`],
 ['an', R`A theatre with two exits, a wide one and a small emergency door. If the wide one is blocked, a crowd that pushes into the small door at once gets nobody out. A guard who lets them pass one by one gets many out. The guard must be hired before the fire.`],
 ['trap', R`An app that does not even <b>start</b> without the cache, because it opens the connection during start-up and exits on error. Then a short cache failure plus an automatic restart takes all app servers down. The cache must be optional for the program too.`],
 ['ck', { k: 'num', q: R`80,000 reads per second, hit rate 97.5%. The cache disappears. By what factor does the read load of the database grow?`, a: 40, l: 'times', hint: R`$1/(1-h)$`, sol: R`$1/0.025 = 40$: from 2,000 to 80,000 per second.` }],
 ['ck', { k: 'choice', q: R`During a cache failure, a team limits database reads to what it can do. 85% of the users get an error message. A manager says: “Remove the limit, more users must get through!” What is the right answer?`, o: [
   [R`He is right, the limit causes the errors`, false, R`The limit causes visible errors and prevents a total failure.`],
   [R`Without the limit the database is overloaded and serves even fewer. More users are helped with old copies, merged loads, or more capacity.`, true, R`Useful work falls when overload rises. You have seen this in the first scene.`],
   [R`He is right, if queries get more time`, false, R`Longer waiting increases the number of open queries and makes it worse.`]],
   hint: R`What happens to useful work beyond the limit?`, sol: R`Protect the 15%, and enlarge them with the other tools.` }]
]},

{ id: 'l7', lv: 3, title: 'Starting with empty shelves', goal: 'Plan a warm-up, and never empty all caches at the same time.', b: [
 ['p', R`The cache is back, but empty. Or it was never away: you started a new cluster, a new region, or released a new key format. Technically everything works. In fact the hit rate is zero, and the source must fill two million keys again. This is a <b>cold start</b>.`],
 ['viz', 's05_warm', 'Run it with an empty start and a budget of 5,000. When is the hit rate at 80%? Then choose “top 50,000 keys loaded first” and press Start again.'],
 ['p', R`Because popularity is uneven, the first part of the way is fast: a few thousand popular keys bring half of the hits within seconds. The long tail takes minutes. The number of refused requests in the first minute is what you want to avoid.`],
 ['h', 'Five ways to warm up'],
 ['p', R`<table class="t"><thead><tr><th>Way</th><th>How</th><th>Watch out for</th></tr></thead><tbody>
<tr><td>Load the top keys</td><td>take yesterday’s most requested keys from the log, load them at a fixed speed, then open the door</td><td>the speed: 50,000 keys at 5,000 per second are 10 seconds</td></tr>
<tr><td>Snapshot or replica</td><td>the new node starts with the data of the old one</td><td>values may be old: missed deletes. Let the TTLs run or shorten them.</td></tr>
<tr><td>Read from the old cluster first</td><td>miss in the new cache → ask the old one → only then the database</td><td>deletes must reach both during that time</td></tr>
<tr><td>Copy the traffic</td><td>send a copy of the real reads to the new cluster, ignore its answers</td><td>twice the reads for a while</td></tr>
<tr><td>Traffic in steps</td><td>1%, 5%, 20%, 50%, 100%, each step when the hit rate is good enough</td><td>patience, and the next lesson</td></tr></tbody></table>`],
 ['ex', 'The race in “read from the old cluster first”', R`A new cluster N fills itself from the old one O. A menu changes.`, [
   R`A client in N writes the new menu into the database and deletes the key in N. The delete for O is on its way.`,
   R`Another client in N misses, asks O, and O still has the <b>old</b> menu.`,
   R`It stores the old menu in N. The delete in N is already over. The old copy stays for the whole TTL.`,
   R`Facebook’s published cure: after a delete, the new cluster refuses to store this key for two seconds. That is enough for the delete to arrive in O. ✓ In the rare case that it is not, they accept the risk until the warm-up ends.`]],
 ['rule', 'Never everything at once', R`Every action that empties caches is done in parts: node by node, 1% of the keys, one region after the other, with a pause until the hit rate is back. This is true for restarts, new versions of the key format, configuration changes and “clear cache” buttons.`],
 ['trap', R`The version number in the key is a wonderful tool (<code>menu:v5:…</code>) and a loaded gun: raising it to v6 empties the whole cache in one deploy. Raise it for a part of the servers, or let the new code read v5 as well for one day and convert it.`],
 ['ck', { k: 'num', q: R`You want to preload the 120,000 most popular keys. The database allows 4,000 extra reads per second, and you read 10 keys in one query that counts as one read. How many seconds does it take?`, a: 3, l: 'seconds', hint: R`Keys per second first.`, sol: R`$4{,}000 \times 10 = 40{,}000$ keys per second, so 3 s. Batches make the difference: one by one it would be 30 s.`, miss: [[30, R`Each query brings 10 keys.`]] }],
 ['ck', { k: 'choice', q: R`Twelve cache nodes need a security update that requires a restart. The hit rate is 96%, and the database can take four times its normal reads. How many nodes may be empty at the same time?`, o: [
   [R`All twelve, at night`, false, R`At night the traffic is lower, but the factor would be 25.`],
   [R`One at a time, waiting until its keys are back`, true, R`One node of 12 adds about $96\%/12 = 8$ points of misses: from 4% to 12%, three times the normal load. Two at once would be 20%, five times.`],
   [R`Three at a time`, false, R`$4\% + 24\% = 28\%$, seven times the normal load. Too much.`]],
   hint: R`Extra misses = share of nodes × hit rate.`, sol: R`One node: factor 3, inside the limit of 4. With replicas that take over, the question would not arise.` }]
]},

{ id: 'l8', lv: 4, title: 'The cause is gone, the failure stays', goal: 'Recognise a metastable failure, compute its tipping point, and know the ways out.', b: [
 ['p', R`Here is the most frightening property of a system with a cache. Something small happens, for example the cache is emptied by mistake. You repair it after one minute. And the system stays down. For hours. With exactly the same traffic that it handled without effort yesterday.`],
 ['viz', 's05_meta', 'Run it until it is healthy. Press “Empty the cache” once. Wait. Then try to bring it back using only the buttons. After that, start again with “not again” and with the limit.'],
 ['p', R`A system with two stable states at the <b>same</b> load, one healthy and one broken, is called <b>metastable</b>. A small push (the <b>trigger</b>) moves it from one to the other. Something keeps it there (the <b>sustaining effect</b>). Removing the trigger does not help.`],
 ['ex', 'The loop, with numbers', R`10,000 reads per second, 30,000 keys, TTL 60 s. The database can finish 1,500 reads per second. Failed reads are tried 3 more times, so 4 times in total.`, [
   R`<b>Healthy.</b> Copies die at $30{,}000/60 = 500$ per second, a little less since not all are filled: 476 loads per second. The hit rate is 95%, and the database is at a third of its limit.`,
   R`<b>After the push.</b> All 10,000 reads miss and are tried 4 times: 40,000 queries per second for 1,500 places.`,
   R`The database takes queries as they come. Only $1{,}500/40{,}000$ of them are finished in time, and the others waste its work. Useful results: $1{,}500 \times 1{,}500/40{,}000 = 56$ per second.`,
   R`56 new copies per second, but at a hit rate of 13% about 65 copies per second <b>expire</b>. The cache cannot fill. (At 13% the load is a little lower, 34,800 queries, and 65 useful results. Both numbers meet, and there it stays.)`,
   R`<b>Tipping point.</b> The database is overloaded as soon as more than 1,500 reads miss: at a hit rate below 85%. From 95% to 85% is a small step. ✓ Healthy at 95%, tips at 85%, stuck at 13%.`]],
 ['rule', 'When does a stuck state exist?', R`In this model (useful work falls as $C^2/\text{offered}$): with $D$ reads/s, $K$ keys, lifetime $T$, $r$ tries and database limit $C$, the system can get stuck if $$\frac{C^2\,T}{r\,D\,K} \lt \frac14.$$ Here: $\frac{1500^2 \times 60}{4 \times 10^4 \times 3\cdot 10^4} = 0.11$. Without retries ($r=1$) it is 0.45, and no stuck state exists. You can work on every letter: more capacity, longer life, fewer tries, less traffic, fewer keys.`],
 ['h', 'Ways out'],
 ['p', R`<ul><li><b>Refuse before the work starts.</b> With a limit at the door the database finishes 1,500 useful reads per second at any load. The cache fills in half a minute. This is the only cure that works without a human.</li>
<li><b>No retries under overload.</b> A retry budget: at most 10% of all calls may be retries.</li>
<li><b>Take traffic away, then return in steps.</b> Try it in the figure: at 20% traffic the hit rate climbs only to 80%, because rarely requested copies expire. That is below the tipping point of 85%. If you let everyone back in now, it falls again. At 50% it climbs to 91%. Then you may open completely.</li>
<li><b>Stop the dying.</b> Extend lifetimes during a crisis: serve old copies, do not expire.</li></ul>`],
 ['p', R`This is not theory. In September 2010 Facebook was down for about two and a half hours. A wrong value was stored in a configuration system. Every client that saw a wrong value tried to repair it: it deleted the copy and asked the database. As the database got slow, clients took the errors for more wrong values, and deleted more copies. The original mistake was corrected quickly, but the loop fed itself. They had to stop all traffic to that database, in effect switch the site off, and let people back in slowly. A study from 2022 collected 22 such failures from 11 organisations, and found that at least 4 of 15 large outages of one big cloud in ten years were of this kind. Retries were the most common sustaining effect.`],
 ['trap', R`Testing only the trigger: “we emptied the cache on the test system, and it came back in 20 seconds”. With the traffic of a test system there is only one stable state. The second appears near the real load. So test at full load, or compute the tipping point from your own numbers.`],
 ['ck', { k: 'num', q: R`40,000 reads per second. The database can finish 6,000 per second. Below which hit rate, in percent, is it overloaded (no retries)?`, a: 85, l: '%', hint: R`Misses must stay at or below 6,000.`, sol: R`$1 - 6{,}000/40{,}000 = 85\%$. If your normal hit rate is 88%, you live three points away from the edge.`, miss: [[15, R`That is the miss rate.`]] }],
 ['ck', { k: 'choice', q: R`The system is stuck. The configuration error that started it was corrected ten minutes ago. What do you do?`, o: [
   [R`Wait, the cause is gone`, false, R`The loop does not need the cause any more.`],
   [R`Restart the database`, false, R`It returns with empty buffers and meets the same flood. Often it gets worse.`],
   [R`Cut the load that reaches the database strongly (limit, no retries, fewer users), wait for the hit rate to pass the tipping point, then open in steps`, true, R`You must break the loop, not the trigger.`]],
   hint: R`What keeps the system down now?`, sol: R`The sustaining effect is the flood of misses and retries. Everything that lowers it below the capacity lets the cache fill again.` }]
]},

{ id: 'l9', lv: 4, title: 'Do the same work on every day', goal: 'Remove the hidden second mode of a cache: constant work, spare nodes, and drills.', b: [
 ['p', R`A normal cache makes a system with two modes: “warm” and “cold”. For 364 days you see only the first one. The second has never been tested, its load is 20 to 100 times higher, and it comes on a day when something else is broken as well. Engineers who run very large systems try to remove this second mode.`],
 ['h', 'Constant work'],
 ['p', R`Amazon’s DynamoDB finds the right storage machine for a key with a table that is cached in every request router. The hit rate was about 99.75%. Very good? It means that a cold start multiplies the load on the table by up to 400. New routers with empty caches could bring the whole service down. In 2022 the team described their change: routers now ask the central service <b>also on every hit</b>, in the background, to refresh the entry. So the central service always sees the full load, on good and bad days.`],
 ['viz', 's05_constant', 'Slide the hit rate from 98 to 0. Which of the two designs would have warned you on a normal day that the capacity is too small?'],
 ['rule', 'Boring on purpose', R`If the load on a component does not depend on the hit rate, then no hit rate can surprise it. The price is paying for full capacity all the time. Do it for small, central things on which everything depends (routing tables, permissions, configuration), not for photo pages.`],
 ['ex', 'What does it cost?', R`A permission service: 200,000 checks per second in the apps, cached with 99.5%.`, [
   R`Normal design: 1,000 requests per second at the service. It is built for 5,000. Cold: 200,000. Dead.`,
   R`Constant work, asked in batches: each of 500 app servers sends its 400 checks per second as 4 batches of 100. That is 2,000 batches per second.`,
   R`Each batch is answered from memory in 0.2 ms: 400 ms of processor time per second, less than one core.`,
   R`✓ The full load became affordable, because the work was made cheap, small and even. Often this is the real finding: with batches you may not need the cache for load at all, only for speed.`]],
 ['h', 'Spare nodes for the dead ones'],
 ['p', R`When one cache node dies, its keys miss until a replacement is there. A simple protection from the Memcache paper: keep a small pool of idle cache nodes, about 1% of the fleet, called the <b>gutter</b>. If a node does not answer, the client uses the gutter instead, with a very short lifetime (some seconds). The crowd fills the gutter within moments, and the database hardly notices. Why not spread the keys over the other normal nodes? Because one of them would get the hot key that perhaps killed the first one, and die as well.`],
 ['h', 'Drills'],
 ['p', R`<ul><li>Send 1% of the reads past the cache, always. The source path is then tested every second, and you know its real cost.</li>
<li>Once a month, switch off one node; once a quarter, a whole cluster, at first at a quiet hour.</li>
<li>Write down the number: “without the cache we can serve X% of the traffic”. If X has fallen since last quarter, somebody has quietly built on the cache.</li></ul>`],
 ['trap', R`Growing into dependence. On day one the database could carry everything, and the cache made it nicer. After two years of growth the database carries 4% of the reads, and nobody decided that. From this point on the cache is a <b>critical system</b>. It needs copies, on-call people and capacity plans like a database.`],
 ['ck', { k: 'num', q: R`A metadata cache has a hit rate of 99.6%. By what factor can the load behind it grow in the worst case?`, a: 250, l: 'times', hint: R`$1/(1-h)$`, sol: R`$1/0.004 = 250$.` }],
 ['ck', { k: 'choice', q: R`For which of these is constant work the best choice?`, o: [
   [R`Restaurant photos, 3 MB each, 98% hits`, false, R`Full load on the photo store, all the time, would be very expensive. Old copies and limits are enough.`],
   [R`The table that says which database holds which restaurant, 40 MB in total, needed by every request`, true, R`Small, central, and everything stops without it. Push the full table every 10 seconds to every server, changed or not.`],
   [R`Monthly reports of restaurant owners`, false, R`Rare and not critical.`]],
   hint: R`Small, central, critical.`, sol: R`Sending the whole table on a fixed rhythm is the purest form: the work is the same with zero changes and with a thousand.` }]
]}
],
practice: [
 [1, R`Choose a Redis structure for each: (a) the last 20 restaurants a person looked at, without duplicates, newest first; (b) whether a voucher code was used already; (c) a settings record with 12 fields, of which one is changed at a time.`, R`Order by time, membership, fields.`, R`(a) Sorted set with the time as score: a second visit only changes the score, so there are no duplicates; trim to 20 after each add. A list would need a search for duplicates. (b) A set (or one key per code) for speed, <b>but</b> the binding decision belongs in the database with a unique constraint, because a lost or evicted entry would allow a second use. (c) A hash. The strong part of the answer is the warning in (b).`],
 [2, R`A Redis node serves 90,000 commands per second and can do 120,000. A developer runs a script that needs 150 ms. How long do users feel it, and what do they see if their time limit is 50 ms?`, R`$B/(1-\rho)$.`, R`Load $\rho = 0.75$. Effect: $150/0.25 = 600$ ms. Commands that wait more than 50 ms run into the limit: nearly everything that arrives in the first 100 ms of the block, and later those behind a long queue. At 90,000/s, roughly 0.5 s × 90,000 = 45,000 calls time out. They all go to the database, unless there is a budget. If clients also retry, the queue in Redis gets longer than computed. So a 150 ms script can start a database problem.`],
 [2, R`An app server opens 20 connections per process to each of 12 shards; 16 processes per server, 150 servers. Compute connections per shard and per server, judge them, and propose something better.`, R`Per shard: servers × processes × pool.`, R`Per shard: $150 \times 16 \times 20 = 48{,}000$, far above the default limit of 10,000. Per server: $16 \times 20 \times 12 = 3{,}840$. Needed: if the whole fleet sends 600,000 commands/s at 0.5 ms, only 300 connections are busy at a time over all shards. Better: 1 to 2 connections per process and shard with pipelining (many requests share one connection), or a small local proxy per server that keeps a few connections to each shard. This also makes deploys calmer: fewer connections are opened at once.`],
 [2, R`Your cache cluster has 9 nodes without replicas, hit rate 94%, 60,000 reads per second. The database normally gets 3,600 and can take 12,000. Can you lose one node? Two? Give numbers.`, R`Extra misses are the node’s share of the hits.`, R`One node holds 1/9 of the keys: $60{,}000 \times 0.94 / 9 = 6{,}267$ extra. Total 9,867, below 12,000: yes, until the keys are back. Two: $3{,}600 + 12{,}533 = 16{,}133$: no. Assumption: keys are evenly popular over the nodes. If the lost node had a hot key, single flight decides whether it hurts. A good answer adds the conclusion: with 9 nodes you survive one loss and must not do maintenance on another one at the same time; more and smaller nodes, or replicas, give more freedom.`],
 [3, R`After a failover of a Redis primary, some users see menu prices that were changed (and deleted from the cache) ten seconds before the failover. Explain. Does a longer replication queue make it more or less likely? What limits the damage?`, R`Which command got lost?`, R`The delete was confirmed by the old primary, but had not reached the replica. The replica still had the old price, became primary, and serves it. The longer the delay of the replica (large writes, slow network), the more likely and the older. Limits: the TTL; deletes that come a second time from the change log (CDC), which writes to the new primary; versions in the value, so that readers who know the newer version can reject it. <code>WAIT</code> for the replica makes it rarer, not impossible, and slows every delete.`],
 [3, R`<b>What breaks?</b> A deploy changes the class of the stored objects. The new code writes a new format under the same key names. The deploy is rolling: for 20 minutes old and new servers run together. Find the failures and design the change.`, R`Who reads whose copies?`, R`Old servers read copies in the new format and fail, or worse, read wrong fields silently. If a parse error is treated as a miss, the old server reloads and writes the <b>old</b> format, the new server rewrites it again: ping-pong, hit rate near zero for popular keys, database load like a cold start. Design: a version in the key (<code>menu:v6:</code>), so both kinds live side by side. But then v6 starts cold and memory holds both. So: deploy in steps (5%, 25%, …), new code on a miss in v6 reads v5 and converts it, deletes go to both names during the change. After one TTL remove the v5 code. Alternatively only add fields and let old code ignore unknown ones, with no new name at all.`],
 [3, R`A page needs 80 keys. Compare (a) 80 single keys on 40 shards, (b) the same with a second full copy of the cluster, (c) one combined value per page. Think of latency, load per shard, hit rate and invalidation.`, R`How many requests per page view, and how many page views per request?`, R`(a) About $40(1-(1-1/40)^{80}) \approx 35$ shards are asked per page; the slowest decides; each shard sees nearly every page view. Good: each key is shared by many pages, and one change deletes one key. (b) Same latency per page; each shard sees half the page views: helps when the request count is the limit. Double memory, deletes go twice. (c) One request, one shard, fast. But one changed dish invalidates every page that contains it: you need to know which ones (tags, or a version number), and the same dish is stored many times. Choose (c) when parts change rarely and are read together; (a) with fewer, larger groups (for example 5 values of 16 parts) is often the best middle way.`],
 [4, R`Use the model of lesson 8: $D$ = 24,000 reads/s, $K$ = 100,000 keys, $T$ = 300 s, $C$ = 4,000/s, $r$ = 3 tries. (a) Healthy hit rate and database load. (b) Tipping point. (c) Can it get stuck, and at which hit rate? (d) The team halves the TTL to 150 s “for fresher data”. What changes?`, R`Healthy: $DT/(K+DT)$. Stuck: solve $w(1-w) = C^2T/(rDK)$.`, R`(a) $DT = 7.2$ M; $w = 7.2/7.3 = 98.6\%$; misses 329/s, 8% of the limit. Looks extremely safe. (b) $1 - 4{,}000/24{,}000 = 83.3\%$. (c) $C^2T/(rDK) = 16 \times 10^6 \times 300/(3 \times 24{,}000 \times 10^5) = 4.8 \times 10^9/7.2 \times 10^9 = 0.667 > 0.25$: no stuck state, it recovers alone. (d) 0.333, still above 0.25: recovers, but slower and with less reserve. At $T = 100$ s it would be 0.222 and could get stuck at $w = (1-\sqrt{1-0.889})/2 = 33\%$. The point: the healthy numbers (98.6%, or 96% at 100 s) hardly show the difference. The danger is invisible on normal days, so compute it.`],
 [4, R`Your company has 40 services that share one Redis cluster “because it is cheaper”. Write the risk analysis for the head of engineering: three ways in which one service can hurt the others, how you would notice, and a plan that does not cost 40 clusters.`, R`Memory, thread, connections, keys, failure at the same time.`, R`Ways: (1) Memory: one service stores 200 GB of rarely used values, evicts everyone’s hot keys. Sign: hit rates of all fall together, survival time falls. (2) The single thread: one slow command or a hot key blocks a shard for all. Sign: time limits in unrelated services at the same second; slow log. (3) Connections or bandwidth: a deploy storm of one service uses all connections. (4) Common fate: if the cluster dies, 40 services fall back to their databases at the same moment, some of which share a database too. (5) Key collisions and leaks between services: <code>user:42</code> means two things.<br>Plan: classify by damage. The three or four critical services (login, checkout, prices) get their own small clusters. The rest share two clusters by kind: small fast values, and large ones. Rules for sharing: a name prefix and access rights per service, a memory quota watched per prefix, <code>KEYS</code> and similar commands disabled, a required TTL, a client library with time limits and a breaker. Every service states its database limit without the cache and proves it once per quarter. Cost: perhaps 20% more memory, compared with one common outage of 40 services. A weak answer says only “isolate everything” or “set quotas” and forgets the common failure.`]
]});
}
