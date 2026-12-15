{
window.META = {
  title: 'Transformers Workbook',
  headline: 'From one attention weight to a working GPT',
  lead: 'Built from your AI Research notes 06.01 to 06.03 (attention, self-attention with a causal mask, and a tiny GPT trained from scratch), then taken to the level of multi-head attention, rotary positions, parameter and compute budgets, the KV cache and modern decoding. Start at lesson 1 with no other source.',
  hero: { viz: 'attn', opts: { t: 1, s: 1 }, caption: 'Your note’s two sources: key A = [1, 0] with value [10, 0], key B = [0, 1] with value [0, 20]. Slide the query from [0, 1] to [1, 0] and watch the weights and the mixed output change.' },
  bigIdea: {
    title: 'One forward pass, six chapters',
    text: 'A GPT turns token IDs into vectors, lets every position read earlier positions through attention, thinks about each position with a small network, and turns the result into next-token scores. Training and generation are two ways of running that same pass.',
    joiner: '→',
    items: [
      ['$\\operatorname{softmax}(\\mathbf q\\cdot\\mathbf k/\\sqrt d)$', '1 Attention'],
      ['Causal mask', '2 Self-attention'],
      ['Heads and positions', '3 Multi-head'],
      ['$\\mathbf x + f(\\mathrm{Norm}(\\mathbf x))$', '4 The block'],
      ['Next-token loss', '5 Training'],
      ['Sample, append, repeat', '6 Generation']
    ]
  }
};
}
