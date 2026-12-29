{
COURSE.push({ id: 'c4', num: '4', title: 'People and their lines', blurb: 'Who follows whom, who is blocked, who may see what? These lines between people look simple in a table. They become interesting when a name changes, when two shards must agree, when one person has eight million followers, and when a permission is two seconds old.', lessons: [

{ id: 'l1', lv: 1, title: 'Names change, people stay', goal: 'Give every person and every post an identity that survives all edits.', b: [
 ['p', R`Now a new example, which stays with us until Unit 7. <b>Trailmates</b> is a photo network for hikers with 20 million users. They post photos and short texts, follow each other, give hearts and use tags. Mia is called <code>mia_hikes</code> there. In May she renames herself to <code>mia_alps</code>. The next morning a stranger takes the free name.`],
 ['viz', 's11_name', 'Set “the name” and go through the three events. Then the same with “a number”.'],
 ['rule', 'Identity and label', R`Every person and every post gets an <b>ID</b> that is created once and never changes, is never reused, and means nothing. All lines between things (author of, follows, heart on) use IDs only.<br><br>
The name is a <b>label</b>. It stands in exactly one place: in the row of the person. It may be unique at one moment, but it identifies nobody over time.`],
 ['an', R`Your passport number and the name on your door bell. The postman may use the bell. The land register must not.`],
 ['ex', 'What would renaming cost without IDs?', R`Mia has written 900 posts and 4,000 comments. She has 312 followers, and has given 11,000 hearts. All of them contain her name.`, [
   R`Rows to change: $900 + 4{,}000 + 312 + 11{,}000 = 16{,}212$. Plus every text in which somebody mentioned her.`,
   R`For somebody with 8 million followers: over 8 million rows, for one tap on “save”.`,
   R`With IDs: 1 row.`,
   R`And the old name? Keep it reserved for some months, and let it lead to the new one. Then old links work, and no stranger can step into her place ✓`]],
 ['p', R`<b>Mentions in a text</b> (“thanks @mia_hikes”) need the same care. When the post is saved, look up the name and store beside the text: “characters 7 to 17 mean person 4711”. When showing it, insert the present name. The text of the writer stays as it was.`],
 ['trap', R`Using the e-mail address as the ID, “because it is unique”. People change it, companies give the address of a former employee to a new one, and it is private: an ID appears in links and logs, where an address has no business.`],
 ['ck', { k: 'choice', q: R`In a network, follows are stored as (name of the follower, name of the followed). Somebody deletes his account, and a year later the free name is given to a new person. What happens?`, o: [
   [R`The new person begins with zero followers`, false, R`The old rows still contain the name.`],
   [R`The new person inherits all followers of the old one, who never agreed to it`, true, R`With IDs, the old follows would point to a person who no longer exists.`],
   [R`The database refuses the name because of the old rows`, false, R`Only if somebody built such a rule. And then names could never be free again.`]],
   hint: R`To whom do the old rows point?`, sol: R`A label is reused, an ID is not.` }],
 ['ck', { k: 'choice', q: R`Which is the best place for the display name when 20 posts of different authors are shown?`, o: [
   [R`In each post, copied when it was written`, false, R`Then old posts show old names for ever, or you must change them all.`],
   [R`In the person’s row, loaded together for all authors of the page, usually from a cache`, true, R`20 posts, at most 20 persons, one request with a list of IDs.`],
   [R`In the ID itself, such as “mia_hikes-4711”`, false, R`An ID with a meaning is wrong as soon as the meaning changes.`]],
   hint: R`One place for the truth, and how expensive is it to look there?`, sol: R`One additional lookup by key for the whole page costs about a millisecond.` }]
]},

{ id: 'l2', lv: 1, title: 'Facts, and pictures of facts', goal: 'Separate what must never be lost from what can be computed again.', b: [
 ['p', R`A post card in the app shows a name, a photo, a text, 1,204 hearts, three tags and “You follow Mia”. It looks like one thing. In the store it is at least five things, each with its own owner and its own rules. The first step of every design is to pull them apart.`],
 ['rule', 'The question that separates them', R`<b>“If this is lost tonight, can I compute it again tomorrow?”</b><br><br>
No: it is a <b>fact</b>. It needs one place that owns it, transactions and backups.<br>
Yes: it is a <b>picture</b> of facts (a derived view). It may be late, may live in a cache, may be thrown away. It needs a <b>way to be built again</b>, and somebody must have tried this way.`],
 ['viz', 's11_facts', 'Two of the cards look alike and belong into different boxes. Which ones?'],
 ['p', R`<table class="t"><thead><tr><th>Fact</th><th>What makes it unique</th></tr></thead><tbody>
<tr><td>person</td><td>person ID (and, separately, the name at this moment)</td></tr>
<tr><td>post</td><td>post ID; it knows its author, text, time, and for whom it is</td></tr>
<tr><td>follow</td><td>the pair (follower, followed): at most one row</td></tr>
<tr><td>heart</td><td>the pair (person, post): at most one row</td></tr>
<tr><td>comment</td><td>its own ID: the same person may write “wow” twice</td></tr>
<tr><td>tag chosen by hand</td><td>the pair (post, tag)</td></tr></tbody></table>`],
 ['p', R`Look at the right column. For follow and heart, the <b>pair</b> is the identity. The database can guard this rule with a unique index (Workbook 03), and then even two taps at the same moment cannot create two follows. For a comment, the pair would be wrong.`],
 ['ex', 'What may be old, and for how long?', R`Everything on the post card is loaded from different places. How bad is it if a value is 10 seconds old?`, [
   R`1,204 hearts in place of 1,207: nobody notices.`,
   R`The old text after a correction: small embarrassment. The author herself must see the new one at once.`,
   R`“You follow Mia” just after you stopped: confusing, you would tap again.`,
   R`“May see it”, after the post was made private: <b>real harm</b>. So the same page needs different promises for its parts, and the permission gets the strictest one ✓`]],
 ['trap', R`Storing all followers as a long list inside the row of the person. It looks practical: one read, everything there. But then two people who follow at the same moment change the same row and must wait for each other. And with 8 million followers this “row” has 300 MB. Things that grow without limit, and are changed by others, get their own rows.`],
 ['ck', { k: 'choice', q: R`Which of these can you safely delete, because it can be computed again?`, o: [
   [R`The rows “person X gave a heart to post Y”`, false, R`The number can be computed from the rows, but never the rows from the number.`],
   [R`The table “most used tags today”`, true, R`It comes from the posts and their tags.`],
   [R`The dates on which people followed each other`, false, R`Nobody can tell you them again.`],
   [R`The list of people whom Mia has blocked`, false, R`Mia’s decision, and a dangerous one to lose.`]],
   hint: R`From what would you compute it?`, sol: R`A picture needs its facts. Facts need a backup.` }],
 ['ck', { k: 'choice', q: R`Why is (person, post) a good key for hearts, but (person, post) a bad one for comments?`, o: [
   [R`Comments are longer and do not fit into an index`, false, R`The text would not be part of the key.`],
   [R`One person can give one heart per post, but may write several comments`, true, R`The key says what may exist only once. That is a rule of the product, not of the database.`],
   [R`Hearts are counted, comments are not`, false, R`Comments are counted as well.`]],
   hint: R`What does a unique key forbid?`, sol: R`It forbids the second one. For hearts this is wanted.` }]
]},

{ id: 'l3', lv: 2, title: 'One index for each screen', goal: 'Read off from the screens which indexes a social network needs.', b: [
 ['p', R`Workbook 03 taught the composite index: a sorted copy of some columns. Social networks are good practice, because the same small table is read in very different ways. Start with the screens, not with the table.`],
 ['viz', 's11_index', 'For each of the three screens, find the index with which nothing is read in vain.'],
 ['rule', 'The recipe', R`<b>First</b> the columns for which you have an exact value (“who is Tom?”).<br>
<b>Then</b> the column by which the screen is sorted (“newest first”).<br>
<b>Last</b> the ID, so that the order is clear when two rows have the same time.`],
 ['p', R`<table class="t"><thead><tr><th>Screen</th><th>Index, in this order</th></tr></thead><tbody>
<tr><td>“You follow Mia”</td><td>follower, followed (unique)</td></tr>
<tr><td>Tom’s followers, newest first</td><td>followed, time ↓, follower</td></tr>
<tr><td>Mia’s photos, newest first</td><td>author, time ↓, post</td></tr>
<tr><td>Did I give a heart to this?</td><td>person, post (unique)</td></tr>
<tr><td>Who gave a heart to this?</td><td>post, time ↓, person</td></tr>
<tr><td>Comments under a post, oldest first</td><td>post, time, comment</td></tr>
<tr><td>Posts with #sunrise, newest first</td><td>tag, time ↓, post: the time must be <b>copied</b> into this table</td></tr></tbody></table>`],
 ['p', R`The last line hides a decision. The pair (tag, post) does not know when the post was written. Without the time in the index, the database must fetch all 400,000 posts with #sunrise, look at their times, and sort. With the time as a copy, it reads 20 entries. The copy is a picture, so somebody must keep it right. For the time of a post this is easy, because it never changes.`],
 ['ex', 'Every index has a price', R`100 follows per second. The table has the unique index and the one for the followers’ list.`, [
   R`Each follow writes 1 row and 2 index entries: 300 small writes per second in place of 100.`,
   R`Storage: 4 billion follows × 40 bytes = 160 GB, and about as much for the second index.`,
   R`Without the second index: the followers’ list of one person would read all 4 billion entries. At 1 million per second: more than an hour.`,
   R`So the question is not “is this index cheap?”, but “which screen pays for it?” An index without a screen is removed ✓`]],
 ['trap', R`Two rows with the same time, and no ID behind it. The order of these two can change from one page to the next, and one of them is shown twice or never. A script that imports 500 follows in one second creates exactly this case.`],
 ['ck', { k: 'choice', q: R`The screen: “Comments that Noor has written, newest first”. Which index?`, o: [
   [R`(post, time ↓, comment)`, false, R`You do not know the post. Noor’s comments would be scattered.`],
   [R`(author, time ↓, comment)`, true, R`Exact value first, then the order, then the ID.`],
   [R`(time ↓, author, comment)`, false, R`The newest comments of all people, and Noor’s somewhere among them.`],
   [R`(author, comment)`, false, R`Finds her comments, but not in the order of time, unless the IDs grow with time.`]],
   hint: R`What do you know exactly?`, sol: R`Known: Noor. Wanted order: time.` }],
 ['ck', { k: 'num', q: R`A tag has 90,000 posts. Without the time in the index, each post must be fetched to be sorted, 0.02 ms each. How many seconds does this take?`, a: 1.8, l: 's', hint: R`Multiply, then change the unit.`, sol: R`$90{,}000 \times 0.02 = 1{,}800$ ms $= 1.8$ s. With the time in the index: 20 entries.` }]
]},

{ id: 'l4', lv: 2, title: 'A follow has two sides', goal: 'Explain why a follow is stored twice as soon as there is more than one shard.', b: [
 ['p', R`Mia follows Tom. This is one fact, but two people ask for it. Mia opens “I follow”. And when Tom posts a photo, the feed service asks: “who follows Tom?” On one machine, two indexes answer both questions. Trailmates has 4 billion follows, on 50 shards. By which column do you split them?`],
 ['p', R`If each row lies with the <b>follower</b>, all that Mia follows is on Mia’s shard. But Tom’s followers are then spread over all 50, because each of them lies with his own person. An index inside each shard does not help: the question must still go to all 50.`],
 ['viz', 's11_sides', 'Look at the third row of the table. Then store the follow twice.'],
 ['rule', 'One fact, two entries', R`On Mia’s shard: <code>out(Mia) → Tom</code>, the list “whom do I follow?”<br>
On Tom’s shard: <code>in(Tom) → Mia</code>, the list “who follows me?”<br><br>
Every question of one person is answered by one shard. Every change writes to two shards.`],
 ['p', R`Careful with the words. This has nothing to do with friendship. If Tom also follows Mia, that is a <b>second</b> fact, with two more entries. Four entries for two follows.`],
 ['ex', 'Is it worth it?', R`100 new follows per second. 6,000 times per second somebody asks for followers. A shard is slow in 1% of its answers.`, [
   R`Stored once: $6{,}000 \times 50 = 300{,}000$ questions to shards per second.`,
   R`And at least one of 50 is slow in $1 - 0.99^{50} = 39\%$ of all cases. So four of ten such pages are slow.`,
   R`Stored twice: 6,000 questions per second, 1% slow. The price: 100 additional writes per second, and storage: $4 \times 10^9 \times 40\,\text{bytes} = 160$ GB more.`,
   R`The rule from Workbook 08 again: do the work when writing if you read much more often than you write ✓`]],
 ['p', R`<b>Do you need a graph database?</b> A network of people is a graph, so the word suggests itself. But look at the questions: “does Mia follow Tom?”, “the next 50 followers”, “how many?”. All of them go <b>one step</b> from a known person. Two sorted lists do this perfectly. Questions with many steps (“friends of friends of friends who hike”) are usually computed at night, for suggestions (Workbook 12), not while somebody waits.`],
 ['trap', R`Reading the second list as proof of permission. The entry in Tom’s list is a copy, and it can be a moment late. “May Mia see Tom’s private photo?” must ask the side that owns the fact. The next lesson says which one that is.`],
 ['ck', { k: 'num', q: R`Two people follow each other, and each follow is stored on both sides. How many entries are there in total?`, a: 4, l: 'entries', hint: R`How many facts, and how many entries per fact?`, sol: R`Two facts × two entries.`, miss: [[2, R`Two facts, but each is stored twice.`]] }],
 ['ck', { k: 'choice', q: R`Follows are stored only on the shard of the follower. Which screen becomes slow with more shards?`, o: [
   [R`“People I follow”`, false, R`All of them lie on my shard.`],
   [R`“My followers”`, true, R`They are spread over all shards, and each must be asked.`],
   [R`“Do I follow Tom?”`, false, R`One key on my shard.`]],
   hint: R`For which question do you not know the shard?`, sol: R`Only the follower is known by the place. For the other direction you must ask everywhere, or store it a second time.` }]
]},

{ id: 'l5', lv: 3, title: 'Two shards, one follow', goal: 'Keep the two entries of a follow in agreement, and repair them when they are not.', b: [
 ['p', R`Two entries on two machines. Between the two writes, the program can crash. Then Mia’s page says “following”, and Tom’s list does not know her. She never gets his photos in her feed. She sees no error, Tom sees no error, and your monitoring sees no error. Only Mia thinks: “Tom has become quiet.”`],
 ['viz', 's11_halves', 'First tab: who could notice it? Third tab: why does the job look twice before it writes?'],
 ['rule', 'One owner, one copy, one repair', R`<b>Owner:</b> the entry on the follower’s side is the fact. It is she who decides.<br>
<b>Copy:</b> the entry on the other side is a picture. It is written by a reader of the log (outbox or change data capture, Workbook 08), at least once.<br>
<b>Repair:</b> a slow job compares both sides, looks again after a minute, and corrects the copy.`],
 ['p', R`<b>Why not one transaction over both shards?</b> It is possible (Workbook 06). But then every follow waits for two machines, and if one of them is down, nobody can follow anybody whose list lies there. For a follow, a delay of a second on the other side is harmless. So you choose the simpler way.`],
 ['ex', 'How many half follows arise?', R`100 follows per second. In one of 100,000 cases the program stops between the two writes.`, [
   R`Per day: $100 \times 86{,}400 = 8.64$ million follows.`,
   R`Half ones: $8.64\,\text{million} / 100{,}000 \approx 86$ per day. Over 31,000 in a year, and they never disappear.`,
   R`With the log: 0, as long as the log is kept until the reader has caught up.`,
   R`With the job: whatever arises is gone after one round. 4 billion edges at 50,000 per second: $80{,}000$ s, less than a day ✓`]],
 ['p', R`<b>How to compare 4 billion entries?</b> Not by carrying them around. Both sides compute a short check sum over the same small group of pairs, and only if it differs do you look at the group more closely (the idea of Merkle trees, Workbook 06). Do not be content with comparing the <b>numbers</b>: if one entry is missing and another is too many, the counts agree, and both are wrong.`],
 ['p', R`TAO, the store of Facebook for such edges, does it in the other order: first the entry on the other side, then its own, without a common transaction. If something breaks in between, a half edge remains, and a job repairs it later. The published design says so openly. At this size, “repaired soon” is a decision, not a weakness.`],
 ['trap', R`Repairing the wrong side. The job finds: Mia’s side says “no”, Tom’s side says “yes”. If it now adds the entry on Mia’s side, she follows somebody whom she left yesterday. Always go from the fact to the copy.`],
 ['ck', { k: 'choice', q: R`After every follow, the service writes to shard A and then to shard B, and tries again up to 5 times if B does not answer. Is the hole closed?`, o: [
   [R`Yes, five attempts are enough for any short failure`, false, R`What if the <b>service</b> dies after the first write? Then nobody is left who could try again.`],
   [R`No: if the service itself stops between the two writes, nobody remembers that B is still missing`, true, R`The intention must be stored, together with the first write. Then somebody else can finish it.`],
   [R`Yes, if B is written first`, false, R`Then the half is on the other side.`]],
   hint: R`Where is the note “B is still to be done”?`, sol: R`In memory it dies with the program. In the log of shard A it survives.` }],
 ['ck', { k: 'num', q: R`50 follows per second. One of 40,000 ends as half a follow. How many half follows arise per day?`, a: 108, l: 'per day', hint: R`86,400 seconds.`, sol: R`$50 \times 86{,}400 = 4{,}320{,}000$ follows per day, divided by 40,000: 108.` }]
]},

{ id: 'l6', lv: 4, title: 'Unfollow, follow, unfollow', goal: 'Show that the order of arrival must not decide, and count how often it would be wrong.', b: [
 ['p', R`Mia is annoyed with Tom. Tap: unfollow. She regrets it: follow. No, definitely: unfollow. Three taps in four seconds, with a bad connection. The app repeats what was not confirmed. The three wishes travel on different ways, to two shards, and arrive in any order. What stands in the lists at the end?`],
 ['viz', 's11_race', 'Try all three rules. Find an order in which the second rule fails, and say what the shard has forgotten.'],
 ['p', R`<table class="t"><thead><tr><th>Rule</th><th>One side right</th><th>Both sides right</th></tr></thead><tbody>
<tr><td>what arrives last, counts</td><td>4 of 6 orders</td><td>16 of 36</td></tr>
<tr><td>versions, but “unfollow” deletes the row</td><td>3 of 6</td><td>9 of 36</td></tr>
<tr><td>versions, and “unfollowed” stays as a row</td><td>6 of 6</td><td>36 of 36</td></tr></tbody></table>`],
 ['p', R`The second line is a surprise: a careful idea, and worse than none. If unfollow (v4) deletes the row, the shard forgets that it has already seen v4. Then the late follow (v3) arrives, finds nothing to compare with, and creates the follow anew. The dead come back to life.`],
 ['rule', 'The newest wish counts, not the last to arrive', R`Each change of one pair gets a <b>version</b>, given by the owner of the fact: 1, 2, 3, …<br>
Write only if the new version is <b>larger</b> than the stored one.<br>
“Unfollowed” is a <b>state</b>, not the absence of a row. The row stays, with its version (a tombstone, Workbook 07).`],
 ['p', R`<b>Why this always works.</b> After any order of arrival, each side holds the largest version that it has seen. When all have arrived, this is the same number on both sides, and it belongs to the last wish. The rule “take the larger” gives the same result in every order, and doubles change nothing. ∎`],
 ['p', R`<b>Who gives the number?</b> Not the phone’s clock. Mia has a phone and a laptop, and their clocks differ. The shard of the follower does it: it holds the row, so it can count up in a transaction. The wishes themselves carry a name from the phone, as in Unit 3, so that a repeated wish is recognised and not counted as new. And the app sends the next tap only when the previous one is confirmed, or simply sends the final state after the finger has rested for half a second.`],
 ['ex', 'What do the dead rows cost?', R`In one year, 600 million follows are ended. Each row has 40 bytes, on both sides.`, [
   R`$600\,\text{million} \times 40 \times 2 = 48$ GB per year, next to 320 GB for the living ones.`,
   R`They also make lists slower: a list with 90% dead rows must skip nine to find one. So keep them in a separate part of the index: (person, <b>state</b>, time).`,
   R`When may they go? When no late message can arrive any more. If queues keep messages for 7 days at most, delete after 30.`,
   R`And check the backup: a queue restored from a 60-day-old copy would bring the dead back ✓`]],
 ['trap', R`Testing with two taps. Follow, unfollow, in the wrong order: with “the last to arrive counts”, the test finds the mistake. With “versions, but delete the row”, it finds it only if the order is exactly wrong. Test <b>all</b> orders. With three changes there are only six, a loop of five lines. The lab does it.`],
 ['ck', { k: 'choice', q: R`A shard stores versions and deletes the row on “unfollow”. These arrive: unfollow (v6), follow (v5). What stands there in the end, and what should?`, o: [
   [R`“Follows”, and this is right`, false, R`v6 is the newer wish: she does not follow.`],
   [R`“Follows”, but “does not follow” would be right`, true, R`After the deletion there was no version left with which v5 could be compared.`],
   [R`“Does not follow”, as it should be`, false, R`Only if the row had stayed as a tombstone.`]],
   hint: R`What does the shard know at the moment when v5 arrives?`, sol: R`Nothing. An empty place has no version.` }],
 ['ck', { k: 'num', q: R`Two changes for one pair arrive at a shard in a random order, with the rule “the last to arrive counts”. Two shards receive them independently of each other. In what percentage of the cases are both shards right?`, a: 25, l: '%', hint: R`Each shard is right in one of two orders.`, sol: R`$\tfrac12 \times \tfrac12 = 25\%$. In 50% they disagree, and in 25% both are wrong in the same way.` }]
]},

{ id: 'l7', lv: 2, title: 'Blocks, requests and friends', goal: 'Store different kinds of lines between people, and check them in the right order.', b: [
 ['p', R`Between two people there can be more than a follow. Tom has asked to follow a private account. Noor has blocked Oskar. Ida and Mia are friends, which both had to confirm. All of these are lines between two people. But they mean very different things.`],
 ['rule', 'One form, own rules', R`An edge: <b>(from, kind, to, state, version, time)</b>. The <b>kind</b> belongs to the identity: Mia can follow Tom <b>and</b> be muted by him.<br><br>
Each kind has its own rules: who may create it, which states it has, what it allows. A request that is waiting gives <b>no</b> rights.`],
 ['viz', 's11_may', 'Take the role of Tom. Find the answer for: a blocked person, a public post.'],
 ['p', R`<b>The order of the checks matters.</b> A block comes before everything that allows something. If “for everybody” is checked first, a blocked person sees public posts. Write this decision <b>once</b>, as one function or one service, and let every screen use it: page of the post, feed, search, tags, notifications. The mistake of nearly every network was a screen that somebody had forgotten.`],
 ['p', R`<b>What a block changes at once:</b> both follows between the two are ended, in both directions. Requests are deleted. Neither sees the other in lists, search or comments. When it is lifted, the old follows do <b>not</b> come back by themselves. And the other person is not told.`],
 ['ex', 'Friendship: one row or two?', R`Ida and Mia are friends. The question “are they friends?” must have one answer for both.`, [
   R`<b>Two rows</b> (Ida → Mia, Mia → Ida): easy lists for both. But one can be missing, and then Ida is Mia’s friend and Mia is not Ida’s.`,
   R`<b>One row</b> with the smaller ID first: (17, 4711). It can exist only once, whoever asked. There cannot be half a friendship.`,
   R`But then “all friends of 4711” needs an index on each of the two columns, or on shards again a second copy.`,
   R`So: the one ordered row is the fact, and two lists are its pictures. It is the same solution as for follows ✓`]],
 ['p', R`Two requests that cross: Ida asks Mia, and in the same second Mia asks Ida. With one ordered row, the second request meets the first one: “there is already a request from the other side”, and the two are friends. With two rows, both wait for ever for an answer to their own question.`],
 ['trap', R`Checking a block only when something is <b>written</b> (“Oskar may not comment”) and forgetting it where something is <b>read</b> or <b>delivered</b>. Then the blocked one still gets the push message: “Noor has posted a new photo”.`],
 ['ck', { k: 'choice', q: R`Tom asked to follow Noor’s private account three days ago. She has not answered. Which of these is right?`, o: [
   [R`He sees her posts, because the edge exists`, false, R`Its state is “asked”. Only “accepted” gives rights.`],
   [R`He sees nothing of hers, and the feed service must also not count him as a follower`, true, R`Every reader of the edge must look at the state. It is safer to give requests their own kind.`],
   [R`He sees her older posts, but not the new ones`, false, R`Nothing was accepted.`]],
   hint: R`What does the row say, besides the two people?`, sol: R`An edge without its state is only half of the information.` }],
 ['ck', { k: 'choice', q: R`In which order are the rules checked for “may X see this post”?`, o: [
   [R`Public? then block? then deleted?`, false, R`A public post would be shown to blocked people, and even if it was deleted.`],
   [R`Deleted? then block? then “for whom”?`, true, R`First the rules that forbid for everybody, then those that forbid for this person, then those that allow.`],
   [R`Follower? then deleted? then block?`, false, R`A follower who was blocked a second ago would get through.`]],
   hint: R`Which rule must never be overruled?`, sol: R`Forbidding comes first.` }]
]},

{ id: 'l8', lv: 3, title: 'Eight million followers', goal: 'Store and read a list that is a thousand times longer than all others.', b: [
 ['p', R`We simulated Trailmates with 20 million people who follow 200 others each. The middle person has 98 followers. The most popular one has 7.8 million. Such a person is called a <b>supernode</b>. One night she is on television, and 2,000 new followers per second arrive. All of them write to <b>one</b> list, on one shard.`],
 ['p', R`More shards do not help: the list has one owner and lies in one place. The other people on this shard suffer, too. You can give her a machine of her own. That protects the neighbours, but not her.`],
 ['viz', 's11_buckets', 'Find the smallest number of parts that carries 2,000 writes per second. What do you pay for it when reading?'],
 ['rule', 'Cut the list into buckets', R`Key: <b>(person, bucket, time ↓, follower)</b> with bucket = hash(follower) mod $B$.<br><br>
<b>Writing</b> goes to $B$ places in place of one.<br>
<b>Checking</b> “does X follow her?” still asks one place: the bucket is computed from X.<br>
<b>Reading a page</b> asks all $B$ and merges their sorted beginnings.<br>
<b>Reading everything</b> (to deliver a post) becomes $B$ times faster, because the parts can be read side by side.`],
 ['p', R`$B$ is written in the row of the person: 1 for nearly everybody, 16 for a few hundred. It is raised when a list grows, not on the night of the television show.`],
 ['ex', 'The page “followers 2,000,000 to 2,000,020”', R`Somebody scrolls far down, or a program copies the list.`, [
   R`With “skip 2,000,000, take 20”: the database walks over 2 million entries and throws them away. At 1 million per second: 2 s. The next page again.`,
   R`With a cursor: “20 entries after (12 May 14:03:07, follower 88412)”. The index jumps there: under a millisecond, on any page.`,
   R`The ID in the cursor is needed, because on the night of the show 2,000 followers have the same second.`,
   R`With 16 buckets, the cursor holds the same position for all of them: “older than this”, asked 16 times ✓`]],
 ['p', R`<b>The number above the list</b> (“7.8 M followers”) is never counted while somebody waits. It is a picture: a counter, updated from the log, rounded on the screen. Unit 5 shows how it drifts and heals. And it must never be used to answer <b>who</b>: a number of 7,800,000 cannot tell you whom it has forgotten.`],
 ['p', R`<b>While you scroll, the list changes.</b> New followers appear at the top, before your cursor, and do not disturb you. Someone who leaves is simply missing. Someone who left and returned gets a new time and may appear twice. For a screen this is fine. For an export “as of now” you need a snapshot, or you live with it and remove doubles.`],
 ['trap', R`Designing for the average. “200 follows per person, 98 followers in the middle”: a design from these numbers works for 99.99% of the people, and breaks every evening on the remaining ones, who happen to be the reason why the others came.`],
 ['ck', { k: 'num', q: R`One part of a list can take 1,000 writes per second. During a show, 14,000 people per second follow one person. How many buckets are needed at least?`, a: 14, l: 'buckets', hint: R`Divide.`, sol: R`$14{,}000 / 1{,}000 = 14$. In practice take 32: the hash is not perfectly even, and you want some room.` }],
 ['ck', { k: 'choice', q: R`Why does the bucket depend on the follower, and not on the time (one bucket per day)?`, o: [
   [R`Because days have different lengths`, false, R`Not the point.`],
   [R`Because on the evening of the show, all new followers would go into the bucket of today`, true, R`The load would again hit one place. The hash of the follower spreads the same moment over all buckets.`],
   [R`Because a hash is shorter than a date`, false, R`A few bytes do not matter here.`]],
   hint: R`Which writes happen at the same moment?`, sol: R`A key that contains the time first is a hot spot for everything that is new (Workbook 04).` }]
]},

{ id: 'l9', lv: 3, title: 'Objects and associations', goal: 'Understand two famous stores for social graphs, and what you can take from them.', b: [
 ['p', R`Look at everything you have stored in this unit: people, posts, comments, and lines between them. Every page of a social network asks a few dozen small questions: “who is 4711?”, “the newest 20 of (Mia, follows)”, “is there (Noor, blocks, Oskar)?”, “how many (post 88, hearted by)?”. Two companies built stores for precisely these questions and wrote about them.`],
 ['viz', 's11_tao', 'Third tab: between which two steps can the two sides disagree, and who tells the near caches?'],
 ['rule', 'The model of TAO (Facebook, published 2013)', R`<b>Objects:</b> (ID, type, fields). A person, a post, a place.<br>
<b>Associations:</b> (ID 1, type, ID 2, time, fields). A follow, a heart, “written by”.<br><br>
Only a handful of questions: one object; is there this edge?; the newest edges of (ID 1, type), from here on; edges between two times; the number. Lists are sorted by time, newest first.`],
 ['p', R`The trick is what is <b>missing</b>. No joins, no free questions, no path searches. So the cache can understand each question. It holds lists and numbers, not texts of queries, and when an edge is added it changes the list it holds. The paper reports more than a billion reads per second, and a system in which far less than one percent of the operations were writes. The data itself lies in ordinary MySQL databases, split into shards by ID 1.`],
 ['p', R`<b>The price is written down, too.</b> A web server sees its own change at once, because its near cache is updated in the same step. Others may see the old state for a moment. The two directions of an edge are not written in one transaction. A cache region far away reads from a copy that runs behind. For questions that must be right, there is a special read that goes to the main region.`],
 ['ex', 'FlockDB (Twitter, 2010)', R`A store only for edges. In April 2010 it held more than 13 billion of them.`, [
   R`20,000 writes and 100,000 reads per second at peak times: “who follows whom”, stored in <b>both directions</b>, split by the first ID.`,
   R`Each edge has a <b>position</b> (for the order), a <b>state</b> (normal, removed, archived) and a time of the last change.`,
   R`Writes may arrive twice and in the wrong order: the newer change wins, and a removed edge stays as a row. You derived both rules in lesson 6.`,
   R`The project has been archived for years. Do not install it. Its ideas are in this unit ✓`]],
 ['p', R`<b>What should you take?</b> At 20 million users: two tables in PostgreSQL or MySQL, split by the first ID, a cache for the first page of each list, and the rules of lessons 4 to 8. Hide them behind a small service with five functions. If you ever need more, you replace what is behind it, and no screen notices.`],
 ['trap', R`Building “a general graph service” with free queries because it is more elegant. Every team will find a query that touches a supernode twice, and one such query costs as much as a million normal ones. The limits of TAO are its best feature.`],
 ['ck', { k: 'choice', q: R`Why does a cache for edge lists work better if only a few fixed kinds of questions are allowed?`, o: [
   [R`Because fewer kinds of questions need less memory`, false, R`The memory depends on the data.`],
   [R`Because the cache knows for each change which stored answers it concerns, and can correct them`, true, R`“Mia follows Tom” changes the list (Mia, follows), (Tom, followed by) and two numbers. For a free query nobody knows this.`],
   [R`Because the database is no longer needed`, false, R`The truth is still in the database.`]],
   hint: R`What is hard about caches (Workbook 05)?`, sol: R`Making old answers invalid. Here it is easy, because the form of all answers is known.` }],
 ['ck', { k: 'choice', q: R`Trailmates wants to show “people you may know” from friends of friends. Where is this computed?`, o: [
   [R`With a path search in the edge store when the page is opened`, false, R`200 follows with 200 follows each: 40,000 list entries for one page, and more if a supernode is among them.`],
   [R`In a nightly or steady background job that stores a finished list per person`, true, R`A picture that may be hours old. The edge store answers only questions with one step.`],
   [R`On the phone, which loads all lists of its friends`, false, R`Megabytes of data, and private lists of other people.`]],
   hint: R`How many steps, and how old may the answer be?`, sol: R`Many steps, no hurry: prepare it.` }]
]},

{ id: 'l10', lv: 4, title: 'The photo that the removed person sees', goal: 'Recognise a mistake of cause and effect between two stores, and close it with a token.', b: [
 ['p', R`Eight in the evening. Mia removes Tom from her close friends. She waits until the app says “done”. Then she posts a photo that he should not see, <b>for close friends only</b>. Tom opens the app and sees it. Every single part of the system worked as described. What went wrong?`],
 ['viz', 's11_enemy', 'First tab: which two versions meet that never existed together? Third tab: judge whether this is acceptable.'],
 ['p', R`The check of permissions reads a copy that is two seconds behind. For most purposes this is fine. But here the photo exists <b>because</b> Tom was removed. The effect became visible before its cause. The problem has a name in the literature: the <b>new enemy problem</b>.`],
 ['rule', 'Content carries the version of its permissions', R`When the photo is stored, ask the permission store for its present version and save it with the photo: <b>“at least 8”</b>.<br>
Every check for this photo passes this number on. A copy that has not yet seen version 8 may not answer. It waits, or asks a fresher one.<br><br>
<b>Never apply an old permission to newer content.</b>`],
 ['p', R`Zanzibar, Google’s system for permissions (published 2019), does exactly this. The token is called a <b>zookie</b>. It contains a point in time, is stored with the content, and each check is made on a state that is at least as new as this point. In all other cases the system may choose a slightly older state that every region already has. That makes it quick: the great majority of checks are answered nearby.`],
 ['ex', 'What does the strict check cost?', R`300,000 checks per second. The copies are up to 2 seconds behind. A question to the original costs 80 ms, one to the copy 3 ms.`, [
   R`Everything to the original: always right, 80 ms for each check, 300,000 per second on one place. Impossible.`,
   R`With the token: only checks of content that is <b>younger than the lag</b> can fail on the copy. Say 1 in 1,000 checks concerns a post younger than 2 s: 300 per second.`,
   R`Average time: $0.999 \times 3 + 0.001 \times 80 \approx 3.1$ ms.`,
   R`So correctness here costs 0.1 ms on average. The token tells you <b>when</b> you must be careful ✓`]],
 ['p', R`<b>What it does not solve.</b> Look at the third tab. An old photo, and Tom was removed a second ago: the copy may still say yes, until it has caught up. This is a different promise: “a removal takes effect within 2 seconds”. You limit it by limiting the age of all copies. Say it to the product people in this form, with the number.`],
 ['p', R`<b>The same shape elsewhere.</b> Somebody answers a comment, and a reader sees the answer but not the comment: the two lie on different shards, and one copy is behind. Or: Mia is removed from a team, and the team writes “finally we can talk freely”. Whenever B happens <b>because of</b> A, and A and B lie in different places, ask: can somebody see B without A? The cure is always similar: B carries a note that says which A it needs.`],
 ['trap', R`“We delete the entry from the permission cache at every change.” That makes the window smaller. But the deletion travels to 40 caches, and one of them gets it late, or loads the old value again from a slow copy a moment after the deletion (Workbook 05). Without a version, no cache can know that it is old.`],
 ['ck', { k: 'choice', q: R`A document carries the token “permissions at least version 120”. A copy of the permission store has version 118. Somebody asks whether X may read the document. What may the copy do?`, o: [
   [R`Answer “no” to be safe`, false, R`Safe, but wrong: a person who has every right would be locked out.`],
   [R`Answer with version 118, since X has not been changed as far as it knows`, false, R`The change in 119 or 120 may be exactly about X. It cannot know.`],
   [R`Wait until it has 120, or pass the question to a fresher copy`, true, R`Two honest answers: later, or somebody else.`]],
   hint: R`What does the copy not know?`, sol: R`It knows only that something is missing, not what.` }],
 ['ck', { k: 'num', q: R`A copy answers in 4 ms, the original in 100 ms. With the token, 0.5% of the checks must go to the original. What is the average time in ms? (2 decimals)`, a: 4.48, l: 'ms', hint: R`Weighted average.`, sol: R`$0.995 \times 4 + 0.005 \times 100 = 3.98 + 0.5 = 4.48$ ms.` }]
]}
],
practice: [
 [1, R`A club app stores for each event a text field “participants: Mia, Tom, Ida”. Name three things that will go wrong, and give the table that solves them.`, R`Think of a change of name, two people at the same time, and the question from the other side.`, R`<b>1.</b> Mia changes her name, and the field still holds the old one. <b>2.</b> Two people join in the same second: both read the text, both add themselves, one is lost. <b>3.</b> “At which events does Tom take part?” must read every event and search in the text (and “Tom” is also found in “Tomas”).<br>Table: <code>takes_part(event, person, state, time)</code> with a unique key (event, person) and a second index (person, time ↓, event).`],
 [1, R`For each of these, say whether it is a fact or a picture, and if it is a picture, from what it can be built: (a) “Mia has muted Tom”, (b) “Mia and Tom have 12 friends in common”, (c) the small version of a photo, (d) the time at which Tom last opened the app.`, R`Can you compute it again tomorrow?`, R`(a) Fact: Mia’s decision. (b) Picture, from the two lists of friends. (c) Picture, from the original photo and the rule for the size; so keep the original. (d) Fact, although an unimportant one: if it is lost, nobody can say it again. “Fact” does not mean “precious”. It means that losing it is final. You may still decide to accept the loss.`],
 [2, R`Give the index for each: (a) all posts in which Mia was mentioned, newest first; (b) all requests to follow Noor that are still open, oldest first; (c) the 10 comments with the most hearts under a post.`, R`Exact values first, then the order, then the ID. Which column of (c) changes all the time?`, R`(a) mentions (person, time ↓, post). The time is a copy from the post.<br>(b) requests (to, state, time ↑, from), or a partial index only on open requests.<br>(c) comments (post, hearts ↓, comment). But the number of hearts changes with every heart, so each heart moves an index entry. For a popular post this is a hot spot. Better: sort by a number that is updated every few seconds, or keep a short list “best comments” per post as a picture.`],
 [2, R`Follows lie only on the shard of the follower, 80 shards. Each answers in more than 100 ms in 2% of the cases. How many percent of the calls for “my followers” take longer than 100 ms? And with the second entry?`, R`$1 - 0.98^{80}$`, R`$0.98^{80} = 0.199$, so 80.1% are slower than 100 ms. What is a rare case for one shard is the normal case for eighty.<br>With the second entry: 2%.<br>A good answer adds what else improves: one broken shard no longer breaks <b>all</b> followers’ lists, only those of its own people.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def block(a, b):
    db.insert("block", a, b)
def can_see(viewer, post):
    if post.public: return True
    if db.exists("block", post.author, viewer):
        return False
    return db.exists("follow", viewer, post.author)</code></pre> Name at least four mistakes.`, R`Order of the rules, direction, follow-ups, state.`, R`<b>1.</b> Public is checked before the block: blocked people see public posts.<br><b>2.</b> Only one direction is checked. If the viewer has blocked the author, he also does not want to see him.<br><b>3.</b> Blocking does not end the follows. When the block is lifted later, the old follow is active again.<br><b>4.</b> A follow that waits for an answer counts as a follow: the state is not looked at.<br><b>5.</b> Deleted posts and closed accounts are not checked. The author’s own posts are not handled: a private post is invisible to its author.<br><b>6.</b> Inserting the block twice may fail with an error, because nothing says what a repetition should do.`],
 [3, R`The repair job compares both sides of all follows once a day. On the first day it finds 31,000 differences, then 90 per day, and on day 20 suddenly 4,000. What do you conclude for each of the three numbers, and what do you do on day 20?`, R`Stock, flow, event.`, R`<b>31,000</b> is the stock of years: every half follow since the beginning. <b>90 per day</b> is the flow: new ones arise all the time, so there is still a way that writes both sides without a log. Find it. (With 8.6 million follows per day, that is about one in 100,000.)<br><b>4,000</b> on day 20 is an event: a deploy, a full queue, a log that was deleted before it was read, a restored backup. Look at the time stamps of the 4,000: if they lie within some minutes, you have the moment.<br>On day 20: do <b>not</b> let the job correct them at once without a look. If the fact side was the one that was damaged (restored from an old copy), the job would now also destroy the good copies. A limit helps: more than 1,000 corrections per day only after a person has agreed.`],
 [3, R`A supernode has 7.8 million followers in 16 buckets. Compute: rows per bucket; time to read all followers for one delivery at 20,000 rows per second and bucket, with and without buckets; rows that are read for the page “newest 50 followers”. Then judge the idea “we use 16 buckets for all 20 million people”.`, R`For a normal person with 98 followers, how many rows does each bucket hold?`, R`Per bucket: $7.8\,\text{million}/16 = 487{,}500$ rows. Reading everything: $390$ s without, $24$ s with buckets. Page: $16 \times 50 = 800$ rows from 16 places, of which 50 are shown.<br>For everybody: a person with 98 followers has about 6 per bucket. Each page of followers then needs 16 reads in place of 1, on perhaps 16 shards, and is as slow as the slowest. You pay for 20 million people what a few hundred need. So $B$ stands in the row of the person.<br>What a weak answer misses: how to change $B$ while the list is alive: write new entries by the new rule, read both, move the old ones, then stop reading by the old rule.`],
 [3, R`Private accounts: Noor switches her account from public to private. What must happen to (a) her existing followers, (b) her posts that lie in the search index and in tag pages, (c) copies in the feeds of others, (d) links that were sent around? Say for each: at once, or later, and by which means.`, R`One of them is solved by a check when reading.`, R`<b>The key:</b> every page that shows a post asks “may this viewer see it?” when reading. Then (b), (c) and (d) are right at once, although the entries still exist. The switch itself is one row.<br>(a) Followers stay followers, as they were accepted while the account was public. Offer Noor the list so that she can remove some.<br>(b) Later: remove the entries from the public index, in the background. Until then they are found and filtered out. Careful: “1 result, hidden” also tells something, so numbers must be computed after the filter.<br>(c) Entries in the feeds of accepted followers stay. Those of others are dropped when read.<br>(d) The link says “not found” to strangers. Photos themselves lie on a CDN under long addresses: these work until they expire. So use signed addresses with a short life for private accounts (Workbook 13).<br>A strong answer says what cannot be undone: screenshots and search engines.`],
 [4, R`Prove that the rule “write if the version is larger, keep removed rows” leads both sides to the same state for any number of changes in any order, with repetitions. Then show with an example why it is no longer true if the version is the time on the phone, with two devices.`, R`What does each side hold after having seen a set of versions? For the example, let one clock be five minutes fast.`, R`<b>Proof.</b> Claim: after a side has received a set $M$ of changes (in any order, with repetitions), it holds the change with the largest version in $M$. Beginning: $M$ is empty, no row. Step: a new change with version $n$ arrives. If $n$ is larger than the stored maximum, it is written and is the new maximum. If not, nothing happens, and the old maximum remains the maximum. A repetition is not larger, so nothing happens. Because no row is ever deleted, the maximum is never forgotten. When both sides have received all changes, $M$ is equal, so the maximum is equal. ∎ (It needs that two different changes never have the same version.)<br><b>Example.</b> The laptop’s clock is 5 minutes fast. 20:00 real time: Mia follows on the laptop, version 20:05. 20:02: she unfollows on the phone, version 20:02. Both sides agree: “follows”, since 20:05 is larger. They agree on the <b>wrong</b> thing. The proof guarantees that they agree, and only the source of the versions guarantees that the winner is the last wish. So one place must give them.`],
 [4, R`Comments lie on the shard of the post, permissions on the shard of the author, blocks on the shard of the person who blocks. Ida blocks Oskar and then writes under a post of Noor: “Good that Oskar cannot read this.” Noor’s post is public. How can Oskar see the comment? Design the check so that this cannot happen, and name its cost per page with 50 comments.`, R`The comment is the effect. What is its cause, and on which shard does it lie?`, R`Oskar opens Noor’s post. For each comment, the page must ask “has the author of the comment blocked the viewer?” Ida’s block lies on Ida’s shard, and is read from a copy that is behind. So the comment appears.<br><b>Design:</b> when Ida writes a comment, the service gets the present version of <b>Ida’s</b> permission data (“block list at least v31”) and stores it with the comment. When the page is built, the blocks are asked with this condition; a copy with less than v31 must not answer.<br><b>Cost:</b> 50 comments by up to 50 authors. Do not ask 50 times: ask from the other side. “Who has blocked Oskar?” is <b>one</b> list on Oskar’s shard, but it is the copy, and so it can be late. So: load this one list (quick, right in nearly all cases), and in addition check directly for those comments that are younger than the greatest lag, perhaps the one or two newest. That is 1 read plus on average less than 1 more.<br>A strong answer states the assumption: the lag is bounded and measured. If the copy is minutes behind, the page must switch to direct checks for all, or show the comments later. A weak answer reads everything from the original, always, and doubles the load for one rare case.`]
]});
}
