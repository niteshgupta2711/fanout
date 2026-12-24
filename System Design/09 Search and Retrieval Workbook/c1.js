{
COURSE.push({ id: 'c1', num: '1', title: 'Find it by its words', blurb: 'From reading every text to lists of words: how a search engine finds the right documents, and why it sometimes cannot find a word that you can see.', lessons: [

{ id: 'l1', lv: 1, title: 'Reading everything', goal: 'Say how searching differs from looking something up, and compute why reading all texts does not scale.', b: [
 ['p', R`You run a website with recipes. A visitor remembers a dish: a soup, with tomato, and something green, basil perhaps. She does not know the title. She does not know its number. She types <b>tomato soup basil</b> and expects the dish at the top.`],
 ['p', R`This is a different question from “give me recipe 4711”. With a number there is exactly one right answer, or none. With a few remembered words there are many possible answers, some better than others. That is <b>search</b>: the person describes a need, and the system must guess which texts satisfy it.`],
 ['p', R`Three words that we will use all the time. A <b>document</b> is one thing that can be found: here a recipe. The <b>collection</b> is the set of all documents. The <b>query</b> is the text that the person types. In this unit our whole collection has six recipes, so that you can check everything with your own eyes:`],
 ['p', R`<table class="t"><thead><tr><th>Number</th><th>Text</th></tr></thead><tbody><tr><td>1</td><td>tomato soup with fresh tomato and basil</td></tr><tr><td>2</td><td>quick tomato salad</td></tr><tr><td>3</td><td>hot chicken soup with rice</td></tr><tr><td>4</td><td>pasta with basil and tomato</td></tr><tr><td>5</td><td>fresh fruit salad with honey</td></tr><tr><td>6</td><td>chicken curry with coconut rice</td></tr></tbody></table>`],
 ['p', R`The simplest program reads all 30 words for each query and notes the recipes that contain the words. For six recipes this is perfect. It needs no preparation and is never out of date. Now let the site grow.`],
 ['viz', 's09_scan', 'Our site later has 40 million recipes with 1.2 KB of text each. Before you move the slider: what changes if the texts become twice as long?'],
 ['an', R`Imagine a library without a catalogue. To find books about bees, you open every book. In a private bookcase that is fine. In a city library you would need years, and the next visitor who asks about bees would start again from the first shelf.`],
 ['rule', 'When reading everything is right', R`Reading every document (a <b>scan</b>) costs time in proportion to the <b>size of the collection</b>, for every query again. It is the right choice for small collections, for rare questions, and as a <b>reference</b>: a scan is easy to get right, so you can compare a clever index with it.`],
 ['ex', 'How many servers does the simple program need?', R`40 million recipes, 1.2 KB each. One server compares text in memory at 4 GB per second. 300 queries per second.`, [
   R`Text per query: $40{,}000{,}000 \times 1.2\text{ KB} = 48$ GB.`,
   R`Time per query: $48 / 4 = 12$ seconds. Nobody waits that long.`,
   R`Work per second: 300 queries, each 12 server seconds: $300 \times 12 = 3{,}600$ servers.`,
   R`Even with 3,600 servers each visitor still waits 12 seconds, unless we also split the text of one query over many machines.`]],
 ['trap', R`Building a search engine for 500 documents. A scan over 500 short texts takes well under a millisecond. The index that we are about to build must be kept up to date, and that costs work for ever. Measure first.`],
 ['ck', { k: 'num', q: R`A company has 200,000 help articles with 5 KB of text each. One server reads 4 GB per second. How many milliseconds does one full scan take?`, a: 250, l: 'ms', hint: R`First the total size in GB.`, sol: R`$200{,}000 \times 5\text{ KB} = 1$ GB, and $1 / 4 = 0.25$ s, so 250 ms. With one query every few seconds this may even be good enough.`, miss: [[0.25, R`That is in seconds. The question asks for milliseconds.`], [25, R`Check the size again: 200,000 times 5,000 bytes is one billion bytes.`]] }],
 ['ck', { k: 'choice', q: R`Which of these questions is a <i>search</i> in the sense of this lesson?`, o: [
   [R`Show the order with the number 88213 to its owner`, false, R`One exact item. It is either there or not.`],
   [R`Show all orders of May, sorted by their price`, false, R`An exact condition and an exact order. Everybody agrees on the right answer.`],
   [R`Show the messages that explain how to return a broken lamp`, true, R`The person describes a need. Several messages may help, some more than others, and the system has to judge.`]],
   hint: R`Where is it possible to argue about the best answer?`, sol: R`A lookup has one correct answer. A search has better and worse answers.` }]
]},

{ id: 'l2', lv: 1, title: 'Turn the book around', goal: 'Build an inverted index by hand and read document frequency and term frequency from it.', b: [
 ['p', R`The recipes are stored like this: from the number to the words. Our question goes the other way: from a word to the numbers. So we prepare the opposite direction once, before anybody asks. For every word we write down the recipes that contain it.`],
 ['an', R`At the back of a cookbook there is an index: “basil 12, 47, 103”. The author read the whole book once and wrote these lines. You read one line. All the work of reading was moved to a moment when nobody was waiting.`],
 ['rule', 'Inverted index', R`An <b>inverted index</b> maps every <b>term</b> (a word in the form in which it is stored) to a <b>posting list</b>: the sorted numbers of the documents that contain it. One entry of such a list is a <b>posting</b>.<br><br>
<b>Term frequency</b> (tf): how often the term stands in <i>one document</i>.<br>
<b>Document frequency</b> (df): in how many <i>documents</i> of the collection it stands. That is the length of its posting list.`],
 ['viz', 's09_build', 'Step through the program. Before the step with place 4, say what happens to a word that appears twice in one recipe.'],
 ['p', R`A posting can hold more than the document number. Common contents are the number, the term frequency, and the <b>places</b> of the word in the text. We will use the frequency for ranking in Unit 3 and the places for phrases in Lesson 6. A list that only says “yes, it is in there” is smaller.`],
 ['ex', 'Read the index of the six recipes', R`Which facts can you state without looking at the recipes?`, [
   R`<code>tomato → 1, 2, 4</code>. The list has three entries, so $df = 3$.`,
   R`Recipe 1 holds the word twice, at places 0 and 4. So $tf = 2$ in recipe 1, and $tf = 1$ in recipes 2 and 4.`,
   R`<code>with → 1, 3, 4, 5, 6</code>: $df = 5$ of 6. The word separates almost nothing.`,
   R`<code>honey → 5</code>: $df = 1$. If somebody types it, we are nearly done.`]],
 ['p', R`What did we pay? The index needs space, about as many entries as there are different words per document. It must be changed whenever a recipe changes. And it answers only questions about the terms that we decided to store. Everything in this workbook is a consequence of these three costs.`],
 ['trap', R`Overwriting a recipe in the index and forgetting its old words. Recipe 2 becomes “quick lentil salad”. The program adds 2 to the list of “lentil”, and 2 also stays in the list of “tomato”. A search for tomato now shows a recipe without any tomato. A changed document means: remove the old postings, then add the new ones. Unit 2 shows how engines do that without searching all lists.`],
 ['ck', { k: 'vec', q: R`Look at the six recipes. What is the document frequency of <b>rice</b>, and what is the term frequency of <b>tomato</b> in recipe 4?`, a: [2, 1], l: ['df of rice', 'tf of tomato in 4'], hint: R`One counts recipes. The other counts words inside one recipe.`, sol: R`Rice is in recipes 3 and 6, so $df = 2$. “pasta with basil and tomato” has the word once, so $tf = 1$.` }],
 ['ck', { k: 'choice', q: R`The word “tomato” is written ten more times into recipe 1. Which number of the term “tomato” changes?`, o: [
   [R`Only its term frequency in recipe 1`, true, R`The recipe was in the list before and still counts once.`],
   [R`Only its document frequency in the collection`, false, R`df counts recipes, not words. It stays 3.`],
   [R`Both, because the word is now more common`, false, R`More common inside one text, but not in more texts.`]],
   hint: R`How long is the posting list before and after?`, sol: R`Repetition inside one document never changes df.` }]
]},

{ id: 'l3', lv: 1, title: 'Both words, or either one', goal: 'Combine posting lists with AND, OR and NOT, walking through sorted lists only once.', b: [
 ['p', R`The visitor types two words. There are two honest ways to read that. Perhaps both words are required. Perhaps each word is a hint, and one of them is enough. The index supports both.`],
 ['rule', 'Boolean search', R`<b>A AND B</b>: documents in both lists (the intersection).<br>
<b>A OR B</b>: documents in at least one list (the union).<br>
<b>A NOT B</b>: documents in the first list that are missing in the second.<br><br>
The answer to such a rule is a <b>set</b>. A document is in or out. Nothing says which one is better.`],
 ['viz', 's09_lists', 'Predict the answer for “tomato AND soup” before you look. Then try OR, NOT, and the word “pizza”.'],
 ['p', R`How does a computer intersect two long lists? Because both are sorted, two fingers are enough. Each finger points at one number. Compare the two numbers. The smaller one cannot be in the other list any more, because that list has already moved past it. So move that finger. If the numbers are equal, write the number down and move both.`],
 ['viz', 's09_merge', 'Press “One step” and say before each step which finger moves. Count the comparisons for AND, then switch to OR and start again.'],
 ['ex', 'Which list comes first?', R`Query: rare word (1,000 documents) AND medium word (100,000) AND common word (10 million).`, [
   R`Start with rare and medium: at most $1{,}000 + 100{,}000 = 101{,}000$ comparisons. The result has at most 1,000 documents.`,
   R`Intersect that with the common list. Two fingers would walk through 10 million entries for 1,000 candidates.`,
   R`Better: for each of the 1,000 candidates, <i>jump</i> to the right place in the long list. Unit 2 shows how.`,
   R`If you start with the two long lists instead, you walk through 10.1 million entries and may carry up to 100,000 candidates into the next round.`]],
 ['p', R`So for AND, begin with the shortest list. The document frequency tells you which one that is, and it costs nothing, because it is stored beside the word. It is a good rule, not a perfect one: two medium lists that hardly overlap can give a smaller result than the pair with the shortest list.`],
 ['trap', R`An unknown word in an AND query. “tomato soup” finds recipe 1. “tomato soup vegann”, with a typing error, finds nothing: the third list is empty, and an intersection with an empty list is empty. In production this looks like “search is broken”, and nobody sees an error message.`],
 ['ck', { k: 'choice', q: R`In our six recipes, what does “basil NOT soup” return?`, o: [
   [R`Recipes 1 and 4, because both contain basil`, false, R`Recipe 1 also contains soup, so NOT removes it.`],
   [R`Only recipe 4, which has basil and no soup`, true, R`basil → 1, 4. soup → 1, 3. Take 1 away.`],
   [R`Recipes 3 and 4, one from each of the lists`, false, R`Recipe 3 has soup and no basil. It is not in the first list.`]],
   hint: R`Write down both lists first.`, sol: R`$\{1, 4\}$ without $\{1, 3\}$ gives $\{4\}$.` }],
 ['ck', { k: 'num', q: R`List A is <code>3, 8, 10</code>. List B is <code>1, 8, 9, 12</code>. You intersect them with two fingers. How many comparisons of two numbers are made until one list is finished?`, a: 5, l: 'comparisons', hint: R`Start with 3 and 1. The smaller number moves.`, sol: R`3–1 (B moves), 3–8 (A moves), 8–8 (match, both move), 10–9 (B moves), 10–12 (A moves, A is finished). That is 5.`, miss: [[7, R`7 is the sum of the lengths, the upper limit. A match moves both fingers, and the walk ends when one list is finished.`], [4, R`Do not forget the comparison 10–12: only then is list A finished.`]] }]
]},

{ id: 'l4', lv: 2, title: 'From text to terms: the analyzer', goal: 'Describe the steps from raw text to terms and find a mismatch between the document side and the query side.', b: [
 ['p', R`A visitor types <b>Tomatoes</b>. Our index knows <code>tomato</code>. For a computer these are two different strings, and the search finds nothing. The person can <i>see</i> the word tomato on the page. She will not believe that the search is right.`],
 ['p', R`So we do not store the words as they are written. Every text first goes through an <b>analyzer</b>: a fixed chain of small steps that turns text into terms.`],
 ['rule', 'The usual chain', R`<b>1. Tokenise</b>: cut the text into words (<b>tokens</b>).<br>
<b>2. Normalise</b>: small letters, one form for equal characters (é can be stored in two ways in Unicode), perhaps without accents.<br>
<b>3. Stem</b>: cut endings, so that “cooking”, “cooks” and “cooked” become one term. A <b>stemmer</b> uses rules; a <b>lemmatiser</b> uses a dictionary and is slower and more exact.<br>
<b>4.</b> Perhaps drop or replace some words (Lessons 5 and 9).<br><br>
<b>The one law:</b> the terms of the query must be built so that they can meet the terms of the document. In the simplest case that means: the <b>same analyzer on both sides</b>.`],
 ['viz', 's09_analyze', 'Set the two sides to different steps and find a word that fails. Then find a setting where all five queries are found.'],
 ['an', R`Think of a cloakroom that sorts coats by the first letter of the name. It does not matter whether they use first names or family names. But if the coat goes in under the family name and you ask with the first name, it is lost, although it hangs right there.`],
 ['ex', 'Follow one sentence', R`Text: “Don’t burn the Onions!”`, [
   R`Tokenise at everything that is not a letter or an apostrophe: <code>Don’t</code>, <code>burn</code>, <code>the</code>, <code>Onions</code>. The exclamation mark disappears.`,
   R`Small letters: <code>don’t</code>, <code>burn</code>, <code>the</code>, <code>onions</code>. Decide what to do with the two kinds of apostrophe, ’ and '. Many phones type the first, many keyboards the second.`,
   R`Stem: <code>onions</code> → <code>onion</code>.`,
   R`Check with a query: <code>ONION</code> → <code>onion</code> ✓ found. <code>dont</code> → <code>dont</code> ✗ not found, unless a step also removes the apostrophe on both sides.`]],
 ['p', R`Each step wins some matches and loses some meaning. Without accents, “pâté” (a meat dish) and “pate” become equal, which is good for lazy typists. A stemmer that maps “universal” and “university” to the same stem joins two subjects that have nothing to do with each other. This is why many systems keep <b>two versions of a field</b>: one exact, one stemmed. A match in the exact version earns more points.`],
 ['trap', R`Changing the analyzer of a live system on the query side only. All new queries are cut in the new way, and all documents were cut in the old way. Nothing crashes. Some words are just never found again, until somebody re-indexes every document. Write the version of the analyzer into the index, and treat a change as a rebuild (Unit 6).`],
 ['ck', { k: 'choice', q: R`Documents are stored in small letters and stemmed. The query side only makes small letters. Which query fails, although recipe 2 “quick tomato salad” is in the index?`, o: [
   [R`TOMATO`, false, R`Small letters give <code>tomato</code>, and that is the stored term.`],
   [R`tomatoes`, true, R`The query side looks for <code>tomatoes</code>. The index only has the stem <code>tomato</code>.`],
   [R`Salad`, false, R`Becomes <code>salad</code>, and the stem of salad is salad.`]],
   hint: R`Which word would be changed by the step that is missing?`, sol: R`The mismatch only hurts words that the missing step would have changed. That is why such bugs survive simple tests.` }],
 ['ck', { k: 'choice', q: R`You search part numbers such as “AB-120/7”. Which analyzer is the best start for this field?`, o: [
   [R`Split at every sign, make small letters, and stem the words like text`, false, R`Then “AB-120/7” and “AB 7 120” contain the same terms, and single pieces such as 7 match thousands of parts.`],
   [R`Keep the whole number as one term, after unifying case and spaces`, true, R`The number is an identifier, not a sentence. You can add a second field with pieces for people who remember only a part.`],
   [R`Do not index the field, because numbers have no meaning for search`, false, R`Part numbers are often the most frequent queries of a shop.`]],
   hint: R`Is a part number made of words?`, sol: R`Choose the analyzer for each field from the questions that people ask about it.` }]
]},

{ id: 'l5', lv: 3, title: 'Words without spaces, and pieces of words', goal: 'Choose between a dictionary, word pairs of characters and n-grams for texts in which spaces do not help.', b: [
 ['p', R`Our analyzer cuts at spaces. In Chinese, Japanese and Thai, words are written without spaces. In German, words are glued together: “Kartoffelsuppe” is potato soup in one word, and somebody who types “Suppe” will not find it. In program code, people search for the middle of a name: “Timeout” in <code>setConnectTimeoutMs</code>.`],
 ['p', R`There are two families of answers. The first tries to find the real words with a <b>dictionary</b> or a trained model. The second gives up on words and stores <b>all short pieces</b> of the text.`],
 ['rule', 'n-grams', R`An <b>n-gram</b> is a piece of $n$ neighbouring characters. The 3-grams (trigrams) of “basil” are <code>bas</code>, <code>asi</code>, <code>sil</code>. A text with $L$ characters has $L - n + 1$ of them.<br><br>
To search for a piece of text, cut it into the same n-grams, intersect their lists, and then <b>check the candidates</b>: all pieces may be present in the wrong order.`],
 ['p', R`<table class="t"><thead><tr><th>Way</th><th>Good</th><th>Bad</th></tr></thead><tbody>
<tr><td>Dictionary or model</td><td>Few terms, real words, good ranking</td><td>New words and names are cut wrongly, and document and query may be cut differently</td></tr>
<tr><td>Pairs of characters (2-grams)</td><td>Simple, finds everything, the usual start for Chinese and Japanese</td><td>Some false matches, more postings</td></tr>
<tr><td>3-grams with a check</td><td>Finds any piece of 3 or more characters, also in code</td><td>Large index, and pieces of 1 or 2 characters are not covered</td></tr>
<tr><td>Splitting compounds</td><td>“Suppe” finds “Kartoffelsuppe”</td><td>Needs a list of parts, and splits some names that it should not split</td></tr></tbody></table>`],
 ['ex', 'What do trigrams cost?', R`An English text of 6,000 characters has about 1,000 words. Compare the number of entries, places included.`, [
   R`Word index with places: about 1,000 places to store.`,
   R`Trigram index with places: $6{,}000 - 2 = 5{,}998$ places. Six times as many.`,
   R`The lists are also longer: there are only some ten thousand frequent trigrams, but millions of words.`,
   R`So code search engines often store only the <i>document numbers</i> for trigrams, not the places, and read the candidate files afterwards.`]],
 ['p', R`The two families can live together. Store the words for ranking and the pieces as a second field that is asked only when the words find too little. Pay attention to one detail of dictionary cutting: the cut depends on the neighbours. A long document and a short query may be cut at different positions, and then the terms do not meet. Character pairs do not have this problem, because every pair is stored.`],
 ['trap', R`Testing search only in English. The six assumptions “spaces separate words”, “case can be ignored”, “accents are decoration”, “words end in s”, “one letter is one character code” and “text runs from left to right” are all false in some language that your users type.`],
 ['ck', { k: 'num', q: R`How many trigrams does the word <b>coriander</b> have (9 letters, no padding at the ends)?`, a: 7, l: 'trigrams', hint: R`$L - n + 1$.`, sol: R`$9 - 3 + 1 = 7$: cor, ori, ria, ian, and, nde, der.`, miss: [[6, R`Do not forget the $+1$: the last piece starts at letter 7.`], [3, R`Pieces overlap. They start at every letter.`]] }],
 ['ck', { k: 'choice', q: R`A trigram index stores only document numbers. A search for “ananas” (ana, nan, nas) returns a file. Must the program still read the file?`, o: [
   [R`No, because a file with all the trigrams must contain the word`, false, R`“banana nasal” contains ana, nan and nas, and no “ananas”.`],
   [R`Yes, because the pieces may stand in different parts of the file`, true, R`The lists give a necessary condition. Only the text itself can confirm the match.`],
   [R`Only if the word appears more than once in the same file`, false, R`The problem is the order and position of the pieces, not the number of matches.`]],
   hint: R`Can you invent a text that contains all pieces but not the word?`, sol: R`Candidates first, then a check. You will meet this pattern again with vectors in Unit 7.` }]
]},

{ id: 'l6', lv: 2, title: 'Side by side: places and phrases', goal: 'Answer a phrase query with positions, and say what a missing word does to them.', b: [
 ['p', R`A visitor searches for “<b>fresh tomato</b>” with quotation marks. Recipe 1 has both words side by side. A recipe such as “tomato salad with fresh basil” also has both words, but not that phrase. Document numbers cannot tell the two apart. We need the places.`],
 ['rule', 'Phrase match', R`Store with each posting the <b>places</b> of the term (counted in words, from 0). The phrase “$a\;b$” is in a document if there is a place $p$ of $a$ such that $p + 1$ is a place of $b$.<br><br>
With a <b>window</b> (often called slop) of $s$ words, we also accept pairs with up to $s$ other words in between.`],
 ['viz', 's09_phrase', 'Try “tomato basil” and raise the slider until it matches. Then try “tomato fresh”: why does it never match, even with 4 words in between?'],
 ['p', R`The figure uses one simple rule: the words must come in the order of the query. Engines differ here. In Lucene, and so in Elasticsearch, the slop counts <i>moves of words</i>, and with a slop of 2 even two swapped words match. Read the manual of your engine before you promise something to users.`],
 ['ex', 'Check the phrase “soup with rice”', R`Places in recipe 3, “hot chicken soup with rice”: soup 2, with 3, rice 4. In a new recipe 9, “rice with soup”: rice 0, with 1, soup 2.`, [
   R`Both recipes have all three words, so the document lists give 3 and 9.`,
   R`Recipe 3: soup at 2, with at $2 + 1 = 3$ ✓, rice at $2 + 2 = 4$ ✓. Match.`,
   R`Recipe 9: soup at 2 needs “with” at 3. It is at 1 ✗. No match.`,
   R`Work: for the phrase we read places only for documents that already have all words. That is why places are stored separately from document numbers (Unit 2).`]],
 ['p', R`Places are the largest part of most text indexes, often more than half. You can leave them out for fields in which nobody needs phrases, such as tags. But do not advertise exact phrases then.`],
 ['trap', R`Dropping frequent words <b>and closing the gap</b>. The text “ham and eggs” becomes ham 0, eggs 1 if “and” is removed and the counting goes on. Then the phrase “ham eggs” matches a text that does not contain it. Correct is: remove the word, keep its place empty: ham 0, eggs 2.`],
 ['ck', { k: 'num', q: R`Text: “stir the rice, then let the rice rest”. Places are counted from 0. The term <b>rice</b> stands at two places. What is the larger one?`, a: 6, l: 'place', hint: R`Write the words in a row and count from 0.`, sol: R`stir 0, the 1, rice 2, then 3, let 4, the 5, rice 6, rest 7. Two places, 2 and 6.`, miss: [[7, R`You started counting at 1.`], [2, R`That is the smaller one.`]] }],
 ['ck', { k: 'choice', q: R`An index stores only document numbers and term frequencies. Which query can it <i>not</i> answer exactly?`, o: [
   [R`Recipes that contain both “sour” and “cream”`, false, R`An intersection of two lists. The numbers are enough.`],
   [R`Recipes in which “cream” appears at least three times`, false, R`The term frequency says this.`],
   [R`Recipes in which “cream” directly follows “sour”`, true, R`This needs places. Without them the engine must read the texts of all candidates.`]],
   hint: R`Which question is about order?`, sol: R`Frequencies count, places locate.` }]
]},

{ id: 'l7', lv: 2, title: 'Must, may, and not allowed', goal: 'Split a request into conditions, scoring words and wishes, and name what a relevance score may never decide.', b: [
 ['p', R`A real request is more than a few words. The visitor types “chicken soup”, has ticked “ready in 30 minutes”, and is logged in to an account that may see the private recipes of her family. These parts must be treated differently.`],
 ['rule', 'Three kinds of conditions', R`<b>Filter</b>: must be true, gives no points. Permissions, availability, chosen categories, price limits.<br>
<b>Required words</b>: must match, and the match gives points.<br>
<b>Optional words and signals</b>: need not match, but add points. Title matches, words side by side, freshness.<br><br>
<b>A score orders the documents that are allowed. It never decides what is allowed.</b>`],
 ['viz', 's09_need', 'Sort the eight wishes into the three kinds.'],
 ['p', R`Filters have a second advantage. A filter such as “vegetarian” is the same for thousands of visitors, and its answer is just a set of document numbers. The engine can keep that set in memory and combine it with any query. A scored condition cannot be reused so easily.`],
 ['p', R`The path of one request then looks like this: analyse the words, take the lists, combine them with the filters, give scores to the documents that are left, keep the best ten, and fetch the stored texts of these ten to display them. Reading the texts comes last, for ten documents and not for ten thousand.`],
 ['ex', 'Build the request', R`“chicken soup”, 30 minutes at most, not deleted, photo preferred.`, [
   R`Filter: <code>minutes &lt;= 30</code>, <code>deleted = false</code>.`,
   R`Required, with points: <code>chicken</code>, <code>soup</code>. (Or: at least one of them. That is a product decision, see Lesson 8.)`,
   R`Optional: <code>has_photo = true</code> with a small bonus.`,
   R`Test: a recipe with 45 minutes, a perfect title and a photo. It must not appear at any place. ✓ The filter removes it.`]],
 ['trap', R`Expressing a hard rule as a big number of points: “give allowed documents +1000”. It works in every test. Then a query with few results shows the forbidden documents at the end of the list, because low points are still points. In one line: points for wishes, filters for rules.`],
 ['p', R`A famous detail of Elasticsearch belongs here. Its combined query has the parts <code>must</code>, <code>filter</code>, <code>should</code> (optional) and <code>must_not</code>. If you only write <code>should</code> words, at least one of them has to match. As soon as you add a <code>filter</code>, the default changes: now <i>zero</i> of them have to match, and every document that passes the filter comes back. Set <code>minimum_should_match</code> yourself.`],
 ['ck', { k: 'choice', q: R`A shop hides products that are out of stock by subtracting 50 points from their score. What will customers see one day?`, o: [
   [R`Out-of-stock products in searches with few other matches`, true, R`They are only moved down. If nothing else matches, they are the first result.`],
   [R`Slower searches, because an engine cannot sort products with negative scores`, false, R`Sorting negative numbers is no problem.`],
   [R`Available products hidden behind products without stock`, false, R`The penalty pushes in the right direction. The problem is that it does not remove.`]],
   hint: R`Think of a query with exactly one match.`, sol: R`“May not be shown” is a filter. “Prefer not to show” is a score.` }],
 ['ck', { k: 'choice', q: R`Why is it useful that a filter gives no points?`, o: [
   [R`Because documents without points are always shown at the end`, false, R`Filters remove documents. They do not move them.`],
   [R`Because its result is a plain set that can be kept and reused`, true, R`“vegetarian” gives the same set for every query and every visitor.`],
   [R`Because then the filter can be applied after the ten best were chosen`, false, R`Dangerous: if all ten are removed, the page is empty although good matches exist further down.`]],
   hint: R`What does the engine have to remember about a filter? What about a score?`, sol: R`A set is the same for all queries. A score depends on the query.` }]
]},

{ id: 'l8', lv: 3, title: 'Strict first, then wider', goal: 'Design groups of matches from strict to loose without repeats, false promises or lost rules.', b: [
 ['p', R`A visitor searches for <b>chicken salad</b>. No recipe has both words. With AND the page is empty. With OR it shows a fruit salad and a chicken curry, as if they were good answers. Neither is quite right. A third way is to look for complete matches first, and to offer partial matches behind them, honestly labelled.`],
 ['rule', 'Groups (tiers)', R`Define an ordered list of rules, from strict to loose. A document belongs to the <b>first</b> rule that it satisfies, and appears once.<br><br>
1. Order by group. 2. Within a group, order by score. 3. Cut to the page size <b>last</b>.<br><br>
Filters and permissions apply in <b>every</b> group.`],
 ['viz', 's09_tiers', 'Choose “hot tomato soup with basil” and compare the second rule with the third. Which recipe is treated unfairly by the second rule?'],
 ['p', R`With five words, “any word” is a very wide group: a recipe that matches four words stands beside one that matches only “with”. So use <b>coverage</b>: all five words, any four, any three. Many engines offer this as a minimum number of matching words. Mind the difference: such a minimum decides who is <i>in</i>. It does not by itself order the groups.`],
 ['ex', 'Fill a page of four', R`Query “chicken soup with rice” on the six recipes. Count different words found: recipe 1 has 2, recipe 3 has 4, recipe 4 has 1, recipe 5 has 1, recipe 6 has 3.`, [
   R`Four words: recipe 3.`,
   R`Three words: recipe 6 (chicken, with, rice).`,
   R`Two words: recipe 1 (soup, with). One word: recipes 4 and 5 (with).`,
   R`Page of four: 3, 6, 1, 4. Recipe 5 has the same coverage as 4 and is cut. A score would decide between them, not the number.`,
   R`Honest label: “1 recipe with all words. More with some of your words:”.`]],
 ['p', R`When should the engine stop widening? Two common contracts: <b>always</b> add the wider groups behind, or widen <b>only if</b> the strict group does not fill the page. The second saves work: the wide query is not even run. But the length of the result list then depends on details, and page 2 must follow the same rule as page 1.`],
 ['trap', R`Cutting before removing repeats. The strict group gives 10 results and the wide group gives 10. The wide group contains the strict matches again. Cut to 10 after joining the lists naively, and the visitor sees the same recipe twice while good ones are missing. First remove repeats, then cut.`],
 ['trap', R`Widening by accident. If a person writes “sour cream” in quotation marks, or uses an “all words” box, a silent fallback breaks the promise. Loosen only what the person did not demand, and never loosen a permission filter in the wider rule.`],
 ['ck', { k: 'num', q: R`Query with 4 different words. Group 1: all 4 words, 3 documents. Without groups, 40 documents contain at least 3 words, and 200 contain at least 1 word. How many documents are in the group “exactly 3 words”?`, a: 37, l: 'documents', hint: R`“At least 3” includes “all 4”.`, sol: R`$40 - 3 = 37$. The documents of a stricter group must not appear again.`, miss: [[40, R`These 40 still contain the 3 complete matches.`], [160, R`$200 - 40$ is the number with one or two words.`]] }],
 ['ck', { k: 'choice', q: R`An engineer gives complete matches a bonus of 5 points instead of using groups. When is this <i>not</i> the same as groups?`, o: [
   [R`When a partial match has a score that is more than 5 points higher`, true, R`A rare word repeated often can easily give such a lead. Then the partial match is first.`],
   [R`When more than one document is a complete match for the query`, false, R`Then both get the bonus, and the score decides between them, as in a group.`],
   [R`When no document is a complete match for the query`, false, R`Then nobody gets the bonus, and both designs show partial matches by score.`]],
   hint: R`What would have to happen for the order to be wrong?`, sol: R`A bonus is a wish, a group is a guarantee. Both are legitimate, but they are different promises.` }]
]},

{ id: 'l9', lv: 3, title: 'Words that are everywhere', goal: 'Decide what to do with very frequent words, using numbers instead of a ready-made list.', b: [
 ['p', R`In English, “the” makes up about 6 of every 100 words. It is in almost every longer text. Its posting list is nearly as long as the collection, and it tells us nothing about any recipe. Early search engines saved the space and deleted such <b>stop words</b> from all texts and all queries.`],
 ['p', R`Then come the queries that consist of nothing else. “To be or not to be.” The band “The Who”. The vitamin “A”. The book “It”. With a classical stop list, these queries are <i>empty</i>.`],
 ['rule', 'What frequent words cost, and what they give', R`<b>Cost</b>: long lists to store and to walk through.<br>
<b>Use</b>: phrases, names, negations (“without sugar”), directions (“from Oslo to Rome”).<br><br>
Modern default: <b>keep all words in the index</b>, let the ranking give frequent words almost no weight, and make the engine skip them when they cannot change the ten best results (Unit 4).`],
 ['ex', 'How frequent is frequent?', R`Decide by document frequency as a share of the collection. Six recipes.`, [
   R`<code>with</code>: $5 / 6 \approx 83$ percent. <code>tomato</code>: $3 / 6 = 50$ percent.`,
   R`A rule “drop everything above 40 percent” would delete <i>tomato</i> from a recipe site for tomato lovers. Frequent in the collection does not mean useless.`,
   R`Test the queries: “salad without onions”. Dropping “without” reverses the meaning.`,
   R`Decision: keep every word. The space for <code>with</code> is five small numbers.`]],
 ['p', R`If frequent words really become a measured problem, there are gentler tools than deletion. <b>Use them only in phrases</b>: a query with quotation marks looks at “the”, a loose query ignores it as long as another word is present. Or store <b>pairs</b>: whenever a frequent word stands beside another word, store the pair as one extra term, such as <code>the_who</code>. The list of the pair is short, and the phrase becomes a simple lookup. Large book archives have used this trick.`],
 ['trap', R`Copying a stop list from the internet. The usual English lists contain “it”, “us”, “who”, “can” and “not”. In a shop for computers, “it” is a department. In a legal archive, “not” may be the most important word of a sentence. And a list for one language deletes real words of another: “die” is an article in German and a verb in English.`],
 ['ck', { k: 'choice', q: R`A system drops “to” and closes the gaps in the places. Which wrong result can follow?`, o: [
   [R`The phrase “bread butter” matches the text “bread to butter”`, true, R`Without “to”, the two words became neighbours in the index, though not in the text.`],
   [R`The word “butter” is no longer found in the text “bread to butter”`, false, R`“butter” is still there, only at a wrong place.`],
   [R`The phrase “bread to butter” no longer matches its own text`, false, R`If the query drops “to” in the same way, it still matches. That is why the bug hides so well.`]],
   hint: R`Which words are neighbours after the deletion?`, sol: R`The fix is to leave an empty place where the word was.` }],
 ['ck', { k: 'num', q: R`A collection has 8 billion words. The word “the” makes up 6 percent of them. Each stored place needs 1 byte. How many GB do the places of “the” need?`, a: 0.48, l: 'GB', hint: R`6 percent of 8 billion places.`, sol: R`$0.06 \times 8 = 0.48$ billion places, so 0.48 GB. That was a fortune in 1995. Today it is not worth a broken query.`, miss: [[480, R`That is in MB. The question asks for GB.`]] }]
]},

{ id: 'l10', lv: 4, title: 'A pattern as a search query', goal: 'Turn a regular expression into conditions on n-grams, and recognise patterns for which no index helps.', b: [
 ['p', R`An engineer wants to search 2 billion lines of code with a <b>regular expression</b>, a pattern such as <code>/fresh (tomato|fruit)/</code>, in which the bar means “or” and a dot stands for any character. No list of words contains the answer. Must we read everything again?`],
 ['p', R`We cannot look up the pattern. But we can ask: <i>which pieces must every match contain?</i> Every match of <code>/basil/</code> contains bas, asi and sil. So all matches lie in the intersection of three trigram lists. That set may be a thousand times smaller than the collection, and on it we run the real pattern.`],
 ['rule', 'From pattern to trigram condition', R`Let $T(e)$ be a condition that every text with a match of $e$ satisfies.<br>
• fixed text of 3 or more characters: all its trigrams, joined by AND<br>
• $e_1$ followed by $e_2$: $T(e_1)$ AND $T(e_2)$, plus the trigrams across the border, if the letters there are known<br>
• $e_1$ or $e_2$: $T(e_1)$ <b>OR</b> $T(e_2)$<br>
• $e^*$ (zero or more times): <b>no condition</b>, because zero times is allowed<br>
• fewer than 3 known letters in a row: no condition<br><br>
The condition is <b>necessary</b>, so no match is lost. It is not sufficient, so every candidate is tested.`],
 ['viz', 's09_regex', 'Predict the condition for each pattern before you choose it. Which pattern makes the index useless, and which reads five recipes in vain?'],
 ['p', R`The proof is one line for each case. Take the bar: a match of “$e_1$ or $e_2$” is a match of one of them, so it satisfies $T(e_1)$ or it satisfies $T(e_2)$. For the star: the empty text is a match of $e^*$, and it contains no trigram at all, so any condition would lose it.`],
 ['ex', 'A short class of letters', R`Pattern <code>/s[ao][lu]/</code>: s, then a or o, then l or u.`, [
   R`No fixed trigram is visible. But the pattern stands for only $1 \times 2 \times 2 = 4$ texts: sal, sau, sol, sou.`,
   R`So the condition is <code>sal OR sau OR sol OR sou</code>.`,
   R`With <code>/s..p/</code> there are $256 \times 256 = 65{,}536$ texts if any byte is allowed. Writing them all out would be slower than reading. Here we give up and scan.`,
   R`A good planner sets a limit, for example 100 alternatives, and otherwise uses the condition “everything”.`]],
 ['p', R`This idea ran the public Google Code Search, and Russ Cox described it in 2012. GitHub presented its own engine for code search in 2023. There, common trigrams such as <code>for</code> had lists that were far too long. The answer was grams of <b>different length</b>: rare neighbours of letters are used as borders, so that frequent areas are covered by longer and rarer pieces. The document and the query can compute the same borders without knowing each other.`],
 ['trap', R`Trusting the average. Most patterns become fast, and one user types <code>/.*/</code> or <code>/a.*b/</code>. Without a limit on time and on bytes read, this one request reads the whole collection on every machine. And the pattern itself can be an attack: some regex engines need exponential time for patterns such as <code>(a+)+$</code>. Use an engine with guaranteed linear time, such as RE2.`],
 ['ck', { k: 'choice', q: R`Which is the <i>strongest</i> trigram condition for <code>/(tom|to)mato/</code> that loses no match?`, o: [
   [R`tom AND omm AND mma AND mat AND ato`, false, R`That is only true for the branch “tommato”. The text “tomato” has no <code>omm</code>, so a real match would be lost.`],
   [R`tom AND mat AND ato`, true, R`These three pieces are in both possible texts, and no other piece is.`],
   [R`tom OR (mat AND ato)`, false, R`It loses nothing, but it is weaker than necessary: it also lets in texts that contain only “tom”.`]],
   hint: R`Write down the two possible texts and compare their trigrams.`, sol: R`“tommato”: tom, omm, mma, mat, ato. “tomato”: tom, oma, mat, ato. Common to both: tom, mat, ato.` }],
 ['ck', { k: 'num', q: R`A trigram condition leaves 0.2 percent of 5 million files as candidates. A file has 8 KB. One machine reads and tests 1 GB per second. How many milliseconds does the test of all candidates take?`, a: 80, l: 'ms', hint: R`How many files are left, and how many MB are they?`, sol: R`$5{,}000{,}000 \times 0.002 = 10{,}000$ files, $10{,}000 \times 8\text{ KB} = 80$ MB, and at 1 GB per second that takes 80 ms. A full scan would read 40 GB and take 40 s.`, miss: [[40000, R`That is the full scan of all 5 million files.`], [0.08, R`That is in seconds.`]] }]
]}
],
practice: [
 [1, R`Build the inverted index (without places) for three notes: 1 “red bus stop”, 2 “bus to the red bridge”, 3 “bridge closed”. Then answer “red AND bridge”.`, R`Go through the notes in order and add the number to the list of each word.`, R`red → 1, 2. bus → 1, 2. stop → 1. to → 2. the → 2. bridge → 2, 3. closed → 3.<br>red AND bridge = {1, 2} ∩ {2, 3} = {2}. Check with the text: note 2 has both words ✓. A weak answer lists “bus” twice for one note. If a word stood twice in a note, the number would still appear once.`],
 [1, R`A colleague says: “Search is just SQL with LIKE '%word%'.” Name one case in which he is right and three things that LIKE does not give him.`, R`Think of size, of word forms, and of order.`, R`He is right for a small table and rare use, for example an admin page with 3,000 rows. What is missing: (1) speed: a pattern that starts with % cannot use a normal sorted index, so all rows are read; (2) language: “tomatoes” does not find “tomato”, and “ham” finds “shame”; (3) order: LIKE says yes or no, not better or worse. A strong answer adds: PostgreSQL has a trigram index that makes LIKE fast, and full-text search inside the database, which is enough for many products.`],
 [2, R`Posting lists: A = 2, 4, 9, 15, 16, 23 and B = 4, 8, 15, 23, 42. Do the AND with two fingers. Write down every comparison and the result.`, R`Move the finger with the smaller number.`, R`2–4 (A), 4–4 match, 9–8 (B), 9–15 (A), 15–15 match, 16–23 (A), 23–23 match, A is finished. 7 comparisons. Result 4, 15, 23. The number 42 was never looked at.`],
 [2, R`A user complains: “I search for <i>Café</i> and get nothing, but the café is on your page.” List the checks you make, in order.`, R`First find out whether the document is in the index at all.`, R`1. Is the document in the index, with its current version? (Search for another word of the same text.) 2. Which terms were stored for this text? Most engines have an “analyze” command: <code>café</code>, <code>cafe</code>, or <code>caf</code> plus a broken character? 3. Which terms does the query give? 4. Are both texts in the same Unicode form? “é” can be one code point or an e plus an accent, and both look the same. 5. Is a filter removing it (language, permission)? The usual cause is a mismatch at step 2 or 4. A weak answer starts to change the ranking, although the document never reached the ranking.`],
 [2, R`You must support the search “title begins with these letters”, ordered by popularity, and also “word anywhere in the text”. Which fields and which analyzers do you create?`, R`One field may be stored in several ways.`, R`<b>text</b>: words, small letters, stemmed, with places. <b>text.exact</b>: the same without stemming, more points for a match. <b>title.prefix</b>: small letters, kept as one term or cut into prefixes (“to”, “tom”, “toma”), because a word index cannot answer “begins with” cheaply for ranked results. On the query side of the prefix field, do <i>not</i> cut into prefixes: the query “tom” must stay “tom”, or it would match everything that begins with “t”. This is a case in which the two sides are different on purpose.`],
 [3, R`A news site has articles in 12 languages in one index. How do you analyse them? Think about the query, whose language you do not know.`, R`What happens to the word “die” or “gift”?`, R`Documents: detect the language once, at indexing time, from a long text, which works well. Store the text in a field per language (<code>text_de</code>, <code>text_en</code>) with its own analyzer, plus one common field with light treatment (small letters, character pairs for Chinese and Japanese). Query: two words are too short for reliable detection. Use the language of the interface and of the account as a hint, and search the common field and the one or two likely language fields; the best field wins. A filter on language should be visible and removable. A weak answer uses one English analyzer for all, which destroys Turkish (I and ı), German compounds and all languages without spaces.`],
 [3, R`Your strict group is “all words in the title”. A visitor searches “grandmother’s apple cake recipe” and gets nothing in this group, although “Apple cake” is a perfect answer. Propose rules that are strict but not foolish.`, R`Which words carry the need?`, R`Options: (1) Require all words, but anywhere in the document, not only in the title. (2) Require coverage by <i>weight</i> instead of by count: “apple” and “cake” are rare and important, “recipe” is on every page of this site. Demand, for example, 70 percent of the total weight of the query (weights in Unit 3). (3) Remove words that describe the site itself (“recipe”) from the requirement, but keep them for points. Then test with real queries: how often is the strict group empty, and how often is the first result of the wider group chosen? A strong answer also says what stays strict: quoted phrases, filters and negations.`],
 [3, R`Find the bug. A team removes stop words from documents and queries. Support reports that the search for the album “The The” returns all 40 million documents. How can that happen, and what is the right behaviour?`, R`What is left of the query after the analyzer?`, R`The analyzer removes both words, so the query is empty. The program then treats “no conditions” as “no restriction” and returns everything. Two errors: the stop list, and the wrong meaning of an empty query. Correct: distinguish “the person typed nothing” (show a start page) from “the analyzer left nothing”. In the second case, repeat the query with an analyzer that keeps all words. Better still, do not remove words at all.`],
 [4, R`Prove that for AND over sorted lists of lengths $m$ and $n$, two fingers need at most $m + n - 1$ comparisons, and give two lists that need exactly that many.`, R`What does every comparison achieve?`, R`Each comparison moves at least one finger forward by one place. The walk ends when one finger leaves its list. Before the last comparison, neither list is finished, so at most $m - 1$ and $n - 1$ steps have been made, together at most $m + n - 2$. One more comparison ends the walk: at most $m + n - 1$.<br>Worst case: the lists alternate, for example A = 1, 3, 5 and B = 2, 4, 6. Comparisons: 1–2, 3–2, 3–4, 5–4, 5–6: that is $3 + 3 - 1 = 5$, and then A is finished. The result is empty. A weak answer says “$m + n$” without saying what is counted. A strong one adds that for $m \ll n$ this method is wasteful, because jumping needs only about $m \log_2 (n/m)$ steps.`],
 [4, R`Design the search inside a chat product where messages are 5 words long, half of them in languages without spaces, with emoji, code snippets and typing errors. What do you store, and what do you refuse to promise?`, R`Start with what people look for in old messages.`, R`People look for: a name, a rare word, a link, a file name, a sentence they half remember. Store: (1) words in small letters without stemming, because short informal texts and names suffer from stemming; (2) 2-grams for scripts without spaces, decided by the script of each character run, not per message, since messages mix languages; (3) links and file names cut into parts and also whole; (4) emoji as terms; (5) sender, room and time as filters, since “from Ana, last spring” is the strongest hint. Order mainly by time, then by match quality. Refuse: exact phrase search across languages without spaces with perfect word borders, stemming for all languages, and regular expressions over all rooms. Numbers matter: with 5 words per message and 20 bytes of fixed data per message, the overhead per document is larger than the text, so the size is dominated by document count. Permission (is this account in the room, and since when?) is a filter on every query, see Unit 6.`]
] });
}
