{
window.META = {
  title: 'Core AI Intuitions Workbook',
  headline: 'The four ideas inside every modern model',
  lead: 'Built from your AI Research notes 02.01 to 02.04 (similarity with the dot product, softmax probabilities, tensor broadcasting, and L1 versus L2 norms), then taken to the level of attention, sampling and regularisation in real models. Start at lesson 1 with no other source.',
  hero: { viz: 'softmax', opts: { z: [2, 1, 0], names: ['cat', 'dog', 'car'], shift: true }, caption: 'Scores in, probabilities out. Drag a score, change the temperature, or add the same constant to every score and notice that nothing changes.' },
  bigIdea: {
    title: 'One forward pass, four ideas',
    text: 'Attention, the heart of a transformer, uses all four: compare vectors with dot products, turn the scores into weights with softmax, apply them across a batch by broadcasting, and keep everything in check with norms.',
    joiner: '→',
    items: [
      ['Score: $\\mathbf q\\cdot\\mathbf k$', '1 Dot-product similarity'],
      ['Normalise: $\\operatorname{softmax}(\\mathbf z/T)$', '2 Softmax'],
      ['Apply to every row: broadcasting', '3 Broadcasting'],
      ['Control size: $\\|\\mathbf w\\|_1$, $\\|\\mathbf w\\|_2$', '4 L1 vs L2 norms']
    ]
  }
};
}
