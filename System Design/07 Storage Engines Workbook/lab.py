"""Workbook 07 lab: a storage engine built step by step, small enough to read.

    python3 lab.py             every section
    python3 lab.py replace     cut the power after every step of a save
    python3 lab.py sync        what write, flush and fsync cost on your machine
    python3 lab.py frame       a framed log: torn tail, flipped bit, damaged middle
    python3 lab.py ranges      a packed file with a footer index, read by byte ranges
    python3 lab.py bitcask     a log with a map in memory, merge and hint files
    python3 lab.py cleaning    what it costs to clean a log that is 50 to 90 percent full
    python3 lab.py lsm         WAL, flush, Bloom filters, levelled and tiered compaction
    python3 lab.py btree       a B-tree on 4 KB slotted pages with a small buffer pool
    python3 lab.py epochs      a partition map, and storage that refuses the old owner
    python3 lab.py coding      XOR parity, a tiny Reed-Solomon by hand, then a real one
    python3 lab.py scrub       find a flipped bit, and valid data in the wrong place
    python3 lab.py durability  lost objects: simulation against the formula

Python standard library only. Files go to a temporary folder that is deleted.
Nothing here is a production engine. Every section says what it leaves out.
"""

import heapq
import os
import struct
from bisect import bisect_left, bisect_right
from hashlib import blake2b
from itertools import product
from math import exp, log
from random import Random
from sys import argv
from tempfile import TemporaryDirectory
from time import perf_counter
from zlib import crc32

PUT, DELETE = 1, 2


# ---------------------------------------------------------------- 1. a safe save

def disk_after_power_cut(steps):
    """All states the file "bikes" can be in if the power fails after these steps.

    The model: fsync(file) makes the bytes of a file durable, fsync(folder) makes names durable.
    Everything else may have reached the disk completely, by half, or not at all, in any order.
    """
    content, names = {"A": "old"}, {"bikes": "A"}        # what the disk surely has
    loose_bytes, loose_names = {}, []                     # what may or may not be there
    cut_short = set()                                     # files whose old content may already be gone
    for step in steps:
        what, *rest = step.split()
        if what == "write":                               # write FILE-ID: new bytes, cached
            content.setdefault(rest[0], "empty")
            loose_bytes[rest[0]] = "new"
        elif what == "empty":                             # truncate in place
            loose_bytes[rest[0]] = "empty"
            cut_short.add(rest[0])
        elif what == "sync":
            if rest[0] == "folder":
                for name, file in loose_names:
                    names[name] = file
                loose_names = []
            elif rest[0] in loose_bytes:
                content[rest[0]] = loose_bytes.pop(rest[0])
        elif what == "rename":                            # the name now points to FILE-ID
            loose_names.append(("bikes", rest[0]))
    seen = set()
    files = list(loose_bytes)
    for arrived in product(("none", "cut", "half", "all"), repeat=len(files)):
        for renamed in product((False, True), repeat=len(loose_names)):
            disk, folder = dict(content), dict(names)
            for file, how in zip(files, arrived):
                if how == "all":
                    disk[file] = loose_bytes[file]
                elif how == "cut" and file in cut_short:
                    disk[file] = "empty"
                elif how == "half":
                    disk[file] = "empty" if loose_bytes[file] == "empty" else "half"
            for (name, file), done in zip(loose_names, renamed):
                if done:
                    folder[name] = file
            seen.add(disk[folder["bikes"]])
    return seen


SAVES = {
    "overwrite in place": ["empty A", "write A", "sync A"],
    "temp file, rename": ["write B", "rename B"],
    "temp, fsync, rename": ["write B", "sync B", "rename B"],
    "temp, fsync, rename, fsync folder": ["write B", "sync B", "rename B", "sync folder"],
}


def replace():
    """Try: add "sync folder" before the rename instead of after it. Predict the last line first."""
    results = {}
    for title, steps in SAVES.items():
        print(title)
        for n in range(1, len(steps) + 1):
            states = disk_after_power_cut(steps[:n])
            results[title, n] = states
            print(f"   power cut after {steps[n - 1]:<12} -> {', '.join(sorted(states))}")
    broken = {"empty", "half"}
    assert results["overwrite in place", 2] & broken
    assert results["temp file, rename", 2] & broken, "rename before the bytes: the famous empty file"
    assert results["temp, fsync, rename", 3] == {"old", "new"}
    assert results["temp, fsync, rename, fsync folder", 4] == {"new"}
    print("Only the last recipe is never broken AND is surely new when we say 'saved'.")
    with TemporaryDirectory() as folder:
        path = os.path.join(folder, "bikes")
        safe_replace(path, b"v1")
        safe_replace(path, b"v2")
        with open(path, "rb") as f:
            assert f.read() == b"v2"
    print("Try: move 'sync folder' before the rename and predict what changes.")


def safe_replace(path, data):
    folder = os.path.dirname(path)
    temp = path + ".tmp"
    with open(temp, "wb") as f:
        f.write(data)
        f.flush()                                         # program -> operating system
        os.fsync(f.fileno())                              # operating system -> device
    os.replace(temp, path)
    fd = os.open(folder, os.O_RDONLY)
    try:
        os.fsync(fd)                                      # the new name
    finally:
        os.close(fd)


# ---------------------------------------------------------------- 2. the price of fsync

def sync():
    """Try: change the group size from 32 to 256 and predict the time per record."""
    record = b"x" * 100
    try:
        from fcntl import F_FULLFSYNC, fcntl
    except ImportError:
        F_FULLFSYNC = None

    def timed(n, after_each):
        with TemporaryDirectory() as folder, open(os.path.join(folder, "log"), "wb") as f:
            start = perf_counter()
            for i in range(n):
                f.write(record)
                after_each(f, i)
            return (perf_counter() - start) / n * 1e6

    def fsync(f, i):
        f.flush()
        os.fsync(f.fileno())

    def full(f, i):
        f.flush()
        fcntl(f.fileno(), F_FULLFSYNC)

    strong = full if F_FULLFSYNC else fsync
    rows = [("write into the program's buffer", timed(20000, lambda f, i: None)),
            ("write + flush to the system", timed(5000, lambda f, i: f.flush())),
            ("write + flush + fsync", timed(60, fsync))]
    if F_FULLFSYNC:
        rows.append(("the same with F_FULLFSYNC (macOS)", timed(60, full)))
    rows.append(("strongest sync, once per 32 records", timed(320, lambda f, i: strong(f, i) if i % 32 == 31 else None)))
    for title, us in rows:
        print(f"   {title:<38} {us:10.2f} microseconds per record")
    print("Your numbers differ: they depend on the drive, its cache and the file system.")
    print("Try: a group of 256. Which part of the cost shrinks, and which part stays?")


# ---------------------------------------------------------------- 3. a framed log

HEAD = struct.Struct("<4sHH")                             # magic, version, flags: 8 bytes
FRAME = struct.Struct("<IBHI")                            # crc, kind, key length, value length: 11 bytes
MAGIC = b"MINI"


def frame(kind, key, value=b""):
    body = FRAME.pack(0, kind, len(key), len(value))[4:] + key + value
    return struct.pack("<I", crc32(body)) + body


class Damaged(Exception):
    pass


def read_frame(data, at):
    """One record at this position. Raises Damaged with the reason."""
    if at + FRAME.size > len(data):
        raise Damaged("header cut off")
    crc, kind, klen, vlen = FRAME.unpack_from(data, at)
    end = at + FRAME.size + klen + vlen
    if end > len(data):
        raise Damaged("body cut off")
    if crc32(data[at + 4:end]) != crc:
        raise Damaged("checksum differs")
    key = data[at + FRAME.size:at + FRAME.size + klen]
    return kind, key, data[end - vlen:end], end


def scan(data):
    """All good records from the start, and why we stopped (None at a clean end)."""
    magic, version, _ = HEAD.unpack_from(data, 0)
    if magic != MAGIC or version != 1:
        raise Damaged("not a MINI file of version 1")
    out, at = [], HEAD.size
    while at < len(data):
        try:
            kind, key, value, end = read_frame(data, at)
        except Damaged as reason:
            return out, at, str(reason)
        out.append((at, kind, key, value))
        at = end
    return out, at, None


def frame_section():
    """Try: remove the crc check from read_frame. Which assert fails first?"""
    log_bytes = HEAD.pack(MAGIC, 1, 0)
    one = frame(PUT, b"bike:17", b"dock 4")
    print("record of bike:17 = dock 4:", len(one), "bytes:", one.hex(" "))
    assert len(one) == 24
    ends = [len(log_bytes)]
    for kind, key, value in [(PUT, b"bike:17", b"dock 4"), (PUT, b"bike:23", b"in use"),
                             (PUT, b"bike:17", b"dock 9"), (DELETE, b"bike:23", b"")]:
        log_bytes += frame(kind, key, value)
        ends.append(len(log_bytes))
    print("records end at", ends)
    for cut in range(ends[0], ends[-1] + 1):              # tear the file at every byte
        good, at, reason = scan(log_bytes[:cut])
        assert at == max(e for e in ends if e <= cut)
        assert (reason is None) == (cut in ends)
    print(f"cut at each of {ends[-1] - ends[0] + 1} places: always the longest complete prefix")
    missed = 0
    for i in range(ends[0], ends[-1]):                    # flip every single bit
        for bit in range(8):
            bad = bytearray(log_bytes)
            bad[i] ^= 1 << bit
            good, at, reason = scan(bytes(bad))
            missed += reason is None
    assert missed == 0
    print(f"flipped each of {(ends[-1] - ends[0]) * 8} bits: all found")
    bad = bytearray(log_bytes)
    bad[ends[1] + 20] ^= 1                                # damage in the middle, good records behind it
    good, at, reason = scan(bytes(bad))
    rest = scan(HEAD.pack(MAGIC, 1, 0) + bytes(bad[ends[2]:]))[0]
    print(f"damage in record 2: scan stops at {at} ({reason}), but {len(rest)} good records follow it")
    assert len(good) == 1 and len(rest) == 2
    print("A torn tail has nothing behind it. Good records behind the damage mean: do NOT just cut here.")


# ---------------------------------------------------------------- 4. footer index and ranges

FOOT = struct.Struct("<QII4s")                            # index offset, index length, index crc, magic


def pack_file(items):
    """data | index | footer. The index stores key, offset, length and crc of each value."""
    data, index = bytearray(), bytearray()
    for key, value in sorted(items.items()):
        index += struct.pack("<HQII", len(key), len(data), len(value), crc32(value)) + key
        data += value
    foot = FOOT.pack(len(data), len(index), crc32(index), b"PAK1")
    return bytes(data + index + foot)


class RangeReader:
    def __init__(self, fetch, size, guess=64_000):
        """fetch(first, last) works like an HTTP range: both ends are included."""
        self.fetch, self.requests, self.moved = fetch, 0, 0
        start = max(0, size - guess)
        tail = self.get(start, size - 1)
        at, length, crc, magic = FOOT.unpack(tail[-FOOT.size:])
        if magic != b"PAK1":
            raise Damaged("not a PAK1 file")
        index = tail[at - start:at - start + length] if at >= start else self.get(at, at + length - 1)
        if crc32(index) != crc:
            raise Damaged("index damaged")
        self.index, p = {}, 0
        while p < len(index):
            klen, offset, n, c = struct.unpack_from("<HQII", index, p)
            p += 18
            self.index[index[p:p + klen]] = (offset, n, c)
            p += klen

    def get(self, first, last):
        self.requests += 1
        part = self.fetch(first, last)
        self.moved += len(part)
        return part

    def value(self, key):
        if key not in self.index:
            return None                                   # surely absent: the index is complete
        offset, n, crc = self.index[key]
        got = self.get(offset, offset + n - 1) if n else b""
        if len(got) != n or crc32(got) != crc:
            raise Damaged("value damaged or file replaced")
        return got


def ranges():
    """Try: guess=100. How many requests does opening the file need now?"""
    rng = Random(4)
    items = {b"photo/%05d" % i: rng.randbytes(rng.randint(1000, 9000)) for i in range(2000)}
    blob = pack_file(items)
    reader = RangeReader(lambda a, b: blob[a:b + 1], len(blob))
    opened = reader.moved
    assert reader.value(b"photo/01234") == items[b"photo/01234"]
    assert reader.value(b"photo/99999") is None
    print(f"file {len(blob):,} bytes; open: {opened:,} bytes; then one value: {reader.moved - opened:,} bytes")
    print(f"requests in total: {reader.requests} (footer and index together, then the value)")
    items[b"photo/00000"] += b"!"                         # the same name, new content
    newer = pack_file(items)
    reader.fetch = lambda a, b: newer[a:b + 1]
    try:
        reader.value(b"photo/01234")
        raise AssertionError("must not pass")
    except Damaged as reason:
        print("old index, new file:", reason)
    print("Try: set guess=100 and count the requests again.")


# ---------------------------------------------------------------- 5. Bitcask

class Bitcask:
    """One folder of log files, and a map key -> (file, place, length) in memory."""

    def __init__(self, folder, limit=40_000):
        self.folder, self.limit, self.map, self.sizes = folder, limit, {}, {}
        self.scanned = 0
        for name in sorted(n for n in os.listdir(folder) if n.endswith(".log")):
            self.load(int(name[:-4]))
        self.active = max(self.sizes, default=0) + 1
        self.open_active()

    def path(self, number, kind="log"):
        return os.path.join(self.folder, f"{number:06}.{kind}")

    def open_active(self):
        self.out = open(self.path(self.active), "ab")
        self.sizes[self.active] = self.out.tell()

    def load(self, number):
        hint = self.path(number, "hint")
        source = hint if os.path.exists(hint) else self.path(number)
        with open(source, "rb") as f:
            data = f.read()
        self.scanned += len(data)
        self.sizes[number] = os.path.getsize(self.path(number))
        at = 0
        while at < len(data):
            if source == hint:
                offset, length, klen = struct.unpack_from("<IIH", data, at)
                key = data[at + 10:at + 10 + klen]
                self.map[key] = (number, offset, length)
                at += 10 + klen
            else:
                try:
                    kind, key, _, end = read_frame(data, at)
                except Damaged:
                    break
                if kind == PUT:
                    self.map[key] = (number, at, end - at)
                else:
                    self.map.pop(key, None)
                at = end

    def append(self, record):
        if self.sizes[self.active] + len(record) > self.limit:
            self.out.close()
            self.active += 1
            self.open_active()
        at = self.sizes[self.active]
        self.out.write(record)
        self.out.flush()                                  # a real engine decides here about fsync
        self.sizes[self.active] = at + len(record)
        return self.active, at, len(record)

    def put(self, key, value):
        self.map[key] = self.append(frame(PUT, key, value))

    def delete(self, key):
        if key in self.map:
            self.append(frame(DELETE, key))
            del self.map[key]

    def get(self, key):
        if key not in self.map:
            return None
        number, at, length = self.map[key]
        with open(self.path(number), "rb") as f:
            f.seek(at)
            return read_frame(f.read(length), 0)[2]

    def merge(self):
        """Copy what is still current from ALL closed files into one new file, plus a hint file."""
        closed = sorted(n for n in self.sizes if n != self.active)
        target, copied, hints = closed[-1], bytearray(), bytearray()
        moves = []
        for key, (number, at, length) in sorted(self.map.items()):
            if number != self.active:
                with open(self.path(number), "rb") as f:
                    f.seek(at)
                    record = f.read(length)
                moves.append((key, (number, at, length), (target, len(copied), length)))
                hints += struct.pack("<IIH", len(copied), length, len(key)) + key
                copied += record
        safe_replace(self.path(target), bytes(copied))    # tombstones may go: no older file is left out
        safe_replace(self.path(target, "hint"), bytes(hints))
        for key, old, new in moves:
            if self.map.get(key) == old:                  # a newer write wins over our copy
                self.map[key] = new
        for number in closed[:-1]:
            os.remove(self.path(number))
            del self.sizes[number]
            if os.path.exists(self.path(number, "hint")):
                os.remove(self.path(number, "hint"))
        self.sizes[target] = len(copied)
        return len(copied)

    def close(self):
        self.out.close()


def bitcask():
    """Try: merge only the newest closed file and drop its tombstones. Which key comes back?"""
    rng, truth = Random(5), {}
    with TemporaryDirectory() as folder:
        db = Bitcask(folder)
        for _ in range(20_000):
            key = b"bike:%d" % rng.randint(0, 999)
            if rng.random() < 0.05:
                db.delete(key)
                truth.pop(key, None)
            else:
                value = b"dock %d, battery %d%%" % (rng.randint(1, 400), rng.randint(5, 100))
                db.put(key, value)
                truth[key] = value
        size = sum(db.sizes.values())
        live = sum(FRAME.size + len(k) + len(v) for k, v in truth.items())
        print(f"20,000 changes on 1,000 bikes: {len(db.sizes)} files, {size:,} bytes, live {live:,} bytes "
              f"({size / live:.1f} times)")
        db.close()
        cold = Bitcask(folder)
        assert all(cold.get(k) == v for k, v in truth.items()) and len(cold.map) == len(truth)
        print(f"restart without hints reads {cold.scanned:,} bytes")
        copied = cold.merge()
        cold.close()
        warm = Bitcask(folder)
        assert all(warm.get(k) == v for k, v in truth.items()) and len(warm.map) == len(truth)
        print(f"merge copied {copied:,} bytes; now {sum(warm.sizes.values()):,} bytes on disk; "
              f"restart reads {warm.scanned:,}")
        warm.close()
        assert copied < size / 10 and warm.scanned < cold.scanned / 10
    print("Try: a merge that leaves out the oldest file but still drops tombstones. What returns?")


# ---------------------------------------------------------------- 6. cleaning a log

def clean(full, segments=400, per=64, rounds=12, seed=6, hot=None):
    """Log with random overwrites. Returns bytes written per byte the user wrote."""
    rng = Random(seed)
    pages = int(full * segments * per)
    where, live = [None] * pages, [0] * segments
    owner = [[None] * per for _ in range(segments)]
    free, order = list(range(1, segments)), []
    current, used, written = 0, 0, 0

    def store(page):
        nonlocal current, used, written
        if used == per:
            order.append(current)
            current, used = free.pop(), 0
        if where[page] is not None:
            live[where[page][0]] -= 1
        owner[current][used] = page
        where[page] = (current, used)
        live[current] += 1
        used += 1
        written += 1

    for page in range(pages):
        store(page)
    user = 0
    for i in range(rounds * pages):
        if i == (rounds - 3) * pages:                     # measure only the steady end
            written, user = 0, 0
        while len(free) < 3:
            victim = min(order, key=live.__getitem__)     # greedy: the emptiest closed segment
            order.remove(victim)
            keep = [p for s, p in enumerate(owner[victim]) if p is not None and where[p] == (victim, s)]
            for page in keep:
                store(page)
            free.append(victim)
        store(rng.randrange(pages))
        user += 1
    return written / user


def cleaning():
    """Try: 0.95 full. Predict from the last two rows, then run it."""
    print("   full   oldest first (formula)   emptiest first (simulated)   if every victim were average")
    last = 0
    for full in (0.5, 0.6, 0.7, 0.8, 0.9):
        e = 0.5
        for _ in range(500):                              # live share of a segment when it is cleaned
            e = exp(-(1 - e) / full)
        fifo, greedy = 1 / (1 - e), clean(full, segments=160, per=32)
        print(f"   {full:.0%}  {fifo:18.2f} {greedy:27.2f} {1 / (1 - full):28.2f}")
        assert greedy > last and greedy < 1 / (1 - full)
        last = greedy
    print("The last ten percent of space cost more writes than the first eighty.")
    print("The same sum holds for a Bitcask merge, for an SSD, and for a packed object store.")


# ---------------------------------------------------------------- 7. an LSM tree

class Bloom:
    def __init__(self, keys, bits_per_key=10):
        self.m = max(64, len(keys) * bits_per_key)
        self.k = max(1, round(bits_per_key * log(2)))
        self.bits = bytearray(self.m // 8 + 1)
        for key in keys:
            for b in self.places(key):
                self.bits[b >> 3] |= 1 << (b & 7)

    def places(self, key):
        a, b = struct.unpack("<QQ", blake2b(key, digest_size=16).digest())
        return [(a + i * (b | 1)) % self.m for i in range(self.k)]

    def maybe(self, key):
        return all(self.bits[b >> 3] >> (b & 7) & 1 for b in self.places(key))


REC = struct.Struct("<QBHI")                              # sequence, kind, key length, value length


def encode(key, seq, kind, value):
    return REC.pack(seq, kind, len(key), len(value)) + key + value


def decode(block):
    at = 0
    while at < len(block):
        seq, kind, klen, vlen = REC.unpack_from(block, at)
        at += REC.size
        yield block[at:at + klen], seq, kind, block[at + klen:at + klen + vlen]
        at += klen + vlen


class Table:
    """A sorted file that never changes: blocks with checksums. Index and filter stay in memory."""

    def __init__(self, path, rows, stats, block=2000):
        self.path, self.first, self.last, self.rows = path, rows[0][0], rows[-1][0], len(rows)
        self.index, out, part, start = [], bytearray(), bytearray(), rows[0][0]
        for row in rows:
            part += encode(*row)
            if len(part) >= block:
                self.index.append((start, len(out), len(part)))
                out += part + struct.pack("<I", crc32(part))
                part, start = bytearray(), None
            elif start is None:
                start = row[0]
            if start is None:
                start = b""
        fixed = []
        firsts = iter(self.index)
        if part:
            self.index.append((start, len(out), len(part)))
            out += part + struct.pack("<I", crc32(part))
        for _, at, n in self.index:                       # the first key of every block
            fixed.append((next(decode(bytes(out[at:at + n])))[0], at, n))
        self.index, self.keys = fixed, [f[0] for f in fixed]
        self.filter = Bloom([r[0] for r in rows])
        self.size = len(out)
        with open(path, "wb") as f:
            f.write(out)
        stats["disk"] += self.size

    def block(self, i, stats):
        _, at, n = self.index[i]
        with open(self.path, "rb") as f:
            f.seek(at)
            data = f.read(n + 4)
        stats["blocks"] += 1
        if crc32(data[:n]) != struct.unpack("<I", data[n:])[0]:
            raise Damaged("block checksum")
        return data[:n]

    def get(self, key, stats, use_filter):
        if not self.first <= key <= self.last:
            return None
        stats["asked"] += 1
        if use_filter and not self.filter.maybe(key):
            return None
        for k, seq, kind, value in decode(self.block(bisect_right(self.keys, key) - 1, stats)):
            if k == key:
                return kind, value
        return None

    def scan(self, stats, start=b""):
        for i in range(max(0, bisect_right(self.keys, start) - 1), len(self.index)):
            for row in decode(self.block(i, stats)):
                if row[0] >= start:
                    yield row


class LSM:
    """style "levelled": one sorted run per level, files merged one at a time into the next level.
    style "tiered": up to T runs per level, then all of them become one run of the next level."""

    def __init__(self, folder, style, T=6, memory=24_000, file=24_000, base=48_000):
        self.folder, self.style, self.T, self.memory, self.file, self.base = folder, style, T, memory, file, base
        self.mem, self.mem_bytes, self.seq, self.files = {}, 0, 0, 0
        self.levels = [[]]                                # level -> list of runs, newest first; run = list of tables
        self.stats = {"user": 0, "wal": 0, "flush": 0, "disk": 0, "asked": 0, "blocks": 0}
        self.turn, self.peak = {}, 0
        self.wal = open(os.path.join(folder, "wal"), "wb")

    def write(self, key, kind, value=b""):
        self.seq += 1
        record = encode(key, self.seq, kind, value)
        self.wal.write(struct.pack("<I", crc32(record)) + record)
        self.stats["user"] += len(key) + len(value)
        self.stats["wal"] += len(record) + 4
        old = self.mem.get(key)
        self.mem_bytes += len(record) - (REC.size + len(key) + len(old[2]) if old else 0)
        self.mem[key] = (self.seq, kind, value)
        if self.mem_bytes >= self.memory:
            self.flush()

    def table(self, rows):
        self.files += 1
        return Table(os.path.join(self.folder, f"{self.files}.sst"), rows, self.stats)

    def run(self, rows):
        out, part, size = [], [], 0
        for row in rows:
            part.append(row)
            size += REC.size + len(row[0]) + len(row[3])
            if size >= self.file:
                out.append(self.table(part))
                part, size = [], 0
        if part:
            out.append(self.table(part))
        return out

    def flush(self):
        rows = [(k, *self.mem[k]) for k in sorted(self.mem)]
        before = self.stats["disk"]
        self.levels[0].insert(0, [self.table(rows)])
        self.stats["flush"] += self.stats["disk"] - before
        self.mem, self.mem_bytes = {}, 0                  # a real engine publishes a manifest first,
        self.wal.seek(0)                                  # and only then retires the log
        self.wal.truncate()
        self.compact()

    @staticmethod
    def merge(sources, drop_tombstones):
        """Newest version of each key from sorted sources. Works like the merging iterator of a scan."""
        last = None
        for key, neg, kind, value in heapq.merge(*(((k, -s, kd, v) for k, s, kd, v in src) for src in sources)):
            if key != last:
                last = key
                if not (kind == DELETE and drop_tombstones):
                    yield key, -neg, kind, value

    def remove(self, tables, extra=0):
        self.peak = max(self.peak, self.size() + extra)   # old and new files exist together for a moment
        for t in tables:
            os.remove(t.path)

    def compact(self):
        if self.style == "tiered":
            level = 0
            while level < len(self.levels):
                runs = self.levels[level]
                if len(runs) >= self.T:
                    if level + 1 == len(self.levels):
                        self.levels.append([])
                    bottom = not any(self.levels[level + 1:])
                    new = self.run(self.merge([self.walk(r) for r in runs], bottom))
                    self.levels[level] = []
                    if new:
                        self.levels[level + 1].insert(0, new)
                    self.remove([t for r in runs for t in r], sum(t.size for r in runs for t in r))
                level += 1
            return
        if len(self.levels[0]) >= 4:                      # level 0 overlaps itself: take all of it
            self.push_down(0, [t for r in self.levels[0] for t in r])
        level = 1
        while level < len(self.levels):
            limit = self.base * self.T ** (level - 1)
            while self.levels[level] and sum(t.size for t in self.levels[level][0]) > limit:
                run = self.levels[level][0]
                pick = next((t for t in run if t.first > self.turn.get(level, b"")), run[0])
                self.turn[level] = pick.last              # walk around the key space
                self.push_down(level, [pick])
            level += 1

    def walk(self, run):
        for t in run:
            yield from t.scan({"blocks": 0})

    def push_down(self, level, tables):
        while len(self.levels) <= level + 1:
            self.levels.append([])
        below = self.levels[level + 1][0] if self.levels[level + 1] else []
        first, last = min(t.first for t in tables), max(t.last for t in tables)
        hit = [t for t in below if t.last >= first and t.first <= last]
        rest = [t for t in below if t not in hit]
        bottom = not any(self.levels[level + 2:])
        new = self.run(self.merge([t.scan({"blocks": 0}) for t in tables + hit], bottom))
        self.levels[level + 1] = [sorted(rest + new, key=lambda t: t.first)]
        self.levels[level] = [] if level == 0 else [[t for t in self.levels[level][0] if t not in tables]]
        self.remove(tables + hit, sum(t.size for t in tables + hit))

    def get(self, key, use_filter=True):
        if key in self.mem:
            _, kind, value = self.mem[key]
            return value if kind == PUT else None
        for runs in self.levels:
            for run in runs:
                i = bisect_left([t.last for t in run], key)
                if i < len(run):
                    found = run[i].get(key, self.stats, use_filter)
                    if found:
                        return found[1] if found[0] == PUT else None      # a tombstone ends the search
        return None

    def scan(self, start, count):
        sources = [iter([(k, *self.mem[k]) for k in sorted(self.mem) if k >= start])]
        for runs in self.levels:
            for run in runs:
                sources.append(row for t in run if t.last >= start for row in t.scan(self.stats, start))
        out = []
        for key, _, _, value in self.merge(sources, True):
            out.append((key, value))
            if len(out) == count:
                break
        return out

    def shape(self):
        return [f"{len(r)} run{'s' * (len(r) != 1)}, {sum(t.size for x in r for t in x) // 1000} KB" for r in self.levels]

    def size(self):
        return sum(t.size for r in self.levels for x in r for t in x)


def lsm_run(style, keys=16_000, changes=128_000, seed=7, **options):
    """Load all keys, then overwrite at random. Everything is measured in the second half of the run."""
    rng, truth = Random(seed), {}
    with TemporaryDirectory() as folder:
        db = LSM(folder, style, **options)
        s, order, looks, space = db.stats, list(range(keys)), 0, []
        rng.shuffle(order)
        result = {name: 0 for name in ("fit", "absent", "absent+", "found", "found+", "scan")}
        for i in range(changes):
            n = order[i] if i < keys else rng.randrange(keys)
            key = b"bike:%06d" % (2 * n)
            if i >= keys and rng.random() < 0.03:
                db.write(key, DELETE)
                truth.pop(key, None)
            else:
                value = b"%06d" % i + b"." * 74
                db.write(key, PUT, value)
                truth[key] = value
            if i == changes // 2:
                start = dict(s)
                db.peak = 0
            if i > changes // 2 and i % 1600 == 0:
                live = sum(REC.size + len(k) + len(v) for k, v in truth.items())
                space.append(db.size() / live)
            if i > changes // 2 and i % 8000 == 0:        # look at several moments, not at one
                looks += 1
                there = [b"bike:%06d" % (2 * rng.randrange(keys)) for _ in range(200)]
                gone = [b"bike:%06d" % (2 * rng.randrange(keys) + 1) for _ in range(200)]
                for title, probe in (("absent", gone), ("found", there)):
                    for use in (False, True):
                        s["asked"] = s["blocks"] = 0
                        for key in probe:
                            assert db.get(key, use) == truth.get(key)
                        result[title + "+" * use] += s["blocks"] / 200
                        if title == "absent" and use:
                            result["fit"] += s["asked"] / 200
                s["blocks"], first = 0, b"bike:%06d" % keys
                assert [k for k, _ in db.scan(first, 100)] == sorted(k for k in truth if k >= first)[:100]
                result["scan"] += s["blocks"]
        result = {k: v / looks for k, v in result.items()}
        result["write"] = (s["disk"] - start["disk"]) / (s["user"] - start["user"])
        result["space"], result["worst"] = sum(space) / len(space), max(space)
        result["peak"], result["shape"] = db.peak / live, db.shape()
        db.wal.close()
    return result


def lsm():
    """Try: lsm_run(style, T=3). Predict for both styles whether write and space get better or worse."""
    a, b = lsm_run("levelled"), lsm_run("tiered")
    for style, r in (("levelled", a), ("tiered", b)):
        print(f"{style:<9} at the end: " + " | ".join(r["shape"]))
    print(f"   {'':<46}{'levelled':>9}{'tiered':>9}")
    for title, name in [("table bytes written per user byte", "write"),
                        ("bytes on disk per live byte, average", "space"),
                        ("the same, worst moment between merges", "worst"),
                        ("the same, while a merge holds old and new files", "peak"),
                        ("runs whose key range fits an absent key", "fit"),
                        ("blocks read, absent key, no filters", "absent"),
                        ("blocks read, absent key, with filters", "absent+"),
                        ("blocks read, existing key, no filters", "found"),
                        ("blocks read, existing key, with filters", "found+"),
                        ("blocks read for a scan of 100 keys", "scan")]:
        print(f"   {title:<46}{a[name]:>9.2f}{b[name]:>9.2f}")
    assert a["write"] > b["write"] and a["space"] < b["space"] and a["fit"] < b["fit"]
    assert a["absent+"] < 0.1 and b["absent+"] < 0.3
    print("Same data, same answers. Levelled pays when writing, tiered pays with space and reads.")
    print("Left out: snapshots, the WAL's own bytes, concurrency, and compaction in the background.")


# ---------------------------------------------------------------- 8. a B-tree on pages

PAGE = 4096
PHEAD = struct.Struct("<IBHHI")                           # crc, leaf?, cells, start of cell area, right-most child


class Page:
    """Slotted page: header, slot array growing right, cells growing left from the end."""

    def __init__(self, leaf=True, cells=None, right=0):
        self.leaf, self.cells, self.right = leaf, cells or [], right      # cell = (key, value or child number)

    def used(self):
        return PHEAD.size + sum(2 + 4 + len(k) + (len(v) if self.leaf else 4) for k, v in self.cells)

    def pack(self):
        raw, end, slots = bytearray(PAGE), PAGE, []
        for key, v in self.cells:
            v = v if self.leaf else struct.pack("<I", v)
            cell = struct.pack("<HH", len(key), len(v)) + key + v
            end -= len(cell)
            raw[end:end + len(cell)] = cell
            slots.append(end)
        PHEAD.pack_into(raw, 0, 0, self.leaf, len(slots), end, self.right)
        struct.pack_into(f"<{len(slots)}H", raw, PHEAD.size, *slots)
        struct.pack_into("<I", raw, 0, crc32(raw[4:]))
        return bytes(raw)

    @classmethod
    def unpack(cls, raw):
        crc, leaf, n, _, right = PHEAD.unpack_from(raw, 0)
        if crc32(raw[4:]) != crc:
            raise Damaged("page checksum")
        cells = []
        for at in struct.unpack_from(f"<{n}H", raw, PHEAD.size):
            klen, vlen = struct.unpack_from("<HH", raw, at)
            key, v = raw[at + 4:at + 4 + klen], raw[at + 4 + klen:at + 4 + klen + vlen]
            cells.append((key, v if leaf else struct.unpack("<I", v)[0]))
        return cls(bool(leaf), cells, right)


class Pool:
    """Buffer pool: a few pages in memory, LRU, dirty pages are written when they must leave."""

    def __init__(self, path, frames):
        self.file, self.frames, self.pages, self.dirty = open(path, "w+b"), frames, {}, set()
        self.count, self.free, self.reads, self.writes = 0, [], 0, 0

    def get(self, number):
        if number in self.pages:
            self.pages[number] = self.pages.pop(number)   # most recently used goes last
        else:
            self.room()
            self.file.seek(number * PAGE)
            self.pages[number] = Page.unpack(self.file.read(PAGE))
            self.reads += 1
        return self.pages[number]

    def new(self, page):
        number = self.free.pop() if self.free else self.count
        self.count = max(self.count, number + 1)
        self.room()
        self.pages[number] = page
        self.dirty.add(number)
        return number

    def room(self):
        while len(self.pages) >= self.frames:
            old = next(iter(self.pages))
            self.write(old)
            del self.pages[old]

    def write(self, number):
        if number in self.dirty:                          # a real engine flushes the WAL up to this change first
            self.file.seek(number * PAGE)
            self.file.write(self.pages[number].pack())
            self.dirty.discard(number)
            self.writes += 1


class BTree:
    def __init__(self, path, frames=64, edge=False):
        self.pool, self.splits, self.edge = Pool(path, frames), 0, edge
        self.root = self.pool.new(Page())

    def child(self, page, key):
        i = bisect_right([k for k, _ in page.cells], key)     # cell (k, c): c holds the keys below k
        return (page.cells[i][1] if i < len(page.cells) else page.right), i

    def get(self, key):
        page = self.pool.get(self.root)
        while not page.leaf:
            page = self.pool.get(self.child(page, key)[0])
        i = bisect_left(page.cells, (key,))
        return page.cells[i][1] if i < len(page.cells) and page.cells[i][0] == key else None

    def put(self, key, value):
        path, number = [], self.root
        page = self.pool.get(number)
        while not page.leaf:
            path.append(number)
            number = self.child(page, key)[0]
            page = self.pool.get(number)
        i = bisect_left(page.cells, (key,))
        same = i < len(page.cells) and page.cells[i][0] == key
        page.cells[i:i + same] = [(key, value)]
        self.pool.dirty.add(number)
        while page.used() > PAGE:                         # split, and tell the parent
            self.splits += 1
            half = len(page.cells) // 2
            if self.edge and page.cells[-1][0] == key:    # growing keys: leave the left page full
                half = len(page.cells) - 1
            up = page.cells[half][0]
            if page.leaf:
                left = Page(True, page.cells[:half])
                page.cells = page.cells[half:]
            else:
                left = Page(False, page.cells[:half], page.cells[half][1])
                page.cells = page.cells[half + 1:]
            left_number = self.pool.new(left)
            self.pool.pages[number] = page                # keep it in the pool while we work
            self.pool.dirty.add(number)
            if not path:
                self.root = self.pool.new(Page(False, [(up, left_number)], number))
                return
            child, number = number, path.pop()
            page = self.pool.get(number)
            i = bisect_left(page.cells, (up,))
            page.cells.insert(i, (up, left_number))
            self.pool.dirty.add(number)

    def height(self):
        n, page = 1, self.pool.get(self.root)
        while not page.leaf:
            n, page = n + 1, self.pool.get(page.right)
        return n


def btree_run(keys, changes, frames, ordered=False, edge=False, seed=8):
    rng, truth, order = Random(seed), {}, list(range(keys))
    if not ordered:
        rng.shuffle(order)
    with TemporaryDirectory() as folder:
        tree = BTree(os.path.join(folder, "tree"), frames, edge)
        user = 0
        for i in range(changes):
            n = order[i] if i < keys else rng.randrange(keys)
            key, value = b"bike:%06d" % (2 * n), b"%06d" % i + b"." * 74
            tree.put(key, value)
            truth[key] = value
            user += len(key) + len(value)
        for number in list(tree.pool.dirty):
            tree.pool.write(number)
        written = tree.pool.writes
        tree.pool.reads = 0
        for _ in range(1500):
            key = b"bike:%06d" % (2 * rng.randrange(keys))
            assert tree.get(key) == truth.get(key)
        reads = tree.pool.reads / 1500
        live = sum(len(k) + len(v) for k, v in truth.items())
        result = {"write": written * PAGE / user, "space": tree.pool.count * PAGE / live, "reads": reads,
                  "height": tree.height(), "pages": tree.pool.count, "splits": tree.splits}
        tree.pool.file.close()
    return result


def btree():
    """Try: frames=8. Which number changes most: height, page reads or page writes?"""
    for title, args in [("load 8,000 keys in random order", dict(keys=8000, changes=8000, frames=64)),
                        ("load 8,000 keys in growing order", dict(keys=8000, changes=8000, frames=64, ordered=True)),
                        ("the same, new pages split at the edge", dict(keys=8000, changes=8000, frames=64, ordered=True, edge=True)),
                        ("60,000 changes, pool of 64 pages", dict(keys=8000, changes=60_000, frames=64)),
                        ("60,000 changes, pool holds all", dict(keys=8000, changes=60_000, frames=1000))]:
        r = btree_run(**args)
        print(f"   {title:<38} height {r['height']}, {r['pages']:>3} pages, page bytes per user byte {r['write']:5.2f}, "
              f"space {r['space']:.2f}, page reads per get {r['reads']:.2f}")
        if "pool of 64" in title:
            assert r["write"] > 20
    print("With a small pool, almost every change of 91 bytes writes a page of 4,096 bytes.")
    print("Left out: WAL, torn-page protection, latches, deletes that merge pages.")


# ---------------------------------------------------------------- 9. epochs

class Extents:
    """The storage under a key range. It remembers the highest epoch it has seen and refuses older ones."""

    def __init__(self, check=True):
        self.epoch, self.log, self.check = 0, [], check

    def seal(self, epoch):                                # a new owner calls this BEFORE it serves anyone
        self.epoch = max(self.epoch, epoch)
        return list(self.log)

    def append(self, epoch, record):
        if self.check and epoch < self.epoch:
            return False
        self.log.append(record)
        return True


def epochs():
    """Try: let the new owner serve before it calls seal(). Which record can get lost?"""
    for check in (False, True):
        store = Extents(check)
        store.seal(1)
        assert store.append(1, "scan-1 -> extent 7")      # owner A, epoch 1
        # A pauses (garbage collection, a frozen machine). The manager gives the range to B.
        known_to_b = store.seal(2)
        assert store.append(2, "scan-2 -> extent 9")      # owner B
        late = store.append(1, "scan-2 -> extent 7")      # A wakes up and still believes it is the owner
        print(f"storage checks epochs: {check!s:<5}  late write of the old owner accepted: {late!s:<5}  "
              f"log: {store.log}")
        assert late == (not check) and known_to_b == ["scan-1 -> extent 7"]
    print("The map tells clients where to go. Only the storage can stop an owner that does not know it lost.")


# ---------------------------------------------------------------- 10. erasure codes

EXP, LOG = [0] * 512, [0] * 256
_x = 1
for _i in range(255):
    EXP[_i] = EXP[_i + 255] = _x
    LOG[_x] = _i
    _x = _x << 1 ^ (0x11D if _x & 0x80 else 0)


def mul(a, b):
    return EXP[LOG[a] + LOG[b]] if a and b else 0


def inv(a):
    return EXP[255 - LOG[a]]


def rs_rows(k, m):
    """k rows that copy the data, then m rows of a Cauchy matrix: any k rows can be solved."""
    rows = [[int(i == j) for j in range(k)] for i in range(k)]
    return rows + [[inv((k + i) ^ j) for j in range(k)] for i in range(m)]


def rs_encode(shards, m):
    k, n = len(shards), len(shards[0])
    out = []
    for row in rs_rows(k, m)[k:]:
        tables = [bytes(mul(c, x) for x in range(256)) for c in row]
        moved = [int.from_bytes(s.translate(t), "big") for s, t in zip(shards, tables)]
        total = 0
        for part in moved:
            total ^= part
        out.append(total.to_bytes(n, "big"))
    return out


def rs_decode(have, k, m):
    """have: {shard number: bytes} with at least k entries. Returns the k data shards."""
    picks = sorted(have)[:k]
    a = [rs_rows(k, m)[i] + [int(r == c) for c in range(k)] for r, i in enumerate(picks)]
    for c in range(k):                                    # Gauss-Jordan in the field of 256 numbers
        p = next(r for r in range(c, k) if a[r][c])
        a[c], a[p] = a[p], a[c]
        d = inv(a[c][c])
        a[c] = [mul(d, x) for x in a[c]]
        for r in range(k):
            if r != c and a[r][c]:
                f = a[r][c]
                a[r] = [x ^ mul(f, y) for x, y in zip(a[r], a[c])]
    n, out = len(have[picks[0]]), []
    for row in a:
        total = 0
        for coef, i in zip(row[k:], picks):
            table = bytes(mul(coef, x) for x in range(256))
            total ^= int.from_bytes(have[i].translate(table), "big")
        out.append(total.to_bytes(n, "big"))
    return out


def coding():
    """Try: lose three shards of the 4 + 2 code. Which line fails, and why must it fail?"""
    a, b, c = b"bike", b"dock", b"ride"
    parity = bytes(x ^ y ^ z for x, y, z in zip(a, b, c))
    assert bytes(x ^ z ^ p for x, z, p in zip(a, c, parity)) == b
    print("XOR: parity of 3 parts rebuilds any single lost part")
    d1, d2 = 5, 9                                         # a line through (1, d1) and (2, d2), modulo 11
    line = lambda x: (d1 + (d2 - d1) * (x - 1)) % 11
    p3, p4 = line(3), line(4)
    slope = (p4 - p3) % 11
    assert ((p3 - 2 * slope) % 11, (p3 - slope) % 11) == (d1, d2)
    print(f"modulo 11: data {d1}, {d2} -> parity {p3}, {p4}; both data values come back from the parity alone")
    rng = Random(10)
    data = [rng.randbytes(50_000) for _ in range(4)]
    shards = data + rs_encode(data, 2)
    ways = 0
    for i in range(6):
        for j in range(i):
            left = {n: s for n, s in enumerate(shards) if n not in (i, j)}
            assert rs_decode(left, 4, 2) == data
            ways += 1
    print(f"Reed-Solomon 4 + 2: all {ways} ways to lose two of six shards were repaired; "
          f"space {6 / 4:.1f} times, three copies need 3.0")
    print("Repairing one shard of 50,000 bytes read", 4 * 50_000, "bytes. A plain copy reads 50,000.")


# ---------------------------------------------------------------- 11. scrubbing

def scrub():
    """Try: remove name and version from the checked bytes. Which of the three faults is missed?"""
    seal = lambda name, version, data: crc32(f"{name}|{version}|".encode() + data)
    rng = Random(11)
    index, disks = {}, [{}, {}, {}]
    for i in range(300):
        name, data = f"scan-{i:03}", rng.randbytes(2000)
        index[name] = (1, seal(name, 1, data), crc32(data))
        for d in disks:
            d[name] = data
    old = disks[2]["scan-040"]
    new = rng.randbytes(2000)
    index["scan-040"] = (2, seal("scan-040", 2, new), crc32(new))
    disks[0]["scan-040"] = disks[1]["scan-040"] = new     # disk 2 lost this write and said "ok"
    flipped = bytearray(disks[1]["scan-007"])
    flipped[1234] ^= 4
    disks[1]["scan-007"] = bytes(flipped)                 # one bit
    disks[0]["scan-100"] = disks[0]["scan-101"]           # a write that landed in the wrong place
    found = []
    for number, disk in enumerate(disks):
        for name, data in disk.items():
            version, expected, _ = index[name]
            if seal(name, version, data) != expected:
                good = next(d[name] for d in disks if seal(name, version, d[name]) == expected)
                disk[name] = good
                found.append((number, name))
    print("scrubber repaired:", found)
    assert found == [(0, "scan-100"), (1, "scan-007"), (2, "scan-040")]
    assert old != disks[2]["scan-040"] and disks[0]["scan-100"] == disks[1]["scan-100"]
    print("The lost write and the misplaced write have perfect bytes. Only the check from the index finds them.")


# ---------------------------------------------------------------- 12. durability

def simulate(copies, fail, repair, groups, rng):
    """Mean time until all copies of a group are gone. One repair at a time, all times exponential."""
    total = 0.0
    for _ in range(groups):
        down, t = 0, 0.0
        while down < copies:
            up_rate = (copies - down) / fail
            fix_rate = 1 / repair if down else 0
            t += rng.expovariate(up_rate + fix_rate)
            down += 1 if rng.random() < up_rate / (up_rate + fix_rate) else -1
        total += t
    return total / groups


def durability():
    """Try: repair twice as slowly. By which factor does the three-copy line fall?"""
    rng = Random(12)
    print("disks that fail every 1,000 hours, repair takes 20 hours (far too bad, so that we can watch it)")
    for copies, groups in ((2, 4000), (3, 700)):
        seen = simulate(copies, 1000, 20, groups, rng)
        formula = 1000 ** 2 / (2 * 20) if copies == 2 else 1000 ** 3 / (6 * 20 ** 2)
        print(f"   {copies} copies: simulated {seen:10,.0f} hours, short formula {formula:10,.0f}")
        assert 0.8 < seen / formula < 1.3
    hours = 8766
    fail = hours / 0.0136                                 # 1.36 percent of disks per year
    for repair in (24, 2):
        loss = hours / (fail ** 3 / (6 * repair ** 2))
        print(f"real disks, three copies, repair in {repair:>2} h: a group is lost with chance {loss:.1e} per year")
    event = 1e-6
    print(f"now add one event per million years that destroys all three at once: {event:.0e} per year")
    print("The formula's nines are gone. The model assumed that disks fail alone.")


SECTIONS = {"replace": replace, "sync": sync, "frame": frame_section, "ranges": ranges, "bitcask": bitcask,
            "cleaning": cleaning, "lsm": lsm, "btree": btree, "epochs": epochs, "coding": coding,
            "scrub": scrub, "durability": durability}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
