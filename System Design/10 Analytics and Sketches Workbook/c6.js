{
COURSE.push({ id: 'c6', num: '6', title: 'The slowest one percent', blurb: 'An average hides the people who wait. Percentiles show them, and break as soon as you average, merge or shorten them carelessly. Keep the shape of the data, and know what your sketch really promises.', lessons: [

{ id: 'l1', lv: 1, title: 'The average pizza is always warm', goal: 'Read a percentile from a sorted list, and say what it tells that the average does not.', b: [
 ['p', R`A pizza company advertises: “Delivered in 28 minutes on average”. Last night 20 pizzas were delivered. Nineteen customers waited between 14 and 41 minutes. One waited an hour and a half, and he is the one who writes about it on the internet.`],
 ['viz', 's10_pizza', 'Move the slowest pizza to 120 minutes. What happens to the average? What happens to p95? And to p100?'],
 ['rule', 'Percentile', R`Sort the values. <b>p95</b> is the smallest value for which at least 95 percent of all values are not larger. With $N$ values, it stands at place $\lceil 0.95 \cdot N \rceil$ (round up).<br><br>
p50 is also called the <b>median</b>: half of the customers waited longer.`],
 ['p', R`Workbooks 01 and 02 use percentiles for waiting times of computers, and also explain what slow requests do to a page that needs a hundred of them. Here we look at the numbers themselves: how to store them, how to join them, and how wrong they may be.`],
 ['ex', 'By hand', R`20 deliveries, sorted: 14, 16, 17, 18, 19, 20, 21, 21, 22, 23, 24, 25, 26, 27, 28, 30, 32, 35, 41, 95.`, [
   R`p50: place $0.5 \times 20 = 10$, so 23 minutes.`,
   R`p90: place 18, so 35 minutes. p95: place 19, so 41 minutes.`,
   R`p99: $0.99 \times 20 = 19.8$, rounded up 20: 95 minutes.`,
   R`Average: 27.7. Only 6 of the 20 waited longer than that ✓ One slow pizza pulls it up by more than three minutes.`]],
 ['p', R`Always say <b>what</b> was measured, from where to where. From “order received” to “bell rings”, or from “pizza in the oven”? And who is missing? Orders that were cancelled after 90 minutes do not appear among the deliveries. A percentile of the finished ones is then too friendly, exactly when things are bad.`],
 ['trap', R`“Our p99 is 2 seconds, so only 1 percent of our users ever see that.” One percent of the <i>requests</i>, not of the users. Somebody who makes 100 requests a day meets such a one with a chance of $1 - 0.99^{100} = 63$ percent.`],
 ['ck', { k: 'num', q: R`Ten waiting times, sorted: 3, 4, 4, 5, 6, 7, 9, 12, 20, 60. What is p80?`, a: 12, l: 'minutes', hint: R`Place $0.8 \times 10 = 8$.`, sol: R`The eighth value is 12. 80 percent waited 12 minutes or less.`, miss: [[20, R`That is place 9, so p90.`]] }],
 ['ck', { k: 'choice', q: R`The slowest pizza needed 95 minutes, and tomorrow it needs 180. All others stay the same. Which number does <i>not</i> move (20 pizzas)?`, o: [
   [R`The average`, false, R`It rises by $85 / 20 = 4.25$ minutes.`],
   [R`p95`, true, R`It stands at place 19. What the last one does is of no interest to it.`],
   [R`p99`, false, R`With 20 values, p99 is place 20: the slowest one itself.`]],
   hint: R`Which places do they stand at?`, sol: R`A percentile looks at a place and not at the size of what lies behind it. That is its strength, and a weakness: nobody sees how bad the last 5 percent are.` }]
]},

{ id: 'l2', lv: 2, title: 'You cannot average percentiles', goal: 'Show why the p95 of two kitchens does not give the p95 of both, and what can be said for certain.', b: [
 ['p', R`Kitchen A delivers with a p95 of 30 minutes, kitchen B with 107. The company wants one number. Average: 68. The real p95 of all orders is 38. What went wrong?`],
 ['viz', 's10_twok', 'Kitchen B gets 5 percent of the orders. Move this share from 0 to 20 percent and watch the green bar. Can you find a rule that computes it from the two blue ones?'],
 ['p', R`The two blue numbers never change, and the green one goes through the whole range between them. So no formula in the world can compute it from the two blue numbers alone. Also the weighted average is wrong, and not always by a little. The lab has a drastic case: a fast group with 9,500 requests (p99 = 40 ms) and a slow group with 500 (p99 = 1,451 ms). Average 745, weighted average 111, truth 617.`],
 ['rule', 'What is certain', R`The percentile of the whole lies <b>between the smallest and the largest</b> of the parts. Nothing more can be said.<br><br>
To join percentiles, join the <b>values</b> or a summary of their <b>distribution</b>, and read the percentile at the end. Add first, read last.`],
 ['ex', 'Why between?', R`$a$ is the smaller p95, $b$ the larger one.`, [
   R`At the value $b$, in <i>each</i> kitchen at least 95 percent of the orders are done. (For the slower kitchen by definition, for the other one long before.)`,
   R`So also of all orders together at least 95 percent are done at $b$. The common p95 is at most $b$.`,
   R`Below $a$, in <i>each</i> kitchen fewer than 95 percent are done. So also in total fewer.`,
   R`The common p95 is at least $a$ ✓ For the average this is true as well, but there the weights give the exact place. Here they do not.`]],
 ['p', R`The same mistake hides in <b>time</b>. “The average of the p99 of all minutes of the day” is a popular line on dashboards. A quiet minute at night with 5 requests counts as much as a busy one with 50,000. And “p99 of the p99 values” is yet another number that describes nobody.`],
 ['p', R`What about the <b>maximum</b> of the p99 values of all servers? That is honest, if you name it so: “the p99 of the worst server”. By the rule above it is an upper limit for the common p99. Good for an alarm, not a statement about all customers.`],
 ['trap', R`A tool that does it silently. You store p50, p95 and p99 per minute and server, and choose “last week” in the chart. The tool must turn 10,080 values into one point, and takes the average. No warning, no mark. If a percentile is stored as a finished number, its life ends there.`],
 ['ck', { k: 'choice', q: R`Server 1 has p95 = 80 ms, server 2 has p95 = 120 ms. Which value is possible for the p95 of all requests together?`, o: [
   [R`70 ms, if most requests go to server 1`, false, R`Below 80 ms, fewer than 95 percent are done on both servers.`],
   [R`118 ms`, true, R`Possible, if most requests go to server 2. Everything from 80 to 120 can occur.`],
   [R`130 ms, if the servers disturb each other`, false, R`At 120 ms at least 95 percent are done on both, so also in total.`]],
   hint: R`Between the smallest and the largest.`, sol: R`The numbers alone allow the whole range from 80 to 120.` }],
 ['ck', { k: 'num', q: R`Server A: 100 requests, all with 10 ms. Server B: 100 requests, 90 with 10 ms and 10 with 500 ms. What is the p95 of all 200 requests, in ms?`, a: 10, l: 'ms', hint: R`Sort all 200. Which value stands at place 190?`, sol: R`190 requests have 10 ms, 10 have 500 ms. Place 190 is still 10 ms. (p95 of A is 10, of B it is 500. The average, 255, is far from everything.)`, miss: [[255, R`That is the average of the two percentiles.`], [500, R`500 ms begins at place 191.`]] }]
]},

{ id: 'l3', lv: 2, title: 'Count in boxes', goal: 'Build a histogram that can be joined, read a percentile from it, and state its uncertainty.', b: [
 ['p', R`We cannot store every delivery time for ever. So give up the exact values, and keep how many fell into each <b>box</b>: 0 to 10 minutes, 10 to 20, and so on. Such a list of counts is a <b>histogram</b>. And counts can be added.`],
 ['viz', 's10_boxes', 'Look for p95 with boxes of 10 minutes, then with 30 minutes. What does the method know for certain, and what does it only guess?'],
 ['rule', 'Percentile from boxes', R`<b>1.</b> Compute the place: $\lceil q \cdot N \rceil$.<br>
<b>2.</b> Add up the boxes from the left until the place is reached. The value lies in this box. <b>That is certain.</b><br>
<b>3.</b> If one number is needed, guess inside the box, as if its values were spread evenly. <b>That is a guess.</b><br><br>
<b>Join:</b> add box by box. The boundaries must be equal.`],
 ['ex', 'Two kitchens', R`Boxes: 0–10, 10–20, 20–30, 30–45, 45–60, above 60. Kitchen A: 20, 260, 400, 100, 15, 5. Kitchen B: 0, 40, 80, 50, 25, 5.`, [
   R`Add: 20, 300, 480, 150, 40, 10. Together 1,000 orders.`,
   R`p97: place 970. Added up: 20, 320, 800, 950, 990. So it lies in the box 45–60.`,
   R`Guess inside: the 20th of 40 values, so half way: $45 + 0.5 \times 15 = 52.5$.`,
   R`Safe statement: “p97 is between 45 and 60 minutes” ✓ p99.5 is in the last box. There we only know “more than 60”.`]],
 ['p', R`<b>Where to put the boundaries?</b> A boundary is a place of exact knowledge. If the promise to the customer is “within 30 minutes”, put a boundary exactly at 30. Then “what share kept the promise?” is exact, for ever, and for any sum of kitchens and days: $800 / 1{,}000 = 80$ percent. This share is often the better number anyway: it can be added, compared, and everybody understands it. (Workbook 14 builds its targets on it.)`],
 ['p', R`Many systems store the boxes <b>cumulated</b>: “up to 10: 20, up to 20: 320, up to 30: 800, …”. It is the same information. Then each number is “how many were at most this slow”, and you can drop a boundary later without computing anything again.`],
 ['trap', R`The last box. If it begins at 60 minutes, then p99 is “60” on the chart, whether the slowest pizzas take 61 minutes or five hours. The line is flat, everything looks calm, and the kitchen is burning. Raise the last boundary until almost nothing is above it, and show the share above it as an own number.`],
 ['ck', { k: 'num', q: R`Boxes 0–100 ms: 700, 100–200 ms: 200, 200–400 ms: 80, 400–800 ms: 20. What is p94, guessed evenly inside the box, in ms?`, a: 300, l: 'ms', hint: R`Place 940. 900 are in the first two boxes.`, sol: R`The 40th of 80 values in the box 200–400: $200 + 0.5 \times 200 = 300$ ms.`, miss: [[200, R`That is the beginning of the box.`]] }],
 ['ck', { k: 'choice', q: R`Kitchen A uses the boundaries 10, 20, 30, 60. Kitchen B uses 15, 30, 45, 60. What can be joined exactly?`, o: [
   [R`Nothing, because the lists of boundaries are different`, false, R`There are common boundaries.`],
   [R`Everything, if you spread the counts of B evenly over the boxes of A`, false, R`Then you mix guesses into the counts, and nobody sees it afterwards.`],
   [R`The counts up to 30 and up to 60, because both have these boundaries`, true, R`Joined boxes: 0–30, 30–60, above 60. Coarser, but exact.`]],
   hint: R`Which boundaries do both have?`, sol: R`Boundaries can be removed without error, never added. So agree on them before you start.` }]
]},

{ id: 'l4', lv: 3, title: 'Boxes that grow', goal: 'Choose boundaries that guarantee the same percentage error everywhere, and prove it.', b: [
 ['p', R`Boxes of 10 ms are fine for a value of 500 ms and useless for a value of 3 ms. Boxes of 1 ms are fine for both, but up to one hour you would need 3.6 million of them. What people want is an error in <b>percent</b>: 3 ms ± 1 percent, one hour ± 1 percent. So let the boxes grow with the values.`],
 ['viz', 's10_grow', 'Set 10 percent and move the value. When is the answer exact, when is it worst? Then set 1 percent and look at the number of boxes.'],
 ['rule', 'DDSketch', R`Choose the error $\alpha$. Let $\gamma = \frac{1 + \alpha}{1 - \alpha}$. Box $i$ holds all values from $\gamma^{i-1}$ up to $\gamma^i$.<br>
<b>Add:</b> $i = \lceil \log_\gamma x \rceil$, raise counter $i$.<br>
<b>Answer for box i:</b> $\frac{2\gamma^i}{\gamma + 1}$.<br><br>
Every percentile is wrong by at most $\alpha$, as a share of its value. (Masson, Rim and Lee, 2019)`],
 ['ex', 'The proof', R`A true value $x$ lies in box $i$, so $\gamma^{i-1} \lt x \le \gamma^i$. We answer $y = \frac{2 \gamma^i}{\gamma + 1}$.`, [
   R`Largest value of the box, $x = \gamma^i$: $\frac{y}{x} = \frac{2}{\gamma + 1}$. Error: $1 - \frac{2}{\gamma+1} = \frac{\gamma - 1}{\gamma + 1}$.`,
   R`Smallest value, $x = \gamma^{i-1}$: $\frac{y}{x} = \frac{2 \gamma}{\gamma + 1}$. Error: $\frac{2\gamma}{\gamma + 1} - 1 = \frac{\gamma - 1}{\gamma + 1}$. The same.`,
   R`Insert $\gamma = \frac{1 + \alpha}{1 - \alpha}$: $\gamma - 1 = \frac{2\alpha}{1 - \alpha}$, $\gamma + 1 = \frac{2}{1 - \alpha}$. The quotient is $\alpha$ ✓`,
   R`And the place is counted exactly, since each box knows how many it holds. So the percentile is in the right box, always.`]],
 ['p', R`<b>How many boxes?</b> $\ln(\text{largest} / \text{smallest}) / \ln \gamma$. From 1 ms to 1 hour with $\alpha = 1$ percent: $15.1 / 0.02 = 755$ boxes, about 6 KB, for a thousand values or a trillion. If the memory must have a fixed limit, join the <i>lowest</i> boxes into one. Then the promise is lost for small percentiles, and p99 keeps it. Values of 0 get their own counter, negative ones a second set of boxes.`],
 ['p', R`<b>Joining:</b> add the counters with the same number. Two sketches with the same $\gamma$ give exactly the sketch of all values. Order and grouping do not matter. (But the same sketch twice counts twice.)`],
 ['p', R`This idea is in many tools today. The <b>native histograms</b> of Prometheus (stable since 2025) and the exponential histograms of OpenTelemetry use $\gamma = 2^{1/2^s}$. With $s = 3$ each box ends 1.09 times as high as it begins, so the error is at most 4.3 percent. Because each finer scale cuts each box exactly in two, two histograms of different fineness can be joined: make the finer one coarser first.`],
 ['trap', R`An error in percent of the <i>value</i> is not an error in percent of the <i>place</i>. DDSketch says “p99 is 800 ms ± 8 ms”. It says nothing like “between p98.9 and p99.1”. If very many values are almost equal, a small shift in value may pass over half of all orders. For a time in milliseconds this is what you want. For a ranking (“which place am I in?”) it is not.`],
 ['ck', { k: 'num', q: R`You choose $\alpha = 0.2$. How large is $\gamma$?`, a: 1.5, l: 'γ', hint: R`$1.2 / 0.8$`, sol: R`1.5. The boxes end at 1, 1.5, 2.25, 3.375 and so on.` }],
 ['ck', { k: 'choice', q: R`A sketch with $\alpha = 1$ percent covers 1 ms to 1 second with about 345 boxes. How many does it need for 1 ms to 1,000 seconds?`, o: [
   [R`About 690`, true, R`$\ln(1{,}000{,}000)$ is twice $\ln(1{,}000)$. A thousand times the range, twice the boxes.`],
   [R`About 345,000, because the range is a thousand times larger`, false, R`That would be true for boxes of equal width.`],
   [R`About 355, because ten more boxes are enough for the large values`, false, R`Each factor of 10 costs the same number of boxes: 115.`]],
   hint: R`Logarithm of the range.`, sol: R`$2 \times 345 = 690$. The number grows with the logarithm of the range.` }]
]},

{ id: 'l5', lv: 3, title: 'Small groups at the ends', goal: 'Explain how a t-digest spends its memory, and why its good results are not a promise.', b: [
 ['p', R`DDSketch needs to know nothing about the data, but its boxes stand at fixed places. Another idea: put the boxes where the <b>data</b> are, and make them small where people look. Nobody asks for p51.3. Everybody asks for p99 and p99.9.`],
 ['p', R`Sort the values and cut them into <b>groups</b> of neighbours. Keep for each group only its average and its size. Allow large groups in the middle and only tiny ones at both ends. This is the <b>t-digest</b> (Ted Dunning, about 2013). It is found in many databases, for example Elasticsearch.`],
 ['viz', 's10_groups', 'Compare the group at p50 with the one at p99, and then at p99.5. Raise the setting to 100: how many percent does the outermost group hold?'],
 ['rule', 'The size rule', R`A group in the middle may hold a large share of all values. Towards the ends the allowed share shrinks like $\sqrt{q (1 - q)}$ (or, in a stricter version, like $q(1-q)$).<br><br>
With the setting $\delta = 100$, a group at the median holds about 3 percent, the outermost one 0.1 percent. The whole summary has 50 to 100 groups, 1 to 2 KB.`],
 ['p', R`<b>Reading:</b> walk over the groups until the wanted place is reached, and draw a straight line between the averages of two neighbouring groups. The smallest and the largest value are stored exactly. <b>Joining:</b> put the groups of all sketches together, sort by average, and unite neighbours as long as the size rule allows it.`],
 ['ex', 'How good is it?', R`In the lab, request times on two servers, joined. Error of the value at p50, p99 and p99.9.`, [
   R`t-digest: −0.1, +1.9 and +5.6 percent.`,
   R`DDSketch with 1 percent: −0.9, +0.5 and −0.6 percent.`,
   R`Now nasty data: numbers from $10^{-30}$ to $10^{30}$, on four servers. DDSketch stays below 1 percent, everywhere.`,
   R`t-digest: the median is wrong by a factor of 89, and lies 3.3 percentage points away from the right place ✗`]],
 ['p', R`Why? Within a group, t-digest assumes that the values are spread smoothly around the average. For waiting times that is nearly true. If a group contains 0.001 and 1,000,000, the average 500,000 describes nobody. In 2021 Cormode and others built inputs for which the error becomes almost as large as you like. So: <b>no guarantee</b>, for ordinary data usually very good.`],
 ['p', R`A second surprise: the result depends on the <b>order</b> of joining. A joined with B and then with C gives slightly other groups than B with C and then A. If a report is computed twice, the numbers may differ in the third digit. Tell the accountants before they find out.`],
 ['trap', R`“p99.99 from the t-digest” for 5,000 requests. The outermost group holds 5 values, and p99.99 is the largest one. The sketch is not the problem: the <i>data</i> do not contain a p99.99. You need at least 10,000 values before this number means anything, and far more before it is stable (Lesson 8).`],
 ['ck', { k: 'num', q: R`A group at the end of a t-digest holds 0.1 percent of 2 million values. How many values is that?`, a: 2000, l: 'values', hint: R`One thousandth.`, sol: R`2,000 values, of which only the average is known. For p99.99 (the last 200) the sketch must guess inside this group, helped by the exact maximum.` }],
 ['ck', { k: 'choice', q: R`Which sentence about the t-digest is right?`, o: [
   [R`It promises at most 1 percent error for p99, because the groups at the ends are small`, false, R`Small groups make it likely, for smooth data. There is no promise.`],
   [R`It is good in practice for smooth data, and can fail completely for strange data`, true, R`Both have been measured. Decide if a promise is needed.`],
   [R`It is only an approximation in the middle. At the ends it is exact`, false, R`Only the smallest and the largest value are exact.`]],
   hint: R`Is there a guarantee?`, sol: R`For a dashboard with waiting times: fine. For a contract with a penalty: take a method with a promise.` }]
]},

{ id: 'l6', lv: 4, title: 'Throw half away, double the rest', goal: 'Build a KLL sketch, show that its error has no tendency, and estimate its size.', b: [
 ['p', R`We want a promise that holds for <b>every</b> kind of data, even for things that have only an order and no distance, such as words. Boxes and averages are then impossible. All that remains is: keep some of the original values, and remember how many each of them stands for.`],
 ['viz', 's10_kll', 'Step until level 1 is full. What does the coin decide? Then run it to the end: 96 values, and how many are kept?'],
 ['rule', 'KLL', R`There are <b>levels</b>. A value on level 1 stands for 1 value, on level 2 for 2, on level 3 for 4, and so on.<br>
When a level is full: sort it, toss <b>one</b> coin, and send either all values at odd places or all at even places one level up. Throw the others away.<br><br>
<b>Read:</b> sort all kept values, add up their weights until the place is reached. <b>Join:</b> put equal levels together and compact what is too full. (Karnin, Lang and Liberty, 2016)`],
 ['ex', 'Why the error has no preferred side', R`Look at some value $x$, and at one level with an even number of sorted values of weight $w$. Let $s$ of them be smaller than or equal to $x$. Before: together weight $s \cdot w$. After: the survivors below $x$, each with weight $2w$.`, [
   R`$s$ even, for example 4: odd places 1, 3 or even places 2, 4. Either way 2 survivors, weight $2 \cdot 2w = 4w$. No error at all.`,
   R`$s$ odd, for example 5: odd places 1, 3, 5 give 3 survivors, weight $6w$. Even places 2, 4 give 2 survivors, weight $4w$.`,
   R`So the place of $x$ shifts by $+w$ or $-w$, each with the chance ½. On average 0 ✓`,
   R`Many independent coins, each with the average 0: the errors mostly cancel out.`]],
 ['p', R`<b>How large is the sum?</b> A level with weight $w$ and room for $k$ values is emptied about $\frac{N}{w k}$ times, and each time the place shifts by at most $w$. Independent shifts add up like squares: $\frac{N}{wk} \cdot w^2 = \frac{N w}{k}$. The heaviest level has $w \approx N/k$, which gives $(N/k)^2$. The lower ones give half, a quarter, and so on. So the typical shift is at most about $\sqrt 2 \cdot \frac{N}{k}$. With $k = 200$: below 0.7 percent of $N$, whatever $N$ is.`],
 ['p', R`The elegant last step of the paper: low levels hurt little, so they may be <b>smaller</b>. Their size shrinks by a factor of ⅔ from level to level downwards. The sum of all levels is then about $3k$, no matter how many levels there are. In the lab: $N = 100{,}000$, $k = 200$, about 340 values kept, error of the median 0.43 percent of the places on average, 1.4 at worst. Libraries state for $k = 200$ about 1.3 percent for one question (with 99 percent certainty).`],
 ['trap', R`A coin that is not one. A program always takes the odd places, “so that tests are repeatable”. Then each compaction pushes the places in the same direction, and with every join the error grows: the median drifts. Use a real random source, and for tests a fixed <i>seed</i>. And if the order of the data depends on their size, never choose by position in the stream.`],
 ['ck', { k: 'vec', q: R`A full level with weight 1 contains, sorted: 2, 3, 5, 8, 9, 12. The coin says “even places”. Which three values go up?`, a: [3, 8, 12], l: ['first', 'second', 'third'], hint: R`Places 2, 4 and 6.`, sol: R`3, 8 and 12, now with weight 2 each. Together they still stand for 6 values.`, miss: [[[2, 5, 9], R`Those are the odd places.`], [[2, 8, 12], R`The even <i>places</i>, not the even numbers.`]] }],
 ['ck', { k: 'num', q: R`In this level, how many values are ≤ 5, counted with weights, after the even places have won (before: 3)?`, a: 2, l: 'values', hint: R`Which survivors are ≤ 5?`, sol: R`Only the 3, with weight 2. The place of 5 fell from 3 to 2. With the odd places (2, 5, 9) it would have risen to 4. On average 3 ✓`, miss: [[1, R`It counts double now.`], [4, R`That is the other side of the coin.`]] }]
]},

{ id: 'l7', lv: 4, title: 'Which promise do you need?', goal: 'Distinguish errors of place and errors of value, prove that an exact median is expensive, and choose a sketch by its promise.', b: [
 ['p', R`“This sketch has an error of 1 percent.” One percent of <b>what</b>? There are two completely different answers, and with a long tail they are worlds apart.`],
 ['viz', 's10_promise', 'Ask for p99 with a place error of 1 point. What may the answer be? Then ask for p50. Then make the tail shorter.'],
 ['rule', 'Two promises', R`<b>Place (rank error):</b> “The answer is some value between p98 and p100.” In minutes, that can be anything.<br>
<b>Value (relative error):</b> “The answer is 151 minutes ± 1 percent.” In places, that can be anything.<br><br>
Neither follows from the other.`],
 ['p', R`<table class="t"><thead><tr><th>Summary</th><th>Promises</th><th>Size</th><th>Good for</th></tr></thead><tbody>
<tr><td>fixed boxes</td><td>the right box, exactly</td><td>number of boxes</td><td>“share within 30 minutes”</td></tr>
<tr><td>DDSketch, native histograms</td><td>value ± α</td><td>grows with ln(range)</td><td>times, sizes, prices</td></tr>
<tr><td>KLL</td><td>place ± ε, very likely</td><td>fixed, some KB</td><td>anything with an order, also words</td></tr>
<tr><td>REQ (a relative of KLL)</td><td>place, finer towards one end</td><td>some KB more</td><td>p99.9 with a promise about places</td></tr>
<tr><td>t-digest</td><td>nothing</td><td>1–2 KB</td><td>smooth data on dashboards</td></tr></tbody></table>`],
 ['p', R`The lab shows it with numbers from $10^{-30}$ to $10^{30}$. KLL finds the median with a place error of 0.47 points. Excellent. The value is 53 percent too low, because neighbours in this list are far apart. DDSketch hits the value to 0.3 percent. Both keep their word.`],
 ['p', R`<b>Can a small sketch be exact?</b> For sums and maxima, yes. For the median, never. Here is why:`],
 ['ex', 'An exact median needs all the data', R`Suppose a program reads $n$ different numbers and has only its memory $S$ left. After it come more numbers, and at the end it must say the exact median.`, [
   R`You may choose what comes next. Append $n$ numbers that are all larger than everything so far: the median of the $2n$ values is now the <i>largest</i> of the first $n$.`,
   R`With a few less large ones and some very small ones, the median becomes the second largest, the third largest, … each of the first $n$ values, as you wish.`,
   R`Copy the memory $S$ and play all these endings, one after the other. The program must give out all $n$ numbers.`,
   R`So all $n$ numbers must be in $S$. It cannot be smaller than the data itself ✓ The same argument works for “exactly how many different”.`]],
 ['p', R`So every small summary of this kind gives something up. The honest ones say what: DDSketch gives up the exact value, KLL the exact place and one percent of certainty, t-digest the promise.`],
 ['trap', R`Reading a certificate at the wrong place. “KLL, 1.3 percent error, so our p99.9 is right to 1.3 percent.” The promise allows an answer anywhere from p98.6 up to the maximum. For p99.9 it promises <i>nothing</i> on the upper side. In the lab the value was still only 6 percent off, but that was luck and friendly data.`],
 ['ck', { k: 'choice', q: R`A shop wants to know: “Which price separates the cheapest 50 percent of the orders from the rest?” Prices go from 1 cent to 100,000 dollars. An error of ±1 percent <i>of the orders</i> is fine. Which promise fits?`, o: [
   [R`A promise about the value, because prices are values`, false, R`The tolerance is given in orders, not in dollars.`],
   [R`A promise about the place, for example KLL`, true, R`“Between p49 and p51” is exactly this promise.`],
   [R`No promise is needed, because the median is always easy`, false, R`In the lab, the t-digest failed exactly at the median, with widely spread data.`]],
   hint: R`In which unit is the tolerance?`, sol: R`Tolerance in orders: place. Tolerance in dollars or percent of the price: value.` }],
 ['ck', { k: 'num', q: R`A KLL sketch has a place error of at most 1.5 percentage points. You ask for p97. Up to which percentile may the value lie that you get?`, a: 98.5, l: 'th percentile', hint: R`$97 + 1.5$`, sol: R`Between p95.5 and p98.5. If p98.5 is three times as large as p97, the answer may be three times too high, and the promise is still kept.` }]
]},

{ id: 'l8', lv: 3, title: 'Few values, short disturbances', goal: 'Calculate how much a percentile varies by chance, and how long a window may be before it hides an incident.', b: [
 ['p', R`Even with all values stored exactly, a percentile can fool you, in two ways. The window is too small, and chance draws the line. Or the window is too large, and a real disturbance drowns in it.`],
 ['viz', 's10_noise', 'Set 1,000 orders and p99. Then 100 orders. How many orders are needed until the orange range becomes narrow? Compare with p50.'],
 ['rule', 'The range by chance', R`The true p99 is fixed. In a window of $N$ values, the number of values below it is $Nq \pm 1.96 \sqrt{N q (1 - q)}$ in 95 of 100 cases. So the shown value is one of the values at the places
$$N q \pm 1.96 \sqrt{N q (1 - q)}.$$`],
 ['ex', 'p99 of one minute', R`Two services, one with 60 requests per minute, one with 60,000.`, [
   R`60 requests: p99 is place 60, the <b>slowest one</b>. With a chance of $0.99^{60} = 55$ percent, none of the slowest 1 percent of all requests is in this minute at all.`,
   R`So the line jumps up and down although nothing changes. It shows the maximum of a small sample.`,
   R`60,000 requests: place $59{,}400 \pm 48$. The values from p98.92 to p99.08. That is a calm line.`,
   R`Rule of thumb: at least $100 / (1 - q)$ values, for p99 ten thousand ✓ Below that, choose a longer window or a lower percentile.`]],
 ['p', R`Now the other side. For three minutes, 30 percent of all orders were very slow. Does the p99 of the hour see it?`],
 ['viz', 's10_dilute', 'Three minutes with 30 percent slow orders. How long may the window be until p99 no longer notices? Then make the disturbance milder: 10 percent.'],
 ['p', R`In a window of $W$ minutes, the share of slow orders is $\frac{3}{W} \times 30$ percent. p99 becomes slow only if this is more than 1 percent, so for $W \lt 90$. In a report per day it is invisible: 0.06 percent of the orders. And still, during these three minutes nearly every third customer suffered.`],
 ['p', R`So keep both: <b>short</b> windows for finding disturbances (with enough values!), <b>long</b> ones for reports. This is easy if you store the histogram per minute and join. Do not store finished percentiles per hour. And add numbers that do not drown: how many <i>minutes</i> of the day were bad, and how many orders were above the limit in total.`],
 ['trap', R`Drawing a line where nothing was measured. In a minute without orders, there is no p99. Not 0, not the last value. The chart should have a gap. If the tool draws 0, the service looks fastest exactly when it is down.`],
 ['ck', { k: 'num', q: R`A window contains 400 requests. How far may the place of p90 vary, in the ± of $1.96\sqrt{Nq(1-q)}$? (1 decimal place)`, a: 11.8, l: 'places', hint: R`$\sqrt{400 \times 0.9 \times 0.1} = 6$`, sol: R`$1.96 \times 6 = 11.76$. So the value lies between places 348 and 372, that is between p87 and p93.`, miss: [[6, R`Multiply by 1.96 for 95 of 100 cases.`]] }],
 ['ck', { k: 'num', q: R`For 5 minutes, 20 percent of the requests are very slow. From which window length on (in minutes) does p99 stop showing it? (equal traffic in all minutes)`, a: 100, l: 'minutes', hint: R`$5 \times 20 / W = 1$`, sol: R`$W = 100$ minutes. In a longer window, less than 1 percent is slow.` }]
]},

{ id: 'l9', lv: 3, title: 'From the machine to the chart', goal: 'Send histograms so that repeats, restarts and missing machines cannot falsify the percentile.', b: [
 ['p', R`Three ovens, three histograms per minute, one chart. All the maths of this unit is useless if the same histogram is added twice on the way. An extra copy does not look like an error. It looks like a kitchen with more orders.`],
 ['viz', 's10_path', 'Play “Just add” to the end. Which oven has too much weight now? Then play “With a name”.'],
 ['rule', 'What travels with a histogram', R`<b>Name:</b> source, life of the source (start time), minute, version. The same name <b>replaces</b>, it is never added.<br>
<b>Shape:</b> kind of sketch, boundaries or $\gamma$, unit (ms or s!), what was measured.<br>
<b>Coverage:</b> how many sources should report, how many did.<br><br>
Add only at the end, or once per closed minute.`],
 ['p', R`<b>Differences or totals?</b> A source can send “in this minute: 500” or “since my start: 81,200”. You know the choice from Unit 2. Totals survive lost messages: the next one contains everything. After a restart they begin at 0, and the reader must notice (the number falls, or the start time is new). Differences are simpler to add, but each lost one is gone, and each doubled one counts twice. Prometheus works with totals, many other systems with differences. Mixing both in one sum gives nonsense.`],
 ['ex', 'What the double histogram did', R`Ovens 1 and 2: 800 orders, of which 8 were slow. Oven 3: 200 orders, 6 slow.`, [
   R`Right: 14 of 1,000 orders are slow, 1.4 percent.`,
   R`Oven 3 counted twice: 20 of 1,200, 1.67 percent.`,
   R`If oven 3 had sent 1.0 percent more and the limit were at 1.5, the alarm would ring at night for a lost network packet.`,
   R`The other way: if oven 3 is <i>missing</i>, 8 of 800 = 1.0 percent. Everything looks better because the worst one is silent ✗ So always show “2 of 3 reported”.`]],
 ['p', R`<b>The bill.</b> Each combination of labels is an own histogram: 200 machines × 20 paths × 5 result codes × 30 boxes = 600,000 counters, new every 15 seconds. Add the label “customer” with 10,000 values, and the system dies. Before you add a label, multiply. Often it helps to reduce the machines early: a collector adds the 200 machines of a region and drops the label “machine”. Then you can no longer ask which machine was slow, so keep that for some hours, and the sum for a year.`],
 ['p', R`<b>From number to example.</b> A histogram says that 14 orders were slow, but not <i>which</i>. Store beside each box the ID of one or two orders that fell into it (an <i>exemplar</i>, drawn with the basin of Unit 4). Then a click on the peak in the chart leads to a real case (Workbook 14 follows it through all services).`],
 ['trap', R`Units. One service measures in seconds, another in milliseconds, both call it <code>duration</code>. The sum has a beautiful second hill at the left, near zero, and p50 halves. Write the unit into the name: <code>delivery_seconds</code>.`],
 ['ck', { k: 'num', q: R`A system has 50 machines, 12 paths and 3 result codes, and each histogram has 40 boxes. How many counters are that?`, a: 72000, l: 'counters', hint: R`Multiply everything.`, sol: R`$50 \times 12 \times 3 \times 40 = 72{,}000$. A new label with 10 values makes it 720,000.` }],
 ['ck', { k: 'choice', q: R`A source sends totals since its start: 900, 950, then 30, then 80. How many events happened from the first message to the last?`, o: [
   [R`−820, because the total fell from 900 to 80`, false, R`Counters do not fall. The source was restarted.`],
   [R`130: 50 before the restart and 80 after it`, true, R`950 − 900 = 50. Then a new life begins at 0 and reaches 80. What happened between 950 and the restart is lost.`],
   [R`1,960, the sum of all messages`, false, R`Totals must not be added up.`]],
   hint: R`What does it mean when a total falls?`, sol: R`A fall means a new life. Add the lives: at least 50 + 80.` }]
]}
],
practice: [
 [1, R`A school publishes: “The average way to school takes 18 minutes.” 200 pupils, 180 of them need 10 minutes, 20 come from the villages and need 90 minutes. Find average, p50, p90 and p95. Which one would you use to plan a school bus?`, R`Sorted: 180 times 10, then 20 times 90.`, R`Average: $(1{,}800 + 1{,}800) / 200 = 18$ minutes. p50: 10. p90: place 180, still 10. p95: place 190, 90 minutes. The average describes nobody: no child needs 18 minutes. For the bus you need the shape: two groups, 10 percent with 90 minutes. A single number, whichever, hides that.`],
 [2, R`Three servers report p99: 100, 110 and 400 ms, with 5,000, 4,000 and 1,000 requests. What are the limits for the common p99? How many of the 10,000 requests may be slower than the common p99? Could the third server alone decide it?`, R`1 percent of 10,000.`, R`Limits: 100 to 400 ms. At most 1 percent, so 100 requests, are slower. Server 3 has 10 requests above 400 ms, but we do not know how many it has above 110. If it is slow in general (for example 10 percent above 300 ms), it alone has 100 requests above 300, and the common p99 is about 300 ms or a little less. If only its last 1 percent is slow, the common p99 is close to 110. Both cases fit the three numbers. That is why three finished percentiles are not enough.`],
 [2, R`Histogram in ms, cumulated: up to 50: 400, up to 100: 1,500, up to 250: 1,900, up to 500: 1,980, up to 1,000: 1,998, all: 2,000. Find p75, p95 and p99.5 with the even guess, and the exact share of requests under 250 ms.`, R`Places 1,500, 1,900, 1,990.`, R`p75: place 1,500 is reached exactly at the end of the second box: 100 ms. p95: place 1,900: exactly 250 ms. p99.5: place 1,990 in the box 500–1,000, which holds 18 values (1,981 to 1,998): the 10th of 18, $500 + 10/18 \times 500 = 778$ ms. Safe: between 500 and 1,000. Exact: $1{,}900 / 2{,}000 = 95$ percent are under 250 ms.`],
 [2, R`You want an error of 5 percent for sizes of files between 100 bytes and 10 GB. How many boxes does DDSketch need? How many with 0.5 percent? What does this say about the price of accuracy?`, R`$\ln(10^{10} / 10^2) = 18.4$`, R`$\alpha = 0.05$: $\gamma = 1.05 / 0.95 = 1.1053$, $\ln \gamma = 0.1001$: 184 boxes. $\alpha = 0.005$: $\gamma = 1.01005$, $\ln \gamma = 0.01$: 1,842 boxes. Ten times more accurate costs ten times more memory (for small $\alpha$, $\ln \gamma \approx 2\alpha$). Compare: for HLL, ten times more accuracy costs a hundred times more memory. 1,842 counters of 8 bytes are 15 KB, still very little.`],
 [3, R`Find the bug. A service computes at each minute the p99 of its last 1,000 requests and sends it. The dashboard shows the average over 40 servers. During an incident, one server answers only 3 requests per minute, all of them after 30 seconds. The dashboard rises from 200 to 220 ms.`, R`Two mistakes. What is in the last 1,000 requests of the sick server?`, R`(1) The window counts requests, not time. The sick server gets 3 requests per minute, so its last 1,000 still contain 997 old, quick ones. Only when more than 10 slow ones are in it, after about 4 minutes, does its p99 move at all. (2) The average of percentiles: one of 40 servers with 1,000 ms would raise the average only by 20 ms. Repair: windows by time; send histograms, add them, read p99 at the end; show the number of requests per server beside it (3 per minute instead of 3,000 is the real alarm sign); and the worst server as a separate line. Also: a request that hangs is counted only after its end. Report running requests with their age.`],
 [3, R`An online shop defines: “Good is a page under 800 ms.” Compare three ways to report the last 30 days: (a) p95 from a histogram, (b) the share of good pages, (c) the share of minutes in which p95 was under 800 ms. Which one can be computed for each region and then joined? Which one hides what?`, R`Try with a one-hour total failure.`, R`(a) Can be joined through the histograms. It hides everything beyond the last 5 percent: one hour of failure in 720 hours is 0.14 percent of the time, invisible. (b) Can be joined exactly (good and all are sums), if 800 ms is a boundary. It shows the hour as −0.14 points, small but there; it weighs by pages, so an incident at night looks small. (c) Can be joined over time, not over regions: a minute may be good in each region and bad in total, or the other way round. It weighs quiet minutes like busy ones, and shows the hour as 60 bad minutes. Good reports use (b) for the promise to customers and (c) or the list of the bad minutes for the technicians.`],
 [4, R`Show that DDSketch joined from two parts gives exactly the same state as one sketch over all data, and KLL does not. Why may we still trust the joined KLL?`, R`What does the state depend on?`, R`DDSketch: the counter $i$ is the number of values with $\lceil \log_\gamma x \rceil = i$. This number for all data is the sum of the numbers for the parts. No order, no chance: the state is a function of the set of values with their frequency, and it adds up ✓ (As long as no boxes have been collapsed. Collapsing lowest boxes with the same limit also ends in the same state if it is always done for the joined range; libraries differ here.)<br>KLL: the state depends on the coins and on when each level was full. Two ways of joining give two different sets of survivors. But the <i>promise</i> does not speak about the state. Each compaction shifts a place by $\pm w$ with the average 0, whoever does it. Joining adds a few more compactions, whose number is bounded in the same way: at most about $N/(wk)$ on the level with weight $w$. So the variance has the same limit $\sim (N/k)^2$ ✓ In the lab, 20 parts were joined: average error 0.9 percent for the worst place, 1.2 for one stream. “Mergeable” means the same promise, not the same bits.`],
 [4, R`A contract says: “p99.9 below 500 ms, measured per calendar month; otherwise we pay a tenth of the fee.” There are 3 million requests per month. Discuss: which summary do you keep, with which precision; how large is the chance effect; what about requests that never ended; who can cheat; and which sentence would you add to the contract?`, R`3,000 requests decide. Which boundary do you need?`, R`3,000 requests per month may be slower. The question “is p99.9 below 500?” is the same as “are at most 0.1 percent of the requests slower than 500 ms?”. So you need no sketch at all: two exact counters, all and slower than 500 ms. No error, can be added over servers and days, can be checked. (A sketch with 1 percent error would make every result between 495 and 505 ms a matter for lawyers.)<br>Chance: if exactly 0.1 percent are slow in the long run, the number varies by $\pm 1.96 \sqrt{3{,}000} \approx \pm 107$. Then the target is missed in half of the months. So aim at 0.08 percent or better.<br>Requests that never ended: count them as slow, after a time limit. Otherwise a total failure improves the number.<br>Cheating: the provider measures at its own door and leaves out the network; answers an error page in 3 ms; or excludes “maintenance”. The customer could send slow test requests.<br>Sentence: “Measured at the entrance of the provider, from the first byte of the request to the last byte of the answer; errors and requests above 10 seconds count as slow; the raw counts per hour are available to the customer for 90 days; corrections within 10 days.”`],
 [4, R`Prove the size of KLL: levels have the capacities $k, \frac23 k, \left(\frac23\right)^2 k, \dots$ from the top down. Show that the total is at most $3k$. Then explain with the formula “variance of a level = $N w / (\text{capacity})$” why smaller low levels hardly hurt, and why the factor must be larger than ½.`, R`Geometric series, twice.`, R`Sum: $k (1 + \frac23 + \frac49 + \dots) = k \cdot \frac{1}{1 - 2/3} = 3k$ ✓ For any number of levels.<br>Let the top level have weight $W \approx N/k$. The level $j$ steps below has weight $W / 2^j$ and capacity $k (2/3)^j$. It is emptied $\frac{N}{w \cdot \text{cap}}$ times, each time shifting by at most $w$, so its variance is at most $\frac{N w}{\text{cap}} = \frac{N W}{k} \cdot \frac{(1/2)^j}{(2/3)^j} = \frac{N W}{k} \left(\frac34\right)^j$. Sum over all levels: $\frac{NW}{k} \cdot 4 = 4 (N/k)^2$. So the typical shift is at most $2 N/k$, against $\sqrt2 N/k$ with full levels. The low levels cost little, because their weights shrink faster than their capacity.<br>With a factor $c$ the ratio is $\frac{1}{2c}$. For $c > \frac12$ it is below 1 and the sum converges. For $c = \frac12$ every level contributes equally, and the error grows with the number of levels. For $c \lt \frac12$ the lowest levels dominate and the promise breaks. (These are upper limits. The measured errors are smaller, since $s$ is even in half of the cases and then nothing shifts.)`]
] });
}
