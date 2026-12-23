"""Lab for Workbook 03: the machinery of a relational database, small enough to read.

    python3 lab.py             every section (a few seconds)
    python3 lab.py design      closures, keys, lossless splits and BCNF for your own table
    python3 lab.py index       what an index changes: plans and counted work in SQLite
    python3 lab.py btree       a B-tree with fixed-size pages: height, page reads, splits
    python3 lab.py keyset      OFFSET against keyset pages, while new rows arrive
    python3 lab.py mvcc        row versions and snapshots, then write skew and SSI
    python3 lab.py optimistic  threads that lose updates, and three cures
    python3 lab.py deadlock    circles in the wait-for graph, and the lock order that ends them
    python3 lab.py claim       a job table with leases, a paused worker and fencing
    python3 lab.py wal         a write-ahead log, cut off after every single byte
    python3 lab.py tickets     blocks of numbers, crashes, gaps and one bug
    python3 lab.py migrate     expand, backfill, contract while an old program keeps writing
    python3 lab.py seats       holds, payments that are too late, and no seat sold twice

Python standard library only. Files go to a temporary folder that is deleted.
SQLite allows one writer at a time and has no row locks, so sections about row locks
and snapshots build their own small store. The comments say where PostgreSQL differs.
"""

import json
import sqlite3
import threading
from bisect import bisect_left, bisect_right, insort
from collections import Counter, defaultdict
from itertools import combinations, permutations
from pathlib import Path
from random import Random
from sys import argv
from tempfile import TemporaryDirectory
from time import sleep
from zlib import crc32


# ---------------------------------------------------------------- design
def closure(columns, rules):
    """All columns that are determined by `columns`."""
    known = set(columns)
    while True:
        more = {b for left, right in rules if set(left) <= known for b in right} - known
        if not more:
            return known
        known |= more


def candidate_keys(table, rules):
    found = []
    for size in range(1, len(table) + 1):
        for c in combinations(sorted(table), size):
            if closure(c, rules) >= set(table) and not any(set(k) <= set(c) for k in found):
                found.append(c)
    return found


def bcnf(table, rules):
    """Split until every rule starts from a key."""
    table = frozenset(table)
    for size in range(1, len(table)):
        for left in combinations(sorted(table), size):
            gives = closure(left, rules) & table
            if set(left) < gives < table:                       # determines something, but not everything
                rest = table - (gives - set(left))
                return bcnf(gives, rules) + bcnf(rest, rules)
    return [tuple(sorted(table))]


def join(a, b):
    """Natural join of two lists of dicts."""
    out = []
    for x in a:
        for y in b:
            if all(x[c] == y[c] for c in x.keys() & y.keys()):
                out.append({**x, **y})
    return out


def project(rows, cols):
    return [dict(t) for t in {tuple((c, r[c]) for c in cols) for r in rows}]


def design():
    table = ("order", "customer", "city", "product", "price", "qty")
    rules = [(("order",), ("customer",)), (("customer",), ("city",)),
             (("product",), ("price",)), (("order", "product"), ("qty",))]
    print("closure of {order}:", sorted(closure(["order"], rules)))
    keys = candidate_keys(table, rules)
    print("candidate keys:", keys)
    assert keys == [("order", "product")]
    parts = bcnf(table, rules)
    print("BCNF tables:", parts)

    rng = Random(3)
    city = {c: rng.choice("XYZ") for c in range(4)}
    price = {p: rng.randint(1, 9) for p in "abc"}
    who = {o: rng.randrange(4) for o in range(8)}
    rows = [dict(zip(table, (o, who[o], city[who[o]], p, price[p], rng.randint(1, 5))))
            for o in range(8) for p in "abc" if rng.random() < 0.7]
    back = project(rows, parts[0])
    for part in parts[1:]:
        back = join(back, project(rows, part))
    same = lambda a, b: {tuple(sorted(r.items())) for r in a} == {tuple(sorted(r.items())) for r in b}
    assert same(rows, back)
    print(f"split into {len(parts)} tables and joined again: the same {len(rows)} rows")
    shifts = [dict(worker="Ana", shop="North", day="Mon"), dict(worker="Bo", shop="North", day="Tue")]
    bad = join(project(shifts, ("worker", "shop")), project(shifts, ("shop", "day")))
    print(f"a bad split: {len(shifts)} rows become {len(bad)}")
    assert len(bad) == 4
    print("Try: add the rule customer -> order. Which keys do you expect now?")


# ---------------------------------------------------------------- index
def work(db, sql, args=()):
    """Run a query and count the steps of SQLite's virtual machine (in units of 100)."""
    n = [0]
    db.set_progress_handler(lambda: n.__setitem__(0, n[0] + 1) or 0, 100)
    rows = db.execute(sql, args).fetchall()
    db.set_progress_handler(None, 0)
    plan = "; ".join(r[3] for r in db.execute("EXPLAIN QUERY PLAN " + sql, args))
    return rows, n[0] * 100, plan


def index():
    rng = Random(1)
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE trips (id INTEGER PRIMARY KEY, line INT, started_at INT, riders INT, note TEXT)")
    db.executemany("INSERT INTO trips (line, started_at, riders, note) VALUES (?,?,?,?)",
                   [(rng.randrange(400), rng.randrange(10**6), rng.randrange(90), "x" * 40) for _ in range(100_000)])
    newest = "SELECT id, riders FROM trips WHERE line = 42 ORDER BY started_at DESC LIMIT 20"
    late = "SELECT count(*) FROM trips WHERE started_at > 990000"
    results = {}
    for name, ddl in (("no index", None), ("(started_at, line)", "CREATE INDEX i ON trips (started_at, line)"),
                      ("(line, started_at)", "CREATE INDEX i ON trips (line, started_at)")):
        db.execute("DROP INDEX IF EXISTS i")
        if ddl:
            db.execute(ddl)
        rows, steps, plan = work(db, newest)
        results[name] = (rows, steps)
        print(f"{name:<20} {steps:>9,} steps   {plan}")
        print(f"{'   other query':<20} {work(db, late)[1]:>9,} steps   {work(db, late)[2]}")
    assert len({tuple(r) for r, _ in results.values()}) == 1                 # an index never changes the answer
    assert results["(line, started_at)"][1] * 100 < results["no index"][1]
    db.execute("CREATE INDEX cover ON trips (line, started_at, riders)")
    print("covering:", work(db, newest)[2])
    fn = work(db, "SELECT count(*) FROM trips WHERE line + 0 = 42")
    print(f"a calculation on the column: {fn[1]:,} steps   {fn[2]}")
    print("Try: change the query to `line IN (41, 42)`. Is the sort still avoided?")


# ---------------------------------------------------------------- btree
class Page:
    __slots__ = ("keys", "kids")

    def __init__(self, keys, kids=None):
        self.keys, self.kids = keys, kids            # kids is None for a leaf


class BTree:
    """Leaves hold keys. An inner page holds separators; child i has keys < keys[i]."""

    def __init__(self, leaf=366, inner=285):
        self.leaf, self.inner, self.root, self.splits = leaf, inner, Page([]), 0

    def path(self, key):
        page, way = self.root, []
        while True:
            way.append(page)
            if page.kids is None:
                return way
            page = page.kids[bisect_right(page.keys, key)]

    def has(self, key):
        way = self.path(key)
        i = bisect_left(way[-1].keys, key)
        return i < len(way[-1].keys) and way[-1].keys[i] == key, len(way)      # found, pages read

    def add(self, key):
        way = self.path(key)
        page = way.pop()
        at_end = not page.keys or key > page.keys[-1]
        insort(page.keys, key)
        while len(page.keys) > (self.leaf if page.kids is None else self.inner):
            self.splits += 1
            # Growing at the right edge: leave the left page 90% full, as PostgreSQL does.
            cut = int(len(page.keys) * 0.9) if at_end else len(page.keys) // 2
            if page.kids is None:
                sep, new = page.keys[cut], Page(page.keys[cut:])
                page.keys = page.keys[:cut]
            else:
                sep, new = page.keys[cut], Page(page.keys[cut + 1:], page.kids[cut + 1:])
                page.keys, page.kids = page.keys[:cut], page.kids[:cut + 1]
            if way:
                parent = way.pop()
                i = bisect_right(parent.keys, sep)
                parent.keys.insert(i, sep)
                parent.kids.insert(i + 1, new)
                page = parent
            else:
                self.root = Page([sep], [page, new])
                return

    def leaves(self):
        level = [self.root]
        while level[0].kids is not None:
            level = [k for p in level for k in p.kids]
        return level


def btree():
    n, rng = 150_000, Random(5)
    shuffled = list(range(n))
    rng.shuffle(shuffled)
    fill = {}
    for name, keys in (("in order", range(n)), ("random", shuffled)):
        t = BTree()
        for k in keys:
            t.add(k)
        leaves = t.leaves()
        assert [k for p in leaves for k in p.keys] == list(range(n))            # nothing lost, all sorted
        reads = {t.has(rng.randrange(n))[1] for _ in range(500)}
        fill[name] = n / len(leaves) / t.leaf
        print(f"{name:<9} {len(leaves):>5} leaves, {100 * fill[name]:.0f}% full, {t.splits} splits, page reads per lookup: {reads}")
    assert fill["in order"] > 0.85 > fill["random"] > 0.6
    rows, levels, pages = 100_000_000, 1, -(-100_000_000 // 366)
    sizes = [pages]
    while pages > 1:
        pages, levels = -(-pages // 285), levels + 1
        sizes.append(pages)
    print(f"{rows:,} rows would need {levels} levels: {sizes} pages")
    small = BTree(leaf=4, inner=4)
    for k in range(200):
        small.add(k)
    print("the same tree with 4 keys per page, 200 keys:", small.has(77)[1], "page reads")
    print("Try: leaf=20, as if every key were a long text. How many leaves and levels do you expect?")


# ---------------------------------------------------------------- keyset
def keyset():
    rng = Random(2)
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE posts (id INTEGER PRIMARY KEY, at INT NOT NULL)")
    db.executemany("INSERT INTO posts (at) VALUES (?)", [(rng.randrange(20_000),) for _ in range(60_000)])
    db.execute("CREATE INDEX newest ON posts (at DESC, id DESC)")
    by_offset = "SELECT at, id FROM posts ORDER BY at DESC, id DESC LIMIT 20 OFFSET ?"
    after = "SELECT at, id FROM posts WHERE (at, id) < (?, ?) ORDER BY at DESC, id DESC LIMIT 20"
    for skip in (0, 1_000, 50_000):
        page, slow, _ = work(db, by_offset, (skip,))
        before = db.execute("SELECT at, id FROM posts ORDER BY at DESC, id DESC LIMIT 1 OFFSET ?", (max(skip - 1, 0),)).fetchone()
        quick, fast, _ = work(db, after, before) if skip else (page, slow, "")
        assert quick == page
        print(f"after {skip:>6,} rows: OFFSET {slow:>8,} steps, keyset {fast:>5,} steps")

    def walk(use_keyset):
        seen, last, skip = [], None, 0
        for _ in range(30):
            if use_keyset and last:
                page = db.execute(after, last).fetchall()
            else:
                page = db.execute(by_offset, (0 if use_keyset else skip,)).fetchall()
            seen += page
            last, skip = page[-1], skip + 20
            db.executemany("INSERT INTO posts (at) VALUES (?)", [(20_001,)] * 3)       # 3 new posts at the top
        return len(seen) - len(set(seen))

    twice = walk(False), walk(True)
    print(f"reading 30 pages while posts arrive: OFFSET shows {twice[0]} posts twice, keyset {twice[1]}")
    assert twice[0] > 0 == twice[1]
    print("Try: remove `id` from the keyset condition. Many posts share one `at`. What gets lost?")


# ---------------------------------------------------------------- mvcc
class Abort(Exception):
    pass


class Store:
    """Row versions with snapshots. level: 'rc', 'si' (PostgreSQL's Repeatable Read) or 'ssi'."""

    def __init__(self, level, **rows):
        self.level, self.clock, self.done = level, 0, []
        self.versions = {k: [(0, v)] for k, v in rows.items()}         # key -> [(commit time, value)]
        self.writers = {}                                              # key -> transaction that holds the row

    def begin(self):
        return Tx(self)


class Tx:
    def __init__(self, store):
        self.s, self.snap, self.reads, self.new, self.end = store, None, set(), {}, None

    def read(self, key):
        if self.snap is None or self.s.level == "rc":
            self.snap = self.s.clock                                   # rc: a new snapshot for each command
        self.reads.add(key)
        if key in self.new:
            return self.new[key]
        return [v for t, v in self.s.versions[key] if t <= self.snap][-1]

    def write(self, key, value):
        if self.snap is None:
            self.snap = self.s.clock
        holder = self.s.writers.get(key)
        # A real database would wait for the holder. This one gives up at once, which keeps the lab short.
        if holder not in (None, self) or (self.s.level != "rc" and self.s.versions[key][-1][0] > self.snap):
            self.rollback()
            raise Abort("could not serialize access")
        self.s.writers[key] = self
        self.new[key] = value

    def rollback(self):
        for k in self.new:
            self.s.writers.pop(k, None)
        self.new = {}

    def commit(self):
        self.end = self.s.clock + 1
        if self.s.level == "ssi" and self.dangerous():
            self.rollback()
            raise Abort("could not serialize access due to read/write dependencies")
        self.s.clock += 1
        for k, v in self.new.items():
            self.s.versions[k].append((self.s.clock, v))
            self.s.writers.pop(k, None)
        self.s.done.append(self)

    def rw(self, other):
        """self --rw--> other: I read a version that `other`, running at the same time, replaced."""
        together = self.snap < other.end and other.snap < self.end
        return self is not other and together and bool(self.reads & other.new.keys())

    def dangerous(self):
        """T1 --rw--> T2 --rw--> T3 with T3 first to commit. I commit last, so I am T1 or T2."""
        done = self.s.done
        pivot = any(self.rw(t3) and any(t1.rw(self) and t3.end <= t1.end for t1 in done) for t3 in done)
        first = any(self.rw(t2) and any(t2.rw(t3) and t3.end < t2.end for t3 in done) for t2 in done)
        return pivot or first


def interleavings(counts):
    if not any(counts):
        yield []
        return
    for i, c in enumerate(counts):
        if c:
            for rest in interleavings(counts[:i] + (c - 1,) + counts[i + 1:]):
                yield [i] + rest


def run(level, rows, programs, order):
    """Each program is a generator that stops after every step. Returns committed programs, outputs, final rows."""
    store = Store(level, **rows)
    alive = {i: p(store.begin()) for i, p in enumerate(programs)}
    out, ok = {}, []
    for i in order:
        if i in alive:
            try:
                next(alive[i])
            except StopIteration as stop:
                out[i] = stop.value
                ok.append(i)
                del alive[i]
            except Abort:
                del alive[i]
    return tuple(sorted(ok)), out, {k: v[-1][1] for k, v in store.versions.items()}


def survey(level, rows, programs, steps):
    """All interleavings: how many match no serial order of the transactions that committed?"""
    wrong = aborts = total = 0
    for order in interleavings(steps):
        ok, out, final = run(level, rows, programs, order)
        serial = [run(level, rows, programs, [i for i in p for _ in range(steps[i])])[1:] for p in permutations(ok)]
        wrong += (out, final) not in serial
        aborts += len(ok) < len(programs)
        total += 1
    return total, wrong, aborts


def leave(me, other):
    """A lifeguard goes off duty if the other one is there."""
    def program(tx):
        here = tx.read(me)
        yield
        if here and tx.read(other):
            tx.write(me, 0)
        yield
        tx.commit()
    return program


def deposit(tx):
    s = tx.read("savings")
    yield
    tx.write("savings", s + 20)
    yield
    tx.commit()


def withdraw(tx):
    s = tx.read("savings")
    yield
    c = tx.read("current")
    yield
    tx.write("current", c - 10 - (1 if s + c - 10 < 0 else 0))          # a fee of 1 if the sum is negative
    yield
    tx.commit()


def report(tx):
    s = tx.read("savings")
    yield
    c = tx.read("current")
    yield
    tx.commit()
    return s, c


def mvcc():
    store = Store("si", price=20)
    a, b = store.begin(), store.begin()
    first = a.read("price")
    b.write("price", 25)
    b.commit()
    print(f"one snapshot: {first}, then {a.read('price')}; a new transaction reads {store.begin().read('price')}")
    print(f"versions of the row (commit time, value): {store.versions['price']}")
    assert (first, a.read("price")) == (20, 20)

    guards = dict(ida=1, max=1)
    print("two lifeguards, every possible interleaving:")
    for level in ("rc", "si", "ssi"):
        total, wrong, aborts = survey(level, guards, [leave("ida", "max"), leave("max", "ida")], (3, 3))
        print(f"   {level:<4} {total} interleavings, {wrong} equal to no serial order, {aborts} with an abort")
        assert (wrong == 0) == (level == "ssi")
    bank = dict(savings=0, current=0)
    writers = survey("si", bank, [deposit, withdraw], (3, 4))
    print(f"deposit and withdrawal alone (si): {writers[1]} wrong of {writers[0]}")
    for level in ("si", "ssi"):
        total, wrong, aborts = survey(level, bank, [deposit, withdraw, report], (3, 4, 3))
        print(f"with a report that only reads ({level}): {wrong} wrong of {total}, {aborts} with an abort")
        assert (wrong == 0) == (level == "ssi")
    assert writers[1] == 0
    print("Try: let `leave` also write the other row (a no-op). Snapshot isolation then finds the conflict. Why?")


# ---------------------------------------------------------------- optimistic
def optimistic():
    threads, each = 4, 40
    ways = {
        "read, add, write": None,
        "BEGIN around the write only": None,
        "conditional UPDATE": "UPDATE c SET n = n + 1 WHERE id = 1 AND n < 1000",
        "version column": "UPDATE c SET n = ?, v = v + 1 WHERE id = 1 AND v = ?",
    }
    with TemporaryDirectory() as folder:
        for name, sql in ways.items():
            path, tries = str(Path(folder) / f"{len(name)}.db"), Counter()
            setup = sqlite3.connect(path)
            setup.executescript("PRAGMA synchronous=OFF; CREATE TABLE c (id INTEGER PRIMARY KEY, n INT, v INT);"
                                "INSERT INTO c VALUES (1, 0, 0);")
            start = threading.Barrier(threads)

            def worker(me):
                db = sqlite3.connect(path, timeout=30, isolation_level=None)
                db.execute("PRAGMA synchronous=OFF")
                start.wait()
                for _ in range(each):
                    while True:
                        tries[me] += 1
                        if sql and "n + 1" in sql:
                            done = db.execute(sql).rowcount
                        else:
                            n, v = db.execute("SELECT n, v FROM c WHERE id = 1").fetchone()
                            sleep(0.0002)                                    # the program thinks
                            if sql:
                                done = db.execute(sql, (n + 1, v)).rowcount
                            elif "BEGIN" in name:
                                # The number was read before the transaction, so the transaction does not help.
                                db.execute("BEGIN IMMEDIATE")
                                done = db.execute("UPDATE c SET n = ? WHERE id = 1", (n + 1,)).rowcount
                                db.execute("COMMIT")
                            else:
                                done = db.execute("UPDATE c SET n = ? WHERE id = 1", (n + 1,)).rowcount
                        if done:
                            break
                db.close()

            crew = [threading.Thread(target=worker, args=(i,)) for i in range(threads)]
            [t.start() for t in crew]
            [t.join() for t in crew]
            total = setup.execute("SELECT n FROM c").fetchone()[0]
            setup.close()
            print(f"{name:<31} {total:>4} of {threads * each} counted, {sum(tries.values())} attempts")
            assert total == threads * each or sql is None
    print("Try: let the version way repeat the UPDATE with the new version but the OLD n. What is counted?")


# ---------------------------------------------------------------- deadlock
def circle(waits):
    """waits: who -> whom. Returns the transactions in a circle, or an empty list."""
    for start in waits:
        way, now = [], start
        while now in waits and now not in way:
            way.append(now)
            now = waits[now]
        if now in way:
            return way[way.index(now):]
    return []


def transfers(sort, count=400, accounts=12, at_once=8, seed=4):
    rng, victims, finished = Random(seed), 0, 0
    todo = [rng.sample(range(accounts), 2) for _ in range(count)]
    running, owner = {}, {}
    while todo or running:
        while todo and len(running) < at_once:
            pair = todo.pop()
            running[len(todo) + victims * 10_000] = [sorted(pair) if sort else pair, 0]     # rows, locks held
        waits = {t: owner[rows[held]] for t, (rows, held) in running.items() if held < 2 and rows[held] in owner}
        ring = circle(waits)
        if ring:                                                         # abort one, run it again later
            victims += 1
            rows, _ = running.pop(ring[0])
            for r in [r for r, o in owner.items() if o == ring[0]]:
                del owner[r]
            todo.insert(0, rows)
            continue
        t = rng.choice([t for t in running if t not in waits])
        rows, held = running[t]
        if held < 2:
            owner[rows[held]] = t
            running[t][1] += 1
        else:
            for r in rows:
                del owner[r]
            del running[t]
            finished += 1
    return finished, victims


def deadlock():
    print("T1 waits for T2, T2 for T3, T3 for T1:", circle({"T1": "T2", "T2": "T3", "T3": "T1", "T9": "T1"}))
    assert circle({"T1": "T2", "T2": "T3"}) == []
    for sort in (False, True):
        done, victims = transfers(sort)
        print(f"{'smaller account first' if sort else 'in the order of the money':<26} {done} transfers, {victims} deadlocks")
        assert done == 400 and (victims == 0) == sort
    print("Try: accounts=100. Deadlocks become rare, so tests do not find them. Do they disappear?")


# ---------------------------------------------------------------- claim
def claim():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.execute("CREATE TABLE jobs (id INTEGER PRIMARY KEY, status TEXT DEFAULT 'waiting', attempts INT DEFAULT 0, lease INT)")
    db.executemany("INSERT INTO jobs (id) VALUES (?)", [(i,) for i in range(1, 61)])

    def take(now):
        """PostgreSQL does this with FOR UPDATE SKIP LOCKED ... RETURNING. SQLite has one writer, so BEGIN IMMEDIATE is enough."""
        db.execute("BEGIN IMMEDIATE")
        row = db.execute("SELECT id, attempts FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1").fetchone()
        if row:
            db.execute("UPDATE jobs SET status = 'running', attempts = attempts + 1, lease = ? WHERE id = ?", (now + 50, row[0]))
        db.execute("COMMIT")
        return row and (row[0], row[1] + 1)

    def finish(job, attempt):
        return db.execute("UPDATE jobs SET status = 'done' WHERE id = ? AND attempts = ? AND status = 'running'", (job, attempt)).rowcount

    rng, busy, late, crashed, worked = Random(6), {}, 0, 0, Counter()
    for now in range(2_000):
        db.execute("UPDATE jobs SET status = 'waiting' WHERE status = 'running' AND lease < ?", (now,))
        for w in range(5):
            if w not in busy:
                got = take(now)
                if got:
                    kind = rng.random()                      # most are quick, some pause for long, some die
                    busy[w] = got, now + (10 if kind < 0.7 else 120), kind > 0.9
            elif busy[w][1] <= now:
                (job, attempt), _, dead = busy.pop(w)
                worked[job] += 1
                if dead:
                    crashed += 1
                elif not finish(job, attempt):
                    late += 1
    states = Counter(s for s, in db.execute("SELECT status FROM jobs"))
    print(f"jobs: {dict(states)}; {crashed} crashes, {late} results of paused workers refused")
    print(f"{sum(n > 1 for n in worked.values())} jobs were worked on more than once, each was finished once")
    assert states == {"done": 60} and late > 0
    print("Try: remove `AND attempts = ?` from finish. Who overwrites whom?")


# ---------------------------------------------------------------- wal
class Log:
    """Records are [length, checksum, body]. A change counts only when its commit record is in the log."""

    @staticmethod
    def record(body):
        raw = json.dumps(body).encode()
        return len(raw).to_bytes(4, "big") + crc32(raw).to_bytes(4, "big") + raw

    @staticmethod
    def read(data):
        """Returns the good records and what stopped the reading."""
        at, out = 0, []
        while at < len(data):
            size = int.from_bytes(data[at:at + 4], "big")
            raw = data[at + 8:at + 8 + size]
            if len(data) < at + 8 + size or crc32(raw) != int.from_bytes(data[at + 4:at + 8], "big"):
                rest = data[at + 1:]
                more = any(Log.read_one(rest[i:]) for i in range(len(rest)))
                return out, "damage in the middle" if more else "unfinished end"
            out.append(json.loads(raw))
            at += 8 + size
        return out, "clean"

    @staticmethod
    def read_one(data):
        size = int.from_bytes(data[:4], "big")
        raw = data[8:8 + size]
        return 0 < size == len(raw) and crc32(raw) == int.from_bytes(data[4:8], "big")


def replay(records, state=None):
    state = dict(state or {})
    committed = {r["tx"] for r in records if r["do"] == "commit"}
    for r in records:
        if r["do"] == "set" and r["tx"] in committed:
            state[r["key"]] = r["value"]
    return state


def wal():
    data, confirmed, state = b"", [(0, {})], {}
    for tx, changes in enumerate([{"kim": 40}, {"lee": 25, "kim": 15}, {"kim": 55}, {"lee": 0, "zoe": 25}], 1):
        for k, v in changes.items():
            data += Log.record({"tx": tx, "do": "set", "key": k, "value": v})
        data += Log.record({"tx": tx, "do": "commit"})
        state.update(changes)
        confirmed.append((len(data), dict(state)))                 # flushed up to here: the client hears "committed"
    for cut in range(len(data) + 1):
        records, _ = Log.read(data[:cut])
        promised = [s for size, s in confirmed if size <= cut][-1]
        assert replay(records) == promised
        assert replay(records, replay(records)) == promised        # a crash during the replay does no harm
    print(f"log of {len(data)} bytes, cut after each of them: always exactly the confirmed transactions")
    broken = bytearray(data)
    broken[confirmed[1][0] + 12] ^= 1
    print("cut in the last record:", Log.read(data[:-3])[1])
    print("one flipped bit in transaction 2:", Log.read(bytes(broken))[1], "-> do not cut, raise an alarm")
    assert Log.read(data[:-3])[1] == "unfinished end" and Log.read(bytes(broken))[1] == "damage in the middle"
    add = lambda s: {**s, "kim": s.get("kim", 0) + 15}
    print("replaying “add 15” twice gives", add(add({"kim": 40}))["kim"], "and “set 55” twice gives 55")
    print("Try: confirm a transaction before its commit record is written. Which assert fails?")


# ---------------------------------------------------------------- tickets
def tickets():
    def simulate(block, commit_first=True, numbers=20_000, seed=8):
        rng, last, trips, used = Random(seed), 0, 0, []
        own = {w: iter(()) for w in range(6)}
        while len(used) < numbers:
            w = rng.randrange(6)
            n = next(own[w], None)
            if n is None or rng.random() < 0.0005:                          # block empty, or the server restarted
                trips += 1
                mine, last_before = range(last + 1, last + block + 1), last
                last += block
                if not commit_first and rng.random() < 0.05:
                    last = last_before                                       # used the block, then the commit failed
                own[w] = iter(mine)
                continue
            used.append(n)
        return used, last, trips

    for block in (1, 100, 5_000):
        used, last, trips = simulate(block)
        assert len(set(used)) == len(used)
        in_order = sum(a < b for a, b in zip(used, used[1:])) / len(used)
        print(f"block {block:>5}: {trips:>6} trips for {len(used)} numbers, {last - len(used):>6} never used, "
              f"next number larger than the last one: {100 * in_order:.0f}%")
    used, _, _ = simulate(100, commit_first=False)
    print(f"numbers given out before the commit: {len(used) - len(set(used))} doubles")
    assert len(used) > len(set(used))
    print("Try: restore the counter from an old backup (set last back once). How far ahead must you jump?")


# ---------------------------------------------------------------- migrate
def migrate():
    def cents(text):
        whole, _, part = str(text).partition(".")
        return int(whole) * 100 + int(part.ljust(2, "0")) if whole.isdigit() and (part + "0").isdigit() and len(part) <= 2 else None

    rng, db = Random(7), sqlite3.connect(":memory:", isolation_level=None)
    db.create_function("cents", 1, cents)
    db.execute("CREATE TABLE tariffs (id INTEGER PRIMARY KEY, price TEXT NOT NULL)")
    db.executemany("INSERT INTO tariffs (price) VALUES (?)",
                   [(f"{rng.randint(0, 9)}.{rng.randint(0, 99):02}",) for _ in range(5_000)])
    db.execute("UPDATE tariffs SET price = '2,50' WHERE id = 1234")

    def old_program():                                                # knows nothing about the new column
        i = rng.randint(1, 5_000)
        db.execute("UPDATE tariffs SET price = ? WHERE id = ? AND id <> 1234", (f"{rng.randint(0, 9)}.{rng.randint(0, 99):02}", i))
        return db.execute("SELECT price FROM tariffs WHERE id = ?", (i,)).fetchone()

    def different():
        return db.execute("SELECT count(*) FROM tariffs WHERE price_cents IS NOT cents(price)").fetchone()[0]

    db.execute("ALTER TABLE tariffs ADD COLUMN price_cents INT")      # 1. expand
    # 2. copy new writes. PostgreSQL would use a BEFORE trigger that sets NEW.price_cents.
    for event in ("INSERT", "UPDATE OF price"):
        db.execute(f"CREATE TRIGGER copy_{event[:6]} AFTER {event} ON tariffs BEGIN "
                   "UPDATE tariffs SET price_cents = cents(NEW.price) WHERE id = NEW.id; END")
    done, batches = 0, 0
    while done < 5_000:                                               # 3. backfill, with the old program in between
        db.execute("UPDATE tariffs SET price_cents = cents(price) WHERE id > ? AND id <= ?", (done, done + 500))
        done, batches = done + 500, batches + 1
        for _ in range(40):
            old_program()
        if batches == 4:
            done -= 500                                               # a crash: one batch runs twice, no harm
    bad = db.execute("SELECT id, price FROM tariffs WHERE price_cents IS NULL").fetchall()
    print(f"{batches} batches, {different()} rows differ, cannot be converted: {bad}")
    assert different() == 0 and bad == [(1234, "2,50")]
    db.execute("UPDATE tariffs SET price = '2.50' WHERE id = 1234")   # 4. a person decides
    assert db.execute("SELECT count(*) FROM tariffs WHERE price_cents IS NULL").fetchone()[0] == 0
    total = db.execute("SELECT sum(price_cents) FROM tariffs").fetchone()[0]
    floats = db.execute("SELECT sum(CAST(price AS REAL)) FROM tariffs").fetchone()[0]
    print(f"new program reads cents: total {total / 100:.2f}, old program still works: {old_program()[0]!r}")
    assert abs(floats * 100 - total) < 0.01
    print("Try: remove the trigger. How many rows differ at the end, and which ones?")


# ---------------------------------------------------------------- seats
def seats():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript("""
        CREATE TABLE seats (id INTEGER PRIMARY KEY, state TEXT NOT NULL DEFAULT 'free'
                            CHECK (state IN ('free', 'held', 'sold')), hold INT, held_until INT);
        CREATE TABLE tickets (seat_id INT NOT NULL UNIQUE, hold INT NOT NULL);""")
    db.executemany("INSERT INTO seats (id) VALUES (?)", [(i,) for i in range(1, 301)])
    rng, events, result = Random(9), [], Counter()

    def change(sql, args, wanted, also=()):
        """All rows or none: the number of changed rows decides."""
        db.execute("BEGIN IMMEDIATE")
        if db.execute(sql, args).rowcount != wanted:
            db.execute("ROLLBACK")
            return False
        for extra in also:
            db.execute(*extra)
        db.execute("COMMIT")
        return True

    for hold in range(1, 901):
        first = rng.randint(1, 297)
        insort(events, (rng.randint(0, 3_000), hold, "hold", list(range(first, first + rng.randint(1, 4)))))
    while events:
        now, hold, what, want = events.pop(0)
        marks = ",".join("?" * len(want))
        if what == "hold":
            ok = change(f"UPDATE seats SET state = 'held', hold = ?, held_until = ? WHERE id IN ({marks}) AND "
                        "(state = 'free' OR (state = 'held' AND held_until < ?))", (hold, now + 600, *want, now), len(want))
            result["held" if ok else "just taken"] += 1
            if ok and rng.random() < 0.8:                                # the payment, outside of any transaction
                insort(events, (now + rng.choice((60, 200, 400, 900)), hold, "paid", want))
        else:
            ok = change("UPDATE seats SET state = 'sold' WHERE hold = ? AND state = 'held'", (hold,), len(want),
                        [("INSERT INTO tickets VALUES (?, ?)", (s, hold)) for s in want])
            result["sold" if ok else "refund: seat lost while paying"] += 1
    sold = db.execute("SELECT count(*) FROM seats WHERE state = 'sold'").fetchone()[0]
    given = db.execute("SELECT count(*), count(DISTINCT seat_id) FROM tickets").fetchone()
    print(dict(result))
    print(f"{sold} seats sold, {given[0]} tickets for {given[1]} different seats")
    assert given == (sold, sold) and result["refund: seat lost while paying"] > 0
    print("Try: make the hold 1,000 long instead of 600. What happens to refunds, and to “just taken”?")


SECTIONS = {f.__name__: f for f in (design, index, btree, keyset, mvcc, optimistic, deadlock, claim,
                                    wal, tickets, migrate, seats)}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
