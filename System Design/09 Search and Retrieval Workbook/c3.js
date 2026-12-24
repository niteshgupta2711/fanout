{
COURSE.push({ id: 'c3', num: '3', title: 'Which one first?', blurb: 'Ninety thousand recipes match, and the screen shows ten. How a machine can guess what fits best, from nothing but counted words. You build BM25, the formula inside most search engines, and then find out why it works.', lessons: [

{ id: 'l1', lv: 1, title: 'From yes or no to points', goal: 'Explain why a search needs a score, and compute the simplest one by counting words.', b: [
 ['p', R`Someone types “tomato soup” on our recipe site. The two lists meet in 90,000 recipes. All of them contain both words, so for the index they are equal. For the person they are not: she wants the soup, not a pizza with the note “goes well with tomato soup”. The screen shows ten. <b>Which ten?</b>`],
 ['p', R`We need a number for each pair of query and document: a <b>score</b>. Higher means “probably fits better”. Then we sort by it. The first idea is the simplest: a recipe that says the word more often is probably more about it.`],
 ['rule', 'Term frequency', R`$\text{tf}(t, d)$ is the number of times that term $t$ stands in document $d$.<br><br>
First score: add up the term frequencies of all query words.
$$\text{score}(q, d) = \sum_{t \text{ in } q} \text{tf}(t, d)$$
The order of the words is ignored. The document is treated as a <b>bag of words</b>.`],
 ['ex', 'Score our six recipes', R`Query “tomato soup”. The recipes are the ones from Unit 1.`, [
   R`R1 “tomato soup with fresh tomato and basil”: tomato 2, soup 1, together 3 points.`,
   R`R2 “quick tomato salad”: 1. R3 “hot chicken soup with rice”: 1. R4 “pasta with basil and tomato”: 1.`,
   R`R5 and R6 have 0 points and do not appear.`,
   R`R1 is first, as it should be. But the places two to four are a tie. Is a chicken soup as good an answer as a tomato salad?`]],
 ['viz', 's09_count', 'Keep the first way of counting. Try “with tomato”: which word earns points that it does not deserve?'],
 ['p', R`Note what changed. Under AND, only R1 was a result. With points we can also show documents that have only <b>some</b> of the words, further down. That is the usual form today: OR with points, where the best documents are nearly always those with all words.`],
 ['an', R`You look for a person at a party who knows both skiing and cooking. You walk past the groups and count how often you hear the words. It is a crude method. It finds the right group surprisingly often.`],
 ['trap', R`Believing that the score measures truth or quality. It measures how well the <b>words</b> fit. A recipe that says “tomato soup” nine times can be a terrible recipe. Other signals must cover that, see Lesson 9.`],
 ['ck', { k: 'num', q: R`How many points does R1 (“tomato soup with fresh tomato and basil”) get for the query “fresh tomato” when you simply add the term frequencies?`, a: 3, l: 'points', hint: R`Count each query word in the recipe.`, sol: R`fresh: 1, tomato: 2. Together 3.`, miss: [[2, R`“tomato” stands there twice, and each time counts.`]] }],
 ['ck', { k: 'choice', q: R`“man bites dog” and “dog bites man” are two documents. What score does the bag of words give them for the query “dog bites man”?`, o: [
   [R`A higher score for the second, because the order of its words is the same as in the query`, false, R`The bag does not know any order. For that you need places, as in Unit 1, or a nearness signal.`],
   [R`Exactly the same score for both, because they contain the same words equally often`, true, R`This is the price of the simple model. Phrases and nearness bring the order back.`],
   [R`No score at all, because the two sentences contradict each other`, false, R`The score knows nothing about meaning. It counts.`]],
   hint: R`Write down the term frequencies of both.`, sol: R`dog 1, bites 1, man 1 in both. Same bag, same points.` }]
]},

{ id: 'l2', lv: 1, title: 'Rare words say more', goal: 'Weight each query word by how few documents contain it.', b: [
 ['p', R`Search “with tomato” by plain counting. R6, “chicken curry with coconut rice”, gets one point for “with”. R2, “quick tomato salad”, also gets one point, for “tomato”. That is absurd. Five of six recipes contain “with”. Finding it tells us almost nothing.`],
 ['p', R`The question behind it: <b>how surprised should we be to find this word?</b> A word in half of all documents is no surprise. A word in one of a million documents is a strong sign. So we count in how many documents a word appears.`],
 ['rule', 'Inverse document frequency', R`$\text{df}(t)$: the number of documents that contain $t$. $N$: the number of all documents.
$$\text{idf}(t) = \ln \frac{N}{\text{df}(t)}$$
A word in every document gets 0. Each time the word becomes ten times rarer, its weight grows by $\ln 10 \approx 2.3$.`],
 ['ex', 'Weights in our collection', R`$N = 6$.`, [
   R`tomato is in 3 recipes: $\ln (6/3) = 0.69$.`,
   R`soup is in 2 recipes: $\ln (6/2) = 1.10$.`,
   R`with is in 5 recipes: $\ln (6/5) = 0.18$.`,
   R`For “with tomato”, R2 now gets 0.69 and R6 only 0.18 ✓. And for “tomato soup”, R3 (soup, 1.10) stands before R2 and R4 (tomato, 0.69). The tie is broken.`]],
 ['viz', 's09_idf', 'Move the slider to the right until the word is in more than half of all documents. What happens to the orange curve?'],
 ['p', R`Why a logarithm? Without it, a word in 10 of a million documents would weigh 1,000 times as much as a word in 10,000. One typing error would decide everything. The logarithm turns “ten times rarer” into “a fixed amount more”. In Lesson 10 you will see that it is more than a trick: it follows from a chance calculation.`],
 ['p', R`The idf also does the work of a stop word list from Unit 1, but softly. Nobody must decide which words are empty. The collection decides. On a site only about soups, “soup” gets a weight near 0, all by itself.`],
 ['trap', R`Reading a high idf as “important”. The rarest words of all are typing errors, serial numbers and names. “tomatoe” is in 12 recipes and gets a huge weight. This is harmless as long as people do not type it. When they do, the 12 badly written recipes win. Unit 8 repairs the query before it gets here.`],
 ['ck', { k: 'num', q: R`An index has 1,000 songs. The word “moon” is in 10 of them, and one song contains it 3 times. What are the points of this song for “moon” with $\text{tf} \times \ln (N / \text{df})$? (2 decimal places)`, a: 13.82, l: 'points', hint: R`$\ln 100 \approx 4.605$.`, sol: R`$3 \times \ln (1000 / 10) = 3 \times 4.605 = 13.82$.`, miss: [[4.61, R`That is the idf alone. The word stands there three times.`], [6, R`That uses the logarithm with base 10. The question says ln.`]] }],
 ['ck', { k: 'choice', q: R`A colleague computes all idf values with $\log_2$ and you use $\ln$. Everything else is equal: $\text{tf} \times \text{idf}$, added over the words. What differs?`, o: [
   [R`The order of the results, because log₂ gives rare words more extra weight than ln does`, false, R`log₂ x = ln x / ln 2. It is the same factor for every word.`],
   [R`Only the size of the scores: all are 1.44 times as large, and the order is the same`, true, R`A common factor never changes an order.`],
   [R`Nothing at all, because the logarithm cancels out when the points are added`, false, R`The numbers do differ, all by the factor $1 / \ln 2 \approx 1.44$.`]],
   hint: R`How do you change the base of a logarithm?`, sol: R`The base is a common factor. It matters only when you add something else, for example a bonus for popularity.` }]
]},

{ id: 'l3', lv: 2, title: 'Documents as arrows', goal: 'Compute a TF-IDF cosine by hand, and say what the division by the length repairs.', b: [
 ['p', R`$\text{tf} \times \text{idf}$, added over the query words, is called <b>TF-IDF</b>. It has a weakness. Copy the text of a recipe four times into the same page. The page says nothing new, but every term frequency is four times as high, and so is the score. Long texts win just because they are long.`],
 ['p', R`There is a beautiful way to look at this. Give each word of the dictionary its own direction. A document is then an <b>arrow</b> (a vector): its component in the direction of a word is $\text{tf} \times \text{idf}$. The query is an arrow too. Copying the text makes the arrow longer, and does not turn it. So let us compare <b>directions</b>.`],
 ['rule', 'Cosine similarity', R`
$$\cos(q, d) = \frac{q \cdot d}{|q| \; |d|} = \frac{\sum_t q_t \, d_t}{\sqrt{\sum_t q_t^2} \; \sqrt{\sum_t d_t^2}}$$
1: same direction. 0: no common word. The length $|d|$ is computed over <b>all</b> words of the document, not only those of the query.`],
 ['viz', 's09_cos', 'Raise the number of copies. Which of the two numbers in the headline moves?'],
 ['ex', 'R3 by hand', R`Query “tomato soup” = (tomato 0.69, soup 1.10). R3 is “hot chicken soup with rice”.`, [
   R`Weights of R3: hot 1.79, chicken 1.10, soup 1.10, with 0.18, rice 1.10. (hot is in one recipe only: $\ln 6 = 1.79$.)`,
   R`Product: only soup is common: $1.10 \times 1.10 = 1.21$.`,
   R`Lengths: $|q| = \sqrt{0.69^2 + 1.10^2} = 1.30$ and $|d| = \sqrt{1.79^2 + 3 \times 1.10^2 + 0.18^2} = 2.62$.`,
   R`Cosine: $1.21 / (1.30 \times 2.62) = 0.36$. R1 gets 0.64, R2 0.17 and R4 0.15. R1 is first again.`]],
 ['p', R`Look at R2 and R4. Both contain “tomato” once. The shorter R2 gets a bit more, because the tomato is a larger part of it. That is sensible. But the cosine goes too far: the perfect answer to “tomato soup” would be a page that consists only of these two words, with cosine 1. A detailed recipe with 300 words is punished for every word that is not in the query.`],
 ['p', R`So a good formula must sit in between: long texts get some punishment, not the full one. The next two lessons build this in two steps. Keep the arrows in mind, though. In Unit 7 they come back with learned directions instead of words.`],
 ['trap', R`Computing $|d|$ only over the query words, because the others “do not matter”. Then a 10,000-word page and a 5-word page with one “soup” get the same value, and the division has lost its purpose.`],
 ['ck', { k: 'num', q: R`A query has the weights (3, 4) for two words. A document has (4, 3) for the same words and no others. What is the cosine? (2 decimal places)`, a: 0.96, l: 'cosine', hint: R`Both arrows have the length 5.`, sol: R`Product $3 \times 4 + 4 \times 3 = 24$. Lengths 5 and 5. $24 / 25 = 0.96$.`, miss: [[24, R`That is only the product. Divide by both lengths.`]] }],
 ['ck', { k: 'choice', q: R`A travel guide page is extended by a long part about history. The words of the query “beach hotel” stand in it as often as before. What happens to the cosine with this query?`, o: [
   [R`It falls, because the arrow gets longer in directions that the query does not have`, true, R`The product stays the same, and $|d|$ grows.`],
   [R`It stays the same, because the common words did not change`, false, R`That holds for the product. The cosine also divides by the length over all words.`],
   [R`It grows, because a page with more content has a better chance to answer any question`, false, R`The cosine does not reward content. It measures direction.`]],
   hint: R`Which part of the fraction changes?`, sol: R`New words turn the arrow away from the query.` }]
]},

{ id: 'l4', lv: 2, title: 'The tenth tomato says little', goal: 'Bend the counting curve with k₁, and compute how much one more occurrence is worth.', b: [
 ['p', R`One recipe says “tomato” 3 times, another 30 times. Is the second one ten times as much about tomatoes? Of course not. The first mention is a big step: from “perhaps not at all” to “it is in there”. The second confirms it. The thirtieth tells you nothing.`],
 ['p', R`We want a curve that starts at 0, rises quickly, and then flattens below a ceiling. The simplest one is $f / (f + k)$. For $f = 0$ it is 0, for $f = k$ it is one half, and for very large $f$ it approaches 1.`],
 ['rule', 'Saturation', R`For a term with frequency $f$, use the factor
$$\frac{f \, (k_1 + 1)}{f + k_1}$$
It is 1 for a single occurrence, and can never reach $k_1 + 1$. The usual value is $k_1 = 1.2$, with the ceiling 2.2.<br><br>
$k_1 = 0$: only presence counts. $k_1$ very large: almost plain counting.`],
 ['ex', 'What is one more worth?', R`$k_1 = 1.2$.`, [
   R`$f = 1$: $2.2 / 2.2 = 1$.`,
   R`$f = 2$: $4.4 / 3.2 = 1.375$. The second mention adds 0.375.`,
   R`$f = 3$: $6.6 / 4.2 = 1.571$. The third adds 0.196.`,
   R`$f = 10$: $22 / 11.2 = 1.964$. And $f = 100$ gives 2.174. The last 90 mentions together add 0.21.`]],
 ['viz', 's09_sat', 'Set k₁ to 1.2 and find the number of occurrences that gives a factor of 2. Then try k₁ = 0 and k₁ = 5.'],
 ['p', R`This curve does something important for queries with several words. Suppose “tomato” and “soup” have the same weight. A document with each word once gets $1 + 1 = 2$. A document with only “tomato” needs $f = 12$ mentions to reach 2. So <b>covering another query word beats repeating the same one</b>, although nobody wrote a rule that says so.`],
 ['p', R`It also makes cheating harder. Writers who glue “cheap flights cheap flights” a hundred times into a page gain at most a factor of 2.2 over an honest single mention.`],
 ['trap', R`Comparing raw scores of two engines. The factor $(k_1 + 1)$ is the same for all words, so it does not change the order, and some engines leave it out. Lucene dropped it in version 8. After such an update all scores are 2.2 times smaller. A fixed bonus that you add to the score is then suddenly 2.2 times as strong.`],
 ['ck', { k: 'num', q: R`$k_1 = 2$, and a word stands 4 times in a text of average length. What is the factor $f (k_1 + 1) / (f + k_1)$?`, a: 2, l: 'factor', hint: R`Put in $f = 4$.`, sol: R`$4 \times 3 / (4 + 2) = 12 / 6 = 2$.`, miss: [[4, R`That is plain counting. The curve bends it.`], [0.67, R`That is $4/6$. The factor $k_1 + 1 = 3$ is missing.`]] }],
 ['ck', { k: 'choice', q: R`You search a collection of short messages in which nearly every word stands once. How much does the choice of $k_1$ matter? (Lengths are about equal.)`, o: [
   [R`Very much, because short texts depend on each single occurrence`, false, R`For $f = 1$ and average length the factor is 1 for every $k_1$.`],
   [R`Hardly at all, because the factor for one occurrence is 1 for any value`, true, R`The curves for different $k_1$ all pass through the point (1, 1).`],
   [R`Only if it is set to 0, because the score then becomes 0 for all messages`, false, R`With $k_1 = 0$ the factor is $f / f = 1$ for each word that is present.`]],
   hint: R`Put $f = 1$ into the formula.`, sol: R`$1 \cdot (k_1 + 1) / (1 + k_1) = 1$. In such collections the idf and the length do all the work.` }]
]},

{ id: 'l5', lv: 2, title: 'Long texts: talkative or rich?', goal: 'Correct a word count for the length of the document, and choose how strong the correction is.', b: [
 ['p', R`A cookbook chapter with 4,000 words mentions “saffron” twice. A recipe with 100 words mentions it twice too. Which one is more about saffron? The recipe. Two of 100 words is a lot, two of 4,000 may be chance.`],
 ['p', R`But why are texts long? There are two reasons, and they ask for opposite treatment.`],
 ['p', R`<table class="t"><thead><tr><th>Reason</th><th>Example</th><th>What to do with the count</th></tr></thead><tbody>
<tr><td><b>Talkative</b>: more words for the same content</td><td>“Now take the saffron, this wonderful saffron, …”</td><td>Divide by the length: the extra mentions say nothing</td></tr>
<tr><td><b>Rich</b>: more content</td><td>A guide with shopping, storing, five recipes</td><td>Do not divide: it really contains more</td></tr></tbody></table>`],
 ['p', R`Real texts are a mixture. So we mix the two treatments with a number $b$ between 0 and 1.`],
 ['rule', 'Length correction', R`
$$B = 1 - b + b \cdot \frac{\text{length of the document}}{\text{average length}}$$
Use $f / B$ instead of $f$ in the curve of the last lesson. That gives
$$\frac{f \, (k_1 + 1)}{f + k_1 \cdot B}$$
$b = 0$: length is ignored. $b = 1$: full correction. The usual value is $b = 0.75$.`],
 ['ex', 'One mention in four texts', R`$k_1 = 1.2$, $b = 0.75$, average length 100 words. The word stands there once.`, [
   R`100 words: $B = 1$. Factor $2.2 / 2.2 = 1$.`,
   R`200 words: $B = 0.25 + 0.75 \times 2 = 1.75$. Factor $2.2 / (1 + 2.1) = 0.71$.`,
   R`400 words: $B = 3.25$. Factor $2.2 / (1 + 3.9) = 0.45$.`,
   R`50 words: $B = 0.625$. Factor $2.2 / (1 + 0.75) = 1.26$. A short text gets a bonus, but a limited one.`]],
 ['viz', 's09_len', 'Set one occurrence and compare b = 0 with b = 1. Then raise the occurrences to 10: does the length still matter as much?'],
 ['p', R`The length only matters inside the curve. A word that stands there 50 times is near the ceiling in a long text too. That is another advantage over the cosine, which divides the whole score.`],
 ['trap', R`Correcting twice. If you cut long pages into passages of 200 words before indexing (Unit 7 does this), all lengths are almost equal, and $b$ has nothing left to do. The opposite mistake: one field holds title, text and comments together. Then a recipe with 500 happy comments is “long” and is pushed down for its success.`],
 ['ck', { k: 'num', q: R`$b = 0.75$. A document is 3 times as long as the average. What is $B$?`, a: 2.5, l: 'B', hint: R`$1 - b + b \times 3$`, sol: R`$0.25 + 0.75 \times 3 = 0.25 + 2.25 = 2.5$.`, miss: [[3, R`That would be the full correction with $b = 1$.`], [2.25, R`You forgot $1 - b = 0.25$.`]] }],
 ['ck', { k: 'choice', q: R`An encyclopedia has articles of very different length. Its editors delete repetitions strictly, so long articles are long because the subject is large. What speaks for changing $b$?`, o: [
   [R`Raise $b$ towards 1, because the long articles would win too many searches otherwise`, false, R`They would win because they contain more, and the editors made sure of that.`],
   [R`Lower $b$, because length stands for richer content here and deserves less punishment`, true, R`This is the “rich” case. Check it with judged queries before you decide (Unit 5).`],
   [R`Leave $b$ and raise $k_1$, because $k_1$ is the setting that is responsible for length`, false, R`$k_1$ bends the count. The length enters only through $b$.`]],
   hint: R`Which row of the table describes this collection?`, sol: R`Rich texts need a small $b$, talkative ones a large $b$.` }]
]},

{ id: 'l6', lv: 3, title: 'BM25, complete and by hand', goal: 'Compute BM25 scores for a small collection and read the explanation that an engine prints.', b: [
 ['p', R`Now put the three parts together: rarity, the bent curve, and the length. The result is called <b>BM25</b> (“best match”, the 25th attempt of its authors, from the 1990s). It is the default in Lucene, Elasticsearch, OpenSearch, Solr and many others, and it is still the baseline that new methods must beat.`],
 ['rule', 'BM25', R`
$$\text{score}(q, d) = \sum_{t \text{ in } q} \ln\!\left(1 + \frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right) \cdot \frac{f_{t,d} \, (k_1 + 1)}{f_{t,d} + k_1 \left(1 - b + b \, \frac{\text{len}_d}{\text{avg}}\right)}$$
The first factor is the idf in a slightly different form (Lesson 10 explains it). Its values for our six recipes: in 1 recipe 1.54, in 2 recipes 1.03, in 3 recipes 0.69, in 5 recipes 0.24.`],
 ['ex', '“tomato soup” on six recipes', R`$k_1 = 1.2$, $b = 0.75$, average length 5. idf: tomato 0.693, soup 1.030.`, [
   R`R1 has 7 words: $B = 0.25 + 0.75 \times 7/5 = 1.30$, so $k_1 B = 1.56$.`,
   R`R1, tomato twice: $4.4 / 3.56 = 1.236$, times 0.693 gives 0.857.`,
   R`R1, soup once: $2.2 / 2.56 = 0.859$, times 1.030 gives 0.885. Sum: <b>1.742</b>.`,
   R`R3 has 5 words: $B = 1$. Soup: $1 \times 1.030 =$ <b>1.030</b>.`,
   R`R2 has 3 words: $B = 0.70$, $k_1 B = 0.84$. Tomato: $2.2 / 1.84 \times 0.693 =$ <b>0.829</b>. R4 has 5 words: <b>0.693</b>.`,
   R`Order: R1, R3, R2, R4.`]],
 ['viz', 's09_bm25', 'Check the numbers of the example. Then choose “basil tomato” and raise b to 1. Why do the first two change places?'],
 ['p', R`The program <code>lab.py index</code> prints the same numbers. Real engines can print the calculation too: in Elasticsearch, add <code>"explain": true</code> to a query. You get a tree with idf, df, N, the frequency, the length and the average. When a result looks wrong, read this tree <i>first</i>. In most cases one of the inputs is a surprise: a word was cut in a strange way, a length is far too large, or a rare misspelling has a huge idf.`],
 ['p', R`What must the index store for this? For each posting the frequency, for each document its length, for each term its df, and two numbers for the collection. That is all. Lucene even squeezes the length into one byte, so long lengths are rounded. Nobody notices.`],
 ['trap', R`Reading a score as a percentage, or comparing scores of <b>different queries</b>. A query with five rare words gives 40 points to a mediocre page. A query with one common word gives 2 points to the perfect page. So a rule like “hide everything below 5 points” deletes good answers of simple queries. Only the order inside one query has a meaning.`],
 ['ck', { k: 'num', q: R`A word has idf 3. It stands 2 times in a document that is 1.5 times as long as the average. $k_1 = 1.2$, $b = 0.75$. What does it add to the BM25 score? (2 decimal places)`, a: 3.62, l: 'points', hint: R`First $B = 0.25 + 0.75 \times 1.5$.`, sol: R`$B = 1.375$, $k_1 B = 1.65$. Factor $2 \times 2.2 / (2 + 1.65) = 4.4 / 3.65 = 1.2055$. Times 3 gives 3.62.`, miss: [[4.13, R`You left out the length: with $B = 1$ the factor is 1.375.`], [1.21, R`That is the factor. Multiply by the idf.`]] }],
 ['ck', { k: 'choice', q: R`Query “tomato”. R1 (7 words) has the word twice, R2 (3 words) once. With $b = 1$, R2 comes first (0.887 against 0.829). What is the reason?`, o: [
   [R`With $b = 1$ the word counts per length: 1 of 3 words is more than 2 of 7`, true, R`$1/3 = 0.33$ and $2/7 = 0.29$. Full correction compares shares.`],
   [R`With $b = 1$ the idf of “tomato” grows for the short document`, false, R`The idf belongs to the word and the collection, not to a document.`],
   [R`With $b = 1$ the second occurrence in R1 is not counted any more, only the first one`, false, R`It is counted. That would be the effect of $k_1 = 0$.`]],
   hint: R`Compute the share of the word in each text.`, sol: R`Full length correction means: compare the density of the word.` }]
]},

{ id: 'l7', lv: 3, title: 'Turning the knobs, and when not to', goal: 'Decide from a symptom whether k₁, b, or something entirely different must change.', b: [
 ['p', R`BM25 has two knobs. It is tempting to turn them whenever somebody complains about a result. Usually the knobs are innocent. Before you touch them, find out <b>which part</b> of the machine produced the bad order.`],
 ['rule', 'Order of the search for a cause', R`<b>1. Is the good document a candidate at all?</b> If not: analyzer, synonyms, filters, a late index.<br>
<b>2. Print the explanation</b> of the good and of the bad document. Compare line by line.<br>
<b>3. One line is odd?</b> Repair that input: field, length, frequency.<br>
<b>4. All lines are right, but the balance is wrong for many queries?</b> Now it is a question for $k_1$, $b$ or field weights.<br>
<b>5. Change, and measure on a fixed set of judged queries</b> (Unit 5). Never on the one query of the complaint.`],
 ['viz', 's09_knob', 'Sort the symptoms. Two of them cannot be healed with any knob.'],
 ['p', R`How large is the effect of tuning? The published defaults ($k_1$ between 1.2 and 2, $b$ near 0.75) are good for a wide range of collections, and the best values usually lie in a flat valley: a step of 0.1 changes almost nothing. Titles and tags are the exception. For short fields, a smaller $b$ is often better, because there a longer text is not a talkative text.`],
 ['ex', 'A complaint at a bookshop', R`“If I search for <i>birds</i>, a novel comes first, and the big bird guide is on page 3.”`, [
   R`Candidate? Yes, the guide is in the list.`,
   R`Explanation of the novel: “birds” 1 time in a description of 6 words: $B = 0.325$, a large bonus for shortness.`,
   R`Explanation of the guide: “birds” 9 times in a description of 420 words, average 60: $B = 5.5$. The factor is $9 \times 2.2 / (9 + 6.6) = 1.27$. The novel gets $2.2 / 1.39 = 1.58$.`,
   R`Nothing is broken. Short descriptions win in general. In this shop a long description shows care, so $b = 0.3$ is a good candidate: guide $B = 2.8$, factor 1.60; novel $B = 0.73$, factor 1.17.`,
   R`Now test $b$ = 0.75, 0.5 and 0.3 on 200 judged queries, and look also at queries that become <i>worse</i>.`]],
 ['p', R`A practical point: $k_1$ and $b$ can usually be changed <b>without building the index again</b>, because the index stores counts and lengths, not finished scores. This makes experiments cheap. A change of the analyzer does need a rebuild. (Some engines store finished impacts for speed, see Unit 4. There a new $b$ means new work.)`],
 ['trap', R`Tuning until the boss’s three favourite queries look good. With two knobs and three queries you will always find values that work, and they will damage thousands of queries that nobody looks at. This is overfitting. Keep a set of judged queries that you never use for tuning, only for the last test.`],
 ['ck', { k: 'choice', q: R`Someone sets $k_1 = 0$. What does the score of a document measure now?`, o: [
   [R`The sum of the idf values of the query words that are present`, true, R`The factor is $f / f = 1$ for each word in the document. Count and length vanish.`],
   [R`Nothing: every document gets the score 0, whatever words it contains`, false, R`$f (0 + 1) / (f + 0) = 1$, not 0.`],
   [R`The number of occurrences, without any ceiling`, false, R`That would be the other extreme, a very large $k_1$.`]],
   hint: R`Put $k_1 = 0$ into the factor.`, sol: R`Only presence and rarity are left. For short titles this is often quite good.` }],
 ['ck', { k: 'num', q: R`The bird guide: 9 mentions, 420 words, average 60, $k_1 = 1.2$. What is its factor with $b = 0.5$? (2 decimal places)`, a: 1.43, l: 'factor', hint: R`$420 / 60 = 7$, so $B = 0.5 + 0.5 \times 7$.`, sol: R`$B = 4$, $k_1 B = 4.8$. $9 \times 2.2 / (9 + 4.8) = 19.8 / 13.8 = 1.43$.`, miss: [[1.27, R`That is the value for $b = 0.75$.`], [1.6, R`That is the value for $b = 0.3$.`]] }]
]},

{ id: 'l8', lv: 3, title: 'Title, text and tags', goal: 'Combine several fields without paying three times for the same word.', b: [
 ['p', R`A recipe has a title, a list of ingredients, tags, and a long text. “lemon” in the title says much more than “lemon” in line 14 of the text. So we give each field a weight. The obvious way: compute BM25 for each field, multiply by the weight, and add.`],
 ['p', R`This has a hidden fault. Each field starts its <b>own</b> curve at zero. A word that stands once in the title, once in the text and once in the tags gets three times the steep first step. The ceiling, which should limit what one word can earn, is broken.`],
 ['viz', 's09_fields', 'A has only “lemon”, B has “lemon” and “cake”. Which method lets the wrong one win? Then raise the weight of the title.'],
 ['rule', 'BM25F: first together, then the curve', R`For each query word, add the counts of all fields <b>with their weights and length corrections</b>:
$$\tilde f = \sum_{\text{fields } c} w_c \cdot \frac{f_c}{B_c}$$
Then use the curve <b>once</b>: $\;\text{idf} \cdot \dfrac{\tilde f \, (k_1 + 1)}{\tilde f + k_1}$. The df counts documents with the word in <i>any</i> field.<br><br>
A weight of 5 means: one mention in the title is worth five in the text.`],
 ['ex', '“lemon cake” with a title weight of 5', R`Both words have idf 1, all fields have average length, $k_1 = 1.2$.`, [
   R`A: “lemon” in title, text and tags. $\tilde f = 5 + 1 + 1 = 7$. Points: $7 \times 2.2 / 8.2 = 1.88$.`,
   R`B: “lemon” and “cake” once each in the text. Points: $1 + 1 = 2$. B wins ✓.`,
   R`Added field by field: A gets $5 + 1 + 1 = 7$ points, B gets 2. Wrong.`,
   R`With BM25F, no title weight, however large, can give “lemon” more than 2.2 points.`]],
 ['p', R`In Elasticsearch the <code>combined_fields</code> query works in this way. The older <code>multi_match</code> offers other rules: add the fields, or take the <b>best field</b> and a small share of the others. “Best field” is good when the fields are alternatives, such as the same title in four languages. Adding first is good when the fields are parts of one text.`],
 ['p', R`The df needs care too. If each field has its own df, strange things happen: “the” is rare in titles, so “the” in a title gets a high weight. Counting over all fields together avoids this.`],
 ['trap', R`Finding weights by feeling: title 10, tags 5, text 1, because it “looks right”. Weights interact with each other. Start with a small set (title 3 to 5, others 1), measure with judged queries, and change one at a time.`],
 ['ck', { k: 'num', q: R`BM25F, $k_1 = 1.2$, all lengths average. Title weight 4, text weight 1. A word with idf 2 stands once in the title and twice in the text. How many points does it give? (2 decimal places)`, a: 3.67, l: 'points', hint: R`$\tilde f = 4 \times 1 + 1 \times 2$.`, sol: R`$\tilde f = 6$. Factor $6 \times 2.2 / 7.2 = 1.833$. Times 2 gives 3.67.`, miss: [[10.75, R`That adds two curves: $2 \times (4 \times 1 + 1.375)$. BM25F uses one curve.`], [1.83, R`That is the factor. Multiply by the idf 2.`]] }],
 ['ck', { k: 'choice', q: R`A site stores the title of each film in English, French and Hindi, in three fields. A person types the French title. Which way of combining fits best?`, o: [
   [R`The best field counts, because the three fields are alternatives for the same thing`, true, R`A film must not lose because its English title does not match.`],
   [R`Points of all fields are added, because three matches are better than one`, false, R`Then films with the same title in all languages get three times the points, for no good reason.`],
   [R`Only films that match in all three fields are shown, so that nothing wrong can appear`, false, R`Then almost no French title would be found.`]],
   hint: R`Are the fields parts of one text, or versions of it?`, sol: R`Versions: take the best. Parts: add first, then bend.` }]
]},

{ id: 'l9', lv: 3, title: 'More than words: nearness, age, popularity', goal: 'Add signals that do not come from word counts, without letting one of them take over.', b: [
 ['p', R`Two recipes have the same BM25 score for “lemon cake”. One has 4.8 stars from 9,000 people and the words side by side in the text. The other has no rating, and “lemon” is in the salad at the end. The formula cannot see the difference. We need more <b>signals</b>.`],
 ['p', R`<table class="t"><thead><tr><th>Signal</th><th>Question</th><th>Depends on the query?</th></tr></thead><tbody>
<tr><td>Nearness</td><td>How many words long is the shortest piece of text that contains all query words?</td><td>yes, needs places</td></tr>
<tr><td>Freshness</td><td>How old is the document?</td><td>no, but how much it matters does</td></tr>
<tr><td>Popularity</td><td>How many people used, rated or linked it?</td><td>no, can be stored in advance</td></tr>
<tr><td>Quality</td><td>Has it a photo, complete steps, a trusted author?</td><td>no</td></tr></tbody></table>`],
 ['rule', 'Give every signal a ceiling', R`Add bonuses with a <b>known largest value</b>, and choose that value on purpose:
$$\text{total} = \text{BM25} + w_1 \cdot \frac{n}{n + h} + w_2 \cdot 2^{-\text{age} / T} + \dots$$
Popularity $n$: half of the bonus at $n = h$, never more than $w_1$. Freshness: half of the bonus is lost in each time $T$ (the half-life).`],
 ['viz', 's09_signals', 'X fits the query, Y is famous. Add the raw number first and see what happens. Then try the other two forms.'],
 ['ex', 'News about a storm', R`Freshness bonus at most 4 points, half-life 6 hours. Report A: BM25 9, age 24 hours. Report B: BM25 7, age 1 hour.`, [
   R`A: $2^{-24/6} = 2^{-4} = 0.06$. Bonus 0.25. Total 9.25.`,
   R`B: $2^{-1/6} = 0.89$. Bonus 3.56. Total 10.56. B is first ✓.`,
   R`The same formula for “recipe for bread” would be nonsense: a good bread recipe is not worse after a day.`,
   R`So the weight, or the half-life, must depend on the <b>kind of query</b>. A sudden rise of a query in the log is a good sign that people want news.`]],
 ['p', R`Signals that do not depend on the query have a great practical advantage. They can be computed once, stored as a column (Unit 2), and even used to <b>order the documents</b> in the index, so that good ones come first. Unit 4 uses this. For web pages, one famous signal of this kind is PageRank, in Unit 6.`],
 ['p', R`Nearness is dearer: it must read the places, the largest part of the index. So engines compute it only for the best few hundred or thousand candidates. This is our first example of <b>ranking in stages</b>.`],
 ['trap', R`Adding a sixth and a seventh signal by hand. With each new weight, all others must be checked again, and nobody understands the sum any more. When you reach about five signals and have enough judged queries or clicks, let a program learn the combination. That is “learning to rank”, in Unit 5.`],
 ['ck', { k: 'num', q: R`Freshness bonus: at most 4 points, half-life 30 days. How many points does a document get that is 90 days old?`, a: 0.5, l: 'points', hint: R`How many half-lives are 90 days?`, sol: R`3 half-lives: $4 \times 2^{-3} = 4 / 8 = 0.5$.`, miss: [[1.33, R`That divides by 3. Each half-life halves the rest: 4, 2, 1, 0.5.`], [0.125, R`That is $2^{-3}$. Multiply by the 4 points.`]] }],
 ['ck', { k: 'choice', q: R`A video site adds $0.001 \times$ (number of views) to the BM25 score. Typical BM25 scores are 5 to 20, and views go up to 2 billion. What will people see?`, o: [
   [R`A gentle push for popular videos, because the factor 0.001 is very small`, false, R`$0.001 \times 2$ billion is 2 million points against 20.`],
   [R`The same famous videos for nearly every query in which one of their words occurs`, true, R`The unlimited signal drowns the text score. A ceiling or a logarithm prevents this.`],
   [R`Mostly new videos, because their number of views is still growing quickly`, false, R`New videos have few views and get the smallest bonus.`]],
   hint: R`Compute the bonus of a video with 100 million views.`, sol: R`A signal without a ceiling will sooner or later decide alone.` }]
]},

{ id: 'l10', lv: 4, title: 'Where the rarity weight comes from', goal: 'Derive the idf from the chance that a document is relevant, and name the assumptions.', b: [
 ['p', R`Until now, the idf was a good idea with a logarithm. Can it be <b>derived</b>? Start from the goal. We want to show documents in the order of the chance that they are relevant to this person. (Under simple assumptions, this order is the best possible one. This is called the probability ranking principle.)`],
 ['p', R`We cannot know the chance directly. But we can ask how it <b>changes</b> when we look at the words of the document. The tool is Bayes’ rule in the form of odds. Odds are “chance for” divided by “chance against”.`],
 ['ex', 'The derivation', R`$x_t$ is 1 if the document contains query word $t$, else 0. Let $p_t$ be the chance that a <i>relevant</i> document contains $t$, and $q_t$ the same for a document that is <i>not relevant</i>.`, [
   R`Bayes: odds after looking = odds before $\times \; \dfrac{P(\text{words} \mid \text{relevant})}{P(\text{words} \mid \text{not relevant})}$. The odds before are the same for all documents, so ignore them.`,
   R`Assume that the words appear <b>independently</b> of each other in each of the two groups. Then the fraction is a product: for each word present a factor $\dfrac{p_t}{q_t}$, for each word absent a factor $\dfrac{1 - p_t}{1 - q_t}$.`,
   R`Divide everything by the product of $\dfrac{1 - p_t}{1 - q_t}$ over <b>all</b> query words. That is a constant for this query, so the order stays. Now absent words give 1, and present words give $\dfrac{p_t (1 - q_t)}{q_t (1 - p_t)}$.`,
   R`Take the logarithm. A product becomes a sum, and the order stays: score $= \displaystyle\sum_{t \text{ present}} \ln \frac{p_t (1 - q_t)}{q_t (1 - p_t)}$.`,
   R`What do we know? Almost all documents are not relevant, so $q_t \approx \text{df}_t / N$. About $p_t$ we know nothing, so take 0.5. Then the weight is $\ln \dfrac{1 - q_t}{q_t} = \ln \dfrac{N - \text{df}_t}{\text{df}_t}$. That is an idf ✓.`]],
 ['viz', 's09_odds', 'Leave the first slider at 50 and move the second. Then make a word equally frequent in both groups.'],
 ['rule', 'The forms you meet in practice', R`$\ln \dfrac{N - \text{df} + 0.5}{\text{df} + 0.5}$: the derived weight. The 0.5 keeps it finite for df = 0 and df = N.<br><br>
$\ln\!\left(1 + \dfrac{N - \text{df} + 0.5}{\text{df} + 0.5}\right)$: Lucene. The “1 +” keeps it <b>positive</b> for words in more than half of the documents.<br><br>
For rare words, both are nearly $\ln (N / \text{df})$.`],
 ['p', R`The derivation gives more than an old formula. If you <b>do</b> know some relevant documents, you can estimate $p_t$. Suppose 10 documents are judged relevant, 8 of them contain a word, and the word is in 1,000 of a million documents. Instead of 6.9, the weight becomes 8.1. And words that are frequent in relevant documents but were <i>not</i> in the query can be added to it. That is <b>relevance feedback</b>. When a machine simply assumes that its own first ten results are relevant, it is called pseudo-relevance feedback. It helps on average, and makes bad queries worse.`],
 ['trap', R`Forgetting the assumption of independence. “new” and “york” do not appear independently. Counting both fully counts the same evidence twice. In practice the order is still good, because the error is similar for all documents. For fixed phrases, index the phrase as one more term.`],
 ['ck', { k: 'num', q: R`$p = 0.5$, and 1 percent of the other documents contain the word, so $q = 0.01$. What is the weight $\ln \dfrac{p(1-q)}{q(1-p)}$? (2 decimal places)`, a: 4.6, l: 'weight', hint: R`The two values 0.5 cancel.`, sol: R`$\ln (0.99 / 0.01) = \ln 99 = 4.595 \approx 4.60$.`, miss: [[99, R`That is the factor for the odds. Take the logarithm.`], [3.91, R`That is $\ln 50$, the first part $\ln (p/q)$. The absent case also counts: a document without the word loses.`]] }],
 ['ck', { k: 'choice', q: R`A word is in 80 percent of all documents. The form without “1 +” gives $\ln (0.2 / 0.8) = -1.39$. Why does the derivation give a negative weight here?`, o: [
   [R`With $p = 0.5$ we claimed that relevant documents contain the word <i>less</i> often than others`, true, R`$p = 0.5$ is smaller than $q = 0.8$. The assumption about $p$ is wrong for frequent words.`],
   [R`The logarithm is not defined for words that are in more than half of the documents`, false, R`It is defined as long as the fraction is positive. The value is just below zero.`],
   [R`Words that are in many documents make those documents less relevant for people`, false, R`Nothing in the world says that. It is an effect of the guessed $p$.`]],
   hint: R`Compare $p$ and $q$.`, sol: R`A person who types a word wants it, so $p$ should be at least $q$. The “1 +” is a simple repair.` }]
]},

{ id: 'l11', lv: 4, title: 'Why the curve bends', goal: 'Explain saturation with a model of two kinds of documents, and judge how far BM25 can be trusted.', b: [
 ['p', R`The last lesson looked only at “present or absent”. Now the count. Why should the weight grow with $f$, and why should it stop? Stephen Robertson and Stephen Walker found an answer in 1994, with a small story about how texts are written.`],
 ['p', R`Take the word “saffron”. There are two kinds of texts. Some are really <b>about</b> saffron. They mention it often, on average say 6 times. The others mention it in passing, on average 0.5 times. We cannot see which kind a text is. We see only the count, and we guess the kind from it.`],
 ['rule', 'The two-group model', R`Hidden: is the text <i>about</i> the word (“elite”) or not? The count follows a Poisson distribution, with mean $\lambda$ for texts about it and $\mu$ for the others, $\lambda > \mu$.<br><br>
Relevance depends only on the <b>hidden kind</b>, not on the count. The weight of a count $f$ is again the logarithm of a ratio of chances.<br><br>
It follows: weight 0 for $f = 0$; it <b>grows</b> with $f$; and it has a <b>ceiling</b>, the weight you would give if you <i>knew</i> that the text is about the word.`],
 ['viz', 's09_poisson', 'Move the average number of mentions. What happens to the ceiling, and how quickly is it reached?'],
 ['ex', 'Why must there be a ceiling?', R`70 percent of the relevant texts are about the word ($p = 0.7$), and 1 percent of the others ($q = 0.01$).`, [
   R`After 12 mentions we are practically sure: this text is about saffron.`,
   R`After 40 mentions we are still sure. There is nothing more to learn.`,
   R`But “about saffron” is not the same as “relevant”. The most it can give is $\ln \dfrac{0.7 \times 0.99}{0.01 \times 0.3} = 5.44$.`,
   R`That is exactly the weight from Lesson 10, with “is about it” in place of “contains it”. (The figure shows 5.43, because a text without any mention could, very rarely, still be about it.)`]],
 ['p', R`The exact formula has four unknown numbers for each word. Nobody can estimate them for three million words. So the authors looked at the shape: zero at zero, growing, a ceiling near the idf. The simplest curve with these properties is $f / (f + k_1)$. They took it, tested it, and it worked better than the exact model with badly estimated numbers. The length correction comes from the same story: in a longer text, all averages are larger, so the count must be made comparable first.`],
 ['p', R`The figure shows that the approximation is not perfect. The true curve can start slowly: one mention may still be “in passing”, and only the second or third convinces. BM25 always gives the largest step to the first mention.`],
 ['p', R`There is another respected road. <b>Language models</b> ask: how likely is it that an author of <i>this</i> document would write this query? One needs smoothing, so that a missing word does not give chance 0. The result contains the same three parts in other clothes: a count that bends, a weight for rarity, a length correction. In tests the two are close. That two different stories lead to the same shape is a good reason to trust the shape.`],
 ['trap', R`Believing that a better derivation will solve everything. All these formulas see only <b>which words</b> stand in the text. They cannot know that “cheap” and “inexpensive” are the same, that “without nuts” excludes, or that a page is a lie. BM25 is an excellent <b>first filter</b>. The next units add speed, a way to measure, learning from people, and meaning.`],
 ['ck', { k: 'num', q: R`60 percent of the relevant texts are about a word ($p = 0.6$), and 2 percent of the others ($q = 0.02$). What is the ceiling of its weight, $\ln \dfrac{p(1-q)}{q(1-p)}$? (2 decimal places)`, a: 4.3, l: 'weight', hint: R`$0.6 \times 0.98 / (0.02 \times 0.4)$`, sol: R`$0.588 / 0.008 = 73.5$ and $\ln 73.5 = 4.297 \approx 4.30$.`, miss: [[73.5, R`Take the logarithm.`], [3.4, R`That is $\ln (0.6/0.02) = \ln 30$. The absent part is missing.`]] }],
 ['ck', { k: 'choice', q: R`Which assumption of the model is responsible for the ceiling?`, o: [
   [R`That the words of a text appear independently of each other`, false, R`That lets us add the weights of different words. It has nothing to do with the ceiling.`],
   [R`That relevance depends on the hidden kind of the text, and the count only reveals it`, true, R`Once the kind is certain, more mentions cannot say anything new.`],
   [R`That long texts have larger averages than short texts, whatever they are about`, false, R`That explains the length correction.`]],
   hint: R`What do we learn from mention number 41?`, sol: R`The count is evidence for something hidden. Evidence can make you sure, but not more than sure.` }]
]}
],
practice: [
 [1, R`A library catalogue has 10,000 books. “history” is in 5,000 descriptions, “volcano” in 100. Compute both idf values with $\ln (N / \text{df})$. How many mentions of “history” are worth one mention of “volcano” with $\text{tf} \times \text{idf}$?`, R`$\ln 2 = 0.69$, $\ln 100 = 4.61$.`, R`history: $\ln 2 = 0.69$. volcano: $\ln 100 = 4.61$. $4.605 / 0.693 = 6.6$, so seven mentions of “history” outweigh one “volcano”. With BM25 this could never happen: “history” can reach at most $2.2 \times 0.69 = 1.52$. That is one good reason for the ceiling.`],
 [2, R`Three weather messages: A “storm warning storm coast”, B “coast walk”, C “storm at the harbour”. Rank them for “storm coast” with $\text{tf} \times \ln (N/\text{df})$. Then say which message should be second in your opinion.`, R`$N = 3$, and both words are in two messages.`, R`Both idf values are $\ln (3/2) = 0.405$. A: $3 \times 0.405 = 1.22$. B: 0.41, C: 0.41. A is first, and the other two tie. Which one is better cannot be decided by these numbers. BM25 would prefer B, because it is shorter (2 words against 4). For a person who fears a storm, C is clearly better. The words do not carry this: it needs the kind of query, or clicks from earlier people.`],
 [2, R`With $k_1 = 1.2$ and average length: how many mentions are needed to reach 90 percent of the ceiling? And in general, for any $k_1$?`, R`Solve $f / (f + k_1) = 0.9$.`, R`$f = 0.9 f + 0.9 k_1$, so $0.1 f = 0.9 k_1$ and $f = 9 k_1$. For $k_1 = 1.2$ that is 10.8, so 11 mentions. For half of the ceiling, $f = k_1$. This gives a feeling for $k_1$: it is the number of mentions at which half of the possible weight is reached.`],
 [2, R`Compute BM25 for “basil tomato” for R1 and R4, once with $b = 0.75$ and once with $b = 1$. idf: basil 1.030, tomato 0.693. R1 has 7 words (tomato twice, basil once), R4 has 5 (each once). Average 5.`, R`For R4, $B = 1$ in both cases.`, R`R4: both factors are 1: $1.030 + 0.693 = 1.723$, for both values of $b$.<br>R1 with $b = 0.75$: $k_1 B = 1.56$. tomato $4.4 / 3.56 \times 0.693 = 0.857$, basil $2.2 / 2.56 \times 1.030 = 0.885$. Sum 1.742: R1 is first, by a hair.<br>R1 with $b = 1$: $k_1 B = 1.68$. tomato $4.4 / 3.68 \times 0.693 = 0.829$, basil $2.2 / 2.68 \times 1.030 = 0.845$. Sum 1.674: now R4 is first.<br>The lesson: when two scores are this close, the order is an accident of the settings. Do not explain such a difference to a customer as if it meant something.`],
 [3, R`A hotel site sorts badly for “quiet hotel with pool”. The explanation of the first result says: quiet 0.4, hotel 0.0, with 0.0, pool 0.6, Quiet (field name) 7.9. The hotel is called “Quiet Nights” and stands at a motorway. Find the cause and propose two repairs.`, R`Why is the weight in the field “name” so large?`, R`The field “name” has its own df, and “quiet” is very rare in names. So the idf is huge there, and the field starts its own curve. A name is also not a description: “Quiet Nights” is not evidence of quiet.<br>Repairs: (1) use one common df and one curve for all fields (BM25F), with a moderate weight for the name. (2) Treat the name only as a target of queries that look like a name (“quiet nights hotel”), with the best-field rule or a separate query. (3) Better data: “quiet” can be a property measured from reviews, used as a filter or signal. A weak answer lowers the weight of the name to 0, and then nobody finds a hotel by its name.`],
 [3, R`You plan a search over leaflets for medicines. Fields: name, active substance, uses, side effects. A patient types “headache”. With all fields added, what goes wrong, and what do you build instead?`, R`In which field does “headache” stand most often?`, R`“headache” is among the side effects of hundreds of medicines, so the results would show medicines that <i>cause</i> headaches. The bag of words does not know the role of the word. The fields do know it. For symptoms, search the field “uses” with a high weight, and give “side effects” weight 0 by default. Show a second, clearly labelled group: “may cause headache”. For exact names and substances, search the first two fields. In a medical product, a wrong first result is dangerous, so test this group of queries by hand and with an expert. The general rule: a field is a promise about meaning. Use it before you tune numbers.`],
 [3, R`A seller hides the text “bike helmet bike helmet …” 500 times in a product page. The idf of both words is 4. Compare his score with an honest page that has each word twice, both of average length by assumption, $k_1 = 1.2$. What else limits or helps him?`, R`Use the ceiling for the 500 mentions.`, R`Honest: $2 \times 4 \times 1.375 = 11.0$. Spam: nearly the ceiling, $2 \times 4 \times 2.195 = 17.6$. So he still wins by 60 percent. The curve limits the damage but does not remove it.<br>The length helps us: 1,000 extra words make the page, say, 10 times the average: $B = 7.75$, factor $500 \times 2.2 / (500 + 9.3) = 2.16$. Almost no effect, because 500 is so large. So length does not stop him either.<br>What works: a lower $k_1$ for this field, a limit for the counted mentions, comparing the text with normal language (nobody writes one word in every second place), and the behaviour of buyers. Formulas on the words alone cannot win against people who write for the formula.`],
 [4, R`Show that a common factor in all word weights never changes the order of a pure text score, but does change it when a bonus is added. Then write the plan for an update of an engine that drops the factor $(k_1 + 1)$.`, R`Compare two documents: $s_1 > s_2$, and then with $c \cdot s$.`, R`Let $c > 0$. If $s_1 > s_2$, then $c s_1 > c s_2$: same order. With a bonus: $s_1 + g_1 > s_2 + g_2$ means $s_1 - s_2 > g_2 - g_1$. After the change it is $s_1 - s_2 > (g_2 - g_1)/c$. For $c = 1/2.2$ the bonus difference counts 2.2 times as much. Orders can change.<br>Example: $s = 11$ and 10, bonus 0 and 0.8. Before: 11 against 10.8. After: 5 against $4.55 + 0.8 = 5.35$. The other document is first.<br>Plan: (1) list all places that use a raw score: bonuses, limits such as “score above 5”, features of a learned ranker, alarms. (2) Divide the bonuses by 2.2, or multiply the text score by 2.2 again. (3) Run both versions side by side on logged queries and compare the first ten results; the expected difference is zero. (4) Then remove the raw limits, since they were a mistake anyway.`],
 [4, R`Two words with weights $i_1 \ge i_2$ (idf). For which values can a document that has only the first word, however often, beat a document that has both words once (average lengths)? What does this mean for a query with one very rare and one common word, and how would you force “both words first”?`, R`The ceiling of the first word is $(k_1 + 1) \, i_1$.`, R`The one-word document stays below $(k_1 + 1) i_1$. The other has $i_1 + i_2$. So it can win only if $(k_1 + 1) i_1 > i_1 + i_2$, that is $k_1 i_1 > i_2$. With $k_1 = 1.2$ and $i_1 \ge i_2$ this is <b>always</b> true: many mentions of the stronger word can win. How many are needed? For $i_1 = i_2$: 13, because 12 mentions give exactly a tie ($2.2 \times 12 / 13.2 = 2$). For $i_1 = 8$, $i_2 = 1$: we need $17.6 f / (f + 1.2) > 9$, so $f > 1.26$: two mentions are enough.<br>Meaning: for “saffron easy”, a page with “saffron” twice beats a page with both. That may even be right, since “easy” says little.<br>To force coverage: sort first by the number of matched words, or use tiers as in Unit 1 (all words first, then wider), or give a bonus for full coverage. Each has a price: with “cake without sugar please”, the word “please” would decide the first tier. So force it only for the words with a high weight.`],
 [4, R`Pseudo-relevance feedback adds words from the first ten results to the query. Describe one query where this helps, one where it does harm, and a rule that decides per query whether to use it. Which cost does it add?`, R`What happens if the first ten results are wrong?`, R`Helps: “car repair” finds pages that also say “garage”, “brake”, “workshop”. Added with small weights, they find pages that never say “repair”.<br>Harm: “jaguar speed” where eight of the first ten pages are about the car. The added words “engine” and “horsepower” push the animal out completely. The error feeds itself: this is called query drift.<br>A rule: use it only if the first results agree with each other (their words are similar) and clearly differ from the average of the collection. If the first ten are a mixture, leave the query alone. Limit the weight of the added words, for example to 30 percent of the total, and always keep the original words.<br>Cost: two searches one after the other, and the second has 20 to 50 words instead of 3. With the methods of Unit 4, long queries are much slower. So it is often used for difficult queries only, or in advance: compute the expansions for frequent queries at night, and store them.`]
] });
}
