{
window.META = {
  title: 'Joint Random Variables Workbook',
  headline: 'Two random variables at once, one idea at a time',
  lead: 'The joint-distribution course in your Fanout series. Built from Fanout notes 11.1 to 11.5 (two discrete variables, two continuous variables, joint moments, covariance and correlation, normal combinations), then pushed to where statistics and machine learning use them: mutual information, copulas, the tower law as the best predictor, portfolio and whitening, Mahalanobis distance, Gaussian conditioning, Kalman updates, the reparameterization trick and the VAE loss. Start at lesson 1 with no other source.',
  hero: { viz: 'cov2d', opts: { sx: 1.6, sy: 1.2, rho: 0.7, x: 1.5, show: { pts: true, ell: true, reg: true, cond: true } }, caption: 'Four hundred draws of a pair (X, Y). Move ρ to tilt the cloud, and drag in the picture to move the orange slice: its dot is the best guess for Y once you know X. Every chapter builds toward this picture.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'One joint law holds everything about a pair. Sum or integrate it to get marginals, slice and rescale it to condition, average against it to get moments, and for Gaussians two numbers per pair (a mean and a covariance) say it all.',
    joiner: '→',
    items: [
      ['A table of pairs: $p(x,y)$', '1 Two discrete variables'],
      ['Volume over a region: $\\iint_E f\\,dA$', '2 Two continuous variables'],
      ['Average anything: $E[g(X,Y)]$', '3 Joint moments'],
      ['How they move together: $\\Sigma$', '4 Covariance and correlation'],
      ['Normals add to normals', '5 Normal combinations'],
      ['Ellipses and slices: $N_d(\\mu,\\Sigma)$', '6 Multivariate Gaussians']
    ]
  }
};
}
