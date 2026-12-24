{
const { fmt, big, dur, hash } = K, RED = 'var(--red)';
const range = n => Array.from({ length: n }, (_, i) => i);

/* ===== Unit 1 ===== */
K.flow('s08_wait', { w: 720, h: 360, label: 'An order and its consequences', nodes: {
  u: [70, 180, 'Ana', 'client'], s: [250, 180, 'Shop', 'service', 'takes orders'], db: [250, 315, 'Orders', 'db'],
  p: [610, 45, 'Print file', 'worker', '7.2 s'], m: [610, 135, 'Mail company', 'ext', '0.9 s'], r: [610, 225, 'Packing room', 'service', '0.4 s'], t: [610, 315, 'Statistics', 'service', '0.15 s'] },
  edges: ['u>s', 's>db'], scenes: [
    { t: 'All in one go', edges: ['s>p', 's>m', 's>r', 's>t'], steps: [
      { t: 'Order', go: 'u>s', msg: 'order', say: 'Ana presses “Order”.', note: { u: '0 s' } },
      { t: 'Save', go: 's>db', msg: 'save', say: 'The order is safe after 20 ms. The shop could answer now.', note: { u: '0.02 s' } },
      { t: 'Print file', go: 's>p', msg: 'build', say: 'The program builds the print file. Ana looks at a turning circle.', note: { u: '7.2 s' } },
      { t: 'Three more calls', go: ['s>m', 's>r', 's>t'], msg: ['mail', 'pack', 'count'], say: 'Mail, packing room, statistics, one after the other.', note: { u: '8.7 s' } },
      { t: 'Thank you', go: 's>u', msg: 'thank you', say: 'After 8.67 seconds she gets her answer. If only one of the five parts fails, she gets an error.', note: { u: '8.7 s' } }] },
    { t: 'The mail company is down', edges: ['s>p', 's>m', 's>r', 's>t'], steps: [
      { t: 'Save', go: ['u>s', 's>db'], msg: ['order', 'save'], say: 'The order is saved, as before.' },
      { t: 'Print file', go: 's>p', msg: 'build', say: 'The print file is ready after 7 seconds.' },
      { t: 'Mail', go: 's>m', msg: 'mail', down: 'm', bad: 1, say: 'The mail company does not answer. The program waits, and stops with an error.' },
      { t: 'Error', go: 's>u', msg: 'error 500', bad: 1, say: 'Ana reads “something went wrong”. But the order IS saved. She orders again, and will get two calendars.', note: { db: '2 orders' } }] },
    { t: 'Save, then answer', nodes: { q: [430, 180, 'To-do list', 'queue'] }, edges: ['s>q', 'q>p', 'q>m', 'q>r', 'q>t'], steps: [
      { t: 'Order', go: 'u>s', msg: 'order', say: 'The same order.' },
      { t: 'Save order and jobs', go: ['s>db', 's>q'], msg: ['save', '4 jobs'], say: 'The shop writes down the order and the four pieces of work that are still open.' },
      { t: 'Answer', go: 's>u', msg: 'thank you', say: 'After about 20 ms the answer is there, and it is true.', note: { u: '0.02 s' } },
      { t: 'Workers', go: ['q>p', 'q>r', 'q>t'], say: 'Workers do the jobs, each at its own speed.', hot: ['q'] },
      { t: 'Mail company is down', go: 'q>m', down: 'm', bad: 1, say: 'The mail has to wait. It is tried again in a minute. Ana notices nothing, and the order is not in danger.', note: { m: 'again later' } }] }] });

K.seq('s08_promise', { w: 700, label: 'Work kept in memory and work that was saved', actors: [['a', 'Ana', 'client'], ['s', 'Shop', 'service'], ['d', 'Database', 'db'], ['w', 'Worker', 'worker']], scenes: [
  { t: 'Only in memory', steps: [
    { from: 'a', to: 's', msg: 'order 7', say: 'The order arrives.' }, { from: 's', to: 'd', msg: 'save order 7', say: 'The order is saved. The print file is not mentioned anywhere.' },
    { from: 's', to: 'a', msg: '“Thank you”', k: 'reply', say: 'The answer goes out.' }, { at: 's', msg: 'in memory: print file for 7', say: 'The program remembers that it has something to do.' },
    { at: 's', msg: 'stopped: new version', k: 'crash', say: 'The process is stopped. Its memory is gone.' }, { at: 'd', msg: 'order 7: paid', say: 'The database knows an order. Nobody knows that a print file is missing.' }] },
  { t: 'Saved first', steps: [
    { from: 'a', to: 's', msg: 'order 7', say: 'The same order.' }, { from: 's', to: 'd', msg: 'order 7 + job “print 7”', say: 'Order and job are saved together.' },
    { from: 's', to: 'a', msg: '202, see /jobs/7', k: 'reply', say: '“Accepted.” The answer contains an address for questions.' }, { at: 's', msg: 'stopped: new version', k: 'crash', say: 'The process is stopped again.' },
    { from: 'w', to: 'd', msg: 'what is open?', say: 'A worker, perhaps on another machine, asks for open jobs.' }, { from: 'd', to: 'w', msg: 'print 7', k: 'reply', say: 'The debt is still there.' },
    { from: 'w', to: 'd', msg: 'print 7: done', say: 'The file is built, the state changes, and Ana can see it at her address.' }] }] });

K.flow('s08_shapes', { w: 700, h: 290, label: 'A to-do list and a diary', nodes: {}, scenes: [
  { t: 'To-do list', nodes: { s: [75, 140, 'Shop', 'service'], q: [290, 140, 'To-do list', 'queue', '4 jobs'], a: [600, 60, 'Worker A', 'worker'], b: [600, 220, 'Worker B', 'worker'] }, edges: ['s>q', 'q>a', 'q>b'], steps: [
    { t: 'Four jobs', go: 's>q', msg: 'print 1, 2, 3, 4', say: 'Four files must be built.', note: { q: '1  2  3  4' } },
    { t: 'Sharing', go: ['q>a', 'q>b'], msg: ['1', '2'], say: 'Both workers take one job each. They do the same kind of work, so it does not matter who gets which.', note: { q: '3  4' } },
    { t: 'Next', go: ['q>a', 'q>b'], msg: ['4', '3'], say: 'B was faster and got job 3. Each job goes to one worker.', note: { q: 'empty' } },
    { t: 'Done', say: 'Finished jobs disappear from the list. A third worker would make it faster. It would not find old jobs.', note: { a: 'did 1, 4', b: 'did 2, 3' } }] },
  { t: 'Diary', nodes: { s: [75, 140, 'Shop', 'service'], q: [290, 140, 'Diary', 'queue', 'keeps 7 days'], a: [600, 45, 'Packing', 'service'], b: [600, 145, 'Statistics', 'service'], c: [600, 245, 'Bonus points', 'service', 'new today'] }, edges: ['s>q', 'q>a', 'q>b', ['q>c', { dash: 1 }]], steps: [
    { t: 'Four facts', go: 's>q', msg: 'paid 1, 2, 3, 4', say: 'Four orders were paid.', note: { q: '1  2  3  4' } },
    { t: 'Packing reads', go: 'q>a', msg: '1 to 4', say: 'Packing reads all four and moves its bookmark.', note: { a: 'bookmark: 4' } },
    { t: 'Statistics is slower', go: 'q>b', msg: '1 and 2', say: 'Statistics has read two. The entries stay for it.', note: { b: 'bookmark: 2' } },
    { t: 'A new reader', go: 'q>c', msg: '1 to 4', say: 'A new service starts at the beginning and gets everything that is still kept. The shop was not changed for this.', note: { c: 'bookmark: 4' } }] },
  { t: 'Wrong: two services, one list', nodes: { s: [75, 140, 'Shop', 'service'], q: [290, 140, 'To-do list', 'queue'], a: [600, 60, 'Packing', 'service'], b: [600, 220, 'Statistics', 'service'] }, edges: ['s>q', 'q>a', 'q>b'], steps: [
    { t: 'Four facts', go: 's>q', msg: 'paid 1, 2, 3, 4', say: 'Somebody puts facts into a to-do list and connects two services.', note: { q: '1  2  3  4' } },
    { t: 'They share', go: ['q>a', 'q>b'], msg: ['1, 3', '2, 4'], bad: 1, say: 'The list believes that they are two workers for the same work.', note: { q: 'empty', a: 'knows 1, 3', b: 'knows 2, 4' } },
    { t: 'The damage', bad: 1, hot: ['a', 'b'], say: 'Orders 2 and 4 are never packed. The statistics show half of the sales. No error is reported.', note: { a: '2 and 4 missing', b: '1 and 3 missing' } }] }] });

K.sort('s08_which', ['to-do list', 'diary'], [
  ['Make a small version of photo 881', 0, 'One worker should do it, once. An order.'],
  ['Photo 881 was uploaded', 1, 'A fact. The small version, the search and the statistics may all react to it.'],
  ['Try again to reach partner 12 in 30 seconds', 0, 'An order with a start time.'],
  ['The price of article 5 changed from 20 to 18', 1, 'A fact that many services want to know, also later.'],
  ['Send the monthly bill to customer 77', 0, 'An order for exactly one receiver.'],
  ['Door 3 was opened at 14:02', 1, 'A measurement. Alarm, history and maintenance read it at their own speed.']]);

K.seq('s08_ticks', { w: 700, label: 'Where the tick stands and what a crash does', actors: [['s', 'Shop', 'service'], ['q', 'Queue', 'queue'], ['w', 'Worker', 'worker'], ['m', 'Mail', 'ext']], scenes: [
  { t: 'Tick first', steps: [
    { from: 's', to: 'q', msg: 'mail for 7', say: 'The shop hands the job over.' }, { from: 'q', to: 's', msg: 'stored', k: 'reply', say: 'First confirmation: the queue has it. It says nothing about the mail.' },
    { from: 'q', to: 'w', msg: 'mail for 7', say: 'A worker gets the job.' }, { from: 'w', to: 'q', msg: 'tick', say: 'The worker ticks it off at once. The queue forgets the job.' },
    { at: 'w', msg: 'dies', k: 'crash', say: 'Now the worker dies.' }, { at: 'q', msg: 'nothing to do', say: 'The mail is sent zero times, and nobody knows it. At most once.' }] },
  { t: 'Work first', steps: [
    { from: 's', to: 'q', msg: 'mail for 7', say: 'The same job.' }, { from: 'q', to: 's', msg: 'stored', k: 'reply', say: 'The queue has it.' }, { from: 'q', to: 'w', msg: 'mail for 7', say: 'A worker gets it.' },
    { at: 'w', msg: 'dies before sending', k: 'crash', say: 'The worker dies before it did anything.' }, { from: 'q', to: 'w', msg: 'mail for 7 (again)', say: 'No tick came. After a time limit the queue gives the job to another worker.' },
    { from: 'w', to: 'm', msg: 'send', say: 'The mail goes out.' }, { from: 'w', to: 'q', msg: 'tick', say: 'Now the job is ticked off. The mail was sent once.' }] },
  { t: 'Work first, bad moment', steps: [
    { from: 's', to: 'q', msg: 'mail for 7', say: 'The same job.' }, { from: 'q', to: 's', msg: 'stored', k: 'reply', say: 'The queue has it.' }, { from: 'q', to: 'w', msg: 'mail for 7', say: 'A worker gets it.' },
    { from: 'w', to: 'm', msg: 'send', say: 'The mail goes out.' }, { at: 'w', msg: 'dies before the tick', k: 'crash', say: 'The worker dies after the work and before the tick.' },
    { from: 'q', to: 'w', msg: 'mail for 7 (again)', say: 'For the queue this looks the same as in the scene before.' }, { from: 'w', to: 'm', msg: 'send', bad: 1, say: 'The mail is sent twice. At least once.' }] }] });

K.flow('s08_outbox', { w: 720, h: 300, label: 'Two systems, one gap', nodes: {
  s: [90, 90, 'Shop', 'service'], db: [310, 215, 'Database', 'db', 'orders, outbox'], q: [610, 90, 'Queue', 'queue'] }, scenes: [
  { t: 'Send, then save', edges: ['s>q', 's>db'], steps: [
    { t: 'Send', go: 's>q', msg: '“7 was paid”', say: 'The message goes out first.', note: { q: 'paid 7' } },
    { t: 'Save fails', go: 's>db', msg: 'save 7', bad: 1, down: 's', say: 'The process dies, or the database refuses the order.', note: { db: 'no order 7' } },
    { t: 'A ghost', hot: ['q'], bad: 1, say: 'The packing room looks for an order that does not exist.' }] },
  { t: 'Save, then send', edges: ['s>q', 's>db'], steps: [
    { t: 'Save', go: 's>db', msg: 'save 7', say: 'The order is committed.', note: { db: 'order 7' } },
    { t: 'The process dies', down: 's', bad: 1, say: 'Three milliseconds later the process is killed. The message was not sent yet.' },
    { t: 'A lost order', hot: ['db', 'q'], bad: 1, say: 'The order is paid, and nobody will ever pack it. No program knows that something is missing.', note: { q: 'nothing' } }] },
  { t: 'Outbox', nodes: { r: [390, 90, 'Relay', 'worker'] }, edges: ['s>db', 'r>db', 'r>q'], steps: [
    { t: 'One transaction, two rows', go: 's>db', msg: 'order 7 + note', say: 'Order and note are committed together, or not at all.', note: { db: 'order 7, note open' } },
    { t: 'The process dies', down: 's', bad: 1, say: 'It does not matter. The note is in the database.' },
    { t: 'Relay reads', go: 'db>r', msg: 'open notes', say: 'The relay finds the open note.' },
    { t: 'Relay sends', go: 'r>q', msg: 'paid-7', say: 'It sends the message and waits for the confirmation.', note: { q: 'paid-7' } },
    { t: 'Relay ticks off', go: 'r>db', msg: 'sent', say: 'Then it ticks the note off.', note: { db: 'order 7, note sent' } },
    { t: 'And if the relay dies before the tick?', go: 'r>q', msg: 'paid-7 again', say: 'It finds the note still open and sends again, with the same ID. The receiver can recognise that.', note: { q: 'paid-7, paid-7', db: 'order 7, note open' } }] }] });

K.seq('s08_relay', { w: 720, label: 'A bookmark that jumps over a late row', actors: [['a', 'Order A', 'client'], ['b', 'Order B', 'client'], ['o', 'Outbox', 'db'], ['r', 'Relay', 'worker']], scenes: [
  { t: 'Bookmark on the number', steps: [
    { from: 'a', to: 'o', msg: 'insert, gets number 101', say: 'Transaction A writes its note. It is not committed yet, so nobody can see it.' },
    { from: 'b', to: 'o', msg: 'insert, gets 102', say: 'Transaction B writes its note a little later.' }, { from: 'b', to: 'o', msg: 'commit', say: 'B is short and commits first. Row 102 becomes visible.' },
    { from: 'r', to: 'o', msg: 'rows after 100?', say: 'The relay asks for new rows.' }, { from: 'o', to: 'r', msg: '102', k: 'reply', say: 'It gets only row 102, and sends it.' }, { at: 'r', msg: 'bookmark: 102', say: 'It writes down how far it has come.' },
    { from: 'a', to: 'o', msg: 'commit', say: 'Now A commits. Row 101 is visible at last.' }, { from: 'r', to: 'o', msg: 'rows after 102?', bad: 1, say: 'The relay never asks for 101 again. The message is lost for ever.' }] },
  { t: 'Tick each row', steps: [
    { from: 'a', to: 'o', msg: 'insert, gets number 101', say: 'The same beginning.' }, { from: 'b', to: 'o', msg: 'insert, gets 102', say: 'B writes its note.' }, { from: 'b', to: 'o', msg: 'commit', say: 'B commits first.' },
    { from: 'r', to: 'o', msg: 'open rows?', say: 'The relay asks for rows without a tick, not for rows after a number.' }, { from: 'o', to: 'r', msg: '102', k: 'reply', say: 'It gets 102, sends it and ticks it off.' },
    { from: 'a', to: 'o', msg: 'commit', say: 'A commits. Row 101 is visible and open.' }, { from: 'r', to: 'o', msg: 'open rows?', say: 'The same question as before.' }, { from: 'o', to: 'r', msg: '101', k: 'reply', say: 'Row 101 is sent. Late, but surely.' }] }] });

K.trace('s08_inbox', { code: `
def handle(msg):
    begin()
    new = insert_if_missing("inbox", m.id)
    if new:
        insert("points", msg.customer, 24)
    commit()
    queue.tick(msg)`, scenes: [
  { t: 'Crash after the commit', steps: [
    { line: 1, vars: { delivery: '1st', inbox: 'empty', points: '0' }, say: 'The message “paid-7” arrives for the first time.' },
    { line: 3, vars: { inbox: 'paid-7 (open)' }, say: 'The ID is new. The row is written, but not yet committed.' }, { line: 5, vars: { points: '24 (open)' }, say: 'The points are added in the same transaction.' },
    { line: 6, vars: { inbox: 'paid-7', points: '24' }, say: 'Commit. Both rows become true at the same moment.' }, { line: 7, vars: { worker: 'dies' }, say: 'The worker dies before the tick. The queue will deliver again.' },
    { line: 3, vars: { delivery: '2nd', worker: 'a new one', new: 'false' }, say: 'Second delivery. The ID is already there.' }, { line: [6, 7], vars: { points: '24' }, say: 'Nothing is added. The message is ticked off. One effect ✓' }] },
  { t: 'ID saved too early', code: `
def handle(msg):
    if not insert_if_missing("inbox", m.id):
        queue.tick(msg)
        return      # seen before
    insert("points", msg.customer, 24)
    queue.tick(msg)`, steps: [
    { line: 1, vars: { delivery: '1st', inbox: 'empty', points: '0' }, say: 'Without begin and commit, every line is its own transaction.' }, { line: 2, vars: { inbox: 'paid-7' }, say: 'The ID is saved at once, before any work was done.' },
    { line: 5, vars: { worker: 'dies' }, say: 'The worker dies here. No points yet.' }, { line: 2, vars: { delivery: '2nd', worker: 'a new one' }, say: 'Second delivery. “I have seen this before.”' },
    { line: [3, 4], vars: { points: '0 for ever' }, say: 'The message is ticked off. The customer never gets the points. The inbox itself has destroyed the message.' }] }] });

K.fig('s08_crash', { h: 214, label: 'One effect, one record, one crash', pick: [['o', 'Order of the steps', ['effect first, then record', 'record first, then effect', 'both in one transaction']], ['r', 'The receiver', ['forgets', 'remembers names']]], s: [['c', 'The crash comes', 0, 2, 1, 1, x => ['before both steps', 'between the steps', 'after both steps'][x]]],
  draw(v, g) {
    const one = v.o === 2, st = one ? ['effect + record'] : v.o ? ['record “done”', 'effect outside'] : ['effect outside', 'record “done”'], doneN = one ? (v.c === 2 ? 1 : 0) : v.c, first = st.slice(0, doneN);
    const eff1 = first.some(s => s.startsWith('effect')) ? 1 : 0, rec = first.some(s => s.includes('record')), again = !rec, tries = eff1 + (again ? 1 : 0), eff = v.r ? Math.min(1, tries) : tries;
    g.px.text(12, 20, 'First run', 'start', true); g.px.text(12, 112, 'After the restart', 'start', true);
    st.forEach((s, i) => { const x = 12 + i * 190, on = i < doneN; g.px.rect(x, 30, 150, 36, on ? K.BLUE : K.SOFT, null, on ? 0.3 : 0.2); g.px.text(x + 75, 53, s, 'middle', on); });
    const cx = one ? (v.c === 2 ? 178 : 6) : [6, 182, 372][v.c]; g.px.line(cx, 24, cx, 76, RED, 3); g.px.text(Math.max(cx, 24), 91, 'crash', 'middle', true, 12);
    g.px.text(12, 134, 'The record says: ' + (rec ? '“done”' : 'nothing'), 'start'); g.px.text(12, 156, again ? 'So the program does it again.' : 'So the program does nothing.', 'start');
    g.px.text(12, 178, v.r && tries > 1 ? 'The receiver knows the name and ignores the second one.' : '', 'start');
    g.px.text(508, 112, 'Effects outside', 'middle', true); range(eff).forEach(i => g.px.dot(508 + (i - (eff - 1) / 2) * 44, 146, 16, eff === 1 ? K.GREEN : RED)); if (!eff) g.px.text(508, 152, 'none', 'middle', true, 18);
    return [eff === 1 ? 'One effect ✓' : eff ? 'Two effects' : 'No effect at all', one ? (v.r ? 'One transaction needs no memory at the receiver. ' : '') + 'There is no “between”: the crash comes before or after the common commit. This works only if both live in the same system.' : v.c === 1 ? (v.o ? 'The record promises something that did not happen. A receiver with a good memory cannot help: it never heard of it.' : v.r ? 'The program must repeat, and the repetition is harmless.' : 'The program cannot know that the effect has already happened.') : 'This crash place is harmless. Now move the crash between the steps.'];
  } });

/* ===== Unit 2 ===== */
K.seq('s08_hide', { w: 680, label: 'A job that is lent to a worker', actors: [['q', 'Queue', 'queue'], ['a', 'Worker A', 'worker'], ['b', 'Worker B', 'worker']], scenes: [
  { t: 'All goes well', steps: [
    { from: 'q', to: 'a', msg: 'film 31, for 60 s', say: 'Worker A takes the job. The queue hides it for 60 seconds.' }, { from: 'b', to: 'q', msg: 'anything for me?', say: 'Worker B asks. It does not see film 31.' }, { from: 'q', to: 'b', msg: 'no', k: 'reply', say: 'The job is hidden, not deleted.' },
    { at: 'a', msg: '40 s of work', say: 'A writes the subtitles.' }, { from: 'a', to: 'q', msg: 'tick', say: 'A ticks the job off in time. Now the queue deletes it.' }] },
  { t: 'The worker dies', steps: [
    { from: 'q', to: 'a', msg: 'film 31, for 60 s', say: 'The same beginning.' }, { at: 'a', msg: 'dies after 25 s', k: 'crash', say: 'A dies. It cannot tell anybody.' }, { at: 'q', msg: '60 s are over', say: 'The queue waits until the end of the loan. That costs another 35 seconds.' },
    { from: 'q', to: 'b', msg: 'film 31, for 60 s', say: 'Then the job is visible again, and B gets it.' }, { from: 'b', to: 'q', msg: 'tick', say: 'Done once, a little late.' }] },
  { t: 'The worker is only slow', steps: [
    { from: 'q', to: 'a', msg: 'film 31, for 60 s', say: 'Film 31 is a long opera.' }, { at: 'a', msg: 'still working …', say: 'A needs 90 seconds.' }, { at: 'q', msg: '60 s are over', say: 'The queue has heard nothing. For the queue, this is the same as a dead worker.' },
    { from: 'q', to: 'b', msg: 'film 31, for 60 s', bad: 1, say: 'B gets the same job. Now two workers write the same subtitles.' }, { from: 'a', to: 'q', msg: 'tick (loan 1)', bad: 1, say: 'A is finished and wants to tick. The loan belongs to B now, so the queue refuses.' }, { from: 'b', to: 'q', msg: 'tick (loan 2)', say: 'B finishes the work a second time.' }] }] });

const WORK = range(2000).map(i => { const u = (i + 0.5) / 2000, w = (i * 0.6180339887) % 1, z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); return [Math.exp(Math.log(40) - 0.32 + 0.8 * z), (hash('d' + i) + 1) / 4294967297]; });
K.fig('s08_vt', { h: 170, label: 'Two damages of a hiding time', s: [['h', 'A job is hidden for', 15, 600, 15, 60, x => x + ' s']], pick: [['r', 'Renewals', ['no', 'every third of the time']]],
  draw(v, g) {
    const twice = v.r ? 0 : WORK.filter(x => x[0] > v.h).length / WORK.length, wait = WORK.reduce((t, [w, d]) => { const die = w * d, last = die - die % (v.h / 3); return t + (v.r ? last + v.h : v.h * (1 + Math.floor(die / v.h))) - die; }, 0) / WORK.length;
    g.px.text(12, 24, 'Started a second time although the worker lives', 'start', true); g.px.rect(12, 34, 480, 26, K.SOFT, null, 0.25); g.px.rect(12, 34, 480 * twice, 26, RED, null, 0.7); g.px.text(502, 53, fmt(100 * twice, 1) + ' %', 'start', true);
    g.px.text(12, 100, 'Extra waiting after a worker has died, on average', 'start', true); g.px.rect(12, 110, 480, 26, K.SOFT, null, 0.25); g.px.rect(12, 110, 480 * Math.min(1, wait / 600), 26, K.ORANGE, null, 0.7); g.px.text(502, 129, fmt(wait, 0) + ' s', 'start', true);
    g.px.text(12, 158, 'Full bar: all jobs, or 600 s', 'start', false, 12);
    return [v.r ? 'Nobody is robbed, rescue after ' + fmt(wait, 0) + ' s' : fmt(100 * twice, 1) + ' % double work, rescue after ' + fmt(wait, 0) + ' s', v.r ? 'With renewals the job length no longer matters. The time says only how fast a death is noticed. (Model: a living worker always manages to renew.)' : twice > 0.1 ? 'Too short for this kind of job: the workers do the same work twice.' : wait > 200 ? 'Hardly any double work, but a dead worker is noticed very late.' : 'A compromise. Neither number is good.'];
  } });

K.sort('s08_classify', ['try again later', 'put aside at once'], [
  ['The file server answers “too many requests”', 0, 'It passes. Wait as long as the server asks you to.'],
  ['Film 77 has no sound track', 1, 'The same input will fail in ten minutes, too. A person must look at the film.'],
  ['The connection broke after 8 seconds', 0, 'Networks recover. But the call may have worked, so repeat it with the same name.'],
  ['The job contains a date like “2026-02-31”', 1, 'No repetition makes this date valid.'],
  ['Two transactions blocked each other, and the database stopped yours', 0, 'A deadlock victim. The next try nearly always works.'],
  ['The customer’s account was deleted yesterday', 1, 'Nobody will read the result. Close the job with this reason.'],
  ['The partner is closed for maintenance until 6 o’clock', 0, 'Try again after 6. Count this limit in time, not in tries.']]);

K.order('s08_redrive', ['Group the failed jobs by error and read a few of each group', 'Repair the cause and install the new version', 'Throw away jobs that no longer make sense', 'Check how repetitions are recognised, and whether the names are still remembered', 'Play ten jobs again and look at the results', 'Play the rest slowly, in a lane of its own, with a stop button', 'Compare: played, done, failed again']);

K.fig('s08_skip', { h: 250, label: 'Three workers claim a job', pick: [['m', 'Rule', ['SELECT without a lock, then UPDATE', 'FOR UPDATE', 'FOR UPDATE SKIP LOCKED']]], s: [['t', 'Moment', 0, 6, 0.5, 1.5, x => x + ' ms']],
  draw(v, g) {
    const X = t => 110 + t * 76, plans = [[[['read row 1', 0, 1], ['update row 1', 1, 2]], [['read row 1', 0, 1], ['waits', 1, 2], ['update row 1', 2, 3]], [['read row 1', 0, 1], ['waits', 1, 3], ['update row 1', 3, 4]]],
      [[['claim row 1', 0, 2]], [['waits for row 1', 0, 2], ['claim row 2', 2, 4]], [['waits for row 1', 0, 2], ['waits for row 2', 2, 4], ['claim row 3', 4, 6]]], [[['claim row 1', 0, 2]], [['claim row 2', 0, 2]], [['claim row 3', 0, 2]]]][v.m];
    const got = [];
    plans.forEach((p, i) => { const y = 30 + i * 46; g.px.text(12, y + 20, 'Worker ' + 'ABC'[i], 'start', true); p.forEach(([s, a, b]) => { const w = s.startsWith('wait'); g.px.rect(X(a) + 1, y, X(b) - X(a) - 2, 30, w ? K.MUTED : K.BLUE, null, v.t > a ? (w ? 0.25 : 0.35) : 0.07); g.px.text((X(a) + X(b)) / 2, y + 20, s, 'middle', v.t > a && v.t <= b, 12); }); const l = p[p.length - 1]; if (v.t >= l[2]) got.push([i, +l[0].slice(-1)]); });
    range(7).forEach(t => { g.px.line(X(t), 24, X(t), 168, 'var(--gl)'); g.px.text(X(t), 184, t + ' ms', 'middle', false, 12); });
    g.px.line(X(v.t), 16, X(v.t), 170, K.ORANGE, 3);
    range(5).forEach(i => { const own = got.filter(x => x[1] === i + 1).map(x => 'ABC'[x[0]]); g.px.rect(110 + i * 92, 200, 84, 36, own.length > 1 ? RED : own.length ? K.GREEN : K.SOFT, null, own.length ? 0.35 : 0.25); g.px.text(152 + i * 92, 215, 'row ' + (i + 1), 'middle', false, 12); g.px.text(152 + i * 92, 230, own.length ? 'has ' + own.join(', ') : 'waiting', 'middle', own.length > 0, 12); });
    g.px.text(12, 222, 'Table', 'start', true);
    return [got.length + ' of 3 workers have a job', v.m === 0 ? (got.length > 1 ? 'All of them believe that row 1 is theirs. The job will be done several times.' : 'All three have read the same first row before anybody wrote.') : v.m === 1 ? 'Correct, but one after the other. The next worker can only begin when the row in front of it is released.' : 'Each worker passes the locked rows and takes the next free one. Nobody waits.'];
  } });

K.anim('s08_bloat', { h: 240, every: 260, label: 'Dead entries in front of the index', s: [['j', 'Jobs per second', 50, 1000, 50, 500], ['b', 'Jobs per claim', 1, 20, 1, 1]], pick: [['r', 'A long report elsewhere', ['not running', 'running']]],
  start: () => ({ t: 0, dead: 0, line: 0, h: [0], q: [0] }), tick(s, v) {
    s.t++; const ms = 0.1 + s.dead * 0.0003, can = 50 / (ms / 1000) * v.b * 30, come = v.j * 30, done = Math.min(can, s.line + come); s.line += come - done; s.dead = v.r ? s.dead + done : done * 0.05; s.h.push(0.1 + s.dead * 0.0003); s.q.push(s.line); if (s.h.length > 81) { s.h.shift(); s.q.shift(); } },
  draw(v, g, s) {
    const ms = s.h[s.h.length - 1], top = Math.max(10, ...s.h) * 1.1;
    g.axes({ x: [0, 80], y: [0, top], xt: [], yt: [0, Math.round(top / 2.2), Math.round(top / 1.1)], xl: 'time (each step is 30 s)', yl: 'claim time in ms', pad: [46, 190, 24, 30] }); g.path(s.h.map((y, i) => [i, y]), K.ORANGE, 3);
    [['time', s.t * 30 / 60 + ' min'], ['dead entries in front', big(s.dead)], ['jobs waiting', big(s.line)]].forEach(([a, b], i) => { g.px.text(450, 44 + i * 54, a, 'start', false, 12.5); g.px.text(450, 64 + i * 54, b, 'start', true, 16); });
    return ['One claim takes ' + fmt(ms, 1) + ' ms', (v.r ? 'The old transaction could still want to see the old versions, so nothing may be cleaned away. ' : 'Vacuum clears the front again and again. ') + (s.line > 1000 ? 'The 50 workers no longer keep up: the line grows although the server has nothing else to do.' : 'The workers keep up.') + ' Model: 0.3 µs per dead entry, 50 workers that only claim.'];
  } });

K.fig('s08_wake', { h: 150, label: 'Idle workers ask at different moments', s: [['n', 'Idle workers', 1, 200, 1, 1], ['T', 'Pause between two questions', 0.5, 20, 0.5, 1, x => x + ' s']],
  draw(v, g) {
    const X = f => 20 + f * 580, ph = range(v.n).map(i => (hash('ask' + i) % 9973) / 9973).sort((a, b) => a - b), at = 0.37, next = ph.find(p => p >= at) ?? 1 + ph[0];
    g.px.line(20, 70, 600, 70, 'var(--axis)', 2); ph.forEach(p => g.px.line(X(p), 56, X(p), 84, K.BLUE, 2)); g.px.text(20, 106, '0 s', 'start', false, 12); g.px.text(600, 106, v.T + ' s', 'end', false, 12);
    g.px.arrow(X(at), 22, X(at), 54, K.ORANGE, 3); g.px.text(X(at), 16, 'a new job', 'middle', true, 12); if (next <= 1) g.px.rect(X(at), 60, X(next) - X(at), 20, K.ORANGE, null, 0.4); else { g.px.rect(X(at), 60, 600 - X(at), 20, K.ORANGE, null, 0.4); g.px.rect(20, 60, X(ph[0]) - 20, 20, K.ORANGE, null, 0.4); }
    g.px.text(310, 136, 'Each blue line is one question of one worker', 'middle', false, 12);
    return ['Found after ' + dur(v.T * 1000 / (v.n + 1), 0) + ' on average. Questions per second: ' + fmt(v.n / v.T, 1), v.n === 1 ? 'A single worker: on average the job waits half a pause.' : 'Any of the ' + v.n + ' workers may find the job. Together they ask often, although each one sleeps for ' + v.T + ' s.'];
  } });

K.anim('s08_fair', { h: 220, every: 350, label: 'One big customer and many small ones', pick: [['m', 'Rule', ['oldest first', 'customers take turns']]], s: [['b', 'Jobs of the big customer at the start', 20, 200, 10, 120]],
  start: v => ({ t: 0, line: range(v.b).map(() => [0, 0]), n: 0, small: [], last: 0, next: 0 }), tick(s, v) {
    s.t++; if (hash('s' + s.t) % 10 < 6) s.line.push([1 + hash('c' + s.t) % 5, s.t]);
    for (let k = 0; k < 3 && s.line.length; k++) { let i = 0; if (v.m) { for (let c = 0; c < 6; c++) { const j = s.line.findIndex(x => x[0] === (s.next + c) % 6); if (j >= 0) { i = j; s.next = (s.next + c + 1) % 6; break; } } } const [c, t] = s.line.splice(i, 1)[0]; if (c) s.small.push(s.t - t); else s.n++; } },
  draw(v, g, s) {
    const C = [K.BLUE, K.ORANGE, K.GREEN, K.PURPLE, RED, 'var(--ink)'];
    g.px.text(12, 18, 'The line, in order of arrival (3 jobs leave per step)', 'start', true); s.line.slice(0, 160).forEach(([c], i) => { const x = 12 + (i % 40) * 14.8, y = 28 + Math.floor(i / 40) * 20; g.px.rect(x, y, 12, 16, C[c], c ? 'small customer ' + c : 'big customer', c ? 0.95 : 0.25); if (c) g.px.text(x + 6, y + 13, String(c), 'middle', true, 10).style.fill = 'var(--paper)'; }); if (s.line.length > 160) g.px.text(606, 120, '… and ' + (s.line.length - 160) + ' more', 'end', false, 12);
    const m = s.small.length ? s.small.reduce((a, b) => a + b, 0) / s.small.length : 0; g.px.text(12, 152, 'pale: big customer (' + s.n + ' of ' + v.b + ' done)', 'start'); g.px.text(12, 174, 'numbered: small customers (' + s.small.length + ' done)', 'start'); g.px.text(12, 202, 'step ' + s.t, 'start', false, 12);
    return ['Small customers wait ' + (s.small.length ? fmt(m, 1) + ' steps on average' : '…'), v.m ? 'Each customer gets a turn. The big one uses everything that the others leave.' : s.small.length ? 'Now the small ones are served, after the whole mountain in front of them.' : 'All small customers stand behind the mountain. Their jobs would take one step.'];
  } });

K.fig('s08_order', { h: 214, label: 'What a broken job blocks', pick: [['m', 'Order', ['one line for all films', 'one line per film', 'no order at all']]], s: [['b', 'Broken: film A, job number', 1, 5, 1, 2]],
  draw(v, g) {
    let wait = 0, done = 0; range(4).forEach(f => { g.px.text(12, 44 + f * 44, 'Film ' + 'ABCD'[f], 'start', true); range(5).forEach(j => {
      const pos = j * 4 + f, bad = f === 0 && j === v.b - 1, w = !bad && (v.m === 0 ? pos > (v.b - 1) * 4 : v.m === 1 ? f === 0 && j > v.b - 1 : false); if (w) wait++; else if (!bad) done++;
      const x = 90 + j * 100, y = 20 + f * 44; g.px.rect(x, y, 90, 34, bad ? RED : w ? K.SOFT : K.GREEN, null, bad ? 0.55 : w ? 0.35 : 0.3); g.px.text(x + 45, y + 22, bad ? 'broken' : w ? 'waits' : 'done', 'middle', bad, 12.5); }); });
    g.px.text(90, 206, 'job 1 → job 5', 'start', false, 12);
    return [wait + ' healthy jobs wait for the broken one', v.m === 0 ? 'One line for everything: a single film stops the whole service. The order between different films is worth nothing.' : v.m === 1 ? 'Only the rest of film A waits. The other films do not notice.' : 'Nobody waits. But job ' + Math.min(5, v.b + 1) + ' of film A may run although an earlier one failed. That must be harmless.'];
  } });

K.fig('s08_ceiling', { label: 'What a job table costs its database', s: [['j', 'Jobs per second', 2, 4.4, 0.1, 2.7, x => fmt(Math.round(10 ** x / 10) * 10, 0)], ['b', 'Jobs per claim and per finish', 1, 100, 1, 1], ['k', 'Size of a job row', 0.2, 4, 0.2, 1, x => fmt(x, 1) + ' KB'], ['o', 'Oldest open transaction', 0, 60, 5, 0, x => x + ' min']],
  draw(v, g) {
    const j = Math.round(10 ** v.j / 10) * 10, c = 2 * j / v.b, wal = j * (3 * v.k + 1.2) / 1000, dead = 3 * j, walk = j * v.o * 60 * 0.0003, sh = x => (x > 1 ? '<b>too much</b>' : x > 0.4 ? 'careful' : 'fine') + ' (' + fmt(100 * x, 0) + '%)';
    g.table(['Per second', 'This queue', 'Assumed limit', 'Verdict'], [['Commits of claim and finish', fmt(c, 0), '10,000', sh(c / 1e4)], ['Log written', fmt(wal, 1) + ' MB', '200 MB', sh(wal / 200)], ['Dead versions for vacuum', fmt(dead, 0), '60,000', sh(dead / 6e4)], ['Claim walks past the dead', fmt(walk, 0) + ' ms per claim', '20 ms', sh(walk / 20)]]);
    const w = [[c / 1e4, 'commits: use larger batches'], [wal / 200, 'log bytes: make the rows smaller, store inputs elsewhere'], [dead / 6e4, 'vacuum: use partitions that you drop as a whole'], [walk / 20, 'an old transaction: find it and end it']].sort((a, b) => b[0] - a[0])[0];
    return [fmt(j, 0) + ' jobs per second', 'The first limit would be ' + w[1] + '. The limits are assumptions for one good server with fast disks that does nothing else. Measure yours. Log per job: three writes of the row and 1.2 KB for indexes, delete and commits.'];
  } });

K.decide('s08_qdecide', { start: 'tx', at: {
  tx: { q: 'Is the job created by a change in your own database?', o: [['Yes', 'many'], ['No, it comes from outside', 'keep']] },
  keep: { q: 'Must jobs be accepted while your database is down?', o: [['Yes', 'broker'], ['No', 'many']] },
  many: { q: 'Do several independent services need the same entries?', o: [['Yes', 'stream'], ['No, one kind of worker', 'load']] },
  load: { q: 'What share of the database’s write capacity would the queue use at peak? (Calculate it.)', o: [['Under about a third', 'table'], ['More', 'broker2']] },
  table: { a: 'A table in the same database', why: 'One transaction for the change and the job, no outbox, and SQL for every question of the support team. Limit long transactions and claim in batches.' },
  stream: { a: 'A stream, fed by an outbox', why: 'One fact, many bookmarks (Unit 4). Each service may still keep its own job table for what it has to do.' },
  broker: { a: 'A message broker or a managed queue', why: 'It takes jobs independently of your database. The workers write into the database with an inbox, because deliveries can repeat.' },
  broker2: { a: 'A broker behind an outbox', why: 'The outbox row is still written with the change. It costs one insert and one delete, and the claims, loans and retries leave your database.' } } });
}
