{
const L = window.llmLesson, N = window.llmNumber, C = window.llmChoice;
COURSE.push({
  id: 'c8', num: '8', title: 'Research practice and failure modes',
  blurb: 'Design a fair comparison, diagnose evidence from logged data, and reproduce a paired GRPO and GSPO experiment.',
  lessons: [
    L('l1', 1, 'Score what you actually want', 'Separate the signal used to train a policy from the measure used to judge it.',
      R`A <b>training reward</b> tells the learner what to favor during updates. An <b>evaluation measure</b> tells you whether the resulting policy meets a specified goal. A cheaper or easier-to-compute reward that stands in for the real goal is a <b>proxy</b>. A <b>holdout</b> is a set of evaluation cases kept out of training and model selection. The score and the data split are different design choices.`,
      R`A music app rewards practicing for ten minutes. The recital checks whether you can play a new piece. Time practiced is easy to record, while the recital measures a different outcome on new material.`,
      R`In <code>lab.py language</code>, prompt $x\in\{0,1\}$ requests a response $(a,b)=(x,1-x)$. The full verifier gives $R_F=\mathbf{1}[a=x,\ b=1-x]$. The partial verifier gives $R_P=\mathbf{1}[a=x]$. The lab can train on either and evaluates both by enumerating all four responses at each of the two equally weighted prompts. Both prompts also occur in training. This measures performance on the toy task distribution. A generalization test would require separate cases.`,
      R`Prompt $x=0$. The responses $(0,0)$ and $(0,1)$ are equally probable, and these are the only possible responses under this policy.`,
      [R`Both begin with $0$, so the partial score is $1$ on each response.`,
       R`Only $(0,1)$ ends with the required $1$, so the full score is $0$ on the first response and $1$ on the second.`,
       R`Average over responses. Partial success is $1$ and exact success is $0.5$ for this prompt.`,
       R`The gap $0.5$ is precisely the probability of a correct first token and an incorrect second token.`],
      R`A frozen metric can still score familiar cases. If you tune rewards or select checkpoints by repeatedly consulting a set, that set becomes development data even when it never enters a gradient update.`,
      N(R`For prompt $1$, a policy produces $(1,0)$ with probability $0.3$, $(1,1)$ with probability $0.4$, and $(0,0)$ otherwise. What is full success? Give a probability.`, 0.3,
        R`Both tokens must match the requested response.`, R`Only $(1,0)$ passes the full verifier, with probability $0.3$.`,
        [0.7, R`That is partial success. It counts both responses starting with $1$.`], [0.4, R`The response $(1,1)$ fails because the required second token is $0$.`])),

    L('l2', 1, 'Freeze the evaluation protocol', 'Specify the budget and the behavior that will be scored before comparing two runs.',
      R`Exploration is the action randomness used while collecting training experience. Evaluation runs a frozen policy with a chosen action rule. A stochastic evaluation samples from the policy. A greedy evaluation always chooses the highest-scored action, with a fixed rule for ties. These measure different behaviors, even when they start from the same trained parameters.`,
      R`Two drivers practice on different days. At the test, give them the same route, rules, and scoring. Track both time spent practicing and fuel used when those answer different questions.`,
      R`Declare the training budget, checkpoint rule, evaluation action rule, initial-state or prompt distribution, metric, and seeds. Use training data for updates, validation data for tuning, and an untouched test set for the selected comparison if the goal includes generalization. Count interactions or generated tokens for sample efficiency and compute or wall time for practical cost. State which budget is matched and record the others.`,
      R`Two agents train with $\epsilon$-greedy exploration. Agent A needs 1,000 transitions to reach a reference score under a fixed evaluation policy. B needs 800 transitions but spends three times as long training.`,
      [R`Freeze each checkpoint when you measure it. Choose greedy evaluation if greedy behavior is what you plan to deploy.`,
       R`At the same reference score, B used $800/1000=0.8$ as many training transitions, or 20% fewer.`,
       R`B used three times the wall time. The interaction and wall-time comparisons answer different questions.`,
       R`Collect evaluation returns on the same start-state distribution and with the same rules for both. Record the evaluation cost separately.`],
      R`The exploration rate can become part of what you compare. If one policy is evaluated greedily and the other keeps random exploratory actions, a difference can arise from the test-time rule alone.`,
      C(R`You want to compare greedy deployment quality after a fixed amount of training interaction. Which protocol answers that question?`,
        R`Match the data budget and score the policy that will actually be used.`,
        R`Use the same interaction cap, freeze both policies at the cap, and evaluate both greedily on the same test distribution.`, 1,
        [R`Train for the same wall time and evaluate the best observed training episodes.`, 'This matches time and selects unusually good episodes. The question calls for an interaction cap and frozen greedy evaluation.'],
        [R`Match transitions and evaluate the frozen agents greedily on the same start-state distribution.`, 'The training budget and deployment action rule match the question.'],
        [R`Match transitions but score each agent under its own training exploration rate.`, 'Each rate changes the deployed behavior being measured.'])),

    L('l3', 2, 'Pair the runs before averaging', 'Estimate the mean policy difference and its standard error across matched seeds.',
      R`An evaluation episode tells you something about one trained policy. A training run tells you what happens after learning from one random initialization and data stream. To compare algorithms over training randomness, repeat entire runs. A <b>pair</b> contains both methods under one preassigned run seed and matched evaluation conditions.`,
      R`Test two shoe designs on each runner. Each runner provides one difference. Timing one runner’s many laps more precisely cannot tell you how the shoe effect varies between runners.`,
      R`For $n$ independently chosen run pairs, form $d_i=b_i-a_i$. The estimate is $\bar d=\sum_i d_i/n$. With $s_d^2=\sum_i(d_i-\bar d)^2/(n-1)$, the estimated standard error is $s_d/\sqrt n$. A paired $t$ interval uses $\bar d\pm t_{n-1,0.975}s_d/\sqrt n$ for a two-sided 95% interval under independent, normally distributed differences, and is an approximation otherwise. A paired bootstrap resamples whole pairs under a sampling model for the pairs. Very few pairs give limited information about the shape of the difference distribution.`,
      R`Three matched runs produce scores $A=(40,50,80)$ and $B=(43,51,82)$ on the same scale.`,
      [R`Subtract inside pairs to get $d=(3,1,2)$. The mean contrast is $2$.`,
       R`Center the differences to get $(1,-1,0)$. The sample variance is $(1+1+0)/(3-1)=1$.`,
       R`Divide $s_d=1$ by $\sqrt3$ to get a standard error of about $0.577$ score units.`,
       R`The observed differences are all positive, but with only three independent units a normal-theory 95% interval is $2\pm4.303\cdot0.577$, about $[-0.48,4.48]$.`],
      R`Hundreds of test episodes from one checkpoint can reduce measurement noise for that checkpoint. Using that episode count in the denominator for training-run uncertainty gives a misleadingly narrow interval. Pairing a common seed schedules matching runs, while different policies can still collect different rollouts.`,
      N(R`Four independent matched run pairs give differences $(-1,1,1,3)$. What is the paired standard error to two decimal places?`, Math.sqrt(2 / 3),
        R`Compute the sample standard deviation of the four differences, then divide by $\sqrt4$.`,
        R`The mean is $1$. The sum of squared deviations is $4+0+0+4=8$, so $s_d=\sqrt{8/3}$ and the standard error is $\sqrt{8/3}/2\approx0.82$.`,
        [Math.sqrt(8 / 3), R`You found the sample standard deviation. Divide it by $\sqrt4$.`],
        [Math.sqrt(0.5), R`Use the sample-variance divisor $n-1=3$ before dividing the standard deviation by $\sqrt4$.`])),

    L('l4', 2, 'Check what the logs can identify', 'Recognize support failure in off-policy evaluation.',
      R`<b>Off-policy evaluation</b> estimates how a target policy $\pi$ would perform using data from a different policy $\mu$, called the logging or behavior policy. In a one-step problem, a log row contains a context $X$, chosen action $A$, and observed reward $Y$. You only observe the reward for the chosen action.`,
      R`A cafeteria recorded sales on every Monday but served soup only on Fridays. To learn how people react to soup on Mondays, you need data that puts soup and Monday together or an extra assumption connecting the days.`,
      R`In a contextual bandit with the same context and conditional reward laws for logging and evaluation, <b>overlap</b> requires $\mu(a\mid x)>0$ for actions with $\pi(a\mid x)>0$ at almost every target context. With logged actions sampled by $\mu$ conditional on observed $X$, this lets a probability ratio change the action law. In a sequential problem, a target trajectory of positive probability must be possible under the logging law, including its initial-state distribution.`,
      R`A one-state log comes from always choosing A, which pays $1$. The target always chooses B. Rewards are known to lie in $[0,2]$.`,
      [R`The logs establish A’s reward. They include no example of B.`,
       R`World 1 pays $0$ for B. World 2 pays $2$ for B. Both worlds yield exactly the same logs under the behavior policy.`,
       R`The two worlds give target values of $0$ and $2$. Therefore the log distribution alone cannot tell you which target value is correct.`,
       R`Even an infinite log of these actions leaves the interval $[0,2]$ possible under the stated assumptions.`],
      R`A random action that is possible but very rare presents a different problem. Its reward may be identifiable in principle, while a finite log supplies too little evidence to estimate it accurately.`,
      C(R`Your target always chooses B. Logging chose B with probability zero. You collect more data under the exact same logging policy. What does this accomplish for B’s value?`,
        R`Can the logging policy ever put B into the dataset?`,
        R`It supplies no direct information about B. Target value requires a changed logging policy or additional assumptions.`, 0,
        [R`B’s reward remains unidentified from the logs alone.`, 'No logged row can contain B.'],
        [R`Enough additional rows eventually make the target value identifiable.`, 'Every new row still chooses A.'],
        [R`B’s empirical frequency of zero proves its reward is zero.`, 'Action frequency tells you what was chosen. Reward tells you what happened after a choice.'])),

    L('l5', 2, 'Reweight a log and measure concentration', 'Compute importance sampling, self-normalized importance sampling, and effective sample size.',
      R`With overlap, weight each observed reward by how much more or less often the target would take the logged action. This is <b>importance sampling</b> (IS). A few large weights can dominate the estimate, so inspect how concentrated the weighting is as well as the estimate itself.`,
      R`You surveyed two towns equally, but the final report represents a population that lives mostly in one town. Each response from that town gets more weight. If you have very few responses from it, the weighted result relies heavily on those people.`,
      R`Write $w_i=\pi(a_i\mid x_i)/\mu(a_i\mid x_i)$. Ordinary IS is $n^{-1}\sum_i w_i y_i$, unbiased under the overlap and logging assumptions with correct probabilities. Self-normalized IS is $\sum_i w_i y_i/\sum_i w_i$, usually biased in finite samples, and undefined at zero total weight. The weight-based <b>effective sample size</b> is $\operatorname{ESS}=(\sum_i w_i)^2/\sum_i w_i^2$, for positive total weight. Equal positive weights give $n$ and a single positive weight gives $1$. For a full trajectory multiply the successive action ratios when the environment and start distribution are shared. Products can make weights highly uneven over long horizons.`,
      R`In <code>python3 lab.py evaluation</code>, the uniform logger produced actions $(0,1,1,0)$ and rewards $(0,2,2,0)$. The target chooses action $1$ with probability $0.8$.`,
      [R`The weights are $(0.4,1.6,1.6,0.4)$ because each target probability is divided by $0.5$.`,
       R`The weighted rewards are $(0,3.2,3.2,0)$, so their sum is $6.4$.`,
       R`Ordinary IS divides by $4$. Self-normalized IS divides by $\sum_iw_i=4$ in this particular sample. Both give $1.6$.`,
       R`Squared weights sum to $5.44$. ESS is $16/5.44\approx2.94$, below the four logged rows.`],
      R`ESS summarizes concentration in the observed weights. It cannot detect every unsupported action, guarantee a small error bar, or act as an independent-run count. Clipping the largest weights changes the estimator and can trade variance for bias.`,
      N(R`Weights are $(1,1,4)$. What is the ESS?`, 2,
        R`Square the sum for the numerator. Sum the squared weights for the denominator.`,
        R`$\operatorname{ESS}=6^2/(1+1+16)=36/18=2$.`,
        [3, R`There are three rows, but unequal weights reduce ESS.`], [1, R`Squaring the sum in both places forces an incorrect answer of $1$.`])),

    L('l6', 3, 'Prove the doubly robust correction', 'Show when a one-step doubly robust estimate has zero bias.',
      R`A reward model can predict the mean reward for each action, including actions absent from a particular test sample. Importance weighting gives you a way to correct the model with observed outcomes. A <b>doubly robust</b> estimate adds an importance-weighted prediction residual to the model’s target-policy average.`,
      R`Estimate a basket’s weight from its contents, then use actual measurements to correct systematic errors. If the measurements overrepresent one type of basket, reweight the corrections.`,
      R`Let $q(x,a)=\mathbb E[Y\mid X=x,A=a]$, $\hat q$ be a reward estimate, and $\hat\mu$ a logging probability estimate. Treat both estimates as fixed for each evaluation sample by fitting on separate data, or use held-out folds. Assume overlap, the same context and reward laws, and $\hat\mu>0$ on target support. For one row the score is $$D=\sum_a\pi(a\mid X)\hat q(X,a)+\frac{\pi(A\mid X)}{\hat\mu(A\mid X)}(Y-\hat q(X,A)).$$ Average $D$ over rows. Conditional bias at $x$ is $$\sum_{a:\pi(a\mid x)>0}\pi(a\mid x)\left(1-\frac{\mu(a\mid x)}{\hat\mu(a\mid x)}\right)(\hat q(x,a)-q(x,a)).$$`,
      R`Derive the bias and check it on a bandit where $\pi(1)=0.8$, $\mu(1)=0.5$, and $q(0)=0$, $q(1)=2$. The model predicts $\hat q(0)=0$, $\hat q(1)=1$, and the true behavior probabilities are known.`,
      [R`At a fixed $x$, the first term in $D$ is constant. Condition the correction on $A=a$. The mean of its residual is $q(x,a)-\hat q(x,a)$.`,
       R`Average the correction over $A\sim\mu(\cdot\mid x)$. This gives $\sum_a \pi(a\mid x)\frac{\mu(a\mid x)}{\hat\mu(a\mid x)}(q(x,a)-\hat q(x,a))$ on target support.`,
       R`Add the model term and subtract the true target value $\sum_a\pi(a\mid x)q(x,a)$. Each remaining summand is the product in the bias formula. Correct $\hat\mu$ makes the first factor zero. Correct $\hat q$ makes the last factor zero.`,
       R`In the bandit, the direct model estimate is $0.8$. An action-1 row adds $1.6(2-1)=1.6$ and an action-0 row adds $0$. The expected correction is $0.5\cdot1.6=0.8$. The sum is the true target value $1.6$.`],
      R`The proof uses expectation over new evaluation data. A single score can be far from the truth. If both nuisance estimates are wrong, the bias can be nonzero. Unsupported rewards still require additional assumptions, and large weights can still inflate variance.`,
      C(R`Assume the stated overlap and data assumptions. The logging probability estimates are wrong, but the reward model is exactly correct. Why is the doubly robust score unbiased?`,
        R`Condition the weighted residual first on the context and action.`,
        R`With a correct reward model every conditional mean residual is zero. The direct weighted model mean already gives the target value.`, 1,
        [R`The incorrect weights sum to exactly one in every sample.`, 'The proof requires no such normalization, and the individual weights generally do not satisfy it.'],
        [R`The residual has mean zero conditional on each context and action.`, 'The weight is fixed given context and action, so its expected correction is also zero.'],
        [R`Correct predictions ensure each realized reward equals its conditional mean.`, 'Random rewards can deviate from their conditional mean even with a perfect model.'])),

    L('l7', 3, 'Treat unsupported actions with pessimism', 'Explain why a fitted critic can drive an offline policy toward unsupported actions.',
      R`<b>Offline RL</b> learns a policy from a fixed dataset without gathering new experience during training. A critic fits values for actions in the dataset. A max backup or policy improvement step may prefer an action whose prediction comes only from extrapolation. With no new interaction, an optimistic prediction can keep feeding subsequent backups.`,
      R`You have inspection reports for one bridge and a drawing of another bridge. An optimistic software estimate can send all trucks over the uninspected bridge. Repeatedly reading that same estimate provides no new load test.`,
      R`A simple pessimistic decision ranks actions by a lower estimate $\hat Q(s,a)-u(s,a)$, with $u$ larger where evidence is weak. A behavior constraint instead limits how far the learned policy can move away from supported actions. Conservative Q-Learning (CQL) is a fitted-Q approach. One discrete variant adds $\alpha\,\mathbb E_{s\sim\mathcal D}[\log\sum_a e^{Q(s,a)}-\mathbb E_{a\sim\mathcal D(\cdot\mid s)}Q(s,a)]$ to its squared Bellman error. The penalty’s gradient pushes against high estimates across actions while retaining a counterweight for observed ones. A generic penalty alone does not certify calibrated lower bounds.`,
      R`Every one-step episode in the dataset chooses A and earns $1$. A critic fits $\hat Q(A)=1$ and extrapolates $\hat Q(B)=6$. Try margins $u(A)=0.1$, $u(B)=6$.`,
      [R`Either $Q(B)=6$ or $Q(B)=-2$ can fit this dataset equally well because B does not appear in the fitted loss.`,
       R`An ordinary greedy improvement step picks B from the estimate $6>1$.`,
       R`The pessimistic scores are $0.9$ for A and $0$ for B. The pessimistic rule chooses A.`,
       R`If the true values were $Q(A)=1$ and $Q(B)=-2$, avoiding B would help. If B truly paid $6$, limited data would lead the pessimistic rule to pass up a good action.`],
      R`Offline training loss can be excellent even when policy value is poor. A held-out log with the same support can check prediction on common actions, while it still cannot establish the value of never-tried actions without extra assumptions.`,
      N(R`Use $\hat Q(A)=2$, $u(A)=0.5$, and $\hat Q(B)=5$. At what margin $u(B)$ do the pessimistic scores tie?`, 3.5,
        R`Set $5-u(B)$ equal to the lower score for A.`,
        R`$5-u(B)=2-0.5=1.5$, so $u(B)=3.5$.`,
        [3, R`That compares the raw critic estimates and omits A’s margin.`], [1.5, R`That is the common lower score. Solve $5-u(B)=1.5$ for the margin.`])),

    L('l8', 3, 'Count repeated opportunities for model error', 'Bound how one-step dynamics error can grow over a rollout.',
      R`A <b>model-based</b> policy uses a learned prediction of what happens next to simulate experience or plan actions. Once a simulated state drifts from a real one, the next prediction starts from that drifted state. A small average one-step error on logged inputs can hide much worse predictions along simulated paths.`,
      R`A maze route gives one instruction at each turn. If an early turn is wrong, later instructions may refer to hallways you never reach. Starting short practice segments at known landmarks gives fewer turns for errors to accumulate.`,
      R`For a fixed policy and a common initial state distribution, suppose true and learned next-state laws at any shared state-action pair have total variation distance at most $\varepsilon$. In a discrete state space, total variation is half the sum of absolute probability differences. You can couple two transitions, meaning draw them jointly with their original marginals, so they disagree with probability at most $\varepsilon$. While histories agree, share the policy’s action draw. The probability of a first disagreement by transition $H$ is at most $1-(1-\varepsilon)^H\le H\varepsilon$. With the same reward function bounded in $[0,1]$, a terminal reward’s expectation can differ by at most that probability. A sum of rewards can accrue error at every subsequent step.`,
      R`The real dynamics always stay in a good state. The model leaks to an absorbing bad state with probability $0.02$ on each transition while good. Terminal reward is $1$ in good and $0$ in bad.`,
      [R`A single model step is correct with probability $0.98$. The one-step total variation distance at good is $0.02$.`,
       R`After $H$ model steps the chance of never leaking is $(0.98)^H$. In the real system it is $1$.`,
       R`At $H=10$ the terminal expectation gap is $1-(0.98)^{10}\approx0.183$. The union bound gives $10\cdot0.02=0.20$.`,
       R`At $H=100$ the gap is about $0.867$. Branching shorter model rollouts from real data limits how long a simulated trajectory can drift before it restarts.`],
      R`The bound assumes a uniform error limit where real and model rollouts can meet. Average next-state error on familiar transitions does not establish it. Planning can amplify error by selecting actions that look best specifically because the model is wrong there.`,
      N(R`In the absorbing-leak example take $\varepsilon=0.1$ and $H=3$. What is the exact probability of disagreement by the third transition?`, 0.271,
        R`First compute the probability of staying good for all three steps.`, R`The probability of at least one leak is $1-0.9^3=0.271$.`,
        [0.3, R`That is the union bound. Subtract the all-good probability for the exact value.`], [0.729, R`That is the probability of no disagreement.`])),

    L('l9', 3, 'Keep the whole return distribution', 'Distinguish a mean value estimate from a distributional Bellman target.',
      R`A value function gives the expected return. <b>Distributional RL</b> models the probabilities of different returns. Even if two actions have the same mean, one may produce the same outcome every time and the other may swing between very good and very bad outcomes.`,
      R`One train takes 30 minutes every day. Another takes 10 minutes half the time and 50 minutes the other half. They tie by average travel time, but a traveler with a deadline needs both distributions.`,
      R`Let $Z^\pi(s,a)$ be a random discounted return. The distributional Bellman relation is $Z^\pi(s,a)\overset d=R+\gamma Z^\pi(S',A')$, with the next state and immediate reward drawn jointly from the environment and $A'$ drawn from $\pi(\cdot\mid S')$. Continuation is zero after termination. The equality is in distribution. Taking expectations gives the usual value relation $Q^\pi(s,a)=\mathbb E[Z^\pi(s,a)]$.`,
      R`A transition gives immediate reward $1$ and $\gamma=0.5$. Action A moves for sure to a continuation worth $2$. Action B moves with equal probability to a continuation worth $-4$ or $8$.`,
      [R`For A, transform the continuation into the single return $1+0.5(2)=2$.`,
       R`For B, transform each continuation separately. The two return values are $1+0.5(-4)=-1$ and $1+0.5(8)=5$, each with probability $0.5$.`,
       R`Both returns have mean $2$. Action A has probability $0$ of a negative return. Action B has probability $0.5$ of one.`,
       R`Replacing the continuation with its mean before applying the backup would discard exactly the difference that matters for downside risk.`],
      R`A distribution of returns includes randomness in the environment and the policy. It is a different object from uncertainty about the mean due to too little data. Learning a return distribution also leaves a choice of which functional, such as mean or tail average, to optimize.`,
      C(R`What does a standard expected-return critic preserve about these two actions?`,
        R`Apply expectation to the distributional target.`,
        R`Both actions have value $2$. A mean alone does not encode the probability of a loss.`, 2,
        [R`It ranks A higher because A has no negative outcome.`, 'This uses downside probability. An expected-return critic compares the means.'],
        [R`It gives B the value $5$ because that is its larger outcome.`, 'The expected return weights both outcomes by their probabilities.'],
        [R`It assigns both actions the same value.`, 'The means agree even though the distributions differ.'])),

    L('l10', 4, 'Average the lower tail', 'Compute lower-tail CVaR for a return distribution with a point mass at the cutoff.',
      R`If a policy’s worst outcomes matter, choose a statistic that measures them. Here $\operatorname{CVaR}_\alpha$ is the average return in the worst $\alpha$ fraction of outcomes, with $\alpha$ the <b>tail mass</b>. Larger values are preferable for returns. For losses, the corresponding convention averages the upper tail and smaller values are preferable.`,
      R`Sort 100 crates from lightest to heaviest. To summarize the lightest five crates, average those five. If crates six through ten tie with crate five, you still include a total of five crates in the tail.`,
      R`For a return $G$ with quantile $F_G^{-1}(u)=\inf\{g:F_G(g)\ge u\}$, use $$\operatorname{CVaR}_\alpha(G)=\frac1\alpha\int_0^\alpha F_G^{-1}(u)\,du,\qquad 0\lt\alpha\le1.$$ For a discrete distribution, sort returns from worst to best and take exactly $\alpha$ probability mass. Take a fractional share at the cutoff if needed. A fixed start-state CVaR objective generally cannot be optimized by inserting the same tail operator independently into every ordinary Bellman backup.`,
      R`A policy returns $-10$ with probability $0.1$, $0$ with probability $0.3$, and $5$ with probability $0.6$. Calculate its mean and lower-tail $\operatorname{CVaR}_{0.25}$.`,
      [R`Mean return is $(-10)(0.1)+(0)(0.3)+(5)(0.6)=2$.`,
       R`The tail includes all $0.1$ mass at $-10$. The remaining tail mass is $0.25-0.1=0.15$.`,
       R`Take $0.15$ of the mass at zero and none at $5$. The lower-tail average is $(-10\cdot0.1+0\cdot0.15)/0.25=-4$.`,
       R`A sure return of $1$ has a lower mean but a higher lower-tail average, $1>-4$. Which policy you prefer depends on the objective you declared.`],
      R`Averaging all returns at or below the cutoff quantile may consume more than $\alpha$ mass. Here that would include $0.4$ mass and would give $-2.5$, which is a different statistic.`,
      N(R`For the same return distribution, what is $\operatorname{CVaR}_{0.2}$?`, -5,
        R`Use the entire mass at $-10$ and only enough mass at zero to reach $0.2$.`,
        R`The tail average is $(-10\cdot0.1+0\cdot0.1)/0.2=-5$.`,
        [-2.5, R`That includes all $0.3$ probability at zero instead of just $0.1$.`], [-10, R`That uses only the worst value and ignores the remaining $0.1$ tail mass.`])),

    L('l11', 4, 'Cross the method and reward choices', 'Design a controlled capstone that estimates method, verifier, and interaction effects.',
      R`A method comparison changes the update rule. A reward <b>ablation</b> changes one component of the training signal. Cross the two choices to learn whether the method contrast changes when the reward changes. Use <code>python3 lab.py language</code> for the single-seed comparison and <code>python3 lab.py evaluation</code> for the eight-seed comparison under the full verifier.`,
      R`Test two ovens with two recipes. Switching ovens and recipes at the same time tells you how those combinations compare. Baking all four combinations lets you see whether one oven’s advantage depends on the recipe.`,
      R`Use simplified token-ratio GRPO and length-normalized sequence-ratio GSPO, each with the full and partial verifiers. In every cell, train with 64 groups of 8 two-token completions, 4 optimizer passes per group, clip width $0.2$, and the same zero logits at initialization. Each run samples 512 completions, or 1,024 tokens. Record exact success as the primary metric and partial success and the fraction of mixed-reward groups as diagnostics. Compute each contrast inside seed before summarizing across seeds. The interaction is the GSPO-minus-GRPO contrast under the partial verifier minus that contrast under the full verifier.`,
      R`The lab prints token ratios $2$ and $0.5$, then compares methods under a common full verifier. Build the four-cell experiment in the practice set.`,
      [R`Check the mechanism. With advantage $+1$, token clipping contributes $(1.2+0.5)/2=0.85$. The sequence ratio is $\sqrt{2\cdot 0.5}=1$, giving contribution $1$. This shows how the rules process identical token changes differently.`,
       R`Run the two full-verifier cells for the same eight seeds. The lab’s mean exact-success contrast is $0.01325$ with paired standard error $0.00118$. Here $0.01325$ means about $1.33$ percentage points.`,
       R`For seed 2, compare GRPO with full and partial verifiers. Full success changes from about $0.961$ to $0.454$, while partial success changes from about $0.978$ to $0.982$. Seed 2 is one example. Repeat the reward contrast across the paired seeds.`,
       R`Complete the fourth cell by running GSPO under the partial verifier. Use the same scoring for all cells. Then compare the two method contrasts and attach uncertainty to the within-seed differences.`,
       R`Check the training signal. Under the partial verifier the first gradient step of each fresh group has zero expected contribution to the second-token logits in this toy setup. Given the sampled first tokens, the group advantages are independent of the second-token draws. The finite, reused group can still move those logits through sampling noise and ratio clipping.`],
      R`The lab has fixed-length binary responses, one shared clip width, outcome-only rewards, no reference KL, and no held-out prompts. Its result applies to these simplified objectives and toy task. An experiment meant to generalize would need a separate test distribution and compute-matched measurements if compute efficiency is the claim.`,
      C(R`Which contrast estimates whether the GSPO advantage changes under the partial verifier?`,
        R`Compute a method contrast at each verifier level, keeping each seed intact.`,
        R`Subtract $(\mathrm{GSPO}_F-\mathrm{GRPO}_F)$ from $(\mathrm{GSPO}_P-\mathrm{GRPO}_P)$ within each seed, then summarize those interaction contrasts.`, 2,
        [R`$\mathrm{GSPO}_P-\mathrm{GRPO}_F$.`, 'This changes both factors in one subtraction.'],
        [R`$\mathrm{GSPO}_P-\mathrm{GSPO}_F$.`, 'This is the verifier contrast for GSPO, which could be large even if the method advantage stays constant.'],
        [R`$(\mathrm{GSPO}_P-\mathrm{GRPO}_P)-(\mathrm{GSPO}_F-\mathrm{GRPO}_F)$.`, 'This compares method differences at fixed reward, then takes their difference.']),
      ['sequence', 'Set the token ratios to 2 and 0.5. Change the advantage sign and compare token and sequence contributions.', {}])
  ],
  practice: [
    [1, R`Prompt $x=1$ has response probabilities $P(00)=0.1$, $P(01)=0.2$, $P(10)=0.3$, $P(11)=0.4$. Compute exact success, partial success, and the gap. Say whether exhaustive evaluation on this same prompt tests generalization to new prompts.`,
      R`The target response is $10$. List the responses accepted by each verifier before summing their probabilities.`,
      R`Full success is $P(10)=0.3$. Partial success is $P(10)+P(11)=0.7$. The gap is $0.4$, exactly the probability of passing the partial verifier while failing the full one. Exhaustive evaluation measures expected success for this prompt. Generalization to new prompts requires evaluating on prompts outside the development set.`],

    [1, R`You want to compare two agents at 50,000 environment transitions, one trained with $\epsilon=0.1$ and one with $\epsilon=0.3$. You will deploy greedy policies on starts drawn from a known distribution. The original report compares each run’s best training episode. Write a replacement protocol.`,
      R`The checkpoint selection and the action rule affect which behavior the final number measures.`,
      R`Preassign multiple independent run seeds and train both settings under each seed to the same 50,000-transition cap. Freeze the final checkpoints. Evaluate both with a common greedy rule and tie-break on the same preassigned start cases drawn from the deployment distribution. Aggregate returns within each run, then report the paired run differences, their mean and uncertainty. Keep evaluation tasks outside model selection when they serve as a holdout. Report wall time separately if comparing cost. The best training episode is a selected maximum under training exploration, so it answers a different question.`],

    [2, R`Across four matched seeds, method A scores $(10,20,30,40)$ and B scores $(12,19,31,42)$. Compute the paired mean and standard error. Use $t_{3,0.975}=3.182$ for a 95% interval and explain what it says.`,
      R`The similar run-to-run swings in A and B mostly disappear after subtraction. Take the standard deviation after pairing.`,
      R`The differences are $(2,-1,1,2)$, with mean $1$. The squared deviations add to $1+4+0+1=6$. The sample variance is $6/3=2$, so the standard error is $\sqrt2/2\approx0.707$. The normal-theory paired interval is about $1\pm2.25$, or $[-1.25,3.25]$. It includes zero and effect sizes on either side. Four pairs give little evidence about the normality assumption and limited precision for a directional conclusion.`],

    [2, R`A known uniform logger on two actions gives rows $(0,0),(0,0),(0,0),(1,2)$, with each row written as (action, reward). The target probability of action $1$ is $0.8$. Compute ordinary IS, self-normalized IS, and ESS.`,
      R`Reuse the lab weights $0.4$ and $1.6$, but first recalculate their sum for this sample.`,
      R`The weights are $(0.4,0.4,0.4,1.6)$. The weighted reward sum is $3.2$. Ordinary IS gives $3.2/4=0.8$. Total weight is $2.8$, giving self-normalized IS $3.2/2.8=8/7\approx1.14$. The sum of squared weights is $3\cdot0.4^2+1.6^2=3.04$. ESS is $2.8^2/3.04=49/19\approx2.58$. In this bandit both sample estimates miss the true $1.6$ because action $1$ appeared once by chance.`],

    [2, R`A two-decision task has target action probabilities $\pi(R)=1$ at both decisions. The logger chooses $R$ with probability $0.5$ at the start, then always chooses $L$ after the first $R$. Every logged episode pays zero. Give two possible target values consistent with these logs for a terminal reward in $[0,1]$ and explain the role of the trajectory ratio.`,
      R`Follow the target all the way to the second action. Can the logger ever finish the target path?`,
      R`In one environment give terminal reward $0$ everywhere. In another give reward $1$ only on the action sequence $(R,R)$. Both match every possible log since the logger never produces $(R,R)$. The target values are $0$ and $1$. The target path probability is $1$, while the logging path probability is $0.5\cdot0=0$. Its density ratio is undefined and there is no recorded outcome to weight. All actually logged paths receive weight zero under the deterministic target, so self-normalization is undefined as well.`],

    [3, R`A one-context bandit has $\mu(1)=0.5$, $\pi(1)=0.8$, $q(1)=2$, $q(0)=0$. Take $\hat q(1)=1$, $\hat q(0)=0$, $\hat\mu(1)=0.4$ and $\hat\mu(0)=0.6$. Compute the expected doubly robust estimate and its bias. Then change just $\hat q(1)$ to $2$ and repeat.`,
      R`The model term is $0.8\hat q(1)$. Only action $1$ has a nonzero mean residual in the first setup.`,
      R`With $\hat q(1)=1$, the model term is $0.8$. Action $1$ receives weight $0.8/0.4=2$ and its residual mean is $2-1=1$. This action occurs with probability $0.5$, so the expected correction is $1$. The estimate has expectation $1.8$, and the true value is $0.8\cdot2=1.6$, for bias $0.2$. Equivalently, the action-1 bias term is $0.8(1-0.5/0.4)(1-2)=0.2$. With $\hat q(1)=2$, the model term is $1.6$ and both conditional residual means are zero. The expectation is $1.6$ and bias is zero despite the incorrect propensity estimate.`],

    [3, R`Every one-step row at a state logs action A and earns $1$. For critic values $Q_A,Q_B$, minimize $(Q_A-1)^2+\alpha[\log(e^{Q_A}+e^{Q_B})-Q_A]$ with $\alpha>0$. Holding $Q_A$ fixed, derive the derivative in $Q_B$. Does the unconstrained objective establish a finite value for B?`,
      R`Only the log-sum-exp term depends on $Q_B$. Look at its limit as $Q_B$ decreases without bound.`,
      R`The derivative is $\alpha e^{Q_B}/(e^{Q_A}+e^{Q_B})$, strictly positive at every finite pair of critic values. Decreasing $Q_B$ lowers the objective while leaving the observed-data error unchanged. As $Q_B$ tends to $-\infty$, the penalty tends to zero. Setting $Q_A=1$ makes the squared error zero, so the infimum is zero and no finite pair attains it. This toy objective illustrates the direction of the pressure on an unsupported action. A finite lower bound on its true reward would have to come from information beyond these logged rows.`],

    [3, R`In the absorbing-leak example with per-step error $\varepsilon=0.1$, score reward $1$ after each transition if still in good and $0$ otherwise. Discount with $\gamma=0.9$ for three transitions, with first reward weighted by 1. Compute the true-model return expectation gap and bound it with a union bound at each transition.`,
      R`At transition $t$ the survival probability is $0.9^t$. The probability of at least one error is at most $0.1t$.`,
      R`The true expected return is $1+0.9+0.81=2.71$. The model expected return is $0.9+0.9(0.81)+0.81(0.729)=2.21949$. Their difference is $0.49051$, equivalently $0.1+0.9(0.19)+0.81(0.271)$. Using a separate union bound at each step gives an upper bound of $0.1+0.9(0.2)+0.81(0.3)=0.523$. The extra gap relative to the final failure probability comes from potentially losing rewards on multiple transitions.`],

    [4, R`Policy A returns $1$ every time. Policy B returns $-6$ with probability $0.1$, $0$ with probability $0.2$, and $4$ with probability $0.7$. Find the tail mass $\alpha\in(0,1]$ where their lower-tail CVaRs tie. Which policy wins on each side, and which has larger mean?`,
      R`Integrate B’s sorted returns over three intervals split at $0.1$ and $0.3$. Compare its tail average with $1$.`,
      R`A’s tail average is $1$ for every $\alpha$. B’s is $-6$ for $0\lt\alpha\le0.1$, and $-0.6/\alpha$ for $0.1\lt\alpha\le0.3$. Both pieces are below $1$. For $\alpha>0.3$, add $4(\alpha-0.3)$ to the lower-tail integral $-0.6$. Dividing by $\alpha$ gives $4-1.8/\alpha$. This increases strictly and equals $1$ at $\alpha=0.6$. A wins below $0.6$, and B wins above it. B’s mean is $-0.6+2.8=2.2$, above A’s mean of $1$. At $\alpha=1$, CVaR agrees with the mean, which checks the last piece.`],

    [4, R`<b>Capstone.</b> Reproduce the two-by-two lab experiment. Freeze seeds 0 through 7, algorithms and budgets before collecting results. Work in the folder with <code>lab.py</code>. Run <code>python3 lab.py language</code> and <code>python3 lab.py evaluation</code>, then call <code>language_experiment(method, seed, proxy)</code> for all four cells. Report exact success, partial success, and mixed-group fraction for each cell. Give paired means and approximate 95% intervals for (a) method effects under each verifier, (b) the exact-success change from dropping the second-token check within each method, and (c) their interaction. Explain the effect of the reward change using a score-function argument at the behavior policy. Describe the scope of your conclusions.`,
      R`Each run returns three numbers in the order exact success, partial success, and mixed-group fraction. Save all three before aggregating. Every contrast is a list of eight within-seed differences. At a fresh rollout, condition on all sampled first tokens and inspect the conditional expectation of $b-p$ for a second token drawn from a Bernoulli policy with success probability $p$.`,
      R`Open Python from the workbook directory and paste the following code. It uses each matched seed as one independent observation. The $t$ critical value uses seven degrees of freedom, so these are approximate marginal intervals on eight pairs. The toy setup enumerates every possible response to compute exact success.
<pre class="code"><code>from math import sqrt
from statistics import mean, stdev
from lab import language_experiment

seeds = range(8)
cells = {
    (method, proxy): [language_experiment(method, seed, proxy) for seed in seeds]
    for method in ("grpo", "gspo") for proxy in (False, True)
}

def differences(left, right, metric=0):
    return [a[metric] - b[metric] for a, b in zip(cells[left], cells[right])]

def report(label, values):
    center = mean(values)
    half = 2.3646 * stdev(values) / sqrt(len(values))
    print(label, tuple(round(x, 5) for x in (center, center - half, center + half)))

for key, rows in cells.items():
    print(key, tuple(round(mean(col), 5) for col in zip(*rows)))

full = differences(("gspo", False), ("grpo", False))
partial = differences(("gspo", True), ("grpo", True))
report("method effect with full verifier", full)
report("method effect with partial verifier", partial)
for method in ("grpo", "gspo"):
    report(method + " exact ablation", differences((method, True), (method, False)))
    report(method + " partial-score ablation", differences((method, True), (method, False), 1))
report("interaction", [p - f for p, f in zip(partial, full)])</code></pre>
<table class="t">
  <thead><tr><th>Method</th><th>Training verifier</th><th>Exact success</th><th>Partial success</th><th>Mixed groups</th></tr></thead>
  <tbody>
    <tr><td>GRPO</td><td>Full</td><td>0.96634</td><td>0.98324</td><td>0.58398</td></tr>
    <tr><td>GRPO</td><td>Partial</td><td>0.53081</td><td>0.98418</td><td>0.38672</td></tr>
    <tr><td>GSPO</td><td>Full</td><td>0.97959</td><td>0.98930</td><td>0.47656</td></tr>
    <tr><td>GSPO</td><td>Partial</td><td>0.53306</td><td>0.99068</td><td>0.29883</td></tr>
  </tbody>
</table>
<ul>
  <li>Full-verifier method contrast $\mathrm{GSPO}-\mathrm{GRPO}$ is $0.01325$ with interval $[0.01045,0.01604]$. Under the partial verifier the contrast is $0.00225$ with interval $[-0.02557,0.03007]$.</li>
  <li>Exact-success changes, partial verifier minus full, are $-0.43553$ for GRPO with interval $[-0.49644,-0.37463]$ and $-0.44653$ for GSPO with interval $[-0.50135,-0.39171]$. Partial success barely moves. Its paired changes are about $0.00094$ and $0.00138$, respectively.</li>
  <li>The interaction is $-0.01100$ with interval $[-0.04007,0.01808]$. The apparent reduction in the method advantage is imprecise. It is the interaction interval that directly compares method effects across verifiers.</li>
</ul>
For the first optimizer step at each fresh behavior policy, token and sequence ratios start at $1$, inside the clipping range. Conditional on the whole vector of sampled first tokens, all partial rewards and group advantages are fixed. A second-position Bernoulli logit with probability $p$ has score $b-p$. Its expectation given the first tokens is zero under the behavior policy. Thus the expected second-position gradient contribution is zero at that initial step, for either objective, including the deterministic length factor in GSPO. A finite group can have a nonzero sample gradient. Later passes reuse the same group and clip ratios that now depend on second tokens, so this first-step argument does not establish zero expected movement for the full training procedure.<br><br>
Under the full verifier only a response with both tokens correct gets reward $1$. Under the partial verifier a first-token match can do just as well when its second token is wrong. This accounts for high partial success and low exact success across the two partial-training cells. Mixed-group fraction measures the presence of a relative reward signal. It also depends on how quickly the training reward saturates. The evidence is about this binary two-token task and matched sample-and-update budgets. New prompt distributions, response lengths, compute regimes, and full language-model implementations need their own controlled tests.`]
  ]
});
}
