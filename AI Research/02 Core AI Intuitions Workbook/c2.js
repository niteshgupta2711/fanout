{
COURSE.push({
  id: 'c2', num: '2', title: 'Softmax: scores to probabilities', blurb: 'How softmax turns any scores into probabilities, why only differences matter, how to compute it safely, temperature, the right axis, its gradient, and how language models sample from it.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Scores are not probabilities', goal: 'Say why raw model scores (logits) need converting before they can be read as probabilities.', b: [
      ['p', R`A classifier's last layer outputs one number per class, such as $[2, 1, 0]$ for cat, dog, car. These raw scores are called <b>logits</b>. They can be negative, they need not add to 1, and their scale is arbitrary. To read them as chances we need a function that makes them positive and sum to one while keeping their order.`],
      ['an', R`Judges at a talent show give marks on their own scales: one uses 1 to 10, another $-5$ to $5$. To turn marks into "share of the prize", you need a rule that makes every share positive and the shares add up to the whole prize.`],
      ['rule', 'What we need', R`A map from scores $\mathbf z \in \mathbb R^K$ to probabilities $\mathbf p$ with: every $p_i > 0$; $\sum_i p_i = 1$; larger score $\Rightarrow$ larger probability. Softmax is the standard choice.`],
      ['ex', 'Why not just divide by the sum?', R`Try $p_i = z_i/\sum_j z_j$ on scores $[2, 1, -3]$.`, [
        R`Sum $= 0$: division by zero.`,
        R`Even for $[2, -1, 0]$ (sum 1) we would get $p_2 = -1$, a negative probability.`,
        R`So we first need to make every score positive, in an order-preserving way: exponentiate ✓.`]],
      ['trap', R`Reading logits as probabilities because the largest one "wins". The argmax is the same, but a logit of 5 does not mean "5 times more likely" than a logit of 1.`],
      ['ck', { k: 'choice', q: R`Which property must a valid probability vector have?`, o: [
        [R`Nonnegative entries that sum to 1.`, true, R`That is the definition.`],
        [R`Entries between $-1$ and $1$.`, false, R`Probabilities are never negative.`],
        [R`The largest entry equal to 1.`, false, R`Only a certain prediction has an entry of 1.`]],
        hint: R`Think about what chances must satisfy.`, sol: R`Every $p_i \ge 0$ and $\sum p_i = 1$.` }]
    ]},
    { id: 'l2', lv: 1, title: 'The softmax recipe', goal: 'Compute softmax by exponentiating each score and dividing by the total.', b: [
      ['p', R`Softmax does two things: <b>exponentiate</b> each score (making it positive and keeping the order), then <b>normalise</b> by dividing by the total.`],
      ['an', R`Each class buys lottery tickets: a class with score $z$ gets $e^z$ tickets. Your chance of winning is your share of all tickets sold. One extra point of score multiplies your tickets by $e \approx 2.72$.`],
      ['rule', 'Softmax', R`$$p_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}.$$ Outputs are positive and sum to 1. Equal scores give equal probabilities.`],
      ['viz', 'softmax', 'Drag the scores. The bars always add to 1. Make two scores equal, then make all three equal.', { z: [2, 1, 0], names: ['cat', 'dog', 'car'], temp: false }],
      ['ex', 'Scores [2, 1, 0]', R`Compute the softmax.`, [
        R`Exponentiate: $e^2 \approx 7.389$, $e^1 \approx 2.718$, $e^0 = 1$.`,
        R`Total: $\approx 11.107$.`,
        R`Divide: $[0.665, 0.245, 0.090]$ ✓ (sums to 1).`]],
      ['trap', R`Expecting probabilities proportional to scores. Scores $[2, 1, 0]$ give $0.665 : 0.245$, a ratio of $e^{2-1} = e \approx 2.7$, not $2 : 1$. Softmax turns score <b>differences</b> into probability <b>ratios</b>.`],
      ['ck', { k: 'num', q: R`Softmax of $[0, \ln 3]$: the second probability?`, a: 0.75, hint: R`$e^0 = 1$ and $e^{\ln3} = 3$.`, sol: R`$3/(1 + 3) = 0.75$.`, miss: [[0.25, R`That is the first probability.`]] }],
      ['ck', { k: 'num', q: R`Softmax of $[1, 1, 1, 1]$: each probability?`, a: 0.25, hint: R`Equal scores.`, sol: R`All four are equal, so $1/4$ each.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Only differences matter', goal: 'Show that adding a constant to every score leaves softmax unchanged.', b: [
      ['p', R`Add 100 to every score: every $e^{z_i}$ is multiplied by $e^{100}$, top and bottom alike, and the factor cancels. Softmax only sees <b>differences</b> between scores. Equal scores give equal probabilities even when they are all negative.`],
      ['an', R`Raising every contestant's mark by 10 points does not change who is ahead or by how much. Only the gaps matter.`],
      ['rule', 'Shift invariance', R`$$\operatorname{softmax}(\mathbf z + c\mathbf 1) = \operatorname{softmax}(\mathbf z)$$ for any constant $c$, where $\mathbf 1$ is the all-ones vector. Scaling, however, does change it: $\operatorname{softmax}(2\mathbf z) \ne \operatorname{softmax}(\mathbf z)$ unless all scores are equal.`],
      ['viz', 'softmax', 'Drag "Add c to all". The bars never move.', { z: [2, 1, 0], names: ['cat', 'dog', 'car'], temp: false, shift: true }],
      ['ex', 'Shift by −2', R`Compare softmax of $[2, 1, 0]$ and $[0, -1, -2]$.`, [
        R`$[0, -1, -2]$ is $[2, 1, 0] - 2$.`,
        R`$e^0 = 1$, $e^{-1} \approx 0.368$, $e^{-2} \approx 0.135$; total $1.503$.`,
        R`$[0.665, 0.245, 0.090]$ ✓, identical.`]],
      ['trap', R`Thinking negative scores mean low probability. $[-50, -50]$ gives $[0.5, 0.5]$. Probability depends on how a score compares with the others, not on its sign.`],
      ['ck', { k: 'num', q: R`Softmax of $[-3, -3 + \ln 4]$: the second probability?`, a: 0.8, hint: R`Shift by $+3$: $[0, \ln4]$.`, sol: R`$4/(1 + 4) = 0.8$.`, miss: [[0.2, R`The second score is the larger one.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Computing softmax safely', goal: 'Avoid overflow by subtracting the maximum, and compute log-softmax with log-sum-exp.', b: [
      ['p', R`$e^{1000}$ overflows to infinity in floating point, and $\infty/\infty$ is NaN. Because only differences matter, subtract the largest score first: every exponent is then at most 0, so every $e^{z_i - \max}$ is between 0 and 1.`],
      ['an', R`Measuring the heights of skyscrapers from sea level gives huge numbers. Measuring each from the tallest roof gives small, manageable numbers, and the differences are identical.`],
      ['rule', 'Stable softmax and log-sum-exp', R`$p_i = \dfrac{e^{z_i - m}}{\sum_j e^{z_j - m}}$ with $m = \max_j z_j$.<br>$\operatorname{LSE}(\mathbf z) = \ln\sum_j e^{z_j} = m + \ln\sum_j e^{z_j - m}$.<br>$\ln p_i = z_i - \operatorname{LSE}(\mathbf z)$ (log-softmax), never computed as $\ln$ of a possibly-underflowed $p_i$.`],
      ['ex', 'Huge scores', R`Compute $\operatorname{LSE}([1000, 1000])$ and the softmax.`, [
        R`Naive: $e^{1000}$ overflows ✗.`,
        R`$m = 1000$: $1000 + \ln(e^0 + e^0) = 1000 + \ln2 \approx 1000.693$.`,
        R`Softmax: $[0.5, 0.5]$ ✓. Log-softmax: $1000 - 1000.693 = -0.693 = \ln0.5$ ✓.`]],
      ['p', R`<pre class="code"><code>import math
def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    s = sum(e)
    return [v / s for v in e]
print(softmax([1000, 1000]))   # [0.5, 0.5], no overflow</code></pre>`],
      ['trap', R`Computing <code>log(softmax(z))</code> in two steps. If a probability underflows to 0, its log is $-\infty$ and the loss becomes infinite. Use <code>log_softmax</code> or a fused cross-entropy, which use $z_i - \operatorname{LSE}$.`],
      ['ck', { k: 'num', q: R`$\operatorname{LSE}([5, 5, 5, 5])$, to 3 decimals?`, a: 5 + Math.log(4), hint: R`$m + \ln4$.`, sol: R`$5 + \ln4 \approx 6.386$.`, miss: [[20, R`LSE is not a sum of scores; it is $\ln$ of the sum of exponentials.`], [5, R`Add $\ln4$: four equal terms.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Temperature', goal: 'Sharpen or flatten a softmax by dividing scores by a temperature.', b: [
      ['p', R`Divide every score by a <b>temperature</b> $T > 0$ before softmax. Low $T$ magnifies the gaps, so the top class takes almost everything. High $T$ shrinks the gaps toward uniform. $T = 1$ is plain softmax.`],
      ['an', R`A spotlight's focus knob. Turn it down (low $T$) and the light is a sharp beam on one actor. Turn it up (high $T$) and it floods the whole stage evenly.`],
      ['rule', 'Softmax with temperature', R`$$p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}.$$ $T \to 0^+$: all mass on the largest score (argmax, if unique). $T \to \infty$: uniform. Temperature changes confidence, never the ranking.`],
      ['viz', 'softmax', 'Drag the temperature from 0.1 to 5. The ranking never changes; the confidence does.', { z: [2, 1, 0], names: ['cat', 'dog', 'car'] }],
      ['ex', 'Two scores, three temperatures', R`Scores $[1, 0]$. First probability at $T = 1, 0.5, 2$.`, [
        R`$T = 1$: $e/(e + 1) \approx 0.731$.`,
        R`$T = 0.5$: scores $[2, 0]$, $\approx 0.881$.`,
        R`$T = 2$: scores $[0.5, 0]$, $\approx 0.622$ ✓.`]],
      ['trap', R`Thinking a low temperature makes a model more accurate. It only makes it more confident in whatever it already ranks first. If that is wrong, the model is now confidently wrong.`],
      ['ck', { k: 'num', q: R`Scores $[\ln 3, 0]$ at temperature $T = 0.5$: first probability?`, a: 0.9, hint: R`Divided by 0.5 the scores are $[2\ln3, 0]$, and $e^{2\ln3} = 9$.`, sol: R`$9/(9 + 1) = 0.9$. (At $T = 1$ it was $0.75$.)`, miss: [[0.75, R`That is at $T = 1$. Divide the scores by $T = 0.5$ first.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Choosing the axis', goal: 'Apply softmax along the axis that holds the competing answers.', b: [
      ['p', R`In practice scores come in a matrix: one row per example, one column per class, shape $(B, K)$. The classes compete within each row, so softmax must run along the <b>class</b> axis: each row sums to 1. In PyTorch that is <code>dim=1</code> (or <code>dim=-1</code>).`],
      ['an', R`Several elections held at once, one per row. Votes are shared among the candidates of one election, never across elections.`],
      ['rule', 'Axis rule', R`Softmax normalises along one axis; the others are independent batches. For scores of shape $(B, K)$: <code>softmax(scores, dim=-1)</code>. For attention scores $(B, H, T, T)$: also <code>dim=-1</code>, so each query's weights over the keys sum to 1.`],
      ['ex', 'Wrong axis', R`Scores $\begin{bmatrix} 0 & 0 \\ 10 & 0 \end{bmatrix}$ (two examples, two classes).`, [
        R`Correct (per row): row 1 $[0.5, 0.5]$; row 2 $[1.000, 0.000]$ (to 3 decimals).`,
        R`Wrong (per column): column 1 becomes $[0.000, 1.000]$, column 2 $[0.5, 0.5]$.`,
        R`The wrong axis makes example 1 "compete" with example 2 ✗: its prediction now depends on what else is in the batch.`]],
      ['trap', R`Calling <code>torch.softmax(x, dim=0)</code> on a batch. No error appears, the shapes are fine, and the model even trains a little, which makes the bug hard to spot. Check that <code>p.sum(dim=-1)</code> is all ones.`],
      ['ck', { k: 'choice', q: R`Scores have shape (32, 10): 32 images, 10 classes. Which call gives each image a probability distribution over classes?`, o: [
        [R`<code>torch.softmax(scores, dim=1)</code>`, true, R`Normalises across the 10 classes for each image.`],
        [R`<code>torch.softmax(scores, dim=0)</code>`, false, R`That normalises across the 32 images for each class.`],
        [R`<code>torch.softmax(scores.flatten(), dim=0)</code>`, false, R`That makes all 320 numbers compete together.`]],
        hint: R`Which axis holds the competing answers?`, sol: R`<code>dim=1</code> (equivalently <code>dim=-1</code>): each row then sums to 1.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Two classes: softmax is the sigmoid', goal: 'Show that a two-class softmax reduces to the sigmoid of the score difference.', b: [
      ['p', R`With two classes only the difference $z_1 - z_2$ matters. Set it to $z$: then softmax gives $p_1 = \sigma(z)$. Binary classifiers therefore output a single logit and apply a sigmoid.`],
      ['an', R`A tug of war. Only how much harder one team pulls than the other matters, and one number captures that.`],
      ['rule', 'Sigmoid as two-class softmax', R`$$\frac{e^{z_1}}{e^{z_1} + e^{z_2}} = \frac{1}{1 + e^{-(z_1 - z_2)}} = \sigma(z_1 - z_2).$$`],
      ['ex', 'Check numerically', R`Scores $[3, 1]$.`, [
        R`Softmax: $e^3/(e^3 + e^1) = 1/(1 + e^{-2})$.`,
        R`$\sigma(2) \approx 0.881$.`,
        R`Same as the $[1, 0]$ case at $T = 0.5$ from lesson 5, since both have score gap 2 ✓.`]],
      ['trap', R`Using a two-output softmax and a single-output sigmoid interchangeably in code without matching the loss. Softmax pairs with <code>cross_entropy</code> and integer labels; a single logit pairs with <code>binary_cross_entropy_with_logits</code> and 0/1 float labels.`],
      ['ck', { k: 'num', q: R`Two-class scores $[0.5, 0.5 + \ln 4]$. Probability of the first class?`, a: 0.2, hint: R`$\sigma(z_1 - z_2) = \sigma(-\ln4)$.`, sol: R`$1/(1 + e^{\ln4}) = 1/5 = 0.2$.`, miss: [[0.8, R`That is the second class.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'The gradient: p minus y', goal: 'Compute the gradient of softmax cross-entropy with respect to the scores.', b: [
      ['p', R`Training pushes scores so the correct class's probability rises. The gradient of the cross-entropy loss with respect to the scores is just predicted probabilities minus the one-hot truth. Every wrong class is pushed down by its probability; the correct class is pushed up by how far it is from 1.`],
      ['an', R`A teacher marking a multiple-choice bet. For each option you over-bet, you are told to lower it by exactly the amount you over-bet; for the right answer, you are told to raise it by the amount you were short.`],
      ['rule', 'Gradient', R`For $L = -\ln p_c$ with $\mathbf p = \operatorname{softmax}(\mathbf z)$ and one-hot $\mathbf y$: $$\frac{\partial L}{\partial\mathbf z} = \mathbf p - \mathbf y.$$ Its entries sum to 0, and it is never larger than 1 in size per entry, so it cannot explode.`],
      ['ex', 'Scores [2, 1, 0], true class 3', R`Compute the gradient.`, [
        R`$\mathbf p = [0.665, 0.245, 0.090]$.`,
        R`$\mathbf y = [0, 0, 1]$.`,
        R`$\mathbf p - \mathbf y = [0.665, 0.245, -0.910]$ ✓: gradient descent lowers the cat and dog scores and raises car's.`]],
      ['trap', R`Expecting a small gradient whenever the loss is large. With softmax cross-entropy, a confidently wrong prediction gives $p_c \approx 0$ and a gradient entry near $-1$: as large as it gets. (With squared error on probabilities, the gradient would instead vanish there.)`],
      ['ck', { k: 'vec', q: R`$\mathbf p = [0.1, 0.6, 0.3]$, true class 1. Gradient with respect to the scores?`, a: [-0.9, 0.6, 0.3], hint: R`Subtract 1 from the true class's entry.`, sol: R`$[0.1 - 1, 0.6, 0.3] = [-0.9, 0.6, 0.3]$.`, miss: [[[0.9, -0.6, -0.3], R`The sign is $\mathbf p - \mathbf y$, not $\mathbf y - \mathbf p$.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Sampling the next token', goal: 'Apply greedy decoding, temperature, top-k and top-p to a next-token distribution.', b: [
      ['p', R`A language model outputs a softmax over its whole vocabulary at every step. How you pick from it changes the text: always the top token (<b>greedy</b>) is repetitive; sampling from the full distribution can wander into nonsense from the long tail. Practical decoders reshape the distribution first.`],
      ['an', R`Choosing a restaurant. Greedy always picks your favourite. Pure sampling sometimes sends you to a place you would hate. Top-k says "only consider my top 3"; top-p says "only consider places until I have covered 90% of my preference".`],
      ['rule', 'Decoding rules', R`• Greedy: argmax.<br>• Temperature $T$: sample from $\operatorname{softmax}(\mathbf z/T)$.<br>• Top-$k$: keep the $k$ most likely tokens, renormalise.<br>• Top-$p$ (nucleus): sort by probability and keep the smallest set whose total reaches $p$, renormalise.<br>Temperature is usually applied first, then the truncation.`],
      ['ex', 'Top-k and top-p', R`Probabilities $[0.5, 0.3, 0.15, 0.05]$.`, [
        R`Top-$k = 2$: keep $[0.5, 0.3]$, renormalise by $0.8$: $[0.625, 0.375]$.`,
        R`Top-$p = 0.9$: cumulative $0.5, 0.8, 0.95$. The third token takes it past $0.9$, so keep three.`,
        R`Renormalise by $0.95$: first token $0.5/0.95 \approx 0.526$ ✓.`]],
      ['trap', R`Assuming temperature 0 is a different algorithm. It is the limit of greedy decoding; APIs implement $T = 0$ as argmax, because dividing by 0 is undefined. Ties and floating-point noise can still make it non-deterministic on GPUs.`],
      ['ck', { k: 'num', q: R`Probabilities $[0.4, 0.3, 0.2, 0.1]$, top-$p = 0.65$. How many tokens are kept?`, a: 2, hint: R`Cumulative sums $0.4, 0.7, \dots$`, sol: R`After two tokens the total is $0.7 \ge 0.65$, so keep 2.`, miss: [[1, R`$0.4$ is below $0.65$; you need the second token too.`], [3, R`You already reached $0.7$ after two.`]] }],
      ['ck', { k: 'num', q: R`Same probabilities, top-$k = 3$. Renormalised probability of the top token, to 3 decimals?`, a: 0.4 / 0.9, hint: R`Keep $0.4 + 0.3 + 0.2 = 0.9$.`, sol: R`$0.4/0.9 \approx 0.444$.`, miss: [[0.4, R`Renormalise: divide by the kept total $0.9$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Saturation and the Gumbel-max trick', goal: 'Recognise softmax saturation and sample from a softmax using Gumbel noise.', b: [
      ['p', R`When one score is far above the others, softmax <b>saturates</b>: it outputs nearly one-hot, and its Jacobian $\operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$ is nearly zero, so gradients through it (for example into attention scores) vanish. Remedies include scaling scores (the $1/\sqrt d$ in attention), normalising queries and keys, and capping logits, e.g. $c\tanh(z/c)$.`],
      ['an', R`A crowd that has all rushed to one exit. Nudging the signs a little changes nothing; everyone is already there. Only bigger changes in the scores move anyone.`],
      ['rule', 'Gumbel-max sampling', R`Add independent Gumbel noise $g_i = -\ln(-\ln u_i)$, with $u_i$ uniform on $(0, 1)$, to each score and take the argmax: $$\arg\max_i\,(z_i + g_i)\ \text{ is a sample from } \operatorname{softmax}(\mathbf z).$$ Replacing the argmax with a softmax at a low temperature gives the differentiable <b>Gumbel-softmax</b> relaxation.`],
      ['ex', 'Saturation in numbers', R`Two scores with gap $\Delta$. The Jacobian's diagonal entry is $p(1 - p)$.`, [
        R`$\Delta = 2$: $p \approx 0.881$, $p(1 - p) \approx 0.105$.`,
        R`$\Delta = 10$: $p \approx 0.99995$, $p(1 - p) \approx 0.000045$.`,
        R`Gradient signal shrinks over 2000× ✓. This is the failure the $1/\sqrt d$ scaling prevents.`]],
      ['trap', R`Thinking Gumbel noise approximates sampling. Gumbel-max is exact; only the softmax relaxation (Gumbel-softmax) is approximate.`],
      ['ck', { k: 'choice', q: R`Attention scores grow very large during training and the loss stops improving. Which fix targets softmax saturation directly?`, o: [
        [R`Normalise queries and keys (QK-norm) or cap the logits.`, true, R`Both bound the scores so softmax cannot become one-hot.`],
        [R`Increase the learning rate.`, false, R`Larger steps usually push the scores even larger.`],
        [R`Remove the $1/\sqrt d$ scaling.`, false, R`That makes scores bigger and saturation worse.`]],
        hint: R`What keeps scores small?`, sol: R`Bounding the scores (normalising $\mathbf q$, $\mathbf k$, or soft-capping logits) keeps softmax out of its flat, saturated region.` }]
    ]}
  ],
  practice: [
    [1, R`Softmax of $[0, 0, \ln 2]$.`, R`Exponentials $1, 1, 2$.`, R`$[0.25, 0.25, 0.5]$.`],
    [1, R`Scores $[4, 2]$ and $[104, 102]$. Same softmax? Why?`, R`Shift invariance.`, R`Yes: the second is the first plus 100. Both give $\sigma(2) \approx [0.881, 0.119]$.`],
    [2, R`Compute log-softmax of $[2, 1, 0]$ (natural log) to 3 decimals.`, R`$\operatorname{LSE} = 2 + \ln(1 + e^{-1} + e^{-2})$.`, R`$\operatorname{LSE} \approx 2 + \ln1.5032 \approx 2.408$. Log-softmax $\approx [-0.408, -1.408, -2.408]$.`],
    [2, R`Scores $[1, 0]$. Find the temperature that gives the first class probability $0.75$.`, R`$\sigma(1/T) = 0.75$ means $1/T = \ln3$.`, R`$1/T = \ln 3 \approx 1.0986$, so $T \approx 0.910$.`],
    [2, R`Cross-entropy loss for scores $[2, 1, 0]$ when the true class is 1, in nats.`, R`$-\ln p_1$.`, R`$-\ln0.665 \approx 0.408$, which equals $-$(log-softmax entry 1).`],
    [3, R`Show that $\operatorname{softmax}(\mathbf z/T)$ tends to the argmax one-hot as $T \to 0^+$ (unique maximum).`, R`Divide top and bottom by $e^{z_{\max}/T}$.`, R`$p_i = 1/\sum_j e^{(z_j - z_i)/T}$. For $i = \max$, every other term has a negative exponent that goes to $-\infty$, so $p_i \to 1$; for other $i$, the term $j = \max$ goes to $+\infty$, so $p_i \to 0$.`],
    [3, R`Why does the softmax cross-entropy gradient $\mathbf p - \mathbf y$ sum to zero, and what does that say about adding a constant to all scores?`, R`Both $\mathbf p$ and $\mathbf y$ sum to 1.`, R`$\sum(p_i - y_i) = 1 - 1 = 0$. The gradient is orthogonal to $[1, \dots, 1]$: moving all scores together changes nothing, consistent with shift invariance.`],
    [3, R`Probabilities $[0.6, 0.2, 0.1, 0.05, 0.05]$. Apply top-$p = 0.8$ and give the kept, renormalised distribution.`, R`Cumulative $0.6, 0.8$.`, R`Two tokens reach $0.8$. Renormalised: $[0.75, 0.25]$.`],
    [4, R`Prove the Gumbel-max trick for two scores: $P(z_1 + g_1 > z_2 + g_2) = \sigma(z_1 - z_2)$ when $g_1 - g_2$ follows the logistic distribution.`, R`The difference of two independent standard Gumbels is standard logistic, whose CDF is $\sigma$.`, R`$P(g_2 - g_1 \lt z_1 - z_2) = F(z_1 - z_2)$, where $F$ is the CDF of $g_2 - g_1$, standard logistic, so $F = \sigma$. That equals the two-class softmax of lesson 7.`],
    [4, R`Logit soft-capping uses $z' = c\tanh(z/c)$. With $c = 30$, what is $z'$ for $z = 10$ and $z = 300$, and what is the largest possible gap between two capped scores?`, R`$\tanh(1/3) \approx 0.322$; $\tanh 10 \approx 1$.`, R`$z' \approx 9.65$ and $\approx 30$. All capped scores lie in $(-30, 30)$, so gaps are below $60$; small scores pass nearly unchanged while extreme ones are squashed.`]
  ]
});
}
