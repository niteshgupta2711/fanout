{
COURSE.push({ id: 'c8', num: '8', title: 'Putting it together', blurb: 'You know the parts. Now you choose among them: for one heart, for a race that three million people follow, and for a small red number. Two complete designs wait for you, and at the end one page that you should know by heart.', lessons: [

{ id: 'l1', lv: 2, title: 'One tap, eight consequences', goal: 'Divide the consequences of an action into “before the answer”, “later but surely” and “may be lost”.', b: [
 ['p', R`Mia taps the heart under Tom’s photo. A row is stored, the number under the photo changes, Tom gets an entry in his list, his laptop shows a red number, his phone buzzes, a small heart flies over the screens of others, and Mia’s feed learns something about her taste. Which of these must be finished before Mia’s heart becomes red?`],
 ['p', R`If you wait for all of them, each must work. Suppose there are nine steps and each one works in 99.9% of the cases. Then all nine work in $0.999^9 = 99.1\%$. So 9 of 1,000 hearts fail, and mostly because of something that Mia does not care about.`],
 ['viz', 's11_tap', 'Sort the eight consequences. Ask for each one: if it were lost, who would notice, and could it be found out again?'],
 ['rule', 'Three classes', R`<b>Fact:</b> stored in one transaction, before the answer. As little as possible.<br>
<b>Consequence:</b> goes through the outbox (Workbook 08). May be late, may run twice, must not be lost.<br>
<b>Hint:</b> sent once, without a guarantee. This is allowed only if the receiver can <b>ask</b> for the truth at any time.`],
 ['an', R`A wedding. The signature in the book is the fact. The letters to the offices are the consequences: they may take a week, but each must arrive. The honking cars are hints.`],
 ['ex', 'What does this do for the speed?', R`Storing takes 5 ms. The count takes 8 ms, Tom’s entry 12 ms, the message to his phone 60 ms, the rest together 15 ms.`, [
   R`All before the answer: $5 + 8 + 12 + 60 + 15 = 100$ ms, and an outage at the phone maker stops all hearts.`,
   R`Only the fact with the outbox line: 5 ms.`,
   R`The other 95 ms of work are still done, but Mia does not wait for them.`,
   R`Check with the bad day: the phone maker is down for an hour. Hearts work, entries work, only the buzzing is missing ✓`]],
 ['trap', R`Sending the hint <b>before</b> the fact is stored, because it looks so quick. The laptop shows “1 new”, Tom opens the list, and it is empty. Or the transaction fails, and he was told about a heart that never existed. First the fact, then the consequence, then the hint.`],
 ['ck', { k: 'choice', q: R`The open line to Tom’s laptop breaks at exactly the moment when the hint “newest number 58” is sent. What must happen so that nothing is missing for ever?`, o: [
   [R`The server repeats the hint until the laptop confirms it`, false, R`Possible, but then the server must keep a list of unconfirmed hints for millions of devices.`],
   [R`After reconnecting, the laptop asks for the newest number`, true, R`One question after each reconnect replaces all guarantees for hints.`],
   [R`The hint must be stored in the outbox`, false, R`The entry itself is already stored. The hint only says that somebody should look.`]],
   hint: R`Where does the truth lie?`, sol: R`In the activity list. The hint is only a reason to look earlier.` }],
 ['ck', { k: 'num', q: R`An action has 6 steps, and each works in 99.5% of the cases, independently. All must work before the answer. In what percentage of the cases does the action <b>fail</b>? (1 decimal)`, a: 3, l: '%', hint: R`$1 - 0.995^6$`, sol: R`$0.995^6 = 0.9704$, so 3.0% fail. With only one step before the answer: 0.5%.` }]
]},

{ id: 'l2', lv: 3, title: 'A ticker has two orders', goal: 'Keep the place in the story and the number of the change apart.', b: [
 ['p', R`Trailmates reports live from a race over the mountains. Editors stand at the huts and write short entries. At noon, an editor corrects an entry of the morning: not only Noor was leading at kilometre 20, but Noor and Oskar together. On the page, this old sentence suddenly stands at the very top. Readers write: “They are at kilometre 20 <b>again</b>?”`],
 ['viz', 's11_orders', 'Go to step 5 and compare the three orders. Then go to step 6. Which order survives both events?'],
 ['rule', 'Two numbers, two jobs', R`<b>Place:</b> where does this belong in the story? Here: the kilometre, and for equal kilometres the number of the entry. The editor gives it. A correction of the text does not change it.<br>
<b>Change number:</b> what has the reader missed? It grows by one with each new entry, correction or removal. The database gives it.<br><br>
Sort the page by place. Ask for news by change number.`],
 ['p', R`You know both already from Unit 3: the chat had the number in the room, and the time of writing that was only shown. What is new is the <b>correction</b>. In a chat, a message is mostly only added. In a ticker, a finished entry gets a new version, and all readers who have it on the screen must replace it <b>in its place</b>.`],
 ['ex', 'What does a returning reader get?', R`A reader has loaded everything up to change number 4. Then come 5 (correction of kilometre 20) and 6 (late entry, kilometre 28).`, [
   R`He asks: “changes since 4”. Answer: (5: entry 2, version 2, new text), (6: entry 5, version 1, kilometre 28).`,
   R`Entry 2 he already has in version 1. $2 \gt 1$: replace it where it stands.`,
   R`Entry 5 he does not have. Sort it in between 20 and 35.`,
   R`If he had asked “entries newer than kilometre 42”, he would have got <b>nothing</b>, and both would be missing without anybody noticing ✓`]],
 ['p', R`<b>The newest page as a whole.</b> For most readers it is simpler: they always get the complete page with the newest 20 entries, together with the change number that it contains. If somebody misses three rounds, the fourth repairs everything. No list of changes, no gaps. Only those who have scrolled back need “changes since”.`],
 ['p', R`<b>Two editors at the same entry.</b> Both see version 1 and correct it. Without a check, the second one overwrites the first, unseen. So a correction says: “I am changing version 1”. If version 2 already exists, the server refuses and shows it (Workbook 02). The second editor reads and decides. No program can do that for him.`],
 ['trap', R`An old page that wins. Worker A reads the entries (up to change 90) and is then stuck for a moment. Worker B builds the page with 91 and stores it. Now A wakes up and stores 90. So: store only if your number is larger. And if the cache was just emptied and there is nothing to compare with? Then A’s old page gets in. Let the worker look at the newest change number in the database again before storing into an empty place, and give the page a short life. Then such a mistake heals within seconds.`],
 ['ck', { k: 'num', q: R`The page shows the largest kilometre at the top. There are entries for 12, 30 and 41. Then the text of the one for 12 is corrected, and a late one for kilometre 25 arrives. At which position from the top does the late one stand?`, a: 3, l: '', hint: R`Sort by place. Does the correction change a place?`, sol: R`41, 30, 25, 12. The correction moves nothing.` }],
 ['ck', { k: 'choice', q: R`A reader scrolls back and has 60 entries on the screen. How does he learn that the 45th was corrected?`, o: [
   [R`From the page with the newest 20 entries`, false, R`The 45th is not in it.`],
   [R`He asks for all changes since the change number that he has, and replaces by entry and version`, true, R`The list of changes is sorted by time of the change, not by place in the story.`],
   [R`He asks for all entries older than the oldest on his screen`, false, R`That is the way to page back. It never comes past the 45th again.`]],
   hint: R`Two cursors: one for the story, one for the changes.`, sol: R`“Before kilometre 35” leads backwards through the story. “Since change 57” leads forwards through what has happened.` }]
]},

{ id: 'l3', lv: 3, title: 'Three million readers, one sentence', goal: 'Compute why copies near the readers make the number of readers unimportant, and when open lines are worth it.', b: [
 ['p', R`At the finish, 3 million people read the ticker. After Units 1 to 3 your hand goes to the open line: 3 million lines, at 60,000 per server. That is 50 servers, storms at each hiccup, a slow deploy. Before you begin, ask one question: <b>do they all see the same?</b>`],
 ['p', R`Yes. And this changes everything. If all see the same page, the page can be copied. A CDN keeps it in 300 places near the readers. Everybody asks there every 15 seconds: “anything new?”`],
 ['viz', 's11_crowd', 'Move the readers from 0.1 to 5 million and watch the second line of the table. Then find out what a shorter interval costs, and whom.'],
 ['rule', 'What reaches your own service', R`$$\text{questions per second} \le \frac{\text{places} \times \text{versions of the page}}{\text{lifetime of a copy in seconds}}$$
The number of <b>readers</b> is not in it.<br><br>
Condition: when a copy has expired, each place sends only <b>one</b> question and lets the others wait or gives them the old copy (Workbook 05).`],
 ['ex', 'The finish', R`3 million readers, every 15 s; copies live 2 s; 300 places, 5 languages; a new entry every 40 s.`, [
   R`At the CDN: $3{,}000{,}000 / 15 = 200{,}000$ questions per second.`,
   R`At your service: $300 \times 5 / 2 = 750$ per second at most. One machine.`,
   R`Data: in 15 of 40 seconds, 37.5% of the questions meet a new page (3 KB). The rest gets “nothing new” (200 bytes): together 250 MB/s.`,
   R`Delay: worker 0.3 s, plus 0 to 2 s for the copy, plus 0 to 15 s until the next question. On average $0.3 + 1 + 7.5 = 8.8$ s, at most 17.3 s ✓`]],
 ['p', R`<b>When are open lines better?</b> If 15 seconds are too long: a game with bets, an auction, a chat. If each person sees something different. Or if events are rare and must arrive quickly: with one entry per hour, 3 million people ask 240 times for nothing. For our ticker, the asking costs little, because the answers come from copies, and because nothing has to be remembered per reader. No line, no storm, no resume. Whoever asks again gets the whole page.`],
 ['p', R`<b>Details that decide.</b> Add some chance to the 15 seconds, otherwise all ask at the same moment after an outage. Ask less often when the window is in the background. After an error, wait longer each time (Unit 2). And let the <b>server</b> give the interval in its answer: “ask again in 15 s”. On a bad day you change it to 60, for everybody, without a new version of the app.`],
 ['trap', R`Putting something personal into the shared page. “Hello Ida, 3 new messages” in the head of the page, and the CDN shows Ida’s name to 10,000 people. Shared pages contain only what everybody may see. Personal things come from a second question that is never copied: <code>Cache-Control: private</code>, or better <code>no-store</code>.`],
 ['ck', { k: 'num', q: R`A page exists in 4 versions. The CDN has 200 places, and copies live 5 seconds. How many questions per second reach your service at most?`, a: 160, l: 'per second', hint: R`Places × versions ÷ lifetime.`, sol: R`$200 \times 4 / 5 = 160$, with one reader or with ten million.` }],
 ['ck', { k: 'choice', q: R`Readers want to see new entries sooner. Now: a copy lives 2 s, asking every 15 s. What helps most?`, o: [
   [R`Copies live only 1 second`, false, R`This saves half a second on average and doubles the questions at your own service.`],
   [R`Asking every 8 seconds`, true, R`On average 3.5 seconds less. It costs only at the CDN, which is made for it.`],
   [R`A faster database for the worker`, false, R`The worker needs 0.3 of 8.8 seconds.`]],
   hint: R`Which of the three parts of the delay is the largest?`, sol: R`Average delay = 0.3 + 2/2 + 15/2. Begin with the largest term.` }]
]},

{ id: 'l4', lv: 3, title: 'What do you watch at night?', goal: 'Measure what a reader notices, and not only what a server notices.', b: [
 ['p', R`The night of the race. All servers answer in 5 milliseconds, the processors are at 20%, there are no errors. The screens on the wall are green. And the page is 20 minutes old. The worker that builds it hangs, and the copies serve the old page, very quickly.`],
 ['viz', 's11_late', 'Leave the worker at 0.3 seconds and read the percentage. Then let it fall behind by 8 seconds. Would a server notice this?'],
 ['rule', 'Measure from “saved” to “visible”', R`The most important number of a live system is the time between the moment in which the fact was <b>saved</b> and the moment in which another person <b>can see it</b>.<br><br>
Measure it from outside, on the same way that a reader takes, and look at the slowest 1%, not at the average.`],
 ['p', R`<b>How do you measure the age correctly?</b> The first idea: “now minus time of the newest entry on the page”. During a quiet hour this grows to 60 minutes, although everything works. Better: compare the change number of the page with that of the database. If they are equal, the delay is zero, however old the last entry is. If the page lacks something, take the <b>oldest change that is missing</b>: how long ago was it saved?`],
 ['ex', 'Three moments', R`The database has the changes 811 (14:00:00), 812 (14:20:00) and 813 (14:20:50). It is 14:21:00.`, [
   R`The page has 813. Nothing is missing: delay 0 s.`,
   R`The page has 811. Missing: 812 and 813. The oldest missing one is from 14:20:00: delay 60 s. Alarm.`,
   R`“Now minus newest entry” gives $14{:}21{:}00 - 14{:}00{:}00 = 21$ minutes for the same page. Wrong, and at 14:19 it would have been 19 minutes without any error.`,
   R`The same calculation is right for the feed (oldest undelivered post), the badge (oldest waiting event) and a copy of the database (oldest missing change) ✓`]],
 ['p', R`<b>The test person.</b> Every minute, a program writes an entry into a hidden test race and reads the public page like a normal reader, from three countries. It needs no traffic to work, it finds broken certificates, wrong CDN rules and hanging workers, and it calls you before the readers do.`],
 ['p', R`<table class="t"><thead><tr><th>Watch this</th><th>It tells you</th><th>Unit</th></tr></thead><tbody>
<tr><td>open lines per server, new lines per second</td><td>a storm begins</td><td>2</td></tr>
<tr><td>lines closed because the reader was too slow</td><td>bad networks, or messages that are too large</td><td>2</td></tr>
<tr><td>share of resumes that end with “load everything”</td><td>the stored history is too short</td><td>3</td></tr>
<tr><td>difference found by the nightly recount</td><td>an event is lost or counted twice</td><td>5</td></tr>
<tr><td>age of the oldest post not yet delivered</td><td>the feed is late</td><td>7</td></tr>
<tr><td>share of candidates that the check drops</td><td>lists are not cleaned, or many blocks</td><td>7</td></tr>
<tr><td>saved until visible, slowest 1%, from outside</td><td>what readers feel</td><td>8</td></tr></tbody></table>`],
 ['trap', R`An alarm for everything. If the phone rings ten times per night, the eleventh call is ignored, and it is the real one. Wake somebody only for what a reader notices and what a person must repair now. The rest can wait on a list until morning.`],
 ['ck', { k: 'num', q: R`The database has change 90 (saved at 10:00:00), 91 (10:04:10) and 92 (10:04:40). The public page contains 90. It is 10:05:00. By how many seconds is the page behind?`, a: 50, l: 's', hint: R`Which is the oldest change that is missing?`, sol: R`91 is missing since 10:04:10. Until 10:05:00 that is 50 s.`, miss: [[300, R`Change 90 is on the page. It is old, but it is not missing.`], [20, R`That is the newest missing one. Readers have been waiting for 91 longer.`]] }],
 ['ck', { k: 'choice', q: R`Worker delay 0.3 s, copy 2 s, asking every 15 s. The worker now needs 8 s in place of 0.3 s. Which measurement shows it?`, o: [
   [R`The answer time of the web servers`, false, R`They deliver a finished page. It is just as quick if the page is old.`],
   [R`The number of errors`, false, R`Nobody gets an error.`],
   [R`The time from “saved” to “on the public page”`, true, R`It rises by 7.7 s for everybody, and about a quarter of the readers miss the promise of 20 s.`]],
   hint: R`Who notices a page that is correct, quick and old?`, sol: R`Only a measurement that knows when the fact was saved.` }]
]},

{ id: 'l5', lv: 4, title: 'Design: the ticker of a mountain race', goal: 'Do a complete design in 50 minutes, and compare it step by step.', b: [
 ['p', R`Now you do the whole thing. Take paper, set a clock, and write your own answer to each step before you open the model answer. Two sentences of your own are worth more than two pages that you only read.`],
 ['p', R`How to use the exercise: read the task twice. In each step, first write the numbers, then the decision, then the sentence “this would change if …”. After the step, compare with the list of points. Missing points are not mistakes. They are the lessons that you should open again.`],
 ['viz', 's11_live', 'Work through the six steps. Do not open the model answer before you have written something.'],
 ['rule', 'Four sentences that carry this design', R`<b>1.</b> All readers see the same, so the page can be copied.<br>
<b>2.</b> The place in the story and the number of the change are two things.<br>
<b>3.</b> A whole page repairs what a single hint has lost.<br>
<b>4.</b> The measurement that counts goes from “saved” to “visible”.`],
 ['trap', R`Beginning with the open lines, because this workbook has spent three units on them. A good designer knows the powerful tool <b>and</b> the case in which it is not needed. In an interview, too: say aloud why you do not use it, and what would change your mind.`],
 ['ck', { k: 'choice', q: R`An entry is corrected from version 1 to version 2. The French translation was made from version 1. What should the French page do?`, o: [
   [R`Keep the French text without any sign until the translator notices it`, false, R`Then the mistake lives on in four languages, and nobody knows it.`],
   [R`Show the French text with the sign “is being corrected”, because the translation says from which version it was made`, true, R`The stored origin makes the difference visible, for the reader and for the translators’ to-do list.`],
   [R`Delete the French entry at once`, false, R`A hole in the story, although most of the sentence is still right.`]],
   hint: R`A translation is a picture of something. Of which version?`, sol: R`Every derived thing should know from which state it was made: pages, counts, lists, and translations as well.` }],
 ['ck', { k: 'num', q: R`Every reader gets one new page of 4 KB per new entry. 2 million readers, one entry every 20 seconds. How many MB per second does the CDN send for new pages on average?`, a: 400, l: 'MB/s', hint: R`Bytes per entry ÷ 20 s.`, sol: R`$2{,}000{,}000 \times 4\,\text{KB} = 8$ GB per entry. Divided by 20 s: 400 MB/s, that is 3.2 Gbit/s.` }]
]},

{ id: 'l6', lv: 4, title: 'Design: the list and its red number', goal: 'Design a system in which each event has one receiver, and in which “seen” must be right on three devices.', b: [
 ['p', R`The second design looks smaller. A list and a number. It is the part of an app that people complain about most, because everybody can check it: a bell that says 1, and an empty list behind it.`],
 ['p', R`Compare it with the feed before you begin. There, one post goes to many, and nobody notices if it comes 30 seconds late. Here, each event goes to <b>one</b> person, and she is waiting for it. So the questions are different: grouping, seeing, several devices, the locked phone.`],
 ['viz', 's11_red', 'Six steps. In the first one, write a single sentence that says what the number means. All else follows from it.'],
 ['rule', 'Four sentences that carry this design', R`<b>1.</b> The number is computed from the entries and a mark. It is never set.<br>
<b>2.</b> The mark says up to where, and it only grows.<br>
<b>3.</b> Hints and push messages may be lost. The list may not.<br>
<b>4.</b> The number and the list go through the same check.`],
 ['trap', R`The number that is born again. The inbox of a person was lost and built anew, and its numbers begin at 1. The mark is stored somewhere else and says 900. From now on nothing is new, for months. Nobody reports an error, since a <b>missing</b> signal is not visible. Whenever two values are compared, they must be lost together or survive together.`],
 ['ck', { k: 'choice', q: R`Oskar writes a comment under Ida’s photo, and Ida blocks him before she opens the list. The bell shows 1, the list is empty. Which repair is right?`, o: [
   [R`The bell counts only after the same check that the list uses, at least for the newest 100 entries`, true, R`One rule for both. Then they cannot contradict each other.`],
   [R`The list also shows entries of blocked people, but in grey`, false, R`Then the block is worth little.`],
   [R`When somebody is blocked, reduce the bell by one`, false, R`By one? Perhaps he had written five times, or she had already seen it. This leads back to counters that drift.`]],
   hint: R`Two numbers come from two rules. How do they become one?`, sol: R`Whatever two places show about the same thing must come from one function.` }],
 ['ck', { k: 'num', q: R`The workers stand still for 10 minutes. 6,000 events per second arrive. Afterwards they can process 16,000 per second. After how many seconds is the backlog gone?`, a: 360, l: 's', hint: R`Backlog ÷ (speed − new events).`, sol: R`$6{,}000 \times 600 = 3.6$ million. $3{,}600{,}000 / 10{,}000 = 360$ s.` }]
]},

{ id: 'l7', lv: 2, title: 'Know this cold', goal: 'Recall the ideas, numbers and decisions of this workbook without looking.', b: [
 ['p', R`Cover the right side of the table and answer aloud. What you miss, look up in its unit, and come back tomorrow. If you remember only one sentence, take this one: <b>store the truth with a number, send hints quickly, and let everybody ask for what is missing.</b>`],
 ['rule', 'The ideas', R`<table class="t"><thead><tr><th>Question</th><th>Answer</th><th>Unit</th></tr></thead><tbody>
<tr><td>Polling, SSE or WebSocket?</td><td>rare or shared: ask. Server speaks: SSE. Both speak often: WebSocket</td><td>1</td></tr>
<tr><td>What do you lose without HTTP?</td><td>matching answers, status, retries, limits, login per request</td><td>1</td></tr>
<tr><td>What does a silent line cost?</td><td>memory, a file number, heartbeats, and a place in the storm</td><td>2</td></tr>
<tr><td>How do you avoid the storm?</td><td>chance in the waiting, longer pauses, a limit at the door, slow draining</td><td>2</td></tr>
<tr><td>What about a slow reader?</td><td>a limited queue: join, drop, or close the line</td><td>2</td></tr>
<tr><td>How does a message find the right server?</td><td>servers subscribe to rooms, messages go through a middle layer</td><td>3</td></tr>
<tr><td>How is a gap noticed?</td><td>a number per room, given when saving</td><td>3</td></tr>
<tr><td>State plus changes?</td><td>subscribe first, then load the state, then drop old numbers</td><td>3</td></tr>
<tr><td>Why is presence expensive?</td><td>members × members</td><td>3</td></tr>
<tr><td>A follow on two shards?</td><td>one fact, the second side as a consequence with a version</td><td>4</td></tr>
<tr><td>A removed person and a new photo?</td><td>check with a permission at least as new as the photo</td><td>4</td></tr>
<tr><td>A heart?</td><td>“set to on”, one row per person, the count as a picture</td><td>5</td></tr>
<tr><td>Unread?</td><td>newest number above a mark that only grows</td><td>5</td></tr>
<tr><td>Two equal words?</td><td>one form, case folding, key and label apart</td><td>6</td></tr>
<tr><td>A point in a photo?</td><td>fractions of the original, computed when drawing</td><td>6</td></tr>
<tr><td>Prepare or collect?</td><td>compare openings with posts for each pair. Stars: burst, idle readers, shared list</td><td>7</td></tr>
<tr><td>Deleted or blocked?</td><td>the list proposes, the check decides</td><td>7</td></tr>
<tr><td>Next page?</td><td>by time: “after this one”. By points: freeze, or leave out what was seen</td><td>7</td></tr>
<tr><td>Millions of readers, one page?</td><td>copies near them. Your load depends on the copies</td><td>8</td></tr></tbody></table>`],
 ['rule', 'Numbers and formulas', R`<table class="t"><thead><tr><th>What</th><th>Value</th></tr></thead><tbody>
<tr><td>Polling load</td><td>people ÷ interval</td></tr>
<tr><td>Average delay with polling</td><td>half the interval</td></tr>
<tr><td>Small WebSocket frame, server to client</td><td>2 bytes of head (client to server: 6)</td></tr>
<tr><td>Fan-out in a room</td><td>messages × members</td></tr>
<tr><td>Presence with $n$ people</td><td>$n \cdot (n - 1)$ messages if all come once</td></tr>
<tr><td>Prepare, for one pair</td><td>$p \cdot w \lt r \cdot q$. Followers cancel out</td></tr>
<tr><td>Limit for stars</td><td>accepted delay × writes per second</td></tr>
<tr><td>Catching up</td><td>backlog ÷ (speed − new per second)</td></tr>
<tr><td>Full page of 20, 80% visible</td><td>25 candidates: 62%, 32 candidates: 99%</td></tr>
<tr><td>Place in a box</td><td>offset + fraction × scale × size</td></tr>
<tr><td>Turn to the right</td><td>$(u, v) \to (1 - v, u)$</td></tr>
<tr><td>Load behind a CDN</td><td>places × versions ÷ lifetime</td></tr></tbody></table>`],
 ['rule', 'Say no to these', R`• “Sent” as a proof of “received”, or “received” as a proof of “read”.<br>
• Sorting by the clock of a phone.<br>
• Reconnecting at once, all together, without chance.<br>
• “Switch the heart” as an instruction. “Set the counter to zero” as well.<br>
• Copying posts into a million lists.<br>
• “Skip 20” in a list that moves.<br>
• A permission check only when the list is written.<br>
• Open lines, because they are modern, for a page that all see alike.`],
 ['viz', 's11_final', 'Take five features of an app that you use every day, and send each of them through this tree.'],
 ['p', R`<b>You are done when you can …</b>`],
 ['p', R`<ol><li>choose between polling, long polling, SSE and WebSocket for a given product, and give the numbers.</li><li>name the parts of a WebSocket frame, and say why the client masks its data.</li><li>compute how many lines one server carries, and which limit comes first.</li><li>explain why 600,000 phones come back in waves, and flatten the wave.</li><li>design resuming after a tunnel, including the case in which the history is too short.</li><li>show the hole between “load the state” and “subscribe”, and close it.</li><li>model follows, blocks and requests, with indexes for each screen, on two shards.</li><li>build a like button that survives double taps, retries and two devices.</li><li>define an unread number in one sentence, and clear only what was seen.</li><li>carry a tag on a face through resizing, margins, turning and cropping.</li><li>derive when a feed is prepared and when it is collected, and why stars are different.</li><li>page through a feed that grows, and through one whose order changes.</li><li>keep deleted and private posts off the page without touching a million lists.</li><li>serve a live page to millions with one small service, and say how old it may be.</li><li>name the one measurement that finds a quick, correct and old page.</li></ol>`],
 ['p', R`Where next? Workbook 12 takes the ranking apart that was only a box here, and adds places on a map. Workbook 13 shows how photos and videos get in and out. And Workbook 16 puts it all into the complete design of a chat and of a social feed. You bring the parts with you.`],
 ['ck', { k: 'choice', q: R`Which sentence describes the common idea of resuming a chat, a badge that only grows, and a follow with a version?`, o: [
   [R`All three send every message until it is confirmed`, false, R`That is delivery. None of the three needs it for being right.`],
   [R`All three compare numbers that only grow, so that late and doubled messages do no harm`, true, R`Number in the room, mark in the inbox, version of the follow.`],
   [R`All three store the time of the last change and take the latest`, false, R`Clocks differ and can go backwards. Numbers from one place do not.`]],
   hint: R`What makes an old message harmless in each case?`, sol: R`“Is this newer than what I have?” This question replaces the order of delivery.` }]
]}
],
practice: [
 [1, R`A library app: somebody waits for a book, and now it is back. Go through the tree of the last lesson. What do you store, what do you send, and what happens if the phone is off for two days?`, R`One person. Is the app open?`, R`One receiver. Store the fact first: “book 77 is held for Ida until Friday”, and an entry in her activity list. If the app is open: a hint over the line, or simply shown at the next question. If not: a push message.<br>Phone off for two days: the push message may be lost or come late. The entry is in the list when she opens the app. Because a deadline depends on it, send an e-mail as well.<br>A WebSocket only for this would be nonsense: one event per week.`],
 [1, R`Explain to a friend in five sentences why a ticker for 3 million readers does not need 50 servers with open lines.`, R`All see the same. What does a copy cost?`, R`Example: “All readers see the same page. So we make it once and put copies of it in 300 places around the world. The phones ask the nearest place every 15 seconds. Each place asks us only every 2 seconds, however many phones stand in front of it. So a few hundred questions per second reach us, and the news is on average 9 seconds old, which nobody notices in a race of 14 hours.”<br>A strong answer adds: “If it were a bet, I would decide differently.”`],
 [2, R`A results page: 800,000 readers, asking every 20 s, 150 places, 2 languages, copies live 3 s, the worker needs 0.5 s. Compute: questions per second at the CDN and at your service, average and largest delay. Then the average delay when the interval is 10 s.`, R`$0.5 + 3/2 + 20/2$`, R`CDN: $800{,}000 / 20 = 40{,}000$ per second. Your service: at most $150 \times 2 / 3 = 100$ per second.<br>Average: $0.5 + 1.5 + 10 = 12$ s. At most: $0.5 + 3 + 20 = 23.5$ s.<br>With 10 s: $0.5 + 1.5 + 5 = 7$ s on average, 80,000 per second at the CDN. For your service nothing changes.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def rebuild(race):
    entries = db.newest_entries(race, 20)
    number = db.latest_change(race)
    cache.set(race, (number, entries))</code></pre> Two workers call this at the same time, and entries are written all the while. Find three mistakes, and say how each is seen by a reader.`, R`Two separate reads. No comparison. And an empty cache?`, R`<b>1. Two reads, two moments.</b> Between them, change 91 is saved. The page contains the entries up to 90 but says 91. A reader with number 91 asks “changes since 91” and never gets 91. Read both in one consistent snapshot, or read the number <b>first</b>: then a page may contain more than it says, and doubles are harmless because of the versions.<br><b>2. No comparison.</b> The slower worker overwrites a newer page with an older one. The entry appears and disappears again. Store only if the number is larger, in one atomic step.<br><b>3. The empty cache.</b> After a restart there is nothing to compare, and a stuck worker can store an old page. Look at the database again, and give the page a short life.<br>Also missing: an expiry time. With it, any wrong page would heal by itself after some seconds.`],
 [2, R`Your report says: “99% of our answers come within 40 ms, 99.99% without an error”. At the same time readers complain that the ticker was silent for 25 minutes. Can both be true? What would you add to the report?`, R`What does the answer time measure?`, R`Yes. The copies answered quickly and without errors, with an old page. The report measures the <b>transport</b>, not the <b>content</b>.<br>Add: the time from “saved” to “on the public page” (slowest 1%), measured from outside, and the longest period in which the page lacked at least one saved change. And a promise for it: “99% of the changes are visible within 20 s”.<br>Weak: “now minus the newest entry”, since it raises an alarm in every quiet hour.`],
 [3, R`A colleague writes in his design: “(1) Every message gets the time of the phone as its sorting key. (2) The server marks it as delivered when it was written into the socket. (3) After a reconnect, the client asks for the last 50 messages. (4) Read marks are set to the newest message when the chat is opened. (5) If a gateway server dies, its 60,000 clients reconnect at once.” Examine each sentence: what goes wrong, and what is the smallest repair?`, R`Units 3, 3, 3, 5, 2.`, R`<b>(1)</b> Clocks differ, answers stand above questions. Repair: number per chat, given when saving. Show the time only.<br><b>(2)</b> “Written into the socket” means: it lies in a buffer. The phone may be gone. Repair: the phone confirms the number after storing.<br><b>(3)</b> After a long tunnel, 80 messages are missing: 30 are never seen, and nobody knows. Repair: “everything after number 512”, and if that is too much, load anew and mark the hole.<br><b>(4)</b> A message that arrives while the list is travelling is marked as read. Repair: “read up to the number that was on the screen”, with the maximum.<br><b>(5)</b> 60,000 handshakes in one second, and the neighbours fall, too. Repair: chance in the first wait, longer pauses afterwards, a limit at the door.<br>A strong answer names the common reason: in (1) to (4), a <b>number</b> is missing.`],
 [3, R`A live video with 800,000 viewers. 3,000 comments per second are written. Nobody can read this. Design what each viewer sees, compute the messages per second at the gateways for “all to all” and for your design, and say what remains stored.`, R`How many comments per second can a person read? Who chooses?`, R`All to all: $3{,}000 \times 800{,}000 = 2.4$ billion messages per second. Impossible, and useless.<br>A person reads perhaps 2 or 3 per second. Choose per <b>room or gateway</b>: each gateway gets a stream and picks 3 per second for all its viewers: the same envelope for 60,000 people, so it is packed only once. $800{,}000 \times 3 = 2.4$ million per second on 14 gateways, about 170,000 each; or 3 comments joined in one message per second: 800,000 per second.<br>The choice: comments of friends first (each phone can mix in its own list), those that people react to, and by chance. Her own comment is shown to the writer at once by the app itself, otherwise she believes that it is lost.<br>The gateways do not need all 3,000 per second: a job in the middle selects 20 good ones per second, and each gateway takes from these.<br>Stored: all comments, once (3,000 writes per second), with the second of the video, for later viewers and for deletion. The selection is not stored.<br>Weak answers try to make 2.4 billion messages possible.`],
 [3, R`Plan a search for errors: the bell shows a number, but the list has nothing new. It happens to 0.3% of the people. Name five possible reasons, and for each one a test that proves or excludes it.`, R`Two places that say different things: different rules, different times, different data.`, R`<b>1. Different checks</b> (blocked, deleted). Test: for affected people, compute the number with the check of the list. Is it 0?<br><b>2. The mark is reported too low:</b> the app reports the last entry that was drawn, not “up to”. Test: compare the reported mark with the “up to” of the answer in the log.<br><b>3. Copies:</b> the bell reads from the main database, the list from a copy that is behind. Test: does it disappear after 5 seconds?<br><b>4. Two devices:</b> the hint with the new mark was lost, and the laptop still shows the old number. Test: does a new question help? Then the data are right and only the display is old.<br><b>5. The icon of the locked phone:</b> the silent message was dropped. Test: does it concern only the icon, not the bell in the app?<br>Then an automatic comparison: for 1 of 1,000 openings, compare the bell with the number of new entries in the list, and record the reason. Then you know the share of each cause instead of guessing.`],
 [4, R`The ticker shall survive the loss of a whole region. Two regions, the database is copied with a delay of up to 2 seconds. Region A gives the change numbers. At 15:00:00 A dies, with 3 changes that B has not received: 812, 813, 814. B takes over and gives the next number. What happens to a reader who has seen 814? Design numbers that prevent this, and say what is lost anyway.`, R`B continues with 812. What does the reader answer to that?`, R`<b>The mistake:</b> B knows up to 811 and gives 812, 813, 814 again, to other entries. A reader with 814 asks “changes since 814” and gets nothing, until B arrives at 815. He misses three entries for ever, and he shows three that no longer exist.<br><b>Numbers with an epoch:</b> (epoch, number). A had epoch 7. When B takes over, it begins epoch 8 at a place that is written down: “epoch 8 begins after (7, 811)”. A reader with (7, 814) is <b>beyond</b> this point. So the server knows: his state contains something that does not exist here. It answers “load again”. A reader with (7, 805) can go on normally: 806 to 811, then epoch 8.<br>The CDN page carries (epoch, number), and the comparison “larger” goes first by epoch.<br><b>What is lost:</b> the 3 changes themselves, if A does not come back. But the phones of the editors still have them if “saved” was only shown after B had them, too. This costs up to 2 seconds of waiting per entry, for 1 entry in 40 seconds: acceptable here! So confirm only after both regions have it.<br>If A returns, its 3 changes must not simply be mixed in: they were made in a closed epoch. Show them to an editor.<br>Strong answers also ask who decides that A is dead, and how A is prevented from going on writing (Workbook 06: only one leader, with a fencing number).`],
 [4, R`An auction with 200,000 watchers. Bids come in the last seconds: 500 per second for one object. A bid is valid if it is higher than the present one and arrives before the end. Design it: who decides about the time, how is a bid stored, what do watchers see, what do you promise in the last second, and what happens if a watcher’s line hangs for 3 seconds?`, R`The price is a fact in one place. The display is a hint. What does “before the end” mean?`, R`<b>Decision in one place:</b> all bids for this object go to one row or one process. A transaction checks: not ended (clock of the <b>server</b> on arrival at this place), higher than the present bid. Then it stores the bid with a number and the new price. 500 per second on one row is much; put them in a queue for this object and let one process decide, thousands per second. Most are refused, because they are too low.<br><b>Display:</b> 200,000 lines on 4 gateways. Not each bid, but at most 5 times per second the newest state: (number 812, price 4,150, ends at 20:00:00). Old states are dropped, since only the newest counts. $200{,}000 \times 5 = 1$ million messages per second.<br><b>The clock:</b> phones do not show their own time, but the remaining time from the server, corrected by half the travel time.<br><b>Last second:</b> do not promise “who pressed first wins”. Networks differ by 100 ms. Usual rule: a bid in the last 30 seconds extends the end by 30 seconds. Then speed no longer decides. This is a product rule that solves a technical problem.<br><b>Line hangs:</b> the phone sees no message for 1 second and shows “connection interrupted, price may be old”. The button stays, but the bid contains “I saw 4,150 (number 812)” and an upper limit, so that nobody pays more than he wanted. Every bid has an operation ID, and the answer is final: accepted with number, or refused with reason.<br>Weak answers let the phones decide about the end, or send the bid only over the line without storing an answer.`]
]});
}
