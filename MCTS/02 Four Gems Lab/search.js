// The simulator, the opponent, and the source viewer all use these functions.
const Gems = (() => {
  function randomStream(seed) {
    let x = seed;
    return function draw() {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
  }

  // A key records moves. "12" means I took one, then my opponent took two.
  function remaining(key, start) {
    let left = start;
    for (const move of key) left -= Number(move);
    return left;
  }

  function children(key, start) {
    const left = remaining(key, start);
    if (left === 0) return [];
    return left === 1 ? [key + '1'] : [key + '1', key + '2'];
  }

  function scores(tree, key, c, start) {
    const me = key.length % 2 === 0;
    return children(key, start).map(child => {
      const { wins, visits } = tree[child];
      const rate = wins / visits;
      const value = me ? rate : 1 - rate;
      const bonus = c * Math.sqrt(Math.log(tree[key].visits) / visits);
      return { child, value, bonus, score: value + bonus };
    });
  }

  function select(tree, c, start) {
    const path = [''];
    const decisions = [];
    let key = '';
    while (remaining(key, start) > 0) {
      const options = children(key, start);
      if (options.some(child => !tree[child])) break;
      const rows = scores(tree, key, c, start);
      const best = rows.reduce((a, b) => b.score > a.score ? b : a);
      decisions.push({ key, rows, choice: best.child });
      key = best.child;
      path.push(key);
    }
    return { path, decisions };
  }

  function expand(tree, path, start) {
    const options = children(path.at(-1), start);
    const child = options.find(key => !tree[key]);
    if (child === undefined) return null;
    tree[child] = { visits: 0, wins: 0 };
    path.push(child);
    return child;
  }

  function simulate(key, draw, start) {
    const temporary = [];
    while (remaining(key, start) > 0) {
      const moves = children(key, start);
      key = moves[Math.floor(draw() * moves.length)];
      temporary.push(key);
    }
    // The first player moves on turns 1, 3, ... and wins on an odd last turn.
    return { temporary, won: key.length % 2 === 1 };
  }

  function backup(tree, path, won) {
    for (let i = path.length - 1; i >= 0; i--) {
      const node = tree[path[i]];
      node.visits++;
      if (won) node.wins++;
    }
  }

  function recommend(tree, start) {
    const tried = children('', start).filter(key => tree[key]?.visits);
    if (!tried.length) return null;
    return tried.reduce((a, b) => tree[b].visits > tree[a].visits ? b : a);
  }

  function search(rounds, seed = 1, c = 1.4, start = 4) {
    const tree = { '': { visits: 0, wins: 0 } };
    const draw = randomStream(seed);
    let before, trace;
    for (let i = 1; i <= rounds; i++) {
      if (i === rounds) before = structuredClone(tree);
      const { path, decisions } = select(tree, c, start);
      const added = expand(tree, path, start);
      const { temporary, won } = simulate(path.at(-1), draw, start);
      backup(tree, path, won);
      trace = { path, decisions, added, temporary, won };
    }
    return { tree, before, trace, move: recommend(tree, start) };
  }

  return { randomStream, remaining, children, scores, select, expand, simulate,
    backup, recommend, search };
})();
if (typeof module !== 'undefined') module.exports = Gems;
