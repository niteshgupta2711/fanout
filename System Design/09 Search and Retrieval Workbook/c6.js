{
COURSE.push({ id: 'c6', num: '6', title: 'Where documents come from', blurb: 'A perfect ranking over old, doubled or secret documents is worthless. How changes reach the index in the right order, how it is rebuilt without a pause, how a crawler collects the pages of others politely, and who may see what.', lessons: [

{ id: 'l1', lv: 1, title: 'The index is a copy that runs behind', goal: 'Name the steps between a change and its visibility in the search, and compute the delay after a large import.', b: [
 ['p', R`A cook corrects her recipe: 20 g of salt, not 200 g. She presses “save”, searches for it, and sees the old text. She saves again. She writes an angry message. Nothing was lost. The search simply did not know yet.`],
 ['p', R`The truth lives in the <b>main store</b>, for example a relational database. The search index is a <b>derived copy</b> (Workbook 04): built from the truth, always a little late, and possible to build again at any time. Why not search the main store directly? Because no single layout is good for both: one row to change safely, and one list per word to search.`],
 ['rule', 'Two duties of a derived copy', R`<b>1. It must catch up.</b> If changes stop, after some time the index equals the main store.<br>
<b>2. We must know how late it is.</b> The <b>index lag</b> is the age of the oldest change that cannot be found yet. Measure it all the time.<br><br>
Decisions that must be right (price at payment, permissions, stock) are made with the main store, never with the index.`],
 ['viz', 's09_lag', 'Import one million recipes at once. How long is the delay now, and how long until everything is normal?'],
 ['ex', 'After an import', R`2,000 changes per second arrive. The indexer can do 3,000. A partner delivers 1,000,000 recipes at once.`, [
   R`A change that arrives now stands behind a million others: $1{,}000{,}000 / 3{,}000 = 333$ s, more than 5 minutes.`,
   R`The queue shrinks only by the free part: $3{,}000 - 2{,}000 = 1{,}000$ per second.`,
   R`It is empty after $1{,}000{,}000 / 1{,}000 = 1{,}000$ s, about 17 minutes.`,
   R`Better: send imports through a <b>second, slower lane</b>. Then the cook does not wait behind a partner’s million.`]],
 ['p', R`And the cook? Three honest answers: show her own recipe page from the main store, not from the search. Add her fresh recipes to <i>her</i> search results from the main store. Or write “saved, visible in the search within a minute”. The first is nearly always the best.`],
 ['trap', R`Making the index the only home of the data, because it already “has everything”. Then you cannot rebuild it after a mistake in the analyzer, and you have no transactions. If it can only be rebuilt from itself, it is not a copy any more.`],
 ['ck', { k: 'num', q: R`500 changes per second arrive, the indexer can do 800. After a fault, 540,000 changes are waiting. After how many minutes is the queue empty?`, a: 30, l: 'minutes', hint: R`Only $800 - 500$ per second are free for old work.`, sol: R`$540{,}000 / 300 = 1{,}800$ s = 30 minutes.`, miss: [[11.25, R`That uses the full 800. New changes keep coming.`], [1800, R`That is in seconds.`]] }],
 ['ck', { k: 'choice', q: R`A product is sold out, but the search still shows “in stock” for 40 seconds. What is the right design?`, o: [
   [R`Make the index update synchronous, so that no order can be placed on an old state`, false, R`Then every order waits for the search engine, and a fault there stops the shop. A small gap would remain.`],
   [R`Accept the delay in the list, and check the stock in the main store at the order`, true, R`The list is a hint. The decision is made at the source.`],
   [R`Remove the stock from the search and show it nowhere, to avoid contradictions`, false, R`People want to filter by it. A nearly right hint is better than none.`]],
   hint: R`Which of the two moments must be exactly right?`, sol: R`Old data may guide, but it must not decide.` }]
]},

{ id: 'l2', lv: 2, title: 'Two writes that disagree', goal: 'Show how writing to two systems leaves them different forever, and replace it with one write and one log.', b: [
 ['p', R`The simplest way to fill the index: after saving a recipe in the database, the program also sends it to the search engine. Two lines of code. In a demonstration it works perfectly. In production, after some months, 0.1 percent of the recipes are wrong in the search, and nobody can say why.`],
 ['viz', 's09_dual', 'Follow the first two scenes. In which one does no machine fail at all?'],
 ['p', R`There is no transaction that covers both systems (Workbook 06 shows why that is so hard). So there is always a gap between the two writes. A crash in the gap leaves them different. Two editors at the same time can leave them different without any crash.`],
 ['rule', 'One write, then a log', R`Write to <b>one</b> system only, in one transaction. Let a <b>change log</b> carry the news to all copies:<br>
• <b>Outbox</b>: in the same transaction, add a row “recipe 71 changed” to a table. A small program sends these rows.<br>
• <b>CDC</b> (change data capture): read the log that the database writes anyway.<br><br>
The reader stores a bookmark. After a crash it goes back a little. So changes arrive <b>at least once</b>, and in order for each recipe.`],
 ['p', R`You know both from Workbooks 04, 06 and 08. For a search index, one question is special: <b>what</b> do you put into the message? “Recipe 71 changed” (a hint), or the complete new recipe? With a hint, the indexer reads the current state itself. That is simple, and many quick changes become one. With the full content, no extra read is needed, but the document of a search often needs data from <b>several tables</b>: recipe, author name, stars, tags.`],
 ['ex', 'A search document has many parents', R`The search document of a recipe contains the author’s name. An author with 3,000 recipes changes his name.`, [
   R`One change in the table “authors”. No change in the table “recipes”.`,
   R`But 3,000 search documents are out of date now.`,
   R`So the indexer needs the reverse direction: “which documents contain author 88?”. An index on the author in the main store answers this.`,
   R`3,000 new documents enter the queue, for one click. Put such waves into the slow lane, or decide that the name is not stored in the document but fetched for the ten results.`]],
 ['trap', R`Adding “try again three times” to the second write. This repairs short faults of the search engine. It does not help when the program itself dies, and it makes the problem of the order worse, because a late repetition can overwrite something newer.`],
 ['ck', { k: 'choice', q: R`Which failure is <b>not</b> solved by an outbox in the same transaction?`, o: [
   [R`The service dies right after saving the recipe`, false, R`Solved: the note is saved together with the recipe and will be sent later.`],
   [R`The same change reaches the indexer twice`, true, R`An outbox sends at least once. The index must make repetitions harmless, by versions (next lesson).`],
   [R`The recipe is saved, but nobody ever tells the index`, false, R`Solved: either both rows exist, or none.`]],
   hint: R`What does “at least once” allow?`, sol: R`The outbox prevents forgotten changes. Repetitions remain.` }],
 ['ck', { k: 'num', q: R`A category “Italian” is stored inside each of its 240,000 recipe documents. It is renamed. The indexer can do 2,000 documents per second beside its normal work. How many seconds does the wave take?`, a: 120, l: 'seconds', hint: R`Documents / speed.`, sol: R`$240{,}000 / 2{,}000 = 120$ s. If only a category <i>number</i> were stored, one single change would be enough.` }]
]},

{ id: 'l3', lv: 2, title: 'Late, twice, and back from the dead', goal: 'Make index updates safe against repetition and wrong order with version numbers and tombstones.', b: [
 ['p', R`Messages arrive twice. With several senders or repeated attempts, they also arrive in the wrong order. If the index simply writes whatever comes, the last <b>arrival</b> wins, and not the last <b>change</b>.`],
 ['viz', 's09_versions', 'Move the slider to 5 with each of the three rules. Which rule lets a deleted recipe come back?'],
 ['rule', 'The newest version wins', R`Every recipe has a <b>version number</b> in the main store that grows with each change. Every message carries it. The index writes only if
$$\text{version of the message} > \text{version in the index}.$$
Repetitions and late messages are then ignored.<br><br>
A deletion is also a version. Keep a <b>tombstone</b>: “recipe 71, deleted at version 4”. Else an old message finds an empty place and brings the recipe back.`],
 ['ex', 'The program in our lab', R`<code>python3 lab.py sync</code> sends changes in the wrong order.`, [
   R`Version 5 arrives: written. Then the deletion, version 7: deleted, a tombstone stays.`,
   R`Version 6 arrives late: 6 is not larger than 7. Ignored.`,
   R`Version 5 comes a second time: ignored.`,
   R`Version 8: the recipe was published again. 8 is larger than 7: written ✓.`]],
 ['p', R`How long must a tombstone stay? At least as long as an old message can still arrive: the longest time that the log is kept, plus the longest repeated reading. If you can go back 7 days in the log, tombstones need more than 7 days. Search engines often delete them much earlier: Elasticsearch, for example, remembers deleted versions for only 60 seconds by default. If your messages can be later than that, keep the deletion as a real document with a field <code>deleted = true</code>, filter it out, and clean up after some weeks.`],
 ['p', R`Where does the version come from? Not from the clock of the program, because clocks differ (Workbook 06). Use a counter in the row, raised in the same transaction, or the position in the log of the database.`],
 ['trap', R`Sending partial updates such as “stars = 4.7” without a version. If two such messages change places, the old value stays. And if a partial update meets a deleted recipe, some engines create a new document that has only the field “stars”. It appears in the search without a title.`],
 ['ck', { k: 'choice', q: R`The index holds recipe 9 with version 12. These messages arrive: version 11, version 13 (delete), version 12, version 13 again. What is the final state, with versions and tombstones?`, o: [
   [R`The recipe with version 12, because this message came after the deletion`, false, R`12 is not newer than the tombstone with 13.`],
   [R`Deleted, with a tombstone of version 13`, true, R`11 ignored, 13 deletes, 12 ignored, 13 ignored.`],
   [R`Deleted, and without any memory, so that a later version 14 can be written`, false, R`The tombstone stays, and it does not stop version 14, because 14 is larger.`]],
   hint: R`Compare each message with the largest version so far.`, sol: R`The result depends only on the set of messages, not on their order. That is the goal.` }],
 ['ck', { k: 'num', q: R`The change log keeps 10 days. In a disaster, the indexer may start again from the oldest entry, and it needs up to 2 days to catch up. How many days must tombstones live at least?`, a: 12, l: 'days', hint: R`How old can a message be when it is processed?`, sol: R`An entry that is almost 10 days old may be processed up to 2 days later: 12 days.`, miss: [[10, R`During the two days of catching up, the entries grow older.`]] }]
]},

{ id: 'l4', lv: 3, title: 'A new index, without a pause', goal: 'Rebuild an index with a new analyzer while the old one keeps serving, and switch in one step.', b: [
 ['p', R`You want to change the analyzer, so that “crêpe” and “crepe” meet. The old index contains the old terms. By Unit 1, both sides must use the same analyzer, so <b>every document must be processed again</b>. That takes six hours. The site cannot close for six hours, and the recipes keep changing meanwhile.`],
 ['viz', 's09_rebuild', 'Watch the first scene until the end: which recipes are wrong after the switch? Then see how the second scene avoids it.'],
 ['rule', 'The safe order', R`<b>1.</b> Create the new, empty index B with the new settings.<br>
<b>2.</b> Note the current position $p$ in the change log.<br>
<b>3.</b> Copy all recipes from the main store into B, each with its version.<br>
<b>4.</b> Let B read the log from $p$ on, and keep reading. Old versions are ignored.<br>
<b>5.</b> When the lag of B is small: compare counts, samples and logged queries.<br>
<b>6.</b> Move the <b>alias</b> (the name that the site uses) from A to B, in one step.<br>
<b>7.</b> Keep A alive and up to date for some days, as the way back.`],
 ['p', R`The order of steps 2 and 3 is the heart. If you note the position <i>after</i> the copy, changes that happened during the copy are in neither. If you note it before, some changes come twice, and the versions make that harmless. <b>Better twice than never.</b>`],
 ['ex', 'What our lab shows', R`40 recipes. During the copy, 39 of them are changed.`, [
   R`Switch directly after the copy: 39 of 40 recipes in B are old.`,
   R`Replay the log from the noted place: 0 wrong.`,
   R`The number of messages that were already contained in the copy, and were ignored, does not matter.`,
   R`During the catch-up, B must be <b>faster</b> than the stream of changes. If B can do 3,000 per second and 2,000 arrive, six hours of changes need 12 more hours. Plan for it.`]],
 ['p', R`Compare before you switch: number of documents (differences explained?), the best ten of 1,000 logged queries in A and B, the judged queries of Unit 5, time per query, size. Then send 1 percent of the people to B, then 10, then all. The old and the new analyzer must never meet in one query: each index brings its own.`],
 ['trap', R`Changing the index in place, bit by bit. For six hours, half of the documents have old terms and half have new ones, and each query matches only one half. Nobody can say which results are right. And there is no way back.`],
 ['ck', { k: 'num', q: R`The copy takes 5 hours. During it, and all the time, 1,000 changes per second arrive. B can process 3,000 per second. How many hours after the end of the copy has B caught up? (1 decimal place)`, a: 2.5, l: 'hours', hint: R`5 hours of changes are waiting, and 2,000 per second are free.`, sol: R`Waiting: $5 \times 1{,}000$ (in “hours × per second”). Free speed: 2,000. $5{,}000 / 2{,}000 = 2.5$ hours.`, miss: [[1.7, R`That uses 3,000. While B catches up, 1,000 new ones arrive per second.`]] }],
 ['ck', { k: 'choice', q: R`After the switch to B, the A/B numbers are bad, and you want to go back to A. What must have been true during the last two days?`, o: [
   [R`A must have continued to receive all changes from the log`, true, R`Else A is two days old, and going back would undo all changes of two days for the visitors.`],
   [R`A must have been made read-only, so that nothing could damage it`, false, R`Then it is frozen two days ago, and cannot replace B.`],
   [R`A must have been copied into B again, so that both are equal`, false, R`B was built from the main store. Nothing is copied between A and B.`]],
   hint: R`What does a visitor expect to find in A?`, sol: R`A way back is only a way back if it is fresh.` }]
]},

{ id: 'l5', lv: 3, title: 'Trust, but compare', goal: 'Detect silent differences between store and index, and handle a message that always fails.', b: [
 ['p', R`You use a log, versions, tombstones. Can you now be sure that the index is right? No. A bug in the indexer drops recipes with an empty title. Somebody deletes documents by hand. A setting refuses texts above 32 KB. Each of these faults is silent. The only way to know is to <b>compare</b>, regularly.`],
 ['rule', 'Reconciliation', R`Put all identifiers into groups by hash. For each group, compute on both sides one <b>fingerprint</b> over all pairs (identifier, version). Compare the fingerprints. Where they differ, compare the pairs one by one, and send the recipes again.<br><br>
Leave out what changed in the last minutes, or look twice: the index is always a little behind.`],
 ['viz', 's09_recon', 'With 3 differences, how much must be compared? What happens with 60?'],
 ['p', R`This is the idea of the Merkle tree from Workbook 04, in a simple form with one level. For 40 million recipes with 20 bytes per pair, even a full comparison is only 800 MB on each side. Many teams simply do that once each night.`],
 ['p', R`Then the message that always fails. Recipe 5512 has a broken character, and the analyzer throws an error. The reader tries again, and again. All changes behind it wait. One recipe stops the whole site: a <b>poison record</b>.`],
 ['ex', 'A plan for errors', R`What should the reader do with an error?`, [
   R`“Cannot reach the index”, “too busy”: a passing fault. Wait, then try again, longer each time. Do <b>not</b> go on, or the order is lost.`,
   R`“This document is not valid”: it will never work. Put it aside into a list of failed records, with the error, and go on.`,
   R`Raise an alarm when the list grows. 3 are a curiosity, 30,000 mean that somebody released a bug.`,
   R`After the repair, process these recipes again from their <i>current</i> state in the main store, not from the old message.`]],
 ['p', R`Which numbers belong on the dashboard? The <b>age</b> of the oldest waiting change (better than the number of waiting ones, because it is in seconds and people understand it). The rate of failed records. The result of the last comparison. And a <b>test recipe</b>: a program changes it every minute and measures how long the search needs to find the change. It tests the whole chain from end to end.`],
 ['trap', R`Repairing differences by letting the comparison write into the index <i>without</i> versions. It reads recipe 71 at 12:00:00, a newer change arrives in the index at 12:00:01, and the repair overwrites it at 12:00:02. The repair tool is just one more sender. It must obey the same version rule.`],
 ['ck', { k: 'num', q: R`40 million recipes are divided into 10,000 groups by hash. 25 recipes differ, each in another group. How many recipes must be compared one by one, in thousands?`, a: 100, l: 'thousand', hint: R`How many recipes are in one group?`, sol: R`$40{,}000{,}000 / 10{,}000 = 4{,}000$ per group, times 25 is 100,000. That is 0.25 percent of all.`, miss: [[4, R`That is one group.`]] }],
 ['ck', { k: 'choice', q: R`The dashboard says “0 changes waiting”, but new recipes have not appeared for an hour. What is the most useful missing measure?`, o: [
   [R`The processor load of the machines that hold the index`, false, R`Probably low, because nothing arrives. It does not show the fault.`],
   [R`The time that a test recipe needs from the main store to the search`, true, R`If the capture of changes stopped, nothing waits in the stream. Only a test through the whole chain sees that.`],
   [R`The number of documents that the index holds at the moment, compared with yesterday`, false, R`It would show a standstill only slowly, and changes of old recipes not at all.`]],
   hint: R`Where could the chain be broken so that the queue is empty?`, sol: R`An empty queue can mean “everything done” or “nothing arrives”.` }]
]},

{ id: 'l6', lv: 1, title: 'Going out to find pages', goal: 'Describe the loop of a crawler and estimate the speed that it needs.', b: [
 ['p', R`So far, the documents were ours. Now we want to search recipes from the whole web. Nobody sends us change messages. Nobody has a list of all pages. We have to go there, read, and follow links. The program that does this is a <b>crawler</b>.`],
 ['rule', 'The loop', R`Start with some known addresses. Then repeat:<br>
<b>1.</b> Take an address from the <b>frontier</b> (the list of addresses to visit).<br>
<b>2.</b> Load the page, if the site allows it.<br>
<b>3.</b> Take out the text and the links.<br>
<b>4.</b> Put links that you have <b>not seen</b> yet into the frontier.<br>
<b>5.</b> Give the text to the indexer.`],
 ['ex', 'How fast must it be?', R`1 billion pages in 30 days, 100 KB per page.`, [
   R`30 days have 2.6 million seconds: $1{,}000{,}000{,}000 / 2{,}592{,}000 = 386$ pages per second.`,
   R`Data: $386 \times 100$ KB = 39 MB/s, about 310 Mbit/s. Surprisingly little.`,
   R`A page needs about 1 second, mostly waiting. So about 400 to 1,000 connections are open at the same time. One machine can do that.`,
   R`Storage: 100 TB raw. So the difficulty is not the loading. It is the <b>choice</b>: which address next, and how to avoid work without value.`]],
 ['viz', 's09_frontier', 'Start with “oldest first” and count the visits that come too early. Then choose one queue per site.'],
 ['p', R`The frontier is not a simple queue. It must answer two questions at once: <b>which page is most valuable?</b> and <b>which site may I visit now?</b> So it usually has two layers. In front, some queues by priority. Behind them, one queue per site, each with the time when this site may be visited again. A small heap finds the site whose time has come.`],
 ['p', R`“Not seen yet” sounds easy. For 10 billion known addresses, a set with 16-byte hashes needs 160 GB. Keep it on disk in sorted files, with a Bloom filter in front (Workbook 07). A false “seen” means: this page is never visited. With 1 percent of false answers, 1 percent of the web is lost to you. Choose a much smaller error, or look up the exact answer behind the filter.`],
 ['an', R`A curious tourist without a map. She asks in each village for the names of the neighbouring villages and writes them into a notebook. The notebook grows much faster than she can walk. The art is to choose the next village.`],
 ['trap', R`Following links in the order in which they are found (depth first). On one large shop, you then load 200,000 product pages before you see the second site. Work in breadth, and limit how much one site may take.`],
 ['ck', { k: 'num', q: R`You want to load 260 million pages in 10 days. How many pages per second is that? (one day has 86,400 s, round to a whole number)`, a: 301, l: 'pages/s', hint: R`$10 \times 86{,}400 = 864{,}000$ s.`, sol: R`$260{,}000{,}000 / 864{,}000 = 300.9 \approx 301$.` }],
 ['ck', { k: 'choice', q: R`One machine with 800 open connections loads 400 pages per second. What limits it if every site answers twice as slowly?`, o: [
   [R`The processor, because it must wait actively for each answer and can do nothing else`, false, R`Waiting costs almost no processor time in an event loop.`],
   [R`The number of connections: each is busy twice as long, so the speed halves`, true, R`800 connections / 4 s = 200 pages per second. (Little’s law, Workbook 01.) Open more.`],
   [R`Nothing changes, because the network line is far from full`, false, R`The line is not full, but the connections are.`]],
   hint: R`Connections = speed × time per page.`, sol: R`At first $400 \times 2$ s = 800 connections. With 4 s per page, 800 connections give 200 pages per second.` }]
]},

{ id: 'l7', lv: 2, title: 'A polite guest', goal: 'Read a robots.txt correctly, also when it is missing or broken, and set a visiting speed.', b: [
 ['p', R`A small site for old cake recipes runs on a computer under somebody’s desk. Your crawler finds 9,000 links to it and loads them with 200 connections at once. The site breaks down. Its owner blocks you, and he is right. You are a guest in other people’s houses.`],
 ['rule', 'robots.txt (RFC 9309)', R`Before the first visit, load <code>/robots.txt</code> of the site. It has groups for named crawlers, with <code>Allow</code> and <code>Disallow</code> rules for the beginnings of paths.<br><br>
• The <b>longest</b> fitting rule decides, not the first. With equal length, Allow wins.<br>
• Answer 200: follow the rules. Answer 4xx (not there): you may visit everything.<br>
• Answer 5xx or no connection: the rules are unknown. Behave as if <b>everything were forbidden</b>, and ask again later.<br>
• Do not use a stored copy for more than 24 hours, unless the file cannot be reached.`],
 ['viz', 's09_robots', 'Predict the answer for each path. Then change the second menu: why are 404 and 503 treated in opposite ways?'],
 ['p', R`The file is a <b>request</b>, not a lock. It protects nothing: everybody can read which paths are listed. Secret pages need a login. For you as a crawler, it is still binding, as a rule of decent behaviour and, in some countries, with legal weight.`],
 ['p', R`The speed is not in this standard. Some sites write a <code>Crawl-delay</code>, which some crawlers respect. A good rule: at most one connection per site, and a pause that depends on how the site is doing. For example, wait ten times as long as the last answer took. If the site gets slow, you get slower by yourself. After an answer 429 or 503, stop for as long as <code>Retry-After</code> says.`],
 ['ex', 'What politeness costs', R`A large shop has 500,000 product pages. You make one visit every 2 seconds.`, [
   R`$500{,}000 \times 2 = 1{,}000{,}000$ s, that is 11.6 days for one round.`,
   R`Your own 1,000 connections do not help. The limit is per site.`,
   R`So ask for less: a <b>sitemap</b> lists all addresses with the date of the last change. If 2 percent change per day, 10,000 visits a day are enough: 5.6 hours.`,
   R`And ask cheaper: “send it only if it has changed” (<code>If-None-Match</code> with the ETag, Workbook 02). The answer 304 has no body.`]],
 ['p', R`Count per <b>machine</b>, not per name. A thousand small blogs with a thousand names can live on one server. If your crawler visits all of them politely at once, the server still gets a thousand requests per second.`],
 ['trap', R`Say who you are. A crawler that pretends to be a normal browser cannot be contacted or slowed down, so it will be blocked. Use an honest name with an address where people can read about it. And give site owners a way to say stop.`],
 ['ck', { k: 'choice', q: R`robots.txt says: <code>Disallow: /shop</code> and <code>Allow: /shop/public</code>. May you visit <code>/shop/public/list</code>?`, o: [
   [R`No, because a prohibition always wins over a permission`, false, R`Only the length counts. Equal length would favour Allow.`],
   [R`Yes, because the Allow rule is the longer one that fits`, true, R`12 characters against 5.`],
   [R`No, because the first rule in the file that fits decides`, false, R`The order in the file has no meaning in the standard.`]],
   hint: R`Count the characters of both paths.`, sol: R`The longest match wins.` }],
 ['ck', { k: 'num', q: R`A site has 60,000 pages. You visit it once every 5 seconds. How many hours does one complete round take? (1 decimal place)`, a: 83.3, l: 'hours', hint: R`Seconds first, then divide by 3,600.`, sol: R`$60{,}000 \times 5 = 300{,}000$ s. $300{,}000 / 3{,}600 = 83.3$ hours, about three and a half days.` }]
]},

{ id: 'l8', lv: 2, title: 'One page with a hundred addresses', goal: 'Bring different addresses of the same page together, and stop endless paths.', b: [
 ['p', R`The crawler finds <code>food.example/cake</code>, then <code>food.example/cake/</code>, then <code>food.example/cake?utm_source=mail</code>. Three addresses, one page. Without care you load it three times, store it three times, and the visitor sees it three times in the results.`],
 ['rule', 'Normalise, then trust the page a little', R`<b>Rules on the address</b> (before loading): small letters in the host name, no standard port, no part after <code>#</code>, tracking values removed, other values in a fixed order.<br>
<b>Redirects</b>: use the final address.<br>
<b>Hint in the page</b>: <code>rel="canonical"</code> names the main address. Accept it only if the two pages are really similar.<br>
<b>Same content</b>: compare the texts themselves (next two lessons).`],
 ['viz', 's09_canon', 'Switch the rules on one after the other. How many different addresses are left at each step?'],
 ['p', R`Each rule can also be wrong. On most sites a slash at the end means nothing, on some it is another page. <code>?id=5</code> looks like a tracking value and is the product number. Cutting too much <b>loses pages</b>, cutting too little <b>wastes visits</b>. Learn the rules per site: load some pages with and without a value, and compare.`],
 ['p', R`Then there are paths without an end. A calendar has a link “next month”, forever. A shop offers all combinations of colour, size and order: 10 filters with 5 values give $6^{10}$, that is 60 million addresses for 400 products. These are <b>crawler traps</b>, usually built without bad intentions.`],
 ['ex', 'Signs of a trap', R`Which limits would have stopped the crawler?`, [
   R`<b>Budget per site</b>: at most, say, 10,000 addresses for an unknown site. The budget grows if its pages turn out to be useful. This is the most important protection.`,
   R`<b>Nothing new</b>: the last 200 pages from the pattern <code>/calendar?month=*</code> had no new text. Stop this pattern.`,
   R`<b>Repeated parts</b>: <code>/a/b/a/b/a/b/</code> is an error in relative links.`,
   R`<b>Depth and length</b>: addresses with 15 levels or 1,000 characters are almost never worth a visit.`]],
 ['p', R`Some traps are bait for spies: a crawler that you run for customers may load an address given by a stranger. If this address points to <code>http://169.254.169.254/</code> or another machine <i>inside</i> your network, the crawler fetches your own secrets. Check the resolved IP address before each connection, also after a redirect, and run the loaders in a separate network.`],
 ['trap', R`Believing the canonical hint blindly. A careless template puts the start page as the main address into all 50,000 pages of a shop. If you obey, the whole shop shrinks to one page in your index.`],
 ['ck', { k: 'num', q: R`A shop page has 4 filters. Each can be empty or have one of 9 values. How many different addresses can the filters produce for one category?`, a: 10000, l: 'addresses', hint: R`10 possibilities for each filter.`, sol: R`$10^4 = 10{,}000$ addresses, for perhaps 300 products.`, miss: [[6561, R`That is $9^4$. A filter can also be empty.`]] }],
 ['ck', { k: 'choice', q: R`Your crawler spends 70 percent of its visits on one forum, whose addresses differ only in <code>?sid=…</code>. What do you do first?`, o: [
   [R`Buy more machines, so that the other sites get enough visits as well`, false, R`The forum would swallow them too: the number of session values has no end.`],
   [R`Test whether the value <code>sid</code> changes the content, then remove it, and give the site a budget`, true, R`First stop the waste for this site, and limit the damage for all future cases.`],
   [R`Block the forum completely, because it is obviously trying to trap crawlers`, false, R`It is an old way to handle sessions. Its content can be valuable.`]],
   hint: R`Does the value have a meaning for the content?`, sol: R`A rule for the case, and a budget for the unknown cases.` }]
]},

{ id: 'l9', lv: 3, title: 'Almost the same text: MinHash', goal: 'Measure the similarity of two texts, estimate it from small fingerprints, and find similar pairs without comparing all.', b: [
 ['p', R`The same recipe is on 400 sites: with another headline, other advertising, one word changed. A hash of the text finds only <b>exact</b> copies: one changed letter gives a completely different hash. We need a measure for “almost the same”, and it must work for billions of pages.`],
 ['p', R`First the measure. Cut each text into overlapping groups of words, called <b>shingles</b>. “fresh tomato soup with basil” gives, in groups of two: fresh tomato, tomato soup, soup with, with basil. Then compare the two <b>sets</b>.`],
 ['rule', 'Jaccard similarity', R`
$$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$
1: equal sets. 0: nothing in common.<br>
In practice, shingles of 5 to 10 words are used for long texts, so that common phrases do not count as copying.`],
 ['ex', 'One word changed', R`“fresh tomato soup with basil” and “fresh tomato soup with cream”, groups of two.`, [
   R`Common: fresh tomato, tomato soup, soup with. That is 3.`,
   R`All different ones: these 3, plus “with basil” and “with cream”: 5.`,
   R`$J = 3/5 = 0.6$.`,
   R`In a text of 300 words, one changed word destroys only 2 of 299 pairs: $J = 297 / 301 = 0.99$.`]],
 ['p', R`Storing all shingles of a billion pages is too much. Here is a wonderful trick. Take a hash function and find the <b>smallest</b> hash value among all shingles of A. Do the same for B. How likely is it that the two smallest values are equal? Look at the union of both sets. Every element has the same chance to have the smallest value. The two minima are equal exactly if this element lies in <b>both</b> sets. So the chance is $|A \cap B| / |A \cup B| = J$.`],
 ['rule', 'MinHash', R`Use $n$ different hash functions. For each page, store only the $n$ smallest values: its <b>signature</b>. Then
$$J \approx \frac{\text{number of equal positions}}{n}, \qquad \text{typical error } \sqrt{J (1 - J) / n}.$$`],
 ['viz', 's09_minhash', 'Raise the number of functions from 8 to 200. How close does the estimate come?'],
 ['p', R`One problem is left: with a billion pages there are $5 \times 10^{17}$ pairs. We cannot even compare the small signatures of all pairs. So cut each signature into $b$ <b>bands</b> of $r$ values. Two pages become candidates if they agree completely in <b>at least one</b> band. That is a simple lookup in a hash table for each band. The chance is
$$1 - (1 - s^r)^b \quad \text{for the similarity } s.$$`],
 ['viz', 's09_bands', 'Leave 20 bands of 5. Compare the chance at 80, 55 and 30 percent similarity.'],
 ['trap', R`Taking similarity as proof of copying. Two pages of the same site share menu, footer and cookie notice, perhaps 60 percent of the text. Take out these parts first. And two train timetables are 95 percent equal and yet different pages. Decide per kind of page what a duplicate is.`],
 ['ck', { k: 'num', q: R`Text A has 80 shingles, text B has 60. They have 40 in common. What is the Jaccard similarity?`, a: 0.4, l: 'J', hint: R`Union: $80 + 60 - 40$.`, sol: R`$40 / 100 = 0.4$.`, miss: [[0.29, R`You divided by 140. The common ones were counted twice.`], [0.5, R`That is the share of A alone.`]] }],
 ['ck', { k: 'num', q: R`10 bands with 2 values each. Two pages have a similarity of 0.5. What is the chance that they become candidates? (2 decimal places)`, a: 0.94, l: 'chance', hint: R`$1 - (1 - 0.25)^{10}$`, sol: R`$0.75^{10} = 0.0563$, so $1 - 0.0563 = 0.94$. Bands of 2 are very short: even half-similar pages are compared.`, miss: [[0.25, R`That is the chance for one band. There are ten tries.`]] }]
]},

{ id: 'l10', lv: 4, title: 'SimHash: a page in 64 bits', goal: 'Compute a SimHash by hand, and find all fingerprints within three bits among billions.', b: [
 ['p', R`A MinHash signature with 100 values needs 400 bytes per page or more. There is a fingerprint of only <b>8 bytes</b> with a remarkable property: similar texts get fingerprints that differ in few bits. For an ordinary hash, this would be a serious fault. Here it is the purpose.`],
 ['rule', 'SimHash', R`Each word (or shingle) has an ordinary hash of 64 bits and a weight. For each bit position, hold a vote: a word with a 1 there votes $+$ its weight, a word with a 0 votes $-$ its weight. The sign of the sum is the bit of the page.<br><br>
<b>Hamming distance</b>: the number of bits in which two fingerprints differ. Small distance: similar texts.`],
 ['ex', 'Three words, four bits', R`Hashes: tomato 1011, soup 0010, basil 1110. All weights are 1.`, [
   R`Bit 1: $+1 - 1 + 1 = +1$, so 1.`,
   R`Bit 2: $-1 - 1 + 1 = -1$, so 0.`,
   R`Bit 3: $+1 + 1 + 1 = +3$, so 1. Bit 4: $+1 - 1 - 1 = -1$, so 0.`,
   R`Fingerprint 1010. Changing one word can turn bits 1, 2 and 4, where the vote was close. Bit 3 is safe.`]],
 ['viz', 's09_simhash', 'Change one word, then three words. Look at the sums under the bits that flipped.'],
 ['p', R`Why does it work? Think of the texts as arrows again, as in Unit 3. Each bit asks: on which side of a <b>random plane</b> does the arrow lie? Two arrows with the angle $\theta$ are separated by a random plane with the chance $\theta / 180°$. So the share of different bits measures the angle, and thereby the cosine. Similar arrows are rarely separated.`],
 ['p', R`Google described in 2007 how it used this for 8 billion pages: 64 bits, and pages count as near copies if they differ in <b>at most 3 bits</b>. But how do you find, among 8 billion numbers, all those within 3 bits of a given one? Trying all variants means $1 + 64 + 2{,}016 + 41{,}664 = 43{,}745$ lookups per page.`],
 ['rule', 'Boxes and pigeons', R`Cut the 64 bits into <b>more pieces than there are errors</b>. With 4 pieces and at most 3 different bits, at least one piece is <b>completely equal</b>. So keep 4 sorted tables, one for each piece. Look up the equal piece, and compare the rest of the bits for the few candidates.`],
 ['ex', 'How many candidates?', R`8 billion fingerprints.`, [
   R`4 pieces of 16 bits: a table lookup finds $8 \times 10^9 / 2^{16} = 122{,}000$ candidates. Too many.`,
   R`Cut into 6 pieces of about 11 bits. At most 3 are damaged, so <b>three</b> pieces are equal, together about 32 bits.`,
   R`There are $\binom{6}{3} = 20$ choices of three pieces: 20 tables.`,
   R`Candidates per table: $8 \times 10^9 / 2^{32} \approx 2$. So 20 lookups with about 2 candidates each. Memory for speed, once more.`]],
 ['trap', R`Using SimHash for short texts. In a title with five words, one changed word can turn ten bits, and two different titles can be close by accident. The limit “3 of 64” was found by testing on long pages. For another kind of text, measure again: take judged pairs, and draw precision and recall for each limit.`],
 ['ck', { k: 'vec', q: R`Hashes: storm 0110 with weight 3, coast 0011 with weight 1, walk 1010 with weight 1. What is the SimHash?`, a: [0, 1, 1, 0], l: ['bit 1', 'bit 2', 'bit 3', 'bit 4'], hint: R`Bit 1: $-3 - 1 + 1$.`, sol: R`Bit 1: $-3$, so 0. Bit 2: $+3 - 1 - 1 = +1$, so 1. Bit 3: $+3 + 1 + 1 = +5$, so 1. Bit 4: $-3 + 1 - 1 = -3$, so 0. The heavy word decides everything.` }],
 ['ck', { k: 'num', q: R`Fingerprints may differ in at most 2 bits. You cut them into 5 pieces. How many pieces are certainly undamaged, in the worst case?`, a: 3, l: 'pieces', hint: R`Each wrong bit can damage only one piece.`, sol: R`2 errors damage at most 2 pieces, so $5 - 2 = 3$ are equal. You need $\binom{5}{3} = 10$ tables to use all three together.` }]
]},

{ id: 'l11', lv: 3, title: 'When should I look again?', goal: 'Divide a limited number of visits so that the index is as fresh as possible, and treat failures correctly.', b: [
 ['p', R`You have found a million pages, and you can make 100,000 visits per day. Some pages change every hour, most of them never. Which ones do you visit again? The first idea of everybody is: “visit often what changes often.” It sounds perfectly reasonable, and it is wrong.`],
 ['p', R`Take a clean model. A page changes at random moments, on average $\lambda$ times per day. We visit it $f$ times per day at equal distances. Its <b>freshness</b> is the share of time in which our copy is up to date:
$$F = \frac{f}{\lambda} \left( 1 - e^{-\lambda / f} \right).$$`],
 ['ex', 'Two pages, two visits a day', R`Page A changes 10 times a day, page B once in two days ($\lambda = 0.5$).`, [
   R`One visit for each: A is fresh for $\frac{1}{10} (1 - e^{-10}) = 10$ percent of the time, B for $2 (1 - e^{-0.5}) = 79$ percent. Average 44 percent.`,
   R`In proportion to the changes: A gets 1.9 visits, B 0.1. Now both are fresh for 19 percent. Average <b>19</b> percent.`,
   R`Why so bad? A changes again soon after each visit. Visits there are nearly wasted.`,
   R`The best division gives A about 0.6 and B 1.4 visits: 45 percent, hardly better than equal visits.`]],
 ['viz', 's09_fresh', 'Find the best division. Then let page A change 20 times a day: does it deserve more visits now, or fewer?'],
 ['rule', 'What follows', R`Pages that change much faster than you can visit them deserve <b>few</b> visits. Equal visits for all beat visits in proportion to the changes. (Cho and Garcia-Molina proved this around the year 2000.) The best plan lies between.<br><br>
Then weigh by value: a page that many people search for counts more. Freshness = sum of (value × share of time up to date).`],
 ['p', R`Where does $\lambda$ come from? You see only “changed since the last visit: yes or no”. If you visit daily and it has changed on 6 of 10 days, the rate is $-\ln(1 - 0.6) = 0.92$ per day, not 0.6, because several changes on one day look like one. And compare the <b>main text</b>. A clock or an advertisement changes on every visit.`],
 ['p', R`Now the failures. A visit can fail in different ways, and the most expensive mistake is to treat them all alike.`],
 ['p', R`<table class="t"><thead><tr><th>Answer</th><th>Meaning</th><th>What to do with the stored page</th></tr></thead><tbody>
<tr><td>410 gone</td><td>removed on purpose</td><td>delete it</td></tr>
<tr><td>404 not found</td><td>perhaps removed, perhaps a mistake</td><td>look again a few times over some days, then delete</td></tr>
<tr><td>5xx, no connection</td><td>the site is ill</td><td><b>keep it</b>, visit less often</td></tr>
<tr><td>200 with “page not found” in the text</td><td>a hidden 404</td><td>recognise it by similarity to other such pages</td></tr>
<tr><td>200, but almost empty</td><td>your parser broke, or the page needs a script</td><td>keep the old text, raise an alarm</td></tr></tbody></table>`],
 ['p', R`Store the <b>raw page</b> and the version of your parser with it. When you improve the parser, you can process all pages again, without a single visit to anybody. This is the same freedom that a main store gives to a derived index.`],
 ['trap', R`A failure is not a deletion. A large hosting company has a bad hour, 3 million pages answer 503, and a zealous crawler removes them all. The next day the company is well again, and your index needs three weeks to recover.`],
 ['ck', { k: 'choice', q: R`A page shows the current exchange rate and changes every 10 seconds. You can visit it at most a few times per day. What is best for the average freshness of the index?`, o: [
   [R`Visit it as often as the budget allows, since it changes more than all the others`, false, R`Each visit makes it fresh for 10 seconds. The visits are missing elsewhere.`],
   [R`Visit it rarely, and spend the visits on pages that stay valid longer`, true, R`It will be out of date almost always, whatever you do. For such values, use a direct source.`],
   [R`Remove it from the index, because an old exchange rate is useless`, false, R`People can still search for the page. The page is right, only the stored number is old.`]],
   hint: R`How long is your copy correct after a visit?`, sol: R`Put your effort where a visit has a lasting effect.` }],
 ['ck', { k: 'num', q: R`A page changes on average once per day ($\lambda = 1$), and you visit it once per day. What percent of the time is your copy up to date? (round to a whole number)`, a: 63, l: 'percent', hint: R`$1 - e^{-1}$`, sol: R`$F = 1 \times (1 - 0.368) = 0.632$: 63 percent.`, miss: [[50, R`Changes come at random moments, sometimes two on one day and none on the next.`], [37, R`That is $e^{-1}$, the chance that nothing changed in one day.`]] }]
]},

{ id: 'l12', lv: 3, title: 'Links as votes: PageRank', goal: 'Carry out two rounds of PageRank by hand, and explain the random jump.', b: [
 ['p', R`A thousand pages contain “lemon cake”. Their BM25 scores are similar. On the web there is one more source of knowledge: <b>links</b>. If somebody links to a page, he recommends it a little. So count the links? Then a cheater makes 10,000 empty pages that link to him. A recommendation should count more if it comes from a page that is itself recommended.`],
 ['p', R`That sounds like a circle: to know the value of A, we need the value of B, and the other way round. The way out is a story. A visitor opens a random page. Then she clicks on a random link, and again, and again. From time to time she gets bored and jumps to a completely random page. <b>PageRank is the share of time that she spends on each page.</b>`],
 ['rule', 'PageRank', R`$N$ pages, chance $d$ to follow a link (usually 0.85).
$$PR(p) = \frac{1 - d}{N} + d \sum_{q \to p} \frac{PR(q)}{\text{number of links on } q}$$
Start with $1/N$ everywhere and repeat until the numbers stand still. All ranks together are 1.`],
 ['ex', 'Two rounds on four pages', R`Links: A→B, A→C, B→C, C→A, D→C. Start: 0.25 each. $d = 0.85$, basic amount $0.15/4 = 0.0375$.`, [
   R`Round 1: A gets from C: $0.0375 + 0.85 \times 0.25 = 0.250$. B gets half of A: $0.0375 + 0.85 \times 0.125 = 0.144$.`,
   R`C gets half of A, all of B, all of D: $0.0375 + 0.85 \times (0.125 + 0.25 + 0.25) = 0.569$. D gets nothing: 0.0375. Sum 1 ✓.`,
   R`Round 2: A: $0.0375 + 0.85 \times 0.569 = 0.521$. B: 0.144. C: $0.0375 + 0.85 \times (0.125 + 0.144 + 0.0375) = 0.298$.`,
   R`It swings, and calms down: A 0.37, B 0.20, C 0.39, D 0.04. A has only one link, but it comes from the strongest page.`]],
 ['viz', 's09_pagerank', 'Run it until the numbers stand still. Then try the dead end: watch the sum. Then the page that links only to itself.'],
 ['p', R`Why the random jump? Without it, two things break the story. A page without links is a <b>dead end</b>: the visitor is stuck, and the rank disappears. A group of pages that link only to each other is a <b>trap</b>: it collects all rank and gives none back. The jump leads out of every trap. At a dead end, the visitor also jumps to a random page.`],
 ['p', R`PageRank does not depend on the query. It is a quality value in the sense of Unit 3: computed in advance, stored as a column, given a ceiling, and mixed with the text score. It was important for the early success of Google. Today it is one signal among many, and for a shop or an app without links it is of no use at all.`],
 ['trap', R`Taking popularity for truth. The most linked page about a medicine may be a scandal. And links favour old pages: a page from yesterday has none. So new and rare things need other signals.`],
 ['ck', { k: 'num', q: R`Page Q has the rank 0.4 and 4 links. $d = 0.85$. How much does each linked page get from Q in the next round? (3 decimal places)`, a: 0.085, l: 'rank', hint: R`$0.85 \times 0.4 / 4$`, sol: R`$0.34 / 4 = 0.085$.`, miss: [[0.1, R`You forgot the factor $d$.`], [0.34, R`This is divided among 4 links.`]] }],
 ['ck', { k: 'choice', q: R`Page Q adds 96 more links to its 4 links. What happens to the pages that were linked before?`, o: [
   [R`They get as much as before, because their links still exist`, false, R`The rank of Q is divided by 100 now, not by 4.`],
   [R`Each gets only 1/25 of what it got from Q before`, true, R`A recommendation of a page that recommends everything is worth little.`],
   [R`They get more, since Q is a more important page with many links`, false, R`Links that go out do not raise the rank of Q.`]],
   hint: R`What stands under the fraction line?`, sol: R`Each page has a fixed amount of trust to give away.` }]
]},

{ id: 'l13', lv: 4, title: 'PageRank for billions, and against farms', goal: 'Plan the computation for a large graph, and compute what a link farm gains.', b: [
 ['p', R`10 billion pages with 15 links each. That is a table with $10^{10} \times 10^{10}$ entries, almost all of them zero. Nobody can store that. But we never need the table. We need only the list of links.`],
 ['ex', 'One round as a pass over files', R`8 bytes per rank, 8 bytes per link target.`, [
   R`Ranks: $10^{10} \times 8 = 80$ GB. Links: $1.5 \times 10^{11} \times 8 = 1.2$ TB, compressed perhaps 300 GB, because neighbours in the list are similar (Unit 2).`,
   R`Read the links page by page. For page $q$ send $d \cdot PR(q) / \text{links}(q)$ to each target. Then group all messages by target and add them up.`,
   R`Adding up on the sending machine first saves network: many pages on one machine link to the same target.`,
   R`Each round is one long reading of the links and one exchange. No random access.`]],
 ['p', R`How many rounds? The random jump helps us here. In each round, the difference to the final ranks shrinks at least by the factor $d$. After $k$ rounds the error is at most about $2 d^k$. With $d = 0.85$, 50 rounds leave 0.0003 of the start error, and for $10^{-6}$ we need about 85. For <b>ordering</b> pages, 20 to 50 rounds are enough.`],
 ['p', R`A larger $d$ follows the links more faithfully, but converges more slowly and is easier to cheat. The value 0.85 is a compromise, not a law of nature. Dead ends: collect their rank in each round and spread it equally over all pages.`],
 ['rule', 'What a farm brings', R`A cheater builds $n$ empty pages. All link to his page, and his page links back to all of them. No honest page links to them. Then
$$PR = \frac{1 + d\,n}{1 + d} \cdot \frac{1}{N}.$$
Each empty page has the basic amount $(1-d)/N$ and hands it over. The farm grows without limit, and web pages cost nothing.`],
 ['ex', 'Where does this come from?', R`Let $x$ be the rank of his page, and $y$ that of each farm page.`, [
   R`Farm page: $y = \dfrac{1-d}{N} + d \cdot \dfrac{x}{n}$, because $x$ is divided among $n$ links.`,
   R`His page: $x = \dfrac{1-d}{N} + d \cdot n \cdot y$, because each farm page has one link.`,
   R`Put in $y$: $x = \dfrac{1-d}{N} (1 + d n) + d^2 x$. So $x = \dfrac{(1-d)(1 + d n)}{N (1 - d^2)}$.`,
   R`$1 - d^2 = (1-d)(1+d)$, so $x = \dfrac{1 + d n}{1 + d} \cdot \dfrac{1}{N}$ ✓. For $n = 20$: 9.7 times the average, instead of 0.15 for a lonely page.`]],
 ['viz', 's09_farm', 'With how many pages does he reach 100 times the average? Then let the random jumps go only to trusted pages.'],
 ['p', R`The cure attacks the source. The farm lives from the basic amount that <b>every</b> page gets for nothing. Let the random jumps land only on a list of trusted pages (universities, known newspapers, checked sites). Then rank starts only there and flows along links. A farm that no trusted page links to, directly or over others, gets nothing. The same trick gives a <b>personal</b> or <b>topical</b> PageRank: let the jumps land on pages about cooking.`],
 ['trap', R`Believing that the problem is solved. Now cheaters buy links from trusted pages, or write comments with links in good blogs. That is why there is a mark for links that the owner does not vouch for (<code>rel="nofollow"</code>). Every signal that brings money will be attacked. Plan the defence together with the signal.`],
 ['ck', { k: 'num', q: R`$d = 0.8$. A farm has 98 pages in the form described above. How many times the average rank $1/N$ does the page in its centre get? (1 decimal place)`, a: 44.1, l: '× 1/N', hint: R`$(1 + d n) / (1 + d)$`, sol: R`$(1 + 78.4) / 1.8 = 79.4 / 1.8 = 44.1$.`, miss: [[79.4, R`Divide by $1 + d$: a part of the rank flows back into the farm and is lost by the jumps.`]] }],
 ['ck', { k: 'num', q: R`$d = 0.85$. By which factor has the error shrunk at least after 10 rounds? Give $d^{10}$ (2 decimal places).`, a: 0.2, l: 'factor', hint: R`$0.85^{10}$`, sol: R`$0.85^{10} = 0.197 \approx 0.20$. So 10 rounds divide the error by about 5, and 50 rounds by more than 3,000.` }]
]},

{ id: 'l14', lv: 3, title: 'Not everybody may see everything', goal: 'Apply permissions inside the search, so that neither hits nor counts nor suggestions betray hidden documents.', b: [
 ['p', R`A company builds one search over all documents. An employee types “layoffs”. The list is empty, because she has no right to see those documents. But above it stands: “3 results”. She now knows enough. A search engine has <b>many mouths</b>: hits, counts, menus, suggestions, spelling corrections, short extracts, even the time it needs.`],
 ['viz', 's09_leak', 'Try all four ways. In which one does a secret document look exactly like a missing one?'],
 ['rule', 'Filter first, and everywhere', R`Store with each document <b>who may see it</b>: groups, not single persons. With each query, the <b>server</b> adds the groups of the person as a filter. The filter is part of the search itself, so hits, counts, menus and extracts are all made from allowed documents only.<br><br>
Suggestions and spelling corrections come from separate lists. They need the same care: build them from documents that everybody may see, or per group.`],
 ['ex', 'Before, or afterwards?', R`Search for the best 10 without rights, then remove what is not allowed.`, [
   R`The person may see 1 percent of the documents. Of the 10 best, on average 0.1 remain. The page is empty although good documents exist.`,
   R`Ask for 1,000 to get 10? Then the time depends on how many hidden documents exist, and that can be measured from outside.`,
   R`The count comes from the search <i>before</i> the removal, and tells the truth about secrets.`,
   R`With the filter inside: a bitmap for “groups 4, 17, 230” (Unit 2) is combined with the lists. Fast, complete, silent.`]],
 ['p', R`Groups, not persons, because rights change. If a folder is opened for one more person, nothing changes in the documents: only the person has one more group. If you store persons, 80,000 documents must be written again. The groups of a person come from the login system at the time of the query, not from the browser.`],
 ['p', R`A right that is <b>taken away</b> must act quickly. The index runs behind (Lesson 1). So check the ten final results once more against the main source before you show them. The filter does the mass, the last check catches the few that changed in the last minute.`],
 ['p', R`A quieter leak remains: the <b>statistics</b>. The idf of Unit 3 counts all documents, also hidden ones. If the score of your own document “falcon merger” drops, somebody has written more documents with “falcon”. The documentation of Elasticsearch says openly that hidden documents influence the scores under its document-level security, and researchers have shown that words can be recovered through such side effects. For very sensitive data, give each security zone its own index.`],
 ['trap', R`Testing rights only with the search page. The same index is behind the export, the mobile app, the chat assistant and the “similar documents” box. One of them forgets the filter. So put the filter into <b>one</b> place, in front of the engine, that nobody can go around, and write automatic tests with a person who may see nothing.`],
 ['ck', { k: 'choice', q: R`A hospital wants suggestions while typing. They are made from the titles of all patient letters. What is the main danger?`, o: [
   [R`The suggestions become slow for everybody, because a hospital has so many millions of letters`, false, R`Speed is a solved problem (Unit 8).`],
   [R`Typing a name shows a title such as “M. Weber, HIV test” to people without the right`, true, R`Suggestions show content before any right was checked. Build them only from harmless sources.`],
   [R`The suggestions could contain spelling mistakes from the letters`, false, R`Unpleasant, but harmless in comparison.`]],
   hint: R`What does the person see before pressing Enter?`, sol: R`Every output of a search is a way to read documents.` }],
 ['ck', { k: 'num', q: R`A person may see 2 percent of the documents, spread evenly. You search without rights and remove afterwards. How many results must you fetch on average to have 10 allowed ones?`, a: 500, l: 'results', hint: R`2 percent of what is 10?`, sol: R`$10 / 0.02 = 500$, only on average. For some queries even 5,000 are not enough. The filter belongs into the search.`, miss: [[20, R`2 percent of 20 is 0.4.`]] }]
]}
],
practice: [
 [1, R`A museum updates its main catalogue all day. The search is filled once each night. List three things that visitors or staff will notice, and a small change for each.`, R`New, changed, deleted.`, R`A new object cannot be found until the next morning: show “new today” from the main catalogue. A corrected name still shows the old one: the object page itself reads the main catalogue. A removed object is still found and leads to an error page: check the ten results against the catalogue before showing them. If this is not enough: send changes during the day, with versions, and keep the nightly run as a comparison.`],
 [2, R`Messages for a song: v2 “title A”, v5 delete, v4 “title C”, v3 “title B”, v5 delete (again), v6 “title D”. Write the state of the index after each, once without versions and once with versions and tombstones.`, R`With versions: larger wins.`, R`Without: A; gone; C (the song is alive again); B; gone; D. Between message 3 and 5, a deleted song was visible.<br>With: A (2); tombstone (5); ignored; ignored; ignored; D (6). At the end both hold D, so a test that looks only at the end would find no difference. Always test the states in between.`],
 [2, R`Shingles of two words: text 1 “cold rain in the north”, text 2 “cold rain in the south”. Compute the Jaccard similarity. How many equal positions do you expect in a MinHash signature with 200 values, and how large is the typical error?`, R`Each text has 4 shingles.`, R`Common: cold rain, rain in, in the = 3. Union: 5. $J = 0.6$. Expected: 120 equal positions. Error: $\sqrt{0.6 \times 0.4 / 200} = 0.035$, so about ±7 positions. And yet the two messages mean different things: for weather reports, 0.6 is no sign of a duplicate.`],
 [2, R`A robots.txt says for all crawlers: <code>Disallow: /</code> and <code>Allow: /blog/</code>. Which of these may you load: <code>/</code>, <code>/blog</code>, <code>/blog/1</code>, <code>/robots.txt</code>? And what do you do if the file answers with 503 tomorrow?`, R`The longest fitting rule decides. Look closely at the last slash.`, R`<code>/</code>: forbidden. <code>/blog</code>: forbidden, since “/blog/” with the slash does not fit. <code>/blog/1</code>: allowed (6 characters against 1). <code>/robots.txt</code>: always allowed.<br>With 503 the rules count as unknown: you must assume that all is forbidden and try again later. The standard permits treating the file as unavailable, so with no rules, only after a long time such as 30 days; a careful crawler may also use its last good copy meanwhile. In no case does a 503 mean “free for all”.`],
 [3, R`You rebuild an index of 90 million products. The copy runs at 10,000 per second. 1,500 changes per second arrive, and the new index can do 6,000 changes per second during the catch-up. How long until it has caught up? Which three checks do you make before the switch?`, R`Copy time first. Then waiting changes / free speed.`, R`Copy: $90{,}000{,}000 / 10{,}000 = 9{,}000$ s = 2.5 hours. Waiting changes: $9{,}000 \times 1{,}500 = 13.5$ million. Free: 4,500 per second: 3,000 s = 50 minutes. Total 3 hours 20 minutes.<br>Checks: number of products per category in both, with an explanation of differences; the first ten results of 1,000 real queries, side by side, and people look at the 50 that differ most; time per query under real load, after the caches are warm. And: is the old index still getting changes, so that you can go back?`],
 [3, R`Your page budget is 1,000 visits per day. 500 pages change 20 times a day, 500 pages change once in 5 days. Compare “equal visits” with “all visits to the slow group”, using $F = \frac{f}{\lambda}(1 - e^{-\lambda/f})$.`, R`Equal: $f = 1$ for all. Else $f = 2$ for the slow ones.`, R`Equal: fast pages $\frac{1}{20}(1 - e^{-20}) = 0.05$. Slow pages ($\lambda = 0.2$): $5 (1 - e^{-0.2}) = 0.906$. Average 0.478.<br>All to the slow group: fast 0, slow with $f = 2$: $10 (1 - e^{-0.1}) = 0.952$. Average 0.476. Practically the same. So the fast pages are nearly worthless for freshness. The decision comes from the <b>value</b>: if the fast ones are news pages with many visitors, use a feed or a partner interface for them instead of blind visits.`],
 [3, R`An online shop has a field “visible for customer group” on each product. A new employee puts the filter into the JavaScript of the search page. Explain two attacks and the right place for the filter.`, R`Who controls the browser?`, R`(1) Anybody can change the request in the browser and leave out the filter: all hidden products and prices are visible. (2) Even with the filter in the request, facet counts or suggestions may use another interface without it. Right: the server takes the groups from the verified session and adds the filter; the search engine is not reachable from outside; one common function builds all queries; an automatic test logs in as a customer without rights and must get zero for every interface. A weak answer hides the field in the display.`],
 [3, R`A message in the change stream contains a recipe text of 90 MB (somebody pasted a film). The indexer runs out of memory, starts again, reads the same message, and dies again. The lag grows. What do you do now, and what do you change for the future?`, R`Now: get the stream moving, without losing the order of the others.`, R`Now: put this one message aside (store its position and identifier), move the bookmark one step, and watch the lag fall. Compute how long that takes: waiting changes / free speed.<br>Future: a size limit when recipes are saved, where the person still sees an error; a limit in the indexer that cuts long texts at, for example, 100 KB and notes it; automatic putting aside after a program has died twice at the same position (the counter must be stored <i>outside</i> the process that dies); an alarm for the list of failed records. For the recipe itself: the search shows it with the first 100 KB. A weak answer gives the machine more memory and waits for the 900 MB film.`],
 [4, R`Two pages have a similarity of 0.7. You want to find such pairs with at least 95 percent chance, and pairs with 0.3 with at most 3 percent chance. Choose bands $b$ and rows $r$, and count the values per page. Show the calculation.`, R`$1 - (1 - s^r)^b$. Try $r = 5$ and $r = 6$.`, R`$r = 5$: $0.7^5 = 0.168$. For 95 percent: $(1 - 0.168)^b \le 0.05$, so $b \ge \ln 0.05 / \ln 0.832 = 16.3$: $b = 17$. False: $0.3^5 = 0.00243$, $1 - (1 - 0.00243)^{17} = 4.1$ percent. Too much.<br>$r = 6$: $0.7^6 = 0.1176$, $b \ge \ln 0.05 / \ln 0.8824 = 23.9$: $b = 24$. False: $0.3^6 = 0.000729$, times 24: 1.7 percent ✓. Values: $24 \times 6 = 144$.<br>With 4 bytes each: 576 bytes per page. A strong answer adds: the candidates are then checked with the whole signature, which removes most of the 1.7 percent, and with a billion pages 1.7 percent of <i>random</i> pairs would still be far too many, but random pairs have a similarity near 0, not 0.3.`],
 [4, R`Design a crawler for 200 million pages on 2 million sites, each page visited about once a month. Give rates, storage, the frontier with its size, politeness, duplicates, failures, and how a machine that dies is replaced.`, R`Pages per second first. Then: how is the work divided among machines?`, R`Rate: 200 million / 2.6 million s = 77 pages per second, at 100 KB 7.7 MB/s. One machine could load this; use 4 for safety. Raw storage: 20 TB per round, compressed about 4 TB, in object storage.<br>Division: by <b>site</b> (hash of the site name). So all addresses of one site are on one machine, and politeness needs no agreement between machines. Large sites are the exception: a site with 3 million pages at one visit per 2 s needs 70 days; ask for a sitemap, a feed, or permission for more speed.<br>Frontier: 200 million entries with about 100 bytes (address, next visit, change rate, ETag): 20 GB, on disk in sorted form, per site; in memory only the next few addresses per active site and a heap with the time for each site.<br>Seen addresses: exact set on disk, Bloom filter in front with an error of 0.1 percent and an exact check behind it.<br>Duplicates: address rules, then hash of the main text for exact copies, SimHash for near copies; keep one representative and the list of its copies.<br>Failures: 5xx keeps the page and doubles the pause; 404 three times over a week, then delete; per-site budget against traps.<br>A machine dies: its sites are taken over by another one with a lease (Workbook 06); the frontier lies in replicated storage; pages loaded twice are harmless, because writing uses the address and the visit number as key. The new owner must first wait the usual pause for each site, since it does not know when the old one was there last.<br>Weak points to name: pages that need JavaScript cost 10 to 50 times more; load them this way only where the plain text is empty.`]
] });
}
