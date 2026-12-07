/* ==========================================================================
   RNLearn — Temperature and the Boltzmann Distribution (Counting the Ways, Part 3)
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

  var SM_PART = 3;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Thermometers and scales', color: AMBER },
      { name: 'Statistical temperature', color: PURPLE },
      { name: 'Beyond the ordinary', color: TEAL }
    ], [
      { year: 'c. 1593', icon: '🌡️', era: 0, sec: 1, title: 'Galileo’s thermoscope', text: 'Galileo Galilei builds an air thermoscope: a bulb and a tube dipping into water. It shows hotter and colder but has no scale.' },
      { year: '1714', icon: '🧪', era: 0, sec: 1, title: 'Fahrenheit’s mercury thermometer', text: 'Daniel Gabriel Fahrenheit makes reliable mercury thermometers that agree with each other, and later publishes his scale.' },
      { year: '1742', icon: '❄️', era: 0, sec: 1, title: 'Celsius’s scale', text: 'Anders Celsius proposes a scale with 100 degrees between the freezing and boiling points of water (originally with 0 for boiling).' },
      { year: '1848', icon: '🧊', era: 0, sec: 3, title: 'An absolute scale', text: 'William Thomson (later Lord Kelvin) proposes a temperature scale independent of any substance, based on the efficiency of ideal engines.' },
      { year: '1868', icon: '📉', era: 1, sec: 4, title: 'The Boltzmann factor', text: 'Ludwig Boltzmann generalises Maxwell’s speed law: the probability of any state of energy E falls as e^(−E/kT).' },
      { year: '1902', icon: '📘', era: 1, sec: 5, title: 'Gibbs’s ensembles', text: 'J. Willard Gibbs publishes Elementary Principles in Statistical Mechanics, introducing the canonical ensemble and the modern partition-function method.' },
      { year: '1922', icon: '🔺', era: 1, sec: 6, title: 'The Schottky peak', text: 'Walter Schottky predicts a peak in the heat capacity of systems with two closely spaced energy levels.' },
      { year: '1951', icon: '🧲', era: 2, sec: 7, title: 'Negative temperature', text: 'Edward Purcell and Robert Pound reverse the nuclear spins in a lithium fluoride crystal, creating the first negative-temperature system.' },
      { year: '2013', icon: '⚛️', era: 2, sec: 7, title: 'Negative temperature in motion', text: 'Ulrich Schneider’s group in Munich prepares potassium atoms in an optical lattice at a negative temperature for their motion.' },
      { year: '2019', icon: '📏', era: 2, sec: 3, title: 'The kelvin redefined', text: 'The kelvin is redefined by fixing Boltzmann’s constant at exactly 1.380649 × 10⁻²³ J/K. Temperature is now officially energy per unit of k.' }
    ]);
  };

  /* Entropy of two solids and the slopes that define temperature */
  FIG['fig-sm-tslope'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAo = 300, NB = 200, Q = 100, qa = 90;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sq = FIG.slider(ctr, { id: 'sm-tsl-q', label: 'Quanta in solid A (q_A)', min: 0, max: Q, step: 1, value: qa, onChange: function (v) { qa = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-tsl-na', label: 'Oscillators in A (B has 500 − A)', min: 100, max: 400, step: 50, value: NAo, onChange: function (v) { NAo = v; NB = 500 - v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var timer = null;
    FIG.button(row, { label: 'Let heat flow', onClick: function () {
      if (timer) return;
      timer = setInterval(function () {
        var tA = slopeA(qa), tB = slopeB(qa);
        if (Math.abs(tA - tB) < 0.004 || qa <= 0 || qa >= Q) { clearInterval(timer); timer = null; return; }
        qa += tA < tB ? 1 : -1; sq.setValue(qa); draw();
      }, 70);
    } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lnOm(n, q) { return lnChoose(q + n - 1, q); }
    /* dS/dq in units of k per quantum: exact finite difference */
    function dS(n, q) { return lnOm(n, q + 1) - lnOm(n, q); }
    function slopeA(q) { return dS(NAo, q); }
    function slopeB(q) { return dS(NB, Q - q); }
    function kT(s) { return s > 0 ? 1 / s : Infinity; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Entropy of solid A, solid B and the total, against the energy in A'), svg = A.svg, fs = A.fs, W = A.W;
      var Sa = [], Sb = [], St = [], mx = 0, best = 0;
      for (var k = 0; k <= Q; k++) { var a = lnOm(NAo, k), b = lnOm(NB, Q - k); Sa.push(a); Sb.push(b); St.push(a + b); if (a + b > mx) { mx = a + b; best = k; } }
      var ymax = Math.ceil(mx * 1.08 / 50) * 50;
      var F = frame(svg, c, fs, { L: 48, R: W - 12, T: 12, B: 214, x0: 0, x1: Q, y0: 0, y1: ymax, xt: ticks(0, Q, Q / 5, function (v) { return Math.round(v); }), yt: ticks(0, ymax, ymax / 5, function (v) { return Math.round(v); }), xl: 'quanta in solid A, q_A (the rest are in B)', yl: 'entropy S / k' });
      function curve(arr, col, w, dash) { line(svg, arr.map(function (v, k) { return [F.X(k), F.Y(v)]; }), col, w, dash ? { 'stroke-dasharray': '6 4' } : {}); }
      curve(Sa, BLUE, 2.2); curve(Sb, AMBER, 2.2); curve(St, PURPLE, 2.6, true);
      el('line', { x1: F.X(best), y1: 12, x2: F.X(best), y2: 214, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      var d = Q * 0.13;
      function tangent(y0, s, col) {
        var x1 = Math.max(0, qa - d), x2 = Math.min(Q, qa + d);
        line(svg, [[F.X(x1), F.Y(y0 + s * (x1 - qa))], [F.X(x2), F.Y(y0 + s * (x2 - qa))]], col, 1.6, { opacity: 0.9 });
        el('circle', { cx: F.X(qa), cy: F.Y(y0), r: 4.5, fill: col }, svg);
      }
      var sA = slopeA(qa), sB = slopeB(qa);
      tangent(Sa[qa], sA, BLUE); tangent(Sb[qa], -sB, AMBER);
      var lx = F.X(Q * 0.5), ly = F.Y(ymax * 0.2);
      txt(svg, lx, ly - 14, 'solid A', { size: fs(10), fill: BLUE, weight: 700 });
      txt(svg, lx, ly, 'solid B', { size: fs(10), fill: AMBER, weight: 700 });
      txt(svg, lx, ly + 14, 'total (dashed)', { size: fs(10), fill: PURPLE, weight: 700 });
      var tA = kT(sA), tB = kT(sB), msg;
      if (Math.abs(tA - tB) < 0.02 * Math.max(tA, tB)) msg = 'The slopes match, so the temperatures are equal and the total entropy is at its peak: <strong>thermal equilibrium</strong>.';
      else if (tA > tB) msg = 'A is hotter. Moving one quantum from A to B lowers S<sub>A</sub> by ' + sig(sA, 2) + 'k but raises S<sub>B</sub> by ' + sig(sB, 2) + 'k, so the total entropy rises: <strong>heat flows from A to B</strong>.';
      else msg = 'B is hotter. Moving one quantum from B to A raises S<sub>A</sub> by ' + sig(sA, 2) + 'k and lowers S<sub>B</sub> by only ' + sig(sB, 2) + 'k: <strong>heat flows from B to A</strong>.';
      out.innerHTML = 'Temperatures from the slopes, 1/T = ∂S/∂E: ' +
        '<strong style="color:' + BLUE + '">k T<sub>A</sub> = ' + (isFinite(tA) ? sig(tA, 3) : '0') + ' ε</strong>, <strong style="color:' + AMBER + '">k T<sub>B</sub> = ' + (isFinite(tB) ? sig(tB, 3) : '0') + ' ε</strong>. ' + msg +
        NOTE + 'A steep entropy curve means a cold body: each extra quantum opens up many new microstates. A flat curve means a hot one. Heat flows from flat to steep, and stops when the slopes are equal.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* The barometric formula */
  FIG['fig-sm-barometric'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 288, g = 9.81;
    var GASES = [['air (28.97)', 28.97, BLUE, 2.6], ['helium (4)', 4.0026, GREEN, 1.8], ['water vapour (18)', 18.015, TEAL, 1.8], ['carbon dioxide (44)', 44.01, RED, 1.8]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-bar-t', label: 'Temperature (K)', min: 180, max: 330, step: 5, value: T, onChange: function (v) { T = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function H(M) { return R_GAS * T / (M / 1000 * g) / 1000; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Density against height for several gases in an atmosphere at uniform temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 48, R: W - 12, T: 12, B: 222, x0: 0, x1: 50, y0: 0, y1: 1.05, xt: ticks(0, 50, 10, function (v) { return v + ' km'; }), yt: ticks(0, 1, 0.25, function (v) { return sig(v, 2); }), xl: 'height above sea level', yl: 'density relative to sea level' });
      [[8.849, 'Everest'], [11, 'airliner']].forEach(function (m, i) {
        el('line', { x1: F.X(m[0]), y1: 12, x2: F.X(m[0]), y2: 222, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, F.X(m[0]) + (i ? 4 : -4), 24 + i * 14, m[1], { anchor: i ? 'start' : 'end', size: fs(9.5), fill: c.muted });
      });
      GASES.forEach(function (gs, j) {
        var h0 = H(gs[1]), pts = [];
        for (var i = 0; i <= 200; i++) { var h = i * 50 / 200; pts.push([F.X(h), F.Y(Math.exp(-h / h0))]); }
        line(svg, pts, gs[2], gs[3]);
        txt(svg, W - 16, 30 + j * 14, gs[0].split(' (')[0], { anchor: 'end', size: fs(9.5), fill: gs[2], weight: 700 });
      });
      var Ha = H(28.97);
      out.innerHTML = 'At ' + T + ' K the scale height of air is <strong>H = kT/mg = ' + sig(Ha, 3) + ' km</strong>: every ' + sig(Ha, 3) + ' km the density falls by a factor of e ≈ 2.72. On the summit of Everest this predicts <strong>' + sig(Math.exp(-8.849 / Ha), 2) + '</strong> of sea-level pressure; at an airliner’s cruising height, <strong>' + sig(Math.exp(-11 / Ha), 2) + '</strong>.' +
        NOTE + 'Light helium spreads high, heavy carbon dioxide hugs the ground. In the real lower atmosphere winds keep the gases mixed, so the separation only shows above about 100 km, and the temperature is not uniform; still, the isothermal formula gets the pressure on Everest within about 10 %.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Level populations from the Boltzmann distribution */
  FIG['fig-sm-levels'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, x = 1;
    var SYS = [['Two levels', 2], ['Three levels', 3], ['Oscillator ladder', 8]];
    choices(container, SYS.map(function (s) { return s[0]; }), mode, function (i) { mode = i; if (mode === 2 && x < 0.1) { x = 0.1; sx.setValue(x); } draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sx = FIG.slider(ctr, { id: 'sm-lev-x', label: 'Coldness ε / kT (negative values: negative temperature)', min: -5, max: 5, step: 0.05, value: x, onChange: function (v) { x = v; if (mode === 2 && x < 0.1) { x = 0.1; sx.setValue(0.1); } draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), L = SYS[mode][1], A = newSVG(svgWrap, container, 250, 'Populations of evenly spaced energy levels at the chosen temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var w = [], Z = 0, E = 0;
      if (mode === 2) {
        Z = 1 / (1 - Math.exp(-x)); E = 1 / (Math.exp(x) - 1);
        for (var n = 0; n < L; n++) w.push(Math.exp(-n * x) / Z);
      } else {
        for (var m = 0; m < L; m++) { var b = Math.exp(-m * x); w.push(b); Z += b; E += m * b; }
        E /= Z; w = w.map(function (v) { return v / Z; });
      }
      var top = 18, bot = 222, lx = 70, rx = W - 70, step = (bot - top) / (L - 1 || 1);
      txt(svg, 14, (top + bot) / 2, 'energy', { size: fs(10), fill: c.ink2, rotate: -90 });
      for (var k = 0; k < L; k++) {
        var y = bot - k * step, len = (rx - lx) * w[k];
        el('line', { x1: lx, y1: y, x2: rx, y2: y, stroke: c.border, 'stroke-width': 1 }, svg);
        el('rect', { x: lx, y: y - Math.min(9, step * 0.35), width: Math.max(1, len), height: Math.min(18, step * 0.7), rx: 3, fill: x < 0 ? RED : BLUE, opacity: 0.85 }, svg);
        txt(svg, lx - 8, y + 4, k === 0 ? '0' : k === 1 ? 'ε' : k + 'ε', { anchor: 'end', size: fs(10), fill: c.muted });
        txt(svg, Math.min(rx, lx + len) + 6, y + 4, (w[k] * 100).toFixed(w[k] < 0.01 ? 2 : 1) + ' %', { anchor: 'start', size: fs(10), fill: c.ink2 });
      }
      if (mode === 2) txt(svg, lx + 4, top - 4, '⋮ the ladder continues upwards', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var tdesc;
      if (Math.abs(x) < 0.025) tdesc = '<strong>infinite temperature</strong>: all levels equally filled';
      else if (x > 0) tdesc = '<strong>kT = ' + sig(1 / x, 3) + ' ε</strong>';
      else tdesc = '<strong>kT = ' + sig(1 / x, 3) + ' ε, a negative temperature</strong>: the upper levels are more crowded than the lower ones (a population inversion)';
      out.innerHTML = 'ε/kT = ' + sig(x, 3) + ', so ' + tdesc + '. Partition function Z = ' + sig(Z, 4) + '; average energy ⟨E⟩ = ' + sig(E, 3) + ' ε.' +
        NOTE + (mode === 2 ? 'An oscillator’s ladder has no top rung, so Z would be infinite at negative ε/kT: it cannot have a negative temperature. Only systems with a highest energy level can.' : 'Slide from +5 (cold: almost everything in the ground state) through 0 (infinitely hot: equal populations) to −5. Notice that negative temperatures lie beyond infinite temperature, not below zero.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Heat capacity: Schottky peak and Einstein oscillator */
  FIG['fig-sm-schottky'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0.42;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-sch-t', label: 'Temperature kT / ε', min: 0.05, max: 3, step: 0.01, value: t, onChange: function (v) { t = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function c2(tt) { var x = 1 / tt; if (x > 600) return 0; var e = Math.exp(-x); return x * x * e / ((1 + e) * (1 + e)); }
    function cosc(tt) { var x = 1 / tt; if (x > 600) return 0; var e = Math.exp(-x); return x * x * e / ((1 - e) * (1 - e)); }
    function e2(tt) { return 1 / (Math.exp(1 / tt) + 1); }
    function eosc(tt) { return 1 / (Math.exp(1 / tt) - 1); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Heat capacity per particle against temperature for a two-level system and a harmonic oscillator'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 48, R: W - 12, T: 12, B: 214, x0: 0, x1: 3, y0: 0, y1: 1.1, xt: ticks(0, 3, 0.5, function (v) { return sig(v, 2); }), yt: ticks(0, 1, 0.25, function (v) { return sig(v, 2); }), xl: 'temperature kT / ε', yl: 'heat capacity C / k per particle' });
      var p2 = [], po = [];
      for (var i = 1; i <= 300; i++) { var tt = i * 0.01; p2.push([F.X(tt), F.Y(c2(tt))]); po.push([F.X(tt), F.Y(cosc(tt))]); }
      el('line', { x1: F.X(0), y1: F.Y(1), x2: F.X(3), y2: F.Y(1), stroke: c.faint, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, F.X(3) - 4, F.Y(1) - 5, 'classical limit for an oscillator', { anchor: 'end', size: fs(9.5), fill: c.muted });
      line(svg, po, BLUE, 2.4); line(svg, p2, PURPLE, 2.4);
      el('line', { x1: F.X(t), y1: 12, x2: F.X(t), y2: 214, stroke: AMBER, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: F.X(t), cy: F.Y(c2(t)), r: 5, fill: PURPLE }, svg);
      el('circle', { cx: F.X(t), cy: F.Y(cosc(t)), r: 5, fill: BLUE }, svg);
      txt(svg, F.X(0.42), F.Y(0.44) - 10, 'two-level (Schottky peak)', { anchor: 'start', size: fs(10), fill: PURPLE, weight: 700 });
      txt(svg, F.X(1.6), F.Y(cosc(1.6)) + 18, 'oscillator', { size: fs(10), fill: BLUE, weight: 700 });
      out.innerHTML = 'At kT = ' + sig(t, 2) + ' ε: two-level system <strong style="color:' + PURPLE + '">C = ' + sig(c2(t), 2) + ' k</strong>, ⟨E⟩ = ' + sig(e2(t), 2) + ' ε; oscillator <strong style="color:' + BLUE + '">C = ' + sig(cosc(t), 2) + ' k</strong>, ⟨E⟩ = ' + sig(eosc(t), 2) + ' ε.' +
        NOTE + 'Both start at zero: when kT ≪ ε almost nothing can be excited, so adding heat barely changes anything. The two-level system peaks near kT ≈ 0.42 ε and then falls, because its upper level fills to half and can take no more. The oscillator’s ladder never fills, so its heat capacity climbs to the classical value k.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Softmax with temperature */
  FIG['fig-sm-softmax'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var WORDS = [['cat', 3.2], ['dog', 3.0], ['goldfish', 2.0], ['plant', 0.8], ['baby', 0.3], ['car', -0.8]];
    var T = 1, picked = -1;
    var intro = div('', container, 'Scores a language model might give for the next word after <em>“The child fed the …”</em>');
    intro.style.cssText = 'font-family:var(--font-sans);font-size:0.88rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    var bars = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-soft-t', label: 'Temperature T', min: 0.1, max: 5, step: 0.05, value: T, onChange: function (v) { T = v; picked = -1; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Sample a word', onClick: function () {
      var p = probs(), r = Math.random(), acc = 0;
      for (var i = 0; i < p.length; i++) { acc += p[i]; if (r < acc) { picked = i; break; } }
      if (picked < 0) picked = p.length - 1;
      draw();
    } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function probs() {
      var mx = Math.max.apply(null, WORDS.map(function (w) { return w[1]; }));
      var e = WORDS.map(function (w) { return Math.exp((w[1] - mx) / T); }), Z = e.reduce(function (a, b) { return a + b; }, 0);
      return e.map(function (v) { return v / Z; });
    }
    function draw() {
      var p = probs(), h = '';
      WORDS.forEach(function (w, i) {
        h += '<div style="display:flex;align-items:center;gap:0.5rem;margin:0.25rem 0;font-family:var(--font-sans);font-size:0.88rem;">' +
          '<span style="width:5.2rem;text-align:right;color:var(--ink);' + (i === picked ? 'font-weight:700;' : '') + '">' + w[0] + '</span>' +
          '<span style="width:2.6rem;text-align:right;color:var(--ink-muted);font-variant-numeric:tabular-nums;">' + w[1].toFixed(1) + '</span>' +
          '<span style="flex:1;background:var(--surface-raised);border-radius:3px;height:16px;position:relative;overflow:hidden;">' +
          '<span style="position:absolute;left:0;top:0;bottom:0;width:' + (p[i] * 100).toFixed(1) + '%;background:' + (i === picked ? AMBER : PURPLE) + ';border-radius:3px;"></span></span>' +
          '<span style="width:3.6rem;color:var(--ink-secondary);font-variant-numeric:tabular-nums;">' + (p[i] * 100).toFixed(1) + ' %</span></div>';
      });
      bars.innerHTML = h;
      var H = -p.reduce(function (a, v) { return a + (v > 0 ? v * Math.log2(v) : 0); }, 0);
      out.innerHTML = 'Probabilities p<sub>i</sub> = e<sup>s<sub>i</sub>/T</sup>/Z, the Boltzmann distribution with the score playing the role of minus the energy. At T = ' + sig(T, 2) + ' the top word gets <strong>' + (p[0] * 100).toFixed(1) + ' %</strong> and the spread of choices (entropy) is <strong>' + sig(H, 2) + ' bits</strong> out of a possible ' + sig(Math.log2(WORDS.length), 2) + '.' +
        (picked >= 0 ? ' Sampled: <strong>“' + WORDS[picked][0] + '”</strong>.' : '') +
        NOTE + 'Low temperature: the model almost always picks the top word (the ground state). High temperature: all words become nearly equally likely, like all levels filling at infinite temperature.</span>';
    }
    draw();
  };

  FIG['fig-quiz-sm3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In statistical mechanics, temperature is defined by…', options: ['The average speed of molecules', '1/T = ∂S/∂E, how fast entropy grows with energy', 'The reading of a mercury thermometer', 'The total energy divided by the number of particles'], answer: 1, explanation: 'Two bodies are at the same temperature when moving energy between them does not change the total entropy.' },
      { question: 'Heat flows spontaneously from body A to body B when…', options: ['A has more energy', 'A’s entropy curve is flatter (A is hotter), so the move raises total entropy', 'A is larger', 'B has more particles'], answer: 1, explanation: 'B gains more entropy than A loses.' },
      { question: 'The Boltzmann factor for a state of energy E at temperature T is…', options: ['E/kT', 'e^(−E/kT)', 'e^(+E/kT)', 'kT/E'], answer: 1, explanation: 'It comes from the entropy of the surroundings, which falls by E/T when the system takes energy E.' },
      { question: 'At 300 K, kT is about…', options: ['0.0026 eV', '0.026 eV (1/40 eV)', '0.26 eV', '2.6 eV'], answer: 1, explanation: 'A useful number to remember: kT ≈ 25 meV at room temperature.' },
      { question: 'The scale height of the atmosphere (where density falls by e) is about…', options: ['800 m', '8.4 km', '84 km', '840 km'], answer: 1, explanation: 'H = kT/mg ≈ 8.4 km for air at 288 K.' },
      { question: 'The partition function Z is…', options: ['The number of particles', 'The sum of Boltzmann factors over all states', 'The total energy', 'The entropy divided by k'], answer: 1, explanation: 'Every thermal average can be found from Z, for example ⟨E⟩ = −∂ ln Z/∂β.' },
      { question: 'Why does the heat capacity of a two-level system fall at high temperature?', options: ['The particles break apart', 'The upper level approaches half-full and cannot absorb more energy', 'It does not fall', 'Quantum effects disappear'], answer: 1, explanation: 'This is the Schottky anomaly.' },
      { question: 'A system at negative temperature is…', options: ['Colder than absolute zero', 'Hotter than any positive temperature: it gives heat to any normal body', 'Impossible', 'At exactly 0 K'], answer: 1, explanation: 'Negative temperatures lie beyond infinite temperature.' },
      { question: 'Which system can never have a negative temperature?', options: ['Nuclear spins in a magnetic field', 'A harmonic oscillator, whose energy ladder has no top', 'Atoms in a laser', 'Two-level atoms'], answer: 1, explanation: 'Negative temperature needs a highest energy level.' },
      { question: 'Raising the “temperature” in a language model’s softmax…', options: ['Makes it always choose the top word', 'Spreads probability more evenly over words', 'Makes the model run faster', 'Has no effect'], answer: 1, explanation: 'Exactly as heating spreads particles over more energy levels.' }
    ]);
  };

})();
