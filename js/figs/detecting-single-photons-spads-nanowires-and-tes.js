/* ==========================================================================
   RNLearn — Detecting Single Photons (Particles of Light, Part 9)
   Figures: series map, timeline, detector comparison, dead time and dynamic
   range, photon-number resolution, quiz.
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



  var QP_PART = 9;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Room-temperature detectors', color: BLUE },
      { name: 'Superconducting detectors', color: TEAL },
      { name: 'Counting and applications', color: AMBER }
    ], [
      { year: '1905', icon: '💡', era: 0, sec: 3, title: 'The photoelectric effect', text: 'Einstein explains how light ejects electrons from metals in packets of energy hf.' },
      { year: '1936', icon: '📺', era: 0, sec: 3, title: 'Photomultipliers', text: 'Secondary-emission multipliers are developed at RCA, and by Leonid Kubetsky in the Soviet Union.' },
      { year: '1996', icon: '🌋', era: 0, sec: 4, title: 'Avalanche diodes', text: 'Cova and colleagues review single-photon avalanche diodes and the quenching circuits that make them practical.' },
      { year: '1998', icon: '🌡️', era: 1, sec: 6, title: 'Transition-edge sensors', text: 'Cabrera and colleagues detect single infrared, optical and ultraviolet photons with superconducting thermometers.' },
      { year: '2001', icon: '〰️', era: 1, sec: 5, title: 'Superconducting nanowires', text: 'Gol’tsman and colleagues demonstrate single-photon detection with a niobium nitride nanowire.' },
      { year: '2003', icon: '🔢', era: 2, sec: 9, title: 'Counting with delays', text: 'Fibre loops and time multiplexing let threshold detectors count photons.' },
      { year: '2006', icon: '⏳', era: 1, sec: 5, title: 'Why nanowires reset', text: 'Kerman and colleagues show the nanowire recovery time is set by its kinetic inductance.' },
      { year: '2008', icon: '🎯', era: 1, sec: 6, title: '95% with a TES', text: 'Lita, Miller and Nam detect 95% of 1556 nm photons with a tungsten transition-edge sensor.' },
      { year: '2010', icon: '🔦', era: 2, sec: 8, title: 'Detectors blinded', text: 'Lydersen and colleagues control the detectors of commercial QKD systems with bright light.' },
      { year: '2012', icon: '🧩', era: 1, sec: 5, title: 'Nanowires on chips', text: 'Pernice and colleagues build nanowire detectors onto photonic waveguides.' },
      { year: '2013', icon: '📈', era: 1, sec: 5, title: '93% at 1550 nm', text: 'Marsili and colleagues reach 93% system efficiency with tungsten silicide nanowires.' },
      { year: '2015', icon: '🔔', era: 2, sec: 6, title: 'Loophole-free Bell tests', text: 'Photonic Bell tests in Vienna and Boulder close the detection loophole using superconducting detectors.' },
      { year: '2017', icon: '✌️', era: 2, sec: 9, title: 'Nanowires count', text: 'Cahall and colleagues tell one photon from two using a nanowire pulse’s rising edge.' },
      { year: '2020', icon: '🥇', era: 1, sec: 5, title: '98% efficiency', text: 'Reddy and colleagues at NIST report 98% system efficiency at 1550 nm.' },
      { year: '2020', icon: '⏱️', era: 1, sec: 5, title: 'Under 3 ps', text: 'Korzh and colleagues demonstrate nanowire timing jitter below 3 picoseconds.' },
      { year: '2023', icon: '📷', era: 2, sec: 11, title: 'A 400,000-pixel camera', text: 'Oripov and colleagues build a superconducting nanowire camera with 400,000 pixels.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Detector comparison
     ----------------------------------------------------------------------- */
  FIG['fig-qp-detcomp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var DET = ['Photomultiplier', 'Silicon SPAD', 'InGaAs SPAD', 'Superconducting nanowire', 'Transition-edge sensor'];
    var SHORT = ['PMT', 'Si SPAD', 'InGaAs SPAD', 'SNSPD', 'TES'];
    var COL = [BLUE, GREEN, AMBER, TEAL, PURPLE];
    var MET = [
      { name: 'Efficiency (visible / near-IR)', v: [0.3, 0.65, 0, 0.9, 0.95], log: false, best: 'max', fmt: function (x) { return x ? Math.round(100 * x) + '%' : 'not sensitive'; }, note: 'Silicon SPADs peak in the red and near infrared; InGaAs detectors are built for longer wavelengths.' },
      { name: 'Efficiency (1550 nm)', v: [0.02, 0, 0.25, 0.95, 0.95], log: false, best: 'max', fmt: function (x) { return x ? Math.round(100 * x) + '%' : 'not sensitive'; }, note: 'Silicon is transparent beyond about 1.1 µm, so silicon SPADs cannot see telecom photons.' },
      { name: 'Dark counts (per second)', v: [100, 25, 1000, 1, 1], log: true, lo: 0.1, hi: 1e4, best: 'min', fmt: function (x) { return sig(x, 2) + ' /s'; }, note: 'Lower is better. Superconducting detectors can reach well below 1 per second; InGaAs values depend strongly on gating and cooling.' },
      { name: 'Timing jitter', v: [300, 350, 100, 20, 50000], log: true, lo: 1, hi: 1e5, best: 'min', fmt: function (x) { return x >= 1000 ? sig(x / 1000, 2) + ' ns' : sig(x, 2) + ' ps'; }, note: 'Lower is better. Thin silicon SPADs reach tens of ps; the nanowire record is under 3 ps; TES pulses are slow.' },
      { name: 'Recovery time', v: [10, 30, 10000, 30, 1000], log: true, lo: 1, hi: 1e5, best: 'min', fmt: function (x) { return x >= 1000 ? sig(x / 1000, 2) + ' µs' : sig(x, 2) + ' ns'; }, note: 'Lower is better. InGaAs SPADs are often held off for microseconds to suppress afterpulsing.' },
      { name: 'Operating temperature', v: [295, 253, 223, 2, 0.1], log: true, lo: 0.05, hi: 1000, best: 'max', fmt: function (x) { return x >= 200 ? Math.round(x - 273) + ' °C' : sig(x, 2) + ' K'; }, note: 'Warmer is more convenient. Superconducting detectors need cryostats; TESs need dilution or adiabatic demagnetisation refrigerators.' }
    ];
    var mi = 1;
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, MET.map(function (m) { return m.name; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), m = MET[mi], wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 560;
      var rh = wide ? 40 : 52, H = 30 + rh * 5 + 34, A = newSVG(svgWrap, container, H, m.name + ' of five detector technologies'), W = A.W, svg = A.svg, fs = A.fs;
      var L = wide ? 200 : 12, R = W - (wide ? 110 : 76);
      var vals = m.v, bi = 0;
      vals.forEach(function (v, i) { if (v > 0 && (vals[bi] <= 0 || (m.best === 'max' ? v > vals[bi] : v < vals[bi]))) bi = i; });
      function X(v) { if (m.log) return L + (Math.log10(Math.max(v, m.lo)) - Math.log10(m.lo)) / (Math.log10(m.hi) - Math.log10(m.lo)) * (R - L); return L + v * (R - L); }
      var ticksV = m.log ? (function () { var t = []; for (var e = Math.ceil(Math.log10(m.lo)); e <= Math.log10(m.hi); e++) t.push(Math.pow(10, e)); return t; })() : [0, 0.25, 0.5, 0.75, 1];
      var y0 = 26, y1 = 26 + rh * 5;
      ticksV.forEach(function (t) {
        var x = X(t);
        el('line', { x1: x, y1: y0, x2: x, y2: y1, stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, x, y1 + 15, m.log ? (t >= 1 && t < 1e4 ? String(t) : '10' + sup(Math.round(Math.log10(t)))) : Math.round(100 * t) + '%', { size: fs(9), fill: c.muted });
      });
      txt(svg, (L + R) / 2, y1 + 30, m.name + (m.log ? ' (log scale' + (mi === 3 ? ', ps' : mi === 4 ? ', ns' : mi === 5 ? ', K' : '') + ')' : ''), { size: fs(9.5), fill: c.ink2 });
      vals.forEach(function (v, i) {
        var y = y0 + i * rh + (wide ? 8 : 18), bh = wide ? 22 : 20;
        if (wide) txt(svg, L - 10, y + bh / 2 + 4, DET[i], { anchor: 'end', size: fs(10), weight: i === bi ? 700 : 400, fill: c.ink2 });
        else txt(svg, L, y - 4, DET[i], { anchor: 'start', size: fs(9.5), weight: i === bi ? 700 : 400, fill: c.ink2 });
        if (v > 0) el('rect', { x: L, y: y, width: Math.max(2, X(v) - L), height: bh, rx: 3, fill: COL[i], opacity: i === bi ? 0.95 : 0.45, stroke: i === bi ? c.ink : 'none', 'stroke-width': 1.5 }, svg);
        txt(svg, (v > 0 ? X(v) : L) + 6, y + bh / 2 + 4, m.fmt(v) + (i === bi ? '  ★' : ''), { anchor: 'start', size: fs(9.5), weight: 700, fill: c.ink });
      });
      out.innerHTML = '<strong>' + m.name + ':</strong> best here is the <strong>' + DET[bi].toLowerCase() + '</strong> (' + m.fmt(vals[bi]) + '). ' + m.note +
        NOTE + 'Representative values for typical devices, compiled from review articles; real devices vary by large factors, and records are often set by devices optimised for one property.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Dead time, dark counts and dynamic range
     ----------------------------------------------------------------------- */
  FIG['fig-qp-deadtime'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var par = false, eta = 80, ld = 2, lt = 1.7, lr = 6;
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, ['Non-paralysable (ignores photons while dead)', 'Paralysable (dead time restarts)'], 0, function (i) { par = i === 1; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-dt-r', label: 'Photons arriving per second (log₁₀)', min: 0, max: 10, step: 0.1, value: lr, onChange: function (v) { lr = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-dt-e', label: 'Detection efficiency (%)', min: 5, max: 100, step: 1, value: eta, onChange: function (v) { eta = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-dt-d', label: 'Dark counts per second (log₁₀)', min: -1, max: 5, step: 0.1, value: ld, onChange: function (v) { ld = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-dt-t', label: 'Dead time (ns, log₁₀)', min: 0, max: 4, step: 0.1, value: lt, onChange: function (v) { lt = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), H = 320, A = newSVG(svgWrap, container, H, 'Measured count rate against incident photon rate'), W = A.W, svg = A.svg, fs = A.fs;
      var e = eta / 100, D = Math.pow(10, ld), tau = Math.pow(10, lt) * 1e-9;
      function meas(r) { var x = e * r + D; return par ? x * Math.exp(-x * tau) : x / (1 + x * tau); }
      var L = 56, R = W - 14, T = 16, B = H - 44;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 1, x1: 1e10, logX: true, y0: 0.1, y1: 1e10, logY: true, xt: logTicks(0, 10, 2), yt: logTicks(-1, 10, 2).filter(function (t) { return t[0] >= 0.1; }), xl: 'photons arriving per second' });
      txt(svg, 14, (T + B) / 2, 'counts per second', { size: fs(10), fill: c.ink2, rotate: -90 });
      var ideal = [], m = [];
      for (var lx = 0; lx <= 10.0001; lx += 0.05) { var r = Math.pow(10, lx); ideal.push([F.X(r), F.Y(Math.max(0.1, e * r))]); m.push([F.X(r), F.Y(Math.max(0.1, Math.min(1e10, meas(r))))]); }
      line(svg, ideal, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      el('line', { x1: L, y1: F.Y(D), x2: R, y2: F.Y(D), stroke: RED, 'stroke-dasharray': '2 4', opacity: 0.8 }, svg);
      txt(svg, R - 4, F.Y(D) - 5, 'dark counts', { anchor: 'end', size: fs(9), fill: RED });
      var sat = 1 / tau;
      if (sat < 1e10) { el('line', { x1: L, y1: F.Y(sat), x2: R, y2: F.Y(sat), stroke: AMBER, 'stroke-dasharray': '2 4', opacity: 0.8 }, svg); txt(svg, L + 6, F.Y(sat) - 5, 'maximum rate 1/τ', { anchor: 'start', size: fs(9), fill: AMBER }); }
      line(svg, m, BLUE, 2.5);
      var r0 = Math.pow(10, lr), m0 = meas(r0), sigl = e * r0;
      el('circle', { cx: F.X(r0), cy: F.Y(Math.max(0.1, m0)), r: 6, fill: BLUE, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, R - 4, B - 8, 'dashed: ideal (efficiency only)', { anchor: 'end', size: fs(9), fill: c.muted });
      var lost = 1 - m0 / (sigl + D), snr = sigl / D;
      var lowR = D / e, hiR = 0.1 / (e * tau), dr = hiR / lowR;
      out.innerHTML = 'At <strong>' + sci(r0, 2) + '</strong> photons per second: measured <strong>' + sci(m0, 2) + '</strong> counts per second; signal-to-dark ratio <strong>' + sci(snr, 2) + '</strong>; dead time hides <strong>' + (lost < 0.001 ? 'under 0.1' : sig(100 * lost, 2)) + '%</strong> of detectable events. Maximum count rate about <strong>' + sci(sat, 2) + '</strong> per second.' +
        (dr > 1 ? ' Usable range (signal above dark counts, under 10% dead-time loss): about <strong>' + sci(lowR, 2) + ' to ' + sci(hiR, 2) + '</strong> photons per second, a dynamic range of ' + sci(dr, 2) + '.' : ' Dark counts and dead time leave no range where the detector works well.') +
        NOTE + (par ? 'Paralysable model: m = x·e^(−xτ), where x = ηr + dark counts. The count rate peaks at 1/(eτ) and then falls: a bright enough beam blinds the detector.' : 'Non-paralysable model: m = x/(1 + xτ), where x = ηr + dark counts. The count rate approaches 1/τ but never exceeds it.') + ' Afterpulsing and timing jitter are ignored.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Photon-number resolution
     ----------------------------------------------------------------------- */
  FIG['fig-qp-pnr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var light = 0, det = 2, mu = 2, eta = 90, Np = 16, sg = 0.15, KMAX = 14;
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    choices(r1, ['Laser pulses (Poisson)', 'Thermal light', 'Exactly 2 photons'], 0, function (i) { light = i; draw(); });
    var r2 = div('', container); r2.style.cssText = ROW_CSS;
    choices(r2, ['Threshold detector', 'Pixel array', 'Transition-edge sensor'], det, function (i) { det = i; vis(); draw(); });
    var ctr = div('fig-controls', container);
    var sMu = FIG.slider(ctr, { id: 'qp-pn-m', label: 'Mean number of photons per pulse', min: 0.1, max: 6, step: 0.1, value: mu, onChange: function (v) { mu = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-pn-e', label: 'Detection efficiency (%)', min: 10, max: 100, step: 1, value: eta, onChange: function (v) { eta = v; draw(); } });
    var sN = FIG.slider(ctr, { id: 'qp-pn-n', label: 'Number of pixels', min: 1, max: 64, step: 1, value: Np, onChange: function (v) { Np = v; draw(); } });
    var sS = FIG.slider(ctr, { id: 'qp-pn-s', label: 'TES energy resolution (in photons, r.m.s.)', min: 0.05, max: 0.6, step: 0.01, value: sg, onChange: function (v) { sg = v; draw(); } });
    function vis() { sN.element.parentNode.style.display = det === 1 ? '' : 'none'; sS.element.parentNode.style.display = det === 2 ? '' : 'none'; sMu.element.parentNode.style.opacity = light === 2 ? 0.5 : 1; }
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function lfact(n) { return lgamma(n + 1); }
    function arriving() {
      var p = [];
      for (var k = 0; k <= KMAX; k++) {
        if (light === 0) p.push(Math.exp(-mu + k * Math.log(mu) - lfact(k)));
        else if (light === 1) p.push(Math.pow(mu, k) / Math.pow(1 + mu, k + 1));
        else p.push(k === 2 ? 1 : 0);
      }
      return p;
    }
    function erf(x) { var t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
    function Phi(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }
    function draw() {
      vis();
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var e = eta / 100, P = arriving(), K = KMAX;
      // absorbed distribution: binomial loss
      var Q = []; for (var j = 0; j <= K; j++) Q.push(0);
      for (var k = 0; k <= K; k++) for (j = 0; j <= k; j++) Q[j] += P[k] * Math.exp(lnChoose(k, j) + (j ? j * Math.log(e) : 0) + ((k - j) ? (k - j) * Math.log(1 - e + 1e-300) : 0));
      // reading distribution, joint with arriving number for correctness
      var correct = 0, reading = [];
      var maxShow = Math.min(K, Math.max(6, Math.ceil(mu * 3 + 2)));
      for (j = 0; j <= K; j++) reading.push(0);
      // per-absorbed-number reading kernels
      function kern(a) {
        var r = []; for (var q = 0; q <= K; q++) r.push(0);
        if (det === 0) { r[a > 0 ? 1 : 0] = 1; }
        else if (det === 1) { var d = [1]; for (var s = 0; s < a; s++) { var nd = []; for (var q2 = 0; q2 <= s + 1; q2++) nd.push(0); for (q2 = 0; q2 < d.length; q2++) { nd[q2] += d[q2] * q2 / Np; if (q2 + 1 <= Np) nd[q2 + 1] += d[q2] * (Np - q2) / Np; } d = nd; } d.forEach(function (v, q3) { if (q3 <= K) r[q3] += v; }); }
        else { for (var q4 = 0; q4 <= K; q4++) { var lo = q4 === 0 ? -1e9 : q4 - 0.5, hi = q4 === K ? 1e9 : q4 + 0.5; r[q4] = Phi((hi - a) / sg) - Phi((lo - a) / sg); } }
        return r;
      }
      for (k = 0; k <= K; k++) {
        if (P[k] < 1e-12) continue;
        for (j = 0; j <= k; j++) {
          var pj = P[k] * Math.exp(lnChoose(k, j) + (j ? j * Math.log(e) : 0) + ((k - j) ? (k - j) * Math.log(1 - e + 1e-300) : 0));
          if (pj < 1e-14) continue;
          var kr = kern(j);
          for (var q = 0; q <= K; q++) { reading[q] += pj * kr[q]; if (det === 0 ? ((q === 0 && k === 0) || (q === 1 && k === 1)) : q === k) correct += pj * kr[q]; }
        }
      }
      var H = det === 2 ? 330 : 300, A = newSVG(svgWrap, container, H, 'Photon numbers arriving and the detector readings'), W = A.W, svg = A.svg, fs = A.fs;
      var Lp = 52, Rp = W - 14, T = 22, B = H - 46, ymax = 0;
      for (j = 0; j <= maxShow; j++) ymax = Math.max(ymax, P[j], reading[j]);
      ymax = Math.min(1, Math.ceil(ymax * 10 + 0.4) / 10);
      var F = frame(svg, c, fs, { L: Lp, R: Rp, T: T, B: B, x0: -0.6, x1: maxShow + 0.6, y0: 0, y1: ymax, xt: (function () { var t = []; for (var i = 0; i <= maxShow; i++) t.push([i, String(i)]); return t; })(), yt: [[0, '0'], [ymax / 2, sig(ymax / 2, 2)], [ymax, sig(ymax, 2)]], xl: det === 0 ? 'photons arriving / reading (0 = no click, 1 = click)' : det === 1 ? 'photons arriving / pixels that fired' : 'photons arriving / pulse height (in photons)' });
      txt(svg, 14, (T + B) / 2, 'probability', { size: fs(10), fill: c.ink2, rotate: -90 });
      var bw = Math.min(26, (Rp - Lp) / (maxShow + 1.2) * 0.36);
      for (j = 0; j <= maxShow; j++) {
        el('rect', { x: F.X(j) - bw - 1, y: F.Y(P[j]), width: bw, height: Math.max(0, B - F.Y(P[j])), fill: 'none', stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }, svg);
        if (det !== 0 || j <= 1) el('rect', { x: F.X(j) + 1, y: F.Y(reading[j]), width: bw, height: Math.max(0, B - F.Y(reading[j])), fill: det === 0 ? AMBER : det === 1 ? GREEN : PURPLE, opacity: det === 2 ? 0.55 : 0.85 }, svg);
      }
      if (det === 2) {
        // continuous pulse-height density, scaled so its integral over one unit matches the bar scale
        var dd = [], dmax = 0;
        for (var x = -0.6; x <= maxShow + 0.6; x += 0.01) {
          var dens = 0; for (j = 0; j <= K; j++) if (Q[j] > 1e-9) dens += Q[j] * Math.exp(-0.5 * Math.pow((x - j) / sg, 2));
          dd.push([x, dens]); dmax = Math.max(dmax, dens);
        }
        var pts = dd.map(function (d2) { return [F.X(d2[0]), F.Y(dmax > 0 ? d2[1] / dmax * ymax * 0.95 : 0)]; });
        line(svg, pts, PURPLE, 2.2);
        for (j = 0; j <= maxShow; j++) el('line', { x1: F.X(j + 0.5), y1: T, x2: F.X(j + 0.5), y2: B, stroke: c.faint, 'stroke-dasharray': '2 4' }, svg);
      }
      var lg = det === 0 ? 'amber: detector reading' : det === 1 ? 'green: pixels fired' : 'purple: readings; curve: pulse heights (shape)';
      txt(svg, Rp - 4, T - 8, W < 560 ? 'dashed: arriving · filled: readings' : 'dashed outline: photons arriving · ' + lg, { anchor: 'end', size: fs(8.5), fill: c.muted });
      out.innerHTML = 'The detector reports the right number of photons in <strong>' + sig(100 * correct, 3) + '%</strong> of pulses' + (det === 0 ? ' (a threshold detector can only be right when 0 or 1 photons arrive)' : det === 1 ? ' with ' + Np + ' pixels' : ' with resolution ' + sg + ' photon') + '. Mean photon number arriving: ' + (light === 2 ? '2' : sig(mu, 2)) + '; efficiency ' + eta + '%.' +
        NOTE + (det === 1 ? 'Each absorbed photon lands on a random pixel; photons sharing a pixel count once.' : det === 2 ? 'Readings are rounded to the nearest whole number of photons (dotted lines); overlapping peaks cause errors. The curve shows the shape of the pulse-height distribution, scaled to fit.' : 'Every pulse with one or more absorbed photons gives the same click.') + ' Lost photons (efficiency below 100%) also cause wrong counts. No dark counts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is a dark count?', options: ['A photon that is absorbed but not detected', 'A count produced with no photon present', 'A count during the dead time', 'A detector that has failed'], answer: 1, explanation: 'Caused by heat, electronic noise or stray light.' },
      { question: 'How does a photomultiplier turn one photon into a measurable pulse?', options: ['By heating a wire', 'By multiplying a photoelectron through a cascade of dynodes', 'By an avalanche in silicon', 'By breaking superconductivity'], answer: 1, explanation: 'Each dynode releases several electrons per incoming electron.' },
      { question: 'Why can silicon SPADs not detect 1550 nm photons?', options: ['They are too slow', 'Silicon is transparent beyond about 1.1 µm', 'They need cooling', 'Telecom photons are too energetic'], answer: 1, explanation: 'The photon energy is below silicon’s band gap.' },
      { question: 'What is afterpulsing?', options: ['A false count caused by charge trapped during an earlier avalanche', 'A second photon in the same pulse', 'Timing jitter', 'A broken quenching circuit'], answer: 0, explanation: 'It is why InGaAs SPADs are often held off after each count.' },
      { question: 'In a superconducting nanowire detector, an absorbed photon…', options: ['ejects an electron into vacuum', 'creates a resistive hotspot that diverts the current and produces a voltage pulse', 'starts an avalanche', 'is reflected back'], answer: 1, explanation: 'The wire is biased just below its critical current.' },
      { question: 'What system efficiency did a NIST nanowire detector report at 1550 nm in 2020?', options: ['50%', '75%', '93%', '98%'], answer: 3, explanation: '98%, after 93% in 2013.' },
      { question: 'Why can a transition-edge sensor count photons?', options: ['It has many pixels', 'Its signal is proportional to the absorbed energy', 'It is very fast', 'It works at room temperature'], answer: 1, explanation: 'Two photons warm it twice as much as one.' },
      { question: 'A detector has dead time τ. Its count rate can never exceed about…', options: ['τ', '1/τ', 'τ²', 'the dark count rate'], answer: 1, explanation: 'After each count it is blind for τ.' },
      { question: 'A laser pulse with mean photon number 1 hits a perfect threshold detector. The probability of a click is about…', options: ['37%', '50%', '63%', '100%'], answer: 2, explanation: '1 − e⁻¹ ≈ 0.63.' },
      { question: 'A laser rangefinder detector has 50 ps jitter. The distance uncertainty is about…', options: ['7.5 mm', '15 mm', '7.5 cm', '1.5 m'], answer: 0, explanation: 'cΔt/2 for a round trip.' }
    ]);
  };
})();
