{
COURSE.push({
  id: 'c4', num: '4', title: 'Tiny Recursive Model: think again', blurb: 'One small network, used again and again on its own notes. What it stores, what it learns, and what the results prove.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A small rule, used many times', goal: 'See how repetition solves what one use cannot.', b: [
 ['p', R`A maze with 49 free cells. You want to know whether the goal can be reached. Here is a very small rule: “A free cell is reached if one of its neighbours is reached.”`],
 ['p', R`Used once, it colours only the cells next to the start. Used again on its <b>own result</b>, it goes one step further. The rule never changes. Only the state changes.`],
 ['viz', 'flood', 'Move the slider. The goal is reached after 28 passes of the same rule.'],
 ['ex', 'A fixed number of layers is not enough', R`Compare with a network that has 6 separate layers, each of which looks one cell further.`, [
   R`After 6 layers information has travelled at most 6 cells.`,
   R`The goal lies 28 steps away. No choice of weights can help.`,
   R`Option 1: 28 different layers, 28 sets of weights. Option 2: <b>one</b> layer, used 28 times.`]],
 ['rule', 'Recursion', R`<b>Recursion</b> here means: a network receives its own earlier output as input again. The depth of the calculation grows, the number of weights stays the same.`],
 ['an', R`Long division by hand. You know only a few rules, but you use them line after line until the result is there.`],
 ['trap', R`Believing that this makes every task solvable. The rule must fit. A wrong rule used 1,000 times stays wrong.`],
 ['ck', { k: 'num', q: R`In another maze the goal is 17 steps away. How many passes of the rule are needed?`, a: 17, l: 'passes',
   hint: R`One step per pass.`, sol: R`17.` }]
]},
{ id: 'l2', lv: 1, title: 'Two notebooks: answer and working', goal: 'Follow the states y and z through one round.', b: [
 ['p', R`The <b>Tiny Recursive Model</b> (TRM, 2025) works with three things: <ul><li>$x$: the question. It never changes.</li><li>$y$: the current <b>answer</b>.</li><li>$z$: the <b>working notes</b>.</li></ul>`],
 ['rule', 'One round', R`First improve the notes $n$ times: $z\leftarrow F(z+y+x)$. Then improve the answer once: $y\leftarrow F(y+z)$. Both use the <b>same</b> network $F$.`],
 ['ex', 'A miniature version with numbers', R`Let $F$ simply be “halve it”. $x=1$, start $y=z=0$, $n=2$.`, [
   R`Notes 1: $z = 0.5\,(0+0+1) = 0.5$.`,
   R`Notes 2: $z = 0.5\,(0.5+0+1) = 0.75$.`,
   R`Answer: $y = 0.5\,(0+0.75) = 0.375$. End of round 1, three calls.`,
   R`Round 2 begins with the stored values: $z = 0.5\,(0.75+0.375+1) = 1.0625$, and so on.`]],
 ['p', R`How does the network know which of the two jobs it has? By the input: if $x$ is part of the sum, it is about the notes; if $x$ is missing, about the answer.`],
 ['an', R`Solving a sudoku with a pencil. The puzzle is printed (x), the rough notes are in the margin (z), and the current solution is in the grid (y).`],
 ['trap', R`Thinking of the miniature as a real TRM. “Halve it” has learned nothing. It shows only the <b>order</b> of the calculations. In the real model $y$ and $z$ are large arrays and $F$ is a small network.`],
 ['ck', { k: 'num', q: R`Same rule “halve it”, $x=1$, start $y=z=0$, but $n=1$. What is $y$ after round 1?`, a: 0.25,
   hint: R`One update of z, then y.`, sol: R`$z=0.5$, $y=0.5\,(0+0.5) = 0.25$.`, miss: [[0.5, R`That is z. The answer update is still missing.`], [0.375, R`That is with two updates of the notes.`]] }]
]},
{ id: 'l3', lv: 2, title: 'More thinking per round: n = 4', goal: 'Count calls and stored weights after a change.', b: [
 ['p', R`The course program uses $n=2$ and 3 rounds. It makes 9 calls, stores one number, and gives $y = 0.375,\ 0.7969,\ 1.2246$. Now set $n=4$. Predict: number of calls? Number of stored values? Is the answer better?`],
 ['ex', 'Your prediction', R`Three rounds with 4 + 1 calls.`, [
   R`Calls: $3\times(4+1) = 15$.`,
   R`Stored: still <b>1</b>. The same number 0.5 is used 15 times instead of 9.`,
   R`Values: $y = 0.4688,\ 0.9521,\ 1.4360$. Different, not “better”: nothing here says what the right answer would be.`]],
 ['viz', 'trm', 'Change n and the rounds. The number of stored values never moves.'],
 ['rule', 'Counting', R`Calls $=T\,(n+1)$ with $T$ rounds. Weights: independent of $n$ and $T$. Calculation time: proportional to the calls.`],
 ['trap', R`“More calls, so a larger model.” Size (weights) and effort (calls) are two different things. A small model can be slow.`],
 ['an', R`Reading the same page fifteen times does not make the book thicker.`],
 ['ck', { k: 'num', q: R`$n=6$, $T=3$. How many calls of the network?`, a: 21, l: 'calls',
   hint: R`Per round six for the notes and one for the answer.`, sol: R`$3\times7 = 21$.`, miss: [[18, R`The three answer updates are missing.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Repeating is not improving', goal: 'Explain why recursion can settle, drift or explode.', b: [
 ['p', R`What happens if you repeat a rule for a long time? That depends on the rule.`],
 ['ex', 'Three halving rules', R`Change only the stored factor. 50 rounds with $n=2$.`, [
   R`Factor 0.4: $y$ settles at $0.8$ and stays there. More rounds change nothing.`,
   R`Factor 0.5: never settles, and rises by almost the same amount each round.`,
   R`Factor 0.6: after 50 rounds over 16 million. The error grows with every use.`]],
 ['rule', 'Fixed point', R`A <b>fixed point</b> is a state that the rule leaves unchanged. For factor 0.4: $z = 0.4(z+y+1)$ and $y = 0.4(y+z)$ give $y=0.8$, $z=1.2$. Check: $0.4\,(0.8+1.2) = 0.8$ ✓`],
 ['p', R`Training must teach the network a rule that <b>leads towards the right answer</b> and does not leave it again. In real models, normalisation keeps the numbers in a sensible range.`],
 ['p', R`An earlier model (HRM) justified its calculation of gradients by assuming that such a fixed point is reached. The TRM paper points out that this was not really the case after so few steps, and does without the assumption.`],
 ['trap', R`Increasing the number of rounds at test time and expecting better results automatically. The network was trained for a certain number. Measure it.`],
 ['an', R`Copying a photo of a photo of a photo. It depends on the copier whether the picture stays or dissolves.`],
 ['ck', { k: 'choice', q: R`After 10 rounds the answer hardly changes any more. What follows?`, o: [
   [R`It has settled; whether it is right must be checked separately`, true, R`A wrong answer can be stable, too.`],
   [R`It is right`, false, R`Stable and right are different things.`],
   [R`The network has more weights now`, false, R`The number of weights never changes.`]],
   hint: R`Does the rule know the solution?`, sol: R`No. Stable means only “no further change”.` }]
]},
{ id: 'l5', lv: 2, title: 'Depth without weights', goal: 'Compute effective depth, weights and time.', b: [
 ['p', R`In the paper the network $F$ has only <b>2 layers</b>, with $n=6$ and $T=3$.`],
 ['rule', 'Effective depth', R`$$T\times(n+1)\times\text{layers}=3\times7\times2=42$$The information runs through 42 layers, but only 2 layers of weights exist.`],
 ['ex', 'Compared with an ordinary network', R`Suppose one layer has 2.5 million weights.`, [
   R`Ordinary, 42 layers: $42\times2.5 = 105$ million weights.`,
   R`Recursive: $2\times2.5 = 5$ million.`,
   R`Calculation for one pass: <b>the same</b>, 42 layers. Weights are saved, not time.`]],
 ['p', R`The models in the paper have about 5 million weights (for Sudoku) and 7 million (with attention). Their predecessor HRM had 27 million in two networks that worked at different speeds.`],
 ['trap', R`“7 million weights, so it runs on a phone in a flash.” The memory for weights is small. But for each question the model may run through 42 layers up to 16 times.`],
 ['an', R`One craftsman who works through 42 steps, in place of 42 specialists with one step each. The wage bill for heads is smaller, the working time is not.`],
 ['ck', { k: 'num', q: R`3 layers per call, $n=4$, $T=2$. What is the effective depth?`, a: 30, l: 'layers',
   hint: R`$T(n+1)\times$ layers`, sol: R`$2\times5\times3 = 30$.`, miss: [[24, R`The answer update also counts: n + 1.`]] }]
]},
{ id: 'l6', lv: 3, title: 'Which steps are recorded?', goal: 'Compute the memory for training with no_grad rounds.', b: [
 ['p', R`For learning, a program has to remember all intermediate results of the forward pass. With 42 layers that needs a lot of memory. TRM uses a trade: the first $T-1$ rounds run <b>without recording</b>, only the last one is recorded.`],
 ['viz', 'graph', 'Move T. The recorded part always stays one round.'],
 ['p', R`<pre class="code"><code>with torch.no_grad():
    for _ in range(T - 1):
        y, z = one_round(x, y, z)
y, z = one_round(x, y, z)      # recorded</code></pre>`],
 ['ex', 'What is saved', R`$T=3$, $n=6$, 2 layers.`, [
   R`Calculated: 42 layers. Recorded: $7\times2 = 14$. A third of the memory.`,
   R`The first two rounds still have an effect: they deliver a better starting point for the last.`,
   R`But the weights get no feedback about <b>how</b> they should have worked in those rounds.`]],
 ['rule', 'Forward and backward are two different things', R`Many repetitions forward do not mean many repetitions backward. Ask of each recursive model: through how many calls does the gradient really flow?`],
 ['trap', R`Confusing <code>no_grad</code> with “not used in training”. The results are used. They are just treated like given numbers.`],
 ['an', R`A coach watches only the last lap. The laps before count for the starting position, but there is no advice about them.`],
 ['ck', { k: 'num', q: R`$T=4$, $n=3$, 2 layers per call. How many layers are recorded?`, a: 8, l: 'layers',
   hint: R`Only the last round: $n+1$ calls.`, sol: R`$4\times2 = 8$ of $32$.`, miss: [[32, R`That is the whole forward pass.`], [6, R`The answer update belongs to the round.`]] }]
]},
{ id: 'l7', lv: 4, title: 'How wrong is a shortened gradient?', goal: 'Compare full and truncated gradients in the miniature.', b: [
 ['p', R`Our miniature has a single weight $w=0.5$, $n=2$ and $T=3$. We can calculate exactly how the final answer reacts to $w$, and what the shortened versions see.`],
 ['p', R`Lab: <code>python3 lab.py graph</code> <table class="t"><thead><tr><th>Recorded</th><th>Slope</th><th>Share</th></tr></thead><tbody><tr><td>All 9 calls</td><td>10.00</td><td>100%</td></tr><tr><td>Last round, 3 calls</td><td>4.86</td><td>49%</td></tr><tr><td>Last call only</td><td>2.45</td><td>24%</td></tr></tbody></table>`],
 ['ex', 'The last call by hand', R`$y_{\text{new}} = w\,(y+z)$ with $y$ and $z$ treated as fixed.`, [
   R`The slope is $y+z$, the input of the last call.`,
   R`The final answer is $1.2246 = 0.5\,(y+z)$, so $y+z = 2.449$ ✓`,
   R`Missing: that a larger $w$ would also have made $y$ and $z$ larger.`]],
 ['rule', 'Truncation', R`A shortened gradient is generally <b>biased</b>: it leaves out all effects through earlier calls. Here the sign is right and only the size is too small. With many weights the <b>direction</b> changes as well.`],
 ['p', R`In the paper this matters: with only the last call recorded, as in HRM’s approximation, accuracy on Sudoku-Extreme fell from 87.4% to 56.5%. Recording a whole round was the most valuable single change.`],
 ['trap', R`“A smaller gradient can be balanced by a larger learning rate.” That works with one weight. With millions, parts of the information are missing, not just volume.`],
 ['an', R`Judging a relay team only by the last runner. You notice something, but you do not learn who lost the time.`],
 ['ck', { k: 'num', q: R`One weight $w=0.5$; the last call is $y_{\text{new}}=w(y+z)$ with result 3. Which slope does “last call only” give?`, a: 6,
   hint: R`$y+z = 3/0.5$`, sol: R`$6$.`, miss: [[1.5, R`Divide the result by w, do not multiply.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Deep supervision: a mark after every attempt', goal: 'Describe the outer training loop.', b: [
 ['p', R`Everything so far (3 rounds) counts as <b>one</b> attempt. After it, the answer is compared with the solution and the weights are improved. Then the model makes another attempt <b>on the same question</b> and starts from its own notes. Up to 16 attempts.`],
 ['p', R`<pre class="code"><code>y, z = y_start, z_start
for step in range(16):              # attempts
    y, z = think(x, y, z)           # T rounds
    loss = cross_entropy(head(y), solution)
    loss = loss + halt_loss(y, solution)
    loss.backward()
    optimizer.step()
    optimizer.zero_grad()
    y, z = y.detach(), z.detach()   # cut here
    if halt(y):
        break</code></pre>`],
 ['ex', 'What detach does', R`Follow attempt 5.`, [
   R`It begins with $y$ and $z$ from attempt 4: the <b>values</b> are passed on.`,
   R`The <b>history</b> is cut: no gradient flows back into attempt 4. The memory does not grow with the number of attempts.`,
   R`The model learns: “From whatever state you are in, take a step towards the solution.”`,
   R`Total depth in the forward direction: up to $16\times42 = 672$ layers.`]],
 ['rule', 'Three levels, do not mix them up', R`$n$: updates of the notes per round. $T$: rounds per attempt, of which only the last is recorded. $N_{\text{sup}}$: attempts with a loss, at most 16.`],
 ['trap', R`Forgetting <code>detach</code>. PyTorch then tries to go back into a calculation that has already been freed and stops with an error, or the memory grows without end if you keep the graph.`],
 ['an', R`A pupil hands in the same exercise up to 16 times. After each attempt there is a correction, and the pupil continues with their own sheet.`],
 ['ck', { k: 'choice', q: R`What does attempt 2 take over from attempt 1?`, o: [
   [R`The values of y and z, but not their history`, true, R`That is what detach does.`],
   [R`Nothing, it begins at zero`, false, R`Then further attempts would not be of any use.`],
   [R`The gradients`, false, R`They were used up and set to zero.`]],
   hint: R`detach`, sol: R`Values yes, history no.` }]
]},
{ id: 'l9', lv: 3, title: 'When may it stop?', goal: 'Distinguish learned stopping in training and in testing.', b: [
 ['p', R`If a puzzle is solved after 2 attempts, the other 14 are a waste. So a second small output estimates: “Is my answer already right?” It is trained with yes/no labels, because in training the solution is known.`],
 ['rule', 'Where it is used', R`<b>Training</b>: stop when the estimate says “right”, and put a new puzzle in its place. More different puzzles per hour. <b>Test</b>: the published program always runs the <b>full</b> 16 attempts.`],
 ['ex', 'What stopping saves in training', R`Suppose 60% of the puzzles stop after 2 attempts, the rest need 16.`, [
   R`Average: $0.6\cdot2+0.4\cdot16 = 7.6$ attempts.`,
   R`Compared with always 16, that is $16/7.6 = 2.1$ times as many puzzles in the same time.`,
   R`The accuracy hardly depends on it: 87.4% with the simplified stopping, 86.1% with the older, more complicated one (which needs an additional forward pass).`]],
 ['p', R`The older method learned the <b>value</b> of continuing, in the manner of reinforcement learning. TRM asks only the simpler question whether the answer is right.`],
 ['trap', R`Reporting an average of 7.6 attempts as the cost of <b>using</b> the model. In the test it runs 16. If you want to stop early there, you have to measure how often it stops at a wrong answer.`],
 ['an', R`In practice you hand in as soon as you are sure. In the exam you use the whole time and check again.`],
 ['ck', { k: 'num', q: R`80% stop after 1 attempt, 20% need 16. What is the average number of attempts in training?`, a: 4, l: 'attempts',
   hint: R`$0.8\cdot1+0.2\cdot16$`, sol: R`$0.8+3.2 = 4$.`, miss: [[8.5, R`That is the mean of 1 and 16 without the shares.`]] }]
]},
{ id: 'l10', lv: 3, title: 'The results, read slowly', goal: 'Interpret the published comparison.', b: [
 ['p', R`Share of completely solved test tasks, in percent: <table class="t"><thead><tr><th>Model</th><th>Weights</th><th>Sudoku-Extreme</th><th>Maze-Hard</th><th>ARC-AGI-1</th><th>ARC-AGI-2</th></tr></thead><tbody><tr><td>Direct, no recursion</td><td>27 M</td><td>0.0</td><td>0.0</td><td>21.0</td><td>0.0</td></tr><tr><td>HRM</td><td>27 M</td><td>55.0</td><td>74.5</td><td>40.3</td><td>5.0</td></tr><tr><td>TRM with attention</td><td>7 M</td><td>74.7</td><td>85.3</td><td>44.6</td><td>7.8</td></tr><tr><td>TRM without attention (MLP)</td><td>5 M / 19 M</td><td>87.4</td><td>0.0</td><td>29.6</td><td>2.4</td></tr></tbody></table>`],
 ['ex', 'Four observations', R`Slowly, line by line.`, [
   R`Recursion matters: the direct model solves none of the Sudokus.`,
   R`Smaller and better: 7 against 27 million weights, and higher on all four tasks.`,
   R`<b>No single winner</b>: without attention it is best at Sudoku (a fixed 9 × 9 grid) and fails completely at the 30 × 30 maze.`,
   R`ARC-AGI-2: 7.8% means that more than 92% remain unsolved.`]],
 ['p', R`The paper also lists large language models. On ARC-AGI-1: DeepSeek R1 15.8%, o3-mini-high 34.5%, Gemini 2.5 Pro 37.0%, Grok-4-thinking 66.7%. So 7 million weights beat some models with hundreds of billions, but not all.`],
 ['rule', 'What was compared here', R`TRM was trained <b>specially</b> for each kind of task. The language models had to do it alongside everything else, without such training. Both numbers are correct, but they answer different questions.`],
 ['trap', R`“A 7-million model thinks better than ChatGPT.” It can neither read nor write a sentence. It solves one kind of grid puzzle for which it was trained.`],
 ['an', R`A chess computer from 1995 beats most professors. Nobody would therefore let it teach.`],
 ['ck', { k: 'choice', q: R`Which conclusion does the table support?`, o: [
   [R`On these grid tasks recursion helped a small model greatly`, true, R`And no further than that.`],
   [R`Attention is unnecessary`, false, R`Without it the result on Maze-Hard is 0%.`],
   [R`Small models are better than large ones in general`, false, R`Only four special tasks were tested, with special training.`]],
   hint: R`Which statement goes no further than the tasks?`, sol: R`The one about these grid tasks. The other two claim more than the four tasks can show.` }]
]},
{ id: 'l11', lv: 4, title: 'Which part does the work? Ablations', goal: 'Rank the ingredients and see the limits of such a list.', b: [
 ['p', R`In an <b>ablation</b> you change one part at a time. Sudoku-Extreme, in percent: <table class="t"><thead><tr><th>Change to TRM</th><th>Accuracy</th><th>Loss</th></tr></thead><tbody><tr><td>None</td><td>87.4</td><td></td></tr><tr><td>Older stopping rule (ACT)</td><td>86.1</td><td>−1.3</td></tr><tr><td>Two separate networks for y and z</td><td>82.4</td><td>−5.0</td></tr><tr><td>No averaging of weights (EMA)</td><td>79.9</td><td>−7.5</td></tr><tr><td>4 layers, $n=3$</td><td>79.5</td><td>−7.9</td></tr><tr><td>With attention</td><td>74.7</td><td>−12.7</td></tr><tr><td>$T=2$, $n=2$</td><td>73.7</td><td>−13.7</td></tr><tr><td>Gradient through the last call only</td><td>56.5</td><td>−30.9</td></tr></tbody></table>`],
 ['ex', 'What is surprising?', R`Two lines contradict the feeling “more is better”.`, [
   R`Two networks have twice the weights, and are <b>worse</b>. With only 1,000 different training puzzles, more weights lead to learning by heart.`,
   R`4 layers and fewer repetitions: similar depth ($3\cdot4\cdot4 = 48$ against 42), more weights, worse. Depth by repetition was better here than depth by layers.`,
   R`The losses do not add up to the whole ($-1.3-5.0-\dots$): the parts work together.`]],
 ['rule', 'EMA: averaged weights', R`Besides the trained weights, a second set is kept: $\bar w\leftarrow0.999\,\bar w+0.001\,w$. It is used for testing. An old value loses half its influence after $\ln2/0.001\approx693$ steps. This smooths the jumps that occur with few data.`],
 ['p', R`The reason given in the paper: on small data the predecessor HRM tended to overfit quickly and then diverge.`],
 ['trap', R`Transferring the ranking to other tasks. On Maze-Hard, “with attention” would not be a loss of 12.7 points, but a gain of 85.`],
 ['an', R`Leaving out one ingredient after another shows what this cake needs. It says nothing about bread.`],
 ['ck', { k: 'num', q: R`An EMA uses the factor 0.99. After about how many steps has an old value lost half its influence? ($\ln2=0.693$)`, a: 69, l: 'steps',
   hint: R`$\ln2/(1-0.99)$`, sol: R`$0.693/0.01 \approx 69$.`, miss: [[693, R`That is for 0.999.`]] }]
]},
{ id: 'l12', lv: 3, title: 'A thousand views and a vote', goal: 'Explain augmentation and voting, and when voting fails.', b: [
 ['p', R`For Sudoku there were only 1,000 different training puzzles, but 423,000 for testing. How can this work? By variations: exchange the digits, or swap rows within a block. Each stays a valid Sudoku. So one puzzle becomes 1,000.`],
 ['p', R`For ARC the same idea is also used in the <b>test</b>: the model solves up to 1,000 variations of the same task (rotated, mirrored, recoloured). Each answer is turned back, and the most frequent one wins. Two attempts are allowed.`],
 ['ex', 'Why a vote helps', R`Lab: <code>python3 lab.py vote</code>. A single answer is right in only 12% of cases.`, [
   R`The 88% wrong ones are spread over 40 different mistakes: about 2.2% each.`,
   R`With 1,000 votes: right about 120, each mistake about 22. The right one wins practically always.`,
   R`Now 20% make the <b>same</b> mistake: 200 against 120. The vote practically always loses.`]],
 ['rule', 'When voting helps', R`The right answer only needs to be the <b>most frequent</b>, not in the majority. It helps against scattered mistakes and is powerless against a common misunderstanding.`],
 ['trap', R`Comparing “with 1,000 variations” with a model that answers once. Give the number of calls with every result.`],
 ['an', R`Asking the way in a strange town. If the wrong answers point in all directions, the most frequent one is right. If the old town plan is wrong, everyone sends you the same wrong way.`],
 ['ck', { k: 'choice', q: R`Right: 30%. Wrong answer A: 25%, wrong answer B: 25%, others 20%. Which answer does a vote with very many voices give?`, o: [
   [R`The right one`, true, R`30% is the largest share, although 70% are wrong.`],
   [R`A wrong one, because most are wrong`, false, R`The wrong ones do not agree with each other.`],
   [R`A tie`, false, R`30 is more than 25.`]],
   hint: R`Largest share, not majority.`, sol: R`30% wins.` }]
]},
{ id: 'l13', lv: 3, title: 'More passes for longer problems', goal: 'Test whether a learned rule works beyond its training length.', b: [
 ['p', R`We train a recursive rule ourselves. The Lab (<code>python3 lab.py learn</code>) has a line of cells, some of them walls. Question for each cell: “Can it be reached from the left?” The rule has only <b>3 weights</b> and looks at the left neighbour and the cell itself.`],
 ['ex', 'Train on 8 cells, test on 24', R`8 passes in training.`, [
   R`Length 8, 8 passes: 100% of the lines are completely right.`,
   R`Length 24, 8 passes: 61%. Information can travel only 8 cells. (Many lines have an early wall, which is why it is not 0%.)`,
   R`Length 24, <b>24 passes</b>: 100%. Not one weight was changed.`]],
 ['rule', 'What this shows, and what not', R`If the learned rule is a <b>correct small step</b>, more repetitions solve larger tasks. Whether a network learns such a step, or a trick that fits only the training length, must be tested on longer cases.`],
 ['p', R`Our example is made for it: the task really consists of equal small steps, and the rule has the right form. For Sudoku or ARC nobody knows such a rule. The TRM paper has no proof of why recursion helps so much there. It suspects that it has to do with overfitting.`],
 ['trap', R`Showing success at the training length and claiming that the model has “understood the algorithm”.`],
 ['an', R`A child who can add 23 + 45 in columns can also add ten-digit numbers, if it really learned the procedure and not the results.`],
 ['ck', { k: 'choice', q: R`Which test best distinguishes a learned procedure from memorised patterns?`, o: [
   [R`Longer cases than in training, with correspondingly more passes`, true, R`A trick for one length fails there.`],
   [R`More cases of the same length`, false, R`They also reward a trick that fits only this length.`],
   [R`The training loss`, false, R`It would be low for both.`]],
   hint: R`Where would a trick fail?`, sol: R`Outside the training length.` }]
]},
{ id: 'l14', lv: 4, title: 'Put it together: an implementation and its limits', goal: 'Write the core and decide when recursion is worth trying.', b: [
 ['p', R`<pre class="code"><code>def one_round(net, x, y, z, n):
    for _ in range(n):
        z = net(z + y + x)       # notes
    y = net(y + z)               # answer
    return y, z

def think(net, x, y, z, n=6, T=3):
    with torch.no_grad():
        for _ in range(T - 1):
            y, z = one_round(net, x, y, z, n)
    return one_round(net, x, y, z, n)</code></pre> <code>net</code> has two layers with normalisation. Here you meet the other chapters again: the feed-forward part is a SwiGLU, and the grid is a sequence whose length is fixed (81 cells for Sudoku).`],
 ['ex', 'Four tests before you train for a day', R`Each takes minutes.`, [
   R`Count the weights with $n=2$ and $n=6$: they must be equal.`,
   R`Measure peak memory with $T=1$ and $T=4$: almost equal, or <code>no_grad</code> is missing.`,
   R`Overfit 10 puzzles to 100%. If that fails, there is a fault.`,
   R`Set the solution as input by mistake? Exchange the solutions at random: the test accuracy must fall to chance level.`]],
 ['rule', 'When to try it', R`Good signs: input and output have a fixed form, there is <b>one</b> right answer, many small steps depend on each other, and data are scarce. Poor signs: free text, several right answers (TRM gives only one), or a single look is enough.`],
 ['p', R`Cost according to the paper: under 36 hours on one L40S graphics card for Sudoku, about 3 days on four H100 cards for ARC. Small in weights, not small in calculation.`],
 ['trap', R`Building recursion in, seeing an improvement, and crediting recursion with it, although depth, training time and EMA changed as well. Compare with a model of equal calculation time <b>and</b> one of equal weights.`],
 ['an', R`Not every question needs long thought. “What is the capital of France?” does not get better at the 16th attempt.`],
 ['ck', { k: 'choice', q: R`For which task would you try TRM first?`, o: [
   [R`Filling a timetable grid with exactly one valid solution`, true, R`Fixed form, one solution, many dependent steps.`],
   [R`Writing polite e-mails`, false, R`Free text with many good answers.`],
   [R`Predicting tomorrow’s temperature from three numbers`, false, R`There is no chain of steps to repeat.`]],
   hint: R`Check the good signs.`, sol: R`The grid with one solution.` }]
]}
  ],
  practice: [
   [1, R`What are $x$, $y$ and $z$ in TRM? Which one never changes?`, R`Sudoku with a pencil.`, R`$x$ is the question and never changes. $y$ is the current answer, $z$ the working notes.`],
   [1, R`$n=3$, $T=5$: how many calls, and how many of them update the answer?`, R`$n+1$ per round.`, R`$5\times4 = 20$ calls, 5 of them for the answer.`],
   [1, R`A model uses the same layer 12 times. How many times the weights of one layer does it have?`, R`Weights are stored once.`, R`Once. The calculation is 12 times as long.`],
   [2, R`Miniature with “halve it”, $x=2$, start at 0, $n=1$, two rounds. Compute $y$.`, R`z, y, z, y.`, R`$z=1$, $y=0.5$. $z=0.5(1+0.5+2)=1.75$, $y=0.5(0.5+1.75)=1.125$.`],
   [2, R`Find the fixed point for factor 0.25 and $x=1$.`, R`$y = \frac{k^2}{(1-k)^2-k^2}$`, R`$k^2 = 0.0625$, $(1-k)^2 = 0.5625$. $y = 0.0625/0.5 = 0.125$. $z = y(1-k)/k = 0.375$. Check: $0.25(0.375+0.125+1) = 0.375$ ✓`],
   [2, R`Total depth forwards with $N_{\text{sup}}=16$, $T=3$, $n=6$, 2 layers, and how many layers does one gradient reach?`, R`Three factors against one round.`, R`$16\times42 = 672$ layers forwards. One gradient reaches the $14$ layers of the last round of its attempt.`],
   [3, R`ARC-AGI-1 has 400 public test tasks. TRM solves 44.6%, HRM 40.3%. Estimate the uncertainty of one value and judge the difference.`, R`$\sqrt{p(1-p)/400}$`, R`Standard error $\sqrt{0.446\cdot0.554/400} = 2.5$ points, a 95% interval of about $\pm4.9$. The difference is 4.3 points, 17 tasks. Taken alone it is not clear. The right comparison would be paired: which tasks does only one of them solve? The much larger differences on Sudoku (423,000 test puzzles) are not explained by chance in the tasks, but variation between training runs would still have to be shown.`],
   [3, R`You raise $T$ from 3 to 6. What happens to weights, forward time, training memory and accuracy?`, R`Four separate answers.`, R`Weights: equal. Forward time: double. Training memory: almost equal, only the last round is recorded. Accuracy: unknown. It may rise, stay or fall, and has to be measured; the learning rate may need adjusting too.`],
   [4, R`Show for the miniature with general factor $k$ that it settles only for $k\lt\frac12$ (consider $n\to\infty$).`, R`First let z settle for a fixed y.`, R`For fixed $y$: $z^* = k(z^*+y+x)\Rightarrow z^* = \frac{k(y+x)}{1-k}$ (needs $k\lt1$). Then $y_{\text{new}} = k(y+z^*) = \left(k+\frac{k^2}{1-k}\right)y+\frac{k^2}{1-k}x = \frac{k}{1-k}\,y+\frac{k^2}{1-k}x$. This settles exactly if $\frac k{1-k}\lt1$, so $k\lt\frac12$. The fixed point: $y\left(1-\frac{k}{1-k}\right) = \frac{k^2x}{1-k}\Rightarrow y = \frac{k^2x}{1-2k}$, and $(1-k)^2-k^2 = 1-2k$ ✓. At $k=\frac12$ the factor is 1: constant growth per round.`],
   [4, R`Right answers have the share $p$, the most frequent wrong one the share $q\lt p$. Estimate how many votes $m$ are needed so that the vote errs in about 2.5% of cases. Insert $p=0.12$, $q=0.09$.`, R`Look at the difference per vote: +1, −1 or 0.`, R`Per vote the difference has mean $p-q$ and variance $p+q-(p-q)^2\approx p+q$. After $m$ votes: mean $m(p-q)$, spread $\sqrt{m(p+q)}$. For 2.5% on one side: $m(p-q)\ge1.96\sqrt{m(p+q)}$, so $m\ge\frac{3.84\,(p+q)}{(p-q)^2}$. Numbers: $\frac{3.84\cdot0.21}{0.0009}\approx896$. This explains why about 1,000 variations are sensible when shares are close. It requires independent votes, and variations of the same task are not quite that.`],
   [4, R`Design an experiment that shows whether <b>recursion itself</b> helps, and not depth, weights or calculation time.`, R`Which three controls?`, R`Four models on the same data, each with a tuned learning rate and at least 5 seeds: (A) recursive, 2 layers, $n=6$, $T=3$. (B) 42 layers with their own weights: equal depth and time, more weights. (C) as B but narrower, so that the number of weights equals A: equal weights and depth. (D) 2 layers, used once, trained for as long as A: equal weights, no recursion. Everything else the same: EMA, number of supervised attempts, augmentation, recorded depth (give B and C also only 14 layers of gradient, or give A all 42; test both). Measure test accuracy, training accuracy (is B only memorising?) and accuracy on harder or larger cases. If A is better than B <b>and</b> C, sharing the weights is the reason; if A is only better than D, it was the depth.`]
  ]
});
}
