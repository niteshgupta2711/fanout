// Extra pictures and games, added to the lessons in c1.js to c8.js.
{
const { fmt } = K;
K.fig('ceplot', { h: 260, label: 'Cross-entropy and squared error', s: [['p', 'Probability given to the true class', 0.01, 0.99, 0.01, 0.3]],
  draw(v, g) {
    g.axes({ x: [0, 1], y: [0, 5], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2, 3, 4, 5], xl: 'probability of the true class', yl: 'loss' }); g.curve(x => -Math.log(x), K.BLUE, 3, null, 0.006, 1); g.curve(x => (1 - x) ** 2, K.ORANGE, 2.5); g.dot(v.p, -Math.log(v.p), K.BLUE, 8); g.dot(v.p, (1 - v.p) ** 2, K.ORANGE); g.legend([['cross-entropy', K.BLUE], ['squared error', K.ORANGE]], 14, 330);
    return ['Cross-entropy ' + fmt(-Math.log(v.p)) + ', slope ' + fmt(-1 / v.p) + '. Squared error ' + fmt((1 - v.p) ** 2) + ', slope ' + fmt(-2 * (1 - v.p)), v.p < 0.15 ? 'Confidently wrong. Cross-entropy pushes very hard here. The squared error is already almost flat, so it would learn slowly.' : 'Move to the far left and compare the two slopes.'];
  } });
K.fig('jac', { h: 280, w: 480, label: 'A small step through a curved map', s: [['a', 'Step in x', -1, 1, 0.1, 0.4], ['b', 'Step in y', -1, 1, 0.1, 0.3]],
  draw(v, g) {
    g.axes({ x: [-1.5, 6.5], y: [-1, 4.6], xt: [0, 2, 4, 6], yt: [0, 2, 4], xl: 'output 1 = x²', yl: 'output 2 = x·y' }); const o = [1.5 * 1.5, 1.5 * 1], T = [(1.5 + v.a) ** 2, (1.5 + v.a) * (1 + v.b)], P = [o[0] + 3 * v.a, o[1] + 1 * v.a + 1.5 * v.b];
    g.arrow(...o, ...T, K.BLUE, 3); g.arrow(...o, ...P, K.ORANGE, 3); g.dot(...o, K.MUTED, 5); g.legend([['true change', K.BLUE], ['Jacobian × step', K.ORANGE]], 14, 230);
    return ['Gap between them: ' + fmt(Math.hypot(T[0] - P[0], T[1] - P[1]), 3), 'Start at x = 1.5, y = 1, where the Jacobian is [3 0; 1 1.5]. Halve both steps: the gap falls to about a quarter. That is what "best linear map" means.'];
  } });
K.fig('mom', { h: 280, label: 'Momentum in a narrow valley', s: [['b', 'Momentum β', 0, 0.95, 0.05, 0], ['n', 'Steps', 0, 60, 1, 25]],
  draw(v, g) {
    g.axes({ x: [-1.5, 10.5], y: [-2.6, 2.6], pad: [8, 8, 8, 8] }); [1, 4, 12, 25, 45].forEach(c => { const e = []; for (let i = 0; i <= 80; i++) { const t = i * Math.PI / 40; e.push([Math.sqrt(2 * c) * Math.cos(t), Math.sqrt(2 * c / 20) * Math.sin(t)]); } g.path(e, K.SOFT, 1.5); });
    let w = [10, 1.6], m = [0, 0]; const P = [w.slice()], lr = 0.08; for (let i = 0; i < v.n; i++) { const d = [w[0], 20 * w[1]]; m = m.map((q, j) => v.b * q + (1 - v.b) * d[j]); w = w.map((q, j) => q - lr * m[j]); P.push(w.slice()); }
    g.path(P, K.BLUE, 2.5); P.forEach((q, i) => g.dot(...q, i === v.n ? K.ORANGE : K.BLUE, i === v.n ? 8 : 3));
    return ['Distance to the bottom after ' + v.n + ' steps: ' + fmt(Math.hypot(...w)), v.b < 0.3 ? 'The path zigzags across the narrow side. Opposite pushes cancel if you average them, so raise β.' : 'The zigzag cancels in the average, and the steady push along the valley remains. Too much β makes it swing past the goal.'];
  } });
K.sort('shapes', ['works', 'error'], [
  ['(3 × 4) times (4 × 2)', 0, 'Inner sizes match: 3 × 2.'], ['(3 × 4) times (3 × 4)', 1, 'Inner sizes 4 and 3 do not match.'], ['(3 × 4) times the transpose of (3 × 4)', 0, 'The transpose is 4 × 3, so you get 3 × 3.'], ['(5 × 1) times (1 × 7)', 0, 'An outer product: 5 × 7.'], ['Hadamard product of (3 × 4) and (4 × 3)', 1, 'It needs equal shapes.'], ['(1 × 6) times (6 × 1)', 0, 'A single number: the dot product.'], ['(2 × 2) times a vector with 3 entries', 1, 'The vector needs 2 entries.']
]);
K.order('trainorder', ['Run the inputs forward and save the values in between', 'Compute the loss', 'Set the slope of the loss with respect to itself to 1', 'Walk backwards and multiply by each local slope', 'Add up the slopes where paths meet', 'Take one step against each gradient']);
ADD('c1-l7', 'rule', ['viz', 'k_fit', R`Lower the sum of squares by hand. Training does the same thing with more numbers.`]);
ADD('c3-l6', 'last', ['h', 'Does it work?'], ['viz', 'shapes', '']);
ADD('c4-l6', 'rule', ['viz', 'k_chain', R`First run it forwards. Then switch to the backward pass.`]);
ADD('c4-l9', 'last', ['h', 'Put training in order'], ['viz', 'trainorder', '']);
ADD('c5-l2', 'rule', ['viz', 'jac', R`Blue is what really happens. Orange is what the Jacobian predicts.`]);
ADD('c6-l5', 'rule', ['viz', 'ceplot', R`Compare the two losses where the model is confidently wrong.`]);
ADD('c7-l2', 'rule', ['viz', 'k_circle', R`Every matrix turns a circle into an ellipse. The SVD names its arms.`]);
ADD('c8-l5', 'rule', ['viz', 'mom', R`A valley that is 20 times steeper across than along. Raise $\beta$.`]);
ADD('c1-l10', 'p', ['an', R`Glue two straight sticks end to end in one line and you still have a straight stick. You need a joint, like an elbow, before the arm can bend.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c7-l2', 'start', ['h', 'First with small numbers'], ['p', R`Draw a circle of radius $1$ and send every point through $A = \begin{bmatrix} 0 & -2 \\ 3 & 0 \end{bmatrix}$. You get an ellipse. $(1, 0)$ goes to $(0, 3)$, the long arm. $(0, 1)$ goes to $(-2, 0)$, the short arm. The SVD writes down three things: which directions you started from ($V$), how long the arms are ($3$ and $2$, in $\Sigma$), and where the arms point ($U$).`]);
ADD('c7-l3', 'start', ['h', 'First with small numbers'], ['p', R`For $A = \begin{bmatrix} 0 & -2 \\ 3 & 0 \end{bmatrix}$ you get $A^\top A = \begin{bmatrix} 9 & 0 \\ 0 & 4 \end{bmatrix}$. The rotation has disappeared, and only the squared stretches $9$ and $4$ are left. Take the roots: the singular values are $3$ and $2$.`]);
}
