"""Self-contained Module 07 lab. Run: python3 lab.py [section].

The corridor and reward fixtures reproduce the workbook arithmetic. The learners
use small models so you can trace every state and parameter without dependencies.
"""

from collections import deque
from dataclasses import dataclass
from math import exp, fsum, log, log1p, sqrt, tanh
from random import Random
from statistics import mean, pstdev, stdev
from sys import argv


ACTIONS = (-1, 1)
GAMMA = 0.9
GOAL = 3
TIME_LIMIT = 12


@dataclass(frozen=True)
class Transition:
    state: int
    action: int
    reward: float
    next_state: int
    terminated: bool
    truncated: bool


def step(state, action, time=0, limit=TIME_LIMIT):
    """Action is an index: 0 means left and 1 means right."""
    if not 0 <= state < GOAL or action not in (0, 1):
        raise ValueError("Choose an action index 0 or 1 from a nonterminal state.")
    following = max(0, min(GOAL, state + ACTIONS[action]))
    terminated = following == GOAL
    return Transition(state, action, 5 if terminated else -1, following, terminated,
                      not terminated and time + 1 >= limit)


def play(policy, limit=TIME_LIMIT):
    state, rows = 0, []
    for time in range(limit):
        row = step(state, policy(state), time, limit)
        rows.append(row)
        if row.terminated or row.truncated:
            break
        state = row.next_state
    return rows


def returns(rewards, gamma=GAMMA):
    remaining = 0.0
    result = []
    for reward in reversed(rewards):
        remaining = reward + gamma * remaining
        result.append(remaining)
    return result[::-1]


def sigmoid(theta):
    if theta >= 0:
        return 1 / (1 + exp(-theta))
    mass = exp(theta)
    return mass / (1 + mass)


def log_prob(theta, action):
    # Stable Bernoulli log probability for a recorded bit.
    signed = theta if action == 1 else -theta
    return min(0.0, signed) - log1p(exp(-abs(signed)))


def choose(theta, rng):
    return int(rng.random() < sigmoid(theta))


def greedy(values):
    return max(range(len(values)), key=values.__getitem__)


def corridor_lab():
    print("\n1. Corridor and discounts")
    for actions in ([1, 1, 1], [1, 0, 1, 1, 1]):
        action_stream = iter(actions)
        rows = play(lambda _: next(action_stream), limit=len(actions))
        rewards = [row.reward for row in rows]
        print("states:", [0] + [row.next_state for row in rows], "rewards:", rewards,
              "γ=0.9:", round(returns(rewards)[0], 4), "γ=1:", returns(rewards, 1)[0])
    timeout = step(0, 0, time=TIME_LIMIT - 1)
    print("wall bump at time limit:", timeout)

    # Same seeded stream for a reward-mean bandit comparison.
    for epsilon in (0, 0.2, 1):
        rng = Random(7)
        estimates, counts = [0.0, 0.0], [0, 0]
        for _ in range(200):
            action = rng.randrange(2) if rng.random() < epsilon else greedy(estimates)
            reward = int(rng.random() < (0.2, 0.8)[action])
            counts[action] += 1
            estimates[action] += (reward - estimates[action]) / counts[action]
        print("epsilon", epsilon, "bandit counts:", counts, "reward means:", [round(x, 3) for x in estimates])


def target(reward, terminated, next_value, gamma=GAMMA):
    return reward if terminated else reward + gamma * next_value


def value_iteration():
    values = [0.0] * (GOAL + 1)
    while True:
        fresh = [
            max(target(row.reward, row.terminated, values[row.next_state])
                for row in (step(state, 0), step(state, 1)))
            for state in range(GOAL)
        ] + [0.0]
        if max(abs(v - w) for v, w in zip(fresh, values)) < 1e-10:
            return fresh
        values = fresh


def train_table(seed, method, episodes=300):
    rng = Random(seed)
    q = [[0.0, 0.0] for _ in range(GOAL + 1)]

    def behavior(state):
        return rng.randrange(2) if rng.random() < 0.2 else greedy(q[state])

    for _ in range(episodes):
        state, action = 0, behavior(0)
        for time in range(TIME_LIMIT):
            row = step(state, action, time)
            following = behavior(row.next_state) if not row.terminated else 0
            next_value = q[row.next_state][following] if method == "sarsa" else max(q[row.next_state])
            y = target(row.reward, row.terminated, next_value)
            q[state][action] += 0.15 * (y - q[state][action])
            if row.terminated or row.truncated:
                break
            state, action = row.next_state, following
    return q


def tabular_lab():
    print("\n2. Tabular planning and learning")
    print("Value-iteration oracle:", [round(value, 3) for value in value_iteration()])
    for method in ("sarsa", "q"):
        q = train_table(3, method)
        print(method, "greedy actions:", [ACTIONS[greedy(row)] for row in q[:GOAL]],
              "greedy values:", [round(max(row), 3) for row in q[:GOAL]])


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


class TinyQ:
    """One hidden layer with manual semi-gradient backpropagation."""

    def __init__(self, rng, width=8):
        self.encoder = [[rng.uniform(-0.6, 0.6) for _ in range(width)] for _ in range(GOAL + 1)]
        self.head = [[rng.uniform(-0.3, 0.3) for _ in range(width)] for _ in ACTIONS]
        self.bias = [0.0, 0.0]

    def values(self, state):
        features = list(map(tanh, self.encoder[state]))
        return [dot(weights, features) + bias for weights, bias in zip(self.head, self.bias)]

    def update(self, batch, frozen, rate=0.04):
        width = len(self.head[0])
        encoder_grad = [[0.0] * width for _ in self.encoder]
        head_grad = [[0.0] * width for _ in self.head]
        bias_grad = [0.0, 0.0]
        for row in batch:
            state, action = row.state, row.action
            features = list(map(tanh, self.encoder[state]))
            prediction = dot(features, self.head[action]) + self.bias[action]
            y = target(row.reward, row.terminated, max(frozen.values(row.next_state)))
            # Derivative of smooth L1 (Huber threshold one) w.r.t. prediction.
            delta = max(-1, min(1, prediction - y)) / len(batch)
            bias_grad[action] += delta
            for i, feature in enumerate(features):
                head_grad[action][i] += delta * feature
                encoder_grad[state][i] += delta * self.head[action][i] * (1 - feature * feature)
        for parameters, gradients in ((self.encoder, encoder_grad), (self.head, head_grad)):
            for row, gradient in zip(parameters, gradients):
                for i, change in enumerate(gradient):
                    row[i] -= rate * change
        for i, change in enumerate(bias_grad):
            self.bias[i] -= rate * change


def dqn_lab():
    from copy import deepcopy

    print("\n3. DQN and replay")
    for flags in ((False, True), (True, True)):
        labels = [target(1, terminal, 4) for terminal in flags]
        estimates = [2, 0]
        updated = [p - 0.1 * max(-1, min(1, p - y)) / len(labels) for p, y in zip(estimates, labels)]
        print("terminal flags:", flags, "targets:", labels, "selected values after one Huber step:", updated)

    rng = Random(11)
    online = TinyQ(rng)
    frozen = deepcopy(online)
    buffer = deque(maxlen=512)
    updates = 0
    for episode in range(180):
        epsilon = max(0.1, 1 - episode / 100)

        def policy(state):
            return rng.randrange(2) if rng.random() < epsilon else greedy(online.values(state))

        for row in play(policy):
            buffer.append(row)
            if len(buffer) >= 16:
                online.update(rng.sample(list(buffer), k=16), frozen)
                updates += 1
                if updates % 30 == 0:
                    frozen = deepcopy(online)
    result = play(lambda state: greedy(online.values(state)))
    print("replay updates:", updates, "greedy states:", [0] + [row.next_state for row in result],
          "greedy return:", round(returns([row.reward for row in result])[0], 3))


def gae(rows, values, gamma=GAMMA, lam=0.8):
    advantages, upcoming = [], 0.0
    for row in reversed(rows):
        residual = target(row.reward, row.terminated, values[row.next_state], gamma) - values[row.state]
        # A final observation at a time limit can bootstrap the TD residual.
        # The trace may not run into a different episode.
        continues = not (row.terminated or row.truncated)
        upcoming = residual + gamma * lam * continues * upcoming
        advantages.append(upcoming)
    return advantages[::-1]


def policy_lab():
    print("\n4. REINFORCE and GAE")
    for baseline in (0, 3):
        gradient = -(2 - baseline) * (1 - 0.5)
        print("baseline:", baseline, "loss gradient:", gradient,
              "next right probability:", round(sigmoid(-0.2 * gradient), 4))
    rows = play(lambda _: 1)
    print("GAE at exact right-policy values:", [round(a, 6) for a in gae(rows, value_iteration())])
    rng = Random(17)
    weights = [0.0] * GOAL
    baseline = [0.0] * GOAL
    for _ in range(240):
        rows = play(lambda state: choose(weights[state], rng))
        gradients = [0.0] * GOAL
        # Treat the collection horizon as the end of this lab's finite objective.
        # Baseline is fixed across the episode's policy calculation.
        baseline_updates = []
        for t, (row, reward_to_go) in enumerate(zip(rows, returns([r.reward for r in rows]))):
            state = row.state
            advantage = reward_to_go - baseline[state]
            gradients[state] += GAMMA**t * advantage * (row.action - sigmoid(weights[state]))
            baseline_updates.append((state, advantage))
        for state, gradient in enumerate(gradients):
            weights[state] += 0.08 * gradient
        for state, error in baseline_updates:
            baseline[state] += 0.05 * error
    print("learned right probabilities:", [round(sigmoid(x), 4) for x in weights])


def clip_ratio(ratio, epsilon=0.2):
    return min(1 + epsilon, max(1 - epsilon, ratio))


def clipped_term(ratio, advantage, epsilon=0.2):
    return min(ratio * advantage, clip_ratio(ratio, epsilon) * advantage)


def clip_log_gradient(ratio, advantage, epsilon=0.2):
    """Slope d L_clip/d log(ratio) away from the clip boundaries."""
    if (advantage > 0 and ratio > 1 + epsilon) or (advantage < 0 and ratio < 1 - epsilon):
        return 0.0
    return ratio * advantage


def bernoulli_kl(old, current):
    """Exact forward KL from the rollout policy to the current one."""
    p = sigmoid(old)
    return sum(weight * (log_prob(old, action) - log_prob(current, action))
               for action, weight in enumerate((1 - p, p)))


def ppo_corridor(seed):
    rng = Random(seed)
    actor, critic = [0.0] * GOAL, [0.0] * (GOAL + 1)
    diagnostics = (0.0, 0.0)
    for _ in range(40):
        old_actor, old_critic = actor[:], critic[:]
        batch = []
        for _ in range(16):
            path = play(lambda state: choose(old_actor[state], rng))
            for row, advantage in zip(path, gae(path, old_critic)):
                batch.append((row, advantage, log_prob(old_actor[row.state], row.action),
                              old_critic[row.state] + advantage))
        # Keep the rollout snapshot and targets fixed for each inner update.
        for _ in range(4):
            policy_gradient, value_gradient = [0.0] * GOAL, [0.0] * GOAL
            ratios = []
            for row, advantage, old_log, value_target in batch:
                state, action = row.state, row.action
                ratio = exp(log_prob(actor[state], action) - old_log)
                ratios.append(ratio)
                policy_gradient[state] += clip_log_gradient(ratio, advantage) * (action - sigmoid(actor[state]))
                value_gradient[state] += critic[state] - value_target
            kl = mean(bernoulli_kl(old_actor[row.state], actor[row.state]) for row, *_ in batch)
            fraction = mean(abs(r - 1) > 0.2 for r in ratios)
            diagnostics = kl, fraction
            if kl > 0.02:
                break
            for state in range(GOAL):
                actor[state] += 0.25 * policy_gradient[state] / len(batch)
                critic[state] -= 0.35 * value_gradient[state] / len(batch)
    return [sigmoid(x) for x in actor], critic, diagnostics


def ppo_lab():
    print("\n5. PPO policy terms and sampled updates")
    for advantage in (2, -2):
        print("advantage", advantage, [clipped_term(r, advantage) for r in (0.5, 1.0, 1.5)])
    print("epsilon 0.1, ratio 1.5, advantage +2:", clipped_term(1.5, 2, 0.1))

    rng = Random(19)
    theta = 0.0
    for _ in range(24):
        old = theta
        expected_reward = 2 * sigmoid(old)  # Known critic for this bandit.
        actions = [choose(old, rng) for _ in range(32)]
        batch = [(a, log_prob(old, a), 2 * a - expected_reward) for a in actions]
        for _ in range(4):
            score = 0.0
            for action, old_log, advantage in batch:
                ratio = exp(log_prob(theta, action) - old_log)
                score += clip_log_gradient(ratio, advantage) * (action - sigmoid(theta))
            theta += 0.2 * score / len(batch)
    print("trained right probability:", round(sigmoid(theta), 4))
    right, values, (kl, fraction) = ppo_corridor(seed=23)
    print("corridor PPO right probabilities:", [round(p, 4) for p in right])
    print("corridor learned values:", [round(value, 3) for value in values],
          "last pre-update KL / outside-clip fraction:", round(kl, 5), round(fraction, 3))


def group_advantages(rewards):
    center, spread = mean(rewards), pstdev(rewards)
    return [(reward - center) / (spread + 1e-8) for reward in rewards]


def sequence_ratio(new_logs, old_logs):
    if len(new_logs) != len(old_logs) or not new_logs:
        raise ValueError("Require matched, nonempty response tokens.")
    return exp(mean(new - old for new, old in zip(new_logs, old_logs)))


def completion(policy, prompt, rng):
    """Two-token conditional policy, with the second distribution depending on the first token."""
    first = choose(policy[prompt][0], rng)
    second = choose(policy[prompt][1 + first], rng)
    return ((0, first), (1 + first, second))


def response_reward(prompt, response, proxy=False):
    first, second = (token for _, token in response)
    return float(first == prompt and (proxy or second == 1 - prompt))


def exact_success(policy, proxy=False):
    total = 0.0
    for prompt, row in enumerate(policy):
        for a in (0, 1):
            for b in (0, 1):
                response = ((0, a), (1 + a, b))
                probability = exp(log_prob(row[0], a) + log_prob(row[1 + a], b))
                total += 0.5 * probability * response_reward(prompt, response, proxy)
    return total


def language_experiment(method, seed, proxy=False, beta=0.0):
    """Fixed two-token response objectives with optional exact per-prefix KL."""
    rng = Random(seed)
    policy = [[0.0] * 3 for _ in range(2)]
    mixed_groups = 0
    for batch in range(64):
        prompt = batch % 2
        old = policy[prompt][:]
        group = [completion(policy, prompt, rng) for _ in range(8)]
        rewards = [response_reward(prompt, sample, proxy) for sample in group]
        mixed_groups += int(min(rewards) != max(rewards))
        advantages = group_advantages(rewards)
        samples = [
            (row, advantage, [log_prob(old[slot], token) for slot, token in row])
            for row, advantage in zip(group, advantages)
        ]
        for _ in range(4):
            gradients = [0.0] * 3
            logits = policy[prompt]
            for row, advantage, old_logs in samples:
                new_logs = [log_prob(logits[slot], token) for slot, token in row]
                if method == "gspo":
                    ratio = sequence_ratio(new_logs, old_logs)
                    ratios = [ratio] * len(row)
                else:
                    ratios = [exp(new - old) for new, old in zip(new_logs, old_logs)]
                # GSPO distributes the sequence log-ratio derivative across tokens.
                # For token GRPO this same divisor averages the token objectives.
                for (slot, token), ratio in zip(row, ratios):
                    current = logits[slot]
                    p = sigmoid(current)
                    improvement = clip_log_gradient(ratio, advantage) * (token - p)
                    # The frozen reference has logit zero. Differentiate exact
                    # current-to-reference KL at the sampled prefix.
                    kl_gradient = p * (1 - p) * current
                    gradients[slot] += (improvement - beta * kl_gradient) / (len(group) * len(row))
            for slot, gradient in enumerate(gradients):
                logits[slot] += 0.8 * gradient
    return exact_success(policy), exact_success(policy, proxy=True), mixed_groups / 64


def language_lab():
    print("\n6–7. Outcome rewards and token/sequence updates")
    for rewards in ([1, 0, 1, 0], [0] * 4, [1] * 4):
        print("rewards", rewards, "advantages", [round(x, 6) for x in group_advantages(rewards)])
    old_logs, new_logs = [log(0.2), log(0.5)], [log(0.4), log(0.25)]
    token_ratios = [exp(new - old) for new, old in zip(new_logs, old_logs)]
    for advantage in (1, -1):
        sequence = sequence_ratio(new_logs, old_logs)
        print("advantage:", advantage, "token ratios:", [round(r, 3) for r in token_ratios],
              "sequence ratio:", round(sequence, 3),
              "token term:", round(mean(clipped_term(r, advantage) for r in token_ratios), 3),
              "sequence term:", round(clipped_term(sequence, advantage), 3))
    print("untrained exact success:", exact_success([[0.] * 3 for _ in range(2)]))
    for method, proxy in (("grpo", False), ("gspo", False), ("grpo", True)):
        values = language_experiment(method, seed=2, proxy=proxy)
        print(method, "partial verifier:", proxy, "exact / proxy success / mixed groups:",
              tuple(round(v, 3) for v in values))
    constrained = language_experiment("gspo", seed=2, beta=0.2)
    print("gspo with exact fixed-reference KL on sampled prefixes, beta=0.2:",
          tuple(round(v, 3) for v in constrained))


def evaluation_lab():
    print("\n8. Logged-data evaluation and experimental uncertainty")
    # Rollouts from a known uniform logging policy on the two-action bandit.
    logged = [(0, 0), (1, 2), (1, 2), (0, 0)]
    target_right = 0.8
    weights = [(target_right if action else 1 - target_right) / 0.5 for action, _ in logged]
    weighted = fsum(w * reward for w, (_, reward) in zip(weights, logged))
    print("ordinary IS:", weighted / len(weights), "self-normalized IS:", weighted / fsum(weights),
          "ESS:", round(fsum(weights)**2 / fsum(w * w for w in weights), 3))

    reward_model = [0.5, 1.0]  # Deliberately imperfect. Logger is known here.
    direct = dot([1 - target_right, target_right], reward_model)
    correction = mean(w * (reward - reward_model[action])
                      for w, (action, reward) in zip(weights, logged))
    print("direct model:", round(direct, 3), "one-step doubly robust:", round(direct + correction, 3))

    seeds = range(8)
    cells = {(method, proxy): [language_experiment(method, seed, proxy) for seed in seeds]
             for method in ("grpo", "gspo") for proxy in (False, True)}
    for (method, proxy), runs in cells.items():
        print(method, "partial verifier:", proxy, "mean exact / proxy success / mixed groups:",
              tuple(round(mean(column), 4) for column in zip(*runs)))
    deltas = [gspo_run[0] - grpo_run[0]
              for grpo_run, gspo_run in zip(cells["grpo", False], cells["gspo", False])]
    print("paired exact-success deltas:", [round(d, 4) for d in deltas])
    print("paired mean:", round(mean(deltas), 5), "standard error:", round(stdev(deltas) / sqrt(len(deltas)), 5))


LABS = {
    "corridor": corridor_lab, "tabular": tabular_lab, "dqn": dqn_lab, "policy": policy_lab,
    "ppo": ppo_lab, "language": language_lab, "evaluation": evaluation_lab,
}

if __name__ == "__main__":
    if len(argv) > 2 or (len(argv) == 2 and argv[1] not in LABS):
        raise SystemExit("Usage: python3 lab.py [" + "|".join(LABS) + "]")
    labs = (LABS[argv[1]],) if len(argv) == 2 else LABS.values()
    for lab in labs:
        lab()
