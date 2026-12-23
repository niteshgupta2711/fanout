{
COURSE.push({ id: 'c3', num: '3', title: 'Numbers on the back of an envelope', blurb: 'Estimate load, storage, bandwidth and servers in minutes, and know how wrong you may be.', lessons: [

{ id: 'l1', lv: 1, title: 'Count zeros, not digits', goal: 'Multiply and divide huge numbers in your head by adding and subtracting zeros.', b: [
 ['p', R`Somebody asks: “10 million members, each with a photo of 200 KB. Does that fit on one disk?” You do not need a calculator, and you do not need to be exact. You need to know if the answer is about 2 GB, 2 TB or 2 PB, because these are three different worlds.`],
 ['rule', 'Sizes, in steps of a thousand', R`<table class="t"><thead><tr><th>Word</th><th>Zeros</th><th>Bytes</th></tr></thead><tbody>
 <tr><td>thousand</td><td>3</td><td>KB (kilobyte)</td></tr><tr><td>million</td><td>6</td><td>MB (megabyte)</td></tr><tr><td>billion</td><td>9</td><td>GB (gigabyte)</td></tr><tr><td>trillion</td><td>12</td><td>TB (terabyte)</td></tr><tr><td>quadrillion</td><td>15</td><td>PB (petabyte)</td></tr></tbody></table>
 Multiply: multiply the front digits, <b>add</b> the zeros. Divide: divide the front digits, <b>subtract</b> the zeros. A <b>byte</b> holds one plain letter.`],
 ['ex', 'The members’ photos', R`10 million members × 200 KB.`, [
   R`Front digits: $1 \cdot 2 = 2$.`,
   R`Zeros: 10 million has 7 zeros. 200 KB = 200,000 bytes, which is a 2 with 5 zeros. $7 + 5 = 12$.`,
   R`A 2 with 12 zeros: 2 trillion bytes, or 2 TB.`,
   R`Judge it: one ordinary SSD holds 2 to 8 TB. Yes, it fits on one disk.` ]],
 ['viz', 's01_zeros', 'Guess the size class of each thing. A feeling for these is worth more than any formula.'],
 ['p', R`This course uses decimal units: 1 KB = 1,000 bytes. Some tools count in steps of 1,024 and write KiB, MiB, GiB. For a terabyte the difference is 10%. An estimate does not care; an invoice might.`],
 ['p', R`Round early and hard. 86,400 becomes 100,000. 365 becomes 400 or 300. 7.9 becomes 8. You lose perhaps 20% and win the ability to think while you talk. Say “about”, and keep one digit, or two if the first is a 1.`],
 ['trap', R`False precision. “We need 11,574.07 requests per second” sounds clever and hides that the number of users was a guess. Everyone will start to believe the digits. Say “about 12,000, if my guess of 10 requests per person is right”.`],
 ['ck', { k: 'num', q: R`A game stores 500 bytes per match. Players finish 40 million matches per day. How many GB per day?`, a: 20, l: 'GB', hint: R`$5 \cdot 4 = 20$. Now the zeros: 2 and 7.`, sol: R`$500 \cdot 40{,}000{,}000 = 20{,}000{,}000{,}000$ bytes = 20 GB.`, miss: [[2, R`One zero is missing. 500 has two zeros, 40 million has seven.`], [200, R`One zero too many.`]] }],
 ['ck', { k: 'num', q: R`A storage system holds 6 TB of pictures of 300 KB each. How many <b>million</b> pictures?`, a: 20, l: 'million', hint: R`6 TB is a 6 with 12 zeros, 300 KB is a 3 with 5 zeros.`, sol: R`$6/3 = 2$ and $12 - 5 = 7$ zeros: $20{,}000{,}000$.`, miss: [[2, R`2 with 7 zeros is 20 million.`]] }]
]},

{ id: 'l2', lv: 1, title: 'From people to requests per second', goal: 'Turn a number of users into an average rate and a peak rate.', b: [
 ['p', R`“We have 10 million members!” It sounds enormous. But how many requests per second is that? Most of the 10 million have not opened the app for months. Registered people produce no load. People who do something today produce load.`],
 ['rule', 'People → rate', R`$$\text{average per second} = \frac{\text{active people per day} \times \text{actions per person}}{86{,}400}$$
 A day has 86,400 seconds. Think “about 100,000”: <b>1 million per day is about 12 per second</b>.<br>
 $\text{peak} = \text{average} \times \text{peak factor}$. First guess: 2 to 5 for daily life in one country, 10 or more when an event starts at a fixed minute.`],
 ['ex', 'Shelf for a whole country', R`10 million members, 1 in 10 active on a day, 20 requests each. Peak factor 5. And on average each member borrows one book per month.`, [
   R`Active: $10\text{M} / 10 = 1$ million per day.`,
   R`Requests: $1\text{M} \cdot 20 = 20$ million per day. Average: $20 \cdot 12 \approx 240$ per second (exactly 231).`,
   R`Peak: $231 \cdot 5 \approx 1{,}200$ per second.`,
   R`Loans: $10\text{M} / 30 \approx 333{,}000$ per day, about 4 per second. At the peak about 20.`,
   R`Look at the two results. A whole country produces 1,200 reads and 20 loans per second. One good machine can do that. “Millions of users” was never a reason for a complicated design.` ]],
 ['viz', 's01_day', 'Same number of requests per day, three shapes. Which one would you rather be on call for?'],
 ['p', R`You build for the peak and pay for it all day. So the peak factor deserves more thought than any other guess. Ask: is there a fixed moment when everybody comes? Exam results at 9:00, ticket sales, the end of a football match, the first of the month.`],
 ['trap', R`Dividing by the 8 working hours <b>and</b> multiplying by a peak factor of 5. That counts the same effect twice. Either divide by 86,400 and use a peak factor, or start from the busy hour directly (“12% of the day comes in the busiest hour”).`],
 ['ck', { k: 'num', q: R`8.64 million active people per day, 10 requests each, peak factor 4. What is the peak rate per second?`, a: 4000, l: 'requests/s', hint: R`First per day, then divide by 86,400, then the factor.`, sol: R`$86.4\text{M} / 86{,}400 = 1{,}000$ per second on average. Peak: $4{,}000$.`, miss: [[1000, R`That is the average. You build for the peak.`]] }],
 ['ck', { k: 'num', q: R`In a busy hour 9 million requests arrive, evenly spread within the hour. How many per second?`, a: 2500, l: 'requests/s', hint: R`An hour has 3,600 seconds.`, sol: R`$9{,}000{,}000 / 3{,}600 = 2{,}500$ per second.`, miss: [[104.17, R`You divided by the seconds of a day. The load comes within one hour.`]] }]
]},

{ id: 'l3', lv: 2, title: 'The work behind one request', goal: 'Multiply each request by the queries, rows, index entries and copies it causes.', b: [
 ['p', R`A team tests its database: 20,000 queries per second, wonderful. The site gets 1,200 page views per second. “We are 16 times too big!” On the first busy evening the database is at 100%. Each page view asked 18 questions, and nobody had counted them.`],
 ['p', R`A request is only the visible tip. Behind it, work multiplies. The number of small operations behind one big one is called <b>amplification</b>. If one action causes work for many receivers, such as one post for a thousand followers, people say <b>fan-out</b>.`],
 ['rule', 'Follow one action to the bottom', R`<b>Reads:</b> page views × queries per page × share that is not answered from a copy.<br><b>Writes:</b> actions × rows per action × (1 + number of indexes) × (1 + number of database copies).<br>An <b>index</b> is a sorted helper list, like the one at the end of a book. It makes finding rows fast, and it must be updated with every new row.`],
 ['viz', 's01_amp', 'Start with the numbers of Shelf. Then raise the queries per page to 20 and find a setting of the copies that brings the database back to where it was.'],
 ['ex', 'One loan, all the way down', R`One loan writes 3 rows: the loan itself, the new state of the copy, and a note “mail to send”. Each table has 3 indexes. There are 2 database copies. 20 loans per second at the peak.`, [
   R`Rows: $20 \cdot 3 = 60$ per second.`,
   R`With index entries: $60 \cdot (1 + 3) = 240$ small writes per second.`,
   R`On all three machines together: $240 \cdot 3 = 720$ per second.`,
   R`So one tap on “Borrow” causes 36 small writes. Still easy here. With 2,000 loans per second it would be 72,000, and you would start to ask which indexes are really used.` ]],
 ['p', R`Also ask which side the work is on. A system with 100 page views per loan looks “read-heavy”. If each page view also saves one line “who looked at what”, then the database sees more writes than anything else. Describe the load where it hits the disk, and only then choose a tool.`],
 ['trap', R`Forgetting the work that no user asked for: health checks every few seconds, the search engine’s robot, nightly reports, retries after errors, and the page that refreshes itself every 5 seconds in 300 forgotten browser tabs.`],
 ['ck', { k: 'num', q: R`A news site gets 800 page views per second. Each page needs 25 queries. 90% of the queries are answered from a cache. How many queries per second reach the database?`, a: 2000, l: 'queries/s', hint: R`First all queries, then the 10% that remain.`, sol: R`$800 \cdot 25 = 20{,}000$. 10% of them: $2{,}000$.`, miss: [[18000, R`That is the share the cache answers.`], [20000, R`That is before the cache.`]] }],
 ['ck', { k: 'num', q: R`A user with 5,000 followers posts a picture. The system writes one row into the feed of every follower; that table has 1 index, and besides the main machine 2 extra machines keep a copy of it. How many small writes does one post cause?`, a: 30000, l: 'writes', hint: R`Rows, then × (1 + indexes), then × (1 + copies).`, sol: R`$5{,}000 \cdot 2 \cdot 3 = 30{,}000$.`, miss: [[10000, R`Two extra copies mean three machines that write.`], [20000, R`$1 + 2 = 3$ machines, not 2.`]] }]
]},

{ id: 'l4', lv: 2, title: 'How many bytes, for how many years', goal: 'Estimate storage from rows, row size, indexes, copies and retention.', b: [
 ['p', R`“The loans table will become huge.” Will it? Let us count before we fear it.`],
 ['rule', 'Stored bytes', R`$$\text{rows per day} \times \text{days kept} \times \text{bytes per row} \times (1 + \text{index share}) \times \text{copies}$$
 Typical fields: a whole number 4 or 8 bytes, a time 8 bytes, a random identifier (UUID) 16 bytes, plain text 1 byte per letter. Add about 24 to 40 bytes that the database itself needs per row. If you know nothing better, let indexes and empty space add 100%.`],
 ['ex', 'Five years of loans', R`333,000 loans per day, kept for 5 years. One loan: member (8), copy (8), four times (32), state (2), library (4).`, [
   R`Fields: $8 + 8 + 32 + 2 + 4 = 54$ bytes. With the database’s own overhead about 90. Take 100.`,
   R`Rows: $333{,}000 \cdot 1{,}825 \text{ days} \approx 608$ million.`,
   R`Data: $608\text{M} \cdot 100\text{ B} \approx 61$ GB. With indexes about 122 GB.`,
   R`On three machines: about 365 GB.`,
   R`Judge: one copy is 122 GB. A laptop could hold five years of loans of a whole country. The fear was wrong by a factor of a hundred.` ]],
 ['viz', 's01_store', 'Move “new rows per day” to 1 B and the size to 200 B: a click log instead of loans. When does one 8 TB disk stop being enough?'],
 ['p', R`Compare with a log of all requests: 20 million per day at 300 bytes is 6 GB per day and 11 TB in five years, for one copy without indexes. The boring log is a hundred times bigger than the precious loans. This is normal. The biggest data is usually the least important, so its <b>retention</b> (how long you keep it) is the first knob to turn.`],
 ['p', R`An estimate of bytes per row is a guess until you have a table. As soon as you do, put a million realistic rows into it and look at the real size on disk, table and indexes separately. It takes ten minutes and often corrects the guess by a factor of 2 to 4.`],
 ['trap', R`Forgetting the invisible bytes: backups (often 7 to 30 of them), the database’s log of changes, temporary space while a big index is rebuilt (up to the size of the table), old versions of rows that are not cleaned up yet. Never plan to fill a database disk beyond about 70%.`],
 ['ck', { k: 'num', q: R`A parking app stores 2 million tickets per day, 150 bytes each, for 1 year (365 days). Indexes add 100%. How many GB is one copy? Round to a whole number.`, a: 219, l: 'GB', hint: R`Per day first: 300 MB.`, sol: R`$2\text{M} \cdot 150 = 300$ MB per day. $\cdot 365 = 109.5$ GB. With indexes: $219$ GB.`, miss: [[109.5, R`The indexes are missing.`], [110, R`The indexes are missing.`]] }],
 ['ck', { k: 'choice', q: R`The disk is 80% full. 5% of it are orders, 90% are detailed event logs that nobody has opened after two weeks. What do you do first?`, o: [
   [R`Split the database over several machines`, false, R`A big, hard-to-reverse step to keep data that nobody reads.`],
   [R`Agree on how long logs are needed, then delete or archive older ones`, true, R`One question to the owners of the logs may free most of the disk this week.`],
   [R`Make the order rows smaller`, false, R`Even deleting all orders would free only 5%.`]],
   hint: R`What is big, and what is it worth?`, sol: R`Retention first. Check legal duties, then expire the logs. Workbook 14 shows how to do it without hurting the running system.` }]
]},

{ id: 'l5', lv: 2, title: 'Bandwidth: bytes on the road', goal: 'Compute the traffic of a page and find the part that fills the cable.', b: [
 ['p', R`Shelf’s search page returns 20 books. The text of the answer is 10 KB. Then someone adds the covers, 30 KB each. The page now weighs 610 KB. The program and the database have the same work as before, and the network has 61 times as much.`],
 ['rule', 'Bits and bytes', R`<b>Bandwidth</b> is how much data can pass per second. Files are counted in <b>bytes</b> (B), cables in <b>bits</b> (b). 1 byte = 8 bits.<br>$\text{needed bits per second} = \text{answers per second} \times \text{bytes per answer} \times 8$<br>A cable of 10 Gbit/s carries at most 1.25 GB per second.`],
 ['ex', 'Text and pictures', R`1,200 searches per second at the peak.`, [
   R`Text only: $1{,}200 \cdot 10\text{ KB} = 12$ MB/s. Times 8: about 0.1 Gbit/s. One percent of a 10 Gbit/s cable.`,
   R`With covers: $1{,}200 \cdot 610\text{ KB} = 732$ MB/s. Times 8: 5.9 Gbit/s. More than half of the cable.`,
   R`98% of the traffic are the same few thousand popular covers, again and again.`,
   R`They never change, so they can be stored near the users. A network of such storage places around the world is a <b>CDN</b> (content delivery network). Then our own cable is back at 0.1 Gbit/s.` ]],
 ['viz', 's01_net', 'Set 1,000 answers per second and grow the answer. At which size does a 10 Gbit/s cable become uncomfortable?'],
 ['p', R`Network traffic out of a cloud data centre is also one of the most expensive things on the bill. As of 2026 the list price of the largest providers is around 0.09 dollars per GB for the first terabytes. 732 MB per second at the peak, perhaps 12 TB per day on average, is no detail. Unit 7 does this calculation.`],
 ['trap', R`Mixing up MB/s and Mbit/s. It makes you wrong by a factor of 8 in one direction or the other, which is the size of mistake that buys eight machines or crashes one. Say the unit aloud: mega<b>bytes</b>, mega<b>bits</b>.`],
 ['ck', { k: 'num', q: R`A service sends 500 answers per second of 200 KB each. How many Gbit/s is that?`, a: 0.8, l: 'Gbit/s', hint: R`MB per second first, then times 8.`, sol: R`$500 \cdot 200\text{ KB} = 100$ MB/s. $\cdot 8 = 800$ Mbit/s $= 0.8$ Gbit/s.`, miss: [[0.1, R`That is GB per second. Multiply by 8 for bits.`], [100, R`That is MB per second.`]] }],
 ['ck', { k: 'num', q: R`You must copy 9 TB to another data centre over a line of 1 Gbit/s that you can fill completely. How many hours does it take?`, a: 20, l: 'hours', hint: R`9 TB in bits, divided by $10^9$ bits per second, then divided by 3,600.`, sol: R`$9 \cdot 10^{12} \cdot 8 = 7.2 \cdot 10^{13}$ bits. $/ 10^9 = 72{,}000$ s $= 20$ h.`, miss: [[2.5, R`The factor 8 is missing.`]] }]
]},

{ id: 'l6', lv: 3, title: 'What one machine can do', goal: 'Find the first limit of a machine: processor, disk, network or memory.', b: [
 ['p', R`Ask ten developers how many requests one server can handle, and you will hear anything from 100 to 1,000,000. All of them can be right. It depends on what a request does. So do not learn one number. Learn to compute it.`],
 ['rule', 'Four limits, the smallest one wins', R`<b>Processor:</b> cores ÷ processor time per request. A <b>core</b> is one of the independent calculating units in a processor.<br><b>SSD:</b> small reads per second of the disk ÷ reads per request.<br><b>Network:</b> bytes per second ÷ bytes per answer.<br><b>Memory:</b> free memory ÷ memory per request ÷ time a request stays inside.`],
 ['viz', 's01_machine', 'Start with the defaults and see who wins. Then make each of the four limits the shortest bar once.'],
 ['ex', 'A Shelf program server', R`16 cores, 5 ms processor time per request, answers of 10 KB, a 10 Gbit/s cable, 20 small SSD reads (on the database machine, so ignore them here).`, [
   R`Processor: one core does $1000 / 5 = 200$ per second. 16 cores: 3,200 per second.`,
   R`Network: $1.25\text{ GB/s} / 10\text{ KB} = 125{,}000$ per second. No problem.`,
   R`The processor is the limit. Nobody runs it at 100%, and Unit 4 shows why. Plan with 60%: about 1,900 per second.`,
   R`Shelf’s country peak was 1,200 per second. One such machine is enough for the load. A second one is there for the day when the first one dies.` ]],
 ['rule', 'Planning numbers for one good machine (careful, as of 2026)', R`<table class="t"><thead><tr><th>Part</th><th>Plan with</th><th>Remark</th></tr></thead><tbody>
 <tr><td>Program server, normal web code</td><td>200 to 500 requests/s per core at 2 to 5 ms each</td><td>fast languages and small work: far more</td></tr>
 <tr><td>SQL database, look-up by key, data in memory</td><td>20,000 to 50,000/s</td><td>benchmarks on large machines pass 1 million/s</td></tr>
 <tr><td>SQL database, small commits</td><td>5,000 to 10,000/s</td><td>depends on the disk’s confirm time and on grouping</td></tr>
 <tr><td>Key-value store in memory</td><td>100,000/s per core</td><td>network usually limits first</td></tr>
 <tr><td>SSD inside the machine</td><td>200,000 small reads/s, 3 GB/s</td><td>good ones do several times that</td></tr>
 <tr><td>Rented network disk, basic</td><td>3,000 operations/s</td><td>the surprise of many cloud beginners</td></tr></tbody></table>`],
 ['p', R`Real life is full of small machines doing big work. Around 2023 a Stack Overflow engineering lead described the famous question site as one program on nine web servers, about 6,000 requests per second, at 5 to 10% of their capacity. Let’s Encrypt, which issues certificates for hundreds of millions of websites, described in 2021 a single main database machine with 2 TB of memory, plus copies for safety.`],
 ['trap', R`Using somebody’s benchmark as your capacity. Benchmarks use tiny rows, all data in memory, no other work, and a load that never bursts. Take a table like the one above only to see which part to test first. Then test it with your own queries.`],
 ['ck', { k: 'num', q: R`A program needs 8 ms of processor time per request and runs on 12 cores. You plan to use at most 60%. How many requests per second do you plan for?`, a: 900, l: 'requests/s', hint: R`One core: $1000/8$.`, sol: R`$125 \cdot 12 = 1{,}500$ at 100%. $\cdot 0.6 = 900$.`, miss: [[1500, R`That is 100%, with no reserve at all.`]] }],
 ['ck', { k: 'choice', q: R`Each request needs 1 ms of processor time, 60 small disk reads from a basic network disk (3,000 per second), and returns 5 KB. The machine has 8 cores and a 10 Gbit/s cable. What do you improve first?`, o: [
   [R`More cores`, false, R`The processor allows 8,000 requests per second. It is mostly idle.`],
   [R`A faster cable`, false, R`The cable allows 250,000 such answers per second.`],
   [R`Fewer disk reads: more memory for the data, better indexes, or a faster disk`, true, R`$3{,}000 / 60 = 50$ requests per second. The disk is the limit by a factor of 160.`]],
   hint: R`Compute all three limits.`, sol: R`Processor 8,000, network 250,000, disk 50. Work on the disk reads. Buying cores would change nothing.` }]
]},

{ id: 'l7', lv: 3, title: 'How many servers, counting the bad day', goal: 'Size a group of servers so that it survives a lost zone and an update at the same time.', b: [
 ['p', R`The load needs 2 servers. The team rents 2. On Tuesday one of them dies at lunch time. The other gets twice its load, reaches 100%, slows down, fails its health check, and is switched off by the automatic system. Now there are 0. The first failure was bad luck. The second one was arithmetic.`],
 ['rule', 'Size for the bad day, check the normal day', R`<b>1</b> Servers needed after a loss: $\dfrac{\text{peak}}{0.8 \times \text{one server}}$, rounded up.<br><b>2</b> Spread over $z$ zones: these must fit into $z - 1$ zones. So per zone: step 1 divided by $(z-1)$, rounded up.<br><b>3</b> Total: per zone × $z$.<br><b>4</b> Check: on a normal day each server should stay below about 60%.`],
 ['ex', 'Program servers for the country', R`Peak 1,200 per second. One rented server has 4 cores and does 800 per second at 100%. Three zones.`, [
   R`After a loss: $1{,}200 / (0.8 \cdot 800) = 1.9$, so 2 servers must remain.`,
   R`Two zones remain, so 1 server per zone.`,
   R`Total: $1 \cdot 3 = 3$ servers.`,
   R`Normal day: $1{,}200 / (3 \cdot 800) = 50\%$ busy ✓. With one zone lost: $1{,}200 / 1{,}600 = 75\%$ ✓.`,
   R`During an update one server at a time is replaced, which is the same situation as a loss. If a zone is lost <b>during</b> an update, only one server remains, at 150%. So start the new copy before you stop the old one.` ]],
 ['viz', 's01_fleet', 'Choose “one zone is lost”. Then compare 2, 3 and 4 zones: how many spare servers do you pay for in each case?'],
 ['p', R`The spare part is not small. With 2 zones each one must be able to carry everything: you pay for twice the load. With 3 zones you pay for 1.5 times, with 4 for 1.33 times. This is why three zones are so common.`],
 ['p', R`Can we not simply add servers when we need them? <b>Autoscaling</b> does that: a program watches the load and starts or stops copies. It is good for the daily wave. It is too slow for a jump: noticing takes a minute, and starting a machine and warming up takes some more. For the ticket sale at 20:00, start the servers at 19:45.`],
 ['trap', R`Counting the program servers and forgetting what they share. Three servers with 20 database connections each are 60 connections. During an update there may be 4 or 6 servers, so 80 to 120. If the database allows 100, your safe, careful update takes the site down.`],
 ['ck', { k: 'num', q: R`Peak 9,000 requests per second. One server does 1,000 at 100%. Three zones, one may be lost, and the others must then stay at or below 80%. How many servers in total?`, a: 18, l: 'servers', hint: R`How many must remain? Then put them into two zones.`, sol: R`$9{,}000 / 800 = 11.25$, so 12 must remain. Two zones: 6 each. Total $3 \cdot 6 = 18$. Normal day: $9{,}000/18{,}000 = 50\%$ ✓.`, miss: [[12, R`That many must <b>remain</b> after a zone is lost.`], [9, R`Nine servers would run at 100% even without a failure.`]] }]
]},

{ id: 'l8', lv: 3, title: 'Challenge: the weather stations', goal: 'Do a complete estimate alone, from vague text to the shape of the problem.', b: [
 ['p', R`Now without help. Take paper. Write your own answer into each box first, then compare. The point is less the exact numbers than the last question: what kind of problem is it?`],
 ['viz', 's01_weather', 'Twenty minutes. If you are stuck for more than three minutes at one step, make a guess, write “guess” next to it, and go on.'],
 ['p', R`After you compare, look at how the arithmetic made the decisions. Nobody argued about products. 5,000 writes per second suggested writing in groups. 9.5 TB of rarely read rows suggested files. The same map for everybody suggested one copy. That is what estimates are for.`],
 ['ck', { k: 'choice', q: R`In this problem, why does writing readings in groups of 5,000 (one group per second) help so much?`, o: [
   [R`It makes the readings smaller`, false, R`The bytes stay nearly the same.`],
   [R`The disk must confirm once per group instead of 5,000 times per second`, true, R`The confirm has a fixed price. Sharing it among 5,000 readings makes it almost free.`],
   [R`It lets the stations send less often`, false, R`The stations do not change. Grouping happens in the program that receives.`]],
   hint: R`Which cost is paid per commit, and not per byte?`, sol: R`One commit per second instead of 5,000. The price: if the program dies, up to one second of readings is lost, unless the stations send again. We asked about exactly that in step 1.` }]
]},

{ id: 'l9', lv: 4, title: 'Estimating when you know almost nothing', goal: 'Give a range, find out which guess matters most, and stop when the decision is clear.', b: [
 ['p', R`A new product, no users yet, no data. “How many servers will we need?” You could say “impossible to know”. You could say “12”. Both answers are useless. A good answer is: “Most likely between 2 and 100. More than half of that doubt comes from one guess, and we can test it this afternoon.”`],
 ['p', R`For each input, guess a low and a high value so that you would be surprised only one time in ten to be outside. For a middle value, do not take the normal average. Between 10 and 1,000 the average is 505, which is far closer to one end in every way that matters. Take the <b>geometric mean</b>: $\sqrt{10 \cdot 1000} = 100$. It is 10 times one end and a tenth of the other.`],
 ['rule', 'How errors multiply', R`If a guess may be wrong by a factor $f_i$ in either direction, then the product of independent guesses is wrong by about
 $$\exp\sqrt{(\ln f_1)^2 + (\ln f_2)^2 + \dots}$$
 Two consequences: errors partly cancel, so the result is better than the worst case $f_1 f_2 \cdots$. And the largest factor dominates, so measuring anything else first is a waste of time.`],
 ['viz', 's01_range', 'Reduce the most uncertain guess from × 5 to × 1.5. Then put it back and improve a different one. Which change makes the curve narrower?'],
 ['ex', 'Three guesses of “factor 3”', R`Three independent inputs, each right within a factor of 3. How wrong can the product be?`, [
   R`Worst case: $3 \cdot 3 \cdot 3 = 27$.`,
   R`Realistic: $\ln 3 = 1.10$, squared $1.21$. Sum of three: $3.62$. Root: $1.90$.`,
   R`$e^{1.90} \approx 6.7$. So the result is within a factor of about 7, nine times out of ten.`,
   R`Now measure one of them exactly: root of $2.41$ is $1.55$ and $e^{1.55} \approx 4.7$. Measure two: factor 3. Each measurement shrinks the doubt less than you hoped, unless it hits the biggest one.` ]],
 ['p', R`Know when to stop. An estimate serves a decision. If one database can do 20,000 reads per second and your range is 200 to 4,000, the decision is made: one database, no more arithmetic. If the range is 5,000 to 80,000, the decision is open. Then the next step is a measurement, not a finer estimate.`],
 ['p', R`Where do honest inputs come from? A similar product of your own company. Public numbers, such as how many people live there and how often they do this today, without your product. A two-hour prototype that tells you bytes per row and milliseconds per request. And the question “what would have to be true for this to be ten times bigger?”`],
 ['trap', R`Independent errors cancel. Shared errors do not. If your number of users, your actions per user and your peak factor all come from one optimistic sales slide, they are wrong together, in the same direction. Then the worst case is the realistic case.`],
 ['ck', { k: 'num', q: R`You guess that a shop has between 400 and 10,000 orders per day. Which middle value should you calculate with (geometric mean)?`, a: 2000, l: 'orders', hint: R`Square root of the product.`, sol: R`$\sqrt{400 \cdot 10{,}000} = \sqrt{4{,}000{,}000} = 2{,}000$. It is 5 times the low end and a fifth of the high end.`, miss: [[5200, R`That is the ordinary average. It is 13 times the low end and only half of the high end.`]] }],
 ['ck', { k: 'choice', q: R`Your estimate has four inputs with doubts of × 1.2, × 1.5, × 2 and × 6. You have one day. What do you do?`, o: [
   [R`Improve each of them a little`, false, R`The three small ones together hardly change the result.`],
   [R`Measure the × 6 input`, true, R`$(\ln 6)^2 = 3.2$ against $0.03 + 0.16 + 0.48$ for the others. It holds about 83% of the doubt.`],
   [R`Take the worst case of all four, × 21.6, to be safe`, false, R`Safe and expensive. You would build something for a load that will almost certainly not come.`]],
   hint: R`Compare the squared logarithms.`, sol: R`Measure the × 6 input. Without it the remaining doubt is $e^{\sqrt{0.68}} \approx 2.3$. With it, it was $e^{\sqrt{3.89}} \approx 7.2$.` }]
]}
],
practice: [
 [1, R`How many seconds are in a year, roughly? How many requests per second are 1 billion requests per month? Do both without a calculator.`, R`100,000 seconds per day, minus a little.`, R`A year: $365 \cdot 86{,}400 \approx 31.5$ million seconds. (A nice memory aid: $\pi \cdot 10^7$.) A month: about 2.6 million seconds. $10^9 / 2.6 \cdot 10^6 \approx 385$ per second on average. “A billion per month” is a small system, unless its peak is wild.`],
 [1, R`An e-mail provider has 50 million accounts. 40% are active on a day, each receives 30 e-mails of 75 KB. How many TB arrive per day? How many e-mails per second on average?`, R`Accounts are not active people. Then zeros.`, R`Active: 20 million. E-mails: 600 million per day. $600\text{M} \cdot 75\text{ KB} = 45$ TB per day. Rate: $600\text{M} / 86{,}400 \approx 6{,}900$ per second. The storage is the frightening number here, not the rate. A good follow-up: how much of it are the same attachments sent to many people?`],
 [2, R`A video doorbell uploads a 10-second clip of 3 MB each time someone walks by, 15 times per day. One million doorbells, clips kept for 30 days. Storage? Average upload traffic in Gbit/s?`, R`Clips per day first.`, R`15 million clips per day, $45$ TB per day. 30 days: $1.35$ PB for one copy. Traffic: $45 \cdot 10^{12} / 86{,}400 \approx 521$ MB/s $\approx 4.2$ Gbit/s on average. At a peak factor of 3 about 12.5 Gbit/s. One database would be the wrong home for the clips; they belong in file storage (Workbook 13). The table that lists the clips has 450 million rows of perhaps 100 bytes: 45 GB, easy.`],
 [2, R`A school app: 2,000 schools, 500 pupils each, every pupil opens the timetable once, and 60% of them do it between 7:30 and 7:45. Each view needs 4 queries. Peak queries per second?`, R`Fifteen minutes are 900 seconds.`, R`1 million pupils, 600,000 views within 900 s: 667 per second. Times 4: about 2,700 queries per second. The daily average would have been $1\text{M}/86{,}400 = 12$ views per second. The peak factor is 57! And inside the 15 minutes it is not flat either: when the bus arrives, everybody looks. Plan with 2 to 3 times more. A nicer idea: a timetable changes rarely, so the phone can keep a copy and the peak disappears.`],
 [2, R`Find the mistakes: “We have 3 million daily users with 10 requests each. That is 30 million per day, divided by 86,400 is 347 per second. Each answer is 50 KB, so we need 17 Mbit/s. One server is enough because the average is low.”`, R`Check the units, and which number you build for.`, R`347 per second on average is right. Then: (1) $347 \cdot 50\text{ KB} = 17$ <b>MB</b>/s, which is 139 Mbit/s, not 17 Mbit/s. (2) They sized for the average. With a peak factor of 4 it is 1,400 per second and about 560 Mbit/s. (3) “One server is enough” does not follow from any number given: nobody said how much work a request is. (4) One server is also one accident away from zero.`],
 [3, R`A machine handles requests with 3 ms of processor time and 2 MB of memory each. Requests also wait 400 ms for a partner’s service. The machine has 8 cores and 16 GB of free memory. Which limit is reached first, and at how many requests per second? The partner becomes slow and needs 4 seconds. What happens now?`, R`Memory limit = free memory ÷ memory per request ÷ time inside.`, R`Processor: $8 \cdot 1000/3 = 2{,}667$ per second. Memory: 16 GB / 2 MB = 8,000 requests inside at once. Each stays about 0.403 s, so $8{,}000 / 0.403 \approx 19{,}900$ per second. The processor wins with 2,667. With a partner time of 4 s: $8{,}000 / 4.003 \approx 2{,}000$ per second. Now memory is the limit. At a load of 2,400 per second the machine was fine yesterday, and today it runs out of memory, although our own code did not change. This is how a slow neighbour kills a healthy service. The protection is a time limit on the call and a limit on requests inside.`],
 [3, R`An online exam: 300,000 students start at exactly 10:00. The start page loads 12 files (2 MB in total) and makes 5 requests to the program. Estimate the first minute, and propose the two cheapest measures.`, R`How many seconds until most of them have clicked? What is the same for everybody?`, R`If most click within 20 seconds: 15,000 students per second. Files: $15{,}000 \cdot 2\text{ MB} = 30$ GB/s $= 240$ Gbit/s. Requests: 75,000 per second. Both are absurd for a system that is idle on all other days. Measure 1: files through a CDN, or loaded onto the devices the evening before (the exam content encrypted, the key at 10:00). Measure 2: spread the start: devices wait a random 0 to 60 seconds, and the exam clock counts per student. Then it is 5,000 students and 25,000 requests per second. Measure 3: combine the 5 requests into 1. Then 5,000 per second. The strongest answers change the shape of the load before they buy machines for it.`],
 [3, R`You have to defend a number: “Why do you rent 18 servers when the graph shows that 8 would be enough?” Write the answer in five sentences.`, R`Bad day, three zones, update.`, R`For example: “At the peak we need the work of 9 fully busy servers. No server should be above 80% on a bad day, so 12 must always be alive. We are spread over three zones and one of them may disappear, so the other two must hold these 12: six per zone, eighteen in total. The graph shows a normal day, on which they are half busy; the rest is what lets us lose a zone without a phone call. If the business accepts an outage of an hour when a zone fails, we can go down to 12 and save a third of the money.” The last sentence matters most: it turns the number into a choice of the business.`],
 [4, R`Fermi problem: how much storage would a system need that records every spoken word of all people on Earth for one year, as text? And as sound? Give a range and name the guess with the largest doubt.`, R`Words per person per day, letters per word, people. For sound: seconds of speech and bits per second.`, R`People: $8 \cdot 10^9$. Words per day: between 5,000 and 20,000, geometric mean 10,000. Bytes per word: 6. Text: $8 \cdot 10^9 \cdot 10^4 \cdot 6 = 4.8 \cdot 10^{14}$ bytes per day = 480 TB, about 175 PB per year. Compressed perhaps a fourth: 45 PB. That is a big, normal storage system. Sound: 10,000 words are about 70 minutes of speech (4,200 s). At 16 kbit/s = 2 KB/s: 8.4 MB per person and day. Times $8 \cdot 10^9$: 67 PB per day, 25 EB per year. About 140 times more than text. The largest doubt is the words per day (× 2). The bit rate of the sound is a choice, not a doubt. A strong answer also says what the number does not contain: copies, indexes, and the small matter of whether one should.`],
 [4, R`Three engineers estimate the peak of a new service. A: 300 per second. B: 3,000. C: 60,000. All used honest reasoning. How do you combine them, which design do you propose for the first version, and what must be true of that design?`, R`Middle in the world of factors. And which mistakes are cheap to correct later?`, R`Geometric mean: $(300 \cdot 3{,}000 \cdot 60{,}000)^{1/3} = (5.4 \cdot 10^{10})^{1/3} \approx 3{,}780$. The spread is a factor of 200, so more thinking will not help; the inputs must be compared. Ask C which assumption makes it 60,000. Often one person assumes an event or an automatic client. <br>Design for about 4,000, in a way that makes 60,000 reachable without a rewrite: program copies that keep no state of their own (Unit 5), one database with clear ownership of tables, and no fixed limits hidden in the data format. Do not build for 60,000 now. Being wrong downwards costs money every day; being wrong upwards costs some hectic days, <b>if</b> the path is open. Add an alarm at 50% of the measured capacity, so that you learn the truth early. A weak answer takes the average, 21,100, which is just C’s opinion divided by three.`]
]
});
}
