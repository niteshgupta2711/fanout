{
COURSE.push({ id: 'c4', num: '4', title: 'The LSM tree', blurb: 'Collect in memory, write sorted files, merge them later. How RocksDB, Cassandra and many others work, and which of the four bills each merge rule raises.', lessons: [

{ id: 'l1', lv: 1, title: 'Sort in memory, write in one go', goal: 'Explain how an engine can write only sequentially and still have sorted files.', b: [
 ['p', R`The last engine failed for two reasons. The map of all keys no longer fits in memory. And questions about ranges, “all rides of bike 104 in May”, are impossible. Both problems would disappear if the files were <b>sorted by key</b>. In a sorted file, one index entry per block is enough, and neighbours stand together.`],
 ['p', R`But sorted files seem to contradict the log. Changes arrive in random order. To keep a file sorted, we would have to insert in the middle, and that is the rewriting that we wanted to avoid. The way out needs one observation: sorting is only expensive <b>on the disk</b>. In memory it costs almost nothing.`],
 ['an', R`A teacher collects exams. Putting each exam into the right place of a tall cabinet means one walk per exam. Instead she keeps the last 30 exams on her desk in alphabetical order. When the desk is full, she puts them as one sorted folder into the cabinet. Later, on a quiet afternoon, she merges several folders into one.`],
 ['rule', 'The log-structured merge tree (LSM tree)', R`<b>1.</b> A change goes into the log (for safety) and into a sorted structure in memory, the <b>memtable</b>.<br>
<b>2.</b> When the memtable is full (RocksDB: 64 MB), it is written as one <b>sorted file</b>, from front to back. This is called a <b>flush</b>.<br>
<b>3.</b> In the background, sorted files are <b>merged</b> into larger sorted files. Old versions and deleted keys disappear.<br><br>
A get asks the newest source first: memtable, newest file, older files. The first hit wins.`],
 ['viz', 's07_lsm', 'Press Run with the rule “levelled” and watch one full round: memory, level 0, level 1. The other rules come in Lesson 6.'],
 ['p', R`Merging sorted files is cheap in a special way. You need only one block of each file in memory at a time, and you read and write long streams. This is how computers have sorted data that is larger than memory since the time of magnetic tapes.`],
 ['ex', 'What does the user’s write cost now?', R`A change has 100 bytes. The memtable takes 64 MB.`, [
   R`Now: 100 bytes to the log (shared fsync), and an insert into memory. No reading, no searching.`,
   R`After 640,000 changes: one flush, 64 MB as one stream. On an SSD with 2 GB/s it takes 32 ms.`,
   R`Later: each byte is written again by merges, typically 5 to 30 times.`,
   R`So the user pays little now, and the disk pays much later. The bill was moved, not cancelled.`]],
 ['p', R`The idea was published in 1996. It became famous through Google’s Bigtable, and today it is the inside of RocksDB, LevelDB, Cassandra, ScyllaDB, HBase, and, through RocksDB or relatives of it, of TiKV and CockroachDB.`],
 ['trap', R`Thinking that “LSM” means “fast writes” in general. It means: <b>small random writes</b> become large sequential ones. If you load data that is already sorted, or if each value has several MB, a simpler design is just as fast, and the merges are pure loss.`],
 ['ck', { k: 'choice', q: R`Why does an LSM engine not have to read the old value when a key is overwritten?`, o: [
   [R`Because the memtable always contains the old value`, false, R`Only if the key was changed very recently. Most old values lie in files.`],
   [R`Because newer records win when reading, and old ones are removed later in a merge`, true, R`The old record is ignored first and deleted later. Nobody needs to find it now.`],
   [R`Because the file is sorted, so the old value can be replaced directly`, false, R`Files are never changed.`]],
   hint: R`Who throws the old value away, and when?`, sol: R`This is a blind write. It is the great strength of all log-structured engines, and it ends when you need the old value, for example to check “must not exist yet”.` }],
 ['ck', { k: 'num', q: R`Users write 25 MB per second. The memtable has 64 MB. How many seconds pass between two flushes? (2 decimal places)`, a: 2.56, l: 'seconds', hint: R`How long until 64 MB have arrived?`, sol: R`$64 / 25 = 2.56$ s. Overwrites of the same key in this time need no additional file space: the memtable keeps only the newest (if no old snapshot needs the others).`, miss: [[0.39, R`Turn it round: size divided by rate.`]] }]
]},

{ id: 'l2', lv: 2, title: 'From memory to a file without losing a change', goal: 'Order the steps of a flush so that a crash at any moment loses nothing.', b: [
 ['p', R`The memtable is memory, so each change must be in a log too. This log has a name that you know: the <b>write-ahead log</b> (WAL). When the memtable has become a file, its part of the log is useless. When exactly may we delete it? One step too early, and 64 MB of confirmed changes are gone.`],
 ['viz', 's07_rotate', 'Look at the normal case. Then guess for each crash what the restart finds, before you step.'],
 ['rule', 'Hand over, then let go', R`<b>1.</b> Freeze the full memtable. Open a new memtable and a <b>new log file</b>. Writers go on at once.<br>
<b>2.</b> Write the frozen memtable as a sorted file. fsync the file and the folder.<br>
<b>3.</b> Add one record to the <b>manifest</b>: “file 31 is valid, logs before number 8 are not needed”. fsync.<br>
<b>4.</b> Delete the old log.<br><br>
<b>The manifest decides what exists.</b> Files that it does not name are rubbish from an unfinished job.`],
 ['p', R`The manifest is the small pointer from Unit 2, in the form of a log: “add file 31”, “add 40 and 41, remove 12, 17 and 31”. A merge that replaces three files by two becomes visible through <b>one</b> record, so nobody can see half of it. A second small file, <code>CURRENT</code>, says which manifest is valid.`],
 ['p', R`Each change gets a <b>sequence number</b>, 1, 2, 3, …, for the whole store. It answers three questions. Which of two records is newer, no matter in which file they are? Was this log record already applied? And what did the store look like at a certain moment? A reader who notes the number 5,000 at the start and ignores everything above it sees a stable <b>snapshot</b>, while others go on writing.`],
 ['ex', 'What is lost when the machine stops?', R`64 MB memtable, 25 MB/s, and an fsync of the log every 10 ms.`, [
   R`The memtable is lost, up to 64 MB. All of it is also in the log up to the last fsync.`,
   R`Not in the log on the disk: at most the last 10 ms, 250 KB. If we answer only after the fsync, nobody was told “ok” for them.`,
   R`Restart: read up to two logs (frozen and new), $2 \times 64 = 128$ MB, and insert them again. About a second.`,
   R`Compare Unit 3: there the restart grew with the size of the <i>store</i>. Here it depends only on the size of the <i>memtable</i>. Another line of the bill got better.`]],
 ['trap', R`Waiting too long with an idle table. A store with many small tables (column families) that share one log cannot delete a log as long as <i>one</i> of these tables still has unflushed changes in it. One table that gets a write per hour can keep hundreds of old log files alive. Engines therefore force a flush when the logs become too large.`],
 ['ck', { k: 'choice', q: R`A crash happens after the new sorted file is complete and synced, and before the manifest record is written. What does the restart do?`, o: [
   [R`It adds the complete file to the manifest, because its checksum is right`, false, R`Possible in principle, but nobody knows which logs it replaces. Simple and always right is to forget it.`],
   [R`It deletes the file and replays the log`, true, R`Everything is still in the log. The flush will happen again. Only some work was in vain.`],
   [R`It cannot start, because the memtable is lost`, false, R`The log exists for this case.`]],
   hint: R`Which file decides what exists?`, sol: R`Not in the manifest, not in the world.` }],
 ['ck', { k: 'choice', q: R`Why is it harmless if the restart replays a log whose changes are already in a sorted file?`, o: [
   [R`Because sorted files cannot be changed`, false, R`True, but it does not explain why the double data gives right answers.`],
   [R`Because key, sequence number and value are the same`, true, R`The same news twice is still the same news. Such an operation is called idempotent.`],
   [R`Because the replay compares every record with the files`, false, R`That would be slow, and it is not necessary.`]],
   hint: R`What does a reader see if both copies are found?`, sol: R`“Set 17 to dock 9, number 90” twice changes nothing. “Add 1 to the counter” twice would. So logs should contain results, or operations with numbers.` }]
]},

{ id: 'l3', lv: 2, title: 'Inside a sorted file', goal: 'Follow a lookup through filter, sparse index and block, and compute the memory for them.', b: [
 ['p', R`You have all the parts already. A sorted file, called <b>SSTable</b> (sorted string table), is the immutable file of Unit 2: blocks with prefix compression, one checksum each; behind them an index and a footer. Two things are new: the index is <b>sparse</b>, and there is a <b>filter</b>.`],
 ['viz', 's07_sstable', 'Move through the steps for all four keys. Which of them reads a block in vain?'],
 ['rule', 'Three parts, three answers', R`<b>Filter</b> (a Bloom filter, Workbook 04): is the key in this file? “Surely not” or “perhaps”.<br>
<b>Sparse index</b>: if it is here, in which block? One entry per block.<br>
<b>Block</b>: the truth. About 4 KB, read from the disk or from the <b>block cache</b>.`],
 ['p', R`Remember how the filter works: $k$ hash functions set $k$ bits for each key. If one of the bits of your key is 0, the key was never added. With 10 bits per key and 7 hash functions, the filter says “perhaps” for an absent key in 0.8% of the cases. A key that exists is never denied.`],
 ['ex', 'Memory for one terabyte', R`1 TB of records of 200 bytes, keys of 24 bytes, blocks of 4 KB.`, [
   R`Keys: $10^{12} / 200 = 5$ billion. A complete map (Unit 3) would need $5 \times 10^9 \times 84 = 420$ GB.`,
   R`Blocks: $10^{12} / 4{,}096 = 244$ million. An index entry of about 30 bytes each: 7.3 GB.`,
   R`Filters: $5 \times 10^9 \times 10$ bits $= 6.25$ GB.`,
   R`Together about 14 GB instead of 420. Thirty times less.`,
   R`Still too much? Blocks of 16 KB reduce the index to a quarter. Or cut index and filter into blocks themselves, with a small index above them, and keep only the hot parts in the cache. RocksDB calls this <i>partitioned</i>.`]],
 ['p', R`The <b>block cache</b> holds hot blocks unpacked in memory. It has a weakness that surprises many: after a merge, the same data lies in new files with new block numbers. For the cache these are unknown blocks. A large merge of hot files can empty the useful part of the cache, and reads become slow for a while, although nobody changed anything. Some engines load the blocks of a new file into the cache during the merge.`],
 ['trap', R`Forgetting that filter and index also have to live somewhere. In RocksDB’s default setting, they are loaded with each open file and are <i>not</i> counted in the block cache. With many files, the memory grows beyond all plans. Count them, or let them live inside the cache.`],
 ['ck', { k: 'vec', q: R`A sorted file has 256 MB in blocks of 16,000 bytes. A record has 160 bytes. The filter uses 12 bits per key. How many index entries are there, and how many MB has the filter? (Use 1 MB = 1,000,000 bytes. 2 decimal places)`, a: [16000, 2.4], l: ['index entries', 'filter (MB)'], hint: R`One entry per block. Then count the records.`, sol: R`$256 \times 10^6 / 16{,}000 = 16{,}000$ blocks. Records: $1.6$ million. Filter: $1.6 \times 10^6 \times 12 / 8 = 2.4$ MB.`, miss: [[[16000, 19.2], R`12 <b>bits</b>, not bytes. Divide by 8.`], [[1600000, 2.4], R`The index is sparse: one entry per block, not per record.`]] }],
 ['ck', { k: 'choice', q: R`A colleague wants to delete the sparse index: “The filter already tells us whether the key is in the file.” What is missing?`, o: [
   [R`The filter does not say where in the file the key is`, true, R`Without the index you would read the whole file, or search it with many reads from the disk.`],
   [R`The filter sometimes denies keys that exist`, false, R`A Bloom filter never does this. It errs only in the other direction.`],
   [R`Nothing. A second hash of the key gives the position`, false, R`The file is sorted by key and not by hash. (There are file formats for exact lookups that work like this, and they cannot answer range questions.)`]],
   hint: R`“Is it here?” and “where is it?” are two questions.`, sol: R`The filter saves reads for absent keys, the index makes reads small for present ones.` }]
]},

{ id: 'l4', lv: 2, title: 'The read that opens forty files', goal: 'Compute how many blocks a lookup reads, with and without a filter per file.', b: [
 ['p', R`Each flush creates one more file. After a busy hour there are 40, and a key can be in any of them. A get asks the newest first and stops at the first hit. If the key exists in an old file, or not at all, the get visits <b>all</b> files. 40 reads for the answer “no”.`],
 ['p', R`Workbook 04 promised that you would build this read path with a filter per file. Here it is. The lab does it with real bytes (<code>python3 lab.py lsm</code>), and the figure shows one lookup at a time.`],
 ['viz', 's07_forty', 'With 0 bits, count the reads. Then give 4, 8 and 10 bits per key, and change the key a few times. When do more bits stop being worth it?'],
 ['rule', 'Blocks read per lookup', R`$R$ = number of files whose key range contains the key, $p$ = error rate of a filter.<br><br>
Absent key: $R \cdot p$ blocks on average.<br>
Existing key: 1 block, plus $p$ for each newer file that must be asked before.<br><br>
$p \approx 0.6185^{\,b}$ for $b$ bits per key: 4 bits 15%, 8 bits 2.1%, 10 bits 0.8%, 16 bits 0.05%.`],
 ['ex', 'What the lab measured', R`16,000 keys, 128,000 changes, 10 bits per key, two ways of merging.`, [
   R`Levelled: 3.62 files fit on average. Absent key without filters: 3.62 blocks. With filters: 0.03.`,
   R`Tiered: 8.81 files fit. Without filters 8.81 blocks, with filters 0.07.`,
   R`Check with the rule: $8.81 \times 0.0082 = 0.072$ ✓`,
   R`An existing key needs about 1 block in both cases (0.99 and 1.04). It is below 1 when the memtable already has the answer.`,
   R`So filters make the number of files almost unimportant, <b>for single keys</b>.`]],
 ['p', R`The last three words matter. A range scan asks “all keys from A to B”. A Bloom filter knows single keys only, so it cannot help, and the scan must open every file whose range fits. In the lab, 100 neighbouring keys cost 10.7 blocks with levelled merging and 23.4 with tiered.`],
 ['p', R`Order the costs in your head. A filter check is a few accesses to memory, below a microsecond. A block from the cache is similar. A block from the SSD costs about 80 µs. From object storage it costs 20,000 µs and more. The slower your storage, the more a filter is worth. That is why it is the first thing you add when files move into the cloud.`],
 ['trap', R`Testing lookups only with keys that exist. Many real workloads ask for absent keys most of the time: “is this user already registered?”, “was this ride already counted?”. Without filters these are the most expensive reads of all, because they visit every file.`],
 ['ck', { k: 'num', q: R`50 files may contain a key that does not exist. Each filter errs with 2%. How many blocks are read on average?`, a: 1, l: 'blocks', hint: R`Each file adds its own small chance.`, sol: R`$50 \times 0.02 = 1$. Without filters it would be 50.`, miss: [[0.02, R`That is the value for one file.`]] }],
 ['ck', { k: 'choice', q: R`Your store has 30 overlapping files and filters with 10 bits. Which reads are still slow?`, o: [
   [R`Lookups of absent keys`, false, R`$30 \times 0.8\% \approx 0.24$ blocks on average. This is what filters do best.`],
   [R`Short range scans`, true, R`Each scan must find its starting point in all 30 files: 30 block reads before the first record is returned.`],
   [R`Lookups of keys that were written a second ago`, false, R`They are in the memtable. No file is read.`]],
   hint: R`Which question can the filter not answer?`, sol: R`For scans, only fewer files help, and that means more merging. (Some engines add filters for fixed key prefixes, which help if you always scan inside one prefix.)` }]
]},

{ id: 'l5', lv: 3, title: 'Reading a range: the merging iterator', goal: 'Merge several sorted sources by hand, with the newest version winning and tombstones hidden.', b: [
 ['p', R`“All rides of bike 104 in May.” The records are spread over the memtable and several files. Each source is sorted. We need one sorted answer without doubles, without old versions, and without deleted keys. And we want it <b>piece by piece</b>, because the user may stop after the first ten.`],
 ['viz', 's07_iter', 'Before each step, say which key comes next and which source wins. Watch bike 23.'],
 ['rule', 'The merging iterator', R`Keep one pointer per source. Repeat:<br>
<b>1.</b> Take the <b>smallest key</b> under all pointers.<br>
<b>2.</b> Among the sources that have it, the <b>newest</b> record wins.<br>
<b>3.</b> Move the pointers of <b>all</b> sources that have this key.<br>
<b>4.</b> If the winner is a tombstone, return nothing. Otherwise return the record.<br><br>
With many sources, a <b>heap</b> finds the smallest key in $\log_2 R$ steps.`],
 ['p', R`The same little machine does two jobs. It answers range questions, and it is the inner part of every merge: read several sorted files, write one. The only difference is step 4: a merge may not always drop the tombstone, as you will see in Lesson 7.`],
 ['ex', 'The cost of a scan', R`A scan of 100 records. A block holds 40 records. $R$ sorted runs overlap.`, [
   R`One run: 1 block to find the start, and about 2 or 3 more. Say 3.5.`,
   R`With $R$ runs, the 100 records are spread. The largest run holds most of them.`,
   R`Every other run costs <b>at least one block</b>, even if it contributes nothing. Nobody knows this before looking.`,
   R`So the cost is about $R + \text{(records / records per block)}$ blocks. For $R = 20$: about 22.5.`,
   R`The start is expensive, the rest is cheap. Short scans suffer most from many runs. Long scans hardly notice them.`]],
 ['p', R`A quiet danger are <b>many tombstones in a row</b>. Imagine a queue that is stored in an LSM tree: jobs are inserted at the end and deleted at the front. The question “give me the first job” must step over all tombstones of finished jobs until a merge removes them. A scan that returns one record may read a million. Cassandra has a limit for this and gives up with an error, because the alternative is a query that never ends.`],
 ['trap', R`Moving only the pointer of the winner in step 3. Then the older record of the same key appears in the next round as “smallest key”, and the user gets the bike twice, first with the new dock and then with the old one.`],
 ['ck', { k: 'choice', q: R`Three sources, newest first: A = (3: x, 7: deleted), B = (3: y, 5: z), C = (5: w, 7: v, 9: u). What does a complete scan return?`, o: [
   [R`3: x, 5: z, 9: u`, true, R`3 from A, 5 from B, 7 is hidden by the tombstone in A, 9 from C.`],
   [R`3: x, 5: z, 7: v, 9: u`, false, R`The tombstone for 7 in A is newer than the value in C.`],
   [R`3: x, 3: y, 5: z, 5: w, 9: u`, false, R`Only the newest record of each key counts.`]],
   hint: R`Go key by key: 3, 5, 7, 9.`, sol: R`One line per key, the newest source wins, and a tombstone wins like any other record.` }],
 ['ck', { k: 'num', q: R`A scan needs 60 records. A block holds 20 records. 12 sorted runs overlap. Use the rule of thumb (runs + records ÷ records per block). How many blocks are read?`, a: 15, l: 'blocks', hint: R`Every run costs its first block.`, sol: R`$12 + 60/20 = 15$. With a single run it would be about 4.`, miss: [[3, R`That is only the part for the records. Each run must be opened as well.`]] }]
]},

{ id: 'l6', lv: 2, title: 'Who merges what? Three rules', goal: 'Choose between levelled, tiered and time-window compaction with the bill in your hand.', b: [
 ['p', R`Files pile up, so we merge. But which files, and how often? If we merged everything after each flush, we would have one perfect file and be back at “rewrite everything”. If we never merged, writes would be cheap, and reads and space would explode. All rules live between these two.`],
 ['viz', 's07_lsm', 'Run each rule for about 200 steps (use “50 steps”). Write down the three numbers of the headline for each rule. Who is best at what?'],
 ['rule', 'Three ways to pay', R`Each level is $T$ times larger than the one above it.<br><br>
<b>Levelled</b> (RocksDB default, LevelDB): each level is <b>one</b> sorted run, cut into files. A file that goes down is merged with the files it overlaps. Few runs, little garbage, <b>many copies</b>.<br>
<b>Tiered</b> (Cassandra’s old default, “universal” in RocksDB): a level collects up to $T$ runs, then all of them become one run of the next level. Each byte is copied once per level. <b>Many runs, much garbage.</b><br>
<b>Time windows</b>: for data that arrives in the order of time and expires. Merge only files of the same hour or day, and delete a complete file when its time is over. Almost no copies, no tombstones.`],
 ['an', R`Three ways to keep a kitchen. Levelled: you wash up after every meal. There is always a clean plate, and you are always washing. Tiered: you wash when there are ten dirty stacks. Less work, and a full kitchen. Time windows: paper plates. At the end of the day the whole bag goes out.`],
 ['ex', 'The lab’s comparison', R`The same 128,000 changes on 16,000 keys, $T = 6$ (<code>python3 lab.py lsm</code>).`, [
   R`Bytes written into tables per user byte: levelled <b>10.7</b>, tiered <b>3.5</b>.`,
   R`Space, on average: levelled <b>1.21</b>, tiered <b>2.65</b>.`,
   R`Space at the worst moment, while a merge holds old and new files: levelled 1.36, tiered <b>4.46</b>.`,
   R`Files that fit an absent key: 3.6 and 8.8. Blocks for a scan of 100 keys: 10.7 and 23.4.`,
   R`No rule wins everywhere. Three times fewer writes cost twice the space and twice the work for scans.`]],
 ['rule', 'The bill, two more rows', R`<table class="t"><thead><tr><th>Design</th><th>Write amp.</th><th>Blocks per get</th><th>Range scan</th><th>Space</th><th>Memory</th><th>Restart</th></tr></thead><tbody>
<tr><td>Complete save</td><td>data ÷ changes</td><td>0</td><td>easy</td><td>1–2</td><td>all data</td><td>read everything</td></tr>
<tr><td>Log + map</td><td>1.3–3</td><td>1, absent: 0</td><td>no</td><td>1.3–3</td><td>all keys + 60 B each</td><td>hints of all keys</td></tr>
<tr><td>LSM, levelled</td><td>10–30</td><td>1, absent: ~0.03</td><td>good, few runs</td><td>1.1–1.3</td><td>10 bits per key + 1 entry per block</td><td>replay 1–2 memtables</td></tr>
<tr><td>LSM, tiered</td><td>3–8</td><td>1, absent: ~0.1</td><td>poor, many runs</td><td>2–5, more during merges</td><td>the same</td><td>the same</td></tr></tbody></table>
Blocks per get assume that filters and indexes are in memory.`],
 ['p', R`Mixtures are common. Level 0 is always tiered, because flushed files overlap. Many engines use tiering for the small upper levels, where much is written, and one levelled run for the last level, where 90% of the data lives. That keeps most of the space advantage and saves many copies. Newer versions of Cassandra have one “unified” strategy in which this mixture is a setting.`],
 ['trap', R`Using time windows for data that is not in time order. If corrections for last month arrive today, old and new timestamps mix in one file, windows overlap, and files never expire completely, because one record in them is still young. Then the space grows and nobody sees why.`],
 ['ck', { k: 'choice', q: R`Sensor data: 2 million readings per second, never changed, kept for exactly 14 days, questions are always about one sensor and the last hours. Which rule?`, o: [
   [R`Levelled, because questions need sorted data`, false, R`It would copy each reading 10 times or more, only to throw it away after 14 days.`],
   [R`Time windows of some hours, deleted as whole files`, true, R`Data arrives in time order and dies in time order. Each window is sorted by sensor inside, so the questions read few files.`],
   [R`Tiered without a limit, because it writes least`, false, R`The windows write even less, and tiering would mix old and new, so nothing could be deleted as a whole.`]],
   hint: R`In which order does this data die?`, sol: R`If data expires by age, let files expire by age.` }],
 ['ck', { k: 'choice', q: R`A tiered store holds 2 TB of live data on a disk of 4 TB and is 70% full. An operator starts a complete merge into one file. What is the danger?`, o: [
   [R`The merge may need 2 TB of free space, and 1.2 TB are free`, true, R`Old and new files exist at the same time. The disk fills up, and then normal flushes fail too.`],
   [R`Reads fail during the merge, because the files are locked`, false, R`Files are immutable. Readers go on with the old ones.`],
   [R`The merge deletes keys that are changed during the merge`, false, R`New changes go to newer files, which win when reading.`]],
   hint: R`When may the old files be deleted?`, sol: R`Tiering needs a large reserve. As a rule, keep free space for the largest possible merge.` }]
]},

{ id: 'l7', lv: 3, title: 'Tombstones may not die young', goal: 'Say when a tombstone may be removed, and why data that was deleted can stay on the disk for weeks.', b: [
 ['p', R`A customer deletes her account. The engine writes tombstones, and all questions answer “not there”. Your colleague from the legal department asks: “So the data is gone?” It is not. The old records are still in level 3. And if we are careless, they come back.`],
 ['viz', 's07_tomb', 'Move the time with the rule “drop at the first merge”. When does the wrong answer begin? Then use the right rule and find the moment when space is really freed.'],
 ['rule', 'When a tombstone may go', R`A tombstone may be dropped in a merge only if <b>all three</b> are true:<br>
<b>1.</b> No older file <b>outside</b> this merge can contain the key (last level reached, or ranges and filters prove it).<br>
<b>2.</b> No open snapshot needs the old state.<br>
<b>3.</b> In a replicated store: every replica has heard of the delete, or it is certain that a late one will be refused.`],
 ['p', R`Point 3 is about news between machines. Suppose replica C was switched off when the key was deleted. The others drop the tombstone after their merges. C returns with the old value, sees that the others have <i>nothing</i>, and offers its value as news. The key is back on all machines. Cassandra therefore keeps tombstones for a grace period, 10 days by default, and demands that you repair all replicas within this time.`],
 ['ex', 'How long does a deleted record live?', R`A levelled store with $T = 10$: level 1 has 256 MB, level 2 has 2.56 GB, level 3 has 25.6 GB, level 4 has 256 GB. Users write 1 MB/s.`, [
   R`The tombstone must travel down to level 4. To push it out of a level, on average about as much new data must arrive as the level holds.`,
   R`Level 3 is passed after about 25.6 GB of new data: $25{,}600 / 1 = 25{,}600$ s, seven hours.`,
   R`But in level 3, files are chosen by their key range. If nobody writes near this key, or the store becomes quiet, the tombstone can sit there for weeks.`,
   R`Nothing in the rules of the merge promises an end. “Deleted” and “erased” are two different events.`,
   R`Repair: a rule by age. Files whose oldest tombstone is over, say, 5 days old are merged first. RocksDB has such an option (a time to live for files, and periodic compaction).`]],
 ['p', R`Another tool is the <b>range tombstone</b>: one record that says “everything from A to B is deleted”. It makes “delete all rides of customer 88” cheap to write. Readers must then check each record against these ranges, so thousands of them make reads slow.`],
 ['trap', R`Promising “deleted within 24 hours” because the API said ok. If a law or a contract gives a time limit, you need a merge rule that enforces it, a way to measure the age of the oldest tombstone, and the same answer for snapshots, backups and replicas. Unit 7 shows a shortcut: throw away a key instead of the data.`],
 ['ck', { k: 'choice', q: R`A merge takes a file from level 1 and the overlapping files of level 2. It meets a tombstone for key K. Level 3 exists. When may it drop the tombstone?`, o: [
   [R`Always, because level 2 is older than level 1`, false, R`Level 3 is older still.`],
   [R`If no file in level 3 or below can contain K`, true, R`Then nothing older exists outside the merge. The key range of the files is in the manifest, so this check costs almost nothing.`],
   [R`If K was deleted more than an hour ago`, false, R`Time proves nothing about older files.`]],
   hint: R`Who could still tell the old story?`, sol: R`A clever engine drops tombstones early when it can prove that they have no more work. (Snapshots and replicas must agree as well.)` }],
 ['ck', { k: 'choice', q: R`A store has 100 GB of live data and grows by 5 GB per day, although as much is deleted as inserted. Monitoring shows a snapshot that was opened 9 days ago by a forgotten export job. What is the connection?`, o: [
   [R`None. Snapshots are only a number and need no space`, false, R`The number needs no space. What it protects does.`],
   [R`Merges must keep all versions that the snapshot can see`, true, R`An old snapshot freezes the garbage collection. Close it and the next merges free the space. PostgreSQL has the same problem with long transactions.`],
   [R`The export job writes its results into the store`, false, R`Possible, but the question describes the well-known effect of an old reader.`]],
   hint: R`What does a reader with an old sequence number still have the right to see?`, sol: R`Measure the age of the oldest snapshot and set an alarm. It is one of the most useful alarms for any store with versions.` }]
]},

{ id: 'l8', lv: 3, title: 'When writers are faster than the merge', goal: 'Compute whether a store keeps up, how fast debt grows in a wave, and how long it takes to pay it back.', b: [
 ['p', R`Monday, 8 o’clock. Everybody takes a bike. The store has accepted 80 MB per second without any problem for five minutes. Then writes suddenly need a second instead of a millisecond. Nothing is broken. The engine is defending itself.`],
 ['p', R`Every byte that a user writes orders work for later. This open work is called <b>compaction debt</b>. As long as merges are quicker than new orders, all is well. In a wave the debt grows. If the engine did nothing, level 0 would get hundreds of files, every read would open all of them, and the disk would fill with garbage. So the engine slows its users down.`],
 ['viz', 's07_debt', 'Press Run. Then choose a wave of × 8. When do the users feel it? Which slider helps most?'],
 ['rule', 'Debt is a queue', R`$w$ = user rate, $a$ = merge work per user byte, $c$ = bandwidth for merging.<br><br>
<b>Stable</b> only if $w \cdot a \lt c$.<br>
In a wave the debt grows by $w_{\text{wave}} \cdot a - c$ per second.<br>
Afterwards it shrinks by $c - w \cdot a$ per second.<br><br>
RocksDB’s defaults: merge level 0 at <b>4</b> files; slow writers down at <b>20</b> files or 64 GB of debt; stop them at <b>36</b> files or 256 GB.`],
 ['ex', 'A wave in numbers', R`Normally 20 MB/s, in the wave 80 MB/s for 300 s. $a = 10$. The merges may use 400 MB/s.`, [
   R`Normally: $20 \times 10 = 200$ MB/s of work. Load 50%. Healthy.`,
   R`Wave: $80 \times 10 = 800$ MB/s of work, twice as much as possible. Debt grows by 400 MB/s.`,
   R`After 160 s the debt is 64 GB, and the engine begins to slow down.`,
   R`Without the brake it would be 120 GB after 300 s.`,
   R`Paying back: $400 - 200 = 200$ MB/s, so 600 s for 120 GB. Twice as long as the wave. The nearer the normal load is to 100%, the longer you remember each wave.`]],
 ['p', R`What can you do? <b>More bandwidth</b>: more merge threads, if disk and processor have room. <b>Less work per byte</b>: another merge rule, larger memtables, large values outside the tree (Lesson 11). <b>Smooth the wave</b>: put a queue in front (Workbook 08). And <b>show it</b>: the debt is visible minutes before users feel it. It is one of the best warning signals a storage engine has.`],
 ['p', R`Notice also a conflict that has no perfect answer. Merges and users share one disk. If merges run at full speed, each read waits longer. If they are slowed too much, debt grows, and later everything waits. Good engines limit the merges to a steady speed that is slightly above the average need, and do not let them sprint.`],
 ['trap', R`Load tests of ten minutes. In a wave, the store accepts writes at the speed of the log and builds up debt. The graph looks wonderful. After an hour it shows the truth: the speed at which merges can keep up. Test until the debt no longer grows, and report <b>that</b> number.`],
 ['ck', { k: 'num', q: R`Each user byte causes 12 bytes of merge work. The disk can give 600 MB/s to merges. What is the highest user rate that the store can sustain for ever, in MB/s?`, a: 50, l: 'MB/s', hint: R`$w \cdot a = c$.`, sol: R`$600 / 12 = 50$ MB/s. In practice stay clearly below, so that there is something left for paying back.`, miss: [[7200, R`Divide the bandwidth by the work per byte.`]] }],
 ['ck', { k: 'vec', q: R`Normal load: 10 MB/s, wave: 60 MB/s for 200 s, $a = 10$, merge bandwidth 300 MB/s. How large is the debt after the wave (GB), and how many seconds does it take to pay it back?`, a: [60, 300], l: ['debt (GB)', 'seconds to pay back'], hint: R`Growth per second in the wave, then shrinking per second afterwards.`, sol: R`Wave: $600 - 300 = 300$ MB/s for 200 s = 60 GB. Afterwards: $300 - 100 = 200$ MB/s: $60{,}000 / 200 = 300$ s.`, miss: [[[60, 200], R`After the wave, normal traffic still creates 100 MB/s of new work.`]] }]
]},

{ id: 'l9', lv: 4, title: 'Where the amplification comes from', goal: 'Derive write, read and space amplification for both rules, and compare the formulas with a measurement.', b: [
 ['p', R`You have seen measured numbers. Now derive them, because then you can answer “what if the data grows ten times?” without a test. We use a simple model: keys are evenly distributed, a level is merged as a whole, and level $i$ is $T$ times larger than level $i-1$.`],
 ['rule', 'How many levels?', R`Memory holds 1 unit. The levels hold $(T-1)$, $(T-1)T$, $(T-1)T^2$, … units. Their sum up to level $L$ is $T^L - 1$. So for $N$ units of data
$$L = \log_T (N + 1).$$
Data grows ten times with $T = 10$: exactly one more level. That is why these trees cope so well with growth.`],
 ['ex', 'Copies per level', R`A level receives batches from above. Each batch is as large as the whole level above.`, [
   R`After $T - 1$ batches the level is full. The next one pushes everything down.`,
   R`<b>Tiered</b>: a batch is laid beside the others. Written once. Per level: 1 copy.`,
   R`<b>Levelled</b>: batch $j$ is merged with the $j - 1$ batches that are already there. So $j$ batches are written for one new one.`,
   R`Average over $j = 1 \dots T-1$: $\dfrac{1 + 2 + \dots + (T-1)}{T - 1} = \dfrac{T}{2}$ copies per level.`,
   R`With the flush: tiered $1 + L$, levelled $1 + L \cdot \dfrac{T}{2}$. If an engine keeps each level always full and moves one file at a time, it meets a full level each time, and up to $T$ copies per level are possible instead of $T/2$.`]],
 ['p', R`<b>Runs.</b> Levelled has one per level: $L$. Tiered has up to $T - 1$ per level: $L(T-1)$. Multiply by the error rate of the filter for absent keys, and add one block per run for scans.`],
 ['p', R`<b>Space.</b> In the levelled tree, the last level holds the share $1 - 1/T$ of everything. In the worst case, all upper levels contain only new versions of keys that are also in the last one. Then the factor is at most $\frac{1}{1 - 1/T} = \frac{T}{T-1}$: 1.11 for $T = 10$. In the tiered tree, the $T - 1$ runs of the last level can all contain the same keys: up to about $T$.`],
 ['viz', 's07_amp', 'Start at T = 2: one point. Then raise T and watch the curves run apart. Why does the levelled curve have a minimum?'],
 ['ex', 'Theory against the lab', R`The lab’s store holds about 68 memtables of data, $N = 68$.`, [
   R`$T = 6$: $L = \log_6 69 = 2.36$. Tiered: $1 + 2.36 = 3.4$. Measured 3.5 ✓`,
   R`Levelled: between $1 + 2.36 \times 3 = 8.1$ and $1 + 2.36 \times 6 = 15.2$. Measured 10.7 ✓ (it moves files one by one).`,
   R`$T = 10$: $L = 1.84$. Tiered 2.8, measured 2.9 ✓. Levelled 10.2 to 19.4, measured 11.0 ✓`,
   R`Space, levelled, $T = 6$: $6/5 = 1.20$. Measured 1.21 ✓`,
   R`Space, levelled, $T = 3$: the formula says 1.5. Measured <b>2.12</b> ✗. Why?`]],
 ['p', R`The formula assumed that the <b>last level is full</b>. With $T = 3$ the data had just begun a new level, so the last level was hardly larger than the one above, and the upper levels held as much garbage as there was data. RocksDB answers with <b>dynamic level sizes</b> (now the default): it measures the last level and computes the target sizes of the others from it, from bottom to top. Then the ratio $T$ always holds where it matters.`],
 ['trap', R`Using $T/2$ or $T$ as a law. Real keys are not evenly spread. If 5% of the keys get most of the writes, many versions already meet in the memtable or in level 1 and disappear there, and the amplification is much lower. If your keys always grow, files hardly overlap and can simply be moved down. Calculate with the model, then measure with <i>your</i> keys.`],
 ['ck', { k: 'vec', q: R`A store holds 9,999 memtables of data, $T = 10$. How many levels are there? Give the write amplification for tiered and for levelled (with $T/2$ copies per level), including the flush.`, a: [4, 5, 21], l: ['levels', 'tiered', 'levelled'], hint: R`$\log_{10}(10{,}000)$.`, sol: R`$L = 4$. Tiered: $1 + 4 = 5$. Levelled: $1 + 4 \times 5 = 21$.`, miss: [[[4, 5, 41], R`That is the upper limit with $T$ copies per level. The question asks for $T/2$.`], [[4, 4, 20], R`Do not forget the flush.`]] }],
 ['ck', { k: 'choice', q: R`Somebody lowers $T$ from 10 to 4 in a levelled store “to halve the write amplification”. Data ÷ memory = 10,000. What does the model say?`, o: [
   [R`It falls from 21 to about 8.4, in proportion to T`, false, R`The number of levels grows at the same time: from 4 to 6.6.`],
   [R`It falls from 21 to about 14, and the number of runs rises from 4 to almost 7`, true, R`$1 + 6.64 \times 2 = 14.3$. More levels eat up a part of the gain, and scans must open more runs. Space also gets worse: $4/3$ instead of $10/9$.`],
   [R`It rises, because more levels always mean more copies`, false, R`More levels, but fewer copies per level. The product still falls here.`]],
   hint: R`Compute $L$ again for $T = 4$: $\log_4 10{,}001 = 6.64$.`, sol: R`The product $\frac{T}{2}\log_T N$ has its minimum near $T = e$ and is flat there. Below 4 there is nothing more to win.` }]
]},

{ id: 'l10', lv: 4, title: 'Where to spend the filter memory', goal: 'Explain why small levels deserve more bits per key than large ones, and compute the gain.', b: [
 ['p', R`Memory for filters is expensive: at 10 bits per key, 5 billion keys need 6.25 GB. Everybody gives each key the same number of bits. In 2017, researchers showed with a system called <b>Monkey</b> that this wastes memory. The same bits, distributed in another way, avoid most of the useless reads.`],
 ['p', R`The intuition needs no calculus. An absent key asks <b>every level once</b>. A mistake in level 1 costs one block, and a mistake in level 4 costs one block. The price of a mistake is the same everywhere. But the price of <b>avoiding</b> mistakes is not. One more bit per key costs level 1 a tiny amount, because it has 1,000 times fewer keys than level 4.`],
 ['an', R`Four doors into a house, and a burglar tries each of them. One is a small window, one is a garage gate. If a lock costs money per square metre, you first make the small openings perfect.`],
 ['viz', 's07_monkey', 'Average 10 bits, T = 10, 4 levels. Predict how many bits level 1 gets. Then lower the average to 2 and look at the last level.'],
 ['rule', 'The best distribution', R`Minimise $\sum_i p_i$ (blocks read in vain) while $\sum_i n_i b_i$ (memory) is fixed, with $p_i = e^{-b_i (\ln 2)^2}$.<br><br>
Result: <b>the error rate of a level must be proportional to its number of keys</b>, $p_i \propto n_i$.<br>
Each level that is $T$ times smaller gets $\dfrac{\ln T}{(\ln 2)^2}$ more bits per key: 4.8 for $T = 10$.`],
 ['ex', 'Why proportional?', R`One more tiny piece of memory $dM$ goes to level $i$.`, [
   R`Spread over $n_i$ keys, each key gets $db = dM / n_i$ more bits.`,
   R`The error rate falls by $p_i (\ln 2)^2 \cdot dM / n_i$.`,
   R`At the best distribution, every level must give the same gain for this piece. Otherwise you would move memory from one to the other.`,
   R`So $p_i / n_i$ is the same for all levels: $p_i \propto n_i$ ✓`,
   R`$T = 10$, 4 levels, 10 bits on average. Uniform: $4 \times 0.0082 = 0.033$ useless reads. Best: the last level gets 9.5 bits and $p = 1.06\%$, the others 14.3, 19.1 and 23.8 bits. Sum: 0.0106 × 1.111 = <b>0.0117</b>. Nearly three times fewer, for free.`]],
 ['p', R`There is a deeper consequence. With uniform filters, useless reads grow with the number of levels. With the best distribution the sum is $p_L(1 + \frac{1}{T} + \frac{1}{T^2} + \dots)$, which never exceeds $p_L \cdot \frac{T}{T-1}$. <b>It no longer grows with the data.</b> The store gets 100 times larger, and an absent key costs the same.`],
 ['p', R`When is it <i>not</i> worth it? If nearly all your lookups find their key, the last level’s filter is hardly useful at all: the key is there anyway, so its block must be read. Then you may even leave out the filter of the last level and save 90% of the memory. RocksDB has an option for exactly this. So first measure the share of lookups that find nothing.`],
 ['trap', R`Optimising the average and forgetting the cache. Filters only help if they are <b>in memory</b>. A perfect distribution of 6 GB does not help a machine that can keep 2 GB of filters in its cache. Then each lookup first loads filter blocks from the disk, and these reads cost more than the ones they avoid.`],
 ['ck', { k: 'num', q: R`Size ratio $T = 6$. How many more bits per key should a level get than the next larger one? Use $(\ln 2)^2 = 0.4805$ and $\ln 6 = 1.7918$. (2 decimal places)`, a: 3.73, l: 'bits', hint: R`$\ln T / (\ln 2)^2$.`, sol: R`$1.7918 / 0.4805 = 3.73$.`, miss: [[2.59, R`You divided by $\ln 2$ once. It must be squared.`]] }],
 ['ck', { k: 'choice', q: R`A store has exactly one hot kind of question: lookups of keys that always exist, mostly in the last level. Memory is short. Where do you save filter bits first?`, o: [
   [R`In level 1, because it is the smallest`, false, R`Its filter costs almost nothing and avoids a read in nearly every lookup.`],
   [R`In the last level, since the key is there anyway`, true, R`The filter of the last level has 90% of the bits and only helps for absent keys.`],
   [R`Equally in all levels`, false, R`Then the small levels, whose filters are so valuable here, make mistakes too.`]],
   hint: R`In which level does the filter ever save a read, if the key is in the last one?`, sol: R`Filters of the upper levels say “not here” and save a read each. The last filter would say “yes” in any case.` }]
]},

{ id: 'l11', lv: 4, title: 'Take large values out of the tree', goal: 'Compute when it pays to store only pointers in the LSM tree, and name what gets worse.', b: [
 ['p', R`Merging sorts <b>keys</b>. The values are only passengers. If a value has 4 KB and a key 24 bytes, then 99% of the bytes that a merge moves are passengers. In 2016 the authors of <b>WiscKey</b> asked: why do they travel at all?`],
 ['rule', 'Separate keys and values', R`Append large values to a separate log of values. In the tree, store only the key and a <b>pointer</b> (file, position, length).<br><br>
The tree becomes small: fewer levels, cheap merges, more of it fits in the cache. The value is written once, and again when its log is cleaned.<br><br>
$$\text{WA} \approx \frac{(k + 12) \cdot w + (k + v) \cdot \frac{1}{1 - e}}{k + v}$$
for key $k$, value $v$, tree amplification $w$, and valid share $e$ of the cleaned value files.`],
 ['p', R`Look at it again: this is Unit 3 and Unit 4 together. The value log is a Bitcask, and its “map” is an LSM tree on the disk instead of a table in memory.`],
 ['viz', 's07_kvsep', 'Find the value length at which the written bytes halve. Then look at the row “Scan”: at which length does separation stop hurting scans?'],
 ['ex', '1 KB values and 64-byte values', R`Key 24 bytes, tree amplification 11, value files are cleaned at 40% valid data (factor 1.67).`, [
   R`Values of 1,024 bytes, inside the tree: 11.`,
   R`Separated: $(36 \times 11 + 1{,}048 \times 1.67) / 1{,}048 = 0.38 + 1.67 = 2.05$. Five times less.`,
   R`Values of 64 bytes, separated: $(36 \times 11 + 88 \times 1.67) / 88 = 4.5 + 1.67 = 6.2$. Still less written.`,
   R`But now scan 100 neighbours. Inside the tree: 8.8 KB in a row, a few blocks. Separated: 100 reads at 100 places.`,
   R`So for small values you save writes that you may not need to save, and you destroy scans. The limit in practice lies between some hundred bytes and some kilobytes.`]],
 ['p', R`What else gets worse? <b>Cleaning.</b> To know whether a value is still valid, the cleaner must ask the tree, which is a random lookup per value. (RocksDB’s variant, called BlobDB, avoids this: merges count how much garbage each value file has, and old files are cleaned as part of the merge.) <b>Space.</b> Garbage in the value log is noticed later. <b>Recovery.</b> There are two kinds of files whose states must fit together: the value must be durable before the key that points to it. <b>Deletes.</b> A deleted value stays until its file is cleaned.`],
 ['p', R`It loses clearly in three cases: values below a few hundred bytes; workloads that live from range scans; and workloads in which most values are overwritten quickly, so that they would have died in the memtable or level 0 anyway.`],
 ['trap', R`Setting the limit so low that everything goes out of the tree. Then you have a Bitcask with a slower map. Choose the limit so that <b>most bytes</b> leave the tree, but <b>few keys</b> do.`],
 ['ck', { k: 'num', q: R`Key 20 bytes, pointer 12 bytes, value 2,000 bytes, tree amplification 10. The value log is written once and is not cleaned yet (factor 1). What is the total write amplification? (2 decimal places)`, a: 1.16, l: 'times', hint: R`Tree: 32 bytes ten times. Value log: 2,020 bytes once. User: 2,020 bytes.`, sol: R`$(320 + 2{,}020) / 2{,}020 = 1.16$.`, miss: [[10, R`That is the value without separation.`], [0.16, R`This is only the tree’s part. The value itself is also written.`]] }],
 ['ck', { k: 'choice', q: R`In which order must an engine with separated values make things durable, before it says “ok”?`, o: [
   [R`First the key with its pointer in the tree’s log, then the value`, false, R`A crash in between leaves a key that points to nothing.`],
   [R`First the value, then the key with the pointer`, true, R`A crash in between leaves a value that nobody points to: garbage, not an error. Bytes first, then the name. You know this order from Unit 1.`],
   [R`The order does not matter if both have checksums`, false, R`A checksum would notice the missing value, but the promise “ok” is already broken.`]],
   hint: R`Which half-finished state is harmless?`, sol: R`Garbage is harmless, a dangling pointer is not. The same order returns in Unit 6 for object stores.` }]
]}
],
practice: [
 [1, R`Write down everything that happens, on the disk and in memory, when a user changes bike 17 in an LSM store, until the old value has really disappeared. Use the words log, memtable, flush, level 0, merge.`, R`Which steps does the user wait for?`, R`(1) The change gets a sequence number and is appended to the log; the shared fsync makes it durable. (2) It is inserted into the memtable. The user gets “ok”. (3) The memtable is full, is frozen, and is flushed as a sorted file into level 0; the manifest names the file, and the old log is deleted. (4) When level 0 has 4 files, they are merged with level 1. If the old value lies in level 1, it disappears now. (5) Otherwise the new record travels down with later merges until it meets the old one. Until then both occupy space, and reads find the new one first. The user waits only for (1) and (2).`],
 [1, R`Merge by hand (newest first): F3 = (b: 9, d: deleted), F2 = (a: 4, b: 7, d: 2), F1 = (a: 1, c: 5, d: 8). Give the output (a) for a user’s scan, (b) for a merge of F3 and F2 only, (c) for a merge of all three when F1 is the oldest file of the store.`, R`What must (b) do with d?`, R`(a) a: 4, b: 9, c: 5. (b) a: 4, b: 9, d: deleted. The tombstone must stay, because F1 still contains d: 8. (c) a: 4, b: 9, c: 5. Nothing older exists, so the tombstone goes. A weak answer drops d in (b), and d: 8 comes back.`],
 [2, R`A store has 800 GB of data in records of 400 bytes, blocks of 8 KB, index entries of 32 bytes, and 10 filter bits per key. How much memory do index and filters need? What changes with blocks of 32 KB, and who pays?`, R`Count blocks and keys. Take 8,000 and 32,000 bytes per block.`, R`Blocks: $800 \times 10^9 / 8{,}000 = 100$ million, index 3.2 GB. Keys: 2 billion, filters 2.5 GB. Together 5.7 GB. With 32 KB blocks: 25 million blocks, index 0.8 GB, filters unchanged: 3.3 GB. Who pays: every single lookup reads and unpacks four times as much, and the block cache holds four times fewer different blocks. Scans get slightly faster. An alternative that keeps small blocks: a partitioned index, whose lower part lives in the block cache.`],
 [2, R`Users write 15 MB/s into a levelled store with $T = 10$ and a write amplification of 25 (log included). (a) How many MB/s reach the disk? (b) The SSD has 7.68 TB and is guaranteed for 1 drive write per day. Is that enough? (c) Name three measures and what each costs.`, R`(b): 7.68 TB per day are how many MB/s?`, R`(a) 375 MB/s. (b) $7.68 \times 10^{12} / 86{,}400 = 89$ MB/s allowed. The store writes four times as much: the guarantee would be used up in 14 months instead of 5 years. (c) Tiered merging: WA about 6, 90 MB/s, borderline; costs space (2 to 4 times) and slower scans. Separate large values, if values are over 1 KB: costs scans and more complicated cleaning. A larger memtable (for example 1 GB): one level less, WA about 20, and more overwrites meet in memory; costs memory and a longer restart. SSDs with 3 drive writes per day: cost money. A strong answer also asks whether the 15 MB/s are necessary, for example indexes that nobody uses.`],
 [2, R`Why is level 0 always special? Explain what happens to reads, merges and writes if level 0 has 30 files, and why the engine cannot simply merge two of these files with level 1 in parallel to the other 28.`, R`Which key range does a flushed file cover?`, R`A flushed file contains whatever arrived in the last seconds, so it covers nearly the whole key range. All 30 files overlap. Reads: each lookup asks 30 filters and each scan opens 30 files. Merges: a merge of level 0 with level 1 touches almost all of level 1, so two such merges would touch the same files and must run one after the other. That makes level 0 the narrow place of the whole tree. If the older files stay and only newer ones went down, an old version would lie <i>above</i> a new one, and the search from top to bottom would give wrong answers. So always the oldest files first, or all. Writes: at 20 files RocksDB slows the users down, at 36 it stops them. Helpful: split one large merge by key ranges over several cores, or merge level 0 files among themselves first.`],
 [3, R`A queue table: jobs get the key “time + id”, workers take the smallest key and delete it. 2,000 jobs per second, tombstones survive 30 minutes on average until a merge removes them. How many tombstones does “give me the next job” step over? What do you change (a) in the engine settings, (b) in the design of the application?`, R`2,000 per second × 1,800 seconds.`, R`3.6 million tombstones. At perhaps 10 million records per second from the cache, that is 0.36 s for each question, and all workers ask it. (a) Merge files with many tombstones first; smaller files in the upper levels; time windows, so that complete files die. (b) Remember the position: workers ask “the first job with a key larger than the last one that I took” instead of starting at the front. This one change lets the search jump over the tombstones, because the index leads directly behind them. A checkpoint of this position is updated from time to time. Or use a real queue or log (Workbook 08), which deletes by position. A strong answer notes the danger with (b): jobs that arrive late with an older time are missed, so the position must stay behind the slowest writer.`],
 [3, R`Your store runs with $w \cdot a = 80\%$ of the merge bandwidth. Management asks for a new index that doubles the user bytes for a third of the writes. What happens to the load? What do you answer, and which experiment do you run before?`, R`One third of the bytes count twice.`, R`User bytes grow by the factor $1 + 1/3 = 1.33$. Load: $80\% \times 1.33 = 107\%$. The debt will grow for ever, first unnoticed: the store will work for hours, and then the engine will slow down the writers until exactly the possible rate is left, about 6% less than wanted. Answer: not without more bandwidth or less work per byte. Options: tiered merging for the new index only, since it is separate data with its own rule; more bandwidth; building the index on another system. Experiment: a copy of the real write stream at 1.33 times the volume against a store with <b>full</b> size, for longer than the largest level needs to be rewritten, while the debt is recorded. A test with an empty store shows nothing. A strong answer also says that at 80% a wave already takes long to recover from, so the reserve was too small before.`],
 [3, R`An engineer enables “compress everything with the strongest method” in all levels. Writes stall. Use the structure of the tree to propose a better setting, with numbers for $T = 10$.`, R`Where are the bytes? Where is the work?`, R`The last level holds 90% of the bytes, and each of the upper levels takes part in as many copies as the last one. With 4 levels, about a quarter of the merge work writes into each level. So strong compression everywhere makes the processor pay for all copies and saves space for only 10% of the data in the upper ones. Better: no compression in level 0 and 1 (they are small, hot and short-lived), LZ4 in the middle, zstd with a dictionary in the last level. Space: nearly the same as with strong compression everywhere. Processor work: about a quarter to a third. This is the usual recommendation for RocksDB. The strong answer checks that the processor and not the disk is the narrow place, because stronger compression also <i>reduces</i> disk writes.`],
 [4, R`Derive the best size ratio $T$ for the levelled model $\text{WA} = 1 + \frac{T}{2}\log_T N$. Then explain why real systems use $T = 10$ although the optimum is much smaller.`, R`Write $\log_T N = \ln N / \ln T$ and minimise $T / \ln T$.`, R`$\frac{d}{dT}\frac{T}{\ln T} = \frac{\ln T - 1}{(\ln T)^2} = 0$ gives $T = e \approx 2.72$. For $N = 10^4$: $T = 3$ gives $1 + 1.5 \times 8.4 = 13.6$; $T = 4$: 14.3; $T = 10$: 21. So $T = 10$ writes 50% more than the best value. Reasons for 10: (1) <b>space</b>: the worst case is $T/(T-1)$: 1.5 for $T = 3$, 1.11 for $T = 10$. On expensive SSDs, a quarter less space can be worth more than writes. (2) <b>runs</b>: 4 instead of 8.4, so scans open half as many files. (3) The model assumes even keys; with real, uneven keys the copies per level are often clearly below $T/2$, which helps large $T$ more. (4) Fewer levels mean fewer index and filter lookups in the processor. The curve is a compromise with a price list, and the price list depends on your hardware. A weak answer stops at $T = e$.`],
 [4, R`Combine three things: tiered upper levels, one levelled run in the last level (“lazy levelling”), and filters according to Monkey. Give write amplification, runs, useless reads and space for $T = 10$, $L = 4$, 10 bits per key on average, and compare with pure levelled and pure tiered. For which workload is each of the three the best?`, R`Treat the last level as levelled ($T/2$ copies) and the other three as tiered (1 copy each).`, R`<table class="t"><thead><tr><th></th><th>Levelled</th><th>Lazy</th><th>Tiered</th></tr></thead><tbody><tr><td>WA (with flush)</td><td>1 + 4·5 = 21</td><td>1 + 3 + 5 = 9</td><td>1 + 4 = 5</td></tr><tr><td>Runs, all levels full</td><td>4</td><td>3·9 + 1 = 28</td><td>36</td></tr><tr><td>Space, worst case</td><td>1.11</td><td>about 1.11 (last level is one run)</td><td>up to about 10</td></tr></tbody></table>Useless reads with the best distribution: in the lazy tree, the 27 upper runs hold only 10% of the keys, so extra bits are cheap there. The error of the last run stays near 1% and the sum over the upper runs is small, of the same order as in the levelled tree. (Calculate: $p_i \propto$ size of the run.) So for <b>single lookups</b> the lazy tree is nearly as good as the levelled one, with less than half of the writes and the same space. It loses for <b>short scans</b>, which open 28 runs instead of 4. Best use: levelled for many scans, lazy for lookups and heavy writes, tiered for write floods where space is cheap. This design was described in 2018 under the name Dostoevsky. The strong answer says what the model hides: during the merge into the last level, the space rises for a short time, and the large merges come in waves.`]
]});
}
