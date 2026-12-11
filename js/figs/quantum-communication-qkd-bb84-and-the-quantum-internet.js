/* ==========================================================================
   RNLearn — Quantum Communication (Particles of Light, Part 11)
   Figures: series map, timeline, BB84 with an eavesdropper, key rate against
   distance, quantum repeater chain, quiz.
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



  var QP_PART = 11;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  function h2(x) { if (x <= 0 || x >= 1) return 0; return -x * Math.log2(x) - (1 - x) * Math.log2(1 - x); }

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp11-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Protocols and proofs', color: PURPLE },
      { name: 'Experiments and networks', color: TEAL },
      { name: 'Attacks and repeaters', color: AMBER }
    ], [
      { year: '1982', icon: '🚫', era: 0, sec: 1, title: 'No cloning', text: 'Wootters and Zurek, and Dieks, prove that an unknown quantum state cannot be copied.' },
      { year: '1983', icon: '💵', era: 0, sec: 3, title: 'Conjugate coding', text: 'Stephen Wiesner’s idea of unforgeable quantum money, written around 1970, is finally published.' },
      { year: '1984', icon: '🔑', era: 0, sec: 3, title: 'BB84', text: 'Bennett and Brassard propose quantum key distribution with polarised photons.' },
      { year: '1991', icon: '🔔', era: 0, sec: 5, title: 'E91', text: 'Artur Ekert proposes QKD secured by testing Bell’s inequality on entangled pairs.' },
      { year: '1992', icon: '📏', era: 1, sec: 5, title: 'First experiment', text: 'Bennett, Brassard and colleagues report QKD over about 30 cm of open air.' },
      { year: '1998', icon: '🔁', era: 2, sec: 10, title: 'Quantum repeaters', text: 'Briegel, Dür, Cirac and Zoller propose extending entanglement with segments, swapping and purification.' },
      { year: '2000', icon: '✅', era: 0, sec: 4, title: 'Security proof', text: 'Shor and Preskill give a simple proof that BB84 is secure up to about 11% errors.' },
      { year: '2000', icon: '✂️', era: 2, sec: 6, title: 'Photon-number splitting', text: 'Brassard, Lütkenhaus, Mor and Sanders show how multi-photon pulses leak keys.' },
      { year: '2003', icon: '🎭', era: 0, sec: 6, title: 'Decoy states', text: 'Hwang proposes decoy pulses; Lo, Ma, Chen and Wang develop the method in 2005.' },
      { year: '2010', icon: '🔦', era: 2, sec: 9, title: 'Detector blinding', text: 'Lydersen, Makarov and colleagues hack commercial QKD systems with bright light.' },
      { year: '2012', icon: '🛡️', era: 0, sec: 9, title: 'MDI-QKD', text: 'Lo, Curty and Qi propose QKD immune to all detector attacks.' },
      { year: '2017', icon: '🛰️', era: 1, sec: 8, title: 'QKD from space', text: 'The Micius satellite performs QKD with ground stations up to about 1200 km away.' },
      { year: '2018', icon: '👯', era: 0, sec: 7, title: 'Twin-field QKD', text: 'Lucamarini and colleagues propose a protocol whose key rate scales as the square root of the transmission.' },
      { year: '2021', icon: '🕸️', era: 1, sec: 8, title: 'A 4600 km network', text: 'A Chinese network combines over 700 fibre links with satellite links.' },
      { year: '2022', icon: '🎲', era: 0, sec: 5, title: 'Device-independent QKD', text: 'Keys certified by a loophole-free Bell violation are demonstrated with trapped ions and atoms.' },
      { year: '2023', icon: '🧵', era: 1, sec: 7, title: '1000 km of fibre', text: 'Twin-field QKD is demonstrated over about 1000 km of fibre.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. BB84 with an eavesdropper
     ----------------------------------------------------------------------- */
  FIG['fig-qp-bb84'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var eve = 0, noise = 1, seed = 11, N = 4000;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-bb-e', label: 'Fraction of photons Eve intercepts (%)', min: 0, max: 100, step: 1, value: eve, onChange: function (v) { eve = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-bb-n', label: 'Channel noise: chance a bit flips (%)', min: 0, max: 15, step: 0.5, value: noise, onChange: function (v) { noise = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Send a new batch of photons', row).addEventListener('click', function () { seed += 1; draw(); });
    var tab = div('', container); tab.style.cssText = 'overflow-x:auto;margin-top:0.4rem;';
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var GLY = [['→', '↑'], ['↗', '↖']], BAS = ['+', '×'];
    function draw() {
      var r = rng(seed * 7919), rows = [], sift = 0, err = 0, eveKnows = 0;
      for (var i = 0; i < N; i++) {
        var a = r() < 0.5 ? 0 : 1, ab = r() < 0.5 ? 0 : 1, pb = a, pB = ab, eb = -1, eK = false;
        var uE = r(), uEb = r(), uEr = r();
        if (uE < eve / 100) { eb = uEb < 0.5 ? 0 : 1; var er = eb === ab ? a : (uEr < 0.5 ? 0 : 1); pb = er; pB = eb; eK = eb === ab; }
        var bb = r() < 0.5 ? 0 : 1, uR = r(), uN = r();
        var res = bb === pB ? pb : (uR < 0.5 ? 0 : 1);
        if (uN < noise / 100) res = 1 - res;
        var keep = bb === ab, wrong = keep && res !== a;
        if (keep) { sift++; if (wrong) err++; if (eK) eveKnows++; }
        if (i < 12) rows.push({ a: a, ab: ab, eb: eb, bb: bb, res: res, keep: keep, wrong: wrong });
      }
      var th = 'padding:0.3rem 0.45rem;text-align:center;border-bottom:2px solid var(--border);font-weight:600;', td = 'padding:0.25rem 0.45rem;text-align:center;border-bottom:1px solid var(--border);';
      var html = '<table style="border-collapse:collapse;font-family:var(--font-sans);font-size:0.85rem;width:100%;"><thead><tr><th style="' + th + '">#</th><th style="' + th + '">Alice sends</th><th style="' + th + '">Eve’s basis</th><th style="' + th + '">Bob’s basis</th><th style="' + th + '">Bob’s bit</th><th style="' + th + '">Kept?</th></tr></thead><tbody>';
      rows.forEach(function (x, i) {
        html += '<tr style="opacity:' + (x.keep ? 1 : 0.5) + ';"><td style="' + td + '">' + (i + 1) + '</td><td style="' + td + '">' + x.a + ' ' + BAS[x.ab] + ' ' + GLY[x.ab][x.a] + '</td><td style="' + td + '">' + (x.eb < 0 ? '—' : BAS[x.eb]) + '</td><td style="' + td + '">' + BAS[x.bb] + '</td><td style="' + td + (x.wrong ? 'color:' + RED + ';font-weight:700;' : '') + '">' + x.res + (x.wrong ? ' ✗' : '') + '</td><td style="' + td + '">' + (x.keep ? '✓' : '✗') + '</td></tr>';
      });
      tab.innerHTML = html + '</tbody></table>';
      var c = C(), H = 92, A = newSVG(svgWrap, container, H, 'Error rate compared with the security threshold'), W = A.W, svg = A.svg, fs = A.fs;
      var Q = sift ? err / sift : 0, L = 14, R = W - 14, mx = 0.3;
      function X(q) { return L + Math.min(q, mx) / mx * (R - L); }
      txt(svg, L, 16, 'Error rate in the sifted key', { anchor: 'start', size: fs(10), weight: 700, fill: c.ink2 });
      el('rect', { x: L, y: 26, width: R - L, height: 22, rx: 4, fill: c.raised, stroke: c.border }, svg);
      el('rect', { x: L, y: 26, width: Math.max(2, X(Q) - L), height: 22, rx: 4, fill: Q < 0.11 ? GREEN : RED, opacity: 0.85 }, svg);
      [[0.11, 'secure limit ≈ 11%'], [0.25, 'full intercept 25%']].forEach(function (t) { el('line', { x1: X(t[0]), y1: 22, x2: X(t[0]), y2: 52, stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }, svg); txt(svg, X(t[0]), 66, t[1], { size: fs(9), fill: c.muted }); });
      [0, 0.1, 0.2, 0.3].forEach(function (t) { txt(svg, X(t), 84, Math.round(100 * t) + '%', { size: fs(8.5), fill: c.faint }); });
      var frac = Math.max(0, 1 - 2 * h2(Q));
      out.innerHTML = 'Sent <strong>' + N.toLocaleString('en-GB') + '</strong> photons; bases matched for <strong>' + sift.toLocaleString('en-GB') + '</strong> (the sifted key). Errors: <strong>' + err + '</strong>, an error rate of <strong>' + (100 * Q).toFixed(2) + '%</strong>. ' +
        (frac > 0 ? 'Secret key after error correction and privacy amplification: about <strong>' + Math.round(100 * frac) + '%</strong> of the sifted bits, roughly ' + Math.round(frac * sift).toLocaleString('en-GB') + ' bits.' : '<strong>No secret key can be extracted</strong>: Alice and Bob abort.') +
        (eve > 0 ? ' Eve knows about ' + Math.round(100 * eveKnows / Math.max(1, sift)) + '% of the sifted bits before privacy amplification.' : '') +
        NOTE + 'The table shows the first 12 photons; faded rows (✗) are discarded in sifting because the bases differ. Glyphs: → H, ↑ V, ↗ 45°, ↖ 135°. In practice all errors are blamed on Eve; the Shor–Preskill formula 1 − 2h(Q) gives the secret fraction for ideal single photons.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Key rate against distance
     ----------------------------------------------------------------------- */
  FIG['fig-qp-keyrate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ld = 200, al = 0.2, ed = 80, lpd = -7, XMAX = 800;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-kr-l', label: 'Distance (km)', min: 0, max: XMAX, step: 5, value: Ld, onChange: function (v) { Ld = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-kr-a', label: 'Fibre loss (dB per km)', min: 0.15, max: 0.35, step: 0.01, value: al, onChange: function (v) { al = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-kr-e', label: 'Detector efficiency (%)', min: 5, max: 100, step: 1, value: ed, onChange: function (v) { ed = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-kr-d', label: 'Dark count probability per pulse (log₁₀)', min: -9, max: -4, step: 0.1, value: lpd, onChange: function (v) { lpd = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    var F_EC = 1.16, Q_S = 0.5, E_D = 0.01, E_TF = 0.03;
    function rates(L) {
      var etaF = Math.pow(10, -al * L / 10), eta = etaF * ed / 100, Y0 = 2 * Math.pow(10, lpd), out2 = {};
      // ideal single photons
      var Q = Y0 + eta * (1 - Y0), E = (0.5 * Y0 + E_D * eta) / Q;
      out2.sp = Math.max(0, Q_S * Q * (1 - h2(E) - F_EC * h2(E)));
      function decoyR(et, ePh, scale) {
        var best = 0;
        for (var lm = -3; lm <= 0.3; lm += 0.02) {
          var mu = Math.pow(10, lm), Qm = Y0 + 1 - Math.exp(-et * mu), Em = (0.5 * Y0 + ePh * (1 - Math.exp(-et * mu))) / Qm;
          var Y1 = Y0 + et, e1 = (0.5 * Y0 + ePh * et) / Y1, Q1 = Y1 * mu * Math.exp(-mu);
          var r = scale * Q_S * (Q1 * (1 - h2(e1)) - Qm * F_EC * h2(Em));
          if (r > best) best = r;
        }
        return best;
      }
      out2.dec = decoyR(eta, E_D, 1);
      // weak pulses without decoys (GLLP, all multi-photon pulses insecure)
      var bestN = 0;
      for (var lm = -5; lm <= 0; lm += 0.02) {
        var mu = Math.pow(10, lm), Qm = Y0 + 1 - Math.exp(-eta * mu), Em = (0.5 * Y0 + E_D * (1 - Math.exp(-eta * mu))) / Qm;
        var pm = 1 - Math.exp(-mu) * (1 + mu), D = pm / Qm;
        if (D >= 1) continue;
        var r = Q_S * Qm * (-F_EC * h2(Em) + (1 - D) * (1 - h2(Math.min(0.5, Em / (1 - D)))));
        if (r > bestN) bestN = r;
      }
      out2.nod = bestN;
      out2.tf = decoyR(Math.sqrt(etaF) * ed / 100, E_TF, 1 / 16);
      out2.plob = -Math.log2(1 - etaF);
      return out2;
    }
    var SER = [
      { k: 'plob', n: 'PLOB bound (no repeater)', col: function (c) { return c.ink2; }, dash: '6 4' },
      { k: 'sp', n: 'Ideal single photons', col: function () { return BLUE; } },
      { k: 'nod', n: 'Weak laser, no decoys', col: function () { return RED; } },
      { k: 'dec', n: 'Weak laser + decoy states', col: function () { return GREEN; } },
      { k: 'tf', n: 'Twin-field (illustrative)', col: function () { return PURPLE; } }
    ];
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, nw = wrapW < 560;
      var H = nw ? 400 : 320, A = newSVG(svgWrap, container, H, 'Secret key rate against distance'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 56, R = W - 14, T = 16, B = H - (nw ? 120 : 44);
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: XMAX, y0: 1e-12, y1: 1, logY: true, xt: ticks(0, XMAX, nw ? 200 : 100, function (v) { return v; }), yt: logTicks(-12, 0, 2), xl: 'distance (km)' });
      txt(svg, 14, (T + B) / 2, 'secret bits per pulse', { size: fs(10), fill: c.ink2, rotate: -90 });
      var pts = SER.map(function () { return []; }), maxD = SER.map(function () { return 0; });
      for (var x = 0; x <= XMAX; x += 4) {
        var rr = rates(x);
        SER.forEach(function (s, i) { var v = rr[s.k]; if (v > 1e-12) { pts[i].push([F.X(x), F.Y(Math.min(1, v))]); maxD[i] = x; } });
      }
      SER.forEach(function (s, i) { line(svg, pts[i], s.col(c), s.k === 'plob' ? 1.6 : 2.4, s.dash ? { 'stroke-dasharray': s.dash } : {}); });
      el('line', { x1: F.X(Ld), y1: T, x2: F.X(Ld), y2: B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      var r0 = rates(Ld);
      SER.forEach(function (s, i) { var v = r0[s.k]; if (v > 1e-12) el('circle', { cx: F.X(Ld), cy: F.Y(Math.min(1, v)), r: 4.5, fill: s.col(c), stroke: c.surface, 'stroke-width': 1.5 }, svg); });
      var lx = nw ? L : R - 190, ly = nw ? B + 44 : T + 8;
      SER.forEach(function (s, i) {
        var yy = ly + i * 14;
        el('line', { x1: lx, y1: yy - 3, x2: lx + 18, y2: yy - 3, stroke: s.col(c), 'stroke-width': 2.4, 'stroke-dasharray': s.dash || '' }, svg);
        txt(svg, lx + 24, yy, s.n, { anchor: 'start', size: fs(9), fill: c.ink2 });
      });
      function fmt(v) { return v > 1e-12 ? sci(v, 2) : '0'; }
      out.innerHTML = 'At <strong>' + Ld + ' km</strong> (fibre transmission ' + sci(Math.pow(10, -al * Ld / 10), 2) + '): decoy-state BB84 gives <strong>' + fmt(r0.dec) + '</strong> secret bits per pulse, about <strong>' + fmt(r0.dec * 1e9) + '</strong> bits per second with a 1 GHz source; twin-field ' + fmt(r0.tf) + '; the PLOB bound is ' + fmt(r0.plob) + '. ' +
        'Maximum distances: single photons ' + maxD[1] + ' km, no decoys ' + maxD[2] + ' km, decoys ' + maxD[3] + ' km, twin-field ' + maxD[4] + ' km' + (maxD[4] >= XMAX ? '+' : '') + '.' +
        NOTE + 'Asymptotic key rates (infinitely long keys) with BB84 sifting factor ½, misalignment error 1% (3% for twin-field), error-correction inefficiency 1.16. The no-decoy curve assumes every multi-photon pulse is known to Eve. The twin-field curve uses the decoy formula with √η and a factor 1/16 for phase matching, to show its scaling, not a particular protocol. Finite key lengths reduce all rates.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Quantum repeater chain vs direct transmission
     ----------------------------------------------------------------------- */
  FIG['fig-qp-repeater'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ld = 600, Ns = 8, sw = 100, XMAX = 1500, ALPHA = 0.2, ETA_D = 0.8, FREP = 1e9, CF = 2e8;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-rp-l', label: 'Total distance (km)', min: 50, max: XMAX, step: 10, value: Ld, onChange: function (v) { Ld = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-rp-n', label: 'Number of repeater segments', min: 2, max: 32, step: 1, value: Ns, onChange: function (v) { Ns = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-rp-s', label: 'Entanglement-swap success (%)', min: 50, max: 100, step: 1, value: sw, onChange: function (v) { sw = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function direct(L) { return FREP * Math.pow(10, -ALPHA * L / 10) * ETA_D * ETA_D; }
    function emax(p, n) {
      // expected maximum of n independent geometric waiting times (attempts), success prob p
      if (p >= 1) return 1;
      if (p < 0.05) { var H = 0; for (var k = 1; k <= n; k++) H += 1 / k; return H / p + 0.5; }
      var s = 0, q = 1 - p;
      for (var t = 0; t < 1e7; t++) { var term = 1 - Math.pow(1 - Math.pow(q, t), n); s += term; if (term < 1e-12) break; }
      return s;
    }
    function rep(L, n) {
      var Lseg = L / n, p = 0.5 * Math.pow(10, -ALPHA * Lseg / 10) * ETA_D * ETA_D, T = Math.max(1 / FREP, Lseg * 1e3 / CF);
      return 1 / (T * emax(p, n) / Math.pow(sw / 100, n - 1));
    }
    function draw() {
      var c = C(), H = 320, A = newSVG(svgWrap, container, H, 'Entanglement distribution rate against distance'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 56, R = W - 14, T = 16, B = H - 44;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: XMAX, y0: 1e-12, y1: 1e9, logY: true, xt: ticks(0, XMAX, W < 560 ? 500 : 250, function (v) { return v; }), yt: logTicks(-12, 9, 3), xl: 'distance (km)' });
      txt(svg, 14, (T + B) / 2, 'entangled pairs per second', { size: fs(10), fill: c.ink2, rotate: -90 });
      var pd = [], pr = [], cross = null, prevBetter = null;
      for (var x = 10; x <= XMAX; x += 10) {
        var d = direct(x), r = rep(x, Ns);
        if (d > 1e-12) pd.push([F.X(x), F.Y(Math.min(1e9, d))]);
        if (r > 1e-12) pr.push([F.X(x), F.Y(Math.min(1e9, r))]);
        var better = r > d; if (prevBetter === false && better && cross === null) cross = x; prevBetter = better;
      }
      line(svg, pd, RED, 2.4);
      line(svg, pr, TEAL, 2.6);
      el('line', { x1: F.X(Ld), y1: T, x2: F.X(Ld), y2: B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      var d0 = direct(Ld), r0 = rep(Ld, Ns);
      if (d0 > 1e-12) el('circle', { cx: F.X(Ld), cy: F.Y(Math.min(1e9, d0)), r: 5, fill: RED, stroke: c.surface, 'stroke-width': 1.5 }, svg);
      if (r0 > 1e-12) el('circle', { cx: F.X(Ld), cy: F.Y(Math.min(1e9, r0)), r: 5, fill: TEAL, stroke: c.surface, 'stroke-width': 1.5 }, svg);
      txt(svg, L + 8, B - 24, W < 560 ? 'red: direct' : 'red: direct transmission (1 GHz source)', { anchor: 'start', size: fs(9), fill: RED });
      txt(svg, L + 8, B - 10, W < 560 ? 'teal: repeater' : 'teal: ' + Ns + '-segment repeater', { anchor: 'start', size: fs(9), weight: 700, fill: TEAL });
      if (cross) { el('line', { x1: F.X(cross), y1: B - 6, x2: F.X(cross), y2: B, stroke: c.ink2, 'stroke-width': 2 }, svg); }
      function fr(v) { return v > 1e-12 ? sci(v, 2) : 'essentially 0'; }
      out.innerHTML = 'Over <strong>' + Ld + ' km</strong>: direct transmission gives <strong>' + fr(d0) + '</strong> pairs per second; a ' + Ns + '-segment repeater (' + Math.round(Ld / Ns) + ' km per segment) gives <strong>' + fr(r0) + '</strong>. ' +
        (cross ? 'The repeater wins beyond about <strong>' + cross + ' km</strong>.' : (rep(XMAX, Ns) > direct(XMAX) ? 'The repeater wins at every distance shown.' : 'With these settings the repeater does not beat direct transmission.')) +
        NOTE + 'Model: 0.2 dB/km fibre; 80% detector and coupling efficiency; each segment heralds entanglement with probability ½ × segment transmission × 0.8², one attempt per signalling time across the segment; perfect memories keep successes until all segments are ready; then the swaps are made and, if any fails, everything restarts. Real repeaters also need purification and fight memory decoherence.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Which theorem stops an eavesdropper from simply copying QKD photons?', options: ['Bell’s theorem', 'The no-cloning theorem', 'Noether’s theorem', 'The uncertainty theorem of Shannon'], answer: 1, explanation: 'An unknown quantum state cannot be copied.' },
      { question: 'In BB84, what happens in the sifting step?', options: ['Errors are corrected', 'Alice and Bob keep only bits where their bases matched', 'The key is compressed', 'Eve is identified'], answer: 1, explanation: 'They announce bases, not bits, and keep about half the bits.' },
      { question: 'An eavesdropper intercepts and resends every photon. The error rate in the sifted key is about…', options: ['0%', '11%', '25%', '50%'], answer: 2, explanation: 'Half the time she uses the wrong basis, and then Bob is wrong half the time.' },
      { question: 'Up to roughly what error rate can BB84 still produce a secret key (one-way error correction)?', options: ['1%', '11%', '25%', '50%'], answer: 1, explanation: 'The Shor–Preskill threshold.' },
      { question: 'What does the photon-number-splitting attack exploit?', options: ['Detector dark counts', 'Pulses that contain more than one photon', 'Classical channel noise', 'Fibre dispersion'], answer: 1, explanation: 'Eve keeps one photon from multi-photon pulses.' },
      { question: 'How do decoy states help?', options: ['They add noise to confuse Eve', 'Varying pulse intensities reveals whether Eve treats multi-photon pulses differently', 'They amplify the signal', 'They replace error correction'], answer: 1, explanation: 'Eve cannot tell decoys from signals.' },
      { question: 'Why can’t quantum signals in fibre simply be amplified?', options: ['Amplifiers are too expensive', 'Amplification would copy the quantum state, which no-cloning forbids', 'Photons are too fast', 'Fibre absorbs amplified light'], answer: 1, explanation: 'This is why quantum repeaters are needed.' },
      { question: 'Twin-field QKD’s key rate scales with transmission η as…', options: ['η²', 'η', '√η', 'independent of η'], answer: 2, explanation: 'Each pulse travels only half the distance to a central station.' },
      { question: 'What did the 2010 detector-blinding attack show?', options: ['QKD protocols are wrong', 'Real devices can deviate from the models used in security proofs', 'Satellites cannot do QKD', 'Entanglement is fragile'], answer: 1, explanation: 'Bright light turned single-photon detectors into classical ones that Eve could control.' },
      { question: 'A quantum repeater extends entanglement by…', options: ['amplifying photons', 'creating entanglement over short segments, storing it in memories and joining it by swapping', 'sending brighter pulses', 'using trusted nodes'], answer: 1, explanation: 'Proposed by Briegel, Dür, Cirac and Zoller in 1998.' }
    ]);
  };
})();
