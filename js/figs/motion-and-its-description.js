/* ==========================================================================
   RNLearn — Motion and Its Description (The Clockwork and the Field, Part 1)
   ========================================================================== */
(function () {
  'use strict';

  var FIG = window.FIG || (window.FIG = {});
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = el('text', {
      x: x, y: y, 'text-anchor': o.anchor || 'middle',
      'font-size': o.size || 12, 'font-family': o.font || FIG.getCSSVar('--font-sans'),
      'font-weight': o.weight || 400, fill: o.fill || FIG.getCSSVar('--ink')
    }, parent);
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
    t.textContent = s;
    return t;
  }
  function div(cls, parent, html) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    if (parent) parent.appendChild(d);
    return d;
  }
  function btn(label, parent, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls || 'fig-map-btn';
    b.textContent = label;
    parent.appendChild(b);
    return b;
  }
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
  }
  function onTheme(fn) {
    if (!window.MutationObserver) return;
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keyClick(node, fn) {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function onResize(fn) {
    var last = window.innerWidth;
    window.addEventListener('resize', function () { var w = window.innerWidth; if (Math.abs(w - last) > 20) { last = w; fn(); } });
  }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }
  function C() {
    return {
      ink: FIG.getCSSVar('--ink', '#17181c'),
      ink2: FIG.getCSSVar('--ink-secondary', '#4a4d57'),
      muted: FIG.getCSSVar('--ink-muted', '#6b6f7b'),
      faint: FIG.getCSSVar('--ink-faint', '#a2a6b4'),
      accent: FIG.getCSSVar('--accent', '#1b4965'),
      border: FIG.getCSSVar('--border', '#e2e0da'),
      surface: FIG.getCSSVar('--surface', '#ffffff'),
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626';

  /* Physics constants and maths helpers */
  var KB = 1.380649e-23, NA = 6.02214076e23, R_GAS = 8.314462618, H_PL = 6.62607015e-34, AMU = 1.66053907e-27, EV = 1.602176634e-19;
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function lnChoose(n, k) { if (k < 0 || k > n) return -Infinity; return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sig(v, d) { d = d || 3; if (!isFinite(v)) return '∞'; return Number(Number(v).toPrecision(d)).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }
  function sci(v, d) {
    if (v === 0) return '0';
    if (!isFinite(v)) return '∞';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 4) return sig(v, d || 3);
    var ms = m.toFixed((d || 3) - 1);
    if (ms.indexOf('10') === 0) { e += 1; ms = (m / 10).toFixed((d || 3) - 1); }
    return ms + ' × 10' + sup(e);
  }
  function pow10(e) { return '10' + sup(e); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var v = t[0], x = mapX(v);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var v = t[0], y = mapY(v);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }
  function ticks(a, b, step, fmt) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push([v, fmt ? fmt(v) : sig(v, 3)]); return out; }
  function logTicks(e0, e1, every) { var out = []; for (var e = e0; e <= e1; e += (every || 1)) out.push([Math.pow(10, e), pow10(e)]); return out; }

  /* Series map */
  var CP_PARTS = [
    ['Motion and Its Description', 'Galileo’s experiments, position, velocity and acceleration, vectors, free fall and projectiles.', 'Motion'],
    ['Newton’s Laws', 'Inertia, force and mass, action and reaction, friction, momentum and collisions.', 'Newton'],
    ['Energy and Work', 'Kinetic and potential energy, work, conservation of energy, power and machines.', 'Energy'],
    ['Rotation', 'Torque, moment of inertia, angular momentum, rolling, spinning tops and gyroscopes.', 'Rotation'],
    ['Gravity and Orbits', 'Kepler’s laws, universal gravitation, orbits and escape, tides and slingshots.', 'Gravity'],
    ['Oscillations and Chaos', 'Simple harmonic motion, damping, resonance, pendulums and the double pendulum’s chaos.', 'Chaos'],
    ['Waves and Sound', 'Travelling and standing waves, superposition, harmonics, beats, the Doppler effect and shock waves.', 'Waves'],
    ['Electricity and Magnetism', 'Charge and Coulomb’s law, fields and potential, circuits, magnetism and Faraday’s induction.', 'E & M'],
    ['Maxwell and Light', 'Maxwell’s equations, electromagnetic waves, the speed of light, refraction, lenses and interference.', 'Light'],
    ['Beyond Newton', 'Least action, Lagrange and Hamilton, Noether’s theorem, special relativity and the limits of classical physics.', 'Beyond']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = CP_PART, sel = CUR, N = CP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + CP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, CP_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + CP_PARTS[sel - 1][0] + '.</strong> ' + CP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: mechanics (Parts 1–4). Green: gravity, oscillations and waves (5–7). Amber: electricity, magnetism and light (8–9). Teal: beyond Newton (10).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var legend = div('', container);
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    ERAS.forEach(function (e) {
      legend.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + e.color + ';margin-right:5px;vertical-align:-1px;"></span>' + e.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('timeline-panel', container);
    panel.style.cssText = 'margin-top:0.75rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;min-height:4.5rem;';
    var selected = 0;
    function show(i) {
      selected = i;
      var ev = EVENTS[i];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">' + ev.icon + ' ' + ev.year + ': ' + ev.title + '</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.2rem;">' + ev.text + '</div>' +
        '<a href="#section-' + ev.sec + '" style="display:inline-block;margin-top:0.35rem;font-size:0.82rem;">Read more in section ' + ev.sec + ' →</a>';
      draw();
    }
    function draw() {
      var c = C();
      svgWrap.innerHTML = '';
      var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 720));
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of key events');
      for (var r = 0; r < rows; r++) {
        var ly = r * rowH + 62, list = EVENTS.slice(r * per, (r + 1) * per);
        if (!list.length) continue;
        var step = list.length > 1 ? (W - 2 * pad) / (list.length - 1) : 0;
        el('line', { x1: pad - 18, y1: ly, x2: W - pad + 18, y2: ly, stroke: c.border, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        if (rows > 1 && r < rows - 1) txt(svg, W - 4, ly + 4, '→', { anchor: 'end', size: 13, fill: c.faint });
        list.forEach(function (ev, k) {
          var i = r * per + k, x = pad + k * step, era = ERAS[ev.era], above = k % 2 === 0;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': ev.year + ': ' + ev.title, style: 'cursor:pointer;outline:none;' }, svg);
          el('line', { x1: x, y1: ly, x2: x, y2: above ? ly - 24 : ly + 24, stroke: era.color, 'stroke-width': 1.2, opacity: 0.6 }, g);
          el('circle', { cx: x, cy: ly, r: i === selected ? 15 : 12.5, fill: i === selected ? era.color : c.surface, stroke: era.color, 'stroke-width': 2 }, g);
          txt(g, x, ly + 5, ev.icon, { size: 13, font: 'sans-serif' });
          txt(g, x, above ? ly - 29 : ly + 39, ev.year, { size: 10.5, weight: i === selected ? 700 : 500, fill: i === selected ? c.ink : c.ink2 });
          keyClick(g, function () { show(i); });
        });
      }
    }
    show(selected);
    onResize(draw);
    onTheme(draw);
  }

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  var CP_PART = 1;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Ancient and medieval', color: AMBER },
      { name: 'Galileo’s revolution', color: BLUE },
      { name: 'Modern tests', color: GREEN }
    ], [
      { year: 'c. 350 BC', icon: '🏛️', era: 0, sec: 4, title: 'Aristotle’s motion', text: 'Aristotle teaches that heavy bodies seek their natural place and fall faster than light ones, and that moving things stop unless pushed.' },
      { year: 'c. 530', icon: '📜', era: 0, sec: 4, title: 'Philoponus objects', text: 'John Philoponus in Alexandria notes that two weights dropped together land at almost the same time, contradicting Aristotle.' },
      { year: '1330s', icon: '🎓', era: 0, sec: 3, title: 'The Merton rule', text: 'Scholars at Merton College, Oxford, prove that a uniformly accelerating body covers the same distance as one moving steadily at its average speed.' },
      { year: 'c. 1350', icon: '📈', era: 0, sec: 3, title: 'Oresme’s graphs', text: 'Nicole Oresme in Paris represents changing speed as a shape, an early ancestor of the velocity–time graph.' },
      { year: '1586', icon: '⚖️', era: 1, sec: 4, title: 'Stevin’s drop', text: 'Simon Stevin and Jan de Groot drop two lead balls, one ten times heavier, 30 feet onto a board in Delft. They land together.' },
      { year: '1604', icon: '🔔', era: 1, sec: 4, title: 'Odd numbers', text: 'Galileo writes to Paolo Sarpi that distances fallen in successive equal times grow as 1, 3, 5, 7…, found by rolling balls down ramps.' },
      { year: '1632', icon: '⛵', era: 1, sec: 6, title: 'The ship’s cabin', text: 'In his Dialogue, Galileo argues that no experiment inside a smoothly moving ship can reveal its motion: the principle of relativity.' },
      { year: '1638', icon: '📗', era: 1, sec: 5, title: 'Two New Sciences', text: 'Galileo publishes his laws of falling bodies and proves that projectiles follow parabolas.' },
      { year: '1651', icon: '🗼', era: 1, sec: 4, title: 'Riccioli measures g', text: 'Giovanni Battista Riccioli times balls dropped from towers in Bologna and confirms Galileo’s law with remarkable precision.' },
      { year: '1922', icon: '🧲', era: 2, sec: 9, title: 'Eötvös’s balance', text: 'Loránd Eötvös and colleagues show with a torsion balance that different materials fall alike to a few parts in a billion.' },
      { year: '1971', icon: '🪶', era: 2, sec: 1, title: 'Hammer and feather', text: 'On the Moon, Apollo 15 astronaut David Scott drops a hammer and a falcon feather. They hit the dust together.' },
      { year: '2022', icon: '🛰️', era: 2, sec: 9, title: 'MICROSCOPE', text: 'A French satellite confirms that titanium and platinum fall alike to about one part in 10¹⁵.' }
    ]);
  };

  /* Linked motion graphs */
  FIG['fig-cp-graphs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SC = [
      { name: 'Steady speed', x: function (t) { return 2 * t; }, v: function () { return 2; }, a: function () { return 0; }, note: 'Constant velocity: the position graph is a straight line whose slope is the velocity, and the acceleration is zero.' },
      { name: 'Speeding up', x: function (t) { return 0.5 * t * t; }, v: function (t) { return t; }, a: function () { return 1; }, note: 'Constant acceleration from rest: velocity grows in a straight line and position follows a parabola, x = ½at².' },
      { name: 'Braking', x: function (t) { return 4 * t - 0.5 * t * t; }, v: function (t) { return 4 - t; }, a: function () { return -1; }, note: 'Negative acceleration: the velocity falls steadily to zero, and the position graph flattens as the car stops.' },
      { name: 'Thrown upwards', x: function (t) { return 4 * t - t * t; }, v: function (t) { return 4 - 2 * t; }, a: function () { return -2; }, note: 'A ball thrown up: the acceleration is constant and downward the whole time, even at the top, where the velocity is momentarily zero.' }
    ], sel = 1, t = 0, last = null;
    choices(container, SC.map(function (s) { return s.name; }), 1, function (i) { sel = i; t = 0; });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var s = SC[sel], c = C(), A = newSVG(svgWrap, container, 330, 'A moving object with linked graphs of position, velocity and acceleration against time'), svg = A.svg, fs = A.fs, W = A.W;
      var tx0 = 30, tx1 = W - 30, ty = 30, xmin = 0, xmax = 8;
      el('line', { x1: tx0, y1: ty + 12, x2: tx1, y2: ty + 12, stroke: c.border, 'stroke-width': 2 }, svg);
      for (var m = 0; m <= 8; m += 2) txt(svg, tx0 + (tx1 - tx0) * m / 8, ty + 28, m + ' m', { size: fs(9), fill: c.muted });
      var px = tx0 + (tx1 - tx0) * (s.x(t) - xmin) / (xmax - xmin);
      el('circle', { cx: px, cy: ty, r: 9, fill: AMBER }, svg);
      var wide = W > 600, pw = wide ? (W - 40) / 3 : W - 20, ph = wide ? 220 : 70;
      [['position x (m)', s.x, 0, 8, BLUE], ['velocity v (m/s)', s.v, -4, 4, GREEN], ['acceleration a (m/s²)', s.a, -2.5, 2.5, RED]].forEach(function (q, k) {
        var ox = wide ? 20 + k * pw : 10, oy = wide ? 70 : 62 + k * 88, g = el('g', { transform: 'translate(' + ox + ',' + oy + ')' }, svg);
        var F = frame(g, c, fs, { L: 34, R: pw - 8, T: 6, B: (wide ? ph : 66), x0: 0, x1: 4, y0: q[2], y1: q[3], xt: wide || k === 2 ? ticks(0, 4, 1, function (v) { return v + ' s'; }) : [], yt: [[q[2], String(q[2])], [0, '0'], [q[3], String(q[3])]], xl: '', yl: '' });
        txt(g, 40, 18, q[0], { anchor: 'start', size: fs(10), weight: 700, fill: q[4] });
        var pts = []; for (var u = 0; u <= 4.001; u += 0.05) pts.push([F.X(u), F.Y(q[1](u))]);
        line(g, pts, q[4], 2.2);
        el('line', { x1: F.X(t), y1: 6, x2: F.X(t), y2: wide ? ph : 66, stroke: c.muted, 'stroke-dasharray': '3 3' }, g);
        el('circle', { cx: F.X(t), cy: F.Y(q[1](t)), r: 4.5, fill: q[4] }, g);
      });
      out.innerHTML = 't = <strong>' + t.toFixed(1) + ' s</strong>: x = ' + s.x(t).toFixed(2) + ' m, v = ' + s.v(t).toFixed(2) + ' m/s, a = ' + s.a(t).toFixed(1) + ' m/s².' + NOTE + s.note + ' The slope of each graph is the value of the graph below it.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      t += Math.min(0.05, (ts - last) / 1000) * 0.8; last = ts;
      if (t > 4.6) t = 0;
      draw();
    });
    t = 2; draw(); t = 0;
    onResize(draw);
  };

  /* Galileo's inclined plane */
  FIG['fig-cp-ramp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 5, L = 2, t = 0, last = null, run = true, cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rp-a', label: 'Slope of the ramp (degrees)', min: 1, max: 30, step: 1, value: ang, onChange: function (v) { ang = v; t = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 230, 'A ball rolling down an inclined plane with marks at equal time intervals'); }
    function acc() { return 5 / 7 * G * Math.sin(ang * Math.PI / 180); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, a = acc(), T = Math.sqrt(2 * L / a), beat = T / 4;
      var x0 = 30, y0 = 40, len = Math.min(W - 200, 560), th = Math.min(ang, 18) * Math.PI / 180 * 1.6 + 0.08;
      var x1 = x0 + len * Math.cos(th), y1 = y0 + len * Math.sin(th);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = c.ink2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = c.raised; ctx.fill();
      ctx.font = '11px ' + FIG.getCSSVar('--font-sans');
      for (var k = 1; k <= 4; k++) {
        var f = k * k / 16, mx = x0 + len * f * Math.cos(th), my = y0 + len * f * Math.sin(th);
        ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + 8 * Math.sin(th), my - 8 * Math.cos(th)); ctx.lineTo(mx - 14 * Math.sin(th), my + 14 * Math.cos(th)); ctx.stroke();
        ctx.fillStyle = AMBER; ctx.textAlign = 'center'; ctx.fillText('🔔' + k, mx + 20 * Math.sin(th), my - 16 * Math.cos(th));
      }
      var tt = Math.min(t, T), s = 0.5 * a * tt * tt / L, bx = x0 + len * s * Math.cos(th) + 9 * Math.sin(th), by = y0 + len * s * Math.sin(th) - 9 * Math.cos(th);
      ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fill();
      var bx0 = Math.max(x1 + 30, W - 160), bw = 22, base = H - 30, sc = (H - 80) / 7;
      ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText('distance in each beat', bx0 - 10, 22);
      for (var j = 0; j < 4; j++) {
        var hgt = (2 * j + 1) * sc;
        ctx.fillStyle = GREEN; ctx.globalAlpha = tt >= (j + 1) * beat - 1e-6 ? 0.85 : 0.2; ctx.fillRect(bx0 + j * (bw + 10), base - hgt, bw, hgt); ctx.globalAlpha = 1;
        ctx.fillStyle = c.ink; ctx.textAlign = 'center'; ctx.fillText(String(2 * j + 1), bx0 + j * (bw + 10) + bw / 2, base + 14);
      }
      return [a, T, beat];
    }
    function write(r) {
      out.innerHTML = 'Slope ' + ang + '°: the ball accelerates at <strong>' + r[0].toFixed(2) + ' m/s²</strong> and takes <strong>' + r[1].toFixed(2) + ' s</strong> to roll 2 m. The bells ring every ' + r[2].toFixed(2) + ' s, at distances in the ratio 1 : 4 : 9 : 16.' +
        NOTE + 'Galileo slowed free fall down with a gentle ramp so he could time it with a water clock and his musical sense of rhythm. Distances covered in successive equal times go as the odd numbers 1, 3, 5, 7, so total distance grows as time squared, whatever the slope. (A rolling ball accelerates at 5/7 of g sin θ, because some energy goes into spinning.)</span>';
    }
    mk();
    var lw = 0;
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      t += dt; var r = draw();
      if (t > r[1] + 1.2) t = 0;
      if (ts - lw > 300) { write(r); lw = ts; }
    });
    write(draw());
    onResize(function () { mk(); draw(); });
    onTheme(function () { draw(); });
  };

  /* Projectile launcher */
  FIG['fig-cp-projectile'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var v0 = 30, ang = 45, air = false, shots = [], K = 0.0062;
    choices(container, ['No air (vacuum)', 'With air resistance (a baseball)'], 0, function (i) { air = i === 1; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-pj-v', label: 'Launch speed (m/s)', min: 5, max: 50, step: 1, value: v0, onChange: function (v) { v0 = v; } });
    FIG.slider(ctr, { id: 'cp-pj-a', label: 'Launch angle (degrees)', min: 5, max: 85, step: 1, value: ang, onChange: function (v) { ang = v; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Launch', onClick: function () { shots.push(fly()); if (shots.length > 5) shots.shift(); draw(); } });
    FIG.button(row, { label: 'Clear', onClick: function () { shots = []; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fly() {
      var th = ang * Math.PI / 180, x = 0, y = 0, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th), dt = 0.002, t = 0, pts = [[0, 0]], ymax = 0, k = air ? K : 0;
      while (y >= 0 && t < 20) {
        var v = Math.sqrt(vx * vx + vy * vy);
        vx += -k * v * vx * dt; vy += (-G - k * v * vy) * dt; x += vx * dt; y += vy * dt; t += dt;
        if (y > ymax) ymax = y;
        if (Math.round(t / dt) % 10 === 0) pts.push([x, Math.max(0, y)]);
      }
      pts.push([x, 0]);
      return { pts: pts, R: x, H: ymax, T: t, v0: v0, ang: ang, air: air };
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Trajectories of projectiles launched at different speeds and angles'), svg = A.svg, fs = A.fs, W = A.W;
      var xm = 20, ym = 10;
      shots.forEach(function (s) { xm = Math.max(xm, s.R); ym = Math.max(ym, s.H); });
      xm *= 1.08; ym = Math.max(ym * 1.15, xm * 0.12);
      var F = frame(svg, c, fs, { L: 46, R: W - 14, T: 12, B: 220, x0: 0, x1: xm, y0: 0, y1: ym, xt: ticks(0, xm, xm > 150 ? 50 : xm > 60 ? 20 : 10, function (v) { return v + ' m'; }), yt: ticks(0, ym, ym > 60 ? 20 : ym > 25 ? 10 : 5, function (v) { return v + ''; }), xl: 'distance', yl: 'height (m)' });
      var cols = [BLUE, GREEN, AMBER, PURPLE, RED];
      shots.forEach(function (s, i) { line(svg, s.pts.map(function (p) { return [F.X(p[0]), F.Y(p[1])]; }), cols[i], i === shots.length - 1 ? 2.6 : 1.6, s.air ? { 'stroke-dasharray': '6 3' } : {}); });
      var s = shots[shots.length - 1];
      if (!s) { out.innerHTML = 'Set a speed and angle, then launch. Up to five trajectories are kept for comparison.' + NOTE + 'Without air, the horizontal motion is steady and the vertical motion is free fall: together they make a parabola. For a given speed, 45° gives the greatest range, and angles equally above and below 45° land at the same spot.</span>'; return; }
      var th = s.ang * Math.PI / 180, Rv = s.v0 * s.v0 * Math.sin(2 * th) / G;
      out.innerHTML = 'Latest: ' + s.v0 + ' m/s at ' + s.ang + '°' + (s.air ? ' with air resistance' : ' in a vacuum') + '. Range <strong>' + s.R.toFixed(1) + ' m</strong>, highest point <strong>' + s.H.toFixed(1) + ' m</strong>, time of flight <strong>' + s.T.toFixed(2) + ' s</strong>.' + (s.air ? ' Without air it would travel ' + Rv.toFixed(1) + ' m.' : ' Formula: R = v² sin 2θ / g = ' + Rv.toFixed(1) + ' m.') +
        NOTE + 'Without air, the horizontal motion is steady and the vertical motion is free fall: together they make a parabola. For a given speed, 45° gives the greatest range, and angles equally above and below 45° land at the same spot. Air resistance (dashed) grows with the square of speed, so fast throws lose most; the best angle drops below 45° and the path comes down more steeply than it went up.</span>';
    }
    shots.push(fly()); draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a vacuum, a hammer and a feather dropped together…', options: ['The hammer lands first', 'Land at the same time', 'The feather lands first', 'Float'], answer: 1, explanation: 'All bodies fall with the same acceleration; Apollo 15 showed it on the Moon.' },
      { question: 'Acceleration is…', options: ['Speed', 'Distance per time', 'Rate of change of velocity', 'Force'], answer: 2, explanation: 'Measured in m/s per second, m/s².' },
      { question: 'In successive equal times, a body falling from rest covers distances in the ratio…', options: ['1 : 2 : 3 : 4', '1 : 3 : 5 : 7', '1 : 1 : 1 : 1', '1 : 4 : 9 : 16'], answer: 1, explanation: 'The odd numbers; total distances go as 1 : 4 : 9 : 16.' },
      { question: 'Why did Galileo use ramps?', options: ['To slow free fall enough to time it', 'Because towers were banned', 'To add friction', 'To measure mass'], answer: 0, explanation: 'A gentle slope dilutes gravity.' },
      { question: 'At the top of its flight, a ball thrown straight up has…', options: ['Zero acceleration', 'Zero velocity but acceleration g downwards', 'Maximum speed', 'Upward acceleration'], answer: 1, explanation: 'Gravity never switches off.' },
      { question: 'The slope of a position–time graph gives…', options: ['Acceleration', 'Velocity', 'Distance', 'Force'], answer: 1, explanation: 'And the slope of velocity–time gives acceleration.' },
      { question: 'Ignoring air, the launch angle giving the greatest range is…', options: ['30°', '45°', '60°', '90°'], answer: 1, explanation: 'R = v² sin 2θ / g is largest when 2θ = 90°.' },
      { question: 'A ball rolls off a table at the same moment another is dropped from the same height. Which lands first?', options: ['The dropped one', 'The rolling one', 'They land together', 'It depends on speed'], answer: 2, explanation: 'Horizontal and vertical motions are independent.' },
      { question: 'Galileo’s ship argument says that…', options: ['Ships move faster than horses', 'No experiment inside a smoothly moving cabin reveals its motion', 'The Earth is still', 'Objects fall backwards on ships'], answer: 1, explanation: 'Galilean relativity.' },
      { question: 'A skydiver stops accelerating when…', options: ['The parachute opens', 'Air resistance balances their weight', 'Gravity stops', 'They reach 9.8 m/s'], answer: 1, explanation: 'Terminal velocity, about 55 m/s belly-down.' }
    ]);
  };

})();
