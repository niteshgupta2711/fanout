{
COURSE.push({ id: 'c7', num: '7', title: 'Judgment: skip work, move old data, defend a design', blurb: 'Avoid useless questions with a Bloom filter, let old rows leave safely, learn from systems that grew, and pass the interview.', lessons: [

{ id: 'l1', lv: 2, title: '“Certainly not here”: the Bloom filter', goal: 'Explain how a few bits can answer “certainly not” or “perhaps”, and why it never forgets a stored key.', b: [
 ['p', R`A pharmacy chain keeps ten years of prescriptions. For each new one, a program asks the archive: “have we seen this number before?” The answer is almost always <b>no</b>, and each no costs a disk read or a trip over the network. Can we get the cheap answer “no” without asking?`],
 ['an', R`A cloakroom keeps a board with 100 lamps. When you hand in a coat, the attendant turns your name into three lamp numbers and switches those lamps on. Later somebody asks for a coat. The attendant looks at that name’s three lamps. If <b>one is off</b>, the coat was surely never handed in. If all three are on, it <i>may</i> be here, or other guests have switched on just these lamps. Only then does he walk to the racks.`],
 ['rule', 'Bloom filter', R`A row of $m$ bits, all 0, and $k$ hash functions.<br>• <b>Add a key</b>: set its $k$ bits to 1.<br>• <b>Ask</b>: if any of its $k$ bits is 0, the key was <b>certainly never added</b>. If all are 1, it was <b>perhaps</b> added: go and look.<br><br>There are no false “no” answers, because bits are never switched off. There are some false “perhaps” answers.`],
 ['viz', 's04_bloom', 'Add three or four numbers, then ask for some that you did not add. Can you find a false “perhaps”?'],
 ['p', R`Where do we use it here? In front of anything where most questions end with “not found”: a short-link service that is scanned with invented codes; a check “was this ID already imported?”; and inside many NoSQL stores. Stores like Cassandra write data in many sorted files. For a read, the filter of each file says “certainly not in this one”, and most files are never opened (Workbook 07 builds this).`],
 ['trap', R`Using the “perhaps” as a yes. A shop blocks a customer because a filter says that the card number is on the list of stolen cards. With a 1% error rate it insults one honest customer in 100. “Perhaps” means only: now ask the real list.`],
 ['ck', { k: 'choice', q: R`Three keys were added. For a fourth key X, the filter finds that two of its three bits are 1. What do you know?`, o: [
  [R`X was probably added, because most of its bits are set`, false, R`If X had been added, <b>all</b> its bits would be 1. One zero is a proof.`],
  [R`X was certainly not added`, true, R`Adding X would have set all three bits, and bits are never cleared.`],
  [R`Nothing, because the bits may come from other keys`, false, R`The ones may come from others. The zero cannot be explained if X was added.`]],
  hint: R`What would the zero bit look like if X had been added?`, sol: R`One zero is enough for a certain no. That is the whole strength of the structure.` }],
 ['ck', { k: 'num', q: R`50,000 questions per second reach a store, and 90% of them are for keys that do not exist. A filter in front lets 1% of these pass by mistake. How many questions per second still reach the store?`, a: 5450, l: 'questions per second', hint: R`Real ones always pass. Add 1% of the others.`, sol: R`Existing keys: 5,000, all pass. Missing keys: $45{,}000 \times 1\% = 450$. Together 5,450 instead of 50,000.`, miss: [[450, R`The 5,000 questions for existing keys must also reach the store.`], [500, R`1% applies only to questions for missing keys, and the real ones all pass.`]] }]
]},

{ id: 'l2', lv: 3, title: 'How many bits, and how it goes wrong', goal: 'Size a Bloom filter from the number of keys and the error rate, and avoid its three operating mistakes.', b: [
 ['p', R`More bits per key mean fewer errors. More hash functions help first and hurt later: each key then sets more bits, and the board fills up with ones. There is a best point, and you can calculate it.`],
 ['rule', 'The sizes', R`For $n$ keys and an error rate $p$:
$$m = \frac{-n \ln p}{(\ln 2)^2} \approx 1.44\, n \log_2\frac1p \text{ bits}, \qquad k = \frac{m}{n} \ln 2.$$
Two numbers to remember: <b>10 bits per key give about 1%</b>, and every further factor of 10 costs <b>4.8 bits more</b>. The size of the keys does not matter at all.`],
 ['ex', 'Where the formula comes from, and 100 million keys', R`After $n$ keys, $kn$ bits were set at random places in $m$. How large is the error, and how large must the filter be for 1%?`, [
  R`A given bit is still 0 with chance $(1 - \frac1m)^{kn} \approx e^{-kn/m}$.`,
  R`A wrong “perhaps” needs $k$ ones: $p \approx \left(1 - e^{-kn/m}\right)^k$.`,
  R`This is smallest when half of the bits are 1, so $e^{-kn/m} = \frac12$ and $k = \frac{m}{n}\ln 2$. Then $p = 2^{-k}$.`,
  R`For $p = 1\%$: $m/n = 9.59$ bits and $k = 6.6$, so 7.`,
  R`For 100 million keys: $9.59 \times 10^8$ bits $= 120$ MB. The keys themselves, with 40 bytes each, would need 4 GB.`,
  R`Check with $k = 7$: $(1 - e^{-7/9.59})^7 = 1.0\%$ ✓`]],
 ['viz', 's04_fpr', 'Find the best number of hash functions for 10 bits per key. Then set “keys really added” to twice the plan.'],
 ['rule', 'Three ways to break it', R`<b>1. Growth.</b> A filter planned for 100 million keys and filled with 200 million does not have 2% errors but <b>16%</b>. With 300 million it is 44%. Watch the number of keys and build a new, larger one in time.<br><b>2. Deletes.</b> You cannot clear a bit, because other keys may share it. Deleted keys stay “perhaps”. That is harmless for correctness and slowly makes the filter useless. Rebuild it from time to time, or use a type with counters.<br><b>3. Coverage.</b> The certain “no” is only true if <b>every</b> key was added. If a row is stored first and the filter learns it a second later, then for this second the filter says “certainly not” about an existing row.`],
 ['p', R`The third point is the dangerous one, because it turns a tool for speed into a source of wrong answers. So the order is: <b>filter first, then the row</b>. If the program dies in between, the filter contains a key too many, which is only a false “perhaps”. After a rebuild: collect new keys in the new filter from the first moment on, load the old ones, and only then switch over. It is the same dance as the live move in Unit 5.`],
 ['trap', R`A filter in the wrong place. If 95% of the questions are for existing keys, the filter saves at most 5% of the work and adds a step to all questions. First measure how often the answer is “not found”.`],
 ['ck', { k: 'num', q: R`You need an error rate of 0.1%. How many bits per key does the formula $\frac{-\ln p}{(\ln 2)^2}$ give? One decimal place. ($\ln 0.001 = -6.908$, $(\ln 2)^2 = 0.4805$)`, a: 14.4, l: 'bits per key', hint: R`Check your result with the rule of thumb: about 10 bits for 1%, and 4.8 more for a factor of 10.`, sol: R`$6.908 / 0.4805 = 14.4$. The rule of thumb gives $9.6 + 4.8 = 14.4$ as well, or about 15 if you start from 10.`, miss: [[14.8, R`That is the rule of thumb starting from 10 bits. The exact start is 9.6.`], [9.6, R`That is the value for 1%.`]] }],
 ['ck', { k: 'choice', q: R`A sign-up page checks a Bloom filter of all user names. “Certainly not taken” shows a green tick. The filter is rebuilt every night. What goes wrong?`, o: [
  [R`Some free names are shown as taken`, false, R`That happens in about 1% of cases, and the page can then ask the database. Annoying, not wrong.`],
  [R`Names registered today get a green tick, because the filter does not know them`, true, R`The filter’s “no” is only as complete as its list. New names must be added at once, before the account is stored.`],
  [R`Nothing, because a Bloom filter never gives a false “no”`, false, R`Never about keys that were <i>added</i>. The names of today were not.`]],
  hint: R`About which set of names is the “no” certain?`, sol: R`Add each new name immediately. And even then the green tick is only a hint: the unique constraint in the database decides at the moment of the sign-up.` }]
]},

{ id: 'l3', lv: 2, title: 'Let old rows leave: tiers and time buckets', goal: 'Plan where data lives at each age, and make deleting cheap by choosing the bucket well.', b: [
 ['p', R`Each year the pharmacy adds 30 TB. After five years, 95% of the data is older than three months, and almost nobody reads it. But it sits on the same fast disks, in the same indexes, in every backup and in every shard move. You pay the price of fresh data for dust.`],
 ['an', R`Your desk, the shelf, the cellar, the paper bin. You do not keep the tax papers of 2015 on your desk. You also do not throw them away before the law allows it.`],
 ['rule', 'Four places for data', R`<table class="t"><thead><tr><th>Tier</th><th>Where</th><th>Read time</th><th>Typical content</th></tr></thead><tbody>
<tr><td><b>Hot</b></td><td>Database on fast disks, in memory</td><td>Milliseconds</td><td>The last weeks</td></tr>
<tr><td><b>Warm</b></td><td>Cheaper machines, compressed, fewer indexes</td><td>Tens to hundreds of ms</td><td>The last year</td></tr>
<tr><td><b>Cold</b></td><td>Files in object storage</td><td>Seconds; archive classes need hours</td><td>Kept for law or analysis</td></tr>
<tr><td><b>Gone</b></td><td>–</td><td>–</td><td>What nobody may or needs to keep</td></tr></tbody></table>
Decide by the <b>question</b>: who asks for it at this age, how often, and how long may the answer take?`],
 ['p', R`Now the practical trick. Deleting old rows one by one is slow work: each delete writes to the log, changes every index, and in many NoSQL stores even <i>adds</i> data, a marker called a <b>tombstone</b>, which reads must step over. So put the time into the partition: one partition per month (or a <b>time bucket</b> in the key). Then deleting January is a single action: drop the partition. It is as quick as throwing away a file.`],
 ['viz', 's04_tier', 'Choose how long data stays hot and warm. Then compare “delete rows” with “drop partitions”.'],
 ['ex', 'Keep numbers small, but keep the right numbers', R`Fridges for medicine send a temperature every 10 seconds. After 30 days you keep only one summary per hour. Which values must the summary contain?`, [
  R`Per hour: 360 readings become one row. That is 360 times fewer.`,
  R`Only the average? Then a peak of 20 °C for five minutes disappears. Keep <b>minimum and maximum</b> too.`,
  R`Later someone wants the average per day. Do not average the averages: hours may contain different numbers of readings. Example: one reading of 100 and, in the next hour, 99 readings of 10. The average of averages is 55, the true one is $(100 + 990)/100 = 10.9$.`,
  R`So store <b>sum and count</b>. They can be added over any period.`,
  R`Check: sum 1,090, count 100, gives 10.9 ✓ Percentiles cannot be combined in this way. For them keep a histogram (Workbook 10).`]],
 ['trap', R`Tombstones in a queue-like table. Discord described a channel in which millions of messages had been deleted and one was left. To show this one message, the database had to step over millions of markers, and the node stopped for seconds. Their cure: remember which time buckets are empty and skip them, and keep the markers for a shorter time.`],
 ['ck', { k: 'choice', q: R`A table holds 24 months of events, partitioned by <code>hash(user_id)</code>. Every night a job deletes the rows that are older than 24 months. It runs for 9 hours and slows everything down. Best change?`, o: [
  [R`Run the job each hour with smaller pieces`, false, R`The same number of rows must be deleted, with the same work for the log and the indexes. It only hurts more evenly.`],
  [R`Divide each shard additionally by month, and drop the oldest month`, true, R`One action instead of a billion deletes. Reads by user and time also touch fewer partitions.`],
  [R`Add an index on the date`, false, R`It helps to find the rows. The deletes remain, and now they must update one more index.`]],
  hint: R`What has to be true, so that a delete is just one action?`, sol: R`Everything that dies together must live together. If a month is a separate partition, it can be thrown away as a whole.` }],
 ['ck', { k: 'num', q: R`Hour 1 has 10 requests with an average of 200 ms. Hour 2 has 990 requests with an average of 20 ms. What is the true average over both hours in ms?`, a: 21.8, l: 'ms', hint: R`Total time divided by total number.`, sol: R`$(10 \times 200 + 990 \times 20)/1000 = (2{,}000 + 19{,}800)/1000 = 21.8$ ms.`, miss: [[110, R`That is the average of the averages. The busy hour must count more.`]] }]
]},

{ id: 'l4', lv: 3, title: 'Move to the archive without losing anything', goal: 'Write an archive job that can crash at any line, and plan recovery and real deletion.', b: [
 ['p', R`An archive job sounds simple: copy old rows into a file, delete them from the database. Now imagine a crash after each line. Copy, crash, start again: the rows are in two files. Delete first, crash: the rows are in none. We need an order in which every crash leaves something that can be repaired.`],
 ['rule', 'Copy, prove, announce, wait, remove', R`<b>1. Copy</b> one closed piece (January, shard 7) into a new file with a fixed name that is calculated from the piece.<br><b>2. Prove.</b> Read the file <i>back from the storage</i> and compare the number of rows and a checksum with the database.<br><b>3. Announce.</b> Write one line into a list, the <b>manifest</b>: “January, shard 7 → file X, 8,112,400 rows, checksum …”. From now on, readers look there.<br><b>4. Wait</b> some days.<br><b>5. Remove</b> the partition from the database.<br><br>The manifest line is the moment of truth: before it, the database is the owner of January. After it, the file is.`],
 ['viz', 's04_arch', 'Step through a run with a crash. Which rows does a reader see at each moment?'],
 ['viz', 's04_archorder', 'Put the job in the only safe order.'],
 ['p', R`Why “read back”? The upload may have been cut off, or a library may have dropped an unknown column. Comparing the checksum of the <i>local</i> copy proves nothing about the file in the storage. And a checksum does not prove that you copied the right <i>rows</i>. If the query had a wrong time zone, the file is complete, correct and wrong. So count rows per day on both sides, and try once a month to <b>restore</b> a random file completely and to answer a real question from it.`],
 ['rule', 'Three kinds of “deleted”', R`<b>Soft delete</b>: a column <code>deleted_at</code>. The row disappears from the screens and can be brought back. Danger: every query must remember the filter, and unique rules must ignore deleted rows.<br><b>Recycle bin</b>: the row moves to another table for 30 days. The main table stays clean.<br><b>Real erasure</b>: a person asks for the deletion of personal data. Now it must disappear from the database, the archive, search indexes, caches, and in the end from backups.`],
 ['p', R`Real erasure is hard in cold files, because one person’s rows are spread over many large files. Two solutions. Keep an <b>index</b> of which files contain which person, and rewrite those files in batches. Or encrypt each person’s data with <b>an own key</b> and delete the key: all copies become unreadable at the same moment, including those in backups. Ask a lawyer if this is enough for your case, and guard the keys well, because losing them has the same effect.`],
 ['ex', 'Is the cheapest class cheap?', R`You want to put 50 million documents of 10 KB into a deep archive class. AWS adds 40 KB of overhead for each object in this class (as of 2026), and charges for at least 180 days.`, [
  R`Your data: $50 \times 10^6 \times 10$ KB $= 500$ GB.`,
  R`Overhead: $50 \times 10^6 \times 40$ KB $= 2$ TB, four times the data.`,
  R`Packed into files of 100 MB: 5,000 files, and the overhead is $5{,}000 \times 40$ KB $= 0.2$ GB. Nothing.`,
  R`But to read one document you must now know in which file and at which position it lies. That is one more index.`,
  R`Check the time as well: restoring takes hours (up to 12 at the standard speed). “The customer calls and we look it up” does not work with this class ✓`]],
 ['trap', R`Letting the clean-up job calculate “older than 90 days” again when it deletes. Copying ran at 23:59 and deleting at 00:01. Now “older than 90 days” means one day more, and a day is deleted that was never copied. Delete exactly the piece that stands in the manifest and nothing that a query finds.`],
 ['ck', { k: 'choice', q: R`The job crashes after step 2: the file is complete and proven, but there is no manifest line. The job starts again. What should happen?`, o: [
  [R`It finds a file and continues with step 5, removing the rows`, false, R`It would trust a file that nobody has confirmed. After another crash in the middle of an upload, this destroys data.`],
  [R`It writes the same file name again, proves it again and announces it`, true, R`The name is calculated from the piece, so the old file is replaced and there is no second copy. Doing it twice does no harm.`],
  [R`It creates a file with a new name and the current time`, false, R`Now two files contain January. If both are announced one day, every row counts double.`]],
  hint: R`Which name makes a repetition harmless?`, sol: R`Same piece, same name, same content. That makes the step safe to repeat. Only the manifest decides which file counts.` }],
 ['ck', { k: 'choice', q: R`Your system uses soft deletes. A user deletes the account and signs up again with the same email address. The insert fails with “email already exists”. What is the right repair?`, o: [
  [R`Remove the unique rule on the email column`, false, R`Then two active accounts can share one address.`],
  [R`Make the rule count only rows that are not deleted`, true, R`Many databases support this as a partial unique index. In other stores the reservation row for the email is removed when the account is deleted.`],
  [R`Bring the old account back to life`, false, R`The user asked for deletion. Old data that suddenly reappears is a bad surprise, and perhaps not allowed.`]],
  hint: R`Among which rows must the address be unique?`, sol: R`Unique among living accounts. The rule must say exactly that. Every rule and every query in a system with soft deletes has to answer the question “do deleted rows count?”.` }]
]},

{ id: 'l5', lv: 4, title: 'How real systems chose their keys', goal: 'Read published designs critically: which question was answered from one place, and what did it cost?', b: [
 ['p', R`Now you know enough to read engineering blogs like a colleague and not like a tourist. For each system ask three questions. <b>Which question is answered from one place? What makes the piece stop growing? What did they have to change later?</b>`],
 ['rule', 'Four published designs', R`<table class="t"><thead><tr><th>System</th><th>Key</th><th>Answered from one place</th><th>What came later</th></tr></thead><tbody>
<tr><td><b>Discord</b> messages (posts of 2017 and 2023)</td><td>Partition: (channel, time bucket of about 10 days). Order: message ID (Snowflake)</td><td>The latest messages of one channel</td><td>Hot channels. A service layer that joins equal requests, then a move from Cassandra (177 nodes) to ScyllaDB (72 nodes)</td></tr>
<tr><td><b>Instagram</b> IDs (2012)</td><td>ID = time (41) + logical shard (13) + counter (10), user → logical shard</td><td>Everything of one user</td><td>Thousands of logical shards on few machines from the start, so machines could be added</td></tr>
<tr><td><b>Notion</b> blocks (2021 and 2023)</td><td>Workspace ID → one of 480 logical shards</td><td>Everything in one workspace, with transactions</td><td>From 32 to 96 machines, without computing any key again</td></tr>
<tr><td><b>DynamoDB</b> tables (paper of 2022)</td><td>Chosen by the customer: partition key + sort key</td><td>One item collection</td><td>Limits moved from the partition to the whole table, splitting for heat, but one key stays limited</td></tr></tbody></table>`],
 ['ex', 'Read Discord’s key like an engineer', R`Why is the bucket there? Why 10 days? And what is the weak point?`, [
  R`Without a bucket, one busy channel would be one partition that grows for ever. In Cassandra, partitions far above 100 MB cause trouble.`,
  R`With a bucket the partition is closed after about 10 days. Even a busy channel stays below 100 MB in that time.`,
  R`The bucket is calculated from the message ID, because the ID contains the time. No extra table is needed to find it.`,
  R`Price: in a quiet channel the last 50 messages may lie in many buckets, so the reader walks backwards through empty ones. They store which buckets are empty.`,
  R`Weak point: the bucket limits <b>size</b> and not <b>heat</b>. A message to everybody in a huge server sends all readers to the same newest bucket.`,
  R`Check with Unit 5: one hot key, many reads → join equal requests and cache. That is just what their service layer does ✓`]],
 ['p', R`This service layer is worth a closer look. If 5,000 phones ask for the same channel within 50 ms, the first request goes to the database and the other 4,999 wait for its answer. This is called <b>request coalescing</b> (Workbook 05). It only works if equal requests arrive at the same server, so requests are routed with consistent hashing by channel ID. Unit 4 in the service of Unit 5.`],
 ['p', R`The second lesson is about how they moved. A tool copied trillions of messages at up to 3.2 million per second, and stopped at 99.9999% because of huge ranges of tombstones in the last pieces. The last millionth of a migration can take as long as the rest. Plan for it.`],
 ['trap', R`Copying the choice without the reason. “Discord uses ScyllaDB, so we do too.” Discord’s question is: newest messages of a channel, at a very high write rate, without transactions between channels. With 40 writes per second and questions that change each month, your answer is one PostgreSQL. Take over the way of thinking, not the shopping list.`],
 ['ck', { k: 'choice', q: R`Notion uses the workspace as the partition key. Which feature becomes expensive because of it?`, o: [
  [R`Moving a page inside a workspace`, false, R`Everything is on one shard, so this is one normal transaction.`],
  [R`A list of all workspaces in which one person is a guest`, true, R`The person’s memberships lie on many shards. This needs a second copy of the relation, with the person as the key.`],
  [R`Showing all pages of one workspace`, false, R`This is the very question for which the key was chosen.`]],
  hint: R`Which question starts with something other than the workspace?`, sol: R`Each key makes one family of questions cheap and the others expensive. The usual way out is a second, small table with the other key: person → workspaces.` }],
 ['ck', { k: 'choice', q: R`A chat has a bucket of 10 days. A channel now receives 50 messages per second, 300 bytes each. How large is one partition, and what do you do?`, o: [
  [R`About 13 GB; use a shorter bucket for busy channels, and remember the bucket size for each channel`, true, R`$50 \times 300 \times 864{,}000 = 12.96$ GB. For at most 100 MB a bucket may last about 6,700 s, less than two hours.`],
  [R`About 13 MB; nothing to do`, false, R`There is a factor of 1,000 missing. $50 \times 300$ B $= 15$ KB per second, and 10 days have 864,000 seconds.`],
  [R`About 13 GB; hash the message ID to spread the messages`, false, R`Then the last 50 messages are scattered over all shards, and the main question becomes the most expensive one.`]],
  hint: R`10 days = 864,000 seconds.`, sol: R`One bucket size does not fit all. A small table (channel, from which time on, bucket length) lets a busy channel use one-hour buckets, while quiet ones keep 10 days.` }]
]},

{ id: 'l6', lv: 4, title: 'Mock interview: a chat message store', goal: 'Put the whole workbook together in one 45-minute design.', b: [
 ['p', R`Now everything together. Take a sheet of paper and set the clock. Write your answer for each part <b>before</b> you open the comparison. The points on the list are what an experienced interviewer listens for.`],
 ['rule', 'The order that never fails', R`<b>1.</b> Questions and numbers first.<br><b>2.</b> List the access patterns, with their rates.<br><b>3.</b> Choose the key for the most frequent one. Say aloud which question becomes expensive.<br><b>4.</b> Check three limits: size of a partition, heat of a key, number of partitions per request.<br><b>5.</b> Then failures, growth, old data.<br><b>6.</b> At the end: what would I do differently at 1/100 and at 100 times the load?`],
 ['viz', 's04_chat', 'A full challenge with a clock. Tick the points that you covered.'],
 ['p', R`Compare honestly. Most people forget two things here: what happens to the <i>edit</i> or <i>delete</i> of a message (it meets late copies, like the races in Unit 5), and how “unread messages” are counted without reading them.`],
 ['trap', R`Starting with “I would use Cassandra”. The interviewer then asks “why?”, and you search for reasons. Start with “the most frequent question is: the newest 50 messages of one conversation”. The kind of store follows from that sentence, and several products fit.`],
 ['ck', { k: 'num', q: R`50 million daily users send 40 messages each per day. How many messages per second is that on average? Round to the nearest thousand.`, a: 23000, l: 'messages per second', hint: R`2 billion divided by 86,400.`, sol: R`$2 \times 10^9 / 86{,}400 = 23{,}148$. For peaks count with about 5 times as much, 116,000.` }],
 ['ck', { k: 'choice', q: R`The badge “12 unread” must appear on each of a user’s 200 chats when the app opens. How do you get the numbers?`, o: [
  [R`For each chat, count the messages after the last one that was read`, false, R`200 range reads at every start of the app, from 200 partitions, some with thousands of messages.`],
  [R`Store in the user’s own partition, per chat, the last read position and a counter, and correct it when the chat is opened`, true, R`One read from one place. The counter may be wrong by one after a failure, and opening the chat repairs it.`],
  [R`Keep an exact counter with a transaction over all members for each message`, false, R`In a group of 100,000 members each message would need a transaction with 100,000 rows.`]],
  hint: R`Which question must be answered from one place when the app opens?`, sol: R`“My chats” is a question about the <i>user</i>, so its data belongs under the user’s key. For very large groups do not count per member. Compare the group’s newest position with the user’s last read one, and show “99+”.` }]
]},

{ id: 'l7', lv: 2, title: 'Know this cold', goal: 'Recall the numbers, rules and decisions of this workbook without looking.', b: [
 ['p', R`Cover the right-hand column and answer aloud. What you miss, look up in its unit and come back tomorrow. If you remember only one sentence, take this one: <b>which question must be answered from one place?</b>`],
 ['rule', 'Decisions', R`<table class="t"><thead><tr><th>Situation</th><th>Answer</th></tr></thead><tbody>
<tr><td>Everything fits on one machine</td><td>Stay with one SQL database. Add read copies, a cache, archiving</td></tr>
<tr><td>Get and set by one ID</td><td>Key-value</td></tr>
<tr><td>Newest n of one thing, very many writes</td><td>Wide-column: (thing, bucket), sorted by time</td></tr>
<tr><td>A whole object, read and changed together</td><td>Document</td></tr>
<tr><td>Totals over few columns of billions of rows</td><td>Columnar</td></tr>
<tr><td>Paths of unknown length</td><td>Graph</td></tr>
<tr><td>Rules between things that change together</td><td>Same partition, or SQL</td></tr>
<tr><td>Range reads over the key itself</td><td>Range partitioning, never with a growing first part</td></tr>
<tr><td>Point reads, even load</td><td>Hash partitioning</td></tr>
<tr><td>Second question with another key</td><td>Often asked → global index (late). Seldom → ask all shards</td></tr>
<tr><td>Growth is expected</td><td>Many logical shards + a map</td></tr>
<tr><td>One hot key, reads</td><td>Cache, join equal requests, read copies</td></tr>
<tr><td>One hot key, addable writes</td><td>Collect, or salt</td></tr>
<tr><td>One hot key, dependent writes</td><td>One queue, one place, short steps</td></tr></tbody></table>`],
 ['rule', 'Numbers and formulas', R`<table class="t"><thead><tr><th>What</th><th>Value</th></tr></thead><tbody>
<tr><td>Modulo N → N+1</td><td>N/(N+1) of the keys move; the least possible is 1/(N+1)</td></tr>
<tr><td>Modulo N → M</td><td>N / lcm(N, M) stay</td></tr>
<tr><td>Virtual nodes</td><td>Shares vary by about 1/√V: 100 → 10%</td></tr>
<tr><td>Ceiling with a hot key</td><td>capacity of one shard / share of the key</td></tr>
<tr><td>Asking N shards, each slow with chance p</td><td>1 − (1−p)^N. 100 shards, 1% → 63%</td></tr>
<tr><td>Overlapping quorums</td><td>R + W &gt; N</td></tr>
<tr><td>Birthday: any collision</td><td>n² / 2N; 50% at 1.18 √N</td></tr>
<tr><td>Random bits for 50%</td><td>32 bits → 77,000 IDs; 64 → 5 billion; 122 → 2.7 × 10^18</td></tr>
<tr><td>Snowflake</td><td>41 time + 10 worker + 12 sequence; 69.7 years; 4,096 per ms</td></tr>
<tr><td>base62</td><td>6 characters → 56.8 billion; 7 → 3.52 trillion</td></tr>
<tr><td>JavaScript’s exact whole numbers</td><td>up to 2^53: send IDs as text</td></tr>
<tr><td>Bloom filter</td><td>10 bits per key → 1%; + 4.8 bits per factor 10</td></tr>
<tr><td>Catch-up of a live copy</td><td>S / (C − W)</td></tr>
<tr><td>n samples without an error</td><td>with 95%: error rate below 3/n</td></tr></tbody></table>`],
 ['viz', 's04_choosekey', 'Think of a system you know and walk through the guide. It asks the questions in the order in which an experienced engineer would.'],
 ['rule', 'You are done when you can …', R`<ol>
<li>say when one database machine is still the right answer, with numbers;</li>
<li>list the access patterns of an app before you draw a table;</li>
<li>choose a partition key and a sort key, and name the question that becomes expensive;</li>
<li>explain local and global indexes, and what a late index can do wrong;</li>
<li>page through a changing list without missing or repeating rows;</li>
<li>find the owner of a key on a ring by hand, and write the lookup in code;</li>
<li>prove how many keys modulo moves, and why nobody can beat 1/(N+1);</li>
<li>find out if a hot shard has one hot key or many warm ones, and choose the cure;</li>
<li>move a shard while it is in use, in the right order, with a way back;</li>
<li>prove that no row was lost, and say what a clean sample does <i>not</i> prove;</li>
<li>calculate the chance that random IDs collide;</li>
<li>divide 63 bits into time, worker and sequence, and defend the generator against clocks, restarts and doubled workers;</li>
<li>say which order an ID gives and which it does not;</li>
<li>let old data leave the system without a gap and without doubles;</li>
<li>defend a chat store and an ID service for 45 minutes.</li></ol>`],
 ['p', R`The lab contains the experiments behind these pages. Start <code>python3 lab.py</code> for all of them, or a single one, for example <code>python3 lab.py ring</code>. Each part ends with something to change.`],
 ['ck', { k: 'choice', q: R`A last question. A colleague shows you a design with 14 tables on 64 shards and asks for your opinion. What do you ask first?`, o: [
  [R`“Which database product did you choose?”`, false, R`The product can only be judged when the questions are known.`],
  [R`“Which questions does the app ask most often, and from how many shards is each one answered?”`, true, R`This shows in one minute if the keys fit the work.`],
  [R`“Why 64 shards and not 128?”`, false, R`The number is easy to change if there are logical shards. The key is not.`]],
  hint: R`The sentence that runs through this workbook.`, sol: R`Keys follow from questions. Everything else, the number of shards, the product, the indexes, comes after that.` }],
 ['ck', { k: 'num', q: R`From memory: a hot key receives 4% of all requests, and one shard can do 8,000 requests per second. What is the most the whole system can do per second?`, a: 200000, l: 'requests per second', hint: R`Capacity of one shard divided by the share.`, sol: R`$8{,}000 / 0.04 = 200{,}000$. More shards do not change this. Only splitting or caching this key does.` }]
]}
],
practice: [
 [1, R`A Bloom filter has 16 bits and 2 hash functions. Key A sets bits 3 and 9, key B sets bits 9 and 14. You ask for C with bits 3 and 14, and for D with bits 3 and 5. What does the filter answer?`, R`All bits 1 → perhaps. One bit 0 → certainly not.`, R`C: bits 3 and 14 are both 1, so “perhaps”, although C was never added: a false positive made by A and B together. D: bit 5 is 0, so “certainly not”.`],
 [1, R`Sort into hot, warm, cold or gone: (a) today’s orders, (b) invoices from 4 years ago that must be kept for 10 years, (c) debug logs from 6 months ago, (d) last year’s orders that customers sometimes look up.`, R`Who asks for it, and how long may the answer take?`, R`(a) Hot. (b) Cold: kept for the law, read almost never. (c) Gone, or never stored for so long. (d) Warm: customers wait a second, not hours. If (d) were in a deep archive, the customer would wait half a day.`],
 [2, R`A short-link service gets 80,000 requests per second. Attackers scan codes: 60% of all requests are for codes that do not exist. The filter has 8 bits per key and 6 hash functions. How many false questions per second reach the database? How much memory is needed for 2 billion links?`, R`$p \approx (1 - e^{-k n/m})^k$`, R`$p = (1 - e^{-6/8})^6 = (0.5276)^6 = 2.16\%$. Missing codes: 48,000 per second, of which about 1,036 reach the database. Memory: $2 \times 10^9 \times 8 / 8 = 2$ GB. The 32,000 real requests should be answered mostly by a cache. A complete answer also says: new links must be added to the filter before the link is given to the user, on every server that has a copy.`],
 [2, R`Why is <code>DELETE FROM events WHERE day = '2025-01-01'</code> slow for 200 million rows, while dropping a partition is quick? Name three kinds of work that the DELETE does.`, R`What must be written for a single deleted row?`, R`(1) Each deleted row is written into the log, so that the delete can be repeated after a crash and sent to the copies. (2) Each index has an entry for the row that must be marked or removed, at random places. (3) The space is not free immediately. A clean-up process has to find and collect the holes later (and in Cassandra-like stores tombstones are written, which later reads must step over). Dropping a partition changes the catalogue and removes whole files. It writes a few entries and touches no row.`],
 [2, R`Design the key for: a music service stores “songs that user U played”, with the questions (1) the last 50 plays of U, (2) how often did U play song S, (3) the most played songs of the world today.`, R`Three questions, three places?`, R`(1) Partition <code>U#month</code>, sorted by time descending. The month keeps the partition small. (2) A second item per user and song with a counter: <code>PK = U, SK = SONG#S</code>, updated from the stream of plays, with the event ID remembered so that retries do not count twice. (3) A question about everybody: do not ask all users. Count the stream in an analytics system (Workbook 10), and store the top 100 per day under one key, cached. A weak answer tries to answer (3) with an index on the play table.`],
 [3, R`A nightly archive job copies one month per run, and it has worked for a year. The team finds that the archive contains 0.4% fewer rows than expected for March, and all counts matched on the night of the run. How is this possible, and what do you change?`, R`Is March finished on 1 April at 00:05?`, R`Rows with a date in March arrived <b>after</b> the job ran: phones that had been offline, corrections, a queue with a delay, another time zone. The count on that night was correct for that night. The late rows were written into the March partition and then dropped together with it.<br>Changes: archive a month only when it is <b>closed</b>, for example 14 days after its end, and make it read-only at the beginning of the job, so that late rows fail loudly or go to an “addition” file. Compare the counts again directly before the drop, not only after the copy. And keep the dropped partition detached for some weeks. A weak answer blames the copy tool.`],
 [3, R`Your Bloom filter says “certainly not” for a row that exists. Name four possible causes.`, R`The mathematics allows no false “no”. So one of its assumptions is broken.`, R`(1) The key was stored before it was added, and the question came in between. (2) The filter was rebuilt from an old snapshot and does not contain the newest keys. (3) The question uses another form of the key: capital letters, a space, other text encoding, or a different hash version in another service. (4) A copy of the filter on this server is out of date, or its file was damaged. (5) Someone “deleted” a key by clearing its bits and destroyed the bits of others. Cure: add first and store second, one shared function for key → bytes → bits, a version number in the filter, and a sample of existing keys that is checked against the filter all the time.`],
 [3, R`You must erase the personal data of one person within 30 days from: the main database, a global index, a cache, a search index, 60 archive files, and backups that are kept for 35 days. Make a plan.`, R`How do you know that you have found everything, and what about a backup that is restored later?`, R`Keep a list of data places with an owner for each (this is the real work). Write the request itself into a small table: “erase person P, date, state per place”. Main database: delete, with tombstones, the index follows; verify that it did. Cache: delete the keys, and rely on the expiry time as a second line. Search index: delete by person ID. Archive: look up in the index which of the 60 files contain P, rewrite these files, announce the new ones in the manifest, remove the old ones. Backups: they expire after 35 days, which is more than 30, so ask the lawyer. Often it is accepted to document it and to <b>repeat all erase requests after each restore</b>. That is why the table of requests must live outside the backup. With one key per person, one deletion of the key covers files and backups. At the end, search for P everywhere and store the result of the search, without storing the data itself.`],
 [4, R`Derive the best number of hash functions of a Bloom filter, and show that at this point exactly half of the bits are 1.`, R`Minimise $\ln p = k \ln(1 - e^{-kn/m})$. Substitute $q = e^{-kn/m}$.`, R`Let $q = e^{-kn/m}$ be the share of bits that are still 0. Then $k = -\frac{m}{n} \ln q$, and
$$\ln p = k \ln(1 - q) = -\frac{m}{n} \ln q \,\ln(1-q).$$
We want $p$ as small as possible, so the product $\ln q \cdot \ln(1-q)$ as large as possible for $0 \lt q \lt 1$. The product does not change if we exchange $q$ and $1-q$, so its curve is symmetric around $q = \frac12$. It goes to 0 at both ends and has one maximum, which must lie at $q = \frac12$.<br><br>So half of the bits are 0, $k = \frac{m}{n}\ln 2$, and $\ln p = -\frac{m}{n} (\ln 2)^2$. Solving for $m$ gives the size formula. ∎<br><br>There is a nice interpretation: a memory whose bits are half ones and half zeros carries the most information. The Bloom filter needs $1.44 \log_2(1/p)$ bits per key, 44% more than the theoretical minimum of $\log_2(1/p)$.`],
 [4, R`Design question: smart meters. 20 million households send a value every 15 minutes. Questions: (1) one household, one month, as a curve (often), (2) total of a city district per 15 minutes, at most 5 minutes late (by operators), (3) all raw values of a household for the last 3 years, for complaints (seldom, may take a day), (4) deletion when a customer leaves. Give keys, buckets, sizes, tiers and the weak point.`, R`Compute the write rate and the size of one partition first.`, R`<b>Numbers.</b> $20 \times 10^6 / 900\ \text{s} = 22{,}222$ writes per second on average. But meters like to send exactly at :00, :15, :30, :45. If all send within 10 s, the peak is 2 million per second. So let meters send at a fixed individual offset, or put a stream in between that smooths it. 100 bytes per value: $20 \times 10^6 \times 96 \times 100 = 192$ GB per day, 70 TB per year.<br><br><b>Key.</b> Partition <code>(household, month)</code>, sort key time. One partition: $96 \times 30 = 2{,}880$ rows, 288 KB. Question (1) is one read. Writes spread over 20 million keys, no hot key.<br><br><b>District totals.</b> Never ask 20 million partitions. A stream job adds up per <code>(district, quarter hour)</code> and stores sum <i>and</i> count, so that “97% of the meters have reported” is visible. Late values correct the sum. The job remembers the position in the stream, so that a restart does not count twice.<br><br><b>Tiers.</b> 13 months hot (this year against last year). Older months go to files in object storage, one per <code>(month, household group)</code>, with 4,096 groups by hash of the household. For question (3) the job reads 36 files. Drop the table partition of a month after copy, proof, announcement and waiting time. For cheap dropping, the table must also be divided by month.<br><br><b>Deletion.</b> One encryption key per household for the archive. Deleting it makes old files unreadable for this household. The district sums contain no personal data any more.<br><br><b>Weak point.</b> The month in the key means that a curve over a year needs 12 reads, in parallel, which is fine. The real weak point is the synchronised sending. A weak answer never notices it, because it only calculates the average.`]
] });
}
