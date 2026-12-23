{
COURSE.push({ id: 'c3', num: '3', title: 'Ways to talk', blurb: 'Calls, tasks, events, webhooks, streams and batches: what each is good for, what each costs, and how the bytes look. The running example is a bakery chain.', lessons: [

{ id: 'l1', lv: 1, title: 'Must I wait for the answer?', goal: 'Decide for each piece of work whether the caller waits, hands it over, or announces a fact.', b: [
 ['p', R`A bakery takes orders for cakes. When you press “order”, its program checks the oven plan, sends you a text message and updates the statistics. One Friday the text message company has a fault. From then on nobody can order a cake. The ovens are fine.`],
 ['p', R`The program waited for something that the customer did not need. So the first question for every piece of work is: <b>does the caller need the result before it can go on?</b>`],
 ['viz', 's02_wait', 'Play the first tab to the end. Before you open the second, decide yourself which of the three calls the customer must wait for.'],
 ['rule', 'Four ways to hand over work', R`<table class="t"><thead><tr><th>Way</th><th>You say</th><th>Use it when</th><th>You must still decide</th></tr></thead><tbody><tr><td><b>Call</b></td><td>“Tell me now”</td><td>the answer decides what happens next</td><td>how long to wait, what to do with silence</td></tr><tr><td><b>Task</b></td><td>“Please do this, sometime soon”</td><td>one worker should do it later</td><td>where it is stored, who retries, how late is too late</td></tr><tr><td><b>Event</b></td><td>“This happened”</td><td>several readers may care</td><td>meaning, order, how long it is kept</td></tr><tr><td><b>Webhook</b></td><td>“This happened” to another company</td><td>they cannot read your log</td><td>proof of origin, repeats, history</td></tr></tbody></table>`],
 ['ex', 'What waiting costs in availability', R`Taking an order calls four other services, one after another. Each works 99.9% of the time, independently.`, [
   R`All four must work: $0.999^4 \approx 0.996$.`,
   R`One service at 99.9% fails about 43 minutes in a month of 30 days.`,
   R`Four in a chain: $0.4\%$ of 43,200 minutes, about 173 minutes.`,
   R`Move three of them behind a queue. Now an order needs only one other service, plus the queue.`,
   R`Check: the queue must be more reliable than what it hides. If the queue is down 2% of the time, you made things worse ✓.`]],
 ['trap', R`Answering “accepted” while the task exists only in the memory of the program. The next restart deletes it, and the customer was told yes. A <b>202</b> or a “thank you” is honest only after the task is written somewhere that survives a restart, on more than one machine if it matters. And a queue does not create time: if work arrives faster than it is done, the delay grows for ever.`],
 ['p', R`The same question decides whether to split a program into services at all. Inside one program, “reserve the oven slot and save the order” can be one database <b>transaction</b>: both changes happen, or neither. Across two services it becomes a call that can stay silent. Split when teams, scaling or safety demand it. A function call does not get better by travelling through a network.`],
 ['ck', { k: 'choice', q: R`A cinema sells a seat. Which work must finish <b>before</b> the customer sees “booked”?`, o: [
   [R`Sending the ticket by email`, false, R`It can follow. Show the ticket on the screen and send the email from a task.`],
   [R`Marking the seat as taken in the database`, true, R`Without it, “booked” is a lie: the next customer could get the same seat.`],
   [R`Adding loyalty points`, false, R`A few seconds later is fine.`],
   [R`Telling the popcorn stand how many people to expect`, false, R`An event. The popcorn stand may even be offline.`]],
   hint: R`Which of them makes the sentence “booked” true?`, sol: R`Wait for exactly the work that the answer promises. Everything else goes into a stored task or event.` }],
 ['ck', { k: 'num', q: R`A request needs 5 other services in a chain, each 99.8% available and independent. What is the availability of the request in percent, to 2 decimals?`, a: 99.0, l: '%', hint: R`$0.998^5$`, sol: R`$0.998^5 \approx 0.99004$, so about 99.00%. Five small gaps add up to 1%.`, miss: [[99.8, R`That is one service. All five must work.`]] }]
]},

{ id: 'l2', lv: 2, title: 'Calling a function that is far away', goal: 'Explain what RPC and gRPC generate for you and what they cannot hide.', b: [
 ['p', R`In a program you write <code>slots = plan.free_slots(day)</code>. Wouldn’t it be nice if this worked when <code>plan</code> runs on another machine? This is the idea of <b>RPC</b>, remote procedure call: make a network request look like a function call.`],
 ['p', R`<b>gRPC</b> is the best-known system of this kind. You describe the functions and messages once, in a small file:`],
 ['p', R`<pre class="code"><code>syntax = "proto3";
service OvenPlan {
  rpc FreeSlots (FreeSlotsRequest) returns (FreeSlotsReply);
  rpc WatchOven (WatchRequest) returns (stream OvenState);
}
message FreeSlotsRequest {
  string day = 1;              // 1 is the field number, not a value
  optional int32 size_cm = 2;  // "not sent" differs from 0
}
message FreeSlotsReply { repeated string start_times = 1; }</code></pre>`],
 ['p', R`A compiler turns this into code for Go, Java, Python and others: the message types, a <b>client stub</b> (an object with the function <code>FreeSlots</code>) and an empty server to fill in. The message format is <b>Protocol Buffers</b>, compact and binary. The transport is HTTP/2, so many calls share a connection.`],
 ['rule', 'What gRPC adds to plain HTTP', R`<b>Four kinds of calls</b>: one question and one answer; one question and a stream of answers; a stream of questions and one answer; streams both ways.<br><b>Deadlines</b>: the remaining time travels with the call.<br><b>Status codes</b> of its own: 17 of them, such as <code>UNAVAILABLE</code>, <code>DEADLINE_EXCEEDED</code>, <code>ALREADY_EXISTS</code>.<br><b>Cancelling</b>: if the caller gives up, the server is told.`],
 ['an', R`A stub is a hotel telephone with the button “Reception”. You need not know the number or the wiring. But the line can still be dead, the receptionist can be busy, and you can hang up without knowing whether your wake-up call was noted. A real person standing next to you has none of these problems.`],
 ['ex', 'A far function is not a near function', R`Compare a call inside the program with a call to another machine in the same building.`, [
   R`Inside the program: about 5 nanoseconds. Over the network: about 500,000 nanoseconds (0.5 ms).`,
   R`Ratio: 100,000 to 1. A loop with 2,000 calls takes 10 microseconds near and 1 second far.`,
   R`So design far functions <b>coarse</b>: <code>FreeSlots(week)</code> in place of seven calls with one day each.`,
   R`The near call has two outcomes: result or error. The far call has a third: no answer, and no idea whether it ran.`,
   R`Check your stub: does the code show a deadline and handle “unknown”? If not, the pleasant look has hidden the hard part ✓.`]],
 ['trap', R`Forgetting the deadline. gRPC does <b>not</b> set one for you by default, so a call can wait for ever and keep its memory and its place. Set a deadline on every call. Also check your clients: a web page cannot speak native gRPC. It needs gRPC-Web and a translating proxy, which today supports single answers and server streams only.`],
 ['ck', { k: 'choice', q: R`A colleague replaces a local function that is called 300 times per page by a gRPC call to a service 0.5 ms away. The calls run one after another. What will users notice?`, o: [
   [R`Nothing, because gRPC is binary and very fast`, false, R`The format saves microseconds. The travel costs 0.5 ms each time.`],
   [R`About 150 ms more per page`, true, R`$300 \times 0.5 = 150$ ms, before the service has done any work.`],
   [R`About 0.5 ms more per page`, false, R`Only if all 300 were sent as one call or fully in parallel.`],
   [R`Errors, because HTTP/2 allows at most 100 calls`, false, R`Many servers limit the number of calls <b>at the same time</b> to about 100. These come one by one.`]],
   hint: R`Multiply.`, sol: R`Make one call with a list of 300 items. A smaller message format never repairs a chatty design.` }],
 ['ck', { k: 'choice', q: R`Why does the message mark <code>size_cm</code> as <code>optional</code>?`, o: [
   [R`So that the server can tell “not sent” from “0”`, true, R`Without it, a missing number arrives as 0 and nobody can see the difference.`],
   [R`So that the compiler does not check its type`, false, R`The type is always checked.`],
   [R`Because all other fields are required`, false, R`In proto3 no field is required. Your server must check by itself.`],
   [R`To save the byte for the field number`, false, R`A field that is not set costs nothing in either case.`]],
   hint: R`What does a missing plain number look like to the receiver?`, sol: R`Plain proto3 fields have a default value (0, empty text, false). <code>optional</code> keeps the information “was it there?”. It is the missing-versus-empty question from chapter 2 again.` }]
]},

{ id: 'l3', lv: 2, title: 'Resources, procedures, queries', goal: 'Compare REST, RPC and GraphQL on one screen and name the price of each.', b: [
 ['p', R`The bakery app shows one screen: the order, the customer’s name, the cakes in it. The data lives in three places. How should the phone ask?`],
 ['viz', 's02_three', 'Same screen, three styles. For each tab, count round trips and say who decides which fields are sent.'],
 ['rule', 'Three styles in one sentence each', R`<b>Resource style (REST)</b>: the server publishes things with addresses, and everyone uses the same few methods on them.<br><b>RPC</b>: the server publishes functions.<br><b>GraphQL</b>: the server publishes a map of linked data, and the client writes a query for exactly the part it wants.`],
 ['p', R`<table class="t"><thead><tr><th></th><th>Resources, HTTP + JSON</th><th>gRPC</th><th>GraphQL</th></tr></thead><tbody><tr><td>Best for</td><td>strangers, public APIs</td><td>your own services</td><td>your own apps with many screens</td></tr><tr><td>Caching on the way</td><td>works by address</td><td>none built in</td><td>hard: mostly one address, POST</td></tr><tr><td>Trying it by hand</td><td>any tool</td><td>special tool</td><td>special tool, very comfortable</td></tr><tr><td>Too much or too little data</td><td>common</td><td>fixed per function</td><td>solved by the client</td></tr><tr><td>Cost of one request</td><td>known</td><td>known</td><td>decided by the client: needs limits</td></tr><tr><td>Errors</td><td>status code</td><td>gRPC status</td><td>often 200 with an <code>errors</code> list</td></tr></tbody></table>`],
 ['p', R`What does REST really mean? Roy Fielding described it in 2000 as a set of rules for large systems: client and server are separate, requests are stateless, answers say whether they may be cached, there may be layers in between, and all resources use one uniform interface in which answers contain <b>links</b> to the next possible steps. Most “REST APIs” follow the first rules and skip the links. That is often fine. Just say “HTTP API with resources” when you want to be exact.`],
 ['p', R`These styles are not versions of HTTP and do not exclude each other. All three can run over HTTP/2. A common layout is: JSON resources for partners, gRPC between internal services, and one endpoint per screen for the own app.`],
 ['trap', R`Changing the style to become faster without measuring. If a request takes 180 ms because of a slow database query, a compact message format saves perhaps 0.2 ms of it. Compare the same operation, with the same data, on warm connections, under the expected load.`],
 ['ck', { k: 'choice', q: R`You publish an API for thousands of unknown developers, from hobby scripts to banks. Which choice is easiest to defend, and why?`, o: [
   [R`gRPC, because it is the fastest`, false, R`Hobby scripts and web pages would need generated code and a proxy. The speed is rarely their problem.`],
   [R`GraphQL, because clients can ask for anything`, false, R`Unknown clients that can ask for anything also decide your costs. Possible, but you need strong limits.`],
   [R`HTTP with JSON resources, because every tool and language already speaks it`, true, R`For strangers, the lowest entry step matters most. You can offer more later.`],
   [R`WebSocket, because it works in both directions`, false, R`Most calls are simple questions. You would have to rebuild errors, caching and retries.`]],
   hint: R`What do you know about the callers? Nothing.`, sol: R`For unknown callers, choose what needs no special tools. For known callers, choose what their teams can run well.` }]
]},

{ id: 'l4', lv: 2, title: 'Is it ready yet? Four kinds of live updates', goal: 'Pick polling, long polling, server-sent events or WebSocket from the numbers.', b: [
 ['p', R`The cake is in the oven, and the phone should show when it is ready. HTTP lets only the client start a conversation. So how can the server bring news?`],
 ['viz', 's02_live', 'In each tab ask two questions: how old is the news when the phone hears it, and what happens after a tunnel?'],
 ['rule', 'Four ways', R`<b>Polling</b>: ask every few seconds.<br><b>Long polling</b>: ask, and the server holds the answer back until there is news or a time limit.<br><b>Server-sent events (SSE)</b>: one HTTP answer that never ends and carries many small messages, server to client only.<br><b>WebSocket</b>: a connection that starts as HTTP and becomes a two-way line.`],
 ['ex', 'What polling wastes', R`60,000 open apps ask every 5 seconds. Each order changes its state 4 times in 40 minutes.`, [
   R`Questions: $60{,}000 / 5 = 12{,}000$ per second.`,
   R`Real news: $60{,}000 \times 4 / 2400\,\text{s} = 100$ per second.`,
   R`So $100 / 12{,}000 \approx 0.8\%$ of the answers contain something new.`,
   R`With SSE there are 60,000 quiet open connections and 100 messages per second. At about 20 KB of memory each, that is 1.2 GB, on two or three small servers.`,
   R`Counter-check: with 60 orders per day, polling costs 12 requests per second. Nobody should build anything clever for that ✓.`]],
 ['p', R`Open connections bring new duties. A proxy closes lines that are silent for a minute, so send a tiny “still here” message regularly. A deployment cuts all of them, so the phones must reconnect at random moments and not all at once (chapter 5). And after every gap the client must <b>catch up</b>: it says the number of the last message it saw, and the server sends the rest.`],
 ['trap', R`Choosing WebSocket because it sounds modern. If news flows only from server to phone, SSE does the job with plain HTTP: the same sign-in, the same balancer, the same logs, and browsers reconnect by themselves. Take WebSocket when both sides talk often, as in chat, games or common editing.`],
 ['ck', { k: 'choice', q: R`A dashboard in an office shows sales figures that are calculated once per minute. 30 people look at it. What do you build?`, o: [
   [R`A WebSocket server`, false, R`A new kind of server for one number per minute.`],
   [R`Polling every 30 seconds with an ETag, so unchanged answers are 304`, true, R`One request per second in total. Nothing new to run.`],
   [R`Polling every 100 milliseconds, to be safe`, false, R`300 requests per second for a figure that changes once per minute.`],
   [R`Webhooks to the 30 browsers`, false, R`A browser has no address that a server could call.`]],
   hint: R`How old may the figure be, and how many people ask?`, sol: R`30 people every 30 seconds make 1 request per second. The simplest thing wins until the numbers change.` }]
]},

{ id: 'l5', lv: 3, title: 'GraphQL and the N+1 problem', goal: 'Count the queries a nested question causes and remove the multiplication.', b: [
 ['p', R`A client sends <code>{ orders(first: 20) { id customer { name city { name } } } }</code>. It looks like one question. In the server log there are 41 database queries. With 100 orders there are 201.`],
 ['p', R`The reason is how GraphQL servers work. Each field has a small function, a <b>resolver</b>. The resolver of <code>customer</code> gets one order and loads one customer. It does not know that 19 sisters run at the same moment. One query for the list, then one for every row: the <b>N+1 problem</b>. You find it in ORMs (libraries that turn rows into objects) and in loops with API calls as well.`],
 ['viz', 's02_nplus1', 'Set 100 orders and the deepest question. How many queries? What does the slider “orders” change in the lower bar?'],
 ['rule', 'The cure: collect, then ask once', R`Resolvers do not load. They put their ID on a list and wait. When nobody can continue, one query loads all IDs: <code>WHERE id IN (…)</code>. The cost changes from <b>per row</b> to <b>per level</b>. The usual tool is called a <b>data loader</b>. Create a new one for every request, so one user’s data is never served to another.`],
 ['viz', 's02_loader', 'Watch the row “waiting”. Which line would give a customer’s name to the wrong order if it relied on positions?'],
 ['h', 'The second problem: the client chooses your cost'],
 ['ex', 'An innocent-looking attack', R`<code>{ customers(first: 100) { orders(first: 100) { cakes(first: 100) { title } } } }</code>`, [
   R`Rows on level 1: 100. Level 2: $100 \times 100 = 10{,}000$. Level 3: $10^6$.`,
   R`With a data loader these are only 3 queries. But the server still builds an answer with a million titles, perhaps 30 MB.`,
   R`So grouping cures the number of queries. It does not cure the size.`,
   R`Defence: compute a <b>cost</b> before running, for example rows per level multiplied down, and refuse above a limit. Limit the depth. Count the rate limit in cost points and not in requests.`,
   R`Strongest for your own apps: <b>persisted queries</b>. The server knows the list of allowed queries, and clients send only a number ✓.`]],
 ['trap', R`Checking permissions only at the top. In a linked graph, <code>me { orders { bakery { owner { phone } } } }</code> walks from your own data to someone else’s in four steps. The check belongs to the type or the loader that reads the data, so that no path leads around it. Also watch your monitoring: GraphQL usually answers 200, even if half of the fields failed. Count the <code>errors</code> list.`],
 ['ck', { k: 'num', q: R`A page shows 40 orders. Each order loads its customer, and each customer loads its city. Everything is loaded one by one. How many database queries run, including the first?`, a: 81, l: 'queries', hint: R`One for the list, then one per row for each of the two levels.`, sol: R`$1 + 40 + 40 = 81$. With grouping: 3.`, miss: [[41, R`You counted the customers and forgot the cities.`], [80, R`Do not forget the query for the list itself.`], [3, R`That is with grouping.`]] }],
 ['ck', { k: 'choice', q: R`You add a data loader that is created once when the server starts and shared by all requests, “to use its cache better”. What is the worst consequence?`, o: [
   [R`The queries become larger`, false, R`A little, and that is harmless.`],
   [R`Users may see data that was loaded with someone else’s permissions, and old values`, true, R`The loader remembers what it has loaded. Shared between users, it becomes a cache without a permission check and without an end time.`],
   [R`The N+1 problem comes back`, false, R`Grouping still works.`],
   [R`The server cannot run two requests at once`, false, R`It can.`]],
   hint: R`What does a loader keep after the first load?`, sol: R`One loader per request. If you want a shared cache, build a real one, with keys that include the permissions and with an end time (Workbook 05).` }]
]},

{ id: 'l6', lv: 3, title: 'Webhooks: when the server calls you', goal: 'Build a webhook receiver that survives forgeries, replays, repeats and disorder.', b: [
 ['p', R`A customer pays on the page of a payment company. The bakery’s server wants to know. It could ask “paid?” every second for every open order. Better: the bakery gives the payment company an address, and the company sends a request there when something happens. This is a <b>webhook</b>: an API call in the reverse direction.`],
 ['viz', 's02_webhook', 'Four tabs, four situations. In the third tab the signature is right. What saves the bakery?'],
 ['rule', 'The receiver’s five steps', R`1. Take the <b>raw bytes</b> of the body, before any parsing.<br>2. Compute HMAC-SHA256 over <code>id.timestamp.body</code> with the shared secret and compare in constant time. (<b>HMAC</b> is a checksum that only someone with the secret can compute.)<br>3. Refuse if the time is more than about 5 minutes away.<br>4. Store the event with its ID as a unique key. If the ID exists, go to step 5.<br>5. Answer 2xx quickly. Do the real work from the stored copy.`],
 ['p', R`The layout with ID, time and body in the signed text follows <b>Standard Webhooks</b>, an open specification used by several companies. Others differ in details, so read their documents. The reasons are the same everywhere.`],
 ['ex', 'Why not work first and answer later?', R`The sender waits 10 seconds for an answer. Your work takes 2 seconds, but on Friday evenings 14.`, [
   R`Friday: the sender gives up after 10 s and marks the delivery as failed. Your work finishes 4 s later.`,
   R`The sender tries again. You do the work a second time. Two cakes.`,
   R`Your server now has twice the load on its worst evening, so everything gets slower still.`,
   R`Store first (5 ms), answer, work later: the sender is happy, and your own worker takes the time it needs.`,
   R`Check the crash cases: crash before the store, the sender repeats. Crash after the store, the row is still there for the worker ✓. No gap.`]],
 ['p', R`Do not trust the <b>order</b>. “Refunded” may arrive before “paid”, because the first delivery of “paid” failed and was repeated. Use a version or a time in the event, or treat the webhook only as a bell: when it rings, ask the API for the present state. That costs one more call and removes a whole class of errors.`],
 ['p', R`Do not trust the <b>delivery</b> either. Senders repeat for hours or days with growing pauses, then stop. Some never repeat. So run a job every hour that asks “list all events since my last known one” and fills the gaps. The webhook brings speed. The list brings completeness.`],
 ['trap', R`Parsing the JSON, writing it out again and checking the signature on the result. One space or a different order of keys changes every byte, and the check fails “sometimes”. The usual next step is worse: someone switches the check off “for now”. Also plan the change of secrets: accept two at a time during the switch.`],
 ['ck', { k: 'choice', q: R`A receiver checks the signature over the <b>body only</b>. The timestamp is sent in an unsigned header and must be fresh. How can an attacker replay an old captured message?`, o: [
   [R`They cannot, because the timestamp must be fresh`, false, R`The attacker may write any value into an unsigned header.`],
   [R`They put the present time into the header and send the old body and signature`, true, R`The signature covers only the body, so it is still right.`],
   [R`They compute a new signature`, false, R`They do not know the secret.`],
   [R`They must break TLS first`, false, R`They already have the message, for example from a log. They open their own connection to you.`]],
   hint: R`Which parts can be changed without breaking the signature?`, sol: R`Whatever you rely on must be inside the signed text. That is why the ID and the time are signed together with the body.` }],
 ['ck', { k: 'choice', q: R`Your receiver answers 200 and <b>then</b> writes the event to the database. The machine loses power in between. What happens?`, o: [
   [R`The sender repeats the event`, false, R`It received a 200, so for the sender the event is delivered.`],
   [R`The event is lost, unless you compare with the sender’s list later`, true, R`You said “I have it” before you had it.`],
   [R`The event is processed twice`, false, R`That is the danger of the other order, and there the unique ID saves you.`],
   [R`Nothing, because TCP will deliver it again`, false, R`TCP’s work ended when the bytes arrived.`]],
   hint: R`What does your 200 promise?`, sol: R`Promise only what is stored. Repeats can be removed by ID. Losses cannot be removed by anything.` }]
]},

{ id: 'l7', lv: 3, title: 'Event contracts: facts that outlive the program', goal: 'Write an event that a program can still read correctly in three years.', b: [
 ['p', R`The bakery keeps an event log. Today someone writes a new report and lets it read all events since 2023. The first versions of the program are long gone. Their events are still there, and nobody can ask them what <code>"type": "cake"</code> meant.`],
 ['p', R`A request has a reader who answers now. An <b>event</b> is read by strangers, later, perhaps many times. So its contract must stand on its own.`],
 ['viz', 's02_sort_event', 'Fact or wish? One name in this list sounds like proof that an email was sent. It proves something smaller.'],
 ['rule', 'What every event needs', R`<b>An exact name for the fact</b>, in the past tense: what is known for sure when this is written, and nothing more.<br><b>An ID</b> given once and kept in all copies, unique together with its source.<br><b>The right time</b>: when it happened. When it was written and when it was processed are other times. Name them differently.<br><b>An order rule</b>: a version number per object.<br><b>A schema version</b> and an owner.`],
 ['p', R`<pre class="code"><code>{ "id": "b3-000184", "source": "bakery/branch-3",
  "type": "cake_price_changed", "schema": 2,
  "occurred_at": "2026-04-02T07:15:00Z",
  "cake_id": "opera", "version": 3,
  "data": { "price_cents": 2400, "currency": "EUR" } }</code></pre>`],
 ['viz', 's02_events', 'The price goes 20, 22, 24. The events arrive as 1, 3, 2, 3. Predict the result with and without line 5.'],
 ['p', R`Why not order by time? Clocks on two machines differ by milliseconds, sometimes by minutes. If branch 3’s clock runs behind, its later change looks earlier. A version number that is counted up by the one owner of the object does not have this problem. It needs one owner per object. Workbook 06 covers what to do without one.`],
 ['ex', 'Can the old events still be read?', R`In 2025 the event got a new field <code>branch_country</code>. A report groups sales by country and replays the log from 2023.`, [
   R`Events from 2023 and 2024 have no such field. Changing the producer today does not change the past.`,
   R`Report A demands the field: it stops at the very first event.`,
   R`Report B fills in “Germany”, because all branches were there “I think”. It invents history, and one branch was in Austria.`,
   R`Report C counts them as “unknown”, or looks the branch up in a list of branches with dates.`,
   R`Keep a small file with one example of every shape that was ever written, and run each reader against it in its tests ✓. “Compatible with the last version” is not enough when people replay years.`]],
 ['p', R`How much should an event carry? Only the ID: small, private, but each reader must ask you back, and gets <b>today’s</b> value where it needed the old one. Everything: readers are independent, but personal data is copied into every system, and must be deletable there. Good middle: the ID, the version, and the few values that belong to the fact itself.`],
 ['trap', R`Replaying events through code that has effects outside. You rebuild the statistics from the log, and the same consumer also sends “your cake is ready”. 180,000 people get a message about cakes from 2023. Keep building state and causing effects in different consumers, or give each effect its own “already done” record.`],
 ['ck', { k: 'choice', q: R`The bakery writes the event <code>customer_received_sms</code> right after it hands the message to the SMS company. What is wrong?`, o: [
   [R`The name should be a command`, false, R`It is a record of something that happened. Only the wrong thing.`],
   [R`It claims more than is known at that moment`, true, R`Known is: “the SMS company accepted the message”. The phone may be switched off.`],
   [R`SMS events must not be stored`, false, R`They may, if the personal data in them is handled correctly.`],
   [R`It needs a version number`, false, R`Useful, but it would not make the claim true.`]],
   hint: R`What do you know for certain when you write it?`, sol: R`<code>sms_accepted_by_provider</code> is honest. If a delivery report comes later, that is a second fact with its own event.` }]
]},

{ id: 'l8', lv: 3, title: 'Batching: share the fixed cost', goal: 'Choose size and time limits for a batch and handle partial failure.', b: [
 ['p', R`Each branch reports every sale. Saving one sale takes 10.1 ms: 10 ms for the commit (making it durable on disk) and 0.1 ms for the row. One database connection manages 99 sales per second. On the day before Christmas there are 400 per second.`],
 ['p', R`The 10 ms are paid per <b>group</b>, no matter how large it is. Put 50 sales into one commit and each costs $10/50 + 0.1 = 0.3$ ms. That is <b>batching</b>: sharing a fixed cost. The price is that the first item waits for the others.`],
 ['viz', 's02_batch', 'With 400 per second, find out which rule fires first. Then set 5 items per second: what would happen without the time rule?'],
 ['rule', 'Close a batch when the first of these happens', R`• it has reached the maximum number of items, or<br>• the maximum number of <b>bytes</b>, or<br>• its <b>oldest</b> item has waited long enough.<br>Never restart the clock when a new item arrives. And limit how many batches may wait.`],
 ['ex', 'Size and time for the bakery', R`400 items per second, 10 ms per commit, 0.1 ms per row, an answer may take 20 ms longer than before.`, [
   R`Time limit 20 ms. In that time about $1 + 400 \times 0.02 = 9$ items come together.`,
   R`Cost per item: $10/9 + 0.1 \approx 1.21$ ms.`,
   R`Work per second: $400 \times 1.21 = 484$ ms, so one connection is 48% busy. Before, it would have been 404%.`,
   R`At 3,000 items per second, 61 would come in 20 ms, so a size limit of 50 fires first, after about 16 ms.`,
   R`So the same settings adapt: small batches when it is quiet, large ones when it is busy ✓.`]],
 ['p', R`Look at the curve again: from 1 to 10 items you win a factor of 9, from 100 to 200 almost nothing. Beyond that point larger batches only add waiting, memory, longer locks and more damage when one fails.`],
 ['h', 'When half of it fails'],
 ['p', R`A batch answer has two forms. <b>All or nothing</b>: one bad row rolls back 49 good ones. Check rows before you group them, and if a batch fails, split it in halves until the bad row is alone. <b>Item by item</b>: the answer is a list, with success and error mixed, often under a cheerful <code>200</code>. Amazon’s queue service SQS works like this. Read the list and repeat only the failed ones.`],
 ['trap', R`Losing the identity of the items. A batch of 50 gets no answer. You repeat it as a new batch, mixed with others. If only the <b>batch</b> had an ID, the server cannot know that 50 of the items were already saved. Each item needs its own ID that stays the same however it is grouped.`],
 ['ck', { k: 'num', q: R`A bulk call costs 12 ms plus 0.2 ms per item. How many milliseconds per item does a batch of 40 cost?`, a: 0.5, l: 'ms per item', hint: R`Share the 12 ms, then add the item’s own part.`, sol: R`$12/40 + 0.2 = 0.3 + 0.2 = 0.5$ ms.`, miss: [[20, R`That is the whole batch: $12 + 8 = 20$ ms.`], [0.3, R`You forgot the item’s own 0.2 ms.`]] }],
 ['ck', { k: 'choice', q: R`A programmer restarts the 50 ms timer whenever an item arrives: “send when it has been quiet for 50 ms”. The maximum size is 1,000. Items arrive every 40 ms. How long does the first item wait?`, o: [
   [R`50 ms`, false, R`It is never quiet for 50 ms.`],
   [R`About 40 seconds`, true, R`Only the size rule ends it: $999 \times 40\,\text{ms} \approx 40$ s.`],
   [R`90 ms`, false, R`The timer starts again and again.`],
   [R`For ever`, false, R`It would be for ever without the size rule.`]],
   hint: R`Which of the two rules can fire at all?`, sol: R`The clock belongs to the <b>oldest</b> item. Set it once, when the batch is opened.` }]
]},

{ id: 'l9', lv: 3, title: 'Choosing a style, and defending it', goal: 'Choose a way to communicate from the needs of the caller and name what would change your mind.', b: [
 ['p', R`In reviews and interviews, “we use Kafka” (a well-known event log) or “we use gRPC” is not an answer. The answer starts with the caller: who are they, what do they need now, and what must happen if nobody answers.`],
 ['viz', 's02_decide_style', 'Decide for: (1) a tax office that must learn about every sale, (2) a map that shows where the delivery van is, (3) the order service asking the oven plan 50 times per second.'],
 ['rule', 'The sentence of a good decision', R`“We use <b>X</b> because the caller <b>needs …</b>. It costs us <b>…</b>. If it does not answer, <b>…</b>. We would change to <b>Y</b> when <b>(a number)</b>.”`],
 ['ex', 'The delivery van', R`800 vans send their position every 5 seconds. 3,000 customers watch their van on a map.`, [
   R`Van to server: $800 / 5 = 160$ small messages per second. An ordinary HTTP POST on a kept connection is enough. If one is lost, the next comes in 5 seconds, so no retries.`,
   R`Server to customer: only one direction, so no WebSocket. SSE, or polling every 5 seconds: $3000/5 = 600$ requests per second, which a small server can do.`,
   R`Decision: polling first, since the position is up to 5 s old anyway. Cost: a delay of up to 10 s in total.`,
   R`Silence: the map shows “position from 40 seconds ago”. It must show the age, or people will wait at the wrong corner.`,
   R`We change to SSE when watchers pass about 20,000, or when the product wants the position within a second ✓.`]],
 ['p', R`Mixed forms are normal. A webhook arrives as an HTTP call, is stored as a task and is published as an event. A slow job starts with a call that returns 202 and an address, and the client then polls that address or waits for a webhook. Name each step by what it promises.`],
 ['p', R`For long jobs, this is the usual contract: <code>POST /exports</code> gives <code>202</code> with <code>Location: /exports/31</code>. <code>GET /exports/31</code> gives <code>running</code>, <code>done</code> with a link, or <code>failed</code> with a reason. The job is an object, so it can be listed, cancelled and found again after a lost connection. The POST needs an idempotency key like any other create.`],
 ['trap', R`Synchronous chains hidden behind “microservices”. If service A calls B, B calls C and C calls D while the user waits, you have built one program with three networks inside. Any slow part makes all of them slow. Draw the longest chain of waiting for each important request. If it is longer than two or three, ask of each link whether the answer is really needed now.`],
 ['ck', { k: 'choice', q: R`Every sale must be reported to a partner company, within an hour, without gaps. The partner offers an endpoint and also a file upload once per night. Which design is strongest?`, o: [
   [R`Call the partner directly while the customer pays`, false, R`The partner’s fault would stop your sales, and a lost answer leaves doubt.`],
   [R`Publish an event, and trust the partner to have received it`, false, R`The partner cannot read your log, and nobody would notice a gap.`],
   [R`Store each sale as a task with an ID, send batches with retries, and compare the day’s totals every night`, true, R`Stored, repeated, recognisable, and checked. The nightly comparison finds what everything else missed.`],
   [R`Send only the nightly file`, false, R`Complete, but up to a day late.`]],
   hint: R`Which design would <b>notice</b> a missing sale?`, sol: R`“Without gaps” needs three things: durable storage, repeats that do no harm, and a reconciliation that counts both sides.` }]
]},

{ id: 'l10', lv: 4, title: 'Protocol Buffers on the wire: varints', goal: 'Encode and decode a protobuf message by hand.', b: [
 ['p', R`The JSON text <code>{"id":7,"name":"Opera","grams":800}</code> has 35 bytes. The same message in Protocol Buffers has 12. Where did the other 23 go? You will now read the 12 bytes yourself.`],
 ['p', R`First trick: small numbers should take little space. A <b>varint</b> (variable-length integer) uses 7 bits of each byte for the number. The top bit says whether another byte follows. The lowest 7 bits come first.`],
 ['viz', 's02_varint', 'Start at 100 and go up slowly past 127. Then find the smallest number that needs three bytes.'],
 ['rule', 'The key before every value', R`Each field starts with a varint key: $$\text{key} = \text{field number} \times 8 + \text{kind}$$ Kind 0: a varint follows. Kind 1: 8 bytes. Kind 2: a length and then that many bytes (text, bytes, nested messages, packed lists). Kind 5: 4 bytes. Field <b>names</b> are never sent.`],
 ['ex', 'Encode the cake', R`<code>message Cake { int32 id = 1; string name = 2; int32 grams = 3; }</code> with id 7, name “Opera”, grams 800.`, [
   R`<code>id</code>: key $1 \times 8 + 0 = 8$, value 7. Bytes <code>08 07</code>.`,
   R`<code>name</code>: key $2 \times 8 + 2 = 18$, in hex <code>12</code>. Length 5, then the letters: <code>12 05 4F 70 65 72 61</code>.`,
   R`<code>grams</code>: key $3 \times 8 + 0 = 24$, in hex <code>18</code>. Now 800 as a varint: $800 = 6 \times 128 + 32$. First byte: 32 with the top bit set, $32 + 128 = 160 =$ <code>A0</code>. Second byte: <code>06</code>.`,
   R`Together: <code>08 07 12 05 4F 70 65 72 61 18 A0 06</code>. That is $2 + 7 + 3 = 12$ bytes.`,
   R`Check backwards: <code>A0 06</code> is $(160 - 128) + 6 \times 128 = 800$ ✓. The receiver needs the <code>.proto</code> file to know that field 3 means grams.`]],
 ['p', R`Now you can explain several rules of thumb. Field numbers 1 to 15 give a key of one byte ($15 \times 8 + 7 = 127$), so give them to the fields that appear most. A negative <code>int32</code> is treated as a huge 64-bit number and takes <b>10 bytes</b>. The type <code>sint32</code> first folds the sign in (0, −1, 1, −2 become 0, 1, 2, 3), so −1 takes one byte. And random 64-bit IDs are better as <code>fixed64</code>: 8 bytes, where a varint would need 9 or 10.`],
 ['trap', R`Comparing sizes without compression and without your real data. Gzip removes most of JSON’s repeated names. For long texts both formats are nearly equal, because letters are letters. The more reliable gain of protobuf is less processor time for reading, and a typed contract. Measure with your messages. Another trap: the bytes are <b>not</b> a unique fingerprint. The order of fields and unknown fields may differ, so never sign or hash a message by encoding it again.`],
 ['ck', { k: 'vec', q: R`Encode the number 200 as a varint. Give both bytes as <b>decimal</b> numbers.`, a: [200, 1], l: ['byte 1', 'byte 2'], hint: R`$200 = 1 \times 128 + 72$. The first byte carries the lowest 7 bits and the “more follows” bit.`, sol: R`Lowest 7 bits: 72. More follows, so $72 + 128 = 200$. The second byte is 1. Bytes: 200, 1 (hex <code>C8 01</code>).`, miss: [[[72, 1], R`The first byte needs the top bit set, because another byte follows.`], [[1, 200], R`The lowest part comes first.`]] }],
 ['ck', { k: 'num', q: R`A key byte has the value 42 (decimal). Which field number does it belong to?`, a: 5, l: 'field number', hint: R`Divide by 8. The remainder is the kind.`, sol: R`$42 = 5 \times 8 + 2$: field 5, kind 2, so a length follows.`, miss: [[42, R`The key holds the number and the kind together.`], [2, R`That is the kind.`]] }]
]},

{ id: 'l11', lv: 4, title: 'Field numbers are for ever', goal: 'Predict what an old reader does with new bytes, and find the changes that corrupt data silently.', b: [
 ['p', R`A team removes the field <code>grams = 3</code>, because nobody needs it. Half a year later somebody adds <code>price_cents = 3</code>, since number 3 is free. On Monday the shipping computer, last updated a year ago, reports that an Opera cake weighs 2.45 kilograms.`],
 ['viz', 's02_wire', 'Choose each change and predict what the old reader understands. Two of them do damage without any error.'],
 ['rule', 'Safe and unsafe changes in protobuf', R`<b>Safe</b>: add a field with a new number. Rename a field (names are not on the wire, but JSON output and code change). Remove a field <b>and reserve</b> its number and name: <code>reserved 3; reserved "grams";</code><br><b>Never</b>: use a number again. Change the type to one of another kind.<br><b>Only with care</b>: between types that share a kind. <code>int32</code> to <code>int64</code> can be read, but an old reader cuts off large values.`],
 ['p', R`How can the old reader survive a field it has never heard of? The key says the kind, and the kind says how many bytes to skip. That is the whole secret of forward compatibility: <b>every value tells you its length without telling you its meaning</b>.`],
 ['p', R`Good readers also <b>keep</b> the bytes of unknown fields and write them out again. Think of a middle service that reads a message, changes one field and saves it. If it dropped what it does not know, every new field would disappear on the way through the oldest service. Protobuf keeps unknown fields in the binary format. When a message is converted to JSON, or copied field by field by your code, they are lost.`],
 ['ex', 'A round trip through an old service', R`New service N writes field 7 <code>allergens</code>. Old service O adds a delivery date and saves. N reads it again.`, [
   R`N sends: id, name, allergens (number 7, kind 2).`,
   R`O reads field 7: unknown. It skips the length and keeps the raw bytes.`,
   R`<b>O changes the same object and writes it</b>: the date and the kept bytes go out. N sees the allergens ✓.`,
   R`<b>O builds a new object</b>, copies id and name and adds the date: the allergens are gone. No error, no log line. Somebody with an allergy eats the cake.`,
   R`Lesson: in services that pass data on, change the message you received. Or do not store it at all: ask for “set the date” and let the owner do it (a field mask names what to change).`]],
 ['p', R`JSON has the same problem in other clothes. The “number” is the name. Reusing a name with a new meaning is the same disaster, only easier to spot. Formats such as Avro choose a third way: the data carries no numbers or names, and the reader needs the <b>writer’s schema</b> as well as its own. That is why Avro lives together with a schema registry, a service that keeps all versions and refuses incompatible ones.`],
 ['trap', R`Trusting “all tests are green” for a message change. Tests usually run new writer with new reader. The four pairs that matter are: old and new writer against old and new reader. Add the fifth: the <b>oldest stored bytes</b> with today’s reader. Tools can compare <code>.proto</code> files in the build and refuse forbidden changes. Switch that on before the second person joins the project.`],
 ['ck', { k: 'choice', q: R`Field 4 was <code>bool vegan</code>. You need three values now: no, vegetarian, vegan. Which change is safest?`, o: [
   [R`Change field 4 to an enum (a list of named values) with 0 = no, 1 = vegan, 2 = vegetarian`, false, R`Both kinds are varints, so it can be read. But an old reader sees 2 as “true”, which means vegan. That is false and may hurt someone.`],
   [R`Delete field 4 and add the enum as field 4`, false, R`The same number again, with the same danger.`],
   [R`Add the enum as field 9, keep filling field 4 with true only for vegan, remove it later and reserve 4`, true, R`Old readers get an answer that is true, new readers get the full answer.`],
   [R`Send the enum as text in field 4`, false, R`Another kind: old readers treat it as unknown and see “not vegan” for vegan cakes.`]],
   hint: R`What will the oldest reader say to a customer?`, sol: R`New number for new meaning, and a time in which both are written. It is expand, move, contract at byte level.` }],
 ['ck', { k: 'choice', q: R`Why can an old protobuf reader skip a field it does not know?`, o: [
   [R`It asks the schema registry`, false, R`No network call happens while reading.`],
   [R`The key contains the kind, which tells how many bytes belong to the value`, true, R`Varint: read until the top bit is 0. Kind 2: read the length. Kinds 1 and 5: 8 or 4 bytes.`],
   [R`New fields are always written at the end`, false, R`The order is not guaranteed.`],
   [R`The names of the fields are sent as well`, false, R`Only numbers are sent.`]],
   hint: R`What is packed into the key besides the number?`, sol: R`Self-describing length without self-describing meaning. Remember this when you design your own format.` }]
]}
],
practice: [
 [1, R`A clinic’s program does the following when a patient books: reserve the time slot, send a confirmation by email, tell the billing system, warm up a cache for the doctor’s screen. Sort each into call, task, event or “not needed”, with one reason each.`, R`Which of them makes “you are booked” true?`, R`Reserve the slot: a call, or better a transaction in the same database, because the answer “booked” depends on it. Email: a task, stored together with the booking, one worker, retries. Billing: an event “appointment booked”, because other systems will want it too (or a task, if billing is the only reader and must act). Cache: not needed in this path. Let it fill on the first read.<br>A weak answer puts billing into the call “because money is important”. Important is not the same as needed now. It needs to be <b>certain</b>, and a stored event gives that.`],
 [1, R`Explain the difference between “the SMS was accepted”, “the SMS was sent” and “the SMS was read” to a product manager who wants an event called <code>customer_informed</code>.`, R`Who knows what, and when?`, R`Accepted: the SMS company took the job. We know that at once. Sent or delivered: the phone network reported delivery, seconds or hours later, sometimes never. Read: nobody can know for an SMS. An event <code>customer_informed</code> would claim the third while we know only the first. If a lawyer later asks “was the customer informed?”, the log would give a false answer. So we store <code>sms_accepted</code> and, when it comes, <code>sms_delivery_reported</code>, and the report “informed” is built from these with a rule that is written down.`],
 [2, R`A mobile screen needs data from four resources. With REST calls, two depend on the first, and the fourth depends on the third. RTT is 90 ms, each server call takes 20 ms, and independent calls run in parallel. How long until the screen is complete? What do a single screen endpoint and GraphQL change, if the server side does the same steps with 1 ms between services?`, R`Draw which call must wait for which.`, R`Order: call 1, then 2 and 3 in parallel, then 4. Three steps after each other: $3 \times (90 + 20) = 330$ ms (warm connection). With one screen endpoint: one round trip of 90 ms, and inside the server three steps of $20 + 1$ ms, so $90 + 63 \approx 153$ ms. GraphQL gives the same time, because the same dependencies exist inside the server. The gain comes from moving the waiting chain from a 90 ms path to a 1 ms path. The style alone has no speed.`],
 [2, R`An API answers a bulk request of 100 rows with status 200 and this body: 97 times “ok”, 2 times “invalid”, 1 time “try later”. A client checks only the status. Describe the damage after a month. Then write the client’s correct handling.`, R`Three groups need three reactions.`, R`About 3% of the rows never arrive and nobody knows. After a month with 50,000 rows per day that is 45,000 missing rows, spread everywhere.<br>Correct: match each result to its item by ID. “ok”: mark as done. “invalid”: do not repeat, put it aside and alert a person, because repeating never helps. “try later”: repeat only these, with a growing pause and the <b>same item IDs</b>. If there is no answer at all: repeat the whole batch with the same item IDs. And count sent against confirmed every day.`],
 [2, R`Your team polls a partner’s endpoint every second for 5,000 open orders, one request per order. The partner threatens to block you. Offer three improvements in rising order of effort.`, R`Fewer questions, better questions, no questions.`, R`(1) Ask less often according to age: every 5 seconds in the first minute, then every minute, then every ten. Most orders are old, so this cuts more than 90%. (2) Ask one question for all: <code>GET /orders?changed_after=cursor</code> once per second, 1 request in place of 5,000, if the partner offers a change list. (3) Webhooks for speed, plus the change list once per hour for completeness. Keep (2) as the safety net in any case.`],
 [3, R`Find four mistakes in this webhook receiver:<pre class="code"><code>def hook(request):
    data = json.loads(request.body)
    sig = hmac(SECRET, json.dumps(data))
    if sig == request.headers["signature"]:
        ship_order(data["order_id"])
        send_email(data["email"])
    return 200</code></pre>`, R`Bytes, comparison, time and repeats, the answer.`, R`(1) It signs JSON that was parsed and written again. Different spaces or key order make good messages fail. Use the raw bytes. (2) <code>==</code> can leak through timing how many characters were right. Use a constant-time comparison. (3) No timestamp and no event ID: an old message can be replayed, and a normal repeat ships the order twice. (4) It returns 200 even if the signature is wrong or the work was skipped, so the sender believes that all is well and nobody sees attacks or errors. Return 401.<br>Also: the slow work happens before the answer, so the sender may time out and repeat. And it trusts the email address in the message. Look it up by order ID.<br>Correct order: raw bytes, check, store by event ID, answer, work later.`],
 [3, R`A GraphQL server uses a data loader. A page with 50 orders still runs 51 queries for customers’ <b>last order</b>: <code>customer { lastOrder }</code>, which needs <code>ORDER BY date DESC LIMIT 1</code> per customer. Why does simple grouping not work, and how do you solve it?`, R`What does LIMIT 1 mean when you ask for 50 customers together?`, R`<code>WHERE customer_id IN (…) ORDER BY date DESC LIMIT 1</code> returns one row in total, not one per customer. So the simple rule “collect IDs, use IN” fails for “top one per group”, and the resolver falls back to single queries.<br>Solutions: a window function, <code>ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY date DESC)</code> and keep row 1; or a lateral join that runs an indexed LIMIT 1 inside the database for each ID, still in one round trip; or store the last order’s ID with the customer. With an index on <code>(customer_id, date)</code> the lateral join reads 50 index entries. The window function may read all orders of the 50 customers, which is bad if one of them has a million.`],
 [3, R`An event <code>order_total_changed</code> carries only <code>order_id</code>. A consumer that builds daily sales asks the order service for the total. Give two ways in which the daily sales come out wrong although every event is processed exactly once.`, R`When does the consumer ask, and for which moment does it get an answer?`, R`(1) The total changes twice, 30 then 35. Both events are processed late. Each lookup returns 35, the value of <b>now</b>. A consumer that adds differences or keeps a history has 35 twice and never saw 30. (2) A replay next year asks for totals of orders that were changed or deleted since then, so the rebuilt report differs from the original. A third: the change happened before midnight and the lookup after it, so the value lands on the wrong day.<br>Fix: carry the new total, the version and the time in the event itself, or a reference to an exact version (<code>order 7, version 12</code>) that the service can still answer.`],
 [4, R`Decode this message by hand: <code>08 96 01 12 03 52 79 65 20 01 2A 02 10 05</code>. The reader knows <code>int32 id = 1; string name = 2;</code> and, for field 5, a nested message with <code>int32 branch = 1; int32 shelf = 2;</code>. It does not know field 4. (ASCII: 52 = R, 79 = y, 65 = e.) Then say what the reader must write back if it changes only the name to “Oat”.`, R`Read key, split into number and kind, read the value, repeat.`, R`<code>08</code>: field 1, kind 0. <code>96 01</code> $= (150-128) + 1 \times 128 = 22 + 128 = 150$. So id = 150.<br><code>12</code>: field 2, kind 2. Length 3: <code>52 79 65</code> = “Rye”.<br><code>20</code> = 32 = field 4, kind 0: value <code>01</code>. Unknown: keep the bytes <code>20 01</code>.<br><code>2A</code> = 42 = field 5, kind 2. Length 2: <code>10 05</code>. Inside: <code>10</code> = 16 = field 2, kind 0, value 5. So shelf = 5. The branch is not present, so it reads as 0 (for a plain field you cannot tell 0 from missing).<br>Writing back: <code>08 96 01 | 12 03 4F 61 74 | 2A 02 10 05 | 20 01</code>. The unknown field may move to the end, and it must not be lost. Any order of fields is legal.`],
 [4, R`You must choose between putting 1,000 small updates per second into (a) single calls, (b) batches of 100 with item-by-item results, (c) batches of 100 that are all-or-nothing. One item in 2,000 is invalid, and the server finds out only while processing. A call costs 5 ms fixed plus 0.05 ms per item. Compare the server time per second. Include the repeats that (c) needs if a failed batch is split in halves until the bad item is found. Which do you choose?`, R`For (c): what share of batches contains a bad item? How many calls does the halving need?`, R`(a) $1000 \times 5.05 = 5050$ ms per second: more than 5 connections fully busy.<br>(b) 10 batches: $10 \times (5 + 5) = 100$ ms per second. The bad items come back as errors.<br>(c) A batch is fully good with probability $0.9995^{100} \approx 0.951$, so about 4.9% fail. Each failed batch costs its own 10 ms, then halving: at each level two halves are sent (one good, one with the bad item) with sizes 50, 25, 13, 7, 4, 2, 1. That is 7 levels with 2 calls each: about $14 \times 5 = 70$ ms fixed, plus about $0.05 \times 100 \times 2 = 10$ ms or less for the items, so roughly 80 ms. Expected extra: $10 \times 0.049 \times 80 \approx 39$ ms per second. Total about 139 ms.<br>So (b) is best, and (c) is close and far better than (a). But choose (c) if the items belong together (a booking with its lines): then partial success is wrong and cheapness is no argument. A strong answer separates the meaning (“may half of it exist?”) from the cost, and also proposes checking before grouping, which makes the failures of (c) rare.`]
]});
}
