{
K.order('m_order', [
  'Walk down, taking the best-scoring child, until a node has an untried child',
  'Add one untried child to the tree, with its counters at zero',
  'Finish the problem from the new node and score the result',
  'Add that score to every node on the path back to the root'
]);

K.sort('m_sort', ['the reward signal', 'the exploration constant', 'a coding error'], [
  ['Every Q in the tree is exactly 0 after 200,000 iterations', 0, 'No rollout has ever returned anything else, so there is nothing for selection to compare. No constant can fix an absent signal.'],
  ['The answer does not change when the budget is multiplied by ten', 0, 'A search with a signal improves with budget. An identical answer across a tenfold increase means every value is the same.'],
  ['Visits split almost evenly across root children, while their Q values differ clearly', 1, 'The values do distinguish the children, so the signal is fine. The bonus is swamping them, which means c is too large or the reward was never normalised.'],
  ['One child takes 99 per cent of the visits from iteration 50 onwards', 1, 'The search committed on almost no evidence, which is what too small a constant does. It will fail on any problem needing patience.'],
  ['The node count is three times the iteration count', 2, 'One iteration adds one node. Three means the expansion phase is adding all of a node\u2019s children instead of one.'],
  ['Playing strength falls as the iteration count rises', 2, 'More search making things worse means the search is optimising the wrong sign: the value is not being flipped for the opponent.'],
  ['After switching to 8 threads, the search avoids one particular node permanently', 2, 'A virtual loss was added on the way down and never removed, usually on an early-return path, leaving a phantom loss for ever.']
]);

K.decide('m_decide', { start: 'a', at: {
  a: { q: 'Can you score a half-finished state cheaply and reliably?', o: [['Yes', 'heur'], ['No', 'b']] },
  heur: { a: 'Use a heuristic search, not MCTS', why: 'With a cheap, reliable estimate of the remaining cost, A* or alpha-beta will be faster and will give you a guarantee that sampling cannot. Reach for MCTS when you cannot score a partial answer, not merely when the space is large.' },
  b: { q: 'Does the reward tell partial progress apart, or is it almost always the same value?', o: [['It distinguishes', 'c'], ['Almost always the same', 'signal']] },
  signal: { a: 'Fix the signal before touching the search', why: 'With a near-constant reward every node has the same value, so selection runs on visit counts alone and the search is breadth-first whatever you set. Add a learned value estimate, or reshape the reward so partial progress scores. More iterations will not help.' },
  c: { q: 'Is the branching factor more than a few hundred at some nodes?', o: [['Yes', 'prior'], ['No', 'd']] },
  prior: { a: 'MCTS with a learned prior, or progressive widening', why: 'Plain UCT must try every child once before comparing any two, so a node with thousands of children consumes the whole budget learning nothing. A prior in a PUCT-style bonus is the strong fix; widening with k = ceil(C N^alpha) is the fix when you have no prior, and its quality depends entirely on the order children are revealed in.' },
  d: { q: 'Do you have a simulator you can call for the rules?', o: [['Yes', 'plain'], ['No', 'model']] },
  plain: { a: 'Plain MCTS with UCT will work', why: 'Normalise the reward to 0-1, sweep c over roughly 0.1 to 2 against a fixed benchmark, and check that node count equals iteration count. Replace the rollout with a learned value later if the variance is what limits you.' },
  model: { a: 'Learn a model and search inside it', why: 'A MuZero-style approach learns representation, dynamics and prediction, and searches entirely on internal states. Watch for model exploitation: a search maximises predicted value, so it seeks out exactly the regions where the learned model is unreliably optimistic. Train the model on the trajectories the search produces.' }
} });
}
