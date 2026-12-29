{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const rng = x => () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ================= Unit 7 ================= */
K.flow('s11_ways', { w: 740, h: 330, label: 'Three ways to a feed', nodes: { a: [70, 60, 'Tom posts', 'client'], c: [70, 265, 'Star posts', 'client', '7.8 M followers'], p: [280, 60, 'Tom’s posts', 'db', 'newest first'], q: [280, 265, 'Star’s posts', 'cache', 'newest first'], l: [480, 60, 'Ida’s list', 'cache', 'numbers of posts'], f: [480, 265, 'Feed service', 'service'], i: [670, 265, 'Ida', 'client'] }, edges: ['a>p', 'c>q', 'p>l', 'p>f', 'q>f', 'l>f', 'f>i'], scenes: [
  { t: 'Collect when reading', steps: [
    { t: 'Tom posts', go: ['a>p'], msg: ['post 88'], say: 'One write, into the list of his own posts. Finished.' },
    { t: 'Ida opens', go: ['i>f'], msg: ['my feed'], say: 'Ida follows 200 people.' },
    { t: 'Ask all', go: ['f>p', 'f>q'], msg: ['newest?', 'newest?'], say: 'The service asks each of the 200 for the newest posts. The picture shows only two of them.' },
    { t: 'Merge', go: ['f>i'], msg: ['20 posts'], say: 'It merges 200 sorted lists and shows the newest 20. Always fresh, and much work for each opening.' }] },
  { t: 'Prepare when writing', steps: [
    { t: 'Tom posts', go: ['a>p', 'p>l'], msg: ['post 88', '88'], say: 'The number 88 is written into the list of <b>each</b> of his followers. Ida’s is one of them.' },
    { t: 'A star posts', go: ['c>q', 'q>f'], msg: ['post 89', '89 × 7.8 M'], bad: 1, say: 'Here the same way means 7.8 million writes for one photo.' },
    { t: 'Ida opens', go: ['i>f', 'f>l'], msg: ['my feed', '20 numbers'], say: 'One lookup in her own list. It is ready.' }, { t: 'Answer', go: ['f>i'], msg: ['20 posts'], say: 'The service loads the 20 posts by number and sends the page. No question to 200 people.' }] },
  { t: 'Both', steps: [
    { t: 'Tom posts', go: ['a>p', 'p>l'], msg: ['post 88', '88'], say: 'Normal people are prepared.' },
    { t: 'A star posts', go: ['c>q'], msg: ['post 89'], say: 'The star’s post stays in one place, a small list in memory that millions will read.' },
    { t: 'Ida opens', go: ['i>f', 'f>l', 'f>q'], msg: ['my feed', '', 'newest?'], say: 'The service reads her list and the few stars that she follows.' },
    { t: 'Merge', go: ['f>i'], msg: ['20 posts'], say: 'Two or eight sorted lists are merged quickly.' }] }] });

K.fig('s11_entry', { s: [['n', 'Entries per list', 50, 2000, 50, 800], ['u', 'People with a list (millions)', 1, 20, 1, 8]], pick: [['m', 'An entry contains', ['only numbers: post, author (16 bytes)', 'the whole post (2,000 bytes)'], 0]], draw(v, g) {
  const b = v.m ? 2000 : 16, one = v.n * b, all = one * v.u * 1e6; g.table(['', ''], [['One list', K.bytes(one)], ['All lists', K.bytes(all)], ['With a second copy', K.bytes(2 * all)], ['Memory servers with 64 GB for data', fmt(Math.ceil(2 * all / 64e9), 0)], ['Tom corrects a typing mistake (98 followers)', v.m ? '99 places to change' : '1 place'], ['Showing a page', v.m ? '1 lookup' : '1 lookup, then 20 posts by number from the cache']]);
  return [fmt(Math.ceil(2 * all / 64e9), 0) + (2 * all <= 64e9 ? ' memory server' : ' memory servers') + ' for the lists', v.m ? 'The text of one post now lies in the lists of all followers. Memory is one problem. Correcting, deleting and hiding it is the larger one.' : 'The list says which posts and in which order. What is in them is asked when the page is built.'];
} });

K.fig('s11_even', { h: 290, w: 620, label: 'For one pair of author and reader: prepare or collect?', s: [['p', 'The author posts … times per day', -2, 2, 0.1, -0.7, x => fmt(10 ** x, x < 0 ? 2 : 1)], ['r', 'The reader opens the feed … times per day', -2, 2, 0.1, 1, x => fmt(10 ** x, x < 0 ? 2 : 1)], ['q', 'One collecting costs as much as … writes', -1, 1, 0.1, 0, x => fmt(10 ** x, 1)], ['f', 'Followers of the author', 1, 7, 0.1, 2, x => K.big(Math.round(10 ** x))]], draw(v, g) {
  const p = 10 ** v.p, r = 10 ** v.r, q = 10 ** v.q, f = Math.round(10 ** v.f), N = ['0.01', '0.1', '1', '10', '100']; g.axes({ x: [0, 4], y: [0, 4], xt: [], yt: [], xl: 'author: posts per day', yl: 'reader: openings per day' }); const L = x => Math.max(0, Math.min(4, x - v.q)); g.area(() => 4, 0, 4, GREEN, 0.14); g.area(L, 0, 4, PURPLE, 0.3); g.path(Array.from({ length: 81 }, (_, i) => [i / 20, L(i / 20)]), MUTED, 2, '5 4'); N.forEach((t, i) => { g.px.text(g.X(i), 270, t, 'middle', false, 12); g.px.text(40, g.Y(i) + 4, t, 'end', false, 12); }); g.px.text(g.X(0.15), g.Y(3.6), 'prepare', 'start', true, 15); g.px.text(g.X(3.9), g.Y(0.2), 'collect', 'end', true, 15); g.dot(v.p + 2, v.r + 2, ORANGE, 7);
  const w = p, c = r * q; return [w < c ? 'Prepare: ' + fmt(c / w, c / w < 10 ? 1 : 0) + ' times less work' : 'Collect: ' + fmt(w / c, w / c < 10 ? 1 : 0) + ' times less work', 'Per day, all followers together: ' + K.big(f * p) + ' writes, against collecting for ' + K.big(f * r * q) + '. Move the followers: both numbers change, and the answer does not.'];
} });

const PL = { A: 7.78e6, a: 0.7, z: -2.7784, E: 4e9 }; K.above = T => { const k = Math.pow(PL.A / T, 1 / PL.a); return k < 1 ? [0, 0] : [k, PL.A * (Math.pow(k, 1 - PL.a) / (1 - PL.a) + PL.z)]; };
K.limit = T => { const [kT, eT] = K.above(T), [k5, e5] = K.above(1e5), busy = Math.max(0, e5 - (T >= 1e5 ? eT : e5)), norm = PL.E - Math.max(e5, eT); return { authors: kT, share: eT / PL.E, writes: 3 * busy + 0.2 * norm, lists: eT / PL.E * 200, longest: Math.min(T, PL.A) / 1e5 }; };
K.fig('s11_limit', { h: 230, w: 620, label: 'List writes per day, by the limit above which an author is collected', s: [['t', 'Above … followers: collect', 3.7, 7, 0.1, 7, x => K.big(Math.round(10 ** x))]], draw(v, g) {
  const T = 10 ** v.t, R = K.limit(T); g.axes({ pad: [54, 16, 24, 34], x: [3.7, 7], y: [0, 1300], xt: [], yt: [0, 400, 800, 1200], xl: 'limit (followers)', yl: 'million list writes per day' }); [[4, '10 K'], [5, '100 K'], [6, '1 M'], [7, '10 M']].forEach(([x, t]) => g.px.text(g.X(x), 212, t, 'middle', false, 12)); g.path(Array.from({ length: 67 }, (_, i) => { const x = 3.7 + i * 0.05; return [x, K.limit(10 ** x).writes / 1e6]; }), BLUE, 3); g.dot(v.t, R.writes / 1e6, ORANGE, 7);
  g.table(['', ''], [['Authors who are collected', fmt(R.authors, 0) + ' of 20 million'], ['List writes per day', fmt(R.writes / 1e6, 0) + ' million (' + fmt(R.writes / 86400, 0) + ' per second)'], ['Additional lists that a page must read', fmt(R.lists, 1)], ['Longest delivery of one post, at 100,000 writes/s', K.dur(R.longest * 1000)]]);
  return [R.authors < 1 ? 'Everybody is prepared. The longest delivery takes 78 s' : fmt(R.authors, 0) + ' authors make the difference', 'Model: 20 million people, 4 billion follows. The 503 authors with more than 100,000 followers post 3 times a day, the others once in 5 days.'];
} });

K.seq('s11_early', { label: 'The answer overtakes the post', w: 720, row: 38, actors: [['m', 'Star', 'client'], ['f', 'Delivery', 'queue'], ['n', 'Noor', 'client'], ['i', 'Ida’s list', 'cache']], scenes: [
  { t: 'What happens', steps: [
    { from: 'm', to: 'f', msg: '“Which hut is this?” (89)', say: '20:00:00. The star has 7.8 million followers. The delivery begins, and it will take 78 seconds.' }, { from: 'f', to: 'n', msg: '89', say: '20:00:03. Noor is among the first.' }, { from: 'n', to: 'f', msg: '“The Monte Rosa hut!” (90)', say: '20:00:20. She answers. Noor has 98 followers.' }, { from: 'f', to: 'i', msg: '90', bad: 1, say: '20:00:21. Her answer is delivered to Ida at once. Ida reads “The Monte Rosa hut!” and wonders what was asked.' }, { from: 'f', to: 'i', msg: '89', say: '20:01:10. Now the question arrives.' }] },
  { t: 'Three repairs', steps: [
    { at: 'i', msg: '90 says: answers 89', say: '<b>1.</b> The answer carries the number of its question. When the page is built, both are loaded and shown together. This needs no order of delivery at all.' }, { at: 'i', msg: 'sorted by time of writing', say: '<b>2.</b> The list is sorted by the number of the post, not by its arrival. When 89 comes late, it is put below 90, where it belongs.' }, { at: 'f', msg: 'first those who are online', say: '<b>3.</b> The delivery begins with the followers who have the app open. The other 7 million will not look before tomorrow.' }] }] });

K.sort('s11_gone', ['Checking when reading is enough', 'Something must be added to the list', 'Both'], [
  ['Tom deletes his post', 0, 'The number stays in the lists, the post is not found when the page is built. Cleaning up can wait.'],
  ['Ida stops following Tom', 0, 'His posts are still in her list. The check “does she follow him now?” drops them.'],
  ['Noor makes her account private', 0, 'For strangers, the check says no. No list must be touched.'],
  ['Ida begins to follow Oskar', 1, 'His older posts were never written into her list. No check can find what is not there. Copy his newest 20.'],
  ['Ida returns after 90 days', 1, 'She had no list any more. It is built by collecting once.'],
  ['Mia unblocks Tom, and he follows her again', 1, 'The block ended the follow. A new follow brings its older posts, as for Oskar.'],
  ['Ida changes from “Tom” to “Oskar” in one evening', 2, 'Tom’s entries are filtered out, Oskar’s must come in.'],
  ['The company must remove a post by law', 0, 'The check works within a second, everywhere. But then also delete: the text, the photo, the copies in caches.']]);

const binom = (n, p, k) => { let c = Math.pow(1 - p, n), s = 0; for (let i = 0; i < n; i++) { if (i >= k) s += c; c = c * (n - i) / (i + 1) * p / (1 - p); } if (n >= k) s += c; return s; };
K.atLeast = binom; K.need = (p, q, k = 20) => { let n = k; while (binom(n, p, k) < q) n++; return n; };
K.fig('s11_fill', { h: 230, w: 620, label: 'Is the page full?', s: [['p', 'Share of candidates that may be shown (percent)', 40, 98, 1, 80], ['n', 'Candidates fetched', 20, 80, 1, 25]], draw(v, g) {
  const p = v.p / 100, a = binom(v.n, p, 20), n99 = K.need(p, 0.99); g.axes({ pad: [54, 16, 24, 34], x: [20, 80], y: [0, 100], xt: [20, 40, 60, 80], yt: [0, 50, 100], xl: 'candidates fetched', yl: 'pages with 20 posts (percent)' }); g.path(Array.from({ length: 61 }, (_, i) => [20 + i, 100 * binom(20 + i, p, 20)]), BLUE, 3); g.line(n99, 0, n99, 99, GREEN, 2, '5 4'); g.dot(v.n, 100 * a, ORANGE, 7);
  return [fmt(100 * a, 1) + ' % of the pages are full with one fetch', 'On average ' + fmt(v.n * p, 1) + ' of ' + v.n + ' survive. For 99 % full pages you need ' + n99 + '. If the page is short, fetch again. Do not show 17 posts and do not say “the end”.'];
} });

const page0 = () => ({ list: Array.from({ length: 14 }, (_, i) => 114 - i), next: 115, shown: [], step: 0, cur: null, dup: 0, miss: 0 });
K.anim('s11_page', { h: 220, w: 660, label: 'Scrolling while new posts arrive', every: 900, s: [['a', 'New posts between two pages', 0, 4, 1, 2]], pick: [['m', 'Page two is asked as', ['“skip 5, give me 5”', '“5 posts older than the last one I have”'], 0]], start: page0, tick(s, v) {
  if (s.step >= 5) return; if (s.step % 2 === 0) { const L = s.list, from = v.m === 0 ? s.shown.length : s.cur == null ? 0 : L.findIndex(x => x < s.cur), take = L.slice(from, from + 5); s.last = take; s.dup += take.filter(x => s.shown.includes(x)).length; s.shown.push(...take); s.cur = take[take.length - 1]; } else for (let i = 0; i < v.a; i++) s.list.unshift(s.next++); s.step++; }, draw(v, g, s) {
  s = K.fresh(v, s, v.a + '/' + v.m, page0); const cell = (x, y, t, c, o) => { g.px.rect(x, y, 38, 28, c, '', o); g.px.text(x + 19, y + 19, String(t), 'middle', false, 12); }; g.px.text(8, 20, 'the list on the server, newest first', 'start', true, 12); s.list.slice(0, 15).forEach((t, i) => cell(8 + i * 43, 30, t, t > 114 ? GREEN : BLUE, s.last && s.last.includes(t) ? 0.55 : 0.18)); const seen = new Set(); g.px.text(8, 96, 'what Ida has seen', 'start', true, 12); s.shown.forEach((t, i) => { const d = seen.has(t); seen.add(t); cell(8 + (i % 5) * 43 + Math.floor(i / 5) * 222, 106, t, d ? ORANGE : BLUE, d ? 0.6 : 0.25); }); g.legend([['new', GREEN], ['seen twice', ORANGE]], 164, 8); g.px.text(8, 200, ['Press Run or One step', 'Page 1 is shown', v.a + ' new posts arrive', 'Page 2 is shown', v.a + ' more arrive', 'Page 3 is shown'][s.step], 'start', true, 13);
  return [s.dup + (s.dup === 1 ? ' post' : ' posts') + ' seen twice', v.m === 0 ? 'Every new post pushes the others down by one place. “Skip 5” then lands on posts that were already shown. If posts are deleted, it jumps over some.' : 'The last number is a fixed point in the list. What arrives above it does not matter. The new ones wait behind a small sign: “' + (s.next - 115) + ' new posts”.'];
} });

K.fig('s11_funnel', { h: 200, w: 640, label: 'From many candidates to one page', s: [['c', 'Candidates', 200, 5000, 100, 1500, x => fmt(x, 0)], ['l', 'Quick score, per post (µs)', 0, 20, 1, 5], ['k', 'Of these to the exact score', 20, 1500, 10, 150, x => fmt(x, 0)], ['h', 'Exact score, per post (µs)', 20, 1000, 20, 200], ['p', 'Pages per second', 100, 20000, 100, 6000, x => fmt(x, 0)]], draw(v, g) {
  const k = Math.min(v.k, v.c), t1 = v.c * v.l / 1000, t2 = k * v.h / 1000, all = v.c * v.h / 1000, S = [[v.c, 'collected', BLUE], [k, 'after the quick score', PURPLE], [Math.min(60, k), 'after the exact score', ORANGE], [20, 'shown', GREEN]]; S.forEach(([n, t, c], i) => { const w = Math.max(6, 380 * Math.sqrt(n / v.c)); g.px.rect(8, 8 + i * 46, w, 32, c, '', 0.45); g.px.text(16 + Math.max(w, 60), 29 + i * 46, fmt(n, 0) + ' ' + t, 'start', true, 13); }); g.table(['', 'Processor time per page', 'Busy cores at ' + fmt(v.p, 0) + ' pages/s'], [['Quick score for all', fmt(t1, 1) + ' ms', fmt(t1 * v.p / 1000, 0)], ['Exact score for ' + fmt(k, 0), fmt(t2, 1) + ' ms', fmt(t2 * v.p / 1000, 0)], ['Without the quick score', fmt(all, 0) + ' ms', fmt(all * v.p / 1000, 0)]]);
  return [fmt(t1 + t2, 1) + ' ms of computing per page in place of ' + fmt(all, 0) + ' ms', 'The bar widths show the square root of the numbers. The price of the funnel: a good post that the quick score throws away is lost. Measure how often this happens.'];
} });

const SC = [['Tom', 98], ['Tom', 95], ['Tom', 93], ['Noor', 90], ['Tom', 88], ['Mia', 80], ['Noor', 79], ['Oskar', 64], ['Mia', 60], ['Ida', 41]];
K.rules = (d, gap) => { const L = SC.map((x, i) => ({ a: x[0], s: x[1], i })), out = [], n = {}; while (L.length) { let b = -1, bv = -1, pass = 0; for (; pass < 2 && b < 0; pass++) L.forEach((x, i) => { const z = x.s * Math.pow(d, n[x.a] || 0); if ((pass || !out.slice(-gap || out.length).some(o => o.a === x.a)) && z > bv) { bv = z; b = i; } }); const x = L.splice(b, 1)[0]; n[x.a] = (n[x.a] || 0) + 1; out.push({ ...x, z: bv }); } return out; };
K.fig('s11_rules', { s: [['d', 'Each further post of the same author counts × …', 0.4, 1, 0.05, 1, x => fmt(x, 2)], ['g', 'Same author only after … others', 0, 3, 1, 0]], draw(v, g) {
  const O = K.rules(v.d, v.g); g.table(['Place', 'By points alone', 'With the rules', 'Points now'], O.slice(0, 7).map((o, i) => [i + 1, SC[i][0] + ' ' + SC[i][1], (o.a === SC[i][0] && o.s === SC[i][1] ? '' : '<b>') + o.a + ' ' + o.s + (o.a === SC[i][0] && o.s === SC[i][1] ? '' : '</b>'), fmt(o.z, 0)])); const u = L => new Set(L).size, s5 = O.slice(0, 5).reduce((t, o) => t + o.s, 0), m = SC.slice(0, 5).reduce((t, o) => t + o[1], 0);
  return [u(O.slice(0, 5).map(o => o.a)) + ' different people in the first five places (before: 2)', 'Sum of the original points in the first five: ' + s5 + ' of ' + m + '. This is the price of variety, as the model counts it. The model scores each post alone and does not know that four in a row are boring.'];
} });

K.rerank = (noise, m, runs = 200, seed = 5) => { let dup = 0, miss = 0; for (let q = 0; q < runs; q++) { const r = rng(seed * 1000 + q), N = 400, g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), base = Array.from({ length: N }, g), order = () => base.map((s, i) => [s + noise * g(), i]).sort((a, b) => b[0] - a[0]).map(x => x[1]), seen = new Set(); let first = null; for (let p = 0; p < 5; p++) { const o = m === 2 && first ? first : order(); if (!first) first = o; const take = m === 1 ? o.filter(x => !seen.has(x)).slice(0, 20) : o.slice(p * 20, p * 20 + 20); take.forEach(x => { if (seen.has(x)) dup++; seen.add(x); }); } const best = base.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 50); miss += best.filter(x => !seen.has(x[1])).length; } return [dup / runs, miss / runs]; };
K.fig('s11_rerank', { s: [['z', 'How much the points change between two pages', 0, 0.5, 0.05, 0.1, x => fmt(x, 2)]], draw(v, g) {
  const R = [0, 1, 2].map(m => K.rerank(v.z, m, 40)); g.table(['Five pages of 20, from 400 posts', 'Shown twice', 'Of the best 50 never shown'], ['Compute anew, “skip 20, 40, …”', 'Compute anew, leave out what was shown', 'Compute once, keep the list'].map((t, i) => [t, fmt(R[i][0], 1), fmt(R[i][1], 1)])); return [fmt(R[0][0], 0) + ' of 100 posts are repetitions if you only skip', 'Average of 40 simulated readers. The points of the posts have a spread of 1. With “keep the list” the last column is not always 0: the points of the first moment are not perfect either.'];
} });

K.order('s11_move', ['Every new post of the author also goes into his own hot list', 'Fill this list with his newest 100 posts from the table', 'All readers merge the hot list and drop doubles by number', 'Compare for a day: do both ways give the same posts?', 'Stop writing his new posts into the followers’ lists', 'The old entries disappear by themselves as the lists move on']);

K.decide('s11_feedway', { start: 'size', at: {
  size: { q: 'Can one database answer “newest 20 of my 200 people” in time, also in the evening?', o: [['Yes', 'pull'], ['No, or not for long', 'act']] },
  act: { q: 'Do people open the feed much more often than the average author posts?', o: [['Yes, by far', 'star'], ['No: many posts, few openings', 'agg']] },
  star: { q: 'Are there authors with hundreds of thousands of followers?', o: [['Yes', 'hyb'], ['No', 'push']] },
  agg: { q: 'Can the newest posts of all authors be kept in memory?', o: [['Yes', 'leaf'], ['No', 'hyb']] },
  pull: { a: 'Collect when reading, one query', why: 'An index (author, time ↓) and a cache for the finished page. No lists, no delivery, nothing to repair. Write down the number at which you will change it.' }, push: { a: 'Prepare when writing', why: 'For everybody who was here in the last 30 days. Lists of numbers, checks when reading.' },
  hyb: { a: 'Prepare, and collect the few large ones', why: 'The limit is a setting, not a law. Choose it from the longest delivery that you accept.' }, leaf: { a: 'Collect from memory servers', why: 'Every server holds the newest posts of a part of the authors, and one page asks all of them. LinkedIn and Facebook have described such systems. Good when the order is computed freshly each time anyway.' } } });
//END-U7
}
