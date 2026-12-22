"""Module 09 lab: run, analyse and report a small optimizer comparison.

    python3 lab.py                 every section except torch
    python3 lab.py optimizers      one AdamW step and Muon's matrix step by hand
    python3 lab.py pilot           tune on validation, lock, then compare on test
    python3 lab.py stats           intervals, exact tests, bootstrap, power, Holm
    python3 lab.py figure          write paired_losses.svg from the pilot records
    python3 lab.py torch           the PyTorch version of the pilot (needs torch)

Everything except the torch section uses only Python's standard library.
"""

from itertools import product
from json import dumps, loads
from math import comb, sqrt, tanh
from pathlib import Path
from platform import python_version
from random import Random
from statistics import NormalDist, mean, stdev
from sys import argv

RECORDS = Path("runs.jsonl")
STEPS = 80
HIDDEN = 8


# ---------------------------------------------------------------- optimizers
class AdamW:
    """AdamW on a flat list of numbers, with bias correction and weight decay."""

    def __init__(self, size, lr, betas=(0.9, 0.999), eps=1e-8, decay=0.0):
        self.lr, self.betas, self.eps, self.decay = lr, betas, eps, decay
        self.m, self.v, self.t = [0.0] * size, [0.0] * size, 0

    def step(self, values, grads):
        self.t += 1
        b1, b2 = self.betas
        fix1, fix2 = 1 - b1 ** self.t, 1 - b2 ** self.t
        for i, g in enumerate(grads):
            self.m[i] = b1 * self.m[i] + (1 - b1) * g
            self.v[i] = b2 * self.v[i] + (1 - b2) * g * g
            values[i] -= self.lr * self.decay * values[i]
            values[i] -= self.lr * (self.m[i] / fix1) / (sqrt(self.v[i] / fix2) + self.eps)


def matmul(a, b):
    columns = list(zip(*b))
    return [[sum(x * y for x, y in zip(row, column)) for column in columns] for row in a]


def transpose(a):
    return [list(row) for row in zip(*a)]


def orthogonalize(matrix, steps=5):
    """Push every singular value toward 1 with Muon's quintic Newton-Schulz map."""
    tall = len(matrix) > len(matrix[0])
    x = transpose(matrix) if tall else [row[:] for row in matrix]
    size = sqrt(sum(v * v for row in x for v in row)) or 1e-7
    x = [[v / size for v in row] for row in x]
    for _ in range(steps):
        gram = matmul(x, transpose(x))
        square = matmul(gram, gram)
        polynomial = [[-4.7750 * g + 2.0315 * s for g, s in zip(gr, sr)] for gr, sr in zip(gram, square)]
        extra = matmul(polynomial, x)
        x = [[3.4445 * v + e for v, e in zip(vr, er)] for vr, er in zip(x, extra)]
    return transpose(x) if tall else x


class Muon:
    """Momentum, then an orthogonalized update, for one weight matrix."""

    def __init__(self, rows, columns, lr, momentum=0.95):
        self.lr = lr * max(1, rows / columns) ** 0.5
        self.momentum = momentum
        self.buffer = [[0.0] * columns for _ in range(rows)]

    def step(self, weight, grad):
        mu = self.momentum
        self.buffer = [[mu * b + (1 - mu) * g for b, g in zip(br, gr)] for br, gr in zip(self.buffer, grad)]
        look = [[mu * b + (1 - mu) * g for b, g in zip(br, gr)] for br, gr in zip(self.buffer, grad)]
        update = orthogonalize(look)
        for row, change in zip(weight, update):
            for j, value in enumerate(change):
                row[j] -= self.lr * value


# ------------------------------------------------------------------- pilot
def make_data(seed=123, count=128):
    rng = Random(seed)
    x = [(rng.gauss(0, 1), rng.gauss(0, 1)) for _ in range(count)]
    rows = [(a, b, a * b) for a, b in x]
    return rows[:64], rows[64:96], rows[96:]


def new_model(seed):
    """Two inputs, eight tanh units, one output: 16 + 8 + 8 + 1 = 33 numbers."""
    rng = Random(seed)
    first, second = 1 / sqrt(2), 1 / sqrt(HIDDEN)
    return {
        "w": [[rng.uniform(-first, first) for _ in range(2)] for _ in range(HIDDEN)],
        "b": [rng.uniform(-first, first) for _ in range(HIDDEN)],
        "out": [rng.uniform(-second, second) for _ in range(HIDDEN + 1)],
    }


def hidden(model, a, b):
    return [tanh(w[0] * a + w[1] * b + c) for w, c in zip(model["w"], model["b"])]


def loss(model, rows):
    total = 0.0
    for a, b, y in rows:
        h = hidden(model, a, b)
        total += (sum(o * v for o, v in zip(model["out"], h)) + model["out"][-1] - y) ** 2
    return total / len(rows)


def gradients(model, rows):
    gw = [[0.0, 0.0] for _ in range(HIDDEN)]
    gb, go = [0.0] * HIDDEN, [0.0] * (HIDDEN + 1)
    for a, b, y in rows:
        h = hidden(model, a, b)
        error = 2 * (sum(o * v for o, v in zip(model["out"], h)) + model["out"][-1] - y) / len(rows)
        go[-1] += error
        for i, v in enumerate(h):
            go[i] += error * v
            back = error * model["out"][i] * (1 - v * v)
            gb[i] += back
            gw[i][0] += back * a
            gw[i][1] += back * b
    return gw, gb, go


def train(kind, lr, seed, rows):
    model = new_model(seed)
    small = AdamW(2 * HIDDEN + 1, lr if kind == "adamw" else 0.01)
    matrix = AdamW(2 * HIDDEN, lr) if kind == "adamw" else Muon(HIDDEN, 2, lr)
    for _ in range(STEPS):
        gw, gb, go = gradients(model, rows)
        if kind == "adamw":
            flat = [v for row in model["w"] for v in row]
            matrix.step(flat, [g for row in gw for g in row])
            model["w"] = [flat[2 * i:2 * i + 2] for i in range(HIDDEN)]
        else:
            matrix.step(model["w"], gw)
        rest = model["b"] + model["out"]
        small.step(rest, gb + go)
        model["b"], model["out"] = rest[:HIDDEN], rest[HIDDEN:]
    return model


GRID = {"adamw": [0.003, 0.01], "muon_hybrid": [0.005, 0.02]}


def pilot(seeds=range(10, 20)):
    train_rows, val_rows, test_rows = make_data()
    records, locked = [], {}
    for kind, rates in GRID.items():
        scores = {}
        for lr in rates:
            losses = [loss(train(kind, lr, seed, train_rows), val_rows) for seed in (0, 1)]
            scores[lr] = mean(losses)
            records += [{"stage": "tune", "method": kind, "lr": lr, "seed": s, "val_loss": v}
                        for s, v in zip((0, 1), losses)]
        locked[kind] = min(scores, key=scores.get)
        print(kind, "validation:", {lr: round(v, 4) for lr, v in scores.items()})
    print("locked rates:", locked)
    print("predict-zero baseline on test:", round(mean(y * y for _, _, y in test_rows), 4))
    pairs = []
    for seed in seeds:
        row = {k: loss(train(k, lr, seed, train_rows), test_rows) for k, lr in locked.items()}
        pairs.append((seed, row["adamw"], row["muon_hybrid"]))
        records += [{"stage": "final", "method": k, "lr": locked[k], "seed": seed, "test_loss": v}
                    for k, v in row.items()]
        print(seed, {k: round(v, 4) for k, v in row.items()})
    header = {"stage": "config", "steps": STEPS, "hidden": HIDDEN, "data_seed": 123,
              "grid": GRID, "python": python_version()}
    RECORDS.write_text("\n".join(dumps(r) for r in [header] + records) + "\n")
    print("saved", len(records) + 1, "records to", RECORDS)
    report([b - a for _, a, b in pairs], "Muon hybrid minus AdamW")
    return pairs


# ------------------------------------------------------------------- stats
T95 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306,
       9: 2.262, 14: 2.145, 19: 2.093, 24: 2.064, 29: 2.045}


def interval(differences):
    n = len(differences)
    half = T95.get(n - 1, 1.96) * stdev(differences) / sqrt(n)
    return mean(differences) - half, mean(differences) + half


def sign_flip(differences, rng=Random(0), draws=20000):
    """Two-sided p-value: how often do random signs give a mean this far from zero?"""
    observed = abs(sum(differences)) - 1e-12
    n = len(differences)
    if n <= 14:
        signs = list(product((1, -1), repeat=n))
        return sum(abs(sum(s * d for s, d in zip(sign, differences))) >= observed for sign in signs) / len(signs)
    hits = sum(abs(sum(rng.choice((1, -1)) * d for d in differences)) >= observed for _ in range(draws))
    return (hits + 1) / (draws + 1)


def bootstrap(differences, rng=Random(1), draws=10000):
    means = sorted(mean(rng.choices(differences, k=len(differences))) for _ in range(draws))
    return means[int(0.025 * draws)], means[int(0.975 * draws) - 1]


def seeds_needed(effect, sd, power=0.8, alpha=0.05):
    z = NormalDist().inv_cdf
    return ((z(1 - alpha / 2) + z(power)) * sd / effect) ** 2


def holm(p_values, alpha=0.05):
    kept, stopped = {}, False
    for rank, (name, p) in enumerate(sorted(p_values.items(), key=lambda item: item[1])):
        stopped = stopped or p > alpha / (len(p_values) - rank)
        kept[name] = not stopped
    return kept


def mcnemar(only_a, only_b):
    n = only_a + only_b
    return min(1.0, 2 * sum(comb(n, k) for k in range(min(only_a, only_b) + 1)) / 2 ** n) if n else 1.0


def report(differences, label):
    low, high = interval(differences)
    print(f"{label}: n={len(differences)} mean={mean(differences):+.4f} sd={stdev(differences):.4f} "
          f"95% t interval [{low:+.4f}, {high:+.4f}] sign-flip p={sign_flip(differences):.3f}")


def stats():
    source = [0.2593 - 0.1810, 0.4409 - 0.4916, 0.3463 - 0.2902]
    report(source, "three published pairs")
    print("bootstrap from only three pairs:", [round(v, 4) for v in bootstrap(source)], "(too few to trust)")
    print("smallest possible two-sided p with n pairs:", {n: 2 / 2 ** n for n in range(3, 9)})
    print("pairs for 80% power, effect 0.03, sd 0.066:", round(seeds_needed(0.03, 0.066), 1))
    print("Holm on four tests:", holm({"A": 0.004, "B": 0.02, "C": 0.03, "D": 0.2}))
    print("McNemar, 12 fixed and 4 broken:", round(mcnemar(12, 4), 4))


# ------------------------------------------------------------------ figure
def figure(pairs=None):
    if pairs is None:
        if not RECORDS.exists():
            print("No runs.jsonl here yet. Run: python3 lab.py pilot")
            return
        rows = [loads(line) for line in RECORDS.read_text().splitlines()]
        table = {}
        for r in rows:
            if r["stage"] == "final":
                table.setdefault(r["seed"], {})[r["method"]] = r["test_loss"]
        pairs = [(s, v["adamw"], v["muon_hybrid"]) for s, v in sorted(table.items())]
    top = max(max(a, b) for _, a, b in pairs) * 1.1
    y = lambda v: 260 - 220 * v / top
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 320" font-family="sans-serif" font-size="13">',
             '<rect width="420" height="320" fill="white"/>']
    for i in range(5):
        v = top * i / 4
        parts.append(f'<line x1="60" x2="400" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="#ddd"/>'
                     f'<text x="52" y="{y(v) + 4:.1f}" text-anchor="end">{v:.2f}</text>')
    for _, a, b in pairs:
        parts.append(f'<line x1="150" x2="310" y1="{y(a):.1f}" y2="{y(b):.1f}" stroke="#888"/>'
                     f'<circle cx="150" cy="{y(a):.1f}" r="5" fill="#1b4cad"/>'
                     f'<circle cx="310" cy="{y(b):.1f}" r="5" fill="#c25a0e"/>')
    parts += ['<text x="150" y="285" text-anchor="middle">AdamW</text>',
              '<text x="310" y="285" text-anchor="middle">Muon hybrid</text>',
              '<text x="16" y="150" text-anchor="middle" transform="rotate(-90 16 150)">Test MSE after 80 updates</text>',
              f'<text x="230" y="308" text-anchor="middle">Each line is one initialization seed (n = {len(pairs)})</text></svg>']
    Path("paired_losses.svg").write_text("\n".join(parts))
    print("wrote paired_losses.svg with", len(pairs), "pairs")


def optimizers():
    value, state = [1.0], AdamW(1, 0.01)
    for g in (0.4, -0.2):
        before = value[0]
        state.step(value, [g])
        print(f"AdamW gradient {g:+.1f}: weight moves by {value[0] - before:+.6f}")
    print("Muon turns [[3, 0], [0, 0.3]] into", [[round(v, 3) for v in r] for r in orthogonalize([[3.0, 0.0], [0.0, 0.3]])])
    s = 0.2
    path = [s]
    for _ in range(6):
        s = 1.5 * s - 0.5 * s ** 3
        path.append(round(s, 4))
    print("cubic Newton-Schulz on 0.2:", path)


def torch_pilot(seeds=range(10, 13)):
    """Same experiment in PyTorch. Uses torch.optim.Muon when this release has it."""
    import torch
    from torch import nn
    torch.set_num_threads(1)
    g = torch.Generator().manual_seed(123)
    x = torch.randn(128, 2, generator=g)
    y = x[:, :1] * x[:, 1:2]

    class HandMuon:
        def __init__(self, weight, lr):
            self.weight, self.rule = weight, Muon(*weight.shape, lr)

        def zero_grad(self):
            self.weight.grad = None

        def step(self):
            values = self.weight.detach().tolist()
            self.rule.step(values, self.weight.grad.tolist())
            with torch.no_grad():
                self.weight.copy_(torch.tensor(values))

    def run(kind, lr, seed, part):
        torch.manual_seed(seed)
        net = nn.Sequential(nn.Linear(2, HIDDEN), nn.Tanh(), nn.Linear(HIDDEN, 1))
        if kind == "adamw":
            tools = [torch.optim.AdamW(net.parameters(), lr=lr, weight_decay=0.0)]
        else:
            first = (torch.optim.Muon([net[0].weight], lr=lr, weight_decay=0.0)
                     if hasattr(torch.optim, "Muon") else HandMuon(net[0].weight, lr))
            tools = [first, torch.optim.AdamW([net[0].bias, *net[2].parameters()], lr=0.01, weight_decay=0.0)]
        for _ in range(STEPS):
            for tool in tools:
                tool.zero_grad()
            (net(x[:64]) - y[:64]).square().mean().backward()
            for tool in tools:
                tool.step()
        with torch.no_grad():
            return (net(x[part]) - y[part]).square().mean().item()

    print("torch", torch.__version__, "built-in Muon:", hasattr(torch.optim, "Muon"))
    val, test = slice(64, 96), slice(96, 128)
    locked = {k: min(rates, key=lambda lr: mean(run(k, lr, s, val) for s in (0, 1))) for k, rates in GRID.items()}
    print("locked rates:", locked)
    pairs = [(s, run("adamw", locked["adamw"], s, test), run("muon_hybrid", locked["muon_hybrid"], s, test)) for s in seeds]
    for seed, a, b in pairs:
        print(seed, round(a, 4), round(b, 4))
    report([b - a for _, a, b in pairs], "Muon hybrid minus AdamW")
    return pairs


SECTIONS = {"optimizers": optimizers, "pilot": pilot, "stats": stats, "figure": figure}

if __name__ == "__main__":
    wanted = argv[1] if len(argv) > 1 else "all"
    if wanted == "torch":
        torch_pilot(range(10, 10 + int(argv[2]) if len(argv) > 2 else 13))
    elif wanted == "all":
        for name, section in SECTIONS.items():
            print(f"\n== {name}")
            section()
    elif wanted in SECTIONS:
        SECTIONS[wanted]()
    else:
        raise SystemExit(__doc__)
