# Reinforcement Learning, from first move to a research experiment

This workbook is based on the five Module 07 notes. It teaches every derivation and lab prerequisite at the point where it is used. Try the first chapter even if you have never built an agent. The lessons introduce the math through numerical examples before asking you to reason about guarantees or debug a training run.

| Chapter | What you can do at the end | Module 07 material |
|---|---|---|
| 1. Agents and rewards | Reproduce a trajectory, compute discounted return, and design a reward that pays for the intended behavior. | 07.01 |
| 2. Planning and tabular learning | Use Bellman backups as an oracle, then distinguish planning from learning from sampled data. | Bridge from 07.01 to 07.03 |
| 3. Deep Q-learning | Trace one replay update and explain the role of the target network, terminal mask and chosen-action output. | 07.03 |
| 4. Policy gradients and actor–critic | Derive REINFORCE and policy gradient baselines, then build advantage estimates. | 07.02, prerequisites for 07.04 |
| 5. PPO and continuous control | Calculate both sides of the clipped objective and audit a batch with stale policy data. | 07.04 |
| 6. Reinforcement learning for language models | Trace prompt and completion tokens through a rollout, verifier, old-policy ratio and reference-policy penalty. | 07.04–07.05 |
| 7. GRPO and GSPO | Implement token and sequence ratios, handle zero reward spread, and test how length or clipping changes the update. | 07.05 |
| 8. Research practice | Analyze exploration failures, offline evaluation, model error, and the uncertainty of comparisons across seeds. | Extends all five notes |

## Use the lab

Use **Lab** in the workbook header to download `lab.py`. With Python 3 installed, run `python3 lab.py` from the download directory. To run only one section, append one of `corridor`, `tabular`, `dqn`, `policy`, `ppo`, `language`, or `evaluation`. All data is generated in the file. The script trains small neural and tabular agents, and it labels simplified examples explicitly.

Before running each section, predict one output. At the Extreme level, change one assumption, write down what should change, check it on a small fixture, then run a multi-seed experiment. A useful report gives the measurement protocol, uncertainty and one case where the explanation would fail.

### Check your lab run

| Section | Reference result | A change to investigate |
|---|---|---|
| `corridor` | Direct and detour returns are 2.15 and −0.1585 at γ = 0.9. With γ = 1 they are 3 and 1. | Give all steps reward +1 and compare reaching the goal quickly with wandering. |
| `tabular` | Value iteration gives [2.15, 3.5, 5, 0]. The greedy policies learned by SARSA and Q-learning both go right. | Raise the exploration probability. Compare the estimates under the two update rules. |
| `dqn` | The fixture’s targets are [4.6, 1]. The neural agent learns 0 → 1 → 2 → 3 for the supplied seed. | Drop the bootstrap at an external time limit. Construct a test transition that exposes the error. |
| `policy` | Baselines 0 and 3 produce updated right probabilities 0.5498 and 0.4750 for the same recorded action. | Enumerate the possible actions and compare expected gradient and variance under different baselines. |
| `ppo` | At ratios 0.5, 1 and 1.5, advantage +2 gives [1, 2, 2.4] and advantage −2 gives [−1.6, −2, −3]. | Compare one optimization epoch per batch with several. Keep rollout frequency fixed. |
| `language` | Ratios [2, 0.5] give a sequence ratio of 1. With advantage +1, token and sequence objectives give 0.85 and 1. | Train with the partial verifier, then score full correctness separately. |
| `evaluation` | Ordinary and self-normalized importance sampling give 1.6 on the balanced fixture, with effective sample size about 2.941. | Add a high-weight observation and report how the estimator and effective sample size change. |

## Optional primary sources

Use these for traceability. The exercises include the needed definitions and worked solutions.

- [Gymnasium environment API](https://gymnasium.farama.org/api/env/) and [Handling Time Limits](https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/) for the two stop flags.
- [Human-level control through deep reinforcement learning](https://storage.googleapis.com/deepmind-media/dqn/DQNNaturePaper.pdf) for DQN replay and target networks.
- [Generalized Advantage Estimation](https://arxiv.org/abs/1506.02438) and [Proximal Policy Optimization](https://arxiv.org/abs/1707.06347) for actor–critic advantages and policy clipping.
- [DeepSeekMath, section 4.1](https://arxiv.org/html/2402.03300v3#S4.SS1) and [Group Sequence Policy Optimization, section 4](https://arxiv.org/html/2507.18071v2#S4) for the two LLM objectives and their experimental context.
- [Q-learning](https://www.gatsby.ucl.ac.uk/~dayan/papers/wd92.html) for tabular convergence, [Deep Reinforcement Learning That Matters](https://arxiv.org/abs/1709.06560) for evaluation across runs, and [Doubly Robust Off-policy Value Evaluation](https://proceedings.mlr.press/v48/jiang16.html) for evaluation from logged behavior.
- [Conservative Q-Learning](https://arxiv.org/abs/2006.04779), [Model-Based Policy Optimization](https://arxiv.org/abs/1906.08253), and [A Distributional Perspective on RL](https://proceedings.mlr.press/v70/bellemare17a.html) for the research chapter’s offline, model-based, and distributional extensions.
