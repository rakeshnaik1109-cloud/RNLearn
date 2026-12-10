/* ==========================================================================
   RNLearn — Counting Microstates (Counting the Ways, Part 2)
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

  var SM_PART = 2;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Thermodynamics', color: AMBER },
      { name: 'Statistical entropy', color: PURPLE },
      { name: 'Objections and replies', color: RED }
    ], [
      { year: '1824', icon: '🚂', era: 0, sec: 1, title: 'Carnot’s engine', text: 'Sadi Carnot shows that no heat engine can beat an ideal reversible engine working between the same two temperatures.' },
      { year: '1850', icon: '🔥', era: 0, sec: 1, title: 'The second law', text: 'Rudolf Clausius states that heat cannot by itself pass from a colder to a hotter body.' },
      { year: '1865', icon: '📈', era: 0, sec: 5, title: 'Entropy named', text: 'Clausius coins “entropy” and declares that the entropy of the universe tends to a maximum.' },
      { year: '1872', icon: '📉', era: 1, sec: 6, title: 'The H-theorem', text: 'Ludwig Boltzmann derives, from molecular collisions, a quantity that can only decrease as a gas approaches equilibrium.' },
      { year: '1876', icon: '⏪', era: 2, sec: 6, title: 'Loschmidt’s objection', text: 'Josef Loschmidt points out that reversing every velocity would make entropy decrease, so mechanics alone cannot give a one-way law.' },
      { year: '1877', icon: '🔢', era: 1, sec: 5, title: 'Boltzmann counts', text: 'Boltzmann replies that entropy measures the number of microstates, so increase is overwhelmingly probable, not certain.' },
      { year: '1896', icon: '🔁', era: 2, sec: 6, title: 'Zermelo’s objection', text: 'Ernst Zermelo uses Poincaré’s recurrence theorem to argue that any mechanical system must eventually return to its starting state.' },
      { year: '1900', icon: '🪦', era: 1, sec: 5, title: 'S = k log W', text: 'Max Planck writes Boltzmann’s idea as S = k log W and introduces the constant k; the formula is later carved on Boltzmann’s tomb in Vienna.' },
      { year: '1907', icon: '🐕', era: 1, sec: 6, title: 'The dog–flea model', text: 'Paul and Tatiana Ehrenfest publish their urn model, showing both irreversibility and recurrence in a few lines.' }
    ]);
  };

  /* Counting microstates of a small Einstein solid */
  FIG['fig-sm-einstein'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 3, q = 3;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-es-n', label: 'Oscillators N', min: 1, max: 6, step: 1, value: N, onChange: function (v) { N = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-es-q', label: 'Energy quanta q', min: 0, max: 8, step: 1, value: q, onChange: function (v) { q = v; draw(); } });
    var grid = div('', container); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:0.6rem;';
    var out = div('', container); out.style.cssText = READ_CSS;
    function states(n, qq) {
      if (n === 1) return [[qq]];
      var res = [];
      for (var k = qq; k >= 0; k--) states(n - 1, qq - k).forEach(function (s) { res.push([k].concat(s)); });
      return res;
    }
    function draw() {
      var all = states(N, q), MAX = 120, total = Math.round(Math.exp(lnChoose(q + N - 1, q)));
      var h = '';
      all.slice(0, MAX).forEach(function (s) {
        h += '<div style="display:flex;gap:2px;padding:3px;border:1px solid var(--border);border-radius:4px;background:var(--surface);">';
        s.forEach(function (k) {
          var dots = ''; for (var i = 0; i < k; i++) dots += '<span style="display:block;width:6px;height:6px;border-radius:50%;background:' + AMBER + ';margin:1px auto;"></span>';
          h += '<div style="width:12px;min-height:16px;border-bottom:2px solid var(--ink-muted);display:flex;flex-direction:column-reverse;">' + dots + '</div>';
        });
        h += '</div>';
      });
      if (all.length > MAX) h += '<div style="align-self:center;font-family:var(--font-sans);font-size:0.85rem;color:var(--ink-muted);">… and ' + (all.length - MAX) + ' more</div>';
      grid.innerHTML = h;
      out.innerHTML = 'Ways to share <strong>q = ' + q + '</strong> quanta among <strong>N = ' + N + '</strong> oscillators: Ω = (q + N − 1)! / (q! (N − 1)!) = <strong>' + total.toLocaleString('en-GB') + '</strong>. Each small box is one microstate; each column is an oscillator and each dot a quantum of energy.' +
        NOTE + 'Add one oscillator or one quantum and the count grows quickly. For a real solid, with N ≈ 10²³, Ω has more than 10²² digits.</span>';
    }
    draw();
  };

  /* Two Einstein solids sharing energy */
  FIG['fig-sm-twosolids'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NA = 300, NB = 200, Q = 100, osc = [], qa = 0, trace = [], running = false, TR = 240;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-ts-na', label: 'Oscillators in A', min: 10, max: 600, step: 10, value: NA, onChange: function (v) { NA = v; reset(); } });
    FIG.slider(ctr, { id: 'sm-ts-nb', label: 'Oscillators in B', min: 10, max: 600, step: 10, value: NB, onChange: function (v) { NB = v; reset(); } });
    FIG.slider(ctr, { id: 'sm-ts-q', label: 'Total quanta q', min: 10, max: 600, step: 10, value: Q, onChange: function (v) { Q = v; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var rb = FIG.button(row, { label: 'Put all the energy in A and let it flow', onClick: function () { reset(); running = true; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      osc = []; for (var i = 0; i < NA + NB; i++) osc.push(0);
      for (var k = 0; k < Q; k++) osc[Math.floor(Math.random() * NA)]++;
      qa = Q; trace = [Q]; running = false; draw();
    }
    function stepMC(n) {
      for (var s = 0; s < n; s++) {
        var from = Math.floor(Math.random() * (NA + NB));
        if (osc[from] === 0) continue;
        var to = Math.floor(Math.random() * (NA + NB));
        osc[from]--; osc[to]++;
        if (from < NA && to >= NA) qa--; else if (from >= NA && to < NA) qa++;
      }
    }
    function lnOm(n, q) { return lnChoose(q + n - 1, q); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Number of microstates for each way of dividing the energy between two solids'), svg = A.svg, fs = A.fs, W = A.W;
      var ln = [], mx = -Infinity, best = 0;
      for (var k = 0; k <= Q; k++) { var v = lnOm(NA, k) + lnOm(NB, Q - k); ln.push(v); if (v > mx) { mx = v; best = k; } }
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 14, B: 206, x0: 0, x1: Q, y0: 0, y1: 1.08, xt: ticks(0, Q, Q / 5, function (v) { return Math.round(v); }), yt: [], xl: 'quanta in solid A (q_A)', yl: 'Ω_total (scaled)' });
      var pts = ln.map(function (v, k) { return [F.X(k), F.Y(Math.exp(v - mx))]; });
      el('polygon', { points: [[F.X(0), F.Y(0)]].concat(pts).concat([[F.X(Q), F.Y(0)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: BLUE, opacity: 0.18 }, svg);
      line(svg, pts, BLUE, 2.2);
      el('line', { x1: F.X(best), y1: 14, x2: F.X(best), y2: 206, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      el('line', { x1: F.X(qa), y1: 14, x2: F.X(qa), y2: 206, stroke: AMBER, 'stroke-width': 2.5 }, svg);
      txt(svg, F.X(qa) + (qa > Q * 0.8 ? -4 : 4), 26, 'now', { anchor: qa > Q * 0.8 ? 'end' : 'start', size: fs(10), fill: AMBER, weight: 700 });
      var ratio = (mx - ln[Q]) / Math.LN10;
      out.innerHTML = 'Most probable split: <strong>q<sub>A</sub> ≈ ' + best + '</strong>, which shares the energy in proportion to size (' + NA + ' : ' + NB + '). The total number of microstates there is about 10<sup>' + Math.round(mx / Math.LN10) + '</sup>, versus 10<sup>' + Math.round(ln[Q] / Math.LN10) + '</sup> with all the energy in A: <strong>about 10<sup>' + Math.round(ratio) + '</sup> times more</strong>. Right now q<sub>A</sub> = ' + qa + '.' +
        NOTE + 'Random exchanges of quanta, with every microstate equally likely, carry the energy from A to B and keep it near the peak. Nothing forbids a return; it is just fantastically improbable.</span>';
    }
    reset();
    var lastDraw = 0;
    FIG.animate(figEl, function (ts) {
      if (!running) return;
      stepMC(Math.max(200, (NA + NB) * 2)); trace.push(qa);
      if (!ts || ts - lastDraw > 60) { lastDraw = ts || 0; draw(); }
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Ehrenfest urn model */
  FIG['fig-sm-urn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 20, left, trace, stepN, speed = 4, TR = 600;
    var wrap = div('', container), cv;
    function mk() { cv = canvasIn(wrap, container, 280, 'Two urns exchanging balls at random, and the number in the left urn over time'); }
    mk();
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-urn-n', label: 'Number of balls N', min: 4, max: 400, step: 2, value: N, onChange: function (v) { N = v; reset(); } });
    FIG.slider(ctr, { id: 'sm-urn-s', label: 'Moves per frame', min: 1, max: 40, step: 1, value: speed, onChange: function (v) { speed = v; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Restart with all balls on the left', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var balls = [], returns = 0;
    function reset() { balls = []; for (var i = 0; i < N; i++) balls.push(0); left = N; trace = [N]; stepN = 0; returns = 0; }
    reset();
    var lastOut = 0;
    function render(ts) {
      for (var s = 0; s < speed; s++) {
        var i = Math.floor(Math.random() * N); balls[i] = 1 - balls[i]; left += balls[i] ? -1 : 1; stepN++;
        if (left === N) returns++;
        trace.push(left); if (trace.length > TR) trace.shift();
      }
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.clearRect(0, 0, W, H);
      var uw = Math.min(110, W * 0.18), uh = H - 30;
      [0, 1].forEach(function (u) {
        var x0 = 10 + u * (uw + 12);
        ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.strokeRect(x0, 10, uw, uh);
        var n = u === 0 ? left : N - left, cols = Math.max(4, Math.floor(uw / 9)), r = Math.min(3.5, uw / cols / 2.4);
        ctx.fillStyle = u === 0 ? BLUE : AMBER;
        for (var k = 0; k < n; k++) { var cx = x0 + 6 + (k % cols) * (uw - 12) / (cols - 1 || 1), cy = 10 + uh - 6 - Math.floor(k / cols) * (2 * r + 1.5); if (cy < 14) break; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill(); }
        ctx.fillStyle = c.ink2; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'center'; ctx.fillText(u === 0 ? 'left: ' + left : 'right: ' + (N - left), x0 + uw / 2, H - 6);
      });
      var gx = 10 + 2 * (uw + 12) + 34, gw = W - gx - 10, gy = 10, gh = uh;
      ctx.strokeStyle = c.border; ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = c.muted; ctx.textAlign = 'right';
      ctx.fillText(String(N), gx - 4, gy + 9); ctx.fillText(String(N / 2), gx - 4, gy + gh / 2 + 4); ctx.fillText('0', gx - 4, gy + gh);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = c.faint; ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath();
      for (var k = 0; k < trace.length; k++) { var x = gx + k * gw / (TR - 1), y = gy + gh - trace[k] / N * gh; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.strokeStyle = BLUE; ctx.lineWidth = 1.5; ctx.stroke();
      if (!ts || ts - lastOut > 300) {
        lastOut = ts || 0;
        var rec = Math.pow(2, N);
        out.innerHTML = 'After ' + stepN.toLocaleString('en-GB') + ' random moves, the left urn holds <strong>' + left + '</strong> of ' + N + ' balls. The system has returned to “all on the left” <strong>' + returns + '</strong> time' + (returns === 1 ? '' : 's') + '. On average that happens once every 2<sup>N</sup> = <strong>' + (N <= 40 ? rec.toLocaleString('en-GB') : sci(rec, 2)) + '</strong> moves.' +
          NOTE + 'With a few balls, returns are common. With 100, a return would take about 10³⁰ moves: longer than the age of the universe at a million moves a second. Both irreversibility and recurrence are true; they live on very different timescales.</span>';
      }
    }
    FIG.animate(figEl, render);
    render(0);
    onResize(function () { mk(); render(0); });
  };

  /* How unlikely is a given fluctuation? */
  FIG['fig-sm-unlikely'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var le = 2, f = 0.6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sN = FIG.slider(ctr, { id: 'sm-un-n', label: 'Number of molecules (log₁₀ N)', min: 1, max: 23, step: 1, value: le, onChange: function (v) { le = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-un-f', label: 'Fraction found in the left half', min: 0.5, max: 1, step: 0.01, value: f, onChange: function (v) { f = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lgP(N, x) {
      if (x <= 0 || x >= 1) return -N * Math.log10(2);
      var k = x * N;
      if (N <= 1e6) return (lnChoose(N, Math.round(k)) - N * Math.LN2) / Math.LN10;
      var H = -(x * Math.log(x) + (1 - x) * Math.log(1 - x));
      return (N * (H - Math.LN2) - 0.5 * Math.log(2 * Math.PI * N * x * (1 - x))) / Math.LN10;
    }
    function draw() {
      var N = Math.pow(10, le), c = C(), A = newSVG(svgWrap, container, 250, 'Logarithm of the probability of finding a given fraction of molecules in the left half'), svg = A.svg, fs = A.fs, W = A.W;
      var ymin = Math.min(-3, lgP(N, 0.999) * 1.05);
      var F = frame(svg, c, fs, { L: 64, R: W - 12, T: 12, B: 200, x0: 0.5, x1: 1, y0: ymin, y1: 0, xt: ticks(0.5, 1, 0.1, function (v) { return Math.round(v * 100) + '%'; }), yt: [[0, '1'], [ymin / 2, pow10(sig(ymin / 2, 2))], [ymin, pow10(sig(ymin, 2))]], xl: 'fraction of molecules in the left half', yl: 'probability' });
      var pts = []; for (var i = 0; i <= 200; i++) { var x = 0.5 + i * 0.4995 / 200; pts.push([F.X(x), F.Y(Math.max(ymin, lgP(N, x)))]); }
      line(svg, pts, PURPLE, 2.2);
      var p = lgP(N, f);
      el('circle', { cx: F.X(f), cy: F.Y(Math.max(ymin, p)), r: 5, fill: AMBER }, svg);
      var ps = p > -4 ? sig(Math.pow(10, p), 2) : '1 in 10' + sup(sig(-p, 3));
      out.innerHTML = 'For <strong>N = 10' + sup(le) + '</strong> molecules, the chance of finding ' + Math.round(f * 100) + ' % or so in the left half at a random moment is about <strong>' + ps + '</strong>.' +
        NOTE + 'The logarithm of the probability is roughly −N times a fixed amount, so every factor of 10 in N multiplies the exponent by 10. For a real gas, even a 51 : 49 split is never seen.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-sm2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The multiplicity Ω of a macrostate is…', options: ['Its energy', 'The number of microstates it contains', 'Its temperature', 'The number of particles'], answer: 1, explanation: 'Boltzmann’s entropy is k ln Ω.' },
      { question: 'How many ways can 3 quanta be shared among 3 oscillators?', options: ['3', '6', '9', '10'], answer: 3, explanation: '(q + N − 1)! / (q!(N − 1)!) = 5!/(3!2!) = 10.' },
      { question: 'Why is entropy defined with a logarithm, S = k ln Ω?', options: ['To make it smaller', 'So that entropies of separate systems add while their multiplicities multiply', 'Because Boltzmann liked logarithms', 'It has no reason'], answer: 1, explanation: 'ln(Ω_A Ω_B) = ln Ω_A + ln Ω_B.' },
      { question: 'Two solids exchange energy. At equilibrium the energy is most likely divided…', options: ['All in the larger solid', 'Equally regardless of size', 'So that the total number of microstates is maximised', 'At random with no preferred split'], answer: 2, explanation: 'For identical oscillators this is in proportion to size.' },
      { question: 'Heat flows from hot to cold because…', options: ['A force pushes it', 'The reverse would require moving to macrostates with vastly fewer microstates', 'Cold objects attract heat', 'Molecules prefer to be cold'], answer: 1, explanation: 'The second law is statistical.' },
      { question: 'Loschmidt’s objection was that…', options: ['Atoms do not exist', 'Reversing all velocities would make entropy decrease, so mechanics alone cannot give the second law', 'Entropy is not conserved', 'Heat is a fluid'], answer: 1, explanation: 'The reversibility paradox.' },
      { question: 'In the Ehrenfest urn model with 100 balls, a return to “all in one urn” takes on average about…', options: ['100 moves', '10⁴ moves', '2¹⁰⁰ ≈ 10³⁰ moves', 'It never happens'], answer: 2, explanation: 'Recurrence is certain but absurdly slow.' },
      { question: 'The free expansion of an ideal gas into double the volume increases its entropy by…', options: ['0', 'Nk ln 2', 'Nk', 'k ln N'], answer: 1, explanation: 'Each molecule has twice as many positions available: Ω grows by 2ᴺ.' },
      { question: 'Stirling’s approximation says ln N! ≈…', options: ['N²', 'N ln N − N', 'ln N', 'eᴺ'], answer: 1, explanation: 'Accurate for large N.' },
      { question: 'Which statement about entropy is most accurate?', options: ['Entropy is the same as messiness', 'Entropy measures the number of microstates; it can increase while a system looks more ordered, as when hard spheres crystallise', 'Entropy always decreases', 'Entropy only applies to gases'], answer: 1, explanation: '“Disorder” is a loose and sometimes misleading metaphor.' }
    ]);
  };

})();
