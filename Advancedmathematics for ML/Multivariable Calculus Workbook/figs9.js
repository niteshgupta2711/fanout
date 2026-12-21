// Figures for the Multivariable Calculus Workbook (Fanout 9.1-9.8)
// field2d: contour map + gradient, direction, level curve, constraint, gradient descent, Taylor models
// surf3d: rotatable 3D surfaces (graphs and quadrics) with traces, slices and tangent planes
// riemann2d: lower / upper / tagged sums on a rectangle grid
// region2d: Type I / Type II regions with a moving slice
// jacgrid: a nonlinear map, the image of a small square and its Jacobian parallelogram
{
const { E, set, H, tex, clamp, board, arrow, presets } = VZ;

if (typeof document !== 'undefined' && !document.getElementById('mvc-css')) {
  const st = document.createElement('style'); st.id = 'mvc-css';
  st.textContent = `
.vz .ct{fill:none;stroke:var(--ink);stroke-opacity:.32;stroke-width:.025}
.vz .ctk{fill:none;stroke:var(--pu);stroke-width:.065}
.vz .tg{stroke:var(--ink);stroke-width:.045;stroke-dasharray:.16 .1}
.vz .cn{fill:none;stroke:var(--green);stroke-width:.075}
.vz .gdp{fill:none;stroke:var(--red);stroke-width:.05}
.vz .gdd{fill:var(--red)}
.vz .bp{fill:var(--ink)}
.vz .ax3{stroke:var(--axis);stroke-width:.035}
.vz .tr3{fill:none;stroke:var(--red);stroke-width:.075}
.vz .pl3{fill:var(--amber);fill-opacity:.16;stroke:var(--amber);stroke-width:.03}
.vz .tp3{fill:var(--or);fill-opacity:.28;stroke:var(--or);stroke-width:.03}
.vz .sx3{fill:none;stroke:var(--or);stroke-width:.07}
.vz .sy3{fill:none;stroke:var(--pu);stroke-width:.07}
.vz .ln3x{stroke:var(--or);stroke-width:.05;stroke-dasharray:.14 .08}
.vz .ln3y{stroke:var(--pu);stroke-width:.05;stroke-dasharray:.14 .08}
.vz .pt3d{fill:var(--ink)}
.vz .cell{stroke:var(--ink);stroke-opacity:.3;stroke-width:.02}
.vz .tag{fill:var(--ink)}
.vz .rg{fill:var(--blue);fill-opacity:.2;stroke:var(--blue);stroke-width:.05}
.vz .sl{stroke:var(--or);stroke-width:.09}
.vz .sld{fill:var(--or)}
.vz .im{fill:var(--blue);fill-opacity:.3;stroke:var(--blue);stroke-width:.03}
.vz .jp{fill:none;stroke:var(--or);stroke-width:.05}
.vz .jp.neg{stroke:var(--red)}
.vz .cg{fill:none;stroke:var(--muted);stroke-opacity:.6;stroke-width:.025}
.vz .cg0{fill:none;stroke:var(--blue);stroke-opacity:.8;stroke-width:.04}
.vzr input[type=range]{width:100%;margin-inline:0}
.vzr .sl input[type=checkbox]{vertical-align:middle;width:18px;height:18px;margin-left:8px}
.vzr label{display:block;font-size:14px;color:var(--muted);margin-top:8px}
.vz.rot{cursor:grab}`;
  document.head.appendChild(st);
}

// ---------- shared helpers ----------
const N2 = v => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) ? '0' : String(r); };
const TX = v => N2(v).replace('-', '−');
const d1 = (f, x, y) => { const h = 1e-4; return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]; };
const d2 = (f, x, y) => {
  const h = 1e-3, c = f(x, y);
  return [(f(x + h, y) - 2 * c + f(x - h, y)) / (h * h),
    (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h),
    (f(x, y + h) - 2 * c + f(x, y - h)) / (h * h)];
};
const fx3 = v => (Math.round(v * 1000) / 1000);
function slider(side, txt, min, max, step, val, on) {
  const lab = H('label', '', txt + ' = <b></b>', side), b = lab.querySelector('b');
  const s = H('input', '', null, side);
  s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = val;
  s.setAttribute('aria-label', txt.replace(/<[^>]+>/g, ''));
  const show = () => { b.textContent = TX(+s.value); };
  s.addEventListener('input', () => { show(); on(+s.value); });
  show();
  return { el: s, set: v => { s.value = v; show(); } };
}
// fine draggable knob (0.1 grid)
function knob(B, cls, label, onMove, step) {
  step = step || 0.1;
  const h = E('g', { class: 'hd ' + cls, tabindex: 0, role: 'slider', 'aria-label': label + ': drag, or use the arrow keys' }, B.lay);
  E('circle', { r: 0.5, class: 'hit' }, h);
  E('circle', { r: 0.17, class: 'knob' }, h);
  h.pos = [0, 0];
  h.at = (x, y) => { h.pos = [x, y]; h.setAttribute('transform', `translate(${x},${y})`); };
  const sn = q => [clamp(Math.round(q[0] / step) * step, -B.r, B.r), clamp(Math.round(q[1] / step) * step, -B.r, B.r)];
  h.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    h.classList.add('drag');
    const mv = e => onMove(sn(B.pt(e)));
    const up = () => { h.classList.remove('drag'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
  h.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (!d) return; ev.preventDefault();
    onMove(sn([h.pos[0] + d[0] * step * 2, h.pos[1] + d[1] * step * 2]));
  });
  return h;
}
// marching squares on a node grid vals[j*(N+1)+i] at (x0+i*s, y0+j*s)
function march(vals, N, x0, y0, s, lev) {
  let d = '';
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = vals[j * (N + 1) + i], b = vals[j * (N + 1) + i + 1], c = vals[(j + 1) * (N + 1) + i + 1], e = vals[(j + 1) * (N + 1) + i];
    const X = x0 + i * s, Y = y0 + j * s, pts = [];
    const ed = (v1, v2, p1, p2) => {
      if (!isFinite(v1) || !isFinite(v2)) return;
      if ((v1 < lev) !== (v2 < lev)) { const t = (lev - v1) / (v2 - v1); pts.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]); }
    };
    ed(a, b, [X, Y], [X + s, Y]); ed(b, c, [X + s, Y], [X + s, Y + s]); ed(c, e, [X + s, Y + s], [X, Y + s]); ed(e, a, [X, Y + s], [X, Y]);
    if (pts.length >= 2) d += `M${fx3(pts[0][0])},${fx3(pts[0][1])}L${fx3(pts[1][0])},${fx3(pts[1][1])}`;
    if (pts.length === 4) d += `M${fx3(pts[2][0])},${fx3(pts[2][1])}L${fx3(pts[3][0])},${fx3(pts[3][1])}`;
  }
  return d;
}
// a plain 2D plot area with arbitrary ranges, viewBox 0..10
function plot2(host, R) {
  const [x0, x1, y0, y1] = R;
  const svg = E('svg', { viewBox: '0 0 10 10', class: 'vz', role: 'img' });
  host.appendChild(svg);
  const sc = 8.8 / Math.max(x1 - x0, y1 - y0);
  const ox = 0.6 + (8.8 - (x1 - x0) * sc) / 2, oy = 0.6 + (8.8 - (y1 - y0) * sc) / 2;
  const X = x => ox + (x - x0) * sc, Y = y => 10 - oy - (y - y0) * sc;
  const span = Math.max(x1 - x0, y1 - y0), st = span > 7 ? 1 : 0.5;
  for (let x = Math.ceil(x0 / st) * st; x <= x1 + 1e-9; x += st) {
    E('line', { x1: X(x), y1: Y(y0), x2: X(x), y2: Y(y1), class: Math.abs(x) < 1e-9 ? 'ax' : 'gl' }, svg);
    if (Math.abs(x) > 1e-9 && Math.abs(x - Math.round(x)) < 1e-9) E('text', { x: X(x), y: Math.min(9.85, Math.max(0.5, Y(0) + 0.45)), 'text-anchor': 'middle' }, svg).textContent = TX(x);
  }
  for (let y = Math.ceil(y0 / st) * st; y <= y1 + 1e-9; y += st) {
    E('line', { x1: X(x0), y1: Y(y), x2: X(x1), y2: Y(y), class: Math.abs(y) < 1e-9 ? 'ax' : 'gl' }, svg);
    if (Math.abs(y) > 1e-9 && Math.abs(y - Math.round(y)) < 1e-9) E('text', { x: Math.max(0.35, X(0) - 0.18), y: Y(y) + 0.15, 'text-anchor': 'end' }, svg).textContent = TX(y);
  }
  const g = E('g', {}, svg);
  return { svg, g, X, Y, sc };
}
const poly = (pts, X, Y) => 'M' + pts.map(p => fx3(X(p[0])) + ',' + fx3(Y(p[1]))).join('L');

// ---------- function library for field2d ----------
const FN = {
  bowl: [(x, y) => x * x + y * y, 'x^2+y^2', 'Bowl'],
  ell: [(x, y) => x * x + 3 * y * y, 'x^2+3y^2', 'Oval bowl'],
  saddle: [(x, y) => x * x - y * y, 'x^2-y^2', 'Saddle'],
  xy: [(x, y) => x * y, 'xy', 'xy'],
  plane: [(x, y) => 2 * x + y, '2x+y', 'Plane'],
  hill: [(x, y) => 4 - x * x - 2 * y * y, '4-x^2-2y^2', 'Hill'],
  cert: [(x, y) => x * x - x * y + 2 * y * y - x - 3 * y, 'x^2-xy+2y^2-x-3y', 'Tilted bowl'],
  cubic: [(x, y) => x * x * x - 3 * x + y * y, 'x^3-3x+y^2', 'Cubic'],
  wave: [(x, y) => Math.sin(x) * Math.cos(y), '\\sin x\\cos y', 'Waves'],
  bump: [(x, y) => 3 * Math.exp(-(x * x + y * y) / 2), '3e^{-(x^2+y^2)/2}', 'Bump'],
  path: [(x, y) => (x || y) ? x * y / (x * x + y * y) : 0, '\\dfrac{xy}{x^2+y^2}', 'No limit'],
  rosen: [(x, y) => (1 - x) * (1 - x) + 5 * (y - x * x) * (y - x * x), '(1-x)^2+5(y-x^2)^2', 'Banana'],
  narrow: [(x, y) => 0.5 * x * x + 4.5 * y * y, '\\tfrac12x^2+\\tfrac92y^2', 'Narrow valley'],
  round: [(x, y) => 0.5 * x * x + 0.5 * y * y, '\\tfrac12x^2+\\tfrac12y^2', 'Round bowl'],
  q24: [(x, y) => 2 * x * x + 4 * y * y, '2x^2+4y^2', '2x²+4y²'],
  sum: [(x, y) => x + y, 'x+y', 'x+y'],
  flat: [(x, y) => (x - y) * (x - y), '(x-y)^2', 'Flat valley'],
  monkey: [(x, y) => x * x * x - 3 * x * y * y, 'x^3-3xy^2', 'Monkey saddle'],
  quart: [(x, y) => x * x * x * x + y * y * y * y, 'x^4+y^4', 'x⁴+y⁴'],
  dist: [(x, y) => Math.hypot(x, y), '\\sqrt{x^2+y^2}', 'Cone']
};
const CON = {
  circle: c => ({ p: t => [c.R * Math.cos(t), c.R * Math.sin(t)], t: q => Math.atan2(q[1], q[0]), g: q => [2 * q[0], 2 * q[1]], tx: `x^2+y^2=${N2(c.R * c.R)}`, rng: [-Math.PI, Math.PI] }),
  ellipse: c => ({ p: t => [c.a * Math.cos(t), c.b * Math.sin(t)], t: q => Math.atan2(q[1] / c.b, q[0] / c.a), g: q => [2 * q[0] / (c.a * c.a), 2 * q[1] / (c.b * c.b)], tx: `\\frac{x^2}{${N2(c.a * c.a)}}+\\frac{y^2}{${N2(c.b * c.b)}}=1`, rng: [-Math.PI, Math.PI] }),
  line: c => { const n2 = c.a * c.a + c.b * c.b, nn = Math.sqrt(n2), p0 = [c.c * c.a / n2, c.c * c.b / n2], d = [-c.b / nn, c.a / nn];
    return { p: t => [p0[0] + t * d[0], p0[1] + t * d[1]], t: q => (q[0] - p0[0]) * d[0] + (q[1] - p0[1]) * d[1], g: () => [c.a, c.b], tx: `${N2(c.a)}x+${N2(c.b)}y=${N2(c.c)}`.replace('+-', '-'), rng: [-9, 9] }; }
};

// Paths and bounds for the two-variable limit lesson.
function limitSlider(panel, label, values, initial, update) {
  const row = H('label', 'sl', label, panel);
  const input = H('input', '', null, row);
  Object.assign(input, {type:'range', min:0, max:values.length-1, step:1, value:initial});
  function read() {
    const value = values[+input.value];
    input.setAttribute('aria-valuetext', String(value));
    return value;
  }
  input.oninput = update;
  return read;
}

function limitPlot(host, description) {
  const svg = E('svg', {viewBox:'0 0 300 245', role:'img', 'aria-label':description, width:'100%'}, host);
  const panel = H('div', 'vzr', null, host);
  const line = (x1,y1,x2,y2,color='axis',width=1,dash='none') =>
    E('line', {x1,y1,x2,y2,stroke:'var(--'+color+')','stroke-width':width,'stroke-dasharray':dash}, svg);
  const label = (x,y,text,anchor='middle') => {
    E('text', {x,y,fill:'var(--ink)','font-size':15,'text-anchor':anchor}, svg).textContent = text;
  };
  const dot = (x,y,color) => E('circle', {cx:x,cy:y,r:6,fill:'var(--'+color+')'}, svg);
  const readout = H('div', '', '', panel);
  readout.setAttribute('aria-live','polite');
  return {svg,panel,line,label,dot,readout};
}

VIZ.limitWalk = host => {
  const {panel,line,label,dot,readout} = limitPlot(host,'Horizontal and vertical approaches to (3, 2)');
  for (let i=0;i<=4;i++) {
    line(38+i*58,28,38+i*58,202,i?'grid':'axis');
    label(38+i*58,224,i);
  }
  for (let i=0;i<=3;i++) {
    line(38,202-i*58,276,202-i*58,i?'grid':'axis');
    label(21,207-i*58,i);
  }
  label(283,206,'x'); label(38,19,'y');
  const horizontal = line(38,86,212,86,'blue',3);
  const vertical = line(212,202,212,86,'or',3,'6 4');
  set(dot(212,86,'paper'), {stroke:'var(--ink)','stroke-width':2,r:8});
  label(220,66,'(3, 2)');
  const point = dot(0,0,'blue');
  let across = true;
  const buttons = H('div','pre','',panel);
  const routes = ['Horizontal','Vertical'].map((name,i) => {
    const btn = H('button','',name,buttons);
    btn.type = 'button';
    btn.onclick = () => { across = i === 0; draw(); };
    return btn;
  });
  const progress = limitSlider(panel,'Move closer',[0,.25,.5,.75,.9,.95,.99,.999],2,draw);
  function draw() {
    const t = progress(), x = across ? 3*t : 3, y = across ? 2 : 2*t;
    routes.forEach((btn,i) => {
      const active = across === (i===0);
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active ? '' : 'ghost';
    });
    set(horizontal,{opacity:across?1:.18});
    set(vertical,{opacity:across ? .18 : 1});
    set(point,{cx:38+58*x,cy:202-58*y,fill:across?'var(--blue)':'var(--or)'});
    readout.innerHTML = '<b>Current position (' + (+x.toFixed(3)) + ', ' + (+y.toFixed(3)) + ')</b>' +
      '<p>Fixed coordinate &nbsp; ' + (across?'y = 2':'x = 3') + '</p><p>Moving coordinate &nbsp; ' + (across?'x → 3':'y → 2') + '</p>';
  }
  draw();
};

VIZ.limitCompare = host => {
  const {svg,panel,line,label,dot,readout} = limitPlot(host,'Two points approach the origin on the axis and diagonal');
  line(48,17,48,205); line(48,205,265,205);
  line(48,205,228,205,'blue',3);
  line(48,205,228,25,'or',3,'7 4');
  label(48,231,'(0, 0)'); label(265,225,'x'); label(30,20,'y');
  label(113,73,'y = x'); label(211,183,'y = 0');
  set(dot(48,205,'paper'),{stroke:'var(--ink)','stroke-width':2,r:8});
  const axis = dot(0,205,'blue');
  const diagonal = E('path',{d:'M0 -8L8 0L0 8L-8 0Z',fill:'var(--or)'},svg);
  const xValue = limitSlider(panel,'Move closer',[1,.8,.6,.4,.2,.1,.05,.01,.001],1,draw);
  function draw() {
    const x = xValue(), offset = 180*x;
    set(axis,{cx:48+offset});
    set(diagonal,{transform:'translate('+(48+offset)+' '+(205-offset)+')'});
    const rows = [['blue','● Horizontal',0],['or','◆ Diagonal',x]];
    readout.innerHTML = rows.map(([color,title,y]) =>
      '<p><b style="color:var(--'+color+')">'+title+'</b><br>('+x+', '+y+') gives <b>'+x*y/(x*x+y*y)+'</b></p>').join('');
  }
  draw();
};

VIZ.limitSqueeze = host => {
  const {svg,panel,line,label,dot,readout} = limitPlot(host,'A shrinking interval around zero bounds the output A times y');
  label(150,36,'Possible range from the bound');
  const band = E('rect',{y:92,height:62,fill:'var(--blue)',opacity:.17},svg);
  line(20,123,280,123);
  for (const n of [-1,-.5,0,.5,1]) {
    line(150+120*n,118,150+120*n,129);
    label(150+120*n,180,n);
  }
  const left = line(0,87,0,159,'blue',2), right = line(0,87,0,159,'blue',2);
  const point = dot(0,123,'or');
  label(150,222,'● Output A × y');
  const magnitude = limitSlider(panel,'Shrink |y|',[1,.8,.6,.5,.4,.3,.2,.1,.05,.01,.001],1,draw);
  const factor = limitSlider(panel,'Factor A',[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1],6,draw);
  const negative = H('input','',null,H('label','sl','Negative y',panel));
  negative.type = 'checkbox';
  negative.onchange = draw;
  function draw() {
    const r = magnitude(), a = factor(), y = negative.checked ? -r : r;
    const f = +(a*y).toFixed(5);
    set(band,{x:150-120*r,width:240*r});
    set(left,{x1:150-120*r,x2:150-120*r});
    set(right,{x1:150+120*r,x2:150+120*r});
    set(point,{cx:150+120*f});
    readout.innerHTML = '<p>y = '+y+' &nbsp; A = '+a+'</p><p><b>Output</b> &nbsp; '+a+' × ('+y+') = '+f+'</p>'+
      '<p><b>Distance from zero</b><br>0 ≤ '+Math.abs(f)+' ≤ '+r+'</p>';
  }
  draw();
};

VIZ.field2d = (host, o = {}) => {
  const r = o.r || 3, N = 44, s = 2 * r / N;
  const B = board(host, r);
  const gHm = E('g', {}, B.lay), gCt = E('g', {}, B.lay);
  B.lay.insertBefore(gCt, B.lay.firstChild); B.lay.insertBefore(gHm, B.lay.firstChild);
  let key = o.fn || 'bowl', f = FN[key][0], vals = [];
  let p = (o.p || [1, 1]).slice(), ang = o.dir != null ? o.dir : 0.6, eta = o.gd ? (o.gd.eta || 0.1) : 0;
  const con = o.con ? CON[o.con.type](o.con) : null;
  const lvl = E('path', { class: 'ctk' }, B.lay);
  const tan = E('line', { class: 'tg' }, B.lay);
  const conP = con ? E('path', { class: 'cn' }, B.lay) : null;
  const gdP = o.gd ? E('path', { class: 'gdp' }, B.lay) : null, gdD = o.gd ? E('g', {}, B.lay) : null;
  const bp = o.approx ? E('circle', { r: 0.11, class: 'bp' }, B.lay) : null;
  const aG = arrow(B.lay, 'v1'), aU = arrow(B.lay, 'v2'), aC = con ? arrow(B.lay, 'v2') : null;
  const kp = knob(B, 'h1', 'Point p', q => { p = q; draw(); });
  const ku = o.dir != null ? knob(B, 'h2', 'Direction u', q => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]); if (isFinite(a)) ang = a; draw(); }, 0.05) : null;
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), mP = H('div', 'm', '', side), mG = H('div', 'm', '', side), mX = H('div', 'm', '', side), mY = H('div', 'm', '', side);
  const big = H('p', 'big', '', side), note = H('p', '', '', side);
  if (o.fns) presets(side, o.fns.map(k => [FN[k][2], k]), k => { setFn(k); });
  if (o.pts) presets(side, o.pts, v => { p = v.slice(); draw(); });
  if (o.gd) slider(side, 'Learning rate η', 0.01, o.gd.max || 1.2, 0.01, eta, v => { eta = v; draw(); });
  if (conP) { let d = ''; const [t0, t1] = con.rng; for (let i = 0; i <= 200; i++) { const q = con.p(t0 + (t1 - t0) * i / 200); d += (i ? 'L' : 'M') + fx3(q[0]) + ',' + fx3(q[1]); } conP.setAttribute('d', d); }
  let fb, gb, hb;
  function setFn(k) {
    key = k; f = FN[k][0]; vals = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) vals.push(f(-r + i * s, -r + j * s));
    const fin = vals.filter(v => isFinite(v)).sort((a, b) => a - b);
    const lo = fin[Math.floor(fin.length * 0.04)], hi = fin[Math.floor(fin.length * 0.96)], rg = (hi - lo) || 1;
    gHm.textContent = '';
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const v = f(-r + (i + 0.5) * s, -r + (j + 0.5) * s); if (!isFinite(v)) continue;
      const t = clamp((v - lo) / rg, 0, 1), up = t >= 0.5, op = Math.abs(t - 0.5) * 0.85;
      E('rect', { x: fx3(-r + i * s), y: fx3(-r + j * s), width: fx3(s + 0.004), height: fx3(s + 0.004), style: `fill:var(${up ? '--or' : '--blue'});fill-opacity:${op.toFixed(3)};stroke:none` }, gHm);
    }
    gCt.textContent = '';
    const levs = o.levels || Array.from({ length: 11 }, (_, i) => lo + rg * (i + 0.5) / 11);
    levs.forEach(L => E('path', { class: 'ct', d: march(vals, N, -r, -r, s, L) }, gCt));
    tex(mF, `f(x,y)=${FN[k][1]}`);
    if (o.approx) { const a = o.approx; fb = f(a[0], a[1]); gb = d1(f, a[0], a[1]); hb = d2(f, a[0], a[1]); set(bp, { cx: a[0], cy: a[1] }); }
    draw();
  }
  function draw() {
    if (con) p = con.p(con.t(p));
    const v = f(p[0], p[1]), g = d1(f, p[0], p[1]), ng = Math.hypot(g[0], g[1]);
    kp.at(p[0], p[1]);
    lvl.setAttribute('d', o.lvl === false ? '' : march(vals, N, -r, -r, s, v));
    const sc = ng > 2.2 ? 2.2 / ng : 1;
    if (o.grad !== false) aG(p, [p[0] + g[0] * sc, p[1] + g[1] * sc]); else aG(p, p);
    if (o.tan && ng > 1e-6) { const tx = -g[1] / ng, ty = g[0] / ng; set(tan, { x1: p[0] - 2.2 * tx, y1: p[1] - 2.2 * ty, x2: p[0] + 2.2 * tx, y2: p[1] + 2.2 * ty, visibility: 'visible' }); }
    else set(tan, { visibility: 'hidden' });
    tex(mP, `p=(${N2(p[0])},\\,${N2(p[1])}),\\quad f(p)=${N2(v)}`);
    tex(mG, `\\nabla f(p)=\\begin{bmatrix} ${N2(g[0])} \\\\ ${N2(g[1])} \\end{bmatrix},\\ \\ \\|\\nabla f\\|=${N2(ng)}`);
    mX.textContent = ''; mY.textContent = ''; note.textContent = '';
    big.textContent = 'f(p) = ' + TX(v) + (sc < 1 ? '   (gradient arrow shortened to fit)' : '');
    if (ku) {
      const u = [Math.cos(ang), Math.sin(ang)], du = g[0] * u[0] + g[1] * u[1];
      ku.at(p[0] + u[0], p[1] + u[1]); aU(p, [p[0] + u[0], p[1] + u[1]]);
      tex(mX, `u=(${N2(u[0])},\\,${N2(u[1])}),\\quad D_u f=\\nabla f\\cdot u=${N2(du)}`);
      big.textContent = 'Rate in direction u = ' + TX(du) + '   (largest possible: ' + TX(ng) + ')';
      note.textContent = ng < 1e-3 ? 'Zero gradient: every direction has rate 0 here.' : Math.abs(du) < 0.02 * ng + 1e-9 ? 'u is along the level curve: the rate is 0.' : Math.abs(du - ng) < 0.02 * ng ? 'u points along the gradient: steepest ascent.' : Math.abs(du + ng) < 0.02 * ng ? 'u points against the gradient: steepest descent.' : 'Drag the purple knob to turn u.';
    } else aU(p, p);
    if (con) {
      const gg = con.g(p), ngg = Math.hypot(gg[0], gg[1]), sg = ngg > 1.6 ? 1.6 / ngg : 1;
      aC(p, [p[0] + gg[0] * sg, p[1] + gg[1] * sg]);
      const cr = Math.abs(g[0] * gg[1] - g[1] * gg[0]) / ((ng * ngg) || 1), lam = (g[0] * gg[0] + g[1] * gg[1]) / (ngg * ngg || 1);
      tex(mX, `\\text{constraint: }${con.tx},\\quad \\nabla g(p)=(${N2(gg[0])},\\,${N2(gg[1])})`);
      big.textContent = 'f on the green curve = ' + TX(v);
      note.textContent = (cr < 0.03 || ng < 1e-3) ? 'Orange and purple arrows are parallel: a Lagrange candidate with λ ≈ ' + TX(lam) + '.' : 'Not parallel: sliding along the curve still changes f. Drag along the green curve.';
    }
    if (o.approx) {
      const a = o.approx, dx = p[0] - a[0], dy = p[1] - a[1];
      const L = fb + gb[0] * dx + gb[1] * dy, T2 = L + 0.5 * (hb[0] * dx * dx + 2 * hb[1] * dx * dy + hb[2] * dy * dy);
      tex(mX, `L(p)=${N2(L)},\\quad T_2(p)=${N2(T2)}`);
      big.textContent = 'Errors: f − L = ' + TX(v - L) + ',   f − T₂ = ' + TX(v - T2);
      note.textContent = 'The black dot is the base point (' + TX(a[0]) + ', ' + TX(a[1]) + '). Move p closer to it and watch both errors shrink, the quadratic one much faster.';
    }
    if (o.hess) {
      const h = d2(f, p[0], p[1]), D = h[0] * h[2] - h[1] * h[1];
      tex(mY, `H(p)=\\begin{bmatrix} ${N2(h[0])} & ${N2(h[1])} \\\\ ${N2(h[1])} & ${N2(h[2])} \\end{bmatrix},\\ \\ \\Delta=${N2(D)}`);
      if (ng < 0.05) note.textContent = 'Stationary point. ' + (D > 1e-6 ? (h[0] > 0 ? 'Δ > 0 and fxx > 0: local minimum.' : 'Δ > 0 and fxx < 0: local maximum.') : D < -1e-6 ? 'Δ < 0: saddle point.' : 'Δ = 0: the test is inconclusive.');
      else note.textContent = 'Not stationary (gradient is not zero), so the Hessian test does not apply yet. Try the preset points.';
    }
    if (o.gd) {
      let q = p.slice(), d = `M${fx3(q[0])},${fx3(q[1])}`, n = o.gd.n || 25, div = false;
      gdD.textContent = '';
      for (let k = 0; k < n; k++) {
        const gq = d1(f, q[0], q[1]); q = [q[0] - eta * gq[0], q[1] - eta * gq[1]];
        if (!isFinite(q[0]) || Math.hypot(q[0], q[1]) > 60) { div = true; break; }
        d += `L${fx3(q[0])},${fx3(q[1])}`;
        if (Math.abs(q[0]) <= r && Math.abs(q[1]) <= r) E('circle', { cx: fx3(q[0]), cy: fx3(q[1]), r: 0.055, class: 'gdd' }, gdD);
      }
      gdP.setAttribute('d', d);
      big.textContent = div ? 'Diverged: the steps blew up. Lower η.' : 'After ' + n + ' steps: f = ' + TX(f(q[0], q[1])) + ' at (' + TX(q[0]) + ', ' + TX(q[1]) + ')';
      note.textContent = 'Red dots are the iterates x ← x − η∇f(x), starting at the orange knob.';
    }
  }
  setFn(key);
};

// Integrate the linear slopes P = 2x + y and Q = kx + 2y over the unit square.
VIZ.mixedRoutes = host => {
  const svg = E('svg', {viewBox:'0 0 310 260', width:'100%', role:'img',
    'aria-label':'From A at (0,0) to D at (1,1), take the solid path via B or the dashed path via C.'}, host);
  function label(x,y,value,colour='ink') {
    const el = E('text',{x,y,'font-size':15,'text-anchor':'middle',fill:'var(--'+colour+')'},svg);
    el.textContent = value;
    return el;
  }
  for (const [path,arrows,colour,dash] of [
    ['M65 220H245V40','M147 213L160 220L147 227Z M238 138L245 125L252 138Z','blue','none'],
    ['M65 220V40H245','M58 138L65 125L72 138Z M147 33L160 40L147 47Z','pu','7 5']
  ]) {
    E('path',{d:path,fill:'none',stroke:'var(--'+colour+')','stroke-width':3,'stroke-dasharray':dash},svg);
    E('path',{d:arrows,fill:'var(--'+colour+')'},svg);
  }
  for (const [x,y,name] of [[65,220,'A (0, 0)'],[245,220,'B (1, 0)'],[65,40,'C (0, 1)'],[245,40,'D (1, 1)']]) {
    E('circle',{cx:x,cy:y,r:5,fill:'var(--ink)'},svg);
    label(x,y===40?21:248,name);
  }
  label(155,201,'+1','blue');
  label(155,66,'+2','pu');
  label(34,135,'+1','pu');
  const rightGain = label(276,135,'','blue');
  label(155,121,'Net height');
  label(155,142,'gain per edge');
  const panel = H('div','vzr','',host);
  H('b','','P = 2x + y',panel);
  const q = H('p','big','',panel);
  const control = H('label','','Coefficient k = <b></b>',panel);
  const input = H('input','',null,control);
  Object.assign(input,{type:'range',min:0,max:4,step:1,value:1});
  input.setAttribute('aria-label','Coefficient k');
  const results = H('div','','',panel);
  results.setAttribute('aria-live','polite');
  function draw() {
    const k = Number(input.value);
    control.querySelector('b').textContent = k;
    q.textContent = 'Q = ' + (k === 0 ? '' : k === 1 ? 'x + ' : k + 'x + ') + '2y';
    rightGain.textContent = '+' + (k+1);
    results.innerHTML =
      '<p><b style="color:var(--blue)">A → B → D · solid</b><br>1 + ' + (k+1) + ' = <b>' + (k+2) + '</b></p>' +
      '<p><b style="color:var(--pu)">A → C → D · dashed</b><br>1 + 2 = <b>3</b></p>' +
      '<p><b>Pᵧ = 1 &nbsp; Qₓ = ' + k + '</b><br>' +
      (k === 1 ? 'Both routes gain 3 units.' : 'Different gains at D. These slopes cannot describe one smooth surface.') + '</p>';
  }
  input.oninput = draw;
  draw();
};

// One update for L = 100 w1² + w2², starting from (1,1).
VIZ.hessianStep = host => {
  const svg = E('svg', {viewBox:'0 0 324 230', width:'100%', role:'img',
    'aria-label':'Weight positions after one step, on the same scale from minus two to one.'},host);
  const x = v => 208 + 92*v;
  function textAt(u,v,title,anchor='middle') {
    E('text',{x:u,y:v,fill:'var(--ink)','font-size':14,'text-anchor':anchor},svg).textContent = title;
  }
  const sections = ['First weight','Second weight','Newton · both weights'];
  const dots = sections.map((title,i) => {
    const y = 45 + 70*i;
    textAt(24,y-18,title,'start');
    E('line',{x1:x(-2),x2:x(1),y1:y,y2:y,stroke:'var(--axis)','stroke-width':1.5},svg);
    E('circle',{cx:x(1),cy:y,r:6,stroke:'var(--muted)',fill:'var(--paper)','stroke-width':2},svg);
    return E('circle',{cy:y,r:6,fill:i===2?'var(--green)':'var(--blue)'},svg);
  });
  for (const tick of [-2,-1,0,1]) {
    E('line',{x1:x(tick),x2:x(tick),y1:36,y2:196,stroke:tick?'var(--axis)':'var(--green)',
      'stroke-dasharray':'3 4',opacity:tick ? .4 : 1},svg);
    textAt(x(tick),216,tick);
  }
  const panel = H('div','vzr','',host);
  H('b','','One step from (1, 1)',panel);
  const label = H('label','','Learning rate η = <b></b>',panel);
  const rate = H('input','',null,label);
  Object.assign(rate,{type:'range',min:1,max:15,step:1,value:5});
  const output = H('div','','',panel);
  output.setAttribute('aria-live','polite');
  function draw() {
    const eta = Number(rate.value)/1000;
    label.querySelector('b').textContent = eta.toFixed(3);
    rate.setAttribute('aria-valuetext',eta.toFixed(3));
    const a = fx3(1-200*eta), b = fx3(1-2*eta);
    [a,b,0].forEach((val,i) => set(dots[i],{cx:x(val)}));
    const message = a===0 ? 'The first weight is at zero.' :
      a>0 ? 'Both weights move toward zero.' :
      a>-1 ? 'The first weight crosses zero but ends closer.' :
      a===-1 ? 'The first weight switches signs without getting closer.' :
      'The first weight ends farther from zero than it started.';
    output.innerHTML = '<p><b>Gradient descent</b><br>First weight = '+a+'<br>Second weight = '+b+'</p>'+
      '<p>'+message+'</p><p><b>Newton</b> reaches (0, 0).</p>';
  }
  rate.oninput = draw;
  draw();
};

// ---------- 3D surfaces ----------
const TAU = 2 * Math.PI;
const SF = {
  minH: { g: (x,y) => x*x+y*y, eq: 'z=x^2+y^2', R: 0.54, nm: 'Bowl', kind:'Minimum' },
  maxH: { g: (x,y) => -x*x-y*y, eq: 'z=-x^2-y^2', R: 0.54, nm: 'Dome', kind:'Maximum' },
  saddleH: { g: (x,y) => x*x-y*y, eq: 'z=x^2-y^2', R: 0.54, nm: 'Saddle', kind:'Saddle point' },
  bowl: { g: (x, y) => (x * x + y * y) / 2, eq: 'z=\\tfrac12(x^2+y^2)', R: 2.2, nm: 'Bowl', tr: k => k > 0 ? 'a circle of radius √(2k)' : k === 0 ? 'a single point' : 'empty' },
  saddle: { g: (x, y) => (x * x - y * y) / 2, eq: 'z=\\tfrac12(x^2-y^2)', R: 2.2, nm: 'Saddle', tr: k => k === 0 ? 'two crossing lines y = ±x' : 'a hyperbola' },
  hill: { g: (x, y) => 2 - (x * x + 2 * y * y) / 3, eq: 'z=2-\\tfrac13(x^2+2y^2)', R: 2.2, nm: 'Hill' },
  wave: { g: (x, y) => Math.sin(x) * Math.cos(y), eq: 'z=\\sin x\\cos y', R: 3, nm: 'Waves' },
  bump: { g: (x, y) => 2 * Math.exp(-(x * x + y * y) / 2), eq: 'z=2e^{-(x^2+y^2)/2}', R: 2.6, nm: 'Bump' },
  plane: { g: (x, y) => 1 + 0.5 * x - 0.5 * y, eq: 'z=1+\\tfrac12x-\\tfrac12y', R: 2.2, nm: 'Plane' },
  xy: { g: (x, y) => x * y / 2, eq: 'z=\\tfrac12xy', R: 2.2, nm: 'xy saddle' },
  sphere: { m: [[(u, v) => [1.6 * Math.sin(u) * Math.cos(v), 1.6 * Math.sin(u) * Math.sin(v), 1.6 * Math.cos(u)], [0, Math.PI], [0, TAU]]], eq: 'x^2+y^2+z^2=2.56', R: 2, nm: 'Sphere', tr: k => Math.abs(k) < 1.6 ? 'a circle' : Math.abs(k) === 1.6 ? 'a point' : 'empty' },
  ellipsoid: { m: [[(u, v) => [2 * Math.sin(u) * Math.cos(v), 1.4 * Math.sin(u) * Math.sin(v), Math.cos(u)], [0, Math.PI], [0, TAU]]], eq: '\\frac{x^2}{4}+\\frac{y^2}{1.96}+z^2=1', R: 2.1, nm: 'Ellipsoid', tr: k => Math.abs(k) < 1 ? 'an ellipse' : Math.abs(k) === 1 ? 'a single point' : 'empty (|k| > 1)' },
  hyp1: { m: [[(u, v) => [Math.cosh(u) * Math.cos(v), Math.cosh(u) * Math.sin(v), Math.sinh(u)], [-1.35, 1.35], [0, TAU]]], eq: 'x^2+y^2-z^2=1', R: 2.1, nm: 'One sheet', tr: () => 'a circle (never empty)' },
  hyp2: { m: [[(u, v) => [Math.sinh(u) * Math.cos(v), Math.sinh(u) * Math.sin(v), Math.cosh(u)], [0, 1.45], [0, TAU]], [(u, v) => [Math.sinh(u) * Math.cos(v), Math.sinh(u) * Math.sin(v), -Math.cosh(u)], [0, 1.45], [0, TAU]]], eq: 'z^2-x^2-y^2=1', R: 2.3, nm: 'Two sheets', tr: k => Math.abs(k) > 1 ? 'a circle' : Math.abs(k) === 1 ? 'a single point' : 'empty: the gap between the sheets' },
  cone: { m: [[(u, v) => [u * Math.cos(v), u * Math.sin(v), u], [-1.9, 1.9], [0, TAU]]], eq: 'x^2+y^2=z^2', R: 2.1, nm: 'Cone', tr: k => k === 0 ? 'the apex point' : 'a circle of radius |k|' },
  cyl: { m: [[(u, v) => [1.4 * Math.cos(v), u, 1.4 * Math.sin(v)], [-2, 2], [0, TAU]]], eq: 'x^2+z^2=1.96\\ \\ (y\\ \\text{free})', R: 2.1, nm: 'Cylinder' },
  planes: { m: [[(u, v) => [u, v, u], [-1.8, 1.8], [-1.8, 1.8]], [(u, v) => [u, v, -u], [-1.8, 1.8], [-1.8, 1.8]]], eq: 'x^2-z^2=0', R: 2.1, nm: 'Two planes' },
  pcyl: { m: [[(u, v) => [u, v, u * u / 2], [-2, 2], [-2, 2]]], eq: 'z=\\tfrac12x^2\\ \\ (y\\ \\text{free})', R: 2.1, nm: 'Trough' }
};
VIZ.surf3d = (host, o = {}) => {
  const svg = E('svg', { viewBox: '-5 -5 10 10', class: 'vz rot', role: 'img', tabindex: 0, 'aria-label': '3D view: drag or use arrow keys to rotate' });
  host.appendChild(svg);
  const gAx = E('g', {}, svg), gQ = E('g', {}, svg), gPl = E('g', {}, svg), gTr = E('path', { class: 'tr3' }, svg), gX = E('g', {}, svg);
  const side = H('div', 'vzr', '', host);
  const mE = H('div', 'm', '', side), big = H('p', 'big', '', side), mT = H('div', 'm', '', side), note = H('p', '', 'Drag the picture to rotate it.', side);
  let key = o.s || 'bowl', az = o.az != null ? o.az : 0.65, el = o.el != null ? o.el : 0.42, k = o.k != null ? o.k : 0.5, tax = o.tax != null ? o.tax : 2;
  let a = (o.at || [0.8, 0.6])[0], b = (o.at || [0.8, 0.6])[1];
  let meshes = [], quads = [], S = 1, cur;
  const NG = 26;
  function build() {
    cur = SF[key]; S = 3 / cur.R;
    const ms = cur.m || [[(u, v) => [u, v, cur.g(u, v)], [-cur.R, cur.R], [-cur.R, cur.R]]];
    meshes = ms.map(([P, U, V]) => { const pts = []; for (let i = 0; i <= NG; i++) { const row = []; for (let j = 0; j <= NG; j++) row.push(P(U[0] + (U[1] - U[0]) * i / NG, V[0] + (V[1] - V[0]) * j / NG)); pts.push(row); } return pts; });
    gQ.textContent = ''; quads = [];
    meshes.forEach((pts, mi) => { for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) { const c = [pts[i][j], pts[i + 1][j], pts[i + 1][j + 1], pts[i][j + 1]]; if (c.some(q => !q.every(isFinite))) continue; quads.push({ c, el: E('path', { style: `fill:var(${mi ? '--green' : '--blue'});stroke:var(${mi ? '--green' : '--blue'});stroke-opacity:.55;stroke-width:.018` }, gQ) }); } });
    tex(mE, cur.eq);
    if (o.curvature) {
      const xx = 2*cur.g(1,0), yy = 2*cur.g(0,1);
      big.textContent = cur.kind + ' at (0, 0)';
      big.setAttribute('aria-live','polite');
      tex(mT, R`H=\begin{bmatrix}${xx} & 0 \\ 0 & ${yy}\end{bmatrix}`);
      note.textContent = 'Both slopes are zero. The x slice bends ' + (xx>0?'up':'down') +
        ' and the y slice bends ' + (yy>0?'up.':'down.');
      side.querySelectorAll('button').forEach(btn => {
        btn.className = btn.textContent === cur.nm ? '' : 'ghost';
        btn.setAttribute('aria-pressed', String(btn.textContent === cur.nm));
      });
    }
    if (ksl) { const kr = cur.kr || [-cur.R, cur.R]; ksl.el.min = kr[0]; ksl.el.max = kr[1]; }
    draw();
  }
  const P3 = q => { const x1 = q[0] * Math.cos(az) + q[1] * Math.sin(az), y1 = -q[0] * Math.sin(az) + q[1] * Math.cos(az); return [S * y1, -S * (q[2] * Math.cos(el) - x1 * Math.sin(el)), x1 * Math.cos(el) + q[2] * Math.sin(el)]; };
  const pth = arr => 'M' + arr.map(q => { const s = P3(q); return fx3(s[0]) + ',' + fx3(s[1]); }).join('L');
  function draw() {
    const V = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
    quads.forEach(q => {
      const [A, Bq, , D] = q.c, u = [Bq[0] - A[0], Bq[1] - A[1], Bq[2] - A[2]], w = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nn = Math.hypot(n[0], n[1], n[2]) || 1;
      q.sh = 0.12 + 0.5 * Math.abs(n[0] * V[0] + n[1] * V[1] + n[2] * V[2]) / nn;
      q.dep = q.c.reduce((s, c) => s + P3(c)[2], 0);
      q.el.setAttribute('d', pth(q.c) + 'Z'); q.el.style.fillOpacity = q.sh.toFixed(3);
    });
    quads.slice().sort((x, y) => x.dep - y.dep).forEach(q => gQ.appendChild(q.el));
    // axes
    gAx.textContent = ''; const L = cur.R * 1.25;
    [[[L, 0, 0], 'x'], [[0, L, 0], 'y'], [[0, 0, L], 'z']].forEach(([e, t]) => {
      const p0 = P3(e.map(v => -v)), p1 = P3(e);
      E('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], class: 'ax3' }, gAx);
      const tt = E('text', { x: p1[0] * 1.08, y: p1[1] * 1.08 + 0.15, 'text-anchor': 'middle' }, gAx); tt.textContent = t;
    });
    // trace plane and curve
    gPl.textContent = ''; let dTr = '', segs = 0;
    if (o.tr) {
      const c = cur.R * 1.1, sq = [[-c, -c], [c, -c], [c, c], [-c, c]].map(([s1, s2]) => tax === 2 ? [s1, s2, k] : tax === 0 ? [k, s1, s2] : [s1, k, s2]);
      E('path', { d: pth(sq) + 'Z', class: 'pl3' }, gPl);
      meshes.forEach(pts => {
        for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) {
          const cs = [pts[i][j], pts[i + 1][j], pts[i + 1][j + 1], pts[i][j + 1]], hits = [];
          for (let e = 0; e < 4; e++) {
            const P = cs[e], Q = cs[(e + 1) % 4], v1 = P[tax] - k, v2 = Q[tax] - k;
            if (!isFinite(v1) || !isFinite(v2)) continue;
            if ((v1 < 0) !== (v2 < 0)) { const t = v1 / (v1 - v2); hits.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]), P[2] + t * (Q[2] - P[2])]); }
          }
          if (hits.length >= 2) { dTr += pth([hits[0], hits[1]]); segs++; }
          if (hits.length === 4) dTr += pth([hits[2], hits[3]]);
        }
      });
      const nmx = ['x', 'y', 'z'][tax];
      tex(mT, `\\text{trace at } ${nmx}=${N2(k)}`);
      big.textContent = 'Trace: ' + (cur.tr && tax === 2 ? cur.tr(Math.round(k * 100) / 100) : segs ? 'a curve (red)' : 'empty');
    }
    gTr.setAttribute('d', dTr);
    // graph extras
    gX.textContent = '';
    if (o.curvature) {
      const samples = Array.from({length:61}, (_,i) => cur.R*(i/30-1));
      E('path',{d:pth(samples.map(t => [t,0,cur.g(t,0)])),class:'sx3'},gX);
      E('path',{d:pth(samples.map(t => [0,t,cur.g(0,t)])),class:'sy3'},gX);
      E('circle',{cx:0,cy:0,r:0.14,class:'pt3d'},gX);
    }
    if (o.tan && cur.g) {
      const g = cur.g, z0 = g(a, b), gr = d1(g, a, b), R = cur.R, xs = [], ys = [];
      for (let i = 0; i <= 60; i++) { const t = -R + 2 * R * i / 60; xs.push([t, b, g(t, b)]); ys.push([a, t, g(a, t)]); }
      if (o.tan !== 'slices') { const c = 0.9, sq = [[-c, -c], [c, -c], [c, c], [-c, c]].map(([h, kk]) => [a + h, b + kk, z0 + gr[0] * h + gr[1] * kk]); E('path', { d: pth(sq) + 'Z', class: 'tp3' }, gX); }
      E('path', { d: pth(xs), class: 'sx3' }, gX); E('path', { d: pth(ys), class: 'sy3' }, gX);
      E('path', { d: pth([[a - 1, b, z0 - gr[0]], [a + 1, b, z0 + gr[0]]]), class: 'ln3x' }, gX);
      E('path', { d: pth([[a, b - 1, z0 - gr[1]], [a, b + 1, z0 + gr[1]]]), class: 'ln3y' }, gX);
      const pp = P3([a, b, z0]); E('circle', { cx: pp[0], cy: pp[1], r: 0.12, class: 'pt3d' }, gX);
      tex(mT, `f_x=${N2(gr[0])},\\ f_y=${N2(gr[1])},\\ \\ z=${N2(z0)}${gr[0] >= 0 ? '+' : ''}${N2(gr[0])}(x-${N2(a)})${gr[1] >= 0 ? '+' : ''}${N2(gr[1])}(y-${N2(b)})`.replace(/-\-/g, '+'));
      big.textContent = 'Point (' + TX(a) + ', ' + TX(b) + ', ' + TX(z0) + ')';
      note.textContent = 'Orange curve: y held fixed (slope fx). Purple curve: x held fixed (slope fy). Dashed lines are their tangent lines' + (o.tan !== 'slices' ? '; the orange patch is the tangent plane.' : '.');
    }
  }
  // rotation
  svg.addEventListener('pointerdown', ev => {
    ev.preventDefault(); try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    let x0 = ev.clientX, y0 = ev.clientY; const w = svg.getBoundingClientRect().width || 300;
    const mv = e => { az -= (e.clientX - x0) / w * 3.2; el = clamp(el + (e.clientY - y0) / w * 3.2, -1.45, 1.45); x0 = e.clientX; y0 = e.clientY; draw(); };
    const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); };
    svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  });
  svg.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[ev.key];
    if (!d) return; ev.preventDefault(); az += d[0]; el = clamp(el + d[1], -1.45, 1.45); draw();
  });
  if (o.list) presets(side, o.list.map(s => [SF[s].nm, s]), s => { key = s; build(); });
  let ksl = null;
  if (o.tr) ksl = slider(side, 'Height k of the slicing plane' + (tax === 2 ? '' : ' (' + ['x', 'y', 'z'][tax] + ' = k)'), -2, 2, 0.05, k, v => { k = v; draw(); });
  if (o.tan) { const R = SF[key].R; slider(side, 'a (x-coordinate)', -R + 0.2, R - 0.2, 0.1, a, v => { a = v; draw(); }); slider(side, 'b (y-coordinate)', -R + 0.2, R - 0.2, 0.1, b, v => { b = v; draw(); }); }
  build();
};

// ---------- Riemann sums on a rectangle ----------
const RIE = {
  lin: { f: (x, y) => x + 2 * y, t: 'x+2y', R: [0, 2, 1, 3], I: 20, nm: 'x+2y' },
  xy: { f: (x, y) => x * y, t: 'xy', R: [0, 2, 0, 2], I: 4, nm: 'xy' },
  bowl: { f: (x, y) => x * x + y * y, t: 'x^2+y^2', R: [0, 1, 0, 1], I: 2 / 3, nm: 'x²+y²' },
  mixed: { f: (x, y) => x - y, t: 'x-y', R: [0, 2, 0, 2], I: 0, nm: 'x−y (signed)' },
  wave: { f: (x, y) => Math.sin(x) * Math.sin(y), t: '\\sin x\\sin y', R: [0, Math.PI, 0, Math.PI], I: 4, nm: 'sin x sin y' }
};
VIZ.riemann2d = (host, o = {}) => {
  let key = o.fn || 'lin', m = o.m || 4, n = o.n || 4, mode = o.mode || 'lower';
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), big = H('p', 'big', '', side), mS = H('div', 'm', '', side), note = H('p', '', '', side);
  let P, seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function build() { wrap.textContent = ''; const c = RIE[key]; P = plot2(wrap, [Math.min(0, c.R[0]) - 0.15, c.R[1] + 0.15, Math.min(0, c.R[2]) - 0.15, c.R[3] + 0.15]); draw(); }
  function draw() {
    const c = RIE[key], f = c.f, [a, b, cc, d] = c.R, dx = (b - a) / m, dy = (d - cc) / n;
    P.g.textContent = ''; seed = 7;
    let L = 0, U = 0, S = 0, amax = 0;
    const cells = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const x0 = a + i * dx, y0 = cc + j * dy; let lo = Infinity, hi = -Infinity;
      for (let p = 0; p <= 6; p++) for (let q = 0; q <= 6; q++) { const v = f(x0 + dx * p / 6, y0 + dy * q / 6); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      let t;
      if (mode === 'lower' || mode === 'upper') t = null;
      else if (mode === 'mid') t = [x0 + dx / 2, y0 + dy / 2];
      else if (mode === 'corner') t = [x0, y0];
      else t = [x0 + dx * rnd(), y0 + dy * rnd()];
      const h = mode === 'lower' ? lo : mode === 'upper' ? hi : f(t[0], t[1]);
      L += lo * dx * dy; U += hi * dx * dy; S += h * dx * dy; amax = Math.max(amax, Math.abs(h));
      cells.push([x0, y0, h, t]);
    }
    cells.forEach(([x0, y0, h, t]) => {
      E('rect', { x: P.X(x0), y: P.Y(y0 + dy), width: dx * P.sc, height: dy * P.sc, class: 'cell', style: `fill:var(${h >= 0 ? '--blue' : '--red'});fill-opacity:${(0.08 + 0.55 * Math.abs(h) / (amax || 1)).toFixed(3)}` }, P.g);
      if (t) E('circle', { cx: P.X(t[0]), cy: P.Y(t[1]), r: 0.07, class: 'tag' }, P.g);
    });
    tex(mF, `f(x,y)=${c.t}\\ \\text{ on } [${N2(a)},${N2(b)}]\\times[${N2(cc)},${N2(d)}]`);
    const nm = { lower: 'Lower sum L', upper: 'Upper sum U', mid: 'Midpoint sum', corner: 'Lower-left corner sum', random: 'Random tags sum' }[mode];
    big.textContent = nm + ' = ' + (Math.round(S * 1000) / 1000).toString().replace('-', '−');
    tex(mS, `L=${fx3(L)}\\le \\iint f\\,dA=${fx3(c.I)}\\le U=${fx3(U)},\\quad U-L=${fx3(U - L)}`);
    note.textContent = m * n + ' cells, each of area ' + (Math.round(dx * dy * 1000) / 1000) + '. Darker cells are taller columns' + (c.I === 0 ? '; red cells count negatively.' : '.') + ' Raise m and n: the gap U − L shrinks to 0.';
  }
  slider(side, 'm (x-intervals)', 1, 20, 1, m, v => { m = v; draw(); });
  slider(side, 'n (y-intervals)', 1, 20, 1, n, v => { n = v; draw(); });
  presets(side, [['Lower', 'lower'], ['Upper', 'upper'], ['Midpoint', 'mid'], ['Corner', 'corner'], ['Random tags', 'random']], v => { mode = v; draw(); });
  if (o.fns) presets(side, o.fns.map(k => [RIE[k].nm, k]), k => { key = k; build(); });
  build();
};

// ---------- Type I / Type II regions ----------
const SQ = Math.sqrt;
const REG = {
  parab: { box: [-0.25, 1.25, -0.25, 1.25], A: 1 / 6, I: { r: [0, 1], lo: x => x * x, hi: x => x, tl: 'x^2', th: 'x' }, II: { r: [0, 1], lo: y => y, hi: y => SQ(y), tl: 'y', th: '\\sqrt y' }, nm: 'y=x² to y=x' },
  tri: { box: [-0.4, 2.4, -0.4, 2.4], A: 2, I: { r: [0, 2], lo: () => 0, hi: x => x, tl: '0', th: 'x' }, II: { r: [0, 2], lo: y => y, hi: () => 2, tl: 'y', th: '2' }, nm: 'Triangle' },
  sqrt: { box: [-0.4, 4.4, -0.4, 4.4], A: 16 / 3, I: { r: [0, 4], lo: () => 0, hi: x => SQ(x), tl: '0', th: '\\sqrt x' }, II: { r: [0, 2], lo: y => y * y, hi: () => 4, tl: 'y^2', th: '4' }, nm: 'Under √x' },
  tent: { box: [-0.3, 2.3, -0.3, 2.3], A: 1, I: { r: [0, 2], lo: () => 0, hi: x => Math.min(x, 2 - x), tl: '0', th: '\\min(x,\\,2-x)' }, II: { r: [0, 1], lo: y => y, hi: y => 2 - y, tl: 'y', th: '2-y' }, nm: 'Tent (split)' },
  half: { box: [-2.3, 2.3, -0.6, 2.3], A: 2 * Math.PI, I: { r: [-2, 2], lo: () => 0, hi: x => SQ(Math.max(0, 4 - x * x)), tl: '0', th: '\\sqrt{4-x^2}' }, II: { r: [0, 2], lo: y => -SQ(Math.max(0, 4 - y * y)), hi: y => SQ(Math.max(0, 4 - y * y)), tl: '-\\sqrt{4-y^2}', th: '\\sqrt{4-y^2}' }, nm: 'Half disk' }
};
VIZ.region2d = (host, o = {}) => {
  let key = o.reg || 'parab', type = o.type || 'I', t = 0.5;
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const side = H('div', 'vzr', '', host);
  const mS = H('div', 'm', '', side), big = H('p', 'big', '', side), mA = H('div', 'm', '', side), note = H('p', '', '', side);
  let P, poly1, seg, d1e, d2e, tsl;
  function build() {
    wrap.textContent = ''; const c = REG[key]; P = plot2(wrap, c.box);
    const I = c.I, pts = [];
    for (let i = 0; i <= 120; i++) { const x = I.r[0] + (I.r[1] - I.r[0]) * i / 120; pts.push([x, I.hi(x)]); }
    for (let i = 120; i >= 0; i--) { const x = I.r[0] + (I.r[1] - I.r[0]) * i / 120; pts.push([x, I.lo(x)]); }
    poly1 = E('path', { d: poly(pts, P.X, P.Y) + 'Z', class: 'rg' }, P.g);
    seg = E('line', { class: 'sl' }, P.g); d1e = E('circle', { r: 0.1, class: 'sld' }, P.g); d2e = E('circle', { r: 0.1, class: 'sld' }, P.g);
    const T = c[type]; if (tsl) { tsl.el.min = T.r[0]; tsl.el.max = T.r[1]; t = clamp(t, T.r[0], T.r[1]); tsl.set(t); }
    draw();
  }
  function draw() {
    const c = REG[key], T = c[type], lo = T.lo(t), hi = T.hi(t);
    if (type === 'I') { set(seg, { x1: P.X(t), y1: P.Y(lo), x2: P.X(t), y2: P.Y(hi) }); set(d1e, { cx: P.X(t), cy: P.Y(lo) }); set(d2e, { cx: P.X(t), cy: P.Y(hi) }); }
    else { set(seg, { x1: P.X(lo), y1: P.Y(t), x2: P.X(hi), y2: P.Y(t) }); set(d1e, { cx: P.X(lo), cy: P.Y(t) }); set(d2e, { cx: P.X(hi), cy: P.Y(t) }); }
    const v = type === 'I' ? 'x' : 'y', w = type === 'I' ? 'y' : 'x';
    tex(mS, type === 'I' ? `\\iint_D f\\,dA=\\int_{${N2(T.r[0])}}^{${N2(T.r[1])}}\\int_{${T.tl}}^{${T.th}} f\\,dy\\,dx` : `\\iint_D f\\,dA=\\int_{${N2(T.r[0])}}^{${N2(T.r[1])}}\\int_{${T.tl}}^{${T.th}} f\\,dx\\,dy`);
    big.textContent = 'At ' + v + ' = ' + TX(t) + ':  ' + w + ' runs from ' + TX(lo) + ' to ' + TX(hi) + '  (length ' + TX(hi - lo) + ')';
    tex(mA, `\\text{Area}=\\iint_D 1\\,dA=${N2(c.A)}`);
    note.textContent = type === 'I' ? 'Type I: freeze x, the orange slice is vertical. Its bottom is the inner lower limit, its top the inner upper limit.' : 'Type II: freeze y, the orange slice is horizontal. Its left end is the inner lower limit, its right end the inner upper limit.';
  }
  tsl = slider(side, 'Slice position', 0, 1, 0.02, t, v => { t = v; draw(); });
  presets(side, [['Vertical slices (Type I)', 'I'], ['Horizontal slices (Type II)', 'II']], v => { type = v; build(); });
  if (o.regs) presets(side, o.regs.map(k => [REG[k].nm, k]), k => { key = k; build(); });
  build();
};

// ---------- Jacobian of a nonlinear map ----------
const MAPS = {
  polar: { F: (u, v) => [u * Math.cos(v), u * Math.sin(v)], U: [0, 2.5], V: [0, TAU], t: '(r,\\theta)\\mapsto(r\\cos\\theta,\\ r\\sin\\theta)', R: 3, nm: 'Polar', at: [1.5, 0.8], un: 'r', vn: 'θ' },
  square: { F: (u, v) => [u * u - v * v, 2 * u * v], U: [0, 1.6], V: [-1.4, 1.4], t: '(u,v)\\mapsto(u^2-v^2,\\ 2uv)', R: 3, nm: 'Squaring', at: [1, 0.5], un: 'u', vn: 'v' },
  expm: { F: (u, v) => [Math.exp(u) * Math.cos(v), Math.exp(u) * Math.sin(v)], U: [-1, 1], V: [0, TAU], t: '(u,v)\\mapsto(e^u\\cos v,\\ e^u\\sin v)', R: 3, nm: 'Exponential', at: [0, 1], un: 'u', vn: 'v' },
  fold: { F: (u, v) => [u, v * v], U: [-1.6, 1.6], V: [-1.6, 1.6], t: '(u,v)\\mapsto(u,\\ v^2)', R: 3, nm: 'Fold', at: [0.5, 0.8], un: 'u', vn: 'v' },
  shear: { F: (u, v) => [u + 0.8 * v, v], U: [-1.6, 1.6], V: [-1.6, 1.6], t: '(u,v)\\mapsto(u+0.8v,\\ v)', R: 3, nm: 'Shear', at: [0.5, 0.5], un: 'u', vn: 'v' },
  swap: { F: (u, v) => [v + 0.2 * u, u], U: [-1.6, 1.6], V: [-1.6, 1.6], t: '(u,v)\\mapsto(v+0.2u,\\ u)', R: 3, nm: 'Flip', at: [0.5, 0.5], un: 'u', vn: 'v' }
};
VIZ.jacgrid = (host, o = {}) => {
  let key = o.map || 'polar', u0, v0, h = o.h || 0.4;
  const wrap = H('div', '', '', host); wrap.style.minWidth = '0';
  const side = H('div', 'vzr', '', host);
  const mF = H('div', 'm', '', side), mJ = H('div', 'm', '', side), big = H('p', 'big', '', side), note = H('p', '', '', side);
  let P, gG, img, par, dot, us, vs;
  function build() {
    wrap.textContent = ''; const c = MAPS[key]; P = plot2(wrap, [-c.R, c.R, -c.R, c.R]);
    gG = E('g', {}, P.g);
    for (let i = 0; i <= 8; i++) {
      const u = c.U[0] + (c.U[1] - c.U[0]) * i / 8, v = c.V[0] + (c.V[1] - c.V[0]) * i / 8, A = [], Bp = [];
      for (let j = 0; j <= 80; j++) { const s = j / 80; A.push(c.F(u, c.V[0] + (c.V[1] - c.V[0]) * s)); Bp.push(c.F(c.U[0] + (c.U[1] - c.U[0]) * s, v)); }
      E('path', { d: poly(A, P.X, P.Y), class: 'cg' }, gG); E('path', { d: poly(Bp, P.X, P.Y), class: 'cg' }, gG);
    }
    img = E('path', { class: 'im' }, P.g); par = E('path', { class: 'jp' }, P.g); dot = E('circle', { r: 0.1, class: 'bp' }, P.g);
    tex(mF, c.t);
    if (!us) {
      us = slider(side, 'First input (r or u)', c.U[0], c.U[1], 0.05, c.at[0], v => { u0 = v; draw(); });
      vs = slider(side, 'Second input (θ or v)', c.V[0], c.V[1], 0.05, c.at[1], v => { v0 = v; draw(); });
      slider(side, 'Square side h', 0.05, 1, 0.05, h, v => { h = v; draw(); });
    } else { us.el.min = c.U[0]; us.el.max = c.U[1]; vs.el.min = c.V[0]; vs.el.max = c.V[1]; us.set(c.at[0]); vs.set(c.at[1]); }
    u0 = c.at[0]; v0 = c.at[1];
    draw();
  }
  function draw() {
    const c = MAPS[key], F = c.F, e = 1e-5, p = F(u0, v0);
    const J = [[(F(u0 + e, v0)[0] - F(u0 - e, v0)[0]) / (2 * e), (F(u0, v0 + e)[0] - F(u0, v0 - e)[0]) / (2 * e)], [(F(u0 + e, v0)[1] - F(u0 - e, v0)[1]) / (2 * e), (F(u0, v0 + e)[1] - F(u0, v0 - e)[1]) / (2 * e)]];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const bd = [];
    for (let i = 0; i < 12; i++) bd.push(F(u0 + h * i / 12, v0));
    for (let i = 0; i < 12; i++) bd.push(F(u0 + h, v0 + h * i / 12));
    for (let i = 12; i > 0; i--) bd.push(F(u0 + h * i / 12, v0 + h));
    for (let i = 12; i > 0; i--) bd.push(F(u0, v0 + h * i / 12));
    let A = 0; for (let i = 0; i < bd.length; i++) { const q = bd[i], r = bd[(i + 1) % bd.length]; A += q[0] * r[1] - r[0] * q[1]; } A /= 2;
    img.setAttribute('d', poly(bd, P.X, P.Y) + 'Z');
    const c1 = [J[0][0] * h, J[1][0] * h], c2 = [J[0][1] * h, J[1][1] * h];
    par.setAttribute('d', poly([p, [p[0] + c1[0], p[1] + c1[1]], [p[0] + c1[0] + c2[0], p[1] + c1[1] + c2[1]], [p[0] + c2[0], p[1] + c2[1]]], P.X, P.Y) + 'Z');
    par.setAttribute('class', 'jp' + (det < 0 ? ' neg' : ''));
    set(dot, { cx: P.X(p[0]), cy: P.Y(p[1]) });
    tex(mJ, `J=\\begin{bmatrix} ${N2(J[0][0])} & ${N2(J[0][1])} \\\\ ${N2(J[1][0])} & ${N2(J[1][1])} \\end{bmatrix},\\quad \\det J=${N2(det)}`);
    big.textContent = 'Image area ÷ h² = ' + TX(Math.abs(A) / (h * h)) + '   vs   |det J| = ' + TX(Math.abs(det));
    note.textContent = 'Blue: the true image of the small square. Orange outline: the Jacobian parallelogram' + (det < 0 ? ' (red: orientation flipped, det < 0)' : '') + '. Shrink h and the two areas agree.' + (Math.abs(det) < 0.02 ? ' Here det J ≈ 0: the map squashes the square flat.' : '');
  }
  if (o.maps) presets(side, o.maps.map(k => [MAPS[k].nm, k]), k => { key = k; build(); });
  build();
};
}
