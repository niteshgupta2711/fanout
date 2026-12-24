{
COURSE.push({ id: 'c5', num: '5', title: 'Is it any good?', blurb: 'You changed the ranking. Is it better now, or only different? How to measure a search with judges, with clicks and with experiments, and how a machine learns the order from people without believing everything they click.', lessons: [

{ id: 'l1', lv: 1, title: 'Right ones, and found ones', goal: 'Compute precision and recall, and say which one matters for a given product.', b: [
 ['p', R`You raise the weight of the title, and the boss asks: “Is the search better now?” You try three queries. They look good. A colleague tries three others and shakes his head. Without a number, the louder person wins. How do you measure whether a list of results is good?`],
 ['p', R`Take one query, and let a person mark every result as right or wrong. Two different questions arise. <b>How much of what we show is right?</b> And: <b>how much of what is right do we show?</b>`],
 ['rule', 'Precision and recall', R`
$$\text{precision} = \frac{\text{right results shown}}{\text{all results shown}} \qquad \text{recall} = \frac{\text{right results shown}}{\text{all right ones that exist}}$$
<b>P@10</b> is the precision of the first ten, <b>R@100</b> the recall of the first hundred.`],
 ['ex', 'A query with 6 right answers', R`The list shows 5 results: ✓ ✓ ✗ ✓ ✗. In the whole collection, 6 recipes are right for this query.`, [
   R`Right ones shown: 3.`,
   R`Precision: $3 / 5 = 0.60$.`,
   R`Recall: $3 / 6 = 0.50$. Three right recipes are missing.`,
   R`If we show 7 more, we may find 2 more right ones. Recall rises to $5/6 = 0.83$, precision falls to $5/12 = 0.42$.`]],
 ['viz', 's09_pr', 'Move the line to the right. When does precision fall, when does it rise, and why can recall never fall?'],
 ['p', R`Which one matters? <table class="t"><thead><tr><th>Situation</th><th>Matters most</th></tr></thead><tbody>
<tr><td>Ten results on a phone</td><td>precision at the top: nobody looks at place 40</td></tr>
<tr><td>A lawyer looks for every letter about a contract</td><td>recall: a missed letter can lose the case</td></tr>
<tr><td>First stage of a ranking funnel (Unit 4)</td><td>recall at 1,000: later stages can only sort what they get</td></tr>
<tr><td>A patient searches for side effects</td><td>both, and mistakes are dangerous</td></tr></tbody></table>`],
 ['an', R`A fishing net. Precision asks: how much of the catch is fish, and how much is old boots? Recall asks: how many of the fish in the lake did we get? A huge net gets all the fish, and all the boots.`],
 ['trap', R`Reporting one of them alone. A search that returns everything has a recall of 1. A search that returns one safe result has a precision of 1. Each number can be made perfect by a useless system.`],
 ['ck', { k: 'num', q: R`20 job offers fit a person. The search shows 25 offers, and 15 of them fit. What is the recall?`, a: 0.75, l: 'recall', hint: R`Divide by all offers that fit.`, sol: R`$15 / 20 = 0.75$. The precision is $15/25 = 0.60$.`, miss: [[0.6, R`That is the precision: 15 of 25 shown.`]] }],
 ['ck', { k: 'choice', q: R`You show 20 results instead of 10 for every query. Which statement is always true?`, o: [
   [R`Recall stays the same or rises, and precision can go either way`, true, R`More results can only add right ones. The share of right ones depends on what comes in.`],
   [R`Recall rises, and precision falls, for each single query`, false, R`Often true on average. But if places 11 to 20 are all right, precision rises, and if they are all wrong, recall does not move.`],
   [R`Precision and recall both fall, because the later results are worse`, false, R`Recall cannot fall: what was found stays found.`]],
   hint: R`Can a right result disappear when you show more?`, sol: R`Recall never falls with a longer list. Precision usually does, but not always.` }]
]},

{ id: 'l2', lv: 2, title: 'The order counts: MRR and MAP', goal: 'Compute the reciprocal rank and the average precision of a list by hand.', b: [
 ['p', R`Two lists have five results each, with two right ones. List A: ✓ ✓ ✗ ✗ ✗. List B: ✗ ✗ ✗ ✓ ✓. P@5 is 0.4 for both. But A is much better: the person finds the answer at once. Precision does not see the <b>order</b> inside the first $k$.`],
 ['rule', 'Two measures that see the order', R`<b>Reciprocal rank</b>: $1 / (\text{place of the first right result})$. If none is found, 0. The mean over all queries is <b>MRR</b>. Use it when one answer is enough.<br><br>
<b>Average precision</b>: at each right result, compute the precision up to there. Add these values, and divide by the number of <b>all</b> right documents that exist. The mean over all queries is <b>MAP</b>. Use it when several answers matter.`],
 ['ex', 'Lists A and B', R`Two right documents exist, and both are found.`, [
   R`Reciprocal rank: A $1/1 = 1$. B $1/4 = 0.25$.`,
   R`Average precision of A: at place 1 it is $1/1$, at place 2 it is $2/2$. Mean: 1.`,
   R`Average precision of B: at place 4 it is $1/4$, at place 5 it is $2/5$. Mean: $(0.25 + 0.40) / 2 = 0.325$.`,
   R`If a third right document existed that nobody found, we would divide by 3: A gets $2/3 = 0.67$.`]],
 ['p', R`The division by <i>all</i> right documents is what brings recall into the number. A list that finds one right document at place 1 and misses nine others has a reciprocal rank of 1, but an average precision of 0.1.`],
 ['p', R`Always compute the measure <b>per query</b> first, and then take the mean. This gives each query the same voice. If you want frequent queries to count more, choose the queries for your test at random from the log, so that frequent ones come up more often. And keep a second test set of rare queries, because the average hides them.`],
 ['trap', R`Reading MRR as a place. An MRR of 0.5 does not mean “on average on place 2”. Half of the queries at place 1 and half without any answer also give 0.5. Look at the distribution: how many queries have the first right result at place 1, in 2 to 3, in 4 to 10, or never?`],
 ['ck', { k: 'num', q: R`A list: ✗ ✓ ✓ ✗. Two right documents exist. What is its average precision? (2 decimal places)`, a: 0.58, l: 'AP', hint: R`Precision at place 2 and at place 3.`, sol: R`At place 2: $1/2$. At place 3: $2/3$. $(0.5 + 0.667) / 2 = 0.583$.`, miss: [[0.5, R`That is P@4, or the reciprocal rank. The order inside counts here.`]] }],
 ['ck', { k: 'num', q: R`Four queries have their first right result at the places 1, 2, 5, and not at all. What is the MRR? (3 decimal places)`, a: 0.425, l: 'MRR', hint: R`The query without a result gives 0, and still counts in the mean.`, sol: R`$(1 + 0.5 + 0.2 + 0) / 4 = 1.7 / 4 = 0.425$.`, miss: [[0.567, R`You divided by 3. The failed query must count too, else failures look good.`]] }]
]},

{ id: 'l3', lv: 2, title: 'Good, better, perfect: nDCG', goal: 'Compute nDCG for a short list with grades.', b: [
 ['p', R`“Right or wrong” is a rough view. For “tomato soup”, a real tomato soup is perfect, a vegetable soup with tomatoes is acceptable, a pizza is wrong. So let the judge give <b>grades</b>, for example 0 to 3. A good measure should then want the best grades at the top.`],
 ['rule', 'nDCG', R`<b>Gain</b> of a result with grade $g$: $2^g - 1$, so 0, 1, 3, 7.<br>
<b>Discount</b>: divide by $\log_2 (\text{place} + 1)$, so 1, 1.58, 2, 2.32 for the first four places.
$$\text{DCG@}k = \sum_{i=1}^{k} \frac{2^{g_i} - 1}{\log_2 (i + 1)} \qquad \text{nDCG@}k = \frac{\text{DCG@}k}{\text{DCG@}k \text{ of the best possible order}}$$
1 means: a better order is impossible.`],
 ['ex', 'Grades 3, 0, 1, 2', R`Four results. We assume that no other good documents exist.`, [
   R`Gains: 7, 0, 1, 3.`,
   R`DCG: $7/1 + 0/1.58 + 1/2 + 3/2.32 = 7 + 0 + 0.5 + 1.29 = 8.79$.`,
   R`Best order 3, 2, 1, 0: $7 + 3/1.585 + 1/2 + 0 = 9.39$.`,
   R`nDCG $= 8.79 / 9.39 = 0.936$.`]],
 ['viz', 's09_ndcg', 'Set the grades to 1, 3, 2, 0. Which measure says “perfect”, and which one complains?'],
 ['p', R`Look at what the figure shows for 1, 3, 2, 0. All of the first three results are “right”, so average precision is 1. nDCG is only 0.74, because the perfect recipe stands behind an acceptable one. Two measures can prefer <b>different</b> rankings. So choose the measure first, for what your people need, and not after you have seen the results.`],
 ['p', R`The gain and the discount are conventions. Some use the grade itself as the gain, some use other discounts. When you compare your numbers with a paper or a tool, check which version it uses. The same list can differ by 0.05.`],
 ['trap', R`Taking the best possible order only from the <i>shown</i> results. Suppose the ten results have grade 1, and a document with grade 3 exists that was not found. The ideal must contain it. If it does not, a system that finds nothing better than mediocre gets 1.0. Our small figure takes the simple way and says so.`],
 ['ck', { k: 'num', q: R`Two results with the grades 2 and 3, in this order. No others exist. What is nDCG@2? ($\log_2 3 = 1.585$, 2 decimal places)`, a: 0.83, l: 'nDCG', hint: R`Gains 3 and 7. The best order has the 7 first.`, sol: R`DCG $= 3 + 7/1.585 = 7.417$. Best: $7 + 3/1.585 = 8.893$. $7.417 / 8.893 = 0.834$.`, miss: [[1, R`Both are good, but the better one stands second.`], [7.42, R`That is the DCG. Divide by the best possible value.`]] }],
 ['ck', { k: 'choice', q: R`Your site answers questions such as “opening hours of the museum”. There is exactly one right page for each. Which measure fits best?`, o: [
   [R`MRR, because only the place of the single right answer matters`, true, R`With one right document, the reciprocal rank contains everything.`],
   [R`Recall at 1,000, because the right page must not be lost`, false, R`Good for the first stage of a funnel. For the person, place 900 is the same as nothing.`],
   [R`P@10, because the first page of the results has exactly ten places to fill`, false, R`With one right page, P@10 is 0.1 at best, at place 1 as well as at place 10.`]],
   hint: R`How many right results can a list contain?`, sol: R`One right answer: MRR. Several equal ones: MAP or P@k. Grades: nDCG.` }]
]},

{ id: 'l4', lv: 3, title: 'Who decides what is right?', goal: 'Build a set of judged queries, and know its three weak points: gaps, disagreement and age.', b: [
 ['p', R`All these measures need judgements. For 200 queries and 40 million recipes that would be 8 billion pairs. Nobody can judge that. So which pairs do you judge, and can you trust the people who do it?`],
 ['rule', 'A test set from a pool', R`<b>1.</b> Draw 100 to 500 queries at random from the log, plus some groups you care about (rare, long, new).<br>
<b>2.</b> Run <b>several different</b> systems. Put the first 50 or so of each into one <b>pool</b>, without saying who found what.<br>
<b>3.</b> People judge every document of the pool, with a written guide.<br>
<b>4.</b> What is not in the pool counts as wrong, or is left out.`],
 ['viz', 's09_pool', 'Start with a depth of 10. The new system is good. What do the old judgements say about it?'],
 ['p', R`Here lies the <b>pooling bias</b>. A new kind of search, for example with vectors, finds good documents that no old system ever found. They have no judgement, so they count as wrong. The better and more original the new system is, the more it is punished. The cure is simple and must be planned: judge the missing results of every new system before you compare. And always report how many of the first ten are not judged.`],
 ['p', R`Do two judges agree? Ask both about the same 100 pairs. Simple agreement is misleading: if 95 percent of all pairs are wrong, two people who sleep and always say “wrong” agree in 95 percent. <b>Cohen’s kappa</b> takes out the agreement that chance would give:
$$\kappa = \frac{p_{\text{same}} - p_{\text{chance}}}{1 - p_{\text{chance}}}$$`],
 ['ex', 'Two judges, 100 pairs', R`Both say “right” 20 times, both “wrong” 60 times. In 20 cases they differ, 10 each way.`, [
   R`Same answer: $80 / 100 = 0.80$.`,
   R`Each judge says “right” in 30 percent of the cases.`,
   R`Agreement by chance: $0.3 \times 0.3 + 0.7 \times 0.7 = 0.58$.`,
   R`$\kappa = (0.80 - 0.58) / (1 - 0.58) = 0.52$. That is only moderate. The guide for the judges needs clearer rules and examples.`]],
 ['p', R`Disagreement is not only a mistake. “Easy dinner” means different things to different people. Studies of the TREC evaluations found that exchanging the judges changes the absolute values clearly, but the <b>order of the systems</b> only a little. So trust comparisons more than single values.`],
 ['p', R`Can a language model be the judge? As of 2026 many teams do that, since it is cheap and fast. Checks on TREC data showed that the order of <i>all</i> systems comes out very similar to the human one. Among the <b>best</b> systems, however, the agreement was much weaker, and exactly there you want to decide. Also, a model can prefer the texts and rankings of a related model. Use it for quick checks and large sets, and compare it with people regularly on your own queries.`],
 ['trap', R`A test set that never changes. After two years of tuning against the same 200 queries, you are perfect in these. Meanwhile the products, the seasons and the language have changed. Replace a part every few months, and keep a hidden part that nobody tunes on.`],
 ['ck', { k: 'num', q: R`Two judges agree in 90 percent of the cases. By chance they would agree in 80 percent. What is Cohen’s kappa?`, a: 0.5, l: 'kappa', hint: R`$(0.9 - 0.8) / (1 - 0.8)$`, sol: R`$0.1 / 0.2 = 0.5$. Half of the agreement that chance does not explain.`, miss: [[0.1, R`Divide by what was possible above chance, which is 0.2.`]] }],
 ['ck', { k: 'choice', q: R`A new system gets P@10 = 0.42 on the old test set, the old system 0.50. For the new one, 3 of the first 10 results are not judged on average, for the old one none. What do you conclude?`, o: [
   [R`The new system is worse, because the test set is the same for both`, false, R`The same set is not equally fair. The missing judgements hit only one side.`],
   [R`Nothing yet: judge the missing results first, because its true value lies between 0.42 and 0.72`, true, R`Three unknown results of ten can add up to 0.30.`],
   [R`The new system is better, because it finds documents that nobody knew before`, false, R`New does not mean right. Somebody has to look at them.`]],
   hint: R`How large could the precision be if all missing ones were right?`, sol: R`Without judgements there is an interval, not a value. Report it.` }]
]},

{ id: 'l5', lv: 3, title: 'Better, or just lucky?', goal: 'Test with random signs whether a difference between two systems can be chance.', b: [
 ['p', R`On 50 queries, the new ranking has an nDCG of 0.71, the old one 0.70. Is it better? Look at the single queries: on some it wins by 0.3, on others it loses by 0.25. With 50 other queries, the result could be 0.69 against 0.70. We need to know how large a difference <b>chance alone</b> can produce.`],
 ['p', R`Compare the two systems <b>query by query</b>. If they were really equally good, then for each query it would be pure accident which one is ahead. So the sign of each difference could just as well be the other way round. Let us try all these other worlds and count.`],
 ['rule', 'Randomization test', R`<b>1.</b> For each query: difference $d_i$ = new − old. Compute the sum.<br>
<b>2.</b> Flip the signs in all possible ways ($2^n$), or in 10,000 random ways for many queries. Compute each sum.<br>
<b>3.</b> <b>p-value</b>: the share of cases whose sum is at least as extreme as the real one, in either direction.<br><br>
A small p means: luck is a poor explanation. The usual limit is 0.05.`],
 ['ex', 'Six queries', R`The new system is better on all six queries.`, [
   R`Number of sign combinations: $2^6 = 64$.`,
   R`As extreme as “all plus”: only “all plus” and “all minus”. That is 2.`,
   R`$p = 2 / 64 = 0.031$. Below 0.05.`,
   R`With five queries, all better: $2 / 32 = 0.0625$. Even a perfect series of five cannot pass the limit. Five queries are never enough.`]],
 ['viz', 's09_random', 'Set the true improvement to 0 and go through 20 samples. How often is p below 0.05? Then raise the improvement.'],
 ['p', R`Our program <code>lab.py metrics</code> does this for 50 queries. With no true gain, it measured +0.006 with p = 0.665: chance. With a true gain of 0.03, it measured +0.031 with p = 0.020.`],
 ['p', R`“Significant” does not mean “important”. With 100,000 queries, a gain of 0.0001 becomes significant, and nobody will notice it. So always report three things: the size of the gain, its uncertainty, and the queries that got <b>worse</b>.`],
 ['trap', R`Trying 20 variants and proudly presenting the one with p = 0.04. If none of them is really better, each still has a 5 percent chance to look good. With 20 tries, at least one success by luck is likely: $1 - 0.95^{20} = 64$ percent. Test the winner again on fresh queries.`],
 ['ck', { k: 'num', q: R`The new system wins on all 8 queries of a small test. What is the p-value of the randomization test (both directions), in percent? (2 decimal places)`, a: 0.78, l: 'percent', hint: R`$2 / 2^8$`, sol: R`$2 / 256 = 0.0078$, that is 0.78 percent.`, miss: [[0.39, R`That counts only “all plus”. Both directions are 2 of 256.`]] }],
 ['ck', { k: 'choice', q: R`A test gives p = 0.30 for a measured gain of 0.02 on 40 queries. What does this mean?`, o: [
   [R`The new system is not better than the old one`, false, R`“Not shown” is different from “shown that not”. The test may be too small to see it.`],
   [R`A difference of this size often appears by luck, so these 40 queries do not decide it`, true, R`Take more queries, or accept that you do not know.`],
   [R`The chance that the new system is really better than the old one is 30 percent, so we keep the old one`, false, R`The p-value says how often luck gives such a result if both are equal. It is not the chance of being better.`]],
   hint: R`What world does the p-value assume?`, sol: R`It assumes that both are equal, and asks how surprising our data would be there.` }]
]},

{ id: 'l6', lv: 2, title: 'What a click really says', goal: 'Design the event log of a search so that clicks can be used later, and avoid the usual false conclusions.', b: [
 ['p', R`Judges are few, slow and not your users. But thousands of people use the search every hour, and leave traces. They click, they come back after two seconds, they type a better query. Can we learn from that for free?`],
 ['p', R`Yes, if we know what a trace means. A click says: “From what I <b>saw</b>, this <b>looked</b> best.” It does not say that the recipe was good. And no click says even less. Perhaps the person never scrolled down. Perhaps the answer was already in the preview.`],
 ['rule', 'Write down the offer, not only the reaction', R`For each search, store under one search number:<br>
• the query as typed and as understood, and the version of the ranking<br>
• <b>all results that were offered</b>, with their places<br>
• which of them were really <b>visible</b> on the screen<br>
• clicks, time on the page, return, next query, purchase, each with its own event number<br><br>
Without the offer, a click has no denominator: 50 clicks out of how many chances?`],
 ['viz', 's09_logs', 'Follow both scenes. Which event tells you that recipe 2 was not refused, only not seen?'],
 ['p', R`Some traces are more useful than others:`],
 ['p', R`<table class="t"><thead><tr><th>Trace</th><th>Likely meaning</th><th>But careful</th></tr></thead><tbody>
<tr><td>Click, then 3 minutes there</td><td>good answer</td><td>or a slow phone in a pocket</td></tr>
<tr><td>Click, back after 3 seconds</td><td>bad answer, misleading title</td><td>or only one number was needed</td></tr>
<tr><td>Same person types a similar query</td><td>first try failed</td><td>or curiosity grew</td></tr>
<tr><td>No click at all</td><td>nothing fits</td><td>or the preview said enough</td></tr>
<tr><td>Purchase, cooking, saving</td><td>real success</td><td>rare, and comes days later</td></tr></tbody></table>`],
 ['ex', 'Which recipe is better?', R`Recipe A has 900 clicks, recipe B has 60 clicks for the same query.`, [
   R`From the clicks alone, A wins.`,
   R`Now the offers: A was seen 30,000 times, B 1,000 times. Rates: 3 percent and 6 percent.`,
   R`Now the reading: 70 percent of the clicks on A come back within 5 seconds, for B it is 10 percent. Good clicks: 270 of 30,000 is 0.9 percent, and 54 of 1,000 is 5.4 percent.`,
   R`B is six times better. The first number said the opposite.`]],
 ['p', R`These logs are personal data. A list of searches tells a lot about health, religion and worries. In 2006, AOL published some 20 million queries of about 650,000 people, with numbers instead of names, and journalists found real persons within days. So: a short storage time for raw logs, no names in the learning data, few people with access. Unit 8 returns to this.`],
 ['trap', R`Counting events twice. Phones send again after a lost confirmation, and people click twice on a slow page. Drop events with the same number, count at most one click per person, query and recipe within a short time, and leave out robots. Else the most impatient users train your ranking.`],
 ['ck', { k: 'num', q: R`A recipe was offered 5,000 times for a query, but was visible on the screen only 2,000 times. It got 120 clicks, and 40 of them came back within 3 seconds. What is the rate of good clicks per <i>visible</i> display, in percent?`, a: 4, l: 'percent', hint: R`Good clicks: 120 − 40.`, sol: R`$80 / 2{,}000 = 4$ percent.`, miss: [[1.6, R`That divides by 5,000 offers. In 3,000 of them nobody saw the recipe.`], [6, R`That counts the quick returns as good clicks.`]] }],
 ['ck', { k: 'choice', q: R`After a new design, the share of searches without any click rises from 30 to 45 percent. The new design shows cooking time and ingredients directly in the list. What is the best next step?`, o: [
   [R`Take back the new design at once, since fewer clicks mean that people are less happy`, false, R`Perhaps they find the answer without a click now. The number alone cannot tell.`],
   [R`Look at what follows a search without a click: a new query, leaving, or a return later`, true, R`People who are satisfied stop. People who are not type again or leave the site for good.`],
   [R`Ignore the change, because clicks are never a useful signal for a search`, false, R`They are useful, if you know what they mean in this design.`]],
   hint: R`Name a good and a bad reason for not clicking.`, sol: R`Good abandonment and bad abandonment look the same in one number. The next action separates them.` }]
]},

{ id: 'l7', lv: 3, title: 'The top gets the clicks', goal: 'Correct click rates for the place at which a result was shown.', b: [
 ['p', R`Show ten results in a completely random order. The first one still gets by far the most clicks. People look from top to bottom and stop early. So clicks measure two things at once: how good a result is, and <b>how likely it was to be looked at</b>. This is <b>position bias</b>.`],
 ['p', R`If you learn from raw clicks, you learn your own old order. What stood at the top gets clicks, so it stays at the top, so it gets clicks.`],
 ['rule', 'Look first, then judge', R`A simple model, the <b>examination hypothesis</b>:
$$P(\text{click}) = \underbrace{P(\text{looked at} \mid \text{place})}_{p_r} \times \underbrace{P(\text{attractive} \mid \text{query, document})}_{\text{what we want}}$$
Then count each click with the weight $1 / p_r$. A click at a place where few people look is worth more. This is called <b>inverse propensity weighting</b>; $p_r$ is the propensity.`],
 ['ex', 'An old favourite and a newcomer', R`10,000 page views. Place 1 is always looked at ($p = 1$), place 4 by one person in four ($p = 0.25$).`, [
   R`Old recipe at place 1: 3,000 clicks. Rate 30 percent.`,
   R`New recipe at place 4: 1,125 clicks. Rate 11.25 percent. It looks weak.`,
   R`Weighted: old $3{,}000 / 1 = 3{,}000$. New $1{,}125 / 0.25 = 4{,}500$, that is 45 percent.`,
   R`Of the people who <i>saw</i> the newcomer, 45 percent wanted it. It should stand first.`]],
 ['viz', 's09_bias', 'Find a pair of values where raw clicks choose the wrong recipe. Then switch the last menu to “they look at everything”.'],
 ['p', R`How do you find out $p_r$? Not from normal logs, because there good recipes stand at good places, and you cannot separate the two. You need a little chance: for a small part of the searches, <b>swap</b> place 1 with place $r$. The same recipes then appear at both places. Any difference in clicks comes only from the place. One percent of the traffic is enough for a large site, and the harm is small.`],
 ['p', R`The model is simple, and people are not. They look again when nothing at the top was good. They trust the first place, even when it is bad. They look at the picture, not the row. On a phone there is no row 7 at all. Better models exist for each of these, but the first correction brings most of the gain.`],
 ['trap', R`Using visibility from the log <i>and</i> dividing by $p_r$ of the place. If you already count only displays that were on the screen, a part of the bias is gone, and you correct twice. Decide on one definition of “looked at”, and measure the propensities with the same definition.`],
 ['ck', { k: 'num', q: R`At place 5, one in five displays is looked at. A film was shown 2,000 times at place 5 and got 100 clicks. Estimate how attractive it is to people who look, in percent.`, a: 25, l: 'percent', hint: R`Weight of each click: $1 / 0.2$.`, sol: R`$100 / 0.2 = 500$ weighted clicks per 2,000 displays: 25 percent.`, miss: [[5, R`That is the raw click rate.`]] }],
 ['ck', { k: 'num', q: R`In a swap test, the same recipes get 400 clicks at place 1 and 100 clicks at place 6, in equally many displays. If place 1 is always looked at, what is the propensity of place 6?`, a: 0.25, l: 'propensity', hint: R`The recipes are the same, so only the place differs.`, sol: R`$100 / 400 = 0.25$. The attractiveness is in both numbers and cancels.`, miss: [[4, R`That is the weight $1/p$.`]] }]
]},

{ id: 'l8', lv: 4, title: 'Why weighting works, and when it fails', goal: 'Prove that weighted clicks are right on average, and compute the price in uncertainty.', b: [
 ['p', R`Dividing by a guessed chance looks like a trick. Why should the result be the truth? And if it is, why does nobody simply use it for place 50 as well?`],
 ['ex', 'The proof', R`One display of a recipe. $L = 1$ if the person looks, with chance $p$. If she looks, she clicks with chance $r$. We observe only the click $C$. Our estimate for this display is $C / p$.`, [
   R`$C$ is 1 with chance $p \cdot r$, else 0.`,
   R`So the mean of the estimate is $\dfrac{p \cdot r}{p} = r$ ✓. The propensity cancels. On average we get exactly the value we want, without ever seeing who looked.`,
   R`Displays at different places may be added: each one has the mean $r$, whatever its $p$ is.`,
   R`We used one condition: $p > 0$. A recipe that was <b>never</b> visible has no weight that could save it.`]],
 ['rule', 'The price is variance', R`One display has the variance
$$\text{Var}\!\left(\frac{C}{p}\right) = \frac{r}{p} - r^2.$$
For small $p$ it grows like $1/p$. The average over $n$ displays has the typical error $\sqrt{\text{Var} / n}$.`],
 ['p', R`Take $r = 0.4$ and 1,000 displays. At a place with $p = 0.1$: variance $4 - 0.16 = 3.84$, error $\pm 0.06$. Useful. At a place with $p = 0.01$: variance $39.84$, error $\pm 0.20$. The estimate could be 0.2 or 0.6. A single click counts a hundred times, and whether it happens is luck.`],
 ['viz', 's09_ips', 'Set the chance to 3 percent. Then reduce the largest allowed weight. What happens to the spread, and what to the average?'],
 ['p', R`The usual medicine is <b>clipping</b>: no click may count more than, say, 20 times. This makes the estimate calmer, but it pushes it down for rarely seen recipes. So we accept a small error in the average, in order to avoid a large random one. This exchange between <b>bias and variance</b> appears everywhere in learning from data.`],
 ['p', R`The same idea can answer an even bolder question: “How would a <b>new</b> ranking have performed, on last month’s logs?” Weight each logged result by the chance of the new ranking to show it, divided by the chance of the old one. This is <b>counterfactual</b> evaluation. It only works if the old system had some randomness and stored the chances. A ranking that always shows the same list tells you nothing about any other list.`],
 ['trap', R`Using wrong propensities. If place 4 is really looked at by 40 percent, and you divide by 0.25, all its clicks count 1.6 times too much. The estimate is wrong <i>with great certainty</i>: more data makes the spread smaller and leaves the error. Measure the propensities again after every change of the design.`],
 ['ck', { k: 'num', q: R`$p = 0.05$ and $r = 0.2$. What is the variance of $C / p$ for one display? (2 decimal places)`, a: 3.96, l: 'variance', hint: R`$r / p - r^2$`, sol: R`$0.2 / 0.05 - 0.04 = 4 - 0.04 = 3.96$.`, miss: [[0.16, R`That is $r(1-r)$, the variance if everybody looks.`]] }],
 ['ck', { k: 'choice', q: R`A recipe was never shown for the query “lemon cake” in the last year. What can the weighted click data say about it for this query?`, o: [
   [R`That it is bad, because it has got no clicks in a whole year`, false, R`It had no chance to get one.`],
   [R`Nothing at all: with $p = 0$ there is no weight, only an experiment can help`, true, R`You must show it to somebody. That is exploration, see Lesson 12.`],
   [R`That it is average, since the weights correct for missing displays`, false, R`Weights correct for rare displays, not for missing ones.`]],
   hint: R`Which condition did the proof need?`, sol: R`Data can only speak about what was tried. Models can guess from similar recipes, but a guess is not a measurement.` }]
]},

{ id: 'l9', lv: 3, title: 'Ask the users: A/B tests and interleaving', goal: 'Plan a live comparison of two rankings, and choose between splitting people and mixing lists.', b: [
 ['p', R`The new ranking wins on the test set. Will it also win with real people? They have other queries, other phones, and no patience. The honest way is an experiment: half of the people get A, half get B, chosen at random. Afterwards you compare what they did.`],
 ['rule', 'An A/B test for search', R`<b>Assign by person</b>, not by query: a hash of the user number decides. Else the same person sees the order jump.<br>
<b>Choose the measure before you start</b>: for example, share of searches with a good click. Add <b>guards</b> that must not get worse: speed, sales, empty results, reports.<br>
<b>Compute the size before you start.</b> Rule of thumb for a rate $p$ and the smallest interesting difference $d$: $\; n \approx 16 \, p (1-p) / d^2$ searches per group.<br>
<b>Run full weeks</b>, and do not stop early because it looks good.`],
 ['ex', 'How long?', R`30 percent of the searches end with a good click. We want to notice an improvement of 0.3 percentage points.`, [
   R`$n = 16 \times 0.3 \times 0.7 / 0.003^2 = 3.36 / 0.000009 = 373{,}000$ per group.`,
   R`Both groups: 747,000. With 200,000 searches a day in the test: 3.7 days. Run it for a full week.`,
   R`For half the improvement, 0.15 points: four times as many. A small site can never see it.`,
   R`One warning: searches of the same person are not independent, so the true need is somewhat larger.`]],
 ['viz', 's09_sample', 'How many days does your own site need for 0.1 points? Which slider has the strongest effect?'],
 ['p', R`There is a cleverer comparison, made only for rankings. Give <b>one</b> person a list that is mixed from both rankings, and see from which ranking she clicks more. This is <b>interleaving</b>.`],
 ['viz', 's09_interleave', 'Try several series of coin throws. Why is it important that a coin decides who begins?'],
 ['p', R`Why is this so sensitive? In an A/B test, you compare different people. One clicks always, another never, and this difference is much larger than the effect of your change. In interleaving, each person compares A and B <b>herself</b>, on the same query at the same moment. Therefore it usually needs far fewer searches than an A/B test. Its limits: it only says which ranking is preferred. It cannot measure speed, sales in the next month, or a change of the whole page.`],
 ['p', R`So many teams use a chain: test set → interleaving for the many ideas → A/B test for the few that survive.`],
 ['trap', R`Looking at the test every day and stopping when p falls below 0.05. Chance goes up and down, and with 20 looks it is very likely to cross the line once. Either decide the end in advance, or use a method made for continuous watching (sequential tests).`],
 ['ck', { k: 'num', q: R`20 percent of the searches lead to a booking. You want to notice a change of 1 percentage point. How many searches per group does the rule $16 p (1-p)/d^2$ demand?`, a: 25600, l: 'searches', hint: R`$d = 0.01$, so $d^2 = 0.0001$.`, sol: R`$16 \times 0.2 \times 0.8 / 0.0001 = 2.56 / 0.0001 = 25{,}600$.`, miss: [[51200, R`That is for both groups together.`], [256, R`Check $0.01^2 = 0.0001$.`]] }],
 ['ck', { k: 'choice', q: R`You want to know whether the new ranking makes the site slower for people with old phones. Interleaving or A/B test?`, o: [
   [R`Interleaving, since it is far more sensitive and needs fewer searches`, false, R`In a mixed list both rankings must be computed, so every page is equally slow. It cannot show the difference.`],
   [R`An A/B test, because the whole experience must differ between the groups`, true, R`Speed belongs to the page, not to a single result.`],
   [R`Neither, because the speed can be computed from the test set of judged queries`, false, R`The test set runs on your servers, not on old phones in a slow network.`]],
   hint: R`What does each person see in the two methods?`, sol: R`Interleaving compares orders. Everything else needs separate groups.` }]
]},

{ id: 'l10', lv: 3, title: 'Let a machine learn the order', goal: 'Turn ranking into a learning problem, and explain why pairs work better than single scores.', b: [
 ['p', R`You have twelve signals: BM25 of the title, BM25 of the text, freshness, stars, photo, and so on. In Unit 3 you chose the weights by hand. With twelve signals, nobody can do that any more. But now you have something new: judged lists and corrected clicks. A machine can search for the weights.`],
 ['rule', 'Learning to rank', R`One example is a <b>query with its candidate documents</b>. Each document has a list of <b>features</b> (numbers) and a label (grade or weighted click). The model gives each document a score; we sort by it.<br><br>
<b>Pointwise</b>: predict the label of each document alone.<br>
<b>Pairwise</b>: for two documents of the same query, predict which one is better.<br>
<b>Listwise</b>: improve a measure of the whole list, such as nDCG.`],
 ['viz', 's09_pairs', 'Raise the weight step by step. Which values bring the number of wrong pairs to its minimum? Is there one perfect value or a range?'],
 ['p', R`Why not simply predict the grade (pointwise)? Because the grade is not what we need. Take a query for which all documents are poor, and one for which all are good. A pointwise model spends its strength on learning “this query is easy”, which changes no order at all. Pairs compare only <b>inside one query</b>, so everything that is equal for the whole query disappears.`],
 ['ex', 'What one pair costs', R`RankNet turns a difference of scores into a chance: $P(i \text{ before } j) = 1 / (1 + e^{-(s_i - s_j)})$. The loss is $-\ln P$ for the document that should be first.`, [
   R`Good document 2 points, bad one 1 point. Difference 1: $P = 0.73$, loss 0.31. Right order, not very sure.`,
   R`The other way round: difference $-1$: $P = 0.27$, loss 1.31. Wrong order, expensive.`,
   R`Difference 5: loss 0.007. This pair needs no more attention.`,
   R`Learning means: change the model a little, so that the sum of all these losses falls.`]],
 ['p', R`Which model computes the score? For numbers like ours, a sum of many small <b>decision trees</b> (gradient boosting) has been the workhorse for years: not disturbed by features with odd scales, and quick at 1,000 documents per query. Neural networks win when they read the raw text itself; they come in Unit 7. Many systems use both, in this order.`],
 ['p', R`The hard part is not the model. It is that a feature must have <b>the same value in learning and in use</b>. If the number of clicks is computed today for a search of last month, the model sees the future. So write the features into the log at the moment of the search, together with the offer.`],
 ['trap', R`Splitting learning and test data by <i>documents</i> or by single rows. Then the same query is on both sides, and the test looks wonderful. Split by <b>query</b>, and better also by time: learn on March, test on April.`],
 ['ck', { k: 'choice', q: R`A query has 5 documents with the grades 3, 2, 2, 0, 0. How many pairs teach a pairwise model something?`, o: [
   [R`10, because five documents form ten pairs`, false, R`Pairs with equal grades have no right order.`],
   [R`8, because the two pairs with equal grades say nothing`, true, R`10 pairs minus (2,2) and (0,0).`],
   [R`4, because only neighbours in the best order are compared`, false, R`All pairs of the same query count, also distant ones.`]],
   hint: R`All pairs: $5 \times 4 / 2$. Which ones have no winner?`, sol: R`$10 - 2 = 8$.` }],
 ['ck', { k: 'num', q: R`The better document of a pair has the score 0, the worse one has the score 2. What is the RankNet loss $\ln (1 + e^{-(s_{\text{better}} - s_{\text{worse}})})$? (2 decimal places)`, a: 2.13, l: 'loss', hint: R`The difference is $-2$, so the exponent is $+2$. $e^2 = 7.389$.`, sol: R`$\ln (1 + 7.389) = \ln 8.389 = 2.127$.`, miss: [[0.13, R`That is the loss for the right order. Here the worse one is ahead.`]] }]
]},

{ id: 'l11', lv: 4, title: 'LambdaMART: push where it matters', goal: 'Compute by hand how strongly each document is pushed up or down.', b: [
 ['p', R`Pairwise learning treats all pairs alike. A wrong pair at places 1 and 2 costs as much as a wrong pair at places 91 and 92. For people, the first is a disaster and the second is invisible. We would like to improve nDCG directly. But nDCG depends only on the <b>order</b>. If you change a score a little, usually nothing happens, and suddenly two documents swap and it jumps. Such a function has no useful slope, and learning by small steps needs slopes.`],
 ['rule', 'The lambda idea', R`Do not search for a function whose slope we need. Write down the <b>slope itself</b>: how strongly should each document be pushed?<br><br>
For each pair where $i$ is better than $j$:
$$\lambda_{ij} = \underbrace{|\Delta \text{nDCG}_{ij}|}_{\text{how much a swap changes}} \times \underbrace{\frac{1}{1 + e^{\,s_i - s_j}}}_{\text{how unsure or wrong we are}}$$
$i$ is pushed up by $\lambda_{ij}$, and $j$ is pushed down by the same amount. Add up all pushes of a document.`],
 ['ex', 'Three documents', R`X has grade 0 and score 2. Y has grade 3 and score 1. Z has grade 1 and score 0. The order now is X, Y, Z. The best possible DCG is $7 + 1/1.585 = 7.63$.`, [
   R`Pair Y above X. Swapping places 1 and 2 changes $|7 - 0| \times (1 - 0.631) / 7.63 = 0.339$. Doubt: $1 / (1 + e^{1-2}) = 0.731$. Push: 0.248.`,
   R`Pair Z above X (places 3 and 1): $|1 - 0| \times (1 - 0.5) / 7.63 = 0.066$. Doubt $1 / (1 + e^{0-2}) = 0.881$. Push: 0.058.`,
   R`Pair Y above Z (places 2 and 3), already in the right order: $|7 - 1| \times (0.631 - 0.5) / 7.63 = 0.103$. Doubt $1 / (1 + e^{1-0}) = 0.269$. Push: 0.028.`,
   R`Totals: Y $+0.248 + 0.028 = +0.275$. X $-0.248 - 0.058 = -0.305$. Z $+0.058 - 0.028 = +0.030$. They add up to 0 ✓.`]],
 ['viz', 's09_lambda', 'Check the example. Then raise the score of Y above X. Which pushes become small, and which one stays the largest?'],
 ['p', R`Now the “MART” part. A small decision tree is built that predicts these pushes from the features: “stars above 4.2 and title matches: +0.21”. Its output is added to the scores. The order changes, the pushes are computed again, and the next tree is built. After some hundred trees, the sum is the ranker. It costs about 10 to 20 microseconds per document.`],
 ['p', R`Notice what the method does <i>not</i> promise. The pushes were written down because they make sense, not derived from a loss. Later work showed that a very similar form does belong to a proper bound of the measure. In practice, LambdaMART has been a strong standard for ranking with numeric features since about 2010.`],
 ['trap', R`Improving nDCG@10 while the labels come from raw clicks. Then the model learns, with great precision, to repeat the old order (Lesson 7). The weights $1/p_r$ belong into the labels or the pushes. A strong model on biased labels is a strong copy of the bias.`],
 ['ck', { k: 'num', q: R`Two documents have the scores $s_i = 3$ and $s_j = 3$, and $i$ is better. Swapping them would change nDCG by 0.2. How large is the push $\lambda_{ij}$?`, a: 0.1, l: 'push', hint: R`$e^0 = 1$.`, sol: R`$0.2 \times 1 / (1 + 1) = 0.1$.`, miss: [[0.2, R`Multiply by the doubt, which is one half when the scores are equal.`]] }],
 ['ck', { k: 'choice', q: R`Why does the pair at places 91 and 92 get almost no push, even if it is in the wrong order?`, o: [
   [R`Because the model has already learned that these two documents are bad`, false, R`The model does not know this. The size of the push comes from the formula.`],
   [R`Because swapping them changes nDCG hardly at all, as the discounts are nearly equal there`, true, R`$1/\log_2 92$ and $1/\log_2 93$ differ by about 0.0004.`],
   [R`Because the scores of both are very small numbers, as always near the end of a list of results`, false, R`Only the difference of the scores enters, not their size.`]],
   hint: R`Which factor contains the places?`, sol: R`$|\Delta \text{nDCG}|$ puts the strength where people look.` }]
]},

{ id: 'l12', lv: 3, title: 'Circles, cheaters, and tests that disagree', goal: 'Recognise a feedback loop, plan a little exploration, and protect the signal from abuse.', b: [
 ['p', R`The machine learns from clicks. Clicks happen on what the machine shows. So it feeds on its own output. Look at eight recipes. The best one had bad luck with its first 20 readers. What happens?`],
 ['viz', 's09_loop', 'Press Run and wait 20 seconds. Is F ever found? Start again with 5 percent random places. How long does it take?'],
 ['rule', 'Three rules against the circle', R`<b>1. Correct the bias</b> of the place (Lesson 7).<br>
<b>2. Explore.</b> Give a small, fixed share of places to results with uncertain values. Log that it was an experiment, and with which chance.<br>
<b>3. Doubt small numbers.</b> 2 clicks of 20 is not “10 percent”. Pull small samples towards the average: $(c + a \cdot m) / (n + a)$, where $m$ is the average rate and $a$ says how many displays the average is worth.`],
 ['ex', 'Pull towards the average', R`The average click rate is 20 percent. We trust it like $a = 50$ displays.`, [
   R`New recipe, 2 clicks in 20 displays, raw 10 percent: $(2 + 50 \times 0.2) / (20 + 50) = 12 / 70 = 17$ percent.`,
   R`Lucky recipe, 3 clicks in 4 displays, raw 75 percent: $(3 + 10) / 54 = 24$ percent.`,
   R`Old recipe, 3,000 clicks in 10,000 displays: $(3{,}000 + 10) / 10{,}050 = 30$ percent. The pull has no effect any more.`,
   R`The lucky recipe does not jump over the proven one after four displays.`]],
 ['p', R`Where clicks bring money, people will produce them. A seller pays 300 accounts to search “lamp” and click on his lamp. Signs of this: accounts created on the same day, always the same query, no reading time, no other activity. Protection: count each person at most once per day; give new accounts little weight; compare with purchases, which are expensive to fake; let a signal act only when it comes from many different, long-known people. And limit the total effect that clicks can have on one query.`],
 ['p', R`Finally, the test set and the experiment will sometimes <b>disagree</b>. This is not a disaster. It is information.`],
 ['p', R`<table class="t"><thead><tr><th>Test set says</th><th>People say</th><th>Look here first</th></tr></thead><tbody>
<tr><td>better</td><td>no change</td><td>the gain is in rare queries, or at place 8, where nobody looks; or the experiment was too small</td></tr>
<tr><td>better</td><td>worse</td><td>slower page, worse pictures and titles, too many similar results, labels that miss what people want</td></tr>
<tr><td>worse</td><td>better</td><td>unjudged new results; clickbait: more clicks, but also more quick returns?</td></tr></tbody></table>`],
 ['trap', R`Optimising the number that is easy to count. Clicks go up when titles promise too much. Time on the page goes up when recipes are confusing. After some months, the measure is excellent and people are gone. Choose a main measure close to real success (cooked, bought, came back next week), and watch it even if it is slow.`],
 ['ck', { k: 'num', q: R`The average click rate is 10 percent, with a weight of $a = 40$ displays. A new song has 6 clicks in 10 displays. What is its corrected rate, in percent?`, a: 20, l: 'percent', hint: R`$(6 + 40 \times 0.1) / (10 + 40)$`, sol: R`$(6 + 4) / 50 = 0.20$: 20 percent instead of 60.`, miss: [[60, R`That is the raw rate of ten displays. Very uncertain.`]] }],
 ['ck', { k: 'choice', q: R`A team reserves place 3 in 4 percent of the searches for a random candidate from the best 50. The boss calls this “showing bad results on purpose”. What is the best answer?`, o: [
   [R`It costs a few clicks now, and it is the only way to learn about what we do not show`, true, R`The cost can be computed and limited. Without it, the ranking can only confirm itself.`],
   [R`It costs nothing, because the results at place 3 do not get any clicks anyway`, false, R`Place 3 gets many clicks. The cost is real, and small.`],
   [R`It will improve the average quality of the page from the first day on`, false, R`On the first day it makes the page slightly worse. The gain comes later.`]],
   hint: R`Remember the condition $p > 0$ from Lesson 8.`, sol: R`Exploration is an investment. Keep it small, away from dangerous topics, and log it.` }]
]}
],
practice: [
 [1, R`A library search shows 8 books: ✓ ✗ ✓ ✗ ✗ ✓ ✗ ✗. Four right books exist. Compute P@3, P@8, recall, reciprocal rank and average precision.`, R`Average precision divides by 4.`, R`P@3 $= 2/3 = 0.67$. P@8 $= 3/8 = 0.375$. Recall $= 3/4 = 0.75$. Reciprocal rank $= 1$. Average precision: at 1: $1/1$; at 3: $2/3$; at 6: $3/6$. Sum $1 + 0.667 + 0.5 = 2.167$, divided by 4 (one book was never found): 0.54.`],
 [2, R`Results with the grades 0, 2, 3 stand at the places 1 to 3. No other good documents exist. Compute nDCG@3. ($\log_2 3 = 1.585$)`, R`Gains 0, 3, 7. Best order: 7, 3, 0.`, R`DCG: $0 + 3/1.585 + 7/2 = 1.893 + 3.5 = 5.393$. Best: $7 + 3/1.585 = 8.893$. nDCG $= 0.61$. Moving the best document from place 3 to place 1 would raise the value the most. Compare: P@3 is 0.67 for every order of these three.`],
 [2, R`Your hospital has an internal search for guidelines. 40 different queries are typed by 300 doctors per week. A/B test, interleaving, or judges? Give reasons with numbers.`, R`Use the rule $16 p(1-p)/d^2$.`, R`Say 1,500 searches a week and 60 percent success. To see a change of 3 points: $16 \times 0.24 / 0.0009 = 4{,}267$ per group, 8,533 in total, almost six weeks. For small changes an A/B test is hopeless here. Interleaving needs less, but still weeks. With only 40 frequent queries, judges are ideal: 40 queries × 20 documents = 800 judgements, a few hours for two experienced doctors. They also see what clicks never show: an <b>outdated</b> guideline at place 1 is dangerous although it is clicked. Add a simple button “this did not help”, and read each report.`],
 [2, R`For “garden chair”, chair A was shown 8,000 times at place 1 and got 1,600 clicks. Chair B was shown 8,000 times at place 3 and got 800. People look at place 3 half as often as at place 1. Which chair is more attractive, and what else would you check?`, R`Set the propensity of place 1 to 1.`, R`A: $1{,}600 / 8{,}000 = 20$ percent. B: $800 / 0.5 = 1{,}600$ weighted clicks: also 20 percent. They are equal. So the raw double lead of A was only the place. Check: quick returns, purchases, price; whether both were shown to the same kind of people; and how certain “half as often” is. If the true propensity is 0.4, B has 25 percent.`],
 [3, R`Two judges mark 200 pairs. Both “right”: 10. Both “wrong”: 170. Only the first says “right”: 12. Only the second: 8. Compute simple agreement and kappa, and explain the difference to a manager.`, R`First judge says “right” 22 times, second 18 times.`, R`Agreement: $180/200 = 0.90$. By chance: $0.11 \times 0.09 + 0.89 \times 0.91 = 0.0099 + 0.8099 = 0.8198$. Kappa: $(0.90 - 0.82)/(1 - 0.82) = 0.0802/0.1802 = 0.45$.<br>For the manager: “90 percent sounds great, but almost everything is wrong anyway, so two people who guess would agree in 82 percent. Of the cases that really need judgement, they agree in less than half.” Action: discuss the 20 differences, sharpen the guide, and judge again.`],
 [3, R`A travel site ranks hotels by last week’s click rate. Name three different effects that make a mediocre hotel stay at the top forever, and one repair for each.`, R`Place, confidence in small numbers, and who clicks.`, R`(1) Position bias: the top gets the looks. Repair: weights $1/p_r$, measured with swaps. (2) No exploration: hotels at place 60 are never seen, so they have no clicks. Repair: a few places for uncertain candidates, and models that use features (price, photos) for hotels without data. (3) Clickbait: a beautiful photo brings clicks, no bookings. Repair: count bookings or long visits, not clicks. Also possible: (4) small numbers: a new hotel with 0 of 5 clicks falls to the end: pull towards the average. (5) Season: last week was a trade fair. Use longer windows with fading weights.`],
 [3, R`You have 14 candidate rankings and test each against the old one with p &lt; 0.05. One wins with p = 0.03. What is the chance of at least one false winner if none is better, and what do you do now?`, R`$1 - 0.95^{14}$`, R`$1 - 0.95^{14} = 1 - 0.488 = 0.51$. So a coin would be about as convincing. Do: test this one alone against the old one, on new queries, with a size computed in advance. Or divide the limit by the number of tests: $0.05/14 = 0.0036$, and 0.03 does not pass. A strong answer also prevents this next time: choose two or three candidates by reasoning before the test, and use interleaving for quick elimination.`],
 [3, R`Design the event log for a music search on phones with bad networks. List the fields, and say how you handle repeated, late and missing events.`, R`Think of the search number, the offer, and event numbers made on the phone.`, R`Search event (from the server): search number, time, query typed, query understood, ranking version, features, list of offered songs with places and, for random places, the chance. Visible event (phone): search number, songs that were on the screen for at least one second. Click event: event number made on the phone, search number, song, place. Play event: seconds played, skipped or not.<br>Repeated: the phone keeps events until they are confirmed, sends again, and the reader drops equal event numbers. Late: each event has the time on the phone and the time of arrival; a day is closed after 48 hours, later events go into a correction. Missing: if a click has a search number without an offer, do not use it for learning, but count how many there are; if the share rises, a client version is broken. Privacy: a changing pseudonym instead of the user number, raw data deleted after a short time.`],
 [4, R`Prove that the swap experiment gives the propensity ratio even though the recipes at place 1 are usually better. Then explain what goes wrong if people trust the first place and click there without judging.`, R`Write the expected clicks at place 1 and place $r$ for the same set of recipes.`, R`In the experiment, for a random part of the searches the recipe of place 1 is moved to place $r$. Let $a_i$ be the attractiveness of recipe $i$. Expected clicks without the move: $\sum_i p_1 a_i$. With the move: $\sum_i p_r a_i$. Because the choice of searches is random, both sums run over the same kind of recipes, so $\sum a_i$ is equal on average. The ratio is $p_r / p_1$: the attractiveness cancels ✓. In a normal log, the sums run over <i>different</i> recipes, and nothing cancels.<br>With trust: at place 1 the chance of a click is not $p_1 a_i$ but, for example, $p_1 (a_i + t (1 - a_i))$ with a trust part $t$. Then the ratio depends on $a_i$, and a single number per place cannot describe it. Bad recipes at the top look too good even after the weighting. One needs a model with an extra term, and the experiment must be evaluated separately for good and bad recipes. A strong answer adds: test the assumption, by checking whether the ratio is the same for strong and weak recipes.`],
 [4, R`Your offline nDCG rises by 4 percent with a new model, but the A/B test shows 1 percent <i>fewer</i> good clicks and a page that is 90 ms slower. Separate the two effects with an experiment, and decide.`, R`What would you see if the old ranking were 90 ms slower?`, R`Build a third group: the <b>old</b> ranking with an artificial delay of 90 ms. (And, if possible, a fourth: the new ranking with results prepared in advance for a sample of queries, without the delay.) Compare: old against old + delay gives the cost of slowness. Old + delay against new gives the pure effect of the better order.<br>Possible result: delay costs 1.8 percent, the order brings 0.8 percent. Then the model is good and too expensive. Actions: run it only on the best 30 instead of 100 documents, distil it into a smaller model, or compute it in parallel with other parts of the page. Check again.<br>If the order itself is worse for people, look at the queries where nDCG rose and clicks fell: are the labels old, are many similar results in a row, are unjudged results counted as wrong? The decision “launch or not” must be made with the online number, but the reason decides what you do next. A weak answer says “offline metrics are useless”. They found a better order; the product around it failed.`]
] });
}
