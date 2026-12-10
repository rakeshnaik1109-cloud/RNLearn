/* ==========================================================================
   RNLearn — Free Energy and Equilibrium (Counting the Ways, Part 5)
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

  var SM_PART = 5;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Thermodynamics of change', color: AMBER },
      { name: 'Chemical equilibrium', color: GREEN },
      { name: 'Molecules of life', color: PURPLE }
    ], [
      { year: '1834', icon: '♨️', era: 0, sec: 7, title: 'Clapeyron’s equation', text: 'Émile Clapeyron relates the slope of the boiling curve to the heat of vaporisation; Clausius later puts it on a firm footing.' },
      { year: '1864', icon: '⚖️', era: 1, sec: 5, title: 'Law of mass action', text: 'Cato Guldberg and Peter Waage in Norway propose that reactions balance when the products of concentrations reach a fixed ratio.' },
      { year: '1876', icon: '📐', era: 0, sec: 3, title: 'Gibbs on equilibrium', text: 'J. Willard Gibbs begins publishing “On the Equilibrium of Heterogeneous Substances”, introducing chemical potential and the free energy that bears his name.' },
      { year: '1882', icon: '🔋', era: 0, sec: 3, title: '“Free energy”', text: 'Hermann von Helmholtz coins the term free energy: the part of a system’s energy available to do work at constant temperature.' },
      { year: '1884', icon: '🌡️', era: 1, sec: 5, title: 'Van ’t Hoff and Le Chatelier', text: 'Jacobus van ’t Hoff shows how equilibrium constants change with temperature; Henry Le Chatelier states his principle of equilibria pushing back.' },
      { year: '1910', icon: '🩸', era: 2, sec: 6, title: 'The Hill equation', text: 'Archibald Vivian Hill describes the S-shaped oxygen-binding curve of haemoglobin with a cooperativity exponent.' },
      { year: '1918', icon: '🧫', era: 1, sec: 6, title: 'Langmuir’s isotherm', text: 'Irving Langmuir derives how gas molecules occupy sites on a surface, the template for every simple binding curve.' },
      { year: '1961', icon: '🧬', era: 2, sec: 7, title: 'Anfinsen’s refolding', text: 'Christian Anfinsen shows that an unfolded enzyme refolds by itself: the folded shape is set by free energy.' },
      { year: '1969', icon: '❓', era: 2, sec: 9, title: 'Levinthal’s paradox', text: 'Cyrus Levinthal points out that a protein could never find its shape by trying every possibility at random.' },
      { year: '2020', icon: '🤖', era: 2, sec: 9, title: 'AlphaFold', text: 'DeepMind’s AlphaFold 2 predicts protein structures with near-experimental accuracy at the CASP14 assessment.' }
    ]);
  };

  /* Free energy of ice and water */
  FIG['fig-sm-icewater'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var DH = 6010, DS = 22.0, TM = DH / DS, SI = 41.0, SW = SI + DS, T = 263;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-iw-t', label: 'Temperature (K)', min: 243, max: 303, step: 1, value: T, onChange: function (v) { T = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function Gi(t) { return -SI * (t - TM); }
    function Gw(t) { return -SW * (t - TM); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Gibbs free energy of ice and liquid water against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 54, R: W - 12, T: 12, B: 214, x0: 243, x1: 303, y0: -2000, y1: 2000, xt: [[243, '−30 °C'], [253, '−20'], [263, '−10'], [273.15, '0 °C'], [283, '10'], [293, '20'], [303, '30 °C']], yt: ticks(-2000, 2000, 1000, function (v) { return v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v); }), xl: 'temperature', yl: 'G relative to the melting point (J/mol)' });
      var pi = [], pw = [];
      for (var t = 243; t <= 303.01; t += 0.5) { pi.push([F.X(t), F.Y(Gi(t))]); pw.push([F.X(t), F.Y(Gw(t))]); }
      line(svg, pi, BLUE, 2.4); line(svg, pw, TEAL, 2.4, { 'stroke-dasharray': '7 4' });
      el('line', { x1: F.X(TM), y1: 12, x2: F.X(TM), y2: 214, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F.X(248), F.Y(Gi(248)) - 10, 'ice', { size: fs(10.5), fill: BLUE, weight: 700 });
      txt(svg, F.X(248), F.Y(Gw(248)) - 10, 'liquid water', { anchor: 'start', size: fs(10.5), fill: TEAL, weight: 700 });
      el('line', { x1: F.X(T), y1: F.Y(Gi(T)), x2: F.X(T), y2: F.Y(Gw(T)), stroke: AMBER, 'stroke-width': 3 }, svg);
      el('circle', { cx: F.X(T), cy: F.Y(Math.min(Gi(T), Gw(T))), r: 5.5, fill: AMBER }, svg);
      var dG = DH - T * DS, stable = dG > 0 ? 'ice' : dG < 0 ? 'liquid water' : 'both';
      out.innerHTML = 'At ' + T + ' K (' + sig(T - 273.15, 3) + ' °C): melting changes the energy by ΔH = +6,010 J/mol and the entropy term by TΔS = ' + Math.round(T * DS).toLocaleString('en-GB') + ' J/mol, so <strong>ΔG = ΔH − TΔS = ' + (dG > 0 ? '+' : '−') + Math.abs(Math.round(dG)) + ' J/mol</strong>. The stable phase, with the lower G, is <strong>' + stable + '</strong>.' +
        NOTE + 'Melting always costs energy, so at low temperature ice wins. But water has more entropy, and the entropy term grows with temperature. The lines cross at T = ΔH/ΔS = ' + sig(TM, 4) + ' K, the melting point.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* A two-state equilibrium A <-> B */
  FIG['fig-sm-twostate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dG = -5, T = 298;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-ts2-g', label: 'Standard free-energy change ΔG° (kJ/mol)', min: -20, max: 20, step: 0.5, value: dG, onChange: function (v) { dG = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-ts2-t', label: 'Temperature (K)', min: 200, max: 400, step: 5, value: T, onChange: function (v) { T = v; draw(); } });
    var dots = div('', container); dots.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-top:0.6rem;';
    var out = div('', container); out.style.cssText = READ_CSS;
    function fB(g, t) { var K = Math.exp(-g * 1000 / (R_GAS * t)); return K / (1 + K); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Fraction of molecules in form B against the free-energy change of the reaction'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 186, x0: -20, x1: 20, y0: 0, y1: 1, xt: ticks(-20, 20, 5, function (v) { return v > 0 ? '+' + v : String(v); }), yt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), xl: 'ΔG° = G°(B) − G°(A)  (kJ/mol)', yl: 'fraction in form B' });
      [[250, c.faint], [350, c.faint], [T, GREEN]].forEach(function (s, k) {
        var pts = []; for (var i = 0; i <= 200; i++) { var g = -20 + i * 0.2; pts.push([F.X(g), F.Y(fB(g, s[0]))]); }
        line(svg, pts, s[1], k === 2 ? 2.6 : 1.2);
      });
      var f = fB(dG, T);
      el('circle', { cx: F.X(dG), cy: F.Y(f), r: 5.5, fill: AMBER }, svg);
      txt(svg, F.X(20) - 4, F.Y(0.95), 'more B', { anchor: 'end', size: fs(9.5), fill: c.muted });
      txt(svg, F.X(-20) + 4, F.Y(0.05), 'more A', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var nB = Math.round(f * 100), h = '';
      for (var j = 0; j < 100; j++) h += '<span title="' + (j < 100 - nB ? 'A' : 'B') + '" style="width:10px;height:10px;border-radius:50%;background:' + (j < 100 - nB ? BLUE : AMBER) + ';display:inline-block;"></span>';
      dots.innerHTML = h;
      var K = Math.exp(-dG * 1000 / (R_GAS * T));
      out.innerHTML = 'K = [B]/[A] = e<sup>−ΔG°/RT</sup> = <strong>' + (K > 1e4 || K < 1e-3 ? sci(K, 3) : sig(K, 3)) + '</strong>, so at equilibrium <strong>' + (100 - nB) + ' %</strong> of molecules are in form A (blue) and <strong>' + nB + ' %</strong> in form B (amber).' +
        NOTE + 'At room temperature every 5.7 kJ/mol of ΔG° changes K by a factor of 10. Even an “uphill” reaction (ΔG° > 0) makes some product; equilibrium is a balance, never all-or-nothing. Higher temperature flattens the curve.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Binding curves: Langmuir and Hill */
  FIG['fig-sm-binding'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lk = -7, n = 1, lc = -7;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-bd-k', label: 'Dissociation constant K_D (log₁₀ M)', min: -11, max: -3, step: 0.1, value: lk, onChange: function (v) { lk = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-bd-n', label: 'Hill coefficient n', min: 0.5, max: 4, step: 0.1, value: n, onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-bd-c', label: 'Concentration c (log₁₀ M)', min: -12, max: -2, step: 0.1, value: lc, onChange: function (v) { lc = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function th(c, K, nn) { var r = Math.pow(c / K, nn); return r / (1 + r); }
    function unit(m) { var u = [[1e-12, 'pM'], [1e-9, 'nM'], [1e-6, 'µM'], [1e-3, 'mM'], [1, 'M']], best = u[0]; u.forEach(function (x) { if (m >= x[0] * 0.999) best = x; }); return sig(m / best[0], 3) + ' ' + best[1]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Fraction of binding sites occupied against concentration on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 206, x0: 1e-12, x1: 1e-2, y0: 0, y1: 1, logX: true, xt: [[1e-12, '1 pM'], [1e-9, '1 nM'], [1e-6, '1 µM'], [1e-3, '1 mM']], yt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), xl: 'concentration of the binding molecule (logarithmic scale)', yl: 'sites occupied θ' });
      var K = Math.pow(10, lk), cc = Math.pow(10, lc), p1 = [], pn = [];
      for (var i = 0; i <= 300; i++) { var x = Math.pow(10, -12 + 10 * i / 300); p1.push([F.X(x), F.Y(th(x, K, 1))]); pn.push([F.X(x), F.Y(th(x, K, n))]); }
      if (Math.abs(n - 1) > 0.05) line(svg, p1, c.faint, 1.6, { 'stroke-dasharray': '5 4' });
      line(svg, pn, PURPLE, 2.6);
      el('line', { x1: F.X(K), y1: F.Y(0.5), x2: F.X(K), y2: 206, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: 44, y1: F.Y(0.5), x2: F.X(K), y2: F.Y(0.5), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F.X(K) + 4, 200, 'K_D', { anchor: 'start', size: fs(10), fill: c.muted, weight: 700 });
      el('line', { x1: F.X(cc), y1: 12, x2: F.X(cc), y2: 206, stroke: AMBER, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: F.X(cc), cy: F.Y(th(cc, K, n)), r: 5.5, fill: AMBER }, svg);
      var dGb = R_GAS * 298 * Math.log(K) / 1000, span = Math.pow(81, 1 / n);
      out.innerHTML = 'K<sub>D</sub> = <strong>' + unit(K) + '</strong>, a binding free energy of <strong>ΔG° = RT ln K<sub>D</sub> = ' + sig(dGb, 3) + ' kJ/mol</strong> at 25 °C. At c = ' + unit(cc) + ', <strong>' + sig(th(cc, K, n) * 100, 3) + ' %</strong> of sites are occupied. Going from 10 % to 90 % occupied takes a <strong>' + sig(span, 3) + '-fold</strong> rise in concentration.' +
        NOTE + 'With n = 1 (the Langmuir isotherm, dashed for comparison) that rise is 81-fold. Cooperative binding, n > 1, makes the curve steeper and the response more switch-like: haemoglobin, with n ≈ 2.8, loads oxygen in the lungs and unloads it in the tissues over a narrow range of oxygen pressure.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Protein melting curve */
  FIG['fig-sm-melting'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dH = 400, Tm = 333;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-ml-h', label: 'Unfolding enthalpy ΔH (kJ/mol)', min: 50, max: 800, step: 10, value: dH, onChange: function (v) { dH = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-ml-t', label: 'Melting temperature T_m (K)', min: 310, max: 360, step: 1, value: Tm, onChange: function (v) { Tm = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fu(T) { var K = Math.exp(-dH * 1000 / R_GAS * (1 / T - 1 / Tm)); return K / (1 + K); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Fraction of protein molecules unfolded against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 206, x0: 283, x1: 383, y0: 0, y1: 1, xt: [[293.15, '20 °C'], [313.15, '40 °C'], [333.15, '60 °C'], [353.15, '80 °C'], [373.15, '100 °C']], yt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), xl: 'temperature', yl: 'fraction unfolded' });
      var pts = []; for (var i = 0; i <= 300; i++) { var T = 283 + i * 100 / 300; pts.push([F.X(T), F.Y(fu(T))]); }
      el('rect', { x: F.X(310.15) - 1, y: 12, width: 2, height: 194, fill: RED, opacity: 0.5 }, svg);
      txt(svg, F.X(310.15) + 4, 24, 'body temperature', { anchor: 'start', size: fs(9.5), fill: RED });
      line(svg, pts, PURPLE, 2.6);
      var w = 4.394 * R_GAS * Tm * Tm / (dH * 1000);
      el('line', { x1: F.X(Tm), y1: F.Y(0.5), x2: F.X(Tm), y2: 206, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F.X(Tm) + 4, F.Y(0.5) + 14, 'T_m', { anchor: 'start', size: fs(10), fill: c.muted, weight: 700 });
      var f37 = fu(310.15), dG37 = -R_GAS * 310.15 * Math.log(f37 / (1 - f37)) / 1000;
      out.innerHTML = 'Half the molecules are unfolded at T<sub>m</sub> = ' + Tm + ' K (' + (Tm - 273) + ' °C). The transition from 10 % to 90 % unfolded spans about <strong>' + sig(w, 2) + ' K</strong> (≈ 4.39 R T<sub>m</sub>²/ΔH). At body temperature <strong>' + (f37 > 0.001 ? sig(f37 * 100, 2) + ' %' : 'fewer than 0.1 %') + '</strong> are unfolded, so the folded form is favoured by ΔG ≈ <strong>' + sig(dG37, 2) + ' kJ/mol</strong>.' +
        NOTE + 'A large ΔH makes the transition sharp, because K changes rapidly with temperature, like a phase transition in a tiny system. Note how small the margin of stability at 37 °C is: a few tens of kJ/mol, the energy of a handful of hydrogen bonds. (The model ignores the change in heat capacity on unfolding.)</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-sm5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A system held at constant temperature and volume moves towards lower…', options: ['Energy E', 'Entropy S', 'Helmholtz free energy F = E − TS', 'Temperature'], answer: 2, explanation: 'Minimising F maximises the total entropy of system plus surroundings.' },
      { question: 'Ice melts above 0 °C because…', options: ['Melting releases energy', 'The entropy gain TΔS exceeds the energy cost ΔH', 'Water is denser', 'Heat pushes the molecules apart'], answer: 1, explanation: 'ΔG = ΔH − TΔS changes sign at T = ΔH/ΔS.' },
      { question: 'The chemical potential μ is…', options: ['The energy of a chemical bond', 'The free-energy change when one particle is added', 'The voltage of a battery', 'The temperature of a reaction'], answer: 1, explanation: 'Particles flow from high μ to low μ.' },
      { question: 'For a reaction with ΔG° = −11.4 kJ/mol at 298 K, the equilibrium constant is about…', options: ['1', '10', '100', '10,000'], answer: 2, explanation: 'Each 5.7 kJ/mol is a factor of 10; 11.4 kJ/mol is two factors.' },
      { question: 'A reaction with positive ΔG°…', options: ['Never happens', 'Reaches equilibrium with less product than reactant', 'Explodes', 'Has K > 1'], answer: 1, explanation: 'K = e^(−ΔG°/RT) < 1, but not zero.' },
      { question: 'A dissociation constant K_D of 1 nM means…', options: ['Half the sites are filled at 1 nM of ligand', 'Binding is weak', 'The ligand concentration is always 1 nM', 'All sites are filled at 1 nM'], answer: 0, explanation: 'Smaller K_D means tighter binding.' },
      { question: 'A Hill coefficient n > 1 indicates…', options: ['No binding', 'Cooperative, switch-like binding', 'Independent sites', 'Negative temperature'], answer: 1, explanation: 'Haemoglobin has n ≈ 2.8.' },
      { question: 'Water boils at about 71 °C on Everest because…', options: ['There is less oxygen', 'At lower pressure the vapour is more spread out, so boiling gains more entropy and ΔG = ΔH − TΔS reaches zero at a lower temperature', 'It is colder', 'The water is purer'], answer: 1, explanation: 'Clausius–Clapeyron: lower pressure, lower boiling point.' },
      { question: 'Anfinsen’s experiment showed that…', options: ['Proteins cannot refold', 'A protein’s folded shape is determined by its sequence and free energy', 'Folding needs DNA', 'Proteins are rigid'], answer: 1, explanation: 'The native state is a free-energy minimum.' },
      { question: 'Dissolving ammonium nitrate in water absorbs heat, yet it happens spontaneously because…', options: ['It releases energy', 'The entropy increase makes ΔG negative', 'Water is a catalyst', 'It does not happen spontaneously'], answer: 1, explanation: 'This is how instant cold packs work.' }
    ]);
  };

})();
