/* ==========================================================================
   RNLearn — Photonic Quantum Computing and Sensing (Particles of Light, Part 12)
   Figures: series map, timeline, probabilistic gates and multiplexing,
   programmable Mach-Zehnder mesh, phase-sensing limits, quiz.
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
  var QP_PARTS = [
    ['What Is Light? From Waves to Photons', 'Light as a wave, photon energy and momentum, counting photons, interference one photon at a time, and the beam splitter test that proves photons are indivisible.', 'Light'],
    ['Polarisation: The Photon as a Qubit', 'Polarisers and Malus’s law, waveplates, the Poincaré sphere, three-polariser surprises and a single photon as a quantum bit.', 'Polarisation'],
    ['Single-Photon Interference', 'Mach–Zehnder interferometers, which-path information, complementarity, the quantum eraser and delayed choice.', 'Interference'],
    ['Counting Photons', 'Poisson, thermal and sub-Poissonian light, the Hanbury Brown–Twiss experiment, bunching, antibunching and g⁽²⁾.', 'Statistics'],
    ['Quantising Light', 'Modes as oscillators, Fock states, the vacuum, coherent states, quadratures, shot noise and squeezed light.', 'Quantum states'],
    ['Light Meets Matter', 'Two-level atoms, absorption and emission, Rabi oscillations, the laser, cavities, the Purcell effect and strong coupling.', 'Light–matter'],
    ['Sources of Quantum Light', 'Single atoms, quantum dots and colour centres, parametric down-conversion and four-wave mixing; brightness, purity and indistinguishability.', 'Sources'],
    ['Two-Photon Interference', 'The Hong–Ou–Mandel effect, bosonic bunching, measuring indistinguishability, and boson sampling.', 'HOM'],
    ['Detecting Single Photons', 'Photomultipliers, avalanche diodes, superconducting nanowires and transition-edge sensors; efficiency, dark counts and timing jitter.', 'Detectors'],
    ['Entangled Photons', 'Polarisation entanglement, Bell tests from Clauser and Aspect to loophole-free experiments, teleportation and entanglement swapping.', 'Entanglement'],
    ['Quantum Communication', 'BB84 and E91, decoy states, fibre and satellite QKD, quantum repeaters and the quantum internet.', 'Communication'],
    ['Photonic Quantum Computing and Sensing', 'Linear optical gates, measurement-based computing, integrated photonic chips, quantum advantage experiments and quantum-enhanced sensing.', 'Computing']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = QP_PART, sel = CUR, N = QP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[Math.floor(i / 3)]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 3 : 12, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the twelve parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + QP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, QP_PARTS[i][2], { size: fs(narrow ? 9 : 8.5), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + QP_PARTS[sel - 1][0] + '.</strong> ' + QP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: light and photons (Parts 1–3). Green: quantum states of light (4–6). Amber: the toolbox of sources, interference and detectors (7–9). Teal: entanglement and applications (10–12).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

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



  var QP_PART = 12;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp12-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Computing', color: PURPLE },
      { name: 'Chips and machines', color: TEAL },
      { name: 'Sensing and imaging', color: AMBER }
    ], [
      { year: '1981', icon: '🌀', era: 2, sec: 7, title: 'Squeezing for interferometers', text: 'Carlton Caves shows that squeezed light in an interferometer’s unused port reduces quantum noise.' },
      { year: '1994', icon: '🔺', era: 1, sec: 5, title: 'Any unitary from beam splitters', text: 'Reck, Zeilinger and colleagues show a mesh of beam splitters and phases can perform any linear transformation.' },
      { year: '1995', icon: '👻', era: 2, sec: 8, title: 'Ghost imaging', text: 'Pittman, Shih and colleagues form an image from correlations between entangled photons.' },
      { year: '2001', icon: '🧠', era: 0, sec: 3, title: 'KLM', text: 'Knill, Laflamme and Milburn show linear optics, single photons and detectors suffice for quantum computing.' },
      { year: '2001', icon: '🕸️', era: 0, sec: 4, title: 'One-way computing', text: 'Raussendorf and Briegel propose computing by measuring a cluster state.' },
      { year: '2001', icon: '🔲', era: 0, sec: 6, title: 'GKP code', text: 'Gottesman, Kitaev and Preskill propose encoding a qubit in a grid state of an oscillator.' },
      { year: '2003', icon: '🔀', era: 0, sec: 3, title: 'Optical CNOT', text: 'O’Brien, White and colleagues demonstrate an all-optical controlled-NOT gate.' },
      { year: '2004', icon: '🎯', era: 2, sec: 7, title: 'NOON-state superresolution', text: 'Mitchell, Lundeen and Steinberg measure phase with a three-photon entangled state.' },
      { year: '2005', icon: '🧩', era: 0, sec: 4, title: 'Cluster-state computing', text: 'Walther and colleagues run one-way quantum computing on a four-photon cluster.' },
      { year: '2008', icon: '💾', era: 1, sec: 5, title: 'Quantum circuits on chips', text: 'Politi, O’Brien and colleagues put a photonic CNOT gate on a silicon chip.' },
      { year: '2008', icon: '🔦', era: 2, sec: 8, title: 'Quantum illumination', text: 'Seth Lloyd proposes using entanglement to detect objects hidden in noise.' },
      { year: '2014', icon: '🐱', era: 2, sec: 8, title: 'Imaging with undetected photons', text: 'A Vienna team images an object with photons that are never detected.' },
      { year: '2018', icon: '🔬', era: 1, sec: 5, title: 'Large-scale silicon chip', text: 'Wang and colleagues control high-dimensional entanglement on a chip with over 550 components.' },
      { year: '2019', icon: '🧶', era: 1, sec: 6, title: 'Giant cluster states', text: 'Groups in Denmark and Japan generate 2D cluster states of thousands of light modes.' },
      { year: '2024', icon: '▦', era: 0, sec: 6, title: 'GKP states of light', text: 'Konno and colleagues in Tokyo generate GKP states of travelling light.' },
      { year: '2025', icon: '🌅', era: 1, sec: 6, title: 'Aurora', text: 'Xanadu reports a modular photonic machine of 35 chips networked by fibre.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Probabilistic gates and multiplexing
     ----------------------------------------------------------------------- */
  FIG['fig-qp-gates'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PS = [1 / 9, 1 / 4, 1 / 2, 3 / 4], PL = ['1/9', '1/4', '1/2', '3/4'], pi = 0, M = 1, loss = 0, K = 10, KMAX = 100;
    var row = div('', container); row.style.cssText = ROW_CSS;
    row.insertAdjacentHTML('beforeend', '<span style="font-family:var(--font-sans);font-size:0.9rem;color:var(--ink-secondary);margin-right:0.3rem;">Gate success p:</span>');
    choices(row, PL, pi, function (i) { pi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-ga-m', label: 'Multiplexed attempts per gate', min: 1, max: 64, step: 1, value: M, onChange: function (v) { M = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-ga-l', label: 'Loss per gate, including switching (%)', min: 0, max: 5, step: 0.1, value: loss, onChange: function (v) { loss = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-ga-k', label: 'Number of gates in the circuit', min: 1, max: KMAX, step: 1, value: K, onChange: function (v) { K = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), H = 300, A = newSVG(svgWrap, container, H, 'Circuit success probability against number of gates'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 56, R = W - 14, T = 16, B = H - 44, p = PS[pi], t = 1 - loss / 100;
      var g1 = p * t, gM = (1 - Math.pow(1 - p, M)) * t, Y0 = 1e-30;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: KMAX, y0: Y0, y1: 1, logY: true, xt: ticks(0, KMAX, 20, function (v) { return v; }), yt: logTicks(-30, 0, 5), xl: 'number of gates' });
      txt(svg, 14, (T + B) / 2, 'P(whole circuit succeeds)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var a = [], b = [];
      for (var k = 0; k <= KMAX; k++) { a.push([F.X(k), F.Y(Math.max(Y0, Math.pow(g1, k)))]); b.push([F.X(k), F.Y(Math.max(Y0, Math.pow(gM, k)))]); }
      line(svg, a, RED, 2.2);
      if (M > 1) line(svg, b, TEAL, 2.6);
      el('line', { x1: F.X(K), y1: T, x2: F.X(K), y2: B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      var s1 = Math.pow(g1, K), sM = Math.pow(gM, K);
      el('circle', { cx: F.X(K), cy: F.Y(Math.max(Y0, s1)), r: 5, fill: RED, stroke: c.surface, 'stroke-width': 1.5 }, svg);
      if (M > 1) el('circle', { cx: F.X(K), cy: F.Y(Math.max(Y0, sM)), r: 5, fill: TEAL, stroke: c.surface, 'stroke-width': 1.5 }, svg);
      txt(svg, R - 4, T + 12, 'red: one attempt per gate', { anchor: 'end', size: fs(9), fill: RED });
      if (M > 1) txt(svg, R - 4, T + 26, 'teal: ' + M + ' attempts per gate', { anchor: 'end', size: fs(9), weight: 700, fill: TEAL });
      function pr(v) { return v < 1e-30 ? 'below 10⁻³⁰' : sci(v, 2); }
      out.innerHTML = 'Each gate: success <strong>' + PL[pi] + '</strong>' + (loss > 0 ? ', ' + sig(loss, 2) + '% loss' : '') + '. A ' + K + '-gate circuit succeeds with probability <strong>' + pr(s1) + '</strong> on one attempt per gate' + (s1 > 1e-30 ? ' (about ' + sci(1 / s1, 2) + ' tries needed)' : '') + (M > 1 ? '; with ' + M + ' multiplexed attempts per gate, <strong>' + pr(sM) + '</strong>' : '') + '.' +
        NOTE + 'Model: independent heralded gates; a multiplexed gate succeeds if any of its attempts does, and the success is switched onwards. Loss per gate applies either way and cannot be undone by multiplexing. Real schemes also use teleportation and error correction.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. A programmable four-mode Mach–Zehnder mesh
     ----------------------------------------------------------------------- */
  FIG['fig-qp-mesh'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MZ = [{ m: 0, col: 0 }, { m: 2, col: 0 }, { m: 1, col: 1 }, { m: 0, col: 2 }, { m: 2, col: 2 }, { m: 1, col: 3 }];
    var th = [Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2], ph = [0, 0, 0, 0, 0, 0], inp = 0, seed = 3;
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    r1.insertAdjacentHTML('beforeend', '<span style="font-family:var(--font-sans);font-size:0.9rem;color:var(--ink-secondary);margin-right:0.3rem;">Photon enters:</span>');
    choices(r1, ['Input 1', 'Input 2', 'Input 3', 'Input 4'], 0, function (i) { inp = i; draw(); });
    var r2 = div('', container); r2.style.cssText = ROW_CSS;
    function setAll(v) { for (var i = 0; i < 6; i++) { th[i] = v; ph[i] = 0; } draw(); }
    btn('All cross', r2).addEventListener('click', function () { setAll(0); });
    btn('All 50:50', r2).addEventListener('click', function () { setAll(Math.PI / 2); });
    btn('All bar', r2).addEventListener('click', function () { setAll(Math.PI); });
    btn('Randomise phases', r2).addEventListener('click', function () {
      seed = (seed * 9301 + 49297) % 233280;
      var s = seed; function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
      for (var i = 0; i < 6; i++) { th[i] = Math.acos(1 - 2 * r()); ph[i] = 2 * Math.PI * r(); }
      draw();
    });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function apply(v, k) {
      // MZI on modes m, m+1: external phase on top input, then BS · diag(e^{iθ},1) · BS with BS = [[1,i],[i,1]]/√2
      var m = MZ[k].m, a = v[m], b = v[m + 1];
      a = [a[0] * Math.cos(ph[k]) - a[1] * Math.sin(ph[k]), a[0] * Math.sin(ph[k]) + a[1] * Math.cos(ph[k])];
      function bs(x, y) { var s = Math.SQRT1_2; return [[s * (x[0] - y[1]), s * (x[1] + y[0])], [s * (y[0] - x[1]), s * (y[1] + x[0])]]; }
      var o = bs(a, b), t = th[k], u = [o[0][0] * Math.cos(t) - o[0][1] * Math.sin(t), o[0][0] * Math.sin(t) + o[0][1] * Math.cos(t)];
      var o2 = bs(u, o[1]);
      v[m] = o2[0]; v[m + 1] = o2[1];
    }
    function label(t) { var d = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (Math.abs(d) < 1e-6 || Math.abs(d - 2 * Math.PI) < 1e-6) return 'cross'; if (Math.abs(d - Math.PI / 2) < 1e-6) return '50:50'; if (Math.abs(d - Math.PI) < 1e-6) return 'bar'; return Math.round(d / DEG) + '°'; }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, nw = wrapW < 560;
      var H = 250, A = newSVG(svgWrap, container, H, 'A four-mode interferometer mesh with photon probability flow'), W = A.W, svg = A.svg, fs = A.fs;
      var L = nw ? 40 : 70, R = W - (nw ? 70 : 120), T = 40, gap = 46;
      var cols = 4, cw = (R - L) / (cols + 0.5);
      function Y(m) { return T + m * gap; }
      var v = [[0, 0], [0, 0], [0, 0], [0, 0]]; v[inp] = [1, 0];
      var stages = [v.map(function (z) { return z[0] * z[0] + z[1] * z[1]; })];
      for (var col = 0; col < cols; col++) {
        MZ.forEach(function (mz, k) { if (mz.col === col) apply(v, k); });
        stages.push(v.map(function (z) { return z[0] * z[0] + z[1] * z[1]; }));
      }
      for (var m = 0; m < 4; m++) {
        txt(svg, L - 10, Y(m) + 4, String(m + 1), { anchor: 'end', size: fs(10), weight: 700, fill: m === inp ? BLUE : c.muted });
        for (var s = 0; s <= cols; s++) {
          var x0 = s === 0 ? L : L + cw * (s - 0.5) + cw * 0.35, x1 = s === cols ? R : L + cw * (s + 0.5) - cw * 0.35;
          if (s === 0) x1 = L + cw * 0.5 - cw * 0.35;
          var I = stages[s][m];
          el('line', { x1: x0, y1: Y(m), x2: x1, y2: Y(m), stroke: c.border, 'stroke-width': 2 }, svg);
          if (I > 0.002) el('line', { x1: x0, y1: Y(m), x2: x1, y2: Y(m), stroke: BLUE, 'stroke-width': 2 + 9 * I, opacity: 0.25 + 0.75 * I, 'stroke-linecap': s === 0 ? 'round' : 'butt' }, svg);
        }
      }
      for (col = 0; col < cols; col++) {
        for (m = 0; m < 4; m++) {
          var covered = MZ.some(function (mz) { return mz.col === col && (mz.m === m || mz.m + 1 === m); });
          if (covered) continue;
          var xa = L + cw * (col + 0.5) - cw * 0.35, xb = L + cw * (col + 0.5) + cw * 0.35, Ic = stages[col + 1][m];
          el('line', { x1: xa, y1: Y(m), x2: xb, y2: Y(m), stroke: c.border, 'stroke-width': 2 }, svg);
          if (Ic > 0.002) el('line', { x1: xa, y1: Y(m), x2: xb, y2: Y(m), stroke: BLUE, 'stroke-width': 2 + 9 * Ic, opacity: 0.25 + 0.75 * Ic }, svg);
        }
      }
      MZ.forEach(function (mz, k) {
        var cx = L + cw * (mz.col + 0.5), y0 = Y(mz.m) - 12, bw = cw * 0.7;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Interferometer ' + (k + 1) + ', ' + label(th[k]) + '. Activate to change.', style: 'cursor:pointer;' }, svg);
        el('rect', { x: cx - bw / 2, y: y0, width: bw, height: gap + 24, rx: 8, fill: c.raised, stroke: c.ink2, 'stroke-width': 1.5 }, g);
        var lb = label(th[k]);
        if (lb === 'cross') { el('line', { x1: cx - bw / 2 + 8, y1: Y(mz.m), x2: cx + bw / 2 - 8, y2: Y(mz.m + 1), stroke: c.muted, 'stroke-width': 1.5 }, g); el('line', { x1: cx - bw / 2 + 8, y1: Y(mz.m + 1), x2: cx + bw / 2 - 8, y2: Y(mz.m), stroke: c.muted, 'stroke-width': 1.5 }, g); }
        else if (lb === 'bar') { el('line', { x1: cx - bw / 2 + 8, y1: Y(mz.m), x2: cx + bw / 2 - 8, y2: Y(mz.m), stroke: c.muted, 'stroke-width': 1.5 }, g); el('line', { x1: cx - bw / 2 + 8, y1: Y(mz.m + 1), x2: cx + bw / 2 - 8, y2: Y(mz.m + 1), stroke: c.muted, 'stroke-width': 1.5 }, g); }
        txt(g, cx, Y(mz.m) + gap / 2 + 4, lb, { size: nw ? fs(8) : fs(9.5), weight: 700, fill: PURPLE });
        keyClick(g, function () { var l = label(th[k]); th[k] = l === 'cross' ? Math.PI / 2 : l === '50:50' ? Math.PI : 0; ph[k] = 0; draw(); });
      });
      var P = stages[cols], bx = R + 12, bwid = W - bx - (nw ? 26 : 50);
      txt(svg, bx, T - 22, 'output', { anchor: 'start', size: fs(9.5), fill: c.muted });
      for (m = 0; m < 4; m++) {
        el('rect', { x: bx, y: Y(m) - 8, width: Math.max(1, bwid * P[m]), height: 16, rx: 3, fill: GREEN, opacity: 0.85 }, svg);
        txt(svg, bx + Math.max(1, bwid * P[m]) + 4, Y(m) + 4, Math.round(100 * P[m]) + '%', { anchor: 'start', size: fs(9.5), weight: 700, fill: c.ink });
      }
      txt(svg, (L + R) / 2, H - 14, 'tap an interferometer to change it', { size: fs(9), fill: c.muted });
      out.innerHTML = 'A photon entering input ' + (inp + 1) + ' leaves through outputs 1–4 with probabilities <strong>' + P.map(function (x) { return Math.round(100 * x) + '%'; }).join(', ') + '</strong>.' +
        NOTE + 'Each interferometer has two 50:50 couplers with an internal phase θ (cross: θ = 0, 50:50: θ = 90°, bar: θ = 180°) and an external phase on its upper input. Line thickness shows the probability of finding the photon in each waveguide. With all six phases free, this rectangular (Clements) mesh can implement any 4 × 4 unitary.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Phase sensing limits
     ----------------------------------------------------------------------- */
  FIG['fig-qp-sense'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eta = 90, sq = 10, lN = 2;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-se-e', label: 'Overall transmission η (%)', min: 50, max: 100, step: 1, value: eta, onChange: function (v) { eta = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-se-s', label: 'Squeezing (dB)', min: 0, max: 15, step: 0.5, value: sq, onChange: function (v) { sq = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-se-n', label: 'Photons used, N (log₁₀)', min: 0, max: 8, step: 0.1, value: lN, onChange: function (v) { lN = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), nw = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nw ? 400 : 320, A = newSVG(svgWrap, container, H, 'Phase uncertainty against number of photons'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 56, R = W - 14, T = 16, B = H - (nw ? 120 : 44), e = eta / 100, s2 = Math.pow(10, -sq / 10);
      function cl(N) { return 1 / Math.sqrt(e * N); }
      function sqz(N) { return Math.sqrt(e * s2 + 1 - e) / Math.sqrt(e * N); }
      function noon(N) { return 1 / (N * Math.pow(e, N / 2)); }
      function hb(N) { return 1 / N; }
      function bound(N) { return e < 1 ? Math.max(1 / N, Math.sqrt((1 - e) / (e * N))) : 1 / N; }
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 1, x1: 1e8, logX: true, y0: 1e-8, y1: 10, logY: true, xt: logTicks(0, 8, 2), yt: logTicks(-8, 1, 2), xl: 'number of photons N' });
      txt(svg, 14, (T + B) / 2, 'phase uncertainty (rad)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var S = [
        { f: hb, n: 'Heisenberg limit 1/N (no loss)', col: c.ink2, d: '6 4' },
        { f: bound, n: 'Best possible with loss', col: c.muted, d: '2 3' },
        { f: cl, n: 'Classical light (shot noise)', col: BLUE },
        { f: sqz, n: 'Squeezed + classical light', col: GREEN },
        { f: noon, n: 'NOON state (all N photons)', col: PURPLE }
      ];
      S.forEach(function (s) {
        var pts = [];
        for (var lx = 0; lx <= 8.0001; lx += 0.02) { var N = Math.pow(10, lx), y = s.f(N); if (y <= 10 && y >= 1e-8) pts.push([F.X(N), F.Y(y)]); else if (pts.length && y > 10) break; }
        line(svg, pts, s.col, s.d ? 1.6 : 2.4, s.d ? { 'stroke-dasharray': s.d } : {});
      });
      var N0 = Math.pow(10, lN);
      el('line', { x1: F.X(N0), y1: T, x2: F.X(N0), y2: B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      S.forEach(function (s) { var y = s.f(N0); if (y <= 10 && y >= 1e-8) el('circle', { cx: F.X(N0), cy: F.Y(y), r: 4.5, fill: s.col, stroke: c.surface, 'stroke-width': 1.5 }, svg); });
      var lx0 = nw ? L : R - 200, ly0 = nw ? B + 44 : T + 8;
      S.forEach(function (s, i) {
        var yy = ly0 + i * 14;
        el('line', { x1: lx0, y1: yy - 3, x2: lx0 + 18, y2: yy - 3, stroke: s.col, 'stroke-width': 2.4, 'stroke-dasharray': s.d || '' }, svg);
        txt(svg, lx0 + 24, yy, s.n, { anchor: 'start', size: fs(9), fill: c.ink2 });
      });
      var noonBest = 0; for (var n = 1; n <= 200; n++) if (noon(n) < cl(n)) noonBest = n;
      var gain = 20 * Math.log10(cl(N0) / sqz(N0));
      out.innerHTML = 'With <strong>' + sci(N0, 2) + '</strong> photons and ' + eta + '% transmission: classical light gives <strong>' + sci(cl(N0), 2) + ' rad</strong>; squeezed light <strong>' + sci(sqz(N0), 2) + ' rad</strong> (' + sig(gain, 2) + ' dB lower noise power)' + (noon(N0) < 10 ? '; a NOON state ' + sci(noon(N0), 2) + ' rad' : '; a NOON state of so many photons almost never survives') + '. ' +
        (noonBest > 1 ? 'NOON states beat classical light only up to about <strong>' + noonBest + ' photons</strong>.' : 'NOON states never beat classical light at this transmission.') +
        NOTE + 'Simple models: classical light 1/√(ηN); squeezed vacuum in the unused port √(ηe⁻²ʳ + 1 − η)/√(ηN); a single N-photon NOON state 1/(N η^(N/2)); the loss bound √((1 − η)/(ηN)) of Demkowicz-Dobrzański and colleagues, which applies for large N.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is the main difficulty in building quantum logic gates with photons?', options: ['Photons decohere quickly', 'Photons hardly interact with each other', 'Photons are too slow', 'Photons cannot be superposed'], answer: 1, explanation: 'Their isolation protects them but makes two-qubit gates hard.' },
      { question: 'What did the KLM scheme (2001) show?', options: ['Photons need strong nonlinear crystals to compute', 'Single photons, linear optics, detectors and feed-forward are enough for scalable quantum computing', 'Quantum computers are impossible with light', 'Photons can be cloned'], answer: 1, explanation: 'Measurement provides the effective interaction.' },
      { question: 'The 2003 Brisbane CNOT gate succeeded in roughly what fraction of attempts?', options: ['1/2', '1/4', '1/9', '1/100'], answer: 2, explanation: 'Confirmed by detecting the output photons.' },
      { question: 'In measurement-based quantum computing, the computation is carried out by…', options: ['applying many two-qubit gates during the computation', 'measuring qubits of a pre-prepared cluster state one at a time', 'heating the qubits', 'cloning qubits'], answer: 1, explanation: 'All entangling is done up front.' },
      { question: 'What can a mesh of Mach–Zehnder interferometers with tuneable phases do?', options: ['Only split light 50:50', 'Implement any linear (unitary) transformation of its modes', 'Amplify photons', 'Detect photons'], answer: 1, explanation: 'Reck et al. 1994; Clements et al. 2016.' },
      { question: 'The GKP code encodes a qubit in…', options: ['a single atom', 'a grid-like state of an oscillator, such as a light mode', 'the colour of a photon', 'a superconducting loop'], answer: 1, explanation: 'Its grid structure protects against small shifts.' },
      { question: 'With N independent photons, the best phase uncertainty is about…', options: ['1/N²', '1/N', '1/√N', '1'], answer: 2, explanation: 'The shot-noise or standard quantum limit.' },
      { question: 'Why are large NOON states impractical for sensing?', options: ['They are too bright', 'Losing any single photon destroys the phase information', 'They cannot be made', 'They only work with electrons'], answer: 1, explanation: 'Survival probability falls as ηᴺ.' },
      { question: 'Where is squeezed light already used routinely?', options: ['Mobile phones', 'Gravitational-wave detectors such as LIGO', 'Solar panels', 'Fibre-optic broadband'], answer: 1, explanation: 'It reduces quantum noise in the interferometers.' },
      { question: 'What did the 2014 Vienna experiment achieve?', options: ['Imaging with photons that were never detected', 'Teleporting an image', 'A quantum computer on a chip', 'Squeezed sunlight'], answer: 0, explanation: 'It used induced coherence between two photon-pair sources.' }
    ]);
  };
})();
