{
window.META = {
  title: 'Multivariable Calculus Workbook',
  headline: 'Multivariable calculus for machine learning, one idea at a time',
  lead: 'The calculus course in your Fanout series. Built from Fanout notes 9.1 to 9.8 (surfaces, partial derivatives, gradients, Jacobians, matrix calculus, Riemann sums, double integrals and optimization), then pushed to where machine learning uses them: backpropagation, normalizing flows, Monte Carlo, gradient descent, Newton steps and constrained learning. Start at lesson 1 with no other source.',
  hero: { viz: 'surf3d', opts: { s: 'saddle', tr: true, k: 0.5, list: ['bowl', 'saddle', 'ellipsoid', 'hyp1', 'hyp2', 'cone'] }, caption: 'Drag the picture to turn it. Slide the amber plane up and down: the red curve is where the plane cuts the surface. Every chapter starts from pictures like this one.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'Zoom in far enough and a smooth function of many variables looks linear, then quadratic. Derivatives are those local pieces, integrals add up tiny pieces, and optimization reads the pieces to find the best point.',
    joiner: '→',
    items: [
      ['Equations draw shapes', '1 Surfaces'],
      ['One slope per input: $f_x,\\,f_y$', '2 Partial derivatives'],
      ['All slopes in one arrow: $\\nabla f$', '3 Gradients'],
      ['Best linear map: $J_F$', '4 Jacobians'],
      ['Gradients of vectors and matrices', '5 Matrix calculus'],
      ['Tiny boxes: $L\\le S\\le U$', '6 Riemann sums'],
      ['Slice and add: $\\iint_D f\\,dA$', '7 Double integrals'],
      ['$\\nabla f=0$, then read $H$', '8 Optimization']
    ]
  }
};
}
