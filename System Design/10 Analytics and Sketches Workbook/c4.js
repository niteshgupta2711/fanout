{
COURSE.push({ id: 'c4', num: '4', title: 'Keep the right few', blurb: 'Out of a billion events, keep only the most frequent keys, the ones that are rising, or a handful drawn fairly. With guarantees, and in a form that many machines can join.', lessons: [

{ id: 'l1', lv: 1, title: 'The most wished song', goal: 'Compute a top list exactly, tell “top ten” from “more than one percent”, and see what makes it large.', b: [
 ['p', R`A radio station plays what its listeners wish for. Wishes come in by app, phone and message: 20 million on the day of the big yearly chart. At any moment the moderator wants to see the ten most wished songs.`],
 ['p', R`The exact way has two parts. A table <code>song → number</code>, in which every wish raises one number. And a small <b>heap</b> with ten places that keeps the largest ones (Workbook 09, Unit 4, explained it: the smallest of the ten sits at the top, and a song that beats it takes its place).`],
 ['viz', 's10_tail', 'Keep ten songs of a million. Which share of all wishes do they get? Then let the popularity fall more slowly and compare.'],
 ['p', R`The heap is tiny. The <b>table</b> is the problem: it needs a line for every song that was ever wished, also for the 600,000 that were wished once. This long flat part is called the <b>tail</b>. Often it is much larger than expected, because of typing errors, robots and random links.`],
 ['rule', 'Two different questions', R`<b>Top k:</b> “the ten most frequent”. There are always ten, even if all of them are rare.<br>
<b>Threshold:</b> “everything above 1 percent of all events”. There can be no such key, and never more than 100 (more than 100 parts above 1 percent do not fit into a whole).<br><br>
The threshold question can be answered with little memory <b>and a guarantee</b>. For the top k there is no such guarantee: number 10 and number 11 may differ by one wish.`],
 ['ex', 'When is exact good enough?', R`20 million wishes, 1 million different songs, 100 bytes per line in a hash table.`, [
   R`Table: 100 MB. Any laptop can do that. Take the exact way.`,
   R`Now a separate list for each of 400 towns and each hour. Many songs appear in many towns, say 30,000 different ones per town and hour.`,
   R`$400 \times 24 \times 30{,}000 \times 100$ bytes $= 28.8$ GB for one day, for lists of ten.`,
   R`With 200 candidates per list: $400 \times 24 \times 200 \times 100$ bytes $= 192$ MB ✓ That is what the next lessons are for.`]],
 ['trap', R`Forgetting what a tie means. Places 9 to 12 have 57 wishes each, and the list shows two of them, in a different order at each reload. Fix the order for equal numbers, for example by song number, so that the list is calm and every machine shows the same.`],
 ['ck', { k: 'num', q: R`How many different keys can each have more than 5 percent of all events, at most?`, a: 19, l: 'keys', hint: R`<i>More</i> than 5 percent each. What would 20 of them add up to?`, sol: R`20 keys with more than 5 percent each would be more than 100 percent. So at most 19.`, miss: [[20, R`20 keys with exactly 5 percent fit. But each must have <i>more</i> than 5 percent.`]] }],
 ['ck', { k: 'choice', q: R`Which part of the exact top-ten computation grows without limit over the day?`, o: [
   [R`The heap, because more and more songs try to enter`, false, R`It has ten places, always.`],
   [R`The table, because each new song needs a line`, true, R`Also songs that are wished once. They are most of the lines.`],
   [R`The numbers in the heap, because popular songs are counted up`, false, R`A number of 8 bytes stays 8 bytes.`]],
   hint: R`What does a song need that is wished for the first time?`, sol: R`The memory follows the number of different keys, not the number of events.` }]
]},

{ id: 'l2', lv: 2, title: 'Cross out in groups', goal: 'Find every frequent key with a handful of counters by letting different keys cancel each other.', b: [
 ['p', R`Here is a riddle first. In a hall, more than half of the people vote for the same song. You walk past them once and may remember only <b>one</b> song and <b>one</b> number. Can you find the winner?`],
 ['p', R`Yes. Remember the first song with the number 1. If the next person says the same song, add one. If he says another one, take one away: these two votes cross each other out. At 0, take the next song you hear. At the end, the winner is in your hand. Why? Every crossing-out removes two <i>different</i> votes, so at most one of them is for the winner. He has more votes than all the others together. They cannot cross all of his out.`],
 ['p', R`This is the majority vote of Boyer and Moore. Jayadev Misra and David Gries made it general in 1982: with $c$ places you find every song with more than one part in $c + 1$ of all votes.`],
 ['viz', 's10_cancel', 'Run it with 2 places. Every song with more than a third of all wishes must survive. Then try 1 place and 3 places.'],
 ['rule', 'Misra–Gries', R`There are $c$ places, each with a key and a number. For each event:<br>
<b>1.</b> The key has a place: add 1.<br>
<b>2.</b> There is a free place: put the key there with 1.<br>
<b>3.</b> Otherwise: take 1 from <b>every</b> place, and free the places that reach 0. The new event is crossed out as well.<br><br>
The numbers at the end are <b>never too high</b>.`],
 ['p', R`Rule 3 looks slow: $c$ changes for one event. But each crossing-out removes votes that were added before, one by one. Over the whole stream there cannot be more taking away than adding. So on average it costs only a few steps per event.`],
 ['ex', 'By hand, with two places', R`The stream: X, X, Y, Z, X, Z, Z, X.`, [
   R`X → X 1. X → X 2. Y → X 2, Y 1.`,
   R`Z: no place. Take one from each: X 1, Y 0 (free). The Z is gone too.`,
   R`X → X 2. Z → X 2, Z 1. Z → X 2, Z 2. X → X 3, Z 2.`,
   R`Truth: X 4, Z 3, Y 1. Shown: X 3, Z 2. Each is exactly 1 too low, because there was one round of crossing out ✓`]],
 ['trap', R`Showing the places as a result. With 9 places the method guarantees that every song with more than 10 percent is <i>among</i> them. It does not say that all in there are frequent. After a stream of a million different songs, nine random late ones may sit there with the number 1. The next lesson tells you how to separate them.`],
 ['ck', { k: 'vec', q: R`One place only (majority vote). The stream is A, B, B, C, B, B. Which number is in the place at the end, and how many wishes for B were there really?`, a: [2, 4], l: ['number in the place', 'true number of B'], hint: R`A 1, crossed out by B, then B 1, …`, sol: R`A 1 → B crosses it out (free) → B 1 → C crosses it out (free) → B 1 → B 2. In the place: B with 2. True: 4 of 6.`, miss: [[[4, 4], R`Two B wishes were used up: the first one crossed out A, and another one was crossed out by C.`]] }],
 ['ck', { k: 'choice', q: R`With 4 places you are guaranteed to find every key with more than which share of the events?`, o: [
   [R`One quarter, because there are four places`, false, R`Even less is enough: a crossing-out removes 4 + 1 votes.`],
   [R`One fifth`, true, R`Each round removes 5 different votes, one in each place and the new one. A key above one fifth cannot be used up.`],
   [R`One half, as in the riddle`, false, R`That is the case with one place.`]],
   hint: R`How many different keys disappear in one round of crossing out?`, sol: R`$1/(c+1)$ with $c = 4$.` }]
]},

{ id: 'l3', lv: 3, title: 'What exactly is guaranteed?', goal: 'Prove the error limit, clean the candidates, and see that two famous methods are the same.', b: [
 ['p', R`A moderator needs to know: which of the names on my screen are surely frequent? For this we need a number for the largest possible error.`],
 ['ex', 'The proof in four lines', R`$N$ wishes, $c$ places, and $r$ rounds of crossing out.`, [
   R`One round removes $c + 1$ wishes: one from each place, and the new one.`,
   R`Only $N$ wishes exist, so $r (c + 1) \le N$, and $r \le \frac{N}{c+1}$.`,
   R`One song loses at most 1 per round. So: true number − $r$ ≤ shown number ≤ true number.`,
   R`A song with more than $\frac{N}{c+1}$ wishes is shown with more than 0. It has a place ✓`]],
 ['rule', 'Use the error', R`Count the rounds $r$, it costs one number. Then every song has a <b>range</b>: from its shown number to the shown number plus $r$. A song without a place has at most $r$.<br><br>
<b>Surely above the limit:</b> shown number > limit. <b>Surely not:</b> shown + $r$ ≤ limit. <b>Unclear:</b> everything between.`],
 ['p', R`If the events are stored, clean up with a second pass: read them again and count only the candidates exactly. That is a table with $c$ lines and gives an exact result. For a live stream there is no second pass. Then take more places than you need: for “above 1 percent”, 99 places are enough to lose nobody, but 1,000 places give a range of only 0.1 percent.`],
 ['p', R`Workbook 04 used another method, <b>Space-Saving</b> (2005). It crosses nothing out. When all places are taken, the new song takes over the place with the smallest number and continues it: 7 becomes 8, with a new name. Its numbers are never too <i>low</i>. It looks like a completely different idea:`],
 ['viz', 's10_twins', 'Step through it and watch the two lines in bold. Can you find a step at which they differ?'],
 ['p', R`They never do. Space-Saving with $c + 1$ places, minus its smallest number, is Misra–Gries with $c$ places. A simulation with 3,000 random streams found no exception, and Agarwal and others proved it in 2012. One shows the lower end of the range, the other the upper end. So the choice is a matter of taste: do you want “at least” or “at most”?`],
 ['p', R`The lab (<code>python3 lab.py heavy</code>) shows why the range must be visible. 30,000 events, 20 places in Space-Saving. Key 10 is shown with 1,270. Really there were 368. But the method had also noted that 1,267 of the 1,270 were taken over from others. So it only promises “at least 3”. Whoever shows the 1,270 alone, lies.`],
 ['trap', R`A tail that fills everything. When 80 percent of the events are single, random keys (robots with random text), each of them crosses out real votes or takes over a place. $N$ contains this rubbish as well, so the error grows with it. Clean the keys <b>before</b> the sketch: lower case, trimmed, known songs only.`],
 ['ck', { k: 'num', q: R`With 99 places and 5 million events: how much too low can a number be at most?`, a: 50000, l: 'events', hint: R`$N / (c+1)$`, sol: R`$5{,}000{,}000 / 100 = 50{,}000$. In reality it is often much less. The counted rounds $r$ tell you.` }],
 ['ck', { k: 'choice', q: R`$N$ = 10,000, 700 rounds of crossing out. Limit: more than 1,000. Song P shows 1,150, song Q shows 400, song R shows 250. Which statement is right?`, o: [
   [R`P is surely above, Q is unclear, R is surely not`, true, R`Q lies between 400 and 1,100. R lies between 250 and 950.`],
   [R`P is unclear, since every number can be wrong by 700`, false, R`Numbers can only be too low. P has at least 1,150.`],
   [R`P is surely above, Q and R are surely not`, false, R`Q may have up to 400 + 700 = 1,100.`]],
   hint: R`Range: from shown to shown + 700.`, sol: R`Compare both ends of the range with the limit.` }]
]},

{ id: 'l4', lv: 3, title: 'The winners of the parts are not the winner of the whole', goal: 'Join counts from many machines without losing a key that is second everywhere.', b: [
 ['p', R`The station has three regions, each with its own server. Each server knows its best songs. The head office takes the three lists, adds them up, and announces the winner. The winner announced is wrong.`],
 ['viz', 's10_shops', 'With one song per region, who seems to win? Who really wins? Then send two songs, then three, and watch the word “proven”.'],
 ['p', R`A song that is second everywhere never appears in a list of first places. The same happens with time: the top 10 of the month is not hidden in the thirty lists of the days. A <b>finished list</b> has thrown away what the next step would need.`],
 ['rule', 'Joining', R`<b>Do not join answers. Join states.</b><br><br>
Joining two Misra–Gries tables with $c$ places: add the numbers of equal keys. If more than $c$ keys are left, subtract the $(c+1)$-th largest number from all, and drop what is not above 0.<br><br>
The error is again at most $\frac{N_1 + N_2}{c + 1}$, as if one machine had seen everything.`],
 ['ex', 'Why the promise survives', R`Table 1 is at most $E_1 = \frac{N_1 - S_1}{c+1}$ too low, where $S_1$ is the sum of its remaining numbers. (Each round removed $c+1$ wishes, and the rest is still there.) The same for table 2.`, [
   R`After adding, a key is at most $E_1 + E_2$ too low, and the sum of the numbers is $S_1 + S_2$.`,
   R`Now subtract the $(c+1)$-th largest number, $q$. At least $c + 1$ keys lose the full $q$, so the sum falls by at least $q(c+1)$. The new sum is $S \le S_1 + S_2 - q(c+1)$.`,
   R`New error: $E_1 + E_2 + q \le \frac{N_1 + N_2 - S_1 - S_2}{c+1} + \frac{S_1 + S_2 - S}{c+1} = \frac{N_1 + N_2 - S}{c+1}$.`,
   R`That is the same formula again, for the whole ✓ So you may join a thousand tables, in any order. The lab joined three parts: largest gap 1,267, promised 1,500.`]],
 ['p', R`A summary with this property is called <b>mergeable</b>: joining gives the same promise as looking at all the data once. It is the most valuable word of this workbook. A mergeable summary can be computed on a thousand machines, kept per minute, and joined into days, towns and countries. Bloom filters, count-min, HyperLogLog and the good percentile sketches have it. Finished top lists, averages without a count, and percentiles do not.`],
 ['p', R`And if a <b>proof</b> of the exact top ten is needed? Work in two rounds. Round one: every machine sends its table. The head office forms the candidates: all keys whose upper end reaches the lower end of place ten. Round two: ask all machines for the exact numbers of these few candidates only.`],
 ['trap', R`Splitting the stream so that the same song goes to random machines, and then complaining about the joining. If you send all wishes for one song to the <b>same</b> machine (partition by song), the lists of the machines contain complete numbers, and the best ten of all are truly among the top tens of the parts. Its price: one hit song makes one machine hot (Unit 2).`],
 ['ck', { k: 'choice', q: R`Events are partitioned by song over 50 machines. Each machine sends its exact top 10. Is the joined top 10 right?`, o: [
   [R`No, a song that is in place 11 on every machine could be missing in the result`, false, R`A song is on one machine only. It cannot be 11th everywhere.`],
   [R`Yes. A song of the overall top 10 is also in the top 10 of its own machine`, true, R`On its machine, fewer than ten songs can be ahead of it, because fewer than ten are ahead in total.`],
   [R`Only if all machines have received the same number of events`, false, R`The numbers are complete for each song. The load does not matter.`]],
   hint: R`Where are all the wishes for one song?`, sol: R`Partitioned by key: finished lists are enough. Partitioned at random: states must be joined.` }],
 ['ck', { k: 'vec', q: R`Join two tables with $c = 2$: {Rain 6, Blue 4} and {Rain 3, Gold 5}. Which numbers do Rain and Gold have afterwards?`, a: [5, 1], l: ['Rain', 'Gold'], hint: R`Add first: Rain 9, Gold 5, Blue 4. Then subtract the third largest.`, sol: R`The third largest number is 4. Rain $9 - 4 = 5$, Gold $5 - 4 = 1$, Blue is dropped.`, miss: [[[9, 5], R`Three keys are left, but only two places. Subtract the third largest number from all.`]] }]
]},

{ id: 'l5', lv: 3, title: 'What is rising?', goal: 'Define a trend by comparison with the usual, let old events fade, and expect manipulation.', b: [
 ['p', R`The top ten is boring: the same evergreens every day. The moderator wants to know what is <b>rising</b>. That is another question. It compares a song not with other songs, but with <i>itself</i> at usual times.`],
 ['viz', 's10_rising', 'Five songs, three ways to order them. Which list would you read out on the radio? What is wrong with the other two?'],
 ['rule', 'Surprise', R`$$\text{surprise} = \frac{\text{now} - \text{usual}}{\text{usual variation}}$$
“Usual” is the average at the same hour of earlier weeks. “Variation” is how much this number normally moves up and down (its standard deviation). For rare events, use at least $\sqrt{\text{usual}}$: a count with the average $u$ varies by about $\sqrt u$ even without any reason.<br><br>
Demand a minimum number as well, or the smallest songs win.`],
 ['p', R`<b>The same hour.</b> At 8 in the morning everything rises. Compare Monday 8 to 9 with earlier Mondays 8 to 9, not with Monday 3 to 4. Otherwise “Good Morning” is a trend every day.`],
 ['p', R`<b>Fading.</b> The second question is how long an event should matter. A window of one hour forgets suddenly: after 60 minutes, the storm is out. A <b>score with a half-life</b> forgets softly. Each wish counts 1 when it arrives, ½ after one half-life, ¼ after two.`],
 ['viz', 's10_decay', 'A short storm against a steady song. How long does the storm stay ahead with a half-life of 1, 4 and 12 hours?'],
 ['ex', 'A score for a million songs without a clock', R`Must a job halve a million scores all the time? No. Store for each song the score $S$ and the time $t$ of its last change. Half-life 4 hours.`, [
   R`Song X had $S = 80$ at 10:00. At 18:00 a wish arrives.`,
   R`8 hours are two half-lives: $80 \times 2^{-2} = 20$. Plus the new wish: 21. Store (21, 18:00).`,
   R`To compare two songs, compute both for the same moment. The order of two songs that receive nothing never changes, because both shrink by the same factor.`,
   R`So the list needs no update for songs without events ✓ Only songs that receive wishes move.`]],
 ['p', R`<b>Somebody will push.</b> A trend list is an advertisement for free. A fan club with 3,000 members can wish at the same second. Count <b>different people</b>, not wishes (Unit 5), at most one per person and day. Give new accounts little weight. Look at the sources: a real trend comes from many towns and many ways, a pushed one from one corner. And let a human look before a name is shown to millions.`],
 ['trap', R`Dividing by a small number. “+900 percent!” for a song that went from 1 to 10. If you must divide, add a constant above and below: $\frac{10 + 50}{1 + 50} = 1.2$, but $\frac{4{,}000 + 50}{400 + 50} = 9$. The constant says: “Below about 50, I do not believe in growth.”`],
 ['ck', { k: 'num', q: R`A song is wished 100 times in this hour on average, and that number normally varies by 15. Now it is 190. How large is the surprise?`, a: 6, l: 'variations', hint: R`$(190 - 100) / 15$`, sol: R`$90 / 15 = 6$. By pure chance this is extremely rare. But with a million songs observed each hour, set the limit high, for example at 6 or 8, or chance will deliver a “trend” every hour.`, miss: [[1.9, R`That is the ratio. The surprise divides by the usual variation.`]] }],
 ['ck', { k: 'num', q: R`Half-life 2 hours. A song has the score 64 at 12:00 and receives nothing until 18:00, then 3 wishes at once. What is its score?`, a: 11, l: 'points', hint: R`Three half-lives.`, sol: R`$64 / 8 = 8$, plus 3 = 11.`, miss: [[8, R`Do not forget the three new wishes.`], [13.67, R`The score is halved every 2 hours. It is not divided by the number of hours.`]] }]
]},

{ id: 'l6', lv: 1, title: 'A fair handful', goal: 'Draw a fixed number of items from a stream of unknown length, with equal chances for all.', b: [
 ['p', R`Listeners also send voice messages. The moderator wants to play three of today’s messages, drawn fairly. Nobody knows in the morning how many will come. Keeping all of them to draw at midnight would work, but it needs a lot of storage. Can we draw while they arrive?`],
 ['p', R`“Take the first three” is unfair: early risers win. “Keep each one with a chance of 1 percent” gives an unknown number: perhaps 0, perhaps 40. We want exactly three, and at <i>every</i> moment they should be a fair choice from all messages so far.`],
 ['viz', 's10_basin', 'Press “One step” about ten times and read the die. Then run it. Do late messages have a worse chance to get in, or a better chance to stay?'],
 ['rule', 'The basin (reservoir sampling)', R`The basin has $k$ places. The first $k$ items take them.<br>
For item number $n$ after that: roll a die with $n$ sides. If it shows $1 \dots k$, the new item replaces the one in this place. Otherwise the new item is dropped.<br><br>
At every moment each of the $n$ items is in the basin with the same chance $k / n$.`],
 ['ex', 'Follow message 1 (k = 3)', R`What is its chance to be in the basin after five messages?`, [
   R`After three messages: surely in.`,
   R`Message 4 throws it out if the die with 4 sides shows exactly its place: chance ¼. It stays with ¾.`,
   R`Message 5: it stays with ⅘.`,
   R`Together $\frac34 \times \frac45 = \frac35$. And message 5 itself gets in with $\frac35$ ✓ Both the same.`]],
 ['p', R`The memory is $k$ messages and one number, however long the day is. The lab draws 3 of 10 for 20,000 days: each message should appear 6,000 times, and all ten lie between 5,874 and 6,196.`],
 ['p', R`What is it good for? For everything where a human or a slow program can look at only a few: messages for quality control, a few of the million log lines, test data that looks like real data. Also for estimates: 1,000 fair messages tell you quite well how many of all are in Spanish (Lesson 8).`],
 ['trap', R`Always <b>which</b> population? The basin draws fairly from the <i>messages</i>. Whoever sends 50 messages has 50 times the chance. If each <i>person</i> should have the same chance, draw persons first, and then one of their messages.`],
 ['ck', { k: 'num', q: R`A basin has 5 places. Item number 20 arrives. What is the chance that it enters?`, a: 0.25, l: 'chance', hint: R`$k / n$`, sol: R`$5 / 20 = 0.25$.`, miss: [[0.05, R`That is the chance for one particular place. There are five.`]] }],
 ['ck', { k: 'choice', q: R`At the end of the day the basin contains messages 12, 4,077 and 9,410 of 10,000. Which statement is right?`, o: [
   [R`Message 12 had a smaller chance, because it had to survive so many replacements`, false, R`It had a large chance to enter and a small one to survive. Message 9,410 the other way round. The product is equal.`],
   [R`Message 12 had the same chance as all others: 3 in 10,000`, true, R`That is exactly the promise of the method.`],
   [R`Something is wrong, since early messages should dominate`, false, R`They would dominate with “take the first three”.`]],
   hint: R`Entering and staying: what is the product?`, sol: R`$\frac{3}{12} \times \frac{12}{13} \times \frac{13}{14} \cdots \frac{9{,}999}{10{,}000} = \frac{3}{10{,}000}$.` }]
]},

{ id: 'l7', lv: 4, title: 'Why it is fair, and how to skip', goal: 'Prove the reservoir method, count its replacements, and jump over items that cannot win.', b: [
 ['p', R`Two questions remain. Is the promise true for every $n$? And must we really roll a die for each of a billion events, when nearly all of them lose?`],
 ['ex', 'The proof', R`Claim: after $n$ items, each of them is in the basin with the chance $k/n$. For $n = k$ it is true: all are in. Now suppose it is true for $n$.`, [
   R`Item $n + 1$ enters with the chance $\frac{k}{n+1}$, by construction ✓`,
   R`An older item is in the basin with $\frac{k}{n}$ (assumption). It is thrown out if the die shows its own place: chance $\frac{1}{n+1}$. So it stays with $\frac{n}{n+1}$.`,
   R`Together: $\frac{k}{n} \cdot \frac{n}{n+1} = \frac{k}{n+1}$ ✓ The same for all.`,
   R`So if it is right for $n$, it is right for $n + 1$, and so for every length.`]],
 ['p', R`Strictly, a fair draw promises more: not only each item, but each <b>group</b> of $k$ items must have the same chance. The same step proves it. (Choosing one random start and taking three neighbours would be fair for each item, but never for the group “1, 50, 99”.)`],
 ['p', R`<b>How often does something happen?</b> Item $n$ enters with $k/n$. Add this up: $k + \frac{k}{k+1} + \frac{k}{k+2} + \dots + \frac{k}{n} \approx k \,(1 + \ln\frac{n}{k})$.`],
 ['viz', 's10_skip', 'Ten places and a million messages: guess how many ever get in. Then a billion messages.'],
 ['rule', 'Skip', R`For $k = 10$ and $n = 1{,}000{,}000$, about 125 items ever enter. Between them, long rows of losers. So compute the <b>length of the row</b> with one random number, and read over it without rolling (Li’s Algorithm L, 1994).`],
 ['p', R`<pre class="code"><code>i = k - 1                  # the first k items are in
W = random() ** (1 / k)
while True:
    i += int(log(random()) / log(1 - W)) + 1
    if i &gt;= n: break
    basin[randrange(k)] = item[i]
    W *= random() ** (1 / k)</code></pre>`],
 ['p', R`What is $W$? Imagine that each item draws a ticket between 0 and 1, and the $k$ smallest tickets win. $W$ is the largest ticket in the basin, the limit that a newcomer must beat. A newcomer beats it with the chance $W$. So the number of losers before the next winner is that of a coin with the chance $W$, and one logarithm draws it. After each entry, the limit becomes smaller.`],
 ['p', R`Checked with 40,000 draws of 3 out of 10: every item came in 29.5 to 30.4 percent of the draws. And with a million items and $k = 10$, 125 entries on average. If the source can jump (a file with lines of equal length, a table with row numbers), you read 125 places and not a million. If it cannot jump, you still save the random numbers.`],
 ['trap', R`<code>ORDER BY random() LIMIT 1000</code> on a table with a billion rows. It is fair, and it draws a billion random numbers and pushes a billion rows through a heap. Most databases offer a sample by blocks (<code>TABLESAMPLE SYSTEM</code>). That is quick, but all rows of a chosen block come together, and neighbours in a block are often alike (same day, same customer). For estimates this is a much smaller sample than it seems.`],
 ['ck', { k: 'num', q: R`One place ($k = 1$), and 1,000,000 items. How many items sit in the place at some time, on average? ($\ln 1{,}000{,}000 = 13.8$, use $k(1 + \ln\frac{n}{k})$, 1 decimal place)`, a: 14.8, l: 'items', hint: R`$1 + 13.8$`, sol: R`About 14.8 (the exact sum $1 + \frac12 + \frac13 + \dots$ gives 14.4). In a million items the holder changes only about 13 times.`, miss: [[13.8, R`The first item enters as well: add 1.`]] }],
 ['ck', { k: 'choice', q: R`A program uses a die with $n$ sides, but by mistake $n$ starts again at 1 each hour, while the basin stays. What is wrong with the result?`, o: [
   [R`Nothing, because each hour is a fair draw`, false, R`Each hour the basin is filled completely with new items: at $n \le k$ everything enters.`],
   [R`Only messages of the last hour are left`, true, R`The first $k$ messages of the hour replace everything. The result is a fair draw from the last hour, not from the day.`],
   [R`Early messages of the day have too high a chance`, false, R`They have no chance at all.`]],
   hint: R`What happens to message number 1 of the new hour?`, sol: R`The number $n$ belongs to the state of the sample. Whoever restarts the program must store basin <b>and</b> $n$.` }]
]},

{ id: 'l8', lv: 3, title: 'What a sample can tell you', goal: 'Calculate the range of an estimate, and recognise what no sample of this size can show.', b: [
 ['p', R`An editor listens to 400 messages, drawn fairly from 90,000. In 80 of them, the volume is too low. “So 20 percent of all messages are too quiet.” How sure is that?`],
 ['rule', 'The range of a share', R`$$\text{typical error} = \sqrt{\frac{p(1-p)}{n}}, \qquad \text{range for 95 of 100 samples} \approx p \pm 1.96 \cdot \text{typical error}$$
$n$ is the size of the <b>sample</b>. How many messages there are in total does not matter, as long as the sample is a small part of it.`],
 ['viz', 's10_poll', 'Start with 400 messages and 20 percent. How many messages do you need to halve the range? Then set the share to 0.3 percent.'],
 ['ex', 'The editor’s numbers', R`$p = 0.2$, $n = 400$.`, [
   R`$\sqrt{0.2 \times 0.8 / 400} = \sqrt{0.0004} = 0.02$.`,
   R`Range: $20 \pm 3.9$ percent, so 16 to 24 percent.`,
   R`For ±1 percent he would need $(3.9)^2 \approx 15$ times as many: about 6,100 messages.`,
   R`With one message in 90,000 or in 90 million, the same 400 give the same range ✓`]],
 ['p', R`<b>Rare things.</b> Is a certain technical error in the messages? None of 1,000 has it. Does that mean it does not exist? If the share were 0.3 percent, the chance to see none would be $0.997^{1{,}000} = 5$ percent. So you can say: “With 95 percent confidence, less than $3/n = 0.3$ percent”. In 90,000 messages, that is still up to 270. A sample never proves zero.`],
 ['p', R`<b>Unequal groups.</b> 2 percent of the messages come from children, and the editor wants to know something about <i>them</i>. In 400 fair messages there are 8. Draw a separate sample in each group, for example 200 from children and 200 from adults. For a statement about all, give the groups their true weight again: $0.02 \times$ result of the children $+ \; 0.98 \times$ result of the adults. If you forget this, children count for one half.`],
 ['p', R`<b>Sampling by person.</b> You store 1 percent of all events. If each event decides alone, you have scraps: a wish here, the play somewhere else, never both. Instead let the person decide: keep all events with <code>hash(person) % 100 == 0</code>. Then 1 percent of the people are complete. You can count steps, days and returns per person. All services that use the same rule keep the <b>same</b> people, so their logs fit together.`],
 ['trap', R`A sample that is not drawn but <b>taken</b>: “the first 10,000 of today”, “those who answered”, “the logs that did not overflow”. The formula with $\sqrt{n}$ knows nothing about this. A biased sample of 10 million is worse than a fair one of 1,000, because its error does not shrink, and it looks so trustworthy.`],
 ['ck', { k: 'num', q: R`In a fair sample of 2,500 events, half have a property. What is the typical error of the share, in percentage points?`, a: 1, l: 'points', hint: R`$\sqrt{0.5 \times 0.5 / 2{,}500}$`, sol: R`$0.5 / 50 = 0.01$, so 1 point. The range for 95 of 100 samples is ±2 points.`, miss: [[2, R`That is the range (1.96 times). The question asks for the typical error.`]] }],
 ['ck', { k: 'choice', q: R`Service A keeps the events of all persons with <code>hash(person) % 100 == 0</code>, service B with <code>hash(person) % 10 == 0</code>, the same hash function. What can you join?`, o: [
   [R`Nothing, because the two shares, 1 percent and 10 percent, are different`, false, R`Whoever has the remainder 0 for 100 also has the remainder 0 for 10.`],
   [R`Everything that B keeps, 10 percent of the people`, false, R`A has only 1 percent of them.`],
   [R`The 1 percent that A keeps, completely, because B keeps them too`, true, R`Every multiple of 100 is a multiple of 10. The samples lie inside each other.`]],
   hint: R`Is a multiple of 100 also a multiple of 10?`, sol: R`This is why one common hash rule for the whole company is worth more than clever rules in each service.` }]
]},

{ id: 'l9', lv: 4, title: 'Heavier chances, and samples that can be joined', goal: 'Draw with weights, join samples from many machines, and compute honest sums from them.', b: [
 ['p', R`Two servers have each drawn one message fairly. Server A had 1 message, server B had 3. Now one of the two shall be played. Toss a coin? Then the only message of A wins in half of the cases, and each of B’s in one sixth. The lab measures 51 percent against 16 and 17. The sample forgot how many it stands for.`],
 ['p', R`The repair is the idea with the <b>tickets</b> from Lesson 7. Every message draws a random number between 0 and 1. The $k$ lowest tickets win. Each server keeps its lowest $k$ tickets <b>with the numbers on them</b>. To join: put them together and keep the lowest $k$.`],
 ['viz', 's10_tickets', 'Go through the three steps. Could a message that was dropped in step 2 have won in step 3?'],
 ['rule', 'Bottom-k', R`The $k$ lowest of all are the $k$ lowest among the $k$ lowest of each part. So nothing is lost, in any order and any tree of joins.<br><br>
If the ticket comes from a hash of the <b>event ID</b> and not from a die, a repeated event gets the same ticket, and the sample removes doubles by itself.`],
 ['p', R`<b>Weights.</b> Messages from members shall have five times the chance. Draw $u$ as before, but use the ticket
$$t = \frac{-\ln u}{w}$$
and again keep the lowest. With a larger weight $w$ the ticket becomes smaller. (The same as keeping the largest $u^{1/w}$, by Efraimidis and Spirakis, 2006.) For one place, the chance is exactly $w$ divided by the sum of all weights.`],
 ['ex', 'Why exactly the weight?', R`The ticket $t = -\ln u / w$ is above $x$ if $u \lt e^{-wx}$, so with the chance $e^{-wx}$.`, [
   R`Think of $x$ as a clock. Item $i$ “rings” in the next instant $dx$ with the chance $w_i \, dx$, whatever happened before.`,
   R`All items together ring with $(w_1 + w_2 + \dots)\, dx$.`,
   R`When the first one rings, it is item $i$ with the chance $\frac{w_i}{w_1 + w_2 + \dots}$ ✓`,
   R`After that the race goes on among the others: again in proportion to the weights that are left. In a simulation with weights 5, 1, 1, 1 the first one won 62.5 percent. Theory: 5 of 8.`]],
 ['viz', 's10_heavy', 'With one place, the bar reaches the purple line exactly. Set 3 places and a weight of 10. Why does the bar stay below the line?'],
 ['p', R`<b>Sums from the sample.</b> You keep $k$ purchases with chances by amount, and want the total of all purchases in Peru. Do not simply scale up. Keep one ticket more, the $(k+1)$-th lowest, and call it $\tau$. An item with weight $w$ was in the sample if its ticket was below $\tau$: chance $1 - e^{-w\tau}$. Let each item in the sample count as $\frac{w}{1 - e^{-w\tau}}$ and add up those from Peru. In 40,000 simulated samples with $k = 10$ from 62 items with the total 180, the average of the estimates was 180.1, and 50.0 for a group with the true sum 50. No tendency, for any group you think of <i>later</i>.`],
 ['trap', R`Building tickets from hashes with the same function for two purposes. If the sample keeps the persons with the lowest hash, and an experiment puts the persons with the lowest hash into group A, then your sample consists only of group A. Add a different word (a salt) for each purpose: <code>hash("sample-2026" + person)</code>.`],
 ['ck', { k: 'num', q: R`Four messages have the weights 6, 2, 1 and 1. One is drawn with the ticket method. What is the chance of the first one?`, a: 0.6, l: 'chance', hint: R`Weight divided by the sum of all weights.`, sol: R`$6 / 10 = 0.6$.` }],
 ['ck', { k: 'choice', q: R`Server A has kept 100 of its 5,000 events, server B 100 of its 500,000, both fairly, with a basin and <i>without</i> tickets. Can you still get a fair sample of 100 from all?`, o: [
   [R`No, the information is lost for ever`, false, R`It is there, if each server also remembers how many events it saw.`],
   [R`Yes: draw 50 items from each basin, since both basins have the same size`, false, R`Then events of A have a hundred times the chance.`],
   [R`Yes, with both totals: choose the server for each place in proportion to its events`, true, R`Draw 100 times: A with the chance 5,000 of 505,000, and so on, without putting back. Take a random unused item from that basin.`]],
   hint: R`What does a basin store besides its items?`, sol: R`About 1 place of 100 goes to A. The total $n$ belongs to every sample. Tickets are more comfortable, because they need no totals.` }]
]}
],
practice: [
 [1, R`A stream: K, L, K, M, K, L, N, K. Run Misra–Gries with 2 places by hand. What is in the places at the end, how many rounds were there, and what do you know about K for certain?`, R`Write the table after every letter.`, R`K → K1. L → K1 L1. K → K2 L1. M → crossing out: K1, L0 (free). K → K2. L → K2 L1. N → crossing out: K1, L free. K → K2. End: K 2, one place free, 2 rounds. K has between 2 and $2 + 2 = 4$ wishes (true: 4). $N/(c+1) = 8/3$, so at most 2 rounds are possible ✓ A song that has no place, such as L, has at most 2 (true: 2).`],
 [2, R`A provider of e-mail wants to know all senders with more than 0.1 percent of the 3 billion mails of a day. How many places does Misra–Gries need so that none is missed? How many so that the numbers are wrong by at most a tenth of the limit? What is the memory with 64 bytes per place?`, R`$1/(c+1) \le$ limit`, R`None missed: $c + 1 \ge 1{,}000$, so 999 places, 64 KB. Error at most a tenth of the limit: $N/(c+1) \le 0.0001 N$, so 9,999 places, 640 KB. Error then at most 300,000 mails, and the limit is 3 million. So a sender with a shown number of more than 3 million is surely above, and one with less than 2.7 million is surely below. Exact counting would need a line for each sender, perhaps 50 million.`],
 [2, R`Your colleague draws a “random” sample of customers like this: a random number between 1 and the largest customer number; if this number no longer exists, the next existing one. Why is this unfair, and to whom?`, R`Think of customer numbers 1, 2, 3, 50.`, R`Take the customer numbers 1, 2, 3 and 50. Customer 50 is chosen for all numbers from 4 to 50: in 47 of 50 cases. Whoever stands behind a gap inherits the chance of the whole gap. Gaps come from deleted accounts or reserved number ranges, so they are not random: perhaps the customers of a company that was bought. Repair: if the number does not exist, draw <i>again</i>. If there are too many gaps, use the lowest <code>hash(id + salt)</code>, or a reservoir over all customers.`],
 [2, R`Trend list, half-life of 6 hours. Song A gets 60 wishes per hour, all the time. Song B normally gets 0, then 1,000 wishes at 12:00. Which score does A settle at, and until when is B ahead?`, R`A steady flow of $r$ per hour with half-life $h$ gives about $r \cdot h / \ln 2$.`, R`A: $60 \times 6 / 0.693 \approx 519$. B: 1,000 at 12:00, then $1{,}000 \times 2^{-t/6}$. Equal at $2^{-t/6} = 0.519$, so $t = 6 \times \log_2(1/0.519) = 6 \times 0.946 = 5.7$ hours. B is ahead until about 17:40. With a half-life of 1 hour, A would stand at 87 and B would be ahead for 3.5 hours. The half-life decides how long a storm may rule.`],
 [3, R`“The top 100 search words of the month” is computed from the daily top 1,000 lists, because the raw data is gone. How can you say, for each word in the result, how wrong its number may be? Can a word of the true top 100 be missing?`, R`What does a list tell you about a word that is not in it?`, R`For each day, keep the number of place 1,000, call it $b_i$. A word missing on day $i$ had at most $b_i$. So its monthly number lies between (sum of its known days) and (that sum + the $b_i$ of the missing days). A word that is in no list has at most $\sum b_i$. If the lower end of place 100 is above $\sum b_i$ and above the upper ends of all others, the result is proven. Example: $b_i \approx 2{,}000$, 30 days: up to 60,000 hidden. If place 100 has 400,000, no unknown word can be missing. If the $b_i$ were not stored, the last number of each list is exactly this value, so the lists already contain it. For the future: store states (Misra–Gries or Space-Saving with 10,000 places), not lists.`],
 [3, R`An app samples 1 percent of the events to save money, each event by its own die. The team then computes: (a) the number of events per day, (b) the share of errors, (c) the number of different users per day, (d) the average number of events per user, (e) the share of users who come back the next day. Which of these can be computed correctly from the sample, and how?`, R`Is it a property of single events, or of a person?`, R`(a) Yes: times 100. (b) Yes: directly. (c) No: a user with 1 event appears with 1 percent, one with 500 events with 99 percent. “Users in the sample × 100” is far too high, and without scaling it is too low. (d) No: users with few events are mostly invisible. (e) No, and it is badly wrong: to be seen on both days, a user needs luck twice, so the share looks much smaller. Repair: sample by <code>hash(user)</code>. Then (c) × 100, (d) and (e) directly, all without tendency. (a) and (b) still work, but with a larger range, because the events of one user belong together. A strong answer names this price.`],
 [4, R`Prove for Space-Saving with $s$ places: (i) the smallest number in the table is at most $N/s$, and (ii) every key with a true number greater than this smallest number is in the table.`, R`(i) What is the sum of all numbers? (ii) What happens to a key when it is thrown out?`, R`(i) Every event raises exactly one number by 1 (the takeover also continues with +1). So the sum of all $s$ numbers is $N$ (once the table is full), and the smallest is at most the average $N/s$ ✓<br>(ii) Let $m$ be the smallest number now. It never falls: numbers only grow, and a takeover raises the smallest place. Suppose key $x$ is <i>not</i> in the table. Either it never came (true number 0), or it was thrown out at some moment with a shown number $q$ equal to the smallest number at that time, so $q \le m$. Shown numbers are never too low (when $x$ entered, it got a number at least as large as all its earlier events: these were at most the smallest number of that moment, by the same argument). So its true number is at most $q \le m$. Turned around: true number $> m$ means that $x$ is in the table ✓ Together: every key above $N/s$ is found.`],
 [4, R`Show that joining two bottom-k samples gives the same result as one bottom-k sample of all the data, if the tickets are computed from the event IDs. What exactly changes if the same event was seen by both machines? What if the tickets come from dice?`, R`Sets, and the k smallest elements of a union.`, R`Let $A$ and $B$ be the sets of tickets. Let $t$ be among the $k$ smallest of $A \cup B$, and say $t \in A$. Fewer than $k$ tickets of $A \cup B$ are smaller, so also fewer than $k$ of $A$. So $t$ is among the $k$ smallest of $A$, and was sent. All $k$ winners were therefore sent, and among the sent ones they are again the smallest ✓<br>Same event on both machines, ticket from the ID: both have the same number. As a <i>set</i>, the union contains it once. The program must compare IDs and drop the double; then the result is the sample of the <b>different</b> events. (With $k$ and the $k$-th smallest ticket one can even estimate how many different ones there are: that is the KMV sketch of Unit 5.)<br>With dice, the same event has two tickets. It has two chances and can appear twice in the sample. So the result is a fair sample of the deliveries, not of the events.`],
 [4, R`Every minute a monitoring system draws 100 of about 2 million requests, to store them completely. Errors are 0.01 percent of the requests, and very slow ones 0.1 percent. The team complains: “We never find an example of an error.” Design a sampling that always contains some, but from which you can still estimate the true shares. Include the storage and the case that errors suddenly rise to 30 percent.`, R`Several basins, and remember what each stands for.`, R`Expected errors in the fair sample: $100 \times 0.0001 = 0.01$ per minute, one in 100 minutes. Design: three classes with separate basins: error (40 places), slow (30), ordinary (30). A request belongs to the first class that fits. For each basin store the <b>number of requests that went past it</b> in this minute. Then: errors ≈ 200 per minute, 40 of them kept, each stands for 5. Slow: 2,000, 30 kept, each stands for 67. Ordinary: 2 million, each stands for 67,000. The shares are known exactly from the counters anyway; the examples are weighted by “passed ÷ kept” for any other question (which version, which country).<br>When errors rise to 30 percent: 600,000 errors go past the basin, it still keeps 40. The storage does not grow, exactly when the system is under stress. A rule such as “store all errors” would now write 600,000 requests per minute and make the breakdown worse.<br>Joining over many servers: tickets for each class. And let the ticket depend on the trace ID, so that all services keep the <i>same</i> requests (Workbook 14). The class must then be known at the end of the request, so the decision is made at the end; until then the data waits in memory. That is the price of keeping by result and not by chance.`]
] });
}
