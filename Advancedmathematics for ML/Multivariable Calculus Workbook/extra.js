// Extra pictures and games, added to the lessons in c1.js to c8.js.
{
const { fmt } = K;
K.fig('slab', { h: 270, label: 'Volume built from slices', s: [['x', 'Slice at x', 0, 2, 0.05, 0.8], ['k', 'Number of slabs', 1, 40, 1, 6]],
  draw(v, g) {
    const A = x => 2 * x * x + 2; let t = 0; const h = 2 / v.k;
    g.axes({ x: [0, 2], y: [0, 11], xt: [0, 0.5, 1, 1.5, 2], yt: [0, 5, 10], xl: 'x', yl: 'area of the slice' });
    for (let i = 0; i < v.k; i++) { const a = A((i + 0.5) * h); t += a * h; g.px.rect(g.X(i * h), g.Y(a), g.X(h) - g.X(0) - 1, g.Y(0) - g.Y(a), K.BLUE, null, 0.25); }
    g.curve(A, K.BLUE, 3); g.line(v.x, 0, v.x, A(v.x), K.ORANGE, 3); g.dot(v.x, A(v.x), K.ORANGE);
    return ['Slice area at x = ' + fmt(v.x) + ' is ' + fmt(A(v.x)) + '. ' + v.k + ' slabs give ' + fmt(t, 3), 'The solid under z = x² + y over 0 ≤ x ≤ 2, 0 ≤ y ≤ 2. The inside integral, over y, gives the area of one slice: 2x² + 2. The outside integral adds the slices. More slabs bring you closer to 28/3 ≈ 9.333.'];
  } });
K.fig('corner', { h: 260, w: 480, label: 'Slopes at a corner', s: [['m', 'Slope of the line through the corner', -1.5, 1.5, 0.1, 0.4]],
  draw(v, g) {
    g.axes({ x: [-3, 3], y: [-1.5, 3], xt: [-2, 0, 2], yt: [-1, 0, 1, 2, 3] }); g.curve(Math.abs, K.BLUE, 3); g.curve(x => v.m * x, K.ORANGE, 2.5); g.dot(0, 0, K.ORANGE); const ok = Math.abs(v.m) <= 1.0001;
    return ['Slope ' + fmt(v.m) + (ok ? ' is a subgradient of |x| at 0' : ' is not a subgradient'), ok ? 'The orange line stays on or below the blue graph everywhere. Every slope from −1 to 1 does that. Slope 0 is one of them, so x = 0 is the minimum.' : 'The orange line cuts through the graph. A subgradient line must never rise above it.'];
  } });
K.fig('budget', { h: 300, w: 480, label: 'Level curves meeting a constraint', s: [['x', 'Move along the constraint: x', 0.5, 7.5, 0.25, 2]],
  draw(v, g) {
    g.axes({ x: [0, 8.4], y: [0, 5], xt: [0, 2, 4, 6, 8], yt: [0, 1, 2, 3, 4], xl: 'x', yl: 'y' }); const y = (8 - v.x) / 2, c = v.x * y;
    [2, 5, 8].forEach(k => g.curve(x => k / x, K.SOFT, 1.5, null, 0.4, 8.4)); g.curve(x => c / x, K.BLUE, 2.5, null, 0.3, 8.4); g.line(0, 4, 8, 0, K.ORANGE, 3); g.dot(v.x, y, K.GREEN, 8);
    const f = [y, v.x], L = Math.hypot(...f); g.arrow(v.x, y, v.x + f[0] / L, y + f[1] / L, K.BLUE, 2.5); g.arrow(v.x, y, v.x + 0.447, y + 0.894, K.ORANGE, 2.5);
    return ['xy = ' + fmt(c, 3) + ' at (' + fmt(v.x) + ', ' + fmt(y) + ')', v.x === 4 ? 'The best point. The blue level curve only touches the line, and both arrows point the same way: ∇f = λ∇g with λ = 2.' : 'The blue level curve crosses the line, so you can still reach a higher level. Move until it only touches.'];
  } });
K.sort('critical', ['minimum', 'maximum', 'saddle', 'no decision'], [
  ['f_xx = 2, f_yy = 5, f_xy = 1', 0, 'D = 9 and it curves up.'], ['f_xx = −3, f_yy = −2, f_xy = 1', 1, 'D = 5 and it curves down.'], ['f_xx = 1, f_yy = 1, f_xy = 3', 2, 'D = −8, even though both curvatures are positive.'],
  ['f_xx = 4, f_yy = −1, f_xy = 0', 2, 'Up one way, down the other.'], ['f_xx = 1, f_yy = 4, f_xy = 2', 3, 'D = 0.'], ['Hessian eigenvalues 0.1 and 7', 0, 'Both positive.'], ['Hessian eigenvalues −2 and 0', 3, 'A zero eigenvalue leaves one direction open.']
]);
K.order('lagr', ['Write the constraint as g(x, y) = c', 'Set ∇f = λ∇g', 'Solve together with the constraint for all candidate points', 'Also collect points where ∇g = 0, and endpoints of the constraint', 'Compare f at every candidate and pick the largest or smallest']);
ADD('c3-l11', 'rule', ['viz', 'k_gd', R`The gradient of a squared error, used to walk downhill. Try a learning rate of $1$ and of $1.05$.`]);
ADD('c5-l7', 'rule', ['viz', 'corner', R`Which lines through the corner stay below the graph?`]);
ADD('c5-l12', 'end', ['viz', 'k_chain', R`A tiny network. First the values, then the slopes.`]);
ADD('c7-l1', 'rule', ['viz', 'slab', R`The inside integral is one slice. The outside integral adds the slices.`]);
ADD('c8-l7', 'rule', ['viz', 'budget', R`Maximise $xy$ on the line $x + 2y = 8$. Slide until the level curve only touches.`]);
ADD('c8-l7', 'last', ['h', 'Put the method in order'], ['viz', 'lagr', '']);
ADD('c8-l3', 'last', ['h', 'Sort the critical points'], ['viz', 'critical', '']);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c5-l6', 'start', ['h', 'First with small numbers'], ['p', R`Take $\mathbf w = (3, 4)$ and measure its size in three ways. Squared length: $25$, and its gradient is $(6, 8)$. Length: $5$, and its gradient is $(0.6, 0.8)$, an arrow of length $1$. Sum of sizes: $7$, and its gradient is $(1, 1)$, because each entry counts equally. Three ways to measure, three different pushes. This is why L1 and L2 penalties behave so differently.`]);
}
