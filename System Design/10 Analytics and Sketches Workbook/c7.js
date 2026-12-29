{
COURSE.push({ id: 'c7', num: '7', title: 'Rows on their side', blurb: 'How a database answers a question about two billion rows in one second: columns, small codes, skipped blocks, files that explain themselves, prepared answers, and a table that is only a pointer.', lessons: [

{ id: 'l1', lv: 1, title: 'Reading everything for one sum', goal: 'Compute how many bytes a question must read in a row layout and in a column layout.', b: [
 ['p', R`A city runs 4,000 buses. Every passenger taps a card when he gets on. In a year that makes <b>2 billion taps</b>. For each tap the system stores 25 columns: time, bus, line, stop, card, kind of ticket, price, device, software version … about 200 bytes.`],
 ['p', R`The mayor asks: “How much money did each line bring in last year?” This needs two columns: line and price. The database that sells the tickets stores <b>whole rows</b>, one after another. To reach the price of the next tap, the disk must pass 23 columns that nobody asked for.`],
 ['viz', 's10_sides', 'First as whole rows, then as whole columns. How many bytes are read for 3 columns? What happens with 25 columns?'],
 ['rule', 'Two layouts', R`<b>Row store:</b> all fields of one row lie together. Good for “show me tap 4711” and “add one tap”: one place on the disk.<br>
<b>Column store:</b> all values of one column lie together. Good for “add up one column over millions of rows”: only this column is read.<br><br>
The first is made for running the business (often called OLTP, online transaction processing), the second for thinking about it (OLAP, online analytical processing).`],
 ['ex', 'The mayor’s question', R`2 billion rows of 200 bytes. Line and price need 8 bytes each. The disk delivers 2 GB per second.`, [
   R`Rows: $2{,}000{,}000{,}000 \times 200 = 400$ GB, so 200 seconds.`,
   R`Columns: $2{,}000{,}000{,}000 \times 16 = 32$ GB, so 16 seconds.`,
   R`With the small codes of the next lessons, the two columns shrink to about 4 GB: 2 seconds.`,
   R`And with ten disks or machines in parallel, 0.2 seconds ✓ No index was used. Everything was read, just not the useless part.`]],
 ['p', R`<b>And adding a row?</b> In a column store one new tap must go to 25 different places. That is why column stores never write single rows. They collect some thousand or a million rows, turn them on their side, and write them out as a block (Workbook 07 used the same trick for its sorted files). Changing one field of one old row is expensive for the same reason.`],
 ['p', R`So most companies have both: a row database for the daily work, and a copy in columns for the questions. The copy is fed by a stream of changes (Workbook 08) and is a few seconds or minutes behind. A side effect that everybody loves: a heavy question can no longer slow down the ticket sale.`],
 ['trap', R`The name “wide-column store”. Cassandra and Bigtable are called that, and they are <i>not</i> column stores in this sense. They keep the fields of one row together (Workbook 04). For the sum of one column over all rows they are the wrong tool.`],
 ['ck', { k: 'num', q: R`A table has 500 million rows with 40 columns of 8 bytes each. A question needs 2 columns. How many GB does a column store read (without compression)?`, a: 8, l: 'GB', hint: R`Rows × columns needed × 8 bytes.`, sol: R`$500{,}000{,}000 \times 2 \times 8 = 8$ GB. A row store reads 160 GB.`, miss: [[160, R`That is all 40 columns.`]] }],
 ['ck', { k: 'choice', q: R`Which task is slower in a column store?`, o: [
   [R`The average price of all taps of a year`, false, R`One column. Its best case.`],
   [R`Showing all 25 fields of one single tap`, true, R`25 different places must be read, and a block unpacked at each. A row store needs one.`],
   [R`Counting the taps for each line`, false, R`Again one column.`]],
   hint: R`Where do the fields of one row lie?`, sol: R`Turned on its side, the row is cut into 25 pieces.` }]
]},

{ id: 'l2', lv: 2, title: 'A small code for every word', goal: 'Encode a column with a dictionary, and compute the bits per value.', b: [
 ['p', R`When a column lies together, something new becomes possible: all neighbours are <b>of the same kind</b>. In a row, a time stands beside a word beside a price. In a column, there are two billion stop names in a row, but only 5,000 <i>different</i> ones. Why write “Central Station North” ten million times?`],
 ['viz', 's10_dict', 'Move the number of different names. At which numbers does the count of bits jump? What happens if nearly every row has its own value?'],
 ['rule', 'Dictionary', R`Write each different value once into a <b>dictionary</b>. In the column, write only its number. For $D$ different values, $\lceil \log_2 D \rceil$ bits per row are enough.<br><br>
Putting numbers of, say, 13 bits side by side without gaps is called <b>bit packing</b>.`],
 ['ex', 'The stop column', R`2 billion rows, 5,000 different stops, on average 12 bytes of text.`, [
   R`As text: 24 GB.`,
   R`$2^{12} = 4{,}096 \lt 5{,}000 \le 8{,}192 = 2^{13}$: 13 bits per row.`,
   R`$2{,}000{,}000{,}000 \times 13 / 8 = 3.25$ GB. The dictionary itself: about 80 KB.`,
   R`7 times smaller, and nothing is lost ✓ Each code leads back to its word.`]],
 ['p', R`<b>The database can calculate with the codes.</b> “Taps at the stop Harbour”: look into the dictionary once, find 1, and then compare small numbers. No text is compared any more. “Taps per stop”: make an array with 5,000 counters and raise <code>count[code]</code> for each row. No hash table, no words. At the very end, 5,000 codes are turned back into names. Workbook 09 used the same idea for its counts beside the search results.`],
 ['p', R`If the dictionary is <b>sorted</b>, even “names from H to K” becomes a range of codes. In practice, each file or block has its <i>own</i> dictionary, because nobody wants to change one common dictionary for two billion rows. Code 1 may mean “Harbour” here and “Zoo” there. So results from different blocks are joined by the word, or first translated.`],
 ['trap', R`A dictionary for a column in which every value is different: card number, order ID, exact time. The dictionary is then as large as the column, and the codes come on top. Good formats notice it: they begin with a dictionary and give it up when it becomes too large. And in a table you can often split such a column: a time into day and second.`],
 ['ck', { k: 'num', q: R`A column contains the kind of ticket: 11 different values. How many bits per row does a dictionary code need?`, a: 4, l: 'bits', hint: R`$2^3 = 8$ is not enough.`, sol: R`$2^4 = 16 \ge 11$: 4 bits. Against about 10 bytes of text, that is 20 times less.` }],
 ['ck', { k: 'num', q: R`1 billion rows, 200 different bus lines. How many GB does the column need with dictionary codes?`, a: 1, l: 'GB', hint: R`How many bits for 200 values?`, sol: R`8 bits, because $2^7 = 128 \lt 200 \le 256$. One byte × 1 billion = 1 GB.`, miss: [[8, R`8 bits are one byte.`]] }]
]},

{ id: 'l3', lv: 2, title: 'Runs and differences', goal: 'Choose between runs, differences and packed offsets, and explain why the order of the rows decides.', b: [
 ['p', R`After the dictionary, a column often looks like this: 4, 4, 4, 9, 9, 9, 17, 17 … or like this: 36000, 36002, 36003, 36003 … Both can be written much shorter, but not in the same way.`],
 ['viz', 's10_runs', 'Bus number, sorted by bus: how many pairs? Then sorted by time. Then look at the time column in both orders. Is there an order that is best for both?'],
 ['rule', 'Three ways to write numbers', R`<b>Runs</b> (run-length encoding): value and how often it repeats. For sorted columns with few values.<br>
<b>Differences</b> (delta encoding): only the step from the value before. For times and counters that rise slowly.<br>
<b>Packed offsets</b> (frame of reference): for each block, the smallest value once, then only the distance to it with a few bits.<br><br>
After that, a general compressor such as LZ4 or Zstandard squeezes out what is left.`],
 ['ex', 'The lab', R`40,000 taps in five columns (<code>python3 lab.py columns</code>).`, [
   R`As text, row by row: 1,079 KB. The same text through a general compressor (zlib): 252 KB.`,
   R`As columns, sorted by time: 116 KB, <i>without</i> a general compressor. The times alone: 6.8 KB, only 1.4 bits per value, because the differences are tiny.`,
   R`Sorted by bus: the bus column shrinks from 35.4 KB to 0.6 KB, thanks to runs. But the times grow from 6.8 to 56.6 KB, since they jump back at every new bus.`,
   R`Together 116 against 131 KB. For the size, sorting by time wins here ✓ For the questions, perhaps not: see the next lesson.`]],
 ['p', R`Why does it work so much better than compressing the text? A general compressor looks for repeated pieces and knows nothing about their meaning. The encodings <i>know</i> that this is a rising time and that is one of 5,000 stops.`],
 ['p', R`<b>And reading?</b> That is the best part. These encodings are so simple that a processor unpacks billions of values per second. Less data comes from the disk, and even from the main memory. So the compressed table is often <i>faster</i> than the plain one. And with runs, a sum needs no unpacking at all: “17 × 3 times” is one multiplication.`],
 ['p', R`For measured numbers with decimals (temperature 21.4, 21.4, 21.5) there is a relative: join each value with the one before by XOR. Equal values give 0, similar ones many zeros in front. This was published by Facebook in 2015 for its metrics store Gorilla and is used, in variations, by many time series databases.`],
 ['trap', R`Random numbers cannot be compressed by any method. A column with random IDs of 16 bytes (UUIDs) needs 16 bytes per row, for ever: 32 GB for our table, more than all other columns together. Do the analysts need this column? Often it is only in the table because nobody asked.`],
 ['ck', { k: 'num', q: R`A sorted column with 1 million rows contains 250 different values. Each run is stored as a pair of 8 bytes. How many bytes does the column need?`, a: 2000, l: 'bytes', hint: R`How many runs are there, if it is sorted?`, sol: R`250 runs × 8 bytes = 2,000 bytes. With codes of 8 bits it would be 1 million bytes.` }],
 ['ck', { k: 'choice', q: R`A sensor sends a value every 10 seconds, exactly. Which encoding makes the time column almost vanish?`, o: [
   [R`A dictionary, because there are only a few different seconds`, false, R`Every time is a new value. The dictionary would be as large as the column.`],
   [R`Runs of equal times`, false, R`No two times are equal.`],
   [R`Differences, and then runs of equal differences`, true, R`+10, +10, +10 … becomes “+10, a million times”. That is one pair.`]],
   hint: R`What is equal here, if not the values?`, sol: R`Encodings can be stacked. Differences of differences would be all 0, with the same effect.` }]
]},

{ id: 'l4', lv: 2, title: 'The order of the rows is the index', goal: 'Skip blocks by their smallest and largest value, and choose the sort order from the questions.', b: [
 ['p', R`A classical index leads to single rows (Workbook 03). For two billion rows it would be larger than the columns themselves. Column stores do something much cheaper. They cut the table into <b>blocks</b> of some thousand rows, and remember for every block and column only two numbers: the <b>smallest</b> and the <b>largest</b> value.`],
 ['viz', 's10_zones', 'Look for bus 170 with rows sorted by time. Then sort by bus. How many blocks remain? Is there a bus number for which two blocks must be opened?'],
 ['rule', 'Skipping', R`A question with “bus = 170” opens only blocks with smallest ≤ 170 ≤ largest. All others are skipped, unread.<br><br>
It works only if equal values lie <b>together</b>. So the order of the rows decides. Sort by the column that most questions filter by, then by the next one.`],
 ['ex', 'How small is this index?', R`2 billion rows in blocks of 8,192 rows (the default of ClickHouse).`, [
   R`$2{,}000{,}000{,}000 / 8{,}192 \approx 244{,}000$ blocks.`,
   R`For each one, the first bus number and time: about 12 bytes. (In a sorted table that is enough: the next block tells where this one ends.) Together 3 MB. It fits into memory without effort.`,
   R`Question: bus 170, one day. The bus has about 1,370 taps on this day. They lie together in 1 or 2 blocks.`,
   R`Read: at most 16,384 rows of 2 billion ✓ The price of the coarse index: some thousand rows too many. For a scanner that is nothing.`]],
 ['p', R`<b>The first column rules.</b> If the table is sorted by (bus, time), then “bus 170 in May” is perfect. “All buses in May” is bad: May lies in 4,000 different places, in the middle of each bus. It is the telephone book again: sorted by family name, useless for first names. The lab says the same: a question about one bus opens 20 of 20 blocks with sorting by time, and 1 of 20 with sorting by bus.`],
 ['p', R`<b>Four ways to serve a second kind of question.</b> (1) Put days into separate folders and sort by bus inside (Lesson 6). (2) Keep a second copy in another order. The storage doubles, but columns are small. (3) A Bloom filter for each block (Unit 3) for columns with rare values such as the card number: “surely not in this block”. (4) Mix the bits of two columns into one sort key (Z-order or Hilbert curve): both filters then skip a good part, and neither is perfect.`],
 ['trap', R`Trusting that an index is used. A filter such as <code>substr(bus, 2) = '170'</code> or <code>lower(stop) = 'zoo'</code> hides the column inside a calculation. The smallest and largest values of <code>stop</code> say nothing about <code>lower(stop)</code>, so everything is read. Compare the plain column with a prepared value.`],
 ['ck', { k: 'choice', q: R`A table is sorted by (line, time). Which question profits least from skipping?`, o: [
   [R`Taps of line 12 in the last week`, false, R`Line 12 lies together, and within it the week lies together. Best case.`],
   [R`Taps of all lines in the last hour`, true, R`The last hour is spread over 200 lines, a small piece at the end of each.`],
   [R`Taps of the lines 10 to 14 in the whole year`, false, R`Five neighbouring lines: one connected area.`]],
   hint: R`Which question does not name a line?`, sol: R`Without a filter on the first sort column, the pieces lie apart. Folders per day would help here.` }],
 ['ck', { k: 'num', q: R`Four blocks have the limits (1, 90), (80, 200), (150, 310), (305, 400) for the bus number. How many must be opened for bus 160?`, a: 2, l: 'blocks', hint: R`Smallest ≤ 160 ≤ largest.`, sol: R`(80, 200) and (150, 310). Perhaps bus 160 is only in one of them, or in none. The limits only exclude, they never prove.` }]
]},

{ id: 'l5', lv: 2, title: 'Inside a Parquet file', goal: 'Read a self-describing columnar file in the right order, and say why the table of contents is at the end.', b: [
 ['p', R`All these ideas are packed into an open file format that nearly every tool can read: <b>Apache Parquet</b>. A file like this can lie in an object store (Workbook 07) and be read by programs that did not exist when it was written, because it explains itself.`],
 ['viz', 's10_parquet', 'Go through the five steps. At which one does the reader know that two thirds of the file are not needed?'],
 ['rule', 'The parts', R`<b>Row group:</b> a horizontal slice of the table, often some hundred thousand to a million rows.<br>
<b>Column chunk:</b> all values of one column in one row group. They lie together.<br>
<b>Page:</b> a piece of a chunk, encoded and compressed as one unit (often about 1 MB).<br>
<b>Footer:</b> at the end: the columns and their types, the place of each chunk, and its smallest and largest value.`],
 ['p', R`<b>Why at the end?</b> The writer learns the places and limits only while writing. If the table of contents were at the beginning, it would have to come back and fill it in, and object stores do not allow changes. So first the data, then the footer, then its length and the four letters <code>PAR1</code>. If the writer dies halfway, the end is missing, and every reader sees at once: this is no complete file.`],
 ['ex', 'What must be fetched?', R`A file of 1 GB with 25 columns and 8 row groups. The question needs 2 columns, and the limits exclude 6 row groups.`, [
   R`Request 1: the last piece of the file, for example 64 KB. It contains the footer.`,
   R`From the footer: 2 row groups × 2 columns = 4 chunks.`,
   R`On average, a chunk has $1{,}000 / (25 \times 8) = 5$ MB. So 20 MB.`,
   R`Read: 2 percent of the file, with 5 requests ✓ In the lab, one column out of a file of 212 KB: 12 KB.`]],
 ['p', R`<b>How large should a row group be?</b> Large groups encode better and need fewer requests. Small ones can be skipped more precisely, and the writer needs less memory (it must hold a whole group before it can write it). Many programs write 100,000 to 1 million rows, or about 128 MB. Newer files also have limits for each <i>page</i>, so that within a group one can jump further.`],
 ['p', R`The relatives: ORC with the same basic idea; Arrow, the same layout for the <i>main memory</i>, so that programs can pass columns to one another without converting them; and in recent years a number of new formats (Lance, Vortex, Nimble) that want to do better with fast disks and with random access. Parquet is still the common language.`],
 ['trap', R`Wrong or missing limits. If a program writes text columns without limits, or cuts long texts carelessly, or a “not a number” gets into the smallest value, then nothing can be skipped, or, much worse, something is skipped that belonged to the answer. If two tools give different sums for the same file, look at the limits in the footer first.`],
 ['ck', { k: 'choice', q: R`What does a reader need to read first from an unknown Parquet file?`, o: [
   [R`The first row group, because it contains the names of the columns`, false, R`Names and types are in the footer.`],
   [R`The end of the file: length of the footer, then the footer`, true, R`It tells where everything lies and what can be skipped.`],
   [R`The whole file, because it is compressed`, false, R`Each page is compressed on its own. That is why one can jump.`]],
   hint: R`Where does the writer put what it only knows at the end?`, sol: R`Reading from the end is the reason why such a file works well in an object store, which can deliver any range of bytes.` }],
 ['ck', { k: 'num', q: R`A file has 12 row groups and 30 columns, all chunks of equal size, 720 MB in total. A question needs 3 columns, and 9 row groups can be skipped. How many MB are read (without the footer)?`, a: 18, l: 'MB', hint: R`Size of one chunk, times the number of chunks.`, sol: R`One chunk: $720 / 360 = 2$ MB. $3 \times 3 = 9$ chunks: 18 MB.`, miss: [[72, R`That is 3 columns in all 12 row groups.`]] }]
]},

{ id: 'l6', lv: 3, title: 'Cut by day, sort by line', goal: 'Choose folders and sort order for a large table, and avoid a million tiny files.', b: [
 ['p', R`Two billion rows do not go into one file. How do you divide them? A <b>partition</b> is a folder for all rows with the same value, for example one per day: <code>taps/day=2026-05-14/</code>. A question about one week then opens 7 folders of 365. It does not even look at the others.`],
 ['p', R`So why not one folder per day, line <i>and</i> bus? Every question would find its data at once!`],
 ['viz', 's10_files', 'Begin with one folder per day. Then choose “per day and bus”. What happens to the size of a file? Look for a setting with files above 100 MB.'],
 ['rule', 'Partition and sort', R`<b>Partition</b> by something with <b>few</b> values that nearly every question and every deletion uses: usually the day (or month).<br>
<b>Sort</b> inside by what is filtered next: line, bus, customer. Skipping by limits does the rest.<br><br>
Aim at files of about 100 MB to 1 GB. A partition with less than one such file is too small.`],
 ['ex', 'Our table', R`400 GB raw per year, about 60 GB in columns. 5.5 million taps per day.`, [
   R`Per day: $60 / 365 = 164$ MB. One or two files. Very good.`,
   R`Per day and line: 200 folders per day, 0.8 MB each, 73,000 per year. Too small.`,
   R`Per day and bus: 1.46 million folders with 41 KB each. Opening them takes far longer than reading them ✗`,
   R`Per day, sorted by line and bus: a question about one line reads $1/200$ of 164 MB, not even 1 MB ✓ The same effect as the folders, without the files.`]],
 ['p', R`<b>Why are small files so bad?</b> Each one costs a request (10 to 100 ms), a footer, a dictionary that is never used often enough to pay, and a line in the list of files. In ClickHouse too many small parts lead to a famous message, “too many parts”, and inserts are refused. Everywhere the cure is the same: write in larger batches, and let a job <b>join</b> small files into large sorted ones at night. That is the compaction of Workbook 07.`],
 ['p', R`<b>The day of what?</b> A tap at 23:58 arrives at 00:03. If the folder is the day of <i>arrival</i>, a folder is finished at midnight and never changes, but a question about the 14th must read the 15th as well. If it is the day of the <i>tap</i>, questions are simple, but old folders receive late rows. Most take the day of the event and keep the time of arrival as a column (Workbook 08, Unit 5).`],
 ['p', R`Deleting becomes easy: “keep 400 days” means removing one folder per day, without reading a single row.`],
 ['trap', R`Partitioning by something with many values because “we always filter by customer”. 200,000 customers × 365 days = 73 million folders. Even the <i>list</i> of the folders is now big data. If you really want customers apart, use a fixed number of buckets: <code>hash(customer) % 64</code>, and sort by customer inside.`],
 ['ck', { k: 'num', q: R`A table gets 90 GB per day (in columns). You want files of about 300 MB, partitioned by day. How many files per day are written, ideally?`, a: 300, l: 'files', hint: R`$90{,}000 / 300$`, sol: R`300 files. With an additional partition by 100 countries, each would shrink to a few files of very different sizes: large for some, tiny for most.` }],
 ['ck', { k: 'choice', q: R`Nearly all questions filter by month and by customer (50,000 customers of similar size, 3 TB per month). What do you choose?`, o: [
   [R`Partition by customer, sort by month`, false, R`50,000 folders for each period, and removing an old month must touch all of them.`],
   [R`Partition by month and customer, no sorting needed`, false, R`50,000 folders per month with 60 MB each, tolerable today and terrible with twice the customers.`],
   [R`Partition by month (or day), sort by customer inside`, true, R`Each customer lies together, limits skip the others, old months are removed as folders.`]],
   hint: R`Which one has few values?`, sol: R`Few values: partition. Many values: sort order.` }]
]},

{ id: 'l7', lv: 3, title: 'A thousand values at a time', goal: 'Explain what makes the calculation itself fast: batches, late rows, and a group-by in two phases.', b: [
 ['p', R`The bytes are in memory. Two billion prices must be added up per line. A database that is made for single rows asks, for every row: “Is there a next row? What type is this field? Is it empty? Which operation comes now?” That is some hundred instructions of administration for one addition.`],
 ['rule', 'Vectorised execution', R`Take not one row but a <b>batch</b> of one column, for example 1,024 values. Ask the administrative questions once per batch. Then run a small, tight loop over the 1,024 values.<br><br>
Such a loop fits into the fastest memory of the processor, and modern processors add 8 or 16 numbers with a single instruction (SIMD).`],
 ['ex', 'A rough model', R`Assume 50 nanoseconds per row for the old way and 2 for the batch way, for each core. (Real numbers depend on the question. The factor of 10 to 50 is typical.)`, [
   R`Row by row: $2{,}000{,}000{,}000 \times 50$ ns $= 100$ seconds.`,
   R`In batches: 4 seconds.`,
   R`On 32 cores: 0.13 seconds.`,
   R`So first change the way of working, then add machines ✓`]],
 ['p', R`<b>Fetch the other columns late.</b> “Income of bus 170 on 14 May”: first read only the columns bus and time, and make a list of the row numbers that fit: 1,370 of 5.5 million. Only then read the price column, and only the pages that contain these rows. This is called <b>late materialisation</b>. With a strict filter, most of the price column is never unpacked.`],
 ['viz', 's10_partial', 'Everything from the last lessons in one row: put the steps of the question “income of bus 170” in order.'],
 ['p', R`<b>Many cores, no locks.</b> How do 32 cores fill one table “line → sum” without fighting for the same line? You know the answer from Unit 2.`],
 ['viz', 's10_twophase', 'Follow the four steps. Which data move between the machines, and how many rows are that?'],
 ['p', R`Phase 1: every core adds up in its <b>own</b> small table. Phase 2: the partial results are sent to the owner of each key and joined. Two billion rows become at most $32 \times 200 = 6{,}400$ partial rows. The same works on a thousand machines, and for every state that can be joined: sums, maxima, HLL, histograms. For percentiles without a sketch, all values would have to travel. That is the real reason why analytics databases offer <code>approx_</code> functions.`],
 ['p', R`<b>Joining with a small table.</b> “Income per <i>district</i>” needs the table of the lines (200 rows: line → district). Send this small table to every core and look up on the way. Nothing large moves. If <b>both</b> tables are large, both must be divided by the same key first, and that is expensive. So analytics tables are often built with one huge table of facts and several small tables around it. Because of its shape, this is called a <b>star schema</b>.`],
 ['trap', R`Two phases do not help if there are as many groups as rows. <code>GROUP BY card</code> with 40 million cards: each core collects a table with millions of lines, nothing collapses, and everything is sent. And if one card has a billion taps (the test device!), the owner of this key gets nearly all of the work. It is the hot key of Unit 2 in new clothes.`],
 ['ck', { k: 'num', q: R`64 cores group 10 billion rows by 500 products in two phases. How many partial rows are exchanged at most?`, a: 32000, l: 'rows', hint: R`Every core sends at most one row per product.`, sol: R`$64 \times 500 = 32{,}000$. That is 300,000 times less than the raw rows.` }],
 ['ck', { k: 'choice', q: R`For which calculation can the partial results of phase 1 <i>not</i> be small?`, o: [
   [R`The exact number of different cards per line`, true, R`Each core must send the set of all cards that it saw. With HLL it would be 12 KB per line.`],
   [R`The average price of a tap for each line`, false, R`Sum and number: two values per line.`],
   [R`The time of the latest tap for each line`, false, R`A maximum: one value per line.`]],
   hint: R`What must a core send so that the results can be joined?`, sol: R`Exact “different” and exact percentiles need everything. That is what the sketches were made for.` }]
]},

{ id: 'l8', lv: 3, title: 'Four kinds of houses for columns', goal: 'Choose an analytics system by freshness, number of questions, and who runs it.', b: [
 ['p', R`All of them store columns, skip blocks, and calculate in batches. The differences lie elsewhere: Who runs the machines? How fresh are the data? Ten large questions per hour, or a thousand small ones per second?`],
 ['p', R`<table class="t"><thead><tr><th>Kind</th><th>Examples</th><th>Strong at</th><th>Weak at</th></tr></thead><tbody>
<tr><td>Engine inside your program</td><td>DuckDB, Polars</td><td>files up to some hundred GB on one computer, no server</td><td>many users at once</td></tr>
<tr><td>Fast server for columns</td><td>ClickHouse</td><td>short questions in milliseconds, high insert rates in batches</td><td>changing single rows, large joins of two big tables</td></tr>
<tr><td>Warehouse as a service</td><td>BigQuery, Snowflake</td><td>huge questions, many teams, nothing to run</td><td>thousands of tiny questions per second (each costs and waits)</td></tr>
<tr><td>Real-time store with prepared sums</td><td>Druid, Pinot</td><td>events visible after seconds, very many similar questions, time first</td><td>free questions, joins</td></tr>
<tr><td>Engine on open files</td><td>Trino, Spark, and others</td><td>one storage for many tools (Lesson 11)</td><td>very short answers</td></tr></tbody></table>`],
 ['viz', 's10_stores', 'Sort the six cases. Two of them have more than one good answer in reality. Which ones?'],
 ['p', R`<b>Storage and calculation apart.</b> Older systems kept each part of the table on the disk of one machine. Newer ones keep all files in an object store. The calculating machines hold only a cache. So 100 machines can work for five minutes and then disappear, and two teams can read the same table without slowing each other down. Workbook 07 shows the foundation, and Workbook 09 uses the same split for search. The price: the first question after a pause fetches from far away and is slow.`],
 ['p', R`<b>Writing.</b> Insert in batches: at least some thousand rows, or once per second. One insert per tap means one small file per tap. If the events arrive one by one, put a log in front of it (Workbook 08), or use the collecting insert that some systems offer. <b>Changing</b> is possible everywhere today, but it means: mark the old row, write a new one, clean up later (Lesson 12).`],
 ['ex', 'When is PostgreSQL enough?', R`A shop has 20 million orders and wants 30 charts, refreshed every hour.`, [
   R`20 million rows × 200 bytes = 4 GB. Fits into the memory of one server.`,
   R`A sum over all rows: 1 to 3 seconds. 30 charts per hour: about a minute of work.`,
   R`Let it run on a replica, so that the shop does not notice.`,
   R`One system less to learn, to pay and to repair ✓ Think about columns when questions regularly read hundreds of millions of rows, or when they disturb the daily work.`]],
 ['trap', R`Choosing by a speed comparison on the web page of the maker. They measure one user, a warm cache, and the queries that suit the product. Take <b>your</b> three most important questions, your data (at least a tenth of it), the real number of simultaneous users, and data that arrive during the test.`],
 ['ck', { k: 'choice', q: R`A bank wants to show each customer his spending per category in the app: 2,000 questions per second, always for one customer, data at most a minute old. What fits best?`, o: [
   [R`A warehouse with a price per scanned byte`, false, R`2,000 per second are 170 million questions per day, each with a minimum price and some waiting.`],
   [R`A server such as ClickHouse or Pinot, sorted by customer`, true, R`Each question reads a few blocks. Such stores are built for many short questions.`],
   [R`Parquet files, read with DuckDB for each click`, false, R`Good for one analyst. Not for 2,000 clicks per second and fresh data.`]],
   hint: R`Many small questions, always with the same filter.`, sol: R`(A prepared table per customer in a key-value store would also be a good answer. The question is always the same.)` }],
 ['ck', { k: 'num', q: R`Events arrive one by one, 6,000 per second. Every insert creates one part, and the store likes at most 2 new parts per second. How many events must each batch contain at least?`, a: 3000, l: 'events', hint: R`$6{,}000 / 2$`, sol: R`3,000 events, so one insert every half second. In practice one would take 1 to 10 seconds.` }]
]},

{ id: 'l9', lv: 3, title: 'The answer, prepared', goal: 'Build a summary table that can still be combined, and know which questions it can never answer.', b: [
 ['p', R`Two hundred people open the same dashboard every morning. Each time, the database reads the same 5 billion taps and finds the same 1,440 numbers. Do it once, store the result, and read the small table. This is a <b>rollup</b>: a table with fewer rows, one per combination of the columns that we want to keep.`],
 ['rule', 'Dimensions and measures', R`<b>Dimensions</b> are the columns by which people group and filter: hour, line, kind of ticket.<br>
<b>Measures</b> are what is added up: number of taps, sum of the prices, <b>and the states of sketches</b>.<br><br>
Store states, not answers: sum and number in place of the average, HLL in place of “different cards”, a histogram in place of p95. Then every rollup can be rolled up further.`],
 ['ex', 'The lab', R`60,000 plays of the podcast app are rolled up by country, hour and kind of app (<code>python3 lab.py rollup</code>).`, [
   R`288 rows are left: $4 \times 24 \times 3$. 208 times fewer.`,
   R`Question: India, 8 to 20 o’clock. 36 of the 288 rows are read and joined.`,
   R`Plays 7,543 and average length 1,810 seconds: both exact. Different listeners: 4,523 by HLL, true 4,478. One percent off.`,
   R`Whoever adds the listeners of the 36 rows gets 7,285 ✗ A rollup with finished “different” numbers would have made this mistake look official.`]],
 ['p', R`<b>Who keeps it up to date?</b> A <b>materialised view</b> is a rollup that the database maintains itself (Workbook 05 mentions it for caches). Three ways: compute it again every hour (simple, always right, late); for each inserted batch compute the partial result and add it (quick, fits everything that can be joined); or let a stream processor do it and write only finished buckets. In ClickHouse, for example, a view stores the <i>states</i> of functions, and a merge joins them in the background. Druid rolls up while the data arrive.`],
 ['p', R`<b>And late or changed events?</b> With “add the new batch”, a late event is simply another small addition to an old bucket. A <i>deleted</i> or corrected event is hard: sums can be lowered, maxima and HLL cannot. Then compute the affected bucket again from the raw rows, as in Unit 2, Lesson 7. That is only possible if the raw rows are still there.`],
 ['p', R`<b>What it can never answer.</b> Questions about columns that were dropped. “And how many of these were women?” If that is not a dimension, the answer does not exist in the rollup. So keep the raw table as well, cheaper and slower, for the questions of tomorrow.`],
 ['trap', R`Adding the dimension “card number” to the rollup “to be safe”. With 40 million cards, hardly any two rows fall together. The rollup is as large as the raw table and saves nothing. The size of a rollup is the number of <b>combinations that really occur</b>. Each new dimension multiplies.`],
 ['ck', { k: 'choice', q: R`A rollup has day, line, number of taps, sum of prices, and average price. Which column is dangerous, and why?`, o: [
   [R`Sum of prices, because it can become very large over the years`, false, R`Large is no problem, and sums can be added.`],
   [R`Average price, because it cannot be combined over days`, true, R`Compute it when reading: sum ÷ number. If the column is there, somebody will average it.`],
   [R`Number of taps, because taps can arrive late`, false, R`This applies to all columns alike, and can be repaired by a new version.`]],
   hint: R`Which one is an answer and not a state?`, sol: R`Finished averages, percentiles and “different” numbers do not belong into a rollup.` }],
 ['ck', { k: 'num', q: R`A rollup has the dimensions day (365), line (200) and kind of ticket (11). In reality, only 30 percent of the combinations occur. How many rows does it have for one year?`, a: 240900, l: 'rows', hint: R`Multiply, then 30 percent.`, sol: R`$365 \times 200 \times 11 = 803{,}000$, and 30 percent of it are 240,900. From 2 billion rows: 8,300 times fewer.`, miss: [[803000, R`Take only the 30 percent that occur.`]] }]
]},

{ id: 'l10', lv: 4, title: 'Which summaries are worth it?', goal: 'Order all possible rollups in a lattice, and pick the useful ones step by step.', b: [
 ['p', R`With three dimensions there are already $2^3 = 8$ possible summary tables: by stop, line and hour together, by each pair, by each single one, and the grand total. With 12 dimensions there are 4,096. To build all of them is called a <b>cube</b>, and it is almost never sensible. Which ones do you build?`],
 ['p', R`A useful observation: a question about <i>line</i> can be answered from the table (line, hour): just add up the hours. In general, table A can answer question Q if A contains <b>all columns</b> of Q. So the tables form a lattice, from the fine to the coarse.`],
 ['viz', 's10_lattice', 'Build one table after the other. Which one brings the largest jump? When do you stop?'],
 ['rule', 'Greedy choice', R`<b>1.</b> The cost of a question = number of rows of the smallest built table that can answer it.<br>
<b>2.</b> The benefit of a new table = by how much it lowers the cost of all questions together (each weighted by how often it comes).<br>
<b>3.</b> Build the one with the largest benefit. Repeat until the benefit is no longer worth the storage.<br><br>
This simple method always reaches at least 63 percent of the best possible benefit for the same number of tables. (Harinarayan, Rajaraman and Ullman, 1996)`],
 ['ex', 'Three choices by hand', R`Rows in millions: raw 2,000; (stop, line, hour) 52; (stop, hour) 22; (line, hour) 1.75; (stop, line) 0.015; the single ones almost 0. All eight questions are equally frequent.`, [
   R`First: (stop, line, hour) helps all eight: $8 \times (2{,}000 - 52) = 15{,}584$. (line, hour) helps only four: $4 \times 1{,}998 = 7{,}993$. So the first one.`,
   R`Second: (stop, line) helps four questions (itself, stop, line, everything): $4 \times 52 = 208$. (line, hour): $4 \times 50.25 = 201$. Close! (stop, line) wins.`,
   R`Third: (line, hour) now helps only itself and hour: $2 \times 50.25 = 100.5$. (stop, hour): $2 \times 30 = 60$.`,
   R`After three tables, all eight questions together read 108 million rows in place of 16,000 ✓ And the extra storage is only 54 million rows.`]],
 ['p', R`Where does the 63 percent come from? In each step, the greedy choice catches at least $1/k$ of what is still missing to the best set of $k$ tables. After $k$ steps at most $(1 - 1/k)^k \approx 1/e = 37$ percent is missing. The same argument appears whenever the benefit of a new piece can only shrink through what is already there.`],
 ['p', R`In reality, start from the <b>log of questions</b>. Usually a handful of patterns makes 90 percent of the load. One fine table (all common dimensions, by hour) and one or two coarse ones for the front page are enough for most companies. And every table needs somebody who looks after it: it must be repaired when an event is late, explained when it differs, and deleted when nobody reads it any more.`],
 ['trap', R`Dimensions that depend on each other counted twice. The table (stop, line) has 15,000 rows and not $5{,}000 \times 200 = 1$ million, because each stop belongs to only about three lines. And (stop, district) is as large as (stop) alone. <b>Count</b> the combinations in a sample, do not multiply blindly. With HLL you can estimate the number of combinations for hundreds of candidates in one pass over the data.`],
 ['ck', { k: 'num', q: R`A cube has 6 dimensions. How many different summary tables are possible (including the finest and the grand total)?`, a: 64, l: 'tables', hint: R`Each dimension is either in or out.`, sol: R`$2^6 = 64$. If time can also be stored by hour, day or month, there are even more.` }],
 ['ck', { k: 'choice', q: R`Built are (day, line) and (day, kind of ticket). Somebody asks for the income by line <i>and</i> kind of ticket. What can be done?`, o: [
   [R`Join the two tables by the day and multiply the shares of line and ticket`, false, R`That assumes that every line has the same mixture of tickets. It is a guess.`],
   [R`Read the table (day, line), because it is finer`, false, R`The kind of ticket is not in it.`],
   [R`Neither table is enough. Read the raw taps, or a table with both columns`, true, R`A table must contain all columns of the question.`]],
   hint: R`Is there a built table with both columns?`, sol: R`What was added up cannot be separated again.` }]
]},

{ id: 'l11', lv: 3, title: 'A table is a pointer', goal: 'Explain how a table format turns a heap of files into a table with safe changes and a memory.', b: [
 ['p', R`The taps lie as Parquet files in an object store. A job repairs yesterday: it deletes 12 files and writes 9 new ones. A question that runs at this moment lists the folder and finds 7 old files and 5 new ones. The sum is nonsense, and nobody gets an error.`],
 ['p', R`The mistake: “the table is what lies in the folder”. A <b>table format</b> says something else: “the table is what is written in this <b>list</b>”. The best known one is Apache Iceberg, Delta Lake and Hudi are relatives. The list has a version, and one small pointer says which version is valid.`],
 ['viz', 's10_pointer', 'Watch the reader who comes in step 3. Which files does he read, even if the switch happens during his question?'],
 ['rule', 'Four levels (Iceberg)', R`<b>Pointer</b> in a catalog → <b>metadata file</b> (columns, partitions, all snapshots) → <b>list of lists</b> of one snapshot (the “manifest list”) → <b>lists of files</b> with smallest and largest value of every column (“manifests”) → <b>data files</b>.<br><br>
A change writes new files and new lists <i>beside</i> the old ones. Then the pointer is switched, in one atomic step: “if it is still 41, set it to 42”.`],
 ['p', R`You have seen this move many times: Workbook 07 switches to a new version of a file, Workbook 08 publishes a computed day. Never change what others are reading. Write beside it, then switch one small thing.`],
 ['ex', 'What you get for free', R`Files are never changed, and old lists stay for a while.`, [
   R`<b>Stable reading:</b> a question keeps its list from start to end.`,
   R`<b>Travel in time:</b> “the table as of last Friday” is simply an older list. Useful to find out why a report has changed.`,
   R`<b>Planning without listing:</b> the limits are already in the lists. “Bus 170 in May” finds 31 of 365 files without opening a single one, and without asking the object store for folders.`,
   R`<b>Changing the table:</b> columns have numbers inside, so renaming one changes only the metadata. And the partition rule can change from month to day: old files keep the old rule ✓`]],
 ['p', R`A pleasant detail: the partition is <b>hidden</b>. You ask for <code>time between … and …</code>, and the format knows that the files are cut by <code>day(time)</code>. Nobody has to remember an extra filter on a folder column, and nobody pays for a full scan because he forgot it.`],
 ['p', R`The gain for a company: one copy of the data, many tools. Spark writes, Trino and DuckDB read, the warehouse reads as well. As of 2026, all large warehouses can work with Iceberg tables. The new central point is the <b>catalog</b>: whoever holds the pointers decides who may read and write what.`],
 ['trap', R`Tidying up by hand. Somebody sees “old” files in the folder and deletes them to save money. They belong to snapshots that are still valid, and perhaps even to the current one. Files are only removed by the job of the table format that knows all lists.`],
 ['ck', { k: 'choice', q: R`A long question started when the pointer showed list 41. During its run the pointer changes to 42, then to 43. What does the question read?`, o: [
   [R`The files of list 41, to the end`, true, R`It fetched the list once. The old files are still there.`],
   [R`First files of 41, and later files of 43`, false, R`That would be the mixture that the format prevents.`],
   [R`It is aborted, because the table has changed`, false, R`Not necessary. Nothing was taken away from it.`]],
   hint: R`How often does it look at the pointer?`, sol: R`One look, one consistent state. Only if the old files are cleaned up too early does the question fail.` }],
 ['ck', { k: 'choice', q: R`Which single step makes the change of a table atomic?`, o: [
   [R`Uploading all new files and lists in one single request`, false, R`Several files are uploaded one after another. Until the switch nobody sees them.`],
   [R`Conditional replacement of the pointer in the catalog`, true, R`Before it, everybody sees the old state, after it the new one.`],
   [R`Deleting the old files`, false, R`That happens days later, and must not be tied to the change.`]],
   hint: R`What is the smallest thing that decides which version is valid?`, sol: R`One value, compared and replaced in one step. All the heavy work happens before.` }]
]},

{ id: 'l12', lv: 4, title: 'Two writers, and rows that must go', goal: 'Resolve a conflict between two writers, and compare the ways to delete a few rows out of billions.', b: [
 ['p', R`Two jobs want to change the same table at the same time. Nobody holds a lock: a job may run for an hour, and nobody wants to wait for that. So both work, and at the end each tries to switch the pointer. This is <b>optimistic</b> control (Workbook 03): hope for the best, check at the end.`],
 ['viz', 's10_race', 'In the first scene, the second attempt is cheap. In the second one it is expensive. What is the difference?'],
 ['rule', 'When is trying again enough?', R`The pointer has moved. Then the writer reads the new list and asks: “Is my work still valid?”<br><br>
<b>Only new files added:</b> always valid. Write a new list, try again.<br>
<b>Files replaced or rows deleted:</b> valid only if none of the files that I read has been replaced, and (for strict isolation) no new file has appeared that my condition would have matched. Otherwise compute again.`],
 ['p', R`The lab shows it (<code>python3 lab.py table</code>): the second writer is refused, tries again, and in the end no row is missing. With many writers, the pointer becomes the bottleneck. If a switch takes 200 ms with reading and writing the lists, only about 5 per second fit. So do not commit for each small batch: one writer collects, and commits once per minute.`],
 ['p', R`<b>Now the hard wish.</b> A passenger has the right to be forgotten. Her card has 600 taps in 300 different files of 164 MB. The files cannot be changed. What do you do?`],
 ['ex', 'Three ways to delete 600 rows', R`300 files, one per day, with 5.5 million rows each.`, [
   R`<b>Copy on write:</b> write all 300 files again without her rows. $300 \times 164$ MB = 49 GB for 600 rows. Reading stays fast.`,
   R`<b>Merge on read:</b> write a small note: “in file 17, the rows 88,120 and 90,004 are deleted”. A few KB. Every reader must now subtract the notes, and this gets slower with each deletion.`,
   R`<b>Deletion vectors:</b> the note as a compressed bitmap, at most one per file (Iceberg since version 3, Delta Lake similar). Reading it is cheap: skip where the bit is 1.`,
   R`In practice: collect wishes for a week, write vectors, and rewrite a file when more than a few percent of it is deleted ✓ 10,000 people at once cost hardly more than one.`]],
 ['p', R`<b>Is she forgotten now?</b> No. Her rows are still in the old files, and older snapshots still point to them. Only when the snapshots have <b>expired</b> and the clean-up job has removed the files is the data gone. So the promise “deleted within 30 days” needs: delete at the latest on day 20, rewrite, snapshots kept for at most 7 days, and then a check. And the copies: rollups, sketches, exports, backups. A plan for deletion lists all of them.`],
 ['p', R`A smarter way for personal data: encrypt all fields of a person with <b>her own key</b>. To forget her means to throw away one key (crypto-shredding). The files stay, and her rows become noise. It costs a key service and slower reading, and the sketches still need their own solution.`],
 ['trap', R`Updating single rows as in a normal database. A job changes the status of 50 orders every ten seconds. After one day: 8,640 snapshots, thousands of tiny files and notes, and questions ten times slower than yesterday. Such data belongs into a row database, and changes should reach the lake in batches. Every table with changes needs a regular compaction job.`],
 ['ck', { k: 'choice', q: R`Writer A deletes all rows of card 7. Meanwhile writer B has added a new file and committed first. A tries to commit. What must A check?`, o: [
   [R`Nothing. Adding files never disturbs anybody`, false, R`B’s new file may contain rows of card 7, which A has never seen.`],
   [R`Whether the new file contains rows of card 7`, true, R`With smallest and largest value one can often exclude it. Otherwise A must read the file as well.`],
   [R`Whether B is still running`, false, R`B has finished, and its file is part of the table.`]],
   hint: R`What does “all rows of card 7” mean after B’s change?`, sol: R`For a strict order (first B, then A), A must also delete the rows that B has brought. Formats call this check “serializable”. The weaker setting accepts that they stay.` }],
 ['ck', { k: 'num', q: R`A table of 2,000 files of 200 MB. You want to delete 5,000 rows that lie in 800 files. How many GB does copy on write have to write?`, a: 160, l: 'GB', hint: R`Every file that is touched is written again.`, sol: R`$800 \times 200$ MB $= 160$ GB. For 5,000 rows that is the reason for deletion vectors.` }]
]},

{ id: 'l13', lv: 4, title: 'Lists inside a row', goal: 'Store nested data in flat columns with two small numbers per value, and rebuild it.', b: [
 ['p', R`Real events are not flat. A passenger has a list of trips, each trip has a list of stops: <code>[ [Zoo, Sea], [Zoo] ]</code>. As a column, only the stops lie one after another: Zoo, Sea, Zoo. Where does the first trip end? And what about a passenger without any trip, or a trip without a stop?`],
 ['p', R`The easy way is to store the whole list as text (JSON). Then every question must unpack everything, and all advantages are gone. Google’s system <b>Dremel</b> (2010) found a better way, and Parquet took it over: <b>two small numbers</b> beside every value.`],
 ['rule', 'Repetition and definition', R`<b>r (repetition level):</b> on which level does something <i>new</i> begin?<br>
0 = new passenger, 1 = new trip, 2 = next stop of the same trip.<br><br>
<b>d (definition level):</b> how deep is the path really filled?<br>
0 = no trip at all, 1 = a trip without stops, 2 = a stop is there.`],
 ['viz', 's10_levels', 'Four passengers. Cover the table with your hand and write the lines yourself first. Passenger 4 is the test.'],
 ['ex', 'Read it back', R`The column says: (Sea, 0, 2), (–, 1, 1), (Zoo, 1, 2), (Art, 2, 2).`, [
   R`r = 0: a new passenger. d = 2: there is a stop. So: [ [Sea`,
   R`r = 1: a new trip. d = 1: the trip exists and is empty. So: [ [Sea], [ ]`,
   R`r = 1: again a new trip, with Zoo. So: [ [Sea], [ ], [Zoo`,
   R`r = 2: the next stop of the same trip: Art. End of the column. [ [Sea], [ ], [Zoo, Art] ] ✓`]],
 ['p', R`<b>What does it cost?</b> Here both numbers need 2 bits, and they come in long runs, so nearly nothing remains after encoding. <b>What does it bring?</b> The question “how often was the Zoo visited?” reads only the column with the stops and never looks at the levels. The question “how many trips per passenger?” reads only the levels: count the lines with $r \le 1$ and $d \ge 1$.`],
 ['p', R`Fields that are <i>beside</i> the list (name, age) have their own columns with their own levels. To rebuild whole records, the reader walks along all columns in parallel and uses r to see when each one must move to the next record.`],
 ['p', R`The other solution is used by Arrow, ORC and ClickHouse: store the <b>lengths</b> of the lists, or the running sum of the lengths, in a column of their own. Trips per passenger: 2; stops per trip: 2, 1. It is easier to understand, and with the running sum one can jump to list number 1,000 at once. Dremel’s way has the advantage that each column can be read alone, without the lengths of its parents.`],
 ['trap', R`Asking for a sum over a joined list. <code>taps</code> with a nested list of payments and a nested list of messages: unfold both in the same question, and each payment appears once per message. A tap with 2 payments and 3 messages gives 6 lines, and the sum of the payments is three times too high. Unfold one list at a time, or add up before unfolding.`],
 ['ck', { k: 'vec', q: R`A passenger has the trips [ [A, B], [C] ]. What are the repetition levels r of A, B and C?`, a: [0, 2, 1], l: ['A', 'B', 'C'], hint: R`What begins with each value?`, sol: R`A: new passenger (0). B: next stop of the same trip (2). C: new trip (1).`, miss: [[[0, 1, 2], R`B is in the same trip as A, so it is a repetition on the lowest level: 2.`]] }],
 ['ck', { k: 'num', q: R`A column of stops has the lines (r, d): (0,2), (2,2), (1,1), (0,0), (0,2), (1,2). How many trips are there in total (also empty ones)?`, a: 4, l: 'trips', hint: R`Count the lines with r ≤ 1 and d ≥ 1.`, sol: R`(0,2), (1,1), (0,2), (1,2): 4 trips. (2,2) continues a trip, (0,0) is a passenger without trips.`, miss: [[5, R`(0,0) says that there is no trip at all.`], [3, R`The empty trip (1,1) counts as well.`]] }]
]},

{ id: 'l14', lv: 4, title: 'What does a question cost?', goal: 'Estimate time and money of a query before it runs, and find the largest lever.', b: [
 ['p', R`In a warehouse that takes money per byte, a single careless line of SQL can cost more than a good dinner. With your own servers it costs time, and somebody else waits. In both cases you can calculate <b>before</b> you press the button.`],
 ['rule', 'The formula', R`$$\text{bytes read} = \text{table} \times \text{share of the columns} \times \text{share of the partitions} \times \text{share of the blocks that remain}$$
$$\text{time} \approx \frac{\text{bytes read}}{\text{cores} \times \text{bytes per second and core}} + \text{waiting for the slowest part}$$
As of 2026, a common list price is 6.25 dollars per TiB (1.1 TB) read, with at least 10 MB per table and question.`],
 ['viz', 's10_cost', 'Compare the four lines of the table. Which step saves the most money? Then let 5,000 people ask per day.'],
 ['ex', 'A dashboard for the whole company', R`Table 40 TB in columns, 2 years. The dashboard shows the last 60 days, 3 of 60 columns (10 percent of the bytes). 200 people open it on each working day, with 8 charts.`, [
   R`<code>SELECT *</code> over everything: 40 TB, 227 dollars, per chart ✗`,
   R`Only the columns: 4 TB, 23 dollars. Only the 60 days as well: $4 \times 60/730 = 0.33$ TB, about 1.90 dollars.`,
   R`$200 \times 8 \times 1.90 = 3{,}000$ dollars per day. Still absurd, for the same 8 pictures.`,
   R`One rollup per hour: 24 × 8 questions on the newest day only, less than 10 dollars per day. The dashboard reads some MB ✓ The largest lever is not to ask again.`]],
 ['p', R`<b>The LIMIT mistake.</b> <code>SELECT * … LIMIT 10</code> shows ten rows, but in many warehouses it reads (and charges) the chosen columns completely. The limit is applied after reading. To look at an example, use the preview, or a single partition.`],
 ['p', R`<b>Time does not shrink for ever.</b> With 1,000 cores a scan of 320 GB takes 1.6 seconds. With 10,000 cores it would be 0.16, but starting and joining 10,000 partial results takes longer than that. And the slowest of 10,000 parts decides. (Workbook 01: Amdahl and the tail.)`],
 ['p', R`<b>Guard rails.</b> (1) A maximum of bytes per question. The estimate is known before the start, so the system can refuse. (2) A budget per team and day. (3) A rule that large tables may only be asked with a filter on the partition. (4) A weekly list of the ten most expensive questions, with names of dashboards and not of people. In most companies, five forgotten dashboards cause half of the bill.`],
 ['trap', R`Saving in the wrong place. Somebody spends two weeks to shrink the storage from 40 to 25 TB. At 20 dollars per TB and month that saves 300 dollars a month. The reading costs 20,000. Look at both numbers first. Often <i>more</i> storage (a second sort order, a rollup) is the cheapest way to save.`],
 ['ck', { k: 'num', q: R`A table has 11 TB (10 TiB). A question reads 20 percent of the bytes in its columns and 5 percent of the partitions. What does it cost at 6.25 dollars per TiB? (3 decimal places)`, a: 0.625, l: 'dollars', hint: R`$10 \times 0.2 \times 0.05$`, sol: R`$0.1$ TiB × 6.25 = 0.625 dollars.`, miss: [[62.5, R`That is the whole table.`]] }],
 ['ck', { k: 'choice', q: R`A query for one customer over 2 years reads 800 GB. The table is partitioned by day and sorted by time. 300 such queries run per day. What helps most?`, o: [
   [R`Sorting by customer inside each day`, true, R`Then limits skip nearly all blocks. With 10,000 customers, the read volume may fall by a factor of hundreds.`],
   [R`Twice as many cores`, false, R`Half the time, the same bytes, the same bill.`],
   [R`Partitioning by hour in place of day`, false, R`All hours are needed anyway. It only makes 24 times more files.`]],
   hint: R`Which share of the formula is 100 percent although it could be tiny?`, sol: R`The filter is the customer, so the customer must decide the order of the rows.` }]
]}
],
practice: [
 [1, R`A table of a gym: 80 million visits, columns: member (4 bytes), studio (text, 60 different, 14 bytes), start time (8 bytes), length in minutes (4 bytes), a free comment (200 bytes, mostly empty, on average 20 bytes). Estimate the size as rows, and as columns with sensible encodings. Which column dominates at the end?`, R`Studio: how many bits? Minutes: at most 255?`, R`Rows: $4 + 14 + 8 + 4 + 20 = 50$ bytes × 80 million = 4 GB. Columns: member 4 bytes = 320 MB (3 bytes with packing if fewer than 16 million members); studio 6 bits = 60 MB; time as difference, sorted by time: 80 million visits in, say, a year = 0.4 s apart, 1 to 2 bits, about 20 MB; length 8 bits = 80 MB. Comment: 1.6 GB of text, with a general compressor about 0.5 GB. The comment dominates. It is read only when somebody asks for it, and that is the point of columns: it lies apart and disturbs nobody.`],
 [2, R`The table is sorted by (country, day). Say for each question whether it can skip a lot: (a) Brazil in June; (b) all countries on 3 June; (c) Brazil and Chile, whole year; (d) customers with the name “Lee”; (e) countries that begin with “S”.`, R`Which rows lie next to each other?`, R`(a) Yes, best case. (b) Hardly: 3 June lies in one small piece per country. With 200 countries and large blocks almost every block contains the day (small countries fill a block with a whole year). (c) Yes: two connected areas. (d) No, the names are spread everywhere. A Bloom filter per block could help if “Lee” is rare, but it is not. (e) Yes, if the country is stored as text or in a sorted dictionary: S… is one range.`],
 [2, R`A job writes every minute from 30 partitions of a log one file each, into folders per hour. 2 GB per hour. How many files per day, and how large? Propose a better plan that still shows new data after at most two minutes.`, R`Fresh and large at the same time: two kinds of files.`, R`$30 \times 60 \times 24 = 43{,}200$ files per day of $2{,}000 / 1{,}800 = 1.1$ MB. Too small. Plan: keep writing small files for freshness, but let a job run each hour that joins the 1,800 files of the last full hour into 8 files of 250 MB, sorted by the most frequent filter, and switches them in with one commit of the table format. Folder per <b>day</b> (48 GB) in place of hour. Then there are never more than some 3,600 small files, and 192 large ones per day. Alternative: one writer collects from all 30 partitions, one file per minute of 33 MB.`],
 [3, R`Find the bug: a rollup stores per hour the number of orders, the income, the average basket, and the number of different customers (as a number). A manager builds the week from it. Which of the four numbers of the week are right? Repair the table so that all are.`, R`States, not answers.`, R`Right: number of orders and income (sums). Wrong: the average basket if the hourly averages are averaged (quiet hours count too much). It can be saved: income ÷ orders. Different customers: the sum counts everybody again for each hour in which they bought. Nothing in the table can repair this. New columns: drop the average (compute it when reading), and store an HLL state of the customer key. To fill the past, the raw orders are needed. Then: rename the old column to <code>customers_per_hour_do_not_add</code>, or better delete it.`],
 [3, R`A question reads 900 GB in 40 seconds on 100 cores. You may do one thing: (a) 200 cores, (b) sort order that lets it skip 90 percent, (c) better compression, 30 percent smaller, (d) a rollup with 1/500 of the rows that answers 70 percent of these questions. Compare time and reading volume for 100 questions.`, R`Compute the total for 100 questions each time.`, R`Today: 100 × 900 GB = 90 TB, 40 s each. (a) 90 TB, 20 s. The bill per byte is unchanged. (b) 9 TB, about 4 s. (c) 63 TB, about 28 s (unpacking may cost some of it). (d) 70 questions × 1.8 GB = 0.13 TB, and 30 × 900 GB = 27 TB; the 70 take about 0.1 s, the 30 still 40 s. By volume (b) wins (9 against 27 TB), and it helps all questions. By the waiting time of most people, (d) wins. Together: 70 on the rollup, 30 with 90 GB each = 2.8 TB. If only one: (b), unless a second kind of question needs the old order; then the new order as a second copy.`],
 [3, R`Write the lines (value, r, d) for a column of phone numbers. Schema: a customer has a list of contacts, each contact has a list of numbers. Customer 1: [ [555, 556], [ ] ]. Customer 2: [ ]. Customer 3: [ [777] ]. Then say how you count customers, contacts and numbers from the levels alone.`, R`r: 0 new customer, 1 new contact, 2 next number.`, R`(555, 0, 2), (556, 2, 2), (–, 1, 1), (–, 0, 0), (777, 0, 2).<br>Customers = lines with r = 0: 3 ✓ Contacts = lines with r ≤ 1 and d ≥ 1: (555), (–, 1, 1), (777) = 3 ✓ Numbers = lines with d = 2: 3 ✓`],
 [4, R`Prove that an equality filter on a column that has nothing to do with the sort order can hardly skip anything: blocks of $B$ rows, and the wanted value has the share $s$ of all rows, spread at random. What share of the blocks contains it? Then the same for the limits (smallest, largest) with 400 equally frequent values and $B = 8{,}192$. What helps, and from which rarity on?`, R`$(1 - s)^B$ is the share of blocks without the value.`, R`Without the value: $(1 - s)^B \approx e^{-sB}$. With $s = 1/400$ and $B = 8{,}192$: $sB = 20.5$, so $e^{-20.5} \approx 10^{-9}$: every block contains it. The limits are even weaker: a block is skipped only if <i>all</i> its values are on one side.<br>Even a perfect filter per block skips a relevant share only if $sB$ is about 1 or less, so if the value has at most $1/8{,}192$ of the rows. For a card number with 50 taps among 2 billion rows: $sB = 0.0002$, nearly all blocks could be skipped. The limits do not see it (each block spans the whole range of card numbers), but a Bloom filter per block does: with 1 percent false alarms, 1 percent of the blocks are opened for nothing, plus at most 50 real ones: 2,490 of 244,000. The filter costs 10 bits × 8,192 values = 10 KB per block, 2.5 GB for the table. For values of medium frequency only another order of the rows helps.`],
 [4, R`Two jobs run on the same Iceberg table: job A compacts 200 small files of yesterday into 2 large ones (20 minutes). Job B deletes 30 rows by request, in 25 of these files, with deletion vectors (10 seconds, every 5 minutes). Job A never finishes. Explain why, and give three solutions with their price.`, R`What must hold for A at its commit?`, R`A has read the 200 files and wants to replace them by 2. At its commit, B has attached new deletions to some of these files. If A’s files were accepted, the deleted rows would be back (A read them before the deletion). So A must be refused and starts again, and during the next 20 minutes B comes four more times. A classic starvation of the long, optimistic job.<br>Solutions: (1) Smaller steps: A compacts 10 files per commit in one minute. Conflicts become rare and cost little. Price: more snapshots. (2) Order in time: B collects its deletions and runs once per hour, outside the window of the compaction. Price: deletions take effect later. (3) Let A carry the new deletions over: at the commit, translate the vectors that have arrived for the old files into positions in the new files (A knows where each row went). Price: complicated; only some systems do it. (4) A lock for yesterday’s partition while A runs: B waits up to 20 minutes. A weak answer is “let A retry more often”.`],
 [4, R`A company has a table with 8 TB per day of advertising events (in columns). 5 kinds of questions: (i) live numbers of one campaign, 3,000 per second, 1 minute fresh; (ii) free analysis by 50 people; (iii) invoices per month, exact; (iv) different people per campaign over any period; (v) deletion of a person within 30 days. Sketch the layers, and give for each question its layer, its size and its freshness.`, R`One raw table, several prepared ones. What does each question really touch?`, R`<b>Raw:</b> table format on an object store, partition by hour of the event, sorted by campaign, kept 13 months: about 3.2 PB, commit every minute, compaction each hour.<br>(i) A real-time store (ClickHouse, Druid or Pinot) fed from the log, not from the files: rollup per campaign, minute, country, format: counts and sums. If 2 million combinations per minute occur at 50 bytes: 100 MB per minute, 144 GB per day, 7 days at minute level, then hours. Each question reads one campaign: a few blocks. Fresh within seconds.<br>(ii) Engine on the raw table with a limit of bytes per question and a rule that the hour must be filtered; plus a fixed 1 percent sample by <code>hash(person)</code>, 80 GB per day, for most free questions.<br>(iii) A job after the closing of each day, exact, from the raw table with the billing rule and its version, result as closed lines; corrections as new lines. Never from (i).<br>(iv) HLL (or theta, if overlaps are needed) per campaign and day in a small rollup: 200,000 active campaigns × at most 12 KB = up to 2.4 GB per day, mostly much less in sparse form. Same key of the hash for at least 13 months, or no longer periods.<br>(v) Deletion list by person; weekly job writes deletion vectors for all collected people at once (with 8 TB per day, only a filter by person inside sorted files or a Bloom filter per file finds them cheaply; otherwise a full scan of one column per week). Snapshots expire after 7 days; the sample is deleted in the same way; HLL states contain no names, but use a secret key, and small campaigns are shown only from 50 people on. Invoices contain no persons.<br>A strong answer names the disagreement between (i) and (iii) and shows both with a label: “live, provisional” and “final”.`]
] });
}
