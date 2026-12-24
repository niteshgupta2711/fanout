{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
/* ---------- six recipes, used by all figures ---------- */
const DOCS = ['', 'tomato soup with fresh tomato and basil', 'quick tomato salad', 'hot chicken soup with rice', 'pasta with basil and tomato', 'fresh fruit salad with honey', 'chicken curry with coconut rice'];
const words = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []);
const POST = {}, LEN = DOCS.map(d => words(d).length), IDS = [1, 2, 3, 4, 5, 6];
IDS.forEach(d => words(DOCS[d]).forEach((w, p) => { ((POST[w] = POST[w] || {})[d] = POST[w][d] || []).push(p); }));
const df = t => Object.keys(POST[t] || {}).length, idf = t => Math.log(1 + (6 - df(t) + 0.5) / (df(t) + 0.5));
const tf = (t, d) => ((POST[t] || {})[d] || []).length;
const bm = (t, d, k1 = 1.2, b = 0.75) => idf(t) * tf(t, d) * (k1 + 1) / (tf(t, d) + k1 * (1 - b + b * LEN[d] / 5));
K.s09 = { DOCS, POST, LEN, IDS, words, df, idf, tf, bm };

/* ================= Unit 1 ================= */
K.fig('s09_scan', { s: [['n', 'Recipes (millions)', 1, 200, 1, 40], ['kb', 'Text per recipe (KB)', 0.2, 5, 0.1, 1.2], ['q', 'Searches per second', 1, 1000, 1, 300]],
  draw(v, g) {
    const gb = v.n * v.kb, sec = gb / 4, srv = Math.ceil(sec * v.q - 1e-9);
    g.table(['', 'Value'], [['Text to read for one search', fmt(gb, 1) + ' GB'], ['Time at 4 GB per second', sec < 1 ? fmt(sec * 1000, 0) + ' ms' : fmt(sec, 1) + ' s'], ['Servers needed to keep up', K.big(srv)]]);
    return [sec < 0.2 && srv < 20 ? 'Reading everything still works' : 'Reading everything is too slow', 'The model: each server reads text from memory at 4 GB per second and works on one search at a time. Doubling the recipes doubles both numbers. For ' + K.big(v.n * 1e6) + ' recipes somebody waits ' + fmt(sec, 1) + ' s, although almost all of the text that was read has nothing to do with the question.'];
  } });

K.trace('s09_build', { code: `
index = {}
for doc, text in recipes:
    words = text.split()
    for place, word in enumerate(words):
        index[word][doc].append(place)`, steps: [
  { line: 1, vars: { index: 'empty' }, say: 'We start with no lists at all. (The code is simplified: a missing list is created when it is first used.)' },
  { line: [2, 3], vars: { doc: '1', words: 'tomato, soup, with, fresh, tomato, and, basil' }, say: 'Recipe 1 has seven words. Their places are counted from 0.' },
  { line: 5, vars: { place: '0', word: 'tomato', index: 'tomato → 1 at [0]' }, say: 'The word “tomato” gets a list. The list says: recipe 1, place 0.' },
  { line: 5, vars: { place: '1', word: 'soup', index: 'tomato → 1 at [0]<br>soup → 1 at [1]' }, say: 'A new word, a new list.' },
  { line: 5, vars: { place: '4', word: 'tomato', index: 'tomato → 1 at [0, 4]<br>soup → 1 at [1]<br>with → 1 at [2]<br>fresh → 1 at [3]' }, say: '“tomato” appears again. The recipe is not entered twice. It only gets a second place.' },
  { line: [2, 3], vars: { doc: '2', words: 'quick, tomato, salad' }, say: 'Now recipe 2.' },
  { line: 5, vars: { place: '1', word: 'tomato', index: 'tomato → 1 at [0, 4], 2 at [1]<br>soup → 1 at [1]<br>quick → 2 at [0]<br>…' }, say: 'The list of “tomato” grows at its end. Recipes arrive in the order of their numbers, so every list is sorted without any sorting.' },
  { line: 5, vars: { doc: '6', index: 'tomato → 1, 2, 4<br>soup → 1, 3<br>basil → 1, 4<br>with → 1, 3, 4, 5, 6<br>…' }, say: 'After recipe 6. (Places are left out here.) To find all recipes with “soup” we read two numbers and no recipe text at all.' }] });

const PICK = ['tomato', 'soup', 'basil', 'with', 'fresh', 'salad', 'chicken', 'rice', 'pizza'];
K.fig('s09_lists', { h: 200, w: 620, label: 'Two lists of recipe numbers and their combination', pick: [['a', 'First word', PICK, 0], ['o', 'Combine with', ['AND (both)', 'OR (at least one)', 'NOT (first without second)'], 0], ['b', 'Second word', PICK, 1]],
  draw(v, g) {
    const A = PICK[v.a], B = PICK[v.b], has = (t, d) => tf(t, d) > 0;
    const rule = d => (v.o === 0 ? has(A, d) && has(B, d) : v.o === 1 ? has(A, d) || has(B, d) : has(A, d) && !has(B, d));
    const row = (y, name, f, c) => { g.px.text(118, y + 25, name, 'end', true); IDS.forEach((d, i) => { const on = f(d); g.px.rect(138 + i * 76, y, 62, 38, on ? c : SOFT, '', on ? 0.42 : 0.25); g.px.text(169 + i * 76, y + 25, on ? String(d) : '·', 'middle', on, 15); }); };
    row(14, A, d => has(A, d), BLUE); row(66, B, d => has(B, d), PURPLE); g.px.line(20, 118, 600, 118, SOFT, 1.5); row(132, 'answer', rule, GREEN);
    const res = IDS.filter(rule);
    return [res.length ? 'Recipe' + (res.length > 1 ? 's ' : ' ') + res.join(', ') : 'No recipe', res.length ? res.map(d => d + ': ' + DOCS[d]).join('<br>') : (v.o === 0 ? 'No recipe is in both lists.' : 'The first list has nothing to offer.') + (A === 'pizza' || B === 'pizza' ? ' “pizza” is in no recipe, so its list is empty.' : '')];
  } });

const LA = [2, 5, 9, 14, 20, 31, 44], LB = [5, 7, 9, 22, 31, 40, 52];
K.anim('s09_merge', { h: 210, w: 620, label: 'Two fingers walk along two sorted lists', every: 800, pick: [['o', 'Wanted', ['AND (both)', 'OR (at least one)'], 0]],
  start: () => ({ i: 0, j: 0, out: [], n: 0, say: 'Both fingers stand on the first number.' }),
  tick(s, v) {
    const a = LA[s.i], b = LB[s.j], and = v.o === 0;
    if (and ? a == null || b == null : a == null && b == null) return;
    if (a != null && b != null) s.n++;
    if (a === b) { s.out.push(a); s.i++; s.j++; s.say = a + ' is in both lists: write it down, move both fingers.'; }
    else if (b == null || (a != null && a < b)) { if (!and) s.out.push(a); s.i++; s.say = and ? a + ' is smaller than ' + b + '. The second list has already passed ' + a + ', so it cannot contain it. Move the first finger.' : a + (b == null ? ' is what is left of the first list: write it down.' : ' is smaller: write it down and move the first finger.'); }
    else { if (!and) s.out.push(b); s.j++; s.say = and ? b + ' is smaller than ' + a + '. Move the second finger.' : b + (a == null ? ' is what is left of the second list: write it down.' : ' is smaller: write it down and move the second finger.'); }
  },
  draw(v, g, s) {
    const row = (y, L, p, c, n) => { g.px.text(64, y + 24, n, 'end', true); L.forEach((x, i) => { g.px.rect(80 + i * 74, y, 60, 36, i === p ? c : SOFT, '', i === p ? 0.5 : i < p ? 0.18 : 0.45); g.px.text(110 + i * 74, y + 24, String(x), 'middle', i >= p, 15); }); if (p >= L.length) g.px.text(606, y + 24, 'end', 'end'); };
    row(12, LA, s.i, BLUE, 'list A'); row(66, LB, s.j, PURPLE, 'list B');
    g.px.line(20, 122, 600, 122, SOFT, 1.5); g.px.text(64, 162, 'answer', 'end', true);
    s.out.forEach((x, i) => { g.px.rect(80 + i * 46, 140, 40, 34, GREEN, '', 0.42); g.px.text(100 + i * 46, 162, String(x), 'middle', true, 14); });
    const done = v.o === 0 ? s.i >= LA.length || s.j >= LB.length : s.i >= LA.length && s.j >= LB.length;
    return [s.n + ' comparison' + (s.n === 1 ? '' : 's') + (done ? ', finished' : ''), s.say + (done ? ' No finger ever went back.' : '')];
  } });

const STAGES = ['words as they are', '+ small letters', '+ accents removed', '+ word stems'], TXT = 'Crème brûlée with fresh Tomatoes', ASK = ['tomato', 'Tomatoes', 'creme brulee', 'FRESH', 'crème'];
const stem = w => w.replace(/oes$/, 'o').replace(/([^s])s$/, '$1'), cut = (s, k) => (s.match(/[\p{L}\p{N}]+/gu) || []).map(w => { if (k > 0) w = w.toLowerCase(); if (k > 1) w = w.normalize('NFD').replace(/\p{M}/gu, ''); return k > 2 ? stem(w) : w; });
K.fig('s09_analyze', { pick: [['d', 'Recipe text is processed with', STAGES, 0], ['q', 'The query is processed with', STAGES, 0], ['a', 'Somebody types', ASK, 0]],
  draw(v, g) {
    const D = cut(TXT, v.d), Q = cut(ASK[v.a], v.q), hit = Q.map(w => D.includes(w)), all = hit.every(Boolean);
    g.table(['', 'Input', 'Terms'], [['Recipe (stored)', TXT, D.map(w => '<code>' + w + '</code>').join(' ')], ['Query (looked up)', ASK[v.a], Q.map((w, i) => '<code>' + w + '</code> ' + (hit[i] ? '✓' : '✗')).join(' ')]]);
    return [all ? 'Found' : 'Not found', v.d === v.q ? (all ? 'Both sides went through the same steps, so equal words became equal terms.' : 'Both sides use the same steps, but these steps still see two different words here. Add a step on both sides.') : (all ? 'It works for this word, by luck: the two sides follow different rules. Try the other words.' : 'The two sides follow different rules. The recipe contains the word, the person can read it, and the lookup still fails.')];
  } });

const PHR = [['fresh', 'tomato'], ['tomato', 'fresh'], ['tomato', 'basil'], ['soup', 'tomato']];
K.fig('s09_phrase', { h: 150, w: 660, label: 'Places of the words of recipe 1', pick: [['p', 'Words in this order', PHR.map(p => '“' + p.join(' ') + '”'), 0]], s: [['s', 'Words allowed in between', 0, 4, 1, 0]],
  draw(v, g) {
    const W = words(DOCS[1]), [a, b] = PHR[v.p], pa = POST[a][1], pb = POST[b][1]; let best = null;
    pa.forEach(i => pb.forEach(j => { if (j > i && (best == null || j - i < best[1] - best[0])) best = [i, j]; }));
    const ok = best && best[1] - best[0] - 1 <= v.s;
    W.forEach((w, i) => { const on = ok && (i === best[0] || i === best[1]), one = w === a || w === b; g.px.rect(8 + i * 93, 40, 86, 44, on ? GREEN : one ? BLUE : SOFT, '', on ? 0.45 : one ? 0.4 : 0.3); g.px.text(51 + i * 93, 67, w, 'middle', one, 14); g.px.text(51 + i * 93, 106, 'place ' + i, 'middle', false, 12); });
    return [ok ? 'Match' : 'No match', '“' + a + '” stands at ' + pa.join(' and ') + ', “' + b + '” at ' + pb.join(' and ') + '. ' + (best ? 'The closest pair in the right order is ' + best[0] + ' and ' + best[1] + ', with ' + (best[1] - best[0] - 1) + ' word' + (best[1] - best[0] === 2 ? '' : 's') + ' in between.' : 'There is no pair in this order.')];
  } });

const TQ = ['tomato soup', 'hot tomato soup with basil', 'chicken salad', 'chicken soup with rice'];
K.fig('s09_tiers', { pick: [['q', 'Query', TQ, 0], ['r', 'Rule', ['all words only', 'all words, then any word', 'one group per number of words'], 1]],
  draw(v, g) {
    const T = [...new Set(words(TQ[v.q]))], n = d => T.filter(t => tf(t, d)).length, L = IDS.map(d => [d, n(d)]).filter(x => x[1] && (v.r > 0 || x[1] === T.length)).sort((a, b) => (v.r === 1 ? (b[1] === T.length) - (a[1] === T.length) : b[1] - a[1]) || a[0] - b[0]);
    g.table(['Place', 'Recipe', 'Words found', 'Group'], L.map(([d, c], i) => [i + 1, d + ': ' + DOCS[d], c + ' of ' + T.length, c === T.length ? 'complete' : v.r === 1 ? 'partial' : c + ' word' + (c > 1 ? 's' : '')]));
    const full = L.filter(x => x[1] === T.length).length;
    return [full + ' complete, ' + (L.length - full) + ' partial', v.r === 0 ? (full ? 'Only complete matches are shown.' : 'Nothing is complete, so the page is empty. Is that right for a person who is only browsing?') : v.r === 1 ? 'Complete matches first. Behind them all partial ones, ordered only by their number: a recipe with one common word may stand above one with four of five.' : 'More groups give a finer order. Each recipe appears once, in the best group it reaches.'];
  } });

K.sort('s09_need', ['must match, no score', 'must match, gives score', 'may match, adds score'], [
  ['Only recipes this account may see', 0, 'A condition with a yes or no. It never makes a recipe “better”.'],
  ['The person ticked “vegetarian”', 0, 'An explicit filter. A meat recipe with a high score is still wrong.'],
  ['The word “lentil” in an “all words” search', 1, 'It decides who is in, and how often it appears says something about the order.'],
  ['Prefer recipes with a photo', 2, 'A wish. Recipes without a photo stay in the list.'],
  ['Preparation time under 30 minutes, chosen from a menu', 0, 'The person asked for a limit. There is no “almost”.'],
  ['The words also stand side by side', 2, 'A good sign, but recipes with the words apart should not disappear.'],
  ['The query word also appears in the title', 2, 'It raises the score. A match in the text only is still a match.'],
  ['The text in quotation marks: “sour cream”', 1, 'The person demands the phrase. Matches can still be ranked among themselves.']]);

const RX = [['/basil/', 'bas AND asi AND sil', t => ['bas', 'asi', 'sil'].every(x => t.includes(x)), /basil/], ['/fresh (tomato|fruit)/', 'fre AND res AND esh AND ((tom AND oma AND mat AND ato) OR (fru AND rui AND uit))', t => ['fre', 'res', 'esh'].every(x => t.includes(x)) && (['tom', 'oma', 'mat', 'ato'].every(x => t.includes(x)) || ['fru', 'rui', 'uit'].every(x => t.includes(x))), /fresh (tomato|fruit)/], ['/tomato.*rice/', 'tom AND oma AND mat AND ato AND ric AND ice', t => ['tom', 'oma', 'mat', 'ato', 'ric', 'ice'].every(x => t.includes(x)), /tomato.*rice/], ['/with.*with/', 'wit AND ith', t => t.includes('wit') && t.includes('ith'), /with.*with/], ['/s.up/', 'nothing: no three known letters in a row', () => true, /s.up/], ['/s[ao][lu]/', 'sal OR sau OR sol OR sou', t => ['sal', 'sau', 'sol', 'sou'].some(x => t.includes(x)), /s[ao][lu]/]];
K.fig('s09_regex', { pick: [['p', 'Pattern', RX.map(r => r[0]), 1]], draw(v, g) {
  const [, need, f, re] = RX[v.p], c = IDS.filter(d => f(DOCS[d])), m = c.filter(d => re.test(DOCS[d]));
  g.table(['Step', 'Result'], [['1. Pieces that every match must contain', need], ['2. Candidates from the lists', c.length === 6 ? 'all six recipes' : c.length ? 'recipes ' + c.join(', ') : 'none'], ['3. Text really read and tested', c.length + ' of 6'], ['4. Real matches', m.length ? 'recipes ' + m.join(', ') : 'none']]);
  return [c.length === 6 ? 'The index does not help' : c.length - m.length ? (c.length - m.length) + ' candidate' + (c.length - m.length > 1 ? 's' : '') + ' read in vain' : 'Only real matches were read', c.length === 6 ? 'Without three known letters in a row there is nothing to look up. Everything must be read.' : 'The pieces are necessary, not sufficient. So the pattern itself must still run on every candidate.'];
} });
//END-U1

/* ================= Unit 2 ================= */
const vb = n => (n < 128 ? 1 : n < 16384 ? 2 : n < 2097152 ? 3 : n < 268435456 ? 4 : 5), bitsOf = n => (n < 1 ? 0 : Math.floor(Math.log2(n)) + 1);
K.fig('s09_size', { s: [['n', 'Documents (millions)', 1, 400, 1, 40], ['w', 'Words per document', 20, 1000, 10, 200], ['u', 'Different words, percent of all', 30, 100, 5, 60]], pick: [['c', 'Stored as', ['plain numbers', 'compressed (typical bits)'], 0], ['p', 'Places of the words', ['stored', 'left out'], 0]],
  draw(v, g) {
    const tok = v.n * 1e6 * v.w, post = tok * v.u / 100, a = v.c ? [10, 3, 9] : [32, 8, 16], num = post * a[0] / 8, fr = post * a[1] / 8, pl = v.p ? 0 : tok * a[2] / 8, text = tok * 6;
    g.table(['Part', 'Entries', 'Bits each', 'Size'], [['Document numbers', K.big(post), a[0], K.bytes(num)], ['Term frequencies', K.big(post), a[1], K.bytes(fr)], ['Places', v.p ? '–' : K.big(tok), v.p ? '–' : a[2], K.bytes(pl)]]);
    const all = num + fr + pl; return [K.bytes(all) + ' of lists', 'The text itself has about ' + K.bytes(text) + ' (6 bytes per word). So the lists are ' + fmt(all / text * 100, 0) + ' percent of the text. The bits per entry are assumptions. They depend on the collection.'];
  } });

K.fig('s09_gaps', { s: [['e', 'The word is in 1 of … documents', 1, 12, 1, 5, x => K.big(Math.round(Math.pow(2, x)))]], draw(v, g) {
  const N = Math.pow(2, v.e); let at = 0; const rows = [];
  for (let i = 0; i < 8; i++) { const u = (K.hash('g' + i, 7) % 9973 + 1) / 9974, gap = Math.max(1, Math.round(-Math.log(u) * N)); at += gap; rows.push([at.toLocaleString('en-US'), gap.toLocaleString('en-US'), 4, vb(gap)]); }
  g.table(['Document', 'Gap to the one before', 'Bytes plain', 'Bytes for the gap'], rows);
  const s = rows.reduce((a, r) => a + r[3], 0); return [s + ' bytes instead of 32', 'The document numbers grow without end, but the gaps stay near ' + K.big(Math.round(N)) + '. Frequent words have long lists and small gaps, so compression works best exactly where the lists are long.'];
} });

const GAPS = [3, 1, 6, 2, 4, 1, 7, 5, 2, 3, 1, 6, 4, 2, 5, 3];
K.fig('s09_pack', { h: 190, w: 620, label: 'A block of 16 gaps and the bits that each one gets', s: [['o', 'Gap number 9', 0, 12, 1, 8, x => String(x < 1 ? 2 : Math.round(Math.pow(2, x)))]],
  draw(v, g) {
    const G = GAPS.slice(); G[8] = v.o < 1 ? 2 : Math.round(Math.pow(2, v.o));
    const w = Math.max(...G.map(bitsOf)), w0 = Math.max(...G.filter((x, i) => i !== 8).map(bitsOf)), forB = 16 * w, big = bitsOf(G[8]) > w0, pf = big ? 16 * w0 + 8 + (bitsOf(G[8]) - w0) : forB, y = b => 150 - b * 9;
    G.forEach((x, i) => { g.px.rect(16 + i * 37, y(w), 32, w * 9, SOFT, '', 0.35); g.px.rect(16 + i * 37, y(bitsOf(x)), 32, bitsOf(x) * 9, i === 8 && big ? ORANGE : BLUE, '', 0.75); g.px.text(32 + i * 37, 170, String(x), 'middle', false, 12); });
    g.px.text(610, 186, 'the 16 gaps', 'end', false, 11);
    return ['One width: ' + forB + ' bits. With a patch: ' + pf + ' bits', big ? 'The largest gap needs ' + w + ' bits, so all 16 get ' + w + ' bits, and the pale area is wasted. The patched form gives everybody ' + w0 + ' bits and stores the place (8 bits) and the missing ' + (bitsOf(G[8]) - w0) + ' high bits of the large gap separately.' : 'No gap stands out. One width of ' + w + ' bits fits all.'];
  } });

const GL = (() => { const o = []; let a = 1; for (let i = 0; i < 48; i++) { a += 1 + K.hash('L' + i, 3) % 9; o.push(a); } return o; })(), WANT = [GL[2], GL[21], GL[24] + 1, GL[44]];
const GSTEPS = (() => { const out = []; let at = 0; WANT.forEach((w, k) => { let jump = 1; out.push({ k, at, lo: at, hi: at, say: 'We need ' + w + '. The finger stands at the grey line.' }); while (at + jump < 48 && GL[at + jump] < w) { out.push({ k, at, lo: at + jump, hi: at + jump, c: 1, say: 'Jump ' + jump + ': ' + GL[at + jump] + ' is smaller than ' + w + '. Double the jump.' }); jump *= 2; } const top = Math.min(at + jump, 47); out.push({ k, at, lo: top, hi: top, c: 1, say: 'Jump ' + jump + (at + jump > 47 ? ' (cut at the end of the list)' : '') + ': ' + GL[top] + ' is not smaller. The target lies in the last jump.' }); let lo = at + (jump >> 1), hi = top; while (lo < hi) { const m = (lo + hi) >> 1; out.push({ k, at, lo, hi, m, c: 1, say: 'Halve the marked part: ' + GL[m] + (GL[m] < w ? ' is too small.' : ' is large enough.') }); if (GL[m] < w) lo = m + 1; else hi = m; } at = lo; out.push({ k, at, lo, hi: lo, done: 1, say: GL[lo] === w ? w + ' found. Write it down.' : 'The first number that is not smaller is ' + GL[lo] + '. So ' + w + ' is not in the long list.' }); }); return out; })();
K.anim('s09_gallop', { h: 150, w: 660, label: 'Galloping through a long list', every: 1100, start: () => ({ i: 0 }), tick(s) { if (s.i < GSTEPS.length - 1) s.i++; },
  draw(v, g, s) {
    const S0 = GSTEPS[s.i], x = i => 14 + i * 13.2;
    GL.forEach((n, i) => g.px.rect(x(i), 60, 11.5, 30, i >= S0.lo && i <= S0.hi ? (S0.done ? GREEN : ORANGE) : i < S0.at ? SOFT : BLUE, String(n), i >= S0.lo && i <= S0.hi ? 0.9 : i < S0.at ? 0.4 : 0.35));
    g.px.line(x(S0.at) - 1, 50, x(S0.at) - 1, 100, MUTED, 2.5); if (S0.m != null) g.px.text(x(S0.m) + 6, 50, String(GL[S0.m]), 'middle', true); else g.px.text(x(S0.lo) + 6, 50, String(GL[S0.lo]), 'middle', true);
    g.px.text(14, 22, 'short list: ' + WANT.map((w, i) => (i === S0.k ? '[' + w + ']' : w)).join('   '), 'start', true); g.px.text(14, 126, 'long list: 48 numbers, from ' + GL[0] + ' to ' + GL[47], 'start');
    const c = GSTEPS.slice(0, s.i + 1).filter(q => q.c).length; return [c + ' number' + (c === 1 ? '' : 's') + ' of the long list looked at', S0.say + (s.i === GSTEPS.length - 1 ? ' Finished: ' + c + ' looks instead of walking over ' + (GSTEPS[s.i].lo + 1) + ' numbers.' : '')];
  } });

const EF = [3, 9, 10, 18, 25, 33, 40, 61];
K.fig('s09_ef', { h: 212, w: 640, label: 'Elias-Fano code of eight numbers', s: [['i', 'Read number', 1, 8, 1, 5]], draw(v, g) {
  const i = v.i - 1, hi = EF.map(x => x >> 3), bits = []; for (let b = 0; b < 8; b++) { hi.filter(h => h === b).forEach(() => bits.push(1)); bits.push(0); }
  const ones = bits.map((b, k) => (b ? k : -1)).filter(k => k >= 0), pos = ones[i];
  g.px.text(10, 22, 'numbers', 'start', true); EF.forEach((x, k) => { g.px.rect(110 + k * 62, 6, 54, 26, k === i ? GREEN : SOFT, '', 0.45); g.px.text(137 + k * 62, 24, String(x), 'middle', k === i); });
  g.px.text(10, 70, 'low 3 bits', 'start', true); EF.forEach((x, k) => { g.px.rect(110 + k * 62, 54, 54, 26, k === i ? PURPLE : SOFT, '', 0.4); g.px.text(137 + k * 62, 72, (x & 7).toString(2).padStart(3, '0'), 'middle', k === i); });
  g.px.text(10, 122, 'high part', 'start', true); bits.forEach((b, k) => { g.px.rect(110 + k * 31, 106, 27, 26, k === pos ? ORANGE : b ? BLUE : SOFT, '', b ? 0.45 : 0.25); g.px.text(123 + k * 31, 124, String(b), 'middle', k === pos); g.px.text(123 + k * 31, 148, String(k), 'middle', false, 10); });
  g.px.text(10, 184, 'Each 0 closes one group of 8 numbers (0–7, 8–15, 16–23, …).', 'start'); g.px.text(10, 204, 'Each 1 is one number in the group.', 'start');
  return [EF[i] + ' = 8 × ' + hi[i] + ' + ' + (EF[i] & 7), 'The 1 for number ' + v.i + ' stands at place ' + pos + '. Before it there are ' + i + ' ones, so the zeros before it are ' + pos + ' − ' + i + ' = ' + hi[i] + ': group ' + hi[i] + '. The low bits ' + (EF[i] & 7).toString(2).padStart(3, '0') + ' give ' + (EF[i] & 7) + '. Together 24 + 16 = 40 bits for 8 numbers.'];
} });

K.fig('s09_roaring', { h: 190, w: 620, label: 'Size of three containers', s: [['n', 'Documents in this block of 65,536', 0, 16, 0.25, 11, x => K.big(Math.min(65536, Math.round(Math.pow(2, x))), 1)], ['r', 'They come in runs of about', 0, 10, 1, 0, x => String(Math.pow(2, x))]],
  draw(v, g) {
    const n = Math.min(65536, Math.round(Math.pow(2, v.n))), runs = Math.max(1, Math.ceil(n / Math.pow(2, v.r))), C = [['list of 2-byte numbers', 2 * n, BLUE], ['bitmap, one bit each', 8192, PURPLE], ['runs, start + length', 2 + 4 * runs, ORANGE]], m = Math.min(...C.map(c => c[1])), W = b => Math.max(2, Math.min(330, b / 16384 * 330));
    C.forEach(([t, b, c], i) => { g.px.text(190, 40 + i * 52, t, 'end', b === m); g.px.rect(200, 22 + i * 52, W(b), 28, c, '', b === m ? 0.9 : 0.35); g.px.text(208 + W(b), 41 + i * 52, K.bytes(b) + (b === m ? '  ← smallest' : ''), 'start', b === m); });
    g.px.line(200 + 165, 14, 200 + 165, 172, MUTED, 1, '4 4'); g.px.text(365, 186, '8,192 bytes', 'middle', false, 11);
    return [K.bytes(m) + ' for ' + K.big(n) + ' documents', 'The list costs 2 bytes per document, the bitmap always 8,192 bytes. They meet at 8,192 / 2 = 4,096 documents. Runs win when documents with the same property stand together.'];
  } });

const FN = { q0: [36, 96], q1: [122, 96], q2: [212, 46], q3: [302, 46], q4: [404, 24], q5: [212, 150], q6: [302, 150], q7: [404, 150], end: [540, 84] };
const FE = [['q0', 'q1', 's', 10], ['q1', 'q2', 'a', 0], ['q2', 'q3', 'l', 0], ['q3', 'q4', 'a', 0], ['q4', 'end', 'd', 0], ['q3', 'end', 't', 15], ['q1', 'q5', 'o', 30], ['q5', 'q6', 'u', 0], ['q6', 'q7', 'p', 0], ['q7', 'end', 's', 12]];
const FW = { salad: [0, 1, 2, 3, 4], salt: [0, 1, 2, 5], soup: [0, 6, 7, 8], soups: [0, 6, 7, 8, 9], sour: [0, 6, 7] }, FK = Object.keys(FW);
K.fig('s09_fst', { h: 190, w: 600, label: 'A finite-state transducer for four words', pick: [['w', 'Look up', FK, 1]], draw(v, g) {
  const w = FK[v.w], P = FW[w]; let sum = 0; const add = [];
  FE.forEach(([a, b, c, o], i) => { const [x1, y1] = FN[a], [x2, y2] = FN[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, on = P.includes(i); g.px.arrow(x1 + ux * 17, y1 + uy * 17, x2 - ux * 18, y2 - uy * 18, on ? ORANGE : MUTED, on ? 3 : 1.3); g.px.text((x1 + x2) / 2 + (uy > 0.2 ? 12 : uy < -0.2 ? -4 : 0), (y1 + y2) / 2 - 8, c + (o ? ' / +' + o : ''), 'middle', on); if (on && o) { sum += o; add.push(o); } });
  Object.entries(FN).forEach(([k, [x, y]]) => { const fin = k === 'end' || k === 'q7'; g.px.dot(x, y, 14, fin ? GREEN : BLUE); if (fin) g.px.text(x + (k === 'end' ? 6 : 0), y + (k === 'end' ? 46 : 30), 'a word may end here', 'middle', false, 11); });
  return w === 'sour' ? ['“sour” is not in the dictionary', 'After s, o, u the machine has no arrow for r. The answer comes after four letters, and no list was opened.'] : ['“' + w + '” → address ' + sum, 'Follow the letters and add the numbers on the way: ' + (add.length > 1 ? add.join(' + ') + ' = ' + sum : 'only ' + sum) + '. The beginning “s” and the last state are stored once and used by several words.'];
} });

K.anim('s09_segments', { h: 220, w: 620, label: 'Segments of an index', every: 700, s: [['r', 'Seconds between two refreshes', 1, 8, 1, 3], ['d', 'Deletes per second', 0, 12, 1, 3]],
  start: () => ({ t: 0, buf: 0, seg: [], id: 0, note: 'New documents are collected in memory.' }),
  tick(s, v) {
    s.t++; s.buf += 10; s.note = '10 new documents went into memory.';
    for (let i = 0; i < v.d; i++) { const all = s.seg.reduce((a, x) => a + x.n - x.dead, 0); if (!all) break; let k = K.hash('d' + s.t + '/' + i) % all; for (const x of s.seg) { const l = x.n - x.dead; if (k < l) { x.dead++; break; } k -= l; } }
    if (s.t % v.r === 0) { s.seg.push({ n: s.buf, dead: 0 }); s.buf = 0; s.note = 'Refresh: the memory became a new small segment. Its documents can be found now.'; }
    else { const tier = x => Math.floor(Math.log(Math.max(1, (x.n) / 10)) / Math.log(4)), T = {}; s.seg.forEach(x => { (T[tier(x)] = T[tier(x)] || []).push(x); }); const k = Object.keys(T).find(q => T[q].length >= 4); if (k != null) { const m = T[k].slice(0, 4), n = m.reduce((a, x) => a + x.n - x.dead, 0), gone = m.reduce((a, x) => a + x.dead, 0); s.seg = s.seg.filter(x => !m.includes(x)); s.seg.unshift({ n, dead: 0 }); s.note = 'Merge: four segments became one. ' + gone + ' deleted documents are finally gone from the disk.'; } }
    if (s.seg.length > 12) s.seg.splice(0, s.seg.length - 12);
  },
  draw(v, g, s) {
    const H = n => Math.min(150, 6 + Math.sqrt(n) * 7.5); g.px.rect(14, 176 - H(s.buf), 44, s.buf ? H(s.buf) : 2, ORANGE, '', 0.7); g.px.text(36, 194, 'memory', 'middle', false, 11); g.px.text(36, 210, String(s.buf), 'middle', true, 12); g.px.line(70, 16, 70, 212, SOFT, 1.5);
    s.seg.forEach((x, i) => { const h = H(x.n), dh = h * x.dead / x.n; g.px.rect(82 + i * 44, 176 - h, 36, h, BLUE, '', 0.6); if (dh > 1) g.px.rect(82 + i * 44, 176 - h, 36, dh, MUTED, '', 0.9); g.px.text(100 + i * 44, 194, String(x.n - x.dead), 'middle', true, 12); g.px.text(100 + i * 44, 210, x.dead ? '+' + x.dead + ' dead' : '', 'middle', false, 10); });
    const live = s.seg.reduce((a, x) => a + x.n - x.dead, 0), dead = s.seg.reduce((a, x) => a + x.dead, 0);
    return [live + ' documents can be found, ' + s.buf + ' not yet, ' + dead + ' dead ones still take space', 'Second ' + s.t + '. ' + s.note + ' A query asks all ' + s.seg.length + ' segments.'];
  } });

const COL = { kind: ['', 'soup', 'salad', 'soup', 'pasta', 'salad', 'curry'], min: [0, 40, 10, 35, 25, 15, 45] }, FQ = ['tomato', 'with', 'chicken', 'fresh'], FKIND = ['none', 'soup', 'salad', 'pasta', 'curry'];
K.fig('s09_facets', { pick: [['q', 'Search word', FQ, 1], ['k', 'Chosen kind', FKIND, 0], ['m', 'Counts of the menu are made', ['before the choice of kind is applied', 'after it'], 1]], draw(v, g) {
  const q = FQ[v.q], hit = IDS.filter(d => tf(q, d)), sel = hit.filter(d => !v.k || COL.kind[d] === FKIND[v.k]), base = v.m ? sel : hit, cnt = FKIND.slice(1).map(k => [k, base.filter(d => COL.kind[d] === k).length]);
  g.table(['Results, quickest first', 'Kind', 'Minutes'], sel.length ? sel.slice().sort((a, b) => COL.min[a] - COL.min[b]).map(d => [d + ': ' + DOCS[d], COL.kind[d], COL.min[d]]) : [['no result', '–', '–']]); g.table(['Menu entry', ...cnt.map(c => c[0])], [['Count', ...cnt.map(c => c[1])]]);
  return [sel.length + ' result' + (sel.length === 1 ? '' : 's'), v.k && v.m ? 'All other entries show 0, so the menu looks like a dead end. The person cannot see that there would also be other kinds.' : v.k ? 'The menu still shows what the person would get by choosing another kind. Its own choice is left out of its own counts.' : 'Nothing is chosen, so both ways of counting give the same numbers.'];
} });

const RD = [['soup', 'S'], ['cake', 'C'], ['soup', 'S'], ['cake', 'C'], ['cake', 'C'], ['soup', 'S'], ['cake', 'C'], ['soup', 'S'], ['soup', 'S'], ['cake', 'C'], ['soup', 'S'], ['cake', 'C'], ['cake', 'C'], ['soup', 'S'], ['soup', 'S'], ['cake', 'C']];
K.fig('s09_reorder', { h: 170, w: 640, label: 'Numbers of documents before and after sorting by topic', pick: [['o', 'Numbers are given', ['in order of arrival', 'by topic'], 0]], draw(v, g) {
  const o = v.o ? RD.slice().sort((a, b) => a[1].localeCompare(b[1])) : RD, lists = [['salt', 'S'], ['sugar', 'C']].map(([t, k]) => [t, o.map((x, i) => (x[1] === k ? i + 1 : 0)).filter(Boolean)]);
  o.forEach((x, i) => { g.px.rect(12 + i * 39, 10, 34, 30, x[1] === 'S' ? BLUE : ORANGE, '', 0.45); g.px.text(29 + i * 39, 30, x[1] === 'S' ? 'soup' : 'cake', 'middle', false, 11); g.px.text(29 + i * 39, 56, String(i + 1), 'middle', false, 11); });
  let sum = 0; lists.forEach(([t, L], r) => { const gp = L.map((x, i) => x - (i ? L[i - 1] : 0)), bits = gp.reduce((a, x) => a + bitsOf(x), 0); sum += bits; g.px.text(12, 92 + r * 40, t, 'start', true); g.px.text(70, 92 + r * 40, 'gaps ' + gp.join(' '), 'start'); g.px.text(628, 92 + r * 40, bits + ' bits', 'end', true); });
  return [sum + ' bits for both lists', v.o ? 'Documents with the same words are neighbours now. Almost all gaps are 1. (We count only the significant bits of each gap. A real code needs a little more.)' : 'The topics are mixed, so each list has irregular gaps. Now change the numbering, not the documents.'];
} });
//END-U2
}
