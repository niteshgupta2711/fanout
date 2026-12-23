"""06 Distributed Coordination lab: small versions of the real mechanisms.

    python3 lab.py            every section
    python3 lab.py suspect    noisy heartbeats: a fixed timeout against phi
    python3 lab.py clocks     Lamport and vector clocks checked against cause and effect
    python3 lab.py crdt       a counter and a set that merge in any order
    python3 lab.py history    which consistency models allow this history?
    python3 lab.py raft       elections and a log under loss, cuts and crashes
    python3 lab.py oldterm    the entry that a new leader must not count
    python3 lab.py paxos      one decision, and the bug of skipping one step
    python3 lab.py lease      a paused client, without and with a fencing token
    python3 lab.py twopc      a coordinator that dies between two messages
    python3 lab.py gossip     rounds until everyone knows, against the formula
    python3 lab.py merkle     find 3 different rows among 65,536
    python3 lab.py lookup     Chord and Kademlia: steps to find an owner

Python standard library only. Every random choice has a fixed seed.
"""

import heapq
import math
import sys
from hashlib import sha256
from itertools import combinations
from random import Random
from statistics import mean, pstdev


# ---------------------------------------------------------------- suspect
def suspect():
    """A live machine sends a heartbeat every second. Now and then it pauses."""
    rnd = Random(4)
    gaps = []
    for _ in range(40_000):
        pause = rnd.uniform(1, 6) if rnd.random() < 0.002 else 0
        gaps.append(max(0.05, rnd.gauss(1.0, 0.1)) + pause)
    print("  fixed timeout   false alarms in 40,000 beats   seconds until a real crash is noticed (worst)")
    last = 10**9
    for limit in (1.5, 2, 3, 5, 8):
        wrong = sum(g > limit for g in gaps)
        assert wrong <= last                     # a longer wait never adds false alarms
        last = wrong
        print(f"  {limit:>8} s {wrong:>20} {limit:>38}")

    def phi(silence, m, s):                      # how surprising is this silence?
        late = 0.5 * math.erfc((silence - m) / (s * math.sqrt(2)))
        return -math.log10(max(late, 1e-300))

    print("  phi for a silence of 1.5 s on two links with a mean gap of 1 s:")
    calm, wild = phi(1.5, 1.0, 0.1), phi(1.5, 1.0, 0.4)
    print(f"    steady link (spread 0.1 s): {calm:.1f}      shaky link (spread 0.4 s): {wild:.1f}")
    assert calm > 6 > 1 > wild * 0.9
    print("  The same silence is alarming on one link and normal on the other. A fixed number cannot say that.")
    print("  Try: raise the pause chance from 0.002 to 0.02. Which timeouts still look usable?")


# ---------------------------------------------------------------- clocks
def clocks():
    rnd = Random(7)
    n, events, inbox = 4, [], [[] for _ in range(4)]
    lam, vec, last = [0] * n, [[0] * n for _ in range(n)], [None] * n
    parents = []
    for i in range(160):
        p = rnd.randrange(n)
        kind = rnd.choice(("local", "send", "receive"))
        if kind == "receive" and not inbox[p]:
            kind = "local"
        up = [last[p]] if last[p] is not None else []
        if kind == "receive":
            src, ml, mv = inbox[p].pop(rnd.randrange(len(inbox[p])))
            lam[p] = max(lam[p], ml)
            vec[p] = [max(a, b) for a, b in zip(vec[p], mv)]
            up.append(src)
        lam[p] += 1
        vec[p][p] += 1
        events.append((lam[p], tuple(vec[p])))
        parents.append(up)
        last[p] = i
        if kind == "send":
            inbox[rnd.choice([q for q in range(n) if q != p])].append((i, lam[p], tuple(vec[p])))
    before = [set() for _ in events]             # the truth: everything that can have influenced event i
    for i, up in enumerate(parents):
        for j in up:
            before[i] |= before[j] | {j}
    less = lambda a, b: a != b and all(x <= y for x, y in zip(a, b))
    fooled = together = 0
    for i, j in combinations(range(len(events)), 2):
        cause = i in before[j]
        assert cause == less(events[i][1], events[j][1])                  # vectors: exactly cause and effect
        assert not less(events[j][1], events[i][1])
        if cause:
            assert events[i][0] < events[j][0]                            # Lamport: one direction only
        else:
            together += 1
            fooled += events[i][0] != events[j][0]
    pairs = len(events) * (len(events) - 1) // 2
    print(f"  {len(events)} events on {n} machines, {pairs:,} pairs, {together:,} of them concurrent")
    print("  vector clocks: right about every pair")
    print(f"  Lamport numbers differ for {fooled:,} concurrent pairs. There 'smaller' does not mean 'caused'.")
    print("  Try: forget the max() with the message's number. Which assert fails first?")


# ---------------------------------------------------------------- crdt
class ORSet:
    """Observed-remove set: every add gets a new tag, a remove deletes only the tags it has seen."""

    def __init__(self, name):
        self.name, self.n, self.adds, self.gone = name, 0, set(), set()

    def add(self, x):
        self.n += 1
        self.adds.add((x, self.name, self.n))

    def remove(self, x):
        self.gone |= {t for t in self.adds if t[0] == x}

    def merge(self, other):
        self.adds |= other.adds
        self.gone |= other.gone

    def value(self):
        return {t[0] for t in self.adds - self.gone}


def crdt():
    rnd = Random(3)
    for _ in range(300):                         # G-counter: one slot per machine, merge = max per slot
        c = [[0, 0, 0] for _ in range(3)]
        added = 0
        for _ in range(20):
            i, j = rnd.randrange(3), rnd.randrange(3)
            if rnd.random() < 0.5:
                c[i][i] += 1
                added += 1
            else:
                c[i] = [max(a, b) for a, b in zip(c[i], c[j])]
        for _ in range(2):
            for i in range(3):
                for j in rnd.sample(range(3), 3):
                    c[i] = [max(a, b) for a, b in zip(c[i], c[j])]
        assert c[0] == c[1] == c[2] and sum(c[0]) == added
    print("  G-counter: 300 random schedules with repeated and reordered merges, never lost or doubled a count")

    a, b = ORSet("a"), ORSet("b")
    a.add("milk")
    b.merge(a)
    a.remove("milk")                             # a removes the milk it has seen
    b.add("milk")                                # at the same time b adds milk again
    a.merge(b)
    b.merge(a)
    assert a.value() == b.value() == {"milk"}
    print("  OR-set: remove and add at the same time -> both sides keep", a.value())

    base, x, y = 10, 10, 10                      # last writer wins on a plain number
    x, y = base + 1, base + 1
    winner = max((1.001, x), (1.002, y))[1]
    print(f"  Last writer wins on a plain counter: 10, plus 1 here, plus 1 there = {winner}. One count is gone.")
    assert winner == 11
    print("  Try: merge the G-counter with + instead of max. Which property of the merge is broken?")


# ---------------------------------------------------------------- history
def allowed(ops, realtime):
    """Is there one order of all operations that explains every read?
    op = (client, start, end, 'w' or 'r', register, value). realtime=True: linearizable, else sequential."""
    def first(a, b):
        return a[2] < b[1] if realtime else a[0] == b[0] and a[1] < b[1]

    def go(left, state):
        if not left:
            return True
        for op in left:
            if any(first(o, op) for o in left if o is not op):
                continue                         # something else must come earlier
            _, _, _, kind, reg, val = op
            rest = [o for o in left if o is not op]
            if kind == "w" and go(rest, {**state, reg: val}):
                return True
            if kind == "r" and state.get(reg, 0) == val and go(rest, state):
                return True
        return False
    return go(ops, {})


def history():
    cases = {
        "read during the write sees old, later read sees new": [
            ("A", 0, 10, "w", "x", 1), ("B", 2, 4, "r", "x", 0), ("C", 5, 7, "r", "x", 1)],
        "new, then old again (two readers)": [
            ("A", 0, 10, "w", "x", 1), ("B", 2, 4, "r", "x", 1), ("C", 5, 7, "r", "x", 0)],
        "write finished, another client still reads old": [
            ("A", 0, 2, "w", "x", 1), ("B", 5, 7, "r", "x", 0)],
        "one client reads new, then old": [
            ("A", 0, 10, "w", "x", 1), ("B", 2, 4, "r", "x", 1), ("B", 5, 7, "r", "x", 0)],
    }
    want = [(True, True), (False, True), (False, True), (False, False)]
    print(f"  {'history':<54}linearizable  sequential")
    for (name, ops), expected in zip(cases.items(), want):
        got = allowed(ops, True), allowed(ops, False)
        assert got == expected
        print(f"  {name:<54}{'yes' if got[0] else 'no':<14}{'yes' if got[1] else 'no'}")
    two = [("A", 0, 1, "w", "x", 1), ("A", 2, 3, "r", "y", 0), ("B", 0, 1, "w", "y", 1), ("B", 2, 3, "r", "x", 0)]
    each = [allowed([o for o in two if o[4] == reg], False) for reg in "xy"]
    both = allowed(two, False)
    print(f"  two registers, each alone sequential: {each}, both together: {both}")
    assert each == [True, True] and not both     # sequential consistency does not compose
    lin = [allowed([o for o in two if o[4] == reg], True) for reg in "xy"]
    assert lin == [False, False]
    print("  Try: let B read x = 1. Is the pair sequential now? Is it linearizable?")


# ---------------------------------------------------------------- raft
class Raft:
    """Election and log replication, on top of a network that delays, drops and cuts."""

    def __init__(self, n, seed, drop=0.05):
        self.n, self.rnd, self.drop = n, Random(seed), drop
        self.now, self.seq, self.queue = 0, 0, []
        self.group = [0] * n                     # machines in different groups cannot talk
        self.up = [True] * n
        self.term, self.vote = [0] * n, [None] * n               # on disk
        self.log = [[] for _ in range(n)]                        # on disk: (term, command)
        self.role, self.commit = ["follower"] * n, [0] * n       # in memory
        self.votes, self.next, self.match = [set() for _ in range(n)], [None] * n, [None] * n
        self.timer = [0] * n
        self.ledger, self.leaders, self.accepted = {}, {}, set()
        for i in range(n):
            self.reset(i)

    def at(self, delay, what, *args):
        self.seq += 1
        heapq.heappush(self.queue, (self.now + delay, self.seq, what, args))

    def send(self, a, b, what, *args):
        if self.rnd.random() >= self.drop:
            self.at(self.rnd.uniform(1, 12), "message", a, b, what, args)

    def reset(self, i):
        self.timer[i] += 1
        self.at(self.rnd.uniform(150, 300), "timeout", i, self.timer[i])

    def newer(self, i, term):
        if term > self.term[i]:
            self.term[i], self.vote[i], self.role[i] = term, None, "follower"

    def run(self, until):
        while self.queue and self.queue[0][0] <= until:
            self.now, _, what, args = heapq.heappop(self.queue)
            if what == "timeout":
                i, t = args
                if self.up[i] and t == self.timer[i] and self.role[i] != "leader":
                    self.campaign(i)
            elif what == "beat":
                i, term = args
                if self.up[i] and self.role[i] == "leader" and self.term[i] == term:
                    self.replicate(i)
                    self.at(40, "beat", i, term)
            else:
                a, b, name, rest = args
                if self.up[b] and self.group[a] == self.group[b]:
                    getattr(self, name)(b, a, *rest)
        self.now = until

    def campaign(self, i):
        self.term[i] += 1
        self.role[i], self.vote[i], self.votes[i] = "candidate", i, {i}
        self.reset(i)
        last = self.log[i][-1][0] if self.log[i] else 0
        for j in range(self.n):
            if j != i:
                self.send(i, j, "ask_vote", self.term[i], last, len(self.log[i]))

    def ask_vote(self, i, cand, term, last_term, length):
        self.newer(i, term)
        mine = (self.log[i][-1][0] if self.log[i] else 0, len(self.log[i]))
        yes = term == self.term[i] and self.vote[i] in (None, cand) and (last_term, length) >= mine
        if yes:
            self.vote[i] = cand
            self.reset(i)
        self.send(i, cand, "got_vote", self.term[i], term, yes)

    def got_vote(self, i, voter, term, asked, yes):
        self.newer(i, term)
        if self.role[i] == "candidate" and asked == self.term[i] and yes:
            self.votes[i].add(voter)
            if len(self.votes[i]) > self.n // 2:
                assert self.leaders.setdefault(self.term[i], i) == i      # one leader per term
                self.role[i] = "leader"
                self.next[i], self.match[i] = [len(self.log[i])] * self.n, [0] * self.n
                self.log[i].append((self.term[i], "no-op"))               # an entry of its own term
                self.at(0, "beat", i, self.term[i])

    def replicate(self, i):
        for j in range(self.n):
            if j != i:
                k = self.next[i][j]
                prev = self.log[i][k - 1][0] if k else 0
                self.send(i, j, "append", self.term[i], k, prev, self.log[i][k:k + 8], self.commit[i])

    def append(self, i, leader, term, k, prev, entries, commit):
        self.newer(i, term)
        if term < self.term[i]:
            return self.send(i, leader, "appended", self.term[i], term, False, 0)
        self.role[i] = "follower"
        self.reset(i)
        log = self.log[i]
        if k > len(log) or k and log[k - 1][0] != prev:                   # the entry before must match
            return self.send(i, leader, "appended", self.term[i], term, False, 0)
        for d, entry in enumerate(entries):
            if k + d < len(log) and log[k + d][0] != entry[0]:
                assert k + d >= self.commit[i]                            # never cut a committed entry
                del log[k + d:]
            if k + d >= len(log):
                log.append(entry)
        self.learn(i, min(commit, k + len(entries)))
        self.send(i, leader, "appended", self.term[i], term, True, k + len(entries))

    def appended(self, i, who, term, asked, ok, upto):
        self.newer(i, term)
        if self.role[i] != "leader" or asked != self.term[i]:
            return
        if not ok:
            self.next[i][who] = max(0, self.next[i][who] - 1)
            return
        self.match[i][who] = max(self.match[i][who], upto)
        self.next[i][who] = max(self.next[i][who], upto)
        have = sorted(self.match[i][:i] + self.match[i][i + 1:] + [len(self.log[i])], reverse=True)
        best = have[self.n // 2]                                          # stored on a majority
        if best > self.commit[i] and self.log[i][best - 1][0] == self.term[i]:
            self.learn(i, best)

    def learn(self, i, upto):
        for k in range(self.commit[i], max(self.commit[i], upto)):
            entry = self.log[i][k]
            assert self.ledger.setdefault(k, entry) == entry              # a committed place never changes
            self.accepted.add(entry[1])
        self.commit[i] = max(self.commit[i], upto)

    def client(self, command):
        for i in range(self.n):
            if self.up[i] and self.role[i] == "leader":
                self.log[i].append((self.term[i], command))               # an old leader takes it too

    def crash(self, i):
        self.up[i] = False

    def restart(self, i):
        self.up[i], self.role[i], self.commit[i] = True, "follower", 0    # term, vote and log were on disk
        self.reset(i)


def raft():
    total = lost = elections = 0
    for seed in range(25):
        c, rnd, asked = Raft(5, seed), Random(1000 + seed), []
        for step in range(60):
            c.run(c.now + 60)
            command = f"s{seed}-{step}"
            asked.append(command)
            c.client(command)
            event = rnd.random()
            if event < 0.10:
                c.group = [rnd.randrange(2) for _ in range(5)]            # cut the network in two
            elif event < 0.25:
                c.group = [0] * 5
            elif event < 0.32 and sum(c.up) > 3:
                c.crash(rnd.choice([i for i in range(5) if c.up[i]]))
            elif event < 0.45:
                for i in range(5):
                    if not c.up[i]:
                        c.restart(i)
        c.group = [0] * 5
        for i in range(5):
            if not c.up[i]:
                c.restart(i)
        c.run(c.now + 4000)
        assert len({tuple(l) for l in c.log}) == 1                        # healed: five equal logs
        assert min(c.commit) == len(c.log[0]) == len(c.ledger)
        survived = {cmd for _, cmd in c.log[0]}
        assert c.accepted <= survived                                     # committed means kept
        total += len(asked)
        lost += len([x for x in asked if x not in survived])
        elections += len(c.leaders)
    print(f"  25 runs with 5 machines, cuts, crashes and 5% lost messages: {elections} elections won")
    print(f"  {total} commands sent, {lost} never committed (their clients got no 'done'), 0 committed ones lost")
    print("  every term had at most one leader, and all five logs were equal in the end")
    print("  Try: let ask_vote() ignore the logs (yes = first come, first served). Which assert stops you?")


# ---------------------------------------------------------------- oldterm
def oldterm():
    """Five machines. A log is a list of terms. S1 was leader in term 2, S5 in term 3."""
    def wins(cand, logs, voters):
        key = lambda l: (l[-1], len(l))
        yes = [v for v in voters if key(logs[cand]) >= key(logs[v])]
        return len(yes) >= 3

    logs = {1: [1, 2], 2: [1, 2], 3: [1], 4: [1], 5: [1, 3]}
    print("  start of term 4: S1", logs[1], "S2", logs[2], "S3", logs[3], "S4", logs[4], "S5", logs[5])
    assert wins(1, logs, [1, 2, 3, 4])
    logs[3] = [1, 2]                                                      # leader S1 copies its old entry
    copies = sum(l[1:2] == [2] for l in logs.values())
    print(f"  S1 leads term 4 and copies entry (index 2, term 2). It is now on {copies} of 5 machines.")
    assert copies == 3
    assert wins(5, logs, [2, 3, 4, 5])                                    # S5 is still electable!
    after = {k: ([1, 3] if k != 1 else v) for k, v in logs.items()}
    print("  S1 crashes. S5 wins term 5 with votes from S3, S4 and itself:", "its last term 3 beats 2.")
    print("  S5 replaces index 2 everywhere:", after)
    print("  So 'on 3 of 5' was not safe for an entry from an old term.")
    logs2 = {1: [1, 2, 4], 2: [1, 2, 4], 3: [1, 2, 4], 4: [1], 5: [1, 3]}
    assert not wins(5, logs2, [1, 2, 3, 4, 5])                            # now S5 cannot win
    print("  With one entry of term 4 on the same three machines, S5 can win at most S4 and itself.")
    print("  Try: give S4 the entry of term 2 instead of an entry of term 4. Can S5 still win?")


# ---------------------------------------------------------------- paxos
def paxos_run(seed, adopt=True):
    """Three acceptors, three proposers, random order, loss and retries. Returns the set of chosen values."""
    rnd = Random(seed)
    acc = [{"promised": 0, "n": 0, "v": None} for _ in range(3)]
    prop = [{"n": i + 1, "v": f"v{i}", "own": f"v{i}", "phase": 1, "got": {}} for i in range(3)]
    count, chosen = {}, set()
    for _ in range(160):
        i, a = rnd.randrange(3), rnd.randrange(3)
        p, s = prop[i], acc[a]
        if rnd.random() < 0.06:                                           # give up, use a larger number
            prop[i] = {"n": p["n"] + 3, "v": p["own"], "own": p["own"], "phase": 1, "got": {}}
            continue
        if rnd.random() < 0.2:
            continue                                                      # message lost
        if p["phase"] == 1 and p["n"] > s["promised"]:
            s["promised"] = p["n"]
            p["got"][a] = (s["n"], s["v"])
            if len(p["got"]) == 2:
                n, v = max(p["got"].values(), key=lambda x: x[0])
                if adopt and v is not None:
                    p["v"] = v                                            # the step everyone forgets
                p["phase"] = 2
        elif p["phase"] == 2 and p["n"] >= s["promised"]:
            s["promised"], s["n"], s["v"] = p["n"], p["n"], p["v"]
            count.setdefault((p["n"], p["v"]), set()).add(a)
            if len(count[p["n"], p["v"]]) == 2:
                chosen.add(p["v"])
    return chosen


def paxos():
    runs = 20_000
    good = [paxos_run(s) for s in range(runs)]
    assert all(len(c) <= 1 for c in good)
    print(f"  {runs:,} random schedules: decided in {sum(map(len, good)):,}, never two different values")
    bad = sum(len(paxos_run(s, adopt=False)) > 1 for s in range(2000))
    assert bad > 0
    print(f"  without 'adopt the value you were told about': {bad} of 2,000 schedules decide twice")
    print("  Try: let a proposer continue with 1 promise instead of 2. How soon do two values appear?")


# ---------------------------------------------------------------- lease
class Store:
    def __init__(self, fenced):
        self.fenced, self.highest, self.value = fenced, 0, None

    def write(self, token, value):
        if self.fenced and token < self.highest:
            return "refused"
        self.highest, self.value = max(self.highest, token), value
        return "ok"


def lease():
    for fenced in (False, True):
        store, token, holder, until = Store(fenced), 0, None, 0

        def acquire(who, now, ttl=10):
            nonlocal token, holder, until
            if holder and now < until:
                return None
            token, holder, until = token + 1, who, now + ttl
            return token

        a = acquire("A", 0)
        assert acquire("B", 5) is None                                    # still leased
        # A checks its lease at t=9 (fine), then its program is frozen until t=15.
        b = acquire("B", 11)
        first = store.write(b, "B's result")
        second = store.write(a, "A's old result")
        print(f"  {'with fencing' if fenced else 'no fencing  '}: B (token {b}) -> {first}, A (token {a}) wakes up -> {second}, stored: {store.value}")
        assert (store.value == "B's result") == fenced
    early = Store(True)
    early.write(1, "A again")                                             # B holds token 2 but has not written yet
    print("  gap: the store has never seen token 2, so a late write with token 1 is still accepted:", early.value)
    print("  Repair: B's first act is a write that only raises the stored number.")
    early.write(2, early.value)
    assert early.write(1, "too late") == "refused"
    print("  Try: compare with <= instead of <. What happens to B's second write?")


# ---------------------------------------------------------------- twopc
def twopc():
    """Seat on one machine, money on another. The coordinator crashes at a chosen point."""
    def run(crash, voters=("yes", "yes")):
        state, disk = {"seat": "working", "money": "working"}, None
        for part, answer in zip(state, voters):
            state[part] = "prepared" if answer == "yes" else "aborted"
        if crash == "before decision":
            return state, disk
        disk = "commit" if all(v == "yes" for v in voters) else "abort"
        for i, part in enumerate(state):
            if crash == "after first message" and i == 1:
                return state, disk
            if state[part] == "prepared":
                state[part] = disk + ("ted" if disk == "commit" else "ed")
        return state, disk

    for crash in (None, "before decision", "after first message"):
        state, disk = run(crash)
        blocked = [p for p, s in state.items() if s == "prepared"]
        print(f"  crash {str(crash):<20} {state}  decision on disk: {disk}  blocked: {blocked or 'nobody'}")
    s1, _ = run("before decision")
    s2, _ = run("after first message")
    assert s1["money"] == s2["money"] == "prepared"                       # the same view, two different truths
    assert s1["seat"] == "prepared" and s2["seat"] == "committed"
    print("  'money' sees the same thing in the last two rows. In one of them the seat is sold already,")
    print("  so 'money' may neither commit nor give up alone. It keeps its locks and waits.")
    print("  Try: let 'money' abort after 30 s. In which row does that sell a seat for nothing?")


# ---------------------------------------------------------------- gossip
def gossip():
    rnd = Random(5)
    print("  machines   push only   formula log2 n + ln n   push and pull   messages per machine and round")
    for n in (100, 1_000, 10_000):
        rounds = {"push": [], "both": []}
        for mode in rounds:
            for _ in range(12 if n < 10_000 else 5):
                know, r = {0}, 0
                while len(know) < n:
                    new = set(know)
                    for i in range(n):
                        j = rnd.randrange(n)
                        if i in know:
                            new.add(j)
                        elif mode == "both" and j in know:
                            new.add(i)
                    know, r = new, r + 1
                rounds[mode].append(r)
        a, b = mean(rounds["push"]), mean(rounds["both"])
        formula = math.log2(n) + math.log(n)
        print(f"  {n:>8,} {a:>11.1f} {formula:>23.1f} {b:>15.1f} {1:>24}")
        assert abs(a - formula) < 3 and b < a
    print("  Try: let 30% of the messages get lost. By how many rounds does it grow? (Less than you think.)")


# ---------------------------------------------------------------- merkle
def merkle():
    h = lambda *x: sha256("|".join(map(str, x)).encode()).hexdigest()[:16]

    def tree(rows):
        levels = [[h(r) for r in rows]]
        while len(levels[-1]) > 1:
            low = levels[-1]
            levels.append([h(low[i], low[i + 1]) for i in range(0, len(low), 2)])
        return levels[::-1]

    n, rnd = 65_536, Random(2)
    a = [f"row{i}=ok" for i in range(n)]
    b = a[:]
    wrong = sorted(rnd.sample(range(n), 3))
    for i in wrong:
        b[i] += "?"
    ta, tb, look, asked = tree(a), tree(b), [0], 0
    for depth in range(len(ta)):
        asked += len(look)
        differ = [i for i in look if ta[depth][i] != tb[depth][i]]
        look = [c for i in differ for c in (2 * i, 2 * i + 1)] if depth < len(ta) - 1 else differ
    assert look == wrong
    print(f"  {n:,} rows, 3 differ at {look}: found by comparing {asked} hashes instead of {n:,}")
    assert asked <= 2 * 3 * 16 + 1
    print("  Try: change 3 neighbouring rows instead of 3 random ones. Fewer or more comparisons?")


# ---------------------------------------------------------------- lookup
def lookup():
    rnd, bits = Random(8), 32
    size = 1 << bits
    print("  machines   Chord steps   (1/2) log2 n   Kademlia steps   contacts kept per machine (Kademlia)")
    for n in (64, 512, 4096):
        ids = sorted(rnd.sample(range(size), n))

        def owner(k):                                                     # first machine at or after k
            lo, hi = 0, n
            while lo < hi:
                mid = (lo + hi) // 2
                lo, hi = (mid + 1, hi) if ids[mid] < k else (lo, mid)
            return ids[lo % n]

        def chord(start, key):
            at, steps, goal = start, 0, owner(key)
            while at != goal:
                left = (key - at) % size
                nxt = owner((at + 1) % size)
                for i in range(bits - 1, -1, -1):                         # longest finger that stays before the key
                    f = owner((at + (1 << i)) % size)
                    if 0 < (f - at) % size < left:
                        nxt = f
                        break
                at, steps = nxt, steps + 1
            return steps

        contacts = {}

        def buckets(me):                                                  # a few random contacts per distance class
            if me not in contacts:
                b = {}
                for x in ids:
                    if x != me:
                        b.setdefault((x ^ me).bit_length(), []).append(x)
                contacts[me] = {d: rnd.sample(xs, min(8, len(xs))) for d, xs in b.items()}
            return contacts[me]

        def kademlia(start, key):
            at, steps, goal = start, 0, min(ids, key=lambda x: x ^ key)
            while at != goal:
                known = [x for xs in buckets(at).values() for x in xs]
                best = min(known, key=lambda x: x ^ key)
                assert best ^ key < at ^ key                              # every step gets closer
                at, steps = best, steps + 1
            return steps

        tries = [(rnd.choice(ids), rnd.randrange(size)) for _ in range(60)]
        c, k = mean(chord(*t) for t in tries), mean(kademlia(*t) for t in tries)
        kept = mean(sum(map(len, b.values())) for b in contacts.values())
        print(f"  {n:>8,} {c:>13.1f} {math.log2(n) / 2:>14.1f} {k:>16.1f} {kept:>22.0f}")
        assert c < math.log2(n) and k < math.log2(n)
    print("  Try: keep 1 contact per distance class instead of 8. How many steps does Kademlia need then?")


SECTIONS = {f.__name__: f for f in (suspect, clocks, crdt, history, raft, oldterm, paxos, lease, twopc, gossip, merkle, lookup)}

if __name__ == "__main__":
    if len(sys.argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif len(sys.argv) == 2 and sys.argv[1] in SECTIONS:
        SECTIONS[sys.argv[1]]()
    else:
        raise SystemExit(__doc__)
