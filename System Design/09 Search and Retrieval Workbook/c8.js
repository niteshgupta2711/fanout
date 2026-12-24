{
COURSE.push({ id: 'c8', num: '8', title: 'Helping people ask', blurb: 'The best index is useless if the question is wrong. Understand a query, finish it while it is typed, repair it, suggest the next one, and remember the last ones. Then design two complete search systems.', lessons: [

{ id: 'l1', lv: 1, title: 'What was typed is not what was meant', goal: 'Name the stations between the search box and the index, and say what must never be lost.', b: [
 ['p', R`Somebody types “  Quick VEG lasagna under 30 min”. For the index of Unit 1 this is a list of six words. “under” and “min” stand in almost no recipe. “VEG” is not the word that cooks write. “30” is a number and not a word. A person understands the wish at once. Our engine needs some help first.`],
 ['p', R`The part of the program between the search box and the index is called <b>query understanding</b>. It is not magic. It is a row of small stations, and each of them does one modest thing.`],
 ['rule', 'The stations', R`<b>1. Keep the raw text.</b> Always, unchanged, to the end.<br>
<b>2. Clean up</b> with the same analyzer as the documents.<br>
<b>3. Find conditions</b>: “under 30 min” becomes a filter.<br>
<b>4. Repair</b> what is surely a mistake.<br>
<b>5. Add</b> other words for the same thing.<br>
<b>6. Build the request</b>: what is required, what only adds points, what is forbidden.<br><br>
Not every query passes every station. A part number should pass almost none.`],
 ['viz', 's09_pipe', 'Go through the four queries. Which station is dangerous for which query?'],
 ['an', R`Think of an interpreter at a doctor’s. She may translate “tummy” as “stomach”. She may ask back. She may never leave out the word “not”, and if she guesses, she must say so. The patient’s own words stay in the file.`],
 ['p', R`Two things must survive every station. First, <b>orders</b>: a minus, quotation marks, a filter, the rights of the person. If a program cleans “cake -nuts” into “cake nuts”, somebody with an allergy gets the opposite of what he asked for. If you cannot support a sign, refuse it visibly. Do not swallow it.`],
 ['p', R`Second, the <b>origin</b>. Mark each word of the final request: typed, repaired, added. Then the ranking can give less weight to guesses, the page can say “results for <i>chocolate</i>”, and you can find out later which station did the damage.`],
 ['trap', R`Doing everything for every query, because each station is “only 5 ms”. A cheap literal search answers most queries well. Spend more only when it helps: if the literal search gives few or weak results, <b>then</b> try repairs and additions, within a fixed number of extra searches and a fixed time.`],
 ['ck', { k: 'choice', q: R`Your repair station changes “-gluten” into “gluten”, because it removes signs. What is the worst effect?`, o: [
   [R`The query gets a little slower, since the word must be cleaned first`, false, R`Removing a sign costs nothing measurable.`],
   [R`People who wanted recipes without gluten now see those with gluten first`, true, R`An order was turned into its opposite, and nobody was told.`],
   [R`The word “gluten” is then missing from the statistics that are made from the log`, false, R`That would be a small loss. The harm is on the page.`]],
   hint: R`What did the minus mean?`, sol: R`Preserve constraints or refuse them. Never lose them silently.` }],
 ['ck', { k: 'num', q: R`The literal search takes 25 ms. Only if it finds fewer than 5 results (12 percent of the queries), two more variants are tried one after the other, 25 ms each. What is the average time in ms?`, a: 31, l: 'ms', hint: R`$25 + 0.12 \times 50$`, sol: R`$25 + 6 = 31$ ms. Running all three always would cost 75 ms one after the other.`, miss: [[75, R`The variants run only for 12 percent of the queries.`]] }]
]},

{ id: 'l2', lv: 2, title: 'Other words for the same thing', goal: 'Build synonyms into a query without destroying its structure, and decide which rules are safe.', b: [
 ['p', R`A shop sells “trainers”. Half of the customers type “sneakers” and find nothing. A single line in a list, “sneakers = trainers”, would earn more than a month of work on the ranking. So lists of synonyms are popular. They are also a common way to ruin a search.`],
 ['rule', 'Form and direction', R`<b>A group for each thing.</b> “sneakers red” becomes (sneakers OR trainers) AND red. Never one flat list sneakers OR trainers OR red: then one word is enough.<br><br>
<b>Direction.</b> “poultry” may also find chicken. “chicken” must not find all poultry: somebody would get duck. Only true equals go in both directions.<br><br>
<b>Less weight</b> for the added word, and score the group as <b>one</b> word: take its best member, or treat all as a single word with a common list.`],
 ['viz', 's09_syn', 'Compare “flat OR” with “a group for each word”. Then try the bad rules in the third question.'],
 ['ex', 'Why the group must count as one word', R`“sneakers” stands in 40 products, “trainers” in 12,000. The site has 100,000 products.`, [
   R`Unit 3: rare words get high weights. $\ln(100{,}000/40) = 7.8$, and $\ln(100{,}000/12{,}000) = 2.1$ (the simple idf).`,
   R`Scored separately, a product with the word “sneakers” gets almost four times the points, only because our authors rarely use it.`,
   R`But for the customer, both words are the same thing. The group stands in about 12,000 products, so it should get 2.1, whichever word appears.`,
   R`Search engines have a special kind of query for this. In Lucene it is called <code>SynonymQuery</code>.`]],
 ['p', R`<b>When</b> are synonyms added: at indexing or at the question? At indexing makes questions fast, but each change of the list means indexing everything again, and the index grows. At the question, a new rule works at once, and you can see it in the request. Start with the question.`],
 ['p', R`Where do rules come from? From people who know the field (shops, medicine, law). From logs: people who typed “sneakers”, found nothing, and typed “trainers” right afterwards. And from language models, which are good at proposing. In every case, somebody or something must <b>check</b>. A rule changes thousands of queries that nobody looks at.`],
 ['p', R`The same station also handles <b>words that belong together</b>. “ice cream” is not ice and cream. “new york pizza” has a place in it. “coffeetable” should be cut in two. One counts in the texts and in the log: if “ice cream” appears far more often than “ice” and “cream” would by chance, it is a unit. Then ask for it as a phrase, or give points for closeness.`],
 ['trap', R`Synonyms from vectors. “hot” and “cold”, “left” and “right”, “iPhone” and “Samsung” have very near vectors, because they stand in the same kinds of sentences. They are not the same. Nearness proposes; it does not prove.`],
 ['ck', { k: 'choice', q: R`Which rule may work in <b>both</b> directions?`, o: [
   [R`laptop = notebook, in a shop that sells computers and no paper`, true, R`In this shop, both words mean the same thing. In a shop for schools it would be a disaster.`],
   [R`fruit = apple, in a shop for food with many kinds of fruit`, false, R`An apple is a fruit, but a fruit is not always an apple. One direction only.`],
   [R`printer = ink, in a shop for offices with both kinds of goods`, false, R`People buy them together. That is a relation, not the same thing.`]],
   hint: R`Can you always exchange the two words without changing the wish?`, sol: R`Same meaning in this collection: both ways. Wider and narrower: one way. Only related: not at all (perhaps as a suggestion, Lesson 11).` }],
 ['ck', { k: 'num', q: R`Word A stands in 300 documents, its synonym B in 500, and 100 documents contain both. In how many documents does the group (A OR B) stand?`, a: 700, l: 'documents', hint: R`Do not count the 100 twice.`, sol: R`$300 + 500 - 100 = 700$. This number belongs into the idf of the group.`, miss: [[800, R`The 100 common documents were counted twice.`]] }]
]},

{ id: 'l3', lv: 1, title: 'Finishing the sentence', goal: 'Find all phrases with a given beginning in a sorted list, and explain why filtering an old answer is wrong.', b: [
 ['p', R`You type “le” and the box already offers “lemon cake”. You save eight letters. More important: the suggestion has no typing mistakes, and it exists. Every good suggestion is a repair that is never needed. This is called <b>autocomplete</b>.`],
 ['p', R`What is suggested? Not documents, but <b>phrases</b> or <b>things</b>: names of recipes, categories, frequent questions. Write down for each its text, a weight, an identity, and what happens when it is chosen. Two different cooks with the same name are two suggestions with the same text.`],
 ['rule', 'A beginning is a range', R`Sort the phrases by the alphabet. All phrases that begin with “lem” stand <b>next to each other</b>. Two binary searches find the first and the last. From this range, take the ones with the largest weights.`],
 ['viz', 's09_prefix', 'Type “lemon” letter by letter. Watch the last two columns: when does filtering the first five go wrong?'],
 ['p', R`The figure also shows a popular mistake. The browser has five suggestions for “l”. The person types “le”. Why ask the server again? Just remove what does not fit. But the five were the best of <b>all</b> phrases with “l”. The best ones for “lemon” may have been in place 9 or 14, and were never sent. <b>A cut list is not an answer to a longer question.</b> Only if the list was complete (“3 of 3”) may you filter it.`],
 ['ex', 'How large is the range?', R`3 million phrases.`, [
   R`Finding the range: $\log_2(3{,}000{,}000) \approx 22$ steps, two times. A few microseconds.`,
   R`For “lemon ca”, the range has perhaps 40 phrases. Look at all of them. Done.`,
   R`For “l”, it has perhaps 120,000. Reading and sorting them for each first letter of each person is too much.`,
   R`Remedy: for the few hundred short beginnings, store the best 10 in advance. The next lesson does it more cleverly.`]],
 ['p', R`And the weight? “How often was it chosen in the last weeks” is better than “how often does it exist”. But be careful: what stands at the top is chosen more often <i>because</i> it stands at the top. This is the position bias of Unit 5, and here it is even stronger, since people hardly read beyond the third line.`],
 ['trap', R`Taking every query from the log as a suggestion. People type names of neighbours, telephone numbers, insults and passwords into the wrong box. If you show them to others, you publish them. For the beginning: only names from your own catalogue. Lesson 11 explains what must be checked before more is allowed.`],
 ['ck', { k: 'num', q: R`The server sent the best 5 for “s”: soup 90, salad 80, stew 70, sushi 60, sauce 50. The complete list also contains: salmon 45, salsa 40, samosa 10. The person types “sal”. How many right suggestions (of the best 5 for “sal”) are missing if you only filter the old five?`, a: 2, l: 'missing', hint: R`Which phrases begin with “sal”?`, sol: R`Right: salad, salmon, salsa. After filtering: only salad. Two are missing.` }],
 ['ck', { k: 'choice', q: R`When may the browser filter an old list and not ask the server?`, o: [
   [R`When the server said that the old list contained all phrases with that beginning`, true, R`Then every longer beginning is a part of it.`],
   [R`When the new beginning is only one single letter longer than the old one`, false, R`One letter is enough to lose good suggestions.`],
   [R`When the old list was loaded less than a second ago and is still fresh`, false, R`Fresh, but cut. Age is not the problem.`]],
   hint: R`What was thrown away by the server?`, sol: R`Complete lists can be filtered. Cut lists cannot.` }]
]},

{ id: 'l4', lv: 3, title: 'A tree that knows its best leaf', goal: 'Find the best k completions without looking at all of them.', b: [
 ['p', R`120,000 phrases begin with “l”, and we want five. A sorted list finds them all and then has to search among them. Can the structure itself show the way to the best ones?`],
 ['p', R`In Unit 2 the dictionary was a small machine that reads letters. Its simplest form is a <b>trie</b>: a tree in which each step is a letter, and common beginnings share their path. The FST is its compressed relative and also shares common endings. Now add one number to each node: the <b>largest weight of any phrase below it</b>.`],
 ['viz', 's09_trie', 'Go step by step. The orange node is opened now. Why is “bean” found only after “bread”?'],
 ['rule', 'Best first', R`Walk to the node of the typed beginning. Put it into a queue that is ordered by the largest weight below.<br>
Repeat: take out the heaviest entry. If it is a complete phrase, <b>give it out</b>. If not, put its children into the queue.<br>
Stop after $k$ phrases.<br><br>
It is correct because the number of a node is an <b>upper limit</b>: nothing below can be heavier. When a phrase comes out, everything that still waits is lighter or equal.`],
 ['p', R`You know this thought: MaxScore and WAND in Unit 4 skip documents because an upper limit says that they cannot win. The work now depends on $k$ and the length of the phrases, and hardly on the size of the range.`],
 ['p', R`The other way is to store the finished list: at each node the best 10. Then an answer is one lookup. The price is memory and changes. In our lab, 144 phrases have 646 different beginnings, and storing the best 5 for each needs 1,022 entries. If a phrase disappears, each of its beginnings needs a new fifth entry, which is not stored there. So lists are stored only for <b>short, busy beginnings</b>, and are built new, never repaired.`],
 ['ex', 'Which one?', R`3 million phrases of 24 letters on average.`, [
   R`A list at <b>every</b> beginning: perhaps 20 million nodes × up to 10 numbers of 4 bytes: up to 800 MB. Most nodes have only one phrase below.`,
   R`Only for beginnings with more than 1,000 phrases below: some thousand nodes × 40 bytes: less than 1 MB.`,
   R`All others: best first, or read the short range.`,
   R`The FST with weights itself: often 5 to 10 bytes per phrase, here 15 to 30 MB. It fits into the cache of the processor nearly.`]],
 ['p', R`<b>And mistakes?</b> “lemn” should still show “lemon cake”. Walk through the tree with an allowance: at each node, remember which numbers of mistakes are still possible, and leave a branch when more than one would be needed. Lesson 8 shows the machine behind it. For short beginnings switch it off: with one mistake, “le” fits half of the dictionary.`],
 ['trap', R`Building the letters from bytes. “é” has two bytes in UTF-8, and a tree of bytes can stop in the middle of a letter. The walk still works, but counting “one mistake” in bytes makes “cafe” and “café” two steps apart. Clean up first (accents, case) and count in letters.`],
 ['ck', { k: 'choice', q: R`In the figure with the beginning “b”, two suggestions are wanted. Which node is <b>never</b> opened or given out?`, o: [
   [R`“br”, because it stands beside the heaviest branch`, false, R`“bread” (80) is the second result.`],
   [R`“bee”, because its child “beet” is very light`, false, R`Its largest weight is 90. It leads to the first result.`],
   [R`“bea”, because its limit of 70 is lower than both results`, true, R`It waits in the queue with 70. After 90 and 80 have come out, we stop.`]],
   hint: R`Results: beef 90, bread 80.`, sol: R`A waiting node costs nothing. That is the gain.` }],
 ['ck', { k: 'num', q: R`Waiting in the queue: node X (limit 55), phrase “lentil soup” (70), node Y (limit 85), phrase “lemon tart” (62). Y is opened and has only two children: the phrases 58 and 85. How many phrases are given out before node X must be opened?`, a: 4, l: 'phrases', hint: R`Sort: 85, 70, 62, 58, then 55.`, sol: R`85, 70, 62, 58: four phrases are heavier than 55. Only then is X interesting.` }]
]},

{ id: 'l5', lv: 2, title: 'Fingers are faster than networks', goal: 'Control the requests of a search box, and show only what belongs to the present text.', b: [
 ['p', R`The index answers in one millisecond. And still the box feels bad: suggestions jump, belong to an old text, or come too late. The hard part of autocomplete is in the <b>browser</b>.`],
 ['p', R`The first problem: answers <b>overtake</b> each other. Each letter sends a request, each request takes its own way. An old answer can arrive last.`],
 ['viz', 's09_race', 'Look at all three scenes. Why is comparing the text not quite enough?'],
 ['rule', 'Rules for the box', R`<b>Letters at once.</b> Never let typing wait for the network.<br>
<b>Wait for a pause</b> (debounce) of about 100 to 200 ms before asking.<br>
<b>Number each change</b> of the box, also deletions. Show an answer only if its number is the newest.<br>
<b>Cancel</b> old requests, if the browser can. This saves work, but it is no guarantee. The number is.<br>
<b>Keep</b> answers for some minutes in a small, limited cache.<br>
<b>Failed</b> is not <b>empty</b>. Enter must always work.`],
 ['viz', 's09_debounce', 'Find a waiting time that gives at most 4 requests for ten letters. How late are the last suggestions then?'],
 ['ex', 'What the person feels', R`Pause 150 ms, network 40 ms, server 5 ms, drawing 15 ms.`, [
   R`From the last letter to the picture: $150 + 40 + 5 + 15 = 210$ ms.`,
   R`The server has 2 percent of it. Making it twice as fast changes nothing.`,
   R`Shorter pause (80 ms): 140 ms, but perhaps 7 requests per word and not 4.`,
   R`So measure <b>from the last letter to the picture</b>, in the browser, and for the slowest 5 percent, too.`]],
 ['p', R`The second problem: <b>the list changes while you choose</b>. You go down with the arrow key to line 3, a new list arrives, and Enter opens something else. So remember the marked suggestion by its <b>identity</b>, not by its line. If it is gone, mark nothing.`],
 ['p', R`The third: not everybody uses eyes and a mouse. The arrow keys move the mark, Enter takes the marked one or searches for the text if nothing is marked, Escape closes the list. The keyboard focus stays in the box, and the program tells screen readers which line is marked. The web standard for this is the <b>combobox</b> pattern of the W3C. And when somebody writes Chinese or Japanese, several keys together form one sign: wait until it is finished before you search or accept Enter.`],
 ['trap', R`Sending failed requests again automatically. The network has a hiccup, the person has typed five more letters, and the browser now repeats five old questions that nobody needs. Repeat only the newest, at most once.`],
 ['ck', { k: 'choice', q: R`The box went through “ri”, “rice”, and back to “ri”. Then the first request for “ri” arrives. It was made with number 7, the box has number 9. What do you do?`, o: [
   [R`Show it, because its text is the same as in the box now`, false, R`It belongs to an older state. Request 9 is on its way and may differ (another language, other rights, other version).`],
   [R`Do not show it. It may go into the cache under its own conditions`, true, R`The number decides about the screen. The cache decides by its own key and age.`],
   [R`Show it at once and cancel request 9, since the answer is already there`, false, R`Then an older state wins against a newer one.`]],
   hint: R`Which state does the answer belong to?`, sol: R`Identity of the request, not equality of the text.` }],
 ['ck', { k: 'num', q: R`300 searches per second. Each has 9 letters on average. Without waiting, each letter is a request. With waiting, 4 requests per search remain, and half of them are answered by a cache in the browser or near the people. How many requests per second reach your service?`, a: 600, l: 'requests/s', hint: R`$300 \times 4 / 2$`, sol: R`600, compared with 2,700 without both measures.`, miss: [[1200, R`Half of them are answered by caches.`]] }]
]},

{ id: 'l6', lv: 4, title: 'Suggestions as a product', goal: 'Build, publish, withdraw and measure suggestions at scale.', b: [
 ['p', R`A search is one request. The suggestions before it are four to eight. So this small box is often the service with the <b>most requests</b> of a company. And it speaks first: whatever it proposes, it proposes in your name.`],
 ['viz', 's09_sugload', 'Enter the numbers of a large site: 5,000 searches per second, 30 million phrases. Does it still fit into one machine?'],
 ['p', R`The nice surprise: the data are small. So give every machine a <b>complete copy</b>. Dividing by first letter sounds natural and is bad: “s” is many times busier than “x”. Dividing at random is worse: each letter would ask all machines.`],
 ['p', R`The first one or two letters are the same for millions of people. A cache near them (Workbook 05) answers a large part. The key must contain everything that changes the answer: text, language, country, version.`],
 ['rule', 'Build aside, test, switch', R`Never change the big structure in place. Build a new version from a snapshot of the sources, test it, load it beside the old one, switch.<br><br>
For what is new <b>today</b>: a second, small list that is built every minute. Ask both, join by weight.<br><br>
For what must <b>disappear at once</b>: a block list, checked for each answer. A build in the night is too late for a withdrawn product or an insult.`],
 ['viz', 's09_publish', 'Put the steps of a safe release into order.'],
 ['ex', 'The tests before the switch', R`Yesterday 3.02 million phrases.`, [
   R`Size: 1.4 million today? Stop. A source was probably empty.`,
   R`500 known beginnings with the expected first suggestion: “lem” must show lemon cake.`,
   R`All forbidden phrases must be absent, under all their spellings.`,
   R`How many of the 10,000 busiest beginnings get a new first place? Usually 2 percent. Today 40? A person must look.`]],
 ['p', R`<b>Personal suggestions</b> (things you often open) come from another store and are joined at the end: at most two places, clearly marked, and never written into a common cache. If one personal answer lands in the cache under the key “le”, the whole city sees it.`],
 ['p', R`<b>Is it good?</b> Do not count only clicks on suggestions: a box that offers everything gets clicks. Count the <b>letters saved</b>: how many had to be typed before the right suggestion stood there. Google said in 2018 that predictions reduce typing by about 25 percent on average. Also count what happens afterwards: a chosen suggestion that is followed by a new search within 20 seconds was a bad one.`],
 ['trap', R`Suggestions that feed themselves. “lemon cake” is on top, so it is chosen, so its weight grows, so it stays on top for ever. New and better phrases never appear. Correct the weight for position, let old choices fade, and give new ones a small chance to be seen (Unit 5).`],
 ['ck', { k: 'num', q: R`5,000 searches per second, 5 suggest requests each, 80 percent answered by caches. One machine can do 2,000 per second, and you want to run at most half full. How many machines do you need for the load?`, a: 5, l: 'machines', hint: R`$5{,}000 \times 5 \times 0.2 = 5{,}000$ per second reach the service.`, sol: R`$5{,}000 / 1{,}000 = 5$ machines, plus reserve for the failure of a zone.`, miss: [[3, R`That uses the machines completely. Half full means 1,000 per second each.`], [25, R`80 percent are answered by caches and never reach the machines.`]] }],
 ['ck', { k: 'choice', q: R`A product must disappear from the suggestions within one minute. The big list is built at night. What is the right solution?`, o: [
   [R`Build the big list every minute, so that all changes are always inside`, false, R`Very expensive, and every build is a risk. It would still not empty the caches.`],
   [R`A small block list that every server checks before it answers, and short-lived caches`, true, R`Fast for the few urgent cases, and the big list stays calm.`],
   [R`Remove the phrase directly from the structure in the memory of each server`, false, R`An FST cannot be changed in place, and a machine that starts later loads the old file again.`]],
   hint: R`How many phrases must disappear within a minute, and how many can wait?`, sol: R`Normal changes: next build. New today: small list. Withdrawn: block list.` }]
]},

{ id: 'l7', lv: 1, title: 'How far is “slat” from “salt”?', goal: 'Compute the edit distance of two short words by hand.', b: [
 ['p', R`A person types “slat soup”. You see at once: salt. Why? The words look alike. To let a machine see it, we need a number for “look alike”.`],
 ['rule', 'Edit distance', R`The smallest number of single steps that turn one word into the other. A step is: <b>insert</b> a letter, <b>delete</b> a letter, or <b>replace</b> a letter. This is the <b>Levenshtein distance</b>.<br><br>
If <b>swapping two neighbours</b> also counts as one step, it is called the Damerau–Levenshtein distance. For typing this fits better, since fingers often come in the wrong order.`],
 ['p', R`soop → soup: replace o by u. Distance 1. tomatoe → tomato: delete e. Distance 1. slat → salt: without swapping 2 steps, with swapping 1.`],
 ['p', R`For short words you can see the smallest number. A machine needs a method. The trick is to compare <b>beginnings</b>. If you know the distance between shorter beginnings, the next one is a small decision.`],
 ['viz', 's09_edit', 'Fill the table for slat → salt cell by cell. Then allow swapping and watch which cell becomes smaller.'],
 ['rule', 'One cell', R`Let $D(i, j)$ be the distance between the first $i$ letters of the typed word and the first $j$ letters of the other. Edge: $D(i, 0) = i$, $D(0, j) = j$. Then take the smallest of
$$D(i-1, j) + 1, \qquad D(i, j-1) + 1, \qquad D(i-1, j-1) + c,$$
with $c = 0$ if the two last letters are equal, else $c = 1$. With swapping: also $D(i-2, j-2) + 1$ if the last two letters are the same in the other order.`],
 ['ex', 'Three cells of “slat → salt”', R`Rows: s, l, a, t. Columns: s, a, l, t.`, [
   R`“s” → “s”: equal letters, upper left is 0. So 0.`,
   R`“sl” → “sa”: l and a differ. Neighbours: above 1, left 1, upper left 0. Smallest 0, plus 1 = 1.`,
   R`“sla” → “sal”: a and l differ. Above 1, left 1, upper left 1. So 2. With swapping: “la” against “al”, two up and two left is 0, plus 1 = <b>1</b>.`,
   R`“slat” → “salt”: equal letters t, so take the upper left: 2, or 1 with swapping.`]],
 ['p', R`A table of $m \times n$ cells. For words of 8 letters that is 64 small steps, far below a microsecond. You need only the last two rows in memory (three with swapping).`],
 ['p', R`How many steps should be allowed? Short words have many neighbours: one step from “cat” you find bat, hat, car, cut, cats, at. A usual rule, also the automatic setting of Elasticsearch: words of 1 or 2 letters must be exact, 3 to 5 letters may differ by one step, longer ones by two. An old study found that more than 80 percent of typing mistakes are a <b>single</b> step (with swaps).`],
 ['trap', R`Taking the smallest distance as the truth. “flour” and “floor” are one step apart and both are right words. The distance says “looks alike”. It says nothing about what the person wanted. For that we need more evidence (Lesson 9).`],
 ['ck', { k: 'num', q: R`What is the edit distance between “choclate” and “chocolate”?`, a: 1, l: 'steps', hint: R`One letter is missing.`, sol: R`Insert one “o”. The lengths 8 and 9 also show that it cannot be 0.` }],
 ['ck', { k: 'num', q: R`What is the edit distance from “kitten” to “sitting” (insert, delete, replace)?`, a: 3, l: 'steps', hint: R`k → s, e → i, and something at the end.`, sol: R`Replace k by s, replace e by i, insert g: 3. No shorter way exists.` }]
]},

{ id: 'l8', lv: 3, title: 'Candidates without reading the dictionary', goal: 'Compare four ways to find all near words, and check that none of them loses any.', b: [
 ['p', R`Our dictionary has 500,000 words. Comparing the typed word with each of them costs $500{,}000 \times 64$ cells = 32 million steps, some 20 to 50 ms. For one rare case per second this is fine. For each word of each query it is too slow. How do we find the few near words directly?`],
 ['rule', 'Four ways', R`<b>1. Common pieces.</b> Cut words into pieces of two letters (with marks at the ends): soup = _s, so, ou, up, p_. Keep a posting list for each piece. One step destroys at most two pieces (a swap three). So near words share many pieces.<br>
<b>2. All variants.</b> Make every word that is one step away, and look each up. For 8 letters: about 450 variants. For two steps: some hundred thousand.<br>
<b>3. Only deletions</b> (symmetric delete). Store each dictionary word under all forms with up to two letters removed. Do the same with the typed word, and look for equal forms.<br>
<b>4. An error machine</b> (Levenshtein automaton) that walks through the dictionary tree together with the typed word.`],
 ['p', R`The third way is the most surprising one. Why are deletions enough? If the person <b>added</b> a letter, deleting it from the typed word gives the right word. If she <b>forgot</b> one, deleting it from the dictionary word gives the typed one. If she <b>replaced</b> one, delete it on both sides: the rest is equal. A <b>swap</b>: delete one of the two on each side.`],
 ['viz', 's09_deletes', 'Look at “slat” and “bena”: which key brings the right word? Then choose “sope”: why are both hits false alarms?'],
 ['ex', 'What the deletions cost', R`500,000 words of 8 letters, up to 2 deletions.`, [
   R`Forms per word: $1 + 8 + \binom{8}{2} = 1 + 8 + 28 = 37$.`,
   R`Keys: $500{,}000 \times 37 = 18.5$ million. With 12 bytes each: 220 MB.`,
   R`A question: 37 lookups, independent of the size of the alphabet. For Chinese, with thousands of signs, way 2 is hopeless and way 3 still works.`,
   R`Then compute the real distance of the found words: equal forms can also come from words that are farther away.`]],
 ['p', R`The fourth way needs no additional memory. Think of a machine that reads the letters of a dictionary word one after the other. Its state is one row of the table from the last lesson: how many steps are needed for each beginning of the typed word. If all numbers in the row are above 2, no continuation can help, and the entire branch of the tree is left. Since only small numbers matter, there are few different rows, and they can be computed in advance. Lucene has used this since version 4 for its fuzzy queries, with at most 2 steps. Its developers reported that it was a hundred times faster than the old way of comparing with every word.`],
 ['p', R`Now an important check. Does your way find <b>all</b> near words? A tempting shortcut: “the first letter is usually right, so only look at words with the same first letter”. That is much faster. It still finds “apple” for “aple”, but no longer for “pple”. Perhaps you can accept this. But know it, and measure it: compare with the complete, slow way on 10,000 typed words.`],
 ['trap', R`Thinking that a lost candidate only costs one suggestion. “soop” can mean “soup” or “soap”. Suppose that your index loses “soap”. Now “soup” looks <b>unique</b>, and the program becomes sure of itself. A missing rival creates false certainty, and all distances were computed correctly.`],
 ['ck', { k: 'num', q: R`Way 3 with up to 2 deletions. How many forms does a word with 10 different letters have (the word itself included)?`, a: 56, l: 'forms', hint: R`$1 + 10 + \binom{10}{2}$`, sol: R`$1 + 10 + 45 = 56$.`, miss: [[11, R`That is for one deletion.`], [55, R`The word itself is also a key.`]] }],
 ['ck', { k: 'choice', q: R`“bena” was typed, “bean” is meant. How does the way with <b>one</b> deletion find it?`, o: [
   [R`It does not, because a swap would need two deletions on the same side`, false, R`One deletion on each side is enough.`],
   [R`Without “a”, “bean” becomes “ben”. Without “a”, “bena” becomes “ben” too`, true, R`Both sides meet at “ben”. The real distance is then 1 with swapping.`],
   [R`It adds the missing letter “a” to “ben” and then looks up “bean”`, false, R`This way never adds letters. That is its trick.`]],
   hint: R`Remove one letter from each of the two words.`, sol: R`Without “n”, both become “bea”, so there is even a second common key.` }]
]},

{ id: 'l9', lv: 3, title: 'Which mistake is more likely?', goal: 'Weigh how usual a word is against how likely a mistake is, and decide when to stay silent.', b: [
 ['p', R`“soop”. One step away: soup, scoop, soap (o → a), stoop, loop. The distance cannot decide. You decide immediately, since this is a site for recipes and people constantly look for soup. So you use two things: what people <b>usually want</b>, and which mistakes <b>usually happen</b>.`],
 ['rule', 'The noisy channel', R`Imagine that the person meant the word $w$, and the keyboard turned it into the typed $x$. Choose the $w$ with the largest
$$\underbrace{P(w)}_{\text{how usual is the word}} \times \underbrace{P(x \mid w)}_{\text{how likely is this mistake}}.$$
One of the candidates is always <b>“no mistake”</b>: the person meant exactly what stands there.<br><br>
Divide each product by the sum of all: that is the share of belief in each explanation.`],
 ['ex', 'soop on a site for recipes', R`Searches per million: soup 9,000, scoop 600, soap 50, and “soop” as a real word perhaps 1. (The chances for mistakes are assumed.)`, [
   R`soup, u hit as o: $0.009 \times 0.001 = 9.0 \times 10^{-6}$.`,
   R`scoop, c forgotten: $0.0006 \times 0.0005 = 0.3 \times 10^{-6}$. soap: $0.00005 \times 0.0003 = 0.015 \times 10^{-6}$.`,
   R`Really “soop”: $0.000001 \times 0.95 = 0.95 \times 10^{-6}$.`,
   R`Sum $10.27 \times 10^{-6}$. Share of soup: $9.0 / 10.27 = 88$ percent. Offer it.`]],
 ['viz', 's09_noisy', 'Turn the site into a shop for bathrooms: few searches for soup, many for soap. Who wins, and is it still clear enough?'],
 ['p', R`Where do the numbers come from? $P(w)$: from the log of successful searches, or from the texts. Not from a general dictionary: “bimi” is an ordinary word for a greengrocer. $P(x \mid w)$: count which letters are really confused. Neighbours on the keyboard are frequent (o and i), also sounds (f and ph), double letters (brocoli), and swapped neighbours. A telephone makes other mistakes than a large keyboard, and a reading machine confuses rn with m.`],
 ['p', R`The best source are <b>corrections by people</b>: somebody types “brocoli”, and five seconds later “broccoli”, and then clicks. Thousands of such pairs teach both parts at the same time. With enough of them, one can learn the entire decision with a model that sees both words and the neighbours in the query.`],
 ['p', R`<b>Neighbours matter</b>: in “flour cake” and “wooden floor”, both words are right. In “floor cake”, a known word is probably wrong. Then compare whole queries: how usual is “flour cake”, and how usual is “floor cake”? Only for this reason can a program repair words that are in the dictionary.`],
 ['trap', R`Repairing each word alone and putting the best ones together. “read bens” could become “red beans” or “bread beans” or “read bent”. The best single words are often not the best query. Make some complete candidates and compare them as a whole.`],
 ['ck', { k: 'num', q: R`Three explanations have the products 6, 3 and 1 (same unit). What is the share of the best one, in percent?`, a: 60, l: 'percent', hint: R`Divide by the sum.`, sol: R`$6 / 10 = 60$ percent. If you repair automatically now, you are wrong in 4 of 10 cases.` }],
 ['ck', { k: 'choice', q: R`Why is “the person meant exactly this” one of the explanations?`, o: [
   [R`Because otherwise every unknown word would be turned into a known one`, true, R`New products, names and foreign words are not mistakes. They need a chance to win.`],
   [R`Because the sum of all shares must be exactly one for the formula`, false, R`You can bring any set of explanations to the sum one. The point is a real possibility that would be missing.`],
   [R`Because the literal search is faster than the search with the repaired word`, false, R`Speed has nothing to do with belief.`]],
   hint: R`What would happen with “quinoa” in the year it became known?`, sol: R`A repair must win against the hypothesis of no mistake.` }]
]},

{ id: 'l10', lv: 4, title: 'Asking, repairing, or keeping quiet', goal: 'Choose the right behaviour for a possible mistake and test it including the harm it does.', b: [
 ['p', R`Your model says: 88 percent soup. What should the page do? This is no longer a question of mathematics. A wrong repair hides what somebody was looking for. A missing repair shows an empty page. These two errors do not cost the same.`],
 ['rule', 'Three behaviours', R`<b>Keep quiet</b>: show what was asked for. If the word is known, or is a name or number, or if no explanation is clear.<br>
<b>Ask</b>: results for the typed text, and above them “Did you mean soup?”. If a repair is likely, but the literal search also finds something.<br>
<b>Repair</b>: results for the repaired text, and above them “Showing results for soup. Search for soop instead.” Only if the repair is nearly certain and the literal search finds nothing or almost nothing.<br><br>
In all three cases, the text in the box stays <b>visible and reachable</b>.`],
 ['viz', 's09_spellmode', 'Decide for each of the six queries.'],
 ['p', R`Look at the results before you decide. Run the literal and the repaired query, or at least estimate how many results each has. “leak soup” 12, “leek soup” 2,100: a strong hint. But few results alone prove nothing. A very exact question also has few results. And a search for “brocoli” finds only the few recipes whose authors made the same mistake. For BM25 this is a very rare word, so exactly these recipes get high points. The page looks fine to the machine and poor to the person.`],
 ['ex', 'Counting the harm', R`Test with 1,000 real queries: 120 with a mistake, 880 correct. The program repairs automatically.`, [
   R`Of the 120 wrong ones: 90 repaired correctly, 10 repaired into something wrong, 20 not touched.`,
   R`Of the 880 correct ones: 18 were changed. Each of them is <b>damage</b> that would not exist without the program.`,
   R`Precision of the repairs: $90 / (90 + 10 + 18) = 76$ percent. One of four repairs is harmful.`,
   R`Recall: $90 / 120 = 75$ percent. Raise the limit until the 18 become 2, even if the 90 become 70. The rest gets the question “Did you mean”.`]],
 ['p', R`Correct queries are the large majority, so even a small rate of false alarms on them does more harm than many missed mistakes. This is the same arithmetic as with rare diseases: with 880 healthy and 120 ill, the test must be very quiet on the healthy.`],
 ['p', R`Careful with feedback. If the page repairs automatically and the way back is grey and small, nobody uses it, and the report says “99 percent accept our repairs”. Measure otherwise: ask people about a sample, and look whether somebody types the original word again.`],
 ['p', R`Dictionaries need care, too. With one more word in it, a clear case may suddenly have two equal answers. With one word less, a correct query looks like a “mistake”. So the dictionary is published like the suggestions: a version, tests with known cases, a switch, and a block list. Never offer a repair that leads to something forbidden or private: “Did you mean <i>(name of a patient)</i>?” is a data leak.`],
 ['trap', R`Repairing inside quotation marks, field names, numbers, addresses or code. These are places where every sign counts, and where people know what they are typing.`],
 ['ck', { k: 'num', q: R`Of 400 automatic repairs, 340 were right, 40 changed a correct query, and 20 turned a mistake into another mistake. What is the precision of the repairs, in percent?`, a: 85, l: 'percent', hint: R`$340 / 400$`, sol: R`85 percent. For automatic repair this is too low: 60 people of 400 saw the wrong page. For “Did you mean” it is quite good.`, miss: [[89.5, R`The 20 wrong repairs of real mistakes also count as errors.`]] }],
 ['ck', { k: 'choice', q: R`A literal search has 900 results. A repair with 95 percent belief would have 5,000. What do you do?`, o: [
   [R`Repair and show the 5,000, since more results are always better for people`, false, R`Nobody reads 5,000. And 5 percent would lose what they had already found.`],
   [R`Show the 900, and offer the other spelling above them`, true, R`The literal results exist, so do not take them away. One click brings the others.`],
   [R`Mix both results into one list, so that nobody has to decide`, false, R`Nobody understands then why the results do not fit together.`]],
   hint: R`What does somebody lose if you are wrong?`, sol: R`The better the literal result, the more careful the interference.` }]
]},

{ id: 'l11', lv: 2, title: 'What do people look for next?', goal: 'Compute common sessions, share and lift, and protect private queries.', b: [
 ['p', R`Below the results for “lasagna” stands: “garlic bread · vegetable lasagna · tiramisu”. That is not a repair. It is a <b>next step</b>: narrower, wider, or beside it. Where does a machine get such an idea? From people who already took this way.`],
 ['p', R`Take the event log of Unit 5 and cut it into <b>sessions</b>: the searches of one person with short pauses between them, for example less than 30 minutes. Two queries in the same session may have something to do with each other. May. Perhaps she looked for lasagna and then for a doctor.`],
 ['rule', 'Counting pairs', R`Count <b>sessions</b>, not events: who searches five times for lasagna is still one voice.<br><br>
<b>Support</b>: number of sessions with both A and B.<br>
<b>Share</b>: support divided by the sessions with A. “How many of the A people also wanted B?”<br>
<b>Lift</b>: share divided by the share of B in all sessions. Above 1: together more often than by chance.<br><br>
Always demand a minimum support. Store both whole numbers, not only the quotient.`],
 ['viz', 's09_related', 'Sort by share: chocolate cake is second for lasagna. Sort by lift. Then raise the minimum. What disappears?'],
 ['ex', 'Lasagna in 12 sessions', R`Lasagna in 6 sessions, garlic bread in 4, chocolate cake in 7.`, [
   R`Garlic bread: in 3 common sessions. Share $3/6 = 0.50$. In all sessions: $4/12 = 0.33$. Lift $0.50 / 0.33 = 1.5$.`,
   R`Chocolate cake: 2 common sessions. Share $2/6 = 0.33$. In all: $7/12 = 0.58$. Lift $0.33 / 0.58 = 0.57$.`,
   R`Chocolate cake is popular everywhere and has nothing to do with lasagna. The share alone does not see this.`,
   R`The other direction: of the 4 sessions with garlic bread, 3 have lasagna: 0.75. The share has a direction, the lift does not.`]],
 ['p', R`Lift has the opposite weakness. “Coffee cream” appears once in total, together with tiramisu: lift 6. One single session! Small numbers give wild quotients. So first a minimum support, then the order. Do not show queries that lead to an empty page, and not the same query in another spelling.`],
 ['p', R`Now the serious part. <b>Queries are private.</b> In August 2006, AOL published about 20 million queries of some 650,000 people for research. The names had been replaced by numbers. Within days, journalists had found one of these people in real life, because people search for their own names, streets and illnesses. The numbers did not help.`],
 ['p', R`For a public list of related searches this means: a phrase may appear only if <b>many different people</b> typed it (count accounts, not events: one person can type something a thousand times). It must pass a filter for names, numbers, health and insults, or come from a checked list. And raw logs are deleted after a short time. A minimum number is a good first protection and no proof: people who want a real guarantee add random noise to the counts (differential privacy).`],
 ['trap', R`Checking only when the list is built. A phrase is withdrawn on Monday, the list was built on Sunday, and it is still shown. Check against the current list of allowed phrases <b>twice</b>: when building and when showing.`],
 ['ck', { k: 'num', q: R`1,000 sessions. A in 100 of them, B in 200, both in 40. What is the lift of A and B?`, a: 2, l: 'lift', hint: R`Share of B among A: 0.40. Share of B in all: 0.20.`, sol: R`$0.40 / 0.20 = 2$. Together twice as often as by chance.`, miss: [[0.4, R`That is the share. Divide it by the share of B in all sessions.`]] }],
 ['ck', { k: 'choice', q: R`A query was typed 3,000 times this month, by 2 accounts. May it be shown to others as a related search?`, o: [
   [R`Yes, because 3,000 is far above any useful minimum of support`, false, R`3,000 events are not 3,000 people. Perhaps a program of one person sends it.`],
   [R`No, since only two people stand behind it, and it may belong to them alone`, true, R`Count different people. This also protects against somebody who wants to push a phrase.`],
   [R`Yes, as long as the names of the two accounts are not shown beside the phrase`, false, R`The phrase itself can betray them. This was the lesson of AOL.`]],
   hint: R`What protects a person here?`, sol: R`Many different people, a filter on the content, and a check when it is shown.` }]
]},

{ id: 'l12', lv: 4, title: 'A walk through queries and clicks', goal: 'Compute two steps of a random walk on a click graph, and choose suggestions that are really useful.', b: [
 ['p', R`“easy dinner” and “quick pasta” rarely stand in the same session: who has found something stops searching. But the two groups of people <b>click on the same recipes</b>. That is a strong sign that the queries want something similar, even without a common word and without a common session.`],
 ['rule', 'The click graph', R`Two kinds of points: queries and documents. A line for each pair (query, clicked document), with the number of clicks as its weight.<br><br>
<b>Random walk</b>: put the weight 1 on the starting query. In each step, each point gives its weight away over its lines, in proportion to the clicks. After an even number of steps, the weight lies on queries. Heavy ones are near.`],
 ['viz', 's09_walk', 'Start at “easy dinner” and take two steps. Then start at “wedding cake”. Why does the weight stay there?'],
 ['ex', 'Two steps by hand', R`Start: easy dinner. Clicks: lemon pasta 30, fried rice 10.`, [
   R`Step 1: lemon pasta $30/40 = 0.75$, fried rice $0.25$.`,
   R`Lemon pasta has 55 clicks: 30 from easy dinner, 20 from quick pasta, 5 from student meals. Fried rice has 25: 10 and 15 (student meals).`,
   R`Step 2, quick pasta: $0.75 \times 20/55 = 0.27$. Student meals: $0.75 \times 5/55 + 0.25 \times 15/25 = 0.07 + 0.15 = 0.22$.`,
   R`Back at easy dinner itself: $0.75 \times 30/55 + 0.25 \times 10/25 = 0.51$. Sum: 1 ✓.`]],
 ['p', R`Few steps are best. After many steps the weight spreads over the entire connected part, and only popularity is left. It is PageRank from Unit 6 again, and the remedy is also the same: in each step, return to the start with a certain chance. A related method uses sessions in place of clicks: a line from each query to the one that was typed next (a <b>query-flow graph</b>, 2008).`],
 ['p', R`Several sources, each with its own weakness: sessions (change of subject), clicks (popular documents connect everything), vectors (find other words for <i>the same</i>, seldom a next step), editors (good and few). Keep them apart until the end, so that you can say for each suggestion where it comes from.`],
 ['p', R`What makes a set of suggestions <b>useful</b>? Not five times the same: “easy dinner recipes”, “easy dinners”, “dinner easy”. Choose the first one, then each next one by its value <b>minus</b> its likeness to those already chosen:
$$\text{gain}(q) = \lambda \cdot \text{value}(q) - (1 - \lambda) \cdot \max_{\text{chosen } c} \text{likeness}(q, c).$$
This is called maximal marginal relevance. And test each suggestion: does it have good results?`],
 ['p', R`How do you find out whether it helps? Clicks on related searches are ambiguous: many clicks may mean that the <b>results</b> were bad. So compare in an A/B test (Unit 5) whether more people find something at last, not whether more people click on the suggestions.`],
 ['trap', R`Very popular documents. If the home page or a famous recipe is clicked for 4,000 different queries, it connects all of them, and “wedding cake” suddenly is near “chicken soup”. Reduce the weight of documents with many different queries, as idf does with frequent words, or leave them out.`],
 ['ck', { k: 'num', q: R`Query Q has 8 clicks on document X and 2 on Y. X gets 40 clicks in total, 10 of them from query R. Y has no clicks from R. How much weight lies on R after two steps from Q? (1 decimal place)`, a: 0.2, l: 'weight', hint: R`$0.8 \times 10/40$`, sol: R`$0.8 \times 0.25 = 0.2$.`, miss: [[0.8, R`That is the weight on X after one step.`]] }],
 ['ck', { k: 'num', q: R`$\lambda = 0.5$. Already chosen: “quick pasta”. Candidate 1: value 0.9, likeness to it 0.8. Candidate 2: value 0.6, likeness 0.1. How large is the gain of the better one?`, a: 0.25, l: 'gain', hint: R`$0.5 \times \text{value} - 0.5 \times \text{likeness}$`, sol: R`Candidate 1: $0.45 - 0.40 = 0.05$. Candidate 2: $0.30 - 0.05 = 0.25$. The less valuable but different one wins.`, miss: [[0.05, R`That is candidate 1. Compute the other one, too.`]] }]
]},

{ id: 'l13', lv: 2, title: 'What was I looking for yesterday?', goal: 'Build a list of recent searches from events, without repetitions and without errors from retries.', b: [
 ['p', R`You open the empty search box on the tablet, and there stand the five things that you looked for this morning on the telephone. This looks like the simplest feature of the entire workbook. It has three quiet difficulties: what “recent” means, retries, and forgetting.`],
 ['p', R`First separate two things. The <b>events</b>: every search with its time. The <b>view</b>: the five newest <i>different</i> queries. If you store only the five strings, you cannot answer any later question. If you compute the view from all events each time, it is slow for busy people.`],
 ['viz', 's09_view', 'First scene: how many events must be read for three entries? Second scene: what happens on a retry?'],
 ['rule', 'One entry per person and query', R`Key: <b>account + cleaned-up query</b>. Value: time of the last search.<br>
A new search <b>inserts</b> the entry or <b>moves</b> it to the top.<br>
Keep at most 50 per account, show 5 to 8.<br><br>
Each action has an <b>operation number</b> made by the device. A retry has the same number and changes nothing. A <b>new</b> search for the same words has a new number and moves the entry.`],
 ['p', R`Which time counts? The clock of a telephone can be wrong by hours, and an action can be delivered late from a flight. Simple and safe: the <b>server</b> gives each accepted action the next number of this account. Then “recent” means “accepted last”. If you want the real time of a search in a plane, send it as an additional field, and limit it: not in the future.`],
 ['ex', 'A morning', R`Account of Mira. The server’s counter begins at 1.`, [
   R`Telephone: “rice” (op p1) → 1. “soup” (p2) → 2. “curry” (p3) → 3. List: curry, soup, rice.`,
   R`The answer to p2 was lost. The telephone sends p2 again: known, no change. The list stays.`,
   R`Tablet: “Rice ” (op t1) → 4. Cleaned up it is “rice”: the entry moves. List: rice, curry, soup.`,
   R`Without operation numbers, the retry of p2 would have moved “soup” to the top, although nobody searched for it.`]],
 ['p', R`<b>Whose list?</b> The account comes from the signed-in session on the server, never from a field in the request. Otherwise somebody changes <code>user=17</code> into <code>user=18</code> and reads what the neighbour is looking for. Every read, every deletion and every operation number belongs to one account.`],
 ['p', R`<b>What counts as a search?</b> Decide: only searches with results? Only after Enter, not each letter? Not in private mode? And tell the person where to switch it off. If the device is shared by a family, a list only on the device or none at all may be the best design.`],
 ['trap', R`Showing an empty list when the store cannot be reached. “You have no recent searches” is a statement about the person, and it is false. Show nothing or “not available at the moment”. An empty list, a list that is still loading, and an error are three different states.`],
 ['ck', { k: 'choice', q: R`A telephone sends “bread” with operation p7. No answer comes. It sends the same thing again. What must the server do with the second one?`, o: [
   [R`Move “bread” to the top once more, since a request for it has arrived`, false, R`Perhaps other searches happened in between. Then the order would be wrong.`],
   [R`Recognise p7 and return the old result without changing the list`, true, R`The same action, told twice. A new search would have a new number.`],
   [R`Refuse it with an error, because the operation was already carried out`, false, R`The telephone would then show an error for something that worked.`]],
   hint: R`Is it a new wish or a repeated message?`, sol: R`This is the idempotency key of Workbook 02.` }],
 ['ck', { k: 'num', q: R`Events of one account, oldest first: tea, rice, tea, soup, Rice, soup, soup. All have results; upper and lower case do not matter. At which place (1 = top) does “tea” stand in the list of recent searches?`, a: 3, l: 'place', hint: R`Go backwards: soup, soup, Rice, soup, tea …`, sol: R`soup (newest), rice, tea. Place 3.` }]
]},

{ id: 'l14', lv: 4, title: 'Forgetting is harder than remembering', goal: 'Delete a search on all devices, in all copies, and without its return.', b: [
 ['p', R`You looked for a present and delete the search, because the tablet lies in the living room. Two days later it is back. No attack, no crash. Just an old copy that came home.`],
 ['viz', 's09_tomb', 'First scene: why does the server believe the old copy? Second and third: what is different?'],
 ['rule', 'Marks instead of holes', R`A deletion is <b>information</b>, so it must be stored: “query X deleted at time $t$” (a <b>tombstone</b>, as in Workbook 07).<br><br>
<b>Joining</b> two copies: for each query, the entry with the <b>later time</b> wins, whether it is a search or a mark.<br>
<b>Clear all</b>: one line for the account: everything up to time $t$ is invalid, also entries that the server has never seen.<br>
<b>Marks may go</b> only when no device can return with an older copy. For longer absences: throw the copy of the device away and load anew.`],
 ['ex', 'Joining by hand', R`Server: gift ✗20 (deleted), rice 15, soup 38. Tablet: gift 12, rice 33, tea 36. The line “cleared up to” stands at 14.`, [
   R`gift: 12 against ✗20. The mark is later: deleted.`,
   R`rice: 15 against 33. The later one: 33.`,
   R`tea: only on the tablet, 36, after 14: valid. soup: 38.`,
   R`Result: soup 38, tea 36, rice 33. The same result in whichever order the copies are joined, and also if one is joined twice.`]],
 ['p', R`Now the <b>cache</b>. The list should appear in a few milliseconds, so a finished list lies in a fast store or on the device. A worker prepares it: it reads the source, computes and writes. Suppose that it read <b>before</b> your deletion and writes <b>after</b> it. The deleted query is back in the cache, and it stays until it expires.`],
 ['p', R`Remedy: a <b>version</b> per account that grows with each change. The list carries the version from which it was computed. The cache accepts only a list with a version that is not smaller than the largest one seen. Keep this largest version separately: if it disappears together with the expired list, the old worker is accepted again. This is the same guard as the fencing token of Workbook 06.`],
 ['p', R`And then all the other places where the query lives: the event log, yesterday’s copies, the counts for related searches, the data for the personal ranking, the logs of errors. Write down for each: how long does it stay, who may read it, and how does the deletion arrive there? An honest promise might be: “gone from all your lists at once, from our systems within 30 days”.`],
 ['p', R`A fingerprint (hash) of the query is not anonymous. Somebody with a list of likely queries computes their hashes and compares. Treat hashes of queries like queries.`],
 ['trap', R`Reporting “deleted” before it is true. If the source is changed and the removal from the cache fails, keep the job and repeat it, and do not claim more than what has happened. The order: write the mark, raise the version, remove the cached list, then confirm.`],
 ['ck', { k: 'choice', q: R`A worker read version 7, computed the list, and was then blocked for 10 seconds. Meanwhile you deleted a search: version 8 is in the cache. The worker now wants to write version 7. What prevents the damage?`, o: [
   [R`The cache compares the versions and refuses 7, because it has already seen 8`, true, R`The check stands where the write arrives.`],
   [R`The short life of the entry in the cache, since it expires after some minutes`, false, R`For these minutes, the deleted search is visible.`],
   [R`The worker, if it looks at the current version before it begins to compute`, false, R`It did. The change came afterwards.`]],
   hint: R`Who can still say no at the last moment?`, sol: R`Compare at the place of writing, in one step with the writing.` }],
 ['ck', { k: 'num', q: R`Copy 1: rice 10, soup ✗25, tea 18. Copy 2: rice ✗12, soup 21, bread 9. “Cleared up to” 9. How many visible searches remain after joining?`, a: 1, l: 'searches', hint: R`For each query: the latest entry. Then the line at 9: everything up to and including 9 is invalid.`, sol: R`rice: ✗12 wins. soup: ✗25 wins. tea 18 is valid. bread 9 is not after 9. Only tea remains.`, miss: [[2, R`bread has the time 9, and everything up to 9 was cleared.`]] }]
]},

{ id: 'l15', lv: 4, title: 'Design: the search box of a music app', goal: 'Design suggestions, repairs and recent searches for 40 million people per day.', b: [
 ['p', R`Now you design. Take paper and 50 minutes. Write your answer for each phase <b>before</b> you open the model answer. Then compare point by point. The model is one good solution, not the only one. If yours differs, ask: which numbers or promises made me decide differently?`],
 ['viz', 's09_music', 'Six phases. The timer is only a help.'],
 ['p', R`After you have finished, look at your weakest phase and read the lesson for it again: finding the best completions (4), the browser (5), publishing (6), mistakes (8 to 10), recent searches (13, 14).`],
 ['ck', { k: 'choice', q: R`In this design, why does every machine hold all 20 million names, and not a part of them?`, o: [
   [R`Because dividing them would need more memory in total than complete copies`, false, R`Dividing needs less memory in total. That is not the point.`],
   [R`Because it fits into memory, and each letter is then answered by one machine alone`, true, R`No joining, no waiting for the slowest machine (Unit 4), and every machine can replace every other.`],
   [R`Because an FST can only be built for all names together, and never for a sorted part of them`, false, R`It can, for any sorted part.`]],
   hint: R`What does a division cost for each request?`, sol: R`Divide when you must. Copy when you can.` }],
 ['ck', { k: 'num', q: R`Friday, midnight: load on the suggestions is 3 times the evening value of 37,000 requests per second. The caches answer 85 percent, because all look for the same names. How many requests per second reach the index?`, a: 16650, l: 'requests/s', hint: R`$37{,}000 \times 3 \times 0.15$`, sol: R`$111{,}000 \times 0.15 = 16{,}650$. The peak is friendly to caches, as long as the new songs are in the list.` }]
]},

{ id: 'l16', lv: 4, title: 'Design: two hundred years of newspapers', goal: 'Design a complete search system from the source to the test of its quality.', b: [
 ['p', R`The final design uses all eight units: text with mistakes, two kinds of people, rights, copies, meaning, and the question whether it is good. Take a whole hour. Draw the path of an article and the path of a question. Give numbers with units.`],
 ['viz', 's09_paper', 'Write your answers first. The last two phases separate good designs from very good ones.'],
 ['p', R`Judge yourself with four questions. Did you say what is <b>true</b> (the store) and what is a <b>copy</b> (the index)? Do the <b>rights</b> act before counting and collecting? Can you <b>rebuild</b> everything without a break? And do you have a <b>number</b> that tells you tomorrow whether the search became better or worse?`],
 ['ck', { k: 'choice', q: R`In the exact mode, one of 12 shards does not answer. What should a historian see?`, o: [
   [R`The results of the other 11 shards, since 92 percent is better than nothing`, false, R`He would write “in these years, the name appears 14 times” in his book.`],
   [R`An error, or a clear statement that the result is incomplete`, true, R`The mode promises completeness. A silent gap breaks the promise.`],
   [R`The results of the simple mode, because it needs fewer shards`, false, R`It uses the same shards, and it answers another question.`]],
   hint: R`What was promised in this mode?`, sol: R`The same failure needs two different answers, because the promises are different.` }],
 ['ck', { k: 'num', q: R`On hand-typed pages from before 1850 there are 500 names. The exact search finds 355 of them through the machine-read text. What is the recall in percent?`, a: 71, l: 'percent', hint: R`$355 / 500$`, sol: R`71 percent. 29 of 100 mentions are invisible. No ranking repairs that; only better reading or a search for similar spellings does.` }]
]},

{ id: 'l17', lv: 2, title: 'Know this cold', goal: 'Recall the ideas, formulas and decisions of this workbook without looking.', b: [
 ['p', R`Cover the right-hand column and answer aloud. What you miss, look up in its unit, and come back tomorrow. If you remember only one sentence, take this one: <b>find many candidates cheaply, then look at few of them carefully, and measure both steps.</b>`],
 ['rule', 'The ideas', R`<table class="t"><thead><tr><th>Question</th><th>Answer</th><th>Unit</th></tr></thead><tbody>
<tr><td>Why is search fast?</td><td>word → sorted list of documents, prepared in advance</td><td>1</td></tr>
<tr><td>Why do questions and texts meet?</td><td>the same analyzer on both sides</td><td>1</td></tr>
<tr><td>How is an AND computed?</td><td>start with the rarest word, jump in the longer lists</td><td>1, 2</td></tr>
<tr><td>Why are lists small?</td><td>gaps in place of numbers, packed in blocks</td><td>2</td></tr>
<tr><td>How do changes enter?</td><td>new unchangeable segments, marks, merging</td><td>2</td></tr>
<tr><td>What makes a word important?</td><td>rare in the collection, frequent here (with a ceiling), in a short text</td><td>3</td></tr>
<tr><td>How are documents skipped?</td><td>upper limit below the worst of the best ten</td><td>4</td></tr>
<tr><td>Why does one slow shard hurt?</td><td>the slowest decides. Ask a second copy</td><td>4</td></tr>
<tr><td>Is it better?</td><td>judged questions, nDCG, pairs, intervals, then live tests</td><td>5</td></tr>
<tr><td>Why are clicks not votes?</td><td>place, appearance and what was never shown</td><td>5</td></tr>
<tr><td>How does the index stay right?</td><td>change log, versions, nightly comparison, rebuild and switch</td><td>6</td></tr>
<tr><td>Where do rights belong?</td><td>into the query, before counting</td><td>6</td></tr>
<tr><td>How is meaning found?</td><td>near vectors, cells or graphs, small codes, exact check</td><td>7</td></tr>
<tr><td>Words or meaning?</td><td>both, joined by places (RRF), then a model that reads</td><td>7</td></tr>
<tr><td>What about the question itself?</td><td>complete it, repair it carefully, keep the original</td><td>8</td></tr></tbody></table>`],
 ['rule', 'Numbers and formulas', R`<table class="t"><thead><tr><th>What</th><th>Value</th></tr></thead><tbody>
<tr><td>BM25 idf</td><td>$\ln\!\left(1 + \frac{N - df + 0.5}{df + 0.5}\right)$</td></tr>
<tr><td>BM25 usual settings</td><td>$k_1 = 1.2$, $b = 0.75$</td></tr>
<tr><td>Precision / recall</td><td>right ones among the shown / found ones among all right</td></tr>
<tr><td>Discount in nDCG</td><td>$1 / \log_2(\text{place} + 1)$</td></tr>
<tr><td>Slowest of $n$ shards</td><td>$1 - (1 - p)^n$: 1% and 100 shards → 63%</td></tr>
<tr><td>RRF</td><td>$\sum 1 / (60 + \text{place})$</td></tr>
<tr><td>Vector with 768 numbers</td><td>3 KB full, 96 bytes with 1 bit per number</td></tr>
<tr><td>Compare with all vectors</td><td>fine up to about 100,000</td></tr>
<tr><td>Recall of a vector index</td><td>against the exact search, not against people</td></tr>
<tr><td>Allowed typing steps</td><td>1–2 letters: 0, 3–5: 1, longer: 2</td></tr>
<tr><td>Repair</td><td>largest $P(w) \cdot P(x \mid w)$, “no mistake” is a candidate</td></tr>
<tr><td>Lift</td><td>share of B among A, divided by the share of B in all</td></tr></tbody></table>`],
 ['rule', 'Say no to these', R`• Scores as percentages, or compared between two queries.<br>
• A result page that is empty because of an error.<br>
• Writing to the database and the index as two separate steps.<br>
• Filtering a finished list of ten by rights or stock.<br>
• Vectors of two models in one index.<br>
• An average without a look at the groups behind it.<br>
• A silent repair without a way back.<br>
• Queries of single people as suggestions for all.<br>
• Any claim “better” without judged questions.`],
 ['viz', 's09_guide', 'Take a search box from your own life, and follow the questions to an answer. Then try the other branches.'],
 ['p', R`<b>You are done when you can …</b>`],
 ['p', R`1. build an inverted index for six short texts on paper, and answer AND, OR, NOT and a phrase with it.<br>
2. pack a posting list as gaps, and explain what a segment, a merge and a skip are for.<br>
3. compute a BM25 score by hand and say what each part does.<br>
4. explain to a colleague how WAND can skip a document and still be exact.<br>
5. choose the number of shards and copies from data size, load and time limit.<br>
6. compute nDCG@5, and explain why 0.02 more may mean nothing.<br>
7. name three reasons why a click is not a judgement, and one correction.<br>
8. keep an index in step with a database, and rebuild it while people search.<br>
9. describe the path of a web page from a link to the index, with politeness and copies.<br>
10. explain embeddings, IVF, HNSW and product quantisation with a drawing each.<br>
11. combine words and vectors with RRF, and decide where a cross-encoder is worth its price.<br>
12. test retrieval for a language model in parts, and limit what a hostile text can do.<br>
13. build suggestions with the best k per beginning, and a box that never shows an old answer.<br>
14. fill an edit distance table and decide whether to repair, to ask or to keep quiet.<br>
15. delete a search so that it stays deleted.`],
 ['p', R`Where it goes on: Workbook 10 counts and groups billions of events, among them the logs of this search, and shows how to count with very little memory. Workbook 12 asks “what is near me” and “what could you like”, with the vectors that you know now.`],
 ['ck', { k: 'choice', q: R`Someone shows a new search: “Our model finds the 10 nearest texts in 8 ms with 99 percent recall.” What is the most important question?`, o: [
   [R`How much memory does the index need, and how long does it take to build?`, false, R`Worth asking, but later.`],
   [R`How good are the results for real questions that people have judged?`, true, R`The 99 percent compare with the exact vector search. They do not say whether the nearest texts are the right ones.`],
   [R`Which programming language and which vector database does it use?`, false, R`That says nothing about quality.`]],
   hint: R`Recall against what?`, sol: R`First the right goal, then the speed.` }],
 ['ck', { k: 'choice', q: R`The title of a recipe was changed in the database an hour ago, but the search still shows the old one. In which order do you look?`, o: [
   [R`Change log, indexer, version in the index, refresh, cache`, true, R`Follow the path of the change and find the first place that does not know it.`],
   [R`Ranking, weights of the fields, analyzer, synonyms, spelling`, false, R`These decide about the order. The text itself is old.`],
   [R`Rebuild the entire index at once, and then see whether it helps`, false, R`This takes hours, and you will not know the reason. It will happen again.`]],
   hint: R`Which way does a change take?`, sol: R`Unit 6: the index is a late copy. Look for the place where it became late.` }]
]}
],
practice: [
 [1, R`Compute the edit distance (insert, delete, replace) between “bred” and “bread”, “thyme” and “time”, “cury” and “curry”. Which of them are one step?`, R`Compare the lengths first.`, R`bred → bread: insert a: 1. cury → curry: insert r: 1. thyme → time: delete h, replace y by i: “time”: 2. The lengths 5 and 4 show that at least one deletion is needed, and one is not enough.`],
 [1, R`Phrases with weights: pancakes 80, panna cotta 60, pasta 95, pasta salad 50, pea soup 40, pear cake 30, pepper steak 20. Give the best three for “p”, “pa” and “pan”. Show for which of them filtering the three of “p” fails.`, R`Sort each group by weight.`, R`“p”: pasta 95, pancakes 80, panna cotta 60. “pa”: the same three (pasta, pancakes, panna cotta). Filtering works by luck. “pan”: pancakes, panna cotta: both are in the old list, so again it works. Now “pas”: right are pasta and pasta salad; filtering gives only pasta. And “pe”: filtering gives nothing, right are pea soup, pear cake, pepper steak. One working example proves nothing.`],
 [2, R`A person types 5 letters per second and always writes 10 letters. Compare a waiting time of 0, 150 and 250 ms: how many requests, and how late do the last suggestions come (network and server 80 ms)? Assume perfectly even typing.`, R`The gap between two letters is 200 ms.`, R`0 ms: 10 requests, 80 ms. 150 ms: the gap of 200 ms is longer than the waiting time, so still a request after each letter: 10 requests, 230 ms. 250 ms: only one request at the end, 330 ms after the last letter; no suggestions while typing. So with even typing, waiting is either useless or total. Real typing is uneven, and that is why a value between the short and the long gaps works. Measure the gaps of your own people.`],
 [2, R`Repair “breed soup” with whole queries. Searches per million: “bread soup” 400, “breed soup” 0.1, “beer soup” 90. Chances of the mistakes: bread → breed 0.0004, beer → breed 0.000001 (two steps), no mistake 0.95. Compute the shares. What do you show?`, R`Multiply, add, divide.`, R`bread: $400 \times 0.0004 = 0.16$. breed: $0.1 \times 0.95 = 0.095$. beer: $90 \times 0.000001 = 0.00009$. Sum 0.2551. Shares: 63 percent bread soup, 37 percent literal. Not enough for an automatic repair. Show the literal results if there are any, and ask “Did you mean bread soup?”. If the literal search is empty, the evidence for a mistake grows (a real wish usually has results), and repairing with a way back becomes reasonable.`],
 [3, R`Design the test for a new repair module of a shop with parts for cars. 5,000 queries from the log are available. Which groups do you form, what do you count, and which limit decides?`, R`Where is harm most expensive?`, R`Groups: (1) correct ordinary words, (2) real mistakes, (3) part numbers and codes, (4) brand names and rare models, (5) words that are correct but used in the wrong place (“break pads”), (6) other languages. Let two people judge: mistake or not, and the right form. Count for each group: repaired correctly, repaired wrongly, changed although correct, missed. Limit: in groups 3 and 4 no automatic change at all (0 of about 1,000 gives with 95 percent confidence a true rate below 0.3 percent, rule of three). Overall precision of automatic repairs at least 98 percent; for “Did you mean” at least 80. Then test live, and watch how often people return to the original. A weak answer reports only “accuracy 97 percent”: most queries are correct, so doing nothing already gives about 90.`],
 [3, R`The best 10 for each beginning are stored ready. “lemon cake” is withdrawn. Describe exactly what breaks, and compare three repairs: change the lists in place, store 15 instead of 10, or build anew with a block list.`, R`How many beginnings does “lemon cake” have?`, R`It has up to 10 beginnings (l, le, lem, … lemon cake). In each list where it stands, a gap appears, and the eleventh suggestion is unknown there. <b>In place</b>: for each beginning, find the next best again (best-first search), while people are reading: complicated, and caches still have the old one. <b>Store 15, show 10</b>: a gap is filled at once; after 5 withdrawals under the same beginning the reserve is empty; 50 percent more memory for the lists. <b>Block list + new build</b>: check the 15 against the block list for each answer (some hash lookups), show the first 10 allowed, and the nightly build makes clean lists. The best is a combination of the second and third. For caches near the people: short life or the version of the block list in the key.`],
 [3, R`Write the rule for joining two copies of recent searches as precisely as a program: entries with times, marks, a line “cleared up to”. Then show that the order of joining does not matter.`, R`For each query a maximum. For the line also.`, R`State: a map query → (time, kind), and a number $c$. Join(A, B): $c = \max(c_A, c_B)$. For each query in A or B: take the pair with the larger time; if the times are equal, the mark wins (a fixed rule is needed, any will do, if all use it). Then remove <b>searches</b> with time ≤ $c$; marks with time ≤ $c$ can go too, since the line covers them. The maximum does not depend on order ($\max(a, b) = \max(b, a)$), not on grouping, and not on repetition ($\max(a, a) = a$). So all devices reach the same state, in whatever order the messages arrive. The condition: times must be comparable, therefore the server gives them, or one uses pairs (counter, device).`],
 [3, R`From 1 million sessions: “bike” in 20,000, “helmet” in 8,000, both in 2,400; “bike” and “weather” in 3,000 (“weather” in 150,000). Compute share and lift for both pairs. Then judge a proposal to show everything with a support of at least 1,000, sorted by share.`, R`Share = both / 20,000.`, R`helmet: share $2{,}400 / 20{,}000 = 0.12$; in all sessions 0.008; lift 15. weather: share $3{,}000/20{,}000 = 0.15$; in all 0.15; lift 1.0: exactly chance. Sorted by share, “weather” stands first and is useless. Better: minimum support by number of <i>people</i>, lift above about 2, then an order that uses both, for example share × ln(lift): helmet $0.12 \times 2.71 = 0.325$, weather 0. Then the filter for private content, the test for non-empty results, and variety.`],
 [4, R`Your suggestion service answers in 3 ms, but people complain that it is slow. Browser measurements for the slowest 5 percent: 640 ms from the last letter to the picture. Find the possible parts of this time, say how you measure each, and give an order of repairs.`, R`Follow a letter through all stations.`, R`Parts: (1) waiting for a pause, e.g. 200 ms; (2) the browser is busy: large list drawn anew, other scripts; (3) a new connection: name, TLS handshake: 2 to 3 round trips on a mobile network; (4) round trip itself, 50 to 200 ms; (5) queue before the service or a slow gateway; (6) 3 ms in the service; (7) answer thrown away because its number is old, and the person sees nothing until the next one: for fast typists this can add up; (8) drawing. Measure: time marks in the browser at each station with the request number; the server sends back its own time. Order: open the connection when the box gets the focus (−200 ms for the slow group), servers or caches near the people, shorter pause for the first letters, answers for all single letters delivered in advance with the page, draw only changed lines. Speeding up the index is the last point: it has 0.5 percent of the time. A strong answer also says what must <i>not</i> be done: showing old answers to look faster.`],
 [4, R`A hospital wants one search box for doctors: medicines (with completion while typing), guidelines (long texts), and the files of <i>their own</i> patients. Names of medicines are often only one letter apart and a mistake can kill. Design the understanding of the query, completion, repair, sources, rights, and what is logged. State clearly what you refuse to build.`, R`Which behaviour of this unit is dangerous here?`, R`<b>Three sources, never one mixed list</b>: separate groups on the page with separate rights and rules.<br><b>Medicines</b>: completion from the official list, exact beginnings only. No silent repair, ever. If nothing fits: “No medicine with this beginning. Similar names:” with full name, substance, strength and use, and the similar pairs visibly marked (capital letters in the differing part). Choosing needs a click or a clear mark; Enter must not take the first line by itself. The mark stays on the identity of the medicine when the list changes. Withdrawn medicines: block list within a minute, and shown as “withdrawn” rather than simply missing, because a doctor will look for them.<br><b>Guidelines</b>: hybrid search with passages, version and date visible, old versions out of the index. Vectors are useful here, since questions are in everyday words. Synonyms from a medical vocabulary, checked by people, with direction.<br><b>Patients</b>: exact search by number, name and date of birth. The filter “patients in treatment by this doctor” inside the query, taken from the session. Emergency access with a reason and an alarm. No suggestions across patients, no counts for hidden files (“3 more results” would betray something). Similar names: show date of birth, always.<br><b>Logs</b>: access to patient files must be recorded (who, whom, when) and is kept apart from the search log; queries with patient names are never used for suggestions, related searches or training. Recent searches: only on request, never patients on shared machines.<br><b>Refused</b>: automatic repair of medicines, an assistant that states doses without a source, vectors over patient files in a common index, learning from clicks for medicines (popular is not right).<br><b>Test</b>: a list of known confusable pairs, every one must be shown side by side; rights test by a robot; time from letter to picture. A weak answer reuses the recipe design and adds “with encryption”.`]
] });
}
