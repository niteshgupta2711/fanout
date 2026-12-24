{
const R = String.raw;
K.order('s09_wordorder', ['Read the text as Unicode and bring equal letters to one form', 'Cut it into words', 'Make all letters small', 'Look up exceptions that must stay as they are', 'Cut the endings (stemming)', 'Write the term and its position into the list']);
ADD('c1-l4', 'end', ['viz', 's09_wordorder', 'Extra game: put the steps of an analyzer into a working order.']);

K.order('s09_queryorder', ['Clean up the question with the same analyzer', 'Look up each word in the dictionary', 'Open the lists, the rarest word first', 'Skip blocks whose upper limit is too low', 'Compute the points of the documents that are left', 'Keep the best ten of this shard in a heap', 'Join the lists of all shards', 'Load the texts of the final ten']);
ADD('c4-l8', 'end', ['viz', 's09_queryorder', 'Extra game: put the path of one question into order.']);

K.order('s09_rebuildorder', ['Create a new, empty index beside the old one', 'Send all new changes to both indexes, with versions', 'Copy the old documents from the main store into the new index', 'Compare: numbers, samples, and the judged questions', 'Let a small part of the people use the new index', 'Switch the name to the new index', 'Keep the old index for some days, then delete it']);
ADD('c6-l4', 'end', ['viz', 's09_rebuildorder', 'Extra game: put the steps of a rebuild without a break into order.']);

K.sort('s09_metric', ['Precision or recall', 'MRR (first right place)', 'nDCG'], [
  ['A lawyer must find every document that mentions a person.', 0, 'Completeness counts: recall.'],
  ['People look for one known page: the login page of their bank.', 1, 'There is one right answer. Only its place counts.'],
  ['A shop shows ten products, and some fit better than others.', 2, 'Several levels of fitting, and the order counts.'],
  ['A filter for spam: how many of the removed pages were really spam?', 0, 'A share among the chosen ones: precision.'],
  ['An assistant answers a question from the first supporting text.', 1, 'How far down is the first useful text?'],
  ['A recipe site: perfect, good, usable and useless results.', 2, 'Levels from 0 to 3, with a discount for lower places.']]);
ADD('c5-l3', 'end', ['viz', 's09_metric', 'Extra game: which measure fits which task?']);
}
