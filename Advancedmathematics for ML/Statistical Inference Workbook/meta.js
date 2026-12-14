{
window.META = {
  title: 'Statistical Inference Workbook',
  headline: 'Statistical inference, one idea at a time',
  lead: 'From "what is a sample?" to Fisher information, Wilson intervals and regression bands. Built on Fanout 12.1 Sampling and estimators, 12.2 Likelihood and estimation and 12.3 Confidence intervals, then pushed to the level used in research and machine learning.',
  hero: { viz: 'cisim', opts: { method: 't', n: 10, level: 0.95, methods: ['z', 't', 'zs', 'wald', 'wilson', 'cp'], auto: 50 }, caption: 'Each line is a 95% interval from a fresh sample. The green truth never moves; about 1 in 20 intervals misses it. Change the method, n or the level and press Draw.' },
  bigIdea: {
    title: 'The one idea behind every chapter',
    text: 'A number computed from data is random. Knowing how it varies from sample to sample is what turns a guess into an estimate with an honest error bar.',
    joiner: '→',
    items: [['A statistic is a random rule', '1 Estimators'], ['Its spread shrinks like $1/\\sqrt n$', '2 Precision'], ['Its shape is normal, $t$ or $\\chi^2$', '3 Sampling laws'], ['Likelihood scores every $\\theta$', '4 Likelihood'], ['The best score is the MLE', '5 MLE'], ['Invert a pivot to get an interval', '6 Intervals'], ['Compare groups and fit lines', '7 Two samples and regression']]
  }
};
}
