{
window.META = {
  title: 'Reinforcement Learning Workbook',
  headline: 'From a four-square corridor to training a policy',
  lead: 'Start with one move and one reward. Work up to DQN, PPO, GRPO and GSPO, then audit what each update buys you. Predict each worked step before revealing it and revisit missed questions in Review. To reproduce the examples, download the Lab and run python3 lab.py. It needs no extra packages.',
  key: 'fanout-reinforcement-learning-v1',
  bigIdea: {
    title: 'One interaction, several ways to learn',
    text: 'A policy picks an action. The environment returns a consequence. Estimate how the outcome should change your future decisions, then check that the update really improves the behavior you care about.',
    items: [
      ['Observe and act', '1 Foundations'],
      ['Estimate future return', '2 Tabular RL'],
      ['Fit action values', '3 DQN'],
      ['Differentiate decisions', '4 Policy gradients'],
      ['Reuse a rollout', '5 PPO'],
      ['Score a completion', '6 RL for language models'],
      ['Compare a group', '7 GRPO and GSPO'],
      ['Measure what generalizes', '8 Research practice']
    ]
  }
};
}
