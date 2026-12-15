{
window.META = {
  title: 'Math Fundamentals Workbook',
  headline: 'The math behind AI, one idea at a time',
  lead: 'Built from your AI Research notes 01.01 to 01.15 (functions, derivatives, vectors, gradients, matrices, the chain rule, backprop, Jacobians, Hadamard products, entropy, KL divergence, SVD and moving averages), then pushed to the level used in research papers. Start at lesson 1 with no other source.',
  hero: { viz: 'gd', opts: { eta: 0.25, w0: 3, steps: 4 }, caption: 'Gradient descent in one picture: every chapter feeds this loop. Drag the learning rate to 0.5, then to 1.2, and watch a correct gradient still make things worse.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'Training a model is one loop: compute an output, score it, find how each parameter moves the score, nudge the parameters, repeat. Each chapter supplies one piece of that loop.',
    joiner: '→',
    items: [
      ['A model is a function $f(x) = wx + b$', '1 Functions'],
      ['Local rate of change $f\'(x)$', '2 Derivatives'],
      ['Many numbers at once: vectors and matrices', '3 Vectors and matrices'],
      ['Gradients, chain rule, backprop', '4 Gradients and backprop'],
      ['Many outputs: Jacobians and $\\mathbf g^\\top J$', '5 Jacobians'],
      ['The score: cross-entropy and KL', '6 Information theory'],
      ['Structure in weights: SVD and low rank', '7 SVD'],
      ['Smoother steps: EMA, momentum, Adam', '8 Moving averages']
    ]
  }
};
}
