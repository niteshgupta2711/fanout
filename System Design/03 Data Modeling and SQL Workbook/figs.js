{
const { fmt } = K, P = K.PURPLE, B = K.BLUE, O = K.ORANGE, G = K.GREEN, M = K.MUTED;
// a small table drawn in the picture. rows of strings; hi(row, col) gives a colour or nothing. Returns the y centre of each row.
const tbl = (g, x, y, ws, head, rows, o = {}) => {
  const rh = o.rh || 24, w = K.sum(ws), ys = [];
  if (o.title) g.px.text(x, y - 7, o.title, 'start', true, 13);
  g.px.rect(x, y, w, rh, M, null, 0.18);
  let cx = x; head.forEach((t, j) => { g.px.text(cx + 7, y + rh / 2 + 4.5, t, 'start', true, 12); cx += ws[j]; });
  rows.forEach((r, i) => {
    const ry = y + rh * (i + 1); ys.push(ry + rh / 2); cx = x;
    r.forEach((t, j) => { const c = o.hi && o.hi(i, j); if (c) g.px.rect(cx + 1, ry + 1, ws[j] - 2, rh - 2, c, null, 0.24); g.px.text(cx + 7, ry + rh / 2 + 4.5, t, 'start', !!(o.bold && o.bold(i, j)), 12); cx += ws[j]; });
    g.px.line(x, ry, x + w, ry, 'var(--gl)');
  });
  const H = rh * (rows.length + 1); g.px.line(x, y + H, x + w, y + H, K.SOFT); g.px.line(x, y, x, y + H, K.SOFT); g.px.line(x + w, y, x + w, y + H, K.SOFT); g.px.line(x, y, x + w, y, K.SOFT);
  return ys;
};
window.S03 = { tbl };

/* ---------- unit 1 ---------- */
const SHEET = [['101', 'Mia', 'Rye loaf', '4.50', '2'], ['101', 'Mia', 'Baguette', '2.00', '1'], ['102', 'Leo', 'Baguette', '2.00', '3'], ['103', 'Mia', 'Rye loaf', '4.50', '1'], ['104', 'Sana', 'Cinnamon roll', '3.00', '4'], ['104', 'Sana', 'Baguette', '2.00', '2'], ['105', 'Mia', 'Rye loaf', '4.50', '1'], ['105', 'Mia', 'Cinnamon roll', '3.00', '2']];
const ADDR = { Mia: '12 Oak Lane', Leo: '4 Mill Road', Sana: '9 Harbour St' };
K.fig('s03_sheet', { w: 620, h: 232, label: 'An order sheet where one address is typed in five rows', s: [['n', 'Rows of Mia you remembered to fix', 0, 5, 1, 0]],
  draw(v, g) {
    let k = 0; const fixed = SHEET.map(r => r[1] === 'Mia' && ++k <= v.n);
    tbl(g, 20, 8, [66, 76, 150, 130, 80, 60], ['order', 'customer', 'address', 'product', 'price', 'qty'], SHEET.map((r, i) => [r[0], r[1], fixed[i] ? '7 Elm Court' : ADDR[r[1]], r[2], r[3], r[4]]), { hi: (i, j) => j === 2 && SHEET[i][1] === 'Mia' ? (fixed[i] ? G : O) : null });
    const a = v.n === 0 || v.n === 5 ? 1 : 2;
    return ['Mia’s address according to the sheet: ' + a + (a === 1 ? ' answer' : ' different answers'), v.n === 0 ? 'Mia has just moved to 7 Elm Court. The sheet is consistent, and wrong in five places.' : v.n < 5 ? v.n + ' rows say 7 Elm Court, ' + (5 - v.n) + ' still say 12 Oak Lane. Nothing in the sheet tells you which is true. The van driver picks whichever row is on top.' : 'All five are fixed. It worked this time because you found every copy.'];
  } });
const CUST = [['1', 'Mia', '12 Oak Lane'], ['2', 'Leo', '4 Mill Road'], ['3', 'Sana', '9 Harbour St'], ['4', 'Tom', '30 Hill St']], ORD = [['101', '1', '2 March'], ['102', '2', '2 March'], ['103', '1', '3 March'], ['104', '3', '4 March'], ['105', '1', '5 March']];
K.fig('s03_keys', { w: 620, h: 190, label: 'Foreign keys pointing from orders to customers', pick: [['c', 'Customer', ['Mia (1)', 'Leo (2)', 'Sana (3)', 'Tom (4)'], 0]],
  draw(v, g) {
    const id = String(v.c + 1), oy = tbl(g, 14, 32, [56, 106, 76], ['id', 'customer_id', 'day'], ORD, { title: 'orders', hi: (i, j) => ORD[i][1] === id ? (j === 1 ? P : B) : null }), cy = tbl(g, 356, 32, [44, 66, 138], ['id', 'name', 'address'], CUST, { title: 'customers', hi: (i, j) => i === v.c ? (j === 0 ? P : B) : null });
    let n = 0; ORD.forEach((r, i) => { if (r[1] === id) { n++; g.px.arrow(256, oy[i], 352, cy[v.c], P, 2); } });
    return [n + (n === 1 ? ' order points' : ' orders point') + ' at customer ' + id, n ? 'The address is stored once, in the customers row. To fix it you change one cell, and all ' + n + (n === 1 ? ' order' : ' orders') + ' follow at once, because an order stores the number ' + id + ' and not the address.' : 'Tom has never ordered. In the old sheet there was no place to write his address. Here he has a row like everyone else.'];
  } });
K.trace('s03_select', { code: `
SELECT id, day
FROM orders
WHERE customer_id = 1
ORDER BY day DESC
LIMIT 2;`, steps: [
  { line: 2, vars: { 'rows in hand': '101, 102, 103, 104, 105' }, say: 'FROM comes first, although it is written second. The database starts with every row of orders.' },
  { line: 3, vars: { 'rows in hand': '101, 103, 105' }, say: 'WHERE looks at each row alone and keeps it only if the test is true. Three rows belong to customer 1.' },
  { line: 1, vars: { 'columns in hand': 'id, day' }, say: 'SELECT chooses the columns. customer_id has done its work and is dropped.' },
  { line: 4, vars: { 'rows in hand': '105, 103, 101' }, say: 'ORDER BY sorts the survivors. DESC means the largest (latest) first.' },
  { line: 5, vars: { 'rows in hand': '105, 103' }, say: 'LIMIT cuts the list. The answer is two rows: (105, 5 March) and (103, 3 March).' }] });
K.trace('s03_update', { scenes: [
  { t: 'As intended', code: `
UPDATE customers
SET address = '7 Elm Court'
WHERE id = 1;`, steps: [
    { line: 1, vars: { 'Mia (1)': '12 Oak Lane', 'Leo (2)': '4 Mill Road', 'Sana (3)': '9 Harbour St' }, say: 'UPDATE names the table to change.' },
    { line: 3, say: 'WHERE is applied before anything is written. One row matches.' },
    { line: 2, vars: { 'Mia (1)': '<b>7 Elm Court</b>' }, say: 'SET writes the new value in that one row. The database reports “1 row changed”.' }] },
  { t: 'The famous accident', code: `
UPDATE customers
SET address = '7 Elm Court';
-- WHERE id = 1;  (not selected)`, steps: [
    { line: 1, vars: { 'Mia (1)': '12 Oak Lane', 'Leo (2)': '4 Mill Road', 'Sana (3)': '9 Harbour St' }, say: 'The same command, but only two of the three lines were sent.' },
    { line: 2, vars: { 'Mia (1)': '7 Elm Court', 'Leo (2)': '<b>7 Elm Court</b>', 'Sana (3)': '<b>7 Elm Court</b>' }, say: 'No WHERE means every row. The database does exactly what you said and reports all rows changed. That number is your alarm bell.' }] }] });
const JO = [['101', '1'], ['102', '2'], ['103', '1'], ['104', '3'], ['105', '1']], JC = [['1', 'Mia'], ['2', 'Leo'], ['3', 'Sana'], ['4', 'Tom']];
K.anim('s03_join', { w: 620, h: 214, every: 900, label: 'A join walking through the rows of two tables', pick: [['m', 'Kind of join', ['customers JOIN orders', 'customers LEFT JOIN orders'], 0]],
  start: () => ({ i: -1 }), tick: s => { if (s.i < 3) s.i++; },
  draw(v, g, s) {
    const cy = tbl(g, 14, 30, [36, 64], ['id', 'name'], JC, { title: 'customers', hi: i => i === s.i ? B : null }), id = s.i >= 0 ? JC[s.i][0] : '', oy = tbl(g, 188, 30, [50, 104], ['id', 'customer_id'], JO, { title: 'orders', hi: (i, j) => JO[i][1] === id ? P : null });
    const out = []; for (let k = 0; k <= s.i; k++) { const m = JO.filter(r => r[1] === JC[k][0]); m.forEach(r => out.push([JC[k][1], r[0], k])); if (!m.length && v.m === 1) out.push([JC[k][1], 'NULL', k]); }
    if (s.i >= 0) JO.forEach((r, i) => { if (r[1] === id) g.px.arrow(118, cy[s.i], 184, oy[i], P, 2); });
    tbl(g, 430, 30, [80, 80], ['name', 'order'], out.map(r => r.slice(0, 2)), { title: 'result', hi: i => out[i][2] === s.i ? G : null });
    const m = s.i >= 0 ? JO.filter(r => r[1] === id).length : 0;
    return [out.length + ' rows in the result', s.i < 0 ? 'Press One step. For each customer, the join looks for the orders whose customer_id is equal to that customer’s id.' : m ? JC[s.i][1] + ' matches ' + m + (m === 1 ? ' order' : ' orders') + ' and appears ' + m + (m === 1 ? ' time' : ' times') + ' in the result. A join repeats the “one” side once per match.' : v.m ? 'Tom matches nothing. A LEFT JOIN keeps him anyway and fills the order columns with NULL.' : 'Tom matches nothing, so a plain JOIN drops him without a word. Switch to LEFT JOIN and run again.'];
  } });
K.fig('s03_fan', { w: 620, h: 200, label: 'Two lists joined to the same order multiply each other', s: [['a', 'Item rows of order 101', 1, 4, 1, 2], ['b', 'Payment rows of order 101', 1, 4, 1, 2]],
  draw(v, g) {
    const x0 = 210, c = 62; g.px.text(100, 60, 'items of the order', 'middle', true); g.px.text(x0 + v.b * c / 2, 22, 'payments of the order', 'middle', true);
    for (let i = 0; i < v.a; i++) { g.px.rect(60, 72 + i * 28, 84, 22, B, null, 0.3); g.px.text(102, 88 + i * 28, 'item ' + (i + 1)); for (let j = 0; j < v.b; j++) { g.px.rect(x0 + j * c, 72 + i * 28, c - 6, 22, O, 'one row of the join', 0.35); g.px.text(x0 + j * c + (c - 6) / 2, 88 + i * 28, 'row'); } }
    for (let j = 0; j < v.b; j++) { g.px.rect(x0 + j * c, 34, c - 6, 22, P, null, 0.3); g.px.text(x0 + j * c + (c - 6) / 2, 50, 'pay ' + (j + 1)); }
    return [v.a + ' × ' + v.b + ' = ' + v.a * v.b + ' rows for one order', v.b === 1 && v.a === 1 ? 'One of each: no harm yet, which is why tests with tiny data pass.' : 'Every item meets every payment. SUM(payment) comes out ' + v.a + ' times too big and SUM(item) comes out ' + v.b + ' times too big. No error is raised.'];
  } });
K.fig('s03_m2m', { w: 620, h: 196, label: 'A link table between products and allergens', pick: [['p', 'Follow', ['Rye loaf (1)', 'Baguette (2)', 'Cinnamon roll (3)', 'the allergen gluten (10)', 'the allergen milk (11)'], 2]],
  draw(v, g) {
    const pr = [['1', 'Rye loaf'], ['2', 'Baguette'], ['3', 'Cinnamon roll']], al = [['10', 'gluten'], ['11', 'milk'], ['12', 'egg']], lk = [['1', '10', 'no'], ['2', '10', 'no'], ['3', '10', 'no'], ['3', '11', 'no'], ['3', '12', 'yes']];
    const on = r => v.p < 3 ? r[0] === String(v.p + 1) : r[1] === String(v.p + 7);
    const py = tbl(g, 10, 34, [34, 108], ['id', 'name'], pr, { title: 'products', hi: i => lk.some(r => on(r) && r[0] === pr[i][0]) ? B : null }), ly = tbl(g, 206, 34, [82, 84, 58], ['product_id', 'allergen_id', 'trace'], lk, { title: 'product_allergens', hi: i => on(lk[i]) ? P : null }), ay = tbl(g, 494, 34, [40, 74], ['id', 'name'], al, { title: 'allergens', hi: i => lk.some(r => on(r) && r[1] === al[i][0]) ? B : null });
    let n = 0; lk.forEach((r, i) => { if (!on(r)) return; n++; g.px.arrow(204, ly[i], 156, py[+r[0] - 1], P, 1.6); g.px.arrow(432, ly[i], 490, ay[+r[1] - 10], P, 1.6); });
    return [n + (n === 1 ? ' link row' : ' link rows'), 'Each row of the middle table states one fact: this product contains this allergen. “trace” belongs to the pair, so it can live only here: it is not a fact about the product alone or about the allergen alone.'];
  } });
const NF = [
  ['One wide table', 'The key is (order, product). Look at how often “Mia, 12 Oak Lane” and “4.50” are repeated.'],
  ['After removing partial dependencies (2NF)', 'Day, customer and address depend on the order alone, so they move to orders. The list price depends on the product alone, so it moves to products. Mia’s address is still stored three times in orders.'],
  ['After removing the transitive dependency (3NF)', 'Address depends on the customer, and the customer depends on the order. Give customers their own table. Every fact now has one home. (If the price can change, the price agreed on that day also belongs to the order line. See “Watch out” below.)']];
K.fig('s03_nf', { w: 620, h: 300, label: 'The bakery sheet split step by step into normal forms', s: [['n', 'Step', 0, 2, 1, 0, x => ['start', '2NF', '3NF'][x]]],
  draw(v, g) {
    const n = v.n;
    if (n === 0) tbl(g, 20, 34, [56, 68, 60, 110, 116, 66, 50], ['order', 'day', 'cust.', 'address', 'product', 'price', 'qty'], SHEET.map(r => [r[0], { 101: '2 Mar', 102: '2 Mar', 103: '3 Mar', 104: '4 Mar', 105: '5 Mar' }[r[0]], r[1], ADDR[r[1]], r[2], r[3], r[4]]), { title: 'sheet', hi: (i, j) => j >= 1 && j <= 3 ? O : j === 5 ? P : null });
    else {
      tbl(g, 14, 34, [54, 82, 42], ['order', 'product', 'qty'], SHEET.map(r => [r[0], { 'Rye loaf': '1', Baguette: '2', 'Cinnamon roll': '3' }[r[2]], r[4]]), { title: 'items' });
      tbl(g, 14 + 206, 34, n === 1 ? [54, 60, 60, 108] : [54, 60, 90], n === 1 ? ['order', 'day', 'cust.', 'address'] : ['order', 'day', 'customer_id'], [['101', '2 Mar', 'Mia'], ['102', '2 Mar', 'Leo'], ['103', '3 Mar', 'Mia'], ['104', '4 Mar', 'Sana'], ['105', '5 Mar', 'Mia']].map(r => n === 1 ? [...r, ADDR[r[2]]] : [r[0], r[1], { Mia: '1', Leo: '2', Sana: '3' }[r[2]]]), { title: 'orders', hi: (i, j) => n === 1 && j >= 2 ? O : null });
      tbl(g, 220, 204, [30, 106, 54], ['id', 'product', 'price'], [['1', 'Rye loaf', '4.50'], ['2', 'Baguette', '2.00'], ['3', 'Cinnamon roll', '3.00']], { title: 'products', rh: 22 });
      if (n === 2) tbl(g, 452, 34, [28, 48, 82], ['id', 'name', 'address'], [['1', 'Mia', '12 Oak Ln'], ['2', 'Leo', '4 Mill Rd'], ['3', 'Sana', '9 Harb. St']], { title: 'customers', hi: (i, j) => j === 2 ? G : null });
    }
    return [NF[n][0], NF[n][1]];
  } });
K.fig('s03_denorm', { label: 'Join on every read, or keep a copy', s: [['r', 'Reads per second', 10, 5000, 10, 2000], ['w', 'Changes of the source per second', 0, 50, 0.5, 2], ['c', 'Copies each change must rewrite', 1, 5000, 1, 40], ['j', 'Work saved per read (ms)', 0.05, 5, 0.05, 0.4], ['u', 'Work per copy rewritten (ms)', 0.05, 1, 0.05, 0.2]],
  draw(v, g) {
    const save = v.r * v.j, cost = v.w * v.c * v.u;
    g.table(['', 'Database work per second'], [['Saved on reads', fmt(v.r) + ' × ' + fmt(v.j) + ' ms = <b>' + fmt(save) + ' ms</b>'], ['Spent on keeping copies', fmt(v.w) + ' × ' + fmt(v.c) + ' × ' + fmt(v.u) + ' ms = <b>' + fmt(cost) + ' ms</b>']]);
    return [save > 3 * cost ? 'The copy pays for itself' : save > cost ? 'A small win: probably not worth the extra code' : 'The copy costs more than it saves', '1,000 ms per second is one processor core kept fully busy. The table leaves out the bill you cannot measure here: code that must update the copy, and the day the copy is wrong.'];
  } });
K.trace('s03_closure', { code: `
def closure(columns, rules):
  known = set(columns)
  changed = True
  while changed:
    changed = False
    for L, R in rules:
      if L <= known and not R <= known:
        known |= R
        changed = True
  return known`, steps: [
  { line: 1, vars: { columns: '{order, product}', rules: 'order → day, customer<br>customer → address<br>product → price<br>order, product → qty' }, say: 'Question: if I know the order and the product, which other columns are fixed?' },
  { line: 2, vars: { known: '{order, product}' }, say: 'Start with what we were given.' },
  { line: [7, 8], vars: { known: '{order, product, day, customer}' }, say: 'order is known, so the first rule adds day and customer.' },
  { line: [7, 8], vars: { known: '{order, product, day, customer, address}' }, say: 'customer is known now, so the second rule adds address. One rule feeds the next: that chain is the “transitive” dependency.' },
  { line: [7, 8], vars: { known: '{order, product, day, customer, address, price, qty}' }, say: 'The last two rules add price and qty.' },
  { line: 10, say: 'All seven columns are reached, so (order, product) is a key. Now start again with order alone: you get day, customer and address, but never price or qty. So order is not a key, and those three columns depend on only part of the key.' }] });

/* ---------- unit 2 ---------- */
K.fig('s03_scan', { label: 'How long does it take to read a whole table?', s: [['n', 'Rows in the table', 4, 9, 1, 7, x => K.big(10 ** x)], ['b', 'Bytes per row, with overhead', 40, 800, 20, 80]], pick: [['m', 'The pages come from', ['memory (about 5 GB/s)', 'a fast local SSD (about 2 GB/s)', 'a network disk (about 250 MB/s)'], 1]],
  draw(v, g) {
    const N = 10 ** v.n, per = Math.floor(8168 / v.b), pages = Math.ceil(N / per), bytes = pages * 8192, ms = bytes / [5e9, 2e9, 2.5e8][v.m] * 1000;
    g.table(['Quantity', 'Value'], [['Rows that fit in one 8 KB page', fmt(per)], ['Pages in the table', K.big(pages)], ['Size', K.bytes(bytes)], ['Time to read all of it, one reader', '<b>' + K.dur(ms) + '</b>'], ['Pages touched with an index, to find one row', 'about 4 to 5']]);
    return [K.big(pages) + ' pages to find one row', ms < 20 ? 'At this size nobody will notice a missing index. That is why the problem appears months after launch.' : 'The time grows with the table, not with the answer. And if 50 people ask at the same moment, they share the same disk and the same processors.'];
  } });
// a tree with 27 keys: 3, 6, … 81. nine leaves of three
const LF = Array.from({ length: 9 }, (_, i) => [9 * i + 3, 9 * i + 6, 9 * i + 9]);
K.fig('s03_btree', { w: 640, h: 262, label: 'Looking up a key in a three-level B-tree', s: [['k', 'Look for key', 1, 85, 1, 51]], pick: [['r', 'Query', ['this key only', 'this key and everything up to 24 more'], 0]],
  draw(v, g) {
    const leafOf = k => { let i = 0; for (let j = 1; j < 9; j++) if (k >= LF[j][0]) i = j; return i; }, a = leafOf(v.k), hi = v.k + 24, z = v.r ? leafOf(hi) : a, m = Math.floor(a / 3), lx = i => 38 + i * 70.5, ix = i => lx(3 * i + 1), node = (x, y, w, keys, on, c) => { g.px.rect(x - w / 2, y, w, 34, on ? c : M, null, on ? 0.3 : 0.12); keys.forEach((k, j) => g.px.text(x - w / 2 + (j + 0.5) * w / keys.length, y + 22, String(k), 'middle', on && (v.r ? k >= v.k && k <= hi : k === v.k), 12)); };
    for (let i = 0; i < 3; i++) { g.px.line(ix(1), 58, ix(i), 100, i === m ? P : 'var(--gl)', i === m ? 3 : 1.5); for (let j = 0; j < 3; j++) g.px.line(ix(i), 134, lx(3 * i + j), 178, i === m && 3 * i + j === a ? P : 'var(--gl)', 3 * i + j === a ? 3 : 1.5); }
    node(ix(1), 24, 92, [30, 57], true, P); [[12, 21], [39, 48], [66, 75]].forEach((k, i) => node(ix(i), 100, 92, k, i === m, P));
    LF.forEach((k, i) => { node(lx(i), 178, 64, k, i >= a && i <= z, i === a ? P : B); if (i < 8) g.px.line(lx(i) + 32, 195, lx(i + 1) - 32, 195, v.r && i >= a && i < z ? B : 'var(--gl)', v.r && i >= a && i < z ? 3 : 1.5); });
    g.px.text(8, 16, 'root', 'start'); g.px.text(8, 96, 'inner pages', 'start'); g.px.text(8, 240, 'leaf pages, linked to their neighbours', 'start');
    const found = LF[a].includes(v.k), rows = LF.flat().filter(k => k >= v.k && k <= hi).length;
    if (v.r) return [(2 + z - a + 1) + ' pages read, ' + rows + ' keys found', 'The tree is used once, to find the start. After that the query walks along the leaves, because they are linked in key order. The result comes out sorted for free.'];
    return ['3 pages read: ' + (found ? 'key ' + v.k + ' found' : 'key ' + v.k + ' is not in the index'), found ? 'Root, inner page, leaf. At each page the separators say which single child can hold the key.' : 'The search ends in the only leaf where ' + v.k + ' could be. It is not there, so it is nowhere. “Not found” costs the same as “found”.'];
  } });
K.fig('s03_height', { label: 'How tall a B-tree gets', s: [['n', 'Rows', 4, 11, 0.5, 8, x => K.big(10 ** x)]], pick: [['k', 'Indexed key', ['bigint, 8 bytes', 'UUID, 16 bytes', 'UUID stored as text, 37 bytes'], 0], ['p', 'Page size', ['8 KB (PostgreSQL)', '16 KB (the size InnoDB uses)'], 0]],
  draw(v, g) {
    const N = Math.round(10 ** v.n), key = [8, 16, 37][v.k], page = [8192, 16384][v.p], e = Math.ceil((8 + key) / 8) * 8 + 4, L = Math.floor((page - 40) * 0.9 / e), I = Math.floor((page - 40) * 0.7 / e), lv = [Math.ceil(N / L)];
    while (lv[lv.length - 1] > 1) lv.push(Math.ceil(lv[lv.length - 1] / I));
    const top = K.sum(lv.slice(1)) * page;
    g.table(['Level', 'Pages', 'Size'], lv.map((x, i) => [i === 0 ? 'leaves (' + L + ' entries each)' : i === lv.length - 1 ? 'root' : 'inner (' + I + ' children each)', K.big(x), K.bytes(x * page)]).reverse());
    return [lv.length + ' levels for ' + K.big(N) + ' rows', 'Everything above the leaves needs ' + K.bytes(top) + ', which stays in memory. So a lookup costs at most one disk read for the leaf and one for the row. The model uses PostgreSQL’s entry layout: 8 bytes of header, the key padded to 8, and a 4-byte pointer inside the page.'];
  } });
K.anim('s03_split', { w: 620, h: 208, every: 160, label: 'Leaf pages filling and splitting', pick: [['o', 'Keys arrive', ['in increasing order (a counter)', 'in random order (a random UUID)'], 0]],
  start: () => ({ n: 0, lv: [[]], sp: 0, hit: 0 }),
  tick(s, v) {
    if (s.n >= 120) return; const k = v.o ? K.hash('k' + s.n, 7) / 2 ** 32 : s.n / 1000; s.n++;
    let i = 0; for (let j = 1; j < s.lv.length; j++) if (k >= s.lv[j][0]) i = j;
    const L = s.lv[i]; L.push(k); L.sort((a, b) => a - b); s.hit = i;
    if (L.length > 8) { s.sp++; const right = i === s.lv.length - 1 && L[L.length - 1] === k, cut = right ? 8 : 5; s.lv.splice(i + 1, 0, L.splice(cut)); if (k >= s.lv[i + 1][0]) s.hit = i + 1; }
  },
  draw(v, g, s) {
    s.lv.forEach((L, i) => { const x = 14 + (i % 10) * 60, y = 14 + Math.floor(i / 10) * 62; g.px.rect(x, y, 52, 46, M, null, i === s.hit && s.n ? 0.3 : 0.12); for (let j = 0; j < L.length; j++) g.px.rect(x + 5 + (j % 4) * 11, y + 6 + Math.floor(j / 4) * 18, 9, 15, i === s.hit ? O : B, null, 0.75); });
    const full = s.n / (s.lv.length * 8) * 100;
    return [s.lv.length + (s.lv.length === 1 ? ' page for ' : ' pages for ') + s.n + ' keys: ' + fmt(full, 0) + '% full, ' + s.sp + ' splits', !s.n ? 'Each box is a page with room for 8 entries. Press Run, then change the order and start again.' : v.o ? 'Each new key lands somewhere in the middle. A full page splits into two halves, so many pages stay partly empty, and the orange page jumps around: almost every page is “in use”.' : 'Each new key goes to the last page. When it is full, a new page is opened on the right and the old one stays full. Only the last page is busy.'];
  } });
const TRIPS = []; ['Bern', 'Lyon', 'Turin'].forEach((c, i) => ['06:10', '08:40', '11:20', '12:50', '15:30', '19:05'].forEach((t, j) => TRIPS.push([c, t.slice(0, 3) + String(+t.slice(3) + i * 3).padStart(2, '0'), [19, 45, 28, 15, 52, 24][(j * 5 + i * 2) % 6]])));
K.fig('s03_composite', { w: 620, h: 208, label: 'Which part of a two-column index a query must read', pick: [['x', 'Index on', ['(origin, departs)', '(departs, origin)'], 0], ['q', 'Query', ['origin = Lyon AND departs ≥ 12:00', 'departs ≥ 12:00', 'origin = Lyon', 'origin = Lyon AND price < 20'], 0]],
  draw(v, g) {
    const late = r => r[1] >= '12', rows = [...TRIPS].sort((a, b) => v.x ? (a[1] < b[1] ? -1 : 1) : a[0] === b[0] ? (a[1] < b[1] ? -1 : 1) : a[0] < b[0] ? -1 : 1);
    const match = [r => r[0] === 'Lyon' && late(r), late, r => r[0] === 'Lyon', r => r[0] === 'Lyon' && r[2] < 20][v.q], read = v.x ? [late, late, () => true, () => true][v.q] : [r => r[0] === 'Lyon' && late(r), () => true, r => r[0] === 'Lyon', r => r[0] === 'Lyon'][v.q];
    rows.forEach((r, i) => { const x = 16 + Math.floor(i / 6) * 200, y = 14 + (i % 6) * 31, m = match(r), d = read(r); g.px.rect(x, y, 186, 26, m && d ? G : d ? O : M, null, d ? 0.32 : 0.08); const t = v.x ? r[1] + '  ' + r[0] : r[0] + '  ' + r[1]; g.px.text(x + 10, y + 17.5, t, 'start', m, 13); g.px.text(x + 176, y + 17.5, m ? 'match' : d ? 'read, thrown away' : '', 'end', false, 11); });
    const a = rows.filter(read).length, b = rows.filter(r => read(r) && match(r)).length;
    return [a + ' entries read, ' + b + ' of them wanted', [
      ['The entries for Lyon stand together, sorted by time. The query jumps to (Lyon, 12:00) and reads until Lyon ends. Nothing is wasted, and no sort is needed.', 'Times without an origin: late departures exist in three separate places, one per city. This index does not bring them together.', 'A condition on the first column alone is enough: Lyon is one block.', 'The block is “Lyon”. The price is not in the index, so the row of each entry must be fetched just to check it.'],
      ['Wrong order for this query: it must read every departure after 12:00 in every city and throw most away.', 'Now the late departures are one block, for all cities together.', 'Lyon is scattered over the whole index. All entries are read.', 'Lyon is scattered over the whole index, and the price is not even in it.']][v.x][v.q]];
  } });
K.flow('s03_heap', { w: 680, h: 330, label: 'Pages visited by an index lookup in PostgreSQL and in InnoDB', nodes: { q: [66, 165, 'Query', 'client'], sec: [255, 70, 'Index on city', 'store'], pk: [255, 262, 'Primary key index', 'store'], vm: [470, 70, 'Visibility map', 'cache'], heap: [590, 180, 'Table heap', 'db'] },
  edges: ['q>sec', 'q>pk', 'sec>vm', 'sec>heap', 'sec>pk'],
  scenes: [
    { t: 'PostgreSQL', steps: [
      { t: 'Search', go: 'q>sec', msg: "city = 'Graz'", say: 'The index on city is a B-tree of its own. The query walks from root to leaf.', note: { heap: 'the rows live here', pk: 'not used' } },
      { t: 'Address', go: 'sec>heap', msg: 'page 812, slot 5', say: 'Each leaf entry holds the city and the physical address of the row: a page number and a slot in that page. In PostgreSQL the rows live in a separate file, the heap, in no particular order.' },
      { t: 'Fetch', go: 'heap>q', msg: 'the row', say: 'One page read per matching row, often in random places. The primary key index is just another index beside the heap.' }] },
    { t: 'PostgreSQL, index only', steps: [
      { t: 'Search', go: 'q>sec', msg: 'city, name', say: 'Now the index is on (city) INCLUDE (name), and the query asks only for city and name. Every value it needs is in the leaf.', note: { heap: '', pk: 'not used' } },
      { t: 'May I see it?', go: 'sec>vm', msg: 'page 812?', say: 'The index does not know if a row version is visible to this query. The visibility map has one bit per heap page: “everything on this page is visible to everybody”.', note: { vm: 'bit is set' } },
      { t: 'Done', go: 'sec>q', msg: 'city, name', say: 'The bit is set, so the heap is not read at all.', note: { heap: 'never touched' } },
      { t: 'After writes', go: 'sec>heap', msg: 'check the row', bad: 1, say: 'Someone changed a row on that page. The bit is cleared until VACUUM sets it again. The “index-only” scan must visit the heap after all: “Heap Fetches” in the plan goes up.', note: { vm: 'bit is cleared', heap: 'visited again' } }] },
    { t: 'InnoDB (MySQL)', steps: [
      { t: 'Search', go: 'q>sec', msg: "city = 'Graz'", say: 'InnoDB has no heap. The table itself is stored inside the primary key B-tree. This is a clustered index.', down: ['heap', 'vm'], note: { pk: 'rows live in its leaves' } },
      { t: 'Second walk', go: 'sec>pk', msg: 'id = 4711', say: 'A leaf entry of the city index holds the primary key of the row, not an address. So a second walk from root to leaf follows.' },
      { t: 'Row', go: 'pk>q', msg: 'the row', say: 'Two tree walks for a lookup by city. In return, a lookup or a range scan by primary key finds the rows right in the leaf.' }] }] });
K.fig('s03_sel', { w: 620, h: 290, label: 'Cost of three ways to read, against the share of rows wanted', s: [['p', 'Share of the rows the query wants', -5, 0, 0.1, -2, x => K.fmt(100 * 10 ** x, 3) + '%'], ['r', 'Cost of a random page (a sequential page is 1)', 1, 10, 0.1, 4]],
  draw(v, g) {
    const N = 1e7, PG = 1e5, seq = PG + 0.0125 * N, idx = s => s * N * (v.r + 0.0175), bit = s => { const k = s * N, d = Math.min(PG, PG * (1 - Math.exp(-k / PG))); return d * (v.r - (v.r - 1) * Math.sqrt(d / PG)) + k * 0.02 + 10; }, lg = Math.log10, s = 10 ** v.p;
    g.axes({ x: [-5, 0], y: [1, 7], xt: [], yt: [], xl: 'share of rows wanted (each step is 10 times more)', yl: 'cost, log scale', pad: [30, 16, 50, 40] });
    [[-5, '0.001%'], [-4, '0.01%'], [-3, '0.1%'], [-2, '1%'], [-1, '10%'], [0, '100%']].forEach(([x, t]) => { g.px.line(g.X(x), 50, g.X(x), 250, 'var(--gl)'); g.px.text(Math.min(596, Math.max(48, g.X(x))), 266, t); });
    const cl = y => Math.max(1, Math.min(7, y)), cut = f => { const p = []; for (let i = 0; i <= 150; i++) { const x = -5 + 5 * i / 150, y = lg(f(10 ** x)); if (y <= 7) p.push([x, cl(y)]); } return p; };
    g.path(cut(() => seq), M, 3); g.path(cut(idx), O, 3); g.path(cut(bit), B, 3);
    g.legend([['read whole table', M], ['index, row by row', O], ['bitmap scan', B]], 18, 40);
    const c = [['reading the whole table', seq], ['index scan, row by row', idx(s)], ['bitmap scan', bit(s)]]; c.forEach((q, i) => { if (lg(q[1]) <= 7) g.dot(v.p, cl(lg(q[1])), [M, O, B][i], 6); });
    const w = [...c].sort((a, b) => a[1] - b[1])[0];
    return ['Cheapest: ' + w[0], K.big(s * N) + ' of 10 M rows wanted, 100 rows per page. Costs: whole table ' + K.big(seq) + ', index ' + K.big(idx(s)) + ', bitmap ' + K.big(bit(s)) + '. The index line and the table line cross at ' + fmt(100 * seq / (v.r + 0.0175) / N, 2) + '% of the rows.'];
  } });
K.fig('s03_page', { w: 620, h: 176, label: 'New rows arrive between page one and page two', s: [['k', 'New posts that arrive after you read page 1', 0, 5, 1, 2]], pick: [['m', 'Page 2 is asked for with', ['LIMIT 5 OFFSET 5', 'WHERE id < last id you saw'], 0]],
  draw(v, g) {
    const first = [20, 19, 18, 17, 16], list = []; for (let i = 20 + v.k; i > 4; i--) list.push(i); const two = v.m ? list.filter(x => x < 16).slice(0, 5) : list.slice(5, 10);
    const row = (y, t, ids, f) => { g.px.text(14, y - 8, t, 'start', true); ids.forEach((id, i) => { const [c, o] = f(id); g.px.rect(14 + i * 28.4, y, 25, 28, c, null, o); g.px.text(26.5 + i * 28.4, y + 19, String(id), 'middle', o > 0.2, 12); }); };
    row(30, 'the list when you read page 1', list.filter(x => x <= 20), id => first.includes(id) ? [B, 0.35] : [M, 0.12]);
    row(104, 'the list when you ask for page 2', list, id => two.includes(id) ? (first.includes(id) ? [O, 0.45] : [G, 0.35]) : [M, 0.12]);
    const d = two.filter(x => first.includes(x)).length;
    g.legend([['page 1', B], ['page 2, new to you', G], ['page 2, seen before', O]], 160, 20);
    return [d ? d + (d === 1 ? ' post' : ' posts') + ' shown twice' : 'Page 2 continues exactly where page 1 ended', v.m ? 'The cursor remembers a position in the order (“after post 16”), not a count. New posts at the top cannot move it.' : v.k ? 'OFFSET counts from the top, and the top has moved. With deletions the opposite happens: posts are skipped and you never see them.' : 'With no change in between, OFFSET works. Now let two posts arrive.'];
  } });
K.fig('s03_cliff', { w: 620, h: 270, label: 'Disk reads per insert when the index outgrows memory', s: [['x', 'Size of the index (GB)', 1, 100, 1, 40], ['c', 'Memory that can hold it (GB)', 1, 64, 1, 16], ['w', 'Inserts per second', 500, 20000, 500, 5000]], pick: [['o', 'New keys are', ['random', 'increasing with time'], 0]],
  draw(v, g) {
    const miss = x => Math.max(0, 1 - v.c / x), f = v.o ? () => 0 : miss; g.axes({ x: [0, 100], y: [0, 1], xt: [0, 25, 50, 75, 100], yt: [0, 0.5, 1], xl: 'index size (GB)', yl: 'disk reads per insert', pad: [46, 16, 30, 40] });
    g.curve(miss, O, v.o ? 1.5 : 3, v.o ? '5 5' : null, 1, 100); g.curve(() => 0.004, B, v.o ? 3 : 1.5, v.o ? null : '5 5', 1, 100); g.line(v.c, 0, v.c, 1, M, 1.5, '4 4'); g.text(Math.min(v.c + 1, 78), 0.93, 'memory ends here', 'start'); g.dot(v.x, f(v.x) || 0.004, v.o ? B : O, 8);
    const r = f(v.x) * v.w;
    return [fmt(r, 0) + ' random disk reads per second, for this one index', v.o ? 'Every insert goes to the rightmost page, and that page is always in memory. The size of the index does not matter for inserts.' : r === 0 ? 'The whole index fits in memory. Everything is fine, and nothing warns you about next month.' : 'Each random key needs a leaf that is probably not in memory. At ' + fmt(100 * f(v.x), 0) + '% misses, ' + K.big(v.w) + ' inserts need ' + K.big(r) + ' reads per second. This arrives as a cliff: the week before, it was close to zero.'];
  } });
}
