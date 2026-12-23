"""Workbook 05 lab: caching and fast reads, small enough to read in one sitting.

    python3 lab.py            every section
    python3 lab.py hitrate    average wait, database load, and pages that need many lookups
    python3 lab.py lru        LRU from a dict and a linked list, checked against OrderedDict
    python3 lab.py policies   nine eviction policies on four kinds of traffic, with the best possible as the bound
    python3 lab.py mrc        a miss-ratio curve for every cache size from one pass (stack distance)
    python3 lab.py che        predict the hit rate of LRU with one number, then check by simulation
    python3 lab.py race       the stale-set race with real threads, then fixed with a lease
    python3 lab.py flight     a stampede with real threads, then single flight, then a failing loader
    python3 lab.py xfetch     early expiry by dice: about 2.7 loads per expiry, whatever the traffic
    python3 lab.py missing    keys that do not exist: negative caching and a Bloom filter
    python3 lab.py store      a small Redis-like server on localhost: expiry, sampling, one slow command
    python3 lab.py slots      adding a cache node: hash % n against fixed slots
    python3 lab.py metastable a database that never recovers after its cache was emptied, and three ways out

Python standard library only. Seeded, so you get the same numbers each time
(sections with threads or sockets print times that vary a little).
"""

import random
import socketserver
import threading
import time
from bisect import bisect_left
from collections import Counter, OrderedDict, defaultdict, deque
from hashlib import blake2b
from itertools import accumulate
from math import ceil, e, exp, log
from socket import create_connection
from sys import argv


# ----------------------------------------------------------------- traffic
def zipf(n_keys, n, alpha=0.9, seed=1):
    """n requests; key 0 is the most popular, key r is asked for in proportion to 1 / (r+1)^alpha."""
    rng = random.Random(seed)
    cum = list(accumulate(1 / (r + 1) ** alpha for r in range(n_keys)))
    return [bisect_left(cum, rng.random() * cum[-1]) for _ in range(n)]


# ----------------------------------------------------------------- hitrate
def hitrate():
    """Try: set DB_MS to 200. Predict which column changes and which does not."""
    cache_ms, db_ms, reads = 1, 25, 40_000
    print(f"cache {cache_ms} ms, database {db_ms} ms, {reads:,} reads per second")
    print("  hit rate   average wait   database reads/s   page with 40 lookups hits the database")
    for h in (0.80, 0.90, 0.95, 0.99, 0.999):
        wait, load, page = cache_ms + (1 - h) * db_ms, reads * (1 - h), 1 - h ** 40
        print(f"   {100 * h:5.1f}%      {wait:5.2f} ms        {load:7,.0f}              {100 * page:5.1f}% of pages")
    assert round(reads * (1 - .90)) == 2 * round(reads * (1 - .95))
    print("notice: 95% -> 90% looks like 5 points. For the database it is twice the work.")


# --------------------------------------------------------------------- lru
class LRU:
    """A dict finds the node. A doubly linked list remembers the order of use. Every step is O(1)."""

    class Node:
        __slots__ = ("key", "value", "prev", "next")

        def __init__(self, key=None, value=None):
            self.key, self.value, self.prev, self.next = key, value, None, None

    def __init__(self, capacity):
        self.capacity, self.map = capacity, {}
        self.new, self.old = self.Node(), self.Node()          # two sentinels: no empty-list special cases
        self.new.next, self.old.prev = self.old, self.new

    def _unlink(self, n):
        n.prev.next, n.next.prev = n.next, n.prev

    def _to_front(self, n):
        n.prev, n.next = self.new, self.new.next
        self.new.next.prev = n
        self.new.next = n

    def get(self, key):
        n = self.map.get(key)
        if n is None:
            return None
        self._unlink(n)
        self._to_front(n)
        return n.value

    def put(self, key, value):
        n = self.map.get(key)
        if n is not None:
            n.value = value
            self._unlink(n)
        else:
            if len(self.map) >= self.capacity:
                last = self.old.prev
                self._unlink(last)
                del self.map[last.key]
            n = self.map[key] = self.Node(key, value)
        self._to_front(n)

    def keys(self):
        n, out = self.new.next, []
        while n is not self.old:
            out.append(n.key)
            n = n.next
        return out


def lru():
    """Try: remove the _unlink call in get(). Predict which assert fails, then run it."""
    c = LRU(3)
    for k in "abc":
        c.put(k, k.upper())
    print("after a, b, c (newest first):", c.keys())
    c.get("a")
    print("after reading a:             ", c.keys())
    c.put("d", "D")
    print("after adding d, b is gone:   ", c.keys())
    assert c.keys() == ["d", "a", "c"]
    mine, model, rng = LRU(50), OrderedDict(), random.Random(4)
    for _ in range(50_000):                                     # compare with a simple, obviously right model
        k = rng.randrange(120)
        if rng.random() < 0.6:
            got, want = mine.get(k), model.get(k)
            if k in model:
                model.move_to_end(k)
            assert got == want
        else:
            v = rng.random()
            mine.put(k, v)
            model[k] = v
            model.move_to_end(k)
            if len(model) > 50:
                model.popitem(last=False)
    assert mine.keys() == list(reversed(model))
    print("50,000 random operations agree with the model")


# ---------------------------------------------------------------- policies
def run_fifo(trace, size):
    q, inside, hits = deque(), set(), 0
    for k in trace:
        if k in inside:
            hits += 1
            continue
        if len(inside) >= size:
            inside.discard(q.popleft())
        q.append(k)
        inside.add(k)
    return hits


def run_lru(trace, size):
    d, hits = OrderedDict(), 0
    for k in trace:
        if k in d:
            hits += 1
            d.move_to_end(k)
            continue
        if len(d) >= size:
            d.popitem(last=False)
        d[k] = 1
    return hits


def run_lfu(trace, size):
    """Exact LFU. Counts live only while the key is cached. Ties: the least recently used goes."""
    count, groups, low, hits = {}, defaultdict(OrderedDict), 0, 0
    for k in trace:
        if k in count:
            hits += 1
            c = count[k]
            del groups[c][k]
            if not groups[c] and low == c:
                low += 1
            count[k] = c + 1
            groups[c + 1][k] = 1
            continue
        if len(count) >= size:
            victim, _ = groups[low].popitem(last=False)
            del count[victim]
        count[k], low = 1, 1
        groups[1][k] = 1
    return hits


def run_clock(trace, size):
    ring, bit, where, hand, hits = [], [], {}, 0, 0
    for k in trace:
        if k in where:
            hits += 1
            bit[where[k]] = 1
            continue
        if len(ring) < size:
            where[k] = len(ring)
            ring.append(k)
            bit.append(0)
            continue
        while bit[hand]:                                        # a used entry gets a second chance
            bit[hand] = 0
            hand = (hand + 1) % size
        del where[ring[hand]]
        ring[hand], bit[hand], where[k] = k, 0, hand
        hand = (hand + 1) % size
    return hits


def run_slru(trace, size, protected=0.8):
    """Two LRU lists. A second use moves an entry from probation to protected."""
    top = max(1, int(size * protected)) if size > 1 else 0
    prob, prot, hits = OrderedDict(), OrderedDict(), 0
    for k in trace:
        if k in prot:
            hits += 1
            prot.move_to_end(k)
        elif k in prob:
            hits += 1
            if top:
                del prob[k]
                prot[k] = 1
                if len(prot) > top:
                    back, _ = prot.popitem(last=False)
                    prob[back] = 1
        else:
            if len(prob) + len(prot) >= size:
                (prob or prot).popitem(last=False)
            prob[k] = 1
    return hits


def run_sieve(trace, size):
    """One queue, one bit, one hand. Survivors stay where they are; new keys enter at the head."""
    prev, nxt, seen, head, tail, hand, hits = {}, {}, {}, None, None, None, 0
    for k in trace:
        if k in seen:
            hits += 1
            seen[k] = 1
            continue
        if len(seen) >= size:
            o = hand if hand is not None else tail
            while seen[o]:
                seen[o] = 0
                o = prev[o] if prev[o] is not None else tail
            hand = prev[o]                                      # next time, continue towards the head
            p, n = prev.pop(o), nxt.pop(o)
            if p is not None:
                nxt[p] = n
            else:
                head = n
            if n is not None:
                prev[n] = p
            else:
                tail = p
            del seen[o]
        prev[k], nxt[k], seen[k] = None, head, 0
        if head is not None:
            prev[head] = k
        head = k
        if tail is None:
            tail = k
    return hits


def run_s3fifo(trace, size):
    small_size = max(1, size // 10)
    small, main, ghost, freq, hits = deque(), deque(), OrderedDict(), {}, 0

    def evict_main():
        while main:
            t = main.popleft()
            if freq[t] > 0:
                freq[t] -= 1
                main.append(t)
            else:
                del freq[t]
                return

    def evict():
        if len(small) >= small_size or not main:
            while small:
                t = small.popleft()
                if freq[t] > 1:                                 # used again while on trial: promote
                    freq[t] = 0
                    main.append(t)
                else:                                           # one-hit wonder: out, but remember the name
                    del freq[t]
                    ghost[t] = 1
                    if len(ghost) > size:
                        ghost.popitem(last=False)
                    return
        evict_main()

    for k in trace:
        if k in freq:
            hits += 1
            freq[k] = min(3, freq[k] + 1)
            continue
        while len(freq) >= size:
            evict()
        if k in ghost:
            del ghost[k]
            main.append(k)
        else:
            small.append(k)
        freq[k] = 0
    return hits


def run_tinylfu(trace, size):
    """A tiny LRU window, then admission: a newcomer must be more popular than the victim it would replace.
    Real versions count with a small sketch (Workbook 10). Here the counts are exact and halved now and then."""
    window_size = max(1, size // 100)
    main_size = size - window_size
    top = int(main_size * 0.8)
    window, prob, prot, seen, n, hits = OrderedDict(), OrderedDict(), OrderedDict(), Counter(), 0, 0
    for k in trace:
        seen[k] += 1
        n += 1
        if n >= 10 * size:                                      # aging: old fame fades
            seen, n = Counter({q: c // 2 for q, c in seen.items() if c > 1}), n // 2
        if k in window:
            hits += 1
            window.move_to_end(k)
        elif k in prot:
            hits += 1
            prot.move_to_end(k)
        elif k in prob:
            hits += 1
            if top:
                del prob[k]
                prot[k] = 1
                if len(prot) > top:
                    back, _ = prot.popitem(last=False)
                    prob[back] = 1
        else:
            window[k] = 1
            if len(window) > window_size:
                cand, _ = window.popitem(last=False)
                if len(prob) + len(prot) < main_size:
                    prob[cand] = 1
                elif main_size:
                    place = prob or prot
                    victim = next(iter(place))
                    if seen[cand] > seen[victim]:
                        del place[victim]
                        prob[cand] = 1
    return hits


def run_belady(trace, size):
    """Knows the future: evicts the key whose next use is furthest away. Nobody can do better."""
    never, nxt, last = len(trace), [0] * len(trace), {}
    for i in range(len(trace) - 1, -1, -1):
        nxt[i] = last.get(trace[i], never)
        last[trace[i]] = i
    due, hits = {}, 0
    for i, k in enumerate(trace):
        if k in due:
            hits += 1
        elif len(due) >= size:
            del due[max(due, key=due.get)]
        due[k] = nxt[i]
    return hits


POLICIES = {"FIFO": run_fifo, "LRU": run_lru, "CLOCK": run_clock, "LFU": run_lfu, "SLRU": run_slru,
            "SIEVE": run_sieve, "S3-FIFO": run_s3fifo, "W-TinyLFU": run_tinylfu, "best possible": run_belady}


def traffic(kind, n=20_000, keys=2_000):
    base = zipf(keys, n, 0.9, seed=7)
    if kind == "popular keys":
        return base
    if kind == "popular keys + a crawler":                      # after every 400 requests, 300 keys nobody asks for again
        out, fresh = [], keys
        for i, k in enumerate(base):
            out.append(k)
            if i % 400 == 399:
                out += range(fresh, fresh + 300)
                fresh += 300
        return out
    if kind == "a loop slightly too big":
        return [i % 220 for i in range(n)]
    return [k + 300 * (i // 2_500) for i, k in enumerate(base)]  # "taste changes": popularity moves on


def policies(size=200):
    """Try: call policies(20). Predict which policy gains most from a tiny cache."""
    kinds = ["popular keys", "popular keys + a crawler", "a loop slightly too big", "taste changes"]
    print(f"cache of {size} entries, hit rate in % (the crawler's own requests are not counted)")
    print(" " * 15 + "".join(f"{k:>17}" for k in ("popular", "+ crawler", "loop", "taste changes")))
    got = {}
    for name, run in POLICIES.items():
        row = []
        for kind in kinds:
            t = traffic(kind)
            row.append(100 * run(t, size) / 20_000)
        got[name] = row
        print(f"{name:15}" + "".join(f"{x:17.1f}" for x in row))
    for name in POLICIES:
        assert all(a <= b + 1e-9 for a, b in zip(got[name], got["best possible"]))
    assert got["LRU"][2] == 0 and got["best possible"][2] > 80
    print("notice: on the loop, LRU throws away exactly what comes next, every time.")
    return got


# --------------------------------------------------------------------- mrc
def stack_distances(trace):
    """How many different keys were used since the last use of this one (counting itself)? LRU with C slots hits
    exactly when this number is at most C. A Fenwick tree answers it in O(log n)."""
    n, tree, last, out = len(trace), [0] * (len(trace) + 1), {}, []

    def add(i, d):
        i += 1
        while i <= n:
            tree[i] += d
            i += i & -i

    def upto(i):
        s, i = 0, i + 1
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s

    for i, k in enumerate(trace):
        if k in last:
            out.append(upto(n - 1) - upto(last[k]) + 1)
            add(last[k], -1)
        else:
            out.append(None)
        add(i, 1)
        last[k] = i
    return out


def mrc():
    """Try: change the trace to traffic("a loop slightly too big"). Predict the shape of the curve first."""
    print("distances for a b c a a d b:", stack_distances(list("abcaadb")))
    assert stack_distances(list("abcaadb")) == [None, None, None, 3, 1, None, 4]
    trace = traffic("popular keys")
    hist = Counter(d for d in stack_distances(trace) if d)
    print("one pass gives every size:")
    for size in (25, 50, 100, 200, 400, 800):
        predicted = sum(c for d, c in hist.items() if d <= size)
        assert predicted == run_lru(trace, size)                # not an estimate: equal, hit for hit
        miss = 1 - predicted / len(trace)
        print(f"   {size:4} entries: miss ratio {miss:.3f} " + "#" * int(60 * miss))
    # sampling: keep one key in 10 (always the same keys), shrink the cache by the same factor
    big = zipf(20_000, 200_000, 0.8, seed=3)
    keep = [k for k in big if blake2b(str(k).encode(), digest_size=2).digest()[0] % 10 == 0]
    dist = stack_distances(keep)
    due = len(big) / 10                                         # how many requests a perfect 1-in-10 sample would have
    hits = sum(1 for d in dist if d and d <= 200) + (due - len(keep))   # the difference is a few very hot keys: count as hits
    est = 1 - hits / due
    real = 1 - run_lru(big, 2_000) / len(big)
    print(f"sampled with {100 * len(keep) / len(big):.0f}% of requests: {est:.3f}, real miss ratio {real:.3f}")
    assert abs(est - real) < 0.05


# --------------------------------------------------------------------- che
def characteristic_time(rates, size):
    """The T for which the expected number of keys used in the last T seconds equals the cache size."""
    lo, hi = 0.0, 1.0
    held = lambda t: sum(1 - exp(-r * t) for r in rates)
    while held(hi) < size:
        hi *= 2
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if held(mid) < size else (lo, mid)
    return (lo + hi) / 2


def che():
    """Try: alpha = 0.6. Predict whether a 5% cache becomes better or worse."""
    n_keys, alpha, per_second = 2_000, 0.9, 1_000
    w = [1 / (r + 1) ** alpha for r in range(n_keys)]
    rates = [per_second * x / sum(w) for x in w]
    trace = zipf(n_keys, 120_000, alpha, seed=11)
    print("LRU hit rate: predicted from popularity alone, then simulated")
    for size in (20, 100, 400):
        t = characteristic_time(rates, size)
        guess = sum(r * (1 - exp(-r * t)) for r in rates) / per_second
        warm = run_lru(trace, size) / len(trace)
        print(f"   {size:4} entries: an unused key survives about {t:6.2f} s; predicted {guess:.3f}, simulated {warm:.3f}")
        assert abs(guess - warm) < 0.015
    print("notice: one number, the survival time T, replaces the whole simulation.")


# -------------------------------------------------------------------- race
class LeaseCache:
    """get() on a miss hands out a token. delete() cancels every token. A set with a cancelled token is refused."""

    def __init__(self):
        self.data, self.token, self.n, self.lock = {}, {}, 0, threading.Lock()

    def get(self, key):
        with self.lock:
            if key in self.data:
                return self.data[key], None
            if key in self.token:
                return None, None                               # somebody is already loading: wait and ask again
            self.n += 1
            self.token[key] = self.n
            return None, self.n

    def set(self, key, value, token):
        with self.lock:
            if self.token.get(key) != token:
                return False
            del self.token[key]
            self.data[key] = value
            return True

    def delete(self, key):
        with self.lock:
            self.data.pop(key, None)
            self.token.pop(key, None)


def race():
    """Try: move the writer's delete before its database write. Predict whether the lease still helps."""
    for guarded in (False, True):
        db, plain, lease = {"fare": 240}, {}, LeaseCache()
        has_read, has_written = threading.Event(), threading.Event()
        note = {}

        def reader():
            token = lease.get("fare")[1]
            old = db["fare"]                                    # 1. reads 240
            has_read.set()
            has_written.wait()                                  # 2. … is paused here …
            if guarded:
                note["stored"] = lease.set("fare", old, token)
            else:
                plain["fare"] = old                             # 5. stores the old value
                note["stored"] = True

        def writer():
            has_read.wait()
            db["fare"] = 260                                    # 3. new price
            plain.pop("fare", None)                             # 4. invalidates
            lease.delete("fare")
            has_written.set()

        ts = [threading.Thread(target=f) for f in (reader, writer)]
        [t.start() for t in ts]
        [t.join() for t in ts]
        cached = lease.data.get("fare") if guarded else plain.get("fare")
        print(f"{'with a lease' if guarded else 'plain cache '}: database {db['fare']}, late set accepted: "
              f"{note['stored']}, cache now holds {cached}")
        assert cached == (None if guarded else 240)
    print("notice: the plain cache stays wrong until the TTL ends, although the writer did everything right.")


# ------------------------------------------------------------------ flight
class SingleFlight:
    def __init__(self):
        self.lock, self.calls = threading.Lock(), {}

    def do(self, key, load):
        with self.lock:
            call = self.calls.get(key)
            leader = call is None
            if leader:
                call = self.calls[key] = {"done": threading.Event(), "value": None, "error": None}
        if not leader:
            call["done"].wait()
        else:
            try:
                call["value"] = load()
            except Exception as err:                            # followers must hear about failure too
                call["error"] = err
            finally:
                with self.lock:
                    del self.calls[key]
                call["done"].set()
        if call["error"]:
            raise call["error"]
        return call["value"]


def flight():
    """Try: remove the 'finally' and let the loader fail. Predict what happens to the 199 followers."""
    def crowd(work, n=200):
        gate, errors = threading.Barrier(n), []

        def one():
            gate.wait()
            try:
                work()
            except RuntimeError as err:
                errors.append(err)
        ts = [threading.Thread(target=one) for _ in range(n)]
        [t.start() for t in ts]
        [t.join() for t in ts]
        return len(errors)

    loads, lock = [0], threading.Lock()

    def slow_load():
        with lock:
            loads[0] += 1
        time.sleep(0.25)
        return "storm warning"

    cache = {}

    def naive():
        if "warning" not in cache:
            cache["warning"] = slow_load()

    crowd(naive)
    print(f"200 threads, no protection:  {loads[0]} loads")
    assert loads[0] > 20
    loads[0], sf = 0, SingleFlight()
    crowd(lambda: sf.do("warning", slow_load))
    print(f"200 threads, single flight:  {loads[0]} load")
    assert loads[0] <= 2

    def broken():
        time.sleep(0.25)
        raise RuntimeError("database down")
    errors = crowd(lambda: sf.do("warning", broken))
    print(f"loader fails:                {errors} callers get the error, {len(sf.calls)} calls left behind")
    assert errors == 200 and not sf.calls


# ------------------------------------------------------------------ xfetch
def xfetch():
    """Try: beta = 0.5. Predict the number of loads from e^(1/beta) before you run it."""
    def one_expiry(rate, delta, beta, ttl, rng):
        """Requests arrive at random. Returns (loads started before the new value lands, seconds early)."""
        t, loads, ready, first = 0.0, 0, None, None
        while True:
            t += rng.expovariate(rate)
            if ready is not None and t >= ready:
                return loads, ttl - first
            if t - delta * beta * log(1 - rng.random()) >= ttl:
                loads += 1
                if ready is None:
                    ready, first = t + delta, t

    rng = random.Random(5)
    print("rebuild takes 0.5 s, lifetime 20 s; mean over 400 expiries")
    print("  requests/s   plain TTL   early dice (beta 1)   starts this many seconds early")
    for rate in (20, 100, 500):
        runs = [one_expiry(rate, 0.5, 1.0, 20, rng) for _ in range(400)]
        mean = sum(r[0] for r in runs) / len(runs)
        early = sum(r[1] for r in runs) / len(runs)
        print(f"   {rate:6}      {1 + rate * 0.5:7.0f}        {mean:6.2f}               {early:5.2f}")
        assert mean < 4
    print(f"theory for busy keys: e^(1/beta) = {e:.2f} loads, at any traffic")


# ----------------------------------------------------------------- missing
class Bloom:
    def __init__(self, n, bits_per_key):
        self.m, self.k = n * bits_per_key, max(1, round(bits_per_key * log(2)))
        self.bits = bytearray(self.m // 8 + 1)

    def _spots(self, key):
        h = int.from_bytes(blake2b(str(key).encode(), digest_size=16).digest(), "big")
        a, b = h >> 64, (h & (2 ** 64 - 1)) | 1
        return ((a + i * b) % self.m for i in range(self.k))

    def add(self, key):
        for s in self._spots(key):
            self.bits[s >> 3] |= 1 << (s & 7)

    def __contains__(self, key):
        return all(self.bits[s >> 3] >> (s & 7) & 1 for s in self._spots(key))


def missing():
    """Try: 5 bits per key. Predict the share of false alarms with 0.6185^bits."""
    real, rng = set(range(20_000)), random.Random(2)
    bloom = Bloom(len(real), 10)
    for k in real:
        bloom.add(k)
    assert all(k in bloom for k in real)                        # never a false "no"
    few = [10 ** 9 + rng.randrange(50) for _ in range(20_000)]   # a broken client repeats 50 dead links
    many = [10 ** 9 + i for i in range(20_000)]                 # an attacker never repeats a key
    print("20,000 requests for keys that do not exist; how many reach the database?")
    for name, asked in (("50 dead links, repeated", few), ("every key different", many)):
        negative = set()
        cached = 0
        for k in asked:
            if k not in negative:
                cached += 1
                negative.add(k)
        filtered = sum(1 for k in asked if k in bloom)
        print(f"   {name:24} plain cache {len(asked):6,}   negative cache {cached:6,}   Bloom filter {filtered:6,}")
        if asked is many:
            assert cached == len(asked) and filtered / len(asked) < 0.015
    print(f"filter size: {len(bloom.bits) / 1000:.0f} KB for {len(real):,} keys (10 bits each)")


# ------------------------------------------------------------------- store
class Store:
    """Values with a deadline. Reads check the deadline; a sampler gives the memory back."""

    def __init__(self, clock=time.monotonic):
        self.data, self.deadline, self.clock = {}, {}, clock

    def _gone(self, key):
        d = self.deadline.get(key)
        if d is not None and d <= self.clock():
            del self.data[key], self.deadline[key]
            return True
        return key not in self.data

    def set(self, key, value, ttl=None):
        self.data[key] = value
        self.deadline.pop(key, None)                            # a plain SET also removes the old deadline
        if ttl is not None:
            self.deadline[key] = self.clock() + ttl

    def get(self, key):
        return None if self._gone(key) else self.data[key]

    def incr(self, key):
        n = int(self.get(key) or 0) + 1
        self.data[key] = str(n)                                 # keeps the deadline
        return n

    def sample(self, rng, n=20, limit=0.10):
        """Look at 20 random keys that have a deadline. Repeat while more than 10% of them were expired."""
        removed = looked = 0
        while self.deadline:
            batch = rng.sample(list(self.deadline), min(n, len(self.deadline)))
            dead = sum(self._gone(k) for k in batch)
            removed, looked = removed + dead, looked + len(batch)
            if dead <= limit * len(batch):
                break
        return removed, looked


def store():
    """Try: make the sleep in SLOW 0.5 s. Predict the new worst wait for GET."""
    now = [0.0]
    s = Store(lambda: now[0])
    s.set("menu:7", "soup", ttl=60)
    now[0] = 59.9
    assert s.get("menu:7") == "soup"
    now[0] = 60.0
    assert s.get("menu:7") is None
    rng = random.Random(1)
    for i in range(3_000):
        s.set(f"k{i}", "x", ttl=10 if i < 2_000 else 900)
    now[0] = 100
    held = len(s.data)
    removed, looked = s.sample(rng)
    print(f"2,000 of {held:,} keys are expired but still in memory. Sampling looked at {looked:,} and freed {removed:,}.")
    assert held == 3_000 and removed > 1_500

    live = Store()

    class Handler(socketserver.StreamRequestHandler):
        def handle(self):
            for line in self.rfile:
                p = line.decode().split()
                with server.one:                                # one command at a time, like Redis
                    if p[0] == "SET":
                        live.set(p[1], p[2], float(p[4]) if len(p) > 3 else None)
                        out = "OK"
                    elif p[0] == "GET":
                        out = live.get(p[1]) or "(nil)"
                    elif p[0] == "INCR":
                        out = str(live.incr(p[1]))
                    else:                                       # SLOW: a command that touches a huge key
                        time.sleep(0.2)
                        out = "OK"
                self.wfile.write((out + "\n").encode())

    socketserver.ThreadingTCPServer.daemon_threads = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), Handler) as server:
        server.one = threading.Lock()
        threading.Thread(target=server.serve_forever, daemon=True).start()

        def client():
            c = create_connection(server.server_address)
            f = c.makefile("rw")

            def ask(cmd):
                f.write(cmd + "\n")
                f.flush()
                return f.readline().strip()
            ask.close = lambda: (f.close(), c.close())
            return ask

        a, b = client(), client()
        assert a("SET soup 4 EX 0.1") == "OK" and b("GET soup") == "4"
        time.sleep(0.12)
        assert b("GET soup") == "(nil)"
        ts = [threading.Thread(target=lambda ask=client(): [ask("INCR orders") for _ in range(200)]) for _ in range(5)]
        [t.start() for t in ts]
        [t.join() for t in ts]
        assert a("GET orders") == "1000"
        print("5 clients x 200 INCR = 1000: a single command is atomic, no lock needed in the client")
        waits = []
        slow = threading.Thread(target=lambda: a("SLOW big"))
        for i in range(300):
            if i == 100:
                slow.start()
                time.sleep(0.02)
            t = time.perf_counter()
            b("GET orders")
            waits.append(1000 * (time.perf_counter() - t))
        slow.join()
        waits.sort()
        print(f"GET: median {waits[150]:.2f} ms, worst {waits[-1]:.0f} ms, because one slow command held the line")
        assert waits[-1] > 100
        a.close()
        b.close()
        server.shutdown()


# ------------------------------------------------------------------- slots
def slots():
    """Try: go from 5 nodes to 10 at once. Predict both numbers."""
    h = lambda k: int.from_bytes(blake2b(k.encode(), digest_size=4).digest(), "big")
    keys, n = [f"menu:{i}" for i in range(20_000)], 5
    mod = sum(h(k) % n != h(k) % (n + 1) for k in keys) / len(keys)
    owner = [s % n for s in range(16_384)]                      # 16,384 slots, as in Redis Cluster
    new, quota, given = owner[:], 16_384 // (n + 1), 0
    take = Counter()
    for s in range(16_384):                                     # the new node takes an equal share from everybody
        if given < quota and take[owner[s]] < ceil(quota / n):
            take[owner[s]] += 1
            new[s], given = n, given + 1
    moved = sum(owner[h(k) % 16_384] != new[h(k) % 16_384] for k in keys) / len(keys)
    print(f"add a 6th node: hash % n moves {100 * mod:.0f}% of the keys, fixed slots move {100 * moved:.0f}%")
    assert mod > 0.8 and moved < 0.2
    print("every moved key is a miss: with hash % n the database sees an almost empty cache.")


# -------------------------------------------------------------- metastable
def outage(retries=3, admit=False, plan=(), seconds=420, flush_at=60):
    """One second per step. 10,000 reads/s over 30,000 equally popular keys, lifetime 60 s, database limit 1,500/s.
    plan: (from second, share of the traffic let in), for operators who turn traffic away."""
    demand, keys, ttl, limit = 10_000, 30_000, 60, 1_500
    w, out = 0.95, []
    for t in range(seconds):
        if t == flush_at:
            w = 0.0                                             # somebody restarts the cache
        share = 1.0
        for since, x in plan:
            share = x if t >= since else share
        d = demand * share
        asked = d * (1 - w)
        if asked <= limit:
            offered = good = asked
        elif admit:
            offered, good = asked, limit                        # extra reads are refused before they cost anything
        else:
            offered = asked * (1 + retries)
            good = limit * limit / offered                      # most of the work is for callers who already left
        w = min(1.0, max(0.0, w + good * 1.0 / keys - w / ttl))
        out.append((t, w, offered, good))
    return out


def metastable():
    """Try: retries=1 instead of 3. Predict whether it recovers alone, then check with outage(retries=1)."""
    cases = [("3 retries, nothing else", {}), ("no retries", {"retries": 0}),
             ("admission limit at the database", {"admit": True}),
             ("20% of traffic, then all at once", {"plan": [(120, 0.2), (180, 1.0)]}),
             ("20%, then 50%, then all", {"plan": [(120, 0.2), (180, 0.5), (240, 1.0)]})]
    print("the cache is emptied at t = 60 s. Hit rate afterwards:")
    end = {}
    for name, kw in cases:
        run = outage(**kw)
        end[name] = run[-1][1]
        print(f"   {name:34}" + "  ".join(f"t={t}: {100 * run[t][1]:3.0f}%" for t in (59, 90, 179, 239, 419)))
    assert end["3 retries, nothing else"] < 0.2 and end["20% of traffic, then all at once"] < 0.2
    assert end["no retries"] > 0.9 and end["admission limit at the database"] > 0.9 and end["20%, then 50%, then all"] > 0.9
    print("notice: the trigger lasted one second. The first system is still down six minutes later,")
    print("and letting everybody back in one step knocks a half-warm system over again.")


SECTIONS = {f.__name__: f for f in (hitrate, lru, policies, mrc, che, race, flight, xfetch, missing, store, slots,
                                    metastable)}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
            print((section.__doc__ or "").strip().split("\n")[0])
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
        print((SECTIONS[argv[1]].__doc__ or "").strip().split("\n")[0])
    else:
        raise SystemExit(__doc__)
