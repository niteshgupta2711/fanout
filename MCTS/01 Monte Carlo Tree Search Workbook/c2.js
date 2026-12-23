{
COURSE.push({ id: 'c2', num: '2', title: 'The bandit inside every node', blurb: 'Where to spend the next sample. The question, the formula, and the full proof that the formula works.', lessons: [

{ id: 'l1', lv: 1, title: 'One machine, many arms', goal: 'State the bandit problem and recognise it inside a node of a search tree.', b: [
 ['p', R`Strip away the tree for a moment and look at a single node. You are standing at one state. There are $k$ actions. You may spend a sample on any one of them, and the sample comes back noisy. Then you choose again. After some number of samples you must say which action is best.`],
 ['p', R`That problem has a name. It is the <b>multi-armed bandit</b>, named after slot machines: a row of machines, each paying out at an unknown rate, and a pocketful of coins.`],
 ['rule', 'The bandit problem', R`There are $k$ arms. Arm $i$ pays rewards drawn independently from an unknown distribution with mean $\mu_i$ and values in $[0,1]$. At each step $t = 1, 2, \ldots, n$ you choose an arm $I_t$ and observe one reward from it. You see nothing about the arms you did not choose. Write $\mu^{*} = \max_i \mu_i$ for the best mean, and $n_i$ (or $T_i(n)$) for the number of times arm $i$ has been pulled.`],
 ['p', R`The phrase to hold on to is <b>you see nothing about the arms you did not choose</b>. That is the whole difficulty. Information costs samples, and every sample spent on learning is a sample not spent on earning.`],
 ['an', R`You have moved to a town with five restaurants and will eat out thirty times. Each meal is both dinner and research. Go to your current favourite every night and you may never discover that the quiet one on the corner is the best in town. Try a new one every night and you will eat a lot of bad dinners on purpose.`],
 ['p', R`Now put the tree back. Every internal node of a search tree is exactly this problem. The arms are the legal moves. Pulling an arm means sending one rollout down that branch. The reward is what the rollout returns. If you can solve the bandit problem, you can decide where every node sends its next sample, and a tree of solved bandits is very nearly Monte Carlo Tree Search.`],
 ['trap', R`Thinking the node's bandit problem is a standard one. It is not, and the difference is the subject of Unit 7. In a real slot machine the payout rate never changes. In a search tree, the reward from a branch is produced by the search going on below it, which is itself getting better. The arm's payout rate <b>drifts upward</b> as the subtree improves. Every theorem in this unit assumes it does not, and that assumption is the crack through which the published convergence proof for tree search fell.`],
 ['ck', { k: 'choice', q: R`In the bandit view of a search node, what plays the part of “the reward from arm $i$”?`, o: [
   [R`The result that comes back from one rollout sent through child $i$.`, true, R`Yes. One pull equals one rollout through that child, and the reward is whatever that rollout scored.`],
   [R`The true value of child $i$ when both sides play as well as they can, which is the quantity the search is ultimately trying to recover.`, false, R`That is the unknown mean $\mu_i$ you are trying to estimate, not the reward you observe. You never see $\mu_i$ directly.`],
   [R`The number of iterations that have gone through child $i$ so far, since that count is what the selection rule reads when it decides where to go next.`, false, R`That is $n_i$, the count of pulls. It tells you how much you know about the arm, not what it paid.`]],
   hint: R`What arrives, noisily, each time you choose a child?`,
   sol: R`One pull of arm $i$ is one rollout through child $i$, and the reward is that rollout's outcome. The child's true value is the unknown mean $\mu_i$; the visit count is $n_i$.` }]
]},

{ id: 'l2', lv: 2, title: 'Regret, the number that scores a policy', goal: 'Compute regret from a play count, and write it as a sum over arms.', b: [
 ['p', R`To compare two ways of choosing arms, you need a number. The obvious one — total reward — depends on how generous the arms happen to be, so it cannot be compared across problems. Instead we measure what you <b>lost</b> by not knowing the answer in advance.`],
 ['rule', 'Regret', R`Let $\Delta_i = \mu^{*} - \mu_i$ be the <b>gap</b> of arm $i$: how much worse it is than the best arm. After $n$ pulls, the expected regret is
$$R_n \;=\; n\,\mu^{*} - \mathbb{E}\!\left[\sum_{t=1}^{n} X_{I_t,t}\right] \;=\; \sum_{i=1}^{k} \Delta_i\, \mathbb{E}[T_i(n)].$$
In words: regret is each arm's gap, multiplied by how many times you pulled it, added up.`],
 ['p', R`That second form is the one to remember, because it splits the problem in two. The gaps $\Delta_i$ are fixed by the problem and you cannot change them. The counts $\mathbb{E}[T_i(n)]$ are decided entirely by your policy. <b>So designing a good bandit policy means keeping the pull counts small on arms with large gaps</b>, and that is the only thing it means.`],
 ['ex', 'Regret from a play count', R`Three arms with means 0.7, 0.5 and 0.2. Over 1000 pulls a policy plays them 820, 150 and 30 times. What is the regret?`, [
   R`The best mean is $\mu^{*} = 0.7$, so the gaps are $\Delta_1 = 0$, $\Delta_2 = 0.2$, $\Delta_3 = 0.5$.`,
   R`$R_n = 0 \times 820 + 0.2 \times 150 + 0.5 \times 30$.`,
   R`$= 0 + 30 + 15 = 45$.`,
   R`Check it the other way: perfect play earns $0.7 \times 1000 = 700$; this policy earns $0.7(820) + 0.5(150) + 0.2(30) = 574 + 75 + 6 = 655$; and $700 - 655 = 45$ ✓`]],
 ['p', R`Note what the example shows. The 30 pulls of the worst arm cost 15, while the 150 pulls of the middling arm cost 30. <b>A near-miss arm is more expensive than a terrible one</b>, because you have to pull it many more times to be sure it is worse. This is not a flaw in the measurement, it is a true statement about the problem, and it comes back in Unit 7 when we ask what the root of a tree actually needs.`],
 ['an', R`Regret is the receipt you are handed at the end of the night, showing what you would have spent if you had known in advance which restaurant was best. You cannot avoid paying something. The question is how much.`],
 ['trap', R`Confusing regret with “how often I picked the wrong arm”. A policy that pulls a hopeless arm 5 times and a near-best arm 500 times may have much higher regret than one that pulls the hopeless arm 200 times, because regret weighs each mistake by how bad it was.`],
 ['ck', { k: 'num', q: R`Four arms with means 0.9, 0.85, 0.6 and 0.1. A policy pulls them 700, 200, 80 and 20 times. What is the regret?`, a: 50,
   l: 'regret',
   hint: R`Gaps first: subtract each mean from 0.9. Then multiply by the counts and add.`,
   sol: R`The gaps are $0$, $0.05$, $0.3$ and $0.8$. Regret $= 0(700) + 0.05(200) + 0.3(80) + 0.8(20) = 0 + 10 + 24 + 16 = 50$. Note where the cost sits: the near-miss arm at 0.85 was pulled ten times as often as the hopeless one and still cost less, but not by much — and if it had been pulled 700 times it would have cost 35 on its own.`,
   miss: [[34, R`You have left out the last arm: $0.8 \times 20 = 16$ more.`], [850, R`You have multiplied the counts by the <b>means</b> rather than the gaps. Regret uses $\Delta_i = \mu^{*} - \mu_i$, so the best arm contributes nothing.`]] }]
]},

{ id: 'l3', lv: 2, title: 'Greedy fails, and epsilon-greedy limps', goal: 'Say why a policy that never explores can have linear regret, and why a policy that explores at a fixed rate also does.', b: [
 ['p', R`Two obvious policies, two instructive failures. Both fail in the same way, which makes the shape of the right answer clear.`],
 ['h', 'Greedy: always pull the arm with the best average'],
 ['p', R`Pull each arm once, then for ever after pull whichever has the highest average so far. The failure is easy to see. Suppose the best arm's single first sample happens to come back 0, and a worse arm's comes back 1. Greedy now prefers the worse arm, pulls it again, gets more evidence about it, and <b>never pulls the best arm again</b>. It has no mechanism that could ever revisit the decision.`],
 ['p', R`The cost of that is not a one-off. If the best arm is abandoned, every one of the remaining $n$ pulls carries a gap, so regret grows in proportion to $n$. We call that <b>linear regret</b>, and it is the mark of a policy that does not learn.`],
 ['h', 'Epsilon-greedy: be greedy, but explore sometimes'],
 ['p', R`With probability $\varepsilon$ pull a uniformly random arm; otherwise be greedy. This fixes the fatal flaw: every arm is pulled infinitely often, so the averages all converge and the best arm is eventually identified. It is a real algorithm and people use it.`],
 ['p', R`But look at its bill. It spends an $\varepsilon$ fraction of <b>every</b> pull on uniform exploration, including pull number ten million, by which time it has known the answer for a very long time. Of those exploratory pulls, a fraction $(k-1)/k$ go to arms that are not the best. So the regret from exploration alone is about $\varepsilon \frac{k-1}{k} \bar\Delta \, n$: linear in $n$ again, just with a smaller slope.`],
 ['viz', 'm_bandit', 'Press Run and let it go. Greedy and epsilon-greedy both settle into straight lines; only UCB1 bends. Then set epsilon to 0 and watch greedy and epsilon-greedy become the same policy.'],
 ['rule', 'What a good policy must do', R`Exploration must <b>decay</b>. A policy with a fixed exploration rate pays for exploration for ever and has linear regret. A policy with no exploration risks abandoning the best arm and also has linear regret. The target is <b>sublinear</b> regret: $R_n/n \to 0$, so the average cost per pull tends to zero.`],
 ['an', R`Greedy is marrying the first person you date. Epsilon-greedy is agreeing to go on a blind date every tenth Friday for the rest of your life, including at ninety. Neither is the behaviour of someone who is learning.`],
 ['ex', 'The bill for a fixed exploration rate', R`Ten arms, $\varepsilon = 0.1$, and the average gap among the nine non-best arms is 0.3. What regret comes from exploration alone over $10^6$ pulls?`, [
   R`Exploratory pulls: $0.1 \times 10^6 = 10^5$.`,
   R`A fraction $9/10$ of those land on a non-best arm, so $9 \times 10^4$ pulls carry a gap.`,
   R`Each costs 0.3 on average, so the exploration bill is $0.3 \times 9 \times 10^4 = 27{,}000$.`,
   R`Check against the ideal: a good policy's total regret here would be a few thousand at most, and it would grow like $\log n$ rather than $n$ ✓ The fixed rate is the dominant cost, and it never stops.`]],
 ['trap', R`Fixing epsilon-greedy by decaying $\varepsilon$ and assuming the problem is solved. A decaying $\varepsilon_t \sim 1/t$ does give logarithmic regret, and it is a legitimate algorithm. But it still explores <b>uniformly at random</b> among the arms, so it gives the same attention to an arm it has already ruled out a thousand times as to one it has barely sampled. The next lesson spends exploration where the uncertainty actually is, which is a strictly better use of the same budget.`],
 ['ck', { k: 'choice', q: R`Over $10^6$ pulls, policy P has regret 40,000 and policy Q has regret 500. Both are run again for $10^{12}$ pulls. P's regret becomes $4 \times 10^{10}$ and Q's becomes 1,000. What does this tell you?`, o: [
   [R`P's regret is linear in $n$ and Q's is roughly logarithmic, so Q learns and P does not.`, true, R`Right. P's regret grew by the same factor as $n$ ($10^6$), which is the signature of a fixed per-pull cost. Q's grew by a factor of 2 while $n$ grew by $10^6$, which is what doubling a logarithm looks like.`],
   [R`P is about 80 times worse than Q, and since both were measured the same way, that ratio is a stable property of the two policies.`, false, R`The ratio is not constant: it is 80 at $10^6$ pulls and $4 \times 10^7$ at $10^{12}$. That changing ratio is the whole point.`],
   [R`Both policies are sublinear, since in each case the regret is a tiny fraction of the number of pulls, which is what sublinear means.`, false, R`Being below $n$ is not sublinear. Sublinear means $R_n/n \to 0$. For P, $R_n/n = 0.04$ at both horizons: a constant, so it is linear.`]],
   hint: R`Compare how much each regret grew with how much $n$ grew.`,
   sol: R`$n$ grew by $10^6$. P's regret also grew by $10^6$, so $R_n/n$ is constant at $0.04$: linear regret, a policy paying a fixed toll on every pull. Q's regret merely doubled, consistent with $R_n \propto \log n$ since $\log(10^{12})/\log(10^{6}) = 2$. Only Q's average cost per pull tends to zero.` }]
]},

{ id: 'l4', lv: 2, title: 'Optimism in the face of uncertainty', goal: 'Explain why acting on the best case consistent with your data is a self-correcting strategy.', b: [
 ['p', R`Here is the idea that solves the bandit problem, and it is one of the most useful ideas in the whole of decision-making. It has a name: <b>optimism in the face of uncertainty</b>.`],
 ['p', R`For each arm, do not ask “what is its average?”. Ask “<b>what is the best this arm could plausibly be, given what I have seen?</b>” Then pull the arm whose best case is highest.`],
 ['p', R`The reason this is more than wishful thinking is that it is <b>self-correcting</b>, and the argument is worth following closely. Suppose you act on an over-optimistic estimate of some arm. You pull it. One of two things happens:`],
 ['p', R`• The arm really is that good. Excellent: you are pulling a good arm, and collecting reward is what you came for.<br>• The arm is not that good. Then the sample you just took drags its average down and shrinks its uncertainty, so its best case falls. You will not make the same mistake many more times.`],
 ['p', R`Either outcome is acceptable. You are never wasting pulls: you are either earning or learning, and you cannot tell in advance which, which is exactly the right attitude to a problem where information costs money.`],
 ['rule', 'The optimistic rule', R`Keep for each arm a <b>confidence interval</b> for its mean: an interval that contains $\mu_i$ with high probability. Pull the arm with the highest <b>upper</b> end. An arm's upper end is high when either its average is high, or its interval is wide, which happens when you have few samples of it. So the rule automatically pulls arms that are either promising or unknown, with no separate exploration machinery at all.`],
 ['an', R`A detective does not interview the person most likely to be guilty. They interview the person whose story, if it broke, would most change the case. An alibi you have never checked is more worth an hour than a confession you have checked twice.`],
 ['p', R`Notice what this buys you over epsilon-greedy. Exploration is no longer random, and no longer at a fixed rate. It is aimed: it goes to arms whose intervals are wide, and it stops by itself as the intervals shrink. There is no $\varepsilon$ to tune and no schedule to decay. The only thing left to decide is how wide the intervals should be, and that is a question with a real answer, which is the next lesson.`],
 ['trap', R`Using an interval that is too narrow because you have estimated the variance from the data. Early on, an arm that returned 0, 0, 0 has a sample variance of exactly zero, so a variance-based interval has zero width and the arm is written off on three samples. Any usable optimistic rule needs an interval whose width depends mostly on the <b>count</b>, not on the observed spread. Methods that do use the variance, such as UCB-V, must add a term to protect against exactly this.`],
 ['ck', { k: 'choice', q: R`Arm A has been pulled 400 times and averages 0.62. Arm B has been pulled 4 times and averages 0.50. The optimistic rule pulls B. Is this a mistake?`, o: [
   [R`No: B's interval is wide enough that its true mean could easily exceed 0.62, and four samples cannot rule that out.`, true, R`Correct. With four samples the uncertainty on B's mean is roughly $\pm 0.5$, so B could plausibly be worth 0.9. A few more pulls will settle it cheaply, and if B is genuinely better that is worth a great deal over the remaining pulls.`],
   [R`Yes: A has both the higher average and a hundred times more evidence behind it, so a sample spent on B is a sample not spent collecting reward from the arm we already know is good.`, false, R`This is greedy reasoning. A's average is better known, but that is the point: there is little left to learn about A, and the possibility that B is better is still open. Acting only on current averages is exactly the policy with linear regret.`],
   [R`No, but only because any sensible policy spends a small fixed share of its pulls on exploration, and this happens to be one of those pulls.`, false, R`That describes epsilon-greedy, not the optimistic rule. The optimistic rule pulls B <i>because of</i> B's specific uncertainty, not on a schedule.`]],
   hint: R`How precisely do you know B's mean after four samples?`,
   sol: R`Four samples pin a mean in $[0,1]$ down only to within roughly $\pm 0.5$. B's upper confidence end is therefore around 1.0, far above A's, so the rule pulls B. If B is poor, a handful of pulls will reveal it and the interval will close; if B is good, finding out now pays off over every remaining pull. This is the sense in which an optimistic pull is never wasted.` }]
]},

{ id: 'l5', lv: 3, title: 'Where the square root comes from', goal: 'Derive the width of the confidence interval from Hoeffding\'s inequality, and explain why it needs no assumption about the reward distribution.', b: [
 ['p', R`The optimistic rule needs an interval. To build one you need to answer: after $s$ samples, how far can an average be from its true mean? The tool is <b>Hoeffding's inequality</b>, and it is the single piece of mathematics underneath every upper confidence bound.`],
 ['rule', 'Hoeffding\'s inequality', R`Let $X_1, \ldots, X_s$ be independent random variables with values in $[0,1]$ and common mean $\mu$, and let $\bar X_s$ be their average. Then for any $a > 0$
$$\mathbb{P}\big(\bar X_s \ge \mu + a\big) \le e^{-2sa^{2}}, \qquad \mathbb{P}\big(\bar X_s \le \mu - a\big) \le e^{-2sa^{2}}.$$`],
 ['p', R`Two things about this deserve emphasis. First, it needs <b>nothing</b> about the distribution beyond its range: not the variance, not the shape, not symmetry. Bounded and independent is the entire hypothesis. That is why it is the right tool here, where rewards come from a rollout and nobody knows their distribution.`],
 ['p', R`Second, the two numbers in the exponent are doing different jobs. The $s$ says that averaging more samples concentrates the average. The $a^2$ says that being far out is quadratically harder than being slightly out, which is what makes the bound useful rather than merely true.`],
 ['viz', 'm_hoeff', 'Set n to 30 and a to 0.15. Read both numbers. The bound is about five times the true tail here — loose, but it holds for every distribution in [0,1], not just this coin. Now raise n and watch both collapse.'],
 ['p', R`Now run it backwards, which is the step that matters. Fix how often you are willing to be wrong — call it $\delta$ — and solve for the radius $a$:`],
 ['rule', 'The radius, from the failure probability', R`$$e^{-2sa^{2}} = \delta \quad\Longrightarrow\quad a = \sqrt{\frac{\ln(1/\delta)}{2s}}.$$
So an interval that fails with probability at most $\delta$ has radius proportional to $\sqrt{\ln(1/\delta)/s}$. <b>There is the square root, and there is the $1/\sqrt{s}$.</b> Every UCB formula you will ever meet is this expression with a particular choice of $\delta$.`],
 ['ex', 'A 95 per cent radius', R`How far can the average of 30 bounded samples be from its mean, if you want to be wrong at most 5 per cent of the time?`, [
   R`$\delta = 0.05$, so $\ln(1/\delta) = \ln 20 = 2.996$.`,
   R`$a = \sqrt{2.996/(2 \times 30)} = \sqrt{0.04993}$.`,
   R`$a = 0.223$.`,
   R`Check the scaling: to halve this radius you need $4 \times 30 = 120$ samples ✓ Precision costs quadratically, which is the single most important practical fact about sampling.`]],
 ['p', R`One choice remains, and it is the clever part of UCB1. What should $\delta$ be? If you fix it, your intervals stop shrinking relative to the number of decisions you are making, and over $n$ pulls you expect about $\delta n$ failures — which grows. So $\delta$ must shrink as the game goes on. UCB1 takes $\delta = t^{-4}$ at step $t$, giving $\ln(1/\delta) = 4 \ln t$ and a radius of $\sqrt{4\ln t/(2s)} = \sqrt{2 \ln t / s}$. The next lesson writes that out as a formula; Lesson 9 shows why the fourth power is exactly what the proof needs.`],
 ['trap', R`Applying Hoeffding to rewards that are not independent, or not bounded. Inside a search tree <b>both</b> conditions fail: the rewards from a child are produced by a policy that is changing, so they are neither identically distributed nor independent of each other. Every bound in this unit is therefore a statement about an idealised node, not about a real one. Unit 7 is where that bill is paid.`],
 ['ck', { k: 'num', q: R`Using $a = \sqrt{\ln(1/\delta)/(2s)}$, how many samples $s$ are needed for a radius of 0.05 at $\delta = 0.05$? Round up to a whole number.`, a: 600,
   l: 'samples',
   hint: R`Square both sides and solve for $s$: $s = \ln(1/\delta)/(2a^2)$.`,
   sol: R`$s = \ln 20/(2 \times 0.05^2) = 2.9957/0.005 = 599.1$, so 600 samples. Compare with the 30 samples that gave a radius of 0.223: making the radius about 4.5 times smaller cost 20 times as many samples.`,
   miss: [[1199, R`You have left out the factor of 2 in the denominator. The formula is $s = \ln(1/\delta)/(2a^2)$, and $2a^2 = 0.005$.`]] }]
]},

{ id: 'l6', lv: 2, title: 'UCB1, term by term', goal: 'Write down UCB1 and say what each symbol does to the behaviour of the search.', b: [
 ['p', R`Everything so far collapses into one line.`],
 ['rule', 'UCB1', R`Pull each arm once. Then at every step, having made $t$ pulls in total, pull the arm maximising
$$\underbrace{\bar x_i}_{\text{exploit}} \;+\; \underbrace{c\sqrt{\frac{\ln t}{n_i}}}_{\text{explore}}$$
where $\bar x_i$ is arm $i$'s average so far, $n_i$ is its pull count, $t$ is the total pull count, and $c$ is a constant. The original analysis uses $c = \sqrt{2}$, which makes the bonus $\sqrt{2\ln t / n_i}$.`],
 ['p', R`Read the two terms as two voices arguing.`],
 ['p', R`<b>$\bar x_i$ — what I know.</b> Rises when the arm pays well. This is the only term that knows anything about quality.`],
 ['p', R`<b>$c\sqrt{\ln t / n_i}$ — what I do not know.</b> Look at what each part does:`],
 ['p', R`• <b>$n_i$ in the denominator.</b> Pull an arm and its own bonus falls, like $1/\sqrt{n_i}$. An arm cannot be chosen for ignorance twice in a row without becoming less ignorant.<br>• <b>$t$ in the numerator.</b> Every pull of <i>any</i> arm raises the bonus of all the others. Time passing makes the arms you are neglecting look better, so nothing is ever abandoned for ever.<br>• <b>$\ln$.</b> The growth from $t$ is deliberately feeble. A thousandfold increase in $t$ multiplies $\ln t$ by about 2, so the bonus by about 1.4. Exploration therefore decays relative to the number of pulls, which is precisely what Lesson 3 said a good policy must do.<br>• <b>$c$.</b> The exchange rate between the two voices, measured in reward units.`],
 ['viz', 'm_ucb', 'Start with c at 1.41 and watch which arm wins. Raise c slowly. Note the exact value at which the pick jumps from arm A to arm D, and look at the “bonus share” column as it happens.'],
 ['ex', 'One UCB1 decision by hand', R`After 100 pulls: arm A has 50 pulls averaging 0.70, arm D has 5 pulls averaging 0.40. With $c = \sqrt 2$, which does UCB1 pull?`, [
   R`$\ln t = \ln 100 = 4.605$.`,
   R`Arm A: $0.70 + 1.414\sqrt{4.605/50} = 0.70 + 1.414(0.3035) = 0.70 + 0.429 = 1.129$.`,
   R`Arm D: $0.40 + 1.414\sqrt{4.605/5} = 0.40 + 1.414(0.9598) = 0.40 + 1.357 = 1.757$.`,
   R`D wins, despite averaging 0.30 less ✓ Its bonus is three times larger, because 5 samples is very little. Note that the scores exceed 1 even though rewards are capped at 1: UCB scores are not probabilities and need not be in range.`]],
 ['p', R`A detail that catches everyone: an arm with $n_i = 0$ has an infinite bonus. That is why the rule begins “pull each arm once”. In a tree with a large branching factor this innocent clause becomes a serious problem, because a node with 40,000 children must pull all 40,000 before it compares any two. Unit 4 fixes it.`],
 ['trap', R`Writing $\ln n_i$ instead of $\ln t$ in the numerator. It is a common slip and it breaks the algorithm completely: the bonus then depends only on the arm itself, so an abandoned arm's bonus never grows, and the policy becomes greedy with a decaying offset. The $t$ is what makes neglected arms resurface.`],
 ['ck', { k: 'num', q: R`With $c = \sqrt 2$, $t = 1000$ and $n_i = 10$, what is the exploration bonus? Give 3 decimal places.`, a: 1.175,
   l: 'bonus',
   hint: R`$\sqrt{2\ln t/n_i}$, and $\ln 1000 = 6.908$.`,
   sol: R`$\sqrt{2 \times 6.9078/10} = \sqrt{1.38155} = 1.175$. Notice that this bonus is larger than the entire reward range, so at $t = 1000$ an arm with only 10 pulls will be chosen whatever its average. That is the behaviour $c = \sqrt 2$ gives on a $[0,1]$ reward scale, and it is one reason practitioners usually tune $c$ downwards.`,
   miss: [[0.831, R`You have used $\sqrt{\ln t / n_i}$ without the constant $c = \sqrt 2$. Multiply by $1.414$.`], [0.679, R`Check which quantity goes on top: it is $\ln t = \ln 1000 = 6.908$, not $\ln n_i = \ln 10 = 2.303$.`]] }]
]},

{ id: 'l7', lv: 3, title: 'The constant is not optional', goal: 'Choose c for a given reward scale, and recognise the two failure modes of a badly chosen one.', b: [
 ['p', R`$c$ is the one number you must set, and it is where most implementations go wrong. The reason is that $c$ is <b>not dimensionless</b>. It converts uncertainty into reward units, so it depends on the units your rewards are in.`],
 ['p', R`The bonus $c\sqrt{\ln t / n_i}$ is added directly to $\bar x_i$. If your rewards are wins and losses in $[0,1]$, then $c = 1$ means “one unit of uncertainty is worth the whole difference between losing and winning”. If your rewards are game scores in $[0, 100]$, the same $c = 1$ means “one unit of uncertainty is worth one point in a hundred”, which is nothing at all.`],
 ['rule', 'Setting c', R`Rescale rewards to $[0,1]$ first, then tune $c$ on that scale. If you cannot rescale, multiply $c$ by the reward range $R$. Typical tuned values on a $[0,1]$ scale are <b>0.2 to 1.0</b>; the theoretical $\sqrt 2 \approx 1.41$ is usually too exploratory in practice, because the proof is protecting against the worst case and your problem is not the worst case.`],
 ['viz', 'm_ucb', 'Switch “Reward scale” to the 0-to-100 setting while leaving c alone, and read what happens to the bonus share column. This is the single most common bug in a hand-written MCTS.'],
 ['p', R`The two failure modes look quite different from the outside, and both are worth being able to diagnose by eye:`],
 ['p', R`<b>$c$ too small.</b> The search is greedy. The tree is one deep spike with almost nothing either side. It finds a decent line quickly and then refuses to look at alternatives, so it misses anything that needs a moment of patience. On the trap tree from Unit 1 it never escapes.`],
 ['p', R`<b>$c$ too large.</b> The search is a breadth-first search in disguise. The tree is broad and shallow, visit counts are nearly equal across children, and the root's preference flips every few hundred iterations because it is driven by noise. You have paid for MCTS and got flat Monte Carlo.`],
 ['ex', 'Fixing a mis-scaled constant', R`A search scores positions from $-500$ to $+500$ centipawns and uses $c = 1.41$. What is the effective exploration, and what should $c$ be?`, [
   R`The reward range is $R = 1000$.`,
   R`A bonus of $1.41\sqrt{\ln t/n_i}$ is at most a few units, against averages that differ by hundreds.`,
   R`So the bonus is about $0.3$ per cent of the scale: the search is effectively greedy, and the exploration term might as well be deleted.`,
   R`Fix: either map scores to $[0,1]$ with $(x+500)/1000$ and keep $c$ near 1, or keep the raw scale and set $c \approx 0.5 \times 1000 = 500$ ✓ Both give the same behaviour; the first is far easier to reason about and is what you should do.`]],
 ['trap', R`Tuning $c$ on a reward whose range changes during the run. A search that returns raw rollout scores early and learned value estimates later has two different reward scales in one tree, so no single $c$ is right for both. Either normalise the rewards as you go — AlphaZero-style implementations divide by the observed minimum and maximum $Q$ in the tree — or fix the scale before you start.`],
 ['ck', { k: 'choice', q: R`You run MCTS for 10,000 iterations and find that the root's three children have 3,340, 3,330 and 3,330 visits, and that the preferred move changes every few hundred iterations. What is the most likely cause?`, o: [
   [R`$c$ is far too large, so the exploration bonus dominates the averages and visits are spread almost evenly.`, true, R`Yes: near-equal visit counts plus a flapping preference is the signature of exploration swamping the value estimates. The search has become flat Monte Carlo with extra steps.`],
   [R`The constant $c$ is far too small, so the exploration term is negligible and the search behaves greedily on the current averages.`, false, R`A greedy search gives one child nearly all the visits. Near-equal counts are the opposite symptom.`],
   [R`The three moves are genuinely equal in value, so the search has nothing to separate and the preference is decided by noise, exactly as observed.`, false, R`Possible, but then the preference would be decided by noise and the <i>averages</i> would also be nearly equal — and in any case a correctly tuned search still concentrates visits on whichever child is marginally ahead. Even-handed visit counts at 10,000 iterations point at the bonus, not the values.`]],
   hint: R`What does an even split of visits tell you about which term is winning the argument?`,
   sol: R`With a sensible $c$, a search concentrates visits: a healthy tree at 10,000 iterations is lopsided. Counts within one per cent of each other mean the exploration term is deciding every selection, which happens when $c$ is large relative to the spread of the averages — most often because the rewards were never rescaled to $[0,1]$.` }]
]},

{ id: 'l8', lv: 4, title: 'Proving the bound, part one: the decomposition', goal: 'Set up the proof of the UCB1 regret bound by reducing it to a statement about one arm\'s pull count.', b: [
 ['p', R`Now we prove that UCB1 works. The result is from Auer, Cesa-Bianchi and Fischer (2002), and the proof is three or four pages of genuinely elementary argument. Nothing in it is harder than Hoeffding's inequality, which you already have. The reason to go through it is that the proof tells you precisely <i>which</i> assumptions UCB1 leans on, and in Unit 7 we will watch a tree break every one of them.`],
 ['rule', 'The theorem', R`For $k > 1$ arms with rewards in $[0,1]$ and gaps $\Delta_i = \mu^{*} - \mu_i$, UCB1 with $c = \sqrt 2$ satisfies, for every suboptimal arm $i$ and every horizon $n$,
$$\mathbb{E}[T_i(n)] \;\le\; \frac{8\ln n}{\Delta_i^{2}} \;+\; 1 + \frac{\pi^{2}}{3},$$
and therefore
$$R_n \;\le\; 8\!\!\sum_{i:\,\Delta_i>0}\frac{\ln n}{\Delta_i} \;+\; \left(1+\frac{\pi^{2}}{3}\right)\sum_{j=1}^{k}\Delta_j .$$`],
 ['p', R`Before any algebra, understand what has to be shown and why that is enough. From Lesson 2, $R_n = \sum_i \Delta_i\,\mathbb{E}[T_i(n)]$. The gaps are given. So the <b>entire theorem is a statement about pull counts</b>: if we can show that UCB1 pulls each bad arm only about $8\ln n/\Delta_i^2$ times, multiplying by $\Delta_i$ and summing finishes the job immediately. There is no second idea.`],
 ['h', 'Notation'],
 ['p', R`Write $\bar X_{i,s}$ for the average of the first $s$ rewards from arm $i$, and
$$c_{t,s} = \sqrt{\frac{2\ln t}{s}}$$
for the bonus given $t$ total pulls and $s$ pulls of the arm in question. UCB1 pulls the arm maximising $\bar X_{i,T_i(t-1)} + c_{t-1,T_i(t-1)}$.`],
 ['h', 'Step 1: count only the pulls that happen after a threshold'],
 ['p', R`Let $\ell$ be any positive integer, to be chosen later. Split arm $i$'s pulls into the first $\ell$ of them, which we simply concede, and the rest:`],
 ['rule', 'The counting inequality', R`$$T_i(n) \;\le\; \ell \;+\; \sum_{t=k+1}^{n} \mathbf{1}\{\,I_t = i,\; T_i(t-1) \ge \ell\,\}$$
Every pull of arm $i$ either happens while it has fewer than $\ell$ pulls — and there are at most $\ell$ of those — or it happens when it already has at least $\ell$, which is the indicator being summed.`],
 ['p', R`This is where the strategy becomes visible. We get to <b>choose</b> $\ell$. We will choose it to be exactly the number of samples after which arm $i$ can no longer plausibly look best, so that the whole sum becomes small. The $8\ln n/\Delta_i^2$ in the theorem is nothing other than that choice of $\ell$.`],
 ['h', 'Step 2: what must be true when a bad arm is pulled'],
 ['p', R`UCB1 pulled arm $i$ at step $t$, so its index must have been at least the best arm's index:
$$\bar X_{i,T_i(t-1)} + c_{t-1,T_i(t-1)} \;\ge\; \bar X_{*,T_*(t-1)} + c_{t-1,T_*(t-1)}.$$
We do not know the counts $T_i(t-1)$ and $T_*(t-1)$, so we bound the indicator by allowing <b>every</b> possible pair of counts, which gives the union`],
 ['rule', 'Opening out the counts', R`$$T_i(n) \;\le\; \ell + \sum_{t=1}^{\infty}\;\sum_{s=1}^{t-1}\;\sum_{s_i=\ell}^{t-1} \mathbf{1}\big\{\,\bar X_{*,s} + c_{t,s} \;\le\; \bar X_{i,s_i} + c_{t,s_i}\,\big\}$$
where $s$ ranges over possible pull counts of the best arm and $s_i$ over those of arm $i$. We have also let $t$ run to infinity, which only increases the right-hand side.`],
 ['p', R`This looks like a step backwards: one indicator has become a triple sum of indicators. It is progress, because each indicator inside now refers to <b>fixed</b> sample counts, so Hoeffding's inequality applies to it. The price is the three sums, and Lesson 10 shows that price is a constant.`],
 ['trap', R`Reading $\bar X_{*,s}$ as “the best arm's average at time $t$”. It is not: it is the average of the first $s$ rewards from the best arm, for an $s$ we are quantifying over rather than observing. This distinction is the engine of the proof. It lets us apply a bound about fixed-size averages to a situation where the sample size is a random variable chosen by the algorithm.`],
 ['ck', { k: 'choice', q: R`Why does the proof sum over all possible values of $s$ and $s_i$ rather than using the actual pull counts $T_*(t-1)$ and $T_i(t-1)$?`, o: [
   [R`Because those counts are random and chosen by the algorithm, so Hoeffding's inequality cannot be applied to an average over a random number of samples; summing over every fixed count restores the hypothesis at the cost of a constant.`, true, R`Exactly right. This is a union bound that trades a factor of about $t^2$ for the ability to use a fixed-sample concentration inequality, and the $t^{-4}$ chosen in the next lesson is what makes that trade profitable.`],
   [R`Because the actual pull counts are only known once the run has finished, and a proof cannot refer to quantities that are unavailable while the algorithm is executing.`, false, R`They are known to the algorithm as it runs; being unobserved is not the issue. The issue is that they are <i>random and dependent on the rewards</i>, which breaks the independence Hoeffding needs.`],
   [R`Because summing over every possible count collects more information about the algorithm's behaviour, and so yields a tighter bound than working with the realised counts alone.`, false, R`It gives a strictly looser bound — a union over many events. The point is that the looser bound is one we can actually compute.`]],
   hint: R`What does Hoeffding's inequality require about the number of samples being averaged?`,
   sol: R`Hoeffding applies to an average of a <b>fixed</b> number of independent samples. In the algorithm, how many times arm $i$ has been pulled by step $t$ depends on the rewards observed, so $\bar X_{i,T_i(t-1)}$ is an average over a random, reward-dependent sample size, and the inequality does not apply to it. Summing over every fixed value of $s$ and $s_i$ replaces one event about random counts with a union of events about fixed counts, each of which Hoeffding does cover. The cost is about $t^2$ extra terms, which the next lesson pays for with a $t^{-4}$ tail bound.` }]
]},

{ id: 'l9', lv: 4, title: 'Proving the bound, part two: the three bad events', goal: 'Show that an overtaking event forces one of three specific failures, and bound each.', b: [
 ['p', R`We need to bound
$$\mathbf{1}\big\{\bar X_{*,s} + c_{t,s} \le \bar X_{i,s_i} + c_{t,s_i}\big\},$$
the event that a bad arm's index reaches the best arm's index. The key observation is that this cannot happen unless something specific has gone wrong, and there are only three candidates.`],
 ['rule', 'At least one of three things must hold', R`If $\bar X_{*,s} + c_{t,s} \le \bar X_{i,s_i} + c_{t,s_i}$, then at least one of these is true:
<br>(a) $\bar X_{*,s} \le \mu^{*} - c_{t,s}$  — the best arm has been <b>unlucky</b>: its average sits below its own confidence interval.
<br>(b) $\bar X_{i,s_i} \ge \mu_i + c_{t,s_i}$  — the bad arm has been <b>lucky</b>: its average sits above its interval.
<br>(c) $\mu^{*} \lt \mu_i + 2c_{t,s_i}$  — the interval is still <b>too wide to tell them apart</b>.`],
 ['p', R`This is the heart of the proof, and the way to understand it is to see that the three cases are exhaustive by construction: (a) and (b) are the two ways a confidence interval can fail, and (c) is the case where no interval has failed but the arms are not yet separated.`],
 ['ex', 'Proving the three cases are exhaustive', R`Suppose (a), (b) and (c) are all false. Derive a contradiction.`, [
   R`(c) false means $\mu^{*} \ge \mu_i + 2c_{t,s_i}$.`,
   R`(a) false means $\bar X_{*,s} > \mu^{*} - c_{t,s}$. Substituting the line above: $\bar X_{*,s} > \mu_i + 2c_{t,s_i} - c_{t,s}$.`,
   R`Add $c_{t,s}$ to both sides: $\bar X_{*,s} + c_{t,s} > \mu_i + 2c_{t,s_i} = (\mu_i + c_{t,s_i}) + c_{t,s_i}$.`,
   R`(b) false means $\bar X_{i,s_i} \lt \mu_i + c_{t,s_i}$, so $\mu_i + c_{t,s_i} > \bar X_{i,s_i}$ and therefore $\bar X_{*,s} + c_{t,s} > \bar X_{i,s_i} + c_{t,s_i}$.`,
   R`That contradicts the overtaking event, which said the left side is $\le$ the right ✓ So at least one of (a), (b), (c) must hold.`]],
 ['h', 'Bounding (a) and (b): the choice of the fourth power'],
 ['p', R`Both are exactly the situation Hoeffding covers: a fixed number of independent bounded samples, and a fixed deviation. Apply the inequality with $a = c_{t,s} = \sqrt{2\ln t/s}$:
$$\mathbb{P}\big(\bar X_{*,s} \le \mu^{*} - c_{t,s}\big) \;\le\; e^{-2s\,c_{t,s}^{2}} \;=\; e^{-2s \cdot \frac{2\ln t}{s}} \;=\; e^{-4\ln t} \;=\; t^{-4},$$
and identically for (b). <b>This is where $c = \sqrt 2$ earns its place.</b> The $2$ inside the square root cancels against the $2$ in Hoeffding's exponent to leave exactly $4\ln t$, and the fourth power is what makes the triple sum of Lesson 8 converge. Change the constant and you change the power; make it too small and the sum diverges and the proof collapses.`],
 ['h', 'Bounding (c): it can be made impossible'],
 ['p', R`Event (c) involves no randomness at all — it is an inequality between fixed numbers — so it is either true or false, and we get to make it false by choosing $\ell$ large enough. Recall $\ell$ bounds $s_i$ from below.`],
 ['ex', 'Choosing the threshold', R`Find the smallest $\ell$ that makes (c) false for all $s_i \ge \ell$ and all $t \le n$.`, [
   R`(c) says $\mu^{*} - \mu_i \lt 2c_{t,s_i}$, that is $\Delta_i \lt 2\sqrt{2\ln t/s_i}$.`,
   R`Square both sides: $\Delta_i^{2} \lt 8\ln t/s_i$, so (c) holds exactly when $s_i \lt 8\ln t/\Delta_i^{2}$.`,
   R`Since $t \le n$, we have $\ln t \le \ln n$, so (c) certainly fails once $s_i \ge 8\ln n/\Delta_i^{2}$.`,
   R`Therefore take $\ell = \lceil 8\ln n/\Delta_i^{2} \rceil$ ✓ and event (c) never occurs in the range of the sum.`]],
 ['p', R`And there is the theorem's main term, arriving as a choice of bookkeeping threshold rather than as a mysterious constant. $8\ln n/\Delta_i^2$ is simply the number of samples at which a confidence interval of this width becomes narrower than the gap $\Delta_i$.`],
 ['trap', R`Believing the $8$ is fundamental. It is not: it is $2^2 \times 2$, where one factor of 2 comes from $c^2 = 2$, one from Hoeffding's exponent, and one from the fact that two intervals have to be separated rather than one. A different $c$, a different concentration inequality, or a one-sided argument all move it. What <b>is</b> fundamental is the shape $\ln n/\Delta_i^2$, and the next lesson shows that no algorithm can do better than $\ln n$.`],
 ['ck', { k: 'num', q: R`Using $\ell = 8\ln n/\Delta_i^2$, how many times does the bound allow an arm with gap $\Delta_i = 0.1$ to be pulled in $n = 1000$ steps? Round to the nearest whole number.`, a: 5526,
   l: 'pulls',
   hint: R`$\ln 1000 = 6.9078$, and $\Delta_i^2 = 0.01$.`,
   sol: R`$8 \times 6.9078/0.01 = 55.26/0.01 = 5526$. Notice this exceeds $n = 1000$: at this horizon the bound is vacuous for a gap this small, and it only becomes informative once $n$ is large enough that $8\ln n/\Delta_i^2 \ll n$. The bound is asymptotic in spirit, and for close arms "asymptotic" starts late.`,
   miss: [[691, R`You have left out the factor of 8. It is $8\ln n/\Delta_i^2$, not $\ln n/\Delta_i^2$.`], [553, R`You have divided by $\Delta_i$ rather than $\Delta_i^2$. The pull count carries $1/\Delta_i^2$; it is the <b>regret</b> that carries $1/\Delta_i$, after multiplying by the gap.`]] }]
]},

{ id: 'l10', lv: 4, title: 'Proving the bound, part three: counting the tail', goal: 'Finish the proof by summing the failure probabilities, and read off what the final expression says.', b: [
 ['p', R`Everything is in place. Assemble it.`],
 ['p', R`With $\ell = \lceil 8\ln n/\Delta_i^2 \rceil$, event (c) never happens, so each indicator in the triple sum requires (a) or (b), each of which has probability at most $t^{-4}$. Taking expectations:`],
 ['rule', 'The assembled bound', R`$$\mathbb{E}[T_i(n)] \;\le\; \left\lceil \frac{8\ln n}{\Delta_i^{2}} \right\rceil \;+\; \sum_{t=1}^{\infty}\sum_{s=1}^{t-1}\sum_{s_i=\ell}^{t-1} 2\,t^{-4}.$$`],
 ['ex', 'Summing the tail', R`Show that the triple sum is at most $\pi^2/3$.`, [
   R`For a fixed $t$, the two inner sums have fewer than $t \times t = t^{2}$ terms, each contributing at most $2t^{-4}$.`,
   R`So the inner sums total at most $2t^{2}\,t^{-4} = 2t^{-2}$.`,
   R`Therefore the whole thing is at most $\sum_{t=1}^{\infty} 2t^{-2} = 2 \cdot \frac{\pi^{2}}{6} = \frac{\pi^{2}}{3}$.`,
   R`Check: $\pi^2/3 = 3.29$, a constant that does not grow with $n$ at all ✓ The entire cost of all the ways UCB1 can be unlucky, over an infinite horizon, is about three and a third pulls.`]],
 ['p', R`Using $\lceil x \rceil \le x + 1$ gives the theorem:
$$\mathbb{E}[T_i(n)] \;\le\; \frac{8\ln n}{\Delta_i^{2}} + 1 + \frac{\pi^{2}}{3} \;=\; \frac{8\ln n}{\Delta_i^{2}} + 4.29.$$
Multiplying by $\Delta_i$ and summing over arms gives the regret bound, and the proof is complete.`],
 ['h', 'Reading the result'],
 ['p', R`Three things in that expression are worth saying out loud.`],
 ['p', R`<b>The $\ln n$.</b> Regret grows logarithmically, so the average regret per pull goes to zero. UCB1 learns.`],
 ['p', R`<b>The $1/\Delta_i$ in the regret.</b> The pull count carries $1/\Delta_i^2$, but regret multiplies by $\Delta_i$, leaving $1/\Delta_i$. So <b>near-miss arms dominate the bill</b>, exactly as the example in Lesson 2 suggested. An arm that is barely worse is pulled enormously often; an arm that is obviously terrible is cheap. Everything about tuning MCTS follows from this.`],
 ['p', R`<b>The constant 4.29.</b> This is the total price of every unlucky confidence interval over an infinite run. It is additive, not multiplicative, and it never grows. The algorithm is not fragile.`],
 ['p', R`And one thing the result does <b>not</b> say, which matters more than any of the above: it says nothing whatever about trees. Every step used independence of the samples from each arm and a fixed mean $\mu_i$. A node in a search tree has neither. Hold that thought until Unit 7.`],
 ['trap', R`Quoting the bound as $O(\log n)$ and stopping there. The gap-dependent form $8\sum \ln n/\Delta_i$ blows up as any gap approaches zero, so it is useless for arms that are nearly tied. The complementary statement is the <b>gap-free</b> bound, obtained by splitting the arms at a threshold $\Delta$ and optimising: UCB1 also satisfies $R_n = O(\sqrt{kn\log n})$, which holds no matter how small the gaps are. Both are true, and which one is informative depends entirely on your problem.`],
 ['ck', { k: 'choice', q: R`Two arms have means 0.50 and 0.49; two others have means 0.50 and 0.10. Over a long run, which pair costs UCB1 more regret?`, o: [
   [R`They cost the same, because the extra pulls the near pair attracts are exactly offset by how little each of those pulls costs.`, false, R`The reasoning is right but the conclusion contradicts itself: if the near pair costs 40 times more, they do not cost the same. The gaps are 0.01 and 0.40, so $1/\Delta$ differs by a factor of 40.`],
   [R`The near pair, by a factor of about 40, since regret carries $1/\Delta_i$ and $0.40/0.01 = 40$.`, true, R`Right. Pulls go as $1/\Delta^2$ = 10,000 times more, each costing 40 times less, for 40 times the regret. Hard decisions are expensive precisely because they hardly matter.`],
   [R`The far pair, because every pull of the inferior arm there costs 0.40 against only 0.01 for the near pair, and regret is the sum of those costs.`, false, R`Each wrong pull does cost more, but there are vastly fewer of them: the bad arm is ruled out after about $8\ln n/0.16$ pulls instead of $8\ln n/0.0001$. The counts dominate.`]],
   hint: R`Write the regret contribution as $\Delta_i \times \mathbb{E}[T_i(n)]$ and substitute the bound.`,
   sol: R`The bound gives $\mathbb{E}[T_i(n)] \le 8\ln n/\Delta_i^2$, so the regret contribution is $\Delta_i \times 8\ln n/\Delta_i^2 = 8\ln n/\Delta_i$. With $\Delta = 0.01$ that is $800\ln n$; with $\Delta = 0.40$ it is $20\ln n$. The near pair costs 40 times more. The consolation is that being wrong about it costs almost nothing per decision, which is why the root of a search tree, where you only have to name one move, is a genuinely different problem — see Unit 7.` }]
]},

{ id: 'l11', lv: 4, title: 'Nobody can do better than log n', goal: 'State the Lai and Robbins lower bound and say exactly in what sense UCB1 is and is not optimal.', b: [
 ['p', R`UCB1 achieves $O(\log n)$ regret. Is that good, or is it merely what one particular algorithm manages? The answer, from Lai and Robbins in 1985, is that it is the best anyone can do, and the proof idea is worth knowing even without the details.`],
 ['p', R`The argument is an impossibility argument of a familiar kind. Consider an arm whose true mean is slightly below the best. To know it is worse, you must sample it. If you sample it only a few times, then a world in which that arm is actually the <b>best</b> would have produced very similar data, and no algorithm can tell the two worlds apart. So any algorithm that is reliably good across all problems must sample every arm enough times to distinguish these worlds — and the number of samples needed to distinguish two distributions is governed by the Kullback-Leibler divergence between them.`],
 ['rule', 'The Lai and Robbins lower bound', R`Call a policy <b>consistent</b> if, on every bandit problem, $\mathbb{E}[T_i(n)] = o(n^{a})$ for every $a > 0$ and every suboptimal arm — that is, it does not fail badly on any problem. Then for every consistent policy and every suboptimal arm $i$,
$$\liminf_{n\to\infty} \frac{\mathbb{E}[T_i(n)]}{\ln n} \;\ge\; \frac{1}{\mathrm{KL}(P_i,\, P^{*})},$$
where $\mathrm{KL}$ is the Kullback-Leibler divergence between arm $i$'s reward distribution and the best arm's. Consequently regret is $\Omega(\log n)$ for every consistent policy.`],
 ['p', R`So $\log n$ is not an artefact. It is the price of information, and UCB1 pays it in the right currency. Note the shape of the condition: the bound applies to policies that are good <i>everywhere</i>. A policy can beat it on one chosen problem — "always pull arm 3" has zero regret when arm 3 is best — but only by being catastrophic elsewhere. There is no free lunch, only a choice of where to eat badly.`],
 ['h', 'Is UCB1 optimal?'],
 ['p', R`In rate, yes. In constant, no. For Bernoulli arms, Pinsker's inequality gives $\mathrm{KL}(P_i, P^{*}) \ge 2\Delta_i^2$, so the lower bound allows as few as $\ln n/(2\Delta_i^2)$ pulls, while UCB1 guarantees at most $8\ln n/\Delta_i^2$. There is a factor of 16 between them, and the true KL divergence is usually larger than Pinsker's relaxation, so the real gap is wider still. Algorithms that close it exist: <b>KL-UCB</b> replaces the Hoeffding-based bonus with one built from the KL divergence itself and attains the Lai and Robbins constant exactly.`],
 ['p', R`<table class="t"><thead><tr><th>Policy</th><th>Pulls of a bad arm</th><th>Comment</th></tr></thead><tbody>
<tr><td>Greedy</td><td>$\Theta(n)$</td><td>linear regret; may abandon the best arm for ever</td></tr>
<tr><td>$\varepsilon$-greedy, fixed $\varepsilon$</td><td>$\Theta(n)$</td><td>linear, with a smaller slope</td></tr>
<tr><td>$\varepsilon$-greedy, $\varepsilon_t \sim 1/t$</td><td>$O(\log n)$</td><td>right rate; explores in the wrong places</td></tr>
<tr><td>UCB1</td><td>$\le 8\ln n/\Delta_i^2 + 4.29$</td><td>right rate, loose constant, nothing to tune but $c$</td></tr>
<tr><td>KL-UCB</td><td>$\ln n/\mathrm{KL}(P_i,P^{*})$</td><td>optimal constant; needs the reward family</td></tr>
<tr><td>Lower bound</td><td>$\ge \ln n/\mathrm{KL}(P_i,P^{*})$</td><td>no consistent policy beats this</td></tr>
</tbody></table>`],
 ['an', R`The lower bound is the speed of light for bandits. UCB1 is a decent aeroplane: the right kind of vehicle, travelling at a fixed fraction of the limit. KL-UCB is a faster aeroplane. None of them is a teleporter, and knowing that stops you looking for one.`],
 ['trap', R`Carrying “UCB1 is near-optimal” into tree search as if it were reassurance. The result is about one stationary bandit. Inside a tree the arms are not stationary and the rewards are not independent, so the theorem does not apply — and worse, the proof that patched it up for trees turns out to be incomplete. That is Unit 7, Lesson 2, and it is the most important thing in this workbook that most descriptions of MCTS leave out.`],
 ['ck', { k: 'choice', q: R`A colleague reports a bandit policy with regret $O(\sqrt{\log n})$ on every problem instance. What should you conclude?`, o: [
   [R`There is an error: the Lai and Robbins bound forbids any consistent policy from beating $\Omega(\log n)$, and $\sqrt{\log n}$ grows more slowly.`, true, R`Right. The claim is not merely surprising, it is impossible for a policy that performs well on all instances. Either the policy is inconsistent, or the measurement is wrong, or regret is being defined differently.`],
   [R`It is a genuine improvement, since $O(\sqrt{\log n})$ is a perfectly well-defined growth rate and nothing forbids an algorithm from achieving it.`, false, R`It is a valid rate in the abstract, but not an achievable one here. Any consistent policy must pull a suboptimal arm at least $\ln n/\mathrm{KL}$ times, which forces $\Omega(\log n)$ regret.`],
   [R`It is possible, but only when the number of arms is very large, because the lower bound is stated for a fixed small number of arms.`, false, R`More arms make the problem harder, not easier. The lower bound holds for every fixed number of arms, including two.`]],
   hint: R`Compare the claimed rate with the proven lower bound.`,
   sol: R`Lai and Robbins show $\Omega(\log n)$ regret for every consistent policy, so $O(\sqrt{\log n})$ is impossible on all instances at once. The useful follow-up question to ask the colleague is which instance they measured: a policy can beat $\log n$ on a <i>particular</i> problem by being lucky or by being tuned to it, at the cost of being inconsistent somewhere else.` }]
]}],

practice: [
[1, R`Three arms with means 0.8, 0.6, 0.3 are pulled 500, 300 and 200 times. Compute the regret.`,
  R`Gaps first, then multiply by counts.`,
  R`Gaps: 0, 0.2, 0.5. Regret $= 0(500) + 0.2(300) + 0.5(200) = 60 + 100 = 160$.`],

[1, R`With $c = \sqrt2$, $t = 256$ and $n_i = 4$, compute the UCB1 score for an arm averaging 0.25.`,
  R`The bonus is $\sqrt{2\ln t/n_i}$.`,
  R`$\ln 256 = 5.545$. Bonus $= \sqrt{2(5.545)/4} = \sqrt{2.7726} = 1.665$. Score $= 0.25 + 1.665 = 1.915$. With only four pulls the bonus swamps the average completely, which is why early UCB1 behaviour is close to round-robin.`],

[2, R`Explain, using the formula, why UCB1 never permanently abandons an arm, and say what would change if the numerator were $\ln n_i$ instead of $\ln t$.`,
  R`Which symbol keeps growing when the arm is not pulled?`,
  R`If arm $i$ is not pulled, $n_i$ is frozen but $t$ keeps rising, so its bonus $c\sqrt{\ln t/n_i}$ grows without bound and eventually exceeds any fixed deficit in average. So every arm is revisited infinitely often. With $\ln n_i$ in the numerator, an unpulled arm's score would be completely frozen: nothing about it would ever change, so once overtaken it could never be chosen again, and the policy would be greedy-with-an-offset and have linear regret.`],

[2, R`An implementation uses rewards in $[0, 20]$ with $c = 1.41$. Describe the behaviour you would see, and give two different fixes.`,
  R`Compare the size of the bonus with the spread of the averages.`,
  R`The bonus is at most a few units while averages differ by up to 20, so the exploration term is negligible and the search is effectively greedy: one deep narrow line, early commitment, and failure on any problem needing patience. <b>Fix one:</b> divide rewards by 20 so they lie in $[0,1]$ and keep $c$ near 1. <b>Fix two:</b> keep the raw rewards and set $c \approx 20 \times 0.7 = 14$. The first is preferable because every published value of $c$ assumes a $[0,1]$ scale, so normalising makes your constant comparable with everyone else's.`],

[3, R`In the proof, event (c) is $\mu^{*} \lt \mu_i + 2c_{t,s_i}$. Explain why it contains a factor of 2, and what would go wrong without it.`,
  R`Two intervals are involved, not one.`,
  R`The overtaking event compares two indices, each of which can be wrong by up to its own bonus: the best arm's average can sit a bonus below its mean, and the bad arm's a bonus above. Separating them therefore requires the gap to exceed the <b>sum</b> of the two tolerances, hence $2c$. Without the 2, the chosen threshold $\ell$ would be $2\ln n/\Delta_i^2$, which does not make (c) impossible: there would remain a range of $s_i$ in which neither interval has failed yet the arms are still not separated, and those steps would be unaccounted for, so the proof would not close.`],

[3, R`UCB1's bonus is $\sqrt{2\ln t/n_i}$ and the Hoeffding step produces $t^{-4}$. Work out what power appears if the constant is changed to $c$, and find the smallest $c$ for which the triple sum still converges.`,
  R`Redo the exponent with a general $c$, then compare with the number of terms.`,
  R`With bonus $c\sqrt{\ln t/n_i}$, Hoeffding gives $e^{-2s \cdot c^2\ln t/s} = t^{-2c^2}$. The triple sum has about $t^2$ terms per value of $t$, so the summand behaves like $t^{2-2c^2}$, and $\sum_t t^{2-2c^2}$ converges exactly when $2c^2 - 2 > 1$, that is $c^2 > 3/2$, so $c > \sqrt{1.5} \approx 1.225$. The standard $c = \sqrt2 \approx 1.414$ clears this with room to spare, giving $t^{-4}$ against $t^2$ terms. Note the consequence for practice: the tuned values people actually use, often 0.5 or less, are <b>below</b> the threshold at which this proof works at all. The proof is not describing the algorithm anyone runs.`],

[3, R`Give a bandit instance on which greedy has zero regret and UCB1 has regret growing like $\log n$. Does this mean greedy is better?`,
  R`Consider what happens when all the arms are identical.`,
  R`Take all $k$ arms with the same mean. Then every gap is zero, so <b>every</b> policy has zero regret, greedy included, and UCB1's regret is also zero, since regret weights pulls by gaps. To get the asked-for separation you need a near-miss: let arm 1 have mean 0.5 and arm 2 have mean $0.5 - \Delta$ for a tiny $\Delta$, and let greedy's first two samples happen to favour arm 1. Then greedy locks onto the best arm and has regret bounded by a constant, while UCB1 keeps checking arm 2 and accrues about $8\ln n/\Delta$. This does not make greedy better: it got lucky, and on the same instance with the first samples reversed it would lock onto arm 2 and accrue regret $\Delta n$. The bound for UCB1 is a guarantee over all instances and all outcomes; greedy's good case is a coincidence with a matching bad case.`],

[4, R`Prove the gap-free bound: show that UCB1's regret is $O(\sqrt{kn\log n})$ regardless of the gaps, by splitting the arms at a threshold.`,
  R`Arms with a gap above the threshold are handled by the gap-dependent bound; the rest are bounded by their gap times the total number of pulls.`,
  R`Fix a threshold $\Delta > 0$ and split the suboptimal arms. For arms with $\Delta_i > \Delta$, the gap-dependent bound gives a regret contribution of at most $8\ln n/\Delta_i \lt 8\ln n/\Delta$ each, so at most $8k\ln n/\Delta$ in total. For arms with $\Delta_i \le \Delta$, each pull costs at most $\Delta$, and there are at most $n$ pulls in all, so their contribution is at most $\Delta n$. Hence
$$R_n \le \frac{8k\ln n}{\Delta} + \Delta n + C,$$
with $C = (1+\pi^2/3)\sum_j \Delta_j$ the constant term. This holds for every $\Delta$, so choose the one that minimises it: differentiating, $-8k\ln n/\Delta^2 + n = 0$ gives $\Delta = \sqrt{8k\ln n/n}$, and substituting back gives $R_n \le 2\sqrt{8kn\ln n} + C = O(\sqrt{kn\log n})$. The interpretation is worth stating: the gap-dependent bound is sharper when the gaps are decent, while this one survives arms that are arbitrarily close together, at the price of a $\sqrt n$ rate rather than $\log n$. A problem with near-tied arms genuinely is harder, and no choice of bound hides that.`],

[4, R`The proof applies Hoeffding to $\bar X_{i,s_i}$ for fixed $s_i$. Explain carefully why it would be wrong to apply it directly to $\bar X_{i, T_i(t-1)}$, and construct a small example where an average over a stopping-time-many samples is biased.`,
  R`A sample size chosen by looking at the samples is not a fixed sample size.`,
  R`Hoeffding's inequality is a statement about the average of a <b>predetermined</b> number of independent samples. $T_i(t-1)$ is chosen by the algorithm on the basis of the rewards it has seen, so $\bar X_{i,T_i(t-1)}$ averages a reward-dependent number of samples, and the inequality simply does not cover it. That this matters is easy to show. Take a fair coin paying 0 or 1 and the rule: <i>keep flipping until the running average exceeds $1/2$, then stop</i>. By the recurrence of simple random walk this stops with probability 1, and at that moment the average is strictly above $1/2$ by construction, so $\mathbb{E}[\bar X_{T}] > 1/2 = \mu$ — the average over a stopping time is biased upward, even though every fixed-length average is unbiased. This is the "optional stopping" effect and it is exactly the trap the union bound in Lesson 8 avoids: by summing over every fixed $s_i$ and paying a $t^2$ factor, the proof only ever applies Hoeffding to honest fixed-length averages. Keep this example in mind for Unit 7, where the published tree-search proof was found to have assumed a concentration property that the dependent, non-stationary sequences inside a tree do not have.`]
] });
}
