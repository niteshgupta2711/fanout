// Extra pictures and games, added to the lessons in c1.js to c5.js.
{
K.fig('rankbox', { h: 250, label: 'Where the rank goes', s: [['m', 'Rows m (size of the outputs)', 1, 8, 1, 4], ['c', 'Columns n (size of the inputs)', 1, 8, 1, 6], ['k', 'Try a rank r', 0, 8, 1, 2]],
  draw(v, g) {
    const k = Math.min(v.k, v.m, v.c), u = 58, bar = (y, tot, name, a, b, ca) => {
      g.px.text(14, y - 10, name, 'start', true); g.px.rect(14, y, u * k - 3, 42, ca, null, 0.45); g.px.rect(14 + u * k, y, u * (tot - k) - 3, 42, K.ORANGE, null, 0.35);
      if (k) g.px.text(14 + u * k / 2, y + 26, a + ' ' + k); if (tot > k) g.px.text(14 + u * (k + (tot - k) / 2), y + 26, b + ' ' + (tot - k));
    };
    bar(40, v.c, 'Input space ℝ' + String(v.c).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), 'row space', 'null', K.BLUE); bar(140, v.m, 'Output space ℝ' + String(v.m).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), 'column space', 'left null', K.GREEN);
    g.px.text(14, 232, 'Green and blue always have the same width: the rank.', 'start');
    return ['Rank ' + k + ' + nullity ' + (v.c - k) + ' = ' + v.c + ' columns', (v.k > k ? 'The rank cannot be more than ' + k + ' here: it is limited by both rows and columns. ' : '') + (k === v.c ? 'Nullity 0: no two inputs share an output.' : 'Nullity ' + (v.c - k) + ': whole families of inputs give the same output.') + ' ' + (k === v.m ? 'The column space fills the output space, so every b can be reached.' : 'Some b cannot be reached.')];
  } });
K.sort('issub', ['a subspace', 'not a subspace'], [
  ['All (x, y) with y = 2x', 0, 'A line through the origin.'],
  ['All (x, y) with y = 2x + 1', 1, 'The zero vector is missing.'],
  ['All (x, y) with x ≥ 0', 1, 'Multiply (1, 0) by −1 and you leave the set.'],
  ['All (x, y) with xy = 0', 1, '(1, 0) + (0, 1) = (1, 1) is outside.'],
  ['All x with Ax = 0', 0, 'This is the null space.'],
  ['All x with Ax = b, where b is not 0', 1, 'It is a shifted copy of the null space, without the zero vector.'],
  ['All polynomials p with p(3) = 0', 0, 'Sums and multiples still vanish at 3.'],
  ['All 2 by 2 matrices with determinant 0', 1, 'Add [1 0; 0 0] and [0 0; 0 1]: you get I, with determinant 1.'],
  ['Only the zero vector', 0, 'The smallest subspace.']
]);
K.order('findbasis', ['Put the vectors into a matrix as columns', 'Row reduce the matrix', 'Mark the pivot columns', 'Go back to the ORIGINAL matrix', 'Take the original columns in the marked positions']);
ADD('c1-l2', 'rule', ['viz', 'k_dot', R`Guess the sign first. Then turn the blue arrow past 90°.`]);
ADD('c2-l4', 'last', ['h', 'Subspace or not?'], ['viz', 'issub', '']);
ADD('c3-l3', 'last', ['h', 'Put the method in order'], ['viz', 'findbasis', '']);
ADD('c4-l7', 'rule', ['viz', 'rankbox', R`Change the rank and see where every dimension goes.`]);
ADD('c5-l1', 'rule', ['viz', 'rankbox', R`All four subspaces at once. Try a tall matrix, then a wide one.`, { m: 5, c: 3, k: 2 }]);
ADD('c5-l5', 'rule', ['viz', 'k_circle', R`The two arrows show the output directions the SVD finds. Make one stretch zero.`]);

// A way in with small numbers, for lessons that begin with symbols.
ADD('c3-l8', 'start', ['h', 'First with small numbers'], ['p', R`Use the two directions $(1, 1)$ and $(1, -1)$. <b>From coordinates to the vector:</b> coordinates $(3, 2)$ mean $3(1,1) + 2(1,-1) = (5, 1)$. You only multiply and add. <b>Back again:</b> for $(5, 1)$ you must find $c_1 + c_2 = 5$ and $c_1 - c_2 = 1$. This is a small system, and it gives $3$ and $2$.`]);
ADD('c3-l4', 'start', ['h', 'First with small numbers'], ['p', R`Take the columns $(1, 2)$, $(3, 1)$ and $(5, 5)$. The RREF is $\begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & 1 \end{bmatrix}$. Read its third column from top to bottom: “2 of the first, 1 of the second”. Test it on the original columns: $2(1, 2) + 1(3, 1) = (5, 5)$ ✓.`]);
}
