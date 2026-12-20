{
const { H } = VZ;

function controls(host, label, min, max, step, start, draw) {
  host.classList.add('one');
  const panel = H('div', 'vzr', '', host);
  const field = H('label', '', label + ' ', panel);
  const input = H('input', '', '', field);
  Object.assign(input, { type: 'range', min, max, step, value: start });
  const output = H('p', 'big', '', panel);
  const update = () => { output.textContent = draw(input.valueAsNumber, panel); };
  input.addEventListener('input', update);
  update();
}

const sigmoid = x => 1 / (1 + Math.exp(-x));

VIZ.temperature = host => controls(host, 'Temperature', 0.25, 4, 0.05, 1, temperature => {
  const masses = [0, -1, -2].map(x => Math.exp(x / temperature));
  const total = masses.reduce((sum, value) => sum + value, 0);
  return 'τ = ' + temperature.toFixed(2) + ' · ' + masses
    .map((value, i) => ['A', 'B', 'C'][i] + ': ' + (100 * value / total).toFixed(1) + '%').join(' · ');
});

VIZ.gate = host => controls(host, 'Winning score', -4, 4, 0.1, 0, score => {
  const gate = sigmoid(score);
  return 'Gate ' + gate.toFixed(3) + ' · E(sx) = ' + (gate ** 2 * sigmoid(gate)).toFixed(3)
    + ' · sE(x) = ' + (gate * sigmoid(1)).toFixed(3);
});

VIZ.cache = host => controls(host, 'Cached tokens', 1, 64, 1, 3, count =>
  count + ' tokens · MHA ' + (16 * count) + ' numbers · GQA ' + (8 * count)
  + ' numbers · latent (width 2, no position branch) ' + (2 * count) + ' numbers');

VIZ.routing = host => {
  host.classList.add('one');
  const panel = H('div', 'vzr', '', host);
  const modeLabel = H('label', '', 'Top-k ', panel);
  const mode = H('select', '', '<option>1</option><option selected>2</option>', modeLabel);
  const capacityLabel = H('label', '', ' · Slots per expert ', panel);
  const capacity = H('input', '', '', capacityLabel);
  Object.assign(capacity, { type: 'range', min: 0, max: 4, step: 1, value: 3 });
  const output = H('p', 'big', '', panel);
  const draw = () => {
    const requested = [4, mode.value === '2' ? 4 : 0, 0];
    const executed = requested.map(n => Math.min(n, capacity.valueAsNumber));
    const drops = requested.reduce((sum, n, i) => sum + n - executed[i], 0);
    output.textContent = 'Capacity ' + capacity.value
      + ' · Requested [' + requested.join(', ') + '] · Executed [' + executed.join(', ') + '] · Dropped ' + drops;
  };
  mode.addEventListener('change', draw);
  capacity.addEventListener('input', draw);
  draw();
};
}
