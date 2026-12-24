// Shared globals for the content files, plus drawing helpers for interactive figures (exported as window.VZ).
window.R = String.raw;
window.COURSE = [];
window.VIZ = {};
{
const NS = 'http://www.w3.org/2000/svg';
const E = (t, a, p) => { const n = document.createElementNS(NS, t); if (a) for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
const set = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };
const H = (t, cls, html, p) => { const n = document.createElement(t); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (p) p.appendChild(n); return n; };
const G = x => { let r = Math.round(x * 100) / 100; if (Object.is(r, -0)) r = 0; return String(r); };
const F = x => G(x).replace('-', '−');
const tex = (el, s) => {
  if (window.katex) { try { window.katex.render(s, el, { throwOnError: false }); return; } catch (e) { /* fall through */ } }
  el.textContent = s.replace(/\\(begin|end)\{[a-z]+\}/g, '').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, '');
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function board(host, r) {
  const svg = E('svg', { viewBox: `${-r} ${-r} ${2 * r} ${2 * r}`, class: 'vz', role: 'img' });
  host.appendChild(svg);
  const g = E('g', { transform: 'scale(1,-1)' }, svg);
  for (let i = -r; i <= r; i++) {
    E('line', { x1: i, y1: -r, x2: i, y2: r, class: i ? 'gl' : 'ax' }, g);
    E('line', { x1: -r, y1: i, x2: r, y2: i, class: i ? 'gl' : 'ax' }, g);
  }
  const tk = E('g', {}, svg);
  for (let i = -r + 1; i < r; i++) {
    if (!i || i % 2) continue;
    E('text', { x: i, y: 0.62, 'text-anchor': 'middle' }, tk).textContent = F(i);
    E('text', { x: -0.22, y: -i + 0.15, 'text-anchor': 'end' }, tk).textContent = F(i);
  }
  const lay = E('g', {}, g);
  const top = E('g', { class: 'lb' }, svg);
  const pt = ev => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, -q.y];
  };
  return { svg, lay, top, pt, r };
}
const snap = (p, r) => p.map(v => clamp(Math.round(v * 2) / 2, -r + 0.5, r - 0.5));

function handle(B, cls, label, onMove) {
  const h = E('g', { class: 'hd ' + cls, tabindex: 0, role: 'slider', 'aria-label': label + ': drag, or use the arrow keys' }, B.lay);
  E('circle', { r: 0.62, class: 'hit' }, h);
  E('circle', { r: 0.22, class: 'knob' }, h);
  h.pos = [0, 0];
  h.at = (x, y) => { h.pos = [x, y]; h.setAttribute('transform', `translate(${x},${y})`); };
  h.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    h.classList.add('drag');
    const mv = e => onMove(snap(B.pt(e), B.r));
    const up = () => { h.classList.remove('drag'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
  h.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[ev.key];
    if (!d) return;
    ev.preventDefault();
    onMove(snap([h.pos[0] + d[0], h.pos[1] + d[1]], B.r));
  });
  return h;
}

function arrow(lay, cls) {
  const l = E('line', { class: cls }, lay);
  const hd = E('polygon', { class: cls + 'f' }, lay);
  return (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const vis = L < 1e-6 ? 'hidden' : 'visible';
    l.setAttribute('visibility', vis); hd.setAttribute('visibility', vis);
    if (L < 1e-6) return;
    const s = Math.min(0.45, L * 0.45), ux = dx / L, uy = dy / L, bx = b[0] - ux * s, by = b[1] - uy * s, w = s * 0.55;
    set(l, { x1: a[0], y1: a[1], x2: bx, y2: by });
    hd.setAttribute('points', `${b[0]},${b[1]} ${bx - uy * w},${by + ux * w} ${bx + uy * w},${by - ux * w}`);
  };
}
function label(B, txt) {
  const t = E('text', { 'text-anchor': 'middle' }, B.top); t.textContent = txt;
  return (x, y) => set(t, { x: x, y: -y });
}
function presets(side, list, apply) {
  const box = H('div', 'pre', null, side);
  list.forEach(p => { const b = H('button', 'ghost', null, box); b.type = 'button'; b.textContent = p[0]; b.addEventListener('click', () => apply(p[1])); });
}

window.VZ = { E, set, H, G, F, tex, clamp, board, snap, handle, arrow, label, presets };
}
