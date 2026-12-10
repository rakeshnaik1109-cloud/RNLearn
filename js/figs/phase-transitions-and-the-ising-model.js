/* ==========================================================================
   RNLearn — Phase Transitions and the Ising Model (Counting the Ways, Part 8)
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

  var SM_PART = 8;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Magnets and fluids', color: AMBER },
      { name: 'The Ising model', color: BLUE },
      { name: 'Critical phenomena', color: PURPLE }
    ], [
      { year: '1895', icon: '🧲', era: 0, sec: 1, title: 'Curie’s temperature', text: 'Pierre Curie finds that iron loses its strong magnetism above a sharp temperature, now called the Curie temperature.' },
      { year: '1907', icon: '🌐', era: 0, sec: 5, title: 'Weiss’s molecular field', text: 'Pierre Weiss explains ferromagnetism by supposing that each atomic magnet feels the average field of all the others: the first mean-field theory.' },
      { year: '1920', icon: '✏️', era: 1, sec: 3, title: 'Lenz proposes a model', text: 'Wilhelm Lenz suggests a lattice of tiny magnets that can point only up or down, and gives it to his student Ernst Ising.' },
      { year: '1925', icon: '📏', era: 1, sec: 3, title: 'Ising’s chain', text: 'Ising solves the model in one dimension and finds no transition. He wrongly guesses that none occurs in higher dimensions either.' },
      { year: '1936', icon: '🏝️', era: 1, sec: 6, title: 'Peierls’s argument', text: 'Rudolf Peierls proves that in two dimensions the Ising model does order at low temperature.' },
      { year: '1937', icon: '📐', era: 2, sec: 5, title: 'Landau’s theory', text: 'Lev Landau describes phase transitions in general through an order parameter and the symmetry it breaks.' },
      { year: '1944', icon: '🏆', era: 1, sec: 6, title: 'Onsager’s solution', text: 'Lars Onsager solves the two-dimensional Ising model exactly, a mathematical tour de force that shows mean-field theory gets the critical behaviour wrong.' },
      { year: '1953', icon: '🎲', era: 1, sec: 4, title: 'The Metropolis algorithm', text: 'Nicholas Metropolis, Arianna and Marshall Rosenbluth, and Augusta and Edward Teller invent the Monte Carlo method that simulates thermal systems by random moves.' },
      { year: '1966', icon: '🔲', era: 2, sec: 7, title: 'Kadanoff’s block spins', text: 'Leo Kadanoff explains scaling near the critical point by grouping spins into blocks.' },
      { year: '1971', icon: '🔭', era: 2, sec: 7, title: 'The renormalization group', text: 'Kenneth Wilson turns Kadanoff’s idea into a calculational method that explains universality. Nobel Prize 1982.' }
    ]);
  };

  var TC = 2 / Math.log(1 + Math.SQRT2);
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Metropolis simulation of the 2D Ising model */
  FIG['fig-sm-ising'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 100, s = new Int8Array(L * L), T = 2.0, h = 0, trace = [], TR = 300;
    var wrap = div('', container), cv, off = document.createElement('canvas'); off.width = L; off.height = L;
    var octx = off.getContext('2d'), img = octx.createImageData(L, L);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-is-t', label: 'Temperature kT / J (critical: 2.27)', min: 1, max: 4, step: 0.01, value: T, onChange: function (v) { T = v; } });
    FIG.slider(ctr, { id: 'sm-is-h', label: 'External field h / J', min: -0.5, max: 0.5, step: 0.05, value: h, onChange: function (v) { h = v; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Random start (hot)', onClick: function () { for (var i = 0; i < L * L; i++) s[i] = Math.random() < 0.5 ? 1 : -1; trace = []; } });
    FIG.button(row, { label: 'All up (cold)', onClick: function () { s.fill(1); trace = []; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    for (var i = 0; i < L * L; i++) s[i] = Math.random() < 0.5 ? 1 : -1;
    function sweep() {
      var n = L * L;
      for (var k = 0; k < n; k++) {
        var i = (Math.random() * n) | 0, x = i % L, y = (i / L) | 0;
        var nb = s[y * L + (x + 1) % L] + s[y * L + (x + L - 1) % L] + s[((y + 1) % L) * L + x] + s[((y + L - 1) % L) * L + x];
        var dE = 2 * s[i] * (nb + h);
        if (dE <= 0 || Math.random() < Math.exp(-dE / T)) s[i] = -s[i];
      }
    }
    function mk() { cv = canvasIn(wrap, container, 300, 'A lattice of up and down spins evolving at the chosen temperature, with the magnetisation over time'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, side = Math.min(H - 8, W * 0.52), up = [37, 99, 235], dn = rgbOf(c.raised);
      for (var i = 0; i < L * L; i++) { var col = s[i] > 0 ? up : dn; img.data[4 * i] = col[0]; img.data[4 * i + 1] = col[1]; img.data[4 * i + 2] = col[2]; img.data[4 * i + 3] = 255; }
      octx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 4, 4, side, side);
      var gx = side + 30, gw = W - gx - 8, gt = 10, gb = H - 30;
      function Y(m) { return (gt + gb) / 2 - m * (gb - gt) / 2; }
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gt); ctx.lineTo(gx, gb); ctx.lineTo(gx + gw, gb); ctx.stroke();
      ctx.strokeStyle = c.border; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gx, Y(0)); ctx.lineTo(gx + gw, Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 1.6; ctx.beginPath();
      trace.forEach(function (m, k) { var X = gx + k / (TR - 1) * gw; if (k) ctx.lineTo(X, Y(m)); else ctx.moveTo(X, Y(m)); }); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'right';
      ctx.fillText('+1', gx - 4, Y(1) + 4); ctx.fillText('0', gx - 4, Y(0) + 4); ctx.fillText('−1', gx - 4, Y(-1) + 4);
      ctx.textAlign = 'center'; ctx.fillText('magnetisation over time', gx + gw / 2, gb + 16);
      var m = trace.length ? trace[trace.length - 1] : 0, phase = T < TC - 0.05 ? 'below the critical temperature: large domains form and one direction wins' : T > TC + 0.05 ? 'above the critical temperature: only small, short-lived clusters' : 'near the critical temperature: clusters of every size, constantly forming and dissolving';
      out.innerHTML = 'kT = ' + sig(T, 3) + ' J (critical value ' + sig(TC, 4) + ' J), field h = ' + h + ' J. Magnetisation m = <strong>' + sig(m, 2) + '</strong>: ' + phase + '.' +
        NOTE + 'Each spin flips with the Metropolis rule: always if that lowers the energy, otherwise with probability e<sup>−ΔE/kT</sup>. Nothing else is programmed in; the ordering, the domains and the critical clusters all emerge. Starting from random, the low-temperature lattice can get stuck with stripes that take a long time to resolve.</span>';
    }
    mk(); draw();
    FIG.animate(figEl, function () { sweep(); var m = 0; for (var i = 0; i < L * L; i++) m += s[i]; trace.push(m / (L * L)); if (trace.length > TR) trace.shift(); draw(); });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Mean-field theory: graphical solution and m(T) */
  FIG['fig-sm-meanfield'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0.8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-mf-t', label: 'Temperature T / Tc', min: 0.2, max: 1.5, step: 0.01, value: t, onChange: function (v) { t = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mmf(tt) { if (tt >= 1) return 0; var lo = 1e-9, hi = 1; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (m - Math.tanh(m / tt) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }
    function mex(tt) { if (tt >= 1) return 0; var K = 2 / (tt * TC); return Math.pow(1 - Math.pow(Math.sinh(K), -4), 0.125); }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 260 : 500;
      var A = newSVG(svgWrap, container, H, 'Graphical solution of the mean-field equation, and magnetisation against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var w1 = wide ? W / 2 - 10 : W, ox = wide ? W / 2 + 10 : 0, oy = wide ? 0 : 250;
      var F = frame(svg, c, fs, { L: 40, R: w1 - 8, T: 12, B: 206, x0: -1.3, x1: 1.3, y0: -1.3, y1: 1.3, xt: ticks(-1, 1, 0.5, function (v) { return sig(v, 2); }), yt: ticks(-1, 1, 0.5, function (v) { return sig(v, 2); }), xl: 'trial magnetisation m', yl: '' });
      line(svg, [[F.X(-1.3), F.Y(-1.3)], [F.X(1.3), F.Y(1.3)]], c.ink2, 1.6, { 'stroke-dasharray': '5 4' });
      var pts = []; for (var i = 0; i <= 200; i++) { var m = -1.3 + 2.6 * i / 200; pts.push([F.X(m), F.Y(Math.tanh(m / t))]); }
      line(svg, pts, BLUE, 2.4);
      var ms = mmf(t);
      [ms, -ms, 0].forEach(function (v, k) { if (k < 2 && ms < 1e-3) return; el('circle', { cx: F.X(v), cy: F.Y(v), r: 5, fill: k < 2 ? AMBER : (ms > 1e-3 ? c.surface : AMBER), stroke: AMBER, 'stroke-width': 2 }, svg); });
      txt(svg, F.X(-1.25), 26, 'y = tanh(m Tc / T)', { anchor: 'start', size: fs(9.5), fill: BLUE, weight: 700 });
      txt(svg, F.X(-1.25), 40, 'y = m', { anchor: 'start', size: fs(9.5), fill: c.ink2, weight: 700 });
      var g = el('g', { transform: 'translate(' + ox + ',' + oy + ')' }, svg), W2 = W - ox;
      var F2 = frame(g, c, fs, { L: 50, R: W2 - 10, T: 12, B: 206, x0: 0, x1: 1.5, y0: 0, y1: 1.05, xt: ticks(0, 1.5, 0.25, function (v) { return sig(v, 2); }), yt: ticks(0, 1, 0.25, function (v) { return sig(v, 2); }), xl: 'T / Tc (each model’s own Tc)', yl: 'magnetisation' });
      var a = [], b = [];
      for (var j = 1; j <= 300; j++) { var tt = j * 1.5 / 300; a.push([F2.X(tt), F2.Y(mmf(tt))]); b.push([F2.X(tt), F2.Y(mex(tt))]); }
      line(g, a, BLUE, 2.2, { 'stroke-dasharray': '6 4' }); line(g, b, PURPLE, 2.4);
      el('line', { x1: F2.X(t), y1: 12, x2: F2.X(t), y2: 206, stroke: AMBER, 'stroke-width': 1.5 }, g);
      txt(g, W2 - 14, 26, 'mean field (Weiss)', { anchor: 'end', size: fs(9.5), fill: BLUE, weight: 700 });
      txt(g, W2 - 14, 40, 'exact 2D (Onsager–Yang)', { anchor: 'end', size: fs(9.5), fill: PURPLE, weight: 700 });
      out.innerHTML = 'At T = ' + sig(t, 2) + ' T<sub>c</sub> the mean-field equation m = tanh(mT<sub>c</sub>/T) has ' + (ms > 1e-3 ? 'three solutions; the stable ones are <strong>m = ±' + sig(ms, 3) + '</strong>' : 'only the solution <strong>m = 0</strong>') + '. The exact two-dimensional result is <strong>m = ' + sig(mex(t), 3) + '</strong>.' +
        NOTE + 'Above T<sub>c</sub> the tanh curve is too shallow to cross the line except at zero; below, its slope at the origin exceeds 1 and two magnetised solutions appear, one for each direction. Near T<sub>c</sub> the exact curve rises far more steeply (exponent 1/8) than mean field predicts (exponent 1/2).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Block-spin coarse graining */
  FIG['fig-sm-blockspin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 128, which = 1, conf = null, busy = false;
    var TS = [[2.0, 'Below T_c (kT = 2.0 J)'], [TC, 'At T_c (kT = 2.27 J)'], [2.7, 'Above T_c (kT = 2.7 J)']];
    choices(container, TS.map(function (x) { return x[1].replace('T_c', 'Tc'); }), which, function (i) { which = i; gen(); });
    var wrap = div('', container), cv;
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'New sample', onClick: function () { gen(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { var w = wrap.clientWidth || container.clientWidth || 680; cv = canvasIn(wrap, container, w < 560 ? Math.round((w - 12) / 2) * 2 + 40 : Math.round((w - 30) / 4) + 30, 'An Ising configuration and three successively coarse-grained versions of it'); }
    function simulate(T) {
      var s = new Int8Array(N * N), i, k;
      for (i = 0; i < N * N; i++) s[i] = which === 0 ? 1 : (Math.random() < 0.5 ? 1 : -1);
      var sweeps = which === 1 ? 600 : 250, n = N * N, a4 = Math.exp(-4 / T), a8 = Math.exp(-8 / T);
      for (k = 0; k < sweeps * n; k++) {
        i = (Math.random() * n) | 0; var x = i & (N - 1), y = i >> 7;
        var nb = s[y * N + ((x + 1) & (N - 1))] + s[y * N + ((x + N - 1) & (N - 1))] + s[(((y + 1) & (N - 1)) << 7) + x] + s[(((y + N - 1) & (N - 1)) << 7) + x];
        var dE = 2 * s[i] * nb;
        if (dE <= 0 || (dE === 4 ? Math.random() < a4 : Math.random() < a8)) s[i] = -s[i];
      }
      return s;
    }
    function block(s, n) {
      var m = n / 2, r = new Int8Array(m * m);
      for (var y = 0; y < m; y++) for (var x = 0; x < m; x++) { var sum = s[2 * y * n + 2 * x] + s[2 * y * n + 2 * x + 1] + s[(2 * y + 1) * n + 2 * x] + s[(2 * y + 1) * n + 2 * x + 1]; r[y * m + x] = sum > 0 ? 1 : sum < 0 ? -1 : (Math.random() < 0.5 ? 1 : -1); }
      return r;
    }
    function gen() {
      if (busy) return; busy = true; out.innerHTML = 'Simulating…';
      setTimeout(function () { conf = simulate(TS[which][0]); busy = false; draw(); }, 20);
    }
    function draw() {
      if (!conf) return;
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, narrow = W < 560, size = narrow ? Math.floor((W - 12) / 2) : Math.floor((W - 30) / 4);
      ctx.clearRect(0, 0, W, H);
      var levels = [[conf, N]];
      for (var k = 1; k < 4; k++) { var p = levels[k - 1]; levels.push([block(p[0], p[1]), p[1] / 2]); }
      levels.forEach(function (lv, k) {
        var col = narrow ? k % 2 : k, rowi = narrow ? Math.floor(k / 2) : 0, ox = 4 + col * (size + 8), oy = 4 + rowi * (size + 20), n = lv[1], px = size / n;
        ctx.fillStyle = c.raised; ctx.fillRect(ox, oy, size, size);
        ctx.fillStyle = BLUE;
        for (var i = 0; i < n * n; i++) if (lv[0][i] > 0) { var cx = i % n, cy = Math.floor(i / n), x0 = Math.floor(ox + cx * px), y0 = Math.floor(oy + cy * px); ctx.fillRect(x0, y0, Math.floor(ox + (cx + 1) * px) - x0, Math.floor(oy + (cy + 1) * px) - y0); }
        ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
        ctx.fillText(k === 0 ? n + ' × ' + n + ' spins' : 'blocks of ' + Math.pow(2, k) + ' × ' + Math.pow(2, k), ox + size / 2, oy + size + 13);
      });
      var msg = which === 0 ? 'Below T<sub>c</sub>, each coarse-graining step erases the small islands of minority spins: the picture flows towards a uniform, fully ordered state.' : which === 2 ? 'Above T<sub>c</sub>, correlations are short-ranged, so each step makes the picture look more random: it flows towards complete disorder.' : 'At T<sub>c</sub>, the coarse-grained pictures look statistically alike at every scale: clusters within clusters, with no typical size. This is the fixed point of the renormalization group.';
      out.innerHTML = msg + NOTE + 'Each block takes the majority direction of the four spins in it (ties broken at random). Repeating this “zooming out” is Kadanoff’s block-spin idea, which Wilson turned into the renormalization group. A finite simulation near T<sub>c</sub> is never perfectly critical, so expect some variation between samples.</span>';
    }
    mk(); gen();
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-sm8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Above its Curie temperature (770 °C), iron…', options: ['Melts', 'Loses its spontaneous magnetisation, though each atom stays magnetic', 'Becomes non-metallic', 'Stops conducting'], answer: 1, explanation: 'Only the alignment is lost.' },
      { question: 'In the Ising model each spin…', options: ['Can point in any direction', 'Points up or down and prefers to align with its neighbours', 'Moves around the lattice', 'Is a fermion'], answer: 1, explanation: 'The energy is −J Σ s_i s_j.' },
      { question: 'Ising found that his one-dimensional chain…', options: ['Orders at low temperature', 'Has no phase transition at any temperature above zero', 'Is chaotic', 'Is exactly like a real magnet'], answer: 1, explanation: 'A single domain wall costs finite energy but gains entropy k ln N.' },
      { question: 'The Metropolis algorithm accepts a move that raises the energy by ΔE with probability…', options: ['0', '1', 'e^(−ΔE/kT)', 'ΔE/kT'], answer: 2, explanation: 'This produces the Boltzmann distribution in the long run.' },
      { question: 'Mean-field theory assumes that each spin feels…', options: ['No field', 'The average effect of all the other spins', 'Only gravity', 'A random field'], answer: 1, explanation: 'It ignores fluctuations, which matter most near T_c.' },
      { question: 'For the square-lattice Ising model, mean-field theory predicts kT_c = 4J; the exact value is…', options: ['4J', '2.27J', '1J', '8J'], answer: 1, explanation: 'Onsager’s 1944 solution.' },
      { question: 'An order parameter is…', options: ['A quantity that is zero in the disordered phase and non-zero in the ordered phase', 'The temperature', 'The number of particles', 'The energy'], answer: 0, explanation: 'For a magnet, the magnetisation; for a fluid, the density difference between liquid and gas.' },
      { question: 'Universality means that…', options: ['All materials have the same T_c', 'Very different systems share the same critical exponents', 'All transitions are first order', 'The Ising model is exact for everything'], answer: 1, explanation: 'A liquid–gas critical point and a 3D uniaxial magnet share exponents.' },
      { question: 'Critical opalescence is…', options: ['A type of glass', 'The milky appearance of a fluid near its critical point, from density fluctuations of all sizes', 'Colour from impurities', 'Fluorescence'], answer: 1, explanation: 'Explained by Smoluchowski and Einstein.' },
      { question: 'At the critical point, coarse-grained snapshots of the Ising model…', options: ['Become uniform', 'Become random', 'Look statistically the same at every scale', 'Disappear'], answer: 2, explanation: 'This scale invariance is the heart of the renormalization group.' }
    ]);
  };

})();
