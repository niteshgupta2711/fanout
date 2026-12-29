{
COURSE.push({ id: 'c7', num: '7', title: 'The feed', blurb: 'One page, made for one person, from the posts of two hundred others: fresh, quick, in a good order, without doubles, and without anything that this person may not see. The largest unit of this workbook builds it step by step.', lessons: [

{ id: 'l1', lv: 1, title: 'The page that asks 200 people', goal: 'Compare collecting when reading with preparing when writing.', b: [
 ['p', R`Ida opens Trailmates. She follows 200 people and wants to see their newest photos. The simplest program does exactly what the sentence says: look up whom she follows, ask each of them for the newest posts, put everything in order, show the first 20.`],
 ['p', R`For a small network this is the right program. In the evening, however, Trailmates serves 6,000 pages per second. Each asks for 200 lists. That is $6{,}000 \times 200 = 1.2$ million small reads per second, spread over all shards. And each page must wait for the slowest of them.`],
 ['viz', 's11_ways', 'For each way, count what happens when Tom posts and what happens when Ida opens the app.'],
 ['rule', 'Two moments for the work', R`<b>Collect when reading</b> (pull): writing costs 1, reading costs as much as Ida follows.<br>
<b>Prepare when writing</b> (push): each new post is written into the list of every follower. Reading costs 1, writing costs as much as Tom has followers.<br>
<b>Both</b> (hybrid): prepare for most, collect the few very popular ones.`],
 ['an', R`A newspaper in the morning. Either you walk to 200 kiosks and buy one page at each. Or each author sends a copy to your letter box. The letter box is quick for you. It is a lot of work for an author with eight million readers.`],
 ['ex', 'First comparison', R`Per day: 4 million posts, 200 followers on average. 4 million people open the app 10 times and look at 3 pages each time.`, [
   R`Prepare: $4\,\text{million} \times 200 = 800$ million writes into lists.`,
   R`Collect: $4\,\text{million} \times 10 = 40$ million openings, each with 200 reads: 8,000 million reads. (Pages 2 and 3 come from the result of the first.)`,
   R`So preparing is ten times less work, and the page is quicker, because the work was done before.`,
   R`Workbook 08 did this calculation for a radio station. The next lessons show what is behind the average, and there the answer changes ✓`]],
 ['trap', R`Beginning with the most complex solution because Twitter has it. With 50,000 users, one query with two indexes answers in 10 ms. You save the lists, the delivery, the repair, and everything in lessons 5, 6 and 12.`],
 ['ck', { k: 'num', q: R`A network has 100,000 posts per day and 150 followers per person on average. How many <b>million</b> list entries per day are written if everything is prepared?`, a: 15, l: 'million', hint: R`Posts × followers.`, sol: R`$100{,}000 \times 150 = 15$ million.` }],
 ['ck', { k: 'choice', q: R`Which sentence about “prepare when writing” is right?`, o: [
   [R`The post appears in the followers’ lists in the same moment in which it is saved`, false, R`The delivery needs time, and it is a separate step that can be late.`],
   [R`The work grows with the number of followers, and it is done even for followers who never look`, true, R`The second half is easily forgotten: most people do not open the app today.`],
   [R`It is always the cheaper way`, false, R`Only if people read more often than others write.`]],
   hint: R`For whom is the work done?`, sol: R`Preparing is a bet that somebody will look.` }]
]},

{ id: 'l2', lv: 2, title: 'A list of numbers, not of posts', goal: 'Design the prepared list: content, length, memory, and what to do when it is lost.', b: [
 ['p', R`When Tom posts, something is written into Ida’s list. What exactly? If you copy the whole post, the page is ready to show. But Tom corrects a typing mistake, and the old text lies in 98 lists. He deletes the photo, and it lies in 98 lists.`],
 ['viz', 's11_entry', 'Compare the number of memory servers for both kinds of entries. Then look at the line about the typing mistake.'],
 ['rule', 'The list is a picture', R`An entry holds only the <b>number of the post</b>, its author, and perhaps the time and a few signs. About 16 bytes.<br>
Each list is cut off after some <b>hundred</b> entries.<br>
The content is loaded when the page is built: 20 posts by number, from a cache.<br>
If a list is lost, it is built again by collecting. The list is never the truth.`],
 ['p', R`<b>Why cut it off?</b> Nearly nobody scrolls through 800 posts. Who does is served by collecting older ones, slowly. Twitter described this in 2013: at most 800 entries per list, in memory, three copies.`],
 ['p', R`<b>Why the author’s number?</b> So that posts can be dropped without loading them first: “Ida no longer follows him”, “he is blocked”. And for rules such as “not three of the same person in a row” (lesson 10).`],
 ['ex', 'The memory for everybody', R`8 million people have been here in the last 30 days. 800 entries of 16 bytes, two copies.`, [
   R`One list: $800 \times 16 = 12.8$ KB.`,
   R`All: $8\,\text{million} \times 12.8\,\text{KB} = 102$ GB, with the copy 205 GB. Four servers with 64 GB for data.`,
   R`With all 20 million registered people it would be 512 GB, for people who do not come.`,
   R`With complete posts of 2 KB: 25.6 TB. 125 times more ✓`]],
 ['p', R`<b>Building the page:</b> read the list (1 question), load 40 posts and their authors by number (2 questions with many keys), check what may be shown (lesson 6), add numbers and “did I react?” (Unit 5), and send 20. In total about five rounds of questions of 1 to 2 ms. That is a page in 10 ms, without the ranking.`],
 ['trap', R`Writing into the list of a person who does not have one. After 40 days Ida’s list was deleted to save memory. Now a post comes, the program creates a new list with <b>one</b> entry, and the next reader believes that it is complete. “No list” and “empty list” are different things. Only the building program may create a list. The delivery only adds to existing ones.`],
 ['ck', { k: 'num', q: R`6 million lists, 500 entries each, 20 bytes per entry. How many GB is this for one copy?`, a: 60, l: 'GB', hint: R`One list first.`, sol: R`One list: 10 KB. $6{,}000{,}000 \times 10\,\text{KB} = 60$ GB.` }],
 ['ck', { k: 'choice', q: R`The memory server with Ida’s list crashes, and there is no second copy. What has been lost?`, o: [
   [R`The posts of the last days`, false, R`They lie in the table of the posts.`],
   [R`Nothing but time: the list can be collected again from the follows and the posts`, true, R`It is a picture. But count how many lists must be built at the same moment (lesson 12).`],
   [R`The information whom Ida follows`, false, R`That is a fact, and it lies in the database.`]],
   hint: R`Fact or picture?`, sol: R`This is why the list may live in memory only.` }]
]},

{ id: 'l3', lv: 3, title: 'Where the break-even really lies', goal: 'Derive for one pair of author and reader whether to prepare or to collect.', b: [
 ['p', R`“Authors with many followers are expensive, so do not prepare them.” You hear this everywhere. Let us compute it, and be surprised. Take <b>one</b> line: Ida follows Tom. How much work does this one line cause per day?`],
 ['p', R`If you prepare: each post of Tom causes one write into Ida’s list. With $p$ posts per day and a cost $w$ per write: $p \cdot w$.<br>
If you collect: each opening by Ida causes one look into Tom’s list. With $r$ openings per day and a cost $q$ per look: $r \cdot q$.`],
 ['rule', 'The rule for one line', R`$$\text{prepare if} \quad p \cdot w \lt r \cdot q \quad \Longleftrightarrow \quad \frac{r}{p} \gt \frac{w}{q}$$
In words: prepare if the reader opens (clearly) more often than the author writes.<br><br>
The number of <b>followers</b> does not appear.`],
 ['viz', 's11_even', 'Move the followers from 10 to 10 million. What changes, and what does not? Then find a pair for which collecting is better.'],
 ['p', R`<b>Why do the followers cancel out?</b> An author with 1,000 times more followers causes 1,000 times more writes. But she also has 1,000 times more readers who would otherwise have to look into her list. Both sides grow alike. The decision is the same for each single line, and the whole is the sum of its lines.`],
 ['ex', 'Three lines', R`Let writing and looking cost the same: $w = q$.`, [
   R`Tom (0.2 posts per day) → Ida (10 openings): $0.2$ against $10$. Prepare: 50 times less.`,
   R`A weather channel (96 posts per day) → Ida (10 openings): $96$ against $10$. Collect: 9.6 times less.`,
   R`Tom (0.2) → Oskar, who opens once a week ($1/7 = 0.14$): $0.2$ against $0.14$. Collect, narrowly.`,
   R`So the same author is prepared for one reader and collected for another. Check: only $r/p$ counts: 50, 0.10, 0.71 ✓`]],
 ['p', R`This is a known result. In 2010, researchers at Yahoo! examined exactly this question and showed: if you decide for <b>each pair</b> by this comparison, the total work is the smallest possible. The usual coarse rules (“all prepared”, “all collected”) are far from it when rates differ strongly.`],
 ['p', R`<b>In practice,</b> $w$ and $q$ are not equal. A write into a list in memory is small, but it is one write per follower on many machines. A look into the author’s list needs a sorted read. And looks can be bundled: 200 looks on 50 shards are 50 questions, not 200. Measure both. They move the border, but not the shape.`],
 ['trap', R`Taking the average of the network for the decision. “People open 10 times per day, authors post 0.2 times per day, so prepare.” True for the sum, and wrong for the weather channel, and wrong for the 16 million people who did not open the app today.`],
 ['ck', { k: 'num', q: R`Writing into a list costs 1 unit, looking into an author’s list costs 4 units. A reader opens the feed 3 times per day. At how many posts per day do both ways cost the same for this pair?`, a: 12, l: 'posts/day', hint: R`$p \cdot 1 = 3 \cdot 4$`, sol: R`At $p = 12$ both cost 12 units. With more posts, collecting is cheaper. With fewer, preparing is.` }],
 ['ck', { k: 'choice', q: R`Two authors both write once per day. One has 100 followers, the other 1 million. All readers open the feed 5 times per day. Writing and looking cost the same. Which is right for the total work?`, o: [
   [R`Prepare the first and collect the second`, false, R`Compute the second: 1 million writes against 5 million looks.`],
   [R`Prepare both`, true, R`5 openings against 1 post, for each single line. (The next lesson brings other reasons against the second.)`],
   [R`Collect both, because of the second author`, false, R`Then the work is five times larger for both.`]],
   hint: R`Compute r/p for each line.`, sol: R`The number of followers multiplies both sides.` }]
]},

{ id: 'l4', lv: 4, title: 'Then why are stars special?', goal: 'Find the true reasons for collecting popular authors, and choose the limit from them.', b: [
 ['p', R`If the number of followers cancels out, why does every large network treat its stars differently? The formula is right. But it contains three silent assumptions, and stars break all three.`],
 ['p', R`<b>1. “All looks cost the same.”</b> Tom’s list is read by 98 people. The list of a star is read by millions, and it is <b>the same list</b>. So it lies in the memory of every feed server, and a look costs almost nothing: $q$ falls from 1 to perhaps 0.01. Being popular makes collecting cheap.<br>
<b>2. “Only the sum counts.”</b> The writes for a star come in <b>one instant</b>. 7.8 million writes at 100,000 per second take 78 seconds. During this time the queue is full, and the posts of normal people wait behind it.<br>
<b>3. “All followers open the app.”</b> Of 7.8 million followers, perhaps 1.5 million come today. For the others you write into lists that nobody reads. For Tom’s 98 followers this is true as well, but there it is 78 wasted writes, not 6 million.`],
 ['viz', 's11_limit', 'Move the limit from 10 million to the left. Where is the knee of the curve? What do you pay for going on?'],
 ['rule', 'How to choose the limit', R`Choose it from the <b>longest delivery</b> that you accept:
$$\text{limit} = \text{accepted delay} \times \text{writes per second}$$
Then check two things: how many additional lists a page must read, and whether all these lists fit into the memory of each feed server.`],
 ['ex', 'Trailmates in numbers', R`Our model: 4 billion follows; 503 people have more than 100,000 followers and post 3 times per day; the others post 0.2 times per day.`, [
   R`Everybody prepared: 1,209 million writes per day, about 14,000 per second on average.`,
   R`The 503 collected: 771 million, about 8,900 per second. So 0.0025% of the people cause 36% of the writes.`,
   R`Limit 10,000 (about 13,500 people): 714 million. Only 7% less than before. But a page now reads 21 additional lists in place of 7.`,
   R`Longest delivery with the limit 100,000: $100{,}000 / 100{,}000 = 1$ s ✓ The 503 lists with 100 entries of 16 bytes: 0.8 MB. They fit into every feed server.`]],
 ['p', R`<b>The limit is a setting for operation, not a law.</b> Do not write “100,000” into the program. Give each author a mark “prepared” or “collected”, which a job sets. Use two limits, for example up at 120,000 and down at 80,000, so that nobody jumps back and forth. Lesson 12 shows how to change somebody without a gap.`],
 ['p', R`<b>And for the inactive:</b> prepare only for people who were here in the last 30 days. If 8 of 20 million were, 60% of the writes disappear. It is the simplest and largest saving of all, and it concerns the <b>reader</b>, not the author.`],
 ['trap', R`The hot key on the other side. If the star is collected, millions read <b>one</b> list. Without copies in the feed servers, this list on one cache server gets 6,000 questions per second and more, and at the moment of a new post all copies expire together (Workbook 05). Let the copies live for a few seconds, with random differences.`],
 ['ck', { k: 'num', q: R`Your delivery writes 250,000 entries per second. A post should reach the last prepared follower within 2 seconds. Up to how many followers may an author have to be prepared?`, a: 500000, l: 'followers', hint: R`Delay × speed.`, sol: R`$2 \times 250{,}000 = 500{,}000$, if nothing else is in the queue. So choose less.` }],
 ['ck', { k: 'choice', q: R`Which argument for “collect the stars” is <b>wrong</b>?`, o: [
   [R`One post of a star fills the queue, and others wait behind it`, false, R`This is a right argument: the burst.`],
   [R`The total number of writes per follower is higher for a star`, true, R`Per follower and post it is exactly one write, as for everybody.`],
   [R`The list of a star can be kept in the memory of each feed server`, false, R`Right: that makes collecting nearly free.`]],
   hint: R`Which one contradicts the last lesson?`, sol: R`The cost per line does not depend on how many other lines there are.` }]
]},

{ id: 'l5', lv: 3, title: 'When the answer arrives before the post', goal: 'Build a feed that is right although deliveries overtake each other.', b: [
 ['p', R`A star asks: “Which hut is this?” The delivery to millions of lists takes a minute. Noor is among the first to see it, and answers. Her answer goes to 98 people and arrives at once. Ida opens the app and reads “The Monte Rosa hut!”, without any question.`],
 ['viz', 's11_early', 'Second tab: which of the three repairs works even if the question never arrives in Ida’s list?'],
 ['rule', 'Do not count on the order of delivery', R`<b>Sort by the number of the post</b> (which grows with the time of writing), never by the arrival in the list.<br>
<b>An answer brings its question along.</b> It carries the number of the post that it answers, and the page loads both.<br>
<b>Your own posts do not wait.</b> The page adds your own newest posts itself, straight from your own table.`],
 ['p', R`The third point is the most frequent complaint. Mia posts a photo, goes to her feed, and it is not there. The delivery is 5 seconds behind. She posts it again. For others, 5 seconds do not matter. For the author, her own post must be there at once (reading your own writes, Workbook 06). It costs one additional small read.`],
 ['p', R`<b>Late posts and the reader’s place.</b> A post of 20:00:00 that arrives at 20:01:10 is sorted <b>below</b> what Ida has already seen. If she never scrolls back, she never sees it. For a feed by points this does not matter: it is a candidate for the next page. For a feed by time, the sign “3 new posts” should also count late ones.`],
 ['ex', 'How often does it happen?', R`The delivery of a large post takes 78 s. Followers look at any moment. An answer is written after 20 s.`, [
   R`At 20 s, $20/78 = 26\%$ of the lists already have the question, 74% do not.`,
   R`A follower of both Noor and the star gets the answer after about 21 s, and the question at a random moment between 0 and 78 s.`,
   R`So for about 73% of these people the answer is first, for up to 57 s.`,
   R`With a limit of 100,000 followers for preparing, the longest delivery takes 1 s, and stars are collected: the problem nearly disappears by itself. But only nearly, so keep the rule ✓`]],
 ['p', R`<b>Who gets it first?</b> The delivery does not have to go through the followers by number. First those with an open line (Unit 2 knows them), then those who were here today, then the rest. For a list of 100,000, the first group is perhaps 2,000 people, and they are served in 20 ms. The rest may take minutes, and nobody notices.`],
 ['trap', R`Repairing the order by waiting: “deliver answers 60 seconds later”. Then every conversation becomes slow, and a delivery that takes 61 seconds is wrong again. Do not repair time with time. Give the answer the information that it needs.`],
 ['ck', { k: 'choice', q: R`Mia posts and opens her own feed a second later. Her photo is missing, although it was saved. What is the best repair?`, o: [
   [R`Make the delivery faster until it needs less than a second`, false, R`On a bad day it needs a minute again.`],
   [R`When building the page, add the reader’s own newest posts straight from her own list of posts`, true, R`One small read, always right, independent of the delivery.`],
   [R`Show a message “your post will appear soon”`, false, R`Honest, but the information is already there.`]],
   hint: R`Where does her post lie for certain?`, sol: R`In the table where it was just saved. For one person this read is cheap.` }],
 ['ck', { k: 'num', q: R`A delivery writes 50,000 entries per second. A post goes to 400,000 followers in random order. After 3 seconds, what percentage of them have it?`, a: 37.5, l: '%', hint: R`How many were written in 3 s?`, sol: R`$150{,}000 / 400{,}000 = 37.5\%$.` }]
]},

{ id: 'l6', lv: 3, title: 'Deleted, blocked, private', goal: 'Keep forbidden posts off the page although their numbers lie in millions of lists.', b: [
 ['p', R`Tom deletes a photo. Its number lies in 98 lists, perhaps in 98,000. Noor blocks Oskar. Mia makes her account private. Ida stops following Tom. In each case numbers now lie in lists where they should not be. Do you have to go through all the lists?`],
 ['rule', 'The list proposes, the check decides', R`Before a post is shown, the page asks, <b>every time</b>:<br>
1. Does it still exist?<br>
2. May this reader see it now (block, private, close friends: the one function of Unit 4)?<br>
3. Does she still follow the author, and is he not muted?<br><br>
What does not pass is left out. Cleaning the lists is tidiness and may happen later or never: old entries fall out at the end anyway.`],
 ['p', R`The check is cheap, because it is made for a whole page: 40 posts, at most 40 authors, two questions with many keys. And it is made on the server. Never send forbidden posts to the phone with a note “do not show”.`],
 ['viz', 's11_gone', 'Sort the eight events. For the second box, ask yourself: could any check find these posts?'],
 ['p', R`<b>The other direction is different.</b> A check can only take away. If Ida begins to follow Oskar, his older posts are in no list of hers. Somebody must <b>add</b> them: copy the newest 20 from his list, in the background, sorted into the right places. Or the product decides: “from now on”. Both are fine, but it must be a decision. An empty profile after “follow” looks like a mistake.`],
 ['ex', 'How strict must each check be?', R`Three facts are read from copies that may be behind.`, [
   R`Post deleted: 5 s late is acceptable for a normal deletion. For a legal order: also remove it from all caches actively, and prove it.`,
   R`No longer following: 5 s late is harmless.`,
   R`Block or removed from close friends: here a <b>newer</b> photo must not meet an <b>older</b> permission. The token of Unit 4, lesson 10.`,
   R`So the page uses the quick copy for all, and the strict way only for posts younger than the lag: perhaps 1 of 40 ✓`]],
 ['p', R`<b>What has already been shown?</b> The photo is on Oskar’s screen, in the memory of the app, in a push message. You can send “post 88 is gone” over the open line, and the app removes it. If the app is closed, it must ask at the next start before it shows its stored page. What was seen cannot be unseen, and a screenshot cannot be called back. Say so honestly.`],
 ['trap', R`The number under the feed: “12 new posts”. It was computed before the check, and then 10 are shown. Worse: “Noor has posted something new” to somebody whom Noor has just blocked. Numbers and hints are content, too. They need the same check.`],
 ['ck', { k: 'choice', q: R`Ida follows a new person whose account has existed for years. Her feed is checked thoroughly each time it is read. Why do the older posts of this person not appear?`, o: [
   [R`The check removes them, because they are older than the follow`, false, R`Only if somebody has written such a rule.`],
   [R`They were never put into her list, and a check can only remove`, true, R`They must be added once (backfill), or collected.`],
   [R`The author must post again first`, false, R`Then the new post appears, but not the old ones.`]],
   hint: R`Is something there that should not be, or is something missing?`, sol: R`Two different jobs: filter and fill.` }],
 ['ck', { k: 'choice', q: R`A team removes deleted posts from all lists with a job and leaves out the check when reading, “because the lists are clean”. What is the weak point?`, o: [
   [R`The job is too expensive`, false, R`Perhaps, but that is not the main point.`],
   [R`Between deletion and cleaning the post is visible, and if the job fails for one list, it stays visible there for ever`, true, R`Visibility must not depend on 98,000 successful writes.`],
   [R`Deleted posts can no longer be restored`, false, R`That is a different question.`]],
   hint: R`What happens in the first minute, and in case of an error?`, sol: R`One check at one place, against 98,000 changes. The check is right at once.` }]
]},

{ id: 'l7', lv: 3, title: 'Twenty posts, please', goal: 'Compute how many candidates you must fetch so that the page is full after the check.', b: [
 ['p', R`The page fetches 20 numbers, checks them, and 16 are left. On the screen there are 16. On another day 3. The app thinks: “fewer than 20, so this is the end”, and stops loading. Ida sees three posts and a white screen.`],
 ['p', R`So fetch more than you need. If 80% of the candidates may be shown, then $20 / 0.8 = 25$ is enough, isn’t it?`],
 ['viz', 's11_fill', 'Read the share of full pages at 25 candidates. Then find the number for 99%.'],
 ['rule', 'The average is not enough', R`With $n$ candidates, each visible with the probability $p$, on average $n \cdot p$ survive. If you choose $n = 20/p$, the page is full in only about <b>60%</b> of the cases, since chance goes up as often as down.<br><br>
For 99% you need more: at $p = 0.8$ it is 32, at $p = 0.5$ it is 57.`],
 ['p', R`The calculation assumes that the posts are independent. In reality they are not: if Ida has just stopped following Tom, <b>all</b> of his posts drop out together. So never trust the number alone. Build a loop.`],
 ['ex', 'A loop with a limit', R`Fetch in portions until the page is full, but not for ever.`, [
   R`First portion: 40. In normal cases this is enough in more than 99.9% (at 80% visible).`,
   R`If it is too few: the next 40, starting after the last <b>examined</b> one. At most 5 rounds.`,
   R`Cursor for the next page = the last <b>examined</b> number, not the last shown one. Otherwise the same dropped posts are examined again and again.`,
   R`After 5 rounds with 11 posts: send 11 and “there is more”. Only the server knows whether the list has ended, so it says so in its answer: <code>more: true</code> ✓`]],
 ['p', R`<b>Watch the share.</b> Normally 95% pass. If it falls to 60%, something is wrong: a job that does not clean, a person who has left 100 others, a wave of deleted spam. The share is an early sign and costs one counter.`],
 ['trap', R`Telling the phone: “20 were asked, 16 may be shown”. This reveals that something exists which this person may not see. In a small group, everybody can guess what. Send posts, and “more” or “no more”. Nothing else.`],
 ['ck', { k: 'num', q: R`On average 70% of the candidates may be shown. You fetch 40. How many posts are left on average?`, a: 28, l: 'posts', hint: R`Multiply.`, sol: R`$40 \times 0.7 = 28$, comfortably more than 20.` }],
 ['ck', { k: 'choice', q: R`The app gets a page with 14 posts in place of 20. How should it find out whether there is more?`, o: [
   [R`Fewer than 20 means that this is the end`, false, R`Perhaps 6 were dropped by the check.`],
   [R`The server says it in the answer, together with the cursor`, true, R`Only the server has seen the list.`],
   [R`It asks for page 2 until an empty page comes`, false, R`Even an empty page can come in the middle, if all candidates of a round were dropped.`]],
   hint: R`Who knows where the list ends?`, sol: R`“More: yes, continue after 4711.” Then the length of the page has no meaning at all.` }]
]},

{ id: 'l8', lv: 2, title: 'Page two, while new posts arrive', goal: 'Page through a list that grows at the top.', b: [
 ['p', R`Ida has read page one and scrolls on. In the meantime, two new posts have come. The app asks for “page 2”, that is “skip 20, give me 20”. The first two posts of page 2 are the last two of page 1. She sees them twice, and thinks that the app is broken.`],
 ['viz', 's11_page', 'Run “skip 5” with two new posts per page. Then the other setting. Which number stays fixed in the list?'],
 ['rule', 'Not “how many”, but “after which one”', R`<b>Skip</b> counts from the top. The top moves.<br>
A <b>cursor</b> names a place: “older than post 4711”. This place does not move, whatever is added above.<br><br>
For the phone, the cursor is an opaque text. It sends back what it got, without understanding it. So the server can change its content later.`],
 ['p', R`You know the cursor from long lists of followers (Unit 4). There the reason was speed: “skip two million” walks over two million entries. Here the reason is the <b>right result</b>. One tool, two profits.`],
 ['p', R`<b>And what about the new ones?</b> Never insert them at the top while somebody is reading: the text jumps away under the thumb. Show a small sign “2 new posts”. A tap loads the first page anew. The phone then has a hole between the new page and the old ones, if more than 20 are new. It must remember this hole and offer “load more here”, just like the chat after the tunnel (Unit 3).`],
 ['ex', 'What should the cursor contain?', R`Posts sorted by (time, number).`, [
   R`Only the time: two posts of the same millisecond, and one is lost at the border of the page. So time <b>and</b> number.`,
   R`If the numbers grow with time (as with the IDs of Workbook 04), the number alone is enough.`,
   R`Also: for whom and for which list it is valid. Otherwise somebody uses the cursor of another list, and the results are nonsense.`,
   R`Test: the post with the cursor’s number is deleted in the meantime. “Older than 4711” still works, because nobody looks for 4711 itself ✓`]],
 ['trap', R`Loading page two from another copy of the list than page one. The first server had post 4710, the second one is a second behind and does not have it yet. With a cursor, 4710 is simply missing for this reader. It is rare and mostly harmless. Know that it exists.`],
 ['ck', { k: 'num', q: R`Page 1 shows posts 100 to 81 (20 posts). Then 5 new posts arrive. The app asks “skip 20, give 20”. How many of the posts on page 2 has the reader already seen?`, a: 5, l: 'posts', hint: R`What stands in places 21 to 40 now?`, sol: R`Places 1 to 5 are new, so the old ones moved by 5. Places 21 to 25 are the posts 85 to 81.` }],
 ['ck', { k: 'choice', q: R`Between two pages, 3 posts of page 1 are deleted, and none is added. What happens with “skip 20”?`, o: [
   [R`Three posts are shown twice`, false, R`That happens when posts are <b>added</b> above.`],
   [R`Three posts are never shown`, true, R`Everything moves up by three. What stood in places 21 to 23 now stands in 18 to 20 and is skipped.`],
   [R`Nothing, since deleted posts do not count`, false, R`They have changed all the places behind them.`]],
   hint: R`In which direction does the list move?`, sol: R`Doubles are ugly, but holes are worse, because nobody sees them.` }]
]},

{ id: 'l9', lv: 3, title: 'From 1,500 candidates to 20', goal: 'Build the ranking as a funnel and compute its costs.', b: [
 ['p', R`Until now the newest came first. But Ida follows 200 people, of whom three post twenty times a day. She misses the one photo of her sister. So most networks sort by <b>expected value for this reader</b>. How a model computes this value is the subject of Workbook 12. Here you see the machine around it.`],
 ['p', R`The problem is the price. A good model looks at hundreds of signals and takes perhaps 200 µs per post. For 1,500 candidates that is 300 ms, on every page.`],
 ['viz', 's11_funnel', 'Set the quick score to 0 µs and “to the exact score” to 1,500. Then go back. What does the funnel save?'],
 ['rule', 'Four stages', R`<b>1. Collect candidates:</b> the prepared list, the stars, perhaps suggestions. Each source gives numbers of posts. Remove doubles <b>first</b>.<br>
<b>2. Quick score:</b> a very simple formula for all. Keep the best tenth.<br>
<b>3. Exact score:</b> the expensive model for the few.<br>
<b>4. Rules:</b> variety, limits, what must not appear (next lesson).<br><br>
Forbidden posts are removed before stage 3, so that no work is wasted, and checked again at the end.`],
 ['ex', 'The budget of one page', R`1,500 candidates, 5 µs each for the quick score, 150 go on, 200 µs each for the exact one. 6,000 pages per second.`, [
   R`Quick: $1{,}500 \times 5\,\mu\text{s} = 7.5$ ms. Exact: $150 \times 200\,\mu\text{s} = 30$ ms. Together 37.5 ms in place of 300 ms.`,
   R`Busy cores: $6{,}000 \times 0.0375 = 225$ in place of 1,800.`,
   R`Side by side on 4 cores per page, the exact part takes 7.5 ms. The number of cores in total stays the same.`,
   R`Do not forget the signals: for each candidate, some dozens of numbers must be loaded (hearts so far, how often Ida reacted to this author). In many systems <b>loading</b> takes longer than computing ✓`]],
 ['p', R`<b>What does the funnel lose?</b> A post that the quick score puts at place 151 is never seen by the exact one. Measure it: for 1 of 1,000 pages, compute the exact score for all 1,500, and count how many of the true best 20 were thrown away. If it is one of twenty, fine. If it is eight, the quick score is bad.`],
 ['p', R`<b>If the ranking is too slow or broken:</b> after 60 ms, take the order of the quick score. If that is missing too, take the newest first. A feed in a simple order is a feed. An error message is not. Test this way regularly, since it is needed only on bad days.`],
 ['p', R`In 2023 the company X published parts of its system, and the description has the same stages: collect from several sources, score with a neural network (they named about 48 million parameters), then filters and rules. They spoke of about 5 billion runs per day. The shape is common; the numbers are theirs.`],
 ['trap', R`Storing the points in the prepared list when the post is delivered. The points of a photo change with every heart, and with the age. After an hour the order is a lie. Store candidates, and compute points when reading. This is also why networks with strong ranking lean towards collecting.`],
 ['ck', { k: 'num', q: R`800 candidates, quick score 10 µs each. The best 100 go to the exact score with 300 µs each. How many ms of computing per page?`, a: 38, l: 'ms', hint: R`Two products, then the sum.`, sol: R`$800 \times 10\,\mu\text{s} = 8$ ms and $100 \times 300\,\mu\text{s} = 30$ ms.` }],
 ['ck', { k: 'choice', q: R`Users complain that good posts never appear. The exact model rates these posts very highly when you test it by hand. Where do you look first?`, o: [
   [R`In the exact model: it needs more parameters`, false, R`It rates them well. It never gets to see them.`],
   [R`Earlier in the funnel: were they collected as candidates, and did the quick score let them through?`, true, R`For one such post, write down at which stage it was dropped, and why.`],
   [R`In the rules at the end`, false, R`Possible, and worth a look. But a rule affects few, and the first two stages throw away 90%.`]],
   hint: R`What can a stage do about posts that it never receives?`, sol: R`Each stage can only choose among what the one before has left. So keep a record for some pages: post, stage, reason.` }]
]},

{ id: 'l10', lv: 3, title: 'Rules after the points', goal: 'Bring variety into a sorted page, and say what it costs.', b: [
 ['p', R`The model has done its work, and the first five posts are: Tom, Tom, Tom, Noor, Tom. Tom is on a tour and posts beautiful photos. Each of them deserves its points. But the page is boring. The model scored each post <b>alone</b>. Nobody asked how they look <b>together</b>.`],
 ['viz', 's11_rules', 'Find a setting with four different people in the first five places. How much does the sum of the points fall?'],
 ['rule', 'Choose one after the other', R`Take the best post. Before choosing the next one, change the points: every further post of an author who is already on the page counts less (× 0.7), or may not follow directly. Then take the best again.<br><br>
So the choice of place 2 depends on place 1. Sorting once is not enough.`],
 ['ex', 'By hand, with the factor 0.7', R`Tom 98, Tom 95, Tom 93, Noor 90, Tom 88, Mia 80.`, [
   R`Place 1: Tom 98. Now Tom’s others count × 0.7: 66.5, 65.1, 61.6.`,
   R`Place 2: Noor 90. Place 3: Mia 80.`,
   R`Place 4: Tom with 66.5 (originally 95). After it Tom’s rest counts × 0.49.`,
   R`Four places: three people in place of two. Sum of the original points: $98 + 90 + 80 + 95 = 363$ in place of $376$. The price of variety: 3.5% ✓`]],
 ['p', R`<b>Other rules of this kind:</b> not twice the same photo that two people have shared (join them: “Tom and Noor have shared this”). Nothing that Ida has already seen. At most one suggestion among five posts of friends. The answer directly under its question. Advertising only at certain places. Something that is a warning (avalanche danger!) always first.`],
 ['p', R`<b>Where do the rules live?</b> As a list, in a fixed order, each with a name, a switch, and a counter “changed 3.1% of the pages”. After two years there are forty of them, and nobody knows why. A rule that changes nothing is removed. And every page can say why a post stands where it stands: points, then rule 7, then rule 12. Without this record, the question “why do I see this?” cannot be answered, not even by you.`],
 ['trap', R`Rules that leave nothing over. “Never two of the same author in a row”, and Ida follows only one person. A strict program shows one post and stops. Rules must be able to give way: if no candidate fits, take the best that is there.`],
 ['ck', { k: 'choice', q: R`Points: Tom 90, Tom 85, Noor 70, Mia 60. Every further post of the same author counts × 0.8. What is the order of the first three?`, o: [
   [R`Tom 90, Tom 85, Noor 70`, false, R`After Tom 90, the second one counts $85 \times 0.8 = 68$.`],
   [R`Tom 90, Noor 70, Tom 85`, true, R`68 is less than 70, but more than 60.`],
   [R`Tom 90, Noor 70, Mia 60`, false, R`The second of Tom still counts 68, more than Mia.`]],
   hint: R`Compute the points anew after each choice.`, sol: R`90, then max(68, 70, 60) = 70, then max(68, 60) = 68.` }],
 ['ck', { k: 'choice', q: R`Why can you not give the variety to the model that scores the posts?`, o: [
   [R`Models are too slow for it`, false, R`Speed is not the point.`],
   [R`It scores each post by itself and does not know what else will be on the page`, true, R`There are models for whole pages, but they must look at combinations, and these are many.`],
   [R`Variety cannot be measured`, false, R`It can: number of different authors in the first ten, for example.`]],
   hint: R`What does the model see when it scores Tom’s third photo?`, sol: R`Only this photo. The other two are unknown to it.` }]
]},

{ id: 'l11', lv: 4, title: 'Paging through a list that is sorted anew', goal: 'Compare three ways to page a ranked feed, and choose by their errors.', b: [
 ['p', R`With “newest first”, the cursor was a fixed place. Now the order comes from points, and the points change: a photo gets hearts, another one becomes older. When Ida asks for page 2, the list is sorted differently from before. “After post 4711” is no place any more, because 4711 has moved from 20th to 35th place.`],
 ['p', R`We simulated it: 400 posts, points with a spread of 1. Between two pages, the points of each post change a little by chance. Ida looks at five pages of 20.`],
 ['viz', 's11_rerank', 'Set the change to 0.1 and to 0.4. Which way never repeats a post? Which one costs memory?'],
 ['p', R`<table class="t"><thead><tr><th>Change of points</th><th>Skip: shown twice (of 100)</th><th>Skip: missing of the best 50</th></tr></thead><tbody>
<tr><td>0.05</td><td>9</td><td>3</td></tr>
<tr><td>0.1</td><td>16</td><td>7</td></tr>
<tr><td>0.2</td><td>20</td><td>10</td></tr>
<tr><td>0.4</td><td>21</td><td>14</td></tr></tbody></table>`],
 ['rule', 'Three honest ways', R`<b>Freeze:</b> compute the best 500 once, store their numbers under a name, page through this list. No doubles, no holes. Costs memory, and becomes old.<br>
<b>Compute anew, leave out what was seen:</b> always fresh, no doubles. The server must know what was seen.<br>
<b>Freeze in portions:</b> 100 posts are computed and frozen; when they are used up, the next 100, without the seen ones. Most use this.`],
 ['p', R`<b>Why “seen” and not “skipped” keeps the promise.</b> Let $S$ be the set of all posts sent so far. Each new page takes the best of (candidates without $S$), and then $S$ grows by this page. So no post can be sent twice, however the points move. And a post that rises later is not lost: it is still among the candidates without $S$ and can appear on the next page. With “skip 40”, it rises above the line and is never shown. ∎`],
 ['ex', 'What does it cost to remember?', R`4 million people per day, 10 openings, 60 posts seen each time.`, [
   R`Frozen list: 500 numbers × 8 bytes = 4 KB per opening, kept for 30 minutes. In the evening, 2,000 openings per second: $2{,}000 \times 1{,}800\,\text{s} \times 4\,\text{KB} = 14.4$ GB.`,
   R`“Seen” within one session: 60 numbers = 480 bytes. The phone can send them along itself!`,
   R`“Seen” in the last 7 days, to show nothing twice: 4,200 numbers = 34 KB per person. As a filter with 1% false hits (Workbook 10): 5 KB.`,
   R`But a false hit means: a post that she never saw is kept from her. For 1% of the posts of friends, that is acceptable to most. Say it aloud and decide ✓`]],
 ['p', R`<b>Freezing the order is not freezing the permission.</b> Ida opens page 3 after 20 minutes. In the meantime Noor has made her photo private. The number is in the frozen list. So the check of lesson 6 runs for <b>each</b> page, at the moment it is sent. The frozen list is a list of proposals, like the prepared one.`],
 ['p', R`<b>When is the frozen list too old?</b> If Ida puts the phone away and returns after two hours, she expects something new at the top. So the name of the list has an end, for example after 30 minutes without use. If it has expired, the server does not say “error”, but computes a new one, without the seen posts, and the app goes on.`],
 ['trap', R`A cursor that contains the points: “less than 0.8314”. It looks like a cursor by time. But between the pages, a post has risen from 0.80 to 0.85: it is above the line now and is never shown. Another one has fallen from 0.84 to 0.79, and appears twice.`],
 ['ck', { k: 'choice', q: R`Every page is computed anew, and posts that have already been sent are left out. Which mistake can still happen?`, o: [
   [R`A post is shown twice within this session`, false, R`Excluded by the set of the seen ones.`],
   [R`A post that has risen strongly after page 1 appears only on page 3, although it now deserves the first place`, true, R`It is late, but it is not lost. With “skip” it would be lost.`],
   [R`A post that has risen is never shown`, false, R`It is still among the candidates and has many points.`]],
   hint: R`What happens to a post that rises above the line?`, sol: R`Places already shown cannot be changed. Everything not yet shown still has its chance.` }],
 ['ck', { k: 'num', q: R`A frozen list has 300 numbers with 8 bytes. 1,500 lists are created per second, and each is kept for 20 minutes. How many GB of memory? (2 decimals)`, a: 4.32, l: 'GB', hint: R`Number of living lists = rate × duration.`, sol: R`$1{,}500 \times 1{,}200 = 1.8$ million lists × 2.4 KB = 4.32 GB.` }]
]},

{ id: 'l12', lv: 3, title: 'A feed on a bad day', goal: 'Keep the feed alive when the delivery is behind or the lists are lost, and move an author without a gap.', b: [
 ['p', R`Everything in this unit works on a good day. Now three bad ones: the delivery stops for ten minutes; a memory server with a million lists dies; and one of the authors grows over the limit and must change from “prepared” to “collected”, while people are reading.`],
 ['rule', 'Bad day 1: the delivery is behind', R`Measure the <b>age of the oldest waiting post</b>, not the length of the queue.<br>
$$\text{time to catch up} = \frac{\text{backlog}}{\text{speed} - \text{new per second}}$$
While it is behind: the page also collects the newest posts of the 20 authors that Ida likes most. This hides most of the delay.`],
 ['ex', 'Ten minutes of silence', R`14,000 entries per second arrive. The delivery can write 40,000 per second. It stands still for 10 minutes.`, [
   R`Backlog: $14{,}000 \times 600 = 8.4$ million entries.`,
   R`Catching up: $8.4\,\text{million} / (40{,}000 - 14{,}000) = 323$ s, a good 5 minutes.`,
   R`If the delivery could only do 16,000 per second: $8.4\,\text{million} / 2{,}000 = 4{,}200$ s, 70 minutes. The spare speed decides, not the speed.`,
   R`Check: after 323 s, $40{,}000 \times 323 = 12.9$ million written, and $8.4 + 14{,}000 \times 323 / 10^6 = 12.9$ million arrived ✓`]],
 ['p', R`<b>Bad day 2: the lists are gone.</b> A million lists were on the server that died. Each can be collected again: 200 looks. In the evening 100,000 of these people open the app within a minute. That is 20 million looks per minute, 333,000 per second, on a database that normally sees a tenth of it. So the repair of the lists brings down the database, and then all are affected, not only one million.`],
 ['p', R`Four protections, best used together. A <b>second copy</b> of the lists on another machine. A <b>limit</b> on how many lists are built at the same time. A <b>small</b> first list: the newest posts of the 30 closest people, now, and the rest in the background. And an <b>honest</b> simple page for those who come over the limit: “popular in your region”, from a cache.`],
 ['p', R`<b>Bad day 3 is a planned one:</b> an author changes sides.`],
 ['viz', 's11_move', 'Put the six steps in order. The question for each pair: between them, is there a moment in which a post is in neither place?'],
 ['p', R`You have seen this principle before: when moving a line (Unit 2), when joining state and changes (Unit 3). <b>First the overlap, then remove the old way.</b> Doubles are removed by the number of the post. A hole cannot be repaired by anything, because nobody knows about it.`],
 ['p', R`<b>What do you watch?</b> The time from “saved” until “in the list of the last active follower”, for the slowest 1%. The share of candidates that the check drops. Pages with fewer than 10 posts. The share of pages from the simple fallback. And one test account that follows a test author: every minute he posts, and a program looks whether the post arrives. This test finds what all the other numbers miss.`],
 ['trap', R`A delivery that starts from the beginning after a crash. 3 million of 7 million written, crash, begin again, crash again at the same place. Cut the work into portions of some thousand followers, each finished separately (Workbook 08), and let writing be repeatable: the same number in the same list twice is one entry.`],
 ['ck', { k: 'num', q: R`A delivery stands still for 5 minutes. 20,000 entries per second arrive, and it can write 50,000 per second. How many seconds does it need to catch up?`, a: 200, l: 's', hint: R`Backlog ÷ spare speed.`, sol: R`$20{,}000 \times 300 = 6$ million. $6{,}000{,}000 / 30{,}000 = 200$ s.`, miss: [[120, R`New entries keep arriving while it catches up.`]] }],
 ['ck', { k: 'choice', q: R`An author is to change from “prepared” to “collected”. Somebody switches both at 12:00: from then on, no more writing into lists, and readers collect. What can go wrong?`, o: [
   [R`Nothing, if both happen at exactly 12:00`, false, R`On 200 servers nothing happens at exactly the same moment.`],
   [R`A post at 11:59:59 that is still in the delivery may be stopped there, and a reader’s server that switches late does not collect it yet`, true, R`For a while, both ways must be active, and doubles are removed.`],
   [R`All of the author’s old posts disappear`, false, R`The old entries are still in the lists.`]],
   hint: R`Imagine that each server switches at a slightly different time.`, sol: R`Overlap first. A post twice is easy to repair, a missing one is not.` }]
]},

{ id: 'l13', lv: 4, title: 'How the big ones did it', goal: 'Read four real systems with your own calculations, and choose for yours.', b: [
 ['p', R`Four companies have written about their feeds. They chose differently, and each choice follows from its numbers. Read the table and try to say <b>why</b>, before you read on.`],
 ['p', R`<table class="t"><thead><tr><th>System</th><th>Way</th><th>What they reported</th></tr></thead><tbody>
<tr><td>Twitter, about 2013</td><td>prepare; collect the largest</td><td>lists in memory, at most 800 entries, three copies; 300,000 reads of feeds per second against 6,000 new posts; goal: delivered within 5 seconds, not always reached</td></tr>
<tr><td>LinkedIn FollowFeed, 2016</td><td>collect</td><td>the newest activities of each person in an index in memory; the prepared alternative would have needed about 62 times more data; the slowest 1% became five times faster</td></tr>
<tr><td>Facebook Multifeed, 2015</td><td>collect</td><td>“leaf” servers hold recent actions, “aggregators” ask them and rank; separating the two kinds of machines gave about 40% better use of the hardware</td></tr>
<tr><td>X, published 2023</td><td>collect candidates, then rank</td><td>several sources, a neural network with about 48 million parameters, then filters and rules</td></tr></tbody></table>`],
 ['p', R`<b>Twitter 2013.</b> $r/p$ is large: 50 times more reads than posts. The order was “newest first”, so a prepared list stays right. All arguments point to preparing. Only the stars had to be handled separately, because of the minutes of delivery. They also reported the case of lesson 5: answers that arrive before the post.`],
 ['p', R`<b>LinkedIn and Facebook.</b> The order is computed freshly for each opening. Then a prepared <b>order</b> is worthless, and only the prepared collection of candidates remains as an advantage. Against it stands the memory: one entry per <b>follower</b> or per <b>post</b>. With several hundred connections per person, that is the factor 62. If all recent posts of all people fit into the memory of some hundred machines, collecting becomes a question to these machines, and it is always fresh.`],
 ['rule', 'What moves the decision', R`Towards <b>preparing</b>: many openings per post, order by time, few very large authors, the slowest page matters most.<br>
Towards <b>collecting</b>: order computed by a model that changes often, many people who seldom come, a lot of posts per opening, recent data fit into memory.`],
 ['ex', 'The memory, for Trailmates', R`4 million posts per day, kept for 14 days. 100 bytes each with the signals for the ranking.`, [
   R`Collect: 56 million posts × 100 bytes = 5.6 GB. That fits into <b>one</b> machine! Copy it completely to 20 machines, and each can answer a page alone.`,
   R`Prepare: 8 million lists × 12.8 KB = 102 GB, 18 times more, without the signals.`,
   R`One page then costs 200 looks in the memory of one machine, about 1 µs each: 0.2 ms.`,
   R`So for a network of this size with ranking, collecting from memory is simpler <b>and</b> quicker. The famous solution would have been the worse one ✓`]],
 ['viz', 's11_feedway', 'Go through the questions for Trailmates, and then for a product that you know.'],
 ['p', R`Did the calculation surprise you after twelve lessons about prepared lists? That is the point of it. The numbers of this example (4 million posts per day) are small by the standards of today’s memory. With 500 million posts per day it would be 700 GB, split over many machines, each page asks all of them, and the slowest decides again.`],
 ['trap', R`Copying an architecture from a talk. The talk is ten years old, the company has another $r/p$, another order, another price of memory. Copy the <b>calculation</b>, not the drawing.`],
 ['ck', { k: 'num', q: R`Collecting from memory: 10 million posts per day, kept for 7 days, 80 bytes each. How many GB?`, a: 5.6, l: 'GB', hint: R`Posts × days × bytes.`, sol: R`$70{,}000{,}000 \times 80 = 5.6$ GB.` }],
 ['ck', { k: 'choice', q: R`Why does a ranking that is computed anew at each opening weaken the argument for preparing?`, o: [
   [R`Because the ranking needs the complete posts, which are not in the list`, false, R`They can be loaded by number in both ways.`],
   [R`Because the finished order was half of what the preparation gave you, and it must be computed again anyway`, true, R`What remains is only the collection of the candidates.`],
   [R`Because models cannot read lists`, false, R`They read whatever you give them.`]],
   hint: R`What exactly is ready in a prepared list?`, sol: R`Membership and order. If the order is thrown away, compare only the price of collecting candidates.` }]
]}
],
practice: [
 [1, R`A sports club has an app with 3,000 members. Each follows about 40 others, there are 500 posts per day and 9,000 openings of the feed. Which way do you choose? Give the numbers and one sentence for your boss.`, R`Openings per second?`, R`9,000 openings per day are 0.1 per second, in the evening perhaps 1. Collecting: 40 looks each, one query with an index, some milliseconds. Preparing would be 20,000 writes per day, also tiny, but with an additional table, a delivery and its errors.<br>“We ask the database directly. It is busy for less than one percent of the time, and there is nothing that can go wrong at night.”<br>A strong answer names the number for changing: for example when the query takes longer than 50 ms in the evening.`],
 [1, R`Explain why an entry in the prepared list is only a proposal. Give three events after which an entry is still there but may no longer be shown, and one event after which an entry is missing.`, R`Filter and fill.`, R`Still there: the author deletes the post; the reader stops following; the author blocks the reader or makes the post private. In all three, the check at reading drops it.<br>Missing: the reader begins to follow somebody (the older posts were never delivered), or a delivery has failed or is behind. No check finds these. They must be added.<br>Therefore: the check protects against “too much”, and the repair (filling, second copy, comparison) protects against “too little”.`],
 [2, R`Compute for these pairs whether to prepare or to collect, with a write = 1 and a look = 2: (a) author 0.5 posts per day, reader 6 openings; (b) author 30 posts per day, reader 6; (c) author 2 posts per day, reader once a week; (d) the same author as in (b), but her list is in the memory of each server, so that a look costs 0.02.`, R`Compare $p \cdot 1$ with $r \cdot q$.`, R`(a) 0.5 against 12: prepare, factor 24.<br>(b) 30 against 12: collect, factor 2.5.<br>(c) 2 against $0.143 \times 2 = 0.29$: collect, factor 7.<br>(d) 30 against 0.12: collect, factor 250. And even for author (a) with such a list: 0.5 against 0.12, collect! If looks are nearly free, the rule turns around. That is the real reason why “everything in memory” (lesson 13) wins so often.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def feed(user, offset):
    ids = lists.get(user)[offset:offset + 20]
    posts = [db.get(i) for i in ids]
    posts = [p for p in posts if p]
    return {"posts": posts, "next": offset + 20,
            "end": len(posts) &lt; 20}</code></pre> List at least five problems.`, R`Paging, checks, end, number of questions, missing list.`, R`<b>1.</b> Paging with an offset: new posts at the top lead to doubles.<br><b>2.</b> Only “exists” is checked: no block, no private, no “still following”.<br><b>3.</b> <code>end</code> is concluded from the length. One deleted post, and the feed stops.<br><b>4.</b> 20 single questions to the database one after the other: 20 round trips. Ask with one list of keys.<br><b>5.</b> If the list does not exist (person was away for 40 days), <code>get</code> gives nothing, or an error, in place of building it.<br><b>6.</b> The stars that are collected are missing, and the reader’s own posts as well.<br><b>7.</b> No overfetching: pages are short.`],
 [2, R`The feed is sorted by time. A post is written on the phone in the tunnel at 14:00 and uploaded at 17:00. Under which time is it sorted? Discuss both choices from the reader’s and from the author’s point of view, and decide.`, R`What does the cursor of a reader do who has already read down to 15:00?`, R`<b>14:00:</b> it lands below everything that followers have already seen. Most will never see it. The author wonders why nobody reacts. Also: the time comes from the phone, so it can be wrong or cheated.<br><b>17:00</b> (arrival at the server): it appears at the top, everybody sees it. The author sees “just now” under a photo of the morning.<br>Decision: sort by the time of arrival at the server, which also gives the growing number. Show “taken at 14:00” as text. Order and display are two different things, as in the chat of Unit 3.`],
 [3, R`Trailmates grows to 30 million posts per day and 60 million people with a list, 800 entries of 16 bytes. Compute the memory for both ways (posts: 14 days, 100 bytes), the number of machines with 200 GB usable memory (with 2 copies), and the number of machines one page must ask when collecting. What decides now?`, R`Lists: 60 M × 12.8 KB. Posts: 420 M × 100 bytes.`, R`Prepare: $60\,\text{million} \times 12.8\,\text{KB} = 768$ GB, two copies 1.54 TB: 8 machines. A page asks 1 machine.<br>Collect: $30\,\text{million} \times 14 \times 100 = 42$ GB. Still fits into <b>one</b> machine, two copies: 2 machines for the memory. A page asks 1 machine. For the load you take more copies: at 30,000 pages per second × 200 looks × 1 µs = 6 cores.<br>So collecting is still far simpler. What decides: writes. Each of the machines with a complete copy must take in all 30 million posts per day (350 per second), which is nothing.<br>The border comes when the posts no longer fit into one machine: at 200 GB that is 2 billion posts in 14 days, 143 million per day. A weak answer says “at 30 million posts we need fan-out like Twitter”.`],
 [3, R`An author with 90,000 followers is prepared, and the limit is 100,000. She writes 40 posts in an hour during a race. What happens in the queue, how do you notice it, and which rule would you add?`, R`Followers × posts. What does “longest delivery” overlook?`, R`$90{,}000 \times 40 = 3.6$ million writes per hour, on average 1,000 per second: small against 40,000 per second. But if she posts 10 within a minute: 900,000 entries, that is 22 s of the whole delivery’s work, and others wait.<br>You notice it by the age of the oldest waiting post, or by the 99% value of the delivery time.<br>Rules: (a) decide by <b>followers × posts per hour</b>, not by followers alone: this is the $p$ of lesson 3. (b) Give each author her own share of the queue: large deliveries go to a second queue, so that the post to 98 friends is never behind one to 90,000. (c) Join: several posts of one author within a minute become one entry “Mia has posted 10 photos”, which is nicer for the reader, too.`],
 [3, R`You want to test that all three ways (prepare, collect, both) show the same feed. Describe a test that finds mistakes which nobody has thought of. Which events must it contain, and what is “right”?`, R`Random events, and a very slow program that is obviously correct.`, R`Write a fourth program: for each reading, go through <b>all</b> posts and keep those that exist, whose author the reader follows now, and which he may see; sort; take 20. Slow and obviously right.<br>Then create random sequences of events: post, delete, follow, unfollow, block, make private and public, read, author changes from prepared to collected, a delivery is repeated, a delivery is delayed. After each reading, compare all with the slow program. If they differ, print the shortest sequence that shows it (leave out events one after the other as long as the mistake remains).<br>Allow for what is <b>allowed</b> to differ: if a delivery is delayed, the prepared feed may miss this post, but it may never show something forbidden. So there are two conditions: “equal, when all deliveries are done”, and “never too much, at any time”.<br>The lab does this in section <code>feed</code>. A typical find: follow, unfollow, follow again leaves a hole, because the filling only took posts since the last follow.`],
 [4, R`Derive the total work for a network in which each author $a$ has the rate $p_a$ and $F_a$ followers, and each reader $b$ the rate $r_b$. Show that deciding per line is never worse than any rule per author, and construct an example in which it is much better. When would you still take the rule per author?`, R`Write the total as a sum over the lines and minimise each term.`, R`The work is a sum over all lines $(a, b)$: for each line, either $p_a w$ or $r_b q$. The terms do not influence each other, so the sum is smallest if each term is the smaller of its two values: $\sum_{(a,b)} \min(p_a w,\ r_b q)$. A rule per author chooses for all lines of $a$ the same side: $\sum_a \min\left(F_a p_a w,\ q \sum_b r_b\right)$. Since the minimum of sums is at least the sum of the minima, the rule per author is never better. ∎<br><b>Example:</b> an author with 10 posts per day and 1,000 followers: 100 of them open 100 times per day, 900 open once in 10 days. $w = q = 1$. Prepare all: 10,000. Collect all: $100 \times 100 + 900 \times 0.1 = 10{,}090$. Per line: $100 \times 10 + 900 \times 0.1 = 1{,}090$. Nine times less.<br><b>Still per author:</b> the decision per line must be stored for each of 4 billion lines and changed when habits change; and the delivery must know it. A cheap approximation takes almost everything: prepare only for <b>active readers</b>, and only for authors who are not stars. That is one bit per reader and one per author.<br>What a strong answer notices: the independence of the terms is an assumption. Looks can be bundled per shard, so the 50th line that is collected costs less than the first.`],
 [4, R`A frozen list of 500 numbers is kept for 30 minutes. Ida pages through it slowly. In this time: (a) Noor makes a post private, (b) Tom deletes one, (c) Ida blocks Oskar on her laptop, (d) a post gets 10,000 hearts, (e) the memory server with the frozen list crashes. Say for each what page 3 shows, and design the answer of the server for (e) so that there are neither doubles nor an error message.`, R`Order is frozen, permission is not. For (e): what does the phone know?`, R`(a), (b), (c): the check at the time of page 3 drops them; fetch more to fill the page. For (c), the block was written a moment ago: the check must read Ida’s own changes, so ask with her newest version (Unit 4).<br>(d): the place stays, as it is frozen. The number of hearts under it is fresh.<br>(e): the name of the list is unknown. The phone sends with each request also the numbers of the posts it has shown (60 × 8 bytes), or the server has put them into the cursor in a compact form. The server computes a new list, leaves out the shown ones, and answers with page 3 of the reader’s experience: the best 20 that she has not seen, plus the new name. Ida notices nothing, except perhaps that a post appears that would have been on page 1.<br>For this, the cursor must be <b>enough by itself</b>: (name of the list, place in it, number of shown posts or a filter of them, time of the start). It is signed, so that nobody can change it.<br>A weak answer returns “cursor expired” and starts at the top, which shows 40 posts a second time.`]
]});
}
