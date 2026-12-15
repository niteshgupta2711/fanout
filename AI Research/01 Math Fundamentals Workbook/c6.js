{
COURSE.push({
  id: 'c6', num: '6', title: 'Entropy, cross-entropy and KL divergence', blurb: 'Surprise, entropy, cross-entropy and KL divergence: the information theory behind every classification and language-model loss, and behind the KL penalties of RLHF.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Surprise', goal: 'Compute the surprise of an outcome in bits from its probability.', b: [
      ['p', R`Rare events carry more information than common ones. "The sun rose" tells you nothing; "it snowed in July" tells you a lot. Information theory measures this as <b>surprise</b>: $-\log_2 p$ bits for an outcome of probability $p$.`],
      ['an', R`Surprise is the number of yes/no questions you would need to pin the outcome down. One of 8 equally likely doors takes 3 questions (left half? left quarter? left one?), and $-\log_2(1/8) = 3$.`],
      ['rule', 'Surprise (self-information)', R`$$I(x) = -\log_2 p(x)\ \text{bits}\quad(p > 0).$$ Certain outcomes ($p = 1$) carry 0 bits. Halving the probability adds 1 bit. With natural logs the unit is the <b>nat</b>: $1$ bit $= \ln 2 \approx 0.693$ nats.`],
      ['ex', 'Three outcomes', R`Surprise of outcomes with probabilities $1/2$, $1/4$, $1/8$.`, [
        R`$-\log_2(1/2) = 1$ bit.`,
        R`$-\log_2(1/4) = 2$ bits.`,
        R`$-\log_2(1/8) = 3$ bits ✓: each halving adds one bit.`]],
      ['trap', R`Thinking surprise can be negative. Because $0 \lt p \le 1$, $\log_2 p \le 0$, so $-\log_2 p \ge 0$ always.`],
      ['ck', { k: 'num', q: R`Surprise in bits of an outcome with probability $1/16$?`, a: 4, hint: R`$16 = 2^4$.`, sol: R`$-\log_2(1/16) = \log_2 16 = 4$.`, miss: [[-4, R`Surprise is $-\log_2 p$: the minus sign makes it positive.`], [16, R`Take the logarithm: $\log_2 16 = 4$.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Entropy: average surprise', goal: 'Compute the entropy of a distribution as its expected surprise.', b: [
      ['p', R`<b>Entropy</b> is the surprise you expect on average, weighting each outcome's surprise by how often it happens. A fair coin has entropy 1 bit per toss. A coin that lands heads 75% of the time is more predictable, so its entropy is lower.`],
      ['an', R`Entropy is the average length of the shortest yes/no questioning game needed to report each outcome. Predictable sources need fewer questions on average.`],
      ['rule', 'Entropy', R`$$H(P) = -\sum_x p(x)\log_2 p(x).$$ By convention $0\log 0 = 0$, so impossible outcomes add nothing. For $K$ outcomes, $0 \le H \le \log_2 K$, with the maximum at the uniform distribution.`],
      ['viz', 'dist', 'Slide p. Entropy peaks at 1 bit for a fair coin and falls to 0 as the coin becomes certain.', { p: 0.75, q: false }],
      ['ex', 'A biased coin', R`Entropy of $P = [0.75, 0.25]$.`, [
        R`Surprises: $-\log_2 0.75 \approx 0.415$ and $-\log_2 0.25 = 2$.`,
        R`Weight them: $0.75\cdot0.415 + 0.25\cdot2 \approx 0.311 + 0.5$.`,
        R`$H \approx 0.811$ bits, below the fair coin's 1 bit ✓.`]],
      ['trap', R`Reading low entropy as "the model is right". A model can be very confident (low entropy) and wrong. Entropy measures spread, not correctness.`],
      ['ck', { k: 'num', q: R`Entropy in bits of a uniform distribution over 4 outcomes?`, a: 2, hint: R`Each outcome has surprise $\log_2 4$.`, sol: R`Every outcome has surprise 2 bits, so the average is $2$.`, miss: [[4, R`Average the surprise; do not count the outcomes.`]] }],
      ['ck', { k: 'num', q: R`Entropy of $[1, 0, 0]$?`, a: 0, hint: R`Use $0\log 0 = 0$ and $\log 1 = 0$.`, sol: R`$-(1\cdot0 + 0 + 0) = 0$: a certain outcome carries no surprise.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Cross-entropy', goal: 'Compute the expected surprise when you code outcomes from P using a model Q.', b: [
      ['p', R`Suppose outcomes really follow $P$, but you measure surprise using your model's probabilities $Q$. The average surprise you experience is the <b>cross-entropy</b> $H(P, Q)$. It is the loss used to train classifiers and language models: $P$ is the data, $Q$ the model.`],
      ['an', R`You pack for a trip using a weather forecast ($Q$) while the real weather follows $P$. Cross-entropy is how much luggage you end up hauling on average. A bad forecast makes you carry more.`],
      ['rule', 'Cross-entropy', R`$$H(P, Q) = -\sum_x p(x)\log q(x).$$ It is never below $H(P)$, and equals it only when $Q = P$. It is infinite if $Q$ gives probability $0$ to something $P$ allows.`],
      ['ex', 'A fair-coin model for a biased coin', R`$P = [0.75, 0.25]$, $Q = [0.5, 0.5]$. Find $H(P, Q)$ in bits.`, [
        R`Surprise under $Q$: 1 bit for each outcome.`,
        R`Average under $P$: $0.75\cdot1 + 0.25\cdot1 = 1$ bit.`,
        R`$1 > H(P) \approx 0.811$ ✓: the mismatch costs about $0.189$ bits per toss.`]],
      ['trap', R`Swapping the roles. $H(P, Q)$ averages over the <b>data</b> distribution $P$ but takes logs of the <b>model</b> $Q$. Writing $-\sum q\log p$ is a different quantity.`],
      ['ck', { k: 'num', q: R`$P = [0.5, 0.5]$ and $Q = [0.25, 0.75]$. Cross-entropy $H(P, Q)$ in bits, to 3 decimals.`, a: 0.5 * 2 + 0.5 * -Math.log2(0.75), hint: R`Surprises under $Q$: $2$ and $\approx0.415$.`, sol: R`$0.5\cdot2 + 0.5\cdot0.415 \approx 1.208$ bits.`, miss: [[1, R`That is $H(P)$; use $Q$'s probabilities inside the log.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'KL divergence', goal: 'Compute D_KL(P ‖ Q), interpret it as extra cost, and check its asymmetry.', b: [
      ['p', R`The <b>Kullback-Leibler divergence</b> is the <b>extra</b> expected surprise from using $Q$ when the truth is $P$: cross-entropy minus entropy. It measures how far $Q$ is from $P$, though it is not a true distance.`],
      ['an', R`KL is the excess baggage fee. Entropy is the luggage you would need with a perfect forecast; cross-entropy is what you carried; KL is the difference you paid for trusting the wrong forecast.`],
      ['rule', 'KL divergence', R`$$D_{\mathrm{KL}}(P\,\|\,Q) = \sum_x p(x)\log\frac{p(x)}{q(x)} = H(P, Q) - H(P).$$ It is $\ge 0$, equals $0$ only when $P = Q$, is <b>not symmetric</b>, and is $\infty$ if $q(x) = 0$ where $p(x) > 0$.`],
      ['viz', 'dist', 'Red dot: the true coin P. Purple: the model Q. Move Q toward P and watch KL fall to 0. Compare the two directions of KL.', { p: 0.75, q: 0.5 }],
      ['ex', 'Both directions', R`$P = [0.75, 0.25]$, $Q = [0.5, 0.5]$, base-2 logs.`, [
        R`$D(P\|Q) = 0.75\log_2\tfrac{0.75}{0.5} + 0.25\log_2\tfrac{0.25}{0.5} = 0.75(0.585) + 0.25(-1) \approx 0.1887$ bits.`,
        R`Check: $H(P, Q) - H(P) = 1 - 0.8113 = 0.1887$ ✓.`,
        R`$D(Q\|P) = 0.5\log_2\tfrac{0.5}{0.75} + 0.5\log_2\tfrac{0.5}{0.25} = -0.2925 + 0.5 \approx 0.2075$ bits. Different ✓.`]],
      ['p', R`<pre class="code"><code>from math import log2
P, Q = [0.75, 0.25], [0.5, 0.5]
kl = sum(p * log2(p / q) for p, q in zip(P, Q) if p > 0)
print(round(kl, 4))   # 0.1887</code></pre>`],
      ['trap', R`Calling KL a distance. It fails symmetry and the triangle inequality. Its square root is not a metric either. (The Jensen-Shannon divergence is symmetric, and its square root is a metric.)`],
      ['ck', { k: 'num', q: R`$P = [1, 0]$ and $Q = [0.5, 0.5]$. Find $D_{\mathrm{KL}}(P\|Q)$ in bits.`, a: 1, hint: R`The second term has $p = 0$ and contributes nothing.`, sol: R`$1\cdot\log_2(1/0.5) = 1$ bit.`, miss: [[0, R`KL is 0 only when $P = Q$. Here $Q$ spreads probability onto an outcome that never happens.`]] }],
      ['ck', { k: 'choice', q: R`$P = [0.5, 0.5]$ and $Q = [1, 0]$. What is $D_{\mathrm{KL}}(P\|Q)$?`, o: [
        [R`Infinite`, true, R`$P$ allows the second outcome but $Q$ gives it probability 0: $\log(0.5/0) = \infty$.`],
        [R`1 bit`, false, R`That is $D(Q\|P)$, the other direction.`],
        [R`0`, false, R`The distributions differ, so KL is positive.`]],
        hint: R`Look for $q = 0$ where $p > 0$.`, sol: R`Infinite. A model that rules out something that actually happens pays unbounded cost. This is why language models never assign exactly zero probability.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Cross-entropy as a classifier loss', goal: 'Compute the cross-entropy loss for one example with a one-hot target.', b: [
      ['p', R`For one labelled example the true distribution $P$ is one-hot: probability 1 on the correct class $c$. Cross-entropy then keeps a single term: $-\ln q_c$, the surprise of the correct answer under the model. This is <b>log loss</b> or <b>negative log-likelihood</b>.`],
      ['an', R`A quiz where you bet on each answer. You only lose what you bet against the right answer. Putting 80% on the right answer costs a little; putting 1% on it costs a lot.`],
      ['rule', 'Cross-entropy loss', R`$$L = -\ln q_c.$$ Averaged over a dataset, minimising it is the same as maximising the likelihood of the data, and the same as minimising $D_{\mathrm{KL}}(P_{\text{data}}\|Q)$, since $H(P_{\text{data}})$ is a constant the model cannot change. Frameworks use natural logs (nats).`],
      ['ex', 'Three predictions', R`The correct class gets probability $0.8$, $0.5$, then $0.01$ in three examples.`, [
        R`$-\ln 0.8 \approx 0.223$.`,
        R`$-\ln 0.5 \approx 0.693$.`,
        R`$-\ln 0.01 \approx 4.605$ ✓: confident mistakes are punished hard.`]],
      ['trap', R`Expecting a loss of 0 to be reachable. That needs $q_c = 1$, i.e. infinite scores. With softmax the loss only approaches 0, and pushing for it causes over-confidence; label smoothing (lesson 8) deliberately stops short.`],
      ['ck', { k: 'num', q: R`A 10-class model outputs uniform probabilities. What is its cross-entropy loss in nats, to 3 decimals?`, a: Math.log(10), hint: R`$q_c = 0.1$.`, sol: R`$-\ln 0.1 = \ln 10 \approx 2.303$. A freshly initialised classifier should start near this value; if it does not, check your setup.`, miss: [[Math.log2(10), R`That is in bits. Frameworks use natural logs.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'Why KL is never negative', goal: 'Prove Gibbs\' inequality with ln x ≤ x − 1.', b: [
      ['p', R`Every claim so far ("cross-entropy is at least entropy", "KL is at least 0") rests on one inequality. It has a two-line proof.`],
      ['an', R`The curve $\ln x$ lies below its tangent line $x - 1$ at $x = 1$, touching only there. Feeding the ratio $q/p$ into that fact is the whole proof.`],
      ['rule', "Gibbs' inequality", R`For all $x > 0$: $\ln x \le x - 1$, with equality only at $x = 1$. Hence $D_{\mathrm{KL}}(P\|Q) \ge 0$, with equality only when $P = Q$.`],
      ['ex', 'The proof', R`Show $-D_{\mathrm{KL}}(P\|Q) \le 0$, summing over outcomes with $p(x) > 0$.`, [
        R`$-D = \sum_x p(x)\ln\dfrac{q(x)}{p(x)}$.`,
        R`Apply $\ln t \le t - 1$: $\ \le \sum_x p(x)\left(\dfrac{q(x)}{p(x)} - 1\right) = \sum_x q(x) - \sum_x p(x)$.`,
        R`$\sum q \le 1$ (over these outcomes) and $\sum p = 1$, so $-D \le 0$ ✓. Equality needs $q/p = 1$ everywhere.`]],
      ['trap', R`Applying the inequality to a sum of logs in the wrong direction. $\ln$ is concave, so averages of logs are at most the log of averages (Jensen). Getting the direction backwards "proves" KL is negative.`],
      ['ck', { k: 'choice', q: R`Which statement follows directly from $D_{\mathrm{KL}}(P\|Q) \ge 0$?`, o: [
        [R`$H(P, Q) \ge H(P)$: no model beats the true distribution on average log loss.`, true, R`Because $H(P, Q) = H(P) + D_{\mathrm{KL}}$.`],
        [R`$H(P, Q) = H(Q, P)$.`, false, R`Cross-entropy is not symmetric.`],
        [R`$H(P) \le 1$ bit.`, false, R`Entropy can be up to $\log_2 K$ bits.`]],
        hint: R`Write cross-entropy as entropy plus KL.`, sol: R`$H(P, Q) = H(P) + D(P\|Q) \ge H(P)$.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Perplexity and label smoothing', goal: 'Convert a language model\'s loss to perplexity and compute a label-smoothed target.', b: [
      ['p', R`Language-model papers report <b>perplexity</b>: $e$ raised to the average cross-entropy per token (in nats). It is the effective number of equally likely choices the model is torn between. <b>Label smoothing</b> replaces the one-hot target with a slightly spread one, so the model is never pushed toward probability exactly 1.`],
      ['an', R`Perplexity 7 means the model is as uncertain as if it were rolling a fair 7-sided die for every token.`],
      ['rule', 'Perplexity and smoothing', R`$\text{PPL} = e^{\text{CE}}$ (nats), or $2^{\text{CE}}$ (bits). A uniform model over $V$ tokens has PPL $= V$.<br>Label smoothing with $\varepsilon$ over $K$ classes: target $= (1 - \varepsilon)$ on the true class plus $\varepsilon/K$ on every class.`],
      ['ex', 'Loss to perplexity', R`A model's average loss is $2.0$ nats per token.`, [
        R`$\text{PPL} = e^{2} \approx 7.39$.`,
        R`If the loss drops to $1.5$: $e^{1.5} \approx 4.48$.`,
        R`A drop of $0.5$ nats cut the effective choices by a factor $e^{0.5} \approx 1.65$ ✓.`]],
      ['trap', R`Comparing perplexities across different tokenizers. A model with a bigger vocabulary predicts fewer, larger tokens, so per-token perplexities are not comparable. Compare bits per byte or per character instead.`],
      ['ck', { k: 'num', q: R`Label smoothing with $\varepsilon = 0.1$ and $K = 4$ classes. What target probability does the true class get?`, a: 0.925, hint: R`$(1 - \varepsilon) + \varepsilon/K$.`, sol: R`$0.9 + 0.025 = 0.925$; each other class gets $0.025$.`, miss: [[0.9, R`The true class also receives its share $\varepsilon/K$.`]] }],
      ['ck', { k: 'num', q: R`A model's loss is $\ln 50$ nats per token. What is its perplexity?`, a: 50, hint: R`$e^{\ln 50}$.`, sol: R`$e^{\ln 50} = 50$.` }]
    ]},
    { id: 'l8', lv: 4, title: 'Forward versus reverse KL in practice', goal: 'Predict the behaviour of fitting with each KL direction and recognise KL terms in RLHF and distillation.', b: [
      ['p', R`Because KL is asymmetric, the direction you minimise changes what the model learns. Fitting a simple $Q$ to a complicated $P$:<br>• <b>Forward KL</b> $D(P\|Q)$ (the usual maximum-likelihood objective) punishes $Q$ wherever $P$ has mass and $Q$ is small. $Q$ spreads out to <b>cover</b> every mode, even putting mass between them.<br>• <b>Reverse KL</b> $D(Q\|P)$ punishes $Q$ wherever it puts mass that $P$ lacks. $Q$ <b>locks onto one mode</b> and ignores the others.`],
      ['an', R`Forward KL is a cautious tourist guide who must mention every attraction, so their map is blurry. Reverse KL is a guide who only describes the one place they know well, sharply, and never mentions the rest.`],
      ['rule', 'Where KL appears in modern AI', R`• Language-model pretraining: cross-entropy = forward KL to the data, plus a constant.<br>• RLHF and PPO for LLMs: reward minus $\beta\,D_{\mathrm{KL}}(\pi_\theta\|\pi_{\text{ref}})$ keeps the tuned policy near the reference model; estimated per token from sampled text.<br>• Variational autoencoders: a $D(q(z\mid x)\|p(z))$ term in the ELBO.<br>• Distillation: match a student to a teacher's temperature-softened probabilities with KL.`],
      ['ex', 'Per-token KL estimate', R`In RLHF a sampled token has $\pi_\theta = 0.4$ and $\pi_{\text{ref}} = 0.1$. Estimate its KL contribution with $\ln(\pi_\theta/\pi_{\text{ref}})$.`, [
        R`Ratio $0.4/0.1 = 4$.`,
        R`$\ln 4 \approx 1.386$ nats.`,
        R`Positive: the policy has drifted toward this token. With $\beta = 0.1$ the reward is reduced by about $0.139$ ✓. (Averaged over samples from $\pi_\theta$, this estimator is unbiased for $D(\pi_\theta\|\pi_{\text{ref}})$.)`]],
      ['trap', R`Expecting a single per-sample $\ln(\pi_\theta/\pi_{\text{ref}})$ to be nonnegative. Individual terms can be negative; only the expectation is $\ge 0$. Some implementations use the estimator $r - 1 - \ln r$ with $r = \pi_{\text{ref}}/\pi_\theta$, which is nonnegative per sample.`],
      ['ck', { k: 'choice', q: R`$P$ is a mixture of two well-separated bumps; $Q$ is a single bump. Minimising $D(Q\|P)$ over $Q$ typically gives:`, o: [
        [R`$Q$ sitting on one of the bumps.`, true, R`Reverse KL is mode-seeking: putting mass in the gap between bumps (where $P \approx 0$) is heavily penalised.`],
        [R`$Q$ wide, covering both bumps.`, false, R`That is forward KL's behaviour.`],
        [R`$Q$ exactly equal to $P$.`, false, R`A single bump cannot equal a two-bump mixture.`]],
        hint: R`Where does reverse KL punish $Q$?`, sol: R`$D(Q\|P) = \sum q\log(q/p)$ explodes where $q > 0$ and $p \approx 0$, so $Q$ avoids the gap and settles on one mode.` }]
    ]}
  ],
  practice: [
    [1, R`Entropy in bits of a fair 8-sided die.`, R`Uniform over 8.`, R`$\log_2 8 = 3$ bits.`],
    [1, R`Convert 3 bits to nats.`, R`1 bit $= \ln 2$ nats.`, R`$3\ln 2 \approx 2.079$ nats.`],
    [2, R`Entropy of $[0.5, 0.25, 0.25]$ in bits.`, R`Surprises 1, 2, 2.`, R`$0.5\cdot1 + 0.25\cdot2 + 0.25\cdot2 = 1.5$ bits.`],
    [2, R`$P = [0.5, 0.25, 0.25]$, $Q = [0.25, 0.25, 0.5]$. Compute $D(P\|Q)$ and $D(Q\|P)$ in bits.`, R`Use $\sum p\log_2(p/q)$.`, R`$D(P\|Q) = 0.5\log_2 2 + 0 + 0.25\log_2 0.5 = 0.5 - 0.25 = 0.25$. $D(Q\|P) = 0.25\log_2 0.5 + 0 + 0.5\log_2 2 = -0.25 + 0.5 = 0.25$. Equal here by symmetry of the numbers, but not in general.`],
    [2, R`A classifier gives the correct class probabilities $0.9, 0.6, 0.3$ on three examples. Mean cross-entropy loss in nats?`, R`Average $-\ln q_c$.`, R`$(0.105 + 0.511 + 1.204)/3 \approx 0.607$.`],
    [3, R`Show that $H(P) \le \log_2 K$ for $K$ outcomes, using KL.`, R`Take $Q$ uniform.`, R`With $Q = 1/K$: $D(P\|Q) = \sum p\log_2(pK) = \log_2 K - H(P) \ge 0$.`],
    [3, R`Mutual information is $I(X; Y) = D\big(P(X, Y)\,\|\,P(X)P(Y)\big)$. Why is it 0 exactly when $X$ and $Y$ are independent?`, R`When does KL vanish?`, R`KL is 0 iff the two distributions are equal, i.e. iff $P(X, Y) = P(X)P(Y)$, which is the definition of independence.`],
    [3, R`A language model's validation loss falls from 3.0 to 2.7 nats per token. By what factor does perplexity fall?`, R`Ratio of exponentials.`, R`$e^{3.0}/e^{2.7} = e^{0.3} \approx 1.35$: perplexity falls from about $20.1$ to $14.9$.`],
    [4, R`Show that minimising average cross-entropy over a dataset is equivalent to maximum likelihood.`, R`Write the likelihood of independent examples and take logs.`, R`Likelihood $\prod_i q_\theta(y_i\mid x_i)$. Its log is $\sum_i\ln q_\theta(y_i\mid x_i)$. Maximising it equals minimising $-\tfrac1N\sum_i\ln q_\theta(y_i\mid x_i)$, the average cross-entropy with one-hot targets.`],
    [4, R`In distillation, the loss is often $T^2\,D\big(\operatorname{softmax}(\mathbf z_t/T)\,\|\,\operatorname{softmax}(\mathbf z_s/T)\big)$. Why divide scores by $T > 1$, and why multiply by $T^2$?`, R`Think about what a high temperature reveals, and how the gradient scales with $1/T$.`, R`Higher $T$ softens the teacher's distribution, revealing which wrong classes it finds similar ("dark knowledge"). The gradient with respect to student scores scales like $1/T^2$ (one $1/T$ from the softened probabilities, one from the chain rule through $\mathbf z_s/T$), so multiplying by $T^2$ keeps its size comparable to the ordinary loss when temperatures change.`]
  ]
});
}
