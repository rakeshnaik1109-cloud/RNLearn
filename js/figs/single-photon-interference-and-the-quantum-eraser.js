/* ==========================================================================
   RNLearn — Single-Photon Interference (Particles of Light, Part 3)
   Figures: series map, timeline, Mach–Zehnder interferometer, which-path
   and quantum eraser, delayed choice, quiz.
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



  var QP_PART = 3;
  var DEG = Math.PI / 180;
  var DET = '#e0a96d', DET_ON = '#f59e0b';

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Waves and interferometers', color: BLUE },
      { name: 'Complementarity and thought experiments', color: AMBER },
      { name: 'Single-photon experiments', color: GREEN }
    ], [
      { year: '1803', icon: '〰️', era: 0, sec: 3, title: 'Young’s interference', text: 'Thomas Young explains bright and dark bands of light as waves adding and cancelling (lectures of 1801–1803).' },
      { year: '1891', icon: '🔭', era: 0, sec: 3, title: 'The Mach–Zehnder interferometer', text: 'Ludwig Zehnder (1891) and Ludwig Mach (1892) describe a two-arm interferometer for measuring changes in the density of air.' },
      { year: '1909', icon: '🕯️', era: 2, sec: 1, title: 'Feeble light', text: 'G. I. Taylor photographs fringes with light as dim as a candle a mile away; the longest exposure takes about three months.' },
      { year: '1927', icon: '☯️', era: 1, sec: 7, title: 'Complementarity', text: 'Niels Bohr introduces complementarity at Como; at the Solvay conference he answers Einstein’s recoiling-slit challenge.' },
      { year: '1930', icon: '📘', era: 1, sec: 1, title: '“Each photon interferes only with itself”', text: 'Paul Dirac’s textbook states the rule for single-photon interference.' },
      { year: '1978', icon: '⏳', era: 1, sec: 9, title: 'Delayed choice', text: 'John Archibald Wheeler asks what happens if the second beam splitter is inserted or removed after the photon has passed the first.' },
      { year: '1982', icon: '🧽', era: 1, sec: 8, title: 'The quantum eraser', text: 'Marlan Scully and Kai Drühl propose erasing which-path information to restore interference.' },
      { year: '1986', icon: '💡', era: 2, sec: 4, title: 'One photon, two paths', text: 'Grangier, Roger and Aspect show that single photons, which never split at a beam splitter, interfere in a Mach–Zehnder interferometer.' },
      { year: '1993', icon: '💣', era: 1, sec: 5, title: 'The bomb tester', text: 'Avshalom Elitzur and Lev Vaidman propose interaction-free measurement; Kwiat and colleagues demonstrate it in 1995.' },
      { year: '1996', icon: '⚖️', era: 1, sec: 6, title: 'D² + V² ≤ 1', text: 'Berthold-Georg Englert proves the trade-off between which-path information and fringe visibility (following Greenberger and Yasin, 1988).' },
      { year: '1998', icon: '⚛️', era: 2, sec: 7, title: 'Information, not kicks', text: 'Dürr, Nonn and Rempe show in an atom interferometer that which-path information destroys fringes without significant momentum kicks.' },
      { year: '2000', icon: '👯', era: 2, sec: 8, title: 'Delayed-choice eraser', text: 'Kim, Yu, Kulik, Shih and Scully erase or reveal the path using the twin of each photon, nanoseconds after it was detected.' },
      { year: '2007', icon: '🎲', era: 2, sec: 9, title: 'Wheeler’s experiment done', text: 'Jacques, Roch, Aspect and colleagues switch the second beam splitter at random after the photon has entered a 48-metre interferometer.' },
      { year: '2017', icon: '🛰️', era: 2, sec: 9, title: 'Delayed choice in space', text: 'Vedovato and colleagues repeat the test with photons reflected from satellites thousands of kilometres away.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Shared: draw a Mach–Zehnder interferometer
     BS1 at bottom left, M1 top left, M2 bottom right, BS2 top right.
     D1 to the right of BS2, D2 above it.
     o: { X, Y, s, I: {inp, up1, up2, upH, lo1, lo2, d1, d2}, paths, blocked,
          bs2: true | false | 'unknown', phiLabel, plate, analyser, flash1, flash2,
          lab1, lab2, dots: [[x, y, r], ...] }
     ----------------------------------------------------------------------- */
  function drawMZ(svg, c, fs, o) {
    var X = o.X, Y = o.Y, s = o.s, I = o.I || {};
    var segs = {
      inp: [X - 46, Y + s, X, Y + s],
      up1: [X, Y + s, X, Y + s / 2],
      up2: [X, Y + s / 2, X, Y],
      upH: [X, Y, X + s, Y],
      lo1: [X, Y + s, X + s, Y + s],
      lo2: [X + s, Y + s, X + s, Y],
      d1: [X + s, Y, X + s + 27, Y],
      d2: [X + s, Y, X + s, Y - 25]
    };
    Object.keys(segs).forEach(function (k) {
      var p = segs[k], v = I[k] === undefined ? 0 : I[k];
      el('line', { x1: p[0], y1: p[1], x2: p[2], y2: p[3], stroke: c.border, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
      if (o.paths) {
        if (v > 1e-6) el('line', { x1: p[0], y1: p[1], x2: p[2], y2: p[3], stroke: RED, 'stroke-width': 2, opacity: 0.28 }, svg);
      } else if (v > 1e-4) {
        el('line', { x1: p[0], y1: p[1], x2: p[2], y2: p[3], stroke: RED, 'stroke-width': 1.5 + 6 * v, opacity: 0.25 + 0.65 * Math.min(1, v * 1.6), 'stroke-linecap': 'butt' }, svg);
      }
    });
    function optic(x, y, kind) {
      if (kind === 'bs') el('line', { x1: x - 12, y1: y + 12, x2: x + 12, y2: y - 12, stroke: TEAL, 'stroke-width': 6, opacity: 0.55 }, svg);
      else if (kind === 'bsq') el('line', { x1: x - 12, y1: y + 12, x2: x + 12, y2: y - 12, stroke: TEAL, 'stroke-width': 3, opacity: 0.6, 'stroke-dasharray': '3 3' }, svg);
      else el('line', { x1: x - 12, y1: y + 12, x2: x + 12, y2: y - 12, stroke: c.ink2, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    }
    optic(X, Y + s, 'bs');
    optic(X, Y, 'm');
    optic(X + s, Y + s, 'm');
    if (o.bs2 === true) optic(X + s, Y, 'bs');
    else if (o.bs2 === 'unknown') { optic(X + s, Y, 'bsq'); txt(svg, X + s - 18, Y - 8, '?', { size: fs(12), weight: 700, fill: TEAL }); }
    txt(svg, X - 4, Y + s + 26, 'BS1', { size: fs(9.5), fill: c.muted });
    txt(svg, X + s - 22, Y + 22, o.bs2 === false ? '(no BS2)' : 'BS2', { size: fs(9.5), fill: c.muted });
    txt(svg, X - 34, Y + s - 8, o.inLabel || 'in', { size: fs(9.5), fill: c.muted });
    if (o.phiLabel) {
      var px = X + s * 0.5;
      el('rect', { x: px - 7, y: Y - 13, width: 14, height: 26, rx: 2, fill: PURPLE, 'fill-opacity': 0.2, stroke: PURPLE }, svg);
      txt(svg, px, Y - 18, o.phiLabel, { size: fs(10), weight: 600, fill: PURPLE });
    }
    if (o.blocked) {
      el('rect', { x: X - 13, y: Y + s / 2 - 5, width: 26, height: 10, rx: 2, fill: c.ink }, svg);
      txt(svg, X + 18, Y + s / 2 + 4, 'block', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
    }
    if (o.plate) {
      var qx = X + s * 0.5;
      el('rect', { x: qx - 6, y: Y + s - 13, width: 12, height: 26, rx: 2, fill: GREEN, 'fill-opacity': 0.25, stroke: GREEN }, svg);
      txt(svg, qx, Y + s + 27, o.plate, { size: fs(9.5), weight: 600, fill: GREEN });
    }
    if (o.analyser) {
      var ax = X + s + 16;
      el('rect', { x: ax - 4, y: Y - 11, width: 8, height: 22, fill: AMBER, 'fill-opacity': 0.35, stroke: AMBER }, svg);
      txt(svg, ax, Y + 24, o.analyser, { size: fs(9), weight: 600, fill: AMBER });
    }
    el('rect', { x: X + s + 27, y: Y - 12, width: 30, height: 24, rx: 5, fill: o.flash1 ? DET_ON : DET, stroke: o.flash1 ? '#b45309' : 'none', 'stroke-width': 2 }, svg);
    txt(svg, X + s + 42, Y + 4, 'D1', { size: fs(9.5), weight: 700, fill: '#3b2a12' });
    el('rect', { x: X + s - 15, y: Y - 49, width: 30, height: 24, rx: 5, fill: o.flash2 ? DET_ON : DET, stroke: o.flash2 ? '#b45309' : 'none', 'stroke-width': 2 }, svg);
    txt(svg, X + s, Y - 33, 'D2', { size: fs(9.5), weight: 700, fill: '#3b2a12' });
    if (o.lab1) txt(svg, X + s + 42, Y + 28, o.lab1, { size: fs(9.5), weight: 600, fill: c.ink });
    if (o.lab2) txt(svg, X + s + 20, Y - 33, o.lab2, { anchor: 'start', size: fs(9.5), weight: 600, fill: c.ink });
    (o.dots || []).forEach(function (d) {
      el('circle', { cx: d[0], cy: d[1], r: d[2] || 5, fill: RED, opacity: d[3] === undefined ? 0.9 : d[3] }, svg);
    });
  }

  /* -----------------------------------------------------------------------
     Figure 3. Mach–Zehnder interferometer
     ----------------------------------------------------------------------- */
  FIG['fig-qp-mz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var phi = 0, blocked = false, bs2 = true, photons = false, n1 = 0, n2 = 0, nA = 0, sent = 0, running = false, timer = null, flash = 0, flashT = null;
    choices(container, ['Classical light', 'Single photons'], 0, function (i) { photons = i === 1; phRow.style.display = photons ? '' : 'none'; reset(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bBlock = btn('Upper arm: open', row), bBS = btn('Second beam splitter: in', row);
    bBS.classList.add('active');
    bBlock.addEventListener('click', function () { blocked = !blocked; bBlock.textContent = 'Upper arm: ' + (blocked ? 'blocked' : 'open'); bBlock.classList.toggle('active', blocked); reset(); });
    bBS.addEventListener('click', function () { bs2 = !bs2; bBS.textContent = 'Second beam splitter: ' + (bs2 ? 'in' : 'out'); bBS.classList.toggle('active', bs2); reset(); });
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'qp-mz-phi', label: 'Phase φ in the upper arm (°)', min: 0, max: 360, step: 5, value: 0, onChange: function (v) { phi = v; reset(); } });
    var phRow = div('', container); phRow.style.cssText = ROW_CSS; phRow.style.display = 'none';
    var bRun = btn('▶ Run', phRow);
    bRun.addEventListener('click', function () { running ? stop() : start(); });
    btn('+1 photon', phRow).addEventListener('click', function () { send(1); draw(); });
    btn('+100 photons', phRow).addEventListener('click', function () { send(100); draw(); });
    btn('Reset counts', phRow).addEventListener('click', function () { reset(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function probs(p) {
      var c1 = Math.pow(Math.cos(p * DEG / 2), 2);
      if (bs2 && !blocked) return [c1, 1 - c1, 0];
      if (bs2 && blocked) return [0.25, 0.25, 0.5];
      if (!bs2 && !blocked) return [0.5, 0.5, 0];
      return [0, 0.5, 0.5];
    }
    function send(n) {
      var P = probs(phi), last = 0;
      for (var i = 0; i < n; i++) {
        sent++;
        var r = Math.random();
        if (r < P[0]) { n1++; last = 1; } else if (r < P[0] + P[1]) { n2++; last = 2; } else { nA++; last = 0; }
      }
      flash = last;
      clearTimeout(flashT); flashT = setTimeout(function () { flash = 0; draw(); }, 160);
    }
    function start() { running = true; bRun.textContent = '❚❚ Pause'; timer = setInterval(function () { send(1); draw(); if (sent >= 2000) stop(); }, 70); }
    function stop() { running = false; bRun.textContent = '▶ Run'; clearInterval(timer); }
    function reset() { stop(); n1 = n2 = nA = sent = 0; flash = 0; draw(); }

    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 620;
      var sDia = wide ? Math.min(200, Math.round(wrapW * 0.5) - 140) : Math.min(190, Math.round(wrapW) - 130);
      var Hd = sDia + 86, H = wide ? Math.max(300, Hd) : Hd + 215;
      var A = newSVG(svgWrap, container, H, 'Mach–Zehnder interferometer and output probabilities'), W = A.W, svg = A.svg, fs = A.fs;
      var P = probs(phi), X = wide ? 70 : Math.max(58, Math.round((W - sDia) / 2) - 6), Y = 58;
      var up = 0.5, upAfter = blocked ? 0 : 0.5;
      var I = { inp: 1, up1: up, up2: upAfter, upH: upAfter, lo1: 0.5, lo2: 0.5, d1: P[0], d2: P[1] };
      var pct = function (k, n) { return photons ? String(n) : Math.round(P[k] * 100) + '%'; };
      drawMZ(svg, c, fs, { X: X, Y: Y, s: sDia, I: I, paths: photons, blocked: blocked, bs2: bs2, phiLabel: 'φ', flash1: photons && flash === 1, flash2: photons && flash === 2, lab1: pct(0, n1), lab2: pct(1, n2) });
      // graph
      var L, R, T, B;
      if (wide) { L = Math.round(W * 0.55) + 30; R = W - 14; T = 22; B = H - 46; }
      else { L = 46; R = W - 14; T = Hd + 14; B = H - 46; }
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: 360, y0: 0, y1: 1, xt: ticks(0, 360, 90, function (v) { return v + '°'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'phase φ' });
      txt(svg, L - 30, (T + B) / 2, 'probability', { size: fs(10), fill: c.ink2, rotate: -90 });
      var p1 = [], p2 = [];
      for (var a = 0; a <= 360; a += 4) { var q = probs(a); p1.push([F.X(a), F.Y(q[0])]); p2.push([F.X(a), F.Y(q[1])]); }
      line(svg, p1, BLUE, 2.5); line(svg, p2, AMBER, 2.5);
      el('line', { x1: F.X(phi), y1: T, x2: F.X(phi), y2: B, stroke: PURPLE, 'stroke-width': 1.5 }, svg);
      txt(svg, L + 6, T + 12, 'D1', { anchor: 'start', size: fs(10), weight: 700, fill: BLUE });
      txt(svg, L + 30, T + 12, 'D2', { anchor: 'start', size: fs(10), weight: 700, fill: AMBER });
      if (photons && sent) {
        el('circle', { cx: F.X(phi), cy: F.Y(n1 / sent), r: 5.5, fill: BLUE, stroke: c.surface, 'stroke-width': 1.5 }, svg);
        el('circle', { cx: F.X(phi), cy: F.Y(n2 / sent), r: 5.5, fill: AMBER, stroke: c.surface, 'stroke-width': 1.5 }, svg);
      }
      var head, why;
      if (photons) {
        head = sent ? 'Sent <strong>' + sent + '</strong> photon' + (sent === 1 ? '' : 's') + ': D1 <strong>' + n1 + '</strong> (' + sig(100 * n1 / sent, 3) + '%), D2 <strong>' + n2 + '</strong> (' + sig(100 * n2 / sent, 3) + '%)' + (nA ? ', absorbed by the block <strong>' + nA + '</strong>' : '') + '. Expected: D1 ' + sig(100 * P[0], 3) + '%, D2 ' + sig(100 * P[1], 3) + '%.' : 'Send photons one at a time. Each gives a single click.';
      } else {
        head = 'Light out: D1 <strong>' + sig(100 * P[0], 3) + '%</strong>, D2 <strong>' + sig(100 * P[1], 3) + '%</strong>' + (P[2] ? ', absorbed by the block ' + sig(100 * P[2], 3) + '%' : '') + '.';
      }
      if (!bs2) why = 'Without the second beam splitter each detector looks at one arm only: D1 sees the upper arm and D2 the lower. Each photon is found in one arm, at random, and the phase makes no difference.';
      else if (blocked) why = 'With the upper arm blocked, half the photons are absorbed and the rest split 50:50 whatever the phase: no interference. At φ = 0, D2 was perfectly dark with both arms open, so a click at D2 now shows that the block is there, although that photon never touched it (section 5).';
      else why = 'Each photon reaches D1 with probability cos²(φ/2). At φ = 0 every photon goes to D1 and D2 stays dark, even though the photons arrive one at a time: the amplitudes for the two arms add at D1 and cancel at D2.';
      out.innerHTML = head + NOTE + why + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Which path and the quantum eraser
     ----------------------------------------------------------------------- */
  FIG['fig-qp-eraser'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var theta = 0, mode = 0, NB = 24, bins = [], phiSeen = 0;
    function clear() { bins = []; for (var k = 0; k < NB; k++) bins.push([0, 0, 0]); phiSeen = 0; }
    clear();
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-er-theta', label: 'Which-path marker: polarisation turned by θ in the lower arm (°)', min: 0, max: 90, step: 5, value: 0, onChange: function (v) { theta = v; clear(); draw(); } });
    choices(container, ['No analyser', 'Analyse H/V (read the path)', 'Analyse D/A (erase the path)'], 0, function (i) { mode = i; clear(); draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Send 2000 photons at random phases', row).addEventListener('click', function () { send(2000); draw(); });
    btn('Clear', row).addEventListener('click', function () { clear(); draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function alpha() { return mode === 2 ? 45 : 0; }
    // probabilities at D1: [channel a, channel b] (a = H or D, b = V or A)
    function chan(p) {
      var t = theta * DEG, al = alpha() * DEG, cp = Math.cos(p * DEG);
      var a = 0.25 * (Math.pow(Math.cos(al), 2) + Math.pow(Math.cos(t - al), 2) + 2 * Math.cos(al) * Math.cos(t - al) * cp);
      var b = 0.25 * (Math.pow(Math.sin(al), 2) + Math.pow(Math.sin(t - al), 2) - 2 * Math.sin(al) * Math.sin(t - al) * cp);
      return [a, b];
    }
    function send(n) {
      for (var i = 0; i < n; i++) {
        var p = Math.random() * 360, k = Math.min(NB - 1, Math.floor(p / 360 * NB)), q = chan((k + 0.5) * 360 / NB), r = Math.random();
        bins[k][2]++;
        if (r < q[0]) bins[k][0]++; else if (r < q[0] + q[1]) bins[k][1]++;
      }
      phiSeen += n;
    }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var s = wide ? 130 : Math.min(150, Math.round(wrapW) - 140), Hd = s + 90, H = wide ? Math.max(270, Hd + 20) : Hd + 230;
      var A = newSVG(svgWrap, container, H, 'Which-path marker and quantum eraser: probability at D1 against phase'), W = A.W, svg = A.svg, fs = A.fs;
      var X = wide ? 62 : Math.max(58, Math.round((W - s) / 2) - 6), Y = wide ? Math.round((H - s) / 2) + 10 : 58;
      drawMZ(svg, c, fs, { X: X, Y: Y, s: s, I: { inp: 1, up1: 0.5, up2: 0.5, upH: 0.5, lo1: 0.5, lo2: 0.5, d1: 0.5, d2: 0.5 }, paths: true, bs2: true, inLabel: 'H in', phiLabel: 'φ', plate: 'θ = ' + theta + '°', analyser: mode === 1 ? 'H/V' : mode === 2 ? 'D/A' : null });
      var L, R, T, B;
      if (wide) { L = X + s + 120; R = W - 14; T = 20; B = H - 46; }
      else { L = 46; R = W - 14; T = Hd + 16; B = H - 46; }
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: 360, y0: 0, y1: 1, xt: ticks(0, 360, 90, function (v) { return v + '°'; }), yt: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']], xl: 'phase φ' });
      txt(svg, L - 30, (T + B) / 2, 'P(click at D1)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var tot = [], ca = [], cb = [];
      for (var a = 0; a <= 360; a += 4) { var q = chan(a); tot.push([F.X(a), F.Y(q[0] + q[1])]); ca.push([F.X(a), F.Y(q[0])]); cb.push([F.X(a), F.Y(q[1])]); }
      line(svg, tot, c.muted, 2.5, mode ? { 'stroke-dasharray': '6 4' } : {});
      var nameA = mode === 2 ? 'D' : 'H', nameB = mode === 2 ? 'A' : 'V';
      if (mode) { line(svg, ca, BLUE, 2.5); line(svg, cb, AMBER, 2.5); }
      var lx = L + 6;
      txt(svg, lx, T + 12, mode ? 'all D1 clicks' : 'D1', { anchor: 'start', size: fs(9.5), weight: 600, fill: c.muted });
      if (mode) {
        txt(svg, lx + (mode ? 78 : 0), T + 12, nameA + ' channel', { anchor: 'start', size: fs(9.5), weight: 700, fill: BLUE });
        txt(svg, lx + 148, T + 12, nameB + ' channel', { anchor: 'start', size: fs(9.5), weight: 700, fill: AMBER });
      }
      if (phiSeen) {
        bins.forEach(function (b, k) {
          if (!b[2]) return;
          var x = F.X((k + 0.5) * 360 / NB);
          if (mode) {
            el('circle', { cx: x, cy: F.Y(b[0] / b[2]), r: 3.5, fill: BLUE, stroke: c.surface }, svg);
            el('circle', { cx: x, cy: F.Y(b[1] / b[2]), r: 3.5, fill: AMBER, stroke: c.surface }, svg);
          }
          el('circle', { cx: x, cy: F.Y((b[0] + b[1]) / b[2]), r: 3, fill: c.muted, stroke: c.surface }, svg);
        });
      }
      var V = Math.abs(Math.cos(theta * DEG)), D = Math.abs(Math.sin(theta * DEG));
      var msg = 'Visibility <strong>V = ' + V.toFixed(2) + '</strong>, distinguishability <strong>D = ' + D.toFixed(2) + '</strong>, V² + D² = ' + (V * V + D * D).toFixed(2) + '.' + (phiSeen ? ' Photons sent: ' + phiSeen + ' (dots: measured fraction in each phase bin).' : '');
      var why;
      if (mode === 0) why = theta === 0 ? 'Identical marks: the arms cannot be told apart and the fringes have full contrast.' : theta === 90 ? 'The arms now carry H and V, so the path could be read from the polarisation. The fringes vanish, even though nobody looks.' : 'Partial path information gives partially washed-out fringes.';
      else if (mode === 1) why = 'An H/V analyser reads the marker. The H channel contains the upper arm plus the H part of the lower arm, the V channel only the lower arm. At θ = 90° each channel holds one arm: the path is known, and neither channel shows fringes.';
      else why = theta === 0 ? 'With no marker the analyser simply splits the fringes in two.' : 'A D/A analyser mixes H and V, so a photon in either channel could have come from either arm. Each channel shows fringes again (blue) or anti-fringes (amber), and the two add up to the grey total. The eraser sorts photons; it does not change the D1 counts.';
      out.innerHTML = msg + NOTE + why + ' (Only D1 is shown; D2 behaves in the same way, with fringes shifted by half a period.)</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Wheeler's delayed choice
     ----------------------------------------------------------------------- */
  FIG['fig-qp-delayed'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var phi = 0, late = true, anim = null, prog = -1, cur = null;
    var tally = {}; // key: bs2 + timing -> [n, d1, d2]
    function key(b, l) { return (b ? 'in' : 'out') + (l ? 'L' : 'E'); }
    function clear() { tally = { inE: [0, 0, 0], inL: [0, 0, 0], outE: [0, 0, 0], outL: [0, 0, 0] }; }
    clear();
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-dc-phi', label: 'Phase φ in the upper arm (°)', min: 0, max: 360, step: 15, value: 0, onChange: function (v) { phi = v; clear(); draw(); } });
    choices(container, ['Choose late (after the photon passes BS1)', 'Choose early (before it enters)'], 0, function (i) { late = i === 0; draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Send one photon (slow)', row).addEventListener('click', function () { one(); });
    btn('+400 photons', row).addEventListener('click', function () { for (var i = 0; i < 400; i++) { var p = photon(); record(p); } draw(); });
    btn('Clear table', row).addEventListener('click', function () { clear(); draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function photon() {
      var b = Math.random() < 0.5, d1;
      if (b) d1 = Math.random() < Math.pow(Math.cos(phi * DEG / 2), 2);
      else d1 = Math.random() < 0.5; // D1 sees the upper arm only
      return { bs2: b, late: late, d1: d1 };
    }
    function record(p) { var t = tally[key(p.bs2, p.late)]; t[0]++; if (p.d1) t[1]++; else t[2]++; }
    function one() {
      if (anim) return;
      cur = photon(); prog = 0;
      var t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        prog = Math.min(1.15, (ts - t0) / 2200);
        draw();
        if (prog < 1.15) anim = requestAnimationFrame(step);
        else { anim = null; record(cur); prog = -1; cur = null; draw(); }
      }
      anim = requestAnimationFrame(step);
    }
    var T_BS1 = 0.18, T_CH = 0.5, T_BS2 = 0.9;
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700;
      var s = Math.min(170, Math.round(wrapW) - 140), narrow = wrapW < 520, H = s + 86 + 84;
      var A = newSVG(svgWrap, container, H, 'Delayed-choice Mach–Zehnder experiment'), W = A.W, svg = A.svg, fs = A.fs;
      var X = Math.max(58, Math.round((W - s) / 2) - 6), Y = 58;
      var decided = cur && (!cur.late || prog >= T_CH), bs2 = cur ? (decided ? cur.bs2 : 'unknown') : 'unknown', dots = [];
      if (cur && prog >= 0 && prog < T_BS2) {
        if (prog < T_BS1) { var u = prog / T_BS1; dots.push([X - 46 + 46 * u, Y + s, 6, 0.9]); }
        else {
          var v = (prog - T_BS1) / (T_BS2 - T_BS1) * 2 * s;
          // upper: BS1 -> M1 -> BS2; lower: BS1 -> M2 -> BS2
          var ux = v < s ? X : X + (v - s), uy = v < s ? Y + s - v : Y;
          var lx = v < s ? X + v : X + s, ly = v < s ? Y + s : Y + s - (v - s);
          dots.push([ux, uy, 5, 0.45], [lx, ly, 5, 0.45]);
        }
      }
      var f1 = cur && prog >= T_BS2 && cur.d1, f2 = cur && prog >= T_BS2 && !cur.d1;
      drawMZ(svg, c, fs, { X: X, Y: Y, s: s, I: { inp: 1, up1: 0.5, up2: 0.5, upH: 0.5, lo1: 0.5, lo2: 0.5, d1: 0.5, d2: 0.5 }, paths: true, bs2: bs2, phiLabel: 'φ', flash1: f1, flash2: f2, dots: dots });
      // time strip
      var sy = Y + s + 68, sL = 30, sR = W - 30;
      el('line', { x1: sL, y1: sy, x2: sR, y2: sy, stroke: c.border, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      var marks = narrow ? [[0.02, ''], [T_BS1, 'BS1'], [T_BS2, 'BS2']] : [[0.02, 'enters'], [T_BS1, 'passes BS1'], [T_BS2, 'reaches BS2']];
      var chT = late ? T_CH : 0.0;
      marks.forEach(function (m, i) {
        var x = sL + (sR - sL) * m[0];
        el('line', { x1: x, y1: sy - 6, x2: x, y2: sy + 6, stroke: c.muted, 'stroke-width': 1.5 }, svg);
        txt(svg, x, sy + 19, m[1], { size: fs(9), fill: c.muted, anchor: i === 0 ? 'start' : 'middle' });
      });
      var cx = sL + (sR - sL) * (late ? T_CH : 0.02);
      el('path', { d: 'M' + cx + ' ' + (sy - 7) + ' l-6 -10 h12 z', fill: GREEN }, svg);
      txt(svg, cx, sy - 21, late ? '🎲 choice' : '🎲 choice (early)', { size: fs(9), weight: 600, fill: GREEN, anchor: late ? 'middle' : 'start' });
      if (cur && prog >= 0) el('circle', { cx: sL + (sR - sL) * Math.min(1, prog), cy: sy, r: 6, fill: RED }, svg);
      // table
      var rows = [['in', 'early', 'inE'], ['in', 'late', 'inL'], ['out', 'early', 'outE'], ['out', 'late', 'outL']];
      var p1 = Math.pow(Math.cos(phi * DEG / 2), 2);
      var th = 'padding:0.25rem 0.35rem;text-align:left;border-bottom:1px solid var(--border);font-weight:600;', td = 'padding:0.25rem 0.35rem;border-bottom:1px solid var(--border);';
      var html = '<div style="overflow-x:auto;"><table style="border-collapse:collapse;font-size:0.82rem;width:100%;"><tr><th style="' + th + '">BS2</th><th style="' + th + '">Choice</th><th style="' + th + '">N</th><th style="' + th + '">D1</th>' + (narrow ? '' : '<th style="' + th + '">D2</th>') + '<th style="' + th + '">D1 share (predicted)</th></tr>';
      rows.forEach(function (r) {
        var t = tally[r[2]], pr = r[0] === 'in' ? p1 : 0.5;
        html += '<tr><td style="' + td + '">' + r[0] + '</td><td style="' + td + '">' + r[1] + '</td><td style="' + td + '">' + t[0] + '</td><td style="' + td + '">' + t[1] + '</td>' + (narrow ? '' : '<td style="' + td + '">' + t[2] + '</td>') + '<td style="' + td + 'white-space:nowrap;">' + (t[0] ? Math.round(100 * t[1] / t[0]) + '%' : '–') + ' (' + Math.round(100 * pr) + '%)</td></tr>';
      });
      html += '</table></div>';
      var status = cur ? (decided ? 'The random choice: BS2 <strong>' + (cur.bs2 ? 'in' : 'out') + '</strong>' + (cur.late ? ', made after the photon passed BS1.' : ', made before the photon entered.') : 'The photon has passed BS1; BS2 is not yet decided.') + (prog >= T_BS2 ? ' Click at <strong>' + (cur.d1 ? 'D1' : 'D2') + '</strong>.' : '') : 'Send a photon. A random choice inserts or removes BS2 with equal odds.';
      out.innerHTML = status + html + NOTE + 'With BS2 in, the D1 share follows cos²(φ/2): interference. With BS2 out, each detector sees one arm, the path is known, and the share is 50%. The late-choice rows agree with the early-choice rows: the photon did not have to “know” at BS1 what would be chosen.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A balanced Mach–Zehnder interferometer is set so that φ = 0. Single photons are sent one at a time. Where are they detected?', options: ['Half at D1, half at D2', 'All at D1', 'Each photon at both detectors', 'Nowhere'], answer: 1, explanation: 'The amplitudes for the two arms add at D1 and cancel at D2, even for one photon at a time.' },
      { question: 'The phase is changed to φ = 180°. Now…', options: ['all photons go to D2', 'all photons go to D1', 'photons split 50:50', 'no photons are detected'], answer: 0, explanation: 'P₁ = cos²(90°) = 0 and P₂ = sin²(90°) = 1.' },
      { question: 'With φ = 0, one arm is blocked. What fraction of the photons sent now click at D2?', options: ['0', '1/4', '1/2', '1'], answer: 1, explanation: 'Half are absorbed; the other half split 50:50 because there is no interference: ¼ reach D2.' },
      { question: 'In the Elitzur–Vaidman bomb tester, why does a click at D2 prove a bomb is present?', options: ['The bomb reflects the photon to D2', 'Without an obstruction, interference makes D2 perfectly dark', 'The photon touched the bomb gently', 'D2 detects explosions'], answer: 1, explanation: 'D2 can only click if the interference has been destroyed by something in the upper arm, yet that photon took the other arm.' },
      { question: 'The D1 probability swings between 0.1 and 0.9 as the phase changes. What is the fringe visibility?', options: ['0.1', '0.5', '0.8', '0.9'], answer: 2, explanation: 'V = (0.9 − 0.1)/(0.9 + 0.1) = 0.8.' },
      { question: 'If the visibility is 0.6, what is the largest possible which-path distinguishability?', options: ['0.4', '0.6', '0.8', '1'], answer: 2, explanation: 'D² + V² ≤ 1, so D ≤ √(1 − 0.36) = 0.8.' },
      { question: 'The arms are marked with H and V polarisation, but nobody measures the polarisation. Do the fringes survive?', options: ['Yes, because nobody looked', 'No: the path information exists, so the paths are distinguishable', 'Only for bright light', 'Only at φ = 0'], answer: 1, explanation: 'Interference requires indistinguishable paths. The information only has to be available in principle.' },
      { question: 'In a quantum eraser with a D/A analyser, what do the two channels show?', options: ['Two identical fringe patterns', 'Fringes and anti-fringes that add up to no fringes', 'No fringes in either channel', 'Fringes that appear in the raw data'], answer: 1, explanation: 'The analyser sorts photons into groups with opposite fringes; the total at the detector is unchanged.' },
      { question: 'In Jacques et al. (2007), the second beam splitter was switched in or out after the photon entered. What did they find?', options: ['Photons arriving after a late choice behaved strangely', 'The results agreed with quantum mechanics whatever the timing', 'Signals were sent to the past', 'Interference vanished in all cases'], answer: 1, explanation: 'With BS2 in: interference; with BS2 out: which-path, whenever the choice was made.' },
      { question: 'Where are Mach–Zehnder interferometers used in everyday technology?', options: ['In LED light bulbs', 'In modulators that write data onto light in optical fibre networks', 'In camera lenses', 'In microwave ovens'], answer: 1, explanation: 'A voltage changes the phase in one arm, switching the output on and off billions of times a second.' }
    ]);
  };
})();
