/* ==========================================================================
   RNLearn — Fluctuations, Random Walks and Noise (Counting the Ways, Part 6)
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

  var SM_PART = 6;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Random motion', color: BLUE },
      { name: 'Proof of atoms', color: GREEN },
      { name: 'Noise and response', color: AMBER }
    ], [
      { year: '1827', icon: '🌼', era: 0, sec: 1, title: 'Brown’s jiggling particles', text: 'The botanist Robert Brown watches tiny particles from pollen grains jiggle endlessly in water, and finds that dead and mineral particles do the same.' },
      { year: '1855', icon: '🧂', era: 0, sec: 4, title: 'Fick’s laws', text: 'Adolf Fick states that substances diffuse from high to low concentration at a rate proportional to the gradient.' },
      { year: '1900', icon: '📈', era: 0, sec: 3, title: 'Bachelier’s random prices', text: 'Louis Bachelier models stock prices as a random walk in his thesis, five years before Einstein.' },
      { year: '1905', icon: '🚶', era: 0, sec: 3, title: 'The “random walk”', text: 'Karl Pearson asks in Nature how far a man who walks at random will get, coining the name “random walk”.' },
      { year: '1905', icon: '💡', era: 1, sec: 5, title: 'Einstein’s explanation', text: 'Albert Einstein predicts that suspended particles wander with a mean square displacement growing in proportion to time, and shows how to count molecules by watching them.' },
      { year: '1906', icon: '🇵🇱', era: 1, sec: 5, title: 'Smoluchowski', text: 'Marian Smoluchowski independently derives the theory of Brownian motion from the statistics of molecular collisions.' },
      { year: '1908', icon: '✏️', era: 1, sec: 5, title: 'Langevin’s equation', text: 'Paul Langevin writes the motion as Newton’s law with a drag force plus a random force: the first stochastic differential equation.' },
      { year: '1909', icon: '🔬', era: 1, sec: 5, title: 'Perrin weighs atoms', text: 'Jean Perrin confirms Einstein’s predictions under the microscope and measures Avogadro’s number, convincing the last sceptics that atoms are real.' },
      { year: '1928', icon: '📻', era: 2, sec: 6, title: 'Johnson and Nyquist', text: 'John B. Johnson measures the noise voltage of resistors at Bell Labs; Harry Nyquist explains it from thermodynamics in the same issue of Physical Review.' },
      { year: '1951', icon: '⚖️', era: 2, sec: 7, title: 'Fluctuation–dissipation', text: 'Herbert Callen and Theodore Welton prove the general link between a system’s spontaneous fluctuations and its friction.' }
    ]);
  };

  /* Many one-dimensional random walkers */
  FIG['fig-sm-walk'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NW = 2000, NP = 25, TMAX = 400, pos, hist, t, running = true;
    var wrap = div('', container), cv;
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Start again', onClick: function () { reset(); running = true; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 300, 'Paths of random walkers spreading out, with a histogram of where two thousand walkers have reached'); }
    function reset() { pos = new Int16Array(NW); hist = []; for (var i = 0; i < NP; i++) hist.push([0]); t = 0; }
    function step() { for (var i = 0; i < NW; i++) pos[i] += Math.random() < 0.5 ? -1 : 1; for (var j = 0; j < NP; j++) hist[j].push(pos[j]); t++; }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, pw = Math.round(W * 0.66), L = 34, T = 10, B = H - 28, Y = 60;
      ctx.clearRect(0, 0, W, H);
      function yOf(x) { return (T + B) / 2 - x / Y * (B - T) / 2; }
      function xOf(s) { return L + s / TMAX * (pw - L - 8); }
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(pw - 8, B); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'right';
      [-60, -30, 0, 30, 60].forEach(function (v) { ctx.fillText(String(v), L - 4, yOf(v) + 4); });
      ctx.textAlign = 'center'; [0, 100, 200, 300, 400].forEach(function (s) { ctx.fillText(String(s), xOf(s), B + 14); });
      ctx.fillText('number of steps', (L + pw) / 2, B + 26);
      ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      [1, -1].forEach(function (sg) { ctx.beginPath(); for (var s = 0; s <= TMAX; s += 4) { var X = xOf(s), YY = yOf(sg * Math.sqrt(s)); if (s) ctx.lineTo(X, YY); else ctx.moveTo(X, YY); } ctx.stroke(); });
      ctx.setLineDash([]);
      hist.forEach(function (h, j) {
        ctx.strokeStyle = j % 3 === 0 ? BLUE : j % 3 === 1 ? PURPLE : TEAL; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; ctx.beginPath();
        h.forEach(function (x, s) { if (s) ctx.lineTo(xOf(s), yOf(x)); else ctx.moveTo(xOf(s), yOf(x)); }); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      /* histogram of all walkers, sideways */
      var hx = pw + 10, hw = W - hx - 6, bins = {}, bw = 4, mx = 0, k;
      for (var i = 0; i < NW; i++) { k = Math.floor((pos[i] + 2) / bw); bins[k] = (bins[k] || 0) + 1; }
      for (k in bins) mx = Math.max(mx, bins[k]);
      var scale = hw / Math.max(mx, NW * bw / Math.sqrt(2 * Math.PI * Math.max(t, 1)) * 1.1);
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.45;
      for (k in bins) { var y0 = yOf(k * bw - 2 + bw), y1 = yOf(k * bw - 2); if (y1 < T || y0 > B) continue; ctx.fillRect(hx, Math.max(T, y0), bins[k] * scale, Math.min(B, y1) - Math.max(T, y0) - 0.5); }
      ctx.globalAlpha = 1;
      if (t > 4) {
        ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.beginPath();
        for (var x = -Y; x <= Y; x += 1) { var g = NW * bw / Math.sqrt(2 * Math.PI * t) * Math.exp(-x * x / (2 * t)), X2 = hx + g * scale, Y2 = yOf(x); if (x > -Y) ctx.lineTo(X2, Y2); else ctx.moveTo(X2, Y2); }
        ctx.stroke();
      }
      ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.fillText('where all 2,000 are', hx + hw / 2, B + 14);
      var ms = 0; for (var q = 0; q < NW; q++) ms += pos[q] * pos[q];
      out.innerHTML = 'After <strong>' + t + ' steps</strong> of ±1, the root-mean-square distance of 2,000 walkers from the start is <strong>' + sig(Math.sqrt(ms / NW), 3) + '</strong>; the prediction √N gives <strong>' + sig(Math.sqrt(t), 3) + '</strong>.' +
        NOTE + 'Each walker’s path is unpredictable, but the crowd spreads in a precise way: the amber dashed lines are ±√N, and the histogram (right) approaches a bell curve, the central limit theorem at work. Ten times further takes a hundred times longer.</span>';
    }
    mk(); reset(); draw();
    var last = 0;
    FIG.animate(figEl, function (ts) {
      if (!running) return;
      if (t >= TMAX) { running = false; draw(); return; }
      step(); step();
      if (!ts || ts - last > 30) { last = ts || 0; draw(); }
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* A Brownian particle in water */
  FIG['fig-sm-brownian'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 1, T = 293, DT = 0.05, trail = [[0, 0]], cx = 0, cy = 0, simT = 0, VIEW = 24;
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-br-d', label: 'Bead diameter (µm)', min: 0.2, max: 5, step: 0.1, value: d, onChange: function (v) { d = v; restart(); } });
    FIG.slider(ctr, { id: 'sm-br-t', label: 'Water temperature (K)', min: 275, max: 365, step: 5, value: T, onChange: function (v) { T = v; restart(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function eta(TT) { return 2.414e-5 * Math.pow(10, 247.8 / (TT - 140)); }
    function Dc() { return KB * T / (3 * Math.PI * eta(T) * d * 1e-6); }
    function restart() { trail = [[0, 0]]; cx = 0; cy = 0; simT = 0; }
    function mk() { cv = canvasIn(wrap, container, 290, 'The wandering path of a microscopic bead in water, and its mean square displacement against time'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, side = Math.min(H - 20, W * 0.48), bx = 6, by = 8, D = Dc() * 1e12;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = c.border; ctx.lineWidth = 1;
      for (var g = 1; g < 6; g++) { var gg = bx + g * side / 6; ctx.beginPath(); ctx.moveTo(gg, by); ctx.lineTo(gg, by + side); ctx.stroke(); var hh = by + g * side / 6; ctx.beginPath(); ctx.moveTo(bx, hh); ctx.lineTo(bx + side, hh); ctx.stroke(); }
      ctx.strokeStyle = c.muted; ctx.strokeRect(bx, by, side, side);
      function px(p) { return [bx + side / 2 + (p[0] - cx) / VIEW * side, by + side / 2 + (p[1] - cy) / VIEW * side]; }
      ctx.save(); ctx.beginPath(); ctx.rect(bx, by, side, side); ctx.clip();
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 1.2; ctx.beginPath();
      trail.forEach(function (p, i) { var q = px(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke();
      var e = px(trail[trail.length - 1]); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(3, d / VIEW * side / 2), 0, 2 * Math.PI); ctx.fill();
      ctx.restore();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left';
      ctx.fillText('grid: ' + VIEW / 6 + ' µm', bx + 4, by + side + 12);
      /* mean square displacement */
      var mx0 = bx + side + 40, mw = W - mx0 - 10, mh = side - 24, my0 = by, LAG = 40, msd = [];
      for (var lag = 1; lag <= LAG; lag++) { var s = 0, n = 0; for (var i = lag; i < trail.length; i++) { var dx = trail[i][0] - trail[i - lag][0], dy = trail[i][1] - trail[i - lag][1]; s += dx * dx + dy * dy; n++; } msd.push(n > 5 ? s / n : null); }
      var ymax = 4 * D * LAG * DT * 1.6;
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(mx0, my0); ctx.lineTo(mx0, my0 + mh); ctx.lineTo(mx0 + mw, my0 + mh); ctx.stroke();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(mx0, my0 + mh); ctx.lineTo(mx0 + mw, my0 + mh - 4 * D * LAG * DT / ymax * mh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = PURPLE; msd.forEach(function (m, k) { if (m === null) return; var X = mx0 + (k + 1) / LAG * mw, Y = my0 + mh - Math.min(1, m / ymax) * mh; ctx.beginPath(); ctx.arc(X, Y, 2.6, 0, 2 * Math.PI); ctx.fill(); });
      ctx.fillStyle = c.muted; ctx.textAlign = 'center';
      ctx.fillText('time lag: 0 to ' + LAG * DT + ' s', mx0 + mw / 2, my0 + mh + 14);
      ctx.save(); ctx.translate(mx0 - 26, my0 + mh / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('mean square displacement', 0, 0); ctx.restore();
      ctx.textAlign = 'right'; ctx.fillStyle = AMBER; ctx.fillText('theory 4Dt', mx0 + mw - 2, my0 + 12); ctx.fillStyle = PURPLE; ctx.fillText('this path', mx0 + mw - 2, my0 + 26);
      out.innerHTML = 'A <strong>' + d + ' µm</strong> bead in water at ' + T + ' K (viscosity ' + sig(eta(T) * 1000, 2) + ' mPa·s) has, by the Stokes–Einstein relation, <strong>D = kT/(3πηd) = ' + sig(D, 3) + ' µm²/s</strong>. In one second it typically moves √(2D) ≈ <strong>' + sig(Math.sqrt(2 * D), 2) + ' µm</strong> along any direction. Simulated time: ' + sig(simT, 3) + ' s.' +
        NOTE + 'The path never settles into a direction, and its mean square displacement (right) grows in proportion to time, as Einstein predicted. Smaller beads and warmer, runnier water wander faster.</span>';
    }
    mk(); draw();
    var last = 0;
    FIG.animate(figEl, function (ts) {
      if (ts && ts - last < 40) return;
      last = ts || 0;
      var s = Math.sqrt(2 * Dc() * 1e12 * DT), p = trail[trail.length - 1], q = [p[0] + s * gauss(), p[1] + s * gauss()];
      trail.push(q); simT += DT;
      if (trail.length > 1500) trail.shift();
      if (Math.abs(q[0] - cx) > VIEW * 0.45 || Math.abs(q[1] - cy) > VIEW * 0.45) { cx = q[0]; cy = q[1]; }
      draw();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Johnson–Nyquist noise */
  FIG['fig-sm-johnson'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lr = 6, T = 300, lb = 4, buf = [], NB = 360;
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-jn-r', label: 'Resistance (log₁₀ Ω)', min: 1, max: 9, step: 0.1, value: lr, onChange: function (v) { lr = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-jn-t', label: 'Temperature (K)', min: 1, max: 600, step: 1, value: T, onChange: function (v) { T = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-jn-b', label: 'Bandwidth (log₁₀ Hz)', min: 2, max: 8, step: 0.1, value: lb, onChange: function (v) { lb = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    for (var i = 0; i < NB; i++) buf.push(gauss());
    function mk() { cv = canvasIn(wrap, container, 230, 'Random noise voltage across a resistor over time, with a histogram of its values'); }
    function vrms() { return Math.sqrt(4 * KB * T * Math.pow(10, lr) * Math.pow(10, lb)); }
    function fmtV(v) { return v >= 1e-3 ? sig(v * 1e3, 3) + ' mV' : v >= 1e-6 ? sig(v * 1e6, 3) + ' µV' : v >= 1e-9 ? sig(v * 1e9, 3) + ' nV' : sig(v * 1e12, 3) + ' pV'; }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, pw = Math.round(W * 0.74), L = 8, mid = H / 2, amp = (H / 2 - 14) / 4;
      ctx.clearRect(0, 0, W, H);
      var v = vrms(), scale = Math.max(1, Math.min(1.6, v / 1e-5 > 1 ? 1.6 : 0.6 + v / 1e-5));
      ctx.strokeStyle = c.border; ctx.setLineDash([3, 3]);
      [-2, -1, 1, 2].forEach(function (k) { ctx.beginPath(); ctx.moveTo(L, mid - k * amp); ctx.lineTo(pw, mid - k * amp); ctx.stroke(); });
      ctx.setLineDash([]); ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(pw, mid); ctx.stroke();
      ctx.strokeStyle = BLUE; ctx.lineWidth = 1.3; ctx.beginPath();
      buf.forEach(function (g, k) { var X = L + k / (NB - 1) * (pw - L), Y = mid - g * amp; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left';
      ctx.fillText('+1 rms = ' + fmtV(v), L + 4, mid - amp - 4); ctx.fillText('time →', pw - 44, H - 4);
      var hx = pw + 8, hw = W - hx - 6, bins = []; for (var b = 0; b < 32; b++) bins.push(0);
      buf.forEach(function (g) { var k = Math.floor((g + 4) / 8 * 32); if (k >= 0 && k < 32) bins[k]++; });
      var mxb = Math.max.apply(null, bins.concat([1])), bh = (8 * amp) / 32;
      ctx.fillStyle = BLUE; ctx.globalAlpha = 0.45;
      bins.forEach(function (n, k) { var y = mid + 4 * amp - (k + 1) * bh; ctx.fillRect(hx, y, n / mxb * hw * 0.9, bh - 0.5); });
      ctx.globalAlpha = 1; ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.beginPath();
      for (var z = -4; z <= 4.001; z += 0.1) { var X2 = hx + Math.exp(-z * z / 2) * hw * 0.9 * (NB * 8 / 32 / Math.sqrt(2 * Math.PI)) / mxb, Y2 = mid - z * amp; if (z > -4) ctx.lineTo(X2, Y2); else ctx.moveTo(X2, Y2); }
      ctx.stroke();
      var R = Math.pow(10, lr), B = Math.pow(10, lb);
      out.innerHTML = 'A <strong>' + (R >= 1e6 ? sig(R / 1e6, 3) + ' MΩ' : R >= 1e3 ? sig(R / 1e3, 3) + ' kΩ' : sig(R, 3) + ' Ω') + '</strong> resistor at <strong>' + T + ' K</strong>, measured over a bandwidth of ' + (B >= 1e6 ? sig(B / 1e6, 3) + ' MHz' : B >= 1e3 ? sig(B / 1e3, 3) + ' kHz' : sig(B, 3) + ' Hz') + ', shows a random voltage of <strong>√(4kTRΔf) = ' + fmtV(v) + '</strong> rms.' +
        NOTE + 'No battery is connected: the voltage comes from the thermal jiggling of electrons. Its values follow a bell curve (right). The noise power is proportional to temperature, which is why sensitive radio receivers and quantum computers are cooled close to absolute zero.</span>';
    }
    mk(); draw();
    var last = 0;
    FIG.animate(figEl, function (ts) {
      if (ts && ts - last < 50) return;
      last = ts || 0;
      for (var k = 0; k < 6; k++) { buf.shift(); buf.push(gauss()); }
      draw();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  /* Energy fluctuations of a small system in contact with a heat bath */
  FIG['fig-sm-fluct'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ln = 1, t = 1, osc, E, trace = [], TR = 300;
    var wrap = div('', container), cv;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-fl-n', label: 'Number of oscillators (log₁₀ N)', min: 0, max: 3, step: 0.5, value: ln, onChange: function (v) { ln = v; reset(); } });
    FIG.slider(ctr, { id: 'sm-fl-t', label: 'Bath temperature kT / ε', min: 0.3, max: 3, step: 0.1, value: t, onChange: function (v) { t = v; trace = []; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function N() { return Math.round(Math.pow(10, ln)); }
    function reset() { osc = new Int32Array(N()); E = 0; trace = []; var m = 1 / (Math.exp(1 / t) - 1); for (var i = 0; i < osc.length; i++) { var k = Math.round(m); osc[i] = k; E += k; } }
    function sweep() {
      var n = osc.length, a = Math.exp(-1 / t);
      for (var s = 0; s < n; s++) {
        var i = Math.floor(Math.random() * n);
        if (Math.random() < 0.5) { if (Math.random() < a) { osc[i]++; E++; } }
        else if (osc[i] > 0) { osc[i]--; E--; }
      }
    }
    function mk() { cv = canvasIn(wrap, container, 240, 'Energy per oscillator of a small system fluctuating over time, with its average and spread'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, L = 40, R = W - 10, T = 12, B = H - 26, n = osc.length;
      ctx.clearRect(0, 0, W, H);
      var mean = 1 / (Math.exp(1 / t) - 1), sd1 = Math.sqrt(Math.exp(1 / t)) / (Math.exp(1 / t) - 1), sdN = sd1 / Math.sqrt(n);
      var ymax = Math.max(mean * 2.4, mean + 4 * sd1 / Math.sqrt(Math.min(n, 3)) );
      function Y(v) { return B - Math.min(1, v / ymax) * (B - T); }
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
      ctx.fillStyle = 'rgba(217,119,6,0.15)'; ctx.fillRect(L, Y(mean + sdN), R - L, Y(Math.max(0, mean - sdN)) - Y(mean + sdN));
      ctx.strokeStyle = AMBER; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L, Y(mean)); ctx.lineTo(R, Y(mean)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = BLUE; ctx.lineWidth = 1.4; ctx.beginPath();
      trace.forEach(function (e, k) { var X = L + k / (TR - 1) * (R - L); if (k) ctx.lineTo(X, Y(e)); else ctx.moveTo(X, Y(e)); }); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'right';
      [0, ymax / 2, ymax].forEach(function (v) { ctx.fillText(sig(v, 2), L - 4, Y(v) + 4); });
      ctx.textAlign = 'center'; ctx.fillText('time (sweeps) →', (L + R) / 2, B + 16);
      ctx.save(); ctx.translate(12, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('energy per oscillator (ε)', 0, 0); ctx.restore();
      var m = 0, v = 0; trace.forEach(function (e) { m += e; }); m /= Math.max(1, trace.length); trace.forEach(function (e) { v += (e - m) * (e - m); }); v = Math.sqrt(v / Math.max(1, trace.length));
      out.innerHTML = '<strong>N = ' + n + '</strong> oscillators exchanging energy with a bath at kT = ' + t + ' ε. Average energy per oscillator: measured ' + sig(m, 3) + ', theory <strong>' + sig(mean, 3) + ' ε</strong>. Relative fluctuation: measured <strong>' + (trace.length > 50 ? sig(v / m * 100, 2) + ' %' : '…') + '</strong>, theory <strong>' + sig(sdN / mean * 100, 2) + ' %</strong> (shaded band).' +
        NOTE + 'One oscillator’s energy jumps around wildly; a thousand oscillators together barely flicker. The relative size of fluctuations falls as 1/√N, which is why a cup of coffee, with 10²⁵ molecules, has a temperature steady to about one part in 10¹².</span>';
    }
    reset(); mk(); draw();
    var last = 0;
    FIG.animate(figEl, function (ts) {
      sweep(); trace.push(E / osc.length); if (trace.length > TR) trace.shift();
      if (!ts || ts - last > 40) { last = ts || 0; draw(); }
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-sm6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'After N random steps of length 1, a random walker is typically how far from the start?', options: ['N', 'N/2', '√N', 'log N'], answer: 2, explanation: 'The mean square distance grows as N.' },
      { question: 'Brownian motion is caused by…', options: ['Life in the pollen', 'Convection currents', 'Unbalanced collisions with water molecules', 'Light pressure'], answer: 2, explanation: 'Einstein and Smoluchowski showed this in 1905–1906.' },
      { question: 'For diffusion, the mean square displacement grows…', options: ['In proportion to time', 'In proportion to time squared', 'Exponentially', 'Not at all'], answer: 0, explanation: '⟨x²⟩ = 2Dt in each direction.' },
      { question: 'The Stokes–Einstein relation says a bead diffuses faster if it is…', options: ['Larger', 'Smaller, or in warmer, less viscous liquid', 'Heavier', 'Coloured'], answer: 1, explanation: 'D = kT/(6πηa).' },
      { question: 'Diffusion alone carries oxygen across a 1 cm distance in about…', options: ['A millisecond', 'A second', 'Several hours', 'A thousand years'], answer: 2, explanation: 'Time grows with distance squared; that is why we need blood circulation.' },
      { question: 'Perrin’s experiments on Brownian motion measured…', options: ['The speed of light', 'Avogadro’s number', 'The charge of the electron', 'Absolute zero'], answer: 1, explanation: 'They won him the 1926 Nobel Prize.' },
      { question: 'The noise voltage of a resistor is proportional to…', options: ['√(TRΔf)', 'TRΔf', 'R only', '1/T'], answer: 0, explanation: 'V_rms = √(4kTRΔf).' },
      { question: 'The fluctuation–dissipation theorem links…', options: ['Heat and work', 'Spontaneous fluctuations and friction', 'Energy and mass', 'Pressure and volume'], answer: 1, explanation: 'The same molecular collisions cause both.' },
      { question: 'The relative energy fluctuation of a system of N particles in contact with a bath scales as…', options: ['N', '1', '1/√N', '1/N²'], answer: 2, explanation: 'Large systems have sharply defined energies.' },
      { question: 'The speed of a Brownian bead measured from video frames a second apart is…', options: ['Its true speed', 'Far below its true thermal speed, because its direction changes millions of times between frames', 'Faster than light', 'Zero'], answer: 1, explanation: 'Its true speed was first resolved in 2010–2011.' }
    ]);
  };

})();
