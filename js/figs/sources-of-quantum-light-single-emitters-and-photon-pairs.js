/* ==========================================================================
   RNLearn — Sources of Quantum Light (Particles of Light, Part 7)
   Figures: series map, timeline, photon-pair phase matching, heralded
   source and multiplexing, efficiency chain, quiz.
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



  var QP_PART = 7;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Single emitters', color: BLUE },
      { name: 'Photon pairs', color: AMBER },
      { name: 'Quantum dots', color: GREEN }
    ], [
      { year: '1962', icon: '🔀', era: 1, sec: 5, title: 'Quasi-phase matching', text: 'Armstrong, Bloembergen, Ducuing and Pershan lay out the theory of nonlinear optical mixing, including periodic reversal of the crystal to keep waves in step.' },
      { year: '1970', icon: '👯', era: 1, sec: 5, title: 'Photon pairs', text: 'Burnham and Weinberg detect down-converted photons in coincidence: they are born at the same instant.' },
      { year: '1977', icon: '🔆', era: 0, sec: 3, title: 'Antibunching', text: 'Kimble, Dagenais and Mandel see antibunched light from sodium atoms, the signature of single emitters.' },
      { year: '1986', icon: '📣', era: 1, sec: 6, title: 'Heralded photons', text: 'Hong and Mandel use one photon of a pair to herald the other, making a localised one-photon state.' },
      { year: '1989', icon: '🧪', era: 0, sec: 3, title: 'One molecule seen', text: 'Moerner and Kador detect a single molecule in a solid by optical absorption.' },
      { year: '1992', icon: '🔬', era: 0, sec: 3, title: 'A molecule antibunches', text: 'Basché, Moerner, Orrit and Talon see antibunching from a single dye molecule.' },
      { year: '1995', icon: '🌈', era: 1, sec: 5, title: 'Bright entangled pairs', text: 'Kwiat and colleagues make polarisation-entangled pairs where two down-conversion cones cross.' },
      { year: '2000', icon: '💎', era: 0, sec: 3, title: 'Diamond single photons', text: 'Kurtsiefer, Mayer, Zarda and Weinfurter make a stable room-temperature source from a single NV centre.' },
      { year: '2000', icon: '🔷', era: 2, sec: 4, title: 'Quantum-dot turnstile', text: 'Michler and colleagues make the first triggered single-photon source from a quantum dot.' },
      { year: '2002', icon: '⚛️', era: 0, sec: 3, title: 'Atoms in a cavity', text: 'Kuhn, Hennrich and Rempe produce single photons from atoms passing through a high-finesse cavity.' },
      { year: '2002', icon: '🔢', era: 1, sec: 6, title: 'Multiplexing proposed', text: 'Migdall, Branning and Castelletto propose combining many heralded sources with a switch.' },
      { year: '2004', icon: '🪤', era: 0, sec: 3, title: 'Trapped emitters', text: 'Single photons from an atom trapped in a cavity (Caltech) and from an ion in a cavity (Garching).' },
      { year: '2016', icon: '🏆', era: 2, sec: 4, title: 'Near-optimal dots', text: 'Teams in France and China report quantum-dot sources with high purity, indistinguishability and brightness together.' },
      { year: '2016', icon: '🔗', era: 2, sec: 4, title: 'Cluster state from a dot', text: 'Schwartz and colleagues use a quantum-dot spin to emit a string of entangled photons.' },
      { year: '2019', icon: '⏱️', era: 1, sec: 6, title: 'Time multiplexing', text: 'Kaneda and Kwiat raise a heralded source’s single-photon probability with large-scale time multiplexing.' },
      { year: '2021', icon: '🚀', era: 2, sec: 4, title: 'Into the fibre', text: 'Tomm and colleagues in Basel report a quantum dot delivering about 57% of its photons into the output fibre.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Photon pairs: energy conservation and phase matching
     ----------------------------------------------------------------------- */
  FIG['fig-qp-spdc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = 405, ls = 810, Lc = 10, dT = 0;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-sp-p', label: 'Pump wavelength (nm)', min: 350, max: 1000, step: 1, value: lp, onChange: function (v) { lp = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-sp-s', label: 'Signal wavelength (nm)', min: 400, max: 2200, step: 1, value: ls, onChange: function (v) { ls = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-sp-l', label: 'Crystal length (mm)', min: 2, max: 20, step: 1, value: Lc, onChange: function (v) { Lc = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-sp-t', label: 'Temperature away from phase matching (°C)', min: -5, max: 5, step: 0.1, value: dT, onChange: function (v) { dT = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function band(nm) { return nm < 380 ? 'ultraviolet' : nm <= 750 ? 'visible' : nm <= 1400 ? 'near infrared' : nm <= 3000 ? 'infrared' : 'mid-infrared'; }
    function sinc2(u) { return Math.abs(u) < 1e-9 ? 1 : Math.pow(Math.sin(u) / u, 2); }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var H = wide ? 300 : 560, A = newSVG(svgWrap, container, H, 'Energy sharing between pump, signal and idler, and the phase-matching spectrum'), W = A.W, svg = A.svg, fs = A.fs;
      var ok = ls > lp * 1.02, li = ok ? 1 / (1 / lp - 1 / ls) : NaN;
      /* Panel 1: energy arrows */
      var q = wide ? { L: 10, R: Math.round(W * 0.36), T: 14, B: H - 20 } : { L: 10, R: W - 10, T: 14, B: 240 };
      var Eh = (q.B - q.T - 40), Ep = 1 / lp;
      function arrow(x, y0, y1, col, w) {
        el('line', { x1: x, y1: y0, x2: x, y2: y1 + 9, stroke: col, 'stroke-width': w || 6, 'stroke-linecap': 'round' }, svg);
        el('polygon', { points: (x - 9) + ',' + (y1 + 10) + ' ' + (x + 9) + ',' + (y1 + 10) + ' ' + x + ',' + y1, fill: col }, svg);
      }
      var base = q.B - 30, cx = (q.L + q.R) / 2, sp = Math.min(70, (q.R - q.L) / 4);
      txt(svg, cx, q.T + 6, 'Photon energies', { size: fs(10.5), weight: 700, fill: c.ink2 });
      arrow(cx - sp, base, base - Eh, wlRGB(lp), 8);
      txt(svg, cx - sp, base + 16, 'pump', { size: fs(9.5), fill: c.ink2 });
      txt(svg, cx - sp, base + 28, Math.round(lp) + ' nm', { size: fs(9), fill: c.muted });
      el('line', { x1: cx - sp - 22, y1: base - Eh, x2: cx + sp + 22, y2: base - Eh, stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      el('line', { x1: cx - sp - 22, y1: base, x2: cx + sp + 22, y2: base, stroke: c.muted }, svg);
      if (ok) {
        var hs = Eh * (1 / ls) / Ep, hi = Eh - hs;
        arrow(cx + sp * 0.55, base, base - hs, wlRGB(ls), 6);
        arrow(cx + sp * 1.25, base - hs, base - Eh, wlRGB(li), 6);
        el('line', { x1: cx + sp * 0.55, y1: base - hs, x2: cx + sp * 1.25, y2: base - hs, stroke: c.faint, 'stroke-dasharray': '2 3' }, svg);
        txt(svg, cx + sp * 0.55, base + 16, 'signal', { size: fs(9.5), fill: c.ink2 });
        txt(svg, cx + sp * 0.55, base + 28, Math.round(ls) + ' nm', { size: fs(9), fill: c.muted });
        txt(svg, cx + sp * 1.25, base + 16, 'idler', { size: fs(9.5), fill: c.ink2 });
        txt(svg, cx + sp * 1.25, base + 28, (li > 99999 ? '>100 µm' : Math.round(li) + ' nm'), { size: fs(9), fill: c.muted });
      } else {
        txt(svg, cx + sp * 0.9, base - Eh / 2, 'signal must be', { size: fs(10), fill: RED });
        txt(svg, cx + sp * 0.9, base - Eh / 2 + 14, 'longer than pump', { size: fs(10), fill: RED });
      }
      /* Panel 2: phase-matching spectrum (illustrative) */
      var p = wide ? { L: Math.round(W * 0.36) + 50, R: W - 14, T: 22, B: H - 46 } : { L: 50, R: W - 14, T: 300, B: H - 46 };
      var deg = 2 * lp, lc = deg * (1 + 0.01 * dT), x0 = deg * 0.75, x1 = deg * 1.25;
      var wRef = 0.07 * lc;          // sinc² scale at 10 mm
      function S(l, L) { return sinc2(Math.PI * (l - lc) / wRef * (L / 10)); }
      var step = Math.max(50, Math.round((x1 - x0) / 4 / 50) * 50);
      var F = frame(svg, c, fs, { L: p.L, R: p.R, T: p.T, B: p.B, x0: x0, x1: x1, y0: 0, y1: 1.12, xt: ticks(Math.ceil(x0 / step) * step, x1, step, function (v) { return v; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'signal wavelength (nm)' });
      txt(svg, p.L - 36, (p.T + p.B) / 2, 'pairs per nm (rel. to peak)', { size: fs(9.5), fill: c.ink2, rotate: -90 });
      var ref = [], cur = [];
      for (var l = x0; l <= x1 + 1e-9; l += (x1 - x0) / 400) { ref.push([F.X(l), F.Y(S(l, 10))]); cur.push([F.X(l), F.Y(S(l, Lc))]); }
      line(svg, ref, c.faint, 1.4, { 'stroke-dasharray': '5 4' });
      line(svg, cur, AMBER, 2.5);
      el('line', { x1: F.X(deg), y1: p.T, x2: F.X(deg), y2: p.B, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      txt(svg, F.X(deg) + 4, p.T + 10, 'degenerate', { anchor: 'start', size: fs(8.5), fill: c.muted });
      var here = ok ? S(ls, Lc) : 0;
      if (ls >= x0 && ls <= x1) {
        el('circle', { cx: F.X(ls), cy: F.Y(here), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      } else {
        txt(svg, ls < x0 ? p.L + 6 : p.R - 6, p.B - 8, (ls < x0 ? '◀ ' : '') + 'signal off scale' + (ls > x1 ? ' ▶' : ''), { anchor: ls < x0 ? 'start' : 'end', size: fs(9), fill: AMBER });
      }
      txt(svg, p.R - 4, p.T - 8, 'dashed: 10 mm crystal', { anchor: 'end', size: fs(8.5), fill: c.muted });
      var bw = 2 * 1.392 / Math.PI * wRef * 10 / Lc, total = Lc / 10;
      out.innerHTML = (ok ? 'Energy: 1/' + Math.round(lp) + ' = 1/' + Math.round(ls) + ' + 1/' + (li > 99999 ? '∞' : Math.round(li)) + ', so the idler is at <strong>' + (li > 99999 ? 'over 100 µm' : Math.round(li) + ' nm') + '</strong> (' + band(li) + ')' + (Math.abs(ls - deg) < 1.5 ? ': <strong>degenerate pairs</strong>, both photons at twice the pump wavelength' : '') + '. ' : 'The signal photon must have less energy, so a longer wavelength, than the pump. ') +
        'Phase-matched band: about <strong>' + Math.round(bw) + ' nm</strong> wide' + (Math.abs(dT) > 0.05 ? ', centred at ' + Math.round(lc) + ' nm' : '') + '. Total pair rate: <strong>' + sig(total, 2) + '×</strong> that of a 10 mm crystal. ' +
        (ok ? 'At your signal wavelength the pair rate per nm is <strong>' + Math.round(100 * here) + '%</strong> of the peak.' : '') +
        NOTE + 'Illustrative model: the crystal is assumed phase-matched for degenerate pairs at the chosen temperature, with a sinc² spectrum whose width falls as 1/length. Per nm, the peak grows as length², so the total rate grows in proportion to length. Real bandwidths depend on the crystal, cut and polarisations.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Heralded source: brightness vs multi-photon error, multiplexing
     ----------------------------------------------------------------------- */
  FIG['fig-qp-herald'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lm = -1.3, N = 1, loss = 0;
    var ctr = div('fig-controls', container);
    var muS = FIG.slider(ctr, { id: 'qp-he-m', label: 'Pair probability per pulse in each mode, μ (log₁₀)', min: -3, max: 0, step: 0.05, value: lm, onChange: function (v) { lm = v; draw(); } });
    var nS = FIG.slider(ctr, { id: 'qp-he-n', label: 'Number of multiplexed modes N', min: 1, max: 64, step: 1, value: N, onChange: function (v) { N = v; draw(); } });
    var lS = FIG.slider(ctr, { id: 'qp-he-l', label: 'Loss per storage step in the switch or delay line (%)', min: 0, max: 10, step: 0.5, value: loss, onChange: function (v) { loss = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    /* Thermal pair statistics; the most recent herald is kept (fewest storage steps). */
    function single(mu) { return mu / ((1 + mu) * (1 + mu)); }
    function g2(mu) { return 2 * mu / (1 + mu); }
    function mux(mu, n, l) {
      var p = mu / (1 + mu), s = 1 / (1 + mu), t = 1 - l / 100, tot = 0;
      for (var k = 0; k < n; k++) tot += p * s * Math.pow((1 - p) * t, k);
      return tot;
    }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var H = wide ? 300 : 540, A = newSVG(svgWrap, container, H, 'Single-photon probability and multi-photon error against pair probability'), W = A.W, svg = A.svg, fs = A.fs;
      var p1 = wide ? { L: 52, R: Math.round(W * 0.56), T: 16, B: H - 42 } : { L: 52, R: W - 14, T: 16, B: 250 };
      var p2 = wide ? { L: Math.round(W * 0.56) + 58, R: W - 14, T: 16, B: H - 42 } : { L: 52, R: W - 14, T: 300, B: H - 42 };
      var xt = [[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1']];
      var F1 = frame(svg, c, fs, { L: p1.L, R: p1.R, T: p1.T, B: p1.B, x0: 0.001, x1: 1, logX: true, y0: 0, y1: 1, xt: xt, yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], xl: 'pair probability μ' });
      txt(svg, p1.L - 38, (p1.T + p1.B) / 2, 'P(one photon delivered)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var s1 = [], sm = [];
      for (var lx = -3; lx <= 0.0001; lx += 0.02) { var m = Math.pow(10, lx); s1.push([F1.X(m), F1.Y(single(m))]); sm.push([F1.X(m), F1.Y(mux(m, N, loss))]); }
      line(svg, s1, c.faint, 1.6, { 'stroke-dasharray': '5 4' });
      if (N > 1) line(svg, sm, TEAL, 2.5);
      var mu = Math.pow(10, lm), P1 = single(mu), PM = mux(mu, N, loss), G = g2(mu);
      el('circle', { cx: F1.X(mu), cy: F1.Y(N > 1 ? PM : P1), r: 6, fill: N > 1 ? TEAL : c.ink2, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, p1.L + 6, p1.T + 12, 'dashed: one mode', { anchor: 'start', size: fs(9), fill: c.muted });
      if (N > 1) txt(svg, p1.L + 6, p1.T + 26, N + ' modes multiplexed', { anchor: 'start', size: fs(9.5), weight: 700, fill: TEAL });
      var F2 = frame(svg, c, fs, { L: p2.L, R: p2.R, T: p2.T, B: p2.B, x0: 0.001, x1: 1, logX: true, y0: 0, y1: 1.05, xt: xt, yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], xl: 'pair probability μ' });
      txt(svg, p2.L - 38, (p2.T + p2.B) / 2, 'g⁽²⁾(0) of heralded light', { size: fs(10), fill: c.ink2, rotate: -90 });
      var gp = []; for (lx = -3; lx <= 0.0001; lx += 0.02) { m = Math.pow(10, lx); gp.push([F2.X(m), F2.Y(g2(m))]); }
      line(svg, gp, RED, 2.5);
      el('circle', { cx: F2.X(mu), cy: F2.Y(G), r: 6, fill: RED, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, p2.L + 6, p2.T + 12, 'same for any N', { anchor: 'start', size: fs(9), fill: c.muted });
      out.innerHTML = 'μ = <strong>' + sig(mu, 2) + '</strong>: one mode delivers a single photon in <strong>' + sig(100 * P1, 2) + '%</strong> of pulses' + (N > 1 ? '; with <strong>' + N + '</strong> modes' + (loss > 0 ? ' and ' + sig(loss, 2) + '% loss per step' : '') + ', <strong>' + sig(100 * PM, 2) + '%</strong>' : '') + '. Multi-photon error g⁽²⁾(0) ≈ <strong>' + sig(G, 2) + '</strong>' + (G < 0.05 ? ' (good)' : G < 0.2 ? ' (noticeable)' : ' (poor: many heralds announce two or more photons)') + '.' +
        NOTE + 'Model: thermal pair statistics in a single pair of modes, an ideal herald detector, and time multiplexing that keeps the most recently heralded photon, which needs the fewest storage steps. Loss lowers the delivered rate but does not change g⁽²⁾(0). Loss of the photons themselves before the switch is ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Efficiency chain of a single-photon source
     ----------------------------------------------------------------------- */
  FIG['fig-qp-chain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAMES = ['Emitter excited and emits', 'Emitted into the collected mode', 'Coupled into the fibre', 'Filters and optics', 'Detector'];
    var SHORT = ['Excite', 'Collect', 'Fibre', 'Optics', 'Detect'];
    var PRE = [
      { name: 'Quantum dot in a micropillar', v: [95, 70, 80, 85, 90] },
      { name: 'NV centre in bulk diamond', v: [90, 5, 50, 80, 70] },
      { name: 'Future target', v: [99, 99, 99, 99, 99] }
    ];
    var vals = PRE[0].v.slice(), rate = 80;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pick = choices(row, PRE.map(function (p) { return p.name; }), 0, function (i) { setAll(PRE[i].v); });
    var ctr = div('fig-controls', container), sl = [];
    NAMES.forEach(function (n, i) {
      sl.push(FIG.slider(ctr, { id: 'qp-ch-' + i, label: n + ' (%)', min: 1, max: 100, step: 1, value: vals[i], onChange: function (v) { vals[i] = v; draw(); } }));
    });
    FIG.slider(ctr, { id: 'qp-ch-r', label: 'Trigger rate (million per second)', min: 1, max: 200, step: 1, value: rate, onChange: function (v) { rate = v; draw(); } });
    function setAll(v) { v.forEach(function (x, i) { vals[i] = x; if (sl[i] && sl[i].setValue) sl[i].setValue(x); }); draw(); }
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 560;
      var rowH = wide ? 38 : 50, H = 30 + rowH * 5 + 20, A = newSVG(svgWrap, container, H, 'Fraction of photons surviving each stage'), W = A.W, svg = A.svg, fs = A.fs;
      var L = wide ? 210 : 12, R = W - 60, cum = 1, worst = 0;
      for (var i = 0; i < 5; i++) if (vals[i] < vals[worst]) worst = i;
      txt(svg, L, 16, 'photons remaining after each stage', { anchor: 'start', size: fs(9.5), fill: c.muted });
      for (i = 0; i < 5; i++) {
        var y = 28 + i * rowH + (wide ? 0 : 16), bh = wide ? 24 : 22, prev = cum;
        cum *= vals[i] / 100;
        if (wide) txt(svg, L - 10, y + bh / 2 + 4, NAMES[i], { anchor: 'end', size: fs(10), weight: i === worst ? 700 : 400, fill: i === worst ? RED : c.ink2 });
        else txt(svg, L, y - 4, (i + 1) + '. ' + NAMES[i], { anchor: 'start', size: fs(9.5), weight: i === worst ? 700 : 400, fill: i === worst ? RED : c.ink2 });
        el('rect', { x: L, y: y, width: R - L, height: bh, fill: c.raised, stroke: c.border }, svg);
        el('rect', { x: L, y: y, width: (R - L) * prev, height: bh, fill: RED, opacity: 0.22 }, svg);
        el('rect', { x: L, y: y, width: Math.max(1, (R - L) * cum), height: bh, fill: i === 4 ? GREEN : BLUE, opacity: 0.85 }, svg);
        txt(svg, R + 6, y + bh / 2 + 4, (100 * cum < 10 ? sig(100 * cum, 2) : Math.round(100 * cum)) + '%', { anchor: 'start', size: fs(10), weight: 700, fill: c.ink });
      }
      var det = rate * cum, beforeDet = rate * cum / (vals[4] / 100);
      out.innerHTML = 'Overall efficiency: <strong>' + sig(100 * cum, 3) + '%</strong>. At ' + rate + ' million triggers per second: about <strong>' + sig(beforeDet, 3) + ' million</strong> photons per second in the fibre after the optics, and <strong>' + sig(det, 3) + ' million</strong> detected. Weakest stage: <strong>' + SHORT[worst].toLowerCase() + '</strong> (' + vals[worst] + '%).' +
        NOTE + 'Blue bars: photons surviving; pale red: lost at that stage. Presets are illustrative, not measurements of particular devices. Because stages multiply, raising the weakest one gives the largest gain. For an ideal single emitter there is no multi-photon penalty for driving it once per pulse.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why is a strongly attenuated laser not a true single-photon source?', options: ['Its photons have the wrong colour', 'Its photon numbers stay Poissonian, so two photons sometimes arrive together', 'It emits no photons', 'Its photons are entangled'], answer: 1, explanation: 'Dimming reduces the average but keeps g⁽²⁾(0) = 1.' },
      { question: 'Why does a single two-level emitter give antibunched light?', options: ['It is very cold', 'After emitting, it must be re-excited before it can emit again', 'It emits only in one direction', 'It is inside a cavity'], answer: 1, explanation: 'It holds at most one excitation, so it cannot emit two photons at once.' },
      { question: 'What is a quantum dot?', options: ['A dust particle', 'A nanometre-scale semiconductor island with discrete, atom-like energy levels', 'A single atom in a trap', 'A defect in diamond'], answer: 1, explanation: 'Often called an artificial atom.' },
      { question: 'What is the main drawback of NV centres for two-photon interference?', options: ['They need ultra-high vacuum', 'Most of their light is spread over a broad vibrational band outside the zero-phonon line', 'They emit only microwaves', 'They cannot be found in diamond'], answer: 1, explanation: 'Only a few per cent of photons are in the sharp zero-phonon line.' },
      { question: 'In down-conversion with a 405 nm pump and a 780 nm signal, the idler is near…', options: ['405 nm', '780 nm', '842 nm', '1550 nm'], answer: 2, explanation: '1/405 = 1/780 + 1/λᵢ gives about 842 nm.' },
      { question: 'What is phase matching?', options: ['Matching the colours of signal and idler', 'Keeping the pump, signal and idler waves in step through the crystal (momentum conservation)', 'Synchronising the laser pulses', 'Matching the detectors'], answer: 1, explanation: 'k_p = k_s + k_i, achieved through birefringence or quasi-phase matching.' },
      { question: 'What does “heralding” mean?', options: ['Amplifying a photon', 'Detecting one photon of a pair to announce the presence of its twin', 'Measuring polarisation', 'Splitting a photon'], answer: 1, explanation: 'Hong and Mandel demonstrated it in 1986.' },
      { question: 'Raising the pump power of a heralded pair source…', options: ['gives more photons and fewer errors', 'gives more photons but more multi-pair errors', 'has no effect', 'reduces the photon rate'], answer: 1, explanation: 'In a single mode, g⁽²⁾(0) of the heralded light is about 2μ for small μ.' },
      { question: 'How does multiplexing help a heralded source?', options: ['It removes the need for a pump', 'It combines many low-probability modes so that some mode usually fires, keeping errors low', 'It makes photons entangled', 'It cools the crystal'], answer: 1, explanation: 'With N modes, the chance of at least one herald is 1 − (1 − p)ᴺ, minus switching losses.' },
      { question: 'A source has four stages, each 90% efficient. Its overall efficiency is about…', options: ['90%', '81%', '66%', '36%'], answer: 2, explanation: '0.9⁴ ≈ 0.66: losses multiply.' }
    ]);
  };
})();
