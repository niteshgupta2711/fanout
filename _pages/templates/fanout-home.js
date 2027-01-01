// The landing page's painting, brought to life.
//
// fanout-home.css already shows the painting as a still picture. This file draws the same
// picture on a canvas and adds slow wind, valley mist, a breathing lantern, symbols that
// drift up from the reader's book, and constellations of study ideas.
//
// That moving picture is also a cloud of points. The page opens as loose points that gather into
// the painting. The pointer stirs them up again, and a few quiet seconds later the picture is back.
//
// It all steps aside, and the still picture stays, when WebGL 2 is missing, the device is too
// slow, the visitor prefers reduced motion or saves data, or the scene is paused.
(() => {
  const PAINT_W = 1536;
  const PAINT_H = 1024;
  const FRAME_MS = 1000 / 30;
  const DUSK_MS = 3200;
  const MOTION_KEY = 'fanout-scene-motion';
  const GATHERING = 'fanout-gathering';    // the still picture waits while the points gather
  const root = document.documentElement;
  const source = document.currentScript.src;
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const VERTEX = `#version 300 es
    void main() {
      vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(corner * 2. - 1., 0., 1.);
    }`;

  // Shared by the programs: where a place on screen sits on the painting, and how the wind moves it.
  const WIND = `
    uniform sampler2D uMap;      // r: how freely it sways, g: open sky and hills, b: lantern light
    uniform vec2 uView;          // canvas size in CSS pixels
    uniform vec3 uFit;           // left, top and scale of the painting, in CSS pixels
    uniform float uPixels;       // canvas pixels per CSS pixel
    uniform float uTime;
    uniform vec2 uLook;
    const vec2 SIZE = vec2(1536., 1024.);

    vec2 painted(vec2 css) { return (css - uFit.xy) / uFit.z; }
    float bump(vec2 p, vec2 centre, vec2 reach) { vec2 d = (p - centre) / reach; return exp(-dot(d, d)); }

    vec2 windblown(vec2 p) {
      float free = texture(uMap, p / SIZE).r;
      float gust = .62 + .38 * sin(uTime * .17 + p.x * .0023) * sin(uTime * .071 + 1.3);
      float slow = sin(uTime * .60 + p.x * .0060 + p.y * .0040);
      float mid = sin(uTime * 1.23 + p.x * .0170 - p.y * .0110);
      float flutter = sin(uTime * 2.70 + p.x * .0610 + p.y * .0470) * sin(uTime * .90 + p.x * .013);
      vec2 move = free * gust * vec2(slow * 3.6 + mid * 1.4 + flutter * .6,
                                     (slow * 1.2 + mid * .9 + flutter * .6) * step(p.y, 700.));
      // The lantern hangs from the branch at (1056, 354).
      float hang = smoothstep(48., 25., abs(p.x - 1056.)) * smoothstep(372., 500., p.y) * smoothstep(610., 585., p.y);
      move.x += hang * (p.y - 354.) * (.013 * sin(uTime * 1.55) + .007 * sin(uTime * .83));
      // The reader and the cat breathe.
      move.y += bump(p, vec2(1236., 712.), vec2(66., 84.)) * .9 * sin(uTime * 1.30);
      move.y += bump(p, vec2(1146., 882.), vec2(58., 27.)) * 1.2 * sin(uTime * 1.72) * smoothstep(926., 896., p.y);
      float near = .12 + .6 * smoothstep(480., 1420., p.x) + .4 * smoothstep(660., 1010., p.y);
      return p - move + uLook * near;
    }`;
  const SCREEN = `
    vec2 screen() { return vec2(gl_FragCoord.x, uView.y * uPixels - gl_FragCoord.y) / uPixels; }`;

  const SCENE = `#version 300 es
    precision highp float;
    uniform sampler2D uDay, uNight, uNoise;
    uniform float uDusk;         // 0: golden hour, 1: lantern light
    uniform float uUpright;
    out vec4 colour;
    ${WIND}${SCREEN}
    float noise(vec2 p) { return texture(uNoise, p).r; }

    void main() {
      vec2 css = screen();
      vec2 p = painted(css);
      vec2 q = windblown(p);
      vec3 map = texture(uMap, q / SIZE).rgb;
      float open = map.g;
      vec3 day = texture(uDay, q / SIZE, -.45).rgb;
      vec3 night = texture(uNight, q / SIZE, -.45).rgb;

      // Evening arrives from the top of the sky down; the lantern is lit last.
      float dusk = smoothstep(0., 1., uDusk * 1.6 - .6 * clamp(p.y / 760., 0., 1.));
      float lit = smoothstep(.58, .96, uDusk);
      float breath = sin(uTime * .6283);     // one slow breath every ten seconds
      float flame = noise(vec2(uTime * .11, .23)) - .5;
      night *= mix(1. / (1. + 2.4 * map.b), 1., lit) * (1. + map.b * lit * (.060 * breath + .10 * flame));
      vec3 c = mix(day, night, dusk);

      // Low sun, or the last of its glow.
      vec2 sun = p - vec2(985., 652.);
      float far = length(sun);
      c += mix(vec3(1., .76, .44), vec3(.80, .42, .26), dusk) * exp(-far / 250.) * (.030 + .026 * breath) * (.35 + .65 * open);
      float shaft = smoothstep(.46, .86, noise(vec2(atan(sun.y, sun.x) * .62, uTime * .0035)));
      c += vec3(1., .84, .58) * shaft * exp(-far / 430.) * smoothstep(36., 190., far) * .085 * (1. - dusk) * (.45 + .55 * open);

      // Mist slides between the hills.
      float valley = smoothstep(676., 790., p.y) * smoothstep(1010., 905., p.y) * open;
      float drift = noise(vec2(p.x * .00080 - uTime * .0024, p.y * .0031)) * .6
                  + noise(vec2(p.x * .00190 + uTime * .0031, p.y * .0057 + .4)) * .4;
      c = mix(c, mix(vec3(.95, .85, .72), vec3(.43, .345, .44), dusk), smoothstep(.40, .78, drift) * valley * .46);
      float cloud = noise(vec2(p.x * .00042 - uTime * .0007, p.y * .0019 + .2));
      c = mix(c, mix(vec3(.985, .93, .84), vec3(.50, .36, .42), dusk),
              smoothstep(.50, .90, cloud) * smoothstep(120., 380., p.y) * smoothstep(690., 560., p.y) * open * .20);

      // Steam from the tea.
      float rise = (881. - p.y) / 84.;
      if (rise > 0. && rise < 1. && abs(p.x - 777.) < 40.) {
        float wisp = (p.x - 773.5 - 5. * rise - 7. * rise * sin(p.y * .055 + uTime * .8)) / (4.5 + 9. * rise);
        float body = smoothstep(.34, .74, noise(vec2(p.x * .011, p.y * .008 + uTime * .035)));
        c = mix(c, mix(vec3(1., .97, .90), vec3(.80, .68, .68), dusk),
                exp(-wisp * wisp) * smoothstep(0., .14, rise) * (1. - rise) * body * .55);
      }

      // On tall screens the painting sits at the bottom and melts into plain sky above.
      if (uUpright > .5) {
        float height = clamp(css.y / max(uFit.y + 260. * uFit.z, 1.), 0., 1.);
        vec3 above = mix(mix(vec3(.902, .878, .804), vec3(.941, .898, .800), height),
                         mix(vec3(.098, .110, .196), vec3(.157, .152, .270), height), dusk);
        c = mix(above, c, smoothstep(0., 330., p.y));
      }

      // Paper grain, and dither so the long gradients never band.
      float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
      c *= 1. + (noise(css * .0061) - .5) * .022;
      colour = vec4(c + grain * (2.2 / 255.), 1.);
    }`;

  const SPRITE_VERTEX = `#version 300 es
    layout(location = 0) in vec4 aBox;     // centre and half size, in CSS pixels
    layout(location = 1) in vec3 aLook;    // rotation, atlas cell, hides behind the tree
    layout(location = 2) in vec4 aColour;
    uniform vec2 uCanvas;
    out vec2 vCell;
    out vec4 vColour;
    out float vBehind;
    void main() {
      vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
      vec2 offset = (corner * 2. - 1.) * aBox.zw;
      float s = sin(aLook.x), k = cos(aLook.x);
      vec2 css = aBox.xy + vec2(offset.x * k - offset.y * s, offset.x * s + offset.y * k);
      vCell = (vec2(mod(aLook.y, 4.), floor(aLook.y / 4.)) + mix(vec2(.02), vec2(.98), corner)) / 4.;
      vColour = aColour;
      vBehind = aLook.z;
      gl_Position = vec4(css.x / uCanvas.x * 2. - 1., 1. - css.y / uCanvas.y * 2., 0., 1.);
    }`;

  const SPRITE = `#version 300 es
    precision highp float;
    uniform sampler2D uAtlas;
    uniform float uGlow;
    in vec2 vCell;
    in vec4 vColour;
    in float vBehind;
    out vec4 colour;
    ${WIND}${SCREEN}
    void main() {
      float a = texture(uAtlas, vCell).a * vColour.a;
      if (vBehind > .5) a *= smoothstep(.55, .95, texture(uMap, windblown(painted(screen())) / SIZE).g);
      colour = vec4(vColour.rgb * a, a * (1. - uGlow));
    }`;

  // One step of every point's flight. A point remembers how far it is from home, how fast it is
  // going, how long it has been left alone, and how far it has fused back into the picture.
  const CLOUD_STEP = `#version 300 es
    precision highp float;
    layout(location = 0) in vec4 aHome;    // place in CSS pixels, then two random numbers
    layout(location = 2) in vec4 aPlace;   // offset from home (z: towards the reader), fused 0 to 1
    layout(location = 3) in vec4 aMove;    // velocity, seconds left alone (below 0: not yet called home)
    uniform float uStep, uTime, uFinish;
    uniform vec4 uStroke;                  // the pointer's path since the last step
    uniform vec2 uSweep;                   // its velocity
    uniform vec3 uStir;                    // 1 while it moves, brush size, how far the picture loosens
    out vec4 vPlace;
    out vec4 vMove;                        // rest stops counting at 4, so a settled point wakes at once

    vec2 eddy(vec2 p, vec2 along, float fine, float pace) {
      return vec2(-along.y, along.x) * sin(dot(p, along) * fine + uTime * pace);
    }
    vec2 air(vec2 p) {
      return eddy(p, vec2(.92, .39), .0060, .31) + .9 * eddy(p, vec2(-.45, .89), .0083, .27)
           + .7 * eddy(p, vec2(.17, -.98), .0121, .43) + .5 * eddy(p, vec2(-.87, -.49), .0172, .52)
           + .3 * eddy(p, vec2(.64, .77), .0270, .71);
    }

    void main() {
      vec3 offset = aPlace.xyz, velocity = aMove.xyz;
      float fused = aPlace.w, rest = aMove.w;
      vec2 at = aHome.xy + offset.xy;

      vec2 path = uStroke.zw - uStroke.xy;
      vec2 away = at - uStroke.xy - path * clamp(dot(at - uStroke.xy, path) / max(dot(path, path), .001), 0., 1.);
      float gap = length(away);
      float brush = uStir.x * exp(-gap * gap / (uStir.y * uStir.y));
      float loosen = uStir.x * smoothstep(uStir.z, uStir.z * .5, gap + (aHome.z - .5) * 90.);
      if (rest > 0.) rest *= 1. - min(1., max(brush, loosen) * uStep * 24.);
      rest += uStep;

      // The pointer carries points along, tumbles them, and spreads them a little. Right under it
      // nothing pushes sideways, so it rolls through the points instead of cutting a slit in them.
      float speed = length(uSweep);
      vec2 aside = away / uStir.y;
      float side = aHome.w < .5 ? 1. : -1.;
      vec2 tumble = air(at * 2.6 + aHome.zw * 220.) * .085 + vec2(aside.y, -aside.x) * side * .10 + aside * .09;
      vec3 swept = vec3(uSweep * (.10 + .20 * aHome.z) + tumble * speed, (aHome.w - .3) * 2.6);
      velocity += (swept - velocity) * min(1., brush * uStep * (6. + 6. * aHome.z));

      // Left alone, each one drifts on the air for a moment and then heads home.
      float pull = rest < 0. ? 0. : mix(1.5, 10., smoothstep(.2, 2.8, rest)) * (.7 + .6 * aHome.w);
      float drag = 1.8 * sqrt(pull) + .6;
      vec2 drift = air(at) * 20. * (1. - smoothstep(.4, 3., rest)) * (1. - fused);
      velocity += (vec3(drift, 0.) - velocity * drag - offset * pull) * uStep;
      offset += velocity * uStep;

      if (rest < .5) fused -= uStep * (1.3 + 1.7 * aHome.z + 4. * brush);
      else if (rest > 1.9 + .8 * aHome.z) fused += uStep * .48 * smoothstep(5., .8, length(offset.xy));
      fused = clamp(max(fused, uFinish), 0., 1.);
      vPlace = vec4(offset * (1. - uFinish), fused);
      vMove = vec4(velocity * (1. - uFinish), min(rest, 4.));
    }`;
  const CLOUD_STEP_END = `#version 300 es
    void main() {}`;

  // Behind the points: the same picture, out of focus and mostly paper until they come home.
  const CLOUD_PAPER = `#version 300 es
    precision highp float;
    uniform sampler2D uPicture;
    uniform vec2 uCanvas;
    uniform float uDusk, uPaper;
    out vec4 colour;
    void main() {
      vec2 at = gl_FragCoord.xy / uCanvas, d = 30. / uCanvas;
      vec3 soft = textureLod(uPicture, at, 5.).rgb * .28;
      soft += (textureLod(uPicture, at + d, 5.).rgb + textureLod(uPicture, at - d, 5.).rgb
             + textureLod(uPicture, at + vec2(d.x, -d.y), 5.).rgb + textureLod(uPicture, at + vec2(-d.x, d.y), 5.).rgb) * .18;
      float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
      colour = vec4(mix(soft, mix(vec3(.972, .942, .880), vec3(.070, .068, .130), uDusk), uPaper) + grain * (2.2 / 255.), 1.);
    }`;

  // A loose point is a round dot of its home's colour. As it fuses it grows into the tile of
  // picture it stands for, so once every point is home the picture is whole, pixel for pixel.
  const CLOUD_VERTEX = `#version 300 es
    precision highp float;
    layout(location = 0) in vec4 aHome;
    layout(location = 1) in float aNear;   // 0: far sky, 1: foreground
    layout(location = 2) in vec4 aPlace;
    uniform sampler2D uPicture;
    uniform float uSpacing;
    uniform vec2 uTilt;
    flat out vec3 vTint;
    flat out vec2 vMoved;
    flat out vec3 vShape;                  // point size and radius in canvas pixels, fused
    ${WIND}
    void main() {
      float fused = smoothstep(0., 1., aPlace.w);
      float loose = 1. - fused;
      vec2 p = painted(aHome.xy);
      vec2 home = aHome.xy + (p - windblown(p)) * uFit.z * loose;
      vec2 moved = aPlace.xy * (1. - smoothstep(.6, 1., fused)) + uTilt * (aNear - .45 + (aHome.w - .5) * .2) * loose;
      float bead = uSpacing * (.27 + .17 * aHome.z) * (.82 + .34 * aNear) * clamp(1. + .5 * aPlace.z, .5, 2.);
      float radius = mix(bead, uSpacing * .9, fused) * uPixels;
      vTint = textureLod(uPicture, vec2(home.x, uView.y - home.y) / uView, 1.).rgb * (1. + (aHome.w - .5) * .16);
      vMoved = (home - aHome.xy + moved) * vec2(1., -1.) * uPixels;
      if (fused >= 1.) vMoved = vec2(0.);
      vShape = vec3(2. * radius + 2., radius, fused);
      vec2 css = home + moved;
      gl_Position = vec4(css.x / uView.x * 2. - 1., 1. - css.y / uView.y * 2., 0., 1.);
      gl_PointSize = vShape.x;
    }`;
  const CLOUD_POINT = `#version 300 es
    precision highp float;
    uniform sampler2D uPicture;
    uniform vec2 uCanvas;
    flat in vec3 vTint;
    flat in vec2 vMoved;
    flat in vec3 vShape;
    out vec4 colour;
    void main() {
      float a = clamp(vShape.y - length(gl_PointCoord - .5) * vShape.x + .5, 0., 1.);
      if (a <= 0.) discard;
      vec3 tile = textureLod(uPicture, (gl_FragCoord.xy - vMoved) / uCanvas, 0.).rgb;
      colour = vec4(mix(vTint, tile, vShape.z), a);
    }`;
  const HOME_FLOATS = 5;
  const STATE_FLOATS = 8;
  const MAX_POINTS = 170000;
  const MARGIN = 30;        // points kept beyond each edge, so the cloud can tilt without baring one
  const SETTLED = 8;        // seconds after the last stir when any stragglers are brought home
  const SETTLING = 1.4;     // and how long that takes
  const BOOK = [1115, 690]; // the page gathers outward from the open book

  const SPRITE_FLOATS = 11;
  const MAX_SPRITES = 220;
  const DOT = 0, STAR = 1, LINE = 2, LEAF = 3, FIRST_GLYPH = 4;
  const GLYPHS = ['∑', '∫', '∂', 'λ', 'θ', 'π', '∇', '√', '∞', 'σ', 'x²', 'Δ'];

  // Study ideas as constellations. Points run 0–1 across and down; links are drawn in order.
  const CONSTELLATIONS = (() => {
    const chain = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
    const linked = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
    const tree = { points: [[0.04, 0.5]], links: [] };       // one idea fanning out into many
    [0.16, 0.5, 0.84].forEach(y => {
      const branch = tree.points.push([0.40, y]) - 1;
      tree.links.push([0, branch]);
      [-0.12, 0, 0.12].forEach(d => tree.links.push([branch, tree.points.push([0.80 + (d ? 0 : 0.07), y + d]) - 1]));
    });
    const net = { points: [], links: [] };                   // a small neural network
    const layers = [3, 4, 4, 2].map((n, l) => Array.from({ length: n }, (_, i) =>
      net.points.push([0.08 + l * 0.27, 0.5 + (i - (n - 1) / 2) * 0.27]) - 1));
    layers.slice(1).forEach((to, l) => layers[l].forEach(a => to.forEach(b => net.links.push([a, b]))));
    const bell = chain(19, t => [t, 0.86 - 0.78 * Math.exp(-(((t - 0.5) * 5.2) ** 2) / 2)]);
    const bowl = chain(17, t => [t, 0.06 + 0.86 * (1 - (2 * t - 1) ** 2)]);
    const steps = [0.07, 0.21, 0.32, 0.40, 0.455, 0.49].map(t => [t, 0.06 + 0.86 * (1 - (2 * t - 1) ** 2)]);
    const wave = chain(25, t => [t, 0.5 - 0.36 * Math.sin(t * Math.PI * 4)]);
    return [
      tree,
      { points: bell.concat([[0.5, 0.08], [0.5, 0.86]]), links: linked(19).concat([[19, 20]]), bright: [0, 9, 18, 20] },
      net,
      { points: bowl.concat(steps), links: linked(17), bright: [17, 18, 19, 20, 21, 22] },
      { points: wave.concat([[0, 0.5], [1, 0.5]]), links: [[25, 26]].concat(linked(25)), bright: [3, 9, 15, 21, 25, 26] },
    ];
  })();

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const between = (a, b) => a + Math.random() * (b - a);
  const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const isDark = () => root.dataset.theme === 'dark';

  function loadPicture(name) {
    const picture = new Image();
    picture.src = new URL(name, source).href;
    return picture.decode().then(() => picture);
  }

  function drawAtlas() {
    const cell = 128;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = cell * 4;
    const g = canvas.getContext('2d');
    const at = (index, draw) => {
      g.save();
      g.translate((index % 4 + 0.5) * cell, (Math.floor(index / 4) + 0.5) * cell);
      draw();
      g.restore();
    };
    const glow = stops => {
      const fill = g.createRadialGradient(0, 0, 0, 0, 0, 60);
      stops.forEach(([where, alpha]) => fill.addColorStop(where, `rgba(255,255,255,${alpha})`));
      g.fillStyle = fill;
      g.fillRect(-60, -60, 120, 120);
    };
    at(DOT, () => glow([[0, 1], [0.18, 0.75], [0.45, 0.22], [1, 0]]));
    at(STAR, () => glow([[0, 1], [0.16, 1], [0.26, 0.30], [0.55, 0.08], [1, 0]]));
    at(LINE, () => {
      const fill = g.createLinearGradient(0, -60, 0, 60);
      [[0, 0], [0.25, 0], [0.5, 1], [0.75, 0], [1, 0]].forEach(([where, alpha]) => fill.addColorStop(where, `rgba(255,255,255,${alpha})`));
      g.fillStyle = fill;
      g.fillRect(-64, -60, 128, 120);
    });
    at(LEAF, () => {
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(-52, 4);
      g.bezierCurveTo(-26, -34, 22, -34, 52, -4);
      g.bezierCurveTo(24, 26, -24, 32, -52, 4);
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.strokeStyle = 'rgba(0,0,0,.35)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-50, 4);
      g.quadraticCurveTo(0, -8, 46, -4);
      g.stroke();
    });
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    GLYPHS.forEach((glyph, i) => at(FIRST_GLYPH + i, () => {
      g.font = `italic ${glyph.length > 1 ? 66 : 82}px Georgia, "Times New Roman", serif`;
      g.fillText(glyph, 0, 4);
    }));
    return canvas;
  }

  // Soft, seamless cloud noise for mist, light shafts and paper grain.
  function drawNoise(size = 256) {
    const total = new Float32Array(size * size);
    [[4, 0.52], [8, 0.27], [16, 0.13], [32, 0.08]].forEach(([cells, weight]) => {
      const grid = Array.from({ length: cells * cells }, Math.random);
      const value = (x, y) => grid[(y % cells) * cells + (x % cells)];
      for (let y = 0; y < size; y++) {
        const gy = y / size * cells, y0 = Math.floor(gy), v = ease(0, 1, gy - y0);
        for (let x = 0; x < size; x++) {
          const gx = x / size * cells, x0 = Math.floor(gx), u = ease(0, 1, gx - x0);
          total[y * size + x] += weight * (
            (value(x0, y0) * (1 - u) + value(x0 + 1, y0) * u) * (1 - v) +
            (value(x0, y0 + 1) * (1 - u) + value(x0 + 1, y0 + 1) * u) * v);
        }
      }
    });
    let low = Infinity, high = -Infinity;
    total.forEach(v => { low = Math.min(low, v); high = Math.max(high, v); });
    return Uint8Array.from(total, v => (v - low) / (high - low) * 255);
  }

  class Cloud {
    constructor(scene, map) {
      this.scene = scene;
      this.gl = scene.gl;
      this.quiet = Infinity;
      this.stirring = 0;
      this.energy = 0;
      this.sweep = [0, 0];
      const small = document.createElement('canvas');
      small.width = 384;
      small.height = 256;
      const g = small.getContext('2d', { willReadFrequently: true });
      g.drawImage(map, 0, 0, 384, 256);
      this.map = g.getImageData(0, 0, 384, 256).data;
    }

    async load() {
      const { scene, gl } = this;
      [this.step, this.paper, this.point] = await Promise.all([
        scene.program(CLOUD_STEP, CLOUD_STEP_END, ['vPlace', 'vMove']),
        scene.program(VERTEX, CLOUD_PAPER),
        scene.program(CLOUD_VERTEX, CLOUD_POINT),
      ]);
      this.homes = gl.createBuffer();
      this.states = [gl.createBuffer(), gl.createBuffer()];
      this.now = 0;
      this.arrays = this.states.map(state => {
        const array = gl.createVertexArray();
        gl.bindVertexArray(array);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.homes);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, HOME_FLOATS * 4, 0);
        gl.vertexAttribPointer(1, 1, gl.FLOAT, false, HOME_FLOATS * 4, 16);
        gl.bindBuffer(gl.ARRAY_BUFFER, state);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, STATE_FLOATS * 4, 0);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, STATE_FLOATS * 4, 16);
        [0, 1, 2, 3].forEach(location => gl.enableVertexAttribArray(location));
        return array;
      });
      gl.bindVertexArray(null);
      this.feedback = gl.createTransformFeedback();
      this.frame = gl.createFramebuffer();
      return this;
    }

    get active() { return this.quiet < SETTLED + SETTLING; }

    // 0: far sky and hills, 1: the grass at the reader's feet.
    nearness(x, y) {
      const [left, top, scale] = this.scene.fit;
      const px = clamp((x - left) / scale, 0, PAINT_W - 1), py = clamp((y - top) / scale, 0, PAINT_H - 1);
      const open = this.map[(Math.floor(py / 4) * 384 + Math.floor(px / 4)) * 4 + 1] / 255;
      return 0.14 + 0.6 * (1 - open) + 0.26 * ease(560, 1020, py);
    }

    // Lay the points out for this window. A phone's address bar sliding away is not a new window.
    fit() {
      const { scene, gl } = this;
      const [width, height] = scene.view;
      if (width === this.width && height <= this.height && scene.quality === this.quality) return;
      Object.assign(this, { width, height: height + 140, quality: scene.quality, quiet: Infinity, energy: 0 });
      const spacing = Math.max(3, Math.sqrt(width * this.height / (0.866 * MAX_POINTS))) / scene.quality;
      const columns = Math.ceil((width + 2 * MARGIN) / spacing) + 1;
      const rows = Math.ceil((this.height + 2 * MARGIN) / (spacing * 0.866)) + 1;
      this.spacing = spacing;
      this.count = columns * rows;

      // Near points are drawn over far ones. Within a depth the order is random, so no rows show.
      const loose = new Float32Array(this.count * HOME_FLOATS);
      const layer = new Uint8Array(this.count);
      const starts = new Uint32Array(257);
      for (let i = 0; i < this.count; i++) {
        const row = Math.floor(i / columns);
        const x = (i % columns + (row % 2) / 2 + between(-0.22, 0.22)) * spacing - MARGIN;
        const y = (row * 0.866 + between(-0.22, 0.22)) * spacing - MARGIN;
        const near = this.nearness(x, y);
        loose.set([x, y, Math.random(), Math.random(), near], i * HOME_FLOATS);
        layer[i] = Math.min(15, Math.floor(near * 16)) * 16 + Math.floor(Math.random() * 16);
        starts[layer[i] + 1]++;
      }
      for (let i = 0; i < 256; i++) starts[i + 1] += starts[i];
      this.home = new Float32Array(loose.length);
      for (let i = 0; i < this.count; i++) {
        this.home.set(loose.subarray(i * HOME_FLOATS, (i + 1) * HOME_FLOATS), starts[layer[i]]++ * HOME_FLOATS);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.homes);
      gl.bufferData(gl.ARRAY_BUFFER, this.home, gl.STATIC_DRAW);
      this.place(() => [0, 0, 0, 1, 0, 0, 0, 4]);
    }

    place(where) {
      const { gl } = this;
      const state = new Float32Array(this.count * STATE_FLOATS);
      for (let i = 0; i < this.count; i++) {
        state.set(where(this.home[i * HOME_FLOATS], this.home[i * HOME_FLOATS + 1]), i * STATE_FLOATS);
      }
      this.states.forEach(buffer => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, state, gl.DYNAMIC_COPY);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }

    // Open as loose points, called home from the book outwards.
    gather() {
      const [left, top, scale] = this.scene.fit;
      const book = [left + BOOK[0] * scale, top + BOOK[1] * scale];
      const far = Math.hypot(this.width, this.height);
      this.place((x, y) => {
        const turn = between(0, 2 * Math.PI);
        const throwOut = far * 0.085 * Math.sqrt(-2 * Math.log(1 - Math.random() * 0.999));
        const wait = 0.5 + 2.4 * Math.hypot(x - book[0], y - book[1]) / far + between(0, 0.7);
        return [Math.cos(turn) * throwOut, Math.sin(turn) * throwOut, between(-0.8, 1), 0, 0, 0, 0, -wait];
      });
      this.quiet = -2.5;
    }

    // Bring everything home now, for a pause.
    settle() {
      if (this.active) this.quiet = Math.max(this.quiet, SETTLED);
    }

    // Take in the pointer's movement and move the points on. Says whether any are still out.
    advance(dt, pointer) {
      const from = this.pointer || pointer;
      this.pointer = pointer;
      if (!dt) return this.active;
      const path = pointer && from ? [pointer[0] - from[0], pointer[1] - from[1]] : [0, 0];
      const travel = Math.hypot(...path);
      if (travel > 0.5) {
        this.quiet = Math.min(0, this.quiet);
        this.stirring = 1;
        this.energy = Math.min(1, this.energy + travel / 2400);
      } else {
        this.quiet += dt;
        this.stirring *= Math.exp(-dt * 7);
      }
      this.energy *= Math.exp(-dt / 3.5);
      const limit = Math.min(1, 1500 * dt / Math.max(travel, 0.001)) / dt;
      this.sweep = blend(this.sweep, path.map(v => v * limit), 1 - Math.exp(-dt * 16));
      if (!this.active) {
        // The next stir starts from a whole picture.
        if (this.out) this.place(() => [0, 0, 0, 1, 0, 0, 0, 4]);
        this.out = false;
        return false;
      }
      this.out = true;

      const { gl, scene } = this;
      const u = scene.use(this.step);
      gl.uniform1f(u.uStep, Math.min(dt, 0.034));
      gl.uniform1f(u.uFinish, ease(SETTLED, SETTLED + SETTLING, this.quiet));
      const to = pointer || [-9999, -9999];
      gl.uniform4f(u.uStroke, to[0] - path[0], to[1] - path[1], to[0], to[1]);
      gl.uniform2fv(u.uSweep, this.sweep);
      const reach = Math.hypot(...scene.view);
      gl.uniform3f(u.uStir, pointer ? this.stirring : 0, clamp(reach * 0.052, 52, 90), 190 + reach * 1.05 * this.energy ** 1.3);
      gl.bindVertexArray(this.arrays[this.now]);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, this.feedback);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, this.states[1 - this.now]);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, this.count);
      gl.endTransformFeedback();
      gl.disable(gl.RASTERIZER_DISCARD);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
      gl.bindVertexArray(null);
      this.now = 1 - this.now;
      return true;
    }

    // While points are out, the moving picture is painted here for them to take their colours from.
    open() {
      const { gl } = this;
      const { width, height } = this.scene.canvas;
      gl.activeTexture(gl.TEXTURE5);
      if (!this.picture || this.pictureSize !== `${width}x${height}`) {
        gl.deleteTexture(this.picture || null);
        this.picture = gl.createTexture();
        this.pictureSize = `${width}x${height}`;
        gl.bindTexture(gl.TEXTURE_2D, this.picture);
        gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(width, height))) + 1, gl.RGBA8, width, height);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.picture, 0);
      }
      // Nothing may read the picture while it is being painted.
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    }

    show(dusk) {
      const coming = ease(1.8, 4.6, this.quiet);
      const { gl, scene } = this;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, this.picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.disable(gl.BLEND);
      let u = scene.use(this.paper);
      gl.uniform1i(u.uPicture, 5);
      gl.uniform2f(u.uCanvas, scene.canvas.width, scene.canvas.height);
      gl.uniform1f(u.uDusk, dusk);
      gl.uniform1f(u.uPaper, (0.74 - 0.10 * dusk) * (1 - 0.75 * coming));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      u = scene.use(this.point);
      gl.uniform1i(u.uPicture, 5);
      gl.uniform2f(u.uCanvas, scene.canvas.width, scene.canvas.height);
      gl.uniform1f(u.uSpacing, this.spacing);
      gl.uniform2f(u.uTilt, scene.look[0] * -7, scene.look[1] * -7);
      gl.bindVertexArray(this.arrays[this.now]);
      gl.drawArrays(gl.POINTS, 0, this.count);
      gl.bindVertexArray(null);
    }
  }

  class Scene {
    constructor(canvas, gl) {
      this.canvas = canvas;
      this.gl = gl;
      this.quality = 1;
      this.time = 0;
      this.dusk = isDark() ? 1 : 0;
      this.look = [0, 0];
      this.lookTarget = [0, 0];
      this.sprites = new Float32Array(MAX_SPRITES * SPRITE_FLOATS);
      this.slow = 0;
      this.seedLife();
    }

    async program(vertex, fragment, feedback) {
      const { gl } = this;
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, text]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      if (feedback) gl.transformFeedbackVaryings(program, feedback, gl.INTERLEAVED_ATTRIBS);
      gl.linkProgram(program);
      // The first visit can take the driver seconds. Wait without freezing the page.
      const parallel = gl.getExtension('KHR_parallel_shader_compile');
      while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        await new Promise(resolve => setTimeout(resolve, 40));
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader));
        throw new Error('Scene shader: ' + logs.concat(gl.getProgramInfoLog(program)).join(' '));
      }
      const uniforms = {};
      for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
        const { name } = gl.getActiveUniform(program, i);
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      return { program, uniforms };
    }

    texture(unit, picture, { repeat = false, noise = 0 } = {}) {
      const { gl } = this;
      gl.activeTexture(gl.TEXTURE0 + unit);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (noise) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, noise, noise, 0, gl.RED, gl.UNSIGNED_BYTE, picture);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      return texture;
    }

    // Texture units: 0 day, 1 night, 2 map, 3 noise, 4 atlas, 5 the finished picture, for the points.
    async load() {
      const { gl } = this;
      const name = dark => `fanout-scene-${dark ? 'night' : 'day'}.webp`;
      const first = isDark();
      let picture, map;
      [this.scene, this.sprite, picture, map] = await Promise.all([
        this.program(VERTEX, SCENE), this.program(SPRITE_VERTEX, SPRITE),
        loadPicture(name(first)), loadPicture('fanout-scene-map.webp'),
      ]);
      // One picture stands in for both times of day until the other has loaded.
      const painting = this.texture(0, picture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, painting);
      this.texture(2, map);
      this.texture(3, drawNoise(), { repeat: true, noise: 256 });
      this.texture(4, drawAtlas());
      this.dusk = first ? 1 : 0;

      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.sprites.byteLength, gl.DYNAMIC_DRAW);
      [[0, 4, 0], [1, 3, 4], [2, 4, 7]].forEach(([location, count, offset]) => {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, count, gl.FLOAT, false, SPRITE_FLOATS * 4, offset * 4);
        gl.vertexAttribDivisor(location, 1);
      });

      // Without its points the scene still works.
      this.cloud = await new Cloud(this, map).load().catch(error => console.warn(error));

      // The other time of day can wait until the page has settled.
      this.other = () => {
        this.loading ||= loadPicture(name(!first)).then(image => {
          if (gl.isContextLost()) return;
          this.texture(first ? 0 : 1, image);
          this.both = true;
        }).catch(() => {});
        return this.loading;
      };
      setTimeout(this.other, root.classList.contains(GATHERING) ? 9000 : 1500);
    }

    seedLife() {
      this.motes = Array.from({ length: 24 }, () => ({
        x: between(540, 1400), y: between(330, 900), size: between(1.6, 3.6), phase: between(0, 6.3), pace: between(0.6, 1.4),
      }));
      this.fireflies = Array.from({ length: 13 }, (_, i) => ({
        x: i < 9 ? between(690, 1500) : between(60, 640), y: i < 9 ? between(640, 960) : between(800, 960),
        phase: between(0, 6.3), pace: between(0.7, 1.25), reach: between(22, 58), size: between(6, 9),
      }));
      this.twinkles = Array.from({ length: 16 }, () => ({
        x: between(20, 1000), y: 380 * Math.random() ** 1.6 + 10, phase: between(0, 6.3), pace: between(0.5, 1.1), size: between(3, 5),
      }));
      this.symbols = [];
      this.nextSymbol = 1.5;
      this.nextGlyph = Math.floor(Math.random() * GLYPHS.length);
      this.leaf = null;
      this.nextLeaf = 7;
      this.idea = 0;
      this.ideaStart = 2.5;
    }

    resize() {
      const width = this.canvas.clientWidth;
      const height = this.canvas.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 1.5) * this.quality;
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      // The still picture's box in fanout-home.css decides where the painting sits.
      const still = parseFloat(getComputedStyle(document.body, '::before').width);
      const cover = still ? still / PAINT_W : Math.max(width / PAINT_W, height / PAINT_H);
      this.upright = PAINT_H * cover < height - 1;
      this.view = [width, height];
      this.fit = [width - PAINT_W * cover, height - PAINT_H * cover, cover];
      // Constellations live in the clear sky above the title.
      const title = document.querySelector('.fanout-home h1');
      const box = title && title.getBoundingClientRect();
      const top = box ? box.top + scrollY : 0;
      this.sky = !this.upright && top > 120
        ? { x: box.left + 4, y: 26, w: Math.min(300, width * 0.24), h: Math.min(150, top - 62) }
        : null;
      if (this.cloud) this.cloud.fit();
    }

    add(x, y, w, h, turn, cell, behind, colour, alpha) {
      if (alpha <= 0.004 || this.count >= MAX_SPRITES) return;
      this.sprites.set([x, y, w, h, turn, cell, behind, ...colour, alpha], this.count++ * SPRITE_FLOATS);
    }

    addPainted(x, y, size, turn, cell, behind, colour, alpha) {
      const [left, top, scale] = this.fit;
      this.add(left + x * scale, top + y * scale, size * scale, size * scale, turn, cell, behind, colour, alpha);
    }

    drawLife(dt) {
      const t = this.time;
      const night = ease(0.35, 0.9, this.dusk);
      const day = 1 - night;
      this.count = 0;

      this.motes.forEach(m => {
        m.x -= dt * 3.2 * m.pace;
        m.y -= dt * 1.5 * m.pace;
        if (m.x < 520) m.x = 1420;
        if (m.y < 300) m.y = 900;
        const edge = ease(520, 620, m.x) * ease(1420, 1330, m.x) * ease(300, 380, m.y) * ease(900, 840, m.y);
        this.addPainted(m.x + 9 * Math.sin(t * 0.33 * m.pace + m.phase), m.y + 7 * Math.sin(t * 0.27 + m.phase * 2), m.size,
          0, DOT, 0, [1, 0.95, 0.80], day * edge * (0.38 + 0.24 * Math.sin(t * 0.7 * m.pace + m.phase)));
      });

      this.fireflies.forEach(f => {
        const blink = ease(-0.15, 0.85, Math.sin(t * 0.78 * f.pace + f.phase));
        this.addPainted(f.x + f.reach * Math.sin(t * 0.21 * f.pace + f.phase) + 9 * Math.sin(t * 0.67 + f.phase),
          f.y + f.reach * 0.6 * Math.sin(t * 0.29 * f.pace + f.phase * 1.7), f.size, 0, DOT, 0, [1, 0.83, 0.47], night * blink * 0.80);
      });

      this.twinkles.forEach(s => this.addPainted(s.x, s.y, s.size, 0, STAR, 1, [1, 0.95, 0.86],
        night * ease(520, 260, s.y) * (0.22 + 0.42 * ease(-0.4, 1, Math.sin(t * s.pace + s.phase)))));

      // Symbols lift off the open book and fade before they reach the leaves.
      if (t > this.nextSymbol) {
        this.nextSymbol = t + between(2.4, 3.8);
        this.nextGlyph = (this.nextGlyph + 5) % GLYPHS.length;
        this.symbols.push({ born: t, life: between(15, 20), glyph: this.nextGlyph, x: between(1096, 1140), y: between(684, 700),
          drift: between(-105, -18), climb: between(205, 265), phase: between(0, 6.3), size: between(15, 20) });
      }
      this.symbols = this.symbols.filter(s => t - s.born < s.life);
      const legible = Math.max(1, 0.62 / this.fit[2]);   // the painting is small on phones
      this.symbols.forEach(s => {
        const u = (t - s.born) / s.life;
        const x = s.x + s.drift * u + 17 * Math.sin(u * 5.2 + s.phase) * u;
        const y = s.y - s.climb * u ** 0.86;
        const shown = ease(0, 0.16, u) * ease(1, 0.52, u);
        this.addPainted(x, y, s.size * legible * 1.7, 0, DOT, 1, [1, 0.78, 0.46], shown * night * 0.20);
        this.addPainted(x, y, s.size * legible * (0.8 + 0.25 * u), 0.22 * Math.sin(u * 4 + s.phase), FIRST_GLYPH + s.glyph, 1,
          blend([0.50, 0.28, 0.13], [1, 0.85, 0.60], night), shown * (0.66 + 0.12 * night));
      });

      // Now and then a leaf lets go.
      if (!this.leaf && t > this.nextLeaf) {
        this.leaf = { born: t, life: between(12, 15), x: between(640, 1010), y: between(290, 420), end: between(850, 905),
          drift: between(-190, -90), phase: between(0, 6.3), tint: Math.random() };
      }
      if (this.leaf) {
        const l = this.leaf;
        const u = (t - l.born) / l.life;
        const swing = Math.sin(u * 13 + l.phase);
        this.addPainted(l.x + l.drift * u + 24 * swing, l.y + (l.end - l.y) * (u * 0.9 + 0.1 * u * u) - 7 * Math.cos(u * 26 + 2 * l.phase), 8.5,
          0.9 * swing + 0.5 * l.phase, LEAF, 0,
          blend(blend([0.62, 0.62, 0.33], [0.80, 0.60, 0.29], l.tint), [0.50, 0.42, 0.30], night), ease(0, 0.06, u) * ease(1, 0.93, u) * 0.9);
        if (u >= 1) {
          this.leaf = null;
          this.nextLeaf = t + between(6, 13);
        }
      }

      this.drawIdea(t, night);
    }

    drawIdea(t, night) {
      if (!this.sky) return;
      const { points, links, bright } = CONSTELLATIONS[this.idea];
      const age = t - this.ideaStart;
      const drawing = 7, holding = 10, fading = 4;
      if (age > drawing + holding + fading + 3) {
        this.idea = (this.idea + 1) % CONSTELLATIONS.length;
        this.ideaStart = t;
        return;
      }
      if (age < 0) return;
      const { x, y, w, h } = this.sky;
      // The title scrolls up through this patch of sky, so clear it first.
      const fade = ease(drawing + holding + fading, drawing + holding, age) * ease(90, 10, scrollY);
      const colour = blend([0.45, 0.30, 0.18], [1, 0.92, 0.78], night);
      const place = ([px, py]) => [x + px * w, y + py * h];
      const progress = age / drawing * (links.length + 2);
      const seen = new Map();
      links.forEach(([a, b], i) => {
        const part = ease(0, 1, progress - i);
        if (!part) return;
        const from = place(points[a]), to = place(points[b]);
        const dx = (to[0] - from[0]) * part, dy = (to[1] - from[1]) * part;
        this.add(from[0] + dx / 2, from[1] + dy / 2, Math.hypot(dx, dy) / 2, 2.6, Math.atan2(dy, dx), LINE, 1, colour, fade * (0.26 + 0.08 * night));
        seen.set(a, 1);
        seen.set(b, Math.max(seen.get(b) || 0, part));
      });
      (bright || points.map((_, i) => i)).forEach((index, i) => {
        const linked = links.some(([a, b]) => a === index || b === index);
        const shown = linked ? seen.get(index) || 0 : ease(0, 1, progress - links.length * (0.4 + i * 0.09));
        const [px, py] = place(points[index]);
        const size = 6.4 + 0.9 * Math.sin(t * 0.9 + i * 1.9);
        this.add(px, py, size, size, 0, STAR, 1, colour, shown * fade * (0.42 + 0.48 * night));
      });
    }

    use({ program, uniforms }) {
      const { gl } = this;
      gl.useProgram(program);
      gl.uniform2fv(uniforms.uView, this.view);
      gl.uniform3fv(uniforms.uFit, this.fit);
      gl.uniform1f(uniforms.uPixels, this.canvas.height / this.view[1]);
      gl.uniform1f(uniforms.uTime, this.time);
      gl.uniform2fv(uniforms.uLook, this.look);
      gl.uniform1i(uniforms.uMap, 2);
      return uniforms;
    }

    // A late frame moves the wind on by a tenth of a second at most, but dusk keeps real time.
    draw(dt, elapsed = dt) {
      const { gl } = this;
      this.time += dt;
      const target = isDark() ? 1 : 0;
      if (this.dusk !== target) {
        if (!this.both) this.other();
        else if (!this.canvas.classList.contains('is-awake')) this.dusk = target;
        else this.dusk = clamp(this.dusk + Math.sign(target - this.dusk) * elapsed * 1000 / DUSK_MS);
      }
      // Until both times of day have loaded, the still picture covers a change of theme.
      this.canvas.classList.toggle('is-awake', this.both || this.dusk === target);
      this.look = this.look.map((v, i) => v + (this.lookTarget[i] - v) * Math.min(1, dt * 1.4));

      const pointsOut = this.cloud && this.cloud.advance(dt, wanted ? this.pointer : null);
      if (pointsOut) this.cloud.open();
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.disable(gl.BLEND);
      let u = this.use(this.scene);
      gl.uniform1i(u.uDay, 0);
      gl.uniform1i(u.uNight, 1);
      gl.uniform1i(u.uNoise, 3);
      gl.uniform1f(u.uDusk, ease(0, 1, this.dusk));
      gl.uniform1f(u.uUpright, this.upright ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      this.drawLife(dt);
      if (this.count) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sprites, 0, this.count * SPRITE_FLOATS);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        u = this.use(this.sprite);
        gl.uniform1i(u.uAtlas, 4);
        gl.uniform2fv(u.uCanvas, this.view);
        gl.uniform1f(u.uGlow, 0.55 * ease(0.35, 0.9, this.dusk));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count);
      }
      if (pointsOut) this.cloud.show(ease(0, 1, this.dusk));
    }
  }

  let scene;
  let frame = 0;
  let last = 0;
  let toggle;
  let wanted;

  function readChoice() {
    try {
      return localStorage.getItem(MOTION_KEY);
    } catch {
      return null;
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const gap = now - last;
    const pointsOut = scene.cloud && (scene.cloud.active || scene.pointerMoved);
    if (gap < (pointsOut ? FRAME_MS / 2 : FRAME_MS) - 3) return;
    last = now;
    scene.pointerMoved = false;
    if (!wanted && !(scene.cloud && scene.cloud.active)) {
      pause();
      return;
    }
    scene.draw(Math.min(gap, 100) / 1000, gap / 1000);
    // Step the resolution down on slow devices, and settle for the still picture if that isn't enough.
    if (gap > 60 && gap < 500) scene.slow += 1;
    else scene.slow = Math.max(0, scene.slow - 0.34);
    if (scene.slow > 24) {
      scene.slow = 0;
      scene.quality *= 0.7;
      if (scene.quality < 0.4) stop();
      else scene.resize();
    }
  }

  function start() {
    if (!scene || !scene.ready || frame) return;
    scene.resize();
    release();
    last = performance.now();
    if (root.classList.contains(GATHERING)) {
      if (scene.cloud) scene.cloud.gather();
      setTimeout(showStill, 1600);           // by now the canvas covers it
    }
    scene.draw(0);
    frame = requestAnimationFrame(tick);
  }

  const showStill = () => root.classList.remove(GATHERING);

  // Pausing freezes the scene where it is. Hiding the canvas shows the still picture instead.
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function stop() {
    pause();
    showStill();
    scene.ready = false;
    scene.canvas.classList.remove('is-awake');
    if (toggle) toggle.hidden = true;
  }

  function build() {
    if (scene) return;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) {
      showStill();
      toggle.hidden = true;
      return;
    }
    canvas.className = 'fanout-scene';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    scene = new Scene(canvas, gl);
    canvas.addEventListener('webglcontextlost', stop);
    scene.load().then(() => {
      scene.ready = true;
      new ResizeObserver(() => {
        if (!scene.ready || !scene.view) return;
        scene.resize();
        scene.draw(0);
      }).observe(canvas);
      if (wanted) start();
    }).catch(error => {
      console.warn(error);
      stop();
    });
  }

  function stir({ clientX, clientY }) {
    if (!scene) return;
    scene.pointer = [clientX, clientY];
    scene.pointerMoved = true;
  }

  // Let go, so the next touch doesn't sweep across the page from here.
  function release() {
    if (!scene) return;
    scene.pointer = null;
    if (scene.cloud) scene.cloud.pointer = null;
  }

  function setMotion(on) {
    wanted = on;
    toggle.dataset.state = on ? 'playing' : 'paused';
    toggle.title = on ? 'Pause the moving background' : 'Play the moving background';
    toggle.setAttribute('aria-label', toggle.title);
    if (on) {
      build();
      start();
    } else {
      showStill();
      if (scene && scene.cloud && scene.cloud.active) scene.cloud.settle();   // tick() pauses once the picture is whole
      else pause();
    }
  }

  const saveData = navigator.connection && navigator.connection.saveData;
  const motionWanted = () => {
    const choice = readChoice();
    return choice ? choice === 'on' : !lessMotion.matches && !saveData;
  };
  // This runs before the page is first painted, so the finished picture never flashes up first.
  if (motionWanted()) {
    root.classList.add(GATHERING);
    setTimeout(() => { if (!scene || !scene.ready) showStill(); }, 5000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('fanout-home')) return;
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'fanout-scene-toggle';
    toggle.innerHTML = '<span aria-hidden="true"></span>';
    toggle.addEventListener('click', () => {
      setMotion(!wanted);
      try {
        localStorage.setItem(MOTION_KEY, wanted ? 'on' : 'off');
      } catch {
        // Keep the choice for this page.
      }
    });
    const controls = document.querySelector('.fanout-study-controls');
    controls.append(toggle);

    // Scene tabs join the control row where there is room, and stay above the title on tall screens.
    const tabs = [...document.querySelectorAll('.fanout-tab')];
    const tall = matchMedia('(max-width: 740px), (max-aspect-ratio: 1/1)');
    const seatTabs = () => (tall.matches ? document.querySelector('main') : controls).prepend(...tabs);
    seatTabs();
    tall.addEventListener('change', seatTabs);

    setMotion(motionWanted());
    lessMotion.addEventListener('change', () => { if (!readChoice()) setMotion(!lessMotion.matches); });

    addEventListener('pointermove', event => {
      if (!scene || event.pointerType === 'touch') return;
      scene.lookTarget = [(event.clientX / innerWidth - 0.5) * 7, (event.clientY / innerHeight - 0.5) * 4];
      stir(event);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    // A finger stirs the points too, also while it scrolls the page.
    addEventListener('touchstart', event => { release(); stir(event.touches[0]); }, { passive: true });
    addEventListener('touchmove', event => stir(event.touches[0]), { passive: true });
    addEventListener('touchend', release, { passive: true });
    addEventListener('touchcancel', release, { passive: true });
    // A paused scene still follows the light and dark switch.
    new MutationObserver(() => {
      let before = performance.now();
      const settle = now => {
        if (!scene || !scene.ready || frame) return;
        scene.draw(0, (now - before) / 1000);
        before = now;
        if (scene.dusk === (isDark() ? 1 : 0)) return;
        if (scene.both) requestAnimationFrame(settle);
        else scene.other().then(() => { if (scene.both) requestAnimationFrame(settle); });
      };
      requestAnimationFrame(settle);
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
