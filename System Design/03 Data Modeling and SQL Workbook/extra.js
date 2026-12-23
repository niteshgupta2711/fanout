{
K.sort('s03_consort', ['NOT NULL', 'CHECK', 'UNIQUE', 'FOREIGN KEY', 'no simple constraint'], [
  ['An order for customer 9, who does not exist', 3, 'A pointer to nothing is what a foreign key refuses.'],
  ['A quantity of −2', 1, 'A test on one value in one row.'],
  ['Two accounts with the same email', 2, 'Two rows with an equal value.'],
  ['A customer without a name', 0, 'The value is missing.'],
  ['An end date before the start date in the same row', 1, 'A CHECK may compare two columns of the same row.'],
  ['A hospital ward with no nurse on duty', 4, 'This is about the number of rows that remain. No single row is wrong.'],
  ['The same student enrolled twice in one course', 2, 'UNIQUE (student_id, course_id): the pair may occur once.'],
  ['An order deleted while its items still point at it', 3, 'The foreign key also watches deletes on the other side.'],
  ['Invoice lines that do not add up to the invoice total', 4, 'The rule covers several rows in two tables.']]);
}
{
K.sort('s03_special', ['B-tree', 'partial', 'expression', 'GIN', 'BRIN', 'no index'], [
  ['Orders of one customer, newest first', 0, '(customer_id, created_at): equality, then order.'],
  ['The 0.1% of jobs that are still “pending”, in a table of 500 M finished jobs', 1, 'WHERE status = ‘pending’ in the index definition. The index holds only the few rows anybody looks for.'],
  ['Users by email, ignoring upper and lower case: lower(email) = …', 2, 'The index must store lower(email), because that is what the query compares.'],
  ['Documents whose list of tags contains “invoice”', 3, 'GIN stores one entry for each element inside the value, and points to all rows that contain it.'],
  ['A 5 TB log that is only appended, read by whole days', 4, 'BRIN keeps just the smallest and largest time of each block of pages. It is tiny, and works because the rows lie in time order.'],
  ['The gender column, in a query that returns half of the table', 5, 'Half the rows means every page. The planner would ignore the index, and each write would still pay for it.'],
  ['A lookup table with 30 rows', 5, 'It fits in one page. Reading it is already the shortest path.']]);
}
{
K.sort('s03_levels', ['not possible at any level', 'Repeatable Read or higher', 'only Serializable'], [
  ['Seeing a value that is rolled back a moment later', 0, 'A dirty read. PostgreSQL never shows uncommitted data of others.'],
  ['The same SELECT in one transaction returns two different prices', 1, 'Read Committed takes a new snapshot for each command. Repeatable Read keeps one.'],
  ['COUNT(*) gives 40 and then 41 in one transaction', 1, 'A phantom. In PostgreSQL the one snapshot of Repeatable Read prevents this too.'],
  ['Read a number, add 20 in the program, write it back: the other change is lost', 1, 'At Repeatable Read the second writer gets an error and must retry. At Read Committed it overwrites silently.'],
  ['Two lifeguards each see the other on duty, and both leave', 2, 'Write skew. They change different rows, so snapshots alone do not notice.'],
  ['Two requests each see 39 of 40 places taken, and each inserts a booking', 2, 'Write skew with inserts: both conditions were true in both snapshots.'],
  ['A report prints a total that does not match the lines printed below it', 1, 'Two commands, two snapshots. One snapshot for the whole report cures it.']]);
}
{
K.order('s03_steps', ['Add the new column, empty allowed', 'Install the trigger that copies every new write', 'Fill the old rows in small batches', 'Compare both columns until no difference is left', 'Let the new program read the new column', 'Let the new program write the new column; the trigger now fills the old one', 'Wait until no program, script or report uses the old column', 'Drop the trigger and the old column']);
K.order('s03_cic', ['Look for long transactions and existing duplicates', 'CREATE INDEX CONCURRENTLY: the index is entered as “not valid”', 'Wait until all transactions that do not know the index have ended', 'First scan: build the index from all rows', 'Second scan: add what was written meanwhile', 'Wait for old snapshots, then mark the index valid', 'Check indisvalid and the plan of the real query', 'Drop the old index concurrently']);
}
{
K.sort('s03_rules', ['UNIQUE / key', 'CHECK', 'foreign key', 'EXCLUDE', 'counter / lock'], [
  ['For each show, a seat has at most one valid ticket', 0, 'A unique index on (show, seat), partial if tickets can be cancelled.'],
  ['A rental ends after it begins', 1, 'Both values are in the same row, so a CHECK can compare them.'],
  ['Every visit belongs to a patient who exists', 2, 'This is exactly what a foreign key says.'],
  ['A doctor never has two patients at the same time', 3, 'Two ranges for the same doctor must not overlap.'],
  ['At most 12 people in a cooking course', 4, 'A count over rows. No simple constraint can express it. Use a counter with a condition.'],
  ['A phone number is used by one living account only', 0, 'A partial unique index: WHERE deleted_at IS NULL.'],
  ['Every shop keeps at least one administrator', 4, 'Two administrators can leave at the same moment. Lock the shop row first.'],
  ['All refunds of a payment together are not larger than the payment', 4, 'Several refunds, one limit: keep “refunded so far” in the payment row and change it with a condition.']]);
}
