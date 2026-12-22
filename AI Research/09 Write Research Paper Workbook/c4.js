{
COURSE.push({
  id: 'c4', num: '4', title: 'Statistics that hold up', blurb: 'Decide whether a gap is real, how sure you are, and how many repeats you need. Every formula is worked by hand first.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Average and spread', goal: 'Compute the mean and the standard deviation of a few runs.', b: [
 ['p', R`If you run the same experiment with different seeds, you get different numbers. Two summaries describe them: where the middle is, and how far the runs scatter around it.`],
 ['rule', 'Mean and sample standard deviation', R`$$\bar x = \frac1n\sum_{i=1}^n x_i \qquad\qquad s = \sqrt{\frac{\sum_i (x_i-\bar x)^2}{n-1}}$$The <b>mean</b> $\bar x$ is the middle. The <b>standard deviation</b> (SD) $s$ is the typical distance of <b>one run</b> from the mean.`],
 ['an', R`Two buses arrive at 8:00 on average. One is always within a minute. The other may be twenty minutes early or late. Same mean, very different spread, and you would plan your morning differently.`],
 ['ex', 'Three accuracies', R`Runs: $80, 84, 82$.`, [
   R`Mean: $(80+84+82)/3 = 82$.`,
   R`Distances from the mean: $-2, 2, 0$. Squares: $4, 4, 0$, with sum $8$.`,
   R`Divide by $n-1 = 2$: $8/2 = 4$.`,
   R`Square root: $s = 2$. Report $82 \pm 2$ (SD, 3 seeds).`]],
 ['p', R`Why $n-1$ and not $n$? The mean was computed from the same runs, so it sits a little too close to them. Dividing by $n-1$ corrects for that.`],
 ['trap', R`Reporting only the best run. The best of three is not what somebody else will get when they run your code once.`],
 ['ck', { k: 'num', q: R`Find the sample standard deviation of $5, 9, 7$.`, a: 2,
   hint: R`The mean is 7. Square the distances, add them, divide by 2, take the root.`, sol: R`Distances $-2, 2, 0$. The sum of squares is $8$. $8/2 = 4$ and $\sqrt4 = 2$.`,
   miss: [[1.63, R`You divided by $n = 3$. For a sample, divide by $n-1 = 2$.`], [4, R`That is the variance. Take the square root.`]] }]
]},
{ id: 'l2', lv: 2, title: 'How sure are you of the mean', goal: 'Turn the spread of runs into the uncertainty of their average.', b: [
 ['p', R`The SD describes single runs. You usually report the <b>mean</b>, and a mean of many runs is steadier than any single run. Its typical error is called the <b>standard error</b> (SE).`],
 ['rule', 'Standard error', R`$$\text{SE} = \frac{s}{\sqrt n}$$More runs do not shrink $s$. They shrink the SE, slowly: to halve it, you need <b>four times</b> as many runs.`],
 ['an', R`One person guessing the number of sweets in a jar may be far off. The average guess of a hundred people is usually close, although each of them guesses as badly as before.`],
 ['ex', 'From SD to SE', R`The SD of the runs is $0.6$.`, [
   R`With 4 runs: $0.6/2 = 0.3$.`,
   R`With 16 runs: $0.6/4 = 0.15$. Four times the runs, half the error.`,
   R`With 100 runs: $0.6/10 = 0.06$.`,
   R`The spread between single runs stays about $0.6$ in all three cases.`]],
 ['trap', R`Writing $\pm$ without saying what it is. SD, SE and a 95% interval differ by large factors. Always write it out: “mean ± SD over 5 seeds”.`],
 ['ck', { k: 'num', q: R`With 5 runs your SE is $0.4$. The SD stays the same. How many runs do you need for an SE of $0.2$?`, a: 20,
   hint: R`Half the error needs four times the runs.`, sol: R`$5\cdot4 = 20$.`,
   miss: [[10, R`Doubling the runs divides the SE only by $\sqrt2$.`]] }]
]},
{ id: 'l3', lv: 2, title: 'The interval for a paired gap', goal: 'Compute a 95% confidence interval from the pilot’s three pairs.', b: [
 ['p', R`A <b>95% confidence interval</b> is a range computed by a recipe. If you repeated the whole experiment many times, about 95% of the ranges made by this recipe would contain the true value.`],
 ['rule', 'Paired t interval', R`$$\bar d \pm t^\star\,\frac{s_d}{\sqrt n}$$$\bar d$ and $s_d$ are the mean and SD of the paired differences. $t^\star$ depends on $n-1$: it is $4.303$ for 3 pairs, $2.776$ for 5, $2.262$ for 10 and $2.045$ for 30. Small samples pay a penalty, because $s_d$ itself is poorly known.`],
 ['ex', 'The pilot, by hand', R`Differences (hybrid − AdamW): $0.0783$, $-0.0507$, $0.0561$.`, [
   R`Mean: $\bar d = 0.0837/3 = 0.0279$.`,
   R`SD: $s_d = 0.0690$. SE: $0.0690/\sqrt3 = 0.0398$.`,
   R`Half-width: $4.303\cdot0.0398 = 0.171$.`,
   R`Interval: $0.0279 \pm 0.171$, which is $-0.143$ to $+0.199$.`,
   R`It includes zero by a wide margin. The hybrid might be clearly better or clearly worse. Three seeds do not settle it.`]],
 ['viz', 'seeds', 'These are 30 real reruns of the pilot. Start at 3 seeds, then add more and watch the AdamW advantage disappear.', { n: 3 }],
 ['p', R`With all 30 seeds, the mean gap is $0.0004$ with an interval from $-0.024$ to $0.025$. The “winner” from 3 seeds was noise.`],
 ['trap', R`Saying “there is a 95% chance that the true value is in this interval”. The recipe succeeds 95% of the time. For your one interval, the correct reading is: these are the values that fit the data reasonably well.`],
 ['ck', { k: 'num', q: R`10 paired differences have mean $0.50$ and SD $0.60$. What is the lower end of the 95% interval? Use $t^\star = 2.262$ and give 2 decimals.`, a: 0.07,
   hint: R`SE $= 0.60/\sqrt{10} = 0.190$.`, sol: R`Half-width $2.262\cdot0.1897 = 0.429$. Lower end $0.50-0.43 = 0.07$. It is above zero, but only just.`,
   miss: [[-0.86, R`You used the SD instead of the SE. Divide by $\sqrt{10}$ first.`], [0.31, R`That is one standard error below the mean. Multiply the SE by $t^\star$.`], [0.93, R`That is the upper end.`]] }]
]},
{ id: 'l4', lv: 2, title: 'What a p-value says', goal: 'State the meaning of a p-value without the usual mistakes.', b: [
 ['p', R`A <b>p-value</b> answers one narrow question: <b>if there were truly no difference, how often would a gap at least this large appear by chance?</b> A small value means that the data would be surprising in a world without a difference.`],
 ['rule', 'What it is not', R`• Not the probability that there is no difference.<br>• Not the size of the effect.<br>• Not the probability that the result will repeat.<br>• $p \gt 0.05$ does <b>not</b> show that the methods are equal.`],
 ['an', R`A smoke alarm rings when it notices something unusual. A loud alarm is not the size of the fire. Silence does not prove there is no fire, especially if the battery is weak. A small sample is a weak battery.`],
 ['ex', 'Read two results', R`Study 1: gap $0.1$ points, $p = 0.001$, 10,000 pairs. Study 2: gap $6$ points, $p = 0.15$, 4 pairs.`, [
   R`Study 1: a difference almost certainly exists, and it is tiny. Few people will care.`,
   R`Study 2: the gap could be large, but 4 pairs cannot tell it from noise.`,
   R`Correct next step for study 2: more pairs. Not “there is no effect”.`,
   R`In both cases the interval tells you more than $p$ does, because it shows the size and the uncertainty together.`]],
 ['trap', R`“Nearly significant” and “trending toward significance”. Give the interval and let the reader judge.`],
 ['ck', { k: 'choice', q: R`A paired test gives $p = 0.40$ with 5 seeds. Which sentence is correct?`, o: [
   [R`The two methods perform equally well.`, false, R`Five seeds may simply be too few to see a real gap.`],
   [R`We did not detect a difference; the interval shows which gaps remain possible.`, true, R`It reports what was found and leaves open what was not settled.`],
   [R`There is a 40% chance that the methods are equal.`, false, R`$p$ is computed by <b>assuming</b> no difference. It cannot be the probability of that assumption.`]],
   hint: R`Absence of evidence is not evidence of absence.`, sol: R`A large $p$ means “not detected”. How much was ruled out depends on the width of the interval.` }]
]},
{ id: 'l5', lv: 3, title: 'A test you can do with coin flips', goal: 'Run an exact sign-flip test by listing every case.', b: [
 ['p', R`If two methods are truly the same, each paired difference could just as well have had the opposite sign. So flip the signs in every possible way and ask how unusual your actual result is.`],
 ['rule', 'Sign-flip (permutation) test', R`1. Compute the size of the observed sum, $|\sum d_i|$.<br>2. Compute the same quantity for all $2^n$ sign patterns.<br>3. $p$ = the fraction of patterns at least as extreme as yours.<br><br>Your own pattern and its mirror image always count, so $p$ can never be smaller than $2/2^n$.`],
 ['ex', 'All eight patterns for the pilot', R`Sizes: $0.0783$, $0.0507$, $0.0561$. Observed sum: $0.0783-0.0507+0.0561 = 0.0837$.`, [
   R`$+++$ gives $0.1851$. $++-$ gives $0.0729$. $+-+$ gives $0.0837$ (ours). $-++$ gives $0.0285$.`,
   R`The other four patterns are mirror images with the same sizes.`,
   R`At least $0.0837$ in size: $+++$, $+-+$ and their mirrors. That is 4 of 8.`,
   R`$p = 4/8 = 0.5$. A gap like ours is completely ordinary when nothing is going on.`]],
 ['p', R`With 3 pairs the smallest possible value is $2/8 = 0.25$. Even if all three seeds agreed perfectly, this test could never reach $0.05$. You need at least 6 pairs: $2/64 = 0.031$.`],
 ['an', R`You suspect that a coin is unfair. Three heads in a row is not surprising. The coin never got a chance to look guilty.`],
 ['trap', R`Reporting “all 3 seeds improved” as strong evidence. Two identical methods produce three agreeing signs one time in four.`],
 ['ck', { k: 'num', q: R`You have 5 pairs and all differences point the same way. What is the exact two-sided sign-flip p-value?`, a: 0.0625,
   hint: R`Only your pattern and its mirror are this extreme.`, sol: R`$2/2^5 = 2/32 = 0.0625$. Even perfect agreement across 5 seeds stays above $0.05$.`,
   miss: [[0.03125, R`You counted one direction only. Two-sided includes the mirror pattern.`], [0.05, R`Count the patterns: $2$ out of $32$.`]] }]
]},
{ id: 'l6', lv: 3, title: 'The bootstrap', goal: 'Estimate uncertainty for any statistic by resampling your own data.', b: [
 ['p', R`For a mean there is a formula. For a median, a ratio or an F1 score the formula is hard or missing. The <b>bootstrap</b> replaces the formula with repetition: treat your sample as a small model of the world and draw from it again and again.`],
 ['rule', 'Percentile bootstrap', R`1. Draw $n$ items from your $n$ items <b>with replacement</b>, so repeats are allowed.<br>2. Compute your statistic on the drawn sample.<br>3. Repeat about 10,000 times.<br>4. Sort the results. The middle 95% is an approximate 95% interval.`],
 ['viz', 'bootstrap', 'Press “Resample once” a few times, then 1,000 times. Switch to the first 3 gaps and see how rough the picture becomes.'],
 ['ex', 'One resample by hand', R`Differences: $2, -1, 5$. The random draw picks item 3, item 1 and item 3 again.`, [
   R`Resample: $5, 2, 5$. Repeats are normal, and item 2 was left out this time.`,
   R`Mean of the resample: $12/3 = 4$. Original mean: $6/3 = 2$.`,
   R`Another draw might give $-1, -1, 2$ with mean $0$.`,
   R`Thousands of such means show how much the average wobbles.`]],
 ['p', R`<b>Resample the right unit.</b> If you have 5 questions from each of 40 documents, draw whole documents. If you compare two systems on the same questions, draw questions and keep each question’s two scores together.`],
 ['an', R`You have one bag of soil from a field. You cannot dig up the field again, but by scooping from the bag many times you learn how much one scoop can vary.`],
 ['trap', R`Trusting a bootstrap from 3 seeds. It can only reuse three numbers, so its interval can never go beyond the smallest and largest of them. That is far too confident.`],
 ['ck', { k: 'choice', q: R`You evaluate two models on 200 questions taken from 20 textbooks, 10 from each. What should a bootstrap draw?`, o: [
   [R`Single answers from each model separately`, false, R`This breaks the pairs and ignores the textbook groups.`],
   [R`Whole textbooks, with both models’ scores kept together`, true, R`Questions from one book resemble each other, so the book is the independent unit.`],
   [R`Random seeds only`, false, R`Seeds describe training noise. Here the question is about the choice of test questions.`]],
   hint: R`What are the independent pieces?`, sol: R`Draw the 20 textbooks with replacement and keep both models’ scores for each question. That respects the grouping and the pairing.` }]
]},
{ id: 'l7', lv: 3, title: 'How many seeds do you need', goal: 'Plan the number of repeats before running.', b: [
 ['p', R`<b>Power</b> is the chance that your experiment detects a gap that is really there. The common goal is 80%. Low power means that you will probably see “no difference” even when there is one.`],
 ['rule', 'Planning formula for paired runs', R`$$n \approx \left(\frac{(1.96 + 0.84)\,s_d}{\delta}\right)^2$$$s_d$ is the SD of paired differences, taken from a pilot. $\delta$ is the smallest gap you would care about. The numbers $1.96$ and $0.84$ stand for a 5% two-sided test and 80% power.`],
 ['ex', 'Plan the pilot properly', R`From 30 reruns, $s_d = 0.066$. We care about gaps of $0.03$.`, [
   R`Ratio: $0.066/0.03 = 2.2$.`,
   R`Times $2.80$: $6.16$. Squared: about $38$.`,
   R`So about 38 paired seeds are needed, which is 76 training runs.`,
   R`The pilot used 3. It had almost no chance of a reliable answer to this question.`]],
 ['viz', 'power', 'Halve the gap you care about and watch the cost grow four times.'],
 ['an', R`To hear a whisper in a noisy room you must listen for a long time. The quieter the whisper, or the louder the room, the longer it takes.`],
 ['p', R`If you cannot afford $n$ runs, you have honest options: look only for larger gaps, reduce the noise by better pairing, use a smaller task, or report the interval and call the result inconclusive.`],
 ['trap', R`Setting $\delta$ to the gap you saw in a tiny pilot. Small pilots that look promising tend to overstate the gap. Choose $\delta$ by asking what size would matter.`],
 ['ck', { k: 'num', q: R`The SD of paired gaps is $1.0$ point and you care about gaps of $1.0$ point. Using $(2.8\,s_d/\delta)^2$, how many pairs do you need? Round up.`, a: 8,
   hint: R`$2.8^2$.`, sol: R`$2.8^2 = 7.84$, rounded up to $8$. The approximation is a little optimistic for small $n$, so 10 is safer.`,
   miss: [[3, R`Square the $2.8$.`], [7, R`Round up, because $7$ pairs give slightly less than the planned power.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Many tests, many false alarms', goal: 'Correct for testing several things at once.', b: [
 ['p', R`If you test ten datasets at the 5% level, false alarms pile up. A <b>correction</b> makes each single test stricter, so that the whole family of tests stays honest.`],
 ['rule', 'Two corrections', R`With $m$ tests and a total error rate of $0.05$:<br><b>Bonferroni:</b> accept a result only if $p \le 0.05/m$.<br><b>Holm:</b> sort the p-values from smallest to largest. Compare the first with $0.05/m$, the second with $0.05/(m-1)$, and so on. Stop at the first failure.<br><br>Holm gives the same protection and never accepts fewer results than Bonferroni.`],
 ['ex', 'Holm with four datasets', R`p-values: $0.03,\ 0.004,\ 0.2,\ 0.02$.`, [
   R`Sort: $0.004,\ 0.02,\ 0.03,\ 0.2$.`,
   R`$0.004 \le 0.05/4 = 0.0125$ ✓ accept.`,
   R`$0.02 \le 0.05/3 = 0.0167$? No ✗ stop.`,
   R`Only one result survives, although three of the four were below $0.05$ on their own.`]],
 ['an', R`Buy one raffle ticket and win: lucky. Buy a hundred tickets and win once: that was the plan. Say how many tickets you bought.`],
 ['p', R`The best correction is needing none. Choose <b>one</b> primary metric in advance and label the rest exploratory.`],
 ['trap', R`Correcting only for the tests you decided to report. The count includes everything you tried, also the comparisons you left out.`],
 ['ck', { k: 'num', q: R`p-values: $0.001,\ 0.012,\ 0.04,\ 0.045,\ 0.3$. How many survive Holm at $0.05$?`, a: 2,
   hint: R`The limits are $0.01,\ 0.0125,\ 0.0167,\ 0.025,\ 0.05$.`, sol: R`$0.001 \le 0.01$ ✓, $0.012 \le 0.0125$ ✓, $0.04 \le 0.0167$ ✗. Stop. Two survive.`,
   miss: [[4, R`You compared each value with $0.05$ and made no correction.`], [1, R`That is Bonferroni, with $0.01$ for all. Holm relaxes the limit after each success.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Noise from the test set', goal: 'Put an interval on an accuracy and compare two models on the same questions.', b: [
 ['p', R`Seeds are not the only source of noise. A test set of 100 questions is a small sample of all the questions you could have asked.`],
 ['rule', 'Standard error of an accuracy', R`$$\text{SE} = \sqrt{\frac{p(1-p)}{n}}$$For small $n$, or $p$ near 0 or 1, use the <b>Wilson interval</b> instead (included in statistics libraries). For 90 correct out of 100, Wilson gives $82.6\%$ to $94.5\%$.`],
 ['p', R`When both models answer the <b>same</b> questions, only the questions where they disagree carry information. Let $b$ be the number only the new model gets right, and $c$ the number only the old one gets right. <b>McNemar’s exact test</b> asks whether a split of $b$ against $c$ is unusual for a fair coin.`],
 ['ex', 'Is 88 better than 80?', R`On 100 questions the old model gets 80 right and the new one 88. The new model fixes 12 and breaks 4.`, [
   R`Check: $80 + 12 - 4 = 88$ ✓`,
   R`They disagree on 16 questions. Under “no difference”, each of these is a fair coin flip.`,
   R`Chance of a split at least as uneven as 12 against 4, in either direction: $p = 0.077$.`,
   R`Eight points look large, but on 100 questions the evidence is only moderate. More test questions would help more than more seeds here.`]],
 ['an', R`Two students take the same exam. Questions both got right, or both got wrong, tell you nothing about who is better. Look only at those where exactly one was right.`],
 ['trap', R`Reporting accuracy with two decimals on 100 questions. One question is a whole point. $87.35\%$ is not even possible.`],
 ['ck', { k: 'num', q: R`A model scores $80\%$ on $400$ questions. What is the standard error in percentage points?`, a: 2,
   hint: R`$\sqrt{0.8\cdot0.2/400}$, then multiply by 100.`, sol: R`$\sqrt{0.16/400} = \sqrt{0.0004} = 0.02$, which is 2 points. A 95% interval is about $\pm4$ points.`,
   miss: [[0.02, R`Correct as a fraction. The question asks for percentage points.`], [0.04, R`That is $0.16/400$ in percent. You still need the square root.`]] }]
]},
{ id: 'l10', lv: 4, title: 'What is one independent sample', goal: 'Avoid pseudo-replication and compute the effective sample size.', b: [
 ['p', R`Every formula above assumes <b>independent</b> observations. A thousand test questions scored by one trained model tell you a lot about that model. They tell you nothing about how the training method varies from run to run. Counting them as a thousand repeats of the method is called <b>pseudo-replication</b>.`],
 ['rule', 'Effective sample size', R`If observations come in groups of size $k$, and items within a group have correlation $\rho$, then $N$ items are worth only<br>$$n_{\text{eff}} = \frac{N}{1+(k-1)\rho}$$With $\rho = 0$ you have $N$ independent items. With $\rho = 1$ you only have $N/k$.`],
 ['ex', 'Questions in groups', R`200 questions, 5 per document, correlation $0.5$ within a document.`, [
   R`Denominator: $1 + 4\cdot0.5 = 3$.`,
   R`$n_{\text{eff}} = 200/3 = 66.7$.`,
   R`The honest standard error is $\sqrt3 = 1.73$ times larger than the simple formula says.`,
   R`Practical repair: average within each document first, then analyse the 40 document scores.`]],
 ['p', R`Match the repeated unit to the claim. “This <b>model</b> is better” needs many test items. “This <b>training method</b> is better” needs many training runs. “This holds <b>across tasks</b>” needs many tasks.`],
 ['an', R`Asking one person the same question a thousand times is not a survey of a thousand people.`],
 ['trap', R`Pooling 3 seeds × 1,000 questions into 3,000 “samples”. The p-value becomes tiny and answers the wrong question.`],
 ['ck', { k: 'num', q: R`You have 300 test messages, 10 from each user, with a within-user correlation of $0.2$. What is the effective sample size? Give one decimal.`, a: 107.1,
   hint: R`$1 + (10-1)\cdot0.2$.`, sol: R`$1+1.8 = 2.8$ and $300/2.8 = 107.1$.`,
   miss: [[30, R`That is the number of users, which would be right for $\rho = 1$.`], [100, R`Use $k-1 = 9$, not $k = 10$.`]] }]
]},
{ id: 'l11', lv: 4, title: 'Showing that two things are equal', goal: 'Claim “no meaningful difference” with the right test.', b: [
 ['p', R`Sometimes the finding you want is “the cheap method is as good”. A large p-value cannot show that. You must show that every gap large enough to matter has been <b>ruled out</b>.`],
 ['rule', 'Equivalence and non-inferiority', R`Choose a margin $\Delta$ <b>in advance</b>: the largest gap you would call unimportant.<br><b>Equivalence:</b> the 90% interval for the difference lies entirely inside $(-\Delta, +\Delta)$. This matches two one-sided 5% tests.<br><b>Non-inferiority:</b> only the bad side matters. The new method may not be worse by more than $\Delta$.`],
 ['ex', 'Can we call the pilot a tie?', R`30 seeds: mean $0.0004$, SE $0.0121$. For a 90% interval, $t^\star = 1.699$.`, [
   R`Half-width: $1.699\cdot0.0121 = 0.0206$. Interval: $-0.020$ to $0.021$.`,
   R`With a margin of $\Delta = 0.03$ chosen beforehand, the interval lies inside. Equivalence is supported ✓`,
   R`With $\Delta = 0.01$ it does not. The same data are then inconclusive.`,
   R`So the sentence must name the margin: “any mean gap larger than 0.03 is ruled out on this task and data split”.`]],
 ['an', R`“I looked in the kitchen and did not see a mouse” is weak. “I checked every gap wider than 1 cm and all are sealed” is strong. The 1 cm is your margin.`],
 ['p', R`One more limit: these 30 seeds share one data split. In the standard-library lab, which draws different data, the hybrid had the lower mean over 10 seeds, again without settling it. Seeds tell you about initialization, not about other datasets.`],
 ['trap', R`Choosing $\Delta$ after seeing the interval. You can always find a margin that fits. Justify it by what matters in practice and write it in the plan.`],
 ['ck', { k: 'choice', q: R`A cheaper model may lose at most 1 point of accuracy. The 90% interval for (cheap − old) is $-0.8$ to $+0.6$ points. What can you conclude?`, o: [
   [R`The cheap model is better.`, false, R`The interval includes negative values, so that is not shown.`],
   [R`The cheap model is not worse by more than the 1-point margin.`, true, R`The worst plausible case is $-0.8$, which is inside the limit.`],
   [R`Nothing, because the interval includes zero.`, false, R`Zero is not the relevant limit here. The margin is $-1$.`]],
   hint: R`Compare the lower end with $-1$.`, sol: R`$-0.8 \gt -1$, so a loss larger than the margin is ruled out. This is non-inferiority.` }]
]}
  ],
  practice: [
    [1, R`Compute the mean, SD and SE of $0.30, 0.34, 0.32, 0.36$. Give 3 decimals.`, R`The mean is $0.33$.`, R`Distances: $-0.03, 0.01, -0.01, 0.03$. Squares: $0.0009, 0.0001, 0.0001, 0.0009$, with sum $0.0020$. Variance $0.0020/3 = 0.000667$. SD $= 0.026$. SE $= 0.0258/2 = 0.013$.`],
    [1, R`A paper says “$91.2 \pm 0.3$”. List three different things the $0.3$ could be, and say why it matters.`, R`Think of single runs, means and intervals.`, R`It could be the SD, the standard error, or half of a 95% interval. With 4 seeds, an SD of $0.3$ means an SE of $0.15$ and a t interval of about $\pm0.48$. If instead $0.3$ is the SE, the SD is $0.6$. The reader’s judgement can flip, so the caption must say which it is, and how many runs there were.`],
    [2, R`Five paired gaps: $0.4, 0.1, 0.3, -0.1, 0.3$. Compute the 95% interval with $t^\star = 2.776$.`, R`Find the mean, the SD and the SE in that order.`, R`Mean: $1.0/5 = 0.2$. Distances: $0.2, -0.1, 0.1, -0.3, 0.1$. The squares sum to $0.04+0.01+0.01+0.09+0.01 = 0.16$. Variance $0.04$, SD $0.2$, SE $0.2/\sqrt5 = 0.0894$. Half-width $0.248$. Interval: $-0.048$ to $0.448$. It includes zero, so the gap is promising but not settled.`],
    [2, R`Explain to a friend why $p = 0.03$ does not mean “there is a 3% chance that my result is luck”.`, R`Which world is the calculation done in?`, R`The calculation starts by <b>assuming</b> that there is no difference, and asks how often such a large gap would then appear. It gives P(data this extreme | no difference). Your friend’s sentence is about P(no difference | data), which also depends on how plausible the idea was to begin with. If you test 100 ideas that are all useless, about 3 will still reach $p \le 0.03$, and every one of those is luck.`],
    [2, R`How many paired seeds do you need to detect a gap of $0.5$ points when the paired SD is $1.2$ points?`, R`$(2.8\cdot s_d/\delta)^2$.`, R`$2.8\cdot1.2/0.5 = 6.72$, squared $= 45.2$. So about 46 pairs, which is 92 training runs. If that is too expensive, plan for a gap of 1 point instead: $3.36^2 = 11.3$, so about 12 pairs.`],
    [3, R`Do the exact sign-flip test for the differences $3, 2, 1, 1$ (all positive).`, R`Only patterns with a sum of size 7 are as extreme.`, R`The observed sum is $7$, the largest possible. Only $++++$ and $----$ reach this size. $p = 2/16 = 0.125$. Even complete agreement over four pairs is weak evidence with this test.`],
    [3, R`A new model fixes 10 test questions and breaks 2. Compute McNemar’s exact two-sided p-value.`, R`12 disagreements. Add the chances of 0, 1 or 2 heads in 12 tosses and double the sum.`, R`$\binom{12}{0}+\binom{12}{1}+\binom{12}{2} = 1+12+66 = 79$. $2\cdot79/2^{12} = 158/4096 = 0.0386$. The split would be unusual for equally good models. Now report the size too: a net gain of 8 questions out of your $n$.`],
    [3, R`You ran 6 comparisons and got p-values $0.001, 0.009, 0.011, 0.02, 0.04, 0.6$. Which survive Bonferroni, and which survive Holm?`, R`Bonferroni’s limit is $0.05/6 = 0.0083$.`, R`Bonferroni: only $0.001$.<br>Holm limits: $0.0083, 0.01, 0.0125, 0.0167, 0.025, 0.05$. $0.001$ ✓, $0.009$ ✓, $0.011$ ✓, $0.02 \gt 0.0167$ ✗ stop. Three survive.<br>Holm accepts more, with the same guarantee about the chance of any false alarm.`],
    [4, R`Derive the planning formula $n = \big((z_{0.975}+z_{0.8})\,s/\delta\big)^2$ for a paired design with known $s$.`, R`Require that the detection limit lies $z_{0.8}$ standard errors below the true gap.`, R`The mean difference has standard error $s/\sqrt n$. The two-sided 5% test declares a positive gap when $\bar d \gt z_{0.975}\,s/\sqrt n$.<br>If the true gap is $\delta$, then $\bar d$ is normal with mean $\delta$ and the same standard error. The chance of passing the limit is $P\big(Z \gt z_{0.975}-\delta\sqrt n/s\big)$ (the other tail is negligible).<br>For 80% we need $z_{0.975}-\delta\sqrt n/s = -z_{0.8}$, so $\delta\sqrt n/s = z_{0.975}+z_{0.8} = 1.96+0.84$.<br>Solve: $n = \big((1.96+0.84)s/\delta\big)^2$. With an estimated $s$ the t distribution has heavier tails, so small designs need a few more pairs.`],
    [4, R`Two labs measured the same gap. Lab 1: $0.10$ with SE $0.04$. Lab 2: $0.04$ with SE $0.02$. Combine them with inverse-variance weights, and state the assumption behind it.`, R`The weight of each lab is $1/\text{SE}^2$.`, R`Weights: $1/0.0016 = 625$ and $1/0.0004 = 2500$.<br>Combined gap: $(625\cdot0.10+2500\cdot0.04)/3125 = 162.5/3125 = 0.052$.<br>Combined SE: $1/\sqrt{3125} = 0.0179$. Approximate 95% interval: $0.052\pm0.035$, which is $0.017$ to $0.087$.<br>Assumption: both labs measure the <b>same</b> true gap (a fixed-effect model). If setups differ, the true gaps may differ too, and a random-effects model with a wider interval is more honest.`],
    [4, R`A reviewer writes: “Three seeds are not enough.” Compose a reply using numbers, for (a) a gap of 5 points with a paired SD of 0.4, and (b) a gap of 0.5 points with a paired SD of 0.4.`, R`Compute both t intervals with $t^\star = 4.303$.`, R`The half-width is $4.303\cdot0.4/\sqrt3 = 0.99$ in both cases.<br>(a) Interval $4.0$ to $6.0$. “With three paired seeds the 95% interval is 4.0 to 6.0 points, so the gap is large compared with run-to-run noise. We added this interval to Table 1.” Three seeds are enough for this claim, given that differences are roughly normal, which three values cannot verify. Offering a few more seeds is still wise.<br>(b) Interval $-0.5$ to $1.5$. The reviewer is right. By the planning formula you need about $(2.8\cdot0.4/0.5)^2 = 5$ pairs, and 8 to 10 is safer because the formula is optimistic for small samples. Run them, or weaken the claim to “no reliable difference was detected”.`]
  ]
});
}
