/* ==========================================================================
   RNLearn — Entangled Photons (Particles of Light, Part 10)
   Figures: series map, timeline, polarisation correlations, CHSH Bell test,
   teleportation on the Bloch sphere, quiz.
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



  var QP_PART = 10;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Foundations', color: PURPLE },
      { name: 'Bell tests', color: BLUE },
      { name: 'Teleportation and networks', color: TEAL }
    ], [
      { year: '1935', icon: '📜', era: 0, sec: 3, title: 'The EPR paper', text: 'Einstein, Podolsky and Rosen argue that quantum mechanics is incomplete.' },
      { year: '1935', icon: '🔗', era: 0, sec: 1, title: '“Entanglement”', text: 'Schrödinger names the phenomenon and calls it the characteristic trait of quantum mechanics.' },
      { year: '1964', icon: '⚖️', era: 0, sec: 5, title: 'Bell’s theorem', text: 'John Bell shows local hidden-variable theories must satisfy an inequality that quantum mechanics violates.' },
      { year: '1967', icon: '⚛️', era: 1, sec: 6, title: 'Correlated photons', text: 'Kocher and Commins measure polarisation correlations of photon pairs from calcium atoms.' },
      { year: '1969', icon: '✍️', era: 0, sec: 5, title: 'The CHSH inequality', text: 'Clauser, Horne, Shimony and Holt propose a practical Bell test: |S| ≤ 2.' },
      { year: '1972', icon: '🔬', era: 1, sec: 6, title: 'First Bell test', text: 'Freedman and Clauser find a violation using an atomic cascade at Berkeley.' },
      { year: '1982', icon: '🔀', era: 1, sec: 6, title: 'Aspect’s experiments', text: 'Aspect and colleagues make precise tests at Orsay, changing settings while the photons fly.' },
      { year: '1993', icon: '🌀', era: 2, sec: 8, title: 'Teleportation proposed', text: 'Bennett and colleagues show how to teleport an unknown quantum state.' },
      { year: '1995', icon: '🌈', era: 1, sec: 7, title: 'Bright entangled pairs', text: 'Kwiat and colleagues make polarisation-entangled photons by down-conversion.' },
      { year: '1997', icon: '📡', era: 2, sec: 8, title: 'Teleportation achieved', text: 'Bouwmeester and colleagues in Innsbruck teleport a photon’s polarisation; a Rome team follows in 1998.' },
      { year: '1998', icon: '🎲', era: 1, sec: 6, title: 'Strict locality', text: 'Weihs and colleagues use fast random settings at stations 400 m apart.' },
      { year: '1998', icon: '🔄', era: 2, sec: 9, title: 'Entanglement swapping', text: 'Pan and colleagues entangle photons that never interacted.' },
      { year: '2015', icon: '🔒', era: 1, sec: 6, title: 'Loophole-free tests', text: 'Experiments in Delft, Vienna and Boulder close the locality and detection loopholes together.' },
      { year: '2017', icon: '🛰️', era: 2, sec: 9, title: 'Entanglement from space', text: 'The Micius satellite distributes entangled photons to stations 1203 km apart.' },
      { year: '2017', icon: '🚀', era: 2, sec: 8, title: 'Teleportation to orbit', text: 'Photon states are teleported from Tibet to Micius over up to about 1400 km.' },
      { year: '2022', icon: '🏅', era: 1, sec: 6, title: 'Nobel Prize', text: 'Aspect, Clauser and Zeilinger share the Nobel Prize for experiments with entangled photons.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Polarisation correlations: entangled vs classical
     ----------------------------------------------------------------------- */
  FIG['fig-qp-corr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var st = 0, al = 0, be = 30;
    var NAMES = ['Entangled Φ⁺ = (HH + VV)/√2', 'Singlet Ψ⁻ = (HV − VH)/√2', 'Mixture: HH or VV at random', 'Product: HH'];
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, ['Entangled Φ⁺', 'Singlet Ψ⁻', 'Mixture of HH and VV', 'Product HH'], 0, function (i) { st = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-co-a', label: 'Polariser A angle (°)', min: 0, max: 180, step: 1, value: al, onChange: function (v) { al = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-co-b', label: 'Polariser B angle (°)', min: 0, max: 180, step: 1, value: be, onChange: function (v) { be = v; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function probs(a, b) {
      var ca = Math.cos(a * DEG), sa = Math.sin(a * DEG), cb = Math.cos(b * DEG), sb = Math.sin(b * DEG), d = (a - b) * DEG;
      var C2 = Math.pow(Math.cos(d), 2), S2 = Math.pow(Math.sin(d), 2);
      if (st === 0) return [C2 / 2, S2 / 2, S2 / 2, C2 / 2];
      if (st === 1) return [S2 / 2, C2 / 2, C2 / 2, S2 / 2];
      if (st === 2) return [(ca * ca * cb * cb + sa * sa * sb * sb) / 2, (ca * ca * sb * sb + sa * sa * cb * cb) / 2, (sa * sa * cb * cb + ca * ca * sb * sb) / 2, (sa * sa * sb * sb + ca * ca * cb * cb) / 2];
      return [ca * ca * cb * cb, ca * ca * sb * sb, sa * sa * cb * cb, sa * sa * sb * sb];
    }
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 640;
      var H = wide ? 290 : 520, A = newSVG(svgWrap, container, H, 'Joint probabilities and agreement curve'), W = A.W, svg = A.svg, fs = A.fs;
      var P = probs(al, be);
      /* table */
      var tx = wide ? 20 : Math.max(12, (W - 300) / 2), ty = 30, cw = wide ? Math.min(100, W * 0.11) : 95, ch = 62;
      txt(svg, tx + 80 + cw, ty - 12, 'photon B', { size: fs(10), weight: 700, fill: c.ink2 });
      txt(svg, tx + 10, ty + ch + 34, 'photon A', { size: fs(10), weight: 700, fill: c.ink2, rotate: -90 });
      ['passes', 'blocked'].forEach(function (l, j) { txt(svg, tx + 80 + cw * j + cw / 2, ty + 6, l, { size: fs(9.5), fill: c.muted }); });
      ['passes', 'blocked'].forEach(function (l, i) { txt(svg, tx + 72, ty + 16 + ch * i + ch / 2 + 4, l, { anchor: 'end', size: fs(9.5), fill: c.muted }); });
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
        var p = P[2 * i + j], agree = i === j;
        el('rect', { x: tx + 80 + cw * j, y: ty + 16 + ch * i, width: cw - 4, height: ch - 4, rx: 6, fill: agree ? GREEN : RED, opacity: 0.08 + 0.85 * Math.min(1, p / 0.5), stroke: c.border }, svg);
        txt(svg, tx + 80 + cw * j + cw / 2 - 2, ty + 16 + ch * i + ch / 2 + 4, Math.round(100 * p) + '%', { size: fs(13), weight: 700, fill: p > 0.3 ? '#fff' : c.ink });
      }
      txt(svg, tx + 80 + cw, ty + 16 + 2 * ch + 18, 'green: results agree · red: disagree', { size: fs(9), fill: c.muted });
      /* curve */
      var p2 = wide ? { L: Math.round(W * 0.45), R: W - 14, T: 22, B: H - 44 } : { L: 52, R: W - 14, T: 235, B: H - 44 };
      var F = frame(svg, c, fs, { L: p2.L, R: p2.R, T: p2.T, B: p2.B, x0: 0, x1: 180, y0: 0, y1: 1, xt: ticks(0, 180, 45, function (v) { return v + '°'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'polariser B angle (A fixed at ' + al + '°)' });
      txt(svg, p2.L - 36, (p2.T + p2.B) / 2, 'P(results agree)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var pts = []; for (var b = 0; b <= 180; b += 1) { var q = probs(al, b); pts.push([F.X(b), F.Y(q[0] + q[3])]); }
      line(svg, pts, st === 2 || st === 3 ? AMBER : PURPLE, 2.5);
      el('circle', { cx: F.X(be), cy: F.Y(P[0] + P[3]), r: 6, fill: st >= 2 ? AMBER : PURPLE, stroke: c.surface, 'stroke-width': 2 }, svg);
      var agreeP = P[0] + P[3], pA = P[0] + P[1], pB = P[0] + P[2];
      out.innerHTML = '<strong>' + NAMES[st] + '</strong>, polarisers at ' + al + '° and ' + be + '°: results agree with probability <strong>' + Math.round(100 * agreeP) + '%</strong>. Photon A alone passes ' + Math.round(100 * pA) + '% of the time, photon B ' + Math.round(100 * pB) + '%.' +
        NOTE + (st === 0 ? 'Agreement is cos²(α − β): it depends only on the difference of the angles, so the photons agree perfectly in every basis.' : st === 1 ? 'The singlet always gives opposite results at equal angles, in every basis.' : st === 2 ? 'The mixture agrees perfectly at 0° and 90° but not at 45°: a classical correlation exists in one basis only.' : 'Each photon has its own definite polarisation; the results are independent.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. CHSH Bell test
     ----------------------------------------------------------------------- */
  FIG['fig-qp-bell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = [0, 45, 22.5, 67.5], V = 1, runs = null, sl = [];
    var LAB = ['a', 'a′', 'b', 'b′'];
    var ctr = div('fig-controls', container);
    LAB.forEach(function (l, i) {
      sl.push(FIG.slider(ctr, { id: 'qp-be-' + i, label: (i < 2 ? 'Alice' : 'Bob') + ' setting ' + l + ' (°)', min: -90, max: 90, step: 0.5, value: ang[i], onChange: function (v) { ang[i] = v; runs = null; draw(); } }));
    });
    var sV = FIG.slider(ctr, { id: 'qp-be-v', label: 'Visibility V', min: 0.5, max: 1, step: 0.01, value: V, onChange: function (v) { V = v; runs = null; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Optimal angles', row).addEventListener('click', function () { ang = [0, 45, 22.5, 67.5]; ang.forEach(function (v, i) { sl[i].setValue(v); }); runs = null; draw(); });
    btn('Run 100 pairs per setting', row).addEventListener('click', function () { run(100); });
    btn('Run 10,000 pairs per setting', row).addEventListener('click', function () { run(10000); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    var PAIRS = [[0, 2, 1], [0, 3, -1], [1, 2, 1], [1, 3, 1]];
    function wrap(d) { while (d > 90) d -= 180; while (d < -90) d += 180; return d; }
    function Eq(d) { return V * Math.cos(2 * d * DEG); }
    function El(d) { d = Math.abs(wrap(d)); return 1 - 4 * d / 180; }
    function run(n) {
      runs = { n: n, E: PAIRS.map(function (p) { var e = Eq(ang[p[0]] - ang[p[1]]), pr = (1 + e) / 2, k = 0; for (var i = 0; i < n; i++) if (Math.random() < pr) k++; return (2 * k - n) / n; }) };
      draw();
    }
    function draw() {
      var c = C(), nw = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nw ? 350 : 300, A = newSVG(svgWrap, container, H, 'Correlation against analyser angle difference'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 52, R = W - 14, T = 18, B = H - (nw ? 94 : 44), ly = nw ? H - 46 : T + 12;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: -90, x1: 90, y0: -1.05, y1: 1.05, xt: ticks(-90, 90, 45, function (v) { return v + '°'; }), yt: [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']], xl: 'angle difference (Alice − Bob)' });
      txt(svg, 14, (T + B) / 2, 'correlation E', { size: fs(10), fill: c.ink2, rotate: -90 });
      var q = [], lh = [];
      for (var d = -90; d <= 90; d += 1) { q.push([F.X(d), F.Y(Eq(d))]); lh.push([F.X(d), F.Y(El(d))]); }
      line(svg, lh, c.muted, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, q, PURPLE, 2.5);
      var Sq = 0, Sl = 0;
      var seen = {};
      PAIRS.forEach(function (p, k) {
        var dd = wrap(ang[p[0]] - ang[p[1]]), e = Eq(dd), key = Math.round(dd * 2), dup = seen[key] || 0; seen[key] = dup + 1;
        Sq += p[2] * e; Sl += p[2] * El(dd);
        el('circle', { cx: F.X(dd), cy: F.Y(e), r: 6, fill: PURPLE, stroke: c.surface, 'stroke-width': 2 }, svg);
        txt(svg, F.X(dd), F.Y(e) + (e > 0 ? 20 + 13 * dup : -12 - 13 * dup), 'E(' + LAB[p[0]] + ',' + LAB[p[1]] + ')', { size: fs(9), weight: 700, fill: c.ink2 });
        if (runs) {
          var em = runs.E[k], s = Math.sqrt(Math.max(0, 1 - em * em) / runs.n);
          el('line', { x1: F.X(dd) + 10, y1: F.Y(em - 2 * s), x2: F.X(dd) + 10, y2: F.Y(em + 2 * s), stroke: AMBER, 'stroke-width': 2 }, svg);
          el('rect', { x: F.X(dd) + 6, y: F.Y(em) - 4, width: 8, height: 8, fill: AMBER }, svg);
        }
      });
      txt(svg, L + 6, ly, 'purple: quantum (V × cos 2Δ)', { anchor: 'start', size: fs(9), fill: PURPLE });
      txt(svg, L + 6, ly + 14, 'dashed: local hidden-variable model', { anchor: 'start', size: fs(9), fill: c.muted });
      if (runs) txt(svg, L + 6, ly + 28, 'amber: simulated data ±2σ', { anchor: 'start', size: fs(9), fill: AMBER });
      var html = 'Quantum prediction: <strong>S = ' + sig(Sq, 3) + '</strong>' + (Math.abs(Sq) > 2 ? ' — <strong>violates</strong> the local bound |S| ≤ 2' : ' — within the local bound') + '. The hidden-variable model gives S = ' + sig(Sl, 3) + '.';
      if (runs) {
        var Sm = 0, v2 = 0; PAIRS.forEach(function (p, k) { Sm += p[2] * runs.E[k]; v2 += (1 - runs.E[k] * runs.E[k]) / runs.n; });
        var sd = Math.sqrt(v2), nsig = (Math.abs(Sm) - 2) / sd;
        html += ' Simulated with ' + runs.n.toLocaleString('en-GB') + ' pairs per setting: <strong>S = ' + sig(Sm, 3) + ' ± ' + sig(sd, 2) + '</strong>' + (nsig > 0 ? ', ' + sig(nsig, 2) + ' standard deviations above 2.' : ', not significantly above 2.');
      }
      out.innerHTML = html + NOTE + 'S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′) for the state Φ⁺, whose correlation depends only on the angle difference. The local model: each pair carries a random polarisation angle λ, and each photon passes if its polariser is within 45° of λ. A real test also needs fast random settings and efficient detectors.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Teleportation on the Bloch sphere
     ----------------------------------------------------------------------- */
  function bloch(svg, c, fs, cx, cy, R, vec, col, ghosts) {
    var az = -35 * DEG, elv = 18 * DEG;
    function P(u, v, w) { var xp = u * Math.cos(az) - v * Math.sin(az), yp = u * Math.sin(az) + v * Math.cos(az); return [cx + R * xp, cy - R * (w * Math.cos(elv) - yp * Math.sin(elv))]; }
    el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.border, 'stroke-width': 1.5 }, svg);
    var eq = []; for (var a = 0; a <= 360; a += 6) eq.push(P(Math.cos(a * DEG), Math.sin(a * DEG), 0));
    line(svg, eq, c.faint, 1, { 'stroke-dasharray': '3 3' });
    var mer = []; for (a = 0; a <= 360; a += 6) mer.push(P(Math.cos(a * DEG), 0, Math.sin(a * DEG)));
    line(svg, mer, c.faint, 1, { 'stroke-dasharray': '3 3' });
    var top = P(0, 0, 1), bot = P(0, 0, -1), xp = P(1, 0, 0), yp = P(0, 1, 0);
    el('line', { x1: top[0], y1: top[1], x2: bot[0], y2: bot[1], stroke: c.faint }, svg);
    txt(svg, top[0], top[1] - 6, 'H', { size: fs(10), weight: 700, fill: c.ink2 });
    txt(svg, bot[0], bot[1] + 14, 'V', { size: fs(10), weight: 700, fill: c.ink2 });
    txt(svg, xp[0] - 4, xp[1] + 14, 'D', { size: fs(9.5), weight: 700, fill: c.muted });
    txt(svg, yp[0] + 10, yp[1] + 4, 'R', { size: fs(9.5), weight: 700, fill: c.muted });
    var o = P(0, 0, 0);
    (ghosts || []).forEach(function (g) { var t = P(g[0], g[1], g[2]); el('line', { x1: o[0], y1: o[1], x2: t[0], y2: t[1], stroke: c.faint, 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg); el('circle', { cx: t[0], cy: t[1], r: 4, fill: c.faint }, svg); });
    var len = Math.sqrt(vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2]);
    if (len < 1e-6) { el('circle', { cx: o[0], cy: o[1], r: 6, fill: col }, svg); return; }
    var t = P(vec[0], vec[1], vec[2]);
    el('line', { x1: o[0], y1: o[1], x2: t[0], y2: t[1], stroke: col, 'stroke-width': 3 }, svg);
    el('circle', { cx: t[0], cy: t[1], r: 5.5, fill: col }, svg);
  }
  FIG['fig-qp-teleport'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 60, ph = 40, stage = 0, k = 0, count = [0, 0, 0, 0];
    var OUT = [
      { n: 'Φ⁺', f: function (v) { return [v[0], v[1], v[2]]; }, rot: 'unchanged', fix: 'do nothing' },
      { n: 'Φ⁻', f: function (v) { return [-v[0], -v[1], v[2]]; }, rot: 'rotated 180° about the H–V axis (Z)', fix: 'apply Z (a half-wave plate at 0°)' },
      { n: 'Ψ⁺', f: function (v) { return [v[0], -v[1], -v[2]]; }, rot: 'rotated 180° about the D axis (X)', fix: 'apply X (swap H and V, e.g. a half-wave plate at 45°)' },
      { n: 'Ψ⁻', f: function (v) { return [-v[0], v[1], -v[2]]; }, rot: 'rotated 180° about the R axis (Y)', fix: 'apply X and Z (equivalent to Y)' }
    ];
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-tp-t', label: 'Alice’s state: polar angle θ (°)', min: 0, max: 180, step: 1, value: th, onChange: function (v) { th = v; stage = 0; draw(); } });
    FIG.slider(ctr, { id: 'qp-tp-p', label: 'Alice’s state: phase φ (°)', min: 0, max: 360, step: 1, value: ph, onChange: function (v) { ph = v; stage = 0; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bM = btn('1. Alice’s Bell measurement', row), bC = btn('2. Bob’s correction', row), bR = btn('Reset', row);
    bM.addEventListener('click', function () { k = Math.floor(Math.random() * 4); count[k]++; stage = 1; draw(); });
    bC.addEventListener('click', function () { if (stage === 1) { stage = 2; draw(); } });
    bR.addEventListener('click', function () { stage = 0; draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), wrapW = svgWrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 560;
      var H = wide ? 280 : 540, A = newSVG(svgWrap, container, H, 'Alice’s and Bob’s Bloch spheres during teleportation'), W = A.W, svg = A.svg, fs = A.fs;
      var v = [Math.sin(th * DEG) * Math.cos(ph * DEG), Math.sin(th * DEG) * Math.sin(ph * DEG), Math.cos(th * DEG)];
      var R = wide ? Math.min(95, W * 0.15) : Math.min(95, W * 0.27);
      var ax = wide ? W * 0.25 : W / 2, ay = wide ? 145 : 140, bx = wide ? W * 0.75 : W / 2, by = wide ? 145 : 400;
      txt(svg, ax, ay - R - 24, stage === 0 ? 'Alice’s photon: state to send' : 'Alice’s photon: measured (state destroyed)', { size: fs(10.5), weight: 700, fill: c.ink2 });
      bloch(svg, c, fs, ax, ay, R, stage === 0 ? v : [0, 0, 0], stage === 0 ? BLUE : c.faint);
      var bv = stage === 0 ? [0, 0, 0] : stage === 1 ? OUT[k].f(v) : v;
      var ghosts = stage === 0 ? OUT.map(function (o) { return o.f(v); }) : null;
      txt(svg, bx, by - R - 24, stage === 0 ? 'Bob’s photon: half of an entangled pair' : stage === 1 ? 'Bob’s photon after Alice’s result ' + OUT[k].n : 'Bob’s photon after correction', { size: fs(10.5), weight: 700, fill: c.ink2 });
      bloch(svg, c, fs, bx, by, R, bv, stage === 2 ? BLUE : stage === 1 ? AMBER : c.muted, ghosts);
      if (wide) {
        el('line', { x1: ax + R + 18, y1: ay, x2: bx - R - 24, y2: ay, stroke: c.faint, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg);
        el('polygon', { points: (bx - R - 24) + ',' + (ay - 5) + ' ' + (bx - R - 14) + ',' + ay + ' ' + (bx - R - 24) + ',' + (ay + 5), fill: c.faint }, svg);
        txt(svg, W / 2, ay - 10, stage >= 1 ? 'classical message: “' + OUT[k].n + '”' : 'shared entanglement', { size: fs(9.5), fill: c.muted });
      }
      var html;
      if (stage === 0) html = 'Alice’s photon has Bloch vector (' + v.map(function (x) { return sig(x, 2); }).join(', ') + '). Bob’s photon, one half of the entangled pair Φ⁺, is completely unpolarised: its Bloch vector is zero. Grey dashed arrows: the four states Bob could be left with after Alice’s measurement; they average to zero.';
      else if (stage === 1) html = 'Alice’s Bell measurement gave <strong>' + OUT[k].n + '</strong> (each result has probability ¼). Bob’s photon now holds Alice’s state, <strong>' + OUT[k].rot + '</strong>. Alice sends Bob two classical bits naming the result. Bob must <strong>' + OUT[k].fix + '</strong>.';
      else html = 'After the correction Bob’s photon is in Alice’s original state, Bloch vector (' + v.map(function (x) { return sig(x, 2); }).join(', ') + '). Alice’s photon no longer holds it: the state has moved, not been copied.';
      out.innerHTML = html + ' Results so far: ' + OUT.map(function (o, i) { return o.n + ' ' + count[i]; }).join(', ') + '.' +
        NOTE + 'Bloch sphere for polarisation: H at the top, V at the bottom, diagonal D and circular R on the equator. With only beam splitters and detectors, a photonic Bell measurement can identify two of the four results (Part 8), so linear-optics teleportation succeeds at most half the time.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What makes a two-photon state entangled?', options: ['The photons have the same colour', 'It cannot be written as a separate state for each photon', 'The photons were made at the same time', 'The photons are polarised'], answer: 1, explanation: 'An entangled state is not a product of single-photon states.' },
      { question: 'For the state (HH + VV)/√2, a single photon measured alone…', options: ['is always horizontal', 'passes any polariser half the time at random', 'is always vertical', 'cannot be measured'], answer: 1, explanation: 'Each photon alone is unpolarised.' },
      { question: 'A source emits HH or VV at random. With both polarisers at 45°, the results agree…', options: ['always', '75% of the time', '50% of the time', 'never'], answer: 2, explanation: 'A classical mixture is correlated in one basis only.' },
      { question: 'Who coined the word “entanglement”?', options: ['Einstein', 'Bohr', 'Schrödinger', 'Bell'], answer: 2, explanation: 'Erwin Schrödinger, in 1935.' },
      { question: 'What did Bell’s theorem show?', options: ['Quantum mechanics is wrong', 'Local hidden-variable theories make predictions that differ from quantum mechanics and can be tested', 'Entanglement allows faster-than-light signals', 'Photons have mass'], answer: 1, explanation: 'It turned a philosophical debate into an experimental question.' },
      { question: 'The CHSH value S for any local hidden-variable theory satisfies…', options: ['|S| ≤ 1', '|S| ≤ 2', '|S| ≤ 2√2', '|S| ≤ 4'], answer: 1, explanation: 'Quantum mechanics reaches 2√2 ≈ 2.83 (Tsirelson’s bound).' },
      { question: 'Which loophole is closed by efficient detectors?', options: ['Locality', 'Detection (fair sampling)', 'Freedom of choice', 'Superdeterminism'], answer: 1, explanation: 'If too many photons are lost, the detected ones might be unrepresentative.' },
      { question: 'Who shared the 2022 Nobel Prize in Physics for entangled-photon experiments?', options: ['Bell, Bohm and Einstein', 'Aspect, Clauser and Zeilinger', 'Hong, Ou and Mandel', 'Bennett, Brassard and Ekert'], answer: 1, explanation: '“For experiments with entangled photons…”' },
      { question: 'In quantum teleportation, why can’t information travel faster than light?', options: ['The photon moves slowly', 'Bob needs Alice’s classical message to recover the state', 'The entanglement breaks', 'Teleportation is impossible'], answer: 1, explanation: 'Without the message Bob’s photon is completely unpolarised.' },
      { question: 'Entanglement swapping…', options: ['copies a quantum state', 'entangles two photons that never interacted, via a Bell measurement on their partners', 'swaps two photons’ colours', 'measures polarisation'], answer: 1, explanation: 'The basis of quantum repeaters.' }
    ]);
  };
})();
