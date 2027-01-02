"""One-qubit lab: every idea in the workbook, built from plain Python numbers.

    python3 lab.py            every section
    python3 lab.py filters    photons through polarising filters, one at a time
    python3 lab.py zeno       turning a photon with many small questions
    python3 lab.py paths      the two-path machine, with and without a block
    python3 lab.py bomb       finding a bomb without an explosion
    python3 lab.py basis      one state, three questions
    python3 lab.py rotate     matrices as rotations of the Bloch ball
    python3 lab.py unsure     the uncertainty rule on random states
    python3 lab.py two_bits   two bits in one qubit, ask for either one
    python3 lab.py guess      the Helstrom bound: nobody beats it
    python3 lab.py povm       never wrong, sometimes silent
    python3 lab.py tomo       reading an unknown state from many copies

Python standard library only. A state is a pair of complex numbers.
"""
import cmath
import math
import random
import sys

R2 = math.sqrt(2)
ZERO, ONE = (1, 0), (0, 1)
PLUS, MINUS = (1 / R2, 1 / R2), (1 / R2, -1 / R2)
PLUS_I = (1 / R2, 1j / R2)


def inner(a, b):
    """<a|b>: conjugate the left state."""
    return sum(complex(x).conjugate() * y for x, y in zip(a, b))


def chance(a, psi):
    return abs(inner(a, psi)) ** 2


def apply(m, psi):
    return tuple(sum(m[i][j] * psi[j] for j in (0, 1)) for i in (0, 1))


def mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in (0, 1)) for j in (0, 1)]
            for i in (0, 1)]


def outer(a):
    return [[a[i] * complex(a[j]).conjugate() for j in (0, 1)]
            for i in (0, 1)]


def bloch(psi):
    a, b = psi
    c = complex(a).conjugate() * b
    return 2 * c.real, 2 * c.imag, abs(a) ** 2 - abs(b) ** 2


def at_angle(deg):
    """Photon polarised at this angle from the vertical."""
    return math.cos(math.radians(deg)), math.sin(math.radians(deg))


def random_state(rng):
    v = [complex(rng.gauss(0, 1), rng.gauss(0, 1)) for _ in (0, 1)]
    n = math.sqrt(sum(abs(x) ** 2 for x in v))
    return tuple(x / n for x in v)


def through(photon, axis, rng):
    """Send one photon at a filter. Returns the new photon or None."""
    f = at_angle(axis)
    return f if rng.random() < chance(f, photon) else None


def filters():
    """Try: move the middle filter to 20 degrees. Predict the share first."""
    rng, n = random.Random(1), 200_000
    for axes in ([0, 90], [0, 45, 90], [0, 30, 60, 90]):
        out = 0
        for _ in range(n):
            p = at_angle(rng.uniform(0, 180))      # lamp light
            for a in axes:
                p = through(p, a, rng)
                if p is None:
                    break
            out += p is not None
        want = 0.5
        for a, b in zip(axes, axes[1:]):
            want *= math.cos(math.radians(b - a)) ** 2
        print(f"  filters at {axes}: {out / n:.4f} of the photons pass, "
              f"predicted {want:.4f}")
        assert abs(out / n - want) < 0.005


def zeno():
    """Try: add a loss of 5% per filter. Which n is best now?"""
    for n in (1, 2, 3, 10, 100, 1000):
        p = math.cos(math.pi / 2 / n) ** (2 * n)
        bound = 1 - math.pi ** 2 / 4 / n
        print(f"  {n:5d} steps: {p:.4f} survive, lower bound {bound:.4f}")
        assert p >= bound
    lossy = {n: (0.95 * math.cos(math.pi / 2 / n) ** 2) ** n
             for n in range(1, 100)}
    best = max(lossy, key=lossy.get)
    print(f"  with 5% loss per filter the best number is {best}, "
          f"{lossy[best]:.3f} survive")


SPLIT = [[1 / R2, 1j / R2], [1j / R2, 1 / R2]]


def paths():
    """Try: make splitter 1 uneven. Does B still go dark?"""
    for phi in (0, 60, 90, 120, 180):
        lower, upper = apply(SPLIT, ZERO)          # upper = reflected
        upper *= cmath.exp(1j * math.radians(phi))
        b, a = apply(SPLIT, (lower, upper))        # B: lower goes straight
        pa, pb = abs(a) ** 2, abs(b) ** 2
        print(f"  plate {phi:3d} degrees: A {pa:.3f}  B {pb:.3f}")
        assert abs(pa - math.cos(math.radians(phi / 2)) ** 2) < 1e-12
    lower, upper = apply(SPLIT, ZERO)
    b, a = apply(SPLIT, (0, upper))
    print(f"  lower path blocked: A {abs(a) ** 2:.2f}  B {abs(b) ** 2:.2f}  "
          f"block {abs(lower) ** 2:.2f}")


def bomb():
    """Try: n = 5 and n = 100 rounds in the better version."""
    rng, boxes = random.Random(2), 100_000
    found = boom = 0
    for _ in range(boxes):
        while True:
            u = rng.random()
            if u < 0.5:
                boom += 1
                break
            if u < 0.75:
                found += 1
                break                              # else: A, try again
    print(f"  simple version: {found / boxes:.3f} found, "
          f"{boom / boxes:.3f} exploded")
    assert abs(found / boxes - 1 / 3) < 0.01
    for n in (5, 25, 100):
        stay = math.cos(math.pi / 2 / n) ** 2
        ok = sum(all(rng.random() < stay for _ in range(n))
                 for _ in range(5000))
        print(f"  {n:3d} small steps: {ok / 5000:.3f} found unexploded")


def basis():
    """Try: a state of your own. Is there always one certain question?"""
    psi = (0.8, 0.6)
    for name, yes in (("0/1", ZERO), ("+/-", PLUS), ("+i/-i", PLUS_I)):
        print(f"  question {name:6s}: first answer with chance "
              f"{chance(yes, psi):.3f}")
    print("  Bloch arrow:", tuple(round(c, 3) for c in bloch(psi)))
    rng = random.Random(3)
    for _ in range(1000):
        a, b = random_state(rng), random_state(rng)
        dot = sum(x * y for x, y in zip(bloch(a), bloch(b)))
        assert abs(chance(a, b) - (1 + dot) / 2) < 1e-9
    print("  |<a|b>|^2 = (1 + a.b)/2 held for 1000 random pairs")


X = [[0, 1], [1, 0]]
Y = [[0, -1j], [1j, 0]]
Z = [[1, 0], [0, -1]]


def rot(n, deg):
    c, s = math.cos(math.radians(deg / 2)), math.sin(math.radians(deg / 2))
    return [[c * (i == j) - 1j * s * (n[0] * X[i][j] + n[1] * Y[i][j]
                                      + n[2] * Z[i][j])
             for j in (0, 1)] for i in (0, 1)]


def rotate():
    """Try: swap the order of the two turns and look at the axis."""
    psi = apply(rot((0, 1, 0), 90), ZERO)
    print("  0 turned by 90 about y:", [round(c, 3) for c in bloch(psi)])
    full = rot((0, 0, 1), 360)
    print("  a full turn gives the matrix entry", round(full[0][0].real, 3))
    u = mul(rot((0, 1, 0), 90), rot((1, 0, 0), 90))
    angle = 2 * math.degrees(math.acos((u[0][0] + u[1][1]).real / 2))
    print(f"  90 about x, then 90 about y = one turn of {angle:.1f} degrees")
    assert abs(angle - 120) < 1e-9


def unsure():
    """Try: print the states where the gap is smallest."""
    rng, gap = random.Random(4), 9.0
    for _ in range(20_000):
        x, y, z = bloch(random_state(rng))
        left = math.sqrt(max(0, 1 - x * x) * max(0, 1 - z * z))
        assert left >= abs(y) - 1e-9
        gap = min(gap, left - abs(y))
    print(f"  20000 random states: never below the floor, "
          f"closest gap {gap:.6f}")


def two_bits():
    """Try: put the four states on the corners of a flat rectangle."""
    rng, n = random.Random(5), 200_000
    spot = {(0, 0): 45, (1, 0): 135, (1, 1): 225, (0, 1): 315}
    bit = qubit = 0
    for _ in range(n):
        msg = (rng.randint(0, 1), rng.randint(0, 1))
        ask = rng.randint(0, 1)
        bit += msg[ask] == (msg[0] if ask == 0 else rng.randint(0, 1))
        psi = at_angle(spot[msg] / 2)
        yes = ZERO if ask == 0 else PLUS
        got = 0 if rng.random() < chance(yes, psi) else 1
        qubit += got == msg[ask]
    print(f"  one bit:   right in {bit / n:.3f}")
    print(f"  one qubit: right in {qubit / n:.3f}, "
          f"theory {math.cos(math.pi / 8) ** 2:.3f}")
    assert qubit / n > 0.84 and bit / n < 0.76


def guess():
    """Try: unequal prior chances. When is measuring pointless?"""
    a, b = ZERO, PLUS
    s = abs(inner(a, b))
    bound = (1 + math.sqrt(1 - s * s)) / 2
    rng, best = random.Random(6), 0
    for _ in range(50_000):
        n = random_state(rng)
        best = max(best, (chance(n, a) + 1 - chance(n, b)) / 2)
    print(f"  bound {bound:.5f}, best of 50000 random questions {best:.5f}")
    assert best <= bound + 1e-12


def povm():
    """Try: a pair of states that are closer together."""
    a, b, rng = ZERO, PLUS, random.Random(7)
    c = 1 / (1 + 1 / R2)
    ea, eb = outer(MINUS), outer(ONE)
    rest = [[(i == j) - c * (ea[i][j] + eb[i][j]) for j in (0, 1)]
            for i in (0, 1)]
    det = (rest[0][0] * rest[1][1] - rest[0][1] * rest[1][0]).real
    print(f"  the silent answer is allowed: determinant {abs(det):.6f}")
    right = wrong = 0
    for _ in range(100_000):
        name, psi = rng.choice((("a", a), ("b", b)))
        u, pa, pb = rng.random(), c * chance(MINUS, psi), c * chance(ONE, psi)
        said = "a" if u < pa - 1e-15 else "b" if u < pa + pb - 1e-15 else ""
        right += said == name
        wrong += said not in ("", name)
    print(f"  certain and right {right / 1e5:.3f} "
          f"(theory {1 - 1 / R2:.3f}), wrong {wrong}")
    assert wrong == 0


def tomo():
    """Try: a state on the surface. How often is the estimate outside?"""
    rng = random.Random(8)
    true = bloch(random_state(rng))
    for n in (100, 400, 1600, 6400, 25600):
        errs, out = [], 0
        for _ in range(20):
            est = [2 * sum(rng.random() < (1 + t) / 2 for _ in range(n)) / n
                   - 1 for t in true]
            errs.append(math.dist(est, true))
            out += math.hypot(*est) > 1
        print(f"  {n:6d} shots per axis: average error "
              f"{sum(errs) / 20:.4f}, outside the ball {out} of 20")


SECTIONS = [filters, zeno, paths, bomb, basis, rotate, unsure, two_bits,
            guess, povm, tomo]

if __name__ == "__main__":
    wanted = sys.argv[1:]
    names = {f.__name__: f for f in SECTIONS}
    for w in wanted:
        if w not in names:
            sys.exit(f"No section '{w}'. Choose from: {', '.join(names)}")
    for f in SECTIONS:
        if not wanted or f.__name__ in wanted:
            print(f"\n== {f.__name__} ==")
            f()
            print("  " + f.__doc__.strip())
