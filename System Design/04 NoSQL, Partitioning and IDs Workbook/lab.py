"""Lab for "NoSQL, Partitioning and IDs". Only the Python standard library, Python 3.9 or newer.

    python3 lab.py              run everything (about ten seconds)
    python3 lab.py ring         a hash ring with virtual nodes: balance and movement
    python3 lab.py compare      modulo, ring, rendezvous and jump hashing side by side
    python3 lab.py bounded      a hash ring with a load limit for every server
    python3 lab.py hot          one hot key, and what salting does to it
    python3 lab.py table        a tiny store with partition key, sort key and a late global index
    python3 lab.py reshard      move data while it changes, first carelessly, then safely
    python3 lab.py snowflake    64-bit IDs with a clock that jumps back
    python3 lab.py uuid         UUID version 7 by hand, and page splits in an index
    python3 lab.py birthday     the collision formula against a simulation
    python3 lab.py bloom        a Bloom filter, its error rate, and what overfilling does

Read a section, guess the result, run it, then change the values named after "Try".
"""
import bisect
import hashlib
import math
import random
import sys
from collections import Counter, defaultdict

RING = 2 ** 64


def h64(text):
    """A 64-bit hash that is the same in every process (Python's own hash() of a text is not)."""
    return int.from_bytes(hashlib.blake2b(str(text).encode(), digest_size=8).digest(), "big")


# ---------------------------------------------------------------- placement
class Ring:
    def __init__(self, servers, points=100):
        self.points = sorted((h64(f"{s}#{i}"), s) for s in servers for i in range(points))
        self.places = [p for p, _ in self.points]

    def owner(self, key):
        if not self.points:
            raise LookupError("the ring has no servers")
        i = bisect.bisect_left(self.places, h64(key))   # first point at or after the key
        return self.points[i % len(self.points)][1]     # past the end: wrap around


def modulo(servers):
    return lambda key: servers[h64(key) % len(servers)]


def rendezvous(servers):
    return lambda key: max(servers, key=lambda s: (h64(f"{s}|{key}"), s))


def jump(servers):
    def owner(key):
        k, b, j = h64(key), -1, 0
        while j < len(servers):
            b = j
            k = (k * 2862933555777941757 + 1) % 2 ** 64
            j = int((b + 1) * 2 ** 31 / ((k >> 33) + 1))
        return servers[b]
    return owner


def spread(owner, keys, servers):
    """Busiest server divided by the average."""
    load = Counter(owner(k) for k in keys)
    return max(load[s] for s in servers) * len(servers) / len(keys)


def ring():
    servers = [f"s{i}" for i in range(10)]
    keys = [f"player{i}" for i in range(20_000)]
    print("  points per server   busiest/average   moved by an 11th server   (ideal 9.1%)")
    for v in (1, 10, 100, 400):
        old, new = Ring(servers, v), Ring(servers + ["s10"], v)
        moves = [(old.owner(k), new.owner(k)) for k in keys if old.owner(k) != new.owner(k)]
        assert all(b == "s10" for _, b in moves)        # keys move only to the new server
        print(f"  {v:>17}   {spread(old.owner, keys, servers):>15.2f}   {len(moves) / len(keys):>23.1%}")
    print("  who takes over the keys when s3 dies?")
    for v in (1, 100):
        old, new = Ring(servers, v), Ring([s for s in servers if s != "s3"], v)
        heirs = Counter(new.owner(k) for k in keys if old.owner(k) == "s3")
        print(f"    {v:>3} points: {len(heirs)} heirs, the largest takes {max(heirs.values()) / sum(heirs.values()):.0%} of them")
    # 100 servers at random places. One point each: theory says H(100). Many points: 1 + sqrt(2 ln n / V)
    rng, n = random.Random(1), 100
    for v, runs in ((1, 400), (100, 20), (1_000, 4)):
        total = 0.0
        for _ in range(runs):
            p, share = sorted((rng.random(), s) for s in range(n) for _ in range(v)), [0.0] * n
            for (a, _), (b, s) in zip([(p[-1][0] - 1, 0)] + p, p):
                share[s] += b - a                       # a server owns the arc that ends at its point
            total += max(share) * n / runs
        theory = sum(1 / i for i in range(1, n + 1)) if v == 1 else 1 + math.sqrt(2 * math.log(n) / v)
        print(f"  100 servers, {v:>5} points each: busiest {total:.2f} x average, theory about {theory:.2f}")
        assert abs(total - theory) < 0.4
    print("  Try: give s0 twice as many points as the others and measure its share.")


def compare():
    keys = [f"k{i}" for i in range(6_000)]
    base = [f"s{i}" for i in range(10)]
    changes = {"add one": base + ["s10"], "remove last": base[:-1], "remove s2": [s for s in base if s != "s2"]}
    methods = {"modulo": modulo, "ring, 100 points": lambda s: Ring(s, 100).owner, "rendezvous": rendezvous, "jump": jump}
    print(f"  {'method':<18}{'busiest/avg':>12}" + "".join(f"{c:>14}" for c in changes))
    for name, make in methods.items():
        before = make(base)
        moved = {}
        for c, s in changes.items():
            after = make(s)
            moved[c] = sum(before(k) != after(k) for k in keys) / len(keys)
        print(f"  {name:<18}{spread(before, keys, base):>12.2f}" + "".join(f"{moved[c]:>14.1%}" for c in changes))
        if name != "modulo":
            assert moved["add one"] < 0.15
    for n in range(2, 40):                              # the proof of Unit 4: N -> M keeps N / lcm(N, M)
        for m in (n + 1, 2 * n):
            block = n * m // math.gcd(n, m)
            assert sum(x % n == x % m for x in range(block)) == n
    print("  Checked for N = 2..39: going from N to M, modulo keeps exactly N / lcm(N, M) of the keys.")
    print("  Try: change the base to 4 servers and add 4 more. Why is modulo suddenly as good as the others?")


def bounded():
    rng = random.Random(3)
    servers = [f"s{i}" for i in range(8)]
    r = Ring(servers, 50)
    requests = ["famous" if rng.random() < 0.4 else f"film{rng.randrange(5000)}" for _ in range(4_000)]
    print("  limit c      busiest/average   servers that hold the famous film")
    for c in (None, 2.0, 1.25, 1.05):
        load, famous = Counter(), set()
        for n, key in enumerate(requests, 1):
            cap = math.ceil(c * n / len(servers)) if c else math.inf
            i = bisect.bisect_left(r.places, h64(key))
            while load[r.points[i % len(r.points)][1]] >= cap:
                i += 1
            s = r.points[i % len(r.points)][1]
            load[s] += 1
            if key == "famous":
                famous.add(s)
        worst = max(load.values()) * len(servers) / len(requests)
        assert c is None or worst <= c + 0.01
        print(f"  {str(c or 'none'):<12} {worst:>15.2f}   {len(famous):>10}")
    print("  Try: raise the share of the famous film to 0.8. Which limit still keeps most of its cache hits?")


# ---------------------------------------------------------------- heat
def hot():
    rng = random.Random(7)
    shards, total, capacity = 40, 200_000, 10_000       # writes in one second
    weights = [1 / (i + 1) for i in range(5_000)]       # Zipf popularity
    events = rng.choices(range(5_000), weights, k=total)
    print(f"  {total:,} writes, {shards} shards, limit {capacity:,} per shard (average {total // shards:,})")
    share = Counter(events)[0] / total
    print(f"  the hottest key gets {share:.1%}; ceiling without a split: {capacity / share:,.0f} writes per second")
    for k in (1, 4, 16, 64):
        load, where = Counter(), set()
        for n, key in enumerate(events):
            name = f"match{key}#{h64(('event', n)) % k}" if key < 20 else f"match{key}"   # salt only the top 20
            s = h64(name) % shards
            load[s] += 1
            if key == 0:
                where.add(s)
        print(f"  k = {k:<3} busiest shard {max(load.values()):>7,}   a read of the hottest key asks {k} {'part' if k == 1 else 'parts'} on {len(where)} {'shard' if len(where) == 1 else 'shards'}")
    # Space-Saving: find the hot keys with 50 counters instead of 5,000
    count, error = {}, {}
    for key in events:
        if key in count:
            count[key] += 1
        elif len(count) < 50:
            count[key], error[key] = 1, 0
        else:
            low = min(count, key=count.get)
            v = count.pop(low)
            error.pop(low)
            count[key], error[key] = v + 1, v
    true = Counter(events)
    assert all(k in count for k, c in true.items() if c > total / 50)
    assert all(true[k] <= c <= true[k] + total / 50 for k, c in count.items())
    top = sorted(count, key=lambda k: error[k] - count[k])[:5]
    print("  hottest keys found with only 50 counters:", top)
    print("  Try: with k = 64 the busiest shard is hardly better than with k = 16. Which keys are on it?")


# ---------------------------------------------------------------- a small NoSQL store
class Store:
    """Items live in partitions (by hash of pk) and are sorted by sk. One global index is filled later."""

    def __init__(self, shards=8):
        self.shards = [defaultdict(dict) for _ in range(shards)]
        self.index, self.log, self.read_items, self.asked = defaultdict(dict), [], 0, set()

    def shard(self, pk):
        i = h64(pk) % len(self.shards)
        self.asked.add(i)
        return self.shards[i]

    def put(self, pk, sk, item, only_if_new=False):
        part = self.shard(pk)[pk]
        if only_if_new and sk in part:
            return False
        old = part.get(sk)
        part[sk] = item
        self.log.append((pk, sk, old, item))            # the index learns about it later
        return True

    def query(self, pk, begins="", after="", limit=100):
        part = self.shard(pk)[pk]
        keys = sorted(k for k in part if k.startswith(begins) and k > after)[:limit]
        self.read_items += len(keys)
        return [(k, part[k]) for k in keys]

    def update_index(self, attribute):
        for pk, sk, old, new in self.log:
            if old and attribute in old:
                self.index[old[attribute]].pop((pk, sk), None)
            if attribute in new:
                self.index[new[attribute]][(pk, sk)] = True
        self.log.clear()


def table():
    db, rng = Store(), random.Random(5)
    for p in range(500):
        db.put(f"PARCEL#{p}", "META", {"status": "moving", "customer": f"C{p % 50}"})
        for e in range(6):
            db.put(f"PARCEL#{p}", f"EVENT#2026-03-{e + 1:02d}", {"depot": rng.randrange(20)})
    db.asked.clear()
    db.read_items = 0
    rows = db.query("PARCEL#88")
    print(f"  parcel 88 with its history: {len(rows)} items, {db.read_items} read, {len(db.asked)} shard asked")
    page1 = db.query("PARCEL#88", "EVENT#", limit=3)
    page2 = db.query("PARCEL#88", "EVENT#", after=page1[-1][0], limit=3)
    assert [k for k, _ in page1 + page2] == [f"EVENT#2026-03-{d:02d}" for d in range(1, 7)]
    print("  two pages by last key seen:", page1[-1][0], "->", page2[-1][0])
    db.update_index("status")
    db.put("PARCEL#88", "META", {"status": "delivered", "customer": "C38"})
    ghost = ("PARCEL#88", "META") in db.index["moving"]
    print(f"  parcel 88 is delivered. Does the late index still list it as moving? {ghost}")
    assert ghost
    kept = [k for k in db.index["moving"] if db.shard(k[0])[k[0]][k[1]]["status"] == "moving"]
    print(f"  after checking each hit against the row itself: {len(kept)} of {len(db.index['moving'])} hits are true")
    db.update_index("status")
    assert ("PARCEL#88", "META") not in db.index["moving"]
    first, second = (db.put("EMAIL#ana@example.com", "OWNER", {"user": u}, only_if_new=True) for u in (1, 2))
    print(f"  two sign-ups with one email, decided by a condition: {first}, {second}")
    assert first and not second
    print("  Try: write the query 'all parcels of customer C38'. How many shards must you ask without a second index?")


# ---------------------------------------------------------------- live move
def reshard():
    def run(safe, seed=11):
        rng, old, new, version = random.Random(seed), {}, {}, 0
        for k in range(3_000):
            version += 1
            old[k] = (version, f"v{version}")
        late = []                                       # rows read by the copier, not written yet

        def forward(k, row):                            # a change of the old side reaches the new side
            if safe:
                if k not in new or new[k][0] < row[0]:
                    new[k] = row                        # deletes stay as a marker with a version
            elif row[1] is None:
                new.pop(k, None)
            else:
                new[k] = row

        for k in range(3_000):
            late.append((k, old[k]))                    # the copier reads ...
            for _ in range(2):                          # ... meanwhile users change and delete rows
                version += 1
                target = rng.randrange(max(0, k - 25), 3_000) if rng.random() < 0.5 else k
                old[target] = (version, None if rng.random() < 0.15 else f"v{version}")
                forward(target, old[target])
            if len(late) > 20:                          # ... and writes later, in another order
                j, row = late.pop(rng.randrange(len(late)))
                if safe:
                    forward(j, row)
                elif row[1] is not None:
                    new[j] = row
        for j, row in late:
            forward(j, row) if safe else (row[1] is not None and new.__setitem__(j, row))
        return old, new

    def alive(rows):
        return {k: r[1] for k, r in rows.items() if r[1] is not None}

    def checksum(rows, lo, hi):
        return hashlib.sha256(repr([(k, rows[k]) for k in range(lo, hi) if k in rows]).encode()).hexdigest()

    for safe in (False, True):
        old, new = run(safe)
        a, b = alive(old), alive(new)
        wrong = sum(1 for k in a if k in b and a[k] != b[k])
        back = sum(1 for k in b if k not in a)
        lost = sum(1 for k in a if k not in b)
        bad = [lo for lo in range(0, 3_000, 100) if checksum(a, lo, lo + 100) != checksum(b, lo, lo + 100)]
        print(f"  {'versions and markers' if safe else 'careless copy':<21} old values {wrong:>4}, deleted rows back {back:>3}, lost {lost:>3},"
              f" ranges that differ {len(bad)}/30")
        assert (a == b) == safe
    bad_share, n = 0.001, 3_000
    print(f"  {n:,} random samples miss an error rate of 0.1% with probability {(1 - bad_share) ** n:.1%} (rule of three)")
    print("  Try: in the safe version, let a delete remove the row instead of leaving a marker. What comes back?")


# ---------------------------------------------------------------- IDs
class Snowflake:
    def __init__(self, worker, clock, worker_bits=10, seq_bits=12, careful=True):
        self.worker, self.clock, self.wb, self.sb, self.careful = worker, clock, worker_bits, seq_bits, careful
        self.last, self.seq = -1, 0

    def next_id(self):
        now = self.clock()
        if self.careful and now < self.last:            # the clock went back: stay at the old time
            now = self.last
        if now == self.last:
            self.seq = (self.seq + 1) % 2 ** self.sb
            if self.seq == 0:                           # this millisecond is full: use the next one
                now = self.last + 1
        else:
            self.seq = 0
        self.last = now
        return now << (self.wb + self.sb) | self.worker << self.sb | self.seq


def snowflake():
    x = 1000 << 22 | 5 << 12 | 3
    print(f"  tick 1000, worker 5, sequence 3 -> {x:,} -> back: {x >> 22}, {x >> 12 & 1023}, {x & 4095}")
    assert x == 4_194_324_483

    def ticking():                                      # 3 calls per ms; after 200 ms the clock jumps back 80 ms
        t = [5_000 + i // 3 for i in range(600)] + [5_120 + i // 3 for i in range(600)]
        it = iter(t)
        return lambda: next(it)

    for careful in (False, True):
        g = Snowflake(7, ticking(), careful=careful)
        ids = [g.next_id() for _ in range(1_200)]
        print(f"  clock jumps back 80 ms, careful = {careful!s:<5} duplicates: {len(ids) - len(set(ids)):>3}   always growing: {ids == sorted(ids)}")
        assert (len(set(ids)) == len(ids)) == careful
    a, b = Snowflake(7, ticking()), Snowflake(7, ticking())
    twins = {a.next_id() for _ in range(300)} & {b.next_id() for _ in range(300)}
    print(f"  two machines with the same worker number: {len(twins)} of 300 IDs exist twice")
    big = 300_000_000_000 << 22 | 5 << 12 | 3
    print(f"  as a JavaScript number, {big} becomes {int(float(big))}")
    print(f"  41 bits of ms last {2 ** 41 / 1000 / 86400 / 365.25:.1f} years; 2^53 is reached after {2 ** 31 / 86_400_000:.0f} days")
    print("  Try: give the generator only 1 sequence bit and call it 5 times per ms. How far does it run ahead of the clock?")


def uuid7(ms, rng):
    """48 bits of time, version 7, 12 random bits, variant 10, 62 random bits (RFC 9562)."""
    return ms << 80 | 7 << 76 | rng.getrandbits(12) << 64 | 2 << 62 | rng.getrandbits(62)


def leaf_pages(keys, room=100, cache=40):
    """Insert keys into sorted pages. Returns (pages, share filled, share of inserts whose page was not in memory)."""
    first, pages, recent, misses = [-1], [[]], {}, 0
    for n, key in enumerate(keys):
        i = bisect.bisect_right(first, key) - 1
        page = pages[i]
        if id(page) not in recent:
            misses += 1
        recent.pop(id(page), None)
        recent[id(page)] = n                            # most recently used pages are at the end
        if len(recent) > cache:
            recent.pop(next(iter(recent)))
        bisect.insort(page, key)
        if len(page) > room:
            cut = room * 9 // 10 if i == len(pages) - 1 else room // 2   # at the right end, keep 90%
            right = page[cut:]
            del page[cut:]
            pages.insert(i + 1, right)
            first.insert(i + 1, right[0])
            recent[id(right)] = n
    return len(pages), len(keys) / (len(pages) * room), misses / len(keys)


def uuid():
    rng = random.Random(9)
    u = f"{uuid7(1_772_000_000_000, rng):032x}"
    print(f"  a version 7 UUID by hand: {u[:8]}-{u[8:12]}-{u[12:16]}-{u[16:20]}-{u[20:]}")
    assert u[12] == "7" and u[16] in "89ab" and int(u[:12], 16) == 1_772_000_000_000
    n = 40_000
    v4 = [rng.getrandbits(128) for _ in range(n)]
    v7 = [uuid7(1_772_000_000_000 + i // 20, rng) for i in range(n)]
    print("  keys                 pages   filled   page not in memory (40 pages cached)")
    for name, keys in (("random (v4)", v4), ("by time (v7)", v7)):
        pages, fill, miss = leaf_pages(keys)
        print(f"  {name:<18} {pages:>7,}   {fill:>6.0%}   {miss:>8.1%}")
    assert leaf_pages(v7)[2] < 0.05 < leaf_pages(v4)[2]
    print("  Try: let the v7 keys arrive up to 5 seconds late (add random delays to the time). When does the advantage disappear?")


def birthday():
    rng = random.Random(2)
    print("  values N       draws n   formula    exact   simulation")
    for N, n in ((365, 23), (10_000, 120), (1_000_000, 500), (2 ** 32, 77_163)):
        exact = 1.0
        for i in range(n):
            exact *= 1 - i / N
        formula = 1 - math.exp(-n * (n - 1) / 2 / N)
        runs = 2_000 if n < 1_000 else 40
        hits = sum(len({rng.randrange(N) for _ in range(n)}) < n for _ in range(runs))
        print(f"  {N:<15,}{n:<8,} {formula:>7.1%}  {1 - exact:>7.1%}  {hits / runs:>7.1%}   ({runs:,} runs)")
        assert abs(formula - (1 - exact)) < 0.01
    for bits, n in ((64, 10 ** 9), (122, 10 ** 9), (122, 10 ** 15)):
        print(f"  {bits} random bits, {n:.0e} IDs: chance of any collision {-math.expm1(-n * n / 2 ** (bits + 1)):.2g}")
    tickets, seen = 5_000, 10
    est = [max(rng.sample(range(1, tickets + 1), seen)) * (1 + 1 / seen) - 1 for _ in range(4_000)]
    print(f"  counting strangers' tickets: {tickets:,} sold, {seen} seen, average estimate {sum(est) / len(est):,.0f}")
    assert abs(sum(est) / len(est) - tickets) < 50
    print("  Try: seed a new generator with a number from 0 to 999 for each ID and use 122 bits. When do they collide?")


# ---------------------------------------------------------------- filter
def bloom():
    n = 20_000
    m, k = math.ceil(-n * math.log(0.01) / math.log(2) ** 2), 7
    bits = bytearray(m)

    def places(key):
        a = h64(key)
        lo, hi = a & 0xFFFFFFFF, a >> 32 | 1
        return [(lo + i * hi) % m for i in range(k)]    # k positions from one hash

    print(f"  planned for {n:,} keys and 1% errors: {m:,} bits = {m / n:.2f} per key, {k} hash functions")
    for batch in range(1, 4):
        for i in range((batch - 1) * n, batch * n):
            for p in places(f"key{i}"):
                bits[p] = 1
        assert all(all(bits[p] for p in places(f"key{i}")) for i in range(0, batch * n, 97))   # never a false "no"
        wrong = sum(all(bits[p] for p in places(f"other{i}")) for i in range(20_000)) / 20_000
        theory = (1 - math.exp(-k * batch * n / m)) ** k
        print(f"  {batch * n:>7,} keys inside: false 'perhaps' {wrong:>6.1%}   formula {theory:>6.1%}   bits set {sum(bits) / m:.0%}")
        assert abs(wrong - theory) < 0.02
    print("  Try: clear the bits of one key to 'delete' it. How many of the other keys now get a wrong 'no'?")


SECTIONS = {f.__name__: f for f in (ring, compare, bounded, hot, table, reshard, snowflake, uuid, birthday, bloom)}

if __name__ == "__main__":
    if len(sys.argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif len(sys.argv) == 2 and sys.argv[1] in SECTIONS:
        SECTIONS[sys.argv[1]]()
    else:
        raise SystemExit(__doc__)
