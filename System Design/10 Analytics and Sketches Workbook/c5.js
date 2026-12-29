{
COURSE.push({ id: 'c5', num: '5', title: 'How many different?', blurb: 'Counting visits is easy. Counting visitors needs a list of all of them, or 12 kilobytes and a wonderful idea. Build HyperLogLog from coin tosses, prove its error, join it, and learn where it fails.', lessons: [

{ id: 'l1', lv: 1, title: 'Sixty museums, one visitor', goal: 'See why “how many different” cannot be added, and what an exact answer needs.', b: [
 ['p', R`A city sells a museum pass: one ticket, sixty museums, a whole year. The mayor asks: “How many <b>different</b> people used the pass this month?” Every museum counts at its door. So add up the sixty numbers?`],
 ['viz', 's10_halls', 'Before you choose “all three”: guess the number of different people from the three single numbers alone. Is that possible?'],
 ['rule', 'Different things do not add up', R`The number of different people in two groups is $|A| + |B| - |A \text{ and } B|$. Without the overlap, you only know the limits: at least the larger number, at most the sum.<br><br>
The same holds for time. The visitors of thirty days are not the visitors of the month. And you cannot divide: “300,000 per month” does not give a number per day.`],
 ['p', R`<b>The exact way.</b> Keep a set of all pass numbers. A new number is added, a known one is ignored. At the end, count the set. This is a simple and good solution, and its memory follows the number of <i>different</i> people. To join two museums, you must join their sets, so the sets themselves have to travel, and not only their sizes.`],
 ['ex', 'What does the exact way cost?', R`2 million passes, 8 bytes per number.`, [
   R`One set for the whole city and month: at most 16 MB (more in a hash table). No problem. Do it exactly.`,
   R`Now a report for each museum, each kind of visitor (12 kinds) and each hour of a year: $60 \times 12 \times 8{,}760 \approx 6.3$ million sets.`,
   R`Every visit appears in one of them. With 40 million visits per year: 320 MB. Still fine!`,
   R`Now the same for a video service with 200 million people and a billion views per day: 8 GB per day, and joining a month means joining 30 billion entries ✗ Here the sketch begins.`]],
 ['p', R`There is a second exact way. If the people have small whole numbers (1 to 2 million), use one <b>bit</b> per person: 250 KB for everybody, and joining is an OR of bits. Compressed bitmaps such as Roaring (Workbook 09) make it even smaller if few bits are set. Analytics databases use this a lot. It needs a table that gives each person a small number, and somebody must maintain this table.`],
 ['trap', R`Building a daily table with “different visitors” and letting people choose any period in the dashboard. The program adds the daily values, because it is the only thing it can do with them. The number for the year is then ten times too high, and it looks completely serious. If a number cannot be added, the dashboard must not offer a sum.`],
 ['ck', { k: 'vec', q: R`Museum A had 700 different visitors, museum B 500. What are the smallest and the largest possible numbers of different visitors of both together?`, a: [700, 1200], l: ['smallest', 'largest'], hint: R`Everybody from B could also have been in A. Or nobody.`, sol: R`If all 500 were also in A: 700. If nobody was in both: 1,200.`, miss: [[[500, 1200], R`At least the 700 of A are there.`], [[0, 1200], R`There were 700 people in A alone.`]] }],
 ['ck', { k: 'choice', q: R`Which number for the whole year can be computed from the 365 daily numbers alone?`, o: [
   [R`Different visitors`, false, R`Who came twice is counted twice, and nobody can see how often that happened.`],
   [R`Visits`, true, R`Each visit belongs to exactly one day, so the days add up.`],
   [R`Average visits per different visitor`, false, R`The number below the line is unknown.`]],
   hint: R`Which of them belongs to exactly one day?`, sol: R`Events add up. People do not.` }]
]},

{ id: 'l2', lv: 1, title: 'Rare patterns are a clue', goal: 'Estimate the size of a crowd from the rarest thing that one of its members has.', b: [
 ['p', R`Somebody tells you: “I tossed a coin again and again, and once I got nine heads in a row at the start.” Did he begin the series of tosses three times, or five hundred times? A start with nine heads happens once in 512 tries. So probably some hundreds.`],
 ['p', R`This is the whole idea. A <b>rare pattern</b> tells you about the number of tries. And a hash function is a coin that always falls in the same way for the same person.`],
 ['p', R`Compute a hash of the pass number and write it as bits. Look at the <b>place of the first 1</b>. Half of all hashes begin with 1 (place 1). A quarter begin with 01 (place 2). One in eight with 001 (place 3). In general, place $r$ has the chance $1/2^r$.`],
 ['viz', 's10_clue', 'One step after the other, then with 20 and 500 visitors per step. Repeat with the hash functions 2 and 3. How far do the guesses for the same crowd differ?'],
 ['rule', 'The clue', R`Remember only the <b>largest place</b> $M$ that you have seen. Guess: about $2^M$ different people.<br><br>
<b>Who comes twice changes nothing:</b> the same pass gives the same hash, the same place, and the maximum is already at least that.`],
 ['ex', 'Why repeated visits do not matter', R`Visitor 23 has a hash with the first 1 at place 9.`, [
   R`Before him the largest place was 6. Now it is 9. The guess jumps from 64 to 512.`,
   R`He comes again, a hundred times. $\max(9, 9) = 9$. Nothing changes.`,
   R`So the number follows the different people and not the visits, without a list of who was there ✓`,
   R`The memory: one number up to about 60. That fits into 6 bits.`]],
 ['p', R`And the weakness? You have seen it. One lucky person decides everything. If visitor 3 happens to have place 14, the guess is 16,384 for a crowd of three. The guess can also only be a power of two. A single clue is far too noisy. The next lesson makes many of them.`],
 ['trap', R`Using the pass number itself in place of its hash. Pass numbers are given out one after another, so their bits are not random at all: all numbers below one million begin with many zeros. The method needs numbers that <i>look</i> thrown by a coin. Only the hash gives that.`],
 ['ck', { k: 'num', q: R`What percentage of all hashes have their first 1 at place 4 (they begin with 0001)? (2 decimal places)`, a: 6.25, l: '%', hint: R`Four bits must have exactly these values.`, sol: R`$1/2^4 = 1/16 = 6.25$ percent.`, miss: [[12.5, R`That is place 3 (001).`]] }],
 ['ck', { k: 'choice', q: R`A counter has seen the largest place 10. Then 5,000 visits by people who had all been there before arrive. What happens?`, o: [
   [R`The place grows to about 12, because there were more tries`, false, R`They are not new tries. The same person always shows the same pattern.`],
   [R`It stays at 10`, true, R`All these patterns have been seen. The maximum does not move.`],
   [R`It may fall, because the average pattern is shorter now`, false, R`A maximum never falls.`]],
   hint: R`Same person, same hash.`, sol: R`This is what we need: visits do not count, people do.` }]
]},

{ id: 'l3', lv: 2, title: 'Many small observers', goal: 'Assemble a complete HyperLogLog, compute an estimate by hand, and choose its size.', b: [
 ['p', R`One observer can be fooled by one lucky visitor. So take a thousand observers and give each of them a part of the crowd. Then combine what they saw, so that a few lucky ones cannot spoil the result. This is <b>HyperLogLog</b> (Flajolet, Fusy, Gandouet and Meunier, 2007), or HLL for short.`],
 ['rule', 'HyperLogLog', R`There are $m = 2^p$ small numbers, called <b>registers</b>, all 0 at the start. For each visitor:<br>
<b>1.</b> Compute a hash of 64 bits.<br>
<b>2.</b> The first $p$ bits choose the register.<br>
<b>3.</b> In the remaining bits find the place $r$ of the first 1.<br>
<b>4.</b> register = max(register, $r$).<br><br>
Read: $$\text{estimate} = 0.72 \cdot \frac{m^2}{2^{-M_1} + 2^{-M_2} + \dots + 2^{-M_m}}, \qquad \text{typical error} = \frac{1.04}{\sqrt m}$$`],
 ['viz', 's10_hll', 'Run it. When does a register still move after 1,000 visitors? Then set new people to 10 percent and watch the two numbers in bold.'],
 ['p', R`<b>Why this strange average?</b> Each register has seen about $n/m$ visitors, and guesses $2^{M}$. A normal average of these guesses would be ruined by one lucky register that says 16,384 where the others say 64. The formula adds up the <i>reciprocals</i>, $2^{-M}$. A lucky register then contributes almost 0 and does little harm. This is called the harmonic mean. The factor 0.72 repairs a constant tendency. (Lesson 5 derives both.)`],
 ['ex', 'Compute one by hand', R`8 registers (much too few, only for practice): 4, 3, 5, 2, 4, 6, 3, 4.`, [
   R`Reciprocals: $\frac1{16} + \frac18 + \frac1{32} + \frac14 + \frac1{16} + \frac1{64} + \frac18 + \frac1{16} = 0.734$.`,
   R`$m^2 / 0.734 = 64 / 0.734 = 87$.`,
   R`Times 0.72: about 63 visitors.`,
   R`With 8 registers, an error of $1.04 / \sqrt 8 = 37$ percent is normal ✓ So “somewhere between 40 and 90”.`]],
 ['p', R`<b>How large?</b> The largest useful place for a 64-bit hash is about 50, so 6 bits per register are enough. Redis uses $m = 16{,}384$: 12 KB, typical error 0.81 percent, for one visitor or for billions of billions.`],
 ['viz', 's10_size', 'How many registers do you need for 2 percent? And what does it cost to go from 2 to 1 percent?'],
 ['p', R`“Typical error” means: about 2 of 3 estimates are closer than this. In 1 of 20 cases the error is more than twice as large. The lab checks it with 40 different hash functions for each size: 6.4 percent with 256 registers (rule: 6.5), 2.9 percent with 1,024 (rule: 3.2).`],
 ['trap', R`Using a hash of 32 bits. There are only 4.3 billion different values. People begin to share a hash with somebody else, and look like one. With 500 million visitors the count is about 6 percent too low for this reason, with a billion 11 percent. The original paper needed a repair for this. With 64 bits the problem is gone. Never save here.`],
 ['ck', { k: 'num', q: R`Four registers show 2, 3, 2, 4. What is the estimate with $0.7 \cdot m^2 / \text{sum}$? (1 decimal place)`, a: 16.3, l: 'visitors', hint: R`Sum: $\frac14 + \frac18 + \frac14 + \frac1{16}$`, sol: R`Sum 0.6875. $16 / 0.6875 = 23.27$, times 0.7 = 16.3.`, miss: [[23.27, R`Multiply by the constant 0.7 as well.`], [7.7, R`That is $0.7 \times 11$. Do not add the registers, add $2^{-M}$.`]] }],
 ['ck', { k: 'num', q: R`You need a typical error of at most 2 percent. The number of registers must be a power of two. How many registers do you take?`, a: 4096, l: 'registers', hint: R`$m \ge (1.04 / 0.02)^2$`, sol: R`$52^2 = 2{,}704$. The next power of two is 4,096, which gives 1.6 percent in 3 KB.`, miss: [[2048, R`2,048 gives 2.3 percent. That is slightly too much.`], [2704, R`Correct number, but the first bits of a hash choose among a power of two.`]] }]
]},

{ id: 'l4', lv: 3, title: 'Few visitors: count the empty registers', goal: 'Recognise the systematic error at small numbers, and repair it with the formula of the Bloom filter.', b: [
 ['p', R`A small museum has 100 visitors on Tuesday. Its HLL has 1,024 registers. The formula of the last lesson says: 789. That is not bad luck. It happens every time. Why?`],
 ['p', R`Look at the registers. With 100 visitors, about 930 of 1,024 are still 0. Each empty register adds $2^{0} = 1$ to the sum. The formula believes that every register has seen <i>something</i>. Even with no visitor at all it says $0.72 \cdot m$, so 738.`],
 ['viz', 's10_empty', 'Start with 100 visitors and move to the right. Where do the two curves meet? What happens to the blue one when nearly no register is empty any more?'],
 ['p', R`But the empty ones are an excellent clue themselves. We know this from Unit 3: marks are thrown at random into $m$ places, and the share of untouched places tells how many were thrown.`],
 ['rule', 'Counting the empty ones (linear counting)', R`$z$ is the number of registers that are still 0. Then
$$n \approx m \cdot \ln\frac{m}{z}$$
Use this as long as the estimate is small, up to about $2.5\,m$. Above it, use the formula with the patterns.`],
 ['ex', 'The Tuesday museum', R`1,024 registers, 929 of them are 0.`, [
   R`$\ln(1{,}024 / 929) = \ln 1.1023 = 0.0974$.`,
   R`$1{,}024 \times 0.0974 = 99.7$ visitors.`,
   R`The truth is 100. In the lab, the raw formula says 789 and the repaired one 100.8 ✓`,
   R`Same formula as “how many cards are in this Bloom filter”: an HLL that only looks at “empty or not” <i>is</i> a Bloom filter with one hash function.`]],
 ['p', R`<b>The seam.</b> Around $2.5\,m$ neither method is at its best. In simulations with 256 registers, the pattern formula is still 12.6 percent too high at $1.5\,m$, 5.7 at $2\,m$ and 2.7 at $2.5\,m$. Google’s improved version, <b>HLL++</b> (2013), measured this tendency for many sizes, stored it in a table and subtracts it. Newer formulas (by Otmar Ertl, used in Redis) need neither table nor seam.`],
 ['p', R`<b>And why 12 KB for 100 visitors?</b> No need. Most registers are 0, so store only the others: pairs of place and value. HLL++ and Redis begin with such a <b>sparse</b> form and change to the full one when it would become larger. In the sparse form, HLL++ even uses many more register numbers, so small counts are almost exact.`],
 ['trap', R`Writing your own HLL from the short description and testing it with a million visitors. All tests pass. In production, 95 percent of the cells are small, and every one of them shows 700 or more. Test with 0, 1, 10, 100, $m$, $2.5\,m$ and $100\,m$ different values. Better: take a known library.`],
 ['ck', { k: 'num', q: R`An HLL has 1,024 registers, and 512 of them are empty. How many different visitors were there, by counting the empty ones? ($\ln 2 = 0.693$, round to a whole number)`, a: 710, l: 'visitors', hint: R`$m \ln(m/z)$`, sol: R`$1{,}024 \times 0.693 = 710$. (Not 512: several visitors fall into the same register.)`, miss: [[512, R`That is the number of registers that are filled. Some were hit several times.`]], tol: 1 }],
 ['ck', { k: 'choice', q: R`Why is the method with the empty registers useless for a million visitors in 1,024 registers?`, o: [
   [R`Because the logarithm of large numbers is not exact`, false, R`The computer has no difficulty with it.`],
   [R`Because no register is empty any more, for 50,000 or for a million visitors`, true, R`$z = 0$ for both. The information is only in the patterns.`],
   [R`Because repeated visitors would be counted twice if so many of them come again`, false, R`A second visit never changes whether a register is empty.`]],
   hint: R`What is $z$ after 1,000 visitors per register?`, sol: R`The expected number of empty ones is $1{,}024 \cdot e^{-977}$: zero.` }]
]},

{ id: 'l5', lv: 4, title: 'Where 1.04 comes from', goal: 'Derive the constant 0.72 and the error of HyperLogLog from one register.', b: [
 ['p', R`$1.04 / \sqrt m$ stands in every article. Where does it come from? You need only the chance of one register, one integral, and patience. Let one register see $\lambda = n/m$ different visitors, and let $\lambda$ be large.`],
 ['ex', 'Step 1: what does one register show?', R`Let $M$ be its value.`, [
   R`One visitor stays at place $k$ or below with the chance $1 - 2^{-k}$.`,
   R`All $\lambda$ stay at or below $k$: $P(M \le k) = (1 - 2^{-k})^\lambda \approx e^{-\lambda 2^{-k}}$.`,
   R`Write $u = \lambda 2^{-k}$. Then $P(M \le k) = e^{-u}$, and $P(M \le k-1) = e^{-2u}$, because one place less doubles $u$.`,
   R`So $P(M = k) = e^{-u} - e^{-2u}$ ✓`]],
 ['p', R`The formula of HLL averages $X = 2^{-M}$. If $M = k$, then $X = u / \lambda$. We need the average of $X$ and of $X^2$, so sums over all $k$. When $k$ goes up by 1, $\ln u$ goes down by $\ln 2$. So such a sum is almost an integral: $\sum_k f(u) \approx \frac{1}{\ln 2} \int_0^\infty f(u) \frac{du}{u}$. (The rest is a tiny wave, smaller than one part in ten thousand of the result.)`],
 ['ex', 'Step 2: the two averages', R`Remember $\int_0^\infty e^{-au} du = \frac1a$ and $\int_0^\infty u\, e^{-au} du = \frac{1}{a^2}$.`, [
   R`$E[X] = \frac{1}{\lambda \ln 2} \int_0^\infty (e^{-u} - e^{-2u})\, du = \frac{1}{\lambda \ln 2} \left(1 - \frac12\right) = \frac{1}{2 \lambda \ln 2}$`,
   R`Turn it around: $\lambda = \frac{1}{2 \ln 2 \cdot E[X]}$. So $n = m \lambda = 0.7213 \cdot \frac{m^2}{\sum X}$ ✓ That is the constant 0.72.`,
   R`$E[X^2] = \frac{1}{\lambda^2 \ln 2} \int_0^\infty u\,(e^{-u} - e^{-2u})\, du = \frac{1}{\lambda^2 \ln 2}\left(1 - \frac14\right) = \frac{3}{4 \lambda^2 \ln 2}$`,
   R`Relative variance: $\frac{E[X^2]}{E[X]^2} - 1 = \frac{3}{4 \ln 2} \cdot 4 (\ln 2)^2 - 1 = 3 \ln 2 - 1 = 1.0794$`,
   R`Its root is 1.039. The average over $m$ registers varies by $1.039 / \sqrt m$ ✓`]],
 ['p', R`The simulation with 4,096 registers and many repetitions gives 1.03. So the constant is no secret of a library. It says how much one register varies. The $\sqrt m$ is the usual law of averages.`],
 ['p', R`<b>Can it be better?</b> Yes, and each improvement has a price:`],
 ['p', R`<table class="t"><thead><tr><th>Reading the registers by</th><th>Error × √m</th><th>Remark</th></tr></thead><tbody>
<tr><td>average of the exponents (LogLog, 2003)</td><td>1.30</td><td>the ancestor</td></tr>
<tr><td>harmonic mean (HLL)</td><td>1.04</td><td>can be joined</td></tr>
<tr><td>counting while they change</td><td>0.83</td><td>only for one stream, lost when joining</td></tr></tbody></table>`],
 ['p', R`The last line is a pretty trick. At each moment you know the chance $q$ that a new visitor would change <i>some</i> register. When a change happens, it stands for $1/q$ new visitors on average, so add $1/q$ to a running sum. (Do you recognise the counter of Morris from Unit 2?) The error is $\sqrt{\ln 2} \approx 0.83$. But the sum belongs to this one stream. After joining two sketches, only the registers count, and you are back at 1.04.`],
 ['p', R`Newer relatives store a few more bits about places <i>below</i> the maximum. UltraLogLog (2023) and ExaLogLog (2024), both by Otmar Ertl, reach the same error with about 28 and 43 percent less memory, and can still be joined.`],
 ['trap', R`“The error is 0.8 percent, so the number is right within 0.8 percent.” 0.8 is the <i>typical</i> error. In a report with 6,000 cells, about 300 are off by more than 1.6 percent, and one or two by 3. If somebody then lists “the ten museums with the strongest growth”, he finds exactly these. Differences between two estimates vary even more, by $\sqrt 2$ times.`],
 ['ck', { k: 'num', q: R`A register has seen $\lambda = 8$ visitors. What is the chance that its value is at most 3, by $e^{-\lambda 2^{-k}}$? (2 decimal places)`, a: 0.37, l: 'chance', hint: R`$8 \times 2^{-3} = 1$`, sol: R`$e^{-1} = 0.37$. So in 63 percent of the cases, the value is 4 or more.`, miss: [[0.63, R`That is the chance for more than 3.`]] }],
 ['ck', { k: 'choice', q: R`An HLL with 1,024 registers has a typical error of 3.25 percent. You keep three such sketches with different hash functions for the same visitors and take the average of the estimates. What do you get?`, o: [
   [R`About 1.9 percent, exactly as with one sketch of three times the size`, true, R`$3.25 / \sqrt 3 = 1.88$. Independent errors average out like registers. But you compute three hashes per visitor, and one sketch with 4,096 registers would be better.`],
   [R`About 1.1 percent, since the error is divided by three`, false, R`Errors shrink with the root of the number.`],
   [R`Still 3.25 percent, because all of them see the same people`, false, R`The error comes from the hash values, and these are different.`]],
   hint: R`The law of averages holds for registers and for sketches.`, sol: R`$1.04 / \sqrt{3 \times 1{,}024} = 1.88$ percent.` }]
]},

{ id: 'l6', lv: 3, title: 'Joining: take the larger number', goal: 'Join sketches without any loss, know what must be equal, and separate “join twice” from “add twice”.', b: [
 ['p', R`Now the mayor’s question. Each museum has its own HLL. We want the number of different people in all sixty together. For each register, take the <b>largest</b> value of the sixty sketches. Finished. Why is this right?`],
 ['viz', 's10_union', 'Compare the line “joined” with the line “directly”. Change the overlap. Then join by adding, and look at the marked cells.'],
 ['ex', 'Not an approximation', R`Take one register. Museum A sent the visitors $a_1, a_2, \dots$ into it, museum B the visitors $b_1, b_2, \dots$`, [
   R`Its value in A is the largest place among the $a$. In B, the largest among the $b$.`,
   R`One sketch that had seen all visitors would hold the largest among <i>all</i> of them.`,
   R`$\max(\max(a), \max(b)) = \max(a, b)$. Register by register the same number ✓`,
   R`Who was in both museums is in both lists, with the same place. The maximum does not count him twice.`]],
 ['rule', 'The arithmetic of joining', R`The maximum does not care about <b>order</b> ($\max(a, b) = \max(b, a)$), about <b>grouping</b>, or about <b>repetition</b> ($\max(a, a) = a$).<br><br>
So sixty sketches may arrive in any order, twice, or already half joined. The result is the same.`],
 ['p', R`The third point is worth gold. In Unit 2 we fought against batches that arrive twice. With an HLL that fight is over: a repeated sketch does no harm. Here are the summaries of this workbook side by side:`],
 ['p', R`<table class="t"><thead><tr><th>Summary</th><th>Join by</th><th>Same data twice?</th></tr></thead><tbody>
<tr><td>sum, count</td><td>adding</td><td>wrong</td></tr>
<tr><td>maximum, minimum</td><td>larger, smaller</td><td>harmless</td></tr>
<tr><td>average</td><td>only as sum and count</td><td>wrong</td></tr>
<tr><td>Bloom filter</td><td>OR</td><td>harmless</td></tr>
<tr><td>count-min, count sketch</td><td>adding</td><td>wrong</td></tr>
<tr><td>Misra–Gries, Space-Saving</td><td>adding and cutting</td><td>wrong</td></tr>
<tr><td>HyperLogLog</td><td>larger register</td><td>harmless</td></tr>
<tr><td>lowest tickets from IDs</td><td>k lowest of all</td><td>harmless</td></tr>
<tr><td>histogram, percentile sketch</td><td>adding</td><td>wrong</td></tr></tbody></table>`],
 ['p', R`<b>What must be equal?</b> The hash function with its seed, and the spelling of the key (“0042” and “42” are two visitors). If the numbers of registers are different, the larger sketch can be folded down to the smaller size, if the library supports it. Whoever joins sketches with different hash functions gets a number that looks normal and is much too high: each common visitor now counts as two.`],
 ['p', R`<b>What it cannot do.</b> A visitor cannot be taken out again. When he asks to be deleted, the maximum cannot tell you which was the second largest. For a moving window, keep one sketch per hour and join 24 of them, or use the two stacks from Unit 2.`],
 ['trap', R`Joining many sketches on every page view. <code>PFCOUNT</code> in Redis with one key is quick, because it remembers its last result. With 60 keys it joins them again at each call, 60 × 16,384 registers. Store the joined sketch (<code>PFMERGE</code>) and refresh it every minute.`],
 ['ck', { k: 'vec', q: R`Sketch A has the registers 3, 5, 1, 4. Sketch B has 4, 2, 1, 6. What are the registers of the union?`, a: [4, 5, 1, 6], l: ['1', '2', '3', '4'], hint: R`The larger number, register by register.`, sol: R`$\max(3,4), \max(5,2), \max(1,1), \max(4,6)$.`, miss: [[[7, 7, 2, 10], R`Do not add. A pattern at place 7 was never seen.`]] }],
 ['ck', { k: 'choice', q: R`A job joins hourly results into the day. After a crash it runs hour 14 a second time. For which columns is the day now wrong?`, o: [
   [R`Visits (sum), and the histogram of visit lengths`, true, R`Both are joined by adding. The hour is in them twice.`],
   [R`Different visitors (HLL), and visits (sum)`, false, R`The HLL does not change if the same sketch is joined again.`],
   [R`Different visitors (HLL), and the longest visit (maximum)`, false, R`These two are exactly the ones that are safe.`]],
   hint: R`Which of them is joined by adding?`, sol: R`Larger-of-two and OR forgive repetition. Adding does not. For the added columns use versions (Unit 2, Lesson 7).` }]
]},

{ id: 'l7', lv: 4, title: 'Overlaps: small differences of large numbers', goal: 'Compute how bad a subtraction of estimates can be, and use the lowest tickets where it matters.', b: [
 ['p', R`The art museum asks: “How many of our visitors were <i>also</i> in the train museum?” We know $|A|$, $|B|$ and the union, all from HLL. School teaches: $|A \text{ and } B| = |A| + |B| - |A \text{ or } B|$. Right for exact numbers. For estimates it is dangerous.`],
 ['ex', 'The lab', R`40,000 visitors in each museum, 2,000 in both, so 78,000 different ones. Sketches with 4,096 registers (typical error 1.6 percent).`, [
   R`Union by HLL: 75,838. Off by 2.8 percent. A little unlucky, but normal.`,
   R`A + B by HLL: 79,088, off by 1.1 percent.`,
   R`Overlap: $79{,}088 - 75{,}838 = 3{,}250$. The truth is 2,000. Off by 62 percent ✗`,
   R`1.6 percent of 78,000 is about 1,250. An error of this size is nothing for the union and more than half of the overlap.`]],
 ['p', R`The errors of the three estimates are partly equal, because the same people are inside, and partly cancel out. That helps, by about a factor of two for groups of similar size. It does not save a small overlap. There is a better idea, and you already know it from Unit 4: the <b>lowest tickets</b>.`],
 ['rule', 'The k lowest hashes (KMV, theta sketch)', R`Take the hash of each visitor as a ticket between 0 and 1. Keep the $k$ lowest <i>different</i> ones.<br><br>
<b>How many different?</b> If the $k$-th lowest ticket is $t$, then $n \approx \frac{k-1}{t}$. Typical error $\frac{1}{\sqrt{k-2}}$.<br>
<b>Overlap:</b> take the $k$ lowest of the union. Which share of <i>these</i> people is in both sketches? Multiply this share by the size of the union.`],
 ['p', R`Why does it work? $n$ random points lie between 0 and 1. They divide the line into equal parts on average, so the $k$-th one lies at about $k/n$. If the 1,024 lowest reach up to 0.0128, there are about 80,000. And the $k$ lowest of the union are a <b>fair sample</b> of all people, so you can ask them anything: also “in A but not in B”, or “in at least three of five museums”.`],
 ['viz', 's10_overlap', 'Both get the same memory. Set the common visitors to 1, 5, 20 and 100 percent. From which point on is the subtraction good enough?'],
 ['ex', 'When is which one better?', R`500,000 and 400,000 visitors, 12 KB for each sketch. HLL gets 16,000 registers, the tickets 1,500 numbers of 8 bytes.`, [
   R`Overlap 4,000 (1 percent): subtraction ±134 percent, so worthless. Tickets ±39 percent.`,
   R`Overlap 20,000 (5 percent): ±26 against ±17 percent.`,
   R`Overlap 80,000 (20 percent): ±6 against ±8 percent. Now HLL is ahead, because the tickets need ten times more memory per number.`,
   R`Also for the simple size: HLL ±0.8 percent, tickets ±2.6 percent ✓ So tickets are not “better”. They are better for <b>small overlaps</b> and for questions that you do not know yet.`]],
 ['p', R`A theta sketch, for example in Apache DataSketches, stores the limit $\theta$ (up to which all tickets are kept) together with the tickets. Then sketches of different sizes can be combined: use the smaller $\theta$, throw away everything above. And you can write a small note beside each ticket, such as the kind of visitor, and filter later.`],
 ['trap', R`Chains of overlaps: “visited A, then B, then C, then D” from four sketches. Each step makes the group smaller while the noise stays. If fewer than about 100 tickets are left in the result, its error is above 10 percent, and with 10 tickets it is a rumour. Show the number of tickets left, and refuse below a limit. For small groups, count exactly from the events.`],
 ['ck', { k: 'num', q: R`A sketch keeps the 101 lowest tickets. The highest of them is 0.0005. How many different visitors were there, by $(k-1)/t$?`, a: 200000, l: 'visitors', hint: R`$100 / 0.0005$`, sol: R`$100 / 0.0005 = 200{,}000$, with a typical error of about 10 percent.` }],
 ['ck', { k: 'num', q: R`The 1,000 lowest tickets of the union of A and B are examined. 40 of these people are in both museums. The union has 300,000 people. How many people were in both, by this estimate?`, a: 12000, l: 'people', hint: R`Share in the sample × size of the union.`, sol: R`$40 / 1{,}000 = 4$ percent of 300,000 = 12,000. With 40 hits, expect an error of about $1/\sqrt{40} = 16$ percent.`, miss: [[40, R`That is the number in the sample. It stands for a share.`]] }]
]},

{ id: 'l8', lv: 3, title: 'A million small sketches', goal: 'Plan the memory of many cells, choose between exact and estimated, and pick the identity that is counted.', b: [
 ['p', R`One HLL is tiny. Nobody has a problem with one. The bill comes with the number of <b>cells</b>: museum × kind of visitor × hour × country … Every new column multiplies them.`],
 ['viz', 's10_cells', 'Set 10 million cells. How much memory does “always 12 KB” need? Then change the share of small cells from 90 to 50 percent.'],
 ['ex', 'The museum report', R`60 museums × 12 kinds × 8,760 hours = 6.3 million cells per year.`, [
   R`Always 12 KB: 75.7 GB. For 2 million people who made 40 million visits, whose raw list needs 320 MB! ✗`,
   R`Most cells hold a handful of people. As a sparse list of 4 bytes each, all 40 million visits need 160 MB.`,
   R`Coarser: per day in place of per hour, 263,000 cells. With at most 12 KB each, and most much smaller.`,
   R`So begin with the question: who needs different visitors <i>per hour, kind and museum</i>? Perhaps nobody ✓`]],
 ['rule', 'Exact or estimated?', R`<b>Exact set or bitmap:</b> fewer than some ten million different people in total, small whole numbers as identity, money or law involved, overlaps and lists needed.<br>
<b>HLL:</b> many cells, joins over time and places, an error of 1 percent is fine.<br>
<b>Lowest tickets:</b> small overlaps, filters that are not known yet.<br><br>
Often both: exact for the ten numbers on the front page, sketches for the free analysis.`],
 ['p', R`<b>Who is “one visitor”?</b> The sketch counts different <i>keys</i>. Which key? A pass number: one person who lost the pass is two. A device: a family shares a tablet, one person owns three devices. A cookie: gone after a week, so one person becomes four per month. An address on the internet: a whole school is one. No sketch repairs this. A perfect HLL with 0.8 percent error on cookies can be wrong by a factor of two about people. Write the identity into the name: <code>passes_per_day</code>, not “visitors”.`],
 ['p', R`<b>Salt and privacy.</b> Unit 1 showed that a small sketch can betray a person. So put a secret key into the hash. But now a decision is needed: if every country uses its own key, the sketches of two countries can never be joined, and “different visitors in the whole world” is impossible. One key for all: it works, and the key must be protected everywhere. If the key changes each month, nobody can follow a person over months, and no number over several months is possible either. All three are good answers to different wishes. Decide <b>before</b> the first sketch is written, because it cannot be repaired later.`],
 ['trap', R`Somebody who wants to look small, or large. An HLL without a secret key can be attacked from both sides. Whoever knows the hash can choose keys with long rows of zeros, one for each register, and a few thousand keys look like billions. Researchers also showed (2022) how to choose keys that hardly change the registers, so that a huge crowd looks small. If a limit or a payment depends on the count, use a secret key, and check by an exact sample.`],
 ['ck', { k: 'num', q: R`A report has 2 million cells. 95 percent of them are small (sparse, 200 bytes), the others need the full 12 KB (12,000 bytes). How many GB is that in total? (2 decimal places)`, a: 1.58, l: 'GB', hint: R`Small and large cells separately.`, sol: R`$1{,}900{,}000 \times 200 = 0.38$ GB and $100{,}000 \times 12{,}000 = 1.2$ GB. Together 1.58 GB. Always full: 24 GB.`, miss: [[24, R`That is without the sparse form.`], [1.2, R`The small cells need memory as well: 0.38 GB.`]] }],
 ['ck', { k: 'choice', q: R`Europe and Asia each hash the pass number with their own secret key. The head office joins the two sketches by the larger register. 1 million people were in both. What does the result show?`, o: [
   [R`About 1 million too few, because equal people hide each other`, false, R`With different keys, the same person has two different hashes. Nothing hides.`],
   [R`About 1 million too many, because each of them counts as two people`, true, R`The union treats the two hashes as two visitors. It equals the sum of both numbers.`],
   [R`An error message from the program that joins`, false, R`Only if the sketches carry a mark for their key. The registers themselves look perfectly normal.`]],
   hint: R`Do equal people have equal hashes here?`, sol: R`So the label of a sketch must name its key (its number, not the key itself), and the program must compare the labels.` }]
]}
],
practice: [
 [1, R`Which of these can be added up over the shops of a chain, and which not: turnover, number of receipts, different customers, average receipt, largest receipt, different articles sold? For each one that cannot be added: what should every shop send, so that head office can compute it?`, R`Does each thing belong to exactly one shop?`, R`Can be added: turnover, number of receipts. Not: different customers (send an HLL or a set), average receipt (send sum and number), largest receipt (send the maximum; join by the larger one), different articles (send the set of article numbers; there are perhaps 50,000, so exact is cheap: a bitmap of 6 KB).`],
 [2, R`An HLL with 16 registers shows: 3, 2, 4, 1, 2, 3, 5, 2, 3, 2, 1, 4, 2, 3, 2, 3. Compute the estimate with the constant 0.67. Is a repair by empty registers needed?`, R`Count how often each value appears.`, R`Values: 1 twice, 2 six times, 3 five times, 4 twice, 5 once. Sum: $2 \times 0.5 + 6 \times 0.25 + 5 \times 0.125 + 2 \times 0.0625 + 0.03125 = 1 + 1.5 + 0.625 + 0.125 + 0.03125 = 3.28$. Estimate: $0.67 \times 256 / 3.28 = 52.3$. No register is empty, so the formula with $m \ln (m/z)$ cannot be used. (52 is above $2.5 \times 16 = 40$, so the pattern formula is right anyway.) Typical error: 26 percent.`],
 [2, R`A colleague stores for each day “different visitors: 31,204” and has deleted the sketches, “because the number is all we need”. Name three questions that will come within a year and cannot be answered any more. What would keeping the sketches have cost for 60 museums?`, R`Which joins become impossible?`, R`Different visitors per week, month, year. Different visitors of a group of museums. How many of the visitors of the special exhibition came back later (overlap). Also: a corrected day cannot be joined into anything. Cost: 60 museums × 365 days × at most 12 KB = 263 MB per year. A few cents per month in an object store. A strong answer adds that the finished number may of course be stored <b>beside</b> the sketch, for quick reading.`],
 [2, R`Estimated with 0.81 percent typical error: March 1,204,000 different visitors, April 1,221,000. The press office wants to write “April: a new record”. What do you say?`, R`How large is the typical error of the difference?`, R`Difference: 17,000, or 1.4 percent. Each number varies by about 0.81 percent, so about 9,800. The difference varies by $\sqrt 2 \times 9{,}800 \approx 13{,}900$ (if the two errors are independent; they are partly equal if many people came in both months, which makes it a bit smaller). 17,000 is only about 1.2 typical errors. So it is probable but not proven. For a public record: count exactly. 1.2 million numbers of 8 bytes are 10 MB. That takes a second.`],
 [3, R`Find the bug. A team counts different users per day with HLL. The key is <code>str(user_id)</code> in the web service and <code>"user:" + str(user_id)</code> in the app service. Both use the same library and the same number of registers. What do they see, and how could an automatic test have found it?`, R`What does a person who uses both look like?`, R`Whoever uses web <i>and</i> app has two different keys and counts twice in the joined sketch. The total is too high by the number of people who use both. Nothing fails, and each service alone is right. Test: a golden example. Both services put the same 1,000 test users into a sketch, and the two sketches must be equal <b>byte by byte</b>. Better: only one shared function that turns a user into a key, and a version number of this function in the label of the sketch.`],
 [3, R`An event with 5 million people wants to show “different people in the last 60 minutes” on a screen, new every second. Design it with HLL. Give the memory and the work per second for a simple version and for the version with two stacks.`, R`How many sketches, and how many joins per second?`, R`One sketch per second would mean 3,600 sketches of 12 KB = 43 MB and 3,600 joins of 16,384 registers per second = 59 million register comparisons, about 10 to 60 ms with vector instructions or simple code. Possible, but wasteful. Simple and good: one sketch per <b>minute</b>, join the last 60 plus the current one: 61 × 12 KB = 0.7 MB, one million comparisons per second. The window is then between 60 and 61 minutes long, and nobody sees the difference at 0.8 percent error. Better still: join the 60 closed minutes once per minute into one, and each second only join this one with the current one: 1 join per second. Two stacks are only needed if the window must move in single seconds: about 3 joins per second on average, 43 MB × 2 at most. A strong answer asks first whether the precision of the window matters at all.`],
 [4, R`Prove that the typical error of the estimate $\frac{k-1}{t}$ is about $\frac{1}{\sqrt{k-2}}$. Use the fact that for large $n$ the $k$-th lowest of $n$ random points behaves like $t = G / n$, where $G$ has the Gamma distribution with $E[1/G] = \frac{1}{k-1}$ and $E[1/G^2] = \frac{1}{(k-1)(k-2)}$.`, R`Compute average and variance of $\hat n = (k-1) n / G$.`, R`$E[\hat n] = (k-1) n \cdot \frac{1}{k-1} = n$: no tendency ✓ (This is the reason for $k - 1$ in place of $k$.)<br>$E[\hat n^2] = (k-1)^2 n^2 \cdot \frac{1}{(k-1)(k-2)} = n^2 \frac{k-1}{k-2}$.<br>Relative variance: $\frac{k-1}{k-2} - 1 = \frac{1}{k-2}$, so the typical relative error is $\frac{1}{\sqrt{k-2}}$ ✓<br>Comparison per bit: HLL reaches $1.04/\sqrt m$ with 6 bits per register, so error² × bits = 6.5. The tickets: 1 × 64 = 64. For the same error, tickets of 8 bytes need about ten times the memory. What you buy with it is a fair sample that can answer questions about overlaps and filters.`],
 [4, R`An attacker knows the hash function of an HLL with 1,024 registers. (a) About how many keys must he send at least so that the sketch shows more than a billion? (b) How many keys must he try at home, if he needs a pattern with the first 1 at place 20 or later in every register? (c) What changes with a secret key? (d) What if he can send keys and read the estimate after each one?`, R`(a) What does the formula say if all registers show 20? (b) Coupons.`, R`(a) If all registers are at $M$: estimate $= 0.72 \cdot m \cdot 2^M$. For $10^9$: $2^M \ge 10^9 / 737 = 1.36$ million, $M \ge 20.4$, so 21. One key per register is enough: about 1,024 keys.<br>(b) A key has place ≥ 20 with a chance of $2^{-19}$, and it lands in a random register. He must collect all 1,024 registers: about $1{,}024 \times (\ln 1{,}024 + 0.58) \approx 7{,}700$ fitting keys, so $7{,}700 \times 2^{19} \approx 4 \times 10^9$ tries. Minutes on one computer.<br>(c) Without the key he cannot compute places at home. Blind keys behave like normal visitors.<br>(d) Then the key does not protect fully: he keeps every key that raised the estimate, and plays them again against a fresh sketch with the same secret. So do not show exact estimates to those who can send, change the key with each period, and limit new keys per account. (A strong answer sees that (d) is the hard part.)`],
 [4, R`A video service wants for each of 300 million videos: different viewers per day and in total. 99 percent of the videos have fewer than 100 viewers in total. Design the storage. Give numbers for: only HLL full, HLL with sparse form, and your proposal with an exact beginning. How do you move from one form to the next without losing or doubling somebody?`, R`Where are the bytes: in the few large ones, or in the many small ones?`, R`Full: 300 million × 12 KB = 3.6 TB for the total alone, and about 480 GB more for every day (40 million videos with views). Possible, but nearly all of it would be zeros. Sparse: assume 30 viewers on average in the small ones at 4 bytes plus 20 bytes of overhead = 140 bytes × 297 million = 42 GB; the large 3 million at up to 12 KB = 36 GB. Together about 78 GB for the total. Per day, the 40 million cells are nearly all small: about 6 GB per day; keep 60 days at this level, then only the total and months.<br>Proposal: up to 128 viewers an exact list of 8-byte hashes (at most 1 KB), above it HLL with 4,096 registers (3 KB, 1.6 percent), and for the 100,000 largest 16,384 registers. That reduces the large ones to 9 GB. Moving: the list contains the <b>hashes</b>, not the IDs, computed with the same function as the HLL. When the list is full, put all hashes into an empty HLL, in one transaction with the switch of the form. Nobody is lost, and a repeat changes nothing, because the same hash gives the same register and place. For the total: join day by day by the larger register, or by the union of the lists. If one side is a list and the other an HLL, put the list into the HLL. Give every cell a label: form, hash version, size.`]
] });
}
