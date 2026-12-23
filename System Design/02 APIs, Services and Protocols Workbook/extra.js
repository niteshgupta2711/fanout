{
K.sort('s02_sort_retry', ['Send it again', 'Send it again, with the same key', 'Do not send it again'], [
  ['Reading the timetable timed out', 0, 'Reading changes nothing. A pause and a small budget, and off it goes.'],
  ['“Buy a ticket” timed out', 1, 'It may have worked. Only the key lets the server recognise the repeat.'],
  ['“Buy a ticket” was answered with “card refused”', 2, 'The answer is final for this wish. Another card is a new wish with a new key.'],
  ['“Set my seat preference to window” broke off', 0, 'Setting a value twice gives the same result.'],
  ['“Add 20 euros to my travel card” broke off', 1, 'Adding is not idempotent. Twice means 40 euros.'],
  ['A field in the request has the wrong format (400)', 2, 'The same request will be wrong again. Repair it first.'],
  ['The first service of the chain says “I have already tried three times”', 2, 'Somebody below has retried. More tries only multiply the load.']]);
K.order('s02_order_hook', ['Read the raw bytes of the body', 'Check the signature over ID, time and body, and the age', 'Store the event under its unique ID', 'Answer 200', 'Do the real work from the stored copy']);
K.sort('s02_sort_health', ['Restart it (not alive)', 'Send it nothing for now (not ready)', 'Leave it alone and call a person'], [
  ['All worker threads have hung for ten minutes, and nothing moves', 0, 'It will not recover by itself, and a restart frees it.'],
  ['The server has just started and is still filling its cache', 1, 'It is alive and will soon be ready. A restart would begin the work again.'],
  ['The shared database is slow for all servers', 2, 'Another server would do no better. Removing or restarting them makes it worse.'],
  ['The server got the stop signal and is finishing its last requests', 1, 'Nothing new for it, but let it finish.'],
  ['A partner company’s service is down', 2, 'Neither a restart nor another server helps. Show less, and tell somebody.'],
  ['This one server has more requests waiting than it can do in time', 1, 'The others have room. It can come back when its line is shorter.']]);
K.order('s02_order_drain', ['Start the new server and fill its caches', 'The new server reports “ready”', 'The old server reports “not ready” and goes on working', 'Wait until every balancer has heard it', 'Finish the running requests', 'Stop the old program']);
ADD('c4-l3', 'last', ['viz', 's02_sort_retry', 'Three possible reactions. Decide by one question: what if it has already happened?']);
ADD('c3-l6', 'rule', ['viz', 's02_order_hook', 'The same steps as a game. Which two must never change places, or an event can be lost?']);
ADD('c5-l5', 'trap', ['viz', 's02_sort_health', 'Alive, ready, or somebody else’s problem?']);
ADD('c5-l6', 'rule', ['viz', 's02_order_drain', 'Put a careful replacement into the right order.']);
ADD('c3-l6', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py webhook</code> sends a good delivery, a repeat, a forgery and an old copy to a small receiver.`]);
ADD('c3-l10', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py proto</code> builds these 12 bytes and reads them back. Change a number and compare the bytes with your own calculation.`]);
ADD('c4-l6', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py keys</code> kills the program after each of the four lines and lets a second try finish the work.`]);
ADD('c4-l7', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py storm</code> counts the 27 calls and shows what a budget of 10% leaves of them.`]);
ADD('c4-l8', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py breaker</code> runs a breaker with a clock that you control.`]);
ADD('c5-l8', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py ring</code> moves 20,000 keys with 1, 10 and 150 points per server.`]);
ADD('c5-l9', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py balance</code> compares the formula with a simulation of 300 queues.`]);
ADD('c6-l5', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py dead</code> replays the burst with three different orders of the line.`]);
ADD('c6-l7', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py hedge</code> measures the tail with a second request after 20, 60 and 150 ms.`]);
ADD('c6-l9', 'last', ['p', R`<b>In the lab:</b> <code>python3 lab.py meta</code> searches for the load at which the bad state begins to exist.`]);
}
