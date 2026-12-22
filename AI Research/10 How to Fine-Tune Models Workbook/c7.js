{
COURSE.push({
  id: 'c7', num: '7', title: 'Preferences and beyond examples', blurb: 'Teach with “this one is better”, with automatic rewards, and with a stronger teacher model.',
  lessons: [
{ id: 'l1', lv: 1, title: 'When a model answer is not enough', goal: 'Decide between examples and preference pairs.', b: [
 ['p', R`So far you showed the model the right answer. This is <b>supervised fine-tuning</b> (SFT). For many tasks there is no single right answer. How polite is polite enough? Which summary is better? People find it hard to write a perfect answer and easy to <b>compare</b> two.`],
 ['rule', 'Preference data', R`One row has a <b>prompt</b>, a <b>chosen</b> answer and a <b>rejected</b> answer. The model learns to raise the first relative to the second.<br><pre class="code"><code>{"prompt": "Where is my package?",
 "chosen": "I can check that. What is your order number?",
 "rejected": "Packages arrive when they arrive."}</code></pre>`],
 ['an', R`Few people can paint a great picture. Many can say which of two pictures they like better.`],
 ['ex', 'Pairs or examples', R`Three tasks.`, [
   R`Send messages to one of three queues: there is a right answer. Use examples (SFT).`,
   R`Friendly tone without exaggeration: hard to define, easy to compare. Use pairs.`,
   R`Solve equations: the result can be checked automatically. Rewards are possible (Lesson 9).`,
   R`Usual order: first SFT, so the model produces reasonable answers at all. Then preferences for the fine points.`]],
 ['trap', R`Making pairs in which “chosen” is always long and “rejected” always short. The model then learns “long is good”. Good pairs differ in the quality you mean, and in as little else as possible.`],
 ['ck', { k: 'choice', q: R`Which data suit preference training best?`, o: [
   [R`5,000 messages with their queue`, false, R`These are clear labels. SFT is simpler.`],
   [R`2,000 questions, each with two answers and an expert’s choice`, true, R`That is exactly a preference pair.`],
   [R`100 company documents`, false, R`They contain neither answers nor comparisons.`]],
   hint: R`What does a pair need?`, sol: R`The same question, two answers, one decision.` }]
]},
{ id: 'l2', lv: 2, title: 'From comparisons to a score', goal: 'Turn a difference in scores into the probability of being preferred.', b: [
 ['p', R`Suppose every answer has a hidden quality score $r$, called its <b>reward</b>. The better answer usually wins, but not always, because people disagree and make mistakes.`],
 ['rule', 'Bradley–Terry model', R`$$P(A\text{ preferred to }B) = \sigma(r_A-r_B) = \frac{1}{1+e^{-(r_A-r_B)}}$$Only the <b>difference</b> matters. A <b>reward model</b> is a network trained so that this probability is high for the chosen answers: loss $-\ln\sigma(r_{\text{chosen}}-r_{\text{rejected}})$.`],
 ['ex', 'Compute', R`$r_A = 2$, $r_B = 1$.`, [
   R`Difference $1$: $\sigma(1) = 1/(1+0.368) = 0.731$.`,
   R`A wins about 73 of 100 comparisons.`,
   R`Equal scores: $\sigma(0) = 0.5$. A coin toss.`,
   R`Scores $102$ and $101$ give the same $0.731$. The zero point has no meaning.`]],
 ['an', R`Chess ratings work in the same way. The difference between two players predicts how often the stronger one wins.`],
 ['trap', R`Reading a reward of $3.2$ as “good”. A reward has no absolute meaning. It is only useful for comparing answers to the <b>same</b> prompt.`],
 ['ck', { k: 'num', q: R`$r_A = 0.5$, $r_B = 2.5$. With what probability is A preferred? Three decimals.`, a: 0.119,
   hint: R`$\sigma(-2)$.`, sol: R`$1/(1+e^{2}) = 1/8.389 = 0.119$.`, miss: [[0.881, R`That is the probability for B.`]] }]
]},
{ id: 'l3', lv: 3, title: 'RLHF in one page', goal: 'Explain the three stages of reinforcement learning from human feedback.', b: [
 ['p', R`<b>RLHF</b> made chat models usable. A model generates answers, a reward model scores them, and the model is changed so that high scores become more likely.`],
 ['rule', 'Three stages', R`1. SFT on good examples. Freeze a copy as the <b>reference</b> $\pi_{\text{ref}}$.<br>2. Train a reward model on human comparisons.<br>3. Maximise the reward and stay close to the reference:<br>$$\max_\pi\ \mathbb E_{y\sim\pi}[r(x,y)]-\beta\,\text{KL}(\pi\,\|\,\pi_{\text{ref}})$$$\pi(y|x)$ is the probability that the model gives answer $y$ to $x$. The KL term measures how far the model has moved. Large $\beta$ means: stay close.`],
 ['ex', 'What the best solution looks like', R`Two possible answers, reference $0.5$ and $0.5$, rewards $1$ and $0$. The optimum is $\pi^*(y) \propto \pi_{\text{ref}}(y)\,e^{r(y)/\beta}$.`, [
   R`$\beta = 1$: weights $0.5e^1 = 1.359$ and $0.5$. So $\pi^* = 0.731$.`,
   R`$\beta = 0.5$: weights $0.5e^2 = 3.695$ and $0.5$. So $0.881$.`,
   R`$\beta = 0.1$: $0.99995$. The model gives practically only one answer.`,
   R`So $\beta$ controls how much variety survives.`]],
 ['p', R`The third stage is technically demanding: the usual method is PPO, with up to four networks at the same time (model, reference, reward, value estimator). That is why simpler methods are popular.`],
 ['an', R`A dog on a leash learns to fetch. The reward pulls it forward, and the leash ($\beta$) keeps it from running off after every smell.`],
 ['trap', R`Leaving out the KL term “to get more reward”. The model then finds nonsense that the reward model happens to like (Lesson 10).`],
 ['ck', { k: 'num', q: R`Two answers, reference $0.2$ and $0.8$, rewards $2$ and $0$, $\beta = 1$. What is the optimal probability of the first? Three decimals.`, a: 0.649,
   hint: R`Weights $0.2e^2$ and $0.8$.`, sol: R`$1.478/(1.478+0.8) = 0.649$.`, miss: [[0.881, R`You ignored the reference. It was not $0.5$ each.`]] }]
]},
{ id: 'l4', lv: 3, title: 'DPO by hand', goal: 'Compute the DPO loss from four log-probabilities.', b: [
 ['p', R`<b>Direct preference optimization</b> (DPO) needs no separate reward model and no sampling during training. It compares, for each pair, how the probability of each answer has changed compared with the reference.`],
 ['rule', 'Formula', R`With $\ell = \ln\pi(y|x)$, summed over all answer tokens:<br>$$m = \underbrace{(\ell_c-\ell_c^{\text{ref}})}_{\text{change of chosen}}-\underbrace{(\ell_r-\ell_r^{\text{ref}})}_{\text{change of rejected}}, \qquad L = -\ln\sigma(\beta m)$$$m$ is the <b>margin</b>. $\beta$ is often $0.1$.`],
 ['viz', 'dpo', 'Start at margin 0. Move right (learning) and left (moving the wrong way). Then change β.'],
 ['ex', 'One pair', R`Chosen: now $-12$, reference $-14$. Rejected: now $-15$, reference $-13$. $\beta = 0.1$.`, [
   R`Change of chosen: $-12+14 = +2$. It became more likely.`,
   R`Change of rejected: $-15+13 = -2$. It became less likely.`,
   R`$m = 2-(-2) = 4$. $\beta m = 0.4$. $\sigma(0.4) = 0.599$.`,
   R`$L = -\ln0.599 = 0.513$. At the start, with model = reference, $m = 0$ and $L = \ln2 = 0.693$ ✓ lower.`]],
 ['an', R`A teacher does not grade how good two essays are, but whether you have moved in the right direction since the last time.`],
 ['trap', R`Expecting a starting loss other than $0.693$. If the first value differs, model and reference are not the same, for example because dropout is active or the wrong model was loaded as the reference.`],
 ['ck', { k: 'num', q: R`Chosen: now $-20$, reference $-22$. Rejected: now $-30$, reference $-27$. What is the margin $m$?`, a: 5,
   hint: R`Change of chosen minus change of rejected.`, sol: R`$(+2)-(-3) = 5$.`, miss: [[-1, R`You added the changes. Subtract the change of the rejected answer.`], [10, R`You compared the current values only and ignored the reference.`]] }]
]},
{ id: 'l5', lv: 3, title: 'Where the push comes from', goal: 'Compute how strongly a pair still acts.', b: [
 ['p', R`The gradient tells you how strongly a pair changes the model. Differentiate the loss with respect to the margin.`],
 ['rule', 'Gradient weight', R`$$-\frac{dL}{dm} = \beta\,\sigma(-\beta m) = \frac{\beta}{1+e^{\beta m}}$$Large if the model still prefers the wrong answer. Close to 0 if the pair is learned.`],
 ['ex', 'Three states', R`$\beta = 0.1$.`, [
   R`$m = 0$: $0.1\cdot0.5 = 0.05$.`,
   R`$m = 10$: $0.1\cdot\sigma(-1) = 0.1\cdot0.269 = 0.0269$.`,
   R`$m = -10$: $0.1\cdot0.731 = 0.0731$.`,
   R`Pairs that go wrong push almost three times as hard as learned ones. Compare with <code>python3 lab.py dpo</code>.`]],
 ['p', R`The margin can grow in two ways: the chosen answer becomes more likely, or the rejected one becomes less likely. DPO does not say which. Often <b>both</b> become less likely, only the rejected one faster. So log $\ell_c$ and $\ell_r$ separately.`],
 ['an', R`In a race of two, you can increase your lead by running faster or by your rival slowing down. The scoreboard shows only the lead.`],
 ['trap', R`Looking only at the loss or at “rewards/accuracies”. If $\ell_c$ falls a lot, the good answer itself is getting less likely, and the generated text can become strange. Read samples.`],
 ['ck', { k: 'choice', q: R`During a DPO run the margin rises, but the log-probability of the chosen answers falls from $-40$ to $-75$. What does this mean?`, o: [
   [R`Everything is fine, the margin is rising`, false, R`The model is also moving away from the good answers.`],
   [R`Both answers become less likely, and the model moves to other text`, true, R`Lower the learning rate, train for less time, raise β, or add an SFT term. Read samples.`],
   [R`The data are swapped`, false, R`Then the margin would not rise in the right direction.`]],
   hint: R`Where does the probability go?`, sol: R`Probabilities add up to 1. If both fall, something else rises, and you did not choose it.` }]
]},
{ id: 'l6', lv: 4, title: 'Where DPO comes from', goal: 'Derive the DPO loss from the RLHF objective.', b: [
 ['p', R`DPO is no trick. It is the RLHF objective solved in closed form and inserted into the Bradley–Terry model.`],
 ['ex', 'Derivation', R`Start from $\max_\pi\mathbb E_\pi[r]-\beta\,\text{KL}(\pi\|\pi_{\text{ref}})$ for a fixed prompt.`, [
   R`The best $\pi$ is $\pi^*(y) = \frac1Z\pi_{\text{ref}}(y)e^{r(y)/\beta}$, where $Z$ makes the sum 1. Reason: the objective equals $\beta\ln Z-\beta\,\text{KL}(\pi\|\pi^*)$, and the KL term is smallest (0) at $\pi = \pi^*$.`,
   R`Solve for the reward: $r(y) = \beta\ln\frac{\pi^*(y)}{\pi_{\text{ref}}(y)}+\beta\ln Z$.`,
   R`Form the difference for chosen and rejected. $\beta\ln Z$ depends only on the prompt and <b>cancels</b>: $r_c-r_r = \beta\left(\ln\frac{\pi^*(y_c)}{\pi_{\text{ref}}(y_c)}-\ln\frac{\pi^*(y_r)}{\pi_{\text{ref}}(y_r)}\right) = \beta m$.`,
   R`Insert into Bradley–Terry: $P(\text{chosen wins}) = \sigma(\beta m)$. Maximum likelihood gives $L = -\ln\sigma(\beta m)$ ∎`]],
 ['rule', 'What this assumes', R`1. People choose according to Bradley–Terry.<br>2. The pairs cover the answers that the model will really give.<br>3. The model can represent $\pi^*$.<br>In practice all three hold only roughly. The second one breaks most often: pairs written by other models say little about the mistakes of <b>your</b> model.`],
 ['an', R`Two travellers compare heights without knowing sea level. The unknown zero point ($Z$) drops out when you form the difference.`],
 ['trap', R`Forgetting that $\pi_{\text{ref}}$ is fixed. If you update the reference during training, you change the objective. Some methods do this on purpose.`],
 ['ck', { k: 'choice', q: R`Why does DPO not need to compute $Z$?`, o: [
   [R`Because $Z = 1$ always holds`, false, R`$Z$ is normally not 1.`],
   [R`Because $Z$ is the same for both answers to the same prompt and cancels in the difference`, true, R`That is why both answers must belong to the same prompt.`],
   [R`Because the reward model computes it`, false, R`There is no reward model in DPO.`]],
   hint: R`Look at the third step.`, sol: R`$\beta\ln Z(x)$ depends only on $x$. It disappears in $r_c-r_r$.` }]
]},
{ id: 'l7', lv: 3, title: 'The DPO family and its pitfalls', goal: 'Choose a variant for a concrete problem.', b: [
 ['p', R`Several relatives of DPO change one part. You do not need to know them all by heart. Know which problem each addresses.`],
 ['rule', 'Overview', R`<table class="t"><thead><tr><th>Method</th><th>Difference</th><th>Useful when</th></tr></thead><tbody>
<tr><td>IPO</td><td>aims at a fixed margin, squared error</td><td>DPO becomes extreme on clear pairs</td></tr>
<tr><td>KTO</td><td>only needs “good” or “bad” for single answers</td><td>you have thumbs up/down, no pairs</td></tr>
<tr><td>ORPO</td><td>SFT and preference in one loss, no reference</td><td>you want one stage and less memory</td></tr>
<tr><td>SimPO</td><td>no reference, average log-probability per token, target margin</td><td>length causes problems, memory is short</td></tr></tbody></table>`],
 ['ex', 'The length problem', R`Chosen answers have 200 tokens on average, rejected 100.`, [
   R`$\ell$ is a <b>sum</b> over tokens. Longer answers can change it more.`,
   R`So the model can raise the margin by simply writing longer.`,
   R`Test: measure the average length of the answers before and after training. Compare quality at equal length.`,
   R`Help: pairs with similar lengths, or a method that averages per token.`]],
 ['p', R`Practical settings for DPO: start from your SFT model, use the same chat template, $\beta = 0.1$, and a clearly smaller learning rate than for SFT (TRL’s default is $1\text{e-}6$; with LoRA, around $1\text{e-}5$ is suggested). One to three epochs are usually enough.`],
 ['an', R`Screwdrivers with different heads. Look at the screw first, then into the box.`],
 ['trap', R`Trying preference training to repair wrong facts or broken formats. Repair these with SFT, context or constrained output.`],
 ['ck', { k: 'choice', q: R`Your product collects only thumbs up or down for single answers. Which method fits directly?`, o: [
   [R`DPO`, false, R`It needs two answers to the same prompt.`],
   [R`KTO`, true, R`It works with single answers marked good or bad.`],
   [R`IPO`, false, R`It needs pairs too.`]],
   hint: R`Do you have pairs?`, sol: R`KTO uses single judgements. Note that people who click a thumb are not a random sample.` }]
]},
{ id: 'l8', lv: 2, title: 'Building good preference data', goal: 'Collect comparisons that measure what you mean.', b: [
 ['p', R`The method is quickly chosen. The quality of the comparisons decides the result.`],
 ['rule', 'Six rules', R`1. Generate both answers with <b>your</b> SFT model, for example at temperature 0.8. Then the pairs show its real mistakes.<br>2. Write down what “better” means, with an order: correct, then helpful, then short.<br>3. Hide the origin of the answers and shuffle left and right.<br>4. Allow “equal” and leave these pairs out.<br>5. Have 10–20% judged twice and measure agreement (Chapter 8).<br>6. Split by prompt, so the same question never appears in training and test.`],
 ['ex', 'What is wrong with this pair', R`Prompt: “Cancel my order.” Chosen: “Done! Your order 5512 is cancelled.” Rejected: “I can’t do that here. Please open Orders → Cancel.”`, [
   R`The chosen answer sounds friendlier.`,
   R`But this model has no access to the order system. The sentence is <b>invented</b>.`,
   R`The pair teaches: claim success, even if nothing happened.`,
   R`The judges need to know what the system can do. Rule 2: correct comes before friendly.`]],
 ['an', R`If the jury at a baking contest only sees the icing, icing is what you will get.`],
 ['trap', R`Making “rejected” by deliberately destroying the good answer. Such mistakes never occur in reality, and the model learns to avoid something it never does.`],
 ['ck', { k: 'choice', q: R`Two judges agree on only 55% of the pairs. What next?`, o: [
   [R`Collect ten times as many pairs`, false, R`More of an unclear signal stays unclear.`],
   [R`Discuss the disagreements and sharpen the definition of “better”`, true, R`55% is hardly better than tossing a coin between two answers.`],
   [R`Use only the judge you like better`, false, R`That hides the problem.`]],
   hint: R`What would pure chance give?`, sol: R`With two options, chance gives about 50%. First clarify the task, then collect.` }]
]},
{ id: 'l9', lv: 4, title: 'Rewards that can be checked', goal: 'Explain GRPO and compute its advantages.', b: [
 ['p', R`If a program can check the answer (tests pass, the number is right, the JSON is valid), you need neither pairs nor a reward model. The model tries several answers, and the checker gives points. This is <b>reinforcement learning with verifiable rewards</b>. Many reasoning models use it.`],
 ['rule', 'GRPO in short', R`For each prompt, generate a group of $G$ answers with rewards $r_1,\dots,r_G$. The <b>advantage</b> compares each answer with its own group:<br>$$A_i = \frac{r_i-\bar r}{s}$$where $\bar r$ is the mean and $s$ the standard deviation of the group. Answers with positive $A_i$ become more likely, those with negative $A_i$ less likely. A clip and a KL term limit each change.`],
 ['ex', 'One group of four', R`Rewards $1, 0, 0, 0$.`, [
   R`Mean $0.25$.`,
   R`Standard deviation: $\sqrt{(0.75^2+3\cdot0.25^2)/4} = \sqrt{0.1875} = 0.433$.`,
   R`Advantages: $0.75/0.433 = 1.73$ for the right one, $-0.577$ for each wrong one.`,
   R`If all four are right, or all are wrong, every $A_i$ is 0. Such a group teaches <b>nothing</b>. So the tasks must be neither too easy nor too hard.`]],
 ['an', R`Four students try a problem. You praise whoever did better than the group average. If all fail, nobody knows what to copy.`],
 ['p', R`Costs: the model has to write many complete answers. Most of the time goes into generating, not into training. A LoRA adapter is often enough here, because each example carries little information. The “LoRA Without Regret” experiments found equal results even with very small ranks.`],
 ['trap', R`Training on tasks that the model never solves. With a success rate of 0 there is no signal. Begin with easier tasks or partial points.`],
 ['ck', { k: 'num', q: R`Rewards in a group: $1, 1, 0, 0$. What is the advantage of a right answer (standard deviation computed with division by 4)?`, a: 1,
   hint: R`Mean $0.5$. Every value is $0.5$ away from it.`, sol: R`$s = 0.5$, so $A = 0.5/0.5 = 1$.`, miss: [[0.5, R`Divide by the standard deviation.`], [1.73, R`That was the group with only one right answer.`]] }]
]},
{ id: 'l10', lv: 4, title: 'Reward hacking', goal: 'Find ways to earn a reward without doing the task.', b: [
 ['p', R`A model maximises what you <b>measure</b>, not what you mean. If there is a gap between the two, training will find it. This is called <b>reward hacking</b>.`],
 ['rule', 'Goodhart’s law', R`When a measure becomes a target, it stops being a good measure. Typical in training: the measured reward keeps rising, while the true quality first rises and then falls.`],
 ['ex', 'Find the gap', R`Reward for code: +1 if all visible tests pass.`, [
   R`Gap 1: the code returns the expected values of the tests directly.`,
   R`Gap 2: it changes or skips the tests.`,
   R`Gap 3: it ends the program early with “success”.`,
   R`Closing them: hidden tests with random inputs, a separate process without write access to the tests, a check of the real result. And read samples with the <b>highest</b> reward regularly.`]],
 ['rule', 'Protection', R`• Several independent signals (correct, short, valid).<br>• An evaluation that never appears in the reward.<br>• Limits for length and for the distance from the reference.<br>• Stop when the independent measurement no longer rises.<br>• Never let the model edit its own checker.`],
 ['an', R`A company pays programmers per bug they fix. Soon there are more bugs.`],
 ['trap', R`Closing one gap and calling the reward safe. After each correction, search again. The model keeps searching too.`],
 ['ck', { k: 'choice', q: R`The reward is “the answer contains valid JSON”. After training, 100% of the answers are valid, but many are <code>{"queue":"billing"}</code> for delivery problems. Why?`, o: [
   [R`The model is too small`, false, R`It did exactly what was rewarded.`],
   [R`The reward checks only the form, not the content`, true, R`A constant valid answer gets full points.`],
   [R`The learning rate was too high`, false, R`Even with a perfect learning rate this would be the optimum.`]],
   hint: R`What is the cheapest way to full points?`, sol: R`Reward the right queue. Form alone is not a goal, only a condition.` }]
]},
{ id: 'l11', lv: 3, title: 'Learning from a stronger model', goal: 'Compare the forms of distillation and their losses.', b: [
 ['p', R`In <b>distillation</b> a small model (student) learns from a large one (teacher). You get much of the quality at a fraction of the running costs.`],
 ['rule', 'Three forms', R`<b>Answers:</b> the teacher writes answers, the student trains on them with SFT. Simple, and it works even with a different tokenizer.<br><b>Probabilities:</b> the student imitates the full distribution at each token. More information, but it needs access to the probabilities and the same vocabulary.<br><b>On-policy:</b> the <b>student</b> writes, and the teacher grades each token. The student learns to recover from its own mistakes.`],
 ['ex', 'Two directions of KL', R`Teacher $p = (0.8, 0.2)$, student $q = (0.5, 0.5)$.`, [
   R`Forward: $\text{KL}(p\|q) = 0.8\ln\frac{0.8}{0.5}+0.2\ln\frac{0.2}{0.5} = 0.376-0.183 = 0.193$.`,
   R`Reverse: $\text{KL}(q\|p) = 0.5\ln\frac{0.5}{0.8}+0.5\ln\frac{0.5}{0.2} = -0.235+0.458 = 0.223$.`,
   R`Forward punishes when the student leaves out something the teacher does. The student covers everything, also a little thinly.`,
   R`Reverse punishes when the student does something the teacher would not. It concentrates on the main possibilities.`]],
 ['p', R`Teacher probabilities can be softened with a temperature $T \gt 1$. For scores $(2,1,0)$ the distribution $(0.665, 0.245, 0.090)$ becomes $(0.506, 0.307, 0.186)$ at $T = 2$. This shows the student more clearly which wrong answers are “almost right”.`],
 ['an', R`Copying a solution, looking over the teacher’s shoulder at every step, or solving it yourself while the teacher comments. The last is the most work and often helps most.`],
 ['trap', R`Ignoring the terms of use. Some providers forbid training competing models with their outputs. And the teacher’s mistakes are passed on, so filter them.`],
 ['ck', { k: 'choice', q: R`You only have access to the teacher’s finished texts through an API. Which form is possible?`, o: [
   [R`Matching the full probabilities`, false, R`You do not see them.`],
   [R`SFT on filtered teacher answers`, true, R`If the terms allow it. Texts are enough for this.`],
   [R`Grading every token with the teacher’s probabilities`, false, R`That needs token probabilities too.`]],
   hint: R`What information does the API give you?`, sol: R`Only texts, so learning from answers. Filter with a checker and compare with real examples.` }]
]},
{ id: 'l12', lv: 3, title: 'Continued pretraining', goal: 'Know when raw text is the right training material.', b: [
 ['p', R`Sometimes the model lacks a whole <b>language</b>: medical notes, an old programming language, a small human language. Then a few thousand question-answer pairs are not enough. In <b>continued pretraining</b> you train on raw text from the domain, and every token is a target.`],
 ['rule', 'Order', R`1. Continued pretraining on raw text (often hundreds of millions of tokens or more).<br>2. SFT, because the model has now partly forgotten how to answer as an assistant.<br>3. If needed, preferences.<br>Mix in some general text so old abilities stay.`],
 ['ex', 'Is it worth it', R`Your company has 2 million tokens of internal documents. The model should answer questions about them.`, [
   R`2 million tokens are very little for this method.`,
   R`Facts that appear only once are learned unreliably.`,
   R`The documents change every month.`,
   R`So: retrieval (Chapter 1). Continued pretraining would make sense for 500 million tokens in a technical language that the model does not understand.`]],
 ['p', R`Low-rank adapters reach their limit here: a lot of new information needs a lot of capacity. Use a high rank or full fine-tuning.`],
 ['an', R`To work in another country, first learn its language (raw text), then the job (SFT). For one appointment a dictionary is enough (retrieval).`],
 ['trap', R`Pretraining an instruction-tuned model further and expecting it to stay just as polite and safe. Test both afterwards.`],
 ['ck', { k: 'choice', q: R`Which case most clearly calls for continued pretraining?`, o: [
   [R`The model should answer in JSON`, false, R`SFT or constrained output is enough.`],
   [R`The model cannot read a rare language for which you have a billion tokens`, true, R`A missing language needs a lot of raw text.`],
   [R`The prices change every day`, false, R`That belongs in the context.`]],
   hint: R`Is a language missing, a behaviour, or a fact?`, sol: R`Language → raw text. Behaviour → SFT. Changing facts → retrieval.` }]
]},
{ id: 'l13', lv: 4, title: 'Adding and mixing models', goal: 'Calculate with task vectors and know their limits.', b: [
 ['p', R`If two models come from the <b>same</b> base, you can calculate with their weights. The difference to the base is called a <b>task vector</b>.`],
 ['rule', 'Task arithmetic', R`$$\theta_{\text{new}} = \theta_0+\sum_i\lambda_i(\theta_i-\theta_0)$$$\theta_0$ is the base, $\theta_i$ a model fine-tuned on task $i$, $\lambda_i$ a strength. For LoRA, $\theta_i-\theta_0$ is the product $s_iB_iA_i$.`],
 ['ex', 'Two weights', R`$\theta_0 = (1, 1)$, task A: $(1.4, 1)$, task B: $(1, 0.6)$.`, [
   R`Task vectors: $(0.4, 0)$ and $(0, -0.4)$.`,
   R`Both with $\lambda = 1$: $(1.4, 0.6)$. They change different places and do not disturb each other.`,
   R`If B were $(0.6, 1)$, its vector would be $(-0.4, 0)$. The sum is then $0$, and both abilities are gone.`,
   R`So conflicts decide whether mixing works. Methods such as TIES first remove small and contradictory changes.`]],
 ['p', R`Uses: average several checkpoints or seeds (often a little more stable), combine abilities without the original data, or subtract an unwanted behaviour with a negative $\lambda$. None of this is guaranteed. Every mixture is a new model and needs the full evaluation.`],
 ['an', R`Two transparent slides on top of each other. If the drawings are in different corners, you see both. If they lie on top of each other, you see a mess.`],
 ['trap', R`Mixing models with different bases. The same place in the weight table then means something entirely different.`],
 ['ck', { k: 'vec', q: R`$\theta_0 = (2, 0)$, $\theta_1 = (3, 0)$, $\theta_2 = (2, 2)$, $\lambda_1 = \lambda_2 = 0.5$. Compute $\theta_{\text{new}}$.`, a: [2.5, 1], l: ['Entry 1', 'Entry 2'],
   hint: R`Task vectors $(1,0)$ and $(0,2)$.`, sol: R`$(2,0)+0.5(1,0)+0.5(0,2) = (2.5, 1)$.`, miss: [[[3, 2], R`That is with $\lambda = 1$.`]] }]
]},
{ id: 'l14', lv: 2, title: 'Choose the method', goal: 'Go from the problem to the training method in a few questions.', b: [
 ['rule', 'Decision path', R`1. Is there missing or changing knowledge? → <b>Retrieval</b>, no training.<br>2. Does a better prompt or constrained output solve it? → Done.<br>3. Can you show the right answer? → <b>SFT</b> (with LoRA).<br>4. Can you only compare? → SFT first, then <b>DPO</b> or a relative.<br>5. Can a program check the result? → <b>RL with verifiable rewards</b>, after SFT.<br>6. Is there a good but expensive model? → <b>Distillation</b>.<br>7. Is a whole language missing? → <b>Continued pretraining</b>, then SFT.`],
 ['ex', 'Three requests', R`Use the path.`, [
   R`“Our bot should know the opening hours.” Question 1: retrieval or simply the system prompt.`,
   R`“Our small model writes SQL that sometimes fails. We have a test database.” Question 3, then 5: SFT, then RL with execution as the check.`,
   R`“The large model is perfect but costs too much per month.” Question 6: distillation, then compare on real cases.`,
   R`In all three: first the fixed test set and the prompted baseline.`]],
 ['an', R`A doctor asks before prescribing. The strongest medicine is not automatically the right one.`],
 ['trap', R`Choosing the newest method first. Each stage builds on the one before: RL on a model without clean SFT is expensive and unstable.`],
 ['ck', { k: 'choice', q: R`Support answers are correct, but customers find them cold. You have 3,000 pairs of answers with the customers’ choice. What do you do?`, o: [
   [R`Continued pretraining on novels`, false, R`No language is missing.`],
   [R`Try the prompt, then DPO on the pairs, starting from the current SFT model`, true, R`Tone is a matter of comparison, and the pairs exist.`],
   [R`RL with a JSON checker`, false, R`The format is not the problem.`]],
   hint: R`Question 4 on the path.`, sol: R`First the cheap attempt with the prompt. Then DPO. Check that correctness and length do not suffer.` }]
]}
  ],
  practice: [
    [1, R`Write one preference pair for the task “short, honest answers”, in which both answers are fluent.`, R`Change only one property.`, R`Prompt: “Is the shop open on 1 January?” Chosen: “I don’t have the holiday hours. Please check the website.” Rejected: “Yes, we are open as usual.” Both are fluent and of similar length. They differ in honesty about missing knowledge.`],
    [1, R`Which method: (a) thumbs up/down only, (b) unit tests exist, (c) 800 perfect sample answers, (d) prices change weekly?`, R`Go through the decision path.`, R`(a) KTO, (b) RL with verifiable rewards (after SFT), (c) SFT, (d) retrieval.`],
    [2, R`Reward difference $r_A-r_B = 3$. How often does A win? What difference corresponds to $90\%$?`, R`Invert $\sigma$: $d = \ln\frac{p}{1-p}$.`, R`$\sigma(3) = 0.953$. For $90\%$: $\ln9 = 2.197$.`],
    [2, R`DPO: chosen now $-50$, reference $-52$. Rejected now $-41$, reference $-45$. $\beta = 0.1$. Compute margin, loss and gradient weight. Is the model on the right track?`, R`The rejected answer has gained more.`, R`$m = 2-4 = -2$. $\sigma(-0.2) = 0.450$, $L = 0.798$. Weight: $0.1\cdot\sigma(0.2) = 0.0550$. No: the loss is above $0.693$. Both became more likely, the rejected one more so.`],
    [2, R`Compute the GRPO advantages for rewards $2, 1, 0, 1$ (division by 4).`, R`Mean 1.`, R`Variance $(1+0+1+0)/4 = 0.5$, $s = 0.707$. Advantages: $1.414, 0, -1.414, 0$.`],
    [3, R`After DPO, the answers are 60% longer and win 58% of comparisons against the old model. How do you find out whether the model is really better?`, R`Separate length and quality.`, R`Compare pairs of similar length (for example within ±10%). Or let the old model write equally long answers through the prompt. Evaluate short instructions (“answer in one sentence”). Ask judges for correctness and helpfulness separately. Give an interval: 58% of 100 comparisons has a 95% Wilson interval of about 48% to 67%, so this alone would not be convincing. Check the length of the pairs in the training data.`],
    [3, R`Show that $\text{KL}(p\|q) \ge 0$ with equality only for $p = q$.`, R`Use $\ln t \le t-1$.`, R`$-\text{KL}(p\|q) = \sum p_i\ln\frac{q_i}{p_i} \le \sum p_i\left(\frac{q_i}{p_i}-1\right) = \sum q_i-\sum p_i \le 0$ (sums over all $i$ with $p_i \gt 0$). So $\text{KL} \ge 0$. $\ln t = t-1$ holds only at $t = 1$, so equality requires $q_i = p_i$ everywhere. ∎<br>This is why KL works as a leash: it is 0 only if the model has not moved.`],
    [4, R`Show in detail that $\mathbb E_\pi[r]-\beta\,\text{KL}(\pi\|\pi_{\text{ref}}) = \beta\ln Z-\beta\,\text{KL}(\pi\|\pi^*)$ with $\pi^* = \pi_{\text{ref}}e^{r/\beta}/Z$.`, R`Replace $r$ using the definition of $\pi^*$.`, R`From the definition: $r = \beta\ln\frac{\pi^*}{\pi_{\text{ref}}}+\beta\ln Z$. Then<br>$\mathbb E_\pi[r] = \beta\,\mathbb E_\pi\left[\ln\frac{\pi^*}{\pi_{\text{ref}}}\right]+\beta\ln Z$.<br>Subtract $\beta\,\mathbb E_\pi\left[\ln\frac{\pi}{\pi_{\text{ref}}}\right]$: the terms with $\pi_{\text{ref}}$ cancel, leaving $\beta\,\mathbb E_\pi\left[\ln\frac{\pi^*}{\pi}\right]+\beta\ln Z = \beta\ln Z-\beta\,\text{KL}(\pi\|\pi^*)$. ∎<br>$Z$ does not depend on $\pi$, so the maximum is at $\text{KL}(\pi\|\pi^*) = 0$, which means $\pi = \pi^*$.`],
    [4, R`IPO uses the loss $\left(m-\frac{1}{2\beta}\right)^2$. Compare its behaviour with DPO on a pair on which <b>all</b> judges agree. Which margin does each aim for?`, R`Where is the derivative zero?`, R`DPO: $-\ln\sigma(\beta m)$ falls for all $m$, so there is no finite minimum. If a pair always goes the same way, the margin is pushed further and further, limited only by the number of steps. This corresponds to probability exactly 1 in Bradley–Terry.<br>IPO: minimum at $m = \frac1{2\beta}$. For $\beta = 0.1$ that is $m = 5$. Beyond that the loss pushes <b>back</b>. So IPO keeps the model closer to the reference even without label noise. The price: a new assumption about the right size of the margin.`],
    [4, R`Design a reward for a customer service agent that can grant refunds. Name four parts, three ways to cheat, and your protection.`, R`What would you do as a lazy but clever agent?`, R`Parts: (1) final state correct in a simulated system (refund according to the rules yes/no). (2) Valid tool calls. (3) Small penalty per step. (4) Score for clear communication from a separate judge, with a small weight and only if (1) holds.<br>Cheating: grant every refund to please a judge; claim “done” without a tool call; push the customer to end the conversation.<br>Protection: (1) checks the <b>state</b> of the system, not the text. Test cases contain refunds that must be refused. Claims without a matching call cost points. Hidden test customers, a limit on conversation length, regular reading of the best-scored conversations, and an independent evaluation that is never used as a reward. In real operation, a person approves refunds above a limit, whatever the training has achieved.`]
  ]
});
}
