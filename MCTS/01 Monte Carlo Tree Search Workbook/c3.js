{
COURSE.push({ id: 'c3', num: '3', title: 'The four phases', blurb: 'The algorithm itself: one iteration, step by step, until you can run it on paper.', lessons: [

{ id: 'l1', lv: 1, title: 'The loop in four steps', goal: 'Name the four phases of one MCTS iteration in order and say what each one costs.', b: [
 ['p', R`Monte Carlo Tree Search is a loop. Each turn of the loop is called an <b>iteration</b> or a <b>simulation</b>, and each one adds exactly one node to the tree. You run as many as your time allows and then answer.`],
 ['rule', 'One iteration', R`<b>1. Selection.</b> Start at the root. While the current node has every child already in the tree, move to the child with the best selection score. Stop when you reach a node with a child that is not in the tree yet, or a node with no children at all.<br>
<b>2. Expansion.</b> Add one of those missing children to the tree, with counters set to zero.<br>
<b>3. Simulation.</b> From the new node, finish the problem quickly and carelessly, and score the result.<br>
<b>4. Backpropagation.</b> Walk back up the path you came down, adding that score to every node on it.`],
 ['viz', 'm_phases', 'Step through all four. The highlighted path is the one this iteration is working on. Before you click to phase 4, say which nodes you expect to change.'],
 ['p', R`The cost of each phase is worth knowing, because it tells you where the time goes:`],
 ['p', R`<table class="t"><thead><tr><th>Phase</th><th>Cost</th><th>Touches</th></tr></thead><tbody>
<tr><td>Selection</td><td>one comparison of children per level, so $O(b \times \text{depth})$</td><td>nodes already in the tree</td></tr>
<tr><td>Expansion</td><td>one node allocated</td><td>one new node</td></tr>
<tr><td>Simulation</td><td>the length of a playout: usually the dominant cost</td><td>nothing stored</td></tr>
<tr><td>Backpropagation</td><td>$O(\text{depth})$ additions</td><td>the path, and nothing else</td></tr>
</tbody></table>`],
 ['p', R`Read the right-hand column again. One iteration touches <b>one path</b>, not the whole tree. That is why MCTS can run a million iterations on a tree with a million nodes: the per-iteration cost grows with the <i>depth</i> of the tree, which grows like a logarithm, not with its size.`],
 ['an', R`A gardener with one watering can. Each trip she walks down one path, waters the plant at the end, and notes on the way back which turnings led to healthy growth. She never surveys the whole garden. After a thousand trips the paths she has worn are the shape of what she learnt.`],
 ['trap', R`Expanding all the children of a node at once, because it “saves time”. It does the opposite. Adding $b$ children in one iteration gives each of them an infinite exploration bonus, so the next $b$ iterations are forced to visit them in turn regardless of what the first one found. Expanding one child per iteration keeps the decision about where to go next in the hands of the selection rule, which is the only part of the algorithm that knows anything.`],
 ['ck', { k: 'choice', q: R`After 10,000 iterations, how many nodes are in the tree?`, o: [
   [R`About 10,000, because each iteration adds exactly one.`, true, R`Yes. This is the simplest and most useful fact about the memory use of MCTS: nodes in the tree is iterations run, give or take the root and any node with no children left to add.`],
   [R`About $10{,}000 \times b$, because the expansion phase adds the children of the node it reaches, so each iteration contributes a whole fan of new nodes.`, false, R`Standard MCTS expands one child per iteration, not all of them. The variant that adds all children does exist, and it is why that variant runs out of memory so much sooner.`],
   [R`It depends on how deep the tree grew, which is decided by the problem and the exploration constant and cannot be predicted from the iteration count alone.`, false, R`The node count does not depend on the depth at all: one iteration, one node. The depth affects the <i>time</i> each iteration takes, not the number of nodes created.`]],
   hint: R`How many nodes does the expansion phase add?`,
   sol: R`Each iteration adds one node, so the tree holds about as many nodes as you have run iterations. This makes memory easy to plan: at roughly 50 bytes a node, ten million iterations needs about half a gigabyte.` }]
]},

{ id: 'l2', lv: 2, title: 'Selection: walking down on what you know', goal: 'Trace the selection phase and state the exact condition that stops the walk.', b: [
 ['p', R`Selection is the only phase that uses what the search has learnt, so it is the one that makes MCTS better than random sampling. It is also where almost all the variants differ.`],
 ['p', R`You stand at the root. You look at its children, compute a score for each, and move to the best. You repeat. The walk continues as long as you are at a node whose children are <b>all already in the tree</b> — such a node is called <b>fully expanded</b> — because only then do you have a score for every option.`],
 ['rule', 'The stopping condition', R`Walk down while the current node is fully expanded <b>and</b> has at least one child. Stop at the first node that is either:<br>• not fully expanded — it has a child nobody has tried, so go to the expansion phase; or<br>• <b>terminal</b> — the game is over, the molecule is bought, there are no children. Then there is nothing to expand and nothing to simulate: take the real outcome and go straight to backpropagation.`],
 ['p', R`The terminal case is easy to forget and it causes real bugs. A terminal node must not be given a rollout, because there is nothing to roll out; and it must not be marked “not fully expanded” for ever, because then the search will try to expand it on every visit and make no progress.`],
 ['an', R`Walking downhill in fog with a good map of where you have already been. At each junction you take the branch your notes like best. You stop at the first junction you have not fully charted, because from there your notes say nothing and you need to go and look.`],
 ['ex', 'Trace a selection walk', R`At the root with children A (12 visits, average 0.58), B (4 visits, average 0.71) and C (1 visit, average 0.00). Total visits 17, $c = 1.4$. Where does selection go first?`, [
   R`$\ln 17 = 2.833$.`,
   R`A: $0.58 + 1.4\sqrt{2.833/12} = 0.58 + 1.4(0.486) = 0.58 + 0.680 = 1.260$.`,
   R`B: $0.71 + 1.4\sqrt{2.833/4} = 0.71 + 1.4(0.841) = 0.71 + 1.178 = 1.888$.`,
   R`C: $0.00 + 1.4\sqrt{2.833/1} = 0.00 + 1.4(1.683) = 2.356$.`,
   R`C wins ✓ It has lost its only game, and the search goes there anyway, because one loss is not evidence. Note how the ordering reverses as visits accumulate: this is the algorithm refusing to be fooled by a small sample.`]],
 ['trap', R`Treating an unvisited child as having average 0 rather than an infinite score. If you give an unvisited child a score of $0 + c\sqrt{\ln t/0}$ in code, you divide by zero. Some implementations patch this by scoring unvisited children as $0$, which is a serious bug: a child that looks bad is then never tried at all, and the search silently becomes incomplete. The right answer is to handle untried children before the UCT comparison, by expanding them, which is what the stopping condition above does.`],
 ['ck', { k: 'choice', q: R`A node has 7 children, 5 of them in the tree. What does selection do when it arrives there?`, o: [
   [R`Stop, and hand over to the expansion phase to add one of the 2 missing children.`, true, R`Right. The node is not fully expanded, so there is an option with no score at all, and the algorithm always looks at that before comparing the ones it knows.`],
   [R`Compare the five children already in the tree and move to whichever has the best selection score, since those are the only ones with statistics to compare.`, false, R`That would ignore the 2 children that have never been tried, and if the search always did this it would never try them. Untried children come first.`],
   [R`Add both missing children so the node becomes fully expanded, then compare all seven on an equal footing.`, false, R`Expansion adds one child per iteration. Adding both would force the next iteration to visit the second one regardless of what the first revealed.`]],
   hint: R`Is the node fully expanded?`,
   sol: R`With 5 of 7 children in the tree the node is not fully expanded, so selection stops there and expansion adds one of the missing two. This is the rule that guarantees every child of every visited node is eventually tried at least once.` }]
]},

{ id: 'l3', lv: 2, title: 'Expansion: one node at a time', goal: 'Say what expansion stores and why only one child is added per iteration.', b: [
 ['p', R`Expansion is the shortest phase. Take one child that is not in the tree, put it in, and set its visit count and total to zero. That is all.`],
 ['p', R`The design question is which child, and the usual answer is “any, in a fixed or random order”, because at this point the search has no information to choose with. Random order is slightly safer than fixed order: a fixed order combined with an early cut-off means the children at the end of the list are systematically starved.`],
 ['rule', 'What a node stores', R`<b>$N$</b>: the number of iterations that have passed through this node.<br><b>$W$</b>: the sum of the rewards those iterations returned.<br><b>$Q = W/N$</b>: the average, which is the node's current value estimate.<br>plus the action that led here, a pointer to the parent, and the list of children not yet added.<br>Many implementations store $Q$ directly and update it with $Q \mathrel{+}= (r - Q)/N$, which avoids $W$ growing large.`],
 ['p', R`Notice how little this is. There is no model of the problem in a node, no features, no learned parameters. A node is a counter and a sum. Everything MCTS knows is in the <i>shape</i> of the tree and in those two numbers per node, which is why it ports to a new problem so easily.`],
 ['an', R`Expansion is pinning one new photograph to a wall of string and pins. You do not know yet whether it matters. You pin it because it is the first thing on that thread you have not looked at, and the string will tell you later whether the thread was worth following.`],
 ['trap', R`Forgetting to store, at the node, the list of children that have <b>not</b> been added. Without it you must regenerate the legal actions on every visit and compare them against the children present, which turns an $O(1)$ check into an $O(b)$ one at every level of every iteration. In a search doing a million iterations at depth 20 that is the difference between seconds and minutes.`],
 ['ck', { k: 'num', q: R`A node has been visited 40 times with total reward 26. One more iteration passes through and returns a reward of 1. What is the node's new average $Q$? Give 3 decimal places.`, a: 0.659,
   l: 'Q',
   hint: R`Update $N$ and $W$ first, then divide.`,
   sol: R`$N$ becomes 41 and $W$ becomes 27, so $Q = 27/41 = 0.6585$, which rounds to 0.659. Using the incremental form instead: $Q_{\text{old}} = 26/40 = 0.65$, and $0.65 + (1 - 0.65)/41 = 0.65 + 0.00854 = 0.6585$ ✓ The two forms agree, as they must.`,
   miss: [[0.65, R`That is the average <b>before</b> this iteration. Add the new reward to $W$ and 1 to $N$ first.`], [0.675, R`You have divided by the old $N$ of 40 rather than the new one of 41.`]] }]
]},

{ id: 'l4', lv: 2, title: 'Simulation: the cheap guess', goal: 'Choose a rollout policy for a problem and predict what the choice does to bias, variance and cost.', b: [
 ['p', R`From the new node, finish the problem. Quickly. Nothing you do here is stored, so it can be as crude as you like, and crude is usually the right choice because you will be doing it millions of times.`],
 ['p', R`The classic policy is “pick a legal action uniformly at random until the game ends”. Lesson 5 of Unit 1 explained why that is not as silly as it looks, and Unit 1's trap tree showed exactly when it is.`],
 ['rule', 'The rollout trade', R`A stronger rollout policy gives a <b>less biased</b> estimate of the true value, and a slower, more <b>correlated</b> one. Specifically:<br>• <b>Bias</b> falls: the estimate moves from "value under random play" towards "value under good play".<br>• <b>Cost</b> rises: fewer rollouts per second, so fewer iterations in the same time.<br>• <b>A new bias appears</b>: whatever systematic mistake the policy makes is repeated in every rollout, and averaging cannot remove it.<br>The third point is the one people forget, and it is why a stronger policy is sometimes a worse policy.`],
 ['p', R`That last effect is real and was documented in computer Go: policies that played visibly better in their own right made the search weaker. The reason is that a random policy's errors are <i>different each time</i>, so they average out, while a strong policy's errors are <i>the same each time</i>, so they do not. A biased estimate that is confidently wrong in one direction can be worse than a noisy one that is right on average.`],
 ['viz', 'm_var', 'Read how many rollouts are needed to resolve a gap of 0.05, then of 0.02. This is the price of noise, and it is what you pay to avoid the bias of a strong policy.'],
 ['ex', 'Is a stronger policy worth it?', R`Policy A is random, costs 1 unit per rollout, and gives estimates biased by 0.15. Policy B is heuristic, costs 8 units, and is biased by 0.04. You have 8,000 units of time and must separate two moves that differ by 0.05. Which policy can do it?`, [
   R`With policy A you get 8,000 rollouts, so 4,000 per move. The noise on the difference is $\sqrt{2(0.25)/4000} = 0.011$, which is comfortably below 0.05 ✓ but its bias is 0.15, three times the gap.`,
   R`With policy B you get 1,000 rollouts, so 500 per move. The noise is $\sqrt{2(0.25)/500} = 0.032$, below 0.05 but not comfortably.`,
   R`Bias only hurts if it differs between the two moves. If both moves are biased by the same amount, it cancels in the comparison and A wins on noise.`,
   R`If the bias is move-specific — which is exactly what happens when one move leads to positions the policy misplays — then A's 0.15 swamps the 0.05 gap and A cannot resolve it at any budget, while B can ✓ <b>The answer depends on whether the bias is shared, and that is a fact about your problem, not about the policies.</b>`]],
 ['trap', R`Spending a long time hand-tuning a rollout policy. It was the right thing to do in 2008 and it is now almost always the wrong thing. If you can write a policy good enough to help, you can usually train a network to score the position directly, which removes the rollout altogether and removes its variance with it. That is Unit 5, and it was worth several hundred Elo in Go.`],
 ['ck', { k: 'choice', q: R`You replace a uniform random rollout with one that avoids obviously losing moves. Search strength drops. What is the most likely explanation?`, o: [
   [R`The new policy makes the same systematic error in some positions every time, so the bias no longer averages away and some branches are mis-scored consistently.`, true, R`Yes, and this really was observed in strong Go programs. A policy's blind spots become the search's blind spots, and unlike noise they do not shrink with more iterations.`],
   [R`The new policy costs more per rollout, so the search completes fewer iterations in the same time and the estimates it produces are correspondingly noisier.`, false, R`This is a real cost and worth measuring, but “avoid obviously losing moves” is usually cheap, and a modest slowdown would reduce strength gradually rather than make it drop. A consistent bias is the better explanation for a drop.`],
   [R`Avoiding obviously losing moves raises the scores on both sides equally, so every position looks better than it is and the search becomes uniformly over-optimistic.`, false, R`If it affected both players equally it would largely cancel in the comparison between moves, which is all the search uses.`]],
   hint: R`Which kind of error does averaging remove, and which does it not?`,
   sol: R`Averaging removes noise, which is random and different each time. It does not remove bias, which is systematic and the same each time. A stronger playout policy trades noise for bias, and if that bias is not the same across the moves being compared, the search is consistently misled no matter how many iterations it runs.` }]
]},

{ id: 'l5', lv: 2, title: 'Backpropagation: paying it up the path', goal: 'Update a path correctly, and explain why the parent\'s average is not the average of its children.', b: [
 ['p', R`The rollout returned a number. Now walk back up the path you came down, and at every node on it add 1 to $N$ and the reward to $W$. Nothing off the path changes.`],
 ['p', R`There is a subtlety here that is worth a lesson of its own. The average at a node is <b>not</b> the average of its children's averages. It is the average over the rollouts that passed through it, and those rollouts are distributed over the children very unevenly, because the selection rule put them there.`],
 ['rule', 'Backpropagation', R`For every node $v$ on the path from the new node up to the root:
$$N(v) \mathrel{+}= 1, \qquad W(v) \mathrel{+}= r.$$
Therefore $Q(v) = W(v)/N(v)$ is a <b>visit-weighted</b> average of the subtree below $v$:
$$Q(v) \;=\; \frac{\sum_{u \in \text{children}(v)} N(u)\,Q(u) \;+\; (\text{rollouts that stopped at } v)}{N(v)}.$$`],
 ['p', R`This is the mechanism from Unit 1, Lesson 7, written down. The weights $N(u)$ are chosen by the search, and the search puts its visits on good children, so $Q(v)$ drifts towards the value of the <i>best</i> child as the search runs. A plain average over children would be stuck at the random-play value for ever. The weighting is what converts one into the other.`],
 ['ex', 'A parent that is better than its average child', R`Node P has two children: X with 900 visits averaging 0.80, and Y with 100 visits averaging 0.20. What is $Q(P)$, and what is the unweighted average of the children?`, [
   R`Visit-weighted: $Q(P) = (900 \times 0.80 + 100 \times 0.20)/1000 = (720 + 20)/1000 = 0.74$.`,
   R`Unweighted average of children: $(0.80 + 0.20)/2 = 0.50$.`,
   R`The difference is large, and it is not an error in either number: they answer different questions.`,
   R`Check which one the search needs: P's parent wants to know "what will happen if I go to P?", and what will happen is that the search will mostly go to X ✓ so 0.74 is the honest answer and 0.50 is not.`]],
 ['an', R`A road is rated by the journeys people actually take along it, not by averaging its turnings. A road with one excellent exit and nine dead ends is a good road, because drivers take the exit.`],
 ['trap', R`Updating only the leaf and the root, or recomputing a node's value as the mean of its children. The first starves the middle of the tree of statistics, so selection at depth 3 has nothing to work with. The second throws away the visit weighting and reintroduces exactly the flat Monte Carlo bias that the tree exists to remove.`],
 ['ck', { k: 'num', q: R`Node P has three children: X with 600 visits averaging 0.70, Y with 300 visits averaging 0.40, Z with 100 visits averaging 0.10. No rollouts stopped at P itself. What is $Q(P)$? Give 2 decimal places.`, a: 0.55,
   l: 'Q(P)',
   hint: R`Weight each child's average by its visit count, then divide by the total visits.`,
   sol: R`$(600 \times 0.70 + 300 \times 0.40 + 100 \times 0.10)/1000 = (420 + 120 + 10)/1000 = 550/1000 = 0.55$.`,
   miss: [[0.4, R`That is the unweighted average of 0.70, 0.40 and 0.10. The parent's value weights each child by how often the search actually went there.`], [0.7, R`That is the best child's average. Backpropagation stores the visit-weighted mean, not the maximum.`]] }]
]},

{ id: 'l6', lv: 2, title: 'One iteration by hand', goal: 'Run a complete MCTS iteration on paper, from the root to the updated counters.', b: [
 ['p', R`Time to do one properly. Everything below is arithmetic you can check, and if you can follow it you can implement the algorithm.`],
 ['p', R`The tree so far: the root has 33 visits. Its children are A (19 visits, 15 wins), B (6 visits, 2 wins) and C (8 visits, 4 wins). Below A, only child A1 is in the tree, with 18 visits and 14 wins; A2 has never been tried. Use $c = 0.7$, a realistic tuned value.`],
 ['viz', 'm_code', 'Step through the code. The variables panel shows what changes at each line; match it against the arithmetic below.'],
 ['ex', 'The full iteration', R`Run one iteration on the tree above.`, [
   R`<b>Selection, step 1.</b> The root is fully expanded, so score its children using the root's visit count, $\ln 33 = 3.497$.<br>A: $15/19 + 0.7\sqrt{3.497/19} = 0.789 + 0.7(0.429) = 0.789 + 0.300 = 1.090$.<br>B: $2/6 + 0.7\sqrt{3.497/6} = 0.333 + 0.7(0.763) = 0.333 + 0.534 = 0.868$.<br>C: $4/8 + 0.7\sqrt{3.497/8} = 0.500 + 0.7(0.661) = 0.500 + 0.463 = 0.963$.<br>A has the highest score, so move to <b>A</b>. Note that B and C both have better bonuses than A and still lose: with 19 visits behind it, A's average has earned the right to be believed.`,
   R`<b>Selection, step 2.</b> A has two children and only A1 is in the tree, so A is <b>not</b> fully expanded. The walk stops here.`,
   R`<b>Expansion.</b> Add A2 with $N = 0$, $W = 0$. The path is now root → A → A2.`,
   R`<b>Simulation.</b> Play at random from A2 to the end. Say it wins, so $r = 1$.`,
   R`<b>Backpropagation.</b> Add to every node on the path:<br>A2: $N = 1$, $W = 1$, $Q = 1.000$.<br>A: $N = 20$, $W = 16$, $Q = 0.800$.<br>root: $N = 34$, $W = 22$, $Q = 0.647$.<br>Check: A's new $Q$ of $16/20 = 0.800$ is above its old $15/19 = 0.789$ ✓ as it must be after a win, and B and C are untouched ✓`]],
 ['p', R`Two things to take from that trace. First, the only node created was A2: one iteration, one node. Second, the iteration touched four nodes in total out of however many the tree contains. That is the whole efficiency story.`],
 ['trap', R`Incrementing the root's visit count twice, once at the start of the iteration and once during backpropagation. It is a common bug and it is nearly invisible: the search still works, but every exploration bonus is computed from a $t$ that is too large by a factor of two, so the search explores more than you configured it to. Count the root exactly once, in backpropagation, along with everything else on the path.`],
 ['ck', { k: 'num', q: R`Continuing the trace above, a second iteration goes root → A → A1 and loses ($r = 0$). What is $Q(A)$ afterwards? Give 3 decimal places.`, a: 0.762,
   l: 'Q(A)',
   hint: R`After the first iteration A had $N = 20$, $W = 16$. Apply one more visit with reward 0.`,
   sol: R`$N$ becomes 21 and $W$ stays at 16, so $Q(A) = 16/21 = 0.7619$, which rounds to 0.762. With 20 visits behind it, one loss moves the estimate by less than 0.04 — compare that with the trace above, where A2's single win set its estimate to 1.000. This is the exploration bonus's job made visible: it is large exactly where one result can still swing the average.`,
   miss: [[0.8, R`That is $Q(A)$ before this iteration. A visit with reward 0 raises $N$ without raising $W$.`], [0.727, R`You have raised $N$ by two rather than one, or counted the root's visit as well.`]] }]
]},

{ id: 'l7', lv: 2, title: 'UCT is UCB1 in every node', goal: 'Write the UCT rule and say exactly what is borrowed from the bandit analysis and what is not.', b: [
 ['p', R`Unit 2 built a rule for choosing among arms. Selection needs a rule for choosing among children. Putting the first into the second gives the algorithm its usual name.`],
 ['rule', 'UCT: Upper Confidence bounds applied to Trees', R`At a fully expanded node $v$, select the child $u$ maximising
$$\frac{W(u)}{N(u)} \;+\; c\sqrt{\frac{\ln N(v)}{N(u)}}$$
Note the numerator: it is $\ln$ of the <b>parent's</b> visit count, not the total iterations of the whole search. Each node runs its own private bandit problem over its own children, with its own clock.`],
 ['p', R`Kocsis and Szepesvári introduced this in 2006, and it is the single step that turned Monte Carlo search from a curiosity into the method that won at Go. It is also, as presented, a leap of faith: UCB1's guarantees were proved for a stationary bandit, and a node in a tree is not one. Unit 7 is about how large that leap turned out to be.`],
 ['h', 'What is borrowed, and what is not'],
 ['p', R`<table class="t"><thead><tr><th>UCB1 assumes</th><th>A tree node gives you</th></tr></thead><tbody>
<tr><td>Rewards from arm $i$ are independent</td><td>Consecutive rollouts share tree structure and policy, so they are <b>dependent</b></td></tr>
<tr><td>Rewards from arm $i$ have a fixed mean $\mu_i$</td><td>The mean <b>drifts upward</b> as the subtree under the child improves</td></tr>
<tr><td>Rewards lie in $[0,1]$</td><td>True, if you normalise, and you must</td></tr>
<tr><td>You want low cumulative regret</td><td>At the root you want to <b>name the best move once</b>, which is a different objective</td></tr>
</tbody></table>`],
 ['p', R`Three of those four are violated. The algorithm works anyway, extremely well, on a very wide range of problems. Both halves of that sentence are true and you should hold them at the same time: it is an excellent heuristic whose theoretical backing is much thinner than its reputation suggests.`],
 ['viz', 'm_tree', 'Set c to 0 and run: the search becomes greedy and commits early. Now set c to 2 and restart: visits spread almost evenly. Find a value in between where the trap tree is solved fastest.'],
 ['an', R`UCT is a committee of managers, one per node, each running their own small budget with the same policy, each reporting a weighted average upwards. Nobody has the whole picture, and the structure does the thinking.`],
 ['trap', R`Using the global iteration count in place of the parent's visit count. On the root they are the same, which is why the bug survives testing, but deeper in the tree the global count is enormously larger, so the bonus is inflated everywhere below the root and the search explores far too widely at depth.`],
 ['ck', { k: 'num', q: R`A node has 50 visits. Its child has 9 visits and 6 wins. With $c = 1.4$, what is the child's UCT score? Give 2 decimal places.`, a: 1.59,
   l: 'score',
   hint: R`$\ln 50 = 3.912$. Average first, then the bonus with the parent's count on top. Give 2 decimal places.`,
   sol: R`Average $= 6/9 = 0.6667$. Bonus $= 1.4\sqrt{3.9120/9} = 1.4\sqrt{0.43467} = 1.4(0.65930) = 0.92302$. Score $= 0.66667 + 0.92302 = 1.5897$, which rounds to 1.59.`,
   miss: [[0.67, R`That is the average only. UCT adds the exploration bonus to it.`], [1.36, R`You have used $\ln 9$, the child's own count, on top. UCT uses the parent's count, $\ln 50$.`]] }]
]},

{ id: 'l8', lv: 3, title: 'Whose win is it anyway?', goal: 'Handle two-player games correctly by flipping the value at each level, and recognise the bug when it is absent.', b: [
 ['p', R`Everything so far has quietly assumed one player, trying to make a number large. Two-player games break that assumption, and the resulting bug is the most common serious error in hand-written MCTS.`],
 ['p', R`The rollout returns “white won”. Walk up the path. At a node where it is white's turn, that is good news. At the node above it, where it is black's turn, the same fact is bad news. A single number added uniformly up the path is therefore wrong at every other level.`],
 ['rule', 'Two conventions, both correct', R`<b>Flip on the way up.</b> Store each node's value from the point of view of the player to move at that node, and negate the reward at each step of the backpropagation: $r \leftarrow 1 - r$ for a reward in $[0,1]$, or $r \leftarrow -r$ for one in $[-1,1]$.<br>
<b>Store the mover.</b> Record at each node whose turn it is, and when selecting a child, use $Q$ or $1 - Q$ according to whether that child's mover matches the current one.<br>
Pick one and apply it everywhere. The first is less code and is what AlphaZero-style implementations use; the second survives games where the turn order is not strictly alternating, such as games with passes or multiple moves in a row.`],
 ['p', R`The symptom of getting this wrong is distinctive, so it is worth knowing by sight. The search plays reasonable moves at the root and catastrophic ones two plies down, because it is choosing the opponent's <b>best</b> reply as though it were its own. It also looks fine in any test where you only check the root move on simple positions, which is why the bug reaches production.`],
 ['ex', 'Backing up a win correctly', R`A rollout from a node where it is black's turn returns “white wins”, so $r = 1$ for white. The path is root (white to move) → A (black to move) → A2 (white to move). Update, using the flip convention with values stored for the player to move.`, [
   R`At A2 it is white's turn and white won, so from A2's point of view the reward is 1. $N(A2) = 1$, $W(A2) = 1$.`,
   R`Moving up to A, flip: from A's point of view, where black is to move, the reward is $1 - 1 = 0$. $N(A)$ rises by 1 and $W(A)$ by 0.`,
   R`Moving up to the root, flip again: $1 - 0 = 1$. $N(\text{root})$ rises by 1 and $W(\text{root})$ by 1.`,
   R`Check the pattern: root and A2 both have white to move and both got $+1$; A has black to move and got $+0$ ✓ The flip alternates exactly with the turn.`]],
 ['trap', R`Flipping the sign but forgetting that the <b>exploration bonus is never flipped</b>. The bonus measures uncertainty, which belongs to nobody. Negating the whole UCT score rather than just the value term makes the bonus push the search towards nodes it has already explored, which is the opposite of what it is for.`],
 ['ck', { k: 'choice', q: R`An MCTS chess engine plays sensibly at the root but repeatedly walks into a capture two moves ahead. Searching more iterations makes it worse. What should you check first?`, o: [
   [R`Whether the value is being flipped during backpropagation, since the search is selecting the opponent's best reply as if it were its own.`, true, R`Yes. "Worse with more iterations" is the signature: the search is optimising the opponent's position with increasing skill. Check the sign convention before anything else.`],
   [R`Whether the exploration constant is too small, since a search that commits to one narrow line early will walk into tactics it never looked at.`, false, R`Too small a constant makes the search narrow and sometimes shallow, but it would not make the engine prefer losing a piece, and more iterations would help rather than hurt.`],
   [R`Whether the rollout policy is too weak to notice a capture two moves ahead, so the positions after the blunder are scored as though nothing had happened.`, false, R`A weak rollout policy gives noisy estimates that improve with more iterations. The fact that more iterations make it worse points at a systematic sign error, not noise.`]],
   hint: R`What would make a search get worse as it gets more information?`,
   sol: R`If the value is not flipped for the opponent, then at the opponent's nodes the search maximises the reward for <i>you</i>, which means it assumes your opponent will help you. More iterations make it better at finding the opponent's most helpful reply, so playing strength falls as the search grows. Getting worse with more search almost always means a sign error, not a tuning problem.` }]
]},

{ id: 'l9', lv: 3, title: 'Which move do you actually play?', goal: 'Choose between the four final-move rules and justify the usual choice.', b: [
 ['p', R`The clock stops. The tree holds counts and averages for each root child. Which one do you play? There is more than one defensible answer, and the standard choice is not the obvious one.`],
 ['rule', 'The four rules', R`<b>Max child</b>: highest average $Q$. Obvious, and wrong: a child visited twice with two wins has $Q = 1$.<br>
<b>Robust child</b>: highest visit count $N$. <b>This is the standard choice.</b><br>
<b>Max-robust child</b>: highest in both. If no child has both, keep searching until one does.<br>
<b>Secure child</b>: highest $Q - A/\sqrt{N}$ for some constant $A$ — a <i>lower</i> confidence bound, which is optimism reversed.`],
 ['p', R`Why visit count rather than value? Because the visit count is the statistic the search has actually been optimising, and it is far more stable. A high $Q$ on few visits is noise; a high $N$ means the selection rule kept choosing that child while its bonus shrank, which can only happen if its value stayed high. The visit count is a <b>summary of the search's whole history</b>, and the average is a summary of one number.`],
 ['p', R`There is also a neat consistency argument. The selection rule visits a child more when its upper bound is higher. If child X ends with more visits than child Y, then for most of the search X's upper bound exceeded Y's, which is a much stronger statement than X's current average exceeding Y's.`],
 ['ex', 'When the two rules disagree', R`The root's children after 10,000 iterations: P has 6,200 visits and $Q = 0.61$; R has 180 visits and $Q = 0.72$. Which move, and why?`, [
   R`Max child says R, because $0.72 > 0.61$.`,
   R`Robust child says P, because $6200 > 180$.`,
   R`Consider what 180 visits means. The search gave R a bonus, looked, and stopped coming back: R's average fell from whatever drew the search in, or P's stayed higher.`,
   R`Standard error on R's average is about $\sqrt{0.72 \times 0.28/180} = 0.033$, against 0.006 for P ✓ and more importantly, the visit counts say the search itself preferred P throughout. Play P.`]],
 ['p', R`There is one case where disagreement is a warning rather than a decision: if the most-visited child and the highest-value child differ <b>and</b> both have many visits, the search has genuinely not resolved the position. In a game with a clock, that is the moment to spend more time rather than to pick.`],
 ['an', R`A restaurant with one five-star review is not better than one with four hundred reviews averaging four stars. The count is part of the evidence, not a footnote to it.`],
 ['trap', R`Using max child because it “uses the values we worked so hard to compute”. This is how a search throws away a won position on the last move: some barely-explored child got lucky in three rollouts, posts $Q = 1.0$, and gets played. If you want to use values, use the secure child rule, which subtracts a penalty for uncertainty instead of ignoring it.`],
 ['ck', { k: 'choice', q: R`After 50,000 iterations the root's best child by visits has $N = 20{,}000$, $Q = 0.55$, and another child has $N = 19{,}500$, $Q = 0.56$. What is the right response?`, o: [
   [R`The position is unresolved: both are heavily explored and nearly equal, so if time allows, search more rather than choosing.`, true, R`Right. Near-equal counts at high counts is not a tie-break problem, it is the search telling you it cannot separate them. Either spend more time or accept that the choice barely matters.`],
   [R`Play the child with $Q = 0.56$: with 19,500 visits behind it the average is reliable, so the higher value should decide.`, false, R`It is reliable, and so is the other one, and they differ by 0.01 with a standard error of about 0.004 each. This is a real tie, not a reason to prefer one.`],
   [R`Play the child with 20,000 visits, since the robust child rule is the standard choice and it breaks the tie cleanly in its favour.`, false, R`Defensible as a tie-break, and it is what a tournament engine would do with no time left. But reporting it as a decision hides the fact that the search found no difference.`]],
   hint: R`Are these two children distinguishable, given their counts?`,
   sol: R`Both children have tens of thousands of visits and averages 0.01 apart, with standard errors near 0.004. The search has spent half its budget on each and cannot tell them apart. The informative response is "these are equivalent as far as this search can see", and the useful action is more search, not a sharper tie-break rule.` }]
]},

{ id: 'l10', lv: 3, title: 'Reading a tree like a doctor', goal: 'Diagnose a misbehaving search from its visit counts and depth alone.', b: [
 ['p', R`A search that is working looks a particular way, and so does each common way of being broken. Learning to read the shape saves hours of guessing.`],
 ['p', R`<table class="t"><thead><tr><th>What you see</th><th>Most likely cause</th><th>What to check</th></tr></thead><tbody>
<tr><td>Visits almost equal across root children</td><td>$c$ too large, or rewards not normalised</td><td>Print the spread of $Q$ against the size of the bonus</td></tr>
<tr><td>One child has 99 per cent of visits from iteration 50</td><td>$c$ too small</td><td>Raise $c$; check the search can still escape the trap tree</td></tr>
<tr><td>Tree is deep but every node has 1 or 2 visits</td><td>Branching factor too large for the budget</td><td>Progressive widening, or a prior — Units 4 and 5</td></tr>
<tr><td>Every rollout returns the same value</td><td>Sparse reward</td><td>Reshape the reward, or use a learned value</td></tr>
<tr><td>Strength falls as iterations rise</td><td>Sign error in backpropagation</td><td>The flip convention — Lesson 8</td></tr>
<tr><td>Root preference flips every few hundred iterations, late</td><td>Two genuinely equal moves, or $c$ too large</td><td>Compare the $Q$ gap with the standard error</td></tr>
<tr><td>Depth never exceeds 2 or 3</td><td>Expanding all children at once, or an enormous branching factor</td><td>Count nodes against iterations: they should be about equal</td></tr>
</tbody></table>`],
 ['viz', 'm_asym', 'Compare how a fixed budget is spent. Then set the branching factor to 12 and watch the depth breadth-first can reach collapse while MCTS holds up.'],
 ['p', R`The most useful single diagnostic is the cheapest: <b>print the number of nodes and the number of iterations</b>. They should be nearly equal. If nodes are much higher, you are expanding more than one child per iteration. If much lower, you are failing to expand, usually because of a bug in the “fully expanded” test or because every selection is landing on a terminal node.`],
 ['p', R`The second most useful is to <b>print the root's children as a table</b>: action, $N$, $Q$, and the bonus, every thousand iterations. Almost every problem in the table above is visible in that output within a few seconds of looking at it.`],
 ['trap', R`Tuning $c$ before checking the reward scale. They look like the same knob and they are not. If rewards are not in $[0,1]$, no value of $c$ is right, because the correct value changes with the range of values currently in the tree. Normalise first, then tune. Searching for a magic constant on an unnormalised reward is a day you will not get back.`],
 ['ck', { k: 'choice', q: R`A search reports 100,000 iterations and 312,000 nodes. What is wrong?`, o: [
   [R`More than one child is being expanded per iteration, so memory is being spent on children the selection rule never asked for.`, true, R`Right. Roughly three nodes per iteration means the code adds about three children each time, most likely all children of the expanded node. Each gets an infinite bonus and must then be visited, so the search is forced into round-robin behaviour it did not choose.`],
   [R`Nodes are being created during the rollout phase, so every simulated move leaves a node behind instead of being discarded.`, false, R`Possible in principle, and it would be a serious bug, but it would usually produce far more than three nodes per iteration, since a rollout is dozens of moves long.`],
   [R`Nothing is wrong: as the tree deepens each iteration passes through more nodes, so the stored node count naturally outgrows the iteration count.`, false, R`It does not. Each iteration adds exactly one node in standard MCTS, regardless of depth. Equality between the two counts is the thing to expect.`]],
   hint: R`How many nodes should one iteration add?`,
   sol: R`One iteration adds one node, so 100,000 iterations should give about 100,000 nodes. Three times that means the expansion phase is adding several children at once — almost always a loop over all legal actions where there should be a single pick. The consequence is not just memory: every newly added child has an infinite exploration bonus and must be visited before any of its siblings can be compared, so the search is pushed into breadth-first behaviour.` }]
]}],

practice: [
[1, R`List the four phases in order, and say which one stores nothing.`,
  R`One of them is deliberately throwaway.`,
  R`Selection, expansion, simulation, backpropagation. Simulation stores nothing: the rollout's moves are discarded and only its final score survives, which is why the rollout can be as crude and fast as you like.`],

[1, R`A node has $N = 24$ and $W = 15$. An iteration passes through and returns 0. Give the new $Q$ to three decimals.`,
  R`Raise $N$ by one; $W$ is unchanged by a reward of 0.`,
  R`$Q = 15/25 = 0.600$. The estimate fell from $15/24 = 0.625$.`],

[2, R`A parent has 400 visits. Child X has 350 visits averaging 0.62; child Y has 50 averaging 0.30. Compute the parent's $Q$, then say what the parent's $Q$ would be if the search had split visits evenly instead.`,
  R`Weight by visits in both cases.`,
  R`As it is: $(350 \times 0.62 + 50 \times 0.30)/400 = (217 + 15)/400 = 0.58$. With an even split of 200 each: $(200 \times 0.62 + 200 \times 0.30)/400 = (124 + 60)/400 = 0.46$. The uneven split reports a higher value, and it is the honest one, because the search really will keep going to X. This is the whole mechanism by which a tree escapes the random-play value.`],

[2, R`With $c = 1.4$ and a parent visited 200 times, compute the UCT score of a child with 25 visits and 13 wins, and of a child with 3 visits and 3 wins. Which is selected?`,
  R`$\ln 200 = 5.298$.`,
  R`First child: $13/25 = 0.52$, bonus $= 1.4\sqrt{5.298/25} = 1.4(0.4604) = 0.6445$, score $1.1645$. Second: $3/3 = 1.00$, bonus $= 1.4\sqrt{5.298/3} = 1.4(1.3290) = 1.8606$, score $2.8606$. The second is selected, by a wide margin: three wins out of three is both a high average and almost no information, so both terms point the same way.`],

[2, R`Explain why MCTS uses the parent's visit count in the bonus rather than the total number of iterations, and describe what you would see if you used the total.`,
  R`What is the relationship between the two numbers deep in the tree?`,
  R`Each node is its own bandit problem over its own children, and the relevant clock is how many decisions <i>that node</i> has made, which is its visit count. The total iteration count is vastly larger deep in the tree: a node at depth 8 with 40 visits might sit in a search of a million iterations, so $\ln(10^6) = 13.8$ against $\ln 40 = 3.7$, inflating every bonus below the root by a factor of about 1.9. You would see a search that behaves sensibly at the root and explores far too widely at depth, producing a broad shallow tree that never follows any line to a conclusion.`],

[3, R`An engine stores values from the point of view of the player to move and negates on backup. A contributor adds a transposition table that returns a stored node when the same position is reached by a different move order. What new bug becomes possible, and how would you prevent it?`,
  R`What must be identical for two positions to share a node?`,
  R`If two paths reach the same position with <b>different players to move</b> — possible in games with passes, or if the position key omits the side to move — then a node's stored value is interpreted with the wrong sign by one of them, reintroducing the sign bug through the back door and only on transpositions, which makes it very hard to find. Prevention: include the side to move in the position key, so positions differing only in whose turn it is are never shared. The same applies to any state not captured by the board: castling rights, en passant, and repetition counts all belong in the key, and omitting them produces rare, irreproducible errors.`],

[3, R`You have 1 second and a rollout takes 10 microseconds, giving about 100,000 iterations. Your branching factor at the root is 300. Work out roughly how many visits each root child can get, and what that implies about the final-move rule.`,
  R`Divide, then compare with the standard error.`,
  R`If visits were spread evenly, each child would get about 333, but a working search concentrates them, so most children get a handful and a few get thousands. For a child with 333 visits the standard error on $Q$ is about $\sqrt{0.25/333} = 0.027$. So differences in $Q$ below roughly 0.05 between moderately visited children are not real. This argues strongly for the robust child rule: among children with few hundred visits, the averages are not separable, while the visit counts encode the whole history of which ones the search kept returning to. It also says that 100,000 iterations is thin for a branching factor of 300, and that a prior to cut the 300 down is worth more than a faster rollout.`],

[3, R`Describe a test that would catch a backpropagation sign error, and explain why ordinary unit tests on the root move usually miss it.`,
  R`What kind of position is sensitive to the sign two plies down?`,
  R`Construct a position where the correct move is a quiet one and a tempting move loses material to a single forced reply two plies ahead — a one-move trap. With a correct sign, more iterations converge on the quiet move; with an inverted sign, the search increasingly <b>prefers</b> the trap, because it scores the opponent's refutation as a gain. The test is therefore not "does it find the right move" but "does the right move's share of visits <b>increase monotonically</b> with iteration count": plot root visit shares at 1,000, 10,000 and 100,000 iterations and require the correct move's share to rise. Ordinary root-move tests miss the bug because at low iteration counts the search is dominated by the exploration bonus and often still picks correctly by luck, and because on simple positions every move at depth 2 is fine, so the sign never matters.`],

[4, R`Prove that in standard MCTS the number of nodes in the tree after $n$ iterations is at most $n + 1$, and characterise exactly when it is strictly less.`,
  R`Account for every iteration, including the ones that expand nothing.`,
  R`The tree starts with the root, so one node. Each iteration adds at most one node, in the expansion phase, giving at most $n + 1$ after $n$ iterations. An iteration adds <b>no</b> node exactly when selection terminates at a node with no children to add — that is, at a terminal node — because then the algorithm goes straight from selection to backpropagation. Hence the node count is exactly $n + 1 - T$, where $T$ is the number of iterations whose selection walk ended at a terminal node. Two consequences are worth drawing. First, in a game where terminal positions are common near the leaves, the node count drifts below the iteration count as the search matures, and a widening gap between the two is a measure of how often the search is reaching resolved positions — a useful progress signal and not a bug. Second, memory is bounded by $n + 1$ regardless of branching factor or depth, which is the property that makes MCTS deployable: you can size the node pool from the iteration budget alone, with no knowledge of the problem's shape.`],

[4, R`A colleague proposes backing up the <b>maximum</b> of the children's values instead of the visit-weighted average, arguing that it converges to the true minimax value. Analyse this: is the convergence claim right, and what goes wrong in practice?`,
  R`Think about what the maximum of noisy estimates does in expectation.`,
  R`The convergence claim is right in the limit and wrong everywhere before it. In the limit, if every child's estimate converges to its true value, the maximum of the children converges to the maximum of the true values, which is the minimax value: so max-backup is consistent. The problem is bias at finite samples. For independent noisy estimates $\hat{v}_i$ of equal true value $v$, $\mathbb{E}[\max_i \hat{v}_i] > v$, and the gap grows with the number of children and with the noise: this is the <b>maximisation bias</b> familiar from Q-learning. So every node overestimates, and the overestimate compounds up the tree, since a parent takes a maximum over children that are themselves already inflated. The practical symptoms are a search that is wildly optimistic about deep lines, that prefers branches with many children over branches with few, and whose root value climbs steadily with iteration count instead of settling. The average backup is biased too, but <i>downwards</i> and in a self-correcting way: it reports the value of the search's current policy, which improves as the search runs. Practical compromises exist — mixing average and maximum with a weight that grows with visit count, or taking the maximum only over children with enough visits to be trustworthy — and they are worth trying, but plain max-backup on a large branching factor is reliably worse than plain average-backup.`]
] });
}
