/* ==========================================================================
   RNLearn — What Is Light? From Waves to Photons (Particles of Light, Part 1)
   Figures: series map, timeline, photon counter, photon-by-photon double slit,
   beam splitter test, quiz.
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


  var QP_PART = 1;
  var HC = 1239.84; /* eV nm */
  var C_LIGHT = 299792458;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Light as a wave', color: BLUE },
      { name: 'Light quanta', color: AMBER },
      { name: 'Quantum optics', color: GREEN }
    ], [
      { year: '1704', icon: '📖', era: 0, sec: 3, title: 'Newton’s Opticks', text: 'Isaac Newton describes light as streams of tiny corpuscles; his authority keeps the particle view dominant for a century.' },
      { year: '1803', icon: '〰️', era: 0, sec: 3, title: 'Young’s interference', text: 'Thomas Young reports interference fringes from light passing two openings: bright where waves add, dark where they cancel.' },
      { year: '1818', icon: '🌊', era: 0, sec: 3, title: 'Fresnel’s wave theory', text: 'Augustin-Jean Fresnel gives a precise mathematical wave theory of diffraction that wins a French Academy prize.' },
      { year: '1865', icon: '⚡', era: 0, sec: 3, title: 'Maxwell’s light', text: 'James Clerk Maxwell shows that light is an electromagnetic wave travelling at the speed his equations predict.' },
      { year: '1887', icon: '📡', era: 0, sec: 3, title: 'Hertz’s radio waves', text: 'Heinrich Hertz produces and detects electromagnetic waves in the laboratory, confirming Maxwell.' },
      { year: '1900', icon: '🔥', era: 1, sec: 4, title: 'Planck’s quanta', text: 'Max Planck explains the light from hot bodies by assuming energy is exchanged in lumps of size hf.' },
      { year: '1905', icon: '💡', era: 1, sec: 4, title: 'Einstein’s light quanta', text: 'Albert Einstein proposes that light itself is made of quanta, explaining the photoelectric effect.' },
      { year: '1909', icon: '🕯️', era: 1, sec: 5, title: 'Feeble light', text: 'G. I. Taylor photographs diffraction fringes with light so faint that exposures last months: the fringes stay sharp.' },
      { year: '1926', icon: '🏷️', era: 1, sec: 4, title: 'The word “photon”', text: 'The chemist Gilbert Lewis coins the name photon in a letter to Nature.' },
      { year: '1927', icon: '🧮', era: 2, sec: 7, title: 'Quantum field of light', text: 'Paul Dirac quantises the electromagnetic field: photons become excitations of its modes.' },
      { year: '1956', icon: '⭐', era: 2, sec: 6, title: 'Photon bunching', text: 'Robert Hanbury Brown and Richard Twiss find that photons from thermal light arrive in bunches, and use it to measure stars.' },
      { year: '1960', icon: '🔴', era: 2, sec: 7, title: 'The laser', text: 'Theodore Maiman builds the first laser, a ruby crystal flashing red light.' },
      { year: '1963', icon: '📐', era: 2, sec: 7, title: 'Glauber’s theory', text: 'Roy Glauber founds the quantum theory of optical coherence, describing light by what detectors record.' },
      { year: '1969', icon: '🤔', era: 2, sec: 6, title: 'Photons not proven', text: 'Willis Lamb and Marlan Scully show that the photoelectric effect can be explained with classical light and quantum atoms.' },
      { year: '1977', icon: '🎯', era: 2, sec: 6, title: 'Antibunching', text: 'Kimble, Dagenais and Mandel see light from single atoms that never delivers two photons at once.' },
      { year: '1986', icon: '🔀', era: 2, sec: 6, title: 'The beam splitter test', text: 'Grangier, Roger and Aspect show that a heralded single photon goes one way at a beam splitter, never both.' }
    ]);
  };

  /* Formatting helpers */
  function fmtTime(s) {
    var u = [[3600, 'h'], [60, 'min'], [1, 's'], [1e-3, 'ms'], [1e-6, 'µs'], [1e-9, 'ns'], [1e-12, 'ps'], [1e-15, 'fs']];
    for (var i = 0; i < u.length; i++) if (s >= u[i][0] * 0.999) return sig(s / u[i][0], 3) + ' ' + u[i][1];
    return sci(s, 3) + ' s';
  }
  function fmtDist(m) {
    var u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
    if (m >= 1e6) return sci(m / 1e3, 3) + ' km';
    for (var i = 0; i < u.length; i++) if (m >= u[i][0] * 0.999) return sig(m / u[i][0], 3) + ' ' + u[i][1];
    return sci(m, 3) + ' m';
  }
  function fmtPower(lg) {
    var w = Math.pow(10, lg), u = [[1, 'W'], [1e-3, 'mW'], [1e-6, 'µW'], [1e-9, 'nW'], [1e-12, 'pW'], [1e-15, 'fW'], [1e-18, 'aW']];
    for (var i = 0; i < u.length; i++) if (w >= u[i][0] * 0.999) return sig(w / u[i][0], 3) + ' ' + u[i][1];
    return sci(w, 3) + ' W';
  }

  /* -----------------------------------------------------------------------
     Figure 3. Counting photons
     ----------------------------------------------------------------------- */
  FIG['fig-qp-photons'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 532, lgP = -3, arrivals = [];
    var presets = [['Laser pointer (1 mW, 532 nm)', 532, -3], ['Telecom signal (10 µW, 1550 nm)', 1550, -5], ['Faint star at the eye (≈1 fW, 550 nm)', 550, -15], ['Single-photon level (10⁻¹⁸ W, 800 nm)', 800, -18]];
    var row = div('', container); row.style.cssText = ROW_CSS;
    var ctr = div('fig-controls', container);
    var sL = FIG.slider(ctr, { id: 'qp-ph-l', label: 'Wavelength (nm)', min: 200, max: 2000, step: 10, value: lam, onChange: function (v) { lam = v; resample(); } });
    var pLab;
    var sP = FIG.slider(ctr, { id: 'qp-ph-p', label: 'Power (powers of ten, in watts)', min: -18, max: 0, step: 0.5, value: lgP, onChange: function (v) { lgP = v; resample(); } });
    presets.forEach(function (p) { btn(p[0], row).addEventListener('click', function () { lam = p[1]; lgP = p[2]; sL.setValue(lam); sP.setValue(lgP); resample(); }); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.6rem';
    var row2 = div('', container); row2.style.cssText = ROW_CSS + 'margin-top:0.4rem;';
    btn('New random sample', row2).addEventListener('click', function () { resample(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function resample() {
      arrivals = [];
      var t = 0;
      while (true) { t += -Math.log(1 - Math.random()) / 24; if (t >= 1) break; arrivals.push(t); }
      draw();
    }
    function draw() {
      var c = C(), E = HC / lam, EJ = E * EV, P = Math.pow(10, lgP), R = P / EJ, gap = 1 / R, T = 24 / R;
      var A = newSVG(svgWrap, container, 150, 'Photon arrival times over a short window'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 18, Rx = W - 18, col = wlRGB(lam);
      el('rect', { x: L, y: 6, width: 26, height: 26, rx: 5, fill: col, stroke: c.border }, svg);
      txt(svg, L + 34, 24, (lam < 380 ? 'ultraviolet' : lam > 750 ? 'infrared' : 'visible') + ' light, ' + lam + ' nm, ' + fmtPower(lgP), { anchor: 'start', size: fs(11), weight: 600, fill: c.ink });
      [[58, 'evenly spaced (not how light arrives)', true], [104, 'random arrivals (laser light)', false]].forEach(function (r) {
        el('line', { x1: L, y1: r[0], x2: Rx, y2: r[0], stroke: c.border, 'stroke-width': 2 }, svg);
        txt(svg, L, r[0] - 14, r[1], { anchor: 'start', size: fs(9.5), fill: c.muted });
        var pts = r[2] ? (function () { var a = []; for (var k = 0; k < 24; k++) a.push((k + 0.5) / 24); return a; })() : arrivals;
        pts.forEach(function (u) { el('line', { x1: L + u * (Rx - L), y1: r[0] - 9, x2: L + u * (Rx - L), y2: r[0] + 9, stroke: r[2] ? c.faint : col === 'rgb(150,150,160)' ? c.accent : col, 'stroke-width': r[2] ? 1.5 : 2.5 }, svg); });
      });
      txt(svg, L, 138, '0', { anchor: 'start', size: fs(9.5), fill: c.muted });
      txt(svg, Rx, 138, fmtTime(T), { anchor: 'end', size: fs(9.5), fill: c.muted });
      txt(svg, (L + Rx) / 2, 138, 'time window (about 24 photons on average)', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'Each photon carries <strong>' + sig(E, 3) + ' eV</strong> (' + sci(EJ, 3) + ' J). ' +
        'The beam delivers <strong>' + sci(R, 3) + ' photons per second</strong>, one every <strong>' + fmtTime(gap) + '</strong> on average, ' +
        'so successive photons are about <strong>' + fmtDist(C_LIGHT * gap) + '</strong> apart along the beam.' +
        NOTE + (R > 1e9 ? 'With so many photons, the light looks perfectly smooth and continuous.' : R > 1e4 ? 'This is faint light: a sensitive detector would hear individual clicks.' : 'This is the single-photon regime: an apparatus a metre long almost never holds two photons at once.') +
        ' The random spacing in the lower strip follows a Poisson process; in Part 4 we will see that thermal light is even clumpier, and single-photon sources are more regular.</span>';
    }
    resample();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Double-slit pattern photon by photon
     ----------------------------------------------------------------------- */
  FIG['fig-qp-buildup'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var both = true, dots = [], running = false, raf = null, NB = 80, hist = [];
    var BETA = 5.2 * Math.PI, GAM = 1.15 * Math.PI;
    function inten(u, two) { var s = GAM * u, sinc = Math.abs(s) < 1e-9 ? 1 : Math.sin(s) / s; return (two ? Math.pow(Math.cos(BETA * u), 2) : 1) * sinc * sinc; }
    function sample() { while (true) { var u = Math.random() * 2 - 1; if (Math.random() < inten(u, both)) return u; } }
    choices(container, ['Both slits open', 'One slit open'], 0, function (i) { both = i === 0; clear(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bRun = btn('▶ Run', row);
    [1, 10, 100, 1000].forEach(function (n) { btn('+' + n, row).addEventListener('click', function () { add(n); draw(); }); });
    btn('Clear', row).addEventListener('click', function () { clear(); });
    var wrap = div('', container), cv;
    var out = div('', container); out.style.cssText = READ_CSS;
    function clear() { dots = []; hist = []; for (var i = 0; i < NB; i++) hist.push(0); draw(); }
    function add(n) { for (var i = 0; i < n; i++) { var u = sample(); dots.push([u, Math.random()]); var b = Math.min(NB - 1, Math.floor((u + 1) / 2 * NB)); hist[b]++; } if (dots.length > 60000) dots = dots.slice(-60000); }
    function mk() { cv = canvasIn(wrap, container, 300, 'Screen showing photon detections, with a histogram of counts below'); }
    function draw() {
      if (!cv) mk();
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, sh = 150, gy0 = sh + 18, gy1 = H - 22;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0b0d14'; ctx.fillRect(0, 0, W, sh);
      var n = dots.length, r = n < 200 ? 2.6 : n < 2000 ? 1.8 : 1.1, a = n < 2000 ? 0.95 : n < 10000 ? 0.6 : 0.35;
      ctx.fillStyle = 'rgba(120,255,140,' + a + ')';
      for (var i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((dots[i][0] + 1) / 2 * W, 4 + dots[i][1] * (sh - 8), r, 0, 6.283); ctx.fill(); }
      var mx = Math.max.apply(null, hist.concat([1]));
      var bw = W / NB;
      ctx.fillStyle = c.accent; ctx.globalAlpha = 0.55;
      for (var b = 0; b < NB; b++) { var h = hist[b] / mx * (gy1 - gy0); ctx.fillRect(b * bw + 0.5, gy1 - h, bw - 1, h); }
      ctx.globalAlpha = 1;
      if (n >= 30) {
        var area = 0, M = 400; for (var k = 0; k < M; k++) area += inten(-1 + (k + 0.5) * 2 / M, both) * 2 / M;
        var scale = n * (2 / NB) / area / mx * (gy1 - gy0);
        ctx.strokeStyle = c.warn; ctx.lineWidth = 2; ctx.beginPath();
        for (var x = 0; x <= W; x += 2) { var u = x / W * 2 - 1, y = gy1 - inten(u, both) * scale; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, gy1 + 0.5); ctx.lineTo(W, gy1 + 0.5); ctx.stroke();
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'left';
      ctx.fillText('position on the screen →', 4, H - 6);
      ctx.textAlign = 'right'; ctx.fillText('bars: counts · curve: wave prediction', W - 4, H - 6);
      out.innerHTML = '<strong>' + n.toLocaleString('en-GB') + ' photon' + (n === 1 ? '' : 's') + '</strong> detected, each at a single point. ' +
        (n < 50 ? 'So far the dots look scattered at random.' : n < 1000 ? 'Bands are starting to appear.' : 'The ' + (both ? 'interference fringes are unmistakable' : 'single-slit pattern is smooth, with no fringes') + '.') +
        NOTE + (both ? 'Each photon lands in one place, yet the dark bands, where waves from the two slits cancel, are avoided. Close one slit and the fringes vanish.' : 'With one slit there is nothing to interfere with, so the photons spread into a broad, smooth diffraction pattern.') + '</span>';
    }
    function loop() { if (!running) return; add(dots.length < 300 ? 3 : dots.length < 3000 ? 25 : 150); draw(); raf = requestAnimationFrame(loop); }
    bRun.addEventListener('click', function () { running = !running; bRun.textContent = running ? '❚❚ Pause' : '▶ Run'; if (running) loop(); else cancelAnimationFrame(raf); });
    clear();
    onResize(function () { cv = null; draw(); });
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Beam splitter test
     ----------------------------------------------------------------------- */
  FIG['fig-qp-splitter'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SRC = ['Faint laser', 'Thermal lamp', 'Heralded single photons'], si = 0, mu = 0.2, extra = 0.02, ETA = 0.6;
    var N = 0, nA = 0, nB = 0, nAB = 0, last = [0, 0], running = false, raf = null;
    choices(container, SRC, si, function (i) { si = i; reset(); setVis(); });
    var ctr = div('fig-controls', container);
    var muCtl = div('', ctr), exCtl = div('', ctr);
    FIG.slider(muCtl, { id: 'qp-bs-mu', label: 'Mean photons per window', min: 0.02, max: 2, step: 0.02, value: mu, onChange: function (v) { mu = v; reset(); } });
    FIG.slider(exCtl, { id: 'qp-bs-ex', label: 'Chance of an unwanted second photon', min: 0, max: 0.2, step: 0.01, value: extra, onChange: function (v) { extra = v; reset(); } });
    function setVis() { muCtl.style.display = si === 2 ? 'none' : ''; exCtl.style.display = si === 2 ? '' : 'none'; }
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bRun = btn('▶ Run', row);
    btn('+1,000 windows', row).addEventListener('click', function () { step(1000); draw(); });
    btn('Reset', row).addEventListener('click', function () { reset(); });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function poisson(m) { var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
    function bose(m) { var q = m / (1 + m), k = 0; while (Math.random() < q) k++; return k; }
    function nPhot() { return si === 0 ? poisson(mu) : si === 1 ? bose(mu) : (Math.random() < extra ? 2 : 1); }
    function step(k) {
      for (var i = 0; i < k; i++) {
        var n = nPhot(), a = 0, b = 0;
        for (var j = 0; j < n; j++) { if (Math.random() < ETA) { if (Math.random() < 0.5) a = 1; else b = 1; } }
        N++; nA += a; nB += b; nAB += a & b; last = [a, b];
      }
    }
    function reset() { N = nA = nB = nAB = 0; last = [0, 0]; draw(); }
    function theory() {
      var h = ETA / 2;
      if (si === 0) return 1;
      if (si === 1) { var x = h * mu, pA = 1 - 1 / (1 + x), p0 = 1 / (1 + 2 * x); return (1 - 2 / (1 + x) + p0) / (pA * pA); }
      var pa = (1 - extra) * h + extra * (1 - Math.pow(1 - h, 2)), pab = extra * 2 * h * h;
      return pab / (pa * pa);
    }
    function draw() {
      var c = C(), nw = (svgWrap.clientWidth || container.clientWidth || 700) < 520, A = newSVG(svgWrap, container, nw ? 250 : 200, 'Beam splitter with two detectors and a scale showing alpha'), W = A.W, svg = A.svg, fs = A.fs;
      var sx = 40, by = 70, bsx = Math.min(W * 0.42, 260), dAx = Math.min(W - 60, bsx + 170), dBy = 150;
      el('rect', { x: sx - 26, y: by - 16, width: 52, height: 32, rx: 6, fill: c.raised, stroke: c.muted }, svg);
      txt(svg, sx, by + 4, si === 0 ? 'laser' : si === 1 ? 'lamp' : 'photon', { size: fs(9.5), fill: c.ink2 });
      el('line', { x1: sx + 26, y1: by, x2: bsx, y2: by, stroke: RED, 'stroke-width': 2.5, opacity: 0.7 }, svg);
      el('line', { x1: bsx, y1: by, x2: dAx - 18, y2: by, stroke: RED, 'stroke-width': 2, opacity: 0.45 }, svg);
      el('line', { x1: bsx, y1: by, x2: bsx, y2: dBy - 18, stroke: RED, 'stroke-width': 2, opacity: 0.45 }, svg);
      el('line', { x1: bsx - 18, y1: by - 18, x2: bsx + 18, y2: by + 18, stroke: TEAL, 'stroke-width': 4 }, svg);
      txt(svg, bsx + 22, by - 20, 'beam splitter', { anchor: 'start', size: fs(9.5), fill: c.muted });
      [[dAx, by, 'A', last[0]], [bsx, dBy, 'B', last[1]]].forEach(function (d) {
        el('circle', { cx: d[0], cy: d[1], r: 16, fill: d[3] ? AMBER : c.surface, stroke: c.ink2, 'stroke-width': 2 }, svg);
        txt(svg, d[0], d[1] + 4, d[2], { size: fs(11), weight: 700, fill: d[3] ? '#fff' : c.ink });
      });
      /* alpha scale */
      var gx0 = Math.min(W - 150, bsx + 70), gx1 = W - 16, gy = 175, aMax = 2.5;
      if (W >= 520) { gx0 = dAx - 150 > bsx + 40 ? bsx + 60 : gx0; } else { gx0 = 24; gx1 = W - 24; gy = 205; }
      var X = function (a) { return gx0 + Math.min(a, aMax) / aMax * (gx1 - gx0); };
      el('rect', { x: X(0), y: gy - 7, width: X(1) - X(0), height: 14, fill: GREEN, opacity: 0.18 }, svg);
      el('rect', { x: X(1), y: gy - 7, width: X(aMax) - X(1), height: 14, fill: BLUE, opacity: 0.12 }, svg);
      [0, 1, 2].forEach(function (v) { txt(svg, X(v), gy + 22, String(v), { size: fs(9), fill: c.muted }); });
      txt(svg, (X(0) + X(1)) / 2, gy - 12, 'quantum only', { size: fs(9), fill: GREEN });
      txt(svg, (X(1) + X(aMax)) / 2, gy - 12, 'classical waves', { size: fs(9), fill: BLUE });
      var pA = nA / Math.max(N, 1), pB = nB / Math.max(N, 1), pAB = nAB / Math.max(N, 1), alpha = pA * pB > 0 ? pAB / (pA * pB) : NaN;
      var th = theory();
      el('line', { x1: X(th), y1: gy - 10, x2: X(th), y2: gy + 10, stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }, svg);
      if (isFinite(alpha)) el('circle', { cx: X(alpha), cy: gy, r: 6.5, fill: AMBER, stroke: '#fff', 'stroke-width': 2 }, svg);
      txt(svg, gx0, gy + 22 + 14, 'α (dot: measured · dashed: theory)', { anchor: 'start', size: fs(9), fill: c.muted });
      var exp = N * pA * pB, err = nAB > 0 ? alpha / Math.sqrt(nAB) : (exp > 0 ? 1 / exp : NaN);
      out.innerHTML = 'Windows: <strong>' + N.toLocaleString('en-GB') + '</strong> · clicks at A: <strong>' + nA.toLocaleString('en-GB') + '</strong> · at B: <strong>' + nB.toLocaleString('en-GB') + '</strong> · coincidences: <strong>' + nAB.toLocaleString('en-GB') + '</strong> (chance alone would give ' + sig(exp, 3) + ').' +
        '<br>α = P<sub>AB</sub>/(P<sub>A</sub>P<sub>B</sub>) = <strong style="color:var(--ink);">' + (isFinite(alpha) ? alpha.toFixed(2) + (isFinite(err) ? ' ± ' + (err < 0.01 ? sig(err, 1) : err.toFixed(2)) : '') : '–') + '</strong> (theory ' + th.toFixed(2) + ').' +
        NOTE + (si === 0 ? 'A laser gives α = 1 at any brightness: its photons arrive independently at random, exactly like clicks caused by a steady classical wave.' : si === 1 ? 'Thermal light gives α close to 2 when faint: photons arrive in bunches (the Hanbury Brown–Twiss effect). At higher brightness, detectors that only register “click or no click” pull it towards 1.' : 'A single photon goes to A or to B, never both, so coincidences come only from the occasional extra photon. Set that chance to zero and α falls to 0.') +
        ' Detectors here catch 60% of photons; losses do not change α.</span>';
    }
    function loop() { if (!running) return; step(400); draw(); if (N >= 200000) { running = false; bRun.textContent = '▶ Run'; return; } raf = requestAnimationFrame(loop); }
    bRun.addEventListener('click', function () { running = !running; bRun.textContent = running ? '❚❚ Pause' : '▶ Run'; if (running) loop(); else cancelAnimationFrame(raf); });
    setVis();
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Light of wavelength 620 nm: roughly what energy does each photon carry?', options: ['0.5 eV', '2 eV', '20 eV', '620 eV'], answer: 1, explanation: 'E ≈ 1240/620 = 2.0 eV.' },
      { question: 'Which experiment showed light’s wave nature most clearly in the early 1800s?', options: ['The photoelectric effect', 'Young’s two-slit interference', 'Compton scattering', 'The Michelson–Morley experiment'], answer: 1, explanation: 'Dark fringes, where waves cancel, cannot be explained by particles alone.' },
      { question: 'If you double the amplitude of a light wave, the intensity…', options: ['doubles', 'quadruples', 'stays the same', 'halves'], answer: 1, explanation: 'Intensity is proportional to the square of the amplitude.' },
      { question: 'For the same power, a red beam carries ___ photons per second than a blue beam.', options: ['fewer', 'more', 'the same number of', 'no'], answer: 1, explanation: 'Red photons each carry less energy, so more are needed for the same power.' },
      { question: 'In Taylor’s 1909 experiment with very faint light, the interference fringes…', options: ['disappeared', 'were just as sharp, given a long enough exposure', 'turned into two bright lines', 'changed colour'], answer: 1, explanation: 'Interference survives even when there is far less than one photon in the apparatus at a time.' },
      { question: 'Why do clicking detectors not, by themselves, prove that light is made of photons?', options: ['Detectors are too slow', 'A quantum detector illuminated by a classical wave also clicks at random, one click at a time', 'Photons do not exist', 'Clicks are caused by heat only'], answer: 1, explanation: 'Lamb and Scully showed that the semiclassical model reproduces the photoelectric effect.' },
      { question: 'For any classical light at a beam splitter, α = P_AB/(P_A P_B) is…', options: ['always 0', 'at least 1', 'exactly 0.5', 'negative'], answer: 1, explanation: 'Classical waves split and trigger both detectors at least as often as chance.' },
      { question: 'What value of α did Grangier, Roger and Aspect measure with heralded single photons in 1986?', options: ['About 2', 'About 1', 'About 0.2', 'Exactly 1.5'], answer: 2, explanation: 'Far below the classical limit of 1: a single photon goes one way only.' },
      { question: 'A very dim laser pulse with 0.1 photons on average…', options: ['always contains exactly one photon', 'sometimes contains two or more photons, following Poisson statistics', 'never contains photons', 'is a true single-photon source'], answer: 1, explanation: 'Dimming a laser keeps α = 1; about 5% of non-empty pulses have two or more photons.' },
      { question: 'In quantum field theory, a photon is best described as…', options: ['a tiny ball of light with a definite path', 'one quantum of excitation of a mode of the electromagnetic field', 'a sound wave in the ether', 'an electron moving at light speed'], answer: 1, explanation: 'The mode is wave-like; the excitation is absorbed all at once, in one place.' }
    ]);
  };
})();
