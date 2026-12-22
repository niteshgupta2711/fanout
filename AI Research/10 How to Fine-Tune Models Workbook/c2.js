{
COURSE.push({
  id: 'c2', num: '2', title: 'What training does to the numbers', blurb: 'Loss, gradients, optimizer memory and forgetting: the mechanics every later chapter relies on.',
  lessons: [
{ id: 'l1', lv: 1, title: 'From scores to probabilities', goal: 'Compute a softmax by hand.', b: [
 ['p', R`For each possible next token the model produces a raw score, called a <b>logit</b>. Scores can be any number. The <b>softmax</b> turns them into probabilities that are positive and add up to 1.`],
 ['rule', 'Softmax', R`$$p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}$$$z_i$ is the score of token $i$, and $e \approx 2.718$. Only the <b>differences</b> between scores matter: adding 5 to every score changes nothing.`],
 ['an', R`Votes in an election. The exponential turns enthusiasm into a number of votes. Dividing by the total turns votes into shares.`],
 ['ex', 'Three scores', R`Scores: billing $2$, delivery $1$, account $0$.`, [
   R`Exponentials: $e^2 = 7.389$, $e^1 = 2.718$, $e^0 = 1$.`,
   R`Sum: $11.107$.`,
   R`Shares: $0.665$, $0.245$, $0.090$.`,
   R`Check: they add up to $1$ ✓. One extra point of score means $e \approx 2.7$ times the probability.`]],
 ['trap', R`Reading a high probability as “the model is right 66% of the time”. It is the model’s own confidence. It can be badly calibrated, especially after fine-tuning.`],
 ['ck', { k: 'num', q: R`Two tokens have scores $1$ and $1$, and a third has $1$ as well. What is the probability of each? Give 2 decimals.`, a: 0.33,
   hint: R`Equal scores give equal shares.`, sol: R`$e/(3e) = 1/3 \approx 0.33$.`,
   miss: [[1, R`Scores are not probabilities. Divide by the sum.`]] }]
]},
{ id: 'l2', lv: 1, title: 'The loss: how surprised was the model', goal: 'Compute the cross-entropy loss for one token and for several.', b: [
 ['p', R`Training compares the model’s probabilities with the token that should come next. The loss is the <b>surprise</b>: small if the correct token had a high probability, large if it had a low one.`],
 ['rule', 'Cross-entropy for one target', R`$$\ell = -\ln p_{\text{correct}}$$Probability $1$ gives loss $0$. Probability $0.5$ gives $0.693$. Probability $0.1$ gives $2.303$. For several targets, take the average.`],
 ['viz', 'softmax', 'Raise the score of the correct token. The loss falls quickly at first, then flattens out.'],
 ['an', R`If a friend predicts rain with 99% and it rains, nobody is surprised. If they said 1%, everybody is.`],
 ['ex', 'A three-token answer', R`The correct tokens had probabilities $0.5$, $0.25$ and $0.8$.`, [
   R`Losses: $-\ln0.5 = 0.693$, $-\ln0.25 = 1.386$, $-\ln0.8 = 0.223$.`,
   R`Sum: $2.303$. Average: $0.768$.`,
   R`The whole answer has probability $0.5\cdot0.25\cdot0.8 = 0.1$, and $-\ln0.1 = 2.303$, the same as the sum ✓`,
   R`So adding losses is the same as multiplying probabilities.`]],
 ['trap', R`Comparing the losses of two setups that score different tokens. If one also scores the easy prompt tokens, its average is lower without being better.`],
 ['ck', { k: 'num', q: R`Two target tokens have probabilities $0.5$ and $0.5$. What is the average loss? Give 2 decimals.`, a: 0.69,
   hint: R`Both have the same loss, $-\ln0.5$.`, sol: R`$(0.693+0.693)/2 = 0.693$.`,
   miss: [[1.39, R`That is the sum. Divide by the 2 tokens.`], [0.5, R`Take $-\ln$ of the probability.`]] }]
]},
{ id: 'l3', lv: 2, title: 'The gradient is prediction minus target', goal: 'Find the direction in which each score should move.', b: [
 ['p', R`A <b>gradient</b> tells you how the loss changes when you change a number slightly. For softmax with cross-entropy it is wonderfully simple.`],
 ['rule', 'Gradient at the scores', R`$$\frac{\partial\ell}{\partial z_i} = p_i - y_i$$$y_i$ is $1$ for the correct token and $0$ for all others. Training moves <b>against</b> the gradient: the correct score goes up, all others go down in proportion to their probability.`],
 ['ex', 'Compute it', R`Probabilities $0.665$ (billing), $0.245$ (delivery), $0.090$ (account). The correct token is delivery.`, [
   R`Billing: $0.665-0 = +0.665$. Push it down strongly.`,
   R`Delivery: $0.245-1 = -0.755$. Push it up.`,
   R`Account: $0.090-0 = +0.090$. Push it down a little.`,
   R`They add up to $0$ ✓. Confident mistakes receive the largest correction.`]],
 ['p', R`From the scores the gradient travels backward through all layers to every weight. This is <b>backpropagation</b>, and the library does it for you with <code>loss.backward()</code>.`],
 ['an', R`A coach does not explain everything again. They look at the gap between what you did and what was wanted, and correct exactly that.`],
 ['trap', R`Thinking that already correct examples do not matter. With $p = 0.9$ the push is only $-0.1$, but a thousand such examples together still move the weights.`],
 ['ck', { k: 'num', q: R`The correct token has probability $0.7$. What is the gradient at its score?`, a: -0.3,
   hint: R`$p - 1$.`, sol: R`$0.7-1 = -0.3$. Moving against it raises the score.`,
   miss: [[0.3, R`Check the sign: prediction minus target is $0.7-1$.`], [0.7, R`Subtract the target, which is $1$ for the correct token.`]] }]
]},
{ id: 'l4', lv: 2, title: 'One update, step by step', goal: 'Follow a weight through forward pass, loss, gradient and step.', b: [
 ['p', R`Every training loop repeats the same four actions. Here they are with the smallest possible model.`],
 ['rule', 'The loop', R`1. <b>Forward:</b> compute the prediction and the loss.<br>2. <b>Backward:</b> compute the gradients.<br>3. <b>Step:</b> $w \leftarrow w - \eta\,g$ (plain gradient descent; $\eta$ is the learning rate).<br>4. <b>Zero:</b> clear the gradients before the next batch.`],
 ['ex', 'A model with one weight', R`Prediction $\hat y = wx$ with $w = 1$, $x = 2$, target $y = 6$, loss $(\hat y-y)^2$, $\eta = 0.05$.`, [
   R`Forward: $\hat y = 2$, loss $(2-6)^2 = 16$.`,
   R`Backward: $g = 2(\hat y-y)x = 2\cdot(-4)\cdot2 = -16$.`,
   R`Step: $w = 1-0.05\cdot(-16) = 1.8$.`,
   R`Check: the new prediction is $3.6$ and the loss $5.76$. Lower ✓`]],
 ['p', R`Real fine-tuning usually uses <b>AdamW</b>. It keeps two extra numbers for each trainable parameter: a moving average of its gradients and one of their squares. They make the steps steadier, and they cost memory.`],
 ['an', R`Tuning a guitar string: play it, hear the error, turn the peg a little, listen again. A turn that is too big overshoots.`],
 ['trap', R`Forgetting step 4. PyTorch <b>adds</b> new gradients to the old ones. Without clearing, every step also repeats all earlier batches.`],
 ['ck', { k: 'num', q: R`Take one more step from $w = 1.8$ with the same data and $\eta = 0.05$. What is the new $w$?`, a: 2.28,
   hint: R`$\hat y = 3.6$, so $g = 2\cdot(3.6-6)\cdot2$.`, sol: R`$g = -9.6$ and $w = 1.8+0.48 = 2.28$. The target weight is $3$, and the steps shrink as it comes closer.`,
   miss: [[2.6, R`You reused the old gradient $-16$. Compute it again at the new weight.`], [1.32, R`The gradient is negative, so subtracting it increases $w$.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Perplexity', goal: 'Translate a loss into “how many choices the model hesitates between”.', b: [
 ['p', R`A loss of $0.9$ means little to most people. <b>Perplexity</b> translates it: it is the number of equally likely options that would give the same surprise.`],
 ['rule', 'Perplexity', R`$$\text{PPL} = e^{\text{average loss per scored token}}$$A model that is always certain and right has perplexity $1$. A model that guesses evenly between 8 tokens has perplexity $8$.`],
 ['ex', 'From loss to perplexity', R`Average loss $0.7675$ (Lesson 2, with one more digit).`, [
   R`$e^{0.7675} = 2.15$. The model hesitates between about two options per token.`,
   R`If the loss falls to $0.60$, the perplexity becomes $1.82$.`,
   R`Even guessing between 8 options: loss $\ln8 = 2.08$ and perplexity $e^{2.08} = 8$ ✓`]],
 ['an', R`A quiz with four answers and no idea has perplexity 4. If you can exclude two, it drops to 2.`],
 ['trap', R`Comparing the perplexity of models with different tokenizers. One splits a word into three easy pieces, the other into one hard piece. The averages do not describe the same thing.`],
 ['ck', { k: 'num', q: R`A model assigns probability $0.25$ to every correct token. What is its perplexity?`, a: 4,
   hint: R`$e^{-\ln0.25}$.`, sol: R`$e^{\ln4} = 4$.`,
   miss: [[1.39, R`That is the loss, $\ln4$. Apply $e^x$.`], [0.25, R`Perplexity is the reciprocal of this constant probability.`]] }]
]},
{ id: 'l6', lv: 3, title: 'Where the memory goes', goal: 'Estimate the memory of full fine-tuning.', b: [
 ['p', R`Running a 7B model is easy on a good graphics card. Training it is not, because training stores much more than the weights.`],
 ['rule', 'Bytes per trainable parameter', R`<table class="t"><thead><tr><th>Item</th><th>Typical bytes</th></tr></thead><tbody>
<tr><td>Weight (16-bit)</td><td>2</td></tr>
<tr><td>Gradient (16-bit)</td><td>2</td></tr>
<tr><td>Two Adam averages (32-bit each)</td><td>8</td></tr>
<tr><td><b>Total</b></td><td><b>12</b></td></tr></tbody></table>Setups that also keep a 32-bit master copy of the weights need 16. A <b>frozen</b> parameter needs only its weight. On top come the <b>activations</b>: intermediate results that are kept for the backward pass. They grow with batch size and sequence length.`],
 ['ex', 'A 7B model', R`$7\times10^9$ parameters, without activations.`, [
   R`Weights: $7\cdot2 = 14$ GB.`,
   R`Gradients: $14$ GB.`,
   R`Adam averages: $7\cdot8 = 56$ GB.`,
   R`Total $84$ GB, six times the weights alone, and before the first activation. This is why adapters are popular.`]],
 ['an', R`Cooking a meal needs more than the food: pans, bowls, space on the table. The weights are the food.`],
 ['trap', R`“The model file is 14 GB, so a 16 GB card is enough to train it.” It may be enough to <b>run</b> it.`],
 ['ck', { k: 'num', q: R`How many GB do weights, gradients and Adam averages need for full fine-tuning of a 3B model at 12 bytes per parameter?`, a: 36, l: 'GB',
   hint: R`$3\cdot12$.`, sol: R`$3\times10^9\cdot12$ bytes $= 36$ GB, plus activations.`,
   miss: [[6, R`Those are the weights only.`], [12, R`That is weights plus gradients. Add 8 bytes per parameter for Adam.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Catastrophic forgetting', goal: 'Explain why new training can remove old skills, and how to limit it.', b: [
 ['p', R`The same weights serve many skills. When you push them for a new task, nothing protects the old ones. The loss of earlier abilities is called <b>catastrophic forgetting</b>.`],
 ['rule', 'Ways to limit it', R`• Smaller learning rate and fewer steps.<br>• Mix in some general examples (<b>rehearsal</b>).<br>• Train fewer or smaller parts (adapters).<br>• Add a penalty for moving away from the original outputs or weights.<br>• Measure it: keep a fixed test of old skills and run it for every candidate.`],
 ['ex', 'See it in one weight', R`Two tasks share the weight $w$. Task A is best at $w = 2$, with loss $(w-2)^2$. Task B is best at $w = 5$, with loss $(w-5)^2$. The model starts at $w = 2$.`, [
   R`Train on B only, until the end: $w = 5$. Loss A rises from $0$ to $9$. A is forgotten.`,
   R`Stop early at $w = 3$: loss A is $1$ and loss B is $4$. A compromise.`,
   R`Train on an equal mix: the minimum of $(w-2)^2+(w-5)^2$ is at $w = 3.5$, with $2.25$ for each.`,
   R`A model with billions of weights has more freedom than this, so both tasks often fit better. But the conflict has the same cause.`]],
 ['an', R`You repaint a wall that also carries the map to the emergency exit. The new colour is beautiful. Nobody finds the exit.`],
 ['p', R`<b>Safety behaviour can be forgotten too.</b> A 2023 study showed that fine-tuning on harmless everyday datasets could weaken a model’s refusals, and that a handful of harmful examples could remove much more. If your model faces the public, test safety again after every fine-tuning run.`],
 ['trap', R`Testing only the new task. Then forgetting stays invisible until a user finds it.`],
 ['ck', { k: 'choice', q: R`After fine-tuning on legal summaries, your model writes excellent summaries and can no longer answer simple maths questions. Which action addresses the cause?`, o: [
   [R`Train longer on legal summaries`, false, R`This pushes the weights further in the same direction.`],
   [R`Mix general examples into training, or train less strongly, and track a maths test`, true, R`Rehearsal keeps the old skill under pressure, and the test shows whether it works.`],
   [R`Raise the temperature`, false, R`Sampling settings do not bring back a lost skill.`]],
   hint: R`What protected the maths skill during training? Nothing.`, sol: R`Protect old skills with rehearsal or gentler training, and measure them for each candidate.` }]
]},
{ id: 'l8', lv: 3, title: 'The family of small additions', goal: 'Tell the main parameter-efficient methods apart.', b: [
 ['p', R`<b>Parameter-efficient fine-tuning</b> (PEFT) is the collective name for methods that train only a small share of numbers. They differ in <b>where</b> those numbers sit.`],
 ['rule', 'The main types', R`<table class="t"><thead><tr><th>Method</th><th>What is trained</th><th>Remarks</th></tr></thead><tbody>
<tr><td>Head only (linear probe)</td><td>A new last layer</td><td>Cheapest; good for classification with strong features</td></tr>
<tr><td>BitFit</td><td>Only the bias terms</td><td>Tiny; many recent models have no biases</td></tr>
<tr><td>Prompt tuning</td><td>A few artificial input vectors</td><td>Works better on large models</td></tr>
<tr><td>Prefix tuning</td><td>Artificial keys and values in every layer</td><td>Uses up some context</td></tr>
<tr><td>Adapter layers</td><td>Small networks between layers</td><td>Adds computation at use time</td></tr>
<tr><td>LoRA</td><td>A low-rank change to weight matrices</td><td>Can be merged, so no extra cost at use time</td></tr></tbody></table>`],
 ['an', R`You want a car to pull to the left less. You can change the driver’s note (prompt tuning), add a gadget to the steering (adapter layer), or adjust the wheel alignment itself (LoRA).`],
 ['ex', 'Pick one', R`You classify messages into 3 groups with a model whose hidden width is 768. You have 300 labelled examples.`, [
   R`Head only: $768\cdot3+3 = 2307$ trainable numbers. Try this first; it trains in seconds.`,
   R`If it is not enough, the features need to change. Use LoRA on the inner layers.`,
   R`For free text generation, a head for three classes does not help. Use LoRA.`,
   R`In all cases compare with the prompt baseline from Chapter 1.`]],
 ['trap', R`Expecting that fewer trainable numbers always means faster training. The full model still has to run forward, and gradients must travel back through the frozen layers to reach the adapters.`],
 ['ck', { k: 'num', q: R`A classification head maps width 1024 to 4 classes, with biases. How many trainable numbers does it have?`, a: 4100,
   hint: R`Weights plus one bias per class.`, sol: R`$1024\cdot4+4 = 4100$.`,
   miss: [[4096, R`Add the 4 biases.`]] }]
]}
  ],
  practice: [
    [1, R`Compute the softmax of the scores $0$ and $\ln 3$.`, R`$e^{\ln3} = 3$.`, R`Exponentials: $1$ and $3$, sum $4$. Probabilities: $0.25$ and $0.75$.`],
    [1, R`The correct token’s probability rises from $0.1$ to $0.2$. Another one rises from $0.8$ to $0.9$. Which loss falls more?`, R`Compute $-\ln p$ four times, or use the ratio.`, R`First: $\ln(0.2/0.1) = \ln2 = 0.693$. Second: $\ln(0.9/0.8) = 0.118$. The first falls almost six times as much. The loss cares about <b>ratios</b>, so repairing very unlikely correct tokens pays the most.`],
    [2, R`Scores $1, 0, 0$. The first token is correct. Compute the probabilities, the loss and the three gradients.`, R`$e = 2.718$.`, R`Sum: $2.718+1+1 = 4.718$. Probabilities: $0.576, 0.212, 0.212$. Loss: $-\ln0.576 = 0.551$. Gradients: $-0.424, 0.212, 0.212$. They sum to $0$ ✓`],
    [2, R`In the one-weight model of Lesson 4, what happens with $\eta = 0.3$? Do two steps.`, R`$g = 2(2w-6)\cdot2 = 8w-24$.`, R`Step 1: $w = 1-0.3\cdot(-16) = 5.8$. Step 2: $g = 8\cdot5.8-24 = 22.4$ and $w = 5.8-6.72 = -0.92$. The target is $3$. The distance goes $-2, +2.8, -3.92$: it grows by a factor of $1.4$ each time and changes sign. The learning rate is too large, and training <b>diverges</b>.`],
    [2, R`Estimate full fine-tuning memory for a 1.5B model at 12 and at 16 bytes per parameter. Why does the real need lie above both?`, R`Multiply. What is missing?`, R`$18$ GB and $24$ GB. Missing: activations (which grow with batch and length), temporary buffers, memory fragmentation and the framework itself. Measure the peak in a short run at your longest sequence length.`],
    [3, R`Derive $\partial\ell/\partial z_i = p_i-y_i$ for $\ell = -\ln p_c$.`, R`Write $\ell = -z_c+\ln\sum_j e^{z_j}$.`, R`$\ln p_c = z_c-\ln\sum_j e^{z_j}$, so $\ell = -z_c+\ln\sum_je^{z_j}$.<br>Derivative of the first term with respect to $z_i$: $-1$ if $i = c$, otherwise $0$. That is $-y_i$.<br>Derivative of the second term: $\frac{e^{z_i}}{\sum_je^{z_j}} = p_i$.<br>Together: $p_i-y_i$. ∎ Because $\sum_ip_i = \sum_iy_i = 1$, the gradients always sum to zero.`],
    [3, R`Loss A is $(w-2)^2$ and loss B is $(w-5)^2$. You train on a mix with weight $\lambda$ for A and $1-\lambda$ for B. Where does $w$ end, and how much rehearsal keeps loss A at or below $1$?`, R`Set the derivative of the mixture to zero.`, R`$2\lambda(w-2)+2(1-\lambda)(w-5) = 0$ gives $w = 5-3\lambda$. Loss A is $(3-3\lambda)^2 = 9(1-\lambda)^2$. We need $9(1-\lambda)^2 \le 1$, so $1-\lambda \le \frac13$ and $\lambda \ge \frac23$. Two thirds of the weight must go to rehearsal in this extreme model with a single weight. Large models need far less, because they have room to keep both.`],
    [4, R`Prove that the perplexity of a model that spreads its probability evenly over $k$ tokens (one of them correct) is $k$, and that the perplexity on a fixed test text is the reciprocal of the geometric mean of the correct-token probabilities.`, R`Write the average of logarithms as the logarithm of a product.`, R`Even spread: every correct token has $p = 1/k$, the average loss is $\ln k$, and $e^{\ln k} = k$ ✓<br>In general: $\text{PPL} = \exp\big(-\frac1n\sum_t\ln p_t\big) = \exp\big(-\ln(\prod_tp_t)^{1/n}\big) = \frac{1}{(\prod_tp_t)^{1/n}}$, the reciprocal of the geometric mean. ∎<br>Consequence: a single correct token with probability near zero can ruin the perplexity of a whole text.`],
    [4, R`Design a test that measures forgetting for the support router. Say what you measure, against which reference, and which result blocks the release.`, R`Old skills, same prompts, paired comparison.`, R`Fix 4 small test sets before training: general questions, instruction following (such as length limits), basic safety refusals, and a second language that customers use. Run the <b>original</b> model and store its answers. Run each candidate with identical prompts and settings. Compare in pairs: how many answers got worse, and how many better?<br>Block the release if any safety case fails that passed before, or if the interval for the drop in another set reaches beyond an agreed margin, for example 3 points. Read all changed safety answers by hand. A router that only outputs labels may not need general skills. Then say so in writing and test only what users can reach.`]
  ]
});
}
