"""08 Async Work and Streams lab: small versions of the real mechanisms.

    python3 lab.py            every section
    python3 lab.py outbox     crash at every step: send first, save first, outbox with inbox
    python3 lab.py lease      how long should a job stay hidden? too short against too long
    python3 lab.py fair       one customer sends 20,000 jobs, 99 others send a few
    python3 lab.py lines      waiting time of variable work, and the load that retries add
    python3 lab.py scale      three rules for adding workers by themselves
    python3 lab.py log        partitions, bookmarks, a crash, a repeated send, a new partition
    python3 lab.py marks      how long to wait for late events: complete or early?
    python3 lab.py snapshot   a photograph of a running system, with and without markers
    python3 lab.py wheel      a hierarchical timing wheel against a heap
    python3 lab.py replay     a workflow engine that crashes after every step
    python3 lab.py rules      50,000 rules: ask all of them, or ask an index
    python3 lab.py stock      overselling, ten drawers, and how many people to let in

Python standard library only. Every random choice has a fixed seed.
"""

import heapq
import math
import os
import sqlite3
import sys
import tempfile
import threading
from bisect import bisect_right
from collections import Counter, defaultdict, deque
from random import Random
from statistics import mean


class Crash(Exception):
    """The process dies here."""


def pct(values, p):
    values = sorted(values)
    return values[min(len(values) - 1, int(p * len(values)))]


# ---------------------------------------------------------------- outbox
def outbox():
    """One order, one label for the packing room. The process dies at every possible place."""
    def world(folder):
        shop = sqlite3.connect(os.path.join(folder, "shop.db"))
        room = sqlite3.connect(os.path.join(folder, "room.db"))
        shop.executescript("CREATE TABLE orders(id TEXT PRIMARY KEY);"
                           "CREATE TABLE outbox(id TEXT PRIMARY KEY, sent INT DEFAULT 0);")
        room.executescript("CREATE TABLE inbox(id TEXT PRIMARY KEY); CREATE TABLE labels(id TEXT);")
        return shop, room

    def program(kind, shop, room, step):
        def deliver(event, remember):
            step("before the message arrives")
            with room:
                if remember:
                    new = room.execute("INSERT OR IGNORE INTO inbox VALUES(?)", (event,)).rowcount
                    if not new:
                        return
                room.execute("INSERT INTO labels VALUES(?)", (event,))
            step("message arrived, answer not seen")

        def relay():
            for (event,) in shop.execute("SELECT id FROM outbox WHERE sent = 0").fetchall():
                deliver(event, remember=True)
                with shop:
                    shop.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (event,))
                step("row ticked off")

        def order():
            if kind == "send first":
                deliver("A", remember=False)
                with shop:
                    shop.execute("INSERT INTO orders VALUES('A')")
                step("order saved")
            elif kind == "save first":
                with shop:
                    shop.execute("INSERT INTO orders VALUES('A')")
                step("order saved")
                deliver("A", remember=False)
            else:
                with shop:                       # one transaction, two rows
                    shop.execute("INSERT INTO orders VALUES('A')")
                    shop.execute("INSERT INTO outbox(id) VALUES('A')")
                step("order and note saved")
                relay()
        return order, relay

    print(f"  {'program':<18}{'crash places':>13}{'label, no order':>17}{'order, no label':>17}{'two labels':>12}")
    for kind in ("send first", "save first", "outbox + inbox"):
        bad, k = Counter(), 0
        while True:
            with tempfile.TemporaryDirectory() as folder:
                shop, room = world(folder)
                seen = [0]

                def step(name, limit=k):
                    if seen[0] == limit:
                        raise Crash(name)
                    seen[0] += 1
                order, relay = program(kind, shop, room, step)
                try:
                    order()
                    finished = True
                except Crash:
                    finished = False
                    seen[0] = 10 ** 6            # after the restart nothing crashes any more
                    if kind == "outbox + inbox":
                        relay()
                orders = shop.execute("SELECT count(*) FROM orders").fetchone()[0]
                labels = room.execute("SELECT count(*) FROM labels").fetchone()[0]
                bad["ghost"] += labels > orders
                bad["lost"] += orders > labels
                bad["twice"] += labels > 1
                shop.close(), room.close()
            if finished:
                break
            k += 1
        print(f"  {kind:<18}{k:>13}{bad['ghost']:>17}{bad['lost']:>17}{bad['twice']:>12}")
        if kind == "outbox + inbox":
            assert not any(bad.values())
        else:
            assert bad["ghost"] or bad["lost"]
    print("  The outbox is delivered twice in one of these crashes. The inbox makes the second one harmless.")
    print("  Try: call deliver(event, remember=False) in relay(). Which column changes, and for which crash place?")


# ---------------------------------------------------------------- lease
def lease():
    """Jobs of 40 s on average, some much longer. Every 200th attempt dies silently."""
    print(f"  {'hidden for':>10} {'renewed':>8} {'started again although alive':>30} {'extra wait after a crash':>26}")
    for beat in (False, True):
        for hidden in (30, 60, 120, 300, 900):
            rnd, twice, waits, n = Random(8), 0, [], 40_000
            for _ in range(n):
                work = rnd.lognormvariate(math.log(40) - 0.32, 0.8)     # mean 40 s
                if rnd.random() < 1 / 200:                              # dies somewhere in the middle
                    died = work * rnd.random()
                    last = died - died % (hidden / 3) if beat else 0    # start of the last lease
                    end = last + hidden if beat else hidden * (1 + died // hidden)
                    waits.append(end - died)
                elif not beat and work > hidden:
                    twice += 1
            print(f"  {hidden:>8} s {'yes' if beat else 'no':>8} {100 * twice / n:>28.2f} % {mean(waits):>24.0f} s")
            assert not (beat and twice)
    print("  With renewing, the time can be short: quick rescue, and no living worker is robbed.")
    print("  (Not modelled: a worker that is alive but frozen. Only a token at the receiver helps there.)")
    print("  Try: let a renewing worker freeze for 100 s in 1 of 500 jobs. Which rows get worse?")


# ---------------------------------------------------------------- fair
def fair():
    """10 workers, 1 s per job. Customer 0 drops 20,000 jobs at once, 99 others send one now and then."""
    def run(rule):
        rnd = Random(3)
        jobs = [(0.0, 0)] * 20_000
        for c in range(1, 100):
            t = rnd.expovariate(1 / 25)
            while t < 1500:
                jobs.append((t, c))
                t += rnd.expovariate(1 / 25)
        jobs.sort()
        queues, ring, free, i, waits = defaultdict(deque), deque(), [0.0] * 10, 0, defaultdict(list)
        line = deque()
        while i < len(jobs) or line or ring:
            now = heapq.heappop(free)
            if not line and not ring and jobs[i][0] > now:
                now = jobs[i][0]
            while i < len(jobs) and jobs[i][0] <= now:
                t, c = jobs[i]
                i += 1
                if rule == "oldest first":
                    line.append((t, c))
                else:
                    if not queues[c]:
                        ring.append(c)
                    queues[c].append(t)
            if rule == "oldest first":
                t, c = line.popleft()
            else:                                  # one job per customer, then the next customer
                c = ring.popleft()
                t = queues[c].popleft()
                if queues[c]:
                    ring.append(c)
            waits[c].append(now - t)
            heapq.heappush(free, now + 1.0)
        small = [w for c in waits if c for w in waits[c]]
        return mean(small), pct(small, 0.99), max(waits[0])

    print(f"  {'rule':<16}{'99 small ones, mean wait':>26}{'p99':>10}{'last job of the big one':>26}")
    rows = {rule: run(rule) for rule in ("oldest first", "round robin")}
    for rule, (m, p, b) in rows.items():
        print(f"  {rule:<16}{m:>24.1f} s{p:>8.1f} s{b:>24.0f} s")
    assert rows["round robin"][0] < rows["oldest first"][0] / 100
    print("  The big customer waits longer, too, but only by the work of the others. Nothing is lost.")
    print("  Try: let customer 0 use 200 different names. What does fairness by name do now?")


# ---------------------------------------------------------------- lines
def lines():
    """(a) One worker, random arrivals, three kinds of job lengths. (b) What retries add."""
    def wait(rho, draw, n=300_000):
        rnd, w, total = Random(5), 0.0, 0.0
        for _ in range(n):
            total += w
            w = max(0.0, w + draw(rnd) - rnd.expovariate(rho))
        return total / n

    kinds = {"all equal": (lambda r: 1.0, 0.0),
             "random (exponential)": (lambda r: r.expovariate(1.0), 1.0),
             "95% short, 5% long": (lambda r: 12.4 if r.random() < 0.05 else 0.4, None)}
    print("  (a) Average wait before the work starts, in average job lengths")
    print(f"  {'job lengths':<24}{'spread C²':>10}{'busy':>7}{'formula':>10}{'simulated':>11}")
    for name, (draw, c2) in kinds.items():
        if c2 is None:
            c2 = 0.05 * 12.4 ** 2 + 0.95 * 0.4 ** 2 - 1.0
        for rho in (0.5, 0.8):
            f, s = rho / (1 - rho) * (1 + c2) / 2, wait(rho, draw)
            print(f"  {name:<24}{c2:>10.2f}{rho:>7.0%}{f:>10.2f}{s:>11.2f}")
            assert abs(f - s) / f < 0.08
    print("  (b) Attempts per job when each attempt fails with chance p")
    print(f"  {'p':>6}{'at most 3 tries':>18}{'at most 10 tries':>18}{'no limit':>11}")
    for p in (0.01, 0.1, 0.5, 0.9):
        cells = [(1 - p ** n) / (1 - p) for n in (3, 10)]
        print(f"  {p:>6.0%}{cells[0]:>18.2f}{cells[1]:>18.2f}{1 / (1 - p):>11.2f}")
    def crowd(n_workers, rate, draw, n=150_000):
        rnd, free, t, waits = Random(9), [0.0] * n_workers, 0.0, []
        for _ in range(n):
            t += rnd.expovariate(rate)
            length, start = draw(rnd), max(t, free[0])
            heapq.heapreplace(free, start + length)
            waits.append((length, start - t))
        return waits

    def show(name, waits):
        w = sorted(x for _, x in waits)
        print(f"  {name:<34}{sum(w) / len(w):>9.2f}{w[int(0.99 * len(w))]:>9.1f}")
        return sum(w) / len(w)

    print("  (c) 10 workers, 8 jobs per second, 80% busy, the short and long jobs from above. Wait in seconds")
    print(f"  {'who waits':<34}{'mean':>9}{'p99':>9}")
    mixed = crowd(10, 8.0, kinds["95% short, 5% long"][0])
    a = show("one line: short jobs", [x for x in mixed if x[0] < 1])
    show("one line: long jobs", [x for x in mixed if x[0] > 1])
    b = show("two lines: short jobs, 4 workers", crowd(4, 8.0 * 0.95, lambda r: 0.4))
    show("two lines: long jobs, 6 workers", crowd(6, 8.0 * 0.05, lambda r: 12.4))
    assert b < a / 5
    print("  Try: make the long jobs twice as long and half as frequent. Same load. What happens to the wait?")


# ---------------------------------------------------------------- scale
def scale():
    """Work arrives in waves. A new worker needs 60 s to start. Three rules decide every 10 s."""
    per, start_after = 5.0, 6                                # jobs per second per worker; ticks of 10 s

    def arrivals(t):
        return 40 + (260 if 60 <= t < 150 else 0) + (100 if 260 <= t < 300 else 0)

    def run(rule):
        workers, coming, lag, worst, late, cost, changes, smooth = 10, deque(), 0.0, 0.0, 0, 0.0, 0, 40.0
        for t in range(480):
            while coming and coming[0] <= t:
                coming.popleft()
                workers += 1
            rate = arrivals(t)
            smooth += (rate - smooth) * 0.5
            lag = max(0.0, lag + (rate - workers * per) * 10)
            worst = max(worst, lag / (workers * per))
            late += lag / (workers * per) > 60
            cost += workers * 10 / 60
            if rule == "fixed 20":
                want = 20
            elif rule == "one more while there is lag":
                want = workers + 1 if lag > 0 else workers - 1
            else:                                            # enough for the flow, plus the lag in 5 minutes
                want = math.ceil(smooth / per / 0.8 + lag / (per * 300))
            want = max(2, min(200, want))
            have = workers + (len(coming) if rule != "one more while there is lag" else 0)
            if want > have:
                changes += 1
                coming.extend([t + start_after] * (want - have))
            elif want < workers and not coming:
                changes += 1
                workers = max(want, workers - max(1, workers // 10))
        return worst, late / 6, cost, changes

    print(f"  {'rule':<30}{'worst delay':>13}{'over 1 min for':>16}{'worker-minutes':>16}{'decisions':>11}")
    got = {}
    for rule in ("fixed 20", "one more while there is lag", "flow + lag in 5 minutes"):
        got[rule] = run(rule)
        w, late, c, n = got[rule]
        print(f"  {rule:<30}{w / 60:>9.1f} min{late:>12.0f} min{c:>16,.0f}{n:>11}")
    assert got["flow + lag in 5 minutes"][2] < 0.8 * got["one more while there is lag"][2]
    print("  The third rule knows what is already on its way. The second one counts nothing and overshoots.")
    print("  Try: let `have` ignore the workers that are still starting, also for the third rule.")


# ---------------------------------------------------------------- log
class Log:
    """A partitioned log that remembers the last sequence number of each producer."""

    def __init__(self, parts):
        self.parts, self.last = [[] for _ in range(parts)], {}

    def place(self, key):
        return sum(ord(c) * 31 ** i for i, c in enumerate(key)) % 1_000_003 % len(self.parts)

    def send(self, key, value, producer=None, seq=None):
        p = self.place(key)
        if producer is not None:
            if seq <= self.last.get((producer, p), -1):
                return "duplicate, dropped"
            self.last[producer, p] = seq
        self.parts[p].append((key, value))
        return "saved"


def log():
    """Moves of 300 chess games. Order matters inside a game, and nowhere else."""
    rnd = Random(11)
    moves = [(f"game-{g}", n) for n in range(20) for g in rnd.sample(range(300), 300)]

    # 1. a crash between the effect and the bookmark
    print("  (1) One reader, crash after every 730th move, bookmark every 100 moves")
    for order in ("bookmark first", "work first"):
        data, seen, mark, at, work = moves, Counter(), 0, 0, 0
        crashes = 0
        while at < len(data):
            batch = data[at:at + 100]
            if order == "bookmark first":
                mark = at + len(batch)
            for m in batch:
                work += 1
                if work % 730 == 0:
                    crashes += 1
                    break
                seen[m] += 1
            else:
                at = mark = at + len(batch)
                continue
            at = mark                                          # restart from the bookmark
        lost, twice = sum(1 for m in data if not seen[m]), sum(1 for m in data if seen[m] > 1)
        print(f"      {order:<16} crashes {crashes}, moves lost {lost}, moves done twice {twice}")
        assert (lost > 0, twice > 0) == ((True, False) if order == "bookmark first" else (False, True))

    # 2. a lost answer makes the producer send again
    print("  (2) Every 50th answer gets lost, so the producer sends the move again")
    for named in (False, True):
        out, nxt = Log(8), Counter()
        for i, (game, n) in enumerate(moves):
            p = out.place(game)
            for _ in range(2 if i % 50 == 0 else 1):
                out.send(game, n, "p1" if named else None, nxt[p])
            nxt[p] += 1
        extra = sum(map(len, out.parts)) - len(moves)
        print(f"      sequence numbers {'on ' if named else 'off'}: {extra} records too many")
        assert (extra == 0) == named

    # 3. more partitions in the middle of the day
    out = Log(8)
    for game, n in moves[:3000]:
        out.send(game, n)
    old = {g: out.place(g) for g, _ in moves}
    out.parts += [[] for _ in range(4)]
    for game, n in moves[3000:]:
        out.send(game, n)
    moved = sum(1 for g in old if out.place(g) != old[g])
    print(f"  (3) From 8 to 12 partitions: {moved} of 300 games ({moved / 3:.0f}%) now live in two partitions.")
    print("      For them nobody guarantees that move 11 is read after move 10.")
    assert 150 < moved < 250
    print("  Try: go from 8 to 16 partitions. Predict the share first.")


# ---------------------------------------------------------------- marks
def marks():
    """Runners cross a mat. Most reports come in seconds, some mats lose their network for minutes."""
    rnd, events = Random(2), []
    for _ in range(200_000):
        t = rnd.uniform(0, 7200)
        delay = rnd.lognormvariate(0.7, 0.8)                        # around 2 s
        if rnd.random() < 0.02:
            delay += rnd.expovariate(1 / 90)                        # a mat without network
        events.append((t + delay, t))
    events.sort()
    print(f"  {'patience':>9}{'events too late':>18}{'windows that were wrong':>26}{'result after the minute':>26}")
    for patience in (0, 5, 15, 60, 300, 900):
        newest, closed, late, wrong = 0.0, -1, 0, set()
        for _, t in events:
            newest = max(newest, t)
            closed = max(closed, int((newest - patience) // 60) - 1)    # windows of one minute
            if int(t // 60) <= closed:
                late += 1
                wrong.add(int(t // 60))
        print(f"  {patience:>7} s{100 * late / len(events):>16.3f} %{len(wrong):>19} of 120{patience:>22} s +")
    print("  Few events are late, but they are spread over many windows. No patience gives certainty.")
    print("  Try: change the 2% of bad reports to 0.2%. How much patience do you save for the same quality?")


# ---------------------------------------------------------------- snapshot
def snapshot():
    """Four shops send coins to each other all day. Count the coins without closing the shops."""
    def day(seed, markers):
        rnd, n, coins = Random(seed), 4, [100] * 4
        wire = {(a, b): deque() for a in range(n) for b in range(n) if a != b}
        saved, recording, on_wire = {}, {}, defaultdict(int)

        def save(shop, came_by=None):
            saved[shop] = coins[shop]
            for a in range(n):
                if a != shop:
                    recording[a, shop] = markers and (a, shop) != came_by
            if markers:
                for b in range(n):
                    if b != shop:
                        wire[shop, b].append("marker")

        for t in range(4000):
            if t == 1000:
                save(0)
            if not markers and 1000 < t <= 1000 + 15 * (n - 1) and (t - 1000) % 15 == 0:
                save((t - 1000) // 15)                          # each shop writes down its coins a bit later
            if rnd.random() < 0.12:
                a, b = rnd.sample(range(n), 2)
                k = rnd.randint(0, min(9, coins[a]))
                if k:
                    coins[a] -= k
                    wire[a, b].append(k)
            else:
                link = rnd.choice([w for w in wire])
                if wire[link]:
                    x, shop = wire[link].popleft(), link[1]
                    if x == "marker":
                        if shop not in saved:
                            save(shop, link)
                        recording[link] = False
                    else:
                        coins[shop] += x
                        if recording.get(link):
                            on_wire[link] += x
        return sum(saved.values()) + sum(on_wire.values())

    for markers in (False, True):
        totals = [day(s, markers) for s in range(60)]
        right = sum(t == 400 for t in totals)
        print(f"  {'with markers' if markers else 'each shop counts for itself':<30} right in {right} of 60 days, "
              f"totals from {min(totals)} to {max(totals)}")
        assert (right == 60) if markers else right < 30
    print("  The marker divides each wire into “before the picture” and “after the picture”.")
    print("  Try: let a wire deliver out of order (take a random element instead of the first). What breaks?")


# ---------------------------------------------------------------- wheel
class Wheel:
    """Three rings of 64 slots. One slot of a ring is as long as a full turn of the ring below."""

    def __init__(self):
        self.now, self.rings, self.moves = 0, [[[] for _ in range(64)] for _ in range(3)], 0

    def add(self, due, job):
        left = due - self.now
        ring = 0 if left < 64 else 1 if left < 64 ** 2 else 2
        self.rings[ring][due // 64 ** ring % 64].append((due, job))
        self.moves += 1

    def tick(self):
        self.now += 1
        for ring in (2, 1):
            if self.now % 64 ** ring == 0:                      # a slot of the coarse ring opens
                slot = self.now // 64 ** ring % 64
                items, self.rings[ring][slot] = self.rings[ring][slot], []
                for due, job in items:
                    self.add(due, job)
        slot = self.now % 64
        fired, self.rings[0][slot] = self.rings[0][slot], []
        return fired


def wheel():
    """100,000 timers, 90% are cancelled before they ring, as timeouts usually are."""
    rnd = Random(6)
    timers = [(rnd.randint(1, 200_000), i) for i in range(100_000)]
    cancelled = {i for _, i in timers if rnd.random() < 0.9}

    w, heap, compared = Wheel(), [], [0]

    class Item:
        __slots__ = ("due", "job")

        def __init__(self, due, job):
            self.due, self.job = due, job

        def __lt__(self, other):
            compared[0] += 1
            return self.due < other.due

    for due, job in timers:
        w.add(due, job)
        heapq.heappush(heap, Item(due, job))
    a, b = [], []
    for t in range(1, 200_001):
        for due, job in w.tick():
            assert due == t, "a timer rang at the wrong time"
            if job not in cancelled:
                a.append(job)
        while heap and heap[0].due <= t:
            x = heapq.heappop(heap)
            if x.job not in cancelled:
                b.append(x.job)
    assert sorted(a) == sorted(b) and len(a) == 100_000 - len(cancelled)
    print(f"  Both rang {len(a):,} timers at exactly the right tick.")
    print(f"  Heap: {compared[0] / 100_000:.1f} comparisons per timer. Wheel: {w.moves / 100_000:.2f} insertions per timer.")
    assert w.moves <= 300_000
    print("  A wheel never compares two timers. It pays with one step per tick, also when nothing is due.")
    print("  Try: cancel a timer by removing it from its slot at once. How often does it still cascade?")


# ---------------------------------------------------------------- replay
def replay():
    """A program of five steps. The machine dies after every single step, and the program goes on."""
    class Changed(Exception):
        pass

    def adopt(call):                                            # an ordinary program: adopt a dog
        form = call("read form")
        score = call("check home")
        if score >= 7:
            call("book visit")
        visit = call("wait for visit")
        return call("write contract") + "/" + form + "/" + visit

    def adopt_v2(call):                                         # a colleague adds a step in the middle
        form = call("read form")
        call("check address")
        score = call("check home")
        if score >= 7:
            call("book visit")
        visit = call("wait for visit")
        return call("write contract") + "/" + form + "/" + visit

    answers = {"read form": "ana", "check home": 8, "book visit": "ok", "wait for visit": "good",
               "write contract": "c1", "check address": "ok"}

    def run(program, history, real, die_after=None):
        at = [0]

        def call(name):
            i, at[0] = at[0], at[0] + 1
            if i < len(history):                                # replay: do not run it, read the answer
                if history[i][0] != name:
                    raise Changed(f"history says “{history[i][0]}”, the program says “{name}”")
                return history[i][1]
            real[name] += 1                                     # the real effect
            history.append((name, answers[name]))
            if len(history) == die_after:
                raise Crash(name)
            return answers[name]
        return program(call)

    for die in range(1, 6):
        history, real = [], Counter()
        try:
            run(adopt, history, real, die)
        except Crash:
            pass
        result = run(adopt, history, real)
        assert result == "c1/ana/good" and set(real.values()) == {1}
    print("  Crash after step 1, 2, 3, 4 or 5: the result is always the same, and every step really ran once.")

    history, real = [], Counter()
    try:
        run(adopt, history, real, 3)
    except Crash:
        pass
    try:
        run(adopt_v2, history, real)
        raise AssertionError("the change was not noticed")
    except Changed as why:
        print(f"  New version of the program, old history: stopped. {why}.")
    print("  (Not shown: a crash between the effect and the line in the history. That step runs again,")
    print("   so it needs a name that its receiver recognises.)")
    print("  Try: give each history a version number and let adopt_v2 skip its new step for old ones.")


# ---------------------------------------------------------------- rules
def rules():
    """Rules like “customer 17, sensor is warmer than 8”. One reading comes in. Who is interested?"""
    rnd = Random(9)
    book = [(i, rnd.randrange(2000), rnd.choice(("temp", "door", "speed")), rnd.randrange(100)) for i in range(50_000)]
    index = defaultdict(list)
    for i, customer, kind, limit in book:
        index[customer, kind].append((limit, i))
    for group in index.values():
        group.sort()
    tests = [(rnd.randrange(2000), rnd.choice(("temp", "door", "speed")), rnd.randrange(100)) for _ in range(300)]
    looked = 0
    for customer, kind, value in tests:
        slow = {i for i, c, k, limit in book if c == customer and k == kind and value > limit}
        group = index.get((customer, kind), [])
        cut = bisect_right(group, (value - 1, math.inf))        # all limits below the value
        looked += cut + math.ceil(math.log2(len(group) + 1))
        assert {i for _, i in group[:cut]} == slow
    print(f"  Asking all rules: 50,000 checks per reading. With the index: {looked / len(tests):.1f}. Same answers in 300 tests.")
    print("  At 20,000 readings per second that is one billion checks per second against", f"{20_000 * looked / len(tests):,.0f}.")
    print("  Try: add 500 rules without a customer (“any truck”). Where must they go so that no answer is lost?")


# ---------------------------------------------------------------- stock
def stock():
    """500 signed records, thousands of buyers."""
    # 1. look, then write, with real threads
    for safe in (False, True):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "shop.db")
            db = sqlite3.connect(path)
            db.executescript("PRAGMA journal_mode=WAL; CREATE TABLE stock(free INT); INSERT INTO stock VALUES(20);")
            db.commit()
            sold, gate = [], threading.Barrier(8)

            def buyer(me):
                con = sqlite3.connect(path, timeout=20, isolation_level=None)
                gate.wait()
                for _ in range(10):
                    if safe:
                        ok = con.execute("UPDATE stock SET free = free - 1 WHERE free > 0").rowcount
                    else:
                        free = con.execute("SELECT free FROM stock").fetchone()[0]
                        ok = free > 0
                        threading.Event().wait(0.002)            # the program thinks for 2 ms
                        if ok:
                            con.execute("UPDATE stock SET free = ?", (free - 1,))
                    if ok:
                        sold.append(me)
                con.close()

            crew = [threading.Thread(target=buyer, args=(i,)) for i in range(8)]
            [t.start() for t in crew], [t.join() for t in crew]
            free = db.execute("SELECT free FROM stock").fetchone()[0]
            db.close()
        print(f"  (1) {'one conditional update' if safe else 'look, think, write     '}: 20 pieces, sold {len(sold)}, the table says {free} left")
        assert (len(sold) == 20 and free == 0) if safe else len(sold) > 20

    # 2. ten drawers
    rnd, wrong, firsts = Random(4), 0, []
    for _ in range(300):
        drawers, first = [50] * 10, None
        for i in range(2000):
            d = rnd.randrange(10)
            if drawers[d]:
                drawers[d] -= 1
            elif any(drawers):
                wrong += 1
                first = first if first is not None else sum(drawers)
        firsts.append(first)
    print(f"  (2) 500 pieces in 10 drawers, buyers try one random drawer: when the first buyer hears “sold out”,")
    print(f"      {mean(firsts):.0f} pieces are still there on average. {wrong / 300:.0f} buyers per sale are sent away wrongly.")

    # 3. how many people to let in
    def exact(n, p, need=500):                    # chance that fewer than `need` of n buy; how many come in vain
        def chance(k):
            return math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1)
                            + k * math.log(p) + (n - k) * math.log(1 - p))
        return sum(chance(k) for k in range(need)), sum(chance(k) * (k - need) for k in range(need, n + 1))

    print("  (3) 40% of the people who may enter really buy. How many to let in at first for 500 pieces?")
    for n in (1250, 1300, 1350, 1400):
        trials = [sum(rnd.random() < 0.4 for _ in range(n)) for _ in range(400)]
        left = sum(b < 500 for b in trials) / 400
        few, vain = exact(n, 0.4)
        print(f"      {n:>5} people: chance that pieces remain {few:>6.1%} (simulated {left:>6.1%}), "
              f"in vain on average {vain:>4.0f}")
        assert abs(left - few) < 0.09
    print("  Try: let groups of four friends buy together or not at all. Same average. What happens to the spread?")


SECTIONS = {f.__name__: f for f in (outbox, lease, fair, lines, scale, log, marks, snapshot, wheel, replay, rules, stock)}

if __name__ == "__main__":
    if len(sys.argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif len(sys.argv) == 2 and sys.argv[1] in SECTIONS:
        SECTIONS[sys.argv[1]]()
    else:
        raise SystemExit(__doc__)
