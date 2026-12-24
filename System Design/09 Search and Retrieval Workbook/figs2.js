{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K, { DOCS, POST, LEN, IDS, words, df, idf, tf, bm } = K.s09;
const QS = ['tomato soup', 'fresh tomato', 'basil tomato', 'with tomato', 'chicken rice'];

/* ================= Unit 3 ================= */
K.fig('s09_count', { pick: [['q', 'Query', QS, 0], ['m', 'Points for one word', ['how often it stands there', 'the same with a logarithm: 1 + log₂', 'how often, times its rarity ln(N / df)'], 0]], draw(v, g) {
  const q = QS[v.q].split(' '), P = (w, d) => { const f = tf(w, d); return !f ? 0 : v.m === 1 ? 1 + Math.log2(f) : v.m === 2 ? f * Math.log(6 / df(w)) : f; };
  const rows = IDS.map(d => [d, ...q.map(w => P(w, d))]).map(r => [...r, r[1] + r[2]]).filter(r => r[3] > 0).sort((a, b) => b[3] - a[3] || a[0] - b[0]);
  g.table(['Recipe', q[0], q[1], 'Points'], rows.map(r => ['R' + r[0] + ': ' + DOCS[r[0]], fmt(r[1], 2), fmt(r[2], 2), fmt(r[3], 2)]));
  const best = rows.filter(r => Math.abs(r[3] - rows[0][3]) < 1e-9), tie = rows.some((r, i) => i && Math.abs(r[3] - rows[i - 1][3]) < 1e-9);
  return ['First: ' + best.map(r => 'R' + r[0]).join(' and '), tie ? 'Some recipes have the same points. The method cannot tell them apart.' : 'All matching recipes have different points.'];
} });

K.fig('s09_idf', { h: 250, w: 620, label: 'Weight of a word against the number of documents that contain it', s: [['e', 'Documents with the word (of 1,000,000)', 0, 19.93, 0.01, 10, x => Math.min(1e6, Math.round(2 ** x)).toLocaleString('en-US')]], draw(v, g) {
  const N = 1e6, n = Math.min(N, Math.round(2 ** v.e)), A = x => Math.log(N / 2 ** x), B = x => Math.log(1 + (N - 2 ** x + 0.5) / (2 ** x + 0.5)), C = x => Math.log(Math.max(1e-3, (N - 2 ** x + 0.5) / (2 ** x + 0.5)));
  g.axes({ x: [0, 20], y: [-4, 15], xt: [], yt: [0, 5, 10, 15], xl: 'documents with the word (each step doubles)', yl: 'weight' });
  g.curve(C, ORANGE, 3, null, 0, 19.7); g.curve(A, PURPLE, 2.5, '6 4', 0, 19.93); g.curve(B, BLUE, 3, null, 0, 19.93); g.dot(v.e, Math.log(1 + (N - n + 0.5) / (n + 0.5)), BLUE, 7);
  g.legend([['BM25 in Lucene', BLUE], ['ln(N / df)', PURPLE], ['without the “1 +”', ORANGE]], 16, 230);
  return ['Weight ' + fmt(Math.log(1 + (N - n + 0.5) / (n + 0.5)), 2), 'The word is in ' + (n / N < 0.0001 ? 'fewer than 0.01' : fmt(n / N * 100, 2)) + ' percent of the documents. ln(N / df) gives ' + fmt(Math.log(N / n), 2) + '. Without the “1 +” the weight is ' + fmt(Math.log((N - n + 0.5) / (n + 0.5)), 2).replace('-', '−') + (n > N / 2 ? ': below zero, so finding the word would cost points.' : '.')];
} });

const LN3 = Math.log(3), LN2 = Math.log(2);
K.fig('s09_cos', { h: 300, w: 560, label: 'Recipes and query as arrows', s: [['k', 'R1 is printed … times in a row', 1, 4, 1, 1]], pick: [['r', 'Compare the query with', ['R1', 'R2', 'R3', 'R4'], 0]], draw(v, g) {
  const V = [null, [2 * LN2 * v.k, LN3 * v.k], [LN2, 0], [0, LN3], [LN2, 0]], q = [LN2, LN3], d = v.r + 1, a = V[d], dot = a[0] * q[0] + a[1] * q[1], len = x => Math.hypot(...x), c = dot / len(a) / len(q);
  g.axes({ x: [0, 6.2], y: [0, 4.8], xt: [0, 2, 4, 6], yt: [0, 2, 4], xl: 'weight of “tomato”', yl: 'weight of “soup”' });
  [1, 2, 3].forEach(i => g.arrow(0, 0, ...V[i], i === d || (d === 4 && i === 2) ? BLUE : SOFT, i === d || (d === 4 && i === 2) ? 4 : 2.5)); g.arrow(0, 0, ...q, ORANGE, 4);
  g.text(V[1][0] + 0.12, V[1][1] + 0.05, 'R1', 'start', true); g.text(LN2 + 0.12, 0.18, 'R2, R4', 'start', true); g.text(0.1, LN3 + 0.35, 'R3', 'start', true); g.text(q[0] + 0.12, q[1] + 0.3, 'query', 'start', true);
  return ['Product ' + fmt(dot, 2) + ', cosine ' + fmt(c, 2), 'Only the two query words are drawn, so this is a picture with two of the 16 directions. ' + (v.k > 1 ? 'Printing R1 ' + v.k + ' times makes its arrow ' + v.k + ' times as long. The product grows, but the angle and the cosine stay.' : 'The product grows with the length of the arrow. The cosine looks only at the angle: 1 means the same direction, 0 means no common word.')];
} });

K.fig('s09_sat', { h: 250, w: 600, label: 'Points for a word against its number of occurrences', s: [['k', 'k₁', 0, 5, 0.1, 1.2], ['f', 'The word stands there … times', 1, 20, 1, 3]], draw(v, g) {
  const S = f => (f ? f * (v.k + 1) / (f + v.k) : 0);
  g.axes({ x: [0, 20], y: [0, 6.4], xt: [0, 5, 10, 15, 20], yt: [0, 1, 2, 4, 6], xl: 'occurrences', yl: 'factor for the weight' });
  g.line(0, v.k + 1, 20, v.k + 1, MUTED, 1.5, '5 4'); g.curve(x => Math.min(6.4, x), ORANGE, 2.5, '6 4', 0, 6.4); g.curve(S, BLUE, 3.5, null, v.k ? 0 : 0.01); g.dot(v.f, S(v.f), BLUE, 7);
  g.legend([['BM25', BLUE], ['plain counting', ORANGE], ['ceiling k₁ + 1', MUTED]], 16, 260);
  return ['Factor ' + fmt(S(v.f), 2) + ' of at most ' + fmt(v.k + 1, 1), 'One more occurrence would add ' + fmt(S(v.f + 1) - S(v.f), 3) + '. ' + (v.k ? 'For a text of average length, the first occurrence always gives exactly 1.' : 'With k₁ = 0 only the presence counts. The number of occurrences has no effect.')];
} });

K.fig('s09_len', { h: 250, w: 600, label: 'Factor against the length of the text', s: [['b', 'b', 0, 1, 0.05, 0.75], ['L', 'Length (percent of the average)', 20, 400, 10, 200], ['f', 'Occurrences of the word', 1, 10, 1, 1]], draw(v, g) {
  const S = (l, b = v.b) => v.f * 2.2 / (v.f + 1.2 * (1 - b + b * l / 100));
  g.axes({ x: [0, 400], y: [0, 2.3], xt: [0, 100, 200, 300, 400], yt: [0, 0.5, 1, 1.5, 2], xl: 'length in percent of the average', yl: 'factor for the weight' });
  g.curve(l => S(l, 0), SOFT, 3); g.curve(l => S(l, 1), ORANGE, 2.5, '6 4'); g.curve(l => S(l), BLUE, 3.5); g.line(100, 0, 100, 2.3, MUTED, 1.2, '4 4'); g.dot(v.L, S(v.L), BLUE, 7);
  g.legend([['b = ' + fmt(v.b, 2), BLUE], ['b = 1', ORANGE], ['b = 0', SOFT]], 16, 380);
  const B = 1 - v.b + v.b * v.L / 100; return ['Factor ' + fmt(S(v.L), 2), 'B = 1 − b + b · length / average = ' + fmt(B, 2) + '. The text is treated as if the word stood there ' + fmt(v.f / B, 2) + ' times in a text of average length.'];
} });

K.fig('s09_bm25', { s: [['k', 'k₁', 0, 3, 0.1, 1.2], ['b', 'b', 0, 1, 0.05, 0.75]], pick: [['q', 'Query', QS, 0]], draw(v, g) {
  const q = QS[v.q].split(' '), rows = IDS.map(d => [d, ...q.map(w => (tf(w, d) ? bm(w, d, v.k, v.b) : 0))]).map(r => [...r, r[1] + r[2]]).filter(r => r[3] > 0).sort((a, b) => b[3] - a[3] || a[0] - b[0]);
  g.table(['Recipe', 'Length', ...q.map(w => w + ' (idf ' + fmt(idf(w), 2) + ')'), 'Score'], rows.map(r => ['R' + r[0], LEN[r[0]], fmt(r[1], 3), fmt(r[2], 3), fmt(r[3], 3)]));
  const same = v.k === 1.2 && v.b === 0.75; return ['Order: ' + rows.map(r => 'R' + r[0]).join(', '), (same ? 'These are the usual values k₁ = 1.2 and b = 0.75. ' : '') + 'Average length 5 words. Recipes with none of the words are left out.'];
} });

K.sort('s09_knob', ['Lower b', 'Raise b', 'Lower k₁', 'Leave both alone'], [
  ['Products with a careful, detailed description are pushed behind products with an empty one.', 0, 'Here length means care, not chatter. A lower b punishes long texts less.'],
  ['Pages that glue 50 unrelated notes together win many queries with a single mention.', 1, 'Such pages contain everything somewhere. A higher b asks for more mentions per length.'],
  ['Sellers write “phone phone phone case phone” in the title and rise.', 2, 'With a small k₁, the second and third mention are worth almost nothing.'],
  ['People look for “trainers”, and the shop says “sneakers”.', 3, 'No point formula finds a word that is not there. This needs synonyms (Unit 8) or vectors (Unit 7).'],
  ['In a field “tags”, each word stands at most once, and more tags mean more care.', 0, 'Length is a good sign here, so it must not cost points. (k₁ hardly matters if every count is 1.)'],
  ['The query “it” returns nothing useful, because the word is in every document.', 3, 'The idf is near zero for all. Phrases, titles and popularity must decide.'],
  ['The word “guarantee” stands 40 times in the small print of one seller, who comes first for it.', 2, 'The 40th mention says nothing new. Lower the ceiling with a smaller k₁.']]);

K.fig('s09_fields', { h: 170, w: 600, label: 'Two ways to add up the fields of a document', s: [['w', 'Weight of the title', 1, 10, 0.5, 1]], pick: [['m', 'Points', ['every field separately, then add', 'fields together first, then the curve'], 0]], draw(v, g) {
  const s = x => x * 2.2 / (x + 1.2), A = v.m ? s(v.w + 2) : v.w * s(1) + s(1) + s(1), B = v.m ? s(1) * 2 : s(1) * 2, X = z => Math.min(400, z * 36);
  [['A: only “lemon”, in title, text and tags', A, ORANGE], ['B: “lemon” and “cake”, both in the text', B, BLUE]].forEach(([t, z, c], i) => { g.px.text(14, 30 + i * 72, t, 'start', true); g.px.rect(14, 40 + i * 72, X(z), 28, c, '', 0.75); g.px.text(22 + X(z), 60 + i * 72, fmt(z, 2), 'start', true); });
  return [A > B ? 'A comes first, although “cake” is missing' : 'B comes first: it has both words', v.m ? 'All mentions of “lemon” are added with their weights (' + fmt(v.w + 2, 1) + ') and pass the curve once. One word can never give more than 2.2 here.' : 'Each field starts its own curve. The same word is paid for three times, and the ceiling is broken.'];
} });

const POPF = [['added as it is: 0.01 · n', n => 0.01 * n], ['logarithm: 2 · log₁₀(1 + n)', n => 2 * Math.log10(1 + n)], ['with a ceiling: 3 · n / (n + 500)', n => 3 * n / (n + 500)]];
K.fig('s09_signals', { h: 180, w: 620, label: 'Text score and popularity of two recipes', s: [['n', 'Ratings of recipe Y', 1, 6, 0.1, 5, x => K.big(Math.round(10 ** x))]], pick: [['f', 'Popularity is', POPF.map(p => p[0]), 0]], draw(v, g) {
  const f = POPF[v.f][1], n = Math.round(10 ** v.n), S = [['X: fits the query very well, 10 ratings', 12, f(10)], ['Y: fits only a little, ' + K.big(n) + ' ratings', 4, f(n)]], m = Math.max(16, ...S.map(s => s[1] + s[2])), W = 470 / m;
  S.forEach(([t, a, b], i) => { g.px.text(14, 28 + i * 76, t, 'start', true); g.px.rect(14, 38 + i * 76, a * W, 28, BLUE, '', 0.75); g.px.rect(14 + a * W, 38 + i * 76, b * W, 28, ORANGE, '', 0.75); g.px.text(22 + (a + b) * W, 58 + i * 76, fmt(a + b, a + b > 100 ? 0 : 2), 'start', true); });
  g.legend([['text score', BLUE], ['popularity', ORANGE]], 174, 400);
  const x = S[0][1] + S[0][2], y = S[1][1] + S[1][2]; return [x >= y ? 'X comes first' : 'Y comes first', v.f === 0 ? 'The raw number has no upper limit. One famous recipe can win every query in which it appears at all.' : v.f === 1 ? 'The logarithm grows slowly but without end. A hundred times more ratings give 4 points more.' : 'The bonus can never pass 3 points. Popularity decides between recipes with similar text scores.'];
} });

K.fig('s09_odds', { s: [['p', 'Of 100 relevant documents, … contain the word', 1, 99, 1, 50], ['q', 'Of 1,000 other documents, … contain it', 1, 990, 1, 10]], draw(v, g) {
  const p = v.p / 100, q = v.q / 1000, a = p / q, b = (1 - p) / (1 - q), w = Math.log(a / b), S = x => fmt(x, 2).replace('-', '−');
  g.table(['The document …', 'Chance if relevant', 'Chance if not', 'The odds change by', 'ln'], [['contains the word', fmt(p, 2), fmt(q, 3), '× ' + fmt(a, a < 10 ? 2 : 0), S(Math.log(a))], ['does not contain it', fmt(1 - p, 2), fmt(1 - q, 3), '× ' + fmt(b, 3), S(Math.log(b))]]);
  return ['Weight of the word: ' + S(w), Math.abs(p - q) < 0.002 ? 'The word is equally frequent in both groups. It tells us nothing.' : w < 0 ? 'The word is more frequent in documents that are not relevant. Finding it is bad news.' : 'The weight is the difference of the two logarithms: how much better “contains it” is than “does not contain it”. With 50 of 100 it is close to ln(1 / share of the others).'];
} });

const fac = (l, f) => Math.exp(-l) * l ** f;
K.fig('s09_poisson', { h: 260, w: 600, label: 'Weight of a word under the two-group model', s: [['l', 'Mentions when the text is about it (average)', 2, 10, 0.5, 6], ['m', 'Mentions in passing (average)', 0.1, 1.5, 0.1, 0.5]], draw(v, g) {
  const p = 0.7, q = 0.01, L = v.l, M = v.m, mix = (a, f) => a * L ** f * Math.exp(-L) + (1 - a) * M ** f * Math.exp(-M), W = f => Math.log(mix(p, f) * mix(q, 0) / (mix(q, f) * mix(p, 0))), top = Math.log(p * mix(q, 0) / (q * mix(p, 0)));
  g.axes({ x: [0, 15], y: [0, 6], xt: [0, 5, 10, 15], yt: [0, 2, 4, 6], xl: 'mentions of the word', yl: 'weight' });
  g.line(0, top, 15, top, MUTED, 1.5, '5 4'); g.curve(W, BLUE, 3.5); let k = 0.2, e = 1e9; for (let x = 0.2; x < 12; x += 0.1) { let s = 0; for (let f = 1; f <= 15; f++) s += (W(f) - top * f / (f + x)) ** 2; if (s < e) { e = s; k = x; } }
  g.curve(f => top * f / (f + k), ORANGE, 2.5, '6 4'); g.legend([['two groups', BLUE], ['f / (f + ' + fmt(k, 1) + '), scaled', ORANGE], ['ceiling', MUTED]], 16, 230);
  return ['Ceiling ' + fmt(top, 2), 'We assume that 70 percent of the relevant and 1 percent of the other documents are really about the word. More mentions make “about it” more certain, and after that nothing is left to learn. The orange curve is the simple formula that comes closest.'];
} });
//END-U3

/* ================= Unit 4 ================= */
const uni = (s, k = 1) => (K.hash(s, k) % 9973 + 0.5) / 9973, nor = s => Math.sqrt(-2 * Math.log(uni(s, 3))) * Math.cos(2 * Math.PI * uni(s, 11));
const STREAM = [31, 12, 44, 27, 9, 52, 18, 35, 22, 48, 7, 29, 41, 15, 38, 26, 60, 11, 33, 24, 19, 46, 30, 13];
K.fig('s09_heap', { h: 150, w: 640, label: 'Keeping the best three of a stream of scores', s: [['n', 'Scores seen so far', 1, 24, 1, 3]], draw(v, g) {
  let top = [], ch = 0, last = ''; for (let i = 0; i < v.n; i++) { const x = STREAM[i], low = top.length < 3 ? -1 : Math.min(...top); if (x > low) { if (top.length === 3) top.splice(top.indexOf(low), 1); top.push(x); ch++; last = low < 0 ? x + ' goes in. There is still room.' : x + ' beats the smallest one, ' + low + '. They change places.'; } else last = x + ' is not larger than ' + low + '. One comparison, and it is gone.'; }
  STREAM.forEach((x, i) => { const on = i < v.n, keep = on && top.includes(x); g.px.rect(10 + i * 26, 14, 23, 28, keep ? GREEN : i === v.n - 1 ? ORANGE : on ? SOFT : BLUE, '', keep ? 0.5 : i === v.n - 1 ? 0.5 : on ? 0.5 : 0.12); g.px.text(21.5 + i * 26, 33, String(x), 'middle', keep, 12); });
  g.px.text(10, 76, 'kept', 'start', true); top.slice().sort((a, b) => a - b).forEach((x, i) => { g.px.rect(70 + i * 70, 58, 60, 30, i ? GREEN : PURPLE, '', 0.4); g.px.text(100 + i * 70, 78, String(x), 'middle', true); }); g.px.text(100, 108, 'smallest', 'middle', false, 11);
  g.px.text(10, 138, 'To get in, a new score must be larger than the smallest one that is kept.', 'start');
  return [ch + ' changes for ' + v.n + ' scores', last];
} });

K.trace('s09_daat', { scenes: [
  { t: 'Word by word', code: `
points = {}      # one entry per recipe
for word in query:
    for doc in index[word]:
        points[doc] += weight(word, doc)
best = largest(points, 2)`, steps: [
    { line: 1, vars: { query: 'tomato soup', points: 'empty' }, say: 'We finish one list before we open the next one. The table must remember all recipes until the end. (Simplified: a missing entry starts at 0.)' },
    { line: [2, 4], vars: { word: 'tomato', points: '1: 0.86 &nbsp; 2: 0.83 &nbsp; 4: 0.69' }, say: 'The list of “tomato” is finished. No total is known yet.' },
    { line: [2, 4], vars: { word: 'soup', points: '1: 1.74 &nbsp; 2: 0.83 &nbsp; 3: 1.03 &nbsp; 4: 0.69' }, say: 'Recipe 1 gets its second part, and recipe 3 is new.' },
    { line: 5, vars: { best: '1 (1.74), 3 (1.03)' }, say: 'Only now can we choose. The table had 4 entries here. For a real query it has millions.' }] },
  { t: 'Recipe by recipe', code: `
heap = []        # at most 2 entries
while any finger is left:
    doc = smallest number under a finger
    total = sum of weights in doc
    move the fingers that stood on doc
    keep (total, doc) if in the best 2`, steps: [
    { line: 1, vars: { tomato: '<b>1</b> 2 4', soup: '<b>1</b> 3', heap: 'empty' }, say: 'One finger in each list. The bold number is under the finger.' },
    { line: [3, 6], vars: { doc: '1', total: '0.86 + 0.88 = 1.74', tomato: '1 <b>2</b> 4', soup: '1 <b>3</b>', heap: '1 (1.74)' }, say: 'Both fingers stand on recipe 1. Its total is finished at once, and we never come back to it.' },
    { line: [3, 6], vars: { doc: '2', total: '0.83', tomato: '1 2 <b>4</b>', soup: '1 <b>3</b>', heap: '1 (1.74), 2 (0.83)' }, say: 'Only “tomato” stands on 2. The heap is full now, and the limit is 0.83.' },
    { line: [3, 6], vars: { doc: '3', total: '1.03', tomato: '1 2 <b>4</b>', soup: '1 3 end', heap: '1 (1.74), 3 (1.03)' }, say: 'Recipe 3 is better than recipe 2 and takes its place. The limit rises to 1.03.' },
    { line: [3, 6], vars: { doc: '4', total: '0.69', tomato: '1 2 4 end', soup: 'end', heap: '1 (1.74), 3 (1.03)' }, say: 'Too small. But note: “tomato” alone can never give more than 0.86 here. We could have known in advance that recipe 4 has no chance.' }] }] });

const CQ = ['soup basil', 'tomato soup', 'basil tomato', 'fresh tomato', 'chicken rice'];
K.fig('s09_champ', { s: [['r', 'Entries kept per word', 1, 4, 1, 1]], pick: [['q', 'Query', CQ, 0]], draw(v, g) {
  const q = CQ[v.q].split(' '), T = d => q.reduce((a, w) => a + (tf(w, d) ? bm(w, d) : 0), 0), L = q.map(w => IDS.filter(d => tf(w, d)).sort((a, b) => bm(w, b) - bm(w, a) || a - b)), C = [...new Set(L.flatMap(l => l.slice(0, v.r)))], all = [...new Set(L.flat())], best = X => X.slice().sort((a, b) => T(b) - T(a) || a - b)[0], b = best(all), f = best(C);
  g.table(['Word', 'Kept (best first)', 'Dropped'], q.map((w, i) => [w, L[i].slice(0, v.r).map(d => 'R' + d + ' ' + fmt(bm(w, d), 2)).join(', '), L[i].slice(v.r).map(d => 'R' + d + ' ' + fmt(bm(w, d), 2)).join(', ') || '–']));
  return [T(b) - T(f) < 1e-9 ? 'The best recipe is found: R' + f : 'Wrong: we show R' + f + ', but R' + b + ' is better', T(b) - T(f) < 1e-9 ? 'Total score ' + fmt(T(f), 2) + '. Candidates: ' + C.sort().map(d => 'R' + d).join(', ') + '.' : 'R' + b + ' has a total of ' + fmt(T(b), 2) + ' against ' + fmt(T(f), 2) + '. It is second in every single list, and so it is in none of the short ones.'];
} });

const MS = [['with', 0.4, 33e6], ['rice', 6.6, 2e6], ['saffron', 18.5, 9e3]];
K.fig('s09_maxscore', { h: 200, w: 620, label: 'Which lists must be walked at a given limit', s: [['t', 'Limit: points of the tenth best so far', 0, 25, 0.1, 0]], draw(v, g) {
  let s = 0; const non = []; MS.forEach(m => { if (s + m[1] <= v.t) { s += m[1]; non.push(m[0]); } else s = 1e9; }); const ess = MS.filter(m => !non.includes(m[0]));
  MS.forEach(([w, u, n], i) => { const e = !non.includes(w), y = 14 + i * 50; g.px.text(12, y + 13, w, 'start', e); g.px.text(12, y + 28, 'at most ' + fmt(u, 1), 'start', false, 11); g.px.rect(90, y, u * 17, 30, e ? BLUE : SOFT, '', e ? 0.7 : 0.6); g.px.text(610, y + 20, K.big(n) + ' recipes', 'end', e, 12); });
  g.px.line(90 + v.t * 17, 6, 90 + v.t * 17, 160, ORANGE, 2.5); g.px.text(Math.min(560, 90 + v.t * 17), 178, 'limit ' + fmt(v.t, 1), 'middle', true); 
  const docs = ess.reduce((a, m) => a + m[2], 0), sum = non.reduce((a, w) => a + MS.find(m => m[0] === w)[1], 0);
  return [ess.length ? 'Walk: ' + ess.map(m => m[0]).join(', ') + ' (at most ' + K.big(docs) + ' recipes)' : 'Nothing left to do', non.length ? 'A recipe that has only ' + non.map(w => '“' + w + '”').join(' and ') + ' can reach at most ' + fmt(sum, 1) + ' points. That is not above the limit. So ' + (non.length > 1 ? 'these lists are' : 'this list is') + ' only asked about recipes that we find in the others.' : 'Every word alone could still bring a recipe into the best ten. All three lists must be walked.'];
} });

const WL = [{ n: 'saffron', ub: 3, d: [4, 15, 28, 37], w: [2.1, 3.0, 2.0, 2.6] }, { n: 'rice', ub: 2, d: [2, 4, 7, 9, 12, 15, 18, 21, 24, 28, 31, 35, 37, 39], w: [1.2, 1.6, 0.9, 1.1, 1.4, 1.0, 2.0, 1.2, 0.8, 1.5, 1.1, 1.0, 1.9, 0.7] }, { n: 'quick', ub: 1.5, d: [1, 3, 4, 6, 8, 10, 13, 15, 17, 20, 22, 25, 27, 28, 30, 33, 36, 37, 40], w: [0.8, 1.1, 0.6, 1.5, 0.9, 1.0, 1.2, 0.7, 0.8, 1.3, 0.6, 1.1, 1.0, 0.9, 0.7, 1.2, 0.8, 1.0, 0.9] }];
const WS = (() => { const out = [], p = [0, 0, 0]; let top = [], scored = 0; const th = () => (top.length < 2 ? 0 : top[1][1]), snap = (say, x) => out.push({ p: p.slice(), top: top.slice(), scored, say, ...x });
  snap('Three fingers at the start of three lists. We want the best 2. The limit is still 0.', {});
  for (let n = 0; n < 60; n++) { const cur = WL.map((l, i) => [p[i] < l.d.length ? l.d[p[i]] : Infinity, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let s = 0, pv = null; const add = []; for (const [d, i] of cur) { if (d === Infinity) break; s += WL[i].ub; add.push(WL[i].n + ' ' + WL[i].ub); if (s > th()) { pv = d; break; } }
    if (pv == null) { snap('All lists that are left could give ' + fmt(s, 1) + ' at most. The limit is ' + fmt(th(), 1) + '. We stop before the end of the lists.', { done: 1 }); break; }
    if (cur[0][0] === pv) { let sc = 0; WL.forEach((l, i) => { if (l.d[p[i]] === pv) { sc += l.w[p[i]]; p[i]++; } }); scored++; top = [...top, [pv, sc]].sort((a, b) => b[1] - a[1]).slice(0, 2); snap('Recipe ' + pv + ' is worked out: ' + fmt(sc, 1) + ' points.' + (top.some(t => t[0] === pv) ? ' It enters the best 2.' : ' Too few.'), { hit: pv }); }
    else { const mv = cur.filter(c => c[0] < pv); mv.forEach(([, i]) => { while (p[i] < WL[i].d.length && WL[i].d[p[i]] < pv) p[i]++; }); snap('Limits from the left: ' + add.join(' + ') + ' = ' + fmt(s, 1) + ', now above ' + fmt(th(), 1) + '. So no recipe before ' + pv + ' can win. ' + mv.map(m => WL[m[1]].n).join(' and ') + (mv.length > 1 ? ' jump.' : ' jumps.'), { pv }); } }
  return out; })();
K.anim('s09_wand', { h: 176, w: 660, label: 'WAND on three lists', every: 1400, start: () => ({ i: 0 }), tick(s) { if (s.i < WS.length - 1) s.i++; }, draw(v, g, s) {
  const S = WS[s.i], x = d => 86 + (d - 1) * 14.2; WL.forEach((l, r) => { const y = 14 + r * 42; g.px.text(8, y + 12, l.n, 'start', true, 12); g.px.text(8, y + 27, 'at most ' + l.ub, 'start', false, 10); l.d.forEach((d, i) => { const at = i === S.p[r], past = i < S.p[r]; g.px.rect(x(d), y, 12.6, 26, d === S.hit ? GREEN : at ? ORANGE : past ? SOFT : BLUE, l.n + ' in recipe ' + d, d === S.hit || at ? 0.95 : past ? 0.6 : 0.35); }); });
  if (S.pv) { g.px.line(x(S.pv) + 6, 6, x(S.pv) + 6, 142, PURPLE, 2, '4 3'); } [1, 10, 20, 30, 40].forEach(d => g.px.text(x(d) + 6, 156, String(d), 'middle', false, 11)); g.px.text(370, 172, 'recipe number', 'middle', false, 11);
  return ['Best 2: ' + (S.top.map(t => 'recipe ' + t[0] + ' (' + fmt(t[1], 1) + ')').join(', ') || 'none yet') + '. Worked out: ' + S.scored + ' of 29', S.say];
} });

const BMX = [0, 1].map(o => [0, 1].map(w => { const h = Array.from({ length: 14 }, (_, i) => uni('bm' + w + i, 5)); return o ? h.map((u, i) => (i > 8 && i < 12 ? (w ? 5.6 : 6.4) + u * 1.5 : 0.8 + u * 1.6)) : h.map((u, i) => (i === (w ? 4 : 10) ? (w ? 7.0 : 7.8) : 3.2 + u * 3.4)); }));
K.fig('s09_blockmax', { h: 230, w: 640, label: 'Largest possible points for each block of documents', s: [['t', 'Limit: points of the tenth best so far', 0, 14, 0.1, 9]], pick: [['o', 'Documents are numbered', ['by arrival, topics mixed', 'by topic (Unit 2)'], 0]], draw(v, g) {
  const [A, B] = BMX[v.o], y = z => 190 - z * 11.5, on = A.map((a, i) => a + B[i] > v.t), gl = Math.max(...A) + Math.max(...B);
  A.forEach((a, i) => { const x = 14 + i * 44; g.px.rect(x, y(a), 36, a * 11.5, BLUE, '', on[i] ? 0.75 : 0.2); g.px.rect(x, y(a + B[i]), 36, B[i] * 11.5, PURPLE, '', on[i] ? 0.75 : 0.2); g.px.text(x + 18, 206, on[i] ? 'read' : 'skip', 'middle', on[i], 11); });
  g.px.line(8, y(v.t), 632, y(v.t), ORANGE, 2.5); g.px.line(8, y(gl), 632, y(gl), MUTED, 1.2, '4 4'); g.px.text(630, y(gl) - 5, 'limit of the whole lists: ' + fmt(gl, 1), 'end', false, 11); g.px.text(320, 224, '14 blocks of document numbers', 'middle', false, 11);
  const n = on.filter(Boolean).length; return [n + ' of 14 blocks must be unpacked', gl > v.t ? 'With one limit for each whole list (' + fmt(gl, 1) + '), nothing could be skipped here. The limits per block show where a good document can hide at all.' : 'Even the whole lists together cannot pass the limit. The search is over.'];
} });

const SIM = (() => { let M = null; return () => { if (M) return M; const n = 4000, d = []; for (let i = 0; i < n; i++) { const t = nor('t' + i); d.push([i, t, t + 0.9 * nor('a' + i), t + 0.4 * nor('b' + i), t + 0.05 * nor('c' + i)]); } const best = new Set(d.slice().sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0])), A = d.slice().sort((a, b) => b[2] - a[2]); return (M = { best, A }); }; })();
K.fig('s09_stages', { s: [['a', 'Kept after BM25', 20, 2000, 20, 1000], ['b', 'Kept after the light model', 10, 400, 10, 100]], draw(v, g) {
  const { best, A } = SIM(), a = v.a, b = Math.min(v.b, a), S1 = A.slice(0, a), S2 = S1.slice().sort((x, y) => y[3] - x[3]).slice(0, b), S3 = S2.slice().sort((x, y) => y[4] - x[4]).slice(0, 10), H = S => S.filter(x => best.has(x[0])).length, t1 = 8, t2 = a * 0.02, t3 = b * 0.5;
  g.table(['Stage', 'Documents in', 'Documents out', 'Time', 'Of the 10 truly best, still here'], [['BM25 on the index', K.big(4000), K.big(a), '8 ms', H(S1)], ['Light model', K.big(a), K.big(b), fmt(t2, 1) + ' ms', H(S2)], ['Heavy model', K.big(b), 10, fmt(t3, 0) + ' ms', H(S3)]]);
  return [fmt(t1 + t2 + t3, 0) + ' ms, and ' + H(S3) + ' of the 10 best are shown', 'A small simulation: 4,000 matching documents, and each stage guesses the true value with a smaller error than the one before. Assumed cost: 0.02 ms and 0.5 ms per document. A document that is lost in an early stage never comes back.'];
} });

K.flow('s09_scatter', { w: 700, h: 330, label: 'A search over four shards', nodes: { u: [70, 165, 'Phone', 'client'], c: [250, 165, 'Coordinator', 'service'], a: [560, 40, 'Shard 1', 'store', '10 M recipes'], b: [560, 123, 'Shard 2', 'store', '10 M recipes'], d: [560, 206, 'Shard 3', 'store', '10 M recipes'], e: [560, 289, 'Shard 4', 'store', '10 M recipes'] }, edges: ['u>c', 'c>a', 'c>b', 'c>d', 'c>e'], scenes: [
  { t: 'Two rounds', steps: [
    { t: 'The query arrives', go: 'u>c', msg: 'tomato soup', say: 'The coordinator cleans the query once and plans the search. It holds no recipes itself.' },
    { t: 'Round 1: ask everybody', go: ['c>a', 'c>b', 'c>d', 'c>e'], msg: ['query', 'query', 'query', 'query'], say: 'Each shard has a quarter of the recipes with a complete small index of its own. Nobody knows where the best ones are, so all are asked.' },
    { t: 'Ten numbers each', go: ['a>c', 'b>c', 'd>c', 'e>c'], msg: ['10 × (id, score)', '10 × (id, score)', '10 × (id, score)', '10 × (id, score)'], say: 'Each shard sends only its best ten, as pairs of identifier and score. No text yet.', note: { c: 'merges 40 pairs' } },
    { t: 'Round 2: fetch the texts', go: ['c>a', 'c>d'], msg: ['texts of 7', 'texts of 3'], say: 'Seven of the winners live on shard 1, three on shard 3. Only these two are asked for titles, pictures and marked words.' },
    { t: 'Answer', go: 'c>u', msg: '10 recipes', say: 'Two rounds over the network. The first is as slow as the slowest of the four shards.' }] },
  { t: 'A change', steps: [
    { t: 'A new recipe', go: 'c>b', msg: 'recipe 88213', say: 'hash(88213) says shard 2. All 120 words of the recipe go to one machine, in one step. This is the great advantage of cutting by documents.', note: { b: 'its own lists' } }] },
  { t: 'One shard fails', steps: [
    { t: 'Shard 3 does not answer', go: ['a>c', 'b>c', 'e>c'], msg: ['10 pairs', '10 pairs', '10 pairs'], down: ['d'], say: 'The other three still have 75 percent of all recipes. The coordinator can answer with a note “results may be incomplete”. Such an answer must never be put into a cache.', note: { c: '3 of 4 shards' } }] }] });

K.fig('s09_split', { s: [['S', 'Machines', 2, 100, 1, 20], ['w', 'Words in the query', 1, 8, 1, 3]], pick: [['m', 'The index is cut', ['by documents', 'by words'], 0]], draw(v, g) {
  const D = !v.m, own = Math.min(v.S, v.w), up = v.S * (1 - (1 - 1 / v.S) ** 120);
  g.table(['For one …', 'by ' + (D ? 'documents' : 'words')], [['query: machines at work', D ? v.S : 'up to ' + own], ['query: sent over the network', D ? K.bytes(v.S * 10 * 12) : own > 1 ? 'about ' + K.bytes((v.w - 1) * 500000 * 1.5) : '120 B'], ['new recipe (120 words): machines that must change', D ? 1 : 'about ' + fmt(up, 0)], ['lost machine', D ? 'a part of all recipes is missing' : 'some words find nothing at all']]);
  return [D ? 'All ' + v.S + ' machines work for every query' : 'Few machines per query, but whole lists travel', D ? 'Only small answers travel, and a document changes in one place. The price: more machines mean more work per query in total.' : 'Assumed: 500,000 postings per list, 1.5 bytes each, and one list stays where it is. Frequent words also make some machines much hotter than others.'];
} });

const SPL = [[[1, 3, 4], [2, 5, 6]], [[1, 2, 3], [4, 5, 6]], [[1, 2, 4], [3, 5, 6]]];
K.fig('s09_stats', { pick: [['p', 'Recipes on the two shards', SPL.map(s => s.map(x => x.map(d => 'R' + d).join(' ')).join('  |  ')), 0], ['m', 'N, df and average length come from', ['the own shard', 'all shards together'], 0]], draw(v, g) {
  const q = ['tomato', 'soup'], rows = SPL[v.p].flatMap((S, k) => { const X = v.m ? IDS : S, N = X.length, avg = X.reduce((a, d) => a + LEN[d], 0) / N; return S.map(d => [d, k + 1, q.reduce((a, t) => { const n = X.filter(z => tf(t, z)).length, f = tf(t, d); return a + (f ? Math.log(1 + (N - n + 0.5) / (n + 0.5)) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * LEN[d] / avg)) : 0); }, 0)]); }).filter(r => r[2] > 0).sort((a, b) => b[2] - a[2] || a[0] - b[0]);
  g.table(['Place', 'Recipe', 'From shard', 'Score'], rows.map((r, i) => [i + 1, 'R' + r[0] + ': ' + DOCS[r[0]], r[1], fmt(r[2], 2)]));
  const ok = rows.map(r => r[0]).join() === '1,3,2,4'; return [ok ? 'The same order as with one index' : 'The order is wrong: one index would give R1, R3, R2, R4', v.m ? 'Every shard uses the same numbers, so a score means the same everywhere.' : 'Each shard weighs “tomato” and “soup” by its own few recipes. A word that is rare on one shard gets too many points there. With millions of randomly placed recipes per shard, the difference becomes very small.'];
} });

const lgC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; }, binT = (k, S, q) => { let s = 0; for (let i = q + 1; i <= k; i++) s += Math.exp(lgC(k, i) - i * Math.log(S) + (k - i) * Math.log(1 - 1 / S)); return s; };
K.fig('s09_kshard', { h: 220, w: 640, label: 'How many of the best results lie on one shard', s: [['S', 'Shards', 2, 60, 1, 20], ['q', 'Results asked from each shard', 1, 40, 1, 13]], pick: [['k', 'Results wanted in total', ['10', '100', '1000'], 1]], draw(v, g) {
  const k = [10, 100, 1000][v.k], q = Math.min(v.q, k), m = Math.min(40, k), P = i => Math.exp(lgC(k, i) - i * Math.log(v.S) + (k - i) * Math.log(1 - 1 / v.S)), mx = Math.max(...Array.from({ length: m + 1 }, (_, i) => P(i)));
  for (let i = 0; i <= m; i++) { const h = P(i) / mx * 150; g.px.rect(34 + i * 14.4, 176 - h, 12, h, i > q ? ORANGE : BLUE, '', 0.75); if (i % 5 === 0) g.px.text(40 + i * 14.4, 194, String(i), 'middle', false, 11); }
  g.px.line(34 + (q + 1) * 14.4 - 1, 14, 34 + (q + 1) * 14.4 - 1, 178, ORANGE, 2); g.px.text(330, 212, 'how many of the best ' + k + ' lie on one chosen shard', 'middle', false, 11);
  const b = Math.min(1, v.S * binT(k, v.S, q)); return ['Something is lost in at most ' + (b >= 1 ? '100' : b * 100 < 0.001 ? 'fewer than 0.001' : fmt(b * 100, b < 0.01 ? 3 : 1)) + ' percent of queries', 'Average per shard: ' + fmt(k / v.S, 1) + '. The coordinator gets ' + (q * v.S).toLocaleString('en-US') + ' pairs instead of ' + (k * v.S).toLocaleString('en-US') + '. The bound assumes that recipes are placed at random, and it adds the risks of all shards.'];
} });

K.fig('s09_tail', { h: 170, w: 640, label: 'Answer times of all shards for one query', s: [['S', 'Shards', 1, 160, 1, 100], ['n', 'Query number', 1, 40, 1, 3]], pick: [['m', 'The coordinator', ['waits for all', 'asks a second copy after 20 ms', 'answers after 40 ms with what it has'], 0]], draw(v, g) {
  const T = (i, c) => (uni('sl' + v.n + '/' + i + c, 7) < 0.01 ? 90 + 160 * uni('x' + v.n + i + c, 2) : 6 + 10 * uni('f' + v.n + '/' + i + c, 2)); let wait = 0, slow = 0, miss = 0;
  for (let i = 0; i < v.S; i++) { let t = T(i, 'a'); const s = t > 20; if (s) slow++; if (v.m === 1 && s) t = Math.min(t, 20 + T(i, 'b')); if (v.m === 2 && t > 40) { miss++; t = 40; } wait = Math.max(wait, t); g.px.rect(12 + (i % 40) * 15.4, 12 + Math.floor(i / 40) * 34, 13, 28, s ? ORANGE : BLUE, fmt(t, 0) + ' ms', s ? 0.95 : 0.35); }
  g.px.text(12, 162, 'Each box is one shard. Orange: it needs more than 20 ms this time (1 in 100).', 'start', false, 12);
  const p = 1 - 0.99 ** v.S; return ['This query: ' + fmt(wait, 0) + ' ms, ' + slow + ' slow shard' + (slow === 1 ? '' : 's'), v.m === 0 ? 'Chance that at least one of ' + v.S + ' shards is slow: 1 − 0.99^' + v.S + ' = ' + fmt(p * 100, 0) + ' percent.' : v.m === 1 ? 'Only about 1 percent more requests. Both copies are slow with chance 0.01 × 0.01, so ' + fmt((1 - 0.9999 ** v.S) * 100, 1) + ' percent of the queries still wait long.' : miss ? miss + ' of ' + v.S + ' shards are missing. With recipes placed at random, that loses on average ' + fmt(10 * miss / v.S, 2) + ' of the ten best results.' : 'All shards answered in time.'];
} });

K.fig('s09_pages', { s: [['p', 'Page (10 results each)', 0, 4, 0.05, 3, x => Math.round(10 ** x).toLocaleString('en-US')], ['S', 'Shards', 1, 50, 1, 20]], pick: [['m', 'The next page is asked by', ['a number: skip the first …', 'a bookmark: continue after …'], 0]], draw(v, g) {
  const p = Math.round(10 ** v.p), n = v.m ? 10 : p * 10; g.table(['', 'Value'], [['Results in front of this page', ((p - 1) * 10).toLocaleString('en-US')], ['Kept and sent by each shard', n.toLocaleString('en-US')], ['Merged by the coordinator', (n * v.S).toLocaleString('en-US')], ['Shown to the person', 10], ['Bytes to the coordinator (12 per pair)', K.bytes(n * v.S * 12)]]);
  return [(n * v.S / 10).toLocaleString('en-US') + ' pairs moved for each result shown', v.m ? 'The bookmark is the score and the identifier of the last result. Every shard starts directly behind it, so page 10,000 costs as much as page 1.' : p > 1000 ? 'Elasticsearch refuses this by default: it stops at 10,000 results.' : 'No shard knows how many of its results lie in front of the page. So each must send all of them.'];
} });

K.fig('s09_capacity', { s: [['S', 'Shards', 1, 60, 1, 4], ['q', 'Queries per second', 10, 5000, 10, 300], ['G', 'Index (GB)', 5, 1000, 5, 60]], draw(v, g) {
  const per = 1 + 0.4 * v.G / v.S, cpu = v.S * 1 + 0.4 * v.G, cores = v.q * cpu / 1000 / 0.5, cop = Math.max(2, Math.ceil(cores / v.S / 16));
  g.table(['', 'Value'], [['One shard', K.bytes(v.G / v.S * 1e9)], ['Time of one shard for one query', fmt(per, 1) + ' ms'], ['Processor time of all shards for one query', fmt(cpu, 0) + ' ms'], ['Cores, if they are busy half of the time', fmt(Math.ceil(cores), 0)], ['Copies of each shard (one shard per machine with 16 cores, at least 2)', cop]]);
  return ['A query waits ' + fmt(per + 3, 0) + ' ms and costs ' + fmt(cpu, 0) + ' ms of processor time', 'The model: each shard needs 1 ms for every query, plus 0.4 ms for each GB, and the network and merging need 3 ms. More shards shorten the wait but add fixed work. More copies do not shorten a single query, but they serve more people.'];
} });
//END-U4
}
