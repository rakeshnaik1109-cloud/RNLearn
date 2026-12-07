/* ==========================================================================
   RNLearn — Entropy as Information (Counting the Ways, Part 9)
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

  var SM_PART = 9;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'The demon', color: RED },
      { name: 'Information theory', color: BLUE },
      { name: 'The physics of information', color: GREEN }
    ], [
      { year: '1867', icon: '😈', era: 0, sec: 6, title: 'Maxwell’s sorting being', text: 'In a letter to Peter Guthrie Tait, James Clerk Maxwell imagines a tiny being that sorts fast and slow molecules and seems to defeat the second law. He publishes the idea in 1871.' },
      { year: '1874', icon: '🏷️', era: 0, sec: 6, title: 'Kelvin names it', text: 'William Thomson (Lord Kelvin) calls Maxwell’s being a “demon”, in the old sense of a helper spirit, not an evil one.' },
      { year: '1902', icon: '📘', era: 1, sec: 3, title: 'Gibbs entropy', text: 'J. Willard Gibbs writes entropy in terms of probabilities: S = −k Σ p ln p.' },
      { year: '1928', icon: '📡', era: 1, sec: 4, title: 'Hartley’s information', text: 'Ralph Hartley at Bell Labs measures information by the logarithm of the number of possible messages.' },
      { year: '1929', icon: '⚙️', era: 0, sec: 6, title: 'Szilard’s engine', text: 'Leo Szilard reduces the demon to a single molecule and argues that gaining one bit of information must cost at least k ln 2 of entropy.' },
      { year: '1948', icon: '📶', era: 1, sec: 4, title: 'Shannon’s theory', text: 'Claude Shannon publishes “A Mathematical Theory of Communication”, defining entropy as the average information per symbol.' },
      { year: '1957', icon: '🎯', era: 1, sec: 5, title: 'Jaynes’s maximum entropy', text: 'Edwin Jaynes argues that statistical mechanics is a form of inference: choose the distribution with the most entropy consistent with what you know.' },
      { year: '1961', icon: '💾', era: 2, sec: 6, title: 'Landauer’s principle', text: 'Rolf Landauer at IBM shows that erasing one bit must dissipate at least kT ln 2 of heat.' },
      { year: '1982', icon: '🔁', era: 2, sec: 6, title: 'Bennett exorcises the demon', text: 'Charles Bennett shows that measurement can be done without cost; the demon pays when it erases its memory.' },
      { year: '2012', icon: '🔬', era: 2, sec: 6, title: 'Landauer measured', text: 'Antoine Bérut and colleagues erase a one-bit memory made of a trapped glass bead and measure heat approaching kT ln 2.' }
    ]);
  };

  function H2(p) { return p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)); }

  /* Entropy of a biased coin */
  FIG['fig-sm-shannon'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var p = 0.5, flips = '';
    var svgWrap = div('', container);
    var seq = div('', container); seq.style.cssText = 'font-family:var(--font-mono, monospace);font-size:0.95rem;letter-spacing:0.12em;word-break:break-all;line-height:1.5;padding:0.5rem 0.2rem;color:var(--ink-secondary);';
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-sh-p', label: 'Probability of heads p', min: 0, max: 1, step: 0.01, value: p, onChange: function (v) { p = v; roll(); draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Flip again', onClick: function () { roll(); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function roll() { flips = ''; for (var i = 0; i < 60; i++) flips += Math.random() < p ? 'H' : 'T'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The entropy of a coin against the probability of heads'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 46, R: W - 12, T: 12, B: 188, x0: 0, x1: 1, y0: 0, y1: 1.08, xt: ticks(0, 1, 0.1, function (v) { return sig(v, 2); }), yt: ticks(0, 1, 0.25, function (v) { return sig(v, 2); }), xl: 'probability of heads p', yl: 'entropy H (bits)' });
      var pts = []; for (var i = 0; i <= 200; i++) { var q = i / 200; pts.push([F.X(q), F.Y(H2(q))]); }
      line(svg, pts, BLUE, 2.4);
      var h = H2(p);
      el('line', { x1: F.X(p), y1: F.Y(0), x2: F.X(p), y2: F.Y(h), stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
      el('circle', { cx: F.X(p), cy: F.Y(h), r: 6, fill: AMBER }, svg);
      txt(svg, F.X(p) + (p > 0.7 ? -10 : 10), F.Y(h) - 10, 'H = ' + h.toFixed(3) + ' bits', { anchor: p > 0.7 ? 'end' : 'start', size: fs(10), fill: AMBER, weight: 700 });
      var nH = (flips.match(/H/g) || []).length;
      seq.innerHTML = flips.replace(/H/g, '<span style="color:' + BLUE + ';font-weight:700;">H</span>');
      out.innerHTML = 'A coin with p = ' + sig(p, 2) + ' has entropy <strong>' + h.toFixed(3) + ' bits per flip</strong>; this sample has ' + nH + ' heads in 60. On average, a long record of such flips could be compressed to about <strong>' + Math.ceil(60 * h) + ' bits</strong> instead of 60.' +
        NOTE + 'H = −p log<sub>2</sub> p − (1 − p) log<sub>2</sub>(1 − p) measures surprise: a fair coin is maximally unpredictable (1 bit), while a coin that almost always lands heads tells you almost nothing new each time, so its record is highly compressible.</span>';
    }
    roll(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Letter statistics of a text */
  FIG['fig-sm-textentropy'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SAMPLE = 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way.';
    var ta = document.createElement('textarea');
    ta.value = SAMPLE; ta.rows = 4; ta.setAttribute('aria-label', 'Text to analyse');
    ta.style.cssText = 'width:100%;box-sizing:border-box;font-family:var(--font-sans);font-size:0.92rem;line-height:1.45;padding:0.6rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface);color:var(--ink);resize:vertical;margin-bottom:0.5rem;';
    container.appendChild(ta);
    var row = div('', container); row.style.cssText = ROW_CSS;
    FIG.button(row, { label: 'Dickens', onClick: function () { ta.value = SAMPLE; draw(); } });
    FIG.button(row, { label: 'Repetitive', onClick: function () { ta.value = 'abab abab abab abab abab abab abab abab abab abab abab abab abab abab abab abab abab abab'; draw(); } });
    FIG.button(row, { label: 'Random letters', onClick: function () { var s = '', a = 'abcdefghijklmnopqrstuvwxyz '; for (var i = 0; i < 400; i++) s += a[(Math.random() * 27) | 0]; ta.value = s; draw(); } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    ta.addEventListener('input', function () { draw(); });
    function clean(s) { return s.toLowerCase().replace(/[^a-z]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    function ent(counts, n) { var h = 0; for (var k in counts) { var q = counts[k] / n; h -= q * Math.log2(q); } return h; }
    function draw() {
      var c = C(), s = clean(ta.value), n = s.length, cnt = {}, pairs = {}, i;
      for (i = 0; i < n; i++) cnt[s[i]] = (cnt[s[i]] || 0) + 1;
      for (i = 0; i + 1 < n; i++) { var k = s.substr(i, 2); pairs[k] = (pairs[k] || 0) + 1; }
      var firsts = {}; for (i = 0; i + 1 < n; i++) firsts[s[i]] = (firsts[s[i]] || 0) + 1;
      var h1 = n ? ent(cnt, n) : 0, hc = n > 1 ? ent(pairs, n - 1) - ent(firsts, n - 1) : 0;
      var A = newSVG(svgWrap, container, 200, 'Frequencies of the 26 letters and the space in the text'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 40, R = W - 8, T = 12, B = 168, keys = ' abcdefghijklmnopqrstuvwxyz'.split(''), maxq = 0.05;
      keys.forEach(function (k) { if (n) maxq = Math.max(maxq, (cnt[k] || 0) / n); });
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: 27, y0: 0, y1: maxq * 1.08, yt: ticks(0, maxq, maxq > 0.3 ? 0.1 : 0.05, function (v) { return Math.round(v * 100) + '%'; }), yl: 'frequency' });
      var bw = (R - L) / 27;
      keys.forEach(function (k, j) {
        var q = n ? (cnt[k] || 0) / n : 0;
        el('rect', { x: F.X(j) + bw * 0.12, y: F.Y(q), width: bw * 0.76, height: F.Y(0) - F.Y(q), fill: j === 0 ? AMBER : BLUE, rx: 1.5 }, svg);
        txt(svg, F.X(j + 0.5), B + 13, j === 0 ? '␣' : k, { size: fs(9), fill: c.muted });
      });
      out.innerHTML = n < 2 ? 'Type some text to analyse.' : n + ' characters. Letter-by-letter entropy: <strong>' + h1.toFixed(2) + ' bits</strong> per character (maximum log<sub>2</sub> 27 = 4.75 bits if all 27 symbols were equally likely). Knowing the previous character, the uncertainty drops to about <strong>' + hc.toFixed(2) + ' bits</strong>.' +
        NOTE + 'English is far from random: “e” and space are common, “q” is almost always followed by “u”. Shannon estimated that when all the context is used, English carries only about one bit per letter. Short texts underestimate the second figure, because many letter pairs appear only once.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Maximum entropy: Jaynes's loaded die */
  FIG['fig-sm-maxent'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mu = 4.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-me-mu', label: 'Known average roll', min: 1.05, max: 5.95, step: 0.05, value: mu, onChange: function (v) { mu = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function solve(m) {
      function mean(x) { var z = 0, s = 0; for (var i = 1; i <= 6; i++) { var w = Math.pow(x, i); z += w; s += i * w; } return s / z; }
      var lo = 1e-6, hi = 1e6;
      for (var k = 0; k < 200; k++) { var md = Math.sqrt(lo * hi); if (mean(md) < m) lo = md; else hi = md; }
      var x = Math.sqrt(lo * hi), z = 0, p = [];
      for (var i = 1; i <= 6; i++) { p.push(Math.pow(x, i)); z += Math.pow(x, i); }
      return { x: x, p: p.map(function (v) { return v / z; }) };
    }
    function draw() {
      var c = C(), r = solve(mu), H = 0;
      r.p.forEach(function (q) { if (q > 0) H -= q * Math.log2(q); });
      var A = newSVG(svgWrap, container, 230, 'The maximum-entropy probabilities of the six faces of a die with a given average'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 46, R: W - 12, T: 14, B: 190, x0: 0.5, x1: 6.5, y0: 0, y1: 1, xt: [], yt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), yl: 'probability' });
      var bw = (F.X(1.5) - F.X(0.5)) * 0.62;
      el('line', { x1: F.X(0.5), y1: F.Y(1 / 6), x2: F.X(6.5), y2: F.Y(1 / 6), stroke: c.muted, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, F.X(0.52), F.Y(1 / 6) - 5, 'fair die (1/6)', { anchor: 'start', size: fs(9), fill: c.muted });
      r.p.forEach(function (q, i) {
        el('rect', { x: F.X(i + 1) - bw / 2, y: F.Y(q), width: bw, height: F.Y(0) - F.Y(q), fill: GREEN, rx: 2 }, svg);
        txt(svg, F.X(i + 1), F.Y(q) - 5, (q * 100).toFixed(1) + '%', { size: fs(9.5), fill: c.ink2, weight: 600 });
        txt(svg, F.X(i + 1), 205, String(i + 1), { size: fs(11), fill: c.ink2, weight: 700 });
      });
      el('line', { x1: F.X(mu), y1: 14, x2: F.X(mu), y2: 190, stroke: AMBER, 'stroke-width': 1.5 }, svg);
      txt(svg, F.X(mu), 222, 'average ' + sig(mu, 3), { size: fs(9.5), fill: AMBER, weight: 700 });
      out.innerHTML = 'Given only that the average roll is ' + sig(mu, 3) + ', the least-biased assignment is p<sub>i</sub> ∝ x<sup>i</sup> with x = <strong>' + sig(r.x, 4) + '</strong>. Its entropy is <strong>' + H.toFixed(3) + ' bits</strong>, compared with log<sub>2</sub> 6 = 2.585 bits for a fair die.' +
        NOTE + 'Writing x = e<sup>−λ</sup>, this is p<sub>i</sub> ∝ e<sup>−λi</sup>: exactly the Boltzmann distribution, with the face number playing the role of energy. Fixing an average energy and maximising entropy is all it takes to derive the Boltzmann distribution.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Szilard engine */
  FIG['fig-sm-szilard'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var step = 0, side = 1, mol = { x: 0.3, y: 0.5, vx: 0.011, vy: 0.008 }, piston = 0.5, mem = '?';
    var STEPS = [
      ['Start', 'One molecule wanders through the whole box at temperature T. The demon’s one-bit memory is blank (state “0”, its standard state).'],
      ['Insert partition', 'A thin partition slides into the middle. This costs no work. The molecule is now trapped in one half, but nobody knows which.'],
      ['Measure', 'The demon looks and records which side the molecule is on: “L” or “R”. Bennett showed this can, in principle, be done without dissipating any energy.'],
      ['Expand', 'The demon turns the partition into a piston on the correct side. The molecule pushes it to the wall, absorbing heat kT ln 2 from the surroundings and doing the same amount of work, enough to lift a tiny weight.'],
      ['Erase memory', 'To run again, the demon must reset its memory to its standard state. Landauer’s principle: erasing one bit releases at least kT ln 2 of heat. The books balance and the second law survives.']
    ];
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var nextB = FIG.button(row, { label: 'Next step', onClick: function () { advance(); } });
    FIG.button(row, { label: 'Reset', onClick: function () { step = 0; piston = 0.5; mem = '0'; write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    mem = '0';
    function advance() {
      step = (step + 1) % 5;
      if (step === 0) { piston = 0.5; mem = '0'; }
      if (step === 1) { side = mol.x < 0.5 ? 0 : 1; piston = 0.5; }
      if (step === 2) mem = side ? 'R' : 'L';
      if (step === 4) mem = '0';
      write();
    }
    function write() {
      var ledger = ['', '', '', 'Work extracted: kT ln 2 ≈ ' + (KB * 300 * Math.LN2).toExponential(2).replace('e-', ' × 10<sup>−') + '</sup> J at 300 K.', 'Net: work out kT ln 2, heat out ≥ kT ln 2 at erasure. No free lunch.'][step];
      out.innerHTML = '<strong>Step ' + (step + 1) + ' of 5: ' + STEPS[step][0] + '.</strong> ' + STEPS[step][1] + (ledger ? NOTE + ledger + '</span>' : '');
      var lbl = STEPS[(step + 1) % 5][0];
      nextB.textContent = step === 4 ? 'Start again' : 'Next: ' + lbl;
    }
    var parts = null;
    function build() {
      var c = C(), A = newSVG(svgWrap, container, 210, 'A box containing one molecule, a partition that becomes a piston, and the demon’s one-bit memory'), svg = A.svg, fs = A.fs, W = A.W;
      var bw = Math.min(W - 130, 440), bx = 10, by = 20, bh = 160;
      el('rect', { x: bx, y: by, width: bw, height: bh, fill: c.surface, stroke: c.ink2, 'stroke-width': 2.5, rx: 4 }, svg);
      var part = el('rect', { x: 0, y: by + 2, width: 6, height: bh - 4, fill: AMBER, rx: 2 }, svg);
      var dot = el('circle', { r: 8, fill: RED }, svg);
      var mx = bx + bw + 24;
      txt(svg, mx + 40, by + 18, 'memory', { size: fs(10), fill: c.muted });
      el('rect', { x: mx, y: by + 28, width: 80, height: 60, fill: c.raised, stroke: c.border, 'stroke-width': 1.5, rx: 6 }, svg);
      var memT = txt(svg, mx + 40, by + 70, '0', { size: fs(26), fill: PURPLE, weight: 700 });
      var heat = txt(svg, mx + 40, by + 120, '', { size: fs(10), fill: c.ink2, weight: 600 });
      parts = { bx: bx, by: by, bw: bw, bh: bh, part: part, dot: dot, memT: memT, heat: heat };
    }
    function frameStep() {
      if (!parts) return;
      var P = parts, lo = 0, hi = 1, pw = 6 / P.bw;
      if (step === 1 || step === 2) { if (side === 0) hi = 0.5 - pw / 2; else lo = 0.5 + pw / 2; }
      if (step === 3) {
        if (side === 0) { piston = Math.min(1, piston + 0.004); hi = piston - pw / 2; }
        else { piston = Math.max(0, piston - 0.004); lo = piston + pw / 2; }
      }
      var r = 9 / P.bw, ry = 9 / P.bh;
      mol.x += mol.vx; mol.y += mol.vy;
      if (mol.x < lo + r) { mol.x = lo + r; mol.vx = Math.abs(mol.vx); }
      if (mol.x > hi - r) { mol.x = hi - r; mol.vx = -Math.abs(mol.vx); }
      if (mol.y < ry) { mol.y = ry; mol.vy = Math.abs(mol.vy); }
      if (mol.y > 1 - ry) { mol.y = 1 - ry; mol.vy = -Math.abs(mol.vy); }
      P.dot.setAttribute('cx', P.bx + mol.x * P.bw); P.dot.setAttribute('cy', P.by + mol.y * P.bh);
      var showPart = step >= 1 && step <= 3 && !(step === 3 && (piston >= 0.999 || piston <= 0.001));
      P.part.setAttribute('x', P.bx + (step === 3 ? piston : 0.5) * P.bw - 3);
      P.part.setAttribute('visibility', showPart ? 'visible' : 'hidden');
      P.memT.textContent = mem;
      P.heat.textContent = step === 3 ? 'heat in: kT ln 2' : step === 4 ? 'heat out: ≥ kT ln 2' : '';
    }
    build(); write(); frameStep();
    FIG.animate(figEl, frameStep);
    onResize(function () { build(); frameStep(); });
    onTheme(function () { build(); frameStep(); });
  };

  FIG['fig-quiz-sm9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Shannon entropy of a fair coin is…', options: ['0 bits', '0.5 bits', '1 bit', '2 bits'], answer: 2, explanation: 'Two equally likely outcomes: log₂ 2 = 1 bit.' },
      { question: 'A coin that lands heads 90 % of the time has entropy…', options: ['0.9 bits', 'About 0.47 bits', '1 bit', '0.1 bits'], answer: 1, explanation: '−0.9 log₂ 0.9 − 0.1 log₂ 0.1 ≈ 0.469 bits.' },
      { question: 'Gibbs entropy S = −k Σ p ln p reduces to Boltzmann’s S = k ln Ω when…', options: ['All Ω microstates are equally likely', 'The temperature is zero', 'There is one microstate', 'Never'], answer: 0, explanation: 'With p = 1/Ω for every state, the sum gives k ln Ω.' },
      { question: 'The principle of maximum entropy says to choose the distribution that…', options: ['Is most likely to be right by luck', 'Has the most entropy consistent with what you know', 'Has the least entropy', 'Is uniform regardless of data'], answer: 1, explanation: 'Jaynes, 1957: it assumes nothing beyond the constraints.' },
      { question: 'Maximising entropy with a fixed average energy gives…', options: ['A uniform distribution', 'A Gaussian', 'The Boltzmann distribution', 'A power law'], answer: 2, explanation: 'p ∝ e^(−βE), with β set by the average.' },
      { question: 'In Szilard’s engine, one bit of information lets you extract at most…', options: ['kT', 'kT ln 2 of work', 'Unlimited work', 'No work'], answer: 1, explanation: 'Isothermal expansion of one molecule from half the box to the whole box.' },
      { question: 'According to Landauer and Bennett, the demon’s unavoidable cost comes from…', options: ['Measuring the molecule', 'Opening the door', 'Erasing its memory', 'Being made of atoms'], answer: 2, explanation: 'Measurement can be reversible; erasure cannot.' },
      { question: 'The minimum heat to erase one bit at room temperature (300 K) is about…', options: ['3 × 10⁻²¹ J', '1 J', '1 eV', '10⁻⁹ J'], answer: 0, explanation: 'kT ln 2 = 1.38 × 10⁻²³ × 300 × 0.693 ≈ 2.9 × 10⁻²¹ J.' },
      { question: 'Cross-entropy loss in machine learning is minimised when…', options: ['The model is always certain', 'The model’s probabilities match the data distribution', 'The model outputs uniform probabilities', 'The learning rate is zero'], answer: 1, explanation: 'The excess over the data entropy is the KL divergence, which is zero only when the two match.' },
      { question: 'Shannon estimated the information content of English at roughly…', options: ['4.75 bits per letter', 'About 1 bit per letter', '8 bits per letter', '0 bits per letter'], answer: 1, explanation: 'Context makes English highly predictable.' }
    ]);
  };

})();
