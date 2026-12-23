{
COURSE.push({ id: 'c6', num: '6', title: 'Names that never collide', blurb: 'How many machines can hand out numbers at the same time, without asking each other and without ever giving the same one twice.', lessons: [

{ id: 'l1', lv: 1, title: 'Two tills, one number', goal: 'Explain what an ID must guarantee, and why an ID should not say where the row lives.', b: [
 ['p', R`A bus company sells tickets. The database numbers them: 1, 2, 3, … Then sales grow, and the tickets are split over two shards. Each shard counts for itself. On Monday shard A sells ticket 5,001 to Ana, and shard B sells ticket 5,001 to Ben. Both go to the inspector with a valid ticket 5,001.`],
 ['p', R`Nothing is broken inside either database. Each kept its promise: “unique <b>in here</b>”. The mistake was to use the number <b>outside</b>.`],
 ['an', R`Many streets have a house number 12. That is no problem while you say “Oak Street 12”. The number is unique inside one street. The place in which a name is unique is called its <b>namespace</b>.`],
 ['viz', 's04_tills', 'Sell a few tickets at both tills. Then switch the method. Which methods still work when you add a third till?'],
 ['rule', 'What an ID promises', R`<b>1. Unique</b> in a clearly named space: one table, one customer, or the whole world.<br><b>2. Never changes.</b> Email addresses, phone numbers and names change. Do not use them as IDs.<br><b>3. Never used again.</b> Ticket 5,001 is refunded and deleted. If the number returns, old links, logs and backups suddenly point to a stranger’s ticket.<br><br>Extra wishes, which cost something: short, sortable by time, hard to guess, made without asking anybody.`],
 ['p', R`It is tempting to write the shard number into the ID: “A-5001 lives on shard A”. That makes lookups easy. But when you move the row to shard C, the name says A for ever. Then you need either a new ID (all links break) or a table that says “A-5001 now lives on C”. A <b>logical</b> shard number (Unit 5) is safe, because the row never leaves its logical shard. Instagram did this in 2012: 41 bits of time, 13 bits of logical shard, 10 bits of counter.`],
 ['trap', R`Using the row’s ID also as its secret. “Nobody knows the link <code>/ticket/5001</code>, so it is private.” Everybody can count. An ID answers “which one?”. It does not answer “may you see it?”. Lesson 9 returns to this.`],
 ['ck', { k: 'choice', q: R`Two companies merge. Both have customers numbered from 1 up to a million. The combined system needs one table. Which plan keeps old invoices and links correct?`, o: [
  [R`Give every customer a new global ID, and keep a table (company, old number) → new ID`, true, R`The pair (company, old number) was always unique. The table translates old papers for ever.`],
  [R`Add 1,000,000 to every number of company B`, false, R`It works until somebody reads an old invoice of company B with the number 4,711 and finds a customer of company A.`],
  [R`Use the email address as the new ID`, false, R`People change their address, share it, or already have an account in both companies.`]],
  hint: R`In which namespace were the old numbers unique?`, sol: R`Old numbers are correct inside their company. Keep this namespace visible and map it to a new global one.` }],
 ['ck', { k: 'choice', q: R`Why is it dangerous to give the ID of a deleted ticket to a new one?`, o: [
  [R`The database refuses to insert a number twice`, false, R`After the delete the number is free, so the insert works. That is the problem.`],
  [R`Old links, logs, caches and late messages still use the number and would now touch the wrong ticket`, true, R`Everything that remembers the old ticket now silently means the new one.`],
  [R`The numbers would no longer be sorted by time`, false, R`This may be untidy, but nobody gets a stranger’s data because of it.`]],
  hint: R`Who else still remembers the old number?`, sol: R`An ID lives longer than its row, in emails, caches, logs and backups. A late “refund 5,001” would refund the wrong person.` }]
]},

{ id: 'l2', lv: 2, title: 'Who hands out the numbers?', goal: 'Compare five ways to create IDs by the question “who must be asked, and how often?”.', b: [
 ['p', R`Uniqueness needs some agreement. Either all ask one place each time, or the numbers are divided in advance so that nobody needs to ask, or the space is so large that luck is enough. These are all the options there are.`],
 ['rule', 'Five ways', R`<table class="t"><thead><tr><th>Way</th><th>Asks somebody</th><th>If the giver is down</th><th>Remarks</th></tr></thead><tbody>
<tr><td>One central counter</td><td>For each ID</td><td>No new IDs</td><td>Simple, short, sorted, a bottleneck</td></tr>
<tr><td>Interleaved counters: A gives 1, 3, 5, B gives 2, 4, 6</td><td>For each ID, one of two</td><td>The other goes on</td><td>Hard to add a third later. Flickr ran two such servers in 2010</td></tr>
<tr><td>Blocks: “you get 80,001 to 90,000”</td><td>Once per block</td><td>Go on until the block is empty</td><td>A crash wastes the rest of a block. Gaps are normal</td></tr>
<tr><td>Own number + own counter (Snowflake, Lesson 4)</td><td>Once, for a worker number</td><td>Running workers go on</td><td>Needs clocks and unique worker numbers</td></tr>
<tr><td>Random (UUID, Lesson 3)</td><td>Never</td><td>Nothing can be down</td><td>Long, no order</td></tr></tbody></table>`],
 ['viz', 's04_hand', 'Step through the three ways. In each one, let the central server fail and see who can still sell tickets.'],
 ['ex', 'How large should a block be?', R`20 app servers create 50,000 IDs per second in total. You want the central server to be asked about 5 times per second, and you want to survive an outage of 1 minute.`, [
  R`Calls per second = IDs per second / block size, so $50{,}000 / 5 = 10{,}000$ per block.`,
  R`Each app server uses 2,500 IDs per second, so a block lasts $10{,}000 / 2{,}500 = 4$ s. That does not survive a minute.`,
  R`For one minute each server needs $2{,}500 \times 60 = 150{,}000$ IDs in stock.`,
  R`So take blocks of 150,000 and fetch the next one when the current one <b>begins</b>. Then at least one full block is always in reserve.`,
  R`Check the waste: a crash loses at most two blocks, 300,000 numbers. In a 64-bit space ($1.8 \times 10^{19}$) you can afford that $6 \times 10^{13}$ times ✓`]],
 ['trap', R`Expecting IDs without gaps. A transaction takes number 17 and is rolled back: 17 is missing for ever. That is right for IDs. If the law asks for invoice numbers without gaps, that is another job: a counter row inside the <i>same transaction</i> as the invoice, one at a time, only for invoices.`],
 ['p', R`Now a danger that surprises experienced people. The order in which numbers are <b>given out</b> is not the order in which rows become <b>visible</b>.`],
 ['viz', 's04_gap', 'A reader asks “give me everything after the last ID I saw”. Watch which ticket it never sees.'],
 ['rule', 'Do not use “ID greater than the last one” as a message queue', R`Transaction 1 takes ID 41 and is slow. Transaction 2 takes ID 42 and commits. A reader sees 42 and remembers “I have everything up to 42”. Then 41 commits. The reader never looks back.<br><br>Cures: read only up to a safe limit (all transactions older than this are finished), or read the database’s change log, which is ordered by commit.`],
 ['ck', { k: 'num', q: R`Your servers create 240,000 IDs per second in total and take blocks of 20,000. How many calls per second does the central server get?`, a: 12, l: 'calls per second', hint: R`Divide.`, sol: R`$240{,}000 / 20{,}000 = 12$. One small database handles this easily.` }],
 ['ck', { k: 'choice', q: R`An export job runs every minute: <code>SELECT … WHERE id &gt; :last ORDER BY id</code>, then <code>last = max(id)</code>. Once in a while an order is missing in the export. Why?`, o: [
  [R`Two orders have the same ID, and one replaces the other`, false, R`The primary key forbids this.`],
  [R`An order with a smaller ID was committed after a larger one had been exported`, true, R`The number was given at the start of the transaction, and the row became visible at its end.`],
  [R`The job reads from a random shard`, false, R`Then many orders would be missing and not one in a while.`]],
  hint: R`When does an ID get its value, and when can others see the row?`, sol: R`IDs are given out before the commit. Use the change log, or stop some seconds before “now” with a limit that is longer than every transaction, or ask the database for its oldest running transaction.` }]
]},

{ id: 'l3', lv: 2, title: 'Trust in large numbers: the birthday problem', goal: 'Estimate the chance that random IDs collide, and choose enough bits.', b: [
 ['p', R`Nobody asks anybody: each machine picks a random number, and we hope. Is this serious engineering? It depends on how many numbers there are. And here human intuition is badly wrong.`],
 ['p', R`How many people must be in a room until two of them probably share a birthday? Most people guess about 180. The answer is <b>23</b>. The reason: we do not ask for <i>your</i> birthday. We ask for <i>any pair</i>, and 23 people form $23 \times 22 / 2 = 253$ pairs.`],
 ['rule', 'The birthday estimate', R`Draw $n$ random IDs from $N$ possible values. The number of pairs is about $n^2/2$, and each pair is equal with chance $1/N$. So
$$P(\text{some collision}) \approx 1 - e^{-n^2/(2N)}, \quad \text{and for small values } \approx \frac{n^2}{2N}.$$
A 50% chance is reached at $n \approx 1.18\sqrt{N}$. With $b$ random bits, $N = 2^b$, so trouble begins near $2^{b/2}$ IDs: <b>half of the bits</b>.`],
 ['viz', 's04_birthday', 'Set 32 bits and find how many IDs give a 50% chance. Then 64 bits, then 122 bits (UUID version 4).'],
 ['ex', 'Are 64 random bits enough?', R`You create one billion IDs with 64 random bits. How likely is at least one collision? And with 122 bits?`, [
  R`$N = 2^{64} = 1.84 \times 10^{19}$ and $n = 10^9$.`,
  R`$n^2/(2N) = 10^{18} / (3.69 \times 10^{19}) = 0.027$. So 2.7%.`,
  R`At ten billion the exponent is 100 times larger: 2.71. $1 - e^{-2.71} = 93\%$. A collision is nearly certain.`,
  R`With 122 bits: $N = 5.3 \times 10^{36}$. $10^{18}/(1.06 \times 10^{37}) \approx 10^{-19}$. Forget it.`,
  R`Check with the rule: $1.18 \times 2^{32} = 5.1$ billion IDs for 50% with 64 bits, which lies between the two results ✓`]],
 ['p', R`So 64 random bits are too few for big systems, and 122 are plenty. This is why UUIDs are 128 bits long. For “too few”, there is another way out: keep a unique index in the database. If a new ID exists already, the insert fails and you draw again. Then a collision costs one repetition instead of a wrong row.`],
 ['trap', R`Shortening a UUID because it looks ugly. The first 8 hexadecimal characters are 32 bits. With 77,000 rows you have a 50% chance of a collision. In a test with 500 rows you will never see it.`],
 ['ck', { k: 'choice', q: R`You need random IDs for up to 1 million objects, and the chance of any collision should be below one in a million. How many random bits?`, o: [
  [R`40 bits, because $2^{40}$ is a million times a million`, false, R`Then $n^2/(2N) = 10^{12}/(2.2 \times 10^{12}) = 0.45$. A collision is likely. You counted IDs and not pairs.`],
  [R`About 60 bits`, true, R`$n^2/(2N) = 10^{12} / (2.3 \times 10^{18}) \approx 4 \times 10^{-7}$. Below one in a million.`],
  [R`At least 122 bits, as in a UUID`, false, R`This is more than enough, but not necessary.`]],
  hint: R`You need $N \gt n^2 / (2 \times 10^{-6})$.`, sol: R`$N \gt 10^{12} / (2 \times 10^{-6}) = 5 \times 10^{17}$, which is about $2^{59}$. So 59 or 60 bits.` }],
 ['ck', { k: 'num', q: R`Random codes are drawn from $N = 1{,}000{,}000$ values. You draw 200 codes. Use $n^2/(2N)$ to estimate the chance of a collision, in percent.`, a: 2, l: 'percent', hint: R`$200^2 = 40{,}000$`, sol: R`$40{,}000 / 2{,}000{,}000 = 0.02 = 2\%$. Only 0.02% of the codes are used, and yet 1 in 50 such lists has a pair.`, miss: [[0.02, R`That is the fraction. In percent it is 2.`]] }]
]},

{ id: 'l4', lv: 2, title: 'Time + worker + counter in 64 bits', goal: 'Pack and unpack a Snowflake-style ID, and read its limits from the bit widths.', b: [
 ['p', R`UUIDs are long and have no order. In 2010 Twitter needed IDs that fit into 64 bits, can be made on many machines without asking, and are roughly sorted by time. Their answer is called <b>Snowflake</b>, and most ID generators since then are variations of it.`],
 ['an', R`A bakery with several counters prints on each slip: the minute, the number of the counter, and a running number that starts again every minute. “14:05 / counter 3 / number 7.” No counter has to speak to another, and no two slips are equal, as long as the counters have different numbers and the clocks do not go backwards.`],
 ['rule', 'The classic layout', R`<table class="t"><thead><tr><th>Part</th><th>Bits</th><th>Values</th><th>Limit</th></tr></thead><tbody>
<tr><td>Sign, always 0</td><td>1</td><td>1</td><td>Keeps the number positive</td></tr>
<tr><td>Milliseconds since a chosen start (the <b>epoch</b>)</td><td>41</td><td>2.2 trillion</td><td>69.7 years</td></tr>
<tr><td>Worker number</td><td>10</td><td>1,024</td><td>1,024 generators at the same time</td></tr>
<tr><td>Sequence inside the millisecond</td><td>12</td><td>4,096</td><td>4,096 IDs per ms and worker</td></tr></tbody></table>
<code>id = (ms &lt;&lt; 22) | (worker &lt;&lt; 12) | sequence</code>`],
 ['viz', 's04_bits', 'Move bits from the sequence to the worker number. Which limit falls and which one grows? Watch the finished ID at the bottom.'],
 ['ex', 'Build one by hand', R`1,000 ms after the epoch, worker 5 makes its fourth ID in this millisecond (sequence 3).`, [
  R`The time moves 22 places to the left: $1{,}000 \times 2^{22} = 4{,}194{,}304{,}000$.`,
  R`The worker moves 12 places: $5 \times 2^{12} = 20{,}480$.`,
  R`The sequence is added: 3.`,
  R`ID $= 4{,}194{,}304{,}000 + 20{,}480 + 3 = 4{,}194{,}324{,}483$.`,
  R`Check backwards: divide by $2^{22}$ and drop the rest: 1,000 ✓ The rest is 20,483. Divided by 4,096: 5, rest 3 ✓`]],
 ['p', R`The time is in the highest bits, so a larger ID is (roughly) a younger one. You can also calculate in the other direction: “all orders since midnight” is <code>id ≥ (midnight_ms &lt;&lt; 22)</code>. No extra date index is needed.`],
 ['p', R`Choose the epoch when the system starts, not 1970. With 1970, 41 bits end in 2039. Twitter’s begins in November 2010 and Discord’s in January 2015. Once IDs exist, the epoch can never change. Write it into the code <i>and</i> the documentation.`],
 ['trap', R`Sending these IDs to a web browser as a JSON number. JavaScript stores numbers exactly only up to $2^{53}$. A Snowflake ID passes this limit after 25 days ($2^{53}/2^{22} = 2^{31}$ ms). The ID <code>1258291200000020483</code> arrives as <code>1258291200000020480</code>, which is another ticket. Send IDs as <b>text</b>.`],
 ['ck', { k: 'num', q: R`An ID uses 22 bits below the time: 10 for the worker, 12 for the sequence. The ID is $1{,}048{,}612{,}871$. How many milliseconds after the epoch was it made? ($2^{22} = 4{,}194{,}304$)`, a: 250, l: 'ms', hint: R`Divide by $2^{22}$ and drop the rest.`, sol: R`$1{,}048{,}612{,}871 / 4{,}194{,}304 = 250.009$, so 250 ms. The rest is 36,871: worker 9 ($9 \times 4{,}096 = 36{,}864$), sequence 7.` }],
 ['ck', { k: 'choice', q: R`You have at most 60 generators, but each must make 20,000 IDs per millisecond. How do you divide the 22 low bits?`, o: [
  [R`10 bits worker, 12 bits sequence, as usual`, false, R`12 bits allow 4,096 per millisecond. You need 20,000.`],
  [R`6 bits worker, 16 bits sequence`, true, R`$2^6 = 64$ workers and $2^{16} = 65{,}536$ IDs per millisecond. Both fit, though 64 leaves little room to grow. 7 + 15 is also possible (128 workers, 32,768).`],
  [R`8 bits worker, 14 bits sequence`, false, R`$2^{14} = 16{,}384$ is below 20,000.`]],
  hint: R`$2^{14} = 16{,}384$, $2^{15} = 32{,}768$`, sol: R`The sequence needs at least 15 bits, and the workers need at least 6. So 6 + 16 or 7 + 15.` }]
]},

{ id: 'l5', lv: 3, title: 'UUIDs, and why the order of keys costs disk reads', goal: 'Compare UUID version 4, version 7, ObjectId and Snowflake, and explain index locality.', b: [
 ['p', R`A <b>UUID</b> (universally unique identifier) has 128 bits, usually written as 32 hexadecimal characters with dashes. Six bits say which version it is. <b>Version 4</b> fills the other 122 bits with random numbers. <b>Version 7</b> (standardised in RFC 9562, 2024) starts with 48 bits of time in milliseconds, followed by 74 random bits.`],
 ['p', R`Both are unique enough. Why does the time in front matter? Because of the index. Databases keep the primary key in a <b>B-tree</b>: a sorted tree with pages of about 8 KB (Workbook 07 builds one). A new key goes to its sorted place.`],
 ['an', R`A library puts new books on the shelf by title. Each book goes to a random place in the building, and you walk to a different room every time. If you sort by date of arrival, all new books go to the end of the last shelf. You stand there and put down one after the other.`],
 ['viz', 's04_btree', 'Run random keys first and count the pages touched. Start again with time-ordered keys. Compare “pages touched lately” and how full the pages are.'],
 ['ex', 'What it costs', R`A table has 100 million rows. Each index entry takes about 32 bytes. The database has 1 GB of memory for this index.`, [
  R`Random keys: pages split at random places and are on average about 69% full. Size: $100 \times 10^6 \times 32 / 0.69 = 4.6$ GB.`,
  R`1 GB of 4.6 GB is in memory, so about 78% of all inserts need a page that is not there: a disk read before every such write.`,
  R`At 10,000 inserts per second: 7,800 random reads per second, only for one index.`,
  R`Time-ordered keys: all inserts go to the last page, which is always in memory. About 0 reads, and the pages are nearly full.`,
  R`Check: this is a cost of the <i>index</i>. The IDs themselves are equally unique ✓`]],
 ['rule', 'Four families', R`<table class="t"><thead><tr><th>ID</th><th>Size</th><th>Sorted by time</th><th>Asks somebody</th><th>Tells a stranger</th></tr></thead><tbody>
<tr><td>UUID v4</td><td>16 bytes</td><td>No</td><td>Never</td><td>Nothing</td></tr>
<tr><td>UUID v7</td><td>16 bytes</td><td>To the ms</td><td>Never</td><td>When it was made</td></tr>
<tr><td>ObjectId (MongoDB)</td><td>12 bytes: 4 time (seconds), 5 random per process, 3 counter</td><td>To the second</td><td>Never</td><td>When, and by which process</td></tr>
<tr><td>Snowflake</td><td>8 bytes</td><td>To the ms</td><td>Once, for the worker number</td><td>When, where, and about how many</td></tr></tbody></table>`],
 ['p', R`Inside one millisecond, two UUIDs of version 7 are in random order, unless the generator takes care. PostgreSQL 18 has a function <code>uuidv7()</code> that uses 12 of the random bits for a finer time, so IDs from one connection always grow.`],
 ['p', R`And the other side, from Unit 5: if the ID also chooses the shard <b>by range</b>, growing IDs send everything to the last shard. With hash partitioning this is no problem: the hash spreads the IDs over the shards, and inside each shard they still arrive in growing order. That is the best combination.`],
 ['trap', R`Storing a UUID as text. 36 characters instead of 16 bytes, in the table, in every index and in every table that points to it. With 100 million rows and four copies this is 8 GB of dashes and hexadecimal digits. Use the database’s <code>uuid</code> type or 16 raw bytes.`],
 ['ck', { k: 'choice', q: R`A table with random UUID keys was fast with 5 million rows and is slow with 500 million. The processor is idle, the disk is busy. What happened?`, o: [
  [R`Random UUIDs collide more often in a big table, and the database repeats the inserts`, false, R`With 122 bits there is no collision to find in a lifetime.`],
  [R`The index no longer fits into memory, and each insert touches a random page`, true, R`While everything was in memory, random places cost nothing. Now most inserts wait for a disk read.`],
  [R`Generating 122 random bits takes longer when many IDs exist`, false, R`The generator does not know how many exist.`]],
  hint: R`What was different while the index was small?`, sol: R`The working set is the whole index. For new rows use a time-ordered key. Old rows can keep their IDs, because the column can hold both versions.` }],
 ['ck', { k: 'choice', q: R`Which ID do you give to a public “reset your password” link?`, o: [
  [R`A Snowflake ID, because it is short`, false, R`Its parts can be guessed: the time, a small worker number, a small counter.`],
  [R`At least 128 random bits from a cryptographic generator, stored only as a hash, with an end time`, true, R`This is a secret and not a name. It must not contain structure, and a thief of the database should not be able to use it.`],
  [R`UUID version 7, because it is random and sorted`, false, R`74 random bits are many, but the order is worth nothing here, and the standard advises against using UUIDs as a secret key.`]],
  hint: R`Is it a name or a key to a door?`, sol: R`Names and secrets have opposite needs. For a secret use only randomness, plus a short life and one single use.` }]
]},

{ id: 'l6', lv: 3, title: 'When the clock goes backwards', goal: 'Handle the three failures of a time-based generator: clock steps, a full sequence, and two workers with one number.', b: [
 ['p', R`A Snowflake generator trusts that time never repeats. But computer clocks are corrected over the network by a protocol called <b>NTP</b>. A clock that is 80 ms ahead may be set back by 80 ms. For 80 ms the generator lives through the past again, with the same worker number, and starts the sequence at 0 again. Every ID it makes may exist already.`],
 ['viz', 's04_gen', 'Go through three situations. In the third, find the line that prevents the duplicate.'],
 ['rule', 'A careful generator', R`Remember <code>last</code>, the largest time used so far.<br>• <b>now &gt; last</b>: use now, sequence 0.<br>• <b>now = last</b>: sequence + 1. If the sequence is full, wait for the next millisecond.<br>• <b>now &lt; last</b> (clock went back): for a few ms, wait, or go on with <code>last</code> and the next sequence number. For a large step, stop and raise an alarm.<br>• <b>After a restart</b>, <code>last</code> is forgotten. So store on disk a time that you will not pass (“up to 12:00:05”), renew it every few seconds, and start after it.`],
 ['p', R`Prefer clocks that are <b>slowed down</b> a little instead of set back. NTP programs can do this for small errors. But do not rely on it: a virtual machine that was paused, moved or restored from a snapshot can jump by seconds.`],
 ['p', R`The second danger is a <b>doubled worker number</b>. Ten bits were filled from the last part of the IP address, and two data centers use the same addresses. Or a new container starts with worker number 7 while the old one still runs. Now two machines produce the same IDs whenever they work in the same millisecond with the same sequence number.`],
 ['viz', 's04_twin', 'The old worker sleeps and wakes up. First the usual way, then the way with a time limit inside the ID.'],
 ['rule', 'Worker numbers are leased', R`Get the worker number from a coordination service (Workbook 06) as a <b>lease</b>: “number 7 is yours until 12:00:30”. Renew it in time. And then the important part:<br><br><b>Never make an ID whose own timestamp lies outside your lease.</b> The check uses the time that goes <i>into the ID</i>. The next owner of number 7 only makes IDs with timestamps after 12:00:30. The two periods do not overlap, so the IDs can never be equal, even if the old worker slept for an hour between the check and the sending.`],
 ['ex', 'How likely is a duplicate without this?', R`Two workers have the same number by accident. Each makes 200 IDs per second, at random moments, and the sequence starts at 0 in each new millisecond. How often do they collide?`, [
  R`A worker is active in about $200/1000 = 20\%$ of all milliseconds, nearly always with sequence 0.`,
  R`Both are active in the same millisecond in $0.2 \times 0.2 = 4\%$ of all milliseconds.`,
  R`That is <b>40 duplicates per second</b>.`,
  R`Check: compare with random IDs, where one duplicate in a lifetime is unlikely. Structure is only safe while its rules are kept ✓`]],
 ['trap', R`Testing uniqueness with one generator in one process. All real failures need two machines, a restart or a jumping clock. Write tests with a fake clock that jumps back, stands still, and leaps ahead. The lab does this: <code>python3 lab.py snowflake</code>.`],
 ['ck', { k: 'choice', q: R`The sequence has 12 bits. In one millisecond a worker is asked for the 4,097th ID. What must it do?`, o: [
  [R`Start the sequence again at 0 in the same millisecond`, false, R`This repeats the first ID of this millisecond.`],
  [R`Wait until the next millisecond and start at 0`, true, R`At most 1 ms of delay, and no duplicate.`],
  [R`Let the sequence grow into the bits of the worker number`, false, R`4,096 would add 1 to the worker number, and the ID would belong to the neighbour.`]],
  hint: R`Which values has this millisecond already used?`, sol: R`All 4,096 values are used. Waiting is the only safe way. If it happens often, use more workers or more sequence bits.` }],
 ['ck', { k: 'choice', q: R`A generator is killed at 10:00:00.500, and a new one starts on the same machine with the same worker number at 10:00:00.700. NTP has just moved the clock back to 10:00:00.300. The program checks <code>now &lt; last</code>. Is that enough?`, o: [
  [R`Yes, the check finds that the clock went back`, false, R`The new process has no <code>last</code>. It was in the memory of the old one.`],
  [R`No, because <code>last</code> was lost with the old process`, true, R`It must be stored outside the process, or the new one must wait longer than any possible step back.`],
  [R`No, because a killed process cannot be started with the same worker number`, false, R`That is allowed, if both use different times.`]],
  hint: R`Where does the value of <code>last</code> live?`, sol: R`Save an upper limit ahead of time (“I will not use times after 10:00:03”). The new process reads it and starts after 10:00:03, whatever the clock says.` }]
]},

{ id: 'l7', lv: 3, title: 'A bigger ID is not always a later event', goal: 'Say which orders an ID can and cannot give you, and repair the most common mistake with replies and last-write-wins.', b: [
 ['p', R`Ana asks in a chat: “Is the 9 o’clock bus running?” Ben answers: “Yes.” The app sorts by ID. On the screen, Ben’s “Yes” stands <b>above</b> the question. Both IDs are correct, unique and time-based. What happened?`],
 ['viz', 's04_skew', 'The clock of server A is 40 ms ahead. Compare the order of the events with the order of the numbers.'],
 ['p', R`Each server uses its own clock. Good clocks in a data center differ by about a millisecond, and bad ones by 100 ms or more. If the answer comes 25 ms after the question and the clocks differ by 40 ms, the order is reversed. There is no global “now”.`],
 ['rule', 'Four different orders', R`<table class="t"><thead><tr><th>Order</th><th>Question</th><th>What gives it</th></tr></thead><tbody>
<tr><td>Rough time</td><td>What is newest, give or take a second?</td><td>Snowflake, UUID v7</td></tr>
<tr><td>Commit order in one database</td><td>What became visible first?</td><td>The change log of this database</td></tr>
<tr><td>Cause and effect</td><td>Could this event have known of that one?</td><td>Logical clocks, “after message X” (Workbook 06)</td></tr>
<tr><td>One order for all</td><td>Which bid came first?</td><td>One place that decides: a single partition or leader</td></tr></tbody></table>`],
 ['ex', 'Repair the chat cheaply', R`A reply knows the ID of the message that it answers. How do we make sure that it gets a larger ID?`, [
  R`The question has the time 10:00:00.140 in its ID (server A, 40 ms ahead).`,
  R`Server B wants to make the ID of the answer. Its own clock says 10:00:00.125.`,
  R`Rule: <code>time = max(own clock, time in the parent’s ID + 1 ms)</code>. So B uses .141.`,
  R`Now $.141 \gt .140$, and the answer is sorted after the question.`,
  R`Check the price: B is 16 ms ahead of its own clock for this one ID, nobody notices ✓ This is the main idea of a <b>hybrid logical clock</b>. Limit the jump, so that one broken clock far in the future cannot pull all others with it.`]],
 ['p', R`The same problem is dangerous when time <b>decides</b> something. “Last write wins” means: of two values, keep the one with the larger timestamp. If a server is 5 seconds ahead, then its writes beat all others for 5 seconds. A user corrects an address, sees “saved”, and the correction disappears, because it carries a smaller time than the old value.`],
 ['trap', R`Measuring a duration with the wall clock: <code>end − start</code> may be negative after a correction. Use the machine’s <b>monotonic clock</b> for durations and timeouts. It only goes forward, but its value means nothing on another machine. On 1 January 2017 a leap second made such a difference negative in Cloudflare’s DNS software, and part of it stopped with an error.`],
 ['ck', { k: 'choice', q: R`An auction: “the highest bid wins, and of two equal bids the earlier one”. Bids arrive on 20 servers. May you decide “earlier” by Snowflake IDs?`, o: [
  [R`Yes, they are sorted by time to the millisecond`, false, R`To the millisecond of 20 different clocks. A server that runs ahead makes its bidders lose.`],
  [R`No. Send all bids for one item to one partition, and let the order of arrival there decide`, true, R`One place, one order. The rule “earlier = arrived first at the auction’s partition” is clear and can be proven.`],
  [R`Yes, if all servers use NTP`, false, R`NTP makes the differences small. It does not remove them, and money depends on it.`]],
  hint: R`Who sees all bids for this item?`, sol: R`For a decision, use one place that sees everything. Time-based IDs are good for display and rough sorting.` }],
 ['ck', { k: 'num', q: R`Two servers’ clocks differ by up to 30 ms in either direction from true time. Event Y happens after event X, on another server. How many ms must lie between them at least, so that Y surely gets the larger timestamp?`, a: 60, l: 'ms (just above)', hint: R`Worst case: X’s clock is ahead and Y’s clock is behind.`, sol: R`X can be 30 ms too late in its stamp, and Y 30 ms too early. So more than 60 ms must lie between them. Google’s Spanner uses the same reasoning: it waits out the uncertainty before it reports a commit.`, miss: [[30, R`Both clocks can be wrong, in opposite directions.`]] }]
]},

{ id: 'l8', lv: 2, title: 'Short codes for people', goal: 'Turn a number into a short base62 code, and choose between counting, random codes and a scrambled counter.', b: [
 ['p', R`Nobody types <code>4194324483</code> from a poster. A short link or a parcel code should have few characters. The trick is to use more symbols per place. With digits and both cases of letters there are $10 + 26 + 26 = 62$ symbols: <b>base62</b>.`],
 ['rule', 'How many codes?', R`$L$ characters of base62 give $62^L$ codes.<br><table class="t"><thead><tr><th>Length</th><th>Codes</th></tr></thead><tbody><tr><td>4</td><td>14.8 million</td></tr><tr><td>5</td><td>916 million</td></tr><tr><td>6</td><td>56.8 billion</td></tr><tr><td>7</td><td>3.52 trillion</td></tr><tr><td>11</td><td>more than any 64-bit number</td></tr></tbody></table>`],
 ['viz', 's04_b62', 'Follow 125,000 through the loop. Why must the characters be reversed at the end?'],
 ['p', R`Base62 only changes the clothes of a number. It does not make it unique, random or secret. So where does the number come from?`],
 ['rule', 'Three sources', R`<b>Count up</b> and write the counter in base62. Never a collision, shortest codes. But <code>WW8</code> is followed by <code>WW9</code>, so everybody can read the neighbours and see your sales numbers.<br><br><b>Draw at random</b> and check with a unique index. Not guessable if there are far more codes than links. If a share $f$ of all codes is used, a draw succeeds with chance $1-f$, so you need on average $\frac{1}{1-f}$ draws.<br><br><b>Count and scramble</b>: <code>code = (n × a + b) mod M</code>, where $a$ and $M$ have no common factor. Each $n$ gives a different code, so there is no collision and no visible order. It is not a secret: whoever knows $a$, $b$ and $M$ can undo it.`],
 ['ex', 'Scramble with two digits', R`$M = 100$, $a = 37$, $b = 11$. Which codes do the tickets 1 to 4 get? Can two tickets get the same code?`, [
  R`1: $37 + 11 = 48$. 2: $74 + 11 = 85$. 3: $111 + 11 = 122 \to 22$. 4: $148 + 11 = 159 \to 59$.`,
  R`No order is visible: 48, 85, 22, 59.`,
  R`Suppose $n$ and $m$ get the same code. Then $37(n - m)$ is divisible by 100.`,
  R`37 and 100 have no common factor, so $n - m$ itself is divisible by 100. For $n, m$ between 0 and 99 this means $n = m$.`,
  R`Check: all 100 inputs give 100 different codes ✓ With $a = 35$ it would fail: 0 and 20 both give 11.`]],
 ['p', R`For codes that people read aloud or type, leave out signs that look alike: 0 and O, 1, l and I. One common choice is Crockford’s base32: digits and capital letters without I, L, O and U. Eight characters give 1.1 trillion codes. Add a check character, so that one wrong letter is noticed immediately.`],
 ['trap', R`“We hash the long address and take the first 7 characters, so the same address always gets the same code.” Two <i>different</i> addresses may get the same code. By the birthday estimate, with $62^7$ codes this has a 50% chance at about 2.2 million addresses. You still need the unique index and a plan for the second one, for example hashing again with a counter added.`],
 ['ck', { k: 'num', q: R`80% of all codes of a certain length are used. How many random draws do you need on average until you find a free one?`, a: 5, l: 'draws', hint: R`$1/(1-f)$`, sol: R`$1/(1 - 0.8) = 5$. Each draw is one question to the database. Add one more character long before this point: the share falls to $0.8/62 = 1.3\%$.` }],
 ['ck', { k: 'choice', q: R`You expect 100 million links per year for 10 years, with random codes, and at most 10% of the codes should be used at the end. How long must the codes be?`, o: [
  [R`5 characters`, false, R`916 million codes for one billion links. They do not even fit.`],
  [R`6 characters`, true, R`$10^9 / 56.8 \times 10^9 = 1.8\%$ used.`],
  [R`7 characters`, false, R`This also works (0.03%), but one character less is enough for this requirement.`]],
  hint: R`How many links after ten years?`, sol: R`One billion links. With 6 characters 1.8% of the codes are used, so nearly every draw succeeds. If guessing must be hopeless, take 7 or more: with 6, one guess in 57 hits a real link.` }]
]},

{ id: 'l9', lv: 3, title: 'What your IDs tell a stranger', goal: 'Estimate business numbers from visible IDs, and separate hard-to-guess names from permission.', b: [
 ['p', R`You buy a bus ticket on Monday and get number 10,412. A week later you buy another one: 13,212. You now know that the company sells about 400 tickets per day. Its competitors know it too. All that was needed were two tickets.`],
 ['p', R`In the Second World War, statisticians estimated the monthly production of tanks from the serial numbers on captured ones, and were much closer to the truth than the spies. The calculation is so simple that you can do it in your head.`],
 ['rule', 'The tank estimate', R`Numbers run from 1 to an unknown $N$. You see $k$ of them at random, and the largest is $m$. The best simple estimate is
$$\hat N = m\left(1 + \frac1k\right) - 1.$$
In words: the largest number, plus the average gap between the ones you saw.`],
 ['viz', 's04_tank', 'Draw a few serial numbers. How close is the estimate with 5 samples, and with 15?'],
 ['ex', 'Try it', R`You see the invoice numbers 14, 60, 22, 47 and 35. How many invoices are there?`, [
  R`$k = 5$ and $m = 60$.`,
  R`$60 \times (1 + 0.2) = 72$, and minus 1 gives 71.`,
  R`Why not 60? It would be a strange accident if you had caught exactly the last one.`,
  R`Check: with 60 numbers seen from 60 the formula gives $60 + 1 - 1 = 60$ ✓`]],
 ['p', R`Much worse than counting is <b>walking</b>: open <code>/invoice/60</code>, then 61, then 62. If the server shows each invoice to everybody who knows the number, your whole customer list is public. This mistake has the name <b>insecure direct object reference</b> and is among the most common security holes on the web.`],
 ['rule', 'Three separate tools', R`<b>1. Permission check on every request</b>: “may <i>this user</i> see invoice 61?” This is the real lock. Nothing replaces it.<br><b>2. Hard-to-guess public IDs</b> (UUID v4 or long random codes): a second wall, and they hide your business numbers.<br><b>3. Limits</b>: a client that asks for 500 missing invoices per minute is not a customer.`],
 ['p', R`A common design has two IDs in each row: a small growing one inside (joins, indexes, sorting) and a random one outside (links, public interfaces). Never show the inner one.`],
 ['trap', R`Believing that a Snowflake ID is hard to guess because it has 19 digits. If an attacker knows the second in which a ticket was made, and you have 4 workers with low traffic, there are about $1{,}000 \times 4 = 4{,}000$ candidates. At 100 tries per second this takes 40 seconds.`],
 ['ck', { k: 'num', q: R`You see 4 parcel numbers from one day, counted from 1 each morning. The largest is 1,200. Estimate the number of parcels.`, a: 1499, l: 'parcels', hint: R`$m(1 + 1/k) - 1$`, sol: R`$1{,}200 \times 1.25 - 1 = 1{,}499$.` }],
 ['ck', { k: 'choice', q: R`Invoices now have random UUIDs in their links. A tester opens the link of another customer’s invoice, taken from an old email, and sees the invoice. What is missing?`, o: [
  [R`A longer random ID`, false, R`The tester did not guess anything. The link was simply known.`],
  [R`A check on the server that the logged-in user owns this invoice`, true, R`Links travel: in emails, browser histories and logs. Knowing a name must not mean having permission.`],
  [R`Encryption of the ID inside the link`, false, R`The encrypted text would be just another link that works for everybody.`]],
  hint: R`Did the tester guess, or know?`, sol: R`Random IDs stop guessing. Only the permission check stops people who know the link. For links that are meant to work without login, use a secret with an end date, and be aware that everyone who has it can use it.` }]
]},

{ id: 'l10', lv: 4, title: 'Collisions: the proof and the small print', goal: 'Derive the birthday bound, tell “any collision” from “the next one collides”, and find the hidden assumption.', b: [
 ['p', R`You used $1 - e^{-n^2/2N}$. Where does it come from, how exact is it, and when is it plainly false? In an interview, the third question separates people who know the formula from people who understand it.`],
 ['ex', 'The derivation', R`Draw $n$ values from $N$, one after the other, each equally likely.`, [
  R`The second must avoid 1 value, the third 2 values, and so on. So $P(\text{no collision}) = \prod_{i=1}^{n-1}\left(1 - \frac{i}{N}\right)$. This is exact.`,
  R`Use $1 - x \le e^{-x}$ for each factor: $P(\text{none}) \le \exp\left(-\frac{1 + 2 + \dots + (n-1)}{N}\right) = \exp\left(-\frac{n(n-1)}{2N}\right)$.`,
  R`So $P(\text{collision}) \ge 1 - e^{-n(n-1)/2N}$.`,
  R`From the other side: there are $n(n-1)/2$ pairs, and each is equal with chance $1/N$. The chance that at least one is equal is at most the sum: $P(\text{collision}) \le \frac{n(n-1)}{2N}$.`,
  R`For small values both sides are almost equal, so the estimate is squeezed between them. ∎`,
  R`Check with 23 people and 365 days: exact 50.7%, lower bound $1 - e^{-253/365} = 50.0\%$, upper bound $253/365 = 69\%$ ✓`]],
 ['rule', 'Two questions that sound the same', R`<b>Is there any collision among my $n$ IDs?</b> About $n^2 / 2N$.<br><b>Will the next ID collide with an existing one?</b> Only $n / N$.<br><br>With one billion random 64-bit IDs the first is 2.7%, and the second is $5 \times 10^{-11}$. The first tells you if the design is safe. The second tells you how often a unique index will ask you to try again.`],
 ['viz', 's04_draws', 'Draw random IDs from a small space until two are equal. Repeat it, and compare the average with the rule 1.25 √N.'],
 ['p', R`Now an extreme question: which is safer, version 4 or version 7? Version 7 has only 74 random bits, but IDs from different milliseconds can never be equal. Suppose 1 million IDs per second for a year.`],
 ['ex', 'Version 4 against version 7', R`$10^6$ IDs per second, one year is $3.16 \times 10^{10}$ ms.`, [
  R`<b>Version 4:</b> $n = 3.16 \times 10^{13}$ and $N = 2^{122} = 5.3 \times 10^{36}$. $n^2/2N \approx 9 \times 10^{-11}$.`,
  R`<b>Version 7:</b> 1,000 IDs in each ms. In one ms: $1000^2 / (2 \times 2^{74}) = 2.6 \times 10^{-17}$.`,
  R`Times $3.16 \times 10^{10}$ ms per year: $8 \times 10^{-7}$.`,
  R`So version 7 is about 9,000 times more likely to collide, and still under one in a million per year.`,
  R`Check the reason: the time separates IDs of different milliseconds, but it takes away 48 bits of randomness inside one ✓ Both are safe. The numbers are different.`]],
 ['p', R`The formula assumes that every value is <b>equally likely</b> and that draws are <b>independent</b>. Real failures come from here. Cloned virtual machines start with the same state of the random generator and produce the same “random” IDs. A program seeds its generator with the current second, so all programs started in this second give the same sequence. A generator with a 32-bit seed can produce only 4.3 billion different sequences: with 77,000 processes you have a 50% chance that two are identical, whatever the length of the ID.`],
 ['trap', R`Saying “UUIDs cannot collide, so we need no unique index”. The index does not protect against bad luck. It protects against bugs: a copied file, a retry, a cloned machine, a test that fixes the seed. A primary key gives you this protection for free.`],
 ['ck', { k: 'num', q: R`1,000,000 of 100,000,000 possible codes are used. In how many percent of all draws does the next random code hit a used one?`, a: 1, l: 'percent', hint: R`This is the second question: $n/N$.`, sol: R`$10^6/10^8 = 1\%$. By contrast, “any collision among the million” would be certain: $n^2/2N = 5{,}000$ expected pairs.` }],
 ['ck', { k: 'choice', q: R`A company sees duplicate “version 4 UUIDs” in its logs, about once a week, with only 50 million IDs. What is the best explanation?`, o: [
  [R`Rare bad luck; with enough companies it happens to somebody`, false, R`$n^2/2N \approx 2 \times 10^{-22}$. Once a week is out of the question.`],
  [R`The generators are not independent: a weak or repeated seed, cloned machines, or a request that was sent twice`, true, R`When something with a chance of $10^{-22}$ happens every week, the assumption is false and not the arithmetic.`],
  [R`122 bits are too few for 50 million IDs`, false, R`Trouble would begin near $2^{61}$ IDs, two billion billion.`]],
  hint: R`Compute the expected chance first.`, sol: R`Look at which machines made the pairs. The same image or container start time suggests a seed problem. The same content suggests a retry.` }]
]},

{ id: 'l11', lv: 4, title: 'One million IDs per second, for fifty years', goal: 'Budget the bits of an ID, survive leap seconds and broken clocks, and defend the design in an interview.', b: [
 ['p', R`“Design a service that creates one million unique, roughly sorted 64-bit IDs per second.” This is a classic interview question. The weak answer draws the Snowflake layout from memory. The strong answer treats the 63 bits as a <b>budget</b> and explains what each bit buys.`],
 ['rule', 'The bit budget', R`One bit is lost to the sign, so
$$T + W + S = 63.$$
• $T$ bits of time with a tick of length $\tau$: life $= 2^T \tau$.<br>• $W$ bits of worker number: $2^W$ generators, counting those that are just being replaced.<br>• $S$ bits of sequence: $2^S / \tau$ IDs per second and worker.<br><br>One bit more in one part halves another. A longer tick (10 ms) gives time and sequence more room and makes the order coarser.`],
 ['ex', 'Spend the budget', R`1,000,000 IDs per second in total, peaks of 5 times that, 50 years, 300 app servers that all want to generate locally.`, [
  R`Life: 50 years $= 1.58 \times 10^{12}$ ms. $2^{40} = 1.10 \times 10^{12}$ is too little, $2^{41} = 2.20 \times 10^{12}$ gives 69.7 years. $T = 41$.`,
  R`Workers: 300 servers, twice during a rollout, plus reserve. $2^{10} = 1{,}024$. $W = 10$.`,
  R`Left for the sequence: $63 - 41 - 10 = 12$ bits, 4,096 per ms and worker.`,
  R`Needed: 5,000 per ms in the peak over 300 servers, about 17 per ms and server. 4,096 is 240 times more than needed.`,
  R`So one could move bits: $W = 13$ (8,192 workers) and $S = 9$ (512 per ms). This also makes accidents with worker numbers less likely.`,
  R`Check the sum: $41 + 13 + 9 = 63$ ✓`]],
 ['p', R`Notice what is <b>not</b> hard here: the rate. One laptop can count to a million in well under a second. Hard is everything around it: giving out worker numbers, clocks, restarts, and the network call if you make a central service. So prefer a <b>library</b> inside each app server over a service. A call to a service costs about 0.5 ms, while the library needs less than a microsecond. If you need a service (many languages, strict control), let it give out <b>blocks</b>, not single IDs.`],
 ['rule', 'Leap seconds', R`The Earth does not turn evenly, so 27 <b>leap seconds</b> were added to world time between 1972 and the end of 2016. Unix time has no place for them: at such a moment a clock shows the same second twice, or is set back. For a generator this is a clock that goes backwards by 1,000 ms.<br><br>Large providers <b>smear</b> it: they run their clocks a tiny bit slower for 24 hours. Never mix smeared and normal time sources in one system: they differ by up to half a second or more during that day.<br><br>In October 2026 the responsible conference (CGPM) decided to end this practice from May 2027 and to allow a larger difference instead. The clock step from NTP, virtual machines and human mistakes will remain, so keep the protection.`],
 ['p', R`What about the end, 69.7 years later? The time field overflows into the sign bit, IDs become negative and sort before all others. Nobody in your team will be there. So the end date belongs into the documentation, and an alarm belongs at 90% of the range. With a careless choice it comes earlier: 41 bits counted from 1970 end in September 2039.`],
 ['viz', 's04_idservice', 'Now a complete interview question. Answer each part aloud or in writing before you open the model answer.'],
 ['trap', R`Promising “strictly increasing” IDs over all machines. Workers do not talk to each other, so within the clock difference the order is mixed. Say “sorted to within the clock skew, some milliseconds”, and ask what the order is needed for. If it is needed for correctness, you need one sequencer per group (per chat, per account), not one for the world.`],
 ['ck', { k: 'num', q: R`Ticks of 10 ms, 63 bits, 14 bits for workers and 10 bits for the sequence. How many bits are left for the time?`, a: 39, l: 'bits', hint: R`The three parts add up to 63.`, sol: R`$63 - 14 - 10 = 39$ bits. $2^{39} \times 10$ ms = 174 years. Each worker can make $1{,}024$ IDs per 10 ms, about 100,000 per second.` }],
 ['ck', { k: 'choice', q: R`Your generator library needs a worker number, and the coordination service that gives them out is down for 20 minutes. What should happen?`, o: [
  [R`Running workers go on until their lease ends; new workers cannot start generating`, true, R`This is why leases should be long, some hours, and why they are renewed early. Creation of IDs does not depend on the service from second to second.`],
  [R`New workers pick a random worker number and hope`, false, R`With 100 of 1,024 numbers in use, each new worker has a 10% chance of a duplicate number, and then many duplicate IDs per second.`],
  [R`All workers must stop at once, because their numbers are no longer safe`, false, R`Their leases are still valid. Stopping would turn a small problem into a full outage.`]],
  hint: R`What does a lease promise?`, sol: R`A lease is valid until its end, also when the giver is down. Plan the length: longer than the longest outage you want to survive. As a fallback for new workers, use blocks prepared earlier, or start with more servers than needed.` }]
]}
],
practice: [
 [1, R`Three ticket servers create interleaved numbers: A gives 1, 4, 7, …, B gives 2, 5, 8, …, C gives 3, 6, 9, …. Which server made ticket 1,000? What must you do to add a fourth server?`, R`Look at the remainder after division by 3.`, R`$1000 = 3 \times 333 + 1$, so server A. For a fourth server, all must change to steps of 4. Choose a number $X$ larger than every number given out so far, stop all, let A continue with $X, X+4, …$, B with $X+1$, and so on. During the change no server may still use the old step. Because this is painful, people choose a larger step at the beginning, such as 10, and leave most of the positions empty.`],
 [1, R`Write 3,844 in base62 with the alphabet 0–9, A–Z, a–z. How many different codes have at most two characters, if leading zeros do not count as a new code?`, R`$62^2 = 3{,}844$`, R`$3{,}844 = 1 \times 62^2 + 0 \times 62 + 0$, so <code>100</code>. All numbers from 0 to 3,843 have at most two characters: 3,844 codes.`],
 [2, R`Codes have 6 characters of base62. An attacker tries random codes. (a) 10 million links exist. How many tries are needed on average for one hit? (b) How many hits per day at 100 tries per second? (c) What would you change?`, R`Which share of all codes is used?`, R`(a) $56.8 \times 10^9 / 10^7 = 5{,}680$ tries. (b) $100 \times 86{,}400 / 5{,}680 \approx 1{,}521$ hits per day. That is a lot if links lead to private documents. (c) Longer codes: with 10 characters ($8.4 \times 10^{17}$ codes) a hit needs 84 billion tries. Limits per client and network. Permission checks for private things. And no pages that behave differently for “does not exist” and “not allowed”.`],
 [2, R`A UUID v7 column is the primary key of a table that is hash-partitioned over 20 shards. Is there a hot shard? Is there a hot page? Now the same table with range partitioning.`, R`Look at two levels: which shard, and which page inside the shard.`, R`Hash partitioning: the shard is chosen by the hash of the ID, so writes spread evenly. Inside each shard, the arriving IDs still grow, so each shard writes at the end of its own index: good for memory. There is one busy page per shard, which is fine up to very high rates (then threads wait for each other on this page). Range partitioning: all new IDs belong to the last range, so one shard gets everything. A complete answer names both levels.`],
 [2, R`Design a 64-bit ID for a chain of 2,000 shops. Each shop has up to 30 tills that work offline for days. A till sells at most 20 tickets per second. Life at least 100 years.`, R`Tills may not ask anybody. What identifies a till for ever?`, R`Tills: $2{,}000 \times 30 = 60{,}000$, so 16 bits (65,536), better 18 bits for replacements. Life 100 years: in units of 1 second $3.16 \times 10^9$, so 32 bits (136 years). Sequence per second: 20, so 5 bits, take 10 for safety. Sum: $18 + 32 + 10 = 60 \le 63$ ✓, 3 bits in reserve.<br>Clock: offline tills have bad clocks. Keep <code>last</code> on the till’s disk and never go back. If the clock is wrong by a day, IDs stay unique and are only sorted badly. A replaced till gets a new till number, never the old one. Store the real sale time in its own column. A weak answer uses milliseconds without thinking about the need.`],
 [3, R`An ID generator starts, reads the clock, and uses <code>last = 0</code>. Describe a sequence of events with a restart that produces a duplicate, although the clock never goes back.`, R`The clock may stand still for a moment, or two processes may overlap.`, R`(1) The old process makes an ID in millisecond 5,000 with sequence 0 and dies. A supervisor starts the new process within the same millisecond, or the machine has a coarse clock of 10 ms: time 5,000, sequence 0 again. Duplicate. (2) During a rolling update the new process starts with the same worker number <i>before</i> the old one has stopped. Both work for some seconds. Cures: wait at least one tick (better a few seconds) after the start; take the worker number as a lease; store an upper limit for the time used. The second case is the more frequent one in practice.`],
 [3, R`Someone wants shorter IDs and proposes: 32 bits of seconds + 32 random bits, without worker numbers. The system creates 2,000 IDs per second. How many collisions per day do you expect?`, R`Collisions happen only within one second. Count pairs.`, R`Per second: $2000^2/2 = 2 \times 10^6$ pairs, each equal with chance $2^{-32}$: $4.66 \times 10^{-4}$ expected collisions per second. Per day: $\times 86{,}400 = 40$. Far too many without a unique index. With a unique index and a new draw it works: 40 repeats per day are nothing. At 200,000 per second it would be 10,000 times more, 400,000 per day, still a small share ($2 \times 10^{-5}$ of the inserts), but every insert must then pass the one place that checks it. Alternative: 32 bits seconds + 12 bits worker + 20 bits sequence.`],
 [3, R`Your public interface gives Snowflake IDs as JSON numbers. A partner reports “wrong orders”. Explain the cause, compute how large the error can be today (9.5 years after the epoch), and plan the change without breaking existing clients.`, R`How far apart are neighbouring JavaScript numbers near $1.26 \times 10^{18}$?`, R`Doubles have 53 bits of precision. $1.26 \times 10^{18}$ lies between $2^{60}$ and $2^{61}$, so neighbouring values are $2^{60-52} = 256$ apart. An ID can be changed by up to 128. The low 12 bits are the sequence, so the changed ID may be another real order of the same worker and millisecond, or none.<br>Plan: add a second field <code>id_str</code> with the text, document it, tell partners, count who still uses the number (for example per API version), and offer only text in the next version. Existing clients keep working. Accept text in requests immediately. Twitter had exactly this problem and added <code>id_str</code>.`],
 [4, R`Prove that the tank estimate $m(1 + 1/k) - 1$ is right on average, when $k$ different numbers are drawn from $1 \dots N$.`, R`First find the expected value of the maximum. A symmetry argument: the $k$ numbers cut the rest into $k+1$ gaps.`, R`The $k$ drawn numbers leave $N - k$ undrawn numbers. These fall into $k+1$ groups: before the first drawn number, between neighbours, and after the last one. By symmetry each group has the same expected size, $\frac{N-k}{k+1}$.<br><br>The maximum is $m = N - (\text{size of the last group})$, so $E[m] = N - \frac{N-k}{k+1} = \frac{k(N+1)}{k+1}$.<br><br>Then $E\left[m\left(1 + \frac1k\right) - 1\right] = \frac{k+1}{k} \cdot \frac{k(N+1)}{k+1} - 1 = N$. ∎<br><br>The formula adds the average gap to the maximum: $\frac{m}{k} - 1$ is the estimated number of missing values between two neighbours.`],
 [4, R`A payment company needs IDs with these properties: 64 bits, unique in 5 regions, no information about volume or time for outsiders, good index locality inside. Is this possible with <b>one</b> ID? Propose a design and discuss its weak points.`, R`Can the inner and the outer form of the same number differ?`, R`One stored number, two views. <b>Inside:</b> a Snowflake-type ID with 3 bits for the region, sorted by time, kept in the index. <b>Outside:</b> the same 64 bits, encrypted with a block cipher for 64-bit blocks (a keyed permutation of all 64-bit numbers). A permutation gives a different output for each input, so there are no collisions. Without the key, the output looks random: no time, no volume, no neighbours. The server decrypts it at the door.<br><br>Weak points: (1) The key is now part of your data. If it is lost, all public IDs are unreadable. If it leaks, the hidden information is visible. Changing it changes all public IDs, so you need a key version (a few bits, or a prefix). (2) Every service that shows IDs must use the same conversion, and logs may mix both forms, so mark the public ones, for example <code>pay_…</code>. (3) With 64 bits, someone can still try random numbers: with $10^{10}$ payments one in $1.8 \times 10^9$ guesses decrypts to a real one. The permission check stays necessary. (4) 64-bit block ciphers are only acceptable here because we encrypt single different numbers and no long messages.<br><br>The simple alternative, a second random column, costs one more index with random inserts but has no key to manage. For most teams that is the better choice, and saying so is part of a strong answer.`]
] });
}
