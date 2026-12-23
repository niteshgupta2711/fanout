{
K.order('s01_steps', ['Clarify who does what, and what must always be true', 'Estimate the load, the bytes and the promises', 'Write down the few calls of the API', 'Model the data and its source of truth', 'Draw the smallest system that works', 'Find the first part that breaks under the numbers', 'Work out that hard part in depth', 'Let every box fail and see what happens', 'Say which new fact would change the design']);
K.sort('s01_claims', ['something users do', 'must always be true', 'a guess to confirm', 'a solution in disguise'], [
  ['“A physical copy is never lent to two members at the same time.”', 1, 'It must hold even when two people tap in the same second.'],
  ['“Members can reserve a book from home.”', 0, 'A role, an action, an object.'],
  ['“We need microservices.”', 3, 'Nobody borrows a microservice. Ask which problem they should solve.'],
  ['“Probably about one member in ten is active on a day.”', 2, 'Useful for estimates, and it can be checked with real data.'],
  ['“A confirmed loan is never forgotten.”', 1, 'Also after a crash. That makes it an invariant.'],
  ['“Librarians can mark a book as damaged.”', 0, 'An action of a second role.'],
  ['“Put a cache in front of the search.”', 3, 'The wish behind it may be “search feels slow”. There are other answers to that.'],
  ['“I think two days are enough to keep a reservation.”', 2, 'Somebody responsible for the library must say yes.']]);
K.sort('s01_promises', ['availability', 'durability', 'consistency', 'cost'], [
  ['For 20 minutes nobody could log in. Afterwards everything was as before.', 0, 'Not usable for a while, nothing lost.'],
  ['After a disk failure, confirmed bookings from this morning no longer exist.', 1, 'Confirmed facts did not survive.'],
  ['A user changes her address, reloads, and sees the old one for a few seconds.', 2, 'The new one is stored. The read came from a copy that was behind.'],
  ['Search is down, while borrowing works.', 0, 'Availability belongs to single actions.'],
  ['The storage bill doubled because every log line is kept for ever, three times.', 3, 'Nothing is broken except the budget.'],
  ['Two managers open the same report at the same moment and see different totals.', 2, 'They read copies with different ages.'],
  ['The backup file turned out to be empty when it was needed.', 1, 'The data had only one real home.']]);
K.sort('s01_zeros', ['thousands', 'millions', 'billions', 'trillions'], [
  ['Bytes in one full page of plain text', 0, 'About 3,000 letters, so 3 KB.'],
  ['Bytes in a photo from a phone', 1, 'Usually 2 to 5 MB.'],
  ['Bytes in a two-hour film in HD', 2, 'About 3 to 8 GB.'],
  ['Bytes on a 4 TB disk', 3, '4 with twelve zeros.'],
  ['Seconds in an hour', 0, '3,600.'],
  ['Seconds in a year', 1, 'About 31.5 million.'],
  ['Milliseconds in a day', 1, '86.4 million.'],
  ['People on Earth', 2, 'A little over 8 billion.']]);
K.decide('s01_model', { start: 'a', at: {
  a: { q: 'What does one request do most of the time?', o: [['It computes', 'c'], ['It waits for others (database, network)', 'w']] },
  c: { q: 'How long does it compute?', o: [['Less than about 50 ms', 'cs'], ['Longer', 'cl']] },
  cs: { a: 'As many threads or processes as cores', why: 'More would only take turns on the same cores. In Python use processes, or a build without the GIL.' },
  cl: { a: 'A separate pool of workers, behind a queue', why: 'Long computing must not share a line with short requests. Answer “accepted” first, deliver the result later (Workbook 08).' },
  w: { q: 'How many requests are inside at the same time? (Little: rate × time)', o: [['Up to a few hundred', 't'], ['Thousands, or many silent open connections', 'e']] },
  t: { q: 'Does your language have light threads (Go, Java 21 and later)?', o: [['Yes', 'lt'], ['No', 'tp']] },
  lt: { a: 'Light threads', why: 'You write simple waiting code. Still limit how many may call the database at once.' },
  tp: { a: 'A normal thread pool', why: 'Simple code, easy to debug. A few hundred threads are no problem for a server.' },
  e: { q: 'Is there also heavy computing in the same program?', o: [['No', 'ev'], ['Yes', 'mix']] },
  ev: { a: 'An event loop or light threads', why: 'An open request costs a few KB instead of a thread. Run one loop per core.' },
  mix: { a: 'An event loop for the connections, and worker threads for the computing', why: 'Never compute for long on the loop. Hand the heavy part over, with a limit.' } } });
K.sort('s01_shape', ['a column', 'its own table', 'a JSON field', 'do not store it'], [
  ['The birthday of a member. Everybody has exactly one.', 0, 'One value for each member, always the same type.'],
  ['The authors of a book. Some books have none, some have seven.', 1, 'Many to many: a table with one row per pair of book and author.'],
  ['How many copies of a title are free right now.', 3, 'It follows from the loans. Count it. Store it only if counting is measurably too slow, and then call it a copy.'],
  ['Technical details that forty different suppliers send with an e-book, shown as they are, never searched.', 2, 'Every supplier has other fields, and nobody filters by them.'],
  ['Every change of a member’s address, with date and person.', 1, 'One member, many changes: rows, not columns called address_2 and address_3.'],
  ['Whether a loan is late.', 3, 'It follows from the due date and today’s date. A stored flag would be wrong at midnight.'],
  ['The due date of a loan.', 0, 'One for each loan, and used in searches.'],
  ['Personal display settings: colours, order of the columns, size of the letters.', 2, 'A bag of small personal settings, read and written as a whole.']]);
K.order('s01_expand', ['Add the new column, empty and optional', 'Update the program: write both columns, still read the old one', 'Fill the new column for old rows, in small groups', 'Compare old and new until there are no differences', 'Update the program: read the new column, still write both', 'Update the program: stop writing the old column', 'Delete the old column, some weeks later']);
K.sort('s01_doors', ['two-way door', 'one-way door'], [
  ['Adding an index to a table', 0, 'If it does not help, remove it.'],
  ['Deleting raw readings after computing monthly averages', 1, 'Nobody can compute the readings back from the averages.'],
  ['Showing a new start page to 1% of the members', 0, 'Turn it off again in a minute.'],
  ['Printing the internal database number on 2 million library cards', 1, 'The number is now outside, in wallets. You can never change its meaning.'],
  ['Publishing an interface that 60 other companies build on', 1, 'They will not all change on the day you want.'],
  ['Trying a different mail provider, hidden behind one module', 0, 'One module to change back.'],
  ['Storing times of events without a time zone', 1, 'The missing information was never saved. For old rows it can only be guessed.'],
  ['Renting a machine that is twice as large, by the hour', 0, 'Give it back tomorrow.']]);

K.decide('s01_needit', { start: 'a', at: {
  a: { q: 'What makes you think of a new component?', o: [['A number I measured or computed is too big', 'n'], ['A promise that one failure would break', 'f'], ['A new kind of work (video, search by meaning, payments)', 'k'], ['Everybody uses it, or we may need it later', 'no']] },
  n: { q: 'Which number?', o: [['The answer takes too long', 't'], ['One part gets too many requests', 'r'], ['There is too much data', 'd'], ['The bill', 'b']] },
  t: { q: 'Does the request do work that could be finished later?', o: [['Yes', 'later'], ['No', 't2']] },
  t2: { q: 'Have you looked at the slowest query: index, number of round trips, size of the answer?', o: [['No', 'query'], ['Yes, it is good', 't3']] },
  t3: { q: 'Do many people ask for the same thing, and may the answer be a little old?', o: [['Yes', 'cache'], ['No', 'shape']] },
  r: { q: 'Which part has the line in front of it?', o: [['The program', 'copies'], ['The database, by reading', 't2'], ['The database, by writing', 'w']] },
  w: { q: 'Can writes be grouped, shortened, or moved to a bigger machine?', o: [['Yes', 'bigger'], ['No, all of it is done', 'split']] },
  d: { q: 'Has anybody decided how long the data is needed?', o: [['No', 'keep'], ['Yes, and it is still too much', 'cold']] },
  later: { a: 'Save the wish in a table and let a worker do it', why: 'No new box: the worker is the same program, started a second time. A separate queue system comes when this table is measurably the limit (Workbook 08).' },
  query: { a: 'Nothing new. Repair the query first', why: 'An index or one query instead of fifty often gives a factor of 10 to 100 in an afternoon. A cache in front of a bad query hides it until the cache is empty.' },
  cache: { a: 'A cache, first in the program’s own memory', why: 'Write down three things: how old an answer may be, what happens when the cache is empty, and the hit rate that you expect. Workbook 05.' },
  shape: { a: 'Prepare the answer in advance', why: 'A small table with ready answers, filled when the data changes, in the same database. If the question is of another kind (full text, maps, analysis), see Workbooks 09, 10 and 12.' },
  copies: { a: 'More copies of the program', why: 'Cheap and reversible, if it keeps no state. Check that the next part can take the additional work.' },
  bigger: { a: 'Do that first', why: 'It keeps one database with real transactions. A bigger machine is one evening of work. Splitting is months.' },
  split: { a: 'Split the data over several databases', why: 'Now there is a reason. Choose the key so that most actions stay inside one part. Workbook 04. This is nearly a one-way door, so test it with real queries.' },
  keep: { a: 'Decide how long to keep it, before buying anything', why: 'Often most of the data is logs or old versions that nobody reads.' },
  cold: { a: 'Move old data to cheap storage, then split by time', why: 'Recent data stays small and quick. Old data can be deleted a month at a time.' },
  b: { q: 'Do you know the largest line on the bill?', o: [['No', 'bill'], ['Yes', 'line']] },
  bill: { a: 'Read the bill first', why: 'One line is usually more than half. Often it is bytes sent out, forgotten machines or logs.' },
  line: { a: 'Attack only that line', why: 'And compare with the cost of the working days. Saving 100 dollars a month with 10 days of work pays back after years.' },
  f: { q: 'Would a second copy survive the same cause?', o: [['Yes, it is in another place', 'second'], ['No, or not sure', 'cause']] },
  second: { a: 'A second copy of the part, with a practised switch', why: 'A switch that nobody has tried is a hope. Give the remaining copies enough spare capacity.' },
  cause: { a: 'Work on the common cause', why: 'Bad updates, bad configuration, one account with all rights. A second copy receives the same mistake a second later.' },
  k: { q: 'Can the tool you already run do it well enough for the next year?', o: [['Yes, or I have not tried', 'try'], ['No, I tried it with real data', 'new']] },
  try: { a: 'Try it with the tool you have', why: 'A good relational database can do simple search, queues, maps and documents. One system to run, one backup, one transaction.' },
  new: { a: 'Add it, behind one door, filled from the main database', why: 'Then it can be rebuilt and removed. Write down who is called at night when it stops.' },
  no: { a: 'Do not add it', why: 'Write down the number at which you would think again, and put a measurement on it. That is preparation. A box without a reason is a cost without a reason.' } } });
K.decide('s01_next', { start: 'a', at: {
  a: { q: 'You are in the middle of a design and do not know how to go on. What is missing?', o: [['I do not know what is wanted', 'x1'], ['I do not know whether it is big or small', 'x2'], ['I have boxes, but no reasons', 'x3'], ['It works on paper. What now?', 'b'], ['I am asked something that I do not know', 'x7']] },
  b: { q: 'What have you already checked?', o: [['Not yet what breaks first', 'x4'], ['Load is fine, failures not checked', 'x5'], ['Both are fine', 'x6']] },
  x1: { a: 'Go back to roles, actions and invariants', why: 'Ask: who uses it, what are the three main actions, what must never happen? Say your assumption aloud and go on.' },
  x2: { a: 'Four numbers', why: 'Requests per second at the peak, reads for each write, bytes per year, time limit. Two minutes, rounded hard.' },
  x3: { a: 'Point at each box and ask: which number or promise needs you?', why: 'A box without an answer is removed. That makes a design look stronger.' },
  x4: { a: 'Multiply the load by 10', why: 'Walk along the main request and stop at the first part that cannot follow. That is your deep dive.' },
  x5: { a: 'Take each box away, one after the other', why: 'What does the user see? What is lost? Who notices? Then the harder ones: slow and not dead, and two things happening at the same time.' },
  x6: { a: 'Say what would change your mind', why: 'Name the assumption that carries the design, and what you would build if it were wrong. Then the cost, and the first thing you would measure after the launch.' },
  x7: { a: 'Say so, and reason from what you know', why: '“I have not used it. I would expect … because …. I would check it by ….” That is how good engineers talk at work, too.' } } });

/* Pointers to the lab, placed before the checks */
const lab = (key, section, text) => ADD(key, 'end', ['p', '<b>In the lab:</b> ' + text + ' <code>python3 lab.py ' + section + '</code>']);
lab('c1-l2', 'crash', 'a small program confirms 100 loans and is killed. Compare what memory, a buffered file and a flushed file remember.');
lab('c3-l7', 'capacity', 'the calculation of this unit as a small program. Change the peak factor and see which columns move.');
lab('c4-l3', 'servers', 'three real servers on your own computer (one by one, threads, event loop) answer the same 20 requests. Then one heavy request blocks the loop.');
lab('c4-l6', 'little', 'count the people inside, time every stay, and compare the two sides on a day with quiet and wild hours.');
lab('c4-l8', 'queue', 'a simulated waiting line next to the formula, with random work, equal work and two servers.');
lab('c4-l9', 'fanout', 'pages with 1, 10 and 100 parts, with and without a second try, and with copies that share a cause.');
lab('c5-l5', 'availability', 'simulated minutes against the formulas, with and without a common cause.');
lab('c5-l8', 'retry', 'the same failure in 40 lines of Python. Try to save it with less brutal help.');
lab('c6-l4', 'atomic', 'a process is killed between two writes, and an outbox worker dies before it ticks off the note.');
}
