{
COURSE.push({ id: 'c3', num: '3', title: 'How far behind?', blurb: 'A line in front of the workers is normal. When is it dangerous, how long until it is gone, and what really makes it shorter?', lessons: [

{ id: 'l1', lv: 1, title: 'Depth says little, age says much', goal: 'Read the state of a queue from the age of its oldest job, and see the blind spots of that number.', b: [
 ['p', R`A bridge takes money from cars. A camera photographs every number plate, a queue holds the photos, and workers read the plates. The screen in the control room shows “600 photos waiting”. Is that bad? You cannot know. 600 photos can be six seconds of work or ten minutes of work.`],
 ['viz', 's08_age', 'Keep the depth at 600 and change only the speed of the workers. Then make the line short and slow.'],
 ['rule', 'Two numbers with a unit of time', R`<b>Age of the oldest waiting job:</b> how late are we <b>now</b>? It needs no calculation.<br><b>Depth ÷ jobs finished per second:</b> how long will a <b>new</b> job wait (first in, first out)? It looks ahead.<br><br>Both are in seconds, and customers feel seconds. Set alarms on these, not on the depth.`],
 ['ex', 'Three evenings, one rule', R`The promise: every plate is read within 60 s.`, [
   R`Rush hour. 600 waiting, 100 finished per second: $600 / 100 = 6$ s. Relax.`,
   R`Night. 600 waiting, 1 finished per second: $600 / 1 = 600$ s, 10 minutes. Broken promise.`,
   R`Sunday. 3 waiting, the oldest is 5 hours old. The depth looks perfect, but something is stuck. Perhaps a broken photo, perhaps no worker is running.`,
   R`An alarm at “depth over 500” would ring on the first evening and be silent on the third ✓`]],
 ['h', 'Where the age is blind'],
 ['p', R`<b>Nothing arrives.</b> If the camera is broken, the queue is empty and the age is zero. The picture is the same as on a perfect day. So also watch how many jobs <b>arrive</b>, and compare with the same hour last week.<br>
<b>One stuck job hides everybody else.</b> A single broken photo makes the oldest age grow for hours, while all others are quick. Show the age at which 50% and 99% of the jobs were started as well.<br>
<b>The queue may not tell the truth.</b> SQS standard queues, for example, leave out of the age metric what has already been received three times or more. A poison message is then invisible in exactly this number. Read what your metric really counts.<br>
<b>Lines inside lines.</b> With priorities or fair turns, the overall age mixes everything. Measure per class.`],
 ['trap', R`An alarm with a fixed depth, such as “more than 10,000”. It was right on the day it was chosen. A year later you have ten times more cars and ten times more workers, and it rings every morning. After a week nobody looks at it any more. A limit in seconds comes from the promise to the customer, and it stays right when you grow.`],
 ['ck', { k: 'num', q: R`4,500 photos are waiting. The workers finish 25 per second, first in, first out. How many minutes will a photo that arrives now wait?`, a: 3, l: 'minutes', hint: R`Depth divided by speed, then change the unit.`, sol: R`$4500 / 25 = 180$ s = 3 minutes.`, miss: [[180, R`That is seconds.`]] }],
 ['ck', { k: 'choice', q: R`Depth 0, age of the oldest job 0 s, no errors, workers idle. It is Monday, 8 o’clock, normally the busiest hour. What is the best reading?`, o: [
   [R`Everything is excellent. The workers are faster than the traffic today`, false, R`They would be faster and still have something to do.`],
   [R`Probably nothing arrives. Look at the producers and compare with last Monday`, true, R`An empty queue proves only that nothing is in it.`],
   [R`There are too many workers. Remove half of them to save money`, false, R`Perhaps later. First find out why the busiest hour is empty.`],
   [R`The metric is broken, because age and depth can never both be zero`, false, R`They always are zero together when the queue is empty.`]],
   hint: R`Which number is missing on the screen?`, sol: R`Put “arrived per minute” next to the age. A healthy system shows both.` }]
]},

{ id: 'l2', lv: 2, title: 'Three places to be late', goal: 'Split the delay of an entry into its parts, and measure each one from a clock you can trust.', b: [
 ['p', R`A driver complains: “I crossed the bridge at 12:00, and my app showed it at 12:01.” The team looks at its screen: lag 5 seconds, all green. Both are right. They measure different things.`],
 ['viz', 's08_lags', 'Move the three sliders. Which part does a normal “queue lag” screen show?'],
 ['rule', 'Three delays, one sum', R`<b>Before the queue:</b> from the event until it is stored (slow network, a phone without a connection, an outbox relay that sleeps).<br><b>In the queue:</b> from “stored” until a worker begins.<br><b>In the worker:</b> from “begins” until the effect is visible.<br><br>The customer feels the <b>sum</b>. So give every message two times from the start: when it <b>happened</b> and when it was <b>stored</b>.`],
 ['ex', 'One photo', R`Taken 12:00:00. Stored 12:00:22. A worker begins 12:00:27. The app shows it 12:01:06.`, [
   R`Before the queue: 22 s. The camera sends its photos in bundles.`,
   R`In the queue: 5 s. This is the green number.`,
   R`In the worker: 39 s. The reading takes 1 s. The rest is a slow call to the billing service.`,
   R`Check: $22 + 5 + 39 = 66$ s ✓ More workers would shorten only the 5.`]],
 ['p', R`<b>Lag in entries or in seconds?</b> In a stream (a log), each reader has a bookmark. The lag in entries is <i>end of the log − bookmark</i>. That is easy to measure and hard to read: is 80,000 much? Better: the time that has passed since the <b>first unread</b> entry was stored. This works also when nothing new arrives, and when the traffic changes during the day.`],
 ['p', R`<b>Who measures?</b> Many programs report their own lag. A dead program reports nothing, and the screen draws the last value as a flat line for hours. Let somebody <b>else</b> measure: a small separate program that asks the queue for its end and all bookmarks. And treat “no value for two minutes” as an alarm, not as a gap.`],
 ['p', R`<b>A saw on the screen.</b> A reader that fetches 500 entries, works through them and then moves its bookmark will show a lag between 0 and 500 all day, although it is never late. Look at the lower edge of the saw. If the low points rise, you are really falling behind.`],
 ['trap', R`Different clocks. “Happened” was written by the camera, “stored” by the server. If the camera’s clock is 40 s fast, the first delay becomes negative. Use such differences for trends, show negative values as an alarm for the clock, and never let a payment depend on them (Workbook 06, clocks).`],
 ['ck', { k: 'num', q: R`A photo is taken at 09:15:10, stored at 09:15:14, a worker begins at 09:16:02, and the result is visible at 09:16:05. How many seconds did it spend in the queue?`, a: 48, l: 's', hint: R`From stored until a worker begins.`, sol: R`09:15:14 to 09:16:02 is 48 s. Before it 4 s, after it 3 s, together 55 s.`, miss: [[55, R`That is the whole way from the camera to the app.`], [51, R`This includes the work itself.`]] }],
 ['ck', { k: 'choice', q: R`Since 03:10 the lag of a reader is drawn as a perfectly straight line at 2.0 s. Customers complain at 07:00. What is the most likely reason?`, o: [
   [R`The reader died at 03:10, and the screen repeats its last value`, true, R`Real lag is never perfectly straight. Measure from outside, and make missing values loud.`],
   [R`The reader works so evenly that the lag no longer changes`, false, R`Traffic changes between 3 and 7 o’clock. A living reader would show it.`],
   [R`The queue has deleted its old entries, so the lag cannot grow`, false, R`Then the lag would jump, not stand still.`],
   [R`The customers measure with wrong clocks`, false, R`All of them, since 03:10?`]],
   hint: R`Who writes the number, and what happens when he is gone?`, sol: R`A metric that comes from the patient stops when the patient dies.` }]
]},

{ id: 'l3', lv: 2, title: 'Filling and emptying', goal: 'Compute how high a line grows, who waits longest, and when it is gone.', b: [
 ['p', R`From 7 to 9 o’clock, 120 cars per second cross all bridges of the company. The workers read 80 plates per second. After 9 o’clock 40 cars per second come. Is that a problem? It is a bathtub: more flows in than out, then more flows out than in. You can compute everything with subtraction and division.`],
 ['viz', 's08_tank', 'Find the smallest capacity with which nobody waits longer than 10 minutes. It is much smaller than the peak.'],
 ['rule', 'The arithmetic of a line', R`With arrivals $\lambda$ and capacity $\mu$ per second:<br><b>Growth</b> $= \lambda - \mu$, when $\lambda \gt \mu$.<br><b>Time to empty</b> a line of $B$ jobs: $\dfrac{B}{\mu - \lambda}$, with the arrivals <b>after</b> the peak.<br><b>Wait</b> of the job that arrives at the highest point: $\dfrac{B}{\mu}$.`],
 ['ex', 'The morning at the bridge', R`Peak 2 hours at 120, afterwards 40, workers 80 per second.`, [
   R`Growth: $120 - 80 = 40$ per second. After $2 \times 3600 = 7200$ s: $B = 288{,}000$ photos.`,
   R`The photo from 9:00 waits $288{,}000 / 80 = 3600$ s, one hour.`,
   R`Emptying: $288{,}000 / (80 - 40) = 7200$ s. The line is gone at 11:00.`,
   R`Note the two different divisors. New photos still arrive while you empty the line, so only the <b>spare</b> 40 per second shorten it. But a photo that is already in the line is passed at the full 80 ✓`]],
 ['p', R`<b>After a failure</b> the same formula gives a number that surprises everybody. The workers stand still for a time $D$ and then return with their normal strength. During the pause $\lambda D$ jobs collect, and the spare capacity is $\mu - \lambda$. With the load $\rho = \lambda / \mu$ (how busy the workers normally are): $$\text{time to catch up} = \frac{\lambda D}{\mu - \lambda} = D \cdot \frac{\rho}{1 - \rho}$$`],
 ['p', R`<table class="t"><thead><tr><th>Normally busy</th><th>Catching up after 1 hour of failure</th></tr></thead><tbody><tr><td>50%</td><td>1 hour</td></tr><tr><td>80%</td><td>4 hours</td></tr><tr><td>90%</td><td>9 hours</td></tr><tr><td>95%</td><td>19 hours</td></tr></tbody></table>
A service that is “well used” at 95% needs most of a day to forget one bad hour. The spare capacity is not waste. It is the speed of your recovery.`],
 ['p', R`<b>Is there room for the line?</b> 288,000 photos of 2 MB are 576 GB. No queue likes that. Store the photo in an object store (Workbook 02) and put only its address into the queue: 200 bytes each, 58 MB in total. And check how long the queue keeps its entries. If it deletes after 4 hours and your catching up takes 19, you lose data while everybody works hard.`],
 ['trap', R`Planning with the average of the day. 120 per second for 2 hours and 40 for the rest is 47 on average. With a capacity of 50 per second “everything fits”, and the line of the morning is still there in the evening. Capacity is chosen from the peak <b>and</b> the promised waiting time.`],
 ['ck', { k: 'num', q: R`A service receives 60 jobs per second and can do 75. It stands still for 30 minutes. How many minutes after the restart is the line empty?`, a: 120, l: 'minutes', hint: R`$D \cdot \rho/(1-\rho)$ or first the number of jobs.`, sol: R`$60 \times 1800 = 108{,}000$ jobs. Spare capacity 15 per second. $108{,}000 / 15 = 7200$ s = 120 minutes. Check: $\rho = 0.8$, factor 4.`, miss: [[24, R`You divided by the full 75. New jobs keep arriving.`]] }],
 ['ck', { k: 'choice', q: R`Two services had the same failure of one hour. A caught up in one hour, B needed nine. Both have healthy workers and equal traffic. What is the difference?`, o: [
   [R`B has a slower queue product, so the entries come out more slowly`, false, R`The queue is seldom the limit. Look at the spare capacity.`],
   [R`B normally runs at about 90%, A at about 50%, so B has far less spare capacity`, true, R`$0.9/0.1 = 9$ and $0.5/0.5 = 1$.`],
   [R`B lost more jobs during the failure, and had to repeat them afterwards`, false, R`Equal traffic and equal time: the same number of jobs waited.`],
   [R`B works oldest first, and A newest first`, false, R`The order changes who waits, not when the line is empty.`]],
   hint: R`Use the formula with 1 and with 9.`, sol: R`Solve $\rho/(1-\rho) = 9$: $\rho = 0.9$.` }]
]},

{ id: 'l4', lv: 3, title: 'A line at 80%, although nobody is overloaded', goal: 'Explain how varying job lengths create waiting, and why separate lines for short and long jobs help.', b: [
 ['p', R`The workers are busy 80% of the time. So 20% of their time is free, and there should be no line. But there is one, all day. The reason is not the average. It is the <b>variation</b>: jobs arrive in bunches, and some jobs are long. While a long one runs, a dozen short ones arrive behind it.`],
 ['viz', 's08_busy', 'Choose “95% short, 5% long” at 80%. Then compare with equal jobs. The average length is the same.'],
 ['rule', 'Waiting = busy × spread', R`For one worker and jobs that arrive at random moments (the Pollaczek–Khinchine formula):
$$W = \frac{\rho}{1 - \rho} \cdot \frac{1 + C^2}{2} \cdot S$$
$S$ is the average length of a job. $C^2$ measures the spread of the lengths: 0 if all are equal, 1 for “exponential” lengths, large if a few are very long.<br><br>The first factor grows without end when $\rho$ goes to 1. The second one is what nobody measures.`],
 ['ex', 'Same work, very different lines', R`Average length 1 s. 95% of the photos need 0.4 s. 5% are dirty plates and need 12.4 s. The worker is busy 80% of the time.`, [
   R`Average: $0.95 \times 0.4 + 0.05 \times 12.4 = 1.0$ s.`,
   R`Average of the squares: $0.95 \times 0.4^2 + 0.05 \times 12.4^2 = 7.84$. So $C^2 = 7.84 - 1 = 6.84$.`,
   R`Wait: $4 \times (1 + 6.84)/2 \times 1 \approx 15.7$ s.`,
   R`If all photos needed exactly 1 s: $4 \times 0.5 \times 1 = 2$ s. Eight times less, with the same amount of work.`,
   R`Check with a simulation (<code>python3 lab.py lines</code>): 14.8 s and 2.0 s ✓`]],
 ['p', R`<b>Cure 1: separate lines.</b> Ten workers, 8 photos per second, the same mixture. In one common line a short photo waits 0.77 s on average, and 1 of 100 waits more than 8 s. With four workers for the short ones and six for the long ones: 0.12 s, and 0.8 s for the slowest 1%. The long photos now wait 3.7 s in place of 0.75 s. That is fair: for a job of 12 s, it changes little. (Same script, part c.)`],
 ['p', R`<b>Cure 2: cut long jobs into pieces.</b> “Read the plates of a whole day” is a job of three hours that blocks a worker. A thousand small jobs do the same work and let others in between. It also helps with leases and restarts (Unit 2).<br><b>Cure 3: a limit per job.</b> After 20 s give up and send the photo to a slow line.<br><b>Cure 4: more spare capacity.</b> It always helps, and it is the most expensive one.`],
 ['p', R`How do you know that a job will be long, before you start it? Often from its size: bytes of the file, number of rows, the customer’s last jobs. If you guess wrong, the job reaches its time limit in the quick line and moves to the slow one. You then lose at most the time limit.`],
 ['trap', R`One big common pool is better than many small ones, says every textbook. That is true for <b>equal</b> jobs, because no worker is idle while another line is waiting. With very unequal jobs the short ones pay for it. Take few lines, two or three, and let the workers of an empty line help the other one, but keep some reserved for the short jobs.`],
 ['ck', { k: 'num', q: R`One worker, 90% busy, job lengths with $C^2 = 1$, average length 2 s. What does the formula give for the average wait in seconds?`, a: 18, l: 's', hint: R`First factor 9, second factor 1.`, sol: R`$\frac{0.9}{0.1} \cdot \frac{1+1}{2} \cdot 2 = 9 \times 1 \times 2 = 18$ s.` }],
 ['ck', { k: 'choice', q: R`A line forms every day although the workers are busy only 70% of the time. Nearly all jobs take 0.2 s, a few exports take 5 minutes. Which first step removes most of the waiting for the small jobs?`, o: [
   [R`Faster processors for all workers, because each job then becomes shorter`, false, R`Everything is scaled equally. The exports still block the small ones.`],
   [R`A line of its own for the exports, with a few workers`, true, R`The spread in the common line falls to almost nothing.`],
   [R`A larger memory for the queue, so that more jobs fit into it`, false, R`Then a longer line fits. Nobody waits less.`],
   [R`More precise measuring of the average length`, false, R`The average is known. It hides the problem.`]],
   hint: R`Which factor of the formula is large here?`, sol: R`At 70% the first factor is only 2.3. The spread is what hurts.` }]
]},

{ id: 'l5', lv: 3, title: 'Retries are work, too', goal: 'Compute the extra load from repeated attempts, and stop a line that feeds itself.', b: [
 ['p', R`The reading service for plates is a little slow today. Half of the calls run into their time limit. Every failed job tries again, up to three times. The team looks at the traffic: the number of cars is normal. The number of calls is not.`],
 ['viz', 's08_retry', 'Set 70% normal load and 3 tries. At which failure rate does the bar cross 100%?'],
 ['rule', 'What repeated attempts cost', R`If each attempt fails with probability $p$, and a job has at most $m$ tries, it needs on average
$$1 + p + p^2 + \dots + p^{m-1} = \frac{1 - p^m}{1 - p}$$
attempts. The load grows by this factor, exactly when the system is already weak.`],
 ['p', R`<table class="t"><thead><tr><th>Attempts that fail</th><th>at most 3 tries</th><th>at most 10 tries</th></tr></thead><tbody><tr><td>1%</td><td>×1.01</td><td>×1.01</td></tr><tr><td>10%</td><td>×1.11</td><td>×1.11</td></tr><tr><td>50%</td><td>×1.75</td><td>×2.00</td></tr><tr><td>90%</td><td>×2.71</td><td>×6.51</td></tr></tbody></table>
In good times, ten tries look exactly like three. The difference is only visible in the worst hour.`],
 ['ex', 'The trap closes', R`Normal load 70%. A short disturbance lets 50% of the attempts fail.`, [
   R`With 3 tries: $0.70 \times 1.75 = 1.225$. The service gets 122% of what it can do.`,
   R`It is now overloaded, so more calls reach their time limit. $p$ rises to 90%, the load to $0.70 \times 2.71 \approx 190\%$.`,
   R`The disturbance ends. But the load is still 190%, therefore $p$ stays high, therefore the load stays at 190%.`,
   R`The cause is gone, the failure remains. This is called a <b>metastable failure</b>. It ends only if somebody takes load away: stop the retries, let fewer jobs in ✓`]],
 ['rule', 'A budget for repetitions', R`Limit the retries of the <b>whole</b> group of workers, not only of each job: “repeated attempts may be at most 10% of all attempts”. In good times nobody notices the budget. In a bad hour the load grows by about 11%, and not by 171%.<br><br>A job that gets no permission to repeat now goes back into the line with a long pause. It is not lost. That is the advantage of a queue over a waiting person.`],
 ['p', R`<b>Layers multiply.</b> The library tries 3 times. The worker calls the library 3 times. The queue gives the job out 3 times. Together $3 \times 3 \times 3 = 27$ calls for one job. Decide on <b>one</b> layer that repeats, usually the outermost one that remembers its state: the queue. The inner ones fail quickly and say why.`],
 ['trap', R`Working on what nobody wants any more. In a long line, many jobs are older than their usefulness, and the workers are busy with results that will be thrown away. Write an expiry time into each job, and check it <b>before</b> the work begins. In an overload this frees exactly the capacity that you need.`],
 ['ck', { k: 'num', q: R`The HTTP library makes at most 4 attempts per call. The worker repeats a failed call, at most 2 attempts. The queue delivers a job at most 5 times. How many calls can one hopeless job cause?`, a: 40, l: 'calls', hint: R`Multiply the attempts of all layers.`, sol: R`$4 \times 2 \times 5 = 40$ calls.`, miss: [[11, R`The layers multiply. Each outer attempt starts all inner ones again.`]] }],
 ['ck', { k: 'choice', q: R`A short network fault has been over for ten minutes, but the service is still overloaded, with twice the normal calls. The number of new jobs is normal. What helps fastest?`, o: [
   [R`Restart all workers at once, so that they begin with a clean state`, false, R`The jobs are in the queue. The repeated load comes back immediately, now in one wave.`],
   [R`Reduce the repeated attempts sharply, and let them back slowly`, true, R`The load falls under the capacity, attempts succeed again, and the circle opens.`],
   [R`Raise the number of tries, because the network works again`, false, R`More tries mean more load. The network is no longer the problem.`],
   [R`Wait. A fault that is over cannot have an effect any more`, false, R`It feeds itself: overload, failure, repetition, overload.`]],
   hint: R`What keeps the load high now?`, sol: R`In a self-feeding overload you must take load away. The original cause is no longer interesting.` }]
]},

{ id: 'l6', lv: 3, title: 'Let the line choose the number of workers', goal: 'Write a scaling rule that uses arrivals and backlog, and knows that new workers need time.', b: [
 ['p', R`You want many workers at rush hour and few at night. A scaling rule asks every few seconds: how many do we need? A common first idea is the processor load. For queue workers it is a bad thermometer: they often wait for a network answer, and show 10% while thousands of jobs are waiting.`],
 ['viz', 's08_scale', 'Run it with “one more while there is a line”. Watch how late it comes and how long it stays. Then take the rule with arrivals and backlog.'],
 ['rule', 'Flow plus backlog', R`$$\text{workers} = \frac{\text{arrivals per second} + \dfrac{\text{jobs waiting}}{\text{seconds in which they should be gone}}}{\text{jobs per second per worker}}$$
The first part keeps up. The second part catches up. Round up, and set a minimum and a maximum.`],
 ['ex', 'One decision', R`300 photos arrive per second, 36,000 are waiting, they should be gone in 10 minutes. One worker does 10 per second.`, [
   R`Backlog per second: $36{,}000 / 600 = 60$.`,
   R`Workers: $(300 + 60) / 10 = 36$.`,
   R`After 10 minutes the backlog is 0, and the same formula says 30. It goes down by itself.`,
   R`Check: 36 workers do 360 per second, 300 arrive, 60 per second are caught up. $60 \times 600 = 36{,}000$ ✓`]],
 ['p', R`<table class="t"><thead><tr><th>Rule, one simulated morning</th><th>longest delay</th><th>over 1 minute for</th><th>worker minutes</th><th>changes</th></tr></thead><tbody>
<tr><td>always 20 workers</td><td>30.0 min</td><td>70 min</td><td>1,590</td><td>1</td></tr>
<tr><td>one more while there is a line</td><td>4.4 min</td><td>20 min</td><td>2,782</td><td>432</td></tr>
<tr><td>arrivals + backlog in 5 min</td><td>5.0 min</td><td>2 min</td><td>1,985</td><td>66</td></tr></tbody></table>
From <code>python3 lab.py scale</code>; a new worker needs 60 s to start, and the third rule adds a reserve of 20% for the arrivals. The second rule adds workers without knowing how many are already starting. It overshoots, and pays 40% more for a similar peak delay and a much longer time of lateness.`],
 ['p', R`<b>Four details that decide in practice.</b> (1) <b>Count the starting ones.</b> Workers that are on their way belong to the number. (2) <b>Up fast, down slowly.</b> Wait some minutes before you remove workers, or you switch them on and off. (3) <b>Down gently.</b> A worker that must go takes no new job, finishes or returns its jobs, and leaves. (4) <b>Zero is special.</b> With zero workers nobody measures the speed. Somebody outside must notice the first job, and it waits for the whole start.`],
 ['trap', R`Scaling on the age of the oldest job alone. The age reacts late: a wave must first grow old before you see it. And one poison job makes the age grow for ever, so the rule starts more and more workers for a job that none of them can do. Use the age for <b>alarms</b> and arrivals plus backlog for <b>scaling</b>, and always set a maximum.`],
 ['ck', { k: 'num', q: R`150 jobs arrive per second. 54,000 are waiting and should be gone in 15 minutes. One worker does 6 jobs per second. How many workers does the rule ask for?`, a: 35, l: 'workers', hint: R`15 minutes are 900 s.`, sol: R`$54{,}000 / 900 = 60$. $(150 + 60) / 6 = 35$.`, miss: [[25, R`That only keeps up. The backlog would stay.`]] }],
 ['ck', { k: 'choice', q: R`Queue workers wait most of their time for a slow partner. The team scales on processor load, target 60%. The line grows to one million, and the number of workers falls. Why?`, o: [
   [R`The scaling program is too slow to react to such a long line`, false, R`It reacted, in the wrong direction.`],
   [R`Waiting needs no processor, so the measured load is low`, true, R`The thermometer measures something that has nothing to do with the line.`],
   [R`A million jobs are too many to count, so the rule sees zero`, false, R`This rule never looks at the jobs.`],
   [R`The partner reduces the number of workers through its answers`, false, R`It has no influence on your scaling rule.`]],
   hint: R`What is the processor load of somebody who waits?`, sol: R`Scale on what you want to control: the time that jobs wait.` }]
]},

{ id: 'l7', lv: 3, title: 'More workers, no more work', goal: 'Find the narrow place behind the workers, and limit how many jobs press on it.', b: [
 ['p', R`20 workers read 100 plates per second. The team doubles them to 40, and gets 160. It doubles them again to 80, and gets 140. More hands, less work. The workers are not the narrow place any more. Behind them stands a database that saves the results, and all 80 are pushing at its door.`],
 ['viz', 's08_down', 'Raise the workers slowly. Find the number after which nothing gets better, and look at what happens to the time per job.'],
 ['rule', 'The narrow place decides', R`Work per second = the <b>smallest</b> of: workers × speed per worker, database, partner, network.<br><br>Behind the narrow place, more workers only make a second line, this time <b>inside</b> the database. This line is worse than the first one: it holds connections, memory and locks, and jobs run into their time limits.<br><br>The best place for waiting is the queue. Waiting there costs nothing.`],
 ['ex', 'How many workers does the database allow?', R`Each job makes 4 writes. The database can do 800 writes per second for this service. One worker does 5 jobs per second when nobody disturbs it.`, [
   R`Jobs per second at most: $800 / 4 = 200$.`,
   R`Workers for that: $200 / 5 = 40$.`,
   R`Take fewer, about 32, so that the database keeps 20% for surprises.`,
   R`Want more? Write 100 results in one transaction. Then the same database allows many more jobs. Batches move the limit, workers do not ✓`]],
 ['p', R`<b>Write the limit down as a limit.</b> If it is only the number of workers, the next scaling rule will destroy it. Use a common counter of permits: “at most 40 jobs may be in their database step at the same time”. Or let the limit find itself: a little more as long as answers are quick, half as many when they become slow. That is how TCP finds its speed (Workbook 05, congestion).`],
 ['p', R`<b>Little’s law</b> gives the same answer from another side: jobs in progress = jobs per second × time per job. If the partner allows 50 calls at once and each lasts 0.5 s, you can never do more than $50 / 0.5 = 100$ calls per second, however many workers you start.`],
 ['trap', R`A scaling rule in front of a narrow place. The database gets slow. Jobs take longer, the line grows, the rule starts more workers, the database gets slower still. The rule does what it was told, and turns a slow morning into an outage. The maximum in the scaling rule must come from the limit <b>behind</b> the workers.`],
 ['ck', { k: 'num', q: R`A partner allows 300 calls per minute. Each job makes 2 calls and takes 4 s in total. How many workers (one job at a time each) are enough to use the limit fully?`, a: 10, l: 'workers', hint: R`First jobs per second, then Little’s law.`, sol: R`$300 / 2 = 150$ jobs per minute $= 2.5$ per second. $2.5 \times 4 = 10$ jobs in progress.`, miss: [[20, R`Each job makes 2 calls, so the limit allows only 2.5 jobs per second.`]] }],
 ['ck', { k: 'choice', q: R`After doubling the workers, the number of finished jobs falls, and the time per job triples. Which sentence describes the best next step?`, o: [
   [R`Double again, because the line in the queue is still long`, false, R`You have just seen what doubling does.`],
   [R`Go back, and find the resource that all jobs are waiting for`, true, R`Fewer in parallel is faster now. Then batches, an index, or a cache move the limit.`],
   [R`Give every worker a longer time limit, so that the slow jobs can finish`, false, R`It hides the line in the database. Nothing becomes faster.`],
   [R`Replace the queue by a faster one, because the jobs arrive too slowly`, false, R`The line is long. Jobs arrive fast enough.`]],
   hint: R`Where are the jobs spending the additional time?`, sol: R`Time per job grows and output does not: the waiting has moved behind the workers.` }]
]},

{ id: 'l8', lv: 3, title: 'Measuring without fooling yourself', goal: 'State a freshness goal that also counts the jobs that never finished.', b: [
 ['p', R`The report of the month says: “99.9% of the photos were read within 60 seconds.” On the 14th, everything stood still for five hours. How can both be true? Because the program measures a job when it is <b>finished</b>. During the five hours nothing was finished, so nothing was measured. The dead do not answer questionnaires. This is <b>survivor bias</b>.`],
 ['viz', 's08_fresh', 'Workers stop at minute 20. Compare the two curves during the stop. One of them says that all is well.'],
 ['rule', 'Judge at the deadline, not at the finish', R`The promise: “99% of all photos are read within 60 s after they were stored.”<br><b>Below the line:</b> all jobs that were <b>stored</b> in a period.<br><b>Above the line:</b> those of them that were finished 60 s later.<br><br>A job that is still waiting when its 60 s are over counts as <b>bad at that moment</b>. Nobody has to wait for its end.`],
 ['ex', 'The same stop, counted twice', R`1,000 photos per minute. The workers stop from minute 20 to minute 30.`, [
   R`Counted at the finish: no photos in these ten minutes, so no bad value. The screen shows “no data” or, worse, the old 100%.`,
   R`Counted at the deadline: from minute 21 on, 1,000 photos per minute become overdue. At minute 22 the alarm rings.`,
   R`For the day: $10 \times 1000 = 10{,}000$ bad of $1{,}440{,}000$, if everybody else was in time. $0.69\%$ bad, $99.31\%$ good.`,
   R`Check against the goal: 99% allows 14.4 minutes of full stop per day. 10 of them are used up ✓`]],
 ['p', R`<b>A free check: Little’s law.</b> Over a long time, average number waiting = arrivals per second × average wait. It holds for every order of work. If your screen shows 900 waiting on average and 30 arrivals per second, the average wait <b>is</b> 30 s. If another screen says “average wait 2 s”, it does not count everybody. Usually the long and the lost ones are missing.`],
 ['p', R`<b>Send a test job.</b> Every minute, a small program puts a job of its own into the queue and measures when the result appears. It tests the whole way, also the parts that nobody has thought of. It is the only number that keeps its meaning at three o’clock in the morning, when no customer is there.`],
 ['trap', R`An average of percentages. Three regions report 99.9%, 99.9% and 60%. The average is 86.6%, but if the third region has 1% of the traffic, the real value is 99.5%, and if it has 90%, it is 64%. Collect the two <b>counts</b> (good, all) and divide once, at the very end.`],
 ['ck', { k: 'num', q: R`Jobs arrive evenly the whole day. For 36 minutes the workers stand still, and we count every job that was stored in this time as too late. All others are in time. What percentage of the day’s jobs is in time?`, a: 97.5, l: '%', hint: R`A day has 1,440 minutes.`, sol: R`$36 / 1440 = 2.5\%$ too late, so 97.5% in time.` }],
 ['ck', { k: 'choice', q: R`One screen shows on average 6,000 waiting jobs and 50 arrivals per second. Another one shows an average wait of 8 s, measured when jobs finish. What follows?`, o: [
   [R`Both are right, because they measure at different moments`, false, R`Over a long time, both must describe the same jobs.`],
   [R`The 8 s leave out the jobs that never finish. Really it is 120 s`, true, R`$6000 / 50 = 120$ s, by Little’s law.`],
   [R`The number of waiting jobs is too high, because it counts finished ones`, false, R`Possible as a bug, but the usual suspect is the measurement at the finish.`],
   [R`The arrivals are counted wrongly, because $50 \times 8$ must be 6,000`, false, R`It would be 400. Something is missing, but do not trust the wait first.`]],
   hint: R`$L = \lambda W$`, sol: R`Somewhere 5,600 jobs are waiting that never appear in the second statistic. Look into the dead-letter queue and at the oldest entries.` }]
]},

{ id: 'l9', lv: 4, title: 'A mountain of work', goal: 'Decide what to do first, last and never when millions of jobs are waiting.', b: [
 ['p', R`The network was down for a while. Now two million photos are waiting. 300 new ones come per second, and the workers do 500. Working hard is not a plan. In what <b>order</b> do you work? The order does not change when you are finished. It changes who suffers.`],
 ['viz', 's08_mountain', 'Compare the three orders. When is the mountain gone? How long does a photo wait that is taken now?'],
 ['p', R`<table class="t"><thead><tr><th>Order</th><th>a new photo waits</th><th>the mountain is gone after</th></tr></thead><tbody>
<tr><td>oldest first</td><td>67 min at the beginning, slowly less</td><td>2.8 h</td></tr>
<tr><td>newest first</td><td>nothing</td><td>2.8 h</td></tr>
<tr><td>two lanes: new ones, and the mountain with what is left</td><td>nothing</td><td>2.8 h</td></tr></tbody></table>`],
 ['ex', 'Where the numbers come from', R`2,000,000 waiting, 300 arrive, 500 are done per second.`, [
   R`Spare capacity: $500 - 300 = 200$ per second. $2{,}000{,}000 / 200 = 10{,}000$ s $\approx 2.8$ h. The order does not appear in this formula.`,
   R`Oldest first: a new photo stands behind everybody: $2{,}000{,}000 / 500 = 4000$ s $\approx 67$ min. So for almost three hours every driver sees old data.`,
   R`New ones first: 300 of the 500 places go to live photos, which are done at once. The mountain gets 200.`,
   R`Check: $200 \times 10{,}000 = 2{,}000{,}000$ ✓ Only the old ones notice the accident.`]],
 ['rule', 'Triage: four questions', R`<b>1. What is worthless now?</b> Throw it away, count it, and tell somebody.<br><b>2. What replaces what?</b> Of 50 “position of truck 9”, only the last one matters. Keep one per key.<br><b>3. What is needed now?</b> Its own lane, with enough workers.<br><b>4. What must be done some time?</b> The other lane, with a fixed share, so that it cannot starve.`],
 ['p', R`In our case, the same photo has two uses. The <b>police</b> look for stolen cars: after ten minutes, a sighting is of little value. The <b>bill</b> needs every photo, but tomorrow is early enough. So the mountain skips the police check completely and goes only through the billing step. That halves the work. This is a decision about the business, not about technology. Ask for it <b>before</b> the accident, and write it down.`],
 ['p', R`“Newest first” in one common line sounds elegant, and it is dangerous as a permanent rule. As soon as the workers are overloaded for a long time, the oldest jobs are <b>never</b> done, and nobody sees it, because the fresh ones look good. Facebook described a rule that works oldest first in normal times and changes to newest first only while a line exists. That fits requests of waiting people, who go away after some seconds. For jobs that must all be done, two lanes are clearer.`],
 ['trap', R`Borrowing 1,000 machines and “pressing it through”. First ask the database, the partner and the mail provider behind the workers (lesson 7). Then think of the receivers: two million delayed messages “your photo is ready” within ten minutes are a second accident. Drain a mountain at a rate that everybody downstream has agreed to.`],
 ['ck', { k: 'num', q: R`1,200,000 jobs are waiting. 25% are worthless by now and can be thrown away at almost no cost. 150 new jobs per second arrive, the workers do 400. How many minutes until the line is empty?`, a: 60, l: 'minutes', hint: R`What remains, and which capacity is spare?`, sol: R`$1{,}200{,}000 \times 0.75 = 900{,}000$. $400 - 150 = 250$ per second. $900{,}000 / 250 = 3600$ s = 60 minutes.`, miss: [[80, R`You did not throw anything away.`], [37.5, R`You forgot that new jobs keep arriving.`]] }],
 ['ck', { k: 'choice', q: R`Which statement about the order of work with a fixed number of workers and no jobs thrown away is right?`, o: [
   [R`Newest first empties the line sooner than oldest first`, false, R`Each job costs the same in every order.`],
   [R`In every order, the line is empty at the same time`, true, R`As long as the workers are never idle and jobs keep their length.`],
   [R`Oldest first empties the line sooner, because no job grows old`, false, R`Age does not make a job shorter or longer.`],
   [R`Two lanes take longer, because each lane has fewer workers`, false, R`Not if a lane without work helps the other one.`]],
   hint: R`Does the order appear in $B/(\mu - \lambda)$?`, sol: R`You cannot choose <b>when</b> it is over. You can choose <b>who</b> pays.` }]
]}

],
practice: [
 [1, R`A manager wants one single number on the wall that shows whether the queue is healthy. Which one do you choose, and what do you write underneath?`, R`Seconds, not pieces.`, R`“Age of the oldest waiting job: 4 s (promise: 60 s)”. Underneath, smaller: jobs arrived in the last minute, and the same hour last week. With the first number alone, an empty queue because of a broken producer looks perfect.`],
 [1, R`Arrivals 90 per second, capacity 120 per second, 108,000 jobs waiting. When is the line empty, and how long does the last of the waiting jobs wait (oldest first)?`, R`Two different divisors.`, R`Empty: $108{,}000 / (120 - 90) = 3600$ s, one hour. The last of the waiting ones: $108{,}000 / 120 = 900$ s, 15 minutes. After 15 minutes the old jobs are done, but in the meantime $900 \times 90 = 81{,}000$ new ones have arrived.`],
 [2, R`Why is “no lag value for five minutes” a worse sign than “lag 10 minutes”?`, R`Who reports?`, R`A lag of 10 minutes means that the measuring works and the reader is probably alive but slow. No value means that you know nothing: the reader, the measuring program or the whole queue may be dead. So missing data must raise an alarm of its own. The best rule names it: “no value for two minutes = page somebody”.`],
 [2, R`A stream gets 10,000 entries per second in the day and 200 at night. The alarm is “more than 100,000 entries behind”. Compute what this means in seconds, by day and by night, and replace it.`, R`Divide by the rate at which they arrived.`, R`By day: 100,000 entries are 10 s of traffic. By night: 500 s, more than 8 minutes. The same alarm is nervous by day and asleep at night. Replace it by “the first unread entry was stored more than 60 s ago”. This is one lookup per partition and needs no rate at all.`],
 [2, R`Your workers are at 95% all day, and the finance team is proud of it. Write three sentences that convince them to pay for more.`, R`Catch-up time, waiting time, one accident.`, R`“At 95%, one hour of failure takes 19 hours to catch up. At 80% it takes 4.” “At 95%, a job waits about 19 job lengths behind others, even on a good day; at 80% about 4” (one worker, lengths with $C^2=1$; with many workers it is less, but the steep rise is the same). “The additional machines cost X per month, and one lost day of deliveries costs Y.” Numbers for X and Y must come from you. Without them it is only an opinion.`],
 [3, R`The scaling rule is $(\text{arrivals} + \text{backlog}/300)/\text{speed}$. In a test it swings: 20, 60, 15, 55 workers. New workers need 3 minutes to start. Explain the swinging and repair it.`, R`What does the rule not know?`, R`The rule asks every 10 s. During the 3 minutes of the start, the backlog grows, and the rule orders more, because it does not count the ones on their way. Then all arrive, the backlog falls at once, and it sends them home.<br>Repairs: count starting workers as present; choose the catch-up time clearly longer than the start time (900 s in place of 300); up at once, but down only when the lower value has held for 5 to 10 minutes; use a smoothed speed per worker measured on busy workers only. If rush hours are known, start the workers by the clock before them.`],
 [3, R`The time per job suddenly rises from 0.2 s to 2 s in all workers, the arrivals are normal. Give an order for the search.`, R`Which common thing changed?`, R`All workers at once means a common cause behind them. (1) Which step of the job got longer? A trace of ten jobs answers it. (2) If it is a database call: locks, a changed plan, an old transaction, too many connections. (3) If it is a partner: is the limit reached, does he answer more slowly? (4) Was a version installed, were workers added? (5) If the workers compute: other programs on the same machines.<br>First aid: reduce the parallel jobs. If the time per job then <b>falls</b>, you have found an overload behind the workers.`],
 [3, R`A team reports the 99th percentile of the waiting time per worker, and then averages these numbers over 50 workers. Why is this wrong, and what is right?`, R`Which jobs belong to the slowest 1%?`, R`The slowest 1% of all jobs may all have been on two workers. An average over 50 values of p99 hides them, and no calculation can bring the true p99 back from the single ones. Right: every worker counts its jobs in fixed classes of time (under 1 s, 2 s, 5 s, …). Counts can be added. From the sum you read the percentile of all jobs. For a promise with a limit, two counts are enough: in time, and all (Workbook 14 goes deeper).`],
 [4, R`A video company has three kinds of jobs in one line: thumbnail (0.5 s, customers wait), translation (90 s, wanted within 10 minutes), archive (30 min, any time tonight). Load: 40 per second, 1 per second and 60 per hour. Design lanes, number of workers and the rules for helping each other. What happens when 30% of the workers disappear?`, R`Compute the busy workers per kind first.`, R`<b>Busy workers:</b> thumbnails $40 \times 0.5 = 20$; translations $1 \times 90 = 90$; archive $60/3600 \times 1800 = 30$. Together 140.<br><b>Workers:</b> with about 75% load: 187, take 190.<br><b>Reserved:</b> 28 only for thumbnails (71% busy; with so many in parallel, the wait is short). 110 for translations, which take thumbnails if that lane has a line older than 2 s. The other 52 do archive jobs, but the archive must be cut into pieces of about 1 minute, or it would block a worker for half an hour. Priority there: translation, then archive, with at least 10 workers guaranteed for the archive, so that it does not starve.<br><b>30% gone:</b> 133 remain for 140. Something must lose. By rule the archive: at night there is time. Thumbnails keep their 28, translations 95, archive 10. The archive collects 20 workers’ worth of work and needs the night to catch up. Show its age, with an alarm at “would not be finished by 6 o’clock”.<br>A weak answer gives numbers of workers without the busy ones, or leaves 30-minute jobs in a lane that others may need.`],
 [4, R`“We have a queue, so an overload cannot hurt us.” Attack this sentence with at least four different accidents, and say what to build against each.`, R`A queue turns overload into waiting. When is waiting harm?`, R`<b>1. Waiting beyond usefulness:</b> all workers do jobs that nobody wants any more, so no job is useful although everybody is busy. Expiry times, checked before the work.<br><b>2. The line has an end:</b> disk full or retention over, and data is lost silently. Alarm on “time until the limit”, and a decided behaviour: refuse at the entrance.<br><b>3. Self-feeding load:</b> late jobs make customers click again, time limits create retries. Same name for the same wish, retry budget.<br><b>4. Long recovery:</b> at 90% normal load, one hour costs nine. Spare capacity, or lanes.<br><b>5. The mountain falls on others:</b> when the workers return, the database and the partners get the full rate. Limit the parallel jobs, start slowly.<br><b>6. Invisible failure:</b> the entrance answers “accepted” while nothing is done. Measure at the deadline, and close the entrance (or say honestly “it will take two hours”) when the promise cannot be kept.<br>The kernel: a queue moves short overload in time. Against permanent overload, only more capacity or less work helps. A strong answer names the moment when the entrance must say no.`]
]});
}
