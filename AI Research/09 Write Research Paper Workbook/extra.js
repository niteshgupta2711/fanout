// Extra pictures and games, added to the lessons in c1.js to c7.js.
{
const { fmt } = K;
K.fig('alarms', { h: 250, label: 'More tests, more false alarms', s: [['m', 'Number of tests', 1, 60, 1, 10]], pick: [['c', 'Limit for each test', ['5%', '5% divided by the number of tests']]],
  draw(v, g) {
    const a = k => (v.c ? 0.05 / k : 0.05), f = k => 1 - (1 - a(k)) ** k; g.axes({ x: [1, 60], y: [0, 1], xt: [1, 20, 40, 60], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'tests, with nothing to find', yl: 'chance of at least one false alarm' }); g.curve(f, K.BLUE, 3); g.line(1, 0.05, 60, 0.05, K.GREEN, 1.5, '5 4'); g.dot(v.m, f(v.m), K.ORANGE, 8);
    return [fmt(100 * f(v.m), 1) + '% chance of a false discovery', v.c ? 'The stricter limit keeps the total risk near 5%. The price: small real effects are missed more often.' : 'Test enough ideas and one of them will look significant by luck. This is why the number of tests belongs in the paper.'];
  } });
K.fig('testn', { h: 190, label: 'How much does the test set blur a gap?', s: [['e', 'Test examples', 2, 5, 0.25, 3, x => Math.round(10 ** x)], ['p', 'Accuracy of model A, %', 50, 98, 1, 80], ['d', 'Gap to model B, points', 0, 10, 0.5, 2]],
  draw(v, g) {
    const N = Math.round(10 ** v.e), se = q => 196 * Math.sqrt(q * (1 - q) / N), A = v.p, B = Math.min(99.5, v.p + v.d), a = se(A / 100), b = se(B / 100); g.axes({ x: [40, 104], y: [0, 3], xt: [40, 60, 80, 100], xl: 'accuracy, %' }); [[A, a, 2, K.BLUE, 'A'], [B, b, 1, K.ORANGE, 'B']].forEach(([m, h, y, c, t]) => { g.line(Math.max(40, m - h), y, Math.min(104, m + h), y, c, 5); g.dot(m, y, c, 7); g.text(42, y + 0.1, t, 'start', true); });
    return ['A: ' + fmt(A - a, 1) + ' to ' + fmt(A + a, 1) + '%. B: ' + fmt(B - b, 1) + ' to ' + fmt(B + b, 1) + '%', 'Bars show 95% intervals for separate test sets. ' + (a + b > v.d ? 'They overlap, so the scores alone do not settle it. Test both models on the same examples and compare case by case.' : 'They are clearly apart.') + ' To halve a bar you need four times as many examples.'];
  } });
K.fig('pairs', { h: 250, label: 'The same runs, with and without pairing', s: [['s', 'How much the seed matters', 0, 10, 0.5, 6], ['d', 'True gain of method B', 0, 5, 0.25, 1.5]],
  draw(v, g) {
    const z = [-1.2, 0.4, 1.5, -0.3, 0.8, -0.9], e = [0.3, -0.4, 0.2, 0.5, -0.3, -0.2]; g.axes({ x: [0.4, 6.6], y: [25, 85], xt: [1, 2, 3, 4, 5, 6], yt: [30, 50, 70], xl: 'seed', yl: 'score' }); const D = z.map((q, i) => { const a = 55 + q * v.s, b = a + v.d + e[i]; g.line(i + 1, a, i + 1, b, K.SOFT, 3); g.dot(i + 1, a, K.BLUE); g.dot(i + 1, b, K.ORANGE); return b - a; }); g.legend([['method A', K.BLUE], ['method B', K.ORANGE]], 14, 420);
    const m = K.sum(D) / 6; return ['Gaps: ' + D.map(x => fmt(x, 1)).join(', '), 'Average gap ' + fmt(m) + '. The clouds of blue and orange points overlap, but within each seed the order is nearly always the same. Pairing removes the luck that both methods share. (Made-up numbers.)'];
  } });
K.sort('claims', ['a testable claim', 'too vague', 'wider than the evidence'], [
  ['Method B lowers the validation loss by at least 0.02 on dataset X at equal training time.', 0, 'You know exactly what would refute it.'], ['Our method is much better.', 1, 'Better in what, by how much, compared with what?'], ['Tested on one small English dataset: “it improves language models”.', 2, 'One dataset cannot carry a sentence about all models.'], ['With 5 matched seeds, B beats A in every pair.', 0, 'Anyone can check this.'], ['We explore the use of attention.', 1, 'Nothing could show this to be wrong.'], ['Tested only up to 100 million parameters: “it scales to any size”.', 2, 'Nothing larger was tried.'], ['Removing part C raises the error from 4.1% to 5.0% on test set Y.', 0, 'A clear ablation result.']
]);
K.sort('strength', ['shows', 'suggests', 'do not say it'], [
  ['Ten matched seeds, all in the same direction, interval far from zero', 0, 'Strong and direct evidence for this setting.'], ['Two of three datasets improve, the third is unchanged', 1, 'A pattern, but not a safe rule.'], ['One run each, gap smaller than the usual spread', 2, 'Nothing has been measured yet.'], ['A correlation over 12 published models, without an experiment', 1, 'It could have another cause.'], ['The interval for the gap contains zero, and you want to write “equal”', 2, 'Not finding a gap is not the same as showing that there is none.'], ['An ablation with 5 seeds removes the gain completely, every time', 0, 'You changed one thing and the effect vanished.']
]);
K.order('write', ['Figures and tables with the final numbers', 'Results: say what each figure shows', 'Method: everything needed to repeat it', 'Introduction and related work', 'Discussion and limitations', 'Abstract and title']);
K.order('project', ['Write down one question and what each answer would mean', 'Reproduce the baseline', 'Run a small pilot and measure the spread', 'Fix the plan: metric, seeds, budget, main comparison', 'Run the main experiment and the ablations', 'Look at the test set once', 'Write the paper and release the code']);
K.order('reply', ['Read all reviews, then wait a day', 'List every point and mark the ones that decide the outcome', 'Run the small extra experiment that answers the main doubt', 'Answer each point: thank, answer, evidence, where it is in the paper', 'Correct the paper itself', 'Check tone and word limit, then send']);
ADD('c1-l3', 'last', ['h', 'Sort the claims'], ['viz', 'claims', '']);
ADD('c1-l8', 'last', ['h', 'Put a project in order'], ['viz', 'project', '']);
ADD('c3-l8', 'end', ['viz', 'pairs', R`Raise the influence of the seed. Watch what happens to the gaps.`]);
ADD('c4-l8', 'end', ['viz', 'alarms', R`Raise the number of tests, then switch the limit.`]);
ADD('c4-l9', 'end', ['viz', 'testn', R`Find out how many examples you need to tell two models apart.`]);
ADD('c5-l1', 'last', ['h', 'In which order do you write?'], ['viz', 'write', '']);
ADD('c6-l3', 'last', ['h', 'Which strength fits?'], ['viz', 'strength', '']);
ADD('c7-l6', 'last', ['h', 'Put a rebuttal in order'], ['viz', 'reply', '']);
ADD('c4-l3', 'p', ['an', R`Throwing a ring at a post. The post (the true value) stands still. Each experiment throws a new ring. A good thrower catches the post 95 times out of 100, but never knows which throws missed.`]);
}
