(() => {
'use strict';
const $ = id => document.getElementById(id);
const main = $('main');
const modal = $('details');
const shapes = {
  tree:'M12 8v4M5 16v-4h14v4 M9 2h6v6H9z M2 16h6v6H2z M16 16h6v6h-6z',
  game:'M9 7h6c2-3 5-2 6 2l1 8c.4 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.4 1-4-2l1-8c1-4 4-5 6-2Z M6 11h4 M8 9v4 M16 12h.2 M18 10h.2',
  book:'M12 6C9 4 5 4 2 5v15c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v15',
  code:'m7 7-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
  review:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l3 2',
  reset:'M3 11a9 9 0 1 1 2 7 M3 5v6h6',
  tune:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0 M12 11v5 M12 7.5v.25',
  select:'m4 3 16 7-7 3-3 7z M13 13l7 7',
  expand:'M12 4v16M4 12h16',
  roll:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6Q3 3 6 3 M7.5 7.5h.2 M16.5 16.5h.2 M12 12h.2 M7.5 16.5h.2 M16.5 7.5h.2',
  up:'M12 21V3m-7 7 7-7 7 7',
  check:'m4 12 5 5L20 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'m15 5-7 7 7 7',
  next:'m9 5 7 7-7 7',
  play:'M6 4v16l13-8z',
  pause:'M8 5v14M16 5v14',
  close:'M5 5l14 14M19 5 5 19',
  cup:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v5m-5 1h10',
  calc:'M5 2h14v20H5z M8 6h8 M9 11h.2 M15 11h.2 M9 15h.2 M15 15h.2 M9 18h.2 M15 18h.2'
};
function icon(name) {
  return `<svg aria-hidden="true" class="ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="${shapes[name]}"/></svg>`;
}
const pile = count => `<span class="pile" aria-hidden="true">${'<svg class="gem" viewBox="0 0 54 49"><use href="#gem"/></svg>'.repeat(count)}</span>`;
const button = (action, text, cls = 'btn', attrs = '') => `<button class="${cls}" data-do="${action}" ${attrs}>${text}</button>`;
const square = (action, text, image, disabled = false) => button(action, icon(image), 'btn icon-btn', `title="${text}" aria-label="${text}" ${disabled?'disabled':''}`);
const tabs = [['home','tree','Simulator'],['play','game','Play'],['guide','book','Lessons'],['code','code','Code']];
$('tabs').innerHTML = tabs.map(([route, pic, name]) => `<a href="#${route}">${icon(pic)}${name}</a>`).join('');
function intro(title, lead, actions = '') {
  return `<div class="intro"><div><h1>${title}</h1><p>${lead}</p></div><div class="actions row">${actions}</div></div>`;
}
function show(title, html) {
  pause();
  modal.innerHTML = `<div class="row between"><h2 id="dialog-title">${title}</h2>${button('close',icon('close'),'close','aria-label="Close"')}</div>${html}`;
  modal.showModal();
}
function table(head, rows) {
  return `<table><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(([active,...cells])=>`<tr class="${active?'best':''}">${cells.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

const limit = 10000;
let seed = 1, c = 1.4, cursor = 0, furthest = 0, speed = 2800, timer = null;
let round, phase, done, game, tree, route;
const names = ['Selection','Expansion','Simulation','Backpropagation'];
const pics = ['select','expand','roll','up'];
const stones = key => Gems.remaining(key, 4);
const turn = key => key.length % 2 ? 'Rival' : 'You';
const where = key => key ? key.split('').join(' → ') : 'Start';
const fmt = n => Number(n.toFixed(4)).toString();
const percent = (wins, visits) => visits ? +(100*wins/visits).toFixed(1)+'%' : '—';
const count = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
const empty = {wins:0,visits:0};

function setFrame() {
  round = Math.floor(cursor/4) + 1;
  phase = cursor % 4;
  done = round - (phase < 3 ? 1 : 0);
  game = Gems.search(round, seed, c);
  tree = phase === 3 ? game.tree : {...game.before};
  if (phase >= 1 && phase < 3 && game.trace.added) tree[game.trace.added] = empty;
}
function position(key) {
  return stones(key) ? `${turn(key)} · ${stones(key)} left` : (key.length%2 ? 'You win' : 'Rival wins');
}

// The first two levels show the legal choices, even before they are stored.
// More distant positions appear only when the search actually reaches them.
function diagram() {
  const {path,temporary,added} = game.trace;
  const active = phase === 0 && added ? path.slice(0,-1) : path;
  const ghost = phase === 2 ? temporary : [];
  const visible = new Set(['','1','2','11','12','21','22',...Object.keys(tree),...ghost]);
  const max = Math.max(...[...visible].map(key=>key.length));
  const narrow = $('plot').clientWidth < 510;
  const compact = max > 2;
  const w = narrow ? 374 : 720;
  const gap = compact ? 96 : narrow ? 124 : 137;
  const top = compact ? 38 : 56;
  const h = top + gap*max + (compact ? 38 : 45);
  const columns = {'':.5,1:.25,2:.75,11:.125,12:.375,21:.625,22:.875,111:.11,112:.347,121:.585,211:.822,1111:.11};
  function point(key) {
    const depth = key.length;
    const width = narrow ? [164,129,85,79,79][depth] : [203,159,128,118,118][depth];
    const x = Math.max(width/2+1, w*columns[key]);
    return {x,y:top+gap*depth, width, height:compact ? 70 : [102,88,78][depth]};
  }
  const at = (x,y) => `left:${100*x/w}%;top:${100*y/h}%`;
  let lines = '', cards = '', labels = '';
  for (const key of visible) {
    const {x,y,width,height} = point(key);
    const data = tree[key];
    const state = active.includes(key) ? 'active' : ghost.includes(key) ? 'temporary' : data ? 'saved' : 'future';
    const n = stones(key);
    if (key) {
      const parent = point(key.slice(0,-1));
      const mid = (parent.y+parent.height/2+y-height/2)/2;
      lines += `<path class="edge ${state}" d="M${parent.x} ${parent.y} C${parent.x} ${mid+13}, ${x} ${mid-13}, ${x} ${y}"/>`;
      const tx = (x+parent.x)/2;
      labels += `<span class="edge-label ${state}" style="${at(tx,mid)}">${key.length===1?'Take ':'−'}${key.at(-1)}</span>`;
    }
    const update = phase===3 && state==='active';
    const desc = data ? `${data.wins} wins in ${data.visits} visits` : state==='temporary'?'rollout only':'possible position';
    const attrs = `aria-label="Inspect ${where(key)}, ${position(key)}, ${desc}" style="${at(x,y)};width:${100*width/w}%;height:${100*height/h}%;--wait:${(path.length-key.length-1)*115}ms"`;
    const stats = data ? `<span class="node-stat">${data.wins} / ${data.visits}</span>` : '';
    cards += button('node:'+key, `<span class="node-name">${position(key)}</span>${n?pile(n):icon('cup')}${stats}`,
      `node ${state} ${key.length>1?'sub':''} ${update?'updated':''} ${!n?'terminal':''}`, attrs);
  }
  $('plot').innerHTML = `<div class="tree ${compact?'compact':''} depth-${max}"><svg aria-hidden="true" class="edges" preserveAspectRatio="none" viewBox="0 0 ${w} ${h}">${lines}</svg>${labels}${cards}</div>`;
}

function explain() {
  const {path, temporary, won, added, decisions} = game.trace;
  const leaf = path.at(-1);
  const stop = added ? path.at(-2) : leaf;
  const link = (id, label, pic='info') => button(id, icon(pic)+label,'text-link');
  const result = won ? 'You win' : 'Your rival wins';
  const delta = (text) => `<div class="delta">${text}</div>`;
  if (phase === 0) {
    if (!decisions.length) return round === 1
      ? `<p><strong>Should you take one or two?</strong> The top box is where you are now. It’s called the root.</p><p>Both moves are untried, so selection stops here. Press <strong>Next step</strong> to try one on a copy of the game.</p>${link('memory','What does the tree remember?')}`
      : `<p>Start again with all four gems. We tried taking one, so <strong>taking two is still untested</strong>. Stop at the root to give it a turn.</p>${link('math','Why try both?')}`;
    const first = decisions[0];
    let why = 'It has the higher score.';
    if (first.rows[0].score === first.rows[1].score) why = 'The scores tie, so take one first.';
    else if (first.rows.find(r=>r.child===first.choice).value < first.rows.find(r=>r.child!==first.choice).value)
      why = 'Fewer visits earn it a bigger exploration bonus, enough to offset its lower win rate.';
    else if (round === 3) why = 'Both moves have one visit. Only this one won its first game.';
    return `<p>Try <strong>taking ${first.choice}</strong>. ${why}</p><p>${decisions.length>1?'Follow the lit path. ':''}${added?`Stop with ${count(stones(stop),'gem')} left. There’s an untried move here.`:'This path already ends the game.'}</p>${link('math','See the scores','calc')}`;
  }
  if (phase === 1) {
    if (!added) return '<p><strong>Nothing to add.</strong> Selection reached a saved ending. There are no legal moves with zero gems left. We can use that result directly.</p>';
    const actor = turn(stop)==='You' ? 'You take' : 'Your rival takes';
    return `<p><strong>${actor} ${added.at(-1)}.</strong> ${stones(added)?`That leaves ${count(stones(added),'gem')}.`:'That takes the last gem.'} ${round === 1?'We try smaller moves first. We don’t yet know which is better.':''}</p><p>Save one new position. Its count starts at <strong>0 wins / 0 visits</strong> until we know the outcome.</p>`;
  }
  if (phase === 2) {
    const log = temporary.map(k=>`${turn(k.slice(0,-1))} −${k.at(-1)}`).join(' → ');
    return temporary.length
      ? `<p>Play random legal moves to the end. This temporary gold path is a <strong>rollout</strong>.</p>${delta(log)}<p><strong>${result}.</strong> ${round===1&&!won?'You could have taken both, but took one. Your rival took the last gem.':'Only the outcome will go back into memory.'}</p>${link('trace','Replay the moves')}`
      : `<p><strong>${result}.</strong> The last saved move took the final gem. We already know the result, so this rollout needs zero random moves.</p>${link('trace','Replay the moves')}`;
  }
  const prior = game.before[path[1]] || empty;
  const after = tree[path[1]];
  return `<p><strong>${won?'Add one win and one visit':'Add one visit and zero wins'}.</strong> Update the saved boxes on this path back to the root.</p>
    ${delta(`Take ${path[1]} &nbsp; ${prior.wins}/${prior.visits} → ${after.wins}/${after.visits}`)}
    <p>${round===1?'One game is weak evidence. Start again with four gems and keep these counts.':temporary.length?'The rollout moves disappeared. Their outcome stays in the counts.':'Every other branch keeps its old counts.'}</p>${link('updates','See every update','up')}`;
}

function coach() {
  return `<div class="row between"><h2>Simulation ${round}</h2><span class="counter">Step ${phase+1} of 4</span></div>
    <div class="steps">${names.map((title,i)=>`<div class="step ${i<phase?'done':i===phase?'now':''}">
      <div class="stage-ico">${icon(i<phase?'check':pics[i])}</div>
      <div class="stage-body"><h3>${title}</h3>${i===phase?explain():''}</div></div>`).join('')}</div>
    <div class="transport">
      ${square('back','Previous step','back',cursor===0)}
      ${button('forward', (cursor===limit*4-1?'Start over':phase===3?'Next simulation':'Next step')+icon('arrow'),'btn primary')}
      ${square('auto',timer?'Pause autoplay':'Autoplay steps',timer?'pause':'play',cursor===limit*4-1)}
    </div>`;
}

function metrics() {
  const move = Gems.recommend(tree,4);
  const tie = tree[1]?.visits===tree[2]?.visits;
  const rec = !done ? 'Finish a simulation to see which move the search would play.'
    : `${tie?'Visits are tied. The smaller move wins ties. ':''}${done===1?'Only one move tested. ':''}If we stop now, <strong>take ${move}</strong>. ${button('recommend','Why?','text-link')}`;
  return `<div class="flow between"><div><h2>Move comparison</h2><p>${rec}</p></div>
  <div class="flow small"><span class="muted">Run more</span>${[1,10,100,1000].map(n=>button('more:'+n,'+'+n,'btn',done+n>limit?'disabled':`aria-label="Run ${count(n,'simulation')}"`)).join('')}</div></div>
  <div class="results">${[1,2].map(k=>{
    const {visits,wins} = tree[k] || empty;
    return `<div class="${k===2?'second':''}">
      <div class="bar-head"><b>${pile(k)} Take ${k}</b><span>${count(visits,'visit')}</span></div>
      <div class="track"><div class="fill" style="width:${done?visits*100/done:0}%"></div></div>
      <div class="row between small muted"><span>${count(wins,'win')} in ${count(visits,'game')}</span><span>${visits?percent(wins,visits)+' won':'Untested'}</span></div></div>`;
  }).join('')}</div>
  <div class="timeline"><label for="history">Games completed</label><output id="completed">${done}</output><input id="history" type="range" min="0" max="${Math.max(1,furthest)}" value="${done}" ${furthest?'':'disabled'}><span class="muted">${furthest}</span></div>`;
}

function legend() {
  const rollout = phase===2 && game.trace.temporary.length;
  return `<span><i class="sample active"></i>Current path</span>
    <span><i class="sample possible"></i>Untried</span>
    ${rollout?'<span><i class="sample temp"></i>Rollout</span>':'<span><i class="sample"></i>Saved</span>'}
    <span class="hint">Your wins / visits</span>`;
}

function lab() {
  setFrame();
  main.innerHTML = intro('Monte Carlo Tree Search','Try a move in an imaginary game. Remember the result. Use it to decide what to try next.',
    button('reset',icon('reset')+'Restart')+button('settings',icon('tune')+'Settings'))+
    `<section class="workspace panel">
      <div class="board">
        <div class="row between"><h2>Four gems</h2>${button('memory',icon('info')+'Read the tree','how')}</div>
        <p>Take 1 or 2 gems per turn. Whoever takes the last gem wins.</p>
        <div class="tree-space" id="plot"></div>
        <div class="legend">${legend()}</div>
      </div>
      <div class="coach" aria-live="polite">${coach()}</div>
    </section>
    <section id="metrics" class="metrics panel">${metrics()}</section>
    <div class="experiments"><h3>Try an experiment</h3>${button('story','Watch the lead change','text-link')}${button('compare','Switch off exploration','text-link')}<a class="text-link" href="#play">Play the game</a><a class="text-link" href="#guide">Start the lessons</a></div>`;
  diagram();
}

function go(frame) {
  const focus = document.activeElement?.dataset.do;
  cursor = Math.min(limit*4-1, Math.max(0,frame));
  furthest = Math.max(furthest, Math.floor((cursor+1)/4));
  lab();
  if (focus) main.querySelector(`[data-do="${focus}"]`)?.focus({preventScroll:true});
}
function pause() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
  const b = main.querySelector('[data-do=auto]');
  if (b) {
    b.innerHTML = icon('play');
    b.title = 'Autoplay steps';
    b.setAttribute('aria-label', b.title);
  }
}
function togglePlay() {
  if (timer) return pause();
  function tick() {
    if (cursor+1 >= limit*4-1) pause();
    go(cursor+1);
  }
  timer = setInterval(tick,speed);
  tick();
}
function restart() {
  pause();
  furthest = 0;
  go(0);
}
function preset(n, factor=1.4) {
  seed = 1;
  c = factor;
  furthest = 0;
  modal.close();
  go(4*n-1);
  main.scrollIntoView();
}
function inspect(key) {
  const data = tree[key];
  const temp = phase===2 && game.trace.temporary.includes(key);
  const choices = Gems.children(key,4);
  const state = data ? 'Saved in the tree' : temp ? 'Temporary rollout' : 'Untried move';
  const odds = data?.visits ? `<p>Your win rate here is <strong>${data.wins} ÷ ${data.visits} = ${percent(data.wins,data.visits)}</strong>. This describes the sampled games that went through this saved position.</p>`
    : `<p>${temp?'This move finishes a pretend game. No counter is created for it.':data?'This position gets its first recorded visit during backpropagation.':'This dashed box shows a legal possibility. The search hasn’t stored it yet.'}</p>`;
  show(position(key),`<p>${state} · ${key?'Moves so far, starting with you':'The root of the search'}</p><div class="field">${where(key)}</div>${odds}
    ${choices.length?`<p>${turn(key)==='You'?'You can':'Your rival can'} take ${choices.length===2?'1 or 2 gems.':'only 1 gem.'}</p>`:'<p>This is a terminal position. The player who just moved took the last gem.</p>'}`);
}
function math() {
  const {decisions} = game.trace;
  if (!decisions.length) {
    show('Why try both moves?', '<p>Taking one has a result. Taking two has no results. An untried move has no average yet, so it gets a first visit before we compare scores.</p><p>After both have a result, the next simulation can weigh earlier wins against the benefit of learning more.</p>');
    return;
  }
  show('Why this path?',`<p>At each fully tried position, choose the largest <b>UCT score</b>. UCT means Upper Confidence Bounds applied to Trees.</p>
    <div class="field"><b>Score = win rate + bonus</b><br>Bonus = ${c} × √(ln(parent visits) ÷ move visits)</div>
    <p>ln is the natural logarithm. The bonus grows slowly as the parent gets busier and shrinks as this move gets more visits. It can push a score above 1.</p>
    <details id="counterfactual"><summary>Try another weight at the root</summary>
      <label class="control">Exploration weight <output id="probe-value"></output>
      <input type="range" id="probe" min="0" max="4" step="0.01" value="${c}" aria-label="Preview exploration weight"></label>
      <div id="preview" aria-live="polite"></div>
      <span class="small muted">This experiment holds the counts fixed. It leaves the actual search below unchanged.</span>
    </details>${decisions.map(({key,choice,rows})=>{
      const player = turn(key);
      const parent = game.before[key];
      const stats = game.before[choice];
      const pick = rows.find(r=>r.child===choice);
      return `<h3>${player} · ${stones(key)} left · ${count(parent.visits,'visit')}</h3>${player==='Rival'?'<p>The rival wants you to lose. Its win rate is 1 minus your win rate.</p>':''}
        ${table(['Take','Win rate','Bonus','Score'],rows.map(r=>[r.child===choice,r.child.at(-1),fmt(r.value),fmt(r.bonus),fmt(r.score)]))}
        <p>Take ${choice.at(-1)}. ${rows.length===1?'Only one legal move.':rows[0].score===rows[1].score?'In a tie we take the smaller move.':''} ${player==='Rival'?'(1 − ':''}${stats.wins}/${stats.visits}${player==='Rival'?')':''} + ${c} × √(ln ${parent.visits} ÷ ${stats.visits}) ≈ <b>${fmt(pick.score)}</b>.</p>`;
    }).join('')}<p class="small muted">These are the counts before simulation ${round}. Only the display rounds the numbers.</p>`);
  function preview() {
    const weight = +$('probe').value;
    const rows = Gems.scores(game.before, '', weight, 4);
    const best = rows[0].score >= rows[1].score ? rows[0] : rows[1];
    $('probe-value').value = weight.toFixed(2);
    $('preview').innerHTML = table(['Take','Win rate','Bonus','Score'],rows.map(r=>
      [r===best,r.child,fmt(r.value),fmt(r.bonus),fmt(r.score)])) +
      `<p>The next trial would <b>take ${best.child}</b>.</p>`;
  }
  $('probe').oninput = preview;
  preview();
}
function replay() {
  const {path,added,temporary,won} = game.trace;
  const moves = path.slice(1).concat(temporary);
  show('Play out simulation '+round,`<p>Start with four gems. You move first.</p>${table(['Player','Take','Left','How chosen'],moves.map(k=>[temporary.includes(k),turn(k.slice(0,-1)),k.at(-1),stones(k),temporary.includes(k)?(stones(k.slice(0,-1))===1?'Forced rollout':'Random rollout'):added===k?'Expansion':'Selection']))}
    <p><b>${won?'You win':'Your rival wins'}.</b> ${temporary.length?'The shaded moves happen on a throwaway copy. They leave no new boxes in memory.':'All moves came from the tree. No random moves were needed.'}</p>`);
}
function updates() {
  const {path,won} = game.trace;
  const pair = ({wins, visits}=empty) => wins+' / '+visits;
  show('Where the result goes',`<p>For each saved position, add 1 visit and ${won?'1 win':'0 wins'}. Read the rows from the last saved move back up to the root.</p>
  ${table(['Path','Before','After'],path.slice().reverse().map(k=>[false,where(k),pair(game.before[k]),pair(tree[k])]))}
  <p>Every fraction shows <b>your wins / visits</b>, even at a rival position. We change perspective when <em>selecting</em> a rival move.</p>
  <p>A count of 0 / 0 means no completed visits. Its average is still undefined.</p>`);
}
function settings() {
  show('Search settings',`<form id="settings">
    <label class="control">Exploration weight (c) <output id="c-value">${c.toFixed(1)}</output>
      <input type="range" name="factor" min="0" max="4" step="0.1" value="${c}" aria-label="Exploration weight"></label>
    <p class="small muted">At 0, the search follows the highest win rate after trying each move once. Higher values give underexplored moves a bigger bonus.</p>
    <label class="control">Random seed <input type="number" required min="1" max="999999" name="seed" value="${seed}"></label>
    <p class="small muted">The same seed repeats the same random draws. Seed 1 and weight 1.4 follow the lessons.</p>
    <label class="control">Autoplay speed <select name="speed">${[[4500,'Slow'],[2800,'Normal'],[1000,'Fast']].map(([n,t])=>`<option value="${n}" ${n===speed?'selected':''}>${t}</option>`).join('')}</select></label>
    <p>Changing the weight or seed restarts the search.</p>
    <div class="flow between"><button class="btn primary" type="submit">Apply settings</button><button class="btn" data-do="default" type="button">Restore defaults</button></div></form>`);
  $('settings').oninput = e => { if(e.target.name==='factor') $('c-value').value = Number(e.target.value).toFixed(1); };
  $('settings').onsubmit = e => {
    e.preventDefault();
    const data = new FormData(e.target);
    const reset = c!==+data.get('factor') || seed!==+data.get('seed');
    c = +data.get('factor');
    seed = +data.get('seed');
    speed = +data.get('speed');
    modal.close();
    if(reset) restart();
  };
}
function story() {
  show('How a bad guess gets corrected',`<p>Jump to the end of any of these simulations. Each uses seed 1 and exploration weight 1.4, replacing the current run.</p>
    ${[[1,'You took one and lost. Was the opening really to blame?'],[3,'Taking two won twice. It now leads on visits.'],[4,'The rival discovers it can take the last two immediately.'],[8,'A rival reply after your first move leaves you one gem. You win.'],[11,'You discover how to win against the other reply too.'],[13,'Taking one now leads on visits.'],[100,'Check how many times each opening was visited.']].map(([n,t])=>button('jump:'+n,`<b>${n}</b><span>${t}</span>${icon('next')}`,'jump')).join('')}`);
}
function compare() {
  const cases = [0,1.4,4];
  show('What if we never explore?',`<p>Keep the first 100 games as the budget and start each search from seed 1. Only the exploration weight changes.</p>
    ${table(['Weight','Take 1 visits','Take 2 visits','Play'], cases.map(x=>{
      const res = Gems.search(100,1,x);
      return [x===1.4,x,res.tree[1].visits,res.tree[2].visits,'Take '+res.move];
    }))}
    <p>At zero, the first loss leaves taking one with a win rate of zero. Taking two has at least one win and stays above zero for every finite visit count. So the search never goes back to test the better opening.</p>
    <p>A very large bonus can also waste trials on a well-tested losing move. The best weight depends on the game and the budget.</p>
    <p class="small muted">Choose a run to load it in the simulator.</p><div class="flow">${cases.map(x=>button('compare:'+x,'Weight '+x)).join('')}</div>`);
}

let moves = [], budget = 100;
function match() {
  const key = moves.map(m=>m.move).join('');
  const n = stones(key);
  const rival = key.length%2===1;
  const last = moves.at(-1);
  const title = !n ? (rival?'You win!':'Your rival wins') : rival?'Rival’s turn':'Your turn';
  const options = n ? (rival ? button('reply','Run rival search'+icon('tree'),'btn primary') :
    Gems.children(key,4).map(k=>button('take:'+k.at(-1),'Take '+k.at(-1),'btn primary')).join('')) : button('new','Play again','btn primary');
  main.innerHTML = intro('Play Four Gems','You go first. Take one or two gems per turn. Take the last one to win.',button('new',icon('reset')+'New game'))+
    `<section class="panel workspace"><div class="board playboard">
      <h2>${title}</h2><p>${n?count(n,'gem')+' left':(rival?'You took':'Your rival took')+' the last gem.'}</p>
      <div class="play-pile">${n?pile(n):icon('cup')}</div><div class="row">${options}</div>
      <p>${n?(rival?'Make the computer search from here.':'Choose your real move.'):'See the winning strategy below.'}</p>
    </div><div class="coach">
      <h2>Game log</h2>
      <label class="control small">Rival simulations per turn <select id="budget">${[1,5,20,100,1000].map(b=>`<option ${b===budget?'selected':''}>${b}</option>`).join('')}</select></label>
      <p class="muted small">The rival searches from the remaining gems using seed ${seed} and weight ${c}.</p>
      ${!last?'<p>Try taking two. Can your rival end the game in one move?</p>':''}
      ${moves.map((m,i)=>`<div class="log"><b>${i%2?'Rival took':'You took'} ${m.move}</b> · ${m.left} left${m.search?`<p class="muted small">${m.search.map(s=>`Take ${s.move} earned ${count(s.visits,'visit')}`).join('. ')}. ${m.search.length===1?'Only one move was legal.':'The most visited move wins, with smaller moves first in a tie.'}</p>`:''}</div>`).join('')}
      <div class="flow">${button('undo',icon('back')+'Undo move','btn',last?'':'disabled')}<a class="text-link" href="#home">Back to simulator</a></div>
    </div></section><section class="metrics panel"><details ${!n?'open':''}><summary>Why one opening always has a winning reply</summary>
    <p>Take <strong>one</strong> first. Your rival faces three gems. If they take one, take two. If they take two, take one. You take the last gem either way.</p>
    <p>Take two first and your rival can take both remaining gems. A weak rival might miss this. A win against that rival says little about what a careful one would do.</p>
    <p>This proof checks both replies. MCTS only samples games. Its counts can point to the right move before they explain why it wins.</p></details></section>`;
  $('budget').onchange = e => {budget = +e.target.value;};
}
function playMove(take) {
  const start = moves.at(-1)?.left ?? 4;
  if (!start) return;
  let search;
  if (moves.length%2) {
    const result = Gems.search(budget, seed, c, start);
    take = result.move;
    search = Gems.children('',start).map(k=>({move:k,visits:result.tree[k]?.visits || 0}));
  }
  if (![1,2].includes(+take) || +take>start) return;
  moves.push({move:take,left:start-Number(take),search});
  match();
}
function source() {
  setFrame();
  const sections = [
    ['The whole loop','search','One pass through the loop is one imaginary game. The tree survives between passes. The snapshot called before only helps the simulator show the change.'],
    ['Game rules','remaining children randomStream','A string like “12” means you took one, then the rival took two. The empty string is the root. A seed makes the random draws repeatable.'],
    ['1. Selection','select scores','Walk through saved positions while every legal child is known. At odd depths the rival acts. Every win counter is yours, so the rival values 1 minus your win rate.'],
    ['2. Expansion','expand','Save the first missing legal child and stop growing. A terminal position returns null.'],
    ['3. Simulation','simulate','Finish using random legal moves. The temporary list lets you see the moves. It never enters the search tree.'],
    ['4. Backpropagation','backup','Count one visit per saved position on the path. On your wins, also increment each wins counter.'],
    ['The real move','recommend','Use visits at the root. During search the exploration bonus encourages experiments. There is no bonus when choosing the move to play.']
  ];
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  main.innerHTML = intro('Inside the search','These are the JavaScript functions running the simulator. Open them in order or inspect your current step.')+
    `<div class="study"><aside class="panel side">
    <h3>Simulation ${round}</h3><p>${names[phase]} · ${done} completed</p>
    <p>Seed ${seed} · weight ${c}</p>
    ${table(['Moves','Wins','Visits'],Object.keys(tree).sort((a,b)=>a.length-b.length||a.localeCompare(b)).map(k=>[false,k||'Root',tree[k].wins,tree[k].visits]))}
    <a class="btn primary" href="#home">Return to this step</a></aside>
    <article class="panel lesson"><h2>From rules to a move</h2>
    <p>Read <b>key</b> as a sequence of moves, <b>path</b> as the saved positions we visited, and <b>tree</b> as the notebook of counts. The player moving first in a search owns its wins.</p>
    ${sections.map(([heading,fns,desc],i)=>`<details ${i===0||i===phase+2?'open':''}><summary>${heading}</summary><p>${desc}</p>
    <pre><code>${escape(fns.split(' ').map(fn=>Gems[fn].toString().replaceAll('\n  ','\n')).join('\n\n'))}</code></pre></details>`).join('')}
    <h3>Adapt this to another game</h3><p>Replace the move list, state transition, end test and payoff. For draws, you can give each side half a point. If a player can move twice, read whose turn it is from the game state. If there is a chance event such as a die roll, sample its actual distribution.</p>
    <p>For a larger game, search until the time or simulation budget runs out. Play one move, observe the reply, and start from that position. Reusing a subtree requires keeping the reward perspective consistent.</p>
    <details><summary>Optional references</summary><p>The original <a href="https://aima.cs.berkeley.edu/~russell/classes/cs294/s11/readings/Kocsis%2BSzepesvari%3A2006.pdf">UCT paper by Kocsis and Szepesvári</a> explains the selection rule. The <a href="https://mcts.ai/code/python.html">University of York example</a> keeps scores for the player who just moved. The <a href="https://arxiv.org/abs/1712.01815">AlphaZero paper</a> explains how to guide search with predictions of moves and outcomes.</p></details>
    </article></div>`;
}

// Checks and practice share one local review queue. No game data leaves the page.
let progress = {};
let stored = true;
try { progress = JSON.parse(localStorage.getItem('fanout-mcts-four-gems-v1') || '{}') || {}; }
catch { stored = false; }
function mark(id, state) {
  progress[id] = state;
  try { localStorage.setItem(META.key,JSON.stringify(progress)); }
  catch { stored = false; }
  updateReview();
  refreshContents();
}
const lessons = COURSE.flatMap(ch=>ch.lessons.map(ls=>({...ls,key:ch.id+'-'+ls.id,ch})));
const items = COURSE.flatMap(ch=>[...lessons.filter(ls=>ls.ch===ch),{ch,key:ch.id+'-practice',title:'Practice',practice:ch.practice}]);
function updateReview() {
  const count = Object.values(progress).filter(x=>x==='review').length;
  $('review-link').innerHTML = icon('review')+'Review <span class="badge">'+count+'</span>';
}
function refreshContents() {
  if (!$('toc')) return;
  for (const a of $('toc').querySelectorAll('[data-lesson]')) {
    const key = a.dataset.lesson;
    a.querySelector('.marker').textContent = progress[key]==='done'?'✓':progress[key]==='review'?'↻':'';
  }
  $('finished').textContent = lessons.filter(l=>progress[l.key]==='done').length+' of '+lessons.length+' lessons checked';
}
function contents(item) {
  return `<aside id="toc" class="panel side"><details id="contents" ${innerWidth>780?'open':''}><summary>Lessons <span class="small muted" id="finished"></span></summary>
    ${COURSE.map(ch=>`<h3>${ch.num}. ${ch.title}</h3>${items.filter(l=>l.ch===ch).map(l=>`<a data-lesson="${l.key}" href="#${l.key}" ${l===item?'aria-current="page"':''}><span>${l.title}</span><b class="marker"></b></a>`).join('')}`).join('')}</details>
    <p class="small muted">${stored?'Progress saves in this browser.':'Storage unavailable. Progress lasts until reload.'}</p></aside>`;
}
const levels = ['','Beginner','Core','Advanced','Extreme'];
function practiceItem(item,i) {
  const [lv,q,hint,sol] = item.practice[i];
  const id = item.key+'-'+i;
  return `<section id="${id}" class="practice">
    <h3>${i+1}. ${levels[lv]} <span class="text-link" id="mark-${id}">${progress[id]==='done'?'✓':progress[id]==='review'?'In review':''}</span></h3><p>${q}</p>
    <details><summary>Hint</summary>${hint}</details><details><summary>Solution</summary>${sol}
    <div class="flow">${button('got:'+id,'I got it','btn primary')}${button('miss:'+id,'I missed it')}</div></details></section>`;
}
function guide(item) {
  const i = items.indexOf(item);
  const prev = items[i-1], next=items[i+1];
  const nav = `<div class="flow between"><a class="btn" href="${prev?'#'+prev.key:'#home'}">${icon('back')}${prev?'Previous':'Simulator'}</a><a class="btn primary" href="#${next?next.key:'review'}">${next?(next.practice?'Practice':'Next lesson'):'Review'}${icon('next')}</a></div>`;
  main.innerHTML = `<div class="study">${contents(item)}<article class="panel lesson"><div class="small muted">${item.ch.title} · ${item.practice?'Practice':levels[item.lv]}</div><h1>${item.title}</h1>
    ${item.practice?item.practice.map((p,j)=>practiceItem(item,j)).join(''):lessonBody(item)}${nav}</article></div>`;
  refreshContents();
}
function lessonBody(item) {
  return item.b.map(([block,a,b,steps])=>{
    switch(block) {
      case 'p': return `<p>${a}</p>`;
      case 'an': return `<p class="muted">${a}</p>`;
      case 'rule': return `<div class="rule"><h3>${a}</h3><p>${b}</p></div>`;
      case 'trap': return `<p class="trap"><b>Watch out.</b> ${a}</p>`;
      case 'ex': return `<h2>${a}</h2><p>${b}</p><ol>${steps.map(text=>`<li hidden>${text}</li>`).join('')}</ol>${button('reveal','Show first step','btn')}`;
      case 'ck': return `<section class="check"><h3>Check your understanding</h3><p>${a.q}</p>
        ${a.o.map(([txt],j)=>button('answer:'+j,txt,'choice')).join('')}
        <div role="status" id="feedback"></div><details><summary>Hint</summary>${a.hint}</details>
        ${button('solution','Show solution and add to review','text-link')}</section>`;
    }
  }).join('')+(item.demo?`<p>${button('demo:'+item.demo,icon('tree')+'Open this step in the simulator','text-link')} <span class="small muted">Loads the example using default settings.</span></p>`:'');
}
function review() {
  const missed = items.flatMap(item=>item.practice?item.practice.map((p,i)=>[item.key+'-'+i,p[1],item.key]):[[item.key,item.title,item.key]]).filter(([key])=>progress[key]==='review');
  main.innerHTML = intro('Review',missed.length?'Try these questions again. A correct answer clears the item.':'Questions you miss or reveal will appear here.')+
    `<section class="panel lesson">${missed.map(([id,title,key])=>`<a class="jump" href="#${key}${key===id?'':'/'+id}"><span>${title}</span>${icon('next')}</a>`).join('')}
    <div class="flow"><a class="btn primary" href="#guide">Go to lessons</a><a class="btn" href="#home">Simulator</a></div></section>`;
}
function grade(answer) {
  const item = lessons.find(l=>l.key===route) || lessons[0];
  const check = item.b.find(b=>b[0]==='ck')[1];
  const opt = check.o[answer];
  const right = opt && opt[1];
  mark(item.key,right?'done':'review');
  document.querySelectorAll('.choice').forEach((b,i)=>{
    b.classList.toggle('correct',check.o[i]===opt && right);
    b.classList.toggle('wrong',check.o[i]===opt && !right);
  });
  $('feedback').innerHTML = `<p><b>${right?'Correct.':opt?'Try again.':'Solution.'}</b> ${opt?opt[2]:check.sol}</p>`;
}
function navigate() {
  pause();
  if(modal.open) modal.close();
  const [page,anchor] = location.hash.slice(1).split('/');
  route = page || 'home';
  if(route==='guide') route=lessons[0].key;
  const item = items.find(l=>l.key===route);
  if (!item && !['play','code','review'].includes(route)) route = 'home';
  document.querySelectorAll('.lab-head a').forEach(a=>{
    if(a.hash==='#'+(item?'guide':route)) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  updateReview();
  if(item) guide(item);
  else if(route==='play') match();
  else if(route==='code') source();
  else if(route==='review') review();
  else lab();
  window.scrollTo(0,0);
  if(anchor && $(anchor)?.classList.contains('practice')) $(anchor).scrollIntoView();
}

const actions = {
  node:inspect, math, trace:replay, updates, settings, story,
  close:()=>modal.close(),
  memory:()=>show('Read the tree',`<p><b>A box is a position.</b> The gems show what’s left. The name tells you who moves next. Each line is one move. “−2” means take two.</p>
    <p><b>Dashed outlines are possibilities.</b> We draw the first two levels as a guide. Only solid boxes have a record in memory. Select any box to inspect it.</p>
    <p><b>Numbers show your wins / visits.</b> If a box says 2 / 5, five completed simulations passed through it while it was saved. You won two. A new box starts at 0 / 0.</p>
    <p><b>Mint marks the current path.</b> Gold dashes are extra moves used to finish a game. Their boxes disappear. Only their result travels back up the saved path.</p>`),
  recommend:()=>show('Searching and playing',`<p>During search, a move can be worth <b>trying</b> because we know little about it. When it’s time to <b>play</b>, this lab picks the most visited opening. A tie goes to the smaller move.</p><p>The bars show how the ${count(done,'visit')} split. The percentages below them show your wins within each branch. Neither measure proves a forced win.</p>`),
  default:()=>{ modal.close(); seed=1; c=1.4; speed=2800; restart(); },
  reset:restart, back:()=>go(cursor-1), forward:()=>cursor===limit*4-1?restart():go(cursor+1),
  auto:togglePlay, more:n=>go((done+Number(n))*4-1), jump:n=>preset(Number(n)),
  compare:x=>x===undefined?compare():preset(100,Number(x)),
  new:()=>{moves=[];match();}, take:playMove, reply:()=>playMove(), undo:()=>{moves.pop();match();},
  answer:grade, solution:()=>grade(null),
  reveal:(_,b)=>{
    const list=b.previousElementSibling;
    list.querySelector('[hidden]').hidden=false;
    if(list.querySelector('[hidden]')) b.textContent='Show next step';
    else b.hidden=true;
  },
  demo:frame=>{c=1.4;seed=1;cursor=Number(frame)-1;furthest=Math.floor((cursor+1)/4);location.hash='home';},
  got:id=>{mark(id,'done');$('mark-'+id).textContent='✓';},
  miss:id=>{mark(id,'review');$('mark-'+id).textContent='In review';}
};
document.addEventListener('click',e=>{
  if (e.target===modal) {
    const box = modal.getBoundingClientRect();
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) modal.close();
  }
  const b = e.target.closest('button[data-do]');
  if(!b) return;
  const [action,arg]=b.dataset.do.split(':');
  if (action!=='auto') pause();
  actions[action](arg,b);
});
main.addEventListener('input', e=>{
  if(e.target.id!=='history') return;
  pause();
  cursor=Math.max(0,Number(e.target.value)*4-1);
  setFrame();
  diagram();
  main.querySelector('.coach').innerHTML=coach();
  const box = $('metrics');
  const row = box.querySelector('.timeline');
  row.querySelector('output').textContent=done;
  const standin = document.createElement('div');
  standin.innerHTML=metrics();
  for (const sel of ['.flow','.results']) box.querySelector(sel).replaceWith(standin.querySelector(sel));
  main.querySelector('.legend').innerHTML=legend();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
window.addEventListener('resize',()=>{if(route==='home') diagram();});
window.addEventListener('hashchange',navigate);
navigate();
})();
