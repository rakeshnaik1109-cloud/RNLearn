/* ==========================================================================
   RNLearn — Electricity and Magnetism (The Clockwork and the Field, Part 8)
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

  var CP_PART = 8;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Static electricity', color: AMBER },
      { name: 'Currents', color: BLUE },
      { name: 'Electromagnetism', color: GREEN }
    ], [
      { year: 'c. 600 BC', icon: '🟠', era: 0, sec: 3, title: 'Amber', text: 'Thales of Miletus is said to have noticed that rubbed amber attracts light objects. The Greek for amber, ēlektron, gives us “electricity”.' },
      { year: '1600', icon: '🧭', era: 0, sec: 6, title: 'De Magnete', text: 'William Gilbert shows that the Earth itself is a giant magnet and separates magnetic from electric attraction.' },
      { year: '1745', icon: '🫙', era: 0, sec: 5, title: 'The Leyden jar', text: 'Ewald von Kleist and Pieter van Musschenbroek independently store electric charge in a glass jar: the first capacitor.' },
      { year: '1752', icon: '🪁', era: 0, sec: 3, title: 'Lightning is electric', text: 'Following Benjamin Franklin’s proposal, Thomas-François Dalibard draws sparks from a tall iron rod during a storm; Franklin’s kite experiment follows.' },
      { year: '1785', icon: '📐', era: 0, sec: 3, title: 'Coulomb’s law', text: 'Charles-Augustin de Coulomb uses a torsion balance to show that electric force falls as the inverse square of distance.' },
      { year: '1800', icon: '🔋', era: 1, sec: 5, title: 'Volta’s pile', text: 'Alessandro Volta stacks zinc and copper discs separated by brine-soaked card: the first battery and the first steady current.' },
      { year: '1820', icon: '🧲', era: 2, sec: 6, title: 'Ørsted’s needle', text: 'Hans Christian Ørsted sees a compass needle swing beside a wire carrying current: electricity makes magnetism.' },
      { year: '1827', icon: '〽️', era: 1, sec: 5, title: 'Ohm’s law', text: 'Georg Ohm finds that the current through a wire is proportional to the voltage across it.' },
      { year: '1831', icon: '🌀', era: 2, sec: 7, title: 'Faraday’s induction', text: 'Michael Faraday finds that a changing magnetic field produces a current: the principle of every generator and transformer.' },
      { year: '1897', icon: '⚛️', era: 1, sec: 11, title: 'The electron', text: 'J. J. Thomson identifies the electron, the carrier of current in metals.' },
      { year: '1931', icon: '❓', era: 2, sec: 9, title: 'Dirac’s monopole', text: 'Paul Dirac shows that if even one magnetic monopole exists, electric charge must come in whole-number units.' }
    ]);
  };

  /* Field lines */
  FIG['fig-cp-fieldlines'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [
      [{ x: 0.5, y: 0.5, q: 1 }],
      [{ x: 0.35, y: 0.5, q: 1 }, { x: 0.65, y: 0.5, q: -1 }],
      [{ x: 0.35, y: 0.5, q: 1 }, { x: 0.65, y: 0.5, q: 1 }],
      [{ x: 0.3, y: 0.62, q: 2 }, { x: 0.7, y: 0.62, q: -1 }, { x: 0.5, y: 0.3, q: -1 }]
    ], Q = [], drag = -1, cv;
    choices(container, ['One charge', 'Opposite pair', 'Like pair', 'Three charges'], 1, function (i) { Q = PRE[i].map(function (p) { return { x: p.x, y: p.y, q: p.q }; }); draw(); write(); });
    var wrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    Q = PRE[1].map(function (p) { return { x: p.x, y: p.y, q: p.q }; });
    function mk() {
      cv = canvasIn(wrap, container, 300, 'Electric field lines around movable positive and negative charges');
      var el0 = cv.ctx.canvas; el0.style.touchAction = 'none'; el0.style.cursor = 'grab';
      function pos(e) { var r = el0.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
      el0.addEventListener('pointerdown', function (e) { var p = pos(e), best = -1, bd = 1e9; Q.forEach(function (c, i) { var d = Math.hypot((c.x - p[0]) * cv.W, (c.y - p[1]) * cv.H); if (d < bd) { bd = d; best = i; } }); if (bd < 30) { drag = best; el0.setPointerCapture(e.pointerId); } });
      el0.addEventListener('pointermove', function (e) { if (drag < 0) return; var p = pos(e); Q[drag].x = Math.max(0.05, Math.min(0.95, p[0])); Q[drag].y = Math.max(0.06, Math.min(0.94, p[1])); draw(); });
      el0.addEventListener('pointerup', function () { if (drag >= 0) { drag = -1; write(); } });
    }
    function E(x, y) { var ex = 0, ey = 0; Q.forEach(function (c) { var dx = x - c.x * cv.W, dy = y - c.y * cv.H, r2 = dx * dx + dy * dy + 1, r3 = r2 * Math.sqrt(r2); ex += c.q * dx / r3; ey += c.q * dy / r3; }); return [ex, ey]; }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.clearRect(0, 0, W, H);
      var pos = Q.filter(function (q) { return q.q > 0; }).length ? 1 : -1;
      ctx.lineWidth = 1.3;
      Q.forEach(function (src) {
        if (src.q * pos <= 0) return;
        var n = 14 * Math.abs(src.q);
        for (var k = 0; k < n; k++) {
          var a = 2 * Math.PI * (k + 0.5) / n, x = src.x * W + 12 * Math.cos(a), y = src.y * H + 12 * Math.sin(a), pts = [[x, y]], stop = false;
          for (var s = 0; s < 900 && !stop; s++) {
            var e = E(x, y), m = Math.hypot(e[0], e[1]) || 1; x += pos * 3 * e[0] / m; y += pos * 3 * e[1] / m; pts.push([x, y]);
            if (x < -20 || x > W + 20 || y < -20 || y > H + 20) stop = true;
            Q.forEach(function (o) { if (o !== src && o.q * pos < 0 && Math.hypot(x - o.x * W, y - o.y * H) < 9) stop = true; });
          }
          ctx.strokeStyle = c.ink2; ctx.globalAlpha = 0.7; ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.globalAlpha = 1;
          var mi = Math.min(pts.length - 2, 22 + (k % 3) * 8);
          if (mi > 2) { var p0 = pts[mi], p1 = pts[mi + 1], an = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (pos < 0 ? Math.PI : 0); ctx.fillStyle = c.ink2; ctx.beginPath(); ctx.moveTo(p0[0] + 6 * Math.cos(an), p0[1] + 6 * Math.sin(an)); ctx.lineTo(p0[0] - 4 * Math.cos(an) + 4 * Math.sin(an), p0[1] - 4 * Math.sin(an) - 4 * Math.cos(an)); ctx.lineTo(p0[0] - 4 * Math.cos(an) - 4 * Math.sin(an), p0[1] - 4 * Math.sin(an) + 4 * Math.cos(an)); ctx.fill(); }
        }
      });
      Q.forEach(function (q) {
        ctx.fillStyle = q.q > 0 ? RED : BLUE; ctx.beginPath(); ctx.arc(q.x * W, q.y * H, 11 + 2 * Math.abs(q.q), 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((q.q > 0 ? '+' : '−') + (Math.abs(q.q) > 1 ? Math.abs(q.q) : ''), q.q * 0 + q.x * W, q.y * H + 1);
      });
    }
    function write() {
      out.innerHTML = 'Drag the charges. Lines start on positive charges (red) and end on negative ones (blue), and the arrows show the direction a small positive charge would be pushed.' +
        NOTE + 'Field lines never cross. Where they crowd together the field is strong; where they spread out it is weak. Between opposite charges they bridge the gap, pulling the charges together; between like charges they swerve apart, leaving a point of zero field halfway between. Michael Faraday pictured these lines as real, like stretched elastic bands.</span>';
    }
    mk(); draw(); write();
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* RC circuit */
  FIG['fig-cp-rc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 10, Cc = 100, V0 = 0, mode = 'charge', ts0 = 0, hist = [], tnow = 0, last = null, lw = 0, VB = 9;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rc-r', label: 'Resistance (kΩ)', min: 2, max: 20, step: 1, value: R, onChange: function (x) { V0 = V(); ts0 = tnow; R = x; } });
    FIG.slider(ctr, { id: 'cp-rc-c', label: 'Capacitance (μF)', min: 50, max: 300, step: 10, value: Cc, onChange: function (x) { V0 = V(); ts0 = tnow; Cc = x; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Charge from the battery', onClick: function () { V0 = V(); ts0 = tnow; mode = 'charge'; } });
    FIG.button(row, { label: 'Discharge through the bulb', onClick: function () { V0 = V(); ts0 = tnow; mode = 'discharge'; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function tau() { return R * 1e3 * Cc * 1e-6; }
    function V() { var t = tnow - ts0; return mode === 'charge' ? VB - (VB - V0) * Math.exp(-t / tau()) : V0 * Math.exp(-t / tau()); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Voltage across a capacitor charging and discharging through a resistor over time'), svg = A.svg, fs = A.fs, W = A.W;
      var wide = W > 560, L = 200;
      if (wide) {
        var x0 = 20, y0 = 40, x1 = 170, y1 = 200, v = V(), I = (mode === 'charge' ? (VB - v) : v) / (R * 1e3) * 1e3;
        el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
        el('rect', { x: x0 - 10, y: 100, width: 20, height: 40, fill: c.surface, stroke: c.ink2 }, svg); txt(svg, x0, 120, mode === 'charge' ? '9 V' : '', { size: fs(9), fill: c.ink2 });
        txt(svg, x0 + 16, 150, mode === 'charge' ? 'battery' : 'bulb', { anchor: 'start', size: fs(10), fill: c.muted });
        if (mode === 'discharge') el('circle', { cx: x0, cy: 120, r: 12, fill: AMBER, 'fill-opacity': Math.min(1, I / 0.9) }, svg);
        el('rect', { x: 70, y: y0 - 8, width: 50, height: 16, fill: c.raised, stroke: c.ink2 }, svg); txt(svg, 95, y0 - 16, R + ' kΩ', { size: fs(10), fill: c.ink2 });
        el('line', { x1: 80, y1: y1 - 12, x2: 80, y2: y1 + 12, stroke: c.ink2, 'stroke-width': 4 }, svg); el('line', { x1: 110, y1: y1 - 12, x2: 110, y2: y1 + 12, stroke: c.ink2, 'stroke-width': 4 }, svg);
        el('rect', { x: 82, y: y1 - 10, width: 26, height: 20, fill: BLUE, 'fill-opacity': v / VB * 0.8 }, svg);
        txt(svg, 95, y1 + 26, Cc + ' μF', { size: fs(10), fill: c.ink2 });
        txt(svg, 100, 110, 'I = ' + I.toFixed(2) + ' mA', { size: fs(10), weight: 700, fill: c.ink });
      }
      var gg = el('g', { transform: 'translate(' + (wide ? L : 0) + ',0)' }, svg);
      var F = frame(gg, c, fs, { L: 50, R: W - 14 - (wide ? L : 0), T: 12, B: 210, x0: 0, x1: 20, y0: 0, y1: 10, xt: ticks(0, 20, 5), yt: ticks(0, 10, 3), xl: 'time (s)', yl: 'capacitor voltage (V)' });
      var pts = hist.map(function (p) { return F.X(p[0]).toFixed(1) + ',' + F.Y(p[1]).toFixed(1); });
      if (pts.length > 1) el('polyline', { points: pts.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 2.5 }, gg);
      el('line', { x1: F.X(0), y1: F.Y(VB), x2: F.X(20), y2: F.Y(VB), stroke: c.muted, 'stroke-dasharray': '4 4' }, gg);
    }
    function write() {
      var v = V();
      out.innerHTML = 'Time constant τ = RC = ' + R + ' kΩ × ' + Cc + ' μF = <strong>' + tau().toFixed(2) + ' s</strong>. Capacitor voltage now <strong>' + v.toFixed(2) + ' V</strong>, charge ' + (v * Cc).toFixed(0) + ' μC.' +
        NOTE + 'The capacitor fills quickly at first and then ever more slowly, because the current falls as the voltage across it rises: after one time constant it reaches 63% of the battery voltage, after five more than 99%. Discharging follows the same curve in reverse. The graph restarts every 20 seconds.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      tnow += dt;
      var tg = tnow % 20; if (hist.length && tg < hist[hist.length - 1][0]) hist = [];
      hist.push([tg, V()]);
      draw();
      if (ts - lw > 250) { write(); lw = ts; }
    });
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Faraday induction */
  FIG['fig-cp-faraday'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var spd = 1, N = 100, ph = 0, xm = 0, hist = [], tt = 0, last = null, lw = 0, peak = 0;
    choices(container, ['50 turns', '100 turns', '200 turns'], 1, function (i) { N = [50, 100, 200][i]; peak = 0; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-fd-s', label: 'How fast the magnet moves', min: 0, max: 2, step: 0.25, value: spd, onChange: function (x) { spd = x; peak = 0; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function flux(x) { return 1 / Math.pow(1 + x * x, 1.5); }
    function emf() { var h = 1e-3, v = spd * 2.2 * Math.cos(ph); return -N * (flux(xm + h) - flux(xm - h)) / (2 * h) * v * 0.007; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'A bar magnet moving in and out of a coil connected to a meter, with a graph of the induced voltage'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W > 520 ? 170 : W / 2, cy = 70, sc = 40, e = emf();
      for (var k = 0; k < 8; k++) el('ellipse', { cx: cx - 28 + k * 8, cy: cy, rx: 6, ry: 30, fill: 'none', stroke: AMBER, 'stroke-width': 2 }, svg);
      var mx = cx + xm * sc;
      el('rect', { x: mx - 60, y: cy - 10, width: 40, height: 20, fill: BLUE }, svg); el('rect', { x: mx - 20, y: cy - 10, width: 40, height: 20, fill: RED }, svg);
      txt(svg, mx - 40, cy, 'S', { size: fs(11), weight: 700, fill: '#fff' }); txt(svg, mx, cy, 'N', { size: fs(11), weight: 700, fill: '#fff' });
      var gx = cx + 120, gy = 80;
      if (W > 520) {
        el('path', { d: 'M ' + (gx - 40) + ' ' + gy + ' A 40 40 0 0 1 ' + (gx + 40) + ' ' + gy, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        var an = Math.max(-1.3, Math.min(1.3, e / 4));
        el('line', { x1: gx, y1: gy, x2: gx + 36 * Math.sin(an), y2: gy - 36 * Math.cos(an), stroke: RED, 'stroke-width': 2.5 }, svg);
        txt(svg, gx, gy + 14, 'meter', { size: fs(9), fill: c.muted });
        el('polyline', { points: (cx + 28) + ',' + (cy + 30) + ' ' + (cx + 28) + ',' + (gy + 30) + ' ' + gx + ',' + (gy + 30) + ' ' + gx + ',' + gy, fill: 'none', stroke: c.ink2 }, svg);
      }
      var g = el('g', { transform: 'translate(0,120)' }, svg);
      var F = frame(g, c, fs, { L: 50, R: W - 14, T: 4, B: 110, x0: 0, x1: 4, y0: -6, y1: 6, xt: ticks(0, 4, 1), yt: [[-6, '-6'], [0, '0'], [6, '6']], xl: 'time (s)', yl: 'voltage' });
      var pts = hist.map(function (p) { return F.X(p[0]).toFixed(1) + ',' + F.Y(Math.max(-6, Math.min(6, p[1]))).toFixed(1); });
      if (pts.length > 1) el('polyline', { points: pts.join(' '), fill: 'none', stroke: GREEN, 'stroke-width': 2 }, g);
    }
    function write() {
      out.innerHTML = (spd === 0 ? 'The magnet is <strong>still</strong>, so the magnetic field through the coil is not changing, and the meter reads zero, however strong the magnet.' :
        'Peak voltage about <strong>' + peak.toFixed(1) + '</strong> (arbitrary units) with ' + N + ' turns. The sign flips as the magnet moves in and then out.') +
        NOTE + 'Faraday’s law: the induced voltage equals the number of turns times the rate of change of magnetic flux through the coil. Double the speed or the turns and the voltage doubles. Only change matters, which is why generators spin.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ph += spd * 2.2 * dt; xm = 2.2 * Math.sin(ph) - 0.2; tt += dt;
      var tg = tt % 4; if (hist.length && tg < hist[hist.length - 1][0]) hist = [];
      var e = emf(); hist.push([tg, e]); peak = Math.max(peak, Math.abs(e));
      draw();
      if (ts - lw > 300) { write(); lw = ts; }
    });
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Two like charges…', options: ['Attract', 'Repel', 'Ignore each other', 'Cancel out'], answer: 1, explanation: 'Like charges repel, unlike charges attract.' },
      { question: 'Coulomb’s law says the force between charges falls as…', options: ['1/r', '1/r²', '1/r³', 'It does not fall'], answer: 1, explanation: 'Inverse square, like gravity.' },
      { question: 'The electric force between a proton and an electron is how much stronger than their gravity?', options: ['About 10 times', 'About a million times', 'About 10³⁹ times', 'The same'], answer: 2, explanation: 'Gravity is astonishingly weak.' },
      { question: 'Field lines…', options: ['Start on negative and end on positive charges', 'Start on positive and end on negative charges, and never cross', 'Are circles round every charge', 'Cross at charges'], answer: 1, explanation: 'They show the direction of push on a positive test charge.' },
      { question: 'Ohm’s law states…', options: ['V = IR', 'P = IV only', 'F = ma', 'Q = CV only'], answer: 0, explanation: 'Current is proportional to voltage for many conductors.' },
      { question: 'A capacitor charging through a resistor reaches 63% of the battery voltage after…', options: ['One time constant, RC', 'Half a second', 'Instantly', 'Never'], answer: 0, explanation: '1 − 1/e ≈ 0.63.' },
      { question: 'Ørsted discovered in 1820 that…', options: ['Magnets make electricity', 'An electric current deflects a compass needle', 'Lightning is electric', 'Charge is quantised'], answer: 1, explanation: 'Electricity and magnetism are linked.' },
      { question: 'A current is induced in a coil when…', options: ['A magnet rests inside it', 'The magnetic flux through it changes', 'It is heated', 'It is painted'], answer: 1, explanation: 'Faraday’s law of induction.' },
      { question: 'Electrons in a household wire carrying a few amps drift at about…', options: ['The speed of light', 'Fractions of a millimetre per second', '1 km/s', '100 m/s'], answer: 1, explanation: 'The signal travels fast; the electrons do not.' },
      { question: 'Electric generators in power stations work by…', options: ['Burning electricity', 'Rotating coils in magnetic fields (or magnets inside coils)', 'Chemical reactions only', 'Static electricity'], answer: 1, explanation: 'Electromagnetic induction.' }
    ]);
  };

})();
