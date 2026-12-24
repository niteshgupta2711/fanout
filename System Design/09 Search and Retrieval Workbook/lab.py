"""Workbook 09 lab: a search engine in small pieces, each one short enough to read.

    python3 lab.py            every section
    python3 lab.py index      six recipes: postings, AND, OR, phrases, BM25
    python3 lab.py bytes      gaps, varints, packed blocks, Elias-Fano: bytes per posting
    python3 lab.py topk       MaxScore and WAND against scoring everything
    python3 lab.py sync       changes out of order, tombstones, a rebuild while people write
    python3 lab.py metrics    precision, MRR, nDCG, and a randomization test
    python3 lab.py clicks     position bias: naive click rates against weighted ones
    python3 lab.py shards     local statistics, and how many results each shard must send
    python3 lab.py web        MinHash, SimHash, PageRank and a spam farm
    python3 lab.py vectors    exact search, IVF, a small-world graph, product quantisation
    python3 lab.py spell      edit distance, symmetric delete, a noisy channel
    python3 lab.py suggest    top suggestions stored at every prefix, and what they cost
    python3 lab.py recent     one history on two phones, with deletes that stay deleted

Python standard library only. Nothing is written to disk and nothing uses the network.
These are teaching models. Every section says what it leaves out.
"""

import heapq
import re
from bisect import bisect_left
from collections import Counter, defaultdict
from hashlib import blake2b
from math import ceil, comb, exp, log, log2, sqrt
from random import Random
from sys import argv

RECIPES = {
    1: "tomato soup with fresh tomato and basil",
    2: "quick tomato salad",
    3: "hot chicken soup with rice",
    4: "pasta with basil and tomato",
    5: "fresh fruit salad with honey",
    6: "chicken curry with coconut rice",
}


# ---------------------------------------------------------------- 1. a tiny index

class Index:
    """term -> {doc: [positions]}. Real engines keep sorted, compressed lists instead of dicts."""

    def __init__(self, docs):
        self.post, self.length = defaultdict(dict), {}
        for doc, text in docs.items():
            words = re.findall(r"[a-z0-9]+", text.lower())
            self.length[doc] = len(words)
            for place, word in enumerate(words):
                self.post[word].setdefault(doc, []).append(place)
        self.n, self.avg = len(docs), sum(self.length.values()) / len(docs)

    def idf(self, term):
        df = len(self.post.get(term, {}))
        return log(1 + (self.n - df + 0.5) / (df + 0.5))

    def weight(self, term, doc, k1=1.2, b=0.75):
        tf = len(self.post.get(term, {}).get(doc, []))
        return self.idf(term) * tf * (k1 + 1) / (tf + k1 * (1 - b + b * self.length[doc] / self.avg))

    def bm25(self, query, **kw):
        terms = sorted(set(query.split()))
        docs = set().union(*(self.post.get(t, {}) for t in terms))
        return sorted(((sum(self.weight(t, d, **kw) for t in terms), -d) for d in docs), reverse=True)

    def phrase(self, query):
        words = query.split()
        docs = set.intersection(*(set(self.post.get(w, {})) for w in words))
        return sorted(d for d in docs if any(
            all(p + i in self.post[w][d] for i, w in enumerate(words)) for p in self.post[words[0]][d]))


def index():
    """Try: search for "tomatoes". Predict the answer before you run it."""
    ix = Index(RECIPES)
    print(f"{ix.n} recipes, {sum(ix.length.values())} tokens, average length {ix.avg}")
    for term in ("tomato", "soup", "basil", "with"):
        print(f"   {term:7} -> {ix.post[term]}   idf {ix.idf(term):.3f}")
    tomato, soup = set(ix.post["tomato"]), set(ix.post["soup"])
    print("tomato AND soup:", sorted(tomato & soup), "  tomato OR soup:", sorted(tomato | soup))
    print('phrase "fresh tomato":', ix.phrase("fresh tomato"), '  phrase "tomato fresh":', ix.phrase("tomato fresh"))
    for score, doc in ix.bm25("tomato soup"):
        print(f"   {score:.3f}  recipe {-doc}: {RECIPES[-doc]}")
    assert [-d for _, d in ix.bm25("tomato soup")] == [1, 3, 2, 4]
    assert ix.phrase("fresh tomato") == [1] and ix.phrase("tomato fresh") == []


# ---------------------------------------------------------------- 2. bytes per posting

def varint(n):
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)


def read_varints(data):
    n = shift = 0
    for byte in data:
        n |= (byte & 127) << shift
        shift += 7
        if byte < 128:
            yield n
            n = shift = 0


def packed_bits(gaps, block=128, patch=False):
    """Bits for blocks of equal width. With patch, up to 10 percent of a block may be stored apart."""
    total = 0
    for i in range(0, len(gaps), block):
        part = sorted(g.bit_length() for g in gaps[i:i + block])
        if patch:
            best = min((part[-1 - e] * len(part) + e * (8 + part[-1] - part[-1 - e]), e)
                       for e in range(max(1, len(part) // 10)))[0]
        else:
            best = part[-1] * len(part)
        total += best + 8                                   # one byte says how wide the block is
    return total


def elias_fano(docs, universe):
    """Low bits written as they are, high bits as one unary-coded bitmap."""
    low = max(0, int(log2(universe / len(docs))))
    high = [0] * (len(docs) + (universe >> low) + 1)
    for i, d in enumerate(docs):
        high[(d >> low) + i] = 1
    lows = [d & ((1 << low) - 1) for d in docs]
    ones = [i for i, bit in enumerate(high) if bit]         # a real one uses a select index here
    assert all(((ones[i] - i) << low | lows[i]) == d for i, d in enumerate(docs))
    return len(docs) * low + len(high)


def bytes_section():
    """Try: make the list clustered (documents of one website get neighbouring numbers)."""
    rng, universe = Random(4), 1_000_000
    for name, count in (("rare", 500), ("medium", 20_000), ("common", 300_000)):
        docs = sorted(rng.sample(range(universe), count))
        gaps = [b - a for a, b in zip([-1] + docs, docs)]
        data = b"".join(map(varint, gaps))
        back, at = [], -1
        for g in read_varints(data):
            at += g
            back.append(at)
        assert back == docs
        bits = {"plain": 32, "varint": 8 * len(data) / count, "packed": packed_bits(gaps) / count,
                "patched": packed_bits(gaps, patch=True) / count, "elias-fano": elias_fano(docs, universe) / count,
                "bitmap": universe / count}
        floor = log2(comb(universe, count)) / count if count < 1000 else entropy(count / universe) * universe / count
        print(f"   {name:7} 1 in {universe // count:>5}: " + "  ".join(f"{k} {v:.1f}" for k, v in bits.items())
              + f"   (limit {floor:.1f})")
        assert bits["packed"] < 32 and bits["elias-fano"] < floor + 2
    print("bits per posting. No code for random sets can be smaller than the limit.")
    small, large = sorted(rng.sample(range(universe), 200)), sorted(rng.sample(range(universe), 200_000))
    a, b = merge_steps(small, large), gallop_steps(small, large)
    print(f"intersect 200 with 200,000: {a:,} steps side by side, {b:,} with galloping")
    assert b < a / 20


def entropy(p):
    return -p * log2(p) - (1 - p) * log2(1 - p)


def merge_steps(x, y):
    i = j = steps = 0
    while i < len(x) and j < len(y):
        steps += 1
        if x[i] == y[j]:
            i, j = i + 1, j + 1
        elif x[i] < y[j]:
            i += 1
        else:
            j += 1
    return steps


def gallop_steps(x, y):
    at = steps = 0
    for want in x:
        jump = 1
        while at + jump < len(y) and y[at + jump] < want:
            jump, steps = jump * 2, steps + 1
        lo, hi = at + jump // 2, min(at + jump, len(y))
        at = bisect_left(y, want, lo, hi)
        steps += 1 + max(1, hi - lo).bit_length()
    return steps


# ---------------------------------------------------------------- 3. the best ten, without scoring all

def collection(docs=20_000, words=5_000, seed=2):
    rng = Random(seed)
    cum, total = [], 0
    for r in range(words):
        total += 1 / (r + 3)
        cum.append(total)
    length = [rng.randint(20, 120) for _ in range(docs)]
    post = defaultdict(list)
    for d in range(docs):
        for w, tf in Counter(rng.choices(range(words), cum_weights=cum, k=length[d])).items():
            post[w].append((d, tf))
    avg = sum(length) / docs
    lists = {}
    for w, plist in post.items():
        idf = log(1 + (docs - len(plist) + 0.5) / (len(plist) + 0.5))
        lists[w] = [(d, idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * length[d] / avg))) for d, tf in plist]
    return lists


def exhaustive(lists, k):
    total = defaultdict(float)
    for plist in lists:
        for d, s in plist:
            total[d] += s
    return heapq.nsmallest(k, ((-round(s, 9), d) for d, s in total.items())), len(total)


def pruned(lists, k, rule):
    """Document at a time with a list-wide upper bound per term. Returns the top k and the documents scored."""
    lists = [(max(s for _, s in p), p) for p in lists]
    at, heap, theta, scored, end = [0] * len(lists), [], 0.0, 0, 10 ** 9
    here = lambda i: lists[i][1][at[i]][0] if at[i] < len(lists[i][1]) else end

    def seek(i, doc):
        at[i] = bisect_left(lists[i][1], (doc, -1.0), at[i])

    order = sorted(range(len(lists)), key=lambda i: lists[i][0])
    while True:
        if rule == "wand":
            order.sort(key=here)
            bound, pivot = 0.0, None
            for i in order:
                bound += lists[i][0]
                if here(i) < end and bound > theta:
                    pivot = here(i)
                    break
            if pivot is None:
                break
            if here(order[0]) < pivot:                      # nobody before the pivot can win: jump
                for i in order:
                    if here(i) < pivot:
                        seek(i, pivot)
                continue
            doc = pivot
        else:                                               # maxscore: weak lists may not propose documents
            bound, first = 0.0, 0
            while first < len(order) and bound + lists[order[first]][0] <= theta:
                bound += lists[order[first]][0]
                first += 1
            doc = min((here(i) for i in order[first:]), default=end)
            if doc == end:
                break
            for i in order[:first]:
                seek(i, doc)
        score = sum(lists[i][1][at[i]][1] for i in range(len(lists)) if here(i) == doc)
        scored += 1
        for i in range(len(lists)):
            if here(i) == doc:
                at[i] += 1
        item = (round(score, 9), -doc)
        if len(heap) < k:
            heapq.heappush(heap, item)
        elif item > heap[0]:
            heapq.heapreplace(heap, item)
        if len(heap) == k:
            theta = heap[0][0]
    return sorted((-s, -d) for s, d in heap), scored


def topk():
    """Try: k = 1000. Predict what happens to the threshold, and so to the savings."""
    lists = collection()
    for name, terms in (("common + rare", (0, 700)), ("three middling", (20, 60, 150)),
                        ("eight common", tuple(range(8)))):
        chosen = [lists[t] for t in terms]
        for k in (10, 1000):
            want, touched = exhaustive(chosen, k)
            line = f"   {name:15} k={k:<5} all {touched:6,}"
            for rule in ("maxscore", "wand"):
                got, scored = pruned(chosen, k, rule)
                assert [s for s, _ in got] == [s for s, _ in want], (name, rule)
                line += f"   {rule} {scored:6,}"
            print(line)
    print("documents fully scored; the ten best are the same every time")


# ---------------------------------------------------------------- 4. a true copy

class Copy:
    """A search index that keeps the version of every document, also of deleted ones."""

    def __init__(self):
        self.text, self.version = {}, {}

    def apply(self, doc, version, text):
        if version <= self.version.get(doc, 0):
            return "ignored"
        self.version[doc] = version
        if text is None:
            self.text.pop(doc, None)                        # the words go, the version stays: a tombstone
            return "deleted"
        self.text[doc] = text
        return "written"


def sync():
    """Try: forget the version of deleted documents, and watch recipe 7 come back."""
    log_, rng = [(7, 1, "plum cake"), (7, 2, "plum cake with nuts"), (7, 3, None), (8, 1, "lentil soup")], Random(1)
    print("delivered late and twice:", [f"{d}v{v}" for d, v, _ in (log_[1], log_[2], log_[0], log_[1], log_[3])])
    copy = Copy()
    print("   ", [copy.apply(*log_[i]) for i in (1, 2, 0, 1, 3)], "->", copy.text)
    assert copy.text == {8: "lentil soup"}
    source, history = {}, []

    def write(n):
        for _ in range(n):
            d = rng.randrange(40)
            v = source.get(d, (0, None))[0] + 1
            source[d] = (v, None if rng.random() < 0.2 else f"text {rng.random():.4f}")
            history.append((d, *source[d]))

    write(300)
    snapshot, boundary = dict(source), len(history)         # read together, in one transaction
    write(120)                                              # people go on writing during the rebuild
    fresh = Copy()
    for d, (v, text) in snapshot.items():
        fresh.apply(d, v, text)
    missing = sum(fresh.version.get(d) != v for d, (v, _) in source.items())
    tail = history[boundary - 10:]                          # starting a little too early does no harm
    rng.shuffle(tail)
    for change in tail:
        fresh.apply(*change)
    wrong = sum(fresh.text.get(d) != t for d, (_, t) in source.items())
    print(f"rebuild from the snapshot: {missing} of {len(source)} recipes old. After the tail: {wrong} wrong.")
    assert missing > 0 and wrong == 0


# ---------------------------------------------------------------- 5. how good is a ranking?

def dcg(grades, k):
    return sum((2 ** g - 1) / log2(i + 2) for i, g in enumerate(grades[:k]))


def ndcg(grades, all_grades, k):
    return dcg(grades, k) / dcg(sorted(all_grades, reverse=True), k)


def average_precision(hits, relevant):
    found, total = 0, 0.0
    for i, hit in enumerate(hits, 1):
        if hit:
            found += 1
            total += found / i
    return total / relevant


def metrics():
    """Try: 400 queries instead of 50. How small may a difference be and still be seen?"""
    judged = [3, 2, 1]                                      # grades of all relevant recipes for one query
    for name, grades in (("A", [3, 0, 1, 2]), ("B", [1, 3, 2, 0])):
        hits = [g > 0 for g in grades]
        print(f"   ranking {name} {grades}: P@3 {sum(hits[:3]) / 3:.2f}  RR {1 / (hits.index(True) + 1):.2f}"
              f"  AP {average_precision(hits, 3):.3f}  nDCG@4 {ndcg(grades, judged, 4):.3f}")
    rng = Random(14)
    for gain in (0.0, 0.03):
        diff = [rng.gauss(gain, 0.1) for _ in range(50)]
        seen = sum(diff) / 50
        flips = sum(abs(sum(d if rng.random() < 0.5 else -d for d in diff) / 50) >= abs(seen) for _ in range(5000))
        print(f"   true gain {gain:.2f}: 50 queries show {seen:+.3f}, p = {flips / 5000:.3f}")
    assert abs(ndcg([3, 2, 1], judged, 3) - 1) < 1e-9


# ---------------------------------------------------------------- 6. clicks lie in a known way

def clicks():
    """Try: assume the eye probabilities 1, 0.9, 0.8 ... instead of the true ones. Who wins then?"""
    rng = Random(3)
    look = [1 / (r + 1) for r in range(5)]                  # chance that a person looks at rank 1, 2, ...
    like = {"old favourite": 0.30, "newcomer": 0.45, "c": 0.2, "d": 0.1, "e": 0.05}
    shown, click, weighted = Counter(), Counter(), Counter()
    for _ in range(60_000):
        order = ["old favourite", "c", "newcomer", "d", "e"]
        if rng.random() < 0.05:                             # a few swaps keep the newcomer visible elsewhere
            order[0], order[2] = order[2], order[0]
        for rank, doc in enumerate(order):
            shown[doc] += 1
            if rng.random() < look[rank] and rng.random() < like[doc]:
                click[doc] += 1
                weighted[doc] += 1 / look[rank]
    for doc in ("old favourite", "newcomer"):
        print(f"   {doc:14} true {like[doc]:.2f}   click rate {click[doc] / shown[doc]:.3f}"
              f"   weighted {weighted[doc] / shown[doc]:.3f}")
        assert abs(weighted[doc] / shown[doc] - like[doc]) < 0.02
    assert click["old favourite"] > click["newcomer"]
    print("The click rate prefers the wrong recipe. Dividing by the chance of being seen repairs it.")


# ---------------------------------------------------------------- 7. many shards, one answer

def shards():
    """Try: 40 shards and k = 100. How many results per shard are enough for 99 percent?"""
    parts = [Index({d: RECIPES[d] for d in ids}) for ids in ((1, 3, 4), (2, 5, 6))]
    whole = Index(RECIPES)
    local = sorted(((s, d) for p in parts for s, d in p.bm25("tomato soup")), reverse=True)
    print("   one index  :", [(-d, round(s, 2)) for s, d in whole.bm25("tomato soup")])
    print("   two shards, own statistics:", [(-d, round(s, 2)) for s, d in local])
    assert [d for _, d in local] != [d for _, d in whole.bm25("tomato soup")]
    for count, k in ((10, 10), (20, 100)):
        for ask in range(1, k + 1):
            miss = count * sum(comb(k, j) * (1 / count) ** j * (1 - 1 / count) ** (k - j) for j in range(ask + 1, k + 1))
            if miss < 0.01:
                break
        rng, bad, runs = Random(5), 0, 4000
        for _ in range(runs):
            bad += max(Counter(rng.randrange(count) for _ in range(k)).values()) > ask
        print(f"   top {k} from {count} shards: asking each for {ask} fails in at most {miss:.2%}, seen {bad / runs:.2%}")
        assert bad / runs <= miss + 0.005


# ---------------------------------------------------------------- 8. pages of the web

def shingles(text, w=3):
    words = text.split()
    return {" ".join(words[i:i + w]) for i in range(len(words) - w + 1)}


def h64(text, seed=0):
    return int.from_bytes(blake2b(f"{seed}|{text}".encode(), digest_size=8).digest(), "big")


def simhash(features):
    votes = [0] * 64
    for f in features:
        h = h64(f)
        for b in range(64):
            votes[b] += 1 if h >> b & 1 else -1
    return sum(1 << b for b in range(64) if votes[b] > 0)


def pagerank(links, d=0.85, rounds=60):
    n, rank = len(links), {p: 1 / len(links) for p in links}
    for _ in range(rounds):
        lost = sum(rank[p] for p, out in links.items() if not out)
        new = {p: (1 - d) / n + d * lost / n for p in links}
        for p, out in links.items():
            for q in out:
                new[q] += d * rank[p] / len(out)
        rank = new
    return rank


def web():
    """Try: let the farm pages link to 50 honest pages too. What happens to the spam page?"""
    rng = Random(6)
    page = " ".join(rng.choice("soup rice basil salt heat stir add water bowl minutes until onion".split())
                    for _ in range(200))
    copy = page.replace("minutes", "min", 6) + " printed by the mirror site"
    other = " ".join(rng.choice("soup rice basil salt heat stir add water bowl minutes until onion".split())
                     for _ in range(200))
    for name, text in (("near copy", copy), ("other page", other)):
        a, b = shingles(page), shingles(text)
        true = len(a & b) / len(a | b)
        same = sum(min(h64(s, i) for s in a) == min(h64(s, i) for s in b) for i in range(100))
        bits = bin(simhash(a) ^ simhash(b)).count("1")
        print(f"   {name:10} Jaccard {true:.2f}   MinHash with 100 {same / 100:.2f}   SimHash differs in {bits} bits")
    links = {"home": ["soup", "salad"], "soup": ["home"], "salad": ["home", "soup"], "spam": []}
    before = pagerank(links)["spam"]
    links.update({f"farm{i}": ["spam"] for i in range(20)})
    after = pagerank(links)
    print(f"   spam page: {before:.3f} alone, {after['spam']:.3f} with 20 farm pages; home {after['home']:.3f}")
    assert abs(sum(after.values()) - 1) < 1e-9 and after["spam"] > 5 * before / 6


# ---------------------------------------------------------------- 9. nearest vectors

def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def vectors():
    """Try: 64 dimensions instead of 16 with fully random points. Which method suffers most?"""
    rng, dim, n = Random(9), 16, 3000
    homes = [[rng.gauss(0, 1) for _ in range(dim)] for _ in range(40)]
    data = [[x + rng.gauss(0, 1.0) for x in rng.choice(homes)] for _ in range(n)]
    asks = [[x + rng.gauss(0, 1.0) for x in rng.choice(homes)] for _ in range(40)]
    truth = [set(heapq.nsmallest(10, range(n), key=lambda i: dist(q, data[i]))) for q in asks]
    recall = lambda found: sum(len(t & set(f)) for t, f in zip(truth, found)) / (10 * len(asks))

    centre = [data[i] for i in rng.sample(range(n), 50)]                                # IVF: 50 cells
    for _ in range(6):
        cells = defaultdict(list)
        for i, v in enumerate(data):
            cells[min(range(50), key=lambda c: dist(v, centre[c]))].append(i)
        centre = [[sum(data[i][j] for i in cells[c]) / len(cells[c]) for j in range(dim)] if cells[c] else centre[c]
                  for c in range(50)]
    last = 0
    for probe in (1, 3, 10):
        found, work = [], 0
        for q in asks:
            near = heapq.nsmallest(probe, range(50), key=lambda c: dist(q, centre[c]))
            pool = [i for c in near for i in cells[c]]
            work += 50 + len(pool)
            found.append(heapq.nsmallest(10, pool, key=lambda i: dist(q, data[i])))
        print(f"   IVF, {probe:>2} of 50 cells: recall {recall(found):.2f}, {work // len(asks):>5} distances of {n}")
        assert recall(found) >= last
        last = recall(found)

    near = defaultdict(set)                                                             # a flat navigable graph
    def walk(q, width, size):
        seen, heap, best, work = {0}, [(dist(q, data[0]), 0)], [(-dist(q, data[0]), 0)], 1
        while heap:
            d, i = heapq.heappop(heap)
            if d > -best[0][0] and len(best) >= width:
                break
            for j in near[i]:
                if j not in seen:
                    seen.add(j)
                    work += 1
                    dj = dist(q, data[j])
                    if len(best) < width or dj < -best[0][0]:
                        heapq.heappush(heap, (dj, j))
                        heapq.heappush(best, (-dj, j))
                        if len(best) > width:
                            heapq.heappop(best)
        return [i for _, i in sorted((-d, i) for d, i in best)[:size]], work
    for i in range(1, n):
        for j in walk(data[i], 24, 8)[0] if i > 8 else range(i):
            near[i].add(j)
            near[j].add(i)
    for width in (10, 40, 120):
        runs = [walk(q, width, 10) for q in asks]
        print(f"   graph, search width {width:>3}: recall {recall([r[0] for r in runs]):.2f},"
              f" {sum(r[1] for r in runs) // len(asks):>5} distances")
    codes, books = [], []                                                               # PQ: 4 parts, 16 codewords
    for part in range(4):
        cut = [v[part * 4:part * 4 + 4] for v in data]
        book = rng.sample(cut, 16)
        for _ in range(6):
            groups = defaultdict(list)
            for v in cut:
                groups[min(range(16), key=lambda c: dist(v, book[c]))].append(v)
            book = [[sum(x) / len(groups[c]) for x in zip(*groups[c])] if groups[c] else book[c] for c in range(16)]
        books.append(book)
        codes.append([min(range(16), key=lambda c: dist(v, book[c])) for v in cut])
    for again in (10, 100):
        found = []
        for q in asks:
            table = [[dist(q[p * 4:p * 4 + 4], w) for w in books[p]] for p in range(4)]
            pool = heapq.nsmallest(again, range(n), key=lambda i: sum(table[p][codes[p][i]] for p in range(4)))
            found.append(heapq.nsmallest(10, pool, key=lambda i: dist(q, data[i])))
        print(f"   PQ, 2 bytes instead of 64, best {again:>3} checked with full vectors: recall {recall(found):.2f}")


# ---------------------------------------------------------------- 10. did you mean?

def edits(a, b):
    """Levenshtein distance plus the swap of two neighbours (each pair of letters is changed once at most)."""
    two, one = [], list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        row = [i]
        for j, y in enumerate(b, 1):
            best = min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (x != y))
            if i > 1 and j > 1 and x == b[j - 2] and a[i - 2] == y:
                best = min(best, two[j - 2] + 1)
            row.append(best)
        two, one = one, row
    return one[-1]


def deletes(word, most):
    out, layer = {word}, {word}
    for _ in range(most):
        layer = {w[:i] + w[i + 1:] for w in layer for i in range(len(w))}
        out |= layer
    return out


def spell():
    """Try: add the word "tomatillo" with a count of 9,000. Does "tomatoe" still lead to "tomato"?"""
    counts = {"tomato": 9000, "potato": 7000, "basil": 4000, "pasta": 8000, "paste": 900, "pastry": 700,
              "salad": 6000, "salt": 5000, "soup": 9500, "soap": 20, "rice": 6500, "ripe": 300, "spice": 1200}
    shelf = defaultdict(set)
    for word in counts:
        for d in deletes(word, 2):
            shelf[d].add(word)
    print(f"   {len(counts)} words give {len(shelf)} keys for symmetric delete with two edits")
    total = sum(counts.values())
    for typed in ("tomatoe", "bazil", "soop", "slat", "quinoa"):
        found = set().union(*(shelf.get(d, set()) for d in deletes(typed, 2)))
        close = {w: edits(typed, w) for w in found if edits(typed, w) <= 2}
        assert close == {w: edits(typed, w) for w in counts if edits(typed, w) <= 2}       # nothing was missed
        score = {w: log(counts[w] / total) + d * log(0.005) for w, d in close.items()}
        order = sorted(score, key=score.get, reverse=True)
        print(f"   {typed:8} -> " + (", ".join(f"{w} ({close[w]} edit, {score[w]:.1f})" for w in order[:3]) or "no idea"))


# ---------------------------------------------------------------- 11. while you type

def suggest():
    """Try: remove the winner of "tom" from every stored list. Where does the missing fifth phrase come from?"""
    rng = Random(10)
    first = "tomato potato chicken lentil lemon carrot apple plum fresh hot quick slow".split()
    second = "soup salad curry pie stew pasta risotto cake bread sauce roast bowl".split()
    counts = {f"{a} {b}": int(9000 * rng.random() ** 3) + 1 for a in first for b in second}
    best = defaultdict(list)
    for phrase, n in sorted(counts.items(), key=lambda x: (-x[1], x[0])):
        for i in range(1, len(phrase) + 1):
            if len(best[phrase[:i]]) < 5:
                best[phrase[:i]].append(phrase)
    for prefix in ("t", "tom", "l", "le"):
        slow = sorted((p for p in counts if p.startswith(prefix)), key=lambda p: (-counts[p], p))[:5]
        assert best[prefix] == slow
        print(f"   {prefix:4} -> {best[prefix][:3]}")
    print(f"   {len(counts)} phrases, {len(best)} prefixes, {sum(map(len, best.values()))} stored suggestions")
    cut = [p for p in best["l"] if p.startswith("lemon")]
    print(f'   filtering the five for "l" down to "lemon": {len(cut)} left; asking for "lemon": {len(best["lemon"])}')
    assert len(cut) < len(best["lemon"])


# ---------------------------------------------------------------- 12. recent searches

class History:
    """Per query the newest mark, plus one mark for "clear all". Merging takes the larger mark each time."""

    def __init__(self):
        self.mark, self.cleared = {}, (0, "")

    def search(self, query, at):
        self.merge({query.lower().strip(): (at, True)}, (0, ""))

    def delete(self, query, at):
        self.merge({query.lower().strip(): (at, False)}, (0, ""))

    def clear(self, at):
        self.merge({}, at)

    def merge(self, marks, cleared):
        self.cleared = max(self.cleared, cleared)
        for q, m in marks.items():
            self.mark[q] = max(self.mark.get(q, ((0, ""), False)), m)

    def show(self, k=5):
        alive = [(at, q) for q, (at, on) in self.mark.items() if on and at > self.cleared]
        return [q for _, q in sorted(alive, reverse=True)[:k]]


def recent():
    """Try: delete by removing the entry instead of marking it, and merge again."""
    phone, tablet = History(), History()
    phone.search("Tomato soup", (1, "phone"))
    phone.search("plum cake", (2, "phone"))
    tablet.merge(phone.mark, phone.cleared)
    phone.delete("plum cake", (3, "phone"))                 # offline tablet still shows it
    tablet.search("lentils", (3, "tablet"))
    print("   before meeting:", phone.show(), tablet.show())
    for _ in range(2):                                      # meeting twice, in any order, changes nothing more
        tablet.merge(phone.mark, phone.cleared)
        phone.merge(tablet.mark, tablet.cleared)
    print("   after meeting :", phone.show(), tablet.show())
    assert phone.show() == tablet.show() == ["lentils", "tomato soup"]
    tablet.clear((4, "tablet"))
    phone.search("rice", (5, "phone"))
    phone.merge(tablet.mark, tablet.cleared)
    print("   cleared on the tablet, then one more search:", phone.show())
    assert phone.show() == ["rice"]


SECTIONS = {"index": index, "bytes": bytes_section, "topk": topk, "sync": sync, "metrics": metrics,
            "clicks": clicks, "shards": shards, "web": web, "vectors": vectors, "spell": spell,
            "suggest": suggest, "recent": recent}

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
