"""Module 10 lab: the mechanics of fine-tuning, small enough to read.

    python3 lab.py               every section
    python3 lab.py masks         labels, the one-token shift, truncation
    python3 lab.py lora          first LoRA updates, merging, the both-zero trap
    python3 lab.py quant         uniform and NF4 rounding, merge loss
    python3 lab.py accumulate    correct and incorrect gradient accumulation
    python3 lab.py dpo           preference loss and its gradient weight
    python3 lab.py evaluate      contract, correctness, slices, intervals
    python3 lab.py split         group split and near-duplicate search
    python3 lab.py memory        training and serving memory estimates

Python standard library only. To score your own model, save one JSON object per
line with the keys "gold" and "output", then run:

    python3 lab.py evaluate my_outputs.jsonl
"""

from hashlib import sha256
from json import JSONDecodeError, loads
from math import comb, exp, log, log1p, sqrt
from pathlib import Path
from random import Random
from statistics import NormalDist
from sys import argv

IGNORE = -100


# ------------------------------------------------------------------- masks
def assistant_labels(tokens, spans):
    """Copy token positions inside assistant spans; ignore everything else."""
    labels = [IGNORE] * len(tokens)
    for start, end in spans:
        for i in range(start, end):
            labels[i] = i
    return labels


def scored_pairs(tokens, labels):
    """Position i predicts token i + 1, so drop the first label."""
    return [(tokens[i], tokens[t]) for i, t in enumerate(labels[1:]) if t != IGNORE]


def masks():
    tokens = ["<bos>", "<user>", "package", "late", "<assistant>", "delivery", "<eos>", "<pad>"]
    labels = assistant_labels(tokens, [(5, 7)])
    print("scored pairs:", scored_pairs(tokens, labels))
    for keep in (7, 6, 5):
        print(f"first {keep} tokens kept -> scored targets:", len(scored_pairs(tokens[:keep], labels[:keep])))
    twice = labels[1:] + [IGNORE]
    print("labels shifted by hand AND by the API:", scored_pairs(tokens, twice), "<- wrong pairs")


# -------------------------------------------------------------------- lora
def lora_step(a, b, x, target, lr, scale=1.0):
    """One SGD step for y = x + scale * b (a . x) with a frozen identity base."""
    inner = sum(p * q for p, q in zip(a, x))
    y = [xi + scale * bi * inner for xi, bi in zip(x, b)]
    error = [2 * (yi - ti) / len(x) for yi, ti in zip(y, target)]
    grad_b = [scale * e * inner for e in error]
    back = scale * sum(e * bi for e, bi in zip(error, b))
    grad_a = [back * xi for xi in x]
    loss = sum((yi - ti) ** 2 for yi, ti in zip(y, target)) / len(x)
    return ([p - lr * g for p, g in zip(a, grad_a)], [p - lr * g for p, g in zip(b, grad_b)],
            grad_a, grad_b, y, loss)


def rounded(values, digits=4):
    return [round(v, digits) + 0.0 for v in values]


def lora():
    x, target = [1.0, 2.0, 0.0, 0.0], [2.0, 2.0, 0.0, 0.0]
    a, b = [1.0, 0.0, 0.0, 0.0], [0.0] * 4
    for step in range(3):
        a, b, ga, gb, y, loss = lora_step(a, b, x, target, 0.1)
        print(f"step {step}: output {rounded(y)} loss {loss:.4f} grad A {rounded(ga)} grad B {rounded(gb)}")
    merged = [[(i == j) + b[i] * a[j] for j in range(4)] for i in range(4)]
    two_path = [xi + bi * sum(p * q for p, q in zip(a, x)) for xi, bi in zip(x, b)]
    one_path = [sum(w * v for w, v in zip(row, x)) for row in merged]
    print("merged weight gives the same output:", rounded(two_path) == rounded(one_path))
    _, _, ga, gb, *_ = lora_step([0.0] * 4, [0.0] * 4, x, target, 0.1)
    print("both factors zero -> gradients", rounded(ga), rounded(gb), "(stuck)")
    for m, n, r in ((4, 4, 1), (4096, 4096, 16)):
        print(f"{m}x{n} rank {r}: {r * (m + n):,} of {m * n:,} numbers = {100 * r * (m + n) / (m * n):.2f}%")


# ------------------------------------------------------------------- quant
def nf4_levels():
    """The 16 NF4 values: normal quantiles, eight positive, seven negative, and zero."""
    inv, top = NormalDist().inv_cdf, 0.9677083
    positive = [inv(top + (0.5 - top) * i / 8) for i in range(8)]
    negative = [-inv(top + (0.5 - top) * i / 7) for i in range(7)]
    return sorted(v / positive[0] for v in positive + negative + [0.0])


def nearest(value, levels):
    return min(levels, key=lambda level: abs(level - value))


def quant():
    levels = nf4_levels()
    print("NF4 levels:", rounded(levels))
    even = [-1 + 2 * i / 15 for i in range(16)]
    rng = Random(0)
    points = [rng.gauss(0, 1) for _ in range(65536)]
    for size in (64, 4096, 65536):
        for name, grid in (("even", even), ("NF4", levels)):
            total = 0.0
            for start in range(0, len(points), size):
                block = points[start:start + size]
                biggest = max(abs(v) for v in block)
                total += sum((v - biggest * nearest(v / biggest, grid)) ** 2 for v in block)
            print(f"block {size}: {name} mean squared error {total / len(points):.5f}")
    print("double quantization overhead, bits per weight:", 32 / 64, "->", round(8 / 64 + 32 / (64 * 256), 3))
    step, weight, update = 0.1, 0.52, 0.02
    print("merge then round:", round(round((weight + update) / step) * step, 2),
          "| before the update:", round(round(weight / step) * step, 2), "<- the update vanished")


# -------------------------------------------------------------- accumulate
def token_mean(groups):
    return sum(sum(g) for g in groups) / sum(len(g) for g in groups)


def mean_of_means(groups):
    return sum(sum(g) / len(g) for g in groups) / len(groups)


def accumulate():
    groups = [[2.0] * 10, [1.0] * 90]
    print("10 tokens at loss 2 and 90 at loss 1:", token_mean(groups), "correct |", mean_of_means(groups), "mean of means")
    sizes = [1, 3]
    print("weights, correct:", [1 / 4] * 4, "| mean of means:", [round(1 / len(sizes) / s, 3) for s in sizes for _ in range(s)])


# --------------------------------------------------------------------- dpo
def dpo_loss(chosen, rejected, ref_chosen, ref_rejected, beta=0.1):
    """Arguments are summed log-probabilities. Returns loss and gradient weight."""
    margin = (chosen - ref_chosen) - (rejected - ref_rejected)
    return log1p(exp(-beta * margin)), beta / (1 + exp(beta * margin))


def dpo():
    for name, row in {"start": (-20, -22, -20, -22), "better": (-18, -30, -20, -22), "worse": (-25, -17, -20, -22)}.items():
        loss, weight = dpo_loss(*row)
        print(f"{name}: margin {(row[0] - row[2]) - (row[1] - row[3]):+d} loss {loss:.4f} gradient weight {weight:.4f}")


# ---------------------------------------------------------------- evaluate
ALLOWED = {"billing", "delivery", "account"}
GOLD = ["billing", "delivery", "account"] * 2
BASE = ['{"queue":"billing"}', '"delivery"', '{"queue":"account"}',
        '{"queue":"account"}', '{"queue":"delivery"}', '{"queue":"account"}']
TUNED = ['{"queue":"billing"}', '{"queue":"delivery"}', '{"queue":"account"}',
         '{"queue":"billing"}', '{"queue":"delivery"}', '{"queue":"billing"}']


def parse_queue(text):
    """Return the queue if the output obeys the contract, otherwise None."""
    try:
        value = loads(text)
    except (JSONDecodeError, TypeError):
        return None
    if not isinstance(value, dict) or set(value) != {"queue"}:
        return None
    queue = value["queue"]
    return queue if isinstance(queue, str) and queue in ALLOWED else None


def wilson(good, n, z=1.96):
    p, d = good / n, 1 + z * z / n
    middle, half = (p + z * z / (2 * n)) / d, z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, middle - half), min(1.0, middle + half)


def mcnemar(fixed, broken):
    n = fixed + broken
    return min(1.0, 2 * sum(comb(n, k) for k in range(min(fixed, broken) + 1)) / 2 ** n) if n else 1.0


def score(name, gold, outputs):
    parsed = [parse_queue(o) for o in outputs]
    right = [p == g for p, g in zip(parsed, gold)]
    low, high = wilson(sum(right), len(gold))
    print(f"{name}: valid {sum(p is not None for p in parsed)}/{len(gold)} correct {sum(right)}/{len(gold)} "
          f"(95% Wilson {low:.2f} to {high:.2f})")
    for label in sorted(set(gold)):
        rows = [r for r, g in zip(right, gold) if g == label]
        print(f"   {label}: {sum(rows)}/{len(rows)}")
    return right


def evaluate(path=None):
    if path:
        rows = [loads(line) for line in Path(path).read_text().splitlines() if line.strip()]
        score(path, [r["gold"] for r in rows], [r["output"] for r in rows])
        return
    base, tuned = score("base", GOLD, BASE), score("tuned", GOLD, TUNED)
    fixed = sum(t and not b for b, t in zip(base, tuned))
    broken = sum(b and not t for b, t in zip(base, tuned))
    print(f"fixed {fixed}, broke {broken}, exact McNemar p = {mcnemar(fixed, broken):.2f}")
    strange = ['{"queue":[]}', '{"queue":"delivery","extra":1}', '{"queue":', "null", "[]", '{"queue":"Billing"}']
    print("strange outputs all rejected:", all(parse_queue(s) is None for s in strange))


# ------------------------------------------------------------------- split
def split_of(group, test_share=0.2):
    """The same group always lands on the same side, on every machine."""
    return "test" if int(sha256(group.encode()).hexdigest(), 16) % 10_000 < test_share * 10_000 else "train"


def shingles(text, size=3):
    text = " ".join(text.lower().split())
    return {text[i:i + size] for i in range(max(1, len(text) - size + 1))}


def jaccard(a, b):
    return len(a & b) / len(a | b)


def split():
    rows = [("t1", "package late"), ("t1", "still no package"), ("t1", "it finally arrived"),
            ("t2", "I was charged twice"), ("t3", "I was charged twice!"), ("t4", "reset link expired")]
    print({thread: split_of(thread) for thread, _ in rows})
    for i, (ti, a) in enumerate(rows):
        for tj, b in rows[i + 1:]:
            similarity = jaccard(shingles(a), shingles(b))
            if similarity > 0.7:
                print(f"near-duplicate across {ti} and {tj}: {similarity:.2f} {a!r} / {b!r}")


# ------------------------------------------------------------------ memory
def memory(billions=7.0, trainable_millions=40.0):
    full = billions * (2 + 2 + 8)
    adapter = trainable_millions * 16 / 1000
    print(f"{billions:g}B weights plus trainable state, before activations (GB):")
    print(f"  full fine-tuning, bf16 weights and gradients, 32-bit Adam: {full:.0f}")
    print(f"  LoRA on a bf16 base: {billions * 2 + adapter:.1f}")
    print(f"  QLoRA on a 4-bit base: {billions * 4.127 / 8 + adapter:.1f}")
    per_token = 2 * 32 * 8 * 128 * 2
    print(f"KV cache, 32 layers, 8 key/value heads of width 128, 16-bit: {per_token:,} bytes per token")
    print(f"  32 users with 4,096 tokens each: {per_token * 4096 * 32 / 1e9:.1f} GB")


SECTIONS = {f.__name__: f for f in (masks, lora, quant, accumulate, dpo, evaluate, split, memory)}

if __name__ == "__main__":
    if len(argv) == 1:
        for name, section in SECTIONS.items():
            print(f"\n== {name}")
            section()
    elif argv[1] == "evaluate" and len(argv) == 3:
        evaluate(argv[2])
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
