// Extra pictures and games, added to the lessons in c1.js to c5.js.
{
const { fmt } = K;
K.fig('rshape', { h: 260, label: 'The same twelve numbers in other shapes', pick: [['k', 'Shape', ['(12,)', '(2, 6)', '(3, 4)', '(4, 3)', '(6, 2)', '(2, 2, 3)'], 2]],
  draw(v, g) {
    const S = [[1, 12], [2, 6], [3, 4], [4, 3], [6, 2], [2, 6]][v.k], col = i => (i < 4 ? K.BLUE : i < 8 ? K.GREEN : K.ORANGE), z = 40;
    g.px.text(12, 18, 'in memory: one row, always the same order', 'start'); g.cells([Array.from({ length: 12 }, (_, i) => i)], 12, 26, z, { color: q => col(q), op: () => 0.35, d: 0 });
    if (v.k === 5) [0, 1].forEach(b => { g.px.text(12 + b * 170, 90, 'x[' + b + ']', 'start'); g.cells([0, 1].map(i => [0, 1, 2].map(j => b * 6 + i * 3 + j)), 12 + b * 170, 98, z, { color: q => col(q), op: () => 0.35, d: 0 }); });
    else g.cells(Array.from({ length: S[0] }, (_, i) => Array.from({ length: S[1] }, (_, j) => i * S[1] + j)), 12, S[0] > 4 ? 72 : 90, S[0] > 4 ? 30 : z, { color: q => col(q), op: () => 0.35, d: 0 });
    return ['Every shape holds 12 numbers', 'reshape only changes where the row is cut. The numbers never change their order in memory. That is why reshape(4, 3) of a (3, 4) tensor is not its transpose.'];
  } });
K.fig('slicer', { h: 90, label: 'start, stop, step', s: [['a', 'start', 0, 11, 1, 2], ['b', 'stop', 0, 14, 1, 9], ['k', 'step', 1, 5, 1, 2]],
  draw(v, g) {
    const on = i => i >= v.a && i < v.b && (i - v.a) % v.k === 0, L = Array.from({ length: 12 }, (_, i) => i).filter(on); g.cells([Array.from({ length: 12 }, (_, i) => i)], 12, 20, 50, { op: q => (on(q) ? 0.5 : 0.07), d: 0 });
    return ['x[' + v.a + ':' + v.b + ':' + v.k + '] → ' + (L.length ? L.join(', ') : 'empty'), 'The start is included, the stop is not. ' + (v.b > 12 ? 'A stop beyond the end is no error.' : !L.length ? 'If the start is not before the stop, you get an empty tensor and no error.' : 'You get ' + L.length + ' entries.')];
  } });
K.fig('joiner', { h: 230, label: 'cat and stack', pick: [['k', 'Operation', ['cat, dim=0', 'cat, dim=1', 'stack, dim=0', 'stack, dim=1']]],
  draw(v, g) {
    const A = [[1, 1, 1], [1, 1, 1]], z = 34, P = [[[0, 0], [0, 2 * z]], [[0, 0], [3 * z, 0]], [[0, 0], [3 * z + 26, 0]], null][v.k];
    [0, 1].forEach(i => { g.px.text(20 + i * 120, 22, 'AB'[i] + ' (2, 3)', 'start', true); g.cells(A, 20 + i * 120, 32, z, { color: () => (i ? K.ORANGE : K.BLUE), op: () => 0.45, show: false }); }); g.px.text(290, 70, '→', 'middle', true, 20);
    if (P) P.forEach(([x, y], i) => g.cells(A, 330 + x, 32 + y, z, { color: () => (i ? K.ORANGE : K.BLUE), op: () => 0.45, show: false }));
    else [0, 1].forEach(i => { g.px.text(330 + i * 132, 22, 'row pair ' + i, 'start'); g.cells([[0, 0, 0], [1, 1, 1]], 330 + i * 132, 32, z, { color: q => (q ? K.ORANGE : K.BLUE), op: () => 0.45, show: false }); });
    return [['cat dim 0 → (4, 3)', 'cat dim 1 → (2, 6)', 'stack dim 0 → (2, 2, 3)', 'stack dim 1 → (2, 2, 3)'][v.k], ['More rows. The number of columns must agree.', 'Longer rows. The number of rows must agree.', 'Two sheets on top of each other: a new first axis tells you which tensor.', 'The new axis sits in the middle: entry [i, 0] is row i of A and [i, 1] is row i of B. Same shape as before here, but another order.'][v.k]];
  } });
K.fig('masker', { h: 80, label: 'A boolean mask', s: [['t', 'Threshold', -3, 5, 0.5, 1]], pick: [['k', 'Expression', ['x[x > t]', 'torch.where(x > t, x, 0)']]],
  draw(v, g) {
    const X = [2, -1, 4, 0, 1.5, -2, 3, 0.5]; g.cells([v.k ? X.map(x => (x > v.t ? x : 0)) : X], 100, 20, 52, { op: (q, i, j) => (X[j] > v.t ? 0.5 : 0.06), d: 1 }); const L = X.filter(x => x > v.t);
    return [v.k ? 'Shape stays (8,)' : 'Result: [' + L.join(', ') + '], shape (' + L.length + ',)', v.k ? 'where keeps every position and replaces the ones that fail the test.' : 'The mask picks entries, so the size of the result depends on the data. The result is a copy.'];
  } });
K.order('looporder', ['optimizer.zero_grad()', 'pred = model(x)', 'loss = loss_fn(pred, y)', 'loss.backward()', 'optimizer.step()']);
K.sort('viewcopy', ['shares memory', 'makes a copy'], [
  ['x[2:5]', 0, 'A slice is a view.'], ['x[[0, 2]]', 1, 'A list of positions cannot be described by strides.'], ['x[x > 0]', 1, 'A boolean mask picks irregular positions.'], ['x.T', 0, 'Only the strides are swapped.'], ['x.clone()', 1, 'That is what clone is for.'], ['x.view(3, 4)', 0, 'It shares memory, or raises an error.'], ['x.expand(5, 3)', 0, 'It uses stride 0. Nothing is repeated in memory.'], ['x.repeat(5, 1)', 1, 'It really writes the numbers again.']
]);
ADD('c2-l1', 'rule', ['viz', 'k_matmul', R`This is what <code>@</code> does. Pick one entry of the result.`]);
ADD('c3-l1', 'rule', ['viz', 'rshape', R`Change the shape and follow the colours.`]);
ADD('c4-l2', 'rule', ['viz', 'slicer', R`Predict the result, then read it.`]);
ADD('c4-l4', 'rule', ['viz', 'masker', R`Move the threshold. Compare picking with replacing.`]);
ADD('c4-l6', 'last', ['h', 'View or copy?'], ['viz', 'viewcopy', '']);
ADD('c4-l8', 'rule', ['viz', 'joiner', R`Four ways to join two tensors of shape $(2, 3)$.`]);
ADD('c5-l3', 'rule', ['viz', 'k_chain', R`What <code>backward()</code> does with a tiny model.`]);
ADD('c5-l4', 'rule', ['viz', 'k_gd', R`One slider too far and the loss explodes.`]);
ADD('c5-l5', 'last', ['h', 'Put the loop in order'], ['viz', 'looporder', '']);
}
