{
  window.META = {
    title: 'Four Gems Lab',
    headline: 'Play a tiny game, trace every simulation and see exactly why the search changes its mind.',
    key: 'fanout-mcts-four-gems-v1'
  };
}

// Each lesson has one worked example and a check. The optional demo is a
// one-based step in the simulator's repeatable seed-1 run.
{
  window.unit = (n, lv, title, idea, analogy, rule, setup, steps, warning,
      question, right, explanation, wrong, correction, hint, demo) => {
    const options = [[right,true,explanation],[wrong,false,correction]];
    if ([1,4,5,7].includes(n)) options.reverse();
    return {
      id:'l'+n, lv, title, goal:rule, demo,
      b:[['p',idea],['an',analogy],['rule','The rule',rule],
        ['ex','Work it out',setup,steps],['trap',warning],
        ['ck',{k:'choice',q:question,o:options,hint,sol:right+'. '+explanation}]]
    };
  };
}
