"""Workbook 10 lab: counters, sketches and columns, each one short enough to read.

    python3 lab.py              every section
    python3 lab.py plays        events, plays, listeners: a count that survives crashes and repeats
    python3 lab.py hot          one hot counter: split it, batch it, count with a few bits
    python3 lab.py window       the last N events in little memory
    python3 lab.py bloom        a Bloom filter, its real error, a cuckoo filter that can delete, an attack
    python3 lab.py countmin     a count-min sketch, conservative update, an attack
    python3 lab.py heavy        Misra-Gries and Space-Saving: who must be in the list?
    python3 lab.py sample       reservoirs: uniform, weighted, merged
    python3 lab.py distinct     HyperLogLog: error, repair for small counts, union, overlap
    python3 lab.py percentile   averages of p99, DDSketch, KLL, t-digest, and a nasty input
    python3 lab.py columns      a small column file: encodings, a footer, blocks that are never read
    python3 lab.py table        snapshots: replace a day while people read, and two writers at once
    python3 lab.py rollup       small prepared tables with sketches inside

Python standard library only. Nothing uses the network. Files live in a temporary folder.
These are teaching models. Every section says what it leaves out.
"""

import json
import os
import sqlite3
import struct
import tempfile
import zlib
from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
from hashlib import blake2b
from heapq import heappush, heapreplace
from math import ceil, exp, log, log2, sqrt
from random import Random
from sys import argv


def h64(x, seed=0):
    """64 repeatable bits for any value. The seed gives a different, independent-looking hash."""
    key = seed.to_bytes(8, "big") if isinstance(seed, int) else seed
    return int.from_bytes(blake2b(str(x).encode(), digest_size=8, key=key).digest(), "big")


# ---------------------------------------------------------------- plays
def plays():
    """Try: move `UPDATE total` out of the transaction, before BEGIN. Predict the total after the crash and the retry.
    Leaves out: several machines, and a real log in front."""
    events = [  # event id, play id, listener, seconds heard so far
        ("e1", "p1", "Ana", 12), ("e2", "p1", "Ana", 95), ("e2", "p1", "Ana", 95), ("e3", "p2", "Ben", 20),
        ("e4", "p3", "Ana", 70), ("e5", "p1", "Ana", 240), ("e6", "p4", "Cem", 61)]
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "plays.db")

        def connect():
            return sqlite3.connect(path, isolation_level=None)

        db = connect()
        db.executescript("""CREATE TABLE event(id TEXT PRIMARY KEY, body TEXT);
            CREATE TABLE play(id TEXT PRIMARY KEY, listener TEXT);
            CREATE TABLE total(n INTEGER); INSERT INTO total VALUES (0);""")

        def accept(db, event, crash=False):
            eid, play, who, heard = event
            body = json.dumps(event)
            db.execute("BEGIN IMMEDIATE")
            old = db.execute("SELECT body FROM event WHERE id = ?", (eid,)).fetchone()
            if old:
                db.execute("ROLLBACK")
                return "repeat" if old[0] == body else "conflict"
            db.execute("INSERT INTO event VALUES (?, ?)", (eid, body))
            new = 0
            if heard >= 60:                                    # the rule: a play counts from 60 seconds
                new = db.execute("INSERT OR IGNORE INTO play VALUES (?, ?)", (play, who)).rowcount
                db.execute("UPDATE total SET n = n + ?", (new,))
            if crash:
                raise RuntimeError("power cut before COMMIT")
            db.execute("COMMIT")
            return "counted" if new else "kept, not counted"

        for i, e in enumerate(events):
            if i == 1:
                try:
                    accept(db, e, crash=True)
                except RuntimeError as err:
                    db.close()
                    db = connect()
                    print("   ", e[0], err, "-> total is still", db.execute("SELECT n FROM total").fetchone()[0])
            print("   ", e[0], e[1], e[2], f"{e[3]:>3} s:", accept(db, e))
        print("    same id, other content:", accept(db, ("e6", "p4", "Cem", 900)))
        n = db.execute("SELECT n FROM total").fetchone()[0]
        reports = db.execute("SELECT count(*) FROM event").fetchone()[0]
        who = db.execute("SELECT count(DISTINCT listener) FROM play").fetchone()[0]
        print(f"    deliveries {len(events)}, reports {reports}, plays {n}, listeners {who}")
        assert (reports, n, who) == (6, 3, 2)
        db.close()


# ---------------------------------------------------------------- hot
def hot():
    """Try: 200 shards with 5,000 changes per second. Predict the longest wait, then run it.
    Leaves out: the network, and the disk behind the lock."""
    def worst_wait(rate, hold_ms, shards, seconds=20, seed=1):
        rnd, free, t, waits = Random(seed), [0.0] * shards, 0.0, []
        while t < seconds:
            t += rnd.expovariate(rate)
            s = rnd.randrange(shards)
            start = max(t, free[s])
            waits.append(start - t)
            free[s] = start + hold_ms / 1000
        waits.sort()
        return waits[len(waits) // 2] * 1000, waits[int(len(waits) * 0.99)] * 1000

    print("    20 seconds with 2,000 changes per second, each holds its row for 2 ms:")
    for shards in (1, 4, 5, 8, 16, 32):
        mid, p99 = worst_wait(2000, 2, shards)
        print(f"      {shards:>2} rows: load {2000 * 0.002 / shards:>4.0%}, middle wait {mid:>8.1f} ms, p99 {p99:>9.1f} ms")
    rnd = Random(3)

    def morris(n, a):
        c = 0
        for _ in range(n):
            c += rnd.random() < (1 + a) ** -c
        return c, ((1 + a) ** c - 1) / a

    for a in (1, 0.08):
        runs = [morris(3000, a) for _ in range(400)]
        mean = sum(e for _, e in runs) / 400
        spread = sqrt(sum((e - mean) ** 2 for _, e in runs) / 400) / 3000
        print(f"    counting 3,000 with step a={a}: mean {mean:,.0f}, typical error {spread:.0%} "
              f"(theory {sqrt(a / 2):.0%}), largest stored number {max(c for c, _ in runs)}")
        assert abs(mean - 3000) < 5 * 3000 * sqrt(a / 2) / 20


# ---------------------------------------------------------------- window
class LastN:
    """How many ones are among the last n events? Groups of size 1, 2, 4, ... at most g of each size."""
    def __init__(self, n, g):
        self.n, self.g, self.t, self.b = n, g, 0, []           # b: [time of newest one, size], newest first

    def add(self, bit):
        self.t += 1
        if self.b and self.b[-1][0] <= self.t - self.n:
            self.b.pop()
        if bit:
            self.b.insert(0, [self.t, 1])
            size, i = 1, 0
            while True:
                same = [j for j in range(i, len(self.b)) if self.b[j][1] == size]
                if len(same) <= self.g:
                    break
                a, z = same[-2], same[-1]                      # join the two oldest of this size
                self.b[a][1] *= 2
                del self.b[z]
                size, i = size * 2, a

    def estimate(self):
        return sum(s for _, s in self.b) - (self.b[-1][1] // 2 if self.b else 0)


def window():
    """Try: g = 2. Predict the largest error (the limit is 1/g of the count) and the number of groups.
    Leaves out: numbers other than 0 and 1."""
    rnd = Random(4)
    for g in (2, 10):
        w, truth, worst, most = LastN(10_000, g), [], 0, 0
        for i in range(60_000):
            bit = rnd.random() < (0.6 if (i // 7000) % 2 else 0.05)
            truth.append(bit)
            w.add(bit)
            if i > 10_000 and i % 97 == 0:
                real = sum(truth[-10_000:])
                worst, most = max(worst, abs(w.estimate() - real) / real), max(most, len(w.b))
        print(f"    at most {g:>2} of a size: {most} groups in place of 10,000 bits, worst error {worst:.1%}, promised {1 / g:.0%}")
        assert worst <= 1 / g


# ---------------------------------------------------------------- bloom
class Bloom:
    def __init__(self, m, k, key=0):
        self.m, self.k, self.key, self.bits = m, k, key, bytearray((m + 7) // 8)

    def places(self, x):
        h = h64(x, self.key)
        a, b = h >> 32, (h & 0xFFFFFFFF) | 1                   # two hashes make k places
        return [(a + i * b) % self.m for i in range(self.k)]

    def add(self, x):
        for p in self.places(x):
            self.bits[p >> 3] |= 1 << (p & 7)

    def __contains__(self, x):
        return all(self.bits[p >> 3] >> (p & 7) & 1 for p in self.places(x))

    def ones(self):
        return sum(bin(b).count("1") for b in self.bits)

    def guess_n(self):
        return -self.m / self.k * log(1 - self.ones() / self.m)


class Cuckoo:
    """Each key leaves a fingerprint in one of two buckets with four places."""
    def __init__(self, buckets, bits=12, seed=5):
        assert buckets & (buckets - 1) == 0
        self.n, self.mask, self.rnd = buckets, (1 << bits) - 1, Random(seed)
        self.b = [[] for _ in range(buckets)]

    def spots(self, x):
        h = h64(x)
        f = (h & self.mask) or 1
        i = (h >> 32) % self.n
        return f, i, i ^ (h64(f, 9) % self.n)                  # the second bucket follows from the first and f

    def add(self, x):
        f, i, j = self.spots(x)
        for spot in (i, j):
            if len(self.b[spot]) < 4:
                self.b[spot].append(f)
                return True
        i = self.rnd.choice((i, j))
        for _ in range(500):                                   # throw somebody out, find it another home
            r = self.rnd.randrange(4)
            f, self.b[i][r] = self.b[i][r], f
            i ^= h64(f, 9) % self.n
            if len(self.b[i]) < 4:
                self.b[i].append(f)
                return True
        return False

    def __contains__(self, x):
        f, i, j = self.spots(x)
        return f in self.b[i] or f in self.b[j]

    def remove(self, x):
        f, i, j = self.spots(x)
        for spot in (i, j):
            if f in self.b[spot]:
                self.b[spot].remove(f)
                return True
        return False


def bloom():
    """Try: fill the filter with 40,000 keys in place of 20,000. Predict the error with (1 - e^(-kn/m))^k first.
    Leaves out: the processor cache, which decides about real speed."""
    n, m, k = 20_000, 200_000, 7
    f = Bloom(m, k)
    for i in range(n):
        f.add(f"card-{i}")
    assert all(f"card-{i}" in f for i in range(n))
    wrong = sum(f"other-{i}" in f for i in range(100_000)) / 100_000
    print(f"    Bloom, 10 bits per key: {f.ones() / m:.1%} of the bits are 1, wrong 'perhaps' {wrong:.2%}, "
          f"formula {(1 - exp(-k * n / m)) ** k:.2%}")
    print(f"    number of keys, guessed from the bits alone: {f.guess_n():,.0f} of {n:,}")
    a, b = Bloom(m, k), Bloom(m, k)
    for i in range(n):
        (a if i % 2 else b).add(f"card-{i}")
    a.bits = bytearray(x | y for x, y in zip(a.bits, b.bits))
    assert a.bits == f.bits
    print("    two halves, joined with OR: the same bits as one filter")
    c, count = Cuckoo(4096), 0
    while c.add(f"card-{count}"):
        count += 1
    wrong = sum(f"other-{i}" in c for i in range(100_000)) / 100_000
    print(f"    cuckoo filter: full after {count:,} of {4096 * 4:,} places ({count / 16384:.0%}), wrong {wrong:.2%}")
    assert c.remove("card-7")
    twin = next(x for x in (f"other-{i}" for i in range(10 ** 6)) if x in c)
    c.remove(twin)                                             # it was never in there!
    lost = [i for i in range(count) if i != 7 and f"card-{i}" not in c]
    print(f"    removing '{twin}', which was never added, made card-{lost[0]} disappear")
    ones, tries, evil = Bloom(m, k), 0, []
    while len(evil) < 2000:                                    # an attacker who knows the hash
        tries += 1
        x = f"evil-{tries}"
        if sum(ones.bits[p >> 3] >> (p & 7) & 1 for p in set(ones.places(x))) == 0:
            ones.add(x)
            evil.append(x)
    honest = Bloom(m, k)
    for i in range(2000):
        honest.add(f"card-{i}")
    print(f"    2,000 chosen keys set {ones.ones():,} bits, 2,000 normal keys {honest.ones():,}")


# ---------------------------------------------------------------- countmin
class CountMin:
    def __init__(self, w, d, key=0, careful=False):
        self.w, self.d, self.key, self.careful = w, d, key, careful
        self.t, self.total = [[0] * w for _ in range(d)], 0

    def spots(self, x):
        return [h64(x, self.key + r) % self.w for r in range(self.d)]

    def add(self, x, c=1):
        self.total += c
        s = self.spots(x)
        if self.careful:                                       # raise only what must be raised
            goal = min(self.t[r][i] for r, i in enumerate(s)) + c
            for r, i in enumerate(s):
                self.t[r][i] = max(self.t[r][i], goal)
        else:
            for r, i in enumerate(s):
                self.t[r][i] += c

    def __getitem__(self, x):
        return min(self.t[r][i] for r, i in enumerate(self.spots(x)))


def zipf(n, keys, s, seed):
    """n draws from `keys` keys, where key r is about 1 / r^s as frequent as key 1."""
    rnd, total, cum = Random(seed), 0.0, []
    for r in range(1, keys + 1):
        total += r ** -s
        cum.append(total)
    return [bisect_left(cum, rnd.random() * total) + 1 for _ in range(n)]


def countmin():
    """Try: width 200. Predict the promised error e / width x total, then look at the rare keys.
    Leaves out: numbers that shrink, and overflow of small counters."""
    stream = zipf(60_000, 20_000, 1.0, 6)
    real = Counter(stream)
    for careful in (False, True):
        s = CountMin(1000, 5, careful=careful)
        for x in stream:
            s.add(x)
        diff = [s[x] - c for x, c in real.items()]
        assert min(diff) >= 0
        name = "careful update" if careful else "plain update  "
        limit = exp(1) / 1000 * s.total
        print(f"    {name}: mean error {sum(diff) / len(diff):5.1f}, worst {max(diff)}, "
              f"above the promise of {limit:.0f}: {sum(d > limit for d in diff)} of {len(diff):,} keys")
    top = [(x, real[x], s[x]) for x in (1, 2, 3, 500, 5000)]
    print("    key, real, estimated:", top)
    s, victim, bad, i = CountMin(1000, 5), "ben", [], 0
    want = s.spots(victim)
    need = set(range(5))
    while need:                                                # known hash: search one partner per row
        i += 1
        got = {r for r in need if s.spots(f"x{i}")[r] == want[r]}
        if got:
            bad.append(f"x{i}")
            need -= got
    for x in bad:
        s.add(x, 5000)
    print(f"    after {i:,} tries, {len(bad)} chosen keys with 5,000 each make '{victim}' look like {s[victim]:,}")
    secret = CountMin(1000, 5, key=123456789)
    for x in bad:
        secret.add(x, 5000)
    print(f"    with a secret key in the hash the same trick gives {secret[victim]:,}")
    assert s[victim] == 5000 and secret[victim] == 0


# ---------------------------------------------------------------- heavy
def misra_gries(stream, c):
    n, down = {}, 0
    for x in stream:
        if x in n:
            n[x] += 1
        elif len(n) < c:
            n[x] = 1
        else:                                                  # cancel x against one of each kept key
            down += 1
            n = {y: v - 1 for y, v in n.items() if v > 1}
    return n, down


def space_saving(stream, c):
    n, err = {}, {}
    for x in stream:
        if x in n:
            n[x] += 1
        elif len(n) < c:
            n[x], err[x] = 1, 0
        else:
            y = min(n, key=n.get)
            v = n.pop(y)
            err.pop(y)
            n[x], err[x] = v + 1, v
    return n, err


def merge_mg(a, b, c):
    """Add, then take the (c+1)-th largest value away from everybody."""
    n = Counter(a) + Counter(b)
    if len(n) <= c:
        return dict(n)
    cut = sorted(n.values(), reverse=True)[c]
    return {x: v - cut for x, v in n.items() if v > cut}


def heavy():
    """Try: c = 9 for the merged lists. Predict the promise N / (c + 1), then see who is lost.
    Leaves out: windows in time."""
    stream = zipf(30_000, 5000, 1.1, 7)
    real, c = Counter(stream), 19
    mg, down = misra_gries(stream, c)
    assert all(mg.get(x, 0) <= f <= mg.get(x, 0) + down for x, f in real.items())
    must = [x for x, f in real.items() if f > 30_000 / (c + 1)]
    print(f"    Misra-Gries, {c} places: {down} rounds of cancelling (at most {30_000 // (c + 1)}). "
          f"Must be kept: {sorted(must)}. Kept: {sorted(mg)[:8]} ...")
    assert set(must) <= set(mg)
    ss, err = space_saving(stream, c + 1)
    assert all(ss[x] - err[x] <= real[x] <= ss[x] for x in ss) and set(must) <= set(ss)
    print("    Space-Saving, 20 places: key, real, shown, possibly inherited:",
          [(x, real[x], ss[x], err[x]) for x in sorted(ss, key=ss.get, reverse=True)[:4]])
    parts = [misra_gries(stream[i::3], c)[0] for i in range(3)]
    both = merge_mg(merge_mg(parts[0], parts[1], c), parts[2], c)
    assert all(0 <= f - both.get(x, 0) <= 30_000 / (c + 1) for x, f in real.items())
    print("    three parts, merged: the same promise holds, largest gap",
          max(f - both.get(x, 0) for x, f in real.items()))
    shops = [Counter(soup=9, ham=8), Counter(jam=9, ham=8), Counter(tea=9, ham=8)]
    lists = Counter()
    for s in shops:
        lists.update(dict(s.most_common(1)))
    print("    best item of each shop, added:", dict(lists), "- true best of all:", sum(shops, Counter()).most_common(1))


# ---------------------------------------------------------------- sample
def reservoir(stream, k, rnd):
    keep = []
    for n, x in enumerate(stream, 1):
        if n <= k:
            keep.append(x)
        else:
            j = rnd.randrange(n)
            if j < k:
                keep[j] = x
    return keep


def tagged(stream, k, rnd, weight=lambda x: 1):
    """Give everybody a random ticket u^(1/weight), keep the k largest. Such samples can be merged."""
    heap = []
    for x in stream:
        t = (rnd.random() ** (1 / weight(x)), x)
        if len(heap) < k:
            heappush(heap, t)
        elif t > heap[0]:
            heapreplace(heap, t)
    return heap


def sample():
    """Try: weight = x ** 2. Predict how often 10 is kept compared with 5 when k is 1.
    Leaves out: samples of a moving window."""
    rnd, runs = Random(8), 20_000
    seen = Counter()
    for _ in range(runs):
        seen.update(reservoir(range(1, 11), 3, rnd))
    print(f"    reservoir, 3 of 10: expected {runs * 3 // 10:,} each, got from {min(seen.values()):,} to {max(seen.values()):,}")
    one = Counter(tagged(range(1, 11), 1, rnd, weight=lambda x: x)[0][1] for _ in range(runs))
    print(f"    weight = value, 1 of 10: number 10 kept {one[10] / runs:.1%} (theory {10 / 55:.1%}), number 1 {one[1] / runs:.1%} ({1 / 55:.1%})")
    naive, right = Counter(), Counter()
    for _ in range(runs):
        a, b = reservoir(["a1"], 1, rnd), reservoir(["b1", "b2", "b3"], 1, rnd)
        naive[rnd.choice(a + b)] += 1
        right[max(tagged(["a1"], 1, rnd) + tagged(["b1", "b2", "b3"], 1, rnd))[1]] += 1
    print("    1 of 4, from parts of 1 and 3. Naive:", {x: f"{naive[x] / runs:.0%}" for x in ("a1", "b1", "b2", "b3")},
          " tickets:", {x: f"{right[x] / runs:.0%}" for x in ("a1", "b1", "b2", "b3")})
    assert abs(naive["a1"] / runs - 0.5) < 0.02 and abs(right["a1"] / runs - 0.25) < 0.02


# ---------------------------------------------------------------- distinct
class HLL:
    def __init__(self, p):
        self.p, self.m, self.r = p, 1 << p, bytearray(1 << p)

    def add_hash(self, h):
        j = h >> (64 - self.p)
        rest = h & ((1 << (64 - self.p)) - 1)
        rho = 64 - self.p - rest.bit_length() + 1              # zeros in front, plus one
        if rho > self.r[j]:
            self.r[j] = rho

    def add(self, x):
        self.add_hash(h64(x))

    def raw(self):
        alpha = {16: 0.673, 32: 0.697, 64: 0.709}.get(self.m, 0.7213 / (1 + 1.079 / self.m))
        return alpha * self.m ** 2 / sum(2.0 ** -v for v in self.r)

    def count(self):
        e, zero = self.raw(), self.r.count(0)
        return self.m * log(self.m / zero) if zero and e <= 2.5 * self.m else e

    def __or__(self, other):
        new = HLL(self.p)
        new.r = bytearray(map(max, self.r, other.r))
        return new


class KMV:
    """Keep the k smallest hash values."""
    def __init__(self, k, values=()):
        self.k, self.v = k, sorted(set(values))[:k]

    def count(self):
        return len(self.v) if len(self.v) < self.k else (self.k - 1) / (self.v[-1] / 2 ** 64)


def distinct():
    """Try: p = 10. Predict the typical error with 1.04 / sqrt(1024) before you run it.
    Leaves out: the bias table of HLL++ and the compact form for small sets."""
    rnd = Random(9)
    for p in (6, 8, 10):
        err = []
        for _ in range(60):
            s = HLL(p)
            for _ in range(8000):
                s.add_hash(rnd.getrandbits(64))
            err.append(s.count() / 8000 - 1)
        rms = sqrt(sum(e * e for e in err) / len(err))
        print(f"    {1 << p:>4} registers: typical error {rms:.1%}, rule 1.04/sqrt(m) = {1.04 / sqrt(1 << p):.1%}")
    s = HLL(10)
    for i in range(100):
        s.add(i)
    print(f"    100 visitors, 1,024 registers: raw formula {s.raw():.0f}, repaired {s.count():.1f}")
    a, b, whole = HLL(12), HLL(12), HLL(12)
    A, B = range(0, 40_000), range(38_000, 78_000)             # 2,000 in common, 78,000 together
    for x in A:
        a.add(x), whole.add(x)
    for x in B:
        b.add(x), whole.add(x)
    assert (a | b).r == whole.r and (a | a).r == a.r
    print(f"    union {(a | b).count():,.0f} (true 78,000), sum {a.count() + b.count():,.0f}, "
          f"overlap by subtraction {a.count() + b.count() - (a | b).count():,.0f} (true 2,000)")
    ha, hb = [h64(x) for x in A], [h64(x) for x in B]
    ka, kb = KMV(1024, ha), KMV(1024, hb)
    u = KMV(1024, ka.v + kb.v)
    share = len(set(u.v) & set(ka.v) & set(kb.v)) / len(u.v)
    print(f"    1,024 smallest hashes: union {u.count():,.0f}, overlap {share * u.count():,.0f}")


# ---------------------------------------------------------------- percentile
def rank_value(xs, q):
    return xs[max(0, ceil(q * len(xs)) - 1)]


class DDSketch:
    def __init__(self, alpha):
        self.g, self.b, self.n = (1 + alpha) / (1 - alpha), Counter(), 0

    def add(self, x):
        self.b[ceil(log(x, self.g))] += 1
        self.n += 1

    def merge(self, other):
        self.b += other.b
        self.n += other.n

    def quantile(self, q):
        rank, seen = max(1, ceil(q * self.n)), 0
        for i in sorted(self.b):
            seen += self.b[i]
            if seen >= rank:
                return 2 * self.g ** i / (self.g + 1)


class KLL:
    """Levels of numbers. A number on level h stands for 2^h values. A full level keeps every second number."""
    def __init__(self, k=200, seed=1):
        self.k, self.rnd, self.levels, self.n = k, Random(seed), [[]], 0

    def room(self, h):
        return max(8, int(self.k * (2 / 3) ** (len(self.levels) - 1 - h)))

    def squeeze(self):
        for h, level in enumerate(self.levels):
            if len(level) > self.room(h):
                if h + 1 == len(self.levels):
                    self.levels.append([])
                level.sort()
                odd = [level.pop()] if len(level) % 2 else []
                self.levels[h + 1] += level[self.rnd.randrange(2)::2]
                self.levels[h] = odd

    def add(self, x):
        self.levels[0].append(x)
        self.n += 1
        if len(self.levels[0]) > self.room(0):
            self.squeeze()

    def merge(self, other):
        while len(self.levels) < len(other.levels):
            self.levels.append([])
        for h, level in enumerate(other.levels):
            self.levels[h] += level
        self.n += other.n
        self.squeeze()

    def quantile(self, q):
        items = sorted((x, 1 << h) for h, level in enumerate(self.levels) for x in level)
        rank, seen = q * sum(w for _, w in items), 0
        for x, w in items:
            seen += w
            if seen >= rank:
                return x


class TDigest:
    """Merging t-digest: groups (mean, weight), small groups at both ends."""
    def __init__(self, d=100):
        self.d, self.c, self.new, self.n = d, [], [], 0

    def add(self, x, w=1):
        self.new.append((x, w))
        self.n += w
        if len(self.new) >= 500:
            self.squeeze()

    def merge(self, other):
        other.squeeze()
        for x, w in other.c:
            self.add(x, w)

    def squeeze(self):
        from math import asin, pi, sin
        todo = sorted(self.c + self.new)
        self.new = []
        if not todo:
            return
        limit = lambda q: (sin(min(asin(2 * q - 1) + 2 * pi / self.d, pi / 2)) + 1) / 2
        out, done, (m, w) = [], 0, todo[0]
        end = limit(0)
        for x, v in todo[1:]:
            if (done + w + v) / self.n <= end:
                m, w = m + (x - m) * v / (w + v), w + v
            else:
                out.append((m, w))
                done += w
                end = limit(done / self.n)
                m, w = x, v
        self.c = out + [(m, w)]

    def quantile(self, q):
        self.squeeze()
        want, seen, last = q * self.n, 0, None
        for m, w in self.c:
            mid = seen + w / 2
            if mid >= want:
                return m if last is None else last[1] + (m - last[1]) * (want - last[0]) / (mid - last[0])
            last, seen = (mid, m), seen + w
        return self.c[-1][0]


def percentile():
    """Try: alpha = 0.05 for DDSketch. Predict the largest error in ms at p99, then count the buckets.
    Leaves out: the limit on the number of buckets, and speed."""
    rnd = Random(10)
    fast = [rnd.lognormvariate(3, 0.3) for _ in range(9500)]   # a busy healthy server, about 20 ms
    slow = [rnd.lognormvariate(6, 0.5) for _ in range(500)]    # a quiet sick one, about 400 ms
    p99 = lambda xs: rank_value(sorted(xs), 0.99)
    both = sorted(fast + slow)
    print(f"    p99: fast {p99(fast):.0f}, slow {p99(slow):.0f}, average {(p99(fast) + p99(slow)) / 2:.0f}, "
          f"weighted {0.95 * p99(fast) + 0.05 * p99(slow):.0f}, TRUE {p99(both):.0f} ms")

    def rank_error(xs, x, q):
        lo, hi = bisect_left(xs, x) / len(xs), bisect_right(xs, x) / len(xs)
        return max(0, lo - q, q - hi)

    def test(name, parts):
        xs = sorted(x for p in parts for x in p)
        print(f"    {name}")
        for label, make in (("DDSketch 1%", lambda i: DDSketch(0.01)), ("KLL k=200", lambda i: KLL(200, i)),
                            ("t-digest 100", lambda i: TDigest(100))):
            sk = [make(i) for i in range(len(parts))]
            for s, p in zip(sk, parts):
                for x in p:
                    s.add(x)
            for s in sk[1:]:
                sk[0].merge(s)
            row = []
            for q in (0.5, 0.99, 0.999):
                got, want = sk[0].quantile(q), rank_value(xs, q)
                row.append(f"p{q * 100:g}: value {got / want - 1:+8.1%} rank {rank_error(xs, got, q):6.2%}")
                if label.startswith("DD"):
                    assert abs(got / want - 1) <= 0.0101
            print(f"      {label:<13}", " | ".join(row))

    test("two servers, merged", [fast, slow])
    test("numbers from tiny to huge, 10^(u) with u from -30 to 30, four parts",
         [[10 ** rnd.uniform(-30, 30) for _ in range(5000)] for _ in range(4)])


# ---------------------------------------------------------------- columns
def runs(xs):
    out = []
    for x in xs:
        if out and out[-1][0] == x:
            out[-1][1] += 1
        else:
            out.append([x, 1])
    return out


def bits_for(n):
    return max(1, ceil(log2(n))) if n > 1 else 1


def columns():
    """Try: add "stop" to the two orders. Predict which column shrinks and what the query for one bus reads.
    Leaves out: pages inside a column, nested values, and a real binary format."""
    rnd, rows = Random(11), []
    for i in range(40_000):                                    # one day of taps on buses
        rows.append({"time": 21_600 + i * 1.4 // 1, "bus": f"B{rnd.randrange(80):03}", "stop": rnd.randrange(900),
                     "kind": rnd.choices(["adult", "child", "senior", "staff"], [70, 18, 11, 1])[0], "cents": 0})
        rows[-1]["cents"] = {"adult": 260, "child": 130, "senior": 180, "staff": 0}[rows[-1]["kind"]]
    text = "\n".join(",".join(str(v) for v in r.values()) for r in rows).encode()
    print(f"    as text, row by row: {len(text):,} bytes, with zlib {len(zlib.compress(text)):,}")

    def size(xs):
        """Best of: plain 4 bytes, dictionary with packed bits, runs, packed differences. Then zlib on top."""
        words = sorted(set(xs))
        code = {w: i for i, w in enumerate(words)}
        ids, b = [code[x] for x in xs], bits_for(len(words))
        dic = sum(len(str(w)) + 1 for w in words)
        best = {"plain": 4 * len(xs), "dictionary": dic + len(xs) * b // 8,
                "runs": dic + len(runs(xs)) * (b + 16) // 8}
        if not isinstance(xs[0], str):                         # differences, with one bit width per 100 values
            gap = [int(b - a) for a, b in zip(xs, xs[1:])]
            best["differences"] = 4 + sum(5 + len(g) * bits_for(max(g) - min(g) + 1) // 8
                                          for g in (gap[i:i + 100] for i in range(0, len(gap), 100)))
        name = min(best, key=best.get)
        return name, best[name]

    for order in ("time", "bus"):
        data = sorted(rows, key=lambda r: (r[order], r["time"]))
        total = 0
        print(f"    columns, sorted by {order}:")
        for col in rows[0]:
            name, n = size([r[col] for r in data])
            total += n
            print(f"      {col:<6} {name:<12} {n:>7,} bytes")
        blocks = [data[i:i + 2000] for i in range(0, len(data), 2000)]
        foot = [(b[0]["bus"], b[-1]["bus"]) if order == "bus" else
                (min(r["bus"] for r in b), max(r["bus"] for r in b)) for b in blocks]
        read = [i for i, (lo, hi) in enumerate(foot) if lo <= "B017" <= hi]
        print(f"      together {total:,}. The question 'income of bus B017' must open {len(read)} of {len(blocks)} blocks")
    with tempfile.TemporaryDirectory() as folder:              # the shape of a real file: data, footer, length
        path, index = os.path.join(folder, "taps.col"), {}
        data = sorted(rows, key=lambda r: r["bus"])
        with open(path, "wb") as f:
            f.write(b"COL1")
            for col in rows[0]:
                part = zlib.compress(json.dumps([r[col] for r in data]).encode())
                index[col] = (f.tell(), len(part))
                f.write(part)
            foot = json.dumps(index).encode()
            f.write(foot + struct.pack("<I", len(foot)) + b"COL1")
        with open(path, "rb") as f:                            # read it from the end
            f.seek(-8, 2)
            n, magic = struct.unpack("<I4s", f.read(8))
            f.seek(-8 - n, 2)
            at, n2 = json.loads(f.read(n))["cents"]
            f.seek(at)
            cents = json.loads(zlib.decompress(f.read(n2)))
        print(f"    one column from a file of {os.path.getsize(path):,} bytes: read {8 + n + n2:,}, sum {sum(cents) / 100:,.2f}")
        assert sum(cents) == sum(r["cents"] for r in rows) and magic == b"COL1"


# ---------------------------------------------------------------- table
class Conflict(Exception):
    pass


class Table:
    """Files never change. A snapshot is a list of files. One pointer says which snapshot is the table."""
    def __init__(self, folder):
        self.dir, self.n = folder, 0
        self.commit(None, {})

    def write(self, rows):
        self.n += 1
        name = f"data-{self.n}.json"
        with open(os.path.join(self.dir, name), "w") as f:
            json.dump(rows, f)
        return name

    def now(self):
        p = os.path.join(self.dir, "pointer")
        return open(p).read() if os.path.exists(p) else None

    def files(self, snap):
        return json.load(open(os.path.join(self.dir, snap)))

    def commit(self, base, days):
        """Compare and swap. A real catalog does this step atomically; here one thread is alone."""
        if self.now() != base:
            raise Conflict
        self.n += 1
        name = f"snap-{self.n}.json"
        with open(os.path.join(self.dir, name), "w") as f:
            json.dump(days, f)
        with open(os.path.join(self.dir, "pointer.new"), "w") as f:
            f.write(name)
        os.replace(os.path.join(self.dir, "pointer.new"), os.path.join(self.dir, "pointer"))
        return name

    def total(self, snap):
        return sum(sum(json.load(open(os.path.join(self.dir, f)))) for fs in self.files(snap).values() for f in fs)


def table():
    """Try: let the second writer change the SAME day. When may it simply try again, and when must it compute anew?
    Leaves out: manifests with min/max values, and cleaning up."""
    with tempfile.TemporaryDirectory() as folder:
        t = Table(folder)
        s1 = t.commit(t.now(), {"mon": [t.write([5, 5])], "tue": [t.write([7])]})
        reader = t.now()
        days = t.files(s1)
        days["mon"] = [t.write([5, 5, 2])]                     # a corrected Monday, written beside the old one
        before = t.total(reader)
        t.commit(s1, days)
        print(f"    a reader that began before still sees {t.total(reader)}, a new one {t.total(t.now())}")
        assert before == t.total(reader) == 17 and t.total(t.now()) == 19
        base = t.now()
        a, b = t.files(base), t.files(base)
        a["wed"], b["thu"] = [t.write([1])], [t.write([2])]
        t.commit(base, a)
        try:
            t.commit(base, b)
        except Conflict:
            print("    the second writer started from an old snapshot: refused, nothing is lost")
            again = t.files(t.now())
            again["thu"] = b["thu"]                            # the data file is reused, only the list is new
            t.commit(t.now(), again)
        print("    after the second try:", sorted(t.files(t.now())), "total", t.total(t.now()))
        assert t.total(t.now()) == 22 and t.total(s1) == 17


# ---------------------------------------------------------------- rollup
def rollup():
    """Try: add 'listener' to the dimensions. Predict the number of rows of the small table.
    Leaves out: late events."""
    rnd, raw = Random(12), []
    for _ in range(60_000):
        raw.append((rnd.randrange(24), rnd.choice("DE FR IN BR".split()), rnd.choice(["phone", "car", "web"]),
                    int(rnd.random() ** 2 * 9000), rnd.randrange(60, 3600)))
    cells = defaultdict(lambda: [0, 0, HLL(11)])
    for hour, land, app, who, sec in raw:
        c = cells[hour, land, app]
        c[0] += 1
        c[1] += sec
        c[2].add(who)
    print(f"    {len(raw):,} plays became {len(cells)} rows")
    sel = [c for (h, land, app), c in cells.items() if land == "IN" and 8 <= h < 20]
    joined = HLL(11)
    for c in sel:
        joined |= c[2]
    true = {w for h, land, a, w, s in raw if land == "IN" and 8 <= h < 20}
    n, s = sum(c[0] for c in sel), sum(c[1] for c in sel)
    assert n == sum(1 for h, land, a, w, x in raw if land == "IN" and 8 <= h < 20)
    print(f"    India, 8 to 20 h: plays {n:,} (exact), mean length {s / n:.0f} s (exact), "
          f"listeners {joined.count():,.0f} (true {len(true):,})")
    print(f"    adding the listeners of the {len(sel)} rows would give {sum(c[2].count() for c in sel):,.0f}")


SECTIONS = {"plays": plays, "hot": hot, "window": window, "bloom": bloom, "countmin": countmin, "heavy": heavy,
            "sample": sample, "distinct": distinct, "percentile": percentile, "columns": columns,
            "table": table, "rollup": rollup}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
            print("   " + " ".join(section.__doc__.split()))
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
        print("   " + " ".join(SECTIONS[argv[1]].__doc__.split()))
    else:
        raise SystemExit(__doc__)
