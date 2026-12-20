{
const { H } = VZ;

function panel(host) {
  host.classList.add('one');
  return H('div', 'vzr', '', host);
}

function slider(parent, name, min, max, step, value, update) {
  const label = H('label', '', name + ' ', parent);
  const input = H('input', '', '', label);
  Object.assign(input, { type: 'range', min, max, step, value });
  input.addEventListener('input', update);
  return input;
}

function select(parent, name, options, update) {
  const label = H('label', '', name + ' ', parent);
  const input = H('select', '', '', label);
  for (const title of options) H('option', '', title, input);
  input.addEventListener('change', update);
  return input;
}

const clip = (ratio, epsilon) => Math.max(1 - epsilon, Math.min(1 + epsilon, ratio));

VIZ.corridor = host => {
  const box = panel(host);
  const draw = () => {
    const gamma = discount.valueAsNumber;
    let position = 0;
    const states = [position], rewards = [];
    for (const action of [[1, 1, 1], [1, -1, 1, 1, 1], [-1, 1, 1, 1]][path.selectedIndex]) {
      position = Math.max(0, Math.min(3, position + action));
      states.push(position);
      rewards.push(position === 3 ? 5 : -1);
    }
    const total = rewards.reduce((sum, reward, i) => sum + gamma ** i * reward, 0);
    result.textContent = 'γ = ' + gamma.toFixed(2) + ' · ' + states.join(' → ');
    details.textContent = 'Rewards [' + rewards.join(', ') + '] · Return ' + total.toFixed(4);
  };
  const path = select(box, 'Path', ['Direct', 'Detour', 'Bump left wall first'], draw);
  const discount = slider(box, 'Discount γ', 0, 1, 0.01, 0.9, draw);
  const result = H('p', 'big', '', box);
  const details = H('p', '', '', box);
  draw();
};

VIZ.bootstrap = host => {
  const box = panel(host);
  const draw = () => {
    const value = next.valueAsNumber;
    const terminated = condition.selectedIndex === 1;
    output.textContent = '1 + 0.9 × ' + (terminated ? '0' : value) + ' = '
      + (1 + 0.9 * (terminated ? 0 : value)).toFixed(2);
  };
  const condition = select(box, 'Transition', ['Continuing', 'True terminal', 'External time limit'], draw);
  const next = slider(box, 'Estimated next value', -2, 8, 0.25, 4, draw);
  const output = H('p', 'big', '', box);
  draw();
};

VIZ.advantage = host => {
  const box = panel(host);
  const draw = () => {
    const trace = 0.9 * lambda.valueAsNumber;
    output.textContent = 'λ = ' + lambda.valueAsNumber.toFixed(2)
      + ' · A₀ = 1 + ' + trace.toFixed(3) + ' × 2 + ' + (trace ** 2).toFixed(3)
      + ' × 3 = ' + (1 + trace * 2 + trace ** 2 * 3).toFixed(3);
  };
  const lambda = slider(box, 'Trace λ', 0, 1, 0.01, 0.5, draw);
  const output = H('p', 'big', '', box);
  draw();
};

VIZ.clip = host => {
  const box = panel(host);
  const draw = () => {
    const r = ratio.valueAsNumber, e = width.valueAsNumber;
    const a = sign.selectedIndex === 0 ? 2 : -2;
    const ordinary = r * a, clipped = clip(r, e) * a;
    output.textContent = 'Ratio ' + r.toFixed(2) + ' · ε ' + e.toFixed(2)
      + ' · Raw ' + ordinary.toFixed(2) + ' · Clipped ' + clipped.toFixed(2)
      + ' · PPO ' + Math.min(ordinary, clipped).toFixed(2);
  };
  const sign = select(box, 'Advantage', ['+2', '−2'], draw);
  const ratio = slider(box, 'Probability ratio', 0, 2.5, 0.01, 1.5, draw);
  const width = slider(box, 'Clip width ε', 0.05, 0.5, 0.01, 0.2, draw);
  const output = H('p', 'big', '', box);
  draw();
};

VIZ.group = host => {
  const box = panel(host);
  const draw = () => {
    const count = winners.valueAsNumber;
    const p = count / 4;
    const sd = Math.sqrt(p * (1 - p));
    const rewards = Array.from({ length: 4 }, (_, i) => Number(i < count));
    const advantage = rewards.map(reward => sd ? ((reward - p) / sd).toFixed(2) : '0');
    output.textContent = 'Rewards [' + rewards.join(', ') + '] · Advantages [' + advantage.join(', ') + ']';
    details.textContent = 'Mean ' + p.toFixed(2) + ' · Population SD ' + sd.toFixed(2);
  };
  const winners = slider(box, 'Successful responses out of four', 0, 4, 1, 2, draw);
  const output = H('p', 'big', '', box);
  const details = H('p', '', '', box);
  draw();
};

VIZ.sequence = host => {
  const box = panel(host);
  const draw = () => {
    const rs = [first.valueAsNumber, second.valueAsNumber];
    const a = sign.selectedIndex === 0 ? 1 : -1;
    const term = r => Math.min(r * a, clip(r, 0.2) * a);
    const s = Math.exp((Math.log(rs[0]) + Math.log(rs[1])) / 2);
    output.textContent = 'Ratios ' + rs.map(r => r.toFixed(2)).join(' and ')
      + ' · Sequence ratio ' + s.toFixed(3) + ' · GRPO ' + ((term(rs[0]) + term(rs[1])) / 2).toFixed(3)
      + ' · GSPO ' + term(s).toFixed(3);
  };
  const sign = select(box, 'Advantage', ['+1', '−1'], draw);
  const first = slider(box, 'First token ratio', 0.1, 3, 0.05, 2, draw);
  const second = slider(box, 'Second token ratio', 0.1, 3, 0.05, 0.5, draw);
  const output = H('p', 'big', '', box);
  draw();
};
}
