{
COURSE.push({ id: 'c2', num: '2', title: 'Inside the index', blurb: 'Billions of small numbers must fit into memory, be skipped instead of read, and change every second. How the lists are packed, jumped over, and kept in files that never change.', lessons: [

{ id: 'l1', lv: 1, title: 'How big is the index?', goal: 'Estimate the size of an index from the number of documents and words, and find its largest part.', b: [
 ['p', R`Our site has 40 million recipes now, with 200 words each. The index of the last unit was a small table on paper. How large is it here? Will it fit into the memory of one machine? If it does not, every search must wait for a disk, and one query may need dozens of reads.`],
 ['p', R`Count the entries, not the words of the dictionary. Each recipe gives one <b>posting</b> for each <i>different</i> word, and one <b>place</b> for each word at all. If about 60 percent of the words of a text are different ones, 200 words give 120 postings.`],
 ['ex', 'Forty million recipes', R`Plain numbers: 4 bytes for a document number, 1 byte for a frequency, 2 bytes for a place.`, [
   R`Words in total: $40{,}000{,}000 \times 200 = 8$ billion places.`,
   R`Postings: $40{,}000{,}000 \times 120 = 4.8$ billion.`,
   R`Numbers and frequencies: $4.8 \times 5 = 24$ GB. Places: $8 \times 2 = 16$ GB. Together 40 GB.`,
   R`The text has 8 billion words of about 6 bytes: 48 GB. So the index is nearly as large as the text.`]],
 ['viz', 's09_size', 'First predict: which saves more, compressing, or leaving out the places? Then switch both menus.'],
 ['rule', 'The four parts of a text index', R`<b>Dictionary</b>: all terms, with the address of their list. Small, but touched by every query.<br>
<b>Document numbers and frequencies</b>: read by every query.<br>
<b>Places</b>: often the largest part, read only for phrases and nearness.<br>
<b>Stored fields and columns</b>: the text to display, and values for sorting and counting (Lesson 10).<br><br>
They lie in separate files, because different questions need different parts.`],
 ['p', R`How many different terms are there? The number grows without end, but more and more slowly: new names, typing errors, numbers. A rule of thumb called <b>Heaps’ law</b> says $V = K \cdot n^{\beta}$ for $n$ words. With $K = 44$ and $\beta = 0.49$ (values measured on one collection of news texts), 8 billion words give about 3 million terms. The dictionary is tiny beside 4.8 billion postings.`],
 ['an', R`The dictionary is the list of doorbells of a tower with three million flats. It is one wall. The people inside are the postings. To plan the lift you count the people.`],
 ['trap', R`Estimating from the size of the raw files. 48 GB of text may come as 200 GB of web pages with menus and scripts, and as 60 GB of index with stored texts and copies for safety. Say which size you mean, and measure 1 percent of the real data before you buy machines.`],
 ['ck', { k: 'num', q: R`A forum has 10 million posts with 50 words each. 80 percent of the words of a post are different ones. How many million postings (without places) does the index have?`, a: 400, l: 'million', hint: R`Different words per post first.`, sol: R`$50 \times 0.8 = 40$ different words, times 10 million posts gives 400 million postings.`, miss: [[500, R`That is the number of places. A word that is repeated in a post gives only one posting.`]] }],
 ['ck', { k: 'choice', q: R`You double the length of all texts, and the number of documents stays the same. Which part of the index grows by a factor of two almost exactly?`, o: [
   [R`The places of the words`, true, R`One place per word. Twice the words, twice the places.`],
   [R`The document numbers in the lists`, false, R`They grow less, because longer texts repeat their words: the share of different words falls.`],
   [R`The dictionary with all the terms`, false, R`By Heaps’ law with $\beta = 0.49$, twice the words give only about 1.4 times the terms.`]],
   hint: R`Which entries exist once per word of text?`, sol: R`Places count words. Postings count different words per document. The dictionary counts different words of the collection.` }]
]},

{ id: 'l2', lv: 2, title: 'Store the gaps', goal: 'Compress a sorted list by storing differences in as few bytes as possible.', b: [
 ['p', R`A document number needs 4 bytes, because it can be as large as 40 million. But look at the list of a frequent word: 1000, 1007, 1012, 1013, 1020. The numbers are large. The <b>steps</b> between them are small. The list is sorted, so we can store the first number and then only the steps.`],
 ['rule', 'Gaps and variable bytes', R`Store $d_1,\; d_2 - d_1,\; d_3 - d_2, \dots$ instead of the numbers. To read the list, add up.<br><br>
Then write each gap with a <b>variable number of bytes</b> (varint): 7 bits of each byte carry the number, the eighth says “another byte follows”.<br>
1 byte up to 127 · 2 bytes up to 16,383 · 3 bytes up to 2,097,151.`],
 ['p', R`You know varints from Workbook 02, where Protocol Buffers use them for field values. Here the gaps make them strong: without gaps, all numbers above 2 million would need 4 bytes again.`],
 ['ex', 'Four postings by hand', R`Documents 1000, 1007, 1300, 90000.`, [
   R`Gaps: 1000, 7, 293, 88700.`,
   R`Bytes: 1000 needs 2, 7 needs 1, 293 needs 2, 88700 needs 3. Together 8 bytes instead of $4 \times 4 = 16$.`,
   R`Read back: 1000, $1000 + 7 = 1007$, $1007 + 293 = 1300$, $1300 + 88700 = 90000$ ✓.`]],
 ['viz', 's09_gaps', 'Move the slider from frequent to rare. When does a gap need its third byte?'],
 ['p', R`Now the beautiful part. A word that is in 1 of 5 documents has a long list, with gaps of about 5: one byte each. A word in 1 of 40,000 documents has gaps of about 40,000: three bytes each, but only a thousand of them. <b>Long lists have small gaps.</b> The total size is dominated by the long lists, and those compress best.`],
 ['an', R`A hiking guide does not say “kilometre 1000, kilometre 1007, kilometre 1012”. It says “after 7 km a spring, after 5 km a hut”. Short distances need short words. The price: if somebody opens the book in the middle, he does not know where he is until he adds up from the start.`],
 ['trap', R`Forgetting that price. With gaps, you cannot jump into the middle of a list, and binary search is impossible. The two fingers of Unit 1 still work, but jumping does not. The next two lessons bring it back with small absolute markers.`],
 ['ck', { k: 'num', q: R`Documents 50, 60, 200, 20000. Store the gaps as varints (the first gap is 50). How many bytes are needed?`, a: 7, l: 'bytes', hint: R`Compute the four gaps first. Limits: 127 and 16,383.`, sol: R`Gaps 50, 10, 140, 19800. Bytes $1 + 1 + 2 + 3 = 7$.`, miss: [[6, R`19,800 is larger than 16,383, so it needs 3 bytes. And 140 is larger than 127.`], [16, R`That is the size with 4 bytes for each number.`]] }],
 ['ck', { k: 'choice', q: R`Why does the engine keep the lists sorted by document number?`, o: [
   [R`Because the newest documents then always stand at the front of the list`, false, R`They are at the end. The order by number has nothing to do with importance.`],
   [R`Because gaps are then small and lists can be combined in one walk`, true, R`Both compression and the two fingers need the order.`],
   [R`Because each document may appear only once in a list`, false, R`That would also be possible in an unsorted list with a check.`]],
   hint: R`What would be the gap from 90000 to 7?`, sol: R`One order serves two purposes: small gaps, and intersection without memory.` }]
]},

{ id: 'l3', lv: 3, title: 'Blocks with one width', goal: 'Pack a block of gaps with a fixed number of bits, and handle one large gap without paying for it everywhere.', b: [
 ['p', R`Varints are small, but reading them is slow work for a processor. After each byte it must ask: does the number go on? Modern processors guess the answer to such questions in advance, and a wrong guess costs about 15 to 20 cycles. With mixed 1-byte and 2-byte gaps, they guess wrong all the time.`],
 ['rule', 'Frame of reference (FOR)', R`Take a <b>block</b> of gaps, for example 128 or 256. Find the largest one. If it needs $w$ bits, store <b>all</b> gaps of the block with exactly $w$ bits, and write $w$ in front.<br><br>
No questions, no branches: the processor unpacks many gaps with one instruction.`],
 ['p', R`The weak point is easy to see. One large gap decides the width for its whole block. If 127 gaps are below 16 and one is 1,000, all 128 get 10 bits.`],
 ['viz', 's09_pack', 'Raise gap number 9 step by step. Watch the pale area: these are bits that carry nothing.'],
 ['rule', 'Patched FOR (PFOR)', R`Choose a smaller width that fits <b>most</b> gaps. The few that are too large are <b>exceptions</b>: their low bits stay in place, and their position and the missing high bits are stored after the block. Unpack everything quickly, then repair the few.`],
 ['ex', 'One large gap among 128', R`127 gaps need at most 4 bits, one gap is 1,000 (10 bits).`, [
   R`FOR: $128 \times 10 = 1{,}280$ bits, that is 160 bytes.`,
   R`PFOR with width 4: $128 \times 4 = 512$ bits, that is 64 bytes.`,
   R`The exception: 1 byte for its position, 1 byte for the 6 missing high bits. Together 66 bytes.`,
   R`Without patching, one gap out of 128 cost us 94 bytes, more than all the others together.`]],
 ['p', R`What do real systems choose? Lucene, the library inside Elasticsearch, OpenSearch and Solr, packed blocks of 128 for many years. As of 2026 (version 10.4 and later), its blocks have <b>256</b> documents. Frequencies are patched, because they have rare large values. Document gaps use one width without patches, since that is faster to unpack. The last postings of a list, fewer than one block, are written as varints. Short lists consist only of this tail.`],
 ['trap', R`Comparing codes only by size. A code that saves 10 percent of space and needs twice the time to unpack makes most systems slower, if the lists are in memory anyway. If the lists come from a slow disk or over a network, the answer can turn round. Always state where the bytes are when they are read.`],
 ['ck', { k: 'num', q: R`A block has 256 gaps. The largest gap is 700. How many bytes does the block need with one width for all (without the byte for the width)?`, a: 320, l: 'bytes', hint: R`How many bits does 700 need? $2^9 = 512$, $2^{10} = 1024$.`, sol: R`700 needs 10 bits. $256 \times 10 = 2{,}560$ bits, and $2{,}560 / 8 = 320$ bytes.`, miss: [[288, R`9 bits reach only up to 511.`], [2560, R`That is in bits.`]] }],
 ['ck', { k: 'choice', q: R`Why do blocks of equal width unpack faster than varints, even when they are a bit larger?`, o: [
   [R`Because the processor needs no decision for each number and can treat many at once`, true, R`The same shift and mask for the whole block: ideal for instructions that work on many values together.`],
   [R`Because a block holds fewer numbers than a list of varints does`, false, R`The number of postings is the same in both forms.`],
   [R`Because blocks with one fixed width make it unnecessary to add up the gaps afterwards`, false, R`The gaps must still be added up in both forms.`]],
   hint: R`What does the processor not know when it reads the next varint byte?`, sol: R`Unknown lengths mean branches. Known lengths mean straight work.` }]
]},

{ id: 'l4', lv: 3, title: 'Jump instead of walk', goal: 'Intersect a short list with a very long one in far fewer steps, using galloping and skip data.', b: [
 ['p', R`A query has a rare word with 1,000 documents and a common word with 10 million. Two fingers need about 10 million steps to check 1,000 candidates. Almost all of that is walking past numbers that nobody asked for.`],
 ['p', R`For each candidate we want to jump in the long list to the first number that is not smaller. How far should we jump? We do not know. So we try 1, then 2, then 4, then 8 places, until we have gone too far. The target lies inside the last jump, and there we search by halves.`],
 ['viz', 's09_gallop', 'Before each new number of the short list, guess: how many looks will it take? A near target is cheap, a far one a little dearer.'],
 ['rule', 'Galloping search', R`To move forward by a distance $g$, galloping needs about $2 \log_2 g$ looks. For $m$ numbers in a list of length $n$ (with $m \ll n$), the average distance is $n/m$, so the total is about
$$2\,m \log_2 \frac{n}{m} \quad\text{instead of}\quad m + n.$$`],
 ['ex', 'A thousand against ten million', R`$m = 1{,}000$, $n = 10{,}000{,}000$.`, [
   R`Average distance: $n / m = 10{,}000$, and $\log_2 10{,}000 \approx 13.3$.`,
   R`Looks: $2 \times 1{,}000 \times 13.3 = 26{,}600$.`,
   R`Two fingers: 10,001,000 steps. Galloping needs about 376 times fewer.`,
   R`For $m = n$ the formula gives almost nothing to win, and two fingers are simpler and faster. Engines switch by the ratio of the lengths.`]],
 ['p', R`But our lists are packed gaps now, and you cannot look at place 5,000 of a list of gaps. So the index stores <b>skip data</b>: for each block, its last document number and its length in bytes. To jump, read only these small entries, find the right block, and unpack <i>one</i> block. A second level has one entry for many blocks. In Lucene, that is one entry per 256 documents and one per $32 \times 256 = 8{,}192$.`],
 ['p', R`So the unit of work is the block, not the posting. Finding one document costs: some skip entries, one unpacked block, a short search inside. If the candidates are so dense that every block is needed anyway, skipping saves nothing.`],
 ['p', R`Run <code>python3 lab.py bytes</code>. At its end it intersects 200 numbers with 200,000: 199,076 steps side by side, 4,097 with galloping.`],
 ['trap', R`Measuring skips with random numbers only. In real collections, documents about one topic often stand together. Then the candidates fall into few blocks, and skipping works much better than the formula says. The reverse exists too: two words that never appear together, spread evenly, force you through every block for an empty result.`],
 ['ck', { k: 'num', q: R`A list has 10 million postings in blocks of 256. A query needs 300 of its documents, each in a different block. What percent of the blocks must be unpacked? (2 decimal places)`, a: 0.77, l: 'percent', hint: R`How many blocks are there?`, sol: R`$10{,}000{,}000 / 256 \approx 39{,}063$ blocks. $300 / 39{,}063 \approx 0.0077$, that is 0.77 percent.`, miss: [[0.01, R`That is the share as a fraction, rounded. The question asks for percent.`], [0, R`300 of 10 million postings are wanted, but whole blocks must be unpacked.`]] }],
 ['ck', { k: 'choice', q: R`Two lists have 5 million and 6 million documents. Which method fits an AND of these two?`, o: [
   [R`Galloping, because lists with millions of entries must never be walked through`, false, R`The average jump would be 1.2 places. The doubling and halving costs more than the step.`],
   [R`Walking through both, block by block, because the next match is always near`, true, R`When the lengths are similar, there is nothing to skip. Straight unpacking is fastest, or bitmaps, see Lesson 6.`],
   [R`Binary search from the start of the long list for each number of the short one`, false, R`That would be 5 million searches with 23 looks each.`]],
   hint: R`Compute $n/m$.`, sol: R`The ratio of the lengths decides, not the length.` }]
]},

{ id: 'l5', lv: 4, title: 'Two bits above the limit: Elias–Fano', goal: 'Encode a sorted list so that any element can be read directly, and compare its size with the smallest possible one.', b: [
 ['p', R`Can we have both: a list almost as small as possible, <i>and</i> direct access to the element number $i$, without markers and without adding up? There is an old and surprisingly simple answer. Peter Elias and Robert Fano described it in the 1970s, and since about 2013 it is used for search indexes.`],
 ['p', R`First, what is “as small as possible”? There are $\binom{u}{n}$ ways to choose $n$ documents out of $u$. To name one of them, any code needs at least $\log_2 \binom{u}{n}$ bits for some list. For sparse lists that is about $\log_2 (u/n) + 1.44$ bits per element. No cleverness beats this for lists without structure.`],
 ['rule', 'Elias–Fano', R`For $n$ sorted numbers below $u$, set $l = \lfloor \log_2 (u/n) \rfloor$.<br>
<b>Low part</b>: write the lowest $l$ bits of each number one after another. $n \cdot l$ bits.<br>
<b>High part</b>: the remaining high bits form a slowly growing sequence of group numbers. Write it as a bit string: for each group, one 1 per number, then one 0. At most $n$ ones and about $n$ to $2n$ zeros.<br><br>
Total: about $2 + \log_2 (u/n)$ bits per element.`],
 ['viz', 's09_ef', 'Choose a number and rebuild it from its two parts. Say the group before you read the explanation.'],
 ['ex', 'Read the fifth number', R`The list 3, 9, 10, 18, 25, 33, 40, 61, with $u = 64$ and $n = 8$. So $l = 3$.`, [
   R`Find the fifth 1 in the high part. It stands at place 7 (counted from 0). This operation is called <b>select</b>, and with a small helper table it takes constant time.`,
   R`Before it are 4 ones, so $7 - 4 = 3$ zeros, so three groups are closed: the group is 3.`,
   R`Low bits of the fifth number: 001. Value: $3 \times 8 + 1 = 25$ ✓.`,
   R`Size: $8 \times 3 + 16 = 40$ bits, 5 per number. The limit is $\log_2 \binom{64}{8} \approx 32$ bits, 4 per number.`]],
 ['p', R`Why 2 bits per element for the high part? There are $n$ ones. The group numbers go up to $u / 2^l$, which is between $n$ and $2n$. When $u/n$ is a power of two, that makes $n$ zeros, together $2n$ bits. In the other cases the real size is even a tiny bit below the simple formula, by less than 0.1 bit per element.`],
 ['p', R`To find the first number not smaller than $x$: go to the zero that closes group $\lfloor x / 2^l \rfloor - 1$, and look at the few numbers of the next group. So jumping is built in. In exchange, reading the <i>whole</i> list is slower than with packed blocks. Real lists also have structure: clusters. “Partitioned” Elias–Fano cuts the list into parts and chooses $u$ and $n$ for each part, and so uses that structure too.`],
 ['trap', R`Reading “close to the limit” as “the smallest”. The limit holds for lists <b>without structure</b>. If neighbouring documents are similar, gap codes in blocks can go below it, because they adapt to dense regions. In Lesson 11 you create that structure on purpose.`],
 ['ck', { k: 'num', q: R`A list has $n = 1{,}000{,}000$ numbers below $u = 64{,}000{,}000$. How many bits per element does Elias–Fano need by the formula $2 + \log_2(u/n)$?`, a: 8, l: 'bits', hint: R`$u / n = 64$.`, sol: R`$\log_2 64 = 6$, plus 2 gives 8 bits, one byte. Plain numbers need 32 bits.`, miss: [[6, R`These are only the low bits. The high part needs about 2 bits more per element.`]] }],
 ['ck', { k: 'num', q: R`In an Elias–Fano code with $l = 4$, the tenth number (nine come before it) has its 1 at place 21 of the high part (counted from 0). Its low bits are 0110. Which number is it?`, a: 198, l: 'number', hint: R`Group = place minus the number of ones before it.`, sol: R`Group $21 - 9 = 12$. Value $12 \times 16 + 6 = 198$.`, miss: [[182, R`Nine ones come before the tenth number, not ten: the group is 12.`], [102, R`With $l = 4$, a group has 16 numbers, not 8.`]] }]
]},

{ id: 'l6', lv: 3, title: 'Sets of documents: bitmaps and Roaring', goal: 'Choose between a list, a bitmap and runs for a filter, and explain the number 4,096.', b: [
 ['p', R`“Vegetarian” is true for 12 million of our 40 million recipes. A list of gaps would need about 6 MB, and every AND must unpack it. There is a simpler form: one bit for each recipe, 1 for vegetarian. That is $40{,}000{,}000 / 8 = 5$ MB, and combining two such <b>bitmaps</b> is the fastest thing a computer can do: one instruction handles 64 recipes, a wide one 512.`],
 ['p', R`But a bitmap has the same size for every filter. “Contains saffron” is true for 9,000 recipes and would also need 5 MB. With a thousand filters in memory, that is 5 GB of mostly zeros. We want a bitmap where the set is dense, and a list where it is thin, even inside one set.`],
 ['rule', 'Roaring bitmaps', R`Cut the document numbers into blocks of $65{,}536 = 2^{16}$. For each block that is not empty, choose the smallest container:<br>
• <b>array</b>: a sorted list of 2-byte numbers, up to 4,096 of them<br>
• <b>bitmap</b>: 65,536 bits = 8,192 bytes<br>
• <b>runs</b>: pairs of start and length<br><br>
AND, OR and NOT work block by block. Blocks that are missing on one side are skipped at once.`],
 ['viz', 's09_roaring', 'Find the crossing of list and bitmap. Then raise the length of the runs and see what beats both.'],
 ['ex', 'Why 4,096?', R`One block, $n$ documents in it.`, [
   R`The array needs $2n$ bytes. (Inside a block, 16 bits are enough for a number.)`,
   R`The bitmap always needs $65{,}536 / 8 = 8{,}192$ bytes.`,
   R`Equal at $2n = 8{,}192$, so $n = 4{,}096$. Below that the array is smaller, above it the bitmap.`,
   R`So no document ever costs more than 16 bits, plus a small header per block.`]],
 ['p', R`Our 40 million recipes have 611 blocks. For “saffron” with 9,000 recipes spread evenly, each block has about 15 numbers, 30 bytes: 18 KB in total instead of 5 MB. For “vegetarian” with 30 percent, all blocks are bitmaps, 5 MB.`],
 ['p', R`Roaring is used in Lucene for cached filters (in a variant), in Druid, Spark, ClickHouse and many other systems. It is made for <b>sets</b>. It does not hold frequencies or places, so it replaces filter lists, not the posting lists of a ranked query.`],
 ['trap', R`Caching every filter. A filter like <code>price &lt; 17.38</code> or “visible for account 88213” is used once and never again. It fills the memory and pushes out the useful ones. Good engines remember a filter only after they have seen it several times, and only for segments of a certain size.`],
 ['ck', { k: 'num', q: R`A block of 65,536 has 1,500 documents without any runs. How many bytes does its best container need (without header)?`, a: 3000, l: 'bytes', hint: R`Is 1,500 above or below 4,096?`, sol: R`Array: $1{,}500 \times 2 = 3{,}000$ bytes. The bitmap would need 8,192.`, miss: [[6000, R`Inside a block, a number needs only 2 bytes, not 4.`], [8192, R`That is the bitmap, which is larger here.`]] }],
 ['ck', { k: 'choice', q: R`A filter “created this year” matches 10 million recipes, and recipes are numbered in the order of creation. What will Roaring store?`, o: [
   [R`Bitmaps, because ten million recipes is far above 4,096 for each block`, false, R`Bitmaps would work, 8 KB per block. But there is a much smaller form here.`],
   [R`Runs, because the matching numbers form one long unbroken row`, true, R`Each full block is one run: a few bytes. The whole filter needs under 1 KB.`],
   [R`Arrays, because the numbers inside each block are sorted`, false, R`Every container is sorted. An array would need 128 KB for a full block.`]],
   hint: R`Which numbers did the recipes of this year get?`, sol: R`The order of the documents decides what compresses well. That is worth planning.` }]
]},

{ id: 'l7', lv: 3, title: 'The dictionary as a small machine', goal: 'Explain how three million terms are found with little memory, and read an address from a finite-state transducer.', b: [
 ['p', R`Before any list can be read, the engine must find the address of the list. A hash table would do it in one step. But it needs memory for all terms and for empty places, and it can only answer “exactly this word”. We also want “all terms that begin with <code>tom</code>”, and “all terms at most one typing error away from <code>bazil</code>”.`],
 ['p', R`<table class="t"><thead><tr><th>Form</th><th>Exact word</th><th>Beginning of a word</th><th>Memory</th></tr></thead><tbody>
<tr><td>Hash table</td><td>one step</td><td>no</td><td>high</td></tr>
<tr><td>Sorted array</td><td>about 22 looks for 3 million</td><td>yes, neighbours</td><td>all letters of all terms</td></tr>
<tr><td>Trie (a tree of letters)</td><td>one step per letter</td><td>yes, a subtree</td><td>beginnings shared, but many pointers</td></tr>
<tr><td>FST</td><td>one step per letter</td><td>yes</td><td>beginnings <i>and</i> endings shared</td></tr></tbody></table>`],
 ['rule', 'Finite-state transducer (FST)', R`A machine with states and arrows. Each arrow has a letter and perhaps a number. To look up a word, follow its letters and <b>add the numbers</b>. If a letter has no arrow, or the walk ends in a state that is not final, the word is not in the dictionary. The sum is the output, here the address of the posting list.<br><br>
It is built once from <b>sorted</b> words and never changed.`],
 ['viz', 's09_fst', 'Look up “soups”. Then find out how the machine rejects “sour”, and which arrows “salad” and “salt” share.'],
 ['ex', 'How can sharing work, if every word has its own address?', R`salad → 10, salt → 25, soup → 40, soups → 52.`, [
   R`All four begin with s. The smallest address is 10, so put +10 on the arrow s.`,
   R`“salt” needs 25, which is 15 more than what all have in common: +15 on its arrow t. “salad” needs nothing more.`,
   R`Words with “so” need at least 40: +30 on the arrow o. Then “soup” is complete with $10 + 30 = 40$.`,
   R`“soups” needs 12 more on its last s: $10 + 30 + 12 = 52$ ✓. Common parts move to the front, so the endings are free and can be shared.`]],
 ['p', R`For a large dictionary, not even this machine must hold all terms. Lucene cuts the sorted terms into blocks of about 25 to 48, stored on disk, and keeps only the <b>beginnings</b> of the blocks in the small structure. A lookup walks through it, reads one block and finds the term there. For many years this structure was an FST. Since version 10.3 it is a trie in a file. The idea has not changed: a tiny map in fast memory, and one read behind it.`],
 ['p', R`The machine can be combined with other machines. A pattern, or “all words within one error of bazil”, can also be written as a set of states and arrows. Walking through both machines at the same time visits only the terms that fit both. Unit 8 uses this for spelling.`],
 ['trap', R`Queries that begin with a star. <code>tom*</code> is a small part of the sorted terms. <code>*soup</code> must look at all three million, because the words are sorted by their beginning. If you need it, index the reversed word as a second field: then “*soup” becomes “puos*”.`],
 ['ck', { k: 'choice', q: R`In the machine of the figure, what is the address of “salt” after a new list moves every address up by 5 (salad 15, salt 30, soup 45, soups 57)? Which arrows must change?`, o: [
   [R`Only the first arrow s, from +10 to +15`, true, R`All words share it, so all sums grow by 5.`],
   [R`The last arrow of each of the four words`, false, R`That would also give the right sums, but two of these arrows are shared, and it needs more changes than necessary.`],
   [R`All arrows, because the machine cannot be changed after it was built`, false, R`In practice it is rebuilt, but the new machine differs only in one number.`]],
   hint: R`What do all four words have in common?`, sol: R`A common part belongs as far to the front as possible.` }],
 ['ck', { k: 'num', q: R`A sorted array has 3 million terms. How many looks does a binary search need at most? (whole number)`, a: 22, l: 'looks', hint: R`$2^{21} \approx 2.1$ million, $2^{22} \approx 4.2$ million.`, sol: R`$\log_2 3{,}000{,}000 \approx 21.5$, so at most 22. If each look jumps to another place in memory, that is about 22 waits of 100 ns, 2.2 µs. For one lookup that is fine. For a fuzzy search with thousands of lookups it is not.`, miss: [[21, R`21 halvings reach only about 2.1 million terms.`]] }]
]},

{ id: 'l8', lv: 2, title: 'Files that never change: segments', goal: 'Explain why an index is written as many small finished pieces that are merged later.', b: [
 ['p', R`All our lists are packed tightly. Now a new recipe arrives, with 120 different words. It must be added to 120 lists, each somewhere else in a 17 GB file. In a packed list there is no free place, so everything behind it would have to move. Changing a finished index in place is hopeless.`],
 ['p', R`You know the way out from Workbook 07. An LSM tree collects changes in memory, writes them as a finished sorted file, and merges files later. A search index does the same, only that each file is a <b>complete small index</b>.`],
 ['rule', 'Segments', R`<b>1.</b> New documents are analysed and collected in memory.<br>
<b>2.</b> From time to time the memory is written as a <b>segment</b>: its own dictionary, its own lists, its own document numbers from 0. It is never changed again.<br>
<b>3.</b> A query asks <b>every</b> segment and joins the results.<br>
<b>4.</b> In the background, several segments are <b>merged</b> into a larger one.`],
 ['viz', 's09_segments', 'Press Run. Which documents cannot be found yet? What happens to the dead ones? Then set the refresh to 1 second and count the segments.'],
 ['p', R`Never changing a file has the same rewards as before. Readers need no locks. The operating system can keep the file in memory without fear of being out of date. A crash cannot damage a finished segment. And packed codes are only possible because nothing is ever inserted.`],
 ['ex', 'What does a merge do with the numbers?', R`Segment A has documents 0 to 999, of which 100 are deleted. Segment B has 0 to 499, nothing deleted.`, [
   R`The merged segment has $900 + 500 = 1{,}400$ documents, numbered from 0 again.`,
   R`Documents of A get a new number: the old one minus the number of deleted documents before it.`,
   R`Documents of B: old number plus 900.`,
   R`The list of a word is the list of A, renumbered, followed by the list of B, renumbered. Both are sorted, so a merge is one long sequential pass.`]],
 ['p', R`How is an index built for 40 million documents at once? The same way: fill the memory, write a segment, repeat, merge. With 1 GB of memory per piece and 17 GB of result, there are some dozen pieces and one or two rounds of merging. The machine never needs memory for the whole index.`],
 ['trap', R`Using the internal document number outside. It is different in every segment, on every copy, and changes at every merge. A link such as <code>/doc/1234</code> made from it points to another recipe tomorrow. Store your own identifier as a field, and return that.`],
 ['ck', { k: 'num', q: R`Segment A has 5,000 documents, 800 of them deleted, 200 of these before document 3,000. The merge puts A first. Which new number does the living document 3,000 of A get?`, a: 2800, l: 'number', hint: R`How many documents before it disappear?`, sol: R`$3{,}000 - 200 = 2{,}800$.`, miss: [[2200, R`Only the deleted documents <i>before</i> it move it down, not all 800.`]] }],
 ['ck', { k: 'choice', q: R`An index has 60 segments instead of 6, with the same documents. What is the main effect on a query with three words?`, o: [
   [R`It looks up its words in 60 dictionaries and opens up to 180 lists`, true, R`The fixed costs per segment are paid ten times as often. The number of postings is the same.`],
   [R`It has to read ten times as many postings from the lists`, false, R`Each document is in one segment. The total of postings does not change.`],
   [R`Nothing, since all 60 segments can be searched in parallel for free`, false, R`Parallel work shortens the wait, but it uses the processors that other queries need.`]],
   hint: R`What does each segment have of its own?`, sol: R`Merges pay once so that all later queries pay less. It is the same trade as in an LSM tree.` }]
]},

{ id: 'l9', lv: 3, title: 'Deleted, changed, visible', goal: 'Follow a change until it can be found, and name the side effects of documents that are deleted but still there.', b: [
 ['p', R`Segments never change. So how do you delete a recipe, or correct a typing error in it? You cannot remove it from 120 packed lists. You make a note beside them.`],
 ['rule', 'Deletes and updates', R`<b>Delete</b>: each segment has a small bitmap of <b>living documents</b>. Set the bit to 0. The postings stay, and every query leaves out dead documents.<br>
<b>Update</b> = delete the old version + add the new one to the memory. Both become visible together.<br>
<b>Space</b> comes back only when a merge copies the living documents.`],
 ['p', R`When does a change become visible? Three moments are easily mixed up. They are independent of each other.`],
 ['p', R`<table class="t"><thead><tr><th>Moment</th><th>What happens</th><th>What is safe or visible</th></tr></thead><tbody>
<tr><td>Accepted</td><td>The change is in a log on disk and in the memory</td><td>A crash does not lose it. It cannot be found yet.</td></tr>
<tr><td><b>Refresh</b></td><td>The memory becomes a searchable segment, often only in the file cache of the system</td><td>It can be found. Its safety still comes from the log.</td></tr>
<tr><td><b>Commit</b> (flush)</td><td>Segments are forced to disk with fsync, the log can be cut</td><td>Restart is quick. Visibility does not change.</td></tr></tbody></table>`],
 ['p', R`This gap is called <b>near real time</b>. Elasticsearch refreshes every second by default, and as of 2026 only if the index was searched in the last 30 seconds. A program that must see its own change can ask to wait for the next refresh (<code>refresh=wait_for</code>). Forcing a refresh after every document works in a test and creates thousands of tiny segments in production.`],
 ['ex', 'What a price update really costs', R`A shop changes the price of 2 million products each night. Each product has 300 words of text.`, [
   R`An update is a delete and an add. So all 300 words are analysed and written again, for a change of 4 bytes.`,
   R`After the night, the index has up to 2 million dead documents. Then merges copy everything again.`,
   R`Better: keep fast-changing numbers in a separate column that can be replaced alone (Lesson 10), or in another store that is asked for the ten results.`,
   R`Question to ask first: must the price be <i>searchable</i>, or only <i>shown</i>?`]],
 ['p', R`Dead documents have a quiet side effect. The document frequency of a word is the length of its list, <b>dead documents included</b>. The ranking of Unit 3 uses this number. So a score can change when a merge runs, although no text changed. And two copies of the same index can give slightly different scores, because they merged at different times. People see results that swap places when they reload the page. A usual cure is to send the same visitor always to the same copy.`],
 ['trap', R`“We deleted the user’s data.” The document is no longer found. But its words are still in the segment files, until a merge happens to touch them, and in old snapshots even longer. If a law demands erasure within a fixed time, you must force it: merge segments with too many dead documents, and let old snapshots expire. Workbook 07 treats the same problem for LSM trees.`],
 ['ck', { k: 'choice', q: R`A recipe is saved and the program answers “ok”. A search one tenth of a second later does not find it. The machine did not crash. What is the most likely reason?`, o: [
   [R`The change is safe in the log, and the next refresh has not happened`, true, R`Accepted and visible are different moments. In up to a second it appears.`],
   [R`The change was not written with fsync and has been lost again`, false, R`Without a crash, nothing is lost. fsync concerns safety, not visibility.`],
   [R`The segment that contains the change has not been merged into a larger one yet`, false, R`Merging is not needed for finding. Small segments are searched like large ones.`]],
   hint: R`Which of the three moments makes a document searchable?`, sol: R`Refresh makes visible. Commit makes a restart quick. Merge makes queries cheap.` }],
 ['ck', { k: 'num', q: R`An index has 9 million living and 3 million dead documents. A word is in 600,000 living and 300,000 dead ones. Which document frequency does the engine use for the score before a merge? Answer in thousands.`, a: 900, l: 'thousand', hint: R`How long is the posting list?`, sol: R`The list still has $600{,}000 + 300{,}000 = 900{,}000$ entries. After the merge it is 600,000, and the scores shift.`, miss: [[600, R`That is the number after the merge.`]] }]
]},

{ id: 'l10', lv: 3, title: 'Sorting and counting need the other direction', goal: 'Say when an engine needs columns beside the inverted index, and count facets correctly.', b: [
 ['p', R`A visitor searches “with” (a bad word, but suppose it) and gets 30 million recipes. She wants the <b>quickest first</b>, and a menu at the side: soups 4,120, salads 2,077, and so on. Such counts beside a search are called <b>facets</b>.`],
 ['p', R`Now the inverted index is the wrong way round again. It answers “which documents have the value 10 minutes?”. For sorting we need “how many minutes has document 88?”, for millions of documents in a row.`],
 ['rule', 'Columns (doc values)', R`For each field that is used for <b>sorting, counting or scoring</b>, store a plain column: the value of document 0, of document 1, and so on, in one compact row.<br><br>
Words → documents: the inverted index, for <b>finding</b>.<br>
Document → value: the column, for everything that happens <b>after</b> finding.`],
 ['p', R`Columns of text values store each different text once and give it a number: soup 0, salad 1, pasta 2. The column then holds only small numbers. For 40 million recipes and 200 kinds that is 1 byte each, 40 MB. Counting means: for each match, read one byte and raise one counter. Workbook 10 builds whole databases on this idea.`],
 ['viz', 's09_facets', 'Search “with”, choose the kind “soup”, and switch the way of counting. Which menu helps the person more?'],
 ['ex', 'Counts that do not lie', R`The visitor has chosen the kind “soup” and at most 30 minutes.`, [
   R`Results: apply all filters: word, kind, minutes.`,
   R`Counts of the menu “kind”: apply word and minutes, but <b>not</b> the kind. Otherwise all other kinds show 0.`,
   R`Counts of the menu “time”: apply word and kind, but not the time.`,
   R`So $f$ menus with a choice need up to $f + 1$ different sets. The engine computes the sets once as bitmaps and combines them.`]],
 ['p', R`Counting all matches has a cost that the best-ten search avoids: it must touch <b>every</b> match. A query that can stop early for the ten best results (Unit 4) cannot stop early for exact counts. That is why many sites show “more than 10,000 results”. Nobody needs the exact number, and leaving it out can make a query many times faster.`],
 ['trap', R`Facets over many shards. Each shard sends its ten most frequent values, and the coordinator adds them. A value that is number 11 on every shard is never sent, although its total may be the highest. The counts of the others can be too low as well. Ask each shard for more than you show, and treat the numbers as estimates, or keep all documents of one value on one shard.`],
 ['ck', { k: 'choice', q: R`Which field needs a column and no inverted index?`, o: [
   [R`The number of ratings, used only as a small bonus in the score`, true, R`Nobody searches for it. It is read for documents that were already found.`],
   [R`The list of ingredients, used by the filter “without nuts”`, false, R`The filter asks “which documents contain nuts?”: that is an inverted list.`],
   [R`The title, used for search and shown in the list of results`, false, R`Search needs the inverted index, and for display the stored text is fetched for ten results.`]],
   hint: R`For which field do you start from the document?`, sol: R`Finding goes from value to document. Scoring, sorting and counting go from document to value.` }],
 ['ck', { k: 'num', q: R`A column holds the kind of 40 million recipes with 2 bytes each. Memory delivers 10 GB per second. How many milliseconds does it take to read the whole column once?`, a: 8, l: 'ms', hint: R`How many MB is the column?`, sol: R`$40 \times 2 = 80$ MB, and $80 / 10{,}000 = 0.008$ s, that is 8 ms. If this happens for every query, 125 such queries per second fill one memory channel of this speed.`, miss: [[80, R`That is the size in MB. Divide by the speed.`]] }]
]},

{ id: 'l11', lv: 4, title: 'Give similar documents neighbouring numbers', goal: 'Explain why the numbering of documents changes size and speed, and how a good order is found.', b: [
 ['p', R`So far, document numbers were given in the order of arrival. Nobody forces us to do that. The number is internal, and at each merge the engine may choose new ones. Does the choice matter? The content is the same. The number of postings is the same. Yet the index can become much smaller and faster.`],
 ['viz', 's09_reorder', 'Compare the gaps of “salt” and “sugar” before and after. Not a single document was changed.'],
 ['p', R`If documents with similar words stand together, each list consists of dense clusters and wide holes. Inside a cluster the gaps are 1 or 2. The holes are few. We want an order in which the gaps are small <b>on average, over all lists</b>, measured in bits.`],
 ['rule', 'The goal of a good order', R`Choose the numbering that makes this sum small:
$$\sum_{\text{terms } t} \; \sum_{\text{gaps } g \text{ of } t} \log_2 (g).$$
Finding the best order is as hard as the hardest known graph problems (NP-hard), so we use good heuristics:<br>
• <b>sort by address</b> (URL or category): pages of one site are similar. Cheap, and often half of the gain.<br>
• <b>recursive bisection</b>: split the documents into two halves, swap pairs between the halves as long as the sum falls, then do the same inside each half.`],
 ['ex', 'What one topic gains', R`A word is in 1 percent of 1 million documents, and all of them are in one topic that has 20,000 documents.`, [
   R`The list has 10,000 postings. In random order the average gap is $1{,}000{,}000 / 10{,}000 = 100$, about 7 bits.`,
   R`With the topic together, the postings lie in 20,000 neighbours: average gap 2, about 1 bit.`,
   R`Gain: about 6 bits for each of the 10,000 postings, 7.5 KB for one word.`,
   R`Speed gains too: 40 blocks of 256 cover the whole list, and they cover only 2 percent of the document numbers. An AND with another topic skips all of them in one step.`]],
 ['p', R`The second gain is often more important than the first. Skip data and the upper limits per block (Unit 4) work best when interesting documents stand together. Recursive bisection for indexes was published in 2016 by researchers at Facebook, and Lucene contains an implementation of it. It costs processor time at merge, and is worth it for data that is read far more often than it changes.`],
 ['p', R`Another order serves another purpose: <b>sort by a value</b> that queries sort by, such as popularity or date. Then the first ten matches in the list <i>are</i> the ten most popular ones, and the engine can stop at once. You can only have one order per index. Popularity, topic, or arrival: choose from the queries.`],
 ['trap', R`Reordering an index with a time filter. In a log index, documents arrive by time, and nearly all queries ask for “the last hour”. The natural order is already perfect: one run of numbers. Reordering by similar text would tear these runs apart and make the common query slow.`],
 ['ck', { k: 'num', q: R`A list has 1,000 postings. In the old order all gaps are 64, in the new order all gaps are 2. Counting $\log_2$ of each gap, how many bits are saved in total?`, a: 5000, l: 'bits', hint: R`$\log_2 64$ and $\log_2 2$.`, sol: R`$6 - 1 = 5$ bits per posting, times 1,000 postings is 5,000 bits.`, miss: [[62000, R`Subtract the logarithms, not the gaps.`]] }],
 ['ck', { k: 'choice', q: R`Why does the choice of document numbers not break the search results?`, o: [
   [R`Because results are always sorted by document number at the end`, false, R`They are sorted by score. Only ties are decided by the number.`],
   [R`Because all lists and columns are renumbered in the same way`, true, R`Every list, column and stored text uses the new number. The sets of documents stay the same.`],
   [R`Because the numbers are only used inside the dictionary`, false, R`The dictionary knows terms and addresses. The numbers are in the lists.`]],
   hint: R`What would go wrong if only one list used the new numbers?`, sol: R`One permutation for everything. Only the order of exact ties can change, and that should be decided by your own identifier anyway.` }]
]}
],
practice: [
 [1, R`A library indexes 2 million book descriptions of 100 words, 70 percent of them different within a description. Estimate the number of postings and places, and the size with 4 bytes per document number, 1 byte per frequency and 2 bytes per place.`, R`Postings count different words per document.`, R`Postings: $2{,}000{,}000 \times 70 = 140$ million. Places: $2{,}000{,}000 \times 100 = 200$ million.<br>Size: $140 \times 5 = 700$ MB plus $200 \times 2 = 400$ MB, together 1.1 GB. That fits into the memory of any server, even uncompressed. A strong answer stops here: no compression project is needed for this library.`],
 [2, R`Write the list 7, 21, 22, 150, 5000 as gaps and count the varint bytes. Then read the third document back.`, R`The first gap is the first number itself.`, R`Gaps: 7, 14, 1, 128, 4850. Bytes: 1, 1, 1, 2, 2 = 7 instead of 20. The trap is 128: it needs 2 bytes, since one byte reaches only 127. Third document: $7 + 14 + 1 = 22$ ✓.`],
 [2, R`Explain to a new colleague why there are two different files for document numbers and for places, although every place belongs to a posting.`, R`Which queries need which part?`, R`Most queries need only numbers and frequencies. If the places lay between them, each block would be several times larger, and the queries would load bytes that they do not use: worse for the disk, worse for the processor cache. Only phrase queries read places, and only for documents that passed the AND. The skip entries hold pointers into the file of places, so that the reader can jump to the right position. The general rule: store together what is read together.`],
 [2, R`Your index shows 12 GB on disk. After you delete half of the documents, it shows 12.1 GB. Explain, and say what you would do.`, R`What does a delete write?`, R`Deletes only mark documents in a small bitmap per segment, which is even a bit of extra space. The postings stay until a merge copies the living documents. Normal merges will do that over time, sooner for segments with many dead documents. If you will delete half only once, a forced merge of the affected segments gives the space back, but it needs up to the size of the result as free space during the merge, and it produces a very large segment that normal merging may not touch again. A weak answer runs a forced merge every night on an index that is still being written.`],
 [3, R`Block of 128 gaps: 120 of them need 5 bits, 8 need 12 bits. Compare FOR with PFOR (8 bits for the position of an exception, plus its missing high bits). Then find the number of exceptions at which patching stops being useful.`, R`Compute bits for both. Then set them equal.`, R`FOR: $128 \times 12 = 1{,}536$ bits = 192 bytes. PFOR: $128 \times 5 = 640$ bits plus 8 exceptions with $8 + 7 = 15$ bits: 120 bits, together 760 bits = 95 bytes.<br>Limit: $640 + 15e = 1{,}536$, so $e = 896 / 15 \approx 59.7$. Up to 59 exceptions the patched form is smaller. But each exception needs a separate repair after unpacking, so real codes allow far fewer, about 5 to 10 percent.`],
 [3, R`A team stores for each user a filter “recipes I have cooked”, as a cached bitmap over 40 million recipes, for 3 million users. Average: 60 recipes per user. Compute the memory, and propose something better.`, R`How large is one bitmap? How large is one short list?`, R`One bitmap: 5 MB. Times 3 million users: 15 TB, absurd. As a Roaring set: 60 numbers in about 60 different blocks, each with 2 bytes plus a header of about 8 bytes: some 600 bytes per user, 1.8 GB for all. Better still: do not cache at all. The list of 60 numbers belongs to the user record, is sent with the query and is applied as a short list by jumping. And if recipes store “cooked by user X” as a posting list, one gets 3 million short lists, which the normal index handles well, but each cooking then changes a recipe document. The user record is the better place, since it changes with the user.`],
 [3, R`After a deployment, scores of the same query differ between two copies of the same index, and users see two results change places when they reload. All documents are equal on both copies. Explain and repair.`, R`Which numbers in a score come from the whole index?`, R`Document frequencies and average length count dead documents until they are merged away. The copies merge at different times, so their statistics differ slightly. Two documents with nearly equal scores then change their order. Repairs, from cheap to dear: send a session always to the same copy (a routing key); break ties by a stable field, which helps only for exactly equal scores; take statistics from all copies first (an extra round, Unit 4); copy finished segments instead of indexing on each copy, so that all copies have the same files. The last one also saves processor time. A weak answer says “caching”.`],
 [3, R`An online shop wants exact numbers of matches on every search page. The average query matches 400,000 products, and the engine would otherwise look at 5,000 documents to find the best ten. Argue with numbers and offer a compromise.`, R`What must be touched for an exact count?`, R`An exact count must touch all 400,000 matches, 80 times more than the ten best need. Even at 100 million postings per second and core that is 4 ms of one core for each query, plus the facets. At 2,000 queries per second: 8 cores only for a number that nobody checks. Compromise: count exactly up to 10,000 and show “more than 10,000”; count exactly on the page for one category, where the numbers are smaller; cache the counts of the 1,000 most frequent queries for some minutes. If the count is a plain filter without a query, it comes from a bitmap and is cheap: then show it.`],
 [4, R`Show that for a list without structure, no code can use on average fewer than about $\log_2 (u/n) + 1.44$ bits per posting (for $n \ll u$). Then compute the overhead of Elias–Fano.`, R`Count the possible lists. Use $n! \approx (n/e)^n$.`, R`There are $\binom{u}{n}$ possible lists. A code that can name all of them needs at least $\log_2 \binom{u}{n}$ bits for the average list (up to a constant), because there are only $2^b$ words of $b$ bits.<br>For $n \ll u$: $\binom{u}{n} \approx u^n / n! \approx (u e / n)^n$. So $\log_2 \binom{u}{n} \approx n \left( \log_2 (u/n) + \log_2 e \right)$, and $\log_2 e \approx 1.44$.<br>Elias–Fano: $2 + \log_2 (u/n)$ if $u/n$ is a power of two. Overhead: $2 - 1.44 = 0.56$ bits per posting. For $u/n = 1{,}024$: 12 bits against 11.44, about 5 percent.<br>A strong answer names the assumption: all lists equally likely. Real lists are clustered, and a code that uses this can be below the “limit”.`],
 [4, R`You run a search index for a system with 50,000 changes per second and demand visibility within 1 second. Each refresh writes a segment on each of 20 shards. Describe what limits you, and three design changes, with numbers.`, R`Count segments per minute and the merge work.`, R`Per shard: 2,500 changes per second. With one refresh per second: 60 small segments per minute and shard, each with 2,500 documents. A merge rule that joins 10 at a time writes each document again about $\log_{10}$(final size / 2,500) times: to reach 25 million documents per segment, 4 more times. So the write work is about 5 times the raw rate, and queries must open the small ones too.<br>Limits: processor time for merging, competition with queries for memory and disk, and columns or bitmaps that must be rebuilt for each new segment.<br>Changes: (1) Send only changes of <i>searchable</i> fields; counters and prices go to a separate column store. In many systems this removes 80 percent of the changes. (2) Separate the roles: writers build segments, readers fetch finished ones from object storage; readers no longer pay for merging, visibility becomes a few seconds. (3) A small extra index in memory with only the last minutes, searched together with the large one, which refreshes slowly. (4) Ask which documents really need 1 second. Usually only the author must see the change at once: show the author her own recent documents from the database, and relax the rest to 30 seconds, which means 30 times fewer segments.`]
] });
}
