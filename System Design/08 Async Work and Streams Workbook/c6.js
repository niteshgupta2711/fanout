{
COURSE.push({ id: 'c6', num: '6', title: 'Right time, right order', blurb: 'Schedulers that never forget and never ring twice, graphs of steps, long processes that can be taken back, and programs that survive their own machine.', lessons: [

{ id: 'l1', lv: 1, title: 'Every morning at six', goal: 'Read a cron line, and say what the oldest scheduler of all does not do for you.', b: [
 ['p', R`A garden service waters 300,000 gardens with small computers on the taps. “Every day at 6:00, ten minutes.” The oldest tool for this is <b>cron</b>: a program that wakes up every minute, reads a list of rules, and starts everything that is due.`],
 ['p', R`<table class="t"><thead><tr><th>minute</th><th>hour</th><th>day of month</th><th>month</th><th>weekday</th><th>means</th></tr></thead><tbody>
<tr><td>0</td><td>6</td><td>*</td><td>*</td><td>*</td><td>every day at 6:00</td></tr>
<tr><td>*/15</td><td>8-17</td><td>*</td><td>*</td><td>1-5</td><td>Monday to Friday, every 15 minutes from 8:00 to 17:45</td></tr>
<tr><td>30</td><td>22</td><td>1</td><td>*</td><td>*</td><td>on the first of each month at 22:30</td></tr></tbody></table>
A star means “any”. <code>*/15</code> means 0, 15, 30, 45. The rule is checked against the clock on the wall of this machine.`],
 ['viz', 's08_cron', 'Choose a rule and look at the next runs. The last rule surprises nearly everybody.'],
 ['h', 'What cron does not do'],
 ['p', R`• The machine is off at 6:00: the run is <b>lost</b>. Nobody tells you.<br>
• The program fails: a mail that nobody reads, or nothing at all.<br>
• The last run is still going on: a second one starts beside it.<br>
• Two machines with the same list: everything runs twice.<br>
• 300,000 rules: a file with 300,000 lines, and a customer who wants to change one of them.`],
 ['rule', 'From a clock to a scheduler', R`A real scheduler answers five questions for every rule: <b>When</b> is the next run? <b>Did</b> the last one happen? <b>Who</b> runs it, and only once? What if it is <b>late</b>? What if it is <b>still running</b>?<br><br>For all this, rules and runs must be stored in a database. The rest of the first half of this unit builds it.`],
 ['trap', R`Moving a cron line from one server to three servers behind a load balancer, “for safety”. Each of the three now sends the monthly bills. The step from one to three needs a common memory: who has already done the run of 1 May?`],
 ['ck', { k: 'num', q: R`How often per week does the rule <code>*/15 8-17 * * 1-5</code> start?`, a: 200, l: 'times', hint: R`Runs per hour × hours × days. 8-17 are ten hours.`, sol: R`$4 \times 10 \times 5 = 200$.`, miss: [[180, R`8, 9, …, 17 are ten hours, because 17:00 to 17:45 is included.`]] }],
 ['ck', { k: 'choice', q: R`The machine with cron was restarted on Sunday from 05:58 to 06:03. What happens with “every day at 6:00”?`, o: [
   [R`It runs at 06:03, because cron sees that it was missed`, false, R`Classic cron has no memory of missed runs.`],
   [R`It does not run on Sunday, and nothing is reported`, true, R`At 6:00 nobody looked at the clock.`],
   [R`It runs twice on Monday, to catch up`, false, R`Nobody counts missed runs.`],
   [R`It runs at 05:58, because cron prepares the next runs in advance`, false, R`Cron only compares the current minute with its rules.`]],
   hint: R`What does cron store?`, sol: R`A clock without a memory. Lesson 5 adds the memory.` }]
]},

{ id: 'l2', lv: 2, title: 'The rule and the run', goal: 'Separate the plan from its single executions, and give each run a name that makes it unique.', b: [
 ['p', R`“Water garden 88 every day at 6:00” is a <b>rule</b>. “The watering of garden 88 on 14 May, 6:00” is a <b>run</b>. A rule lives for years. A run lives for ten minutes and has a history: planned, started, finished, failed. If you keep both in one table row, you can never say what happened yesterday.`],
 ['p', R`<pre class="code"><code>CREATE TABLE rules (
  id bigint PRIMARY KEY, garden bigint, minutes int,
  local_time time, zone text,        -- '06:00', 'Europe/Rome'
  next_run timestamptz,              -- computed, indexed
  paused boolean DEFAULT false );

CREATE TABLE runs (
  rule_id bigint, planned timestamptz,
  state text DEFAULT 'waiting', attempt int DEFAULT 0,
  started timestamptz, finished timestamptz,
  PRIMARY KEY (rule_id, planned) );</code></pre>`],
 ['rule', 'The name of a run', R`A run is identified by <b>(rule, planned time)</b>, not by the moment when it starts, and not by a random number.<br><br>With this as the primary key, a second attempt to create the same run fails. That one line replaces many clever locks. The same name goes to everybody whom the run calls: “watering 88 / 2027-05-14T04:00Z”.`],
 ['p', R`<b>The planner</b> is a small loop. In <b>one</b> transaction it takes rules whose <code>next_run</code> has come, creates the run, and moves <code>next_run</code> forward:`],
 ['p', R`<pre class="code"><code>BEGIN;
SELECT id, next_run FROM rules
 WHERE next_run &lt;= now() AND NOT paused
 ORDER BY next_run LIMIT 500
 FOR UPDATE SKIP LOCKED;
INSERT INTO runs (rule_id, planned)
 VALUES (88, '2027-05-14 04:00Z')
 ON CONFLICT DO NOTHING;
UPDATE rules SET next_run = '2027-05-15 04:00Z'
 WHERE id = 88;
COMMIT;</code></pre>`],
 ['p', R`If the planner dies in the middle, everything is undone, and the next one does it again. If it dies after the commit, the run stands in the table, and a worker will find it, like any job of Unit 2. The planner only <b>writes down</b> what should happen. It never does the work itself.`],
 ['ex', 'Why “planned” and not “started”', R`The planner is late by 40 s after a restart.`, [
   R`Run by planned time: (88, 04:00:00Z). Everybody knows which morning is meant.`,
   R`Run by start time: (88, 04:00:40Z). A second planner that is late by 41 s creates (88, 04:00:41Z). Two different names, two waterings.`,
   R`The next run is also computed from the <b>planned</b> time. If you add 24 hours to the start time, the watering wanders: 6:00:40, 6:01:20, and in a month it is a quarter of an hour late or more ✓`]],
 ['trap', R`Creating all runs of the next year in advance. 300,000 rules × 365 are 110 million rows, and when a customer changes 6:00 to 7:00, hundreds of them are wrong. Keep <b>one</b> next time per rule, and create a run only when it is due.`],
 ['ck', { k: 'choice', q: R`Two planners read the same rule at the same moment because of a mistake in the locking. Both try to create the run for 14 May, 6:00. What protects the garden?`, o: [
   [R`The primary key (rule, planned time) refuses the second one`, true, R`The key is the last line of defence, also when the locking is wrong.`],
   [R`The worker, which notices that the garden is already wet`, false, R`It would have to look. And both may start at the same second.`],
   [R`The order by next_run, which puts one of them first`, false, R`Order does not prevent doubles.`],
   [R`Nothing. Two waterings are unavoidable with two planners`, false, R`The table can refuse the second one.`]],
   hint: R`What do the two rows have in common?`, sol: R`Same rule and same planned time: the same name. A unique name is a lock that never expires.` }],
 ['ck', { k: 'num', q: R`A rule “every 24 hours” computes the next run as start time + 24 h. Every run starts 30 s after its planned time. How many minutes late, compared with the first plan, does the run on day 41 start (day 1 starts 30 s late)?`, a: 20.5, l: 'minutes', hint: R`Every day adds 30 s.`, sol: R`$41 \times 30 = 1230$ s = 20.5 minutes. Computing from the planned time, it would always be 0.5.` }]
]},

{ id: 'l3', lv: 3, title: 'Due, found, started', goal: 'Divide the lateness of a run into its parts, and shorten the right one.', b: [
 ['p', R`The customer says: “Six o’clock means six o’clock.” The tap opens at 6:00:38. Where are the 38 seconds? Between “due” and “done” there are four stations, and each has its own cure. If you only say “the scheduler is slow”, you will repair the wrong one.`],
 ['viz', 's08_due', 'Change one station after the other. Which one is worth your work?'],
 ['p', R`<table class="t"><thead><tr><th>Station</th><th>Typical</th><th>Cure</th></tr></thead><tbody>
<tr><td>due → <b>found</b> by the planner</td><td>half of the pause between two looks</td><td>look more often; or look ahead</td></tr>
<tr><td>found → <b>in the queue</b></td><td>grows when many are due at once</td><td>batches, more planners</td></tr>
<tr><td>in the queue → <b>taken</b> by a worker</td><td>Unit 3</td><td>free workers, own lane for punctual jobs</td></tr>
<tr><td>taken → <b>really running</b></td><td>a new container: 5 to 60 s</td><td>keep warm workers</td></tr></tbody></table>`],
 ['rule', 'Look ahead', R`The planner does not search for what <b>is</b> due, but for what <b>will be</b> due in the next minute. It creates the runs early and gives them to the workers with their exact time. A worker waits in memory until the second has come.<br><br>The database is asked once per minute, and the runs start on time to a few milliseconds.`],
 ['ex', 'The 38 seconds', R`A look every 30 s, 3 s of waiting in the queue, 20 s for a new container.`, [
   R`Found: 15 s later on average, at most 30.`,
   R`Together on average: $15 + 3 + 20 = 38$ s.`,
   R`Look every 5 s: $2.5 + 3 + 20 = 25.5$ s. Six times more questions, and still late.`,
   R`Look ahead for 60 s and keep warm workers: under 1 s. The container is started at 5:59, before it is needed ✓`]],
 ['p', R`<b>The price of looking ahead.</b> A customer deletes the rule at 5:59:30, but the run already sits in the memory of a worker. So the worker looks once more, at the last moment, in one cheap query: “Is this run still wanted?” The same query lends the run to exactly one worker (<code>UPDATE … SET state = 'running' WHERE … state = 'waiting'</code>).`],
 ['p', R`<b>What should you promise?</b> “The start is never early, and in 99.9% of the cases at most 5 s late.” Measure <b>started − planned</b> for every run. It is one column minus another, and it is the most important picture of a scheduler. A run that has not started at all after 60 s must appear in it, too (Unit 3: judge at the deadline).`],
 ['trap', R`Reading “now” three times in one program: once to find due rules, once to compute the next time, once to write the start. Between the first and the second, a second passes or a clock is corrected, and one run is skipped or doubled. Read the clock <b>once</b> at the beginning of the loop and use this value everywhere.`],
 ['ck', { k: 'num', q: R`The planner looks every 20 s. The queue takes 4 s on average, a warm worker starts in 0.5 s. What is the average lateness in seconds?`, a: 14.5, l: 's', hint: R`On average half of the pause.`, sol: R`$10 + 4 + 0.5 = 14.5$ s.`, miss: [[24.5, R`20 s is the worst case of the first station, not the average.`]] }],
 ['ck', { k: 'choice', q: R`With looking ahead, runs start on time. Now some gardens are watered although the owner paused the rule one minute before. Which repair keeps the punctuality?`, o: [
   [R`Stop looking ahead, and search only for what is already due`, false, R`It works, but the punctuality is lost.`],
   [R`Let the worker check and claim the run in one last statement`, true, R`One small query at the last moment. Paused rules are recognised, and only one worker wins.`],
   [R`Forbid changes to a rule in the last ten minutes before it is due`, false, R`The customer wants the water off now.`],
   [R`Look ahead for a shorter time, one second in place of a minute`, false, R`Then the window for the mistake is smaller, not closed, and the planner asks 60 times more.`]],
   hint: R`When is the last moment at which the truth can be read?`, sol: R`Plan early, decide late.` }]
]},

{ id: 'l4', lv: 3, title: 'The hour that does not exist', goal: 'Store and compute local times so that the change of clocks causes neither a gap nor a double run.', b: [
 ['p', R`“Every day at 2:30.” On 28 March 2027, in Berlin, the clock jumps from 2:00 to 3:00. There is no 2:30. On 31 October, the hour from 2 to 3 comes <b>twice</b>. There are two 2:30. What does your scheduler do?`],
 ['viz', 's08_dst', 'Choose the day and move the planned time. When is there no moment, and when are there two?'],
 ['rule', 'Store the wish, compute the moment', R`<b>For the future:</b> store what the person means: <b>local time + name of the zone</b> (“06:00, Europe/Berlin”). Compute the UTC moment only for the <b>next</b> run.<br><b>For the past:</b> store the UTC moment.<br><br>And decide two rules:<br>• time does not exist → run at the first moment after the gap (or skip);<br>• time comes twice → run the <b>first</b> time only.`],
 ['ex', 'Why not simply UTC?', R`A customer in Berlin wants 6:00 every day. In winter that is 5:00 UTC.`, [
   R`Stored as “05:00 UTC every day”: correct in January.`,
   R`After 28 March, Berlin is 2 hours before UTC. 05:00 UTC is 7:00 in Berlin. The garden is watered one hour late, all summer.`,
   R`Stored as “06:00 Europe/Berlin”: the next run is computed as 05:00 UTC in winter and 04:00 UTC in summer.`,
   R`Check with “+01:00” in place of the name: this is a fixed distance, no zone. It has the same mistake as UTC ✓`]],
 ['p', R`<b>Zones are politics.</b> Governments change their rules, sometimes with only weeks of notice. Your programs contain a copy of the time zone database, and you must update it like any other library. If a rule changes, all stored <b>future</b> UTC moments of this zone are wrong. That is the second reason to store the wish: you can compute again. A meeting on 3 June 2028 at 10:00 in Lisbon stays at 10:00 in Lisbon, whatever the parliament decides.`],
 ['p', R`<b>Intervals are different.</b> “Every 6 hours” means real time, not clock time. Take UTC, start point + n × 6 h, and ignore the zone. Ask the customer which one he means: “once a day” and “every 24 hours” are the same on 363 days of the year.`],
 ['trap', R`Planning things for 2:30 because “nobody is awake then”. In many countries, this is exactly the hour of the change. If you may choose, take a quiet time outside of 0:00 to 3:30 local time. And test your scheduler with the two special days, by giving it a clock that you control. Do not wait for March.`],
 ['ck', { k: 'choice', q: R`A daily job at 2:30 local time must run exactly once per day, on every day of the year. It runs in Berlin. Which rule is right for the two special days?`, o: [
   [R`Skip it on the day without 2:30, and run it twice on the day with two`, false, R`Then “exactly once per day” is broken on both days.`],
   [R`Without 2:30: run at 3:00. With two: run only at the first one`, true, R`One run per calendar day. The name of the run can be the date.`],
   [R`Run it in UTC, so that the problem does not exist`, false, R`Then it runs at 2:30 in winter and at 3:30 in summer. This may be acceptable, but it is not what was asked.`],
   [R`Switch the scheduler off on these two days and start the job by hand`, false, R`For one job perhaps. Not for 300,000.`]],
   hint: R`What is the name of the run?`, sol: R`If the name is (rule, date), the second 2:30 creates no second run, all by itself.` }],
 ['ck', { k: 'num', q: R`In winter, New York is 5 hours behind UTC, and in summer 4 hours. A rule says 09:00 America/New_York. At what hour UTC does it run in summer?`, a: 13, l: 'hour (0 to 23)', hint: R`Behind means: UTC is later.`, sol: R`$9 + 4 = 13$. In winter it is 14.`, miss: [[14, R`That is the winter value.`], [5, R`New York is behind UTC, so you must add.`]] }]
]},

{ id: 'l5', lv: 2, title: 'Too late, or still running', goal: 'Choose what happens to missed runs and to overlapping ones.', b: [
 ['p', R`The scheduler was down from 2:00 to 9:00. It comes back and finds 40,000 rules that should have run in the meantime. Some of them seven times. What should it do? There is no general answer. There are three, and each <b>rule</b> must say which one it wants.`],
 ['viz', 's08_missed', 'A rule runs every hour, and the scheduler is down for some hours. Compare the policies for a garden and for an hourly report.'],
 ['p', R`<table class="t"><thead><tr><th>Policy</th><th>Meaning</th><th>Good for</th></tr></thead><tbody>
<tr><td><b>skip</b></td><td>forget it, wait for the next one</td><td>watering in the midday heat, “good morning” messages</td></tr>
<tr><td><b>once</b></td><td>one run now, for all missed ones</td><td>“make a backup”, “synchronise the address book”</td></tr>
<tr><td><b>all</b></td><td>one run for each missed time, in order</td><td>reports for each hour, bills for each month</td></tr></tbody></table>
A <b>deadline</b> refines it: “start at most 30 minutes late, otherwise skip”.`],
 ['rule', 'State or slice?', R`If a run handles <b>the current state</b> (backup, sync), one run is enough: “once”.<br>If a run handles <b>its own slice of time</b> (the report of 3 o’clock), every slice is needed: “all”.<br><br>For slices, the run gets its <b>planned</b> time as an input, and never asks “what time is it?”.`],
 ['h', 'Overlap'],
 ['p', R`A run every 10 minutes that normally needs 6 minutes. Today it needs 25. When the next one is due, you can: <b>allow</b> both side by side; <b>forbid</b> the new one (skip it); let it <b>wait</b>; or <b>replace</b> the old one. Kubernetes, for example, offers Allow, Forbid and Replace, and <b>Allow</b> is the default. It surprises many teams on the day when a slow job starts a second and a third copy of itself, and all of them become slower.`],
 ['ex', 'How overlap becomes a storm', R`A run takes 6 minutes if it is alone. Each additional copy slows all others down, because they use the same database.`, [
   R`Today the database is slow, and one run needs 12 minutes. After 10 minutes the second copy starts.`,
   R`Two share the database, each needs 24 minutes. A third and a fourth copy start.`,
   R`After some hours, 30 copies are running, and none of them ever finishes.`,
   R`With “forbid”: one run needs 12 minutes, one start is skipped, and at minute 20 everything is normal ✓`]],
 ['p', R`<b>And when the scheduler returns</b> with 40,000 overdue runs, do not start them all in the same second. This is a mountain of work (Unit 3, lesson 9): first what is due now, then the old ones, at a limited rate.`],
 ['trap', R`A lock with a fixed time as protection against overlap: “the lock ends after 15 minutes”. Today the run needs 25 minutes. At minute 15 the lock is gone, and the second copy starts, exactly on the day when it is most dangerous. Use a lease that is renewed (Unit 2), or the state of the run in the table.`],
 ['ck', { k: 'choice', q: R`Which policy for missed runs fits “Every hour: compute the electricity use of the last hour and write it into the bill”?`, o: [
   [R`Skip`, false, R`Hours would be missing on the bill.`],
   [R`Once`, false, R`One run handles one hour. The others would be missing.`],
   [R`All, each with its own planned hour as input`, true, R`Every hour is a slice of its own.`],
   [R`Allow overlap, so that all missed ones run now`, false, R`This is an answer to another question. And without the planned hour as input, all would compute the same hour.`]],
   hint: R`State or slice?`, sol: R`Something is missing for ever if one run is left out: so “all”.` }],
 ['ck', { k: 'num', q: R`A rule runs every 15 minutes. The scheduler is down from 10:05 to 13:20. How many runs are created with the policy “all”?`, a: 13, l: 'runs', hint: R`The first missed time is 10:15, the last 13:15.`, sol: R`From 10:15 to 13:15 are 180 minutes: $180 / 15 + 1 = 13$.`, miss: [[12, R`Count both ends: 10:15 and 13:15 are both missed.`]] }]
]},

{ id: 'l6', lv: 3, title: 'Everybody chooses midnight', goal: 'Spread the load of round times without breaking anybody’s wish.', b: [
 ['p', R`People like round numbers. Of 1.2 million rules, 500,000 say “at midnight”. At 0:00:00 half a million runs are due, at 0:07 nothing happens. This is a <b>thundering herd</b> made by a calendar. Your machines are bought for one minute per day.`],
 ['viz', 's08_midnight', 'Spread the runs over some minutes. How many workers do you save?'],
 ['rule', 'Spread with a fixed shift', R`Give each rule its own small delay: $$\text{shift} = \text{hash}(\text{rule ID}) \bmod \text{width}$$
It is the <b>same</b> every day. So the customer gets his report every day at 0:03:12, 24 hours apart, and not once at 0:00 and once at 0:09.<br><br>Do it only for rules that allow it. Ask in the form: “exactly at” or “around”.`],
 ['ex', 'Half a million at midnight', R`Each run needs 2 s of a worker.`, [
   R`All should start within 10 s: 50,000 starts per second, $50{,}000 \times 2 = 100{,}000$ workers.`,
   R`Spread over 10 minutes: $500{,}000 / 600 \approx 833$ per second, $833 \times 2 \approx 1667$ workers.`,
   R`Spread over one hour: about 139 per second, 278 workers.`,
   R`Check: the work is the same each time: a million worker seconds. Only its shape changes ✓`]],
 ['p', R`<b>The herd behind the herd.</b> Even if your workers are quick, all of them call the same partner, the same database, the same mail provider at 0:00. Those have customers with the same idea. Many cloud services are slowest at full hours. A shift of some minutes makes your job faster <b>and</b> more reliable, for free.`],
 ['p', R`<b>Random or fixed?</b> A random delay at every run spreads the load just as well. But it hides problems (“yesterday it came earlier”), the pause between two runs is sometimes much shorter or longer than a day, and you cannot say in advance when a run will start. A shift computed from the ID has none of these disadvantages.`],
 ['trap', R`Spreading a chain. “Export at 0:00, import at 0:30, report at 1:00” works as long as the export needs less than 30 minutes. With a shift for each, or simply with more data, the import starts before the export is ready, and it imports yesterday’s file without an error. Steps that depend on each other must be connected by <b>completion</b>, not by the clock. That is lesson 9.`],
 ['ck', { k: 'num', q: R`180,000 runs are due at 6:00. They are spread evenly over 15 minutes. Each needs 4 s of a worker. How many workers are busy during this time?`, a: 800, l: 'workers', hint: R`Starts per second × seconds per run.`, sol: R`$180{,}000 / 900 = 200$ per second. $200 \times 4 = 800$.` }],
 ['ck', { k: 'choice', q: R`Which rule must <b>not</b> be shifted by some minutes?`, o: [
   [R`“Clean up temporary files at midnight”, on 3,000 servers`, false, R`Any quiet time is fine.`],
   [R`“Open the ticket sale at 10:00”, announced to 200,000 people`, true, R`Here the exact time <b>is</b> the promise. Plan the capacity for it (Unit 8).`],
   [R`“Send the weekly summary on Monday at 8”, to all managers`, false, R`8:04 is Monday at 8 for every reader.`],
   [R`“Copy the log files every hour”, for the archive`, false, R`A fixed shift keeps the distance of one hour.`]],
   hint: R`Who notices the exact minute?`, sol: R`Shift what nobody waits for.` }]
]},

{ id: 'l7', lv: 4, title: 'A million alarm clocks', goal: 'Explain a timing wheel, compare it with a heap, and store timers that wait for months.', b: [
 ['p', R`Every reservation has a timer: “free it in 15 minutes”. Every lease, every retry, every “no answer after 30 s” as well. One server may hold a million timers, and nearly all are <b>cancelled</b> before they ring. Which structure is good at “add, cancel, what rings next”?`],
 ['p', R`A sorted list is slow to add to. A <b>heap</b> (a tree with the smallest element on top) needs about $\log_2 n$ steps: 20 for a million. That is not bad. But there is a simple machine that hardly compares at all: the clock on your wall.`],
 ['viz', 's08_wheel', 'Press “One step”. A timer for step 13 begins in the outer ring. When does it move into the inner one?'],
 ['rule', 'The timing wheel', R`A ring of slots, one per tick. A timer for “in 5 ticks” is put into the slot 5 steps ahead. Every tick the hand moves by one slot and rings everything in it. Adding costs one step, cancelling too.<br><br>For long times use <b>several rings</b>, like seconds, minutes and hours. A timer waits in the slow ring, and when its slot is reached, it falls into the quicker one. (Varghese and Lauck, 1987.)`],
 ['ex', 'Three rings', R`60 slots of a second, 60 of a minute, 60 of an hour.`, [
   R`They cover $60^3 = 216{,}000$ s $= 60$ hours, with only 180 slots.`,
   R`A timer moves at most 3 times: hours → minutes → seconds.`,
   R`Measured with 9,759 timers (<code>python3 lab.py wheel</code>): the heap made 17.6 comparisons per timer, the wheel 2.96 insertions. Both rang every timer at exactly the right tick.`,
   R`The price: one step per tick, also when nothing is due, and an accuracy of one tick ✓`]],
 ['p', R`Kafka, many network libraries and operating systems use such wheels. For most programs the heap in the standard library is good enough. The idea matters more than the speed: <b>sort roughly, and look closely only at what comes soon</b>.`],
 ['p', R`<b>Timers that must survive.</b> A wheel lives in memory. A timer for next month belongs in a database: a table with an index on the due time, or partitions per hour. A program loads only the <b>next few minutes</b> into its wheel. This is the same idea again: a slow, large ring on disk, a quick, small one in memory. If the program dies, the next one loads the same minutes again.`],
 ['p', R`<b>Do you have delayed messages in your broker?</b> Look at the limits. SQS can delay a message by at most 15 minutes. For longer times you need a table, or a chain of delays, or a scheduler service. RabbitMQ and others deliver delays with extra queues or plugins, each with its own limits for the number of waiting messages.`],
 ['trap', R`One sleeping thread or process per timer: <code>sleep(30 days); send_reminder()</code>. The next installation of the program kills all of them. Anything that waits longer than your program normally lives must be a row in a database.`],
 ['ck', { k: 'num', q: R`A wheel has 4 rings with 32 slots each. The first ring ticks every 1 s. How many hours do the rings cover together? Round to one decimal.`, a: 291.3, l: 'hours', hint: R`$32^4$ seconds.`, sol: R`$32^4 = 1{,}048{,}576$ s $= 291.3$ hours, about 12 days, with 128 slots.` }],
 ['ck', { k: 'choice', q: R`A shop holds 4 million reservation timers of 15 minutes each. 98% are cancelled, because people pay. Which solution fits best?`, o: [
   [R`One sleeping thread per reservation`, false, R`Millions of threads, and all are gone after a restart.`],
   [R`A row with an expiry time, and a sweeper that looks every few seconds`, true, R`Paying simply changes the state, there is nothing to cancel. It survives every restart, and some seconds of delay do not matter here.`],
   [R`A delayed message per reservation, which is deleted when the customer pays`, false, R`Most queues cannot delete a waiting message by its content. You would let it come and ignore it, which is possible but gives 4 million messages.`],
   [R`A program that looks at all 4 million reservations every second`, false, R`With an index on the expiry time, it needs to look only at those that are due.`]],
   hint: R`How exact must it be, and what must survive?`, sol: R`Exactness of seconds and survival: table + index + sweeper. The wheel is for milliseconds in memory.` }]
]},

{ id: 'l8', lv: 3, title: 'Several planners, one ring', goal: 'Run the scheduler on several machines without missing or doubling a run.', b: [
 ['p', R`One planner is a single point of failure. If it dies at 5:58, 300,000 gardens stay dry. So you start three. Now every rule must be handled by <b>at least one</b> of them, and every run must be created by <b>at most one</b>.`],
 ['viz', 's08_fire', 'Two planners, no protection. Then a leader that freezes. Then the unique name.'],
 ['p', R`<b>Way 1: a leader.</b> Only one plans, the others wait. The leader has a lease (Workbook 06). If it dies, another one takes over after some seconds. Weakness: a frozen leader wakes up and believes for a moment that it is still the leader. And one machine must do all the planning.<br>
<b>Way 2: everybody plans.</b> All take due rules with <code>SKIP LOCKED</code>. No election, all machines work, and if one dies, its open transaction is undone at once. Weakness: all depend on the same database.<br>
<b>Way 3: divided rules.</b> Machine $k$ takes the rules with $\text{hash} \bmod 3 = k$. Needed only for very large numbers. Weakness: when a machine dies, somebody must take over its share (that is the rebalancing of Unit 4).`],
 ['rule', 'The belt and the braces', R`Whatever you choose for <b>speed</b>, let the unique key (rule, planned time) decide about the <b>truth</b>. Election and locks avoid useless work. The key avoids double runs, also with wrong clocks, frozen machines and mistakes in the code.`],
 ['p', R`<b>Is the run now executed exactly once?</b> No. It is <b>created</b> exactly once. The worker that waters the garden can still die in the middle, and the run is lent to a second worker. So the tap gets the name of the run: “open for run 88 / 14 May”. If it hears the same name twice, it does nothing the second time. In general: at-least-once execution plus a name that the receiver remembers (Unit 1).`],
 ['ex', 'How large can way 2 become?', R`1.2 million rules, on average 24 runs per day each. A planner transaction handles 500 rules in 50 ms.`, [
   R`Runs per day: $1{,}200{,}000 \times 24 = 28.8$ million, on average 333 per second.`,
   R`One planner: $500 / 0.05 = 10{,}000$ rules per second. 30 times more than the average.`,
   R`The peak: 500,000 due at midnight: 50 s with one planner, about 17 s with three.`,
   R`With looking ahead by two minutes, the peak is over before midnight. So one database is enough for this size ✓`]],
 ['trap', R`Trusting the clock of each machine. If planner B’s clock is 70 s fast, it creates the run of 6:00 at 5:58:50, and the garden is watered too early. Use the clock of the <b>database</b> (<code>now()</code> in the query) for everybody. One clock may be wrong, but it cannot disagree with itself.`],
 ['ck', { k: 'choice', q: R`Three planners elect a leader with a lease of 10 s. The leader freezes for 15 s, wakes up, and finishes the loop it had begun: it inserts 500 runs. The new leader has already inserted the same ones. What happens with the key (rule, planned time)?`, o: [
   [R`500 gardens are watered twice, because the old leader still believed in its lease`, false, R`This would happen without the key.`],
   [R`Nothing bad: the 500 inserts meet existing names and are ignored`, true, R`Therefore the key, and not the election, carries the correctness.`],
   [R`The database stops both leaders because of the conflict`, false, R`With <code>ON CONFLICT DO NOTHING</code> the insert simply has no effect.`],
   [R`The runs are deleted, because two leaders disagree about them`, false, R`The first insert stays.`]],
   hint: R`What does the second insert find?`, sol: R`You have seen this pattern three times now: the outbox ID, the job name, the run name.` }],
 ['ck', { k: 'num', q: R`A planner transaction handles 200 rules in 40 ms. 90,000 rules are due at the same moment. How many seconds do 3 planners need, working side by side without disturbing each other?`, a: 6, l: 's', hint: R`Rules per second of one planner first.`, sol: R`$200 / 0.04 = 5000$ per second. Three: 15,000. $90{,}000 / 15{,}000 = 6$ s.` }]
]},

{ id: 'l9', lv: 2, title: 'A graph of steps', goal: 'Draw the steps of a process as a graph, and start the last step exactly once.', b: [
 ['p', R`Now the second half of this unit: not “when?”, but “after what?”. A podcast studio gets a recording. It must be checked, cut, written down as text, translated into four languages, get a cover, and be published. Some steps need others. Some can run side by side.`],
 ['p', R`Draw a box for each step and an arrow “must be finished before”. If the arrows never lead back to a box, this is a <b>directed acyclic graph</b>, a <b>DAG</b>. Any correct order of work is a walk along the arrows.`],
 ['viz', 's08_dag', 'Follow the graph. Which steps can run at the same time?'],
 ['rule', 'Start a step when its last need is done', R`Every step has a counter: “how many of my needs are still open?”. When a step finishes, it lowers the counter of each step after it. Whoever lowers it to <b>zero</b> starts that step.<br><br>Lowering and reading must be <b>one</b> indivisible action.`],
 ['viz', 's08_fanin', 'The mix and the cover finish at the same moment. Who starts “publish”?'],
 ['p', R`The mistake in the first scene is common, and hard to find, because it happens only when two steps finish within some milliseconds. Both finish, both look around, and both see the other one still running. Nobody starts the last step, and the episode never appears. In the opposite mistake, both see “all done”, and it is published twice.`],
 ['p', R`<pre class="code"><code>UPDATE steps SET open_needs = open_needs - 1
 WHERE episode = 7 AND name = 'publish'
RETURNING open_needs;   -- start it if this is 0</code></pre>
The row lock puts the two updates into an order. The first gets 1, the second gets 0. And the finished step must be marked <b>in the same transaction</b>, or a repeated “finished” message lowers the counter twice.`],
 ['p', R`<b>Steps that are born on the way.</b> “Translate into as many languages as the author has chosen.” The number is known only at run time. Then the step that creates the others also sets the counter, in one transaction with creating them. If it sets the counter afterwards, the first translation may already be finished before anybody has counted it.`],
 ['trap', R`Connecting steps by the clock: “cut at 1:00, publish at 3:00”. See lesson 6. The other bad connection is polling: “publish” wakes up every minute and asks whether everything is there. It works, but with 50 steps per process nobody can see any more why something is waiting. A stored graph can answer the question: “waiting for: translation into Greek”.`],
 ['ck', { k: 'choice', q: R`Two steps finish at the same time. Each one marks itself as done and commits, <b>then</b> asks “are all others done?” and starts the last step if the answer is yes. What can happen?`, o: [
   [R`The last step is never started`, false, R`Both marks are committed before the questions. So at least the later question sees everything.`],
   [R`The last step is started twice`, true, R`Both questions can come after both marks, and both get “yes”. A counter with one winner, or a unique name for the last step, repairs it.`],
   [R`Always exactly one start, because of the commits`, false, R`Nothing chooses between the two.`],
   [R`The database reports a deadlock`, false, R`Each one changes only its own row.`]],
   hint: R`Order the four actions: mark A, mark B, ask A, ask B.`, sol: R`“First mark, then ask” avoids zero starts and allows two. “First ask, then mark” allows zero. A counter that is lowered and read in one action allows exactly one.` }],
 ['ck', { k: 'num', q: R`A: no needs. B and C need A. D needs B. E needs B and C. F needs D and E. Each step takes 10 minutes, and there are enough workers. After how many minutes is F finished?`, a: 40, l: 'minutes', hint: R`Find the longest chain.`, sol: R`A, then B and C, then D and E, then F: four levels of 10 minutes.` }]
]},

{ id: 'l10', lv: 4, title: 'The longest chain', goal: 'Compute how fast a graph can be at best, and how many workers are useful.', b: [
 ['p', R`The episode takes too long. “We need more machines!” Perhaps. If the slowest <b>chain</b> of steps takes 62 minutes, a thousand machines need 62 minutes. Before you buy, compute two numbers.`],
 ['p', R`<table class="t"><thead><tr><th>Step</th><th>Minutes</th><th>Needs</th></tr></thead><tbody>
<tr><td>check</td><td>4</td><td>–</td></tr><tr><td>cut</td><td>20</td><td>check</td></tr><tr><td>transcript</td><td>30</td><td>check</td></tr><tr><td>cover</td><td>8</td><td>check</td></tr><tr><td>mix</td><td>12</td><td>cut</td></tr><tr><td>4 translations</td><td>25 each</td><td>transcript</td></tr><tr><td>publish</td><td>3</td><td>mix, cover, all translations</td></tr></tbody></table>`],
 ['viz', 's08_path', 'Add workers. After which number does nothing get faster?'],
 ['rule', 'Two limits and one promise', R`$T_1$ = sum of all steps (one worker). $T_\infty$ = longest chain (endlessly many workers), the <b>critical path</b>.<br>With $P$ workers, no plan can be faster than $\max(T_1/P,\ T_\infty)$.<br><br>And if no worker is ever idle while a step is ready, whatever the order (Graham, 1966):
$$T_P \le \frac{T_1}{P} + T_\infty \left(1 - \frac{1}{P}\right)$$
So a simple “take whatever is ready” is never worse than twice the best.`],
 ['ex', 'The podcast', R`All minutes from the table.`, [
   R`Sum: $4 + 20 + 30 + 8 + 12 + 4 \times 25 + 3 = 177$ minutes.`,
   R`Longest chain: check, transcript, a translation, publish: $4 + 30 + 25 + 3 = 62$.`,
   R`2 workers: at least $177/2 = 88.5$. The plan in the figure needs 95. 4 workers: 64. 5 workers: 62.`,
   R`A sixth worker changes nothing. Useful at most about $177 / 62 \approx 2.9$, so three to five workers.`,
   R`Check of the promise for 4 workers: $177/4 + 62 \times 3/4 = 90.75$, and 64 is below it ✓`]],
 ['p', R`<b>So where do you save time?</b> Only <b>on</b> the critical path. If you make the cover twice as fast, nothing happens. If the transcript takes 15 minutes in place of 30, the chain is 47 minutes. Then look again: the chain may have moved. A faster way to cut an <b>edge</b>: do the translations really need the complete transcript? If they can begin with the first chapter, two long steps overlap.`],
 ['p', R`<b>Which step first,</b> if several are ready and few workers are free? The one with the longest chain <b>behind</b> it. The figure uses this rule. “The shortest first” feels good and leaves the long chain for the end.`],
 ['p', R`<b>And the slow one of many.</b> A step that is divided into 1,000 parts is finished when the <b>last</b> part is finished. If each part is “ten times slower than normal” with a chance of 1%, then with 1,000 parts it is practically certain that some are slow: $1 - 0.99^{1000} \approx 99.996\%$. A usual cure: when 95% are done, start the remaining ones a second time on other machines and take whichever finishes first. This needs repeatable parts.`],
 ['trap', R`Reading the critical path from the plan and not from a real run. Waiting times belong to the chain, too: 10 minutes in a queue, 2 minutes for a container. Measure real start and end times of each step, and draw the chain <b>backwards</b> from the end: “what was the last thing that this step waited for?”`],
 ['ck', { k: 'num', q: R`Steps: A 10 min; B 20 (needs A); C 5 (needs A); D 15 (needs B); E 30 (needs C); F 5 (needs D and E). How many minutes is the critical path?`, a: 50, l: 'minutes', hint: R`Two chains from A to F.`, sol: R`A–B–D–F: $10+20+15+5 = 50$. A–C–E–F: $10+5+30+5 = 50$. Both are critical: you must shorten both to win anything.` }],
 ['ck', { k: 'num', q: R`The sum of all steps is 240 minutes, the longest chain 60. What is the shortest time that you can hope for with 3 workers, in minutes?`, a: 80, l: 'minutes', hint: R`$\max(T_1/P, T_\infty)$`, sol: R`$240 / 3 = 80 \gt 60$. The sum decides here.`, miss: [[60, R`Three workers cannot do 240 minutes of work in 60.`]] }]
]},

{ id: 'l11', lv: 3, title: 'Once more, from the middle', goal: 'Design steps that can be repeated for any day of the past, alone or in thousands.', b: [
 ['p', R`Step 7 of 12 failed at night. Do you start all 12 again? Or only number 7? And last week’s numbers are wrong because of a mistake in step 3: seven days must be computed again. If every step is built for repetition from the beginning, both are one click. If not, both are a night of handwork.`],
 ['rule', 'A step is a function of its slice', R`<b>Input:</b> the outputs of earlier steps for slice $d$ (a day, an episode), and $d$ itself.<br><b>Output:</b> exactly one place that belongs to $d$, for example the partition <code>day=2027-05-14</code>.<br><b>Repeating:</b> writes the same place again and <b>replaces</b> it completely. It never adds.<br><br>So never write <code>INSERT</code> into a growing table, and never ask for “yesterday”.`],
 ['viz', 's08_again', 'Run the day twice with each style of writing.'],
 ['ex', '“Yesterday” in a replay', R`On 20 May you compute the slice of 14 May again.`, [
   R`A step with <code>WHERE day = current_date - 1</code> reads the 19th of May and writes it into the place of the 14th. No error.`,
   R`A step with <code>WHERE day = :slice</code> reads the 14th, whenever it runs.`,
   R`The scheduler gives the slice to the run: it is the <b>planned</b> time from lesson 2, not the clock.`,
   R`A test: run every step twice for the same old day, and compare the outputs byte by byte ✓`]],
 ['p', R`<b>Replace in one moment.</b> Deleting the old partition and writing the new one takes 10 minutes, and readers see a half-empty day. Write the new version beside it and switch at the end, in one small action: rename a directory, exchange a partition, or change one pointer “version of 14 May = 3” (table formats such as Iceberg do this for you, Workbook 10).`],
 ['p', R`<b>Many days at once: the backfill.</b> 400 days × 12 steps are 4,800 runs. Give them their own small number of workers, so that tonight’s normal run does not wait behind them. Start with <b>one</b> day, look at the result, then a week, then the rest. Begin with the newest days, because these are the ones people look at. And ask about the outside world: the mail step must be off.`],
 ['p', R`<b>Which program version?</b> If you repeat an old day, do you want the old code or the new one? To repair a mistake: the new one. To prove what was reported in May: the old one. So every output should carry the version that made it. Modern schedulers help: in Airflow 3, for example, a run finishes with the version of the graph with which it started, even if you install a new one in between.`],
 ['trap', R`A step that does two things: “compute the sum and send it to the finance department”. You cannot repeat the first half without the second. Cut it into two steps: computing (repeatable) and sending (with a name, once). The border between steps should lie exactly where something leaves the house.`],
 ['ck', { k: 'choice', q: R`A step appends its results for a day to a common table. It died after half of the rows and was started again. Now the day has 150% of its rows. Which change repairs the design?`, o: [
   [R`Start the step again only after a person has checked the table`, false, R`Handwork, and forgotten in August.`],
   [R`Let the step replace the partition of its day in one switch`, true, R`A crash before the switch leaves the old state, a repetition gives the same result.`],
   [R`Forbid repetitions of this step, so that nothing is written twice`, false, R`Then the day has 50% of its rows.`],
   [R`Delete doubled rows once a week with a cleaning job`, false, R`Until then all reports are wrong. And are two equal rows always a mistake?`]],
   hint: R`Which state should be visible after a crash?`, sol: R`All or nothing, and the same place each time.` }],
 ['ck', { k: 'num', q: R`A backfill covers 180 days with 6 steps each. A step takes 5 minutes. The steps of one day run one after the other, different days side by side. 9 workers are reserved for it. How many hours does it take?`, a: 10, l: 'hours', hint: R`Total work divided by workers. Is the chain of a day a limit here?`, sol: R`$180 \times 6 \times 5 = 5400$ minutes. $5400 / 9 = 600$ minutes = 10 hours. The chain of one day is only 30 minutes, so all 9 workers stay busy: 20 rounds of 9 days.` }]
]},

{ id: 'l12', lv: 4, title: 'A long process that can be taken back', goal: 'Build a saga whose state survives every crash, with the point of no return in the right place.', b: [
 ['p', R`The studio sells a live recording: reserve the room, take the money, book the guest, send the invitations. Four systems, four databases. There is no common transaction (Workbook 03). You know the answer in principle: a <b>saga</b>, a chain of small transactions, each with a step that takes it back. Workbook 06 promised the details. Here they are.`],
 ['viz', 's08_saga', 'First a good run. Then the guest says no. Then the program dies in the middle of taking back.'],
 ['rule', 'The four rules of a durable saga', R`<b>1. The state is a row.</b> “Order 7: room done, payment done, guest running.” It is written <b>before</b> and <b>after</b> each step.<br><b>2. Every step has a name</b> (order 7 / payment), and the other side remembers names. After a crash, the running step is simply called again.<br><b>3. Taking back may not fail for good.</b> It is repeated for hours, and then a person gets it.<br><b>4. The point of no return comes late.</b> First everything that can be taken back, then the one step that decides, then only steps that will succeed if you repeat them.`],
 ['p', R`<table class="t"><thead><tr><th>Kind of step</th><th>Example</th><th>If a later step fails</th></tr></thead><tbody>
<tr><td>can be taken back</td><td>reserve the room, hold the money</td><td>free it</td></tr>
<tr><td>point of no return</td><td>collect the money</td><td>(after this, only forward)</td></tr>
<tr><td>will work in the end</td><td>send invitations, update statistics</td><td>repeat until it works</td></tr></tbody></table>`],
 ['ex', 'A reservation that ends by itself', R`The process reserves the last place in the room for 15 minutes and then dies. Nobody frees the place.`, [
   R`So the reservation has an <b>expiry time</b> in the system that gave it: free again at 10:15. No message is needed for this.`,
   R`The payment succeeds at 10:14:50. The confirmation arrives at 10:15:05. Too late, the place is already sold to somebody else.`,
   R`So confirm <b>before</b> collecting, or let the payment only hold the money and collect it after the confirmation.`,
   R`Set the limit of your own process clearly lower: stop accepting payments at 10:12. Three minutes of reserve for slow messages ✓`]],
 ['p', R`<b>Everybody can see the middle.</b> A saga is not isolated. For some seconds the money is taken and the guest is not booked. Say so: show “in progress”, not “confirmed”. Other processes must know that reserved is not sold. And taking back is not undoing: the customer sees two lines on the statement, a payment and a refund.`],
 ['p', R`<b>Who leads?</b> One program that knows all steps (<b>orchestration</b>), or every service reacts to the events of the others (<b>choreography</b>). With two or three steps, choreography is light. With more, nobody can answer “where is order 7?”. Then a leader with a table is worth its price.`],
 ['trap', R`Taking back a step that was perhaps <b>never</b> done. The payment call ran into a time limit. Did it work? You do not know. Send “take back order 7 / payment”, and the payment service must accept this also if it has never seen the payment, remember it, and refuse a payment with this name that arrives <b>later</b>. Otherwise the delayed payment comes after its own cancellation.`],
 ['ck', { k: 'choice', q: R`Steps of an order: (a) print the parcel label, (b) hold the money, (c) give the parcel to the carrier, (d) reserve the article. Which order is best?`, o: [
   [R`d, b, a, c`, true, R`Reserve and hold can be taken back. A printed label can be thrown away. The parcel in the van is the point of no return, so it comes last.`],
   [R`c, b, d, a`, false, R`The parcel is on its way before the money and the article are certain.`],
   [R`a, c, d, b`, false, R`The money is held only when the parcel has already left.`],
   [R`b, d, c, a`, false, R`A parcel without a label cannot be given away. And the label belongs before the point of no return.`]],
   hint: R`What cannot be taken back?`, sol: R`Order by “how expensive is it to take back?”, the cheapest first.` }],
 ['ck', { k: 'choice', q: R`The leader program dies after calling “hold the money” and before writing the answer into its row. The row says “payment running”. What does the new leader do?`, o: [
   [R`It takes everything back, because the state is unclear`, false, R`Possible, but it gives up a healthy order for no reason.`],
   [R`It calls “hold the money” again with the same name and takes the answer`, true, R`If the first call worked, the bank answers the same. If not, it is done now.`],
   [R`It goes on with the next step, because the call was probably successful`, false, R`“Probably” is not enough for money.`],
   [R`It asks a person to look at the bank’s website`, false, R`Only if the bank knows neither names nor questions about their state.`]],
   hint: R`What makes a repeated call harmless?`, sol: R`This is why the state is written <b>before</b> the call: so that the new leader knows which name to use.` }]
]},

{ id: 'l13', lv: 4, title: 'A program that survives its machine', goal: 'Explain how replaying a history lets normal code run for months, and which rules this code must obey.', b: [
 ['p', R`The saga with its state table works. But the code is no longer readable: for each step a state, a transition, a handler. What you want to write is this:`],
 ['p', R`<pre class="code"><code>def adopt(cat, person):
    call(check_home, person)
    sleep(days=14)              # time to think
    if call(ask, person) == "yes":
        call(sign_contract, cat, person)
    else:
        call(find_other_home, cat)</code></pre>
A program that sleeps for 14 days, on a machine that is restarted every week. This works, and the trick is called <b>durable execution</b>. Temporal is the best-known system. Azure had an early one, and since December 2025 AWS Lambda has its own.`],
 ['viz', 's08_durable', 'The machine dies after the second step. Watch the code start from the top, and see what is really called.'],
 ['rule', 'History and replay', R`Each result of an outside step is written into a <b>history</b>. After a crash, the program starts <b>from the beginning</b>, but every step that is already in the history returns its stored result at once, without a call. So the program walks quickly through its own past, until it reaches the first step without a result. From there on, it is real.<br><br>Variables, loops and the place in the code are all rebuilt by this walk. Nobody saves them.`],
 ['p', R`<b>The condition:</b> the walk must take the same way every time. So the code <b>between</b> the steps must be <b>deterministic</b>. Not allowed: reading the clock, random numbers, network calls, reading a setting that may have changed. All these must be steps themselves, so that their result is in the history.`],
 ['ex', 'What the lab shows', R`<code>python3 lab.py replay</code>: five steps, a crash after each possible one.`, [
   R`Crash after step 1, 2, 3, 4 or 5: the result is always the same, and every step really ran once.`,
   R`Then the program is changed. The history says “check home”, the new program asks for “check address” first.`,
   R`The replay notices the difference and stops. Without this check, it would give the answer of one step to another.`,
   R`What it cannot protect: a crash <b>between</b> the effect and the line in the history. This step runs again. So a step still needs a name that its receiver recognises ✓`]],
 ['p', R`<b>Limits.</b> The history grows, and each crash reads it from the start. Temporal, for example, ends a workflow whose history has 51,200 events or 50 MB. A loop that runs for ever must therefore close its book from time to time and start a new one with a short summary (“continue as new”). Large data does not belong into the history, only its address.`],
 ['trap', R`Using it for everything. A resize of one image is a job in a queue. A chain of three steps within one second is a function. Durable execution costs a service that you operate or pay, and several database writes per step. It pays off when a process has many steps, waits for days or for people, and must be taken back.`],
 ['ck', { k: 'choice', q: R`Which line may stand in workflow code outside of a step?`, o: [
   [R`<code>if random() &lt; 0.5: call(offer_discount)</code>, for a test with half of the customers`, false, R`The replay may take the other way.`],
   [R`<code>if order.total &gt; 100: call(check_credit)</code>, where the order was given at the start`, true, R`The input is part of the history. The same input gives the same way.`],
   [R`<code>if now().hour &lt; 12: call(send_mail)</code>, because nobody reads mails in the afternoon`, false, R`The replay takes place at another hour.`],
   [R`<code>limit = read_config("limit"); if total &gt; limit: …</code>`, false, R`The setting may have changed between the first run and the replay. Read it in a step.`]],
   hint: R`What does the replay see in two weeks?`, sol: R`Everything that can be different tomorrow must come from the history.` }],
 ['ck', { k: 'num', q: R`A workflow has 8 steps. The machine dies while step 6 is running. How many <b>finished</b> steps are taken from the history in the replay and not called again?`, a: 5, l: 'steps', hint: R`Which steps have a result?`, sol: R`Steps 1 to 5 have results. Step 6 is called again, because nobody knows whether it was finished.` }]
]},

{ id: 'l14', lv: 4, title: 'Changing a program that is still running', goal: 'Install a new version while old processes run for weeks, and choose the right tool for an ordered process.', b: [
 ['p', R`3,000 cats are in the middle of their adoption. Some workflows are 13 days old. Today you want to add a step: “check the address” before “check the home”. If you simply install the new code, the replay of every old workflow finds a history that does not fit.`],
 ['p', R`<table class="t"><thead><tr><th>Way</th><th>How</th><th>Price</th></tr></thead><tbody>
<tr><td><b>old ends old</b></td><td>new workflows start with version 2; version 1 stays installed until its last workflow is finished</td><td>two versions side by side, for weeks or months</td></tr>
<tr><td><b>a fork in the code</b></td><td><code>if version("address", history) &gt;= 1: call(check_address)</code>; the answer is stored in the history</td><td>old branches collect in the code; remove them later</td></tr>
<tr><td><b>carry over</b></td><td>end the old one at a known point and start a new one with its state</td><td>work, and a careful check</td></tr></tbody></table>`],
 ['rule', 'Processes outlive programs', R`Any process that lasts longer than the time between two installations will meet a new version of its code. This is true for <b>every</b> tool: a state table, a queue with jobs inside, a DAG, a workflow. Decide <b>before</b> the first start: which version does a running process follow?<br><br>The minimum is a version number in the stored state.`],
 ['p', R`<b>Waiting for people.</b> “The manager must agree.” The process waits for a message from outside (a <b>signal</b>), and at the same time for a timer: “after 3 days remind her, after 7 days ask her deputy”. Draw both arrows from the beginning. A process that can wait for ever, will. And show the waiting ones in a list, sorted by age (Unit 3, once again).`],
 ['viz', 's08_flowtool', 'Which tool for which process? Try it with the garden, the podcast and the cats.'],
 ['p', R`<table class="t"><thead><tr><th></th><th>job chain</th><th>state table</th><th>DAG scheduler</th><th>durable execution</th></tr></thead><tbody>
<tr><td>picture</td><td>each job starts the next</td><td>a row that moves</td><td>a graph per day</td><td>normal code with a memory</td></tr>
<tr><td>strong at</td><td>two or three steps</td><td>clear business states</td><td>data by day, backfill</td><td>long, branched, waiting</td></tr>
<tr><td>weak at</td><td>“where is it?”</td><td>many branches</td><td>thousands of starts per second</td><td>rules for the code, a service of its own</td></tr></tbody></table>`],
 ['ex', 'How many versions are alive?', R`A process takes 60 days. You install a new version every 10 days, and old ones end old.`, [
   R`Processes that began up to 60 days ago are still running.`,
   R`So the current version and the 6 before it are in use: 7 versions.`,
   R`A security hole in a library means: repair seven versions.`,
   R`That is why long processes should be cut into shorter ones, connected by a row in a table. Then each piece lives for some days, and at most two versions run ✓`]],
 ['trap', R`“We will just wait until all old ones are finished.” The last one waits for a customer who has emigrated. Every process needs an end: a longest lifetime, after which it is closed, taken back, or given to a person.`],
 ['ck', { k: 'choice', q: R`Every night, 14 steps turn the raw data of the day into reports. Sometimes a whole month is computed again. Nobody waits for it during the day. Which tool fits?`, o: [
   [R`A DAG scheduler with one run per day`, true, R`Slices by day, a clear graph, repetition of single steps, backfill: that is its home.`],
   [R`A chain in which each job starts the next one`, false, R`After a failure in step 9, nobody sees where it stands, and a backfill of 30 days is handwork.`],
   [R`Cron with 14 lines at different times`, false, R`Connected by the clock: one slow step, and the rest computes nonsense.`],
   [R`A stream program with windows of 24 hours`, false, R`It could be done, but nobody needs the result before morning, and repeating a month is harder.`]],
   hint: R`What is the slice?`, sol: R`One run per slice of time: DAG scheduler.` }],
 ['ck', { k: 'num', q: R`A process takes at most 45 days. A new version is installed every 15 days, and every process stays with the version with which it began. How many versions must be installed at the same time at most (right after an installation)?`, a: 4, l: 'versions', hint: R`The new one, and those that are 15, 30 and 45 days old.`, sol: R`Processes that are still alive began in the last 45 days. They use the versions installed 15, 30 and 45 days ago. With the new one: 4.`, miss: [[3, R`Processes that began just before the installation 30 days ago still use the version before it.`]] }]
]}

],
practice: [
 [1, R`Write the cron lines for: (a) every weekday at 7:45, (b) every 5 minutes, day and night, (c) on Sunday at 3:30. What is unwise about (c)?`, R`minute hour day month weekday`, R`(a) <code>45 7 * * 1-5</code> (b) <code>*/5 * * * *</code> (c) <code>30 3 * * 0</code>. The clocks change on a Sunday morning. In zones that jump from 2:00 to 3:00, 3:30 exists on both special days, but the distance to 1:00 is an hour shorter or longer. 4:30 is quieter, and Tuesday is better still: on Sunday nobody is there to repair it.`],
 [2, R`For each rule choose skip, once or all after a failure of the scheduler of 5 hours: (a) “close the garage door at 22:00”, (b) “hourly: compute the average temperature of the hour”, (c) “every 30 minutes: load the newest exchange rates”, (d) “at 8:00: remind of today’s appointments”.`, R`State or slice? And until when does it make sense?`, R`(a) Once: the door must be closed, better late than never. (b) All: each hour is a slice. (c) Once: only the newest rates count. (d) Once with a deadline, for example until 12:00, and only appointments that are still to come. After that skip.`],
 [2, R`A DAG has the steps load (10 min), clean (20, needs load), three reports (15 each, need clean) and mail (1, needs all reports). Compute the sum, the critical path, and the best time with 2 workers.`, R`With 2 workers, three reports need two rounds.`, R`Sum: $10 + 20 + 45 + 1 = 76$. Critical path: $10 + 20 + 15 + 1 = 46$. With 2 workers: 30 minutes until clean is done, then two reports side by side (15), then the third (15), then the mail: $30 + 30 + 1 = 61$. The simple limit $\max(38, 46)$ says 46. It is a lower limit, not a promise.`],
 [2, R`Why does a scheduler write a run into a table in place of starting the program directly?`, R`What is known after a crash?`, R`Because starting is an effect that may fail or be doubled, and after a crash nobody would know whether it happened. A row (rule, planned time) is a memory: it can be created only once, it can be found by any worker, and it can be repeated, counted and shown. Planning and doing are then two separate problems, and the second one is solved already: it is a job queue.`],
 [3, R`A customer changes her rule from “6:00” to “7:00” at 6:30. Should the garden be watered at 7:00 today? Show how your tables decide this, and what the opposite change (from 7:00 to 6:00 at 6:30) does.`, R`What is next_run after the change?`, R`When the rule is changed, compute <code>next_run</code> again: the first moment after <b>now</b> that fits the new rule.<br>6:00 → 7:00 at 6:30: next is 7:00 today. The garden is watered twice today (6:00 and 7:00). With the name (rule, planned time) these are two different runs. If “once a day” is the promise, use (rule, date) as the name, and the second one is refused.<br>7:00 → 6:00 at 6:30: next is 6:00 tomorrow. Today there is <b>no</b> watering. That is probably not what she wants.<br>There is no right answer in the code. The product must decide, and the screen should say: “Next watering: tomorrow, 6:00”. This one line avoids most of the calls.`],
 [3, R`An import runs every hour and takes 20 minutes. Since yesterday it takes 70 minutes. The policy is “let the new one wait”. Describe the next 24 hours, and give a better policy.`, R`Hours of work arrive per hour. Unit 3.`, R`Each hour, 70 minutes of work arrive, and 60 can be done. After 24 hours the line is 240 minutes long, and it never gets shorter. All imports are late, but none is missing.<br>If the import loads “everything that is new”, it is a state: the policy “skip while one is running” is right. One run after the other, each taking what has collected.<br>If each import has its own hour as a slice, all are needed: then several must run side by side for different hours, or each must become faster. In both cases: an alarm on “the run takes longer than 80% of its interval”, which would have rung at minute 48.`],
 [3, R`A workflow in code form contains: <code>items = list(set(order.items))</code> and then a loop with one outside step per item. In tests everything works. In production, a replay fails now and then. Why?`, R`In which order does a set give its elements?`, R`The order of a set can differ between two processes (in Python, the hash of strings is different in every process unless it is fixed). So the replay asks for the steps in another order than the history has them, and the history does not fit. Repair: <code>sorted(set(order.items))</code>. The same trap: walking through a map in some languages, results of parallel calls in the order of their arrival, floating-point differences between machines. A replay test with recorded histories in the build finds such mistakes before the customers do.`],
 [3, R`A saga reserves a hotel, a flight and a car. The flight fails, and the hotel must be cancelled. The hotel’s system is down for 5 hours. What does your program do, what does the customer see, what does support see?`, R`Rule 3 of the saga.`, R`The state “cancelling: hotel” is stored with the time of the next try. Repeat with growing pauses for many hours, with the same name. A person gets it after, say, 24 hours or two hours before the free cancellation ends, whichever is earlier. This second limit is the one that costs money.<br>The customer sees at once: “The booking did not work, nothing will be charged. We are still cancelling the hotel for you.” Not “cancelled” as long as it is not.<br>Support sees a list of all sagas in “taking back”, sorted by deadline, with the last error. A weak answer blocks a thread for 5 hours or gives up after three tries.`],
 [4, R`Design a scheduler for 50 million rules of customers (“call this address at this time”), up to 200,000 due per second at full hours, lateness under 2 s at p99, no lost run. Give the data layout, the way of one run, the behaviour at midnight and after the failure of a whole machine group.`, R`Buckets by time, divided by hash, looking ahead.`, R`<b>Data.</b> Rules: divided by hash of the customer into, say, 1,024 parts. Runs of the near future: a table keyed by (part, minute bucket), sorted by second. A builder moves the runs of the next hour from the rules into the buckets, with the name (rule, planned time) as the key: repeating does no harm.<br><b>Way.</b> Each part has one owner at a time (lease with a token). The owner loads the bucket of the next minute 60 s before, puts it into a timing wheel, and at the second passes the runs to a queue in batches. Senders make the calls, with a time limit of some seconds and the name of the run in the header. Result back into the run table.<br><b>Numbers.</b> 200,000 per second, 1 s per call: 200,000 open calls, so senders with asynchronous network code, 10,000 calls per machine: 20 machines plus reserve. Per part: 195 runs per second. Rules that allow “around” are shifted by a fixed hash.<br><b>Failure.</b> A group dies: its leases end after 10 s, new owners load the buckets of the current and the last two minutes and send everything not marked as sent. Some calls happen twice: the name in the header protects the customer. So 2 s at p99 holds only if such failures concern under 1% of the runs in the period. Say it openly.<br><b>Fairness.</b> A customer with a million rules at 0:00 gets a limit per second, and slow addresses get their own lane, or they fill all open calls.<br><b>Weak answers</b> forget that the called address is the slowest part, promise “exactly once”, or ask one big table “what is due now?” 200,000 times per second.`],
 [4, R`Compare two ways to publish a podcast only after a manager’s “yes”, with a reminder after 2 days and cancellation after 10: (a) a state table with a sweeper, (b) durable execution. Write the core of both in some lines and name three situations in which each is better.`, R`What happens when the “yes” and the timer come in the same second?`, R`<b>(a)</b> Row: <code>(episode, state, wake_at, version)</code>. Yes: <code>UPDATE … SET state='publish' WHERE id=7 AND state IN ('waiting','reminded')</code>. Sweeper: rows with <code>wake_at &lt; now()</code>: from “waiting” to “reminded” (mail through the outbox, new wake_at), or to “cancelled”. If both come in the same second, the condition on the state lets only one win.<br><b>(b)</b> <code>r = wait_for("answer", days=2); if r is None: call(remind); r = wait_for("answer", days=8); if r == "yes": call(publish) else: call(cancel)</code>. The engine orders signal and timer in the history, so exactly one branch is taken.<br><b>(a) is better</b> with few states, when support works with SQL, when the team already has the database and nothing else, and when the states are themselves part of the business language.<br><b>(b) is better</b> with many steps between the waits, with loops and parallel branches, and with several kinds of processes that would all need their own sweeper.<br>In both you need: names for “remind” and “publish”, a version in the state, and a list of what is waiting. A strong answer mentions the race and shows who decides it.`]
]});
}
