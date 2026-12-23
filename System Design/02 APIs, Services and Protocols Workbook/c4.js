{
COURSE.push({ id: 'c4', num: '4', title: 'Silence on the line', blurb: 'What to do when no answer comes: how long to wait, when to try again, and how to do a thing once although it was asked three times. The running example sells train tickets.', lessons: [

{ id: 'l1', lv: 1, title: 'Yes, no, and nobody knows', goal: 'Name the third outcome of a remote call and explain why no cleverness of the client removes it.', b: [
 ['p', R`You buy a train ticket on your phone. You tap “Buy”. The train enters a tunnel. The circle turns for three seconds, then: “No answer.” Do you have a ticket?`],
 ['viz', 's02_unknown', 'Go through all four tabs. Look only at what the phone sees. Can it tell the four stories apart?'],
 ['rule', 'Three outcomes', R`A call to another machine ends in one of three ways:<br><b>Yes</b>: an answer says it worked.<br><b>No</b>: an answer says it did not happen, and why.<br><b>Unknown</b>: no answer. The work was never started, is running now, or is long finished.<br>A timeout is <b>not</b> a “no”.`],
 ['an', R`You push a letter under a neighbour’s door: “Please water my plants on Friday.” No reply comes. Perhaps the letter lies under the carpet. Perhaps the neighbour has read it and will do it. Perhaps he did it and forgot to tell you. A second letter does no harm here, because plants survive being watered twice. Now imagine that the letter says “please order me a pizza”.`],
 ['p', R`The two examples differ in one thing: what happens if the request is carried out twice. That gives the plan for this whole chapter. First decide <b>how long</b> to wait. Then decide <b>whether</b> to ask again. Then make asking again <b>harmless</b>.`],
 ['ex', 'What should the ticket app do now?', R`No answer after 3 seconds. The app may show something and may send something.`, [
   R`Showing “Failed, please try again” is a lie. Nobody knows that it failed. The user taps again and may pay twice.`,
   R`Showing “Bought” is a lie too.`,
   R`Honest: “We are checking your ticket.” The app asks <code>GET /tickets?purchase=K7</code>, where K7 is a number that the app chose <b>before</b> the first try.`,
   R`Found: show the ticket. Not found: the first request may still be on its way, so sending it again is safe only if the server recognises K7.`,
   R`Check: without a number chosen in advance the app could not even ask the question “did <b>this</b> purchase happen?” ✓.`]],
 ['trap', R`Writing code with two branches: <code>try … except: mark_as_failed()</code>. The exception “timeout” lands in the same branch as the answer “card refused”. In the accounts you later find payments that are marked as failed and were charged. Give <b>unknown</b> its own state in your data and its own path in your code.`],
 ['ck', { k: 'choice', q: R`Your server asks the bank to charge 40 euros and gets a timeout. Which state do you store for this payment?`, o: [
   [R`<code>failed</code>`, false, R`The bank may have charged the card. You would tell the customer something false and perhaps charge again.`],
   [R`<code>succeeded</code>`, false, R`You would hand out a ticket that was perhaps never paid.`],
   [R`<code>unknown</code>, together with a job that asks the bank until it is clear`, true, R`It is the only true sentence, and it names who will clear it up.`],
   [R`Nothing, just delete the payment`, false, R`Then nobody will ever look for the 40 euros.`]],
   hint: R`Which of these sentences is true at this moment?`, sol: R`Unknown is a real state. It must lead somewhere: ask the bank with your reference, then move to succeeded or failed.` }]
]},

{ id: 'l2', lv: 2, title: 'How long should you wait?', goal: 'Choose a timeout from measured answer times and compute what waiting costs.', b: [
 ['p', R`A programmer sets the timeout for the seat-plan service to 30 seconds, “to be safe”. One evening the service hangs. 200 requests arrive per second and each now waits 30 seconds. After half a minute 6,000 requests are waiting, the ticket server has no memory left, and <b>everything</b> is down, also the parts that never needed a seat plan.`],
 ['rule', 'Two sides of a timeout', R`<b>Too long</b>: a dead partner fills your server. Waiting requests = arrivals per second × waiting time.<br><b>Too short</b>: you throw away good answers and cause extra tries, just when the partner is a little slow.<br>Start from measurements: take a time that only about 1 in 1,000 healthy calls exceeds, and check that it fits into what the user will accept.`],
 ['viz', 's02_timeout', 'Find a timeout that cuts off less than 1% of healthy calls. Now look at the worst wait with 3 tries. Would a user accept it?'],
 ['p', R`The curve shows a typical problem. 95% of the answers come within 100 ms, and a few take a second. If you wait for the slowest, a dead partner costs too much. If you do not, you lose a few good answers. When a second try is harmless, a shorter timeout plus one retry is often better than one long wait: two independent tries at 300 ms both miss with a chance of about $0.0286^2 \approx 0.08\%$.`],
 ['ex', 'Set the numbers for a page', R`The page must answer within 1,000 ms. It calls the seat plan once. Healthy answers: half within 40 ms, 1% take longer than about 825 ms.`, [
   R`Reserve 100 ms for your own work and the way back to the user. 900 ms are left.`,
   R`One try with 900 ms: cuts off a little under 1% of healthy calls. If the partner is dead, each request blocks for 900 ms.`,
   R`Two tries with 300 ms and a pause of up to 100 ms: worst case 700 ms, and healthy calls fail in about 0.08% of cases, if slow answers are independent.`,
   R`Places needed when the partner is dead, at 200 per second: $200 \times 0.7 = 140$ in place of $200 \times 30 = 6000$.`,
   R`Check the doubt: are slow answers independent? If the partner is slow because it is <b>overloaded</b>, the second try is slow too and makes it worse. Lesson 7 deals with that ✓.`]],
 ['p', R`Ask of every timeout what it covers. Many libraries have three: to <b>connect</b>, to receive the <b>next bytes</b>, and in <b>total</b>. If only the second one is set, a server that sends one byte every 9 seconds never triggers a limit of 10. You nearly always want a total limit. And measure durations with a clock that only runs forward (a <b>monotonic</b> clock). The normal clock can jump when it is corrected.`],
 ['trap', R`Relying on the default. In several popular HTTP libraries the default is “wait for ever”. Search your code for every network call without a timeout. Each one is an outage that has not happened yet.`],
 ['ck', { k: 'num', q: R`A service gets 150 requests per second. Each calls a partner with a timeout of 4 seconds and no retry. The partner hangs completely. How many requests are waiting at the same time, once it has settled?`, a: 600, l: 'requests', hint: R`Arrivals per second × seconds of waiting.`, sol: R`$150 \times 4 = 600$. If your server has 200 threads (workers, each busy with one request), it stands still after $200/150 \approx 1.3$ seconds.`, miss: [[150, R`Those are the arrivals of one second. Each stays for four.`]] }],
 ['ck', { k: 'choice', q: R`Measured: 99.9% of healthy answers arrive within 180 ms. The caller’s own user waits at most 2 s. Repeating is harmless. Which setting is the best starting point?`, o: [
   [R`30 s, no retry`, false, R`The user has left long ago, and a dead partner fills your server.`],
   [R`20 ms, 5 tries`, false, R`Far below normal answer times. You would throw away most good answers and multiply the load.`],
   [R`250 ms, 2 tries with a short random pause`, true, R`Above the 99.9% point, one spare try, and a worst case of about half a second.`],
   [R`2 s, 3 tries`, false, R`6 seconds in the worst case. Only the first try can be of use.`]],
   hint: R`Compare with 180 ms from below and with 2 s from above.`, sol: R`A little above the slow end of healthy answers, and the sum of all tries well inside the user’s patience.` }]
]},

{ id: 'l3', lv: 2, title: 'Trying again: backoff and jitter', goal: 'Decide what to retry, when, and how to keep a crowd from returning together.', b: [
 ['p', R`At 8:00 the ticket server restarts and is away for three seconds. A thousand phones get an error at the same moment. Each app has the line “on error, try again after one second”. So one second later all thousand come back together, and again a second after that. The server wakes up under a hammer.`],
 ['viz', 's02_jitter', 'Three waiting rules, the same outage. Compare the height of the waves and the total number of tries. Then set the outage to 8 seconds.'],
 ['rule', 'Backoff with full jitter', R`Let $n$ be the number of retries already made, so $n = 0$ before the first one. Wait a <b>random</b> time: $$\text{wait} = \text{random}\big(0,\ \min(\text{cap},\ \text{base} \times 2^{\,n})\big)$$ Doubling (<b>backoff</b>) gives the server time. The random part (<b>jitter</b>) breaks up the crowd. The cap keeps the wait useful. Stop after a few tries or when your total time is used up.`],
 ['an', R`A fire alarm was false, and 500 people want back into the building through one door. If a loudspeaker says “come back in five minutes”, there is a crush in five minutes. If each person rolls a die and waits that many minutes, the door is enough.`],
 ['h', 'What may be retried at all?'],
 ['p', R`<table class="t"><thead><tr><th>What happened</th><th>Try again?</th></tr></thead><tbody><tr><td>400, 403, 404, 422</td><td>No. The same request gives the same answer.</td></tr><tr><td>401</td><td>Once, after renewing the token.</td></tr><tr><td>429, 503</td><td>Yes, but not before <code>Retry-After</code>.</td></tr><tr><td>Could not connect</td><td>Yes. The request never left.</td></tr><tr><td>Timeout, broken connection, 500, 502, 504</td><td>Only if doing it twice is harmless (idempotent, or with a key).</td></tr></tbody></table>`],
 ['ex', 'How long do four tries take?', R`Timeout 300 ms per try, base 100 ms, cap 5 s, full jitter, all tries fail.`, [
   R`Tries: $4 \times 300 = 1200$ ms.`,
   R`Pauses: between 0 and 100, 200, 400 ms. On average 50, 100 and 200, together 350 ms.`,
   R`Average total: $1550$ ms. Worst case: $1200 + 700 = 1900$ ms.`,
   R`Is it worth it? If the user leaves after 1,000 ms, the third and fourth try help nobody and load the server. Two tries are enough.`,
   R`For a job in the background the same rule with a cap of 5 minutes and 24 hours of patience is fine ✓. The user decides the budget.`]],
 ['trap', R`Expecting jitter to cure an <b>overload</b>. Jitter flattens a wave. If the server is asked for more than it can do all day long, the average stays too high, however smoothly it arrives. Then you need fewer retries (lesson 7) or less work (chapter 6).`],
 ['ck', { k: 'num', q: R`Base 200 ms, cap 1,000 ms, full jitter. What is the longest possible wait, in ms, before the <b>fifth retry</b> ($n = 4$)?`, a: 1000, l: 'ms', hint: R`Compute $200 \times 2^4$ and then compare with the cap.`, sol: R`$200 \times 16 = 3200$, cut to the cap: 1,000 ms.`, miss: [[3200, R`The cap applies.`], [500, R`That is the average, not the longest.`]] }],
 ['ck', { k: 'choice', q: R`1,000 clients failed together. All use backoff that doubles, without a random part. What is true?`, o: [
   [R`The waves get lower each time`, false, R`All clients count 1, 2, 4 s in step, so each wave has everyone in it who is still waiting.`],
   [R`The waves come less often, but each has almost all remaining clients in it`, true, R`Backoff stretches the distance between the waves. Only randomness makes them flat.`],
   [R`After three tries the load is spread evenly`, false, R`Nothing in the rule makes two clients differ.`],
   [R`It is as bad as retrying at once`, false, R`Better: the server gets longer pauses and there are fewer tries.`]],
   hint: R`What makes two clients behave differently?`, sol: R`Same start, same rule, same moment. Something random must be different in each client.` }]
]},

{ id: 'l4', lv: 2, title: 'Idempotency keys', goal: 'Design a create operation that can be sent five times and happens once.', b: [
 ['p', R`“Buy a ticket” is not idempotent. Two requests mean two tickets, and the server is right: some people do want two. It cannot guess whether the second request is a new wish or a repeat. So the client must <b>say</b> it.`],
 ['viz', 's02_key', 'First tab without a key, second with one. In the third tab, say why answering “ticket 5” would be worse than an error.'],
 ['rule', 'The contract of an idempotency key', R`The client makes up a random key, once per <b>intention</b>, and sends it with every try. The server promises: for one account and one key, the work happens at most once, and every try gets the same answer.<br>The server stores: account, key, a <b>hash</b> of the request (a short fingerprint computed from its content), the state (started, done), the answer, the time.`],
 ['p', R`<pre class="code"><code>POST /tickets
Idempotency-Key: 5f0c2f8e-0b1d-4e7a-9a53-1f7f2b6f9e11

CREATE TABLE idempotency_keys (
  account_id   bigint, key text,
  request_hash bytea  NOT NULL,
  state        text   NOT NULL,      -- started, done
  answer       jsonb,
  created_at   timestamptz NOT NULL,
  PRIMARY KEY (account_id, key));</code></pre>`],
 ['ex', 'When is the key made?', R`Three places in the app where one could create the key.`, [
   R`<b>Inside the function that sends the request.</b> Then each retry gets a new key, and the key does nothing. This is the most common bug.`,
   R`<b>When the button is tapped.</b> Better. But an impatient user who taps twice makes two keys.`,
   R`<b>When the page with the button is opened</b>, and saved on the phone. Two taps, a restart of the app, a retry an hour later: always the same key.`,
   R`When may a new key be made? When the wish is new: another train, another card, or “buy one more”.`,
   R`Check with “card refused”: the user chooses another card. That is a new wish, so a new key. With the old one, the server would repeat “card refused” for ever ✓.`]],
 ['p', R`How long must the server remember? Longer than any client keeps trying. Stripe, for example, may remove keys of its first API version once they are at least 24 hours old. After that the same key counts as new. Write the time into your contract, and offer a way to look a purchase up by its key, for clients that come back late. The header name <code>Idempotency-Key</code> is in wide use, although its standard is still a draft at the end of 2026.`],
 ['trap', R`Accepting the header and ignoring it. An API that says nothing about keys at least makes clients careful. One that accepts the key without honouring it makes them retry with confidence. Test it: send the same request twice, then twice <b>at the same time</b>, then with changed content.`],
 ['ck', { k: 'choice', q: R`An app creates a new random key inside its <code>send()</code> function. <code>send()</code> is called again on a timeout. What is the effect of the keys?`, o: [
   [R`They prevent double purchases`, false, R`Each try has a different key, so the server sees different wishes.`],
   [R`None: every try looks like a new purchase`, true, R`The key must be made outside the retry loop.`],
   [R`They prevent double purchases only within 24 hours`, false, R`The time does not matter if the keys never repeat.`],
   [R`They make the second try fail with an error`, false, R`The server has no reason to refuse a fresh key.`]],
   hint: R`How many different keys does the server see for one tap?`, sol: R`One wish, one key, many tries.` }],
 ['ck', { k: 'choice', q: R`Two different customers happen to send the same key. The server uses only <code>key</code> as its primary key. What can happen?`, o: [
   [R`Nothing, collisions are impossible`, false, R`With good random keys they are extremely unlikely. But some clients send “1” or the date.`],
   [R`The second customer gets the first customer’s saved answer`, true, R`Someone else’s ticket, with name and seat. The key must be scoped to the account.`],
   [R`Both purchases are refused`, false, R`The first is processed normally.`],
   [R`The database merges the two purchases`, false, R`It returns what is stored under the key.`]],
   hint: R`Whose answer is stored under that key?`, sol: R`The unique rule is on (account, key). Otherwise a weak key of one client becomes a data leak for another.` }]
]},

{ id: 'l5', lv: 3, title: 'Two tries at the same moment', goal: 'Close the gap between looking and writing.', b: [
 ['p', R`The retry does not always come politely after the first try has ended. A phone changes from Wi-Fi to mobile data and sends the request on both. A proxy repeats it after 30 ms. Two servers now hold the same key at the same time. The code says: “look whether the key exists. If not, do the work, then save the key.”`],
 ['viz', 's02_race', 'In the first tab, find the moment at which both servers are right and the result is wrong already.'],
 ['rule', 'Claim first, by a single atomic step', R`Never “check, then act”. Let the database decide with one <b>atomic</b> statement (it happens completely or not at all, and nobody can slip in between):<pre class="code"><code>INSERT INTO idempotency_keys
  (account_id, key, request_hash, state, created_at)
VALUES (88, 'K7', …, 'started', now())
ON CONFLICT DO NOTHING;</code></pre>One row inserted: you own the work. Zero rows: someone else has it. Read their row and react.`],
 ['p', R`What does the loser do? It looks at the row it lost to:`],
 ['p', R`<table class="t"><thead><tr><th>The row says</th><th>Answer</th></tr></thead><tbody><tr><td>other hash</td><td>422: this key was used for something else</td></tr><tr><td>done</td><td>the saved answer</td></tr><tr><td>started, just now</td><td>409 with <code>Retry-After: 1</code>, or wait a moment and look again</td></tr><tr><td>started, long ago</td><td>the winner probably died: take over (next lesson)</td></tr></tbody></table>`],
 ['ex', 'Take over without a new race', R`The row is “started” since 90 seconds, and work normally takes 2. Two rescuers arrive at the same time.`, [
   R`Bad: both read “90 s old”, both decide to take over. The same gap again.`,
   R`Good: take over with a condition: <code>UPDATE … SET started_at = now(), attempt = 2 WHERE key = 'K7' AND state = 'started' AND attempt = 1</code>.`,
   R`Exactly one UPDATE changes one row. That rescuer owns the work now.`,
   R`But the first worker may still be alive, only slow. When it finishes, it saves with <code>WHERE attempt = 1</code>. Zero rows change, so it learns that it was replaced and must not answer “done”.`,
   R`Check: at each moment at most one attempt number can save ✓. The growing number is called a <b>fencing token</b>. Workbook 06 uses it for locks.`]],
 ['trap', R`Testing with one request after another. The race needs two in the same few milliseconds. In the lab, <code>python3 lab.py keys</code> starts two threads behind a barrier, so that they arrive together, and shows both the double charge and the cure. Write such a test for every “only once” in your system.`],
 ['ck', { k: 'choice', q: R`A team protects the check with a lock inside the program: <code>lock(); if key not in table: charge(); save(key); unlock()</code>. The service runs on 6 servers. Is a double charge possible?`, o: [
   [R`No, the lock makes the check and the save one step`, false, R`On one server. The other five have their own locks.`],
   [R`Yes, when the two tries reach different servers`, true, R`Each lock guards only its own process. The common place is the database, so that is where the decision belongs.`],
   [R`No, if the lock has an end time`, false, R`An end time does not make it visible to other servers.`],
   [R`Yes, but only if the network is slow`, false, R`Two servers and a few milliseconds are enough.`]],
   hint: R`Which of the six servers can see the lock?`, sol: R`Put the decision where all parties meet: a unique rule in the shared database.` }],
 ['ck', { k: 'choice', q: R`Why does the loser of the race get 409 “in progress” and not a 200?`, o: [
   [R`Because the result is not known yet, and the winner may still fail`, true, R`Success now could turn into a lie a second later.`],
   [R`Because two answers with 200 confuse the client`, false, R`Two equal answers are fine once the work is done.`],
   [R`Because the loser must do the work later`, false, R`The winner does it.`],
   [R`Because the standard forbids 200 for a repeated key`, false, R`After “done”, repeating the first answer is exactly right.`]],
   hint: R`What does the loser know at this moment?`, sol: R`It knows only that somebody is working. Honest answers are “wait” or “ask again”.` }]
]},

{ id: 'l6', lv: 3, title: 'The crash in the middle', goal: 'Place the commit so that a crash at any line leaves a state that can be repaired.', b: [
 ['p', R`Take the finished program and imagine that the machine dies after line 1. After line 2. After line 3. For each line ask: what is in the database, what does the customer believe, and what will the next try do? This boring exercise finds mistakes that no ordinary test finds, because ordinary tests do not cut the power.`],
 ['viz', 's02_crash', 'Three tabs. In each, the crash comes at the worst place. Before the retry, say what it will find.'],
 ['rule', 'Same store: one commit. Outside: write the intention first', R`<b>If the effect lives in your own database</b>, save the effect and the key in the <b>same transaction</b>. Then the two can never disagree.<br><b>If the effect is outside</b> (a bank, an email service), no transaction covers both. Then: (1) commit “started”, (2) call outside <b>with a stable reference</b>, (3) commit “done” with the result. A crash between 1 and 3 leaves a visible “started”, and the reference lets you ask or repeat safely.`],
 ['ex', 'Crash at every line', R`<pre class="code"><code>1  commit: K7 started
2  bank.charge(40, reference=K7)
3  commit: ticket 5, K7 done, answer
4  send the answer</code></pre>`, [
   R`Before 1: nothing exists. The retry does everything. ✓`,
   R`After 1: “started”, not charged. The rescuer asks the bank about K7: unknown. It charges with K7. ✓`,
   R`After 2: “started”, charged. The rescuer sends the same charge with K7. The bank answers “already done, 40”. Go on with line 3. ✓`,
   R`After 3: “done”. The retry gets the saved answer. ✓`,
   R`And if the bank supports <b>no</b> reference? Then after 2 you cannot tell the two cases apart. You need a list from the bank to compare with, and until then the honest state is “unknown”. This is a reason to choose another bank API.`]],
 ['viz', 's02_order_key', 'Put the five steps of a purchase into the order that survives a crash at any point.'],
 ['p', R`Who is the rescuer? Do not rely on the customer’s retry, because the customer may have gone home. Run a small job every minute: find all rows that have been “started” for longer than 60 seconds and finish them. A “started” row is a promise that somebody will look again.`],
 ['p', R`The same pattern appears under other names. Write down a message in the same transaction as the change, and let a separate sender deliver it: that is the <b>outbox</b> (Workbook 08). Several steps in several services, each with an undo: that is a <b>saga</b> (Workbooks 06 and 08).`],
 ['trap', R`Calling the bank <b>inside</b> an open database transaction. It looks as if it would join the two, and it does not: a rollback cannot take the charge back. In addition the transaction holds its locks for as long as the bank needs. When the bank becomes slow, your database fills up with waiting transactions. Commit first, then call.`],
 ['ck', { k: 'choice', q: R`A program sends the email first and then commits “email sent”. It crashes in between, and the job runs again. What does the customer see, and what would the other order give?`, o: [
   [R`One email. In the other order also one`, false, R`One of them must go wrong in a crash.`],
   [R`Two emails. In the other order perhaps none`, true, R`Send first: at least once. Commit first: at most once. Without help from the email service there is no third choice.`],
   [R`No email. In the other order two`, false, R`The email left before the crash.`],
   [R`Two emails. In the other order exactly one`, false, R`If the crash comes after the commit and before the sending, none is sent.`]],
   hint: R`Play the crash between the two lines, in both orders.`, sol: R`Decide which mistake is cheaper. Two reminders are annoying. A missing ticket is worse. If the email service accepts a reference, send with the reference and repeat freely.` }]
]},

{ id: 'l7', lv: 3, title: 'Retry storms: 3 × 3 × 3 = 27', goal: 'Compute how retries multiply across layers and limit them with a budget.', b: [
 ['p', R`The database of the ticket service is a little too slow this morning. The storage service tries three times. The order service, which calls it, also tries three times. So does the gateway. Every team made a reasonable choice. One tap on a phone now causes 27 database calls. The database was at 100% and is now asked for 2,700%.`],
 ['viz', 's02_amp', 'Three layers, three tries. Now set 5 layers. Then switch on the budget. After that, set the failures to 50% and compare with 100%.'],
 ['rule', 'Retries multiply', R`With $L$ layers that each make up to $r$ tries, a complete failure at the bottom gives $$r^L \text{ calls per user request.}$$ If a call fails with probability $p$, one layer makes on average $\frac{1 - p^r}{1 - p}$ calls. So at small $p$ retries cost almost nothing, and at large $p$ they cost everything. They hurt exactly when it hurts most.`],
 ['ex', 'Healthy, half broken, broken', R`One layer, $r = 3$.`, [
   R`$p = 0.01$: $(1 - 0.000001)/0.99 \approx 1.01$ calls. One percent more load, and only one request in a million still fails.`,
   R`$p = 0.5$: $(1 - 0.125)/0.5 = 1.75$ calls.`,
   R`$p = 1$: 3 calls.`,
   R`Three layers with $p = 1$: 27. With $p = 0.5$: about 2, because the lowest layer repairs most failures and the upper layers see few.`,
   R`Check the danger: a server that fails <b>because</b> of load sees $p$ rise, which raises the load, which raises $p$. That is a circle ✓. Chapter 6 shows an outage that feeds itself this way.`]],
 ['h', 'Three brakes'],
 ['p', R`<b>One layer retries.</b> Usually the one directly above the failure, because it knows most, or the one at the very top, because it knows the user’s patience. The others pass the error on, marked “do not retry, I already did”.`],
 ['p', R`<b>A retry budget.</b> Each client counts: retries may be at most 10% of its normal requests. In good times nobody notices. In a complete outage the load rises by a factor of 1.1 and not 3. Google’s book on site reliability describes this rule. It is easy to build as a bucket: each normal request adds 0.1 token, each retry takes a whole one.`],
 ['p', R`<b>Client-side throttling.</b> If most of my recent requests were refused, I stop sending some of them at all. The formula from the same book: refuse locally with probability $$\max\left(0,\ \frac{\text{requests} - K \cdot \text{accepts}}{\text{requests} + 1}\right),\quad K = 2.$$ With 1,000 requests and 200 accepted: $(1000 - 400)/1001 \approx 60\%$ never leave the client.`],
 ['trap', R`Forgetting the hidden layers. The user taps again: a layer. The browser repeats a GET on a broken connection: a layer. The proxy, the service mesh (helper proxies next to your programs, chapter 5), the HTTP library and the database driver may each have retries switched on by default. Draw the path and write the number of tries on each arrow. The product should be small.`],
 ['ck', { k: 'num', q: R`Four layers each make up to 2 tries. The bottom fails completely. How many calls reach it for one user request?`, a: 16, l: 'calls', hint: R`Multiply, do not add.`, sol: R`$2^4 = 16$.`, miss: [[8, R`You added $4 \times 2$. Each try of an upper layer starts all tries below again.`]] }],
 ['ck', { k: 'choice', q: R`A client sends 5,000 requests per second. Its retry budget is 10%. The server fails completely. How many requests per second does the server see from this client, and what happens to the rest of the failed calls?`, o: [
   [R`15,000, because each is tried three times`, false, R`That is without the budget.`],
   [R`5,500, and the others return an error at once`, true, R`500 retries per second are allowed. The other failures are reported without a second try.`],
   [R`500, because only the budget is sent`, false, R`Normal requests are not limited by the retry budget.`],
   [R`5,000, because a budget forbids retries in an outage`, false, R`It limits them. It does not forbid them.`]],
   hint: R`Normal requests plus at most 10%.`, sol: R`$5000 \times 1.1 = 5500$. Failing fast is the point: a complete outage cannot be repaired by asking more often.` }]
]},

{ id: 'l8', lv: 3, title: 'Circuit breakers', goal: 'Trace the three states and decide when a breaker helps and when it harms.', b: [
 ['p', R`The service that prints seat maps is down. For every customer your program waits 300 ms, fails, waits, fails again. You know that it is down. You have known it for the last 4,000 calls. Why ask again?`],
 ['p', R`A <b>circuit breaker</b> remembers. After several failures it stops calling and answers “no” immediately. After a pause it lets <b>one</b> test call through. If that works, traffic returns.`],
 ['viz', 's02_breaker', 'Press Run. Which callers wait and which are refused at once? Then set the pause to 15 and look at how late the recovery is noticed.'],
 ['rule', 'Three states', R`<b>Closed</b>: calls pass, failures are counted.<br><b>Open</b>: calls are refused at once, for a set time.<br><b>Half-open</b>: a few test calls. Success closes the breaker, failure opens it again.<br>It helps both sides: your callers do not wait, and the sick service gets rest.`],
 ['p', R`An instant “no” is useful only if you have something to do with it. What does the customer get while the breaker is open? A list of free seats without the picture. A saved copy from this morning, marked as old. Or an honest “not available right now”. This is the <b>fallback</b>. Choose it with the product team before the outage. And keep it simple: a fallback that calls another busy service moves the outage to a new place.`],
 ['ex', 'Choose the limits', R`Normal: 500 calls per second, 0.2% fail. The breaker should open in a real outage and never by chance.`, [
   R`“5 failures in a row” with $p = 0.002$: chance per position $0.002^5 = 3.2 \times 10^{-14}$. Practically never by chance, if failures are independent.`,
   R`But an outage in which 60% fail (not all) rarely gives long rows: 5 in a row has the chance $0.6^5 \approx 0.08$, so at 500 per second it opens within a fraction of a second. Fine here. At 1 call per minute it could take half an hour.`,
   R`“More than 50% failed in the last 10 seconds, and at least 20 calls” works for all rates. The minimum stops 1 failure out of 1 from opening it.`,
   R`Pause: 5 seconds, plus a random part, so that 200 clients do not test at the same moment.`,
   R`Check: does a 404 count as a failure? No. It is a correct answer. Only timeouts, refused connections and 5xx count ✓.`]],
 ['trap', R`One breaker for something that has many parts. A partner has 20 shards, and shard 7 is down. 5% of the calls fail, all of them for the same customers. A breaker around the whole partner either never opens, or it opens and blocks the 95% that work. Put the breaker where things fail together: per server, per shard, per region. This is why some engineers prefer a retry budget or client-side throttling: they react in proportion and not in jumps.`],
 ['ck', { k: 'choice', q: R`A breaker around the address checking service is open. A customer wants to buy. What should the shop do?`, o: [
   [R`Refuse the purchase with an error`, false, R`An optional check would stop all sales.`],
   [R`Accept, mark the address as unchecked, and check it later from a stored task`, true, R`The purchase does not depend on the check at this moment. It is recorded that something is still open.`],
   [R`Call the service anyway, because this customer is important`, false, R`Everyone is important. That is how a breaker gets worn away.`],
   [R`Wait until the breaker closes`, false, R`It could take minutes. Not waiting was the purpose.`]],
   hint: R`Is the check needed <b>now</b>?`, sol: R`A breaker is only half of the design. The other half is what you do without the service.` }],
 ['ck', { k: 'choice', q: R`The breaker is half-open and lets <b>all</b> traffic through as the test. 2,000 calls per second hit a service that has just restarted with a cold cache. What is likely?`, o: [
   [R`The service gets warm faster`, false, R`At a rate it cannot carry cold, it falls over again.`],
   [R`It falls over, the breaker opens, and this repeats`, true, R`Let one or a few calls through, then raise the share step by step.`],
   [R`The breaker closes and all is well`, false, R`Only if the service can carry full load at once.`],
   [R`The calls are spread out by the breaker`, false, R`A breaker does not spread anything.`]],
   hint: R`What can a freshly started service carry?`, sol: R`Recovery is a dangerous moment. Return the load gently: a few test calls, then 10%, 30%, 100%.` }]
]},

{ id: 'l9', lv: 3, title: 'Bulkheads: keep the leak in one room', goal: 'Size separate pools so that one slow partner cannot stop everything.', b: [
 ['p', R`A ship is divided into rooms with strong walls. If one room floods, the ship still floats. These walls are called <b>bulkheads</b>. Most programs have none: all requests share one pool of 100 threads or connections. A picture service that nobody would miss becomes slow, and suddenly nobody can buy a ticket.`],
 ['viz', 's02_bulk', 'Raise the answer time slowly. At which value do ticket sales begin to suffer? Then build the wall.'],
 ['rule', 'Little’s law', R`Places in use = arrivals per second × time each one stays: $$L = \lambda \times W$$ It holds for every stable system, whatever the distribution. When $W$ of one partner grows from 50 ms to 5 s, its need for places grows 100 times, although the traffic is the same.`],
 ['ex', 'Find the breaking point', R`100 places. Buying: 400 per second, 50 ms each. Pictures: 100 per second.`, [
   R`Buying needs $400 \times 0.05 = 20$ places.`,
   R`80 places are left for pictures. The limit is $100 \times W = 80$, so $W = 0.8$ s.`,
   R`At 2 s, pictures want 200 places. Everything together wants 220 of 100. Only $100/220 \approx 45\%$ of all requests get through, <b>also of the buyers</b>.`,
   R`With a wall (20 places for pictures): buying is safe at any $W$. Pictures get $20/200 = 10\%$ through at 2 s, and the rest get an instant “no picture”.`,
   R`Price: in normal times pictures need $100 \times 0.05 = 5$ of their 20 places, so 15 are idle ✓. Idle places are what the insurance costs.`]],
 ['p', R`The simplest wall is a counter (a <b>semaphore</b>): at most 20 calls to this partner at a time, and number 21 is refused at once. It must not wait, or the queue in front of the counter becomes the new flood. Walls can also separate <b>customers</b> (one loud customer cannot take all places), <b>kinds of work</b> (reports and purchases), or whole <b>copies of the system</b>: each group of customers gets its own cell, and a fault in one cell reaches only that group.`],
 ['trap', R`Two pools in the program, and one database behind both. The reports have their own 20 threads now, and their queries still take all of the disk. A wall protects only the resource it divides. Follow the request to the end and ask at each resource: is this shared?`],
 ['ck', { k: 'num', q: R`A partner normally answers in 40 ms, and you call it 250 times per second. How many places (calls at the same time) are in use on average?`, a: 10, l: 'places', hint: R`Seconds, not milliseconds.`, sol: R`$250 \times 0.04 = 10$. A limit of 20 to 30 leaves room for bursts and still stops a flood.`, miss: [[10000, R`You used 40 in place of 0.04 seconds.`]] }],
 ['ck', { k: 'num', q: R`You allow at most 30 calls at a time to a partner and call it 100 times per second. From which answer time in ms on are calls refused (on average, without bursts)?`, a: 300, l: 'ms', hint: R`Solve $100 \times W = 30$.`, sol: R`$W = 30/100 = 0.3$ s $= 300$ ms.`, miss: [[3000, R`$30/100 = 0.3$ s, which is 300 ms.`]] }]
]},

{ id: 'l10', lv: 4, title: 'Deadlines that travel', goal: 'Pass a time budget through a chain of services and stop work that nobody will read.', b: [
 ['p', R`A ticket request goes through four services. Each has a timeout of 3 seconds. The user’s phone gives up after one. On a slow evening the last service works at 100%, and nearly all its answers are for people who left long ago. It is busy and useless.`],
 ['viz', 's02_deadline', 'First tab: at which step does the work become pointless, and who knows it? Second tab: which numbers does each service subtract?'],
 ['rule', 'One deadline for the whole operation', R`The first service sets the end time. Each one passes on the time that is <b>left</b>: $$\text{left}_{\text{next}} = \text{left} - \text{used so far} - \text{reserve for my own answer}$$ Before each expensive step: is enough left? If not, stop <b>before</b> spending. gRPC does this for you: the header <code>grpc-timeout</code> carries the remaining time.`],
 ['p', R`Why send “500 ms left” and not “until 14:05:03.200”? Because the clocks of two machines differ. With a remaining time, only the travel time of the message is not counted, a millisecond or so. With an end time, a clock that is 400 ms wrong eats the budget. In a queue where messages lie for minutes it is the other way round: there the remaining time would stand still while the message waits, so use an end time and accept the small clock error.`],
 ['ex', 'Divide 1,000 ms', R`Gateway → Tickets → Seat plan → Database. The gateway keeps 50 ms for its answer and has used 10. Tickets uses 120 ms and keeps 40. The seat plan needs 30 ms before it asks the database and keeps 20.`, [
   R`Gateway passes on: $1000 - 10 - 50 = 940$ ms.`,
   R`Tickets passes on: $940 - 120 - 40 = 780$ ms.`,
   R`Seat plan passes on: $780 - 30 - 20 = 730$ ms to the database, as a statement timeout.`,
   R`May the seat plan try the database twice? With 400 ms per try: $800 \gt 730$, so the second try gets only what is left, 330 ms. Is that above the usual answer time? If not, do not start it.`,
   R`Check: whatever happens below, the gateway answers within 1,000 ms ✓. And when it cannot, everyone stops at about the same time.`]],
 ['p', R`The other half is <b>cancelling</b>. When the user leaves, the gateway cancels its call, and this travels down the chain. Each service must listen: check a flag inside long loops, cancel the database query, stop child tasks. What cancelling cannot do is undo. If the transaction is committed, it stays. So after a cancelled write the outcome is unknown, like after a timeout.`],
 ['p', R`Some work must <b>not</b> be cancelled. After the bank has been charged, saving the ticket must go on even if the user is gone. Cut the connection between the two at this point: start the saving with its own time limit, independent of the request.`],
 ['trap', R`A budget that looks right and that a queue defeats. The service receives the request, puts it into its internal queue for 600 ms, and starts the clock only when a worker takes it. Start the clock when the request <b>arrives</b>, and look at it again when the worker begins. Requests that are out of time should be thrown away there, which costs microseconds.`],
 ['ck', { k: 'num', q: R`A service receives a request with 800 ms left. It waits 250 ms in a queue and then works 100 ms. It keeps 50 ms for its own answer. How many ms may it pass on?`, a: 400, l: 'ms', hint: R`Everything since the arrival counts.`, sol: R`$800 - 250 - 100 - 50 = 400$ ms.`, miss: [[650, R`The time in the queue counts too.`], [450, R`Keep the reserve for your own answer.`]] }],
 ['ck', { k: 'choice', q: R`A payment service has just received “charged” from the bank. Now the caller’s cancel signal arrives, and the row “done” is not saved yet. What is right?`, o: [
   [R`Stop at once, because the caller is gone`, false, R`Money was taken and nothing is recorded. The worst place to stop.`],
   [R`Charge back the money at once`, false, R`The customer may well want the ticket. The cancel only says that this connection ended.`],
   [R`Ignore the signal, finish the save with a time limit of its own, then stop`, true, R`After an effect outside, recording it is not optional.`],
   [R`Answer the caller with an error, so that they try again`, false, R`Nobody is listening. And a retry is safe only if the state was saved.`]],
   hint: R`Which facts exist only in this process’s memory at the moment?`, sol: R`Cancel before the point of no return, never between the effect and its record. If the save fails too, the “started” row and the clean-up job repair it.` }]
]},

{ id: 'l11', lv: 4, title: 'Exactly once is an end-to-end property', goal: 'Prove that no network can deliver exactly once, and show where the effect of “once” really comes from.', b: [
 ['p', R`A product page says: “Our queue guarantees exactly-once delivery.” Your consumer reads a message, charges a card, and crashes before it says “done”. What will the queue do? If it sends the message again, the card may be charged twice. If it does not, the work may be lost. The queue <b>cannot know</b> which is right. The missing fact is not in the queue.`],
 ['rule', 'Why it is impossible in the network', R`Suppose a protocol needs $n$ messages so that both sides are <b>sure</b> of the result, and $n$ is the smallest such number. The last message can be lost. Its sender cannot know whether it arrived, so it must be sure without it. Then the protocol works with $n - 1$ messages, which contradicts “smallest”. So no finite number of messages gives certainty on both sides over a lossy network. This is the <b>two generals problem</b>.`],
 ['p', R`What remains are two honest choices. <b>At most once</b>: send, never repeat. Things may be lost. <b>At least once</b>: repeat until confirmed. Things may come twice. Nothing else can be <b>delivered</b>.`],
 ['p', R`But delivery is not the goal. You care about the <b>effect</b>: one charge, one ticket. That can be reached: deliver at least once, and make the effect recognise repeats. The recognising must happen at the end that owns the effect, in the same atomic step as the effect. This is an old insight. Saltzer, Reed and Clark called it the <b>end-to-end argument</b> in 1984: a function that needs the knowledge of the endpoints cannot be completed by the layers in between. They can make it faster. They cannot make it true.`],
 ['ex', 'Follow the promise through the layers', R`A purchase passes TCP, a queue that removes duplicates, a consumer and a database. Where can a double effect still come in?`, [
   R`TCP removes repeated packets within one connection. After a reconnect the client sends the request again: a repeat TCP cannot see.`,
   R`The queue removes repeats with the same message ID within, say, 5 minutes. The client was offline for 10 minutes: a repeat the queue does not recognise.`,
   R`The consumer finishes the work and crashes before confirming. The queue sends the message again: a repeat the queue itself <b>causes</b>.`,
   R`The database has a unique rule on the purchase ID, written in the same transaction as the ticket. All three repeats end here.`,
   R`Conclusion: the last check alone is enough. The others only save work ✓. So build the last one first.`]],
 ['p', R`And systems that do advertise “exactly once”? Read the border. Kafka’s transactions, for example, make “read, process, write” atomic when input, output and position are <b>all in Kafka</b>. That is real and useful. It ends where you call a bank.`],
 ['h', 'The price of remembering'],
 ['viz', 's02_dedup', 'Keep keys for 24 hours, then for 7 days. Then ask: what is the longest time after which a repeat can still arrive in your system?'],
 ['p', R`Remembering every ID is expensive. Three ways to need less: <b>Sequence numbers</b>: if each sender numbers its messages and sends them in order, one number per sender is enough (“I have seen everything from sender 9 up to 4,711”). <b>Natural idempotence</b>: “set seat 14 to sold for purchase K7” needs no list at all, because the seat itself remembers. <b>Keep the ID on the result</b>: the ticket row has a unique column <code>purchase_id</code>, so the memory lives exactly as long as the ticket.`],
 ['trap', R`Checking for duplicates in a separate cache: <code>if redis.add(id): charge()</code>. Crash after the add and before the charge: the ID is known, the work was never done, and every retry is turned away. You have built “at most once” and believe it is “exactly once”. The mark and the effect must be saved together, or the mark must say “started” and lead to a rescue.`],
 ['ck', { k: 'choice', q: R`A consumer does: (1) read the message, (2) in <b>one</b> database transaction insert the message ID into a unique column and add 20 points to the account, (3) confirm to the queue. It crashes between 2 and 3. What is the final result?`, o: [
   [R`40 points, because the message comes again`, false, R`It does come again. But the insert of the same ID fails, and the transaction with the 20 points rolls back.`],
   [R`20 points`, true, R`The repeat finds its ID, changes nothing and is confirmed.`],
   [R`0 points, because the confirmation is missing`, false, R`The transaction was committed. The queue has no power over it.`],
   [R`It depends on whether the queue offers exactly-once delivery`, false, R`No. This consumer is right with any queue that repeats.`]],
   hint: R`What happens to the points when the insert of the ID fails?`, sol: R`ID and effect live and die together. That is the whole secret of “exactly once”.` }],
 ['ck', { k: 'num', q: R`You remember each request ID for 48 hours. 500 requests per second arrive, and each entry needs 100 bytes. How many GB is that (decimal, to 2 decimals)?`, a: 8.64, l: 'GB', hint: R`48 hours are 172,800 seconds.`, sol: R`$500 \times 172{,}800 = 86{,}400{,}000$ entries. Times 100 bytes $= 8.64 \times 10^9$ bytes $= 8.64$ GB.`, miss: [[86.4, R`That is the number of entries in millions.`]] }]
]}
],
practice: [
 [1, R`For each call decide: retry freely, retry only with a key, or do not retry. (a) read the timetable, timeout. (b) “cancel ticket 5”, timeout. (c) “add 1 to the number of visitors”, timeout. (d) “buy a ticket”, answer 422. (e) “buy a ticket”, connection refused.`, R`Two questions: did it perhaps happen? Would twice be harmful?`, R`(a) Freely, reading changes nothing. (b) Freely: after the first time it is cancelled, and a second “already cancelled” counts as success. (c) With a key if the number must be exact. If it is only a rough statistic, decide which error you prefer. (d) Do not retry, the request itself is wrong. (e) Retry is safe even without a key, because no connection means that the request never left. Be careful behind proxies: “refused” may then come from the second leg, but still before the work began.`],
 [1, R`A colleague says: “We set the timeout to 60 seconds, so we never lose an answer.” Explain in three sentences with numbers what happens at 100 requests per second when the partner hangs.`, R`Little’s law.`, R`Each request then waits 60 seconds, so $100 \times 60 = 6000$ requests wait at the same time. Each holds memory and usually a thread or a connection, and most servers have a few hundred of them, so after a few seconds nothing works any more, not even pages that do not need the partner. With a timeout of 500 ms there would be 50 waiting requests, and the rest of the site would run on.`],
 [2, R`Find the bug:<pre class="code"><code>def buy(cart):
    for attempt in range(3):
        key = uuid4()
        try:
            return api.post("/tickets", cart, key=key, timeout=1)
        except (Timeout, ServerError, ClientError):
            sleep(1)</code></pre>Name four problems.`, R`Look at the key, the exceptions, the pause and the end.`, R`(1) The key is made inside the loop, so each try is a new purchase. Create it before the loop, better when the page is opened. (2) <code>ClientError</code> (4xx) is retried, although the same request will be wrong again. (3) The pause is fixed at 1 s without a random part, so all clients come back in step. (4) After three failures the function returns nothing. The caller cannot tell “unknown” from “did not happen”. It should raise an error that says “unknown” and carries the key, so that someone can look it up.<br>Also: it sleeps after the last try for nothing, and it ignores <code>Retry-After</code>.`],
 [2, R`Your API saves the answer under the key, including errors. A customer’s first try failed with 500 because of a bug. You fix the bug. Every retry with the same key still gives 500. What rules should you have for which answers are saved?`, R`Ask for each answer: is it the final truth about this wish?`, R`Save answers that are <b>final</b> for this wish: success, and refusals that come from the business (card refused, train full). Do not save answers that say nothing about the wish: validation errors before the work began (nothing happened, the client may correct and send again, possibly even with the same key if you do not store the hash yet), 429, 503. For a 500 in the middle of the work, keep the state “started” and not “done”, so the next try or the clean-up job continues from the last safe step.<br>Some providers do save a 500 as well. That is simple and strict (never do anything twice) but forces the client to use a new key after it has checked what happened. Both are defensible, if they are documented.`],
 [3, R`Three services call each other in a row: A → B → C. C is overloaded and answers 503. A tries 4 times, B tries 3 times. (a) How many calls does C get per user request at 100% failures? (b) You may change one team’s code this week. Which, and to what? (c) What would B have to tell A?`, R`Multiply. Then ask who knows best.`, R`(a) $4 \times 3 = 12$.<br>(b) Take A’s retries away for errors that come from below B, or let B alone retry with a budget of 10%. Then C gets at most about 1.1 times the normal load. If only B can be changed: B stops retrying on 503 and passes the error on, and C gets 4 calls. Better still, B uses a budget and in addition returns errors as “not retryable”.<br>(c) B must mark the error: “C is overloaded, I have already tried, do not repeat, come back after 5 s”, for example 503 with <code>Retry-After</code> and a field <code>"retryable": false</code>. Without that sign A cannot tell a dropped packet, where a retry helps, from an overload, where it harms.`],
 [3, R`At <code>started</code> your clean-up job repeats the bank call with the same reference after 60 seconds. One day the bank is slow and answers after 70 seconds. Describe exactly what happens with the original worker and the job, and why nothing goes wrong, or what is missing if it does.`, R`Two processes are now working on K7. Who may save?`, R`At 60 s the job sees “started”, raises the attempt number from 1 to 2 with a conditional UPDATE and sends the charge again with reference K7. At 70 s the bank finishes the first call. Its idempotency makes the second call return the same result: one charge. Now both processes want to save ticket and “done”.<br>If saving has the condition <code>attempt = my attempt</code>, the first worker (attempt 1) changes zero rows and rolls back, the job (attempt 2) saves. One ticket. Without the condition both insert a ticket: two tickets for one charge, unless <code>purchase_id</code> is unique on the ticket table. So you need the reference at the bank <b>and</b> a unique rule or a fencing number at home. A strong answer has both, because either alone covers only one side.`],
 [3, R`A breaker opens when more than 50% of the calls in 10 seconds fail. Your partner has two data centres, and the balancer sends you to them in turn. One of them dies. What does the breaker do? Design something better.`, R`Which share fails? What fails together?`, R`Half of the calls fail, around 50%. The breaker flips between closed and open by chance: sometimes everything is refused although half would work, sometimes half of the calls fail. The breaker stands at the wrong border. What fails together is a data centre, so keep a breaker (or simply a health score) <b>per data centre or per server</b>, and let the balancer avoid the bad one. Then nearly 100% work, if the remaining half can carry the load. Check this capacity, otherwise you have moved the overload. And let one test call per few seconds go to the dead side to notice its return.`],
 [3, R`Buying uses 300 calls per second at 60 ms, search 50 per second at 400 ms, and reports 2 per second at 8 s. Compute the places each needs. You have 100 places in total. Propose walls and justify them. What happens in each room when its partner becomes 5 times slower?`, R`Little’s law three times. Leave room for bursts where it matters.`, R`Buying: $300 \times 0.06 = 18$. Search: $50 \times 0.4 = 20$. Reports: $2 \times 8 = 16$. Together 54 of 100.<br>Proposal: buying 50, search 34, reports 16 or fewer. Buying gets the largest reserve, because it earns the money: $50/18 \approx 2.8$ times normal. Reports have no reserve. Better, move them out of the request path into a queue with 8 workers, because nobody needs a place while waiting for a report.<br>5 times slower: buying would need 90, gets 50, so 56% get through, and search and reports do not notice. Search needs 100, gets 34: 34%. Reports need 80, get 16: 20%, and buying is untouched. Without walls, a report slowdown alone would need $18 + 20 + 80 = 118$ of 100 and would already hurt the buyers.`],
 [4, R`Prove or disprove: “If every service in a chain is idempotent, and every caller retries until it gets an answer, each effect happens exactly once.” State the hidden assumptions, and give a counterexample for each one you drop.`, R`What if a caller dies? What if the key changes on the way? What if the memory is limited?`, R`With hidden assumptions it is true. They are:<br>(1) <b>Someone always retries.</b> If the caller dies between two steps, nobody retries, and the later effects happen zero times. Example: A charges and dies before it calls the ticket service. Needs a durable record of the intention and a rescuer.<br>(2) <b>The same identity travels through the whole chain.</b> If B makes a new random ID for its call to C on each try, C sees different wishes. Derive the lower ID from the upper one, for example K7/charge.<br>(3) <b>The memory outlives all repeats.</b> If C forgets after 24 h and a queue is replayed after 3 days, the effect happens twice.<br>(4) <b>Same input for the same key.</b> If the price is looked up again at each try, the second try means something else. Fix the input at the first step.<br>(5) <b>Mark and effect are atomic</b> in every service. Otherwise a crash between them gives zero or two.<br>So: at least once from durable retries, at most once from atomic recognition, and both only under these five conditions. A weak answer says “true, that is what idempotent means”.`],
 [4, R`A service gets 1,000 requests per second. In 2% of the calls the partner answers slowly (1.2 s in place of 50 ms), independent of the caller. You consider: timeout 200 ms with one retry. Compute the added load, the share of calls still failing, and the average time of a call. Then assume that the slowness is caused by load: the partner’s share of slow answers is $0.02$ up to 1,050 calls per second, and rises to $0.5$ above. What happens now?`, R`First as a chance, then as a feedback loop.`, R`<b>Independent.</b> 2% get a second try: 20 more calls per second, 2% more load. Still failing: $0.02^2 = 0.0004$, 0.04%. Average time: $0.98 \times 50 + 0.02 \times (200 + 0.98 \times 50 + 0.02 \times 200) = 49 + 0.02 \times 253 = 54$ ms, in place of $0.98 \times 50 + 0.02 \times 1200 = 73$ ms. Excellent.<br><b>Caused by load.</b> With 1,020 calls per second we are below 1,050, so it is stable. Now a short peak lifts the traffic to 1,100. The slow share jumps to 0.5. Half of the calls are retried: $1100 \times 1.5 = 1650$ calls per second. The peak ends, traffic returns to 1,000, but with $p = 0.5$ the retries keep the load at $1000 \times 1.5 = 1500 \gt 1050$. The slow state holds itself up. Without retries it would have ended with the peak. This is a metastable failure (chapter 6).<br>With a budget of 10%: $1000 \times 1.1 = 1100$, still above 1,050! So the budget must be smaller than the reserve, here below 5%. A strong answer notices that a budget is not automatically safe. It has to fit the spare capacity.`]
]});
}
