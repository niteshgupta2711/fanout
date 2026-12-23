{
COURSE.push({ id: 'c4', num: '4', title: 'When everybody asks at once', blurb: 'Stampedes, waves, questions without an answer, and single keys that melt a server. And a cure for each, with its price.', lessons: [

{ id: 'l1', lv: 1, title: 'One expiry, hundreds of equal questions', goal: 'Compute how many equal loads one expiry causes, and see why it can snowball.', b: [
 ['p', R`A storm is coming. The page “warning for the coast” is opened 200 times per second. Its copy is in the cache, so the database sleeps. Building the page takes one second, because it joins several large tables. The copy has a lifetime of a few minutes.`],
 ['p', R`Now the lifetime ends. The next request finds nothing and starts to build. One hundredth of a second later comes another request. It also finds nothing, because the first one is not ready. It starts to build the <b>same page</b>. And the next one. And the next.`],
 ['viz', 's05_crowd', 'Press Run with 200 requests per second and watch the first expiry. Then set 30 per second and start again. Why does the small number heal and the large one not?', { m: 0 }],
 ['p', R`This is called a <b>cache stampede</b>, also “dogpile” or “thundering herd” (a frightened herd that runs in one direction).`],
 ['rule', 'The size of a crowd', R`If a key is requested $\lambda$ times per second and a load takes $L$ seconds, one expiry starts about $$\lambda \times L$$ equal loads. All but one of them are wasted.`],
 ['ex', 'Three keys', R`Which of these keys needs protection?`, [
   R`Storm warning: 200 per second, 1 s to build: $200 \times 1 = 200$ equal loads. Dangerous.`,
   R`Weather of a village: 0.05 per second, 1 s: $0.05$. Nearly always one single load. No protection needed.`,
   R`Name of a city: 5,000 per second, 2 ms: $5{,}000 \times 0.002 = 10$ small loads. Harmless.`,
   R`✓ A stampede needs both: a popular key <b>and</b> a slow load.`]],
 ['h', 'Why it can snowball'],
 ['p', R`The formula assumes that a load always takes $L$. But the database in the figure can work on 40 loads at once at full speed. With 200 loads each one gets a fifth of the machine and takes five times as long. During that time more requests arrive and start more loads. In the figure the first load needs about 11 seconds instead of one, and by then more than 2,000 loads were started. The <b>rest</b> of the site, which uses the same database, waits too.`],
 ['an', R`One light bulb in an office goes out. Forty people see it, and each one phones the caretaker. He cannot change the bulb, because he is answering the phone.`],
 ['trap', R`Looking for the cause at the database: “we need a bigger one”. In the slow-query log you find the same query hundreds of times with the same parameters and almost the same start time. That is the fingerprint of a stampede, and a bigger machine only moves the limit.`],
 ['ck', { k: 'num', q: R`A key gets 600 requests per second. Loading takes 250 ms. How many equal loads does one expiry start, if the database does not slow down?`, a: 150, l: 'loads', hint: R`250 ms is 0.25 s.`, sol: R`$600 \times 0.25 = 150$.`, miss: [[150000, R`Use seconds, not milliseconds.`], [600, R`Only the requests that arrive during the load time count.`]] }],
 ['ck', { k: 'choice', q: R`Which sign in the log points to a stampede?`, o: [
   [R`Many different slow queries, spread over the day`, false, R`That is a slow or overloaded database, or missing indexes.`],
   [R`The same query with the same parameters, hundreds of times within a second, then silence for some minutes`, true, R`Equal work at the same moment, repeated with the rhythm of the TTL.`],
   [R`A steady high number of queries with different ids`, false, R`That looks like a low hit rate or a scan.`]],
   hint: R`Same question, same moment.`, sol: R`Equal parameters show that the work is repeated. The rhythm shows that an expiry starts it.` }]
]},

{ id: 'l2', lv: 2, title: 'One loads, the others wait', goal: 'Write single flight correctly, also for the case when the load fails.', b: [
 ['p', R`If 200 people need the same page, one can build it and hand it to all. The first request that misses becomes the <b>leader</b>. Requests that come while it works become <b>followers</b>: they wait for its result. This is called <b>single flight</b>, or request coalescing.`],
 ['viz', 's05_flight', 'Go through both scenes. In the second one, find the line without which one failed load would block this key for ever.'],
 ['rule', 'Four rules for single flight', R`<b>1.</b> Hold the lock only while you look into the table of running loads, never during the load.<br><b>2.</b> Remove the entry in <b>every</b> case: success, error, cancellation.<br><b>3.</b> Followers wait with a time limit.<br><b>4.</b> The load belongs to all. If the leader’s user closes the page, the load must continue for the others.`],
 ['ex', 'From 200 to 60', R`The site runs on 60 app servers. Each uses single flight in its own memory. The warning page gets 200 requests per second and takes 1 s to build.`, [
   R`Without protection: about 200 loads per expiry, and a snowball.`,
   R`With single flight, each server has at most one leader: at most 60 loads.`,
   R`200 requests in this second spread over 60 servers: about 3.3 per server, so nearly every server has a leader: $60 \times (1 - e^{-3.3}) \approx 58$ loads.`,
   R`At 12,000 requests per second it would still be 60. ✓ The crowd no longer grows with the traffic, only with the number of servers.`]],
 ['p', R`You rarely have to write it yourself. Go has a <code>singleflight</code> package, the Java library Caffeine loads each key only once at a time, and many CDNs do the same for their misses. But you must know the rules, because the errors are in the details.`],
 ['h', 'A subtle one: joining a load that is too old'],
 ['p', R`A user changes the text of the warning. The program writes the database and deletes the copy. Then it reads the page again to show the result. But a load is still running that began <b>before</b> the write. The new request joins it as a follower and gets the old text. So after a delete, a new request must not join an old flight: remove the running entry from the table when you delete the key. (Go calls this <code>Forget</code>.)`],
 ['trap', R`Followers that all try again after an error. The leader fails, 500 followers wake up, find no running load, and one of them becomes leader and fails again after a second, and so on. If a load failed, remember the failure for a short time (for example 1 to 5 seconds) and answer with the error or with an old copy.`],
 ['ck', { k: 'num', q: R`80 servers with single flight per server. A key gets 40,000 requests per second, and a load takes 0.5 s. How many loads start per expiry at most?`, a: 80, l: 'loads', hint: R`One leader per …`, sol: R`One per server, so 80. Without single flight it would be 20,000.`, miss: [[20000, R`That is the number without single flight.`], [1, R`One per server. The servers do not know about each other.`]] }],
 ['ck', { k: 'choice', q: R`The leader’s user presses “stop”, and your web framework cancels the request together with the database query. 300 followers wait. What should happen?`, o: [
   [R`The query is cancelled and all followers get an error`, false, R`300 users suffer because one left.`],
   [R`The load runs independent of the leader’s request, with its own time limit`, true, R`It belongs to everyone who waits.`],
   [R`Each follower starts its own load`, false, R`Then you have your stampede back.`]],
   hint: R`Whose load is it?`, sol: R`Start the load in a task of its own. The leader is only the one who started it.` }]
]},

{ id: 'l3', lv: 3, title: 'One loader in the whole fleet', goal: 'Use a short lock in the shared cache, and know what it does and does not guarantee.', b: [
 ['p', R`Sixty loads per expiry are often fine. But if a load costs ten seconds of a data warehouse, or 60 servers become 2,000, you want <b>one</b> loader for the whole fleet. The servers need a common place to agree on who it is. They have one: the shared cache.`],
 ['p', R`Redis can create a key “only if it does not exist”, in one step:`],
 ['p', R`<pre class="code"><code>SET lock:warning:coast a17 NX PX 5000</code></pre>`],
 ['p', R`<code>NX</code> means “only if absent”, <code>PX 5000</code> gives it a life of 5,000 ms. Who gets “OK” may load. The value <code>a17</code> is a random note that names the owner.`],
 ['viz', 's05_lock', 'Three scenes. In each one ask: how many loads run, and how long is the key missing?'],
 ['rule', 'A load lock saves work, it does not protect truth', R`<b>Time limit always</b>, or a crash blocks the key for ever.<br><b>Free only your own lock</b>: compare the note and delete in one step (a small Lua script, or <code>DELEX … IFEQ</code> in new Redis versions).<br><b>Two loaders are allowed.</b> It is only double work. If two would do damage, you need the tools of Workbook 06.`],
 ['p', R`What do the losers do? There are three choices, and the first is best:`],
 ['p', R`<table class="t"><thead><tr><th>Loser</th><th>Good</th><th>Bad</th></tr></thead><tbody>
<tr><td>returns the old copy</td><td>nobody waits</td><td>the old copy must still be there (next lesson)</td></tr>
<tr><td>waits 50 ms, looks again</td><td>gets the new value</td><td>holds a thread; needs a limit</td></tr>
<tr><td>gives up with a clear message</td><td>protects the system</td><td>the user sees it</td></tr></tbody></table>`],
 ['p', R`You know another form from Unit 2: the <b>lease</b>. The cache hands out the right to load together with the miss, and refuses late stores as well. In the paper about Facebook’s Memcache, giving such a right at most once every ten seconds per key reduced the peak of database queries for a set of difficult keys from about 17,000 to about 1,300 per second.`],
 ['ex', 'How long should the lock live?', R`A load takes 0.8 s normally and 3 s on a bad day. A crash of a loader happens about once a week.`, [
   R`1 s: on a bad day the lock ends in the middle of the load, and up to three loaders run at the same time. Harmless but wasteful.`,
   R`60 s: after a crash, the key is missing for up to a minute. With an old copy nobody notices. Without one, a popular page is gone for a minute.`,
   R`5 s: a bit more than the bad day. After a crash at most 5 s.`,
   R`✓ Choose slightly above the slow case (p99.9), and keep the old copy for the rest.`]],
 ['trap', R`Building the lock in two steps: <code>SETNX</code>, then <code>EXPIRE</code>. If the program dies between the two, the lock has no time limit and stays for ever. This was a classic error for years. Use the single command.`],
 ['ck', { k: 'choice', q: R`Server A holds the lock for 5 s, but its load takes 8 s. At second 5 server B gets the lock. At second 8 A deletes the lock <b>without</b> looking at the note. What is the effect?`, o: [
   [R`None, A has finished anyway`, false, R`A’s lock had already ended. Which lock did it delete?`],
   [R`A deleted B’s lock, so a third server can start a load while B is still working`, true, R`And that one may delete the next lock. The protection falls apart under load, exactly when you need it.`],
   [R`B’s load is cancelled`, false, R`B does not notice anything.`]],
   hint: R`Whose lock is there at second 8?`, sol: R`Always delete under the condition “the note is mine”, as one atomic step.` }]
]},

{ id: 'l4', lv: 2, title: 'Serve the old copy, refresh behind it', goal: 'Use two lifetimes, so that nobody waits for a refresh and an outage of the source stays invisible.', b: [
 ['p', R`Why does anybody have to wait at all? A second ago the old page was good enough. Is it suddenly useless? For a weather page certainly not. So give each copy <b>two</b> lifetimes.`],
 ['p', R`The <b>soft</b> lifetime says: “from now on I should be refreshed”. The <b>hard</b> lifetime says: “from now on I must not be shown”. Between the two, a request gets the old copy immediately, and one background task loads a new one. This is <b>stale-while-revalidate</b>.`],
 ['viz', 's05_crowd', 'The third way: one loads, the others get the old copy. Run it, then switch to the first way without stopping, and back.', { m: 2 }],
 ['ex', 'The code', R`The value in the cache carries its own soft deadline. The cache’s TTL is the hard one.`, [
   R`<pre class="code"><code>entry = {"value": page, "fresh_until": now + 60}
cache.set(key, entry, ttl=3600)</code></pre>`,
   R`<pre class="code"><code>def read(key):
    e = cache.get(key)
    if e is None:
        return load_once(key)          # must wait
    if now() > e["fresh_until"]:
        refresh_in_background(key)     # one per key
    return e["value"]                  # at once</code></pre>`,
   R`<code>refresh_in_background</code> uses single flight or a lock, and runs in a limited pool of workers.`,
   R`✓ If the refresh fails, the old entry stays. Try again after some seconds, not at the next request.`]],
 ['p', R`HTTP has the same idea built in: <code>Cache-Control: max-age=60, stale-while-revalidate=600, stale-if-error=86400</code>. In words: fresh for a minute, then for ten more minutes usable while a refresh runs, and for a day usable if the server gives an error.`],
 ['rule', 'What the reader may get', R`Popular key: at most the soft lifetime plus one load time.<br>Rare key: up to the <b>hard</b> lifetime, because nobody came to start the refresh.<br>Source down: up to the hard lifetime. So the hard lifetime is your answer to “how old is still better than nothing?”.`],
 ['p', R`The second point surprises people. A page is read once at 11 p.m. and next at 6 a.m. The morning reader gets the page from last night, and starts the refresh for the reader after him. If this is not acceptable, make the hard lifetime shorter, or let requests wait when the copy is older than, say, ten soft lifetimes.`],
 ['an', R`A bakery that puts out yesterday’s bread at half price until the fresh bread comes from the oven. Customers do not stand in line in front of an empty shelf. But after two days it goes into the bin, whatever happens with the oven.`],
 ['trap', R`Using it for everything. “Your balance is 40 euros”, five minutes old, after the customer has just paid: this looks like a bug. For data that the user has changed himself, delete the copy and let him wait for the new one.`],
 ['ck', { k: 'choice', q: R`Soft lifetime 60 s, hard lifetime 1 hour. The database is down for 20 minutes. What do readers of a popular page see?`, o: [
   [R`Errors after 60 seconds`, false, R`After 60 s refreshes fail, but the old copy is still allowed.`],
   [R`The old page, up to 21 minutes old, and no error`, true, R`The hard lifetime of one hour covers the outage. An alarm should still ring.`],
   [R`The fresh page`, false, R`Nobody can produce it while the database is down.`]],
   hint: R`Which of the two limits is reached after 21 minutes?`, sol: R`Only the soft one. This is why a long hard lifetime is a cheap insurance.` }],
 ['ck', { k: 'num', q: R`Soft 30 s, hard 600 s, a load takes 2 s. A key is read 500 times per second. How old, at most, is the value that readers get (in seconds), when all works?`, a: 32, l: 'seconds', hint: R`When does the refresh start, and when is it ready?`, sol: R`The first request after 30 s starts the refresh, which is ready 2 s later: 32 s.`, miss: [[600, R`That is for a rare key. This one is read all the time.`], [30, R`During the load the old copy is still handed out.`]] }]
]},

{ id: 'l5', lv: 2, title: 'When thousands of copies die together', goal: 'Recognise a wave of expiries and spread it with jitter of the right size.', b: [
 ['p', R`So far one popular key caused trouble. There is a second kind of crowd: many <b>different</b> keys, each not very popular, that end at the same moment. Single flight does not help, because all the loads are different.`],
 ['p', R`Where does the same moment come from? A restart fills all keys within seconds. A nightly job writes 100,000 keys in a row. A release changes the version in all key names. Each time, all copies get the same lifetime at the same time, so they also die together. And after the refill, they are synchronised again. The wave comes back for ever.`],
 ['viz', 's05_jitter', 'Without randomness count the waves. Then find the smallest random part that keeps the refills under the green line.'],
 ['rule', 'Jitter', R`Do not use a fixed lifetime. Use $$\text{TTL} = \text{base} \times (1 - \text{random between } 0 \text{ and } j).$$ With $N$ keys filled together, the refills are spread over $j \times \text{base}$ seconds, so you need about $$\frac{N}{j \times \text{base}} \le \text{refills per second the source can take}.$$`],
 ['p', R`Notice the minus sign. If the lifetime is a promise about the maximum age (“never older than 5 minutes”), jitter must only make it <b>shorter</b>. If you use plus and minus 10%, some copies break the promise.`],
 ['ex', 'How much randomness?', R`10,000 keys are filled within 10 seconds after a restart. TTL 300 s. The database can take 200 extra refills per second.`, [
   R`Without jitter: $10{,}000 / 10 = 1{,}000$ per second. Five times too much, every five minutes.`,
   R`Needed spread: $10{,}000 / 200 = 50$ s.`,
   R`$j = 50 / 300 = 17\%$. Take 20%, which gives 60 s and about 167 per second.`,
   R`The price: average lifetime 270 s instead of 300 s, so about 11% more refills in total. ✓ Cheap for a flat curve.`]],
 ['p', R`The same trick is useful wherever many machines act by the clock: retries, scheduled jobs, reconnecting clients, health checks. “At 03:00” on 5,000 machines is an attack on your own system. Workbook 14 returns to it for retries.`],
 ['trap', R`Jitter of 1 or 2 percent, because “we have jitter now”. For a TTL of 300 s, 1% is 3 seconds, less than the 10 seconds in which the keys were filled. It changes nothing. Compute the spread that you need.`],
 ['ck', { k: 'num', q: R`A job writes 90,000 keys within a few seconds, TTL one hour. The source can take 100 refills per second. What random part $j$ do you need at least, in percent?`, a: 25, l: '%', hint: R`First: over how many seconds must the refills be spread?`, sol: R`$90{,}000 / 100 = 900$ s, and $900/3{,}600 = 25\%$.` }],
 ['ck', { k: 'choice', q: R`Why does single flight not protect against such a wave?`, o: [
   [R`It works only inside one server`, false, R`True, but even across all servers it would not help here.`],
   [R`It merges equal loads, and here every load is for another key`, true, R`Nothing to merge. You must spread them over time, or limit them.`],
   [R`It is too slow`, false, R`It costs almost nothing.`]],
   hint: R`What does single flight join together?`, sol: R`Two different illnesses: one hot key (merge) and many keys at once (spread).` }]
]},

{ id: 'l6', lv: 4, title: 'Rolling dice before the deadline', goal: 'Understand probabilistic early refresh (XFetch): why the exponential, how early, and how many loads.', b: [
 ['p', R`Can we avoid the crowd without any lock, without a background worker, and without old copies? An elegant answer: refresh a little <b>before</b> the deadline, and let chance decide who does it. No server needs to talk to another.`],
 ['p', R`Each request that finds the copy rolls a dice. Usually it just returns the copy. With a small chance, it loads a new one first. The chance is tiny long before the deadline, and grows quickly near it. The published rule is one line, known as <b>XFetch</b> (Vattani, Chierichetti and Lowenstein, 2015):`],
 ['rule', 'XFetch', R`Store with each copy the time $\delta$ (delta) that its load took. A request refreshes early if $$\text{now} - \delta\,\beta\,\ln(\text{rand}) \;\ge\; \text{deadline}, \qquad \text{rand uniform in } (0,1).$$ $\beta$ (beta) is normally 1. Larger values start earlier.`],
 ['p', R`$\ln$ of a number below 1 is negative, so the middle term moves “now” a random step into the future. A slow load ($\delta$ large) makes bigger steps, so it starts earlier. That is what we want.`],
 ['viz', 's05_xfetch', 'The blue curve is the dice of one request. The orange one shows that somebody has already started. Change the traffic from 20 to 2,000: how far does the green line move, and what happens to the number of loads?'],
 ['h', 'Where the numbers come from'],
 ['ex', 'The chance, the start, the number of loads', R`Let $g$ be the time left until the deadline, and $s = \beta\delta$. Requests arrive at random, $\lambda$ per second.`, [
   R`<b>One request.</b> It refreshes if $-s \ln(\text{rand}) \ge g$, that is $\text{rand} \le e^{-g/s}$. So the chance is $e^{-g/s}$: it falls by the factor $e$ for each $s$ seconds.`,
   R`<b>All requests until now.</b> The expected number of refreshes started before time-left $g$ is $\lambda \int_g^\infty e^{-u/s}\,du = \lambda s\, e^{-g/s}$.`,
   R`<b>When does the first start?</b> When this number is around 1: $g \approx s \ln(\lambda s)$. The exact average is $s\,(\ln(\lambda s) + 0.577)$. With $\lambda = 200$, $s = 0.5$: $0.5 \times (4.61 + 0.58) = 2.6$ s early.`,
   R`<b>How many more start while the first is loading?</b> The load takes $\delta$. In this time the expected number grows by the factor $e^{\delta/s} = e^{1/\beta}$. It was 1 on average at the first start, so about $e^{1/\beta} - 1$ more follow.`,
   R`<b>Total:</b> $e^{1/\beta}$ loads per expiry, with $\beta = 1$ about 2.7. ✓ The traffic $\lambda$ has disappeared. In the lab the simulation gives 2.6 to 2.8 loads at 20, 100 and 500 requests per second.`]],
 ['p', R`This is why the curve is an exponential and not, for example, a straight line. Only with an exponential does the rate of refreshes grow by the same factor in every load time, whatever the traffic. The authors prove that it is the best choice in this sense.`],
 ['h', 'When it fits and when not'],
 ['p', R`It needs a key that is read often. If $\lambda s$ is below about 3, probably nobody rolls in time and the first request after the deadline waits as usual. That is no loss: such a key has no crowd either. The person who rolls the dice waits for the load. And the traffic must be steady: if nobody asks for a minute and then a thousand come at once after the deadline, no dice were rolled. So combine it with single flight. Both are cheap.`],
 ['trap', R`Measuring $\delta$ wrongly. If the load normally takes 0.5 s and takes 5 s under pressure, a stored $\delta$ of 0.5 s starts much too late. Store the time of the <b>latest</b> load with each copy, as the rule says, not a constant from the configuration.`],
 ['ck', { k: 'num', q: R`$\beta = 1$ and the last load took 2 s. What is the chance, in percent, that a request refreshes 6 s before the deadline? ($e^{-3} \approx 0.050$)`, a: 5, l: '%', hint: R`$g/(\beta\delta) = 6/2$.`, sol: R`$e^{-6/2} = e^{-3} = 5\%$.` }],
 ['ck', { k: 'choice', q: R`The traffic for a key grows from 100 to 10,000 requests per second. What changes with XFetch?`, o: [
   [R`100 times as many loads per expiry`, false, R`That would be the plain TTL without any protection.`],
   [R`The refresh starts a bit earlier; the number of loads stays about the same`, true, R`The start moves by $s \ln 100$, that is 4.6 times $s$. The total $e^{1/\beta}$ does not contain the traffic.`],
   [R`Nothing at all`, false, R`More people roll the dice, so the first one succeeds earlier.`]],
   hint: R`Look at the formula for the total. Is $\lambda$ in it?`, sol: R`Growth in traffic costs a few more seconds of lifetime, and no additional loads.` }]
]},

{ id: 'l7', lv: 3, title: 'Questions that have no answer', goal: 'Protect the source from requests for things that do not exist.', b: [
 ['p', R`Our weather service answers for 50 million place numbers. A broken app version asks for place 0, again and again. A curious person writes a loop over random numbers. The cache has nothing, the database is asked, the database has nothing either, and so there is nothing to store. <b>Every</b> such request goes through to the database. The hit rate of these requests is zero for ever. This is called <b>cache penetration</b>.`],
 ['h', 'First: remember the “no”'],
 ['p', R`“This place does not exist” is an answer, and it can be stored. This is <b>negative caching</b>. Store a special marker, so that “I know that there is nothing” looks different from “I know nothing”. Three rules:`],
 ['p', R`<ul><li><b>Short life</b>, for example 30 to 60 seconds, because things that do not exist now may be created.</li>
<li><b>Delete it on creation.</b> When place 71 is created, delete the copy of place 71, also if you think there is none.</li>
<li><b>Never store an error as a “no”.</b> “Database did not answer” is not “does not exist”.</li></ul>`],
 ['p', R`This helps for the broken app: always the same number. It does not help against random numbers. Each one is new, so each is a miss, and the markers even push useful entries out of the cache.`],
 ['h', 'Then: a filter that knows what exists'],
 ['p', R`Check first what costs nothing: is the number in the valid range, does it have the right form? If numbers that look valid can still be missing, use a <b>Bloom filter</b>. It is a row of bits that remembers which keys exist. Each key sets a few bits, at places given by hash functions. To test a key, look at its places. If one bit is 0, the key was <b>certainly never</b> added. If all are 1, it was <b>probably</b> added. Workbook 10 builds one from zero.`],
 ['viz', 's05_bloom', 'Find the number of bits per key that leaves fewer than 10 useless reads per second. What does it cost in memory?'],
 ['rule', 'Which error is possible', R`A Bloom filter can say “maybe” for a missing key. It then costs one useless read. It never says “no” for a key that was added. So no real user is refused, <b>if</b> every new key is added to the filter <b>before</b> it becomes visible.`],
 ['ex', 'The bill', R`50 million existing places, 20,000 requests per second for places that do not exist.`, [
   R`10 bits per key: $50 \times 10^6 \times 10 / 8 = 62.5$ MB. It fits into the memory of each app server.`,
   R`False alarms: about $0.82\%$, so $20{,}000 \times 0.0082 = 164$ useless reads per second instead of 20,000.`,
   R`15 bits: 94 MB and about 0.07%: 15 per second.`,
   R`✓ The filter needs to be rebuilt now and then, because deleted places cannot be taken out of a simple Bloom filter.`]],
 ['trap', R`Returning <code>None</code> both for “not in the cache” and for “stored as missing”. Then the marker is there, but the program treats it like a miss and asks the database again. Negative caching without any effect is very common. Test it: count the database calls for two requests of the same missing key.`],
 ['ck', { k: 'choice', q: R`The database is slow and a query for place 71 (which exists) times out. The code catches the error and stores “does not exist” for 10 minutes. What do users see?`, o: [
   [R`A short error, then all is well`, false, R`The wrong “no” stays for 10 minutes after the database has recovered.`],
   [R`Place 71 “does not exist” for 10 minutes, although the database is fine again`, true, R`A small hiccup became a long and wrong answer. Store only a confirmed “no”.`],
   [R`Nothing, because the filter knows better`, false, R`The answer comes from the cache, the filter is not asked.`]],
   hint: R`What does the cache claim to know?`, sol: R`“I could not find out” and “there is nothing” are two different answers. Only the second may be stored as negative.` }],
 ['ck', { k: 'num', q: R`Bloom filter for 200 million keys with 12 bits per key. How many MB does it take? (1 MB = 1,000,000 bytes)`, a: 300, l: 'MB', hint: R`Bits, then bytes.`, sol: R`$200 \times 10^6 \times 12 / 8 = 300 \times 10^6$ bytes $= 300$ MB.`, miss: [[2400, R`Those are megabits. Divide by 8.`]] }]
]},

{ id: 'l8', lv: 3, title: 'One key that melts one server', goal: 'Find a hot key and choose between copies of the key and a tiny local cache.', b: [
 ['p', R`The storm arrives. The warning page now has 144,000 reads per second, all of them <b>hits</b>. The database is quiet. But the cache is spread over 12 machines (called <b>shards</b>, each holding a part of the keys), and this one key lives on exactly one of them. That machine is at 100%, and the other eleven are bored. Every key that happens to live on the same shard gets slow as well.`],
 ['p', R`This is a <b>hot key</b>. Adding machines does not help. One key always lives on one shard.`],
 ['viz', 's05_hot', 'Reproduce the problem, then try 4 and 5 copies, then the tiny local cache. What does each cure cost?'],
 ['rule', 'Two cures', R`<b>Tiny local cache</b> in each app server, life 1 second or less. With $S$ servers the shard gets at most $S$ reads per second for this key, whatever the traffic.<br><b>Copies of the key</b> under several names, such as <code>warning#1</code> to <code>warning#5</code>. A reader picks one at random. A change must delete all of them.`],
 ['ex', 'Compare them with numbers', R`480,000 reads per second in total, 30% for one key. 12 shards, each can do 60,000. 100 app servers.`, [
   R`Now: hot key 144,000, plus its share of the rest: $336{,}000 / 12 = 28{,}000$. Together 172,000. Almost three times too much.`,
   R`4 copies: $36{,}000 + 28{,}000 = 64{,}000$. Still too much. 5 copies: $28{,}800 + 28{,}000 = 56{,}800$. Just enough.`,
   R`Local cache of 1 s: 100 servers × 1 read per second = 100 reads per second on the shard.`,
   R`✓ 100 against 144,000. The price is one more second of age, and 100 places that a delete does not reach.`]],
 ['p', R`The local cache is nearly always the better cure, because the hot set is tiny. A few hundred keys for one second are enough. Use copies of the key when the value changes too often for even one second, or when there are thousands of app servers.`],
 ['h', 'Finding hot keys before they find you'],
 ['p', R`You cannot log every request, but you do not need to. Take a sample of one in a thousand and count the keys in it. A key with 144,000 requests per second appears 144 times per second in the sample. Then act automatically: put keys above a limit into the local cache for a few seconds. Recent Redis versions have a built-in report for hot keys, and large cache services do the same.`],
 ['p', R`There are also <b>large</b> hot keys. 2,000 reads per second look harmless. If the value is 1 MB, they are 2 GB per second, or 16 gigabits per second, and the network card is full. So look at bytes per key as well as at requests.`],
 ['trap', R`Assuming that five names land on five different shards. With 12 shards and names chosen without checking, the chance that all five fall on different shards is only about 38%. Compute the shard of each name once, and pick names that are spread.`],
 ['ck', { k: 'num', q: R`A key gets 900,000 reads per second. Each of 250 app servers keeps it in its own memory for 500 ms. How many reads per second reach the shared cache at most?`, a: 500, l: 'reads/s', hint: R`How often per second does one server ask?`, sol: R`Twice per second per server: $250 \times 2 = 500$.`, miss: [[250, R`That is for 1 second. 500 ms means two reads per second.`]] }],
 ['ck', { k: 'choice', q: R`A cache cluster has one shard at 100% and eleven at 20%. A colleague wants to double the number of shards. What happens?`, o: [
   [R`All shards fall to half the load`, false, R`Only the many normal keys are spread again.`],
   [R`The bored shards get even less, and the hot one stays almost as hot`, true, R`Only the normal part of its load is halved. The hot key is not divided.`],
   [R`The hot key is split over two shards`, false, R`A key is never split. It has exactly one place.`]],
   hint: R`What is the smallest unit that can move?`, sol: R`Sharding divides the keys, not a key. For a hot key you need more copies of it, near the readers or under several names.` }]
]},

{ id: 'l9', lv: 4, title: 'Why a tiny cache can protect a huge system', goal: 'Use the n·log n rule for front caches, and count the users who wait during a load.', b: [
 ['p', R`Behind a front cache stand 100 storage servers with ten billion keys, spread by a hash. An attacker, or simply bad luck, may choose <b>which</b> keys are requested. How large must the front cache be so that no server ever gets much more than its fair share? One percent of the keys? Ten?`],
 ['p', R`The answer, published in 2011 under the title “Small Cache, Big Effect”, is surprising: some hundreds of entries. It depends on the number of <b>servers</b> and not at all on the number of <b>keys</b>.`],
 ['viz', 's05_small', 'Start without a front cache. Then raise it step by step to 500, and to 1,000. The attacker always picks the worst number of keys.'],
 ['ex', 'The idea of the proof', R`$n$ servers, a front cache that holds the $c$ most popular keys. The attacker requests $c + m$ different keys. He wants to load one server as much as possible.`, [
   R`The cache keeps the most popular keys. So each uncached key can get at most as much traffic as the least popular cached key. The best he can do is equal traffic for all $c+m$ keys: a share of $1/(c+m)$ for each.`,
   R`The $m$ uncached keys fall on $n$ servers like balls into boxes, because he does not know the hash. The fullest box holds about $\frac{m}{n} + \sqrt{2\,\frac{m}{n}\ln n}$ balls (for $m$ well above $n$).`,
   R`Load of the worst server, compared with the fair share $1/n$: $\dfrac{m + \sqrt{2\,m\,n\ln n}}{c + m}$.`,
   R`Few keys ($m$ small): the cache takes nearly everything. Many keys ($m$ large): the luck evens out. The worst case lies between.`,
   R`Let him choose the worst $m$. The result is $1 + \varepsilon$ with $\varepsilon(1+\varepsilon) = \dfrac{n \ln n}{2c}$. For $c = n \ln n$: $\varepsilon \approx 0.37$. For $c = 2n\ln n$: $\varepsilon \approx 0.21$. ✓ The number of keys in the system never appears.`]],
 ['rule', 'Small cache, big effect', R`A front cache of about $n \ln n$ to $2\,n \ln n$ entries balances $n$ servers against <b>any</b> choice of keys, if (1) it really holds the most popular keys, (2) keys are placed by a hash that outsiders do not know, and (3) the front cache itself can carry the traffic.`],
 ['p', R`For 100 servers that is 460 to 920 entries. For 1,000 servers about 7,000 to 14,000. This is why a small local tier in each app server or proxy is so powerful: it does not have to hold much, only the right few.`],
 ['h', 'The users who wait: delayed hits'],
 ['p', R`One more look behind the hit rate. A load takes $L$ seconds, and during this time more requests for the same key arrive. With single flight they are not misses, since they cause no load. They are not hits either, since they wait. They are called <b>delayed hits</b>. For one expiry the total waiting time is about`],
 ['p', R`$$L \;+\; \lambda L \times \frac{L}{2},$$ the leader’s $L$ plus $\lambda L$ followers who wait half of $L$ on average.`],
 ['ex', 'Two keys with the same number of misses', R`Both are missed once per minute. Key A: 1 request per second, $L = 2$ s. Key B: 400 requests per second, $L = 2$ s.`, [
   R`A: $2 + 1 \times 2 \times 1 = 4$ seconds of waiting per minute.`,
   R`B: $2 + 400 \times 2 \times 1 = 802$ seconds of waiting per minute.`,
   R`Both count as one miss. An eviction policy that counts misses treats them the same.`,
   R`✓ When loads are slow compared with the time between requests, protect keys with a high $\lambda L^2$, and serve old copies, which makes the whole term zero.`]],
 ['trap', R`Applying the first rule to a cache that is filled by LRU while an attacker reads new keys all the time. Condition (1) is then broken: the small cache does not hold the most popular keys but the latest ones. Use a frequency-based policy for a front tier.`],
 ['ck', { k: 'num', q: R`A cluster has 50 servers. How many entries does the rule $2\,n \ln n$ give for the front cache? ($\ln 50 \approx 3.912$; round to a whole number)`, a: 391, l: 'entries', hint: R`$2 \times 50 \times 3.912$`, sol: R`$391.2$, so about 391 entries, for any number of keys.` }],
 ['ck', { k: 'choice', q: R`Your storage grows from 1 billion to 100 billion keys on the same 100 servers. What happens to the size of the front cache that you need for balance?`, o: [
   [R`It must grow 100 times`, false, R`This is true for the <b>hit rate</b>, not for the balance.`],
   [R`It stays the same`, true, R`Only the number of servers is in the formula. But the hit rate may fall, and then the total load grows.`],
   [R`It can shrink`, false, R`Nothing in the formula falls.`]],
   hint: R`Which quantities appear in $\varepsilon(1+\varepsilon) = n\ln n/(2c)$?`, sol: R`Balance and hit rate are two different goals. For balance a handful of entries is enough. For less total load you need the working set.` }]
]}
],
practice: [
 [1, R`A page is read three times per hour and takes 5 seconds to build. A colleague wants to add a distributed lock against stampedes. What do you say?`, R`$\lambda L$.`, R`$\lambda L = 3/3600 \times 5 = 0.004$. Practically never do two loads overlap. The lock would be extra code with its own errors and no benefit. The real problem of this page is that each reader waits 5 seconds: improve the query, or build the page in advance. A weak answer stops at “not necessary” and does not see the real problem.`],
 [2, R`List the four protections of this unit (single flight, fleet lock, old copy plus background refresh, jitter) and say for each: which crowd does it cure, and what is its price?`, R`Equal loads or different loads? Who pays?`, R`Single flight: equal loads inside one server; followers wait, one load per server remains. Fleet lock or lease: equal loads across servers; extra trips to the cache, and a gap after a crash of the loader. Old copy: all waiting; readers see older data, and you need memory for a longer life. Jitter: different keys that expire together; slightly shorter average lifetime, so a few more loads. A strong answer adds that they are combined: old copy + single flight + jitter is a good normal setting.`],
 [2, R`A batch job writes 60,000 keys in 20 seconds with a TTL of 10 minutes. The database can take 500 refills per second. Choose the jitter, and compute the average refill rate afterwards.`, R`Spread first. Then number of keys divided by average life.`, R`Spread: $60{,}000 / 500 = 120$ s, so $j = 120/600 = 20\%$. To have some reserve take 30% (180 s, 333 per second). Average lifetime with 30%: $600 \times 0.85 = 510$ s, and in the long run about $60{,}000/510 \approx 118$ refills per second, if all keys are read again at once after expiry. So the peak is what matters, and it is under control.`],
 [2, R`<b>Find the bug.</b><pre class="code"><code>def get_place(pid):
    v = cache.get(pid)
    if v:
        return v
    v = db.find(pid)
    cache.set(pid, v or "", ttl=60)
    return v</code></pre>The team is sure that missing places are cached. The database disagrees.`, R`What is the truth value of an empty string?`, R`The empty string is stored for a missing place, but <code>if v:</code> is false for an empty string, so each request goes to the database again. Use a marker and test for it: <code>if v is not None: return None if v == MISSING else v</code>. Second problem: if <code>db.find</code> returns <code>None</code> also on an error, errors are stored as “missing”. A real error must raise and must not be stored.`],
 [3, R`An editor saves a new warning text, and the program deletes the copy and immediately shows the page. Sometimes the editor sees the old text, although only one server is involved and the database has no replicas. Single flight is used. Explain with a timeline and repair it.`, R`Which load does the editor’s request join?`, R`t=0: a reader’s request misses and starts a load (reads the old text at t=0.01, takes 1 s). t=0.5: the editor’s write is committed, the copy is deleted. t=0.6: the editor’s page load misses, finds the running flight and joins it. t=1: all get the old text, and it is even stored. Two repairs are needed. (1) On delete, also forget the running flight, so that the editor’s request starts a new one. (2) The old flight must not store its result: lease or version, as in Unit 2. If you repair only (1), the editor sees the new text once and the old one a second later.`],
 [3, R`Stale-while-revalidate is used for a price list with soft 1 minute and hard 24 hours. A customer in a small country complains about a price from yesterday. The price list for his country is opened twice per day. Explain, and give two repairs with their costs.`, R`Who starts a refresh, and when?`, R`Nobody asked between the two visits, so no refresh ran. He got the copy from yesterday and started the refresh for the next visitor. Repairs: (a) limit the use of old copies: if older than, say, 10 minutes, wait for the load; rare visitors wait a second. (b) Shorter hard lifetime for normal use, and longer use only if the source gives an error (stale-if-error); same waiting for rare visitors, protection in outages stays. (c) Delete on change from the change log: correct for everyone, needs the pipeline. (a) or (b) cost one line. A weak answer proposes a job that refreshes all lists every minute: with thousands of rarely read lists, this is more load than the problem deserves.`],
 [3, R`A live score of a final: one key, 1,200,000 reads per second, changes every few seconds, may be at most 2 seconds old. 300 app servers; a cache shard can do 100,000 reads per second. Design the read path and compute the load on the shard and on the database.`, R`How much of the 2 seconds does each layer take?`, R`Budget of 2 s: local cache 1 s, the rest for the shared cache and the way of the change. Local: 1 s in each server → at most 300 reads/s on the shard (0.3% of its capacity). The shared value is <b>pushed</b> by the score service at each change (with version), so the database gets no reads from this path at all; without push a TTL of 0.5 s with single flight would give at most 2 loads/s fleet-wide with a lease. Per server: 4,000 reads/s from its own memory, easy. Worst age: change → push 0.1 s + local 1 s = 1.1 s. A strong answer refreshes the local copy in the background, so that the 4,000 requests per second never wait, and says what happens if the shared cache is away: keep showing the last score with its time.`],
 [3, R`Your negative cache works: 60 seconds. A customer registers a new shop name. The page of the shop shows “does not exist” for up to a minute, only sometimes. Why only sometimes, and which cure is complete?`, R`Who asked for this name before it existed?`, R`Only if someone (often the registration form itself, checking whether the name is free!) asked for the name within the last minute is there a negative copy. Cure: delete the key after the creation is committed. Complete? There is still the race: a check that read “missing” before the commit and stores its marker after the delete. For the creator himself: read past the cache just after the creation. Or let the form’s check for free names not store anything, since it needs the truth anyway. The final decision about a free name belongs to a unique constraint in the database.`],
 [4, R`XFetch with $\beta = 1$ on a key with $\lambda\delta = 6$ (for example 2 requests per second, load 3 s). (a) What is the chance that nobody refreshes before the deadline? (b) What is the chance that the first refresh starts so late that the new copy is not ready at the deadline? (c) Which $\beta$ makes (b) smaller than 1%?`, R`The number of refreshes started before time-left $g$ is Poisson with mean $\lambda s e^{-g/s}$, $s = \beta\delta$.`, R`(a) $g = 0$: mean $\lambda s = 6$; $P(\text{none}) = e^{-6} = 0.25\%$.<br>(b) Not started at $g = \delta$: mean $\lambda\beta\delta\,e^{-1/\beta} = 6 \times 0.368 = 2.21$; $e^{-2.21} = 11\%$.<br>(c) We need $6\beta e^{-1/\beta} \ge \ln 100 = 4.61$. $\beta = 1.4$: $8.4 \times 0.490 = 4.11$, not enough. $\beta = 1.5$: $9 \times 0.513 = 4.62$ ✓. So $\beta \approx 1.5$. The price: the first refresh comes earlier, about $4.5 \times (\ln 9 + 0.577) = 12.5$ s before the deadline instead of $3 \times (\ln 6 + 0.577) = 7.1$ s, so with a TTL of 60 s the copy lives some 10% shorter. The number of loads per refresh falls from 2.7 to $e^{1/1.5} = 1.9$.`],
 [4, R`A weather service sends a storm warning as a push message to 30 million phones at 18:00:00. 20% open the app within the next 60 seconds. The message links to a page that did not exist before. Find all crowds in this story, and design the release so that the source sees at most 100 extra reads.`, R`Average and peak rate. Which keys are new? What else opens with the app?`, R`Load: 6 million opens in 60 s: 100,000 per second on average, and the peak in the first ten seconds may be three times that. Crowds: (1) one <b>new</b> key that no cache has: stampede at every layer; (2) negative copies: if someone tested the link before it was published, “does not exist” may be stored; (3) a hot key on one shard; (4) the app’s start screen loads other keys, and per user ones cannot be shared: 100,000 per second on the profile store; (5) all copies that were created at 18:00 expire together later.<br>Design: first commit the warning, then load it into the shared cache, the local caches and the CDN and check it from outside, <b>then</b> send the push. Send it in waves: 30 million over two minutes, or the endangered area first. The link opens a static page from the CDN that needs no login and no personal data. CDN with merged misses: 100 locations × 1 load per lifetime = 100 reads. Old copies while refreshing, jitter on the rest. The start screen shows cached personal data from the phone and refreshes after a random delay of 0 to 60 seconds. What weak answers miss: the crowd is not only at the new page, and the order “warm first, then push” costs nothing.`]
]});
}
