// Extra pictures and games, added to the lessons in c1.js to c9.js.
{
const { fmt } = K;
K.sort('factstyle', ['fine-tune', 'put it in the context', 'fix the prompt or the data first'], [
  ['The model must always answer in our short house style', 0, 'A stable behaviour that appears in every answer.'], ['Prices that change every week', 1, 'Facts that change belong in the context.'], ['The prompt never says which format is wanted', 2, 'Ask clearly before you train.'], ['Two annotators label the same ticket differently', 2, 'Training on contradictions teaches noise.'], ['Classify support tickets into our 12 fixed categories, prompts reach only 80%', 0, 'A narrow, stable task with a measured gap.'], ['Answer questions about yesterday’s meeting', 1, 'The model cannot know it. Give it the notes.'], ['A small, cheap model should copy what a large one does well', 0, 'Training data can be made with the large one, if its terms allow it.']
]);
K.fig('clipper', { h: 270, w: 420, label: 'Cutting the length, keeping the direction', s: [['a', 'Gradient, part 1', -6, 6, 0.5, 4], ['b', 'Gradient, part 2', -6, 6, 0.5, 3], ['m', 'Maximum norm', 0.5, 6, 0.5, 2]],
  draw(v, g) {
    const L = Math.hypot(v.a, v.b), k = L > v.m ? v.m / L : 1; g.axes({ x: [-8, 8], y: [-6.4, 6.4], pad: [8, 8, 8, 8] }); const C = Array.from({ length: 73 }, (_, i) => [v.m * Math.cos(i * Math.PI / 36), v.m * Math.sin(i * Math.PI / 36)]); g.path(C, K.GREEN, 1.5); g.arrow(0, 0, v.a, v.b, K.ORANGE, 2.5); g.arrow(0, 0, v.a * k, v.b * k, K.BLUE, 4); g.legend([['before', K.ORANGE], ['after', K.BLUE]], 14, 12);
    return ['Norm ' + fmt(L) + ' → ' + fmt(Math.min(L, v.m)), k < 1 ? 'Everything is multiplied by ' + fmt(k) + '. The arrow still points the same way, only the step is shorter.' : 'Inside the circle nothing happens. Clipping only stops rare, huge steps.'];
  } });
K.fig('rankfit', { h: 250, label: 'What a low-rank update can copy', s: [['r', 'Rank of the update', 1, 6, 1, 1]], pick: [['k', 'Change that is needed', ['one common direction', 'a smooth mix', 'every entry different']]],
  draw(v, g) {
    const S = [[10, 0.6, 0.3, 0.2, 0.1, 0.05], [8, 5, 3, 1.5, 0.8, 0.4], [5, 4.8, 4.6, 4.3, 4.1, 4]][v.k], T = K.dot(S, S), on = S.slice(0, v.r), c = K.dot(on, on) / T; g.axes({ x: [0.4, 6.6], y: [0, 10.8], yt: [0, 5, 10], xt: [1, 2, 3, 4, 5, 6], xl: 'direction', yl: 'strength of the change' }); S.forEach((x, i) => g.bar(i + 1, x, i < v.r ? K.BLUE : K.SOFT, 0.6, fmt(x)));
    return [fmt(100 * c, 1) + '% of the change is captured', ['Rank 1 is already enough. Many fine-tuning tasks look like this: one behaviour, pushed in one way.', 'Each further rank adds less. That is why ranks of 8 to 32 are usual.', 'No small rank copies this. Here full fine-tuning, or a much higher rank, is needed.'][v.k]];
  } });
K.fig('pref', { h: 250, label: 'From a score gap to a preference', s: [['d', 'Score of A minus score of B', -5, 5, 0.1, 1]],
  draw(v, g) {
    const f = x => 1 / (1 + Math.exp(-x)); g.axes({ x: [-5, 5], y: [0, 1], xt: [-4, -2, 0, 2, 4], yt: [0, 0.5, 1], xl: 'score gap', yl: 'chance that people prefer A' }); g.curve(f, K.BLUE, 3); g.dot(v.d, f(v.d), K.ORANGE, 8);
    return [fmt(100 * f(v.d), 1) + '% prefer A, loss ' + fmt(-Math.log(f(v.d))), 'If A was the chosen answer, the loss pushes the gap up. The push is ' + fmt(1 - f(v.d)) + ': strong when the order is wrong, almost nothing when it is already clear.'];
  } });
K.fig('curves', { h: 260, label: 'Training and validation loss', pick: [['k', 'What do you see?', ['healthy', 'overfitting', 'learning rate too high', 'too little training']]],
  draw(v, g) {
    const w = x => 0.06 * Math.sin(x * 2.1) + 0.05 * Math.sin(x * 5.3), T = [x => 0.5 + 2 * Math.exp(-x / 2.2), x => 0.1 + 2.4 * Math.exp(-x / 2), x => 1.7 + 0.5 * Math.sin(x * 2.9) + 0.35 * Math.sin(x * 7), x => 2.5 - 0.06 * x][v.k], V = [x => 0.65 + 1.9 * Math.exp(-x / 2.2), x => 0.75 + 1.8 * Math.exp(-x / 1.6) + 0.013 * x * x, x => 1.9 + 0.45 * Math.sin(x * 2.9 + 0.5) + 0.3 * Math.sin(x * 7), x => 2.55 - 0.055 * x][v.k];
    g.axes({ x: [0, 10], y: [0, 3], xt: [0, 5, 10], yt: [0, 1, 2, 3], xl: 'training progress', yl: 'loss' }); g.curve(x => T(x) + w(x), K.BLUE, 2.5); g.curve(V, K.ORANGE, 3); g.legend([['training', K.BLUE], ['validation', K.ORANGE]], 14, 420);
    return [['Both fall and flatten together', 'Validation turns up while training keeps falling', 'Both jump around and do not settle', 'Both are still falling slowly'][v.k], ['Stop when the validation loss no longer improves.', 'Go back to the checkpoint at the lowest orange point. More or cleaner data helps, or fewer epochs.', 'Lower the learning rate by a factor of 3 to 10, and check warm-up and clipping.', 'Train longer or raise the learning rate a little.'][v.k] + ' (Drawn examples.)'];
  } });
K.order('recipe', ['Measure the prompt-only baseline on a fixed test set', 'Clean, deduplicate and split the data by group', 'Look at decoded examples with their labels', 'Overfit 10 examples as a test of the pipeline', 'Train a small LoRA run with a validation curve', 'Compare with the baseline on the same cases', 'Save adapter, settings and data version together']);
K.order('release', ['Load the saved model in a fresh process and compare a few answers', 'Run the full test set and the safety checks', 'Shadow: answer real requests, show nobody', 'Canary: a small share of real users', 'Raise the share while quality and errors stay fine', 'Keep the old version ready to switch back']);
ADD('c1-l5', 'last', ['h', 'What would you do?'], ['viz', 'factstyle', '']);
ADD('c2-l4', 'end', ['viz', 'k_gd', R`One update after another, on a loss you can see.`]);
ADD('c3-l10', 'end', ['viz', 'rankfit', R`Choose what has to change, then the rank.`]);
ADD('c6-l8', 'end', ['viz', 'clipper', R`Make the gradient longer than the limit.`]);
ADD('c6-l10', 'end', ['viz', 'curves', R`Learn these four shapes by heart.`]);
ADD('c6-l14', 'last', ['h', 'Put the recipe in order'], ['viz', 'recipe', '']);
ADD('c7-l2', 'end', ['viz', 'pref', R`Move the gap and read the preference.`]);
ADD('c9-l9', 'last', ['h', 'Put the release in order'], ['viz', 'release', '']);
}
