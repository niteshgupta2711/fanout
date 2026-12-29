"""Workbook 11 lab: open lines, social facts and feeds in small pieces.

    python3 lab.py            every section
    python3 lab.py wire       a real WebSocket on your own machine, byte by byte
    python3 lab.py storm      100,000 phones come back: four rules compared
    python3 lab.py roll       a rolling restart, and why the last server is empty
    python3 lab.py snapshot   state plus changes: load first, or listen first?
    python3 lab.py follow     unfollow, follow, unfollow in all orders on two shards
    python3 lab.py drift      a counter that is counted twice or not at all
    python3 lab.py tags       which hashtags does Python find, and which are equal?
    python3 lab.py merge      one page from eight sorted lists
    python3 lab.py photo      a name on a face through margins, turns and cuts
    python3 lab.py feed       three kinds of feed against a slow and obvious one
    python3 lab.py limit      from how many followers on should an author be collected?
    python3 lab.py pages      paging through a list that is sorted anew

Python standard library only (3.9 or newer). Nothing is written to disk. The section wire
opens a connection from your machine to itself; no other section uses the network.
These are teaching models. Every section says what it leaves out.
"""

import base64
import hashlib
import heapq
import math
import re
import socket
import struct
import unicodedata
from itertools import permutations
from random import Random
from sys import argv
from threading import Thread


# ---------------------------------------------------------------- 1. a WebSocket

FIXED_TEXT = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"       # the same everywhere, from RFC 6455


def accept(key):
    return base64.b64encode(hashlib.sha1((key + FIXED_TEXT).encode()).digest()).decode()


def frame(kind, data, mask=None):
    """One frame. Phones must give four mask bytes, servers must not."""
    m, n = 128 if mask else 0, len(data)
    if n <= 125:
        head = bytes([128 | kind, m | n])
    elif n <= 65535:
        head = bytes([128 | kind, m | 126]) + struct.pack("!H", n)
    else:
        head = bytes([128 | kind, m | 127]) + struct.pack("!Q", n)
    if mask:
        return head + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data))
    return head + data


class Line:
    """Collects bytes and hands out whole frames. One read is not one message."""

    def __init__(self, sock):
        self.sock, self.box = sock, b""

    def exactly(self, n):
        while len(self.box) < n:
            more = self.sock.recv(4096)
            if not more:
                raise ConnectionError("line closed")
            self.box += more
        out, self.box = self.box[:n], self.box[n:]
        return out

    def headers(self):
        while b"\r\n\r\n" not in self.box:
            self.box += self.sock.recv(4096)
        head, self.box = self.box.split(b"\r\n\r\n", 1)
        return head.decode()

    def next(self):
        a, b = self.exactly(2)
        n = b & 127
        if n == 126:
            n = struct.unpack("!H", self.exactly(2))[0]
        elif n == 127:
            n = struct.unpack("!Q", self.exactly(8))[0]
        mask = self.exactly(4) if b & 128 else None
        data = self.exactly(n)
        return a & 15, bytes(x ^ mask[i % 4] for i, x in enumerate(data)) if mask else data


def serve_one(listener):
    sock, _ = listener.accept()
    with sock:
        line = Line(sock)
        key = re.search(r"Sec-WebSocket-Key: (\S+)", line.headers()).group(1)
        sock.sendall(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                      f"Sec-WebSocket-Accept: {accept(key)}\r\n\r\n").encode())
        while True:
            kind, data = line.next()
            if kind == 8:                                   # goodbye: answer with the same code
                sock.sendall(frame(8, data))
                return
            sock.sendall(frame(10 if kind == 9 else 1, data if kind == 9 else data.upper()))


def wire():
    """Try: change one letter of FIXED_TEXT for the server only. The phone must refuse the line.
    Left out: TLS, messages in several pieces, limits, time-outs, and a check of Origin."""
    listener = socket.create_server(("127.0.0.1", 0))
    listener.settimeout(5)
    helper = Thread(target=serve_one, args=(listener,), daemon=True)
    helper.start()
    with socket.create_connection(listener.getsockname(), timeout=5) as sock:
        key, line, mask = "dGhlIHNhbXBsZSBub25jZQ==", Line(sock), bytes.fromhex("37fa213d")
        sock.sendall(("GET /line HTTP/1.1\r\nHost: quiz.example\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                      f"Sec-WebSocket-Version: 13\r\nSec-WebSocket-Key: {key}\r\n\r\n").encode())
        answer = line.headers()
        print("   " + answer.replace("\r\n", "\n   "))
        assert f"Sec-WebSocket-Accept: {accept(key)}" in answer
        assert accept(key) == "s3pPLMBiTxaQ9kYGzzhZRbK+xOo="
        out = frame(1, b"ok", mask)
        print("   phone  -> server :", out.hex(" "))
        assert out.hex(" ") == "81 82 37 fa 21 3d 58 91"
        half = len(out) // 2                                 # two halves: the server must collect
        sock.sendall(out[:half])
        sock.sendall(out[half:])
        kind, data = line.next()
        print("   server -> phone  :", frame(kind, data).hex(" "), " ", data.decode())
        assert (kind, data) == (1, b"OK")
        long = frame(1, b"x" * 300, mask)
        print(f"   300 letters make a frame of {len(long)} bytes, head: {long[:4].hex(' ')}")
        sock.sendall(long + frame(9, b"alive?", mask))       # two frames in one write
        assert line.next() == (1, b"X" * 300)
        kind, data = line.next()
        print(f"   ping 'alive?' comes back as kind {kind}: {data.decode()}")
        assert (kind, data) == (10, b"alive?")
        sock.sendall(frame(8, struct.pack("!H", 4001) + b"moved", mask))
        kind, data = line.next()
        print("   goodbye with code", struct.unpack("!H", data[:2])[0], data[2:].decode())
        assert kind == 8
    helper.join(5)
    listener.close()


# ---------------------------------------------------------------- 2. the storm

def come_back(rule, phones=100_000, per_second=5_000, seed=1):
    r, due = Random(seed), {}
    for _ in range(phones):
        due.setdefault(r.randrange(30) if rule == "window" else 0, []).append(0)
    done = attempts = t = 0
    while done < phones:
        crowd = due.pop(t, [])
        r.shuffle(crowd)
        attempts += len(crowd)
        done += min(per_second, len(crowd))
        for tries in crowd[per_second:]:
            tries += 1
            if rule == "fixed":
                wait = 5
            elif rule == "doubling":
                wait = min(60, 2 ** tries)
            else:
                wait = 1 + r.randrange(min(60, 2 ** (tries + 1)))
            due.setdefault(t + wait, []).append(tries)
        t += 1
    return t, attempts


def storm():
    """Try: a window of 15 seconds in place of 30. The floor is 100,000 / 5,000 = 20 seconds.
    Left out: attempts that take time themselves, and servers that fall over."""
    rows = {}
    for rule, text in (("fixed", "at once, then every 5 s"), ("doubling", "at once, then 2, 4, 8 ... 60 s"),
                       ("chance", "at once, then a random time"), ("window", "first attempt random in 30 s")):
        rows[rule] = come_back(rule)
        print(f"   {text:<32} last phone back after {rows[rule][0]:>4} s, {rows[rule][1]:>9,} attempts")
    assert rows["window"][0] <= 32 and rows["window"][1] < 110_000
    assert rows["doubling"][0] > rows["fixed"][0] > rows["chance"][0] > rows["window"][0]


# ---------------------------------------------------------------- 3. a rolling restart

def roll():
    """Try: let each phone move to the emptiest server. Who has too many lines then?
    Left out: phones that come and go meanwhile."""
    servers, load, moves, peak = 100, [1.0] * 100, 0.0, 0.0
    for i in range(servers):
        peak = max(peak, load[i])
        moves, lines, load[i] = moves + load[i], load[i], 0.0
        for j in range(servers):
            if j != i:
                load[j] += lines / (servers - 1)
    for t in (0, 0.25, 0.5, 0.75, 1):
        i = min(servers - 1, int(t * servers))
        print(f"   restarted at {t:>4.0%} of the time: {load[i]:.2f} of the average (formula e - e^t: {math.e - math.e ** t:.2f})")
        assert abs(load[i] - (math.e - math.e ** t)) < 0.05
    print(f"   highest load on the way {peak:.2f}, moves per line {moves / servers:.2f} (formulas e and e - 1)")
    assert abs(peak - math.e) < 0.05 and abs(moves / servers - (math.e - 1)) < 0.03


# ---------------------------------------------------------------- 4. state plus changes

def complete(order, late, seed):
    """20 changes, one per second. Does the phone have all of them in the end?"""
    r, events = Random(seed), []
    for number in range(1, 21):
        saved = number + r.random() + (r.random() * 3 if late else 0)
        events.append((saved, number))
    first = r.uniform(6, 13)
    second = first + r.uniform(0, 3)
    load, listen = (first, second) if order == "load first" else (second, first)
    state = {n for t, n in events if t <= load}
    box = {n for t, n in events if t > listen}
    return state | {n for n in box if n > max(state)} == set(range(1, 21))


def snapshot():
    """Try: with late saving, let the state report the largest number WITHOUT a gap below it.
    Left out: changes that are lost on the way, which the numbers would reveal."""
    result = {}
    for late in (False, True):
        for order in ("load first", "listen first"):
            result[order, late] = sum(complete(order, late, s) for s in range(4000)) / 4000
            print(f"   {order:<13} numbers saved {'out of order' if late else 'in order':<13} complete in {result[order, late]:.1%}")
    assert result["listen first", False] == 1.0
    assert result["load first", False] < 0.9 and result["listen first", True] < 1.0


# ---------------------------------------------------------------- 5. follow races

def follow():
    """Try: add a fourth change (follow, version 5) and count again: 24 x 24 orders.
    Left out: messages that never arrive. The nightly comparison is for those."""
    changes = [(2, False), (3, True), (4, False)]              # she followed at version 1

    def last_wins(order):
        return order[-1][1]

    def delete_row(order):
        row = (1, True)
        for version, follows in order:
            if row is None or version > row[0]:
                row = (version, True) if follows else None
        return row is not None

    def keep_row(order):
        row = (1, True)
        for change in order:
            row = max(row, change)
        return row[1]

    orders = list(permutations(changes))
    for name, rule in (("the last to arrive wins", last_wins), ("versions, row deleted", delete_row),
                       ("versions, row kept", keep_row)):
        both = sum(not rule(a) and not rule(b) for a in orders for b in orders)
        apart = sum(rule(a) != rule(b) for a in orders for b in orders)
        print(f"   {name:<26} both sides right in {both:>2} of 36 orders, sides disagree in {apart:>2}")
        assert (both == 36) == (rule is keep_row)


# ---------------------------------------------------------------- 6. drift

def drift():
    """Try: twice = lost = 0.001. The average becomes 0, and the spread stays.
    Left out: mistakes that come in groups, such as a whole hour that is replayed."""
    changes, twice, lost, up, errors = 100_000, 0.001, 0.0005, 0.8, []
    for seed in range(300):
        r, error = Random(seed), 0
        i = int(math.log(1 - r.random()) / math.log(1 - twice - lost))
        while i < changes:                                     # jump from mistake to mistake
            sign = 1 if r.random() < up else -1
            error += sign if r.random() < twice / (twice + lost) else -sign
            i += 1 + int(math.log(1 - r.random()) / math.log(1 - twice - lost))
        errors.append(error)
    mean = sum(errors) / len(errors)
    spread = math.sqrt(sum((e - mean) ** 2 for e in errors) / len(errors))
    print(f"   300 counters after {changes:,} changes: average error {mean:.1f}, spread {spread:.1f}")
    print(f"   formula: {changes * (twice - lost) * (2 * up - 1):.1f} and {math.sqrt(changes * (twice + lost)):.1f}")
    assert abs(mean - 30) < 3 and abs(spread - 12.2) < 1.5


# ---------------------------------------------------------------- 7. hashtags

def key(word):
    """One form, large and small letters equal, one form again."""
    return unicodedata.normalize("NFKC", unicodedata.normalize("NFKC", word).casefold())


def find_tags(text, most=30):
    """A small rule: letters, their signs, digits and _ of all languages, but not digits alone."""
    tags, i = [], 0
    while i < len(text):
        if text[i] == "#" and (i == 0 or not (text[i - 1].isalnum() or text[i - 1] in "#/_&")):
            j = i + 1
            while j < len(text) and (text[j] == "_" or unicodedata.category(text[j])[0] in "LMN"):
                j += 1
            word = text[i + 1:j]
            if any(unicodedata.category(c)[0] == "L" for c in word):
                tags.append(word)
            i = max(j, i + 1)
        else:
            i += 1
    return tags[:most]


def tags():
    """Try: a tag with an emoji. This rule ignores it. Unicode Annex 31 has a rule that allows emoji.
    Left out: letters without a break between words, and look-alikes from other alphabets."""
    word = re.compile(r"#(\w+)")
    for text in ("Up at 4 for #Sunrise!", "(#snow), #Alps,#MontBlanc", "we are #1 of #2026", "trail.example/map#hut",
                 "coffee at the #cafe\u0301", "#हिन्दी and #東京", "#sun-set or #sun_set"):
        print(f"   {text:<28} rule: {find_tags(text)}   Python \\w: {word.findall(text)}")
    assert find_tags("trail.example/map#hut and #1") == []
    assert find_tags("#हिन्दी") == ["हिन्दी"] and word.findall("#हिन्दी") != ["हिन्दी"]
    for a, b in (("caf\u00e9", "cafe\u0301"), ("Alps", "ALPS"), ("straße", "STRASSE"), ("ＡＬＰＳ", "alps"),
                 ("сара", "capa"), ("resume", "résumé")):
        print(f"   {a:<8} {b:<8} equal as typed: {a == b!s:<6} equal keys: {key(a) == key(b)}")
    assert key("caf\u00e9") == key("cafe\u0301") and key("straße") == key("STRASSE") and key("сара") != key("capa")


# ---------------------------------------------------------------- 8. merging sorted lists

def merged_page(parts, fetched, size):
    """Newest first. Stops as soon as one part has nothing left in the hand but may have more."""
    hand, page = [(-part[0], b, 0) for b, part in enumerate(parts) if part], []
    heapq.heapify(hand)
    while hand and len(page) < size:
        value, b, i = heapq.heappop(hand)
        page.append(-value)
        if i + 1 < min(fetched, len(parts[b])):
            heapq.heappush(hand, (-parts[b][i + 1], b, i + 1))
        elif i + 1 < len(parts[b]):
            break                                              # the next one is unknown: stop here
    return page


def merge():
    """Try: remove the line with break and run again. The assert finds a wrong page.
    Left out: fetching more from the part that has run dry, which a real reader does next."""
    r, full = Random(4), {k: 0 for k in range(3, 9)}
    for _ in range(3000):
        posts = list(range(400))
        parts = [[] for _ in range(8)]
        for p in reversed(posts):
            parts[r.randrange(8)].append(p)
        truth = posts[::-1][:20]
        for k in full:
            page = merged_page(parts, k, 20)
            assert page == truth[:len(page)]                   # perhaps short, but never wrong
            full[k] += len(page) == 20
    for k, n in full.items():
        print(f"   {k} entries from each of 8 parts: page of 20 complete in {n / 3000:.1%}")
    assert full[8] / 3000 > 0.98 > 0.5 > full[4] / 3000


# ---------------------------------------------------------------- 9. a place in a photo

TURNS = {1: lambda u, v: (u, v), 2: lambda u, v: (1 - u, v), 3: lambda u, v: (1 - u, 1 - v),
         4: lambda u, v: (u, 1 - v), 5: lambda u, v: (v, u), 6: lambda u, v: (1 - v, u),
         7: lambda u, v: (1 - v, 1 - u), 8: lambda u, v: (v, 1 - u)}


def place(w, h, box_w, box_h, u, v, cover=False):
    scale = (max if cover else min)(box_w / w, box_h / h)
    return (box_w - scale * w) / 2 + u * scale * w, (box_h - scale * h) / 2 + v * scale * h


def tap(w, h, box_w, box_h, x, y, cover=False):
    scale = (max if cover else min)(box_w / w, box_h / h)
    u = (x - (box_w - scale * w) / 2) / (scale * w)
    v = (y - (box_h - scale * h) / 2) / (scale * h)
    return (u, v) if 0 <= u <= 1 and 0 <= v <= 1 else None     # None: the finger was in the margin


def photo():
    """Try: a tap at (100, 20) in the box with margins. Then turn first and cut second, and swap them.
    Left out: lenses that bend the picture, and faces that are found by a program."""
    u, v = 0.4, 0.25
    for cover in (False, True):
        x, y = place(3000, 2000, 300, 300, u, v, cover)
        print(f"   300 x 300, {'filled' if cover else 'with margins':<13} name at ({x:.0f}, {y:.0f})")
        back = tap(3000, 2000, 300, 300, x, y, cover)
        assert abs(back[0] - u) < 1e-9 and abs(back[1] - v) < 1e-9
    assert tap(3000, 2000, 300, 300, 100, 20) is None
    # Check all eight EXIF orientations against a tiny picture that is really turned and mirrored.
    picture = [["a", "b", "c"], ["d", "e", "f"]]
    mirror, right = lambda p: [row[::-1] for row in p], lambda p: [list(row) for row in zip(*p[::-1])]
    half = right(right(picture))
    shown = {1: picture, 2: mirror(picture), 3: half, 4: mirror(half), 5: mirror(right(picture)),
             6: right(picture), 7: mirror(right(half)), 8: right(half)}
    for code, result in shown.items():
        for y, row in enumerate(picture):
            for x, letter in enumerate(row):
                a, b = TURNS[code]((x + 0.5) / 3, (y + 0.5) / 2)
                assert result[int(b * len(result))][int(a * len(result[0]))] == letter
    print("   all 8 orientations agree with a picture of 6 letters that was really turned")
    cut = lambda a, b: ((a - 0.4) / 0.6, b)                    # cut away 40 % on the left
    print("   turn, then cut:", tuple(round(z, 3) for z in cut(*TURNS[6](u, v))),
          "  cut, then turn:", tuple(round(z, 3) for z in TURNS[6](*cut(u, v))))


# ---------------------------------------------------------------- 10. three feeds and a slow one

class Feeds:
    """way: 'prepare', 'collect' or 'both' (authors 0 and 1 are collected at the start).
    hole=True: a second follow only fills in what is newer than the previous follow."""

    def __init__(self, way, hole=False, people=5):
        self.way, self.hole, self.people = way, hole, people
        self.posts, self.deleted, self.follows, self.private = [], set(), set(), set()
        self.lists = [set() for _ in range(people)]
        self.waiting, self.since = [], {}
        self.collected = set(range(people)) if way == "collect" else {0, 1} if way == "both" else set()

    def do(self, event):
        kind, a, b = event
        if kind == "post":
            self.posts.append(a)
            if a not in self.collected:
                self.waiting.append(len(self.posts) - 1)
        elif kind == "delete" and self.posts:
            self.deleted.add(b % len(self.posts))
        elif kind == "follow" and a != b and (a, b) not in self.follows:
            start = self.since.get((a, b), 0) if self.hole else 0
            self.follows.add((a, b))
            self.since[a, b] = len(self.posts)
            if b not in self.collected:
                self.lists[a] |= {p for p in range(start, len(self.posts)) if self.posts[p] == b}
        elif kind == "unfollow":
            self.follows.discard((a, b))
            self.lists[a] = {p for p in self.lists[a] if self.posts[p] != b}
        elif kind == "private":
            self.private ^= {a}
        elif kind == "deliver" and self.waiting:
            p = self.waiting[b % len(self.waiting)]            # any order; sometimes twice
            for reader, author in self.follows:
                if author == self.posts[p]:
                    self.lists[reader].add(p)
            if a:
                self.waiting.remove(p)
        elif kind == "switch" and self.way == "both":
            if a in self.collected:                            # fill the lists first, then stop collecting
                for reader, author in self.follows:
                    if author == a:
                        self.lists[reader] |= {p for p, x in enumerate(self.posts) if x == a}
                self.collected.discard(a)
            else:
                self.collected.add(a)

    def allowed(self, reader, p):
        author = self.posts[p]
        return p not in self.deleted and (reader, author) in self.follows and author not in self.private

    def read(self, reader):
        found = set(self.lists[reader])
        found |= {p for p, x in enumerate(self.posts) if x in self.collected and (reader, x) in self.follows}
        return sorted((p for p in found if self.allowed(reader, p)), reverse=True)

    def obvious(self, reader):
        return [p for p in reversed(range(len(self.posts))) if self.allowed(reader, p)]


def wrong(way, hole, events):
    f = Feeds(way, hole)
    for e in events:
        f.do(e)
        for reader in range(f.people):
            if not set(f.read(reader)) <= set(f.obvious(reader)):
                return True                                    # shows something forbidden
    while f.waiting:
        f.do(("deliver", 1, 0))
    return any(f.read(x) != f.obvious(x) for x in range(f.people))


def shorten(way, hole, events):
    """Leave out one event after the other while the mistake remains."""
    before = None
    while before != len(events):                               # again, until nothing can be left out
        before, i = len(events), 0
        while i < len(events):
            shorter = events[:i] + events[i + 1:]
            if wrong(way, hole, shorter):
                events = shorter
            else:
                i += 1
    return events


def feed():
    """Try: in the switch, stop collecting without filling the lists, and let the test find it.
    Left out: pages, limits on the length of a list, and close friends."""
    kinds = ["post"] * 5 + ["follow"] * 4 + ["deliver"] * 4 + ["unfollow", "delete", "private", "switch"]

    def story(seed):
        r = Random(seed)
        people = r.choice((2, 3, 5))                           # few people meet more often
        return [(r.choice(kinds), r.randrange(people), r.randrange(people)) for _ in range(40)]

    for way in ("prepare", "collect", "both"):
        assert not any(wrong(way, False, story(s)) for s in range(700))
        print(f"   {way:<8} equals the slow feed in 700 random stories, and never shows too much")
    bad = [s for s in range(700) if wrong("prepare", True, story(s))]
    short = min((shorten("prepare", True, story(s)) for s in bad[:20]), key=len)
    print(f"   with a careless second follow: wrong in {len(bad)} of 700 stories. The shortest one that remains:")
    words = {"post": "{0} posts", "follow": "{0} follows {1}", "unfollow": "{0} stops following {1}"}
    print("     " + ", ".join(words.get(k, k).format("ABCDE"[a], "ABCDE"[b]) for k, a, b in short))
    assert [k for k, _, _ in short].count("follow") == 2 and len(short) == 5


# ---------------------------------------------------------------- 11. the limit for stars

def limit():
    """Try: let the large authors post once per day in place of 3 times. Is the knee still there?
    Left out: readers who never come, and lists that lie in every feed server."""
    people, follows, a = 20_000_000, 4_000_000_000, 0.7
    total = sum(k ** -a for k in range(1, 200_001)) + (people ** (1 - a) - 200_000 ** (1 - a)) / (1 - a)
    top = follows / total                                      # followers of number k: top / k^0.7

    def above(followers):
        k = (top / followers) ** (1 / a)
        if k < 1:
            return 0, 0.0
        n = int(k)
        return n, sum(top * i ** -a for i in range(1, n + 1))

    busy_n, busy = above(100_000)
    print(f"   largest author: {top / 1e6:.2f} million followers; {busy_n} authors above 100,000")
    seen = {}
    for border in (10_000_000, 1_000_000, 100_000, 10_000):
        n, edges = above(border)
        writes = 3 * max(0.0, busy - edges) + 0.2 * (follows - max(busy, edges))
        seen[border] = writes
        print(f"   collect above {border:>10,}: {n:>6,} authors, {writes / 1e6:>6,.0f} million list writes per day,"
              f" {edges / people:>4.1f} more lists per page")
    assert seen[100_000] < 0.66 * seen[10_000_000] and seen[10_000] > 0.9 * seen[100_000]


# ---------------------------------------------------------------- 12. paging a moving list

def pages():
    """Try: raise the noise to 0.4 and look at the last column of the frozen list.
    Left out: new posts between the pages, and points that move for a reason."""
    noise, runs = 0.1, 200
    names = ("skip 20, 40, ...", "leave out what was seen", "freeze the first order")
    twice, missing = [0] * 3, [0] * 3
    for seed in range(runs):
        for way in range(3):
            r = Random(seed)
            points, seen, frozen = [r.gauss(0, 1) for _ in range(400)], [], None
            for page in range(5):
                now = [x + r.gauss(0, noise) for x in points]
                order = sorted(range(400), key=lambda i: -now[i])
                frozen = frozen or order
                if way == 0:
                    seen += order[page * 20:page * 20 + 20]
                elif way == 1:
                    have = set(seen)
                    seen += [i for i in order if i not in have][:20]
                else:
                    seen += frozen[page * 20:page * 20 + 20]
            best = sorted(range(400), key=lambda i: -points[i])[:50]
            twice[way] += 100 - len(set(seen))
            missing[way] += len(set(best) - set(seen))
    for name, t, m in zip(names, twice, missing):
        print(f"   {name:<25} shown twice {t / runs:>5.1f} of 100, never shown {m / runs:>4.1f} of the best 50")
    assert twice[0] / runs > 12 and twice[1] == twice[2] == 0


SECTIONS = {"wire": wire, "storm": storm, "roll": roll, "snapshot": snapshot, "follow": follow, "drift": drift,
            "tags": tags, "merge": merge, "photo": photo, "feed": feed, "limit": limit, "pages": pages}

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
