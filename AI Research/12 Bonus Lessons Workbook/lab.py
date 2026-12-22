"""Lab for the Bonus Lessons Workbook. Standard library only.

python3 lab.py          run everything (a few seconds)
python3 lab.py trm      run one section
Sections: pairs budget noise tradeoff silu swiglu gradcheck trm graph maze learn vote
"""
import math
import random
import sys


def sigmoid(a):
    return 1 / (1 + math.exp(-a)) if a > -700 else 0.0


def silu(a):
    return a * sigmoid(a)


# ---------- chapters 1 and 2: length and batch ----------
def pairs():
    """32 tokens, cut in different ways."""
    print("rows x length   allowed pairs   dense scores   can 8 read 7?")
    for rows, length in ((8, 4), (4, 8), (2, 16), (1, 32)):
        allowed = sum(1 for _ in range(rows)
                      for i in range(length) for j in range(length) if j <= i)
        same_row = 8 // length == 7 // length
        print(f"{rows:4} x {length:<8} {allowed:9} {rows * length ** 2:15}"
              f"   {'yes' if same_row else 'no'}")


def budget():
    """Tokens per update, and what accumulation does not change."""
    for b, l, a, d in ((4, 8, 2, 1), (2, 16, 2, 1), (4, 8, 4, 1), (4, 8, 2, 2)):
        print(f"B={b} L={l:<2} A={a} D={d}: {b * l * a * d:3} tokens per update, "
              f"longest context {l}, {b * a * d} sequences")
    # Averaging unequal microbatches: the mean of means is not the mean.
    losses = [[2.0, 2.0, 2.0, 2.0, 2.0, 2.0], [6.0, 6.0]]
    means = [sum(x) / len(x) for x in losses]
    flat = [v for x in losses for v in x]
    print("mean of the two means:", sum(means) / 2)
    print("mean over all tokens :", sum(flat) / len(flat))


def noise():
    """Estimate the gradient noise scale from two batch sizes."""
    rng = random.Random(1)
    true, sd = [0.3, -0.4], [2.0, 1.0]      # |G|^2 = 0.25, trace = 5
    def mean_square(batch, repeats=20000):
        total = 0
        for _ in range(repeats):
            g = [m + s / math.sqrt(batch) * rng.gauss(0, 1)
                 for m, s in zip(true, sd)]
            total += sum(v * v for v in g)
        return total / repeats
    small, large = mean_square(4), mean_square(64)
    trace = (small - large) / (1 / 4 - 1 / 64)
    signal = large - trace / 64
    print(f"mean |g|^2: batch 4 {small:.3f}, batch 64 {large:.3f}")
    print(f"estimated: trace {trace:.2f}, |G|^2 {signal:.3f}, "
          f"noise scale {trace / signal:.1f}   (true: 5, 0.25, 20)")


def tradeoff():
    """Fewest steps to a target loss, with the best constant step size."""
    curves, spread, target = (1.0, 0.05), 1.0, 0.02
    def steps(batch):
        best = None
        for k in range(1, 100):
            lr, w2 = 0.02 * k, [1.0, 1.0]
            for t in range(1, 4000):
                w2 = [(1 - lr * h) ** 2 * w + lr ** 2 * h * spread / batch
                      for h, w in zip(curves, w2)]
                if sum(h * w for h, w in zip(curves, w2)) / 2 < target:
                    if best is None or t < best[0]:
                        best = (t, lr)
                    break
        return best
    print("batch   steps   examples   best step size")
    for batch in (1, 4, 16, 64, 256, 1024):
        s, lr = steps(batch)
        print(f"{batch:5} {s:7} {s * batch:10}   {lr:.2f}")


# ---------- chapter 3: SwiGLU ----------
def silu_table():
    print("     a   sigmoid      SiLU     slope      ReLU")
    for a in (-6, -3, -2, -1.278, -1, 0, 1, 2, 4):
        s = sigmoid(a)
        print(f"{a:6} {s:9.4f} {silu(a):9.4f} {s * (1 + a * (1 - s)):9.4f} "
              f"{max(0, a):9.4f}")


GATE = [[1.0, -1.0, 0.0], [0.0, 0.0, 2.0]]
UP = [[2.0, 0.0, 1.0], [0.0, 1.0, 0.0]]
DOWN = [[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]]


def times(x, w):
    return [sum(x[i] * w[i][j] for i in range(len(x))) for j in range(len(w[0]))]


def block(x, gate, up, down, show=False):
    g, u = times(x, gate), times(x, up)
    product = [silu(a) * b for a, b in zip(g, u)]
    out = times(product, down)
    if show:
        for name, v in (("gate input", g), ("value", u),
                        ("product", product), ("output", out)):
            print(f"{name:11}", [round(q, 4) for q in v])
    return out


def swiglu():
    block([1.0, 2.0], GATE, UP, DOWN, True)
    print("now set the entry in row 1, column 3 of the value matrix to 0")
    block([1.0, 2.0], GATE, [[2.0, 0.0, 0.0], UP[1]], DOWN, True)
    for d, h, g in ((768, 3072, 2048), (4096, 16384, 11008)):
        print(f"d={d}: plain {2 * d * h:,} weights, gated {3 * d * g:,}")


def gradcheck():
    """Compare hand-made gradients with small nudges. Loss = sum of outputs."""
    x = [1.0, 2.0]
    g, u = times(x, GATE), times(x, UP)
    back = [sum(row) for row in DOWN]
    worst = 0
    for i in range(2):
        for j in range(3):
            s = sigmoid(g[j])
            by_hand = {"gate": x[i] * s * (1 + g[j] * (1 - s)) * u[j] * back[j],
                       "value": x[i] * silu(g[j]) * back[j]}
            for name, w in (("gate", GATE), ("value", UP)):
                e, old = 1e-5, w[i][j]
                w[i][j] = old + e
                hi = sum(block(x, GATE, UP, DOWN))
                w[i][j] = old - e
                lo = sum(block(x, GATE, UP, DOWN))
                w[i][j] = old
                worst = max(worst, abs((hi - lo) / (2 * e) - by_hand[name]))
                if j == 1:
                    print(f"{name:5} row {i + 1}, column 2: {by_hand[name]:8.4f}")
    print(f"largest difference over all 12 weights: {worst:.1e}")


# ---------- chapter 4: recursion ----------
def recurse(n, rounds, scale=0.5, x=1.0):
    y = z = 0.0
    calls, history = 0, []
    for _ in range(rounds):
        for _ in range(n):
            z = scale * (z + y + x)
            calls += 1
        y = scale * (y + z)
        calls += 1
        history.append(round(y, 4))
    return calls, history


def trm():
    for n in (2, 4):
        calls, ys = recurse(n, 3)
        print(f"n={n}: y after each round {ys}, {calls} calls, 1 stored number")
    print("n=6, T=3, two layers per call:", 3 * (6 + 1) * 2, "layers deep")
    print("scale 0.4, 50 rounds:", recurse(2, 50, 0.4)[1][-1],
          "  scale 0.6, 50 rounds:", recurse(2, 50, 0.6)[1][-1])


def graph():
    """d(answer)/d(weight) when only a part of the calls is recorded."""
    n, rounds, w, x = 2, 3, 0.5, 1.0
    total = rounds * (n + 1)
    def slope(recorded):
        y = z = dy = dz = 0.0
        call = 0
        for _ in range(rounds):
            for k in range(n + 1):
                call += 1
                on = call > total - recorded
                if not on or call == total - recorded + 1:
                    dy = dz = 0.0            # detach: forget where it came from
                if k < n:
                    if on:
                        dz = (z + y + x) + w * (dz + dy)
                    z = w * (z + y + x)
                else:
                    if on:
                        dy = (y + z) + w * (dy + dz)
                    y = w * (y + z)
        return dy
    e = 1e-6
    exact = (recurse_raw(n, rounds, w + e) - recurse_raw(n, rounds, w - e)) / (2 * e)
    print(f"nudging the weight           {exact:.4f}")
    for name, k in (("all 9 calls recorded", 9), ("last round (3 calls)", 3),
                    ("last call only", 1)):
        print(f"{name:28} {slope(k):.4f}  = {100 * slope(k) / exact:.0f}%")


def recurse_raw(n, rounds, w, x=1.0):
    y = z = 0.0
    for _ in range(rounds):
        for _ in range(n):
            z = w * (z + y + x)
        y = w * (y + z)
    return y


MAZE = ["S#.......", ".#.#####.", ".#.#...#.", ".#.#.#.#.", ".#.#.#.#.",
        ".#.#.#.#.", "...#.#.#.", "####.#.#.", ".....#..G"]


def maze():
    """One small rule, used again and again: 'a neighbour is reached'."""
    size = len(MAZE)
    reached = {(0, 0)}
    for step in range(1, 100):
        new = {(r, c) for r in range(size) for c in range(size)
               if MAZE[r][c] != "#" and ((r, c) in reached or any(
                   (r + a, c + b) in reached
                   for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))))}
        if step in (6, 12, 24):
            print(f"after {step:2} passes: {len(new):2} cells reached")
        reached = new
        if (size - 1, size - 1) in reached:
            print(f"goal reached after {step} passes")
            return


def learn():
    """Train a rule with 3 shared weights on short lines, test on long ones."""
    rng = random.Random(3)
    def sample(length):
        cells = [1 if rng.random() < 0.9 else 0 for _ in range(length)]
        cells[0], truth, ok = 1, [], 1
        for c in cells:
            ok = ok and c
            truth.append(int(bool(ok)))
        return cells, truth
    def run(w, cells, passes):
        r = [0.0] * len(cells)
        for _ in range(passes):
            left = [1.0] + r[:-1]            # a source stands before cell 1
            r = [sigmoid(w[0] * a + w[1] * c + w[2]) for a, c in zip(left, cells)]
        return r
    def loss(w, data, passes):
        total = count = 0
        for cells, truth in data:
            for p, t in zip(run(w, cells, passes), truth):
                p = min(max(p, 1e-9), 1 - 1e-9)
                total -= math.log(p if t else 1 - p)
                count += 1
        return total / count
    train = [sample(8) for _ in range(40)]
    w = [0.1, 0.1, 0.0]
    for _ in range(400):
        grad = []
        for i in range(3):
            up, lo = w[:], w[:]
            up[i] += 1e-4
            lo[i] -= 1e-4
            grad.append((loss(up, train, 8) - loss(lo, train, 8)) / 2e-4)
        w = [a - 2.0 * g for a, g in zip(w, grad)]
    print("learned weights:", [round(v, 1) for v in w])
    def solved(length, passes, cases=300):
        good = 0
        for _ in range(cases):
            cells, truth = sample(length)
            guess = [int(p > 0.5) for p in run(w, cells, passes)]
            good += guess == truth
        return 100 * good / cases
    for length, passes in ((8, 8), (24, 8), (24, 24)):
        print(f"length {length:2}, {passes:2} passes: "
              f"{solved(length, passes):.0f}% of lines completely right")


def vote():
    """The most common answer can be right when most single answers are wrong."""
    rng = random.Random(0)
    wins = 0
    for _ in range(300):
        count = {}
        for _ in range(1000):
            a = "right" if rng.random() < 0.12 else f"wrong {rng.randrange(40)}"
            count[a] = count.get(a, 0) + 1
        wins += max(count, key=count.get) == "right"
    print(f"single answer right: 12%. Most common of 1000: {wins / 3:.0f}%")
    wins = 0
    for _ in range(300):
        count = {"right": 0, "same mistake": 0, "other": 0}
        for _ in range(1000):
            u = rng.random()
            count["right" if u < 0.12 else "same mistake" if u < 0.32 else "other"] += 1
        wins += count["right"] > count["same mistake"]
    print(f"if 20% make the same mistake: {wins / 3:.0f}%")


SECTIONS = {"pairs": pairs, "budget": budget, "noise": noise,
            "tradeoff": tradeoff, "silu": silu_table, "swiglu": swiglu,
            "gradcheck": gradcheck, "trm": trm, "graph": graph,
            "maze": maze, "learn": learn, "vote": vote}

if __name__ == "__main__":
    wanted = sys.argv[1:] or list(SECTIONS)
    for name in wanted:
        if name not in SECTIONS:
            sys.exit(f"unknown section {name!r}; choose from: {' '.join(SECTIONS)}")
        print(f"\n=== {name} ===")
        SECTIONS[name]()
