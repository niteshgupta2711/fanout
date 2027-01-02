"""Workbook 03 lab: quantum cryptography and information, small enough to read.

    python3 lab.py             every section
    python3 lab.py pad         XOR, perfect secrecy by counting, and the key used twice
    python3 lab.py rng         a predictable generator, and how Eve finds its rule
    python3 lab.py tag         a one-time tag: a forger is right 1 time in p
    python3 lab.py bb84        the whole protocol with state vectors, and four kinds of Eve
    python3 lab.py repair      halving with parities: find and fix every wrong bit
    python3 lab.py squeeze     random XORs wash out what Eve knows
    python3 lab.py decoy       twins in a laser flash, and what dim flashes reveal
    python3 lab.py dense       superdense coding, all four messages
    python3 lab.py teleport    teleportation of a random qubit, and Bob without the call
    python3 lab.py bell        E91: key and CHSH value from the same pairs
    python3 lab.py wait        repeater links with and without memory
    python3 lab.py money       two forgers and a quantum banknote
    python3 lab.py lwe         a bit locked with noisy equations
    python3 lab.py lamport     a one-time signature, and the second use that breaks it

Python standard library only. The random numbers are seeded, so each run shows the same.
This is for learning. Never protect real data with it.
The asserts compare each result with the theory for the numbers given here. If you change
an experiment, one of them may stop the program: then change the expected value as well.
"""

from collections import Counter
from hashlib import sha256
from itertools import product
from math import cos, exp, factorial, log2, pi, sin, sqrt
from random import Random
from sys import argv

R2 = sqrt(0.5)


def h(p):
    """Binary entropy in bits."""
    return 0.0 if p <= 0 or p >= 1 else -p * log2(p) - (1 - p) * log2(1 - p)


# ---------- a tiny simulator: a state is a list of 2**n amplitudes, qubit 0 on the left ----------
I = [[1, 0], [0, 1]]
X = [[0, 1], [1, 0]]
Z = [[1, 0], [0, -1]]
H = [[R2, R2], [R2, -R2]]


def gate(state, g, q, n):
    """Apply the 2x2 matrix g to qubit q of n."""
    out, bit = [0j] * len(state), 1 << (n - 1 - q)
    for i, amp in enumerate(state):
        col = 1 if i & bit else 0
        out[i & ~bit] += g[0][col] * amp
        out[i | bit] += g[1][col] * amp
    return out


def cnot(state, control, target, n):
    c, t = 1 << (n - 1 - control), 1 << (n - 1 - target)
    return [state[i ^ t] if i & c else state[i] for i in range(len(state))]


def measure(state, q, n, rng):
    """Read qubit q in the basis |0>, |1>. Returns the bit and the new state."""
    bit = 1 << (n - 1 - q)
    p1 = sum(abs(a) ** 2 for i, a in enumerate(state) if i & bit)
    r = 1 if rng.random() < p1 else 0
    norm = sqrt(p1 if r else 1 - p1)
    return r, [a / norm if bool(i & bit) == bool(r) else 0j for i, a in enumerate(state)]


def pad():
    rng = Random(1)
    xor = lambda a, b: bytes(x ^ y for x, y in zip(a, b))
    m1, m2 = b"ATTACK AT NOON", b"RETREAT AT SIX"
    key = bytes(rng.randrange(256) for _ in m1)
    c1, c2 = xor(m1, key), xor(m2, key)
    print("ciphertext       ", c1.hex(" "))
    print("opened again     ", xor(c1, key).decode())
    assert xor(c1, key) == m1
    fake = xor(c1, b"ALL IS WELL OK")
    print("another key gives", xor(c1, fake).decode(), "- every message has its own key")
    print("key used twice   ", "c1 xor c2 == m1 xor m2:", xor(c1, c2) == xor(m1, m2))
    print("Eve guesses m1   ", "and reads m2:", xor(xor(c1, c2), m1).decode())
    table = Counter((m, m ^ k) for m in range(4) for k in range(4))
    assert all(v == 1 for v in table.values()) and len(table) == 16
    print("2-bit messages, 2-bit keys: every ciphertext comes from every message exactly once")
    print("Try: make the key one byte shorter and repeat it. Which letters can Eve get?")


def rng():
    def rule(x):
        return (5 * x + 3) % 64
    seq = [1]
    for _ in range(9):
        seq.append(rule(seq[-1]))
    print("output:", seq)
    fits = [(a, b) for a in range(64) for b in range(64) if all((a * x + b) % 64 == y for x, y in zip(seq[:3], seq[1:4]))]
    print("Eve sees the first four numbers. Rules a*x+b mod 64 that fit:", fits)
    a, b = fits[0]
    guess = seq[3]
    for real in seq[4:]:
        guess = (a * guess + b) % 64
        assert guess == real
    print("She predicts all later numbers correctly. Use the secrets module for real keys.")
    print("Try: change the rule to (4*x + 3) % 64 and look at the numbers after the third.")


def tag():
    p, message, seen = 11, 3, 5
    keys = [(a, b) for a in range(p) for b in range(p) if (a * message + b) % p == seen]
    print(f"Eve saw message {message} with tag {seen}. Keys that fit: {len(keys)} of {p * p}")
    for other in (4, 7, 10):
        hits = Counter((a * other + b) % p for a, b in keys)
        assert set(hits.values()) == {1} and len(hits) == p
    print("For any other message, each of the 11 tags is right for exactly one of these keys.")
    both = [(a, b) for a, b in keys if (a * 7 + b) % p == 2]
    print("After a second message with the same key, one key is left:", both)
    assert len(both) == 1
    print("Try: replace 11 by 15, which is not a prime, and test message 8 against message 3.")


# ---------- BB84 ----------
def photon(bit, alphabet):
    """+ alphabet: |0>, |1>.  x alphabet: |+>, |->."""
    v = [1.0, 0.0] if bit == 0 else [0.0, 1.0]
    return gate(v, H, 0, 1) if alphabet else v


def look(state, angle, rng):
    """Measure along a filter at this angle (in degrees of polarisation). Returns bit, new state."""
    a = angle * pi / 180
    yes, no = [cos(a), sin(a)], [-sin(a), cos(a)]
    p = abs(yes[0] * state[0] + yes[1] * state[1]) ** 2
    return (0, yes) if rng.random() < p else (1, no)


def run_bb84(n, eve, rng):
    kept = wrong = right_guess = 0
    for _ in range(n):
        bit, a = rng.randrange(2), rng.randrange(2)
        state, guess = photon(bit, a), rng.randrange(2)
        if eve == "random alphabet":
            e = rng.randrange(2)
            guess, state = look(state, 45 * e, rng)
        elif eve == "always +":
            guess, state = look(state, 0, rng)
        elif eve == "22.5 degrees":
            guess, state = look(state, 22.5, rng)
        b = rng.randrange(2)
        result, _ = look(state, 45 * b, rng)
        if a == b:
            kept += 1
            wrong += result != bit
            right_guess += guess == bit
    return kept, wrong / kept, right_guess / kept


def bb84():
    rng, n = Random(7), 40000
    print(f"{n} photons each time")
    print("Eve               kept    errors   Eve's guess is right")
    want = {"nobody": (0, .5), "random alphabet": (.25, .75), "always +": (.25, .75), "22.5 degrees": (.25, .8536)}
    for eve, (e0, g0) in want.items():
        kept, e, g = run_bb84(n, eve, rng)
        print(f"{eve:16} {kept:6}   {100 * e:5.1f}%   {100 * g:5.1f}%")
        assert abs(e - e0) < .012 and abs(g - g0) < .012
    print("Same 25% for every filter. At 22.5 degrees she guesses more often, but never knows for sure.")
    print("Chance that 20 compared bits show nothing:", round(.75 ** 20, 5))
    print("Try: let Eve touch only a third of the photons. Which error rate do you expect?")


def repair():
    rng, n, e = Random(5), 4096, .03
    alice = [rng.randrange(2) for _ in range(n)]
    bob = [b ^ (rng.random() < e) for b in alice]
    print(f"{n} bits, {sum(a != b for a, b in zip(alice, bob))} wrong")
    said, order, size = 0, list(range(n)), 24
    for round_ in range(1, 9):
        fixed = 0
        for s in range(0, n, size):
            block = order[s:s + size]
            said += 1
            if sum(alice[i] ^ bob[i] for i in block) % 2 == 0:
                continue
            while len(block) > 1:
                half = block[:len(block) // 2]
                said += 1
                block = half if sum(alice[i] ^ bob[i] for i in half) % 2 else block[len(half):]
            bob[block[0]] ^= 1
            fixed += 1
        left = sum(a != b for a, b in zip(alice, bob))
        print(f"round {round_}: blocks of {size:4}, fixed {fixed:3}, still wrong {left}")
        rng.shuffle(order)
        size = min(2 * size, n // 2)
    assert alice == bob
    print(f"said aloud: {said} bits = {said / n:.3f} per bit. Shannon's limit h(0.03) = {h(e):.3f}")
    print("Try: start with blocks of 8, then of 100. One says too much, the other leaves errors. Why?")


def squeeze():
    rng = Random(3)
    g = .75
    for k in (1, 2, 4, 8):
        hits = 0
        for _ in range(40000):
            a = [rng.randrange(2) for _ in range(k)]
            eve = [b if rng.random() < g else 1 - b for b in a]
            hits += sum(a) % 2 == sum(eve) % 2
        exact = .5 * (1 + (2 * g - 1) ** k)
        print(f"XOR of {k} bits: Eve is right {hits / 40000:.3f}, formula {exact:.3f}")
        assert abs(hits / 40000 - exact) < .01
    # Eve knows 3 of 8 bits; squeeze to 3 bits with random XORs. How far from uniform is the result?
    bad, trials = 0, 400
    for _ in range(trials):
        rows = [rng.randrange(1, 256) for _ in range(3)]
        seen = Counter(tuple(bin(r & x).count("1") % 2 for r in rows) for x in range(32))   # the 3 known bits are 0
        bad += sum(abs(seen[o] / 32 - 1 / 8) for o in product((0, 1), repeat=3)) / 2
    print(f"8 bits, Eve knows 3, keep 3: average distance from a perfect key {bad / trials:.3f}")
    print(f"limit from the theorem: {.5 * sqrt(2 ** (3 - 5)):.3f}")
    assert bad / trials < .25
    print("Try: keep 5 bits, then only 1. Each bit you give up halves the squared limit.")


def decoy():
    mu, nu, eta = .5, .1, .01
    pois = lambda m, k: exp(-m) * m ** k / factorial(k)
    clicks = lambda m, Y: sum(pois(m, k) * Y(k) for k in range(30))
    honest = lambda k: 1 - (1 - eta) ** k
    q = clicks(mu, honest)
    multi = sum(pois(mu, k) for k in range(2, 30))
    evil = lambda k: 0 if k < 2 else q / multi
    print(f"signal {mu}, decoy {nu} photons per flash, survival {eta}")
    for name, Y in (("honest line", honest), ("Eve blocks single photons", evil)):
        a, b = clicks(mu, Y), clicks(nu, Y)
        y1 = mu / (mu * nu - nu * nu) * (b * exp(nu) - a * exp(mu) * nu * nu / mu ** 2)
        print(f"{name:26} signal {a:.6f}  decoy {b:.6f}  single photons arrive at least {max(0, y1):.5f} (true {Y(1):.5f})")
        assert max(0, y1) <= Y(1) + 1e-12
    print("The signal rate is the same in both rows. Only the decoys tell the difference.")
    print("Try: make the line ten times worse (eta = 0.001). Does the limit stay close to the true value?")


def dense():
    rng = Random(2)
    for z, x in product((0, 1), repeat=2):
        s = cnot(gate([1, 0, 0, 0], H, 0, 2), 0, 1, 2)
        if x:
            s = gate(s, X, 0, 2)
        if z:
            s = gate(s, Z, 0, 2)
        half = abs(s[2]) ** 2 + abs(s[3]) ** 2
        s = gate(cnot(s, 0, 1, 2), H, 0, 2)
        a, s = measure(s, 0, 2, rng)
        b, s = measure(s, 1, 2, rng)
        print(f"message {z}{x}: Eve would read 1 with chance {half:.2f}, Bob reads {a}{b}")
        assert (a, b) == (z, x) and abs(half - .5) < 1e-12
    print("Try: start with |00> in place of the Bell pair. Which bit still arrives?")


def teleport():
    rng = Random(11)
    t, f = 1.1, 0.7
    psi = [complex(cos(t / 2)), sin(t / 2) * complex(cos(f), sin(f))]
    seen, ones = Counter(), 0
    for _ in range(4000):
        s = [0j] * 8
        for q in (0, 1):
            s[4 * q] = s[4 * q + 3] = psi[q] * R2
        s = gate(cnot(s, 0, 1, 3), H, 0, 3)
        z, s = measure(s, 0, 3, rng)
        x, s = measure(s, 1, 3, rng)
        bob = [s[4 * z + 2 * x], s[4 * z + 2 * x + 1]]
        ones += rng.random() < abs(bob[1]) ** 2
        if x:
            bob = gate(bob, X, 0, 1)
        if z:
            bob = gate(bob, Z, 0, 1)
        overlap = abs(sum(a.conjugate() * b for a, b in zip(psi, bob))) ** 2
        assert abs(overlap - 1) < 1e-9
        seen[z, x] += 1
    print("results z x:", dict(sorted(seen.items())))
    print("fidelity after the repair: 1 in all 4,000 runs")
    print(f"without the call Bob reads 1 in {ones / 40:.1f}% of the runs; the state itself would give {100 * abs(psi[1]) ** 2:.1f}%")
    assert abs(ones / 4000 - .5) < .03
    print("Try: swap the two repairs X and Z. Does the overlap change? Does the sign of the state?")


def bell():
    rng, n = Random(4), 120000
    for eve in (False, True):
        sums, count, key, wrong = Counter(), Counter(), 0, 0
        for _ in range(n):
            a, b = rng.choice((0, 45, 90)), rng.choice((45, 90, 135))
            if eve:                                    # she measures both halves along 0 degrees
                v = rng.choice((1, -1))
                ra = 1 if rng.random() < (1 + v * cos(a * pi / 180)) / 2 else -1
                rb = 1 if rng.random() < (1 + v * cos(b * pi / 180)) / 2 else -1
            else:                                      # results of a clean pair: equal with cos^2 of half the angle
                ra = rng.choice((1, -1))
                rb = ra if rng.random() < cos((a - b) * pi / 360) ** 2 else -ra
            if a == b:
                key += 1
                wrong += ra != rb
            sums[a, b] += ra * rb
            count[a, b] += 1
        E = lambda a, b: sums[a, b] / count[a, b]
        S = E(0, 45) + E(90, 45) + E(90, 135) - E(0, 135)
        print(f"{'Eve measures' if eve else 'clean pairs '}: S = {S:.3f}, key share {key / n:.3f}, errors {100 * wrong / key:.1f}%")
        assert abs(S - (sqrt(2) if eve else 2 * sqrt(2))) < .05
    print("Try: let Eve measure only every second pair. Predict S first.")


def wait():
    rng, p = Random(8), .05
    for n in (1, 2, 3):
        with_ = 0
        for _ in range(3000):
            up, t = [False] * n, 0
            while not all(up):
                t += 1
                up = [u or rng.random() < p for u in up]
            with_ += t
        exact = sum((-1) ** (k + 1) * factorial(n) / factorial(k) / factorial(n - k) / (1 - (1 - p) ** k) for k in range(1, n + 1))
        print(f"{n} links, chance {p}: with memories {with_ / 3000:6.1f} tries (exact {exact:.1f}), without {p ** -n:7.0f}")
        assert abs(with_ / 3000 / exact - 1) < .06
    F, text = .75, []
    for _ in range(6):
        q = (1 - F) / 3
        F = (F * F + q * q) / (F * F + 2 * F * q + 5 * q * q)
        text.append(f"{F:.4f}")
    print("purification from 0.75:", ", ".join(text))
    print("Try: start the purification at 0.50 and at 0.45.")


def money():
    rng, n = Random(6), 60000
    both = 0
    for _ in range(n):
        bit, a = rng.randrange(2), rng.randrange(2)
        _, s = look(photon(bit, a), 45 * rng.randrange(2), rng)
        both += look(s, 45 * a, rng)[0] == bit and look(s, 45 * a, rng)[0] == bit
    print(f"measure and copy: both notes pass per qubit {both / n:.3f} (5/8 = 0.625)")
    assert abs(both / n - .625) < .01
    c = 1 / sqrt(12)
    A = [[[3 * c, 0], [0, c], [0, c], [c, 0]], [[0, c], [c, 0], [c, 0], [0, 3 * c]]]
    for bit, a in product((0, 1), repeat=2):
        v = photon(bit, a)
        vv = [v[0] * v[0], v[0] * v[1], v[1] * v[0], v[1] * v[1]]
        p = sum(sum(vv[r] * (K[r][0] * v[0] + K[r][1] * v[1]) for r in range(4)) ** 2 for K in A)
        assert abs(p - .75) < 1e-12
    print("the best cloning machine: 0.750 for each of the four states")
    print("20 qubits:", f"{.625 ** 20:.2e}", "and", f"{.75 ** 20:.2e}")
    print("Try: a forger who always measures in the + alphabet. Better, worse or equal?")


def lwe():
    rng, q, n, rows, noise = Random(9), 3329, 8, 60, 3
    s = [rng.randrange(q) for _ in range(n)]
    A = [[rng.randrange(q) for _ in range(n)] for _ in range(rows)]
    b = [(sum(x * y for x, y in zip(a, s)) + rng.randint(-noise, noise)) % q for a in A]

    def lock(bit):
        pick = [i for i in range(rows) if rng.random() < .5]
        return [sum(A[i][j] for i in pick) % q for j in range(n)], (sum(b[i] for i in pick) + bit * (q // 2)) % q

    def unlock(a, c):
        d = (c - sum(x * y for x, y in zip(a, s))) % q
        return (1 if q / 4 < d < 3 * q / 4 else 0), min(d, q - d, abs(d - q // 2))

    worst = wrong = 0
    for _ in range(2000):
        bit = rng.randrange(2)
        got, off = unlock(*lock(bit))
        worst = max(worst, off)
        wrong += got != bit
    assert wrong == 0 or noise > 3
    print(f"2,000 bits locked and opened, {wrong} mistakes. Largest error sum {worst}, allowed about {q // 4}")

    def solve(M, y):
        """School elimination modulo q on n rows."""
        M = [r[:] + [v] for r, v in zip(M, y)]
        for c in range(n):
            k = next((r for r in range(c, n) if M[r][c]), None)
            if k is None:
                return None
            M[c], M[k] = M[k], M[c]
            inv = pow(M[c][c], -1, q)
            M[c] = [v * inv % q for v in M[c]]
            for r in range(n):
                if r != c and M[r][c]:
                    f = M[r][c]
                    M[r] = [(u - f * v) % q for u, v in zip(M[r], M[c])]
        return [r[-1] for r in M]

    clean = [sum(x * y for x, y in zip(a, s)) % q for a in A]
    print("Eve solves the equations without noise:", solve(A[:n], clean[:n]) == s)
    print("the same method with errors up to 3:   ", solve(A[:n], b[:n]) == s)
    assert solve(A[:n], clean[:n]) == s and solve(A[:n], b[:n]) != s
    print("Try: raise the noise to 150 and see how often Bob reads a wrong bit.")


def lamport():
    rng = Random(12)
    H256 = lambda data: sha256(data).digest()
    secret = [[rng.randbytes(32) for _ in range(2)] for _ in range(256)]
    public = [[H256(x) for x in pair] for pair in secret]
    bits = lambda m: [(byte >> i) & 1 for byte in H256(m) for i in range(8)]
    sign = lambda m: [secret[i][b] for i, b in enumerate(bits(m))]
    check = lambda m, sig: all(H256(x) == public[i][b] for i, (b, x) in enumerate(zip(bits(m), sig)))
    one = sign(b"pay Bob 10")
    print("good signature accepted:", check(b"pay Bob 10", one), "- same signature on another text:", check(b"pay Bob 99", one))
    assert check(b"pay Bob 10", one) and not check(b"pay Bob 99", one)
    print("signature", sum(map(len, one)), "bytes, secret key", 256 * 2 * 32, "bytes")
    # Toy size: 16 bits of the hash only. After three signatures Eve looks for a text that fits.
    open_ = [set() for _ in range(16)]
    for m in (b"one", b"two", b"three"):
        for i, b in enumerate(bits(m)[:16]):
            open_[i].add(b)
    tries = next(t for t in range(1, 10 ** 6) if all(b in open_[i] for i, b in enumerate(bits(b"pay Eve %d" % t)[:16])))
    print(f"16-bit toy, three signatures with one key: Eve needs {tries} tries for a forged text")
    print(f"for random hashes the average would be {1 / (7 / 8) ** 16:.1f}; with 256 bits {1 / (7 / 8) ** 256:.1e}")
    print("Try: give Eve only one signature. How many tries does the 16-bit toy need now?")


SECTIONS = {f.__name__: f for f in (pad, rng, tag, bb84, repair, squeeze, decoy, dense, teleport, bell, wait, money, lwe, lamport)}

if __name__ == "__main__":
    names = argv[1:] or list(SECTIONS)
    for name in names:
        if name not in SECTIONS:
            raise SystemExit(f"unknown section {name!r}; choose from: {', '.join(SECTIONS)}")
        print(f"\n=== {name} ===")
        SECTIONS[name]()
