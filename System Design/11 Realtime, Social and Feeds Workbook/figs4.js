{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;

/* ================= Unit 5 ================= */
const TAPS = [['Ida', 'heart'], ['Tom', 'heart'], ['Ida', 'clap'], ['Ida', 'clap'], ['Noor', 'heart'], ['Tom', 'none']];
K.fig('s11_key', { s: [['n', 'Taps so far', 0, 6, 1, 6]], pick: [['k', 'Rule of the product', ['one reaction per person', 'each kind once per person', 'every tap counts'], 0]], draw(v, g) {
  const rows = new Map(); let id = 0; TAPS.slice(0, v.n).forEach(([p, k]) => { if (v.k === 0) { if (k === 'none') rows.delete(p); else rows.set(p, [p, k]); } else if (v.k === 1) { if (k === 'none') [...rows.keys()].filter(x => x.startsWith(p + '/')).forEach(x => rows.delete(x)); else rows.set(p + '/' + k, [p, k]); } else if (k !== 'none') rows.set(++id, [p, k]); });
  const R = [...rows.values()], c = k => R.filter(r => r[1] === k).length, last = v.n ? TAPS[v.n - 1] : null; g.table(['Taps, one after the other', 'Rows in the table'], [0, 1, 2, 3, 4, 5].map(i => [i < v.n ? (i === v.n - 1 ? '<b>' : '') + TAPS[i][0] + ': ' + (TAPS[i][1] === 'none' ? 'takes it back' : TAPS[i][1]) + (i === v.n - 1 ? '</b>' : '') : '', R[i] ? R[i][0] + ' · ' + R[i][1] : '']));
  return [c('heart') + ' × heart, ' + c('clap') + ' × clap', ['Key: (post, person). Heart or clap is only a field in the row. “Two people reacted” is then true: rows = people.', 'Key: (post, person, kind). Ida can have heart and clap. Then the sum is no longer a number of people.', 'Key: the number of the tap. This is applause, not an opinion. “Take back” has no clear meaning here' + (last && last[1] === 'none' ? ', so Tom’s last tap changes nothing.' : '.')][v.k]];
} });

K.seq('s11_toggle', { label: 'Switch, or say what you want', w: 660, row: 38, actors: [['p', 'Ida’s phone', 'client'], ['s', 'Reactions', 'service'], ['d', 'Row (post 88, Ida)', 'db']], scenes: [
  { t: '“Switch”', steps: [
    { from: 'p', to: 's', msg: 'switch heart', say: 'Ida taps on the heart.' }, { from: 's', to: 'd', msg: 'none → heart', say: 'The server turns the state around.' }, { from: 's', to: 'p', msg: 'done', k: 'lost', say: 'The answer is lost in the lift.' }, { from: 'p', to: 's', msg: 'switch heart (again)', say: 'The app repeats, as every good app does.' }, { from: 's', to: 'd', msg: 'heart → none', bad: 1, say: 'And the server turns it around again. Ida’s heart is gone, and her screen shows it in red.' }] },
  { t: '“Set to heart”', steps: [
    { from: 'p', to: 's', msg: 'set: heart', say: 'The message contains the <b>goal</b>.' }, { from: 's', to: 'd', msg: 'heart', say: 'Written.' }, { from: 's', to: 'p', msg: 'done', k: 'lost', say: 'Lost again.' }, { from: 'p', to: 's', msg: 'set: heart (again)', say: 'Repeated again.' }, { from: 's', to: 'd', msg: 'heart (no change)', say: 'Nothing changes, and nothing is counted twice.' }, { from: 's', to: 'p', msg: 'done', k: 'reply', say: 'All agree.' }] },
  { t: 'The late heart', steps: [
    { from: 'p', to: 's', msg: 'set: heart, from v0', k: 'lost', say: 'The first message gets stuck somewhere on the way.' }, { from: 'p', to: 's', msg: 'set: none, from v0', say: 'Ida has changed her mind. This message arrives.' }, { from: 's', to: 'd', msg: 'none, v1', say: 'It is a row, although there is no reaction: “none, version 1”.' }, { from: 'p', to: 's', msg: 'set: heart, from v0 (late)', say: 'Now the stuck message comes out. It is not a repetition of the last wish. It is an <b>old wish</b>.' }, { from: 's', to: 'p', msg: 'no: you are at v1', k: 'reply', say: '“From v0” does not fit any more. The version protects against old wishes. The goal alone would not have.' }] }] });

K.trace('s11_delta', { code: `
seen = {}   # (post, who) -> version

def on_change(post, who, old, new, v):
    if v <= seen.get((post, who), 0):
        return
    seen[post, who] = v
    if old: add(post, old, -1)
    if new: add(post, new, +1)`, steps: [
  { line: 1, vars: { arrives: '', 'heart': '0', 'clap': '0', 'version of Ida': '–' }, say: 'The counter reads the log of the reactions. Each entry says what was there before and what is there now.' },
  { line: [6, 8], vars: { arrives: 'Ida: none → heart, v1', heart: '1', 'version of Ida': '1' }, say: 'Nothing to subtract, one to add.' },
  { line: [6, 7, 8], vars: { arrives: 'Ida: heart → clap, v2', heart: '0', clap: '1', 'version of Ida': '2' }, say: 'One change, <b>two</b> numbers. If the entry said only “clap”, the old heart would stay in the count for ever.' },
  { line: [4, 5], vars: { arrives: 'Ida: heart → clap, v2 (again)' }, say: 'The log is delivered at least once. The version is not larger than 2, so nothing happens. Without this line: heart −1.' },
  { line: [6, 7], vars: { arrives: 'Ida: clap → none, v3', clap: '0', 'version of Ida': '3' }, say: 'Taken back. One to subtract, nothing to add. Heart 0, clap 0: right.' }] });

K.fig('s11_didi', { s: [['n', 'Posts on one page', 5, 100, 5, 50], ['s', 'Shards', 2, 200, 1, 50], ['r', 'Pages per second', 100, 20000, 100, 6000, x => fmt(x, 0)]], pick: [['m', 'The rows (person, post, kind) lie with', ['the post', 'the person', 'the person, and the last 1,000 of each in memory'], 0]], draw(v, g) {
  const e = v.s * (1 - Math.pow(1 - 1 / v.s, v.n)), ask = v.m === 0 ? e : 1, slow = (1 - Math.pow(0.99, ask)) * 100; g.table(['', ''], [['Shards asked for “did I react?”, one page', fmt(ask, 1)], ['Questions to shards per second', fmt(v.r * ask, 0)], ['Rows looked up per second', fmt(v.m === 2 ? v.r * v.n * 0.02 : v.r * v.n, 0) + (v.m === 2 ? ' (the rest is answered from memory)' : '')], ['At least one answer is slow (1 % each)', fmt(slow, 0) + ' % of the pages'], ['“Who reacted to this post?”', v.m === 0 ? 'one shard' : 'needs a second copy, sorted by post']]);
  return [v.m === 0 ? 'One page asks ' + fmt(e, 0) + ' shards' : 'One page asks one shard', v.m === 0 ? 'The posts of a page have different authors, so they lie everywhere.' : v.m === 1 ? 'All reactions of Ida lie together. ' + v.n + ' keys, one question.' : 'Assumed: 98 % of the answers can be given from the list of her last 1,000 reactions, mostly “no”.'];
} });

const rnd = s => { s.x = (s.x + 0x6D2B79F5) | 0; let t = Math.imul(s.x ^ (s.x >>> 15), 1 | s.x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const drift0 = () => ({ x: 4, n: 0, d: 0, h: [[0, 0]], fix: 0 }), driftStep = (s, v) => { for (let i = 0; i < 4000; i++) { const one = rnd(s) < 0.8 ? 1 : -1, z = rnd(s) * 1000; if (z < v.a) s.d += one; else if (z < v.a + v.b) s.d -= one; } s.n += 4000; s.h.push([s.n / 1000, s.d]); if (v.m === 1 && s.n % 100000 === 0) { s.h.push([s.n / 1000, 0]); s.d = 0; s.fix++; } if (v.m === 2) { s.d = 0; s.h[s.h.length - 1][1] = 0; } };
K.drift = (v, n, x) => { const s = drift0(); s.x = x; for (let i = 0; i < n; i++) driftStep(s, v); return s.d; };
K.anim('s11_drift', { h: 240, w: 620, label: 'Displayed count minus true count', every: 160, s: [['a', 'Counted twice, of 1,000 changes', 0, 3, 0.1, 1], ['b', 'Never counted, of 1,000 changes', 0, 3, 0.1, 0.5]], pick: [['m', 'The counter', ['only adds and subtracts', '… and is counted anew after every 100,000 changes', 'recognises repetitions, and reads a log that forgets nothing'], 0]],
  start: () => drift0(), tick(s, v) { if (s.n < 400000) driftStep(s, v); }, draw(v, g, s) { s = K.fresh(v, s, [v.a, v.b, v.m].join(), drift0); const ys = s.h.map(p => p[1]), lo = Math.min(-20, ...ys), hi = Math.max(60, ...ys); g.axes({ x: [0, 400], y: [lo * 1.1, hi * 1.1], xt: [0, 100, 200, 300, 400], yt: [Math.round(lo), 0, Math.round(hi)], xl: 'changes (thousands)', yl: 'too many (+) or too few (−)' }); g.line(0, 0, 400, 0, GREEN, 2, '5 4'); g.path(s.h, ORANGE, 2.5);
    return [s.n ? 'After ' + fmt(s.n, 0) + ' changes: ' + (s.d > 0 ? '+' : '') + s.d + ' wrong' : 'Press Run', v.m === 0 ? 'Twice and never do not cancel each other. If one is more frequent, the mistake walks away in one direction. Even if both are equal, it wanders.' : v.m === 1 ? 'It heals ' + (s.fix ? s.fix + ' time(s) so far' : 'at the next count') + '. Between two counts it is a little wrong, and this has a limit.' : 'No mistake arises, in theory. In practice you count anew nevertheless, to find the bug that nobody expects.']; } });

const MSG = [['Tom', 'Tom', 1], ['Tom', 'Tom', 2], ['Noor', 'Hikers', 3], ['Oskar', 'Hikers', 4], ['Tom', 'Hikers', 5]];
K.fig('s11_mean', { s: [['o', 'Ida last opened the overview after message …', 0, 5, 1, 0]], pick: [['r', 'Ida has read', ['nothing', 'the chat with Tom', 'the chat with Tom, and Hikers up to message 4'], 0]], draw(v, g) {
  const read = m => m[1] === 'Tom' ? v.r >= 1 : v.r === 2 && m[2] <= 4, U = MSG.filter(m => !read(m)), N = MSG.filter(m => m[2] > v.o), u = (L, i) => new Set(L.map(m => m[i])).size; g.table(['No.', 'From', 'In the chat', 'Read?', 'Newer than the last look?'], MSG.map(m => [m[2], m[0], m[1] === 'Tom' ? 'with Tom' : 'Hikers (group)', read(m) ? 'yes' : 'no', m[2] > v.o ? 'yes' : 'no'])); g.table(['The red number counts …', ''], [['messages not read', '<b>' + U.length + '</b>'], ['chats with something not read', '<b>' + u(U, 1) + '</b>'], ['people who wrote something not read', '<b>' + u(U, 0) + '</b>'], ['chats with something new since the last look', '<b>' + u(N, 1) + '</b>']]);
  return ['Five messages, and up to four different true numbers', 'Before anybody writes code, one sentence must be written down: “The number is …, and it becomes smaller when …”.'];
} });

K.seq('s11_seen', { label: 'Clear only what was on the screen', w: 700, row: 38, actors: [['a', 'Ida’s phone', 'client'], ['s', 'Badge', 'service'], ['b', 'Ida’s laptop', 'client']], scenes: [
  { t: '“Set to zero”', steps: [
    { from: 'a', to: 's', msg: 'open the overview', say: 'The number is 3.' }, { from: 's', to: 'a', msg: 'items 1, 2, 3', k: 'reply', say: 'The list travels to the phone.' }, { at: 's', msg: 'item 4 arrives: 4', say: 'In this moment Noor writes.' }, { from: 'a', to: 's', msg: 'seen: set to zero', bad: 1, say: 'The phone reports that the list was opened.' }, { at: 's', msg: '0', k: 'crash', say: 'Item 4 is cleared as well. Ida has never seen it, and nothing will ever tell her.' }] },
  { t: '“Seen up to 3”', steps: [
    { from: 'a', to: 's', msg: 'open the overview', say: 'The same start.' }, { from: 's', to: 'a', msg: 'items 1, 2, 3; newest = 3', k: 'reply', say: 'The answer says how far it goes.' }, { at: 's', msg: 'item 4 arrives', say: 'Noor writes.' }, { from: 'a', to: 's', msg: 'seen up to 3', say: 'The phone reports exactly what was on the screen.' }, { at: 's', msg: 'mark = 3, number = 1', say: 'Item 4 is still new. Right.' }] },
  { t: 'Two devices', steps: [
    { from: 'a', to: 's', msg: 'seen up to 3', k: 'lost', say: 'The phone reports 3 and enters the tunnel. The report waits on the phone.' }, { from: 'b', to: 's', msg: 'seen up to 9', say: 'In the meantime Ida reads on the laptop.' }, { at: 's', msg: 'mark = 9', say: 'The number is 0.' }, { from: 's', to: 'a', msg: 'mark = 9', k: 'async', say: 'The server tells the other devices, too. (The phone hears it later.)' }, { from: 'a', to: 's', msg: 'seen up to 3 (late)', say: 'The old report comes out of the tunnel.' }, { at: 's', msg: 'max(9, 3) = 9', say: 'The mark only moves forward. The larger number wins, in every order.' }] }] });

K.fig('s11_badge', { s: [['m', 'Members of the room', 2, 200000, 1, 200000, x => fmt(x, 0)], ['w', 'Messages per hour in this room', 1, 600, 1, 60], ['o', 'How often a member looks at his numbers, per hour', 0.1, 20, 0.1, 2]], draw(v, g) {
  const push = v.m * v.w, pull = v.m * v.o; g.table(['', 'Raise a number for each member', 'Newest number of the room, minus my mark'], [['Writes per message', fmt(v.m, 0), '1'], ['Writes per second, on average', fmt(push / 3600, 1), fmt(v.w / 3600, 3)], ['Lookups per second, on average', 'one number per person', fmt(pull / 3600, 1) + ', all for the same value'], ['One message is counted for all after', K.dur(v.m / 50000 * 1000) + ' (at 50,000 writes/s)', 'at once'], ['A person in 300 rooms opens the app', '1 lookup', '300 lookups']]);
  return [v.w > v.o ? 'Compute when somebody looks: ' + fmt(v.w / v.o, 0) + ' times less work' : v.w < v.o ? 'Raising the numbers is less work here, by a factor of ' + fmt(v.o / v.w, 1) : 'Equal', 'Per member: ' + v.w + ' messages against ' + fmt(v.o, 1) + ' looks per hour. The number of members cancels out. What remains is its effect on the <b>burst</b>: ' + fmt(v.m, 0) + ' writes for one “hello”.'];
} });
//END-U5
}
