{
window.META = {
  title: 'PyTorch Fundamentals Workbook',
  headline: 'Tensors, shapes and memory, from your first tensor to a training step',
  lead: 'Built from your AI Research notes 03.01 to 03.09 (creating tensors, matrix multiplication and transposes, reshaping, indexing, concatenation, a complete workflow and seven advanced tasks), then taken down to strides, memory, precision and the bugs that real training code hits. Every code block shows its exact output.',
  hero: { viz: 'strides', opts: { start: 1 }, caption: 'A tensor is a block of memory plus a rule for reading it. x.T changes only the rule. Click the other cases and any cell to see where it lives.' },
  bigIdea: {
    title: 'Every PyTorch program is these five moves',
    text: 'You create tensors, combine them with matrix products, reshape them so the axes line up, pick out and join the pieces you need, and repeat a predict, loss, backward, step loop.',
    joiner: '→',
    items: [
      ['Create: <code>torch.tensor</code>, <code>zeros</code>, <code>randn</code>', '1 Creating tensors'],
      ['Combine: <code>x @ w.T</code>', '2 Matmul and transposes'],
      ['Rearrange: <code>view</code>, <code>reshape</code>, <code>permute</code>', '3 Reshaping'],
      ['Select and join: <code>x[:, 1:]</code>, <code>cat</code>, <code>stack</code>', '4 Indexing, cat, stack'],
      ['Train: forward, loss, backward, step', '5 A complete workflow']
    ]
  }
};
}
