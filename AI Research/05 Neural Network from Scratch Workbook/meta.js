{
window.META = {
  title: 'Neural Network from Scratch Workbook',
  headline: 'Build a neural network with your own hands',
  lead: 'Built from your AI Research notes 05.01 to 05.07 (a single neuron, a layer, a network, RMSNorm, learning-rate decay, Adam, and a full network trained on XOR), then taken to the level of hand-written backpropagation, gradient checks, initialisation and optimiser memory in real models. Start at lesson 1 with no other source.',
  hero: { viz: 'boundary', opts: { gate: 'XOR', w: [1, 1], b: -0.5 }, caption: 'One neuron draws one straight line. Pick AND or OR and find a line that gets all four points right; then try XOR and see why networks need a hidden layer.' },
  bigIdea: {
    title: 'One training loop, seven chapters',
    text: 'Every chapter adds one piece of the same loop: compute an output, measure the error, send the error backwards, take a well-sized step, keep activations at a sane scale, and check that the whole thing really learns.',
    joiner: '→',
    items: [
      ['$z = \\mathbf w\\cdot\\mathbf x + b$', '1 One neuron'],
      ['$XW + \\mathbf b$', '2 Layers'],
      ['$\\partial L/\\partial W = X^\\top\\delta$', '3 Backprop'],
      ['$w \\leftarrow w - \\eta\\,g$', '4 Learning rate'],
      ['$\\hat m/(\\sqrt{\\hat v}+\\epsilon)$', '5 Adam'],
      ['$\\mathbf x/\\mathrm{RMS}(\\mathbf x)$', '6 RMSNorm'],
      ['XOR, solved', '7 Full network']
    ]
  }
};
}
