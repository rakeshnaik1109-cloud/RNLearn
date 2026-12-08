/* ==========================================================================
   RNLearn — Energy and Work (The Clockwork and the Field, Part 3)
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

  var CP_PART = 3;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-cp3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Living force', color: AMBER },
      { name: 'Work and power', color: BLUE },
      { name: 'Conservation of energy', color: GREEN }
    ], [
      { year: '1686', icon: '✒️', era: 0, sec: 4, title: 'Leibniz’s vis viva', text: 'Gottfried Leibniz argues that the true measure of a body’s motion is mass times speed squared, its “living force”, not Descartes’s mass times speed.' },
      { year: '1722', icon: '🟤', era: 0, sec: 4, title: 'Balls in clay', text: 'Willem ’s Gravesande drops brass balls into soft clay: a ball moving twice as fast makes a dent four times as deep.' },
      { year: '1740', icon: '📚', era: 0, sec: 4, title: 'Du Châtelet', text: 'Émilie du Châtelet’s Institutions de physique champions vis viva, drawing on ’s Gravesande’s experiments.' },
      { year: '1782', icon: '🐎', era: 1, sec: 6, title: 'Horsepower', text: 'James Watt defines the horsepower, 33 000 foot-pounds per minute, to sell his steam engines to mine owners.' },
      { year: '1798', icon: '💥', era: 2, sec: 5, title: 'Boring cannon', text: 'Count Rumford notices that boring cannon barrels produces seemingly endless heat, evidence that heat is a form of motion, not a substance.' },
      { year: '1807', icon: '🔤', era: 0, sec: 4, title: '“Energy”', text: 'Thomas Young uses the word energy for mass times velocity squared in his lectures.' },
      { year: '1829', icon: '⚙️', era: 1, sec: 3, title: 'Work defined', text: 'Gaspard-Gustave Coriolis names force times distance “work” and puts the half in kinetic energy, ½mv².' },
      { year: '1842', icon: '🩺', era: 2, sec: 5, title: 'Mayer', text: 'The ship’s doctor Julius Robert Mayer proposes that heat and work are interchangeable and estimates the conversion factor.' },
      { year: '1845–50', icon: '🌊', era: 2, sec: 5, title: 'Joule’s paddle wheel', text: 'James Prescott Joule measures how much falling weights warm water when they turn a paddle: the mechanical equivalent of heat.' },
      { year: '1847', icon: '📜', era: 2, sec: 5, title: 'Helmholtz', text: 'Hermann von Helmholtz sets out conservation of energy as a general principle covering mechanics, heat, electricity and life.' },
      { year: '1853', icon: '🔋', era: 0, sec: 4, title: '“Potential energy”', text: 'William Rankine introduces the term potential energy.' },
      { year: '1998', icon: '🌌', era: 2, sec: 9, title: 'Dark energy', text: 'Distant supernovae reveal that the expansion of the universe is accelerating, driven by an unknown dark energy.' }
    ]);
  };

  /* Roller coaster */
  FIG['fig-cp-coaster'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h0 = 30, mu = 0, Lx = 200, N = 800, xs = [], ys = [], ss = [], s = 0, v = 2, heat = 0, E0 = 0, last = null, stopT = 0, cv;
    function yf(x) { var u = x / Lx; return h0 * Math.exp(-Math.pow(u / 0.14, 2)) + 22 * Math.exp(-Math.pow((u - 0.48) / 0.09, 2)) + 12 * Math.exp(-Math.pow((u - 0.8) / 0.07, 2)) + 2 + 40 * Math.max(0, u - 0.95) * Math.max(0, u - 0.95) * 400; }
    function build() { xs = []; ys = []; ss = [0]; for (var i = 0; i <= N; i++) { var x = Lx * i / N; xs.push(x); ys.push(yf(x)); if (i) ss.push(ss[i - 1] + Math.hypot(x - xs[i - 1], ys[i] - ys[i - 1])); } }
    function reset() { build(); s = 0.5; v = 2; heat = 0; stopT = 0; E0 = G * at(s).y + 0.5 * v * v; }
    function at(sv) { var lo = 0, hi = N; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (ss[m] < sv) lo = m; else hi = m; } var f = (sv - ss[lo]) / (ss[hi] - ss[lo] || 1); return { x: xs[lo] + f * (xs[hi] - xs[lo]), y: ys[lo] + f * (ys[hi] - ys[lo]), sin: (ys[hi] - ys[lo]) / (ss[hi] - ss[lo] || 1), cos: (xs[hi] - xs[lo]) / (ss[hi] - ss[lo] || 1) }; }
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-rc-h', label: 'Height of the first hill (m)', min: 15, max: 40, step: 1, value: h0, onChange: function (x) { h0 = x; reset(); } });
    FIG.slider(ctr, { id: 'cp-rc-f', label: 'Friction and air drag', min: 0, max: 0.05, step: 0.005, value: mu, onChange: function (x) { mu = x; reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 240, 'A roller coaster car on a track with bars showing kinetic energy, potential energy and heat'); }
    function step(dt) {
      var n = 20, h = dt / n;
      for (var k = 0; k < n; k++) {
        var p = at(s), a = -G * p.sin;
        if (Math.abs(v) < 0.05 && Math.abs(G * p.sin) <= mu * G * p.cos * 1.5 && mu > 0) { v = 0; stopT += h; continue; }
        a -= mu * G * p.cos * (v >= 0 ? 1 : -1);
        var ds = v * h; v += a * h; s += ds; heat += mu * G * p.cos * Math.abs(ds);
        if (s < 0.2) { s = 0.2; v = Math.abs(v) * 0.0; }
        if (s > ss[N] - 0.5) { s = ss[N] - 0.5; v = -Math.abs(v); }
      }
      var p2 = at(s), ke = 0.5 * v * v, pe = G * p2.y; if (mu === 0) heat = Math.max(0, E0 - ke - pe);
    }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, pw = W > 520 ? W - 150 : W - 20, top = 14, bot = H - 20, ymax = 46;
      function X(x) { return 10 + x / Lx * (pw - 10); } function Y(y) { return bot - y / ymax * (bot - top); }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = c.raised; ctx.beginPath(); ctx.moveTo(X(0), bot); for (var i = 0; i <= N; i += 4) ctx.lineTo(X(xs[i]), Y(ys[i])); ctx.lineTo(X(Lx), bot); ctx.fill();
      ctx.strokeStyle = c.ink2; ctx.lineWidth = 3; ctx.beginPath(); for (var j = 0; j <= N; j += 2) { if (j) ctx.lineTo(X(xs[j]), Y(ys[j])); else ctx.moveTo(X(xs[j]), Y(ys[j])); } ctx.stroke();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = AMBER; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(0), Y(E0 / G)); ctx.lineTo(X(Lx), Y(E0 / G)); ctx.stroke(); ctx.setLineDash([]);
      var p = at(s); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y) - 7, 7, 0, 7); ctx.fill();
      var ke = 0.5 * v * v, pe = G * p.y, bars = [['KE', ke, BLUE], ['PE', pe, GREEN], ['heat', heat, RED]];
      var bx = W > 520 ? pw + 20 : null;
      if (bx) {
        bars.forEach(function (b, k) { var hh = Math.max(0, b[1]) / (E0 * 1.05) * (bot - top); ctx.fillStyle = b[2]; ctx.fillRect(bx + k * 40, bot - hh, 28, hh); ctx.fillStyle = c.ink2; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center'; ctx.fillText(b[0], bx + k * 40 + 14, bot + 14); });
        ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(bx - 6, Y(0) - (bot - top) / 1.05); ctx.lineTo(bx + 116, Y(0) - (bot - top) / 1.05); ctx.stroke();
      }
      return { ke: ke, pe: pe, y: p.y };
    }
    function write(r) {
      out.innerHTML = 'Height <strong>' + r.y.toFixed(1) + ' m</strong>, speed <strong>' + Math.abs(v).toFixed(1) + ' m/s</strong> (' + Math.round(Math.abs(v) * 3.6) + ' km/h). Per kilogram: kinetic ' + Math.round(r.ke) + ' J, potential ' + Math.round(r.pe) + ' J, heat ' + Math.round(heat) + ' J, total ' + Math.round(r.ke + r.pe + heat) + ' J.' +
        NOTE + 'Energy flows between potential (height) and kinetic (speed), and the total stays fixed: without friction the car can never rise above the dashed line set by its starting energy, so a first hill lower than the second traps it. With friction, energy steadily turns into heat and each swing is lower, but the total is still conserved.</span>';
    }
    reset(); mk();
    var lw = 0;
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000) * 1.5; last = ts;
      step(dt); var r = draw();
      if (stopT > 3) reset();
      if (ts - lw > 250) { write(r); lw = ts; }
    });
    write(draw());
    onResize(function () { mk(); draw(); });
    onTheme(function () { draw(); });
  };

  /* Block and tackle */
  FIG['fig-cp-pulley'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS = [1, 2, 3, 4, 6], n = 2, m = 100, lift = 0, target = 0, last = null;
    choices(container, NS.map(function (k) { return k + (k === 1 ? ' rope' : ' ropes'); }), 1, function (i) { n = NS[i]; lift = 0; target = 0; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-pl-m', label: 'Load (kg)', min: 10, max: 200, step: 5, value: m, onChange: function (x) { m = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Lift the load 1 m', onClick: function () { lift = 0; target = 1; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'A block and tackle lifting a load, with the effort force and rope pulled'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = Math.min(W / 2, 220), top = 24, sc = 90, ly = 180 - lift * sc, bw = 30 + n * 10;
      el('rect', { x: cx - bw / 2 - 20, y: 6, width: bw + 40, height: 10, fill: c.ink2 }, svg);
      el('rect', { x: cx - bw / 2, y: top, width: bw, height: 20, rx: 6, fill: c.raised, stroke: c.ink2 }, svg);
      el('rect', { x: cx - bw / 2, y: ly - 20, width: bw, height: 20, rx: 6, fill: c.raised, stroke: c.ink2 }, svg);
      el('rect', { x: cx - 32, y: ly + 6, width: 64, height: 40, rx: 4, fill: AMBER, 'fill-opacity': 0.85 }, svg);
      txt(svg, cx, ly + 31, m + ' kg', { size: fs(11), weight: 700, fill: '#fff' });
      el('line', { x1: cx, y1: ly, x2: cx, y2: ly + 6, stroke: c.ink2, 'stroke-width': 2 }, svg);
      for (var k = 0; k < n; k++) { var x = cx - bw / 2 + 10 + k * (bw - 20) / Math.max(1, n - 1); if (n === 1) x = cx; el('line', { x1: x, y1: top + 20, x2: x, y2: n === 1 ? ly + 6 : ly - 20, stroke: BLUE, 'stroke-width': 2 }, svg); }
      var hx = cx - bw / 2 - 40, hy = 120 + lift * n * sc * 0.25;
      el('line', { x1: cx - bw / 2 + 4, y1: top + 10, x2: hx, y2: top + 10, stroke: BLUE, 'stroke-width': 2 }, svg);
      el('line', { x1: hx, y1: top + 10, x2: hx, y2: Math.min(250, hy), stroke: BLUE, 'stroke-width': 2 }, svg);
      var F = m * G / n;
      el('polygon', { points: (hx - 6) + ',' + Math.min(250, hy) + ' ' + (hx + 6) + ',' + Math.min(250, hy) + ' ' + hx + ',' + (Math.min(250, hy) + 12), fill: RED }, svg);
      txt(svg, hx - 10, Math.min(236, hy) + 10, 'pull ' + Math.round(F) + ' N', { anchor: 'end', size: fs(11), weight: 700, fill: RED });
      if (W > 460) {
        var tx = cx + bw / 2 + 50;
        [['Load weight', Math.round(m * G) + ' N'], ['Supporting ropes', String(n)], ['Pull needed', Math.round(F) + ' N'], ['Rope pulled per metre lifted', n + ' m'], ['Work done', Math.round(m * G) + ' J per metre']].forEach(function (r, i) {
          txt(svg, tx, 60 + i * 26, r[0] + ':', { anchor: 'start', size: fs(11), fill: c.muted }); txt(svg, tx + 190, 60 + i * 26, r[1], { anchor: 'start', size: fs(11), weight: 700, fill: c.ink });
        });
      }
      out.innerHTML = 'With <strong>' + n + '</strong> rope' + (n > 1 ? 's' : '') + ' holding the lower block, lifting ' + m + ' kg takes a pull of only <strong>' + Math.round(F) + ' N</strong> (the weight of ' + (m / n).toFixed(1) + ' kg), but you must pull <strong>' + n + ' m</strong> of rope for every metre the load rises. Work = force × distance = ' + Math.round(F) + ' N × ' + n + ' m = <strong>' + Math.round(F * n) + ' J</strong>, the same as lifting the load directly.' +
        NOTE + 'Machines trade force for distance; they never reduce the work. Real pulleys have friction, so you put in a little more work than you get out.</span>';
    }
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (lift < target) { lift = Math.min(target, lift + dt * 0.4); draw(); }
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Energy scale */
  FIG['fig-cp-energyscale'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var E = [
      ['A photon of green light', 3.7e-19, 'A single quantum of visible light carries about 2.3 electronvolts.'],
      ['Lifting an apple 1 m', 1, 'About one joule: a 100 g apple raised one metre, mgh = 0.1 × 9.81 × 1.'],
      ['A fast baseball pitch', 116, '145 g at 40 m/s: ½mv² ≈ 116 J.'],
      ['An AA battery', 9e3, 'About 2.5 watt-hours of chemical energy.'],
      ['A car at motorway speed', 7.2e5, '1500 kg at 31 m/s (110 km/h): ½mv² ≈ 0.72 MJ, all of which the brakes must turn into heat to stop.'],
      ['A chocolate bar', 1.05e6, '250 food calories (kilocalories), about 1 MJ: enough, in principle, to lift a 70 kg person 1.5 km.'],
      ['A day’s food', 8.4e6, '2000 kcal, about 8.4 MJ, roughly the output of a 100 W light bulb running all day.'],
      ['A litre of petrol', 3.4e7, 'About 34 MJ of chemical energy, four times a day’s food.'],
      ['A lightning bolt', 1e9, 'Of order a billion joules, released in a fraction of a second.'],
      ['A tonne of TNT', 4.184e9, 'Defined as 4.184 gigajoules; the unit used for explosions.'],
      ['World energy use in a year', 6.2e20, 'About 620 exajoules of primary energy in 2023.'],
      ['The Sun’s output in one second', 3.8e26, '3.8 × 10²⁶ joules every second, from fusing about 600 million tonnes of hydrogen.']
    ], sel = 5;
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), rh = 22, A = newSVG(svgWrap, container, E.length * rh + 44, 'Energies of everyday and cosmic events on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var lab = W > 560 ? 190 : 0, F = frame(svg, c, fs, { L: lab + 10, R: W - 14, T: 6, B: E.length * rh + 12, x0: 1e-20, x1: 1e28, y0: 0, y1: 1, logX: true, xt: logTicks(-20, 28, 8), yt: [], xl: 'energy (joules)', yl: '' });
      E.forEach(function (e, i) {
        var y = 10 + i * rh, g = el('g', { tabindex: 0, role: 'button', 'aria-label': e[0], style: 'cursor:pointer' }, svg);
        el('rect', { x: F.X(1e-20), y: y, width: Math.max(2, F.X(e[1]) - F.X(1e-20)), height: rh - 6, rx: 3, fill: i === sel ? AMBER : BLUE, 'fill-opacity': i === sel ? 0.9 : 0.35 }, g);
        if (lab) txt(g, lab, y + rh / 2, e[0], { anchor: 'end', size: fs(10), fill: i === sel ? c.ink : c.ink2, weight: i === sel ? 700 : 400 });
        else txt(g, F.X(1e-20) + 4, y + rh / 2, e[0], { anchor: 'start', size: fs(9), fill: c.ink });
        keyClick(g, function () { sel = i; draw(); });
      });
      var e = E[sel];
      out.innerHTML = '<strong>' + e[0] + ':</strong> about ' + sci(e[1], 2) + ' J. ' + e[2] + NOTE + 'Tap a bar. Each step along the axis is a factor of 10⁸. Energy takes many forms, but all are measured in the same unit, the joule, and can be converted into one another.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-cp3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Work is done on an object when…', options: ['A force moves it along the direction of the force', 'It is held still', 'It is heavy', 'It is hot'], answer: 0, explanation: 'W = F d cos θ.' },
      { question: 'Doubling a car’s speed multiplies its kinetic energy by…', options: ['2', '4', '8', '√2'], answer: 1, explanation: 'KE = ½mv²; braking distances grow fourfold too.' },
      { question: 'A ball dropped from 20 m reaches the ground at…', options: ['About 20 m/s, whatever its mass', 'A speed proportional to its mass', '9.8 m/s', '200 m/s'], answer: 0, explanation: 'v = √(2gh) ≈ 19.8 m/s.' },
      { question: 'Without friction, a roller coaster car can never…', options: ['Go faster than 10 m/s', 'Rise above the height it started from (at rest)', 'Go down', 'Stop'], answer: 1, explanation: 'Its total energy is fixed.' },
      { question: 'When friction slows a sliding box, its kinetic energy…', options: ['Disappears', 'Turns mainly into heat', 'Becomes potential energy', 'Increases'], answer: 1, explanation: 'Energy is conserved; it changes form.' },
      { question: 'Joule’s experiments showed that…', options: ['Heat is a fluid', 'A fixed amount of work always produces the same amount of heat', 'Water cannot be heated', 'Energy is created by paddles'], answer: 1, explanation: 'About 4.2 joules per calorie.' },
      { question: 'A pulley system with four supporting ropes lets you lift a load with…', options: ['Four times the force', 'A quarter of the force, pulling four times as far', 'No work', 'Half the work'], answer: 1, explanation: 'Work in = work out.' },
      { question: 'Power is…', options: ['Force', 'Energy transferred per unit time', 'Energy', 'Mass times speed'], answer: 1, explanation: 'Measured in watts, joules per second.' },
      { question: 'One horsepower is about…', options: ['75 W', '746 W', '7.46 kW', '1 MW'], answer: 1, explanation: 'Watt’s unit, chosen to sell engines.' },
      { question: 'A perpetual motion machine that produces work for ever is impossible because…', options: ['Materials wear out', 'Energy is conserved', 'Nobody has tried', 'It is too expensive'], answer: 1, explanation: 'You cannot get out more energy than you put in.' }
    ]);
  };

})();
