{
COURSE.push({ id: 'c4', num: '4', title: 'The best ten out of a billion', blurb: 'The formula is ready, but it would have to run for millions of recipes. How an engine leaves out almost all of them and still finds exactly the best ten, first on one machine and then on a hundred.', lessons: [

{ id: 'l1', lv: 1, title: 'Keep ten, forget the rest', goal: 'Find the k best of a long stream of scores without sorting it.', b: [
 ['p', R`The query “tomato soup” matches 90,000 recipes. The simplest program computes 90,000 scores, sorts them, and shows the first ten. Sorting means ordering 89,990 recipes that nobody will ever see. What do we really need to remember while the scores come in?`],
 ['p', R`Only the ten best <b>so far</b>. A new score has to beat the smallest of these ten. If it does, the smallest one leaves. If not, we forget the new one at once.`],
 ['rule', 'Top k with a small heap', R`Keep a <b>min-heap</b> with $k$ entries: a structure that always knows its smallest entry. Its smallest score is the <b>limit</b> $\theta$.<br><br>
New score $\le \theta$: one comparison, done.<br>
New score $> \theta$: replace the smallest entry, about $\log_2 k$ steps. The limit rises.<br><br>
Memory: $k$ entries, no matter how many scores arrive.`],
 ['viz', 's09_heap', 'Move the slider slowly. How often does the kept set still change in the second half of the stream?'],
 ['ex', 'How often does the heap change?', R`$n = 90{,}000$ scores in random order, $k = 10$.`, [
   R`Score number $i$ enters if it is among the best 10 of the first $i$. In random order the chance is $10 / i$.`,
   R`Add up over all $i > 10$: $10 \times \ln (90{,}000 / 10) = 10 \times 9.1 = 91$.`,
   R`With the first 10, that makes about 101 changes. All other 89,900 scores cost one comparison each.`,
   R`So the heap is nearly free. The expensive part is <b>computing</b> the 90,000 scores.`]],
 ['p', R`This last sentence is the program for the whole unit. The limit $\theta$ rises quickly at the beginning, and then hardly moves. If we could know <i>before</i> computing a score that it cannot reach $\theta$, we could skip the work. Lessons 4 to 6 do exactly that.`],
 ['an', R`A talent show has ten chairs. Each new singer only has to beat the weakest person on a chair. After a hundred singers, the chairs rarely change. And if you know that a singer has lost his voice, you do not have to listen to him at all.`],
 ['trap', R`Sorting “because the list is small anyway”. It is small in the test. In production one common word gives 30 million matches, and one query sorts for seconds and takes 240 MB of memory for it.`],
 ['ck', { k: 'num', q: R`1,000,000 scores arrive in random order, and you keep the best 100. About how many times does the kept set change in total, by $k + k \ln (n / k)$? (round to a whole number)`, a: 1021, l: 'changes', hint: R`$\ln 10{,}000 = 9.2103$`, sol: R`$100 + 100 \times 9.2103 = 1{,}021$. Only one score in a thousand.`, miss: [[921, R`The first 100 scores also go in.`]] }],
 ['ck', { k: 'choice', q: R`In which order of the scores is the heap busiest?`, o: [
   [R`When they arrive from the largest to the smallest`, false, R`Then the first ten are the final ten, and nothing changes any more.`],
   [R`When they arrive from the smallest to the largest`, true, R`Every new score beats all before it, so every one goes in.`],
   [R`When they arrive in a random order`, false, R`Then the changes become rarer and rarer, about 100 in total.`]],
   hint: R`When does a new score beat the smallest kept one?`, sol: R`So it helps to see good documents <b>early</b>. Remember this for Lesson 3.` }]
]},

{ id: 'l2', lv: 2, title: 'Word by word, or recipe by recipe', goal: 'Compare the two ways to walk through posting lists, and say what each must remember.', b: [
 ['p', R`A total score has one part for each query word, and the parts lie in different lists. There are two ways to bring them together. You can finish one <b>list</b> after the other. Or you can finish one <b>document</b> after the other, with a finger in each list.`],
 ['viz', 's09_daat', 'Step through both programs. In which line does each of them know its first complete score?'],
 ['rule', 'Two ways to walk', R`<b>Term at a time (TAAT)</b>: read a whole list, add its points to a table with one entry per document. At the end, choose the best $k$.<br>
<b>Document at a time (DAAT)</b>: move all fingers together, always to the smallest document number. Finish each document at once and give it to the heap.<br><br>
Both compute the same scores.`],
 ['p', R`<table class="t"><thead><tr><th></th><th>Word by word</th><th>Document by document</th></tr></thead><tbody>
<tr><td>Memory</td><td>one number per matching document</td><td>only the heap</td></tr>
<tr><td>Reading</td><td>one long straight run, very fast</td><td>jumps between lists</td></tr>
<tr><td>First final score</td><td>at the very end</td><td>immediately</td></tr>
<tr><td>Can use the limit $\theta$ to skip</td><td>hardly</td><td>yes, this is its great strength</td></tr></tbody></table>`],
 ['ex', 'The table in numbers', R`“rice with tomato” on 40 million recipes. “with” is in 33 million.`, [
   R`Word by word: the table needs an entry for nearly every recipe. As one array: $40{,}000{,}000 \times 4$ bytes = 160 MB, for each query that is running.`,
   R`With 50 queries at the same time that is 8 GB, only for unfinished sums.`,
   R`Document by document: 3 fingers and a heap of 10. A few hundred bytes.`,
   R`A mixture is common: cut the documents into ranges of, say, 4,096 numbers. Inside a range, work word by word with a tiny table that fits into the processor’s cache. Then go on to the next range.`]],
 ['p', R`Most engines today work document by document, or with such ranges. Word by word survives where all documents need a score anyway, for example when long queries come from a program, or when the work is done on a graphics card.`],
 ['trap', R`Calling one of them “faster”. With two words and skipping, documents win by far. With 40 words from a query expansion, moving 40 fingers for each document is slow, and the straight run wins. The length of the query decides.`],
 ['ck', { k: 'num', q: R`An index has 200 million documents. Word by word, each query keeps an array with 4 bytes per document. 30 queries run at the same time. How many GB do these arrays need? (1 GB = 1 billion bytes)`, a: 24, l: 'GB', hint: R`First one query.`, sol: R`$200 \times 4 = 800$ MB per query, times 30 is 24 GB.`, miss: [[0.8, R`That is one query. 30 run at the same time.`]] }],
 ['ck', { k: 'choice', q: R`Why is it easy to stop early, or to skip, when the engine works document by document?`, o: [
   [R`Because the lists are sorted by score, so the best documents come first`, false, R`They are sorted by document number here.`],
   [R`Because each document gets its final score at once, so a limit is known early`, true, R`After the first $k$ documents there is a $\theta$, and it can be used against all later ones.`],
   [R`Because fewer lists must be opened than in the other way`, false, R`Both open the same lists.`]],
   hint: R`What do you need to know to refuse a document?`, sol: R`Refusing needs a limit, and a limit needs finished scores.` }]
]},

{ id: 'l3', lv: 2, title: 'Short lists of champions', goal: 'Use prepared short lists and a good document order, and find a query in which they lose the best result.', b: [
 ['p', R`The word “chicken” is in 6 million recipes. Its score formula gives high points to perhaps a few thousand of them. Why walk through 6 million each time? We could prepare a <b>champion list</b> for each word in advance: the few hundred documents in which this word earns the most points.`],
 ['p', R`At query time, collect the champions of all query words. Only these are candidates. Compute their complete scores, and choose ten. A query with three words then looks at some thousand documents instead of millions. But is the result still right?`],
 ['viz', 's09_champ', 'Start with “soup basil” and one entry per word. Which recipe is missing, and why? Then find the smallest number of entries that repairs it.'],
 ['ex', 'Second everywhere, best in total', R`“soup basil”, one champion per word. The points are the BM25 weights of Unit 3.`, [
   R`soup: R3 has 1.03, R1 has 0.88. Champion: R3.`,
   R`basil: R4 has 1.03, R1 has 0.88. Champion: R4.`,
   R`Candidates: R3 and R4, each with 1.03 points in total.`,
   R`But R1 contains both words: $0.885 + 0.885 = 1.77$. It is by far the best, and it is not even a candidate.`]],
 ['rule', 'Safe and unsafe shortcuts', R`A shortcut is <b>safe</b> if it always gives the same best $k$ as the full calculation. It is <b>unsafe</b> if it may lose some.<br><br>
Champion lists are unsafe. They fail when a document is good in all words but the best in none. The more words a query has, the more often this happens.`],
 ['p', R`A related idea uses quality. Suppose each document has a fixed quality value (Unit 3, Lesson 9), and documents are <b>numbered by quality</b>, best first. Then all lists begin with good documents. The heap fills with high scores early, and we can stop when even the best possible text score plus the quality of the next document cannot beat $\theta$. With this stop rule the shortcut is safe. If you simply stop after a fixed time, it is unsafe, but the lost documents are at least the ones of low quality.`],
 ['p', R`Shortcuts that lose something are not forbidden. The question is how much. Measure: for a sample of queries, compute the true best ten, and count how many of them the shortcut finds. This number is called <b>recall</b>, and you will meet it again for vectors in Unit 7.`],
 ['trap', R`Combining champion lists with filters. The 500 best “chicken” recipes are prepared, and the visitor sets the filter “vegan”. Perhaps none of the 500 passes. The page says “no results”, although thousands of vegan recipes exist. A shortcut that was tested without filters is a new shortcut with filters.`],
 ['ck', { k: 'num', q: R`Look at “soup basil” again. What total BM25 score does the best recipe have that the short lists (one entry per word) lose? Its parts are 0.885 and 0.885. (2 decimal places)`, a: 1.77, l: 'points', hint: R`Both words stand in R1 once.`, sol: R`$0.885 + 0.885 = 1.77$, against 1.03 for each of the two champions.`, miss: [[1.03, R`That is the score of the champions, which are shown instead.`]] }],
 ['ck', { k: 'choice', q: R`For which kind of query are champion lists most dangerous?`, o: [
   [R`For one rare word that is in only 200 documents`, false, R`Then the champion list holds the whole posting list. Nothing is lost.`],
   [R`For four common words that together describe one thing`, true, R`Good documents have all four with middling points each. They may be in none of the short lists.`],
   [R`For one common word that is in several millions of documents`, false, R`For one word, the champion list contains exactly the best documents. Nothing is lost.`]],
   hint: R`When is “best in one word” different from “best in total”?`, sol: R`With one word the short list is exact. The danger is in the combination.` }]
]},

{ id: 'l4', lv: 3, title: 'Know what cannot win', goal: 'Use an upper limit for each word to decide which lists must be walked at all.', b: [
 ['p', R`Someone searches “saffron rice with”. The lists have 9,000, 2 million and 33 million recipes. Must we look at 35 million recipes? Think about what “with” can achieve. Its idf is 0.19, and the BM25 curve has a ceiling of 2.2. So this word can never give more than <b>0.42 points</b>, in any recipe of the world.`],
 ['p', R`Now suppose the tenth best recipe so far has 12 points. A recipe that contains only “with” has no chance. A recipe with “with” and “rice” can reach at most $0.4 + 6.6 = 7.0$. No chance either. So <b>each</b> recipe that can still enter the best ten must contain “saffron”.`],
 ['rule', 'MaxScore', R`For each word, store the largest number of points it gives anywhere: its <b>upper limit</b> $U_t$.<br><br>
<b>1.</b> Sort the words by $U_t$, smallest first. Add up from the small end as long as the sum is $\le \theta$. These words are <b>non-essential</b>.<br>
<b>2.</b> Walk only through the lists of the other, <b>essential</b> words.<br>
<b>3.</b> For each document found there, jump into the other lists and look it up. Stop as soon as it cannot reach $\theta$ any more.<br><br>
$\theta$ only rises, so more and more words become non-essential. The result is <b>exact</b>.`],
 ['viz', 's09_maxscore', 'Raise the limit slowly. At which values does the first, and at which the second list drop out?'],
 ['ex', 'What it saves', R`Upper limits: with 0.4, rice 6.6, saffron 18.5.`, [
   R`$\theta = 0$: all three lists must be walked. Up to 35 million recipes.`,
   R`$\theta \ge 0.4$: “with” drops out. This happens after the first few recipes. Now 2 million.`,
   R`$\theta \ge 7.0$: “rice” drops out too. Now only the 9,000 saffron recipes, and for each a jump into two lists.`,
   R`From 35 million to 9,000, and not one of the ten best is lost.`]],
 ['p', R`This is the elegant solution for stop words that Unit 1 promised. Nobody has to delete “with”. It is there when a phrase needs it, it still gives its few points, and it costs almost nothing.`],
 ['p', R`The method lives from a <b>high limit, early</b>. So engines help it: they look at promising documents first, or start with a good guess of $\theta$ from the champion lists of Lesson 3. If the guess comes from real scores of $k$ documents, everything stays exact.`],
 ['trap', R`Upper limits that are no longer true. If you change $b$, or add a bonus for freshness, the points of a document can be larger than the stored $U_t$. Then the engine skips documents that should have won, without any error message. Every bonus must be part of the limit, or the skipping must be switched off.`],
 ['ck', { k: 'choice', q: R`Upper limits: the 0.3, best 2.1, pasta 5.0, truffle 14.0. The tenth best score so far is 7.5. Which lists must still be walked?`, o: [
   [R`Only truffle`, true, R`$0.3 + 2.1 + 5.0 = 7.4 \le 7.5$. The three small words together cannot pass the limit.`],
   [R`truffle and pasta`, false, R`Without truffle, a recipe can reach at most 7.4, also with pasta.`],
   [R`All four, because each word can still add points`, false, R`They do add points, but only to recipes that were found in the essential list.`]],
   hint: R`Add from the small end.`, sol: R`A recipe without truffle cannot get above 7.4.` }],
 ['ck', { k: 'num', q: R`A word has idf 3, and the engine uses BM25 with $k_1 = 1.2$ (factor $k_1 + 1$ included). What is a safe upper limit for its points, without looking at the documents?`, a: 6.6, l: 'points', hint: R`What is the ceiling of the curve?`, sol: R`$3 \times 2.2 = 6.6$. The largest value that really occurs is a bit smaller, and better: it skips more. That is why engines store it.`, miss: [[3, R`That is the value for one mention in a text of average length. The curve goes up to 2.2 times this.`]] }]
]},

{ id: 'l5', lv: 3, title: 'WAND: jump to the first possible winner', goal: 'Carry out one step of WAND by hand: find the pivot and move the fingers.', b: [
 ['p', R`MaxScore divides the words into two groups. There is a finer method that decides anew at every position. Look at the fingers. Each stands on the next document of its list. Between the leftmost finger and the others there are documents that contain <b>only</b> the leftmost word. If this word alone cannot pass the limit, all these documents are hopeless, and we can jump over them.`],
 ['rule', 'WAND (weak AND)', R`Repeat:<br>
<b>1.</b> Sort the fingers by the document they stand on.<br>
<b>2.</b> Add up the upper limits from the left until the sum is <b>larger than</b> $\theta$. The document under this finger is the <b>pivot</b>.<br>
<b>3.</b> No document before the pivot can win. If the leftmost finger already stands on the pivot, compute its score. Else move the left fingers forward to the pivot or beyond.<br><br>
If the sum of all lists that are left is not above $\theta$, stop.`],
 ['ex', 'One step by hand', R`Limits: A 3, B 2, C 1.5. $\theta = 4$. The fingers stand on: A 50, B 12, C 30.`, [
   R`Sorted: B 12, C 30, A 50.`,
   R`Add from the left: 2; then $2 + 1.5 = 3.5$; then $3.5 + 3 = 6.5 > 4$. The pivot is 50.`,
   R`Why is nothing lost? Documents before 50 are not in A any more, because the finger of A stands on 50 already. B and C together give at most 3.5.`,
   R`So move B and C to the first number $\ge 50$. All documents between 12 and 49 are skipped, unseen.`]],
 ['viz', 's09_wand', 'Press “One step” and predict the pivot before each jump. How many of the 29 recipes are never worked out?'],
 ['p', R`The name means “weak AND”. With $\theta = 0$, the method behaves like an OR: every document could win. With a high limit it behaves like an AND: only documents with all words can win. The query moves by itself from one to the other while it runs.`],
 ['p', R`WAND computes fewer scores than MaxScore, but it thinks more: sorting the fingers and adding limits at each step. Which one is faster depends on the query. Lucene used WAND from version 8 in 2019, and in 2022 it changed to a form of MaxScore for ordinary OR queries. The simpler loop fits modern processors better, above all with many words or a large $k$.`],
 ['trap', R`Expecting help for the first page only, and then asking for 1,000 results. The limit is then the score of the 1,000th best document, which is low. Try <code>lab.py topk</code>: with three words of middling frequency, WAND works out 789 documents for $k = 10$, and 5,631 of 8,854 for $k = 1{,}000$.`],
 ['ck', { k: 'num', q: R`Limits: A 5, B 1, C 2. $\theta = 2.5$. The fingers stand on A 70, B 20, C 45. What is the pivot?`, a: 45, l: 'document', hint: R`Sort by position, then add the limits until the sum is above 2.5.`, sol: R`B 20: sum 1. C 45: sum 3, which is larger than 2.5. The pivot is 45.`, miss: [[70, R`The sum passes the limit earlier, at C.`], [20, R`B alone can give only 1 point.`]] }],
 ['ck', { k: 'choice', q: R`In the same situation, what happens next?`, o: [
   [R`The score of document 45 is computed`, false, R`Not yet: B stands on 20. First it must show whether it contains 45.`],
   [R`The finger of B moves to the first number that is at least 45`, true, R`B may jump over everything in between, with the skip data of Unit 2.`],
   [R`The finger of A moves back to 45 to check this document as well`, false, R`Fingers never move back. A stands on 70, so A does not contain 45.`]],
   hint: R`Does the leftmost finger stand on the pivot?`, sol: R`After the move, the fingers are sorted again, and a new pivot is found.` }]
]},

{ id: 'l6', lv: 4, title: 'A limit for every block', goal: 'Explain Block-Max methods, and predict when skipping stops working.', b: [
 ['p', R`One upper limit for a whole list is a very rough promise. “rice” may reach 6.6 points in one single recipe that says “rice” in every line. In almost all other places, its real maximum is 3 or 4. Because of this one recipe, the engine must be careful everywhere.`],
 ['p', R`The lists are already cut into blocks (Unit 2). So store the largest possible points <b>for each block</b> next to the skip entries. Then ask, before unpacking a block: can anything in here pass $\theta$ at all?`],
 ['viz', 's09_blockmax', 'Count the blocks that must be read at the limit 9. Then number the documents by topic and compare.'],
 ['rule', 'Block-Max index', R`Each block of a posting list stores its own upper limit. For a range of documents, add the limits of the blocks that cover it. If the sum is $\le \theta$, skip the whole range <b>without unpacking anything</b>.<br><br>
It can be combined with WAND (BMW) and with MaxScore. The result stays exact.`],
 ['p', R`What exactly is stored? Not the points, because they depend on $k_1$, $b$ and the idf of today. Lucene stores <b>pairs of frequency and length</b> that could give the largest points in this block, for example (3 times, 40 words) and (1 time, 6 words). From these the limit is computed for any formula in which more mentions and shorter texts are better. So you can change $b$ without building the index again.`],
 ['p', R`A more radical way is to round the points to small whole numbers at indexing time (1 to 255) and store these <b>impacts</b> instead of frequencies. One can even sort each list by impact, largest first. Then the engine processes the important parts first and can stop at any moment with a good answer. The price: the formula is frozen in the index, and filters and AND queries are harder, because lists are no longer in document order.`],
 ['ex', 'When does skipping fail?', R`Documents that were worked out, from <code>lab.py topk</code> with 20,000 documents. “All” is the full calculation.`, [
   R`One common and one rare word, $k = 10$: all 18,180, MaxScore 884, WAND 884. A gain of 20 times.`,
   R`Three middling words, $k = 10$: all 8,854, MaxScore 1,709, WAND 789.`,
   R`Eight common words, $k = 10$: all 19,976, MaxScore 16,098, WAND 8,850. Little gain: the sum of many limits is far above what any document really reaches.`,
   R`One common and one rare word, $k = 1{,}000$: all three 18,180. Fewer than 1,000 documents contain the rare word, so documents with only the common word must fill the list, and nothing can be skipped.`]],
 ['p', R`So four things destroy the gain: a <b>large $k$</b>; <b>many words</b>, each with a similar weight; <b>flat weights</b>, where all documents get similar points; and <b>exact counts</b> of all matches, which need every document anyway. The third point hurts learned word weights (Unit 7), which often have dozens of words per query with flat values. New variants skip by blocks of <i>documents</i> instead of blocks of postings, and were made for that case.`],
 ['trap', R`Testing speed with random numbers of words and random texts. Real queries are full of rare–common pairs, on which skipping shines, and a few long monsters, on which it fails. The average looks wonderful, and the slowest 1 percent consists only of monsters. Report both.`],
 ['ck', { k: 'num', q: R`In a range of documents, the block limits are: tomato 2.1, soup 3.4, basil 1.8. The tenth best score is 7.0 now. By how many points must this limit rise before the range can be skipped? (1 decimal place)`, a: 0.3, l: 'points', hint: R`Add the three limits. A range is skipped if the sum is not above $\theta$.`, sol: R`$2.1 + 3.4 + 1.8 = 7.3$. That is above 7.0, so today the range must be unpacked. From $\theta = 7.3$ on it can be skipped.`, miss: [[7.3, R`That is the sum of the limits. How far is it from 7.0?`]] }],
 ['ck', { k: 'choice', q: R`A customer complains that a search became ten times slower after the page shows “exactly 2,417,332 results” instead of “more than 10,000”. Why?`, o: [
   [R`Because printing and formatting such a large number takes the server much longer`, false, R`Formatting a number takes less than a microsecond.`],
   [R`Because an exact count must visit every match, and so no block can be skipped`, true, R`Skipped documents are never seen, so they cannot be counted.`],
   [R`Because the heap must now keep 2.4 million entries instead of ten`, false, R`The heap still has ten entries. A counter is enough for the total.`]],
   hint: R`What does the engine know about a skipped block?`, sol: R`Skipping and counting are opposites. That is why engines stop counting at 10,000 by default.` }]
]},

{ id: 'l7', lv: 3, title: 'Rank in stages', goal: 'Plan a chain of cheaper and better rankers inside a fixed time budget.', b: [
 ['p', R`BM25 only counts words. Better rankers exist: models with hundreds of signals, and neural networks that read the query and the text together. They need 0.5 milliseconds or more for <b>one</b> document. For 90,000 matches that is 45 seconds. Nobody waits that long. But nobody needs it either.`],
 ['rule', 'A funnel', R`<b>1. Find</b>: a cheap method picks some hundred or thousand candidates out of millions. Its duty: <b>lose nothing good</b>.<br>
<b>2. Sort roughly</b>: a light model with more signals keeps the best hundred.<br>
<b>3. Sort finely</b>: the heavy model orders these. Its duty: <b>the first ten must be right</b>.<br>
<b>4. Finish</b>: rules for the page as a whole: not five results of one author, remove copies, check permissions.<br><br>
Each stage costs more per document and sees fewer documents.`],
 ['viz', 's09_stages', 'Find the cheapest setting that still shows at least 9 of the 10 best. Which slider saves more time?'],
 ['ex', 'A budget of 200 ms', R`The page must be there after 200 ms. Network and drawing take 80 ms. So 120 ms are left.`, [
   R`Understanding the query: 10 ms. Finding 1,000 candidates on all shards: 30 ms.`,
   R`Light model: $1{,}000 \times 0.02 = 20$ ms. Fetching texts and pictures: 15 ms.`,
   R`Left for the heavy model: $120 - 10 - 30 - 20 - 15 = 45$ ms, minus a reserve of 10 for bad days: 35 ms.`,
   R`At 0.5 ms per document: 70 documents. This is how the number 70 is chosen: from the budget, not from a book.`]],
 ['p', R`The most important law of the funnel: <b>a later stage cannot repair an earlier one.</b> If the perfect recipe is number 1,001 after the first stage, no model will ever see it. So the first stage is judged by recall, the last one by the order at the top. If results are bad, first ask at which stage the good document disappeared.`],
 ['p', R`Prepare for slow days. If the heavy model does not answer in time, show the order of the light one. The page is a little worse and still there. Decide this in advance, test it, and count how often it happens.`],
 ['trap', R`Improving the heavy model for months, while the first stage finds only 60 percent of the good documents. The best possible model on top can then never show more than 60 percent. Always measure the ceiling: “If the last stage were perfect, how good would the page be?”`],
 ['ck', { k: 'num', q: R`Budget for ranking: 60 ms. The light model takes 0.01 ms per document for 2,000 documents. The heavy model takes 0.8 ms per document. How many documents can the heavy model handle in the remaining time?`, a: 50, l: 'documents', hint: R`First subtract the light model.`, sol: R`Light: 20 ms. Left: 40 ms. $40 / 0.8 = 50$ documents.`, miss: [[75, R`That uses the full 60 ms. The light model has already taken 20.`]] }],
 ['ck', { k: 'choice', q: R`For 30 percent of the test queries, the right document is not on the first page. In 25 of these 30 percent, it was not among the 1,000 candidates. What do you work on?`, o: [
   [R`The heavy model, because it decides about the final order of the first page`, false, R`It never sees these documents. At most 5 of the 30 percent can be won there.`],
   [R`The first stage: analyzer, synonyms, more kinds of candidates`, true, R`Most losses happen there.`],
   [R`The number of results per page, so that more documents become visible`, false, R`A document that is no candidate is on no page.`]],
   hint: R`At which stage do most of the good documents vanish?`, sol: R`Follow the good document through the funnel and repair the place where it falls out.` }]
]},

{ id: 'l8', lv: 2, title: 'Cut the index: by documents or by words?', goal: 'Choose how to spread an index over machines, and follow a query through two rounds.', b: [
 ['p', R`400 million products do not fit on one machine, or one machine answers too slowly. The index must be cut into <b>shards</b>. You know partitioning from Workbook 04. A search index is special, because it can be cut in two completely different directions.`],
 ['rule', 'Two directions', R`<b>By documents</b> (local index): each shard gets a part of the documents and builds a complete small index of them. Every query asks <b>all</b> shards.<br><br>
<b>By words</b> (global index): each shard gets some words with their complete lists for all documents. A query asks only the shards of its words, but then whole lists must be brought together.`],
 ['viz', 's09_split', 'Compare the two for 20 machines. Then raise the number of words in the query.'],
 ['p', R`At first, cutting by words looks smart: three machines instead of twenty. But to combine two lists, one of them must travel over the network, and every new document touches many machines. Frequent words make their machine hot. So <b>nearly all search engines cut by documents</b>. The parts are independent: each can use all tricks of the last lessons on its own.`],
 ['p', R`The price is the <b>scatter and gather</b>: one query becomes work on all shards. It runs in two rounds.`],
 ['viz', 's09_scatter', 'Follow all three scenes. Why does the first round send only identifiers and scores?'],
 ['ex', 'Why two rounds?', R`20 shards, 10 results, 12 bytes per pair, 30 KB for the text and picture links of one recipe.`, [
   R`One round with full recipes: $20 \times 10 \times 30$ KB = 6 MB for each query, and 95 percent of it is thrown away.`,
   R`Two rounds: $20 \times 10 \times 12$ bytes = 2.4 KB, and then $10 \times 30$ KB = 300 KB.`,
   R`20 times less data, for one more trip of about 1 ms inside the data centre.`]],
 ['p', R`If a query always contains a certain field, such as the company in a business system, you can cut by this field: all documents of a company on one shard. Then a query asks one shard. This is called <b>routing</b>. Large customers then make large shards, so mix: give giants several shards. (Workbook 04, hot partitions.)`],
 ['trap', R`Saying “documents” or “words” without looking at the queries. A few systems do use words, for example where each query has one rare identifier, or on cheap object storage where each list is one file. Know why the usual choice is usual: short network messages and simple updates.`],
 ['ck', { k: 'choice', q: R`An index is cut by documents into 50 shards. How does the throughput (queries per second) change if you double the number of shards and machines, and keep the data the same?`, o: [
   [R`It doubles, because twice as many machines work on the queries`, false, R`Each query now needs work on 100 machines instead of 50.`],
   [R`It grows by less than double, because every query has a fixed cost on every shard`, true, R`The scanning part is halved per shard, but looking up words, starting and merging is paid 100 times.`],
   [R`It does not change at all, because every single shard still has to answer every single query`, false, R`Every shard sees every query, but with half the data, so it needs less time for each.`]],
   hint: R`Which part of the work shrinks with the shard, and which does not?`, sol: R`More shards make a single query faster. For more queries, add <b>copies</b> of the shards.` }],
 ['ck', { k: 'num', q: R`30 shards, page of 20 results, 12 bytes per pair, 5 KB per full result. How many KB does the coordinator receive in both rounds together? (1 KB = 1,000 bytes, 1 decimal place)`, a: 107.2, l: 'KB', hint: R`Round 1: every shard sends 20 pairs.`, sol: R`Round 1: $30 \times 20 \times 12 = 7{,}200$ bytes = 7.2 KB. Round 2: $20 \times 5 = 100$ KB. Together 107.2 KB.`, miss: [[100, R`The first round also sends something.`], [3007.2, R`In round 2 only the 20 winners are fetched, not 20 from each shard.`]] }]
]},

{ id: 'l9', lv: 3, title: 'The same score on every shard', goal: 'Explain why scores of different shards may not be comparable, and choose a repair.', b: [
 ['p', R`The coordinator merges the lists of all shards by score. That is only right if 1.2 points on shard 1 mean the same as 1.2 points on shard 2. Do they? BM25 uses three numbers of the <b>collection</b>: $N$, df and the average length. Each shard knows only its own part.`],
 ['ex', 'Six recipes on two shards', R`Query “tomato soup”. Shard 1 has R1, R3, R4. Shard 2 has R2, R5, R6.`, [
   R`On shard 1, “tomato” is in 2 of 3 recipes: idf $\ln (1 + 1.5 / 2.5) = 0.47$.`,
   R`On shard 2, “tomato” is in 1 of 3: idf $\ln (1 + 2.5 / 1.5) = 0.98$. The same word is worth twice as much here.`,
   R`Scores: R1 gets 1.03 on shard 1. R2, a tomato salad without any soup, gets 1.12 on shard 2.`,
   R`The coordinator puts the salad first. One index would say: R1 1.74, R2 0.83.`]],
 ['viz', 's09_stats', 'Try the three ways to place the recipes. Then switch the second menu.'],
 ['p', R`With millions of documents per shard, placed at random, the error becomes tiny: each shard is a fair sample, and all df values are nearly in proportion. The problem returns when shards are <b>small</b>, or when documents are placed <b>on purpose</b>: by country, by customer, by month. On the shard for Italy, “pasta” is a common word. On the shard for Japan it is rare and gives many points.`],
 ['rule', 'Four repairs', R`<b>1. Random placement and large shards.</b> The default, and usually enough.<br>
<b>2. An extra round</b>: first collect df and $N$ from all shards, then send the sums with the query. Exact, and one more trip. (In Elasticsearch: <code>dfs_query_then_fetch</code>.)<br>
<b>3. Global numbers prepared in advance</b>: a job computes df for the frequent words each hour and gives them to all shards. Slightly old, and nearly free.<br>
<b>4. Re-rank</b>: the coordinator computes the final score itself, from features that do not depend on the shard.`],
 ['p', R`A df value may be old. If “tomato” is in 3,000,000 documents and the shards believe 2,950,000, nobody will ever see a difference. What must not happen is that different shards believe <b>different</b> numbers in the same query.`],
 ['trap', R`Testing the relevance of a search on a small test index with five shards and 40 documents. The results look mad, and people start to tune BM25. Use one shard for small indexes. Many mysterious questions in forums have exactly this cause.`],
 ['ck', { k: 'choice', q: R`A news site keeps one shard per month. A new disaster has a name that was never used before this month. How does local idf treat this name?`, o: [
   [R`On the shard of this month, the name is frequent and gets a <i>low</i> weight`, true, R`Exactly the shard with the right articles thinks that the word is ordinary.`],
   [R`On all shards the name gets the same weight, because the word is the same`, false, R`The weight depends on the df of the own shard.`],
   [R`On the shard of this month, the name gets a <i>high</i> weight, because it is new`, false, R`New for the site, but on this shard it is in very many articles.`]],
   hint: R`Compute the share of articles with this name on this shard.`, sol: R`Shards by time need global statistics, or an extra signal for freshness.` }],
 ['ck', { k: 'num', q: R`Shard A has 1,000 documents, 100 with “snow”. Shard B has 3,000 documents, 20 with “snow”. Which share of the whole collection contains the word, in percent?`, a: 3, l: 'percent', hint: R`Add documents and matches, then divide.`, sol: R`$(100 + 20) / (1{,}000 + 3{,}000) = 120 / 4{,}000 = 3$ percent. Shard A believes 10 percent, shard B 0.67 percent.`, miss: [[5.33, R`That is the average of the two shares. The shards have different sizes, so add first and divide then.`]] }]
]},

{ id: 'l10', lv: 4, title: 'How many must each shard send?', goal: 'Prove how many results each shard has to send, and compute the risk of asking for fewer.', b: [
 ['p', R`You want the best 100 from 20 shards. Is it enough if each sends its best 5, since $20 \times 5 = 100$? Or does each have to send 100, so that 1,900 of 2,000 are thrown away?`],
 ['rule', 'The safe number is k', R`If each shard sends its best $k$, the merged list contains the true best $k$. With fewer, it may not.`],
 ['ex', 'Proof', R`Assume that scores are comparable (last lesson) and that ties are broken in a fixed way.`, [
   R`Let $d$ be one of the true best $k$ of the whole collection. It lies on some shard.`,
   R`In the whole collection, at most $k - 1$ documents are better than $d$.`,
   R`So on its own shard also at most $k - 1$ documents are better. Therefore $d$ is among the best $k$ of its shard, and is sent ✓.`,
   R`Fewer is not safe: it can happen that all best $k$ lie on one shard. If this shard sends only $k - 1$, one is lost.`]],
 ['p', R`But how likely is this bad case? If documents are placed at random, each of the best 100 lands on a given shard with chance $1/20$. The number on one shard then follows a <b>binomial distribution</b> with an average of 5. Values far above 5 are rare.`],
 ['rule', 'Asking for fewer, with a known risk', R`Let $X$ be the number of the best $k$ that lie on one given shard, $X \sim \text{Bin}(k, 1/S)$. Ask each shard for $q$ results. Then
$$P(\text{something is lost}) \;\le\; S \cdot P(X > q).$$
This is the union bound: add the risks of all $S$ shards.`],
 ['viz', 's09_kshard', 'With 100 results from 20 shards, find the smallest number per shard with a risk below 1 percent.'],
 ['ex', 'Use it', R`$k = 100$, $S = 20$.`, [
   R`$q = 13$: the bound is 0.93 percent. In a test with random placement (<code>lab.py shards</code>), 0.65 percent of the queries lost something.`,
   R`The coordinator gets $20 \times 13 = 260$ pairs instead of 2,000: about 8 times fewer.`,
   R`And what is lost? In almost all bad cases it is one document near place 100. For candidates of a later model, that is harmless.`,
   R`For $k = 10$ and $S = 20$: asking for 4 has a risk of 0.13 percent.`]],
 ['p', R`Where does it matter? For pages of 10 results, not at all. For 1,000 candidates from 100 shards it does: 100,000 pairs per query against about 2,000. It also makes each shard faster, because a smaller $k$ gives a higher limit $\theta$ and more skipping.`],
 ['trap', R`Using the formula when documents are <b>not</b> placed at random. If the shards are countries, a query for “sushi” has nearly all of its best results on one shard, and with $q = 13$ you lose most of them. Then ask for the full $k$, or let the shard say “I have more above this score” and ask it again.`],
 ['ck', { k: 'num', q: R`You need the best 50 from 30 shards, with a guarantee, and nothing is known about the placement. How many pairs does the coordinator receive in total?`, a: 1500, l: 'pairs', hint: R`How many must each shard send in the worst case?`, sol: R`Each sends 50: $30 \times 50 = 1{,}500$ pairs.`, miss: [[50, R`That would be enough only if you knew in advance where the winners are.`]] }],
 ['ck', { k: 'choice', q: R`Each of 10 shards sends its best 10, and the coordinator returns the best 10. Then a filter “not from the same author twice” is applied by the coordinator. What can go wrong?`, o: [
   [R`Nothing, because the best 10 of all shards were proven to be complete`, false, R`The proof is about the list <i>before</i> the filter.`],
   [R`Fewer than 10 remain after the filter, although good ones exist on the shards`, true, R`The proof covers only the original order. Ask for more than you need, or filter on the shards where possible.`],
   [R`The order of the remaining results is no longer sorted by score`, false, R`Removing entries keeps the order of the others.`]],
   hint: R`For which list does the proof hold?`, sol: R`Every step after the merge that removes something needs a reserve.` }]
]},

{ id: 'l11', lv: 3, title: 'The slowest shard decides', goal: 'Keep a query over many shards fast, and decide what to show when one does not answer.', b: [
 ['p', R`A shard answers in 10 ms, except that 1 request in 100 takes 200 ms: a merge is running, a file is not in memory. For a query on one shard, that is a small annoyance. For a query on 100 shards, the chance that <b>all</b> are quick is $0.99^{100} = 0.37$. So 63 percent of the queries are slow. You know this effect from Workbooks 02 and 04. Here it hits every single query.`],
 ['viz', 's09_tail', 'Look at ten different queries while the coordinator waits for all. Then change its behaviour.'],
 ['rule', 'Three tools', R`<b>Ask a second copy.</b> If a shard has not answered after the usual time (say the 95th percentile), send the same request to another copy, and take the first answer. About 5 percent more requests.<br>
<b>Set a deadline and accept gaps.</b> Answer with what is there, and <i>say so</i>.<br>
<b>Ask fewer shards.</b> Keep the most useful documents in a small first tier, and ask the large second tier only if the first has too few good results.`],
 ['p', R`The second tool is special for search. A bank cannot leave out one shard. A search can: with 100 shards and random placement, one missing shard costs on average 0.1 of the ten best results. Usually nobody notices. That is a much better deal than an error page.`],
 ['ex', 'Tiers', R`400 million products. 85 percent of the clicks go to 40 million of them.`, [
   R`Tier 1: these 40 million, on 10 shards, with many copies, in memory.`,
   R`Tier 2: the other 360 million, on 90 shards, fewer copies, on disk.`,
   R`Every query goes to tier 1. Only if fewer than, say, 20 good results come back, tier 2 is asked.`,
   R`If that happens for 20 percent of the queries, the average number of shard requests falls from 100 to $10 + 0.2 \times 90 = 28$.`,
   R`The risk: a perfect product in tier 2 is not seen, because tier 1 had 20 “good enough” ones. Send a small share of queries to both tiers all the time, and measure what is lost.`]],
 ['p', R`Unequal copies are another source of slowness. The coordinator should not choose the next copy in turn, but the one with the fewest open requests and the best recent times. Elasticsearch calls this adaptive replica selection.`],
 ['trap', R`Putting an incomplete answer into the cache. One shard was slow for one second, and now ten thousand people see a page with missing results for an hour. Mark answers as complete or partial, and cache only complete ones. The same holds for facet counts: partial counts are wrong counts.`],
 ['ck', { k: 'num', q: R`Each shard is slow in 1 of 200 requests, independently. A query asks 50 shards. In what percent of the queries is at least one shard slow? (round to a whole number)`, a: 22, l: 'percent', hint: R`$0.995^{50}$`, sol: R`$0.995^{50} \approx 0.778$. So $1 - 0.778 = 0.222$: 22 percent.`, miss: [[25, R`Adding $50 \times 0.5$ counts queries with two slow shards twice.`], [78, R`That is the share with no slow shard.`]] }],
 ['ck', { k: 'choice', q: R`Documents are placed on 12 shards by <b>month</b>. The shard for December does not answer. Is a partial answer still harmless?`, o: [
   [R`Yes, one of twelve shards is missing, so about 0.8 of ten results are lost`, false, R`That holds only for random placement.`],
   [R`No, because for many queries all good results lie on that one shard`, true, R`A search for “Christmas market” loses nearly everything. The meaning of the missing part depends on the placement.`],
   [R`Yes, as long as the page says that the results may be incomplete`, false, R`Honest, but the result can be useless. The loss is not small here.`]],
   hint: R`Is a shard a fair sample of all documents?`, sol: R`Random placement makes every loss small and even. That is one more argument for it.` }]
]},

{ id: 'l12', lv: 3, title: 'Page one thousand', goal: 'Explain why deep pages are expensive, and build a cursor that neither repeats nor skips.', b: [
 ['p', R`The address <code>?page=1000</code> asks for results 9,991 to 10,000. No shard knows how many of its own results belong before this page. By the proof of Lesson 10, <b>every</b> shard must send its best 10,000. With 20 shards, the coordinator sorts 200,000 pairs to show ten.`],
 ['viz', 's09_pages', 'Move from page 1 to page 10,000 with both methods. Which row of the table explodes?'],
 ['p', R`People almost never go there. Robots do, and programs that “just want to read everything”. A few of them can stop a whole cluster. So Elasticsearch refuses requests beyond result 10,000 by default.`],
 ['rule', 'Continue behind a bookmark', R`Do not say “skip 9,990”. Say “continue <b>after</b> the last result I saw”: its score <i>and</i> its unique identifier.<br><br>
Each shard then collects its best 10 among the documents that come after this point in the order. Every page costs the same.<br><br>
The sort order must be <b>total</b>: equal scores are ordered by the identifier. Else results with the same score are repeated or lost.`],
 ['ex', 'Why the identifier is needed', R`Page 1 ends with recipe 71, score 5.0. The recipes 12, 71 and 90 all have 5.0.`, [
   R`Bookmark “score below 5.0”: recipe 90 is lost.`,
   R`Bookmark “score 5.0 or below”: recipe 71 is shown twice.`,
   R`Bookmark (5.0, 71) with the order “score falling, then identifier rising”: the next are those with score 5.0 and identifier above 71, then lower scores. 90 is next ✓.`]],
 ['p', R`A second problem remains: the index lives. Between two pages, a refresh brings new recipes and scores shift. A result can move from page 2 to page 1, and you never see it. The cure is a <b>point in time</b>: the engine keeps the segments of the first request open, and all pages read from this old state. Segments never change, so this is easy. It costs disk space, since merged segments cannot be deleted while someone holds them. So give it a short life, such as one minute, renewed with each page.`],
 ['p', R`You know this pattern from the APIs of Workbook 02 and the MVCC snapshots of Workbook 07. It is the same idea in a third place.`],
 ['trap', R`Using the search engine to export everything. For “all 2 million matches as a file” you do not need a ranking at all. Read in the order of the index, in parallel parts, with a point in time. Better: export from the main store, which is the truth, not a copy that may miss something.`],
 ['ck', { k: 'num', q: R`8 shards, 25 results per page, page number addressing. How many pairs does the coordinator receive in total for page 40?`, a: 8000, l: 'pairs', hint: R`Each shard sends everything up to the end of page 40.`, sol: R`$40 \times 25 = 1{,}000$ per shard, times 8 is 8,000.`, miss: [[7800, R`The 25 results of page 40 itself must be sent as well.`], [200, R`That is the cost with a bookmark.`]] }],
 ['ck', { k: 'choice', q: R`A shop needs “jump to page 57” buttons as well as fast deep pages. What is a sensible answer?`, o: [
   [R`Build bookmarks for all pages in advance, for each query that somebody could possibly type`, false, R`There are far too many queries, and the index changes.`],
   [R`Allow page numbers up to a limit such as 100, and offer filters to narrow down`, true, R`Page 57 of a good search has no value. Filters bring people to the product.`],
   [R`Raise the limit of the engine to several million, since memory is cheap today`, false, R`One robot can then fill the memory of the coordinator with a single request.`]],
   hint: R`What does a person really want on page 57?`, sol: R`Sometimes the right answer to a technical demand is a change of the product.` }]
]},

{ id: 'l13', lv: 3, title: 'How many shards, how many copies?', goal: 'Size a search cluster from data, traffic and time, and plan its growth.', b: [
 ['p', R`There are two reasons to add machines, and they need different medicine. If <b>one query is too slow</b>, cut the index into more shards, so that each has less to read. If there are <b>too many queries</b>, add copies of the shards. Mixing up these two is the most frequent mistake in planning a search cluster.`],
 ['rule', 'Shards for size, copies for traffic', R`Time of a query $\approx$ fixed part + (data per shard) × (time per GB) + merging.<br>
Work of a query $\approx$ shards × fixed part + (all data) × (time per GB).<br><br>
More shards: a query gets faster, but its <b>total work grows</b>.<br>
More copies: a query stays as fast as before, but more of them can run. Two copies are the minimum, for the day when a machine dies.`],
 ['viz', 's09_capacity', 'Start with 4 shards. Raise the shards to 60: what gets better, what gets worse? Then raise the traffic.'],
 ['ex', 'Our recipe site', R`60 GB of index, 300 queries per second. Measured: 1 ms fixed and 0.4 ms per GB on one core.`, [
   R`One shard: $1 + 0.4 \times 60 = 25$ ms per query. With merging and network 28 ms. That is quick enough for a page.`,
   R`Work: $300 \times 25$ ms = 7.5 cores busy all the time. At a load of 50 percent, 15 cores: one machine with 16 cores.`,
   R`With 4 shards: 7 ms per shard, 10 ms in total. Work: $4 \times 1 + 24 = 28$ ms per query, 17 cores.`,
   R`Decision: 4 shards of 15 GB. Not for today’s speed, but because a shard is the unit that moves when a machine fails, and the site grows. Two copies on at least two machines. The page cache should hold most of the 60 GB.`]],
 ['p', R`Can the number of shards change later? The shard of a document is computed from its identifier: hash modulo the number of shards. A new number changes the place of almost every document. Workbook 04 showed the usual ways out: many small logical shards that move as a whole, or splitting each shard into exact parts. Search has a third one: build a complete new index beside the old one, and switch (Unit 6). For data with time, start a new index each day or when it reaches 50 GB. Then the question disappears.`],
 ['p', R`Since segments never change, they can also lie in cheap <b>object storage</b>. Machines that build segments write them there, and machines that search fetch them into a local cache. Then copies need no second storage, and searching machines can be added within minutes. As of 2026, several engines offer this form. The weak point is the first query on cold data, which waits for the network.`],
 ['trap', R`“We will be big one day, so let us start with 200 shards.” Each shard has its own dictionary, its own open files and its own memory. Two hundred shards with 300 MB each are slower than four with 15 GB, and the coordinator waits for the slowest of 200. Common advice is 10 to 50 GB per shard. Measure with your own data.`],
 ['ck', { k: 'choice', q: R`Each query takes 20 ms, which is fine. In the evening, traffic triples, and the waiting times rise to 900 ms. What helps?`, o: [
   [R`More copies of each shard, on more machines`, true, R`The single query is fast. There are too many of them at the same time, and they queue.`],
   [R`More shards, so that each query has less data to read`, false, R`This makes the total work per query larger, and the queue even longer.`],
   [R`A smaller number of results per page, so that less must be merged`, false, R`Merging ten or twenty results is not the problem here.`]],
   hint: R`Is a single query slow, or are there too many?`, sol: R`Traffic: copies. Size: shards.` }],
 ['ck', { k: 'num', q: R`Model of the lesson: 1 ms fixed per shard and 0.4 ms per GB. An index has 100 GB on 10 shards. How much processor time does one query need on all shards together?`, a: 50, l: 'ms', hint: R`Fixed part ten times, plus all the data once.`, sol: R`$10 \times 1 + 100 \times 0.4 = 10 + 40 = 50$ ms.`, miss: [[5, R`That is the time of one shard.`], [41, R`The fixed part is paid on every shard.`]] }]
]}
],
practice: [
 [1, R`A photo site finds 2 million photos for “sunset” and shows 50. Describe in three sentences how to find the 50 best without sorting, and estimate the number of heap changes.`, R`$k + k \ln(n/k)$`, R`Keep a min-heap with 50 entries. Compare each new score with the smallest entry; if it is larger, replace that entry. At the end, sort the 50.<br>Changes: $50 + 50 \times \ln (40{,}000) = 50 + 50 \times 10.6 = 580$. This holds for scores in random order.`],
 [2, R`Four words have the upper limits 1.0, 1.5, 4.0 and 9.0. List for each value of the limit $\theta$ which words are essential (MaxScore).`, R`Add from the small end: 1.0, 2.5, 6.5, 15.5.`, R`$\theta \lt 1$: all four. $1 \le \theta \lt 2.5$: the words with 1.5, 4.0, 9.0. $2.5 \le \theta \lt 6.5$: 4.0 and 9.0. $6.5 \le \theta \lt 15.5$: only 9.0. $\theta \ge 15.5$: none, the search is finished. A common mistake is to compare each limit alone with $\theta$: at $\theta = 5$, the word with 4.0 is still essential, because $1 + 1.5 + 4 = 6.5 > 5$.`],
 [2, R`An archive of letters is cut by <b>century</b> into 6 shards. List two advantages and two dangers for searching.`, R`Think of filters, statistics, load and partial answers.`, R`Advantages: a query with a filter “18th century” asks only one shard. Old centuries never change, so their shards need no merges and can lie on cheap disks.<br>Dangers: statistics differ (“railway” is rare in the 18th century and common in the 19th), so local scores are not comparable. The load is uneven: most people search the 20th century, and this shard is hot. Also: if one shard is missing, whole topics are missing, and the formula for asking fewer results per shard does not hold.`],
 [2, R`Do one round of WAND. Limits: A 4, B 3, C 1. $\theta = 5$. Fingers: A on 18, B on 9, C on 11. Which finger moves, and where to?`, R`Sort: B 9, C 11, A 18.`, R`Sums from the left: 3, then 4, then 8. Only at A the sum is above 5, so the pivot is 18. B and C move to the first number that is at least 18. All documents from 9 to 17 are skipped: they do not contain A (its finger is at 18 already), and B and C together give at most 4.`],
 [3, R`A search takes 20 ms on average, and 600 ms at the 99th percentile. You find: the slow queries are long questions of 9 to 15 words, pasted from chat. Explain with the methods of this unit, and give three changes.`, R`What happens to the sum of the upper limits with 15 words?`, R`With many words the sum of the limits is far above every real score, so hardly anything is skipped, and 15 fingers must be moved. Changes: (1) Rewrite the query: remove empty words, keep the 5 to 6 words with the highest idf for finding candidates, and use all words only for ranking the best 1,000. (2) Demand that a part of the words must match, for example 60 percent: documents with one common word are then no candidates. (3) A time limit with a partial result for such queries, and a separate small pool of machines, so that they do not slow down the others. Also possible: send long questions to vector search (Unit 7), which does not care about the number of words. A weak answer adds machines: the query stays slow.`],
 [3, R`Two companies share one search cluster of 40 shards. Company A has 90 percent of the documents. All queries have a filter for the company. Propose a layout.`, R`How many shards does a query of company B ask today?`, R`Today each query of B asks 40 shards to find documents that make up 10 percent. Better: routing by company. B gets its own index with 2 to 4 shards. A gets its own with, say, 36, and if A’s queries have a natural second field (region, department), route by that. Results: B’s queries become fast and cheap; statistics are separate, so words of A no longer influence B’s scores (which also closes a small information leak, see Unit 6); one company’s load can be limited. Price: two indexes to operate. With thousands of small customers you would not give each an index, but route many customers to a common shard, and move a customer out when it grows.`],
 [3, R`Your coordinator asks 100 shards for the best 1,000 candidates each. Compute the bytes per query (12 bytes per pair) and at 500 queries per second. Then reduce it with the binomial model: what is the average per shard, and what would you ask for?`, R`Average $1000/100 = 10$. A spread of about $\sqrt{10} \approx 3.2$.`, R`$100 \times 1{,}000 \times 12 = 1.2$ MB per query. At 500 per second: 600 MB/s into the coordinators, about 5 Gbit/s only for pairs.<br>On average 10 of the best 1,000 lie on a shard, with a standard deviation of about 3.1. Asking for 25, almost five deviations above the average, has a risk of at most 0.16 percent over all 100 shards together. That is $100 \times 25 \times 12 = 30$ KB, 40 times less.<br>Conditions: random placement and comparable scores. For filters that match only documents on few shards, use the full number, or ask again when a shard says that its 25th result is still above the final limit. This last check makes the method exact again, at the price of a rare second round.`],
 [3, R`A colleague proposes to give each query exactly 50 ms on each shard and then return what the heap holds. The documents are numbered by arrival. What is wrong, and how do you save the idea?`, R`Which documents has the engine seen after 50 ms?`, R`It has seen the documents with small numbers: the <b>oldest</b> ones. New documents are never found by heavy queries. That is a systematic error, not a random loss. To save it: number the documents by quality or popularity, so that the best are seen first; then a stop loses the least useful ones. Or process lists by impact, largest points first. Or walk through blocks in the order of their upper limits. In addition, the answer must be marked as partial, and the share of stopped queries must be on a dashboard. If 20 percent are stopped, you need more shards, not a shorter time.`],
 [4, R`Prove that MaxScore never loses one of the best $k$ documents (up to ties). Name the place where the proof breaks if a freshness bonus of up to 2 points is added to every document after the text score.`, R`Take a document that the method never looks at. Which words can it contain?`, R`At any moment, let $E$ be the essential words and $M$ the others, with $\sum_{t \in M} U_t \le \theta$. A document that is never looked at from now on is in no list of $E$ (these are walked completely). So it contains only words of $M$, and its score is at most $\sum_{t \in M} U_t \le \theta$. The final limit is at least $\theta$, since $\theta$ only rises. So the document is not better than the final $k$-th best. If it is equal, it is a tie. Documents that are looked at are either scored completely, or given up when their points so far plus the limits of the remaining words are $\le \theta$: the same argument ✓.<br>With a bonus $g(d) \le 2$, the score of an unseen document is at most $\sum_{t \in M} U_t + 2$, which can be above $\theta$. The step “its score is at most the sum” breaks. Repair: use the condition $\sum_{t \in M} U_t + 2 \le \theta$, or store the largest bonus per block, or number the documents by freshness and use the bonus of the next document as the limit.`],
 [4, R`Design the search layout for 2 billion short messages (100 GB of new index per month, 2 TB in total), 5,000 queries per second. 80 percent of the queries ask only for the last 30 days, all are sorted by time, newest first. Give shards, copies, tiers and the early stop.`, R`Sorted by time: do you need scores at all?`, R`Since the order is time, number the documents by time, newest first inside each segment. Then the first matches in the list are the results: stop after ten. No BM25, no limits. This is the largest saving of all.<br>One index per month. The current month: 100 GB in 4 shards of 25 GB, all in memory. A query without time filter starts with the newest month and goes back only if fewer than ten results are found.<br>Cost: with the early stop, a frequent word needs well below 1 ms. Rare word combinations are worse: they read whole lists, say 5 ms per shard. Suppose 2 ms on average and 4 shards: 8 ms of processor time per query, $5{,}000 \times 0.008 = 40$ cores, at 50 percent load 80 cores: for example 4 shards × 3 copies on 12 machines with 8 cores each.<br>Old months: 20 indexes, 1.9 TB on SSD, 2 copies, few machines; reads may take 100 ms and are asked month by month, not all at once.<br>Weak points to name: messages that are deleted or edited late (tombstones in old segments); a rare word that exists nowhere goes through all months: a small filter per month (Bloom filter, Workbook 07) answers “not here” without opening the index; and permissions, because each person may see only his own chats: route by chat or by user, which changes the whole layout. A strong answer asks this last question first.`]
] });
}
