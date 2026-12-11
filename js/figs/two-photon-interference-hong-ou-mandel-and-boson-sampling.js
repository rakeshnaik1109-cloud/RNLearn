/* ==========================================================================
   RNLearn — Two-Photon Interference (Particles of Light, Part 8)
   Figures: series map, timeline, beam splitter amplitudes for bosons and
   fermions, HOM dip, three-photon boson sampler, quiz.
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



  var QP_PART = 8;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Two-photon interference', color: BLUE },
      { name: 'Applications', color: GREEN },
      { name: 'Boson sampling', color: PURPLE }
    ], [
      { year: '1979', icon: '🧮', era: 2, sec: 7, title: 'Permanents are hard', text: 'Leslie Valiant proves that computing the permanent of a matrix is #P-hard.' },
      { year: '1987', icon: '📉', era: 0, sec: 4, title: 'The Hong–Ou–Mandel dip', text: 'Hong, Ou and Mandel see coincidences vanish when two identical photons meet at a beam splitter.' },
      { year: '1988', icon: '🔁', era: 0, sec: 4, title: 'Shih and Alley', text: 'Yanhua Shih and Carroll Alley report a related two-photon interference experiment with down-converted pairs.' },
      { year: '1992', icon: '🪟', era: 1, sec: 6, title: 'Dispersion cancels', text: 'Steinberg, Kwiat and Chiao show dispersion cancels in the HOM dip and time single photons through glass.' },
      { year: '1995', icon: '🔔', era: 1, sec: 6, title: 'Bell-state measurement', text: 'Braunstein and Mann show how a beam splitter can identify some Bell states, the key step in teleportation.' },
      { year: '2002', icon: '🔷', era: 0, sec: 5, title: 'Identical photons from a dot', text: 'Santori and colleagues interfere consecutive photons from a single quantum dot.' },
      { year: '2006', icon: '🤝', era: 0, sec: 5, title: 'Independent sources', text: 'Photons from two separately trapped atoms, and from two independent pair sources, interfere.' },
      { year: '2010', icon: '🔀', era: 0, sec: 5, title: 'Two different dots', text: 'Photons from two remote quantum dots, tuned to the same colour, show HOM interference.' },
      { year: '2011', icon: '📜', era: 2, sec: 8, title: 'Boson sampling proposed', text: 'Aaronson and Arkhipov argue that sampling the outputs of a large linear-optical network is classically hard.' },
      { year: '2013', icon: '🧪', era: 2, sec: 8, title: 'First boson samplers', text: 'Groups in Brisbane, Oxford, Vienna and Rome perform boson sampling with three or four photons.' },
      { year: '2013', icon: '⚡', era: 0, sec: 3, title: 'Electrons antibunch', text: 'Bocquillon and colleagues see the fermionic counterpart of HOM interference with single electrons.' },
      { year: '2017', icon: '🌀', era: 2, sec: 8, title: 'Gaussian boson sampling', text: 'Hamilton and colleagues propose using squeezed light instead of single photons.' },
      { year: '2018', icon: '⏱️', era: 1, sec: 6, title: 'Attosecond timing', text: 'A Glasgow team uses HOM interference to resolve delays of a few attoseconds.' },
      { year: '2020', icon: '🇨🇳', era: 2, sec: 8, title: 'Jiuzhang', text: 'A USTC team reports Gaussian boson sampling with 100 modes and up to 76 detected photons.' },
      { year: '2022', icon: '🔄', era: 2, sec: 8, title: 'Borealis', text: 'Xanadu reports programmable Gaussian boson sampling with 216 modes in a time-domain design.' },
      { year: '2024', icon: '💻', era: 2, sec: 8, title: 'Classical pushback', text: 'Oh and colleagues present a classical algorithm that simulates key statistics of lossy Gaussian boson sampling experiments.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Four ways out of a beam splitter
     ----------------------------------------------------------------------- */
  FIG['fig-qp-bscases'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, Rp = 50;
    choices(container, ['Identical bosons (photons)', 'Distinguishable particles', 'Identical fermions'], 0, function (i) { kind = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-bc-r', label: 'Beam splitter reflectivity (%)', min: 0, max: 100, step: 1, value: Rp, onChange: function (v) { Rp = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var R = Rp / 100, T = 1 - R, sRT = Math.sqrt(R * T);
      var ph = 188, barsH = 130;
      var H = (wide ? ph : 2 * ph) + barsH + 20, A = newSVG(svgWrap, container, H, 'Four possibilities for two particles at a beam splitter, and the output probabilities'), W = A.W, svg = A.svg, fs = A.fs;
      var cols = wide ? 4 : 2, cw = W / cols;
      var colA = kind === 1 ? BLUE : kind === 0 ? TEAL : PURPLE, colB = kind === 1 ? AMBER : colA;
      var CASES = [
        { name: '1. Both transmitted', a: 'right', b: 'up', amp: 't·t = ' + f2(T), res: 'one in each output' },
        { name: '2. Both reflected', a: 'up', b: 'right', amp: 'r·r = ' + f2(-R), res: 'one in each output' },
        { name: '3. A through, B reflected', a: 'right', b: 'right', amp: 't·r = ' + f2(sRT) + 'i', res: 'both right' },
        { name: '4. A reflected, B through', a: 'up', b: 'up', amp: 'r·t = ' + f2(sRT) + 'i', res: 'both up' }
      ];
      CASES.forEach(function (cs, k) {
        var gx = (k % cols) * cw, gy = Math.floor(k / cols) * ph, cx = gx + cw / 2, cy = gy + 92, s = Math.min(38, cw * 0.2);
        var forbidden = kind === 2 && k >= 2;
        el('rect', { x: gx + 4, y: gy + 4, width: cw - 8, height: ph - 8, rx: 8, fill: c.raised, stroke: c.border, opacity: forbidden ? 0.45 : 1 }, svg);
        txt(svg, cx, gy + 20, cs.name, { size: fs(9.5), weight: 700, fill: c.ink2 });
        el('line', { x1: cx - s * 0.55, y1: cy + s * 0.55, x2: cx + s * 0.55, y2: cy - s * 0.55, stroke: c.ink2, 'stroke-width': 3 }, svg);
        // inputs: A from left, B from below
        function path(x1, y1, x2, y2, col, dash) { el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': dash || '' , opacity: forbidden ? 0.4 : 1 }, svg); }
        path(cx - s * 1.6, cy, cx, cy, colA); path(cx, cy + s * 1.2, cx, cy, colB, '5 3');
        txt(svg, cx - s * 1.6 - 2, cy - 6, 'A', { anchor: 'start', size: fs(9), weight: 700, fill: colA });
        txt(svg, cx + 8, cy + s * 1.2 - 2, 'B', { anchor: 'start', size: fs(9), weight: 700, fill: colB });
        function outp(dir, col, dash, off) {
          if (dir === 'right') { path(cx, cy + off, cx + s * 1.6, cy + off, col, dash); el('polygon', { points: (cx + s * 1.6) + ',' + (cy + off - 4) + ' ' + (cx + s * 1.6 + 7) + ',' + (cy + off) + ' ' + (cx + s * 1.6) + ',' + (cy + off + 4), fill: col }, svg); }
          else { path(cx + off, cy, cx + off, cy - s * 1.2, col, dash); el('polygon', { points: (cx + off - 4) + ',' + (cy - s * 1.2) + ' ' + (cx + off) + ',' + (cy - s * 1.2 - 7) + ' ' + (cx + off + 4) + ',' + (cy - s * 1.2), fill: col }, svg); }
        }
        var same = cs.a === cs.b;
        outp(cs.a, colA, '', same ? -3 : 0); outp(cs.b, colB, '5 3', same ? 3 : 0);
        txt(svg, cx, gy + ph - 30, cs.amp, { size: fs(10), weight: 700, fill: forbidden ? c.faint : c.ink });
        txt(svg, cx, gy + ph - 15, forbidden ? 'forbidden (Pauli)' : cs.res, { size: fs(9), fill: forbidden ? RED : c.muted });
      });
      // bars
      var P11, Prr, Puu, note;
      if (kind === 0) { P11 = (T - R) * (T - R); Prr = 2 * R * T; Puu = 2 * R * T; note = 'Cases 1 and 2 end the same way and leave no record of which happened, so their amplitudes add: ' + f2(T) + ' + (' + f2(-R) + ') = ' + f2(T - R) + '. Cases 3 and 4 each lead to a doubly occupied output, whose probability is doubled for bosons.'; }
      else if (kind === 1) { P11 = T * T + R * R; Prr = R * T; Puu = R * T; note = 'The particles can be told apart, so the four cases are separate outcomes: add probabilities, not amplitudes.'; }
      else { P11 = (T + R) * (T + R); Prr = 0; Puu = 0; note = 'Exchanging identical fermions brings a minus sign, so cases 1 and 2 combine as ' + f2(T) + ' − (' + f2(-R) + ') = 1. Two fermions cannot share an output.'; }
      var by = (wide ? ph : 2 * ph) + 16, labs = ['one in each output (coincidence)', 'both right', 'both up'], vals = [P11, Prr, Puu];
      var L = wide ? 230 : 12, Rr = W - 60;
      vals.forEach(function (v, i) {
        var y = by + i * 38 + (wide ? 0 : 14);
        if (wide) txt(svg, L - 10, y + 15, labs[i], { anchor: 'end', size: fs(10), fill: c.ink2 });
        else txt(svg, L, y - 3, labs[i], { anchor: 'start', size: fs(9.5), fill: c.ink2 });
        el('rect', { x: L, y: y, width: Rr - L, height: 22, fill: c.raised, stroke: c.border }, svg);
        el('rect', { x: L, y: y, width: Math.max(0, (Rr - L) * v), height: 22, fill: i === 0 ? colA : c.muted, opacity: 0.85 }, svg);
        txt(svg, Rr + 6, y + 15, Math.round(100 * v) + '%', { anchor: 'start', size: fs(10), weight: 700, fill: c.ink });
      });
      out.innerHTML = 'Reflectivity ' + Rp + '%: coincidence probability <strong>' + sig(100 * P11, 3) + '%</strong>' + (kind === 0 && Math.abs(T - R) < 1e-9 ? ': <strong>the Hong–Ou–Mandel effect</strong>, the photons always leave together' : '') + '. ' + note +
        NOTE + 'Convention: transmission amplitude t = √T, reflection amplitude r = i√R (a quarter-cycle phase shift). Other conventions give the same probabilities.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. The Hong–Ou–Mandel dip
     ----------------------------------------------------------------------- */
  FIG['fig-qp-hom'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 100, dl = 3, th = 0, Rp = 50, LAM = 800e-9, CL = 299792458;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-ho-d', label: 'Path difference between the photons (µm)', min: -1000, max: 1000, step: 1, value: d, onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-ho-b', label: 'Photon bandwidth (nm)', min: 0.5, max: 20, step: 0.5, value: dl, onChange: function (v) { dl = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-ho-t', label: 'Angle between the photons’ polarisations (°)', min: 0, max: 90, step: 1, value: th, onChange: function (v) { th = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-ho-r', label: 'Beam splitter reflectivity (%)', min: 5, max: 95, step: 1, value: Rp, onChange: function (v) { Rp = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), H = 300, A = newSVG(svgWrap, container, H, 'Coincidence probability against path difference'), W = A.W, svg = A.svg, fs = A.fs;
      var R = Rp / 100, T = 1 - R, ov = Math.pow(Math.cos(th * DEG), 2);
      var dnu = CL * dl * 1e-9 / (LAM * LAM), sg = 2 * Math.PI * dnu / (2 * Math.sqrt(2 * Math.LN2));
      var fwT = 2 * Math.sqrt(Math.LN2) / sg, fwP = fwT * CL * 1e6;     // seconds, µm
      function Pc(um) { var tau = um * 1e-6 / CL; return R * R + T * T - 2 * R * T * ov * Math.exp(-sg * sg * tau * tau); }
      var span = Math.max(2.5 * fwP, 1.15 * Math.abs(d), 10), far = R * R + T * T;
      var L = 52, Rr = W - 14, Tt = 16, B = H - 44;
      var st = span > 600 ? 400 : span > 300 ? 200 : span > 120 ? 100 : span > 60 ? 40 : span > 25 ? 20 : 10;
      var F = frame(svg, c, fs, { L: L, R: Rr, T: Tt, B: B, x0: -span, x1: span, y0: 0, y1: 0.6, xt: ticks(Math.ceil(-span / st) * st, span, st, function (v) { return v; }), yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5']], xl: 'path difference (µm)' });
      txt(svg, 14, (Tt + B) / 2, 'coincidence probability', { size: fs(10), fill: c.ink2, rotate: -90 });
      el('line', { x1: L, y1: F.Y(far), x2: Rr, y2: F.Y(far), stroke: c.faint, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, W < 560 ? L + 4 : Rr - 4, F.Y(far) - 5, W < 560 ? 'distinguishable' : 'distinguishable photons', { anchor: W < 560 ? 'start' : 'end', size: fs(9), fill: c.muted });
      el('line', { x1: L, y1: F.Y(far / 2), x2: Rr, y2: F.Y(far / 2), stroke: AMBER, 'stroke-dasharray': '2 4', opacity: 0.8 }, svg);
      var nw = W < 560; txt(svg, nw ? L + 4 : Rr - 4, F.Y(far / 2) - 5, nw ? 'classical limit' : 'deepest dip possible with classical waves (50%)', { anchor: nw ? 'start' : 'end', size: fs(8.5), fill: AMBER });
      var pts = []; for (var i = 0; i <= 500; i++) { var x = -span + 2 * span * i / 500; pts.push([F.X(x), F.Y(Pc(x))]); }
      line(svg, pts, BLUE, 2.5);
      var pc = Pc(d);
      el('circle', { cx: F.X(d), cy: F.Y(pc), r: 6, fill: BLUE, stroke: c.surface, 'stroke-width': 2 }, svg);
      var V = 2 * R * T * ov / far;
      out.innerHTML = 'Visibility <strong>' + Math.round(100 * V) + '%</strong>' + (V > 0.5 ? ' (beyond the 50% classical limit)' : '') + '. Dip width (full width at half depth): <strong>' + (fwT < 1e-12 ? Math.round(fwT * 1e15) + ' fs' : sig(fwT * 1e12, 2) + ' ps') + '</strong>, or <strong>' + (fwP < 1000 ? Math.round(fwP) + ' µm' : sig(fwP / 1000, 2) + ' mm') + '</strong> of path. At ' + d + ' µm: coincidence probability <strong>' + sig(pc, 2) + '</strong>, ' + Math.round(100 * pc / far) + '% of the distinguishable level.' +
        NOTE + 'Model: identical Gaussian spectra at 800 nm; polarisation overlap cos²θ; ideal single photons and detectors. Narrower bandwidth means longer photons and a wider dip. Visibility = 2RT·cos²θ/(R² + T²).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. A small boson sampler (3 photons)
     ----------------------------------------------------------------------- */
  FIG['fig-qp-boson'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, seed = 7, U = null, M = 3;
    function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
    function fourier(n) { var u = []; for (var j = 0; j < n; j++) { u.push([]); for (var k = 0; k < n; k++) { var ph = 2 * Math.PI * j * k / n; u[j].push([Math.cos(ph) / Math.sqrt(n), Math.sin(ph) / Math.sqrt(n)]); } } return u; }
    function haar(n, s) {
      var r = rng(s), cols = [];
      function gauss() { var u1 = Math.max(1e-12, r()), u2 = r(); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
      for (var k = 0; k < n; k++) {
        var v = []; for (var j = 0; j < n; j++) v.push([gauss(), gauss()]);
        cols.forEach(function (q) {
          var dr = 0, di = 0; for (var j2 = 0; j2 < n; j2++) { dr += q[j2][0] * v[j2][0] + q[j2][1] * v[j2][1]; di += q[j2][0] * v[j2][1] - q[j2][1] * v[j2][0]; }
          for (j2 = 0; j2 < n; j2++) { v[j2][0] -= dr * q[j2][0] - di * q[j2][1]; v[j2][1] -= dr * q[j2][1] + di * q[j2][0]; }
        });
        var nn = 0; v.forEach(function (z) { nn += z[0] * z[0] + z[1] * z[1]; }); nn = Math.sqrt(nn);
        cols.push(v.map(function (z) { return [z[0] / nn, z[1] / nn]; }));
      }
      var u = []; for (var j3 = 0; j3 < n; j3++) { u.push([]); for (var k3 = 0; k3 < n; k3++) u[j3].push(cols[k3][j3]); }
      return u;
    }
    var PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    function permC(m) { var s = [0, 0]; PERMS.forEach(function (p) { var t = cm(cm(m[0][p[0]], m[1][p[1]]), m[2][p[2]]); s[0] += t[0]; s[1] += t[1]; }); return s; }
    function permR(m) { var s = 0; PERMS.forEach(function (p) { s += m[0][p[0]] * m[1][p[1]] * m[2][p[2]]; }); return s; }
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pick = choices(row, ['Balanced 3-mode splitter', 'Random, 3 modes', 'Random, 4 modes'], 0, function (i) { mode = i; build(); });
    var nb = btn('New random interferometer', row);
    nb.addEventListener('click', function () { seed += 1; if (mode === 0) { mode = 1; pick.set(1); } build(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    var res = [];
    function build() {
      M = mode === 2 ? 4 : 3;
      U = mode === 0 ? fourier(3) : haar(M, seed * 97 + M);
      res = [];
      for (var a = 0; a < M; a++) for (var b = a; b < M; b++) for (var cc = b; cc < M; cc++) {
        var S = [a, b, cc], occ = []; for (var q = 0; q < M; q++) occ.push(0); S.forEach(function (s) { occ[s]++; });
        var fact = 1; occ.forEach(function (o) { fact *= o === 3 ? 6 : o === 2 ? 2 : 1; });
        var sub = S.map(function (s) { return [U[s][0], U[s][1], U[s][2]]; });
        var pc = permC(sub), pid = (pc[0] * pc[0] + pc[1] * pc[1]) / fact;
        var pdi = permR(sub.map(function (r) { return r.map(function (z) { return z[0] * z[0] + z[1] * z[1]; }); })) / fact;
        res.push({ lab: occ.join(''), id: pid, di: pdi, sep: occ.every(function (o) { return o <= 1; }) });
      }
      draw();
    }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 560;
      var rh = res.length > 10 ? 17 : 24, H = 40 + rh * res.length + 10, A = newSVG(svgWrap, container, H, 'Output probabilities for three photons'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 70, Rr = W - 60, mx = 0;
      res.forEach(function (r) { mx = Math.max(mx, r.id, r.di); });
      var top = Math.min(1, Math.ceil(mx * 10 + 0.5) / 10);
      txt(svg, 8, 16, 'output pattern', { anchor: 'start', size: fs(9), fill: c.muted });
      txt(svg, 8, 28, '(photons per mode)', { anchor: 'start', size: fs(8.5), fill: c.muted });
      txt(svg, Rr, 16, 'probability (axis to ' + Math.round(100 * top) + '%)', { anchor: 'end', size: fs(9), fill: c.muted });
      res.forEach(function (r, i) {
        var y = 38 + i * rh, bh = rh - 6;
        txt(svg, L - 10, y + bh / 2 + 4, r.lab, { anchor: 'end', size: fs(10), font: 'ui-monospace, monospace', weight: r.sep ? 700 : 400, fill: c.ink2 });
        el('rect', { x: L, y: y, width: Math.max(0, (Rr - L) * r.id / top), height: bh, fill: r.sep ? TEAL : PURPLE, opacity: 0.85 }, svg);
        el('rect', { x: L, y: y + 1, width: Math.max(0, (Rr - L) * r.di / top), height: bh - 2, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }, svg);
        txt(svg, Rr + 6, y + bh / 2 + 4, (r.id < 0.0005 ? '0' : sig(100 * r.id, 2)) + '%', { anchor: 'start', size: fs(9.5), weight: 700, fill: c.ink });
      });
      el('line', { x1: L, y1: 34, x2: L, y2: H - 8, stroke: c.muted }, svg);
      var sup0 = res.filter(function (r) { return r.id < 1e-6 && r.di > 1e-3; }).map(function (r) { return r.lab; });
      var sepI = 0, sepD = 0; res.forEach(function (r) { if (r.sep) { sepI += r.id; sepD += r.di; } });
      out.innerHTML = 'Photons enter modes 1, 2 and 3 of a ' + M + '-mode interferometer. Probability that all three leave in different modes: <strong>' + sig(100 * sepI, 3) + '%</strong> for identical photons, <strong>' + sig(100 * sepD, 3) + '%</strong> for distinguishable ones.' +
        (sup0.length ? ' Patterns completely suppressed by interference: <strong>' + sup0.join(', ') + '</strong>.' : ' No pattern is completely suppressed by this interferometer, but the probabilities differ from the distinguishable case.') +
        NOTE + 'Teal: patterns with one photon per mode; purple: patterns with two or more photons in a mode. Dashed outlines: distinguishable photons. Each identical-photon probability is |Perm(U_sub)|² divided by the factorials of the occupation numbers, where U_sub is the 3 × 3 submatrix of rows for the occupied outputs and columns for the inputs.</span>';
    }
    build();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Two identical photons enter a 50:50 beam splitter, one in each input. What happens?', options: ['They always leave through different outputs', 'They always leave together through the same output', 'They are absorbed', 'Each leaves randomly and independently'], answer: 1, explanation: 'This is the Hong–Ou–Mandel effect.' },
      { question: 'Why do coincidences vanish for identical photons?', options: ['The photons repel each other', 'The amplitudes for “both transmitted” and “both reflected” cancel', 'The detectors are too slow', 'One photon is always lost'], answer: 1, explanation: 'Amplitudes ½ and −½ add to zero.' },
      { question: 'For distinguishable photons, the coincidence probability on a 50:50 beam splitter is…', options: ['0', '¼', '½', '1'], answer: 2, explanation: '¼ + ¼: add probabilities, not amplitudes.' },
      { question: 'What would identical fermions do in the same setup?', options: ['Always leave together', 'Always leave through different outputs', 'Behave like distinguishable particles', 'Stop at the beam splitter'], answer: 1, explanation: 'The exchange minus sign makes the amplitudes add, and two fermions cannot share an output.' },
      { question: 'What sets the width of the HOM dip?', options: ['The detector size', 'The duration of the photons (inverse of their bandwidth)', 'The beam splitter thickness', 'The laser power'], answer: 1, explanation: 'Narrower-band photons are longer and give a wider dip.' },
      { question: 'What is the largest HOM dip visibility possible with classical light waves?', options: ['10%', '50%', '90%', '100%'], answer: 1, explanation: 'Visibility above 50% demonstrates non-classical light.' },
      { question: 'Rotating one photon’s polarisation by 90° makes the visibility…', options: ['100%', '50%', '0', 'negative'], answer: 2, explanation: 'Orthogonal polarisations make the photons fully distinguishable.' },
      { question: 'Bell-state measurements with only beam splitters and detectors succeed at most…', options: ['25% of the time', '50% of the time', '75% of the time', 'always'], answer: 1, explanation: 'Linear optics can identify at most two of the four Bell states.' },
      { question: 'In a multiport interferometer, amplitudes for identical bosons are given by…', options: ['determinants', 'permanents', 'traces', 'eigenvalues'], answer: 1, explanation: 'Permanents, which are believed hard to compute; fermions give determinants.' },
      { question: 'What did Jiuzhang (2020) and Borealis (2022) demonstrate?', options: ['Quantum teleportation', 'Large-scale Gaussian boson sampling claimed to be beyond classical computers', 'Error-corrected qubits', 'Single-photon lasers'], answer: 1, explanation: 'Both used squeezed light in many-mode interferometers.' }
    ]);
  };
})();
