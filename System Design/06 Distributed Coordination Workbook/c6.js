{
COURSE.push({ id: 'c6', num: '6', title: 'Leaders, locks and leases', blurb: 'Give one program the right to act, take it away safely, and move changes across several databases. The number that travels with the right is what saves you.', lessons: [

{ id: 'l1', lv: 1, title: 'Do you need a lock at all?', goal: 'Try the three cheap answers before you build a distributed lock.', b: [
 ['p', R`Eight copies of a program run in a data centre. Somebody says: “Two of them may do the same thing at the same time. We need a distributed lock.” Stop here for a moment. In most cases one of three cheaper answers is better.`],
 ['rule', 'Ask in this order', R`<b>1. Is doing it twice harmful?</b> If not, let it happen. Name the action so that a repeat is recognised.<br><b>2. Is the decision one small step in one place?</b> Then let the place decide: a conditional update, a unique constraint, a transaction. The database row <i>is</i> the lock.<br><b>3. Can one fixed owner do it?</b> One worker per queue, one partition per customer. Then nobody else is there to fight with.<br><b>4.</b> Only if one owner is needed <b>for a longer time</b>, and the owner may change: a lock with an end time.`],
 ['viz', 's06_need', 'Sort by one question: what exactly goes wrong if two machines do it at once?'],
 ['ex', '500 people, the last 10 seats', R`500 requests for one boat trip arrive in the same second. A team wants to protect the seat count with a lock in Redis.`, [
  R`With the lock: take it (1 ms), read (1 ms), write (1 ms), release (1 ms). One after the other: 500 × 4 ms = 2 s. The last person waits 2 s, and a crash inside blocks all until the lock ends.`,
  R`With one atomic update: <code>UPDATE trips SET free = free - 1 WHERE id = 7 AND free &gt; 0</code>. The row is locked by the database for about 1 ms: 0.5 s for all.`,
  R`With a queue and one worker that takes 100 requests at once: 5 transactions, some tens of milliseconds.`,
  R`Check the promise: 10 rows changed, 490 answers “sold out”, never 11 ✓. No new system, no end time to choose, no lost lock.`]],
 ['an', R`A bakery with one shop assistant needs no rule for who may take the last roll. The assistant hands it to somebody. The “lock” is the person behind the counter.`],
 ['p', R`Distinguish two reasons for a lock. For <b>efficiency</b>: two workers would only waste time. That was the lock around loading a cache entry in Workbook 05: a second loader does the same work again, and nothing breaks. A simple lock that sometimes fails is fine. For <b>correctness</b>: two workers would destroy something. Then a lock alone is <b>never</b> enough. The next three lessons show why.`],
 ['trap', R`A lock around something that is already atomic. It adds a second place that can fail, and hides the simple truth that the database could have decided alone. Ask in each review: “What would break without this lock?” If nobody can say it in one sentence, remove it.`],
 ['ck', { k: 'choice', q: R`Every night one of 8 program copies must send the daily report by mail to 3 managers. Sending it twice is embarrassing, but no more. What is the most sensible solution?`, o: [
  [R`A consensus group of 5 machines that elects the sender`, false, R`A lot of machinery for a small embarrassment.`],
  [R`A row (report, date) with a unique key. The copy that manages to insert it sends the mail`, true, R`One atomic step in a database that you already have. In the worst case (crash after the insert) a report is missing, and an alarm on “inserted but not sent” finds it.`],
  [R`All 8 copies send it, and the managers delete seven`, false, R`Every day eight mails: this harm is certain.`],
  [R`A lock in every copy’s memory`, false, R`It protects only against threads in the same copy.`]],
  hint: R`Which of the four questions gives a yes first?`, sol: R`The unique key decides who sends. Choose consciously between “perhaps never” and “perhaps twice”, because a mail cannot be part of the transaction (lesson 5).` }],
 ['ck', { k: 'choice', q: R`For which task does a lock that fails once in 10,000 times do <b>no</b> damage?`, o: [
  [R`Assigning seat numbers`, false, R`Two people with one seat: correctness.`],
  [R`Avoiding that two copies compute the same expensive statistic`, true, R`Then it is computed twice. Efficiency only.`],
  [R`Writing entries to an account book`, false, R`A lost or doubled entry is damage.`],
  [R`Moving a robot arm`, false, R`Two programs that move it at once may break it.`]],
  hint: R`Efficiency or correctness?`, sol: R`This is also the honest place for a simple Redis lock: cheap, fast, and right nearly always.` }]
]},

{ id: 'l2', lv: 2, title: 'A lock with an end time', goal: 'Build a lease lock correctly: take, renew, release, and compute how long a crash blocks it.', b: [
 ['p', R`A normal lock has a problem when its owner dies: it stays closed for ever. So a distributed lock is always a <b>lease</b>: “yours for 30 seconds, unless you renew it”. If the owner is silent, the right ends by itself.`],
 ['viz', 's06_lease', 'First let the holder crash. How long does nobody work? Then let it freeze for 45 s. What is red?'],
 ['p', R`Four rules make a lease lock correct. In Redis they look like this:`],
 ['p', R`<pre class="code"><code># 1. take it: one atomic step, with an end time
SET lock:tour-9 a81f NX PX 30000

# 2. renew it, only if it is still mine (script)
if get(lock) == "a81f" then pexpire(lock, 30000)

# 3. give it back, only if it is still mine (script)
if get(lock) == "a81f" then del(lock)</code></pre>`],
 ['rule', 'Four rules', R`<b>1. Take and end time in one step.</b> If the program dies between “take” and “set end time”, the lock stays for ever.<br><b>2. A random name for each owner.</b> Otherwise you delete the lock of your successor when you are late.<br><b>3. Compare and delete in one step.</b> Between a separate read and a delete the owner can change.<br><b>4. Renew after about a third of the lease,</b> and stop working when renewing fails.`],
 ['ex', 'Why rule 2 is needed', R`Lease 30 s. Worker A holds the lock and needs 35 s. It releases with a plain <code>DEL</code>.`, [
  R`At 30 s the lease of A ends. At 31 s B takes the lock.`,
  R`At 35 s A finishes and deletes “the lock”. It deletes the lock of B.`,
  R`At 36 s C takes the lock. Now B and C work at the same time, and both did everything right.`,
  R`With the name: A compares “a81f” with the value of B, and does nothing ✓`,
  R`Check: A worked from 30 to 35 s without a right, together with B. The name repaired the release, not this overlap. For that we need the next lesson.`]],
 ['p', R`How long should a lease be? Short means a quick change after a crash. But each short pause then costs the lock. Typical is 10 to 60 seconds, clearly longer than normal pauses, renewed three times per lease. And the holder counts its own time from <b>before</b> it sent the request, with a monotonic clock.`],
 ['trap', R`A lease on a single Redis with a replica. The lock is copied asynchronously (unit 2). The primary dies before the copy, the replica takes over, and gives the same lock to somebody else. For efficiency acceptable. For correctness use a store that confirms by majority, and the number from the next lesson.`],
 ['ck', { k: 'vec', q: R`Lease 24 s, renewed every 8 s. The holder crashes at a random moment. What are the shortest and the longest time until the lock is free?`, a: [16, 24], l: ['shortest (s)', 'longest (s)'], hint: R`Crash just before the next renewal, and just after one.`, sol: R`Just before the next renewal 8 s of the lease have passed: 16 s remain. Just after a renewal: 24 s. The same calculation as with heartbeats in unit 1.`, miss: [[[0, 24], R`It would be free at once only if the holder had not renewed for 24 s.`]] }],
 ['ck', { k: 'choice', q: R`Which release is correct?`, o: [
  [R`<code>DEL lock</code> at the end of the work`, false, R`It can delete the lock of the next owner.`],
  [R`<code>GET lock</code>; if it is my name, <code>DEL lock</code>, as two commands`, false, R`Between the two commands the lease can end and a new owner can come.`],
  [R`A script on the server that compares the name and deletes in one step`, true, R`Nothing can come in between.`],
  [R`No release, always wait for the end time`, false, R`Correct, but everybody waits up to 30 s after each piece of work.`]],
  hint: R`Where can the owner change?`, sol: R`Compare-and-delete is the same idea as every conditional update: the check must stand at the place and moment of the change.` }]
]},

{ id: 'l3', lv: 2, title: 'The worker that slept too long', goal: 'Show why no lease can prevent two owners, and how a growing number repairs it.', b: [
 ['p', R`Worker A has the lock for 30 seconds. It checks: “Is the lock still mine? Yes.” In the next microsecond its machine freezes for 50 seconds. When it wakes up, the next line of the program is “write the new heating plan”. It writes. In the meantime worker B got the lock and wrote its own plan.`],
 ['viz', 's06_pause', 'In the first scene, try to repair it with one more check by worker A. Where can the freeze move to?'],
 ['p', R`Everybody did what they should. The lock service gave the lock to one after the other. A checked. It does not help to check more often: the freeze can always sit <b>between the last check and the write</b>. It can also be the network: the write left in time, and spent 50 seconds in a buffer.`],
 ['rule', 'Fencing token', R`The lock service gives a <b>number</b> with each grant, larger than all earlier ones. The owner sends it along with every action. The <b>receiver</b> remembers the largest number it has seen, and <b>refuses smaller ones</b>.<br><br>So a late owner is not stopped in time. It is <b>recognised</b> when its action arrives. No clock is involved.`],
 ['an', R`Changing of the guard. The old commander may still shout orders from far away, because he has not heard that he was replaced. Each order carries a number of office. The soldiers follow number 8 and ignore number 7, however loud it is.`],
 ['p', R`You have met this number several times already. In Raft it is the term (unit 5). For the sluice gate in unit 1 it was the order number. In the job table of Workbook 03 it is the number of attempts: a late worker writes “done” only <code>WHERE attempts = 3</code>. Kafka calls it an epoch. It is always the same idea: <b>power has a version</b>.`],
 ['p', R`Where do you get it? From the store that gives the lock, if it has a counter that is agreed and never goes back: the revision in etcd, the number of a sequence node or the transaction number in ZooKeeper, or a column that you count up in the same transaction as the claim.`],
 ['trap', R`Using the time as the token: “the later time stamp wins”. A clock that runs fast gives an old owner the larger number. And a random name (rule 2 of the last lesson) is not a token: with “a81f” and “77c0” nobody can say which one is newer.`],
 ['ck', { k: 'choice', q: R`A worker checks its lease one millisecond before each write. The lease lasts 60 s, and pauses over 1 s are extremely rare. Can two owners write?`, o: [
  [R`No, one millisecond is too short for a new owner`, false, R`The pause can be exactly in this millisecond, and can last longer than what remains of the lease.`],
  [R`Yes, but only if the pause or delay between check and write is longer than the rest of the lease`, true, R`Rare. With thousands of workers and years of operation, rare means: it happens.`],
  [R`Yes, in about every second write`, false, R`It is very rare. That is what makes it so hard to find.`],
  [R`No, if the clocks are synchronized`, false, R`Clocks do not prevent pauses.`]],
  hint: R`How much time can pass between two lines of a program?`, sol: R`Checks make the window smaller. A token closes it.` }],
 ['ck', { k: 'num', q: R`A storage accepts only tokens that are at least as large as the largest one seen. Writes arrive with the tokens 5, 6, 5, 6, 8, 7, 8. How many are refused?`, a: 2, l: 'refused', hint: R`Keep the largest number so far.`, sol: R`5 ✓, 6 ✓, 5 ✗, 6 ✓ (equal), 8 ✓, 7 ✗, 8 ✓. Two are refused.`, miss: [[4, R`Equal numbers are accepted: one owner writes several times.`], [1, R`Both 5 (after 6) and 7 (after 8) are too old.`]] }]
]},

{ id: 'l4', lv: 3, title: 'What the storage must do', goal: 'Write the receiving side of fencing without the three usual holes.', b: [
 ['p', R`The token is worth nothing if nobody checks it. So the hard work lies with the <b>receiver</b>. It is little code, and there are three ways to get it wrong.`],
 ['viz', 's06_store', 'Before each step predict: accepted or refused? Why must an equal number be accepted?'],
 ['p', R`In a database this is a single command. If it changes no row, the caller has lost its right:`],
 ['p', R`<pre class="code"><code>UPDATE heating_plan
   SET body = 'winter', fence = 8
 WHERE school = 31
   AND fence &lt;= 8;     -- 0 rows changed: I am too late</code></pre>`],
 ['rule', 'Three holes', R`<b>1. Check and write apart.</b> First read the number, then write: between them a newer owner can write. Both must be one atomic step.<br><b>2. The number is forgotten.</b> It must be as durable as the data: same transaction, same backup.<br><b>3. The first action of the new owner comes too late.</b> The storage knows of number 8 only when 8 arrives. Until then it accepts 7.`],
 ['ex', 'Closing hole 3', R`B gets token 8, reads the plan (written with 7), and thinks for 5 s. During this time the late write of A with token 7 arrives and is accepted. Then B overwrites it with a result based on old data.`, [
  R`Is that wrong? If B replaces everything, no harm: the final state is B’s plan, as if A had written just before B. If B <b>changed something it had read</b>, A’s change is lost.`,
  R`Repair 1: B’s first action is a small write that only sets <code>fence = 8</code>. <i>Then</i> it reads. From now on 7 is refused.`,
  R`Repair 2: B remembers the version of the row it read, and writes only if the version is still the same. This finds every change in between, whoever made it.`,
  R`Check repair 1: could A’s write arrive between “set fence” and “read”? It would be refused ✓. Before “set fence”? Then B reads it ✓.`]],
 ['p', R`Which numbers may be compared? Only tokens from the <b>same counter</b> for the <b>same thing</b>. If two different locks protect parts of one file, their numbers say nothing about each other. And if the lock store is restored from yesterday’s backup, its counter may start again at a lower value. Then all new owners are refused, or worse, old numbers are used twice. After a restore, set the counter higher than every number that any storage has seen.`],
 ['p', R`Notice something pleasant. If the storage can check a version atomically, you often need <b>no lock at all</b> for correctness. The lock then only saves work: two workers do not both prepare a plan of which one is thrown away.`],
 ['trap', R`Protecting only the main table. The owner also deletes files, sends messages and updates a search index. Each of these receivers needs its own check, or must take its orders from the main table. Draw all arrows that leave the owner, and write “checked by …” on each.`],
 ['ck', { k: 'choice', q: R`Which SQL protects a job result against a late worker? The current worker has attempt number 3.`, o: [
  [R`<code>UPDATE jobs SET done = true WHERE id = 9</code>`, false, R`Anybody can write, also the worker of attempt 2.`],
  [R`<code>UPDATE jobs SET done = true WHERE id = 9 AND attempts = 3</code>`, true, R`When attempt 4 has begun, this changes no row, and the late worker knows it.`],
  [R`<code>SELECT attempts FROM jobs WHERE id = 9</code>, then compare in the program, then update`, false, R`Between the two commands attempt 4 can begin.`]],
  hint: R`Which option checks at the moment of writing?`, sol: R`The attempts column from Workbook 03 is a fencing token in a table you already have.` }],
 ['ck', { k: 'choice', q: R`A storage checks <code>token &gt; largest seen</code> (strictly larger). What happens?`, o: [
  [R`It is safer than “at least”`, false, R`It refuses correct work.`],
  [R`The second write of the same owner is refused`, true, R`One owner writes many times with one token. Equal must be allowed.`],
  [R`Late owners are accepted`, false, R`They have smaller numbers and are refused.`]],
  hint: R`How many writes does one owner make with one token?`, sol: R`If you want to protect against repeated writes of the <i>same</i> owner as well, add a counter per write: (token, step number), compared in this order.` }]
]},

{ id: 'l5', lv: 3, title: 'When nobody checks the number', goal: 'Handle receivers without a check: ID generators, mails, foreign APIs, and automatic clean-up.', b: [
 ['p', R`Fencing needs a receiver that compares. Many cannot: a mail server, a payment provider, a file store of another company. And sometimes the “receiver” is spread over the world, as with ID numbers. What then?`],
 ['h', 'Case 1: leased worker numbers'],
 ['p', R`Workbook 04 built 64-bit IDs from a time stamp, a <b>worker number</b> and a counter. Two machines with the same worker number can create the same ID. If the numbers are leased and a machine freezes, its number can be given away while it still has requests in memory. Who should check? Nobody sees all IDs.`],
 ['rule', 'Bind the right to the product', R`<b>Never create an ID whose time stamp lies outside your lease.</b><br><br>The machine writes the time <i>into</i> the ID. Before it hands out an ID, it checks: does this time stamp lie between the beginning and the end of my lease (minus a safety margin for clock errors)? The next owner of the number may start only after that end.<br><br>After a freeze the machine takes a new time stamp, sees that it lies outside, and stops. If it uses the old one, the ID is still unique, because the number was its own at that time.`],
 ['h', 'Case 2: actions in the outside world'],
 ['p', R`A mail cannot be called back, and the mail server knows no token. Options, from good to poor: (1) the receiver recognises repeats by a name you send along (payment providers do: an idempotency key). (2) One <b>checked</b> table takes the order, and one sender works it off, so that only this sender can produce repeats. (3) Write “I am about to send mail 77” first, and after a crash let a person or a query decide about open notes. (4) Accept that it rarely happens twice, and say so in the text (“if you have paid already, ignore this mail”).`],
 ['h', 'Case 3: the store can compare, if you ask it to'],
 ['p', R`More receivers can check than you think. Amazon S3 has <b>conditional writes</b>: since 2024 you can say “only if this object does not exist yet” and “only if it is still the version that I read”. The loser gets an error. That is enough to protect a file that several workers replace.`],
 ['h', 'Case 4: a check that was done too early'],
 ['viz', 's06_dns', 'In the first scene, at which step was the check correct, and at which step had it lost its value?'],
 ['p', R`This is a simplified form of what happened at Amazon’s DynamoDB in October 2025. One of the programs that keep the address table up to date was unusually slow. Its check “my plan is newer” was out of date when it wrote. It replaced a new plan with a very old one, and the clean-up of another program then deleted that old plan. The regional address of DynamoDB had no entries, and the automatic system could not repair the state by itself. Many other services depend on this address.`],
 ['trap', R`“We checked it before.” When you review a design, look for every pair <i>check … then act</i>, and ask how many minutes can lie between them. If the answer is “normally milliseconds”, you have found a hole.`],
 ['ck', { k: 'choice', q: R`A machine leases worker number 6 until 12:00:00. At 11:59:59 it takes a time stamp for an ID, freezes for 20 s, wakes up, and hands out the ID with the stamp 11:59:59. A new owner of number 6 started at 12:00:05. Is there a danger of a double ID?`, o: [
  [R`Yes, because the ID is handed out after the lease ended`, false, R`What counts is the time stamp inside the ID. In that second the number belonged to this machine alone.`],
  [R`No: IDs of the new owner carry stamps from 12:00:05 on, so they differ`, true, R`Stamp and worker number together are unique, as long as each machine uses only stamps from its own lease, and clock errors are inside the margin.`],
  [R`Yes, because the counter starts again`, false, R`The counter restarts for a new time stamp. The stamps differ.`]],
  hint: R`Which parts does the ID consist of, and who may use this combination?`, sol: R`The right was bound to the <b>content</b> of the ID and not to the moment of the action. That is why no receiver has to check.` }],
 ['ck', { k: 'choice', q: R`Several workers replace one configuration file in an object store that supports “write only if the version is still X”. Do they need a lock for correctness?`, o: [
  [R`Yes, because two of them can write at the same time`, false, R`The store accepts only one of two writes with the same expected version.`],
  [R`No. Read with version, change, write conditionally, and on failure start again`, true, R`The check stands at the place of the write.`],
  [R`Yes, because object stores are eventually consistent`, false, R`With this conditional write the store itself decides on the newest version. (S3 reads have been strongly consistent since 2020.)`]],
  hint: R`Which part would the lock add?`, sol: R`A lock could save wasted work if preparing the file takes long. For correctness the condition is enough.` }]
]},

{ id: 'l6', lv: 2, title: 'One leader for a job', goal: 'Set up leader election for a service, and list what the leader must do when it loses the role.', b: [
 ['p', R`Three copies of a program that plans delivery tours. Only one may plan. The others stand by. You do not write Raft for this. You use a store that already has consensus inside, and take a lease on the name “tour planner”. Whoever holds it is the leader.`],
 ['rule', 'The duties of a leader', R`1. <b>Renew</b> the lease in good time.<br>2. <b>Give up by yourself</b> if you cannot renew, <b>before</b> the others may take over.<br>3. Send the <b>number of your office</b> with every order.<br>4. Keep all progress in a <b>durable</b> place, so that the next leader can go on.<br>5. When you start, first <b>look what is unfinished</b>. Do not begin with an empty head.`],
 ['viz', 's06_lead', 'Default values of Kubernetes: 15 s and 10 s. Freeze the leader for 12 s, and then for 25 s.'],
 ['p', R`Programs inside Kubernetes often use its election library. Its usual values: others wait 15 s, the leader gives up after 10 s without renewal, and it tries every 2 s. The library’s own documentation says clearly that it does not guarantee that only one copy acts as leader. The freeze in the figure shows why. So duty 3 remains your job.`],
 ['ex', 'What does a crash cost?', R`Values 15 / 10 / 2 s. The new leader must read 40,000 open tours, 8,000 per second.`, [
  R`Crash just after a renewal: 15 s until the lease may be taken.`,
  R`The others look every 2 s: up to 2 s more. Together up to 17 s.`,
  R`Reading the state: $40{,}000 / 8{,}000 = 5$ s. So up to 22 s without planning.`,
  R`For a <b>planned</b> restart: the old leader finishes its step, gives the lease back, and the next one starts within 2 s. So implement the friendly way, too: most changes are planned.`,
  R`Check with the promise: if 22 s are too long, do not first shorten the lease. First ask whether standing by with a loaded state (a “warm” copy) saves the 5 s ✓`]],
 ['trap', R`“The leader is alive, so the work is done.” The thread that renews the lease runs happily, while the thread that plans tours has hung since Tuesday. The lease keeps everybody else out. Tie the renewal to progress: renew only if the last planning step finished less than 60 s ago. And alarm on “time since the last finished tour”, not on “leader exists”.`],
 ['p', R`One leader is also a limit: one machine does all the work. If it does not fit, do not elect a stronger leader. Split the work: 64 parts, each with its own lease, spread over all copies. This is what Kafka does with partitions in a consumer group (Workbook 08).`],
 ['ck', { k: 'choice', q: R`The leader loses contact with the lock store, but reaches all other systems without a problem. What should it do?`, o: [
  [R`Go on, since its work is going well`, false, R`In a few seconds another copy will take over. Then two of them plan.`],
  [R`Stop starting new work before the lease ends, and take the role again only through the store`, true, R`It cannot distinguish “the store is dead” from “I am cut off”.`],
  [R`Ask the other copies whether one of them is leader`, false, R`They may be unreachable as well, or become leader one second after answering.`],
  [R`Renew the lease in its own memory`, false, R`A right that you give yourself is not a right.`]],
  hint: R`What do the others see at this moment?`, sol: R`If the whole store is down, nobody can lead and planning stands still. This is the price of “never two”. If that is too high, reconsider whether “never two” is really needed.` }],
 ['ck', { k: 'num', q: R`Others may take over after 20 s without renewal and check every 3 s. A new leader needs 6 s to load its state. What is the longest time without a working leader after a crash, in seconds?`, a: 29, l: 's', hint: R`Lease, plus one checking interval, plus loading.`, sol: R`$20 + 3 + 6 = 29$ s.`, miss: [[26, R`The others notice the free lease only at their next check.`], [23, R`Taking over is not yet working. Loading takes 6 s.`]] }]
]},

{ id: 'l7', lv: 3, title: 'Recipes for a coordination store', goal: 'Build locks, elections and queues from four small tools, and avoid the herd effect.', b: [
 ['p', R`<b>Chubby</b> (Google, 2006), <b>ZooKeeper</b> and <b>etcd</b> look different and are the same kind of thing: a small tree or map of data, stored on 3 or 5 machines with consensus. It does not offer a finished “lock” to everyone. It offers tools from which you build one.`],
 ['p', R`<table class="t"><thead><tr><th>Tool</th><th>ZooKeeper</th><th>etcd</th></tr></thead><tbody><tr><td>Data that disappears with its owner</td><td>ephemeral node, tied to a session</td><td>key with a lease</td></tr><tr><td>A growing number</td><td>sequence node: the store adds the next number to the name</td><td>create revision of the key</td></tr><tr><td>Tell me when it changes</td><td>watch (the classic one fires <b>once</b>)</td><td>watch from a revision on, continues</td></tr><tr><td>All or nothing</td><td>multi, and set with an expected version</td><td>transaction: if … then … else …</td></tr></tbody></table>`],
 ['p', R`A first try at a lock: everybody tries to create the node <code>/lock</code>. One succeeds. All others watch it. When it disappears, they all try again.`],
 ['viz', 's06_herd', 'Set 200 waiting clients. How many messages are sent until all have had their turn? Then change what they watch.'],
 ['rule', 'The fair lock', R`Each client creates its own node with a <b>number</b> and lies in a queue. It watches <b>only the one directly in front</b>. When that one disappears, exactly one client wakes up.<br><br>The number does three jobs at once: it orders the queue, it avoids the herd, and it is a <b>fencing token</b>.`],
 ['viz', 's06_recipe', 'Bring the steps into order. Why must a client list again when the node in front disappears?'],
 ['ex', 'What can go wrong inside', R`Clients 11, 12 and 13 are waiting. Client 11 holds the lock.`, [
  R`Client 12 crashes while waiting. Its node disappears. 13 watched it and wakes up. If 13 now believed “it is my turn”, 11 and 13 would both work ✗. So 13 lists again, sees 11, and watches 11 ✓`,
  R`Client 13 creates its node, and the connection breaks before the answer. Was the node created? If 13 creates another one, the first stays in the queue as a ghost, for as long as the session lives. So put a random name into the node and search for it before you create a second one.`,
  R`The session of 11 ends because of a pause. The node disappears, 12 starts, and 11 wakes up: the paused worker again. The number helps, if the storage checks it.`,
  R`Check: each of the three cases was a case of “unknown result” or “late owner”. The recipe is not more than unit 1 applied three times ✓`]],
 ['p', R`What does <b>not</b> belong into such a store? Large data, anything with thousands of writes per second, message queues with many entries, logs. Every write goes through one leader and onto the disks of a majority. Do not store what you can compute or lose.`],
 ['trap', R`Reading “connection lost” as “lock lost”, or the other way round. In ZooKeeper, <i>disconnected</i> means: you do not know, stop critical work. <i>Expired</i> means: the session is over, all your ephemeral nodes are gone. The client learns of the expiry only when it is connected again. So it needs its own timer for the time in between.`],
 ['ck', { k: 'num', q: R`40 clients wait for one lock. All of them watch the lock node, and each one works briefly and releases it. When the holder releases, all who still wait are notified. How many notifications are sent in total until nobody waits?`, a: 820, l: 'notifications', hint: R`40 + 39 + 38 + …`, sol: R`$40 \times 41 / 2 = 820$. If each watches only the one in front: 40.`, miss: [[40, R`That is the fair lock, in which only one is woken each time.`], [1600, R`Fewer clients wait after each turn. It is a sum from 40 down to 1.`]] }],
 ['ck', { k: 'choice', q: R`Which data belongs into etcd or ZooKeeper?`, o: [
  [R`The shopping baskets of 2 million customers`, false, R`Too large, too many writes. This is what sharded stores are for.`],
  [R`Which machine is responsible for which of 512 parts`, true, R`Small, rarely changed, and dangerous if two readers believe different things for long.`],
  [R`One entry per click, to count them`, false, R`Thousands of writes per second through one leader.`],
  [R`Product photos`, false, R`Large files belong into an object store.`]],
  hint: R`Small, rare changes, and important that all agree.`, sol: R`A good test: “If this store loses its majority for ten minutes, does the user notice?” For the map: no, if everybody keeps a copy (unit 7).` }]
]},

{ id: 'l8', lv: 4, title: 'The Redlock debate, told fairly', goal: 'State both positions about Redlock, decide which assumptions they make, and choose for your case.', b: [
 ['p', R`A lock in one Redis dies with this Redis. The author of Redis, Salvatore Sanfilippo, therefore described <b>Redlock</b>: five independent Redis servers with no copying between them. A client asks all five one after another. If at least three agree quickly enough, it has the lock.`],
 ['rule', 'How long may it work?', R`$$\text{valid} = \text{lease} - \text{time for asking} - \text{allowance for clock differences}$$If fewer than a majority agreed, or nothing remains, it releases all five and tries again after a random pause.`],
 ['viz', 's06_redlock', 'Try “the clock jumps” with 3 and then with 5 servers. Then “client sleeps”. Which of the two cases would more servers repair?'],
 ['p', R`In 2016 Martin Kleppmann published a critique, and Sanfilippo answered. The discussion is worth knowing, because both sides ask the right question: <b>which assumptions does it need?</b>`],
 ['p', R`<table class="t"><thead><tr><th></th><th>The critique</th><th>The defence</th></tr></thead><tbody><tr><td>Paused client</td><td>The client can sleep past the end and write. Redlock gives no growing number for the storage to check</td><td>True for <i>every</i> lock with an end time. The client checks the remaining time after getting the lock. If the storage can compare, a random name can be used for a compare-and-set</td></tr><tr><td>Clocks</td><td>If the clock of one server jumps, its key ends early, and a second client can reach three servers. Safety depends on time</td><td>It needs only clocks that run at about the same <i>speed</i>, not equal clocks. Jumps can be avoided by careful administration</td></tr><tr><td>Restart</td><td>A server that restarts without its keys may agree a second time</td><td>Wait after a restart until all old leases have ended</td></tr><tr><td>Conclusion</td><td>For efficiency one Redis is enough. For correctness use a consensus store and fencing tokens</td><td>For many practical uses the assumptions hold, and it is much better than a single server</td></tr></tbody></table>`],
 ['rule', 'What we can say today', R`<b>1.</b> The pause problem is not special to Redlock. No lock service can solve it. Only the receiver can. Redis’ own documentation now tells you to use fencing tokens for correctness.<br><b>2.</b> Redlock’s safety assumes limited clock errors and limited delays while the lock is taken. A Raft store assumes nothing about time for the <i>order</i> of its grants: two owners never get the same number.<br><b>3.</b> So: efficiency → one Redis key. Correctness → a store with agreed numbers, and a receiver that checks them.`],
 ['ex', 'Test both on the same case', R`Lease 12 s, asking took 0.4 s, allowance 0.122 s. The storage cannot check numbers.`, [
  R`Redlock: the client may work for $12 - 0.4 - 0.122 = 11.478$ s.`,
  R`It then sleeps for 15 s. Another client gets the lock correctly. Two owners ✗`,
  R`The same with an etcd lease of 12 s: the client sleeps for 15 s, the lease ends, another client gets the lock. Two owners ✗`,
  R`So with a storage that checks nothing, both fail in the same way, equally rarely.`,
  R`Now let the storage check numbers: etcd’s revision 8812 is larger than 8790 ✓. Redlock has only random names: for compare-and-set usable, for “who is newer?” not. Here is the real difference ✓`]],
 ['trap', R`Repeating “Redlock is broken” or “Redlock is fine” in an interview. Both cost points. Say what the lock is for, which failure would hurt, which assumption each design needs, and where the check stands.`],
 ['ck', { k: 'choice', q: R`Client A holds servers 1, 2, 3. The clock of server 3 jumps forward by 20 s, and the key ends there. Client B asks all five. What can happen?`, o: [
  [R`B gets only server 3 and must wait`, false, R`Servers 4 and 5 are free as well.`],
  [R`B gets 3, 4 and 5, a majority, while A still believes it holds the lock`, true, R`The two majorities overlap in server 3, but server 3 has “forgotten” its promise.`],
  [R`Nothing, because two majorities always overlap`, false, R`The overlap protects only if the shared machine <b>remembers</b>.`],
  [R`A is informed by server 3`, false, R`A key that ends sends no message to its owner.`]],
  hint: R`What does the overlapping machine know?`, sol: R`The same condition as in Paxos: voters must not forget. There, promises have no end time and are on disk.` }],
 ['ck', { k: 'choice', q: R`A nightly job recomputes recommendations (20 minutes of processor time). If two copies do it, the result is the same. Which lock do you recommend?`, o: [
  [R`One key in the existing Redis, with an end time`, true, R`Efficiency only. If it fails once a year, you pay 20 minutes of processor time.`],
  [R`Redlock with five new Redis servers`, false, R`Five servers to save 20 minutes per year.`],
  [R`etcd with fencing tokens`, false, R`Correct and more than necessary, unless it is already there.`],
  [R`No program may ever run twice, so none of these is enough`, false, R`Twice does no harm here.`]],
  hint: R`Efficiency or correctness?`, sol: R`The simplest tool whose rare failure you can afford.` }]
]},

{ id: 'l9', lv: 3, title: 'Two-phase commit and its blocking window', goal: 'Run 2PC step by step, find the moment in which it blocks, and compare it with an outbox.', b: [
 ['p', R`Workbook 04 left a question open. One business action must change data in <b>two</b> databases, and other readers must never see only half of it. A lock does not help: after a crash between the two writes, one is done and the other is not.`],
 ['rule', 'Two-phase commit (2PC)', R`<b>Phase 1, prepare:</b> the coordinator asks each participant: “Can you commit, whatever happens?” A participant that says <b>yes</b> has its change and its locks safely on disk, and has <b>given up the right to abort alone</b>.<br><b>Decision:</b> all said yes → the coordinator writes COMMIT to its disk. Otherwise ABORT.<br><b>Phase 2:</b> it tells everybody, and repeats until all have confirmed.`],
 ['viz', 's06_2pc', 'Third scene: put yourself in the place of the train database. Argue why it may not commit, and why it may not abort.'],
 ['p', R`The moment between “yes” and the decision is the <b>blocking window</b>. A participant in it is called <b>in doubt</b>. If the coordinator dies there, the rows stay locked until it comes back with its disk. This is not a weakness of the implementation. It is the price of “all or nothing” with one coordinator (compare Two Generals: one side decides, and the others must wait to hear it).`],
 ['ex', 'What the locks cost', R`A hot row (a popular train) is changed by 2PC. Round trip between the coordinator and the databases: 5 ms. Disk write: 1 ms.`, [
  R`The lock is held from prepare until phase 2 arrives: finish the prepare write (1 ms), answer travels (2.5), coordinator writes (1), commit travels (2.5): about 7 ms.`,
  R`So this row allows at most $1000 / 7 \approx 142$ transactions per second. A local transaction holds it about 1 ms: 1,000 per second.`,
  R`Availability: three systems must be up. With 99.9% each: $0.999^3 = 99.7\%$, about 26 hours of trouble per year instead of 9.`,
  R`A coordinator that is away for 10 minutes blocks each in-doubt row for 10 minutes.`,
  R`Check: more participants make it worse in all three points ✓`]],
 ['p', R`<table class="t"><thead><tr><th></th><th>2PC</th><th>Outbox (Workbook 02 and 04)</th></tr></thead><tbody><tr><td>Others see half of it</td><td>no, if readers respect the locks or versions</td><td>yes, for a short time</td></tr><tr><td>One database is down</td><td>the action fails or waits</td><td>the first change is made, the second follows later</td></tr><tr><td>Can the second one say “no”?</td><td>yes, in phase 1</td><td>no. The message must be accepted in the end, or you need a saga</td></tr><tr><td>Needs</td><td>support in every database, a coordinator that is watched</td><td>a table, a sender, a receiver that recognises repeats</td></tr></tbody></table>`],
 ['trap', R`Forgotten in-doubt transactions. In PostgreSQL a <code>PREPARE TRANSACTION</code> without an end keeps its locks through restarts, and prevents the clean-up of old row versions in the whole database. Without a program that finishes them, the database slowly gets worse for weeks. Alarm on every prepared transaction that is older than a minute.`],
 ['ck', { k: 'choice', q: R`A participant has <b>not</b> answered “prepare” yet and hears nothing from the coordinator any more. What may it do?`, o: [
  [R`Commit`, false, R`Perhaps others said no.`],
  [R`Abort`, true, R`It has promised nothing. Without its yes the coordinator can never decide to commit.`],
  [R`Nothing, it must wait`, false, R`Waiting is a duty only after a yes.`]],
  hint: R`What did it promise so far?`, sol: R`Before the yes, a participant is free. After the yes it is bound. That is why databases delay the yes as long as possible.` }],
 ['ck', { k: 'choice', q: R`The coordinator wrote COMMIT to its disk and crashed before it told anybody. After its restart it finds this entry. What must it do?`, o: [
  [R`Abort, because the participants have not heard anything`, false, R`The decision is taken. And perhaps one message did get out.`],
  [R`Send “commit” to all participants until they confirm`, true, R`The entry is the truth. All others follow it.`],
  [R`Ask all participants again whether they can commit`, false, R`They have promised already, and they still hold their locks for exactly this reason.`]],
  hint: R`Which event made the transaction true?`, sol: R`One disk write is the point of no return. Everything after it is delivery.` }]
]},

{ id: 'l10', lv: 3, title: 'Sagas: go forward, or undo', goal: 'Design a chain of local steps with compensations, and handle the half-finished states.', b: [
 ['p', R`A trip consists of a train seat, a hotel room and a payment. Three companies, three databases. Nobody will let you hold a lock in their database. So do one step after another, each a complete local transaction. If a later step fails, <b>undo</b> the earlier ones with new actions. This is a <b>saga</b> (Garcia-Molina and Salem, 1987).`],
 ['viz', 's06_saga', 'Second scene: in which order are the steps undone? Third scene: what would happen without the name “trip 9”?'],
 ['rule', 'The parts of a saga', R`• <b>Compensation:</b> an action that makes up for a step: cancel, refund, apologise. It is not a rollback, because others may have seen the step.<br>• <b>Point of no return:</b> one step after which you only go forward. Steps before it can be compensated. Steps after it must work in the end, so they are repeated.<br>• <b>Memory:</b> a table that says where each saga stands, written before and after each step.<br>• <b>Names:</b> every step and every compensation can be repeated without harm.`],
 ['ex', 'Finding a good order', R`Steps: charge the card, reserve the seat, reserve the room, send the ticket by mail.`, [
  R`The ticket mail cannot be undone. It goes last.`,
  R`Charging can be refunded, but it annoys people and costs fees. So late, but before the ticket.`,
  R`Seat and room can be cancelled free of charge for some minutes: first. As <b>reservations with an end time</b>: if our whole service disappears, they end by themselves.`,
  R`Result: seat → room → charge → <i>point of no return</i> → confirm both → mail.`,
  R`Check: what if the reservation ends between “charge” and “confirm”? Choose its end time much longer than the longest saga, and refund if it still happens ✓`]],
 ['p', R`What you lose compared with a transaction is <b>isolation</b>. Between the steps others can see a reserved seat of a trip that will fail. Ways to live with it: a visible state “being booked”; reading important values again before the point of no return; ordering the steps so that the risky ones come early; and changes that do not depend on their order (“minus 10” and “plus 10” in place of “set to 90”).`],
 ['p', R`Who leads? In an <b>orchestrated</b> saga one service knows all steps and tells the others what to do. Easy to follow and to repair. In a <b>choreographed</b> one each service reacts to events of the others. No central place, but nobody sees the whole, and from about four steps on hardly anybody can explain it. For business processes with money, prefer the first.`],
 ['trap', R`Treating a <b>timeout as a no</b>. “The payment did not answer, so we cancel seat and room.” Perhaps the card was charged. After a timeout, ask with the same name until there is a clear answer. Only a clear no turns the saga around.`],
 ['ck', { k: 'choice', q: R`A compensation “cancel hotel room” fails because the hotel system is down. What should the saga do?`, o: [
  [R`Give up and mark the trip as failed`, false, R`Then the room stays reserved, and somebody pays for it.`],
  [R`Repeat it with growing pauses until it works, and tell a person if it takes too long`, true, R`Compensations have no way back. They must succeed in the end.`],
  [R`Compensate the compensation: book everything again`, false, R`There is no reason to believe that this would work better.`]],
  hint: R`What would undo the undoing?`, sol: R`So compensations must be simple, safe to repeat and never refused for business reasons.` }],
 ['ck', { k: 'choice', q: R`Which operation should be the <b>last</b> step of a saga that sells a concert ticket?`, o: [
  [R`Reserve the seat for 15 minutes`, false, R`Easy to undo, so it belongs to the beginning.`],
  [R`Check whether the customer is old enough`, false, R`A check that can say no comes first, before anything has to be undone.`],
  [R`Send the entry code to the phone`, true, R`It cannot be called back.`],
  [R`Authorise the amount on the card`, false, R`An authorisation can be cancelled.`]],
  hint: R`Which one has no compensation?`, sol: R`Rule of thumb: checks first, reservations next, money late, information that cannot be unseen last.` }]
]},

{ id: 'l11', lv: 4, title: 'Commit without a single coordinator', goal: 'Combine 2PC with consensus groups and explain why a third phase does not help.', b: [
 ['p', R`2PC blocks because the decision lives on <b>one</b> disk. You know the cure for things that live on one disk: a replicated log. If the coordinator is a consensus group, its death lasts only as long as an election.`],
 ['viz', 's06_groups', 'Second scene: where does the new leader find what it needs? Compare the length of the window with that of the last lesson.'],
 ['rule', '2PC over consensus groups', R`Every participant is a <b>group</b> with its own log. “Prepared” is an entry in the participant’s log, and “COMMIT” is an entry in the coordinator’s log.<br><br>Consensus answers: “Is this fact safe although machines die?” 2PC answers: “Do several <i>different</i> parties agree to do it together?” You need both, for different jobs. Spanner, CockroachDB, YugabyteDB and TiDB work this way.`],
 ['ex', 'How long does it take?', R`Two groups in one region: majority round trip 1 ms inside a group, 1 ms between the leaders.`, [
  R`The simple form: prepare travels (0.5), B stores “prepared” (1), yes travels (0.5), A stores “COMMIT” (1): the client hears “done” after 3 ms.`,
  R`Groups spread over three regions, 30 ms for a majority, leaders in the same region: $0.5 + 30 + 0.5 + 30 = 61$ ms.`,
  R`Improvement: A prepares its own part in parallel, and the transaction counts as committed as soon as <b>all</b> prepares are stored, because everybody could find that out from the logs. Then about 31 ms. CockroachDB calls this “parallel commits”.`,
  R`If the client’s data lies in <b>one</b> group: one entry, 30 ms, no 2PC at all.`,
  R`Check: the best optimisation is still in the data model: things that change together live together ✓`]],
 ['p', R`Older books show a different cure: <b>three-phase commit</b>. It adds a step “everybody has said yes” between vote and decision, so that the participants could finish without the coordinator. It works if a timeout is a proof of death. In a network that can be cut, one side may hear the new message and commit, and the other side may not hear it and abort. So 3PC trades blocking for possible <b>disagreement</b>. That is the worse mistake, and hardly anyone uses it.`],
 ['p', R`Is there a cure that never waits? No. FLP (unit 5) says that no algorithm can always finish, and atomic commit is at least as hard as consensus. With groups, the waiting becomes rare and short, because a <b>majority</b> of each group is enough and not every single machine.`],
 ['trap', R`Many shards per transaction “because the database can do it”. Each shard adds a participant, and the slowest one sets the time. A transaction over 50 shards waits for the slowest of 50, and holds locks on all of them meanwhile. Watch the number of shards per transaction, as you watch the number of queries.`],
 ['ck', { k: 'choice', q: R`Why is Raft inside each shard not enough for a transaction over two shards?`, o: [
  [R`Raft is too slow for transactions`, false, R`Speed is not the point.`],
  [R`Each group agrees only on its own log. Nothing prevents group A from committing its half while group B refuses`, true, R`Agreement inside a group and agreement between groups are two different questions.`],
  [R`Raft can lose confirmed entries, so 2PC must protect them`, false, R`Raft does not lose confirmed entries.`],
  [R`It is enough, if both groups have the same leader machine`, false, R`The two logs still commit separately, and the machine can die between them.`]],
  hint: R`Who tells group B what group A did?`, sol: R`Raft: “this fact is safe”. 2PC: “both facts or none”.` }],
 ['ck', { k: 'num', q: R`Two groups, leaders in the same region (0.5 ms for one way between them). Storing an entry on a majority takes 12 ms. In the simple form (prepare travels, B stores, yes travels, A stores the decision), after how many ms is the decision safe?`, a: 25, l: 'ms', hint: R`0.5 + 12 + 0.5 + 12`, sol: R`$0.5 + 12 + 0.5 + 12 = 25$ ms. With one group it would be 12 ms.`, miss: [[24, R`Add the two trips between the groups.`], [13, R`The decision itself must also be stored by a majority.`]] }]
]}
],
practice: [
 [1, R`For each task choose: no protection, atomic step, fixed owner, or lease with token. (a) Rename a playlist. (b) Hand out invoice numbers without gaps. (c) Let one of 5 copies import a 3-hour file. (d) Warm a cache.`, R`Harm of doing it twice? One short step? A long activity?`, R`(a) No protection beyond a version check: the last rename wins, or show a conflict. (b) Atomic step: one counter row, changed in the same transaction as the invoice, because “without gaps” means that a failed invoice must give its number back. (c) Lease with token: long work, the owner may die. And split the file into parts with a stored position, so that the next owner continues. (d) No protection: doing it twice wastes a little work.`],
 [2, R`Find all mistakes: <br><code>if not redis.exists("lock"):<br>&nbsp;&nbsp;redis.set("lock", "1")<br>&nbsp;&nbsp;redis.expire("lock", 10)<br>&nbsp;&nbsp;do_work()&nbsp;&nbsp;# up to 60 s<br>&nbsp;&nbsp;redis.delete("lock")</code>`, R`There are at least five. Go line by line and stop the program after each.`, R`(1) <code>exists</code> and <code>set</code> are two steps: two copies can pass. (2) A crash between <code>set</code> and <code>expire</code> leaves a lock without an end. (3) The value “1” does not say who owns it. (4) The work takes up to 60 s, the lease 10 s, and nobody renews it. (5) <code>delete</code> removes the lock of the next owner. (6) No token goes to <code>do_work</code>, so late writes are accepted. (7) If <code>do_work</code> throws an error, the lock is not released early (only the end time helps, that is acceptable).<br>Repair: <code>SET lock &lt;random&gt; NX PX 30000</code>, renew every 10 s, compare-and-delete by script, and a token checked by the storage if correctness matters. A weak answer finds (1) and (5) only.`],
 [2, R`A lease lasts 15 s and is renewed every 5 s. In a year the holder has 3 pauses of more than 15 s. How often per year can two owners act, at most? How often with a lease of 60 s, if one of the 3 pauses is longer than 60 s? What is the price?`, R`Not every pause leads to harm: does somebody take over, does the late owner write?`, R`At most 3 times per year with 15 s, at most once with 60 s. The price: after a real crash the job stands still for up to 60 s, not 15 s. The numbers show the character of the setting: a longer lease makes the accident rarer and never impossible. With a token the number of <i>harmful</i> cases is 0 for both settings, and you can choose the lease only by “how long may it stand still?”.`],
 [3, R`An etcd-based lock protects writes to a file server that knows no tokens and cannot be changed. The writes must be correct. Give two designs that work, and one popular design that does not.`, R`Put something that can compare between the workers and the file server. Or never write to the same name twice.`, R`<b>Design 1:</b> a small gate service is the only one with access to the file server. Workers send (token, data) to it. It checks and writes. The gate itself must be a single owner: it holds one writer at a time and is restarted only after its old process is surely gone (or the file server removes the old gate’s access rights).<br><b>Design 2:</b> never overwrite. Each worker writes a <b>new</b> file whose name contains the token (<code>plan-8.json</code>). Then one conditional update in a database changes the pointer: “current = plan-8, if the stored token is smaller than 8”. Late files lie around harmlessly and are deleted later by age.<br><b>Does not work:</b> check the lock again right before the write, or shorter leases, or a second lock around the write. All of them move the window.<br>Design 2 is usually the better one: data files are never changed, and one small atomic pointer carries the correctness.`],
 [3, R`2PC over 3 databases. Each says yes with probability 99.9%, and is reachable 99.95% of the time. How often does a transaction fail at the first attempt? Which part of these failures can the client repair by trying again?`, R`All three must say yes and be reachable.`, R`Reachable: $0.9995^3 = 0.9985$. Yes: $0.999^3 = 0.9970$. Together $0.9955$, so 0.45% of the attempts fail, about 1 in 220. Unreachable ones (0.15%) may succeed later. A “no” (0.3%) needs a look at the reason: a conflict with another transaction → try again; a broken rule (room taken) → never. The third kind is the worst: coordinator lost after the yes, result unknown. The client must ask with the transaction’s name. A weak answer adds the percentages and does not separate the three kinds.`],
 [3, R`Your saga charges a card (step 3) and gets a timeout. The payment provider offers: idempotency keys, a query “status of key K”, and webhooks. Write the exact procedure until the saga continues in one of the two directions.`, R`Three possible truths: charged, refused, never arrived.`, R`(1) Before the call, store “step 3 started, key trip9-charge”. (2) Timeout: do <b>not</b> turn around. Wait a moment, then repeat the same request with the same key. If it was charged, you get the old result. If it never arrived, it is done now. (3) If the repeats also time out, query the status with growing pauses. The trip stays in “payment is being checked”; seat and room stay reserved (extend them). (4) Clear yes → forward. Clear no → compensate. (5) After, say, 15 minutes without an answer: decide by business rule, for example send “cancel key K” to the provider and store that a <b>late yes</b> (webhook) leads to a refund. (6) Webhooks and answers may come twice and in any order: the saga table accepts only allowed changes of state.<br>What weak answers miss: step (5). Without it, trips hang for ever, or the late yes is lost.`],
 [4, R`Prove that a fencing check at the receiver makes the result equal to one in which the owners worked strictly one after another, if (i) every owner first announces its token at the receiver, (ii) tokens grow with every grant, (iii) check and action are atomic. Which condition fails in the “gap” scene?`, R`Order all accepted actions by arrival and look at their tokens.`, R`Take all accepted actions in the order in which the receiver executed them (they are atomic, so there is such an order). By the check, their tokens never go down: an action with token $t$ is accepted only if no larger token was seen before. So all accepted actions of token 7 come before all accepted actions of token 8, and so on: the sequence consists of blocks, one per owner, in the order of the grants. That is exactly a run in which the owners work one after another, where a late owner simply stopped earlier ∎.<br><br>For reads, use (i): owner 8 reads after its announcement, which is an accepted action with token 8. After it no action with 7 is accepted, so everything that 8 reads contains all of 7’s accepted actions and will not be changed by 7 later. In the gap scene (i) fails: B read before the receiver knew its token, so an action of block 7 came after a read that belongs to block 8.`],
 [4, R`Interview: “We have a service that must hold exactly one connection to a stock exchange. Two connections at once and the exchange blocks us for the day. No connection for more than 10 seconds costs money.” Design it, state what you cannot guarantee, and defend your numbers.`, R`The exchange is a receiver that checks nothing you control. Which mistake is worse?`, R`Two connections (a lost day) are much worse than some seconds without one. The exchange does not know our tokens, so “never two” cannot rest on it.<br><br><b>Make the second connection physically impossible:</b> all connections must leave through one gateway (a proxy or a network rule) that belongs to us and allows one flow. The gateway <i>can</i> check tokens: the new owner registers with token 8, the gateway cuts the flow of 7 first and then lets 8 through. Now the problem is inside our own walls. But the gateway itself is now the single thing: run it as an active and a stand-by one, where the stand-by takes over the <b>same network address</b>, so that only one of them can receive the exchange’s packets, and the old one is switched off by power control first.<br><br><b>Numbers:</b> lease 6 s, renewal every 2 s, the leader gives up after 4 s, connecting takes 1 s: normally back within 6 + 1 + a bit = about 8 s, below 10.<br><b>Honest limits:</b> the exchange may still see the old connection as open when the cable breaks without a goodbye. Ask them how fast they notice it (heartbeat of the protocol) and wait at least that long before connecting again. If that is 30 s, the 10 s cannot be kept, and the business must hear this <b>before</b> the outage. A weak answer is “leader election with etcd” and nothing about the frozen old leader.`]
] });
}
