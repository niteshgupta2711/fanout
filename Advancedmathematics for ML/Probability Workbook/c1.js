{
COURSE.push({
  id: 'c1', num: '1', title: 'Probability from scratch', blurb: 'Outcomes, events, the three axioms, counting, independence and countable additivity: the ground every later chapter stands on.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Outcomes and the sample space', goal: 'List the sample space of a simple experiment and count its outcomes.', b: [
      ['p', R`Probability starts with an <b>experiment</b>: anything whose result is uncertain, such as tossing a coin, rolling a die or measuring a waiting time. One complete result is an <b>outcome</b>. The set of all possible outcomes is the <b>sample space</b>, written $\Omega$ (capital omega).`],
      ['an', R`The sample space is the full menu of a restaurant. Before you order, every dish on the menu is possible. An outcome is the one plate that actually arrives. Nothing off the menu can arrive.`],
      ['rule', 'Sample space', R`$\Omega$ = the set of all outcomes of the experiment. Outcomes must be <b>mutually exclusive</b> (two cannot happen at once) and <b>exhaustive</b> (one of them must happen).`],
      ['ex', 'Two coin tosses', R`Toss a coin twice and record the faces in order.`, [
        R`Each toss gives H or T. Write the first toss, then the second.`,
        R`$\Omega = \{HH,\ HT,\ TH,\ TT\}$.`,
        R`$HT$ and $TH$ are different outcomes: the order was recorded.`,
        R`Check by multiplying: $2$ choices $\times$ $2$ choices $= 4$ outcomes ✓.`]],
      ['p', R`A sample space can be infinite. Toss a coin until the first head: $\Omega = \{H,\ TH,\ TTH,\ TTTH,\ \dots\}$ has one outcome for every count of tails. Measure a waiting time in minutes: $\Omega = [0, \infty)$, a whole interval.`],
      ['trap', R`Recording less than the experiment shows. If you roll a red die and a blue die, "a 6 and a 1" is <b>two</b> outcomes: (red 6, blue 1) and (red 1, blue 6). Collapsing them makes the outcomes unequally likely, which breaks counting later.`],
      ['ck', { k: 'num', q: R`Roll two distinguishable dice (red and blue). How many outcomes are in $\Omega$?`, a: 36,
        hint: R`Count choices for the red die, then for the blue die, and multiply.`,
        sol: R`Red has 6 faces, blue has 6 faces: $6\times 6 = 36$ ordered pairs.`,
        miss: [[21, R`21 counts unordered pairs like {1,6}. The dice are distinguishable, so (1,6) and (6,1) are different outcomes.`], [12, R`12 is $6+6$. Choices multiply, they do not add.`]] }],
      ['ck', { k: 'choice', q: R`You toss a coin until the first head appears and record the number of tosses. Which sample space is right?`, o: [
        [R`$\{1, 2, 3, \dots\}$`, true, R`Right: the first head can come on toss 1, 2, 3 and so on, with no upper limit.`],
        [R`$\{1, 2\}$`, false, R`The head need not come within two tosses. TTH is possible.`],
        [R`$\{0, 1, 2, \dots\}$`, false, R`At least one toss is always made, so 0 tosses is impossible.`]],
        hint: R`Could the first head take 7 tosses? Could it take 0?`,
        sol: R`Any positive whole number of tosses is possible and nothing else: $\Omega = \{1, 2, 3, \dots\}$, an infinite but countable set.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Events are sets of outcomes', goal: 'Build unions, intersections and complements of events and count their outcomes.', b: [
      ['p', R`An <b>event</b> is a set of outcomes: a yes-or-no question about the result. "The die shows an even number" is the event $A = \{2, 4, 6\}$. The event <b>happens</b> when the actual outcome is inside the set.`],
      ['an', R`Think of the outcomes as people in a room. An event is a group you could call out: "everyone wearing glasses". Two events can share members, and together they form a bigger group.`],
      ['rule', 'Set operations on events', R`• Union $A\cup B$: $A$ <b>or</b> $B$ (or both) happens.<br>• Intersection $A\cap B$: $A$ <b>and</b> $B$ both happen.<br>• Complement $A^c = \Omega\setminus A$: $A$ does <b>not</b> happen.<br>• Disjoint: $A\cap B=\varnothing$, they cannot both happen.<br>• De Morgan: $(A\cup B)^c = A^c\cap B^c$ and $(A\cap B)^c = A^c\cup B^c$.`],
      ['ex', 'One die, two events', R`Roll a die. Let $A$ = even $=\{2,4,6\}$ and $B$ = at least 4 $=\{4,5,6\}$.`, [
        R`$A\cup B$: everything in either list: $\{2,4,5,6\}$.`,
        R`$A\cap B$: only what is in both: $\{4,6\}$.`,
        R`$A^c = \{1,3,5\}$, the odd numbers.`,
        R`De Morgan check: $(A\cup B)^c = \{1,3\}$ and $A^c\cap B^c = \{1,3,5\}\cap\{1,2,3\} = \{1,3\}$ ✓.`]],
      ['trap', R`Reading "or" as "exactly one". In probability, $A\cup B$ includes outcomes in both events. "Exactly one of them" is a different event: $(A\cap B^c)\cup(A^c\cap B)$.`],
      ['ck', { k: 'num', q: R`With the die events above, how many outcomes are in $(A\cup B)^c$?`, a: 2,
        hint: R`First list $A\cup B$, then take what is left of $\{1,\dots,6\}$.`,
        sol: R`$A\cup B=\{2,4,5,6\}$, so its complement is $\{1,3\}$: 2 outcomes.`,
        miss: [[4, R`4 is the size of $A\cup B$ itself. The complement is what is left over.`], [3, R`3 is the size of $A^c$ alone. You need outcomes outside both $A$ and $B$.`]] }],
      ['ck', { k: 'choice', q: R`Which event means "neither $A$ nor $B$ happens"?`, o: [
        [R`$A^c\cap B^c$`, true, R`Right: not $A$ and not $B$. By De Morgan this equals $(A\cup B)^c$.`],
        [R`$A^c\cup B^c$`, false, R`That is "not both", which still allows one of them to happen.`],
        [R`$(A\cap B)^c$`, false, R`Also "not both". It equals $A^c\cup B^c$ by De Morgan.`]],
        hint: R`"Neither" means both "not" statements are true at once.`,
        sol: R`Neither $A$ nor $B$ means not-$A$ <b>and</b> not-$B$: $A^c\cap B^c = (A\cup B)^c$.` }]
    ]},
    { id: 'l3', lv: 1, title: 'The three axioms of probability', goal: 'Use the axioms and the complement rule to find unknown probabilities.', b: [
      ['p', R`A <b>probability</b> $P$ gives every event a number. All of probability theory follows from three rules, called the <b>axioms</b> (Kolmogorov, 1933).`],
      ['an', R`Picture one kilogram of sand spread over the sample space. $P(A)$ is how much sand sits on the region $A$. Sand is never negative, the total is one kilogram, and the sand on two separate regions adds up.`],
      ['rule', 'Axioms', R`1. $P(A)\ge 0$ for every event $A$.<br>2. $P(\Omega) = 1$.<br>3. If $A_1, A_2, \dots$ are pairwise disjoint, then $P\big(\bigcup_i A_i\big) = \sum_i P(A_i)$.`],
      ['rule', 'Consequences you will use daily', R`• Complement: $P(A^c) = 1 - P(A)$.<br>• $P(\varnothing) = 0$.<br>• If $A\subseteq B$ then $P(A)\le P(B)$, so always $0\le P(A)\le 1$.`],
      ['ex', 'Proving the complement rule', R`Show $P(A^c) = 1 - P(A)$ from the axioms.`, [
        R`$A$ and $A^c$ are disjoint, and $A\cup A^c = \Omega$.`,
        R`Axiom 3: $P(A) + P(A^c) = P(\Omega)$.`,
        R`Axiom 2: $P(\Omega) = 1$, so $P(A^c) = 1 - P(A)$ ✓.`]],
      ['trap', R`Adding probabilities of events that overlap. Axiom 3 needs <b>disjoint</b> events. For a die, $P(\text{even}) + P(\ge 4) = 1/2 + 1/2 = 1$, yet the union $\{2,4,5,6\}$ has probability $4/6$: the outcomes 4 and 6 were counted twice.`],
      ['ck', { k: 'num', q: R`The chance of rain tomorrow is $0.35$. What is the chance of no rain?`, a: 0.65,
        hint: R`"No rain" is the complement of "rain".`,
        sol: R`$P(\text{no rain}) = 1 - 0.35 = 0.65$.`,
        miss: [[0.35, R`That is $P(\text{rain})$ itself. Use $1 - P(A)$.`]] }],
      ['ck', { k: 'choice', q: R`A die is claimed to have $P(1)=0.1$, $P(2)=0.1$, $P(3)=0.2$, $P(4)=0.2$, $P(5)=0.2$, $P(6)=0.3$. Is this a valid probability assignment?`, o: [
        [R`No, the total is $1.1$`, true, R`Right: $0.1+0.1+0.2+0.2+0.2+0.3 = 1.1$, which breaks axiom 2.`],
        [R`Yes, every value is between 0 and 1`, false, R`Each value being in $[0,1]$ is necessary but not enough. The total must also be exactly 1.`],
        [R`No, the die must be fair`, false, R`Loaded dice are fine. Nothing requires equal probabilities.`]],
        hint: R`Add the six numbers.`,
        sol: R`The probabilities of the disjoint outcomes must add to $P(\Omega)=1$. They add to $1.1$, so the assignment is invalid.` }]
    ]},
    { id: 'l4', lv: 1, title: 'Equally likely outcomes: count and divide', goal: 'Compute a probability as favourable outcomes over total outcomes, when the outcomes are equally likely.', b: [
      ['p', R`When every outcome in a finite $\Omega$ has the same chance, each one gets $1/|\Omega|$, where $|\Omega|$ is the number of outcomes. Then a probability is just a count ratio.`],
      ['an', R`A raffle drum holding numbered tickets. If you hold 5 of the 200 tickets and the drum is well mixed, your chance is $5/200$. Probability is your share of the tickets.`],
      ['rule', 'Classical probability', R`If all outcomes are equally likely, $$P(A) = \frac{|A|}{|\Omega|} = \frac{\text{number of outcomes in } A}{\text{number of outcomes in } \Omega}.$$`],
      ['ex', 'Sum of two dice equals 7', R`Roll two fair, distinguishable dice. Find $P(\text{sum}=7)$.`, [
        R`$|\Omega| = 36$ ordered pairs, all equally likely.`,
        R`Pairs with sum 7: $(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)$, six of them.`,
        R`$P = 6/36 = 1/6 \approx 0.1667$.`,
        R`Check: 7 is the most likely sum, and $1/6$ is the largest of the sum probabilities ✓.`]],
      ['trap', R`Counting outcomes that are not equally likely. The sums $2,3,\dots,12$ are 11 values, but $P(\text{sum}=7)\ne 1/11$: a sum of 2 needs $(1,1)$ only, while 7 has six routes. Count and divide only over equally likely outcomes.`],
      ['ck', { k: 'num', q: R`Roll two fair dice. Find $P(\text{sum}=8)$. Give a fraction or decimal.`, a: 5 / 36,
        hint: R`List ordered pairs adding to 8.`,
        sol: R`$(2,6),(3,5),(4,4),(5,3),(6,2)$: 5 pairs. $P = 5/36\approx 0.1389$.`,
        miss: [[1 / 11, R`$1/11$ treats the 11 possible sums as equally likely. They are not.`], [6 / 36, R`Only five pairs work: $(4,4)$ appears once, not twice.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Counting tools: arrangements and choices', goal: 'Use the multiplication rule, permutations and combinations to count outcomes.', b: [
      ['p', R`Counting by listing stops working quickly. Three tools do almost all the work. A <b>permutation</b> is an ordered arrangement. A <b>combination</b> is an unordered selection.`],
      ['an', R`Choosing a president, then a treasurer from a club is a permutation: order (the job) matters. Choosing a 3-person committee is a combination: the same three people form the same committee whichever order you name them.`],
      ['rule', 'Counting rules', R`• Multiplication rule: $k$ stages with $n_1, n_2, \dots, n_k$ options give $n_1 n_2\cdots n_k$ results.<br>• Ordered selections of $k$ from $n$ (no repeats): $\dfrac{n!}{(n-k)!}$.<br>• Unordered selections: $\dbinom{n}{k} = \dfrac{n!}{k!\,(n-k)!}$, read "$n$ choose $k$". Here $n! = n(n-1)\cdots 1$ and $0! = 1$.`],
      ['ex', 'Exactly two aces in a poker hand', R`Deal 5 cards from a shuffled 52-card deck. Find $P(\text{exactly 2 aces})$.`, [
        R`All $\binom{52}{5} = 2{,}598{,}960$ hands are equally likely.`,
        R`Choose which 2 of the 4 aces: $\binom42 = 6$ ways.`,
        R`Choose the other 3 cards from the 48 non-aces: $\binom{48}{3} = 17{,}296$.`,
        R`$P = \dfrac{6\times 17{,}296}{2{,}598{,}960} = \dfrac{103{,}776}{2{,}598{,}960}\approx 0.0399$.`]],
      ['trap', R`Mixing ordered and unordered counts. If the favourable count is unordered, the total must be unordered too (or both ordered). Counting the top as $\binom{4}{2}$ but the bottom as $52\cdot51\cdot50\cdot49\cdot48$ gives a number 120 times too small.`],
      ['ck', { k: 'num', q: R`How many different 2-person teams can be formed from 6 people?`, a: 15,
        hint: R`Order does not matter in a team.`,
        sol: R`$\binom62 = \dfrac{6\cdot 5}{2} = 15$.`,
        miss: [[30, R`30 counts ordered pairs. Each team was counted twice (Ann–Bo and Bo–Ann).`], [36, R`36 is $6^2$, which allows a person to be paired with themself and counts order.`]] }],
      ['ck', { k: 'num', q: R`A committee of 3 is chosen at random from 5 women and 5 men. What is the probability that all 3 are women?`, a: 1 / 12,
        hint: R`Count committees of women only, then all committees.`,
        sol: R`$\binom53 / \binom{10}{3} = 10/120 = 1/12\approx 0.0833$.`,
        miss: [[0.125, R`$0.125 = (1/2)^3$ treats each pick as an independent coin flip. Picks without replacement change the odds: $\frac{5}{10}\cdot\frac49\cdot\frac38 = \frac1{12}$.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Inclusion–exclusion', goal: 'Find the probability of a union by correcting for double counting.', b: [
      ['p', R`To find $P(A\cup B)$, adding $P(A)+P(B)$ counts the overlap twice, so subtract it once. With three events the pairwise overlaps are over-subtracted, so the triple overlap is added back.`],
      ['an', R`Two overlapping rugs on a floor. Add the area of each rug and you have counted the doubled-up patch twice. Subtract that patch once and you have the floor area covered.`],
      ['rule', 'Inclusion–exclusion', R`$$P(A\cup B) = P(A)+P(B)-P(A\cap B)$$ $$P(A\cup B\cup C) = \textstyle\sum P(A) - \sum P(A\cap B) + P(A\cap B\cap C)$$ (the sums run over the single events, then over the three pairs).`],
      ['viz', 'events2', 'The square is Ω with area 1. A is the blue strip, B is orange. Drag the sliders and watch P(A∪B) = P(A) + P(B) − P(A∩B) update.', { a: 0.6, b: 0.5, c: 0.3 }],
      ['ex', 'Tea or coffee', R`60% of people like tea, 50% like coffee and 30% like both. What share likes neither?`, [
        R`$P(T\cup C) = 0.6 + 0.5 - 0.3 = 0.8$.`,
        R`Neither is the complement: $1 - 0.8 = 0.2$.`,
        R`Check by regions: tea only $0.3$, coffee only $0.2$, both $0.3$, neither $0.2$; total $1$ ✓.`]],
      ['trap', R`Forgetting to subtract the overlap. $0.6 + 0.5 = 1.1$ is impossible as a probability; that alone shows something was double-counted.`],
      ['ck', { k: 'num', q: R`$P(A)=0.5$, $P(B)=0.4$ and $P(A\cup B)=0.7$. Find $P(A\cap B)$.`, a: 0.2,
        hint: R`Rearrange inclusion–exclusion.`,
        sol: R`$P(A\cap B) = P(A)+P(B)-P(A\cup B) = 0.5+0.4-0.7 = 0.2$.`,
        miss: [[0.9, R`$0.9$ is $P(A)+P(B)$. You still need to subtract $P(A\cup B)$.`]] }],
      ['ck', { k: 'num', q: R`A number is picked uniformly from $1,\dots,100$. What is the probability it is divisible by 2, 3 or 5?`, a: 0.74,
        hint: R`Count multiples of 2, 3, 5, then of 6, 10, 15, then of 30.`,
        sol: R`$50+33+20 - (16+10+6) + 3 = 74$, so $P = 0.74$.`,
        miss: [[1.03, R`$1.03$ is $0.50+0.33+0.20$ with no corrections. A probability above 1 signals double counting.`], [0.71, R`You subtracted the pairs but did not add back the 3 multiples of 30.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'Independent events', goal: 'Test two events for independence and use the product rule.', b: [
      ['p', R`Two events are <b>independent</b> when knowing one happened does not change the chance of the other. In symbols this is the product rule below. Do not confuse it with <b>disjoint</b>, which means the events cannot both happen.`],
      ['an', R`Two light switches in different houses: flipping one tells you nothing about the other. Disjoint events are the opposite: one switch with "on" and "off". Learning it is on tells you for certain that it is not off.`],
      ['rule', 'Independence', R`$A$ and $B$ are independent when $$P(A\cap B) = P(A)\,P(B).$$ If $P(A)>0$ and $P(B)>0$ and the events are disjoint, then $P(A\cap B)=0\ne P(A)P(B)$: disjoint events are <b>dependent</b>.`],
      ['viz', 'events2', 'Independence has a picture: the orange band (B) has the same height inside A and outside A. Try the Disjoint preset to see strong dependence.', { a: 0.5, b: 0.4, c: 0.2 }],
      ['ex', 'One die, two questions', R`Roll a fair die. $A$ = even, $B=\{1,2\}$, $C=\{4,5,6\}$.`, [
        R`$P(A)=1/2$, $P(B)=1/3$, $A\cap B=\{2\}$ so $P(A\cap B)=1/6 = \frac12\cdot\frac13$ ✓ independent.`,
        R`$P(C)=1/2$ and $A\cap C=\{4,6\}$, so $P(A\cap C) = 1/3$.`,
        R`$P(A)P(C) = 1/4 \ne 1/3$: $A$ and $C$ are dependent. Large numbers are more often even on this die.`]],
      ['trap', R`Thinking "independent" means "has nothing in common". Independent events with positive probabilities <b>must</b> overlap: their intersection has probability $P(A)P(B)>0$.`],
      ['ck', { k: 'num', q: R`$A$ and $B$ are independent with $P(A)=0.3$ and $P(B)=0.5$. Find $P(A\cup B)$.`, a: 0.65,
        hint: R`Get $P(A\cap B)$ from the product rule, then use inclusion–exclusion.`,
        sol: R`$P(A\cap B) = 0.15$, so $P(A\cup B) = 0.3+0.5-0.15 = 0.65$.`,
        miss: [[0.8, R`$0.8$ ignores the overlap. Independent events overlap with probability $0.15$.`], [0.15, R`$0.15$ is the intersection. The question asks for the union.`]] }],
      ['ck', { k: 'choice', q: R`$P(A)=0.4$, $P(B)=0.3$ and $A$, $B$ are disjoint. Which is true?`, o: [
        [R`$A$ and $B$ are dependent`, true, R`Right: $P(A\cap B)=0$ but $P(A)P(B)=0.12$.`],
        [R`$A$ and $B$ are independent`, false, R`Disjoint is not independent: learning $A$ happened makes $B$ impossible.`],
        [R`There is not enough information`, false, R`Disjointness fixes $P(A\cap B)=0$, which is enough to compare with $0.12$.`]],
        hint: R`Compare $P(A\cap B)$ with $P(A)P(B)$.`,
        sol: R`$0 \ne 0.4\times 0.3$, so they are dependent.` }]
    ]},
    { id: 'l8', lv: 2, title: 'At least one: use the complement', goal: 'Compute the chance of at least one success in independent trials.', b: [
      ['p', R`"At least one" questions have many cases (exactly 1, exactly 2, …). Their complement has one case: "none at all". With independent trials, "none" is a simple product.`],
      ['an', R`To check whether any of ten light bulbs works, you could test every combination of working bulbs. Or you could ask one question: are they all dead? Everything else is "at least one works".`],
      ['rule', 'At least one success', R`For $n$ independent trials, each succeeding with probability $p$: $$P(\text{at least one success}) = 1 - (1-p)^n.$$`],
      ['ex', 'A six in four rolls', R`Roll a fair die 4 times. Find $P(\text{at least one 6})$.`, [
        R`No 6 on one roll: $5/6$.`,
        R`No 6 on all four independent rolls: $(5/6)^4 = 625/1296\approx 0.4823$.`,
        R`At least one 6: $1 - 0.4823 = 0.5177$.`,
        R`Check: slightly above one half, which is why this was a famous gamblers' bet ✓.`]],
      ['trap', R`Adding the chances: $4\times\frac16 = \frac23$ is wrong because the events "6 on roll $i$" overlap. With 7 rolls this method would give $7/6 > 1$.`],
      ['ck', { k: 'num', q: R`Toss a fair coin 5 times. Find $P(\text{at least one head})$.`, a: 31 / 32,
        hint: R`Find P(no heads) first.`,
        sol: R`$P(\text{no heads}) = (1/2)^5 = 1/32$, so the answer is $31/32 = 0.96875$.`,
        miss: [[2.5, R`Adding $5\times\frac12$ gives a number above 1. Use the complement.`], [1 / 32, R`$1/32$ is the chance of no heads. Subtract it from 1.`]] }],
      ['ck', { k: 'num', q: R`What is the smallest number of die rolls $n$ for which $P(\text{at least one 6}) \ge 0.9$?`, a: 13,
        hint: R`Solve $(5/6)^n \le 0.1$ with logarithms, then round up.`,
        sol: R`$n \ge \ln 0.1 / \ln(5/6) = 12.63$, so $n = 13$. Check: $(5/6)^{12}=0.112$, $(5/6)^{13} = 0.093$ ✓.`,
        miss: [[12, R`At $n=12$, $(5/6)^{12}\approx0.112 > 0.1$, so the chance is only $0.888$. Round up.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'The birthday problem and collisions', goal: 'Compute the probability that some pair among n items coincides.', b: [
      ['p', R`In a room of $n$ people, what is the chance two share a birthday? The complement, "all different", is a product of shrinking fractions. The answer passes one half at only $n=23$, because the number of <b>pairs</b> grows like $n^2/2$.`],
      ['an', R`Each newcomer must dodge every birthday already in the room. The first person dodges nothing, the 23rd must dodge 22. The room fills with "taken" days faster than intuition expects.`],
      ['rule', 'No coincidence among n items in N equally likely slots', R`$$P(\text{all different}) = \prod_{i=0}^{n-1}\frac{N-i}{N} \approx \exp\!\Big(-\frac{n(n-1)}{2N}\Big).$$ The approximation uses $1-x\approx e^{-x}$ for small $x$. It gives a 50% collision chance near $n\approx 1.18\sqrt N$.`],
      ['ex', 'Twenty-three people', R`Assume 365 equally likely birthdays and independence. Find $P(\text{shared birthday})$ for $n=23$.`, [
        R`$P(\text{all different}) = \frac{365}{365}\cdot\frac{364}{365}\cdots\frac{343}{365}\approx 0.4927$.`,
        R`Shared: $1 - 0.4927 = 0.5073$.`,
        R`Approximation: $n(n-1)/2 = 253$ pairs, $e^{-253/365}\approx 0.500$, so about $0.50$ ✓.`]],
      ['trap', R`Asking the wrong question. "Someone shares <b>my</b> birthday" is much rarer: $1-(364/365)^{22}\approx 0.059$ for 22 others. The birthday problem counts every pair, not just pairs that include you.`],
      ['ck', { k: 'num', q: R`Ten people, 365 equally likely birthdays. Find $P(\text{at least two share a birthday})$ to 3 decimal places.`, a: 0.1169,
        hint: R`Compute $\prod_{i=0}^{9}(365-i)/365$ and subtract from 1.`,
        sol: R`$\frac{365\cdot364\cdots356}{365^{10}} \approx 0.8831$, so the answer is $\approx 0.117$.`,
        miss: [[10 / 365, R`$10/365$ treats it as one person dodging ten days. There are $\binom{10}{2}=45$ pairs that could match.`]] }],
      ['ck', { k: 'choice', q: R`A system assigns random 32-bit IDs ($N = 2^{32}\approx 4.3$ billion). Roughly when does a duplicate ID become likely (50%)?`, o: [
        [R`After about 77,000 IDs`, true, R`Right: $1.18\sqrt{2^{32}} = 1.18\times 65{,}536\approx 77{,}000$.`],
        [R`After about 2 billion IDs`, false, R`That is $N/2$, the answer to "someone collides with one fixed ID". Pairs make collisions arrive near $\sqrt N$.`],
        [R`Never, $2^{32}$ is too large`, false, R`The square root of a huge number is still modest. This is why hash collisions bite in practice.`]],
        hint: R`Use $n\approx 1.18\sqrt N$.`,
        sol: R`$\sqrt{2^{32}} = 2^{16} = 65{,}536$, times $1.18$ is about $77{,}000$. This "birthday bound" is why cryptographic hashes use at least 256 bits.` }]
    ]},
    { id: 'l10', lv: 3, title: 'Pairwise is not mutual independence', goal: 'Tell pairwise independence of several events from mutual independence.', b: [
      ['p', R`For three or more events, checking every pair is not enough. <b>Mutual independence</b> requires the product rule for <b>every</b> sub-collection, including all three together.`],
      ['an', R`Three friends where any two of them chat freely, yet the moment all three meet, one is always silent. Every pair looks unconstrained; the triple is not.`],
      ['rule', 'Mutual independence', R`$A_1,\dots,A_n$ are mutually independent when for every subset $S$ of indices with at least two members, $$P\Big(\bigcap_{i\in S}A_i\Big) = \prod_{i\in S}P(A_i).$$ For three events: the three pair conditions <b>and</b> $P(A\cap B\cap C) = P(A)P(B)P(C)$.`],
      ['ex', 'Two coins, three events', R`Toss two fair coins. $A$ = first is H, $B$ = second is H, $C$ = both coins match.`, [
        R`Each event has probability $1/2$. $C = \{HH, TT\}$.`,
        R`$A\cap B = \{HH\}$, $A\cap C = \{HH\}$, $B\cap C=\{HH\}$: each $1/4 = \frac12\cdot\frac12$ ✓ pairwise independent.`,
        R`$A\cap B\cap C = \{HH\}$ has probability $1/4$, but $P(A)P(B)P(C) = 1/8$.`,
        R`Not mutually independent: knowing $A$ and $B$ determines $C$ completely.`]],
      ['trap', R`Multiplying many probabilities because "each pair looked independent". Errors in hardware, finance and medicine are often pairwise unrelated yet share a common trigger. Products then badly underestimate joint failure.`],
      ['ck', { k: 'choice', q: R`In the two-coin example, which statement is correct?`, o: [
        [R`Any two of $A, B, C$ are independent, but the three are not mutually independent`, true, R`Right: every pair passes the product test, the triple fails it.`],
        [R`$A$ and $C$ are dependent`, false, R`$P(A\cap C)=1/4 = P(A)P(C)$, so this pair is independent.`],
        [R`They are mutually independent`, false, R`$P(A\cap B\cap C) = 1/4 \ne 1/8$.`]],
        hint: R`Check the pairs, then the triple.`,
        sol: R`Pairs all give $1/4$; the triple gives $1/4$ instead of $1/8$.` }]
    ]},
    { id: 'l11', lv: 4, title: 'Countably many cases', goal: 'Use countable additivity and limits of partial sums to find probabilities over infinitely many cases.', b: [
      ['p', R`Axiom 3 allows <b>countably many</b> disjoint pieces: a list $A_1, A_2, A_3, \dots$. Then $P\big(\bigcup A_i\big)$ is the limit of the partial sums. These partial sums only increase and never pass 1, so the limit always exists.`],
      ['an', R`Pouring a litre of water into an endless row of cups: a half-litre, then a quarter, then an eighth. No single cup is full, but the cups together hold the whole litre.`],
      ['rule', 'Countable additivity and continuity', R`For disjoint $A_1, A_2, \dots$: $$P\Big(\bigcup_{i=1}^\infty A_i\Big) = \lim_{n\to\infty}\sum_{i=1}^n P(A_i).$$ For any countable partition $\{H_i\}$ of $\Omega$: $P(A) = \lim_{n\to\infty}\sum_{i=1}^n P(A\cap H_i)$. Consequence (continuity): if $B_1\subseteq B_2\subseteq\cdots$ then $P(\bigcup B_n) = \lim P(B_n)$.`],
      ['ex', 'First head on an even toss', R`Toss a fair coin until the first head. How likely is it that the first head comes on an even-numbered toss?`, [
        R`$P(\text{first head on toss } k) = (1/2)^{k-1}\cdot\frac12 = (1/2)^k$. These events are disjoint.`,
        R`Even tosses: $k = 2, 4, 6, \dots$, so the sum is $\frac14 + \frac1{16} + \frac1{64} + \cdots$.`,
        R`Geometric series with first term $1/4$ and ratio $1/4$: $\dfrac{1/4}{1-1/4} = \dfrac13$.`,
        R`Check: odd tosses give $\frac12+\frac18+\cdots = \frac{1/2}{3/4} = \frac23$, and $\frac13+\frac23 = 1$ ✓.`]],
      ['trap', R`Extending additivity to uncountable unions. For a uniform point on $[0,1]$ every single point has probability 0, yet the union of all points is $[0,1]$ with probability 1. Additivity holds only for countable lists.`],
      ['ck', { k: 'num', q: R`A coin shows heads with probability $1/3$. Toss until the first head. Find $P(\text{first head on an even toss})$.`, a: 0.4,
        hint: R`$P(\text{first head on toss } k) = (2/3)^{k-1}(1/3)$. Sum over $k=2,4,\dots$.`,
        sol: R`$\sum_{j\ge1}(2/3)^{2j-1}\frac13 = \frac13\cdot\frac23\sum_{j\ge0}(4/9)^j = \frac29\cdot\frac{9}{5} = \frac25$.`,
        miss: [[1 / 3, R`$1/3$ is the fair-coin answer. Redo the series with ratio $(2/3)^2 = 4/9$.`], [0.6, R`$0.6$ is the chance of an <b>odd</b> toss.`]] }],
      ['ck', { k: 'choice', q: R`Is there a probability that makes every positive integer equally likely?`, o: [
        [R`No: countable additivity forces the total to be 0 or infinite`, true, R`Right: equal mass $c$ on each integer gives total $\sum c$, which is $0$ if $c=0$ and $\infty$ if $c>0$, never 1.`],
        [R`Yes: give each integer probability 0`, false, R`Then countable additivity says the total is $\sum 0 = 0$, not 1.`],
        [R`Yes: give each integer probability $1/\infty$`, false, R`$1/\infty$ is not a real number. Any fixed positive value sums to infinity.`]],
        hint: R`Write the total as a countable sum of the equal masses.`,
        sol: R`$P(\mathbb{N}) = \sum_{n\ge1} c$ is $0$ or $\infty$. So "pick a uniformly random positive integer" has no meaning in standard probability.` }]
    ]},
    { id: 'l12', lv: 4, title: 'The matching problem', goal: 'Apply inclusion–exclusion over n events to find the chance that no item lands in its own place.', b: [
      ['p', R`$n$ people drop their hats in a box and each takes one at random. What is the chance <b>nobody</b> gets their own hat? Inclusion–exclusion over the $n$ events "person $i$ gets their own hat" gives an alternating sum that tends to $1/e$.`],
      ['an', R`Shuffle a deck and deal it face up next to a second, ordered deck. A "match" is when both piles show the same card at the same position. Surprisingly, the chance of no match barely depends on the size of the deck.`],
      ['rule', 'General inclusion–exclusion and derangements', R`$$P\Big(\bigcup_{i=1}^n A_i\Big) = \sum_{k=1}^n (-1)^{k+1}\!\!\sum_{i_1\lt\cdots\lt i_k}\!\! P(A_{i_1}\cap\cdots\cap A_{i_k}).$$ For random hats, $P(\text{no match}) = \sum_{k=0}^n \dfrac{(-1)^k}{k!} \to e^{-1}\approx 0.3679$. A permutation with no fixed point is a <b>derangement</b>; there are $D_n = n!\sum_{k=0}^n (-1)^k/k!$ of them.`],
      ['ex', 'Four hats', R`Find $P(\text{no one gets their own hat})$ for $n=4$.`, [
        R`A fixed set of $k$ people all get their own hats with probability $(n-k)!/n!$. There are $\binom nk$ such sets, so the $k$-th inclusion–exclusion term is $\binom nk\frac{(n-k)!}{n!} = \frac1{k!}$.`,
        R`$P(\text{at least one match}) = 1 - \frac12 + \frac16 - \frac1{24} = \frac{15}{24}$.`,
        R`$P(\text{no match}) = 1 - \frac{15}{24} = \frac{9}{24} = 0.375$.`,
        R`Check: $D_4 = 24\cdot\frac{9}{24} = 9$ derangements, and $1/e\approx0.368$ is already close ✓.`]],
      ['trap', R`Expecting the no-match chance to go to 0 or 1 as $n$ grows. More people means more chances to match, but each person is less likely to match. The two effects balance at $1/e$.`],
      ['ck', { k: 'num', q: R`Three hats are returned at random. Find $P(\text{nobody gets their own hat})$.`, a: 1 / 3,
        hint: R`$1 - 1 + \frac12 - \frac16$.`,
        sol: R`$\sum_{k=0}^3 (-1)^k/k! = 1 - 1 + \frac12 - \frac16 = \frac13$. The two derangements are $BCA$ and $CAB$, out of 6 orders ✓.`,
        miss: [[2 / 3, R`$2/3$ is $P(\text{at least one match})$.`], [0.3679, R`$1/e$ is the large-$n$ limit, not the exact value for $n=3$.`]] }],
      ['ck', { k: 'num', q: R`How many derangements of 5 items are there?`, a: 44,
        hint: R`$D_5 = 5!\,(1 - 1 + \frac12 - \frac16 + \frac1{24} - \frac1{120})$.`,
        sol: R`$120\cdot(\frac12 - \frac16 + \frac1{24} - \frac1{120}) = 60 - 20 + 5 - 1 = 44$.`,
        miss: [[45, R`Close: you dropped the last term $-120/120 = -1$.`]] }]
    ]}
  ],
  practice: [
    [1, R`A fair die is rolled. Find the probability the result is a prime number.`, R`Which of 1–6 are prime?`, R`Primes: 2, 3, 5. $P = 3/6 = 1/2$. (1 is not prime.)`],
    [1, R`$P(A) = 0.42$. Find $P(A^c)$.`, R`Complement rule.`, R`$1 - 0.42 = 0.58$.`],
    [2, R`Two cards are drawn without replacement from a standard deck. Find $P(\text{both hearts})$.`, R`Multiply the chance for the first card by the chance for the second given the first.`, R`$\frac{13}{52}\cdot\frac{12}{51} = \frac{156}{2652} = \frac{1}{17}\approx 0.0588$. Or $\binom{13}{2}/\binom{52}{2} = 78/1326 = 1/17$.`],
    [2, R`70% of students pass maths, 60% pass physics and 45% pass both. Find the share passing neither.`, R`Union first, then complement.`, R`$P(M\cup P) = 0.7+0.6-0.45 = 0.85$, so neither $= 0.15$.`],
    [2, R`$A$, $B$ independent with $P(A)=0.2$, $P(B)=0.5$. Find $P(\text{exactly one of } A, B)$.`, R`Exactly one $= (A\cap B^c)\cup(A^c\cap B)$, two disjoint pieces.`, R`$0.2\cdot0.5 + 0.8\cdot0.5 = 0.1 + 0.4 = 0.5$.`],
    [3, R`A 4-person committee is chosen at random from 6 women and 5 men. Find $P(\text{at least one man})$.`, R`Complement: no men at all.`, R`$P(\text{no men}) = \binom64/\binom{11}{4} = 15/330$. Answer $1 - 15/330 = 315/330\approx 0.9545$.`],
    [3, R`Prove Boole's inequality $P(A_1\cup\cdots\cup A_n)\le \sum_i P(A_i)$.`, R`Start with two events, then use induction.`, R`For two events, $P(A\cup B) = P(A)+P(B)-P(A\cap B)\le P(A)+P(B)$ since $P(A\cap B)\ge0$. Induction: $P(\bigcup_{i\le n}A_i)\le P(\bigcup_{i\lt n}A_i) + P(A_n)\le\sum_{i\le n}P(A_i)$. This "union bound" is the workhorse of learning theory: if each of $n$ bad events has chance at most $\delta/n$, all are avoided with chance at least $1-\delta$.`],
    [3, R`Two diagnostic checks each pass a good part with probability 0.95. Without assuming independence, what is the least possible probability both pass?`, R`Apply the union bound to the two failure events.`, R`$P(\text{a check fails}) \le 0.05 + 0.05 = 0.1$, so $P(\text{both pass}) \ge 0.9$. This is Bonferroni's inequality $P(A\cap B)\ge P(A)+P(B)-1$. It is attained when the failure events are disjoint.`],
    [4, R`Prove: if $A$ and $B$ are independent, then so are $A$ and $B^c$.`, R`Split $A$ into $A\cap B$ and $A\cap B^c$.`, R`$P(A) = P(A\cap B) + P(A\cap B^c)$, so $P(A\cap B^c) = P(A) - P(A)P(B) = P(A)(1-P(B)) = P(A)P(B^c)$. Applying this twice also gives independence of $A^c$ and $B^c$.`],
    [4, R`A web service gives each request a random 64-bit ID. About how many requests give a 1-in-a-million chance of any duplicate?`, R`For small probabilities, $P(\text{collision})\approx n^2/(2N)$.`, R`$n^2/(2\cdot 2^{64}) = 10^{-6}$ gives $n^2 = 2\times10^{-6}\cdot 1.845\times10^{19}\approx 3.69\times 10^{13}$, so $n\approx 6.1\times10^6$. About six million requests: the birthday bound makes 64 bits far less roomy than $1.8\times10^{19}$ suggests.`],
    [4, R`Let $B_1\supseteq B_2\supseteq\cdots$ be decreasing events. Prove $P(\bigcap_n B_n) = \lim_n P(B_n)$ using countable additivity.`, R`Take complements to get increasing events, or write $B_1$ as a disjoint union of the "rings" $B_n\setminus B_{n+1}$ plus the intersection.`, R`$B_1 = \big(\bigcap_n B_n\big)\cup\bigcup_{n\ge1}(B_n\setminus B_{n+1})$, all disjoint. So $P(B_1) = P(\bigcap B_n) + \sum_{n\ge1}[P(B_n)-P(B_{n+1})]$. The partial sums telescope to $P(B_1) - P(B_{N+1})$, so $P(B_1) = P(\bigcap B_n) + P(B_1) - \lim P(B_N)$, which rearranges to the claim. Finiteness of $P$ is what makes the subtraction legal.`]
  ]
});
}
