{
window.META = {
  title: 'Probability Workbook',
  headline: 'Probability and random variables, one idea at a time',
  lead: 'Fanout Mathematics for ML 10.1–10.6, from counting outcomes to Bayes, densities, transformations, moments and the named distributions, then on to the limit theorems and the probability inside modern machine learning.',
  hero: { viz: 'bayesbox', opts: { pr: 0.01, se: 0.95, fp: 0.05 }, caption: 'A test that is 95% accurate, for a condition 1 in 100 people have. Drag the prior: a positive result means far less than most people guess when the condition is rare.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'Probability is mass spread over possibilities. Each chapter asks a different question about that mass.',
    joiner: '→',
    items: [['Measure it: $P(A)$', '1 Foundations'], ['Condition it: $P(H\\mid E)$', '2 Bayes'], ['Spread it: $f_X,\\ F_X$', '3 Densities'], ['Move it: $Y=g(X)$', '4 Transforms'], ['Summarise it: $\\mu,\\ \\sigma^2$', '5 Moments'], ['Count it: Binomial, Poisson', '6 Discrete laws'], ['Time it: Gamma, $\\chi^2$, $t$', '7 Continuous laws'], ['Average it: LLN, CLT, ML', '8 Frontier']]
  }
};
}
