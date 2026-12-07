/* ==========================================================================
   RNLearn — Why Statistics? From Atoms to Thermodynamics (Counting the Ways, Part 1)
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

  var SM_PART = 1;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Gas laws', color: AMBER },
      { name: 'Kinetic theory', color: BLUE },
      { name: 'Statistical mechanics', color: PURPLE }
    ], [
      { year: '1662', icon: '🎈', era: 0, sec: 5, title: 'Boyle’s law', text: 'Robert Boyle reports that the pressure of a fixed amount of air is inversely proportional to its volume.' },
      { year: '1738', icon: '⚪', era: 1, sec: 5, title: 'Bernoulli’s kinetic theory', text: 'Daniel Bernoulli explains gas pressure as the impacts of countless tiny particles on the walls, in his book Hydrodynamica.' },
      { year: '1811', icon: '⚖️', era: 0, sec: 1, title: 'Avogadro’s hypothesis', text: 'Amedeo Avogadro proposes that equal volumes of gases at the same temperature and pressure contain equal numbers of molecules.' },
      { year: '1857', icon: '🔥', era: 1, sec: 5, title: 'The kind of motion we call heat', text: 'Rudolf Clausius revives kinetic theory and relates the pressure of a gas to the average kinetic energy of its molecules.' },
      { year: '1860', icon: '📊', era: 1, sec: 4, title: 'Maxwell’s distribution', text: 'James Clerk Maxwell introduces probability into physics: molecular speeds follow a definite statistical distribution.' },
      { year: '1877', icon: '🔢', era: 2, sec: 7, title: 'Boltzmann counts', text: 'Ludwig Boltzmann links entropy to the number of microscopic arrangements that look the same from outside.' },
      { year: '1884', icon: '📖', era: 2, sec: 7, title: '“Statistical mechanics”', text: 'Josiah Willard Gibbs coins the name statistical mechanics; his 1902 book sets out the ensembles still used today.' },
      { year: '1890', icon: '🌀', era: 2, sec: 6, title: 'Sensitive dependence', text: 'Henri Poincaré discovers that tiny differences in starting conditions can grow without limit, the seed of chaos theory.' },
      { year: '1905–08', icon: '🔬', era: 1, sec: 4, title: 'Atoms confirmed', text: 'Einstein explains Brownian motion statistically, and Jean Perrin’s experiments confirm it, settling the reality of atoms.' }
    ]);
  };

  /* Coins: the binomial distribution sharpens as N grows */
  FIG['fig-sm-coins'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS_ = [1, 2, 4, 10, 20, 50, 100, 200, 500, 1000, 10000], ni = 4, last = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'sm-coin-n', label: 'Number of coins N', min: 0, max: NS_.length - 1, step: 1, value: ni, onChange: function (v) { ni = v; last = null; draw(); } });
    sl.element.parentNode.querySelector('.fig-control-value').textContent = NS_[ni];
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Flip all N coins', onClick: function () { var N = NS_[ni], h = 0; for (var i = 0; i < N; i++) if (Math.random() < 0.5) h++; last = h / N; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var N = NS_[ni];
      sl.element.parentNode.querySelector('.fig-control-value').textContent = N.toLocaleString('en-GB');
      var c = C(), A = newSVG(svgWrap, container, 240, 'Probability of each fraction of heads'), svg = A.svg, fs = A.fs, W = A.W;
      var probs = [], pmax = 0;
      for (var k = 0; k <= N; k++) { var p = Math.exp(lnChoose(N, k) - N * Math.LN2); probs.push(p); if (p > pmax) pmax = p; }
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 196, x0: 0, x1: 1, y0: 0, y1: 1.05, xt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), yt: [], xl: 'fraction of coins showing heads', yl: 'probability (scaled)' });
      var bw = Math.max(1, (F.X(1) - F.X(0)) / (N + 1) - (N < 60 ? 2 : 0));
      if (N <= 400) {
        probs.forEach(function (p, k) { var x = F.X(k / N); el('rect', { x: x - bw / 2, y: F.Y(p / pmax), width: bw, height: F.Y(0) - F.Y(p / pmax), fill: BLUE, opacity: 0.7 }, svg); });
      } else {
        var pts = []; probs.forEach(function (p, k) { if (p / pmax > 1e-4 || k % 50 === 0) pts.push([F.X(k / N), F.Y(p / pmax)]); });
        line(svg, pts, BLUE, 2);
      }
      if (last !== null) { el('line', { x1: F.X(last), y1: 12, x2: F.X(last), y2: 196, stroke: AMBER, 'stroke-width': 2.5 }, svg); txt(svg, F.X(last), 24, 'your flip', { size: fs(10), fill: AMBER, anchor: last > 0.8 ? 'end' : 'start' }); }
      var sd = 0.5 / Math.sqrt(N);
      out.innerHTML = 'With <strong>N = ' + N.toLocaleString('en-GB') + '</strong> coins there are 2<sup>N</sup> equally likely microstates. The fraction of heads has standard deviation <strong>' + sig(sd * 100, 2) + ' %</strong> (= 0.5/√N). Chance that every coin lands heads: <strong>' + (N <= 30 ? '1 in ' + Math.pow(2, N).toLocaleString('en-GB') : '1 in ' + pow10(Math.floor(N * Math.log10(2)))) + '</strong>.' +
        (last !== null ? ' Your flip gave ' + sig(last * 100, 3) + ' % heads.' : '') + NOTE + 'Bars are scaled so the tallest is the same height; what matters is how narrow the peak becomes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Gas box: particles released from the left half */
  FIG['fig-sm-box'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS_ = [10, 30, 100, 300, 1000, 3000], ni = 2, P = [], trace = [], TR = 300;
    var wrap = div('', container), cv;
    function mk() { cv = canvasIn(wrap, container, 300, 'Gas particles spreading through a box, with the fraction in the left half plotted over time'); }
    mk();
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'sm-box-n', label: 'Number of particles', min: 0, max: NS_.length - 1, step: 1, value: ni, onChange: function (v) { ni = v; release(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Start all in the left half', onClick: release });
    var out = div('', container); out.style.cssText = READ_CSS;
    function release() {
      var N = NS_[ni]; P = []; trace = [];
      sl.element.parentNode.querySelector('.fig-control-value').textContent = N.toLocaleString('en-GB');
      for (var i = 0; i < N; i++) { var a = Math.random() * 2 * Math.PI, s = 0.004 + 0.004 * Math.abs(gauss()); P.push([Math.random() * 0.5, Math.random(), s * Math.cos(a), s * Math.sin(a)]); }
    }
    release();
    var lastOut = 0;
    function render(ts) {
      var N = P.length, left = 0;
      for (var i = 0; i < N; i++) {
        var p = P[i]; p[0] += p[2]; p[1] += p[3];
        if (p[0] < 0) { p[0] = -p[0]; p[2] = -p[2]; } if (p[0] > 1) { p[0] = 2 - p[0]; p[2] = -p[2]; }
        if (p[1] < 0) { p[1] = -p[1]; p[3] = -p[3]; } if (p[1] > 1) { p[1] = 2 - p[1]; p[3] = -p[3]; }
        if (p[0] < 0.5) left++;
      }
      var f = left / N; trace.push(f); if (trace.length > TR) trace.shift();
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.clearRect(0, 0, W, H);
      var bs = Math.min(H - 20, W * 0.42), bx = 10, by = 10;
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bs, bs);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = c.faint; ctx.beginPath(); ctx.moveTo(bx + bs / 2, by); ctx.lineTo(bx + bs / 2, by + bs); ctx.stroke(); ctx.setLineDash([]);
      var r = N > 1000 ? 1 : N > 300 ? 1.6 : 2.6;
      ctx.fillStyle = BLUE;
      for (var j = 0; j < N; j++) { ctx.beginPath(); ctx.arc(bx + P[j][0] * bs, by + P[j][1] * bs, r, 0, 6.2832); ctx.fill(); }
      var gx = bx + bs + 40, gw = W - gx - 12, gy = by, gh = bs;
      ctx.strokeStyle = c.border; ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'right';
      [[1, '100%'], [0.5, '50%'], [0, '0%']].forEach(function (t) { var y = gy + gh - t[0] * gh; ctx.fillText(t[1], gx - 4, y + 4); });
      ctx.setLineDash([3, 3]); ctx.strokeStyle = c.faint; ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke(); ctx.setLineDash([]);
      var sd = 0.5 / Math.sqrt(N); ctx.fillStyle = 'rgba(37,99,235,0.12)'; ctx.fillRect(gx, gy + gh / 2 - 2 * sd * gh, gw, 4 * sd * gh);
      ctx.beginPath();
      for (var k = 0; k < trace.length; k++) { var x = gx + k * gw / (TR - 1), y = gy + gh - trace[k] * gh; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.strokeStyle = AMBER; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = c.ink2; ctx.fillText('fraction in left half', gx + 6, gy + 14);
      if (!ts || ts - lastOut > 300) {
        lastOut = ts || 0;
        out.innerHTML = 'Now <strong>' + Math.round(f * 100) + ' %</strong> of the ' + N.toLocaleString('en-GB') + ' particles are in the left half. At equilibrium the fraction wobbles around 50 % with a standard deviation of <strong>' + sig(sd * 100, 2) + ' %</strong> (shaded band: ±2 standard deviations). The chance of finding them all back in the left half at a random moment is 1 in 2<sup>' + N + '</sup>.' + NOTE + 'Each particle moves on its own; nothing pushes them to spread out. Spreading happens simply because there are vastly more spread-out arrangements.</span>';
      }
    }
    FIG.animate(figEl, render);
    render(0);
    onResize(function () { mk(); render(0); });
  };

  /* Molecular speeds and planetary escape */
  var GASES = [['H₂', 2.016], ['He', 4.003], ['H₂O', 18.02], ['N₂', 28.01], ['O₂', 32.00], ['CO₂', 44.01], ['Xe', 131.3]];
  var PLANETS = [['Earth', 11.19, 1000], ['Moon', 2.38, 390], ['Mars', 5.03, 300], ['Jupiter', 59.5, 1000]];
  FIG['fig-sm-speeds'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 300, pi = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-sp-t', label: 'Temperature', min: 50, max: 2000, step: 10, value: T, unit: 'K', onChange: function (v) { T = v; draw(); } });
    choices(container, PLANETS.map(function (p) { return p[0]; }), 0, function (i) { pi = i; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function vrms(M) { return Math.sqrt(3 * KB * T / (M * AMU)); }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || 700) < 520, A = newSVG(svgWrap, container, GASES.length * 30 + 50, 'Root-mean-square speeds of gas molecules'), svg = A.svg, fs = A.fs, W = A.W;
      var labW = 46, vmax = 6000, line6 = PLANETS[pi][1] * 1000 / 6;
      var F = frame(svg, c, fs, { L: labW, R: W - 14, T: 6, B: GASES.length * 30 + 8, x0: 0, x1: vmax, y0: 0, y1: 1, xt: ticks(0, vmax, narrow ? 2000 : 1000, function (v) { return (v / 1000) + ' km/s'; }), yt: [], grid: true });
      GASES.forEach(function (g, i) {
        var v = vrms(g[1]), y = 12 + i * 30, col = v < line6 ? GREEN : RED;
        txt(svg, labW - 6, y + 13, g[0], { anchor: 'end', size: fs(10.5), fill: c.ink2 });
        el('rect', { x: labW, y: y, width: Math.max(1, Math.min(F.X(v), W - 14) - labW), height: 18, rx: 3, fill: col, opacity: 0.75 }, svg);
        txt(svg, Math.min(F.X(v), W - 60) + 4, y + 13, Math.round(v) + ' m/s', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      });
      if (line6 <= vmax) {
        el('line', { x1: F.X(line6), y1: 4, x2: F.X(line6), y2: GASES.length * 30 + 8, stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 3' }, svg);
      }
      var lost = GASES.filter(function (g) { return vrms(g[1]) >= line6; }).map(function (g) { return g[0]; });
      out.innerHTML = 'At ' + T + ' K, temperature fixes the average kinetic energy ½m⟨v²⟩ = (3/2)kT, so light molecules move fastest: v<sub>rms</sub> = √(3kT/m). ' +
        'Dashed line: one-sixth of ' + PLANETS[pi][0] + '’s escape speed (' + PLANETS[pi][1] + ' km/s)' + (line6 > vmax ? ', off the scale' : '') + '. A rule of thumb says gases faster than this (red) leak away over billions of years: <strong>' + (lost.length ? lost.join(', ') : 'none') + '</strong>.' +
        NOTE + 'The upper atmosphere, where escape happens, is much hotter than the surface: about ' + PLANETS[pi][2] + ' K for ' + PLANETS[pi][0] + '. Try that temperature.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Chaos: a Lorentz gas (particle among fixed discs), two copies */
  FIG['fig-sm-chaos'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 0.34, eps = 1e-10, A, B, trA, trB, sep, steps, tCol;
    var wrap = div('', container), cv;
    function mk() { cv = canvasIn(wrap, container, 300, 'Two particles bouncing among fixed discs, starting almost identically, and the growth of the distance between them'); }
    mk();
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'sm-ch-e', label: 'Initial difference in angle (log₁₀ radians)', min: -14, max: -2, step: 1, value: -10, onChange: function (v) { eps = Math.pow(10, v); reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Restart', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      var a0 = 0.4 + Math.random() * 0.5;
      A = { x: 0.02, y: 0.13, vx: Math.cos(a0), vy: Math.sin(a0) };
      B = { x: 0.02, y: 0.13, vx: Math.cos(a0 + eps), vy: Math.sin(a0 + eps) };
      trA = []; trB = []; sep = []; steps = 0; tCol = 0;
    }
    function advance(p, L) {
      var left = L;
      while (left > 1e-12) {
        var best = Infinity, bc = null;
        var x0 = Math.min(p.x, p.x + p.vx * left), x1 = Math.max(p.x, p.x + p.vx * left), y0 = Math.min(p.y, p.y + p.vy * left), y1 = Math.max(p.y, p.y + p.vy * left);
        for (var i = Math.floor(x0) - 1; i <= Math.floor(x1) + 1; i++) for (var j = Math.floor(y0) - 1; j <= Math.floor(y1) + 1; j++) {
          var cx = i + 0.5, cy = j + 0.5, dx = p.x - cx, dy = p.y - cy, b = dx * p.vx + dy * p.vy;
          if (b >= 0) continue;
          var cc = dx * dx + dy * dy - R * R, disc = b * b - cc;
          if (disc <= 0) continue;
          var t = -b - Math.sqrt(disc);
          if (t > 1e-12 && t < best) { best = t; bc = [cx, cy]; }
        }
        if (best <= left) {
          p.x += p.vx * best; p.y += p.vy * best; left -= best;
          var nx = (p.x - bc[0]) / R, ny = (p.y - bc[1]) / R, d = p.vx * nx + p.vy * ny;
          p.vx -= 2 * d * nx; p.vy -= 2 * d * ny;
          if (p === A) tCol++;
        } else { p.x += p.vx * left; p.y += p.vy * left; left = 0; }
      }
    }
    reset();
    var lastOut = 0;
    function render(ts) {
      for (var s = 0; s < 3; s++) {
        advance(A, 0.05); advance(B, 0.05); steps++;
        trA.push([A.x, A.y]); trB.push([B.x, B.y]); if (trA.length > 260) { trA.shift(); trB.shift(); }
        var d = Math.hypot(A.x - B.x, A.y - B.y); sep.push(Math.max(d, 1e-16)); if (sep.length > 400) sep.shift();
      }
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.clearRect(0, 0, W, H);
      var vw = Math.min(W * 0.5, H - 20), cells = 4, sc = vw / cells, ox = 10, oy = 10;
      ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, vw, vw); ctx.clip();
      var camx = A.x - cells / 2, camy = A.y - cells / 2;
      ctx.fillStyle = c.raised; ctx.strokeStyle = c.faint; ctx.lineWidth = 1;
      for (var i = Math.floor(camx) - 1; i <= Math.floor(camx) + cells + 1; i++) for (var j = Math.floor(camy) - 1; j <= Math.floor(camy) + cells + 1; j++) {
        ctx.beginPath(); ctx.arc(ox + (i + 0.5 - camx) * sc, oy + (j + 0.5 - camy) * sc, R * sc, 0, 6.2832); ctx.fill(); ctx.stroke();
      }
      function trail(tr, col) { ctx.beginPath(); tr.forEach(function (q, k) { var x = ox + (q[0] - camx) * sc, y = oy + (q[1] - camy) * sc; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke(); }
      trail(trB, AMBER); trail(trA, BLUE);
      ctx.restore();
      ctx.strokeStyle = c.muted; ctx.strokeRect(ox, oy, vw, vw);
      var gx = ox + vw + 46, gw = W - gx - 10, gy = oy, gh = vw;
      ctx.strokeStyle = c.border; ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'right';
      function Ys(v) { return gy + gh - (Math.log10(v) + 15) / 16 * gh; }
      [-15, -10, -5, 0].forEach(function (e) { ctx.fillText('10' + sup(e), gx - 4, Ys(Math.pow(10, e)) + 4); });
      ctx.beginPath(); sep.forEach(function (v, k) { var x = gx + k * gw / 399, y = Math.max(gy, Ys(Math.min(v, 1))); if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = c.ink2; ctx.fillText('distance between the two particles', gx + 6, gy + 14);
      if (!ts || ts - lastOut > 300) {
        lastOut = ts || 0;
        var d = sep[sep.length - 1];
        out.innerHTML = 'The blue and amber particles started at the same point with directions differing by <strong>10' + sup(Math.round(Math.log10(eps))) + ' radians</strong>. After ' + tCol + ' collisions they are <strong>' + sci(d, 2) + '</strong> apart (in units of the disc spacing)' + (d > 0.3 ? ': the two histories now have nothing in common.' : '.') +
          NOTE + 'On the log scale the distance climbs in a roughly straight line: errors grow exponentially, multiplying at each curved bounce. That is why predicting individual molecules is hopeless, but statistics works.</span>';
      }
    }
    FIG.animate(figEl, render);
    render(0);
    onResize(function () { mk(); render(0); });
  };

  FIG['fig-quiz-sm1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A macrostate of a gas is described by…', options: ['The position and velocity of every molecule', 'A few bulk quantities such as pressure, volume, temperature and number of molecules', 'The colour of the gas', 'The path of one molecule'], answer: 1, explanation: 'Each macrostate corresponds to an enormous number of microstates.' },
      { question: 'For N independent coin flips, the standard deviation of the fraction of heads is…', options: ['0.5', '0.5/N', '0.5/√N', '√N'], answer: 2, explanation: 'Relative fluctuations shrink as 1/√N.' },
      { question: 'Roughly how many molecules are in one litre of air at room conditions?', options: ['10¹⁰', '2.5 × 10²²', '6 × 10²³ exactly', '10⁴⁰'], answer: 1, explanation: 'n = P/kT ≈ 2.5 × 10²⁵ per cubic metre.' },
      { question: 'In kinetic theory, temperature measures…', options: ['The total energy of the gas', 'The average kinetic energy per molecule: ½m⟨v²⟩ = (3/2)kT', 'The speed of the fastest molecule', 'The amount of heat in the gas'], answer: 1, explanation: 'Clausius and Maxwell linked pressure and temperature to molecular motion.' },
      { question: 'At the same temperature, which molecules move fastest on average?', options: ['Xenon', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], answer: 3, explanation: 'v_rms = √(3kT/m): the lightest move fastest.' },
      { question: 'Why can’t we predict a gas by computing every molecule’s motion?', options: ['Newton’s laws do not apply to molecules', 'There are too many molecules and tiny errors grow exponentially (chaos)', 'Molecules do not move', 'Computers cannot add'], answer: 1, explanation: 'Both the numbers and the sensitivity to initial conditions defeat direct prediction.' },
      { question: 'The fundamental postulate of statistical mechanics says that, for an isolated system in equilibrium…', options: ['All microstates with the right energy are equally likely', 'Only the lowest-energy microstate occurs', 'Molecules stop moving', 'Entropy is zero'], answer: 0, explanation: 'Equal a priori probabilities.' },
      { question: 'Who first explained gas pressure as molecular impacts on the walls?', options: ['Newton', 'Daniel Bernoulli', 'Gibbs', 'Einstein'], answer: 1, explanation: 'In Hydrodynamica (1738).' },
      { question: 'The mean free path of a nitrogen molecule in air at room conditions is about…', options: ['1 mm', '70 nm', '0.1 nm', '1 km'], answer: 1, explanation: 'About 70 nm; molecules collide billions of times a second.' },
      { question: 'Does a single molecule have a temperature?', options: ['Yes, set by its speed', 'Not really: temperature describes a distribution of many particles in equilibrium', 'Only in summer', 'Yes, always 0 K'], answer: 1, explanation: 'Temperature is a statistical property.' }
    ]);
  };

})();
