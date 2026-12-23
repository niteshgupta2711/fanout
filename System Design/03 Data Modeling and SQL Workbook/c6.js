{
COURSE.push({ id: 'c6', num: '6', title: 'Live changes and real-life data', blurb: 'Change tables while people use them, and store money, time, history, deleted things, many customers and bookings without regret.', lessons: [
{ id: 'l1', lv: 1, title: 'Money, time and text', goal: 'Pick column types that cannot store the wrong thing.', b: [
 ['p', R`A parking app stores prices as <code>double precision</code>. The monthly total of one car park is 41,200.00 by hand and 41,199.99999999 in the report. The accountant does not find this funny.`],
 ['viz', 's03_money', 'Start with 10 additions, then go to 100,000. Which rows stay exact?'],
 ['rule', 'Money', R`Store money as <b>whole cents</b> in a <code>bigint</code>, or as <code>numeric(12,2)</code>. Never as <code>real</code> or <code>double precision</code>.<br>Store the <b>currency</b> next to it. 500 yen are 500 of the smallest unit, 500 euros are 50,000, and Kuwait’s dinar has three decimals.`],
 ['p', R`Divide with care. 10.00 euros among 3 people: 3.33 + 3.33 + 3.33 = 9.99. Give two people 3.33 and one 3.34, and decide by a fixed rule who gets the extra cent. The sum of the parts must be the whole, always.`],
 ['h', 'Time: three different things'],
 ['p', R`<table class="t"><thead><tr><th>You mean</th><th>Example</th><th>Store</th></tr></thead><tbody><tr><td>A <b>moment</b> that has happened</td><td>The car drove in</td><td><code>timestamptz</code></td></tr><tr><td>A <b>calendar day</b></td><td>Birthday, public holiday</td><td><code>date</code></td></tr><tr><td>A <b>future time on a wall clock</b></td><td>Dentist on 3 June 2030, 09:00 in Madrid</td><td>Local time <b>and</b> the zone name: <code>timestamp</code> + <code>'Europe/Madrid'</code></td></tr></tbody></table>`],
 ['p', R`<code>timestamptz</code> does not store a time zone, in spite of its name. It converts the input to UTC (world time) and shows it in the zone of the session. That is what you want for moments. <code>timestamp</code> without zone stores only what the clock says, and nobody knows where that clock hangs.`],
 ['ex', 'Why the dentist is different', R`Today, 09:00 in Madrid in June means 07:00 UTC. You store 07:00 UTC. Next year the government abolishes summer time.`, [
   R`Now 07:00 UTC is <b>08:00</b> in Madrid.`,
   R`Your reminder says 08:00. The patient comes an hour early.`,
   R`The appointment was never “07:00 UTC”. It was “when the clock in Madrid shows 9”.`,
   R`So store <code>2030-06-03 09:00</code> and <code>Europe/Madrid</code>, and compute UTC when you need it. You may keep the computed value in an extra column for searching, and compute it again when the rules change ✓.`]],
 ['p', R`<b>Text.</b> <code>text</code> and <code>varchar(50)</code> are equally fast in PostgreSQL. A limit is a business rule, so choose one that you mean. Phone numbers, postcodes and account numbers are text: they may begin with 0, and nobody adds them up. Lists of allowed values: a <code>CHECK</code> or a small reference table is easier to change than an <code>ENUM</code> type, from which PostgreSQL cannot remove a value.`],
 ['trap', R`<code>WHERE paid_at BETWEEN '2026-05-01' AND '2026-05-31'</code>. The second value means 31 May at <b>00:00</b>, so the whole last day is missing. Write <code>paid_at &gt;= '2026-05-01' AND paid_at &lt; '2026-06-01'</code>. It is right for every month and every precision.`],
 ['ck', { k: 'num', q: R`A bill of 100.00 euros is split among 7 people, in whole cents, as evenly as possible. How many people pay one cent more than the others?`, a: 4, l: 'people',
   hint: R`Work in cents: 10,000 divided by 7, with remainder.`, sol: R`$10{,}000 = 7 \times 1{,}428 + 4$. So 4 people pay 14.29 and 3 pay 14.28. Check: $4 \times 14.29 + 3 \times 14.28 = 57.16 + 42.84 = 100$ ✓.` }],
 ['ck', { k: 'choice', q: R`A concert begins on 12 June 2029 at 20:00 in Lisbon. How do you store the beginning, so that it stays right even if Portugal changes its rules for summer time?`, a: 0, l: '', o: [
   [R`The local time 2029-06-12 20:00 and the zone name <code>Europe/Lisbon</code>`, true, R`This is what was promised. The moment in UTC can be computed from it at any time, with the rules that are valid then.`],
   [R`As <code>timestamptz</code> only`, false, R`This fixes the moment with today’s rules. After a change the clock in Lisbon could show 19:00 at this moment.`],
   [R`The local time and the offset <code>+01:00</code>`, false, R`The offset is today’s rule. It is exactly the thing that may change.`],
   [R`As a <code>date</code>, because the hour can change`, false, R`The hour on the wall clock is certain: 20:00. It must be stored.`]],
   hint: R`What is printed on the ticket?`, sol: R`The promise is about the clock on the wall in Lisbon. Store the clock time and the name of the place whose rules apply.` }]
]},
{ id: 'l2', lv: 2, title: 'Change the shape while everybody works', goal: 'Carry out a column change in steps that old and new programs both survive.', b: [
 ['p', R`The parking app stored prices as text: “2.50”. Now you want <code>price_cents integer</code>. In a small project you change the column and the program at the same time. With 30 servers there is no “same time”. During a deployment, <b>old and new programs run side by side</b>, for minutes, and mobile apps for years.`],
 ['rule', 'Expand, move, contract', R`<b>Expand</b>: add the new shape next to the old one. Nothing breaks, because nobody has to know it.<br><b>Move</b>: copy new writes, fill old rows, check, then let the readers change over.<br><b>Contract</b>: remove the old shape when nobody uses it any more.<br>At every step, the program version before and the one after must both work.`],
 ['viz', 's03_expand', 'Move through the steps slowly. At each one ask: if I must go back to the old program now, does it still find correct data?'],
 ['p', R`Two ideas make this safe. First, <b>one column leads</b>. While both exist, only one of them is the truth, and the other one is a copy. If some programs write one and some the other, nobody can say which is right. Second, the copy is made <b>in the database</b>, by a trigger, because old programs do not know that there is something to copy:`],
 ['p', R`<pre class="code"><code>CREATE FUNCTION fill_cents() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.price ~ '^\d+(\.\d{1,2})?$' THEN
    NEW.price_cents := round(NEW.price::numeric * 100);
  ELSE
    NEW.price_cents := NULL;      -- report it, do not refuse it
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER fill_cents BEFORE INSERT OR UPDATE OF price
ON tariffs FOR EACH ROW EXECUTE FUNCTION fill_cents();</code></pre>`],
 ['p', R`Note the ELSE. Yesterday the table accepted “2,50”. If the trigger fails on it, you have broken an old program with a change that was meant to be invisible.`],
 ['ex', 'The backfill of 80 million rows', R`One UPDATE for all rows would hold locks for an hour, write one gigantic transaction, and hold back VACUUM.`, [
   R`Batches of 5,000, by primary key: <code>UPDATE tariffs SET price = price WHERE id &gt; 0 AND id &lt;= 5000 AND price_cents IS NULL</code>. (Setting price to itself fires the trigger, so the rule lives in one place.) Commit after each batch.`,
   R`Each batch takes 100 ms. Then a pause of 100 ms, so that others get their turn: $80{,}000{,}000 / 5{,}000 = 16{,}000$ batches × 0.2 s = 3,200 s, about 53 minutes.`,
   R`Store the last finished id in a table, in the same transaction as the batch. After a crash the job goes on from there. Doing a batch twice does no harm.`,
   R`Watch the replication delay and stop when it grows. The copy must be computed <b>inside</b> the UPDATE from the current value. A job that reads rows into the program and writes them back later can overwrite a newer price ✓.`]],
 ['viz', 's03_steps', 'Put the steps into a safe order.'],
 ['p', R`The same thinking applies to everything that lives longer than one deployment: messages in a queue, cached objects, files, events that will be read again in a year. You cannot update a message that was written yesterday. So either readers understand both shapes, or a small translator turns old ones into new ones when they are read.`],
 ['trap', R`Renaming a column “quickly” because it takes only a millisecond. The command is fast, and in the same millisecond every running program that uses the old name fails. The speed of a change says nothing about its safety.`],
 ['p', R`<b>Try it:</b> <code>python3 lab.py migrate</code> does the whole change on 5,000 rows while an old program keeps writing.`],
 ['ck', { k: 'choice', q: R`Step 5 is done: new programs read <code>price_cents</code> and write <code>price</code>. A colleague wants to combine two steps: “New programs write price_cents now, and we drop price in the same release.” What is the first thing to go wrong?`, o: [
   [R`During the deployment, old servers fail, because their column is gone`, true, R`Old and new run side by side. And if the release has an error, there is no way back.`],
   [R`The table is rewritten and blocked for an hour`, false, R`DROP COLUMN only changes the catalogue. The problem is the programs.`],
   [R`Nothing, if the deployment is fast enough`, false, R`Even 10 seconds of failing payments are a failure, and scripts and reports are not deployed at all.`]],
   hint: R`Who is still running while the new version starts?`, sol: R`One release may contain only one step, and each step must work with the program before and after it.` }],
 ['ck', { k: 'num', q: R`A backfill has to fill 120 million rows in batches of 4,000. A batch takes 150 ms, and then the job pauses for 50 ms. How many minutes does the whole job run?`, a: 100, l: 'minutes =', hint: R`First the number of batches.`, sol: R`$120{,}000{,}000 / 4{,}000 = 30{,}000$ batches. Each takes $150 + 50 = 200$ ms: 6,000 s = 100 minutes.`, miss: [[75, R`The pauses count too: 50 ms after each batch.`], [6000, R`That is in seconds.`]] }]
]},
{ id: 'l3', lv: 3, title: 'The queue behind a harmless ALTER', goal: 'Explain how a change of 5 ms can stop a site for a minute, and write a safe migration.', b: [
 ['p', R`11:02. Somebody runs <code>ALTER TABLE tickets ADD COLUMN note text</code>. It needs 5 ms in every test. In production the whole site is down until 11:04. Nothing was slow, nothing was large. What happened?`],
 ['viz', 's03_lockq', 'First run it as it is. Then set lock_timeout to 1 second. Then try 500 queries per second and see that even 1 second can be too long.'],
 ['p', R`Every command takes a lock on its table. SELECT takes a very weak one (ACCESS SHARE), which goes together with everything except one: the strongest lock, <b>ACCESS EXCLUSIVE</b>, which most forms of ALTER TABLE need. The ALTER waited for one long report. That alone would not hurt anybody. But locks are given out <b>in order of arrival</b>: all later SELECTs must stand behind the waiting ALTER, although they would go well with the report.`],
 ['an', R`A narrow gate in a fence. A herd of cows walks through slowly, and people pass beside it easily. Now a wide truck arrives and waits for the herd. The people behind the truck cannot get past the truck. The cows are not the problem, and the truck needs only a second. The queue is.`],
 ['rule', 'Every migration begins with two lines', R`<pre class="code"><code>SET lock_timeout = '1s';
SET statement_timeout = '30s';
ALTER TABLE tickets ADD COLUMN note text;</code></pre>If the lock does not come within a second, the ALTER fails, the queue disappears, and a script tries again after a pause. PostgreSQL’s default is to wait <b>for ever</b>. (Lesson 10 calculates how short the limit should be and how often you will have to try.)`],
 ['p', R`Payment company GoCardless described such a case publicly: a migration that waited for a lock stopped their API for about 15 seconds. Their conclusion was the same: a <code>lock_timeout</code> on every migration.`],
 ['h', 'Which changes are cheap once they have the lock?'],
 ['p', R`<table class="t"><thead><tr><th>Change in PostgreSQL</th><th>Work under the strong lock</th><th>Safe way</th></tr></thead><tbody><tr><td>ADD COLUMN, no default or a constant one</td><td>Catalogue only</td><td>With lock_timeout</td></tr><tr><td>ADD COLUMN … DEFAULT <code>gen_random_uuid()</code></td><td><b>Rewrites the table</b>, a new value for each row</td><td>Add it empty, set the default for new rows, fill old ones in batches</td></tr><tr><td>Change the type, int to bigint</td><td><b>Rewrites the table</b></td><td>New column, lesson 2</td></tr><tr><td>varchar(50) to varchar(100) or text</td><td>Catalogue only</td><td>With lock_timeout</td></tr><tr><td>SET NOT NULL</td><td><b>Reads the whole table</b></td><td>First <code>CHECK (x IS NOT NULL) NOT VALID</code>, then VALIDATE, then SET NOT NULL, which uses the proof</td></tr><tr><td>Add a CHECK or foreign key</td><td><b>Reads the whole table</b></td><td><code>NOT VALID</code>, then <code>VALIDATE CONSTRAINT</code></td></tr><tr><td>DROP COLUMN</td><td>Catalogue only</td><td>With lock_timeout, when no program uses it</td></tr></tbody></table>`],
 ['p', R`<b>NOT VALID</b> splits a check into two parts. From now on every <i>new</i> row is tested. The old rows are tested later by <code>VALIDATE CONSTRAINT</code>, which takes a weaker lock: reading and writing go on.`],
 ['ex', 'A foreign key on two large tables', R`<code>rides.bike_id</code> shall refer to <code>bikes</code>. rides has 400 million rows.`, [
   R`Look for orphans first: rides whose bike does not exist. Repair them. Otherwise the last step fails after 20 minutes.`,
   R`<code>ALTER TABLE rides ADD CONSTRAINT rides_bike FOREIGN KEY (bike_id) REFERENCES bikes (id) NOT VALID;</code> A short lock on <b>both</b> tables, which stops writers for a moment.`,
   R`<code>ALTER TABLE rides VALIDATE CONSTRAINT rides_bike;</code> Reads for minutes, but blocks neither reading nor writing.`,
   R`Is there an index on <code>rides (bike_id)</code>? Without it, deleting one bike searches 400 million rows. Build it before, online (next lesson) ✓.`]],
 ['p', R`<b>MySQL</b> is similar, with other names. InnoDB can add and drop columns as <code>ALGORITHM=INSTANT</code>. State it in the command: if the change cannot be done this way, you get an error instead of a surprise. It has the same queue problem with its <b>metadata lock</b>, and <code>lock_wait_timeout</code> is <b>one year</b> by default. For changes that would copy the table, teams use tools such as gh-ost: it builds a second table, copies rows in batches, follows the changes in the log, and swaps the names at the end.`],
 ['trap', R`Many changes in one migration transaction. The lock of the first one is held until the last one is finished. Ten quick changes plus one slow UPDATE in the same transaction block the table for the whole time of the UPDATE.`],
 ['ck', { k: 'num', q: R`An ALTER without lock_timeout waits behind a report that still needs 12 seconds. The site sends 250 queries per second to this table and has 200 connections. After how many seconds are all connections in use? (Ignore the ones that were busy before.)`, a: 0.8, l: 's',
   hint: R`Each waiting query holds one connection.`, sol: R`$200 / 250 = 0.8$ s. After less than a second the whole site is down, including pages that never touch this table, for 11 more seconds. A lock_timeout of 1 s would be too long here. Use 200–300 ms and several tries.` }],
 ['ck', { k: 'choice', q: R`Which of these commands on a table with 500 million rows needs its strong lock only for some milliseconds, once it has it? (PostgreSQL 18, no other constraints on the column.)`, a: 0, l: '', o: [
   [R`<code>ADD COLUMN retries integer NOT NULL DEFAULT 0</code>`, true, R`A constant default is stored once in the catalogue. No row is touched.`],
   [R`<code>ADD COLUMN token uuid DEFAULT gen_random_uuid()</code>`, false, R`Every row needs a value of its own, so the whole table is rewritten.`],
   [R`<code>ALTER COLUMN id TYPE bigint</code> (it was integer)`, false, R`Every row becomes longer, so the whole table is rewritten.`],
   [R`<code>ALTER COLUMN city_id SET NOT NULL</code>`, false, R`Without a proof, every row must be read to look for NULLs.`]],
   hint: R`Ask for each one: must the database look at the rows?`, sol: R`Catalogue only, rewriting, or reading everything: this is the first question for each ALTER. For the last three there is a slow but safe way in the table above.` }]
]},
{ id: 'l4', lv: 3, title: 'Build an index while people write', goal: 'Run CREATE INDEX CONCURRENTLY, recognise a failed build, and clean it up.', b: [
 ['p', R`The bike rental needs an index on 400 million rides. The simple <code>CREATE INDEX</code> lets people read but blocks all <b>writes</b> until it is finished. That takes 15 minutes. No ride can start.`],
 ['p', R`<code>CREATE INDEX CONCURRENTLY</code> lets writing go on. How can one build a sorted list while the data is changing? In two passes. First it tells everybody “there is a new index, add your new rows to it”. Then it reads the table once and builds. Then it reads a second time, and adds what fell between.`],
 ['viz', 's03_cic', 'Put the life of an online build in order. The waits are not a mistake: can you say what each one waits for?'],
 ['rule', 'The price of “concurrently”', R`• Two scans instead of one, so more time and more load.<br>• It waits for <b>old transactions</b>: a report that has been open for two hours stops your build for two hours, even if it reads another table.<br>• It cannot run inside a transaction block. Many migration tools open one by default. Turn this off for that step.<br>• Only one such build per table at a time.<br>• If it fails, it <b>leaves a broken index behind</b>.`],
 ['p', R`The broken index is marked <code>indisvalid = false</code>. The planner does not use it, but every INSERT may still have to maintain it. If it is a UNIQUE index, it can even go on refusing doubles, although the build “has failed”. So check after every build:`],
 ['p', R`<pre class="code"><code>SELECT indexrelid::regclass AS name, indisvalid, indisready
FROM pg_index
WHERE NOT indisvalid;

DROP INDEX CONCURRENTLY rides_bike_idx;   -- then find the cause, try again</code></pre>`],
 ['ex', 'A unique index that will not be built', R`You want <code>CREATE UNIQUE INDEX CONCURRENTLY ON riders (phone)</code>. After 9 minutes: “could not create unique index”, a double entry.`, [
   R`The index exists and is not valid. Drop it.`,
   R`Find all doubles at once: <code>SELECT phone, count(*) FROM riders GROUP BY phone HAVING count(*) &gt; 1</code>.`,
   R`Clean them up. This is a question for the business: which of two riders keeps the number?`,
   R`Stop new doubles: the sign-up must check, and must be ready for a “duplicate key” error. Otherwise new doubles come in during the next 9 minutes.`,
   R`Build again. Then look at <code>indisvalid</code>, and at EXPLAIN of the real query. Only then drop the old index, also concurrently ✓.`]],
 ['p', R`You can watch the progress in <code>pg_stat_progress_create_index</code>. A build that does nothing for a long time is mostly waiting for a transaction. The view shows which process it is waiting for. More <code>maintenance_work_mem</code> makes the sort faster. On a partitioned table, build the index on each part concurrently, and then create it on the parent, which only connects them.`],
 ['p', R`InnoDB builds secondary indexes <b>online</b> by default: writes during the build go to a side log and are applied at the end. The log has a maximum size (<code>innodb_online_alter_log_max_size</code>, 128 MB). If the writes exceed it, the build fails. And replicas apply the whole build after the primary has finished, so they can fall behind by the time of the build.`],
 ['trap', R`<code>CREATE INDEX CONCURRENTLY IF NOT EXISTS</code> in a script that is simply repeated after a failure. The name exists, so the script reports success. The index behind the name is broken. Test <code>indisvalid</code>, not the name.`],
 ['ck', { k: 'choice', q: R`An online build has been in the phase “waiting for old snapshots” for 40 minutes. The processor is idle. What do you do?`, o: [
   [R`Cancel it and use an ordinary CREATE INDEX`, false, R`This would block all writes, and would throw away 40 minutes of work.`],
   [R`Look which session holds the oldest transaction, and decide whether to end that one`, true, R`The build is not stuck, it waits. When this transaction ends, it is done in a moment.`],
   [R`Restart the database`, false, R`It would also end the old transaction, and everything else, and leave an invalid index.`],
   [R`Give it more memory`, false, R`It is not sorting any more.`]],
   hint: R`What does it wait for, and who holds it?`, sol: R`Use <code>pg_stat_activity</code> ordered by <code>xact_start</code>. Typical find: a session “idle in transaction” since the morning.` }],
 ['ck', { k: 'choice', q: R`<code>CREATE UNIQUE INDEX CONCURRENTLY</code> stops with an error because of a double entry. What is left behind?`, a: 0, l: '', o: [
   [R`An index with this name that is marked as not valid`, true, R`No query uses it, but it costs writes, and it blocks the name. Drop it before you try again.`],
   [R`Nothing, because a failed command is rolled back`, false, R`This build consists of several transactions. The first ones have already committed.`],
   [R`A valid index without the double entries`, false, R`An index with missing rows would give wrong answers, so it is never used.`],
   [R`A locked table, until somebody drops the index`, false, R`The locks end with the command. Reading and writing go on.`]],
   hint: R`Why can this command not run inside a transaction block?`, sol: R`It commits in several steps, so it cannot be undone as a whole. Look at <code>indisvalid</code> after each build.` }]
]},
{ id: 'l5', lv: 2, title: 'A key–value store in one table', goal: 'Design get, put, compare-and-put and expiry so that no old client can destroy new data.', b: [
 ['p', R`A smart-home app wants to store small things: the state of a form, a feature switch, the last position of a blind. “We need Redis.” Perhaps. But you have a database with transactions, backups and people who know it. One table can do this job.`],
 ['p', R`<pre class="code"><code>CREATE SEQUENCE bag_rev;
CREATE TABLE bag (
  home_id  bigint NOT NULL,
  name     text   NOT NULL,
  body     jsonb  NOT NULL,
  rev      bigint NOT NULL DEFAULT nextval('bag_rev'),
  dies_at  timestamptz,            -- empty = lives for ever
  PRIMARY KEY (home_id, name)
);</code></pre>`],
 ['p', R`The key has two parts. <code>home_id</code> is a room of its own for each home, so that two homes can both have a “theme”. It is a name and no permission: check that the caller belongs to this home.`],
 ['rule', 'Four operations and their promises', R`<b>get</b>: returns body and rev, or nothing if missing <b>or expired</b>.<br><b>put</b>: replaces without looking. Only for data where the last one may win.<br><b>compare-and-put</b>: replaces only if <code>rev</code> is still the one I read.<br><b>delete</b>: afterwards it is gone; deleting twice is no error.`],
 ['p', R`<pre class="code"><code>-- get: the reader checks the expiry itself
SELECT body, rev FROM bag
WHERE home_id = $1 AND name = $2
  AND (dies_at IS NULL OR dies_at &gt; statement_timestamp());

-- put: one atomic command, no "does it exist?" before
INSERT INTO bag (home_id, name, body, dies_at) VALUES ($1, $2, $3, $4)
ON CONFLICT (home_id, name) DO UPDATE
SET body = EXCLUDED.body, rev = EXCLUDED.rev, dies_at = EXCLUDED.dies_at
RETURNING rev;

-- compare-and-put
UPDATE bag SET body = $3, dies_at = $4, rev = nextval('bag_rev')
WHERE home_id = $1 AND name = $2 AND rev = $5
  AND (dies_at IS NULL OR dies_at &gt; statement_timestamp())
RETURNING rev;                    -- no row: changed, missing or expired</code></pre>`],
 ['viz', 's03_aba', 'Why does a counter that starts at 1 for each key fail? Look for the step at which the old number becomes valid again.'],
 ['p', R`The common sequence costs nothing extra and closes this hole for good. Its numbers have gaps and say nothing about the order of commits. Clients must treat <code>rev</code> as a label that is either equal or not. (In JavaScript, send it as a <b>string</b>: numbers above $2^{53}$ lose digits.) And after restoring an old backup, move the sequence far ahead, or old labels become valid again.`],
 ['h', 'Expiry has two halves'],
 ['p', R`<b>Correctness</b> is the job of the reader: an expired row does not count, whether it is still there or not. <b>Space</b> is the job of a cleaner that runs from time to time. If the cleaner is ill for a day, nothing becomes wrong, only larger.`],
 ['p', R`<pre class="code"><code>DELETE FROM bag WHERE (home_id, name) IN (
  SELECT home_id, name FROM bag
  WHERE dies_at &lt;= statement_timestamp()
  ORDER BY dies_at
  LIMIT 1000
  FOR UPDATE SKIP LOCKED);        -- small bites, never in anybody's way</code></pre>Give it a partial index: <code>ON bag (dies_at) WHERE dies_at IS NOT NULL</code>. The <code>FOR UPDATE</code> matters: somebody may be renewing a row at this very moment. The lock makes the cleaner step over it.`],
 ['p', R`Why <code>statement_timestamp()</code> and not <code>now()</code>? <code>now()</code> is the start of the <b>transaction</b>. In a transaction that has been open for a minute, a row that expired 50 seconds ago would still look alive.`],
 ['h', 'When is it no longer enough?'],
 ['p', R`When you read a hot key ten thousand times a second (put a cache in front, Workbook 05), when values become megabytes (object storage, and a link here), when you start searching <i>inside</i> the values (make them columns), or when expiring rows arrive so fast that VACUUM cannot follow. Decide with measurements. “It is only a table” is not a defect.`],
 ['trap', R`After a failed compare-and-put, reading the new <code>rev</code> and sending the <b>same body</b> again. The check then passes, and the other person’s change is lost. This is a put with extra steps. Show both versions, or merge them.`],
 ['ck', { k: 'choice', q: R`The cleaner has not run for two days. A client does <code>put</code> with a name whose old row expired yesterday but is still in the table. What happens with the commands above?`, o: [
   [R`An error: duplicate key`, false, R`ON CONFLICT deals with the existing row.`],
   [R`The old row is replaced: new body, new rev, new expiry`, true, R`For the reader the name was free, and after the put it is there. The remains of the old row do not matter.`],
   [R`The put succeeds, but the row is still expired`, false, R`It would be, if the SET list forgot <code>dies_at</code>. That is a real and nasty bug, so look at it once more.`]],
   hint: R`What does DO UPDATE set?`, sol: R`All three values are replaced. If <code>$4</code> is NULL, the entry now lives for ever.` }],
 ['ck', { k: 'choice', q: R`A reads the draft “letter” with rev 57. B deletes the draft and creates a new one with the same name. Then A sends a compare-and-put with rev 57. Why is the new draft safe with the table of this lesson?`, a: 0, l: '', o: [
   [R`The new row took its rev from the common sequence, so 57 can never come back`, true, R`The condition finds no row with rev 57. A gets “no row” and must read again.`],
   [R`The delete stays visible, so the name cannot be used again`, false, R`The name can be used again at once. The old row is gone.`],
   [R`The primary key forbids A to write into the row of B`, false, R`Both use the same key. It is the rev that differs.`],
   [R`It is not safe: a new row begins with rev 1, and A may get lucky`, false, R`That is the design with one counter per key. Here all keys share one sequence.`]],
   hint: R`Where does the rev of a new row come from?`, sol: R`A label that is used only once is never valid by accident. With a counter per key, the new row could reach the same number again.` }]
]},
{ id: 'l6', lv: 2, title: 'Deleted, but not gone', goal: 'Decide between a mark, an archive and a real delete, and write each one correctly.', b: [
 ['p', R`A recipe site has an “undo” button after “delete”. So the row must still be there. The usual way is a mark: a column <code>deleted_at</code>, empty for living rows. This is called a <b>soft delete</b>. It takes one minute to add, and it changes the meaning of <b>every</b> query on this table.`],
 ['viz', 's03_soft', 'Follow the name “lea” through the index. At which step does the business have to decide something?'],
 ['rule', 'After a soft delete, everybody must know', R`• Every read needs <code>AND deleted_at IS NULL</code>: lists, single pages, counts, exports, searches.<br>• Unique rules must be partial: <code>UNIQUE INDEX … WHERE deleted_at IS NULL</code>.<br>• Foreign keys do not help: for them, the row still exists. A living comment can hang on a deleted recipe.<br>• Restoring can fail, because the name or the place is taken in the meantime.`],
 ['p', R`One forgotten condition shows deleted things to strangers. So do not write it 60 times. Make a view <code>live_recipes</code> with the condition, and give the application rights on the view only. Row-level security (lesson 8) can do it too.`],
 ['h', 'Alternatives'],
 ['p', R`<table class="t"><thead><tr><th>You need</th><th>Use</th></tr></thead><tbody><tr><td>Undo for 30 days</td><td>A mark, and a job that really deletes after 30 days</td></tr><tr><td>To look up deleted rows now and then</td><td>An <b>archive table</b>: move the row there in the same transaction. All normal queries stay simple</td></tr><tr><td>“The order was cancelled”</td><td>A <b>status</b>. This is a fact of business life. Nothing has been deleted</td></tr><tr><td>Who changed what, and when</td><td>A history (next lesson). One time stamp does not tell this</td></tr><tr><td>A person wants their data removed</td><td>A <b>real</b> delete, everywhere: tables, search index, caches, exports, later also backups</td></tr></tbody></table>`],
 ['p', R`Moving a row to an archive in one command (PostgreSQL):<pre class="code"><code>WITH gone AS (
  DELETE FROM recipes WHERE id = 7 RETURNING *
)
INSERT INTO recipes_archive SELECT now(), gone.* FROM gone;</code></pre>`],
 ['ex', 'The table that is 95% dead', R`<code>carts</code> has 200 million rows, and 190 million are marked as deleted.`, [
   R`An index on <code>(user_id)</code> contains all 200 million. A partial index <code>ON carts (user_id) WHERE deleted_at IS NULL</code> has 10 million entries: 20 times smaller, and it fits in memory.`,
   R`Full scans still read all the dead rows. The planner’s estimates can be wrong too, because “living” rows are a special group.`,
   R`Nobody has ever restored a cart after more than an hour. So the mark has no purpose after a day.`,
   R`A job deletes marked rows older than one day, 5,000 at a time, children first. Then the table shrinks to its real job ✓. (To give the disk space back, rebuild it online once, unit 4.)`]],
 ['trap', R`Soft delete as a reflex for all tables, “to be safe”. It is not a safety net against wrong UPDATEs or a wrong program; backups are. It is not an audit log. And for personal data, “hidden” is not “deleted”: laws such as the GDPR ask for the second.`],
 ['p', R`One more place where deleted things come back: a <b>restored backup</b>. It contains everybody who has asked for deletion since then. Keep a small list of deleted ids outside this backup, and run it again after every restore.`],
 ['ck', { k: 'choice', q: R`<code>rooms</code> has <code>UNIQUE (building_id, number)</code>. The team adds <code>deleted_at</code>. Users complain: “I deleted room 12 by mistake and cannot create a new room 12.” What is the best repair?`, o: [
   [R`Make the rule <code>UNIQUE (building_id, number, deleted_at)</code>`, false, R`For living rows deleted_at is NULL, and NULLs count as different. So two living rooms 12 would be allowed.`],
   [R`Replace it with a unique index <code>(building_id, number) WHERE deleted_at IS NULL</code>`, true, R`Only living rooms compete for a number. Restoring must handle the conflict.`],
   [R`Drop the unique rule and check in the program`, false, R`Two requests at the same time both find the number free.`],
   [R`On deletion, change the number to “12-deleted”`, false, R`It works once. The second deleted room 12 collides again, and a restore has to guess the old number.`]],
   hint: R`What does UNIQUE do with NULL?`, sol: R`The partial unique index says exactly what is meant. (PostgreSQL 15 also knows <code>NULLS NOT DISTINCT</code>, which would repair the first option in a less readable way.)` }],
 ['ck', { k: 'choice', q: R`Names are unique among living users: <code>UNIQUE INDEX … (name) WHERE deleted_at IS NULL</code>. Lea deletes her account. Somebody else takes the name “lea”. Then Lea wants her account back. What does the restore do?`, a: 0, l: '', o: [
   [R`It fails with a “duplicate key” error, and the app must ask for another name`, true, R`By emptying deleted_at, the old row enters the index, and there the name is taken.`],
   [R`It works, and two living users are called “lea”`, false, R`The partial index forbids exactly this.`],
   [R`It works, and the newer account is deleted`, false, R`A database never removes another row to make place, unless you write that.`],
   [R`It works, because the old row was there first`, false, R`Age does not count. The index knows only who is living now.`]],
   hint: R`What happens in the index when deleted_at becomes empty again?`, sol: R`Restoring is a new claim to the name. Plan this case before you build the “undo” button.` }]
]},
{ id: 'l7', lv: 3, title: 'What was true, and what did we know?', goal: 'Store history so that you can answer both questions, also after a correction for the past.', b: [
 ['p', R`Noor’s salary is 3,000. In May the office records: “3,300, valid from April”. In August the tax office asks: why does the payslip of April say 3,000? If you have only changed the number in the row, you have no answer.`],
 ['p', R`There are two different times here. <b>Valid time</b>: when is it true in the world? From April. <b>Recorded time</b>: when did our database learn it? In May. A table that keeps both is called <b>bitemporal</b>.`],
 ['viz', 's03_bitemp', 'The first slider asks about a month, the second one asks what we knew at that time. Find a point where the answer changes although the month stays the same.'],
 ['rule', 'Never change, only close and add', R`Each row has two ranges: <code>valid_during</code> and <code>recorded_during</code>. A correction does not touch the old statement. It <b>closes</b> its recorded range and adds new rows.<br><b>As it was</b>: recorded range contains the day of the payslip. <b>As we know it today</b>: recorded range is still open.`],
 ['ex', 'The rise, row by row', R`On 10 May: 3,300 from 1 April.`, [
   R`Before: row 1 = 3,000, valid [1 Jan, open), recorded [1 Jan, open).`,
   R`Close row 1: recorded becomes [1 Jan, 10 May). It says: “until 10 May we believed that 3,000 is valid for ever.”`,
   R`Add row 2: 3,000, valid [1 Jan, 1 Apr), recorded [10 May, open).`,
   R`Add row 3: 3,300, valid [1 Apr, open), recorded [10 May, open).`,
   R`Payslip for April as printed on 30 April: valid contains 30 April <b>and</b> recorded contains 30 April → row 1 → 3,000 ✓. The same month with today’s knowledge → row 3 → 3,300 ✓. The difference of 300 is what Noor gets later.`]],
 ['p', R`Most systems do not need both. Choose the cheapest one that answers your questions:`],
 ['p', R`<table class="t"><thead><tr><th>Question</th><th>Design</th></tr></thead><tbody><tr><td>What did the customer pay <i>then</i>?</td><td>Copy the price into the order line (unit 1). No history needed</td></tr><tr><td>Who changed this, and what was there before?</td><td><b>Audit table</b>: row id, old and new content as <code>jsonb</code>, person, time. Written by a trigger or by the program, in the same transaction</td></tr><tr><td>Which price is valid on 3 October?</td><td><b>Valid time</b>: one row per period, no overlaps</td></tr><tr><td>Both, with corrections for the past</td><td>Bitemporal. Salaries, insurance, taxes, medical data</td></tr></tbody></table>`],
 ['p', R`Databases help more and more with valid time. PostgreSQL 18 can forbid overlapping periods in a key: <code>PRIMARY KEY (employee_id, valid_during WITHOUT OVERLAPS)</code>. The SQL standard also has <code>UPDATE … FOR PORTION OF</code>, which changes a part of a period and splits the row by itself. MariaDB and Db2 have it; PostgreSQL does not, as of version 19, so there you split rows yourself (lesson 11). MariaDB, SQL Server and Db2 can keep <i>recorded</i> time automatically (“system-versioned tables”). In PostgreSQL you do that with a trigger.`],
 ['p', R`An audit table grows fast: often ten times as fast as the data. Partition it by month, take away the right to update or delete it from everybody, and think before you store secrets or personal data in it. When a person asks for deletion, the old values in the history count too.`],
 ['trap', R`An audit trigger that writes the name of the <b>database user</b>. With a connection pool this is always “app”. Pass the real person along at the start of each transaction, <code>SET LOCAL app.person = '4711'</code>, and let the trigger read it with <code>current_setting('app.person', true)</code>.`],
 ['ck', { k: 'choice', q: R`On 20 June an insurer records: “The address of client 8 was wrong from the beginning (1 Jan). Correct is Elm Street.” Before: one row, “Oak Street”, valid [1 Jan, open), recorded [1 Jan, open). How many rows are there afterwards, and which are still open in recorded time?`, o: [
   [R`One row: Oak Street is overwritten`, false, R`Then nobody can explain why the letter in March went to Oak Street.`],
   [R`Two rows; only “Elm Street, valid from 1 Jan” is open`, true, R`The old statement is closed on 20 June. The new one covers the whole valid time, so no third piece is needed.`],
   [R`Three rows, two of them open`, false, R`Three are needed when the correction starts in the <i>middle</i> of the period, as in the salary example.`]],
   hint: R`Is there a part of the valid time in which Oak Street is still believed to be right?`, sol: R`Row 1: Oak Street, valid [1 Jan, open), recorded [1 Jan, 20 Jun). Row 2: Elm Street, valid [1 Jan, open), recorded [20 Jun, open).` }],
 ['ck', { k: 'choice', q: R`A shop needs only one answer about the past: “What did the customer pay per piece in order 88, two years ago?” Which is the simplest design that gives it?`, a: 0, l: '', o: [
   [R`Copy the price into the order line`, true, R`The answer is in the row itself. No history of prices is needed.`],
   [R`A bitemporal table of product prices`, false, R`It could answer this too, but with two time ranges and a careful query for a simple question.`],
   [R`An audit table with old and new content of each product`, false, R`The price would have to be found in a long list of changes. That table is for “who changed what?”.`],
   [R`Valid time for product prices, with one row per period`, false, R`This gives the list price of that day. A discount for this order would be missing.`]],
   hint: R`Whose fact is the price that was paid: the product’s or the order’s?`, sol: R`The price paid is a fact about the order. Histories are for facts whose own past matters.` }]
]},
{ id: 'l8', lv: 3, title: 'Many customers in one database', goal: 'Choose how to separate tenants, and make a forgotten WHERE harmless.', b: [
 ['p', R`You sell software to clinics. Clinic A must never see the patients of clinic B. A customer with separate data in a shared system is called a <b>tenant</b>. One day somebody forgets <code>AND clinic_id = …</code> in one of 900 queries. What happens then depends on a decision that you made in the first week.`],
 ['viz', 's03_tenant', 'Move from 5 clinics to 5,000. Which row of the table becomes painful first?'],
 ['p', R`For most products the shared table is the only practical way. Then the separation must not depend on 900 correct queries. PostgreSQL can add the condition itself: <b>row-level security</b> (RLS).`],
 ['p', R`<pre class="code"><code>ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits FORCE ROW LEVEL SECURITY;   -- for the owner too
CREATE POLICY own_clinic ON visits
USING (clinic_id = current_setting('app.clinic')::bigint);

-- at the start of every transaction, from the checked login:
BEGIN;
SELECT set_config('app.clinic', $1, true);     -- true = this transaction only
SELECT * FROM visits WHERE day = '2026-05-04'; -- sees only this clinic
COMMIT;</code></pre>`],
 ['rule', 'Three layers', R`<b>1. The key contains the tenant.</b> <code>PRIMARY KEY (clinic_id, id)</code>, and foreign keys with both columns: <code>FOREIGN KEY (clinic_id, patient_id) REFERENCES patients (clinic_id, id)</code>. Then a visit of clinic A <i>cannot</i> point to a patient of clinic B, whatever the program does.<br><b>2. The program</b> takes the tenant from the login, never from the address or the form.<br><b>3. The database</b> (RLS) catches the query that forgot it.`],
 ['p', R`Putting the tenant first in every key and index has a second advantage: all rows of one clinic lie together in the index, so a query of a small clinic touches few pages, however large the table is. And if you must divide the database later, the shard key is already everywhere.`],
 ['ex', 'What RLS does not catch', R`Test your setup against this list.`, [
   R`<b>Special roles.</b> Superusers and roles with BYPASSRLS see everything. The table owner too, unless you use FORCE. So the application must log in as an ordinary role.`,
   R`<b>The pool.</b> If you set the variable for the <i>session</i> and the connection goes back to the pool, the next request inherits the clinic of the previous one. That is worse than no protection. Set it per transaction.`,
   R`<b>A missing setting.</b> <code>current_setting('app.clinic')</code> fails if it was never set. Good: an error is better than all rows. After a transaction it may be an empty string, and the cast to bigint then fails too ✓.`,
   R`<b>Unique rules and foreign keys</b> look at all rows. “This email is already in use” can tell clinic A that clinic B has this patient. Make the rule <code>UNIQUE (clinic_id, email)</code>.`,
   R`<b>Everything outside.</b> Cache keys, search indexes, file names, exports: each needs the tenant in its key as well.`]],
 ['h', 'The noisy neighbour'],
 ['p', R`One customer has 40% of all rows and imports a million rows at noon. Everybody else waits. Give each tenant limits: queries per second, export jobs at a time, a statement timeout. Watch load <b>per tenant</b>, or you will never see who it is. Plans can also be wrong: statistics know “an average clinic has 2,000 visits”, but the giant has 30 million, and a prepared plan that is good for one is terrible for the other (unit 3). For the largest customers, a database of their own is a normal solution. Plan from the beginning a tool that can move one tenant.`],
 ['trap', R`<code>GET /visits/88123</code> and then <code>SELECT * FROM visits WHERE id = $1</code>. The number is right, the login is right, and still the visit belongs to another clinic. This is among the most common security holes on the web. The question is never “does it exist?” but “does it exist <i>for you</i>?”. Answer “not found” in both cases.`],
 ['ck', { k: 'choice', q: R`A developer sets the tenant with <code>SET app.clinic = '12'</code> right after getting a connection. PgBouncer runs in transaction mode. What can happen?`, o: [
   [R`Nothing: each client has its own connection`, false, R`In transaction mode the database connection is lent for one transaction only.`],
   [R`A later transaction of another clinic runs on a connection where 12 is still set`, true, R`SET belongs to the session, and the session is shared. Use <code>SET LOCAL</code> or <code>set_config(…, true)</code> inside the transaction.`],
   [R`RLS is switched off`, false, R`It is on, with the wrong clinic. All queries work, and show the wrong data.`]],
   hint: R`How long does a SET without LOCAL live, and who uses this connection next?`, sol: R`The setting outlives the transaction. The next user of this connection inherits it. Always set it inside the transaction, for this transaction only.` }],
 ['ck', { k: 'choice', q: R`<code>patients</code> has <code>PRIMARY KEY (clinic_id, id)</code>, and its <code>id</code> is unique too. Which rule on <code>visits</code> makes it impossible that a visit of clinic A points to a patient of clinic B?`, a: 0, l: '', o: [
   [R`<code>FOREIGN KEY (clinic_id, patient_id) REFERENCES patients (clinic_id, id)</code>`, true, R`The pair must exist in patients. A’s number with B’s patient is not there.`],
   [R`<code>FOREIGN KEY (patient_id) REFERENCES patients (id)</code>`, false, R`The patient exists, so the rule is satisfied, whatever the clinic is.`],
   [R`Two rules: <code>patient_id</code> must exist in patients, and <code>clinic_id</code> must exist in clinics`, false, R`Both are true for the wrong pair: the clinic exists and the patient exists.`],
   [R`<code>UNIQUE (clinic_id, patient_id)</code> on visits`, false, R`This only says that a patient may visit a clinic once.`]],
   hint: R`Which rule looks at both numbers together?`, sol: R`Only the composite foreign key tests the pair. This is a protection that no forgotten condition in a program can break.` }]
]},
{ id: 'l9', lv: 4, title: 'No two bookings at the same time', goal: 'Let the database forbid overlapping time ranges, and handle expiring holds and deadlocks.', b: [
 ['p', R`UNIQUE can forbid two bookings for <i>the same</i> start. But 14:00–15:30 and 15:00–16:00 have different starts and still collide. You need a rule about <b>ranges</b>.`],
 ['viz', 's03_overlap', 'Move the new booking from left to right. Then choose closed ends and put it directly after the old one.'],
 ['rule', 'The overlap test', R`Two ranges $[a_1, a_2)$ and $[b_1, b_2)$ overlap exactly if<br>$$a_1 \lt b_2 \;\text{ and }\; b_1 \lt a_2.$$ The end does not belong to the range (<b>half-open</b>), so bookings may follow each other directly.`],
 ['p', R`Why is this enough? Ask when they do <b>not</b> overlap: either $a$ ends before $b$ starts ($a_2 \le b_1$), or $b$ ends before $a$ starts ($b_2 \le a_1$). There is no third way. Turn both around, and you have the rule.`],
 ['p', R`As a query this test has the race of unit 4: two requests test at the same time, both find nothing, both insert. In PostgreSQL the test can be a <b>constraint</b>:`],
 ['p', R`<pre class="code"><code>CREATE EXTENSION btree_gist;
CREATE TABLE bookings (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id  bigint NOT NULL,
  during   tstzrange NOT NULL CHECK (NOT isempty(during)),
  state    text NOT NULL DEFAULT 'firm',
  held_until timestamptz,
  EXCLUDE USING gist (room_id WITH =, during WITH &amp;&amp;)
    WHERE (state &lt;&gt; 'cancelled')
);</code></pre>Read the EXCLUDE line like this: “there must be no two rows for which the room is equal <b>and</b> the ranges overlap, cancelled ones apart.” The index behind it is a GiST tree, which can search for overlaps.`],
 ['p', R`PostgreSQL 18 has a shorter form: <code>UNIQUE (room_id, during WITHOUT OVERLAPS)</code>. It has no WHERE, so cancelled bookings must move to another table.`],
 ['ex', 'What two simultaneous inserts do', R`T1 inserts room 5, 14–15:30. T2 inserts room 5, 15–16. Neither has committed.`, [
   R`T1 writes its row into the table and the index, looks for overlaps, and finds none.`,
   R`T2 writes its row and looks. The index shows T1’s row, <b>although it is not committed</b>. Constraints look at the truth and not at a snapshot.`,
   R`T2 waits for T1. If T1 commits: T2 gets error 23P01. If T1 rolls back: T2 goes on ✓.`,
   R`With very bad luck, both write first and look afterwards. Then each waits for the other: a <b>deadlock</b>. One gets error 40P01. The rule still holds, but your program must know both errors: 23P01 means “taken”, 40P01 means “try again”.`]],
 ['h', 'Holds that expire'],
 ['p', R`A guest holds a room for 10 minutes while paying. The natural idea is <code>WHERE (state = 'firm' OR held_until &gt; now())</code>. PostgreSQL refuses it: the condition of an index must not depend on the clock, because rows would silently have to leave the index as time goes by. So an expired hold still blocks. Clean up first, in the same transaction:`],
 ['p', R`<pre class="code"><code>BEGIN;
DELETE FROM bookings
WHERE room_id = 5 AND state = 'held' AND held_until &lt;= now()
  AND during &amp;&amp; tstzrange('2026-05-04 15:00+02', '2026-05-04 16:00+02');
INSERT INTO bookings (room_id, during, state, held_until)
VALUES (5, tstzrange('2026-05-04 15:00+02', '2026-05-04 16:00+02'),
        'held', now() + interval '10 minutes');
COMMIT;</code></pre>`],
 ['p', R`<b>Databases without exclusion constraints</b> (MySQL, SQLite): cut time into slots. A booking from 15:00 to 16:00 in steps of 15 minutes becomes four rows in <code>room_slots</code> with <code>PRIMARY KEY (room_id, slot_start)</code>. An ordinary unique rule does the work. It costs more rows, and it works everywhere, also across different kinds of databases. The alternative is to lock the row of the room before each test. That is correct only as long as everybody does it.`],
 ['p', R`If there are <b>N equal</b> things (12 rental skis of the same size), an exclusion constraint does not fit: 12 overlaps are allowed. Either give each ski its own row and assign one, or count per slot with a conditional update.`],
 ['trap', R`An empty range. <code>tstzrange('15:00', '15:00')</code> (with full dates) contains nothing, so it overlaps with nothing, and the constraint accepts any number of them. A range whose end lies <i>before</i> its start is refused with an error, but the empty one slips through. Therefore the CHECK in the table above.`],
 ['ck', { k: 'choice', q: R`You need 15 minutes of cleaning after every booking. Guests should see their real times. What is the cleanest way?`, o: [
   [R`Add 15 minutes to the end in the program before inserting`, false, R`Then the table no longer knows the real end, and invoices show 16:15.`],
   [R`Two columns: <code>during</code> for the guest and <code>blocked</code> (15 minutes longer), and the exclusion on <code>blocked</code>`, true, R`Both facts have a place. A CHECK can demand that <code>blocked</code> contains <code>during</code> (<code>blocked @&gt; during</code>). If cleaning takes 30 minutes from next month on, old rows stay correct.`],
   [R`Use closed ranges, so that bookings cannot touch`, false, R`Then 15:00 and 15:01 are fine together. That is a minute, not 15.`]],
   hint: R`Two different facts want two different columns.`, sol: R`What the guest booked and what the room is blocked for are two facts. The constraint belongs on the second one.` }],
 ['ck', { k: 'vec', q: R`A room is booked 9:00–10:30, 10:30–12:00, 13:00–14:00 and 15:00–17:00. A new request asks for 10:00–13:00. With how many bookings does it collide if the ranges are half-open? And with how many if both ends belonged to the range?`, a: [2, 3], l: ['half-open', 'closed'], hint: R`Use the test: $a_1 \lt b_2$ and $b_1 \lt a_2$. For closed ranges, $\lt$ becomes $\le$.`, sol: R`Half-open: 9:00–10:30 and 10:30–12:00. The booking 13:00–14:00 begins exactly when the request ends, so it does not collide: 2. With closed ends 13:00 belongs to both: 3.`, miss: [[[3, 3], R`The request ends at 13:00, and the next booking begins at 13:00. With half-open ranges they do not touch.`]] }]
]},
{ id: 'l10', lv: 4, title: 'Getting a lock on a table that never rests', goal: 'Calculate the chance of a lock attempt, choose the timeout and the pause, and know what holds you up.', b: [
 ['p', R`Lesson 3 gave the rule: a short <code>lock_timeout</code>, and try again. On a very busy table this can fail fifty times in a row. Is that bad luck, or will it never work? A small calculation tells you before the night of the change.`],
 ['p', R`An attempt succeeds if every transaction that holds the table <b>now</b> ends within the timeout. Transactions that arrive later do not matter, because they stand behind you in the queue. Suppose that long transactions start at random moments, $r$ per second, and each runs for $D$ seconds. With a timeout of $L$, your attempt fails exactly if one of them started during a certain window: longer than 0 but less than $D - L$ seconds ago.`],
 ['rule', 'The chance of one attempt', R`$$p = e^{-r\,(D - L)} \quad (D \gt L), \qquad \text{attempts on average} = \frac{1}{p}.$$ During an attempt all new queries on this table wait. If they normally keep the database busy to the part $u$, a failed attempt disturbs, from its beginning until the queue is empty again, for $$\frac{L}{1-u}.$$ The chance depends on the <b>long transactions</b>. The disturbance depends on <b>your timeout</b>.`],
 ['viz', 's03_tries', 'First move lock_timeout and watch the two upper bars and the two lower bars. Then make the long transactions shorter.'],
 ['ex', 'Two seconds or 0.2 seconds?', R`Six long transactions start per minute, each runs 30 s. The database is 80% busy.`, [
   R`$r = 6/60 = 0.1$ per second. With $L = 2$: $p = e^{-0.1 \cdot 28} = e^{-2.8} = 0.061$, about 16.4 attempts.`,
   R`Each failed attempt disturbs for $2 / 0.2 = 10$ s. With 15.4 failures on average, users suffer for about 154 s in total.`,
   R`With $L = 0.2$: $p = e^{-2.98} = 0.051$, about 19.7 attempts, each with 1 s of disturbance. Together about 19 s.`,
   R`A few more attempts, but only an eighth of the pain ✓. Now cut the long transactions from 30 s to 10 s: $p = e^{-0.98} = 0.375$, and 2.7 attempts are enough. This helps more than any timeout.`]],
 ['p', R`The formula assumes that attempts are independent. So <b>pause</b> between them, for two reasons. The queue of the last attempt must be empty again (here $0.2 / 0.2 = 1$ s after the start of the attempt). And the transaction that stopped you must have time to end. Several seconds, with some randomness, is a good pause.`],
 ['h', 'Look before you knock'],
 ['p', R`A good migration script asks first who is there, and does not even try while an old transaction holds the table:`],
 ['p', R`<pre class="code"><code>SELECT a.pid, now() - a.xact_start AS age, a.state, l.mode
FROM pg_locks l JOIN pg_stat_activity a USING (pid)
WHERE l.relation = 'rides'::regclass AND l.granted
ORDER BY age DESC;</code></pre>A session that is <code>idle in transaction</code> for an hour will not go away by waiting. Find out whose it is, and set <code>idle_in_transaction_session_timeout</code> for the future.`],
 ['p', R`<b>A surprise with autovacuum.</b> VACUUM holds a lock that conflicts with ALTER TABLE. Normally PostgreSQL interrupts an <i>automatic</i> vacuum when somebody waits for it. But it checks this only after <code>deadlock_timeout</code>, which is 1 s by default. If your <code>lock_timeout</code> is 0.2 s, you always leave before the help arrives, and a vacuum of several hours stops you for several hours. Look for it with the query above. Then cancel it by hand, or make one attempt with 1.5 s. A vacuum that protects against the end of the transaction numbers is never interrupted automatically.`],
 ['h', 'Two tables, two locks'],
 ['p', R`<code>ADD FOREIGN KEY</code> locks <b>both</b> tables. If the second one is busy, you wait for it while you already block the writers of the first. The attempt succeeds only if both are free in time, so for independent tables the chances are <b>multiplied</b>: 0.4 and 0.3 give 0.12. And if the application locks the same tables in the other order, you can get a deadlock. So make one such change per transaction, with nothing else in it.`],
 ['trap', R`“We run migrations at 4 in the morning, when nobody is there.” At 4 in the morning the backup, the nightly report and the clean-up job are there: the longest transactions of the day. Few users, but a large $D$. Look at the running transactions, and not at the number of visitors.`],
 ['ck', { k: 'num', q: R`On a table, long transactions start at random, 2 per minute on average. Each runs for 32 s. Your <code>lock_timeout</code> is 2 s. How many attempts do you need on average? (Two decimals.)`, a: 2.72, l: 'attempts =', hint: R`$r = 2/60$ per second. What is $r(D - L)$?`, sol: R`$r(D-L) = \frac{2}{60} \cdot 30 = 1$. So $p = e^{-1} = 0.368$, and $1/p = e = 2.72$ attempts.`, miss: [[2.91, R`You used $D$. A transaction that started more than $D - L = 30$ s ago ends in time.`], [0.37, R`This is the chance of one attempt. The question asks for the number of attempts.`]] }],
 ['ck', { k: 'choice', q: R`A migration script with <code>lock_timeout = '200ms'</code> has failed 400 times in three hours. An automatic (ordinary) vacuum has been running on this table the whole time. No other transaction is longer than 50 ms. What is the best next step?`, a: 0, l: '', o: [
   [R`Cancel this vacuum, or make one attempt with a timeout a little above 1 s`, true, R`After 1 s of waiting, PostgreSQL interrupts the automatic vacuum by itself. With 0.2 s, this moment never comes.`],
   [R`Lower the timeout to 50 ms and try more often`, false, R`The vacuum holds its lock the whole time. More attempts fail in the same way.`],
   [R`Put all attempts into one transaction, so that the ALTER keeps its place in the queue`, false, R`After a timeout the place is lost, and the failed command ends the whole transaction with an error.`],
   [R`Turn autovacuum off for the whole server`, false, R`Tables grow with dead rows everywhere, and the running vacuum does not stop because of it.`]],
   hint: R`When does PostgreSQL ask an automatic vacuum to step aside?`, sol: R`Automatic vacuums are interrupted for a waiting command, but only after <code>deadlock_timeout</code> (1 s by default). A timeout below this value never gets the help.` }]
]},
{ id: 'l11', lv: 4, title: 'Corrections of corrections', goal: 'Record any correction in a table with two time axes, keep its rules, and avoid the clock error.', b: [
 ['p', R`Lesson 7 had two time axes: when something was <b>true</b>, and when we <b>recorded</b> it. One correction was easy. Real data gets corrections of corrections, and they overlap. Now we need a method that is right for all of them. The example is the monthly rent of one flat.`],
 ['p', R`Draw a row as a <b>rectangle</b>: valid time from left to right, recorded time upwards. A row that is still believed is open at the top. The whole history of a flat is then a wall of rectangles.`],
 ['viz', 's03_rects', 'Add the four corrections one by one. Then answer from the picture: what did we believe in August about the rent for May? And today?'],
 ['rule', 'Two rules for the wall', R`For one flat, <b>no two rectangles overlap</b>: for each month and each moment of knowledge there is at most one answer. And nothing recorded is ever changed, with one exception: an open row gets its end in recorded time, once.`],
 ['ex', 'The method, with the fourth correction', R`In October we learn: 1,000 from April to August. Before it, the open rows are: Jan–Feb 900, Mar–Apr 950, May–Jun 800, Jul–Dec 950.`, [
   R`<b>Find</b> all open rows that overlap April–August: Mar–Apr 950, May–Jun 800, Jul–Dec 950. The row Jan–Feb is not touched.`,
   R`<b>Close</b> these three: their recorded time ends now, in October.`,
   R`<b>Save what sticks out.</b> On the left, March of the first row: a new open row Mar 950. On the right, September to December of the last one: a new open row Sep–Dec 950.`,
   R`<b>Insert</b> the correction: Apr–Aug 1,000, open.`,
   R`Three rows closed, three rows added. The table grows from 6 to 9 rows, and 4 are open ✓. In general a correction adds at most three rows: a left rest, a right rest and itself.`]],
 ['p', R`In PostgreSQL, the first rule can be guarded by the database (compare lesson 9):`],
 ['p', R`<pre class="code"><code>CREATE EXTENSION btree_gist;
CREATE TABLE rents (
  flat_id  bigint    NOT NULL,
  cents    bigint    NOT NULL,
  valid    daterange NOT NULL,
  recorded tstzrange NOT NULL,
  EXCLUDE USING gist
    (flat_id WITH =, valid WITH &amp;&amp;, recorded WITH &amp;&amp;)
);

-- the rent for May, as we knew it on 15 August
SELECT cents FROM rents
WHERE flat_id = 7 AND valid @&gt; date '2026-05-01'
  AND recorded @&gt; timestamptz '2026-08-15 12:00+02';</code></pre>Two rows conflict only if <b>all three</b> conditions are true: the same flat, overlapping valid time <i>and</i> overlapping recorded time. That is exactly “the rectangles overlap”.`],
 ['h', 'The clock error'],
 ['p', R`Which time do you write into <code>recorded</code>? In PostgreSQL, <code>now()</code> is the start of the <b>transaction</b>. Transaction B starts at 10:00:00. Transaction A starts at 10:00:01, corrects the flat, and commits. Then B gets the lock and closes the rows of A, with <i>its</i> <code>now()</code>. These rows would begin at 10:00:01 and end at 10:00:00. PostgreSQL refuses to build such a range. SQL Server’s own history tables know this problem too, as error 13535.`],
 ['p', R`The repair: first <b>lock the flat</b> with a command of its own (<code>SELECT … FROM flats … FOR UPDATE</code>), then read the clock once with <code>clock_timestamp()</code>, and use this one value for all rows of the correction. Now the order of the times is the order of the locks. (This assumes that the server’s clock never jumps back. If it can, take the larger of the clock and the latest recorded time of the flat.)`],
 ['trap', R`“A report as known at 12:00 gives the same result for ever.” Only if nothing with a time before 12:00 can be committed later. A correction may read the clock at 11:59:59 and commit at 12:00:02. A report that runs at 12:00:01 does not see it, and the same report tomorrow does. For figures that must never change, choose a moment safely in the past, and be sure that no older transaction is still open.`],
 ['ck', { k: 'vec', q: R`A flat has a single row: 500 for January to December, open. In June a correction arrives: 450 for March to May. After it, (1) how many rows does the table have, and (2) how many of them are open?`, a: [4, 3], l: ['rows', 'open'], hint: R`The correction lies in the middle of the old row. What sticks out?`, sol: R`The old row is closed (1). New open rows: Jan–Feb 500, Jun–Dec 500 and Mar–May 450 (3). Together 4 rows, 3 of them open.`, miss: [[[3, 3], R`The old row is not deleted. It stays, closed, as proof of what we believed.`], [[2, 1], R`What is the rent for January now? The rests on both sides need rows of their own.`]] }],
 ['ck', { k: 'choice', q: R`Two corrections for the same flat run at the same time. Each transaction uses <code>now()</code> from PostgreSQL as its recorded time. B started first, but waits for A’s lock and writes last. What goes wrong?`, a: 0, l: '', o: [
   [R`B closes A’s new rows with a time before their beginning`, true, R`B’s time is the start of its transaction, and that was before A’s.`],
   [R`Both corrections get the same recorded time, so their order is lost`, false, R`The two transactions started at different moments, so the times differ. They are in the wrong order.`],
   [R`Nothing, because the lock puts the two corrections in order`, false, R`The lock orders the work. The times were fixed before, when the transactions started.`],
   [R`A’s correction disappears without a trace`, false, R`A’s rows are closed and not deleted. The problem is the time at which they are closed.`]],
   hint: R`What does now() return in a transaction that has waited for ten seconds?`, sol: R`<code>now()</code> is the start of the transaction. B’s value is older than A’s, so A’s rows would end before they begin. Lock first, then read <code>clock_timestamp()</code>.` }]
]}
],
practice: [
[1, R`Choose a type for each: (a) weight of a parcel in grams, (b) postcode, (c) an amount in a system with several currencies, (d) the moment of a login, (e) date of birth, (f) a rating from 1 to 5.`, R`Would you ever add them up? Does a time zone matter?`, R`(a) <code>integer</code>, with the unit in the name: <code>weight_g</code>. (b) <code>text</code>: leading zeros, letters in many countries. (c) <code>bigint</code> in the smallest unit plus <code>currency char(3)</code>. (d) <code>timestamptz</code>. (e) <code>date</code>, never a time stamp, or the birthday moves by a day for users in another time zone. (f) <code>smallint</code> with <code>CHECK (rating BETWEEN 1 AND 5)</code>.`],
[2, R`A hotel stores <code>checkin date, checkout date</code>. Write the query “which bookings of room 5 collide with 10–13 August?”. A guest who leaves on the 10th must not count.`, R`Nights are half-open ranges: the day of departure does not belong to the stay.`, R`<code>SELECT * FROM stays WHERE room_id = 5 AND checkin &lt; '2026-08-13' AND checkout &gt; '2026-08-10';</code><br>The guest who leaves on the 10th has checkout = 10 August, and 10 &gt; 10 is false ✓. A guest who arrives on the 13th: 13 &lt; 13 is false ✓.`],
[2, R`Your team wants to rename the column <code>tel</code> to <code>phone</code> in a table that 25 servers and two reporting scripts use. Is a rename worth it? If yes, list the steps. Name a cheaper alternative.`, R`Who gains something? Can the program give the column another name?`, R`Often it is not worth it. The program can map <code>tel</code> to a field <code>phone</code>, or a view can offer the new name. If it must be: (1) add <code>phone</code>; (2) trigger copies <code>tel</code> → <code>phone</code>; (3) backfill in batches; (4) compare; (5) new version reads <code>phone</code>, writes <code>tel</code>; (6) new version writes <code>phone</code>, trigger turned round; (7) change both scripts, wait, look in the query statistics whether anybody still uses <code>tel</code>; (8) drop. Six or seven deployments for one name: this is why names deserve five minutes of thought at the beginning.`],
[2, R`The key–value table of lesson 5 has a <code>get</code> without the test on <code>dies_at</code>; “the cleaner runs every minute anyway”. Describe two failures.`, R`What if the cleaner is late? What about a compare-and-put on an expired row?`, R`(1) A login code that is valid for 5 minutes is accepted for up to 6, and for a whole night if the cleaner has crashed. Security depends on a background job. (2) A client reads an expired draft and edits it for a while. The cleaner removes it. The save changes 0 rows, and the user does not understand why, since the draft was “there” a moment ago. With the test in every read and write, an expired row behaves exactly like a missing one, at any time.`],
[3, R`A colleague adds NOT NULL to a column of a table with 900 million rows: <code>ALTER TABLE rides ALTER COLUMN city_id SET NOT NULL;</code>. It takes four minutes and blocks everything. Write the safe version and explain each lock.`, R`NOT VALID, VALIDATE, and then the proof is used.`, R`<pre class="code"><code>SET lock_timeout = '1s';
ALTER TABLE rides ADD CONSTRAINT city_set
  CHECK (city_id IS NOT NULL) NOT VALID;      -- strong lock, some ms
ALTER TABLE rides VALIDATE CONSTRAINT city_set; -- minutes, weak lock
ALTER TABLE rides ALTER COLUMN city_id SET NOT NULL; -- strong, some ms
ALTER TABLE rides DROP CONSTRAINT city_set;     -- strong, some ms</code></pre>Run them as <b>separate</b> transactions, each with a retry. VALIDATE takes SHARE UPDATE EXCLUSIVE: reads and writes go on, only other schema changes and VACUUM on this table wait. SET NOT NULL finds the valid CHECK and skips the scan (since version 12). In PostgreSQL 18 NOT NULL itself can be added as NOT VALID, which saves two steps.`],
[3, R`Backfill planning. 600 million rows; one batch of 2,000 rows takes 80 ms on the primary. The replica applies a batch in 100 ms. (a) How long a pause do you need at least so that the replica does not fall behind? (b) How long does the whole job run? (c) Rows are changed by users during the job. Why is this no problem?`, R`The slower side decides.`, R`(a) One batch may start at most every 100 ms, so at least 20 ms, without any reserve for the normal load. Take 120 ms, so that a batch starts every 200 ms and the replica is only half busy. (b) 300,000 batches × 0.2 s = 60,000 s = 16.7 hours. That is fine, because the job can stop and go on at any time. (c) The trigger already fills the new column on every write by users. The job only touches rows that are still empty and computes the value inside the UPDATE from the current row, under the row lock. A row that was changed a moment ago is no longer empty, or is computed from its new value.`],
[3, R`Soft-deleted parents, living children: a deleted project has 4,000 tasks. What should happen to them at deletion, at restore, and at the final removal after 30 days? What if some tasks had been deleted <b>before</b> the project?`, R`After a restore, which tasks must come back, and which must not?`, R`Do not mark the 4,000 tasks. Treat a task as visible only if the task <b>and</b> its project are alive (a view with a join). Deletion and restore are then one row each, and tasks that had been deleted earlier stay deleted ✓. If you mark the children (for example, because of an index), store the reason: a common <code>deletion_id</code> for everything that was deleted together. The restore brings back only rows with this id. Without it, you resurrect old tasks. The final removal deletes children first, in batches, and the project last; or in one go with ON DELETE CASCADE only if the numbers are small.`],
[4, R`Show that the slot method (one row per 15 minutes with a primary key) prevents double bookings at Read Committed. Then find two weaknesses that the exclusion constraint does not have.`, R`Two overlapping bookings that start and end on slot borders have at least one slot in common.`, R`Let two bookings overlap, both on the grid. By the overlap rule there is a moment $t$ in both. The slot that contains $t$ belongs to both, so both insert the same key (room, slot). A unique index accepts only one, at any isolation level, because uniqueness is tested against uncommitted rows too (the second one waits). So one transaction fails, and since it is atomic, none of its slots remains ✓.<br>Weaknesses: (1) It depends on the grid. If the program accepts 15:07, or the grid is changed from 15 to 10 minutes later, the proof falls. (2) Size: a flat rented for a year in 15-minute slots has 35,040 rows. (3) Two transactions that insert the same slots in different order can deadlock: insert in ascending order. (4) “Free between 3 and 5?” is a search for <i>missing</i> rows.`],
[4, R`Interview chain. (a) “Add a column <code>country</code> with NOT NULL to a table with a billion rows, without downtime.” (b) “The value must be computed by an external service, 50 requests per second at most.” (c) “In the middle of it, the company wants to go back.” (d) “How do you know that nobody uses the old column any more?”`, R`(b) A billion at 50 per second: compute it.`, R`(a) Add it empty with lock_timeout; new writes fill it; backfill; CHECK NOT VALID, VALIDATE, SET NOT NULL.<br>(b) $10^9 / 50 = 2 \times 10^7$ s = 231 days. So the plan is wrong. Ask: how many <b>different</b> inputs are there? If the country depends on the postcode, there are perhaps 200,000 different ones: 4,000 s, a little over an hour. Fill a table postcode → country, then backfill with a join. If there is truly one call per row, make the column optional and fill it when a row is used.<br>(c) Up to the contract step, the old column is still written and correct, so the old program can run again at once. Leave the new column where it is; it disturbs nobody.<br>(d) Look at the statistics of all statements (<code>pg_stat_statements</code>) for the column name over a full business cycle, including the month-end reports. Take the right to read this column away from the roles for a week: errors show the forgotten users, and one GRANT brings it back in a second. Then drop.`]
]});
}
