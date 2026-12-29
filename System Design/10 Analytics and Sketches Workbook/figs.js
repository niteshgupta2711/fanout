{
const { fmt } = K, { BLUE, ORANGE, PURPLE, GREEN, MUTED, SOFT } = K;
const big = n => Math.round(n).toLocaleString('en-US');
// one well-mixed random number in [0, 1) per call; the state is s.seed, so every run of a figure is repeatable
const next = s => { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
K.s10 = { big, next };
/* ================= Unit 1: what are we counting? ================= */
const PLAYS = [['p1', 'Ana', 1800], ['p2', 'Ben', 8], ['p3', 'Ana', 65], ['p4', 'robot', 31], ['p5', 'Cem', 412], ['p6', 'Dana', 45], ['p7', 'Cem', 1795], ['p8', 'Eli', 3], ['p9', 'Ben', 640]];
const RULES = [['every start', () => true, 0], ['30 seconds or more', p => p[2] >= 30, 0], ['60 seconds or more, no robots', p => p[2] >= 60 && p[1] !== 'robot', 0], ['different people, 60 seconds, no robots', p => p[2] >= 60 && p[1] !== 'robot', 1], ['heard to the end (95 percent)', p => p[2] >= 1710 && p[1] !== 'robot', 0]];
K.fig('s10_rules', { pick: [['r', 'What counts?', RULES.map(r => r[0]), 0]], draw(v, g) {
  const [, f, uniq] = RULES[v.r], seen = new Set(); let n = 0;
  g.table(['Play', 'Listener', 'Seconds heard', 'Counts?'], PLAYS.map(p => { let s = '✗'; if (f(p)) { if (uniq && seen.has(p[1])) s = 'same person again'; else { s = '✓'; n++; seen.add(p[1]); } } return [p[0], p[1], big(p[2]), s]; }));
  return [String(n), ['The largest number. It also counts a person who tapped by mistake.', 'A robot is still in here: play 4 comes from a program that opens 200 episodes per minute.', 'Now a play means some real listening.', 'People in place of plays. Ana, Cem and Ben listened twice or came back, and count once each.', 'The hardest rule: only Ana and Cem heard at least 1,710 of 1,800 seconds.'][v.r]];
} });
const NTH = [1, 10, 100, 1000];
K.fig('s10_knobs', { s: [['d', 'Delay of the display (seconds)', 0, 300, 5, 5]], pick: [['s', 'Events that are kept', ['all of them', '1 in 10', '1 in 100', '1 in 1,000'], 0], ['r', 'Shown as', ['1,234,567', '1.23 M', '1.2 M'], 0]], draw(v, g) {
  const T = 1234567, rate = 400, old = rate * v.d, base = T - old, N = NTH[v.s], se = Math.sqrt(base * (N - 1)), rd = [0, 5000, 50000][v.r];
  g.table(['Knob', 'How wrong the number is', 'What it saves'], [['Delay', v.d ? 'up to ' + big(old) + ' too low, for ' + v.d + ' s' : 'nothing', v.d ? 'one display update every ' + v.d + ' s in place of 400 per second' : 'nothing'], ['Sampling', N > 1 ? 'typically ±' + big(se) + ' (' + fmt(se / base * 100, 1) + '%), for ever' : 'nothing', N > 1 ? 'stores ' + fmt(rate / N, 1) + ' in place of 400 events per second' : 'nothing'], ['Rounding', rd ? 'at most ±' + big(rd) + ', on the screen only' : 'nothing', rd ? 'nothing at all: every event was stored and added' : 'nothing']]);
  return [N > 1 ? 'The lost events cannot come back' : v.d ? 'Late, and still exact' : rd ? 'Exact inside, rounded outside' : 'Exact and fresh, and the most expensive', 'True number now: 1,234,567, growing by 400 per second. Only one of the three knobs destroys information.'];
} });
const DEL = [['e1', 'p1', 'Ana', 12], ['e2', 'p1', 'Ana', 95], ['e2', 'p1', 'Ana', 95], ['e3', 'p2', 'Ben', 20], ['e4', 'p3', 'Ana', 70], ['e5', 'p1', 'Ana', 240], ['e6', 'p4', 'Cem', 61]];
K.anim('s10_ident', { h: 268, w: 640, label: 'Seven deliveries and three sets of names', every: 1100,
  start: () => ({ i: 0, rep: [], play: [], who: [], say: 'Each line on the left is a message that reaches the server. Guess what it changes before you press “One step”.' }),
  tick(s) {
    if (s.i >= DEL.length) return; const [e, p, w, h] = DEL[s.i++];
    if (s.rep.includes(e)) { s.say = e + ' again: the same message was sent twice, because an answer was lost. The report ID is known, so nothing changes.'; return; }
    s.rep.push(e);
    if (h < 60) { s.say = e + ' is new and is kept. But ' + h + ' seconds are fewer than 60, so ' + p + ' does not count (yet).'; return; }
    if (s.play.includes(p)) { s.say = e + ' is a new report about a play that has counted already. The play ID stops it.'; return; }
    s.play.push(p); const nw = !s.who.includes(w); if (nw) s.who.push(w);
    s.say = p + ' reaches 60 seconds and counts. ' + (nw ? w + ' is a new listener.' : w + ' is known already: one more play, no new listener.');
  },
  draw(v, g, s) {
    g.px.text(14, 18, 'deliveries', 'start', true);
    DEL.forEach(([e, p, w, h], i) => { const y = 28 + i * 33, on = i === s.i - 1; g.px.rect(10, y, 250, 28, on ? ORANGE : SOFT, '', on ? 0.4 : i < s.i ? 0.3 : 0.12); g.px.text(22, y + 19, e, 'start', i < s.i); g.px.text(70, y + 19, p, 'start', i < s.i); g.px.text(118, y + 19, w, 'start', i < s.i); g.px.text(246, y + 19, h + ' s heard', 'end', i < s.i); });
    [['report IDs', s.rep, BLUE, 6], ['plays that count', s.play, GREEN, 6], ['listeners', s.who, PURPLE, 6]].forEach(([n, L, c], r) => { const y = 28 + r * 78; g.px.text(290, y + 2, n + ': ' + L.length, 'start', true); L.forEach((x, i) => { g.px.rect(290 + i * 55, y + 10, 50, 32, c, '', 0.35); g.px.text(315 + i * 55, y + 31, x, 'middle', true); }); });
    const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return [pl(s.rep.length, 'report') + ', ' + pl(s.play.length, 'play') + ', ' + pl(s.who.length, 'listener'), s.say];
  } });
const VIS = [[0, 0], [0.4, 0.8], [1, 0.8], [1.2, 0.3], [1.9, 0.3], [2.1, 0.6], [3.3, 0.6], [3.4, 0.9], [4.2, 0.9], [4.5, 0.2], [5.4, 0.2], [5.6, 1], [6.1, 1], [6.4, 0], [7, 0]];
const visAt = t => { for (let i = 1; i < VIS.length; i++) if (t <= VIS[i][0]) { const [a, p] = VIS[i - 1], [b, q] = VIS[i]; return p + (q - p) * (t - a) / (b - a); } return 0; };
K.fig('s10_seen', { h: 230, w: 620, label: 'Visible share of a card over seven seconds', s: [['f', 'Visible share needed (percent)', 10, 100, 5, 50], ['d', 'Seconds needed', 0.5, 3, 0.1, 1]], pick: [['m', 'The seconds must be', ['in one piece', 'added up'], 0]], draw(v, g) {
  g.axes({ x: [0, 7], y: [0, 1.08], xt: [0, 1, 2, 3, 4, 5, 6, 7], yt: [0, 0.5, 1], xl: 'seconds on the page', yl: 'visible share of the card' });
  const dt = 0.01; let run = 0, sum = 0, hit = null, longest = 0;
  for (let t = 0; t <= 7; t += dt) { const on = visAt(t) >= v.f / 100 - 1e-9; if (on) { run += dt; sum += dt; } else run = 0; longest = Math.max(longest, run); if (hit == null && (v.m ? sum : run) >= v.d - 1e-9) hit = t; }
  for (let t = 0; t < 7; t += 0.05) if (visAt(t) >= v.f / 100 - 1e-9) g.px.rect(g.X(t), g.Y(visAt(t)), g.X(0.05) - g.X(0) + 0.6, g.Y(0) - g.Y(visAt(t)), GREEN, '', 0.22);
  g.path(VIS, BLUE, 3); g.line(0, v.f / 100, 7, v.f / 100, ORANGE, 2, '6 4'); g.px.text(612, g.Y(v.f / 100) - 6, 'needed', 'end');
  if (hit != null) { g.line(hit, 0, hit, 1.05, PURPLE, 2.5); g.px.text(g.X(hit) + 6, 34, 'counts here', 'start', true); }
  return [hit != null ? 'An exposure, after ' + fmt(hit, 1) + ' s' : 'Not an exposure', 'Longest piece above the line: ' + fmt(longest, 1) + ' s. All pieces together: ' + fmt(sum, 1) + ' s. The same person, the same scrolling, and the rule decides.'];
} });
K.fig('s10_mix', { h: 210, w: 620, label: 'Completion rates in two weeks', s: [['a', 'Week 1: share of plays in the car (percent)', 0, 100, 5, 20], ['b', 'Week 2: share of plays in the car (percent)', 0, 100, 5, 60], ['up', 'Real improvement in week 2 (points)', 0, 20, 1, 4]], draw(v, g) {
  const car = [30, 30 + v.up], walk = [70, 70 + v.up], sh = [v.a / 100, v.b / 100], all = [0, 1].map(i => sh[i] * car[i] + (1 - sh[i]) * walk[i]);
  g.axes({ x: [0, 6.4], y: [0, 100], yt: [0, 25, 50, 75, 100], yl: 'percent of plays heard to the end' });
  [0, 1].forEach(w => { const x = 0.7 + w * 3.2; [[car[w], ORANGE, 'car'], [walk[w], BLUE, 'on foot'], [all[w], GREEN, 'all']].forEach(([y, c, t], i) => { g.bar(x + i * 0.8, y, c, 0.62); g.px.text(g.X(x + i * 0.8), g.Y(y) - 5, fmt(y, 0) + '%', 'middle', true); g.px.text(g.X(x + i * 0.8), 193, t); }); g.px.text(g.X(x + 0.8), 208, 'week ' + (w + 1), 'middle', true); });
  const d = all[1] - all[0]; return ['The total went ' + (d < 0 ? 'down by ' + fmt(-d, 1) : 'up by ' + fmt(d, 1)) + ' points', v.up > 0 && d < 0 ? 'Every kind of listening became better, and the total became worse. Only the mixture changed: more people listen in the car, where fewer finish.' : 'In each group the change is +' + v.up + ' points. Any difference from that is the work of the mixture.'];
} });
K.seq('s10_beats', { label: 'Reports about listening time, with one lost and one repeated', actors: [['p', 'Player', 'client'], ['s', 'Collector', 'service']], scenes: [
  { t: 'Send the difference', steps: [
    { from: 'p', to: 's', msg: 'heard 30 more seconds', say: 'The player reports every 30 seconds how much was added. The collector notes 30.' },
    { from: 'p', to: 's', msg: 'heard 30 more seconds', k: 'lost', say: 'The second report is lost on the way.' },
    { from: 'p', to: 's', msg: 'heard 30 more seconds', say: 'The third arrives. The collector notes 60, although 90 seconds were heard.' },
    { from: 'p', to: 's', msg: 'heard 30 more seconds', bad: 1, say: 'The answer to the third was lost, so it is sent again. The collector notes 90. By luck the number looks right, for two wrong reasons.' }] },
  { t: 'Send the total so far', steps: [
    { from: 'p', to: 's', msg: 'report 1: heard 30 s in all', say: 'The player keeps the total itself and sends it. The collector stores 30 for this play.' },
    { from: 'p', to: 's', msg: 'report 2: heard 60 s in all', k: 'lost', say: 'Lost. For a moment the collector is behind.' },
    { from: 'p', to: 's', msg: 'report 3: heard 90 s in all', say: 'The next report repairs everything: the collector stores the larger total, 90.' },
    { from: 'p', to: 's', msg: 'report 3: heard 90 s in all', say: 'A repeat. 90 is not larger than 90, so nothing changes.' },
    { at: 'p', msg: 'app closed after 104 s', k: 'crash', say: 'The end: the last 14 seconds are never reported. This error remains, and it always goes in the same direction.' }] }] });
K.flow('s10_rebuild', { w: 720, h: 300, label: 'A report is built again beside the old one', nodes: {
  app: [54, 150, 'Players', 'client'], raw: [206, 150, 'Raw events', 'queue', 'kept 400 days'], b1: [364, 66, 'Builder', 'worker', 'rule v1: 60 s'], r1: [526, 66, 'Report v1', 'db'], b2: [364, 230, 'Builder', 'worker', 'rule v2: 30 s'], r2: [526, 230, 'Report v2', 'db'], web: [658, 150, 'Dashboard', 'service'] },
  edges: ['app>raw', 'raw>b1', 'b1>r1', 'raw>b2', 'b2>r2', ['r1>web', { dash: 1 }], ['r2>web', { dash: 1 }]], steps: [
  { t: 'Every day', go: ['app>raw', 'raw>b1', 'b1>r1'], msg: ['45 s', '', '+0'], say: 'All events are kept, also those that do not count today. The builder applies rule v1 (60 seconds) and writes the daily numbers.' },
  { t: 'People read', go: 'r1>web', msg: '', say: 'The dashboard reads the small report. It never touches the events.' },
  { t: 'A new rule', go: 'raw>b2', msg: '', say: 'From now on 30 seconds are enough. A second builder reads the events of 90 days again and writes into its own table. Nobody sees half-finished numbers.', note: { r2: 'filling' } },
  { t: 'Catch up', go: 'b2>r2', msg: 'the rest', say: 'It reads up to the present. Both reports now cover the same events, so they can be compared.', note: { r1: 'to event 8,120,455', r2: 'to event 8,120,455' } },
  { t: 'Switch', go: 'r2>web', msg: '', say: 'One small change of a pointer (“use version 2”), and the dashboard reads v2. The old report stays for some weeks, for questions and for the way back.', hot: ['r2'] }] });
K.sort('s10_ledger', ['exact, with a trail', 'an estimate is fine'], [
  ['How much each podcast host is paid this month', 0, 'Money. Somebody may ask for each play behind the amount.'],
  ['“Popular near you” on the start page', 1, 'Only a rough order matters. A wrong place 14 hurts nobody.'],
  ['How many of the 10,000 free trial codes are left', 0, 'A decision at a limit. The estimate could give away 10,150.'],
  ['Different listeners last month, on an internal chart', 1, 'One percent more or less changes no decision.'],
  ['Proof for an advertiser that 50,000 plays were delivered', 0, 'A contract. It needs a rule, a list and a way to correct it.'],
  ['Is somebody calling our interface unusually often?', 1, 'The estimate finds suspects. A closer look comes afterwards.']]);
K.fig('s10_dp', { h: 220, w: 620, label: 'Two overlapping curves of published numbers', s: [['e', 'Privacy budget ε', 0.1, 3, 0.1, 0.5], ['x', 'Published number', 0, 16, 0.5, 9]], draw(v, g) {
  const b = 1 / v.e, L = (x, m) => Math.exp(-Math.abs(x - m) / b) / (2 * b), top = 1 / (2 * b);
  g.axes({ x: [0, 16], y: [0, top * 1.15], xt: [0, 4, 7, 8, 12, 16], xl: 'number that is published', yl: 'how likely', zero: false });
  g.curve(x => L(x, 7), BLUE, 3); g.curve(x => L(x, 8), ORANGE, 3, '7 4'); g.line(v.x, 0, v.x, top * 1.1, PURPLE, 2);
  g.dot(v.x, L(v.x, 7), BLUE, 6); g.dot(v.x, L(v.x, 8), ORANGE, 6); g.legend([['true count 7: without Ana', BLUE]], 16, 420); g.legend([['true count 8: with Ana', ORANGE]], 34, 420);
  const r = L(v.x, 8) / L(v.x, 7); return ['Seeing ' + fmt(v.x, 1) + ' makes “Ana was there” ' + (r >= 1 ? fmt(r, 2) + ' times as likely' : 'less likely, by a factor of ' + fmt(1 / r, 2)), 'The factor can never be larger than e<sup>ε</sup> = ' + fmt(Math.exp(v.e), 2) + ', whatever number comes out. The typical error of the published number is ±' + fmt(Math.SQRT2 * b, 1) + '.'];
} });
//END-U1

/* ================= Unit 2: counters without a hot row ================= */
K.fig('s10_exits', { s: [['r', 'Fish caught per second', 100, 200000, 100, 40000, x => big(x)], ['h', 'One change holds the row for (ms)', 0.5, 10, 0.5, 2], ['k', 'Pieces of the counter', 2, 64, 1, 16], ['n', 'Game servers', 10, 500, 10, 200]], draw(v, g) {
  const max = 1000 / v.h, row = (n, w, rows, late, loss) => [n, big(w), fmt(w / rows / max * 100, 0) + '%', w / rows > max ? 'jam' : w / rows > max / 2 ? 'busy' : 'calm', late, loss];
  const b = Math.min(v.r, v.n);
  g.table(['Design', 'Changes per second', 'Load per row', '', 'Age of the number', 'Lost in a crash'], [row('one row, each fish at once', v.r, 1, '0 s', 'nothing'), row('split into ' + v.k + ' rows', v.r, v.k, '0 s', 'nothing'), row('each server adds up for 1 s', b, 1, 'about 1 s', 'up to 1 s of one server'), row('added up, and split', b, v.k, 'about 1 s', 'up to 1 s of one server')]);
  return ['One row can take ' + big(max) + ' changes per second', 'A row is locked while it changes, so its limit is 1 second divided by ' + fmt(v.h, 1) + ' ms. The last two lines assume that servers write once per second each, however many fish were caught.'];
} });
K.anim('s10_shards', { h: 232, w: 620, label: 'Waiting changes in front of each row', every: 220, s: [['r', 'Changes per second', 200, 4000, 100, 2000], ['k', 'Rows', 1, 16, 1, 4]], pick: [['c', 'Row is chosen by', ['chance', 'the player’s number, one player is a robot'], 0]],
  start: () => ({ q: Array(16).fill(0), t: 0, seed: 7 }),
  tick(s, v) { s.t++; const rnd = () => next(s); let n = v.r / 20; n = Math.floor(n) + (rnd() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) { const j = v.c && rnd() < 0.4 ? 0 : Math.floor(rnd() * v.k); s.q[j]++; } for (let j = 0; j < 16; j++) s.q[j] = j < v.k ? Math.max(0, s.q[j] - 25) : 0; },
  draw(v, g, s) {
    const q = s.q.slice(0, v.k), m = Math.max(...q), top = Math.max(60, m), w = 560 / v.k;
    q.forEach((x, i) => { const h = x / top * 140; g.px.rect(34 + i * w, 170 - h, w - 6, h, x > 50 ? ORANGE : BLUE, '', 0.65); g.px.rect(34 + i * w, 174, w - 6, 26, SOFT, '', 0.6); g.px.text(31 + i * w + w / 2, 192, v.k > 10 ? String(i + 1) : 'row ' + (i + 1), 'middle', true, 12); if (x) g.px.text(31 + i * w + w / 2, 163 - h, big(x), 'middle', true, 12); });
    g.px.text(34, 222, 'waiting changes above each row, after ' + fmt(s.t / 20, 1) + ' s', 'start');
    const load = v.r / (v.k * 500), hot = v.c ? (0.4 + 0.6 / v.k) * v.r / 500 : load; return ['Load per row: ' + fmt(load * 100, 0) + '%' + (v.c ? ', row 1: ' + fmt(hot * 100, 0) + '%' : ''), (hot >= 1 ? 'At 100 percent and more, the line grows for ever. ' : hot > 0.75 ? 'Just below the limit, small bursts already pile up. ' : 'Enough room: bursts disappear at once. ') + 'Each row finishes 500 changes per second (2 ms each).' + (v.c ? ' 40 percent of all changes come from one player, and they all go to one row.' : '')];
  } });
K.fig('s10_flush', { h: 220, w: 620, label: 'Events and writes per interval', s: [['e', 'Events per second (all keys)', 100, 20000, 100, 5000, x => big(x)], ['t', 'Collect for (seconds)', 0.1, 60, 0.1, 5]], pick: [['z', 'Keys', ['1 key: the world counter', '1,000 lakes, some much more popular', '5 million players, all alike'], 1]], draw(v, g) {
  const f = t => { const n = v.e * t; if (v.z === 0) return Math.min(n, 1); if (v.z === 2) return 5e6 * (1 - Math.exp(-n / 5e6)); let s = 0; for (let i = 1; i <= 1000; i++) s += 1 - Math.exp(-n * (1 / i) / 7.485); return s; };
  const n = v.e * v.t, k = f(v.t), top = Math.log10(Math.max(1e3, v.e * 60) * 1.3), lg = x => Math.log10(Math.max(1, x));
  g.axes({ x: [0, 60], y: [0, top], xt: [0, 10, 20, 30, 40, 50, 60], yl: 'per interval (each line is 10 times the one below)', xl: 'collect for … seconds', zero: false });
  for (let i = 0; i <= top; i++) { g.line(0, i, 60, i, SOFT, 1); g.px.text(40, g.Y(i) + 4, K.big(Math.pow(10, i)), 'end'); }
  g.curve(t => lg(v.e * t), BLUE, 3, null, 0.02, 60); g.curve(t => lg(f(t)), ORANGE, 3, null, 0.02, 60); g.line(v.t, 0, v.t, top, PURPLE, 2, '5 4'); g.legend([['events', BLUE], ['writes to the store', ORANGE]], 152, 380);
  return [fmt(n / Math.max(k, 1e-9), n / k < 10 ? 2 : 0) + ' events per write', big(n) + ' events in ' + fmt(v.t, 1) + ' s touch about ' + big(Math.max(1, k)) + ' different key' + (k > 1.5 ? 's' : '') + ', so ' + big(Math.max(1, k)) + ' write' + (k > 1.5 ? 's' : '') + '. ' + (v.z === 2 ? 'With millions of equal keys, collecting hardly helps: nearly every event brings a new key.' : 'Popular keys collapse into one line each.')];
} });
K.seq('s10_twice', { label: 'A batch whose answer is lost', actors: [['w', 'Game server 7', 'service'], ['d', 'Counter store', 'db']], scenes: [
  { t: 'Add 300', steps: [
    { from: 'w', to: 'd', msg: 'total = total + 300', say: 'Server 7 has added up 300 fish and sends one change.' }, { at: 'd', msg: 'total: 9,300', say: 'The store does it. It had 9,000 before.' }, { from: 'd', to: 'w', msg: 'ok', k: 'lost', say: 'The answer is lost.' },
    { from: 'w', to: 'd', msg: 'total = total + 300', bad: 1, say: 'The server cannot know that, so it tries again.' }, { at: 'd', msg: 'total: 9,600', say: '300 fish that nobody caught.' }] },
  { t: 'Add 300, with a receipt', steps: [
    { from: 'w', to: 'd', msg: 'batch 7-51: + 300', say: 'The batch has a name. Name and content are frozen before the first try.' }, { at: 'd', msg: 'note 7-51 and add, together', say: 'In one transaction: insert the name into a table of receipts, add 300.' }, { from: 'd', to: 'w', msg: 'ok', k: 'lost', say: 'Lost again.' },
    { from: 'w', to: 'd', msg: 'batch 7-51: + 300', say: 'The same name, the same content.' }, { at: 'd', msg: '7-51 is known: skip', say: 'The receipt stops it. Total: 9,300. The price is a growing table of receipts.' }] },
  { t: 'Say your own total', steps: [
    { from: 'w', to: 'd', msg: 'server 7, no. 51: 4,300 in all', say: 'Server 7 has its own row, and it sends its own total since the start: 4,000 before, now 4,300.' }, { at: 'd', msg: 'row 7 = 4,300 (no. 51)', say: 'Overwrite, if the number of the message is higher than the stored one.' }, { from: 'd', to: 'w', msg: 'ok', k: 'lost', say: 'Lost.' },
    { from: 'w', to: 'd', msg: 'server 7, no. 52: 4,450 in all', say: 'It does not even have to repeat. The next message contains everything.' }, { at: 'd', msg: 'row 7 = 4,450 (no. 52)', say: 'The world total is the sum of all rows. No receipts are needed: one small row per server.' }] }] });
const PART = [[812, 'to event 9,000'], [640, 'to event 9,000'], [975, 'to event 9,000'], [703, 'to event 6,200']];
K.fig('s10_parts', { h: 170, w: 620, label: 'Four parts of a counter with their progress', pick: [['s', 'Part 4 is', ['up to date', 'behind (it stands at event 6,200)', 'silent (no answer)'], 1], ['h', 'What do we show?', ['just add what comes back', 'add, use the last known value for a silent part', 'the last complete picture, with its age'], 0]], draw(v, g) {
  const val = [812, 640, 975, 1033], got = [812, 640, 975, v.s === 0 ? 1033 : v.s === 1 ? 703 : null];
  got.forEach((x, i) => { const bad = i === 3 && v.s > 0; g.px.rect(14 + i * 150, 30, 138, 74, bad ? ORANGE : BLUE, '', bad ? 0.28 : 0.2); g.px.text(83 + i * 150, 22, 'part ' + (i + 1), 'middle', true); g.px.text(83 + i * 150, 66, x == null ? '?' : big(x), 'middle', true, 19); g.px.text(83 + i * 150, 92, i < 3 || v.s === 0 ? 'to event 9,000' : v.s === 1 ? 'to event 6,200' : 'last known: 703'); });
  const T = K.sum(val), old = 812 - 170 + 640 - 150 + 975 - 210 + 703, sum = v.h === 2 && v.s ? old : got.reduce((a, x) => a + (x == null ? (v.h === 1 ? 703 : 0) : x), 0);
  g.px.text(14, 146, 'shown: ' + big(sum), 'start', true, 17); g.px.text(300, 146, 'true at event 9,000: ' + big(T), 'start');
  return [sum === T ? 'Right, and complete' : v.h === 2 ? 'Old, but honest: all parts at event 6,200' : big(T - sum) + ' too few, and no moment at which this was true', v.s === 0 ? 'All parts have seen the same events. Their sum describes one moment.' : v.h === 2 ? 'The numbers of an earlier moment, at which all four parts had reported, with the label “as of 12:04”. Nothing jumps.' : v.s === 2 && v.h === 0 ? 'A silent part was counted as zero. On the screen the total suddenly falls by almost a third.' : 'Three parts tell about one moment and one part about an earlier moment. For a game screen that is fine. For a report it is not.'];
} });
K.fig('s10_cover', { h: 168, w: 640, label: 'A time range covered by days, hours and minutes', s: [['a', 'From (hours after Monday 00:00)', 0, 40, 0.25, 10.75], ['l', 'Length (hours)', 1, 80, 0.25, 52]], pick: [['b', 'Prepared buckets', ['minutes only', 'minutes and hours', 'minutes, hours and days'], 2]], draw(v, g) {
  const A = Math.round(v.a * 60), B = Math.min(7200, A + Math.round(v.l * 60)), W = [1440, 60, 1].slice(2 - v.b), out = []; let t = A;
  while (t < B) { const w = W.find(w => t % w === 0 && t + w <= B); out.push([t, w]); t += w; }
  const X = m => 20 + m / 7200 * 600, col = { 1440: GREEN, 60: BLUE, 1: ORANGE }, y = { 1440: 34, 60: 66, 1: 98 };
  for (let d = 0; d <= 5; d++) { g.px.line(X(d * 1440), 20, X(d * 1440), 134, SOFT, 1.5); if (d < 5) g.px.text(X(d * 1440 + 720), 152, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][d]); }
  out.forEach(([s, w]) => g.px.rect(X(s), y[w], Math.max(0.7, X(s + w) - X(s) - (w > 60 ? 2 : 0.5)), 26, col[w], '', 0.6)); g.px.line(X(A), 24, X(A), 130, PURPLE, 2); g.px.line(X(B), 24, X(B), 130, PURPLE, 2);
  const n = w => out.filter(o => o[1] === w).length, p = w => n(w) + (w === 1440 ? ' day' : w === 60 ? ' hour' : ' minute') + (n(w) === 1 ? '' : 's');
  const nm = m => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][Math.floor(m / 1440)] + ' ' + String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  return [out.length + ' buckets to join', (v.b === 2 ? p(1440) + ', ' + p(60) + ', ' + p(1) : v.b === 1 ? p(60) + ', ' + p(1) : p(1)) + '. From ' + nm(A) + ' to ' + (B === 7200 ? 'Fri 24:00' : nm(B)) + '. The large ones do the work in the middle, the small ones make the two ends exact.'];
} });
K.trace('s10_fix', { code: `
def publish(hour, version, n):
    old = hours.get(hour)
    if old and old.version >= version:
        return
    hours[hour] = (version, n)
    day.total = sum(all hours)`, steps: [
  { line: 1, vars: { 'hour 14': 'v1: 120', day: '2,000' }, say: 'The hour from 14 to 15 has been published once. The day contains its 120 catches.' },
  { line: 2, vars: { call: '(14, 2, 127)', old: 'v1: 120' }, say: 'Seven late events arrive. The hour is counted again and is now 127, version 2.' },
  { line: 3, say: 'Version 1 is not newer than version 2, so we go on.' },
  { line: 5, vars: { 'hour 14': 'v2: 127' }, say: 'The new number replaces the old one. It is not added to it.' },
  { line: 6, vars: { day: '2,007' }, say: 'The day is added up again from its hours. Adding 127 to the day would have given 2,127.' },
  { line: [3, 4], vars: { call: '(14, 2, 127) again', old: 'v2: 127' }, say: 'The same message once more: version 2 is already there. Nothing changes.' }] });
const MIN = [3, 9, 4, 1, 7, 2, 8, 5, 6, 2, 4, 3, 9, 1, 5, 2];
K.anim('s10_stacks', { h: 212, w: 620, label: 'Two stacks that know the largest value of the last five minutes', every: 1100,
  start: () => ({ i: 0, F: [], B: [], n: 0, joins: 0, say: 'Each box is one minute with its longest fish in decimetres. We want the longest fish of the last five minutes at any time.' }),
  tick(s) {
    if (s.i >= MIN.length) return; s.say = '';
    if (s.F.length + s.B.length === 5) { if (!s.F.length) { let m = 0; while (s.B.length) { const x = s.B.pop(); m = Math.max(m, x[0]); s.F.push([x[0], m]); s.joins++; } s.say = 'The left stack was empty, so the right one was turned over once. '; } const o = s.F.pop(); s.say += 'The oldest minute (' + o[0] + ') leaves. '; }
    const x = MIN[s.i++], t = s.B.length ? s.B[s.B.length - 1][1] : 0; s.B.push([x, Math.max(x, t)]); s.joins++; s.say += 'A new minute (' + x + ') goes on the right.';
  },
  draw(v, g, s) {
    const box = (x, y, a, c) => { g.px.rect(x, y, 48, 40, c, '', 0.3); g.px.text(x + 24, y + 26, String(a[0]), 'middle', true, 16); g.px.text(x + 24, y + 60, String(a[1]), 'middle', true, 14); };
    g.px.text(20, 24, 'older minutes', 'start', true); g.px.text(330, 24, 'newer minutes', 'start', true); g.px.line(312, 14, 312, 118, SOFT, 2);
    const F = s.F.slice().reverse(); F.forEach((a, i) => box(20 + i * 56, 36, a, PURPLE)); s.B.forEach((a, i) => box(330 + i * 56, 36, a, BLUE)); g.px.text(20, 122, F.length ? 'below: largest from here to the middle' : '', 'start', false, 12); g.px.text(330, 122, s.B.length ? 'below: largest from the middle to here' : '', 'start', false, 12);
    const a = F.length ? F[0][1] : null, b = s.B.length ? s.B[s.B.length - 1][1] : null, m = Math.max(a ?? 0, b ?? 0);
    g.px.text(20, 162, 'answer = larger of ' + (a ?? '–') + ' (far left) and ' + (b ?? '–') + ' (far right)', 'start', true, 15); g.px.text(20, 192, 'minutes so far: ' + s.i + ', comparisons so far: ' + s.joins, 'start');
    return [m ? 'Longest fish in the window: ' + m : 'Empty', s.say];
  } });
K.anim('s10_dgim', { h: 176, w: 640, label: 'The last 40 events and the groups that summarise them', every: 500, s: [['p', 'Share of ones (percent)', 10, 90, 10, 60]], pick: [['k', 'Groups of one size, at most', ['2', '3', '4'], 0]],
  start: () => ({ t: 0, bits: [], b: [], seed: 5, say: 'Each square is an event: filled = a fish with a ring, empty = without.' }),
  tick(s, v) {
    const r = next(s), one = r < v.p / 100, lim = v.k + 2; s.t++; s.bits.push(one); if (s.bits.length > 40) s.bits.shift(); s.say = one ? 'A one arrives: a new group of size 1. ' : 'An empty event. ';
    while (s.b.length && s.b[s.b.length - 1].t <= s.t - 40) { s.b.pop(); s.say += 'The oldest group has left the window. '; }
    if (one) { s.b.unshift({ t: s.t, n: 1 }); for (let z = 1; ; z *= 2) { const same = s.b.filter(x => x.n === z); if (same.length <= lim) break; const o = same.slice(-2); o[0].n = 2 * z; s.b.splice(s.b.indexOf(o[1]), 1); s.say += 'Too many of size ' + z + ': the two oldest become one of ' + 2 * z + '. '; } }
  },
  draw(v, g, s) {
    const x0 = 14, n0 = s.bits.length; s.bits.forEach((b, i) => g.px.rect(x0 + i * 15.3, 20, 13, 24, b ? BLUE : SOFT, '', b ? 0.75 : 0.35)); g.px.text(14, 13, 'oldest', 'start'); g.px.text(Math.max(112, 14 + n0 * 15.3 - 2), 13, 'newest', 'end');
    const X = t => 14 + (n0 - (s.t - t) - 1) * 15.3 + 13; const L = s.b.map(q => q); L.forEach((q, i) => { const r = X(q.t), l = i + 1 < L.length ? X(L[i + 1].t) + 4 : Math.max(14, r - 34); if (r > 14) { g.px.rect(l, 60, Math.max(11, r - l), 34, [ORANGE, PURPLE, GREEN, BLUE][Math.log2(q.n) % 4], '', 0.4); g.px.text((l + Math.max(r, l + 11)) / 2, 82, String(q.n), 'middle', true); } });
    const real = s.bits.filter(Boolean).length, sum = L.reduce((a, q) => a + q.n, 0), est = L.length ? sum - Math.floor(L[L.length - 1].n / 2) : 0;
    g.px.text(14, 124, 'true number of ones in the window: ' + real, 'start', true); g.px.text(14, 146, 'estimate: ' + sum + (L.length ? ' − half of the oldest group (' + Math.floor(L[L.length - 1].n / 2) + ') = ' + est : ''), 'start', true); g.px.text(14, 168, 'groups kept: ' + L.length + ' in place of ' + s.bits.length + ' events', 'start');
    return ['Off by ' + Math.abs(est - real), s.say];
  } });
K.anim('s10_morris', { h: 214, w: 620, label: 'A small counter that guesses a large number', every: 160, pick: [['a', 'Step of the counter', ['a = 1 (powers of 2)', 'a = 0.1'], 0], ['j', 'Events per step', ['1', '20', '200'], 0]],
  start: () => ({ n: 0, c: Array(12).fill(0), seed: 11 }),
  tick(s, v) { const a = v.a ? 0.1 : 1, rnd = () => next(s); for (let j = 0; j < [1, 20, 200][v.j]; j++) { if (s.n >= 60000) return; s.n++; for (let i = 0; i < 12; i++) if (rnd() < Math.pow(1 + a, -s.c[i])) s.c[i]++; } },
  draw(v, g, s) {
    const a = v.a ? 0.1 : 1, E = s.c.map(c => (Math.pow(1 + a, c) - 1) / a), top = Math.max(8, s.n * 2.2, ...E);
    g.axes({ x: [0, 13], y: [0, top * 1.08], yt: [], yl: 'estimate of 12 separate counters (orange line: true number ' + big(s.n) + ')', zero: false }); [0, top / 2, top].forEach(y => { if (y) g.line(0, y, 13, y, SOFT, 1); g.px.text(42, g.Y(y) + 4, y < 1000 ? String(Math.round(y)) : fmt(y / 1000, y < 1e4 ? 1 : 0) + ' K', 'end', false, 12); }); E.forEach((e, i) => { g.bar(i + 1, e, BLUE, 0.7); g.px.text(g.X(i + 1), 197, String(s.c[i]), 'middle', true, 12); }); g.line(0.3, s.n, 12.8, s.n, ORANGE, 2.5); g.px.text(310, 212, 'the number that is really stored');
    const m = K.sum(E) / 12; return ['True ' + big(s.n) + ', average of the twelve ' + big(m), 'Single counters are off by about ' + fmt(Math.sqrt(a / 2) * 100, 0) + ' percent (typical), but the stored numbers stay tiny: the largest is ' + Math.max(...s.c) + '. The estimates have no preferred side: too high and too low balance out.'];
  } });
//END-U2
}
