{
COURSE.push({id:'c3',num:'3',title:'Beyond the four gems',blurb:'Recognize the limits of sampling and adapt the search.',lessons:[
unit(1,1,'Prove the answer yourself',
  R`Small games have a gift. We can check the search against every possible response. In a large game we may never get that luxury.`,
  R`You can check a weather forecast by looking outside. Here you can check a recommendation by listing every reply.`,
  R`A forced win needs a strategy that succeeds against every legal rival reply. A single winning path is insufficient.`,
  R`Which opening forces a win from four?`,[
    R`Take one. This leaves three.`,R`If the rival takes one, take two. If they take two, take one. Both choices take the final gem.`,R`Taking two first leaves two, so the rival can end the game. Only taking one forces a win.`],
  R`MCTS had no access to this proof. It used the game rules, counts and simulated endings. The proof gives you an independent test.`,
  R`After taking one first, the rival takes one. What must you do?`,R`Take both remaining gems`,R`That ends the game before another rival turn.`,R`Always take one again`,R`You would leave exactly one for the rival. The first move works only with the right follow-up.`,R`Count what is left.`,44),
unit(2,1,'Start again after a real move',
  R`After planning, you play a single real move. The rival might reply differently from the last simulation. Observe the actual reply before planning again.`,
  R`A navigation app can plan many turns ahead. It has to use the turn you actually took when calculating the next route.`,
  R`One decision uses many simulations. Each new decision has a new root. You can rebuild from scratch or reuse compatible saved positions below the observed path.`,
  R`You choose one and the rival takes two.`,[
    R`Your search may have imagined the rival taking one instead. Set that branch aside.`,R`The actual history is “1, 2”. One gem remains. It is your turn.`,R`Start the next decision there. There is exactly one legal move, so you need no search.`],
  R`If you reuse counters from the other player’s perspective, convert the scores. Otherwise old wins may be counted for the wrong side.`,
  R`You search 200 times before making your first move. How many real moves have you committed to immediately after playing it?`,R`One`,R`The budget bought 200 trials for just this decision.`,R`Two hundred`,R`You would be confusing a planning step with a turn of the real game.`,R`Only one simulated opening was chosen for execution.`),
unit(3,2,'Spend a limited budget',
  R`The search can be interrupted after a completed simulation. It gives the best recommendation its rule can make from the evidence it has. This is called an anytime algorithm.`,
  R`If you have time to taste just two of fifty dishes, a careful comparison among all fifty is impossible.`,
  R`A budget can be a number of simulations or a deadline. This implementation saves at most one new position per simulation, so B completed simulations store at most B + 1 positions including the root.`,
  R`Try the default run with different budgets.`,[
    R`With three games, two visits favor taking two. The recommendation loses to a strong rival.`,R`With thirteen games, taking one leads by seven visits to six.`,R`With one hundred games, the visits are 90 to 10. The search concentrated on the winning move instead of splitting evenly.`],
  R`Individual trials can change a recommendation in either direction. Improvement with each extra trial is never guaranteed.`,
  R`A saved terminal position is visited again. How many new positions must be stored?`,R`Zero`,R`Its counts change but its ending was already known.`,R`One every time`,R`One is the maximum in this version. There is nothing to expand below an ending.`,R`What legal move remains when the pile is empty?`,400),
unit(4,2,'Compare exact search and sampling',
  R`Minimax evaluates a two-player game by assuming each player chooses their best reply. On a small tree you can work backward from every ending and get an exact answer.`,
  R`Think of checking every escape route in a maze versus sending scouts down a few routes and keeping notes.`,
  R`For a two-player zero-sum game and scores from your viewpoint, minimax takes the maximum child value at your turns and the minimum at rival turns. Our MCTS stores sample means and changes what it samples.`,
  R`Compare opening with two under the two methods.`,[
    R`The rival could leave you one, giving you value 1. Or they could win immediately, giving you 0.`,R`Minimax at this rival turn takes the smaller value, 0.`,R`MCTS after four default trials has observed two wins in three visits for that opening. Its estimate is still 2/3.`],
  R`An estimated average is not an exact worst-case value. Large spaces make sampling attractive because checking every continuation can be too expensive.`,
  R`The rival chooses between two guaranteed endings worth you 1 or 0. What does minimax assign?`,R`0`,R`The rival chooses the result worst for you.`,R`0.5`,R`That would describe a fair coin choosing the two endings.`,R`Who controls this choice?`,16),
unit(5,2,'When nobody chooses the outcome',
  R`Some moves trigger chance. Imagine a wheel that gives you a win one time in ten and otherwise gives you a loss. Nobody decides where it stops.`,
  R`You choose whether to spin a wheel. You cannot choose the winning slice after you spin.`,
  R`At a chance node, sample the environment’s probabilities or average outcomes with their probability weights. Use action selection only where an agent has control.`,
  R`Compare the wheel with a guaranteed 0.2 points. You want the highest expected score.`,[
    R`The winning slice pays 1 with probability 0.1. The other slices pay 0.`,R`The average payoff is 0.1 × 1 + 0.9 × 0 = 0.1.`,R`A certain 0.2 scores higher. Choosing the best slice would wrongly give the wheel a value of 1.`],
  R`Random rollout moves are a choice of testing policy. Random events in the environment belong to the rules. Improving the policy cannot change the wheel.`,
  R`A die result comes after your move. Which rule chooses the die result?`,R`Sample the actual die distribution`,R`A lucky result and a rare result must both keep their real probabilities.`,R`Choose whichever face has the highest search score`,R`That grants the player control over the die.`,R`Can the agent decide the face?`),
unit(6,3,'Replace a long rollout',
  R`When a game takes hundreds of moves, a random finish can be costly and uninformative. A value function estimates the expected outcome from a position. It can supply a score at the search frontier.`,
  R`A builder can estimate the cost to finish a house before buying every last tile.`,
  R`An evaluation can be fractional. Add it to a running reward sum W and add one visit to N. Keep its player perspective and reward scale consistent with the rest of the search.`,
  R`A new box has a predicted 0.8 win chance for the rival in a no-draw game.`,[
    R`This search counts the first player’s wins. The rival’s 0.8 becomes 0.2 for you.`,R`A saved ancestor has reward sum 2.4 from 4 visits. Add 0.2. The new sum is 2.6.`,R`The new average is 2.6 / 5 = 0.52. W is now a sum of estimates and observed rewards.`],
  R`A poor evaluator can favor an entire wrong branch repeatedly. More calls to the same biased predictor do not automatically remove that bias.`,
  R`The evaluator gives 0.7 for you using the lab’s reward scale. How much goes into W on the saved path?`,R`0.7 at every visited box`,R`The estimate is already in the stored perspective.`,R`Alternate 0.7 and 0.3 while backing up`,R`That mixes perspectives. This lab changes viewpoint only during action comparison.`,R`Ask whose score W stores.`),
unit(7,3,'Give promising moves a head start',
  R`A policy can supply a prior, an initial prediction of which action to try. A value predicts how well a position may turn out. Neural search can use both.`,
  R`A city guide suggests which places to try first. Your own visits provide new evidence that can disagree with the guide.`,
  R`One common PUCT score is Q + c × prior × √(parent visits) / (1 + move visits). This is a different exploration rule from the UCT formula in the simulator.`,
  R`Suppose two tried moves have equal Q and each has two visits. Their parent has nine visits. Set c = 1.`,[
    R`The square root is 3 and each denominator is 3, so the common multiplier is 1.`,R`Priors of 0.8 and 0.2 give bonuses of 0.8 and 0.2. The first move wins this comparison.`,R`As that move gains visits, its denominator grows. Evidence can overturn the initial preference.`],
  R`A prior is a preference over actions. It need not equal a probability of winning. A zero prior can starve a move without another exploration mechanism.`,
  R`Which prediction might replace finishing a game at random?`,R`A value estimate for the position`,R`It predicts the payoff needed for backup.`,R`A list of move priors alone`,R`It ranks possibilities but supplies no payoff to back up by itself.`,R`Which output answers “how well will this end?”`),
unit(8,4,'Catch a bug before trusting a win',
  R`An impressive win rate can hide an opponent that plays for you. Check behavior on a game whose answer you can prove, then inspect the counters.`,
  R`Before using a new scale, weigh something whose mass you already know. Repeat at several weights.`,
  R`Check conservation of root visits, valid reward bounds, legal moves, the rival’s perspective and the final recommendation. Compare several seeds and budgets against an independent solution.`,
  R`After simulation six, inspect the rival’s choice with two left.`,[
    R`Root visits must be six. The two openings must sum to six visits. Wins cannot exceed visits.`,R`Before this game both rival replies had one saved visit. One let you win and the other made you lose.`,R`With equal bonuses, the rival should choose your loss. If it chooses your win, inspect whose mean was maximized.`],
  R`A passing count check cannot detect every strategic error. An incorrect rival can still increment every counter correctly.`,
  R`The counts look legal but the search loves taking two. Which focused test checks the rival logic?`,R`Give both rival replies equal visits and opposite known rewards`,R`Equal bonuses isolate the perspective. The rival should prefer the lower value for you.`,R`Check only whether root visits equal the budget`,R`That can pass even when the rival always maximizes your wins.`,R`Remove the exploration bonus difference.`,21)
],practice:[
[1,R`What is the winning opening with five gems?`,R`Use the losing position with three left.`,R`Take two, leaving three. Either rival reply leaves one or two, which you take to win.`],
[1,R`What must a simulator know before it can finish a game?`,R`Think about a single turn and the last turn.`,R`It needs the current state, legal actions, how to apply one, when to stop and how to score the result. The rollout policy supplies choices.`],
[2,R`A game begins with 500 legal actions and 100 trials. How many actions stay unseen under this expansion rule?`,R`The root has priority until fully tried.`,R`Each trial expands one different root move. Only 100 are tried. The remaining 400 have no evidence. A prior or a rule that gradually admits candidates might help.`],
[2,R`A win gives 1, a draw half and a loss zero. What is the average of two wins, three draws and one loss?`,R`Sum points, then count games.`,R`Two wins and three draws give 2 + 1.5 = 3.5. Six trials give 3.5 / 6 = 7/12, about 0.583.`],
[2,R`A chance event pays 5 with probability 0.2 and −1 otherwise. What value do you expect?`,R`Weight both payoffs.`,R`0.2 × 5 + 0.8 × (−1) = 1 − 0.8 = 0.2. Maximizing over outcomes would incorrectly give 5.`],
[3,R`The same board occurs with different players to move. Should the two cases automatically share one record?`,R`Think about a single remaining gem.`,R`No. One gem on your turn is your win. The same pile on the rival’s turn is your loss. A state key must include whose turn it is.`],
[3,R`Can a single simulation finish without making a single random choice?`,R`Look at the fourth default simulation.`,R`Yes. Expansion can take the last gem. Selection can also reach a previously saved ending. In either case the known outcome can be backed up immediately.`],
[4,R`Prove which starting piles lose under perfect play for any positive number of gems.`,R`Sort sizes by their remainder on division by three.`,R`One and two win immediately. Three loses. From any larger multiple of three, taking one or two gives the rival a position from which they can return to a smaller multiple. From any nonmultiple, take its remainder to reach a multiple. Repeating this argument ends with the winning player taking the final gem.`],
[4,R`Why can merging identical positions cause the visit bonus to be wrong?`,R`A state may have been visited through another parent.`,R`After moves 1 then 2 and 2 then 1 you reach the same state. If the first path was tried 99 times and the second once, a shared total of 100 hides how little the second parent tested its action. Keep local action counts for each parent when using a graph.`]
]});
}
