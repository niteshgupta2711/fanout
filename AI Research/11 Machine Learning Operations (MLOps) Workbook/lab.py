"""Module 11 lab: the ideas behind the MLOps tools, small enough to read.

    python3 lab.py             every section
    python3 lab.py contract    the unit mistake that returns "200 OK"
    python3 lab.py bundle      a release bundle with fingerprints, then tampering
    python3 lab.py dag         a 60-line DVC: which stages must run again?
    python3 lab.py ingest      a repeatable snapshot with a manifest
    python3 lab.py validate    contract, median, scaling, and the leakage mistake
    python3 lab.py select      thresholds, precision, recall and F1
    python3 lab.py release     three real local HTTP servers and one traffic switch
    python3 lab.py promote     stale baselines and two workers racing
    python3 lab.py cluster     a reconcile loop, rollout limits, autoscaling, probes
    python3 lab.py rate        counters, restarts and quantiles from buckets
    python3 lab.py alerts      "failed" and "missing" are different conditions
    python3 lab.py slo         error budgets and burn rates
    python3 lab.py drift       PSI, and why drift is not the same as being wrong
    python3 lab.py queue       response time against load, formula and simulation

Python standard library only. Files go to a temporary folder that is deleted.
"""

import json
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from math import ceil, floor, inf, isclose, isfinite, log, sqrt
from pathlib import Path
from random import Random
from statistics import mean, median
from sys import argv
from tempfile import TemporaryDirectory
from threading import Barrier, Lock, Thread
from urllib.request import urlopen


def digest(data):
    return sha256(data).hexdigest()


def canonical(value):
    """The same content always gives the same bytes."""
    return json.dumps(value, sort_keys=True, separators=(",", ":")).encode()


# ---------------------------------------------------------------- contract
def predict(distance_km):
    return 5 + 2 * distance_km


def checked(payload):
    if set(payload) != {"distance_km"}:
        raise ValueError(f"expected exactly distance_km, got {sorted(payload)}")
    value = payload["distance_km"]
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError("distance_km must be a number")
    if not isfinite(value) or not 0 <= value <= 1000:
        raise ValueError("distance_km must be between 0 and 1000")
    return float(value)


def contract():
    print("1 km:                    ", predict(1), "minutes")
    print("1,000 m without converting:", predict(1000), "minutes, and no error")
    for payload in ({"distance_km": 1}, {"distance_m": 1000}, {"distance_km": 1, "units": "m"},
                    {"distance_km": -1}, {"distance_km": "1"}, {}):
        try:
            print("accepted", payload, "->", predict(checked(payload)))
        except ValueError as error:
            print("rejected", payload, "->", error)


# ------------------------------------------------------------------ bundle
def fit_line(rows):
    mx, my = mean(x for x, _ in rows), mean(y for _, y in rows)
    slope = sum((x - mx) * (y - my) for x, y in rows) / sum((x - mx) ** 2 for x, _ in rows)
    return {"slope": slope, "intercept": my - slope * mx}


def mae(model, rows):
    return mean(abs(model["slope"] * x + model["intercept"] - y) for x, y in rows)


def verify(folder):
    record = json.loads((folder / "record.json").read_text())
    for name, expected in record["sha256"].items():
        if digest((folder / name).read_bytes()) != expected:
            return "REJECTED: " + name + " does not match the record"
    model, data = (json.loads((folder / n).read_text()) for n in ("model.json", "data.json"))
    if not isclose(mae(model, data["check"]), record["check_mae"], abs_tol=1e-12):
        return "REJECTED: the recorded evaluation cannot be reproduced"
    return "verified " + record["candidate"]


def bundle():
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        data = {"train": [[0, 1], [1, 3], [2, 5]], "check": [[1.5, 4]]}
        model = fit_line(data["train"])
        (folder / "data.json").write_bytes(canonical(data))
        (folder / "model.json").write_bytes(canonical(model))
        record = {"candidate": "v1", "check_mae": mae(model, data["check"]),
                  "sha256": {n: digest((folder / n).read_bytes()) for n in ("data.json", "model.json")}}
        (folder / "record.json").write_text(json.dumps(record))
        print("model:", model, " check MAE:", record["check_mae"])
        print("untouched:            ", verify(folder))
        (folder / "model.json").write_bytes(canonical({**model, "slope": 3.0}))
        print("slope 2 -> 3:         ", verify(folder))
        record["sha256"]["model.json"] = digest((folder / "model.json").read_bytes())
        (folder / "record.json").write_text(json.dumps(record))
        print("hash 'repaired' too:  ", verify(folder))


# --------------------------------------------------------------------- dag
class MiniDVC:
    """Run a stage only if a declared dependency has new content."""

    def __init__(self, stages, files):
        self.stages, self.files, self.lock = stages, files, {}

    def repro(self):
        ran = []
        for name, (deps, out, action) in self.stages.items():
            now = {d: digest(self.files[d].encode()) for d in deps}
            if self.lock.get(name) == now and out in self.files:
                continue
            self.files[out] = action(self.files)
            self.lock[name] = now
            ran.append(name)
        return ran


def dag():
    def prepare(f):
        return json.dumps([[text.lower().split(), spam] for text, spam in json.loads(f["raw.json"])])

    def fit(f):
        rows = json.loads(f["train.json"])
        spam = {w for words, s in rows if s for w in words}
        return json.dumps(sorted(spam - {w for words, s in rows if not s for w in words}))

    def evaluate(f):
        words, rows = set(json.loads(f["model.json"])), json.loads(f["test.json"])
        return json.dumps(mean(bool(words & set(t.split())) == bool(s) for t, s in rows))

    files = {"raw.json": json.dumps([["Win a prize", 1], ["claim prize", 1], ["project meeting", 0]]),
             "test.json": json.dumps([["prize today", 1], ["project review", 0], ["win the project", 0]]),
             "prepare.py": "v1", "fit.py": "v1", "evaluate.py": "v1"}
    project = MiniDVC({"prepare": (["prepare.py", "raw.json"], "train.json", prepare),
                       "fit": (["fit.py", "train.json"], "model.json", fit),
                       "evaluate": (["evaluate.py", "model.json", "test.json"], "metrics.json", evaluate)}, files)
    print("first run:             ", project.repro())
    print("model:", files["model.json"], " accuracy:", round(json.loads(files["metrics.json"]), 4))
    print("nothing changed:       ", project.repro())
    files["prepare.py"] = "v1 # a comment"
    print("comment in prepare.py: ", project.repro(), "<- same train.json, so the rest is skipped")
    files["test.json"] = json.dumps([["prize today", 1], ["project review", 0]])
    print("test.json changed:     ", project.repro())
    files["raw.json"] = json.dumps([["Win a prize", 1], ["claim prize", 1], ["win the project", 0]])
    print("raw.json changed:      ", project.repro(), files["model.json"])


# ------------------------------------------------------------------ ingest
def snapshot(source, store):
    rows = sorted(source, key=lambda r: r["id"])
    if len({r["id"] for r in rows}) != len(rows):
        raise ValueError("duplicate id in the source")
    data = canonical(rows)
    name = "run-" + digest(data)[:12]
    fresh = name not in store
    store.setdefault(name, {"data": data, "manifest": {"rows": len(rows), "sha256": digest(data)}})
    return name, fresh


def ingest():
    source, store = [{"id": 2, "age": 5, "label": 1}, {"id": 1, "age": 1, "label": 0}], {}
    first, _ = snapshot(source, store)
    print("first run: ", first, store[first]["manifest"]["rows"], "rows")
    print("other order:", snapshot(source[::-1], store), "<- same content, no second copy")
    source[0]["label"] = 0
    print("new label: ", snapshot(source, store))
    kept = store[first]
    print("first snapshot still intact:", digest(kept["data"]) == kept["manifest"]["sha256"])
    try:
        snapshot(source + [source[0]], store)
    except ValueError as error:
        print("duplicate:  ValueError:", error)


# ---------------------------------------------------------------- validate
class Prepare:
    """Fill a missing value with the median, then standardize."""

    def fit(self, values):
        self.median = median(v for v in values if v is not None)
        filled = [self.median if v is None else v for v in values]
        self.mean = mean(filled)
        self.sd = sqrt(mean((v - self.mean) ** 2 for v in filled)) or 1.0
        return self

    def transform(self, values):
        return [round(((self.median if v is None else v) - self.mean) / self.sd, 3) for v in values]


def validate():
    held_out = [100, None]
    prep = Prepare().fit([1, 3, 5, 7])
    print("learned from training: median", prep.median, "mean", prep.mean, "SD", round(prep.sd, 4))
    print("held-out, transform only:    ", prep.transform(held_out))
    wrong = Prepare().fit(held_out)
    print("held-out, fitted again:      ", wrong.transform(held_out), "mean", wrong.mean, "<- leakage")


# ------------------------------------------------------------------ select
def scores_at(threshold, labels=(0, 0, 0, 0, 1, 1), scores=(.1, .2, .3, .55, .8, .9)):
    pred = [int(s >= threshold) for s in scores]
    tp = sum(p and y for p, y in zip(pred, labels))
    fp, fn = sum(pred) - tp, sum(labels) - tp
    return tp, fp, fn, (2 * tp / (2 * tp + fp + fn) if tp else 0.0)


def select():
    current, approved = scores_at(0)[3], "always positive"
    print("threshold  TP FP FN  F1     decision")
    for t in (0, 0.25, 0.5, 0.6, 0.85, 0.95):
        tp, fp, fn, f1 = scores_at(t)
        accept = f1 >= 0.6 and f1 >= current + 0.1
        if accept:
            current, approved = f1, f"threshold {t}"
        print(f"{t:<10} {tp:>2} {fp:>2} {fn:>2}  {f1:.3f}  {'approved' if accept else 'kept: ' + approved}")
    print("Six examples used again and again to choose: this is selection data, not a final test.")


# ----------------------------------------------------------------- release
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = {"/ready": {"version": self.server.version},
                "/predict-one-km": {"minutes": 5 + self.server.multiplier}}.get(self.path)
        data = json.dumps(body).encode()
        self.send_response(200 if body else 404)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_):
        pass


def release():
    def start(version, multiplier):
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        server.version, server.multiplier = version, multiplier
        Thread(target=server.serve_forever, daemon=True).start()
        return server

    def ask(server, path):
        with urlopen(f"http://127.0.0.1:{server.server_port}{path}", timeout=5) as reply:
            return json.load(reply)

    servers = [start("v1", 2), start("v2-broken", 0.002), start("v2", 2)]
    try:
        active = previous = servers[0]
        for candidate in servers[1:]:
            ready = ask(candidate, "/ready")["version"] == candidate.version
            minutes = ask(candidate, "/predict-one-km")["minutes"]
            correct = isclose(minutes, 7, abs_tol=0.001)
            if ready and correct:
                active = candidate
            print(f"{candidate.version:<10} ready {ready}  one km -> {minutes}  active: {active.version}")
        print("rollback ->", ask(previous, "/ready")["version"], "was still running")
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()


# ----------------------------------------------------------------- promote
def promote():
    records = {"v2": ("v1", 0.75, 0.90), "v3": ("v1", 0.75, 0.85)}

    def run(order, table):
        current = "v1"
        for name in order:
            base, old, new = table[name]
            verdict = "stale baseline" if base != current else "no improvement" if new <= old else "promoted"
            if verdict == "promoted":
                current = name
            print(f"   {name}: {verdict} (current {current})")

    print("v2, then v3"); run(["v2", "v3"], records)
    print("v3, then v2"); run(["v3", "v2"], records)
    print("v2 scored only 0.70"); run(["v2", "v3"], {**records, "v2": ("v1", 0.75, 0.70)})

    def race(safe):
        state, lock, gate, wins = {"current": "v1"}, Lock(), Barrier(2), []

        def worker(name):
            seen = state["current"]
            gate.wait()
            if safe:
                with lock:
                    if state["current"] != seen:
                        return
                    state["current"] = name
            else:
                state["current"] = name
            wins.append(name)

        threads = [Thread(target=worker, args=(n,)) for n in ("v2", "v3")]
        [t.start() for t in threads]; [t.join() for t in threads]
        return len(wins)

    print("two workers, check then write:  ", race(False), "promotions think they succeeded")
    print("two workers, compare-and-update:", race(True), "promotion succeeded")


# ----------------------------------------------------------------- cluster
def cluster():
    pods, born = [], 0

    def reconcile(desired):
        nonlocal born
        while len(pods) < desired:
            born += 1
            pods.append(f"pod-{born}")
        while len(pods) > desired:
            pods.pop()
        return list(pods)

    print("want 2:           ", reconcile(2))
    pods.remove("pod-1")
    print("pod-1 is deleted: ", list(pods), "-> repaired:", reconcile(2))
    print("want 3:           ", reconcile(3))
    print("\nrollout with 25% surge and 25% unavailable")
    for n in (1, 3, 4, 10):
        print(f"   {n:>2} replicas: at least {n - floor(n * .25)} available, at most {n + ceil(n * .25)} in total")
    print("autoscaler, target 60% CPU")
    for n, cpu in ((4, 90), (4, 63), (10, 20)):
        ratio = cpu / 60
        print(f"   {n} replicas at {cpu}%: ->", n if abs(ratio - 1) <= .1 else ceil(n * ratio - 1e-9))
    print("liveness every 10 s, 3 failures; the model loads for 60 s")
    print("   without startup probe: restart at about", (3 - 1) * 10, "s, before loading ends, forever")
    print("   startup probe with 30 attempts: budget about", 29 * 10, "s")


# -------------------------------------------------------------------- rate
def increase(values):
    """Sum the steps. After a fall the counter began again at 0."""
    return sum(b - a if b >= a else b for a, b in zip(values, values[1:]))


def bucket_quantile(q, buckets):
    rank, lower, below = q * buckets[-1][1], 0.0, 0
    for upper, count in buckets:
        if count >= rank:
            return lower if upper == inf else lower + (upper - lower) * (rank - below) / (count - below)
        lower, below = upper, count


def rate():
    a, b = [100, 130, 5, 35], [200, 210, 220, 230]
    total = [x + y for x, y in zip(a, b)]
    print("replica A:", a, "increase", increase(a), " replica B:", b, "increase", increase(b))
    print("rate first, then sum:", increase(a) + increase(b), "requests")
    print("sum first, then rate:", increase(total), "requests from", total, "<- wrong")
    buckets = [(0.1, 60), (0.25, 90), (0.5, 98), (inf, 100)]
    for q in (0.5, 0.95, 0.99):
        print(f"p{100 * q:.0f} from buckets: {bucket_quantile(q, buckets):.4f} s")


# ------------------------------------------------------------------ alerts
def fires_at(states, hold):
    since = None
    for minute, bad in enumerate(states):
        since = (minute if since is None else since) if bad else None
        if since is not None and minute - since >= hold:
            return minute
    return None


def alerts():
    lines = {"healthy": [1] * 6, "failing": [0] * 6, "missing": [None] * 6, "short failure": [1, 0, 1, 1, 1, 1]}
    for hold in (2, 4):
        print(f"for: {hold}m")
        for name, up in lines.items():
            print(f"   {name:<14} ScrapeFailed at {fires_at([v == 0 and v is not None for v in up], hold)}"
                  f"   NoPredictionTargets at {fires_at([v is None for v in up], hold)}")


# --------------------------------------------------------------------- slo
def slo():
    print("objective 99.9% over 30 days: budget", round(30 * 24 * 60 * 0.001, 1), "minutes of full failure")
    for errors in (0.0005, 0.001, 0.006, 0.0144, 1):
        burn = errors / 0.001
        print(f"   {100 * errors:6.2f}% failing: burn {burn:7.1f}x, {100 * burn / 720:6.2f}% of the budget per hour, "
              f"gone in {720 / burn:.1f} h")
    print("three services in a row, each 99.9%:", round(100 * 0.999 ** 3, 3), "%")


# ------------------------------------------------------------------- drift
def psi(reference, current):
    return sum((q - p) * log(q / p) for p, q in zip(reference, current))


def drift():
    print("PSI, small shift:", round(psi([.5, .3, .2], [.45, .32, .23]), 4))
    print("PSI, large shift:", round(psi([.5, .3, .2], [.3, .3, .4]), 4))
    rng = Random(7)
    near, far = [rng.uniform(0, 3) for _ in range(2000)], [rng.uniform(5, 12) for _ in range(2000)]

    def error(kms, minutes_per_km):
        return mean(abs(predict(x) - (5 + minutes_per_km * x + rng.gauss(0, 1))) for x in kms)

    print("same journeys, same traffic:   error", round(error(near, 2), 2))
    print("longer journeys, same traffic: error", round(error(far, 2), 2), "<- inputs moved, model still right")
    print("same journeys, slower traffic: error", round(error(near, 3), 2), "<- inputs identical, model wrong")


# ------------------------------------------------------------------- queue
def simulate(arrivals, service, n=200_000, seed=3):
    rng, now, free, waited = Random(seed), 0.0, 0.0, 0.0
    for _ in range(n):
        now += rng.expovariate(arrivals)
        free = max(free, now) + rng.expovariate(1 / service)
        waited += free - now
    return waited / n


def queue():
    service = 0.05
    print("one worker, 50 ms per prediction on average")
    for load in (4, 10, 16, 18):
        busy = load * service
        print(f"   {load:>2} per second: {100 * busy:.0f}% busy, formula {1000 * service / (1 - busy):4.0f} ms, "
              f"simulated {1000 * simulate(load, service):4.0f} ms")


SECTIONS = {f.__name__: f for f in (contract, bundle, dag, ingest, validate, select, release, promote,
                                    cluster, rate, alerts, slo, drift, queue)}

if __name__ == "__main__":
    if len(argv) == 1:
        for title, section in SECTIONS.items():
            print(f"\n== {title}")
            section()
    elif argv[1] in SECTIONS:
        SECTIONS[argv[1]]()
    else:
        raise SystemExit(__doc__)
