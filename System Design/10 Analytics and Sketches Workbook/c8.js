{
COURSE.push({ id: 'c8', num: '8', title: 'Putting it together', blurb: 'All the pieces together: choose the right summary, give it a label that survives years, check a number that nobody can recount, and defend two complete designs in an interview.', lessons: [

{ id: 'l1', lv: 2, title: 'Which summary for which question?', goal: 'Start from the question, try the exact way first, and choose a summary by error, size and joining.', b: [
 ['p', R`After seven units you own a full toolbox. The danger now is the opposite of the one at the start: somebody asks a small question, and you answer with a sketch. A good engineer first asks: <b>is the exact answer perhaps cheap?</b>`],
 ['viz', 's10_guide', 'Go through it with a question from your own work or life. Then go back and change only one answer. Does the recommendation change?'],
 ['ex', 'A supermarket chain', R`900 shops, 40,000 products, 20 million receipts per day, 8 million customer cards.`, [
   R`“Income per shop and hour”: a sum. Exact, tiny.`,
   R`“The 50 most sold products of each shop today”: only 40,000 products. One exact counter each: $900 \times 40{,}000 \times 8$ bytes $= 288$ MB. No Space-Saving needed.`,
   R`“Different cards in any set of shops, over any period”: exact would need all pairs of card and day. HLL per shop and day: at most $900 \times 365 \times 12$ KB $= 3.9$ GB for a year. Here the sketch wins.`,
   R`“Has this coupon been used already?”: money. A table with a unique key, never a Bloom filter alone.`,
   R`“Typical value of a basket, and the largest 5 percent”: a histogram with growing boxes, joined over shops ✓ Five questions, only two sketches.`]],
 ['p', R`<table class="t"><thead><tr><th>Summary</th><th>Example size</th><th>Error</th><th>Join by</th><th>Same part twice?</th></tr></thead><tbody>
<tr><td>Sum, number</td><td>8 bytes</td><td>none</td><td>+</td><td>wrong</td></tr>
<tr><td>Bloom filter</td><td>1.2 MB for 1 million keys</td><td>1% false “yes”</td><td>OR</td><td>harmless</td></tr>
<tr><td>Count-min</td><td>54 KB</td><td>too high by up to 0.1% of all events (in 99 of 100 cases)</td><td>+</td><td>wrong</td></tr>
<tr><td>Misra–Gries, 1,000 places</td><td>some 10 KB</td><td>too low by at most 1/1,001 of all events</td><td>+, then reduce</td><td>wrong</td></tr>
<tr><td>HyperLogLog</td><td>12 KB</td><td>0.8% standard error</td><td>max</td><td>harmless</td></tr>
<tr><td>Histogram, growing boxes</td><td>6 KB</td><td>1% of the value</td><td>+</td><td>wrong</td></tr>
<tr><td>KLL, k = 200</td><td>5 KB</td><td>about 1.7% of the places</td><td>join, then halve</td><td>wrong</td></tr>
<tr><td>Sample of 10,000 by ticket</td><td>the events themselves</td><td>1 point for a share</td><td>lowest tickets</td><td>harmless</td></tr></tbody></table>`],
 ['rule', 'Four questions before every sketch', R`<b>1.</b> How large is the exact answer really? Calculate it.<br>
<b>2.</b> Which error can the decision bear? One percent of what: of the value, of the place, of all events?<br>
<b>3.</b> Along which columns will people combine? Only a state that can be joined survives this.<br>
<b>4.</b> Who is on the other side? Money, law, or an attacker: exact, or with a secret key.`],
 ['trap', R`“0.8 percent error” is a standard error and not a limit. About one of three estimates is further away, one of twenty is off by more than 1.6 percent. If you show 5,000 numbers on dashboards every day, about 240 of them are off by more than 1.6 percent, every day, and nothing is broken.`],
 ['ck', { k: 'choice', q: R`A hospital wants to know how many different patients were treated in each of 12 wards today (some hundred each). What do you use?`, o: [
   [R`HyperLogLog, because “different” cannot be added`, false, R`True, but the exact sets hold only some hundred numbers.`],
   [R`An exact count of different patients from the table`, true, R`Some thousand rows. A database answers this in milliseconds, without an error to explain.`],
   [R`A sample of 10 percent`, false, R`From 300 patients, 30 would remain. The error would be larger than 15 percent.`]],
   hint: R`How many rows are there?`, sol: R`Small and important: exact.` }],
 ['ck', { k: 'num', q: R`One exact counter (8 bytes) for each of 5,000 song titles and each of 200 countries. How many MB is that?`, a: 8, l: 'MB', hint: R`$5{,}000 \times 200 \times 8$`, sol: R`8,000,000 bytes = 8 MB. No sketch is needed for this top list.` }]
]},

{ id: 'l2', lv: 3, title: 'A summary needs a label', goal: 'Store with every sketch what is needed to join it correctly in three years.', b: [
 ['p', R`A file with 12 KB of registers looks like noise. In two years nobody knows which hash function made it, whether guests were included, or if the robots were already removed. A sum can be checked by looking. A sketch cannot. If two of them do not fit together, the join still works, and the result is simply wrong.`],
 ['viz', 's10_label', 'Go through the six cases. In which one would a program notice the problem only through the label?'],
 ['rule', 'What belongs on the label', R`<b>How it was built:</b> kind and version of the format, size (registers, width × depth, k, α), name of the hash function, <i>number</i> of the secret key (never the key itself).<br>
<b>What it means:</b> the rule with its version, what identifies one person, which filters were used.<br>
<b>What it covers:</b> period and time zone, sources, position up to which the data were read, checksum.<br><br>
Join only if everything in the first two groups is equal, or if there is a proven conversion. In all other cases: <b>refuse</b>.`],
 ['p', R`<pre class="code"><code>def join(a, b):
    for f in ("kind", "hash", "key_no", "rule", "who"):
        if a.label[f] != b.label[f]:
            raise ValueError("cannot join: " + f)
    p = min(a.label["p"], b.label["p"])
    return union(fold(a, p), fold(b, p))</code></pre>`],
 ['ex', 'The test that saves you', R`A team writes the sketch in Java, another one in Python.`, [
   R`Write down a fixed list: 1,000 keys, with umlauts, emoji, empty text, the numbers 42 and “42”, and a very long key.`,
   R`Compute the sketch once and store its bytes in the project: a <b>golden file</b>.`,
   R`Every program in every language must produce exactly these bytes in its automatic tests.`,
   R`Second test: join two halves of the list. The bytes must be equal to those of the whole list ✓ This finds nearly all mistakes with hash seeds, text encoding and byte order.`]],
 ['p', R`<b>And if something must change?</b> A better hash function, a new secret key, more registers. Old sketches cannot be converted to another hash, because the keys are gone. Three ways: (1) build again from raw events, if they still exist; (2) write <b>both</b> kinds for as long as the longest question reaches back (for “reach of a year”, that is one year), then switch; (3) draw a line: “comparable only from 1 June”. The size alone is easier: more registers can be folded down to fewer, never the other way.`],
 ['p', R`Before you write any of this yourself: look for a library whose format is documented and equal in several languages (for example Apache DataSketches). A database function whose state cannot leave the database ties you to it for as long as you need the history.`],
 ['viz', 's10_twice2', 'The second half of a safe join: what happens if a part comes twice? Sort the nine cases.'],
 ['trap', R`Repairing the harmful cases with “it will not happen twice”. It will (Unit 2). For everything that is added, store the parts under their name (<code>source, hour, attempt</code>) and replace a part instead of adding to it. Then a second delivery has no effect.`],
 ['ck', { k: 'num', q: R`Two services see exactly the same 1.2 million people. Service B uses another seed for the hash function, and nobody notices. About how many million people does the joined HLL show? (1 decimal place)`, a: 2.4, l: 'million', hint: R`Does one person have the same pattern in both?`, sol: R`Every person counts as two different ones: about 2.4 million.`, miss: [[1.2, R`That would be right with the same seed.`]] }],
 ['ck', { k: 'choice', q: R`For privacy, the secret key of the hash is changed on the first day of every month. What does it cost?`, o: [
   [R`Nothing, since HLL does not store names`, false, R`The patterns of one person differ from month to month, so joining counts her again.`],
   [R`People can no longer be counted across months`, true, R`Within a month everything works. For a quarter, one gets at most a sum of months.`],
   [R`The error for a quarter grows from 0.8 to 2.4 percent`, false, R`The error within a month does not change. Across months the result is not an estimate of the right thing at all.`]],
   hint: R`What does a joined sketch need from both sides?`, sol: R`This may be exactly what you want: a wall between the months. But decide it, and write it into the label.` }]
]},

{ id: 'l3', lv: 3, title: 'Is the number right?', goal: 'Check a number that nobody can recount: stations, laws, and a small exact comparison.', b: [
 ['p', R`A chart falls by 4 percent on Tuesday. Did fewer people come, or is a server broken? With approximate numbers from a long chain, this question comes every week. You need checks that run <b>before</b> somebody asks.`],
 ['viz', 's10_recon', 'Five stations count the same hour. For each fault, say where the gap opens before you read the text. Which fault is invisible for the last four stations?'],
 ['rule', 'Three kinds of checks', R`<b>Stations:</b> count simple events (not people) at every step. Neighbours must agree, or differ by a known reason.<br>
<b>Laws:</b> statements that must always be true. Different people ≤ events. p50 ≤ p99. Hours add up to the day. A union lies between the largest part and the sum of the parts.<br>
<b>Audit:</b> for a small random part of the keys, compute the exact answer as well, and compare the error with the promise.`],
 ['p', R`The first gap, between the phone and the collector, cannot be seen from the server side. Something has to come from the phone: a running number per session. If the reports 1, 2, 4 arrive, you know that 3 is missing. And from time to time a phone says how many events it has created in total.`],
 ['ex', 'Is the sketch still healthy?', R`HLL with 0.81 percent standard error. For 200 randomly chosen campaigns, the exact number is computed at night.`, [
   R`By chance, about 5 percent of the errors may lie beyond two standard errors (1.62 percent): 9 of 200.`,
   R`Found: 31 of 200. The chance of that is less than one in a million. Something is wrong.`,
   R`Second look, the mean of the errors <i>with sign</i>. By chance it should be about $0.81 / \sqrt{200} = 0.06$ percent. Found: −1.1 percent.`,
   R`The estimates are systematically too low: not the randomness of HLL, but missing data. One of 90 regions sends no sketches ✓ Always look at both: the width of the errors, and their middle.`]],
 ['p', R`<b>Every number tells its age.</b> A dashboard should show, small and grey: “data up to 14:32, 60 of 60 sources, rule v3, provisional”. Without it, a silent source looks like a fall in the market. A missing part must not count as zero (Unit 2, Lesson 5).`],
 ['p', R`<b>Changing a rule without a scandal.</b> One day the definition of a play changes, and the chart falls by 9 percent over night. If you did it well, everybody knew that before.`],
 ['viz', 's10_newrule', 'Put the steps in order. Which step do people skip under pressure, and what happens then?'],
 ['trap', R`Alarms on every small deviation. 300 charts × 24 hours with an alarm for “unusual at 1 percent chance”: 72 false alarms per day, and after a week nobody reads them. Alarm on broken laws and gaps between stations (they have a cause). For the size of the numbers, compare with the same hour of the last weeks and alarm only on large, lasting deviations.`],
 ['ck', { k: 'num', q: R`You audit 400 sketches. About 5 percent may lie beyond two standard errors by chance. How many do you expect?`, a: 20, l: 'sketches', hint: R`5 percent of 400`, sol: R`20. Between about 12 and 29 would be normal. 60 would be an alarm.` }],
 ['ck', { k: 'choice', q: R`Hourly plays agree at all stations. The number of different listeners has risen by 30 percent since a new app version. Plays per listener fell by the same factor. What do you suspect first?`, o: [
   [R`A successful advertisement brought new listeners`, false, R`New listeners would bring new plays. Here the plays are unchanged.`],
   [R`Events are counted twice`, false, R`Then the plays would rise and not the listeners.`],
   [R`The new version creates a new random ID more often`, true, R`The same people under new names: the same plays, more “listeners”. Compare the IDs per account.`]],
   hint: R`Plays constant, people more. Which part of the identity rule can break?`, sol: R`A ratio of two numbers often shows a fault that neither shows alone.` }]
]},

{ id: 'l4', lv: 4, title: 'Interview: hearts for a live concert', goal: 'Design live reactions for millions of viewers in 50 minutes, and defend each decision.', b: [
 ['p', R`Now the whole system. Three million people watch the same concert and tap a heart. Everybody sees one common number. It looks like a counter, and it is one. But where is the hard part?`],
 ['p', R`Before you open the model answer: take paper, 50 minutes, and speak aloud. Write down <b>your</b> numbers first. A model answer that you only read feels easy and teaches little.`],
 ['viz', 's10_hearts', 'Work phase by phase. First answer, then compare with the list, then read the model.'],
 ['p', R`The whole way in one picture:`],
 ['viz', 's10_live', 'Follow one batch from the thumb to the screen. At which step could the same 17 hearts be counted twice, and what prevents it?'],
 ['rule', 'The four decisions that matter', R`<b>1.</b> The feeling is local. The heart flies on the phone, without waiting.<br>
<b>2.</b> Add up early, with a frozen name. 3.2 million taps become 400,000 messages.<br>
<b>3.</b> Workers report their own <i>total</i>, so repeats and restarts do no harm.<br>
<b>4.</b> Everybody gets the same small picture, and only the newest one.`],
 ['p', R`<b>What the interviewer asks next</b>, and a good short answer:<br><br>
• <i>“Why not a sketch?”</i> There is one key and one sum. A sketch saves memory when there are many keys. Here the number of messages is the problem.<br>
• <i>“Now with five kinds of reactions.”</i> The batch and the picture hold five numbers in place of one. Nothing else changes.<br>
• <i>“Show also how many <b>different</b> people tapped.”</i> One HLL per part, joined by the adder twice per second: $60 \times 12$ KB. Or exact: the worker already knows its sessions, and each viewer is in exactly one part, so the parts <i>may</i> be added.<br>
• <i>“Three continents.”</i> Count in each region, exchange only the regional totals once per second. The number may differ by a second between regions.<br>
• <i>“Now it decides who wins a prize.”</i> Then it is another product: one vote per account, a unique key in a database, a closing time, an audit. See practice 6.`],
 ['trap', R`Spending 30 minutes on the write path. The way in is 400,000 messages per second, the way out 6 million. Whoever forgets the fan-out has designed the smaller half. Workbook 11 is about exactly this part.`],
 ['ck', { k: 'num', q: R`1.2 million viewers each get 2 pictures per second. A server can send 150,000 small messages per second. How many servers are needed at least?`, a: 16, l: 'servers', hint: R`$2{,}400{,}000 / 150{,}000$`, sol: R`16, without reserve. If one may fail and there must be room for a peak, take 22 or more.` }],
 ['ck', { k: 'choice', q: R`A worker that counts part 17 crashes and starts again from its last saved state, 3 seconds old. What must the saved state contain, so that no batch is lost or counted twice?`, o: [
   [R`Only the total, because the log still contains all the batches`, false, R`From which position should it read? And which repeats has it already seen?`],
   [R`The total and the current time`, false, R`Time is no exact position in a log.`],
   [R`Total, highest batch numbers, and the log position, saved as one unit`, true, R`All three describe the same moment. The replacement reads on from there and recognises repeats.`]],
   hint: R`Which three things must fit together?`, sol: R`If they are saved separately, a crash between two of them gives a mixture. (Workbook 08 calls such a common picture a checkpoint.)` }]
]},

{ id: 'l5', lv: 4, title: 'Interview: reports for advertisers', goal: 'Design one data flow with two truths: a quick number for the screen, and an exact one for the bill.', b: [
 ['p', R`The second interview is quieter and harder. There is no huge peak. But there is money, there are different people over any period, and there are corrections weeks later. It uses all units of this workbook.`],
 ['viz', 's10_ads', 'Take 55 minutes. In phase 5, write down the sentence that you would say to a customer whose bill differs from his screen.'],
 ['rule', 'The four decisions that matter', R`<b>1.</b> Two ways from the same events: quick with sketches, slow and exact. Two names on the screen, never mixed.<br>
<b>2.</b> Identity is created by the server at delivery, not by the app at the end.<br>
<b>3.</b> Prepared tables hold <i>states</i> (sums, HLL), so any period and any group of countries can be joined.<br>
<b>4.</b> What was billed is never changed. Corrections are new lines with a reason.`],
 ['p', R`<b>What the interviewer asks next:</b><br><br>
• <i>“Why does the reach of the week differ from the sum of the days?”</i> A person who listens on five days is one person. If the customer adds, he counts her five times.<br>
• <i>“Can we show the reach among women between 30 and 34 in one small town?”</i> If fewer than 50 people are behind it, no. And not by subtraction from a larger group either (Unit 1, Lesson 9).<br>
• <i>“The rollup grows ten times because marketing wants 12 more columns.”</i> Count the combinations that occur (HLL over a sample of candidates), build the two or three tables that the questions really use, and leave the rest to the raw table with a limit (Unit 7, Lesson 10).<br>
• <i>“A stream processor with exactly-once: do we still need the nightly job?”</i> Yes. Late events, robots that are recognised days later, and changed contracts have nothing to do with exactly-once.<br>
• <i>“How do you know that your live number is good?”</i> Compare it with the final one every day, split by reason. The final number is the free audit of the live number.`],
 ['ex', 'What a sentence to the customer looks like', R`Screen: 1,031,000 plays. Bill: 1,004,300 plays.`, [
   R`Difference: 26,700, or 2.6 percent of the screen.`,
   R`Known reasons: robots −24,100, repeated deliveries −5,900, late events +3,300. Sum: −26,700 ✓`,
   R`“The screen shows plays minutes after they happen, before our checks. For the bill we remove robots and repeats, and add plays from people who were offline. Here is the list for your campaign.”`,
   R`No excuse and no “rounding”. A difference that can be explained creates more trust than two equal numbers ✓`]],
 ['trap', R`Letting the customer see both numbers without names, or, worse, “adjusting” the live number afterwards so that nobody notices. The first creates calls, the second a lawsuit.`],
 ['ck', { k: 'num', q: R`250 million billed plays per month at 18 dollars per 1,000. By how many dollars is the monthly bill wrong if the number is 0.5 percent too high?`, a: 22500, l: 'dollars', hint: R`First the whole bill, then 0.5 percent.`, sol: R`$250{,}000{,}000 / 1{,}000 \times 18 = 4.5$ million. 0.5 percent: 22,500 dollars. Every month.`, miss: [[4500000, R`That is the whole bill.`]] }],
 ['ck', { k: 'choice', q: R`A robot rule is improved in March and finds 40,000 false plays in January. The January bill was paid. What is right?`, o: [
   [R`Change the lines of January, so that the table is correct`, false, R`Then the table no longer agrees with the bill that the customer holds.`],
   [R`Add a correction line now, with month, reason and rule version`, true, R`The old bill can still be explained, and the customer gets the money back in March.`],
   [R`Do nothing, since January is closed`, false, R`Closed means “not changed silently”. The contract usually demands a refund.`]],
   hint: R`How does a bookkeeper correct a mistake?`, sol: R`Like in bookkeeping: never erase, always add.` }]
]},

{ id: 'l6', lv: 2, title: 'Know this cold', goal: 'Recall the ideas, formulas and decisions of this workbook without looking.', b: [
 ['p', R`Cover the right-hand column and answer aloud. What you miss, look up in its unit, and come back tomorrow. If you remember only one sentence, take this one: <b>keep small states that can be joined, and know exactly what each of them has forgotten.</b>`],
 ['rule', 'The ideas', R`<table class="t"><thead><tr><th>Question</th><th>Answer</th><th>Unit</th></tr></thead><tbody>
<tr><td>What is a number?</td><td>a rule with a version: what, who, when, without whom</td><td>1</td></tr>
<tr><td>Which two identities do events need?</td><td>one for the message, one for the fact</td><td>1</td></tr>
<tr><td>How does the past survive a new rule?</td><td>raw events stay, results are derived</td><td>1</td></tr>
<tr><td>Why does one counter row jam?</td><td>one change at a time: 1 ÷ time per change</td><td>2</td></tr>
<tr><td>What makes a repeated report harmless?</td><td>a frozen name, or “my total so far”</td><td>2</td></tr>
<tr><td>Which answer of a Bloom filter is certain?</td><td>“no”</td><td>3</td></tr>
<tr><td>In which direction does count-min err?</td><td>upwards only; take the smallest cell</td><td>3</td></tr>
<tr><td>How do rare keys vanish from a top list?</td><td>groups of different keys cancel each other</td><td>4</td></tr>
<tr><td>When is a sample fair?</td><td>every item has the same chance; with tickets it can be joined</td><td>4</td></tr>
<tr><td>How do 12 KB count a billion people?</td><td>rare patterns, 16,384 registers, larger one wins</td><td>5</td></tr>
<tr><td>Why no overlaps with HLL?</td><td>a small difference of two large estimates</td><td>5</td></tr>
<tr><td>Why not average percentiles?</td><td>they are places, not amounts. Join the boxes</td><td>6</td></tr>
<tr><td>Error of place or of value?</td><td>KLL and t-digest: place. DDSketch: value</td><td>6</td></tr>
<tr><td>Why are columns fast?</td><td>read few, small codes, skip blocks, batches</td><td>7</td></tr>
<tr><td>What is an index in a column store?</td><td>the order of the rows + smallest and largest per block</td><td>7</td></tr>
<tr><td>What is a table in Iceberg?</td><td>one pointer to a list of files, switched atomically</td><td>7</td></tr>
<tr><td>What belongs into a rollup?</td><td>states, never finished averages, percentiles or “different”</td><td>7</td></tr>
<tr><td>How do you trust a sketch?</td><td>label, golden file, exact audit of a small part</td><td>8</td></tr></tbody></table>`],
 ['rule', 'Numbers and formulas', R`<table class="t"><thead><tr><th>What</th><th>Value</th></tr></thead><tbody>
<tr><td>Limit of a hot row</td><td>1 ÷ time that the lock is held (5 ms → 200 per second)</td></tr>
<tr><td>Moving window, at most $g$ groups per size</td><td>error at most $1/g$</td></tr>
<tr><td>Counter that rolls dice (base $1 + a$)</td><td>relative error about $\sqrt{a/2}$</td></tr>
<tr><td>Bloom filter</td><td>$1.44 \log_2(1/p)$ bits per key; 10 bits → 0.8%; $k = 0.69\, m/n$</td></tr>
<tr><td>Count-min</td><td>width $e/\varepsilon$, depth $\ln(1/\delta)$, error $\varepsilon N$</td></tr>
<tr><td>Misra–Gries with $c$ counters</td><td>too low by at most $N/(c+1)$</td></tr>
<tr><td>Reservoir of $k$</td><td>chance $k/n$; about $k(1 + \ln(n/k))$ entries in total</td></tr>
<tr><td>Share from a sample</td><td>$\pm 1.96\sqrt{p(1-p)/n}$; nothing found → below $3/n$</td></tr>
<tr><td>HyperLogLog</td><td>$1.04/\sqrt{m}$; 16,384 registers = 12 KB = 0.81%</td></tr>
<tr><td>Lowest $k$ tickets</td><td>$1/\sqrt{k-2}$; can compare groups</td></tr>
<tr><td>Growing boxes, error $\alpha$</td><td>$\gamma = (1+\alpha)/(1-\alpha)$; 1 ms to 1 h at 1%: 755 boxes</td></tr>
<tr><td>Chance range of a percentile</td><td>places $Nq \pm 1.96\sqrt{Nq(1-q)}$</td></tr>
<tr><td>Dictionary code</td><td>$\lceil \log_2 D \rceil$ bits per row</td></tr>
<tr><td>Good file size</td><td>100 MB to 1 GB</td></tr>
<tr><td>Cost of a question</td><td>table × columns × partitions × blocks that remain</td></tr></tbody></table>`],
 ['rule', 'Say no to these', R`• “Unique users” of a week as a sum of days.<br>
• An average of percentiles, or of rates.<br>
• A new random ID for every repeated attempt.<br>
• “+300” without a name.<br>
• An unlabelled sketch, or two with different seeds.<br>
• A sketch on a bill.<br>
• A Bloom filter that alone decides that something is forbidden or paid.<br>
• “We will add it to the rollup” for a column with a million values.<br>
• A folder per customer and day.<br>
• A silent change of a published number.<br>
• An unknown source counted as zero.`],
 ['viz', 's10_guide', 'Once more, now from memory: say the answer before you click.'],
 ['p', R`<b>You are done when you can</b><br>
1. write a counting rule that two strangers apply in the same way;<br>
2. compute when a counter row jams, and split it;<br>
3. explain why a repeated report changes nothing in your design;<br>
4. build a Bloom filter and a count-min sketch on paper and give their errors;<br>
5. find frequent keys with nine counters, and say what is guaranteed;<br>
6. draw a fair sample from a stream, and give the range of an estimate;<br>
7. explain HyperLogLog to a friend with coins, and join two of them;<br>
8. choose a percentile sketch by the unit of the tolerance;<br>
9. sketch a Parquet file and count the bytes that a question reads;<br>
10. choose partition, sort order and rollups for a given list of questions;<br>
11. explain how two writers change one Iceberg table without a lock;<br>
12. compute the price of a query before it runs;<br>
13. check a number that nobody can recount;<br>
14. defend both interview designs for 50 minutes.`],
 ['p', R`<b>Where it goes on.</b> Workbook 11, Realtime, Social and Feeds, takes the other half of the hearts: how to keep millions of connections open, and how a message reaches the right people. Workbook 12 uses samples and filters for recommendations, and Workbook 14 uses the percentiles of Unit 6 to watch whole systems.`],
 ['ck', { k: 'choice', q: R`Which of these can be computed exactly for a month from exact daily numbers (without raw data)?`, o: [
   [R`Different customers, from the daily numbers of customers`, false, R`The same customer may appear on several days.`],
   [R`Average order value, from daily income and daily number of orders`, true, R`Add both, then divide. That is why one stores the two parts.`],
   [R`The median order value, from daily medians`, false, R`A median is a place. The days cannot be joined without their values or a sketch.`]],
   hint: R`Which one consists of sums?`, sol: R`Sum and number are states that can be joined. The other two need sets, sketches or the raw data.` }],
 ['ck', { k: 'num', q: R`An HLL sketch has 4,096 registers. How large is its standard error in percent? (2 decimals)`, a: 1.63, l: 'percent', hint: R`$1.04 / \sqrt{m}$`, sol: R`$1.04 / 64 = 0.01625$: 1.63 percent, with about 3 KB.`, miss: [[0.81, R`That is 16,384 registers. A quarter of the registers doubles the error.`]] }]
]}
],
practice: [
 [2, R`A city rents out 12,000 bicycles at 900 stations, 150,000 trips per day. Choose for each question the simplest state that is good enough: (a) trips per station and hour; (b) the ten most frequent routes (start, end); (c) different riders in any quarter and district; (d) the time that 95 percent of the trips do not exceed, per station, joined over the week; (e) is this bicycle reported as stolen? (f) questions that the city will only ask next year.`, R`First compute the size of the exact answer.`, R`(a) Sums: 21,600 numbers per day. (b) At most $900 \times 900 = 810{,}000$ routes: exact counters, 6.5 MB. (c) In raw form 55 million trips per year, a normal database can count exactly in seconds. If it must be instant for any combination: HLL per district and day. (d) Histogram with growing boxes per station and day, add the boxes. Not p95 per day and then averaged. (e) A set with at most 12,000 entries: exact. (f) Keep the trips themselves: 55 million rows × 100 bytes = 5.5 GB per year. Too small to throw away, so no sample is needed.<br>A weak answer uses five sketches for a data set that fits into the memory of a laptop.`],
 [2, R`A dashboard shows: “Unique visitors: 1,204,337”. It comes from an HLL sketch with 0.81 percent standard error. List at least four things that are missing or misleading, and write the line as it should be.`, R`Digits, range, period, who.`, R`(1) The last four or five digits are noise: the 95 percent range is 1,184,800 to 1,223,800. (2) No period and no time zone. (3) “Visitors” are probably browsers or accounts, not people. (4) No hint that it is an estimate. (5) No age: up to when, are all sources in? (6) No rule: with or without robots?<br>Better: “About 1.20 million browsers, 1–31 May (UTC), without known robots. Estimate, ±1.6 percent. Data complete.”`],
 [3, R`Service A (web) counts 900,000 different customers per day, service B (app) 700,000. The joined sketch shows 1,590,000. Marketing knows from a survey that about half of the app customers also use the web on the same day. The sketches have the same size and hash function. Find the most probable mistake, and describe two ways to prove it.`, R`Which overlap does the joined number imply?`, R`Implied overlap: $900{,}000 + 700{,}000 - 1{,}590{,}000 = 10{,}000$, about zero within the error (0.81 percent of 1.59 million is 13,000). Expected: 350,000, so about 1.25 million. So the same customers have different keys: another secret key, number against text, “0042” against “42”, a capital letter in the e-mail address, or account ID here and device ID there.<br>Proof 1: take one test customer that uses both, and compare the hash value in both services. Proof 2: golden file: the same 1,000 keys through both programs, compare the bytes. Then repair: one common library for the key, a version in the label, and build the past again from raw events. If those are gone: publish both numbers separately for the past, and no union.`],
 [3, R`A web analytics service has 50,000 shops. For each shop and hour, it stores one HLL with 16,384 registers (12 KB). 95 percent of the cells have at most 100 visitors. How much per day in dense form? And if small cells store a list of 4 bytes per visitor? What else would you change?`, R`$50{,}000 \times 24$ cells`, R`Dense: 1.2 million cells × 12 KB = 14.4 GB per day. Sparse: at most 95 % × 1.2 M × 400 bytes = 456 MB, plus 5 % × 1.2 M × 12 KB = 720 MB: about 1.2 GB, twelve times less.<br>More: nobody asks for one single hour of last year. Keep hours for 14 days, then only days (join 24 hours): $50{,}000 \times 12$ KB at most = 600 MB per day, mostly sparse. And half the registers for old data are possible by folding, if 1.15 percent is enough.`],
 [3, R`For data protection, the lawyer demands: “After 30 days, nobody may be able to recognise a person in the statistics.” The product manager demands: “Reach of a whole year.” Your sketches use a hash with a secret key. Work out a compromise and name what remains impossible.`, R`What does somebody with the key and a list of customers learn from a sketch?`, R`With the key and a list of all customers one can test for each person whether a sketch is compatible with her. For a large sketch this says little, because nearly every register is explained by many people. For a small one (some dozen visitors) it says nearly everything. So small cells are the real danger.<br>Compromise: (1) one yearly key, stored in a key service, usable only by the job that builds sketches, and deleted at the end of the year. Without the key, nobody can test a person any more. (2) After 30 days delete the raw IDs and all cells below 100 people, or join them into larger groups first. (3) Show groups only from 50 people on, reach rounded.<br>Impossible: reach over a period that crosses the end of the year, exact corrections after 30 days (“remove this person from the sketch of March”), new definitions for the past. Both sides sign this list. An answer like “HLL is anonymous, no problem” is weak: it is wrong for small cells and while the key exists.`],
 [3, R`Interview chain: “Your hearts work. Now a talent show wants a <i>vote</i>: 10 minutes, 8 million votes expected, one per account, the winner gets money.” What do you keep, what do you change? Calculate the load.`, R`Which properties of a heart does a vote not have?`, R`Average: $8{,}000{,}000 / 600 = 13{,}300$ per second; in the last minute perhaps five times as much: 67,000 per second. All votes: 8 million × 100 bytes = 800 MB. That is <b>small</b>. So no batches, no sketch: store every vote.<br>Keep: durable log before “ok”, fan-out of one picture (perhaps without numbers, so that nobody follows the leader). Change: identity is (show, account), a unique key in a database divided by account; the second vote gets the answer “already voted, for B”. The time of the <i>server</i> counts for the closing, with a clear rule for messages on the way. Accounts must have existed before the show (robots). Count: a query with grouping, computed twice independently, result with the number of refused votes. Keep the votes until the period for complaints is over, separate from the names.<br>What should the phone do if no answer comes? Ask again with the same vote: the unique key makes it harmless. Weak: “a Redis set of accounts”, without a word about what happens when Redis fails over in the last minute.`],
 [4, R`To save money, you keep only 10 percent of the users (by hash) and build an HLL (0.81 percent) from them. The result is multiplied by 10. Derive the relative error for $N$ true users. For which $N$ does the sampling dominate? Compute for 1 million, 20,000 and 2,000 users.`, R`The number of kept users is binomial. Independent errors add as squares.`, R`Kept: $X$ is binomial with $Np$ and variance $Np(1-p)$. The estimate $X/p$ has the relative standard error $\sqrt{(1-p)/(pN)}$, with $p = 0.1$: $3/\sqrt{N}$.<br>1 million: 0.30 percent. Together with HLL: $\sqrt{0.30^2 + 0.81^2} = 0.86$ percent. 20,000: 2.12 percent, together 2.27. 2,000: 6.7 percent, together 6.76.<br>Equal at $3/\sqrt{N} = 0.0081$: $N = 137{,}000$. Below that, the sample dominates, and a larger sketch would be a waste. Two remarks of a strong answer: the sample must be drawn by <i>user</i>, not by event (from 10 percent of the events you see far more than 10 percent of the users). And small cells must be flagged, or computed from the full data, which is cheap for them.`],
 [4, R`Each morning the live number of plays in Brazil is 3 percent higher than the final one. All other countries: 0.5 percent. It began two weeks ago. You have access to all data. Write your plan of investigation in the right order, with at least five hypotheses and the query that decides each.`, R`Split the difference by reason first. Then by version, network, hour.`, R`Step 0: is it really the plays, and not a shift between countries? Compare the world total. If another country has +2.5 percent in the final number, then the <b>assignment</b> of the country changed (live by network address, final by account).<br>Step 1: take one hour and join live and final by the delivery ID. Three lists: only live, only final, in both. Everything else follows from the first list. What do these events have in common?<br>Hypotheses: (1) Repeats: the list contains the same ID several times. Group by ID. Reason: a new app version or a telephone network with long pauses that repeats after the live memory for IDs has expired. (2) Robots: removed only at night. Group by network and hour. (3) Day boundary: live in UTC, final in local time (or the reverse), or a changed summer-time rule. Look at the hours next to midnight. (4) Late events: would make the final number <i>larger</i>, so they cannot be the cause. (5) A join in the final job drops rows, for example a new state or show without an entry in a table. Count rows before and after each join. (6) Unsigned deliveries of a new partner app in Brazil.<br>Then: what happened two weeks ago? Look at the list of releases and rule versions, with the first day of the deviation. After the repair: an alarm on the difference by <i>reason</i>, not only on the total. A weak answer begins with “I would look at the code of the stream processor”.`],
 [4, R`Complete design: a company sells an API, 2 million calls per second, 300 entrance servers, 40,000 customers. Needed: (a) an invoice per month, exact; (b) a chart for customers, one minute old; (c) a limit: whoever has used up his monthly quota is stopped, with an overrun of at most 0.1 percent; (d) p99 per customer and hour. Give the data flow, the sizes, and what happens when an entrance server dies.`, R`Add up in each entrance server. What is the name of its report? How does one share a quota?`, R`<b>Collect:</b> each entrance server adds up per customer in memory and closes a package every 10 seconds: (server, start number, package 812) → list of (customer, calls, errors, bytes, histogram of the times). The package is frozen, written to its own disk, and sent to a log until ok. Name = (server, start number, package), so repeats are harmless.<br><b>Sizes:</b> single calls would be 200 MB per second, 17 TB per day. With on average 5,000 customers per server and minute: $300 \times 1{,}440 \times 5{,}000 = 2.2$ billion rows per day at minute level; at 40 bytes 86 GB per day. Joined over the servers: at most $40{,}000 \times 1{,}440 = 58$ million rows per day. That goes into a column store, sorted by customer.<br><b>(a)</b> Exact sums from the packages after closing each day (packages complete? every server has a gapless sequence, so a missing one is visible). Bill lines as in Lesson 5. <b>(b)</b> The table per minute. <b>(d)</b> DDSketch per customer and minute, added up to hours; percentiles are read at the end.<br><b>(c)</b> Checking a central counter for each call is too slow and too hot. A quota service gives each server portions: with 300 servers and a permitted overrun (or unused rest) of 0.1 percent, the portions outside together may be at most 0.1 percent of the quota. So near the end portions of about $0.001/300$ of the quota, larger ones at the beginning. Small customers live on few servers, so route them by hash to 3 of the 300. A portion has an expiry time; if a server dies, its rest comes back after that.<br><b>A server dies:</b> its memory holds at most 10 seconds of counts. Either write each call into a local log first (exact, costs disk), or accept the loss in favour of the customer and say so in the contract. A strong answer calculates it: 6,667 calls per second × 10 s = 67,000 calls per crash, against 173 billion per day.`]
] });
}
