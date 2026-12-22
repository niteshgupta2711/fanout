{
COURSE.push({
  id: 'c1', num: '1', title: 'Samples, statistics and estimators', blurb: 'What a sample can tell you about a population, why an estimator is a random rule, and how to judge one by its bias, variance and MSE.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Population, parameter, sample', goal: 'Tell a fixed population parameter apart from a statistic computed from a sample.', b: [
      ['p', R`Statistics starts with a question about a big group: what fraction of all voters support a policy, or what is the average battery life of every phone a factory makes. That whole group is the <b>population</b>. A number that describes it, such as its mean $\mu$ or its fraction $p$, is a <b>parameter</b>. You usually cannot measure everyone, so you look at a <b>sample</b>: a few members chosen from the population. A number computed from the sample, such as the sample mean $\bar x$, is a <b>statistic</b>.`],
      ['p', R`<b>Inference</b> means using statistics to learn about parameters, with an honest statement of how wrong you might be. That last part is what the whole course is about.`],
      ['an', R`Tasting soup. The whole pot is the population, its true saltiness is the parameter, and one spoonful is the sample. The spoon tells you about the pot only if you stirred first, which is what random sampling does.`],
      ['rule', 'Naming conventions', R`• Greek letters ($\mu, \sigma^2, p, \theta, \lambda$) for parameters: fixed, usually unknown numbers.<br>• Statistics are computed from data: $\bar x$, $s^2$, $\hat p$. A hat means "an estimate of".<br>• Capital $X_i$ is an observation <i>before</i> it is seen (random); lower-case $x_i$ is the number you actually recorded.<br>• $n$ is the sample size, always positive.`],
      ['ex', 'Name every piece', R`A college has 20,000 students. You ask 400 of them, chosen at random, whether they own a bike; 92 say yes.`, [
        R`Population: all 20,000 students. Parameter: $p$, the fraction of <i>all</i> of them who own a bike. Unknown.`,
        R`Sample: the 400 students asked. Sample size $n = 400$.`,
        R`Statistic: $\hat p = 92/400 = 0.23$.`,
        R`Inference: "$p$ is probably close to 0.23", and later in the course you will say exactly how close.`]],
      ['trap', R`Thinking the parameter changes when you take a new sample. The parameter is fixed. Another 400 students would give a different $\hat p$, but the true $p$ for the college stays where it was.`],
      ['ck', { k: 'choice', q: R`A poll finds that 52% of 1,000 sampled voters support a policy. Which of these is a parameter?`, o: [
        [R`The 52%`, false, R`That was computed from the sample, so it is a statistic.`],
        [R`The fraction of all voters who support the policy`, true, R`Right: it describes the whole population and is unknown.`],
        [R`The number 1,000`, false, R`That is the sample size $n$, a design choice.`]],
        hint: R`A parameter describes the whole population.`, sol: R`The population fraction $p$ is the parameter; $\hat p = 0.52$ is a statistic that estimates it.` }],
      ['ck', { k: 'num', q: R`A quality engineer tests 250 randomly chosen chips and finds 9 defective. What is the estimate $\hat p$ of the defect rate?`, a: 0.036,
        hint: R`Defective divided by tested.`, sol: R`$\hat p = 9/250 = 0.036$, i.e. 3.6%.`,
        miss: [[0.964, R`That is the fraction of good chips. The question asks for defective ones.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Estimator and estimate', goal: 'Distinguish the random rule (estimator) from the number it produces on your data (estimate).', b: [
      ['p', R`Before you collect data, the sample mean is a <i>rule</i>: "add up the $n$ values and divide by $n$". Because the values are not known yet, the result is random. That random rule is an <b>estimator</b>. Once the data arrive and you apply the rule, you get one number, an <b>estimate</b>.`],
      ['an', R`A recipe versus a cake. The recipe (estimator) is fixed, but each batch of ingredients (each sample) gives a slightly different cake (estimate). You judge a recipe by how good its cakes are on average and how much they vary, not by one cake.`],
      ['rule', 'The sample mean as estimator and as estimate', R`$$\bar X = \frac{1}{n}\sum_{i=1}^n X_i \qquad \bar x = \frac{1}{n}\sum_{i=1}^n x_i$$ $\bar X$ is random (capital letters), $\bar x$ is its observed value. The target, the population mean $\mu$, is a fixed parameter.`],
      ['ex', 'From rule to number', R`You measure 4 commute times (minutes): 4, 7, 9, 12.`, [
        R`The estimator is $\bar X = (X_1+X_2+X_3+X_4)/4$.`,
        R`Plug in the data: $\bar x = (4+7+9+12)/4 = 32/4$.`,
        R`$\bar x = 8$ minutes. That is the estimate of $\mu$.`,
        R`A different week would give different times and a different $\bar x$, but the same estimator.`]],
      ['trap', R`Saying "the estimator is 8". The number 8 is an estimate. Properties like "unbiased" or "has standard error 2" belong to the estimator, because they describe how the rule behaves over many possible samples.`],
      ['ck', { k: 'num', q: R`Compute $\bar x$ for the data 3, 5, 5, 11, 6.`, a: 6,
        hint: R`Add, then divide by how many values there are.`, sol: R`$(3+5+5+11+6)/5 = 30/5 = 6$.`,
        miss: [[5, R`5 is the median (and the mode). The mean adds all values and divides by 5.`]] }],
      ['ck', { k: 'choice', q: R`Before the sample is drawn, what is $\bar X$?`, o: [
        [R`A random variable`, true, R`Yes: its value depends on which sample you will get.`],
        [R`A fixed unknown number`, false, R`That describes the parameter $\mu$, not $\bar X$.`],
        [R`Exactly equal to $\mu$`, false, R`It equals $\mu$ only on average, not sample by sample.`]],
        hint: R`Could its value change from one sample to the next?`, sol: R`$\bar X$ is a random variable; $\bar x$ is one realised value; $\mu$ is fixed.` }]
    ]},
    { id: 'l3', lv: 1, title: 'What counts as a statistic', goal: 'Check whether a formula is a legitimate statistic: data and known constants only.', b: [
      ['p', R`A <b>statistic</b> is any quantity you can compute from the observations alone, plus constants you genuinely know (like $n$, or a published conversion factor). If a formula needs an unknown parameter, you cannot compute it from the data, so it is not a statistic.`],
      ['an', R`A statistic is something a robot with only your spreadsheet could calculate. If the robot has to phone the population to ask for $\mu$, it is not a statistic.`],
      ['rule', 'Statistic', R`$T = T(X_1,\dots,X_n)$ is a statistic when it depends only on the data and known constants. Examples: $\bar X$, $\max_i X_i$, $\sum X_i^2$, $(\bar X - 100)/15$ if 100 and 15 are known numbers. Not statistics (when $\mu,\sigma$ are unknown): $\bar X-\mu$, $\sum (X_i-\mu)^2$, $(\bar X-\mu)/(\sigma/\sqrt n)$.`],
      ['ex', 'Sorting formulas', R`Data $X_1,\dots,X_n$ from a population with unknown mean $\mu$ and known standard deviation $\sigma = 4$.`, [
        R`$\bar X/4$: uses data and a known constant ✓ statistic.`,
        R`$\max_i X_i - \min_i X_i$ (the range): data only ✓ statistic.`,
        R`$(\bar X - \mu)\sqrt n/4$: needs the unknown $\mu$ ✗ not a statistic. (It will become useful later as a <i>pivot</i>, but you cannot compute it.)`]],
      ['trap', R`Assuming "random" means "statistic". $(\bar X-\mu)\sqrt n/\sigma$ is random, but you cannot evaluate it, so it cannot serve as an estimate.`],
      ['ck', { k: 'choice', q: R`The mean $\mu$ is unknown. Which of these is <b>not</b> a statistic?`, o: [
        [R`$\sum_i (X_i - \bar X)^2$`, false, R`This uses only the data (and $\bar X$, itself computed from the data).`],
        [R`$\sum_i (X_i - \mu)^2$`, true, R`It needs $\mu$, which you do not know.`],
        [R`$\tfrac12(X_1 + X_n)$`, false, R`Computable from the data.`]],
        hint: R`Look for an unknown parameter inside the formula.`, sol: R`Only $\sum(X_i-\mu)^2$ requires the unknown $\mu$.` }]
    ]},
    { id: 'l4', lv: 2, title: 'Sampling distribution by listing samples', goal: 'Find the exact distribution of a statistic by adding the probabilities of all samples that give each value.', b: [
      ['p', R`Because a statistic is random, it has a probability distribution, called its <b>sampling distribution</b>. For a small discrete population you can find it exactly: list every possible sample, compute the statistic for each, and add up the probabilities of the samples that give the same value.`],
      ['an', R`A tally sheet. Every possible sample is a ticket with a probability written on it. You sort the tickets into piles by the value of the statistic and weigh each pile.`],
      ['rule', 'Combine samples with the same statistic', R`$$P(T=t) = \sum_{\mathbf x:\,T(\mathbf x)=t} P(\mathbf X = \mathbf x)$$ With $N$ equally likely values drawn independently (with replacement), each of the $N^n$ ordered samples has probability $1/N^n$.`],
      ['viz', 'enum', 'Population {1, 2, 3}, two draws with replacement. Switch the statistic to the maximum, or change the population, and watch the bars and the table update.', { pop: [1, 2, 3], n: 2, stat: 'mean' }],
      ['ex', 'Mean of two draws from {1, 2, 3}', R`Draw twice, with replacement, from $\{1,2,3\}$; $T = \bar X$.`, [
        R`There are $3^2 = 9$ ordered samples, each with probability $1/9$.`,
        R`$\bar x = 1$: only (1,1). $\bar x = 1.5$: (1,2), (2,1). $\bar x = 2$: (1,3), (2,2), (3,1).`,
        R`By symmetry $\bar x = 2.5$ has 2 samples and $\bar x = 3$ has 1.`,
        R`So $P(T=1,1.5,2,2.5,3) = \tfrac19,\tfrac29,\tfrac39,\tfrac29,\tfrac19$. Check: they add to $9/9 = 1$ ✓.`]],
      ['trap', R`Giving each distinct value of $T$ equal probability. There are 5 possible means but they are not equally likely: the middle value collects the most samples.`],
      ['ck', { k: 'num', q: R`In the example above, what is $P(\bar X = 2)$?`, a: 1 / 3,
        hint: R`Count ordered samples with mean 2, divide by 9.`, sol: R`(1,3), (2,2), (3,1): 3 samples, so $3/9 = 1/3$.`,
        miss: [[0.2, R`There are 5 possible means, but they are not equally likely. Count samples instead.`]] }],
      ['ck', { k: 'num', q: R`Same population and sampling. What is $P(\max(X_1,X_2) = 3)$?`, a: 5 / 9,
        hint: R`Complement: the max is not 3 when both draws are at most 2.`, sol: R`Both $\le 2$: $2\cdot 2 = 4$ samples. So max $=3$ in $9-4=5$ samples: $5/9$.`,
        miss: [[1 / 3, R`That is the chance one draw equals 3. The max is 3 if either draw is 3.`], [4 / 9, R`That is $P(\max \le 2)$, the complement.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Sampling law versus the data histogram', goal: 'Separate the spread of your recorded values from the spread of a statistic over repeated samples.', b: [
      ['p', R`Two different distributions are easy to mix up. The <b>empirical distribution</b> is the histogram of the values you actually recorded in one sample. The <b>sampling distribution</b> of $\bar X$ describes how $\bar X$ would vary if you repeated the whole sampling process many times. They have different shapes and, for the mean, very different widths.`],
      ['an', R`One photo versus a flipbook. The data histogram is one photograph of a crowd. The sampling distribution is what you get by taking a thousand photographs on different days and recording the average height in each.`],
      ['rule', 'Two distributions, two jobs', R`• Empirical distribution: puts mass $1/n$ on each recorded $x_i$. Its spread estimates the population spread $\sigma$.<br>• Sampling distribution of $\bar X$: spread $\sigma/\sqrt n$ (next chapter). It tells you how precise $\bar x$ is.`],
      ['viz', 'sampdist', 'Top: the population and the dots of your last sample (its empirical distribution). Bottom: the histogram of means from many samples. Draw 1000 and compare the widths.', { pop: 'skew', n: 10, stats: ['mean'] }],
      ['ex', 'Same data, two questions', R`One sample of $n=3$ recorded values: 2, 2, 5.`, [
        R`Empirical distribution: value 2 with weight $2/3$, value 5 with weight $1/3$.`,
        R`Its mean is $\bar x = 3$, the estimate.`,
        R`The sampling distribution of $\bar X$ needs the population, not this sample: it lists the values $\bar X$ <i>could</i> take over all samples of size 3 and their probabilities.`]],
      ['trap', R`Reading the spread of your data as the uncertainty of $\bar x$. Individual values can range widely while $\bar x$ is very precise; the uncertainty of the mean is the spread divided by $\sqrt n$.`],
      ['ck', { k: 'choice', q: R`You record 100 household incomes; they range from 12k to 400k. Which statement is right?`, o: [
        [R`The sampling distribution of $\bar X$ also ranges from 12k to 400k.`, false, R`That confuses the data histogram with the sampling distribution, which is far narrower.`],
        [R`The histogram of the 100 incomes is the empirical distribution; the sampling distribution of $\bar X$ is much narrower.`, true, R`Yes: averaging 100 values cancels much of the variation.`],
        [R`The two distributions are the same when $n$ is large.`, false, R`As $n$ grows the empirical distribution approaches the population, while the sampling distribution of $\bar X$ shrinks to a spike.`]],
        hint: R`Which one describes repeated samples?`, sol: R`The data histogram shows individual incomes; the sampling distribution of $\bar X$ shows how the average would vary, with spread $\sigma/\sqrt{100} = \sigma/10$.` }]
    ]},
    { id: 'l6', lv: 2, title: 'The sample mean is unbiased', goal: 'Show that E of the sample mean equals the population mean, using only linearity.', b: [
      ['p', R`An estimator is <b>unbiased</b> if, averaged over all possible samples, it hits the target exactly. The sample mean is unbiased for $\mu$ whenever each observation has the same finite mean $\mu$. The proof uses only linearity of expectation, so independence is <i>not</i> needed for this fact.`],
      ['an', R`A bathroom scale that is right on average. Any one reading may be off, but there is no built-in tilt up or down.`],
      ['rule', 'Unbiased mean', R`If $E[X_i] = \mu$ for every $i$, then $$E[\bar X] = \frac1n\sum_{i=1}^n E[X_i] = \frac1n\cdot n\mu = \mu.$$ Any weighted average $T = \sum w_i X_i$ with $\sum w_i = 1$ is also unbiased.`],
      ['ex', 'Dependence does not break it', R`Let $X_1$ have mean 10, and set $X_2 = X_1$ (a duplicated record). Estimate with $\bar X = (X_1 + X_2)/2$.`, [
        R`$E[\bar X] = \tfrac12(E[X_1] + E[X_2]) = \tfrac12(10+10)$.`,
        R`$= 10 = \mu$ ✓ unbiased, even though $X_1, X_2$ are perfectly dependent.`,
        R`What dependence <i>does</i> change is the variance, which you will see in Chapter 2.`]],
      ['trap', R`Believing unbiasedness requires independence or normality. It requires only a common finite mean and a sample that really comes from the population you care about.`],
      ['ck', { k: 'num', q: R`For which constant $c$ is $T = c\,(X_1+X_2+X_3+X_4)$ unbiased for $\mu$?`, a: 0.25,
        hint: R`Compute $E[T]$ and set it equal to $\mu$.`, sol: R`$E[T] = c\cdot 4\mu = \mu$ gives $c = 1/4$.`,
        miss: [[4, R`$E[T] = 4c\mu$; solving $4c\mu = \mu$ gives $c = 1/4$, not 4.`]] }],
      ['ck', { k: 'choice', q: R`Which estimator of $\mu$ is unbiased (each $X_i$ has mean $\mu$)?`, o: [
        [R`$0.2X_1 + 0.3X_2 + 0.5X_3$`, true, R`Weights add to 1, so the expectation is $\mu$.`],
        [R`$0.5X_1 + 0.5X_2 + 0.5X_3$`, false, R`Weights add to 1.5, giving $1.5\mu$.`],
        [R`$X_1X_2$`, false, R`For independent $X_i$, $E[X_1X_2] = \mu^2$, not $\mu$.`]],
        hint: R`Add the weights.`, sol: R`The weights must add up to 1. Only $0.2 + 0.3 + 0.5$ does.` }]
    ]},
    { id: 'l7', lv: 2, title: 'Changing units', goal: 'Transform a mean and its standard error under a change of units.', b: [
      ['p', R`If every observation is converted by the same linear rule $Y_i = aX_i + b$ (Celsius to Fahrenheit, dollars to euros), the sample mean converts by the same rule. Spreads (standard deviations and standard errors) scale by $|a|$, and the shift $b$ has no effect on them.`],
      ['an', R`Moving every runner in a race 10 metres forward does not change the gaps between them. Doubling all distances doubles every gap.`],
      ['rule', 'Linear change of units', R`$$Y_i = aX_i + b \;\Longrightarrow\; \bar Y = a\bar X + b,\qquad \mathrm{SD}(\bar Y) = |a|\,\mathrm{SD}(\bar X).$$`],
      ['ex', 'Celsius to Fahrenheit', R`A sample of temperatures has $\bar x = 20$ °C with standard error 0.5 °C. Convert with $F = 1.8C + 32$.`, [
        R`Mean: $\bar y = 1.8\cdot 20 + 32 = 68$ °F.`,
        R`Standard error: $1.8 \cdot 0.5 = 0.9$ °F. The $+32$ does not enter.`,
        R`Check by intuition: a 1 °C uncertainty is a 1.8 °F uncertainty ✓.`]],
      ['trap', R`Adding the shift to the standard error ("0.5 + 32"). Shifts move the centre only.`],
      ['ck', { k: 'num', q: R`$\bar x = 25$ °C. What is $\bar y$ in °F, using $F = 1.8C + 32$?`, a: 77,
        hint: R`Apply the same rule to the mean.`, sol: R`$1.8\cdot 25 + 32 = 45 + 32 = 77$.`,
        miss: [[45, R`You forgot the $+32$ shift: means shift too.`]] }],
      ['ck', { k: 'num', q: R`The standard error in grams is 6. What is it in kilograms?`, a: 0.006,
        hint: R`$a = 1/1000$.`, sol: R`$|a| \cdot 6 = 6/1000 = 0.006$ kg.`,
        miss: [[6000, R`Kilograms are bigger units, so the number gets smaller: divide by 1000.`]] }]
    ]},
    { id: 'l8', lv: 2, title: 'Bias', goal: 'Compute the bias of an estimator and recognise a systematically low or high rule.', b: [
      ['p', R`The <b>bias</b> of an estimator $T$ for target $\theta$ is how far its average lands from the target. Zero bias means unbiased. A negative bias means it tends to undershoot. Bias is a property of the rule over repeated samples, never of a single estimate.`],
      ['an', R`A rifle whose sight is mounted crooked. Even a perfect marksman's shots cluster around the wrong spot. The distance from the cluster centre to the bullseye is the bias.`],
      ['rule', 'Bias', R`$$\mathrm{Bias}(T) = E[T] - \theta.$$ Classic biased examples: the sample maximum for the upper end $\theta$ of Uniform$(0,\theta)$ has $E[\max] = \frac{n}{n+1}\theta$; the variance that divides by $n$ has mean $\frac{n-1}{n}\sigma^2$.`],
      ['viz', 'enum', 'Statistic set to the sample maximum. The green line is the population maximum; the orange line is E[T]. The max can never exceed the target, so it lands short on average.', { pop: [1, 2, 3], n: 2, stat: 'max' }],
      ['ex', 'Bias of the max from {1, 2, 3}', R`Two draws with replacement; $T = \max$; target $\theta = 3$.`, [
        R`$P(T=1) = 1/9$, $P(T=2) = 3/9$, $P(T=3) = 5/9$.`,
        R`$E[T] = (1\cdot1 + 2\cdot3 + 3\cdot5)/9 = 22/9 \approx 2.444$.`,
        R`$\mathrm{Bias} = 22/9 - 3 = -5/9 \approx -0.556$: biased low ✓ as expected, since $T \le 3$ always.`]],
      ['trap', R`Calling an estimator biased because one estimate missed. Every estimate misses a little. Bias asks whether the misses average out to zero.`],
      ['ck', { k: 'num', q: R`For Uniform$(0,\theta)$ with $n=4$ and $\theta = 10$, $E[\max] = \frac{n}{n+1}\theta$. What is the bias of the max?`, a: -2,
        hint: R`First $E[\max]$, then subtract $\theta$.`, sol: R`$E[\max] = \tfrac45\cdot 10 = 8$, so bias $= 8 - 10 = -2$.`,
        miss: [[8, R`8 is $E[\max]$. Bias subtracts the target: $8 - 10$.`], [2, R`Check the sign: the max undershoots, so bias is negative.`]] }],
      ['ck', { k: 'num', q: R`Which constant $c$ makes $c\cdot\max$ unbiased for $\theta$ when $n = 4$?`, a: 1.25,
        hint: R`You need $c\cdot\frac{n}{n+1}\theta = \theta$.`, sol: R`$c = \frac{n+1}{n} = \frac54 = 1.25$.`,
        miss: [[0.8, R`That is $n/(n+1)$, the shrink factor itself. Invert it.`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Mean squared error', goal: 'Split the MSE of an estimator into variance plus squared bias, and prove it.', b: [
      ['p', R`Bias alone does not tell you how good an estimator is: an unbiased rule can be wildly scattered. The <b>mean squared error</b> (MSE) measures the average squared distance from the target, and it splits neatly into the scatter (variance) and the systematic offset (bias squared).`],
      ['an', R`Darts. MSE is the average squared distance of your darts from the bullseye. Some of that comes from a shaky hand (variance), some from aiming at the wrong spot (bias).`],
      ['rule', 'Bias–variance decomposition', R`For a fixed target $\theta$ and $T$ with finite second moment: $$E[(T-\theta)^2] = \mathrm{Var}(T) + \mathrm{Bias}(T)^2.$$ The average runs over repeated samples. For an unbiased estimator such as $\hat p$, MSE equals the sampling variance. This is not the "MSE" loss of a regression fit, which averages residuals within one data set.`],
      ['viz', 'mse', 'Slide the bias and the spread. The bar shows how the MSE splits into variance (blue) and squared bias (orange).', { mode: 'dart', bias: 0.5, sd: 1 }],
      ['ex', 'The proof in three lines', R`Write $m = E[T]$.`, [
        R`$T - \theta = (T - m) + (m - \theta)$.`,
        R`Square and take expectations: $E[(T-m)^2] + 2(m-\theta)E[T-m] + (m-\theta)^2$.`,
        R`$E[T - m] = 0$, so the cross term vanishes: $\mathrm{MSE} = \mathrm{Var}(T) + \mathrm{Bias}^2$ ✓.`]],
      ['trap', R`Adding the bias itself instead of its square, or adding standard deviation instead of variance. Units must match: variance and squared bias are both in squared units.`],
      ['ck', { k: 'num', q: R`An estimator has bias $-0.3$ and standard deviation $0.4$. What is its MSE?`, a: 0.25,
        hint: R`Square both before adding.`, sol: R`$0.4^2 + (-0.3)^2 = 0.16 + 0.09 = 0.25$.`,
        miss: [[-0.14, R`Square the bias: $(-0.3)^2 = +0.09$.`], [0.49, R`Do not square the sum. Add $0.16$ and $0.09$.`]] }],
      ['ck', { k: 'choice', q: R`Estimator A is unbiased with variance 4. Estimator B has bias 1 and variance 2. Which has smaller MSE?`, o: [
        [R`A, because it is unbiased`, false, R`Unbiased does not mean smaller error: A's MSE is 4.`],
        [R`B`, true, R`B's MSE is $2 + 1^2 = 3 \lt 4$.`],
        [R`They tie`, false, R`$4$ versus $3$.`]],
        hint: R`Compute each MSE.`, sol: R`MSE(A) $= 4$; MSE(B) $= 2 + 1 = 3$. B wins.` }]
    ]},
    { id: 'l10', lv: 3, title: 'Trading bias for variance', goal: 'Find the shrinkage factor that minimises the MSE of c times the sample mean.', b: [
      ['p', R`Because MSE adds variance and squared bias, accepting a little bias can buy a big drop in variance. Shrinking the sample mean toward zero, $T_c = c\bar X$ with $0 \lt c \lt 1$, is the simplest example and the seed of ridge regression and weight decay.`],
      ['an', R`Turning down the volume on a noisy radio. You lose a little of the true signal (bias) but cut the static (variance) a lot.`],
      ['rule', 'MSE of a shrunken mean', R`With $E[\bar X] = \mu$, $\mathrm{Var}(\bar X) = \sigma^2/n$: $$\mathrm{MSE}(c) = c^2\frac{\sigma^2}{n} + (1-c)^2\mu^2,\qquad c^* = \frac{\mu^2}{\mu^2 + \sigma^2/n}.$$ Since $c^*$ depends on the unknown $\mu$, it cannot be used exactly; practical shrinkage estimates it.`],
      ['viz', 'mse', 'Drag c. Blue is variance, purple dashed is squared bias, black is the MSE. Change μ and σ²/n to move the best c.', { mode: 'shrink', mu: 2, s2n: 1, c: 1 }],
      ['ex', 'Best shrink when μ = 2, σ²/n = 1', R`Compare $c = 1$ (plain $\bar X$) with the best $c$.`, [
        R`$c^* = 4/(4+1) = 0.8$.`,
        R`$\mathrm{MSE}(0.8) = 0.64\cdot 1 + 0.04 \cdot 4 = 0.64 + 0.16 = 0.8$.`,
        R`$\mathrm{MSE}(1) = 1$. Shrinking cuts the MSE by 20% ✓.`]],
      ['trap', R`Concluding that biased estimators are always better. The gain depends on the unknown $\mu$: shrinking toward zero helps a lot when $\mu$ is near zero and can hurt when you shrink too hard.`],
      ['ck', { k: 'num', q: R`With $\mu = 1$ and $\sigma^2/n = 1$, what is the best $c$?`, a: 0.5,
        hint: R`$c^* = \mu^2/(\mu^2 + \sigma^2/n)$.`, sol: R`$1/(1+1) = 0.5$.`,
        miss: [[1, R`$c=1$ is the unbiased choice, not the MSE-minimising one.`]] }],
      ['ck', { k: 'num', q: R`Same setting. What is $\mathrm{MSE}(0.5)$?`, a: 0.5,
        hint: R`$c^2\sigma^2/n + (1-c)^2\mu^2$.`, sol: R`$0.25\cdot1 + 0.25\cdot 1 = 0.5$, half the MSE of $\bar X$.`,
        miss: [[0.25, R`You included only one of the two terms.`]] }]
    ]},
    { id: 'l11', lv: 3, title: 'Consistency', goal: 'Show an estimator homes in on its target as n grows, using MSE and Chebyshev.', b: [
      ['p', R`Unbiasedness is about the average over samples of a fixed size. <b>Consistency</b> is about what happens as the sample size grows: a consistent estimator gets arbitrarily close to the target with probability approaching 1. A simple sufficient condition: the MSE goes to 0.`],
      ['an', R`Zooming a camera. Each step of zoom (more data) brings the target into sharper focus until the blur is gone.`],
      ['rule', 'Consistency and Chebyshev', R`$T_n$ is consistent for $\theta$ if $P(|T_n - \theta| \ge \varepsilon) \to 0$ for every $\varepsilon \gt 0$. If $\mathrm{MSE}(T_n) \to 0$, it is consistent. For the mean, Chebyshev's inequality gives $$P(|\bar X - \mu| \ge \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2}.$$`],
      ['ex', 'A guaranteed bound', R`$\sigma = 2$, tolerance $\varepsilon = 0.5$. How large must $n$ be for the Chebyshev bound to be at most 0.05?`, [
        R`Bound: $\dfrac{4}{n \cdot 0.25} = \dfrac{16}{n}$.`,
        R`Need $16/n \le 0.05$, so $n \ge 320$.`,
        R`This bound is crude but holds for every distribution with that $\sigma$ ✓.`]],
      ['trap', R`Thinking unbiased implies consistent. $T = X_1$ (use only the first observation) is unbiased for $\mu$ but never improves with $n$. Conversely $R/n$ for the variance is biased yet consistent, because its bias $-\sigma^2/n$ vanishes.`],
      ['ck', { k: 'num', q: R`With $\sigma = 10$ and $\varepsilon = 1$, what does Chebyshev bound $P(|\bar X - \mu|\ge 1)$ by when $n = 1000$?`, a: 0.1,
        hint: R`$\sigma^2/(n\varepsilon^2)$.`, sol: R`$100/(1000\cdot 1) = 0.1$.`,
        miss: [[0.01, R`Use $\sigma^2 = 100$, not $\sigma = 10$.`]] }],
      ['ck', { k: 'num', q: R`With $\sigma = 2$ and $\varepsilon = 0.5$, the smallest $n$ with Chebyshev bound $\le 0.1$?`, a: 160,
        hint: R`$\sigma^2/(n\varepsilon^2) = 16/n$.`, sol: R`$16/n \le 0.1 \Rightarrow n \ge 160$.`,
        miss: [[80, R`Square $\varepsilon$: $0.5^2 = 0.25$, so the bound is $4/(0.25n) = 16/n$.`]] }]
    ]},
    { id: 'l12', lv: 4, title: 'Who got sampled: representativeness', goal: 'Correct a mean for an unrepresentative sample with weights, and see why ML suffers distribution shift.', b: [
      ['p', R`Every guarantee so far ("$\bar X$ is unbiased") is relative to the distribution the sample actually comes from. If that is not the population you care about, the estimate is biased no matter how large $n$ is. Weighting can fix this when you know how the sample differs from the population.`],
      ['an', R`Asking about gym habits only at the gym door. Thousands of answers will not fix it: everyone you met already goes to the gym.`],
      ['rule', 'Reweighting to the target population', R`If the population has group shares $w_g$ and the group means in the sample are $\bar x_g$, the post-stratified estimate is $\sum_g w_g \bar x_g$. More generally, with unit inclusion probabilities $\pi_i$, the Horvitz–Thompson estimator $\sum_{i\in\text{sample}} y_i/\pi_i$ is unbiased for the population total. In ML, importance weights $w(x) = p_{\text{test}}(x)/p_{\text{train}}(x)$ correct covariate shift: $E_{\text{train}}[w(X)f(X)] = E_{\text{test}}[f(X)]$.`],
      ['ex', 'Oversampled group', R`The population is 70% group A and 30% group B. Your sample is half A, half B, with sample means $\bar x_A = 10$ and $\bar x_B = 20$.`, [
        R`Naive mean of the pooled sample: $0.5\cdot 10 + 0.5\cdot 20 = 15$.`,
        R`Reweight to the population: $0.7\cdot 10 + 0.3\cdot 20 = 7 + 6 = 13$.`,
        R`The naive figure overweights B and is biased upward by 2 ✓.`]],
      ['trap', R`Believing a huge sample cures selection bias. Size shrinks variance only. The famous 1936 Literary Digest poll had over two million responses and still called the US election wrong, because it drew from lists that favoured wealthier voters.`],
      ['ck', { k: 'num', q: R`Population: 60% urban, 40% rural. Sample means: urban 50, rural 30, but the sample was 80% urban. What is the reweighted estimate?`, a: 42,
        hint: R`Use the population shares, not the sample shares.`, sol: R`$0.6\cdot 50 + 0.4\cdot 30 = 30 + 12 = 42$.`,
        miss: [[46, R`That uses the sample shares (0.8 and 0.2). Weight by the population shares.`]] }],
      ['ck', { k: 'choice', q: R`A spam model is trained on 2022 emails and deployed in 2026, where spam looks different. Which statement is right?`, o: [
        [R`Its 2022 test accuracy is an unbiased estimate of 2026 accuracy.`, false, R`Only if 2026 emails come from the same distribution, which is the point in doubt.`],
        [R`The test accuracy estimates performance on the 2022 distribution; on 2026 data it can be biased.`, true, R`Unbiasedness is always relative to the sampling distribution.`],
        [R`Collecting more 2022 test emails removes the problem.`, false, R`More of the wrong population lowers variance, not bias.`]],
        hint: R`Unbiased for which population?`, sol: R`An estimate is unbiased only for the distribution it was sampled from; distribution shift creates bias that more data from the old distribution cannot fix.` }]
    ]}
  ],
  practice: [
    [1, R`A factory claims its bolts average 50 mm. You measure 30 random bolts and get $\bar x = 50.4$ mm. Name the population, the parameter, the statistic and the estimate.`, R`Which number describes all bolts, and which comes from your 30?`, R`Population: all bolts the factory makes. Parameter: their mean length $\mu$ (unknown; the claim is $\mu = 50$). Statistic: the estimator $\bar X$ of 30 lengths. Estimate: $\bar x = 50.4$ mm.`],
    [1, R`Weights recorded in pounds have $\bar x = 150$ and standard error 2. Convert both to kilograms (1 lb $= 0.4536$ kg).`, R`$a = 0.4536$, $b = 0$.`, R`$\bar y = 0.4536\cdot150 = 68.04$ kg; SE $= 0.4536\cdot 2 = 0.9072$ kg.`],
    [2, R`Draw two values <b>without</b> replacement from $\{1, 2, 4\}$. Find the sampling distribution of $\bar X$ and check that $E[\bar X] = \mu$.`, R`List the 6 ordered pairs of distinct values.`, R`Pairs: (1,2),(2,1) give 1.5; (1,4),(4,1) give 2.5; (2,4),(4,2) give 3. Each value has probability $2/6 = 1/3$. $E[\bar X] = (1.5+2.5+3)/3 = 7/3$, and $\mu = (1+2+4)/3 = 7/3$ ✓.`],
    [2, R`$X_1, X_2$ are IID with mean $\mu$, variance $\sigma^2$. Show $T = (X_1 + 2X_2)/3$ is unbiased and compare its variance with $\bar X$'s.`, R`Variance of $aX_1 + bX_2$ for independent terms is $a^2\sigma^2 + b^2\sigma^2$.`, R`$E[T] = (\mu + 2\mu)/3 = \mu$. $\mathrm{Var}(T) = (1 + 4)\sigma^2/9 = 5\sigma^2/9 \approx 0.556\sigma^2$, while $\mathrm{Var}(\bar X) = \sigma^2/2 = 0.5\sigma^2$. Both unbiased; equal weights win.`],
    [2, R`For Uniform$(0,\theta)$, $E[\max] = n\theta/(n+1)$. With $n = 9$ and observed max 7.2, give the unbiased estimate based on the max.`, R`Multiply by $(n+1)/n$.`, R`$\hat\theta = \tfrac{10}{9}\cdot 7.2 = 8$.`],
    [3, R`Estimator A: unbiased, variance 4. Estimator B: bias 1.5, variance 1. Which has the smaller MSE? At what bias would B tie with A?`, R`MSE = Var + Bias².`, R`MSE(A) $= 4$, MSE(B) $= 1 + 2.25 = 3.25$, so B wins. Tie when $1 + b^2 = 4$, i.e. $|b| = \sqrt3 \approx 1.732$.`],
    [3, R`Prove $E[(T-\theta)^2] = \mathrm{Var}(T) + (E[T]-\theta)^2$.`, R`Add and subtract $E[T]$ inside the square.`, R`Let $m = E[T]$. $(T-\theta)^2 = (T-m)^2 + 2(T-m)(m-\theta) + (m-\theta)^2$. Taking expectations, the middle term is $2(m-\theta)E[T-m] = 0$, leaving $\mathrm{Var}(T) + (m-\theta)^2$.`],
    [3, R`Give an estimator that is unbiased but not consistent, and one that is biased but consistent, for the mean $\mu$ of IID data with variance $\sigma^2$.`, R`Think about which estimators improve with $n$.`, R`Unbiased, not consistent: $T = X_1$ (variance $\sigma^2$ forever). Biased, consistent: $T = \frac{n}{n+1}\bar X$, with bias $-\mu/(n+1) \to 0$ and variance $\frac{n\sigma^2}{(n+1)^2} \to 0$, so MSE $\to 0$.`],
    [4, R`For Uniform$(0,\theta)$, compare $T_1 = 2\bar X$ and $T_2 = \frac{n+1}{n}\max_i X_i$. Both are unbiased. Find their variances, using $\mathrm{Var}(\max) = \frac{n\theta^2}{(n+1)^2(n+2)}$, and evaluate at $n = 10$.`, R`$\mathrm{Var}(X_i) = \theta^2/12$.`, R`$\mathrm{Var}(T_1) = 4\cdot\frac{\theta^2}{12n} = \frac{\theta^2}{3n}$. $\mathrm{Var}(T_2) = \frac{(n+1)^2}{n^2}\cdot\frac{n\theta^2}{(n+1)^2(n+2)} = \frac{\theta^2}{n(n+2)}$. At $n=10$: $\theta^2/30 \approx 0.0333\theta^2$ versus $\theta^2/120 \approx 0.0083\theta^2$. The max-based estimator is 4 times more precise, and the gap grows with $n$ (it shrinks like $1/n^2$, not $1/n$).`],
    [4, R`<b>James–Stein.</b> You observe $X \sim N_d(\boldsymbol\mu, I)$ with $d \ge 3$. The estimator $\left(1 - \frac{d-2}{\|X\|^2}\right)X$ has smaller total MSE than $X$ for every $\boldsymbol\mu$. With $d = 10$ and $\|X\|^2 = 40$, what shrink factor is applied? Why is this result surprising, and how does it relate to the lesson on shrinkage?`, R`Plug in. Then think: what did $c^*$ need that you did not have?`, R`Factor $= 1 - 8/40 = 0.8$. Surprise: $X$ is the natural, unbiased, maximum-likelihood estimate, yet it is beaten everywhere when $d\ge3$. The lesson's $c^* = \mu^2/(\mu^2+\sigma^2/n)$ needed the unknown $\mu$; James–Stein estimates the needed shrinkage from the data itself ($\|X\|^2$ estimates $\|\boldsymbol\mu\|^2 + d$). The same idea drives ridge regression, weight decay and empirical Bayes.`],
    [4, R`<b>Horvitz–Thompson.</b> Each population unit $j = 1,\dots,N$ is included in the sample with known probability $\pi_j \gt 0$. Let $I_j$ indicate inclusion. Show $\hat Y = \sum_j I_j y_j/\pi_j$ is unbiased for the total $\sum_j y_j$.`, R`Take expectations term by term; $E[I_j] = \pi_j$.`, R`$E[\hat Y] = \sum_j \frac{y_j}{\pi_j}E[I_j] = \sum_j \frac{y_j}{\pi_j}\pi_j = \sum_j y_j$ ✓. Only linearity is used, so it works for any design (clusters, unequal probabilities, dependence between inclusions), as long as every $\pi_j \gt 0$ is known. A unit with $\pi_j = 0$ can never be seen, and no weighting can recover it.`]
  ]
});
}
