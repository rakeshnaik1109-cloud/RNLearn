/* ==========================================================================
   RNLearn — Quantum Statistics (Counting the Ways, Part 7)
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

  var SM_PART = 7;
  FIG['fig-sm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-sm7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Light and heat', color: AMBER },
      { name: 'Identical particles', color: PURPLE },
      { name: 'Quantum matter', color: TEAL }
    ], [
      { year: '1860', icon: '🔥', era: 0, sec: 5, title: 'Kirchhoff’s black body', text: 'Gustav Kirchhoff shows that the radiation inside a hot cavity depends only on temperature, posing the problem of its spectrum.' },
      { year: '1900', icon: '💡', era: 0, sec: 5, title: 'Planck’s quantum', text: 'Max Planck fits the black-body spectrum by assuming that oscillators exchange energy in packets hf, introducing the constant h.' },
      { year: '1905', icon: '☀️', era: 0, sec: 5, title: 'Light quanta', text: 'Albert Einstein proposes that light itself consists of quanta, explaining the photoelectric effect.' },
      { year: '1907', icon: '💎', era: 2, sec: 6, title: 'Einstein’s solid', text: 'Einstein applies quantum oscillators to solids, explaining why diamond’s heat capacity is low at room temperature.' },
      { year: '1924', icon: '✉️', era: 1, sec: 3, title: 'Bose’s counting', text: 'Satyendra Nath Bose in Dacca derives Planck’s law by a new way of counting identical photons and sends it to Einstein, who extends it to atoms.' },
      { year: '1925', icon: '🚫', era: 1, sec: 4, title: 'Exclusion principle', text: 'Wolfgang Pauli proposes that no two electrons can occupy the same quantum state.' },
      { year: '1926', icon: '⚛️', era: 1, sec: 4, title: 'Fermi–Dirac statistics', text: 'Enrico Fermi and Paul Dirac independently work out the statistics of particles obeying Pauli’s principle.' },
      { year: '1928', icon: '🔌', era: 2, sec: 7, title: 'Electrons in metals', text: 'Arnold Sommerfeld explains the heat capacity and conductivity of metals with Fermi–Dirac statistics.' },
      { year: '1965', icon: '📡', era: 0, sec: 5, title: 'The cosmic background', text: 'Arno Penzias and Robert Wilson detect microwave radiation from every direction: the cooled black-body glow of the Big Bang.' },
      { year: '1995', icon: '🧊', era: 2, sec: 8, title: 'Bose–Einstein condensate', text: 'Eric Cornell and Carl Wieman, then Wolfgang Ketterle, cool atomic gases below a millionth of a kelvin and see Einstein’s condensate.' }
    ]);
  };

  /* Counting states of identical particles */
  FIG['fig-sm-qcount'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 2, M = 3;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-qc-n', label: 'Particles', min: 1, max: 3, step: 1, value: N, onChange: function (v) { N = v; draw(); } });
    FIG.slider(ctr, { id: 'sm-qc-m', label: 'Available states', min: 2, max: 4, step: 1, value: M, onChange: function (v) { M = v; draw(); } });
    var grid = div('', container); grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.8rem;margin-top:0.6rem;';
    var out = div('', container); out.style.cssText = READ_CSS;
    function dist(n, m) { if (n === 0) return [[]]; var r = []; dist(n - 1, m).forEach(function (s) { for (var k = 0; k < m; k++) r.push(s.concat([k])); }); return r; }
    function box(occ, labels) {
      var h = '<div style="display:inline-flex;gap:2px;padding:3px;margin:2px;border:1px solid var(--border);border-radius:4px;background:var(--surface);">';
      for (var k = 0; k < M; k++) {
        h += '<div style="width:22px;min-height:24px;border-bottom:2px solid var(--ink-muted);display:flex;flex-direction:column-reverse;align-items:center;font-family:var(--font-sans);font-size:11px;font-weight:700;">';
        (occ[k] || []).forEach(function (l) { h += labels ? '<span style="color:' + BLUE + ';line-height:12px;">' + l + '</span>' : '<span style="display:block;width:8px;height:8px;border-radius:50%;background:' + AMBER + ';margin:1px;"></span>'; });
        h += '</div>';
      }
      return h + '</div>';
    }
    function draw() {
      var all = dist(N, M), L = ['A', 'B', 'C'];
      var cls = all.map(function (s) { var o = []; s.forEach(function (k, i) { (o[k] = o[k] || []).push(L[i]); }); return o; });
      var seen = {}, bos = [], fer = [];
      all.forEach(function (s) { var t = s.slice().sort().join(','); if (!seen[t]) { seen[t] = 1; var o = []; s.forEach(function (k) { (o[k] = o[k] || []).push('•'); }); bos.push(o); var dup = s.slice().sort().some(function (v, i, a) { return i && v === a[i - 1]; }); if (!dup) fer.push(o); } });
      function col(title, col, items, labels, note) {
        return '<div style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:0.5rem;"><div style="font-family:var(--font-sans);font-weight:700;color:' + col + ';margin-bottom:0.3rem;">' + title + ': ' + items.length + '</div>' +
          '<div style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.3rem;">' + note + '</div>' + items.map(function (o) { return box(o, labels); }).join('') + (items.length ? '' : '<div style="font-family:var(--font-sans);font-size:0.85rem;color:var(--ink-muted);">none: more particles than states</div>') + '</div>';
      }
      grid.innerHTML = col('Distinguishable (classical)', BLUE, cls, true, 'Labelled particles; swapping two gives a new state.') +
        col('Bosons', AMBER, bos, false, 'Identical; any number may share a state.') +
        col('Fermions', PURPLE, fer, false, 'Identical; at most one per state.');
      var msg = '';
      if (N === 2) {
        var pc = 1 / M, pb = M / bos.length;
        msg = ' If every arrangement is equally likely, the chance that both particles share a state is <strong>' + sig(pc, 2) + '</strong> for classical particles, <strong>' + sig(pb, 2) + '</strong> for bosons and <strong>0</strong> for fermions.';
      }
      out.innerHTML = 'Ways to place ' + N + ' particle' + (N > 1 ? 's' : '') + ' in ' + M + ' states: <strong>' + cls.length + '</strong> classical, <strong>' + bos.length + '</strong> for bosons, <strong>' + fer.length + '</strong> for fermions.' + msg +
        NOTE + 'Bosons “bunch”: identical particles crowd together more than classical ones would. Fermions avoid one another. These differences in counting are the whole of quantum statistics.</span>';
    }
    draw();
  };

  /* Occupation numbers: three distributions, and electrons in copper */
  FIG['fig-sm-fermi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, T = 3000, EF = 7.0;
    choices(container, ['Compare the three distributions', 'Electrons in copper'], mode, function (i) { mode = i; ctr.style.display = mode ? '' : 'none'; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container); ctr.style.display = 'none';
    FIG.slider(ctr, { id: 'sm-fd-t', label: 'Temperature (K)', min: 0, max: 50000, step: 500, value: T, onChange: function (v) { T = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, mode ? 'Occupancy of electron energy levels in copper at the chosen temperature' : 'Average occupancy of a state against its energy for fermions, bosons and classical particles'), svg = A.svg, fs = A.fs, W = A.W;
      if (!mode) {
        var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 206, x0: -3, x1: 5, y0: 0, y1: 2.5, xt: ticks(-3, 5, 1, function (v) { return String(v); }), yt: ticks(0, 2.5, 0.5, function (v) { return sig(v, 2); }), xl: '(ε − μ) / kT', yl: 'average particles per state' });
        var fd = [], mb = [], be = [];
        for (var i = 0; i <= 400; i++) {
          var x = -3 + 8 * i / 400;
          fd.push([F.X(x), F.Y(1 / (Math.exp(x) + 1))]);
          mb.push([F.X(x), F.Y(Math.min(2.6, Math.exp(-x)))]);
          if (x > 0.33) be.push([F.X(x), F.Y(Math.min(2.6, 1 / (Math.exp(x) - 1)))]);
        }
        line(svg, mb, BLUE, 2, { 'stroke-dasharray': '6 4' }); line(svg, be, AMBER, 2.4); line(svg, fd, PURPLE, 2.4);
        el('line', { x1: F.X(-3), y1: F.Y(1), x2: F.X(5), y2: F.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, W - 16, 26, 'Bose–Einstein', { anchor: 'end', size: fs(10), fill: AMBER, weight: 700 });
        txt(svg, W - 16, 40, 'Fermi–Dirac', { anchor: 'end', size: fs(10), fill: PURPLE, weight: 700 });
        txt(svg, W - 16, 54, 'classical (Boltzmann)', { anchor: 'end', size: fs(10), fill: BLUE, weight: 700 });
        out.innerHTML = 'Fermions: n = 1/(e<sup>(ε−μ)/kT</sup> + 1), never more than 1. Bosons: n = 1/(e<sup>(ε−μ)/kT</sup> − 1), which grows without limit as ε approaches μ. Classical: n = e<sup>−(ε−μ)/kT</sup>.' +
          NOTE + 'Far above μ, where states are sparsely occupied, all three agree: this is the classical limit used in Parts 3–5. They differ only when states become crowded, at low temperature or high density.</span>';
      } else {
        var F2 = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 206, x0: 0, x1: 10, y0: 0, y1: 1.1, xt: ticks(0, 10, 2, function (v) { return v + ' eV'; }), yt: ticks(0, 1, 0.5, function (v) { return sig(v, 2); }), xl: 'electron energy', yl: 'occupancy' });
        var kT = 8.617e-5 * T, occ = [], dens = [], mx = 0;
        function f(E) { return T === 0 ? (E < EF ? 1 : E === EF ? 0.5 : 0) : 1 / (Math.exp((E - EF) / kT) + 1); }
        for (var j = 0; j <= 400; j++) { var E = 10 * j / 400; occ.push([F2.X(E), F2.Y(f(E))]); dens.push(Math.sqrt(E) * f(E)); mx = Math.max(mx, Math.sqrt(E)); }
        var poly = [[F2.X(0), F2.Y(0)]].concat(dens.map(function (d, j) { return [F2.X(10 * j / 400), F2.Y(d / Math.sqrt(10) * 0.95)]; })).concat([[F2.X(10), F2.Y(0)]]);
        el('polygon', { points: poly.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: TEAL, opacity: 0.2 }, svg);
        line(svg, occ, PURPLE, 2.6);
        el('line', { x1: F2.X(EF), y1: 12, x2: F2.X(EF), y2: 206, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, F2.X(EF) + 4, 24, 'Fermi energy 7.0 eV', { anchor: 'start', size: fs(9.5), fill: c.muted });
        txt(svg, F2.X(0.3), F2.Y(0.2), 'filled electron states', { anchor: 'start', size: fs(9.5), fill: TEAL, weight: 700 });
        out.innerHTML = 'At <strong>' + T.toLocaleString('en-GB') + ' K</strong>, kT = ' + sig(kT, 2) + ' eV, against a Fermi energy of 7.0 eV (a Fermi temperature of 81,000 K). Only electrons within a few kT of the Fermi energy, about <strong>' + sig(Math.min(100, kT / EF * 100), 2) + ' %</strong> of them, can change state.' +
          NOTE + 'Pauli’s principle stacks the electrons up to 7 eV even at absolute zero. Heating only blurs the top edge. Copper melts at 1,358 K, so for an ordinary metal the edge stays sharp; that is why metals’ electrons add so little to their heat capacity.</span>';
      }
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Planck's black-body spectrum */
  FIG['fig-sm-planck'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lt = Math.log10(5772);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'sm-pl-t', label: 'Temperature (log₁₀ K)', min: 2.4, max: 4.2, step: 0.01, value: Math.round(lt * 100) / 100, onChange: function (v) { lt = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    [['Room (293 K)', 293], ['Body (310 K)', 310], ['Lava (1,400 K)', 1400], ['Lamp filament (2,800 K)', 2800], ['Sun (5,772 K)', 5772], ['Blue star (12,000 K)', 12000]].forEach(function (p) {
      var b = btn(p[0], row); b.addEventListener('click', function () { lt = Math.log10(p[1]); sl.setValue(Math.round(lt * 100) / 100); draw(); });
    });
    var out = div('', container); out.style.cssText = READ_CSS;
    var HC = H_PL * 2.99792458e8;
    function B(lm, T) { var x = HC / (lm * KB * T); if (x > 700) return 0; return 2 * H_PL * 8.98755e16 / Math.pow(lm, 5) / (Math.exp(x) - 1) * 1e-6; }
    function RJ(lm, T) { return 2 * 2.99792458e8 * KB * T / Math.pow(lm, 4) * 1e-6; }
    function draw() {
      var c = C(), T = Math.pow(10, lt), A = newSVG(svgWrap, container, 280, 'Black-body spectrum at the chosen temperature on logarithmic axes'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 12, T: 12, B: 222, x0: 0.1, x1: 100, y0: 1e-4, y1: 1e9, logX: true, logY: true, xt: [[0.1, '0.1 µm'], [1, '1 µm'], [10, '10 µm'], [100, '100 µm']], yt: logTicks(-4, 9, 2), xl: 'wavelength (logarithmic scale)', yl: 'brightness (W m⁻² sr⁻¹ µm⁻¹)' });
      var cols = ['#7c3aed', '#2563eb', '#16a34a', '#eab308', '#ea580c', '#dc2626'];
      for (var k = 0; k < 6; k++) el('rect', { x: F.X(0.38 + k * 0.07), y: 12, width: F.X(0.38 + (k + 1) * 0.07) - F.X(0.38 + k * 0.07), height: 210, fill: cols[k], opacity: 0.12 }, svg);
      txt(svg, F.X(0.55), 26, 'visible', { size: fs(9.5), fill: c.muted });
      function curve(TT, col, w, fn, dash) {
        var pts = [];
        for (var i = 0; i <= 300; i++) { var lu = Math.pow(10, -1 + 3 * i / 300), v = fn(lu * 1e-6, TT); if (v > 1e-4) pts.push([F.X(lu), F.Y(Math.min(1e9, v))]); else if (pts.length) { line(svg, pts, col, w, dash ? { 'stroke-dasharray': dash } : {}); pts = []; } }
        line(svg, pts, col, w, dash ? { 'stroke-dasharray': dash } : {});
      }
      curve(293, c.faint, 1.2, B); curve(5772, c.faint, 1.2, B);
      curve(T, AMBER, 1.6, RJ, '5 4');
      curve(T, RED, 2.6, B);
      var lmax = 2.897771955e-3 / T * 1e6;
      if (lmax >= 0.1 && lmax <= 100) { el('circle', { cx: F.X(lmax), cy: F.Y(B(lmax * 1e-6, T)), r: 4.5, fill: RED }, svg); }
      txt(svg, W - 16, 26, 'Planck', { anchor: 'end', size: fs(10), fill: RED, weight: 700 });
      txt(svg, W - 16, 40, 'classical (Rayleigh–Jeans)', { anchor: 'end', size: fs(10), fill: AMBER, weight: 700 });
      var P = 5.670374e-8 * Math.pow(T, 4);
      out.innerHTML = 'At <strong>' + Math.round(T).toLocaleString('en-GB') + ' K</strong> the spectrum peaks at <strong>λ<sub>max</sub> = ' + (lmax < 1 ? Math.round(lmax * 1000) + ' nm' : sig(lmax, 3) + ' µm') + '</strong> (Wien’s law, λ<sub>max</sub>T = 2.898 mm·K), and each square metre of surface radiates <strong>σT⁴ = ' + (P >= 1e6 ? sig(P / 1e6, 3) + ' MW' : P >= 1e3 ? sig(P / 1e3, 3) + ' kW' : sig(P, 3) + ' W') + '</strong>.' +
        NOTE + 'The classical prediction (dashed) agrees at long wavelengths but rises without limit at short ones: the “ultraviolet catastrophe”. Planck’s quanta cut it off, because short-wavelength modes need a quantum hf much larger than kT. Faint curves: room temperature and the Sun.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Heat capacity of solids: Einstein and Debye */
  FIG['fig-sm-debye'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MAT = [['Lead', 105], ['Copper', 343], ['Aluminium', 428], ['Diamond', 2230]], mi = 3, T = 300;
    choices(container, MAT.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-db-t', label: 'Temperature (K)', min: 5, max: 1200, step: 5, value: T, onChange: function (v) { T = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function debye(t) { var xm = Math.min(1 / t, 60), n = 200, h = xm / n, s = 0; for (var i = 0; i <= n; i++) { var x = i * h, g = x < 1e-6 ? 0 : Math.pow(x, 4) * Math.exp(x) / Math.pow(Math.exp(x) - 1, 2); if (x > 700) g = 0; s += g * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return 3 * t * t * t * s * h / 3; }
    function einst(t) { var x = 1 / t; if (x > 600) return 0; var e = Math.exp(x); return x * x * e / ((e - 1) * (e - 1)); }
    function draw() {
      var c = C(), th = MAT[mi][1], A = newSVG(svgWrap, container, 260, 'Heat capacity of a solid against temperature in the Einstein and Debye models'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 12, T: 12, B: 206, x0: 0, x1: 1200, y0: 0, y1: 1.1, xt: ticks(0, 1200, 200, function (v) { return v + ' K'; }), yt: ticks(0, 1, 0.25, function (v) { return sig(v, 2); }), xl: 'temperature', yl: 'C / 3R per mole' });
      el('line', { x1: F.X(0), y1: F.Y(1), x2: F.X(1200), y2: F.Y(1), stroke: c.faint, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, F.X(1200) - 4, F.Y(1) - 5, 'Dulong–Petit (classical)', { anchor: 'end', size: fs(9.5), fill: c.muted });
      el('line', { x1: F.X(293), y1: 12, x2: F.X(293), y2: 206, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F.X(293) + 4, 206 - 6, 'room temperature', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var pd = [], pe = [], tE = 0.806 * th;
      for (var i = 1; i <= 240; i++) { var TT = i * 5; pd.push([F.X(TT), F.Y(debye(TT / th))]); pe.push([F.X(TT), F.Y(einst(TT / tE))]); }
      line(svg, pe, BLUE, 2, { 'stroke-dasharray': '6 4' }); line(svg, pd, PURPLE, 2.6);
      el('circle', { cx: F.X(T), cy: F.Y(debye(T / th)), r: 5, fill: AMBER }, svg);
      txt(svg, W - 16, 30, 'Debye', { anchor: 'end', size: fs(10), fill: PURPLE, weight: 700 });
      txt(svg, W - 16, 44, 'Einstein', { anchor: 'end', size: fs(10), fill: BLUE, weight: 700 });
      var cd = debye(T / th);
      out.innerHTML = MAT[mi][0] + ' (Debye temperature θ<sub>D</sub> = ' + th.toLocaleString('en-GB') + ' K) at ' + T + ' K: <strong>C = ' + sig(cd, 2) + ' × 3R = ' + sig(cd * 3 * R_GAS, 3) + ' J/(mol·K)</strong>.' +
        NOTE + 'Below about θ<sub>D</sub>/10 the Debye curve follows C ∝ T³, matching experiments; Einstein’s single-frequency model falls too fast. Stiff, light diamond is far from the classical value even at room temperature, while soft, heavy lead is already there.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Bose–Einstein condensation */
  FIG['fig-sm-bec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var trap = 1, t = 0.6;
    choices(container, ['Gas in a box', 'Gas in a magnetic trap'], trap, function (i) { trap = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'sm-bec-t', label: 'Temperature T / T_c', min: 0, max: 1.6, step: 0.01, value: t, onChange: function (v) { t = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function frac(tt) { return tt >= 1 ? 0 : 1 - Math.pow(tt, trap ? 3 : 1.5); }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Fraction of atoms in the condensate against temperature, and the density profile of the cloud'), svg = A.svg, fs = A.fs, W = A.W;
      var w1 = wide ? W / 2 - 10 : W, ox2 = wide ? W / 2 + 10 : 0, oy2 = wide ? 0 : 240;
      var F = frame(svg, c, fs, { L: 44, R: w1 - 8, T: 12, B: 200, x0: 0, x1: 1.6, y0: 0, y1: 1.05, xt: ticks(0, 1.6, 0.4, function (v) { return sig(v, 2); }), yt: ticks(0, 1, 0.25, function (v) { return Math.round(v * 100) + '%'; }), xl: 'T / T_c', yl: 'atoms in the condensate' });
      var pts = []; for (var i = 0; i <= 160; i++) { var x = i / 100; pts.push([F.X(x), F.Y(frac(x))]); }
      line(svg, pts, TEAL, 2.6);
      el('circle', { cx: F.X(t), cy: F.Y(frac(t)), r: 5, fill: AMBER }, svg);
      /* density profile */
      var g = el('g', { transform: 'translate(' + ox2 + ',' + oy2 + ')' }, svg), W2 = W - ox2;
      var f0 = frac(t), sth = 0.25 * Math.sqrt(Math.max(t, 0.05)), sc = 0.03, prof = [], mx = 0;
      for (var j = 0; j <= 200; j++) { var u = -1 + j / 100, th = (1 - f0) * Math.exp(-u * u / (2 * sth * sth)) / (sth * Math.sqrt(2 * Math.PI)), cd = f0 * Math.exp(-u * u / (2 * sc * sc)) / (sc * Math.sqrt(2 * Math.PI)); prof.push([u, th, th + cd]); mx = Math.max(mx, th + cd); }
      var ymax = Math.max(mx, 3) * 1.05;
      var F2 = frame(g, c, fs, { L: 20, R: W2 - 10, T: 12, B: 200, x0: -1, x1: 1, y0: 0, y1: ymax, xt: [[-1, ''], [0, 'centre of trap'], [1, '']], yt: [], xl: 'position across the cloud', yl: '' });
      el('polygon', { points: [[F2.X(-1), F2.Y(0)]].concat(prof.map(function (p) { return [F2.X(p[0]), F2.Y(p[2])]; })).concat([[F2.X(1), F2.Y(0)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: TEAL, opacity: 0.35 }, g);
      line(g, prof.map(function (p) { return [F2.X(p[0]), F2.Y(p[1])]; }), BLUE, 1.6, { 'stroke-dasharray': '4 3' });
      txt(g, W2 - 14, 26, 'thermal atoms (dashed)', { anchor: 'end', size: fs(9.5), fill: BLUE, weight: 700 });
      if (f0 > 0) txt(g, W2 - 14, 40, 'condensate (sharp peak)', { anchor: 'end', size: fs(9.5), fill: TEAL, weight: 700 });
      out.innerHTML = 'At T = ' + sig(t, 2) + ' T<sub>c</sub>, <strong>' + Math.round(frac(t) * 100) + ' %</strong> of the atoms are in the single lowest-energy state. ' + (trap ? 'In a harmonic trap the fraction is 1 − (T/T<sub>c</sub>)³.' : 'In a box the fraction is 1 − (T/T<sub>c</sub>)<sup>3/2</sup>.') +
        NOTE + 'Above T<sub>c</sub> the atoms spread over many states in a broad thermal cloud. Below it a macroscopic number pile into one quantum state, which appears as a sharp spike in the middle of the cloud, the signature seen in the 1995 experiments.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-sm7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'How many ways can two identical bosons be placed in two states?', options: ['1', '2', '3', '4'], answer: 2, explanation: 'Both in the first, both in the second, or one in each.' },
      { question: 'Fermions differ from bosons because…', options: ['They are heavier', 'No two can occupy the same quantum state', 'They are always charged', 'They do not interact'], answer: 1, explanation: 'Pauli’s exclusion principle.' },
      { question: 'Which particles are fermions?', options: ['Photons', 'Helium-4 atoms', 'Electrons, protons and neutrons', 'Phonons'], answer: 2, explanation: 'Particles with half-integer spin are fermions.' },
      { question: 'The classical Boltzmann distribution is a good approximation when…', options: ['States are sparsely occupied', 'Temperature is very low', 'Density is very high', 'Never'], answer: 0, explanation: 'Then the ±1 in the quantum formulas does not matter.' },
      { question: 'The “ultraviolet catastrophe” was…', options: ['Sunburn', 'The classical prediction of infinite short-wavelength radiation from a hot body', 'A failed experiment', 'The ozone hole'], answer: 1, explanation: 'Planck’s quanta resolved it.' },
      { question: 'The Sun’s spectrum peaks near 500 nm. A body at 310 K peaks near…', options: ['500 nm', '1 µm', '9 µm', '1 mm'], answer: 2, explanation: 'Wien’s law: λ_max T = 2.9 mm·K.' },
      { question: 'Diamond has a low heat capacity at room temperature because…', options: ['It is transparent', 'Its stiff bonds give vibrational quanta larger than kT', 'It has few electrons', 'It is a fermion'], answer: 1, explanation: 'Its Debye temperature is 2,230 K.' },
      { question: 'Electrons in copper fill states up to the Fermi energy of about 7 eV because…', options: ['They are very hot', 'Pauli’s principle forces them into higher and higher states', 'Copper is magnetic', 'They are bosons'], answer: 1, explanation: 'Even at absolute zero.' },
      { question: 'A white dwarf star is held up against gravity by…', options: ['Nuclear fusion', 'Electron degeneracy pressure', 'Magnetic fields', 'Radiation pressure'], answer: 1, explanation: 'Up to the Chandrasekhar limit of about 1.4 solar masses.' },
      { question: 'In a Bose–Einstein condensate…', options: ['Atoms fuse into molecules', 'A large fraction of atoms occupy the same lowest quantum state', 'Atoms become fermions', 'The gas becomes hot'], answer: 1, explanation: 'First made with dilute gases in 1995.' }
    ]);
  };

})();
