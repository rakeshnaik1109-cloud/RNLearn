/* ==========================================================================
   RNLearn — Rotation and Angular Momentum (The Clockwork and the Field, Part 4)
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

  var CP_PART = 4;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Levers and the sky', color: AMBER },
      { name: 'Rigid bodies', color: BLUE },
      { name: 'Spin across the cosmos', color: GREEN }
    ], [
      { year: 'c. 250 BC', icon: '⚖️', era: 0, sec: 3, title: 'Archimedes’ law of the lever', text: 'In On the Equilibrium of Planes, Archimedes proves that weights balance at distances inversely proportional to their sizes.' },
      { year: 'c. 130 BC', icon: '✴️', era: 0, sec: 7, title: 'Precession of the equinoxes', text: 'Hipparchus notices that the stars have shifted relative to the equinoxes since earlier records: Earth’s axis slowly swings round.' },
      { year: '1609', icon: '🪐', era: 0, sec: 6, title: 'Kepler’s second law', text: 'Johannes Kepler finds that a line from the Sun to a planet sweeps out equal areas in equal times, a sign of conserved angular momentum.' },
      { year: '1673', icon: '🕰️', era: 1, sec: 4, title: 'Huygens and the compound pendulum', text: 'Christiaan Huygens works out how a swinging rigid body behaves, effectively using its moment of inertia.' },
      { year: '1765', icon: '🧮', era: 1, sec: 4, title: 'Euler’s rigid bodies', text: 'Leonhard Euler’s Theoria motus corporum solidorum introduces moments of inertia and the equations of a spinning rigid body.' },
      { year: '1852', icon: '🌀', era: 1, sec: 7, title: 'Foucault’s gyroscope', text: 'Léon Foucault names the gyroscope and uses its fixed axis to show the Earth rotating.' },
      { year: '1967', icon: '📡', era: 2, sec: 5, title: 'Pulsars', text: 'Jocelyn Bell Burnell discovers radio pulses arriving every 1.34 seconds: a collapsed, rapidly spinning neutron star.' },
      { year: '1970s', icon: '🌌', era: 2, sec: 9, title: 'Flat rotation curves', text: 'Vera Rubin and Kent Ford find that the outer parts of spiral galaxies rotate as fast as the inner parts, pointing to unseen dark matter.' }
    ]);
  };

  /* Seesaw */
  FIG['fig-cp-seesaw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m1 = 30, d1 = 2, m2 = 40, d2 = 1, tilt = 0, last = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-ss-m1', label: 'Left mass (kg)', min: 10, max: 60, step: 5, value: m1, onChange: function (x) { m1 = x; } });
    FIG.slider(ctr, { id: 'cp-ss-d1', label: 'Left distance from pivot (m)', min: 0.5, max: 3, step: 0.25, value: d1, onChange: function (x) { d1 = x; } });
    FIG.slider(ctr, { id: 'cp-ss-m2', label: 'Right mass (kg)', min: 10, max: 60, step: 5, value: m2, onChange: function (x) { m2 = x; } });
    FIG.slider(ctr, { id: 'cp-ss-d2', label: 'Right distance from pivot (m)', min: 0.5, max: 3, step: 0.25, value: d2, onChange: function (x) { d2 = x; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var lastTxt = '';
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'A seesaw with a mass on each side, tilting towards the side with the larger torque'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 140, sc = Math.min(70, (W - 40) / 6.6), th = tilt * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
      el('polygon', { points: cx + ',' + cy + ' ' + (cx - 22) + ',' + (cy + 50) + ' ' + (cx + 22) + ',' + (cy + 50), fill: c.ink2 }, svg);
      el('line', { x1: 10, y1: cy + 50, x2: W - 10, y2: cy + 50, stroke: c.muted }, svg);
      var g = el('g', { transform: 'rotate(' + tilt.toFixed(2) + ' ' + cx + ' ' + cy + ')' }, svg);
      el('rect', { x: cx - 3.2 * sc, y: cy - 8, width: 6.4 * sc, height: 8, rx: 3, fill: AMBER }, g);
      for (var k = -3; k <= 3; k++) { el('line', { x1: cx + k * sc, y1: cy - 8, x2: cx + k * sc, y2: cy, stroke: c.ink2, 'stroke-opacity': 0.5 }, g); if (k) txt(g, cx + k * sc, cy + 12, Math.abs(k) + ' m', { size: fs(9), fill: c.muted }); }
      function box(d, m, col) { var s = 18 + m * 0.45; el('rect', { x: cx + d * sc - s / 2, y: cy - 8 - s, width: s, height: s, rx: 3, fill: col }, g); txt(g, cx + d * sc, cy - 8 - s / 2, m + '', { size: fs(10), weight: 700, fill: '#fff' }); }
      box(-d1, m1, BLUE); box(d2, m2, GREEN);
      var t1 = m1 * G * d1, t2 = m2 * G * d2;
      txt(svg, 14, 22, 'Left torque ' + Math.round(t1) + ' N m', { anchor: 'start', size: fs(11), weight: 700, fill: BLUE });
      txt(svg, W - 14, 22, 'Right torque ' + Math.round(t2) + ' N m', { anchor: 'end', size: fs(11), weight: 700, fill: GREEN });
      var s = Math.abs(t1 - t2) < 0.5 ? 'The torques are equal, so the seesaw <strong>balances</strong>: ' + m1 + ' × ' + d1 + ' = ' + m2 + ' × ' + d2 + '.' : 'The ' + (t1 > t2 ? 'left' : 'right') + ' side has the larger torque, so the seesaw <strong>tips ' + (t1 > t2 ? 'left' : 'right') + '</strong>. Torque = force × distance from the pivot.';
      s += NOTE + 'Archimedes’ law of the lever: masses balance when mass × distance is the same on both sides. A light child far from the pivot can balance a heavy adult close to it.</span>';
      if (s !== lastTxt) { out.innerHTML = s; lastTxt = s; }
      return t1 - t2;
    }
    var net = draw();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var target = Math.abs(net) < 0.5 ? 0 : (net > 0 ? -14 : 14);
      { tilt += (target - tilt) * Math.min(1, dt * 4); net = draw(); }
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Rolling race */
  FIG['fig-cp-rolling'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var OB = [
      { name: 'Sliding block (no friction)', k: 0, col: RED, kind: 'block' },
      { name: 'Solid sphere', k: 0.4, col: BLUE, kind: 'ball' },
      { name: 'Solid cylinder', k: 0.5, col: GREEN, kind: 'disc' },
      { name: 'Hollow sphere', k: 2 / 3, col: PURPLE, kind: 'shell' },
      { name: 'Hoop', k: 1, col: AMBER, kind: 'hoop' }
    ];
    var ang = 20, L = 3, t = 0, run = false, last = null, cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rr-a', label: 'Ramp angle (degrees)', min: 5, max: 40, step: 1, value: ang, onChange: function (x) { ang = x; t = 0; run = false; draw(); write(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Race', onClick: function () { t = 0; run = true; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function acc(o) { return G * Math.sin(ang * Math.PI / 180) / (1 + o.k); }
    function mk() { cv = canvasIn(wrap, container, 260, 'Five objects racing down a ramp: a sliding block, a solid sphere, a solid cylinder, a hollow sphere and a hoop'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, n = OB.length, lane = (H - 30) / n, r = Math.min(11, lane * 0.36);
      ctx.clearRect(0, 0, W, H);
      var x0 = W > 520 ? 170 : 16, x1 = W - 24;
      ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textBaseline = 'middle';
      OB.forEach(function (o, i) {
        var yb = 18 + (i + 1) * lane - 4, s = Math.min(L, 0.5 * acc(o) * t * t), px = x0 + r + s / L * (x1 - x0 - 2 * r);
        ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
        ctx.fillStyle = c.ink2; ctx.textAlign = 'left';
        if (W > 520) ctx.fillText(o.name, 8, yb - r); else ctx.fillText(o.name, x0 + 2 * r + 6, yb - r - 6);
        var phi = s / 0.1;
        ctx.save(); ctx.translate(px, yb - r);
        if (o.kind === 'block') { ctx.fillStyle = o.col; ctx.fillRect(-r, -r, 2 * r, 2 * r); }
        else {
          ctx.rotate(phi);
          ctx.lineWidth = o.kind === 'hoop' ? 3 : 2; ctx.strokeStyle = o.col; ctx.fillStyle = o.col;
          ctx.globalAlpha = o.kind === 'hoop' ? 0.15 : (o.kind === 'shell' ? 0.3 : 0.75);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
          ctx.strokeStyle = o.kind === 'hoop' || o.kind === 'shell' ? o.col : '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
        }
        ctx.restore();
      });
      ctx.strokeStyle = c.ink2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x1, 12); ctx.lineTo(x1, H - 10); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText('finish (3 m down the ramp)', x1 - 4, 8);
    }
    function write() {
      var rows = OB.map(function (o) { return { o: o, T: Math.sqrt(2 * L / acc(o)) }; }).sort(function (a, b) { return a.T - b.T; });
      out.innerHTML = 'Finishing order at ' + ang + '°: ' + rows.map(function (r, i) { return (i + 1) + '. ' + r.o.name.replace(' (no friction)', '') + ' <strong>' + r.T.toFixed(2) + ' s</strong>'; }).join(', ') + '.' +
        NOTE + 'The order never changes, whatever the angle and whatever the size or mass of each object. Acceleration is g sin θ / (1 + I/mr²): the more of an object’s mass sits far from its axis, the more of its energy goes into spinning instead of moving forward.</span>';
    }
    mk(); draw(); write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (run) { t += dt * 0.7; draw(); if (t > Math.sqrt(2 * L / acc(OB[4])) + 0.3) run = false; }
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Spinning skater */
  FIG['fig-cp-skater'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var u = 1, Iout = 3.5, Iin = 1.0, Lm = Iout * 2 * Math.PI * 1, phi = 0, last = null, trail = [];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-sk-u', label: 'Arms: pulled in ← → stretched out', min: 0, max: 1, step: 0.05, value: 1, onChange: function (x) { u = x; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var lw = 0;
    function I() { return Iin + (Iout - Iin) * u * u; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A spinning skater seen from above; pulling the arms in makes them spin faster'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W > 520 ? W * 0.32 : W / 2, cy = 125, arm = 30 + 70 * u;
      el('circle', { cx: cx, cy: cy, r: 108, fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 4' }, svg);
      var pts = trail.map(function (p) { return (cx + p[0]) + ',' + (cy + p[1]); }).join(' ');
      if (trail.length > 1) el('polyline', { points: pts, fill: 'none', stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.6 }, svg);
      var g = el('g', { transform: 'rotate(' + (phi * 180 / Math.PI).toFixed(1) + ' ' + cx + ' ' + cy + ')' }, svg);
      el('line', { x1: cx - arm, y1: cy, x2: cx + arm, y2: cy, stroke: c.ink2, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: cx - arm, cy: cy, r: 6, fill: AMBER }, g); el('circle', { cx: cx + arm, cy: cy, r: 6, fill: AMBER }, g);
      el('ellipse', { cx: cx, cy: cy, rx: 22, ry: 15, fill: BLUE }, g);
      el('circle', { cx: cx, cy: cy, r: 10, fill: c.raised, stroke: c.ink2 }, g);
      el('circle', { cx: cx, cy: cy - 9, r: 3, fill: c.ink2 }, g);
      var w = Lm / I(), rps = w / (2 * Math.PI), ke = 0.5 * I() * w * w;
      if (W > 520) {
        var bx = W * 0.62, bw = W - bx - 20;
        [['Moment of inertia I', I(), 4, ' kg m²', PURPLE], ['Spin rate ω', rps, 4, ' rev/s', BLUE], ['Angular momentum L = Iω', Lm / (2 * Math.PI), 4, ' (fixed)', GREEN], ['Rotational energy ½Iω²', ke, 300, ' J', RED]].forEach(function (r, i) {
          var y = 40 + i * 50;
          txt(svg, bx, y, r[0], { anchor: 'start', size: fs(11), fill: c.ink2 });
          el('rect', { x: bx, y: y + 8, width: bw, height: 14, rx: 3, fill: c.raised }, svg);
          el('rect', { x: bx, y: y + 8, width: Math.min(bw, bw * r[1] / r[2]), height: 14, rx: 3, fill: r[4] }, svg);
          txt(svg, bx + bw, y, (r[1] < 10 ? r[1].toFixed(2) : Math.round(r[1])) + r[3], { anchor: 'end', size: fs(11), weight: 700, fill: c.ink });
        });
      }
      return { rps: rps, ke: ke };
    }
    var r0 = draw();
    function write(r) {
      out.innerHTML = 'Moment of inertia <strong>' + I().toFixed(2) + ' kg m²</strong>, spin <strong>' + r.rps.toFixed(2) + ' revolutions per second</strong>, rotational energy ' + Math.round(r.ke) + ' J. Angular momentum Iω stays fixed at ' + (Lm / (2 * Math.PI)).toFixed(1) + ' kg m² rev/s.' +
        NOTE + 'Pull the arms in and the moment of inertia falls by a factor of 3.5, so the spin rate rises by 3.5. The energy rises too, by the same factor: it comes from the work the skater’s muscles do pulling their arms inwards against the outward tendency of their hands.</span>';
    }
    write(r0);
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      phi += Lm / I() * dt * 0.25;
      var arm = 30 + 70 * u; trail.push([arm * Math.cos(phi), arm * Math.sin(phi)]); if (trail.length > 40) trail.shift();
      var r = draw();
      if (ts - lw > 200) { write(r); lw = ts; }
    });
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Torque is…', options: ['Force times the perpendicular distance from the pivot', 'Mass times speed', 'Force divided by area', 'The same as energy'], answer: 0, explanation: 'τ = r F sin θ, measured in newton-metres.' },
      { question: 'A 30 kg child sits 2 m from a seesaw pivot. Where must a 60 kg adult sit to balance?', options: ['0.5 m', '1 m', '2 m', '4 m'], answer: 1, explanation: '30 × 2 = 60 × 1.' },
      { question: 'Why is it easier to open a door by pushing near the handle than near the hinges?', options: ['The handle is smoother', 'A larger distance from the pivot gives more torque for the same force', 'Hinges are heavy', 'It is not'], answer: 1, explanation: 'Same force, larger lever arm.' },
      { question: 'Moment of inertia depends on…', options: ['Mass only', 'How mass is distributed around the axis', 'Speed', 'Colour'], answer: 1, explanation: 'Mass far from the axis counts more: I = Σ m r².' },
      { question: 'A hoop and a solid disc of equal mass and radius roll down a ramp. Which wins?', options: ['The hoop', 'The disc', 'A tie', 'It depends on the mass'], answer: 1, explanation: 'The hoop puts more of its energy into spinning.' },
      { question: 'A skater pulls in their arms. Their spin rate…', options: ['Falls', 'Rises, because angular momentum is conserved', 'Stays the same', 'Stops'], answer: 1, explanation: 'Smaller I, larger ω, same L.' },
      { question: 'Kepler’s second law (equal areas in equal times) is a consequence of…', options: ['Conservation of energy', 'Conservation of angular momentum', 'Friction', 'The planets’ masses'], answer: 1, explanation: 'Gravity pulls towards the Sun, so it exerts no torque about it.' },
      { question: 'A spinning gyroscope resists changes to…', options: ['Its mass', 'The direction of its axis', 'Its colour', 'Its temperature'], answer: 1, explanation: 'Changing the direction of L needs a torque.' },
      { question: 'Earth’s axis traces a cone once every…', options: ['Year', '26 000 years', 'Day', 'Million years'], answer: 1, explanation: 'The precession of the equinoxes, driven by the Sun’s and Moon’s pull on Earth’s bulge.' },
      { question: 'Pulsars spin many times a second because…', options: ['They are pushed by magnets', 'A large spinning star collapsed into a tiny one, conserving angular momentum', 'They are light', 'They are made of ice'], answer: 1, explanation: 'Shrink the radius a hundred thousand times and the spin rate rises ten billion times.' }
    ]);
  };

})();
