{
COURSE.push({
  id: 'c2', num: '2', title: 'Conditional probability and Bayes’ rule', blurb: 'Fanout 10.1. Condition inside a group, combine a partition, solve for missing rates, and turn evidence into posteriors with Bayes, odds and one shared normalizer.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Conditioning shrinks the world', goal: 'Compute P(A | B) as the share of B that also lies in A.', b: [
      ['p', R`Once you learn that $B$ happened, every outcome outside $B$ is ruled out. The new chance of $A$ is the share of $B$'s probability that also lies in $A$. This is <b>conditional probability</b>, written $P(A\mid B)$ and read "the probability of $A$ given $B$".`],
      ['an', R`A spotlight on a stage. Before any news, the whole stage is lit. The news "$B$ happened" narrows the light to the region $B$. Now ask: what fraction of the lit area is also $A$?`],
      ['rule', 'Condition within the named group', R`$$P(A\mid B) = \frac{P(A\cap B)}{P(B)},\qquad P(B)>0.$$ The condition $B$ sets the denominator. When outcomes are equally likely this is the count ratio $|A\cap B|/|B|$.`],
      ['viz', 'events2', 'P(A | B) is the orange-and-blue overlap as a share of all the orange. Move P(B) and watch the denominator change.', { a: 0.5, b: 0.4, c: 0.3 }],
      ['ex', 'A die, given even', R`Roll a fair die. Find $P(\text{at least 4}\mid\text{even})$.`, [
        R`The condition is $B=\{2,4,6\}$, so the denominator is $P(B) = 3/6$.`,
        R`$A\cap B = \{4,6\}$ has probability $2/6$.`,
        R`$P(A\mid B) = \dfrac{2/6}{3/6} = \dfrac23$.`,
        R`Count check: 2 of the 3 even faces are at least 4 ✓.`]],
      ['trap', R`Swapping the condition. $P(A\mid B)$ and $P(B\mid A)$ are different numbers with different denominators. Here $P(\text{even}\mid\text{at least 4}) = 2/3$ by luck, but $P(\text{6}\mid\text{even})=1/3$ while $P(\text{even}\mid 6) = 1$.`],
      ['ck', { k: 'num', q: R`Roll two fair dice. Given that the sum is 8, what is the probability that the first die shows 3?`, a: 0.2,
        hint: R`List the pairs with sum 8: that is your new world.`,
        sol: R`Sum 8: $(2,6),(3,5),(4,4),(5,3),(6,2)$, five equally likely pairs. One has first die 3, so $1/5$.`,
        miss: [[1 / 6, R`$1/6$ ignores the condition. Only 5 outcomes remain once the sum is known.`], [1 / 36, R`$1/36$ is the unconditional chance of $(3,5)$. Divide by $P(\text{sum}=8)=5/36$.`]] }],
      ['ck', { k: 'num', q: R`$P(A\cap B) = 0.12$ and $P(B) = 0.4$. Find $P(A\mid B)$.`, a: 0.3,
        hint: R`Divide the joint probability by the probability of the condition.`,
        sol: R`$0.12/0.4 = 0.3$.`,
        miss: [[0.048, R`$0.048 = 0.12\times0.4$. Conditioning divides by $P(B)$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'The multiplication rule and trees', goal: 'Find the probability of a sequence of events by multiplying along a tree.', b: [
      ['p', R`Rearranging the definition gives the <b>multiplication rule</b>: the chance that both $B$ and $A$ happen is the chance of $B$ times the chance of $A$ once $B$ is known. A <b>probability tree</b> draws this: each branch carries a conditional probability, and a path's probability is the product along it.`],
      ['an', R`A route through a maze with forks. At each fork some share of walkers go left. The share that ends at a particular exit is the product of the shares at every fork along its path.`],
      ['rule', 'Multiplication rule', R`$$P(A\cap B) = P(B)\,P(A\mid B) = P(A)\,P(B\mid A).$$ For a chain: $P(A_1\cap A_2\cap A_3) = P(A_1)P(A_2\mid A_1)P(A_3\mid A_1\cap A_2)$.`],
      ['ex', 'Two draws without replacement', R`An urn holds 5 red and 3 blue balls. Draw two without replacement. Find $P(\text{both red})$.`, [
        R`First red: $5/8$.`,
        R`Given the first was red, 4 red remain among 7: $P(\text{second red}\mid\text{first red}) = 4/7$.`,
        R`Multiply along the path: $\frac58\cdot\frac47 = \frac{20}{56} = \frac{5}{14}\approx 0.357$.`,
        R`Check by counting: $\binom52/\binom82 = 10/28 = 5/14$ ✓.`]],
      ['trap', R`Using the unconditional chance for the second draw. Without replacement the urn changes, so $P(\text{second red})$ given the first is not $5/8$. Writing $(5/8)^2$ assumes the ball was put back.`],
      ['ck', { k: 'num', q: R`Same urn (5 red, 3 blue), two draws without replacement. Find $P(\text{first red, second blue})$.`, a: 15 / 56,
        hint: R`$P(\text{first red})\cdot P(\text{second blue}\mid\text{first red})$.`,
        sol: R`$\frac58\cdot\frac37 = \frac{15}{56}\approx 0.268$.`,
        miss: [[15 / 64, R`$\frac58\cdot\frac38$ puts the first ball back. Only 7 balls remain.`], [30 / 56, R`$30/56$ counts both orders (red-blue and blue-red). The question fixes the order.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The law of total probability', goal: 'Combine within-group rates and group weights to get an overall probability.', b: [
      ['p', R`A <b>partition</b> splits $\Omega$ into groups $H_1,\dots,H_n$ that do not overlap and together cover everything. If you know how common each group is and the rate of $A$ inside each, the overall chance of $A$ is the weighted average of the rates.`],
      ['an', R`A school's overall pass rate. Each class has its own pass rate, and classes have different sizes. The school's rate is each class's rate weighted by its share of students: big classes count more.`],
      ['rule', 'Combine a partition', R`If $\Omega = \bigsqcup_{i=1}^n H_i$ (disjoint union) with $P(H_i)>0$, then $$P(A) = \sum_{i=1}^n P(A\mid H_i)\,P(H_i).$$ Each summand is a joint probability $P(A\cap H_i)$. No independence is needed.`],
      ['ex', 'Three machines', R`Machines 1, 2, 3 make 50%, 30% and 20% of the parts. Their defect rates are 1%, 2% and 3%. Find $P(\text{defect})$.`, [
        R`Joint pieces: $0.01\times0.5 = 0.005$, $0.02\times0.3=0.006$, $0.03\times0.2=0.006$.`,
        R`Add the disjoint pieces: $P(D) = 0.005+0.006+0.006 = 0.017$.`,
        R`Check: $0.017$ lies between the smallest and largest rates (1% and 3%) as a weighted average must ✓.`]],
      ['trap', R`Averaging the rates without weights: $(1\%+2\%+3\%)/3 = 2\%$ is right only if the machines make equal shares. The weights come from how the item is sampled: picking a random <b>part</b> and picking a random <b>machine</b> give different weights.`],
      ['ck', { k: 'num', q: R`A bag is chosen: bag A with probability 0.6, bag B with probability 0.4. Bag A is 40% red, bag B is 70% red. A ball is drawn from the chosen bag. Find $P(\text{red})$.`, a: 0.52,
        hint: R`Weight each bag's red rate by the bag's probability.`,
        sol: R`$0.4\times0.6 + 0.7\times0.4 = 0.24 + 0.28 = 0.52$.`,
        miss: [[0.55, R`$0.55$ is the plain average of $0.4$ and $0.7$. The bags are not equally likely.`], [1.1, R`$0.4+0.7$ adds rates without the bag weights.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Solving a missing within-group rate', goal: 'Recover an unknown group rate from the overall rate and the other groups.', b: [
      ['p', R`The total-probability equation can run backwards. If you know the overall $P(A)$, all group weights, and every group rate but one, subtract the known joint pieces and divide by the last group's weight.`],
      ['an', R`A shared restaurant bill. You know the total and what everyone else ate. Your share is the total minus their shares; then divide by how many plates you had to get the price per plate.`],
      ['rule', 'Solve for the missing rate', R`With $q = P(A\mid H_j)$, a partition and $P(H_j)>0$: $$q = \frac{P(A) - \sum_{i\ne j}P(A\mid H_i)P(H_i)}{P(H_j)}.$$ A result outside $[0,1]$ means the given numbers cannot all be true.`],
      ['ex', 'Two groups', R`The overall pass rate is 72%. Group 1 is 60% of students and passes at 80%. Find group 2's pass rate.`, [
        R`Group 1's joint piece: $0.8\times0.6 = 0.48$.`,
        R`What is left for group 2: $0.72 - 0.48 = 0.24$.`,
        R`Divide by group 2's share $0.4$: $q = 0.24/0.4 = 0.6$.`,
        R`Check: $0.8(0.6) + 0.6(0.4) = 0.48 + 0.24 = 0.72$ ✓.`]],
      ['trap', R`Stopping after the subtraction. $0.24$ is the <b>joint</b> probability $P(A\cap H_2)$, not the rate inside group 2. Rates live inside the group, so divide by the group's share.`],
      ['ck', { k: 'num', q: R`$P(A)=0.3$. Groups: $H_1$ (weight 0.5, rate 0.2), $H_2$ (weight 0.3, rate 0.4), $H_3$ (weight 0.2, unknown rate). Find $P(A\mid H_3)$.`, a: 0.4,
        hint: R`Subtract $0.2(0.5)$ and $0.4(0.3)$ from $0.3$, then divide by $0.2$.`,
        sol: R`$0.3 - 0.1 - 0.12 = 0.08$; $0.08/0.2 = 0.4$.`,
        miss: [[0.08, R`$0.08$ is the joint piece $P(A\cap H_3)$. Divide by $P(H_3)=0.2$.`]] }],
      ['ck', { k: 'choice', q: R`A report says overall 50% of users clicked, group 1 (80% of users) clicked at 30%. What can you conclude about group 2?`, o: [
        [R`The numbers are inconsistent`, true, R`Right: $q = (0.5 - 0.24)/0.2 = 1.3$, which is not a probability.`],
        [R`Group 2 clicked at 130%`, false, R`Probabilities cannot exceed 1. The figures cannot all be right.`],
        [R`Group 2 clicked at 26%`, false, R`$0.26$ is the leftover joint piece. Dividing by $0.2$ gives $1.3$.`]],
        hint: R`Compute $q$ and look at its size.`,
        sol: R`$q = (0.5 - 0.3\cdot0.8)/0.2 = 1.3 > 1$. At most $0.24+0.2 = 0.44$ of users could have clicked, so the 50% figure conflicts with the rest.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Bayes’ rule from the overlap', goal: 'Turn P(evidence | hypothesis) into P(hypothesis | evidence).', b: [
      ['p', R`Often you know how likely the evidence is under each explanation, but you want the reverse: how likely each explanation is, given the evidence. Both directions share the same overlap $P(H\cap E)$. <b>Bayes' rule</b> just divides that overlap by a different denominator.`],
      ['an', R`A detective knows how often each suspect would leave muddy boots (the likelihood). After seeing muddy boots, the question flips: who is now most likely to have done it? The detective weighs each suspect's prior suspicion by how well they explain the mud.`],
      ['rule', 'Bayes from the overlap', R`For a hypothesis $H$ and evidence $E$ with $P(E)>0$: $$P(H\mid E) = \frac{P(H\cap E)}{P(E)} = \frac{P(E\mid H)\,P(H)}{P(E)}.$$ $P(H)$ is the <b>prior</b> (before the evidence), $P(E\mid H)$ the <b>likelihood</b>, $P(H\mid E)$ the <b>posterior</b>. The likelihood form also needs $P(H)>0$.`],
      ['ex', 'Which machine made the defect?', R`Use the three machines (shares 50/30/20%, defect rates 1/2/3%). A random part is defective. Find $P(\text{machine 3}\mid\text{defect})$.`, [
        R`Overlap: $P(M_3\cap D) = 0.03\times0.2 = 0.006$.`,
        R`Evidence probability (previous lesson): $P(D) = 0.017$.`,
        R`$P(M_3\mid D) = 0.006/0.017 \approx 0.353$.`,
        R`Interpretation: machine 3 makes only 20% of parts but 35% of defects, because its rate is highest ✓.`]],
      ['trap', R`Reporting the likelihood as the answer. $P(D\mid M_3) = 0.03$ answers "how often does machine 3 fail?". The question "who made this failure?" is $P(M_3\mid D)=0.353$. Confusing these two is called the <b>prosecutor's fallacy</b>.`],
      ['ck', { k: 'num', q: R`Same machines. Find $P(\text{machine 1}\mid\text{defect})$.`, a: 0.005 / 0.017,
        hint: R`Overlap for machine 1 over $P(D)$.`,
        sol: R`$0.01\times0.5/0.017 = 0.005/0.017\approx 0.294$.`,
        miss: [[0.5, R`$0.5$ is the prior share. The evidence shifts weight toward the worse machines.`], [0.01, R`$0.01$ is $P(D\mid M_1)$, the reverse conditional.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Diagnostic tests and the base rate', goal: 'Compute the chance of a condition after a positive or negative test, counting both evidence routes.', b: [
      ['p', R`A positive test can come from two routes: a true positive (has the condition) or a false positive (does not). When the condition is rare, the false-positive route can be the bigger one, even for a good test. Ignoring this is the <b>base-rate fallacy</b>.`],
      ['an', R`A smoke alarm that rarely misses a fire but sometimes beeps at toast. In a house where fires are very rare, most beeps are toast. The alarm's quality and the rarity of fires both matter.`],
      ['rule', 'Count both evidence routes', R`$$P(E) = P(E\mid H)P(H) + P(E\mid H^c)P(H^c).$$ $P(E\mid H)$ is the <b>sensitivity</b>, $P(E\mid H^c)$ the <b>false-positive rate</b>. For a negative result replace each likelihood by its complement: $P(E^c\mid H) = 1-P(E\mid H)$, and so on.`],
      ['viz', 'bayesbox', 'Column widths are the prior; coloured heights are the chance of a positive. The posterior is blue area over all coloured area. Drag the prior up and down, and tick "negative".', { pr: 0.01, se: 0.95, fp: 0.05 }],
      ['ex', 'A 1% condition, a 95% test', R`Prevalence 1%, sensitivity 95%, false-positive rate 5%. A person tests positive. Find $P(H\mid E)$.`, [
        R`True-positive route: $0.95\times0.01 = 0.0095$.`,
        R`False-positive route: $0.05\times0.99 = 0.0495$.`,
        R`$P(E) = 0.0095 + 0.0495 = 0.059$.`,
        R`$P(H\mid E) = 0.0095/0.059 \approx 0.161$. Only about 1 positive in 6 has the condition. In 10,000 people: 95 true positives against 495 false ones ✓.`]],
      ['trap', R`Thinking "95% accurate test, so a positive means 95% likely". That number is $P(E\mid H)$. The posterior also depends on the prior, and a low prior drags it down.`],
      ['ck', { k: 'num', q: R`Prevalence 2%, sensitivity 90%, false-positive rate 10%. Find $P(\text{condition}\mid\text{positive})$.`, a: 0.018 / 0.116,
        hint: R`True positives $0.9\times0.02$; false positives $0.1\times0.98$.`,
        sol: R`$0.018/(0.018+0.098) = 0.018/0.116\approx 0.155$.`,
        miss: [[0.9, R`$0.9$ is the sensitivity $P(E\mid H)$, not $P(H\mid E)$.`], [0.18, R`You divided $0.018$ by $0.1$. The denominator is the total positive rate $0.116$.`]] }],
      ['ck', { k: 'num', q: R`Same test. A person tests <b>negative</b>. Give $P(\text{condition}\mid\text{negative})$ as a percentage to 2 decimal places.`, a: 100 * 0.002 / 0.884,
        hint: R`Negative routes: $0.1\times0.02$ (missed case) and $0.9\times0.98$ (true negative).`,
        sol: R`$\frac{0.002}{0.002 + 0.882} = 0.002262$, about $0.23\%$. A negative result is very reassuring here.`,
        miss: [[2, R`2% is the prior. The negative result lowers it.`], [10, R`10% is $P(E^c\mid H)$, the miss rate, not the posterior.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'The odds form of Bayes', goal: 'Update odds by multiplying by the likelihood ratio.', b: [
      ['p', R`<b>Odds</b> compare a hypothesis with its complement: $o = P(H)/P(H^c)$. In odds form, Bayes' rule is a single multiplication. The denominator $P(E)$ cancels because it is shared.`],
      ['an', R`A tug of war between $H$ and $H^c$. The prior odds say who starts ahead. Each piece of evidence is a team member who pulls with strength equal to the likelihood ratio. You multiply strengths, you do not add them.`],
      ['rule', 'Odds update', R`$$\frac{P(H\mid E)}{P(H^c\mid E)} = \frac{P(E\mid H)}{P(E\mid H^c)}\cdot\frac{P(H)}{P(H^c)}.$$ Posterior odds = likelihood ratio $\times$ prior odds. Needs $P(H), P(H^c)>0$ and $P(E\mid H^c)>0$. Odds $o$ correspond to probability $o/(1+o)$.`],
      ['ex', 'The 1% condition again', R`Prior 1%, sensitivity 95%, false-positive rate 5%.`, [
        R`Prior odds: $0.01/0.99 = 1/99$.`,
        R`Likelihood ratio: $0.95/0.05 = 19$.`,
        R`Posterior odds: $19/99$.`,
        R`Probability: $\frac{19/99}{1+19/99} = \frac{19}{118}\approx 0.161$, matching the previous lesson ✓.`]],
      ['p', R`Taking logarithms turns the product into a sum: $\log(\text{posterior odds}) = \log(\text{prior odds}) + \log(\text{LR})$. Independent pieces of evidence simply add their log-likelihood ratios. Logistic regression models exactly this quantity, the <b>log-odds</b>, as a sum of feature contributions.`],
      ['trap', R`Mixing odds and probabilities. Odds of 1.5 mean probability $1.5/2.5 = 0.6$, not 1.5 (impossible) and not $1/1.5$.`],
      ['ck', { k: 'num', q: R`Prior probability $0.2$. The evidence has likelihood ratio 6. Find the posterior probability.`, a: 0.6,
        hint: R`Prior odds $0.2/0.8 = 0.25$. Multiply, then convert back.`,
        sol: R`Posterior odds $= 6\times 0.25 = 1.5$; probability $= 1.5/2.5 = 0.6$.`,
        miss: [[1.5, R`1.5 is the posterior <b>odds</b>. Convert with $o/(1+o)$.`], [1.2, R`$6\times0.2$ multiplies the probability, not the odds.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'When evidence changes nothing', goal: 'Recognise evidence that cannot distinguish the hypotheses.', b: [
      ['p', R`Evidence moves belief only if it is more likely under one hypothesis than the other. If the likelihoods are equal, the likelihood ratio is 1 and the posterior equals the prior. In that case $E$ and $H$ are independent.`],
      ['an', R`A witness who would say "the suspect was tall" whether or not the suspect is guilty. The statement may be true, but it tells the jury nothing about guilt.`],
      ['rule', 'Uninformative evidence', R`$$P(E\mid H) = P(E\mid H^c) = c > 0 \ \Longrightarrow\ P(H\mid E) = P(H).$$ Assume $0\lt P(H)\lt 1$. If $P(E)=0$, elementary conditioning on $E$ is undefined.`],
      ['ex', 'Proof in one line', R`Show the posterior equals the prior when both likelihoods equal $c$.`, [
        R`$P(E) = cP(H) + cP(H^c) = c$.`,
        R`$P(H\mid E) = \dfrac{c\,P(H)}{c} = P(H)$ ✓.`]],
      ['trap', R`Believing any true observation must shift belief. Evidence is informative only through the <b>ratio</b> of likelihoods. A very probable observation ($c=0.99$) can still be useless, and an improbable one can be decisive.`],
      ['ck', { k: 'choice', q: R`A spam filter sees the word "the". It appears in 90% of spam and 90% of normal mail. The prior spam rate is 30%. What is $P(\text{spam}\mid\text{"the"})$?`, o: [
        [R`$0.3$`, true, R`Right: the likelihood ratio is 1, so the posterior equals the prior.`],
        [R`$0.9$`, false, R`$0.9$ is the likelihood, the same under both hypotheses.`],
        [R`$0.27$`, false, R`$0.27 = 0.9\times0.3$ is the joint probability. Divide by $P(E) = 0.9$.`]],
        hint: R`Compute the likelihood ratio.`,
        sol: R`$0.9/0.9 = 1$: the posterior is the prior, $0.3$. This is why filters ignore "stop words".` }]
    ]},
    { id: 'l9', lv: 3, title: 'Many hypotheses, one shared normalizer', goal: 'Compute posteriors over several hypotheses with weights divided by their total.', b: [
      ['p', R`With several competing hypotheses, give each a <b>weight</b>: prior times likelihood. Every posterior divides its weight by the same total $Z$, which is exactly $P(E)$. So you can compute unnormalized weights first and normalize at the end.`],
      ['an', R`Splitting a prize pot by points. Each team earns points (prior × likelihood). The pot is divided in proportion to points: everybody's share uses the same total.`],
      ['rule', 'One shared normalizer', R`For a disjoint exhaustive partition $H_1,\dots,H_n$: $$w_i = P(E\mid H_i)P(H_i),\qquad Z = \sum_i w_i = P(E) > 0,\qquad P(H_j\mid E) = \frac{w_j}{Z}.$$ The posteriors sum to 1. A zero-prior hypothesis has weight 0 whatever its likelihood.`],
      ['ex', 'Three coins in a bag', R`A bag holds a fair coin, a coin with $P(H)=0.8$, and a two-headed coin. Pick one at random and toss it: heads. Find the posteriors.`, [
        R`Priors $1/3$ each. Weights: $w_1 = \frac13(0.5)$, $w_2 = \frac13(0.8)$, $w_3 = \frac13(1)$.`,
        R`$Z = \frac13(0.5+0.8+1) = \frac{2.3}{3}$. The $\frac13$ cancels everywhere.`,
        R`Posteriors: $0.5/2.3 = 0.217$, $0.8/2.3 = 0.348$, $1/2.3 = 0.435$.`,
        R`Check: $0.217+0.348+0.435 = 1$ ✓.`]],
      ['trap', R`Normalizing each hypothesis by its own number. Every posterior must use the <b>same</b> $Z$; otherwise they will not add to 1.`],
      ['ck', { k: 'num', q: R`Priors $0.5, 0.3, 0.2$ and likelihoods $0.1, 0.4, 0.5$ for $H_1, H_2, H_3$. Find $P(H_2\mid E)$.`, a: 0.12 / 0.27,
        hint: R`Weights $0.05, 0.12, 0.10$.`,
        sol: R`$Z = 0.05+0.12+0.10 = 0.27$; $P(H_2\mid E) = 0.12/0.27\approx 0.444$.`,
        miss: [[0.12, R`$0.12$ is the unnormalized weight. Divide by $Z=0.27$.`], [0.4, R`$0.4$ is the likelihood $P(E\mid H_2)$.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Recovering P(E) and comparing weights', goal: 'Back out the evidence probability from one Bayes calculation, and read posterior ratios from weights.', b: [
      ['p', R`Bayes' rule links four numbers: $P(E\mid A)$, $P(A)$, $P(A\mid E)$ and $P(E)$. Any three give the fourth. And because every posterior shares $Z$, the <b>ratio</b> of two posteriors needs only their weights.`],
      ['an', R`If you know how big your slice of pizza is and what fraction of the whole pizza it was, you know the size of the whole pizza.`],
      ['rule', 'Recover the evidence probability; compare weights', R`$$P(E) = \frac{P(E\mid A)P(A)}{P(A\mid E)}\quad (P(A), P(E), P(A\mid E) > 0),$$ $$\frac{P(H_j\mid E)}{P(H_k\mid E)} = \frac{w_j}{w_k},\qquad w_k>0.$$ $A$ need not be one of the partition cases. Normalizing over only some hypotheses gives $P(H_j\mid E,\ H_j \text{ is in the listed subset})$, not the full posterior.`],
      ['ex', 'Back out a likelihood', R`$P(A)=0.3$, $P(E\mid A)=0.6$, $P(A\mid E)=0.45$. A partition $H_1, H_2$ has $P(H_1)=P(H_2)=0.5$ and $P(E\mid H_1)=0.2$. Find $P(E\mid H_2)$.`, [
        R`$P(E) = 0.6\times0.3/0.45 = 0.18/0.45 = 0.4$.`,
        R`Total probability over $H_1, H_2$: $0.4 = 0.2(0.5) + q(0.5)$.`,
        R`$q = (0.4 - 0.1)/0.5 = 0.6$.`,
        R`Check: $0.2(0.5)+0.6(0.5) = 0.4$ ✓.`]],
      ['trap', R`Dropping a hypothesis and renormalizing as if nothing happened. If weights are $w_1=0.02$, $w_2=0.05$, $w_3=0.03$, then $P(H_2\mid E) = 0.05/0.10 = 0.5$. Renormalizing over $\{H_1,H_2\}$ gives $0.05/0.07=0.714$: that silently assumes $H_3$ was ruled out.`],
      ['ck', { k: 'num', q: R`Weights $w_1=0.02$, $w_2=0.05$, $w_3=0.03$. Find the ratio $P(H_2\mid E)/P(H_1\mid E)$.`, a: 2.5,
        hint: R`The shared normalizer cancels in a ratio.`,
        sol: R`$0.05/0.02 = 2.5$. No need to find $Z$.`,
        miss: [[0.4, R`That is $w_1/w_2$, the ratio upside down.`]] }],
      ['ck', { k: 'num', q: R`$P(A)=0.25$, $P(E\mid A)=0.8$, $P(A\mid E)=0.5$. Find $P(E)$.`, a: 0.4,
        hint: R`$P(E) = P(E\mid A)P(A)/P(A\mid E)$.`,
        sol: R`$0.8\times0.25/0.5 = 0.2/0.5 = 0.4$.`,
        miss: [[0.1, R`$0.1 = 0.2\times0.5$. Divide by $P(A\mid E)$, do not multiply.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Sequential updating and prediction', goal: 'Update a posterior with new evidence, and predict the next observation.', b: [
      ['p', R`Today's posterior is tomorrow's prior. If two pieces of evidence are <b>conditionally independent given each hypothesis</b>, you can update one at a time, and the order does not matter. Averaging a prediction over the posterior gives the <b>predictive probability</b> of the next observation.`],
      ['an', R`A jury hearing witnesses one by one. After each testimony their belief shifts, and that belief is where the next testimony starts. If the witnesses did not compare notes, each one's evidence counts in full.`],
      ['rule', 'Sequential update and predictive probability', R`If $E_1, E_2$ are conditionally independent given each $H_i$: $$P(H_i\mid E_1, E_2)\ \propto\ P(E_2\mid H_i)\,P(H_i\mid E_1).$$ Predictive: $P(E_2\mid E_1) = \sum_i P(E_2\mid H_i)\,P(H_i\mid E_1)$.`],
      ['ex', 'Two positive tests', R`Prior 1%, each test has sensitivity 95% and false-positive rate 5%, tests conditionally independent given status. Two positives. Find the posterior.`, [
        R`Prior odds $1/99$. Each positive multiplies by LR $=19$.`,
        R`After two: odds $= 361/99\approx 3.646$.`,
        R`Probability $= 3.646/4.646\approx 0.785$.`,
        R`One positive gave 16%, two give 78.5%: a confirmatory test is powerful ✓.`]],
      ['trap', R`Repeating the <b>same</b> test on the same sample. Its errors are not conditionally independent (a lab error repeats), so multiplying the likelihood ratios overstates the evidence.`],
      ['ck', { k: 'num', q: R`Prior 2%, sensitivity 90%, false-positive rate 10%, two conditionally independent positives. Find the posterior probability.`, a: (0.02 / 0.98 * 81) / (1 + 0.02 / 0.98 * 81),
        hint: R`LR $=9$ per test, so multiply the prior odds by 81.`,
        sol: R`Odds $= \frac{0.02}{0.98}\times 81 = 1.653$, probability $1.653/2.653\approx 0.623$.`,
        miss: [[0.155, R`That is after one positive. Update again.`], [0.81, R`$0.81 = 0.9^2$ is the chance of two positives given the condition, a likelihood.`]] }],
      ['ck', { k: 'num', q: R`Three-coin bag (fair, 0.8, two-headed). The first toss was heads. Find $P(\text{second toss is heads}\mid\text{first heads})$, same coin.`, a: 1.89 / 2.3,
        hint: R`Average each coin's heads rate over the posteriors $0.5/2.3$, $0.8/2.3$, $1/2.3$.`,
        sol: R`$\frac{0.5\cdot0.5 + 0.8\cdot0.8 + 1\cdot1}{2.3} = \frac{1.89}{2.3}\approx 0.822$. Before any toss it was $2.3/3 = 0.767$: the first head made heads-heavy coins more likely.`,
        miss: [[2.3 / 3, R`$0.767$ is the chance of heads before seeing anything. Use the posterior weights.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Monty Hall and how the evidence was produced', goal: 'Get likelihoods from the process that generated the evidence, not just from what was seen.', b: [
      ['p', R`Paradoxes in probability almost always come from the same slip: forgetting <b>how</b> the evidence arose. The likelihood $P(E\mid H)$ must describe the actual process, including the choices of whoever showed you $E$.`],
      ['an', R`A friend says "one of my two children is a boy". Whether that tells you much depends on how the sentence came about: did they pick a random child to mention, or would they say "boy" whenever possible? Same words, different likelihoods.`],
      ['rule', 'Likelihood of a reported event', R`Model the reporting process. For Monty Hall: you pick door 1, the host, who knows where the car is, always opens a different door with a goat, choosing at random when he has a choice. Then $P(\text{opens 3}\mid\text{car }1) = \frac12$, $P(\text{opens 3}\mid\text{car }2) = 1$, $P(\text{opens 3}\mid\text{car }3) = 0$.`],
      ['ex', 'Switch or stay?', R`You pick door 1; the host opens door 3, showing a goat. Find $P(\text{car behind 2}\mid\text{opens 3})$.`, [
        R`Weights: car 1: $\frac13\cdot\frac12 = \frac16$; car 2: $\frac13\cdot1 = \frac13$; car 3: $\frac13\cdot0 = 0$.`,
        R`$Z = \frac16+\frac13 = \frac12$.`,
        R`$P(\text{car }2\mid\cdot) = \frac{1/3}{1/2} = \frac23$; $P(\text{car }1\mid\cdot) = \frac13$.`,
        R`Switching wins $2/3$ of the time. Check with 300 games: you start on the car in about 100, and switching loses only those ✓.`]],
      ['trap', R`"Two doors are left, so it is 50–50." That is true only if the host opened a door at random and it merely happened to show a goat. Then the likelihoods are $\frac12$ for both car 1 and car 2, and the posterior is $\frac12$ each.`],
      ['ck', { k: 'num', q: R`Same game, but when the car is behind your door 1 the host opens door 3 with probability $q=0.25$ (and door 2 otherwise). He opens door 3. Find $P(\text{car behind 2}\mid\text{opens 3})$.`, a: 0.8,
        hint: R`Weights $\frac13 q$ for car 1 and $\frac13$ for car 2.`,
        sol: R`$\frac{1/3}{(1/3)q + 1/3} = \frac{1}{1+q} = \frac1{1.25} = 0.8$.`,
        miss: [[2 / 3, R`$2/3$ is the standard answer with $q = 1/2$.`], [0.5, R`$0.5$ ignores how the host chose the door.`]] }],
      ['ck', { k: 'choice', q: R`A family has two children, each independently a boy or girl with chance $\frac12$. You learn "at least one is a boy" (a census answer to that yes/no question). Find $P(\text{two boys})$.`, o: [
        [R`$1/3$`, true, R`Right: BB, BG, GB remain equally likely, and one of the three is BB.`],
        [R`$1/2$`, false, R`$1/2$ is the answer to a different question: "the older child is a boy".`],
        [R`$1/4$`, false, R`$1/4$ is the prior chance of two boys, before the information.`]],
        hint: R`List the four equally likely families and remove GG.`,
        sol: R`$\{BB, BG, GB\}$ remain; $P = 1/3$. If instead you met one child at random and it was a boy, the likelihoods are $1, \frac12, \frac12$ and the answer becomes $1/2$. The process matters.` }]
    ]},
    { id: 'l13', lv: 4, title: 'Conditional independence and naive Bayes', goal: 'Classify with several features by multiplying their likelihoods within each class.', b: [
      ['p', R`A <b>naive Bayes</b> classifier assumes features are conditionally independent given the class. Then the likelihood of a whole feature list is a product, and the posterior over classes uses one shared normalizer. It is crude, fast and surprisingly effective for text.`],
      ['an', R`A doctor who treats each symptom as a separate clue, given the disease: fever, cough and rash each add their own push toward each diagnosis, as if they did not interact.`],
      ['rule', 'Naive Bayes posterior', R`$$P(C=c\mid x_1,\dots,x_m)\ \propto\ P(C=c)\prod_{j=1}^m P(x_j\mid C=c).$$ Compute in logs: $\log P(c) + \sum_j \log P(x_j\mid c)$, then normalize with the log-sum-exp trick. A single zero likelihood vetoes a class, so counts are smoothed (add one to every count).`],
      ['ex', 'Spam with two words', R`Prior spam $0.4$. $P(\text{"free"}\mid\text{spam}) = 0.3$, $P(\text{"free"}\mid\text{ham}) = 0.02$, $P(\text{"meeting"}\mid\text{spam}) = 0.05$, $P(\text{"meeting"}\mid\text{ham}) = 0.2$. An email contains both words.`, [
        R`Spam weight: $0.4\times0.3\times0.05 = 0.006$.`,
        R`Ham weight: $0.6\times0.02\times0.2 = 0.0024$.`,
        R`$P(\text{spam}\mid\cdot) = 0.006/0.0084\approx 0.714$.`,
        R`Odds check: prior odds $2/3$, LRs $15$ and $0.25$: $\frac23\cdot15\cdot0.25 = 2.5$, and $2.5/3.5 = 0.714$ ✓.`]],
      ['trap', R`Assuming conditional independence implies plain independence (or the reverse). Two tests may be independent given disease status yet strongly correlated in the population, because both track the disease.`],
      ['ck', { k: 'num', q: R`Same model. An email contains "free" but not "meeting". Find $P(\text{spam}\mid\cdot)$.`, a: (0.4 * 0.3 * 0.95) / (0.4 * 0.3 * 0.95 + 0.6 * 0.02 * 0.8),
        hint: R`Use $P(\text{no "meeting"}\mid\text{spam}) = 0.95$ and $P(\text{no "meeting"}\mid\text{ham}) = 0.8$.`,
        sol: R`Spam $0.4\cdot0.3\cdot0.95 = 0.114$; ham $0.6\cdot0.02\cdot0.8 = 0.0096$. $0.114/0.1236\approx 0.922$.`,
        miss: [[0.4 * 0.3 / (0.4 * 0.3 + 0.6 * 0.02), R`$0.909$ ignores the absent word. Absence is evidence too: use $1 - P(\text{"meeting"}\mid c)$.`]] }]
    ]},
    { id: 'l14', lv: 4, title: 'Bayes over unknown parameters', goal: 'Put a prior on a model parameter and update it with data.', b: [
      ['p', R`The hypotheses can be values of an unknown <b>parameter</b>, such as a coin's heads probability $\theta$. The likelihood is the probability of the observed data under each $\theta$. This is Bayesian inference, the engine behind Bayesian machine learning, A/B testing and uncertainty estimates.`],
      ['an', R`Tuning a radio with three possible stations. Each burst of sound is more consistent with some stations than others. After enough bursts, almost all your belief sits on one station.`],
      ['rule', 'Posterior over a parameter grid', R`$$P(\theta_i\mid \text{data}) = \frac{P(\text{data}\mid\theta_i)P(\theta_i)}{\sum_k P(\text{data}\mid\theta_k)P(\theta_k)}.$$ Factors that do not depend on $\theta$ (such as $\binom{n}{k}$) cancel in the normalizer. The most probable value is the <b>MAP</b> estimate; with a flat prior it equals the maximum-likelihood estimate.`],
      ['ex', 'Seven heads in ten tosses', R`Prior: $\theta\in\{0.2, 0.5, 0.8\}$, equally likely. Data: 7 heads, 3 tails.`, [
        R`Likelihood up to $\binom{10}{7}$: $\theta^7(1-\theta)^3$.`,
        R`$0.2^7\cdot0.8^3 = 6.55\times10^{-6}$; $0.5^{10} = 9.77\times10^{-4}$; $0.8^7\cdot0.2^3 = 1.678\times10^{-3}$.`,
        R`$Z = 2.661\times10^{-3}$ (equal priors cancel).`,
        R`Posteriors: $0.0025$, $0.367$, $0.631$. MAP: $\theta=0.8$, though $0.5$ is far from ruled out after only ten tosses ✓.`]],
      ['trap', R`Treating the MAP value as certain. With little data the posterior is spread out; reporting only its peak throws away exactly the uncertainty Bayes was meant to measure.`],
      ['ck', { k: 'num', q: R`Same prior grid. Data: 2 heads in 2 tosses. Find $P(\theta=0.8\mid\text{data})$.`, a: 0.64 / (0.04 + 0.25 + 0.64),
        hint: R`Weights $\theta^2$: $0.04, 0.25, 0.64$.`,
        sol: R`$0.64/(0.04+0.25+0.64) = 0.64/0.93\approx 0.688$.`,
        miss: [[0.64, R`$0.64$ is the unnormalized weight $0.8^2$.`], [1 / 3, R`$1/3$ is the prior.`]] }]
    ]}
  ],
  practice: [
    [1, R`$P(A\cap B)=0.1$ and $P(B) = 0.25$. Find $P(A\mid B)$.`, R`Divide by the conditioning event.`, R`$0.1/0.25 = 0.4$.`],
    [1, R`An urn has 4 red and 6 blue balls. Two are drawn without replacement. Find $P(\text{both blue})$.`, R`Multiply along the tree.`, R`$\frac{6}{10}\cdot\frac59 = \frac{30}{90} = \frac13$.`],
    [2, R`Suppliers X, Y, Z provide 20%, 30%, 50% of chips with fault rates 4%, 2%, 1%. Find the overall fault rate and $P(\text{X}\mid\text{fault})$.`, R`Weighted sum, then overlap over total.`, R`$P(F) = 0.008 + 0.006 + 0.005 = 0.019$. $P(X\mid F) = 0.008/0.019\approx 0.421$.`],
    [2, R`Prevalence 0.5%, sensitivity 99%, false-positive rate 2%. Find $P(H\mid +)$.`, R`Compare the two routes to a positive.`, R`$0.00495/(0.00495 + 0.0199) = 0.00495/0.02485\approx 0.199$.`],
    [3, R`A rare condition has prior 0.1%. Test A has LR 50 for a positive; test B (conditionally independent) has LR 20. Both are positive. Find the posterior.`, R`Multiply prior odds by both LRs.`, R`Prior odds $1/999$. Posterior odds $1000/999\approx 1.001$, so probability $\approx 0.5003$. Even two strong tests only reach a coin flip from a 1-in-1000 prior.`],
    [3, R`Prosecutor's fallacy: a DNA profile matches 1 in a million people. A suspect from a city of 2 million matches, with no other evidence. Assuming each resident is a priori equally likely to be the source, find $P(\text{source}\mid\text{match})$.`, R`Count expected matches among the other residents.`, R`About $2$ innocent residents also match (2,000,000 × $10^{-6}$). Weights: source $\frac{1}{N}\cdot1$, each innocent $\frac1N\cdot10^{-6}$. Posterior $= \frac{1}{1 + (N-1)10^{-6}}\approx \frac{1}{3}$. "1 in a million" is $P(\text{match}\mid\text{innocent})$, not $P(\text{innocent}\mid\text{match})$.`],
    [3, R`Simpson's paradox. Treatment A cured 81/87 small and 192/263 large kidney stones; B cured 234/270 small and 55/80 large. Which is better overall, and which within each size? Explain.`, R`Compute each rate and the overall rates; look at the group weights.`, R`Small: A 93.1%, B 86.7%. Large: A 73.0%, B 68.8%. A wins both. Overall: A $273/350 = 78.0\%$, B $289/350 = 82.6\%$, B wins. By total probability, overall rate = weighted rates, and A was given mostly hard (large) cases. The weights differ, so the aggregated comparison is confounded by stone size.`],
    [3, R`Show that $\sum_j P(H_j\mid E) = 1$ for a partition, and that $\frac{w_j}{w_1+w_2} = P(H_j\mid E\cap(H_1\cup H_2))$ for $j\in\{1,2\}$.`, R`Use $Z = P(E)$ for the first; condition on $E\cap(H_1\cup H_2)$ for the second.`, R`$\sum_j w_j/Z = Z/Z = 1$. For the second: $P(H_1\mid E\cap(H_1\cup H_2)) = \frac{P(H_1\cap E)}{P(E\cap(H_1\cup H_2))} = \frac{w_1}{w_1+w_2}$. Partial normalization is legitimate only as conditioning on the extra event "the truth is in the list".`],
    [4, R`Label shift. A classifier was trained on data with 50% positives and outputs $P(+\mid x) = 0.8$. In deployment only 10% are positive, and $P(x\mid\text{class})$ is unchanged. Find the corrected posterior.`, R`Bayes: posterior odds = likelihood ratio × prior odds. The likelihood ratio is unchanged.`, R`Training: odds $4 = \text{LR}\times 1$, so LR $=4$. Deployment odds $= 4\times\frac{0.1}{0.9} = \frac49$, probability $4/13\approx0.308$. Reweighting by new/old priors is the standard label-shift correction.`],
    [4, R`Three prisoners A, B, C; one (uniformly at random) will be pardoned. A asks the guard to name one of B, C who will be executed; if both will be, the guard picks at random. The guard says "B". Find $P(\text{A pardoned}\mid\text{"B"})$ and $P(\text{C pardoned}\mid\text{"B"})$.`, R`Likelihoods of the guard saying "B" under each pardon.`, R`Pardon A: guard says B with prob $\frac12$; pardon B: 0; pardon C: 1. Weights $\frac16, 0, \frac13$; $Z=\frac12$. $P(A) = \frac13$, $P(C) = \frac23$. Same structure as Monty Hall: A learned nothing about himself.`],
    [4, R`A test's sensitivity and specificity are known exactly, but the prevalence $\pi$ is unknown. Show that $P(H\mid +)$ is increasing in $\pi$ and find its limits as $\pi\to0$ and $\pi\to1$.`, R`Write the posterior as $1/(1 + \frac{(1-\pi)\,\text{fpr}}{\pi\,\text{sens}})$.`, R`$P(H\mid+) = \big[1 + \frac{\text{fpr}}{\text{sens}}\cdot\frac{1-\pi}{\pi}\big]^{-1}$. As $\pi$ grows, $\frac{1-\pi}{\pi}$ falls, so the posterior rises. Limits: $0$ as $\pi\to0$, $1$ as $\pi\to1$ (with fpr, sens $>0$). The same test can be nearly worthless or nearly conclusive depending on the population screened.`]
  ]
});
}
