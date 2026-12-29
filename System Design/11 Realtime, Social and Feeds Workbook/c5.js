{
COURSE.push({ id: 'c5', num: '5', title: 'Hearts and red numbers', blurb: 'One tap on a heart, one small red number. Both seem too small for a chapter. But a repeated tap may not count twice, a change of mind concerns two numbers, a count drifts away from the truth in silence, and a red number that is wrong once is never trusted again.', lessons: [

{ id: 'l1', lv: 1, title: 'One heart per person', goal: 'Choose the key of a reaction from the rule of the product.', b: [
 ['p', R`Under each photo in Trailmates there is a heart, a clap and a “wow”. Ida taps on the heart. What do you write down? “Heart count + 1” is the wrong answer. With this, nobody knows any more <b>who</b> it was. Ida could tap ten times, she could not take it back, and the app could not show her that she has already done it.`],
 ['p', R`So write down the <b>act of a person</b>: “Ida, post 88, heart”. The number is a picture of these rows (Unit 4). Which rows can exist is decided by the key, and the key is decided by the product.`],
 ['viz', 's11_key', 'The same six taps, three rules. For each rule, say what “4” under the photo would mean.'],
 ['rule', 'Three products, three keys', R`<b>One opinion per person:</b> key (post, person). The kind is a <b>value</b>, and it changes.<br>
<b>Several kinds at once:</b> key (post, person, kind), as in team chats, where you can add both a thumb and a party hat.<br>
<b>Applause:</b> each tap counts. The key is the number of the tap. This is a stream of events, not a state. Workbook 10 handles it.`],
 ['p', R`Trailmates takes the first rule. The unique key (post, person) does the main work. Even if the app has a bug and sends the heart three times, there can be only one row.`],
 ['ex', 'How large does this table become?', R`20 million people, 5 reactions per person and day, 40 bytes per row, twice (sorted by post and by person).`, [
   R`Rows per day: 100 million. That is $100{,}000{,}000 / 86{,}400 = 1{,}157$ per second on average, perhaps 5,000 in the evening.`,
   R`Storage per day: $100\,\text{million} \times 40 \times 2 = 8$ GB. Per year: about 2.9 TB.`,
   R`So the hearts are soon larger than the texts of all posts. Tiny rows, but so many of them.`,
   R`Therefore no words in the rows: the kind is one byte (1 = heart), not “heart”. For custom pictures of a team, store the ID of the picture, never the picture’s name ✓`]],
 ['trap', R`One column for each kind: <code>has_heart, has_clap, has_wow</code>. It works until the marketing team wants a sixth kind in October. A new kind should be a new <b>value</b>, not a new column in a table with 36 billion rows.`],
 ['ck', { k: 'choice', q: R`In a chat, each person may put several different pictures under a message, but each picture only once. Which key is right?`, o: [
   [R`(message, person)`, false, R`This allows only one picture per person.`],
   [R`(message, person, picture)`, true, R`The same picture twice is forbidden, two different ones are allowed.`],
   [R`(message, picture)`, false, R`Then only one person in the world could give the thumb.`],
   [R`A running number`, false, R`Then the same person can give the same picture a hundred times.`]],
   hint: R`What may exist only once?`, sol: R`Say the rule in words, “one person, one picture, one message: at most once”, and read off the key.` }],
 ['ck', { k: 'num', q: R`12 million people give 4 reactions per day each. How many rows per second is this on average? (1 decimal)`, a: 555.6, l: 'rows/s', hint: R`86,400 seconds per day.`, sol: R`$48{,}000{,}000 / 86{,}400 = 555.6$.` }]
]},

{ id: 'l2', lv: 2, title: 'Say what you want, not “switch”', goal: 'Make a tap safe against repetitions and against old messages.', b: [
 ['p', R`The heart in the app is a switch: tap for on, tap for off. So the first developer built a request “switch the heart of post 88”. In the office it works. On the mountain, where the network loses every tenth answer, hearts disappear by themselves.`],
 ['viz', 's11_toggle', 'Three scenes. In the third one, the message has the right form and is still wrong. Why?'],
 ['rule', 'Two protections for two dangers', R`<b>Against repetition:</b> send the goal, “the reaction shall be: heart”. Said twice, it means the same.<br>
<b>Against old wishes:</b> send also which state you have seen, “from version 0”. The server accepts only if this is still the present version (checking a version when saving, Workbook 03).<br><br>
The goal alone does not protect against an <b>older</b> goal that arrives late.`],
 ['p', R`“No reaction” is also a state with a version. If you delete the row, the version begins again at 0, and the late heart “from version 0” fits perfectly. You met this trap in Unit 4 with unfollow. The cure is the same: the row stays, with “none, version 1”.`],
 ['p', R`<b>And on the screen?</b> The heart turns red at once, before the server has answered. The app remembers that this is only a wish. Three answers are possible. “Done, version 5”: keep it. “No, you are at version 7: clap”, because Ida has reacted on her laptop: load the present state and decide by what she did <b>last</b>. No answer: send the same again.`],
 ['p', R`One more trap on the phone: answers can come in the wrong order, too. The answer to “heart” arrives after the answer to “none”. So the app may take over an answer only if its version is larger than what it shows.`],
 ['ex', 'How often does the switch go wrong?', R`5,000 taps per second in the evening. 1% of the answers get lost, and the app repeats once.`, [
   R`Repeated: $5{,}000 \times 0.01 = 50$ per second.`,
   R`In all these cases the request had arrived and only the answer was lost. So 50 hearts per second end in the wrong state.`,
   R`In three hours: 540,000 wrong hearts. Each of them seen by exactly one person, who thinks: “strange”.`,
   R`With the goal in the message: 0. Nothing else had to be changed ✓`]],
 ['trap', R`“We use PUT, so it is safe to repeat.” The word PUT promises that a repetition does no harm. It does not make it true, and it says nothing about old messages. What counts is what your server does.`],
 ['ck', { k: 'choice', q: R`A request says “set the reaction to clap”, without a version. Which mistake is still possible?`, o: [
   [R`If it is repeated, the clap is counted twice`, false, R`The key allows one row, and the goal is the same.`],
   [R`An older “set to heart” that was stuck arrives later and overwrites the clap`, true, R`Both are goals. Only a version says which one is newer.`],
   [R`The clap turns into a heart by itself when the answer is lost`, false, R`That was the switch.`]],
   hint: R`What does the server know about the age of a wish?`, sol: R`Nothing, unless the message carries it.` }],
 ['ck', { k: 'choice', q: R`Ida’s phone shows “clap, version 6”. Now an old answer arrives: “heart was accepted, version 4”. What does the app do?`, o: [
   [R`Show the heart, because the server has confirmed it`, false, R`It confirmed it earlier. Since then more has happened.`],
   [R`Ignore it, because 4 is smaller than 6`, true, R`The answer is a true sentence about the past.`],
   [R`Send the clap again`, false, R`Version 6 is already confirmed.`]],
   hint: R`About which moment does the answer speak?`, sol: R`Compare versions on the phone as well.` }]
]},

{ id: 'l3', lv: 2, title: 'Minus one, plus one', goal: 'Keep the number under the photo right when people change their minds.', b: [
 ['p', R`Under post 88: 1,204 hearts and 310 claps. Counting the rows each time the photo is shown is too slow for popular posts. So a counter stands beside it. Now Ida changes from heart to clap. How many numbers must change?`],
 ['p', R`Two: heart −1 and clap +1. The row in the table was simply overwritten, so the old value is gone. Whoever counts must be told <b>both</b>: what was there before, and what is there now.`],
 ['viz', 's11_delta', 'At the fourth entry, leave out lines 4 and 5 in your mind. Which number would be wrong, and by how much?'],
 ['rule', 'Two places for the counting', R`<b>In the same transaction</b> as the row: the number is always right. But all hearts on one post wait for the same counter row.<br>
<b>From the log</b>, a moment later: nobody waits. Each entry must carry the old value, the new value and the version, and the reader must recognise repetitions.`],
 ['p', R`<b>Which one?</b> The first is right for most posts, and simpler. Count what one row can carry: if a transaction holds the counter for 5 ms, at most 200 hearts per second fit on one post. In Trailmates only a few posts per day come near it. For these you take the second way, or split the counter into parts: 16 rows, choose one by the hash of the person, add up when reading. Workbook 10 builds this for a million taps per second.`],
 ['p', R`Why the hash of the <b>person</b> and not chance? If Ida’s heart was counted in part 7, taking it back must subtract from part 7, too. With chance, part 3 could become negative. The sum would still be right, but you could no longer check a part against its rows.`],
 ['ex', 'What readers do with a repetition', R`The reader stopped in the middle and reads 500 entries of the log a second time. 400 of them were new reactions, 60 changes, 40 taken back.`, [
   R`Without recognising repetitions: the total rises by $400 - 40 = 360$ too much. The 60 changes also shift the kinds.`,
   R`With the version per (post, person): 0. But this memory has one entry for each reaction, billions of them.`,
   R`Cheaper: store the <b>position in the log</b> together with the counters, in one transaction. After a restart, continue exactly there. One number in place of billions.`,
   R`It works if one reader owns a part of the log and its counters. That is the usual design (Workbook 08) ✓`]],
 ['trap', R`The log entry contains only the new value: “Ida: clap”. The reader adds one clap. The heart that is no longer there stays in the count. This mistake hides well: the total number of reactions grows a little too quickly, and nobody can say why.`],
 ['ck', { k: 'vec', q: R`A post has 20 hearts and 8 claps. Then: Ida changes from heart to clap, Tom takes back his heart, Noor (who had no reaction) gives a clap. What are the numbers now?`, a: [18, 10], l: ['hearts', 'claps'], hint: R`Go through them one by one, always −1 and +1.`, sol: R`Ida: 19, 9. Tom: 18, 9. Noor: 18, 10.` }],
 ['ck', { k: 'choice', q: R`The counter of a post is changed in the same transaction as the row. On a post with 3,000 hearts per second, the hearts begin to fail. Why?`, o: [
   [R`The table of the rows is too large`, false, R`Each heart writes its own row. They do not disturb each other.`],
   [R`All transactions want to change the same counter row and wait for each other`, true, R`One row, one after the other. With 5 ms each, 200 per second fit.`],
   [R`The unique key allows only one heart per second`, false, R`It allows one per person.`]],
   hint: R`What do all 3,000 have in common?`, sol: R`The one row with the number. Split it, or count later from the log.` }]
]},

{ id: 'l4', lv: 3, title: 'Did I react? Fifty times per page', goal: 'Answer the personal question for a whole page with one lookup.', b: [
 ['p', R`Every photo in the feed shows two things: the number (the same for all) and whether <b>your</b> heart is red (different for everybody). The first one can be cached for a million readers. The second one is a separate question for each person and each post: 50 posts on a page, 6,000 pages per second, 300,000 questions per second.`],
 ['p', R`Where are the answers? If the rows lie with the <b>post</b>, the 50 posts of a page lie on many different shards. One page then asks about 32 of 50 shards, and must wait for the slowest.`],
 ['viz', 's11_didi', 'Read the first and the fourth row for each of the three places.'],
 ['rule', 'Store it where the question comes from', R`“Did <b>I</b> react to these 50?” The known value is the person. So a copy of the rows lies with the person: key (person, post).<br>
“Who reacted to <b>this post</b>?” The known value is the post. So the other copy has the key (post, time, person).<br><br>
It is the two-sided follow of Unit 4 again: one fact, two sorted lists.`],
 ['p', R`<b>Which copy is the fact?</b> The one on the person’s side. There Ida’s own taps are handled one after the other, there the version lies, and there she reads her own reaction at once. The copy with the post and the counters follow from the log.`],
 ['p', R`<b>Most answers are “no”.</b> Of 50 posts, people have reacted to perhaps three. A “no” costs as much as a “yes”: the index is searched in vain. So keep the last 1,000 reactions of each active person in memory, as a list of post IDs. A feed shows new posts, and a reaction to a new post is recent. If the post is younger than the oldest reaction in the list, and it is not in the list, then the answer is certainly “no”, without asking the database.`],
 ['ex', 'What does the list cost?', R`4 million people are active on one day. 1,000 reactions each, 9 bytes per entry (8 for the post, 1 for the kind).`, [
   R`One person: 9 KB. All: 36 GB. That fits into the memory of two or three cache servers with a copy.`,
   R`Questions to the database: only for posts older than the list. With 2%: $300{,}000 \times 0.02 = 6{,}000$ per second.`,
   R`Without the list and with rows at the post: 6,000 pages × 32 shards = 192,000 questions to shards per second.`,
   R`Even better: the phone knows its own taps. It can turn the heart red itself, and needs the server only for taps from other devices ✓`]],
 ['trap', R`Caching the finished page together with the red hearts. The first reader’s hearts are then shown to the next one. Keep apart what is equal for all and what is personal, and put them together at the last moment.`],
 ['ck', { k: 'choice', q: R`Ida’s list in memory holds her last 1,000 reactions. The oldest of them was made on 3 March. The feed shows a post of 10 May that is not in the list. What follows?`, o: [
   [R`She has not reacted to it. No question to the database is needed`, true, R`A reaction to a post of May was made in May or later. The list has everything since then.`],
   [R`Nothing: the list is only a cache, so the database must be asked each time`, false, R`The list is complete for the time that it covers.`],
   [R`She has reacted, but long ago`, false, R`The post did not exist long ago.`]],
   hint: R`When can she have reacted to a post of 10 May at the earliest?`, sol: R`At the earliest on 10 May. The list holds all reactions since 3 March without a hole, so it would contain it. The rule: the post must be younger than the oldest <b>reaction</b> in the list.` }],
 ['ck', { k: 'num', q: R`A page has 30 posts, scattered by chance over 20 shards. The rows of reactions lie with the post. How many shards does one page ask on average? (1 decimal)`, a: 15.7, l: 'shards', hint: R`$S \cdot (1 - (1 - 1/S)^n)$ from Unit 3.`, sol: R`$0.95^{30} = 0.2146$, so $20 \times 0.7854 = 15.7$.` }]
]},

{ id: 'l5', lv: 3, title: 'Counts that drift, and how they heal', goal: 'Predict how fast a counter goes wrong, and recount it while it moves.', b: [
 ['p', R`A post shows “−1 hearts”. The team laughs, sets it to zero, and goes on. But −1 is only the case that everybody can <b>see</b>. If the counter can fall below zero, then thousands of others are wrong as well, and nobody notices it with them.`],
 ['p', R`Every counter that only adds and subtracts keeps each of its mistakes for ever. An entry counted twice, one that was lost in a crash: the difference stays. New ones are added to it. This is called <b>drift</b>.`],
 ['viz', 's11_drift', 'Run the first rule. Then set both kinds of mistakes to the same value and run it again. Then try the second rule.'],
 ['rule', 'How far does it drift?', R`$N$ changes, a share $a$ counted twice, a share $b$ never counted. Of the changes, the part $u$ is “+1” and the rest “−1”.
$$\text{average error} = N\,(a - b)\,(2u - 1) \qquad \text{spread} \approx \sqrt{N\,(a + b)}$$
The first part walks in one direction, in proportion to $N$. The second is chance and grows only with the root.`],
 ['ex', 'With the numbers of the figure', R`100,000 changes, 80% of them “+1”, 0.1% counted twice, 0.05% lost.`, [
   R`Average: $100{,}000 \times 0.0005 \times 0.6 = 30$ too many.`,
   R`Spread: $\sqrt{100{,}000 \times 0.0015} = 12$. So typically between 18 and 42.`,
   R`Three hundred simulated runs gave 31 on average, with a spread of 12 ✓`,
   R`If $a = b$, the average is 0. But the spread remains 14: a counter with balanced mistakes is wrong, too, only without a direction.`]],
 ['p', R`<b>Healing means counting anew,</b> from the rows. But while you count for 20 seconds, new hearts arrive. If you then write your result into the counter, they are lost, or counted twice. You know this problem from Unit 3: a <b>state plus changes</b>. So: note the position $P$ in the log, count the rows as they were at $P$, and then apply the changes after $P$.`],
 ['p', R`<b>Which ones do you count?</b> Not all 5 billion posts every night. Only those with changes since the last count: say 3 million per day. Small ones cost nothing. A post with 2 million hearts is counted slowly in the background. In addition, count at once if a number falls below zero, and take 1,000 random posts per hour as a sample. The share of wrong ones in this sample is a number for your dashboard. If it jumps after a deploy, you have found the bug on the same day.`],
 ['trap', R`Healing without looking at the cause. If each night 40,000 numbers are repaired, the pictures are right in the morning, and the bug is happy. The job must report how many it corrected, and by how much.`],
 ['ck', { k: 'num', q: R`50,000 changes, all “+1”. 0.2% are counted twice, none is lost. By how much is the counter too high on average?`, a: 100, l: 'too many', hint: R`$N (a - b)(2u - 1)$ with $u = 1$.`, sol: R`$50{,}000 \times 0.002 = 100$.` }],
 ['ck', { k: 'choice', q: R`A job counts the rows of a post (this takes 30 s) and then writes the result into the counter. In these 30 s, 90 hearts were added, and the counter was raised for each. What is wrong afterwards?`, o: [
   [R`Nothing, since the job has counted correctly`, false, R`It counted the past, and writes it over the present.`],
   [R`Up to 90 hearts are missing in the counter, depending on which rows the count had already seen`, true, R`The result belongs to an earlier moment. The changes after this moment must be added.`],
   [R`90 hearts are counted twice`, false, R`That would happen if you <b>added</b> the difference without looking at the time.`]],
   hint: R`To which moment does the result belong?`, sol: R`Count at a fixed position of the log, then apply what came after it.` }]
]},

{ id: 'l6', lv: 2, title: 'What does the red number mean?', goal: 'Define an unread number in one sentence before building it.', b: [
 ['p', R`A small red circle with a 5 in it. Ida opens the app, looks, closes it. The circle still says 5. She reads one message, and it says 3. She does not understand it, so she stops believing it. Most bad unread numbers are not computed wrongly. They count something that nobody has defined.`],
 ['viz', 's11_mean', 'Set “last opened” to 5 while nothing is read. Which numbers change, and which do not?'],
 ['rule', 'Two different questions', R`<b>“Is there something new since I last looked?”</b> One mark for the whole overview. It falls to zero when the overview is opened, even if nothing was read.<br>
<b>“What have I not read?”</b> One mark per chat. It falls only when this chat is opened and the messages were on the screen.<br><br>
Both are good. But they are two numbers with two marks, and they belong in two places: the first on the icon of the overview, the second beside each chat.`],
 ['p', R`Then choose the <b>unit</b>: messages, chats, or people. If Tom writes “hey”, “are you”, “there?” in three messages, then 3 messages, 1 chat and 1 person are new. Many apps count chats on the icon, because the number then equals the number of things that you must open.`],
 ['ex', 'The same evening in numbers', R`Ida was away. Tom wrote 3 messages to her. In the group “Hikers”, 4 people wrote 40 messages.`, [
   R`Messages: 43. True, and frightening.`,
   R`Chats: 2. “Two things to open.”`,
   R`People: 5 if Tom is not among the four in the group, otherwise 4. For this you must know the difference between senders, not only their number.`,
   R`With the group on “mute”: only Tom’s chat counts, so 1. Then the 40 messages appear as a quiet grey point beside the group ✓`]],
 ['p', R`<b>How is it computed?</b> For “not read” no number is stored per message. Each chat numbers its messages (Unit 3), and each person has a <b>mark</b> per chat: “read up to 50”. If the newest is 53, 3 are unread. Two numbers for each pair of person and chat replace millions of little flags “read / not read”.`],
 ['p', R`The plain difference has one weakness: it also counts your own messages, deleted ones, and those of a person you have blocked. If the newest three are your own, the app would say “3 unread”. The usual answer: your own message moves your mark forward, and for the rest look at the last few messages before showing a small number. For “99+” nobody needs to be exact.`],
 ['trap', R`Setting the mark when the push message is <b>delivered</b>, or when the app is opened in the background. “Delivered”, “shown” and “read” are three events. Only the app knows whether the text was on the screen, for how long, and whether the app was in front.`],
 ['ck', { k: 'num', q: R`In a chat the newest message is number 218. Ida has read up to 205. Of the messages after it, 2 were deleted and 3 are her own. How many are really unread?`, a: 8, l: 'messages', hint: R`Difference, minus what does not count.`, sol: R`$218 - 205 = 13$. Minus 2 and minus 3: 8.`, miss: [[13, R`This includes deleted ones and her own.`]] }],
 ['ck', { k: 'choice', q: R`The number on the overview should say “something has happened since you last looked”. Ida opens the overview, sees five chats with news, and opens none. What does the number show afterwards?`, o: [
   [R`5, because she has read nothing`, false, R`That would be the number of unread chats, a different number.`],
   [R`0, and beside each of the five chats its own sign “unread” remains`, true, R`Two marks: she has looked, but she has not read.`],
   [R`4, because the first chat was visible`, false, R`Nobody can explain this number.`]],
   hint: R`Which of the two marks moves?`, sol: R`Opening the overview moves the mark of the overview. The marks of the chats stay.` }]
]},

{ id: 'l7', lv: 3, title: 'Clear only what was seen', goal: 'Move the mark so that no message disappears unseen, even with two devices.', b: [
 ['p', R`Ida opens the overview. The list travels to her phone, and the app reports “seen”. The server sets the number to zero. Between these two moments, Noor has written. Her message is cleared together with the others, although it was never on any screen. This happens rarely. And when it happens, it concerns a message that somebody was waiting for.`],
 ['viz', 's11_seen', 'Compare the last step of the first two scenes. Then find the message that could turn the mark back in the third.'],
 ['rule', 'A mark, never a zero', R`<b>1.</b> Everything that arrives for Ida gets a number in <b>her</b> inbox: 1, 2, 3, …<br>
<b>2.</b> The answer with the list says how far it goes: “up to 3”.<br>
<b>3.</b> The app reports: “seen up to 3”.<br>
<b>4.</b> The server stores <b>max(old mark, 3)</b>.<br><br>
New is what lies above the mark. The number itself is never set, only computed.`],
 ['p', R`The <b>maximum</b> solves the matter of two devices. The laptop has reported 9, then an old report “3” comes from the phone. $\max(9, 3) = 9$. Reports may come twice, late, and in any order. The result is always the same. You have seen this pattern three times now: versions of a follow, versions of a heart, the mark. Something that only grows does not need an order.`],
 ['p', R`<b>May the phone send any number?</b> If it says “seen up to 1,000,000”, everything that comes in the next years is already seen. A bug in one version of the app is enough. So the server limits it: at most the newest number that it has given out to this person.`],
 ['p', R`<b>Counting people, not messages.</b> For “2 people have written”, keep one row per sender: (Ida, Noor) → the newest number in Ida’s inbox that came from Noor. A person counts if this number lies above the mark. In Redis a sorted set does this: the member is the sender, the score is the number. <code>ZADD … GT</code> only raises a score, and <code>ZCOUNT</code> counts those above the mark. Old entries can be removed later at any time, because they lie below the mark.`],
 ['ex', 'A small check by hand', R`Ida’s inbox: 1 Tom, 2 Tom, 3 Noor. The mark is 0.`, [
   R`Newest number per sender: Tom 2, Noor 3. Above 0: two people. The number shows 2.`,
   R`Ida opens the list, up to 3. Meanwhile 4 arrives from Tom. Tom’s number is now 4.`,
   R`Report “seen up to 3”: the mark is 3. Above 3: Tom (4). The number shows 1.`,
   R`With “set to zero” it would show 0, and Tom’s message 4 would be lost for the eye ✓`]],
 ['trap', R`The list has several pages. The answer contains the newest 20 of 130 entries, but the mark says “up to 130”. Is everything below seen? For “I have looked at the overview”, yes. For “I have read it”, no. Decide it, write it down, and do not use one mark for both.`],
 ['ck', { k: 'num', q: R`The mark is at 12. These reports arrive one after the other: 15, 9, 15, 14, 17, 16. Where is the mark at the end?`, a: 17, l: '', hint: R`Always the maximum.`, sol: R`15, 15, 15, 15, 17, 17.` }],
 ['ck', { k: 'choice', q: R`Why does the server not take the time (“seen at 20:14:03”) as the mark?`, o: [
   [R`Because a time needs more bytes than a number`, false, R`Both need 8.`],
   [R`Because two entries can have the same time, and because the clock of the phone differs from that of the server`, true, R`An entry at 20:14:03 that was written a moment after the list was built would count as seen.`],
   [R`Because times cannot be compared with each other`, false, R`They can, but they do not say what was in the list.`]],
   hint: R`What exactly should the mark describe?`, sol: R`It describes the content of a list, not a moment. A number in the inbox does this exactly.` }]
]},

{ id: 'l8', lv: 4, title: 'A red number for 200,000 members', goal: 'Decide between raising and computing, and see why the size of the room cancels out.', b: [
 ['p', R`The company that runs Trailmates has a room “all”, with 200,000 members. Somebody writes “good morning”. If each member has a counter “unread in all my rooms”, then 200,000 counters must be raised by one. At 50,000 writes per second this takes 4 seconds. Then the second person answers “good morning”.`],
 ['viz', 's11_badge', 'Change the number of members. Which numbers in the first line of the result change? Then find the point where both ways are equal.'],
 ['rule', 'Raise, or compute', R`<b>Raise when writing:</b> members × messages per hour.<br>
<b>Compute when reading:</b> members × looks per hour. Unread = newest number of the room − my mark.<br><br>
$$\text{raise only if} \quad \text{messages per hour} \lt \text{looks per hour}$$
The number of members stands on both sides and <b>cancels out</b>.`],
 ['p', R`That is unexpected. Is the size without any importance? For the total work, yes. For two other things, no. First, the <b>burst</b>: 200,000 writes for one message in one instant. Second, the reading: the newest number of a large room is the <b>same</b> value for 200,000 people, so it lies in a cache and costs nearly nothing. Both speak for computing in large rooms. You will meet this pattern again in Unit 7, where it decides about the whole feed.`],
 ['ex', 'What does the app do at the start?', R`Ida is in 300 rooms. The icon should show the number of rooms with something unread.`, [
   R`Her marks: one list, 300 entries, 300 × 16 bytes = 4.8 KB, one lookup on her shard.`,
   R`The newest numbers of 300 rooms: from the cache, asked together on, say, 10 cache servers: about 2 ms.`,
   R`Compare 300 pairs: microseconds. Together under 5 ms for a complete and always correct answer.`,
   R`2,000 starts per second: 600,000 small lookups per second in the cache. Six cache servers do that. No counter to repair, ever ✓`]],
 ['p', R`<b>Then why do some systems raise counters?</b> Because of the icon on the locked phone. There, no app is running that could compute. The server must send the finished number with the push message. So for small rooms and direct messages, where a push message is sent to each member anyway, the number is computed <b>for this message</b>. For the room “all”, nobody gets a push message for “good morning”.`],
 ['p', R`<b>Mentions are different.</b> “@Ida, can you look at this?” concerns one person in 200,000. This <b>is</b> written to her: an entry in her own list of mentions, one write. So a good design has two paths. Seldom and personal: write to the person. Often and general: compute from two numbers. And “@all” in a room of 200,000 is the point where both meet. Most products ask back: “do you really want to notify 200,000 people?” That is system design, too.`],
 ['p', R`<b>While the app is open,</b> the line of Units 1 to 3 brings the news. The phone holds its marks and the newest numbers, and computes by itself. After each reconnect it loads the newest numbers again. So the red number needs no live channel of its own.`],
 ['trap', R`Computing exactly where nobody needs it. “4,318 unread” helps nobody more than “99+”. If deleted messages and blocked people should be taken out, look only at the last 100 messages. If there are 100 or more, show “99+” and stop.`],
 ['ck', { k: 'num', q: R`A room with 40,000 members has 30 messages per hour. Each member looks 3 times per hour. By which factor is computing when reading less work than raising counters (one write = one lookup)?`, a: 10, l: 'times', hint: R`Do you need the number of members?`, sol: R`$30 / 3 = 10$. The 40,000 stands on both sides.` }],
 ['ck', { k: 'choice', q: R`Direct messages between two people: 4 messages per day in an average chat, and people look at their overview 30 times per day. Which way is less work here, and what else speaks for it?`, o: [
   [R`Computing, because it is always better`, false, R`Compare 4 with 30.`],
   [R`Raising: 4 writes against 30 looks. And a push message with the number is needed anyway`, true, R`Small rooms have few messages per member, so the prepared number pays.`],
   [R`Both are equal, since the members cancel out`, false, R`The members cancel out. The messages and looks do not.`]],
   hint: R`Messages per look.`, sol: R`$4 \lt 30$, so preparing is cheaper. In the large room it was the other way round.` }]
]}
],
practice: [
 [1, R`A shop lets customers mark an answer as “helpful”. Its table: (answer, number of “helpful”). List three wishes of the product team for next month that are impossible with this table.`, R`Which question needs to know who?`, R`For example: “show me that I have already voted”; “let me take it back”; “do not let anybody vote twice”; “do not count votes of closed accounts”; “which answers did people like who bought the product?” All need the person. The number can be computed from rows (answer, person), but not the other way round. If the number is needed quickly, keep it in addition, as a picture.`],
 [1, R`An app shows three different numbers: 7 on the app icon, 4 on the bell, 2 beside a chat. Invent a sentence for each, “The number is …, and it becomes smaller when …”, so that all three can be true at the same moment.`, R`Units: messages, events, chats. Marks: looked, read.`, R`One possible answer. Icon: “the number of chats with unread messages plus unseen events; it becomes smaller when I read a chat or open the bell”: 3 chats + 4 events = 7. Bell: “events since I last opened the bell; it becomes 0 when I open it”: 4. Beside the chat: “messages in this chat that were not on my screen; it becomes smaller while I read”: 2.<br>A good answer also notices: the icon is a sum of two kinds, so somebody will ask why it is not 6. Better show chats only.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def react(user, post, kind):
    old = db.get(user, post)
    if old == kind: return
    db.put(user, post, kind)
    if kind: counter.add(post, kind, +1)
    if old:  counter.add(post, old, -1)</code></pre> Name two different ways in which the counter becomes wrong.`, R`Two requests at the same time; a crash between two lines.`, R`<b>1.</b> Two requests of the same person run at the same time (double tap, or a repetition after a time limit). Both read <code>old = none</code>, both write, both add +1. One row, but +2.<br><b>2.</b> A crash after <code>db.put</code>: the row is there, the counter was never raised. The app repeats the request, <code>old == kind</code> is true, and it returns. The +1 is lost for ever: the protection against repetitions prevents the repair.<br>Cure: row and counter in one transaction with a lock or version on the row; or count from the log of the rows, with old and new value.`],
 [2, R`A post has 16 counter parts. Ida’s heart was counted in part 5. The team wants to go to 32 parts because of a popular post. What happens to taking back a heart if the part is hash(person) mod number of parts, and how do you do it cleanly?`, R`Which part will be used for −1?`, R`With 32 parts, Ida’s part may be 5 or 21. If it is 21, the −1 goes there, and part 21 becomes negative. The <b>sum</b> stays right: +1 in 5, −1 in 21. So nothing is wrong for the reader. But a comparison of single parts with their rows no longer works, and a check “no part may be negative” raises an alarm.<br>Clean: start a new set of 32 parts for this post, count it anew from the rows at a position P of the log, apply the changes after P, then switch reading to the new set. That is the healing of lesson 5, used on purpose.`],
 [2, R`The reader of the log is 40 seconds behind. Ida gives a heart, and the number under the photo remains 1,204. She taps again. Explain what she sees and thinks, and give two ways to avoid it without making the counter faster.`, R`Two parts: her own heart, and the number.`, R`Her heart turns red (the row is written at once), but the number does not move. She thinks that it did not work, taps again and takes it back.<br><b>Way 1:</b> the app adds its own change to the number: shown = stored number + 1, as long as the counter has not yet reached her change. For this the counter should say up to which position of the log it has counted. Otherwise the +1 is shown twice when the counter arrives.<br><b>Way 2:</b> do not show an exact number for popular posts: “Ida and 1.2 K others”. Your own name is personal and right at once, the rest is rounded.`],
 [3, R`Compute the drift after one year for a site-wide counter “reactions today” that is never recounted: 100 million changes per day, 85% “+1”, 0.002% counted twice, 0.004% lost. Give direction, average and spread after 365 days. Which of the two dominates?`, R`$N (a - b)(2u - 1)$ and $\sqrt{N (a + b)}$, with $N = 3.65 \times 10^{10}$.`, R`$N = 36.5$ billion. Average: $3.65 \times 10^{10} \times (-0.00002) \times 0.7 = -511{,}000$. Spread: $\sqrt{3.65 \times 10^{10} \times 0.00006} = 1{,}480$.<br>So the counter is about half a million too <b>low</b>, and chance plays no role: for large $N$ the part that grows with $N$ always beats the one that grows with the root.<br>Relative to the net number ($3.65 \times 10^{10} \times 0.7 = 25.6$ billion) this is 0.002%: nobody sees it. For a single post with 200 hearts one lost heart is 0.5%. A strong answer says: drift matters where numbers are small and people know the truth (“I and two friends gave a heart, and it says 2”).`],
 [3, R`Design the “seen by” list for messages in a group of 30 people: “seen by Tom, Noor and 4 others”. What do you store, how many writes arise per message, and why do you not offer it for a group of 5,000?`, R`Is a row per message and person necessary?`, R`Store one mark per person and room: “Tom has read up to 881”. Message 875 was seen by everybody whose mark is 875 or more. No row per message.<br>Writes: at most 30 per message, usually far fewer, because a person who reads 20 messages at once moves the mark once.<br>To show it live, each movement of a mark goes to the other 29: $30 \times 29 = 870$ small messages if all read a message separately. That is the square of Unit 3.<br>With 5,000 people: 25 million per message. So offer it only on request (tap on “seen by”: load the marks once), or not at all. There is also a reason of the product: nobody reads 5,000 names.`],
 [3, R`An event “somebody liked your photo” should give one entry per photo in the inbox: “Tom, Noor and 48 others liked your photo”, and the red number should rise by 1, not by 50. When Ida has seen it and a 51st person comes, it should become new again. Design the key, the update and the mark.`, R`One row per (person, kind, photo). What happens to its number in the inbox?`, R`<b>Key:</b> (Ida, “liked”, photo 88), unique. Fields: number of people (or the list of the last 3 and a count), and <b>the number in Ida’s inbox</b>.<br><b>Update:</b> a new like raises the count and gives the row a <b>new, higher</b> inbox number, so it moves to the top. The mark of Ida is below it, so it counts as new again: once.<br><b>Mark:</b> as in lesson 7, “seen up to 612”.<br>Details: a like that is taken back lowers the count, but does not give a new number (nobody wants to be told). If the count reaches 0, the row disappears. For a photo with 100,000 likes in an hour, do not write the row 100,000 times: at most once per minute per photo.<br>A weak answer writes 50 rows and groups them when reading. Then the red number says 50, and paging breaks groups apart.`],
 [4, R`Prove that a mark with “max” gives the same result for every order and any number of repetitions of the reports, and that an entry which was in no reported list is never cleared. Which property of the numbers do you need for the second part?`, R`Two statements. For the second, look at what “up to 3” claims about entry 4, and about an entry 2 that becomes visible late.`, R`<b>First part.</b> max is commutative, associative, and max(x, x) = x. After the reports $r_1, \dots, r_k$ in any order and with repetitions, the mark is $\max(m_0, r_1, \dots, r_k)$. ∎<br><b>Second part.</b> Let entry $e$ have the number $n$ and be in no reported list. Each reported list with boundary $r$ contains, by its promise, <b>all</b> entries with numbers up to $r$. So $n > r$ for each of them, therefore $n$ is larger than the maximum of all, and $e$ is above the mark. ∎<br><b>The property needed:</b> when a list says “up to r”, no entry with a smaller number may appear later. If numbers are given at the start of a transaction and become visible at its end, entry 2 can appear after “up to 3” was reported. It is then cleared without having been seen. So give the numbers per inbox in the order of the commit, for example by raising a counter in the row of the inbox, inside the transaction. (One inbox, one row: 200 per second are plenty for one person.)<br>A strong answer also mentions paging: a list that shows 20 of 130 entries does not “contain all”, so the promise is only true for the overview, not for reading.`],
 [4, R`A chat product has 5 million active people, each in 40 rooms on average. The rooms: 95% are small (8 members, 20 messages per day), 5% large (2,000 members, 400 messages per day). People look at their overview 25 times per day. Compute for both kinds of rooms, per member and day, what raising and computing cost (1 write = 3 lookups). Then design the hybrid, and name what can go wrong at the border between the two.`, R`Per member: messages × 3 against looks × 1.`, R`<b>Small:</b> raise $20 \times 3 = 60$, compute $25$. Computing wins, although the room is small!<br><b>Large:</b> raise $400 \times 3 = 1{,}200$, compute $25$: 48 times less.<br>So with these numbers computing wins everywhere. The condition would be messages × 3 &lt; 25, that is fewer than 8.3 messages per day: direct messages and quiet rooms.<br>But count the work of one look: 40 rooms, 40 lookups at once: $5\,\text{million} \times 25 \times 40 / 86{,}400 = 57{,}900$ lookups per second on average, from a cache. That is easy.<br><b>Hybrid,</b> if you still want one: quiet rooms and direct messages raise a personal counter, all others are computed.<br><b>The border:</b> a quiet room becomes busy. If it changes its class, its unread messages are in the personal counter <b>and</b> in the difference: counted twice. So change the class at a certain message number $N_0$: up to $N_0$ the counter is valid, after it the difference. Or compute everything and avoid the border altogether. A strong answer chooses this: the simple design is good enough, and the hybrid would save work that nobody notices, at the price of a class of bugs that everybody notices.`]
]});
}
