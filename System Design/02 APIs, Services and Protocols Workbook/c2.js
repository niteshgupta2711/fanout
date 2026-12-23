{
COURSE.push({ id: 'c2', num: '2', title: 'An API is a promise', blurb: 'How to design an interface that strangers can build on, and how to change it later without breaking them. The running example is a public library.', lessons: [

{ id: 'l1', lv: 1, title: 'A promise between two programs', goal: 'Say what belongs to an API contract besides the names of the fields.', b: [
 ['p', R`A town library has a program that knows which books are lent. A phone app wants to show “3 copies available”. The app does not look into the library’s database. It asks the library’s program, using agreed messages. Such an agreed way to ask is an <b>API</b>, an application programming interface.`],
 ['p', R`Inside one program, a function and its caller are changed together, tested together and crash together. An API sits between <b>two programs that change on different days and fail at different moments</b>. The app on your phone was written in March. The server was changed this morning. Neither can look inside the other. All they have is the promise.`],
 ['viz', 's02_promise', 'First tab: all tests are green after step 2. Say who will be wrong before you go on. Second tab: count the ways in which only one side fails.'],
 ['rule', 'What the promise covers', R`<b>Shape</b>: which fields, which types, which are required.<br><b>Meaning</b>: what each value says about the world, and what “success” guarantees.<br><b>Errors</b>: what can go wrong and what the caller should do then.<br><b>Limits</b>: sizes, speed, page length, how long a call may take.<br><b>Change</b>: which changes may come without warning, and how long old behaviour lives.`],
 ['an', R`A power socket is a promise: this shape, this voltage, this many amperes. The power company may replace the whole power station tonight and your lamp does not care. If it keeps the shape and doubles the voltage, your lamp burns, although the plug still fits.`],
 ['trap', R`Thinking that a schema (a machine-readable list of fields and types) is the contract. It checks shape only. “201 means saved to disk” quietly becoming “201 means put into a queue” passes every schema check, and customers lose data.`],
 ['ck', { k: 'choice', q: R`A loan answer contains <code>"due": "2026-05-12"</code>. Until now this was the last day without a fine. From today the server uses it as the first day <b>with</b> a fine. The format is the same. What happened to the contract?`, o: [
   [R`Nothing, because the type and the name are unchanged`, false, R`The shape is unchanged. The meaning moved by one day.`],
   [R`It was broken: members who return the book on 12 May now pay`, true, R`Every old client still says “bring it back by 12 May”.`],
   [R`Nothing, if the documentation is updated the same day`, false, R`Documents do not update the apps that people have already installed.`],
   [R`It was broken only for clients that check schemas`, false, R`Those notice nothing at all. The schema is still valid.`]],
   hint: R`What will an app from last month tell its user?`, sol: R`Meaning is part of the promise. The safe way is a new field with a new name, for example <code>fine_from</code>, while <code>due</code> keeps its meaning.` }]
]},

{ id: 'l2', lv: 1, title: 'Nouns and verbs', goal: 'Turn a list of wishes into resources, addresses and methods.', b: [
 ['p', R`The first library API had addresses like <code>/getBook</code>, <code>/book_delete2</code>, <code>/doRenewal</code> and <code>/fetchLoansNew</code>. Each developer had invented verbs. After a year nobody could guess an address without the documents.`],
 ['p', R`A calmer way: name the <b>things</b> and use a small fixed set of verbs. A thing with an address is a <b>resource</b>: a book, a member, a loan. HTTP already brings the verbs, called <b>methods</b>.`],
 ['rule', 'Resources and methods', R`<table class="t"><thead><tr><th>Request</th><th>Meaning</th></tr></thead><tbody><tr><td><code>GET /books?author=lee</code></td><td>list books, filtered</td></tr><tr><td><code>GET /books/5</code></td><td>read one</td></tr><tr><td><code>POST /loans</code></td><td>add one to the collection, the server picks the number</td></tr><tr><td><code>PUT /branches/3/hours</code></td><td>replace it completely with what I send</td></tr><tr><td><code>PATCH /members/88</code></td><td>change only the parts I send</td></tr><tr><td><code>DELETE /holds/7</code></td><td>it should no longer exist</td></tr></tbody></table>`],
 ['p', R`Some wishes are actions and do not look like things: “renew this loan”. Often a thing is hiding there: a <b>renewal</b>, with a date and a result. <code>POST /loans/12/renewals</code> creates one, and you can list them later. If no thing can be found, a clearly named action such as <code>POST /loans/12/cancel</code> is honest and fine.`],
 ['viz', 's02_sort_method', 'Pick a method for each wish. Watch out for the renewal.'],
 ['ex', 'From wishes to an interface', R`Members want to reserve a book that is lent, see their reservations, and give one up.`, [
   R`Find the noun: a reservation. Libraries call it a <b>hold</b>. So the collection is <code>/holds</code>.`,
   R`Reserve: <code>POST /holds</code> with <code>{"book_id": 5}</code>. The server answers 201 and <code>Location: /holds/7</code>.`,
   R`See mine: <code>GET /holds</code>. Who “I” am comes from the sign-in, never from a field in the request that anyone could change.`,
   R`Give up: <code>DELETE /holds/7</code>.`,
   R`Check with a stranger: could they guess how to look at one hold? <code>GET /holds/7</code> ✓.`]],
 ['trap', R`Copying the database tables into the API. Then every column rename becomes a public change, and secret columns leak. Resources are what the <b>caller</b> thinks about. Tables are how <b>you</b> store it. Also keep addresses flat: <code>/loans/12</code> is better than <code>/towns/4/branches/3/members/88/loans/12</code>, which breaks when a member moves.`],
 ['ck', { k: 'choice', q: R`A branch can be closed for a holiday and opened again. Staff also want to see who closed it and why. Which design serves them best?`, o: [
   [R`<code>GET /branches/3/close?reason=holiday</code>`, false, R`A GET must not change anything. A search robot that follows links would close the branch.`],
   [R`<code>POST /branches/3/closures</code> with a reason and dates`, true, R`The closure is a thing with an author, a reason and dates, so it can be listed later.`],
   [R`<code>DELETE /branches/3</code>`, false, R`The branch still exists. It is only closed.`],
   [R`<code>PATCH /branches/3</code> with <code>{"open": false}</code>`, false, R`Works for on and off, but the reason, the dates and the author have no place.`]],
   hint: R`Which noun would hold “who” and “why”?`, sol: R`When people want a history of an action, the action is a thing. Give it a collection.` }]
]},

{ id: 'l3', lv: 2, title: 'Status codes and errors: whose fault, and what now?', goal: 'Choose a status code and write an error body that a program can act on.', b: [
 ['p', R`The library app shows “Something went wrong”. The member taps again, and again. In the log every answer is <code>200 OK</code> with the body <code>{"error": "failed"}</code>. The member’s card had expired, and no number of taps could fix that. The API knew it and did not say so.`],
 ['rule', 'The first digit answers “who has to act?”', R`<b>2xx</b> done. <b>3xx</b> look elsewhere, or use your copy. <b>4xx</b> the <b>client</b> must change something. <b>5xx</b> the <b>server side</b> failed. The same request may work later.<br>Every machine on the way reads this digit: caches, balancers, retry code, dashboards. A lie here misleads all of them.`],
 ['viz', 's02_decide_status', 'Walk through: “the book is already lent”, “the token has expired”, “our search server did not answer in time”.'],
 ['p', R`The number is too coarse for a program that wants to react. Add a body with a stable format. There is a standard for it, RFC 9457, with the media type <code>application/problem+json</code>:`],
 ['ex', 'An error a program can use', R`<pre class="code"><code>HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{ "type":   "https://api.library.example/problems/book-lent",
  "title":  "The book is already lent",
  "status": 409,
  "detail": "Copy 5-2 is due back on 12 May.",
  "code":   "book_lent",
  "next_free": "2026-05-12",
  "request_id": "9f3c…" }</code></pre>`, [
   R`The program branches on <code>code</code> (or <code>type</code>). That word must never change.`,
   R`People read <code>title</code> and <code>detail</code>. These may be reworded and translated. No program may search inside them.`,
   R`Extra fields help the client act: here it can offer a reservation from 12 May.`,
   R`<code>request_id</code> lets support find the request in the logs in seconds.`,
   R`What is missing on purpose: database messages, file names, stack traces. They help attackers and nobody else ✓.`]],
 ['p', R`Group your errors by what the caller should <b>do</b>. There are only four groups: <b>fix the request</b> (400, 422), <b>get permission</b> (401, 403), <b>wait and try again</b> (429, 503), and <b>I do not know whether it happened</b> (500, 502, 504 and silence, for a write). The last group is the dangerous one. Chapter 4 is about it.`],
 ['trap', R`Treating every unknown error code as “try again”. New codes will appear. A client should handle the codes it knows, and for the rest use the class: unknown 4xx means stop and show a general message, unknown 5xx means retry a few times at most, and only if repeating is harmless.`],
 ['ck', { k: 'choice', q: R`A member with a valid token asks for the loan of another member. The library does not want to reveal that the loan exists. Which answer?`, o: [
   [R`401`, false, R`The caller is known. Signing in again would change nothing.`],
   [R`403`, false, R`Correct in general, but it admits that the loan exists.`],
   [R`404`, true, R`The same answer as for a number that was never used, so nothing leaks.`],
   [R`200 with an empty body`, false, R`It says “success”. The app would show an empty loan.`]],
   hint: R`The answer must look the same as for a loan that does not exist.`, sol: R`404 hides the difference. Make sure that the text, the headers and even the response time do not give it away.` }],
 ['ck', { k: 'choice', q: R`An API answers 200 with <code>{"ok": false}</code> when its database is down. What goes wrong <b>first</b> in operation?`, o: [
   [R`Clients cannot read the body`, false, R`They can, if someone told them to look.`],
   [R`The balancer and the dashboards see a healthy service while every request fails`, true, R`They count 2xx as success. No alarm rings, and traffic keeps flowing to broken servers.`],
   [R`HTTP does not allow a body with an error in a 200`, false, R`It is allowed. It is only misleading.`],
   [R`Browsers refuse to show the page`, false, R`They show it without complaint.`]],
   hint: R`Who reads only the number?`, sol: R`The number is for machines on the way. Hide the failure and you lose alarms, retries and automatic removal of sick servers in one stroke.` }]
]},

{ id: 'l4', lv: 2, title: 'Safe, idempotent, and neither', goal: 'Classify any operation by what happens when it runs twice.', b: [
 ['p', R`Networks repeat things. A phone sends a request again because the tunnel swallowed the answer. A proxy repeats it. A browser loads a link in advance. So for each operation ask: <b>what if it runs twice?</b>`],
 ['rule', 'Two properties', R`<b>Safe</b>: the caller does not ask for any change. Reading, searching.<br><b>Idempotent</b>: running it twice leaves the server in the same state as running it once. Every safe operation is idempotent. “Set the due date to 12 May” is idempotent without being safe.<br>By the HTTP standard GET and HEAD are safe, PUT and DELETE are idempotent, POST and PATCH promise nothing.`],
 ['an', R`Pressing the button for floor 5 in a lift is idempotent: ten presses, still floor 5. Pressing “one floor up” is not. Looking at the floor number is safe.`],
 ['viz', 's02_sort_idem', 'Sort by behaviour. One item has a method name that lies.'],
 ['p', R`Idempotent is about the <b>state</b>, and the answers may differ. The first <code>DELETE /holds/7</code> returns 204, the second 404. The hold is gone in both cases. A client that repeats a DELETE and receives 404 should treat it as success.`],
 ['p', R`Can you turn a non-idempotent operation into an idempotent one? Often yes. Replace “add 14 days” by “set the due date to 26 May”. Or let the client choose the identity: <code>PUT /holds/6b1f…</code> with a random ID made by the client. The second PUT finds the same hold. When neither is possible, you need an idempotency key (chapter 4).`],
 ['p', R`Since June 2026 there is one more method. <b>QUERY</b> (RFC 10008) is safe and idempotent like GET, and it carries a body. It is meant for searches too large for an address. Support in clients and proxies is still growing, so many APIs keep <code>POST /search</code> and document that it changes nothing.`],
 ['trap', R`A GET with a side effect, such as <code>GET /unsubscribe?member=88</code> in an email. Mail scanners open links to look for viruses. They will unsubscribe people who never clicked. The link should open a page, and the button on it should send a POST.`],
 ['ck', { k: 'choice', q: R`Which request is idempotent as described?`, o: [
   [R`PATCH a member with <code>{"fines_add": 2}</code>`, false, R`Two runs add 4.`],
   [R`POST a comment to a book`, false, R`Two runs give two comments.`],
   [R`PATCH a member with <code>{"email": "a@b.example"}</code>`, true, R`PATCH does not promise it in general, but this one ends in the same state after one or five runs.`],
   [R`POST a renewal that adds 14 days to the due date`, false, R`Two runs add 28 days.`]],
   hint: R`Run each one twice in your head and compare the end state.`, sol: R`“Set to” is idempotent, “add” is not. The method name is only a hint. The behaviour decides.` }]
]},

{ id: 'l5', lv: 2, title: 'Missing, null and empty are three answers', goal: 'Write request rules that catch mistakes early and leave no guessing.', b: [
 ['p', R`A partner sends <code>PATCH /members/88</code> with <code>{"phone": null}</code>. Did they want to delete the number, or did their program simply not have one? Another partner sends <code>{"adress": "…"}</code> with a spelling mistake. The server ignores it and answers 200. The partner believes for a year that addresses are being saved.`],
 ['rule', 'Decide these five things for every field', R`<b>Missing</b>: leave it unchanged, use a default, or refuse?<br><b>null</b>: does it mean “delete this value”?<br><b>Empty</b>: is <code>""</code> a legal value?<br><b>Limits</b>: longest text, largest number, allowed characters, time zone.<br><b>Unknown fields in a request</b>: refuse them. A spelling mistake then fails on the first day.`],
 ['p', R`For answers the advice is the other way round: a client should <b>ignore</b> fields it does not know, so that the server can add some later. Strict with what comes in, relaxed about extra information in what goes out.`],
 ['ex', 'One field, three requests', R`The rule in the document: “PATCH follows JSON Merge Patch. Missing means unchanged, null means delete. An empty phone is not allowed.” Stored phone: <code>+254 700</code>.`, [
   R`<code>{"email": "x@y.example"}</code>: phone is missing, so it stays <code>+254 700</code>.`,
   R`<code>{"phone": null}</code>: the number is deleted.`,
   R`<code>{"phone": ""}</code>: 400 with the code <code>phone_empty</code>. Nothing is changed, not even other fields in the same request.`,
   R`In the program these three cases must stay different. Many JSON libraries turn “missing” and “null” into the same value. Test it.`,
   R`Check: can a caller predict all three results from the document alone? Yes ✓.`]],
 ['trap', R`Copying the whole request body into the database record. A curious member adds <code>"role": "admin"</code> or <code>"fines": 0</code> and the server saves it. This is called <b>mass assignment</b>. Keep an explicit list of fields that each kind of caller may set, and refuse the others.`],
 ['p', R`Check cheap things first: total size (before you read the body into memory), then syntax, then each field, then rules that need the database. Report <b>all</b> field errors in one answer, so the user does not repair a form one mistake at a time.`],
 ['ck', { k: 'choice', q: R`Your create endpoint ignores unknown fields. A client sends <code>{"book_id": 5, "notfy": true}</code>, meaning <code>notify</code>. What is the best behaviour, and why?`, o: [
   [R`Create the hold and ignore the typo, because clients should be treated kindly`, false, R`The member waits for a message that will never come, and nobody knows why.`],
   [R`Create the hold and write a warning to your own log`, false, R`You will know it. The person who can fix it will not.`],
   [R`Refuse with 400 and name the unknown field`, true, R`The mistake is found in the first test of the client, not by a member months later.`],
   [R`Guess that <code>notify</code> was meant`, false, R`Guessing becomes part of the promise, and the next guess will be wrong.`]],
   hint: R`Who learns about the mistake, and when?`, sol: R`In requests an unknown field is a wish you do not understand. Saying so early is the kind behaviour.` }]
]},

{ id: 'l6', lv: 2, title: 'Pagination: offset versus cursor', goal: 'Show why offsets repeat and lose rows, and design a cursor that does not.', b: [
 ['p', R`The first version of <code>GET /loans</code> returned everything. With 200 loans it was fine. With 2 million it takes a minute and 400 MB. Nobody can add a limit now without breaking callers who expect the full list. So the first rule: <b>page every list from day one</b>.`],
 ['p', R`The obvious way is an <b>offset</b>: “skip 40, give me 20”. It has two faults. The list moves while people read it. And the database must walk over all skipped rows each time.`],
 ['viz', 's02_pages', 'Two new items arrive between the pages. Predict what page 2 shows with an offset. Then set new items to 0 and delete 2: which rows does the reader never see?'],
 ['rule', 'Cursor (keyset) pagination', R`Sort by something with a <b>unique tie-breaker</b>, for example <code>(created_at, id)</code>. Return a <b>cursor</b> that names the last row of the page. The next page is “the rows after this one”:<pre class="code"><code>SELECT … FROM loans
WHERE (created_at, id) &lt; ('2026-05-01 10:00', 8812)
ORDER BY created_at DESC, id DESC
LIMIT 21</code></pre>With an index on the two columns the database jumps straight there, so page 5,000 costs as much as page 1.`],
 ['ex', 'Why the tie-breaker, and why 21?', R`Page size 20. An import has created 30 loans with exactly the same time.`, [
   R`Sorted by time only, the 30 rows have no fixed order. The database may return them in a different order next time.`,
   R`A cursor with only the time says “older than 10:00”. The 10 remaining rows with the time 10:00 are skipped for ever.`,
   R`With <code>(created_at, id)</code> every row has its own place, so “after this one” is exact.`,
   R`Ask for 21 rows and return 20. If the 21st exists, there is a next page. No second query and no guess.`,
   R`Check at the end: the last answer says <code>"next": null</code>. A client must not conclude “finished” from a short or empty page ✓.`]],
 ['p', R`Make the cursor <b>opaque</b>: an encoded string that clients store and send back, and never build themselves. Then you can change what is inside. Put the filter and the sort order into it, or check that they are unchanged. And check permissions again on every page: a cursor is a bookmark, it is not a ticket.`],
 ['trap', R`Promising a total count. “Page 1 of 100,000” needs a count of all matching rows on every request, and that is as slow as the thing you wanted to avoid. Offer “more available”, an estimate, or a separate count endpoint. An offset is still fine for small lists that rarely change, and for people who really want to jump to page 7.`],
 ['ck', { k: 'num', q: R`Offset paging, 20 per page, newest first. While the user reads page 1, 5 new items arrive at the top. How many items on page 2 has the user already seen?`, a: 5, l: 'items', hint: R`Every old item moved down by 5 places.`, sol: R`Items that were on places 16–20 are now on places 21–25, so page 2 starts with them: 5 repeats.`, miss: [[20, R`Only if 20 new items had arrived.`], [0, R`That is true for a cursor.`]] }],
 ['ck', { k: 'choice', q: R`A nightly job copies all loans through the paged API, using offsets. Loans that are returned get <b>deleted</b> from the list during the run. What is the risk?`, o: [
   [R`Some loans are copied twice`, false, R`That happens with insertions at the top.`],
   [R`The job never ends`, false, R`The list gets shorter, so it ends sooner.`],
   [R`Some loans are never copied, and nothing reports it`, true, R`Each deletion before the current place pulls the rest up, so rows slip past the reader.`],
   [R`The job fails with 404`, false, R`An offset beyond the end returns an empty page.`]],
   hint: R`Place 41 becomes place 40 after a deletion above it. Which row did you just skip?`, sol: R`Missing rows are worse than repeated ones, because a repeat can be removed by ID and a gap is invisible. Try <code>python3 lab.py pages</code>.` }]
]},

{ id: 'l7', lv: 2, title: 'Who are you, and may you?', goal: 'Separate authentication from authorisation and place both checks correctly.', b: [
 ['p', R`Member 88 looks at the address bar: <code>/loans/1001</code>. She changes it to 1002 and sees what her neighbour is reading. She was properly signed in. Nothing was hacked. The server simply never asked the second question.`],
 ['rule', 'Two questions', R`<b>Authentication</b>: who are you? Failure is 401.<br><b>Authorisation</b>: may <b>you</b> do <b>this</b> to <b>that object</b>? Failure is 403, or 404 to hide it.<br>The first can be answered once at the entrance. The second must be answered next to the data, for every single object.`],
 ['viz', 's02_auth', 'Play the second tab. At which step should the request have stopped?'],
 ['p', R`How does the server recognise you on the next request, when HTTP is stateless? You send proof each time. Two common kinds:`],
 ['p', R`<table class="t"><thead><tr><th></th><th>Session ID</th><th>Signed token</th></tr></thead><tbody><tr><td>What you carry</td><td>a long random number</td><td>a small signed document: “member 88, until 14:15”</td></tr><tr><td>What the server does</td><td>looks it up in a store</td><td>checks the signature, no lookup</td></tr><tr><td>Sign out right now</td><td>easy: delete the row</td><td>hard: it stays valid until it ends</td></tr><tr><td>Good for</td><td>your own web pages</td><td>many services, other companies’ apps</td></tr></tbody></table>`],
 ['an', R`A session ID is a cloakroom ticket: worthless without the cloakroom’s list. A signed token is a day pass with a stamp: any guard can check it without calling the office, and if you lose it, the finder can use it until midnight.`],
 ['ex', 'Put the check into the query', R`Which of these is safer for <code>GET /loans/{id}</code>?`, [
   R`Version A: load loan 1002, then <code>if loan.member != me: return 404</code>. Correct, as long as nobody forgets the line in one of 60 endpoints.`,
   R`Version B: <code>SELECT … FROM loans WHERE id = 1002 AND member_id = 88</code>. A foreign loan is simply not found.`,
   R`Version C: every data function <b>requires</b> the caller as a parameter, so an endpoint without a check does not even compile or run.`,
   R`C is the strongest, because it does not depend on memory. Many databases can enforce the same with row-level security.`,
   R`Test for it: sign in as member 88 and try every endpoint with an ID of member 91. All must fail ✓.`]],
 ['trap', R`Random, unguessable IDs as the only protection. They help, because nobody can count through them. But IDs appear in logs, links, emails and screenshots. An ID says <b>which</b> thing. It never says <b>who may</b>. Missing object checks have been number one on the OWASP list of API security risks since 2019.`],
 ['ck', { k: 'choice', q: R`Your API gateway (the shared entrance) verifies every token and forwards the request with the member number. Which statement is right?`, o: [
   [R`The services behind it need no further checks`, false, R`The gateway knows who is calling. It does not know whose loan 1002 is.`],
   [R`Each service must still check that this member may touch this object`, true, R`Only the service that owns the loans can answer that.`],
   [R`The gateway should load each loan and compare the owner`, false, R`Then the gateway needs the data and rules of all services, and becomes one large shared application.`],
   [R`The check is only needed for write requests`, false, R`Reading a stranger’s data is the most common damage.`]],
   hint: R`Which of the two questions can the entrance answer?`, sol: R`Authentication at the entrance, authorisation at the data.` }]
]},

{ id: 'l8', lv: 3, title: 'Token traps, and OAuth in one picture', goal: 'Verify a JWT correctly, limit the damage of a stolen token, and explain delegated access.', b: [
 ['p', R`The most common signed token is the <b>JWT</b> (JSON Web Token). It has three parts with dots between them: a header, the claims, and a signature. The first two are only encoded, so <b>anyone can read them</b>. The signature stops people from changing them.`],
 ['p', R`<pre class="code"><code>header   {"alg": "ES256", "kid": "key-7"}
claims   {"iss": "https://login.library.example", "aud": "loans-api",
          "sub": "member-88", "scope": "loans:read", "exp": 1767226500}
signature  computed by the login service with its private key</code></pre>`],
 ['rule', 'Verify all of it, in this order', R`1. Accept only the signing methods <b>you</b> have configured. Never the one the token suggests.<br>2. Pick the key from <b>your</b> trusted list by its ID and check the signature.<br>3. <code>exp</code>: still valid? Allow a minute for clocks that differ.<br>4. <code>iss</code>: from the login service you trust?<br>5. <code>aud</code>: made for <b>this</b> API?<br>6. Only then look at <code>sub</code> and <code>scope</code>.`],
 ['p', R`Each skipped step has a known attack. A token with <code>"alg": "none"</code> and no signature was accepted by several early libraries. If a server lets the token choose, an attacker can name a method in which your <b>public</b> key is used as the shared secret. And without the <code>aud</code> check, a token that was made for a harmless game can open the loans API, if both trust the same login.`],
 ['h', 'How long may a stolen token live?'],
 ['p', R`A signed token cannot be called back, because nobody asks the login service. So keep it short, 5 to 15 minutes, and pair it with a <b>refresh token</b>: a long-lived secret that is stored safely, sent only to the login service, and exchanged there for a new access token. Signing out deletes the refresh token. The damage of a stolen access token ends with its minutes. For the rare “stop this one now”, the services keep a small list of revoked IDs until those tokens would have ended anyway.`],
 ['h', 'Letting another app in'],
 ['p', R`A reading app wants to show your loans. Giving it your password would give it everything, for ever. <b>OAuth 2</b> gives it a limited key instead.`],
 ['viz', 's02_oauth', 'Follow the password: which two parties ever see it? Then follow the one-time code.'],
 ['trap', R`Using an OAuth access token as proof of sign-in. It says “the holder may read loans”. It does not say “the person at the keyboard is member 88”. For sign-in there is <b>OpenID Connect</b>, a layer on top of OAuth with a separate ID token made for exactly your app. Also do not build this yourself: use a well-tested library, and the settings from the current best practice (RFC 9700, 2025): code flow with PKCE, exact redirect addresses, no tokens in URLs.`],
 ['ck', { k: 'choice', q: R`Access tokens live 10 minutes and are checked without a lookup. An employee is dismissed at 9:00 and the refresh token is deleted at once. Ignore clock differences. What is the worst case?`, o: [
   [R`Access ends at 9:00`, false, R`The services do not ask anybody. The current token is still valid.`],
   [R`Access ends at 9:10 at the latest`, true, R`The newest token was made just before 9:00 and cannot be renewed.`],
   [R`Access continues until the refresh token would have ended`, false, R`It was deleted, so it cannot be exchanged any more.`],
   [R`Access continues until the signing key is changed`, false, R`The end time inside the token stops it much earlier.`]],
   hint: R`When could the last access token have been issued?`, sol: R`The lifetime of the access token is your reaction time. If 10 minutes is too long for some actions, such as payments, make those check with the login service.` }],
 ['ck', { k: 'choice', q: R`Someone suggests putting the member’s medical note into the JWT “because it is signed”. Your answer?`, o: [
   [R`Fine, the signature protects it`, false, R`The signature protects against changes. It does not hide anything.`],
   [R`Fine, if the token travels over TLS only`, false, R`TLS protects the way. The client, its logs and every service that receives the token can still read it.`],
   [R`No: everyone who holds the token can read its content`, true, R`The claims are only encoded. Keep them small and boring.`],
   [R`No, because JWTs can hold only numbers`, false, R`They can hold any JSON.`]],
   hint: R`Signed or encrypted?`, sol: R`Put an ID into the token and let the service that needs the note fetch it, with its own permission check.` }]
]},

{ id: 'l9', lv: 3, title: 'Two people edit one record', goal: 'Prevent lost updates with a version check over HTTP.', b: [
 ['p', R`Ana corrects the title of a book. Ben, who opened the same form a moment earlier, changes the shelf and saves. Ana’s correction disappears. No error, no log entry. This is a <b>lost update</b>, and it happens in every form that loads a record, waits for a person and saves the whole record.`],
 ['viz', 's02_etag', 'In the first tab find the step where information is destroyed. In the second tab, say what Ben’s program must do after the 412.'],
 ['rule', 'Optimistic concurrency', R`Do not lock. Give every version a label, the <b>ETag</b>. The client sends it back with <code>If-Match</code>. The server changes the record only if the label still fits: <pre class="code"><code>UPDATE books SET title = …, version = 9
WHERE id = 5 AND version = 8</code></pre>One row changed: success. Zero rows changed: someone was faster, answer <b>412</b>.`],
 ['p', R`Checking and writing must be <b>one</b> step inside the database, as in this UPDATE. A program that first reads the version, compares it and then writes has a gap in the middle, and two requests can both pass through the gap.`],
 ['p', R`Why not lock the record while Ana edits? Because Ana goes to lunch. Locks across a network need an end time, and then you need a check for late writers anyway. “Optimistic” means: conflicts are rare, so let everyone work and check at the end. If conflicts are common, such as 500 people booking the last ten seats, most would fail and retry. Then use a queue or a direct atomic change (Workbook 06).`],
 ['p', R`The same label saves traffic when reading. The client sends <code>If-None-Match: "v8"</code>, and if nothing has changed the server answers <b>304 Not Modified</b> without a body.`],
 ['trap', R`Letting the client drop the header. If <code>If-Match</code> is optional, the one careless client overwrites everyone else. For records that people edit, refuse writes without it: <b>428 Precondition Required</b>. And after a 412, do not simply fetch the new ETag and send the <b>old</b> body again. That is the lost update with extra steps. Merge, or ask the person.`],
 ['ck', { k: 'choice', q: R`After a 412, a client program fetches the record, takes only the new ETag, and resends its old full body. What happens?`, o: [
   [R`The server refuses again`, false, R`The label is now current, so the condition holds.`],
   [R`It succeeds, and the other person’s change is lost`, true, R`The check was satisfied, but the content is still based on the old version.`],
   [R`It succeeds, and both changes are kept`, false, R`The full body carries the old values of all other fields.`],
   [R`The server merges both versions`, false, R`HTTP does not merge. The client has to.`]],
   hint: R`What is inside the body that is sent the second time?`, sol: R`The ETag protects only if the new body was built from the version that the label names.` }]
]},

{ id: 'l10', lv: 3, title: 'Rate limits that callers can live with', goal: 'Design a limit as part of the contract, and tell the caller how to behave.', b: [
 ['p', R`One partner’s program has a bug and asks for the same page 3,000 times per second. All other partners get errors. You add a limit in a hurry. Now a second partner complains: at night their honest import suddenly gets “429” and stops, and nobody had told them about a limit.`],
 ['p', R`A <b>rate limit</b> says how fast one caller may ask. It protects others from one loud caller. It is part of the promise, so it needs the same care as a field.`],
 ['rule', 'A limit has five parts', R`<b>Who</b> is counted: account, API key, person, IP address?<br><b>What</b> is counted: requests, or cost points, so that a heavy export counts 50?<br><b>How much</b>, and how large a <b>burst</b> is allowed?<br><b>What happens</b>: 429 with <code>Retry-After</code>, and nothing was done.<br><b>How the caller can see it coming</b>: the amount left, in headers of normal answers.`],
 ['p', R`The usual mechanism is a <b>token bucket</b>. The bucket holds up to $b$ tokens and gets $r$ new ones per second. Each request takes one. An empty bucket means 429. So short bursts of up to $b$ are fine, and the long-term speed is $r$.`],
 ['viz', 's02_bucket', 'Refill 5, bucket 20, caller 12 per second. Predict in which second the first refusal comes. Then find a bucket size that hides the problem for longer. Does it solve it?'],
 ['ex', 'When does the bucket run dry?', R`Bucket 20, refill 5 per second, caller 12 per second.`, [
   R`Every second the bucket loses $12 - 5 = 7$ tokens.`,
   R`Counting the refill at the start of each second: after second 1 there are $20 - 12 = 8$ left (it was already full). After second 2: $8 + 5 - 12 = 1$.`,
   R`Second 3: $1 + 5 = 6$ tokens for 12 requests, so 6 are refused.`,
   R`From then on 5 per second pass and 7 are refused.`,
   R`Check over a minute: at most $20 + 59 \times 5 = 315$ accepted out of 720 ✓.`]],
 ['p', R`Tell callers early. Many APIs send <code>X-RateLimit-Remaining</code> or similar. A common format, the <code>RateLimit</code> and <code>RateLimit-Policy</code> headers, is still a draft at the IETF (the group that writes internet standards) at the end of 2026. Keep the short-term limit (“5 per second”) separate from the <b>quota</b> (“100,000 per month”). They need different answers: “wait two seconds” or “buy a larger plan”.`],
 ['trap', R`Counting only by IP address. A whole school or a mobile network can share one address, so hundreds of honest users share one limit. An attacker, on the other hand, rents ten thousand addresses. Count by account after sign-in. Before sign-in, use several weak signals together. And a server with 10 copies that each count on their own allows 10 times the limit. Workbook 15 designs the shared counter.`],
 ['ck', { k: 'num', q: R`A bucket holds 100 tokens and is full. It refills with 10 per second. How many requests can a caller get through in the first 30 seconds at most?`, a: 400, l: 'requests', hint: R`What is there at the start, plus what arrives.`, sol: R`$100 + 30 \times 10 = 400$ (counting the refill continuously).`, miss: [[300, R`You forgot the full bucket at the start.`], [100, R`The bucket also refills.`]] }],
 ['ck', { k: 'choice', q: R`Your limit answers 429 without <code>Retry-After</code>. 2,000 devices hit it at the same moment and all retry after exactly 1 second. What do you change first?`, o: [
   [R`Raise the limit until nobody is refused`, false, R`Then the limit protects nothing.`],
   [R`Answer 200 with an empty list, so that they stop retrying`, false, R`They would believe there is no data.`],
   [R`Send <code>Retry-After</code> values that differ, and document that clients should add a random wait`, true, R`The crowd is spread out. Without it, it returns together every second.`],
   [R`Close the connection without an answer`, false, R`Silence looks like a network fault, and many clients retry at once.`]],
   hint: R`The problem is that they all come back together.`, sol: R`The server is the only one who sees the whole crowd, so the server can spread it. Chapter 4 adds the random wait on the client’s side.` }]
]},

{ id: 'l11', lv: 3, title: 'Changing the promise without breaking it', goal: 'Tell compatible changes from breaking ones and run a migration to the end.', b: [
 ['p', R`You cannot update all clients at the same moment. Even inside one company, a rolling deployment (replacing servers a few at a time) means that old and new versions run side by side for minutes. And if the new version is bad, you go back. So every change must work in <b>both</b> directions for a while: old client with new server, new client with old server.`],
 ['rule', 'Compatible or breaking?', R`<b>Compatible</b>: an old client that follows the documents notices nothing. Usually: adding optional things, or accepting more than before.<br><b>Breaking</b>: removing or renaming, requiring more, accepting less, changing a meaning, a unit, a default or an order.<br>In one line: <b>ask for no more, promise no less</b>.`],
 ['viz', 's02_sort_change', 'The contract tells clients to ignore unknown fields in answers. Sort the changes. Two of them raise no error anywhere and still break callers.'],
 ['h', 'Expand, move, contract'],
 ['ex', 'Split one name field into two', R`Today: <code>"name": "Ana Ruiz"</code>. Wanted: <code>first</code> and <code>last</code>. 40 client programs, some not yours.`, [
   R`<b>Expand</b>: answers carry all three fields. Requests accept either form. Nobody breaks.`,
   R`<b>Move</b>: announce it, with an example and a date. Count who still uses <code>name</code>. You can count writes. For reads you cannot see which field a client looks at, so ask, or give each client a version.`,
   R`Send headers on old use: <code>Deprecation</code> (RFC 9745) says “this is old since…”, <code>Sunset</code> (RFC 8594) says “it stops working on…”.`,
   R`<b>Rehearse</b>: switch the old form off for ten minutes on an announced day. Forgotten clients show up while you can still switch back.`,
   R`<b>Contract</b>: remove <code>name</code>. Check: at each step, could you go back one step without losing data? Yes ✓. That is the test of a good migration.`]],
 ['p', R`When is a new version needed? Only if old and new cannot live side by side in one shape. Then put the version where everyone can see it: in the path (<code>/v2/loans</code>) or in a header with a date. A version number moves nobody by itself. It only gives you <b>two</b> things to run, test and secure until the last client has left.`],
 ['trap', R`“We only added a value.” The status list was <code>open, returned</code>. Now there is also <code>lost</code>. A client with <code>if returned … else open</code> shows lost books as open. If a list can grow, say so in the contract on day one, and say what a client should do with a value it does not know.`],
 ['ck', { k: 'choice', q: R`A phone app version from last year sends <code>{"book_id": 5}</code> to create a hold. The new server wants to know the pick-up branch. Which change is compatible?`, o: [
   [R`Require <code>branch_id</code> and answer 400 with a very clear message`, false, R`Clear, and still every old app is broken.`],
   [R`Make <code>branch_id</code> optional. If it is missing, use the member’s home branch`, true, R`Old apps keep working with a sensible default. New apps can choose.`],
   [R`Require it, but only on <code>/v1/holds</code> starting next month`, false, R`Old apps use exactly that address. A date does not update them.`],
   [R`Accept the request, store a hold without a branch and send no error`, false, R`Nothing fails at first. Then nobody knows where to bring the book.`]],
   hint: R`What will the old app, unchanged, experience?`, sol: R`New needs of the server must have a default that makes sense for old clients. If no sensible default exists, that is a sign for a new version.` }]
]},

{ id: 'l12', lv: 4, title: 'Paging through a list on many machines', goal: 'Compute the cost of deep pages on shards and design a cursor for a moving, sharded list.', b: [
 ['p', R`The national library has 2 billion loan records on 20 <b>shards</b> (machines that each hold a part of the rows). A page asks for 50 loans, newest first. No single shard knows the newest 50 of all. So each returns its own newest 50, and a merging server picks the best 50 of 1,000. That works well, for page 1.`],
 ['viz', 's02_deep', 'Go to page 201 and read the table. Then predict what happens to each row when you double the shards.'],
 ['rule', 'The cost of a deep page', R`With $S$ shards, page size $p$ and offset $k$, each shard must return its first $k + p$ rows, because all skipped rows might live on one shard. The merger receives $$S\,(k + p) \text{ rows for an offset, } \quad S\,p \text{ rows for a cursor.}$$`],
 ['ex', 'Page 201', R`$S = 20$, $p = 50$, page 201, so $k = 200 \times 50 = 10{,}000$.`, [
   R`Offset: each shard sorts and returns $10{,}050$ rows.`,
   R`The merger receives $20 \times 10{,}050 = 201{,}000$ rows and throws away $200{,}950$.`,
   R`At 200 bytes per row that is 40 MB through the network for one page.`,
   R`Cursor: every shard starts at the place $(created\_at, id)$ and returns 50 rows. The merger receives 1,000 rows, 0.2 MB.`,
   R`Ratio: $201$. In general it equals the page number, whatever $S$ is ✓. Search engines therefore refuse deep offsets. Elasticsearch, for example, stops at 10,000 by default.`]],
 ['p', R`One shared cursor works if all shards use the <b>same order</b> with a unique last column. If shards produce results in their own way (for example a merged feed from several systems), the cursor has to hold one position per source: <code>{A: 812, B: 77, C: end}</code>. It grows with the number of sources, so sign it and limit its size.`],
 ['p', R`Now time. Rows move while the reader pages. Three honest promises are possible:`],
 ['p', R`<table class="t"><thead><tr><th>Promise</th><th>How</th><th>Price</th></tr></thead><tbody><tr><td>Live: no repeats and no gaps among rows that do not change</td><td>cursor on a column that never changes</td><td>none</td></tr><tr><td>Frozen: the list as it was at the start</td><td>a read time in the cursor, with a database that keeps old versions</td><td>old versions cannot be cleaned up, so the cursor must expire</td></tr><tr><td>Export: a complete file</td><td>a job that writes a file, 202 and a status page</td><td>minutes of delay</td></tr></tbody></table>`],
 ['trap', R`A cursor on a column that changes, such as <code>updated_at</code>. A row that is updated while you read jumps to the other end of the list. You see it twice, or never, depending on the direction. If you page for synchronising (“give me everything that changed”), sort by <code>updated_at</code> <b>ascending</b>: changed rows move ahead of you and are read again, which is harmless. Even then, a transaction (a group of changes that becomes visible only at its end) that finishes late can carry an earlier time than rows you have already read. Read again with a few seconds of overlap, or use a real change log (Workbook 08).`],
 ['p', R`The cursor comes back from the outside, so treat it as hostile input. A client can decode it and change the tenant number inside. Sign it, check it against the signed-in caller, and answer 400 with the code <code>cursor_expired</code> when it is too old, so the client knows to start again.`],
 ['ck', { k: 'num', q: R`12 shards, page size 100, page 51, offset paging. How many rows does the merging server receive?`, a: 61200, l: 'rows', hint: R`The offset for page 51 is $50 \times 100$.`, sol: R`$k = 5000$. Each shard returns $5000 + 100 = 5100$ rows. $12 \times 5100 = 61{,}200$.`, miss: [[60000, R`You forgot the page itself: $k + p$ rows per shard.`], [1200, R`That is the cost with a cursor.`], [5100, R`That is one shard.`]] }],
 ['ck', { k: 'choice', q: R`A partner synchronises your loans every hour with “all rows, sorted by <code>updated_at</code> descending, by cursor, until the time of my last run”. Loans change during the run. What can go wrong?`, o: [
   [R`Nothing, because cursors never miss rows`, false, R`They do not miss rows whose sort value stays the same.`],
   [R`A row that is updated during the run jumps to the top, behind the reader, and is not seen in this run`, true, R`In this run it is missed. It is caught in the next one only if the partner remembers the <b>start</b> time of this run, not the end time.`],
   [R`The cursor becomes invalid with every update`, false, R`The cursor is only a place in the order. It stays usable.`],
   [R`The shards return the rows in different orders`, false, R`With a shared order and a unique tie-breaker they merge correctly.`]],
   hint: R`In which direction does an updated row move, and in which direction does the reader walk?`, sol: R`Walk towards the moving end: ascending order. Then an updated row lands ahead of you.` }]
]},

{ id: 'l13', lv: 4, title: 'Ten years of one API', goal: 'Plan an interface that will be changed a hundred times by people who never met its first users.', b: [
 ['p', R`Year one: 3 clients, all known by first name. Year ten: 40,000 clients, among them a hospital that bought its software from a company that no longer exists. You want to change the order of a list that was never documented. Within an hour the phone rings.`],
 ['rule', 'Hyrum’s law, in our words', R`With enough users, <b>everything a client can observe</b> will be relied on by somebody: the order of a list, the text of an error, the length of an ID, even how fast you answer. What you wrote in the documents protects your conscience. It does not protect their programs.`],
 ['p', R`So keep things unobservable that you want to keep free. Return IDs with varying lengths and mixed characters from day one. Shuffle lists that have no promised order. Send unknown extra fields to test clients. The TLS community does this on purpose under the name <b>GREASE</b> (RFC 8701): browsers send meaningless reserved values, so that servers which choke on unknown values are found today and not when a real new value arrives. A joint that is never moved rusts.`],
 ['h', 'One core, many faces'],
 ['p', R`Running a full copy of the code for each old version is not possible for ten years. A better idea is known from Stripe’s public description of its API: the core speaks only the newest version. Each breaking change is written once, as a small function that turns the new shape into the previous one. An old client’s answer walks down this ladder until it reaches its own date.`],
 ['viz', 's02_ladder', 'A client from January 2025 asks in 2026. Predict the body after each undo.'],
 ['ex', 'What do 60 old versions cost?', R`60 breaking changes over ten years. Each undo step takes 20 microseconds. 90% of the traffic uses versions at most 5 steps old, 10% is 60 steps old.`, [
   R`Average steps per request: $0.9 \times 5 + 0.1 \times 60 = 10.5$ (taking the worst case of 5 for the new ones).`,
   R`Processor time: $10.5 \times 20 = 210$ microseconds per request.`,
   R`At 8,000 requests per second: $8000 \times 0.00021 = 1.68$ processor cores. Cheap.`,
   R`The real price is thinking. Every change needs an undo, a test with recorded old requests, and an answer to “can the new meaning even be expressed in the old shape?”.`,
   R`If it cannot (one author became a list of authors), the undo must choose, for example the first author, and that loss must be documented ✓.`]],
 ['p', R`Things that make the tenth year bearable, and cost almost nothing in the first: every client has its own key, so you can see who uses what. Each answer has an envelope object, never a bare list, so there is room for a <code>next</code> field. Amounts carry a currency, times carry a zone. IDs are strings. Enumerations are documented as open. And every version has an announced end.`],
 ['trap', R`Believing that internal APIs do not need this. Your own older servers, messages waiting in queues, files written last year and the phone apps in people’s pockets are all “old clients”. The rollback after a bad deployment is the most common old client of all: the version from yesterday reads data that was written by the version from today.`],
 ['ck', { k: 'choice', q: R`You must reduce the risk that clients depend on things you never promised. Which measure works <b>best</b>?`, o: [
   [R`A sentence in the documents: “the order is not guaranteed”`, false, R`Correct, and read by almost nobody. The programs work, so nobody looks.`],
   [R`Returning the list in a different order on each call from the first day`, true, R`A client that depends on the order breaks in its author’s first test, when it is cheap to fix.`],
   [R`Asking clients to sign a contract`, false, R`It settles who pays. The hospital still stands still.`],
   [R`Starting to shuffle once there are many clients`, false, R`That is exactly the breaking change you wanted to avoid. It must be there from the start.`]],
   hint: R`When does the author of the client find out?`, sol: R`Only behaviour teaches. What varies from day one cannot be relied on.` }],
 ['ck', { k: 'num', q: R`With the ladder method, a request from a client that is 24 changes old needs 24 undo steps at 25 microseconds each. How many milliseconds does that add?`, a: 0.6, l: 'ms', hint: R`1,000 microseconds are 1 ms.`, sol: R`$24 \times 25 = 600$ microseconds $= 0.6$ ms.`, miss: [[600, R`That is in microseconds.`]] }]
]}
],
practice: [
 [1, R`Design addresses and methods for a school that lends musical instruments: list free violins, lend one to a pupil, extend a loan by one term, report damage, take the instrument back. Say for each request what happens if it is sent twice.`, R`Which nouns hide in “extend” and “report damage”?`, R`<table class="t"><thead><tr><th>Wish</th><th>Request</th><th>Sent twice</th></tr></thead><tbody><tr><td>free violins</td><td><code>GET /instruments?type=violin&amp;free=true</code></td><td>harmless</td></tr><tr><td>lend</td><td><code>POST /loans</code></td><td>a second loan, unless the server refuses because the violin is taken (409)</td></tr><tr><td>extend</td><td><code>POST /loans/12/extensions</code>, or <code>PATCH /loans/12</code> with the new end date</td><td>the first adds two terms, the second is harmless</td></tr><tr><td>damage</td><td><code>POST /instruments/5/damage-reports</code></td><td>two reports</td></tr><tr><td>take back</td><td><code>PUT /loans/12/return</code> with a date</td><td>harmless</td></tr></tbody></table>A weak answer has <code>/extendLoan</code> and does not notice that sending the end date solves the double-send problem.`],
 [1, R`An API answers <code>200 {"status": "error", "message": "Card expired 03/26"}</code>. Name three different readers of this answer who are misled, and rewrite it.`, R`Think of the client program, machines on the way, and the person on call.`, R`(1) The client program thinks it worked, unless it was specially written. (2) A cache may store the “successful” answer. A balancer counts the server as healthy. (3) The dashboard shows 0% errors while members cannot borrow. Also, the client would have to search in the text to find the reason, and the text will change.<br>Better: status 403 with <code>{"type": "https://api.library.example/problems/card-expired", "title": "Library card expired", "code": "card_expired", "expired_on": "2026-03-31", "renew_url": "…"}</code>. Now a program can offer “renew card”.`],
 [2, R`Find the bug: <code>GET /loans?limit=20&after=2026-05-01T10:00:00</code> returns loans with <code>created_at</code> older than <code>after</code>, sorted by <code>created_at</code>. Two members complain about missing loans. Explain, and write the correct query.`, R`What if many loans have the same time?`, R`If a page ends in the middle of a group of loans with the same time, the next page starts with strictly older ones, and the rest of the group is never shown. Using “older or equal” would repeat the whole group, and with more than 20 equal times it would never move on.<br>Correct: sort by <code>(created_at, id)</code> and continue with <code>WHERE (created_at, id) &lt; (last_time, last_id) ORDER BY created_at DESC, id DESC LIMIT 21</code>, with an index on both columns. Put both values into one opaque cursor.`],
 [2, R`A partner asks for a “total number of results” on every page of a search over 300 million rows. Give the partner three alternatives and the cost of each.`, R`What do they want the number for?`, R`An exact count must touch all matching rows (or index entries) for each request. Alternatives: (1) “more than 1,000 results”: count up to a limit and stop. Cheap and enough for a page that shows “1,000+”. (2) An estimate from the statistics of the database or a sketch: nearly free, a few percent off, good for sorting out empty searches. (3) A separate, slower endpoint for the exact count with its own rate limit, or a nightly number.<br>A strong answer first asks what the number is for. Often it is only to decide whether to show “next”.`],
 [2, R`Your service gets a JWT. The signature is right, and it has not expired. Your colleague says that is enough. Construct two concrete attacks that still work.`, R`Who made it, and for whom?`, R`(1) <b>Wrong audience</b>: the same login service also signs tokens for a small game. A player takes the game’s token and sends it to the loans API. The signature is right, because the signer is the same. Without the <code>aud</code> check it is accepted.<br>(2) <b>Wrong issuer</b>: your list of keys contains the test login service, where anyone can create accounts. Someone makes a token there for “member-88”. Without the <code>iss</code> check, a test account opens real data.<br>Two more: a scope of <code>loans:read</code> used for a write, and a perfectly valid token used on another member’s loan (object check). “Signed and not expired” answers only “somebody we know made this recently”.`],
 [3, R`You have to change <code>amount</code> from euros with decimals (<code>12.5</code>) to whole cents (<code>1250</code>). 40 clients read and write it. Plan the migration, and name the one thing you must never do.`, R`Same name, new unit?`, R`Never reuse the name <code>amount</code> with the new unit. A client that was not changed would charge 1,250 euros, and no check would notice.<br>Expand: add <code>amount_cents</code> to all answers and accept either field in requests. Refuse a request that contains both with different values. Move: announce, count per API key who still writes <code>amount</code>, contact them, send <code>Deprecation</code> and <code>Sunset</code>. For reads, give each client a dated version, so you know which shape it needs. Rehearse switching off for a short, announced time. Contract: stop accepting <code>amount</code>, later stop sending it.<br>Rollback check: while both fields exist, the previous server version still understands everything that is stored, because the stored form changes only after the expand step has been running everywhere.`],
 [3, R`A client stores your loan IDs in a column of 10 characters, because all IDs so far had 8. You are about to switch to 22 characters. The documents say “ID: string”. Who is right, and what do you do now and for next time?`, R`Being right does not keep the hospital running.`, R`By the document you are right. In practice the client cuts off the IDs or fails, and your support pays for it. Now: announce the new length with an example, offer test data with long IDs, give new accounts long IDs first, then move the others in groups, and watch the 404 rate for each client, because cut-off IDs show up as 404.<br>Next time: write “up to 64 characters, letters, digits, dash and underscore”, and use IDs of different lengths from the beginning, so that nobody can assume one. That is Hyrum’s law used in your favour.`],
 [3, R`Two copies of a client program share one API key, and each limits itself to the documented 100 requests per second. They get 429s. In addition your own API has 8 servers that count separately. What limit does a caller really experience? How should both sides change?`, R`Do the two numbers for the two sides separately.`, R`Client side: two copies at 100 make 200 per second for one key, twice the limit. They must share the budget (50 each, or a common counter), or adapt to the <code>remaining</code> header and to 429.<br>Server side: if each of the 8 servers allows 100, a caller whose requests are spread evenly can reach 800 per second. If a caller happens to stick to one server through one connection, it gets 100. So the experienced limit depends on luck, which is the worst kind of contract. Fix: a shared counter, or give each server 100/8 = 12.5 per second plus some burst, which is only right if the spreading is even. Approximate is fine for protection. For billing you need exact counts.`],
 [4, R`<b>Prove</b> that offset paging over an unchanged list with a non-unique sort key can still skip and repeat rows, although nobody inserts or deletes anything. Then say why adding the primary key to the sort order fixes it.`, R`What does the database promise about rows with equal keys?`, R`SQL promises an order only by the columns in ORDER BY. Take rows A, B, C, D with equal keys and page size 2. The first query may be answered through an index and give A, B, C, D, so page 1 is {A, B}. The second query, with OFFSET 2, may be answered by a parallel scan and see the order C, A, D, B. Skipping two gives {D, B}. The reader has seen A, B, D, B: B twice, C never. Both answers were correct by the rules, because each order is a legal order of equal keys.<br>With <code>ORDER BY key, id</code> no two rows are equal, so exactly one legal order exists. Every query must produce it, and “positions 3–4” means the same rows each time. A list that changes still moves with offsets, which is the separate problem that a cursor solves.`],
 [4, R`You own an API with 40,000 clients. A security problem forces you to remove a parameter within 14 days that 900 clients still use. Write the plan day by day, including how you find the clients, how you test the removal, what you do with those who do not answer, and which mistake from year one made this harder than necessary.`, R`Your tools: per-client keys, brownouts, a compatible replacement, a list of exceptions.`, R`<b>Day 0–1</b>: count use of the parameter per API key for the last 30 days, ordered by traffic and by importance (hospitals first). Close the hole as far as possible at once: refuse the parameter for all keys that did <b>not</b> use it in 30 days. That protects most clients immediately and breaks nobody.<br><b>Day 1–2</b>: ship a safe replacement and a guide with an example. Write to all 900, with their own numbers: “your key …3f sent it 1,204 times yesterday”. Announce the date.<br><b>Day 4, 7, 10</b>: brownouts. The parameter is refused for 10 minutes, then 1 hour, then 4 hours, at announced times, with a clear error code and a link. Watch who calls support.<br><b>Day 7–13</b>: phone the largest remaining ones. For those who cannot change, isolate: allow the parameter only for listed keys, from fixed addresses, with a low rate limit and extra logging, with a signed end date.<br><b>Day 14</b>: refuse for everyone else.<br>Typical early mistakes: keys shared between customers, no contact address per key, no measurement of parameter use, and an error format without a code or link. A weak answer sends one email and waits.`]
]});
}
