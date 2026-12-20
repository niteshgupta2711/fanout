// Keep the workbook's content in the engine's standard block format.
window.llmLesson = function llmLesson(id, lv, title, goal, text, analogy, rule, setup, steps, trap, check, figure) {
  return { id, lv, title, goal, b: [
    ['p', text], ['an', analogy], ['rule', 'The rule', rule],
    ...(figure ? [['viz', ...figure]] : []), ['ex', 'Work it out', setup, steps], ['trap', trap], ['ck', check]
  ] };
};

window.llmNumber = (q, a, hint, sol, ...miss) => ({ k: 'num', q, a, hint, sol, miss });
window.llmChoice = (q, hint, sol, correctIndex, ...options) => ({
  k: 'choice', q, hint, sol, o: options.map(([label, feedback], i) => [label, i === correctIndex, feedback])
});
