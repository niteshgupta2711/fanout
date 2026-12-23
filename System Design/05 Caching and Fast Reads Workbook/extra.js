{
K.order('s05_o_write', ['Begin a transaction in the database', 'Change the row', 'Commit', 'Delete the copy in the cache', 'The next reader misses and reads the new row', 'That reader stores it with a lifetime']);
K.order('s05_o_layers', ['Browser cache of the visitor', 'CDN location near the visitor', 'Memory of the app process', 'Shared cache in the data centre', 'Memory of the database server', 'Disk of the database server']);
K.order('s05_o_rescue', ['Limit the database reads and switch off retries', 'Let in 20% of the users', 'Watch the hit rate climb and settle', 'Let in half of the users', 'Wait until the hit rate is safely above the tipping point', 'Open for everyone']);
K.sort('s05_crowds', ['many equal loads', 'many different loads', 'nothing to find', 'one hot key'], [
  ['The page of a popular singer expires. Its query takes 3 s.', 0, 'All ask for the same: merge them with single flight, or serve the old copy.'],
  ['100,000 prices were written by one job at 02:00 with a lifetime of one hour.', 1, 'Different keys that end together: spread them with jitter.'],
  ['A partner’s program asks for product 0 again and again.', 2, 'Store the “no” for a short time and check the form of the number.'],
  ['One cache node is full of reads for a single live score, all of them hits.', 3, 'Keep it for a second in the memory of each app server.'],
  ['A new version of the key format empties the cache.', 1, 'A cold start is a crowd of different keys: preload, limit, go in steps.'],
  ['Somebody tries random account numbers in a loop.', 2, 'Each number is new, so storing the “no” does not help. A filter or a limit per caller does.']]);
K.sort('s05_whoruns', ['LRU suffers', 'plain LFU suffers', 'both are fine'], [
  ['A nightly job reads each of a million records once.', 0, 'New arrivals push the favourites out of the list.'],
  ['Every morning new articles replace yesterday’s, which nobody reads any more.', 1, 'Old counts keep dead favourites in their places.'],
  ['The same 1,000 products are popular all year, and 1,200 fit.', 2, 'Everything important fits, whatever the rule.'],
  ['A crawler opens old pages, one after the other, while 500 favourites stay steady.', 0, 'The crawler’s pages are the most recent ones, and useless.'],
  ['A song was number one for months. Since yesterday nobody plays it.', 1, 'Its count is far above everyone else’s. Counts must fade.']]);

ADD('c1-l5', 'end', ['h', 'Put them in order'], ['p', R`A request from a visitor passes these places one after the other. Order them from the first to the last.`], ['viz', 's05_o_layers', 'Which of these six do you control in your own project?']);
ADD('c2-l5', 'end', ['h', 'The safe order'], ['p', R`Now put the whole life of one change into the right order.`], ['viz', 's05_o_write', 'If you are unsure, ask at each step: what does a reader see right now?']);
ADD('c3-l6', 'end', ['viz', 's05_whoruns', 'Before you trust a benchmark, name the traffic it was made with. Which policy suffers here?']);
ADD('c4-l9', 'end', ['h', 'Which crowd is it?'], ['p', R`You know four kinds of trouble now. The cure for one does nothing for the others, so the first step is always the diagnosis.`], ['viz', 's05_crowds', 'Ask: are the loads equal, different, or empty, and which machine suffers?']);
ADD('c5-l8', 'end', ['h', 'At three in the morning'], ['p', R`The site is stuck and people look at you. Put the steps in order.`], ['viz', 's05_o_rescue', 'Why is “open for everyone” not the third step?']);
}
