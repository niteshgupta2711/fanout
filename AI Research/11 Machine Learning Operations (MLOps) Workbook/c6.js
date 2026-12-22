{
COURSE.push({
  id: 'c6', num: '6', title: 'From a database to a prepared row', blurb: 'Fetch, freeze, check and transform data, in training and in service, with the same code.',
  lessons: [
{ id: 'l1', lv: 1, title: 'The running example: who is interested?', goal: 'Define a prediction target precisely.', b: [
 ['p', R`An insurance company wants to call customers about vehicle insurance. The model should tell which customers are likely to say “yes, tell me more”.`],
 ['p', R`Two features: the <b>age of the vehicle</b> in years and the <b>annual premium</b> (what the customer pays now per year). The target is 1 if the customer <b>expressed interest</b>, otherwise 0. All six rows are invented: <table class="t"><thead><tr><th>Vehicle age</th><th>Premium</th><th>Interested</th></tr></thead><tbody><tr><td>1</td><td>100</td><td>0</td></tr><tr><td>2</td><td>120</td><td>0</td></tr><tr><td>3</td><td>130</td><td>0</td></tr><tr><td>6</td><td>200</td><td>1</td></tr><tr><td>7</td><td>220</td><td>1</td></tr><tr><td>8</td><td>240</td><td>1</td></tr></tbody></table>`],
 ['rule', 'The target is not the wish', R`“Expressed interest” is not “bought a policy”, and not “will be profitable”. Write down exactly what was observed, when, and for whom. The model can only learn that.`],
 ['an', R`Counting raised hands at the question “who likes cake?” does not tell you who will pay for one.`],
 ['trap', R`Only customers who were called have an answer. If only owners of old cars were called, the data says nothing about the others. The table does not show this gap.`],
 ['ck', { k: 'choice', q: R`The model finds interested customers very well, but sales do not rise. What is the most likely explanation?`, o: [
   [R`Interest and purchase are different targets`, true, R`The model does what it was asked, and it was asked the wrong thing.`],
   [R`The model needs more layers`, false, R`It already predicts its target well.`],
   [R`The premium has the wrong currency`, false, R`Then it would not predict well.`]],
   hint: R`What did we label with 1?`, sol: R`Check whether interest leads to purchases before optimising it further.` }]
]},
{ id: 'l2', lv: 2, title: 'Scaling and model as one object', goal: 'Read a pipeline and the numbers it learned.', b: [
 ['p', R`The premium is much larger than the age. <b>Standardizing</b> gives both the same scale: subtract the mean, divide by the standard deviation. Then a <b>logistic regression</b> turns a weighted sum into a probability.`],
 ['p', R`<pre class="code"><code>from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(
    StandardScaler(), LogisticRegression())
model.fit(train_x, train_y)
model.predict([[2, 110], [7, 230]])   # [0 1]</code></pre>`],
 ['ex', 'What happens inside', R`The row [7, 230]. Learned means: 4.5 and 168.33. Learned spreads: 2.63 and 53.67.`, [
   R`Age: $(7-4.5)/2.63 = 0.95$. Premium: $(230-168.33)/53.67 = 1.15$.`,
   R`Weights: 0.852 and 0.881, constant 0.011. Sum: $0.852\times0.95+0.881\times1.15+0.011 = 1.83$.`,
   R`Probability: $1/(1+e^{-1.83}) = 0.862$. Above 0.5, so the answer is 1.`,
   R`For [2, 110] the same steps give $0.147$, so 0.`]],
 ['rule', 'One object', R`Save scaler and model <b>together</b>. The means 4.5 and 168.33 are part of the model, just like the weights. They stay fixed when you predict.`],
 ['trap', R`Checking only the two rows shown here and calling the model tested. They lie right inside the pattern we invented.`],
 ['an', R`A lock and its key ring. Sending only the lock helps nobody.`],
 ['ck', { k: 'num', q: R`Standardize a vehicle age of 4.5 with mean 4.5 and spread 2.63.`, a: 0,
   hint: R`Subtract the mean first.`, sol: R`$(4.5-4.5)/2.63 = 0$. The average value always becomes 0.` }]
]},
{ id: 'l3', lv: 2, title: 'The swapped columns', goal: 'Explain why a wrong order gives a confident wrong answer.', b: [
 ['p', R`A list has no names. <code>[2, 110]</code> means age 2 and premium 110. What if a caller sends <code>[110, 2]</code>?`],
 ['ex', 'What the model sees', R`It reads: vehicle age 110 years, premium 2.`, [
   R`The shape is right: two numbers. There is <b>no error</b>.`,
   R`Age: $(110-4.5)/2.63 = 40.1$. Premium: $(2-168.33)/53.67 = -3.1$.`,
   R`Sum: $0.852\times40.1-0.881\times3.1+0.011 = 31.4$. Probability: practically $1$.`,
   R`The correct answer was “not interested” with probability $0.147$ for interest. The swapped row says “interested” with full certainty.`]],
 ['rule', 'Names outside, order inside', R`Accept named fields from outside. Build the ordered row in <b>one</b> place, from a feature list that is saved with the model: <pre class="code"><code>row = [record[name] for name in bundle["features"]]</code></pre>`],
 ['p', R`Save as one bundle: version, feature order, target, library version and the pipeline. Note that <code>joblib.load</code> can run code: load only files you trust (chapter 3).`],
 ['an', R`Reading a phone number to someone as “area code last”. All digits are right, and the wrong person answers.`],
 ['trap', R`Trusting high confidence. The model is most certain exactly where the input is most absurd, because it lies far outside anything it has seen.`],
 ['ck', { k: 'choice', q: R`What would have stopped the swapped row?`, o: [
   [R`Named fields and a range check, for example age at most 60 years`, true, R`110 is impossible for this feature.`],
   [R`A check that two numbers arrived`, false, R`Two numbers did arrive.`],
   [R`A check that the probability is high`, false, R`It was close to 1.`]],
   hint: R`What was wrong: the count, or the meaning?`, sol: R`Names prevent it, ranges detect it.` }]
]},
{ id: 'l4', lv: 1, title: 'MongoDB: documents, not tables', goal: 'Read a document database and choose rows and fields.', b: [
 ['p', R`Training rows usually live in a database. <b>MongoDB</b> stores <b>documents</b>: records with named fields, much like JSON. Documents of one kind form a <b>collection</b>. Unlike in a classic table, two documents may have different fields.`],
 ['p', R`<pre class="code"><code>{"_id": 1, "vehicle_age_years": 1,
 "annual_premium": 100, "interested": 0}
{"_id": 2, "vehicle_age_years": 5,
 "annual_premium": 200, "interested": 1}
{"_id": 3, "vehicle_age_years": 7,
 "annual_premium": 240, "interested": 0}</code></pre>`],
 ['rule', 'Two questions, two arguments', R`The <b>filter</b> decides <b>which documents</b>. The <b>projection</b> decides <b>which fields</b>. <pre class="code"><code>rows = customers.find(
    {"vehicle_age_years": {"$gte": 5}},
    {"_id": 0, "vehicle_age_years": 1,
     "interested": 1})</code></pre> <code>$gte</code> means “greater than or equal”.`],
 ['ex', 'Predict the results', R`With the three documents above.`, [
   R`Filter “at least 5”: documents 2 and 3. So two rows, with two fields each.`,
   R`Change 5 to 7: only document 3 remains, with <code>interested: 0</code>.`,
   R`Remove <code>"_id": 0</code> from the projection: the same rows, but now <b>with</b> <code>_id</code>. This field is included unless you switch it off.`]],
 ['trap', R`Leaving <code>_id</code> in the training features by accident. Numbers that grow with time can “predict” the target and are worthless later.`],
 ['an', R`Filter: which drawers you open. Projection: which papers you take out of each.`],
 ['ck', { k: 'num', q: R`Filter <code>{"annual_premium": {"$gte": 200}}</code> on the three documents. How many rows come back?`, a: 2, l: 'rows',
   hint: R`Premiums: 100, 200, 240.`, sol: R`200 and 240. Equality counts.`, miss: [[1, R`<code>$gte</code> includes 200.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Connecting properly', goal: 'Test a connection, write safely and protect the login.', b: [
 ['p', R`<pre class="code"><code>import os
from pymongo import MongoClient

client = MongoClient(
    os.environ["MONGODB_URI"],
    serverSelectionTimeoutMS=3000)
client.admin.command("ping")   # really asks</code></pre>`],
 ['rule', 'Building the client proves nothing', R`<code>MongoClient(…)</code> returns at once, even if no server exists. It connects in the background. Only a real command, such as <code>ping</code> or a query, shows whether server, network and login work.`],
 ['p', R`To write so that repeating does no harm, replace by key: <pre class="code"><code>customers.replace_one(
    {"_id": doc["_id"]}, doc, upsert=True)</code></pre> <b>Upsert</b> means: update if it exists, insert if not. Running the script twice still gives three documents.`],
 ['p', R`For practice, a throw-away server: <pre class="code"><code>docker run --rm -d --name practice-mongo \
  -p 127.0.0.1:27019:27017 mongo:8.0</code></pre> The part <code>127.0.0.1:</code> matters. Without it the database is offered on all network interfaces, and this one has no password.`],
 ['trap', R`The connection address with the password inside the code. Take it from an environment variable or a secret manager, and if it is missing, stop with a message such as “MONGODB_URI is not set”. Never print the address itself.`],
 ['an', R`Writing a phone number down does not mean that someone will answer. Call.`],
 ['ck', { k: 'choice', q: R`<code>MongoClient("mongodb://127.0.0.1:27019")</code> runs without an error. What do you know?`, o: [
   [R`Only that the address is well formed`, true, R`Send a ping.`],
   [R`The server is running`, false, R`No answer from it was needed yet.`],
   [R`The collection has data`, false, R`Nobody looked.`]],
   hint: R`Did the program wait for an answer?`, sol: R`Ping, then count documents.` }]
]},
{ id: 'l6', lv: 2, title: 'Freeze the extract', goal: 'Create a snapshot with a manifest from a changing source.', b: [
 ['p', R`The same query gives different rows tomorrow. So training must not read directly from the living database. First comes <b>ingestion</b>: fetch once, store unchanged, describe it.`],
 ['p', R`The <b>manifest</b> is the description: <pre class="code"><code>{"source": "insurance.customers",
 "selection": {"vehicle_age_years": {"$gte": 0}},
 "schema": ["annual_premium", "interested",
            "vehicle_age_years"],
 "captured_at": "2026-12-22T03:00:00Z",
 "rows": 3,
 "sha256": "9f2c…"}</code></pre>`],
 ['rule', 'Four steps', R`(1) Fetch the rows. (2) Sort them by a fixed key and write them in one fixed form, so that the same content gives the same bytes. (3) Compute the hash. (4) Store data and manifest in a new folder named after the hash. Never write into an old folder.`],
 ['ex', 'The source changes', R`Snapshot A was taken. Then somebody corrects a label in the database.`, [
   R`Checking snapshot A against its manifest: still <b>True</b>. It is a copy and does not follow the source.`,
   R`A new ingestion gives other bytes, another hash, another folder: snapshot B.`,
   R`Both can be used. The record of a model says which one it was.`,
   R`If somebody edits a label directly <b>inside</b> snapshot A, the check gives <b>False</b>.`]],
 ['trap', R`Reading a matching hash as “the data is right”. It says “unchanged since the capture”. Wrong labels stay wrong labels.`],
 ['an', R`A photo of a busy square. The people walk on, but the photo stays.`],
 ['ck', { k: 'choice', q: R`You edit one label in the stored <code>records.json</code> and run the verification. What does it say?`, o: [
   [R`Mismatch: the bytes differ from the manifest`, true, R`Any change is found, also a correct “repair”.`],
   [R`Match, because the number of rows is the same`, false, R`The hash covers the content, not only the count.`],
   [R`Match, if the new label is correct`, false, R`The hash knows nothing about correctness.`]],
   hint: R`What goes into the hash?`, sol: R`Every byte. Create a new snapshot for corrections.` }]
]},
{ id: 'l7', lv: 3, title: 'When the extract is larger than one moment', goal: 'Fetch large, changing data without gaps or duplicates.', b: [
 ['p', R`Fetching 50 million rows takes an hour. Meanwhile people keep writing. A <b>saved file</b> is therefore not automatically a <b>consistent picture</b>: early rows show the state of 3:00, late rows the state of 4:00.`],
 ['rule', 'Three remedies', R`<b>Database snapshot</b>: read everything as of one moment (snapshot reads or a copy of the database). <b>Closed windows</b>: fetch only days that are finished. <b>Watermark</b>: remember the last change time you processed, and fetch what is newer.`],
 ['ex', 'A watermark that loses rows', R`Last run: watermark 12:00:00. Rows get their <code>updated_at</code> when they are created, but become visible only when their transaction ends.`, [
   R`A slow transaction sets 11:59:58 and becomes visible at 12:00:05.`,
   R`Your run at 12:00:00 did not see it. The next run asks for “newer than 12:00:00”.`,
   R`11:59:58 is not newer. The row is lost forever, silently.`,
   R`Remedy: go back by a safety margin, for example 10 minutes, and write by key, so that rows fetched twice do no harm.`]],
 ['p', R`Work in batches with a checkpoint after each. A restart continues at the last completed batch. The manifest is written <b>last</b>: a folder without a manifest is unfinished and must be ignored.`],
 ['trap', R`Paging with “skip 1,000, take 1,000” while rows are inserted. Rows shift, and some appear twice or never. Page by key: “ID greater than the last one I saw”.`],
 ['an', R`Counting the people in a room while the door is open. Either close the door or count from a photo.`],
 ['ck', { k: 'choice', q: R`Why does the ten-minute overlap not create duplicates?`, o: [
   [R`Because rows are written by key, so a second copy replaces the first`, true, R`Overlap and upsert belong together.`],
   [R`Because the database deletes duplicates`, false, R`It does not do that by itself.`],
   [R`Because ten minutes is short`, false, R`Even one second can contain rows.`]],
   hint: R`What happens when the same key is written twice?`, sol: R`At-least-once fetching plus idempotent writing gives the right result.` }]
]},
{ id: 'l8', lv: 2, title: 'Validation: accept or refuse', goal: 'Write a check that names the broken row and rule.', b: [
 ['p', R`<b>Validation</b> asks whether data keeps the contract. It changes nothing. Its answer is yes, or an exact complaint.`],
 ['p', R`<pre class="code"><code>def check(record):
    if set(record) != {"vehicle_age_years"}:
        raise ValueError(f"fields: {sorted(record)}")
    age = record["vehicle_age_years"]
    if age is None:
        return None              # allowed: unknown
    if isinstance(age, bool) or \
       not isinstance(age, (int, float)):
        raise ValueError("age must be a number")
    if not math.isfinite(age) or age &lt; 0:
        raise ValueError("age must be finite, &gt;= 0")
    return float(age)</code></pre>`],
 ['ex', 'Five inputs', R`Which pass?`, [
   R`<code>5</code>: passes. <code>None</code>: passes, because the contract allows “unknown”.`,
   R`<code>"old"</code> and a missing field: refused with a clear reason.`,
   R`<code>-1</code>: refused. <code>True</code>: refused, although Python treats <code>True</code> as 1.`,
   R`<code>100</code>: <b>passes</b>. A hundred-year-old car is unusual but not forbidden. Whether the model is any good there is another question.`]],
 ['rule', 'Do not repair silently', R`Changing <code>-1</code> to 0 or cutting 100 down to 20 hides a problem from everybody. Refuse it, or set it aside in a <b>quarantine</b> table with the reason, and count how often it happens.`],
 ['trap', R`Stopping the whole nightly job because of one bad row in a million. Set a limit: bad rows go to quarantine, and the job stops only if they exceed, for example, 1%.`],
 ['an', R`A doorman with a list. He does not lend people a tie, and he does not close the club because of one guest.`],
 ['ck', { k: 'choice', q: R`Age 100 passes the contract. What does this mean?`, o: [
   [R`The value is allowed; it says nothing about how good the prediction will be`, true, R`Validity, familiarity and quality are three questions.`],
   [R`The model has seen such cars`, false, R`The contract does not look at training data.`],
   [R`The value is certainly a typing error`, false, R`It may be a classic car.`]],
   hint: R`What does a contract check compare?`, sol: R`Only with the agreed rules.` }]
]},
{ id: 'l9', lv: 2, title: 'Transformation: learn from training rows only', goal: 'Fill and scale held-out rows with training values.', b: [
 ['p', R`Models need numbers without gaps. A common preparation: replace a missing age by the training <b>median</b>, then standardize.`],
 ['ex', 'By hand', R`Training ages: 1, 3, 5, 7. Held-out rows: 100 and missing.`, [
   R`Learn from training: median $4$, mean $4$, spread $\sqrt{(9+1+1+9)/4} = \sqrt5 = 2.236$.`,
   R`Row 100: $(100-4)/2.236 = 42.93$. Far away from everything, and visibly so.`,
   R`Missing row: becomes $4$, then $(4-4)/2.236 = 0$.`,
   R`The learned mean is still $4$ afterwards ✓. Transforming teaches nothing.`]],
 ['ex', 'The mistake: fit_transform on held-out rows', R`Now the preparation learns from 100 and the missing value.`, [
   R`Median of the only known value: $100$. The gap becomes $100$.`,
   R`Both rows are $100$: mean $100$, spread $0$ (treated as 1). Result: <code>[0.0]</code> and <code>[0.0]</code>.`,
   R`The strange car now looks perfectly average, and a missing value looks like a hundred-year-old car.`,
   R`Information from the evaluation has entered the preparation. That is leakage.`]],
 ['rule', 'Order of work', R`<b>Split first.</b> Then fit every learned step on the training part only: filling, scaling, encoding, feature selection. In cross-validation put these steps into the pipeline, so that each fold repeats them.`],
 ['trap', R`Losing the fact that a value was missing. Missing can be informative: perhaps the owner did not want to say. Add a column “age is missing” (0 or 1) and let the model decide.`],
 ['an', R`A tailor takes your measurements once. The dress is not measured again on each guest who looks at it.`],
 ['ck', { k: 'num', q: R`Training ages 1, 3, 5, 7. What does a held-out age of 7 become? Give 2 decimals ($\sqrt5 = 2.236$).`, a: 1.34,
   hint: R`Mean 4, spread 2.236.`, sol: R`$3/2.236 = 1.34$.`, miss: [[3, R`Divide by the spread.`], [0, R`That would come out if you fitted on the held-out row.`]] }]
]},
{ id: 'l10', lv: 2, title: 'Categories, and values never seen before', goal: 'Encode categories without breaking on new ones.', b: [
 ['p', R`A column holds fuel types: petrol, diesel, electric. <b>One-hot encoding</b> makes one 0/1 column per known type. In service, “hydrogen” arrives. What now?`],
 ['p', R`<table class="t"><thead><tr><th>Option</th><th>Result</th><th>Good when</th></tr></thead><tbody><tr><td>Error</td><td>Request is refused</td><td>A new value means that something is broken</td></tr><tr><td>All zeros (<code>handle_unknown="ignore"</code>)</td><td>Prediction without this information</td><td>New values are normal and rare</td></tr><tr><td>Own group “other”</td><td>The model learned what rare types look like</td><td>There were enough rare values in training</td></tr></tbody></table>`],
 ['rule', 'Decide, and count', R`Each option is fine if it was chosen deliberately. In every case count the unknown values. If they rise from 0.1% to 15%, the world or the client has changed.`],
 ['ex', 'A silent failure', R`The app is updated and now sends “Petrol” with a capital letter.`, [
   R`The encoder knows only “petrol”. With “ignore”, every petrol car becomes all zeros.`,
   R`No error, normal response times, worse predictions for half of the customers.`,
   R`The counter for unknown values jumps from 0 to 50%. This one measurement finds the problem within minutes.`]],
 ['trap', R`Using numbers for categories without an order: petrol = 1, diesel = 2, electric = 3. A linear model now believes that electric is three times petrol.`],
 ['an', R`A form with tick boxes. For a new kind of answer you need a box “other”, and somebody who reads how often it is ticked.`],
 ['ck', { k: 'num', q: R`A fuel column has 3 known types and unknown values are ignored. How many of the 3 new columns are 1 for “hydrogen”?`, a: 0,
   hint: R`Is there a column for it?`, sol: R`None. All three are 0.`, miss: [[1, R`Only if there were a group “other”.`]] }]
]},
{ id: 'l11', lv: 3, title: 'Checks for a whole dataset', goal: 'Write checks on the table, not only on the row.', b: [
 ['p', R`Each row can be valid while the table is wrong: half the rows are missing, or all are from yesterday.`],
 ['p', R`<table class="t"><thead><tr><th>Check</th><th>Example rule</th></tr></thead><tbody><tr><td>Volume</td><td>Rows today between 50% and 200% of the median of the last 14 days</td></tr><tr><td>Freshness</td><td>Newest event is less than 2 hours old</td></tr><tr><td>Uniqueness</td><td>No customer ID twice</td></tr><tr><td>Completeness</td><td>At most 5% missing ages</td></tr><tr><td>Relation</td><td>Every order belongs to a known customer</td></tr><tr><td>Distribution</td><td>Share of interested customers between 5% and 25%</td></tr><tr><td>Between tables</td><td>No row is in training <b>and</b> test</td></tr></tbody></table>`],
 ['rule', 'Block or warn', R`Block when continuing would do damage: empty table, duplicate keys, overlap of training and test. Warn when a person should look: a slightly unusual share. If everything blocks, people switch the checks off.`],
 ['ex', 'Find a sensible limit', R`Rows per day over two weeks lie between 9,000 and 11,000. Today: 6,100.`, [
   R`Median 10,000. The rule “at least 50%” lets 6,100 pass.`,
   R`But 6,100 has never happened. Warn below 80% and block below 50%.`,
   R`Public holiday? Then compare with the same weekday or the last holiday, or write down the exception.`]],
 ['trap', R`Learning the limits from data that already contains the fault. Look at the reference period first.`],
 ['an', R`Checking each egg for cracks, and also counting whether there are twelve in the box.`],
 ['ck', { k: 'choice', q: R`Every row passes the contract. The table contains yesterday’s file a second time. Which check finds it?`, o: [
   [R`Freshness or uniqueness`, true, R`Old times, repeated IDs.`],
   [R`The type check of each field`, false, R`All types are fine.`],
   [R`Validation of the age range`, false, R`Yesterday’s ages are valid.`]],
   hint: R`What is wrong: a row or the collection?`, sol: R`Only checks on the whole table see it.` }]
]},
{ id: 'l12', lv: 4, title: 'Point-in-time correctness', goal: 'Join features to labels without using the future.', b: [
 ['p', R`Most serious leaks do not come from scaling. They come from <b>time</b>. A training row must contain only what was known at the moment of the prediction.`],
 ['ex', 'A leak in a table join', R`On 10 March you predict whether a customer will cancel. The table <code>customers</code> has a column <code>support_calls</code>, always updated.`, [
   R`Today, in June, you build training data and join the current value: 7 calls.`,
   R`On 10 March it was 1. Six calls came during the cancellation.`,
   R`The model learns “many calls means cancelled”. Offline: 95% accuracy. Live: the calls have not happened yet, and the accuracy collapses.`,
   R`Correct: join the latest value <b>before</b> 10 March. This is an “as-of join”.`]],
 ['rule', 'The rule of three times', R`Store for each fact: when it <b>happened</b> (event time) and when your system <b>knew</b> it (arrival time). A training row for time $t$ may use a fact only if its arrival time is before $t$. Event time alone is not enough if data arrives late.`],
 ['p', R`A <b>feature store</b> does this for you: the same definition gives historical values for training (with as-of joins) and current values for serving (from a fast database). It helps when many models share features. For one model, a well-tested function and a table with history are enough.`],
 ['trap', R`A random split for data with time. Rows of the same customer from March and April land in training and test. Split by time: train until February, test on March, and leave a gap as long as it takes for labels to arrive.`],
 ['an', R`An exam on Friday. You may use everything you learned until Friday, and not the solution sheet from Monday, even though it is lying in the same folder today.`],
 ['ck', { k: 'choice', q: R`A payment happened on 9 March and reached your database on 12 March. May the training row for a prediction on 10 March use it?`, o: [
   [R`No: on 10 March the system did not know it`, true, R`Arrival time decides.`],
   [R`Yes: it happened before 10 March`, false, R`Live, the value would have been missing.`],
   [R`Yes, if the payment was small`, false, R`The amount does not matter.`]],
   hint: R`What would the live service have seen?`, sol: R`Only facts that had arrived.` }]
]}
  ],
  practice: [
   [1, R`Filter or projection? (a) only cars from 5 years on, (b) without names, (c) only interested customers, (d) only age and premium.`, R`Which documents, which fields?`, R`(a) filter, (b) projection, (c) filter, (d) projection.`],
   [1, R`Training ages 2, 4, 9. Learn the median and fill the held-out rows [missing, 6].`, R`Middle value.`, R`Median 4. Result: $[4, 6]$. The held-out 6 does not influence the median.`],
   [1, R`Why does a manifest contain the selection (the filter)?`, R`Two extracts with the same number of rows.`, R`Because rows alone do not show what was left out. With the filter you can see that, for example, only cars from 5 years on were fetched, and that the model knows nothing about younger ones.`],
   [2, R`Training ages 1, 3, 5, 7 and one missing value, filled with the median. Compute mean and spread after filling.`, R`Values 1, 3, 4, 5, 7.`, R`Median of the known values is $4$. Mean $= 20/5 = 4$. Spread $= \sqrt{(9+1+0+1+9)/5} = \sqrt4 = 2$. Filling with the centre makes the spread smaller (it was 2.236). With many gaps the effect is strong.`],
   [2, R`Write validation rules for <code>annual_premium</code>: a number, required, in euros, sensible range. Which inputs do you test?`, R`Good, boundary, wrong type, missing, infinite.`, R`Rules: field required; number but not bool; finite; $0\lt x\le 20{,}000$ (agreed with the business). Test: 100 ✓, 20000 ✓, 0 ✗, −5 ✗, "100" ✗, missing ✗, infinity and NaN ✗, True ✗, 20000.01 ✗.`],
   [2, R`The same ingestion runs twice by accident with an unchanged source. What should happen?`, R`Content gives the name.`, R`Same rows, same order, same bytes, same hash. The target folder exists and its check is right, so the second run reports “already there” and changes nothing. <code>captured_at</code> belongs into the manifest, not into the hashed data.`],
   [3, R`A pipeline uses the target encoding “average interest per region”, computed on all training rows, inside cross-validation. Show the leak with a region that has one single customer.`, R`What is the average of one value?`, R`For this customer the encoded value equals their own label: 1 if interested, 0 if not. The model can read the answer. In the validation fold the value was computed <b>with</b> the validation label. Correct: compute it from the other folds only and shrink small groups towards the overall average.`],
   [3, R`Live rows with “missing age” rise from 2% to 40%. All requests pass validation, because missing is allowed. What does the model do, and what should have happened?`, R`Everyone becomes the median car.`, R`40% of customers are treated as average cars. Predictions move to the middle and nothing fails. A check on the share of missing values (a table rule on live data) should have alerted. Cause: probably an app version that no longer sends the field. Compare by client version.`],
   [4, R`Design an as-of join in words or SQL for predictions(customer, t) and facts(customer, value, event_time, arrival_time).`, R`Latest fact that had arrived before t.`, R`For each prediction take facts with the same customer and <code>arrival_time &lt; t</code>, sort by <code>event_time</code> descending and then <code>arrival_time</code> descending, and keep the first. In SQL: <code>ROW_NUMBER() OVER (PARTITION BY p.customer, p.t ORDER BY f.event_time DESC, f.arrival_time DESC) = 1</code>. Customers without facts stay in the result with a missing value (left join). Test: insert a fact with <code>arrival_time</code> after <code>t</code> and check that the result does not change.`],
   [4, R`The model from lesson 2 answers [110, 2] with probability 1.000. Give an argument why any linear model is most certain far away from the data, and two ways to notice such inputs.`, R`What happens to $w\cdot x$ when $x$ grows?`, R`The score is $w\cdot z+b$ and grows without limit along any direction with $w\cdot z\ne0$; the sigmoid then goes to 0 or 1. Far away means large $|z|$, so certainty rises exactly where there is no evidence. To notice: range checks from training data (for example, any $|z|\gt4$), or a distance such as the Mahalanobis distance to the training mean, which also finds unusual combinations. Refuse such rows or answer “not certain”, and count them.`]
  ]
});
}
