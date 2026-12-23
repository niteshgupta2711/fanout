#!/usr/bin/env python3
"""Lab for the workbook "APIs, Services and Protocols". Standard library only, Python 3.9 or newer.

    python3 lab.py            run all sections (about 10 seconds)
    python3 lab.py keys       run one section

Sections
    http      a small HTTP server and client on a raw socket, with bytes arriving one at a time
    pages     page numbers against cursors while new rows arrive
    proto     write and read Protocol Buffers bytes, unknown fields, a reused field number
    webhook   signatures, forgeries, replays, repeats
    keys      idempotency keys: two tries at the same moment, and a crash after every line
    storm     1,000 clients come back, and three layers that all retry
    breaker   a circuit breaker with a clock you control
    balance   random, best of two, and best of all with an old report
    ring      a consistent hash ring: who has to move
    dead      a busy server that answers only people who have left
    hedge     a second request cuts the slow tail
    meta      an outage that goes on after its cause is gone

Nothing leaves this machine. The only network traffic goes to 127.0.0.1. Files live in a temporary folder.
"""
import hashlib
import hmac
import json
import math
import os
import random
import socket
import sqlite3
import sys
import tempfile
import threading
import time
from bisect import bisect_left
from collections import Counter, deque


# ---------------------------------------------------------------- http
def read_message(sock, buf):
    """Read one HTTP message. TCP gives a stream of bytes, so WE must find where a message ends."""
    while b"\r\n\r\n" not in buf:                     # 1. the headers end with an empty line
        more = sock.recv(4096)
        if not more:
            return None, None, buf
        buf += more
    head, buf = buf.split(b"\r\n\r\n", 1)
    lines = head.decode().split("\r\n")
    headers = {k.lower(): v.strip() for k, v in (x.split(":", 1) for x in lines[1:])}
    need = int(headers.get("content-length", 0))      # 2. the body has exactly this many bytes
    while len(buf) < need:
        more = sock.recv(4096)
        if not more:
            raise ConnectionError("connection closed inside a body")
        buf += more
    return lines[0], buf[:need], buf[need:]           # 3. what is left belongs to the next message


def http():
    books, opened = {}, []

    def serve(server):
        while True:
            try:
                conn, _ = server.accept()
            except OSError:
                return
            opened.append(1)
            with conn:
                buf = b""
                while True:                           # keep-alive: many requests on one connection
                    first, body, buf = read_message(conn, buf)
                    if first is None:
                        break
                    method, path, _ = first.split(" ")
                    if method == "PUT":
                        status = "200 OK" if path in books else "201 Created"
                        books[path] = json.loads(body)
                        out = books[path]
                    elif path in books:
                        status, out = "200 OK", books[path]
                    else:
                        status, out = "404 Not Found", {"code": "book_not_found"}
                    data = json.dumps(out).encode()
                    conn.sendall(f"HTTP/1.1 {status}\r\nContent-Type: application/json\r\n"
                                 f"Content-Length: {len(data)}\r\n\r\n".encode() + data)

    server = socket.create_server(("127.0.0.1", 0))
    threading.Thread(target=serve, args=(server,), daemon=True).start()
    c = socket.create_connection(server.getsockname(), timeout=5)
    c.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)

    body = json.dumps({"title": "Emma"}).encode()
    put = f"PUT /books/7 HTTP/1.1\r\nHost: lab\r\nContent-Length: {len(body)}\r\n\r\n".encode() + body
    get = b"GET /books/7 HTTP/1.1\r\nHost: lab\r\n\r\n"
    missing = b"GET /books/8 HTTP/1.1\r\nHost: lab\r\n\r\n"

    for i in range(len(put)):                         # one byte at a time
        c.sendall(put[i:i + 1])
    first, data, rest = read_message(c, b"")
    print(f"  PUT sent in {len(put)} pieces of one byte  -> {first}")
    assert "201" in first
    c.sendall(get + missing)                          # two requests in one piece
    a, da, rest = read_message(c, rest)
    b, db, rest = read_message(c, rest)
    print(f"  two GETs sent in one piece       -> {a} {da.decode()}  |  {b} {db.decode()}")
    assert "200" in a and "404" in b and rest == b"" and len(opened) == 1
    c.close()
    server.close()
    print("  Notice: the pieces on the wire say nothing about messages. Only Content-Length does.")
    print("  Three requests used one connection.")
    print("  Try: send a Content-Length that is 5 too large. Who waits for whom, and until when?")


# ---------------------------------------------------------------- pages
def pages():
    def fresh():
        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE loans (id INTEGER PRIMARY KEY, day INTEGER, title TEXT)")
        db.execute("CREATE INDEX by_day ON loans (day, id)")
        db.executemany("INSERT INTO loans VALUES (?,?,?)", [(i, i // 3, f"book {i}") for i in range(1, 31)])
        return db

    def reader(db, cursor_mode):
        seen, page, cur = [], 0, (10 ** 9, 10 ** 9)
        while True:
            if cursor_mode:
                rows = db.execute("SELECT id, day FROM loans WHERE (day, id) < (?, ?) "
                                  "ORDER BY day DESC, id DESC LIMIT 10", cur).fetchall()
            else:
                rows = db.execute("SELECT id, day FROM loans ORDER BY day DESC, id DESC LIMIT 10 OFFSET ?",
                                  (10 * page,)).fetchall()
            if not rows:
                return seen
            seen += [r[0] for r in rows]
            cur, page = (rows[-1][1], rows[-1][0]), page + 1
            if page == 1:                             # while the user reads page 1 ...
                db.executemany("INSERT INTO loans VALUES (?,?,?)", [(100 + k, 99, "new") for k in range(3)])
            if page == 2:
                db.execute("DELETE FROM loans WHERE id IN (30, 29, 28, 27, 26)")

    for name, mode in (("OFFSET", False), ("cursor", True)):
        seen = reader(fresh(), mode)
        twice = sorted(i for i, n in Counter(seen).items() if n > 1)
        lost = sorted(set(range(1, 26)) - set(seen))
        print(f"  {name}: shown twice {twice or 'nothing'}, never shown {lost or 'nothing'}")
        assert (twice == [] and lost == []) if mode else (twice and lost)

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, x TEXT)")
    db.executemany("INSERT INTO t VALUES (?, 'some text')", ((i,) for i in range(300_000)))

    def clock(sql, arg):
        t = time.perf_counter()
        for _ in range(5):
            db.execute(sql, (arg,)).fetchall()
        return (time.perf_counter() - t) / 5 * 1000

    off = clock("SELECT * FROM t ORDER BY id LIMIT 20 OFFSET ?", 290_000)
    cur = clock("SELECT * FROM t WHERE id > ? ORDER BY id LIMIT 20", 290_000)
    print(f"  a deep page of 20 rows: OFFSET {off:.2f} ms, cursor {cur:.3f} ms ({off / cur:.0f} times faster)")
    assert off > cur
    print("  Notice: a page number counts rows from the top, and the top moves. A cursor names a place.")
    print("  Try: sort by day only, without id. Which rows get lost when many have the same day?")


# ---------------------------------------------------------------- proto
def varint(n):
    n &= (1 << 64) - 1                                # negative numbers become huge 64-bit numbers
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)


def read_varint(b, i):
    n = shift = 0
    while True:
        n |= (b[i] & 127) << shift
        shift += 7
        i += 1
        if b[i - 1] < 128:
            return n, i


def field(number, value):
    if isinstance(value, int):
        return varint(number << 3) + varint(value)
    data = value.encode() if isinstance(value, str) else value
    return varint(number << 3 | 2) + varint(len(data)) + data


def parse(b):
    """Return [(field number, kind, value, raw bytes)]. It needs no schema to find the borders."""
    out, i = [], 0
    while i < len(b):
        start = i
        key, i = read_varint(b, i)
        kind = key & 7
        if kind == 0:
            value, i = read_varint(b, i)
        else:
            size = {1: 8, 5: 4}.get(kind)
            if kind == 2:
                size, i = read_varint(b, i)
            value, i = b[i:i + size], i + size
        out.append((key >> 3, kind, value, b[start:i]))
    return out


def proto():
    cake = field(1, 7) + field(2, "Opera") + field(3, 800)
    text = json.dumps({"id": 7, "name": "Opera", "grams": 800}, separators=(",", ":"))
    print(f"  {cake.hex(' ')}   {len(cake)} bytes, as JSON {len(text)}")
    assert cake == bytes.fromhex("080712054f7065726118a006") and len(text) == 35
    print(f"  varint sizes: 127 -> {len(varint(127))}, 128 -> {len(varint(128))}, -1 -> {len(varint(-1))} bytes")
    assert (len(varint(127)), len(varint(128)), len(varint(-1))) == (1, 2, 10)

    old_schema = {1: "id", 2: "name", 3: "grams"}

    def old_reader(b):
        known = {n: 0 if t in ("id", "grams") else "" for n, t in old_schema.items()}
        kept = b""
        for n, kind, value, raw in parse(b):
            if n in old_schema:
                known[n] = value.decode() if kind == 2 else value
            else:
                kept += raw
        return {old_schema[n]: v for n, v in known.items()}, kept

    new = field(1, 7) + field(2, "Opera") + field(3, 800) + field(7, "nuts")
    msg, kept = old_reader(new)
    print(f"  old reader, new field 7: {msg}, keeps {len(kept)} unknown bytes")
    msg["name"] = "Opera XL"
    again = field(1, msg["id"]) + field(2, msg["name"]) + field(3, msg["grams"]) + kept
    assert (7, 2, b"nuts") in [p[:3] for p in parse(again)]
    print("  after its round trip the field “nuts” is still there")

    reused = field(1, 7) + field(2, "Opera") + field(3, 2450)      # 3 now means price_cents
    msg, _ = old_reader(reused)
    print(f"  number 3 used again for the price 24.50: the old reader says {msg['grams']} grams. No error.")
    assert msg["grams"] == 2450
    print("  Try: drop `kept` in the round trip, as a careless service would. Who notices?")


# ---------------------------------------------------------------- webhook
def webhook():
    secret, now = b"a-secret-for-one-address", [1_800_000_000]

    def sign(msg_id, ts, body, key=secret):
        return hmac.new(key, f"{msg_id}.{ts}.".encode() + body, hashlib.sha256).hexdigest()

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE inbox (id TEXT PRIMARY KEY, body BLOB)")

    def receive(headers, body):
        good = sign(headers["id"], headers["ts"], body)
        if not hmac.compare_digest(good, headers["sig"]):
            return 401, "wrong signature"
        if abs(now[0] - headers["ts"]) > 300:
            return 401, "too old"
        done = db.execute("INSERT OR IGNORE INTO inbox VALUES (?, ?)", (headers["id"], body)).rowcount
        db.commit()
        return 200, "stored" if done else "known already"

    body = b'{"type": "paid", "order": 7}'
    h = {"id": "evt_9", "ts": now[0], "sig": sign("evt_9", now[0], body)}
    cases = [("a good delivery", h, body),
             ("the same again", h, body),
             ("body changed by a stranger", h, body.replace(b"7", b"8")),
             ("a new time on an old signature", {**h, "ts": h["ts"] + 5}, body)]
    got = []
    for name, hd, bd in cases:
        got.append(receive(hd, bd))
        print(f"  {name:32} -> {got[-1][0]} {got[-1][1]}")
    now[0] += 3600
    got.append(receive(h, body))
    print(f"  {'the original, one hour later':32} -> {got[-1][0]} {got[-1][1]}")
    assert [g[0] for g in got] == [200, 200, 401, 401, 401]
    assert db.execute("SELECT count(*) FROM inbox").fetchone()[0] == 1

    rewritten = json.dumps(json.loads(body), separators=(",", ":")).encode()
    print(f"  parsed and written again, same meaning  -> signature equal: "
          f"{sign('evt_9', h['ts'], rewritten) == h['sig']}  (check the raw bytes!)")
    assert sign("evt_9", h["ts"], rewritten) != h["sig"]
    print("  Try: sign only the body. Then replay an old message with a fresh time and watch it pass.")


# ---------------------------------------------------------------- keys
class Crash(Exception):
    pass


class Bank:
    """A partner that recognises a repeated reference."""

    def __init__(self):
        self.charges, self.calls, self.lock = {}, 0, threading.Lock()

    def charge(self, reference, cents):
        with self.lock:
            self.calls += 1
            self.charges.setdefault(reference, cents)
        return "ok"


def keys():
    with tempfile.TemporaryDirectory() as folder:
        def connect(name):
            db = sqlite3.connect(os.path.join(folder, name), timeout=10, isolation_level=None)
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("CREATE TABLE IF NOT EXISTS keys (account INT, key TEXT, hash TEXT, state TEXT, answer TEXT,"
                       " PRIMARY KEY (account, key))")
            db.execute("CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY, purchase TEXT UNIQUE)")
            return db

        # 1. two tries at the same moment
        def race(name, handler):
            connect(name).close()
            charged, answers, gate = [], [], threading.Barrier(2)

            def one():
                db = connect(name)
                gate.wait()
                answers.append(handler(db, gate, charged))
                db.close()
            ts = [threading.Thread(target=one) for _ in range(2)]
            [t.start() for t in ts]
            [t.join() for t in ts]
            return len(charged), sorted(answers)

        def look_first(db, gate, charged):
            found = db.execute("SELECT 1 FROM keys WHERE account=88 AND key='K7'").fetchone()
            gate.wait()                               # both have looked, nobody has written
            if found:
                return "saved answer"
            charged.append(40)
            db.execute("INSERT OR REPLACE INTO keys VALUES (88,'K7','h','done','ticket')")
            return "201 ticket"

        def write_first(db, gate, charged):
            won = db.execute("INSERT OR IGNORE INTO keys VALUES (88,'K7','h','started',NULL)").rowcount
            gate.wait()
            if not won:
                return "409 in progress"
            charged.append(40)
            db.execute("UPDATE keys SET state='done', answer='ticket' WHERE account=88 AND key='K7'")
            return "201 ticket"

        a, b = race("look.db", look_first), race("write.db", write_first)
        print(f"  look, then write : {a[0]} charges, answers {a[1]}")
        print(f"  write first      : {b[0]} charge,  answers {b[1]}")
        assert a[0] == 2 and b == (1, ["201 ticket", "409 in progress"])

        # 2. a crash after every line
        def buy(db, bank, crash_at=None):
            def line(n):
                if crash_at == n:
                    raise Crash
            row = db.execute("SELECT hash, state, answer FROM keys WHERE account=88 AND key='K7'").fetchone()
            if row and row[0] != "40":
                return "422 key used for something else"
            if row and row[1] == "done":
                return row[2]
            line(0)
            db.execute("INSERT OR IGNORE INTO keys VALUES (88,'K7','40','started',NULL)")
            line(1)
            bank.charge("K7", 4000)
            line(2)
            db.execute("BEGIN IMMEDIATE")
            db.execute("INSERT INTO tickets (purchase) VALUES ('K7')")
            db.execute("UPDATE keys SET state='done', answer='201 ticket' WHERE account=88 AND key='K7'")
            db.execute("COMMIT")
            line(3)
            return "201 ticket"

        for n in range(4):
            db, bank = connect(f"crash{n}.db"), Bank()
            try:
                buy(db, bank, crash_at=n)
            except Crash:
                pass
            state = (db.execute("SELECT state FROM keys").fetchone() or ["nothing stored"])[0]
            answer = buy(db, bank)                    # the next try, or a clean-up job
            tickets = db.execute("SELECT count(*) FROM tickets").fetchone()[0]
            print(f"  crash after line {n}: found “{state}”, then {answer}; "
                  f"charges {len(bank.charges)}, tickets {tickets}, bank asked {bank.calls} x")
            assert (answer, len(bank.charges), tickets) == ("201 ticket", 1, 1)
            db.close()
    print("  Notice: after line 2 the bank is asked twice and charges once. The reference does that.")
    print("  Try: let Bank ignore the reference. At which crash does the customer pay twice?")


# ---------------------------------------------------------------- storm
def storm():
    def crowd(rule, outage=3.0, capacity=120, step=0.25, clients=1000):
        r, due, t, tries, waves = random.Random(1), {0: [0] * clients}, 0, 0, []
        while due:
            now = due.pop(t, [])
            tries += len(now)
            waves.append(len(now))
            room = capacity if t * step >= outage else 0
            for n in now[room:]:
                cap = min(8.0, 0.5 * 2 ** n)
                wait = {"fixed 1 s": 1.0, "backoff": cap, "full jitter": r.random() * cap}[rule]
                due.setdefault(t + max(1, round(wait / step)), []).append(n + 1)
            t += 1
        return tries, max(waves[int(outage / step):]), t * step

    res = {rule: crowd(rule) for rule in ("fixed 1 s", "backoff", "full jitter")}
    for rule, (tries, peak, end) in res.items():
        print(f"  {rule:12} {tries:6} tries, highest wave after the outage {peak:5}, all served after {end:5.1f} s")
    assert res["full jitter"][1] < res["backoff"][1] / 3

    def layers(n, tries, budget=None):
        calls = [0]
        seen, spent = [0] * n, [0] * n

        def call(level):
            if level == n:
                calls[0] += 1
                return False                          # the database is down
            seen[level] += 1
            for k in range(tries):
                if k and budget is not None:
                    if spent[level] + 1 > budget * seen[level]:
                        return False
                    spent[level] += 1
                if call(level + 1):
                    return True
            return False
        for _ in range(1000):
            call(0)
        return calls[0] / 1000

    a, b = layers(3, 3), layers(3, 3, budget=0.1)
    print(f"  3 layers with 3 tries: {a:.0f} database calls per user request, with a 10% budget {b:.2f}")
    assert a == 27 and b < 1.34
    print("  Notice: backoff alone keeps the wave together. Only chance pulls it apart.")
    print("  Try: 5 layers. Then give a budget to the lowest layer only.")


# ---------------------------------------------------------------- breaker
class Breaker:
    def __init__(self, clock, limit=5, pause=6):
        self.clock, self.limit, self.pause = clock, limit, pause
        self.state, self.failures, self.until = "closed", 0, 0

    def call(self, work):
        if self.state == "open":
            if self.clock() < self.until:
                return "refused"
            self.state = "half-open"
        try:
            result = work()
        except TimeoutError:
            self.failures += 1
            if self.state == "half-open" or self.failures >= self.limit:
                self.state, self.until = "open", self.clock() + self.pause
            return "failed"
        self.state, self.failures = "closed", 0
        return result


def breaker():
    now = [0.0]
    b = Breaker(lambda: now[0])

    def partner():
        if 5 <= now[0] < 19:
            raise TimeoutError
        return "ok"

    count, line, last = Counter(), [], None
    for tick in range(300):                           # 10 calls per second for 30 seconds
        now[0] = tick / 10
        count[b.call(partner)] += 1
        if b.state != last:
            line.append(f"{now[0]:.1f} s {b.state}")
            last = b.state
    print("  " + ", ".join(line))
    print(f"  {dict(count)}; without a breaker 140 calls would have waited for a timeout")
    assert count["failed"] <= 8 and b.state == "closed" and count["refused"] > 130
    print("  Notice: the partner was healthy at 19 s, and the breaker saw it only at its next test.")
    print("  Try: pause=2 and pause=15. What do you win, what do you lose?")


# ---------------------------------------------------------------- balance
def balance():
    r = random.Random(7)
    n = 20_000
    for d in (1, 2, 3):
        bins = [0] * n
        for _ in range(n):
            bins[min((r.randrange(n) for _ in range(d)), key=bins.__getitem__)] += 1
        print(f"  {n:,} requests on {n:,} servers, best of {d}: the fullest has {max(bins)}")
        if d == 1:
            one = max(bins)
        elif d == 2:
            assert max(bins) <= 4 < one

    def queues(d, load=0.9, servers=300, steps=240_000):
        """Random arrivals and random work times, one event at a time."""
        q, busy, sums, seen = [0] * servers, 0, Counter(), 0
        for s in range(steps):
            if r.random() < load / (1 + load):
                q[min((r.randrange(servers) for _ in range(d)), key=q.__getitem__)] += 1
            else:
                j = r.randrange(servers)
                if q[j]:
                    q[j] -= 1
            if s > steps // 2 and s % 400 == 0:
                seen += servers
                for x in q:
                    for k in range(1, min(x, 6) + 1):
                        sums[k] += 1
        return [sums[k] / seen for k in range(1, 7)]

    two = queues(2)
    print("  load 0.9, share of servers with at least k requests, best of two:")
    print("    k         " + "".join(f"{k:8}" for k in range(1, 7)))
    print("    measured  " + "".join(f"{x:8.3f}" for x in two))
    print("    formula   " + "".join(f"{0.9 ** (2 ** k - 1):8.3f}" for k in range(1, 7)))
    print("    one choice" + "".join(f"{0.9 ** k:8.3f}" for k in range(1, 7)))
    assert abs(two[2] - 0.9 ** 7) < 0.06

    def herd(rule, age, servers=20):
        rr = random.Random(21)
        q, seen, worst = [0] * servers, [0] * servers, []
        for t in range(600):
            if t % age == 0:
                seen = q[:]
            for _ in range(sum(rr.random() < 0.9 for _ in range(servers))):
                if rule == "all":
                    low = min(seen)
                    j = rr.choice([k for k in range(servers) if seen[k] == low])
                else:
                    j = min(rr.randrange(servers), rr.randrange(servers), key=seen.__getitem__)
                q[j] += 1
            worst.append(max(q))
            q = [max(0, x - 1) for x in q]
        return sum(worst[100:]) / 500

    for age in (1, 8):
        a, b = herd("all", age), herd("two", age)
        print(f"  report {age} tick(s) old: longest line with “shortest of all” {a:5.1f}, with “best of two” {b:4.1f}")
    assert a > 2 * b
    print("  Try: age 20. Then compare with one random choice.")


# ---------------------------------------------------------------- ring
def ring():
    def h(x):
        return int.from_bytes(hashlib.sha256(str(x).encode()).digest()[:8], "big")

    def build(servers, points):
        return sorted((h(f"{s}#{i}"), s) for s in servers for i in range(points))

    def owner(rg, spots, key):
        return rg[bisect_left(spots, h(key)) % len(rg)][1]

    games, servers = [f"game{i}" for i in range(20_000)], [f"s{i}" for i in range(10)]
    for points in (1, 10, 150):
        full = build(servers, points)
        spots = [p for p, _ in full]
        before = {g: owner(full, spots, g) for g in games}
        less = build([s for s in servers if s != "s3"], points)
        spots = [p for p, _ in less]
        after = {g: owner(less, spots, g) for g in games}
        load = Counter(before.values())
        moved = [g for g in games if before[g] != after[g]]
        heirs = len({after[g] for g in moved})
        assert all(before[g] == "s3" for g in moved)  # only the keys of the lost server move
        print(f"  {points:3} points per server: fullest {max(load.values()) / 2000:.2f} x fair share, "
              f"{100 * len(moved) / len(games):4.1f}% move, to {heirs} heir(s)")
    mod = sum(h(g) % 10 != h(g) % 9 for g in games) / len(games)
    print(f"  hash mod number: {100 * mod:.1f}% move")
    assert heirs == 9 and 0.88 < mod < 0.92
    print("  Try: give one server twice as many points. What share does it get?")


# ---------------------------------------------------------------- dead
def dead():
    def run(rule, capacity=100, normal=90, burst=200, length=15, patience=5.0):
        q, useful, by_second = deque(), 0, []
        for t in range(180):
            good = 0
            for part in range(10):
                now = t + part / 10
                q.extend([now] * ((burst if 10 <= t < 10 + length else normal) // 10))
                room = capacity // 10
                while room and q:
                    born = q.pop() if rule == "newest first" else q.popleft()
                    alive = now - born <= patience
                    if rule != "oldest first" and not alive:
                        continue                      # throwing away costs almost nothing
                    room -= 1
                    good += alive
            by_second.append(good)
        return sum(by_second), sum(1 for x in by_second[25:] if x < 50)

    res = {}
    for rule in ("oldest first", "oldest first, drop expired", "newest first"):
        res[rule] = run(rule)
        print(f"  {rule:28} {res[rule][0]:6} useful answers, {res[rule][1]:3} bad seconds after the burst")
    assert res["oldest first"][1] > 90 and res["newest first"][1] == 0
    print("  Notice: in the first line the server worked all the time. It answered people who had left.")
    print("  Try: patience=20 in the first rule. And length=5.")


# ---------------------------------------------------------------- hedge
def hedge():
    r = random.Random(3)

    def one():
        return 15 + r.expovariate(1 / 10) if r.random() > 0.03 else 100 + r.expovariate(1 / 250)

    def pct(xs, p):
        return sorted(xs)[int(p * len(xs))]

    n = 100_000
    plain = [one() for _ in range(n)]
    print(f"  one request     : p50 {pct(plain, .5):4.0f}  p99 {pct(plain, .99):4.0f}  p99.9 {pct(plain, .999):4.0f} ms")
    for wait in (20, 60, 150):
        extra, times = 0, []
        for _ in range(n):
            a = one()
            if a > wait:
                extra += 1
                a = min(a, wait + one())
            times.append(a)
        print(f"  second after {wait:3} : p50 {pct(times, .5):4.0f}  p99 {pct(times, .99):4.0f}  "
              f"p99.9 {pct(times, .999):4.0f} ms, {100 * extra / n:4.1f}% more requests")
        if wait == 60:
            assert pct(times, .999) < pct(plain, .999) / 4 and extra / n < 0.05
    slow = sum(max(one() for _ in range(50)) > 100 for _ in range(4000)) / 4000
    print(f"  a page with 50 parts is slow in {100 * slow:.0f}% of the cases (formula {100 * (1 - .97 ** 50):.0f}%)")
    print("  Try: make the second request slow whenever the first one was. What is left of the gain?")


# ---------------------------------------------------------------- meta
def meta():
    def run(normal, extra, tries=3, budget=None, shed=False, capacity=1000):
        waiting, out = [0.0] * tries, []
        for t in range(120):
            fresh = normal + (extra if 20 <= t < 30 else 0)
            if shed and 60 <= t < 75:
                fresh *= 0.4
            again, cut = sum(waiting[1:]), 1.0
            if budget is not None and again > budget * fresh:
                cut = budget * fresh / again
            total = fresh + again * cut
            good = total if total <= capacity else capacity ** 2 / total
            fail = 1 - good / total
            attempts = [fresh] + [x * cut for x in waiting[1:]]
            waiting = [0.0] + [x * fail for x in attempts[:tries - 1]]
            out.append((total, good))
        return out[-1]

    for name, args in (("850/s, peak of 100 more", dict(normal=850, extra=100)),
                       ("850/s, peak of 600 more", dict(normal=850, extra=600)),
                       ("the same with a 10% retry budget", dict(normal=850, extra=600, budget=0.1)),
                       ("the same, load cut for 15 s", dict(normal=850, extra=600, shed=True)),
                       ("700/s, peak of 1,500 more", dict(normal=700, extra=1500))):
        total, good = run(**args)
        print(f"  {name:34} 90 s later: {total:5.0f} requests/s arrive, {good:4.0f} good answers/s")
    assert run(850, 600)[1] < 600 and run(850, 600, budget=0.1)[1] == 850 and run(700, 1500)[1] == 700
    low = next(x for x in range(500, 1000) if run(x, 1500)[1] < x - 1)
    top = max(sum(f ** k for k in range(3)) * math.sqrt(1 - f) for f in (i / 1000 for i in range(1000)))
    print(f"  the bad state exists from {low} requests/s on (formula {1000 / top:.0f})")
    assert abs(low - 1000 / top) < 5
    print("  Notice: 850 is below the capacity of 1,000. Before the peak it worked, afterwards it does not.")
    print("  Try: tries=2. Where does the dangerous zone begin now?")


SECTIONS = {f.__name__: f for f in (http, pages, proto, webhook, keys, storm, breaker, balance, ring, dead, hedge, meta)}

if __name__ == "__main__":
    if len(sys.argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
        print("\nAll sections finished.")
    elif len(sys.argv) == 2 and sys.argv[1] in SECTIONS:
        SECTIONS[sys.argv[1]]()
    else:
        raise SystemExit(__doc__)
