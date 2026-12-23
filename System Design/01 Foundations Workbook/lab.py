"""Workbook 01 lab: the foundations of system design, small enough to read.

    python3 lab.py               every section
    python3 lab.py crash         a program is killed: what memory forgets and a file remembers
    python3 lab.py servers       three real local servers: one by one, threads, event loop
    python3 lab.py queue         answer time against load, simulation next to the formula
    python3 lab.py little        L = rate x time, tested on a strange day
    python3 lab.py fanout        one slow part in a hundred, and a second try that repairs it
    python3 lab.py capacity      from people to servers, bytes and dollars
    python3 lab.py availability  parts in a row, copies, and one common cause
    python3 lab.py usl           why more machines can do less, and a fit from five measurements
    python3 lab.py retry         a failure that stays after its cause is gone
    python3 lab.py repository    one rule, two storages, the same tests
    python3 lab.py atomic        a crash between two writes, and an outbox

Python standard library only. Files go to a temporary folder that is deleted.
The servers use 127.0.0.1 and a free port, and stop at the end of their section.
"""

import asyncio
import os
import socket
import sqlite3
import subprocess
import sys
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from heapq import heappop, heappush
from math import ceil, sqrt
from pathlib import Path
from random import Random
from statistics import mean
from tempfile import TemporaryDirectory
from threading import Thread
from time import perf_counter, sleep


def percentile(values, p):
    row = sorted(values)
    return row[max(0, ceil(p / 100 * len(row)) - 1)]


# ---------------------------------------------------------------- crash

WRITER = """
import os, sys
path, mode = sys.argv[1], sys.argv[2]
memory = []
f = open(path, "a")
for i in range(1, 101):
    memory.append(i)                       # the program "knows" the loan
    if mode != "memory":
        f.write(f"loan {i} ok\\n")
    if mode == "commit":
        f.flush(); os.fsync(f.fileno())    # force it to the disk, then confirm
f.write("loan 101 o")                      # a write that is cut in the middle
if mode == "commit":
    f.flush()
os._exit(1)                                # killed: no goodbye, no clean-up
"""


def recover(path):
    """Read the journal and ignore a last line that was cut."""
    lines = path.read_text().split("\n")
    return [int(x.split()[1]) for x in lines if x.endswith(" ok")]


def crash():
    """Memory forgets, a file remembers, and only what was flushed counts."""
    found = {}
    with TemporaryDirectory() as folder:
        for mode in ("memory", "buffer", "commit"):
            path = Path(folder, mode)
            subprocess.run([sys.executable, "-c", WRITER, str(path), mode], check=False)
            found[mode] = recover(path)
            print(f"  {mode:7} 100 loans confirmed, {len(found[mode]):3} found after the crash")
    assert len(found["memory"]) == 0 and len(found["buffer"]) < 100
    assert found["commit"] == list(range(1, 101))
    print("  Notice: 'buffer' did call write(). The text was still in the memory of the program.")
    print("  Try: fsync only every 10th loan. How many can be lost? Predict, then run.")


# ---------------------------------------------------------------- servers

def ask(port, path):
    start = perf_counter()
    with socket.create_connection(("127.0.0.1", port), timeout=10) as s:
        s.sendall(path.encode() + b"\n")
        s.makefile().readline()
    return perf_counter() - start


def blocking_server(workers):
    """workers=1 answers one by one. More workers: a thread pool."""
    listener = socket.create_server(("127.0.0.1", 0), backlog=128)
    pool = ThreadPoolExecutor(workers)

    def handle(conn):
        with conn:
            conn.makefile().readline()
            sleep(0.03)                       # waiting for a "database"
            conn.sendall(b"ok\n")

    def accept():
        while True:
            try:
                conn, _ = listener.accept()
            except OSError:
                return
            pool.submit(handle, conn)

    Thread(target=accept, daemon=True).start()

    def stop():
        try:
            listener.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass
        listener.close()
        pool.shutdown()

    return listener.getsockname()[1], stop


def loop_server():
    """One thread. While one request waits, the others go on."""
    ready, box = deque(), {}

    async def handle(reader, writer):
        line = await reader.readline()
        if line.startswith(b"heavy"):
            end = perf_counter() + 0.25       # computing: the loop cannot do anything else
            while perf_counter() < end:
                pass
        else:
            await asyncio.sleep(0.03)         # waiting: the loop is free
        writer.write(b"ok\n")
        await writer.drain()
        writer.close()

    async def main():
        box["loop"], box["stop"] = asyncio.get_running_loop(), asyncio.Event()
        server = await asyncio.start_server(handle, "127.0.0.1", 0, backlog=128)
        ready.append(server.sockets[0].getsockname()[1])
        async with server:
            await box["stop"].wait()

    thread = Thread(target=lambda: asyncio.run(main()), daemon=True)
    thread.start()
    while not ready:
        sleep(0.005)

    def stop():
        box["loop"].call_soon_threadsafe(box["stop"].set)
        thread.join(3)

    return ready[0], stop


def servers():
    """Twenty requests at once, each waits 30 ms for others."""
    result = {}
    for name, make in (("one by one", lambda: blocking_server(1)), ("5 threads", lambda: blocking_server(5)),
                       ("20 threads", lambda: blocking_server(20)), ("event loop", loop_server)):
        port, stop = make()
        with ThreadPoolExecutor(20) as clients:
            start = perf_counter()
            list(clients.map(lambda _: ask(port, "light"), range(20)))
            result[name] = perf_counter() - start
        if name == "event loop":
            with ThreadPoolExecutor(6) as clients:
                heavy = clients.submit(ask, port, "heavy")
                sleep(0.05)
                light = list(clients.map(lambda _: ask(port, "light"), range(5)))
                heavy.result()
        stop()
        print(f"  {name:11} all 20 answered after {result[name] * 1000:5.0f} ms")
    assert result["one by one"] > 0.55 and result["one by one"] > 3 * result["20 threads"]
    assert result["event loop"] < result["5 threads"] < result["one by one"]
    print(f"  one heavy request in the loop: five light ones took up to {max(light) * 1000:.0f} ms instead of 30")
    assert max(light) > 0.1
    print("  Notice: the loop is as quick as 20 threads with one thread, until somebody computes in it.")
    print("  Try: 'await asyncio.to_thread(...)' for the heavy part. What happens to the light ones?")


# ---------------------------------------------------------------- queue

def simulate(rate, service, servers=1, jobs=60000, seed=1):
    """One shared line in front of some servers. Returns the average time inside."""
    rng, clock, free, total, skip = Random(seed), 0.0, [0.0] * servers, 0.0, jobs // 10
    for i in range(jobs):
        clock += rng.expovariate(rate)
        start = max(clock, heappop(free))
        end = start + service(rng)
        heappush(free, end)
        if i >= skip:
            total += end - clock
    return total / (jobs - skip)


def queue():
    """The knee. Work is 10 ms on average."""
    S = 0.010
    print("  busy   formula  random work   equal work   two servers, one line   (ms)")
    for rho in (0.3, 0.5, 0.8, 0.9, 0.95):
        formula = S / (1 - rho)
        jobs = 100000 if rho < 0.9 else 800000            # near the limit averages settle slowly
        a = simulate(rho / S, lambda r: r.expovariate(1 / S), jobs=jobs)
        b = simulate(rho / S, lambda r: S, jobs=jobs)
        c = simulate(2 * rho / S, lambda r: r.expovariate(1 / S), servers=2, jobs=jobs)
        print(f"  {rho:4.0%} {formula * 1000:8.1f} {a * 1000:11.1f} {b * 1000:12.1f} {c * 1000:15.1f}")
        assert abs(a - formula) / formula < 0.15 and b < a and c < a
    print("  Notice: from 80% to 95% the load grows by a fifth and the time by a factor of four.")
    print("  Try: work of 1 ms in 9 of 10 cases and 91 ms in the tenth. Same average. Predict the 80% line.")


def little():
    """Count the people inside, time every stay, compare."""
    rng, events, stays, clock = Random(3), [], [], 0.0
    for i in range(20000):
        busy = (i // 2000) % 2                       # quiet hours and wild hours
        clock += rng.expovariate(400 if busy else 60)
        stay = rng.choice([0.01, 0.02, 0.5]) * (3 if busy else 1)
        stays.append(stay)
        events += [(clock, 1), (clock + stay, -1)]
    events.sort()
    inside, area, last = 0, 0.0, 0.0
    for t, step in events:
        area += inside * (t - last)
        inside, last = inside + step, t
    L, rate, W = area / last, len(stays) / last, mean(stays)
    print(f"  counted inside on average      L = {L:.2f}")
    print(f"  rate {rate:.1f}/s x stay {W * 1000:.0f} ms       = {rate * W:.2f}")
    assert abs(L - rate * W) < 1e-6 * L + 1e-6
    print("  Notice: no assumption about the kind of load was needed. Both numbers are the same area,")
    print("  once cut into moments and once cut into people. That is the whole proof.")
    print("  Try: let every tenth person stay ten times longer. Which side changes first?")


# ---------------------------------------------------------------- fan-out

def fanout():
    """A page needs n parts. Each part is slow (500 ms) with 1% probability."""
    rng, pages = Random(5), 4000

    def part():
        return 500 if rng.random() < 0.01 else rng.uniform(5, 15)

    print("  parts   slow pages   1 - 0.99^n   with a second try after 20 ms   copies share the cause")
    for n in (1, 10, 100):
        plain = hedged = shared = tries = 0
        for _ in range(pages):
            p = h = s = 0
            for _ in range(n):
                first = part()
                p = max(p, first)
                if first > 20:
                    tries += 1
                    h = max(h, min(first, 20 + part()))
                    s = max(s, first if rng.random() < 0.8 else 20 + part())   # same sick machine behind both
                else:
                    h, s = max(h, first), max(s, first)
            plain, hedged, shared = plain + (p > 100), hedged + (h > 100), shared + (s > 100)
        want = 1 - 0.99 ** n
        print(f"  {n:5} {plain / pages:11.1%} {want:12.1%} {hedged / pages:22.1%} {shared / pages:28.1%}")
        assert abs(plain / pages - want) < 0.035 and hedged <= plain
    print(f"  extra load of the second tries: {tries / (pages * n):.1%}")
    print("  Notice: one percent more work removes almost all slow pages, if the copies are independent.")
    print("  Try: send the second try at once instead of after 20 ms. What does it cost?")


# ---------------------------------------------------------------- capacity

def plan(members, answer_kb=10, peak=5, per_server=800, limit=0.8, zones=3):
    active = members * 0.1
    avg = active * 20 / 86400
    top = avg * peak
    need = max(1, ceil(top / (per_server * limit)))
    servers = zones * ceil(need / (zones - 1))
    loans = members / 30
    disk = loans * 365 * 5 * 100 * 2 / 1e9                # 100 bytes, x2 for indexes, 5 years
    sent = active * 20 * 30 * answer_kb / 1e6             # GB in a month
    bill = servers * 150 + 2 * 600 + disk * 2 * 0.12 + sent * 0.06
    return dict(avg=avg, peak=top, servers=servers, reads=top * 6, disk=disk, sent=sent, bill=bill,
                per_1000=bill / (active * 20 * 30) * 1000)


def capacity():
    """The calculation of Units 3 and 7 as a small program."""
    print("  members     peak/s  servers  db reads/s   5 years GB   sent GB/month   dollars/month")
    for m, kb in ((3e5, 10), (1e7, 10), (1e7, 610), (1e7, 130), (5e7, 130)):
        p = plan(m, kb)
        print(f"  {m / 1e6:5.1f} M {p['peak']:9,.0f} {p['servers']:7} {p['reads']:11,.0f} {p['disk']:12,.0f}"
              f" {p['sent']:15,.0f} {p['bill']:15,.0f}   ({kb} KB)")
    big, small = plan(1e7, 610), plan(1e7, 130)
    assert big["servers"] == 3 and 1150 < big["peak"] < 1160 and 121 < big["disk"] < 123
    assert abs(big["sent"] - 366000) < 1 and big["bill"] - small["bill"] > 17000
    print(f"  Notice: smaller pictures save {big['bill'] - small['bill']:,.0f} dollars a month. All servers together cost 450.")
    print("  Try: peak=20. Which columns move, and which do not?")


# ---------------------------------------------------------------- availability

def availability():
    """Formulas against simulated minutes."""
    rng, minutes = Random(7), 400000
    u = 0.02

    def share(test):
        return sum(test() for _ in range(minutes)) / minutes

    row = share(lambda: any(rng.random() < u for _ in range(4)))
    both = share(lambda: rng.random() < u and rng.random() < u)

    def common(beta=0.1, copies=2):
        if rng.random() < beta * u:
            return True                                   # one cause, all copies
        return all(rng.random() < (1 - beta) * u for _ in range(copies))

    two, three = share(common), share(lambda: common(copies=3))
    floor = 0.1 * u
    for name, got, want in (("4 parts in a row", row, 1 - (1 - u) ** 4), ("2 copies, independent", both, u * u),
                            ("2 copies, 10% common", two, floor + (0.9 * u) ** 2), ("3 copies, 10% common", three, floor + (0.9 * u) ** 3)):
        print(f"  {name:23} down {got:8.4%}   formula {want:8.4%}   = {want * 43200:6.0f} minutes in 30 days")
        assert abs(got - want) < 0.0015
    assert two > 3 * both
    print("  Notice: the third copy hardly helps. The common cause is the floor.")
    print("  Try: beta=0.01 with two copies, and compare with three copies at beta=0.1.")


# ---------------------------------------------------------------- USL

def usl_curve(n, one, alpha, beta):
    return one * n / (1 + alpha * (n - 1) + beta * n * (n - 1))


def fit(points):
    """n/C - 1 divided by (n - 1) is alpha + beta * n: a straight line. Least squares by hand."""
    one = dict(points)[1]
    xy = [(n, (n * one / c - 1) / (n - 1)) for n, c in points if n > 1]
    mx, my = mean(x for x, _ in xy), mean(y for _, y in xy)
    beta = sum((x - mx) * (y - my) for x, y in xy) / sum((x - mx) ** 2 for x, _ in xy)
    return my - beta * mx, beta


def usl():
    """Measure up to 16 machines, predict 64."""
    rng, alpha, beta = Random(11), 0.03, 0.001
    points = [(n, usl_curve(n, 1000, alpha, beta) * (1 if n == 1 else rng.uniform(0.99, 1.01))) for n in (1, 2, 4, 8, 16)]
    a, b = fit(points)
    top = sqrt((1 - a) / b)
    print("  measured:", ", ".join(f"{n} -> {c:,.0f}/s" for n, c in points))
    print(f"  fit: alpha {a:.3f}, beta {b:.4f}, so the best size is about {top:.0f} machines")
    for n in (16, 31, 64):
        print(f"  {n:3} machines: straight line {n * 1000:6,}/s   Amdahl {usl_curve(n, 1000, alpha, 0):6,.0f}/s   USL {usl_curve(n, 1000, a, b):6,.0f}/s")
    assert 22 < top < 45 and usl_curve(64, 1000, alpha, beta) < usl_curve(31, 1000, alpha, beta)
    print("  Notice: 64 machines do less than 31. Nothing in the first four measurements shouts it.")
    print("  Try: beta=0. How does the best size change, and what does that mean for a real system?")


# ---------------------------------------------------------------- retry

def run_retry(users, retries, help_at=None, steps=600):
    """Capacity 100 per second, steps of 0.1 s. For 4 seconds only 30 per second."""
    line, waiting, good = deque(), deque(), []
    for t in range(steps):
        capacity = 3.0 if 40 <= t < 80 else 10.0
        blocked = help_at is not None and help_at <= t < help_at + 50
        if t == help_at:
            line.clear()                                  # throw the old work away
        new = [] if blocked else [[t, users / 10, 0]]
        while waiting and t - waiting[0][0] >= 10:        # no answer for 1 second
            job = waiting.popleft()
            if job[1] > 1e-9 and job[2] < retries and not blocked:
                new.append([t, job[1], job[2] + 1])
        line.extend(new)
        waiting.extend(new)
        done = 0.0
        while capacity > 1e-9 and line:
            job = line[0]
            part = min(capacity, job[1])
            job[1] -= part
            capacity -= part
            done += part if t - job[0] <= 10 else 0       # a late answer helps nobody
            if job[1] <= 1e-9:
                line.popleft()
        good.append(done * 10)
    return good


def retry():
    """Metastable failure: the trigger ends after 4 seconds."""
    for name, args in (("70 users/s, no repeats", (70, 0)), ("70 users/s, 3 repeats", (70, 3)),
                       ("20 users/s, 3 repeats", (20, 3)), ("70/s, 3 repeats, help at 30 s", (70, 3, 300))):
        good = run_retry(*args)
        print(f"  {name:31} useful answers/s: before {good[30]:3.0f}   in trouble {good[70]:3.0f}   at 25 s {good[250]:3.0f}   at 60 s {good[-1]:3.0f}")
    assert run_retry(70, 0)[-1] > 69 and run_retry(70, 3)[-1] < 1
    assert run_retry(20, 3)[-1] > 19 and run_retry(70, 3, 300)[-1] > 69
    print("  Notice: safe load = 100 / (1 + 3) = 25 users/s. Between 25 and 100 one bad moment is enough.")
    print("  Try: help that only blocks users for 5 s but keeps the old line. Is it enough?")


# ---------------------------------------------------------------- repository

class MemoryLoans:
    def __init__(self):
        self.open = {}

    def count_open(self, member):
        return sum(m == member for m in self.open.values())

    def add(self, copy, member):
        if copy in self.open:
            return False
        self.open[copy] = member
        return True

    def close(self, copy):
        self.open.pop(copy, None)


class SqlLoans:
    def __init__(self):
        self.db = sqlite3.connect(":memory:", isolation_level=None)
        self.db.execute("CREATE TABLE loans(id INTEGER PRIMARY KEY, copy, member, ended DEFAULT 0)")
        self.db.execute("CREATE UNIQUE INDEX one_open ON loans(copy) WHERE ended = 0")   # the database guards the rule

    def count_open(self, member):
        return self.db.execute("SELECT count(*) FROM loans WHERE member = ? AND ended = 0", (member,)).fetchone()[0]

    def add(self, copy, member):
        try:
            self.db.execute("INSERT INTO loans(copy, member) VALUES (?, ?)", (copy, member))
            return True
        except sqlite3.IntegrityError:
            return False

    def close(self, copy):
        self.db.execute("UPDATE loans SET ended = 1 WHERE copy = ? AND ended = 0", (copy,))


def borrow(loans, copy, member, limit=8):
    """The rule. It does not know which storage it talks to."""
    if loans.count_open(member) >= limit:
        return "limit reached"
    return "yours" if loans.add(copy, member) else "just taken"


def contract(loans):
    """The same tests for every storage. A new storage must pass them too."""
    assert borrow(loans, "emma-1", "ana") == "yours"
    assert borrow(loans, "emma-1", "ben") == "just taken"
    for i in range(7):
        assert borrow(loans, f"book-{i}", "ana") == "yours"
    assert borrow(loans, "one-more", "ana") == "limit reached"
    loans.close("emma-1")
    assert borrow(loans, "emma-1", "ben") == "yours"
    return 11


def repository():
    """One rule, two storages."""
    for make in (MemoryLoans, SqlLoans):
        start = perf_counter()
        for _ in range(50):
            calls = contract(make())
        print(f"  {make.__name__:12} passes all {calls} calls, {(perf_counter() - start) / 50 * 1e6:7.0f} microseconds for each run")
    loans = SqlLoans()
    for i in range(7):
        loans.add(f"b{i}", "ana")
    a, b = loans.count_open("ana"), loans.count_open("ana")    # two requests look at the same moment
    for seen, copy in ((a, "x"), (b, "y")):
        if seen < 8:
            loans.add(copy, "ana")
    print(f"  two requests at the same moment: Ana now has {loans.count_open('ana')} loans with a limit of 8")
    assert loans.count_open("ana") == 9
    print("  Notice: the unique index protects one copy. The limit of 8 needs a lock or a conditional counter.")
    print("  Try: add a counter table and 'UPDATE ... SET open = open + 1 WHERE member = ? AND open < 8'.")


# ---------------------------------------------------------------- atomic

ATOMIC = """
import os, sqlite3, sys
db = sqlite3.connect(sys.argv[1], isolation_level=None)
if sys.argv[2] == "together":
    db.execute("BEGIN")
db.execute("INSERT INTO loans VALUES ('emma-1', 'ana')")
if sys.argv[3] == "crash":
    os._exit(1)                                       # killed between the two writes
db.execute("INSERT INTO outbox(text, sent) VALUES ('mail to ana', 0)")
if sys.argv[2] == "together":
    db.execute("COMMIT")
"""


def atomic():
    """Loan and mail wish: separately, or in one transaction."""
    with TemporaryDirectory() as folder:
        for mode, end in (("separate", "crash"), ("together", "crash"), ("together", "finish")):
            path = str(Path(folder, mode + end))
            db = sqlite3.connect(path, isolation_level=None)
            db.execute("CREATE TABLE loans(copy, member)")
            db.execute("CREATE TABLE outbox(id INTEGER PRIMARY KEY, text, sent)")
            subprocess.run([sys.executable, "-c", ATOMIC, path, mode, end], check=False)
            count = tuple(db.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("loans", "outbox"))
            print(f"  {mode:9} {end:7} loans {count[0]}, open mails {count[1]}", "  <- a loan without a mail" if count == (1, 0) else "")
            assert count == {"separatecrash": (1, 0), "togethercrash": (0, 0), "togetherfinish": (1, 1)}[mode + end]
        mails = []
        for attempt in ("sends, then dies", "sends, then ticks off"):
            for note, text in db.execute("SELECT id, text FROM outbox WHERE sent = 0").fetchall():
                mails.append((note, text))
                if attempt.endswith("off"):
                    db.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (note,))
            print(f"  worker {attempt:22} mails sent so far: {len(mails)}")
        db.close()
    assert len(mails) == 2 and len(set(mails)) == 1
    print("  Notice: never lost, but sent twice. The receiver can drop repeats, because the note has a number.")
    print("  Try: tick off before sending. Which mistake do you get instead?")


SECTIONS = {f.__name__: f for f in (crash, servers, queue, little, fanout, capacity, availability, usl, retry, repository, atomic)}

if __name__ == "__main__":
    if len(sys.argv) == 1:
        for title, run in SECTIONS.items():
            print(f"\n== {title}: {run.__doc__.splitlines()[0]}")
            run()
        print("\nAll sections finished, all claims checked.")
    elif len(sys.argv) == 2 and sys.argv[1] in SECTIONS:
        SECTIONS[sys.argv[1]]()
    else:
        raise SystemExit(__doc__)
