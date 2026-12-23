{
COURSE.push({ id: 'c2', num: '2', title: 'From a vague wish to a brief', blurb: 'A method for any design problem, and the questions that turn “make it good” into something you can check.', lessons: [

{ id: 'l1', lv: 1, title: 'Design is choosing, and saying why', goal: 'State a design choice with its benefit, its cost and its reason.', b: [
 ['p', R`From here on we build one system together. It is called <b>Shelf</b>, and it lends library books. It starts on one laptop in one small library. By the end of Unit 5 it serves many millions of people.`],
 ['p', R`The first question comes on day one. The start page shows for each popular book how many copies are on the shelf. Should the program ask the database for every visitor? Or keep a copy of the number and refresh it every few seconds? Both work. Neither is “the right architecture”. You have to choose, and other people have to understand your choice a year later.`],
 ['viz', 's01_trade', 'Start with “never keep one” and move slowly to the right. Where does most of the saving happen? Then change what the copy says.'],
 ['rule', 'A design choice has four parts', R`“We do <b>X</b>, because it gives us <b>benefit</b>. It costs us <b>price</b>. We accept that, because the <b>requirement</b> says so.”<br>A choice where you gain one good thing and lose some of another is a <b>trade-off</b>. If you cannot name the price, you have not found it yet.`],
 ['ex', 'One choice, written down', R`The start page shows 500 popular books and gets 1,000 visitors per second. Each visitor causes one read. The team keeps each count for 5 seconds.`, [
   R`Benefit: each count is read once per 5 s. $500 / 5 = 100$ reads per second instead of $1{,}000$. That removes 90% of this work.`,
   R`Price: a count can be up to 5 s old. The page may say “1 left” for a book that somebody took 3 s ago.`,
   R`Requirement: the librarian agrees that this number is a hint. The loan itself asks the database again.`,
   R`Written down: “We keep shelf counts for 5 s to remove 90% of the reads. Counts may be 5 s old, agreed with the library. Borrowing always checks the database.”` ]],
 ['p', R`The same picture with the question “is this member banned?” gives a different answer. The data has the same size and the same traffic. The consequence of being wrong is different, and that decides.`],
 ['p', R`Not every improvement has a price. If the page runs the same query twice by mistake, removing one of them is simply better. Look for such gifts first. Trade-offs begin when the gifts are used up.`],
 ['trap', R`“The price is more complexity.” That sentence says nothing. Name the concrete thing: “one more program to update every month”, “a wrong number for up to 5 seconds”, “the night shift must know how to restart it”.`],
 ['ck', { k: 'choice', q: R`Which sentence is a complete design choice?`, o: [
   [R`“We use a cache because it is best practice for read-heavy systems.”`, false, R`No price, and no requirement. “Best practice” is somebody else’s reason.`],
   [R`“We send reminder e-mails from a nightly job. This keeps the loan page fast. A reminder can be up to a day late, which the library accepts.”`, true, R`Choice, benefit, price, and the reason why the price is acceptable.`],
   [R`“We send reminder e-mails from a nightly job, which makes the loan page faster and the code simpler.”`, false, R`Two benefits and no price. A reader will ask: how late can a reminder be, and who agreed?`]],
   hint: R`Look for the price and for the person who accepted it.`, sol: R`The second. It can be checked and challenged: if reminders must arrive within an hour, the choice falls.` }]
]},

{ id: 'l2', lv: 1, title: 'Nine steps that work on any problem', goal: 'Recite the method, and know what each step hands to the next.', b: [
 ['p', R`Someone says: “Design a system for our libraries.” Many people start drawing boxes at once. Ten minutes later they have a beautiful picture of a system that nobody asked for. A method protects you from that. It works the same way in an interview, in a design meeting and alone at your desk.`],
 ['rule', 'The method', R`<table class="t"><thead><tr><th></th><th>Step</th><th>What you have afterwards</th></tr></thead><tbody>
 <tr><td>1</td><td><b>Clarify</b></td><td>Who uses it, what they do, what must always be true, what is left out</td></tr>
 <tr><td>2</td><td><b>Numbers</b></td><td>Requests per second, bytes per year, the promises on speed and failure</td></tr>
 <tr><td>3</td><td><b>API</b></td><td>The handful of calls the outside world can make</td></tr>
 <tr><td>4</td><td><b>Data</b></td><td>The facts to keep, and where each one has its truth</td></tr>
 <tr><td>5</td><td><b>Simple drawing</b></td><td>The smallest set of boxes that does the job at all</td></tr>
 <tr><td>6</td><td><b>Bottleneck</b></td><td>The first part that breaks under your numbers</td></tr>
 <tr><td>7</td><td><b>Go deep</b></td><td>One or two hard parts worked out exactly</td></tr>
 <tr><td>8</td><td><b>Break it</b></td><td>What happens when each box dies, is slow, or gets everything twice</td></tr>
 <tr><td>9</td><td><b>Change your mind</b></td><td>The facts that would make you choose differently</td></tr></tbody></table>
 An <b>API</b> (application programming interface) is the list of requests a program accepts, with their inputs and answers.`],
 ['viz', 's01_steps', 'Put the nine steps in order without looking up. For each one, say what it needs from the step before.'],
 ['p', R`Why this order? The numbers need the clarified actions. The drawing needs the API and the data. You can only find the bottleneck when you have both a drawing and numbers. And steps 8 and 9 are where experienced people spend their time, because every design looks good before you break it.`],
 ['an', R`A doctor does not begin with an operation. She asks what hurts, measures, thinks of the simplest explanation, looks deeper at one place, and asks: “If I am wrong, how would I notice?”`],
 ['p', R`The method is a loop, and going back is normal. In step 6 you often discover that one promise from step 2 is very expensive. Then go back and ask whether it is really needed. That question is worth more than any clever box.`],
 ['trap', R`Treating step 5 as weak and hurrying past it. “One program and one database” is a serious proposal. Say it out loud, then show with a number why it is or is not enough. A design that starts complicated can never explain which parts were necessary.`],
 ['ck', { k: 'choice', q: R`You are 5 minutes into a 45-minute design interview about a parcel-tracking service. You know who uses it and what they do. What is the best next step?`, o: [
   [R`Draw the program, the database, a cache and a queue`, false, R`You do not know yet whether the cache or the queue has a job.`],
   [R`Estimate how many parcels, status updates and look-ups there are per day`, true, R`Numbers tell you which part will be hard. Updates and look-ups may differ by a factor of a hundred.`],
   [R`Discuss which database product handles the most writes`, false, R`Without the number of writes this is a talk about brand names.`]],
   hint: R`Which step follows “Clarify”?`, sol: R`Numbers. They turn the rest of the interview from opinions into consequences.` }]
]},

{ id: 'l3', lv: 1, title: 'Clarify: who, what, and what must always be true', goal: 'Turn one vague sentence into actors, actions, invariants and limits.', b: [
 ['p', R`“Members should be able to borrow books online.” Fine. May a member borrow a copy that is on the shelf in another town? What if two people want the last copy? What if the member owes money? Each answer changes the program, and guessing wrong costs weeks.`],
 ['p', R`Ask in four rounds. The order matters, because each round uses the words of the one before.`],
 ['rule', 'Four rounds of questions', R`<b>1 Who?</b> The different roles, and what each may do. One person can have two roles.<br><b>2 What?</b> The three to five main actions, each as “role does something to something”.<br><b>3 What must always be true?</b> Rules that hold even when requests overlap, repeat, or a machine dies. Such a rule is called an <b>invariant</b>.<br><b>4 What is out?</b> The things you will not build now, said out loud.<br>Everything you had to guess goes on a list called <b>assumptions to confirm</b>.`],
 ['ex', 'Shelf, clarified', R`Turn “members should borrow books online” into a brief.`, [
   R`<b>Who:</b> member (borrows), librarian (hands out books, marks damage), city manager (reads reports).`,
   R`<b>What:</b> search for a book · see whether a copy is free · reserve a copy · hand it out and take it back · see my loans.`,
   R`<b>Always true:</b> one physical copy is never lent to two members at once · a confirmed loan is never forgotten · a member never sees another member’s loans.`,
   R`<b>Out for now:</b> e-books, payments, sending books between towns.`,
   R`<b>To confirm:</b> a reservation is kept for 2 days (a guess) · at most 5 loans per member (a guess) · the shelf count may be a few seconds old (a guess).` ]],
 ['viz', 's01_claims', 'Eight sentences from a first meeting. Decide what each of them really is.'],
 ['p', R`Look out for <b>solutions in disguise</b>. “We need a cache” is not a wish of a user. Behind it there is a wish such as “the search page feels slow”. Ask “what would you be able to do then?” until a person and an action appear.`],
 ['an', R`An architect who hears “I want a big window” asks what for. Light? The view? Drying clothes? Three wishes, three different houses.`],
 ['trap', R`Asking twenty questions to look thorough. Ask only when two possible answers would lead to two different designs. “Which colour is the button?” does not. “Can a loan be cancelled after the book has left the building?” does.`],
 ['ck', { k: 'choice', q: R`Which sentence is an invariant of a hospital’s bed system?`, o: [
   [R`Nurses can mark a bed as free from a tablet`, false, R`That is an action of a role.`],
   [R`Most wards have about 25 beds`, false, R`That is a number, useful for estimates.`],
   [R`A bed never has two patients at the same time`, true, R`It must hold always, also when two nurses tap at the same second.`],
   [R`The bed list loads quickly`, false, R`That is a wish about speed, and it still needs a number.`]],
   hint: R`Which one must survive two people acting at once?`, sol: R`Two patients in one bed must never happen. Invariants deserve the strongest protection in your design, usually inside the database.` }]
]},

{ id: 'l4', lv: 2, title: 'What must finish now, and what may wait', goal: 'Split one action into the part before the answer and the part after it.', b: [
 ['p', R`A member taps “Borrow”. The library also wants a confirmation e-mail, a new line in the monthly statistics, and a fresh “people also borrowed” list. If all of that happens before the answer, the member waits for four systems, and any one of them can make borrowing fail.`],
 ['viz', 's01_now', 'Play all three scenarios. After each one, say which promise was broken, and to whom.'],
 ['rule', 'Now or later', R`Before the answer: only what makes the answer <b>true</b>.<br>After the answer: everything else, but only if the <b>intention</b> to do it is already stored safely.<br>Ask two separate questions about every piece of work: “May it be late?” and “May it be lost?”`],
 ['p', R`These two questions are independent, and mixing them up is one of the most common design mistakes. An e-mail may be late but should not be lost. A statistic may be late, and a tiny loss may even be acceptable. A loan may be neither.`],
 ['ex', 'Cut an action in two', R`A sports club’s app: a member signs up for a course. Work: check that a place is free, save the sign-up, charge 20 euros, send a calendar file, update the “popular courses” list.`, [
   R`What makes the answer “you are in” true? A free place, and the saved sign-up. Both before the answer.`,
   R`The charge: does the club say “you are in, we will charge you later”, or “paid and in”? That is a product decision. Ask. If a place needs payment, the charge belongs before the answer.`,
   R`Calendar file: may be late, should not be lost. Store the intention together with the sign-up, send it afterwards.`,
   R`Popular list: may be late, and can always be recomputed from the sign-ups. Do it once per hour.` ]],
 ['trap', R`“We do it in the background” sounds safe. Ask at once: where is the work written down while it waits? If the answer is “in memory”, every restart loses some of it. Restarts happen at every update, so this is no rare accident.`],
 ['ck', { k: 'choice', q: R`A shop saves an order in its database, answers “thank you”, and then puts “tell the warehouse” into a list in memory. What goes wrong first in real life?`, o: [
   [R`Two orders overwrite each other in the list`, false, R`Possible with careless code, but a normal in-memory queue handles that.`],
   [R`After an update of the program, a few orders are paid and never shipped`, true, R`The list dies with the process. The order exists, the warehouse never hears of it, and no error is logged.`],
   [R`The warehouse receives orders too late to ship them the same day`, false, R`Late is a smaller problem. Lost is the real one here.`]],
   hint: R`What happens to memory at a restart?`, sol: R`Paid and never shipped. Repair: save the order and the note “tell the warehouse” in the same commit, and let a worker read the notes from the database.` }]
]},

{ id: 'l5', lv: 2, title: 'Promises you can measure', goal: 'Rewrite “fast” and “always up” so that a computer can check them.', b: [
 ['p', R`“The site must be fast.” The developer opens it on the office network: 80 ms, fast. The member opens it in a village on an old phone: 6 seconds, slow. Both are right. The sentence was broken from the beginning.`],
 ['p', R`What a system does is called its <b>functional requirements</b>: search, borrow, return. How well it must do it is called its <b>non-functional requirements</b>: speed, uptime, safety of data, privacy, cost, ease of running it. The second group is only useful with numbers.`],
 ['rule', 'The full sentence', R`“<b>[share]</b> of <b>[which requests]</b> give a <b>correct</b> answer within <b>[time]</b>, measured <b>[where]</b>, over <b>[period]</b>, at up to <b>[load]</b>.”<br>Example: “95% of searches give a correct answer within 300 ms, measured at the entrance of our data centre, over 30 days, at up to 1,200 searches per second.”`],
 ['p', R`Three short names you will meet. The measured share is the <b>SLI</b> (service level indicator). Your own target for it is the <b>SLO</b> (service level objective). A contract with money attached is the <b>SLA</b> (service level agreement). A company normally sets its own target stricter than its contract, so that it hears the alarm before the lawyers do.`],
 ['viz', 's01_slo', 'Leave the slow requests at 4 and raise the failures from 0 to 30. Watch the average time and the share of good requests move in opposite directions.'],
 ['ex', 'Repair three sentences', R`Make each of these measurable for Shelf.`, [
   R`“Search is quick” → 95% of searches answered correctly within 300 ms at our entrance, up to 1,200 per second.`,
   R`“It is always available” → 99.9% of valid requests to search and borrow succeed over 30 days. A refused loan because a book is taken is a <b>correct</b> answer. A timeout is a failure.`,
   R`“New books appear soon” → 99% of new catalogue entries can be found by search within 60 seconds.`,
   R`Test: can you write a program that prints “kept” or “broken” for each sentence? For all three, yes ✓.` ]],
 ['trap', R`Counting only successful requests in the speed graph. When a service starts to fail, it often fails <b>fast</b>, and the graph gets prettier. A request that fails or times out is a broken promise, and it must count as one.`],
 ['ck', { k: 'num', q: R`Of 10,000 searches in one hour, 9,650 were correct within 300 ms, 150 were correct but slower, and 200 returned an error in 4 ms. The target is “95% correct within 300 ms”. What share, in percent, was good?`, a: 96.5, l: '%', hint: R`Only correct <b>and</b> in time counts.`, sol: R`$9650 / 10{,}000 = 96.5\%$. The promise is kept, but the 200 errors deserve a look.`, miss: [[98.5, R`You counted the fast errors as good. An error is not a correct answer.`], [98, R`You counted the slow ones as good.`]] }],
 ['ck', { k: 'choice', q: R`Which target could an honest engineer check automatically every day?`, o: [
   [R`“The service is highly available and scales with demand.”`, false, R`Neither half can be true or false.`],
   [R`“The database answers in under 5 ms.”`, false, R`Always? For which queries? At which load? One slow query breaks it, and users never see the database.`],
   [R`“99% of ‘my loans’ pages load correctly within 500 ms, measured in the app, per week.”`, true, R`Share, action, correctness, time, place and period are all there.`]],
   hint: R`Try to write the test program in your head.`, sol: R`The last one. A load limit would make it even better.` }]
]},

{ id: 'l6', lv: 2, title: 'Four promises that are easy to mix up', goal: 'Tell availability, durability, consistency and cost apart in a real incident.', b: [
 ['p', R`“Our system is reliable.” Reliable how? A bank vault that is closed on Sunday keeps every coin safe, and you cannot get at your money. A street musician is there every day and forgets your name. These are different qualities, and buying one does not give you the other.`],
 ['viz', 's01_four', 'Four incidents. Before each last step, name the promise that is being broken.'],
 ['rule', 'Four questions', R`<table class="t"><thead><tr><th>Promise</th><th>Question</th><th>Bought with</th></tr></thead><tbody>
 <tr><td><b>Availability</b></td><td>Can I use this action <b>now</b>?</td><td>A second one that can take over</td></tr>
 <tr><td><b>Durability</b></td><td>Does a <b>confirmed</b> fact survive?</td><td>Commits, copies in other places, tested backups</td></tr>
 <tr><td><b>Consistency</b></td><td>What may a read see <b>after</b> a write?</td><td>Asking the source of truth, waiting for copies</td></tr>
 <tr><td><b>Cost</b></td><td>What may it take, in money and in work?</td><td>Giving up some of the other three</td></tr></tbody></table>
 Give each promise per <b>action</b>. Search may be down for an hour while borrowing may not.`],
 ['p', R`A copy (replica) is not a backup. If somebody deletes the wrong table by accident, the replica deletes it too, a few milliseconds later. A <b>backup</b> is an older state that you can go back to. You need both, for different accidents.`],
 ['ex', 'What does this design promise?', R`Shelf runs one program and one database on one machine, with a backup every night to another building. Judge it.`, [
   R`<b>Availability:</b> if the machine dies, everything stops until someone has rebuilt it. Perhaps 2 to 4 hours, during working hours.`,
   R`<b>Durability:</b> survives a restart. When the disk is destroyed, up to 24 hours of confirmed loans are gone.`,
   R`<b>Consistency:</b> perfect. There is one place, and every read asks it.`,
   R`<b>Cost:</b> one machine, about 50 euros per month, and hardly any work.`,
   R`Verdict: excellent for one library that also has a paper list. Not acceptable for a country. The design did not change. The requirement did.` ]],
 ['viz', 's01_promises', 'Seven short incident reports. Which promise was broken?'],
 ['trap', R`Reading a provider’s “eleven nines of durability” as availability. Amazon’s S3, for example, is <b>designed</b> for 99.999999999% durability and, separately, for 99.99% availability in its standard class. Your file is almost certainly safe, and you may still be unable to read it for some minutes this year.`],
 ['ck', { k: 'choice', q: R`After a crash, a photo service is back within 30 seconds. All photos uploaded in the last two minutes, which users saw as “saved”, are missing. Which promise was broken?`, o: [
   [R`Availability`, false, R`Thirty seconds of downtime is small. The lasting damage is something else.`],
   [R`Durability`, true, R`Confirmed facts did not survive.`],
   [R`Consistency`, false, R`No old copy is being read here. The data exists nowhere any more.`]],
   hint: R`Will the photos ever come back?`, sol: R`Durability. If the photos had shown up a minute later, it would have been a consistency problem: durable, but not yet visible.` }]
]},

{ id: 'l7', lv: 3, title: 'How much may be lost, and for how long may it be down', goal: 'Set RPO and RTO for a named disaster and check whether a plan can meet them.', b: [
 ['p', R`The library’s director asks: “Are we safe if the server room burns?” The honest answer is two numbers. How many hours of loans would be gone? And how many hours until people can borrow again?`],
 ['rule', 'RPO and RTO', R`For one <b>named</b> disaster:<br><b>RPO</b> (recovery point objective): the longest stretch of data you accept to lose, measured in time.<br><b>RTO</b> (recovery time objective): the longest time until the service works again.<br>A plan with a backup every $T$ hours cannot promise a smaller loss than $T$, because the disaster may come just before the next backup.`],
 ['viz', 's01_rpo', 'Move the disaster to hour 23, then to hour 24. Same plan, very different luck. Which number may you promise?'],
 ['p', R`The clock for the RTO starts when the disaster happens. Noticing it, finding the right person, getting a new machine, loading the data, checking it, and sending users there all count. Loading alone can take surprisingly long: 2 TB (terabytes, 2,000 GB) at 200 MB per second is 10,000 seconds, almost three hours.`],
 ['ex', 'Does the plan meet the promise?', R`Promise for “the main disk is destroyed”: RPO 15 minutes, RTO 2 hours. Plan: a full backup every night, and every 5 minutes the log of all changes is copied to another building. The database has 600 GB and loads at 150 MB/s. Replaying a day of changes takes up to 25 minutes.`, [
   R`Loss: at most the last 5 minutes of changes, plus copying time. Below 15 minutes ✓.`,
   R`Load the backup: $600{,}000 / 150 = 4{,}000$ s, about 67 minutes.`,
   R`Replay the changes since midnight: up to 25 minutes. Together 92 minutes.`,
   R`Left for noticing, deciding, starting a machine and checking: $120 - 92 = 28$ minutes. Possible, and tight. At 900 GB the load alone takes 100 minutes and the promise breaks. So write down: “review when the database passes 700 GB”.` ]],
 ['p', R`Different disasters need different plans. A program that crashes: seconds. A dead disk: hours, or seconds with a stand-by copy. A lost region: whatever you have prepared. An employee who deletes the wrong table: copies do not help, only a backup or a log you can rewind.`],
 ['trap', R`A backup that was never restored is a hope. Typical surprises on the day of the disaster: the backup has been empty since March, the key to decrypt it was on the burned machine, or the restore takes 14 hours. Practise the restore on a fixed date and measure the time.`],
 ['ck', { k: 'num', q: R`A database of 1,200 GB is restored at 100 MB/s. Noticing and preparing takes 40 minutes, checking takes 20 minutes. How many hours until the service is back? Give 2 decimals.`, a: 4.33, l: 'hours', hint: R`First the loading time in seconds: 1,200 GB = 1,200,000 MB.`, sol: R`$1{,}200{,}000 / 100 = 12{,}000$ s $= 3.33$ h. Plus 1 hour: $4.33$ h.`, miss: [[3.33, R`That is only the loading. People need time too.`]] }],
 ['ck', { k: 'choice', q: R`A team has a live copy of its database in another building, always less than 1 second behind, and nightly backups. An engineer deletes all loans of 2025 by mistake at 15:00 and notices at 15:10. What does the team lose at least, if this is all they have?`, o: [
   [R`About 1 second of data, thanks to the copy`, false, R`The copy faithfully repeated the deletion within a second.`],
   [R`Nothing, a deletion can be undone`, false, R`A committed deletion cannot simply be undone.`],
   [R`Up to 15 hours of changes to those loans, because the last good state is last night’s backup`, true, R`Only the backup still knows them. A log of changes that can be replayed up to 14:59 would reduce the loss to seconds.`]],
   hint: R`Which of the two still knows the deleted rows?`, sol: R`Only the nightly backup does. A copy protects against broken machines, a backup against broken decisions.` }]
]},

{ id: 'l8', lv: 3, title: 'Error budgets: how much failure is allowed', goal: 'Convert nines into minutes and requests, and use the rest as permission to change things.', b: [
 ['p', R`“We want 100%.” Nobody has that, and nobody needs it. The user’s phone, the train tunnel and the home router fail far more often than 0.01% of the time. A target below 100% turns an endless argument into arithmetic: how much may go wrong, and how much of it is already used up?`],
 ['rule', 'Error budget', R`Budget $= (1 - \text{target}) \times$ everything in the period.<br>
 <table class="t"><thead><tr><th>Target</th><th>Allowed bad time in 30 days</th><th>per year</th></tr></thead><tbody>
 <tr><td>99% (“two nines”)</td><td>7.2 hours</td><td>3.65 days</td></tr>
 <tr><td>99.9%</td><td>43.2 minutes</td><td>8.8 hours</td></tr>
 <tr><td>99.99%</td><td>4.3 minutes</td><td>53 minutes</td></tr>
 <tr><td>99.999%</td><td>26 seconds</td><td>5.3 minutes</td></tr></tbody></table>
 Each extra nine leaves a tenth of the budget. As a rule it costs far more than the one before.`],
 ['viz', 's01_budget', 'Choose 99.99%. How fast must a bad update be rolled back so that two of them still fit?'],
 ['p', R`Look at 99.99%: 4.3 minutes per month. A person who is woken by an alarm needs longer than that to open a laptop. So a promise of four nines means that machines must repair the common failures alone. The number has just changed your architecture and your night shifts.`],
 ['p', R`Time or requests? Counting time treats a minute at 3 in the morning like a minute at noon. Counting requests follows the pain. The two can differ a lot, so say which one you use.`],
 ['ex', 'The same outage, counted twice', R`Shelf gets 6 million requests per day. The busiest hour carries 12% of them. The service is down for exactly that hour. The target is 99.9% over 30 days.`, [
   R`By time: 60 minutes used, 43.2 allowed. The budget is spent 1.4 times over.`,
   R`By requests: $0.12 \cdot 6{,}000{,}000 = 720{,}000$ failed. Allowed: $0.001 \cdot 180{,}000{,}000 = 180{,}000$.`,
   R`So the budget is spent $720{,}000 / 180{,}000 = 4$ times over.`,
   R`At 4 in the morning, with 0.5% of the requests, the same hour would cost 30,000 requests, a sixth of the budget. The request count shows what people felt.` ]],
 ['p', R`What is the budget good for? It settles the fight between “ship faster” and “be careful”. Budget left over: ship. Budget used up: repair first. The speed at which it is used is called the <b>burn rate</b>: failing at 10 times the allowed rate uses a 30-day budget in 3 days. Workbook 14 builds alarms from it.`],
 ['trap', R`A promise cannot be better than the things it depends on. If your login goes through a partner with 99.9%, and every action needs a login, your own 99.99% is fiction. Unit 5 does this arithmetic.`],
 ['ck', { k: 'num', q: R`A service promises 99.95% over 30 days, by time. How many minutes may it be down?`, a: 21.6, l: 'minutes', hint: R`30 days have $30 \cdot 24 \cdot 60 = 43{,}200$ minutes.`, sol: R`$43{,}200 \cdot 0.0005 = 21.6$ minutes.`, miss: [[43.2, R`That is 99.9%. Here the allowed share is 0.0005.`], [216, R`Check the zeros: $1 - 0.9995 = 0.0005$.`]] }],
 ['ck', { k: 'num', q: R`Target: 99.9% good requests over 30 days. Since this morning 2% of requests fail. If that continues, after how many days is the whole 30-day budget gone?`, a: 1.5, l: 'days', hint: R`How many times faster than allowed is the service failing?`, sol: R`Allowed 0.1%, actual 2%: burn rate 20. $30 / 20 = 1.5$ days.`, miss: [[20, R`That is the burn rate. Divide the 30 days by it.`]] }]
]},

{ id: 'l9', lv: 4, title: 'Requirements that fight each other', goal: 'Find a contradiction in a brief with arithmetic, before anybody builds it.', b: [
 ['p', R`A brief from a real-looking meeting: “A loan is confirmed within 30 ms. If a whole region is lost, not a single confirmed loan may be lost. Search works even when the regions cannot talk to each other, and always shows the newest state.” Everybody nodded. No system in the universe can do this.`],
 ['p', R`Strong engineers are not better at fulfilling such lists. They are better at seeing that the list cannot be fulfilled, showing it with a number, and offering two versions that can.`],
 ['rule', 'Three classic contradictions', R`<b>1 Zero loss with the region + fast writes.</b> To lose nothing when region A disappears, each write must reach region B <b>before</b> the confirmation. The wait is at least one round trip.<br><b>2 Works while cut off + always the newest state.</b> A side that cannot hear from the other cannot know about new writes there. It must either refuse or risk an old answer. (Unit 5: the CAP theorem.)<br><b>3 Five nines + a dependency with three.</b> If each action needs the dependency, its failures are yours.`],
 ['viz', 's01_reqdraw', 'Choose “nothing may be lost” for the region. Then pull the write limit down until the drawing complains. Which partner of the fight would you change? (“Splitter”: a small program that shares the requests among the copies.)'],
 ['ex', 'Prove that it cannot work', R`Regions in Ireland and Virginia, straight distance about 5,500 km. Light in glass fibre: about 200,000 km/s. Claim: “Every write is stored in both regions and confirmed within 30 ms.”`, [
   R`The write must go over and the confirmation must come back: $2 \cdot 5{,}500 = 11{,}000$ km.`,
   R`Best possible time: $11{,}000 / 200{,}000 = 0.055$ s $= 55$ ms. Real cables are longer: 70 to 80 ms.`,
   R`$55 \gt 30$, so the claim fails before any software is written.`,
   R`Offer A: confirm after the local copy, in a few ms, and accept to lose the last second or so if the region vanishes.<br>Offer B: use a second region 600 km away. $1{,}200 / 200{,}000 = 6$ ms, and 30 ms is possible. The price: a disaster that hits both is more likely.`,
   R`Offer C: confirm only the loans that really matter across the ocean, and let them take 90 ms. Ask which of the three the library wants.` ]],
 ['p', R`Notice the shape of the answer. “No” ends the conversation. “A, B or C, and here is what each one costs” moves it forward. This is the most senior thing in this whole unit.`],
 ['trap', R`Hiding the contradiction in the drawing. A thin arrow labelled “sync” between two regions looks harmless, and nobody asks. Write the milliseconds on every arrow that crosses a region. Bad wishes then become visible by themselves.`],
 ['ck', { k: 'choice', q: R`Two regions, 80 ms round trip. Which pair of requirements can be met <b>together</b>?`, o: [
   [R`Losing a region loses nothing, and every write is confirmed in 40 ms`, false, R`Waiting for the other region takes 80 ms.`],
   [R`While the regions are cut off both accept loans of any copy, and no copy is lent twice`, false, R`Each side cannot know what the other just lent. Both may lend the same copy.`],
   [R`Losing a region loses at most 5 seconds of writes, and every write is confirmed in 40 ms`, true, R`Confirm locally, send the changes over continuously, and watch that the delay stays under 5 s.`]],
   hint: R`Which one does not have to wait for the other side?`, sol: R`The third. Accepting a small, stated loss removes the wait. The number 5 s then becomes something you must measure all day.` }],
 ['ck', { k: 'num', q: R`Two sites are 1,000 km apart by cable. What is the smallest possible time, in ms, for a write that must be confirmed by the other site? (Light in fibre: 200,000 km/s.)`, a: 10, l: 'ms', hint: R`There and back.`, sol: R`$2{,}000 / 200{,}000 = 0.01$ s $= 10$ ms.`, miss: [[5, R`That is one way. The confirmation has to come back.`]] }]
]}
],
practice: [
 [1, R`Your aunt says: “I need an app for my flower shop, like the big ones have.” Write the five questions you ask first, and for each one say which two different designs the answers would lead to.`, R`Who, what, always true, what is out, how many.`, R`Example: (1) Do customers order online, or is it only for you? (Public site with payment, or one private list.) (2) Do you deliver? (Addresses, routes and time slots, or none of that.) (3) May two people order the last bouquet? (Strict stock, or “we make another one”.) (4) How many orders on the busiest day of the year? (30: a form and a spreadsheet are enough. 3,000: a real system.) (5) What happens today when something goes wrong? (Shows what must never happen.) Weak questions: “which programming language?”, “do you want a cloud?”. They do not change what she gets.`],
 [1, R`Sort into functional and non-functional: (a) a member can extend a loan, (b) 99.9% of requests succeed, (c) librarians can print labels, (d) a member’s data is deleted within 30 days after she leaves, (e) a page works with a screen reader.`, R`What does it do? How well, or under which conditions?`, R`(a) and (c) are functions. (b) is a quality. (d) has both sides: deleting is a function, “within 30 days” is its quality. (e) is a quality of all pages. The labels matter less than the result: each of them needs somebody who can check it, and (b), (d), (e) are the ones that people forget to write down.`],
 [2, R`Improve this sentence until it can be tested: “The report page should handle many users without problems.”`, R`Which users, how many, what is a problem, measured where?`, R`For example: “With 200 city managers opening the monthly report within the same 10 minutes, 95% of the pages show correct numbers within 3 seconds, measured in the browser. Numbers may be up to one day old.” The last sentence is a gift: it allows computing the report once per night. Vague requirements hide such gifts.`],
 [2, R`A ferry company’s ticket system: list, for “buy a ticket”, which work must be finished before the answer and which may come later. Work: check free places, take payment, save the ticket, create a PDF, send an e-mail, update the loyalty points, inform the port authority about the passenger list. For each later item say where the intention is stored.`, R`May it be late? May it be lost?`, R`Before the answer: free place, payment, saved ticket. Then “you have a ticket” is true. Later, never lost: PDF, e-mail, points, passenger list. Their intentions are rows saved in the same commit as the ticket. The passenger list has a deadline (departure), so “later” needs a limit and an alarm. The PDF can always be made again from the ticket. A strong answer adds: what if the payment succeeds and saving fails? Then the money must be given back or the saving retried; Workbook 15 is about exactly that.`],
 [2, R`Find the bug in this promise: “We have a copy of the database in the next room and a daily backup on the same machine. So we survive everything.”`, R`Go through disasters one by one: fire, theft, mistake, water, evil insider.`, R`Fire or water in the building: the copy in the next room and the backup both burn. The backup on the same machine dies with its disk. A deletion by mistake reaches the copy at once; the backup helps unless the machine is gone. An attacker with access to the machine deletes both database and backup. Better: a copy in another building for quick take-over, and backups in a different account and place that the machine itself cannot delete. And test the restore.`],
 [3, R`A service has a target of 99.9% per 30 days, counted by requests, and gets 50 million requests per month. This month: one outage with 18,000 failed requests, and a constant 0.02% of errors. How much of the budget is left? A risky update could fail 20,000 requests. Do you ship it on day 28?`, R`Budget in requests first. Then subtract both.`, R`Budget: $0.001 \cdot 50\text{M} = 50{,}000$. Constant errors: $0.0002 \cdot 50\text{M} = 10{,}000$ for the whole month. Outage: 18,000. Used 28,000, left 22,000. The update could cost 20,000, so in the worst case 2,000 remain. By the rules you may ship. A thoughtful answer ships it to 5% of the users first: then the worst case is about 1,000, and the rest of the budget stays as protection. Also: with a rolling window, day 28 has no special meaning, because old failures leave the window one by one.`],
 [3, R`The product owner wants an RPO of zero “for everything”. Shelf stores loans, search history, book covers and reading statistics. Give each an RPO and a reason, and estimate which one would be expensive to protect at zero.`, R`What can be rebuilt from something else? What would a member notice?`, R`Loans: zero for a dead disk (commit on two machines), a few seconds for a lost region. Search history: a day; nobody would notice. Covers: they come from the publishers and can be loaded again, so any RPO works as long as the list of books is safe. Statistics: can be recomputed from the loans, so their RPO is the one of the loans. The history is written with every search, hundreds of times more often than loans, so zero loss would be most expensive exactly where it is worth least. “For everything” is a sign that nobody has thought about the single things.`],
 [3, R`Two teams argue. Team A: “Our availability was 99.95%, we measured with a check every minute.” Team B: “Customers complained three times this month.” Give three ways in which both can be right.`, R`Where is the check? What does it ask? What is a failure for a customer?`, R`(1) The check asks a simple page such as “are you alive?”, while borrowing was broken. (2) The check runs inside the data centre and does not see the broken entrance or the slow network outside. (3) Failures shorter than a minute fall between two checks. (4) Only one city was affected, 1% of all requests, but 100% of the people there. (5) Answers were wrong and fast: the check saw “200 OK”. The repair: measure the real requests of real users, per action and per region.`],
 [4, R`A payment company writes: “Our platform is available 99.999% of the time. It depends on two card networks (each 99.95%) and one cloud region (99.99%). All three are needed for a payment.” Calculate the best availability they can honestly promise for payments. Then name two designs that would lift it, and what each one cannot fix.`, R`All three needed at the same time: multiply.`, R`If the failures are independent: $0.9995 \cdot 0.9995 \cdot 0.9999 = 0.9989$. That is 99.89%, about 48 minutes of failure in 30 days, against the promised 26 seconds. <b>Design 1:</b> if a payment can go through <b>either</b> card network, the pair fails only when both fail: $1 - 0.0005^2 = 0.99999975$. Then the region is the limit: about 99.99%. It does not help when a card only works in one of the networks. <b>Design 2:</b> accept the payment, store it, and charge later. Then the networks may be down for a while. It cannot tell the shop immediately whether the card has money, so somebody carries that risk. Neither removes the region; that needs a second region and the trade-offs of this unit’s last lesson. The strongest sentence: “99.999% of what?” The web page may be up while payments fail.`],
 [4, R`A government asks for a voting register: (i) a citizen can be checked in at any of 5,000 polling places, (ii) nobody can vote twice, (iii) a polling place keeps working when its internet is down, (iv) a check-in takes under 5 seconds. Show which of these fight each other. Propose two consistent versions and say who must decide.`, R`What does an offline polling place not know?`, R`(ii) and (iii) fight. An offline place cannot know that the same person was checked in elsewhere a minute ago. (iv) is not the problem; a round trip takes milliseconds. <b>Version A:</b> give up (iii). Without a connection the place stops, or uses a second connection such as a mobile network or satellite, which makes offline rare without removing it. (ii) holds always. <b>Version B:</b> weaken (i): each citizen belongs to one polling place. That place knows its own list, so it can work offline and nobody votes twice. This is the old paper solution, and it is brilliant: it removes the need for coordination. <b>Version C:</b> weaken (ii): allow offline check-ins, detect double votes in the evening, and put offline ballots into an envelope with a name until the check is done. The law must decide between these, not the engineers. A weak answer searches for a cleverer database. No database can tell a disconnected place what happened elsewhere.`]
]
});
}
