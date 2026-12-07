/* ==========================================================================
   RNLearn — The Ideal Gas from Scratch (Counting the Ways, Part 4)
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
  var SM_PARTS = [
    ['Why Statistics?', 'Micro and macro states, why averages over many atoms become certain, kinetic theory and the idea of equilibrium.', 'Atoms'],
    ['Counting Microstates', 'Multiplicity, Boltzmann’s S = k ln W, two solids sharing energy, and why heat flows one way.', 'Entropy'],
    ['Temperature and the Boltzmann Distribution', 'Temperature from entropy, the Boltzmann factor, the partition function, two-level systems and negative temperature.', 'Boltzmann'],
    ['The Ideal Gas from Scratch', 'Maxwell’s speed distribution, pressure from collisions, equipartition and its failure, and real gases.', 'Gas'],
    ['Free Energy and Equilibrium', 'Free energy, chemical potential, the law of mass action, binding curves, melting and boiling.', 'Free energy'],
    ['Fluctuations, Random Walks and Noise', 'Diffusion, Einstein and Brownian motion, Johnson–Nyquist noise and the fluctuation–dissipation theorem.', 'Noise'],
    ['Quantum Statistics', 'Identical particles, bosons and fermions, Planck’s black-body law, solids and electrons in metals.', 'Quantum'],
    ['Phase Transitions and the Ising Model', 'Magnets, mean-field theory, Monte Carlo simulation, critical points and universality.', 'Ising'],
    ['Entropy as Information', 'Gibbs and Shannon entropy, maximum entropy, Maxwell’s demon and links to machine learning.', 'Information'],
    ['Beyond Equilibrium', 'Onsager’s relations, Turing patterns, fluctuation theorems, molecular motors and life far from equilibrium.', 'Beyond']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SM_PART, sel = CUR, N = SM_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 1 ? 0 : i < 5 ? 1 : i < 8 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SM_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SM_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + SM_PARTS[sel - 1][0] + '.</strong> ' + SM_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: the statistical idea (Part 1). Green: the classical toolkit (2–5). Amber: fluctuations, quantum particles and phase transitions (6–8). Teal: information and life away from equilibrium (9–10).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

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

  var SM_PART = 4;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Kinetic theory', color: BLUE },
      { name: 'Real gases', color: AMBER },
      { name: 'The equipartition puzzle', color: RED }
    ], [
      { year: '1857', icon: '💨', era: 0, sec: 3, title: 'Heat as motion', text: 'Rudolf Clausius publishes “On the kind of motion we call heat”, estimating molecular speeds of hundreds of metres per second.' },
      { year: '1860', icon: '📊', era: 0, sec: 3, title: 'Maxwell’s distribution', text: 'James Clerk Maxwell derives the spread of molecular speeds in a gas, the first statistical law in physics.' },
      { year: '1869', icon: '🧪', era: 1, sec: 7, title: 'The critical point', text: 'Thomas Andrews finds that above 31 °C carbon dioxide cannot be liquefied however hard it is squeezed.' },
      { year: '1872', icon: '🎱', era: 0, sec: 4, title: 'Collisions lead to Maxwell', text: 'Ludwig Boltzmann shows that collisions drive any gas towards Maxwell’s distribution.' },
      { year: '1873', icon: '🫧', era: 1, sec: 7, title: 'Van der Waals', text: 'Johannes Diderik van der Waals’s thesis explains liquids, gases and the critical point with two corrections to the ideal gas law.' },
      { year: '1875', icon: '❓', era: 2, sec: 6, title: 'Maxwell’s difficulty', text: 'Maxwell calls the measured heat capacities of gases “the greatest difficulty yet encountered by the molecular theory”.' },
      { year: '1900', icon: '☁️', era: 2, sec: 6, title: 'Kelvin’s two clouds', text: 'Lord Kelvin names equipartition as one of two clouds over nineteenth-century physics. Both clouds led to new physics.' },
      { year: '1912', icon: '🥶', era: 2, sec: 6, title: 'Hydrogen stops rotating', text: 'Arnold Eucken measures the heat capacity of hydrogen falling to that of a monatomic gas at low temperature: rotation freezes out.' },
      { year: '1920', icon: '🎯', era: 0, sec: 3, title: 'Stern measures speeds', text: 'Otto Stern measures the speeds of silver atoms in a beam directly, using a rotating apparatus.' },
      { year: '1955', icon: '✅', era: 0, sec: 3, title: 'A precise test', text: 'Robert Miller and Polykarp Kusch confirm Maxwell’s distribution precisely, using a rotating cylinder with helical slots as a velocity selector.' }
    ]);
  };

  /* erf, Abramowitz and Stegun 7.1.26 */
  function erf(x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  /* Maxwell speed distribution */
  FIG['fig-sm-maxwell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GAS = [['Helium', 4.0026], ['Nitrogen', 28.014], ['Oxygen', 31.998], ['Carbon dioxide', 44.01], ['Xenon', 131.29]];
    var gi = 1, T = 300, vs = 1000;
    choices(container, GAS.map(function (g) { return g[0]; }), gi, function (i) { gi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-mx-t', label: 'Temperature (K)', min: 100, max: 1500, step: 10, value: T, onChange: function (v) { T = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-mx-v', label: 'Threshold speed v* (m/s)', min: 100, max: 12000, step: 100, value: vs, onChange: function (v) { vs = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function vp(M, TT) { return Math.sqrt(2 * KB * TT / (M * AMU)); }
    function f(v, a) { return 4 / Math.sqrt(Math.PI) * v * v / (a * a * a) * Math.exp(-v * v / (a * a)); }
    function above(x) { return 1 - erf(x) + 2 / Math.sqrt(Math.PI) * x * Math.exp(-x * x); }
    function draw() {
      var c = C(), M = GAS[gi][1], a = vp(M, T), A = newSVG(svgWrap, container, 260, 'Maxwell distribution of molecular speeds'), svg = A.svg, fs = A.fs, W = A.W;
      var xmax = Math.ceil(3.4 * vp(M, 1500) / 500) * 500, ymax = f(vp(M, 100), vp(M, 100)) * 1.08;
      var step = xmax <= 2000 ? 250 : xmax <= 5000 ? 1000 : 2000;
      var F = frame(svg, c, fs, { L: 18, R: W - 12, T: 12, B: 206, x0: 0, x1: xmax, y0: 0, y1: ymax, xt: ticks(0, xmax, step, function (v) { return String(v); }), yt: [], xl: 'speed (m/s)', yl: '' });
      var pts = [], tail = [[F.X(Math.min(vs, xmax)), F.Y(0)]];
      for (var i = 0; i <= 300; i++) { var v = i * xmax / 300; pts.push([F.X(v), F.Y(f(v, a))]); if (v >= vs) tail.push([F.X(v), F.Y(f(v, a))]); }
      tail.push([F.X(xmax), F.Y(0)]);
      if (vs < xmax) el('polygon', { points: tail.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, opacity: 0.25 }, svg);
      line(svg, pts, BLUE, 2.4);
      var vm = a * 2 / Math.sqrt(Math.PI), vr = a * Math.sqrt(1.5);
      [[a, 'most probable', GREEN], [vm, 'mean', PURPLE], [vr, 'rms', AMBER]].forEach(function (s, k) {
        if (s[0] > xmax) return;
        el('line', { x1: F.X(s[0]), y1: F.Y(f(s[0], a)), x2: F.X(s[0]), y2: 206, stroke: s[2], 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
        txt(svg, W - 16, 26 + k * 14, s[1], { anchor: 'end', size: fs(9.5), fill: s[2], weight: 700 });
      });
      if (vs <= xmax) { el('line', { x1: F.X(vs), y1: 12, x2: F.X(vs), y2: 206, stroke: RED, 'stroke-width': 1.5 }, svg); txt(svg, F.X(vs) + 4, 24, 'v*', { anchor: 'start', size: fs(10), fill: RED, weight: 700 }); }
      var fr = above(vs / a), frs = fr > 1e-3 ? (fr * 100).toPrecision(3) + ' %' : fr > 1e-300 ? sci(fr, 2) : 'essentially none';
      out.innerHTML = GAS[gi][0] + ' at ' + T + ' K: most probable speed <strong>' + Math.round(a) + ' m/s</strong>, mean <strong>' + Math.round(vm) + ' m/s</strong>, root-mean-square <strong>' + Math.round(vr) + ' m/s</strong>. Fraction of molecules faster than ' + vs + ' m/s: <strong>' + frs + '</strong>.' +
        NOTE + 'Doubling the temperature widens the curve by √2; quadrupling the mass narrows it by half. The shaded tail is small but never zero, which is why liquids evaporate and light gases leak from planets.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Hard disks relaxing to the two-dimensional Maxwell distribution */
  FIG['fig-sm-disks'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 100, R = 0.014, v0 = 0.35, P = [], hist = [], HB = 30, VMAX = 3, frames = [], FR = 60, t = 0, coll = 0;
    var wrap = div('', container), cv;
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Restart: every disc at the same speed', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 290, 'Discs colliding in a box, with a histogram of their speeds compared with the Maxwell distribution'); }
    function reset() {
      P = []; var g = Math.ceil(Math.sqrt(N)), k = 0;
      for (var i = 0; i < g && k < N; i++) for (var j = 0; j < g && k < N; j++, k++) {
        var th = Math.random() * 2 * Math.PI;
        P.push({ x: (i + 0.5) / g, y: (j + 0.5) / g, vx: v0 * Math.cos(th), vy: v0 * Math.sin(th) });
      }
      frames = []; t = 0; coll = 0;
    }
    function step(dt) {
      var i, j, p, q;
      for (i = 0; i < N; i++) {
        p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); } else if (p.x > 1 - R) { p.x = 1 - R; p.vx = -Math.abs(p.vx); }
        if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy); } else if (p.y > 1 - R) { p.y = 1 - R; p.vy = -Math.abs(p.vy); }
      }
      for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
        p = P[i]; q = P[j];
        var dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 4 * R * R && d2 > 0) {
          var dvx = q.vx - p.vx, dvy = q.vy - p.vy, dot = dvx * dx + dvy * dy;
          if (dot < 0) { var s = dot / d2; p.vx += s * dx; p.vy += s * dy; q.vx -= s * dx; q.vy -= s * dy; coll++; }
        }
      }
      t += dt;
    }
    function sample() {
      var h = []; for (var b = 0; b < HB; b++) h.push(0);
      P.forEach(function (p) { var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy) / v0, b = Math.floor(v / VMAX * HB); if (b < HB) h[b]++; });
      frames.push(h); if (frames.length > FR) frames.shift();
    }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.clearRect(0, 0, W, H);
      var side = Math.min(H - 20, W * 0.46), bx = 8, by = 10;
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, side, side);
      P.forEach(function (p) {
        var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy) / v0;
        ctx.fillStyle = v < 0.6 ? BLUE : v < 1.4 ? PURPLE : RED;
        ctx.beginPath(); ctx.arc(bx + p.x * side, by + p.y * side, Math.max(2, R * side), 0, 2 * Math.PI); ctx.fill();
      });
      var hx = bx + side + 28, hw = W - hx - 10, hy = by, hh = side - 22;
      var agg = []; for (var b = 0; b < HB; b++) agg.push(0);
      frames.forEach(function (h) { h.forEach(function (n, b) { agg[b] += n; }); });
      var tot = frames.length * N || 1, bw = VMAX / HB, ymax = 1.0;
      var dens = agg.map(function (n) { return n / tot / bw; });
      var mx = Math.max.apply(null, dens.concat([0.9])); ymax = mx * 1.1;
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy + hh); ctx.lineTo(hx + hw, hy + hh); ctx.stroke();
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.45;
      dens.forEach(function (d, b) { var x = hx + b / HB * hw, h = d / ymax * hh; ctx.fillRect(x + 0.5, hy + hh - h, hw / HB - 1, h); });
      ctx.globalAlpha = 1; ctx.strokeStyle = AMBER; ctx.lineWidth = 2.2; ctx.beginPath();
      for (var i = 0; i <= 120; i++) { var u = i / 120 * VMAX, fy = 2 * u * Math.exp(-u * u), X = hx + u / VMAX * hw, Y = hy + hh - fy / ymax * hh; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
      ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
      for (var k = 0; k <= VMAX; k++) ctx.fillText(String(k), hx + k / VMAX * hw, hy + hh + 14);
      ctx.fillText('speed ÷ starting speed', hx + hw / 2, hy + hh + 28);
      ctx.textAlign = 'right'; ctx.fillStyle = AMBER; ctx.fillText('Maxwell (2D)', hx + hw - 2, hy + 12);
      ctx.fillStyle = BLUE; ctx.fillText('simulation', hx + hw - 2, hy + 26);
      out.innerHTML = 'Collisions so far: <strong>' + coll.toLocaleString('en-GB') + '</strong> (about ' + Math.round(2 * coll / N) + ' per disc). The energy is the same as at the start, but it is no longer shared equally.' +
        NOTE + 'Every disc starts at the same speed, so the histogram begins as a single spike. After a few collisions per disc it settles onto Maxwell’s curve (in two dimensions, 2u e<sup>−u²</sup>) and stays there. Blue discs are slow, red ones fast.</span>';
    }
    mk(); reset(); sample(); draw();
    FIG.animate(figEl, function () {
      for (var s = 0; s < 10; s++) step(0.004);
      sample();
      draw();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Heat capacity of diatomic gases */
  FIG['fig-sm-cv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GAS = [['Hydrogen H₂', 85.3, 6332, BLUE], ['Nitrogen N₂', 2.88, 3374, AMBER]];
    var lt = 2.48;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-cv-t', label: 'Temperature (log₁₀ K)', min: 1, max: 4, step: 0.01, value: lt, onChange: function (v) { lt = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function crot(T, th) {
      var Jm = Math.ceil(8 * Math.sqrt(T / th)) + 12, Z = 0, e1 = 0, e2 = 0;
      for (var J = 0; J <= Jm; J++) { var e = J * (J + 1) * th, w = (2 * J + 1) * Math.exp(-e / T); Z += w; e1 += e * w; e2 += e * e * w; }
      e1 /= Z; e2 /= Z; return (e2 - e1 * e1) / (T * T);
    }
    function cvib(T, th) { var x = th / T; if (x > 500) return 0; var e = Math.exp(-x); return x * x * e / ((1 - e) * (1 - e)); }
    function cv(T, g) { return 1.5 + crot(T, g[1]) + cvib(T, g[2]); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Heat capacity of hydrogen and nitrogen against temperature on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 214, x0: 10, x1: 10000, y0: 1, y1: 4, logX: true, xt: [[10, '10 K'], [100, '100 K'], [1000, '1,000 K'], [10000, '10,000 K']], yt: [[1.5, '3/2'], [2.5, '5/2'], [3.5, '7/2']], xl: 'temperature (logarithmic scale)', yl: 'C_V / R per mole' });
      GAS.forEach(function (g) {
        var pts = []; for (var i = 0; i <= 300; i++) { var T = Math.pow(10, 1 + 3 * i / 300); pts.push([F.X(T), F.Y(cv(T, g))]); }
        line(svg, pts, g[3], 2.4);
      });
      var T = Math.pow(10, lt);
      el('line', { x1: F.X(T), y1: 12, x2: F.X(T), y2: 214, stroke: c.faint, 'stroke-width': 1.5 }, svg);
      GAS.forEach(function (g, k) { el('circle', { cx: F.X(T), cy: F.Y(cv(T, g)), r: 5, fill: g[3] }, svg); txt(svg, F.X(10) + 8, 26 + k * 14, g[0], { anchor: 'start', size: fs(10), fill: g[3], weight: 700 }); });
      txt(svg, F.X(10000) - 4, F.Y(1.5) - 5, 'moving only', { anchor: 'end', size: fs(9.5), fill: c.muted });
      txt(svg, F.X(10000) - 4, F.Y(2.5) - 5, '+ rotating', { anchor: 'end', size: fs(9.5), fill: c.muted });
      txt(svg, F.X(10000) - 4, F.Y(3.5) + 13, '+ vibrating', { anchor: 'end', size: fs(9.5), fill: c.muted });
      function desc(g) {
        var r = crot(T, g[1]), v = cvib(T, g[2]);
        return (r < 0.1 ? 'rotation frozen' : r < 0.9 ? 'rotation waking up' : 'rotating') + ', ' + (v < 0.05 ? 'vibration frozen' : v < 0.9 ? 'vibration waking up' : 'vibrating');
      }
      out.innerHTML = 'At <strong>' + sig(T, 3) + ' K</strong>: hydrogen C<sub>V</sub> = <strong style="color:' + BLUE + '">' + sig(cv(T, GAS[0]), 3) + ' R</strong> (' + desc(GAS[0]) + '); nitrogen C<sub>V</sub> = <strong style="color:' + AMBER + '">' + sig(cv(T, GAS[1]), 3) + ' R</strong> (' + desc(GAS[1]) + ').' +
        NOTE + 'Classical equipartition predicts a constant 7/2 R for every diatomic gas. Instead each kind of motion switches on only when kT approaches its quantum energy step: rotation near 85 K for hydrogen (3 K for nitrogen), vibration near 6,300 K (3,400 K). Real hydrogen dissociates before vibration fully wakes, and its rotational curve differs in detail because of its two nuclear-spin forms.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Van der Waals isotherms for carbon dioxide */
  FIG['fig-sm-vdw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 0.364, b = 4.27e-5, T = 280, TC = 8 * a / (27 * R_GAS * b), PC = a / (27 * b * b);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-vdw-t', label: 'Temperature (K)', min: 240, max: 380, step: 1, value: T, onChange: function (v) { T = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function P(V, TT) { return R_GAS * TT / (V - b) - a / (V * V); }
    function root(lo, hi, p, TT) { for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if ((P(lo, TT) - p) * (P(m, TT) - p) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; }
    function maxwell(TT) {
      if (TT >= TC) return null;
      var Vs = [], i, vmin = null, vmax = null;
      for (i = 0; i <= 4000; i++) Vs.push(b * 1.02 * Math.pow(400, i / 4000));
      for (i = 1; i < Vs.length - 1; i++) {
        var p0 = P(Vs[i - 1], TT), p1 = P(Vs[i], TT), p2 = P(Vs[i + 1], TT);
        if (vmin === null && p1 < p0 && p1 < p2) vmin = Vs[i];
        if (vmin !== null && vmax === null && p1 > p0 && p1 > p2) vmax = Vs[i];
      }
      if (vmin === null || vmax === null) return null;
      var lo = Math.max(1, P(vmin, TT)), hi = P(vmax, TT), Vl, Vg;
      for (i = 0; i < 70; i++) {
        var p = (lo + hi) / 2;
        Vl = root(b * 1.0001, vmin, p, TT); Vg = root(vmax, b * 2000, p, TT);
        var g = R_GAS * TT * Math.log((Vg - b) / (Vl - b)) + a * (1 / Vg - 1 / Vl) - p * (Vg - Vl);
        if (g > 0) lo = p; else hi = p;
      }
      return { p: (lo + hi) / 2, Vl: Vl, Vg: Vg };
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Pressure against molar volume for carbon dioxide from the van der Waals equation'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 222, x0: 50, x1: 600, y0: 0, y1: 140, xt: ticks(100, 600, 100, function (v) { return String(v); }), yt: ticks(0, 140, 35, function (v) { return String(v); }), xl: 'molar volume (cm³/mol)', yl: 'pressure (bar)' });
      var defs = el('defs', {}, svg), cp = el('clipPath', { id: 'sm-vdw-clip' }, defs);
      el('rect', { x: F.X(50), y: F.Y(140), width: F.X(600) - F.X(50), height: F.Y(0) - F.Y(140) }, cp);
      function iso(TT, col, w, dash, ideal) {
        var pts = [];
        for (var i = 0; i <= 400; i++) { var Vc = 50 + i * 550 / 400, V = Vc * 1e-6, p = ideal ? R_GAS * TT / V : P(V, TT); if (V <= b * 1.001 && !ideal) continue; pts.push([F.X(Vc), F.Y(Math.max(-20, Math.min(400, p / 1e5)))]); }
        var o = { 'clip-path': 'url(#sm-vdw-clip)' }; if (dash) o['stroke-dasharray'] = dash;
        line(svg, pts, col, w, o);
      }
      [260, Math.round(TC), 340].forEach(function (TT) { if (Math.abs(TT - T) > 2) iso(TT, c.faint, 1.2); });
      iso(T, BLUE, 1.6, '5 4', true);
      iso(T, PURPLE, 2.6);
      el('circle', { cx: F.X(3 * b * 1e6), cy: F.Y(PC / 1e5), r: 4.5, fill: RED }, svg);
      txt(svg, F.X(3 * b * 1e6) + 7, F.Y(PC / 1e5) - 6, 'critical point', { anchor: 'start', size: fs(9.5), fill: RED, weight: 700 });
      txt(svg, W - 16, 26, 'van der Waals', { anchor: 'end', size: fs(10), fill: PURPLE, weight: 700 });
      txt(svg, W - 16, 40, 'ideal gas', { anchor: 'end', size: fs(10), fill: BLUE, weight: 700 });
      var mw = maxwell(T), msg;
      if (mw) {
        var x1 = F.X(Math.max(50, mw.Vl * 1e6)), x2 = F.X(Math.min(600, mw.Vg * 1e6)), y = F.Y(mw.p / 1e5);
        el('line', { x1: x1, y1: y, x2: x2, y2: y, stroke: GREEN, 'stroke-width': 2.4 }, svg);
        txt(svg, (x1 + x2) / 2, y - 6, 'boiling', { size: fs(9.5), fill: GREEN, weight: 700 });
        msg = 'Below the critical temperature the curve wiggles: in the middle, squeezing would <em>lower</em> the pressure, which is unstable. The real gas instead condenses at a constant pressure, the green line, placed by Maxwell’s equal-area rule at <strong>' + sig(mw.p / 1e5, 3) + ' bar</strong>. Liquid (left end) occupies ' + Math.round(mw.Vl * 1e6) + ' cm³/mol, vapour (right end) ' + Math.round(mw.Vg * 1e6) + ' cm³/mol.';
      } else msg = 'At or above the critical temperature (' + sig(TC, 4) + ' K in this model) there is no wiggle and no boiling: compress the gas and it becomes steadily denser, with no sudden change from gas to liquid.';
      out.innerHTML = 'CO₂ at <strong>' + T + ' K</strong> (' + (T - 273) + ' °C). ' + msg +
        NOTE + 'Van der Waals’s a = 0.364 Pa m⁶/mol² (attraction) and b = 42.7 cm³/mol (size) put the critical point at ' + sig(TC, 4) + ' K and ' + sig(PC / 1e5, 3) + ' bar; the measured values are 304.1 K and 73.8 bar. For comparison, real CO₂ at 20 °C boils at 57 bar.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-sm4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a gas at fixed temperature, molecular speeds are…', options: ['All the same', 'Spread out according to the Maxwell distribution', 'Proportional to position', 'Random with no pattern'], answer: 1, explanation: 'f(v) ∝ v² e^(−mv²/2kT).' },
      { question: 'Which is largest for a Maxwell distribution?', options: ['Most probable speed', 'Mean speed', 'Root-mean-square speed', 'They are all equal'], answer: 2, explanation: 'v_p : v_mean : v_rms = 1 : 1.128 : 1.225.' },
      { question: 'The rms speed of O₂ at 300 K is about…', options: ['48 m/s', '484 m/s', '4,840 m/s', '48 km/s'], answer: 1, explanation: '√(3kT/m) ≈ 484 m/s, faster than a passenger jet.' },
      { question: 'Why does the Maxwell distribution rise as v² at low speeds?', options: ['Slow molecules are unstable', 'There are more velocity directions (a larger shell in velocity space) at higher speed', 'Gravity', 'Collisions favour fast molecules'], answer: 1, explanation: 'The Boltzmann factor favours low energy, the shell area 4πv² favours high speed.' },
      { question: 'Equipartition says each quadratic term in the energy holds on average…', options: ['kT', '½ kT', '3/2 kT', 'It depends on the mass'], answer: 1, explanation: 'Monatomic gas: 3 terms, 3/2 kT per atom.' },
      { question: 'Classical equipartition predicts C_V = 7/2 R for a diatomic gas, but at room temperature N₂ has about…', options: ['3/2 R', '5/2 R', '7/2 R', '9/2 R'], answer: 1, explanation: 'Vibration is frozen out: its quantum step is much larger than kT.' },
      { question: 'Hydrogen’s heat capacity falls to 3/2 R at low temperature because…', options: ['It liquefies', 'Rotation needs a quantum of energy larger than kT and freezes out', 'It loses electrons', 'Equipartition holds exactly'], answer: 1, explanation: 'Eucken’s 1912 measurement was an early sign of quantum theory.' },
      { question: 'In the van der Waals equation, the constant b accounts for…', options: ['Attraction between molecules', 'The volume taken up by the molecules themselves', 'Temperature', 'Gravity'], answer: 1, explanation: 'a accounts for attraction.' },
      { question: 'Above the critical temperature…', options: ['A gas cannot exist', 'Liquid and gas cannot be told apart and there is no boiling', 'All substances are solids', 'Pressure is zero'], answer: 1, explanation: 'For CO₂ the critical temperature is 31 °C.' },
      { question: 'The ideal gas law stops working when the thermal de Broglie wavelength…', options: ['Is much smaller than the spacing between molecules', 'Approaches the spacing between molecules', 'Equals the size of the box', 'Is zero'], answer: 1, explanation: 'Then quantum statistics (Part 7) takes over.' }
    ]);
  };

})();
