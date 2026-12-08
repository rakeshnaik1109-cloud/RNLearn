/* ==========================================================================
   RNLearn — Maxwell’s Equations and Light (The Clockwork and the Field, Part 9)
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

  var CP_PART = 9;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Rays and speed', color: AMBER },
      { name: 'Waves of light', color: BLUE },
      { name: 'Electromagnetism', color: GREEN }
    ], [
      { year: '1621', icon: '📐', era: 0, sec: 6, title: 'Snell’s law', text: 'Willebrord Snellius finds the law of refraction (published later by Descartes); Ibn Sahl had stated it in Baghdad around 984.' },
      { year: '1676', icon: '🪐', era: 0, sec: 4, title: 'Rømer times Io', text: 'Ole Rømer notices that eclipses of Jupiter’s moon Io come late when Jupiter is far away: light takes time to travel.' },
      { year: '1704', icon: '🌈', era: 1, sec: 7, title: 'Opticks', text: 'Isaac Newton publishes his experiments splitting white light into colours with prisms.' },
      { year: '1800', icon: '🌡️', era: 2, sec: 5, title: 'Infrared', text: 'William Herschel finds that a thermometer beyond the red end of a spectrum warms up: invisible light.' },
      { year: '1801', icon: '〰️', era: 1, sec: 7, title: 'Young’s interference', text: 'Thomas Young explains the colours of thin films by interference, and soon shows fringes from two slits: light is a wave.' },
      { year: '1849', icon: '⚙️', era: 0, sec: 4, title: 'Fizeau’s toothed wheel', text: 'Hippolyte Fizeau measures the speed of light on Earth with a spinning toothed wheel and a mirror 8 km away.' },
      { year: '1865', icon: '📜', era: 2, sec: 3, title: 'Maxwell’s equations', text: 'James Clerk Maxwell publishes A Dynamical Theory of the Electromagnetic Field: light is an electromagnetic wave.' },
      { year: '1871', icon: '🌤️', era: 1, sec: 11, title: 'Why the sky is blue', text: 'Lord Rayleigh shows that tiny particles scatter blue light far more than red.' },
      { year: '1887', icon: '📡', era: 2, sec: 5, title: 'Hertz’s radio waves', text: 'Heinrich Hertz generates and detects electromagnetic waves with sparks, confirming Maxwell.' },
      { year: '1895', icon: '🩻', era: 2, sec: 5, title: 'X-rays', text: 'Wilhelm Röntgen discovers rays that pass through flesh but not bone.' }
    ]);
  };

  /* EM wave and spectrum */
  FIG['fig-cp-emwave'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var BANDS = [['Radio', 1e-1, 1e4, 'Radio and TV broadcasts, from kilometre-long waves to FM at about 3 m.'], ['Microwave', 1e-3, 1e-1, 'Wi-Fi (12.5 cm), mobile phones, radar and microwave ovens; the afterglow of the Big Bang.'], ['Infrared', 7.5e-7, 1e-3, 'Heat radiation: everything warm glows in infrared. Remote controls and thermal cameras use it.'], ['Visible', 3.8e-7, 7.5e-7, 'The narrow band our eyes evolved to see, where sunlight is brightest.'], ['Ultraviolet', 1e-8, 3.8e-7, 'Causes sunburn and makes vitamin D; mostly blocked by the ozone layer.'], ['X-ray', 1e-11, 1e-8, 'Passes through flesh but not bone; used in medicine and to study crystals.'], ['Gamma ray', 1e-15, 1e-11, 'From radioactive nuclei and the most violent events in the cosmos.']];
    var bi = 3, nm = 520, ph = 0, last = null;
    choices(container, BANDS.map(function (b) { return b[0]; }), 3, function (i) { bi = i; write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-em-l', label: 'Visible wavelength (nm)', min: 380, max: 750, step: 10, value: nm, onChange: function (x) { nm = x; write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lam() { var b = BANDS[bi]; return bi === 3 ? nm * 1e-9 : Math.sqrt(b[1] * b[2]); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'An electromagnetic wave with electric and magnetic fields at right angles, and its place in the electromagnetic spectrum'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 30, x1 = W - 30, cy = 95, wl = 120 * Math.pow(Math.max(380, Math.min(750, bi === 3 ? nm : [750, 700, 650, 0, 420, 400, 380][bi])) / 520, 1), col = bi === 3 ? wlRGB(nm) : BLUE;
      el('line', { x1: x0, y1: cy, x2: x1 + 10, y2: cy, stroke: c.muted }, svg);
      var e = [], b = [];
      for (var i = 0; i <= 200; i++) { var x = x0 + i / 200 * (x1 - x0), s = Math.sin(2 * Math.PI * (x - x0) / wl - ph); e.push(x.toFixed(1) + ',' + (cy - 55 * s).toFixed(1)); b.push((x - 22 * s).toFixed(1) + ',' + (cy + 22 * s).toFixed(1)); }
      el('polyline', { points: b.join(' '), fill: 'none', stroke: PURPLE, 'stroke-width': 2, 'stroke-opacity': 0.8 }, svg);
      el('polyline', { points: e.join(' '), fill: 'none', stroke: col, 'stroke-width': 3 }, svg);
      txt(svg, x0, 26, 'E (electric field)', { anchor: 'start', size: fs(10), weight: 700, fill: col === BLUE ? BLUE : c.ink2 });
      txt(svg, W > 520 ? x0 + 140 : x0, W > 520 ? 26 : 40, 'B (magnetic field)', { anchor: 'start', size: fs(10), weight: 700, fill: PURPLE });
      txt(svg, x1, 26, 'travels at c →', { anchor: 'end', size: fs(10), fill: c.muted });
      var g = el('g', { transform: 'translate(0,165)' }, svg);
      var F = frame(g, c, fs, { L: x0, R: x1, T: 0, B: 34, x0: 1e4, x1: 1e-15, y0: 0, y1: 1, logX: true, xt: [], yt: [], xl: '', yl: '' });
      BANDS.forEach(function (bd, k) {
        var xa = F.X(bd[2]), xb = F.X(bd[1]);
        if (k === 3) { var gr = el('linearGradient', { id: 'cp-vis-g', x1: '0', x2: '1' }, el('defs', {}, g)); [750, 650, 580, 520, 470, 420, 380].forEach(function (w, j) { el('stop', { offset: j / 6, 'stop-color': wlRGB(w) }, gr); }); }
        el('rect', { x: Math.min(xa, xb), y: 2, width: Math.max(4, Math.abs(xb - xa)), height: 30, fill: k === 3 ? 'url(#cp-vis-g)' : [AMBER, RED, RED, '', PURPLE, BLUE, TEAL][k], 'fill-opacity': k === 3 ? 1 : (k === bi ? 0.85 : 0.3) }, g);
        if (W > 520 && k !== 3) txt(g, (xa + xb) / 2, 17, bd[0], { size: fs(9), fill: c.ink });
      });
      var lx = F.X(lam());
      el('polygon', { points: lx + ',0 ' + (lx - 6) + ',-10 ' + (lx + 6) + ',-10', fill: c.ink }, g);
      txt(g, x0, 50, W > 520 ? '← longer wavelength, lower frequency' : '← longer waves', { anchor: 'start', size: fs(9), fill: c.muted });
      txt(g, x1, 50, W > 520 ? 'shorter wavelength, higher frequency →' : 'shorter waves →', { anchor: 'end', size: fs(9), fill: c.muted });
    }
    function write() {
      var b = BANDS[bi], l = lam(), f = 2.998e8 / l;
      out.innerHTML = '<strong>' + b[0] + '</strong>' + (bi === 3 ? ' at ' + nm + ' nm' : ', typical wavelength ' + sci(l, 2) + ' m') + ': frequency ' + sci(f, 2) + ' Hz. ' + b[3] +
        NOTE + 'Every electromagnetic wave is the same thing: electric and magnetic fields, at right angles to each other and to the direction of travel, regenerating each other as they go at 299 792 km/s. Only the wavelength differs. The drawn wave is not to scale except for comparing visible colours.</span>';
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ph += dt * 3; draw();
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Refraction and total internal reflection */
  FIG['fig-cp-refraction'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PAIRS = [['Air → water', 1.0, 1.33], ['Air → glass', 1.0, 1.5], ['Water → air', 1.33, 1.0], ['Glass → air', 1.5, 1.0], ['Glass → diamond', 1.5, 2.42]], pi = 3, ang = 35;
    choices(container, PAIRS.map(function (p) { return p[0]; }), pi, function (i) { pi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rf-a', label: 'Angle of incidence (degrees)', min: 0, max: 89, step: 1, value: ang, onChange: function (x) { ang = x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fres(n1, n2, ti, tt) { var ci = Math.cos(ti), ct = Math.cos(tt), rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), rp = (n1 * ct - n2 * ci) / (n1 * ct + n2 * ci); return (rs * rs + rp * rp) / 2; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'A light ray bending as it passes from one material into another, or totally reflected'), svg = A.svg, fs = A.fs, W = A.W;
      var p = PAIRS[pi], n1 = p[1], n2 = p[2], cx = W / 2, cy = 140, L = 130, ti = ang * Math.PI / 180, st = n1 / n2 * Math.sin(ti), tir = st > 1;
      el('rect', { x: 0, y: 0, width: W, height: cy, fill: n1 > 1 ? BLUE : c.surface, 'fill-opacity': n1 > 1 ? (n1 - 1) * 0.35 : 0 }, svg);
      el('rect', { x: 0, y: cy, width: W, height: 140, fill: BLUE, 'fill-opacity': (n2 - 1) * 0.35 }, svg);
      el('line', { x1: 0, y1: cy, x2: W, y2: cy, stroke: c.ink2 }, svg);
      el('line', { x1: cx, y1: cy - 125, x2: cx, y2: cy + 125, stroke: c.muted, 'stroke-dasharray': '4 4' }, svg);
      txt(svg, 12, 18, p[0].split(' → ')[0] + ' (n = ' + n1 + ')', { anchor: 'start', size: fs(11), fill: c.ink2 });
      txt(svg, 12, 268, p[0].split(' → ')[1] + ' (n = ' + n2 + ')', { anchor: 'start', size: fs(11), fill: c.ink2 });
      var sx = cx - L * Math.sin(ti), sy = cy - L * Math.cos(ti);
      el('line', { x1: sx, y1: sy, x2: cx, y2: cy, stroke: RED, 'stroke-width': 3 }, svg);
      var Rf = 1, tt = 0;
      if (!tir) { tt = Math.asin(st); Rf = fres(n1, n2, ti, tt); el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(tt), y2: cy + L * Math.cos(tt), stroke: RED, 'stroke-width': 3, 'stroke-opacity': Math.max(0.15, 1 - Rf) }, svg); }
      el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(ti), y2: cy - L * Math.cos(ti), stroke: RED, 'stroke-width': 3, 'stroke-opacity': Math.max(0.12, Rf) }, svg);
      var crit = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : null;
      out.innerHTML = (tir ? '<strong>Total internal reflection.</strong> Beyond the critical angle of ' + crit.toFixed(1) + '°, no light escapes: all of it reflects back.' :
        'Incident at <strong>' + ang + '°</strong>, the ray bends to <strong>' + (tt * 180 / Math.PI).toFixed(1) + '°</strong> (n₁ sin θ₁ = n₂ sin θ₂). About ' + Math.round(Rf * 100) + '% of the light reflects.' + (crit ? ' Critical angle: ' + crit.toFixed(1) + '°.' : '')) +
        NOTE + 'Light slows down in denser materials, by the factor n, and bends towards the normal (dashed line) on entering them. Going the other way it bends away, and past the critical angle it cannot get out at all: the trick that traps light inside optical fibres. The faintness of each ray shows how much light it carries.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Thin film colours */
  FIG['fig-cp-thinfilm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 300, n = 1.33;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-tf-t', label: 'Film thickness (nm)', min: 0, max: 1000, step: 10, value: t, onChange: function (x) { t = x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function g1(x, m, s1, s2) { var s = x < m ? s1 : s2; return Math.exp(-0.5 * Math.pow((x - m) / s, 2)); }
    function cmf(l) { return [1.056 * g1(l, 599.8, 37.9, 31.0) + 0.362 * g1(l, 442.0, 16.0, 26.7) - 0.065 * g1(l, 501.1, 20.4, 26.2), 0.821 * g1(l, 568.8, 46.9, 40.5) + 0.286 * g1(l, 530.9, 16.3, 31.1), 1.217 * g1(l, 437.0, 11.8, 36.0) + 0.681 * g1(l, 459.0, 26.0, 13.8)]; }
    var r = (1 - n) / (1 + n), r2 = r * r;
    function R(l, d) { var cd = Math.cos(4 * Math.PI * n * d / l); return 2 * r2 * (1 - cd) / (1 - 2 * r2 * cd + r2 * r2); }
    var YN = 0; for (var l = 380; l <= 750; l += 5) YN += cmf(l)[1];
    function colour(d) {
      var X = 0, Y = 0, Z = 0; for (var l = 380; l <= 750; l += 5) { var m = cmf(l), rr = R(l, d); X += m[0] * rr; Y += m[1] * rr; Z += m[2] * rr; }
      var k = 1 / YN / 0.1; X *= k; Y *= k; Z *= k;
      var rgb = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z];
      return 'rgb(' + rgb.map(function (v) { v = Math.max(0, Math.min(1, v)); v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.round(255 * v); }).join(',') + ')';
    }
    var STRIP = []; for (var d = 0; d <= 1000; d += 5) STRIP.push(colour(d));
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Colours reflected by a soap film of varying thickness, and the reflected spectrum for the chosen thickness'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 50, x1 = W - 14, sw = (x1 - x0) / STRIP.length;
      txt(svg, x0, 14, 'Colour reflected by a soap film (n = 1.33) in white light', { anchor: 'start', size: fs(10), fill: c.ink2 });
      el('rect', { x: x0 - 1, y: 21, width: x1 - x0 + 2, height: 40, fill: '#000' }, svg);
      STRIP.forEach(function (col, i) { el('rect', { x: x0 + i * sw, y: 22, width: sw + 0.6, height: 38, fill: col }, svg); });
      var tx = x0 + t / 1000 * (x1 - x0);
      el('polygon', { points: tx + ',64 ' + (tx - 6) + ',74 ' + (tx + 6) + ',74', fill: c.ink }, svg);
      (W > 520 ? [0, 250, 500, 750, 1000] : [0, 500, 1000]).forEach(function (v) { txt(svg, x0 + v / 1000 * (x1 - x0), 86, v + ' nm', { size: fs(9), fill: c.muted, anchor: v === 0 ? 'start' : (v === 1000 ? 'end' : 'middle') }); });
      var g = el('g', { transform: 'translate(0,100)' }, svg);
      var F = frame(g, c, fs, { L: x0, R: x1, T: 6, B: 136, x0: 380, x1: 750, y0: 0, y1: 0.16, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0, '0'], [0.05, '0.05'], [0.1, '0.1'], [0.15, '0.15']], xl: 'wavelength (nm)', yl: 'reflected' });
      for (var l = 380; l < 750; l += 5) { var rr = R(l + 2.5, t); el('rect', { x: F.X(l), y: F.Y(rr), width: F.X(l + 5) - F.X(l) + 0.5, height: F.Y(0) - F.Y(rr), fill: wlRGB(l + 2.5) }, g); }
      el('rect', { x: W - 64, y: 112, width: 48, height: 30, rx: 4, fill: '#000' }, svg); el('rect', { x: W - 62, y: 114, width: 44, height: 26, rx: 3, fill: colour(t) }, svg);
      out.innerHTML = 'At <strong>' + t + ' nm</strong> thick, light reflected from the front and back of the film travels an extra ' + Math.round(2 * n * t) + ' nm (2nt). Wavelengths for which the reflections arrive in step are reinforced; others cancel. The result is the colour in the box.' +
        NOTE + 'This is why soap bubbles, oil slicks and some beetles shimmer with colour. As a bubble’s film drains and thins, its colours shift until, below about 20 nm, it reflects almost nothing and looks black, just before it bursts. Above about 1000 nm the colours overlap and wash out to white.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Maxwell added to Ampère’s law a term showing that…', options: ['Charges attract', 'A changing electric field produces a magnetic field', 'Magnets have two poles', 'Light is a particle'], answer: 1, explanation: 'The displacement current, which makes electromagnetic waves possible.' },
      { question: 'Maxwell calculated the speed of electromagnetic waves from…', options: ['Watching light', 'Electrical and magnetic measurements in the laboratory', 'Astronomy', 'Sound'], answer: 1, explanation: 'c = 1/√(μ₀ε₀) matched the measured speed of light.' },
      { question: 'Rømer first showed that light has a finite speed by…', options: ['Flashing lanterns on hills', 'Timing the eclipses of Jupiter’s moon Io', 'Using lasers', 'Watching lightning'], answer: 1, explanation: 'Eclipses came late when Jupiter was far away.' },
      { question: 'Radio waves, light and X-rays differ only in…', options: ['Speed in a vacuum', 'Wavelength (and frequency)', 'Charge', 'Mass'], answer: 1, explanation: 'All are electromagnetic waves.' },
      { question: 'Light passing from air into glass…', options: ['Speeds up and bends away from the normal', 'Slows down and bends towards the normal', 'Is unaffected', 'Stops'], answer: 1, explanation: 'Snell’s law, n₁ sin θ₁ = n₂ sin θ₂.' },
      { question: 'Total internal reflection can happen when light goes…', options: ['From air into water', 'From glass into air, beyond the critical angle', 'Through a vacuum', 'Into a mirror'], answer: 1, explanation: 'It traps light in optical fibres.' },
      { question: 'Young’s double-slit experiment showed that light…', options: ['Is made of particles only', 'Behaves as a wave and interferes', 'Has no speed', 'Is magnetic'], answer: 1, explanation: 'Bright and dark fringes.' },
      { question: 'Soap bubbles are coloured because of…', options: ['Dyes in the soap', 'Interference between reflections from the two surfaces of the film', 'Refraction alone', 'Fluorescence'], answer: 1, explanation: 'Thin-film interference.' },
      { question: 'The sky is blue mainly because…', options: ['It reflects the sea', 'Air molecules scatter blue light much more than red', 'Oxygen is blue', 'Space is blue'], answer: 1, explanation: 'Rayleigh scattering goes as 1/λ⁴.' },
      { question: 'Hertz confirmed Maxwell’s theory in 1887 by…', options: ['Splitting light with a prism', 'Making and detecting radio waves with sparks', 'Measuring X-rays', 'Discovering the electron'], answer: 1, explanation: 'Radio waves behaved exactly like light.' }
    ]);
  };

})();
