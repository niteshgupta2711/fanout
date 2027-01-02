"""Gates, Circuits and Entanglement: the ideas of the workbook, small enough to read.

    python3 lab.py              every section
    python3 lab.py logic        what NAND can build, and what XOR and NOT cannot
    python3 lab.py reversible   all 24 two-bit gates, and why a Toffoli is something new
    python3 lab.py snapshots    Bennett's trade of time against memory
    python3 lab.py simulator    a state-vector simulator, and a Toffoli from H, T and CNOT
    python3 lab.py copying      the test that CNOT fails as a copy machine
    python3 lab.py kickback     a phase that lands on the control
    python3 lab.py leftovers    a forgotten work qubit ruins interference
    python3 lab.py pairs        entangled pairs against pairs agreed in advance
    python3 lab.py halves       reduced states, Schmidt numbers, monogamy
    python3 lab.py chsh         all 16 plans, the quantum strategy, a search for more
    python3 lab.py ghz          64 plans fail, three qubits do not
    python3 lab.py words        a Clifford simulator for hundreds of qubits
    python3 lab.py closer       how close H and T come to random gates, by length
    python3 lab.py comparator   the design challenge, built and tested

Python standard library only. Qubit 0 is the top wire and the left symbol.
"""

from cmath import exp
from itertools import product
from math import acos, cos, pi, sin, sqrt
from random import Random
from sys import argv

R2 = 1 / sqrt(2)
GATES = {"H": (R2, R2, R2, -R2), "X": (0, 1, 1, 0), "Y": (0, -1j, 1j, 0), "Z": (1, 0, 0, -1),
         "S": (1, 0, 0, 1j), "s": (1, 0, 0, -1j), "T": (1, 0, 0, exp(1j * pi / 4)), "t": (1, 0, 0, exp(-1j * pi / 4))}


def zero(n):
    return [1 + 0j] + [0j] * (2 ** n - 1)


def apply(state, n, gate, target, controls=()):
    """Mix each pair of amplitudes that differs only in the target symbol."""
    a, b, c, d = GATES[gate] if isinstance(gate, str) else gate
    stride = 2 ** (n - 1 - target)
    need = sum(2 ** (n - 1 - q) for q in controls)
    for i in range(2 ** n):
        if not i & stride and i & need == need:
            x, y = state[i], state[i + stride]
            state[i], state[i + stride] = a * x + b * y, c * x + d * y
    return state


def run(state, n, text):
    """'H0 CX01 CCX012' : letters C are controls, the last digit is the target. s, t are the inverses of S, T."""
    for word in text.split():
        k = len(word) - len(word.lstrip("C"))
        wires = [int(ch) for ch in word[k + 1:]]
        apply(state, n, word[k], wires[-1], wires[:-1])
    return state


def chance(state, n, qubit, value):
    return sum(abs(a) ** 2 for i, a in enumerate(state) if i >> (n - 1 - qubit) & 1 == value)


def show(state, n):
    return " ".join(f"{a.real:+.3f}{a.imag:+.3f}i|{i:0{n}b}>" for i, a in enumerate(state) if abs(a) > 1e-9)


def close(u, v, eps=1e-9):
    return all(abs(x - y) < eps for x, y in zip(u, v))


# ---------------------------------------------------------------- unit 1

def logic():
    """Start from the tables of a, b and the constants. Keep adding whatever one more gate can make."""
    start = {(0, 0, 1, 1), (0, 1, 0, 1), (0, 0, 0, 0), (1, 1, 1, 1)}

    def closure(gate):
        known = set(start)
        while True:
            new = {tuple(gate(x, y) for x, y in zip(p, q)) for p in known for q in known} | known
            if new == known:
                return known
            known = new
    nand, xor = closure(lambda x, y: 1 - x * y), closure(lambda x, y: x ^ y)
    print(f"   NAND reaches {len(nand)} of 16 tables, XOR with constants reaches {len(xor)}")
    assert len(nand) == 16 and len(xor) == 8 and (0, 0, 0, 1) not in xor
    print("   the number of ones in the XOR tables:", sorted({sum(t) for t in xor}), "- AND has one")
    print("   Try: use OR as the only gate. Predict the number before you run it.")


def reversible():
    """A reversible gate on n bits is a list that says where each of the 2^n strings goes."""
    from itertools import permutations
    affine = 0
    for p in permutations(range(4)):
        affine += p[3] == p[0] ^ p[1] ^ p[2]                # the three others decide where 11 goes
    print(f"   {affine} of 24 two-bit gates are affine")
    assert affine == 24

    def gate(n, controls, target):
        return tuple(i ^ (1 << target) if all(i >> c & 1 for c in controls) else i for i in range(2 ** n))

    def swaps(p):
        seen, count = set(), 0
        for i in range(len(p)):
            while i not in seen:
                seen.add(i)
                i = p[i]
                count += i not in seen
        return count
    small = [gate(3, c, t) for t in range(3) for c in [()] + [(q,) for q in range(3) if q != t]]
    group, edge = {tuple(range(8))}, [tuple(range(8))]
    while edge:
        edge = [q for q in {tuple(g[x] for x in p) for p in edge for g in small} if q not in group]
        group.update(edge)
    print(f"   NOT and CNOT on 3 wires make {len(group)} of 40320 arrangements. Toffoli among them: {gate(3, (0, 1), 2) in group}")
    assert len(group) == 1344 and gate(3, (0, 1), 2) not in group
    for n in (3, 4, 5):
        print(f"   Toffoli on {n} wires: {swaps(gate(n, (0, 1), 2))} swap(s)")
    assert swaps(gate(4, (0, 1, 2), 3)) == 1 and swaps(gate(4, (0, 1), 2)) == 2
    print("   Try: how many swaps does a CNOT make on 5 wires?")


def snapshots():
    def moves(start, k):
        if k == 0:
            return [start + 1]
        first = moves(start, k - 1)
        return first + moves(start + 2 ** (k - 1), k - 1) + first[::-1]
    for k in range(1, 9):
        on, top, steps = set(), 0, moves(0, k)
        for p in steps:
            assert p == 1 or p - 1 in on, "the snapshot before must exist"
            on ^= {p}
            top = max(top, len(on))
        assert on == {2 ** k} and len(steps) == 3 ** k and top == k + 1
        print(f"   {2 ** k:4} steps: {len(steps):5} moves, {top} snapshots at once")
    print("   Try: cut every level into three parts instead of two and compare moves and snapshots.")


# ---------------------------------------------------------------- unit 3

TOFFOLI = "H2 CX12 t2 CX02 T2 CX12 t2 CX02 T1 T2 H2 CX01 T0 t1 CX01"


def simulator():
    print("   H0 CX01      :", show(run(zero(2), 2, "H0 CX01"), 2))
    print("   H0 CX01 CX12 :", show(run(zero(3), 3, "H0 CX01 CX12"), 3))
    for i in range(8):
        a, b = [0j] * 8, [0j] * 8
        a[i] = b[i] = 1 + 0j
        assert close(run(a, 3, TOFFOLI), run(b, 3, "CCX012"))
    print("   15 gates of type H, T and CNOT equal a Toffoli on all 8 basis states, phases included")
    print("   Try: remove the last three gates. Basis tests of the values still pass. What is wrong?")


def copying():
    fake, real = run(zero(2), 2, "H0 CX01 H0 H1"), run(zero(2), 2, "H0 H1 H0 H1")
    print(f"   test 'both plus': after CNOT {abs(fake[0]) ** 2:.2f}, two real plus states {abs(real[0]) ** 2:.2f}")
    assert abs(abs(fake[0]) ** 2 - 0.5) < 1e-9 and abs(abs(real[0]) ** 2 - 1) < 1e-9
    print("   Try: replace |+> by cos(t)|0> + sin(t)|1>. For which t does the fake copy pass most often?")


def kickback():
    for degrees in (0, 60, 90, 180):
        phi = degrees * pi / 180
        s = run(zero(2), 2, "H0 X1")
        apply(s, 2, (1, 0, 0, exp(1j * phi)), 1, [0])
        run(s, 2, "H0")
        p = chance(s, 2, 0, 0)
        print(f"   phase {degrees:3} degrees on the lower qubit: upper qubit gives 0 with chance {p:.3f}")
        assert abs(p - cos(phi / 2) ** 2) < 1e-9 and abs(chance(s, 2, 1, 1) - 1) < 1e-9
    print("   Try: start the lower qubit in |+>. Does it still come out unchanged?")


def leftovers():
    for name, text in (("nothing between", "H0 H0"), ("leftover copy", "H0 CX01 H0"), ("copy, then removed", "H0 CX01 CX01 H0")):
        print(f"   {name:20} upper qubit gives 0 with chance {chance(run(zero(2), 2, text), 2, 0, 0):.2f}")
    assert abs(chance(run(zero(2), 2, "H0 CX01 H0"), 2, 0, 0) - 0.5) < 1e-9
    print("   Try: between the gates, turn the lower qubit by only 30 degrees when the upper one is 1.")


# ---------------------------------------------------------------- unit 4

def turn(angle):
    """Filter at this angle: turn the photon back by it, then ask 0 or 1."""
    return cos(angle), sin(angle), -sin(angle), cos(angle)


def measure(state, n, qubit, rng):
    value = int(rng.random() >= chance(state, n, qubit, 0))
    p = chance(state, n, qubit, value)
    for i in range(len(state)):
        state[i] = state[i] / sqrt(p) if i >> (n - 1 - qubit) & 1 == value else 0j
    return value


def pairs():
    rng, shots = Random(2), 4000
    for a, b in ((0, 0), (45, 45), (0, 30), (20, 80)):
        same = [0, 0]
        for _ in range(shots):
            for kind in (0, 1):
                s = run(zero(2), 2, "H0 CX01") if kind == 0 else run(zero(2), 2, "X0 X1" if rng.random() < 0.5 else "")
                apply(s, 2, turn(a * pi / 180), 0)
                apply(s, 2, turn(b * pi / 180), 1)
                same[kind] += measure(s, 2, 0, rng) == measure(s, 2, 1, rng)
        want = cos((a - b) * pi / 180) ** 2
        print(f"   filters {a:2} and {b:2}: equal answers {same[0] / shots:.3f} entangled (rule {want:.3f}), {same[1] / shots:.3f} gloves")
        assert abs(same[0] / shots - want) < 0.04
    print("   Try: find two angles where gloves agree more often than entangled pairs.")


def halves():
    rng = Random(5)
    for _ in range(300):
        v = [complex(rng.gauss(0, 1), rng.gauss(0, 1)) for _ in range(4)]
        size = sqrt(sum(abs(x) ** 2 for x in v))
        a, b, c, d = (x / size for x in v)
        p, q = abs(a) ** 2 + abs(b) ** 2, abs(c) ** 2 + abs(d) ** 2
        off = a * c.conjugate() + b * d.conjugate()
        arrow, strength = sqrt((p - q) ** 2 + 4 * abs(off) ** 2), 2 * abs(a * d - b * c)
        big, small = (1 + arrow) / 2, (1 - arrow) / 2
        assert abs(arrow ** 2 + strength ** 2 - 1) < 1e-9 and abs(2 * sqrt(max(0, big * small)) - strength) < 1e-6
    print("   300 random pairs: arrow^2 + entanglement^2 = 1 every time")
    print(f"   last one: entanglement {strength:.3f}, Schmidt numbers {sqrt(big):.3f} and {sqrt(small):.3f}")
    print("   Try: what is the average entanglement of a random pair? Guess first.")


# ---------------------------------------------------------------- unit 5

def chsh():
    best = max(sum((a[x] ^ b[y]) == (x & y) for x, y in product((0, 1), repeat=2))
               for a in product((0, 1), repeat=2) for b in product((0, 1), repeat=2))
    print(f"   best of 16 plans: {best} of 4")
    assert best == 3
    rng, wins, n = Random(7), 0, 6000
    A, B = (0, pi / 4), (pi / 8, -pi / 8)
    for _ in range(n):
        x, y = rng.randrange(2), rng.randrange(2)
        s = run(zero(2), 2, "H0 CX01")
        apply(s, 2, turn(A[x]), 0)
        apply(s, 2, turn(B[y]), 1)
        wins += measure(s, 2, 0, rng) ^ measure(s, 2, 1, rng) == x & y
    print(f"   quantum players: {wins / n:.3f} of {n} rounds (limit {0.5 + R2 / 2:.4f})")
    assert abs(wins / n - 0.8536) < 0.03
    top = 0
    for _ in range(20000):
        a, a2, b, b2 = (rng.uniform(0, pi) for _ in range(4))
        top = max(top, cos(2 * (a - b)) + cos(2 * (a - b2)) + cos(2 * (a2 - b)) - cos(2 * (a2 - b2)))
    print(f"   20000 random settings: largest S {top:.3f}, never above {2 * sqrt(2):.3f}")
    assert top <= 2 * sqrt(2) + 1e-9
    print("   Try: let the pair be 00 or 11 at random. Which share do the same angles win now?")


def ghz():
    rows = ("XXX", 1), ("XYY", -1), ("YXY", -1), ("YYX", -1)
    best = 0
    for plan in product((1, -1), repeat=6):
        table = {"X": plan[:3], "Y": plan[3:]}
        best = max(best, sum(table[w[0]][0] * table[w[1]][1] * table[w[2]][2] == need for w, need in rows))
    print(f"   best of 64 plans: {best} of 4 rows")
    assert best == 3
    rng = Random(3)
    for word, need in rows:
        for _ in range(200):
            s = run(zero(3), 3, "H0 CX01 CX12")
            for q, letter in enumerate(word):
                run(s, 3, f"H{q}" if letter == "X" else f"s{q} H{q}")
            got = 1
            for q in range(3):
                got *= 1 - 2 * measure(s, 3, q, rng)
            assert got == need
    print("   three qubits: all 4 rows right in 800 of 800 runs")
    print("   Try: replace the GHZ state by 000 or 111 at random and count again.")


# ---------------------------------------------------------------- unit 6

class Words:
    """The n Pauli words that fix the state, as bits x, z and a sign for each word."""

    def __init__(self, n):
        self.n = n
        self.rows = [[[0] * n, [int(i == j) for j in range(n)], 0] for i in range(n)]

    def gate(self, name, *q):
        for row in self.rows:
            x, z, a = row[0], row[1], q[0]
            if name == "H":
                row[2] ^= x[a] & z[a]
                x[a], z[a] = z[a], x[a]
            elif name == "S":
                row[2] ^= x[a] & z[a]
                z[a] ^= x[a]
            else:
                b = q[1]
                row[2] ^= x[a] & z[b] & (x[b] ^ z[a] ^ 1)
                x[b] ^= x[a]
                z[a] ^= z[b]

    @staticmethod
    def times(p, q):
        """Product of two commuting words; i counts the factors i on the way."""
        i = 2 * (p[2] + q[2])
        for a, b, c, d in zip(p[0], p[1], q[0], q[1]):
            if a and b:
                i += d - c
            elif a:
                i += d * (2 * c - 1)
            elif b:
                i += c * (1 - 2 * d)
        return [[a ^ c for a, c in zip(p[0], q[0])], [b ^ d for b, d in zip(p[1], q[1])], i % 4 // 2]

    def measure(self, q, rng):
        clash = [k for k, row in enumerate(self.rows) if row[0][q]]
        if clash:
            first = self.rows[clash[0]]
            for k in clash[1:]:
                self.rows[k] = self.times(self.rows[k], first)
            value = rng.randrange(2)
            self.rows[clash[0]] = [[0] * self.n, [int(j == q) for j in range(self.n)], value]
            return value, "coin"
        rows = [[r[0][:], r[1][:], r[2]] for r in self.rows]          # find Z_q as a product of words
        total, want = [[0] * self.n, [0] * self.n, 0], [0] * self.n + [int(j == q) for j in range(self.n)]
        left = 0
        for col in range(2 * self.n):
            hit = next((k for k in range(left, self.n) if (rows[k][0] + rows[k][1])[col]), None)
            if hit is None:
                continue
            rows[left], rows[hit] = rows[hit], rows[left]
            for k in range(self.n):
                if k != left and (rows[k][0] + rows[k][1])[col]:
                    rows[k] = self.times(rows[k], rows[left])
            if want[col] != (total[0] + total[1])[col]:
                total = self.times(total, rows[left])
            left += 1
        return total[2], "certain"


def words():
    rng = Random(11)
    for _ in range(60):                                                # compare with amplitudes on 4 qubits
        w, s = Words(4), zero(4)
        for _ in range(25):
            g = rng.choice("HSC")
            a, b = rng.sample(range(4), 2)
            w.gate(g, a, b) if g == "C" else w.gate(g, a)
            run(s, 4, f"CX{a}{b}" if g == "C" else f"{g}{a}")
        for q in range(4):
            p = chance(s, 4, q, 1)
            value, how = w.measure(q, rng)
            assert (how == "coin") == (abs(p - 0.5) < 1e-9) and (how == "coin" or abs(p - value) < 1e-9)
            keep = chance(s, 4, q, value)
            s = [a / sqrt(keep) if i >> (3 - q) & 1 == value else 0j for i, a in enumerate(s)]
    print("   60 random circuits on 4 qubits: words and amplitudes agree on every answer")
    n = 200
    big = Words(n)
    big.gate("H", 0)
    for q in range(n - 1):
        big.gate("C", q, q + 1)
    first = big.measure(0, rng)
    last = big.measure(n - 1, rng)
    print(f"   {n} linked qubits: first answer {first}, last answer {last}, table of {n * (2 * n + 1)} bits")
    assert first[1] == "coin" and last == (first[0], "certain")
    print("   Try: add an S on qubit 0 before the measurements. Does any answer change?")


def closer():
    """Breadth-first over products of H and T; keep each new rotation once (as a unit quaternion, sign ignored)."""
    def mul(p, q):
        a, b, c, d = p
        e, f, g, h = q
        return (a * e - b * f - c * g - d * h, a * f + b * e + c * h - d * g, a * g - b * h + c * e + d * f, a * h + b * g - c * f + d * e)

    def key(p):
        r = tuple(round(x, 7) + 0.0 for x in p)
        return max(r, tuple(-x + 0.0 for x in r))
    H, T = (0, R2, 0, R2), (cos(pi / 8), 0, 0, sin(pi / 8))
    rng, goals = Random(4), []
    for _ in range(12):
        v = [rng.gauss(0, 1) for _ in range(4)]
        size = sqrt(sum(x * x for x in v))
        goals.append([x / size for x in v])
    seen, edge, best = {key((1, 0, 0, 0))}, [(1, 0, 0, 0)], [9] * 12
    for length in range(1, 31):
        new = []
        for p in edge:
            for g in (H, T):
                q = mul(g, p)
                k = key(q)
                if k not in seen:
                    seen.add(k)
                    new.append(q)
        edge = new
        for k, (w, x, y, z) in enumerate(goals):
            best[k] = min(best[k], sqrt(max(0, 2 - 2 * max(abs(a * w + b * x + c * y + d * z) for a, b, c, d in edge))))
        if length % 5 == 0:
            print(f"   length {length:2}: {len(seen):6} different gates, distance to 12 random goals: mean {sum(best) / 12:.3f}")
    assert sum(best) / 12 < 0.06
    theta = 2 * acos(cos(pi / 8) ** 2)
    print(f"   the turn T H T H goes round by {theta * 180 / pi:.3f} degrees and never closes")
    print("   Try: replace T by S. After which length does the list stop growing?")


def comparator():
    """Wires: a1 a0 b1 b0 r w. Flip r exactly when a > b, give everything else back."""
    four = "X2 X3 CCX024 CX02 CCX135 CCX254 CCX135 CX02 X2 X3"
    three = "X2 X3 CCX135 CX50 CX52 CCX024 CX54 CX52 CX50 CCX135 X2 X3"
    for name, text in (("4 Toffolis", four), ("3 Toffolis", three), ("no cleaning", four.replace("CCX254 CCX135", "CCX254"))):
        good = clean = 0
        for i in range(32):
            s = [0j] * 64
            s[2 * i] = 1 + 0j
            out = max(range(64), key=lambda k, s=run(s, 6, text): abs(s[k]))
            a, b = i >> 3, i >> 1 & 3
            good += out >> 1 == i ^ int(a > b)
            clean += out & 1 == 0
        s = run(run(run(zero(6), 6, "X4 H4 H0 H1 H2 H3"), 6, text), 6, "H0 H1 H2 H3")
        p = sum(abs(x) ** 2 for i, x in enumerate(s) if i >> 2 == 0)
        want = (sum(-1 if a > b else 1 for a in range(4) for b in range(4)) / 16) ** 2
        print(f"   {name:12} values right {good}/32, work qubit clean {clean}/32, sign test {p:.4f} (should be {want:.4f})")
        assert good == 32 and (abs(p - want) < 1e-9) == (name != "no cleaning")
    print("   Try: put a stray Z on wire 1. Which columns notice?")


SECTIONS = {f.__name__: f for f in (logic, reversible, snapshots, simulator, copying, kickback, leftovers,
                                    pairs, halves, chsh, ghz, words, closer, comparator)}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
