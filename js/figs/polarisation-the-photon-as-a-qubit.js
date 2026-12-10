/* ==========================================================================
   RNLearn — Polarisation: The Photon as a Qubit (Particles of Light, Part 2)
   Figures: series map, timeline, polariser bench, Poincaré sphere,
   guess-the-state game, quiz.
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



  var QP_PART = 2;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Crystals and reflection', color: AMBER },
      { name: 'Waves and mathematics', color: BLUE },
      { name: 'Photons and qubits', color: GREEN }
    ], [
      { year: '1669', icon: '💎', era: 0, sec: 3, title: 'Double refraction', text: 'Rasmus Bartholin finds that Iceland spar (calcite) makes everything seen through it appear double.' },
      { year: '1808', icon: '🏛️', era: 0, sec: 3, title: 'Malus names polarisation', text: 'Étienne-Louis Malus sees sunlight reflected from the Luxembourg Palace windows fade as he turns a calcite crystal, and names the effect polarisation.' },
      { year: '1809', icon: '📉', era: 0, sec: 4, title: 'Malus’s law', text: 'Malus publishes the cos² law for light passing an analyser.' },
      { year: '1815', icon: '🪞', era: 0, sec: 3, title: 'Brewster’s angle', text: 'David Brewster finds the angle, tan θ = n, at which reflected light is completely polarised.' },
      { year: '1821', icon: '〰️', era: 1, sec: 3, title: 'Transverse waves', text: 'Fresnel and Young conclude that light vibrates at right angles to its direction of travel, explaining polarisation.' },
      { year: '1852', icon: '🔢', era: 1, sec: 7, title: 'Stokes parameters', text: 'George Gabriel Stokes describes any polarisation, even partial, with four measurable numbers.' },
      { year: '1892', icon: '🌐', era: 1, sec: 7, title: 'Poincaré’s sphere', text: 'Henri Poincaré maps every polarisation onto the surface of a sphere.' },
      { year: '1929', icon: '🕶️', era: 1, sec: 3, title: 'Polarising sheet', text: 'Edwin Land invents a cheap plastic polarising sheet, later used in sunglasses, cameras and screens.' },
      { year: '1930', icon: '📘', era: 2, sec: 5, title: 'Dirac’s photon', text: 'Paul Dirac introduces quantum mechanics with a single photon meeting a polariser.' },
      { year: '1936', icon: '🌀', era: 2, sec: 11, title: 'Light’s spin', text: 'Richard Beth measures the tiny twist that circularly polarised light gives a quarter-wave plate.' },
      { year: '1941', icon: '🧮', era: 1, sec: 6, title: 'Jones vectors', text: 'R. Clark Jones describes polarisation and optical elements with two-component vectors and matrices.' },
      { year: '1982', icon: '🚫', era: 2, sec: 8, title: 'No cloning', text: 'Wootters and Zurek, and Dieks, prove that an unknown quantum state cannot be copied.' },
      { year: '1984', icon: '🔐', era: 2, sec: 8, title: 'BB84', text: 'Charles Bennett and Gilles Brassard propose quantum key distribution with polarised single photons.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Polariser bench
     ----------------------------------------------------------------------- */
  FIG['fig-qp-polarisers'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var unpol = true, mid = true, ang = [0, 45, 90], photons = false, sent = 0, cnt = [0, 0, 0], running = false, raf = null;
    choices(container, ['Unpolarised light in', 'Vertically polarised light in'], 0, function (i) { unpol = i === 0; resetCounts(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var mBtn = btn('Middle polariser: in', row);
    mBtn.classList.add('active');
    mBtn.addEventListener('click', function () { mid = !mid; mBtn.textContent = 'Middle polariser: ' + (mid ? 'in' : 'out'); mBtn.classList.toggle('active', mid); resetCounts(); });
    var mode = choices(container, ['Classical light', 'Single photons'], 0, function (i) { photons = i === 1; phRow.style.display = photons ? '' : 'none'; resetCounts(); });
    var ctr = div('fig-controls', container);
    var sl = [0, 1, 2].map(function (k) {
      return FIG.slider(ctr, { id: 'qp-pol-' + k, label: ['First', 'Middle', 'Last'][k] + ' polariser angle (° from horizontal)', min: 0, max: 180, step: 5, value: ang[k], onChange: function (v) { ang[k] = v; resetCounts(); } });
    });
    var phRow = div('', container); phRow.style.cssText = ROW_CSS; phRow.style.display = 'none';
    var bRun = btn('▶ Run', phRow);
    btn('+1 photon', phRow).addEventListener('click', function () { send(1); draw(); });
    btn('+100 photons', phRow).addEventListener('click', function () { send(100); draw(); });
    btn('Reset counts', phRow).addEventListener('click', function () { resetCounts(); });
    var row3 = div('', container); row3.style.cssText = ROW_CSS;
    btn('Preset: crossed', row3).addEventListener('click', function () { setAngles([0, 45, 90], false); });
    btn('Preset: crossed + 45° middle', row3).addEventListener('click', function () { setAngles([0, 45, 90], true); });
    btn('Preset: 0°, 30°, 60°', row3).addEventListener('click', function () { setAngles([0, 30, 60], true); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function setAngles(a, m) { ang = a.slice(); a.forEach(function (v, k) { sl[k].setValue(v); }); mid = m; mBtn.textContent = 'Middle polariser: ' + (mid ? 'in' : 'out'); mBtn.classList.toggle('active', mid); resetCounts(); }
    function stages() { return mid ? [0, 1, 2] : [0, 2]; }
    function intensities() {
      var I = 1, pol = unpol ? null : 90, res = [];
      stages().forEach(function (k) { I *= pol === null ? 0.5 : Math.pow(Math.cos((ang[k] - pol) * DEG), 2); pol = ang[k]; res[k] = I; });
      return res;
    }
    function send(n) {
      for (var i = 0; i < n; i++) {
        sent++;
        var pol = unpol ? Math.random() * 180 : 90, alive = true;
        stages().forEach(function (k) {
          if (!alive) return;
          if (Math.random() < Math.pow(Math.cos((ang[k] - pol) * DEG), 2)) { pol = ang[k]; cnt[k]++; } else alive = false;
        });
      }
    }
    function resetCounts() { sent = 0; cnt = [0, 0, 0]; draw(); }
    function arrow(svg, x, y, a, len, col) {
      var dx = Math.cos(a * DEG) * len, dy = -Math.sin(a * DEG) * len;
      el('line', { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, stroke: col, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
      [1, -1].forEach(function (s) {
        var tx = x + s * dx, ty = y + s * dy, bx = -s * Math.cos(a * DEG), by = s * Math.sin(a * DEG);
        el('path', { d: 'M' + tx + ' ' + ty + 'L' + (tx + bx * 6 - by * 4) + ' ' + (ty + by * 6 + bx * 4) + 'L' + (tx + bx * 6 + by * 4) + ' ' + (ty + by * 6 - bx * 4) + 'Z', fill: col }, svg);
      });
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 170, 'Light passing a row of polarisers'), W = A.W, svg = A.svg, fs = A.fs;
      var I = intensities(), st = stages(), y = 80, x0 = 34, x1 = W - 34, n = st.length;
      var px = st.map(function (k, j) { return x0 + 70 + (x1 - x0 - 140) * (n === 1 ? 0.5 : j / (n - 1)); });
      var lvl = [1].concat(st.map(function (k) { return I[k]; }));
      var segX = [x0 + 18].concat(px).concat([x1 - 18]);
      for (var j = 0; j < segX.length - 1; j++) el('line', { x1: segX[j], y1: y, x2: segX[j + 1], y2: y, stroke: RED, 'stroke-width': 6, opacity: 0.12 + 0.75 * lvl[j], 'stroke-linecap': 'round' }, svg);
      el('rect', { x: x0 - 22, y: y - 18, width: 40, height: 36, rx: 6, fill: c.raised, stroke: c.muted }, svg);
      txt(svg, x0 - 2, y + 4, 'light', { size: fs(9.5), fill: c.ink2 });
      /* input polarisation marker */
      var mx = (x0 + 18 + px[0]) / 2;
      if (unpol) { [0, 45, 90, 135].forEach(function (a) { arrow(svg, mx, y - 36, a, 11, c.muted); }); txt(svg, mx, y - 58, 'unpolarised', { size: fs(9), fill: c.muted }); }
      else { arrow(svg, mx, y - 36, 90, 14, c.ink2); txt(svg, mx, y - 58, 'vertical', { size: fs(9), fill: c.muted }); }
      st.forEach(function (k, j) {
        var x = px[j];
        el('circle', { cx: x, cy: y, r: 22, fill: c.surface, stroke: TEAL, 'stroke-width': 3 }, svg);
        var dx = Math.cos(ang[k] * DEG) * 20, dy = -Math.sin(ang[k] * DEG) * 20;
        el('line', { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, stroke: TEAL, 'stroke-width': 2, 'stroke-dasharray': '4 2' }, svg);
        txt(svg, x, y + 40, ang[k] + '°', { size: fs(10.5), weight: 600, fill: c.ink });
        var nx = j < n - 1 ? (x + px[j + 1]) / 2 : (x + x1 - 18) / 2;
        if (I[k] > 0.002) arrow(svg, nx, y - 36, ang[k], 4 + 12 * Math.sqrt(I[k]), c.ink2);
        txt(svg, nx, y + 58, photons ? (cnt[k] + ' photons') : (Math.round(I[k] * 1000) / 10 + '%'), { size: fs(10), fill: c.muted });
      });
      el('rect', { x: x1 - 18, y: y - 16, width: 30, height: 32, rx: 5, fill: I[st[n - 1]] > 0.002 ? AMBER : c.raised, opacity: 0.25 + 0.75 * Math.min(1, I[st[n - 1]] * 4), stroke: c.muted }, svg);
      txt(svg, x1 - 3, y + 30, 'detector', { size: fs(9), fill: c.muted });
      var last = I[st[n - 1]];
      var html = 'Light out: <strong>' + (Math.round(last * 1000) / 10) + '%</strong> of the light in' + (Math.abs(last - 0.125) < 0.001 ? ' (one eighth)' : '') + '.';
      if (photons) {
        html += ' Photons sent: <strong>' + sent + '</strong>; reaching the detector: <strong>' + cnt[st[n - 1]] + '</strong>' + (sent ? ' (' + (100 * cnt[st[n - 1]] / sent).toFixed(1) + '%, expected ' + (100 * last).toFixed(1) + '%)' : '') + '.';
        html += NOTE + 'Each photon passes a polariser entirely or not at all, at random, with probability cos²θ, and leaves polarised along that polariser’s axis. Only the averages follow Malus’s law.</span>';
      } else {
        html += NOTE + (mid ? 'Each stage transmits cos² of the angle between the light’s polarisation and the polariser, and leaves the light polarised along the polariser.' : 'With the middle polariser out, the light meets only the first and last; at 90° apart they are crossed and block everything.') + ' The small arrows show the polarisation after each polariser; their length shows the field amplitude.</span>';
      }
      out.innerHTML = html;
    }
    function loop() { if (!running) return; send(4); draw(); if (sent >= 5000) { running = false; bRun.textContent = '▶ Run'; return; } raf = requestAnimationFrame(loop); }
    bRun.addEventListener('click', function () { running = !running; bRun.textContent = running ? '❚❚ Pause' : '▶ Run'; if (running) loop(); else cancelAnimationFrame(raf); });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Poincaré sphere
     ----------------------------------------------------------------------- */
  FIG['fig-qp-sphere'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var psi = 0, chi = 0;
    var PRE = [['H', 0, 0], ['V', 90, 0], ['D', 45, 0], ['A', 135, 0], ['R', 0, 45], ['L', 0, -45]];
    var row = div('', container); row.style.cssText = ROW_CSS;
    var sP, sC;
    PRE.forEach(function (p) { btn('|' + p[0] + '⟩', row).addEventListener('click', function () { psi = p[1]; chi = p[2]; sP.setValue(psi); sC.setValue(chi); draw(); }); });
    var ctr = div('fig-controls', container);
    sP = FIG.slider(ctr, { id: 'qp-sp-psi', label: 'Orientation ψ (° from horizontal)', min: 0, max: 180, step: 1, value: psi, onChange: function (v) { psi = v; draw(); } });
    sC = FIG.slider(ctr, { id: 'qp-sp-chi', label: 'Ellipticity χ (0 linear, ±45° circular)', min: -45, max: 45, step: 1, value: chi, onChange: function (v) { chi = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    var AZ = 35 * DEG, EL = 18 * DEG;
    function proj(s1, s2, s3) { var x = s1 * Math.cos(AZ) - s2 * Math.sin(AZ), d = s1 * Math.sin(AZ) + s2 * Math.cos(AZ); return { x: -x, y: -(s3 * Math.cos(EL) - d * Math.sin(EL)), z: d * Math.cos(EL) + s3 * Math.sin(EL) }; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560;
      var A = newSVG(svgWrap, container, narrow ? 560 : 300, 'Poincaré sphere with the current polarisation, its field ellipse and measurement probabilities'), W = A.W, svg = A.svg, fs = A.fs;
      var r = 105, cx = narrow ? W / 2 : Math.min(W * 0.28, 170), cy = 150;
      var S1 = Math.cos(2 * chi * DEG) * Math.cos(2 * psi * DEG), S2 = Math.cos(2 * chi * DEG) * Math.sin(2 * psi * DEG), S3 = Math.sin(2 * chi * DEG);
      function P(s1, s2, s3) { var q = proj(s1, s2, s3); return [cx + r * q.x, cy + r * q.y, q.z]; }
      el('circle', { cx: cx, cy: cy, r: r, fill: c.raised, stroke: c.muted, 'stroke-width': 1.5, opacity: 0.9 }, svg);
      function curve(f, dash) { var pts = []; for (var t = 0; t <= 360; t += 4) { var p = f(t * DEG); pts.push([p[0], p[1]]); } line(svg, pts, c.faint, 1.2, dash ? { 'stroke-dasharray': '3 3' } : {}); }
      curve(function (t) { return P(Math.cos(t), Math.sin(t), 0); });
      curve(function (t) { return P(Math.cos(t), 0, Math.sin(t)); }, true);
      curve(function (t) { return P(0, Math.cos(t), Math.sin(t)); }, true);
      [[1, 0, 0, 'H'], [-1, 0, 0, 'V'], [0, 1, 0, 'D'], [0, -1, 0, 'A'], [0, 0, 1, 'R'], [0, 0, -1, 'L']].forEach(function (a) {
        var p = P(a[0], a[1], a[2]), q = P(a[0] * 1.18, a[1] * 1.18, a[2] * 1.18);
        el('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: c.faint, 'stroke-width': 1 }, svg);
        el('circle', { cx: p[0], cy: p[1], r: 3, fill: p[2] < 0 ? c.faint : c.muted }, svg);
        txt(svg, q[0], q[1] + 4, a[3], { size: fs(11), weight: 700, fill: p[2] < 0 ? c.faint : c.ink2 });
      });
      var s = P(S1, S2, S3);
      el('line', { x1: cx, y1: cy, x2: s[0], y2: s[1], stroke: PURPLE, 'stroke-width': 2.5 }, svg);
      el('circle', { cx: s[0], cy: s[1], r: 7, fill: PURPLE, stroke: '#fff', 'stroke-width': 2, opacity: s[2] < 0 ? 0.55 : 1 }, svg);
      txt(svg, cx, cy + r + 32, 'equator: linear · poles: circular', { size: fs(9.5), fill: c.muted });
      /* field ellipse */
      var ex = narrow ? W / 2 : cx + r + 30 + 70, ey = narrow ? 350 : 105, er = 52;
      el('line', { x1: ex - er - 8, y1: ey, x2: ex + er + 8, y2: ey, stroke: c.border }, svg);
      el('line', { x1: ex, y1: ey - er - 8, x2: ex, y2: ey + er + 8, stroke: c.border }, svg);
      var pts = [], a = Math.cos(chi * DEG), b = Math.sin(chi * DEG);
      for (var t = 0; t <= 360; t += 4) { var u = a * Math.cos(t * DEG), v = b * Math.sin(t * DEG); var X = u * Math.cos(psi * DEG) - v * Math.sin(psi * DEG), Y = u * Math.sin(psi * DEG) + v * Math.cos(psi * DEG); pts.push([ex + er * X, ey - er * Y]); }
      if (Math.abs(chi) < 0.5) { var X0 = Math.cos(psi * DEG), Y0 = Math.sin(psi * DEG); line(svg, [[ex - er * X0, ey + er * Y0], [ex + er * X0, ey - er * Y0]], PURPLE, 3); }
      else line(svg, pts, PURPLE, 3);
      txt(svg, ex, ey + er + 26, 'path of the electric field', { size: fs(9.5), fill: c.muted });
      if (Math.abs(chi) >= 0.5) txt(svg, ex, ey - er - 14, chi > 0 ? 'rotating: right-handed' : 'rotating: left-handed', { size: fs(9), fill: c.muted });
      /* probability bars */
      var bx = narrow ? 30 : ex + er + 40, bw = narrow ? W - 60 : W - bx - 16, by0 = narrow ? 450 : 50;
      if (bw > 60) {
        [['H', 'V', S1], ['D', 'A', S2], ['R', 'L', S3]].forEach(function (m, i) {
          var p = (1 + m[2]) / 2, yy = by0 + i * 46;
          txt(svg, bx, yy - 6, 'measure ' + m[0] + '/' + m[1], { anchor: 'start', size: fs(9.5), fill: c.muted });
          el('rect', { x: bx, y: yy, width: bw * p, height: 16, fill: BLUE, opacity: 0.75 }, svg);
          el('rect', { x: bx + bw * p, y: yy, width: bw * (1 - p), height: 16, fill: AMBER, opacity: 0.6 }, svg);
          if (p > 0.15) txt(svg, bx + 4, yy + 12, m[0] + ' ' + Math.round(p * 100) + '%', { anchor: 'start', size: fs(9.5), weight: 600, fill: '#fff' });
          if (p < 0.85) txt(svg, bx + bw - 4, yy + 12, m[1] + ' ' + Math.round((1 - p) * 100) + '%', { anchor: 'end', size: fs(9.5), weight: 600, fill: '#fff' });
        });
      }
      out.innerHTML = 'Stokes parameters: S₁ = <strong>' + S1.toFixed(2) + '</strong>, S₂ = <strong>' + S2.toFixed(2) + '</strong>, S₃ = <strong>' + S3.toFixed(2) + '</strong>. ' +
        'A single photon in this state gives H with probability (1 + S₁)/2 = ' + ((1 + S1) / 2).toFixed(2) + ', D with ' + ((1 + S2) / 2).toFixed(2) + ' and R with ' + ((1 + S3) / 2).toFixed(2) + '.' +
        NOTE + 'Opposite points on the sphere (H and V, D and A, R and L) are orthogonal and give certain results. A state on the equator is linear and always gives 50:50 in the R/L measurement. No point gives 50:50 in all three: only unpolarised light, at the centre, does that.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Guess the state
     ----------------------------------------------------------------------- */
  FIG['fig-qp-guess'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var STATES = { H: 0, V: 90, D: 45, A: 135 }, KEYS = ['H', 'V', 'D', 'A'];
    var hidden, basis = 0, log = [], tally, rounds = 0, wins = 0, revealed = false, lastMsg = '';
    function newState() { hidden = KEYS[Math.floor(Math.random() * 4)]; log = []; tally = { H: 0, V: 0, D: 0, A: 0 }; revealed = false; lastMsg = ''; }
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    r1.insertAdjacentHTML('beforeend', '<span style="font-family:var(--font-sans);font-size:0.85rem;color:var(--ink-muted);">Measure in basis:</span>');
    choices(r1, ['H / V', 'D / A'], 0, function (i) { basis = i; });
    var r2 = div('', container); r2.style.cssText = ROW_CSS;
    btn('Send 1 photon', r2).addEventListener('click', function () { measure(1); draw(); });
    btn('Send 100 photons', r2).addEventListener('click', function () { measure(100); draw(); });
    var r3 = div('', container); r3.style.cssText = ROW_CSS;
    r3.insertAdjacentHTML('beforeend', '<span style="font-family:var(--font-sans);font-size:0.85rem;color:var(--ink-muted);">Your guess:</span>');
    KEYS.forEach(function (k) { btn('|' + k + '⟩', r3).addEventListener('click', function () { guess(k); }); });
    btn('New hidden source', r3).addEventListener('click', function () { newState(); draw(); });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function measure(n) {
      if (revealed) { newState(); }
      var b0 = basis === 0 ? 'H' : 'D', b1 = basis === 0 ? 'V' : 'A';
      for (var i = 0; i < n; i++) {
        var p = Math.pow(Math.cos((STATES[hidden] - STATES[b0]) * DEG), 2), r = Math.random() < p ? b0 : b1;
        tally[r]++; log.push([basis, r]);
      }
      if (log.length > 400) log = log.slice(-400);
    }
    function guess(k) {
      if (revealed) return;
      if (!log.length) { lastMsg = 'Send at least one photon first.'; draw(); return; }
      rounds++; revealed = true;
      var ok = k === hidden; if (ok) wins++;
      lastMsg = (ok ? '<strong style="color:var(--callout-tip);">Correct!</strong>' : '<strong style="color:#dc2626;">Not this time.</strong>') + ' The source was emitting |' + hidden + '⟩. You used ' + log.length + ' photon' + (log.length === 1 ? '' : 's') + '.';
      draw();
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 120, 'Measurement results for the hidden photon source'), W = A.W, svg = A.svg, fs = A.fs;
      var groups = [['H', 'V', 'H/V basis'], ['D', 'A', 'D/A basis']], gw = (W - 40) / 2;
      groups.forEach(function (g, gi) {
        var x0 = 20 + gi * gw, tot = tally[g[0]] + tally[g[1]];
        txt(svg, x0 + gw / 2 - 10, 16, g[2] + ': ' + tot + ' photon' + (tot === 1 ? '' : 's'), { size: fs(10), weight: 600, fill: c.ink2 });
        [g[0], g[1]].forEach(function (k, j) {
          var frac = tot ? tally[k] / tot : 0, bx = x0 + j * (gw / 2 - 10), bh = 70 * frac;
          el('rect', { x: bx + 10, y: 98 - bh, width: gw / 2 - 30, height: Math.max(bh, 1), fill: j ? AMBER : BLUE, opacity: 0.75 }, svg);
          txt(svg, bx + 10 + (gw / 2 - 30) / 2, 112, k + ': ' + tally[k], { size: fs(9.5), fill: c.muted });
        });
      });
      var recent = log.slice(-12).map(function (e) { return e[1]; }).join(' ');
      out.innerHTML = (lastMsg ? lastMsg + '<br>' : '') + (log.length ? 'Last results: <strong style="letter-spacing:0.05em;">' + recent + '</strong>' : 'A hidden source is ready. Choose a basis and send a photon.') +
        ' · Score: <strong>' + wins + ' / ' + rounds + '</strong>' +
        NOTE + 'If the source emits D and you measure in H/V, you get H or V at random: one photon tells you almost nothing. With 100 photons in each basis, the basis that gives a certain result reveals the state. An eavesdropper on a quantum channel gets only one copy, and the no-cloning theorem stops them making more.</span>';
    }
    newState();
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Polarisation describes…', options: ['the colour of light', 'the direction in which light’s electric field oscillates', 'the speed of light in glass', 'the brightness of light'], answer: 1, explanation: 'Light is a transverse wave; polarisation is the direction of its electric field.' },
      { question: 'Vertically polarised light meets a polariser at 60° from vertical. What fraction passes?', options: ['0.75', '0.5', '0.25', '0'], answer: 2, explanation: 'cos² 60° = 0.25 (Malus’s law).' },
      { question: 'Unpolarised light passes polarisers at 0°, 45° and 90°. What fraction emerges?', options: ['0', '1/8', '1/4', '1/2'], answer: 1, explanation: '½ × ½ × ½ = 1/8. Removing the middle polariser gives zero.' },
      { question: 'A diagonally polarised photon meets a horizontal polariser. What happens?', options: ['Half of the photon passes', 'It passes with probability 1/2, and if it passes it is now horizontal', 'It always passes', 'It is always absorbed'], answer: 1, explanation: 'Photons pass entirely or not at all, at random; the polariser resets the polarisation.' },
      { question: 'A half-wave plate with its axis at 22.5° to horizontal turns horizontal polarisation into…', options: ['vertical', 'diagonal (45°)', 'circular', 'unpolarised'], answer: 1, explanation: 'It rotates linear polarisation by twice the angle: 2 × 22.5° = 45°.' },
      { question: 'What does a quarter-wave plate at 45° do to linearly polarised light?', options: ['Blocks it', 'Turns it into circularly polarised light', 'Doubles its frequency', 'Nothing'], answer: 1, explanation: 'A quarter-wave delay between the two components gives circular polarisation.' },
      { question: 'On the Poincaré sphere, where are the circular polarisations?', options: ['On the equator', 'At the poles', 'At the centre', 'Nowhere'], answer: 1, explanation: 'Linear states lie on the equator; R and L are the poles; unpolarised light is the centre.' },
      { question: 'Which pair of states can be perfectly distinguished by one measurement?', options: ['H and D', 'H and V', 'D and R', 'H and R'], answer: 1, explanation: 'Orthogonal states, opposite on the sphere, can be told apart with certainty.' },
      { question: 'What does the no-cloning theorem say?', options: ['Photons cannot be split', 'No device can make a perfect copy of an unknown quantum state', 'Lasers cannot copy each other', 'Polarisers cannot be identical'], answer: 1, explanation: 'Proved in 1982 by Wootters and Zurek, and by Dieks. It is the root of quantum cryptography’s security.' },
      { question: 'Why do fibre-optic quantum links often use time-bin qubits instead of polarisation?', options: ['Fibres absorb polarised light', 'Stress and bends make fibres birefringent, scrambling polarisation', 'Polarisation cannot carry a qubit', 'Time bins are cheaper to detect'], answer: 1, explanation: 'Polarisation drifts in fibre; it is robust in free space, which is why satellites use it.' }
    ]);
  };
})();
