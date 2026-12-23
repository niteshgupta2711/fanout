"""Monte Carlo Tree Search lab: every mechanism in the workbook, built small enough to read.

    python3 lab.py            every section
    python3 lab.py space      why 10^60 cannot be enumerated, and why the exponent hardly matters
    python3 lab.py hoeffding  the bound against the true tail, and where the UCB square root comes from
    python3 lab.py bandit     greedy, epsilon-greedy and UCB1 on the same arms
    python3 lab.py bound      the UCB1 pull-count bound, measured
    python3 lab.py flat       flat Monte Carlo converging, accurately, to the wrong number
    python3 lab.py mcts       MCTS from scratch: the same tree, solved
    python3 lab.py tune       what the exploration constant does to the shape of the tree
    python3 lab.py widen      progressive widening at a node with 40,000 children
    python3 lab.py simple     naming the best arm is not the same job as earning the most
    python3 lab.py retro      an AND/OR retrosynthesis search: minimum at molecules, sum at reactions
    python3 lab.py sparse     the all-or-nothing reward that turns MCTS into breadth-first search
    python3 lab.py chain      the Coquelin and Munos chain, where UCT stalls

Python standard library only. Nothing is written to disk and nothing uses the network.
Every section ends with a "Try" line: a change to make, and what to predict before you run it.
"""

from math import ceil, comb, exp, log, log10, sqrt
from random import Random
from sys import argv

# ----------------------------------------------------------------------------- helpers

UNIVERSE_SECONDS = 13.8e9 * 3.156e7          # 13.8 billion years


def human(seconds):
    """Say a duration in units a person can hold."""
    if seconds < 60:
        return f"{seconds:.3g} seconds"
    if seconds < 86400:
        return f"{seconds / 60:.3g} minutes"
    if seconds < 3.156e7:
        return f"{seconds / 86400:.3g} days"
    if seconds < UNIVERSE_SECONDS:
        return f"{seconds / 3.156e7:.3g} years"
    return f"{seconds / UNIVERSE_SECONDS:.3g} times the age of the universe"


def argmax(values, rnd):
    """Index of the largest value, with ties broken at random rather than by position."""
    best = max(values)
    return rnd.choice([i for i, v in enumerate(values) if v == best])


# ----------------------------------------------------------------------------- 1. space

def space():
    print("the published estimates of drug-like chemical space, enumerated at 1e9 per second")
    for label, count in (("GDB-11, counted          ", 26.4e6),
                         ("GDB-13, counted          ", 977e6),
                         ("GDB-17, counted          ", 166.4e9),
                         ("Ertl 2003, estimated     ", 1e23),
                         ("Polishchuk 2013, estimate", 1e33),
                         ("Bohacek 1996, estimated  ", 1e60)):
        print(f"   {label}  10^{log10(count):5.1f}   {human(count / 1e9)}")

    print("\n   the three counted rows are enumerations; the other three are constructions")
    assert 166.4e9 / 1e9 < 180, "the largest enumerated space should take under three minutes"
    assert 1e60 / 1e9 / UNIVERSE_SECONDS > 1e33

    print("\n   a thousandfold faster computer, applied to the smallest estimate:")
    print(f"      1e23 at 1e9/s  = {human(1e23 / 1e9)}")
    print(f"      1e23 at 1e12/s = {human(1e23 / 1e12)}")
    print("   still far beyond reach, so the exponent is not what the argument rests on")

    print("\n   Try: set the rate to 1e15 per second, which no instrument approaches, and")
    print("   predict first whether 10^23 becomes feasible. It does not.")


# ----------------------------------------------------------------------------- 2. hoeffding

def hoeffding():
    def exact_tail(n, a):
        """P(average of n fair coins >= 1/2 + a), computed exactly."""
        need = (0.5 + a) * n
        return sum(comb(n, k) for k in range(n + 1) if k >= need) / 2 ** n

    print("Hoeffding's bound against the true tail, for a fair coin")
    print("      n     a      true tail    bound e^(-2na^2)   slack")
    for n, a in ((10, 0.30), (30, 0.15), (100, 0.10), (400, 0.05), (1000, 0.05)):
        true, bound = exact_tail(n, a), exp(-2 * n * a * a)
        assert true <= bound + 1e-12, "the bound must hold"
        print(f"   {n:>5}  {a:.2f}   {true:10.6f}   {bound:14.6f}   {bound / true:5.1f}x")

    print("\n   the bound is loose, and it needs nothing about the distribution but its range")
    print("\n   now read it backwards, which is how a confidence radius is built:")
    for n in (30, 120, 600):
        radius = sqrt(log(1 / 0.05) / (2 * n))
        print(f"      n = {n:>4}:  95% radius = {radius:.4f}")
    print("   quadrupling the samples halves the radius, which is the 1/sqrt(n) in every UCB")

    # UCB1's choice of delta = t^-4 is what makes its constant sqrt(2) work
    t, s = 50, 10
    c_ts = sqrt(2 * log(t) / s)
    assert abs(exp(-2 * s * c_ts ** 2) - t ** -4) < 1e-15
    print(f"\n   with the bonus sqrt(2 ln t / s), Hoeffding gives exactly t^-4: "
          f"{exp(-2 * s * c_ts ** 2):.3e} = {t ** -4.0:.3e}")
    print("   that fourth power is what makes the proof's triple sum converge")

    print("\n   Try: change the 2 inside the square root to 1 and recompute the exponent.")
    print("   Predict the power of t you get, and whether sum over t of t^2 * t^-power converges.")


# ----------------------------------------------------------------------------- 3. bandit

ARMS = (0.34, 0.42, 0.50, 0.56, 0.60)


def _run_policy(kind, pulls, rnd, eps=0.1, c=1.41):
    n = [0] * len(ARMS)
    w = [0.0] * len(ARMS)
    regret = 0.0
    best = max(ARMS)
    for t in range(pulls):
        if 0 in n:
            i = n.index(0)
        elif kind == "greedy":
            i = argmax([w[k] / n[k] for k in range(len(ARMS))], rnd)
        elif kind == "epsilon":
            i = (rnd.randrange(len(ARMS)) if rnd.random() < eps
                 else argmax([w[k] / n[k] for k in range(len(ARMS))], rnd))
        else:
            i = argmax([w[k] / n[k] + c * sqrt(log(t + 1) / n[k]) for k in range(len(ARMS))], rnd)
        n[i] += 1
        w[i] += 1.0 if rnd.random() < ARMS[i] else 0.0
        regret += best - ARMS[i]
    return regret, n


def bandit():
    print(f"five arms paying {ARMS}, best is {max(ARMS)}")
    print("regret, and regret per 1,000 pulls, which is the number that matters\n")
    print("     pulls       greedy       eps-greedy          UCB1")
    print("                 total  /1k    total  /1k     total  /1k")
    rates = {}
    for pulls in (1000, 5000, 20000, 100000):
        reps = 40 if pulls <= 20000 else 8
        row = []
        for kind in ("greedy", "epsilon", "ucb"):
            total = sum(_run_policy(kind, pulls, Random(r))[0] for r in range(reps)) / reps
            row.append(total)
            rates.setdefault(kind, []).append(total / pulls * 1000)
        print(f"   {pulls:>7}   {row[0]:8.0f} {row[0] / pulls * 1000:5.1f}"
              f"   {row[1]:7.0f} {row[1] / pulls * 1000:5.1f}"
              f"   {row[2]:7.0f} {row[2] / pulls * 1000:5.1f}")

    print("\n   read the per-1,000 columns, not the totals:")
    print(f"      greedy      {rates['greedy'][0]:.1f} -> {rates['greedy'][-1]:.1f}   "
          "settles high: in most runs it locked onto a worse arm and pays its gap for ever")
    print(f"      eps-greedy  {rates['epsilon'][0]:.1f} -> {rates['epsilon'][-1]:.1f}   "
          "settles on a floor: it explores at a fixed rate for ever")
    print(f"      UCB1        {rates['ucb'][0]:.1f} -> {rates['ucb'][-1]:.1f}   "
          "still falling: sublinear, so the cost per pull tends to zero")

    assert rates["ucb"][-1] < rates["ucb"][0] / 4, "UCB1's per-pull cost should collapse"
    assert rates["greedy"][-1] > 3 * rates["ucb"][-1], "greedy's should stay far above it"

    print("\n   note that UCB1 is the WORST of the three early on. It explores deliberately,")
    print("   and only overtakes once the others are paying their permanent toll. At 20,000")
    print("   pulls epsilon-greedy is still ahead; by 100,000 UCB1 has passed it for good.")

    _, counts = _run_policy("ucb", 20000, Random(1))
    print(f"\n   UCB1's pull counts after 20,000: {counts}")
    share = counts[-1] / sum(counts)
    assert share > 0.6, "UCB1 should concentrate most pulls on the best arm"
    print(f"   {100 * share:.1f}% went to the best arm, and the worst arm got "
          f"{100 * counts[0] / sum(counts):.1f}%")

    print("\n   Try: set every arm to 0.5 and predict each policy's regret before running.")
    print("   All gaps are zero, so every policy scores exactly zero, however foolishly")
    print("   it plays. Regret measures what the gaps cost, not whether the choice was wise.")


# ----------------------------------------------------------------------------- 4. bound

def bound():
    print("the UCB1 theorem says E[T_i(n)] <= 8 ln n / gap^2 + 1 + pi^2/3")
    print("measured against the bound, 120 runs each\n")
    print("     gap        n    measured     bound   measured/bound")
    for gap in (0.1, 0.2, 0.4):
        arms = (0.6 - gap, 0.6)
        for n in (500, 4000):
            total = 0
            for r in range(120):
                rnd = Random(r)
                cnt = [0, 0]
                w = [0.0, 0.0]
                for t in range(n):
                    if 0 in cnt:
                        i = cnt.index(0)
                    else:
                        i = argmax([w[k] / cnt[k] + 1.41 * sqrt(log(t + 1) / cnt[k]) for k in (0, 1)], rnd)
                    cnt[i] += 1
                    w[i] += 1.0 if rnd.random() < arms[i] else 0.0
                total += cnt[0]
            measured = total / 120
            limit = 8 * log(n) / gap ** 2 + 1 + 3.14159265 ** 2 / 3
            print(f"   {gap:>6.2f}  {n:>7}   {measured:9.1f}  {limit:8.1f}   {measured / limit:9.2f}")
            assert measured <= limit, "the bound must hold"

    print("\n   the bound holds everywhere, and is loosest for SMALL gaps: at a gap of 0.10")
    print("   it allows about thirty times the pulls actually used, and exceeds n itself, so")
    print("   at that horizon it says nothing at all. It tightens as the gap grows.")
    print(f"\n   the additive constant 1 + pi^2/3 = {1 + 3.14159265 ** 2 / 3:.4f}, the whole price")
    print("   of every unlucky confidence interval over an infinite run")

    print("\n   Try: set the gap to 0.02 and n to 1000, and predict whether the bound says")
    print("   anything at all. 8 ln(1000)/0.0004 is 138,000, far more than the 1000 pulls available.")


# ----------------------------------------------------------------------------- the trap tree

KIDS = {"root": ["A", "B", "C"], "A": ["A1", "A2", "A3", "A4"], "B": ["B1", "B2"], "C": ["C1", "C2"]}
LEAF = {"A1": 0.05, "A2": 0.05, "A3": 0.05, "A4": 0.95, "B1": 0.62, "B2": 0.60, "C1": 0.30, "C2": 0.26}


def is_leaf(node):
    return node not in KIDS


def random_value(node):
    """What a node scores when every choice below it is made by coin flip."""
    if is_leaf(node):
        return LEAF[node]
    return sum(random_value(k) for k in KIDS[node]) / len(KIDS[node])


def best_value(node):
    """What a node scores when the best choice is made below it."""
    if is_leaf(node):
        return LEAF[node]
    return max(best_value(k) for k in KIDS[node])


def playout(node, rnd):
    while not is_leaf(node):
        node = rnd.choice(KIDS[node])
    return 1.0 if rnd.random() < LEAF[node] else 0.0


# ----------------------------------------------------------------------------- 5. flat

def flat():
    print("the trap tree: move A holds the only winning reply, behind three losing ones")
    for move in ("A", "B", "C"):
        print(f"   move {move}:  random play {random_value(move):.3f}   best play {best_value(move):.2f}")
    print(f"\n   the best move is A, worth {best_value('A'):.2f}, but random play from it scores "
          f"{random_value('A'):.3f}")

    print("\nflat Monte Carlo, spreading rollouts evenly:")
    rnd = Random(7)
    n = {m: 0 for m in "ABC"}
    w = {m: 0.0 for m in "ABC"}
    print("     rollouts        A        B        C   leader")
    for total in (300, 3000, 30000, 300000):
        while sum(n.values()) < total:
            move = "ABC"[sum(n.values()) % 3]
            n[move] += 1
            w[move] += playout(move, rnd)
        q = {m: w[m] / n[m] for m in "ABC"}
        leader = max(q, key=lambda m: q[m])
        print(f"   {total:>9}   {q['A']:.4f}   {q['B']:.4f}   {q['C']:.4f}   {leader}")

    assert q["B"] > q["A"], "flat Monte Carlo stays fooled"
    assert abs(q["A"] - random_value("A")) < 0.02, "and converges to the random-play value"
    print("\n   300,000 rollouts and it still prefers B. The estimate for A has converged")
    print(f"   to {q['A']:.4f}, which is the random-play value, not the {best_value('A'):.2f} A is worth.")
    print("   More samples shrink the error bars around the wrong quantity.")

    print("\n   Try: give A only two replies, 0.95 and 0.05, and predict whether flat Monte")
    print("   Carlo now prefers A. Its average becomes 0.50, still below B's 0.61, so no.")


# ----------------------------------------------------------------------------- 6. mcts

def mcts_run(iterations, c, seed, tree_kids=None, tree_leaf=None):
    """MCTS on the trap tree. Returns the visit and win tables."""
    kids, leaf = tree_kids or KIDS, tree_leaf or LEAF
    rnd = Random(seed)
    N = {"root": 0}
    W = {"root": 0.0}

    def leafp(node):
        return node not in kids

    for _ in range(iterations):
        path, node = ["root"], "root"
        while not leafp(node):
            untried = [k for k in kids[node] if N.get(k, 0) == 0]
            if untried:
                node = untried[0]
                path.append(node)
                break
            node = max(kids[node], key=lambda k: W[k] / N[k] + c * sqrt(log(N[node]) / N[k]))
            path.append(node)
        cur = node
        while not leafp(cur):
            cur = rnd.choice(kids[cur])
        reward = 1.0 if rnd.random() < leaf[cur] else 0.0
        for nd in path:
            N[nd] = N.get(nd, 0) + 1
            W[nd] = W.get(nd, 0.0) + reward
    return N, W


def mcts():
    print("the same trap tree, now with a tree kept between rollouts")
    print("\n   iterations   N(A)    N(B)    N(C)    Q(A)   leader")
    for iterations in (20, 60, 150, 400, 2000, 10000):
        N, W = mcts_run(iterations, 1.41, 4)
        leader = max("ABC", key=lambda m: N.get(m, 0))
        qa = W["A"] / N["A"] if N.get("A") else 0
        print(f"   {iterations:>10}  {N.get('A', 0):>5}  {N.get('B', 0):>6}  {N.get('C', 0):>6}"
              f"   {qa:.3f}      {leader}")

    N, W = mcts_run(2000, 1.41, 4)
    assert max("ABC", key=lambda m: N[m]) == "A", "MCTS should find A"
    assert W["A"] / N["A"] > 0.85, "and Q(A) should climb towards 0.95"
    print(f"\n   Q(A) ends at {W['A'] / N['A']:.3f}, against the random-play value of "
          f"{random_value('A'):.3f}")
    print("   the estimate moved because the search chose which reply to sample, not because")
    print("   it took more samples. That is the whole difference from the flat version.")

    print("\n   visits below A:", {k: N.get(k, 0) for k in KIDS["A"]})
    print("   almost everything went to A4, the winning reply. The tree is meant to be lopsided.")

    print("\n   reliability over nine seeds, at a few budgets:")
    for iterations in (20, 60, 150, 400):
        found = sum(1 for s in range(1, 10)
                    if max("ABC", key=lambda m: mcts_run(iterations, 1.41, s)[0].get(m, 0)) == "A")
        print(f"      {iterations:>4} iterations: A preferred in {found}/9 seeds")

    print("\n   Try: raise the winning reply from 0.95 to 1.0 and lower the others to 0.0,")
    print("   then predict whether the switch to A happens sooner. It does, because the")
    print("   gap the search has to detect is larger.")


# ----------------------------------------------------------------------------- 7. tune

def tune():
    print("what the exploration constant does, 2,000 iterations on the trap tree")
    print("\n       c   N(A)   N(B)   N(C)   depth-2 nodes   found A?")
    for c in (0.0, 0.2, 0.5, 1.0, 1.41, 2.0, 4.0):
        hits = 0
        for seed in range(1, 10):
            N, _ = mcts_run(2000, c, seed)
            if max("ABC", key=lambda m: N.get(m, 0)) == "A":
                hits += 1
        N, _ = mcts_run(2000, c, 4)
        deep = sum(1 for k in LEAF if N.get(k, 0) > 0)
        print(f"   {c:5.2f}  {N.get('A', 0):>5}  {N.get('B', 0):>5}  {N.get('C', 0):>5}"
              f"   {deep:>13}   {hits}/9")

    print("\n   c = 0 is greedy: it commits to whatever looked good first and often misses A.")
    print("   large c spreads visits nearly evenly, which is flat Monte Carlo with extra steps.")
    print("   the useful range is in between, and it is wide.")

    print("\n   Try: predict which column tells you first that c is too large. The visit counts")
    print("   do: they become nearly equal long before the success rate falls.")


# ----------------------------------------------------------------------------- 8. widen

def widen():
    print("a node with 40,000 applicable actions")
    print("\n   plain UCT: every child must be tried once before any two can be compared")
    print("   so the first 40,000 iterations give one rollout each, and rank nothing\n")
    print("   progressive widening, k(N) = ceil(C * N^alpha):")
    print("        visits    C=2,a=.25   C=2,a=.4   C=2,a=.5   C=4,a=.3")
    for N in (10, 100, 1000, 10000, 100000, 1000000):
        row = [min(40000, ceil(C * N ** a)) for C, a in ((2, .25), (2, .4), (2, .5), (4, .3))]
        print(f"   {N:>10}   {row[0]:>10}  {row[1]:>9}  {row[2]:>9}  {row[3]:>8}")

    for C, a in ((2, .25), (2, .4)):
        need = (40000 / C) ** (1 / a)
        print(f"\n   C={C}, alpha={a}: opening all 40,000 would need 10^{log10(need):.1f} visits")
    print("   which is the point. You never open them.")

    print("\n   visits per open child, C=2 alpha=0.4:")
    for N in (100, 1000, 10000):
        k = ceil(2 * N ** 0.4)
        print(f"      {N:>6} visits over {k:>3} children = {N / k:5.1f} each")
    print("   enough to rank them, which plain UCT never achieves at this branching factor")

    print("\n   Try: set alpha to 0.1 and predict how many children a million visits opens.")
    print("   It is 4. The search looks confident and has considered four of forty thousand.")


# ----------------------------------------------------------------------------- 9. simple

def simple():
    arms = (0.60, 0.55, 0.50, 0.45, 0.40, 0.35, 0.30, 0.25)
    reps, budget = 400, 512

    def ucb(c, rnd):
        n = [0] * len(arms)
        w = [0.0] * len(arms)
        regret = 0.0
        for t in range(budget):
            if 0 in n:
                i = n.index(0)
            else:
                i = argmax([w[k] / n[k] + c * sqrt(log(t + 1) / n[k]) for k in range(len(arms))], rnd)
            n[i] += 1
            w[i] += 1.0 if rnd.random() < arms[i] else 0.0
            regret += arms[0] - arms[i]
        return regret, argmax([w[k] / n[k] if n[k] else -1 for k in range(len(arms))], rnd)

    def halving(rnd):
        live = list(range(len(arms)))
        rounds = ceil(log(len(arms), 2))
        n = [0] * len(arms)
        w = [0.0] * len(arms)
        while len(live) > 1:
            per = max(1, budget // (len(live) * rounds))
            for i in live:
                for _ in range(per):
                    n[i] += 1
                    w[i] += 1.0 if rnd.random() < arms[i] else 0.0
            live.sort(key=lambda i: -w[i] / n[i])
            live = live[:ceil(len(live) / 2)]
        return live[0]

    print(f"eight arms, {budget} pulls, {reps} repetitions")
    print("two different questions asked of one bandit\n")
    print("        c   cumulative regret   names the best arm")
    rows = []
    for c in (0.0, 0.2, 0.3, 0.5, 0.7, 1.0, 1.41, 2.0, 3.0):
        total, hits = 0.0, 0
        for r in range(reps):
            regret, pick = ucb(c, Random(r))
            total += regret
            hits += pick == 0
        rows.append((c, total / reps, hits / reps))
        print(f"   {c:6.2f}   {total / reps:17.1f}   {100 * hits / reps:17.0f}%")

    sh = sum(halving(Random(r)) == 0 for r in range(reps)) / reps
    print(f"   halving              (no constant)   {100 * sh:17.0f}%")

    low_regret = min(rows, key=lambda row: row[1])[0]
    best_id = max(rows, key=lambda row: row[2])[0]
    print(f"\n   lowest cumulative regret at c = {low_regret}")
    print(f"   best at naming the best arm at c = {best_id}")
    print("   and neither is at sqrt(2) = 1.41, the value the regret proof uses")
    assert low_regret != 1.41 and best_id != 1.41

    print("\n   at the root of a search tree the simulations cost nothing in the real game,")
    print("   so only the final choice matters: that is simple regret, not cumulative regret.")
    print("   Bubeck, Munos and Stoltz proved the two objectives genuinely conflict.")

    print("\n   Try: raise the budget to 4096 and predict whether the best c for identification")
    print("   moves up or down. More budget makes exploration cheaper, so it moves up.")


# ----------------------------------------------------------------------------- 10. retro

# A toy retrosynthesis problem. Each molecule maps to the reactions that could make it;
# each reaction lists the materials it consumes. STOCK is the catalogue.
REACTIONS = {
    "target": [("amide coupling", ["acid", "amine"]), ("alkylation", ["halide", "core"])],
    "amine": [("reduction", ["nitro"])],
    "halide": [],                       # no route, and not in stock: a dead end
    "core": [("cyclisation", ["diol"])],
    "nitro": [],
    "acid": [],
    "diol": [],
}
STOCK = {"acid", "nitro", "diol"}
COST = {"amide coupling": 1.0, "alkylation": 1.2, "reduction": 0.8, "cyclisation": 1.5}


def solve(molecule, depth=0, seen=None):
    """AO* style recursion: minimum over reactions at a molecule, sum over materials at a reaction."""
    seen = seen or set()
    if molecule in STOCK:
        return True, 0.0, [molecule]
    if molecule in seen or depth > 6:
        return False, float("inf"), []
    best = (False, float("inf"), [])
    for name, materials in REACTIONS.get(molecule, []):
        total, route, ok = COST[name], [], True
        for mat in materials:
            solved, cost, sub = solve(mat, depth + 1, seen | {molecule})
            if not solved:                       # AND: one dead material kills the reaction
                ok = False
                break
            total += cost
            route += sub
        if ok and total < best[1]:               # OR: keep the cheapest reaction that works
            best = (True, total, [f"{name}({' + '.join(materials)})"] + route)
    return best


def retro():
    print("a molecule is an OR node: any one reaction that works will do")
    print("a reaction is an AND node: every material it consumes must be obtained\n")
    print(f"   catalogue: {sorted(STOCK)}")

    for mol in ("acid", "nitro", "amine", "halide", "core", "target"):
        solved, cost, route = solve(mol)
        mark = "solved" if solved else "DEAD  "
        shown = f"cost {cost:.1f}" if solved else "no route, not buyable"
        print(f"   {mol:>8}: {mark}  {shown}")

    solved, cost, route = solve("target")
    assert solved, "the target should be solvable through the amide coupling"
    print(f"\n   route to the target, total cost {cost:.1f}:")
    for step in route:
        print(f"      {step}")

    print("\n   note what killed the alkylation branch: 'halide' is neither buyable nor")
    print("   makeable, so the reaction is permanently unusable however good it looked.")
    print("   there is no partial credit at an AND node.")

    # what ordinary averaging backpropagation would have concluded
    materials = ["halide", "core"]
    fraction = sum(1 for m in materials if solve(m)[0]) / len(materials)
    print(f"\n   an averaging backup would score the alkylation {fraction:.1f} 'solved',")
    print("   keep visiting it, and report a route containing a molecule with no source")

    print("\n   Try: add 'halide' to the catalogue and predict which route wins. The")
    print("   alkylation costs 1.2 + 0 + (1.5 + 0) = 2.7 against the coupling's 1.8, so the")
    print("   coupling still wins, and the search now has two routes instead of one.")


# ----------------------------------------------------------------------------- 11. sparse

def sparse():
    print("the same MCTS, on a tree whose reward is 1 only on complete success")

    width, depth = 12, 3
    kids, leaf = {}, {}

    def build(node, d):
        if d == depth:
            leaf[node] = 0.0
            return
        kids[node] = [f"{node}_{i}" for i in range(width)]
        for child in kids[node]:
            build(child, d + 1)

    build("root", 0)
    prize = sorted(leaf)[len(leaf) // 2]
    leaf[prize] = 1.0
    p = 1 / len(leaf)
    print(f"   {width} choices at each of {depth} levels: {len(leaf)} leaves, exactly one of which pays")
    print(f"   so a random rollout succeeds with probability {p:.5f}\n")

    print("   the diagnostic is the SPREAD of the root's visit counts:")
    print("   iterations   expected wins so far   root visits min..max   spread")
    for iterations in (200, 1000, 5000, 20000):
        N, W = mcts_run(iterations, 1.41, 1, kids, leaf)
        counts = sorted(N.get(k, 0) for k in kids["root"])
        spread = counts[-1] - counts[0]
        print(f"   {iterations:>10}   {iterations * p:>20.1f}   {counts[0]:>10} ..{counts[-1]:>7}"
              f"   {spread:>6}")

    N, W = mcts_run(1000, 1.41, 1, kids, leaf)
    counts = sorted(N.get(k, 0) for k in kids["root"])
    assert counts[-1] - counts[0] < 20, "before the first win the search spreads evenly"
    print(f"\n   at 1,000 iterations the twelve root children have {counts[0]} to {counts[-1]} visits:")
    print("   near-perfectly even. Every Q is 0, so UCT selects on visit counts alone, and")
    print("   that is breadth-first search. The clever part of the algorithm is switched off.")

    N, W = mcts_run(20000, 1.41, 1, kids, leaf)
    counts = sorted(N.get(k, 0) for k in kids["root"])
    print(f"\n   at 20,000 iterations, after the prize has been stumbled on: "
          f"{counts[0]} to {counts[-1]}")
    assert counts[-1] - counts[0] > 1000, "after the first win it concentrates hard"
    print("   the search only becomes a search once a single rollout has come back non-zero")

    print(f"\n   rollouts at one node before 10 successes are expected: {10 / p:.0f}")
    print("   and that is at a success rate of 1 in 1,728. Real synthesis problems run at")
    print("   1e-3 or worse, and need that many rollouts for EACH child being compared.")

    print("\n   Try: give every leaf its own small distinct value instead of 0 or 1, and")
    print("   predict what happens to the spread at 200 iterations. It widens at once,")
    print("   because selection finally has something to compare.")


# ----------------------------------------------------------------------------- 12. chain

def _chain(depth, decoys):
    """Stop for a certain 0.5, or carry on. Only the far end pays, and it is hidden."""
    names = ["root"] + [f"s{i}" for i in range(1, depth)]
    kids, leaf = {}, {"prize": 1.0}
    for i, here in enumerate(names):
        stop = f"stop{i}"
        leaf[stop] = 0.5
        kids[here] = [stop, names[i + 1] if i + 1 < len(names) else "end"]
    kids["end"] = ["prize"] + [f"dud{j}" for j in range(decoys)]
    for j in range(decoys):
        leaf[f"dud{j}"] = 0.0
    return kids, leaf


def chain():
    print("the Coquelin and Munos chain: at each state, stop for a certain 0.5, or carry on.")
    print("carrying on pays nothing until the far end, where the prize sits among decoys.\n")

    decoys = 9
    print(f"   {decoys} worthless leaves sit beside the prize, so carrying on looks worse")
    print("   at every single step. 4,000 iterations, five seeds.\n")
    print("   depth   prize first found at iteration   root prefers 'carry on'   visits on it")
    for depth in (2, 3, 4, 5, 6, 7):
        kids, leaf = _chain(depth, decoys)
        hits, picks, visits = [], 0, 0
        onward = None
        for seed in range(1, 6):
            rnd = Random(seed)
            N, W = {"root": 0}, {"root": 0.0}
            first = None
            for it in range(1, 4001):
                path, node = ["root"], "root"
                while node in kids:
                    untried = [k for k in kids[node] if N.get(k, 0) == 0]
                    if untried:
                        node = untried[0]
                        path.append(node)
                        break
                    node = max(kids[node],
                               key=lambda k: W[k] / N[k] + 1.41 * sqrt(log(N[node]) / N[k]))
                    path.append(node)
                cur = node
                while cur in kids:
                    cur = rnd.choice(kids[cur])
                reward = 1.0 if rnd.random() < leaf[cur] else 0.0
                if cur == "prize" and first is None:
                    first = it
                for nd in path:
                    N[nd] = N.get(nd, 0) + 1
                    W[nd] = W.get(nd, 0.0) + reward
            onward = [k for k in kids["root"] if not k.startswith("stop")][0]
            hits.append(first or 0)
            picks += N.get(onward, 0) > N.get("stop0", 0)
            visits += N.get(onward, 0)
        print(f"   {depth:>5}   {'/'.join(f'{h}' for h in hits):>30}   {picks}/5"
              f"{'':>21}{visits // 5:>6}")

    print("\n   read the last two columns down the page. At depth 2 the root commits to")
    print("   carrying on in every seed and spends nearly all its budget there. By depth 7")
    print("   it usually prefers to stop, and the prize takes hundreds or thousands of")
    print("   iterations to stumble on. The requirement compounds at every level.")

    print("\n   the bound: the sample count can be a tower of exponentials in the depth,")
    print("   exp(exp(...exp(2))) with D-1 exponentials:")
    tower = 2.0
    for d in range(2, 8):
        shown = f"{tower:.3g}" if tower < 1e300 else "more than 10^300"
        print(f"      depth {d}: about {shown}")
        tower = exp(tower) if tower < 700 else float("inf")

    print("\n   real problems with this shape: any all-or-nothing reward, where no partial")
    print("   state scores better than any other. That is the everyday form of the worst")
    print("   case, and no exploration constant fixes it. The signal has to change.")

    print("\n   Try: set decoys to 0, so the prize is the only leaf at the end, and predict")
    print("   what happens. Carrying on then averages above 0.5 at every step, the chain")
    print("   stops being a trap, and the search walks straight down it at every depth.")


SECTIONS = {f.__name__: f for f in (space, hoeffding, bandit, bound, flat, mcts, tune,
                                    widen, simple, retro, sparse, chain)}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
