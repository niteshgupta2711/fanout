// Extra pictures and games, added to the lessons in c1.js to c6.js.
{
const { fmt } = K;
K.fig('pyth', { h: 300, w: 480, label: 'Pythagoras and the cross term', s: [['t', 'Angle between u and v', 0, 180, 5, 60, x => x + '°'], ['b', 'Length of v', 1, 4, 0.5, 3]],
  draw(v, g) {
    g.axes({ x: [-4.2, 8.2], y: [-1.2, 6.55], pad: [6, 6, 6, 6] });
    const r = v.t * Math.PI / 180, w = [4 + v.b * Math.cos(r), v.b * Math.sin(r)], c = 4 * v.b * Math.cos(r);
    g.arrow(0, 0, 4, 0, K.BLUE, 3); g.arrow(4, 0, ...w, K.GREEN, 3); g.arrow(0, 0, ...w, K.ORANGE, 3); g.legend([['u', K.BLUE], ['v', K.GREEN], ['u + v', K.ORANGE]], 18, 20);
    return ['|u + v|² = 16 + ' + fmt(v.b * v.b) + (c < -0.004 ? ' − ' : ' + ') + '2 × ' + fmt(Math.abs(c)) + ' = ' + fmt(16 + v.b * v.b + 2 * c), v.t === 90 ? 'At 90° the cross term is 0 and you get plain Pythagoras.' : v.t < 90 ? 'The arrows help each other, so the sum is longer than Pythagoras predicts.' : 'The arrows work against each other, so the sum is shorter than Pythagoras predicts.'];
  } });
K.fig('mirror', { h: 300, w: 480, label: 'A Householder reflection', s: [['a', 'Angle of the mirror', 0, 180, 5, 30, x => x + '°'], ['b', 'Angle of the arrow x', 0, 180, 5, 80, x => x + '°']],
  draw(v, g) {
    g.axes({ x: [-3.2, 3.2], y: [-1.95, 1.95], pad: [6, 6, 6, 6] });
    const m = v.a * Math.PI / 180, b = v.b * Math.PI / 180, u = [-Math.sin(m), Math.cos(m)], x = [1.7 * Math.cos(b), 1.7 * Math.sin(b)], d = K.dot(u, x), y = [x[0] - 2 * d * u[0], x[1] - 2 * d * u[1]];
    g.line(-4 * Math.cos(m), -4 * Math.sin(m), 4 * Math.cos(m), 4 * Math.sin(m), K.SOFT, 5); g.line(...x, ...y, K.MUTED, 1.5, '4 3'); g.dot(x[0] - d * u[0], x[1] - d * u[1], K.MUTED, 4);
    g.arrow(0, 0, ...x, K.BLUE, 3); g.arrow(0, 0, ...y, K.ORANGE, 3);
    return ['Distance to the mirror: ' + fmt(Math.abs(d)) + '. The reflection moves ' + fmt(2 * Math.abs(d)), 'Subtract the part that sticks out once and you land on the mirror. Subtract it twice and you land on the other side: H = I − 2uuᵀ. Both arrows have the same length.'];
  } });
K.fig('energy', { h: 230, label: 'Energy captured direction by direction', s: [['k', 'Directions kept', 0, 5, 1, 2]],
  draw(v, g) {
    const c = [4, -3, 2, 1, -1], q = c.map(x => x * x), tot = K.sum(q), got = K.sum(q.slice(0, v.k));
    g.axes({ x: [0.4, 5.6], y: [0, 17], xt: [1, 2, 3, 4, 5], yt: [0, 5, 10, 15], xl: 'coordinate number', yl: 'coordinate squared' }); q.forEach((x, i) => g.bar(i + 1, x, i < v.k ? K.BLUE : K.SOFT, 0.6, 'coordinate ' + c[i] + ', square ' + x));
    return ['Kept ' + got + ' of ' + tot + ' = ' + fmt(100 * got / tot, 0) + '% of the squared length', 'The vector has orthonormal coordinates (4, −3, 2, 1, −1). The squares add up to its squared length, so what you drop is exactly the squared error: ' + (tot - got) + '.'];
  } });
K.sort('isip', ['an inner product', 'not an inner product'], [
  ['u₁v₁ + u₂v₂', 0, 'The ordinary dot product.'],
  ['2u₁v₁ + 5u₂v₂', 0, 'Positive weights are fine.'],
  ['u₁v₁ − u₂v₂', 1, 'The vector (0, 1) would have "squared length" −1.'],
  ['u₁v₁', 1, 'The nonzero vector (0, 1) would have length 0.'],
  ['u₁v₂ + u₂v₁', 1, '(1, −1) with itself gives −2.'],
  ['|u₁v₁ + u₂v₂|', 1, 'The absolute value breaks linearity.'],
  ['The integral of f(x)g(x) from 0 to 1, for continuous f and g', 0, 'The dot product of functions.'],
  ['2u₁v₁ + u₁v₂ + u₂v₁ + 2u₂v₂', 0, 'It comes from the matrix [2 1; 1 2], which is positive definite.']
]);
ADD('c2-l5', 'last', ['h', 'Inner product or not?'], ['viz', 'isip', '']);
ADD('c3-l1', 'rule', ['viz', 'k_dot', R`Find the angle where the dot product is exactly 0.`]);
ADD('c3-l2', 'rule', ['viz', 'pyth', R`Start at 90°, then move away in both directions.`]);
ADD('c4-l11', 'rule', ['viz', 'mirror', R`Turn the mirror. The orange arrow is the reflection of the blue one.`]);
ADD('c5-l2', 'rule', ['viz', 'k_proj', R`Find the closest point by sliding. Then read the dot product.`]);
ADD('c5-l6', 'rule', ['viz', 'energy', R`Keep more directions and watch how much of the squared length you have.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c6-l5', 'start', ['h', 'First with small numbers'], ['p', R`Straighten $(1,0,0)$, $(1,1,0)$, $(1,1,1)$. Keep the first. Take the part along the first out of the second: $(0,1,0)$ is left. Take the parts along <b>both</b> out of the third: $(1,1,1) - (1,0,0) - (0,1,0) = (0,0,1)$. Now all three stand at right angles.`]);
ADD('c5-l4', 'start', ['h', 'First with small numbers'], ['p', R`The shadow of $(3, 1)$ on the diagonal line through $(1, 1)$ is $(2, 2)$: both entries become the average. The table $\begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}$ does exactly this for <b>every</b> point. So one matrix holds the whole action “take the shadow on this line”.`]);
ADD('c2-l2', 'start', ['h', 'First with small numbers'], ['p', R`You already use these laws when you shop. 3 apples and 2 pears are the same as 2 pears and 3 apples. Twice that basket is 6 apples and 4 pears. An empty basket changes nothing. The list below only writes such habits down, so that you can check whether functions, matrices or anything else obey them too.`]);
ADD('c3-l2', 'start', ['h', 'First with small numbers'], ['p', R`For numbers, $(3 + 4)^2 = 9 + 24 + 16 = 49$. The $24$ in the middle is the cross term. Now walk: 3 km east and 4 km east gives $7$ km, and $7^2 = 9 + 24 + 16$. 3 km east and 4 km <b>west</b> gives $1$ km: $1^2 = 9 - 24 + 16$. 3 km east and 4 km <b>north</b> gives $5$ km: $5^2 = 9 + 0 + 16$. Only the middle term changed.`]);
ADD('c5-l5', 'start', ['h', 'First with small numbers'], ['p', R`Describe $(5, 1)$ with the two directions $(1, 1)$ and $(1, -1)$, which are perpendicular. How much of the first? $\frac{5 + 1}{2} = 3$. How much of the second? $\frac{5 - 1}{2} = 2$. Check: $3(1,1) + 2(1,-1) = (5, 1)$ ✓. You answered two separate small questions and never solved a system.`]);
}
