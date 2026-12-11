/* ==========================================================================
   RNLearn — Light Meets Matter (Particles of Light, Part 6)
   Figures: series map, timeline, Rabi oscillations and Bloch sphere, laser
   threshold, cavity coupling, quiz.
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



  var QP_PART = 6;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Atoms and light', color: BLUE },
      { name: 'Lasers', color: AMBER },
      { name: 'Cavities', color: GREEN }
    ], [
      { year: '1913', icon: '⚛️', era: 0, sec: 1, title: 'Bohr’s atom', text: 'Niels Bohr proposes that atoms jump between energy levels, emitting or absorbing light of frequency ΔE/h.' },
      { year: '1917', icon: '📜', era: 0, sec: 4, title: 'Stimulated emission', text: 'Einstein introduces stimulated emission alongside absorption and spontaneous emission.' },
      { year: '1930', icon: '📉', era: 0, sec: 5, title: 'Spontaneous decay explained', text: 'Weisskopf and Wigner calculate spontaneous emission and the natural linewidth from Dirac’s quantised field.' },
      { year: '1937', icon: '🔄', era: 0, sec: 6, title: 'Rabi oscillations', text: 'Isidor Rabi describes how a spin swings between states in an oscillating field.' },
      { year: '1946', icon: '📡', era: 2, sec: 8, title: 'The Purcell effect', text: 'Edward Purcell notes that a resonator can greatly speed up spontaneous emission.' },
      { year: '1954', icon: '〰️', era: 1, sec: 7, title: 'The maser', text: 'Gordon, Zeiger and Townes build the ammonia maser.' },
      { year: '1958', icon: '📝', era: 1, sec: 7, title: 'Optical masers', text: 'Schawlow and Townes propose the laser, with two parallel mirrors as the resonator.' },
      { year: '1960', icon: '🔴', era: 1, sec: 7, title: 'The first laser', text: 'Theodore Maiman makes a ruby laser at Hughes Research Laboratories.' },
      { year: '1963', icon: '🧮', era: 2, sec: 9, title: 'Jaynes–Cummings', text: 'Jaynes and Cummings solve one atom coupled to one quantised mode.' },
      { year: '1969', icon: '🔱', era: 0, sec: 6, title: 'Mollow triplet', text: 'Benjamin Mollow predicts the three-peaked spectrum of a strongly driven atom.' },
      { year: '1985', icon: '🛑', era: 2, sec: 8, title: 'Emission inhibited', text: 'Hulet, Hilfer and Kleppner slow the emission of Rydberg atoms between metal plates.' },
      { year: '1987', icon: '🔁', era: 2, sec: 9, title: 'Collapse and revival', text: 'Rempe, Walther and Klein see quantum collapse and revival in a one-atom maser.' },
      { year: '1992', icon: '⛰️', era: 2, sec: 9, title: 'Vacuum Rabi splitting', text: 'Thompson, Rempe and Kimble see an optical cavity’s resonance split by single atoms.' },
      { year: '2004', icon: '🔷', era: 2, sec: 9, title: 'Strong coupling in solids', text: 'Strong coupling with single quantum dots and with superconducting circuits.' },
      { year: '2007', icon: '👶', era: 2, sec: 9, title: 'Birth and death of a photon', text: 'Haroche’s team watches single microwave photons appear and disappear in a cavity, without destroying them.' },
      { year: '2012', icon: '🏅', era: 2, sec: 9, title: 'Nobel Prize', text: 'Serge Haroche and David Wineland share the Nobel Prize for controlling single quantum systems.' }
    ]);
  };

  /* Simple Bloch sphere renderer */
  function blochSphere(svg, c, fs, cx, cy, R, vec, path) {
    var az = -35 * DEG, elv = 18 * DEG;
    function P(u, v, w) { var xp = u * Math.cos(az) - v * Math.sin(az), yp = u * Math.sin(az) + v * Math.cos(az); return [cx + R * xp, cy - R * (w * Math.cos(elv) - yp * Math.sin(elv))]; }
    el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.border, 'stroke-width': 1.5 }, svg);
    var eq = []; for (var a = 0; a <= 360; a += 6) eq.push(P(Math.cos(a * DEG), Math.sin(a * DEG), 0));
    line(svg, eq, c.faint, 1, { 'stroke-dasharray': '3 3' });
    var mer = []; for (a = 0; a <= 360; a += 6) mer.push(P(Math.cos(a * DEG), 0, Math.sin(a * DEG)));
    line(svg, mer, c.faint, 1, { 'stroke-dasharray': '3 3' });
    var top = P(0, 0, 1), bot = P(0, 0, -1);
    el('line', { x1: top[0], y1: top[1], x2: bot[0], y2: bot[1], stroke: c.faint }, svg);
    txt(svg, top[0], top[1] - 6, '|e⟩ excited', { size: fs(9.5), weight: 600, fill: c.ink2 });
    txt(svg, bot[0], bot[1] + 14, '|g⟩ ground', { size: fs(9.5), weight: 600, fill: c.ink2 });
    if (path && path.length > 1) line(svg, path.map(function (q) { return P(q[0], q[1], q[2]); }), PURPLE, 1.2, { opacity: 0.45 });
    var o = P(0, 0, 0), t = P(vec[0], vec[1], vec[2]);
    el('line', { x1: o[0], y1: o[1], x2: t[0], y2: t[1], stroke: PURPLE, 'stroke-width': 3 }, svg);
    el('circle', { cx: t[0], cy: t[1], r: 5, fill: PURPLE }, svg);
  }

  /* -----------------------------------------------------------------------
     Figure 3. Rabi oscillations (optical Bloch equations)
     ----------------------------------------------------------------------- */
  FIG['fig-qp-rabi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Om = 1, De = 0, Ga = 0, tm = 0.5, TMAX = 3, NS = 600, traj = [];
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-ra-o', label: 'Rabi frequency Ω/2π (MHz)', min: 0.2, max: 4, step: 0.1, value: Om, onChange: function (v) { Om = v; solve(); } });
    FIG.slider(ctr, { id: 'qp-ra-d', label: 'Detuning Δ/2π (MHz)', min: -4, max: 4, step: 0.1, value: De, onChange: function (v) { De = v; solve(); } });
    FIG.slider(ctr, { id: 'qp-ra-g', label: 'Spontaneous decay rate γ/2π (MHz)', min: 0, max: 2, step: 0.05, value: Ga, onChange: function (v) { Ga = v; solve(); } });
    FIG.slider(ctr, { id: 'qp-ra-t', label: 'Time shown on the sphere (µs)', min: 0, max: TMAX, step: 0.01, value: tm, onChange: function (v) { tm = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bPlay = btn('▶ Animate', row), anim = null;
    bPlay.addEventListener('click', function () {
      if (anim) { cancelAnimationFrame(anim); anim = null; bPlay.textContent = '▶ Animate'; return; }
      bPlay.textContent = '❚❚ Stop'; var t0 = null, start = tm >= TMAX - 0.01 ? 0 : tm;
      function step(ts) { if (t0 === null) t0 = ts; tm = Math.min(TMAX, start + (ts - t0) / 4000 * TMAX); draw(); if (tm < TMAX) anim = requestAnimationFrame(step); else { anim = null; bPlay.textContent = '▶ Animate'; } }
      anim = requestAnimationFrame(step);
    });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function deriv(s) {
      var O = 2 * Math.PI * Om, D = 2 * Math.PI * De, G = 2 * Math.PI * Ga;
      return [-D * s[1] - G / 2 * s[0], D * s[0] - O * s[2] - G / 2 * s[1], O * s[1] - G * (s[2] + 1)];
    }
    function solve() {
      var s = [0, 0, -1], dt = TMAX / NS; traj = [s.slice()];
      for (var i = 0; i < NS; i++) {
        var k1 = deriv(s), a = s.map(function (v, j) { return v + dt / 2 * k1[j]; });
        var k2 = deriv(a), b = s.map(function (v, j) { return v + dt / 2 * k2[j]; });
        var k3 = deriv(b), cc = s.map(function (v, j) { return v + dt * k3[j]; });
        var k4 = deriv(cc);
        s = s.map(function (v, j) { return v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); });
        traj.push(s.slice());
      }
      draw();
    }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 620;
      var H = wide ? 290 : 520, A = newSVG(svgWrap, container, H, 'Excited-state probability over time and Bloch sphere'), W = A.W, svg = A.svg, fs = A.fs;
      var L, R, T, B, cx, cy, Rs;
      if (wide) { L = 46; R = Math.round(W * 0.64); T = 16; B = H - 42; cx = Math.round((R + W) / 2) + 10; cy = 140; Rs = Math.min(105, (W - R) / 2 - 20); }
      else { cx = W / 2; cy = 125; Rs = 100; L = 46; R = W - 14; T = 270; B = H - 42; }
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: TMAX, y0: 0, y1: 1, xt: ticks(0, TMAX, 0.5, function (v) { return v + ' µs'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'time' });
      txt(svg, 14, (T + B) / 2, 'P(excited)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var ideal = [], num = [], Oe = Math.sqrt(Om * Om + De * De);
      for (var i = 0; i <= NS; i++) {
        var t = i * TMAX / NS;
        num.push([F.X(t), F.Y((1 + traj[i][2]) / 2)]);
        ideal.push([F.X(t), F.Y(Om * Om / (Oe * Oe) * Math.pow(Math.sin(Math.PI * Oe * t), 2))]);
      }
      if (Ga > 0) line(svg, ideal, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, num, PURPLE, 2.5);
      el('line', { x1: F.X(tm), y1: T, x2: F.X(tm), y2: B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      var k = Math.round(tm / TMAX * NS), s = traj[k];
      el('circle', { cx: F.X(tm), cy: F.Y((1 + s[2]) / 2), r: 5, fill: PURPLE }, svg);
      blochSphere(svg, c, fs, cx, cy, Rs, s, traj.slice(0, k + 1));
      var Pe = (1 + s[2]) / 2, tpi = 1 / (2 * Om);
      var ss = Ga > 0 ? (Om * Om / 4) / (De * De + Ga * Ga / 4 + Om * Om / 2) : null;
      out.innerHTML = 'At t = ' + sig(tm, 3) + ' µs: P(excited) = <strong>' + sig(Pe, 3) + '</strong>. A π pulse at this Rabi frequency lasts <strong>' + sig(1000 * tpi, 3) + ' ns</strong>; the oscillation reaches at most <strong>' + sig(Om * Om / (Oe * Oe), 3) + '</strong> with this detuning.' + (ss !== null ? ' With decay, the atom settles to a steady state with P(excited) ≈ <strong>' + sig(ss, 2) + '</strong> (never above ½).' : '') +
        NOTE + 'Purple: the solution of the optical Bloch equations; dashed: the same without decay. On the sphere, the state rotates about an axis set by the light; detuning tilts the axis, so the state no longer passes through the top. Decay pulls the vector inwards and down.</span>';
    }
    solve();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Laser threshold (rate equations)
     ----------------------------------------------------------------------- */
  FIG['fig-qp-laser'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var be = -4, px = 0;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-la-b', label: 'β: fraction of spontaneous emission into the laser mode (log₁₀)', min: -6, max: 0, step: 1, value: be, onChange: function (v) { be = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-la-p', label: 'Pump power relative to threshold (log₁₀)', min: -2, max: 2, step: 0.1, value: px, onChange: function (v) { px = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function sOf(x, b) { return ((x - 1) + Math.sqrt((x - 1) * (x - 1) + 4 * b * x)) / (2 * b); }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var H = wide ? 300 : 520, A = newSVG(svgWrap, container, H, 'Laser output and inversion against pump power'), W = A.W, svg = A.svg, fs = A.fs;
      var p1 = wide ? { L: 52, R: Math.round(W * 0.56), T: 16, B: H - 42 } : { L: 52, R: W - 14, T: 16, B: 260 };
      var p2 = wide ? { L: Math.round(W * 0.56) + 58, R: W - 14, T: 16, B: H - 42 } : { L: 52, R: W - 14, T: 310, B: H - 42 };
      var F1 = frame(svg, c, fs, { L: p1.L, R: p1.R, T: p1.T, B: p1.B, x0: 0.01, x1: 100, logX: true, y0: 1e-3, y1: 1e9, logY: true, xt: logTicks(-2, 2), yt: logTicks(-3, 9, 3), xl: 'pump ÷ threshold' });
      txt(svg, p1.L - 38, (p1.T + p1.B) / 2, 'photons in laser mode', { size: fs(10), fill: c.ink2, rotate: -90 });
      for (var e = -6; e <= 0; e += 2) {
        if (e === be) continue;
        var pts = []; for (var lx = -2; lx <= 2.001; lx += 0.02) { var x = Math.pow(10, lx); pts.push([F1.X(x), F1.Y(Math.max(1e-3, Math.min(1e9, sOf(x, Math.pow(10, e)))))]); }
        line(svg, pts, c.faint, 1.2);
        txt(svg, p1.R - 4, F1.Y(Math.min(1e9, sOf(100, Math.pow(10, e)))) + 12, 'β=10' + sup(e), { anchor: 'end', size: fs(8.5), fill: c.muted });
      }
      var b = Math.pow(10, be), cur = []; for (lx = -2; lx <= 2.001; lx += 0.02) { x = Math.pow(10, lx); cur.push([F1.X(x), F1.Y(Math.max(1e-3, Math.min(1e9, sOf(x, b))))]); }
      line(svg, cur, RED, 2.5);
      var X0 = Math.pow(10, px), s0 = sOf(X0, b);
      el('circle', { cx: F1.X(X0), cy: F1.Y(Math.max(1e-3, Math.min(1e9, s0))), r: 6, fill: RED, stroke: c.surface, 'stroke-width': 2 }, svg);
      el('line', { x1: F1.X(1), y1: p1.T, x2: F1.X(1), y2: p1.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F1.X(1) + 4, p1.T + 12, 'threshold', { anchor: 'start', size: fs(9), fill: c.muted });
      var F2 = frame(svg, c, fs, { L: p2.L, R: p2.R, T: p2.T, B: p2.B, x0: 0.01, x1: 100, logX: true, y0: 0, y1: 1.1, xt: logTicks(-2, 2), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'pump ÷ threshold' });
      txt(svg, p2.L - 38, (p2.T + p2.B) / 2, 'inversion ÷ threshold value', { size: fs(10), fill: c.ink2, rotate: -90 });
      var inv = []; for (lx = -2; lx <= 2.001; lx += 0.02) { x = Math.pow(10, lx); var s = sOf(x, b); inv.push([F2.X(x), F2.Y(s / (s + 1))]); }
      line(svg, inv, BLUE, 2.5);
      el('circle', { cx: F2.X(X0), cy: F2.Y(s0 / (s0 + 1)), r: 6, fill: BLUE, stroke: c.surface, 'stroke-width': 2 }, svg);
      var stim = s0 / (s0 + 1);
      out.innerHTML = 'Pump = <strong>' + sig(X0, 2) + '×</strong> threshold: about <strong>' + sci(s0, 2) + '</strong> photons in the laser mode; inversion at <strong>' + Math.round(100 * stim) + '%</strong> of its threshold value; <strong>' + Math.round(100 * stim) + '%</strong> of emission into the mode is stimulated.' +
        NOTE + (b < 0.01 ? 'With small β the output jumps by orders of magnitude at threshold, and above it the inversion is clamped: extra pump power goes into the beam. Below threshold the light is thermal (g⁽²⁾(0) = 2); well above, it is nearly coherent (g⁽²⁾(0) ≈ 1).' : 'With β close to 1, almost all spontaneous emission already goes into the laser mode and the kink disappears: a “thresholdless” laser. Only photon statistics (g⁽²⁾) reveal the change from thermal to coherent light.') + ' Grey: other values of β. Simple rate equations with the spontaneous lifetime as the time unit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Cavity transmission: weak to strong coupling
     ----------------------------------------------------------------------- */
  FIG['fig-qp-cavity'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g = 5, ka = 10, ga = 3, DMAX = 80;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-cv-g', label: 'Atom–cavity coupling g/2π (MHz)', min: 0, max: 40, step: 0.5, value: g, onChange: function (v) { g = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-cv-k', label: 'Cavity loss κ/2π (MHz)', min: 1, max: 40, step: 0.5, value: ka, onChange: function (v) { ka = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-cv-y', label: 'Atomic decay γ/2π (MHz)', min: 0.5, max: 20, step: 0.5, value: ga, onChange: function (v) { ga = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Preset: weak (Purcell)', row).addEventListener('click', function () { set(3, 20, 3); });
    btn('Preset: strong (1992-style)', row).addEventListener('click', function () { set(32, 4, 2.5); });
    var sl = ctr.querySelectorAll('input');
    function set(a, b2, c2) { g = a; ka = b2; ga = c2; [a, b2, c2].forEach(function (v, i) { sl[i].value = v; sl[i].dispatchEvent(new Event('input')); }); }
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function T(d, gg) {
      // t = κ / (κ − iΔ + g²/(γ − iΔ)); complex arithmetic
      var den2r = ga, den2i = -d, m = den2r * den2r + den2i * den2i;
      var qr = gg * gg * den2r / m, qi = -gg * gg * den2i / m;
      var dr = ka + qr, di = -d + qi;
      return ka * ka / (dr * dr + di * di);
    }
    function draw() {
      var c = C(), H = 290, A = newSVG(svgWrap, container, H, 'Cavity transmission spectrum with one atom'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 46, R = W - 14, Tt = 16, B = H - 42;
      var F = frame(svg, c, fs, { L: L, R: R, T: Tt, B: B, x0: -DMAX, x1: DMAX, y0: 0, y1: 1.05, xt: ticks(-80, 80, 40, function (v) { return v + ' MHz'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'probe detuning from the cavity (and atom) frequency' });
      txt(svg, 14, (Tt + B) / 2, 'transmission', { size: fs(10), fill: c.ink2, rotate: -90 });
      var e0 = [], e1 = [], peaks = [], prev = null, pprev = null;
      for (var d = -DMAX; d <= DMAX + 1e-9; d += 0.25) {
        var t0 = T(d, 0), t1 = T(d, g);
        e0.push([F.X(d), F.Y(t0)]); e1.push([F.X(d), F.Y(t1)]);
        if (pprev !== null && prev[1] > pprev[1] && prev[1] >= t1) peaks.push(prev[0]);
        pprev = prev; prev = [d, t1];
      }
      line(svg, e0, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, e1, TEAL, 2.5);
      if (g > 0) [-g, g].forEach(function (x) { if (Math.abs(x) < DMAX) { el('line', { x1: F.X(x), y1: B, x2: F.X(x), y2: B - 8, stroke: PURPLE, 'stroke-width': 2 }, svg); } });
      txt(svg, L + 6, Tt + 12, 'with atom', { anchor: 'start', size: fs(9.5), weight: 700, fill: TEAL });
      txt(svg, L + 6, Tt + 26, 'empty cavity (dashed)', { anchor: 'start', size: fs(9), fill: c.muted });
      txt(svg, R - 4, Tt + 12, 'purple ticks: ±g', { anchor: 'end', size: fs(9), fill: PURPLE });
      var Cp = g * g / (ka * ga), strong = g > ka && g > ga;
      var reg = strong ? 'strong coupling: the atom and photon exchange energy faster than either is lost, and the resonance splits into two peaks near ±g' : Cp > 1 ? 'Purcell regime: the atom emits mostly into the cavity, but the photon leaks out before it can be reabsorbed' : 'weak coupling: the atom barely affects the cavity';
      out.innerHTML = 'Cooperativity C = g²/(κγ) = <strong>' + sig(Cp, 3) + '</strong>. ' + (peaks.length === 2 ? 'Two peaks at <strong>±' + sig(Math.abs(peaks[0]), 3) + ' MHz</strong>. ' : peaks.length === 1 ? 'One peak (with a dip at the centre when C is large). ' : '') + 'Regime: <strong>' + reg + '</strong>.' +
        NOTE + 'C compares emission into the cavity mode with emission into free space. Strong coupling needs g larger than both κ and γ; the 1992 caesium experiment and 2004 quantum-dot experiments reached it. Rates are given as frequencies (÷2π).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Which process did Einstein add in 1917 to explain equilibrium between atoms and radiation?', options: ['Absorption', 'Stimulated emission', 'Spontaneous emission', 'Fluorescence'], answer: 1, explanation: 'Stimulated emission, which puts new photons into the same mode as the light causing it.' },
      { question: 'What causes spontaneous emission?', options: ['Collisions between atoms', 'Coupling of the atom to vacuum fluctuations of the field', 'Gravity', 'Heat in the atom'], answer: 1, explanation: 'Weisskopf and Wigner showed it follows from the quantised field.' },
      { question: 'A π pulse applied to a two-level atom in its ground state…', options: ['leaves it unchanged', 'puts it in an equal superposition', 'puts it fully in the excited state', 'ionises it'], answer: 2, explanation: 'Half a Rabi cycle takes the state from the bottom to the top of the Bloch sphere.' },
      { question: 'Under steady illumination with decay, the excited-state population of a two-level atom is at most…', options: ['1', '½', '¼', '0'], answer: 1, explanation: 'Strong light only equalises the populations; it cannot invert a two-level system.' },
      { question: 'Why do lasers need at least three energy levels?', options: ['To produce several colours', 'To achieve population inversion', 'To make the beam narrow', 'To cool the medium'], answer: 1, explanation: 'Inversion is impossible in a steadily pumped two-level system.' },
      { question: 'Who built the first laser, and with what?', options: ['Townes, with ammonia', 'Maiman, with ruby', 'Einstein, with neon', 'Bohr, with sodium'], answer: 1, explanation: 'Theodore Maiman, 16 May 1960, a flash-lamp-pumped ruby rod.' },
      { question: 'Above laser threshold, the population inversion…', options: ['keeps rising with pump power', 'stays clamped near its threshold value', 'falls to zero', 'oscillates'], answer: 1, explanation: 'Extra pump power goes into the laser beam.' },
      { question: 'The Purcell factor increases with…', options: ['larger mode volume', 'higher Q and smaller mode volume', 'lower Q', 'higher temperature'], answer: 1, explanation: 'F ∝ Q/V: a long-lived, tightly confined mode.' },
      { question: 'Strong coupling requires the coupling g to be…', options: ['smaller than κ', 'larger than both the cavity loss κ and the atomic decay γ', 'zero', 'equal to the optical frequency'], answer: 1, explanation: 'Then a photon is absorbed and re-emitted many times before it is lost.' },
      { question: 'What did Haroche’s team achieve with microwave photons in 2007?', options: ['They built a maser', 'They counted photons repeatedly without destroying them', 'They made squeezed light', 'They teleported a photon'], answer: 1, explanation: 'Atoms read each photon’s phase shift, allowing quantum non-demolition counting.' }
    ]);
  };
})();
