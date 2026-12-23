{
window.META = {
  title: 'Monte Carlo Tree Search Workbook',
  headline: 'Monte Carlo Tree Search, from the first rollout to the open problems',
  lead: 'How a search with no map finds good answers in a space of 10^60, why it works, exactly what has been proved about it, and where it still breaks.',
  key: 'fanout-mcts-01-v1',
  hero: { viz: 'm_tree', caption: 'Press Run. Watch which move the search settles on, and how lopsided the tree becomes. Move A is the best one, but it hides behind three bad replies.' },
  bigIdea: {
    title: 'One question, asked again and again',
    text: 'Every part of this workbook is an answer to the same question: I have a limited number of guesses, so where do I spend the next one?',
    joiner: '→',
    items: [
      ['The space is too big to look at', '1 Why search at all'],
      ['So sample it, and reward what pays', '2 The bandit inside'],
      ['Keep what you learn, in a tree', '3 The four phases'],
      ['Survive a real branching factor', '4 Making it work'],
      ['Let a network do the guessing', '5 Priors and values'],
      ['A molecule needs all of its parts', '6 Chemical space'],
      ['Know exactly what is proved', '7 The hard edge']
    ]
  }
};
}
