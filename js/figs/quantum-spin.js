/* ==========================================================================
   RNLearn — Quantum Spin (Waves of Possibility, Part 7)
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
  var QM_PARTS = [
    ['The Crisis of Classical Physics', 'Black bodies, the photoelectric effect, light quanta, spectral lines and Bohr’s atom.', 'Crisis'],
    ['Waves of Matter', 'De Broglie’s matter waves, electron diffraction, the double slit one particle at a time, and wave–particle duality.', 'Waves'],
    ['The Schrödinger Equation', 'Wavefunctions, complex numbers, Born’s rule, stationary states and the particle in a box.', 'Schrödinger'],
    ['Uncertainty and Measurement', 'Wave packets, Fourier pairs, Heisenberg’s relation, operators, eigenvalues and what measurement does.', 'Uncertainty'],
    ['Tunnelling and Potential Wells', 'Barriers and tunnelling, alpha decay, the scanning tunnelling microscope, the harmonic oscillator and zero-point energy.', 'Tunnelling'],
    ['The Hydrogen Atom', 'Angular momentum, quantum numbers, orbitals, the Pauli principle and the periodic table.', 'Hydrogen'],
    ['Spin', 'Stern–Gerlach, spin one-half, the Bloch sphere, sequential measurements and magnetic resonance.', 'Spin'],
    ['Entanglement and Bell’s Theorem', 'EPR, Bell’s inequality, the experiments of Clauser, Aspect and Zeilinger, and what entanglement can and cannot do.', 'Bell'],
    ['What Does It Mean?', 'The measurement problem, Schrödinger’s cat, decoherence and the main interpretations.', 'Meaning'],
    ['Quantum Technology', 'Lasers and atomic clocks, qubits and gates, quantum algorithms, quantum cryptography and where things stand.', 'Technology']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = QM_PART, sel = CUR, N = QM_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 2 ? 0 : i < 5 ? 1 : i < 7 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + QM_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, QM_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + QM_PARTS[sel - 1][0] + '.</strong> ' + QM_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: the quantum revolution (Parts 1–2). Green: the machinery of wavefunctions (3–5). Amber: atoms and spin (6–7). Teal: entanglement, meaning and technology (8–10).</span>';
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

  var QM_PART = 7;
  FIG['fig-qm-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-qm7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Discovery', color: AMBER },
      { name: 'Theory', color: BLUE },
      { name: 'Applications', color: GREEN }
    ], [
      { year: '1896', icon: '🧲', era: 0, sec: 3, title: 'Zeeman splitting', text: 'Pieter Zeeman sees spectral lines split in a magnetic field. Some splittings, the “anomalous” Zeeman effect, defy every theory for 30 years.' },
      { year: '1922', icon: '✌️', era: 0, sec: 3, title: 'Stern–Gerlach', text: 'Otto Stern and Walther Gerlach send silver atoms through an uneven magnetic field. The beam splits cleanly in two.' },
      { year: '1925', icon: '🌀', era: 0, sec: 4, title: 'Spin proposed', text: 'George Uhlenbeck and Samuel Goudsmit propose that the electron has an intrinsic angular momentum of ħ/2.' },
      { year: '1927', icon: '🔢', era: 1, sec: 4, title: 'Pauli matrices', text: 'Wolfgang Pauli writes spin into quantum mechanics with two-component wavefunctions and three 2 × 2 matrices.' },
      { year: '1928', icon: '⚡', era: 1, sec: 4, title: 'Dirac’s equation', text: 'Paul Dirac combines quantum mechanics with special relativity; spin and the electron’s magnetism fall out automatically.' },
      { year: '1938', icon: '📻', era: 2, sec: 7, title: 'Magnetic resonance', text: 'Isidor Rabi flips nuclear spins in a molecular beam with radio waves, measuring nuclear magnetism precisely.' },
      { year: '1940', icon: '👯', era: 1, sec: 7, title: 'Spin and statistics', text: 'Pauli proves that particles with half-integer spin obey the exclusion principle and those with whole-number spin do not.' },
      { year: '1946', icon: '💧', era: 2, sec: 7, title: 'NMR in bulk matter', text: 'Edward Purcell and Felix Bloch independently detect nuclear magnetic resonance in solids and liquids.' },
      { year: '1948', icon: '🎯', era: 1, sec: 4, title: 'g − 2', text: 'Julian Schwinger calculates the first correction to the electron’s magnetism, about 0.1%; experiment soon confirms it.' },
      { year: '1973', icon: '🏥', era: 2, sec: 7, title: 'Magnetic resonance imaging', text: 'Paul Lauterbur publishes the first NMR image; Peter Mansfield develops fast imaging methods.' },
      { year: '1975', icon: '🔄', era: 1, sec: 6, title: '720° to come back', text: 'Neutron interferometry shows that a spin-½ particle must be rotated twice, through 720°, to return to its original state.' },
      { year: '1988', icon: '💾', era: 2, sec: 7, title: 'Giant magnetoresistance', text: 'Albert Fert and Peter Grünberg discover that electron spin controls current through magnetic multilayers, leading to modern hard-disk read heads.' },
      { year: '2023', icon: '📏', era: 1, sec: 4, title: 'The most precise measurement', text: 'Gerald Gabrielse’s group measures the electron’s magnetic moment to 0.13 parts per trillion, agreeing with theory.' }
    ]);
  };

  /* Stern–Gerlach chains */
  FIG['fig-qm-sg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SETS = [
      { name: 'One magnet', ax: [0] },
      { name: 'z then z', ax: [0, 0] },
      { name: 'z then x', ax: [0, 90] },
      { name: 'z, x, then z', ax: [0, 90, 0] },
      { name: 'z then any angle', ax: [0, 'th'] }
    ], set = 0, th = 60, up = [], dn = [], total = 0, slWrap;
    choices(container, SETS.map(function (s) { return s.name; }), 0, function (i) { set = i; slWrap.style.display = i === 4 ? '' : 'none'; reset(); });
    var svgWrap = div('', container);
    slWrap = div('fig-controls', container); slWrap.style.display = 'none';
    FIG.slider(slWrap, { id: 'qm-sg-th', label: 'Angle of the second magnet from z (degrees)', min: 0, max: 180, step: 5, value: th, onChange: function (v) { th = v; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Send 1 atom', onClick: function () { fire(1); } });
    FIG.button(row, { label: 'Send 100 atoms', onClick: function () { fire(100); } });
    FIG.button(row, { label: 'Reset', onClick: function () { reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function axes() { return SETS[set].ax.map(function (a) { return a === 'th' ? th : a; }); }
    function reset() { var n = axes().length; up = []; dn = []; for (var k = 0; k < n; k++) { up.push(0); dn.push(0); } total = 0; draw(); }
    function fire(N) {
      var ax = axes();
      for (var i = 0; i < N; i++) {
        total++;
        var phi = null;
        for (var k = 0; k < ax.length; k++) {
          var pUp = phi === null ? 0.5 : Math.pow(Math.cos((phi - ax[k]) * Math.PI / 360), 2);
          if (Math.random() < pUp) { up[k]++; phi = ax[k]; } else { dn[k]++; phi = ax[k] + 180; break; }
        }
      }
      draw();
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 210, 'A chain of Stern–Gerlach magnets with counts of atoms deflected up and down'), svg = A.svg, fs = A.fs, W = A.W;
      var ax = axes(), n = ax.length, cy = 100, mw = Math.min(64, W / 8), mh = 54, ox = 14, end = W - 56, gap = (end - ox - 34 - n * mw) / n;
      el('rect', { x: ox, y: cy - 16, width: 30, height: 32, rx: 4, fill: c.raised, stroke: c.muted }, svg);
      txt(svg, ox + 15, cy + 30, 'oven', { size: fs(9), fill: c.muted });
      var x = ox + 30, mx = [];
      for (var k = 0; k < n; k++) { mx.push(x + gap * 0.7); x += gap + mw; }
      el('line', { x1: ox + 30, y1: cy, x2: mx[0], y2: cy, stroke: AMBER, 'stroke-width': 3 }, svg);
      for (var k2 = 0; k2 < n; k2++) {
        var x0 = mx[k2], last = k2 === n - 1, into = k2 === 0 ? total : up[k2 - 1];
        el('rect', { x: x0, y: cy - mh / 2, width: mw, height: mh, rx: 5, fill: c.raised, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        txt(svg, x0 + mw / 2, cy - 4, ax[k2] === 0 ? 'z' : ax[k2] === 90 ? 'x' : ax[k2] + '°', { size: fs(13), weight: 700, fill: c.ink });
        txt(svg, x0 + mw / 2, cy + 13, 'magnet', { size: fs(8), fill: c.muted });
        var wU = 1 + 4 * (into ? up[k2] / Math.max(1, total) : 0.5), wD = 1 + 4 * (into ? dn[k2] / Math.max(1, total) : 0.5);
        var ux = last ? end : mx[k2 + 1], uy = last ? cy - 58 : cy;
        el('polyline', { points: (x0 + mw) + ',' + (cy - 10) + ' ' + (x0 + mw + 14) + ',' + (cy - 24) + ' ' + (ux - 10) + ',' + (last ? uy : cy - 24) + ' ' + ux + ',' + uy, fill: 'none', stroke: BLUE, 'stroke-width': wU }, svg);
        var dx = last ? end : x0 + mw + Math.min(gap * 0.75, 70), dy = cy + 58;
        el('polyline', { points: (x0 + mw) + ',' + (cy + 10) + ' ' + dx + ',' + dy, fill: 'none', stroke: RED, 'stroke-width': wD, 'stroke-dasharray': last ? '' : '4 3' }, svg);
        el('rect', { x: dx - 3, y: dy - 8, width: 6, height: 16, fill: last ? RED : c.muted }, svg);
        txt(svg, dx + (last ? 6 : 0), dy + 22, (last ? 'down ' : 'blocked ') + dn[k2], { anchor: last ? 'end' : 'middle', size: fs(10), weight: 700, fill: RED });
        if (last) { el('rect', { x: ux - 3, y: uy - 8, width: 6, height: 16, fill: BLUE }, svg); txt(svg, ux + 6, uy - 14, 'up ' + up[k2], { anchor: 'end', size: fs(10), weight: 700, fill: BLUE }); }
      }
      var fu = total ? up[n - 1] / total : 0, fd = total ? dn[n - 1] / total : 0, msg;
      if (set === 0) msg = 'Classically the tiny magnets in the atoms point every which way, so the beam should smear into a continuous band. Instead it splits into exactly two: spin measured along any axis is either up or down.';
      else if (set === 1) msg = 'Atoms that came out up along z all come out up along z again: the first magnet prepared them in a definite state.';
      else if (set === 2) msg = 'Atoms that are definitely up along z split 50 : 50 along x. Knowing the z spin tells you nothing about the x spin.';
      else if (set === 3) msg = 'The surprise: the z-down atoms we threw away at the first magnet reappear. Measuring along x erased the z information. Spin components along different axes are incompatible observables, like position and momentum.';
      else msg = 'For an atom prepared up along z, the chance of “up” along an axis at angle θ is cos²(θ/2): ' + (Math.pow(Math.cos(th * Math.PI / 360), 2) * 100).toFixed(0) + '% for θ = ' + th + '°.';
      out.innerHTML = '<strong>' + total + '</strong> atoms sent. ' + (total ? 'Of these, ' + (100 * fu).toFixed(0) + '% reach the final up counter and ' + (100 * fd).toFixed(0) + '% the final down counter.' : 'Send some atoms through.') + NOTE + msg + '</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* Bloch sphere with Larmor precession */
  FIG['fig-qm-bloch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 60, phi = 0, w = 1, run = true, last = null, trail = [], cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-bl-th', label: 'Tilt of the spin from up (degrees)', min: 0, max: 180, step: 1, value: th, onChange: function (v) { th = v; trail = []; } });
    FIG.slider(ctr, { id: 'qm-bl-w', label: 'Magnetic field strength (precession rate)', min: 0, max: 3, step: 0.1, value: w, onChange: function (v) { w = v; } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var pb = FIG.button(row, { label: 'Pause', onClick: function () { run = !run; pb.textContent = run ? 'Pause' : 'Play'; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mk() { cv = canvasIn(wrap, container, 300, 'Bloch sphere showing a spin precessing about a magnetic field along the vertical axis'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, R = 112, cx = Math.min(W / 2, 160), cy = H / 2 + 4, el0 = 0.33, az = -0.7;
      function P(x, y, z) { var xr = x * Math.cos(az) - y * Math.sin(az), yr = x * Math.sin(az) + y * Math.cos(az); return [cx + R * xr, cy - R * (z * Math.cos(el0) + yr * Math.sin(el0)), yr * Math.cos(el0) - z * Math.sin(el0)]; }
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = c.border; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.beginPath(); for (var i = 0; i <= 72; i++) { var a = i / 72 * 2 * Math.PI, p = P(Math.cos(a), Math.sin(a), 0); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.stroke();
      ctx.font = '12px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
      [[0, 0, 1.25, '|↑⟩  (field B)'], [0, 0, -1.2, '|↓⟩'], [1.25, 0, 0, '+x'], [0, 1.3, 0, '+y']].forEach(function (q) {
        var a = P(0, 0, 0), b = P(q[0] * 0.8, q[1] * 0.8, q[2] * 0.8), t = P(q[0], q[1], q[2]);
        ctx.strokeStyle = c.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = c.ink2; ctx.fillText(q[3], t[0], t[1] + 4);
      });
      var t = th * Math.PI / 180, sx = Math.sin(t) * Math.cos(phi), sy = Math.sin(t) * Math.sin(phi), sz = Math.cos(t);
      trail.push([sx, sy, sz]); if (trail.length > 160) trail.shift();
      ctx.strokeStyle = AMBER; ctx.lineWidth = 1.5; ctx.beginPath();
      trail.forEach(function (q, i) { var p = P(q[0], q[1], q[2]); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
      var o = P(0, 0, 0), s = P(sx, sy, sz);
      ctx.strokeStyle = BLUE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(s[0], s[1]); ctx.stroke();
      ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(s[0], s[1], 6, 0, 7); ctx.fill();
      var pz = Math.pow(Math.cos(t / 2), 2), px = (1 + sx) / 2;
      if (W > 420) {
        var bx = cx + R + 50, bw = Math.min(150, W - bx - 20), bh = 16;
        [['P(up along z)', pz, BLUE], ['P(up along x)', px, GREEN]].forEach(function (b, i) {
          var y = cy - 40 + i * 56;
          ctx.fillStyle = c.ink2; ctx.textAlign = 'left'; ctx.fillText(b[0] + ' = ' + b[1].toFixed(2), bx, y - 6);
          ctx.fillStyle = c.raised; ctx.fillRect(bx, y, bw, bh); ctx.fillStyle = b[2]; ctx.fillRect(bx, y, bw * b[1], bh);
          ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.strokeRect(bx, y, bw, bh);
        });
      }
      return [pz, px];
    }
    function write(p) {
      out.innerHTML = 'Spin tilted <strong>' + th + '°</strong> from up. Chance of measuring up along z: <strong>' + (p[0] * 100).toFixed(0) + '%</strong>; along x: <strong>' + (p[1] * 100).toFixed(0) + '%</strong> (changing as the spin precesses).' +
        NOTE + 'Every spin-½ state is a point on this sphere: up and down at the poles, their equal superpositions round the equator. In a magnetic field the state precesses about the field like a spinning top, at the Larmor frequency, which is proportional to the field. The z probabilities stay fixed while the x probabilities oscillate. That oscillating magnetism is the signal an MRI scanner picks up.</span>';
    }
    mk();
    var lastWrite = 0;
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (run) phi += w * 2.2 * dt;
      var p = draw();
      if (ts - lastWrite > 150) { write(p); lastWrite = ts; }
    });
    write(draw());
    onResize(function () { mk(); trail = []; draw(); });
    onTheme(function () { draw(); });
  };

  /* Larmor frequencies and Zeeman splitting */
  FIG['fig-qm-larmor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NUC = [['Hydrogen-1 (protons)', 42.577], ['Carbon-13', 10.708], ['Fluorine-19', 40.078], ['Sodium-23', 11.262], ['Phosphorus-31', 17.235], ['Electron', 28025]], sel = 0, B = 3;
    choices(container, NUC.map(function (n) { return n[0].replace(' (protons)', ''); }), 0, function (i) { sel = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qm-lm-b', label: 'Magnetic field (tesla)', min: 0.1, max: 23.5, step: 0.1, value: B, onChange: function (v) { B = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fmtF(mhz) { return mhz >= 1000 ? sig(mhz / 1000, 3) + ' GHz' : mhz >= 1 ? sig(mhz, 3) + ' MHz' : sig(mhz * 1000, 3) + ' kHz'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Zeeman splitting of spin energy levels growing with magnetic field'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 40, R: W - 14, T: 14, B: 196, x0: 0, x1: 24, y0: -1.15, y1: 1.15, xt: [[0, '0'], [1.5, '1.5'], [3, '3'], [7, '7'], [11.7, '11.7'], [23.5, '23.5 T']], yt: [], xl: 'magnetic field (tesla)', yl: 'energy' });
      line(svg, [[F.X(0), F.Y(0)], [F.X(24), F.Y(1)]], RED, 2.2);
      line(svg, [[F.X(0), F.Y(0)], [F.X(24), F.Y(-1)]], BLUE, 2.2);
      txt(svg, F.X(23.5), F.Y(1) + 16, 'higher energy', { anchor: 'end', size: fs(10), fill: RED });
      txt(svg, F.X(23.5), F.Y(-1) - 8, 'lower energy', { anchor: 'end', size: fs(10), fill: BLUE });
      var y1 = F.Y(B / 24), y2 = F.Y(-B / 24), xb = F.X(B);
      el('line', { x1: xb, y1: y2, x2: xb, y2: y1, stroke: AMBER, 'stroke-width': 2.5 }, svg);
      el('line', { x1: xb, y1: 14, x2: xb, y2: 196, stroke: AMBER, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, xb + (B > 16 ? -6 : 6), F.Y(0.55), 'ΔE = hf', { anchor: B > 16 ? 'end' : 'start', size: fs(11), weight: 700, fill: AMBER });
      var f = NUC[sel][1] * B, E = H_PL * f * 1e6, pol = E / (2 * KB * 310), lam = 2.998e8 / (f * 1e6);
      var land = B < 0.6 ? 'the range of low-field MRI scanners' : B < 2.2 ? 'close to a standard 1.5 T hospital scanner' : B < 5 ? 'close to a 3 T high-field hospital scanner' : B < 9 ? 'close to a 7 T research scanner' : B < 15 ? 'close to the 11.7 T of the most powerful whole-body MRI magnet' : 'the range of NMR spectrometer magnets, which reach about 28 T';
      out.innerHTML = '<strong>' + NUC[sel][0] + '</strong> in <strong>' + B.toFixed(1) + ' T</strong>, ' + land + ': spins precess at <strong>' + fmtF(f) + '</strong>, so they absorb radio waves of wavelength ' + (lam >= 1 ? sig(lam, 3) + ' m' : lam >= 0.01 ? sig(lam * 100, 3) + ' cm' : sig(lam * 1000, 3) + ' mm') + '. The energy splitting is ' + sci(E / EV, 2) + ' eV.' +
        NOTE + 'At body temperature (310 K) the excess of spins aligned with the field is only about ' + (pol > 0.01 ? sig(pol * 100, 2) + '%' : sig(pol * 1e6, 2) + ' per million') + ', but in a sample with so many spins, such as the protons in water, the tiny imbalance gives a measurable signal. Stronger fields give larger splittings, more polarisation and sharper images.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-qm7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In the Stern–Gerlach experiment, silver atoms passing through an uneven magnetic field…', options: ['Spread into a continuous band', 'Split into exactly two beams', 'Are not deflected', 'Split into three beams'], answer: 1, explanation: 'Spin measured along any axis has just two outcomes.' },
      { question: 'The electron’s spin angular momentum along any axis is…', options: ['Any value', '+ħ/2 or −ħ/2', 'Zero', 'ħ'], answer: 1, explanation: 'Spin ½: two possible values.' },
      { question: 'Atoms that came out “up” from a z magnet are sent through an x magnet. They come out…', options: ['All up', 'All down', 'Half up, half down', 'Not at all'], answer: 2, explanation: 'A definite z spin means a completely uncertain x spin.' },
      { question: 'In a z, x, z sequence, the final z magnet gives…', options: ['Only up', 'Half up and half down', 'Only down', 'Nothing'], answer: 1, explanation: 'The x measurement erased the earlier z information.' },
      { question: 'For a spin prepared up along z, the probability of up along an axis at angle θ is…', options: ['cos θ', 'cos²(θ/2)', 'sin θ', '½ always'], answer: 1, explanation: '100% at 0°, 50% at 90°, 0% at 180°.' },
      { question: 'Is the electron literally a spinning ball?', options: ['Yes', 'No: its surface would have to move far faster than light', 'Only in magnets', 'Only at high temperatures'], answer: 1, explanation: 'Spin is an intrinsic quantum property with no classical picture.' },
      { question: 'A spin-½ particle must be rotated by how much to return exactly to its original state?', options: ['180°', '360°', '720°', '90°'], answer: 2, explanation: 'Rotation by 360° reverses the sign of its wavefunction, as neutron interferometry showed.' },
      { question: 'Particles with half-integer spin, such as electrons, are…', options: ['Bosons', 'Fermions that obey the exclusion principle', 'Photons', 'Massless'], answer: 1, explanation: 'Pauli’s spin–statistics theorem.' },
      { question: 'An MRI scanner detects…', options: ['X-rays from bones', 'Radio waves from protons precessing in a strong magnetic field', 'Sound echoes', 'Heat'], answer: 1, explanation: 'Mostly the hydrogen nuclei in water and fat.' },
      { question: 'The Larmor precession frequency of protons…', options: ['Is independent of field', 'Is proportional to the magnetic field, about 42.6 MHz per tesla', 'Decreases with field', 'Is always 50 Hz'], answer: 1, explanation: 'At 3 T it is about 128 MHz.' }
    ]);
  };

})();
