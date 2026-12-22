// Extra pictures, games, analogies and warnings, added to the lessons in c1.js to c5.js.
{
const TRAP = {
  'c1-l1': R`Reading $\langle 3, 2\rangle$ as "the point (3, 2)" only. As a vector it means "3 across, 2 up" from <b>wherever you start</b>. The same arrow can be drawn anywhere.`,
  'c1-l2': R`Mixing up the two vectors. The start point is the one <b>without</b> $t$. The direction is the one <b>multiplied by</b> $t$. In $\langle 1,2\rangle + t\langle 3,4\rangle$ the line does not have to pass through $(3,4)$.`,
  'c1-l4': R`Thinking $t = 2$ means "2 units along the line". It means 2 copies of the direction vector. The distance is $|t|$ times the length of that vector, so with direction $\langle 3,4\rangle$ and $t = 2$ you walked $10$.`,
  'c1-l6': R`Writing the dot product as a vector. $\langle 1,2\rangle\cdot\langle 3,4\rangle$ is not $\langle 3,8\rangle$. Add the products: it is the single number $11$.`,
  'c1-l7': R`Using the normal as if it lay in the plane. The normal points straight <b>out</b> of the plane. To test whether a direction lies in the plane, its dot product with the normal must be $0$.`,
  'c1-l9': R`Stopping after "the direction is perpendicular to the normal". That shows the line is parallel to the plane. It lies <b>inside</b> only if one of its points also satisfies the plane's equation.`,
  'c1-l11': R`Forgetting to divide by the length of the normal. Doubling an equation, $x+2y+2z=3$ into $2x+4y+4z=6$, does not move the plane, so it must not change the distance. The division takes care of that.`,
  'c1-l12': R`Thinking one point is enough. Two planes that cross share a whole line. You need a point on both planes <b>and</b> a direction, which is the cross product of the two normals.`,
  'c1-l13': R`Saying "they do not meet, so they are parallel". In the plane that is true. In space, two lines can miss each other without being parallel. Those are skew lines. Compare the directions first.`,
  'c2-l2': R`Reporting a negative area. The area is $|\det A|$. The minus sign carries a different message: the plane was turned over, like a page.`,
  'c2-l3': R`Hunting only for equal columns. $\begin{bmatrix} 2 & 6 \\ 3 & 9\end{bmatrix}$ has no two equal entries, but column 2 is $3$ times column 1, so it is singular too.`,
  'c2-l5': R`Using the diagonal shortcut on a matrix that is not triangular. Multiplying the diagonal works only when everything above it, or everything below it, is zero.`,
  'c2-l6': R`Losing track of swaps and scalings. Adding a multiple of one row to another changes nothing. A swap flips the sign. Multiplying a row by $k$ multiplies the determinant by $k$, so divide by $k$ at the end.`,
  'c2-l8': R`Reading volume zero as "the vectors are zero". It means the three arrows lie in one plane, so the box is flat. All three can be long.`,
  'c2-l9': R`Checking the statements one after another. For a square matrix they stand or fall together, so test only the easiest one. For a matrix that is <b>not square</b>, this list does not apply at all.`,
  'c2-l10': R`Calling a matrix "nearly singular" because its determinant is tiny. $0.1\,I$ in ten dimensions has determinant $10^{-10}$, yet it only shrinks everything evenly and is perfectly safe to invert.`,
  'c2-l11': R`Applying the block shortcut $\det A \det D - \det B \det C$ to any four blocks. That is false in general. The safe version needs a zero block: then the determinant is $\det A \det D$.`,
  'c2-l12': R`Believing $\det(A + B) = \det A + \det B$. Products behave well; sums do not. Try $A = B = I$ in two dimensions: the left side is $4$, the right side is $2$.`,
  'c3-l1': R`Testing a candidate in one equation and stopping. A solution must satisfy <b>every</b> equation at the same time. One failure is enough to reject it.`,
  'c3-l2': R`Expecting a system to have exactly two solutions. If two different points solve a linear system, every point on the line through them does too. So it is zero, one or infinitely many.`,
  'c3-l3': R`Changing only the left side. When you multiply an equation by $3$ or subtract another one, do the same to the number on the right. Most elimination errors happen there.`,
  'c3-l6': R`Counting rows instead of pivots. A row of zeros carries no pivot. The number of pivots, not the number of equations, tells you how much information the system really has.`,
  'c3-l7': R`Giving a value to a pivot variable. Free variables get to be anything. Pivot variables are then <b>forced</b>. Mark the pivot columns first, and call only the others $s$ or $t$.`,
  'c3-l8': R`Seeing a row $[\,0\ 0\ 0 \mid 0\,]$ and saying "no solution". That row says $0 = 0$, which is always true. The bad row is $[\,0\ 0\ 0 \mid 5\,]$, which says $0 = 5$.`,
  'c3-l9': R`Answering "no solution". A homogeneous system always has one: all zeros. The real question is whether there are <b>others</b>.`,
  'c3-l12': R`Expecting the least-squares answer to satisfy the equations. It satisfies none of them exactly, in general. It makes the total squared miss as small as possible.`,
  'c4-l1': R`Swapping the order. $AB$ and $BA$ are usually different, and one of them may not even exist. "First $B$, then $A$" is written $AB$, with the first action on the right.`,
  'c4-l4': R`Applying a row move only to the left half. Every move acts on the whole row of $[\,A \mid I\,]$. If the left half shows a row of zeros, stop: there is no inverse.`,
  'c4-l6': R`Thinking a zero entry makes a matrix singular. $\begin{bmatrix} 0 & 1 \\ 1 & 0\end{bmatrix}$ is full of zeros and is its own inverse. Look for dependent columns, not for zeros.`,
  'c4-l8': R`Undoing "add $3$ times row 1 to row 2" with "add $\tfrac13$ times". The opposite of adding is subtracting: use $-3$ times row 1.`,
  'c4-l9': R`Inverting an orthogonal-looking matrix by transposing it without checking lengths. The columns must be perpendicular <b>and</b> have length $1$. For $\begin{bmatrix} 1 & -1 \\ 1 & 1\end{bmatrix}$ the transpose is off by a factor of $2$.`,
  'c4-l10': R`Dividing by a matrix, or multiplying on the wrong side. From $AX = B$ you get $X = A^{-1}B$. From $XA = B$ you get $X = BA^{-1}$. The side matters.`,
  'c4-l11': R`Trusting an answer because the residual looks small. For a badly conditioned matrix, a wildly wrong $\mathbf x$ can still give $A\mathbf x$ almost equal to $\mathbf b$.`,
  'c5-l1': R`Reading the <b>rows</b> as the images of the unit arrows. It is the columns: column 1 is where $\langle 1,0\rangle$ lands and column 2 is where $\langle 0,1\rangle$ lands.`,
  'c5-l2': R`Calling $T(\mathbf u) = A\mathbf u + \mathbf b$ linear. A linear map must send the origin to the origin. With $\mathbf b \neq \mathbf 0$ it does not, so it is affine only.`,
  'c5-l3': R`Placing the minus sign of a rotation in the wrong corner. For a turn of $\theta$ to the left, the first column is $\langle \cos\theta, \sin\theta\rangle$, so the minus sits in the <b>top right</b>.`,
  'c5-l4': R`Assuming that lengths and angles survive because straight lines do. A shear keeps lines straight and parallel but changes most angles and lengths.`,
  'c5-l5': R`Doing the maps in reading order. $S(T(\mathbf u))$ runs $T$ first, even though $S$ is written first. Work from the inside out.`,
  'c5-l7': R`Putting a $1$ at the end of a direction. Points end in $1$, so they feel the shift. Directions end in $0$, so they do not. An arrow between two points should not move when everything is shifted.`,
  'c5-l8': R`Using three points on one line. They cannot fix the map, because they say nothing about what happens to the side of that line.`,
  'c5-l9': R`Rotating about a centre $\mathbf c$ by adding $\mathbf c$ after the turn only. You must first <b>subtract</b> $\mathbf c$, then turn, then add it back.`,
  'c5-l10': R`Stacking layers without an activation and expecting more power. Two affine maps in a row are just one affine map. The nonlinear step between them is what adds something new.`
};
const PICTURE = {
  'c1-l3': R`Clock in at a station. Each coordinate gives its own time $t$. If all of them name the same time, the train really was at that point. If they disagree, it never was.`,
  'c1-l5': R`One street, three kinds of directions: "start here and walk this way", "your position at each minute", and "a rule every address on this street obeys". The street does not change.`,
  'c1-l10': R`Throw a dart at a wall. The line is the dart's flight, the plane is the wall. Putting the flight into the wall's equation tells you the moment $t$ of impact.`,
  'c1-l12': R`Open a book. Two pages are two planes, and the spine is the line they share. The spine is perpendicular to both normals, which is why their cross product points along it.`,
  'c2-l5': R`A staircase of zeros. When you expand, every path that is not the diagonal must step on a zero and dies. Only one product survives.`,
  'c2-l10': R`Judging a photo by its file size. A small photo can be perfectly sharp. What matters is whether one direction was squashed much more than another, not how small the whole picture is.`,
  'c2-l11': R`Two machines that never exchange parts. Study each on its own and multiply the effects. That is what a block of zeros gives you.`,
  'c2-l12': R`Accounting with totals. You can prove the books balance without reading every receipt, if you know how totals behave.`,
  'c3-l6': R`A staircase going down to the right. Each step down moves at least one column over. The first nonzero number on each step is the pivot, the edge you stand on.`,
  'c3-l8': R`Two witnesses. One says "the total was 5", the other says "the total was 7". No story fits both. A row $[\,0\ 0 \mid 2\,]$ is exactly that contradiction, written down.`,
  'c3-l11': R`A dial on a machine. Most settings give one clean answer. At one or two special settings a gear slips, and you get either nothing or endless answers. Your job is to find those settings.`,
  'c4-l3': R`A locked suitcase. $A$ scrambled $\mathbf x$ into $\mathbf b$. If you have the key $A^{-1}$, one turn gives $\mathbf x$ back.`,
  'c4-l8': R`Every kitchen action gets its own small robot. One swaps two shelves, one doubles a shelf, one copies a shelf onto another. A recipe is a line of robots.`,
  'c4-l9': R`Some locks open without a locksmith. A diagonal matrix is a row of separate switches: flip each back on its own. A rotation is undone by turning the other way.`,
  'c4-l10': R`Treat the whole matrix as one unknown parcel. You may move it around with the rules of algebra, as long as you never swap the order of a product.`,
  'c4-l11': R`Two almost parallel roads on a map. Where do they cross? Shift one by a hair and the crossing jumps by a kilometre. That is an ill-conditioned system.`,
  'c5-l9': R`A turning wheel. Everything moves except the hub. The hub is the fixed point, and it is the best place to stand when you describe the motion.`
};
Object.keys(PICTURE).forEach(k => ADD(k, k === 'c3-l11' ? 'start' : 'p', ['an', PICTURE[k]]));
Object.keys(TRAP).forEach(k => ADD(k, 'end', ['trap', TRAP[k]]));

/* ---------- pictures ---------- */
K.fig('walk', { h: 260, w: 480, label: 'Walking along a line', s: [['t', 'Parameter t', -1, 2, 0.1, 0.5]],
  draw(v, g) {
    g.axes({ x: [-3, 8], y: [-3.6, 9], pad: [10, 10, 10, 10] });
    const P = t => [1 + 3 * t, 0.5 + 4 * t];
    g.line(...P(-1), ...P(2), K.SOFT, 2); g.line(...P(0), ...P(1), K.GREEN, 6); g.arrow(...P(0), ...P(1), K.ORANGE, 2);
    g.dot(...P(0), K.ORANGE, 6); g.text(P(0)[0] + 0.4, P(0)[1] - 0.6, 't = 0', 'start'); g.text(P(1)[0] + 0.4, P(1)[1] - 0.3, 't = 1', 'start'); g.dot(...P(v.t), K.BLUE, 9);
    return ['Position (' + K.fmt(P(v.t)[0]) + ', ' + K.fmt(P(v.t)[1]) + '), distance walked ' + K.fmt(5 * Math.abs(v.t)), 'The direction ⟨3, 4⟩ has length 5, so distance = 5 × |t|. ' + (v.t < 0 ? 't is negative: you walked backwards, off the segment.' : v.t > 1 ? 't is above 1: you walked past the end of the green segment.' : 't is between 0 and 1: you are on the green segment.')];
  } });
K.fig('cof', { h: 190, label: 'Minor and sign of one entry', pick: [['i', 'Row', ['1', '2', '3']], ['j', 'Column', ['1', '2', '3']]],
  draw(v, g) {
    const A = [[2, 1, 3], [0, -1, 4], [5, 2, 1]], keep = A.filter((_, i) => i !== v.i).map(r => r.filter((_, j) => j !== v.j)), m = keep[0][0] * keep[1][1] - keep[0][1] * keep[1][0], s = (v.i + v.j) % 2 ? -1 : 1;
    g.px.text(95, 22, 'cross out one row and column', 'middle'); g.cells(A, 20, 34, 50, { color: (q, i, j) => (i === v.i && j === v.j ? K.ORANGE : K.BLUE), op: (q, i, j) => (i === v.i && j === v.j ? 0.5 : i === v.i || j === v.j ? 0.03 : 0.3) });
    g.px.text(290, 22, 'what is left', 'middle'); g.cells(keep, 240, 58, 50, { op: () => 0.3, color: () => K.BLUE });
    g.px.text(470, 22, 'signs', 'middle'); g.cells([[1, -1, 1], [-1, 1, -1], [1, -1, 1]], 395, 34, 50, { text: q => (q > 0 ? '+' : '−'), op: (q, i, j) => (i === v.i && j === v.j ? 0.5 : 0.08), color: () => K.ORANGE });
    return ['Minor = ' + K.fmt(m) + ', cofactor = ' + (s > 0 ? '+' : '−') + '(' + K.fmt(m) + ') = ' + K.fmt(s * m), 'This entry adds ' + K.fmt(A[v.i][v.j]) + ' × ' + K.fmt(s * m) + ' = ' + K.fmt(A[v.i][v.j] * s * m) + ' to the determinant. Go along any one row or column and add its three pieces: you always get ' + K.fmt(A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])) + '.'];
  } });
const STEPS = [
  [[[1, 2, 1, 4], [2, 5, 3, 11], [1, 3, 4, 13]], 'Start: the augmented matrix. The last column is the right side.', -1, 'x + 2y + z = 4 and two more equations'],
  [[[1, 2, 1, 4], [0, 1, 1, 3], [1, 3, 4, 13]], 'R2 − 2·R1: clear the 2 below the first pivot.', 1, 'Row 2 no longer contains x'],
  [[[1, 2, 1, 4], [0, 1, 1, 3], [0, 1, 3, 9]], 'R3 − R1: clear the other entry below the first pivot.', 2, 'Now only row 1 contains x'],
  [[[1, 2, 1, 4], [0, 1, 1, 3], [0, 0, 2, 6]], 'R3 − R2: clear the entry below the second pivot.', 2, 'Staircase reached. Row 3 says 2z = 6'],
  [[[1, 2, 1, 4], [0, 1, 1, 3], [0, 0, 1, 3]], 'R3 ÷ 2: make the last pivot 1.', 2, 'z = 3'],
  [[[1, 2, 0, 1], [0, 1, 0, 0], [0, 0, 1, 3]], 'Work upwards: R2 − R3 and R1 − R3.', 1, 'y = 0'],
  [[[1, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 3]], 'R1 − 2·R2. The left side is the identity.', 0, 'x = 1, y = 0, z = 3']
];
K.fig('elim', { h: 180, w: 460, label: 'Elimination, one move at a time', s: [['k', 'Move', 0, 6, 1, 0, x => (x ? x + ' of 6' : 'start')]],
  draw(v, g) {
    const [M, move, row, says] = STEPS[v.k];
    g.cells(M, 110, 14, 54, { op: (q, i, j) => (i === row ? 0.42 : j === 3 ? 0.16 : 0.08), color: (q, i, j) => (j === 3 ? K.ORANGE : K.BLUE) });
    g.px.line(270, 10, 270, 178, 'var(--ink)', 1.5);
    return [move, says + '. ' + (v.k ? '' : 'Before each move, say what you would do next.')];
  } });
K.fig('freefam', { h: 280, w: 480, label: 'A whole line of solutions', s: [['t', 'Free variable y = t', -2, 3, 0.25, 1]],
  draw(v, g) {
    g.axes({ x: [-3, 9], y: [-2.6, 3.6], xt: [-2, 0, 2, 4, 6, 8], yt: [-2, 0, 2], xl: 'x', yl: 'y' });
    const f = t => 4 - 2 * t; g.path([[f(-2.4), -2.4], [f(3.4), 3.4]], K.BLUE, 3); g.dot(4, 0, K.ORANGE, 7); g.arrow(4, 0, 2, 1, K.ORANGE, 3); g.dot(f(v.t), v.t, K.GREEN, 9);
    return ['(x, y) = (4, 0) + ' + K.fmt(v.t) + '·(−2, 1) = (' + K.fmt(f(v.t)) + ', ' + K.fmt(v.t) + ')', 'Both x + 2y = 4 and 2x + 4y = 8 hold here: ' + K.fmt(f(v.t)) + ' + 2·(' + K.fmt(v.t) + ') = 4. Choose y freely and x is forced. One fixed point plus any amount of one direction gives every solution.'];
  } });
K.fig('ill', { h: 300, w: 480, label: 'Two almost parallel lines', s: [['e', 'How much the slopes differ', 0.05, 1, 0.05, 0.1], ['d', 'Nudge line 2 up by', 0, 0.2, 0.02, 0]],
  draw(v, g) {
    g.axes({ x: [-5, 5], y: [-3, 5], xt: [-4, -2, 0, 2, 4], yt: [-2, 0, 2, 4] });
    const x0 = 1, x = x0 - v.d / v.e; g.curve(t => 0.4 * t + 1, K.BLUE, 3); g.curve(t => (0.4 + v.e) * (t - x0) + 1.4 + v.d, K.ORANGE, 3);
    g.dot(1, 1.4, K.MUTED, 5); if (Math.abs(x) < 5) g.dot(x, 0.4 * x + 1, K.GREEN, 9);
    return ['The crossing moved by ' + K.fmt(Math.abs(x - 1)) + ' in x', v.d === 0 ? 'Now nudge line 2 by a tiny amount and watch the green crossing point.' : 'A nudge of ' + K.fmt(v.d) + ' was multiplied by ' + K.fmt(1 / v.e, 1) + '. The closer the slopes, the bigger the multiplier. That number is what conditioning measures.'];
  } });
K.fig('order2', { h: 280, w: 480, label: 'Two maps in both orders', pick: [['o', 'Order', ['turn 90°, then stretch x by 2', 'stretch x by 2, then turn 90°']]],
  draw(v, g) {
    g.axes({ x: [-4.6, 4.6], y: [-0.6, 4.8], pad: [10, 10, 10, 10] });
    const F = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.6], [0.4, 1.6], [0.4, 1.2], [0.9, 1.2], [0.9, 0.8], [0.4, 0.8], [0.4, 0], [0, 0]], R1 = ([x, y]) => [-y, x], S2 = ([x, y]) => [2 * x, y];
    g.path(F, K.MUTED, 2, '5 4'); g.path(F.map(p => (v.o ? R1(S2(p)) : S2(R1(p)))), v.o ? K.ORANGE : K.BLUE, 3.5);
    return [v.o ? 'Turn × Stretch = [0 −1; 2 0]' : 'Stretch × Turn = [0 −2; 1 0]', 'The dashed F is the start. ' + (v.o ? 'Stretched first, the F got wide, and the turn then made that width into height.' : 'Turned first, the F lay on its back, and the stretch then pulled its height sideways.') + ' Same two moves, different results: AB is not BA.'];
  } });
K.sort('outcome', ['one solution', 'none', 'infinitely many'], [
  ['x + y = 3 and x − y = 1', 0, 'Different slopes cross once, at (2, 1).'],
  ['x + y = 3 and 2x + 2y = 6', 2, 'The second line is the first one doubled. Same line.'],
  ['x + y = 3 and 2x + 2y = 7', 1, 'Same slope, different line. They never meet.'],
  ['Last row after elimination: [0 0 | 4]', 1, 'It says 0 = 4.'],
  ['3 unknowns, 2 pivots, no contradiction', 2, 'One free variable, so a whole line of answers.'],
  ['3 unknowns, 3 pivots, no contradiction', 0, 'Every unknown is forced.'],
  ['Ax = 0 with det A = 5', 0, 'Only the zero vector.'],
  ['Ax = 0 with det A = 0', 2, 'Zero always works, and now there are others too.']
]);
K.order('gauss', ['Write the augmented matrix [A | b]', 'Find a nonzero pivot in the first column (swap rows if needed)', 'Clear everything below that pivot', 'Move to the next column and the next row, and repeat', 'Check for a contradiction row such as [0 0 0 | 5]', 'Solve from the bottom row upwards']);
K.sort('keeps', ['always kept', 'can change'], [
  ['Straight lines stay straight', 0, 'Every affine map does this.'],
  ['Parallel lines stay parallel', 0, 'The shift does not matter and the matrix treats equal directions equally.'],
  ['The midpoint of a segment stays the midpoint', 0, 'Ratios along a line survive.'],
  ['Lengths', 1, 'A stretch changes them.'],
  ['Right angles', 1, 'A shear destroys them.'],
  ['Area', 1, 'It is multiplied by |det A|.'],
  ['The origin stays where it is', 1, 'Only when b = 0.']
]);
ADD('c1-l4', 'rule', ['viz', 'walk', R`Slide $t$ and compare the position with the distance.`]);
ADD('c1-l6', 'rule', ['viz', 'k_dot', R`Guess the sign before you turn the blue arrow past 90°.`]);
ADD('c2-l4', 'rule', ['viz', 'cof', R`Pick an entry. See what is crossed out, what is left, and which sign it gets.`]);
ADD('c3-l2', 'last', ['h', 'Sort these systems'], ['viz', 'outcome', '']);
ADD('c3-l5', 'rule', ['viz', 'elim', R`Move the slider one step at a time. Predict the next row before you look.`]);
ADD('c3-l5', 'last', ['h', 'Put the method in order'], ['viz', 'gauss', '']);
ADD('c3-l7', 'rule', ['viz', 'freefam', R`The system $x+2y=4$, $2x+4y=8$ has a free variable. Slide it.`]);
ADD('c3-l12', 'rule', ['viz', 'k_fit', R`Four points, no line through all of them. Find the line with the smallest total square.`]);
ADD('c4-l1', 'rule', ['viz', 'k_matmul', R`Choose one entry of the answer and see which row and column make it.`]);
ADD('c4-l11', 'rule', ['viz', 'ill', R`Make the slopes almost equal, then give one line a tiny nudge.`]);
ADD('c5-l4', 'last', ['h', 'Kept or changed?'], ['viz', 'keeps', '']);
ADD('c5-l5', 'rule', ['viz', 'order2', R`Two easy moves. Guess the picture for each order first.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c1-l4', 'start', ['h', 'First with small numbers'], ['p', R`Start at $P = (1, 0, 0)$ and walk with the stride $\mathbf v = (0, 3, 4)$. One stride is $\sqrt{9 + 16} = 5$ long. After half a stride you are halfway to $Q = (1, 3, 4)$. After one stride you are at $Q$. After two strides you are past $Q$ and have walked $10$. So $t$ counts strides, and the distance is strides times stride length.`]);
ADD('c4-l4', 'start', ['h', 'First with small numbers'], ['p', R`First with a single number. Write $[\,5 \mid 1\,]$ and divide the row by $5$: $[\,1 \mid 0.2\,]$. The left side became $1$ and the right side became $\frac15$, the inverse of $5$. With a matrix you do the same: turn the left side into $I$, and the inverse appears on the right.`]);
ADD('c5-l1', 'start', ['h', 'First with small numbers'], ['p', R`Suppose $(1, 0)$ is sent to $(2, 1)$ and $(0, 1)$ is sent to $(0, 3)$. Where does $(3, 2)$ go? It is 3 steps of the first kind and 2 of the second. So it lands at $3(2, 1) + 2(0, 3) = (6, 9)$. Two facts told you everything. Those two facts are the columns of the matrix.`]);
ADD('c4-l1', 'start', ['h', 'First with small numbers'], ['p', R`Two shops sell milk and bread. Shop 1 asks $1$ and $2$, shop 2 asks $3$ and $4$. You have two shopping lists: 5 milk and 7 bread, or 6 milk and 8 bread. List 1 in shop 1 costs $1\cdot5 + 2\cdot7 = 19$. The table of all four costs <b>is</b> the matrix product: shops are the rows, lists are the columns.`]);
ADD('c4-l3', 'start', ['h', 'First with small numbers'], ['p', R`You solve $5x = 20$ by multiplying both sides by $\frac15$. For matrices, $A^{-1}$ plays the part of $\frac15$. One difference: the side matters. Multiply from the <b>left</b> on both sides, because $A^{-1}A$ gives $I$, while $\mathbf b A^{-1}$ does not even fit.`]);
}
