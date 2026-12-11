/* ==========================================================================
   RNLearn — Quantising Light (Particles of Light, Part 5)
   Figures: series map, timeline, Wigner function explorer, field of a quantum
   state, squeezing and loss, quiz.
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



  var QP_PART = 5;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  function lfact(n) { return lgamma(n + 1); }
  function laguerre(n, x) { var a = 1, b = 1 - x; if (n === 0) return a; for (var k = 1; k < n; k++) { var c = ((2 * k + 1 - x) * b - k * a) / (k + 1); a = b; b = c; } return b; }
  function hideSlider(s, hide) { var g = s.element.parentNode; if (g) g.style.display = hide ? 'none' : ''; }

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Quanta and oscillators', color: BLUE },
      { name: 'The vacuum', color: AMBER },
      { name: 'States of light', color: GREEN }
    ], [
      { year: '1900', icon: '🔥', era: 0, sec: 3, title: 'Planck’s quanta', text: 'Max Planck explains black-body radiation by assuming energy is exchanged in steps of hf.' },
      { year: '1905', icon: '💡', era: 0, sec: 3, title: 'Light quanta', text: 'Einstein proposes that light itself comes in quanta of energy hf.' },
      { year: '1926', icon: '〰️', era: 2, sec: 6, title: 'Coherent states', text: 'Schrödinger finds the oscillator states that move like a classical pendulum.' },
      { year: '1927', icon: '📐', era: 0, sec: 1, title: 'The field quantised', text: 'Paul Dirac treats the electromagnetic field as a set of quantum oscillators.' },
      { year: '1932', icon: '🔢', era: 2, sec: 4, title: 'Fock space', text: 'Vladimir Fock develops the mathematics of states with definite particle numbers.' },
      { year: '1932', icon: '🗺️', era: 2, sec: 5, title: 'The Wigner function', text: 'Eugene Wigner introduces a quasi-probability distribution for quantum states in phase space.' },
      { year: '1947', icon: '⚛️', era: 1, sec: 4, title: 'The Lamb shift', text: 'Lamb and Retherford measure a tiny splitting in hydrogen caused by vacuum fluctuations.' },
      { year: '1948', icon: '🪞', era: 1, sec: 4, title: 'The Casimir force', text: 'Hendrik Casimir predicts that the vacuum pushes two parallel mirrors together.' },
      { year: '1963', icon: '🔦', era: 2, sec: 6, title: 'Glauber’s coherent states', text: 'Roy Glauber shows that coherent states describe laser light.' },
      { year: '1981', icon: '🎯', era: 1, sec: 7, title: 'Caves’s proposal', text: 'Carlton Caves traces interferometer shot noise to the vacuum and proposes squeezed light.' },
      { year: '1985', icon: '🍋', era: 2, sec: 8, title: 'First squeezed light', text: 'Slusher and colleagues at Bell Labs observe squeezing by four-wave mixing in sodium.' },
      { year: '1986', icon: '💎', era: 2, sec: 8, title: 'Strong squeezing', text: 'Wu, Kimble and colleagues reduce noise by more than 60 % with a parametric oscillator.' },
      { year: '2001', icon: '🔴', era: 2, sec: 5, title: 'A negative Wigner function', text: 'Lvovsky and colleagues reconstruct the single-photon state and see its negative centre.' },
      { year: '2007', icon: '🐈', era: 2, sec: 9, title: 'Optical cats', text: 'Ourjoumtsev, Grangier and colleagues make optical Schrödinger cat states.' },
      { year: '2011', icon: '🌊', era: 1, sec: 8, title: 'Squeezed GEO 600', text: 'The GEO 600 gravitational-wave detector operates beyond the shot-noise limit with squeezed light.' },
      { year: '2019', icon: '🕳️', era: 1, sec: 8, title: 'Squeezed LIGO', text: 'Advanced LIGO and Virgo begin using squeezed light during observing runs.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Wigner function explorer
     ----------------------------------------------------------------------- */
  FIG['fig-qp-wigner'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var st = 1, A = 1.5, ph = 0, nth = 1, nF = 1, r = 0.6, psi = 0, RNG = 5.5;
    var NAMES = ['Vacuum', 'Coherent', 'Thermal', 'Fock', 'Squeezed vacuum', 'Cat'];
    choices(container, NAMES, 1, function (i) { st = i; vis(); draw(); });
    var ctr = div('fig-controls', container);
    var sA = FIG.slider(ctr, { id: 'qp-w-a', label: 'Amplitude |α|', min: 0, max: 3, step: 0.1, value: A, onChange: function (v) { A = v; draw(); } });
    var sP = FIG.slider(ctr, { id: 'qp-w-p', label: 'Phase (°)', min: 0, max: 360, step: 15, value: 0, onChange: function (v) { ph = v; draw(); } });
    var sT = FIG.slider(ctr, { id: 'qp-w-t', label: 'Mean photon number n̄', min: 0.1, max: 3, step: 0.1, value: 1, onChange: function (v) { nth = v; draw(); } });
    var sN = FIG.slider(ctr, { id: 'qp-w-n', label: 'Photon number n', min: 0, max: 6, step: 1, value: 1, onChange: function (v) { nF = v; draw(); } });
    var sR = FIG.slider(ctr, { id: 'qp-w-r', label: 'Squeezing parameter r', min: 0, max: 1.2, step: 0.05, value: 0.6, onChange: function (v) { r = v; draw(); } });
    var sS = FIG.slider(ctr, { id: 'qp-w-s', label: 'Squeezed direction (°)', min: 0, max: 180, step: 15, value: 0, onChange: function (v) { psi = v; draw(); } });
    function vis() {
      hideSlider(sA, !(st === 1 || st === 5)); hideSlider(sP, !(st === 1 || st === 5)); hideSlider(sT, st !== 2);
      hideSlider(sN, st !== 3); hideSlider(sR, st !== 4); hideSlider(sS, st !== 4);
    }
    vis();
    var wrap = div('', container); wrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function Wf(x, p) {
      var r2;
      if (st === 0) return Math.exp(-x * x - p * p) / Math.PI;
      if (st === 1) { var x0 = Math.SQRT2 * A * Math.cos(ph * DEG), p0 = Math.SQRT2 * A * Math.sin(ph * DEG); return Math.exp(-(x - x0) * (x - x0) - (p - p0) * (p - p0)) / Math.PI; }
      if (st === 2) { var s = 2 * nth + 1; return Math.exp(-(x * x + p * p) / s) / (Math.PI * s); }
      if (st === 3) { r2 = x * x + p * p; return (nF % 2 ? -1 : 1) * Math.exp(-r2) * laguerre(nF, 2 * r2) / Math.PI; }
      if (st === 4) { var c = Math.cos(psi * DEG), sn = Math.sin(psi * DEG), u = x * c + p * sn, v = -x * sn + p * c; return Math.exp(-u * u * Math.exp(2 * r) - v * v * Math.exp(-2 * r)) / Math.PI; }
      var cc = Math.cos(ph * DEG), ss = Math.sin(ph * DEG), xr = x * cc + p * ss, pr = -x * ss + p * cc, X0 = Math.SQRT2 * A;
      var nrm = 1 / (Math.PI * 2 * (1 + Math.exp(-2 * A * A)));
      return nrm * (Math.exp(-(xr - X0) * (xr - X0) - pr * pr) + Math.exp(-(xr + X0) * (xr + X0) - pr * pr) + 2 * Math.exp(-xr * xr - pr * pr) * Math.cos(2 * X0 * pr));
    }
    function Pn(n) {
      if (st === 0) return n === 0 ? 1 : 0;
      if (st === 1) { var m = A * A; return m === 0 ? (n === 0 ? 1 : 0) : Math.exp(-m + n * Math.log(m) - lfact(n)); }
      if (st === 2) return Math.exp(n * Math.log(nth) - (n + 1) * Math.log(1 + nth));
      if (st === 3) return n === nF ? 1 : 0;
      if (st === 4) { if (n % 2) return 0; if (r === 0) return n === 0 ? 1 : 0; var mm = n / 2, t = Math.tanh(r); return Math.exp(lfact(n) - n * Math.log(2) - 2 * lfact(mm) + n * Math.log(t)) / Math.cosh(r); }
      if (n % 2) return 0; var a2 = A * A; if (a2 === 0) return n === 0 ? 1 : 0;
      return 2 * Math.exp(-a2 + n * Math.log(a2) - lfact(n)) / (1 + Math.exp(-2 * a2));
    }
    function draw() {
      var c = C(), wrapW = wrap.clientWidth || container.clientWidth || 700, wide = wrapW >= 600;
      var S = wide ? 320 : Math.min(340, Math.round(wrapW) - 20), H = wide ? 340 : S + 210;
      var cv = canvasIn(wrap, container, H, 'Wigner function and photon-number distribution of the chosen state'), ctx = cv.ctx, W = cv.W;
      ctx.fillStyle = c.surface; ctx.fillRect(0, 0, W, H);
      var mx = wide ? 14 : Math.round((W - S) / 2), my = 10, G = 2, NP = Math.floor(S / G), vals = new Float32Array(NP * NP), vmax = 0, vmin = 0;
      var sum = 0, sx = 0, sp = 0, sxx = 0, spp = 0, sxp = 0, dA = (2 * RNG / NP) * (2 * RNG / NP);
      for (var j = 0; j < NP; j++) for (var i = 0; i < NP; i++) {
        var x = -RNG + (i + 0.5) * 2 * RNG / NP, p = RNG - (j + 0.5) * 2 * RNG / NP, w = Wf(x, p);
        vals[j * NP + i] = w; if (w > vmax) vmax = w; if (w < vmin) vmin = w;
        sum += w * dA; sx += w * x * dA; sp += w * p * dA; sxx += w * x * x * dA; spp += w * p * p * dA; sxp += w * x * p * dA;
      }
      var bg = rgbOf(c.surface), pos = [37, 99, 235], neg = [220, 38, 38], scl = Math.max(vmax, -vmin) || 1;
      var img = ctx.createImageData(NP * G, NP * G);
      for (j = 0; j < NP; j++) for (i = 0; i < NP; i++) {
        var v = vals[j * NP + i] / scl, col = v >= 0 ? pos : neg, f = Math.pow(Math.min(1, Math.abs(v)), 0.75);
        var R_ = Math.round(bg[0] + (col[0] - bg[0]) * f), G_ = Math.round(bg[1] + (col[1] - bg[1]) * f), B_ = Math.round(bg[2] + (col[2] - bg[2]) * f);
        for (var dy = 0; dy < G; dy++) for (var dx = 0; dx < G; dx++) { var o = ((j * G + dy) * NP * G + i * G + dx) * 4; img.data[o] = R_; img.data[o + 1] = G_; img.data[o + 2] = B_; img.data[o + 3] = 255; }
      }
      ctx.putImageData(img, mx, my);
      var Sd = NP * G;
      ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.strokeRect(mx + 0.5, my + 0.5, Sd, Sd);
      ctx.strokeStyle = c.faint; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(mx, my + Sd / 2); ctx.lineTo(mx + Sd, my + Sd / 2); ctx.moveTo(mx + Sd / 2, my); ctx.lineTo(mx + Sd / 2, my + Sd); ctx.stroke(); ctx.setLineDash([]);
      // vacuum reference circle (1 standard deviation)
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.arc(mx + Sd / 2, my + Sd / 2, Sd / (2 * RNG) * Math.SQRT1_2, 0, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = c.ink2; ctx.font = '12px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'right'; ctx.fillText('X', mx + Sd - 4, my + Sd / 2 - 5); ctx.textAlign = 'left'; ctx.fillText('P', mx + Sd / 2 + 5, my + 14);
      ctx.fillStyle = c.muted; ctx.font = '10px ' + FIG.getCSSVar('--font-sans'); ctx.fillText('grey circle: vacuum noise', mx + 4, my + Sd - 6);
      // bars
      var bx0, by0, bw, bh;
      if (wide) { bx0 = mx + Sd + 50; by0 = 30; bw = W - bx0 - 14; bh = 260; } else { bx0 = 40; by0 = my + Sd + 34; bw = W - 54; bh = 120; }
      var NB = 16, pm = 0; for (var n = 0; n < NB; n++) pm = Math.max(pm, Pn(n));
      var ytop = Math.min(1, Math.ceil(pm * 10 + 0.3) / 10);
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx0, by0 + bh); ctx.lineTo(bx0 + bw, by0 + bh); ctx.stroke();
      ctx.fillStyle = c.ink2; ctx.textAlign = 'center'; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.fillText('photon number n', bx0 + bw / 2, by0 + bh + 28);
      ctx.textAlign = 'left'; ctx.fillText('probability', bx0 - 2, by0 - 10);
      ctx.font = '10px ' + FIG.getCSSVar('--font-sans'); ctx.fillStyle = c.muted; ctx.textAlign = 'right';
      ctx.fillText(ytop.toFixed(1), bx0 - 4, by0 + 4); ctx.fillText('0', bx0 - 4, by0 + bh + 3);
      var cw = bw / NB;
      for (n = 0; n < NB; n++) {
        var pv = Pn(n), hgt = bh * pv / ytop;
        ctx.fillStyle = GREEN; ctx.globalAlpha = 0.7; ctx.fillRect(bx0 + n * cw + cw * 0.15, by0 + bh - hgt, cw * 0.7, hgt); ctx.globalAlpha = 1;
        if (n % (NB > 12 && cw < 18 ? 3 : 1) === 0) { ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.fillText(String(n), bx0 + (n + 0.5) * cw, by0 + bh + 13); }
      }
      // stats (quadrature variances in units of vacuum)
      var mxv = sx / sum, mpv = sp / sum, vx = sxx / sum - mxv * mxv, vp = spp / sum - mpv * mpv, cxp = sxp / sum - mxv * mpv;
      var tr = vx + vp, det = vx * vp - cxp * cxp, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det));
      var nbar = [0, A * A, nth, nF, Math.pow(Math.sinh(r), 2), A * A * Math.tanh(A * A)][st];
      var neg = vmin < -1e-3 * scl;
      var expl = ['The vacuum: no photons, but a round blob of noise of the minimum size the uncertainty relation allows.',
        'A coherent state is the vacuum blob moved away from the centre: a classical-looking wave with the minimum noise, and Poisson photon statistics.',
        'Thermal light is a broader round blob centred on zero: random phase and extra amplitude noise, with Bose–Einstein statistics.',
        nF === 0 ? 'The Fock state with n = 0 is the vacuum.' : 'A Fock state has an exact photon number and no phase: a ring in phase space. Its Wigner function is negative in places, which no classical light can show.',
        'Squeezed vacuum is an ellipse: less noise than the vacuum along one direction, more along the other. Photons are created in pairs, so only even numbers appear.',
        'A cat state is a superposition of two coherent states with opposite phases. The stripes between the blobs are quantum interference, with negative regions.'][st];
      out.innerHTML = 'Mean photon number <strong>' + sig(nbar, 3) + '</strong>. Quadrature noise (variance ÷ vacuum): smallest <strong>' + sig(2 * l2, 3) + '</strong>, largest <strong>' + sig(2 * l1, 3) + '</strong>. Wigner function negative: <strong>' + (neg ? 'yes (non-classical)' : 'no') + '</strong>.' + NOTE + expl + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. The electric field of a quantum state
     ----------------------------------------------------------------------- */
  FIG['fig-qp-field'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var st = 1, A = 2, r = 0.7, samples = [];
    var NAMES = ['Vacuum', 'Coherent', 'Amplitude-squeezed', 'Phase-squeezed', 'Single photon |1⟩', 'Thermal (n̄ = 1)'];
    choices(container, NAMES, 1, function (i) { st = i; resample(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-f-a', label: 'Amplitude |α|', min: 0, max: 3, step: 0.1, value: A, onChange: function (v) { A = v; resample(); } });
    FIG.slider(ctr, { id: 'qp-f-r', label: 'Squeezing parameter r', min: 0, max: 1.2, step: 0.05, value: r, onChange: function (v) { r = v; resample(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function hasMean() { return st >= 1 && st <= 3; }
    function mean(th) { return hasMean() ? Math.SQRT2 * A * Math.cos(th) : 0; }
    function vr(th) {
      if (st === 0 || st === 1) return 0.5;
      if (st === 2 || st === 3) { var psi = st === 2 ? 0 : Math.PI / 2, cc = Math.cos(th - psi), ss = Math.sin(th - psi); return 0.5 * (Math.exp(-2 * r) * cc * cc + Math.exp(2 * r) * ss * ss); }
      return 1.5;
    }
    function resample() {
      samples = [];
      for (var i = 0; i < 260; i++) {
        var th = Math.random() * 6 * Math.PI, v;
        if (st === 4) { var x2 = -Math.log(1 - Math.random()) + Math.pow(gauss(), 2) / 2; v = (Math.random() < 0.5 ? -1 : 1) * Math.sqrt(x2); }
        else v = mean(th) + Math.sqrt(vr(th)) * gauss();
        samples.push([th, v]);
      }
      draw();
    }
    function draw() {
      var c = C(), Hh = 290, Aw = newSVG(svgWrap, container, Hh, 'Electric field of a quantum state over three cycles'), W = Aw.W, svg = Aw.svg, fs = Aw.fs;
      var L = 46, R = W - 14, T = 16, B = Hh - 42, ym = 6.5;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: 6 * Math.PI, y0: -ym, y1: ym, xt: [[0, '0'], [2 * Math.PI, '1'], [4 * Math.PI, '2'], [6 * Math.PI, '3']], yt: [[-6, '−6'], [-3, '−3'], [0, '0'], [3, '3'], [6, '6']], xl: 'time (cycles of the wave)' });
      txt(svg, 14, (T + B) / 2, 'electric field (quadrature units)', { size: fs(10), fill: c.ink2, rotate: -90 });
      var up = [], dn = [], mid = [];
      for (var t = 0; t <= 6 * Math.PI + 1e-9; t += 0.05) {
        var m = mean(t), s = Math.sqrt(vr(t));
        up.push([F.X(t), F.Y(Math.min(ym, m + s))]); dn.push([F.X(t), F.Y(Math.max(-ym, m - s))]); mid.push([F.X(t), F.Y(m)]);
      }
      var col = [c.muted, BLUE, GREEN, PURPLE, RED, AMBER][st];
      el('polygon', { points: up.concat(dn.reverse()).map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), fill: col, opacity: 0.2 }, svg);
      line(svg, mid, col, 2);
      samples.forEach(function (q) { if (Math.abs(q[1]) < ym) el('circle', { cx: F.X(q[0]), cy: F.Y(q[1]), r: 2, fill: col, opacity: 0.7 }, svg); });
      var expl = ['The vacuum has zero average field, but every measurement gives a random value: vacuum fluctuations.',
        'A coherent state oscillates like a classical wave, blurred by vacuum-sized noise that is the same at every phase.',
        'Amplitude squeezing makes the crests and troughs sharper (steadier photon number) at the cost of more noise at the zero crossings.',
        'Phase squeezing makes the zero crossings sharper, so the timing (phase) of the wave is better defined: the kind used in gravitational-wave detectors.',
        'A single photon has zero average field at all times, yet the measured field is almost never zero: the distribution has a hole in the middle.',
        'Thermal light has random phase: zero average field and noise larger than the vacuum.'][st];
      out.innerHTML = '<strong>' + NAMES[st] + '.</strong> ' + expl + NOTE + 'Line: average field. Band: ± one standard deviation of the quantum noise. Dots: single measurements of the field at random moments, as a homodyne detector would record. The amplitude slider applies to the coherent and squeezed states; the squeezing slider to the squeezed ones.</span>';
    }
    resample();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Squeezing and loss
     ----------------------------------------------------------------------- */
  FIG['fig-qp-squeeze'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sdb = 10, eta = 0.9;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-sq-s', label: 'Squeezing produced by the source (dB)', min: 0, max: 15, step: 0.5, value: sdb, onChange: function (v) { sdb = v; draw(); } });
    FIG.slider(ctr, { id: 'qp-sq-e', label: 'Fraction of light reaching the detector (%)', min: 50, max: 100, step: 1, value: 90, onChange: function (v) { eta = v / 100; draw(); } });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function meas(e) { var V = Math.pow(10, -sdb / 10); return [-10 * Math.log10(e * V + 1 - e), 10 * Math.log10(e / V + 1 - e)]; }
    function draw() {
      var c = C(), Hh = 290, Aw = newSVG(svgWrap, container, Hh, 'Measured squeezing against detection efficiency'), W = Aw.W, svg = Aw.svg, fs = Aw.fs;
      var L = 46, R = W - 14, T = 16, B = Hh - 42;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0.5, x1: 1, y0: -16, y1: 16, xt: ticks(0.5, 1, 0.1, function (v) { return Math.round(v * 100) + '%'; }), yt: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10'], [15, '15']], xl: 'fraction of light detected' });
      txt(svg, 14, (T + B) / 2, 'noise relative to vacuum (dB)', { size: fs(10), fill: c.ink2, rotate: -90 });
      el('line', { x1: L, y1: F.Y(0), x2: R, y2: F.Y(0), stroke: c.muted }, svg);
      txt(svg, L + 4, F.Y(0) - 5, 'vacuum (shot-noise) level', { anchor: 'start', size: fs(9), fill: c.muted });
      var sq = [], as = [], lim = [];
      for (var e = 0.5; e <= 1.0001; e += 0.005) { var m = meas(Math.min(1, e)); sq.push([F.X(e), F.Y(-m[0])]); as.push([F.X(e), F.Y(Math.min(16, m[1]))]); if (e < 0.97) lim.push([F.X(e), F.Y(10 * Math.log10(1 - e))]); }
      line(svg, lim, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, sq, BLUE, 2.5); line(svg, as, AMBER, 2.5);
      var cur = meas(eta);
      el('circle', { cx: F.X(eta), cy: F.Y(-cur[0]), r: 6, fill: BLUE, stroke: c.surface, 'stroke-width': 2 }, svg);
      el('circle', { cx: F.X(eta), cy: F.Y(Math.min(16, cur[1])), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, L + 6, T + 12, 'squeezed quadrature', { anchor: 'start', size: fs(9.5), weight: 700, fill: BLUE });
      txt(svg, L + 6, T + 26, 'anti-squeezed quadrature', { anchor: 'start', size: fs(9.5), weight: 700, fill: AMBER });
      txt(svg, L + 6, T + 40, 'dashed: limit for infinite squeezing', { anchor: 'start', size: fs(9), fill: c.muted });
      var Vm = Math.pow(10, -cur[0] / 10);
      out.innerHTML = 'Measured: <strong>' + sig(cur[0], 3) + ' dB</strong> of squeezing and <strong>' + sig(cur[1], 3) + ' dB</strong> of anti-squeezing. In a shot-noise-limited measurement the noise amplitude falls by a factor of <strong>' + sig(1 / Math.sqrt(Vm), 3) + '</strong>, equivalent to <strong>' + sig(1 / Vm, 3) + '×</strong> the laser power.' +
        NOTE + 'Loss replaces part of the squeezed light with vacuum: a variance V becomes ηV + (1 − η). However strong the source, the measured squeezing cannot exceed −10 log₁₀(1 − η) dB. The source is assumed to be an ideal (pure) squeezed state.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In quantum optics, a photon is best described as…', options: ['a tiny ball of light', 'one quantum of excitation of a mode of the field', 'a short pulse of light', 'an electron that emits light'], answer: 1, explanation: 'Each mode is an oscillator; photons are the steps of its energy ladder.' },
      { question: 'What is the energy of the vacuum state of one mode of frequency ω?', options: ['0', '½ħω', 'ħω', '∞'], answer: 1, explanation: 'E = ħω(n + ½), so the vacuum has ½ħω: zero-point energy.' },
      { question: 'A Fock state |n⟩ has…', options: ['a definite phase but uncertain photon number', 'a definite photon number but no definite phase', 'a definite phase and photon number', 'Poisson statistics'], answer: 1, explanation: 'Number and phase are complementary; the average field of a Fock state is zero.' },
      { question: 'Which of these is evidence for vacuum fluctuations?', options: ['The photoelectric effect', 'The Casimir force between mirrors', 'Malus’s law', 'Rainbows'], answer: 1, explanation: 'Also the Lamb shift and spontaneous emission.' },
      { question: 'Why does loss add noise to quantum light?', options: ['Absorbers glow', 'The removed light is replaced by vacuum, which brings its fluctuations', 'Photons heat up', 'Loss changes the colour'], answer: 1, explanation: 'Any loss acts like a beam splitter whose unused port admits the vacuum.' },
      { question: 'A coherent state has photon-number statistics that are…', options: ['Bose–Einstein', 'Poissonian', 'sub-Poissonian', 'exactly fixed'], answer: 1, explanation: 'With mean |α|², as for an ideal laser.' },
      { question: 'What does a negative Wigner function show?', options: ['A measurement error', 'That the state is non-classical', 'That the light is thermal', 'That the light is very bright'], answer: 1, explanation: 'No classical probability distribution can be negative.' },
      { question: 'Squeezed light has…', options: ['less noise in both quadratures than the vacuum', 'less noise than the vacuum in one quadrature and more in the other', 'no noise at all', 'only odd photon numbers'], answer: 1, explanation: 'The uncertainty relation limits only the product of the noises.' },
      { question: 'Who proposed injecting squeezed vacuum into interferometers (1981)?', options: ['Roy Glauber', 'Carlton Caves', 'Paul Dirac', 'Eugene Wigner'], answer: 1, explanation: 'Caves showed that shot noise comes from the vacuum entering the unused port.' },
      { question: '12 dB of squeezing passes a system that transmits 80 % of the light. Roughly how much is measured?', options: ['12 dB', '10 dB', '6 dB', '1 dB'], answer: 2, explanation: '0.8 × 0.063 + 0.2 ≈ 0.25, about 6 dB.' }
    ]);
  };
})();
