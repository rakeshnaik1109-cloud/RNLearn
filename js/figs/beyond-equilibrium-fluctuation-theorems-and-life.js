/* ==========================================================================
   RNLearn — Beyond Equilibrium (Counting the Ways, Part 10)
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

  var SM_PART = 10;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Near equilibrium', color: BLUE },
      { name: 'Order from flow', color: GREEN },
      { name: 'Fluctuation theorems and motors', color: PURPLE }
    ], [
      { year: '1900', icon: '🍳', era: 1, sec: 4, title: 'Bénard’s cells', text: 'Henri Bénard heats a thin layer of liquid from below and sees it organise into a regular pattern of hexagonal convection cells.' },
      { year: '1931', icon: '⚖️', era: 0, sec: 3, title: 'Onsager’s reciprocal relations', text: 'Lars Onsager shows that near equilibrium the coefficients linking flows and forces are symmetric, using only the time-reversibility of microscopic laws.' },
      { year: '1944', icon: '🧬', era: 1, sec: 1, title: 'What Is Life?', text: 'Erwin Schrödinger asks how living things maintain their order, and answers that they feed on low entropy from their surroundings.' },
      { year: '1952', icon: '🐆', era: 1, sec: 4, title: 'Turing’s patterns', text: 'Alan Turing shows that two chemicals reacting and diffusing at different rates can spontaneously form spots and stripes.' },
      { year: '1963', icon: '⚙️', era: 2, sec: 6, title: 'Feynman’s ratchet', text: 'In his lectures, Richard Feynman analyses a tiny ratchet and pawl and shows why it cannot extract work from thermal noise at a single temperature.' },
      { year: '1977', icon: '🏅', era: 1, sec: 4, title: 'Prigogine’s Nobel Prize', text: 'Ilya Prigogine wins the Nobel Prize in Chemistry for his theory of dissipative structures, order sustained by a flow of energy.' },
      { year: '1985', icon: '🚶', era: 2, sec: 6, title: 'Kinesin discovered', text: 'Ronald Vale, Thomas Reese and Michael Sheetz identify kinesin, the motor protein that walks along microtubules carrying cargo.' },
      { year: '1993', icon: '📉', era: 2, sec: 5, title: 'Fluctuation theorem', text: 'Denis Evans, Ezechiel Cohen and Gary Morriss find in simulations an exact law for how often entropy decreases in small systems.' },
      { year: '1997', icon: '🎯', era: 2, sec: 5, title: 'Jarzynski equality', text: 'Christopher Jarzynski shows that free-energy differences can be obtained exactly from irreversible, far-from-equilibrium processes.' },
      { year: '2002', icon: '🧶', era: 2, sec: 5, title: 'Unfolding RNA', text: 'Jan Liphardt and colleagues pull single RNA molecules with optical tweezers and confirm Jarzynski’s equality experimentally.' }
    ]);
  };

  /* Gray–Scott reaction–diffusion */
  FIG['fig-sm-turing'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 96, U = new Float32Array(N * N), V = new Float32Array(N * N), U2 = new Float32Array(N * N), V2 = new Float32Array(N * N);
    var PRE = [['Spots that divide', 0.0367, 0.0649], ['Coral', 0.0545, 0.062], ['Maze', 0.029, 0.057]], which = 0, F = PRE[0][1], K = PRE[0][2], iter = 0;
    choices(container, PRE.map(function (p) { return p[0]; }), which, function (i) { which = i; F = PRE[i][1]; K = PRE[i][2]; seed(); });
    var wrap = div('', container), cv, off = document.createElement('canvas'); off.width = N; off.height = N;
    var octx = off.getContext('2d'), img = octx.createImageData(N, N);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Reseed', onClick: function () { seed(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function seed() {
      U.fill(1); V.fill(0); iter = 0;
      for (var s = 0; s < 14; s++) {
        var cx = 8 + ((Math.random() * (N - 16)) | 0), cy = 8 + ((Math.random() * (N - 16)) | 0);
        for (var y = -3; y <= 3; y++) for (var x = -3; x <= 3; x++) { var i = (cy + y) * N + cx + x; U[i] = 0.5; V[i] = 0.25 + 0.05 * Math.random(); }
      }
      write();
    }
    function step() {
      for (var y = 0; y < N; y++) {
        var ym = ((y + N - 1) % N) * N, y0 = y * N, yp = ((y + 1) % N) * N;
        for (var x = 0; x < N; x++) {
          var xm = (x + N - 1) % N, xp = (x + 1) % N, i = y0 + x;
          var lu = -U[i] + 0.2 * (U[y0 + xm] + U[y0 + xp] + U[ym + x] + U[yp + x]) + 0.05 * (U[ym + xm] + U[ym + xp] + U[yp + xm] + U[yp + xp]);
          var lv = -V[i] + 0.2 * (V[y0 + xm] + V[y0 + xp] + V[ym + x] + V[yp + x]) + 0.05 * (V[ym + xm] + V[ym + xp] + V[yp + xm] + V[yp + xp]);
          var uvv = U[i] * V[i] * V[i];
          U2[i] = U[i] + (1.0 * lu - uvv + F * (1 - U[i]));
          V2[i] = V[i] + (0.5 * lv + uvv - (F + K) * V[i]);
        }
      }
      var t = U; U = U2; U2 = t; t = V; V = V2; V2 = t;
    }
    function mk() { var w = wrap.clientWidth || container.clientWidth || 600; cv = canvasIn(wrap, container, Math.min(360, Math.round(w * 0.75)), 'Two simulated chemicals reacting and diffusing, forming spots or stripes'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, side = Math.min(W, H) - 4, bg = [0, 0, 0];
      var t = document.createElement('canvas').getContext('2d'); t.fillStyle = c.raised; var hx = t.fillStyle;
      if (hx[0] === '#') bg = [parseInt(hx.substr(1, 2), 16), parseInt(hx.substr(3, 2), 16), parseInt(hx.substr(5, 2), 16)];
      var fg = [13, 148, 136];
      for (var i = 0; i < N * N; i++) { var q = Math.max(0, Math.min(1, V[i] * 3)); img.data[4 * i] = bg[0] + (fg[0] - bg[0]) * q; img.data[4 * i + 1] = bg[1] + (fg[1] - bg[1]) * q; img.data[4 * i + 2] = bg[2] + (fg[2] - bg[2]) * q; img.data[4 * i + 3] = 255; }
      octx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, (W - side) / 2, 2, side, side);
    }
    function write() {
      out.innerHTML = 'Pattern: <strong>' + PRE[which][0] + '</strong> (feed rate F = ' + F + ', removal rate k = ' + K + ').' +
        NOTE + 'Chemical U is fed in everywhere; chemical V turns U into more V (U + 2V → 3V) and is slowly removed. Because U diffuses twice as fast as V, small fluctuations grow into a pattern with a characteristic size, as Turing predicted. The pattern exists only while U keeps being supplied: a structure maintained by a flow, far from equilibrium.</span>';
    }
    mk(); seed(); for (var w = 0; w < 200; w++) step(); draw();
    FIG.animate(figEl, function () { for (var k = 0; k < 14; k++) step(); iter += 14; draw(); });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Jarzynski equality with a stiffening trap */
  FIG['fig-sm-jarzynski'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 0.5, works = null, DF = 0.5 * Math.log(4);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var timer = null;
    FIG.slider(ctr, { id: 'sm-jz-tau', label: 'Duration of the squeeze (relaxation times)', min: 0.05, max: 5, step: 0.05, value: tau, onChange: function (v) { tau = v; clearTimeout(timer); timer = setTimeout(function () { run(); draw(); }, 60); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Run again', onClick: function () { run(); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function run() {
      var M = 3000, S = 400, dt = tau / S, dk = 3 / S, sq = Math.sqrt(2 * dt);
      works = new Float64Array(M);
      for (var m = 0; m < M; m++) {
        var x = gauss(), k = 1, W = 0;
        for (var s = 0; s < S; s++) {
          W += 0.5 * x * x * dk; k += dk;
          x += -k * x * dt + sq * gauss();
        }
        works[m] = W;
      }
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Histogram of the work done in many repetitions of squeezing a trapped particle'), svg = A.svg, fs = A.fs, W = A.W;
      var M = works.length, mean = 0, ex = 0, i;
      for (i = 0; i < M; i++) { mean += works[i]; ex += Math.exp(-works[i]); }
      mean /= M; var jz = -Math.log(ex / M);
      var x0 = 0, x1 = 4, nb = 48, h = new Array(nb).fill(0), bw = (x1 - x0) / nb;
      for (i = 0; i < M; i++) { var b = Math.floor((works[i] - x0) / bw); if (b >= 0 && b < nb) h[b]++; }
      var hmax = Math.max.apply(null, h) / M / bw;
      var Fr = frame(svg, c, fs, { L: 46, R: W - 12, T: 16, B: 196, x0: x0, x1: x1, y0: 0, y1: hmax * 1.15, xt: ticks(0, 4, 0.5, function (v) { return sig(v, 2); }), yt: [], xl: 'work done W (units of kT)', yl: 'how often' });
      h.forEach(function (n, j) { var d = n / M / bw; el('rect', { x: Fr.X(x0 + j * bw) + 0.5, y: Fr.Y(d), width: Math.max(0, Fr.X(bw) - Fr.X(0) - 1), height: Fr.Y(0) - Fr.Y(d), fill: BLUE, opacity: 0.55 }, svg); });
      function vline(v, col, lab, dy, dash) { el('line', { x1: Fr.X(v), y1: 16, x2: Fr.X(v), y2: 196, stroke: col, 'stroke-width': 2, 'stroke-dasharray': dash || '' }, svg); txt(svg, Fr.X(v) + 5, 16 + dy, lab, { anchor: 'start', size: fs(9.5), fill: col, weight: 700 }); }
      vline(DF, GREEN, 'ΔF = ' + DF.toFixed(3), 12);
      vline(jz, PURPLE, 'Jarzynski: ' + jz.toFixed(3), 28, '5 3');
      vline(mean, AMBER, 'average W = ' + mean.toFixed(3), 44);
      out.innerHTML = 'Squeezing over ' + sig(tau, 2) + ' relaxation times: the average work is <strong>' + mean.toFixed(3) + ' kT</strong>, more than the free-energy change ΔF = ½ ln 4 = <strong>' + DF.toFixed(3) + ' kT</strong>. But the exponential average gives −ln⟨e<sup>−W/kT</sup>⟩ = <strong>' + jz.toFixed(3) + ' kT</strong>.' +
        NOTE + 'A bead in an optical trap is squeezed as the trap stiffens fourfold, 3000 times. Fast squeezes waste work as heat, so ⟨W⟩ &gt; ΔF (the second law), yet a few lucky runs need less than ΔF. Jarzynski’s equality weights those runs exponentially and recovers ΔF exactly. With very fast squeezes the lucky runs become rare and 3000 samples are no longer quite enough.</span>';
    }
    run(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Flashing Brownian ratchet */
  FIG['fig-sm-ratchet'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NP = 300, xs = new Float64Array(NP), V0 = 5, A = 0.2, dt = 0.0005, mode = 2, on = true, tc = 0, t = 0, tOn = 0.1, tOff = 0.03, trace = [];
    var MODES = ['Potential off', 'Potential on', 'Flashing'];
    choices(container, MODES, mode, function (i) { mode = i; reset(); });
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-rt-off', label: 'Time switched off per cycle', min: 0.005, max: 0.15, step: 0.005, value: tOff, onChange: function (v) { tOff = v; reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { xs.fill(0); t = 0; tc = 0; on = true; trace = []; }
    function V(x) { var f = x - Math.floor(x); return f < A ? V0 * f / A : V0 * (1 - f) / (1 - A); }
    function stepN(n) {
      var sq = Math.sqrt(2 * dt);
      for (var s = 0; s < n; s++) {
        if (mode === 2) { tc += dt; if (on && tc > tOn) { on = false; tc = 0; } else if (!on && tc > tOff) { on = true; tc = 0; } } else on = mode === 1;
        for (var i = 0; i < NP; i++) {
          var f = 0;
          if (on) { var fr = xs[i] - Math.floor(xs[i]); f = fr < A ? -V0 / A : V0 / (1 - A); }
          xs[i] += f * dt + sq * gauss();
        }
        t += dt;
      }
      var m = 0; for (var j = 0; j < NP; j++) m += xs[j]; trace.push([t, m / NP]); if (trace.length > 600) trace.shift();
    }
    function mk() { cv = canvasIn(wrap, container, 300, 'Particles in a sawtooth potential that switches on and off, with their average position over time'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, m = trace.length ? trace[trace.length - 1][1] : 0;
      ctx.clearRect(0, 0, W, H);
      var span = W < 520 ? 4 : 8, lo = Math.floor(m) - span / 2 + 1, hi = lo + span, top = 14, bot = 130;
      function X(x) { return 10 + (x - lo) / (hi - lo) * (W - 20); }
      function Y(v) { return bot - v / V0 * (bot - top - 30); }
      ctx.strokeStyle = on ? AMBER : c.border; ctx.lineWidth = on ? 2.2 : 1.4; ctx.setLineDash(on ? [] : [5, 4]); ctx.beginPath();
      for (var k = 0; k <= 400; k++) { var x = lo + (hi - lo) * k / 400; var px = X(x), py = Y(V(x)); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.6;
      for (var i = 0; i < NP; i++) { var xi = xs[i]; if (xi < lo || xi > hi) continue; var yy = Y(V(xi)) - 4 - ((i * 37) % 23); ctx.beginPath(); ctx.arc(X(xi), yy, 2.4, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
      ctx.fillText(on ? 'potential ON: particles slide into the wells' : 'potential OFF: particles diffuse freely', W / 2, bot + 16);
      var gt = 170, gb = H - 22, gl = 46, gr = W - 10;
      var tmax = Math.max(1, t), t0 = trace.length ? trace[0][0] : 0, ymax = 2;
      trace.forEach(function (p) { ymax = Math.max(ymax, Math.abs(p[1]) * 1.15); });
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gl, gt); ctx.lineTo(gl, gb); ctx.lineTo(gr, gb); ctx.stroke();
      var y0 = (gt + gb) / 2;
      ctx.strokeStyle = c.border; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gl, y0); ctx.lineTo(gr, y0); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 1.8; ctx.beginPath();
      trace.forEach(function (p, k) { var px = gl + (p[0] - t0) / Math.max(1e-9, tmax - t0) * (gr - gl), py = y0 - p[1] / ymax * (gb - gt) / 2; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.textAlign = 'right';
      ctx.fillText('+' + sig(ymax, 2), gl - 4, gt + 8); ctx.fillText('0', gl - 4, y0 + 4); ctx.fillText('−' + sig(ymax, 2), gl - 4, gb);
      ctx.textAlign = 'center'; ctx.fillText('average position (periods) over time', (gl + gr) / 2, gb + 15);
      var v = t > 0.3 ? m / t : 0;
      out.innerHTML = MODES[mode] + ': after time ' + sig(t, 3) + ' the particles have moved on average <strong>' + sig(m, 2) + ' periods</strong>' + (t > 0.3 ? ' (drift ' + sig(v, 2) + ' periods per unit time)' : '') + '.' +
        NOTE + 'The sawtooth (height 5 kT) is steep on the left of each peak and gentle on the right. With the potential always off or always on, there is no net motion: you cannot rectify thermal noise at equilibrium. Flashing it uses energy, and the asymmetry turns random diffusion into directed motion to the right, the principle behind some molecular motors.</span>';
    }
    mk(); reset(); draw();
    FIG.animate(figEl, function () { stepN(60); draw(); });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-sm10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Living organisms maintain their internal order by…', options: ['Violating the second law', 'Taking in low-entropy energy and exporting more entropy to their surroundings', 'Being at equilibrium', 'Avoiding all heat flow'], answer: 1, explanation: 'Schrödinger’s “feeding on negative entropy”.' },
      { question: 'Onsager’s reciprocal relations say that near equilibrium…', options: ['All flows stop', 'The coefficients linking flows to forces are symmetric', 'Entropy decreases', 'Heat flows from cold to hot'], answer: 1, explanation: 'For example, the thermoelectric coefficients are linked.' },
      { question: 'Bénard convection cells and Turing patterns are examples of…', options: ['Equilibrium crystals', 'Dissipative structures: order sustained by a flow of energy or matter', 'Quantum effects', 'Fluctuation theorems'], answer: 1, explanation: 'Stop the flow and the pattern disappears.' },
      { question: 'In a Turing pattern, a key ingredient is that…', options: ['Both chemicals diffuse at the same rate', 'The inhibitor (or fuel) diffuses faster than the activator', 'There is no diffusion', 'The temperature is zero'], answer: 1, explanation: 'Different diffusion rates let small fluctuations grow into a pattern of definite size.' },
      { question: 'The fluctuation theorem says that entropy-decreasing trajectories…', options: ['Never happen', 'Happen, but exponentially less often than entropy-increasing ones', 'Are as common as increasing ones', 'Happen only in gases'], answer: 1, explanation: 'P(−σ)/P(σ) = e^(−σ). Visible only in small systems over short times.' },
      { question: 'Jarzynski’s equality relates free-energy change to…', options: ['The average work', 'The exponential average of work, ⟨e^(−W/kT)⟩ = e^(−ΔF/kT)', 'The maximum work', 'The temperature only'], answer: 1, explanation: 'It holds for processes arbitrarily far from equilibrium.' },
      { question: 'Because of Jensen’s inequality, Jarzynski’s equality implies that…', options: ['⟨W⟩ ≥ ΔF', '⟨W⟩ ≤ ΔF', 'W = 0', 'ΔF = 0'], answer: 0, explanation: 'The second law is recovered on average.' },
      { question: 'Kinesin moves along microtubules in steps of…', options: ['8 nm', '1 mm', '1 µm', '0.1 nm'], answer: 0, explanation: 'One step per ATP molecule, against loads up to about 6 pN.' },
      { question: 'Feynman’s ratchet and pawl, at a single temperature,…', options: ['Extracts work from noise', 'Cannot produce net motion, because the pawl also jiggles', 'Runs backwards forever', 'Breaks the first law'], answer: 1, explanation: 'Directed motion needs a temperature difference or another energy input.' },
      { question: 'Earth stays far from equilibrium mainly because…', options: ['It is hot inside', 'It absorbs sunlight from a 5800 K Sun and radiates infrared at about 255 K', 'It rotates', 'It has a magnetic field'], answer: 1, explanation: 'Each visible photon in becomes about twenty infrared photons out, exporting entropy.' }
    ]);
  };

})();
