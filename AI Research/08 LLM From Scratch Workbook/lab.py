"""Module 08 reference lab. Run: python3 lab.py [decoder|routing|mla|gqa|systems].

No packages, downloads or model weights. The small numbers are deliberate.
Read one function at a time and predict its result before running it.
"""

from collections import Counter
from math import ceil, cos, exp, isclose, log, sin, sqrt
from operator import itemgetter
from random import Random
from sys import argv


def dot(left, right):
    return sum(a * b for a, b in zip(left, right))


def project(vector, rows):
    # The learned matrix is stored as one row per output feature.
    return [dot(vector, row) for row in rows]


def mix(weights, rows):
    return [dot(weights, feature) for feature in zip(*rows)]


def softmax(scores):
    anchor = max(scores)
    masses = [exp(score - anchor) for score in scores]
    total = sum(masses)
    return [mass / total for mass in masses]


def sigmoid(value):
    if value >= 0:
        return 1 / (1 + exp(-value))
    mass = exp(value)
    return mass / (1 + mass)


def close_rows(left, right):
    return all(isclose(a, b, rel_tol=1e-10, abs_tol=1e-10) for a, b in zip(left, right))


class Scalar:
    """Store local derivatives and accumulate reverse-mode gradients."""

    def __init__(self, value, edges=()):
        self.value = value
        self.grad = 0.0
        self.edges = edges

    @staticmethod
    def wrap(value):
        return value if isinstance(value, Scalar) else Scalar(value)

    def __add__(self, other):
        other = self.wrap(other)
        return Scalar(self.value + other.value, ((self, 1), (other, 1)))

    __radd__ = __add__

    def __mul__(self, other):
        other = self.wrap(other)
        return Scalar(self.value * other.value, ((self, other.value), (other, self.value)))

    __rmul__ = __mul__

    def __sub__(self, other):
        return self + self.wrap(other) * -1

    def __truediv__(self, other):
        return self * (self.wrap(other) ** -1)

    def __pow__(self, power):
        return Scalar(self.value ** power, ((self, power * self.value ** (power - 1)),))

    def exponential(self):
        result = exp(self.value)
        return Scalar(result, ((self, result),))

    def logarithm(self):
        return Scalar(log(self.value), ((self, 1 / self.value),))

    def backward(self):
        seen, order = set(), []

        def visit(node):
            if node in seen:
                return
            seen.add(node)
            for parent, _ in node.edges:
                visit(parent)
            order.append(node)

        visit(self)
        self.grad = 1
        for node in reversed(order):
            for parent, derivative in node.edges:
                parent.grad += node.grad * derivative


def scalar_masses(scores):
    # The detached max is just a numerical shift. It cancels in softmax/log-loss.
    anchor = max(score.value for score in scores)
    return anchor, [(score - anchor).exponential() for score in scores]


def scalar_norm(vector):
    factor = (dot(vector, vector) / len(vector) + 1e-6) ** -0.5
    return [value * factor for value in vector]


class TinyDecoder:
    """A one-head decoder with learned positions, pre-norm and tied output weights."""

    def __init__(self, vocabulary, context, width=6, hidden=8, seed=7):
        self.rng = Random(seed)
        self.parameters = []
        self.context = context
        self.width = width
        self.embedding = self.matrix(vocabulary, width)
        self.positions = self.matrix(context, width)
        self.query = self.matrix(width, width)
        self.key = self.matrix(width, width)
        self.value = self.matrix(width, width)
        self.attention_output = self.matrix(width, width)
        self.gate = self.matrix(hidden, width)
        self.up = self.matrix(hidden, width)
        self.down = self.matrix(width, hidden)

    def matrix(self, rows, columns):
        matrix = [
            [Scalar(self.rng.gauss(0, 0.5 / sqrt(columns))) for _ in range(columns)]
            for _ in range(rows)
        ]
        self.parameters.extend(weight for row in matrix for weight in row)
        return matrix

    def qkv(self, token, position):
        stream = [a + b for a, b in zip(self.embedding[token], self.positions[position])]
        norm = scalar_norm(stream)
        return stream, project(norm, self.query), project(norm, self.key), project(norm, self.value)

    def finish_row(self, stream, query, keys, values):
        scores = [dot(query, key) / sqrt(self.width) for key in keys]
        _, masses = scalar_masses(scores)
        total = sum(masses)
        attended = mix([mass / total for mass in masses], values)
        stream = [a + b for a, b in zip(stream, project(attended, self.attention_output))]
        norm = scalar_norm(stream)
        gated = [
            g / ((g * -1).exponential() + 1) * u
            for g, u in zip(project(norm, self.gate), project(norm, self.up))
        ]
        stream = [a + b for a, b in zip(stream, project(gated, self.down))]
        return project(scalar_norm(stream), self.embedding)

    def forward(self, tokens):
        streams, queries, keys, values = zip(*(self.qkv(token, i) for i, token in enumerate(tokens)))
        return [
            self.finish_row(stream, query, keys[:i + 1], values[:i + 1])
            for i, (stream, query) in enumerate(zip(streams, queries))
        ]

    def append(self, token, keys, values):
        stream, query, key, value = self.qkv(token, len(keys))
        keys.append(key)
        values.append(value)
        return self.finish_row(stream, query, keys, values)

    def loss(self, sequence):
        terms = []
        for logits, target in zip(self.forward(sequence[:-1]), sequence[1:]):
            anchor, masses = scalar_masses(logits)
            terms.append(sum(masses).logarithm() + anchor - logits[target])
        return sum(terms) / len(terms)

    def step(self, sequence, learning_rate):
        for weight in self.parameters:
            weight.grad = 0
        self.loss(sequence).backward()
        for weight in self.parameters:
            weight.value -= learning_rate * weight.grad


def decoder_lab():
    print("\n1–2. Byte IDs, next-token training and cache parity")
    print("Byte IDs for Aé:", list("Aé".encode("utf-8")))
    alphabet = "abc"
    training = [0, 1, 2, 0, 1, 2, 0]
    model = TinyDecoder(len(alphabet), context=9)
    before = model.loss(training).value
    model.loss(training).backward()
    weight = model.query[0][0]
    analytic = weight.grad
    original, delta = weight.value, 1e-5
    weight.value = original + delta
    above = model.loss(training).value
    weight.value = original - delta
    below = model.loss(training).value
    weight.value = original
    print("Attention gradient / finite difference:", analytic, (above - below) / (2 * delta))

    for _ in range(80):
        model.step(training, learning_rate=0.08)
    print("Training loss (same toy sequence), before → after:", round(before, 4),
          round(model.loss(training).value, 4))

    prompt = training[:3]
    keys, values = [], []
    incremental = None
    for token in prompt:
        incremental = model.append(token, keys, values)
    full = model.forward(prompt)[-1]
    print("Cached/full last logits agree:", close_rows([x.value for x in full],
                                                       [x.value for x in incremental]))
    generated = list(prompt)
    logits = incremental
    for _ in range(3):
        token = max(range(len(alphabet)), key=lambda i: logits[i].value)
        generated.append(token)
        logits = model.append(token, keys, values)
    print("Greedy completion within trained positions:", "".join(alphabet[i] for i in generated))


def llama_expert(x, scale=1):
    return scale * x * x * sigmoid(x)


def sparse_dispatch(tokens, k):
    scores = [[2 * x, 2 * y, -x - y] for x, y in tokens]
    routes = []
    for row in scores:
        chosen = sorted(range(len(row)), key=lambda j: (-row[j], j))[:k]
        # Selecting softmax scores has the same order; renormalizing them
        # gives softmax on the selected raw scores.
        routes.append(list(zip(chosen, softmax([row[j] for j in chosen]))))

    def expert(token, expert_id):
        # Inspectable two-layer, bias-free expert with 2 -> 4 -> 2 features.
        x, y = token
        hidden = [x, y, x + y, (expert_id + 1) * x - y]
        a, b, c, d = [v * sigmoid(v) for v in hidden]
        return (a + c, b + d)

    results = [[0.0, 0.0] for _ in tokens]
    counts = Counter()
    for expert_id in range(3):
        for row, slots in enumerate(routes):
            for assigned, weight in slots:
                if assigned == expert_id:
                    counts[assigned] += 1
                    for feature, output in enumerate(expert(tokens[row], assigned)):
                        results[row][feature] += weight * output
    oracle = [mix([weight for _, weight in slots], [expert(token, j) for j, _ in slots])
              for token, slots in zip(tokens, routes)]
    return routes, [counts[j] for j in range(3)], all(map(close_rows, results, oracle))


def routing_lab():
    print("\n3. Llama input gating and sparse dispatch")
    for offset in (0, 2):
        gate = sigmoid(offset)
        before = [llama_expert(1) + llama_expert(gate, s) for s in (1, 2)]
        after = [llama_expert(1) + gate * llama_expert(1, s) for s in (1, 2)]
        print("Score shift", offset, "input gate:", [round(x, 4) for x in before],
              "output gate:", [round(x, 4) for x in after])
    tokens = [(1, 0), (1, 0.1), (2, 0), (2, 0.1)]
    for k in (2, 1):
        routes, counts, parity = sparse_dispatch(tokens, k)
        capacity = ceil(len(tokens) * k / 3)
        print("top-k =", k, "first row (expert ID, weight):", routes[0], "counts:", counts,
              "matches row oracle:", parity, "drops at capacity", capacity,
              "=", sum(max(0, count - capacity) for count in counts))

    def gate_loss(logit, retain_probability):
        # Strict winner, fixed scalar expert output 2 and target zero.
        weight = softmax([logit, 0])[0]
        return (2 * (weight if retain_probability else weight / weight)) ** 2

    for retain in (False, True):
        delta = 1e-5
        derivative = (gate_loss(2 + delta, retain) - gate_loss(2 - delta, retain)) / (2 * delta)
        print("Top-1 router slope, retain probability =", retain, ":", round(derivative, 8))


def mla_paths(latents, query, key_rows, value_rows, position_scores=None):
    position_scores = position_scores if position_scores is not None else [0] * len(latents)
    keys = [mix(row, key_rows) for row in latents]
    values = [mix(row, value_rows) for row in latents]
    absorbed_query = project(query, key_rows)
    expanded_scores = [dot(query, key) + p for key, p in zip(keys, position_scores)]
    compact_scores = [dot(absorbed_query, row) + p for row, p in zip(latents, position_scores)]
    # Keep the source fixture's content score scale for both branches.
    scale = sqrt(len(query))
    expanded = mix(softmax([score / scale for score in expanded_scores]), values)
    compact_weights = softmax([score / scale for score in compact_scores])
    compact = mix(mix(compact_weights, latents), value_rows)
    return expanded_scores, compact_scores, expanded, compact


def mla_lab():
    print("\n4. Expanded and absorbed MLA")
    latents = [[1, 0], [0, 1], [1, 1]]
    heads = [
        ([1, 0, 1], [[1, 0, 1], [0, 1, 1]], [[1, 2, 0], [0, 1, 2]]),
        ([0, 1, 1], [[0, 1, 1], [1, 0, -1]], [[2, 0, 1], [1, 2, 0]]),
    ]
    for i, head in enumerate(heads):
        a, b, expanded, compact = mla_paths(latents, *head)
        duplicate = mla_paths(latents * 2, *head)[3]
        print("Head", i, "scores match:", close_rows(a, b), "outputs match:", close_rows(expanded, compact),
              "output:", [round(v, 3) for v in compact], "duplication invariant:", close_rows(compact, duplicate))
        pa, pb, pe, pc = mla_paths(latents, *head, position_scores=[0.1, -0.2, 0.3])
        print("  Separate positional score parity:", close_rows(pa, pb) and close_rows(pe, pc))
    print("Expanded versus latent entries:", 2 * 3 * (3 + 3), "vs", 3 * 2)


def rope(vector, position, frequency=0.5):
    rms = sqrt(dot(vector, vector) / len(vector) + 1e-6)
    a, b = [x / rms for x in vector]
    c, s = cos(position * frequency), sin(position * frequency)
    return [a * c - b * s, a * s + b * c]


def gqa_lab():
    print("\n5. Grouped attention with Q/K norm and RoPE")
    rng = Random(3)

    def heads(count):
        return [[[rng.gauss(0, 1) for _ in range(2)] for _ in range(3)] for _ in range(count)]

    raw_queries, raw_keys, values = heads(4), heads(2), heads(2)
    queries = [[rope(vector, t) for t, vector in enumerate(head)] for head in raw_queries]
    keys = [[rope(vector, t) for t, vector in enumerate(head)] for head in raw_keys]
    expanded_keys = [head for head in keys for _ in range(2)]
    expanded_values = [head for head in values for _ in range(2)]

    def attention(query, visible_keys, visible_values):
        return mix(softmax([dot(query, key) / sqrt(2) for key in visible_keys]), visible_values)

    compact, expanded = [], []
    for h, head in enumerate(queries):
        kv = h // 2
        compact.append([
            attention(q, keys[kv][:t + 1], values[kv][:t + 1]) for t, q in enumerate(head)
        ])
        expanded.append([
            attention(q, expanded_keys[h][:t + 1], expanded_values[h][:t + 1])
            for t, q in enumerate(head)
        ])
    print("Output axes [batch, query heads, tokens, features]:", (1, 4, 3, 2))
    print("All rows match expanded reference:",
          all(close_rows(c, e) for ch, eh in zip(compact, expanded) for c, e in zip(ch, eh)))
    print("Compact and expanded cache entries:", 2 * 3 * 2 * 2, "vs", 4 * 3 * 2 * 2)
    for t in (0, 2):
        print("Row", t, "shared-KV head outputs:", compact[0][t], compact[1][t])


def systems_lab():
    print("\n6. Cache payload and online softmax")
    for length in (128, 1024, 4096):
        # Qwen3-8B example, one sequence; weight bytes and allocator overhead excluded.
        payload = 2 * length * 36 * 8 * 128 * 2
        print("Qwen3-8B, tokens:", length, "cache MiB:", payload / 2**20)
    scores, values = [1000, 1001, 999], [2, 6, 8]
    maximum, mass, numerator = -float("inf"), 0.0, 0.0
    for score, value in zip(scores, values):
        next_maximum = max(maximum, score)
        old_factor, new_factor = exp(maximum - next_maximum), exp(score - next_maximum)
        mass = old_factor * mass + new_factor
        numerator = old_factor * numerator + new_factor * value
        maximum = next_maximum
    print("Streaming/full weighted value:", numerator / mass, dot(softmax(scores), values))


LABS = {
    "decoder": decoder_lab, "routing": routing_lab, "mla": mla_lab, "gqa": gqa_lab, "systems": systems_lab
}

if __name__ == "__main__":
    if len(argv) > 1 and argv[1] not in LABS:
        raise SystemExit("Choose one of: " + ", ".join(LABS))
    for lab in ([LABS[argv[1]]] if len(argv) > 1 else LABS.values()):
        lab()
