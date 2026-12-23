{
COURSE.push({ id: 'c1', num: '1', title: 'From memory to a disk that can be trusted', blurb: 'Save a dictionary to a file, lose it, and learn what “saved” has to mean before anybody may say it.', lessons: [

{ id: 'l1', lv: 1, title: 'A save that destroys', goal: 'Explain why overwriting the only copy of a file is dangerous, even if the program has no bug.', b: [
 ['p', R`You write software for a bike-sharing company. For each bike you keep one line: <code>bike:17</code> → <code>dock 4</code>. A Python dictionary does this perfectly. It answers in less than a microsecond. Then somebody restarts the server, and all bikes are gone, because a dictionary lives in <b>memory</b>, and memory forgets without power.`],
 ['p', R`So you add five lines that write the dictionary into a file every few seconds. It works for months. One night the power fails. In the morning the file exists, and it contains half a sentence.`],
 ['viz', 's07_save', 'Step through “A good day” and ask after each line: if the power failed now, which complete copy would exist? Then look at the second tab.'],
 ['an', R`You keep your address book on one sheet of paper. To correct one address you first erase the whole sheet, and then write everything again from memory. If the doorbell rings in the middle and you forget, you have neither the old sheet nor the new one.`],
 ['rule', 'The first rule of storage', R`<b>Never destroy the last good copy before the next one is complete.</b><br>Everything in this workbook, from a small settings file to an S3-like store, is a way to keep this rule at a price you can pay.`],
 ['p', R`A program that stores data in files, finds it again, and survives crashes is called a <b>storage engine</b>. It is the lowest part of every database. Above it are languages, users and networks. Below it are only files. In this workbook you build one, called MINI, and each unit begins with the failure of the version before.`],
 ['ex', 'How often would it hit us?', R`The save runs once every 10 seconds. From “cut to zero” until the last byte is written, 40 ms pass. How likely is a broken file?`, [
   R`During 40 ms out of every 10,000 ms no complete copy exists: $40 / 10{,}000 = 0.4\%$ of the time.`,
   R`So one power cut at a random moment breaks the file with a chance of 0.4%.`,
   R`A company with 500 small servers has perhaps one sudden stop per server and year: 500 stops.`,
   R`$500 \times 0.4\% = 2$ broken files per year.`,
   R`Check: rare enough that no test finds it, common enough that it will happen to you ✓`]],
 ['trap', R`Hiding the damage. The start of the program says: “if the file cannot be read, begin with an empty dictionary”. Ten seconds later the program saves the empty dictionary over the damaged file. A damaged file is an <b>error that a person must see</b>. “No file yet” and “a file I cannot read” are different answers.`],
 ['ck', { k: 'num', q: R`A save runs once per second, and for 25 ms of each second the file is incomplete. A power cut comes at a random moment. With what chance, in percent, is the file broken afterwards?`, a: 2.5, l: 'percent', hint: R`Which part of each second is dangerous?`, sol: R`$25 / 1{,}000 = 2.5\%$.`, miss: [[0.025, R`That is the fraction. The question asks for percent.`], [0.25, R`One second has 1,000 ms, not 10,000.`]] }],
 ['ck', { k: 'choice', q: R`In Python, at which moment does the old content of <code>bikes.json</code> disappear?`, o: [
   [R`When <code>f.close()</code> is called, because then the new content replaces it`, false, R`Closing is much too late. The old content is already gone.`],
   [R`When the file is opened with mode <code>"w"</code>`, true, R`This mode cuts the file to zero bytes before anything is written.`],
   [R`With each <code>f.write()</code>, byte by byte`, false, R`That would happen if you opened the file without cutting it. Then a crash leaves a mix of old and new, which is no better.`]],
   hint: R`Look at line 3 of the figure.`, sol: R`<code>open(…, "w")</code> truncates the file at once. From then on the only complete copy is in memory.` }]
]},

{ id: 'l2', lv: 1, title: 'What the hardware likes', goal: 'Predict how fast a disk is from two things: the size of a request and whether the next one is close by.', b: [
 ['p', R`Before we repair the save, look at the thing we save to. Two kinds of drives hold almost all data in the world, and both have the same strange property: <b>asking for a little is nearly as expensive as asking for a lot</b>.`],
 ['p', R`A <b>spinning disk</b> (HDD) has a rotating plate and a small arm with a head. To read a place, the arm moves and then waits until the place comes round. That takes about 10 ms. After that, bytes stream at 200 to 300 MB per second. A <b>solid-state drive</b> (SSD) has no moving parts. It stores bits in many flash chips, and each chip can read a <b>page</b> of typically 16 KB. One read takes 60 to 100 µs, but hundreds of reads can run side by side. The number of requests that are under way at the same time is called the <b>queue depth</b>.`],
 ['an', R`A library with a slow lift to the cellar. Fetching one postcard takes ten minutes, nearly all of it in the lift. Fetching a whole box takes eleven. The spinning disk has one lift. The SSD has a hundred fast lifts, but if you send one person at a time, 99 of them stand still.`],
 ['rule', 'Rough numbers, as of 2026', R`<table class="t"><thead><tr><th></th><th>4 KB at a random place, one at a time</th><th>Many at a time</th><th>One long stream</th></tr></thead><tbody>
<tr><td>Spinning disk</td><td>10 ms, so 100 per second</td><td>150–250 per second</td><td>200–300 MB/s</td></tr>
<tr><td>Server SSD (NVMe)</td><td>0.06–0.1 ms, so about 12,000 per second</td><td>1–3 million per second</td><td>7–14 GB/s read, 4–10 GB/s write</td></tr>
<tr><td>Network disk in a cloud</td><td>0.3–1 ms</td><td>as many as you pay for, from 3,000</td><td>0.1–4 GB/s</td></tr>
<tr><td>Object storage (S3 and similar)</td><td>10–100 ms until the first byte</td><td>thousands side by side</td><td>about 100 MB/s per connection</td></tr></tbody></table>
A drive reads and writes whole <b>sectors</b>, usually 4,096 bytes. You cannot change one byte on a disk. You can only replace the sector around it.`],
 ['viz', 's07_disk', 'Start at 4 KB. Guess the data rate of the spinning disk before you read it. Then find the request size at which it spends half of its time moving.'],
 ['ex', 'One disk, read completely, in two ways', R`The largest spinning disks sold in 2026 hold 44 TB. How long does it take to read one?`, [
   R`As one long stream at 300 MB/s: $44 \times 10^{12} / (300 \times 10^{6}) = 146{,}667$ s, about <b>41 hours</b>.`,
   R`As random blocks of 4,096 bytes: there are $44 \times 10^{12} / 4{,}096 = 1.07 \times 10^{10}$ blocks.`,
   R`At 100 per second: $1.07 \times 10^{8}$ s. A year has $3.15 \times 10^{7}$ s, so this is <b>3.4 years</b>.`,
   R`Same disk, same bytes, a factor of about 730. The order of the requests decides.`,
   R`Remember also the 41 hours. When such a disk dies, copying its content takes at least that long from one source. Unit 7 depends on this number.`]],
 ['p', R`This explains the direction of the whole workbook. Good engines turn many small, scattered changes into <b>few, large, neighbouring</b> writes. They do it for spinning disks because of the arm. They do it for SSDs for a different reason, which you will meet in Unit 3.`],
 ['trap', R`“We have SSDs, so random access is free.” One thread that waits for each answer gets about 12,000 small reads per second from a drive that could do 3 million. The drive is 99.6% idle and the program is slow. Ask for many things at once, or ask for larger pieces.`],
 ['ck', { k: 'vec', q: R`A spinning disk needs 10 ms to reach a place and then delivers 300 MB per second. You need 30 MB. How many seconds does it take as 300 pieces of 100 KB at random places, and how many as one piece? (2 decimal places)`, a: [3.1, 0.11], l: ['300 pieces (s)', 'one piece (s)'], hint: R`The time to transfer 30 MB is the same in both cases. Count the moves.`, sol: R`Transfer: $30 / 300 = 0.1$ s. Pieces: $300 \times 0.01 + 0.1 = 3.1$ s. One piece: $0.01 + 0.1 = 0.11$ s. 28 times faster.`, miss: [[[3, 0.1], R`Do not forget the transfer in the first case and the one move in the second.`]] }],
 ['ck', { k: 'choice', q: R`A program reads 1 million scattered records of 4 KB from a server SSD, one after another, and needs 80 seconds. What helps most?`, o: [
   [R`A second SSD of the same kind`, false, R`The first one is almost idle. The program waits for one answer at a time, and it would do the same with two drives.`],
   [R`Keep 64 requests in flight at the same time`, true, R`Each read still takes 80 µs, but 64 of them overlap. The job takes a little more than one second.`],
   [R`Read 1 KB per record instead of 4 KB`, false, R`The drive reads whole sectors and pages. The time for one request hardly changes.`]],
   hint: R`How many flash chips work while the program waits?`, sol: R`$10^6 \times 80$ µs $= 80$ s is pure waiting in a row. With 64 in flight: $80 / 64 = 1.25$ s.` }]
]},

{ id: 'l3', lv: 2, title: 'Four places where your bytes can be', goal: 'Say after each call which kind of crash the bytes survive.', b: [
 ['p', R`<code>f.write(record)</code> returns after a tenth of a microsecond. No disk is that fast. So where is the record now? The honest answer is: not on the disk. On its way down it passes through four places, and each of them can fail separately.`],
 ['viz', 's07_places', 'First tab: follow one record. Then guess for each of the two crashes which records survive, before you step.'],
 ['rule', 'What each call buys', R`<table class="t"><thead><tr><th>After this returned</th><th>The bytes are in</th><th>Program crash</th><th>System crash</th><th>Power cut</th><th>Dead drive</th></tr></thead><tbody>
<tr><td><code>f.write()</code></td><td>buffer of the program</td><td>lost</td><td>lost</td><td>lost</td><td>lost</td></tr>
<tr><td><code>f.flush()</code></td><td><b>page cache</b> of the operating system</td><td><b>safe</b></td><td>lost</td><td>lost</td><td>lost</td></tr>
<tr><td>drive has accepted them</td><td>memory inside the drive</td><td>safe</td><td><b>safe</b></td><td>lost, unless it has capacitors</td><td>lost</td></tr>
<tr><td><code>os.fsync()</code></td><td>flash or platter</td><td>safe</td><td>safe</td><td><b>safe</b></td><td>lost</td></tr>
<tr><td>a second machine has them too</td><td>two drives</td><td>safe</td><td>safe</td><td>safe</td><td><b>safe</b></td></tr></tbody></table>
<b>fsync</b> is a request to the operating system: bring this file to storage that needs no power, and do not return before it is there.`],
 ['p', R`Why so many places? Each of them is a cache that collects small writes and turns them into larger ones. If you change the same page a hundred times within a second, the page cache writes it once. This is a good deal, as long as you know that you made it. The operating system writes old pages back on its own, in Linux after about 30 seconds by default. Until then, you are relying on the electricity.`],
 ['ex', 'What does each step cost?', R`We append records of 100 bytes on an ordinary laptop (<code>python3 lab.py sync</code>, one run on a Mac; your numbers will differ).`, [
   R`Into the buffer of the program: 0.14 µs per record.`,
   R`With a flush after each record: 1.7 µs. Each flush is a call into the operating system.`,
   R`With <code>os.fsync</code> after each record: 32 µs. Suspiciously quick.`,
   R`macOS documents the reason: its <code>fsync</code> hands the data to the drive and does not make the drive empty its cache. For this there is a separate call, <code>F_FULLFSYNC</code>. With it: 3,400 µs.`,
   R`From the first line to the last: a factor of 24,000. Real safety is the most expensive word in this workbook. On Linux, <code>fsync</code> includes the flush of the drive cache.`]],
 ['viz', 's07_lost', 'Decide for each case. Only one place is safe against all of them, and it is not in this list.'],
 ['trap', R`“We call <code>close()</code>, so it is on the disk.” Closing a file empties the buffer of the program into the page cache. Nothing more. No common operating system promises an fsync at close.`],
 ['ck', { k: 'choice', q: R`A log writer calls <code>flush()</code> after every record and never fsync. The program is killed by the operating system because it used too much memory. The machine keeps running. What about the last record?`, o: [
   [R`It is lost, because fsync was not called`, false, R`fsync protects against a power cut or a crash of the system. Neither happened.`],
   [R`It is safe, because it was already in the page cache`, true, R`The page cache belongs to the operating system, which is alive and will write it back.`],
   [R`It is half written, because the process died in the middle`, false, R`The flush of the last record had returned. All its bytes had left the program.`]],
   hint: R`Who owns the page cache?`, sol: R`After <code>flush()</code> the record no longer depends on the program. Many databases offer exactly this level as a fast option.` }],
 ['ck', { k: 'choice', q: R`Two services both write “fsync on every commit” in their documentation. One runs on server SSDs with capacitors, the other on cheap SSDs that say “done” while the data is still in their memory. After a power cut, what do you expect?`, o: [
   [R`Both keep all commits, because fsync returned`, false, R`fsync can only pass on what the drive says. If the drive lies, the promise is empty.`],
   [R`The first keeps them. The second may lose its last commits`, true, R`The chain is as strong as its last link. You can only find out with a test that really cuts the power.`],
   [R`Both lose the last commits, because drive caches always lose data`, false, R`With capacitors, the drive has enough energy to write its memory down.`]],
   hint: R`Who tells the operating system that the flush is finished?`, sol: R`The promise of fsync ends at the word of the drive. That is why serious vendors test with drives whose power is cut.` }]
]},

{ id: 'l4', lv: 2, title: 'Replace a file so that no crash hurts', goal: 'Write the four steps of an atomic replacement, and say what goes wrong if one of them is missing.', b: [
 ['p', R`Rule one says: do not destroy the last good copy. So write the new content into a <b>second</b> file, and switch when it is complete. The switch must not have a middle. File systems offer one such operation: <b>rename</b>. If you rename <code>bikes.tmp</code> to <code>bikes.json</code>, a program that opens <code>bikes.json</code> gets either the old file or the new one, and never a mixture. An operation without a visible middle is called <b>atomic</b>.`],
 ['p', R`That sounds finished, and many programs stop here. But a file consists of <b>two</b> things that are stored in different places: its bytes, and its name in the folder. The operating system may bring them to the disk in any order. If the name arrives first and then the power fails, the good old name points to a file without content.`],
 ['viz', 's07_replace', 'Try all four recipes with the cut after each step. Which recipe is never broken? In which one is “saved” true at the end?'],
 ['an', R`You move into a new flat. First carry all furniture into it, then check that the door is locked behind the last box, and only then change your address at the post office. And you have really moved when the post office has <i>confirmed</i> the change, not when you dropped the letter into the box.`],
 ['rule', 'Atomic replacement', R`<pre class="code"><code>with open("bikes.tmp", "wb") as f:
    f.write(data)
    f.flush()
    os.fsync(f.fileno())      # 1. the bytes
os.replace("bikes.tmp", "bikes.json")  # 2. the switch
fd = os.open(".", os.O_RDONLY)
os.fsync(fd)                  # 3. the name
os.close(fd)
print("saved")</code></pre>
Two different promises: <b>never broken</b> needs step 1 before step 2. <b>“Saved” is true</b> needs step 3 before you say it.`],
 ['ex', 'Leave out one step at a time', R`What can the file be after a power cut?`, [
   R`Without step 1 (no fsync of the bytes): old, new, half or <b>empty</b>. Around 2009 many Linux users met this as settings files with zero bytes. Some file systems now recognise this pattern and help, but no standard promises it.`,
   R`Without step 3 (no fsync of the folder): old or new. Never broken. But after you said “saved”, <b>old</b> can come back.`,
   R`With the temporary file on another disk: rename is refused, and helpful tools then copy the bytes, which has a middle. The temporary file must be in the same file system, so put it into the same folder.`,
   R`With all steps: only <b>new</b> is possible after “saved” ✓ Run <code>python3 lab.py replace</code>: it tries all combinations of what may have arrived.`]],
 ['viz', 's07_replaceorder', 'Bring the five steps into the only safe order.'],
 ['trap', R`Forgetting the garbage. A crash between the steps leaves <code>bikes.tmp</code> behind. At the next start, delete old temporary files. Never <i>read</i> them: nobody knows whether they are complete.`],
 ['ck', { k: 'choice', q: R`A program writes a temporary file, renames it, then calls fsync on the <b>folder</b> and says “saved”. It never calls fsync on the file. The power fails one second later. Which result is possible?`, o: [
   [R`Only the complete new file`, false, R`Nothing forced the bytes to the disk. fsync on the folder covers the names, not the content of the files.`],
   [R`The new name with an empty or half-filled file`, true, R`The name is durable and the bytes were still in the page cache. This is the worst combination.`],
   [R`Only the old file`, false, R`The new name was made durable by the fsync of the folder.`]],
   hint: R`Which of the two parts of a file did the program make durable?`, sol: R`fsync(folder) makes names durable, fsync(file) makes bytes durable. The bytes must go first.` }],
 ['ck', { k: 'choice', q: R`Another program does everything right but skips the fsync of the folder. What should the documentation honestly say?`, o: [
   [R`“After a crash the file may be damaged”`, false, R`The bytes were durable before the switch. Both the old and the new file are complete.`],
   [R`“After a crash the old version may be back”`, true, R`Never broken, but the last confirmed change can disappear. For some data this is acceptable, if you know it.`],
   [R`“After a crash both versions may be mixed”`, false, R`A name points to one file or to the other.`]],
   hint: R`What is still only in memory when “saved” appears?`, sol: R`The new name. So the old version can return. That is a lost update and not a damaged file.` }]
]},

{ id: 'l5', lv: 2, title: 'The price of fsync, and how to share it', goal: 'Compute the throughput and the waiting time of a group commit.', b: [
 ['p', R`Now every save is safe, and each one costs at least one trip to the medium. On a network disk that is about 1 ms, on a spinning disk 5 to 10 ms. If each bike report needs its own fsync, one spinning disk accepts 100 to 200 reports per second. Your company has 8,000 per second.`],
 ['p', R`Workbook 03 showed the way out: <b>group commit</b>. While one fsync is running, new records wait. The next fsync takes all of them. Here we look at the arithmetic, because it decides how an engine feels to its users.`],
 ['an', R`A ferry. It does not matter whether 1 car or 60 cars are on it, the crossing takes 20 minutes. If one car drives on each crossing, the queue grows to the horizon. If everyone who has arrived gets on, nobody waits longer than two crossings.`],
 ['rule', 'Arithmetic of the shared fsync', R`Records arrive at a rate $\lambda$, one fsync takes the time $t$, and one runs after the other.<br>
• Size of a group: $g = \lambda t$<br>
• Average wait: about $1.5\,t$. Half an fsync until the running one ends, then a complete one of your own.<br>
• Limit: $1/t$ groups per second, and no fixed limit for records until the bytes themselves fill the disk.<br><br>
<b>The slower the disk, the larger the groups.</b> The rate stays, the waiting time grows.`],
 ['viz', 's07_group', 'Press Run with “one fsync per record” first. Then switch to groups. Make fsync slower: what grows, and what stays?'],
 ['ex', '8,000 reports per second on a spinning disk', R`One fsync takes 8 ms, and a report is 100 bytes.`, [
   R`One fsync each: $1/0.008 = 125$ per second. We need 64 times more.`,
   R`Group size: $8{,}000 \times 0.008 = 64$ reports.`,
   R`Average wait: $1.5 \times 8 = 12$ ms. The worst case is just under 16 ms.`,
   R`Bytes: $8{,}000 \times 100 = 0.8$ MB/s. The disk could stream 300 MB/s, so bytes are no problem.`,
   R`Check: 125 groups per second × 64 = 8,000 ✓`]],
 ['p', R`There is a third choice besides “each” and “in groups”: do not wait at all. Write to the page cache, answer at once, and call fsync once per second in the background. The user gets a quick answer, and a power cut costs up to one second of confirmed changes. This is not a bug if it is written down. It surprises many people that <b>RocksDB does not call fsync for a write by default</b>: its option <code>sync</code> is false, and a machine crash can lose the newest writes. A crash of the program alone cannot, because the bytes are already in the page cache.`],
 ['trap', R`A load test with one client. It writes, waits, writes, waits. Its groups have size one, and it measures 125 writes per second. The report says “the database is slow”. With 200 clients the same database does thousands. Whoever wants throughput must offer work side by side, or send many records in one call.`],
 ['ck', { k: 'vec', q: R`One fsync takes 4 ms. 5,000 records arrive per second, spread evenly. How large is a group, and how long is the average wait in ms?`, a: [20, 6], l: ['records per group', 'average wait (ms)'], hint: R`$g = \lambda t$. Then: how long until the running fsync ends, on average?`, sol: R`$5{,}000 \times 0.004 = 20$ records. Wait: 2 ms for the rest of the running one plus 4 ms = 6 ms.`, miss: [[[20, 4], R`You arrive while another fsync is running and must first wait for its end, on average half of it.`]] }],
 ['ck', { k: 'choice', q: R`You move this database to a disk whose fsync takes 8 ms instead of 4 ms. Many clients write at the same time, and the disk is far from full. What happens to the 5,000 records per second?`, o: [
   [R`They fall to 2,500 per second`, false, R`Only the number of groups halves. Each group carries twice as many records.`],
   [R`They stay at 5,000, and each write waits about twice as long`, true, R`Groups of 40, 125 times per second. The average wait grows from 6 to 12 ms.`],
   [R`They stay at 5,000, and the waiting time stays the same`, false, R`The time of one fsync is part of every wait.`]],
   hint: R`What does a slower ferry change, if everybody may get on?`, sol: R`Throughput is protected by larger groups. Latency is not. (If every client waits for its answer before it sends the next record, the rate falls as well, because the clients slow down.)` }]
]},

{ id: 'l6', lv: 2, title: 'The bill: write, read, space, memory', goal: 'Compute the amplification of a design and fill in the table that will follow you through the workbook.', b: [
 ['p', R`Our save is safe now. But look at what it does. One bike moves from dock 4 to dock 9: a change of 24 bytes. The program answers by writing all 2,000 bikes again. With 2,000 bikes nobody notices. With 10 million parcels, the file has 1 GB, and every change writes 1 GB.`],
 ['p', R`To compare designs we need words for this waste. All of them have the form “work done, divided by work asked for”.`],
 ['rule', 'Three amplifications and two more lines', R`<b>Write amplification</b>: bytes written to the disk per byte that the users changed.<br>
<b>Read amplification</b>: blocks read from the disk per question (or bytes read per byte wanted).<br>
<b>Space amplification</b>: bytes on the disk per byte of data that is still valid.<br>
<b>Memory</b>: what must be in memory, per key.<br>
<b>Restart</b>: how long until the engine can answer again after a crash.<br><br>
Always say <b>where</b> you measured. “Written by the program” and “written to the flash inside the drive” can differ by a factor of three.`],
 ['an', R`Moving house again. You own one new cup. Write amplification: how many boxes you had to carry because of the cup. Read amplification: how many boxes you open to find it. Space amplification: how much of the cellar is full of empty boxes. You can make one of the three small. Somebody pays with the others.`],
 ['viz', 's07_bill', 'Set 1 GB and 500 changes per second. Then choose how often to save. Which number do you spoil when you repair the other?'],
 ['ex', 'The bill of the complete save', R`1 GB of data. 500 changes per second of 100 bytes each. The file is replaced every 10 seconds.`, [
   R`Users write $500 \times 10 \times 100 = 500$ KB in 10 seconds.`,
   R`The disk writes 1 GB. Write amplification: $10^9 / (5 \times 10^5) = 2{,}000$.`,
   R`Rate: 100 MB/s, day and night. A spinning disk is one third busy with this alone.`,
   R`Read amplification: 0 blocks, because everything is in memory. Space: 1, and 2 for a moment during the save. Memory: everything.`,
   R`Crash: up to 5,000 changes are lost. Restart: read 1 GB, some seconds.`]],
 ['rule', 'The table begins', R`<table class="t"><thead><tr><th>Design</th><th>Write amp.</th><th>Blocks per get</th><th>Range scan</th><th>Space</th><th>Memory</th><th>Restart</th></tr></thead><tbody>
<tr><td>Complete save every $T$ seconds</td><td>data ÷ changes in $T$</td><td>0</td><td>easy, all in memory</td><td>1–2</td><td>all data</td><td>read everything</td></tr></tbody></table>
Every design of the next units adds a line.`],
 ['p', R`Is the complete save a bad design? No. For a settings file, a game score, or 50 MB that change once per minute, it is the best one: ten lines of code, nothing to clean up, trivial to understand. Redis offers it as its snapshot mode. Before you leave a simple design, name the number that forces you: here the <b>product of data size and save frequency</b>.`],
 ['p', R`Which numbers decide between the designs that follow? Ask for these before you look at products: size of keys and values; writes per second, and how many of them change existing keys; exact lookups or ranges; how many keys, because memory per key may be needed; what must survive which crash; how fast a restart must be; and whether deleted data must really disappear.`],
 ['trap', R`Quoting an amplification without its unit. “Read amplification 3” can mean three files looked at, three blocks fetched from the disk, or three bytes read per byte wanted. The three numbers can differ by a factor of a thousand.`],
 ['ck', { k: 'num', q: R`A store holds 200 MB and is written completely once per minute. In one minute, users make 1,000 changes of 200 bytes each. What is the write amplification?`, a: 1000, l: 'times', hint: R`How many bytes did the users change in that minute?`, sol: R`Users: $1{,}000 \times 200 = 200$ KB. Disk: 200 MB. $200{,}000{,}000 / 200{,}000 = 1{,}000$.`, miss: [[1000000, R`That is the value for a save after a single change of 200 bytes.`]] }],
 ['ck', { k: 'choice', q: R`Which change lowers the write amplification of this design and at the same time makes a crash <b>less</b> harmful?`, o: [
   [R`Save every 5 minutes instead of every minute`, false, R`Write amplification falls, and a crash now costs up to 5 minutes of changes.`],
   [R`Save every 10 seconds`, false, R`A crash costs less, and the disk writes six times as much.`],
   [R`None of the times. The design itself must change`, true, R`With complete saves, the two goals pull the same slider in opposite directions. Writing only the changes breaks the tie. That is Unit 3.`]],
   hint: R`Try both directions of the slider in the figure.`, sol: R`One knob, two goals: that is the sign that the structure and not the setting is the problem.` }]
]},

{ id: 'l7', lv: 4, title: 'When fsync says no', goal: 'Explain why a second fsync after a failed one proves nothing, and what a database must do instead.', b: [
 ['p', R`So far we assumed that fsync either succeeds or the machine dies. There is a third case: it returns an <b>error</b>. Then most programs do what programs do with errors: they try again. In 2018 the PostgreSQL developers learned that this can silently destroy data, and the discovery was called “fsyncgate”.`],
 ['viz', 's07_fsyncfail', 'Step through “Try again”. Find the exact message after which the data is lost although every program behaved politely.'],
 ['rule', 'What an fsync error means', R`<b>The state of the file is unknown, and a later success proves nothing about the earlier data.</b><br><br>
On Linux, a page whose write-back failed is not kept as “still to be written”. It is marked clean, and the error is reported once. Therefore:<br>
• Do not repeat the fsync and hope.<br>
• Do not read the file to check. You would read the page cache, which still shows the new content.<br>
• Go back to a source that had its own successful fsync, usually the log, and write the data again.`],
 ['p', R`Why does the kernel behave like this? Imagine a USB stick that was pulled out. If its unwritten pages stayed “dirty” for ever, they would fill the memory and nobody could ever free it. Dropping them is a reasonable decision for a general system. It is only fatal for a program that believes the opposite.`],
 ['p', R`PostgreSQL repaired it in February 2019, also in all older supported versions: if an fsync of a data file fails, the whole server <b>stops on purpose</b> (a PANIC) and recovers from its write-ahead log, the file in which every change was written and fsynced before it was confirmed (Workbook 03 told that story). The setting <code>data_sync_retry</code> brings the old behaviour back, and its documentation warns you not to use it without a reason. Other engines, among them MySQL and MongoDB’s WiredTiger, made similar changes.`],
 ['ex', 'Is it solved?', R`Researchers tested what five programs do after an fsync error on three Linux file systems (Rebello and others, USENIX ATC 2020): Redis, LMDB, LevelDB, SQLite and PostgreSQL.`, [
   R`Result: each program had its own strategy, and <b>none</b> was enough on all file systems.`,
   R`Some went on with the new value in memory while the old one was on the disk. After a restart, a confirmed change was gone.`,
   R`Some crashed correctly, but then recovered by reading the <i>page cache</i>, which still held the content that never reached the disk.`,
   R`So “crash and recover” is only right if the recovery reads what the disk really has: after a restart of the machine, or by reading past the cache with <b>direct I/O</b>.`,
   R`Your lesson: an error path that nobody has tested is a guess.`]],
 ['trap', R`Ignoring the return value. In many languages an fsync error is an exception or a code that is easy to lose, for example inside <code>close()</code> or in a background thread. Search your code for each place that writes files, and ask: “who hears about this error, and what does he do?”`],
 ['ck', { k: 'choice', q: R`Your engine gets an I/O error from fsync on a data file. A colleague proposes: “Read the page again and compare it with our copy. If it is equal, everything is fine.” Why is this wrong?`, o: [
   [R`Reading may fail as well, and then you have two errors`, false, R`That would at least be loud. The dangerous case is a read that succeeds.`],
   [R`The read comes from the page cache, not from the disk`, true, R`The cache holds the new content even if the disk does not. The comparison shows that memory is equal to memory.`],
   [R`The comparison is too slow for a busy database`, false, R`Speed is not the problem. After an error, correctness comes first.`]],
   hint: R`Which of the four places answers the read?`, sol: R`After a write-back error the page is clean and still in the cache. A normal read never touches the disk.` }],
 ['ck', { k: 'choice', q: R`Why may PostgreSQL stop itself and still promise that no confirmed change is lost?`, o: [
   [R`Because the operating system keeps the failed pages until the restart`, false, R`It does the opposite.`],
   [R`Because the synced log can rebuild the data files`, true, R`The log is the source of truth. The data files are a convenient copy. This only works while the log since the last checkpoint is kept.`],
   [R`Because a replica always has the change`, false, R`Many servers have no replica, and an asynchronous one may be behind.`]],
   hint: R`Which file got a successful fsync first?`, sol: R`And if the fsync of the log itself fails, the change was never confirmed, so the promise is kept as well.` }]
]},

{ id: 'l8', lv: 4, title: 'Cut the power at every write', goal: 'Count the states that a crash can leave behind, and design a test that visits them.', b: [
 ['p', R`You wrote a careful save. How do you know that it is right? You could run it and pull the plug. You would test one moment out of thousands. Worse: with the plug you see only what <i>this</i> disk did today. The file system and the drive are allowed to do much more.`],
 ['p', R`The key fact: between two fsync calls, the writes may reach the medium in <b>any order</b>. The newest may be there and the oldest may be missing.`],
 ['rule', 'How many states?', R`With $n$ unsynced writes of one block each, a crash can leave any subset: $2^n$ states. Only $n + 1$ of them are “the first few arrived”.<br><br>
An fsync is a <b>barrier</b>: everything before it is there before anything after it. With groups of $g_1, g_2, \dots$ writes between the barriers, the number of states is $1 + \sum_i (2^{g_i} - 1)$.`],
 ['viz', 's07_cuts', 'Predict: 6 blocks and one fsync at the end. How many states? Then put an fsync after every 2 blocks.'],
 ['ex', 'Why the simple count gives 1 + Σ(2^g − 1)', R`6 writes, with an fsync after every 2.`, [
   R`Crash during group 1: each of its 2 writes arrived or not: 4 states.`,
   R`Crash during group 2: group 1 is complete, group 2 has 4 possibilities. One of them (nothing arrived) is the same state as “group 1 complete”, which was already counted. So 3 new ones.`,
   R`Group 3: again 3 new ones.`,
   R`$4 + 3 + 3 = 10 = 1 + 3 \cdot (2^2 - 1)$ ✓ Without barriers it would be 64.`]],
 ['p', R`With this in mind you can build a real test. It is the best habit in this workbook:`],
 ['rule', 'A crash-consistency test', R`<b>1.</b> Run the program on a layer that records every write, rename and fsync.<br>
<b>2.</b> For each moment, and for each allowed subset of the unsynced writes (also half blocks), build a disk image.<br>
<b>3.</b> Start the recovery on this image.<br>
<b>4.</b> Check three sentences: it <b>opens</b>; every change that was <b>confirmed</b> before the crash is there; what is visible is a state that <b>really existed</b>, without holes.<br>
<b>5.</b> Crash the recovery itself in the middle, and start it again.`],
 ['p', R`Researchers did this with a tool called ALICE for eleven well-known systems, among them LevelDB, SQLite, PostgreSQL, Git and ZooKeeper (OSDI 2014). They found 60 weak points. Many programs relied on something that their authors’ file system happened to do and that no standard promises. Point 5 is the one that people forget: after a power cut, the second power cut is often near.`],
 ['trap', R`“We tested it with <code>kill -9</code>.” That kills the program. The page cache survives, and all writes arrive in the end. This test can never find a missing fsync. It finds other mistakes, for example in the order of memory and log, so keep it. But call it what it is.`],
 ['ck', { k: 'vec', q: R`A program writes 4 separate blocks and then calls fsync once. The power fails before the fsync has done anything visible. How many different states are possible, and how many of them have a hole (a later block is there and an earlier one is missing)? Count whole blocks only.`, a: [16, 11], l: ['states', 'with a hole'], hint: R`Count the states without a hole: nothing, 1, 1–2, …`, sol: R`$2^4 = 16$. Without a hole: 5 (0, 1, 2, 3 or 4 blocks from the front). With a hole: $16 - 5 = 11$.`, miss: [[[16, 12], R`“No block at all” is also a state without a hole.`]] }],
 ['ck', { k: 'choice', q: R`A log appends records and calls fsync after every 10th. Recovery reads from the start and stops at the first record whose checksum is wrong. After a crash, record 23 is missing (its place holds zeros) and record 24 is perfect. What should recovery do?`, o: [
   [R`Skip 23 and keep 24, because 24 has a correct checksum`, false, R`Then the visible state contains change 24 without change 23. This state never existed, and 24 may depend on 23.`],
   [R`Stop after record 22 and remove the rest`, true, R`Records 21 to 30 were not confirmed yet. Cutting after 22 gives a state that really existed.`],
   [R`Refuse to start, because a hole proves that the disk is broken`, false, R`Holes among unconfirmed records are normal behaviour after a power cut.`]],
   hint: R`Which records had been confirmed? Which sentence of the test forbids holes?`, sol: R`A hole behind the last barrier is expected: cut there. A hole <b>before</b> the last barrier is a different matter: confirmed data is damaged. Lesson 8 of Unit 2 shows how to tell them apart.` }]
]}
],
practice: [
 [1, R`Your colleague saves the settings of a coffee machine with <code>open("settings", "w")</code> and one <code>write</code>. The file has 300 bytes. He says: “It is so small that it is written in one go, so nothing can go wrong.” Is he right?`, R`Two things happen: cutting the file and writing it. When does each reach the disk?`, R`No. Opening with “w” cuts the file to zero bytes. This change and the 300 bytes travel to the disk separately. A power cut in between leaves an empty file. A small size makes the dangerous moment short, and with a million machines short moments happen every day. Use a temporary file, fsync, rename, fsync of the folder. A weak answer says only “use fsync”: with overwriting in place, fsync at the end does not help against a crash <i>before</i> the end.`],
 [1, R`Put in order of time: read 4 KB from a server SSD; write 100 bytes into the page cache; move the head of a spinning disk; fetch the first byte from object storage; read from main memory. Give a rough number for each.`, R`Start with the fastest: 100 ns.`, R`Main memory 0.1 µs; page cache write 1–2 µs; SSD read 60–100 µs; spinning disk 10,000 µs (10 ms); object storage 10–100 ms. Between the first and the last there is a factor of about 100,000 to 1 million.`],
 [2, R`A system logs 40,000 events per second on a network disk with an fsync time of 2 ms. (a) How many events are in a group? (b) How long does an event wait on average? (c) The team wants an average wait below 2 ms. What can they change?`, R`(b) is 1.5 times the fsync time.`, R`(a) $40{,}000 \times 0.002 = 80$. (b) $1.5 \times 2 = 3$ ms. (c) The wait depends only on the time of one fsync, so they need a faster one: below 1.33 ms. Options: a local server SSD (well under 0.1 ms, but then a dead machine loses it, so a second machine must have the log too); send the log to two other machines’ memory and answer before the disk (a different promise); or accept a possible loss and answer from the page cache. More threads or larger groups do not help. A weak answer proposes “larger batches”: that raises throughput, not speed.`],
 [2, R`Estimate the largest data set for which “save everything every 30 seconds” is still sensible on an SSD that can write 2 GB/s, if the saves may use at most 5% of the disk. What else speaks against it at this size?`, R`5% of 2 GB/s for 30 seconds.`, R`$2\ \text{GB/s} \times 5\% \times 30\ \text{s} = 3$ GB. Other problems at that size: the save takes 1.5 s at full speed or 30 s at the allowed rate, so the content must be frozen meanwhile (a copy of 3 GB in memory, or copy-on-write as Redis does it with fork); a crash still loses up to 30 s or more; a restart must read 3 GB; and the endurance of the SSD: $100\ \text{MB/s} \times 86{,}400 = 8.6$ TB per day. For a 3.84 TB drive this is more than two full writes per day, near or above the limit of many models.`],
 [2, R`Find the bug:<pre class="code"><code>f = open("data.tmp", "w")
f.write(text)
os.fsync(f.fileno())
f.close()
os.replace("data.tmp", "data")</code></pre>`, R`Which of the four places holds the bytes when fsync is called?`, R`<code>f.flush()</code> is missing. <code>f.write</code> puts the text into the buffer of the program. <code>os.fsync</code> knows nothing about this buffer and makes the (perhaps empty) file durable. The text reaches the page cache only at <code>close()</code>, after the fsync. A power cut after the rename can leave an empty or half file. Second gap: the folder is not fsynced, so the old version can return after “saved”. A strong answer names both and says which one damages the file (the first) and which one only loses the newest version (the second).`],
 [3, R`A team stores 5 million small JSON files, one per customer, each replaced atomically with the four steps. Writes are safe but reach only 90 customers per second on a spinning disk. Explain the number, and give two repairs with their costs.`, R`How many fsync calls does one save need?`, R`Each save needs an fsync for the file and one for the folder, and both lead to several moves of the arm (data, the inode, the journal of the file system). With roughly 10 ms per save you get about 100 per second. Repairs: (1) <b>Batch</b>: write 100 temporary files, fsync them side by side, rename all, fsync the folder once. The folder fsync is shared. Cost: a customer waits for the batch. (2) <b>One log for all customers</b>: append the change to a single file and share one fsync between hundreds of changes (Unit 3). Cost: you need recovery, cleaning and an index. A third: an SSD, which raises the limit by a factor of 50 without a change in the code. A weak answer drops the fsync and does not say what is lost.`],
 [3, R`Your service answers “saved” after writing to the page cache of <b>two</b> machines in different racks, without any fsync. The product manager asks whether this is safer or less safe than one machine with fsync. Answer for: a program crash, one machine without power, a power cut of the whole data centre, one dead disk.`, R`Make a small table with four rows.`, R`<table class="t"><thead><tr><th>Event</th><th>Two page caches</th><th>One fsync</th></tr></thead><tbody><tr><td>Program crash</td><td>safe</td><td>safe</td></tr><tr><td>One machine without power</td><td>safe, the other has it</td><td>safe after the restart, unavailable until then</td></tr><tr><td>Whole data centre without power</td><td><b>lost</b> (up to about 30 s of writes)</td><td>safe</td></tr><tr><td>One dead disk</td><td>safe</td><td><b>lost</b></td></tr></tbody></table>Neither is simply better. The choice depends on which event is more likely and more expensive. Many systems do both: answer after two memories, and fsync in the background within a second, so that the loss in the rare event is small. The strong answer says “correlated failure”: two page caches help only if they do not fail together.`],
 [3, R`A drive accepts writes into its cache in any order, but guarantees: “a flush command finishes only when everything received before is on the flash”. Your engine writes a data block A and then a pointer block P that refers to A. How many flushes do you need so that P never points to nothing after a power cut? And how many so that you may say “saved”?`, R`Two separate questions: the order, and the end.`, R`Write A, flush, write P, flush. The <b>first</b> flush guarantees the order: P cannot be on the flash before A. This is enough for “never broken”. The <b>second</b> makes P itself durable, and only then may you say “saved”. Trick with one flush: put a checksum of A into P, and write both together. After a crash, a P whose checksum does not fit A counts as “never happened”. The reader now does the work of the first flush. Real journals do this (it is called an asynchronous commit with checksums in ext4). Cost: every reader must check, and a wrong A behind an old confirmed P must be impossible, so never overwrite A in place.`],
 [4, R`Prove that no program can give both promises with an ordinary file system and without fsync (or something equal to it): “after I say saved, the change survives a power cut” and “I answer in bounded time”. Which hidden assumption would break your proof?`, R`What does the program know about the medium when it answers?`, R`Suppose the program answers at time $t$ without having received any message that depends on the medium. All calls it made could be answered from the page cache. So there are two possible worlds: in one, the write-back happened before $t$; in the other, it did not. The program sees exactly the same answers in both, so it says “saved” in both. If the power fails right after $t$, the change is lost in the second world. So the first promise is broken. To tell the worlds apart, the program needs a signal from the medium, which is what fsync (or a direct write with a flush) delivers. Hidden assumptions: that memory loses its content without power (battery-backed memory or a second machine with its own power breaks the proof), and that the time until automatic write-back is not known. If the system promised “after 30 s everything is on the disk”, waiting 30 s would be a legal, slow solution.`],
 [4, R`You design a test for the atomic replacement. The recording layer logged: (1) create temp, (2) write 3 blocks to temp, (3) fsync temp, (4) rename, (5) fsync folder. How many crash states must be tested, if blocks can also arrive “half”? Then: the developers remove step 3. Give a concrete state that the test finds, and explain why an ordinary test on ext4 would probably miss it.`, R`Each block now has three possible conditions. Before the rename, does the state of the temp file matter for “bikes”?`, R`During step 2: each of the 3 blocks can be missing, half or complete: $3^3 = 27$ states of the temp file, combined with “the name of temp is there or not”: up to 54. But the name <code>bikes</code> still points to the old file, so all of them must recover to “old” (and clean up). After step 3 the temp file has one state. During step 4: name old or new: 2 states. After step 5: 1 state. Together about $54 + 2$ distinct ones, which a machine tests in a second.<br><br>Without step 3, the rename can arrive before the blocks: “new name, blocks 1 and 3 there, block 2 missing” is a state that the test finds as a broken file. On ext4 with its default settings you would probably not see it, because the file system notices the pattern “replace by rename” and forces the data out early. The program is correct only on this file system, by an act of kindness. On another one, or with another option, it breaks. That is exactly what the study with ALICE found again and again.`]
]});
}
