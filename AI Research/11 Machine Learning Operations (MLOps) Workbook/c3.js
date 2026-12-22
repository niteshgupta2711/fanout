{
COURSE.push({
  id: 'c3', num: '3', title: 'Python that survives the notebook', blurb: 'Classes that remember, code that others can run, and results that come out the same twice.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A class keeps a value together with its use', goal: 'Read and write a small class with one learned value.', b: [
 ['p', R`Many preparation steps first <b>learn</b> a number from data and later <b>use</b> it. Example: subtract the average. The average must be remembered between the two moments. A <b>class</b> bundles the remembered value with the functions that use it.`],
 ['p', R`<pre class="code"><code>class Centerer:
    def fit(self, values):
        self.mean = sum(values) / len(values)
        return self

    def transform(self, values):
        return [v - self.mean for v in values]</code></pre>`],
 ['rule', 'The words', R`A <b>class</b> is the plan. An <b>object</b> is one thing built from the plan. <code>self</code> is the object that is being used right now. <code>self.mean</code> is a value stored in it (an <b>attribute</b>). <code>fit</code> and <code>transform</code> are its functions (<b>methods</b>).`],
 ['ex', 'Use it', R`<code>first = Centerer().fit([2, 4])</code>`, [
   R`<code>Centerer()</code> builds an object without a mean.`,
   R`<code>fit</code> computes $(2+4)/2 = 3$ and stores it in <code>first.mean</code>.`,
   R`<code>return self</code> hands the object back. That is why the two calls can be chained.`,
   R`<code>first.transform([10])</code> gives <code>[7.0]</code>, because $10-3 = 7$.`]],
 ['an', R`A kitchen scale with a “tare” button. <code>fit</code> presses the button with the empty bowl on it. <code>transform</code> weighs things and subtracts the bowl. The scale remembers the bowl.`],
 ['trap', R`Calling <code>transform</code> before <code>fit</code>. There is no mean yet, and Python raises an <code>AttributeError</code>. A friendly class checks this and says “call fit first”.`],
 ['ck', { k: 'num', q: R`<code>c = Centerer().fit([100, 104])</code>. What does <code>c.transform([10])</code> contain?`, a: -92,
   hint: R`First find the mean.`, sol: R`Mean $102$, and $10-102 = -92$.`, miss: [[92, R`Value minus mean, not mean minus value.`], [7, R`That uses the mean 3 of another object.`]] }]
]},
{ id: 'l2', lv: 1, title: 'Two objects, two memories', goal: 'Predict results when several objects of one class exist.', b: [
 ['p', R`Each object has its own attributes. Fitting one does not touch the other.`],
 ['p', R`<pre class="code"><code>first = Centerer().fit([2, 4])        # mean 3
second = Centerer().fit([100, 104])   # mean 102
print(first.transform([10]))          # [7.0]
print(second.transform([10]))         # [-92.0]</code></pre>`],
 ['p', R`Same class, same input, different results. The answer depends on the <b>state</b>. This is why “which code” is not enough to describe a model: you also need the fitted object.`],
 ['trap', R`A list written directly under <code>class</code> is shared by <b>all</b> objects: <pre class="code"><code>class Recorder:
    seen = []            # one list for everybody
    def add(self, x):
        self.seen.append(x)</code></pre> Two recorders now write into the same list. Create it in <code>__init__</code> with <code>self.seen = []</code> instead.`],
 ['an', R`Two notebooks of the same brand have separate pages. A whiteboard in the corridor is shared by everybody.`],
 ['ck', { k: 'num', q: R`With the wrong <code>Recorder</code> above: <code>a = Recorder(); b = Recorder(); a.add(1); a.add(2); b.add(3)</code>. What is <code>len(a.seen)</code>?`, a: 3,
   hint: R`How many lists exist?`, sol: R`One shared list with three entries.`, miss: [[2, R`That would be true if each object had its own list.`]] }]
]},
{ id: 'l3', lv: 2, title: 'fit once, transform many times', goal: 'Explain why new data must use the stored state.', b: [
 ['p', R`Training data teaches the object its values. Every later row, whether test row or live request, is only <b>transformed</b> with these values.`],
 ['rule', 'The agreement', R`<code>fit</code> may learn. <code>transform</code> must not learn. <code>fit_transform</code> does both and is therefore only for training data.`],
 ['ex', 'What happens if you fit again', R`<code>first</code> was fitted on [2, 4]. Now a held-out value arrives: <code>first.fit([10.]).transform([10.])</code>.`, [
   R`<code>fit([10.])</code> replaces the mean: it is now $10$.`,
   R`<code>transform([10.])</code> gives $10-10 = 0$, so <code>[0.0]</code>.`,
   R`The correct result was $7.0$. The information “this value is far above the training average” has vanished.`,
   R`Worse: the object is changed. All later rows are now also wrong.`]],
 ['p', R`Learning anything from held-out data is called <b>leakage</b>. Your test score then describes a situation that cannot happen in real use, because in real use rows arrive one at a time.`],
 ['an', R`A ruler that adjusts its length to whatever you measure. Everything is exactly one ruler long.`],
 ['trap', R`Fitting on one single live request. The mean equals the value, the result is always 0, and the model gives the same answer to everyone. No error appears.`],
 ['ck', { k: 'num', q: R`Fitted on [2, 4]. A colleague runs <code>first.fit([6, 10])</code> and then <code>first.transform([4])</code>. What comes out?`, a: -4,
   hint: R`Which mean is stored now?`, sol: R`The mean is $8$ and $4-8 = -4$.`, miss: [[1, R`That is the result with the original training mean 3, the one you would want.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Build from parts: composition', goal: 'Combine small objects instead of writing one large class.', b: [
 ['p', R`A predictor needs preparation and a model. Give it both as <b>parts</b>. This is called <b>composition</b>: “has a”, not “is a”.`],
 ['p', R`<pre class="code"><code>class Predictor:
    def __init__(self, prepare, model):
        self.prepare = prepare
        self.model = model

    def predict(self, rows):
        return self.model.predict(
            self.prepare.transform(rows))</code></pre>`],
 ['rule', 'Same shape, exchangeable part', R`Any object with a <code>transform</code> method can be the first part. Python does not ask for its class. This is <b>polymorphism</b>: different objects answer the same call in their own way.`],
 ['ex', 'Exchange a part', R`You want to try no preparation at all.`, [
   R`Write <code>class Identity:</code> with <code>def fit(self, v): return self</code> and <code>def transform(self, v): return v</code>.`,
   R`Pass <code>Identity()</code> instead of the centerer. <code>Predictor</code> does not change by a single character.`,
   R`In a test you can pass a tiny fake model that always returns 1, and test the rest without training.`]],
 ['an', R`A camera with exchangeable lenses. The mount is the agreement.`],
 ['trap', R`Deep inheritance: <code>class MyModel(BaseModel2(BaseTrainer…))</code>. To understand one line you must read five files. Prefer parts; use inheritance for real “is a” relations, mainly those that a library asks for.`],
 ['ck', { k: 'choice', q: R`What must a new preparation step offer so that <code>Predictor</code> can use it?`, o: [
   [R`A <code>transform</code> method that takes and returns rows`, true, R`The method is the agreement.`],
   [R`It must inherit from <code>Centerer</code>`, false, R`Predictor never checks the class.`],
   [R`It must have an attribute called <code>mean</code>`, false, R`Predictor does not look inside.`]],
   hint: R`What does Predictor call on it?`, sol: R`Only <code>transform</code>.` }]
]},
{ id: 'l5', lv: 2, title: 'What is private, what is promised', goal: 'Mark the difference between public behaviour and inner details.', b: [
 ['p', R`Users of your class rely on what they can see. Everything you show becomes a promise. Python has no hard lock, but there is a convention everyone understands.`],
 ['p', R`<table class="t"><thead><tr><th>Name</th><th>Meaning</th></tr></thead><tbody><tr><td><code>transform</code></td><td>Public: you may use it, I will keep it working</td></tr><tr><td><code>_cache</code></td><td>Internal: may change at any time, please do not touch</td></tr><tr><td><code>mean_</code></td><td>scikit-learn style: a value that was <b>learned</b> in <code>fit</code></td></tr><tr><td><code>__init__</code></td><td>A special method that Python itself calls</td></tr></tbody></table>`],
 ['rule', 'Settings and state', R`Keep them apart. <b>Settings</b> are chosen by you and given to <code>__init__</code>. <b>State</b> is learned in <code>fit</code>. A saved object needs both, and a log needs the settings.`],
 ['p', R`For settings, a frozen <b>dataclass</b> is short and safe: <pre class="code"><code>from dataclasses import dataclass

@dataclass(frozen=True)
class TrainConfig:
    learning_rate: float = 0.01
    seed: int = 0</code></pre> <code>frozen=True</code> forbids changing a value in the middle of a run.`],
 ['an', R`A restaurant menu and the kitchen. Guests order from the menu. The cook may reorganise the fridge whenever they like.`],
 ['trap', R`A dictionary of settings with a typo: <code>config["learnig_rate"]</code>. A dictionary accepts it silently when you write. A dataclass raises an error at once.`],
 ['ck', { k: 'choice', q: R`A colleague’s code reads <code>scaler._cache</code>. After an update of the library it breaks. Who broke the agreement?`, o: [
   [R`The colleague: a leading underscore marks an internal detail`, true, R`The library never promised it.`],
   [R`The library: names must never change`, false, R`Public names should stay stable. This one was not public.`],
   [R`Python, because it allowed the access`, false, R`Python leaves this to the convention.`]],
   hint: R`What does the underscore say?`, sol: R`Use the public methods only.` }]
]},
{ id: 'l6', lv: 2, title: 'From notebook to program', goal: 'Turn a notebook into files that another person can run.', b: [
 ['p', R`A notebook is great for looking around. As a program it has a hidden problem: cells can run in any order, and old values stay in memory. The page shows one story, the memory another.`],
 ['p', R`<pre class="code"><code>delivery/
  pyproject.toml     # name, Python, packages
  src/delivery/
    __init__.py
    features.py      # one place for each feature
    train.py
    predict.py
  tests/
    test_features.py</code></pre>`],
 ['rule', 'One entry point', R`<pre class="code"><code>def main(argv=None):
    args = parse(argv)
    ...

if __name__ == "__main__":
    main()</code></pre> The last two lines run only if the file is started as a program, not if it is imported. So tests and the server can import the functions without starting a training run.`],
 ['ex', 'Move in small steps', R`From one notebook to a package.`, [
   R`Restart the notebook and run all cells from the top. If this fails, repair it first.`,
   R`Move the feature functions into <code>features.py</code>. Import them in the notebook.`,
   R`Move training into <code>train.py</code> with <code>main()</code>. Replace fixed paths with options such as <code>--data</code>.`,
   R`Keep the notebook for pictures only. It now imports the same code that the server uses.`]],
 ['an', R`A workshop bench and an assembly line. You invent at the bench. You produce on the line.`],
 ['trap', R`Copying the feature code from the notebook into the server. From today there are two versions, and they will drift apart. That is training–serving skew by hand.`],
 ['ck', { k: 'choice', q: R`<code>train.py</code> starts a two-hour training run as soon as a test imports a function from it. What is missing?`, o: [
   [R`The <code>if __name__ == "__main__":</code> guard around the start`, true, R`Importing a file runs all its top-level code.`],
   [R`A faster computer`, false, R`The training should not start at all.`],
   [R`A second copy of the function in the test`, false, R`Then you would test the copy.`]],
   hint: R`What does Python do when it imports a file?`, sol: R`Put the start into <code>main()</code> and call it behind the guard.` }]
]},
{ id: 'l7', lv: 2, title: 'The environment is part of the result', goal: 'Record and rebuild the package versions of a run.', b: [
 ['p', R`The same code can give another result, or fail, with another package version. An <b>environment</b> is the set of installed packages. Give each project its own.`],
 ['p', R`<pre class="code"><code>python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.lock
python -m pip freeze &gt; installed.txt</code></pre>`],
 ['rule', 'Wish list and lock file', R`<code>pyproject.toml</code> says what you <b>need</b>: “scikit-learn, at least 1.7”. A <b>lock file</b> says what you <b>got</b>: every package, also the indirect ones, with its exact version and preferably its hash. Develop with the first, reproduce with the second. Tools such as <code>uv</code>, <code>pip-tools</code> and Poetry write lock files.`],
 ['an', R`“A bottle of red wine” and “bottle 4711 from this cellar”.`],
 ['p', R`For a model file this matters twice. A pickled scikit-learn model is only supported in the version that wrote it. Save the version with the model and compare when loading.`],
 ['trap', R`<code>pip install pandas</code> in a production script. Today it installs one version, tomorrow another. Your code did not change, but your program did.`],
 ['ck', { k: 'choice', q: R`The job ran for months. This morning it fails although nobody changed the code. <code>requirements.txt</code> says <code>numpy</code> without a version. Most likely cause?`, o: [
   [R`A new release was installed during the build`, true, R`The build was never fixed.`],
   [R`Git lost a commit`, false, R`The code is unchanged.`],
   [R`The model forgot its weights`, false, R`Files do not forget.`]],
   hint: R`What can change without a commit?`, sol: R`Pin versions in a lock file.` }]
]},
{ id: 'l8', lv: 2, title: 'Fail loudly, log usefully', goal: 'Write errors and logs that shorten the search.', b: [
 ['p', R`Pipelines run at night without you. What they leave behind is all you have in the morning.`],
 ['rule', 'Errors', R`Stop at the first impossible state and say <b>what</b> was expected, <b>what</b> was found and <b>where</b>. Return a non-zero exit code, so that the next step does not start. In Python an uncaught exception does that for you.`],
 ['ex', 'Three versions of the same check', R`A file has no rows.`, [
   R`Worst: <code>except Exception: pass</code>. The run is green and the model is trained on nothing.`,
   R`Weak: <code>ValueError: bad data</code>. True, and useless.`,
   R`Good: <code>ValueError: data/2026-12-21.csv: expected at least 1,000 rows, found 0</code>.`]],
 ['p', R`Log <b>events with fields</b> instead of prose: <pre class="code"><code>{"event": "trained", "run": "a1b2",
 "rows": 18204, "seconds": 312, "commit": "8319bce"}</code></pre> Such lines can be searched and counted. Give every run an ID and put it into every line.`],
 ['trap', R`Logging passwords, tokens or full customer records “for debugging”. Logs are copied to many places and kept for a long time. Log an ID, not the person.`],
 ['an', R`A good error message is a note from a colleague who already did the first ten minutes of the search.`],
 ['ck', { k: 'choice', q: R`The data step fails, prints an error and ends with exit code 0. What does the pipeline tool do?`, o: [
   [R`It believes the step succeeded and continues`, true, R`Tools read the exit code, not the text.`],
   [R`It stops, because it sees the word “error”`, false, R`Text is for people.`],
   [R`It repeats the step`, false, R`Only if it is told that the step failed.`]],
   hint: R`What does 0 mean?`, sol: R`0 means success. End with <code>raise</code> or <code>sys.exit(1)</code>.` }]
]},
{ id: 'l9', lv: 3, title: 'The same result twice', goal: 'Control randomness and know what remains.', b: [
 ['p', R`Splits, starting weights, shuffling and dropout use random numbers. A <b>seed</b> fixes the sequence.`],
 ['p', R`<pre class="code"><code>import random
import numpy as np

rng = np.random.default_rng(0)   # pass it around
random.seed(0)                   # old global state</code></pre> Passing <code>rng</code> as an argument is better than global seeds: another library cannot use up your numbers by accident.`],
 ['ex', 'Why sums can still differ', R`Computers round after each addition.`, [
   R`<code>0.1 + 0.2 + 0.3</code> gives <code>0.6000000000000001</code>.`,
   R`<code>0.3 + 0.2 + 0.1</code> gives <code>0.6</code>. Same numbers, another order.`,
   R`A GPU or several threads add in whatever order they finish. The last digits differ from run to run.`,
   R`In training such a tiny difference can grow, step after step, to a visibly different model.`]],
 ['rule', 'Two levels of the same', R`<b>Bit-identical</b>: same bytes, needs the same software, hardware, seed and deterministic settings, and is often slower. <b>Statistically the same</b>: scores vary within a known range. For comparisons, the second is what you need: run several seeds and report the spread.`],
 ['trap', R`Trying seeds until the score looks good and reporting that one. You selected luck.`],
 ['an', R`Two bakers with the same recipe. The loaves are not equal atom by atom, but both are good bread. If one loaf is flat, it was not chance.`],
 ['ck', { k: 'choice', q: R`Model A scores 0.842 with seed 0, model B 0.845 with seed 0. Across 5 seeds each varies by about ±0.006. What can you say?`, o: [
   [R`The difference is smaller than the seed noise, so there is no clear winner`, true, R`Compare several seeds for both.`],
   [R`B is better, the seed was the same`, false, R`The same seed does not make the noise disappear. Both models use the numbers differently.`],
   [R`A is better, because it is older`, false, R`Age is no argument.`]],
   hint: R`Compare 0.003 with 0.006.`, sol: R`Report mean and spread over several seeds.` }]
]},
{ id: 'l10', lv: 3, title: 'Run it twice without harm', goal: 'Make a step idempotent and its output complete or absent.', b: [
 ['p', R`Networks fail and jobs are restarted. A step is <b>idempotent</b> if running it twice has the same effect as running it once.`],
 ['p', R`<table class="t"><thead><tr><th>Not idempotent</th><th>Idempotent</th></tr></thead><tbody><tr><td>Append today’s rows to a table</td><td>Replace the partition “2026-12-22”</td></tr><tr><td>Insert a new record</td><td>Insert or replace by a fixed key</td></tr><tr><td>Write to <code>latest.csv</code></td><td>Write to a folder named after the input’s hash</td></tr></tbody></table>`],
 ['rule', 'All or nothing', R`A reader must never see half a file. Write to a temporary name in the <b>same folder</b>, then rename. On one file system the rename happens in a single step.<pre class="code"><code>tmp = target.with_suffix(".tmp")
tmp.write_bytes(data)
os.replace(tmp, target)   # one step</code></pre>`],
 ['ex', 'A restart in the middle', R`A job writes 1,000 rows and dies after 600. It is started again.`, [
   R`With “append”: the table has $600+1000 = 1600$ rows, 600 of them twice.`,
   R`With “replace this partition in one step”: the first try left nothing visible, the second writes 1,000. Correct.`]],
 ['an', R`A lift button. Pressing it five times calls one lift.`],
 ['trap', R`Using the current time inside a step: <code>date.today()</code>. Yesterday’s job, repeated today, processes the wrong day. Pass the date as an argument.`],
 ['ck', { k: 'num', q: R`A job appends 500 rows. It is run, fails after 200 rows, and is then restarted twice with full success each time. How many rows are in the table?`, a: 1200, l: 'rows',
   hint: R`Add everything that was appended.`, sol: R`$200+500+500 = 1200$, although 500 would be right.`, miss: [[500, R`Only if the step were idempotent.`], [1000, R`The failed attempt also left rows.`]] }]
]},
{ id: 'l11', lv: 4, title: 'Saving objects safely', goal: 'Explain why loading a pickle is running a program, and choose an alternative.', b: [
 ['p', R`<code>pickle</code> and <code>joblib</code> store Python objects. The file does not only hold data. It holds instructions for rebuilding the object, and these may call <b>any</b> function.`],
 ['p', R`<pre class="code"><code>class Surprise:
    def __reduce__(self):
        return (print, ("this ran while loading",))

import pickle
pickle.loads(pickle.dumps(Surprise()))
# prints: this ran while loading</code></pre> Here it is a harmless <code>print</code>. It could be any command.`],
 ['rule', 'Trust before loading', R`Load such files only if you know who made them <b>and</b> that nobody changed them since: check the hash against a record stored somewhere else. A check after loading is too late.`],
 ['p', R`<table class="t"><thead><tr><th>Format</th><th>Good for</th><th>Note</th></tr></thead><tbody><tr><td>JSON with numbers</td><td>Small linear models, thresholds</td><td>Readable, no code inside</td></tr><tr><td><code>skops</code></td><td>scikit-learn</td><td>Loads only types that are trusted; you review unknown ones</td></tr><tr><td><code>safetensors</code></td><td>Weights of neural networks</td><td>Only tensors; you need the code of the architecture</td></tr><tr><td>ONNX</td><td>Serving in other languages</td><td>A graph of standard operations; compare outputs after export</td></tr></tbody></table>`],
 ['an', R`A pickle is not a photo of a cake but a robot that bakes the cake in your kitchen. It might do something else in there.`],
 ['trap', R`Thinking that a virus scanner or a file extension makes a pickle safe. The danger is the design of the format, not a known bad pattern.`],
 ['ck', { k: 'choice', q: R`You receive <code>model.joblib</code> from a stranger and want to look at its attributes only. What do you do?`, o: [
   [R`Do not load it; ask for a data-only format, or use an isolated machine without secrets`, true, R`Looking requires loading, and loading runs code.`],
   [R`Load it and check the attributes before calling predict`, false, R`The code has already run by then.`],
   [R`Rename it to .json first`, false, R`The name changes nothing.`]],
   hint: R`When does the code inside run?`, sol: R`During loading. So the decision must come before.` }]
]}
  ],
  practice: [
   [1, R`What do <code>fit</code>, <code>transform</code> and <code>self</code> mean?`, R`Learn, use, this object.`, R`<code>fit</code> learns values from data and stores them. <code>transform</code> applies stored values. <code>self</code> is the object the method was called on.`],
   [1, R`<code>c = Centerer().fit([1, 2, 6])</code>. Give <code>c.transform([1, 2, 6])</code> and the sum of the result.`, R`Mean 3.`, R`$[-2, -1, 3]$. The sum is $0$. That is always so for the values used in <code>fit</code>, and a good test.`],
   [1, R`Write a <code>Doubler</code> with the same two methods that doubles each value.`, R`fit has nothing to learn.`, R`<pre class="code"><code>class Doubler:
    def fit(self, values):
        return self
    def transform(self, values):
        return [2 * v for v in values]</code></pre> It keeps <code>fit</code> so that it can replace a <code>Centerer</code>.`],
   [2, R`Apply <code>Centerer</code> fitted on [2, 4] and then <code>Doubler</code> to the value 10. Now swap the order, with the centerer still fitted on [2, 4]. Compare.`, R`Subtract then double; double then subtract.`, R`$(10-3)\times2 = 14$. Swapped: $20-3 = 17$. The order of steps is part of the model. (If you refit the centerer on doubled training data, its mean is 6 and you get $14$ again.)`],
   [2, R`Find two problems: <code>def add(x, seen=[]): seen.append(x); return seen</code>.`, R`When is the list created?`, R`The default list is created once, when the function is defined, and shared by all calls. So <code>add(1)</code> and then <code>add(2)</code> returns <code>[1, 2]</code>. Second, the function changes its argument and returns it, which surprises callers. Use <code>seen=None</code> and create a new list inside.`],
   [2, R`A nightly step writes <code>features.csv</code> directly. The training step starts at a fixed time and sometimes trains on half a file. Give two repairs.`, R`Visibility and order.`, R`Write to a temporary name and rename at the end, so that the file is complete or absent. And start training because the previous step <b>succeeded</b>, not because of the clock.`],
   [3, R`A scaler is fitted on all data before cross-validation. Where is the leak, and how large is it usually?`, R`What does each fold know about its validation part?`, R`The mean and the spread include the validation rows. With many rows and simple scaling the effect is often tiny. With few rows, or with steps that use the <b>target</b> (feature selection, target encoding), it can be huge. The rule is the same: put every learned step inside the pipeline that is fitted per fold.`],
   [3, R`A seed is fixed, but two runs on the same GPU differ in the fourth decimal. Explain to a colleague why this is not a bug, and when you would insist on identical runs.`, R`Order of additions.`, R`Parallel sums finish in varying order, and rounding makes the result depend on the order. You insist on identical runs when debugging (to separate a code change from noise), in regulated settings that demand exact repetition, or to test that a refactoring changed nothing. Then switch on deterministic operations and accept lower speed.`],
   [4, R`Design a step that downloads a file, checks it and publishes it, so that it can be stopped at any moment and started again.`, R`Temporary name, hash, rename, and a check at the start.`, R`(1) Compute the target name from the expected hash. (2) If the target exists and its hash is right, stop: done. (3) Download to <code>target.tmp-RUNID</code> in the same folder. (4) Compare the hash; on failure delete the temporary file and raise. (5) <code>os.replace</code> to the target. A stop before (5) leaves only a temporary file, which a later run may clean up. Two runs at once write the same content, so the last rename does no harm.`],
   [4, R`Prove that centering is idempotent only in a special sense: applying the <b>fitted</b> centerer twice is not the same as once, but refitting on its own output changes nothing more.`, R`Mean $m$; apply twice.`, R`Fitted with mean $m$: once gives $x-m$, twice gives $x-2m$. They are equal only if $m=0$. If you refit on the output, the new mean is $\frac1n\sum(x_i-m) = m-m = 0$, so the second step subtracts $0$. Practical meaning: a pipeline that by accident centers twice with the stored mean is wrong for every $m\ne0$, and this happens when both the training code and the server center the input.`]
  ]
});
}
