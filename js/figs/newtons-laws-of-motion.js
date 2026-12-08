/* ==========================================================================
   RNLearn — Newton’s Laws of Motion (The Clockwork and the Field, Part 2)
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

  var CP_PART = 2;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  function arrow(svg, x1, y1, x2, y2, col, w, label, fs, lo) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
    if (L < 2) return;
    var ux = dx / L, uy = dy / L, h = Math.min(10, L * 0.4);
    el('line', { x1: x1, y1: y1, x2: x2 - ux * h * 0.6, y2: y2 - uy * h * 0.6, stroke: col, 'stroke-width': w || 2.5 }, svg);
    el('polygon', { points: x2 + ',' + y2 + ' ' + (x2 - ux * h - uy * h * 0.5) + ',' + (y2 - uy * h + ux * h * 0.5) + ' ' + (x2 - ux * h + uy * h * 0.5) + ',' + (y2 - uy * h - ux * h * 0.5), fill: col }, svg);
    if (label) txt(svg, x2 + (lo ? lo[0] : ux * 12), y2 + (lo ? lo[1] : uy * 12) + 4, label, { size: fs ? fs(10) : 10, weight: 700, fill: col });
  }

  FIG['fig-cp2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Before Newton', color: AMBER },
      { name: 'The laws', color: BLUE },
      { name: 'Applications', color: GREEN }
    ], [
      { year: 'c. 1350', icon: '🏹', era: 0, sec: 3, title: 'Impetus', text: 'Jean Buridan in Paris proposes that a thrower gives a projectile an “impetus” that keeps it moving, a step towards inertia.' },
      { year: '1638', icon: '🎳', era: 0, sec: 3, title: 'Galileo’s inertia', text: 'Galileo argues that a ball on a perfectly smooth level surface would roll forever.' },
      { year: '1644', icon: '📏', era: 0, sec: 3, title: 'Descartes’s laws', text: 'René Descartes states that a body keeps moving in a straight line unless something acts on it, and that the total “quantity of motion” is conserved.' },
      { year: '1668–69', icon: '🎱', era: 0, sec: 7, title: 'The laws of collision', text: 'Answering a Royal Society challenge, John Wallis, Christopher Wren and Christiaan Huygens give correct rules for colliding bodies.' },
      { year: '1687', icon: '📕', era: 1, sec: 4, title: 'Principia', text: 'Isaac Newton publishes his three laws of motion and the law of gravitation.' },
      { year: '1699', icon: '🧱', era: 1, sec: 6, title: 'Amontons’s friction', text: 'Guillaume Amontons finds that friction is proportional to the load and independent of the area of contact.' },
      { year: '1752', icon: '✒️', era: 1, sec: 4, title: 'F = ma', text: 'Leonhard Euler writes the second law in the modern form, force equals mass times acceleration, for each direction.' },
      { year: '1785', icon: '⚙️', era: 1, sec: 6, title: 'Coulomb’s friction', text: 'Charles-Augustin de Coulomb distinguishes static from sliding friction in a prize-winning study of simple machines.' },
      { year: '1903', icon: '🚀', era: 2, sec: 5, title: 'The rocket equation', text: 'Konstantin Tsiolkovsky works out how a rocket’s speed depends on its exhaust speed and how much fuel it burns.' },
      { year: '1926', icon: '🔥', era: 2, sec: 5, title: 'First liquid-fuel rocket', text: 'Robert Goddard launches a liquid-fuelled rocket from a farm in Auburn, Massachusetts. It flies for 2.5 seconds.' },
      { year: '2019', icon: '⚖️', era: 2, sec: 4, title: 'A new kilogram', text: 'The kilogram is redefined by fixing the Planck constant, retiring the platinum–iridium cylinder kept near Paris since 1889.' }
    ]);
  };

  /* Apparent weight in a lift */
  FIG['fig-cp-elevator'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [['At rest', 0], ['Starting upwards', 2], ['Steady speed', 0], ['Stopping on the way up', -2], ['Cable snaps (free fall)', -G]], a = 0, m = 70, sl;
    choices(container, PRE.map(function (p) { return p[0]; }), 0, function (i) { a = PRE[i][1]; sl.setValue(Math.round(a * 10) / 10); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    sl = FIG.slider(ctr, { id: 'cp-el-a', label: 'Acceleration of the lift (m/s², upwards positive)', min: -9.8, max: 5, step: 0.1, value: 0, onChange: function (v) { a = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A person standing on bathroom scales in an accelerating lift, with the forces on them'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = Math.min(W / 2, 200), N = m * (G + a), Wt = m * G, sc = 0.09;
      el('rect', { x: cx - 70, y: 20, width: 140, height: 200, rx: 6, fill: c.raised, stroke: c.ink2, 'stroke-width': 2 }, svg);
      el('line', { x1: cx, y1: 0, x2: cx, y2: 20, stroke: a <= -G + 0.05 ? c.faint : c.ink2, 'stroke-width': 2, 'stroke-dasharray': a <= -G + 0.05 ? '3 4' : '' }, svg);
      el('rect', { x: cx - 30, y: 200, width: 60, height: 12, rx: 3, fill: c.surface, stroke: c.muted }, svg);
      el('circle', { cx: cx, cy: 90, r: 14, fill: c.ink2 }, svg);
      el('line', { x1: cx, y1: 104, x2: cx, y2: 160, stroke: c.ink2, 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
      el('line', { x1: cx, y1: 160, x2: cx - 10, y2: 198, stroke: c.ink2, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      el('line', { x1: cx, y1: 160, x2: cx + 10, y2: 198, stroke: c.ink2, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      arrow(svg, cx + 40, 130, cx + 40, 130 + Wt * sc, RED, 3, 'weight ' + Math.round(Wt) + ' N', fs, [52, -10]);
      if (N > 1) arrow(svg, cx - 40, 130, cx - 40, 130 - N * sc, BLUE, 3, 'push of floor ' + Math.round(N) + ' N', fs, [-56, 4]);
      if (Math.abs(a) > 0.05) arrow(svg, cx + 100, 120, cx + 100, 120 - a * 8, GREEN, 3, 'a', fs);
      var reading = N / G;
      if (W > 460) {
        var bx = cx + 150;
        el('circle', { cx: bx + 50, cy: 110, r: 48, fill: c.surface, stroke: c.ink2, 'stroke-width': 2 }, svg);
        var ang = -Math.PI * 0.75 + Math.min(1.5, reading / 120) * Math.PI * 1.5 / 1.5;
        el('line', { x1: bx + 50, y1: 110, x2: bx + 50 + 38 * Math.cos(ang), y2: 110 + 38 * Math.sin(ang), stroke: RED, 'stroke-width': 3 }, svg);
        txt(svg, bx + 50, 180, 'scale reads ' + reading.toFixed(1) + ' kg', { size: fs(11), weight: 700, fill: c.ink });
      }
      var note = a > 0.05 ? 'Accelerating upwards, the floor must push harder than gravity pulls, so you feel heavier.' : a < -G + 0.05 ? 'In free fall the floor and you accelerate together at g: the scale reads zero and you feel weightless, although gravity still pulls with its full strength.' : a < -0.05 ? 'Accelerating downwards (or slowing while rising), the floor pushes less than gravity pulls, so you feel lighter.' : 'With no acceleration, at rest or moving steadily, the forces balance: the scale reads your true mass.';
      out.innerHTML = 'A 70 kg person, lift accelerating at <strong>' + a.toFixed(1) + ' m/s²</strong>: the scale pushes up with <strong>' + Math.round(N) + ' N</strong> and reads <strong>' + reading.toFixed(1) + ' kg</strong>.' + NOTE + 'Newton’s second law: (push of floor) − (weight) = m a. ' + note + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Block on an incline with friction */
  FIG['fig-cp-incline'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 20, ms = 0.5, mk = 0.4, s = 0, v = 0, last = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-in-t', label: 'Slope (degrees)', min: 0, max: 50, step: 1, value: th, onChange: function (x) { th = x; s = 0; v = 0; } });
    FIG.slider(ctr, { id: 'cp-in-s', label: 'Static friction coefficient μs', min: 0, max: 1, step: 0.05, value: ms, onChange: function (x) { ms = x; if (mk > ms) mk = ms; s = 0; v = 0; } });
    FIG.slider(ctr, { id: 'cp-in-k', label: 'Sliding friction coefficient μk', min: 0, max: 1, step: 0.05, value: mk, onChange: function (x) { mk = Math.min(x, ms); s = 0; v = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function state() { var r = th * Math.PI / 180, slides = Math.tan(r) > ms + 1e-9, a = slides ? G * (Math.sin(r) - mk * Math.cos(r)) : 0; return { r: r, slides: slides, a: Math.max(0, a) }; }
    function draw() {
      var st = state(), c = C(), A = newSVG(svgWrap, container, 260, 'A block on a sloping surface with arrows for weight, normal force and friction'), svg = A.svg, fs = A.fs, W = A.W;
      var Lp = Math.min(W - 60, 520), x0 = 30, y0 = 230, r = st.r, xt = x0 + Lp * Math.cos(r), yt = y0 - Lp * Math.sin(r);
      el('polygon', { points: x0 + ',' + y0 + ' ' + (x0 + Lp * Math.cos(r)) + ',' + y0 + ' ' + xt + ',' + yt, fill: c.raised, stroke: c.ink2, 'stroke-width': 2 }, svg);
      var d = Math.max(0, 0.82 - s / 3) * Lp, bx = x0 + d * Math.cos(r), by = y0 - d * Math.sin(r), bw = 46, bh = 30;
      var cxB = bx - Math.sin(r) * bh / 2, cyB = by - Math.cos(r) * bh / 2;
      var g = el('g', { transform: 'translate(' + cxB + ',' + cyB + ') rotate(' + (-th) + ')' }, svg);
      el('rect', { x: -bw / 2, y: -bh / 2, width: bw, height: bh, rx: 3, fill: AMBER, 'fill-opacity': 0.85 }, g);
      var sc = 5.5, Wt = G, Nn = G * Math.cos(r), f = st.slides ? mk * Nn : G * Math.sin(r);
      arrow(svg, cxB, cyB, cxB, cyB + Wt * sc, RED, 2.5, 'weight', fs, [0, 14]);
      arrow(svg, cxB, cyB, cxB - Math.sin(r) * Nn * sc, cyB - Math.cos(r) * Nn * sc, BLUE, 2.5, 'normal', fs);
      if (f > 0.01) arrow(svg, cxB, cyB, cxB + Math.cos(r) * f * sc, cyB - Math.sin(r) * f * sc, GREEN, 2.5, 'friction', fs);
      txt(svg, x0 + Lp * Math.cos(r) - 40, y0 - 8, th + '°', { size: fs(11), fill: c.ink2 });
      var crit = Math.atan(ms) * 180 / Math.PI;
      out.innerHTML = (st.slides ? 'The block <strong>slides</strong> with acceleration <strong>' + st.a.toFixed(2) + ' m/s²</strong> = g (sin θ − μk cos θ).' : 'The block <strong>stays put</strong>: static friction supplies just enough force, up to μs × normal force.') + ' It starts to slip above <strong>' + crit.toFixed(1) + '°</strong>, where tan θ = μs.' +
        NOTE + 'Gravity’s pull splits into a part along the slope (mg sin θ) and a part into it (mg cos θ), which the surface balances with the normal force. Friction opposes sliding and is proportional to the normal force, not to the contact area. Sliding friction is usually smaller than static, which is why a stuck object, once moving, keeps going.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var st = state();
      if (st.slides) { v += st.a * dt; s += v * dt; if (s > 2.6) { s = 0; v = 0; } }
      draw();
    });
    draw();
    onResize(draw);
  };

  /* Collisions on a track */
  FIG['fig-cp-collide'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m1 = 1, m2 = 2, u1 = 3, e = 1, t = 0, last = null, cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-co-1', label: 'Mass of blue cart (kg)', min: 0.5, max: 5, step: 0.5, value: m1, onChange: function (x) { m1 = x; t = 0; } });
    FIG.slider(ctr, { id: 'cp-co-2', label: 'Mass of amber cart (kg, at rest)', min: 0.5, max: 5, step: 0.5, value: m2, onChange: function (x) { m2 = x; t = 0; } });
    FIG.slider(ctr, { id: 'cp-co-e', label: 'Bounciness (1 = perfectly elastic, 0 = stick together)', min: 0, max: 1, step: 0.1, value: e, onChange: function (x) { e = x; t = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mkc() { cv = canvasIn(wrap, container, 130, 'Two carts colliding on a track'); }
    function after() { var P = m1 * u1, v1 = (P - m2 * e * u1) / (m1 + m2), v2 = (P + m1 * e * u1) / (m1 + m2); return [v1, v2]; }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, sc = (W - 40) / 12, w1 = 26 + 10 * Math.sqrt(m1), w2 = 26 + 10 * Math.sqrt(m2), r = after();
      var tc = (6 - 1 - (w1 + w2) / 2 / sc) / u1, x1, x2;
      if (t < tc) { x1 = 1 + u1 * t; x2 = 6; } else { x1 = 1 + u1 * tc + r[0] * (t - tc); x2 = 6 + r[1] * (t - tc); }
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = c.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 100); ctx.lineTo(W - 10, 100); ctx.stroke();
      [[x1, w1, BLUE, m1], [x2, w2, AMBER, m2]].forEach(function (q) {
        var px = 20 + q[0] * sc; ctx.fillStyle = q[2]; ctx.fillRect(px - q[1] / 2, 100 - 34 - 6, q[1], 34);
        ctx.fillStyle = c.ink2; ctx.beginPath(); ctx.arc(px - q[1] / 4, 96, 5, 0, 7); ctx.arc(px + q[1] / 4, 96, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center'; ctx.fillText(q[3] + ' kg', px, 100 - 18);
      });
      return r;
    }
    function write(r) {
      var p0 = m1 * u1, p1 = m1 * r[0] + m2 * r[1], k0 = 0.5 * m1 * u1 * u1, k1 = 0.5 * m1 * r[0] * r[0] + 0.5 * m2 * r[1] * r[1];
      out.innerHTML = 'Before: blue at ' + u1 + ' m/s. After: blue <strong>' + r[0].toFixed(2) + ' m/s</strong>, amber <strong>' + r[1].toFixed(2) + ' m/s</strong>. Momentum ' + p0.toFixed(2) + ' → <strong>' + p1.toFixed(2) + ' kg m/s</strong> (conserved). Kinetic energy ' + k0.toFixed(2) + ' → <strong>' + k1.toFixed(2) + ' J</strong> (' + (k0 - k1 < 1e-6 ? 'conserved' : Math.round(100 * (k0 - k1) / k0) + '% turned into heat and sound') + ').' +
        NOTE + 'In every collision the total momentum is the same before and after, because the carts push on each other with equal and opposite forces for the same time. Only in a perfectly elastic collision is kinetic energy also conserved. Try equal masses with bounciness 1: the carts swap velocities, like Newton’s cradle.</span>';
    }
    mkc();
    var lw = 0;
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      t += Math.min(0.05, (ts - last) / 1000); last = ts;
      if (t > 4.5) t = 0;
      var r = draw();
      if (ts - lw > 250) { write(r); lw = ts; }
    });
    write(draw());
    onResize(function () { mkc(); draw(); });
  };

  FIG['fig-quiz-cp2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Newton’s first law says a body with no net force on it…', options: ['Slows down and stops', 'Stays at rest or keeps moving at constant velocity', 'Accelerates', 'Falls'], answer: 1, explanation: 'Inertia: motion needs no cause, only changes of motion do.' },
      { question: 'A 2 kg mass feels a net force of 10 N. Its acceleration is…', options: ['20 m/s²', '5 m/s²', '0.2 m/s²', '12 m/s²'], answer: 1, explanation: 'a = F/m.' },
      { question: 'Mass and weight differ because…', options: ['They are the same', 'Weight is the force of gravity on a mass', 'Mass changes on the Moon', 'Weight is measured in kg'], answer: 1, explanation: 'W = mg; on the Moon your weight falls but your mass does not.' },
      { question: 'A horse pulls a cart. The cart pulls back on the horse with…', options: ['A smaller force', 'An equal and opposite force', 'No force', 'A larger force'], answer: 1, explanation: 'Third law; the horse moves because the ground pushes it forward harder than the cart pulls back.' },
      { question: 'A rocket accelerates in empty space because…', options: ['It pushes on the air', 'It pushes exhaust backwards, and the exhaust pushes it forwards', 'Gravity pulls it', 'It cannot'], answer: 1, explanation: 'No air is needed.' },
      { question: 'In a lift accelerating upwards, bathroom scales read…', options: ['Less than your mass', 'More than your mass', 'Zero', 'Your mass exactly'], answer: 1, explanation: 'The floor must push harder than gravity pulls.' },
      { question: 'Friction between dry surfaces depends mainly on…', options: ['The area of contact', 'How hard the surfaces are pressed together', 'Speed', 'Colour'], answer: 1, explanation: 'Amontons’s law: friction ∝ normal force.' },
      { question: 'A block on a slope starts to slip when…', options: ['tan θ exceeds μs', 'θ = 45°', 'Its mass is large', 'μk = 0'], answer: 0, explanation: 'The critical angle is independent of mass.' },
      { question: 'In any collision with no outside forces…', options: ['Kinetic energy is always conserved', 'Momentum is always conserved', 'Both stop', 'Speed is conserved'], answer: 1, explanation: 'Kinetic energy is conserved only in elastic collisions.' },
      { question: 'Crumple zones protect car occupants by…', options: ['Making the car heavier', 'Making the collision last longer, reducing the force', 'Increasing momentum', 'Bouncing'], answer: 1, explanation: 'Same change of momentum over a longer time means a smaller force.' }
    ]);
  };

})();
